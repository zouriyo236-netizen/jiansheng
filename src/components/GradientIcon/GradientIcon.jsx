import { View } from '@tarojs/components'
import './gradientIcon.scss'

/** 高饱和渐变色板 */
export const GRADIENT_PALETTE = {
  goal: 'linear-gradient(135deg, #FF4500 0%, #FF0055 100%)',
  calorie: 'linear-gradient(135deg, #FF8C00 0%, #FF4500 100%)',
  fitness: 'linear-gradient(135deg, #7B00FF 0%, #00F0FF 100%)',
  repeat: 'linear-gradient(135deg, #00F5A0 0%, #00D9F6 100%)',
  notify: 'linear-gradient(135deg, #FF00CC 0%, #333399 100%)',
  custom: 'linear-gradient(135deg, #FF007F 0%, #FF75B3 100%)',
  weight: 'linear-gradient(135deg, #00F5A0 0%, #00D9F6 100%)',
}

const SIZE_MAP = {
  sm: { box: 32, radius: 10 },
  md: { box: 48, radius: 12 },
  lg: { box: 56, radius: 14 },
}

function InnerShape({ variant, size }) {
  const scale = size === 'sm' ? 1 : size === 'md' ? 1.25 : 1.4

  if (variant === 'repeat') {
    return (
      <View
        className="grad-icon__ring"
        style={{
          width: `${12 * scale}PX`,
          height: `${12 * scale}PX`,
        }}
      />
    )
  }

  if (variant === 'notify') {
    return (
      <View
        className="grad-icon__bell"
        style={{
          width: `${8 * scale}PX`,
          height: `${12 * scale}PX`,
        }}
      />
    )
  }

  if (variant === 'goal') {
    return (
      <View
        className="grad-icon__dot"
        style={{
          width: `${10 * scale}PX`,
          height: `${10 * scale}PX`,
        }}
      />
    )
  }

  if (variant === 'calorie') {
    return (
      <View
        className="grad-icon__bar"
        style={{
          width: `${12 * scale}PX`,
          height: `${8 * scale}PX`,
        }}
      />
    )
  }

  if (variant === 'custom' || variant === 'weight') {
    return (
      <View
        className="grad-icon__core"
        style={{
          width: `${10 * scale}PX`,
          height: `${10 * scale}PX`,
          borderRadius: `${2 * scale}PX`,
        }}
      />
    )
  }

  return (
    <View
      className="grad-icon__core"
      style={{
        width: `${12 * scale}PX`,
        height: `${12 * scale}PX`,
        borderRadius: `${3 * scale}PX`,
      }}
    />
  )
}

export function GradientIcon({ variant = 'fitness', size = 'sm', className = '' }) {
  const spec = SIZE_MAP[size] || SIZE_MAP.sm
  const gradient = GRADIENT_PALETTE[variant] || GRADIENT_PALETTE.fitness

  return (
    <View
      className={`grad-icon ${className}`}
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

/** 运动动作 → 渐变图标类型 */
export function getActionGradientVariant(action) {
  if (action?.iconVariant) return action.iconVariant
  if (action?.custom) return 'custom'
  const map = {
    home: 'fitness',
    gear: 'fitness',
    recent: 'fitness',
    stretch: 'repeat',
    yoga: 'repeat',
    office: 'repeat',
  }
  return map[action?.category] || 'fitness'
}
