import { View } from '@tarojs/components'
import './drinkClayIcon.scss'

const SIZE_MAP = {
  lg: 64,
  md: 56,
  sm: 48,
}

function WaterBottle() {
  return (
    <View className="drink-clay__water-bottle">
      <View className="drink-clay__water-cap" />
    </View>
  )
}

function CoffeeCup() {
  return (
    <View className="drink-clay__coffee-cup">
      <View className="drink-clay__coffee-handle" />
    </View>
  )
}

function TeaCup() {
  return (
    <View className="drink-clay__tea-cup">
      <View className="drink-clay__tea-leaf" />
    </View>
  )
}

function MilkTeaCup() {
  return (
    <View className="drink-clay__milktea-cup">
      <View className="drink-clay__milktea-pearl" />
      <View className="drink-clay__milktea-pearl drink-clay__milktea-pearl--r" />
      <View className="drink-clay__milktea-straw" />
    </View>
  )
}

function MilkGlass() {
  return (
    <View className="drink-clay__milk-glass">
      <View className="drink-clay__milk-wave" />
    </View>
  )
}

function LatteCup() {
  return (
    <View className="drink-clay__latte-cup">
      <View className="drink-clay__latte-foam" />
      <View className="drink-clay__coffee-handle" />
    </View>
  )
}

const INNER_MAP = {
  water: WaterBottle,
  coffee: CoffeeCup,
  tea: TeaCup,
  milk_tea: MilkTeaCup,
  milktea: MilkTeaCup,
  milk: MilkGlass,
  latte: LatteCup,
}

export function DrinkClayIcon({ type = 'water', size = 'lg' }) {
  const px = SIZE_MAP[size] || SIZE_MAP.lg
  const Inner = INNER_MAP[type] || INNER_MAP.water

  return (
    <View
      className={`drink-clay drink-clay--${type === 'milktea' ? 'milk_tea' : type} drink-clay--${size}`}
      style={{ width: `${px}PX`, height: `${px}PX` }}
    >
      <Inner />
    </View>
  )
}

export function resolveClayDrinkType(name = '') {
  const n = String(name)
  if (/奶茶|奶昔/.test(n)) return 'milk_tea'
  if (/拿铁|latte/i.test(n)) return 'latte'
  if (/^牛奶|纯牛奶|鲜奶/.test(n)) return 'milk'
  if (/咖啡|美式|摩卡|浓缩|冷萃|挂耳|澳白|卡布/.test(n)) return 'coffee'
  if (/茶|乌龙|龙井|普洱|铁观音|茉莉花|菊花|大红袍|四季春|金骏眉|碧螺春/.test(n)) return 'tea'
  if (n === '水' || /水|苏打|气泡|电解/.test(n)) return 'water'
  return 'water'
}
