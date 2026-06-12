import { getTodayWaterTotal, getWaterGoal, getTodayWaterLogs } from './waterStorage'
import { getWeightLogs, jinToKg } from './storage'
import { toDateKey } from './userState'

export const BRAND_PINK = '#FF75B3'
export const BRAND_PINK_SOFT = '#FFECF2'

export const METRIC_TYPES = {
  water: {
    key: 'water',
    label: '喝水',
    clayVariant: 'water',
    unit: '毫升',
    historyTitle: '喝水记录',
    chartUnit: '毫升',
  },
  fitness: {
    key: 'fitness',
    label: '健身',
    clayVariant: 'fitness',
    unit: '',
    historyTitle: '健身记录',
    chartUnit: '次',
  },
  weight: {
    key: 'weight',
    label: '体重',
    clayVariant: 'weight',
    unit: '公斤',
    historyTitle: '体重记录',
    chartUnit: '公斤',
  },
}

export function getCalendarMetrics(dateKey = toDateKey()) {
  const waterGoal = getWaterGoal()
  const waterTotal = getTodayWaterTotal(dateKey)
  const weightLogs = getWeightLogs()
  const latestWeight = weightLogs.length
    ? jinToKg(weightLogs[weightLogs.length - 1].weightJin)
    : 50.7

  return {
    water: {
      current: waterTotal || 300,
      target: waterGoal.dailyMl || 1500,
      display: `${(waterTotal || 300).toLocaleString('zh-CN')} / ${(waterGoal.dailyMl || 1500).toLocaleString('zh-CN')}毫升`,
    },
    fitness: {
      current: 1,
      target: 3,
      display: '1 / 3',
      highlight: true,
    },
    weight: {
      current: latestWeight,
      display: `${latestWeight.toFixed(1)}公斤`,
    },
  }
}

/** 生成折线图点位（近 30 天） */
export function buildChartSeries(type, year, month) {
  const points = []
  const daysInMonth = new Date(year, month, 0).getDate()

  for (let d = 1; d <= daysInMonth; d += 1) {
    const dateKey = `${year}-${String(month).padStart(2, '0')}-${String(d).padStart(2, '0')}`
    const seed = dateKey.split('-').reduce((s, p) => s + Number(p), 0)

    let value = 0
    if (type === 'water') {
      value = 200 + (seed % 8) * 80
    } else if (type === 'weight') {
      value = 49.5 + (seed % 10) * 0.2
    } else {
      value = (seed % 5) * 10
    }

    points.push({ day: d, dateKey, value })
  }

  return points
}

/** 历史记录列表 */
export function getHistoryRecords(type, year, month) {
  if (type === 'water') {
    const logs = getTodayWaterLogs()
    if (logs.length) {
      return logs.map((l) => ({
        id: l.id,
        time: l.timeLabel,
        value: `${l.amountMl} 毫升`,
        raw: l.amountMl,
      }))
    }
    return [
      { id: 'w1', time: '09:56', value: '200 毫升', raw: 200 },
      { id: 'w2', time: '12:30', value: '100 毫升', raw: 100 },
    ]
  }

  if (type === 'weight') {
    const logs = getWeightLogs().slice(-5).reverse()
    if (logs.length) {
      return logs.map((l) => {
        const d = new Date(l.time)
        const h = String(d.getHours()).padStart(2, '0')
        const min = String(d.getMinutes()).padStart(2, '0')
        return {
          id: l.id,
          time: `${h}:${min}`,
          value: `${jinToKg(l.weightJin).toFixed(1)} 公斤`,
          raw: jinToKg(l.weightJin),
        }
      })
    }
    return [
      { id: 'wt1', time: '09:56', value: '50.7 公斤', raw: 50.7 },
      { id: 'wt2', time: '08:12', value: '50.9 公斤', raw: 50.9 },
    ]
  }

  return [
    { id: 'f1', time: '18:30', value: '背部训练 30分钟', raw: 30 },
    { id: 'f2', time: '07:15', value: '晨间拉伸 15分钟', raw: 15 },
  ]
}

export function getCheckinState() {
  const logs = getTodayWaterLogs()
  const total = logs.reduce((s, l) => s + l.amountMl, 0)
  return {
    selectedMl: 200,
    todayCount: logs.length || 1,
    todayTotal: total || 150,
    logs,
  }
}
