import { View, Text, Input } from '@tarojs/components'
import Taro from '@tarojs/taro'
import { useCallback, useEffect, useMemo, useState } from 'react'
import { appendCustomWorkout } from './workoutData'
import { hideTabBarForOverlay, showTabBarAfterOverlay } from '../../utils/tabBar'
import { OVERLAY_SHELL_STYLE } from '../../utils/overlayShell'
import './customWorkoutSheet.scss'

const BRAND_PINK = '#FF75B3'

function buildActionFromForm(name, minutes, kcal) {
  const mins = Math.max(1, Number(minutes) || 1)
  return {
    id: `custom_${Date.now()}`,
    category: 'home',
    name: name.trim(),
    sets: 1,
    reps: mins,
    unit: '分钟',
    kcal: Math.max(1, Number(kcal) || 1),
    custom: true,
  }
}

function PreviewIcon() {
  return (
    <View className="cwk-preview-icon">
      <View className="cwk-preview-icon__inner" />
    </View>
  )
}

export function CustomWorkoutSheet({ open, onClose, onSaved }) {
  const [visible, setVisible] = useState(false)
  const [animIn, setAnimIn] = useState(false)
  const [name, setName] = useState('')
  const [minutes, setMinutes] = useState('30')
  const [kcal, setKcal] = useState('100')

  useEffect(() => {
    if (open) {
      hideTabBarForOverlay()
      setName('')
      setMinutes('30')
      setKcal('100')
      setVisible(true)
      requestAnimationFrame(() => setAnimIn(true))
      return undefined
    }
    setAnimIn(false)
    const timer = setTimeout(() => {
      setVisible(false)
      showTabBarAfterOverlay()
    }, 320)
    return () => clearTimeout(timer)
  }, [open])

  const canSave = useMemo(() => name.trim().length > 0, [name])

  const previewName = name.trim() || '运动名称'
  const kcalNum = Math.max(0, Number(kcal) || 0)
  const minutesNum = Math.max(1, Number(minutes) || 1)
  const previewSub =
    kcalNum > 0 ? `${kcalNum}千卡/${minutesNum}分钟` : `${minutesNum}分钟`

  const handleClose = useCallback(() => {
    onClose?.()
  }, [onClose])

  const handleSave = useCallback(
    (toastTitle) => {
      const trimmed = name.trim()
      if (!trimmed) {
        Taro.showToast({ title: '请输入运动名称', icon: 'none' })
        return
      }
      const action = buildActionFromForm(name, minutes, kcal)
      appendCustomWorkout(action)
      Taro.showToast({ title: toastTitle, icon: 'success' })
      onSaved?.(action)
      onClose?.()
    },
    [name, minutes, kcal, onSaved, onClose]
  )

  if (!visible) return null

  return (
    <View
      className={`cwk-sheet ${animIn ? 'cwk-sheet--open' : ''}`}
      catchMove
      style={OVERLAY_SHELL_STYLE}
      onTouchMove={(e) => e.stopPropagation?.()}
    >
      <View className="cwk-sheet__mask" onClick={handleClose} />

      <View className={`cwk-sheet__panel ${animIn ? 'cwk-sheet__panel--open' : ''}`}>
        <View className="cwk-sheet__header">
          <View
            className="cwk-sheet__back pressable"
            hoverClass="pressable--active"
            onClick={handleClose}
          >
            <Text className="cwk-sheet__back-icon">‹</Text>
          </View>
          <Text className="cwk-sheet__title">创建自定义运动</Text>
          <View
            className="cwk-sheet__save-hint pressable"
            hoverClass={canSave ? 'pressable--active' : ''}
            onClick={() => canSave && handleSave('已保存')}
          >
            <Text
              className={`cwk-sheet__save-text ${canSave ? 'cwk-sheet__save-text--active' : ''}`}
            >
              保存
            </Text>
          </View>
        </View>

        <View className="cwk-sheet__body">
          <View className="cwk-block">
            <Text className="cwk-block__label">效果预览</Text>
            <View className="cwk-preview">
              <PreviewIcon />
              <View className="cwk-preview__text">
                <Text className="cwk-preview__name">{previewName}</Text>
                <Text className="cwk-preview__sub">{previewSub}</Text>
              </View>
            </View>
          </View>

          <View className="cwk-block cwk-block--grow">
            <View className="cwk-block__label-row">
              <Text className="cwk-block__label">基本信息</Text>
              <Text className="cwk-block__star">*</Text>
            </View>
            <View className="cwk-info-card">
              <View className="cwk-row">
                <Text className="cwk-row__label">运动名称</Text>
                <Input
                  className="cwk-row__input"
                  placeholder="例如：游泳"
                  placeholderClass="cwk-row__placeholder"
                  value={name}
                  onInput={(e) => setName(e.detail.value)}
                  maxlength={20}
                />
              </View>

              <View className="cwk-row">
                <Text className="cwk-row__label">时长</Text>
                <View className="cwk-row__suffix-wrap">
                  <Input
                    className="cwk-row__input cwk-row__input--narrow"
                    type="number"
                    value={minutes}
                    onInput={(e) => setMinutes(e.detail.value)}
                  />
                  <Text className="cwk-row__suffix">分钟</Text>
                </View>
              </View>

              <View className="cwk-row cwk-row--last">
                <Text className="cwk-row__label">卡路里消耗</Text>
                <View className="cwk-row__suffix-wrap">
                  <Input
                    className="cwk-row__input cwk-row__input--narrow"
                    type="number"
                    value={kcal}
                    onInput={(e) => setKcal(e.detail.value)}
                  />
                  <Text className="cwk-row__suffix">千卡</Text>
                </View>
              </View>
            </View>
          </View>
        </View>

        <View
          className={`cwk-sheet__footer-btn pressable ${canSave ? '' : 'cwk-sheet__footer-btn--dim'}`}
          hoverClass="pressable--active"
          onClick={() => handleSave('已保存并添加')}
        >
          <Text className="cwk-sheet__footer-text">保存并添加</Text>
        </View>
      </View>
    </View>
  )
}
