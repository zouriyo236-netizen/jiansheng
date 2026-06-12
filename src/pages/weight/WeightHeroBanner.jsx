import { View, Text } from '@tarojs/components'
import { GradientIcon } from '../../components/GradientIcon'
import './weightHeroBanner.scss'

export function WeightHeroBanner({ currentKg, onRecord }) {
  return (
    <View className="wh-hero">
      <View className="wh-hero__blob wh-hero__blob--a" />
      <View className="wh-hero__blob wh-hero__blob--b" />
      <View className="wh-hero__content">
        <View className="wh-hero__head">
          <GradientIcon variant="weight" size="md" />
          <View className="wh-hero__head-text">
            <Text className="wh-hero__title">今日体重</Text>
            <Text className="wh-hero__sub">滑动记录，保持元气节奏</Text>
          </View>
        </View>
        <Text className="wh-hero__value">{currentKg}</Text>
        <Text className="wh-hero__unit">公斤</Text>
        <View
          className="wh-hero__btn pressable"
          hoverClass="pressable--active"
          onClick={onRecord}
        >
          <Text className="wh-hero__btn-text">记录体重</Text>
        </View>
      </View>
    </View>
  )
}
