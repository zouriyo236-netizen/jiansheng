import { View, Text } from '@tarojs/components'
import Taro from '@tarojs/taro'
import { useCallback, useEffect, useState } from 'react'
import { useOverlayTabBar } from '../../hooks/useOverlayTabBar'
import { ClayIcon } from '../../components/ClayIcon'
import { OVERLAY_SHELL_STYLE } from '../../utils/overlayShell'
import { GOAL_TYPES } from '../../utils/healthRingsStorage'
import './goalSelectorSheet.scss'

const GOAL_ROWS = [
  { type: 'hours', ...GOAL_TYPES.hours },
  { type: 'train', ...GOAL_TYPES.train },
  { type: 'kcal', ...GOAL_TYPES.kcal },
]

export function GoalSelectorSheet({ open, onClose }) {
  const [visible, setVisible] = useState(false)
  const [animIn, setAnimIn] = useState(false)

  useOverlayTabBar(open)

  useEffect(() => {
    if (open) {
      setVisible(true)
      requestAnimationFrame(() => setAnimIn(true))
      return undefined
    }
    setAnimIn(false)
    const timer = setTimeout(() => setVisible(false), 280)
    return () => clearTimeout(timer)
  }, [open])

  const handleOpenGoal = useCallback(
    (type) => {
      onClose?.()
      setTimeout(() => {
        Taro.navigateTo({ url: `/pages/healthRings/goal/index?type=${type}` })
      }, 120)
    },
    [onClose]
  )

  if (!visible) return null

  return (
    <View
      className={`hr-goal-sheet ${animIn ? 'hr-goal-sheet--open' : ''}`}
      catchMove
      style={OVERLAY_SHELL_STYLE}
      onTouchMove={(e) => e.stopPropagation?.()}
    >
      <View className="hr-goal-sheet__mask" onClick={onClose} />
      <View className={`hr-goal-sheet__panel ${animIn ? 'hr-goal-sheet__panel--open' : ''}`}>
        <View className="hr-goal-sheet__handle" />
        <Text className="hr-goal-sheet__title">更改目标</Text>

        <View className="hr-goal-sheet__body">
          {GOAL_ROWS.map((row, i) => (
            <View key={row.type}>
              {i > 0 ? <View className="hr-goal-sheet__divider" /> : null}
              <View
                className="hr-goal-row pressable"
                hoverClass="pressable--active"
                onClick={() => handleOpenGoal(row.type)}
              >
                <ClayIcon variant={row.clayVariant} size="md" />
                <Text className="hr-goal-row__label">{row.label}</Text>
                <Text className="hr-goal-row__arrow">›</Text>
              </View>
            </View>
          ))}
        </View>
      </View>
    </View>
  )
}
