import { View, Text, ScrollView } from '@tarojs/components'
import Taro, { useDidShow } from '@tarojs/taro'
import { useCallback, useMemo, useState } from 'react'
import { getWeightLogs, normalizeWeightLog } from '../../utils/storage'
import { toDateKey } from '../../utils/userState'
import './index.scss'

const WEEKDAYS = ['一', '二', '三', '四', '五', '六', '日']

function getRecentMonths() {
  const now = new Date()
  return [0, 1, 2].map((offset) => {
    const d = new Date(now.getFullYear(), now.getMonth() - offset, 1)
    return {
      year: d.getFullYear(),
      month: d.getMonth(),
      label: `${d.getFullYear()}年${d.getMonth() + 1}月`,
    }
  })
}

function buildCalendarCells(year, month) {
  const first = new Date(year, month, 1)
  const monthDays = new Date(year, month + 1, 0).getDate()
  const weekOffset = (first.getDay() + 6) % 7
  const cells = []
  for (let i = 0; i < weekOffset; i += 1) cells.push({ empty: true, key: `p-${i}` })
  for (let day = 1; day <= monthDays; day += 1) {
    const d = new Date(year, month, day)
    cells.push({
      empty: false,
      day,
      dateKey: toDateKey(d),
      key: toDateKey(d),
    })
  }
  return cells
}

function toFixed2(num) {
  return (Math.round(Number(num || 0) * 100) / 100).toFixed(2)
}

export default function WeightCalendarPage() {
  const months = useMemo(() => getRecentMonths(), [])
  const [selectedMonthIdx, setSelectedMonthIdx] = useState(0)
  const [logs, setLogs] = useState([])

  const refresh = useCallback(() => {
    const list = getWeightLogs().map(normalizeWeightLog).sort((a, b) => a.time - b.time)
    setLogs(list)
  }, [])

  useDidShow(() => {
    refresh()
  })

  const selectedMonth = months[selectedMonthIdx] || months[0]
  const cells = useMemo(
    () => buildCalendarCells(selectedMonth.year, selectedMonth.month),
    [selectedMonth]
  )

  const dayMap = useMemo(() => {
    const map = {}
    logs.forEach((l) => {
      const prev = map[l.dateKey]
      if (!prev || l.time > prev.time) map[l.dateKey] = l
    })
    return map
  }, [logs])

  const monthRecords = useMemo(() => {
    return logs.filter((l) => {
      const d = new Date(l.time)
      return d.getFullYear() === selectedMonth.year && d.getMonth() === selectedMonth.month
    })
  }, [logs, selectedMonth])

  const monthLatestByDay = useMemo(() => {
    const map = {}
    monthRecords.forEach((r) => {
      const prev = map[r.dateKey]
      if (!prev || r.time > prev.time) map[r.dateKey] = r
    })
    return Object.values(map).sort((a, b) => a.time - b.time)
  }, [monthRecords])

  const stats = useMemo(() => {
    const checkedDays = monthLatestByDay.length
    const first = monthLatestByDay[0]?.weightJin ?? null
    const last = monthLatestByDay[monthLatestByDay.length - 1]?.weightJin ?? null
    const deltaJin = first != null && last != null ? last - first : 0
    const deltaKg = deltaJin / 2
    const minJin = monthLatestByDay.length ? Math.min(...monthLatestByDay.map((r) => r.weightJin)) : null
    const maxJin = monthLatestByDay.length ? Math.max(...monthLatestByDay.map((r) => r.weightJin)) : null
    return { checkedDays, deltaKg, minJin, maxJin }
  }, [monthLatestByDay])

  const openMonthSelect = useCallback(async () => {
    const res = await Taro.showActionSheet({ itemList: months.map((m) => m.label) })
    setSelectedMonthIdx(res.tapIndex)
  }, [months])

  return (
    <View className="weight-calendar-page">
      <ScrollView className="weight-calendar-page__scroll" scrollY enhanced showScrollbar={false}>
        <View className="weight-calendar-page__inner">
          <View className="wc-month-picker pressable" hoverClass="pressable--active" onClick={openMonthSelect}>
            <Text className="wc-month-picker__text">{selectedMonth.label} ▾</Text>
          </View>

          <View className="wc-grid-wrap">
            <View className="wc-week-row">
              {WEEKDAYS.map((w) => (
                <Text key={w} className="wc-week-row__item">
                  {w}
                </Text>
              ))}
            </View>

            <View className="wc-grid">
              {cells.map((cell) => {
                if (cell.empty) return <View key={cell.key} className="wc-cell wc-cell--empty" />
                const record = dayMap[cell.dateKey]
                const prev = monthLatestByDay.find((d) => d.time < (record?.time || 0))
                const diffJin = record && prev ? record.weightJin - prev.weightJin : null
                const diffKg = diffJin != null ? diffJin / 2 : null
                const up = diffKg != null && diffKg > 0
                const down = diffKg != null && diffKg < 0
                return (
                  <View key={cell.key} className={`wc-cell ${record ? 'wc-cell--filled' : ''}`}>
                    <Text className="wc-cell__day">{cell.day}</Text>
                    {record ? (
                      <>
                        <Text className="wc-cell__weight num-font">{toFixed2(record.weightJin / 2)}</Text>
                        {diffKg != null ? (
                          <Text className={`wc-cell__delta ${up ? 'wc-cell__delta--up' : ''} ${down ? 'wc-cell__delta--down' : ''}`}>
                            {up ? '↑' : '↓'} {diffKg > 0 ? '+' : ''}
                            {toFixed2(diffKg)}
                          </Text>
                        ) : null}
                      </>
                    ) : null}
                  </View>
                )
              })}
            </View>
          </View>

          <View className="wc-stats-grid">
            <View className="wc-stat-card wc-stat-card--a">
              <Text className="wc-stat-card__label">打卡天数</Text>
              <Text className="wc-stat-card__value num-font">{stats.checkedDays} 天</Text>
            </View>
            <View className="wc-stat-card wc-stat-card--b">
              <Text className="wc-stat-card__label">体重变化</Text>
              <Text className={`wc-stat-card__value num-font ${stats.deltaKg <= 0 ? 'wc-stat-card__value--down' : 'wc-stat-card__value--up'}`}>
                {stats.deltaKg > 0 ? '+' : ''}
                {toFixed2(stats.deltaKg)} kg
              </Text>
            </View>
            <View className="wc-stat-card wc-stat-card--c">
              <Text className="wc-stat-card__label">本月最小体重</Text>
              <Text className="wc-stat-card__value num-font">
                {stats.minJin != null ? `${toFixed2(stats.minJin / 2)} kg` : ''}
              </Text>
            </View>
            <View className="wc-stat-card wc-stat-card--d">
              <Text className="wc-stat-card__label">本月最大体重</Text>
              <Text className="wc-stat-card__value num-font">
                {stats.maxJin != null ? `${toFixed2(stats.maxJin / 2)} kg` : ''}
              </Text>
            </View>
          </View>
        </View>
      </ScrollView>
    </View>
  )
}
