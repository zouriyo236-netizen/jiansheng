import { View, Text, Input } from '@tarojs/components'
import Taro from '@tarojs/taro'
import { useCallback, useEffect, useMemo, useState } from 'react'
import {
  CHECKIN_UNIT,
  getActionCategoryLabel,
  getDefaultCheckInMinutes,
  pushRecentId,
} from './workoutData'
import { useOverlayTabBar } from '../../hooks/useOverlayTabBar'
import { OVERLAY_SHELL_STYLE } from '../../utils/overlayShell'
import { parseDateKey, toDateKey } from '../../utils/userState'
import { addWorkoutLog, calcWorkoutKcal } from '../../utils/workoutStorage'
import { ThreeMonthDateSheet } from '../healthRings/ThreeMonthDateSheet'
import './checkInSheet.scss'

const CHECKIN_SHELL_STYLE = {
  ...OVERLAY_SHELL_STYLE,
  zIndex: 100002,
}

function formatRecordTimeLabel(dateKey, todayKey) {
  const d = new Date()
  const pad = (n) => String(n).padStart(2, '0')
  const time = `${pad(d.getHours())}:${pad(d.getMinutes())}`
  if (dateKey === todayKey) return `今日, ${time}`
  const { month, day } = parseDateKey(dateKey)
  return `${month + 1}月${day}日, ${time}`
}

export function CheckInSheet({
  open,
  action,
  dateKey,
  todayKey,
  onClose,
  onConfirmed,
  onDateKeyChange,
}) {
  const [visible, setVisible] = useState(false)
  const [animIn, setAnimIn] = useState(false)
  const [fav, setFav] = useState(false)
  const [amount, setAmount] = useState('30')
  const [dateSheetOpen, setDateSheetOpen] = useState(false)

  useOverlayTabBar(open && !!action)

  useEffect(() => {
    if (open && action) {
      setAmount(getDefaultCheckInMinutes(action))
      setFav(false)
      setDateSheetOpen(false)
      setVisible(true)
      requestAnimationFrame(() => setAnimIn(true))
      return undefined
    }
    setAnimIn(false)
    setDateSheetOpen(false)
    const timer = setTimeout(() => setVisible(false), 320)
    return () => clearTimeout(timer)
  }, [open, action])

  const displayKcal = useMemo(() => {
    if (!action) return 0
    return calcWorkoutKcal(action, amount)
  }, [action, amount])

  const handleRecord = useCallback(() => {
    if (!action?.id) return
    const minutes = Math.max(1, Number(amount) || 1)
    const resolvedTodayKey = todayKey || toDateKey()
    const resolvedDateKey = dateKey || resolvedTodayKey
    pushRecentId(action.id)
    addWorkoutLog({
      action,
      minutes,
      dateKey: resolvedDateKey,
    })
    Taro.vibrateShort({ type: 'medium' })
    Taro.showToast({ title: '记录成功', icon: 'success' })
    onConfirmed?.(action, minutes)
    onClose?.()
  }, [action, amount, dateKey, todayKey, onClose, onConfirmed])

  if (!visible || !action) return null

  const resolvedTodayKey = todayKey || toDateKey()
  const resolvedDateKey = dateKey || resolvedTodayKey
  const timeLabel = formatRecordTimeLabel(resolvedDateKey, resolvedTodayKey)
  const categoryLabel = getActionCategoryLabel(action)

  return (
    <View
      className={`wk-log ${animIn ? 'wk-log--open' : ''}`}
      catchMove
      style={CHECKIN_SHELL_STYLE}
      onTouchMove={(e) => e.stopPropagation?.()}
    >
      <View className="wk-log__mask" onClick={onClose} />
      <View className={`wk-log__panel ${animIn ? 'wk-log__panel--open' : ''}`}>
        <View className="wk-log__handle" />

        <View className="wk-log__header">
          <View
            className="wk-log__close pressable"
            hoverClass="pressable--active"
            onClick={onClose}
          >
            <Text className="wk-log__close-icon">×</Text>
          </View>
          <View
            className="wk-log__datetime pressable"
            hoverClass="pressable--active"
            onClick={() => setDateSheetOpen(true)}
          >
            <Text className="wk-log__datetime-text">{timeLabel}</Text>
            <Text className="wk-log__datetime-caret">▾</Text>
          </View>
          <View className="wk-log__header-spacer" />
        </View>

        <View className="wk-log__card">
          <View className="wk-log__card-top">
            <Text className="wk-log__card-name">{action.name}</Text>
            <View
              className="wk-log__fav pressable"
              hoverClass="pressable--active"
              onClick={() => setFav((v) => !v)}
            >
              <Text className={`wk-log__fav-icon ${fav ? 'wk-log__fav-icon--on' : ''}`}>
                {fav ? '⭐' : '☆'}
              </Text>
            </View>
          </View>
          <View className="wk-log__card-meta">
            <View className="wk-log__meta-col">
              <Text className="wk-log__meta-label">卡路里消耗</Text>
              <Text className="wk-log__meta-value">{displayKcal}千卡</Text>
            </View>
            <View className="wk-log__meta-col">
              <Text className="wk-log__meta-label">分类</Text>
              <Text className="wk-log__meta-value">{categoryLabel}</Text>
            </View>
          </View>
        </View>

        <View className="wk-log__input-zone">
          <View className="wk-log__amount-wrap">
            <Input
              className="wk-log__amount-input"
              type="digit"
              value={amount}
              onInput={(e) => setAmount(e.detail.value)}
            />
            <Text className="wk-log__amount-unit">{CHECKIN_UNIT}</Text>
          </View>
        </View>

        <View className="wk-log__keyboard-spacer" />

        <View
          className="wk-log__submit pressable"
          hoverClass="pressable--active"
          onClick={handleRecord}
        >
          <Text className="wk-log__submit-text">记录</Text>
        </View>
      </View>

      <ThreeMonthDateSheet
        open={dateSheetOpen}
        selectedDateKey={resolvedDateKey}
        onClose={() => setDateSheetOpen(false)}
        onSelectDate={onDateKeyChange}
        zIndex={100003}
      />
    </View>
  )
}
