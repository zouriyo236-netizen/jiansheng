import { View, Text, ScrollView } from '@tarojs/components'
import Taro from '@tarojs/taro'
import { useCallback, useEffect, useMemo, useState } from 'react'
import {
  deleteWeightRecord,
  getWeightLogs,
  getBody,
  getGoals,
  jinToKg,
} from '../../utils/storage'
import { calcBMI, getBmiStatus } from '../../utils/bmiCalc'
import { buildChartSeries } from '../../utils/weightCenter'
import {
  ensurePlanStarted,
  endWeightPlan,
  filterLogsInRange,
  getPlanDay,
  getTabDateRange,
  getWeightPlan,
  computeWeeklyLossKg,
} from '../../utils/weightPlanStorage'
import { useSelectDelete } from '../../hooks/useSelectDelete'
import {
  SelectDeleteHeader,
  SelectDeleteCheckbox,
  SelectDeleteBottomBar,
} from '../../components/SelectDelete'
import '../../components/SelectDelete/selectDelete.scss'
import { AddWeightEntrySheet } from './AddWeightEntrySheet'
import { ModifyPlanSheet } from './ModifyPlanSheet'
import { hideTabBarForOverlay, showTabBarAfterOverlay } from '../../utils/tabBar'
import { OVERLAY_SHELL_STYLE } from '../../utils/overlayShell'
import './weightManageSheet.scss'

const TABS = [
  { key: 'plan', label: '计划' },
  { key: 'week', label: '周' },
  { key: 'month', label: '月' },
  { key: 'year', label: '年' },
]

const PHASE_LEGEND = [
  { key: 'down', label: '体重下降', color: '#00D06C' },
  { key: 'flat', label: '体重不变', color: '#5AC8FA' },
  { key: 'up', label: '体重上升', color: '#FF9500' },
]

const MS_DAY = 86400000

function formatDetailTime(ts) {
  const d = new Date(ts)
  const y = d.getFullYear()
  const m = String(d.getMonth() + 1).padStart(2, '0')
  const day = String(d.getDate()).padStart(2, '0')
  const h = String(d.getHours()).padStart(2, '0')
  const min = String(d.getMinutes()).padStart(2, '0')
  return `${y}.${m}.${day} ${h}:${min}`
}

function formatDeltaKg(currentJin, prevJin) {
  if (prevJin == null) return '0公斤'
  const diff = jinToKg(currentJin - prevJin)
  if (Math.abs(diff) < 0.05) return '0公斤'
  const sign = diff > 0 ? '+' : ''
  return `${sign}${diff.toFixed(1)}公斤`
}

function deltaClass(currentJin, prevJin) {
  if (prevJin == null) return ''
  const diff = currentJin - prevJin
  if (diff < -0.05) return 'wm-detail-item__delta--down'
  if (diff > 0.05) return 'wm-detail-item__delta--up'
  return ''
}

function computePhaseStats(logs) {
  const list = [...(logs || [])].sort((a, b) => a.time - b.time)
  if (!list.length) {
    return {
      downPct: 0,
      flatPct: 0,
      upPct: 0,
      downDays: 0,
      flatDays: 0,
      upDays: 0,
      segments: [],
    }
  }
  if (list.length === 1) {
    return {
      downPct: 0,
      flatPct: 100,
      upPct: 0,
      downDays: 0,
      flatDays: 1,
      upDays: 0,
      segments: [{ color: PHASE_LEGEND[1].color, pct: 100 }],
    }
  }

  let down = 0
  let flat = 0
  let up = 0
  for (let i = 1; i < list.length; i += 1) {
    const diff = list[i].weightJin - list[i - 1].weightJin
    if (diff < -0.05) down += 1
    else if (diff > 0.05) up += 1
    else flat += 1
  }
  const total = down + flat + up
  const pct = (n) => (total ? Math.round((n / total) * 100) : 0)
  const segments = []
  if (down) segments.push({ color: PHASE_LEGEND[0].color, pct: pct(down) })
  if (flat) segments.push({ color: PHASE_LEGEND[1].color, pct: pct(flat) })
  if (up) segments.push({ color: PHASE_LEGEND[2].color, pct: pct(up) })

  return {
    downPct: pct(down),
    flatPct: pct(flat),
    upPct: pct(up),
    downDays: down,
    flatDays: flat,
    upDays: up,
    segments,
  }
}

function getWeightStatus(logs) {
  const list = [...(logs || [])].sort((a, b) => a.time - b.time)
  const recordDays = new Set(list.map((l) => l.dateKey)).size
  if (!list.length) return { label: '暂无记录', recordDays: 0 }
  if (list.length === 1) return { label: '体重不变', recordDays: 1 }
  const diff = list[list.length - 1].weightJin - list[0].weightJin
  if (diff < -0.05) return { label: '体重下降', recordDays }
  if (diff > 0.05) return { label: '体重上升', recordDays }
  return { label: '体重不变', recordDays }
}

function WeightTrendChart({ logs, plan, rangeStart, rangeEnd }) {
  const { actualPath, predictPath, yLabels, xLabels, hasData } = useMemo(() => {
    const filtered = filterLogsInRange(logs, rangeStart, rangeEnd)
    const { points } = buildChartSeries(filtered, 60)
    const startMs = Date.parse(rangeStart.replace(/-/g, '/'))
    const endMs = Date.parse(rangeEnd.replace(/-/g, '/'))
    const span = Math.max(MS_DAY, endMs - startMs)

    const initialKg = plan.initialWeightKg
    const targetKg = plan.targetWeightKg

    const toX = (t) => 24 + ((t - startMs) / span) * 272
    const ys = points.map((p) => jinToKg(p.y))
    const minY = ys.length ? Math.min(...ys, targetKg) - 0.5 : targetKg - 2
    const maxY = ys.length ? Math.max(...ys, initialKg) + 0.5 : initialKg + 2
    const ySpan = Math.max(0.5, maxY - minY)
    const toY = (kg) => 108 - ((kg - minY) / ySpan) * 88

    const actualPath =
      points.length >= 1
        ? points
            .map((p, i) => {
              const x = toX(p.x)
              const y = toY(jinToKg(p.y))
              return `${i === 0 ? 'M' : 'L'} ${x.toFixed(1)} ${y.toFixed(1)}`
            })
            .join(' ')
        : ''

    const predictPts = [
      { t: startMs, kg: initialKg },
      { t: endMs, kg: targetKg },
    ]
    const predictPath = predictPts
      .map((p, i) => {
        const x = toX(p.t)
        const y = toY(p.kg)
        return `${i === 0 ? 'M' : 'L'} ${x.toFixed(1)} ${y.toFixed(1)}`
      })
      .join(' ')

    const yTicks = [maxY, (maxY + minY) / 2, minY].map((v) => v.toFixed(1))
    const xTicks = [rangeStart, rangeEnd].map((k) => {
      const [, m, d] = k.split('-')
      return `${m}.${d}`
    })

    return {
      actualPath,
      predictPath,
      yLabels: yTicks,
      xLabels: xTicks,
      hasData: points.length > 0,
    }
  }, [logs, plan, rangeStart, rangeEnd])

  return (
    <View className="wm-chart">
      <View className="wm-chart__status-row">
        <View className="wm-chart__status-left">
          <Text className="wm-chart__target-val">{plan.targetWeightKg}公斤</Text>
          <Text className="wm-chart__target-hint">目标体重</Text>
        </View>
        <View className="wm-chart__svg-wrap">
          <svg width="100%" height="120" viewBox="0 0 320 120" aria-hidden="true">
            {[0, 1, 2].map((i) => (
              <line
                key={i}
                x1="24"
                y1={20 + i * 44}
                x2="296"
                y2={20 + i * 44}
                stroke="#E8ECF2"
                strokeWidth="1"
              />
            ))}
            <path
              d={predictPath}
              fill="none"
              stroke="#FFD60A"
              strokeWidth="2.5"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
            {hasData ? (
              <path
                d={actualPath}
                fill="none"
                stroke="#2EC4B6"
                strokeWidth="2.5"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            ) : null}
          </svg>
          <View className="wm-chart__y-axis">
            {yLabels.map((l) => (
              <Text key={l} className="wm-chart__axis-text">{l}</Text>
            ))}
          </View>
        </View>
      </View>
      <View className="wm-chart__x-axis">
        {xLabels.map((l) => (
          <Text key={l} className="wm-chart__axis-text">{l}</Text>
        ))}
      </View>
      <View className="wm-chart__legend">
        <View className="wm-chart__legend-item">
          <View className="wm-chart__legend-dot wm-chart__legend-dot--actual" />
          <Text className="wm-chart__legend-text">实际</Text>
        </View>
        <View className="wm-chart__legend-item">
          <View className="wm-chart__legend-dot wm-chart__legend-dot--predict" />
          <Text className="wm-chart__legend-text">预测</Text>
        </View>
      </View>
    </View>
  )
}

function PlanGaugeSection({
  initialKg,
  avgKg,
  targetKg,
  bmi,
  bmiLabel,
  progressPct,
}) {
  const arcLen = Math.PI * 65
  const progress = Math.min(100, Math.max(0, progressPct))
  const dash = (progress / 100) * arcLen

  return (
    <View className="wm-plan-gauge">
      <View className="wm-plan-gauge__anchor wm-plan-gauge__anchor--left">
        <Text className="wm-plan-gauge__anchor-label">初始体重</Text>
        <Text className="wm-plan-gauge__anchor-val">
          {initialKg != null ? `${Number(initialKg).toFixed(1)}公斤` : '--'}
        </Text>
      </View>

      <View className="wm-plan-gauge__anchor wm-plan-gauge__anchor--right">
        <Text className="wm-plan-gauge__anchor-label">目标体重</Text>
        <Text className="wm-plan-gauge__anchor-val">{Number(targetKg).toFixed(1)}公斤</Text>
      </View>

      <View className="wm-plan-gauge__arc">
        <svg width="100%" height="100%" viewBox="0 0 200 110" aria-hidden="true">
          <path
            d="M 25 100 A 75 75 0 0 1 175 100"
            fill="none"
            stroke="#EEF0F5"
            strokeWidth="14"
            strokeLinecap="round"
          />
          <path
            d="M 25 100 A 75 75 0 0 1 175 100"
            fill="none"
            stroke="#00D06C"
            strokeWidth="14"
            strokeLinecap="round"
            strokeDasharray={`${dash} ${arcLen}`}
          />
          <path
            d="M 40 100 A 60 60 0 0 1 160 100"
            fill="none"
            stroke="#D8DCE6"
            strokeWidth="2"
            strokeDasharray="3 5"
            strokeLinecap="round"
          />
          <text x="168" y="88" fontSize="10" fill="#00D06C" fontWeight="700">
            {progress}%
          </text>
        </svg>
      </View>

      <View className="wm-plan-gauge__center">
        <Text className="wm-plan-gauge__hint">平均体重</Text>
        <Text className="wm-plan-gauge__val">
          {avgKg != null ? `${Number(avgKg).toFixed(0)}公斤` : '--'}
        </Text>
        <View className="wm-plan-gauge__bmi-row">
          <Text className="wm-plan-gauge__bmi">
            {bmi != null ? `BMI ${bmi}` : 'BMI --'}
          </Text>
          {bmiLabel ? (
            <Text className="wm-plan-gauge__tag">{bmiLabel}</Text>
          ) : null}
        </View>
      </View>
    </View>
  )
}

function PhaseAnalysisCard({ stats }) {
  const phaseItems = [
    { ...PHASE_LEGEND[0], pct: stats.downPct, days: stats.downDays },
    { ...PHASE_LEGEND[1], pct: stats.flatPct, days: stats.flatDays },
    { ...PHASE_LEGEND[2], pct: stats.upPct, days: stats.upDays },
  ]

  return (
    <View className="wm-card wm-phase-card">
      <View className="wm-phase-card__bar">
        {stats.segments.length ? (
          stats.segments.map((seg, i) => (
            <View
              key={i}
              className="wm-phase-card__bar-seg"
              style={{ flex: seg.pct, backgroundColor: seg.color }}
            />
          ))
        ) : (
          <View className="wm-phase-card__bar-seg wm-phase-card__bar-seg--empty" />
        )}
      </View>
      <View className="wm-phase-card__legend">
        {PHASE_LEGEND.map((item) => (
          <View key={item.key} className="wm-phase-card__legend-item">
            <View className="wm-phase-card__dot" style={{ backgroundColor: item.color }} />
            <Text className="wm-phase-card__legend-text">{item.label}</Text>
          </View>
        ))}
      </View>
      <View className="wm-phase-card__grid">
        {phaseItems.map((item) => (
          <View key={item.key} className="wm-phase-card__cell">
            <Text className="wm-phase-card__cell-label" style={{ color: item.color }}>
              {item.label}
            </Text>
            <Text className="wm-phase-card__cell-pct">{item.pct}%</Text>
            <Text className="wm-phase-card__cell-days">{item.days}天</Text>
          </View>
        ))}
      </View>
    </View>
  )
}

function WeightDetailSection({ logs, deleteCtrl }) {
  const sorted = useMemo(() => [...logs].sort((a, b) => b.time - a.time), [logs])
  const chronicle = useMemo(() => [...logs].sort((a, b) => a.time - b.time), [logs])

  const prevMap = useMemo(() => {
    const map = {}
    chronicle.forEach((entry, idx) => {
      map[entry.id] = idx > 0 ? chronicle[idx - 1].weightJin : null
    })
    return map
  }, [chronicle])

  return (
    <View className="wm-detail-section">
      <SelectDeleteHeader
        title="体重明细"
        editMode={deleteCtrl.editMode}
        selectedTitle={deleteCtrl.headerTitle}
        onEnterEdit={deleteCtrl.enterEditMode}
        onCancelEdit={deleteCtrl.exitEditMode}
        deleteLabel="🗑"
      />

      <View className="wm-detail-list">
        {sorted.length === 0 ? (
          <View className="wm-card wm-detail-empty">
            <Text className="wm-detail-empty__text">暂无体重记录</Text>
          </View>
        ) : (
          sorted.map((entry) => (
            <View
              key={entry.id}
              className="wm-detail-row"
              onClick={() => {
                if (deleteCtrl.editMode) deleteCtrl.toggleSelect(entry.id)
              }}
            >
              {deleteCtrl.editMode ? (
                <SelectDeleteCheckbox
                  checked={deleteCtrl.isSelected(entry.id)}
                  onToggle={() => deleteCtrl.toggleSelect(entry.id)}
                />
              ) : null}
              <View className="wm-card wm-detail-item">
                <View className="wm-detail-item__scale">
                  <Text className="wm-detail-item__scale-icon">⚖</Text>
                </View>
                <View className="wm-detail-item__main">
                  <Text className="wm-detail-item__weight">
                    {jinToKg(entry.weightJin).toFixed(1)}公斤
                  </Text>
                  <Text className="wm-detail-item__time">{formatDetailTime(entry.time)}</Text>
                </View>
                <Text
                  className={`wm-detail-item__delta ${deltaClass(entry.weightJin, prevMap[entry.id])}`}
                >
                  {formatDeltaKg(entry.weightJin, prevMap[entry.id])}
                </Text>
              </View>
            </View>
          ))
        )}
      </View>
    </View>
  )
}

function PlanTabContent({
  plan,
  logs,
  rangeStart,
  rangeEnd,
  refreshKey,
  deleteCtrl,
  onModifyPlan,
  onEndPlan,
}) {
  const body = useMemo(() => getBody(), [refreshKey])
  const rangeLogs = useMemo(
    () => filterLogsInRange(logs, rangeStart, rangeEnd),
    [logs, rangeStart, rangeEnd]
  )
  const sortedLogs = useMemo(
    () => [...rangeLogs].sort((a, b) => a.time - b.time),
    [rangeLogs]
  )
  const status = useMemo(() => getWeightStatus(rangeLogs), [rangeLogs])
  const initialKg = plan.initialWeightKg
  const latestKg = sortedLogs.length
    ? jinToKg(sortedLogs[sortedLogs.length - 1].weightJin)
    : null
  const avgKg = sortedLogs.length
    ? sortedLogs.reduce((s, l) => s + jinToKg(l.weightJin), 0) / sortedLogs.length
    : latestKg
  const bmi =
    avgKg != null && body?.height
      ? Math.round(calcBMI(avgKg, body.height) * 10) / 10
      : null
  const bmiLabel = bmi != null ? getBmiStatus(bmi).label : ''
  const phaseStats = useMemo(() => computePhaseStats(rangeLogs), [rangeLogs])
  const planDay = getPlanDay()

  const totalToLose = Math.max(0.1, initialKg - plan.targetWeightKg)
  const lost = latestKg != null ? Math.max(0, initialKg - latestKg) : 0
  const progressPct = Math.min(100, Math.round((lost / totalToLose) * 100))

  const weeklyLoss = computeWeeklyLossKg(
    plan.initialWeightKg,
    plan.targetWeightKg,
    plan.startDateKey,
    plan.endDateKey
  )

  const weightChange =
    latestKg != null
      ? `${latestKg - initialKg >= 0 ? '+' : ''}${(latestKg - initialKg).toFixed(1)}公斤`
      : '--'

  return (
    <View className="wm-tab-panel">
      <View className="wm-summary">
        <View className="wm-summary__text">
          <Text className="wm-summary__title">{status.label}</Text>
          <Text className="wm-summary__sub">记录天数: {status.recordDays}天</Text>
        </View>
        <Text className="wm-summary__mascot" aria-hidden>🏋️</Text>
      </View>

      <WeightTrendChart
        logs={logs}
        plan={plan}
        rangeStart={rangeStart}
        rangeEnd={rangeEnd}
      />

      <View className="wm-card wm-plan-card">
        <View className="wm-plan-card__head">
          <Text className="wm-plan-card__day">
            计划第<Text className="wm-plan-card__day-num">{planDay}</Text>天
          </Text>
          <Text className="wm-plan-card__meta">
            预计每周体重下降: -{weeklyLoss.toFixed(2)}公斤
          </Text>
        </View>

        <PlanGaugeSection
          initialKg={initialKg}
          avgKg={avgKg}
          targetKg={plan.targetWeightKg}
          bmi={bmi}
          bmiLabel={bmiLabel}
          progressPct={progressPct}
        />

        <View className="wm-plan-card__stats-bar">
          <View className="wm-plan-card__stats-col">
            <Text className="wm-plan-card__stats-label">体重变化</Text>
            <Text className="wm-plan-card__stats-val">{weightChange}</Text>
          </View>
          <View className="wm-plan-card__stats-divider" />
          <View className="wm-plan-card__stats-col">
            <Text className="wm-plan-card__stats-label">相当于 ❓</Text>
            <Text className="wm-plan-card__stats-val">--</Text>
          </View>
        </View>

        <View className="wm-plan-card__actions">
          <View
            className="wm-plan-card__action-btn pressable"
            hoverClass="pressable--active"
            onClick={onModifyPlan}
          >
            <Text className="wm-plan-card__action-text">修改计划</Text>
          </View>
          <View
            className="wm-plan-card__action-btn wm-plan-card__action-btn--ghost pressable"
            hoverClass="pressable--active"
            onClick={onEndPlan}
          >
            <Text className="wm-plan-card__action-text wm-plan-card__action-text--ghost">
              结束计划
            </Text>
          </View>
        </View>
      </View>

      <Text className="wm-section-title">阶段分析</Text>
      <PhaseAnalysisCard stats={phaseStats} />

      <WeightDetailSection logs={rangeLogs} deleteCtrl={deleteCtrl} />
    </View>
  )
}

function PeriodTabContent({ label, logs, rangeStart, rangeEnd, deleteCtrl }) {
  const rangeLogs = useMemo(
    () => filterLogsInRange(logs, rangeStart, rangeEnd),
    [logs, rangeStart, rangeEnd]
  )
  const phaseStats = useMemo(() => computePhaseStats(rangeLogs), [rangeLogs])

  if (!rangeLogs.length) {
    return (
      <View className="wm-tab-panel">
        <View className="wm-card wm-placeholder-card">
          <Text className="wm-placeholder-card__title">{label}视图</Text>
          <Text className="wm-placeholder-card__sub">该时段暂无体重记录</Text>
        </View>
      </View>
    )
  }

  return (
    <View className="wm-tab-panel">
      <Text className="wm-section-title">阶段分析</Text>
      <PhaseAnalysisCard stats={phaseStats} />
      <WeightDetailSection logs={rangeLogs} deleteCtrl={deleteCtrl} />
    </View>
  )
}

export function WeightManageSheet({ open, onClose, targetWeightKg = 49.7 }) {
  const [tab, setTab] = useState('plan')
  const [dateOffset, setDateOffset] = useState(0)
  const [entryOpen, setEntryOpen] = useState(false)
  const [modifyOpen, setModifyOpen] = useState(false)
  const [visible, setVisible] = useState(false)
  const [animIn, setAnimIn] = useState(false)
  const [logs, setLogs] = useState([])
  const [refreshKey, setRefreshKey] = useState(0)
  const [plan, setPlan] = useState(() => getWeightPlan())

  const reload = useCallback(() => {
    setLogs(getWeightLogs())
    setPlan(getWeightPlan())
    setRefreshKey((k) => k + 1)
  }, [])

  const deleteCtrl = useSelectDelete({
    onDelete: (ids) => {
      ids.forEach((id) => deleteWeightRecord(id))
      reload()
    },
    confirm: {
      title: '删除确认',
      content: '您确定要删除选中的体重记录吗？该操作不可撤销。',
      cancelText: '取消',
      confirmText: '确定',
      confirmColor: '#00D06C',
    },
  })

  const dateRange = useMemo(
    () => getTabDateRange(tab, dateOffset),
    [tab, dateOffset, refreshKey]
  )

  useEffect(() => {
    if (open) {
      hideTabBarForOverlay()
      ensurePlanStarted()
      reload()
      setVisible(true)
      requestAnimationFrame(() => setAnimIn(true))
      return undefined
    }
    setAnimIn(false)
    const timer = setTimeout(() => {
      setVisible(false)
      setEntryOpen(false)
      setModifyOpen(false)
      deleteCtrl.exitEditMode()
      showTabBarAfterOverlay()
    }, 280)
    return () => clearTimeout(timer)
  }, [open, reload])

  useEffect(() => {
    setDateOffset(0)
  }, [tab])

  const handleClose = useCallback(() => {
    onClose?.()
  }, [onClose])

  const handleEndPlan = useCallback(() => {
    Taro.showModal({
      title: '结束计划',
      content: '确定要结束当前体重计划吗？',
      confirmColor: '#00D06C',
      success: (res) => {
        if (res.confirm) {
          endWeightPlan()
          reload()
          Taro.showToast({ title: '计划已结束', icon: 'success' })
        }
      },
    })
  }, [reload])

  const handleSaved = useCallback(() => {
    reload()
    setEntryOpen(false)
  }, [reload])

  const handlePlanSaved = useCallback(() => {
    reload()
    setModifyOpen(false)
  }, [reload])

  const tabContent = useMemo(() => {
    const common = {
      logs,
      rangeStart: dateRange.startKey,
      rangeEnd: dateRange.endKey,
      deleteCtrl,
    }
    if (tab === 'plan') {
      return (
        <PlanTabContent
          plan={plan}
          refreshKey={refreshKey}
          deleteCtrl={deleteCtrl}
          onModifyPlan={() => setModifyOpen(true)}
          onEndPlan={handleEndPlan}
          {...common}
        />
      )
    }
    if (tab === 'week') return <PeriodTabContent label="周" {...common} />
    if (tab === 'month') return <PeriodTabContent label="月" {...common} />
    return <PeriodTabContent label="年" {...common} />
  }, [
    tab,
    plan,
    logs,
    refreshKey,
    dateRange,
    deleteCtrl,
    handleEndPlan,
  ])

  if (!visible) return null

  return (
    <View
      className={`wm-sheet ${animIn ? 'wm-sheet--open' : ''}`}
      catchMove
      style={OVERLAY_SHELL_STYLE}
      onTouchMove={(e) => e.stopPropagation?.()}
    >
      <View className="wm-sheet__mask" onClick={handleClose} />
      <View className={`wm-sheet__panel ${animIn ? 'wm-sheet__panel--open' : ''}`}>
        <View className="wm-sheet__handle" />

        <View className="wm-header">
          <View className="wm-header__btn pressable" hoverClass="pressable--active" onClick={handleClose}>
            <Text className="wm-header__chevron">⌄</Text>
          </View>
          <Text className="wm-header__title">体重管理</Text>
          <View
            className="wm-header__btn pressable"
            hoverClass="pressable--active"
            onClick={() => setModifyOpen(true)}
          >
            <Text className="wm-header__gear">⚙</Text>
          </View>
        </View>

        <View className="wm-segments">
          {TABS.map((item) => {
            const active = tab === item.key
            return (
              <View
                key={item.key}
                className={`wm-segments__item pressable ${active ? 'wm-segments__item--active' : ''}`}
                hoverClass="pressable--active"
                onClick={() => setTab(item.key)}
              >
                <Text className={`wm-segments__text ${active ? 'wm-segments__text--active' : ''}`}>
                  {item.label}
                </Text>
              </View>
            )
          })}
        </View>

        <View className="wm-date-row">
          <Text
            className={`wm-date-row__arrow pressable ${dateRange.canPrev ? '' : 'wm-date-row__arrow--disabled'}`}
            onClick={() => dateRange.canPrev && setDateOffset((o) => o - 1)}
          >
            ◀
          </Text>
          <Text className="wm-date-row__label">{dateRange.label}</Text>
          <Text
            className={`wm-date-row__arrow pressable ${dateRange.canNext ? '' : 'wm-date-row__arrow--disabled'}`}
            onClick={() => dateRange.canNext && setDateOffset((o) => o + 1)}
          >
            ▶
          </Text>
        </View>

        <ScrollView className="wm-sheet__scroll" scrollY enhanced showScrollbar={false}>
          {tabContent}
          <View className="wm-sheet__scroll-pad" />
        </ScrollView>

        <View
          className="wm-sheet__fab pressable"
          hoverClass="pressable--active"
          onClick={() => setEntryOpen(true)}
        >
          <Text className="wm-sheet__fab-icon">+</Text>
        </View>
      </View>

      <AddWeightEntrySheet
        open={entryOpen}
        onClose={() => setEntryOpen(false)}
        onSaved={handleSaved}
      />

      <ModifyPlanSheet
        open={modifyOpen}
        onClose={() => setModifyOpen(false)}
        onSaved={handlePlanSaved}
      />

      <SelectDeleteBottomBar
        visible={deleteCtrl.editMode}
        count={deleteCtrl.selectedCount}
        onDelete={deleteCtrl.requestDelete}
      />
    </View>
  )
}

export function resolveWeightManageTargetKg() {
  try {
    const plan = getWeightPlan()
    if (plan?.targetWeightKg) return Number(plan.targetWeightKg.toFixed(1))
    const body = getBody()
    if (body?.targetWeight) {
      return Number(jinToKg(Number(body.targetWeight)).toFixed(1))
    }
    const goals = getGoals()
    if (goals?.targetWeight) {
      return Number(jinToKg(Number(goals.targetWeight)).toFixed(1))
    }
  } catch (e) {
    /* ignore */
  }
  return 49.7
}
