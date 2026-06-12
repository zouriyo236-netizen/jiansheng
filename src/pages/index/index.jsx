import { View, Text, ScrollView } from '@tarojs/components'
import Taro, { useDidShow } from '@tarojs/taro'
import { useCallback, useEffect, useMemo, useState } from 'react'
import { getBurnSummary } from '../../utils/consumeCenter'
import { getActivityKcalGoal } from '../../utils/calorieGoalStorage'
import {
  STORAGE_KEYS,
  hasAuthWeRun,
  markAuthWeRunDone,
  parseDateKey,
  toDateKey,
} from '../../utils/userState'
import { reconcileTabBarOverlayDepth, syncTabBarFromRoute } from '../../utils/tabBar'
import { useSelectDelete } from '../../hooks/useSelectDelete'
import {
  SelectDeleteHeader,
  SelectDeleteCheckbox,
  SelectDeleteBottomBar,
} from '../../components/SelectDelete'
import '../../components/SelectDelete/selectDelete.scss'
import { HomeTodayGrid } from './homeGrid'
import { CalendarBottomSheet } from './calendarBottomSheet'
import { WeightManageSheet, resolveWeightManageTargetKg } from './WeightManageSheet'
import { AddWeightEntrySheet } from './AddWeightEntrySheet'
import { getWeightLogs, jinToKg } from '../../utils/storage'
import { getGoalProgress } from '../../utils/weightCenter'
import { getPlanDay } from '../../utils/weightPlanStorage'
import { getTodayWaterTotal, getWaterGoal } from '../../utils/waterStorage'
import {
  getWorkoutRefreshTs,
  getWorkoutSummaryForDate,
  WORKOUT_LOGS_UPDATED,
} from '../../utils/workoutStorage'
import { FitnessPickerSheet } from './FitnessPickerSheet'
import { CheckInSheet } from '../workout/CheckInSheet'
import './index.scss'

function formatWeightKgDisplay(kg) {
  const n = Number(kg)
  if (!Number.isFinite(n)) return '--'
  const rounded = Math.round(n * 10) / 10
  return Number.isInteger(rounded) ? String(rounded) : rounded.toFixed(1)
}

function formatWeightPlanTimestamp(logs) {
  const sorted = (logs || []).slice().sort((a, b) => (b.time || 0) - (a.time || 0))
  const d = sorted[0]?.time ? new Date(sorted[0].time) : new Date()
  const y = d.getFullYear()
  const m = String(d.getMonth() + 1).padStart(2, '0')
  const day = String(d.getDate()).padStart(2, '0')
  const h = String(d.getHours()).padStart(2, '0')
  const min = String(d.getMinutes()).padStart(2, '0')
  return `${y}/${m}/${day} ${h}:${min}`
}

function buildHomeWeightPlan() {
  const logs = getWeightLogs()
  const progress = getGoalProgress(logs)
  const currentKg = jinToKg(progress.currentJin)
  const initialKg = jinToKg(progress.initialJin)
  const targetKg = jinToKg(progress.targetJin)
  const planDay = getPlanDay()
  const hasLogs = logs.length > 0

  return {
    currentKg: formatWeightKgDisplay(currentKg),
    initialKg: hasLogs ? formatWeightKgDisplay(initialKg) : '--',
    planDay,
    targetKg: formatWeightKgDisplay(targetKg),
    progressPct: progress.progressPct,
    isDown: progress.isDown,
    timestamp: formatWeightPlanTimestamp(logs),
  }
}

const WEEKDAY_HEADERS = ['日', '一', '二', '三', '四', '五', '六']

function DemoProfileBanner({ onEdit, isDemo }) {
  return (
    <View className="demo-banner">
      <Text className="demo-banner__text">
        {isDemo
          ? '当前为示例档案：25 岁 · 165cm · 120 斤。消耗与代谢按此测算，填写后将替换为你的真实数据。'
          : '当前已启用你的真实身体数据。你可以随时在 BMI 页面继续调整目标与基础信息。'}
      </Text>
      <View
        className="demo-banner__link pressable"
        hoverClass="pressable--active"
        onClick={onEdit}
      >
        <Text className="demo-banner__link-text">{isDemo ? '去完善' : '去调整'}</Text>
      </View>
    </View>
  )
}

function DateAxisHeader({
  monthLabel,
  monthOpen,
  monthOptions,
  stripDays,
  calendarOpen,
  calendarCells,
  selectedDateKey,
  draftDateKey,
  onToggleMonth,
  onPickMonth,
  onSelectStripDay,
  onOpenCalendar,
  onPickCalendarDay,
  onCancelCalendar,
  onConfirmCalendar,
}) {
  return (
    <View className="date-header">
      <View className="date-header__top">
        <View
          className="date-header__month pressable"
          hoverClass="pressable--active"
          onClick={onToggleMonth}
        >
          <Text className="date-header__month-text">{monthLabel}</Text>
          <Text className={`date-header__arrow ${monthOpen ? 'date-header__arrow--open' : ''}`}>
            ▼
          </Text>
        </View>
      </View>

      {monthOpen && (
        <View className="date-header__panel">
          {monthOptions.map((m) => (
            <View
              key={m.offset}
              className="date-header__panel-item pressable"
              hoverClass="pressable--active"
              onClick={() => onPickMonth(m.offset)}
            >
              <Text className="date-header__panel-text">{m.label}</Text>
            </View>
          ))}
        </View>
      )}

      {!calendarOpen ? (
        <ScrollView
          className="date-axis__scroll"
          scrollX
          enhanced
          showScrollbar={false}
          scrollIntoView={`date-${selectedDateKey}`}
        >
          <View className="date-axis__inner date-axis__inner--strip">
            {stripDays.map((d) => {
              const active = d.dateKey === selectedDateKey
              return (
                <View
                  key={d.dateKey}
                  id={`date-${d.dateKey}`}
                  className={`date-axis__card pressable ${
                    active ? 'date-axis__card--active' : ''
                  } ${d.isToday ? 'date-axis__card--today' : ''}`}
                  hoverClass="pressable--active"
                  onClick={() => onSelectStripDay(d.dateKey)}
                >
                  <Text className="date-axis__week">{d.weekday.replace('周', '')}</Text>
                  <Text className="date-axis__day">{d.day}</Text>
                </View>
              )
            })}
            <View
              className="date-axis__expand pressable"
              hoverClass="pressable--active"
              onClick={onOpenCalendar}
            >
              <Text className="date-axis__expand-icon">↓</Text>
            </View>
          </View>
        </ScrollView>
      ) : (
        <View className="date-calendar">
          <View className="date-calendar__weekhead">
            {WEEKDAY_HEADERS.map((w) => (
              <Text key={w} className="date-calendar__weekhead-item">
                {w}
              </Text>
            ))}
          </View>
          <View className="date-calendar__grid">
            {calendarCells.map((cell) => {
              if (cell.empty) {
                return <View key={cell.key} className="date-calendar__cell date-calendar__cell--empty" />
              }
              const active = cell.dateKey === draftDateKey
              return (
                <View
                  key={cell.key}
                  className={`date-calendar__cell pressable ${
                    active ? 'date-calendar__cell--active' : ''
                  } ${cell.isToday ? 'date-calendar__cell--today' : ''}`}
                  hoverClass="pressable--active"
                  onClick={() => onPickCalendarDay(cell.dateKey)}
                >
                  <Text className="date-calendar__day">{cell.day}</Text>
                </View>
              )
            })}
          </View>
          <View className="date-calendar__actions">
            <View
              className="date-calendar__btn date-calendar__btn--ghost pressable"
              hoverClass="pressable--active"
              onClick={onCancelCalendar}
            >
              <Text className="date-calendar__btn-text date-calendar__btn-text--ghost">取消</Text>
            </View>
            <View
              className="date-calendar__btn date-calendar__btn--primary pressable"
              hoverClass="pressable--active"
              onClick={onConfirmCalendar}
            >
              <Text className="date-calendar__btn-text date-calendar__btn-text--white">确定</Text>
            </View>
          </View>
        </View>
      )}
    </View>
  )
}

function WeRunAuthModal({ open, loading, onAllow, onSkip }) {
  if (!open) return null

  const disabled = !!loading

  return (
    <View className="auth-modal">
      <View className="auth-modal__mask" catchMove />
      <View className="auth-modal__card">
        <View className="auth-modal__icon-wrap">
          <Text className="auth-modal__icon">👟</Text>
        </View>
        <Text className="auth-modal__title">开启微信运动同步</Text>
        <Text className="auth-modal__desc">
          授权后，我们将通过微信运动自动记录你的步数，让记步更轻松、更治愈。
        </Text>
        <View
          className={`auth-modal__btn auth-modal__btn--primary ${
            disabled ? 'auth-modal__btn--disabled' : 'pressable'
          }`}
          hoverClass={disabled ? '' : 'pressable--active'}
          onClick={disabled ? undefined : onAllow}
        >
          {loading ? (
            <View className="auth-modal__loading">
              <View className="auth-modal__spinner" />
              <Text className="auth-modal__btn-text auth-modal__btn-text--white">处理中…</Text>
            </View>
          ) : (
            <Text className="auth-modal__btn-text auth-modal__btn-text--white">允许授权</Text>
          )}
        </View>
        <View
          className={`auth-modal__btn auth-modal__btn--ghost ${
            disabled ? 'auth-modal__btn--disabled' : 'pressable'
          }`}
          hoverClass={disabled ? '' : 'pressable--active'}
          onClick={disabled ? undefined : onSkip}
        >
          <Text className="auth-modal__btn-text">暂不开启</Text>
        </View>
      </View>
    </View>
  )
}

const CONFETTI_PARTICLES = [
  { color: '#34C759', left: '12%', delay: '0s', duration: '2.8s' },
  { color: '#FFD60A', left: '28%', delay: '0.4s', duration: '3.2s' },
  { color: '#FFFFFF', left: '45%', delay: '0.15s', duration: '2.6s' },
  { color: '#34C759', left: '62%', delay: '0.55s', duration: '3s' },
  { color: '#FFD60A', left: '78%', delay: '0.25s', duration: '2.9s' },
  { color: 'rgba(255,255,255,0.85)', left: '88%', delay: '0.7s', duration: '3.4s' },
]

function CelebrationModal({ open, kcal, onClose }) {
  if (!open) return null

  return (
    <View className="celebrate">
      <View className="celebrate__mask" catchMove />

      <View className="celebrate__particles">
        {CONFETTI_PARTICLES.map((p, i) => (
          <View
            key={i}
            className={`celebrate__particle celebrate__particle--${i + 1}`}
            style={{
              left: p.left,
              backgroundColor: p.color,
              animationDelay: p.delay,
              animationDuration: p.duration,
            }}
          />
        ))}
      </View>

      <View className="celebrate__stage">
        <View className="celebrate__panel celebrate__panel--pop">
          <Text className="celebrate__headline">恭喜完成打卡！</Text>
          <View className="celebrate__tag celebrate__tag--glow">
            <Text className="celebrate__tag-text">成功消耗 {kcal} kcal 啦！</Text>
          </View>

          <View className="celebrate__ip">
            <View className="celebrate__ip-avatar celebrate__ip-avatar--float">
              <View className="celebrate__ip-halo" />
              <View className="celebrate__ip-body">
                <View className="celebrate__ip-highlight" />
                <View className="celebrate__ip-eye celebrate__ip-eye--left">
                  <View className="celebrate__ip-eye-shine" />
                </View>
                <View className="celebrate__ip-eye celebrate__ip-eye--right">
                  <View className="celebrate__ip-eye-shine" />
                </View>
                <View className="celebrate__ip-blush celebrate__ip-blush--left" />
                <View className="celebrate__ip-blush celebrate__ip-blush--right" />
                <View className="celebrate__ip-mouth">
                  <View className="celebrate__ip-tooth celebrate__ip-tooth--1" />
                  <View className="celebrate__ip-tooth celebrate__ip-tooth--2" />
                  <View className="celebrate__ip-tooth celebrate__ip-tooth--3" />
                </View>
                <View className="celebrate__ip-arm celebrate__ip-arm--left" />
                <View className="celebrate__ip-arm celebrate__ip-arm--right" />
                <View className="celebrate__ip-heart celebrate__ip-heart--pulse">
                  <View className="celebrate__ip-heart-lobe celebrate__ip-heart-lobe--left" />
                  <View className="celebrate__ip-heart-lobe celebrate__ip-heart-lobe--right" />
                  <View className="celebrate__ip-heart-bottom" />
                </View>
              </View>
            </View>
            <View className="celebrate__ip-shadow celebrate__ip-shadow--breathe" />
          </View>
        </View>

        <View
          className="celebrate__close pressable"
          hoverClass="pressable--active"
          onClick={onClose}
        >
          <Text className="celebrate__close-icon">×</Text>
        </View>
      </View>
    </View>
  )
}

function GoHallButton({ onClick, className = '' }) {
  return (
    <View
      className={`my-tasks-panel__hall-btn pressable ${className}`}
      hoverClass="pressable--active"
      onClick={onClick}
    >
      <Text className="my-tasks-panel__hall-btn-text">去任务大厅逛逛</Text>
    </View>
  )
}

function RecommendTaskRow({ task, onAdd }) {
  return (
    <View className="hall-card task-list-item" style={{ '--card-accent': '#FF75B3' }}>
      <View className="hall-card__tap">
        <View className="hall-card__icon-wrap">
          <Text className="hall-card__emoji">{task.emoji}</Text>
        </View>
        <View className="hall-card__body">
          <Text className="hall-card__title">{task.title}</Text>
          <Text className="hall-card__sub">{task.sub}</Text>
        </View>
      </View>
      <View
        className="hall-card__action hall-card__action--plus pressable"
        hoverClass="pressable--active"
        onClick={() => onAdd(task.id)}
      >
        <Text className="hall-card__action-text">+</Text>
      </View>
    </View>
  )
}

function MyTaskRow({ task, onToggleDone, editMode, selected, onToggleSelect }) {
  const done = !!task.done
  return (
    <View
      className={`hall-card my-task-row task-list-item ${done ? 'my-task-row--done' : ''}`}
      style={{ '--card-accent': '#FF75B3' }}
      onClick={() => {
        if (editMode) onToggleSelect?.(task.id)
      }}
    >
      {editMode ? (
        <SelectDeleteCheckbox
          checked={selected}
          onToggle={() => onToggleSelect?.(task.id)}
        />
      ) : null}
      <View className="hall-card__tap">
        <View className={`hall-card__icon-wrap ${done ? 'hall-card__icon-wrap--done' : ''}`}>
          <Text className="hall-card__emoji">{done ? '✓' : task.emoji}</Text>
        </View>
        <View className="hall-card__body">
          <Text className="hall-card__title">{task.title}</Text>
          <Text className="hall-card__sub">{task.sub}</Text>
        </View>
      </View>
      <View
        className={`my-task-row__done-btn pressable ${
          done ? 'my-task-row__done-btn--achieved' : ''
        }`}
        hoverClass={done ? '' : 'pressable--active'}
        onClick={() => onToggleDone(task.id)}
      >
        <Text className="my-task-row__done-btn-text">已完成</Text>
      </View>
    </View>
  )
}

function MyTasksPanel({
  tasks,
  onGoHall,
  onToggleDone,
  editMode,
  isSelected,
  onToggleSelect,
}) {
  const isEmpty = tasks.length === 0

  return (
    <View
      className={`my-tasks-panel ${isEmpty ? 'my-tasks-panel--empty' : 'my-tasks-panel--active'}`}
    >
      {isEmpty ? (
        <View className="my-tasks-panel__empty-inner">
          <Text className="my-tasks-panel__empty-text">今天还没有安排运动哦~</Text>
          <GoHallButton onClick={onGoHall} />
        </View>
      ) : (
        <>
          <View className="my-tasks-panel__list">
            {tasks.map((task) => (
              <MyTaskRow
                key={task.id}
                task={task}
                onToggleDone={onToggleDone}
                editMode={editMode}
                selected={isSelected?.(task.id)}
                onToggleSelect={onToggleSelect}
              />
            ))}
          </View>
          {!editMode ? (
            <GoHallButton onClick={onGoHall} className="my-tasks-panel__hall-btn--bottom" />
          ) : null}
        </>
      )}
    </View>
  )
}

function RecommendSection({ tasks, onClose, onShuffle, onAdd }) {
  return (
    <View className="recommend-section">
      <View className="recommend-section__head">
        <View className="recommend-section__titles">
          <Text className="recommend-section__tag">今日推荐请接收</Text>
        </View>
        <View className="recommend-section__tools">
          <View
            className="recommend-section__shuffle pressable"
            hoverClass="pressable--active"
            onClick={onShuffle}
          >
            <Text className="recommend-section__shuffle-icon">换一换 🔄</Text>
          </View>
          <View
            className="recommend-section__close pressable"
            hoverClass="pressable--active"
            onClick={onClose}
          >
            <Text className="recommend-section__close-icon">×</Text>
          </View>
        </View>
      </View>
      <View className="recommend-section__list">
        {tasks.map((task) => (
          <RecommendTaskRow key={task.id} task={task} onAdd={onAdd} />
        ))}
      </View>
    </View>
  )
}

function FlameProgressRing({ percent }) {
  const safePct = Math.max(0, Math.min(100, Number(percent) || 0))
  const size = 140
  const center = size / 2
  const radius = 56
  const stroke = 12
  const circumference = 2 * Math.PI * radius
  const dashOffset = circumference * (1 - safePct / 100)
  const gradId = 'flatSparkGrad'

  return (
    <View className="balance-ring">
      <svg
        className="balance-ring__svg"
        width={size}
        height={size}
        viewBox={`0 0 ${size} ${size}`}
        aria-hidden="true"
      >
        <defs>
          <linearGradient id={gradId} x1="50%" y1="0%" x2="50%" y2="100%">
            <stop offset="0%" stopColor="#FF5722" />
            <stop offset="100%" stopColor="#FFC107" />
          </linearGradient>
        </defs>
        <circle
          cx={center}
          cy={center}
          r={radius}
          stroke="#F0F0F2"
          strokeWidth={stroke}
          fill="none"
        />
        <circle
          cx={center}
          cy={center}
          r={radius}
          stroke="#34C759"
          strokeWidth={stroke}
          fill="none"
          strokeLinecap="round"
          strokeDasharray={circumference}
          strokeDashoffset={dashOffset}
          transform={`rotate(-90 ${center} ${center})`}
        />
        <g className="balance-ring__spark" transform={`translate(${center - 18} ${center - 22})`}>
          <path
            className="balance-ring__spark-path"
            d="M18 4c0 6-4 10-7 14 2-1 4-2 6-1-3 5-7 9-11 12-1-6 2-10 5-14 3 4 5 8 4 11-2-1-4-2-6-3 2 4 4 7 3 10z"
            fill={`url(#${gradId})`}
          />
        </g>
      </svg>
    </View>
  )
}

const FORMULA_METRICS = [
  { key: 'intake', icon: '🍴', tone: 'intake', label: '摄入' },
  { key: 'burn', icon: '🔥', tone: 'burn', label: '消耗' },
  { key: 'gap', icon: '⬇️', tone: 'gap', label: '缺口' },
]

function FormulaMetricItem({ icon, tone, label, value, pending }) {
  return (
    <View className="energy-formula-item">
      <Text className={`energy-formula-item__icon energy-formula-item__icon--${tone}`}>
        {icon}
      </Text>
      <Text className={`energy-formula-item__num ${pending ? 'metric-pending' : ''}`}>
        {value}
      </Text>
      <Text className="energy-formula-item__label">{label}</Text>
    </View>
  )
}

function EnergyMegaCard({ intake, burn, gap, targetKcal, isDemo, bumpKey }) {
  const displayIntake = Number(intake) || 0
  const displayBurn = Number(burn) || 0
  const gapDisplay = Number(gap) || 0
  const goal = Math.max(1, Number(targetKcal) || 1600)
  const ringPct = Math.max(
    0,
    Math.min(100, Math.round((displayIntake / goal) * 100) || 0)
  )

  return (
    <View className="energy-mega-card">
      <View className="energy-mega-card__head">
        <Text className="energy-mega-card__title">今日能量</Text>
        {isDemo && <Text className="energy-mega-card__demo-tag">示例数据</Text>}
      </View>

      <View className="energy-mega-card__body">
        <View className="energy-formula-row">
          <FormulaMetricItem
            icon={FORMULA_METRICS[1].icon}
            tone={FORMULA_METRICS[1].tone}
            label={FORMULA_METRICS[1].label}
            value={displayBurn}
            pending={false}
          />
          <Text className="energy-formula-row__op">-</Text>
          <FormulaMetricItem
            icon={FORMULA_METRICS[0].icon}
            tone={FORMULA_METRICS[0].tone}
            label={FORMULA_METRICS[0].label}
            value={displayIntake}
            pending={false}
          />
          <Text className="energy-formula-row__op">=</Text>
          <FormulaMetricItem
            icon={FORMULA_METRICS[2].icon}
            tone={FORMULA_METRICS[2].tone}
            label={FORMULA_METRICS[2].label}
            value={gapDisplay}
            pending={false}
          />
        </View>

        <View className="energy-remaining-nest">
          <View className="energy-remaining-nest__left">
            <Text className="energy-remaining-nest__label">剩余热量</Text>
            <View className="energy-remaining-nest__val-row">
              <Text key={bumpKey} className="energy-remaining-nest__val">
                {gapDisplay}
              </Text>
              <Text className="energy-remaining-nest__unit">kcal</Text>
            </View>
          </View>
          <View className="energy-remaining-nest__ring">
            <FlameProgressRing percent={ringPct} />
          </View>
        </View>
      </View>
    </View>
  )
}

function ConsumeDetailCard({ isDemo, bmr, activity, total, onNavigate }) {
  const items = [
    { key: 'bmr', label: '基础代谢', value: bmr },
    { key: 'activity', label: '活动消耗', value: activity },
    { key: 'total', label: '总消耗', value: total },
  ]

  return (
    <View className="consume-detail">
      <View className="consume-detail__title-row">
        <Text className="consume-detail__title">今日消耗明细</Text>
        {isDemo && <Text className="consume-detail__demo-tag">示例</Text>}
      </View>
      <View className="consume-detail__row">
        {items.map((item) => (
          <View
            key={item.key}
            className="consume-detail__cell pressable"
            hoverClass="pressable--active"
            onClick={() => onNavigate(item.key)}
          >
            <Text className="consume-detail__cell-label">{item.label}</Text>
            <Text className="consume-detail__cell-val">{item.value}</Text>
            <Text className="consume-detail__cell-unit">kcal</Text>
          </View>
        ))}
      </View>
    </View>
  )
}

function TaskSection({ dateKey, onTasksChange, onCelebrate, onKcalBump, onGoHall }) {
  const [myTasks, setMyTasks] = useState([])
  const [recommendations, setRecommendations] = useState([])
  const [showRecommendSection, setShowRecommendSection] = useState(false)
  const [listAnimKey, setListAnimKey] = useState(0)

  const taskDelete = useSelectDelete({
    onDelete: (ids) => {
      ids.forEach((id) => {
        const { myTasks: next, recommendations: rec } = removeMyTask(dateKey, id)
        setMyTasks(next)
        setRecommendations(rec)
        onTasksChange(next)
      })
      setShowRecommendSection(isRecommendSectionVisible(dateKey))
      onKcalBump()
      setListAnimKey((k) => k + 1)
      Taro.showToast({ title: '已删除', icon: 'none' })
    },
    confirm: {
      title: '删除确认',
      content: '您确定要删除选中的打卡记录吗？该操作不可撤销。',
      cancelText: '取消',
      confirmText: '确定',
      confirmColor: '#FF75B3',
    },
  })

  const bumpAnim = useCallback(() => {
    setListAnimKey((k) => k + 1)
  }, [])

  const syncFromStorage = useCallback(() => {
    migrateLegacyDashboardTasksIfNeeded()
    const my = getTasksForDate(dateKey)
    const rec = getRecommendationTasksForDate(dateKey)
    const visible = isRecommendSectionVisible(dateKey)
    setMyTasks(my)
    setRecommendations(rec)
    setShowRecommendSection(visible)
    onTasksChange(my)
  }, [dateKey, onTasksChange])

  useEffect(() => {
    syncFromStorage()
  }, [syncFromStorage])

  useDidShow(() => {
    syncFromStorage()
  })

  const tryGoHall = useCallback(() => {
    onGoHall()
  }, [onGoHall])

  const handleAddRec = useCallback(
    (recId) => {
      const result = addRecommendationToMyTasks(dateKey, recId)
      setMyTasks(result.myTasks)
      setRecommendations(result.recommendations)
      setShowRecommendSection(isRecommendSectionVisible(dateKey))
      onTasksChange(result.myTasks)
      bumpAnim()
      Taro.showToast({
        title: '成功加入任务栏啦，可以在首页查看',
        icon: 'none',
        duration: 2200,
      })
    },
    [dateKey, onTasksChange, bumpAnim]
  )

  const handleToggleDone = useCallback(
    (taskId) => {
      const { tasks: next, becameDone, task } = toggleTaskDone(dateKey, taskId)
      if (!task) return
      setMyTasks(next)
      onTasksChange(next)
      onKcalBump()
      bumpAnim()
      if (becameDone) {
        onCelebrate({ open: true, kcal: task.kcal })
      } else {
        onCelebrate({ open: false, kcal: 0 })
      }
    },
    [dateKey, onCelebrate, onKcalBump, onTasksChange, bumpAnim]
  )

  const handleCloseRecommend = useCallback(() => {
    dismissRecommendSection(dateKey)
    setShowRecommendSection(false)
    bumpAnim()
  }, [dateKey, bumpAnim])

  const handleShuffle = useCallback(() => {
    const rec = shuffleRecommendations(dateKey)
    setRecommendations(rec)
    setShowRecommendSection(rec.length > 0)
    bumpAnim()
    Taro.showToast({ title: '已为你换一批推荐', icon: 'none', duration: 1600 })
  }, [dateKey, bumpAnim])

  return (
    <View className="dashboard-tasks">
      <View className="task-section">
        <View className="task-section__head">
          {myTasks.length > 0 ? (
            <SelectDeleteHeader
              title="今日元气微运动"
              editMode={taskDelete.editMode}
              selectedTitle={taskDelete.headerTitle}
              onEnterEdit={taskDelete.enterEditMode}
              onCancelEdit={taskDelete.exitEditMode}
              deleteLabel="删除"
            />
          ) : (
            <Text className="task-section__title">今日元气微运动</Text>
          )}
          {!taskDelete.editMode ? (
            <View
              className="task-section__link pressable"
              hoverClass="pressable--active"
              onClick={tryGoHall}
            >
              <Text className="task-section__link-text">查看全部 &gt;</Text>
            </View>
          ) : null}
        </View>

        <View key={`my-tasks-${dateKey}-${listAnimKey}`}>
          <MyTasksPanel
            tasks={myTasks}
            onGoHall={tryGoHall}
            onToggleDone={handleToggleDone}
            editMode={taskDelete.editMode}
            isSelected={taskDelete.isSelected}
            onToggleSelect={taskDelete.toggleSelect}
          />
        </View>
      </View>

      <SelectDeleteBottomBar
        visible={taskDelete.editMode}
        count={taskDelete.selectedCount}
        onDelete={taskDelete.requestDelete}
      />

      {showRecommendSection && recommendations.length > 0 && (
        <View key={`rec-${dateKey}-${listAnimKey}`} className="recommend-section-wrap">
          <RecommendSection
            tasks={recommendations}
            onClose={handleCloseRecommend}
            onShuffle={handleShuffle}
            onAdd={handleAddRec}
          />
        </View>
      )}
    </View>
  )
}

export default function Index() {
  const todayKey = useMemo(() => toDateKey(), [])
  const [selectedDateKey, setSelectedDateKey] = useState(todayKey)
  const [showAuthModal, setShowAuthModal] = useState(false)
  const [authLoading, setAuthLoading] = useState(false)
  const [burnRefresh, setBurnRefresh] = useState(0)
  const [weightPlan, setWeightPlan] = useState(() => buildHomeWeightPlan())
  const [calendarOpen, setCalendarOpen] = useState(false)
  const [weightManageOpen, setWeightManageOpen] = useState(false)
  const [addWeightOpen, setAddWeightOpen] = useState(false)
  const [weightTargetKg, setWeightTargetKg] = useState(49.7)
  const [waterRefresh, setWaterRefresh] = useState(0)
  const [workoutRefresh, setWorkoutRefresh] = useState(0)
  const [fitnessPickerOpen, setFitnessPickerOpen] = useState(false)
  const [fitnessRecordOpen, setFitnessRecordOpen] = useState(false)
  const [fitnessRecordAction, setFitnessRecordAction] = useState(null)
  const syncBodyData = useCallback(() => {
    setWeightPlan(buildHomeWeightPlan())
    setWaterRefresh((k) => k + 1)
  }, [])

  const waterSummary = useMemo(() => {
    const goal = getWaterGoal()
    const total = getTodayWaterTotal(selectedDateKey)
    return { total, goalMl: goal.dailyMl || 1500 }
  }, [selectedDateKey, waterRefresh])

  const fitnessSummary = useMemo(
    () => getWorkoutSummaryForDate(selectedDateKey),
    [selectedDateKey, workoutRefresh]
  )

  const handleOpenWater = useCallback(() => {
    Taro.navigateTo({ url: '/pages/water/index' })
  }, [])

  const handleOpenWaterConfig = useCallback(() => {
    Taro.navigateTo({ url: '/pages/water/index?openConfig=1' })
  }, [])

  const handleOpenHealthRings = useCallback(() => {
    Taro.navigateTo({ url: '/pages/healthRings/index' })
  }, [])

  const handleOpenSteps = useCallback(() => {
    Taro.navigateTo({ url: '/pages/steps/index' })
  }, [])

  const handleOpenFitness = useCallback(() => {
    setFitnessPickerOpen(true)
  }, [])

  const handleFitnessCheckIn = useCallback((action) => {
    setFitnessRecordAction(action)
    setFitnessRecordOpen(true)
  }, [])

  const runOnboarding = useCallback(() => {
    if (!hasAuthWeRun()) {
      setShowAuthModal(true)
    }
  }, [])

  const dismissAuthFlow = useCallback(() => {
    try {
      Taro.setStorageSync(STORAGE_KEYS.HAS_AUTH_WERUN, true)
      Taro.setStorageSync('yuanqi_werun_authorized', true)
    } catch (e) {
      /* ignore */
    }
    markAuthWeRunDone()
    setShowAuthModal(false)
    setTimeout(() => {
      setAuthLoading(false)
    }, 300)
  }, [])

  useEffect(() => {
    const onWorkoutUpdated = () => {
      setWorkoutRefresh(getWorkoutRefreshTs() || Date.now())
      setBurnRefresh((k) => k + 1)
    }
    Taro.eventCenter.on(WORKOUT_LOGS_UPDATED, onWorkoutUpdated)
    return () => Taro.eventCenter.off(WORKOUT_LOGS_UPDATED, onWorkoutUpdated)
  }, [])

  useDidShow(() => {
    reconcileTabBarOverlayDepth()
    const workoutTs = getWorkoutRefreshTs()
    setWorkoutRefresh(workoutTs || Date.now())
    setBurnRefresh((k) => k + 1)
    syncBodyData()
    setWeightTargetKg(resolveWeightManageTargetKg())
    runOnboarding()
  })

  const burnSummary = useMemo(
    () => getBurnSummary({ dateKey: selectedDateKey, taskBonusKcal: 0 }),
    [selectedDateKey, burnRefresh]
  )

  const handleWeRunAuth = useCallback(() => {
    if (authLoading) return
    setAuthLoading(true)
    dismissAuthFlow()

    ;(async () => {
      try {
        const loginRes = await Taro.login()
        const { code } = loginRes
        const runRes = await Taro.getWeRunData()
        console.log('[微信运动] code:', code, runRes)
        Taro.showToast({ title: '授权成功', icon: 'success' })
      } catch (error) {
        console.warn('[微信运动] 授权失败:', error)
      }
    })()
  }, [authLoading, dismissAuthFlow])

  const skipWeRunAuth = useCallback(() => {
    if (authLoading) return
    setAuthLoading(true)
    dismissAuthFlow()
  }, [authLoading, dismissAuthFlow])

  return (
    <View
      className={`dashboard ${
        showAuthModal ||
        calendarOpen ||
        weightManageOpen ||
        addWeightOpen ||
        fitnessPickerOpen ||
        fitnessRecordOpen
          ? 'dashboard--locked'
          : ''
      }`}
    >
      <ScrollView
        className="dashboard__scroll"
        scrollY
        enhanced
        showScrollbar={false}
      >
        <View className="dashboard__inner">
          <HomeTodayGrid
            weightPlan={weightPlan}
            steps={1065}
            stepsGoal={10000}
            energyKcal={burnSummary.activity}
            energyPct={Math.min(
              100,
              Math.round(
                ((burnSummary.activity || 0) / Math.max(1, getActivityKcalGoal())) * 100
              ) || 15
            )}
            selectedDateKey={selectedDateKey}
            todayKey={todayKey}
            onSelectDate={setSelectedDateKey}
            onOpenCalendar={() => setCalendarOpen(true)}
            onOpenJournal={() => Taro.navigateTo({ url: '/pages/consumeOverview/index' })}
            onOpenWeightManage={() => Taro.navigateTo({ url: '/pages/consumeOverview/index' })}
            onAddWeight={() => setAddWeightOpen(true)}
            onOpenWater={handleOpenWater}
            onOpenWaterConfig={handleOpenWaterConfig}
            onOpenFitness={handleOpenFitness}
            onOpenHealthRings={handleOpenHealthRings}
            onOpenSteps={handleOpenSteps}
            waterMl={waterSummary.total}
            waterGoalMl={waterSummary.goalMl}
            fitnessSummary={fitnessSummary}
          />
        </View>
      </ScrollView>

      <CalendarBottomSheet
        open={calendarOpen}
        onClose={() => setCalendarOpen(false)}
        selectedDateKey={selectedDateKey}
        todayKey={todayKey}
        onSelectDate={setSelectedDateKey}
      />

      <WeightManageSheet
        open={weightManageOpen}
        onClose={() => {
          setWeightManageOpen(false)
          syncBodyData()
        }}
        targetWeightKg={weightTargetKg}
      />

      <AddWeightEntrySheet
        open={addWeightOpen}
        onClose={() => setAddWeightOpen(false)}
        onSaved={syncBodyData}
      />

      <WeRunAuthModal
        open={showAuthModal}
        loading={authLoading}
        onAllow={handleWeRunAuth}
        onSkip={skipWeRunAuth}
      />

      <FitnessPickerSheet
        open={fitnessPickerOpen}
        onClose={() => setFitnessPickerOpen(false)}
        dateKey={selectedDateKey}
        todayKey={todayKey}
        onDateKeyChange={setSelectedDateKey}
        onCheckIn={handleFitnessCheckIn}
      />

      <CheckInSheet
        open={fitnessRecordOpen}
        action={fitnessRecordAction}
        dateKey={selectedDateKey}
        todayKey={todayKey}
        onClose={() => {
          setFitnessRecordOpen(false)
          setFitnessRecordAction(null)
        }}
        onDateKeyChange={setSelectedDateKey}
        onConfirmed={() => {
          setWorkoutRefresh((k) => k + 1)
          setBurnRefresh((k) => k + 1)
        }}
      />
    </View>
  )
}
