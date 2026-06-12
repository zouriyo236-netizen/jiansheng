import { View } from '@tarojs/components'
import './waterDrinkIcon.scss'

/** 高饱和软陶渐变 — 每种饮品一眼可辨 */
const GRADIENTS = {
  water: 'linear-gradient(135deg, #56CCF2 0%, #2F80ED 100%)',
  tea: 'linear-gradient(135deg, #A8E063 0%, #56AB2F 100%)',
  coffee: 'linear-gradient(135deg, #FF8C00 0%, #8B4513 100%)',
  milk: 'linear-gradient(135deg, #FFFFFF 0%, #E8F4FF 100%)',
  milktea: 'linear-gradient(135deg, #FF6BA8 0%, #FFC4DC 100%)',
  juice: 'linear-gradient(135deg, #FF6B35 0%, #FF4500 100%)',
  soda: 'linear-gradient(135deg, #FF75B3 0%, #FFB6D8 100%)',
  default: 'linear-gradient(135deg, #FF75B3 0%, #FFB6D8 100%)',
}

function InnerShape({ variant, size }) {
  const s = size === 'lg' ? 1.4 : size === 'md' ? 1.15 : 1

  if (variant === 'water') {
    return (
      <View
        className="wdi__drop"
        style={{ width: `${8 * s}PX`, height: `${12 * s}PX` }}
      />
    )
  }
  if (variant === 'tea') {
    return (
      <View
        className="wdi__leaf"
        style={{ width: `${12 * s}PX`, height: `${8 * s}PX` }}
      />
    )
  }
  if (variant === 'coffee') {
    return (
      <View
        className="wdi__cup"
        style={{ width: `${10 * s}PX`, height: `${10 * s}PX` }}
      />
    )
  }
  if (variant === 'milk') {
    return (
      <View className="wdi__bottle" style={{ width: `${8 * s}PX`, height: `${12 * s}PX` }}>
        <View className="wdi__bottle-cap" />
        <View className="wdi__bottle-line" />
      </View>
    )
  }
  if (variant === 'juice') {
    return (
      <View
        className="wdi__orange"
        style={{ width: `${11 * s}PX`, height: `${11 * s}PX` }}
      />
    )
  }
  if (variant === 'milktea') {
    return (
      <View
        className="wdi__bubble"
        style={{ width: `${10 * s}PX`, height: `${12 * s}PX` }}
      />
    )
  }
  return (
    <View
      className="wdi__core"
      style={{ width: `${10 * s}PX`, height: `${10 * s}PX` }}
    />
  )
}

const SIZE_MAP = {
  sm: { box: 32, radius: 10 },
  md: { box: 44, radius: 14 },
  lg: { box: 52, radius: 16 },
}

export function WaterDrinkIcon({ variant = 'water', size = 'sm', className = '' }) {
  const spec = SIZE_MAP[size] || SIZE_MAP.sm
  const gradient = GRADIENTS[variant] || GRADIENTS.default
  const isMilk = variant === 'milk'

  return (
    <View
      className={`wdi ${isMilk ? 'wdi--milk' : ''} ${className}`}
      style={{
        width: `${spec.box}PX`,
        height: `${spec.box}PX`,
        borderRadius: `${spec.radius}PX`,
        background: gradient,
      }}
    >
      <InnerShape variant={variant} size={size} />
    </View>
  )
}
