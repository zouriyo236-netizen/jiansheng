/** 全站公共 UI 协议 — 布局、安全区、卡片、浮层常量 */

export const BRAND_PINK = '#FF75B3'
export const BRAND_PINK_SOFT = '#FFECF2'
export const TEXT_PRIMARY = '#1A1C24'
export const TEXT_MUTED = '#999999'

export const PAGE_PAD_X = '16PX'
export const SAFE_TOP = 'calc(env(safe-area-inset-top) + 24PX)'
export const SAFE_TOP_FALLBACK = '64PX'
export const SAFE_BOTTOM = 'calc(env(safe-area-inset-bottom) + 24PX)'

export const CARD_RADIUS = '20PX'
export const CARD_RADIUS_LG = '24PX'
export const CARD_SHADOW = '0 8PX 24PX rgba(0, 0, 0, 0.02)'

export const CLAY_GRADIENTS = {
  weight: 'linear-gradient(135deg, #00F5A0 0%, #00D9F6 100%)',
  water: 'linear-gradient(135deg, #2F80ED 0%, #56CCF2 100%)',
  energy: 'linear-gradient(135deg, #FF8C00 0%, #FF4500 100%)',
  fitness: 'linear-gradient(135deg, #7B00FF 0%, #00F0FF 100%)',
}

export const PAGE_ROOT_STYLE = {
  flex: 1,
  minHeight: '100vh',
  boxSizing: 'border-box',
  paddingTop: SAFE_TOP,
  paddingLeft: PAGE_PAD_X,
  paddingRight: PAGE_PAD_X,
}

export const OVERLAY_SHELL_STYLE = {
  position: 'fixed',
  top: 0,
  left: 0,
  right: 0,
  bottom: 0,
  zIndex: 99999,
  backgroundColor: 'rgba(0, 0, 0, 0.4)',
  display: 'flex',
  flexDirection: 'column',
  justifyContent: 'flex-end',
}

export const OVERLAY_PANEL_BASE = {
  width: '100%',
  boxSizing: 'border-box',
  paddingTop: SAFE_TOP,
  paddingBottom: SAFE_BOTTOM,
  paddingLeft: PAGE_PAD_X,
  paddingRight: PAGE_PAD_X,
}
