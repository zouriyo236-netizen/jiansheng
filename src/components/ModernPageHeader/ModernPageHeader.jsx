import { View, Text } from '@tarojs/components'
import './modernPageHeader.scss'

function getGreeting() {
  const h = new Date().getHours()
  if (h < 12) return 'Good Morning'
  if (h < 18) return 'Good Afternoon'
  return 'Good Evening'
}

function SettingsGear({ onClick }) {
  return (
    <View className="mph-gear pressable" hoverClass="pressable--active" onClick={onClick}>
      <View className="mph-gear__core" />
      <View className="mph-gear__tooth mph-gear__tooth--t" />
      <View className="mph-gear__tooth mph-gear__tooth--r" />
      <View className="mph-gear__tooth mph-gear__tooth--b" />
      <View className="mph-gear__tooth mph-gear__tooth--l" />
    </View>
  )
}

export function ModernPageHeader({ userName = '元气用户', onSettings }) {
  return (
    <View className="mph">
      <View className="mph__text">
        <Text className="mph__greet">{getGreeting()},</Text>
        <Text className="mph__name">{userName}</Text>
      </View>
      <SettingsGear onClick={onSettings} />
    </View>
  )
}
