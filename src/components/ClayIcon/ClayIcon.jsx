import { View, Text } from '@tarojs/components'
import './clayIcon.scss'

const GRADIENTS = {
  back: 'linear-gradient(145deg, #FFD4E8 0%, #FF75B3 55%, #FF4A8B 100%)',
  gear: 'linear-gradient(145deg, #FFE0EE 0%, #FF8CB8 50%, #FF75B3 100%)',
  run: 'linear-gradient(145deg, #FFB6D8 0%, #FF75B3 50%, #FF4A8B 100%)',
  train: 'linear-gradient(145deg, #FFD4A8 0%, #FF9500 50%, #FF6B00 100%)',
  fire: 'linear-gradient(145deg, #FFB6D8 0%, #FF4A8B 50%, #FF2060 100%)',
  water: 'linear-gradient(145deg, #FFB6D8 0%, #FF75B3 50%, #FF8CB8 100%)',
  fitness: 'linear-gradient(145deg, #FF8CB8 0%, #FF75B3 50%, #FF4A8B 100%)',
  weight: 'linear-gradient(145deg, #FFC4DC 0%, #FF75B3 50%, #FFB6D8 100%)',
  default: 'linear-gradient(145deg, #FFD4E8 0%, #FF75B3 55%, #FF4A8B 100%)',
}

function InnerGlyph({ variant }) {
  if (variant === 'back') {
    return <Text className="clay-icon__glyph clay-icon__glyph--back">‹</Text>
  }
  if (variant === 'gear') {
    return <Text className="clay-icon__glyph clay-icon__glyph--gear">⚙</Text>
  }
  if (variant === 'run') {
    return (
      <View className="clay-icon__shape clay-icon__shape--run">
        <View className="clay-icon__run-body" />
      </View>
    )
  }
  if (variant === 'train') {
    return (
      <View className="clay-icon__shape clay-icon__shape--train">
        <View className="clay-icon__train-bar" />
        <View className="clay-icon__train-bar clay-icon__train-bar--r" />
      </View>
    )
  }
  if (variant === 'fire') {
    return (
      <View className="clay-icon__shape clay-icon__shape--fire">
        <View className="clay-icon__flame" />
      </View>
    )
  }
  if (variant === 'water') {
    return (
      <View
        className="clay-icon__drop"
        style={{ width: '10PX', height: '14PX' }}
      />
    )
  }
  if (variant === 'fitness') {
    return (
      <View className="clay-icon__shape clay-icon__shape--train">
        <View className="clay-icon__train-bar" />
        <View className="clay-icon__train-bar clay-icon__train-bar--r" />
      </View>
    )
  }
  if (variant === 'weight') {
    return (
      <View
        className="clay-icon__core"
        style={{ width: '12PX', height: '12PX', borderRadius: '3PX' }}
      />
    )
  }
  return <View className="clay-icon__shape clay-icon__shape--dot" />
}

const SIZE_MAP = {
  sm: 36,
  md: 44,
  lg: 52,
}

export function ClayIcon({ variant = 'default', size = 'md', className = '' }) {
  const box = SIZE_MAP[size] || SIZE_MAP.md
  const gradient = GRADIENTS[variant] || GRADIENTS.default

  return (
    <View
      className={`clay-icon ${className}`}
      style={{
        width: `${box}PX`,
        height: `${box}PX`,
        background: gradient,
      }}
    >
      <View className="clay-icon__highlight" />
      <InnerGlyph variant={variant} />
      <View className="clay-icon__shadow" />
    </View>
  )
}
