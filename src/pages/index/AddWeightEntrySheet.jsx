import { View, Text } from '@tarojs/components'
import Taro from '@tarojs/taro'
import { useCallback, useEffect, useMemo, useState } from 'react'
import { addWeightRecord, getWeightLogs, jinToKg, kgToJin } from '../../utils/storage'
import { getLatestWeightJin } from '../../utils/weightCenter'
import { hideTabBarForOverlay, showTabBarAfterOverlay } from '../../utils/tabBar'
import { OVERLAY_SHELL_STYLE } from '../../utils/overlayShell'
import './addWeightEntrySheet.scss'

const UNITS = [
  { key: 'kg', label: '公斤' },
  { key: 'jin', label: '斤' },
  { key: 'lb', label: '磅' },
]

const KEY_ROWS = [
  ['1', '2', '3'],
  ['4', '5', '6'],
  ['7', '8', '9'],
  ['.', '0', '⌫'],
]

function formatTodayTimeLabel() {
  const d = new Date()
  const pad = (n) => String(n).padStart(2, '0')
  return `今日, ${pad(d.getHours())}:${pad(d.getMinutes())}`
}

function kgToLb(kg) {
  return (Number(kg) * 2.20462).toFixed(1)
}

function displayFromKg(kg, unit) {
  const n = Number(kg)
  if (!n || n <= 0) return '50.0'
  if (unit === 'kg') return n.toFixed(1)
  if (unit === 'jin') return (n * 2).toFixed(1)
  return kgToLb(n)
}

function parseToKg(value, unit) {
  const n = Number(value)
  if (!n || n <= 0) return 0
  if (unit === 'kg') return n
  if (unit === 'jin') return jinToKg(n)
  return n * 0.453592
}

export function AddWeightEntrySheet({ open, onClose, onSaved }) {
  const logs = useMemo(() => getWeightLogs(), [open])
  const latestKg = useMemo(() => {
    const jin = getLatestWeightJin(logs)
    if (jin == null) return 49
    return jinToKg(jin)
  }, [logs])

  const [unit, setUnit] = useState('kg')
  const [inputVal, setInputVal] = useState('49.0')
  const [visible, setVisible] = useState(false)
  const [animIn, setAnimIn] = useState(false)

  useEffect(() => {
    if (open) {
      hideTabBarForOverlay()
      setUnit('kg')
      setInputVal(displayFromKg(latestKg, 'kg'))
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
  }, [open, latestKg])

  const handleUnitChange = useCallback(
    (nextUnit) => {
      const kg = parseToKg(inputVal, unit)
      setUnit(nextUnit)
      setInputVal(displayFromKg(kg || latestKg, nextUnit))
    },
    [inputVal, unit, latestKg]
  )

  const handleKey = useCallback((key) => {
    if (key === '⌫') {
      setInputVal((prev) => {
        const next = prev.slice(0, -1)
        return next === '' || next === '.' ? '0' : next
      })
      return
    }
    if (key === '.') {
      setInputVal((prev) => (prev.includes('.') ? prev : `${prev}.`))
      return
    }
    setInputVal((prev) => {
      if (prev === '0') return key
      const joined = `${prev}${key}`
      return joined.length > 6 ? prev : joined
    })
  }, [])

  const handleSave = useCallback(() => {
    const kg = parseToKg(inputVal, unit)
    if (!kg || kg <= 0) {
      Taro.showToast({ title: '请输入有效体重', icon: 'none' })
      return
    }
    if (kg < 25 || kg > 200) {
      Taro.showToast({ title: '请输入合理体重', icon: 'none' })
      return
    }
    addWeightRecord(kgToJin(kg))
    Taro.vibrateShort({ type: 'medium' })
    Taro.showToast({ title: '保存成功', icon: 'success' })
    onSaved?.()
    onClose?.()
  }, [inputVal, unit, onClose, onSaved])

  if (!visible) return null

  const timeLabel = formatTodayTimeLabel()

  return (
    <View
      className={`wm-entry ${animIn ? 'wm-entry--open' : ''}`}
      catchMove
      style={OVERLAY_SHELL_STYLE}
      onTouchMove={(e) => e.stopPropagation?.()}
    >
      <View className="wm-entry__mask" onClick={onClose} />
      <View className={`wm-entry__panel ${animIn ? 'wm-entry__panel--open' : ''}`}>
        <View className="wm-entry__header">
          <View
            className="wm-entry__close pressable"
            hoverClass="pressable--active"
            onClick={onClose}
          >
            <Text className="wm-entry__close-icon">×</Text>
          </View>
          <View className="wm-entry__datetime">
            <Text className="wm-entry__datetime-text">{timeLabel}</Text>
            <Text className="wm-entry__datetime-caret">▾</Text>
          </View>
          <View className="wm-entry__header-spacer" />
        </View>

        <View className="wm-entry__value-wrap">
          <Text className="wm-entry__value">{inputVal}</Text>
        </View>

        <View className="wm-entry__units">
          {UNITS.map((u) => {
            const active = unit === u.key
            return (
              <View
                key={u.key}
                className={`wm-entry__unit-item pressable ${active ? 'wm-entry__unit-item--active' : ''}`}
                hoverClass="pressable--active"
                onClick={() => handleUnitChange(u.key)}
              >
                <Text
                  className={`wm-entry__unit-text ${active ? 'wm-entry__unit-text--active' : ''}`}
                >
                  {u.label}
                </Text>
              </View>
            )
          })}
        </View>

        <View
          className="wm-entry__save pressable"
          hoverClass="pressable--active"
          onClick={handleSave}
        >
          <Text className="wm-entry__save-text">保存</Text>
        </View>

        <View className="wm-entry__keyboard">
          {KEY_ROWS.map((row) => (
            <View key={row.join('-')} className="wm-entry__keyboard-row">
              {row.map((key) => (
                <View
                  key={key || 'sp'}
                  className={`wm-entry__key pressable ${key ? '' : 'wm-entry__key--empty'}`}
                  hoverClass={key ? 'pressable--active' : undefined}
                  onClick={key ? () => handleKey(key) : undefined}
                >
                  {key ? <Text className="wm-entry__key-text">{key}</Text> : null}
                </View>
              ))}
            </View>
          ))}
        </View>
      </View>
    </View>
  )
}
