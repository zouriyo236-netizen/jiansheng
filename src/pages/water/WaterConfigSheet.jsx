import { View, Text, ScrollView } from '@tarojs/components'
import Taro from '@tarojs/taro'
import { useCallback, useEffect, useState } from 'react'
import { WaterDrinkIcon } from '../../components/WaterDrinkIcon'
import { hideTabBarForOverlay, showTabBarAfterOverlay } from '../../utils/tabBar'
import { OVERLAY_SHELL_STYLE } from '../../utils/overlayShell'
import {
  getWaterDrinks,
  getWaterGoal,
  saveWaterGoal,
  markWaterGoalSet,
  formatMl,
} from '../../utils/waterStorage'
import './waterConfigSheet.scss'

function ConfigRow({ emoji, label, meta, onClick }) {
  return (
    <View
      className="wc-row pressable"
      hoverClass="pressable--active"
      onClick={onClick}
    >
      <View className="wc-row__left">
        {emoji ? <Text className="wc-row__emoji">{emoji}</Text> : null}
        <Text className="wc-row__label">{label}</Text>
      </View>
      <View className="wc-row__right">
        {meta ? <Text className="wc-row__meta">{meta}</Text> : null}
        <Text className="wc-row__arrow">›</Text>
      </View>
    </View>
  )
}

export function WaterConfigSheet({ open, onClose, onSaved }) {
  const [visible, setVisible] = useState(false)
  const [animIn, setAnimIn] = useState(false)
  const [drinks, setDrinks] = useState([])
  const [goal, setGoal] = useState({ dailyMl: 1500 })

  const reload = useCallback(() => {
    setDrinks(getWaterDrinks())
    setGoal(getWaterGoal())
  }, [])

  useEffect(() => {
    if (open) {
      hideTabBarForOverlay()
      reload()
      setVisible(true)
      requestAnimationFrame(() => setAnimIn(true))
      return undefined
    }
    setAnimIn(false)
    const timer = setTimeout(() => {
      setVisible(false)
      showTabBarAfterOverlay()
    }, 280)
    return () => clearTimeout(timer)
  }, [open, reload])

  const handleSave = useCallback(() => {
    saveWaterGoal(goal)
    markWaterGoalSet()
    Taro.showToast({ title: '已保存', icon: 'success' })
    onSaved?.()
    onClose?.()
  }, [goal, onClose, onSaved])

  const handleOpenGoal = useCallback(() => {
    Taro.navigateTo({ url: '/pages/water/goal/index' })
  }, [])

  const handleOpenReminder = useCallback(() => {
    Taro.navigateTo({ url: '/pages/water/reminder/index' })
  }, [])

  const handleOpenDrinks = useCallback(() => {
    Taro.navigateTo({ url: '/pages/water/drinks/index' })
  }, [])

  if (!visible) return null

  const previewDrinks = drinks.slice(0, 3)

  return (
    <View
      className={`wc-sheet ${animIn ? 'wc-sheet--open' : ''}`}
      catchMove
      style={OVERLAY_SHELL_STYLE}
      onTouchMove={(e) => e.stopPropagation?.()}
    >
      <View className="wc-sheet__mask" onClick={onClose} />
      <View className={`wc-sheet__panel ${animIn ? 'wc-sheet__panel--open' : ''}`}>
        <View className="wc-sheet__handle" />

        <View className="wc-sheet__header">
          <Text className="wc-sheet__title">配置中心</Text>
        </View>

        <ScrollView className="wc-sheet__scroll" scrollY enhanced showScrollbar={false}>
          <View className="wc-sheet__body">
            <View className="wc-card">
              <ConfigRow
                emoji="🎯"
                label="每日喝水目标"
                meta={`${formatMl(goal.dailyMl)} 毫升`}
                onClick={handleOpenGoal}
              />
              <View className="wc-card__divider" />
              <ConfigRow
                emoji="🔔"
                label="定时喝水提醒"
                onClick={handleOpenReminder}
              />
            </View>

            <View className="wc-card">
              {previewDrinks.map((d, i) => (
                <View key={d.id}>
                  {i > 0 ? <View className="wc-card__divider" /> : null}
                  <View className="wc-row">
                    <View className="wc-row__left">
                      <WaterDrinkIcon variant={d.gradient || 'water'} size="sm" />
                      <Text className="wc-row__label">
                        选项{i + 1} ({d.name})
                      </Text>
                    </View>
                    <Text className="wc-row__meta">{d.amountMl} 毫升</Text>
                  </View>
                </View>
              ))}
              <View
                className="wc-more pressable"
                hoverClass="pressable--active"
                onClick={handleOpenDrinks}
              >
                <Text className="wc-more__text">查看更多</Text>
              </View>
            </View>
          </View>
        </ScrollView>

        <View className="wc-sheet__footer">
          <View
            className="wc-save pressable"
            hoverClass="pressable--active"
            onClick={handleSave}
          >
            <Text className="wc-save__text">继续 ✨</Text>
          </View>
        </View>
      </View>
    </View>
  )
}
