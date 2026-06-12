import Taro from '@tarojs/taro'
import { calcBMR, calcTDEE } from './bmiCalc'
import { toDateKey } from './userState'

export const KEYS = {
  BODY: 'yuanqi_body',
  GOALS: 'yuanqi_goals',
  WEIGHT_LOGS: 'yuanqi_weight_logs',
  HISTORY: 'yuanqi_history',
  PENDING_FOOD: 'yuanqi_pending_food',
  PROFILE: 'yuanqi_profile',
}

/** 默认示例档案：25 岁 · 165cm · 120 斤（60kg） */
export const DEFAULT_WEIGHT_JIN = 120

export const DEFAULT_BODY = {
  height: 165,
  weight: 60,
  age: 25,
  sex: 'female',
  activityFactor: 1.2,
}

export function jinToKg(jin) {
  return Math.round((Number(jin) / 2) * 10) / 10
}

export function kgToJin(kg) {
  return Math.round(Number(kg) * 2 * 10) / 10
}

export function buildDefaultGoals() {
  const { height, weight, age, sex, activityFactor } = DEFAULT_BODY
  const bmr = calcBMR(weight, height, age, sex)
  const tdee = Math.round(calcTDEE(bmr, activityFactor))
  return {
    targetWeight: DEFAULT_WEIGHT_JIN,
    kcal: tdee,
    protein: Math.round(weight),
    carbs: 150,
    fat: Math.round(weight * 0.6),
  }
}

export const DEFAULT_GOALS = buildDefaultGoals()

export function hasUserBodyData() {
  try {
    return !!Taro.getStorageSync('hasSetBodyData')
  } catch (e) {
    return false
  }
}

export function isUsingDefaultProfile() {
  return !hasUserBodyData()
}

export function getStorage(key, fallback) {
  try {
    const val = Taro.getStorageSync(key)
    return val !== '' && val !== undefined && val !== null ? val : fallback
  } catch (e) {
    return fallback
  }
}

export function setStorage(key, data) {
  Taro.setStorageSync(key, data)
}

export function getBody() {
  bootstrapUserBodyData()
  if (hasUserBodyData()) {
    try {
      const userBody = Taro.getStorageSync('userBodyData')
      if (userBody?.height && userBody?.weight) {
        const stored = getStorage(KEYS.BODY, null) || {}
        return {
          height: Number(userBody.height),
          weight: Number(userBody.weight),
          age: Number(userBody.age ?? stored.age ?? DEFAULT_BODY.age),
          sex: userBody.sex || stored.sex || DEFAULT_BODY.sex,
          activityFactor: Number(
            userBody.activityFactor ?? stored.activityFactor ?? DEFAULT_BODY.activityFactor
          ),
        }
      }
    } catch (e) {
      /* ignore */
    }

    const stored = getStorage(KEYS.BODY, null)
    if (stored?.height && stored?.weight) return stored
  }

  return { ...DEFAULT_BODY }
}

export function saveBody(body) {
  const payload = {
    height: Number(body.height),
    weight: Number(body.weight),
    age: Number(body.age) || DEFAULT_BODY.age,
    sex: body.sex || 'female',
    activityFactor: Number(body.activityFactor) || 1.2,
  }
  setStorage(KEYS.BODY, payload)
  try {
    const prev = Taro.getStorageSync('userBodyData') || {}
    Taro.setStorageSync('userBodyData', {
      ...prev,
      ...payload,
      currentWeight: payload.weight,
    })
    Taro.setStorageSync('hasSetBodyData', true)
  } catch (e) {
    /* ignore */
  }
  return payload
}

export function getGoals() {
  bootstrapUserBodyData()
  if (!hasUserBodyData()) {
    return buildDefaultGoals()
  }
  const stored = getStorage(KEYS.GOALS, null)
  if (stored?.kcal) return { ...buildDefaultGoals(), ...stored }
  return { ...buildDefaultGoals(), ...stored }
}

export function saveGoals(goals) {
  setStorage(KEYS.GOALS, goals)
  try {
    const prev = Taro.getStorageSync('userBodyData') || {}
    Taro.setStorageSync('userBodyData', {
      ...prev,
      targetWeight: Number(goals?.targetWeight) || prev.targetWeight,
    })
  } catch (e) {
    /* ignore */
  }
}

export function normalizeWeightLog(entry) {
  const time = entry?.time || Date.now()
  const d = new Date(time)
  const weightJin = Math.round(Number(entry?.weightJin ?? entry?.weight) * 10) / 10
  return {
    id: entry?.id || `wl_${time}`,
    weight: weightJin,
    weightJin,
    time,
    dateKey: entry?.dateKey || toDateKey(d),
    label: entry?.label || `${d.getMonth() + 1}/${d.getDate()}`,
  }
}

function migrateWeightLogs(raw) {
  if (!Array.isArray(raw)) return []
  return raw.map(normalizeWeightLog).sort((a, b) => a.time - b.time)
}

export function getDefaultWeightLogs() {
  const now = Date.now()
  const day = 86400000
  return [
    normalizeWeightLog({
      id: 'wl_demo_1',
      weight: 122,
      time: now - 14 * day,
    }),
    normalizeWeightLog({
      id: 'wl_demo_2',
      weight: DEFAULT_WEIGHT_JIN,
      time: now,
    }),
  ]
}

/** 读取体重记录（持久化）；未填写真实资料时返回示例一条 */
export function getWeightLogs() {
  const raw = getStorage(KEYS.WEIGHT_LOGS, null)
  if (raw && raw.length) {
    return migrateWeightLogs(raw)
  }
  if (!hasUserBodyData()) {
    return getDefaultWeightLogs()
  }
  return []
}

export function saveWeightLogs(logs) {
  const normalized = migrateWeightLogs(logs)
  setStorage(KEYS.WEIGHT_LOGS, normalized)
  return normalized
}

/** 追加/更新当日体重记录（斤）并同步 body 缓存 */
export function addWeightRecord(weightJin) {
  const w = Math.round(Number(weightJin) * 10) / 10
  if (!w || w <= 0) return null

  const now = Date.now()
  const dateKey = toDateKey(now)
  const logs = getWeightLogs().filter((l) => l.dateKey !== dateKey)
  const entry = normalizeWeightLog({ weight: w, time: now, dateKey })
  const next = [...logs, entry].sort((a, b) => a.time - b.time)
  saveWeightLogs(next)

  const body = getBody()
  const kg = jinToKg(w)
  saveBody({ ...body, weight: kg })
  try {
    const prev = Taro.getStorageSync('userBodyData') || {}
    Taro.setStorageSync('userBodyData', {
      ...prev,
      currentWeight: kg,
    })
  } catch (e) {
    /* ignore */
  }

  return entry
}

/** 删除单条体重记录并同步 body 缓存 */
export function deleteWeightRecord(id) {
  if (!id) return false
  const logs = getWeightLogs().filter((l) => l.id !== id)
  if (logs.length === getWeightLogs().length) return false
  saveWeightLogs(logs)

  const body = getBody()
  const latest = logs.length ? logs[logs.length - 1] : null
  if (latest) {
    const kg = jinToKg(latest.weightJin)
    saveBody({ ...body, weight: kg })
    try {
      const prev = Taro.getStorageSync('userBodyData') || {}
      Taro.setStorageSync('userBodyData', { ...prev, currentWeight: kg })
    } catch (e) {
      /* ignore */
    }
  }
  return true
}

export function bootstrapUserBodyData() {
  try {
    const user = Taro.getStorageSync('userBodyData') || {}
    const body = getStorage(KEYS.BODY, {}) || {}
    const goals = getStorage(KEYS.GOALS, {}) || {}

    const merged = {
      ...body,
      ...user,
      height: Number(user.height ?? body.height ?? 0),
      weight: Number(user.weight ?? body.weight ?? 0),
      age: Number(user.age ?? body.age ?? DEFAULT_BODY.age),
      sex: user.sex || body.sex || DEFAULT_BODY.sex,
      activityFactor: Number(
        user.activityFactor ?? body.activityFactor ?? DEFAULT_BODY.activityFactor
      ),
      currentWeight: Number(user.currentWeight ?? user.weight ?? body.weight ?? 0),
      targetWeight: Number(user.targetWeight ?? goals.targetWeight ?? 0),
    }

    if (merged.height > 0 && merged.weight > 0) {
      setStorage(KEYS.BODY, {
        height: merged.height,
        weight: merged.weight,
        age: merged.age,
        sex: merged.sex,
        activityFactor: merged.activityFactor,
      })
      Taro.setStorageSync('userBodyData', merged)
      Taro.setStorageSync('hasSetBodyData', true)
    }
  } catch (e) {
    /* ignore */
  }
}

/** @deprecated 使用 addWeightRecord */
export function updateTodayWeightJin(weightJin) {
  return !!addWeightRecord(weightJin)
}

export function getHistoryEntries() {
  return getStorage(KEYS.HISTORY, [])
}

export function addHistoryEntry(entry) {
  const list = getHistoryEntries()
  list.unshift({
    id: `food_${Date.now()}`,
    time: Date.now(),
    ...entry,
  })
  setStorage(KEYS.HISTORY, list)
  return list
}

export function calcBmi(heightCm, weightKg) {
  const h = heightCm / 100
  return Math.round((weightKg / (h * h)) * 10) / 10
}

export function calcDailyKcal(heightCm, weightKg) {
  const bmr = 10 * weightKg + 6.25 * heightCm - 5 * 28 + 5
  return Math.round(bmr * 1.35)
}

export function getGoalSuggestions(body, goals) {
  const bmi = calcBmi(body.height, body.weight)
  const proteinMin = Math.round(body.weight * 1)
  return [
    `根据你的 BMI（${bmi}），减脂期建议蛋白质不低于 ${proteinMin}g（约 1g/kg 当前体重）以护肌肉。`,
    `当前热量目标 ${goals.kcal} kcal，请结合 TDEE 减脂区间与下方红线提示调整。`,
    `脂肪建议选择优质来源；碳水在非医学监督下不宜长期过低。`,
  ]
}
