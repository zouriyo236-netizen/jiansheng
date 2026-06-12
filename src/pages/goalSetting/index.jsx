import { View, Text, ScrollView, Input } from '@tarojs/components'
import Taro from '@tarojs/taro'
import { useMemo, useState } from 'react'
import { getBody, getGoals, saveGoals, calcBmi } from '../../utils/storage'
import {
  computeBmr,
  computeTdee,
  fatLossKcalRange,
  macroFloors,
} from '../../utils/nutrition'
import './index.scss'

const WARN = {
  protein:
    '❌ 蛋白质输入过低！每日蛋白质摄入不应低于当前体重(kg)数，请维持基本肌肉量。',
  carb:
    '❌ 碳水输入过低！长期低于约 100g/日可能影响供能与运动表现，非医学监督下不建议。',
  fat:
    '❌ 脂肪输入过低！每日脂肪不应低于约 0.6×当前体重(kg)，以兼顾激素与脂溶性维生素吸收。',
  kcalBelowCut:
    '❌ 热量输入过低！减脂科学摄入建议落在「TDEE−500」~「TDEE−300」大卡区间，请勿长期低于下限。',
  kcalBelowBmr:
    '❌ 热量已低于估算基础代谢(BMR)，肌肉流失与内分泌紊乱风险升高，请上调摄入或咨询专业人士。',
  kcalAboveCut:
    '⚠️ 热量高于减脂推荐上限：当前数值已超过「TDEE−300」，热量缺口可能偏小，减脂效率或较低。',
}

function buildValidation(body, strings, numbers) {
  const flags = {
    kcal: false,
    protein: false,
    carbs: false,
    fat: false,
  }
  const messages = []

  const { height, weight, age = 24, sex = 'female' } = body
  const wKg = Number(weight) || 0
  const hCm = Number(height) || 0
  const ageY = Number(age) || 24

  if (!wKg || !hCm) {
    return {
      flags,
      messages: ['请先在资料中补全身高、体重(kg)。'],
      bmr: 0,
      tdee: 0,
      kcalMin: 0,
      kcalMax: 0,
      floors: macroFloors(wKg || 50),
    }
  }

  const bmr = computeBmr({ weightKg: wKg, heightCm: hCm, age: ageY, sex })
  const tdee = computeTdee(bmr, 1.2)
  const { min: kcalMin, max: kcalMax } = fatLossKcalRange(tdee)
  const floors = macroFloors(wKg)

  const { kcal, protein, carbs, fat } = strings
  const k = numbers.kcal
  const p = numbers.protein
  const c = numbers.carbs
  const f = numbers.fat

  if (kcal !== '' && !Number.isNaN(k)) {
    if (k < kcalMin) {
      flags.kcal = true
      messages.push(WARN.kcalBelowCut)
    }
    if (k < bmr - 1) {
      flags.kcal = true
      messages.push(WARN.kcalBelowBmr)
    }
    if (k > kcalMax) {
      messages.push(WARN.kcalAboveCut)
    }
  }

  if (protein !== '' && !Number.isNaN(p)) {
    if (p < floors.proteinG - 0.01) {
      flags.protein = true
      messages.push(WARN.protein)
    }
  }

  if (carbs !== '' && !Number.isNaN(c)) {
    if (c < floors.carbG - 0.01) {
      flags.carbs = true
      messages.push(WARN.carb)
    }
  }

  if (fat !== '' && !Number.isNaN(f)) {
    if (f < floors.fatG - 0.01) {
      flags.fat = true
      messages.push(WARN.fat)
    }
  }

  return { flags, messages, bmr, tdee, kcalMin, kcalMax, floors }
}

export default function GoalSetting() {
  const body = getBody() || { height: 0, weight: 0, age: 24, sex: 'female' }
  const initial = getGoals()

  const [targetWeight, setTargetWeight] = useState(String(initial.targetWeight))
  const [kcal, setKcal] = useState(String(initial.kcal))
  const [protein, setProtein] = useState(String(initial.protein))
  const [carbs, setCarbs] = useState(String(initial.carbs))
  const [fat, setFat] = useState(String(initial.fat))

  const strings = useMemo(
    () => ({ targetWeight, kcal, protein, carbs, fat }),
    [targetWeight, kcal, protein, carbs, fat]
  )

  const numbers = useMemo(
    () => ({
      kcal: parseFloat(kcal),
      protein: parseFloat(protein),
      carbs: parseFloat(carbs),
      fat: parseFloat(fat),
    }),
    [kcal, protein, carbs, fat]
  )

  const goalsDraft = useMemo(
    () => ({
      targetWeight: Number(targetWeight) || 0,
      kcal: Number(kcal) || 0,
      protein: Number(protein) || 0,
      carbs: Number(carbs) || 0,
      fat: Number(fat) || 0,
    }),
    [targetWeight, kcal, protein, carbs, fat]
  )

  const { flags, messages, bmr, tdee, kcalMin, kcalMax, floors } = useMemo(
    () => buildValidation(body, strings, numbers),
    [body, strings, numbers]
  )

  const blockedRed = flags.kcal || flags.protein || flags.carbs || flags.fat
  const bmi = useMemo(() => {
    if (!body.height || !body.weight) return '—'
    return calcBmi(body.height, body.weight)
  }, [body])

  const neutralTips = useMemo(() => {
    const tips = [
      `当前身体档案：${body.sex === 'male' ? '男' : '女'}性，${body.height}cm，${body.weight}kg，${body.age ?? 24}岁。`,
      `估算 BMR ≈ ${Math.round(bmr * 100) / 100} kcal/日，TDEE（活动×1.2）≈ ${Math.round(tdee * 100) / 100} kcal/日。`,
      `减脂推荐热量区间约 ${Math.round(kcalMin)} ~ ${Math.round(kcalMax)} kcal/日（TDEE−500 ~ TDEE−300）。`,
      `宏量底线参考：蛋白质 ≥ ${Math.ceil(floors.proteinG)}g，碳水 ≥ ${floors.carbG}g，脂肪 ≥ ${floors.fatG}g（均基于当前体重）。`,
    ]
    return tips
  }, [body, bmr, tdee, kcalMin, kcalMax, floors])

  const handleSave = () => {
    if (blockedRed) {
      Taro.showToast({
        title: '存在标红底线问题，请调整后保存',
        icon: 'none',
        duration: 2200,
      })
      return
    }
    saveGoals(goalsDraft)
    Taro.showToast({ title: '目标已保存', icon: 'success' })
    setTimeout(() => Taro.navigateBack(), 600)
  }

  const warnMessages = [...new Set(messages.filter((m) => m.startsWith('❌')))]
  const softMessages = [...new Set(messages.filter((m) => m.startsWith('⚠️')))]

  return (
    <ScrollView className="goal-page" scrollY enhanced showScrollbar={false}>
      <View className="goal-page__inner">
        <View className="goal-card">
          <Text className="goal-card__title">体重目标</Text>
          <Text className="goal-card__hint">期望减到的目标体重（斤）</Text>
          <View className="goal-input-wrap goal-input-wrap--hero">
            <Input
              className="goal-input goal-input--hero"
              type="digit"
              value={targetWeight}
              onInput={(e) => setTargetWeight(e.detail.value)}
            />
            <Text className="goal-input__unit">斤</Text>
          </View>
        </View>

        <View className="goal-card">
          <Text className="goal-card__title">每日营养目标</Text>
          <View className="goal-grid">
            <View className={`goal-grid__item ${flags.kcal ? 'goal-grid__item--error' : ''}`}>
              <Text className="goal-grid__label">卡路里 (kcal)</Text>
              <Input
                className={`goal-grid__input ${flags.kcal ? 'goal-grid__input--error' : ''}`}
                type="number"
                value={kcal}
                onInput={(e) => setKcal(e.detail.value)}
              />
            </View>
            <View className={`goal-grid__item ${flags.protein ? 'goal-grid__item--error' : ''}`}>
              <Text className="goal-grid__label">蛋白质 (g)</Text>
              <Input
                className={`goal-grid__input ${flags.protein ? 'goal-grid__input--error' : ''}`}
                type="number"
                value={protein}
                onInput={(e) => setProtein(e.detail.value)}
              />
            </View>
            <View className={`goal-grid__item ${flags.carbs ? 'goal-grid__item--error' : ''}`}>
              <Text className="goal-grid__label">碳水 (g)</Text>
              <Input
                className={`goal-grid__input ${flags.carbs ? 'goal-grid__input--error' : ''}`}
                type="number"
                value={carbs}
                onInput={(e) => setCarbs(e.detail.value)}
              />
            </View>
            <View className={`goal-grid__item ${flags.fat ? 'goal-grid__item--error' : ''}`}>
              <Text className="goal-grid__label">脂肪 (g)</Text>
              <Input
                className={`goal-grid__input ${flags.fat ? 'goal-grid__input--error' : ''}`}
                type="number"
                value={fat}
                onInput={(e) => setFat(e.detail.value)}
              />
            </View>
          </View>
          <Text className="goal-card__auto">
            BMR ≈ {Math.round(bmr)} kcal · TDEE ≈ {Math.round(tdee)} kcal · 减脂区间{' '}
            {Math.round(kcalMin)}–{Math.round(kcalMax)} kcal
          </Text>
        </View>

        <View className={`goal-suggest ${warnMessages.length ? 'goal-suggest--has-warn' : ''}`}>
          <Text className="goal-suggest__title">💡 目标设置建议</Text>
          {neutralTips.map((text, i) => (
            <Text key={`n-${i}`} className="goal-suggest__item">
              {text}
            </Text>
          ))}
          {warnMessages.map((text, i) => (
            <Text key={`w-${i}`} className="goal-suggest__warn">
              {text}
            </Text>
          ))}
          {softMessages.map((text, i) => (
            <Text key={`s-${i}`} className="goal-suggest__soft">
              {text}
            </Text>
          ))}
          <Text className="goal-suggest__bmi">当前 BMI：{bmi}</Text>
        </View>

        <View
          className={`goal-save pressable ${blockedRed ? 'goal-save--disabled' : ''}`}
          hoverClass={blockedRed ? '' : 'pressable--active'}
          onClick={handleSave}
        >
          <Text className="goal-save__text">
            {blockedRed ? '请先消除红线问题再保存' : '保存目标'}
          </Text>
        </View>
      </View>
    </ScrollView>
  )
}
