import {
  OVERLAY_SHELL_STYLE as UI_OVERLAY_SHELL,
  OVERLAY_PANEL_BASE,
  SAFE_BOTTOM,
  CARD_RADIUS_LG,
} from './uiProtocol'

/** 全站 ActionSheet / 半弹窗 — 霸道层级，碾压 TabBar 与刘海屏 */
export const OVERLAY_SHELL_STYLE = UI_OVERLAY_SHELL

export const OVERLAY_PANEL_STYLE = {
  backgroundColor: '#FFFFFF',
  borderTopLeftRadius: CARD_RADIUS_LG,
  borderTopRightRadius: CARD_RADIUS_LG,
  minHeight: '65vh',
  width: '100%',
  boxSizing: 'border-box',
  display: 'flex',
  flexDirection: 'column',
  paddingTop: OVERLAY_PANEL_BASE.paddingTop,
  paddingBottom: SAFE_BOTTOM,
  paddingLeft: OVERLAY_PANEL_BASE.paddingLeft,
  paddingRight: OVERLAY_PANEL_BASE.paddingRight,
}
