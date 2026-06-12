import { useDidShow, useUnload } from '@tarojs/taro'
import { hideTabBarForOverlay, showTabBarAfterOverlay } from '../utils/tabBar'

/** 二级页：进入时隐藏底栏 Tab，离开时恢复 */
export function useSecondaryPageTabBar() {
  useDidShow(() => {
    hideTabBarForOverlay()
  })

  useUnload(() => {
    showTabBarAfterOverlay()
  })
}
