import { View, Text, ScrollView, Switch } from '@tarojs/components'
import Taro from '@tarojs/taro'
import { useCallback, useState } from 'react'
import {
  BRAND_PINK,
  getWaterReminder,
  saveWaterReminder,
} from '../../../utils/waterStorage'
import './index.scss'

function SettingRow({ label, meta, onClick, showArrow = true }) {
  return (
    <View
      className="wr-row pressable"
      hoverClass="pressable--active"
      onClick={onClick}
    >
      <Text className="wr-row__label">{label}</Text>
      <View className="wr-row__right">
        {meta ? <Text className="wr-row__meta">{meta}</Text> : null}
        {showArrow ? <Text className="wr-row__arrow">›</Text> : null}
      </View>
    </View>
  )
}

function SwitchRow({ label, checked, onChange, showDivider = true }) {
  return (
    <>
      {showDivider ? <View className="wr-card__divider" /> : null}
      <View className="wr-row wr-row--switch">
        <Text className="wr-row__label">{label}</Text>
        <Switch
          className="wr-switch"
          checked={checked}
          color={BRAND_PINK}
          onChange={(e) => onChange(e.detail.value)}
        />
      </View>
    </>
  )
}

const INTERVAL_OPTIONS = [60, 120, 180, 240, 360]

export default function WaterReminderPage() {
  const initial = getWaterReminder()
  const [reminder, setReminder] = useState(initial)

  const patch = useCallback((patchObj) => {
    setReminder((prev) => ({ ...prev, ...patchObj }))
  }, [])

  const handleBack = useCallback(() => {
    Taro.navigateBack()
  }, [])

  const handlePickInterval = useCallback(() => {
    Taro.showActionSheet({
      itemList: INTERVAL_OPTIONS.map((v) => `${v} 分钟`),
      success: (res) => {
        const picked = INTERVAL_OPTIONS[res.tapIndex]
        if (picked) patch({ intervalMin: picked })
      },
    })
  }, [patch])

  const handleSave = useCallback(() => {
    saveWaterReminder(reminder)
    Taro.showToast({ title: '已保存', icon: 'success' })
    setTimeout(() => Taro.navigateBack(), 400)
  }, [reminder])

  return (
    <View className="wr-page">
      <View className="wr-page__header">
        <View
          className="wr-page__back pressable"
          hoverClass="pressable--active"
          onClick={handleBack}
        >
          <Text className="wr-page__back-icon">‹</Text>
        </View>
        <Text className="wr-page__title">记录提醒配置</Text>
        <View className="wr-page__spacer" />
      </View>

      <ScrollView className="wr-page__scroll" scrollY enhanced showScrollbar={false}>
        <View className="wr-page__inner">
          <Text className="wr-section-title">健康提醒</Text>
          <View className="wr-card">
            <SwitchRow
              label="喝水提醒"
              checked={reminder.waterRemind}
              onChange={(v) => patch({ waterRemind: v })}
              showDivider={false}
            />
            <View className="wr-card__divider" />
            <SettingRow
              label="提醒时间段"
              meta={reminder.timeRange}
              onClick={() => {}}
            />
            <View className="wr-card__divider" />
            <SettingRow
              label="提醒间隔"
              meta={`${reminder.intervalMin}分钟`}
              onClick={handlePickInterval}
            />
          </View>

          <Text className="wr-section-title">饮食提醒</Text>
          <View className="wr-card">
            <SwitchRow
              label="早餐提醒"
              checked={reminder.breakfastRemind}
              onChange={(v) => patch({ breakfastRemind: v })}
              showDivider={false}
            />
            <SwitchRow
              label="实时活动"
              checked={reminder.activityRemind}
              onChange={(v) => patch({ activityRemind: v })}
            />
            <SwitchRow
              label="午餐提醒"
              checked={reminder.lunchRemind}
              onChange={(v) => patch({ lunchRemind: v })}
            />
          </View>
        </View>
      </ScrollView>

      <View className="wr-page__footer">
        <View
          className="wr-save pressable"
          hoverClass="pressable--active"
          onClick={handleSave}
        >
          <Text className="wr-save__text">保存</Text>
        </View>
      </View>
    </View>
  )
}
