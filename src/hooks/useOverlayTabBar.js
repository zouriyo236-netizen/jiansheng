import { useEffect } from 'react'
import { hideTabBarForOverlay, showTabBarAfterOverlay } from '../utils/tabBar'

/** 浮层打开时隐藏自定义底栏，关闭时按嵌套层级恢复 */
export function useOverlayTabBar(open) {
  useEffect(() => {
    if (!open) return undefined
    hideTabBarForOverlay()
    return () => showTabBarAfterOverlay()
  }, [open])
}
