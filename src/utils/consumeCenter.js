import Taro from '@tarojs/taro'
import {
  getBody,
  getGoals,
  getHistoryEntries,
  getStorage,
  setStorage,
  calcBmi,
} from './storage'
import {
  getWorkoutLogs,
  getWorkoutLogsForDate,
  getWorkoutSummaryForDate,
} from './workoutStorage'

export const CONSUME_SECTIONS = {
  bmr: { key: 'bmr', title: '基础代谢', icon: '🌙' },
  activity: { key: 'activity', title: '活动消耗', icon: '⚡' },
  total: { key: 'total', title: '总消耗', icon: '🔥' },
}

const EXTRA_KEY = 'yuanqi_extra_consume'

const ACTIVITY_WORDS = [
  '跑', '走', '跳', '绳', '拉伸', '操', '瑜伽', '骑', '游', '舞', '拳',
  '深蹲', '俯撑', '波比', '视频', '跟练', '运动', '健身', '爬楼', '打扫',
  '扫地', '擦窗', '家务', '拖地', '哑铃', '壶铃', '冲刺', '间歇',
]

const BMR_WORDS = ['代谢', '基础', '静息']

function startOfDay(ts = Date.now()) {
  const d = new Date(ts)
  d.setHours(0, 0, 0, 0)
  return d.getTime()
}

function formatDateKey(ts) {
  const d = new Date(ts)
  const y = d.getFullYear()
  const m = String(d.getMonth() + 1).padStart(2, '0')
  const day = String(d.getDate()).padStart(2, '0')
  return `${y}-${m}-${day}`
}

const WEEK_LABELS = ['周日', '周一', '周二', '周三', '周四', '周五', '周六']

/** 近 3 个月选项 */
export function getMonthOptions() {
  const now = new Date()
  return [0, 1, 2].map((offset) => {
    const d = new Date(now.getFullYear(), now.getMonth() - offset, 1)
    return {
      offset,
      label: `${d.getMonth() + 1}月`,
      year: d.getFullYear(),
      month: d.getMonth(),
    }
  })
}

/** 生成某月偏移下整月日期 */
export function buildMonthTimelineDays(monthOffset = 0) {
  const now = new Date()
  const anchor = new Date(now.getFullYear(), now.getMonth() - monthOffset, 1)
  const year = anchor.getFullYear()
  const month = anchor.getMonth()
  const daysInMonth = new Date(year, month + 1, 0).getDate()
  const days = []

  for (let day = 1; day <= daysInMonth; day += 1) {
    const d = new Date(year, month, day)
    const dateKey = formatDateKey(d.getTime())
    const isToday = getTodayDateKey() === dateKey
    days.push({
      dateKey,
      weekday: WEEK_LABELS[d.getDay()],
      day,
      month: month + 1,
      isToday,
      ts: d.getTime(),
    })
  }
  return days
}

/** 生成某月偏移下连续 10 天的时间轴 */
export function buildTimelineDays(monthOffset = 0, count = 10) {
  const now = new Date()
  const anchor = new Date(now.getFullYear(), now.getMonth() - monthOffset, now.getDate())
  const days = []
  const half = Math.floor(count / 2)

  for (let i = -half; i < count - half; i += 1) {
    const d = new Date(anchor)
    d.setDate(anchor.getDate() + i)
    const dateKey = formatDateKey(d.getTime())
    const isToday = formatDateKey() === dateKey
    days.push({
      dateKey,
      weekday: WEEK_LABELS[d.getDay()],
      day: d.getDate(),
      month: d.getMonth() + 1,
      isToday,
      ts: d.getTime(),
    })
  }
  return days
}

export function getTodayDateKey() {
  return formatDateKey()
}

/** 女性 Mifflin BMR × 1.2 活动系数（与 goalSetting 一致思路） */
export function calcBmrKcal(body) {
  const b = body || getBody()
  if (!b) return 0
  const w = b.weight
  const h = b.height
  const age = b.age || 24
  const bmr =
    b.sex === 'male'
      ? 10 * w + 6.25 * h - 5 * age + 5
      : 10 * w + 6.25 * h - 5 * age - 161
  return Math.round(bmr * 1.2)
}

export function estimateBodyFatPct(bmi) {
  if (bmi < 18.5) return 18
  if (bmi < 24) return 20 + (bmi - 18.5) * 0.8
  if (bmi < 28) return 24 + (bmi - 24) * 1.2
  return 28 + (bmi - 28) * 0.9
}

export function getBmiLabel(bmi) {
  if (bmi < 18.5) return '偏瘦'
  if (bmi < 24) return '正常'
  if (bmi < 28) return '偏重'
  return '肥胖'
}

export function getTodayIntakeKcal(dateKey = getTodayDateKey()) {
  const entries = getHistoryEntries()
  return entries
    .filter((e) => formatDateKey(e.time || Date.now()) === dateKey)
    .reduce((sum, e) => sum + (Number(e.kcal) || 0), 0)
}

export function getExtraConsumeList() {
  return getStorage(EXTRA_KEY, [])
}

export function saveExtraConsumeList(list) {
  setStorage(EXTRA_KEY, list)
}

/** 智能归类：活动 / 基础代谢 / 默认活动 */
export function classifyExtraConsume(text) {
  const t = String(text || '')
  if (BMR_WORDS.some((w) => t.includes(w))) return 'bmr'
  if (ACTIVITY_WORDS.some((w) => t.includes(w))) return 'activity'
  return 'activity'
}

/** 根据文本粗估 kcal */
export function estimateKcalFromText(text) {
  const t = String(text || '')
  const minMatch = t.match(/(\d+)\s*分钟/)
  const min = minMatch ? parseInt(minMatch[1], 10) : 0
  if (min > 0) return Math.max(8, Math.round(min * 4.5))

  const countMatch = t.match(/(\d+)\s*(个|次|下|组)/)
  const count = countMatch ? parseInt(countMatch[1], 10) : 0
  if (count > 0) return Math.max(5, Math.round(count * 1.8))

  if (t.includes('扫') || t.includes('擦') || t.includes('家务')) return 35
  if (t.length > 12) return 48
  return 25
}

export const CONSUME_UPDATED = 'CONSUME_UPDATED'

function notifyConsumeUpdated(payload) {
  try {
    Taro.eventCenter.trigger(CONSUME_UPDATED, payload)
  } catch (e) {
    /* ignore */
  }
}

export function deleteExtraConsumeItem(id) {
  if (!id) return getExtraConsumeList()
  const list = getExtraConsumeList().filter((item) => item.id !== id)
  saveExtraConsumeList(list)
  notifyConsumeUpdated({ deletedId: id })
  return list
}

export function addExtraConsumeItem({ text, dateKey = getTodayDateKey() }) {
  const section = classifyExtraConsume(text)
  const kcal = estimateKcalFromText(text)
  const item = {
    id: `extra_${Date.now()}`,
    dateKey,
    section,
    text: text.trim(),
    kcal,
    createdAt: Date.now(),
  }
  const list = getExtraConsumeList()
  list.unshift(item)
  saveExtraConsumeList(list)
  notifyConsumeUpdated({ item })
  return item
}

export function getExtraByDate(dateKey) {
  return getExtraConsumeList().filter((i) => i.dateKey === dateKey)
}

function formatCnShortDate(dateKey) {
  const parts = String(dateKey || '').split('-').map(Number)
  const month = parts[1]
  const day = parts[2]
  if (!month || !day) return ''
  return `${month}月${day}日`
}

/** 全部健身消耗记录（任意渠道写入的 workout log，按时间倒序） */
export function getAllWorkoutConsumeRecords() {
  const today = getTodayDateKey()
  return getWorkoutLogs()
    .map((log) => {
      const datePart = log.dateKey === today ? '今日' : formatCnShortDate(log.dateKey)
      const timePart = log.timeLabel ? ` ${log.timeLabel}` : ''
      return {
        id: log.id,
        kind: 'workout',
        text: `${datePart}${timePart} · ${log.actionName || '运动'} · ${log.minutes || 0}分钟`,
        kcal: Number(log.kcal) || 0,
        time: log.time || 0,
        dateKey: log.dateKey,
      }
    })
    .sort((a, b) => b.time - a.time)
}

/** 某日消耗记录（健身 + 额外消耗，不含喝水/步数） */
export function getConsumeRecordsForDate(dateKey) {
  const workoutItems = getWorkoutLogsForDate(dateKey).map((log) => ({
    id: log.id,
    kind: 'workout',
    text: `${log.actionName || '运动'} · ${log.minutes || 0}分钟`,
    kcal: Number(log.kcal) || 0,
    time: log.time || 0,
  }))
  const extraItems = getExtraByDate(dateKey).map((item) => ({
    id: item.id,
    kind: 'extra',
    text: item.text || '额外消耗',
    kcal: Number(item.kcal) || 0,
    time: item.createdAt || 0,
    section: item.section,
  }))
  return [...workoutItems, ...extraItems].sort((a, b) => b.time - a.time)
}

export function getActivityKcalForDate(dateKey, taskBonus = 0) {
  const extras = getExtraByDate(dateKey)
    .filter((i) => i.section === 'activity')
    .reduce((s, i) => s + i.kcal, 0)
  const workoutKcal = getWorkoutSummaryForDate(dateKey).logs.reduce(
    (sum, log) => sum + (Number(log.kcal) || 0),
    0
  )
  return 120 + taskBonus + extras + workoutKcal
}

export function getBurnSummary({ dateKey = getTodayDateKey(), taskBonusKcal = 0 } = {}) {
  const foodIntake = getTodayIntakeKcal(dateKey)
  const intake = foodIntake
  const bmr = calcBmrKcal()
  const activity = getActivityKcalForDate(dateKey, taskBonusKcal)
  const total = bmr + activity
  /** 热量缺口 = 消耗 − 摄入（与首页公式、下半区大数字同源） */
  const gap = total - intake
  const goals = getGoals()
  const targetKcal = goals.kcal || bmr
  return {
    bmr,
    activity,
    total,
    intake,
    gap,
    remaining: gap,
    targetKcal,
  }
}

export function getActivityRingData(dateKey = getTodayDateKey()) {
  const burn = getBurnSummary({ dateKey })
  const goals = getGoals()
  return {
    kcal: { current: Math.min(203, burn.activity), target: goals.kcal ? Math.min(200, goals.kcal) : 200 },
    train: { current: 30, target: 30 },
    steps: { current: 2268, target: 8000 },
  }
}

export function getDataOverviewMetrics() {
  const body = getBody()
  if (!body) {
    return { bmi: 0, bmiLabel: '—', fatPct: 0, bmr: 0 }
  }
  const bmi = calcBmi(body.height, body.weight)
  const bmr = calcBmrKcal(body)
  const fatPct = Math.round(estimateBodyFatPct(bmi) * 10) / 10
  return {
    bmi,
    bmiLabel: getBmiLabel(bmi),
    fatPct,
    bmr,
  }
}

export { EXTRA_KEY }
