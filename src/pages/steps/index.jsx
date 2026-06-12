import { View, Text, ScrollView } from '@tarojs/components'
import Taro from '@tarojs/taro'
import { useMemo, useState } from 'react'
import './index.scss'

const TABS = [
  { key: 'day', label: '日' },
  { key: 'week', label: '周' },
  { key: 'month', label: '月' },
]

const WEEK_LABELS = ['周一', '周二', '周三', '周四', '周五', '周六', '周日']

const STEP_TO_KM = 0.000592

const DAY_PATTERN = [
  0, 0, 0, 0, 0, 0, 15, 150, 140, 72, 52, 108, 148, 84, 140, 138, 62, 11, 8, 128,
  126, 26, 0, 0,
]

const DAY_TOTAL = 12983

function niceStep(rawStep) {
  if (rawStep <= 0) return 1
  const pow = Math.pow(10, Math.floor(Math.log10(rawStep)))
  const norm = rawStep / pow
  let nice = 1
  if (norm <= 1) nice = 1
  else if (norm <= 2) nice = 2
  else if (norm <= 5) nice = 5
  else nice = 10
  return nice * pow
}

function buildAxis(maxData, fixedMax) {
  const max = fixedMax || niceStep(Math.max(1, maxData) / 5) * 5
  const step = max / 5
  const labels = []
  for (let i = 1; i <= 5; i += 1) labels.push(Math.round(step * i))
  return { max, labels }
}

function formatKm(steps) {
  return (steps * STEP_TO_KM).toFixed(2)
}

function buildDayData() {
  const sum = DAY_PATTERN.reduce((s, v) => s + v, 0)
  const scale = DAY_TOTAL / sum
  const bars = DAY_PATTERN.map((v, hour) => ({
    key: `h${hour}`,
    value: Math.round(v * scale),
    label: hour,
  }))
  return {
    total: DAY_TOTAL,
    bars,
    axis: buildAxis(0, 1500),
    xticks: ['00:00', '06:00', '12:00', '18:00', '24:00'],
    headSub: '今天 19:54',
  }
}

function buildWeekData() {
  const daily = [9800, 12983, 7400, 13200, 8600, 11200, 6300]
  const total = daily.reduce((s, v) => s + v, 0)
  const bars = daily.map((v, i) => ({
    key: `w${i}`,
    value: v,
    label: WEEK_LABELS[i],
  }))
  return {
    total,
    bars,
    axis: buildAxis(Math.max(...daily)),
    xticks: WEEK_LABELS,
    headSub: '本周',
    perBarLabel: true,
  }
}

function buildMonthData() {
  const now = new Date()
  const days = new Date(now.getFullYear(), now.getMonth() + 1, 0).getDate()
  const bars = []
  let total = 0
  for (let d = 1; d <= days; d += 1) {
    const seed = (d * 7919) % 97
    const value = d <= now.getDate() ? 4000 + (seed % 11) * 1100 : 0
    total += value
    bars.push({ key: `m${d}`, value, label: d })
  }
  const ticks = ['1', '8', '15', '22', String(days)]
  return {
    total,
    bars,
    axis: buildAxis(Math.max(...bars.map((b) => b.value))),
    xticks: ticks,
    headSub: '本月',
  }
}

function StepsBarChart({ data }) {
  const { bars, axis, xticks, perBarLabel } = data

  return (
    <View className="steps-chart">
      <View className="steps-chart__plot">
        {axis.labels
          .slice()
          .reverse()
          .map((val) => (
            <View
              key={val}
              className="steps-chart__grid"
              style={{ bottom: `${(val / axis.max) * 100}%` }}
            >
              <Text className="steps-chart__ylabel">{val.toLocaleString('zh-CN')}</Text>
            </View>
          ))}
        <View className="steps-chart__bars">
          {bars.map((b) => (
            <View key={b.key} className="steps-chart__col">
              <View
                className="steps-chart__bar"
                style={{ height: `${Math.min(100, (b.value / axis.max) * 100)}%` }}
              />
              {perBarLabel ? <Text className="steps-chart__col-label">{b.label}</Text> : null}
            </View>
          ))}
        </View>
      </View>
      {!perBarLabel ? (
        <View className="steps-chart__xaxis">
          {xticks.map((t) => (
            <Text key={t} className="steps-chart__tick">
              {t}
            </Text>
          ))}
        </View>
      ) : null}
    </View>
  )
}

export default function StepsPage() {
  const [tab, setTab] = useState('day')

  const data = useMemo(() => {
    if (tab === 'week') return buildWeekData()
    if (tab === 'month') return buildMonthData()
    return buildDayData()
  }, [tab])

  const dateLabel = useMemo(() => {
    const d = new Date()
    return `${d.getMonth() + 1}月${d.getDate()}日`
  }, [])

  const distance = formatKm(data.total)

  const overviewLabel =
    tab === 'day' ? '今日' : tab === 'week' ? '本周' : '本月'

  return (
    <View className="steps-page">
      <View className="steps-page__topbar">
        <View
          className="steps-page__back pressable"
          hoverClass="pressable--active"
          onClick={() => Taro.navigateBack()}
        >
          <Text className="steps-page__back-icon">‹</Text>
        </View>
        <View className="steps-page__title-wrap">
          <Text className="steps-page__title">步数</Text>
          <View className="steps-page__date">
            <Text className="steps-page__date-text">{dateLabel}</Text>
            <Text className="steps-page__date-arrow">▾</Text>
          </View>
        </View>
        <View className="steps-page__back steps-page__back--ghost" />
      </View>

      <View className="steps-segment">
        {TABS.map((t) => {
          const active = tab === t.key
          return (
            <View
              key={t.key}
              className={`steps-segment__item ${active ? 'steps-segment__item--active' : ''}`}
              onClick={() => setTab(t.key)}
            >
              <Text
                className={`steps-segment__text ${active ? 'steps-segment__text--active' : ''}`}
              >
                {t.label}
              </Text>
            </View>
          )
        })}
      </View>

      <ScrollView className="steps-page__scroll" scrollY enhanced showScrollbar={false}>
        <View className="steps-page__inner">
          <View className="steps-head">
            <Text className="steps-head__num">{data.total.toLocaleString('zh-CN')}</Text>
            <Text className="steps-head__unit">步</Text>
          </View>
          <Text className="steps-head__sub">{data.headSub}</Text>

          <StepsBarChart data={data} />

          <View className="steps-overview">
            <View className="steps-overview__head">
              <View className="steps-overview__badge">
                <View className="steps-overview__badge-dot" />
              </View>
              <Text className="steps-overview__title">{overviewLabel}概览</Text>
            </View>
            <View className="steps-overview__row">
              <View className="steps-overview__cell">
                <View className="steps-overview__val-wrap">
                  <Text className="steps-overview__val">{data.total.toLocaleString('zh-CN')}</Text>
                  <Text className="steps-overview__val-unit">步</Text>
                </View>
                <Text className="steps-overview__label">{overviewLabel}步数</Text>
              </View>
              <View className="steps-overview__cell">
                <View className="steps-overview__val-wrap">
                  <Text className="steps-overview__val">{distance}</Text>
                  <Text className="steps-overview__val-unit">公里</Text>
                </View>
                <Text className="steps-overview__label">{overviewLabel}距离</Text>
              </View>
            </View>
          </View>
        </View>
      </ScrollView>
    </View>
  )
}
