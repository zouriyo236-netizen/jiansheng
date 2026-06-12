import { View, Text, ScrollView, Switch } from '@tarojs/components'
import Taro from '@tarojs/taro'
import { useCallback, useState } from 'react'
import {
  BRAND_PINK,
  formatMl,
  getWaterGoal,
  saveWaterGoal,
} from '../../../utils/waterStorage'
import './index.scss'

function SettingRow({ label, meta, onClick, showArrow = true }) {
  return (
    <View
      className="wg-row pressable"
      hoverClass="pressable--active"
      onClick={onClick}
    >
      <Text className="wg-row__label">{label}</Text>
      <View className="wg-row__right">
        {meta ? <Text className="wg-row__meta">{meta}</Text> : null}
        {showArrow ? <Text className="wg-row__arrow">›</Text> : null}
      </View>
    </View>
  )
}

const GOAL_OPTIONS = [1200, 1500, 1800, 2000, 2400]

export default function WaterGoalPage() {
  const initial = getWaterGoal()
  const [dailyMl, setDailyMl] = useState(initial.dailyMl)
  const [repeatCycle] = useState(initial.repeatCycle || '每日')
  const [remindEnabled, setRemindEnabled] = useState(initial.remindEnabled)

  const handleBack = useCallback(() => {
    Taro.navigateBack()
  }, [])

  const handlePickGoal = useCallback(() => {
    Taro.showActionSheet({
      itemList: GOAL_OPTIONS.map((v) => `${formatMl(v)} 毫升`),
      success: (res) => {
        const picked = GOAL_OPTIONS[res.tapIndex]
        if (picked) setDailyMl(picked)
      },
    })
  }, [])

  const handleSave = useCallback(() => {
    saveWaterGoal({ dailyMl, repeatCycle, remindEnabled })
    Taro.showToast({ title: '已保存', icon: 'success' })
    setTimeout(() => Taro.navigateBack(), 400)
  }, [dailyMl, repeatCycle, remindEnabled])

  return (
    <View className="wg-page">
      <View className="wg-page__header">
        <View
          className="wg-page__back pressable"
          hoverClass="pressable--active"
          onClick={handleBack}
        >
          <Text className="wg-page__back-icon">‹</Text>
        </View>
        <Text className="wg-page__title">喝水目标设置</Text>
        <View className="wg-page__spacer" />
      </View>

      <ScrollView className="wg-page__scroll" scrollY enhanced showScrollbar={false}>
        <View className="wg-page__inner">
          <View className="wg-card">
            <SettingRow
              label="喝水量目标"
              meta={`${formatMl(dailyMl)} 毫升`}
              onClick={handlePickGoal}
            />
            <View className="wg-card__divider" />
            <SettingRow label="目标重复周期" meta={repeatCycle} onClick={() => {}} />
          </View>

          <View className="wg-card">
            <View className="wg-row wg-row--switch">
              <Text className="wg-row__label">提醒</Text>
              <Switch
                className="wg-switch"
                checked={remindEnabled}
                color={BRAND_PINK}
                onChange={(e) => setRemindEnabled(e.detail.value)}
              />
            </View>
          </View>
        </View>
      </ScrollView>

      <View className="wg-page__footer">
        <View
          className="wg-save pressable"
          hoverClass="pressable--active"
          onClick={handleSave}
        >
          <Text className="wg-save__text">保存</Text>
        </View>
      </View>
    </View>
  )
}
