import Taro from '@tarojs/taro'
import {
  KEYS,
  getBody,
  getGoals,
  setStorage,
  saveBody,
  saveGoals,
  addWeightRecord,
  kgToJin,
} from './storage'
import { STORAGE_KEYS } from './userState'

export const PENDING_LABEL = '待填写'

export const ACTIVITY_LEVELS = [
  { key: 1.2, label: '久坐（几乎不运动）' },
  { key: 1.375, label: '轻度（每周 1–3 次）' },
  { key: 1.55, label: '中度（每周 3–5 次）' },
  { key: 1.725, label: '重度（每天训练）' },
  { key: 1.9, label: '极重（体力劳动+训练）' },
]

/** BMI = kg / m² */
export function calcBMI(weightKg, heightCm) {
  const h = Number(heightCm) / 100
  const w = Number(weightKg)
  if (!h || !w) return 0
  return w / (h * h)
}

/** BFP = 1.2×BMI + 0.23×age − 5.4 − 10.8×sex(男1女0) */
export function calcBFP(bmi, age, sex) {
  const sexVal = sex === 'male' ? 1 : 0
  return 1.2 * bmi + 0.23 * Number(age) - 5.4 - 10.8 * sexVal
}

/** Mifflin-St Jeor 基础代谢（kcal/日，未乘活动系数） */
export function calcBMR(weightKg, heightCm, age, sex) {
  const w = Number(weightKg)
  const h = Number(heightCm)
  const a = Number(age)
  if (!w || !h || !a) return 0
  if (sex === 'male') {
    return 10 * w + 6.25 * h - 5 * a + 5
  }
  return 10 * w + 6.25 * h - 5 * a - 161
}

export function calcTDEE(bmr, activityFactor = 1.2) {
  return bmr * Number(activityFactor)
}

export function getBmiStatus(bmi) {
  if (bmi < 18.5) return { label: '偏瘦', tone: 'thin' }
  if (bmi < 24) return { label: '正常', tone: 'normal' }
  if (bmi < 28) return { label: '微胖', tone: 'over' }
  return { label: '肥胖', tone: 'obese' }
}

export function getBfpStatus(bfp, sex) {
  if (sex === 'male') {
    if (bfp < 10) return { label: '偏低', tone: 'thin' }
    if (bfp < 18) return { label: '正常', tone: 'normal' }
    if (bfp < 25) return { label: '偏高', tone: 'over' }
    return { label: '过高', tone: 'obese' }
  }
  if (bfp < 18) return { label: '偏低', tone: 'thin' }
  if (bfp < 28) return { label: '正常', tone: 'normal' }
  if (bfp < 32) return { label: '偏高', tone: 'over' }
  return { label: '过高', tone: 'obese' }
}

export function computeAllMetrics({ sex, heightCm, weightKg, age, activityFactor = 1.2 }) {
  const bmi = calcBMI(weightKg, heightCm)
  const bfp = calcBFP(bmi, age, sex)
  const bmr = calcBMR(weightKg, heightCm, age, sex)
  const tdee = calcTDEE(bmr, activityFactor)
  return {
    bmi: Math.round(bmi * 100) / 100,
    bfp: Math.round(bfp * 100) / 100,
    bmr: Math.round(bmr),
    tdee: Math.round(tdee),
    bmiStatus: getBmiStatus(bmi),
    bfpStatus: getBfpStatus(bfp, sex),
  }
}

export function loadProfileFormDefaults() {
  const body = getBody()
  return {
    sex: body.sex || 'female',
    height: String(body.height || 165),
    weight: String(body.weight || 60),
    age: String(body.age ?? 25),
    activityFactor: body.activityFactor || 1.2,
  }
}

/** 保存至全局缓存并同步首页目标热量 */
export function saveBmiProfile({ sex, heightCm, weightKg, age, activityFactor, metrics }) {
  const h = Number(heightCm)
  const w = Number(weightKg)
  const a = Number(age)
  if (!h || !w || !a) return false

  saveBody({
    height: h,
    weight: w,
    age: a,
    sex,
    activityFactor: Number(activityFactor) || 1.2,
  })

  const goals = getGoals()
  const tdee =
    metrics?.tdee ||
    Math.round(calcTDEE(metrics?.bmr || calcBMR(w, h, a, sex), activityFactor))
  saveGoals({ ...goals, kcal: tdee })

  Taro.setStorageSync(
    'bmiMetrics',
    metrics ||
      computeAllMetrics({ sex, heightCm: h, weightKg: w, age: a, activityFactor })
  )

  addWeightRecord(kgToJin(w))

  return true
}
