import Taro, { useLaunch } from '@tarojs/taro'
import { bootstrapUserBodyData } from './utils/storage'
import { forceHideNativeTabBar } from './utils/tabBar'
import './app.scss'

function App({ children }) {
  useLaunch(() => {
    bootstrapUserBodyData()
    // 全局启动时强制隐藏原生 TabBar，避免与自定义悬浮底栏叠层
    forceHideNativeTabBar()
    console.log('元气运动薄 App launched')
  })

  return children
}

export default App
