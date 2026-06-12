import {
  getBody,
  getGoals,
  getWeightLogs,
  jinToKg,
  kgToJin,
  normalizeWeightLog,
  hasUserBodyData,
} from './storage'
import { calcBMI, calcBFP, getBmiStatus } from './bmiCalc'

const MS_DAY = 86400000

export function formatWeightDate(ts) {
  const d = new Date(ts)
  const m = String(d.getMonth() + 1).padStart(2, '0')
  const day = String(d.getDate()).padStart(2, '0')
  return `${m}/${day}`
}

/** 近 N 天折线图序列（至少按日志条数，最多 days 天） */
export function buildChartSeries(logs, days = 30) {
  const normalized = (logs || []).map(normalizeWeightLog).sort((a, b) => a.time - b.time)
  if (!normalized.length) return { points: [], hasEnough: false }

  const now = Date.now()
  const start = now - (days - 1) * MS_DAY
  const inRange = normalized.filter((l) => l.time >= start - MS_DAY)
  const points = (inRange.length ? inRange : normalized).map((l) => ({
    x: l.time,
    y: l.weightJin,
    label: l.label || formatWeightDate(l.time),
  }))

  return {
    points,
    hasEnough: points.length >= 2,
    minY: Math.min(...points.map((p) => p.y)),
    maxY: Math.max(...points.map((p) => p.y)),
  }
}

export function getInitialWeightJin(logs) {
  const list = (logs || []).map(normalizeWeightLog).sort((a, b) => a.time - b.time)
  if (list.length) return list[0].weightJin
  const body = getBody()
  return kgToJin(body.weight)
}

export function getLatestWeightJin(logs) {
  const list = (logs || []).map(normalizeWeightLog).sort((a, b) => a.time - b.time)
  if (!list.length) return null
  return list[list.length - 1].weightJin
}

export function getGoalProgress(logs) {
  const goals = getGoals()
  const targetJin = Number(goals.targetWeight) || 110
  const initialJin = getInitialWeightJin(logs)
  const currentJin = getLatestWeightJin(logs) ?? initialJin
  const totalToLose = Math.max(0.1, initialJin - targetJin)
  const lost = Math.max(0, initialJin - currentJin)
  const pct = Math.min(100, Math.max(0, Math.round((lost / totalToLose) * 100)))
  const change = currentJin - initialJin

  return {
    currentJin,
    targetJin,
    initialJin,
    changeJin: change,
    changeAbs: Math.abs(change),
    isDown: change <= 0,
    progressPct: pct,
  }
}

export function getHealthTiles() {
  if (!hasUserBodyData()) {
    return {
      bmi: null,
      bmiLabel: '待填写',
      bfp: null,
    }
  }
  const body = getBody()
  const bmi = calcBMI(body.weight, body.height)
  const bfp = calcBFP(bmi, body.age, body.sex)
  const bmiStatus = getBmiStatus(bmi)

  return {
    bmi: Math.round(bmi * 10) / 10,
    bmiLabel: bmiStatus.label,
    bfp: Math.round(bfp * 10) / 10,
  }
}

/** 记录页：7 天前对比 & 历史最高对比 */
export function getWeightComparisons(logs, currentJin) {
  const list = (logs || []).map(normalizeWeightLog).sort((a, b) => a.time - b.time)
  const now = Date.now()
  const weekAgo = now - 7 * MS_DAY

  let weekRef = null
  for (let i = list.length - 1; i >= 0; i -= 1) {
    if (list[i].time <= weekAgo) {
      weekRef = list[i].weightJin
      break
    }
  }

  const historyMax = list.length
    ? Math.max(...list.map((l) => l.weightJin), currentJin)
    : currentJin

  const weekDiff = weekRef != null ? currentJin - weekRef : null
  const maxDiff = currentJin - historyMax

  return {
    weekDiff,
    weekRef,
    maxDiff,
    historyMax,
  }
}

export function getAddWeightGoalFeedback(currentJin) {
  const goals = getGoals()
  const logs = getWeightLogs()
  const targetJin = Number(goals.targetWeight) || 110
  const initialJin = getInitialWeightJin(logs)
  const remainKg = Math.max(0, (currentJin - targetJin) / 2)
  const totalToLose = Math.max(0.1, initialJin - targetJin)
  const lost = Math.max(0, initialJin - currentJin)
  const pct = Math.min(100, Math.max(0, Math.round((lost / totalToLose) * 100)))

  return {
    targetJin,
    initialJin,
    remainKg: Math.round(remainKg * 10) / 10,
    progressPct: pct,
  }
}

export { jinToKg, kgToJin }
