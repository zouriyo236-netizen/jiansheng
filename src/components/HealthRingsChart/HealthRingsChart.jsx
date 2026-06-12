import { View, Text } from '@tarojs/components'
import './healthRingsChart.scss'

const SIZE = 220
const CX = 110
const CY = 110

const RINGS = [
  { r: 90, track: '#FFECF2', color: '#FF4B7E', arc: 565.48, icon: '🔥' },
  { r: 66, track: '#FFF0E6', color: '#FF8C00', arc: 414.69, icon: '🏃' },
  { r: 42, track: '#E6F7FF', color: '#56CCF2', arc: 263.89, icon: '🧍' },
]

function RingLayer({ spec, progress }) {
  const safe = Math.min(1, Math.max(0, Number(progress) || 0))
  const offset = spec.arc * (1 - safe)
  const iconTop = CY - spec.r - 10

  return (
    <View className="hr-ring-layer">
      <svg
        className="hr-ring-layer__svg"
        width={`${SIZE}PX`}
        height={`${SIZE}PX`}
        viewBox={`0 0 ${SIZE} ${SIZE}`}
      >
        <circle
          cx={CX}
          cy={CY}
          r={spec.r}
          fill="none"
          stroke={spec.track}
          strokeWidth={18}
        />
        <circle
          cx={CX}
          cy={CY}
          r={spec.r}
          fill="none"
          stroke={spec.color}
          strokeWidth={18}
          strokeLinecap="round"
          strokeDasharray={spec.arc}
          strokeDashoffset={offset}
          transform={`rotate(-90 ${CX} ${CY})`}
        />
      </svg>
      {safe > 0.02 ? (
        <View
          className="hr-ring-layer__icon"
          style={{
            top: `${iconTop}PX`,
            left: `${CX - 10}PX`,
            background: spec.color,
          }}
        >
          <Text className="hr-ring-layer__icon-text">{spec.icon}</Text>
        </View>
      ) : null}
    </View>
  )
}

export function HealthRingsChart({ ring1 = 0, ring2 = 0, ring3 = 0 }) {
  const progresses = [ring1, ring2, ring3]

  return (
    <View className="hr-rings-chart">
      {RINGS.map((spec, i) => (
        <RingLayer key={spec.r} spec={spec} progress={progresses[i]} />
      ))}
    </View>
  )
}

export function MiniHealthRings({ ring1 = 0, ring2 = 0, ring3 = 0 }) {
  const p1 = Math.min(1, Math.max(0, Number(ring1) || 0))
  const p2 = Math.min(1, Math.max(0, Number(ring2) || 0))
  const p3 = Math.min(1, Math.max(0, Number(ring3) || 0))

  return (
    <View className="hr-rings-chart hr-rings-chart--mini">
      <svg width="32PX" height="32PX" viewBox="0 0 32 32">
        <circle cx={16} cy={16} r={13} fill="none" stroke="#FFECF2" strokeWidth={4} />
        <circle cx={16} cy={16} r={9} fill="none" stroke="#FFF0E6" strokeWidth={4} />
        <circle cx={16} cy={16} r={5} fill="none" stroke="#E6F7FF" strokeWidth={4} />
        <circle
          cx={16}
          cy={16}
          r={13}
          fill="none"
          stroke="#FF4B7E"
          strokeWidth={4}
          strokeLinecap="round"
          strokeDasharray="81.68"
          strokeDashoffset={81.68 * (1 - p1)}
          transform="rotate(-90 16 16)"
        />
        <circle
          cx={16}
          cy={16}
          r={9}
          fill="none"
          stroke="#FF8C00"
          strokeWidth={4}
          strokeLinecap="round"
          strokeDasharray="56.55"
          strokeDashoffset={56.55 * (1 - p2)}
          transform="rotate(-90 16 16)"
        />
        <circle
          cx={16}
          cy={16}
          r={5}
          fill="none"
          stroke="#56CCF2"
          strokeWidth={4}
          strokeLinecap="round"
          strokeDasharray="31.42"
          strokeDashoffset={31.42 * (1 - p3)}
          transform="rotate(-90 16 16)"
        />
      </svg>
    </View>
  )
}
