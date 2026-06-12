import { View, Text } from '@tarojs/components'
import './selectDelete.scss'

export function SelectDeleteBottomBar({ visible, count = 0, onDelete, label = '删除' }) {
  if (!visible || count <= 0) return null

  return (
    <View className="sd-bottom-bar">
      <View
        className="sd-bottom-bar__btn pressable"
        hoverClass="pressable--active"
        onClick={onDelete}
      >
        <Text className="sd-bottom-bar__btn-text">
          {label} ({count})
        </Text>
      </View>
    </View>
  )
}
