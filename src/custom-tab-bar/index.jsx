import { Component } from 'react'
import Taro from '@tarojs/taro'
import CustomTabBar, { TAB_LIST } from '../components/CustomTabBar/CustomTabBar'
import {
  forceHideNativeTabBar,
  getOverlayHideDepth,
  getGlobalTabIndex,
  broadcastTabSelection,
  syncTabBarFromRoute,
  routeToTabIndex,
} from '../utils/tabBar'

function clampTabIndex(index) {
  return Math.max(0, Math.min(TAB_LIST.length - 1, Number(index) || 0))
}

export default class CustomTabBarHost extends Component {
  state = {
    selected: getGlobalTabIndex(),
    visible: true,
  }

  pageLifetimes = {
    show: () => {
      forceHideNativeTabBar()
      const routeIdx = routeToTabIndex()
      if (routeIdx >= 0) {
        this.setSelected(routeIdx, { silent: true })
      }
      if (getOverlayHideDepth() === 0 && routeIdx >= 0) {
        this.setVisible(true)
      } else if (getOverlayHideDepth() > 0) {
        this.setVisible(false)
      }
    },
  }

  componentDidMount() {
    forceHideNativeTabBar()
    const routeIdx = routeToTabIndex()
    if (routeIdx >= 0) {
      broadcastTabSelection(routeIdx)
      this.setState({ selected: routeIdx })
    }
  }

  setSelected(index, options = {}) {
    const safe = clampTabIndex(index)
    if (!options.silent) {
      broadcastTabSelection(safe)
    }
    if (safe !== this.state.selected) {
      this.setState({ selected: safe })
    }
  }

  setVisible(visible) {
    const next = visible !== false
    if (next !== this.state.visible) {
      this.setState({ visible: next })
    }
  }

  handleTabSwitch = (index, e) => {
    e?.stopPropagation?.()
    const safe = clampTabIndex(index)
    const tab = TAB_LIST[safe]
    if (!tab?.pagePath) return

    const targetRoute = tab.pagePath.replace(/^\//, '')
    const pages = Taro.getCurrentPages?.()
    const topRoute = pages?.[pages.length - 1]?.route || ''

    // 立即同步选中态，避免 switchTab 完成前高亮错位
    broadcastTabSelection(safe)
    this.setState({ selected: safe })

    if (topRoute === targetRoute) {
      return
    }

    forceHideNativeTabBar()

    Taro.switchTab({
      url: tab.pagePath,
      fail: () => {
        syncTabBarFromRoute()
      },
    })
  }

  render() {
    const { selected, visible } = this.state
    // 以全局选中索引为准，不依赖当前页 route（切换 Tab 时 route 会滞后）
    const active = getGlobalTabIndex()

    return (
      <CustomTabBar
        currentActiveTab={active}
        onTabSwitch={this.handleTabSwitch}
        className={visible ? '' : 'custom-tab-bar--hidden'}
      />
    )
  }
}
