import Taro from '@tarojs/taro'
import { getStorage, setStorage } from './storage'
import { toDateKey, parseDateKey } from './userState'
import { getActivityKcalForDate } from './consumeCenter'
import { getWorkoutLogsForDate, getWorkoutSummaryForDate } from './workoutStorage'

export const HR_KEYS = {
  GOALS: 'yuanqi_health_ring_goals',
  REMINDERS: 'yuanqi_health_ring_reminders',
}

export const BRAND_PINK = '#FF75B3'
export const BRAND_PINK_SOFT = '#FFECF2'

export const GOAL_TYPES = {
  hours: {
    key: 'hours',
    label: '活动小时数',
    unit: '小时',
    emoji: '🏃',
    clayVariant: 'run',
    color: '#FF8CB8',
    demoCurrent: 2,
    demoTarget: 12,
    pickerMin: 6,
    pickerMax: 16,
  },
  train: {
    key: 'train',
    label: '锻炼分钟数',
    unit: '分钟',
    emoji: '🏋️',
    clayVariant: 'train',
    color: '#FF9500',
    demoCurrent: 4,
    demoTarget: 10,
    pickerMin: 5,
    pickerMax: 60,
    pickerStep: 5,
  },
  kcal: {
    key: 'kcal',
    label: '活动热量',
    unit: '千卡',
    emoji: '🔥',
    clayVariant: 'fire',
    color: '#FF4A8B',
    demoCurrent: 58,
    demoTarget: 200,
    pickerMin: 100,
    pickerMax: 500,
    pickerStep: 10,
  },
}

export const DEFAULT_GOALS = {
  hours: { target: 12, remind: true },
  train: { target: 10, remind: true },
  kcal: { target: 200, remind: true },
}

export function getHealthRingGoals() {
  const stored = getStorage(HR_KEYS.GOALS, null)
  return {
    hours: { ...DEFAULT_GOALS.hours, ...stored?.hours },
    train: { ...DEFAULT_GOALS.train, ...stored?.train },
    kcal: { ...DEFAULT_GOALS.kcal, ...stored?.kcal },
  }
}

export function saveHealthRingGoal(type, patch) {
  const goals = getHealthRingGoals()
  goals[type] = { ...goals[type], ...patch }
  setStorage(HR_KEYS.GOALS, goals)
  return goals
}

export function saveHealthRingGoals(goals) {
  setStorage(HR_KEYS.GOALS, goals)
  return goals
}

function countActiveHoursFromLogs(logs) {
  const hours = new Set()
  ;(logs || []).forEach((log) => {
    const ts = log.time || Date.now()
    hours.add(new Date(ts).getHours())
  })
  return hours.size
}

/** 获取某日三环当前值（活动热量 + 健身记录 + 活动小时） */
export function getRingValuesForDate(dateKey = toDateKey()) {
  const goals = getHealthRingGoals()
  const workoutLogs = getWorkoutLogsForDate(dateKey)
  const activityKcal = getActivityKcalForDate(dateKey)
  const trainMinutes = getWorkoutSummaryForDate(dateKey).totalMinutes
  const activeHours = countActiveHoursFromLogs(workoutLogs)

  const kcalCurrent = Math.round(activityKcal)
  const trainCurrent = Math.round(trainMinutes)
  const hoursCurrent = Math.min(goals.hours.target, Math.max(activeHours, trainCurrent > 0 ? 1 : 0))

  return {
    kcal: { current: kcalCurrent, target: goals.kcal.target },
    train: { current: trainCurrent, target: goals.train.target },
    hours: { current: hoursCurrent, target: goals.hours.target },
  }
}

/** 生成 00:00-18:00 柱状图数据 */
export function buildHourlyBars(dateKey, metric = 'kcal') {
  const seed = dateKey.split('-').reduce((s, p) => s + Number(p), 0)
  const slots = []
  for (let h = 0; h <= 18; h += 2) {
    const label = `${String(h).padStart(2, '0')}:00`
    const raw = ((seed + h * 7 + metric.length) % 10)
    const active = h >= 8 && h <= 16 && raw > 4
    slots.push({
      hour: h,
      label,
      value: active ? 20 + (raw % 5) * 12 : 4 + (raw % 3) * 3,
      active,
    })
  }
  return slots
}

/** 生成 12 小时站立时间轴 */
export function buildStandBars(dateKey) {
  const seed = dateKey.split('-').reduce((s, p) => s + Number(p), 0)
  const slots = []
  for (let h = 0; h < 12; h += 1) {
    const raw = (seed + h * 11) % 10
    const stood = raw > 3
    slots.push({ hour: h, stood, label: `${h + 1}h` })
  }
  return slots
}

/** 近三月可选日期列表 */
export function buildThreeMonthDateGrid() {
  const now = new Date()
  const todayKey = toDateKey(now)
  const months = []

  for (let offset = 0; offset < 3; offset += 1) {
    const anchor = new Date(now.getFullYear(), now.getMonth() - offset, 1)
    const year = anchor.getFullYear()
    const month = anchor.getMonth()
    const daysInMonth = new Date(year, month + 1, 0).getDate()
    const firstWeekday = new Date(year, month, 1).getDay()
    const mondayOffset = firstWeekday === 0 ? 6 : firstWeekday - 1
    const cells = []

    for (let i = 0; i < mondayOffset; i += 1) cells.push(null)
    for (let d = 1; d <= daysInMonth; d += 1) {
      const dateKey = toDateKey(new Date(year, month, d))
      const future = dateKey > todayKey
      if (!future) {
        cells.push({
          day: d,
          dateKey,
          isToday: dateKey === todayKey,
        })
      } else {
        cells.push(null)
      }
    }
    while (cells.length % 7 !== 0) cells.push(null)

    months.push({
      year,
      month: month + 1,
      label: `${month + 1}月`,
      cells,
    })
  }

  return months
}

export function formatDateLabel(dateKey) {
  const todayKey = toDateKey()
  if (dateKey === todayKey) return '今日'
  const { month, day } = parseDateKey(dateKey)
  return `${month + 1}月${day}日`
}

/** 本周迷你三环数据 */
export function buildWeekRingStrip(dateKey = toDateKey()) {
  const { year, month, day } = parseDateKey(dateKey)
  const anchor = new Date(year, month, day)
  const dow = anchor.getDay()
  const mondayOffset = dow === 0 ? -6 : 1 - dow

  const labels = ['周一', '周二', '周三', '周四', '周五', '周六', '周日']
  return labels.map((label, i) => {
    const d = new Date(anchor)
    d.setDate(anchor.getDate() + mondayOffset + i)
    const key = toDateKey(d)
    const vals = getRingValuesForDate(key)
    return {
      label,
      dateKey: key,
      isSelected: key === dateKey,
      rings: {
        kcal: Math.min(100, Math.round((vals.kcal.current / vals.kcal.target) * 100)),
        train: Math.min(100, Math.round((vals.train.current / vals.train.target) * 100)),
        hours: Math.min(100, Math.round((vals.hours.current / vals.hours.target) * 100)),
      },
    }
  })
}

export function getWeekCloseDays(dateKey = toDateKey()) {
  const strip = buildWeekRingStrip(dateKey)
  return strip.filter(
    (d) => d.rings.kcal >= 100 && d.rings.train >= 100 && d.rings.hours >= 100
  ).length
}

function weekMonday(dateKey) {
  const { year, month, day } = parseDateKey(dateKey)
  const anchor = new Date(year, month, day)
  const dow = anchor.getDay()
  const mondayOffset = dow === 0 ? -6 : 1 - dow
  anchor.setDate(anchor.getDate() + mondayOffset)
  return anchor
}

/** 按周期汇总三环总量 */
export function getPeriodRingSummary(dateKey, period = '天') {
  const goals = getHealthRingGoals()

  if (period === '天') {
    return getRingValuesForDate(dateKey)
  }

  if (period === '周') {
    const monday = weekMonday(dateKey)
    let kcal = 0
    let train = 0
    let hours = 0
    for (let i = 0; i < 7; i += 1) {
      const d = new Date(monday)
      d.setDate(monday.getDate() + i)
      const vals = getRingValuesForDate(toDateKey(d))
      kcal += vals.kcal.current
      train += vals.train.current
      hours += vals.hours.current
    }
    return {
      kcal: { current: kcal, target: goals.kcal.target * 7 },
      train: { current: train, target: goals.train.target * 7 },
      hours: { current: hours, target: goals.hours.target * 7 },
    }
  }

  if (period === '月') {
    const { year, month } = parseDateKey(dateKey)
    const daysInMonth = new Date(year, month + 1, 0).getDate()
    let kcal = 0
    let train = 0
    let hours = 0
    for (let d = 1; d <= daysInMonth; d += 1) {
      const key = toDateKey(new Date(year, month, d))
      const vals = getRingValuesForDate(key)
      kcal += vals.kcal.current
      train += vals.train.current
      hours += vals.hours.current
    }
    return {
      kcal: { current: kcal, target: goals.kcal.target * daysInMonth },
      train: { current: train, target: goals.train.target * daysInMonth },
      hours: { current: hours, target: goals.hours.target * daysInMonth },
    }
  }

  const { year } = parseDateKey(dateKey)
  let kcal = 0
  let train = 0
  let hours = 0
  let dayCount = 0
  for (let m = 0; m < 12; m += 1) {
    const daysInMonth = new Date(year, m + 1, 0).getDate()
    for (let d = 1; d <= daysInMonth; d += 1) {
      const key = toDateKey(new Date(year, m, d))
      if (key > toDateKey()) break
      const vals = getRingValuesForDate(key)
      kcal += vals.kcal.current
      train += vals.train.current
      hours += vals.hours.current
      dayCount += 1
    }
  }
  const safeDays = Math.max(1, dayCount)
  return {
    kcal: { current: kcal, target: goals.kcal.target * safeDays },
    train: { current: train, target: goals.train.target * safeDays },
    hours: { current: hours, target: goals.hours.target * safeDays },
  }
}

/** 合并折线图数据点 */
export function buildCombinedTrendPoints(dateKey, period = '天') {
  if (period === '天') {
    const slots = buildHourlyBars(dateKey, 'kcal')
    return slots.map((slot, i) => {
      const trainSlot = buildHourlyBars(dateKey, 'train')[i]
      const seed = dateKey.split('-').reduce((s, p) => s + Number(p), 0) + slot.hour
      const hoursVal = slot.active ? 1 + (seed % 2) : 0
      return {
        label: slot.label.replace(':00', ''),
        kcal: slot.value,
        train: trainSlot?.value || 0,
        hours: hoursVal,
      }
    })
  }

  if (period === '周') {
    const monday = weekMonday(dateKey)
    const labels = ['一', '二', '三', '四', '五', '六', '日']
    return labels.map((label, i) => {
      const d = new Date(monday)
      d.setDate(monday.getDate() + i)
      const vals = getRingValuesForDate(toDateKey(d))
      return {
        label,
        kcal: vals.kcal.current,
        train: vals.train.current,
        hours: vals.hours.current,
      }
    })
  }

  if (period === '月') {
    const { year, month } = parseDateKey(dateKey)
    const daysInMonth = new Date(year, month + 1, 0).getDate()
    const points = []
    for (let d = 1; d <= daysInMonth; d += 1) {
      const vals = getRingValuesForDate(toDateKey(new Date(year, month, d)))
      if (d === 1 || d % 5 === 0 || d === daysInMonth) {
        points.push({
          label: String(d),
          kcal: vals.kcal.current,
          train: vals.train.current,
          hours: vals.hours.current,
        })
      }
    }
    return points
  }

  const { year } = parseDateKey(dateKey)
  return Array.from({ length: 12 }, (_, m) => {
    const daysInMonth = new Date(year, m + 1, 0).getDate()
    let kcal = 0
    let train = 0
    let hours = 0
    for (let d = 1; d <= daysInMonth; d += 1) {
      const key = toDateKey(new Date(year, m, d))
      if (key > toDateKey()) break
      const vals = getRingValuesForDate(key)
      kcal += vals.kcal.current
      train += vals.train.current
      hours += vals.hours.current
    }
    return { label: `${m + 1}月`, kcal, train, hours }
  })
}

export function formatPeriodDateLabel(dateKey, period = '天') {
  const { year, month, day } = parseDateKey(dateKey)
  if (period === '天') return formatDateLabel(dateKey)
  if (period === '周') {
    const monday = weekMonday(dateKey)
    const sunday = new Date(monday)
    sunday.setDate(monday.getDate() + 6)
    return `${monday.getMonth() + 1}月${monday.getDate()}日-${sunday.getMonth() + 1}月${sunday.getDate()}日`
  }
  if (period === '月') return `${year}年${month + 1}月`
  return `${year}年`
}

export function shiftDateByPeriod(dateKey, delta, period = '天') {
  const { year, month, day } = parseDateKey(dateKey)
  const d = new Date(year, month, day)
  if (period === '天') d.setDate(d.getDate() + delta)
  else if (period === '周') d.setDate(d.getDate() + delta * 7)
  else if (period === '月') d.setMonth(d.getMonth() + delta)
  else d.setFullYear(d.getFullYear() + delta)
  return toDateKey(d)
}

export function buildPickerOptions(type) {
  const spec = GOAL_TYPES[type]
  if (!spec) return []
  const step = spec.pickerStep || 1
  const opts = []
  for (let v = spec.pickerMin; v <= spec.pickerMax; v += step) {
    opts.push(v)
  }
  return opts
}
