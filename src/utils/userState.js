import Taro from '@tarojs/taro'
import { KEYS, setStorage, getStorage } from './storage'
import { calcBmrKcal } from './consumeCenter'

export const STORAGE_KEYS = {
  HAS_AUTH_WERUN: 'hasAuthWeRun',
  HAS_SET_BODY: 'hasSetBodyData',
  USER_BODY: 'userBodyData',
  DASHBOARD_TASKS: 'dashboardTasks',
  TASKS_BY_DATE: 'tasksByDate',
  TASKS_DATE_META: 'tasksDateMeta',
}

const WEEK_LABELS = ['周日', '周一', '周二', '周三', '周四', '周五', '周六']

export function toDateKey(date = new Date()) {
  const d = date instanceof Date ? date : new Date(date)
  const y = d.getFullYear()
  const m = String(d.getMonth() + 1).padStart(2, '0')
  const day = String(d.getDate()).padStart(2, '0')
  return `${y}-${m}-${day}`
}

export function hasAuthWeRun() {
  try {
    return !!Taro.getStorageSync(STORAGE_KEYS.HAS_AUTH_WERUN)
  } catch (e) {
    return false
  }
}

export function markAuthWeRunDone() {
  try {
    Taro.setStorageSync(STORAGE_KEYS.HAS_AUTH_WERUN, true)
    Taro.setStorageSync('yuanqi_werun_authorized', true)
  } catch (e) {
    /* ignore */
  }
}

export function hasSetBodyData() {
  try {
    return !!Taro.getStorageSync(STORAGE_KEYS.HAS_SET_BODY)
  } catch (e) {
    return false
  }
}

export function getUserBodyData() {
  try {
    const raw = Taro.getStorageSync(STORAGE_KEYS.USER_BODY)
    if (raw && raw.height && raw.weight) {
      return {
        height: Number(raw.height),
        weight: Number(raw.weight),
      }
    }
  } catch (e) {
    /* ignore */
  }
  return null
}

/** 写入身体数据并同步到全局 body 缓存 */
export function saveUserBodyData({ height, weight }) {
  const h = Number(height)
  const w = Number(weight)
  if (!h || !w) return false

  const payload = { height: h, weight: w }
  Taro.setStorageSync(STORAGE_KEYS.USER_BODY, payload)
  Taro.setStorageSync(STORAGE_KEYS.HAS_SET_BODY, true)

  setStorage(KEYS.BODY, {
    height: h,
    weight: w,
    age: 25,
    sex: 'female',
  })

  const goals = getStorage(KEYS.GOALS, {})
  const bmr = calcBmrKcal({ height: h, weight: w, age: 25, sex: 'female' })
  setStorage(KEYS.GOALS, { ...goals, kcal: bmr })

  const weightJin = Math.round(w * 2 * 10) / 10
  const now = new Date()
  const label = `${now.getMonth() + 1}/${now.getDate()}`
  setStorage(KEYS.WEIGHT_LOGS, [{ label, weight: weightJin }])

  return true
}

export function isColdStartUser() {
  return !hasSetBodyData()
}

/** 前 5 天 + 今天 + 后 4 天，共 10 天 */
export function buildTenDayStrip() {
  const todayKey = toDateKey()
  const list = []
  for (let i = -5; i <= 4; i += 1) {
    const d = new Date()
    d.setDate(d.getDate() + i)
    const dateKey = toDateKey(d)
    list.push({
      dateKey,
      weekday: WEEK_LABELS[d.getDay()],
      day: d.getDate(),
      isToday: dateKey === todayKey,
      year: d.getFullYear(),
      month: d.getMonth(),
    })
  }
  return list
}

/** 当月日历格（含月初空白占位） */
export function buildCalendarGrid(year, month) {
  const todayKey = toDateKey()
  const first = new Date(year, month, 1)
  const lastDate = new Date(year, month + 1, 0).getDate()
  const pad = first.getDay()
  const cells = []

  for (let i = 0; i < pad; i += 1) {
    cells.push({ empty: true, key: `pad-${i}` })
  }
  for (let day = 1; day <= lastDate; day += 1) {
    const d = new Date(year, month, day)
    const dateKey = toDateKey(d)
    cells.push({
      empty: false,
      key: dateKey,
      dateKey,
      day,
      isToday: dateKey === todayKey,
    })
  }
  return cells
}

export function parseDateKey(dateKey) {
  const [y, m, d] = String(dateKey).split('-').map(Number)
  return { year: y, month: m - 1, day: d }
}

export function getMonthOptions() {
  const now = new Date()
  return [0, 1, 2, 3, 4, 5].map((offset) => {
    const d = new Date(now.getFullYear(), now.getMonth() - offset, 1)
    return {
      offset,
      label: `${d.getMonth() + 1}月`,
      year: d.getFullYear(),
      month: d.getMonth(),
    }
  })
}

/** 生成某一自然月内的全部日期 */
export function buildDaysInMonth(year, month) {
  const todayKey = toDateKey()
  const lastDate = new Date(year, month + 1, 0).getDate()
  const list = []

  for (let day = 1; day <= lastDate; day += 1) {
    const d = new Date(year, month, day)
    const dateKey = toDateKey(d)
    list.push({
      dateKey,
      weekday: WEEK_LABELS[d.getDay()],
      day,
      isToday: dateKey === todayKey,
    })
  }
  return list
}

/** 近 3 个自然月连续日期轴（约 90 天，含当月整月） */
export function buildThreeMonthDateAxis() {
  const now = new Date()
  const start = new Date(now.getFullYear(), now.getMonth() - 2, 1)
  const end = new Date(now.getFullYear(), now.getMonth() + 1, 0)
  const todayKey = toDateKey()
  const list = []

  for (let d = new Date(start); d <= end; d.setDate(d.getDate() + 1)) {
    const cur = new Date(d)
    const dateKey = toDateKey(cur)
    list.push({
      dateKey,
      weekday: WEEK_LABELS[cur.getDay()],
      day: cur.getDate(),
      isToday: dateKey === todayKey,
      year: cur.getFullYear(),
      month: cur.getMonth(),
    })
  }
  return list
}

export function firstDateKeyInMonth(year, month) {
  return toDateKey(new Date(year, month, 1))
}

export function getTodayHistoryEntries(entries) {
  const todayKey = toDateKey()
  return (entries || []).filter((e) => {
    const t = e.time || Date.now()
    return toDateKey(new Date(t)) === todayKey
  })
}
