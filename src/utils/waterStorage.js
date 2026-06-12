import Taro from '@tarojs/taro'
import { getStorage, setStorage } from './storage'
import { toDateKey } from './userState'

export const WATER_LOGS_UPDATED = 'WATER_LOGS_UPDATED'

function notifyWaterLogsChanged(payload = {}) {
  try {
    Taro.eventCenter.trigger(WATER_LOGS_UPDATED, { ts: Date.now(), ...payload })
  } catch (e) {
    /* ignore */
  }
}

export const WATER_KEYS = {
  HAS_SET_GOAL: 'hasSetWaterGoal',
  GOAL: 'yuanqi_water_goal',
  DRINKS: 'yuanqi_water_drinks',
  LOGS: 'yuanqi_water_logs',
  REMINDER: 'yuanqi_water_reminder',
}

export const BRAND_PINK = '#FF75B3'
export const BRAND_PINK_SOFT = '#FFECF2'

export const DEFAULT_DRINKS = [
  { id: 'water', name: '水', amountMl: 200, emoji: '💧', gradient: 'water' },
  { id: 'coffee', name: '美式咖啡', amountMl: 200, emoji: '☕', gradient: 'coffee' },
  { id: 'tea', name: '茶', amountMl: 200, emoji: '🍵', gradient: 'tea' },
  { id: 'milktea', name: '奶茶', amountMl: 300, emoji: '🧋', gradient: 'milktea' },
]

export const DEFAULT_GOAL = {
  dailyMl: 1500,
  repeatCycle: '每日',
  remindEnabled: true,
}

export const DEFAULT_REMINDER = {
  waterRemind: true,
  timeRange: '09:30-21:30',
  intervalMin: 240,
  breakfastRemind: false,
  activityRemind: false,
  lunchRemind: false,
}

export function hasSetWaterGoal() {
  try {
    return !!Taro.getStorageSync(WATER_KEYS.HAS_SET_GOAL)
  } catch (e) {
    return false
  }
}

export function markWaterGoalSet() {
  try {
    Taro.setStorageSync(WATER_KEYS.HAS_SET_GOAL, true)
  } catch (e) {
    /* ignore */
  }
}

export function getWaterGoal() {
  const stored = getStorage(WATER_KEYS.GOAL, null)
  return { ...DEFAULT_GOAL, ...stored }
}

export function saveWaterGoal(goal) {
  const payload = {
    dailyMl: Number(goal.dailyMl) || DEFAULT_GOAL.dailyMl,
    repeatCycle: goal.repeatCycle || DEFAULT_GOAL.repeatCycle,
    remindEnabled: !!goal.remindEnabled,
  }
  setStorage(WATER_KEYS.GOAL, payload)
  markWaterGoalSet()
  return payload
}

export function getWaterDrinks() {
  const stored = getStorage(WATER_KEYS.DRINKS, null)
  if (Array.isArray(stored) && stored.length) return stored
  return DEFAULT_DRINKS.map((d) => ({ ...d }))
}

export function saveWaterDrinks(drinks) {
  const list = (drinks || []).map((d, i) => ({
    id: d.id || `drink_${i}`,
    name: d.name || '饮品',
    amountMl: Number(d.amountMl) || 200,
    emoji: d.emoji || '💧',
    gradient: d.gradient || 'water',
  }))
  setStorage(WATER_KEYS.DRINKS, list)
  return list
}

export function getWaterReminder() {
  const stored = getStorage(WATER_KEYS.REMINDER, null)
  return { ...DEFAULT_REMINDER, ...stored }
}

export function saveWaterReminder(reminder) {
  const payload = { ...DEFAULT_REMINDER, ...reminder }
  setStorage(WATER_KEYS.REMINDER, payload)
  return payload
}

function normalizeLog(entry) {
  const time = entry?.time || Date.now()
  const d = new Date(time)
  const h = String(d.getHours()).padStart(2, '0')
  const min = String(d.getMinutes()).padStart(2, '0')
  return {
    id: entry?.id || `wl_${time}`,
    drinkId: entry?.drinkId || 'water',
    drinkName: entry?.drinkName || '水',
    amountMl: Number(entry?.amountMl) || 200,
    time,
    dateKey: entry?.dateKey || toDateKey(d),
    timeLabel: entry?.timeLabel || `${h}:${min}`,
  }
}

export function getWaterLogs() {
  const raw = getStorage(WATER_KEYS.LOGS, null)
  if (!Array.isArray(raw)) return []
  return raw.map(normalizeLog).sort((a, b) => b.time - a.time)
}

export function saveWaterLogs(logs) {
  const normalized = (logs || []).map(normalizeLog)
  setStorage(WATER_KEYS.LOGS, normalized)
  return normalized
}

export function addWaterLog({ drinkId, drinkName, amountMl }) {
  const now = Date.now()
  const entry = normalizeLog({
    id: `wl_${now}`,
    drinkId,
    drinkName,
    amountMl,
    time: now,
  })
  const logs = [entry, ...getWaterLogs()]
  saveWaterLogs(logs)
  notifyWaterLogsChanged({ entry })
  return entry
}

export function deleteWaterLog(id) {
  const logs = getWaterLogs().filter((l) => l.id !== id)
  saveWaterLogs(logs)
  notifyWaterLogsChanged({ deletedId: id })
  return logs
}

export function deleteWaterLogsForDate(dateKey) {
  const logs = getWaterLogs().filter((l) => l.dateKey !== dateKey)
  saveWaterLogs(logs)
  return logs
}

export function clearAllWaterLogs() {
  saveWaterLogs([])
  return []
}

export function getTodayWaterLogs(dateKey = toDateKey()) {
  return getWaterLogs().filter((l) => l.dateKey === dateKey)
}

export function getTodayWaterTotal(dateKey = toDateKey()) {
  return getTodayWaterLogs(dateKey).reduce((sum, l) => sum + l.amountMl, 0)
}

export function formatMl(n) {
  const v = Number(n) || 0
  return v.toLocaleString('zh-CN')
}

export function getQuickDrinks(drinks, count = 4) {
  return (drinks || getWaterDrinks()).slice(0, count)
}
