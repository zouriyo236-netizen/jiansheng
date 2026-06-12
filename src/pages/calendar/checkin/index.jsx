import { View, Text, ScrollView } from '@tarojs/components'
import Taro from '@tarojs/taro'
import { useCallback, useMemo, useState } from 'react'
import { ClayIcon } from '../../../components/ClayIcon'
import { addWaterLog, getTodayWaterLogs, getWaterGoal } from '../../../utils/waterStorage'
import './index.scss'

const CAPACITY_OPTIONS = [100, 200, 300, 400]

export default function CalendarCheckinPage() {
  const [selectedMl, setSelectedMl] = useState(200)
  const [refreshKey, setRefreshKey] = useState(0)

  const logs = useMemo(() => getTodayWaterLogs(), [refreshKey])
  const goal = useMemo(() => getWaterGoal(), [refreshKey])
  const todayTotal = useMemo(
    () => logs.reduce((s, l) => s + l.amountMl, 0) || 150,
    [logs]
  )
  const todayCount = logs.length || 1
  const progressPct = Math.min(
    100,
    Math.round((todayTotal / (goal.dailyMl || 1500)) * 100)
  )

  const handleBack = useCallback(() => {
    Taro.navigateBack()
  }, [])

  const handleConfirm = useCallback(() => {
    addWaterLog({
      drinkId: 'water',
      drinkName: '水',
      amountMl: selectedMl,
    })
    Taro.showToast({ title: `+${selectedMl}毫升`, icon: 'none' })
    setRefreshKey((k) => k + 1)
  }, [selectedMl])

  const handleAddRecord = useCallback(() => {
    handleConfirm()
  }, [handleConfirm])

  const handleOpenHistory = useCallback(() => {
    Taro.navigateTo({ url: '/pages/calendar/history/index?type=water' })
  }, [])

  return (
    <View className="cal-checkin-page">
      <View className="cal-checkin-page__header">
        <View
          className="cal-checkin-page__back pressable"
          hoverClass="pressable--active"
          onClick={handleBack}
        >
          <ClayIcon variant="back" size="sm" />
        </View>
        <Text className="cal-checkin-page__title">喝水打卡</Text>
        <View className="cal-checkin-page__spacer" />
      </View>

      <ScrollView className="cal-checkin-page__scroll" scrollY enhanced showScrollbar={false}>
        <View className="cal-checkin-page__inner">
          <View className="cal-checkin-hero">
            <View className="cal-checkin-hero__nums">
              <Text className="cal-checkin-hero__val">{selectedMl}</Text>
              <Text className="cal-checkin-hero__unit">毫升</Text>
            </View>
            <Text className="cal-checkin-hero__sub">今日已饮水 {todayCount} 次</Text>
          </View>

          <View className="cal-checkin-grid">
            {CAPACITY_OPTIONS.map((ml) => {
              const active = selectedMl === ml
              return (
                <View
                  key={ml}
                  className={`cal-checkin-grid__item pressable ${active ? 'cal-checkin-grid__item--active' : ''}`}
                  hoverClass="pressable--active"
                  onClick={() => setSelectedMl(ml)}
                >
                  <Text
                    className={`cal-checkin-grid__text ${active ? 'cal-checkin-grid__text--active' : ''}`}
                  >
                    {ml}ml
                  </Text>
                </View>
              )
            })}
          </View>

          <View
            className="cal-checkin-record pressable"
            hoverClass="pressable--active"
            onClick={handleOpenHistory}
          >
            <Text className="cal-checkin-record__label">今日记录</Text>
            <View className="cal-checkin-record__progress">
              <View
                className="cal-checkin-record__fill"
                style={{ width: `${progressPct}%` }}
              />
            </View>
            <View
              className="cal-checkin-record__add pressable"
              hoverClass="pressable--active"
              onClick={(e) => {
                e?.stopPropagation?.()
                handleAddRecord()
              }}
            >
              <Text className="cal-checkin-record__add-icon">+</Text>
            </View>
          </View>

          <View
            className="cal-checkin-save pressable"
            hoverClass="pressable--active"
            onClick={handleConfirm}
          >
            <Text className="cal-checkin-save__text">确认打卡</Text>
          </View>
        </View>
      </ScrollView>
    </View>
  )
}
