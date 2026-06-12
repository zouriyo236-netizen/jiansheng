import { View, Text } from '@tarojs/components'
import './waterDateSwitcher.scss'

export function WaterDateSwitcher({
  label = '今日',
  canGoNext = false,
  onPrev,
  onNext,
  onOpenCalendar,
}) {
  return (
    <View className="water-date-switcher">
      <View
        className="water-date-switcher__arrow pressable"
        hoverClass="pressable--active"
        onClick={onPrev}
      >
        <Text className="water-date-switcher__arrow-icon">‹</Text>
      </View>

      <View
        className="water-date-switcher__center pressable"
        hoverClass="pressable--active"
        onClick={onOpenCalendar}
      >
        <Text className="water-date-switcher__label">{label}</Text>
        <Text className="water-date-switcher__caret">▾</Text>
      </View>

      <View
        className={`water-date-switcher__arrow ${
          canGoNext ? 'pressable' : 'water-date-switcher__arrow--disabled'
        }`}
        hoverClass={canGoNext ? 'pressable--active' : ''}
        onClick={canGoNext ? onNext : undefined}
      >
        <Text
          className={`water-date-switcher__arrow-icon ${
            canGoNext ? '' : 'water-date-switcher__arrow-icon--disabled'
          }`}
        >
          ›
        </Text>
      </View>
    </View>
  )
}
