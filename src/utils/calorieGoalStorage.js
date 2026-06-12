import { getStorage, setStorage } from './storage'

export const CALORIE_GOAL_KEY = 'yuanqi_calorie_goal'

export const ACTIVITY_KCAL_MIN = 100
export const ACTIVITY_KCAL_MAX = 1500
export const DEFAULT_ACTIVITY_KCAL = 200

export const REPEAT_PERIODS = [
  { key: 'daily', label: '每日' },
  { key: 'weekly', label: '每周' },
  { key: 'weeklyRandom', label: '每周随机' },
  { key: 'monthly', label: '每月' },
  { key: 'monthlyRandom', label: '每月随机' },
]

const DEFAULT_CONFIG = {
  activityKcal: DEFAULT_ACTIVITY_KCAL,
  repeatKey: 'daily',
  repeatDays: [],
  remindOn: false,
  showActivity: true,
  showExercise: true,
}

export function clampActivityKcal(v) {
  const n = Math.round(Number(v) || 0)
  if (!n) return DEFAULT_ACTIVITY_KCAL
  return Math.min(ACTIVITY_KCAL_MAX, Math.max(ACTIVITY_KCAL_MIN, n))
}

export function getCalorieGoalConfig() {
  const stored = getStorage(CALORIE_GOAL_KEY, null)
  if (stored && typeof stored === 'object') {
    return {
      ...DEFAULT_CONFIG,
      ...stored,
      activityKcal: clampActivityKcal(stored.activityKcal),
    }
  }
  return { ...DEFAULT_CONFIG }
}

export function saveCalorieGoalConfig(patch) {
  const next = { ...getCalorieGoalConfig(), ...patch }
  next.activityKcal = clampActivityKcal(next.activityKcal)
  setStorage(CALORIE_GOAL_KEY, next)
  return next
}

export function getActivityKcalGoal() {
  return getCalorieGoalConfig().activityKcal
}

export function getRepeatLabel(key) {
  return REPEAT_PERIODS.find((p) => p.key === key)?.label ?? '每日'
}
