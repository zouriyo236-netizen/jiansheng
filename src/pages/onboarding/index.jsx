import { View, Text, Image, ScrollView, PickerView, PickerViewColumn, CoverView, Canvas, Input } from '@tarojs/components'
import Taro from '@tarojs/taro'
import { useCallback, useEffect, useMemo, useRef, useState, memo } from 'react'
import flowBg from '../../assets/onboarding/flow-bg.png'
import avatarPenguin from '../../assets/onboarding/avatar-penguin.png'
import welcomeFullscreen from '../../assets/onboarding/welcome-fullscreen.png'
import paceStarIcon from '../../assets/onboarding/pace-star.png'
import './index.scss'

const STORAGE_ONBOARDING_DONE = 'yuanqi_onboarding_done'
const TOTAL_STEPS = 7
const PROFILE_STEPS = 6
const BRAND_PINK = '#FF75B3'
const VIBRATE_GAP_MS = 80
const CANVAS_W = 375
const CANVAS_H = 812
const CANVAS_HALF = CANVAS_W / 2
const RULER_TICK_GAP = 14
const HEIGHT_MIN_CM = 130
const HEIGHT_MAX_CM = 230
const HEIGHT_DEFAULT_CM = 168
const WEIGHT_DEFAULT_KG = 50
const BIRTH_YEAR_MIN = 1960
const BIRTH_DEFAULT_INDEX = [40, 0, 0] // 2000-01-01
const WELCOME_TEXT_TOP_OFFSET_PX = 68 // 仅文案位置（相对 375 设计稿），上移 10PX = 78→68
const WELCOME_BTN_BOTTOM_BASE_PX = 34 // 原 44PX 底部间距，按钮下移 10PX
const QUESTION_BTN_BOTTOM_BASE_PX = 34 // 开屏后各步「继续」：44 - 10
const QUESTION_BTN_HEIGHT_PX = 50
const GENDER_LIST_GAP_ABOVE_BTN_PX = 24 // 性别三选项底边距按钮顶（原 14 + 上移 10）
const GENDER_OPTION_GAP_PX = 15
const PAGE_SIDE_PX = 16
const WELCOME_TEXT_LEFT_PX = 16
const WELCOME_TEXT_SIDE_PX = 12
const CONTINUE_BTN_WIDTH_PX = 375 - PAGE_SIDE_PX * 2
const CONTINUE_BTN_HEIGHT_PX = 50
const CHROME_DOWN_PX = 10
const TOP_NAV_TOP_PX = 82 + CHROME_DOWN_PX
const BACK_BTN_SHIFT_LEFT_PX = 4
const QUESTION_HEADER_TOP_PX = 140 + CHROME_DOWN_PX
const BUBBLE_ROW_HEIGHT_PX = 52
const HEIGHT_BLOCK_OFFSET_PX = 40
const HEIGHT_PAGE_BLOCK_SHIFT_PX = 26
const HEIGHT_RULER_EXTRA_SHIFT_PX = 10
const HEIGHT_TOGGLE_TOP_PX =
  QUESTION_HEADER_TOP_PX + BUBBLE_ROW_HEIGHT_PX + 16 + HEIGHT_BLOCK_OFFSET_PX + HEIGHT_PAGE_BLOCK_SHIFT_PX
const HEIGHT_TOGGLE_HEIGHT_PX = 36
const HEIGHT_RULER_TOP_PX =
  HEIGHT_TOGGLE_TOP_PX + HEIGHT_TOGGLE_HEIGHT_PX + 28 + HEIGHT_RULER_EXTRA_SHIFT_PX
const PACE_TAG_TOP_PX = QUESTION_HEADER_TOP_PX + BUBBLE_ROW_HEIGHT_PX + 40
const PACE_CONTENT_BLOCK_OFFSET_PX = 20
const PACE_CONTENT_SHIFT_DOWN_PX = 28
const PACE_CONTENT_TOP_PX = PACE_TAG_TOP_PX + PACE_CONTENT_BLOCK_OFFSET_PX + PACE_CONTENT_SHIFT_DOWN_PX
const BOTTOM_INFO_CARD_GAP_ABOVE_BTN_PX = 20
const BOTTOM_INFO_CARD_RADIUS_PX = 20
const BOTTOM_INFO_CARD_PADDING_V_PX = 14
const BOTTOM_INFO_CARD_PADDING_H_PX = 20
const BOTTOM_INFO_CARD_TEXT_GAP_PX = 14
const BOTTOM_INFO_CARD_TITLE_SIZE_PX = 20
const BOTTOM_INFO_CARD_TITLE_COLOR = '#FF75B3'
const BOTTOM_INFO_CARD_DESC_SIZE_PX = 16
const BOTTOM_INFO_CARD_DESC_COLOR = '#47243A'
const PACE_STAR_DISPLAY_PX = 40
const ANALYSIS_GLOBAL_SHIFT_PX = 40
const ANALYSIS_TITLE_TOP_PX = 82 + ANALYSIS_GLOBAL_SHIFT_PX - 10 + CHROME_DOWN_PX
const ANALYSIS_TITLE_SHIFT_LEFT_PX = 20
const ANALYSIS_TITLE_FONT_PX = 26
const ANALYSIS_TITLE_LINE_HEIGHT_PX = 41
const ANALYSIS_CARD_TOP_PX = 240 + 30
const ANALYSIS_CARD_WIDTH_PX = CONTINUE_BTN_WIDTH_PX - 10
const ANALYSIS_CARD_LEFT_PX = (375 - ANALYSIS_CARD_WIDTH_PX) / 2
const ANALYSIS_CARD_PADDING_TOP_PX = 14
const ANALYSIS_CARD_PADDING_BOTTOM_PX = 16 + 8
const ANALYSIS_PREDICT_LABEL_FONT_PX = 19
const ANALYSIS_PREDICT_LABEL_MARGIN_TOP_PX = 22
const ANALYSIS_BIG_DATE_FONT_PX = 28
const ANALYSIS_BIG_DATE_MARGIN_TOP_PX = 12
const ANALYSIS_PRIVACY_FONT_PX = 16
const ANALYSIS_PRIVACY_GAP_ABOVE_BTN_PX = 24
const ANALYSIS_HIGHLIGHT_COLOR = '#7E74F2'
const ANALYSIS_CURVE_BLUE = '#0099FF'
const ANALYSIS_CURVE_PINK = '#FF75B3'
const ANALYSIS_END_ORANGE = '#FF5A1F'
const ANALYSIS_CHART_AREA_HEIGHT_PX = 140
const ANALYSIS_CHART_STROKE_WIDTH_PX = 4
const ANALYSIS_CHART_DESIGN_W = 330
const ANALYSIS_BTN_EXTRA_DOWN_PX = 10
const ANALYSIS_START_MARKER_LEFT_PX = 40
const ANALYSIS_END_MARKER_RIGHT_PX = 65
const ANALYSIS_END_MARKER_TOP_PX = 75
const PLAN_CHART_CANVAS_ID = 'onboarding-plan-chart'
const RULER_SCROLL_THROTTLE_MS = 32
const WEIGHT_MAX_SWIPE_KG = 2.5 // 5斤
const HEIGHT_MAX_SWIPE_CM = 4

function obStepLayerStyle(visible) {
  return {
    visibility: visible ? 'visible' : 'hidden',
    pointerEvents: visible ? 'auto' : 'none',
    zIndex: visible ? 10 : 1,
  }
}
const PACE_SCALE_VERSION = 7
const DEFAULT_GOAL_LOSS_KG = 1
const DEFAULT_GOAL_PERIOD_KEY = '1w'

const GOAL_PERIOD_OPTIONS = [
  { key: '1w', label: '一周' },
  { key: '3w', label: '三周' },
  { key: '1m', label: '一个月' },
]

function getGoalPeriodLabel(periodKey) {
  return GOAL_PERIOD_OPTIONS.find((o) => o.key === periodKey)?.label ?? '一周'
}

function addCalendarPeriod(fromDate, periodKey) {
  const d = new Date(fromDate)
  if (periodKey === '1w') {
    d.setDate(d.getDate() + 7)
  } else if (periodKey === '3w') {
    d.setDate(d.getDate() + 21)
  } else if (periodKey === '1m') {
    d.setMonth(d.getMonth() + 1)
  }
  return d
}

function parseGoalLossKgInput(raw) {
  const n = Number(String(raw ?? '').replace(/[^\d.]/g, ''))
  if (!Number.isFinite(n) || n <= 0) return DEFAULT_GOAL_LOSS_KG
  return Number(Math.min(99.9, n).toFixed(1))
}

function getGoalPeriodAssessmentText(periodKey, goalLossKg) {
  const kg = Number(goalLossKg)
  const loss = Number.isFinite(kg) ? kg : DEFAULT_GOAL_LOSS_KG

  if (periodKey === '1w') {
    if (loss < 0.8) return '非常容易'
    if (loss < 1.5) return '并不困难'
    return '并不简单'
  }
  if (periodKey === '3w') {
    if (loss < 2.4) return '非常容易'
    if (loss < 4.5) return '并不困难'
    return '并不简单'
  }
  if (loss < 3.2) return '非常容易'
  if (loss < 6) return '并不困难'
  return '并不简单'
}

function getPaceAssessmentText(periodKey, goalLossKg) {
  return getGoalPeriodAssessmentText(periodKey, goalLossKg)
}

function getGoalPeriodCardMeta(periodKey) {
  if (periodKey === '1w') {
    return { difficulty: '轻松养成', desc: '短期目标，一周看得见变化。' }
  }
  if (periodKey === '3w') {
    return { difficulty: '循序渐进', desc: '三周坚持，习惯逐渐养成。' }
  }
  return { difficulty: '黄金节奏', desc: '一个月计划，稳步迈向目标。' }
}

function formatGoalLossDisplay(value) {
  return Number(value).toFixed(1)
}

const bottomInfoCardVisualStyle = {
  backgroundColor: '#FFFFFF',
  borderRadius: `${BOTTOM_INFO_CARD_RADIUS_PX}PX`,
  padding: `${BOTTOM_INFO_CARD_PADDING_V_PX}PX ${BOTTOM_INFO_CARD_PADDING_H_PX}PX`,
  boxSizing: 'border-box',
}

const WEIGHT_BLOCK_OFFSET_PX = 40
const WEIGHT_PAGE_BLOCK_SHIFT_PX = 26
const WEIGHT_RULER_EXTRA_SHIFT_PX = 10
const WEIGHT_MIN_KG = 35
const WEIGHT_MAX_KG = 150
const WEIGHT_RULER_FINE_MIN_KG = 30
const WEIGHT_RULER_FINE_TICK_WIDTH_PX = 10
const WEIGHT_RULER_FINE_TICK_COUNT = 601
const WEIGHT_TOGGLE_TOP_PX =
  QUESTION_HEADER_TOP_PX + BUBBLE_ROW_HEIGHT_PX + 16 + WEIGHT_BLOCK_OFFSET_PX + WEIGHT_PAGE_BLOCK_SHIFT_PX
const WEIGHT_TOGGLE_HEIGHT_PX = 36
const WEIGHT_RULER_TOP_PX =
  WEIGHT_TOGGLE_TOP_PX + WEIGHT_TOGGLE_HEIGHT_PX + 28 + WEIGHT_RULER_EXTRA_SHIFT_PX

function pxToRpx(px, windowWidth) {
  const ww = windowWidth || 375
  return (px * 750) / ww
}

function getDaysInMonth(year, month) {
  return new Date(year, month, 0).getDate()
}

function normalizeBirthdayIndices(indices, years, months) {
  const yi = indices[0] ?? 0
  const mi = indices[1] ?? 0
  const di = indices[2] ?? 0
  const year = years[yi] ?? years[years.length - 1]
  const month = months[mi] ?? 1
  const maxDay = getDaysInMonth(year, month)
  return [yi, mi, Math.min(di, maxDay - 1)]
}

const BIRTH_PICKER_ITEM_BASE = {
  lineHeight: '50PX',
  textAlign: 'center',
  fontSize: '22PX',
  fontWeight: '500',
  color: '#47243A',
}

const BirthdayPickerStep = memo(function BirthdayPickerStep({ progressPct, onBack, years, months, days, birthday, onBirthdayChange }) {
  return (
    <View className="ob-question-canvas" style={{ position: 'relative', width: '100%', height: '100%' }}>
      <TopNavBar progress={progressPct} onBack={onBack} />
      <QuestionHeader text="请选择你的出生日期" />
      <View
        style={{
          position: 'absolute',
          top: '320PX',
          left: '0',
          width: '375PX',
          display: 'flex',
          flexDirection: 'row',
          padding: `0 ${PAGE_SIDE_PX}PX`,
          boxSizing: 'border-box',
          zIndex: 20,
        }}
      >
        <Text style={{ flex: 1, textAlign: 'center', fontSize: '16PX', color: '#8B6E7A', fontWeight: 'bold' }}>年</Text>
        <Text style={{ flex: 1, textAlign: 'center', fontSize: '16PX', color: '#8B6E7A', fontWeight: 'bold' }}>月</Text>
        <Text style={{ flex: 1, textAlign: 'center', fontSize: '16PX', color: '#8B6E7A', fontWeight: 'bold' }}>日</Text>
      </View>
      <PickerView
        style={{
          position: 'absolute',
          top: '360PX',
          left: `${PAGE_SIDE_PX}PX`,
          width: `${375 - PAGE_SIDE_PX * 2}PX`,
          height: '250PX',
          zIndex: 10,
        }}
        value={birthday}
        immediateChange
        onChange={onBirthdayChange}
        indicatorStyle="height: 50PX; border: none; background: transparent;"
        maskStyle="background: transparent;"
      >
        <PickerViewColumn>
          {years.map((item) => (
            <View key={item} style={BIRTH_PICKER_ITEM_BASE}>
              {item}
            </View>
          ))}
        </PickerViewColumn>
        <PickerViewColumn>
          {months.map((item) => (
            <View key={item} style={BIRTH_PICKER_ITEM_BASE}>
              {item}
            </View>
          ))}
        </PickerViewColumn>
        <PickerViewColumn>
          {days.map((item) => (
            <View key={item} style={BIRTH_PICKER_ITEM_BASE}>
              {item}
            </View>
          ))}
        </PickerViewColumn>
      </PickerView>
    </View>
  )
})

const GENDERS = [
  { key: 'female', label: '女性', icon: '♀', iconColor: '#F08C8C' },
  { key: 'male', label: '男性', icon: '♂', iconColor: '#45A6F3' },
  { key: 'nonbinary', label: '非二元性别', icon: '⚥', iconColor: '#9E7CE2' },
]

function clamp(v, min, max) {
  return Math.min(max, Math.max(min, v))
}

function calcBMI(heightCm, weightKg) {
  const h = Number(heightCm) / 100
  if (!h || !weightKg) return 0
  return Number((weightKg / (h * h)).toFixed(1))
}

function bmiStatus(bmi) {
  if (bmi < 18.5) return { label: '偏瘦', msg: '多吃点补充营养哦！' }
  if (bmi < 24) return { label: '健康', msg: '太棒了！保持健康体重，继续加油！' }
  return { label: '偏胖', msg: '没关系，让我们一起开启减脂之旅！' }
}

function formatDateLabel(date) {
  return `${date.getMonth() + 1}月${date.getDate()}日`
}

const ANALYSIS_TITLE_PREFIX = '这个目标对你来说'

function splitAnalysisTitleLines(assessmentText) {
  const combined = `${ANALYSIS_TITLE_PREFIX}${assessmentText}`
  const line2 = combined.slice(0, 11)
  const line3Assessment = combined.slice(11)
  const line2Prefix = line2.slice(0, Math.min(ANALYSIS_TITLE_PREFIX.length, line2.length))
  const line2Highlight = line2.slice(line2Prefix.length)
  return { line2Prefix, line2Highlight, line3Assessment }
}

function traceAnalysisCurve(ctx, w, h) {
  const sx = w / ANALYSIS_CHART_DESIGN_W
  const sy = h / ANALYSIS_CHART_AREA_HEIGHT_PX
  ctx.moveTo(40 * sx, 20 * sy)
  ctx.bezierCurveTo(120 * sx, 20 * sy, 180 * sx, 110 * sy, 290 * sx, 110 * sy)
}

function drawPlanTrendChart(canvas, chartWidth, chartHeight) {
  const w = chartWidth
  const h = chartHeight
  const ctx = canvas.getContext('2d')
  const dpr = Taro.getWindowInfo?.()?.pixelRatio || 2
  canvas.width = w * dpr
  canvas.height = h * dpr
  ctx.scale(dpr, dpr)
  ctx.clearRect(0, 0, w, h)

  const sx = w / ANALYSIS_CHART_DESIGN_W
  const sy = h / ANALYSIS_CHART_AREA_HEIGHT_PX

  const fillGrad = ctx.createLinearGradient(0, 0, w, h)
  fillGrad.addColorStop(0, 'rgba(0, 153, 255, 0.15)')
  fillGrad.addColorStop(1, 'rgba(255, 117, 179, 0.15)')

  const strokeGrad = ctx.createLinearGradient(0, 0, w, 0)
  strokeGrad.addColorStop(0, ANALYSIS_CURVE_BLUE)
  strokeGrad.addColorStop(1, ANALYSIS_CURVE_PINK)

  ctx.beginPath()
  traceAnalysisCurve(ctx, w, h)
  ctx.lineTo(290 * sx, h)
  ctx.lineTo(40 * sx, h)
  ctx.closePath()
  ctx.fillStyle = fillGrad
  ctx.fill()

  ctx.beginPath()
  traceAnalysisCurve(ctx, w, h)
  ctx.strokeStyle = strokeGrad
  ctx.lineWidth = ANALYSIS_CHART_STROKE_WIDTH_PX
  ctx.lineCap = 'round'
  ctx.lineJoin = 'round'
  ctx.stroke()
}

function PredictionChartArea({ chartWidth, weightLabel, predictDateText }) {
  const drawnRef = useRef(false)

  useEffect(() => {
    drawnRef.current = false
    const timer = setTimeout(() => {
      Taro.createSelectorQuery()
        .select(`#${PLAN_CHART_CANVAS_ID}`)
        .fields({ node: true, size: true })
        .exec((res) => {
          const canvas = res?.[0]?.node
          if (!canvas || drawnRef.current) return
          drawnRef.current = true
          drawPlanTrendChart(canvas, chartWidth, ANALYSIS_CHART_AREA_HEIGHT_PX)
        })
    }, 60)
    return () => clearTimeout(timer)
  }, [chartWidth])

  return (
    <View style={{ width: '100%', height: `${ANALYSIS_CHART_AREA_HEIGHT_PX}PX`, position: 'relative' }}>
      <Canvas
        type="2d"
        id={PLAN_CHART_CANVAS_ID}
        canvasId={PLAN_CHART_CANVAS_ID}
        style={{
          position: 'absolute',
          top: '0',
          left: '0',
          width: `${chartWidth}PX`,
          height: `${ANALYSIS_CHART_AREA_HEIGHT_PX}PX`,
          zIndex: 1,
        }}
      />

      <View
        style={{
          position: 'absolute',
          left: `${ANALYSIS_START_MARKER_LEFT_PX}PX`,
          top: '16PX',
          bottom: '0',
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          zIndex: 2,
        }}
      >
        <View style={{ width: '8PX', height: '8PX', borderRadius: '4PX', backgroundColor: ANALYSIS_CURVE_BLUE }} />
        <View
          style={{
            flex: 1,
            width: '1PX',
            borderLeft: `1PX dashed ${ANALYSIS_CURVE_BLUE}`,
            marginTop: '2PX',
            marginBottom: '2PX',
          }}
        />
        <Text style={{ fontSize: '12PX', color: '#999999' }}>今日</Text>
      </View>

      <View
        style={{
          position: 'absolute',
          right: `${ANALYSIS_END_MARKER_RIGHT_PX}PX`,
          top: `${ANALYSIS_END_MARKER_TOP_PX}PX`,
          bottom: '0',
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          zIndex: 2,
        }}
      >
        <View
          style={{
            backgroundColor: ANALYSIS_END_ORANGE,
            padding: '4PX 12PX',
            borderRadius: '8PX',
            marginBottom: '6PX',
            position: 'absolute',
            bottom: '100%',
          }}
        >
          <Text style={{ color: '#FFFFFF', fontSize: '16PX', fontWeight: 'bold', whiteSpace: 'nowrap' }}>
            {weightLabel}
          </Text>
        </View>
        <View style={{ width: '8PX', height: '8PX', borderRadius: '4PX', backgroundColor: ANALYSIS_END_ORANGE }} />
        <View
          style={{
            flex: 1,
            width: '1PX',
            borderLeft: `1PX dashed ${ANALYSIS_END_ORANGE}`,
            marginTop: '2PX',
            marginBottom: '2PX',
          }}
        />
        <Text style={{ fontSize: '12PX', color: ANALYSIS_END_ORANGE, fontWeight: 'bold', whiteSpace: 'nowrap' }}>
          {predictDateText}
        </Text>
      </View>
    </View>
  )
}

function blockPageTouchMove(e) {
  e?.stopPropagation?.()
}

function TopNavBar({ progress, onBack, showBack = true, showProgress = true }) {
  return (
    <View className="top-nav-bar">
      <View className="back-btn-box" onClick={showBack ? onBack : undefined}>
        {showBack ? <View className="back-btn-box__chevron" /> : null}
      </View>
      {showProgress ? (
        <View className="progress-track-wrap">
          <View className="progress-track">
            <View className="progress-bar-active" style={{ width: `${progress}%` }} />
          </View>
        </View>
      ) : null}
    </View>
  )
}

function QuestionHeader({ text }) {
  return (
    <View className="question-header">
      <Image className="question-header__avatar" src={avatarPenguin} mode="aspectFill" />
      <View className="question-header__bubble">
        <Text className="question-header__text">{text}</Text>
      </View>
    </View>
  )
}

function ProfileStepChrome({ text, progress, onBack, showBack = true }) {
  return (
    <View>
      <TopNavBar progress={progress} onBack={onBack} showBack={showBack} />
      <QuestionHeader text={text} />
    </View>
  )
}

function formatRulerDisplay(val, step) {
  const n = Number(val)
  if (!Number.isFinite(n)) return '50'
  if (step >= 1) return String(Math.round(n))
  const decimals = step >= 0.1 ? 1 : 2
  const factor = 10 ** decimals
  const rounded = Math.round(n * factor) / factor
  if (Number.isInteger(rounded)) return String(rounded)
  return rounded.toFixed(decimals).replace(/\.?0+$/, '') || '0'
}

function PrecisionRuler({
  min,
  max,
  step,
  majorEvery,
  unit,
  value,
  onChange,
  vibrate,
  tickGap = RULER_TICK_GAP,
  rulerWidth = CANVAS_W,
  maxDeltaPerGesture = null,
  active = true,
}) {
  const intMin = Math.round(min)
  const intMax = Math.round(max)
  const ticksCount = Math.round((max - min) / step)
  const ticks = useMemo(() => Array.from({ length: ticksCount + 1 }, (_, i) => i), [ticksCount])
  const sidePad = rulerWidth / 2 - tickGap / 2

  const valueToTickIdx = useCallback(
    (val) => clamp(Math.round((val - min) / step), 0, ticksCount),
    [min, step, ticksCount]
  )
  const tickIdxToScrollLeft = useCallback((idx) => idx * tickGap, [tickGap])
  const scrollLeftToTickIdx = useCallback(
    (left) => clamp(Math.round(left / tickGap), 0, ticksCount),
    [tickGap, ticksCount]
  )
  const tickIdxToIntValue = useCallback(
    (idx) => clamp(Math.round(min + idx * step), intMin, intMax),
    [min, step, intMin, intMax]
  )

  const initialIdx = valueToTickIdx(value)
  const initialLeft = tickIdxToScrollLeft(initialIdx)
  const initialInt = tickIdxToIntValue(initialIdx)

  const [scrollLeft, setScrollLeft] = useState(initialLeft)
  const [displayValue, setDisplayValue] = useState(initialInt)
  const [snapAnimating, setSnapAnimating] = useState(false)

  const scrollLeftRef = useRef(initialLeft)
  const lastVibratedValueRef = useRef(initialInt)
  const lastCommittedIdxRef = useRef(initialIdx)
  const dragStartValueRef = useRef(initialInt)
  const draggingRef = useRef(false)
  const skipExternalSyncRef = useRef(false)
  const wasActiveRef = useRef(active)
  const snapTimerRef = useRef(null)

  const syncToTickIdx = useCallback(
    (idx, animate = false) => {
      const left = tickIdxToScrollLeft(idx)
      const intVal = tickIdxToIntValue(idx)
      scrollLeftRef.current = left
      lastVibratedValueRef.current = intVal
      lastCommittedIdxRef.current = idx
      setScrollLeft(left)
      setDisplayValue(intVal)
      if (animate) {
        setSnapAnimating(true)
        setTimeout(() => setSnapAnimating(false), 280)
      }
    },
    [tickIdxToScrollLeft, tickIdxToIntValue]
  )

  const snapToNearestTick = useCallback(() => {
    if (snapTimerRef.current) {
      clearTimeout(snapTimerRef.current)
      snapTimerRef.current = null
    }
    draggingRef.current = false

    let tickIdx = scrollLeftToTickIdx(scrollLeftRef.current)
    let intVal = tickIdxToIntValue(tickIdx)

    if (maxDeltaPerGesture != null) {
      const start = dragStartValueRef.current
      intVal = clamp(intVal, start - maxDeltaPerGesture, start + maxDeltaPerGesture)
      tickIdx = valueToTickIdx(intVal)
      intVal = tickIdxToIntValue(tickIdx)
    }

    const changed = tickIdx !== lastCommittedIdxRef.current
    skipExternalSyncRef.current = true
    syncToTickIdx(tickIdx, true)
    onChange(intVal)
    if (changed) vibrate()
  }, [
    scrollLeftToTickIdx,
    tickIdxToIntValue,
    maxDeltaPerGesture,
    valueToTickIdx,
    syncToTickIdx,
    onChange,
    vibrate,
  ])

  const scheduleSnap = useCallback(() => {
    if (snapTimerRef.current) clearTimeout(snapTimerRef.current)
    snapTimerRef.current = setTimeout(() => {
      snapTimerRef.current = null
      snapToNearestTick()
    }, 80)
  }, [snapToNearestTick])

  useEffect(() => {
    if (draggingRef.current) return
    if (skipExternalSyncRef.current) {
      skipExternalSyncRef.current = false
      return
    }
    syncToTickIdx(valueToTickIdx(value), false)
  }, [value, min, max, step, tickGap, syncToTickIdx, valueToTickIdx])

  useEffect(() => {
    if (active && !wasActiveRef.current) {
      syncToTickIdx(lastCommittedIdxRef.current, false)
    }
    if (!active && wasActiveRef.current && draggingRef.current) {
      snapToNearestTick()
    }
    wasActiveRef.current = active
  }, [active, syncToTickIdx, snapToNearestTick])

  useEffect(
    () => () => {
      if (snapTimerRef.current) clearTimeout(snapTimerRef.current)
    },
    []
  )

  const onDragStart = useCallback(() => {
    if (snapTimerRef.current) clearTimeout(snapTimerRef.current)
    draggingRef.current = true
    setSnapAnimating(false)
    dragStartValueRef.current = tickIdxToIntValue(lastCommittedIdxRef.current)
  }, [tickIdxToIntValue])

  const onScroll = useCallback(
    (e) => {
      const left = e.detail.scrollLeft || 0
      scrollLeftRef.current = left
      const tickIdx = scrollLeftToTickIdx(left)
      const currentValue = tickIdxToIntValue(tickIdx)
      if (currentValue === lastVibratedValueRef.current) return
      lastVibratedValueRef.current = currentValue
      setDisplayValue(currentValue)
      vibrate()
    },
    [scrollLeftToTickIdx, tickIdxToIntValue, vibrate]
  )

  const onDragEnd = useCallback(() => {
    scheduleSnap()
  }, [scheduleSnap])

  const onScrollEnd = useCallback(() => {
    scheduleSnap()
  }, [scheduleSnap])

  return (
    <View className="precision-ruler">
      <View className="precision-ruler__value">
        <Text className="precision-ruler__num">{formatRulerDisplay(displayValue, step)}</Text>
        <Text className="precision-ruler__unit">{unit}</Text>
      </View>

      <View className="precision-ruler__box">
        <View className="precision-ruler__pointer">
          <View className="precision-ruler__pointer-dot" />
          <View className="precision-ruler__pointer-line" />
        </View>

        <ScrollView
          className="precision-ruler__scroll"
          scrollX
          enhanced
          fastDeceleration
          bounces
          showScrollbar={false}
          scrollWithAnimation={snapAnimating}
          scrollLeft={scrollLeft}
          snapToInterval={tickGap}
          onDragStart={onDragStart}
          onScroll={onScroll}
          onDragEnd={onDragEnd}
          onScrollEnd={onScrollEnd}
          catchTouchMove={() => {}}
        >
          <View
            className="precision-ruler__track"
            style={{
              paddingLeft: `${sidePad}PX`,
              paddingRight: `${sidePad}PX`,
            }}
          >
            {ticks.map((i) => {
              const val = min + i * step
              const major = i % majorEvery === 0
              return (
                <View
                  key={`tick-${i}-${val}`}
                  className="precision-ruler__tick-col"
                  style={{ width: `${tickGap}PX` }}
                >
                  <View className="precision-ruler__label-slot">
                    {major ? (
                      <Text className="precision-ruler__label">{Math.round(val)}</Text>
                    ) : null}
                  </View>
                  <View
                    className={`precision-ruler__tick ${major ? 'precision-ruler__tick--major' : ''}`}
                  />
                </View>
              )
            })}
          </View>
        </ScrollView>
      </View>
    </View>
  )
}

function weightFineTickToKg(tick) {
  return (300 + tick * 2) / 10
}

function weightKgToFineTick(kg) {
  return clamp(Math.round((kg - WEIGHT_RULER_FINE_MIN_KG) / 0.2), 0, WEIGHT_RULER_FINE_TICK_COUNT - 1)
}

function weightTickToScrollLeft(tick) {
  const clampedTick = clamp(tick, 0, WEIGHT_RULER_FINE_TICK_COUNT - 1)
  return clampedTick * WEIGHT_RULER_FINE_TICK_WIDTH_PX
}

function weightScrollLeftToTick(left) {
  const raw = Math.round(Number(left || 0) / WEIGHT_RULER_FINE_TICK_WIDTH_PX)
  return clamp(raw, 0, WEIGHT_RULER_FINE_TICK_COUNT - 1)
}

function weightKgToScrollLeft(kg) {
  return weightTickToScrollLeft(weightKgToFineTick(kg))
}

function weightFineSidePadPx() {
  return CANVAS_W / 2 - WEIGHT_RULER_FINE_TICK_WIDTH_PX / 2
}

function WeightRuler({ unit, value, onChange, vibrate, active = true, maxDeltaPerGesture = WEIGHT_MAX_SWIPE_KG }) {
  const isKg = unit === 'kg'
  const sidePadPx = weightFineSidePadPx()

  const valueToKg = useCallback(
    (v) => {
      const n = Number(v) || WEIGHT_DEFAULT_KG
      return isKg ? n : n * 0.45359237
    },
    [isKg]
  )

  const kgToDisplay = useCallback((kg) => (isKg ? kg : kg * 2.20462), [isKg])
  const kgToOnChangeValue = useCallback((kg) => (isKg ? kg : kg * 2.20462), [isKg])

  const initialKg = clamp(valueToKg(value), WEIGHT_RULER_FINE_MIN_KG, WEIGHT_MAX_KG)
  const initialTick = weightKgToFineTick(initialKg)
  const initialLeft = weightTickToScrollLeft(initialTick)
  const initialDisplay = kgToDisplay(weightFineTickToKg(initialTick))

  const [scrollLeft, setScrollLeft] = useState(initialLeft)
  const [displayValue, setDisplayValue] = useState(initialDisplay)
  const [snapAnimating, setSnapAnimating] = useState(false)
  const [userScrolling, setUserScrolling] = useState(false)

  const scrollLeftRef = useRef(initialLeft)
  const lastCommittedTickRef = useRef(initialTick)
  const dragStartTickRef = useRef(initialTick)
  const lastPreviewTickRef = useRef(initialTick)
  const draggingRef = useRef(false)
  const skipExternalSyncRef = useRef(false)
  const wasActiveRef = useRef(active)
  const snapTimerRef = useRef(null)

  const syncToTick = useCallback(
    (tick, animate = false) => {
      const clampedTick = clamp(tick, 0, WEIGHT_RULER_FINE_TICK_COUNT - 1)
      const left = weightTickToScrollLeft(clampedTick)
      const kg = weightFineTickToKg(clampedTick)
      scrollLeftRef.current = left
      lastCommittedTickRef.current = clampedTick
      lastPreviewTickRef.current = clampedTick
      setUserScrolling(false)
      setScrollLeft(left)
      setDisplayValue(kgToDisplay(kg))
      if (animate) {
        setSnapAnimating(true)
        setTimeout(() => setSnapAnimating(false), 280)
      }
    },
    [kgToDisplay]
  )

  const snapToNearestTick = useCallback(() => {
    if (snapTimerRef.current) {
      clearTimeout(snapTimerRef.current)
      snapTimerRef.current = null
    }
    draggingRef.current = false

    let tick = weightScrollLeftToTick(scrollLeftRef.current)
    if (maxDeltaPerGesture != null) {
      const startKg = weightFineTickToKg(dragStartTickRef.current)
      const kg = clamp(
        weightFineTickToKg(tick),
        startKg - maxDeltaPerGesture,
        startKg + maxDeltaPerGesture
      )
      tick = weightKgToFineTick(kg)
    }

    const changed = tick !== lastCommittedTickRef.current
    skipExternalSyncRef.current = true
    syncToTick(tick, true)
    onChange(kgToOnChangeValue(weightFineTickToKg(tick)))
    if (changed) vibrate()
  }, [maxDeltaPerGesture, syncToTick, onChange, kgToOnChangeValue, vibrate])

  const scheduleSnap = useCallback(() => {
    if (snapTimerRef.current) clearTimeout(snapTimerRef.current)
    snapTimerRef.current = setTimeout(() => {
      snapTimerRef.current = null
      snapToNearestTick()
    }, 100)
  }, [snapToNearestTick])

  useEffect(() => {
    const kg = clamp(valueToKg(value), WEIGHT_RULER_FINE_MIN_KG, WEIGHT_MAX_KG)
    syncToTick(weightKgToFineTick(kg), false)
    const timer = setTimeout(() => syncToTick(weightKgToFineTick(kg), false), 100)
    return () => clearTimeout(timer)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [unit])

  useEffect(() => {
    if (draggingRef.current || userScrolling) return
    if (skipExternalSyncRef.current) {
      skipExternalSyncRef.current = false
      return
    }
    const kg = clamp(valueToKg(value), WEIGHT_RULER_FINE_MIN_KG, WEIGHT_MAX_KG)
    syncToTick(weightKgToFineTick(kg), false)
  }, [value, unit, userScrolling, syncToTick, valueToKg])

  useEffect(() => {
    if (active && !wasActiveRef.current) {
      syncToTick(lastCommittedTickRef.current, false)
    }
    if (!active && wasActiveRef.current && draggingRef.current) {
      snapToNearestTick()
    }
    wasActiveRef.current = active
  }, [active, syncToTick, snapToNearestTick])

  useEffect(
    () => () => {
      if (snapTimerRef.current) clearTimeout(snapTimerRef.current)
    },
    []
  )

  const onDragStart = useCallback(() => {
    if (snapTimerRef.current) clearTimeout(snapTimerRef.current)
    draggingRef.current = true
    setUserScrolling(true)
    setSnapAnimating(false)
    dragStartTickRef.current = lastCommittedTickRef.current
  }, [])

  const onScroll = useCallback(
    (e) => {
      const left = e.detail.scrollLeft || 0
      scrollLeftRef.current = left
      const tick = weightScrollLeftToTick(left)
      if (tick !== lastPreviewTickRef.current) {
        lastPreviewTickRef.current = tick
        setDisplayValue(kgToDisplay(weightFineTickToKg(tick)))
      }
    },
    [kgToDisplay]
  )

  const onScrollEnd = useCallback(() => {
    scheduleSnap()
  }, [scheduleSnap])

  const unitLabel = isKg ? '公斤' : '磅'
  const displayText = Number.isFinite(Number(displayValue))
    ? Number(displayValue).toFixed(1)
    : WEIGHT_DEFAULT_KG.toFixed(1)
  const scrollProps = userScrolling ? {} : { scrollLeft }
  const weightKgBlocks = useMemo(
    () => Array.from({ length: Math.ceil(WEIGHT_RULER_FINE_TICK_COUNT / 5) }, (_, blockIdx) => blockIdx),
    []
  )

  return (
    <View className="precision-ruler">
      <View className="precision-ruler__value">
        <Text className="precision-ruler__num">{displayText}</Text>
        <Text className="precision-ruler__unit">{unitLabel}</Text>
      </View>

      <View className="precision-ruler__box">
        <View className="precision-ruler__pointer">
          <View className="precision-ruler__pointer-dot" />
          <View className="precision-ruler__pointer-line" />
        </View>

        <ScrollView
          className="precision-ruler__scroll"
          scrollX
          enhanced
          bounces
          showScrollbar={false}
          scrollWithAnimation={snapAnimating}
          {...scrollProps}
          onDragStart={onDragStart}
          onScroll={onScroll}
          onScrollEnd={onScrollEnd}
          catchTouchMove={() => {}}
        >
          <View
            style={{
              display: 'flex',
              flexDirection: 'row',
              height: '100%',
              alignItems: 'flex-start',
              margin: 0,
              padding: 0,
            }}
          >
            <View style={{ width: `${sidePadPx}PX`, flexShrink: 0, margin: 0, padding: 0 }} />
            {weightKgBlocks.map((blockIdx) => {
              const startTick = blockIdx * 5
              return (
                <View
                  key={`weight-kg-block-${blockIdx}`}
                  style={{
                    width: `${WEIGHT_RULER_FINE_TICK_WIDTH_PX * 5}PX`,
                    display: 'flex',
                    flexDirection: 'row',
                    flexShrink: 0,
                    margin: 0,
                    padding: 0,
                  }}
                >
                  {[0, 1, 2, 3, 4].map((sub) => {
                    const tickIndex = startTick + sub
                    if (tickIndex >= WEIGHT_RULER_FINE_TICK_COUNT) {
                      return (
                        <View
                          key={`empty-${blockIdx}-${sub}`}
                          style={{ width: `${WEIGHT_RULER_FINE_TICK_WIDTH_PX}PX`, flexShrink: 0, margin: 0, padding: 0 }}
                        />
                      )
                    }
                    const isMajorTick = tickIndex % 5 === 0
                    const displayKg = WEIGHT_RULER_FINE_MIN_KG + Math.floor(tickIndex / 5)
                    return (
                      <View
                        key={`weight-fine-tick-${tickIndex}`}
                        style={{
                          width: `${WEIGHT_RULER_FINE_TICK_WIDTH_PX}PX`,
                          display: 'flex',
                          flexDirection: 'column',
                          alignItems: 'center',
                          flexShrink: 0,
                          boxSizing: 'border-box',
                          margin: 0,
                          padding: 0,
                        }}
                      >
                        <View
                          style={{
                            width: '1PX',
                            height: isMajorTick ? '24PX' : '14PX',
                            backgroundColor: '#D8D8D8',
                          }}
                        />
                        {isMajorTick ? (
                          <Text
                            style={{
                              fontSize: '12PX',
                              color: '#999999',
                              marginTop: '6PX',
                              transform: 'scale(0.9)',
                            }}
                          >
                            {displayKg}
                          </Text>
                        ) : null}
                      </View>
                    )
                  })}
                </View>
              )
            })}
            <View style={{ width: `${sidePadPx}PX`, flexShrink: 0, margin: 0, padding: 0 }} />
          </View>
        </ScrollView>
      </View>
    </View>
  )
}

export default function OnboardingPage() {
  const [step, setStep] = useState(0)
  const [heightUnit, setHeightUnit] = useState('cm')
  const [heightCm, setHeightCm] = useState(HEIGHT_DEFAULT_CM)
  const [gender, setGender] = useState('female')
  const years = useMemo(() => {
    const maxYear = new Date().getFullYear()
    return Array.from({ length: maxYear - BIRTH_YEAR_MIN + 1 }, (_, i) => BIRTH_YEAR_MIN + i)
  }, [])
  const months = useMemo(() => Array.from({ length: 12 }, (_, i) => i + 1), [])
  const days = useMemo(() => Array.from({ length: 31 }, (_, i) => i + 1), [])
  const [birthday, setBirthday] = useState(BIRTH_DEFAULT_INDEX)
  const [weightUnit, setWeightUnit] = useState('kg')
  const [weightKg, setWeightKg] = useState(WEIGHT_DEFAULT_KG)
  const [goalLossKg, setGoalLossKg] = useState(DEFAULT_GOAL_LOSS_KG)
  const [goalLossInput, setGoalLossInput] = useState(String(DEFAULT_GOAL_LOSS_KG))
  const [goalPeriodKey, setGoalPeriodKey] = useState(DEFAULT_GOAL_PERIOD_KEY)
  const [maxStepReached, setMaxStepReached] = useState(0)
  const [continuePressed, setContinuePressed] = useState(false)
  const lastVibrateTs = useRef(0)

  useEffect(() => {
    setMaxStepReached((prev) => Math.max(prev, step))
  }, [step])

  useEffect(() => {
    try {
      if (Taro.getStorageSync(STORAGE_ONBOARDING_DONE)) return
      const draft = Taro.getStorageSync('onboardingDraft')
      if (!draft || typeof draft !== 'object') return
      if (draft.heightCm != null) setHeightCm(Number(draft.heightCm))
      if (draft.weightKg != null) setWeightKg(Number(draft.weightKg))
      if (draft.gender != null) setGender(draft.gender)
      if (Array.isArray(draft.birthday)) setBirthday(draft.birthday)
      if (draft.goalLossKg != null) {
        const kg = parseGoalLossKgInput(draft.goalLossKg)
        setGoalLossKg(kg)
        setGoalLossInput(draft.goalLossInput != null ? String(draft.goalLossInput) : String(kg))
      }
      if (draft.goalPeriodKey != null && GOAL_PERIOD_OPTIONS.some((o) => o.key === draft.goalPeriodKey)) {
        setGoalPeriodKey(draft.goalPeriodKey)
      }
      if (draft.heightUnit != null) setHeightUnit(draft.heightUnit)
      if (draft.weightUnit != null) setWeightUnit(draft.weightUnit)
      if (draft.step != null) {
        const savedStep = Number(draft.step)
        if (Number.isFinite(savedStep) && savedStep >= 0 && savedStep < TOTAL_STEPS) {
          setStep(savedStep)
          setMaxStepReached(savedStep)
        }
      }
    } catch (e) {
      // ignore
    }
  }, [])

  const welcomeCopyStyle = useMemo(() => {
    try {
      const info = typeof Taro.getWindowInfo === 'function' ? Taro.getWindowInfo() : Taro.getSystemInfoSync()
      const windowWidth = info.windowWidth || 375
      const safeTop = info.statusBarHeight ?? info.safeArea?.top ?? 44
      const topRpx = pxToRpx(safeTop + WELCOME_TEXT_TOP_OFFSET_PX, windowWidth)
      const leftRpx = pxToRpx(WELCOME_TEXT_LEFT_PX, windowWidth)
      const rightRpx = pxToRpx(WELCOME_TEXT_SIDE_PX, windowWidth)
      return {
        position: 'absolute',
        left: `${leftRpx}rpx`,
        right: `${rightRpx}rpx`,
        top: `${topRpx}rpx`,
        zIndex: 10,
      }
    } catch (e) {
      return {
        position: 'absolute',
        left: `${pxToRpx(WELCOME_TEXT_LEFT_PX)}rpx`,
        right: `${pxToRpx(WELCOME_TEXT_SIDE_PX)}rpx`,
        top: `${pxToRpx(44 + WELCOME_TEXT_TOP_OFFSET_PX)}rpx`,
        zIndex: 10,
      }
    }
  }, [])

  const paceAssessmentText = getPaceAssessmentText(goalPeriodKey, goalLossKg)
  const goalPeriodLabel = getGoalPeriodLabel(goalPeriodKey)
  const goalPeriodCard = getGoalPeriodCardMeta(goalPeriodKey)
  const analysisTitleLines = useMemo(() => splitAnalysisTitleLines(paceAssessmentText), [paceAssessmentText])

  const analysisPageStyles = useMemo(() => {
    let ww = 375
    try {
      const info = typeof Taro.getWindowInfo === 'function' ? Taro.getWindowInfo() : Taro.getSystemInfoSync()
      ww = info.windowWidth || 375
    } catch (e) {
      // keep defaults
    }
    const rpx = (px) => `${pxToRpx(px, ww)}rpx`
    return {
      titleWrap: {
        top: rpx(ANALYSIS_TITLE_TOP_PX),
        left: rpx(Math.max(0, PAGE_SIDE_PX - ANALYSIS_TITLE_SHIFT_LEFT_PX)),
        right: rpx(PAGE_SIDE_PX),
        paddingLeft: rpx(48),
      },
      titleText: {
        fontSize: rpx(ANALYSIS_TITLE_FONT_PX),
        lineHeight: rpx(ANALYSIS_TITLE_LINE_HEIGHT_PX),
        color: '#47243A',
        fontWeight: 'bold',
        display: 'block',
      },
      card: {
        top: rpx(ANALYSIS_CARD_TOP_PX),
        left: rpx(ANALYSIS_CARD_LEFT_PX),
        width: rpx(ANALYSIS_CARD_WIDTH_PX),
        paddingTop: rpx(ANALYSIS_CARD_PADDING_TOP_PX),
        paddingBottom: rpx(ANALYSIS_CARD_PADDING_BOTTOM_PX),
      },
      predictLabel: {
        display: 'block',
        textAlign: 'center',
        fontSize: rpx(ANALYSIS_PREDICT_LABEL_FONT_PX),
        color: '#333333',
        fontWeight: 'bold',
        marginTop: rpx(ANALYSIS_PREDICT_LABEL_MARGIN_TOP_PX),
      },
      bigDate: {
        display: 'block',
        textAlign: 'center',
        marginTop: rpx(ANALYSIS_BIG_DATE_MARGIN_TOP_PX),
        fontSize: rpx(ANALYSIS_BIG_DATE_FONT_PX),
        lineHeight: rpx(ANALYSIS_BIG_DATE_FONT_PX),
        color: ANALYSIS_HIGHLIGHT_COLOR,
        fontWeight: 'bold',
        whiteSpace: 'nowrap',
      },
    }
  }, [])

  const onboardingLayout = useMemo(() => {
    const buildLayout = (ww, safeBottom = 0, screenH = CANVAS_H) => {
      const canvasOffsetPx = Math.max(0, (ww - CANVAS_W) / 2)
      const fixedLeftPx = canvasOffsetPx + PAGE_SIDE_PX
      const fixedLeftRpx = pxToRpx(fixedLeftPx, ww)
      const continueBtnWidthRpx = pxToRpx(CONTINUE_BTN_WIDTH_PX, ww)
      const continueBtnHeightRpx = pxToRpx(CONTINUE_BTN_HEIGHT_PX, ww)
      const continueBtnTextRpx = pxToRpx(20, ww)

      const welcomeBtnBottomPx = WELCOME_BTN_BOTTOM_BASE_PX + safeBottom
      let questionBtnBottomPx = QUESTION_BTN_BOTTOM_BASE_PX + safeBottom
      if (step === 6) questionBtnBottomPx = Math.max(0, questionBtnBottomPx - ANALYSIS_BTN_EXTRA_DOWN_PX)
      const genderListBottomPx = questionBtnBottomPx + QUESTION_BTN_HEIGHT_PX + GENDER_LIST_GAP_ABOVE_BTN_PX
      const belowCanvasPx = Math.max(0, screenH - CANVAS_H)
      const genderCanvasBottomPx = genderListBottomPx - belowCanvasPx
      const bottomInfoCardBottomPx =
        questionBtnBottomPx + QUESTION_BTN_HEIGHT_PX + BOTTOM_INFO_CARD_GAP_ABOVE_BTN_PX
      const analysisPrivacyBottomPx =
        questionBtnBottomPx + QUESTION_BTN_HEIGHT_PX + ANALYSIS_PRIVACY_GAP_ABOVE_BTN_PX
      const privacyFontRpx = pxToRpx(ANALYSIS_PRIVACY_FONT_PX, ww)
      const privacyLineRpx = pxToRpx(ANALYSIS_PRIVACY_FONT_PX + 8, ww)

      const welcomeBtnStyle = {
        position: 'fixed',
        bottom: `${pxToRpx(welcomeBtnBottomPx, ww)}rpx`,
        left: `${fixedLeftRpx}rpx`,
        width: `${continueBtnWidthRpx}rpx`,
        height: `${continueBtnHeightRpx}rpx`,
        zIndex: 200,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
      }

      return {
        welcomeBtnStyle,
        questionBtnCoverStyle: {
          position: 'fixed',
          bottom: `${pxToRpx(questionBtnBottomPx, ww)}rpx`,
          left: `${fixedLeftRpx}rpx`,
          width: `${continueBtnWidthRpx}rpx`,
          height: `${continueBtnHeightRpx}rpx`,
          backgroundColor: continuePressed ? '#E8649E' : '#FF75B3',
          borderRadius: `${continueBtnHeightRpx}rpx`,
          zIndex: 9999,
          opacity: continuePressed ? 0.94 : 1,
        },
        bottomInfoCardStyle: {
          position: 'fixed',
          bottom: `${pxToRpx(bottomInfoCardBottomPx, ww)}rpx`,
          left: `${fixedLeftRpx}rpx`,
          width: `${continueBtnWidthRpx}rpx`,
          zIndex: 9998,
        },
        questionBtnCoverTextStyle: {
          color: '#FFFFFF',
          fontSize: `${continueBtnTextRpx}rpx`,
          fontWeight: 'bold',
          textAlign: 'center',
          width: `${continueBtnWidthRpx}rpx`,
          height: `${continueBtnHeightRpx}rpx`,
          lineHeight: `${continueBtnHeightRpx}rpx`,
        },
        analysisPrivacyCoverStyle: {
          position: 'fixed',
          bottom: `${pxToRpx(analysisPrivacyBottomPx, ww)}rpx`,
          left: `${fixedLeftRpx}rpx`,
          width: `${continueBtnWidthRpx}rpx`,
          zIndex: 9998,
        },
        analysisPrivacyTextStyle: {
          color: '#999999',
          fontSize: `${privacyFontRpx}rpx`,
          lineHeight: `${privacyLineRpx}rpx`,
          textAlign: 'center',
          width: `${continueBtnWidthRpx}rpx`,
          whiteSpace: 'pre-wrap',
        },
        genderOptionsStyle: {
          position: 'absolute',
          left: `${PAGE_SIDE_PX}PX`,
          width: `${CONTINUE_BTN_WIDTH_PX}PX`,
          bottom: `${genderCanvasBottomPx}PX`,
          zIndex: 10,
        },
      }
    }

    try {
      const info = typeof Taro.getWindowInfo === 'function' ? Taro.getWindowInfo() : Taro.getSystemInfoSync()
      const ww = info.windowWidth || 375
      const wh = info.windowHeight || CANVAS_H
      let safeBottom = 0
      if (info.safeAreaInsets?.bottom != null) safeBottom = info.safeAreaInsets.bottom
      else if (info.safeArea && info.screenHeight) safeBottom = Math.max(0, info.screenHeight - info.safeArea.bottom)
      return buildLayout(ww, safeBottom, wh)
    } catch (e) {
      return buildLayout(375, 0, CANVAS_H)
    }
  }, [step, continuePressed])

  const vibrateLight = useCallback(() => {
    const now = Date.now()
    if (now - lastVibrateTs.current < VIBRATE_GAP_MS) return
    lastVibrateTs.current = now
    try {
      Taro.vibrateShort({ type: 'light' })
    } catch (e) {
      // ignore
    }
  }, [])

  const profileStepIndex = Math.max(0, step - 1)
  const progressPct = step === 0 ? 0 : Math.round(((profileStepIndex + 1) / PROFILE_STEPS) * 100)

  const heightRange = useMemo(
    () =>
      heightUnit === 'cm'
        ? { min: HEIGHT_MIN_CM, max: HEIGHT_MAX_CM, step: 1, majorEvery: 10, unit: '厘米' }
        : { min: 4.3, max: 7.5, step: 0.1, majorEvery: 5, unit: '英尺' },
    [heightUnit]
  )

  const weightRange = useMemo(
    () =>
      weightUnit === 'kg'
        ? { min: WEIGHT_MIN_KG, max: WEIGHT_MAX_KG, step: 0.1, majorEvery: 10, unit: '公斤' }
        : { min: 77, max: 330, step: 0.2, majorEvery: 10, unit: '磅' },
    [weightUnit]
  )

  const heightDisplay = useMemo(
    () => (heightUnit === 'cm' ? heightCm : Number((heightCm / 30.48).toFixed(1))),
    [heightCm, heightUnit]
  )

  const weightDisplay = useMemo(
    () =>
      weightUnit === 'kg'
        ? Number(Number(weightKg).toFixed(1))
        : Number((Number(weightKg) * 2.20462).toFixed(1)),
    [weightKg, weightUnit]
  )

  const bmi = useMemo(() => calcBMI(heightCm, weightKg), [heightCm, weightKg])
  const bmiInfo = useMemo(() => bmiStatus(bmi), [bmi])

  const plan = useMemo(() => {
    const healthyTarget = Number((22 * (heightCm / 100) * (heightCm / 100)).toFixed(1))
    const targetKg = Math.max(45.7, Math.min(weightKg - 1, healthyTarget))
    const startWeight = Number(weightKg.toFixed(1))
    const goalLoss = Number((startWeight - targetKg).toFixed(1))
    const finalWeight = Number((startWeight - goalLoss).toFixed(1))
    const predictDate = addCalendarPeriod(new Date(), goalPeriodKey)
    const dateMonth = predictDate.getMonth() + 1
    const dateDay = predictDate.getDate()
    return {
      startWeight,
      goalLoss,
      targetKg: finalWeight,
      finalWeight,
      goalLossKg,
      goalPeriodKey,
      goalPeriodLabel,
      predictDate,
      dateText: formatDateLabel(predictDate),
      dateMonth,
      dateDay,
    }
  }, [heightCm, weightKg, goalLossKg, goalPeriodKey, goalPeriodLabel])

  const saveOnboardingDraft = useCallback(
    (patch = {}) => {
      try {
        Taro.setStorageSync('onboardingDraft', {
          heightCm,
          weightKg,
          gender,
          birthday,
          goalLossKg,
          goalLossInput,
          goalPeriodKey,
          paceScaleVersion: PACE_SCALE_VERSION,
          heightUnit,
          weightUnit,
          step,
          ...patch,
        })
      } catch (e) {
        // ignore
      }
    },
    [heightCm, weightKg, gender, birthday, goalLossKg, goalLossInput, goalPeriodKey, heightUnit, weightUnit, step]
  )

  const onHeightChange = useCallback(
    (v) => {
      const nextCm = heightUnit === 'cm' ? Math.round(v) : Math.round(v * 30.48)
      const clamped = clamp(nextCm, HEIGHT_MIN_CM, HEIGHT_MAX_CM)
      setHeightCm(clamped)
      saveOnboardingDraft({ heightCm: clamped })
    },
    [heightUnit, saveOnboardingDraft]
  )

  const onWeightChange = useCallback(
    (v) => {
      const kg = weightUnit === 'kg' ? v : v * 0.45359237
      const clamped = Number(kg.toFixed(1))
      setWeightKg(clamped)
      saveOnboardingDraft({ weightKg: clamped })
    },
    [weightUnit, saveOnboardingDraft]
  )

  const onGoalLossInput = useCallback(
    (e) => {
      const raw = e.detail.value ?? ''
      setGoalLossInput(raw)
      const parsed = parseGoalLossKgInput(raw)
      setGoalLossKg(parsed)
      saveOnboardingDraft({ goalLossKg: parsed, goalLossInput: raw })
    },
    [saveOnboardingDraft]
  )

  const onGoalLossBlur = useCallback(() => {
    const normalized = parseGoalLossKgInput(goalLossInput)
    setGoalLossKg(normalized)
    const text = formatGoalLossDisplay(normalized)
    setGoalLossInput(text)
    saveOnboardingDraft({ goalLossKg: normalized, goalLossInput: text })
  }, [goalLossInput, saveOnboardingDraft])

  const onGoalPeriodSelect = useCallback(
    (key) => {
      setGoalPeriodKey(key)
      saveOnboardingDraft({ goalPeriodKey: key })
      vibrateLight()
    },
    [saveOnboardingDraft, vibrateLight]
  )

  const continueNext = useCallback(() => {
    const resolvedBirthday = step === 3 ? normalizeBirthdayIndices(birthday, years, months) : birthday
    if (step === 3) {
      setBirthday(resolvedBirthday)
    }
    if (step === 5) {
      const normalized = parseGoalLossKgInput(goalLossInput)
      setGoalLossKg(normalized)
      setGoalLossInput(formatGoalLossDisplay(normalized))
      saveOnboardingDraft({
        goalLossKg: normalized,
        goalLossInput: formatGoalLossDisplay(normalized),
        goalPeriodKey,
      })
    } else {
      saveOnboardingDraft()
    }

    if (step < TOTAL_STEPS - 1) {
      setStep((s) => s + 1)
      return
    }

    const birthIndices = resolvedBirthday
    const birthYear = years[birthIndices[0]]
    const birthMonth = months[birthIndices[1]]
    const maxDay = getDaysInMonth(birthYear, birthMonth)
    const birthDay = Math.min(days[birthIndices[2]], maxDay)

    try {
      Taro.setStorageSync(STORAGE_ONBOARDING_DONE, true)
      Taro.setStorageSync('userBodyData', {
        height: heightCm,
        weight: weightKg,
        sex: gender,
        birthYear,
        birthMonth,
        birthDay,
        targetWeight: plan.targetKg,
        goalLossKg,
        goalPeriodKey,
        goalPeriodLabel: plan.goalPeriodLabel,
      })
      Taro.setStorageSync('hasSetBodyData', true)
      Taro.removeStorageSync('onboardingDraft')
    } catch (e) {
      // ignore
    }
    Taro.switchTab({ url: '/pages/index/index' })
  }, [step, heightCm, weightKg, gender, birthday, years, months, days, plan.targetKg, plan.goalPeriodLabel, goalLossInput, goalPeriodKey, goalLossKg, saveOnboardingDraft])

  const goBack = useCallback(() => {
    if (step === 0) return
    setStep((s) => s - 1)
  }, [step])

  const onBirthdayChange = useCallback((e) => {
    const next = e.detail.value
    if (!Array.isArray(next)) return
    setBirthday(next.map((n) => Number(n)))
  }, [])

  const unitToggleStyle = {
    display: 'flex',
    flexDirection: 'row',
    backgroundColor: '#FFFFFF',
    borderRadius: '20PX',
    padding: '2PX',
    border: '1PX solid #FF75B3',
  }

  return (
    <View className="onboarding-root" catchTouchMove={blockPageTouchMove}>
      {step !== 0 ? (
        <Image className="fullscreen-bg" src={flowBg} mode="aspectFill" showMenuByLongpress={false} />
      ) : null}

      <View className="content-overlay" catchTouchMove={blockPageTouchMove} style={{ position: 'relative' }}>
        {step === 0 && (
          <View className="ob-step ob-step--welcome">
            <Image className="ob-welcome-bg" src={welcomeFullscreen} mode="scaleToFill" showMenuByLongpress={false} />
            <View className="ob-welcome-copy" style={welcomeCopyStyle}>
              <Text className="ob-welcome-line ob-welcome-line--1">Hi～欢迎来到元气运动薄！</Text>
              <Text className="ob-welcome-line ob-welcome-line--2">为了更准确了解你的健康情况，</Text>
              <Text className="ob-welcome-line ob-welcome-line--3">让我们一起来完成一些简单的问题</Text>
            </View>
          </View>
        )}

        {maxStepReached >= 1 && (
          <View className="ob-question-canvas ob-step-layer" style={obStepLayerStyle(step === 1)}>
            <TopNavBar progress={progressPct} onBack={goBack} />
            <QuestionHeader text="请选择你的身高" />
            <View
              style={{
                position: 'absolute',
                top: `${HEIGHT_TOGGLE_TOP_PX}PX`,
                left: '50%',
                transform: 'translateX(-50%)',
                ...unitToggleStyle,
              }}
            >
              <View
                onClick={() => {
                  vibrateLight()
                  setHeightUnit('cm')
                }}
                style={{
                  backgroundColor: heightUnit === 'cm' ? '#FF75B3' : 'transparent',
                  padding: '6PX 16PX',
                  borderRadius: '18PX',
                }}
              >
                <Text style={{ color: heightUnit === 'cm' ? '#FFFFFF' : '#47243A', fontSize: '14PX' }}>厘米</Text>
              </View>
              <View
                onClick={() => {
                  vibrateLight()
                  setHeightUnit('ft')
                }}
                style={{
                  backgroundColor: heightUnit === 'ft' ? '#FF75B3' : 'transparent',
                  padding: '6PX 16PX',
                  borderRadius: '18PX',
                }}
              >
                <Text style={{ color: heightUnit === 'ft' ? '#FFFFFF' : '#47243A', fontSize: '14PX' }}>英尺</Text>
              </View>
            </View>
            <View
              className="ob-height-ruler-wrap"
              style={{
                position: 'absolute',
                top: `${HEIGHT_RULER_TOP_PX}PX`,
                left: '0',
                width: '375PX',
              }}
            >
              <PrecisionRuler
                key={`height-ruler-${heightUnit}`}
                active={step === 1}
                min={heightRange.min}
                max={heightRange.max}
                step={heightRange.step}
                majorEvery={heightRange.majorEvery}
                unit={heightRange.unit}
                value={heightDisplay}
                onChange={onHeightChange}
                vibrate={vibrateLight}
                tickGap={RULER_TICK_GAP}
                maxDeltaPerGesture={HEIGHT_MAX_SWIPE_CM}
              />
            </View>
          </View>
        )}

        {maxStepReached >= 2 && (
          <View className="ob-question-canvas ob-step-layer" style={obStepLayerStyle(step === 2)}>
            <TopNavBar progress={progressPct} onBack={goBack} />
            <QuestionHeader text="请选择你的性别" />
            <View style={onboardingLayout.genderOptionsStyle}>
              {GENDERS.map((g, idx) => (
                <View
                  key={g.key}
                  onClick={() => setGender(g.key)}
                  style={{
                    height: '72PX',
                    borderRadius: '16PX',
                    backgroundColor: '#FFFFFF',
                    border: gender === g.key ? '2PX solid #FF75B3' : '2PX solid transparent',
                    display: 'flex',
                    flexDirection: 'row',
                    alignItems: 'center',
                    padding: '0 20PX',
                    boxSizing: 'border-box',
                    width: '100%',
                    marginBottom: idx < GENDERS.length - 1 ? `${GENDER_OPTION_GAP_PX}PX` : '0',
                  }}
                >
                  <View
                    style={{
                      width: '40PX',
                      height: '40PX',
                      borderRadius: '20PX',
                      backgroundColor: '#F8F8FA',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      fontSize: '22PX',
                      color: g.iconColor,
                      flexShrink: 0,
                    }}
                  >
                    <Text>{g.icon}</Text>
                  </View>
                  <Text
                    style={{
                      marginLeft: '16PX',
                      fontSize: '20PX',
                      fontWeight: 'bold',
                      color: '#47243A',
                      whiteSpace: 'nowrap',
                    }}
                  >
                    {g.label}
                  </Text>
                </View>
              ))}
            </View>
          </View>
        )}

        {maxStepReached >= 3 && (
          <View className="ob-step-layer-host" style={obStepLayerStyle(step === 3)}>
            <BirthdayPickerStep
              progressPct={progressPct}
              onBack={goBack}
              years={years}
              months={months}
              days={days}
              birthday={birthday}
              onBirthdayChange={onBirthdayChange}
            />
          </View>
        )}

        {step === 4 && (
          <View className="ob-question-canvas ob-step-layer" style={obStepLayerStyle(true)}>
            <TopNavBar progress={progressPct} onBack={goBack} />
            <QuestionHeader text="您的当前体重是多少？" />
            <View
              style={{
                position: 'absolute',
                top: `${WEIGHT_TOGGLE_TOP_PX}PX`,
                left: '50%',
                transform: 'translateX(-50%)',
                ...unitToggleStyle,
              }}
            >
              <View
                onClick={() => {
                  vibrateLight()
                  setWeightUnit('kg')
                }}
                style={{
                  backgroundColor: weightUnit === 'kg' ? '#FF75B3' : 'transparent',
                  padding: '6PX 16PX',
                  borderRadius: '18PX',
                }}
              >
                <Text style={{ color: weightUnit === 'kg' ? '#FFFFFF' : '#47243A', fontSize: '14PX' }}>公斤</Text>
              </View>
              <View
                onClick={() => {
                  vibrateLight()
                  setWeightUnit('lb')
                }}
                style={{
                  backgroundColor: weightUnit === 'lb' ? '#FF75B3' : 'transparent',
                  padding: '6PX 16PX',
                  borderRadius: '18PX',
                }}
              >
                <Text style={{ color: weightUnit === 'lb' ? '#FFFFFF' : '#47243A', fontSize: '14PX' }}>磅</Text>
              </View>
            </View>
            <View
              className="ob-height-ruler-wrap ob-weight-ruler-wrap"
              style={{
                position: 'absolute',
                top: `${WEIGHT_RULER_TOP_PX}PX`,
                left: '0',
                width: '375PX',
              }}
            >
              <WeightRuler
                key={`weight-ruler-${weightUnit}`}
                active={step === 4}
                unit={weightUnit}
                value={weightDisplay}
                onChange={onWeightChange}
                vibrate={vibrateLight}
                maxDeltaPerGesture={WEIGHT_MAX_SWIPE_KG}
              />
            </View>
          </View>
        )}

        {step === 4 ? (
          <View style={{ ...onboardingLayout.bottomInfoCardStyle, ...bottomInfoCardVisualStyle }}>
            <View style={{ display: 'flex', flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
              <Text
                style={{
                  fontSize: `${BOTTOM_INFO_CARD_TITLE_SIZE_PX}PX`,
                  fontWeight: 'bold',
                  color: BOTTOM_INFO_CARD_TITLE_COLOR,
                }}
              >
                您的BMI: {bmi}
              </Text>
              <View style={{ backgroundColor: '#4CD964', padding: '4PX 12PX', borderRadius: '12PX' }}>
                <Text style={{ color: '#FFFFFF', fontSize: '14PX', fontWeight: 'bold' }}>{bmiInfo.label}</Text>
              </View>
            </View>
            <Text
              style={{
                display: 'block',
                marginTop: `${BOTTOM_INFO_CARD_TEXT_GAP_PX}PX`,
                fontSize: `${BOTTOM_INFO_CARD_DESC_SIZE_PX}PX`,
                color: BOTTOM_INFO_CARD_DESC_COLOR,
                fontWeight: '500',
              }}
            >
              {bmiInfo.msg}
            </Text>
          </View>
        ) : null}

        {step === 5 && (
          <View className="ob-question-canvas ob-step-layer" style={obStepLayerStyle(true)}>
            <TopNavBar progress={progressPct} onBack={goBack} />
            <QuestionHeader text="你希望多快达成目标？" />
            <View
              style={{
                position: 'absolute',
                top: `${PACE_CONTENT_TOP_PX}PX`,
                left: '0',
                width: '375PX',
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                boxSizing: 'border-box',
                zIndex: 10,
              }}
            >
              <View style={{ backgroundColor: '#4CD964', padding: '4PX 12PX', borderRadius: '12PX' }}>
                <Text style={{ color: '#FFFFFF', fontSize: '14PX', fontWeight: 'bold' }}>减重</Text>
              </View>
              <View
                style={{
                  width: '375PX',
                  height: '64PX',
                  position: 'relative',
                  marginTop: '8PX',
                }}
              >
                <Input
                  type="digit"
                  value={goalLossInput}
                  onInput={onGoalLossInput}
                  onBlur={onGoalLossBlur}
                  maxlength={5}
                  style={{
                    position: 'absolute',
                    left: '50%',
                    transform: 'translateX(-50%)',
                    fontSize: '56PX',
                    fontWeight: '900',
                    color: '#2B1A28',
                    width: '120PX',
                    height: '64PX',
                    lineHeight: '64PX',
                    textAlign: 'center',
                    padding: 0,
                    margin: 0,
                  }}
                />
                <Text
                  style={{
                    position: 'absolute',
                    left: '50%',
                    marginLeft: '64PX',
                    bottom: '10PX',
                    fontSize: '18PX',
                    color: '#2B1A28',
                    fontWeight: 'bold',
                  }}
                >
                  公斤
                </Text>
              </View>
              <Text style={{ fontSize: '16PX', color: '#8B6E7A', marginTop: '8PX' }}>{goalPeriodLabel}</Text>
              <View
                style={{
                  display: 'flex',
                  flexDirection: 'row',
                  alignItems: 'center',
                  justifyContent: 'center',
                  marginTop: '16PX',
                }}
              >
                {GOAL_PERIOD_OPTIONS.map((option, idx) => {
                  const selected = goalPeriodKey === option.key
                  return (
                    <View
                      key={option.key}
                      onClick={() => onGoalPeriodSelect(option.key)}
                      style={{
                        backgroundColor: selected ? '#FF75B3' : '#FFFFFF',
                        border: selected ? '1PX solid #FF75B3' : '1PX solid #FF75B3',
                        borderRadius: '16PX',
                        padding: '6PX 14PX',
                        marginLeft: idx === 0 ? '0' : '10PX',
                      }}
                    >
                      <Text
                        style={{
                          fontSize: '14PX',
                          color: selected ? '#FFFFFF' : '#47243A',
                          fontWeight: 'bold',
                        }}
                      >
                        {option.label}
                      </Text>
                    </View>
                  )
                })}
              </View>
            </View>
          </View>
        )}

        {step === 5 ? (
          <View
            style={{
              ...onboardingLayout.bottomInfoCardStyle,
              ...bottomInfoCardVisualStyle,
              display: 'flex',
              flexDirection: 'row',
              alignItems: 'center',
            }}
          >
            <Image
              src={paceStarIcon}
              style={{
                width: `${PACE_STAR_DISPLAY_PX}PX`,
                height: `${PACE_STAR_DISPLAY_PX}PX`,
                flexShrink: 0,
              }}
              mode="aspectFit"
            />
            <View style={{ marginLeft: '16PX', display: 'flex', flexDirection: 'column', flex: 1, minWidth: 0 }}>
              <Text
                style={{
                  fontSize: `${BOTTOM_INFO_CARD_TITLE_SIZE_PX}PX`,
                  fontWeight: 'bold',
                  color: BOTTOM_INFO_CARD_TITLE_COLOR,
                }}
              >
                {goalPeriodCard.difficulty}
              </Text>
              <Text
                style={{
                  display: 'block',
                  marginTop: `${BOTTOM_INFO_CARD_TEXT_GAP_PX}PX`,
                  fontSize: `${BOTTOM_INFO_CARD_DESC_SIZE_PX}PX`,
                  color: BOTTOM_INFO_CARD_DESC_COLOR,
                  fontWeight: '500',
                }}
              >
                {goalPeriodCard.desc}
              </Text>
            </View>
          </View>
        ) : null}

        {step === 6 && (
          <View className="ob-question-canvas">
            <TopNavBar progress={progressPct} onBack={goBack} showProgress={false} />
            <View
              style={{
                position: 'absolute',
                zIndex: 10,
                boxSizing: 'border-box',
                ...analysisPageStyles.titleWrap,
              }}
            >
              <Text style={analysisPageStyles.titleText}>通过我们的分析，</Text>
              <Text style={analysisPageStyles.titleText}>
                <Text>{analysisTitleLines.line2Prefix}</Text>
                <Text style={{ color: ANALYSIS_HIGHLIGHT_COLOR }}>{analysisTitleLines.line2Highlight}</Text>
              </Text>
              <Text style={analysisPageStyles.titleText}>
                <Text style={{ color: ANALYSIS_HIGHLIGHT_COLOR }}>{analysisTitleLines.line3Assessment}</Text>！
              </Text>
            </View>

            <View
              style={{
                position: 'absolute',
                backgroundColor: '#FFFFFF',
                borderRadius: '24PX',
                boxSizing: 'border-box',
                boxShadow: '0 8PX 24PX rgba(0, 0, 0, 0.03)',
                zIndex: 10,
                ...analysisPageStyles.card,
              }}
            >
              <PredictionChartArea
                chartWidth={ANALYSIS_CARD_WIDTH_PX}
                weightLabel={`${plan.finalWeight}公斤`}
                predictDateText={plan.dateText}
              />

              <Text style={analysisPageStyles.predictLabel}>我们预测达到目标的日期是</Text>
              <Text style={analysisPageStyles.bigDate}>{plan.dateText}</Text>
            </View>
          </View>
        )}

        {step === 6 ? (
          <CoverView style={onboardingLayout.analysisPrivacyCoverStyle}>
            <CoverView style={onboardingLayout.analysisPrivacyTextStyle}>
              请放心，你的健康数据仅存储在本地，{'\n'}你可以稍后在设置中更改。
            </CoverView>
          </CoverView>
        ) : null}

        {step === 0 ? (
          <View
            className="continue-btn continue-btn--welcome"
            style={onboardingLayout.welcomeBtnStyle}
            hoverClass="continue-btn--active"
            onClick={continueNext}
          >
            <Text className="continue-btn__text">继续</Text>
          </View>
        ) : (
          <CoverView
            style={onboardingLayout.questionBtnCoverStyle}
            onTouchStart={() => {
              setContinuePressed(true)
              vibrateLight()
            }}
            onTouchEnd={() => setContinuePressed(false)}
            onTouchCancel={() => setContinuePressed(false)}
            onClick={continueNext}
          >
            <CoverView style={onboardingLayout.questionBtnCoverTextStyle}>
              {step === 6 ? '开始我的健康生活' : '继续'}
            </CoverView>
          </CoverView>
        )}
      </View>
    </View>
  )
}
