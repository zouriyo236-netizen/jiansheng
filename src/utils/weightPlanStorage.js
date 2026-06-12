import Taro from '@tarojs/taro'
import { getBody, getGoals, getStorage, setStorage, kgToJin, saveGoals } from './storage'
import { toDateKey, parseDateKey } from './userState'

export const WEIGHT_PLAN_KEY = 'yuanqi_weight_plan'

const MS_DAY = 86400000

const GOAL_PERIOD_DAYS = {
  '1w': 7,
  '3w': 21,
  '1m': 30,
}

function addDays(dateKey, days) {
  const { year, month, day } = parseDateKey(dateKey)
  const d = new Date(year, month, day + days)
  return toDateKey(d)
}

function addCalendarPeriodFromKey(startKey, periodKey) {
  const days = GOAL_PERIOD_DAYS[periodKey] ?? 30
  return addDays(startKey, days)
}

function readUserBody() {
  try {
    return Taro.getStorageSync('userBodyData') || {}
  } catch (e) {
    return {}
  }
}

function defaultPlan() {
  const body = getBody()
  const goals = getGoals()
  const user = readUserBody()
  const now = new Date()
  const startDateKey = toDateKey(now)
  const periodKey = user.goalPeriodKey || '1m'
  const endDateKey = addCalendarPeriodFromKey(startDateKey, periodKey)

  const initialWeightKg = Number(user.weight ?? body.weight ?? 60)
  let targetWeightKg = Number(user.targetWeight)
  if (!targetWeightKg || targetWeightKg > 80) {
    targetWeightKg = goals.targetWeight ? goals.targetWeight / 2 : initialWeightKg - 2
  }

  return {
    initialWeightKg: Number(initialWeightKg.toFixed(1)),
    targetWeightKg: Number(Math.max(35, targetWeightKg).toFixed(1)),
    startDateKey,
    endDateKey,
    firstOpenedAt: null,
    active: true,
    goalPeriodKey: periodKey,
  }
}

export function getWeightPlan() {
  const stored = getStorage(WEIGHT_PLAN_KEY, null)
  if (stored?.startDateKey && stored?.endDateKey) {
    return { ...defaultPlan(), ...stored }
  }
  const plan = defaultPlan()
  setStorage(WEIGHT_PLAN_KEY, plan)
  return plan
}

export function saveWeightPlan(patch) {
  const prev = getWeightPlan()
  const next = { ...prev, ...patch }
  setStorage(WEIGHT_PLAN_KEY, next)

  try {
    const user = readUserBody()
    Taro.setStorageSync('userBodyData', {
      ...user,
      weight: next.initialWeightKg,
      targetWeight: next.targetWeightKg,
      goalPeriodKey: next.goalPeriodKey,
    })
    saveGoals({
      ...getGoals(),
      targetWeight: kgToJin(next.targetWeightKg),
    })
  } catch (e) {
    /* ignore */
  }

  return next
}

/** 用户首次进入体重管理浮层时记录开始时间 */
export function ensurePlanStarted() {
  const plan = getWeightPlan()
  if (plan.firstOpenedAt) return plan
  return saveWeightPlan({ firstOpenedAt: Date.now() })
}

export function endWeightPlan() {
  return saveWeightPlan({ active: false, endedAt: Date.now() })
}

export function getPlanDay() {
  const plan = getWeightPlan()
  const start = plan.firstOpenedAt || Date.parse(plan.startDateKey.replace(/-/g, '/')) || Date.now()
  return Math.max(1, Math.floor((Date.now() - start) / MS_DAY) + 1)
}

export function formatCnDate(dateKey) {
  const { year, month, day } = parseDateKey(dateKey)
  return `${year}年${month + 1}月${day}日`
}

export function formatDateRangeLabel(startKey, endKey) {
  const s = parseDateKey(startKey)
  const e = parseDateKey(endKey)
  if (s.year === e.year) {
    return `${s.year}年${s.month + 1}月${s.day}日 - ${e.month + 1}月${e.day}日`
  }
  return `${formatCnDate(startKey)} - ${formatCnDate(endKey)}`
}

export function computeWeeklyLossKg(initialKg, targetKg, startKey, endKey) {
  const start = Date.parse(startKey.replace(/-/g, '/'))
  const end = Date.parse(endKey.replace(/-/g, '/'))
  const days = Math.max(1, Math.round((end - start) / MS_DAY))
  const loss = Math.max(0, initialKg - targetKg)
  return Math.round((loss / days) * 7 * 100) / 100
}

export function getTabDateRange(tab, offset = 0) {
  const plan = getWeightPlan()
  const today = new Date()
  const todayKey = toDateKey(today)

  if (tab === 'plan') {
    return {
      startKey: plan.startDateKey,
      endKey: plan.endDateKey,
      label: formatDateRangeLabel(plan.startDateKey, plan.endDateKey),
      canPrev: false,
      canNext: false,
    }
  }

  if (tab === 'week') {
    const { year, month, day } = parseDateKey(todayKey)
    const dow = new Date(year, month, day).getDay()
    const mondayOffset = dow === 0 ? -6 : 1 - dow
    const start = new Date(year, month, day + mondayOffset + offset * 7)
    const end = new Date(start.getFullYear(), start.getMonth(), start.getDate() + 6)
    const startKey = toDateKey(start)
    const endKey = toDateKey(end)
    return {
      startKey,
      endKey,
      label: formatDateRangeLabel(startKey, endKey),
      canPrev: true,
      canNext: offset < 0,
    }
  }

  if (tab === 'month') {
    const { year, month } = parseDateKey(todayKey)
    const d = new Date(year, month + offset, 1)
    const startKey = toDateKey(d)
    const end = new Date(d.getFullYear(), d.getMonth() + 1, 0)
    const endKey = toDateKey(end)
    return {
      startKey,
      endKey,
      label: `${d.getFullYear()}年${d.getMonth() + 1}月`,
      canPrev: true,
      canNext: offset < 0,
    }
  }

  const { year } = parseDateKey(todayKey)
  const y = year + offset
  return {
    startKey: `${y}-01-01`,
    endKey: `${y}-12-31`,
    label: `${y}年`,
    canPrev: true,
    canNext: offset < 0,
  }
}

export function filterLogsInRange(logs, startKey, endKey) {
  return (logs || []).filter((l) => l.dateKey >= startKey && l.dateKey <= endKey)
}
