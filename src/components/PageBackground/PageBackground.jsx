import { View, Image } from '@tarojs/components'
import pageBgToday from '../../assets/common/page-bg-today.png'
import pageBgTab from '../../assets/common/page-bg-tab.png'
import './pageBackground.scss'

const BG_MAP = {
  today: pageBgToday,
  tab: pageBgTab,
}

export function PageBackground({ variant = 'tab', scrollable = false }) {
  const src = BG_MAP[variant] || pageBgTab

  return (
    <View
      className={`page-bg ${scrollable ? 'page-bg--scroll' : ''}`}
      aria-hidden="true"
    >
      <Image className="page-bg__img" src={src} mode="widthFix" />
    </View>
  )
}
