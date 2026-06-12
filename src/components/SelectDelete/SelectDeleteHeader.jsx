import { View, Text } from '@tarojs/components'
import './selectDelete.scss'

export function SelectDeleteHeader({
  title,
  editMode = false,
  selectedTitle,
  onEnterEdit,
  onCancelEdit,
  deleteLabel = '🗑️',
}) {
  return (
    <View className="sd-header">
      <Text className="sd-header__title">
        {editMode ? selectedTitle || '已选择 (0)' : title}
      </Text>
      <View
        className="sd-header__action pressable"
        hoverClass="pressable--active"
        onClick={editMode ? onCancelEdit : onEnterEdit}
      >
        <Text className={`sd-header__action-text ${editMode ? 'sd-header__action-text--cancel' : ''}`}>
          {editMode ? '取消' : deleteLabel}
        </Text>
      </View>
    </View>
  )
}
