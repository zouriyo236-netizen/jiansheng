import { View, Text, ScrollView } from '@tarojs/components'
import Taro, { useDidShow, useUnload } from '@tarojs/taro'
import { useCallback, useMemo, useState } from 'react'
import { parseDateKey, toDateKey } from '../../utils/userState'
import {
  buildCombinedTrendPoints,
  buildHourlyBars,
  buildStandBars,
  buildWeekRingStrip,
  formatPeriodDateLabel,
  getPeriodRingSummary,
  getWeekCloseDays,
  shiftDateByPeriod,
} from '../../utils/healthRingsStorage'
import { MiniHealthRings } from '../../components/HealthRingsChart'
import { WaterCalendarSheet } from '../water/WaterCalendarSheet'
import { GoalSelectorSheet } from './GoalSelectorSheet'
import { hideTabBarForOverlay, showTabBarAfterOverlay } from '../../utils/tabBar'
import './index.scss'

const TIME_TABS = ['天', '周', '月', '年']
const TIME_AXIS = ['00:00', '06:00', '12:00', '18:00']

function MetricBarChart({ slots, tone = 'pink', peakLabel }) {
  const maxVal = Math.max(...slots.map((s) => s.value), 1)

  return (
    <View className="hr-metric-bars">
      {peakLabel ? <Text className="hr-metric-bars__peak">{peakLabel}</Text> : null}
      <View className="hr-metric-bars__chart">
        {slots.map((slot) => (
          <View key={slot.label} className="hr-metric-bars__col">
            <View
              className={`hr-metric-bars__bar hr-metric-bars__bar--${tone} ${
                slot.active ? 'hr-metric-bars__bar--active' : ''
              }`}
              style={{ height: `${Math.max(12, (slot.value / maxVal) * 100)}%` }}
            />
          </View>
        ))}
      </View>
      <View className="hr-metric-bars__axis">
        {TIME_AXIS.map((t) => (
          <Text key={t} className="hr-metric-bars__tick">
            {t}
          </Text>
        ))}
      </View>
    </View>
  )
}

function HoursBarChart({ slots, currentHours = 0, targetHours = 12 }) {
  const unstood = Math.max(0, targetHours - currentHours)

  return (
    <View className="hr-metric-bars">
      <View className="hr-metric-bars__chart">
        {slots.map((slot) => (
          <View key={slot.hour} className="hr-metric-bars__col">
            <View
              className={`hr-metric-bars__bar hr-metric-bars__bar--blue ${
                slot.stood ? 'hr-metric-bars__bar--active' : ''
              }`}
              style={{ height: slot.stood ? '72%' : '18%' }}
            />
          </View>
        ))}
      </View>
      <View className="hr-metric-bars__axis">
        {TIME_AXIS.map((t) => (
          <Text key={t} className="hr-metric-bars__tick">
            {t}
          </Text>
        ))}
      </View>
      <Text className="hr-hours-sub">{unstood}小时未站立</Text>
    </View>
  )
}

function CombinedTrendChart({ points }) {
  const maxVal = Math.max(
    ...points.flatMap((p) => [p.kcal, p.train, p.hours * 15]),
    1
  )

  return (
    <View className="hr-combined">
      <View className="hr-combined__legend">
        <View className="hr-combined__legend-item">
          <View className="hr-combined__dot hr-combined__dot--kcal" />
          <Text className="hr-combined__legend-text">活动热量</Text>
        </View>
        <View className="hr-combined__legend-item">
          <View className="hr-combined__dot hr-combined__dot--train" />
          <Text className="hr-combined__legend-text">锻炼分钟</Text>
        </View>
        <View className="hr-combined__legend-item">
          <View className="hr-combined__dot hr-combined__dot--hours" />
          <Text className="hr-combined__legend-text">活动小时</Text>
        </View>
      </View>
      <View className="hr-combined__plot">
        {points.map((p) => (
          <View key={`${p.label}-${p.kcal}`} className="hr-combined__col">
            <View className="hr-combined__bars">
              <View
                className="hr-combined__bar hr-combined__bar--kcal"
                style={{ height: `${Math.max(8, (p.kcal / maxVal) * 100)}%` }}
              />
              <View
                className="hr-combined__bar hr-combined__bar--train"
                style={{ height: `${Math.max(8, (p.train / maxVal) * 100)}%` }}
              />
              <View
                className="hr-combined__bar hr-combined__bar--hours"
                style={{ height: `${Math.max(8, ((p.hours * 15) / maxVal) * 100)}%` }}
              />
            </View>
            <Text className="hr-combined__label">{p.label}</Text>
          </View>
        ))}
      </View>
    </View>
  )
}

function MetricBaselineValue({ current, target, unit, tone = 'pink' }) {
  return (
    <View className="hr-metric-baseline">
      <Text className={`hr-metric-baseline__num hr-metric-baseline__num--${tone}`}>
        {current}/{target}
      </Text>
      <Text className="hr-metric-baseline__unit">{unit}</Text>
    </View>
  )
}

export default function HealthRingsPage() {
  const todayKey = toDateKey()
  const [activeTab, setActiveTab] = useState('天')
  const [isCalendarOpen, setIsCalendarOpen] = useState(false)
  const [selectedDate, setSelectedDate] = useState(todayKey)
  const [goalOpen, setGoalOpen] = useState(false)
  const [refreshKey, setRefreshKey] = useState(0)

  useDidShow(() => {
    hideTabBarForOverlay()
    setRefreshKey((k) => k + 1)
  })

  useUnload(() => {
    showTabBarAfterOverlay()
  })

  const values = useMemo(
    () => getPeriodRingSummary(selectedDate, activeTab),
    [selectedDate, activeTab, refreshKey]
  )

  const trendPoints = useMemo(
    () => buildCombinedTrendPoints(selectedDate, activeTab),
    [selectedDate, activeTab, refreshKey]
  )
  const weekStrip = useMemo(
    () => buildWeekRingStrip(selectedDate),
    [selectedDate, refreshKey]
  )
  const closeDays = useMemo(
    () => getWeekCloseDays(selectedDate),
    [selectedDate, refreshKey]
  )
  const kcalBars = useMemo(() => {
    if (activeTab === '天') return buildHourlyBars(selectedDate, 'kcal')
    return trendPoints.map((p) => ({
      label: p.label,
      value: p.kcal,
      active: p.kcal > 0,
    }))
  }, [selectedDate, activeTab, trendPoints])

  const trainBars = useMemo(() => {
    if (activeTab === '天') return buildHourlyBars(selectedDate, 'train')
    return trendPoints.map((p) => ({
      label: p.label,
      value: p.train,
      active: p.train > 0,
    }))
  }, [selectedDate, activeTab, trendPoints])

  const standBars = useMemo(() => {
    if (activeTab === '天') return buildStandBars(selectedDate)
    return trendPoints.map((p, i) => ({
      hour: i,
      stood: p.hours > 0,
      label: p.label,
    }))
  }, [selectedDate, activeTab, trendPoints])

  const dateLabel = formatPeriodDateLabel(selectedDate, activeTab)
  const canGoNext = selectedDate < todayKey

  const handleBack = useCallback(() => {
    Taro.navigateBack()
  }, [])

  const handlePrevDate = useCallback(() => {
    setSelectedDate((k) => shiftDateByPeriod(k, -1, activeTab))
  }, [activeTab])

  const handleNextDate = useCallback(() => {
    if (canGoNext) {
      setSelectedDate((k) => shiftDateByPeriod(k, 1, activeTab))
    }
  }, [canGoNext, activeTab])

  const handleSelectDate = useCallback((dateKey) => {
    setSelectedDate(dateKey)
    setIsCalendarOpen(false)
  }, [])

  return (
    <View className={`hr-page ${isCalendarOpen || goalOpen ? 'hr-page--locked' : ''}`}>
      <View className="hr-page__header">
        <Text
          className="hr-page__back pressable"
          hoverClass="pressable--active"
          onClick={handleBack}
        >
          ‹
        </Text>
        <Text className="hr-page__title">健康圆环</Text>
        <Text
          className="hr-page__gear pressable"
          hoverClass="pressable--active"
          onClick={() => setGoalOpen(true)}
        >
          ⚙
        </Text>
      </View>

      <ScrollView className="hr-page__scroll" scrollY enhanced showScrollbar={false}>
        <View className="hr-page__inner">
          <View className="hr-time-tabs">
            {TIME_TABS.map((tab) => {
              const active = activeTab === tab
              return (
                <View
                  key={tab}
                  className={`hr-time-tabs__item pressable ${active ? 'hr-time-tabs__item--active' : ''}`}
                  hoverClass="pressable--active"
                  onClick={() => setActiveTab(tab)}
                >
                  <Text
                    className={`hr-time-tabs__text ${active ? 'hr-time-tabs__text--active' : ''}`}
                  >
                    {tab}
                  </Text>
                </View>
              )
            })}
          </View>

          <View className="hr-date-switcher">
            <Text
              className="hr-date-switcher__arrow pressable"
              hoverClass="pressable--active"
              onClick={handlePrevDate}
            >
              ‹
            </Text>
            <View
              className="hr-date-switcher__center pressable"
              hoverClass="pressable--active"
              onClick={() => setIsCalendarOpen(true)}
            >
              <Text className="hr-date-switcher__label">{dateLabel}</Text>
              <Text className="hr-date-switcher__caret">▼</Text>
            </View>
            <Text
              className={`hr-date-switcher__arrow ${
                canGoNext ? 'pressable' : 'hr-date-switcher__arrow--disabled'
              }`}
              hoverClass={canGoNext ? 'pressable--active' : undefined}
              onClick={canGoNext ? handleNextDate : undefined}
            >
              ›
            </Text>
          </View>

          <View className="hr-panel hr-panel--combined">
            <CombinedTrendChart points={trendPoints} />

            {activeTab === '天' ? (
              <>
                <View className="hr-week-grid">
                  {weekStrip.map((d) => {
                    const isFuture = d.dateKey > todayKey
                    const { day } = parseDateKey(d.dateKey)
                    const hasData =
                      d.rings.kcal > 0 || d.rings.train > 0 || d.rings.hours > 0
                    const shortLabel = d.label.replace('周', '')

                    return (
                      <View
                        key={d.dateKey}
                        className={`hr-week-grid__cell pressable ${
                          d.isSelected ? 'hr-week-grid__cell--active' : ''
                        }`}
                        hoverClass="pressable--active"
                        onClick={() => {
                          if (!isFuture) setSelectedDate(d.dateKey)
                        }}
                      >
                        <Text className="hr-week-grid__day">{shortLabel}</Text>
                        {isFuture || !hasData ? (
                          <Text className="hr-week-grid__num">{day}</Text>
                        ) : (
                          <MiniHealthRings
                            ring1={d.rings.kcal / 100}
                            ring2={d.rings.train / 100}
                            ring3={d.rings.hours / 100}
                          />
                        )}
                      </View>
                    )
                  })}
                </View>

                <View className="hr-week-close">
                  <Text className="hr-week-close__label">周闭环天数</Text>
                  <Text className="hr-week-close__val">⭐ {closeDays}天</Text>
                </View>
              </>
            ) : null}
          </View>

          <View className="hr-panel hr-panel--metric">
            <View className="hr-metric-head">
              <View className="hr-metric-head__left">
                <Text className="hr-metric-head__caption">活动热量</Text>
                <MetricBaselineValue
                  current={values.kcal.current}
                  target={values.kcal.target}
                  unit="千卡"
                  tone="pink"
                />
              </View>
              <View className="hr-metric-head__help">
                <Text>?</Text>
              </View>
            </View>
            <MetricBarChart
              slots={kcalBars}
              tone="pink"
              peakLabel={`${values.kcal.current}千卡`}
            />
          </View>

          <View className="hr-panel hr-panel--metric">
            <View className="hr-metric-head">
              <View className="hr-metric-head__left">
                <Text className="hr-metric-head__caption">锻炼分钟数</Text>
                <MetricBaselineValue
                  current={values.train.current}
                  target={values.train.target}
                  unit="分钟"
                  tone="orange"
                />
              </View>
              <View className="hr-metric-head__help">
                <Text>?</Text>
              </View>
            </View>
            <MetricBarChart
              slots={trainBars}
              tone="orange"
              peakLabel={`${values.train.current}分钟`}
            />
          </View>

          <View className="hr-panel hr-panel--metric hr-panel--last">
            <View className="hr-metric-head">
              <View className="hr-metric-head__left">
                <Text className="hr-metric-head__caption">活动小时数</Text>
                <MetricBaselineValue
                  current={values.hours.current}
                  target={values.hours.target}
                  unit="小时"
                  tone="blue"
                />
              </View>
              <View className="hr-metric-head__help">
                <Text>?</Text>
              </View>
            </View>
            <HoursBarChart
              slots={standBars}
              currentHours={values.hours.current}
              targetHours={values.hours.target}
            />
          </View>

          <View className="hr-page__source">
            <Text className="hr-page__source-text">数据来源：Apple 健康</Text>
          </View>

          <View className="hr-page__pad" />
        </View>
      </ScrollView>

      <WaterCalendarSheet
        open={isCalendarOpen}
        selectedDateKey={selectedDate}
        todayKey={todayKey}
        onClose={() => setIsCalendarOpen(false)}
        onSelectDate={handleSelectDate}
      />

      <GoalSelectorSheet open={goalOpen} onClose={() => setGoalOpen(false)} />
    </View>
  )
}
