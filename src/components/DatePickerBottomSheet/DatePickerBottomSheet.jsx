import { View, Text, PickerView, PickerViewColumn } from '@tarojs/components'
import { useState, useEffect } from 'react'
import { useOverlayTabBar } from '../../hooks/useOverlayTabBar'
import './datePickerBottomSheet.scss'

function buildDateOptions() {
  const now = new Date()
  const labels = []
  for (let i = 4; i >= 0; i -= 1) {
    const d = new Date(now)
    d.setDate(now.getDate() - i)
    if (i === 0) labels.push('今日')
    else if (i === 1) labels.push('昨日')
    else labels.push(`${d.getMonth() + 1}月 ${String(d.getDate()).padStart(2, '0')}`)
  }
  return labels
}

export function DatePickerBottomSheet({ open, onClose, onConfirm }) {
  const [visible, setVisible] = useState(false)
  const [animIn, setAnimIn] = useState(false)
  const dateOptions = buildDateOptions()
  const [value, setValue] = useState([dateOptions.length - 1])

  useOverlayTabBar(open)

  useEffect(() => {
    if (open) {
      setValue([dateOptions.length - 1])
      setVisible(true)
      requestAnimationFrame(() => setAnimIn(true))
      return undefined
    }
    setAnimIn(false)
    const timer = setTimeout(() => setVisible(false), 280)
    return () => clearTimeout(timer)
  }, [open, dateOptions.length])

  if (!visible) return null

  const selectedIdx = value[0] ?? dateOptions.length - 1

  return (
    <View className={`dp-sheet ${animIn ? 'dp-sheet--open' : ''}`} catchMove>
      <View className="dp-sheet__mask" onClick={onClose} />
      <View className={`dp-sheet__panel ${animIn ? 'dp-sheet__panel--open' : ''}`}>
        <View className="dp-sheet__head">
          <View className="dp-sheet__close pressable" hoverClass="pressable--active" onClick={onClose}>
            <Text className="dp-sheet__close-icon">×</Text>
          </View>
          <Text className="dp-sheet__title">记录日期</Text>
          <View className="dp-sheet__head-spacer" />
        </View>

        <PickerView
          className="dp-sheet__picker"
          indicatorStyle="height: 50PX;"
          value={value}
          onChange={(e) => setValue(e.detail.value)}
        >
          <PickerViewColumn>
            {dateOptions.map((item, idx) => (
              <View key={item} className="dp-sheet__picker-item">
                <Text
                  className={`dp-sheet__picker-text ${
                    selectedIdx === idx ? 'dp-sheet__picker-text--active' : ''
                  }`}
                >
                  {item}
                </Text>
              </View>
            ))}
          </PickerViewColumn>
        </PickerView>

        <View
          className="dp-sheet__confirm pressable"
          hoverClass="pressable--active"
          onClick={() => onConfirm?.(dateOptions[selectedIdx], selectedIdx)}
        >
          <Text className="dp-sheet__confirm-text">确认</Text>
        </View>
      </View>
    </View>
  )
}
