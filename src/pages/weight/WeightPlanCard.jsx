import { View, Text } from '@tarojs/components'
import { buildChartSeries, jinToKg } from '../../utils/weightCenter'
import './weightPlanCard.scss'

function Sparkline({ logs }) {
  const { points } = buildChartSeries(logs, 14)
  if (points.length < 2) {
    return (
      <View className="wpc-spark wpc-spark--empty">
        <View className="wpc-spark__line" />
      </View>
    )
  }

  const ys = points.map((p) => p.y)
  const min = Math.min(...ys)
  const max = Math.max(...ys)
  const span = Math.max(0.1, max - min)

  return (
    <View className="wpc-spark">
      {points.map((p, idx) => {
        const h = 8 + ((p.y - min) / span) * 28
        const active = idx === points.length - 1
        return (
          <View
            key={`${p.x}-${idx}`}
            className={`wpc-spark__bar ${active ? 'wpc-spark__bar--active' : ''}`}
            style={{ height: `${h}PX` }}
          />
        )
      })}
    </View>
  )
}

function BmiRangeBar({ bmi }) {
  const safeBmi = Number(bmi) || 17.7
  const pct = Math.max(8, Math.min(92, ((safeBmi - 15) / 15) * 100))
  return (
    <View className="wpc-bmi-bar">
      <View className="wpc-bmi-bar__track">
        <View className="wpc-bmi-bar__fill" style={{ width: `${pct}%` }} />
        <View className="wpc-bmi-bar__thumb" style={{ left: `${pct}%` }} />
      </View>
      <View className="wpc-bmi-bar__labels">
        <Text className="wpc-bmi-bar__label">偏瘦</Text>
        <Text className="wpc-bmi-bar__label">适中</Text>
        <Text className="wpc-bmi-bar__label">偏重</Text>
      </View>
    </View>
  )
}

export function WeightPlanCard({
  currentKg,
  targetKg,
  bmi,
  bmiLabel,
  planDay,
  gapKg,
  logs,
  onEditTarget,
}) {
  const gapDisplay =
    gapKg >= 0 ? `+${gapKg.toFixed(1)}公斤` : `${gapKg.toFixed(1)}公斤`

  return (
    <View className="wpc">
      <View className="wpc__head">
        <Text className="wpc__title">体重计划</Text>
        <Text className="wpc__day">计划第 {planDay} 天</Text>
      </View>

      <View className="wpc__gauge-row">
        <View className="wpc__side">
          <Text className="wpc__side-label">当前</Text>
          <Text className="wpc__side-val">{currentKg}</Text>
          <Text className="wpc__side-unit">公斤</Text>
        </View>

        <View className="wpc__bmi-ring">
          <Text className="wpc__bmi-tag">BMI</Text>
          <Text className="wpc__bmi-val">{bmi ?? '—'}</Text>
        </View>

        <View className="wpc__side wpc__side--right" onClick={onEditTarget}>
          <Text className="wpc__side-label">目标</Text>
          <Text className="wpc__side-val">{targetKg}</Text>
          <Text className="wpc__side-unit">公斤</Text>
        </View>
      </View>

      <BmiRangeBar bmi={bmi} />

      <Sparkline logs={logs} />

      <View className="wpc__stats">
        <View className="wpc__stat">
          <Text className="wpc__stat-label">胖瘦相当</Text>
          <Text className="wpc__stat-val">{bmiLabel || '适中'}</Text>
        </View>
        <View className="wpc__stat-divider" />
        <View className="wpc__stat">
          <Text className="wpc__stat-label">距目标还差</Text>
          <Text className="wpc__stat-val">{gapDisplay}</Text>
        </View>
      </View>
    </View>
  )
}

export function getPlanMetrics(logs, progress, health) {
  const currentKg = jinToKg(progress.currentJin)
  const targetKg = jinToKg(progress.targetJin)
  const gapKg = Math.round((targetKg - currentKg) * 10) / 10

  const sorted = (logs || []).slice().sort((a, b) => (a.time || 0) - (b.time || 0))
  let planDay = 1
  if (sorted.length) {
    const first = sorted[0].time || Date.now()
    planDay = Math.max(1, Math.floor((Date.now() - first) / 86400000) + 1)
  }

  return {
    currentKg: currentKg.toFixed(1),
    targetKg: targetKg.toFixed(1),
    bmi: health.bmi,
    bmiLabel: health.bmiLabel,
    planDay,
    gapKg,
  }
}
