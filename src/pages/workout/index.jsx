import { View, Text, ScrollView, Input } from '@tarojs/components'
import Taro, { useDidShow, useDidHide } from '@tarojs/taro'
import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import {
  DEFAULT_ACTIONS,
  loadCustomWorkouts,
  loadRecentIds,
  WORKOUT_PAGE_SECTIONS,
  WORKOUT_PAGE_EXERCISES,
} from './workoutData'
import { CheckInSheet } from './CheckInSheet'
import { CustomWorkoutSheet } from './CustomWorkoutSheet'
import { TaskLibrary } from './TaskLibrary'
import { WorkoutExerciseCard } from './WorkoutExerciseCard'
import { PageBackground } from '../../components/PageBackground'
import { quickAddWorkoutLog } from '../../utils/workoutStorage'
import { toDateKey } from '../../utils/userState'
import {
  hideTabBarForOverlay,
  reconcileTabBarOverlayDepth,
  showTabBarAfterOverlay,
} from '../../utils/tabBar'
import './workoutExerciseCard.scss'
import './index.scss'

function BannerFlowers() {
  return (
    <View className="wk-banner__flowers" aria-hidden>
      <View className="wk-flower wk-flower--a">
        <View className="wk-flower__center" />
        <View className="wk-flower__petal wk-flower__petal--0" />
        <View className="wk-flower__petal wk-flower__petal--1" />
        <View className="wk-flower__petal wk-flower__petal--2" />
        <View className="wk-flower__petal wk-flower__petal--3" />
        <View className="wk-flower__petal wk-flower__petal--4" />
      </View>
      <View className="wk-flower wk-flower--b">
        <View className="wk-flower__center wk-flower__center--yellow" />
        <View className="wk-flower__petal wk-flower__petal--0 wk-flower__petal--pink" />
        <View className="wk-flower__petal wk-flower__petal--1 wk-flower__petal--pink" />
        <View className="wk-flower__petal wk-flower__petal--2 wk-flower__petal--pink" />
        <View className="wk-flower__petal wk-flower__petal--3 wk-flower__petal--pink" />
        <View className="wk-flower__petal wk-flower__petal--4 wk-flower__petal--pink" />
      </View>
      <View className="wk-flower wk-flower--c">
        <View className="wk-flower__center wk-flower__center--peach" />
        <View className="wk-flower__petal wk-flower__petal--0 wk-flower__petal--coral" />
        <View className="wk-flower__petal wk-flower__petal--1 wk-flower__petal--coral" />
        <View className="wk-flower__petal wk-flower__petal--2 wk-flower__petal--coral" />
        <View className="wk-flower__petal wk-flower__petal--3 wk-flower__petal--coral" />
        <View className="wk-flower__petal wk-flower__petal--4 wk-flower__petal--coral" />
      </View>
      <View className="wk-leaf wk-leaf--1" />
      <View className="wk-leaf wk-leaf--2" />
    </View>
  )
}

function HomeBanner({ onOpenLibrary }) {
  return (
    <View className="wk-banner">
      <View className="wk-banner__content">
        <Text className="wk-banner__title">我的训练计划</Text>
        <Text className="wk-banner__sub">选择计划，开启今日训练～</Text>
        <View
          className="wk-banner__arrow pressable"
          hoverClass="pressable--active"
          onClick={onOpenLibrary}
        >
          <Text className="wk-banner__arrow-icon">›</Text>
        </View>
      </View>
      <BannerFlowers />
    </View>
  )
}

function WorkoutSearchBar({ value, onChange }) {
  return (
    <View className="wk-search">
      <Text className="wk-search__icon" aria-hidden>
        ⌕
      </Text>
      <Input
        className="wk-search__input"
        placeholder="请输入动作名称"
        placeholderClass="wk-search__placeholder"
        value={value}
        onInput={(e) => onChange(e.detail.value)}
      />
    </View>
  )
}

export default function WorkoutPage() {
  const [view, setView] = useState('home')
  const todayKey = useMemo(() => toDateKey(), [])
  const [customActions, setCustomActions] = useState([])
  const [recentIds, setRecentIds] = useState([])
  const [checkInAction, setCheckInAction] = useState(null)
  const [customSheetOpen, setCustomSheetOpen] = useState(false)
  const [search, setSearch] = useState('')
  const viewRef = useRef(view)
  viewRef.current = view

  const refreshWorkoutData = useCallback(() => {
    setCustomActions(loadCustomWorkouts())
    setRecentIds(loadRecentIds())
  }, [])

  useEffect(() => {
    if (view === 'library') {
      hideTabBarForOverlay()
      return () => {
        showTabBarAfterOverlay()
      }
    }
    return undefined
  }, [view])

  useDidHide(() => {
    if (viewRef.current === 'library') {
      showTabBarAfterOverlay()
      setView('home')
    }
  })

  useDidShow(() => {
    refreshWorkoutData()
    if (viewRef.current === 'library') {
      hideTabBarForOverlay()
    } else {
      reconcileTabBarOverlayDepth()
    }
  })

  const allActions = useMemo(
    () => [...DEFAULT_ACTIONS, ...customActions],
    [customActions]
  )

  const homeActions = useMemo(() => {
    const picks = []
    const perSection = { swim: 5, run: 5, cardio: 5 }
    WORKOUT_PAGE_SECTIONS.forEach((section) => {
      const take = perSection[section.key]
      if (!take) return
      picks.push(...section.items.slice(0, take))
    })
    return picks.slice(0, 15)
  }, [])

  const filteredActions = useMemo(() => {
    const q = search.trim()
    if (!q) return homeActions
    return WORKOUT_PAGE_EXERCISES.filter(
      (item) =>
        item.name.includes(q) ||
        item.stroke?.includes(q) ||
        item.runType?.includes(q) ||
        item.gear?.includes(q)
    )
  }, [search, homeActions])

  const openLibrary = useCallback(() => {
    setView('library')
  }, [])

  const closeLibrary = useCallback(() => {
    setView('home')
  }, [])

  const handleCheckIn = useCallback((action) => {
    setCheckInAction(action)
  }, [])

  const handleCheckInConfirmed = useCallback(() => {
    refreshWorkoutData()
  }, [refreshWorkoutData])

  const handleQuickAdd = useCallback(
    (action) => {
      const entry = quickAddWorkoutLog(action, todayKey)
      if (!entry) {
        Taro.showToast({ title: '加入失败', icon: 'none' })
        return
      }
      Taro.vibrateShort({ type: 'light' })
      Taro.showToast({ title: '已加入今日训练', icon: 'success' })
      refreshWorkoutData()
    },
    [refreshWorkoutData, todayKey]
  )

  const openCustomCreate = useCallback(() => {
    setCustomSheetOpen(true)
  }, [])

  const handleCustomSaved = useCallback(() => {
    refreshWorkoutData()
  }, [refreshWorkoutData])

  const checkInSheet = (
    <CheckInSheet
      open={!!checkInAction}
      action={checkInAction}
      dateKey={todayKey}
      todayKey={todayKey}
      onClose={() => setCheckInAction(null)}
      onConfirmed={handleCheckInConfirmed}
    />
  )

  const customSheet = (
    <CustomWorkoutSheet
      open={customSheetOpen}
      onClose={() => setCustomSheetOpen(false)}
      onSaved={handleCustomSaved}
    />
  )

  if (view === 'library') {
    return (
      <View className="wk-page wk-page--library">
        <TaskLibrary
          allActions={allActions}
          recentIds={recentIds}
          onBack={closeLibrary}
          onQuickAdd={handleQuickAdd}
          onOpenCustomCreate={openCustomCreate}
          onCustomDeleted={refreshWorkoutData}
        />
        {checkInSheet}
        {customSheet}
      </View>
    )
  }

  return (
    <View className="wk-page">
      <PageBackground variant="tab" />
      <ScrollView className="wk-page__scroll" scrollY enhanced showScrollbar={false}>
        <View className="wk-page__inner">
          <View className="wk-stack">
            <HomeBanner onOpenLibrary={openLibrary} />
            <WorkoutSearchBar value={search} onChange={setSearch} />
            <View className="wk-exercise-list">
              {filteredActions.map((action) => (
                <WorkoutExerciseCard key={action.id} action={action} onClick={handleCheckIn} />
              ))}
            </View>
          </View>
        </View>
      </ScrollView>

      {checkInSheet}
      {customSheet}
    </View>
  )
}
