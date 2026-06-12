import { View, Text } from '@tarojs/components'
import { useEffect, useMemo, useState } from 'react'
import { parseDateKey, toDateKey } from '../../utils/userState'
import { hideTabBarForOverlay, showTabBarAfterOverlay } from '../../utils/tabBar'
import { OVERLAY_SHELL_STYLE } from '../../utils/overlayShell'
import './calendarBottomSheet.scss'

const WEEK_DAYS = ['周一', '周二', '周三', '周四', '周五', '周六', '周日']

const MOCK_HISTORY_DATA = {
  '02': [2],
  '28': [2, 5],
  '30': [1, 3, 4],
}

const HEAT_DOT_COLORS = {
  1: '#79B3F7',
  2: '#00D06C',
  3: '#FF5A1F',
  4: '#A38FFF',
  5: '#FFB800',
}

const LEGEND_ITEMS = [
  { color: '#FF75B3', text: '喝水' },
  { color: '#00D06C', text: '体重管理' },
  { color: '#FF5A1F', text: '卡路里' },
  { color: '#A38FFF', text: '运动' },
  { color: '#FFB800', text: '习惯' },
]

function padDay(day) {
  return String(day).padStart(2, '0')
}

function buildCalendarDays(year, monthIndex) {
  const firstWeekday = new Date(year, monthIndex, 1).getDay()
  const mondayFirstOffset = firstWeekday === 0 ? 6 : firstWeekday - 1
  const daysInMonth = new Date(year, monthIndex + 1, 0).getDate()
  const cells = []

  for (let i = 0; i < mondayFirstOffset; i += 1) {
    cells.push('')
  }
  for (let d = 1; d <= daysInMonth; d += 1) {
    cells.push(padDay(d))
  }
  while (cells.length % 7 !== 0) {
    cells.push('')
  }
  return cells
}

function HeatDots({ types = [], selected = false }) {
  if (!types.length) return <View className="cal-sheet__dots" />

  return (
    <View className="cal-sheet__dots">
      {types.map((type) => (
        <View
          key={type}
          className="cal-sheet__dot"
          style={{
            backgroundColor: selected ? '#fff' : HEAT_DOT_COLORS[type] || '#FF75B3',
            opacity: selected ? 0.92 : 1,
          }}
        />
      ))}
    </View>
  )
}

export function CalendarBottomSheet({ open, onClose, selectedDateKey, todayKey, onSelectDate }) {
  const selectedParsed = useMemo(() => parseDateKey(selectedDateKey), [selectedDateKey])

  const [viewYear, setViewYear] = useState(selectedParsed.year)
  const [viewMonth, setViewMonth] = useState(selectedParsed.month + 1)
  const [visible, setVisible] = useState(false)
  const [animIn, setAnimIn] = useState(false)

  useEffect(() => {
    if (open) {
      hideTabBarForOverlay()
      setViewYear(selectedParsed.year)
      setViewMonth(selectedParsed.month + 1)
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
  }, [open, selectedParsed.year, selectedParsed.month])

  const calendarDays = useMemo(
    () => buildCalendarDays(viewYear, viewMonth - 1),
    [viewYear, viewMonth]
  )

  const monthHistory =
    viewYear === 2026 && viewMonth === 5 ? MOCK_HISTORY_DATA : {}

  const handlePrevMonth = () => {
    if (viewMonth === 1) {
      setViewYear((y) => y - 1)
      setViewMonth(12)
    } else {
      setViewMonth((m) => m - 1)
    }
  }

  const handleNextMonth = () => {
    const nextMonth = viewMonth === 12 ? 1 : viewMonth + 1
    const nextYear = viewMonth === 12 ? viewYear + 1 : viewYear
    const nextKey = toDateKey(new Date(nextYear, nextMonth - 1, 1))
    const todayParsed = parseDateKey(todayKey)
    const todayMonthKey = toDateKey(new Date(todayParsed.year, todayParsed.month, 1))
    if (nextKey > todayMonthKey) return

    if (viewMonth === 12) {
      setViewYear((y) => y + 1)
      setViewMonth(1)
    } else {
      setViewMonth((m) => m + 1)
    }
  }

  const canGoNextMonth = useMemo(() => {
    const nextMonth = viewMonth === 12 ? 1 : viewMonth + 1
    const nextYear = viewMonth === 12 ? viewYear + 1 : viewYear
    const nextKey = toDateKey(new Date(nextYear, nextMonth - 1, 1))
    const todayParsed = parseDateKey(todayKey)
    const todayMonthKey = toDateKey(new Date(todayParsed.year, todayParsed.month, 1))
    return nextKey <= todayMonthKey
  }, [viewYear, viewMonth, todayKey])

  const handlePickDay = (dayStr) => {
    if (!dayStr) return
    const dayNum = Number(dayStr)
    const dateKey = toDateKey(new Date(viewYear, viewMonth - 1, dayNum))
    if (dateKey > todayKey) return
    onSelectDate?.(dateKey)
    onClose?.()
  }

  const handleBackToToday = () => {
    const todayParsed = parseDateKey(todayKey)
    setViewYear(todayParsed.year)
    setViewMonth(todayParsed.month + 1)
    onSelectDate?.(todayKey)
  }

  if (!visible) return null

  return (
    <View
      className={`cal-sheet ${animIn ? 'cal-sheet--open' : ''}`}
      catchMove
      style={OVERLAY_SHELL_STYLE}
      onTouchMove={(e) => e.stopPropagation?.()}
    >
      <View className="cal-sheet__mask" onClick={onClose} catchMove />
      <View className={`cal-sheet__panel ${animIn ? 'cal-sheet__panel--open' : ''}`}>
        <View className="cal-sheet__handle" />

        <View className="cal-sheet__header">
          <View
            className="cal-sheet__month-arrow pressable"
            hoverClass="pressable--active"
            onClick={handlePrevMonth}
          >
            <Text className="cal-sheet__month-arrow-icon">◀</Text>
          </View>
          <Text className="cal-sheet__title">
            {viewYear}年{viewMonth}月
          </Text>
          <View
            className={`cal-sheet__month-arrow ${
              canGoNextMonth ? 'pressable' : 'cal-sheet__month-arrow--disabled'
            }`}
            hoverClass={canGoNextMonth ? 'pressable--active' : ''}
            onClick={canGoNextMonth ? handleNextMonth : undefined}
          >
            <Text
              className={`cal-sheet__month-arrow-icon ${
                canGoNextMonth ? '' : 'cal-sheet__month-arrow-icon--disabled'
              }`}
            >
              ▶
            </Text>
          </View>
        </View>

        <View className="cal-sheet__weekhead">
          {WEEK_DAYS.map((w) => (
            <View key={w} className="cal-sheet__weekhead-cell">
              <Text className="cal-sheet__weekhead-text">{w}</Text>
            </View>
          ))}
        </View>

        <View className="cal-sheet__grid">
          {calendarDays.map((dayStr, idx) => {
            const isEmpty = !dayStr
            const dayNum = isEmpty ? null : Number(dayStr)
            const isSelected =
              !isEmpty &&
              dayNum === selectedParsed.day &&
              viewYear === selectedParsed.year &&
              viewMonth === selectedParsed.month + 1
            const heatTypes = !isEmpty ? monthHistory[dayStr] || [] : []
            const dateKey = !isEmpty
              ? toDateKey(new Date(viewYear, viewMonth - 1, dayNum))
              : ''
            const isFuture = dateKey > todayKey

            return (
              <View
                key={`${dayStr || 'empty'}-${idx}`}
                className="cal-sheet__cell"
                onClick={isEmpty || isFuture ? undefined : () => handlePickDay(dayStr)}
              >
                {isEmpty ? (
                  <View className="cal-sheet__cell-inner cal-sheet__cell-inner--empty" />
                ) : (
                  <View
                    className={`cal-sheet__cell-inner ${
                      isSelected ? 'cal-sheet__cell-inner--selected' : ''
                    } ${isFuture ? 'cal-sheet__cell-inner--future' : 'pressable'}`}
                    hoverClass={isFuture ? '' : 'pressable--active'}
                  >
                    <Text
                      className={`cal-sheet__day-num ${
                        isSelected ? 'cal-sheet__day-num--selected' : ''
                      }`}
                    >
                      {dayNum}
                    </Text>
                    <HeatDots types={heatTypes} selected={isSelected} />
                  </View>
                )}
              </View>
            )
          })}
        </View>

        {/* 底部图例说明区 */}
        <View className="cal-sheet__legend">
          {LEGEND_ITEMS.map((item) => (
            <View key={item.text} className="cal-sheet__legend-item">
              <View className="cal-sheet__legend-dot" style={{ backgroundColor: item.color }} />
              <Text className="cal-sheet__legend-text">{item.text}</Text>
            </View>
          ))}
        </View>

        <View
          className="cal-sheet__today-btn pressable"
          hoverClass="pressable--active"
          onClick={handleBackToToday}
        >
          <Text className="cal-sheet__today-btn-text">回到今天</Text>
        </View>
      </View>
    </View>
  )
}
