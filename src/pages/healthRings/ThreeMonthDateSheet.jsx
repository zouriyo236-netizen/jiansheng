import { View, Text, ScrollView } from '@tarojs/components'
import { useEffect, useMemo, useState } from 'react'
import { useOverlayTabBar } from '../../hooks/useOverlayTabBar'
import { OVERLAY_SHELL_STYLE } from '../../utils/overlayShell'
import { buildThreeMonthDateGrid } from '../../utils/healthRingsStorage'
import { toDateKey } from '../../utils/userState'
import './threeMonthDateSheet.scss'

const WEEK_HEADERS = ['一', '二', '三', '四', '五', '六', '日']

export function ThreeMonthDateSheet({
  open,
  selectedDateKey,
  onClose,
  onSelectDate,
  zIndex = 99999,
}) {
  const [visible, setVisible] = useState(false)
  const [animIn, setAnimIn] = useState(false)
  const months = useMemo(() => buildThreeMonthDateGrid(), [open])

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

  if (!visible) return null

  const handleToday = () => {
    const today = toDateKey()
    onSelectDate?.(today)
    onClose?.()
  }

  return (
    <View
      className={`hr-date-sheet ${animIn ? 'hr-date-sheet--open' : ''}`}
      catchMove
      style={{ ...OVERLAY_SHELL_STYLE, zIndex }}
      onTouchMove={(e) => e.stopPropagation?.()}
    >
      <View className="hr-date-sheet__mask" onClick={onClose} />
      <View className={`hr-date-sheet__panel ${animIn ? 'hr-date-sheet__panel--open' : ''}`}>
        <View className="hr-date-sheet__handle" />
        <Text className="hr-date-sheet__title">选择日期</Text>

        <ScrollView className="hr-date-sheet__scroll" scrollY enhanced showScrollbar={false}>
          {months.map((m) => (
            <View key={`${m.year}-${m.month}`} className="hr-date-month">
              <Text className="hr-date-month__label">
                {m.year}年{m.label}
              </Text>
              <View className="hr-date-month__weekhead">
                {WEEK_HEADERS.map((w) => (
                  <Text key={w} className="hr-date-month__weekday">
                    {w}
                  </Text>
                ))}
              </View>
              <View className="hr-date-month__grid">
                {m.cells.map((cell, idx) => {
                  if (!cell) {
                    return <View key={`empty-${idx}`} className="hr-date-cell hr-date-cell--empty" />
                  }
                  const active = cell.dateKey === selectedDateKey
                  return (
                    <View
                      key={cell.dateKey}
                      className={`hr-date-cell pressable ${active ? 'hr-date-cell--active' : ''} ${cell.isToday ? 'hr-date-cell--today' : ''}`}
                      hoverClass="pressable--active"
                      onClick={() => {
                        onSelectDate?.(cell.dateKey)
                        onClose?.()
                      }}
                    >
                      <Text
                        className={`hr-date-cell__num ${active ? 'hr-date-cell__num--active' : ''}`}
                      >
                        {cell.day}
                      </Text>
                    </View>
                  )
                })}
              </View>
            </View>
          ))}
        </ScrollView>

        <View className="hr-date-sheet__footer">
          <View
            className="hr-date-today pressable"
            hoverClass="pressable--active"
            onClick={handleToday}
          >
            <Text className="hr-date-today__text">回到今天</Text>
          </View>
        </View>
      </View>
    </View>
  )
}
