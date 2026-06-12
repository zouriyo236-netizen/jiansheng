import { View, Text, Switch, RootPortal, PickerView, PickerViewColumn } from '@tarojs/components'
import Taro from '@tarojs/taro'
import { useCallback, useEffect, useMemo, useState } from 'react'
import { hideTabBarForOverlay, showTabBarAfterOverlay } from '../../utils/tabBar'
import { OVERLAY_SHELL_STYLE } from '../../utils/overlayShell'
import {
  ACTIVITY_KCAL_MIN,
  ACTIVITY_KCAL_MAX,
  REPEAT_PERIODS,
  getCalorieGoalConfig,
  getRepeatLabel,
  saveCalorieGoalConfig,
} from '../../utils/calorieGoalStorage'
import './calendarSettingsSheet.scss'

const BRAND_PINK = '#FF75B3'

const KCAL_OPTIONS = (() => {
  const list = []
  for (let v = ACTIVITY_KCAL_MIN; v <= ACTIVITY_KCAL_MAX; v += 50) list.push(v)
  return list
})()

const WEEKDAY_CHIPS = [
  { key: 0, label: '周日' },
  { key: 1, label: '周一' },
  { key: 2, label: '周二' },
  { key: 3, label: '周三' },
  { key: 4, label: '周四' },
  { key: 5, label: '周五' },
  { key: 6, label: '周六' },
]

const PICKER_ITEM = {
  lineHeight: '44PX',
  textAlign: 'center',
  fontSize: '20PX',
  color: '#1a1c24',
}

const ROW_ICONS = {
  goal: '🎯',
  fitness: '🏃',
  calorie: '🔥',
  repeat: '🔁',
  notify: '🔔',
}

function SheetHeader({ title, onBack }) {
  return (
    <View className="cal-set__header">
      <View className="cal-set__back pressable" hoverClass="pressable--active" onClick={onBack}>
        <Text className="cal-set__back-icon">‹</Text>
      </View>
      <Text className="cal-set__title">{title}</Text>
      <View className="cal-set__header-spacer" />
    </View>
  )
}

function SheetRowIcon({ name }) {
  return (
    <View className="cal-set__simple-icon">
      <Text className="cal-set__simple-icon-text">{ROW_ICONS[name] || '•'}</Text>
    </View>
  )
}

function SettingsView({ onClose, onOpenEditGoal, activityOn, onActivityChange }) {
  return (
    <View className="cal-set__body">
      <SheetHeader title="日历设置" onBack={onClose} />

      <View
        className="cal-set__card cal-set__card--single pressable"
        hoverClass="pressable--active"
        onClick={onOpenEditGoal}
      >
        <View className="cal-set__row cal-set__row--between">
          <View className="cal-set__row-left">
            <SheetRowIcon name="goal" />
            <Text className="cal-set__row-label">热量目标</Text>
          </View>
          <Text className="cal-set__row-arrow">›</Text>
        </View>
      </View>

      <Text className="cal-set__section-title">健身日历显示</Text>

      <View className="cal-set__card">
        <View className="cal-set__row">
          <SheetRowIcon name="fitness" />
          <Text className="cal-set__row-label">运动消耗</Text>
        </View>
        <View className="cal-set__divider" />
        <View className="cal-set__row cal-set__row--between">
          <View className="cal-set__row-left">
            <SheetRowIcon name="calorie" />
            <Text className="cal-set__row-label">活动热量</Text>
          </View>
          <Switch
            className="cal-set__switch"
            checked={activityOn}
            color={BRAND_PINK}
            onChange={(e) => onActivityChange(e.detail.value)}
          />
        </View>
      </View>
    </View>
  )
}

function EditGoalView({
  onBack,
  activityKcal,
  repeatLabel,
  remindOn,
  onRemindChange,
  onOpenKcal,
  onOpenRepeat,
  onSave,
}) {
  const handleOpenNotify = () => {
    Taro.showToast({ title: '请在系统设置中开启通知', icon: 'none' })
  }

  return (
    <View className="cal-set__body cal-set__body--edit">
      <SheetHeader title="修改目标" onBack={onBack} />

      <View className="cal-set__card">
        <View
          className="cal-set__row cal-set__row--between pressable"
          hoverClass="pressable--active"
          onClick={onOpenKcal}
        >
          <View className="cal-set__row-left">
            <SheetRowIcon name="calorie" />
            <Text className="cal-set__row-label">活动热量</Text>
          </View>
          <View className="cal-set__row-right">
            <Text className="cal-set__row-meta">{activityKcal} 千卡</Text>
            <Text className="cal-set__row-arrow">›</Text>
          </View>
        </View>
        <View className="cal-set__divider" />
        <View
          className="cal-set__row cal-set__row--between pressable"
          hoverClass="pressable--active"
          onClick={onOpenRepeat}
        >
          <View className="cal-set__row-left">
            <SheetRowIcon name="repeat" />
            <Text className="cal-set__row-label">目标重复周期</Text>
          </View>
          <View className="cal-set__row-right">
            <Text className="cal-set__row-meta">{repeatLabel}</Text>
            <Text className="cal-set__row-arrow">›</Text>
          </View>
        </View>
      </View>

      <View className="cal-set__card cal-set__card--single">
        <View className="cal-set__row cal-set__row--between">
          <View className="cal-set__row-left">
            <SheetRowIcon name="notify" />
            <Text className="cal-set__row-label">提醒</Text>
          </View>
          <Switch
            className="cal-set__switch"
            checked={remindOn}
            color={BRAND_PINK}
            onChange={(e) => onRemindChange(e.detail.value)}
          />
        </View>
      </View>

      <View className="cal-set__hint">
        <Text className="cal-set__hint-text">开启通知，不错过任何重要的健康提醒。</Text>
        <Text className="cal-set__hint-link pressable" onClick={handleOpenNotify}>
          点击打开
        </Text>
      </View>

      <View className="cal-set__save-wrap">
        <View className="cal-set__save pressable" hoverClass="pressable--active" onClick={onSave}>
          <Text className="cal-set__save-text">保存</Text>
        </View>
      </View>
    </View>
  )
}

function KcalPicker({ open, value, onCancel, onConfirm }) {
  const initialIndex = useMemo(() => {
    const idx = KCAL_OPTIONS.indexOf(value)
    return idx >= 0 ? idx : KCAL_OPTIONS.indexOf(200)
  }, [value])
  const [idx, setIdx] = useState(initialIndex)

  useEffect(() => {
    if (open) setIdx(initialIndex)
  }, [open, initialIndex])

  return (
    <View className={`cal-pick ${open ? 'cal-pick--open' : ''}`}>
      <View className="cal-pick__mask" onClick={onCancel} />
      <View className={`cal-pick__panel ${open ? 'cal-pick__panel--open' : ''}`}>
        <View className="cal-pick__head">
          <View className="cal-pick__close pressable" hoverClass="pressable--active" onClick={onCancel}>
            <Text className="cal-pick__close-x">×</Text>
          </View>
          <Text className="cal-pick__title">更改目标</Text>
          <View className="cal-pick__head-spacer" />
        </View>
        <PickerView
          className="cal-pick__wheel"
          value={[idx]}
          immediateChange
          indicatorStyle="height: 44PX;"
          onChange={(e) => setIdx(Number(e.detail.value[0]) || 0)}
        >
          <PickerViewColumn>
            {KCAL_OPTIONS.map((v) => (
              <View key={v} style={PICKER_ITEM}>
                {v}
              </View>
            ))}
          </PickerViewColumn>
        </PickerView>
        <View
          className="cal-pick__done pressable"
          hoverClass="pressable--active"
          onClick={() => onConfirm(KCAL_OPTIONS[idx])}
        >
          <Text className="cal-pick__done-text">完成</Text>
        </View>
      </View>
    </View>
  )
}

function RepeatPicker({ open, repeatKey, repeatDays, onCancel, onConfirm }) {
  const [key, setKey] = useState(repeatKey)
  const [days, setDays] = useState(repeatDays || [])

  useEffect(() => {
    if (open) {
      setKey(repeatKey)
      setDays(repeatDays || [])
    }
  }, [open, repeatKey, repeatDays])

  const toggleDay = (d) => {
    setDays((prev) => (prev.includes(d) ? prev.filter((x) => x !== d) : [...prev, d]))
  }

  return (
    <View className={`cal-pick ${open ? 'cal-pick--open' : ''}`}>
      <View className="cal-pick__mask" onClick={onCancel} />
      <View className={`cal-pick__panel ${open ? 'cal-pick__panel--open' : ''}`}>
        <View className="cal-pick__head">
          <View className="cal-pick__close pressable" hoverClass="pressable--active" onClick={onCancel}>
            <Text className="cal-pick__close-x">×</Text>
          </View>
          <Text className="cal-pick__title">目标重复周期</Text>
          <View className="cal-pick__head-spacer" />
        </View>

        <View className="cal-pick__chips">
          {REPEAT_PERIODS.map((p) => (
            <View
              key={p.key}
              className={`cal-pick__chip pressable ${key === p.key ? 'cal-pick__chip--active' : ''}`}
              hoverClass="pressable--active"
              onClick={() => setKey(p.key)}
            >
              <Text className={`cal-pick__chip-text ${key === p.key ? 'cal-pick__chip-text--active' : ''}`}>
                {p.label}
              </Text>
            </View>
          ))}
        </View>

        <View className="cal-pick__chips cal-pick__chips--days">
          {WEEKDAY_CHIPS.map((d) => (
            <View
              key={d.key}
              className={`cal-pick__chip cal-pick__chip--day pressable ${days.includes(d.key) ? 'cal-pick__chip--day-active' : ''}`}
              hoverClass="pressable--active"
              onClick={() => toggleDay(d.key)}
            >
              <Text className={`cal-pick__chip-text ${days.includes(d.key) ? 'cal-pick__chip-text--day-active' : ''}`}>
                {d.label}
              </Text>
            </View>
          ))}
        </View>

        <View
          className="cal-pick__done pressable"
          hoverClass="pressable--active"
          onClick={() => onConfirm(key, days)}
        >
          <Text className="cal-pick__done-text">完成</Text>
        </View>
      </View>
    </View>
  )
}

export function CalendarSettingsSheet({ open, onClose }) {
  const [visible, setVisible] = useState(false)
  const [animIn, setAnimIn] = useState(false)
  const [view, setView] = useState('settings')
  const [config, setConfig] = useState(() => getCalorieGoalConfig())
  const [kcalPickerOpen, setKcalPickerOpen] = useState(false)
  const [repeatPickerOpen, setRepeatPickerOpen] = useState(false)

  useEffect(() => {
    if (open) {
      hideTabBarForOverlay()
      setConfig(getCalorieGoalConfig())
      setView('settings')
      setVisible(true)
      requestAnimationFrame(() => setAnimIn(true))
      return undefined
    }
    setAnimIn(false)
    const timer = setTimeout(() => {
      setVisible(false)
      setView('settings')
      setKcalPickerOpen(false)
      setRepeatPickerOpen(false)
      showTabBarAfterOverlay()
    }, 320)
    return () => clearTimeout(timer)
  }, [open])

  const handleClose = useCallback(() => {
    onClose?.()
  }, [onClose])

  const handleActivityToggle = useCallback((val) => {
    setConfig((prev) => {
      const next = { ...prev, showActivity: val }
      saveCalorieGoalConfig({ showActivity: val })
      return next
    })
  }, [])

  const handleRemindToggle = useCallback((val) => {
    setConfig((prev) => ({ ...prev, remindOn: val }))
  }, [])

  const handleConfirmKcal = useCallback((kcal) => {
    setConfig((prev) => ({ ...prev, activityKcal: kcal }))
    setKcalPickerOpen(false)
  }, [])

  const handleConfirmRepeat = useCallback((key, days) => {
    setConfig((prev) => ({ ...prev, repeatKey: key, repeatDays: days }))
    setRepeatPickerOpen(false)
  }, [])

  const handleSave = useCallback(() => {
    saveCalorieGoalConfig({
      activityKcal: config.activityKcal,
      repeatKey: config.repeatKey,
      repeatDays: config.repeatDays,
      remindOn: config.remindOn,
    })
    Taro.showToast({ title: '已保存', icon: 'success' })
    handleClose()
  }, [config, handleClose])

  if (!visible) return null

  return (
    <RootPortal>
      <View
        className={`cal-set ${animIn ? 'cal-set--open' : ''}`}
        catchMove
        style={OVERLAY_SHELL_STYLE}
        onTouchMove={(e) => e.stopPropagation?.()}
      >
        <View className="cal-set__overlay" onClick={handleClose} catchMove />
        <View className={`cal-set__panel ${animIn ? 'cal-set__panel--open' : ''}`}>
          <View className="cal-set__handle" />
          {view === 'settings' ? (
            <SettingsView
              onClose={handleClose}
              onOpenEditGoal={() => setView('editGoal')}
              activityOn={config.showActivity}
              onActivityChange={handleActivityToggle}
            />
          ) : (
            <EditGoalView
              onBack={() => setView('settings')}
              activityKcal={config.activityKcal}
              repeatLabel={getRepeatLabel(config.repeatKey)}
              remindOn={config.remindOn}
              onRemindChange={handleRemindToggle}
              onOpenKcal={() => setKcalPickerOpen(true)}
              onOpenRepeat={() => setRepeatPickerOpen(true)}
              onSave={handleSave}
            />
          )}

          <KcalPicker
            open={kcalPickerOpen}
            value={config.activityKcal}
            onCancel={() => setKcalPickerOpen(false)}
            onConfirm={handleConfirmKcal}
          />

          <RepeatPicker
            open={repeatPickerOpen}
            repeatKey={config.repeatKey}
            repeatDays={config.repeatDays}
            onCancel={() => setRepeatPickerOpen(false)}
            onConfirm={handleConfirmRepeat}
          />
        </View>
      </View>
    </RootPortal>
  )
}
