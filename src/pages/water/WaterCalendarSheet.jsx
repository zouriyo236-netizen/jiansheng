import { View, Text } from '@tarojs/components'
import { useCallback, useEffect, useMemo, useState } from 'react'
import { parseDateKey, toDateKey } from '../../utils/userState'
import { getWaterLogs } from '../../utils/waterStorage'
import { hideTabBarForOverlay, showTabBarAfterOverlay } from '../../utils/tabBar'
import './waterCalendarSheet.scss'

const WEEK_DAYS = ['周一', '周二', '周三', '周四', '周五', '周六', '周日']

function formatDayLabel(dayNum) {
  return dayNum < 10 ? `0${dayNum}` : String(dayNum)
}

function buildCalendarDays(year, monthIndex) {
  const firstWeekday = new Date(year, monthIndex, 1).getDay()
  const mondayFirstOffset = firstWeekday === 0 ? 6 : firstWeekday - 1
  const daysInMonth = new Date(year, monthIndex + 1, 0).getDate()
  const cells = []

  for (let i = 0; i < mondayFirstOffset; i += 1) {
    cells.push(null)
  }
  for (let d = 1; d <= daysInMonth; d += 1) {
    cells.push(d)
  }
  while (cells.length % 7 !== 0) {
    cells.push(null)
  }
  return cells
}

export function WaterCalendarSheet({
  open,
  onClose,
  selectedDateKey,
  todayKey,
  onSelectDate,
}) {
  const selectedParsed = useMemo(() => parseDateKey(selectedDateKey), [selectedDateKey])
  const [viewYear, setViewYear] = useState(selectedParsed.year)
  const [viewMonth, setViewMonth] = useState(selectedParsed.month + 1)
  const [visible, setVisible] = useState(false)
  const [animIn, setAnimIn] = useState(false)

  const waterDaysInMonth = useMemo(() => {
    const set = new Set()
    getWaterLogs().forEach((log) => {
      const p = parseDateKey(log.dateKey)
      if (p.year === viewYear && p.month + 1 === viewMonth) {
        set.add(p.day)
      }
    })
    return set
  }, [viewYear, viewMonth, open])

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

  const canGoNextMonth = useMemo(() => {
    const nextMonth = viewMonth === 12 ? 1 : viewMonth + 1
    const nextYear = viewMonth === 12 ? viewYear + 1 : viewYear
    const nextKey = toDateKey(new Date(nextYear, nextMonth - 1, 1))
    const todayParsed = parseDateKey(todayKey)
    const todayMonthKey = toDateKey(new Date(todayParsed.year, todayParsed.month, 1))
    return nextKey <= todayMonthKey
  }, [viewYear, viewMonth, todayKey])

  const handlePrevMonth = useCallback(() => {
    if (viewMonth === 1) {
      setViewYear((y) => y - 1)
      setViewMonth(12)
    } else {
      setViewMonth((m) => m - 1)
    }
  }, [viewMonth])

  const handleNextMonth = useCallback(() => {
    if (!canGoNextMonth) return
    if (viewMonth === 12) {
      setViewYear((y) => y + 1)
      setViewMonth(1)
    } else {
      setViewMonth((m) => m + 1)
    }
  }, [canGoNextMonth, viewMonth])

  const handlePickDay = useCallback(
    (dayNum) => {
      const dateKey = toDateKey(new Date(viewYear, viewMonth - 1, dayNum))
      if (dateKey > todayKey) return
      onSelectDate?.(dateKey)
      onClose?.()
    },
    [onClose, onSelectDate, todayKey, viewMonth, viewYear]
  )

  const handleBackToToday = useCallback(() => {
    onSelectDate?.(todayKey)
    onClose?.()
  }, [onClose, onSelectDate, todayKey])

  if (!visible) return null

  return (
    <View
      className={`wc-cal ${animIn ? 'wc-cal--open' : ''}`}
      catchMove
      onTouchMove={(e) => e.stopPropagation?.()}
    >
      <View className="wc-cal__mask" onClick={onClose} catchMove />

      <View className={`wc-cal__panel ${animIn ? 'wc-cal__panel--open' : ''}`}>
        <View className="wc-cal__handle" />

        <View className="wc-cal__header">
          <View
            className="wc-cal__nav pressable"
            hoverClass="pressable--active"
            onClick={handlePrevMonth}
          >
            <Text className="wc-cal__nav-icon">‹</Text>
          </View>
          <Text className="wc-cal__title">
            {viewYear}年{viewMonth}月
          </Text>
          <View
            className={`wc-cal__nav ${canGoNextMonth ? 'pressable' : 'wc-cal__nav--disabled'}`}
            hoverClass={canGoNextMonth ? 'pressable--active' : ''}
            onClick={canGoNextMonth ? handleNextMonth : undefined}
          >
            <Text
              className={`wc-cal__nav-icon ${canGoNextMonth ? '' : 'wc-cal__nav-icon--disabled'}`}
            >
              ›
            </Text>
          </View>
        </View>

        <View className="wc-cal__weekhead">
          {WEEK_DAYS.map((w) => (
            <View key={w} className="wc-cal__weekhead-cell">
              <Text className="wc-cal__weekhead-text">{w}</Text>
            </View>
          ))}
        </View>

        <View className="wc-cal__grid">
          {calendarDays.map((dayNum, idx) => {
            if (dayNum == null) {
              return <View key={`empty-${idx}`} className="wc-cal__cell" />
            }

            const isSelected =
              dayNum === selectedParsed.day &&
              viewYear === selectedParsed.year &&
              viewMonth === selectedParsed.month + 1
            const dateKey = toDateKey(new Date(viewYear, viewMonth - 1, dayNum))
            const isFuture = dateKey > todayKey
            const hasWater = waterDaysInMonth.has(dayNum)

            return (
              <View
                key={`${dayNum}-${idx}`}
                className="wc-cal__cell"
                onClick={isFuture ? undefined : () => handlePickDay(dayNum)}
              >
                {isSelected ? (
                  <View className="wc-cal__day-selected">
                    <Text className="wc-cal__day-selected-num">{formatDayLabel(dayNum)}</Text>
                    <View className="wc-cal__day-selected-dot" />
                  </View>
                ) : (
                  <View className={`wc-cal__day ${isFuture ? 'wc-cal__day--future' : 'pressable'}`}>
                    <Text className="wc-cal__day-num">{formatDayLabel(dayNum)}</Text>
                    {hasWater ? <View className="wc-cal__day-mark" /> : null}
                  </View>
                )}
              </View>
            )
          })}
        </View>

        <View className="wc-cal__footer">
          <View
            className="wc-cal__today-btn pressable"
            hoverClass="pressable--active"
            onClick={handleBackToToday}
          >
            <Text className="wc-cal__today-btn-text">回到今天</Text>
          </View>
        </View>
      </View>
    </View>
  )
}
