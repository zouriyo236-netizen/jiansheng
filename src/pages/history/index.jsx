import { View, Text, ScrollView, Image } from '@tarojs/components'
import Taro, { useDidShow } from '@tarojs/taro'
import { useMemo, useState, useCallback } from 'react'
import { getHistoryEntries, getGoals, getBody, calcDailyKcal, addHistoryEntry } from '../../utils/storage'
import {
  toDateKey,
  buildTenDayStrip,
  getMonthOptions,
  parseDateKey,
  firstDateKeyInMonth,
  buildDaysInMonth,
} from '../../utils/userState'
import { requestFoodAnalysis, BLOCKED_TOAST, LOADING_TITLE } from '../../services/analyzeFood'
import './index.scss'

const MACRO_META = [
  { key: 'carbs', label: '碳水', icon: '🍚', color: '#77B8FF', track: '#E9F4FF' },
  { key: 'protein', label: '蛋白质', icon: '🥚', color: '#FFD36A', track: '#FFF6DF' },
  { key: 'fat', label: '脂肪', icon: '🥑', color: '#FF9E9A', track: '#FFECEC' },
]

const QUICK_LOG_META = [
  { key: 'breakfast', label: '早餐', emoji: '🥐' },
  { key: 'lunch', label: '午餐', emoji: '🍱' },
  { key: 'dinner', label: '晚餐', emoji: '🍜' },
  { key: 'snack', label: '加餐', emoji: '🍓' },
  { key: 'workout', label: '运动', emoji: '🏃' },
]

function clampPercent(current, target) {
  const safeTarget = Math.max(1, Number(target) || 0)
  return Math.max(0, Math.min(100, Math.round((Number(current || 0) / safeTarget) * 100)))
}

function detectMealType(entry) {
  const type = String(entry?.mealType || '').toLowerCase()
  if (type) return type
  const title = String(entry?.title || '')
  if (title.includes('早')) return 'breakfast'
  if (title.includes('午')) return 'lunch'
  if (title.includes('晚')) return 'dinner'
  if (title.includes('加')) return 'snack'
  if (title.includes('运')) return 'workout'
  return 'snack'
}

function composeEntryTime(dateKey, mealType) {
  const slot = {
    breakfast: 8,
    lunch: 12,
    dinner: 18,
    snack: 15,
    workout: 20,
  }[mealType] || 12
  const { year, month, day } = parseDateKey(dateKey)
  return new Date(year, month, day, slot, Math.floor(Math.random() * 30) + 10).getTime()
}

function formatTime(ts) {
  const d = new Date(ts || Date.now())
  const hh = String(d.getHours()).padStart(2, '0')
  const mm = String(d.getMinutes()).padStart(2, '0')
  return `${hh}:${mm}`
}

function toFixed1(num) {
  return (Math.round(Number(num || 0) * 10) / 10).toFixed(1)
}

export default function History() {
  const [entries, setEntries] = useState([])
  const [selectedDateKey, setSelectedDateKey] = useState(() => toDateKey())
  const [loggingType, setLoggingType] = useState('')

  useDidShow(() => {
    setEntries(getHistoryEntries())
  })

  const currentMonth = useMemo(() => {
    const { year, month } = parseDateKey(selectedDateKey)
    return { year, month }
  }, [selectedDateKey])

  const dateStrip = useMemo(() => {
    const strip = buildTenDayStrip()
    if (strip.some((d) => d.dateKey === selectedDateKey)) return strip
    return buildDaysInMonth(currentMonth.year, currentMonth.month)
  }, [selectedDateKey, currentMonth])

  const body = getBody()
  const goals = getGoals()
  const dailyTarget = goals.kcal || calcDailyKcal(body.height, body.weight)
  const selectedEntries = useMemo(
    () => entries.filter((e) => toDateKey(new Date(e.time || Date.now())) === selectedDateKey),
    [entries, selectedDateKey]
  )

  const totals = useMemo(() => {
    return selectedEntries.reduce(
      (acc, e) => ({
        kcal: acc.kcal + (e.kcal || 0),
        protein: acc.protein + (e.protein || 0),
        carbs: acc.carbs + (e.carbs || 0),
        fat: acc.fat + (e.fat || 0),
      }),
      { kcal: 0, protein: 0, carbs: 0, fat: 0 }
    )
  }, [selectedEntries])

  const kcalPct = clampPercent(totals.kcal, dailyTarget)
  const remaining = Math.max(0, dailyTarget - totals.kcal)
  const ringDeg = Math.round((kcalPct / 100) * 360)

  const quickStats = useMemo(() => {
    const map = {}
    QUICK_LOG_META.forEach((m) => {
      map[m.key] = { done: false, kcal: 0, count: 0 }
    })
    selectedEntries.forEach((entry) => {
      const key = detectMealType(entry)
      const next = map[key] || { done: false, kcal: 0, count: 0 }
      next.done = true
      next.count += 1
      next.kcal += Number(entry.kcal || 0)
      map[key] = next
    })
    return map
  }, [selectedEntries])

  const chooseMonth = useCallback(async () => {
    const options = getMonthOptions()
    const res = await Taro.showActionSheet({ itemList: options.map((m) => m.label) })
    const target = options[res.tapIndex]
    if (!target) return
    setSelectedDateKey(firstDateKeyInMonth(target.year, target.month))
  }, [])

  const handleQuickLog = useCallback(
    async (meta) => {
      if (loggingType) return
      try {
        setLoggingType(meta.key)
        const chosen = await Taro.chooseMedia({
          count: 1,
          mediaType: ['image'],
          sizeType: ['original'],
          sourceType: ['album', 'camera'],
        })
        const imagePath = chosen.tempFiles?.[0]?.tempFilePath
        if (!imagePath) return
        Taro.showLoading({ title: LOADING_TITLE, mask: true })
        const result = await requestFoodAnalysis(imagePath, `${meta.label}打卡`)
        if (result.blocked) {
          Taro.showToast({ title: BLOCKED_TOAST, icon: 'none', duration: 2200 })
          return
        }
        addHistoryEntry({
          ...result.food,
          mealType: meta.key,
          time: composeEntryTime(selectedDateKey, meta.key),
        })
        setEntries(getHistoryEntries())
        Taro.showToast({ title: `${meta.label}记录成功`, icon: 'success' })
      } catch (error) {
        if (!String(error?.errMsg || '').includes('cancel')) {
          Taro.showToast({ title: error?.message || '识别失败，请稍后重试', icon: 'none' })
        }
      } finally {
        Taro.hideLoading()
        setLoggingType('')
      }
    },
    [loggingType, selectedDateKey]
  )

  return (
    <ScrollView className="history-page" scrollY enhanced showScrollbar={false}>
      <View className="diet-page">
        <View className="diet-header">
          <View className="diet-header__top">
            <View className="diet-header__month pressable" hoverClass="pressable--active" onClick={chooseMonth}>
              <Text className="diet-header__month-text">{currentMonth.month + 1}月</Text>
              <Text className="diet-header__month-arrow">⌄</Text>
            </View>
          </View>

          <ScrollView className="diet-date-strip" scrollX enhanced showScrollbar={false}>
            <View className="diet-date-strip__inner">
              {dateStrip.map((day) => (
                <View
                  key={day.dateKey}
                  className={`diet-date-pill pressable ${selectedDateKey === day.dateKey ? 'diet-date-pill--active' : ''}`}
                  hoverClass="pressable--active"
                  onClick={() => setSelectedDateKey(day.dateKey)}
                >
                  <Text className="diet-date-pill__week">{day.isToday ? '今天' : day.weekday}</Text>
                  <Text className="diet-date-pill__day">{day.day}</Text>
                </View>
              ))}
            </View>
          </ScrollView>

          <View className="healing-row">
            <Text className="healing-row__pet">🐤</Text>
            <Text className="healing-row__pet">☁️</Text>
            <Text className="healing-row__pet">🐼</Text>
            <Text className="healing-row__star">✨</Text>
            <Text className="healing-row__star">✨</Text>
          </View>
        </View>

        <View className="macro-dashboard">
          <View className="macro-dashboard__ring-wrap">
            <View
              className="kcal-ring"
              style={{
                background: `conic-gradient(#34c759 0deg ${ringDeg}deg, #edf0f3 ${ringDeg}deg 360deg)`,
              }}
            >
              <View className="kcal-ring__inner">
                <Text className="kcal-ring__label">还可吃 ❓</Text>
                <Text className="kcal-ring__num">{remaining}</Text>
                <Text className="kcal-ring__sub">
                  已摄入 {Math.round(totals.kcal)} / {Math.round(dailyTarget)} kcal
                </Text>
              </View>
            </View>
          </View>

          <View className="macro-dashboard__bars">
            {MACRO_META.map((m) => {
              const current = Number(totals[m.key] || 0)
              const target = Number(goals[m.key] || 0)
              const pct = clampPercent(current, target)
              return (
                <View key={m.key} className="macro-line">
                  <View className="macro-line__head">
                    <Text className="macro-line__name">
                      {m.icon} {m.label}
                    </Text>
                    <Text className="macro-line__value">
                      <Text className="macro-line__value-current">{Math.round(current)}</Text>
                      <Text className="macro-line__value-total">/{Math.round(target)}g</Text>
                    </Text>
                  </View>
                  <View className="macro-line__track" style={{ background: m.track }}>
                    <View className="macro-line__fill" style={{ width: `${pct}%`, background: m.color }} />
                  </View>
                </View>
              )
            })}
          </View>
        </View>

        <View className="quick-log-row">
          {QUICK_LOG_META.map((m) => {
            const state = quickStats[m.key] || { done: false, kcal: 0 }
            const active = state.done
            return (
              <View
                key={m.key}
                className={`quick-log pressable ${active ? 'quick-log--active' : ''}`}
                hoverClass="pressable--active"
                onClick={() => handleQuickLog(m)}
              >
                <View className="quick-log__icon">
                  {active ? (
                    <Text className="quick-log__kcal">{Math.round(state.kcal)} kcal</Text>
                  ) : (
                    <Text className="quick-log__emoji">{m.emoji}</Text>
                  )}
                </View>
                <Text className="quick-log__label">
                  {active ? `✓ ${m.label}` : `+ ${m.label}`}
                  {loggingType === m.key ? '…' : ''}
                </Text>
              </View>
            )
          })}
        </View>

        <View className="tool-grid">
          <View className="tool-card tool-card--fasting">
            <Text className="tool-card__big">01:38:25</Text>
            <Text className="tool-card__sub">用餐剩余时间</Text>
            <Text className="tool-card__emoji">🍚</Text>
          </View>
          <View className="tool-card tool-card--water">
            <Text className="tool-card__title">喝水记录</Text>
            <Text className="tool-card__big tool-card__big--small">0/2400ml</Text>
            <Text className="tool-card__emoji">🥤</Text>
          </View>
        </View>

        <View className="timeline">
          <Text className="timeline__title">▌ 今日记录</Text>
          {selectedEntries.length === 0 ? (
            <View className="timeline-empty">
              <Text className="timeline-empty__emoji">🍽️</Text>
              <Text className="timeline-empty__text">还没有记录，点上面的快捷打卡开始吧</Text>
            </View>
          ) : (
            <View className="timeline-list">
              {selectedEntries.map((entry) => {
                const carbPct = clampPercent(entry.carbs, goals.carbs || 150)
                const proteinPct = clampPercent(entry.protein, goals.protein || 60)
                const fatPct = clampPercent(entry.fat, goals.fat || 40)
                const mealType = QUICK_LOG_META.find((m) => m.key === detectMealType(entry))
                return (
                  <View key={entry.id} className="timeline-item">
                    <View className="timeline-item__dot" />
                    <Text className="timeline-item__head">
                      {mealType?.emoji || '🍽️'} 记录{mealType?.label || '饮食'} {formatTime(entry.time)}分
                    </Text>
                    <View className="entry-card">
                      <View className="entry-card__top">
                        <Text className="entry-card__title">
                          {mealType?.label || '饮食'} 🔥 {Math.round(entry.kcal || 0)} 千卡
                        </Text>
                        <Text className="entry-card__more">更多 {'>'}</Text>
                      </View>
                      <View className="entry-card__body">
                        {entry.image ? (
                          <Image className="entry-card__photo" src={entry.image} mode="aspectFill" />
                        ) : (
                          <View className="entry-card__photo entry-card__photo--empty">
                            <Text>暂无图片</Text>
                          </View>
                        )}
                        <View className="entry-macros">
                          <View className="entry-macro">
                            <View className="entry-macro__label">
                              <View className="entry-macro__dot entry-macro__dot--carbs" />
                              <Text>碳水</Text>
                            </View>
                            <Text className="entry-macro__value">{toFixed1(entry.carbs)}g · {carbPct}%</Text>
                          </View>
                          <View className="entry-macro">
                            <View className="entry-macro__label">
                              <View className="entry-macro__dot entry-macro__dot--protein" />
                              <Text>蛋白质</Text>
                            </View>
                            <Text className="entry-macro__value">
                              {toFixed1(entry.protein)}g · {proteinPct}%
                            </Text>
                          </View>
                          <View className="entry-macro">
                            <View className="entry-macro__label">
                              <View className="entry-macro__dot entry-macro__dot--fat" />
                              <Text>脂肪</Text>
                            </View>
                            <Text className="entry-macro__value">{toFixed1(entry.fat)}g · {fatPct}%</Text>
                          </View>
                        </View>
                      </View>
                    </View>
                  </View>
                )
              })}
            </View>
          )}
        </View>
      </View>
    </ScrollView>
  )
}
