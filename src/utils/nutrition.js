/**
 * 能量与减脂区间计算
 * 注：需求文档中的女性 BMR 式与经典 Mifflin–St Jeor 书写不同，
 * 此处对女性严格按产品给定式校验示例（661 + 9.6W + 1.72H - 4.7A）；
 * 对男性采用标准 Mifflin–St Jeor：10W + 6.25H - 5A + 5
 */

const ACTIVITY_SEDENTARY = 1.2

export function computeBmr({ weightKg, heightCm, age, sex = 'female' }) {
  if (sex === 'male') {
    return 10 * weightKg + 6.25 * heightCm - 5 * age + 5
  }
  // 女性：按需求文档给定系数（与示例 1337.88 一致）
  return 661 + 9.6 * weightKg + 1.72 * heightCm - 4.7 * age
}

export function computeTdee(bmr, activityFactor = ACTIVITY_SEDENTARY) {
  return bmr * activityFactor
}

/** 减脂推荐摄入区间（大卡）：TDEE - 500 ~ TDEE - 300 */
export function fatLossKcalRange(tdee) {
  return {
    min: tdee - 500,
    max: tdee - 300,
  }
}

/** 宏底线（当前体重均指 kg） */
export function macroFloors(weightKg) {
  return {
    proteinG: weightKg * 1,
    /** 碳水：文档未写完；采用非生酮减脂常用安全下限约 100g/日（可改） */
    carbG: 100,
    /** 脂肪：约 0.6g/kg，兼顾激素与脂溶性维生素 */
    fatG: Math.round(weightKg * 0.6 * 10) / 10,
  }
}
