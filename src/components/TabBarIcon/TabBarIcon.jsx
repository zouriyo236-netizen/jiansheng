import { View } from '@tarojs/components'
import './tabBarIcon.scss'

/** 微信小程序自定义底栏不支持 SVG，使用纯 CSS 绘制图标 */
export function TabBarIcon({ variant = 'today', active = false }) {
  return (
    <View
      className={`tab-icon ${active ? 'tab-icon--active' : ''} ${
        variant === 'today' ? 'tab-icon--today' : ''
      }`}
    >
      <View className={`tab-icon__shape tab-icon__shape--${variant}`}>
        {variant === 'today' && (
          <>
            <View className="tab-icon__sun-core" />
            <View className="tab-icon__sun-ray tab-icon__sun-ray--0" />
            <View className="tab-icon__sun-ray tab-icon__sun-ray--1" />
            <View className="tab-icon__sun-ray tab-icon__sun-ray--2" />
            <View className="tab-icon__sun-ray tab-icon__sun-ray--3" />
          </>
        )}
        {variant === 'fitness' && (
          <>
            <View className="tab-icon__db tab-icon__db--l" />
            <View className="tab-icon__db tab-icon__db--r" />
            <View className="tab-icon__db-bar" />
          </>
        )}
        {variant === 'calendar' && (
          <>
            <View className="tab-icon__cal-body" />
            <View className="tab-icon__cal-hook tab-icon__cal-hook--l" />
            <View className="tab-icon__cal-hook tab-icon__cal-hook--r" />
            <View className="tab-icon__cal-head" />
            <View className="tab-icon__cal-dot tab-icon__cal-dot--1" />
            <View className="tab-icon__cal-dot tab-icon__cal-dot--2" />
            <View className="tab-icon__cal-dot tab-icon__cal-dot--3" />
          </>
        )}
      </View>
    </View>
  )
}
