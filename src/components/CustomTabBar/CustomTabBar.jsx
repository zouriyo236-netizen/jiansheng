import { View, Text } from '@tarojs/components'
import { TabBarIcon } from '../TabBarIcon/TabBarIcon'
import './customTabBar.scss'

const BRAND_PINK = '#FF75B3'

const TAB_LIST = [
  { id: 0, name: '今日', icon: 'today', pagePath: '/pages/index/index' },
  { id: 1, name: '健身', icon: 'fitness', pagePath: '/pages/workout/index' },
  { id: 2, name: '日历', icon: 'calendar', pagePath: '/pages/calendar/index' },
]

export { TAB_LIST }

export default function CustomTabBar({ currentActiveTab = 0, onTabSwitch, className = '' }) {
  return (
    <View className={`custom-tab-bar ${className}`} catchMove>
      <View className="custom-tab-bar__pill" catchMove>
        {TAB_LIST.map((tab) => {
          const isActive = currentActiveTab === tab.id

          return (
            <View
              key={tab.id}
              className="custom-tab-bar__item"
              data-index={tab.id}
              catchMove
              onTap={(e) => {
                e?.stopPropagation?.()
                const raw = e?.currentTarget?.dataset?.index
                const index = Number(raw ?? tab.id)
                onTabSwitch?.(index, e)
              }}
            >
              <View className="custom-tab-bar__icon-wrap">
                <TabBarIcon variant={tab.icon} active={isActive} />
              </View>

              <Text
                className={`custom-tab-bar__text ${isActive ? 'custom-tab-bar__text--active' : ''}`}
                style={isActive ? { color: BRAND_PINK } : undefined}
              >
                {tab.name}
              </Text>
            </View>
          )
        })}
      </View>
    </View>
  )
}
