import Taro from '@tarojs/taro'

export const TAB_ROUTES = [
  'pages/index/index',
  'pages/workout/index',
  'pages/calendar/index',
]

let overlayHideDepth = 0
let globalTabIndex = 0

export function getOverlayHideDepth() {
  return overlayHideDepth
}

export function getGlobalTabIndex() {
  return globalTabIndex
}

function clampTabIndex(index) {
  return Math.max(0, Math.min(TAB_ROUTES.length - 1, Number(index) || 0))
}

function getCurrentRoute() {
  try {
    const pages = Taro.getCurrentPages?.()
    const top = pages?.[pages.length - 1]
    return top?.route || ''
  } catch (e) {
    return ''
  }
}

export function routeToTabIndex(route = getCurrentRoute()) {
  const idx = TAB_ROUTES.indexOf(route)
  return idx >= 0 ? idx : -1
}

export function isTabRoute(route = getCurrentRoute()) {
  return TAB_ROUTES.includes(route)
}

/** 同步所有 Tab 页 custom-tab-bar 的显示/隐藏 */
export function broadcastTabBarVisibility(visible) {
  try {
    const pages = Taro.getCurrentPages?.() || []
    pages.forEach((page) => {
      page?.getTabBar?.()?.setVisible?.(visible)
    })
  } catch (e) {
    /* ignore */
  }
}

/** 同步所有 Tab 页上的 custom-tab-bar 实例（每个 Tab 页各有一份组件） */
export function broadcastTabSelection(index) {
  const safe = clampTabIndex(index)
  globalTabIndex = safe

  try {
    const pages = Taro.getCurrentPages?.() || []
    pages.forEach((page) => {
      const bar = page?.getTabBar?.()
      bar?.setSelected?.(safe, { silent: true })
    })
  } catch (e) {
    /* ignore */
  }

  return safe
}

export function getCustomTabBar() {
  try {
    const inst = Taro.getCurrentInstance?.()
    const page = inst?.page

    if (page && typeof page.getTabBar === 'function') {
      const bar = page.getTabBar()
      if (bar) return bar
    }

    if (typeof Taro.getTabBar === 'function') {
      return Taro.getTabBar(page)
    }
  } catch (e) {
    /* ignore */
  }
  return null
}

export function forceHideNativeTabBar() {
  const hide = () => {
    try {
      Taro.hideTabBar({ animation: false })
    } catch (e) {
      /* ignore */
    }
  }

  hide()
  setTimeout(hide, 0)
  setTimeout(hide, 80)
}

export function syncTabBarFromRoute() {
  const idx = routeToTabIndex()
  if (idx < 0) return -1

  forceHideNativeTabBar()
  broadcastTabSelection(idx)

  if (overlayHideDepth === 0) {
    broadcastTabBarVisibility(true)
  } else {
    broadcastTabBarVisibility(false)
  }

  return idx
}

/** 纠正 overlay 深度异常（仅当栈顶为 Tab 页且无浮层时应显示底栏） */
export function reconcileTabBarOverlayDepth() {
  if (!isTabRoute()) return
  if (overlayHideDepth !== 0) {
    overlayHideDepth = 0
  }
  broadcastTabBarVisibility(true)
  forceHideNativeTabBar()
  syncTabBarFromRoute()
}

/** @deprecated */
export function markTabSwitchPending() {}
/** @deprecated */
export function clearTabSwitchPending() {}

/** @deprecated */
export function syncTabBarIndex(tabIndex) {
  return syncTabBarFromRoute()
}

export function hideTabBarForOverlay() {
  overlayHideDepth += 1
  broadcastTabBarVisibility(false)
}

export function showTabBarAfterOverlay() {
  overlayHideDepth = Math.max(0, overlayHideDepth - 1)
  if (overlayHideDepth > 0) return

  if (isTabRoute()) {
    broadcastTabBarVisibility(true)
    forceHideNativeTabBar()
    syncTabBarFromRoute()
  } else {
    broadcastTabBarVisibility(false)
  }
}
