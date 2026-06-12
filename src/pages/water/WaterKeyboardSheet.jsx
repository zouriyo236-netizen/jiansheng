import { View, Text } from '@tarojs/components'
import { useCallback, useEffect, useState } from 'react'
import { hideTabBarForOverlay, showTabBarAfterOverlay } from '../../utils/tabBar'
import { OVERLAY_SHELL_STYLE } from '../../utils/overlayShell'
import './waterKeyboardSheet.scss'

const KEY_ROWS = [
  ['1', '2', '3'],
  ['4', '5', '6'],
  ['7', '8', '9'],
  ['', '0', '⌫'],
]

export function WaterKeyboardSheet({ open, drink, initialVolume = '200', onClose, onSave }) {
  const [visible, setVisible] = useState(false)
  const [animIn, setAnimIn] = useState(false)
  const [inputVolume, setInputVolume] = useState(String(initialVolume))

  useEffect(() => {
    if (open) {
      setInputVolume(String(initialVolume))
      hideTabBarForOverlay()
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
  }, [open, initialVolume])

  const handleKey = useCallback((key) => {
    if (key === '⌫') {
      setInputVolume((prev) => {
        const next = prev.slice(0, -1)
        return next === '' ? '0' : next
      })
      return
    }
    if (!key) return
    setInputVolume((prev) => (prev === '0' ? key : `${prev}${key}`.slice(0, 4)))
  }, [])

  const handleAdjust = useCallback((delta) => {
    setInputVolume((prev) => {
      const next = Math.max(0, Math.min(9999, (Number(prev) || 0) + delta))
      return String(next)
    })
  }, [])

  const handleSave = useCallback(() => {
    const ml = Math.max(1, Number(inputVolume) || 200)
    onSave?.({ drink, amountMl: ml })
    onClose?.()
  }, [drink, inputVolume, onClose, onSave])

  if (!visible) return null

  const drinkName = drink?.name || '水'

  return (
    <View
      className={`wkb ${animIn ? 'wkb--open' : ''}`}
      style={OVERLAY_SHELL_STYLE}
      catchMove
      onTouchMove={(e) => e.stopPropagation?.()}
    >
      <View className="wkb__mask" onClick={onClose} />
      <View className={`wkb__panel ${animIn ? 'wkb__panel--open' : ''}`}>
        <View className="wkb__toolbar">
          <Text className="wkb__close pressable" onClick={onClose}>
            ✕
          </Text>
          <Text className="wkb__title">
            {drinkName} ›
          </Text>
          <Text className="wkb__star">⭐</Text>
        </View>

        <View className="wkb__input-row">
          <Text
            className="wkb__adjust pressable"
            onClick={() => handleAdjust(-50)}
          >
            -50
          </Text>
          <Text className="wkb__value">{inputVolume}</Text>
          <Text
            className="wkb__adjust pressable"
            onClick={() => handleAdjust(50)}
          >
            +50
          </Text>
        </View>
        <Text className="wkb__unit">毫升</Text>

        <View
          className="wkb__save pressable"
          hoverClass="pressable--active"
          onClick={handleSave}
        >
          <Text className="wkb__save-text">保存</Text>
        </View>

        <View className="wkb__keys">
          {KEY_ROWS.flat().map((key, i) => (
            <View
              key={`${key}-${i}`}
              className={`wkb__key ${key === '' ? 'wkb__key--empty' : ''} pressable`}
              hoverClass={key === '' ? '' : 'pressable--active'}
              onClick={() => handleKey(key)}
            >
              {key ? <Text className="wkb__key-text">{key}</Text> : null}
            </View>
          ))}
        </View>
      </View>
    </View>
  )
}
