import { View } from '@tarojs/components'
import { CLAY_GRADIENTS } from '../../utils/uiProtocol'
import './clayBubbleIcon.scss'

const SIZE_MAP = {
  sm: { box: 32, radius: 10, inner: 0.85 },
  md: { box: 44, radius: 14, inner: 1 },
  lg: { box: 52, radius: 16, inner: 1.15 },
}

function InnerShape({ variant, scale }) {
  if (variant === 'water') {
    return (
      <View
        className="clay-bubble__drop"
        style={{ width: `${8 * scale}PX`, height: `${12 * scale}PX` }}
      />
    )
  }
  if (variant === 'weight') {
    return (
      <View
        className="clay-bubble__square"
        style={{ width: `${12 * scale}PX`, height: `${12 * scale}PX` }}
      />
    )
  }
  if (variant === 'energy') {
    return (
      <View
        className="clay-bubble__diamond"
        style={{ width: `${10 * scale}PX`, height: `${10 * scale}PX` }}
      />
    )
  }
  if (variant === 'fitness') {
    return (
      <View className="clay-bubble__bars">
        <View className="clay-bubble__bar" style={{ width: `${14 * scale}PX` }} />
        <View className="clay-bubble__bar clay-bubble__bar--v" style={{ width: `${14 * scale}PX` }} />
      </View>
    )
  }
  return (
    <View
      className="clay-bubble__dot"
      style={{ width: `${10 * scale}PX`, height: `${10 * scale}PX` }}
    />
  )
}

export function ClayBubbleIcon({ variant = 'water', size = 'sm', className = '' }) {
  const spec = SIZE_MAP[size] || SIZE_MAP.sm
  const gradient = CLAY_GRADIENTS[variant] || CLAY_GRADIENTS.water

  return (
    <View
      className={`clay-bubble ${className}`}
      style={{
        width: `${spec.box}PX`,
        height: `${spec.box}PX`,
        borderRadius: `${spec.radius}PX`,
        background: gradient,
      }}
    >
      <View className="clay-bubble__shine" />
      <InnerShape variant={variant} scale={spec.inner} />
      <View className="clay-bubble__depth" />
    </View>
  )
}
