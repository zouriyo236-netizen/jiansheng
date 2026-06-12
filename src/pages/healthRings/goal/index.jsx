import { View, Text, ScrollView, Switch, PickerView, PickerViewColumn } from '@tarojs/components'
import Taro, { useRouter } from '@tarojs/taro'
import { useCallback, useEffect, useMemo, useState } from 'react'
import { ClayIcon } from '../../../components/ClayIcon'
import { OVERLAY_SHELL_STYLE } from '../../../utils/overlayShell'
import {
  BRAND_PINK,
  GOAL_TYPES,
  buildPickerOptions,
  getHealthRingGoals,
  saveHealthRingGoal,
} from '../../../utils/healthRingsStorage'
import './index.scss'

function ValuePickerSheet({ open, options, selectedIndex, unit, onClose, onConfirm }) {
  const [visible, setVisible] = useState(false)
  const [animIn, setAnimIn] = useState(false)
  const [pickerVal, setPickerVal] = useState([selectedIndex])

  useEffect(() => {
    if (open) {
      setPickerVal([selectedIndex])
      setVisible(true)
      requestAnimationFrame(() => setAnimIn(true))
      return undefined
    }
    setAnimIn(false)
    const timer = setTimeout(() => setVisible(false), 280)
    return () => clearTimeout(timer)
  }, [open, selectedIndex])

  if (!visible) return null

  const idx = pickerVal[0] ?? selectedIndex

  return (
    <View
      className={`hr-picker ${animIn ? 'hr-picker--open' : ''}`}
      catchMove
      style={OVERLAY_SHELL_STYLE}
      onTouchMove={(e) => e.stopPropagation?.()}
    >
      <View className="hr-picker__mask" onClick={onClose} />
      <View className={`hr-picker__panel ${animIn ? 'hr-picker__panel--open' : ''}`}>
        <PickerView
          className="hr-picker__wheel"
          indicatorStyle="height: 50PX;"
          value={pickerVal}
          onChange={(e) => setPickerVal(e.detail.value)}
        >
          <PickerViewColumn>
            {options.map((opt, i) => (
              <View key={opt} className="hr-picker__item">
                <Text
                  className={`hr-picker__text ${idx === i ? 'hr-picker__text--active' : ''}`}
                >
                  {opt} {unit}
                </Text>
              </View>
            ))}
          </PickerViewColumn>
        </PickerView>
        <View
          className="hr-picker__done pressable"
          hoverClass="pressable--active"
          onClick={() => onConfirm?.(options[idx], idx)}
        >
          <Text className="hr-picker__done-text">完成</Text>
        </View>
      </View>
    </View>
  )
}

export default function HealthRingGoalPage() {
  const router = useRouter()
  const type = router.params?.type || 'hours'
  const spec = GOAL_TYPES[type] || GOAL_TYPES.hours

  const initial = getHealthRingGoals()[type] || { target: spec.demoTarget, remind: true }
  const options = useMemo(() => buildPickerOptions(type), [type])

  const [target, setTarget] = useState(initial.target)
  const [remind, setRemind] = useState(initial.remind)
  const [pickerOpen, setPickerOpen] = useState(false)

  const selectedIndex = useMemo(() => {
    const idx = options.indexOf(target)
    return idx >= 0 ? idx : options.indexOf(spec.demoTarget) || 0
  }, [options, target, spec.demoTarget])

  const handleBack = useCallback(() => {
    Taro.navigateBack()
  }, [])

  const handleSave = useCallback(() => {
    saveHealthRingGoal(type, { target, remind })
    Taro.showToast({ title: '已保存', icon: 'success' })
    setTimeout(() => Taro.navigateBack(), 400)
  }, [type, target, remind])

  const handlePickerConfirm = useCallback((val) => {
    setTarget(val)
    setPickerOpen(false)
  }, [])

  return (
    <View className={`hr-goal-page ${pickerOpen ? 'hr-goal-page--locked' : ''}`}>
      <View className="hr-goal-page__header">
        <View
          className="hr-goal-page__back pressable"
          hoverClass="pressable--active"
          onClick={handleBack}
        >
          <ClayIcon variant="back" size="sm" />
        </View>
        <Text className="hr-goal-page__title">修改目标</Text>
        <View className="hr-goal-page__spacer" />
      </View>

      <ScrollView className="hr-goal-page__scroll" scrollY enhanced showScrollbar={false}>
        <View className="hr-goal-page__inner">
          <View className="hr-goal-card">
            <View
              className="hr-goal-row pressable"
              hoverClass="pressable--active"
              onClick={() => setPickerOpen(true)}
            >
              <ClayIcon variant={spec.clayVariant} size="md" />
              <Text className="hr-goal-row__label">{spec.label}</Text>
              <View className="hr-goal-row__right">
                <Text className="hr-goal-row__meta">
                  {target} {spec.unit}
                </Text>
                <Text className="hr-goal-row__arrow">›</Text>
              </View>
            </View>
          </View>

          <View className="hr-goal-card">
            <View className="hr-goal-row hr-goal-row--switch">
              <Text className="hr-goal-row__label">提醒</Text>
              <Switch
                className="hr-goal-switch"
                checked={remind}
                color={BRAND_PINK}
                onChange={(e) => setRemind(e.detail.value)}
              />
            </View>
          </View>
        </View>
      </ScrollView>

      <View className="hr-goal-page__footer">
        <View
          className="hr-goal-save pressable"
          hoverClass="pressable--active"
          onClick={handleSave}
        >
          <Text className="hr-goal-save__text">保存</Text>
        </View>
      </View>

      <ValuePickerSheet
        open={pickerOpen}
        options={options}
        selectedIndex={selectedIndex}
        unit={spec.unit}
        onClose={() => setPickerOpen(false)}
        onConfirm={handlePickerConfirm}
      />
    </View>
  )
}
