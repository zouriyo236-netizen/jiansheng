import { View, Text, ScrollView, Input, Picker } from '@tarojs/components'
import Taro from '@tarojs/taro'
import { useCallback, useMemo, useState } from 'react'
import {
  ACTIVITY_LEVELS,
  computeAllMetrics,
  loadProfileFormDefaults,
  saveBmiProfile,
} from '../../utils/bmiCalc'
import './index.scss'

const SEX_OPTIONS = [
  { value: 'male', label: '男' },
  { value: 'female', label: '女' },
]

const GLOSSARY_BLOCKS = [
  {
    title: '【BMI: 身体质量指数】',
    text:
      '世界卫生组织建议用于衡量肥胖程度的常用指标。计算方式：体重(kg) ÷ 身高(m)²。判定区间：<18.5 偏瘦；18.5~23.9 正常；24~27.9 微胖；≥28 肥胖。',
  },
  {
    title: '【BFP: 体脂率】',
    text:
      '指人体脂肪在总体重中所占比例，比单纯体重更能客观反映肥胖程度。本页采用 Deurenberg 公式：BFP = 1.2×BMI + 0.23×年龄 − 5.4 − 10.8×性别(男=1,女=0)。',
  },
  {
    title: '【BMR: 基础代谢率】',
    text:
      '人体在静息状态下维持生命所需的最低能量消耗（kcal/日）。本页采用 Mifflin-St Jeor 公式：男性 = 10×体重 + 6.25×身高 − 5×年龄 + 5；女性 = 10×体重 + 6.25×身高 − 5×年龄 − 161。',
  },
  {
    title: '【TDEE: 每日总热量消耗】',
    text:
      '在基础代谢基础上，结合日常活动水平估算的每日总能量需求。TDEE = BMR × 活动系数。活动系数可在结果区调整（1.2 久坐 ~ 1.9 极重活动）。',
  },
]

function GlossaryDrawer({ open, onClose }) {
  return (
    <View className={`glossary ${open ? 'glossary--open' : ''}`}>
      <View className="glossary__mask" catchMove onClick={onClose} />
      <View className="glossary__panel">
        <View className="glossary__handle" />
        <Text className="glossary__title">术语解释</Text>
        <ScrollView className="glossary__scroll" scrollY enhanced showScrollbar={false}>
          {GLOSSARY_BLOCKS.map((block) => (
            <View key={block.title} className="glossary__card">
              <Text className="glossary__card-title">{block.title}</Text>
              <Text className="glossary__card-text">{block.text}</Text>
            </View>
          ))}
        </ScrollView>
      </View>
    </View>
  )
}

function MetricRow({ en, cn, value, unit, tag }) {
  return (
    <View className="bmi-metric">
      <View className="bmi-metric__left">
        <Text className="bmi-metric__en">{en}</Text>
        <Text className="bmi-metric__cn">{cn}</Text>
      </View>
      <View className="bmi-metric__right">
        <Text className="bmi-metric__val">
          {value}
          {unit}
        </Text>
        {tag ? (
          <Text className={`bmi-metric__tag bmi-metric__tag--${tag.tone}`}>{tag.label}</Text>
        ) : null}
      </View>
    </View>
  )
}

export default function BmiCalc() {
  const defaults = useMemo(() => loadProfileFormDefaults(), [])
  const [sex, setSex] = useState(defaults.sex)
  const [height, setHeight] = useState(defaults.height)
  const [weight, setWeight] = useState(defaults.weight)
  const [age, setAge] = useState(defaults.age)
  const [activityIndex, setActivityIndex] = useState(() => {
    const idx = ACTIVITY_LEVELS.findIndex((l) => l.key === defaults.activityFactor)
    return idx >= 0 ? idx : 0
  })
  const [glossaryOpen, setGlossaryOpen] = useState(false)

  const formReady =
    (sex === 'male' || sex === 'female') &&
    String(height).trim() &&
    String(weight).trim() &&
    String(age).trim()

  const activityFactor = ACTIVITY_LEVELS[activityIndex]?.key || 1.2

  const metrics = useMemo(() => {
    if (!formReady) return null
    return computeAllMetrics({
      sex,
      heightCm: height,
      weightKg: weight,
      age,
      activityFactor,
    })
  }, [formReady, sex, height, weight, age, activityFactor])

  const sexLabel = sex === 'male' ? '男' : '女'

  const handleSexPick = useCallback((e) => {
    const idx = Number(e.detail.value)
    setSex(SEX_OPTIONS[idx]?.value || 'female')
  }, [])

  const handleActivityPick = useCallback((e) => {
    setActivityIndex(Number(e.detail.value) || 0)
  }, [])

  const handleSave = useCallback(() => {
    if (!formReady || !metrics) {
      Taro.showToast({ title: '请先填写完整信息', icon: 'none' })
      return
    }
    const ok = saveBmiProfile({
      sex,
      heightCm: height,
      weightKg: weight,
      age,
      activityFactor,
      metrics,
    })
    if (!ok) {
      Taro.showToast({ title: '保存失败', icon: 'none' })
      return
    }
    Taro.showToast({ title: '已同步至首页', icon: 'success' })
    setTimeout(() => Taro.navigateBack(), 500)
  }, [formReady, metrics, sex, height, weight, age, activityFactor])

  return (
    <View className="bmi-page">
      <ScrollView className="bmi-page__scroll" scrollY enhanced showScrollbar={false}>
        <View className="bmi-page__inner">
          <View className="bmi-card">
            <Text className="bmi-card__title">身体档案</Text>

            <Picker
              mode="selector"
              range={SEX_OPTIONS.map((o) => o.label)}
              value={sex === 'male' ? 0 : 1}
              onChange={handleSexPick}
            >
              <View className="bmi-form-row pressable" hoverClass="pressable--active">
                <Text className="bmi-form-row__label">性别</Text>
                <View className="bmi-form-row__right">
                  <Text className="bmi-form-row__value bmi-form-row__value--filled">{sexLabel}</Text>
                </View>
              </View>
            </Picker>

            <View className="bmi-form-row">
              <Text className="bmi-form-row__label">身高</Text>
              <View className="bmi-form-row__right">
                <Input
                  className="bmi-form-row__input"
                  type="digit"
                  placeholder="请输入"
                  value={height}
                  onInput={(e) => setHeight(e.detail.value)}
                />
                <Text className="bmi-form-row__unit">cm</Text>
              </View>
            </View>

            <View className="bmi-form-row">
              <Text className="bmi-form-row__label">体重</Text>
              <View className="bmi-form-row__right">
                <Input
                  className="bmi-form-row__input"
                  type="digit"
                  placeholder="请输入"
                  value={weight}
                  onInput={(e) => setWeight(e.detail.value)}
                />
                <Text className="bmi-form-row__unit">kg</Text>
              </View>
            </View>

            <View className="bmi-form-row">
              <Text className="bmi-form-row__label">年龄</Text>
              <View className="bmi-form-row__right">
                <Input
                  className="bmi-form-row__input"
                  type="number"
                  placeholder="请输入"
                  value={age}
                  onInput={(e) => setAge(e.detail.value)}
                />
                <Text className="bmi-form-row__unit">岁</Text>
              </View>
            </View>
          </View>

          <View className={`bmi-results-wrap ${formReady ? '' : 'bmi-results-wrap--locked'}`}>
            {!formReady && (
              <View className="bmi-results-lock">
                <Text className="bmi-results-lock__text">填写上方四项后查看计算结果</Text>
              </View>
            )}

            <View className="bmi-results">
              <View className="bmi-results__head">
                <Text className="bmi-results__title">计算结果</Text>
                <Text
                  className="bmi-results__glossary pressable"
                  hoverClass="pressable--active"
                  onClick={() => setGlossaryOpen(true)}
                >
                  BMI·BFP·BMR·TDEE术语解释?
                </Text>
              </View>

              {metrics ? (
                <>
                  <MetricRow
                    en="BMI"
                    cn="身体质量指数"
                    value={metrics.bmi.toFixed(2)}
                    unit=""
                    tag={metrics.bmiStatus}
                  />
                  <MetricRow
                    en="BFP"
                    cn="体脂率"
                    value={metrics.bfp.toFixed(2)}
                    unit="%"
                    tag={metrics.bfpStatus}
                  />
                  <MetricRow en="BMR" cn="基础代谢率" value={metrics.bmr} unit=" kcal" />
                  <MetricRow en="TDEE" cn="每日总热量消耗" value={metrics.tdee} unit=" kcal" />

                  <View className="bmi-activity">
                    <Text className="bmi-activity__label">活动系数（调整 TDEE）</Text>
                    <Picker
                      mode="selector"
                      range={ACTIVITY_LEVELS.map((l) => l.label)}
                      value={activityIndex}
                      onChange={handleActivityPick}
                    >
                      <View className="bmi-activity__picker pressable" hoverClass="pressable--active">
                        <Text className="bmi-activity__picker-text">
                          {ACTIVITY_LEVELS[activityIndex]?.label}
                        </Text>
                      </View>
                    </Picker>
                  </View>
                </>
              ) : null}
            </View>
          </View>

          <View
            className={`bmi-save pressable ${formReady ? '' : 'bmi-save--disabled'}`}
            hoverClass={formReady ? 'pressable--active' : ''}
            onClick={formReady ? handleSave : undefined}
          >
            <Text className="bmi-save__text">保存并同步至首页</Text>
          </View>
        </View>
      </ScrollView>

      <GlossaryDrawer open={glossaryOpen} onClose={() => setGlossaryOpen(false)} />
    </View>
  )
}
