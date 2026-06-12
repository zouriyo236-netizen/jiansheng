import { View, Text, ScrollView, Input } from '@tarojs/components'
import Taro, { useDidShow } from '@tarojs/taro'
import { useCallback, useMemo, useState } from 'react'
import { getWeightLogs, hasUserBodyData, getGoals, saveGoals, addWeightRecord } from '../../utils/storage'
import { getGoalProgress, getHealthTiles } from '../../utils/weightCenter'
import { ModernPageHeader } from '../../components/ModernPageHeader/ModernPageHeader'
import { DatePickerBottomSheet } from '../../components/DatePickerBottomSheet/DatePickerBottomSheet'
import { GradientIcon } from '../../components/GradientIcon'
import { PageBackground } from '../../components/PageBackground'
import { WeightHeroBanner } from './WeightHeroBanner'
import { WeightPlanCard, getPlanMetrics } from './WeightPlanCard'
import './index.scss'
import './weightHeroBanner.scss'
import './weightPlanCard.scss'

function roundStep(v) {
  return Math.round(v / 0.1) * 0.1
}

function clampJin(v) {
  return Math.min(220, Math.max(70, v))
}

export default function WeightDashboard() {
  const [logs, setLogs] = useState([])
  const [saving, setSaving] = useState(false)
  const [targetModalOpen, setTargetModalOpen] = useState(false)
  const [targetInput, setTargetInput] = useState('')
  const [datePickerOpen, setDatePickerOpen] = useState(false)

  const refresh = useCallback(() => {
    setLogs(getWeightLogs())
  }, [])

  useDidShow(refresh)

  const progress = useMemo(() => getGoalProgress(logs), [logs])
  const health = useMemo(() => getHealthTiles(), [logs])
  const bodyReady = hasUserBodyData()
  const goals = useMemo(() => getGoals(), [logs, targetModalOpen])
  const planMetrics = useMemo(
    () => getPlanMetrics(logs, progress, health),
    [logs, progress, health]
  )

  const goSettings = useCallback(() => {
    Taro.navigateTo({ url: '/pages/goalSetting/index' })
  }, [])

  const goBmiCalc = useCallback(() => {
    Taro.navigateTo({ url: '/pages/bmiCalc/index' })
  }, [])

  const goStats = useCallback(() => {
    Taro.switchTab({ url: '/pages/stats/index' })
  }, [])

  const openTargetModal = useCallback(() => {
    setTargetInput(String(goals.targetWeight || progress.targetJin))
    setTargetModalOpen(true)
  }, [goals.targetWeight, progress.targetJin])

  const confirmTarget = useCallback(() => {
    const raw = Number(targetInput)
    const target = roundStep(clampJin(Number.isFinite(raw) && raw > 0 ? raw : progress.targetJin))
    saveGoals({ ...goals, targetWeight: target })
    setTargetModalOpen(false)
    refresh()
    Taro.showToast({ title: '目标已更新', icon: 'success' })
  }, [targetInput, goals, refresh, progress.targetJin])

  const handleDateConfirm = useCallback(() => {
    if (saving) return
    setSaving(true)
    addWeightRecord(progress.currentJin)
    refresh()
    Taro.vibrateShort({ type: 'light' })
    Taro.showToast({ title: '体重已记录', icon: 'success' })
    setSaving(false)
    setDatePickerOpen(false)
  }, [progress.currentJin, refresh, saving])

  return (
    <View className="weight-page">
      <PageBackground variant="tab" />
      <ScrollView className="weight-page__scroll" scrollY enhanced showScrollbar={false}>
        <View className="weight-page__inner">
          <ModernPageHeader userName="元气用户" onSettings={goSettings} />

          <WeightHeroBanner
            currentKg={planMetrics.currentKg}
            onRecord={() => setDatePickerOpen(true)}
          />

          <WeightPlanCard
            currentKg={planMetrics.currentKg}
            targetKg={planMetrics.targetKg}
            bmi={planMetrics.bmi}
            bmiLabel={planMetrics.bmiLabel}
            planDay={planMetrics.planDay}
            gapKg={planMetrics.gapKg}
            logs={logs}
            onEditTarget={openTargetModal}
          />

          <View className="weight-mini-cards">
            <View
              className="weight-mini-card pressable"
              hoverClass="pressable--active"
              onClick={goBmiCalc}
            >
              <GradientIcon variant="weight" size="sm" />
              <View className="weight-mini-card__body">
                <Text className="weight-mini-card__label">BMI</Text>
                {bodyReady ? (
                  <>
                    <Text className="weight-mini-card__val">{health.bmi}</Text>
                    <Text className="weight-mini-card__sub">{health.bmiLabel}</Text>
                  </>
                ) : (
                  <Text className="weight-mini-card__pending">待填写</Text>
                )}
              </View>
            </View>

            <View
              className="weight-mini-card pressable"
              hoverClass="pressable--active"
              onClick={goBmiCalc}
            >
              <GradientIcon variant="calorie" size="sm" />
              <View className="weight-mini-card__body">
                <Text className="weight-mini-card__label">体脂率</Text>
                {bodyReady ? (
                  <>
                    <Text className="weight-mini-card__val">{health.bfp}%</Text>
                    <Text className="weight-mini-card__sub">估算值</Text>
                  </>
                ) : (
                  <Text className="weight-mini-card__pending">待填写</Text>
                )}
              </View>
            </View>
          </View>

          <View
            className="weight-stats-card pressable"
            hoverClass="pressable--active"
            onClick={goStats}
          >
            <GradientIcon variant="repeat" size="sm" />
            <View className="weight-stats-card__body">
              <Text className="weight-stats-card__title">体重统计</Text>
              <Text className="weight-stats-card__sub">查看趋势与历史记录</Text>
            </View>
            <Text className="weight-stats-card__arrow">›</Text>
          </View>
        </View>
      </ScrollView>

      <DatePickerBottomSheet
        open={datePickerOpen}
        onClose={() => setDatePickerOpen(false)}
        onConfirm={handleDateConfirm}
      />

      {targetModalOpen ? (
        <View className="target-modal">
          <View className="target-modal__mask" onClick={() => setTargetModalOpen(false)} />
          <View className="target-modal__panel">
            <Text className="target-modal__title">修改目标体重</Text>
            <Input
              className="target-modal__input"
              type="digit"
              value={targetInput}
              onInput={(e) => setTargetInput(e.detail.value)}
              placeholder="请输入目标体重（斤）"
            />
            <View className="target-modal__actions">
              <View className="target-modal__btn target-modal__btn--ghost" onClick={() => setTargetModalOpen(false)}>
                <Text>取消</Text>
              </View>
              <View className="target-modal__btn target-modal__btn--solid" onClick={confirmTarget}>
                <Text>保存</Text>
              </View>
            </View>
          </View>
        </View>
      ) : null}
    </View>
  )
}
