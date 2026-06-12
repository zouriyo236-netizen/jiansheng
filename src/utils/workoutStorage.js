import Taro from '@tarojs/taro'
import { getStorage, setStorage } from './storage'
import { toDateKey } from './userState'
import {
  estimateWorkoutMinutes,
  getDefaultCheckInMinutes,
  pushRecentId,
} from '../pages/workout/workoutData'

export const WORKOUT_LOG_KEY = 'yuanqi_workout_logs'
export const WORKOUT_LOGS_UPDATED = 'WORKOUT_LOGS_UPDATED'
export const WORKOUT_REFRESH_TS_KEY = 'yuanqi_workout_refresh_ts'

function notifyWorkoutLogsChanged(payload = {}) {
  const ts = Date.now()
  setStorage(WORKOUT_REFRESH_TS_KEY, ts)
  try {
    Taro.eventCenter.trigger(WORKOUT_LOGS_UPDATED, { ts, ...payload })
  } catch (e) {
    /* ignore */
  }
  return ts
}

export function getWorkoutRefreshTs() {
  return Number(getStorage(WORKOUT_REFRESH_TS_KEY, 0)) || 0
}

function pad2(n) {
  return String(n).padStart(2, '0')
}

export function formatWorkoutTimeLabel(date = new Date()) {
  return `${pad2(date.getHours())}:${pad2(date.getMinutes())}`
}

export function getWorkoutLogs() {
  const raw = getStorage(WORKOUT_LOG_KEY, [])
  return Array.isArray(raw) ? raw : []
}

export function saveWorkoutLogs(logs) {
  setStorage(WORKOUT_LOG_KEY, logs)
}

export function calcWorkoutKcal(action, minutes) {
  const mins = Math.max(1, Number(minutes) || 1)
  const baseMinutes =
    Number(action?.minutes) ||
    estimateWorkoutMinutes(action?.sets, action?.reps) ||
    30
  const baseKcal = Math.max(1, Number(action?.kcal) || 1)
  return Math.max(1, Math.round((baseKcal * mins) / baseMinutes))
}

export function addWorkoutLog({ action, minutes, dateKey }) {
  if (!action?.id) return null
  const safeMinutes = Math.max(1, Number(minutes) || 1)
  const safeDateKey = dateKey || toDateKey()
  const now = Date.now()
  const entry = {
    id: `wl_${now}_${Math.random().toString(36).slice(2, 8)}`,
    actionId: action.id,
    actionName: action.name,
    minutes: safeMinutes,
    kcal: calcWorkoutKcal(action, safeMinutes),
    dateKey: safeDateKey,
    time: now,
    timeLabel: formatWorkoutTimeLabel(new Date(now)),
    iconVariant: action.iconVariant || action.category || 'fitness',
  }
  const logs = getWorkoutLogs()
  logs.unshift(entry)
  saveWorkoutLogs(logs)
  notifyWorkoutLogsChanged({ entry })
  return entry
}

/** 任务库/列表一键加入：默认时长写入今日记录 */
export function quickAddWorkoutLog(action, dateKey) {
  if (!action?.id) return null
  const minutes = Math.max(1, Number(getDefaultCheckInMinutes(action)) || 30)
  pushRecentId(action.id)
  return addWorkoutLog({
    action,
    minutes,
    dateKey: dateKey || toDateKey(),
  })
}

export function getWorkoutLogsForDate(dateKey) {
  return getWorkoutLogs()
    .filter((log) => log.dateKey === dateKey)
    .sort((a, b) => (b.time || 0) - (a.time || 0))
}

export function deleteWorkoutLog(id) {
  if (!id) return getWorkoutLogs()
  const logs = getWorkoutLogs().filter((log) => log.id !== id)
  saveWorkoutLogs(logs)
  notifyWorkoutLogsChanged({ deletedId: id })
  return logs
}

export function getWorkoutSummaryForDate(dateKey) {
  const logs = getWorkoutLogsForDate(dateKey)
  const totalMinutes = logs.reduce((sum, log) => sum + (Number(log.minutes) || 0), 0)
  const latest = logs[0] || null
  const extraCount = Math.max(0, logs.length - 1)
  return {
    logs,
    totalMinutes,
    latest,
    extraCount,
    hasLogs: logs.length > 0,
  }
}
