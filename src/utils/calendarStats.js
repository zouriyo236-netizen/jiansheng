import { deleteWorkoutLog, getWorkoutLogs } from './workoutStorage'
import { getBody } from './storage'
import { getActivityKcalGoal } from './calorieGoalStorage'
import { deleteExtraConsumeItem, getExtraConsumeList } from './consumeCenter'
import { deleteWaterLog, getWaterLogs } from './waterStorage'
import { toDateKey } from './userState'

const MS_DAY = 86400000

function pad2(n) {
  return String(n).padStart(2, '0')
}

function monthPrefix(year, month) {
  return `${year}-${pad2(month + 1)}`
}

function formatCnShort(dateKey) {
  const [, m, d] = dateKey.split('-').map(Number)
  return `${m}月${d}日`
}

/** 每日运动消耗热量映射（dateKey -> kcal） */
export function getDailyKcalMap(year, month) {
  const prefix = monthPrefix(year, month)
  const map = {}
  getWorkoutLogs().forEach((log) => {
    if (!log.dateKey || !log.dateKey.startsWith(prefix)) return
    map[log.dateKey] = (map[log.dateKey] || 0) + (Number(log.kcal) || 0)
  })
  return map
}

/** 当月汇总：总热量、活跃天数、总时长 */
export function getMonthSummary(year, month) {
  const prefix = monthPrefix(year, month)
  const logs = getWorkoutLogs().filter((l) => l.dateKey?.startsWith(prefix))
  const totalKcal = logs.reduce((s, l) => s + (Number(l.kcal) || 0), 0)
  const totalMinutes = logs.reduce((s, l) => s + (Number(l.minutes) || 0), 0)
  const activeDays = new Set(logs.map((l) => l.dateKey)).size
  return { totalKcal, totalMinutes, activeDays }
}

/** 连胜天数：从今天往前连续达标天数 */
export function getStreakDays() {
  const goal = getActivityKcalGoal()
  const byDate = {}
  getWorkoutLogs().forEach((l) => {
    byDate[l.dateKey] = (byDate[l.dateKey] || 0) + (Number(l.kcal) || 0)
  })
  let streak = 0
  let cursor = new Date()
  for (let i = 0; i < 400; i += 1) {
    const key = toDateKey(cursor)
    if ((byDate[key] || 0) >= goal) {
      streak += 1
      cursor = new Date(cursor.getTime() - MS_DAY)
    } else {
      break
    }
  }
  return streak
}

function estimateMets(log, weightKg) {
  const minutes = Math.max(1, Number(log.minutes) || 1)
  const kcal = Math.max(0, Number(log.kcal) || 0)
  const hours = minutes / 60
  const w = weightKg || 60
  const mets = kcal / (w * hours)
  if (!Number.isFinite(mets) || mets <= 0) return 0
  return Math.round(mets * 10) / 10
}

/** 统计区：锻炼时间分组、各项最值、历史 */
export function getWorkoutStats(year, month) {
  const prefix = monthPrefix(year, month)
  const body = getBody()
  const weightKg = Number(body?.weight) || 60
  const logs = getWorkoutLogs()
    .filter((l) => l.dateKey?.startsWith(prefix))
    .sort((a, b) => (b.time || 0) - (a.time || 0))

  const byAction = {}
  logs.forEach((l) => {
    const name = l.actionName || '运动'
    if (!byAction[name]) {
      byAction[name] = { name, count: 0, minutes: 0, kcal: 0, iconVariant: l.iconVariant }
    }
    byAction[name].count += 1
    byAction[name].minutes += Number(l.minutes) || 0
    byAction[name].kcal += Number(l.kcal) || 0
  })
  const actionGroups = Object.values(byAction).sort((a, b) => b.minutes - a.minutes)
  const totalMinutes = actionGroups.reduce((s, g) => s + g.minutes, 0)

  let longest = null
  let highestKcal = null
  let highestMets = null
  logs.forEach((l) => {
    if (!longest || (Number(l.minutes) || 0) > (Number(longest.minutes) || 0)) longest = l
    if (!highestKcal || (Number(l.kcal) || 0) > (Number(highestKcal.kcal) || 0)) highestKcal = l
    const mets = estimateMets(l, weightKg)
    if (!highestMets || mets > highestMets.mets) highestMets = { ...l, mets }
  })

  const freqByAction = actionGroups.reduce(
    (best, g) => (g.count > (best?.count || 0) ? g : best),
    null
  )

  const totalKcal = logs.reduce((s, l) => s + (Number(l.kcal) || 0), 0)

  const history = logs.map((l) => ({
    id: l.id,
    actionName: l.actionName || '运动',
    kcal: Number(l.kcal) || 0,
    minutes: Number(l.minutes) || 0,
    timeLabel: l.timeLabel || '',
    dateKey: l.dateKey,
    dateLabel: formatCnShort(l.dateKey),
    iconVariant: l.iconVariant,
  }))

  return {
    hasData: logs.length > 0,
    actionGroups,
    totalMinutes,
    totalKcal,
    longest: longest
      ? { minutes: Number(longest.minutes) || 0, dateLabel: formatCnShort(longest.dateKey) }
      : null,
    highestKcal: highestKcal
      ? { kcal: Number(highestKcal.kcal) || 0, dateLabel: formatCnShort(highestKcal.dateKey) }
      : null,
    highestMets: highestMets
      ? { mets: highestMets.mets, dateLabel: formatCnShort(highestMets.dateKey) }
      : null,
    highestFreq: freqByAction
      ? { count: freqByAction.count, dateLabel: freqByAction.name }
      : null,
    history,
  }
}

function buildCombinedItems(monthPrefixFilter) {
  const items = []
  const matchMonth = (dateKey) =>
    !monthPrefixFilter || (dateKey && dateKey.startsWith(monthPrefixFilter))

  getWorkoutLogs()
    .filter((l) => matchMonth(l.dateKey))
    .forEach((l) => {
      items.push({
        id: `wk_${l.id}`,
        kind: 'workout',
        time: l.time || 0,
        dateKey: l.dateKey,
        iconVariant: l.iconVariant || 'run',
        title: `${Number(l.kcal) || 0}千卡 · ${Number(l.minutes) || 0}分钟`,
        sub: `${l.actionName || '运动'}，${formatCnShort(l.dateKey)} ${l.timeLabel || ''}`.trim(),
      })
    })

  getWaterLogs()
    .filter((l) => matchMonth(l.dateKey))
    .forEach((l) => {
      items.push({
        id: `wt_${l.id}`,
        kind: 'water',
        time: l.time || 0,
        dateKey: l.dateKey,
        iconVariant: 'water',
        title: `${Number(l.amountMl) || 0}毫升`,
        sub: `${l.drinkName || '水'}，${formatCnShort(l.dateKey)} ${l.timeLabel || ''}`.trim(),
      })
    })

  getExtraConsumeList()
    .filter((e) => matchMonth(e.dateKey))
    .forEach((e) => {
      items.push({
        id: `ex_${e.id}`,
        kind: 'extra',
        time: e.createdAt || 0,
        dateKey: e.dateKey,
        iconVariant: 'fire',
        title: `${Number(e.kcal) || 0}千卡`,
        sub: `${e.text || '额外消耗'}，${formatCnShort(e.dateKey)}`,
      })
    })

  return items.sort((a, b) => b.time - a.time)
}

/** 历史：运动 + 喝水 + 额外消耗，按时间倒序，最多 limit 条（可按月筛选） */
export function getCombinedActivityHistory(year, month, limit = 5) {
  const prefix =
    year != null && month != null && Number.isFinite(year) && Number.isFinite(month)
      ? monthPrefix(year, month)
      : null
  return buildCombinedItems(prefix).slice(0, limit)
}

/** 最近历史（不限月份） */
export function getRecentCombinedActivityHistory(limit = 5) {
  return buildCombinedItems(null).slice(0, limit)
}

export function deleteCombinedHistoryItem(item) {
  if (!item?.id) return
  const rawId = String(item.id)
  if (item.kind === 'workout') {
    deleteWorkoutLog(rawId.replace(/^wk_/, ''))
    return
  }
  if (item.kind === 'water') {
    deleteWaterLog(rawId.replace(/^wt_/, ''))
    return
  }
  if (item.kind === 'extra') {
    deleteExtraConsumeItem(rawId.replace(/^ex_/, ''))
  }
}

/** 总热量等价食物（装饰用） */
export const FOOD_EQUIVALENTS = ['🍐', '🍌', '🥚', '🍞', '🥩', '🥑', '🍚', '🍕', '🌭', '🍰']
