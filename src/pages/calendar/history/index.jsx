import { View, Text, ScrollView } from '@tarojs/components'
import Taro, { useRouter } from '@tarojs/taro'
import { useCallback, useMemo, useState } from 'react'
import { ClayIcon } from '../../../components/ClayIcon'
import {
  BRAND_PINK,
  BRAND_PINK_SOFT,
  METRIC_TYPES,
  buildChartSeries,
  getHistoryRecords,
} from '../../../utils/calendarMetrics'
import './index.scss'

function LineChart({ points, width = 320, height = 160 }) {
  const pad = { top: 16, right: 12, bottom: 28, left: 12 }
  const chartW = width - pad.left - pad.right
  const chartH = height - pad.top - pad.bottom

  const values = points.map((p) => p.value)
  const minV = Math.min(...values) * 0.95
  const maxV = Math.max(...values) * 1.05
  const range = maxV - minV || 1

  const coords = points.map((p, i) => {
    const x = pad.left + (i / Math.max(1, points.length - 1)) * chartW
    const y = pad.top + chartH - ((p.value - minV) / range) * chartH
    return { x, y, ...p }
  })

  const linePath = coords.map((c, i) => `${i === 0 ? 'M' : 'L'} ${c.x} ${c.y}`).join(' ')
  const areaPath = `${linePath} L ${coords[coords.length - 1]?.x} ${pad.top + chartH} L ${coords[0]?.x} ${pad.top + chartH} Z`

  const yTicks = 4
  const gridLines = Array.from({ length: yTicks + 1 }, (_, i) => {
    const y = pad.top + (i / yTicks) * chartH
    return y
  })

  const xLabels = points.filter((_, i) => i % 5 === 0 || i === points.length - 1)

  return (
    <View className="cal-hist-chart">
      <svg width="100%" height={height} viewBox={`0 0 ${width} ${height}`}>
        <defs>
          <linearGradient id="chartAreaGrad" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor={BRAND_PINK} stopOpacity="0.25" />
            <stop offset="100%" stopColor={BRAND_PINK_SOFT} stopOpacity="0.05" />
          </linearGradient>
        </defs>

        {gridLines.map((y) => (
          <line
            key={y}
            x1={pad.left}
            y1={y}
            x2={width - pad.right}
            y2={y}
            stroke="#E0E0E0"
            strokeWidth="1"
          />
        ))}

        <path d={areaPath} fill="url(#chartAreaGrad)" />
        <path
          d={linePath}
          fill="none"
          stroke={BRAND_PINK}
          strokeWidth="2.5"
          strokeLinecap="round"
          strokeLinejoin="round"
        />

        {coords.map((c) => (
          <circle key={c.day} cx={c.x} cy={c.y} r="4" fill={BRAND_PINK} />
        ))}

        {xLabels.map((p) => {
          const idx = points.indexOf(p)
          const x = pad.left + (idx / Math.max(1, points.length - 1)) * chartW
          return (
            <text
              key={p.day}
              x={x}
              y={height - 8}
              textAnchor="middle"
              fill="#E0E0E0"
              fontSize="11"
            >
              {p.day}
            </text>
          )
        })}
      </svg>
    </View>
  )
}

export default function CalendarHistoryPage() {
  const router = useRouter()
  const type = router.params?.type || 'weight'
  const spec = METRIC_TYPES[type] || METRIC_TYPES.weight

  const now = useMemo(() => new Date(), [])
  const [year] = useState(now.getFullYear())
  const [month] = useState(now.getMonth() + 1)

  const chartPoints = useMemo(
    () => buildChartSeries(type, year, month),
    [type, year, month]
  )
  const records = useMemo(
    () => getHistoryRecords(type, year, month),
    [type, year, month]
  )

  const title = `${year}年${month}月`

  const handleBack = useCallback(() => {
    Taro.navigateBack()
  }, [])

  const handleDelete = useCallback((id) => {
    Taro.showModal({
      title: '删除记录',
      content: '确定删除这条记录吗？',
      confirmColor: BRAND_PINK,
      success: (res) => {
        if (res.confirm) {
          Taro.showToast({ title: '已删除', icon: 'none' })
        }
      },
    })
  }, [])

  return (
    <View className="cal-hist-page">
      <View className="cal-hist-page__header">
        <View
          className="cal-hist-page__back pressable"
          hoverClass="pressable--active"
          onClick={handleBack}
        >
          <ClayIcon variant="back" size="sm" />
        </View>
        <Text className="cal-hist-page__title">{title}</Text>
        <View className="cal-hist-page__more pressable" hoverClass="pressable--active">
          <Text className="cal-hist-page__more-icon">⋯</Text>
        </View>
      </View>

      <ScrollView className="cal-hist-page__scroll" scrollY enhanced showScrollbar={false}>
        <View className="cal-hist-page__inner">
          <View className="cal-hist-card">
            <Text className="cal-hist-card__label">{spec.historyTitle}</Text>
            <LineChart points={chartPoints} />
          </View>

          <View className="cal-hist-card cal-hist-card--list">
            {records.map((rec, i) => (
              <View key={rec.id}>
                {i > 0 ? <View className="cal-hist-list__divider" /> : null}
                <View className="cal-hist-list__row">
                  <Text className="cal-hist-list__time">{rec.time}</Text>
                  <Text className="cal-hist-list__value">{rec.value}</Text>
                  <View
                    className="cal-hist-list__del pressable"
                    hoverClass="pressable--active"
                    onClick={() => handleDelete(rec.id)}
                  >
                    <Text className="cal-hist-list__del-icon">✕</Text>
                  </View>
                </View>
              </View>
            ))}
          </View>
        </View>
      </ScrollView>
    </View>
  )
}
