import { View, Text, ScrollView, Input } from '@tarojs/components'
import { useCallback, useEffect, useMemo, useState } from 'react'
import { WorkoutTaskIcon } from '../workout/WorkoutTaskIcon'
import '../workout/workoutTaskIcon.scss'
import { hideTabBarForOverlay, showTabBarAfterOverlay } from '../../utils/tabBar'
import { SAFE_TOP } from '../../utils/uiProtocol'
import { parseDateKey } from '../../utils/userState'
import {
  CARDIO_EXERCISES,
  OTHER_CARDIO_EXERCISES,
  RUN_EXERCISES,
  SWIM_EXERCISES,
} from '../workout/workoutCardioExercises'
import {
  FITNESS_PICKER_SIDEBAR,
  formatActionSubtitle,
} from '../workout/workoutData'
import { ThreeMonthDateSheet } from '../healthRings/ThreeMonthDateSheet'
import './fitnessPickerSheet.scss'

const FITNESS_PICKER_SHELL = {
  position: 'fixed',
  top: 0,
  left: 0,
  right: 0,
  bottom: 0,
  zIndex: 100001,
  backgroundColor: '#FFECF2',
  display: 'flex',
  flexDirection: 'column',
  boxSizing: 'border-box',
  paddingTop: SAFE_TOP,
}

const PICKER_GROUPS = {
  all: CARDIO_EXERCISES,
  swim: SWIM_EXERCISES,
  run: RUN_EXERCISES,
  cardio: OTHER_CARDIO_EXERCISES,
}

function formatPickerDateLabel(dateKey, todayKey) {
  if (dateKey === todayKey) return '今日'
  const { month, day } = parseDateKey(dateKey)
  return `${month + 1}月${day}日`
}

export function FitnessPickerSheet({
  open,
  onClose,
  dateKey,
  todayKey,
  onDateKeyChange,
  onCheckIn,
}) {
  const [visible, setVisible] = useState(false)
  const [animIn, setAnimIn] = useState(false)
  const [activeKey, setActiveKey] = useState('all')
  const [dateSheetOpen, setDateSheetOpen] = useState(false)
  const [search, setSearch] = useState('')

  useEffect(() => {
    if (open) {
      hideTabBarForOverlay()
      setActiveKey('all')
      setSearch('')
      setVisible(true)
      requestAnimationFrame(() => setAnimIn(true))
      return undefined
    }
    setAnimIn(false)
    setDateSheetOpen(false)
    const timer = setTimeout(() => {
      setVisible(false)
      showTabBarAfterOverlay()
    }, 280)
    return () => clearTimeout(timer)
  }, [open])

  const dateLabel = formatPickerDateLabel(dateKey, todayKey)

  const listItems = useMemo(() => {
    let items = PICKER_GROUPS[activeKey] || CARDIO_EXERCISES
    const q = search.trim()
    if (q) {
      items = items.filter(
        (ex) =>
          ex.name.includes(q) ||
          ex.stroke?.includes(q) ||
          ex.runType?.includes(q) ||
          ex.gear?.includes(q)
      )
    }
    return items
  }, [activeKey, search])

  const sectionTitle =
    FITNESS_PICKER_SIDEBAR.find((item) => item.key === activeKey)?.label || '全部'

  const handleCheckIn = useCallback(
    (action) => {
      onCheckIn?.(action)
    },
    [onCheckIn]
  )

  if (!visible) return null

  return (
    <View
      className={`fps ${animIn ? 'fps--open' : ''}`}
      catchMove
      style={FITNESS_PICKER_SHELL}
      onTouchMove={(e) => e.stopPropagation?.()}
    >
      <View className="fps__nav">
        <View className="fps__back pressable" hoverClass="pressable--active" onClick={onClose}>
          <Text className="fps__back-icon">‹</Text>
        </View>
        <View
          className="fps__date pressable"
          hoverClass="pressable--active"
          onClick={() => setDateSheetOpen(true)}
        >
          <Text className="fps__date-icon">📅</Text>
          <Text className="fps__date-text">{dateLabel}</Text>
          <Text className="fps__date-caret">▾</Text>
        </View>
        <View className="fps__nav-right" />
      </View>

      <View className="fps__search-wrap">
        <Text className="fps__search-icon">🔍</Text>
        <Input
          className="fps__search-input"
          placeholder="搜索运动名称"
          placeholderClass="fps__search-placeholder"
          value={search}
          onInput={(e) => setSearch(e.detail.value)}
        />
      </View>

      <View className="fps__body">
        <ScrollView className="fps__sidebar" scrollY enhanced showScrollbar={false}>
          {FITNESS_PICKER_SIDEBAR.map((item) => (
            <View
              key={item.key}
              className={`fps__side-item ${activeKey === item.key ? 'fps__side-item--active' : ''}`}
              onClick={() => setActiveKey(item.key)}
            >
              <Text
                className={`fps__side-text ${activeKey === item.key ? 'fps__side-text--active' : ''}`}
              >
                {item.label}
              </Text>
            </View>
          ))}
        </ScrollView>

        <ScrollView className="fps__list" scrollY enhanced showScrollbar={false}>
          <Text className="fps__list-title">{sectionTitle}</Text>
          {listItems.map((action, i) => (
            <View
              key={action.id}
              className={`fps__row ${i === listItems.length - 1 ? 'fps__row--last' : ''}`}
            >
              <View className="fps__row-thumb">
                <WorkoutTaskIcon action={action} />
              </View>
              <View className="fps__row-body">
                <Text className="fps__row-name">{action.name}</Text>
                <Text className="fps__row-sub">{formatActionSubtitle(action)}</Text>
              </View>
              <View
                className="fps__row-add pressable"
                hoverClass="pressable--active"
                onClick={() => handleCheckIn(action)}
              >
                <Text className="fps__row-add-text">+</Text>
              </View>
            </View>
          ))}
        </ScrollView>
      </View>

      <ThreeMonthDateSheet
        open={dateSheetOpen}
        selectedDateKey={dateKey}
        onClose={() => setDateSheetOpen(false)}
        onSelectDate={onDateKeyChange}
        zIndex={100003}
      />
    </View>
  )
}
