import { View } from '@tarojs/components'
import Taro, { useDidShow } from '@tarojs/taro'

/** @deprecated 已改为健身页内 CustomWorkoutSheet 浮层，此页仅作旧链接兜底 */
export default function CustomWorkoutPage() {
  useDidShow(() => {
    Taro.switchTab({ url: '/pages/workout/index' })
  })

  return <View />
}
