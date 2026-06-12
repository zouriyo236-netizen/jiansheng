import { View, Image } from '@tarojs/components'
import avatarPenguin from '../../assets/onboarding/avatar-penguin.png'
import './waterAstronautPenguin.scss'

export function WaterAstronautPenguin() {
  return (
    <View className="water-penguin">
      <View className="water-penguin__wave" />
      <View className="water-penguin__ripple water-penguin__ripple--1" />
      <View className="water-penguin__ripple water-penguin__ripple--2" />
      <Image
        className="water-penguin__img"
        src={avatarPenguin}
        mode="aspectFit"
      />
      <View className="water-penguin__helmet-glow" />
    </View>
  )
}
