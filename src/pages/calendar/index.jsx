import { View, Text, ScrollView } from '@tarojs/components'
import Taro, { useDidShow } from '@tarojs/taro'
import { useCallback, useEffect, useMemo, useState } from 'react'
import { ClayIcon } from '../../components/ClayIcon'
import { reconcileTabBarOverlayDepth } from '../../utils/tabBar'
import { toDateKey } from '../../utils/userState'
import { CONSUME_UPDATED } from '../../utils/consumeCenter'
import { WORKOUT_LOGS_UPDATED } from '../../utils/workoutStorage'
import { WATER_LOGS_UPDATED } from '../../utils/waterStorage'
import {
  getDailyKcalMap,
  getMonthSummary,
  getStreakDays,
  getWorkoutStats,
  getCombinedActivityHistory,
  getRecentCombinedActivityHistory,
  deleteCombinedHistoryItem,
  FOOD_EQUIVALENTS,
} from '../../utils/calendarStats'
import { getActivityKcalGoal } from '../../utils/calorieGoalStorage'
import {
  CALENDAR_DEMO_MONTH,
  CALENDAR_DEMO_KCAL_MAP,
  CALENDAR_DEMO_DAY_TAGS,
  CALENDAR_DEMO_SUMMARY,
  CALENDAR_DEMO_STATS,
} from '../../utils/calendarDemoData'
import { CalendarSettingsSheet } from './CalendarSettingsSheet'
import { useSelectDelete } from '../../hooks/useSelectDelete'
import {
  SelectDeleteHeader,
  SelectDeleteCheckbox,
  SelectDeleteBottomBar,
} from '../../components/SelectDelete'
import '../../components/SelectDelete/selectDelete.scss'
import './index.scss'

const WEEK_LABELS = ['周一', '周二', '周三', '周四', '周五', '周六', '周日']

function parseDateKeyStr(dateKey) {
  const [y, m, d] = dateKey.split('-').map(Number)
  return { year: y, month: m - 1, day: d }
}

function buildMonthCells(year, month) {
  const first = new Date(year, month, 1)
  const monthDays = new Date(year, month + 1, 0).getDate()
  const weekOffset = (first.getDay() + 6) % 7
  const cells = []

  for (let i = 0; i < weekOffset; i += 1) {
    cells.push({ empty: true, key: `pad-${i}` })
  }
  for (let day = 1; day <= monthDays; day += 1) {
    const d = new Date(year, month, day)
    cells.push({
      empty: false,
      day,
      dateKey: toDateKey(d),
      key: toDateKey(d),
    })
  }
  while (cells.length % 7 !== 0) {
    cells.push({ empty: true, key: `tail-${cells.length}` })
  }
  return cells
}

function buildWeekCells(anchorDate) {
  const day = anchorDate.getDay()
  const mondayOffset = day === 0 ? -6 : 1 - day
  const monday = new Date(anchorDate)
  monday.setDate(anchorDate.getDate() + mondayOffset)

  return Array.from({ length: 7 }, (_, i) => {
    const d = new Date(monday)
    d.setDate(monday.getDate() + i)
    return {
      empty: false,
      day: d.getDate(),
      dateKey: toDateKey(d),
      key: toDateKey(d),
    }
  })
}

function formatMonthTitle(year, month) {
  return `${year}年 ${month + 1}月`
}

function formatWeekTitle(weekCells) {
  if (!weekCells.length) return ''
  const first = parseDateKeyStr(weekCells[0].dateKey)
  const last = parseDateKeyStr(weekCells[weekCells.length - 1].dateKey)
  return `${first.month + 1}月${first.day}日 - ${last.month + 1}月${last.day}日`
}

function formatKcal(n) {
  return n >= 1000 ? n.toLocaleString('zh-CN') : String(n)
}

function isDemoMonth(year, month) {
  return year === CALENDAR_DEMO_MONTH.year && month === CALENDAR_DEMO_MONTH.month
}

function DateCell({ cell, kcal, reached, tags }) {
  if (cell.empty) {
    return <View className="cal-heatmap__cell cal-heatmap__cell--empty" />
  }

  const hasKcal = kcal != null && kcal > 0

  return (
    <View className="cal-heatmap__cell">
      <View className="cal-heatmap__cell-inner">
        <View className="cal-heatmap__day-area">
          <Text className="cal-heatmap__day">{cell.day}</Text>
          {reached ? <Text className="cal-heatmap__flame">🔥</Text> : null}
        </View>
        {hasKcal ? (
          <View className="cal-heatmap__kcal-pill">
            <Text className="cal-heatmap__kcal-text">{formatKcal(kcal)}千卡</Text>
          </View>
        ) : (
          <View className="cal-heatmap__kcal-spacer" />
        )}
        {tags?.minutes ? (
          <View className="cal-heatmap__tag cal-heatmap__tag--min">
            <Text className="cal-heatmap__tag-text">{tags.minutes}分钟</Text>
          </View>
        ) : null}
        {tags?.label ? (
          <View className="cal-heatmap__tag cal-heatmap__tag--workout">
            <Text className="cal-heatmap__tag-text">{tags.label}</Text>
          </View>
        ) : null}
      </View>
    </View>
  )
}

function StatPill({ tone, icon, value }) {
  return (
    <View className={`cal-stat-pill cal-stat-pill--${tone}`}>
      <Text className="cal-stat-pill__icon">{icon}</Text>
      <Text className="cal-stat-pill__val">{value}</Text>
    </View>
  )
}

function StatMetricRow({ label, value, unit, sub }) {
  return (
    <View className="cal-stat-row">
      <View className="cal-stat-row__left">
        <View className="cal-stat-row__runner">
          <ClayIcon variant="run" size="sm" />
        </View>
        <View className="cal-stat-row__info">
          <Text className="cal-stat-row__label">{label}</Text>
        </View>
      </View>
      <View className="cal-stat-row__right">
        <View className="cal-stat-row__val-wrap">
          <Text className="cal-stat-row__value">{value}</Text>
          {unit ? <Text className="cal-stat-row__unit">{unit}</Text> : null}
        </View>
        {sub ? <Text className="cal-stat-row__sub">{sub}</Text> : null}
      </View>
      <Text className="cal-stat-row__arrow">›</Text>
    </View>
  )
}

export default function CalendarPage() {
  const now = useMemo(() => new Date(), [])
  const [viewMode, setViewMode] = useState('month')
  const [viewYear, setViewYear] = useState(() => now.getFullYear())
  const [viewMonth, setViewMonth] = useState(() => now.getMonth())
  const [weekAnchor, setWeekAnchor] = useState(now)
  const [settingsOpen, setSettingsOpen] = useState(false)
  const [refreshKey, setRefreshKey] = useState(0)

  useEffect(() => {
    const bumpRefresh = () => setRefreshKey(Date.now())
    Taro.eventCenter.on(WORKOUT_LOGS_UPDATED, bumpRefresh)
    Taro.eventCenter.on(CONSUME_UPDATED, bumpRefresh)
    Taro.eventCenter.on(WATER_LOGS_UPDATED, bumpRefresh)
    return () => {
      Taro.eventCenter.off(WORKOUT_LOGS_UPDATED, bumpRefresh)
      Taro.eventCenter.off(CONSUME_UPDATED, bumpRefresh)
      Taro.eventCenter.off(WATER_LOGS_UPDATED, bumpRefresh)
    }
  }, [])

  useDidShow(() => {
    reconcileTabBarOverlayDepth()
    setRefreshKey(Date.now())
  })

  const activityGoal = useMemo(() => getActivityKcalGoal(), [refreshKey, settingsOpen])

  const demoMode = isDemoMonth(viewYear, viewMonth)

  const kcalMap = useMemo(() => {
    const real = getDailyKcalMap(viewYear, viewMonth)
    if (demoMode) return { ...CALENDAR_DEMO_KCAL_MAP, ...real }
    return real
  }, [viewYear, viewMonth, refreshKey, demoMode])

  const dayTagsMap = useMemo(() => {
    if (demoMode) return CALENDAR_DEMO_DAY_TAGS
    return {}
  }, [demoMode])

  const monthSummary = useMemo(() => {
    if (demoMode) return CALENDAR_DEMO_SUMMARY
    return getMonthSummary(viewYear, viewMonth)
  }, [viewYear, viewMonth, refreshKey, demoMode])

  const streakDays = useMemo(() => {
    if (demoMode) return CALENDAR_DEMO_SUMMARY.streakDays
    return getStreakDays()
  }, [viewYear, viewMonth, refreshKey, demoMode])

  const stats = useMemo(() => {
    const real = getWorkoutStats(viewYear, viewMonth)
    if (demoMode && !real.hasData) return CALENDAR_DEMO_STATS
    if (demoMode) {
      return {
        ...CALENDAR_DEMO_STATS,
        ...real,
        actionGroups: real.actionGroups.length ? real.actionGroups : CALENDAR_DEMO_STATS.actionGroups,
      }
    }
    return real
  }, [viewYear, viewMonth, refreshKey, demoMode])

  const historyItems = useMemo(() => {
    const monthItems = getCombinedActivityHistory(viewYear, viewMonth, 5)
    if (monthItems.length) return monthItems
    const recentItems = getRecentCombinedActivityHistory(5)
    if (recentItems.length) return recentItems
    if (demoMode) {
      return (CALENDAR_DEMO_STATS.history || []).slice(0, 5).map((item) => ({
        id: item.id,
        kind: 'workout',
        iconVariant: 'run',
        title: `${item.kcal}千卡 · ${item.minutes}分钟`,
        sub: `${item.actionName}，${item.timeLabel}`,
      }))
    }
    return []
  }, [viewYear, viewMonth, refreshKey, demoMode])

  const historyShowsRecentFallback = useMemo(() => {
    const monthItems = getCombinedActivityHistory(viewYear, viewMonth, 5)
    return monthItems.length === 0 && getRecentCombinedActivityHistory(5).length > 0
  }, [viewYear, viewMonth, refreshKey])

  const historyDelete = useSelectDelete({
    onDelete: (ids) => {
      ids.forEach((id) => {
        const item = historyItems.find((row) => row.id === id)
        if (item) deleteCombinedHistoryItem(item)
      })
      setRefreshKey(Date.now())
      Taro.showToast({ title: '已删除', icon: 'none' })
    },
    confirm: {
      title: '删除确认',
      content: '确定删除选中的历史记录吗？该操作不可撤销。',
      cancelText: '取消',
      confirmText: '确定',
      confirmColor: '#FF75B3',
    },
  })

  const monthCells = useMemo(
    () => buildMonthCells(viewYear, viewMonth),
    [viewYear, viewMonth]
  )

  const weekCells = useMemo(() => buildWeekCells(weekAnchor), [weekAnchor])

  const gridCells = viewMode === 'month' ? monthCells : weekCells

  const dateTitle = useMemo(() => {
    if (viewMode === 'month') return formatMonthTitle(viewYear, viewMonth)
    return formatWeekTitle(weekCells)
  }, [viewMode, viewYear, viewMonth, weekCells])

  const shiftPrev = useCallback(() => {
    if (viewMode === 'month') {
      if (viewMonth === 0) {
        setViewYear((y) => y - 1)
        setViewMonth(11)
      } else {
        setViewMonth((m) => m - 1)
      }
      return
    }
    const next = new Date(weekAnchor)
    next.setDate(next.getDate() - 7)
    setWeekAnchor(next)
  }, [viewMode, viewMonth, weekAnchor])

  const shiftNext = useCallback(() => {
    if (viewMode === 'month') {
      if (viewMonth === 11) {
        setViewYear((y) => y + 1)
        setViewMonth(0)
      } else {
        setViewMonth((m) => m + 1)
      }
      return
    }
    const next = new Date(weekAnchor)
    next.setDate(next.getDate() + 7)
    setWeekAnchor(next)
  }, [viewMode, viewMonth, weekAnchor])

  const handleViewModeChange = useCallback(
    (mode) => {
      if (mode === 'week') {
        const anchor = new Date(
          viewYear,
          viewMonth,
          Math.min(new Date().getDate(), new Date(viewYear, viewMonth + 1, 0).getDate())
        )
        setWeekAnchor(anchor)
      }
      setViewMode(mode)
    },
    [viewYear, viewMonth]
  )

  const totalKcalDisplay = formatKcal(monthSummary.totalKcal || 0)
  const streakText = streakDays > 0 ? `连胜第${streakDays}天` : '连胜中断'

  return (
    <View className="cal-page">
      <View className="cal-page__header-safe">
        <View className="cal-page__topbar">
          <View
            className="cal-page__settings pressable"
            hoverClass="pressable--active"
            onClick={() => setSettingsOpen(true)}
          >
            <Text className="cal-page__settings-icon">⚙</Text>
            <Text className="cal-page__settings-text">设置</Text>
          </View>
        </View>

        <View className="cal-segment">
          <View
            className={`cal-segment__item ${viewMode === 'month' ? 'cal-segment__item--active' : ''}`}
            onClick={() => handleViewModeChange('month')}
          >
            <Text className={`cal-segment__text ${viewMode === 'month' ? 'cal-segment__text--active' : ''}`}>
              月
            </Text>
          </View>
          <View
            className={`cal-segment__item ${viewMode === 'week' ? 'cal-segment__item--active' : ''}`}
            onClick={() => handleViewModeChange('week')}
          >
            <Text className={`cal-segment__text ${viewMode === 'week' ? 'cal-segment__text--active' : ''}`}>
              周
            </Text>
          </View>
        </View>
      </View>

      <ScrollView className="cal-page__scroll" scrollY enhanced showScrollbar={false}>
        <View className="cal-page__inner">
          <View className="cal-card">
            <View className="cal-card__date-nav">
              <View className="cal-card__arrow pressable" hoverClass="pressable--active" onClick={shiftPrev}>
                <Text className="cal-card__arrow-icon">‹</Text>
              </View>
              <Text className="cal-card__date-title">{dateTitle}</Text>
              <View className="cal-card__arrow pressable" hoverClass="pressable--active" onClick={shiftNext}>
                <Text className="cal-card__arrow-icon">›</Text>
              </View>
            </View>

            <View className="cal-streak-banner">
              <View className="cal-streak-banner__left">
                <Text className="cal-streak-banner__flame">🔥</Text>
                <Text className="cal-streak-banner__text">{streakText}</Text>
              </View>
              <View className="cal-streak-banner__mascot">
                <Text className="cal-streak-banner__mascot-emoji">🦦</Text>
              </View>
            </View>

            <View className="cal-stats-row">
              <StatPill tone="purple" icon="🏋" value={`${monthSummary.activeDays || 0}天`} />
              <StatPill tone="blue" icon="⏱" value={`${monthSummary.totalMinutes || 0}分钟`} />
              <StatPill tone="orange" icon="🔥" value={`${totalKcalDisplay}千卡`} />
            </View>

            <View className="cal-heatmap">
              <View className="cal-heatmap__weekhead">
                {WEEK_LABELS.map((label) => (
                  <Text key={label} className="cal-heatmap__week-label">
                    {label}
                  </Text>
                ))}
              </View>
              <View className="cal-heatmap__grid">
                {gridCells.map((cell) => {
                  const kcal = cell.empty ? null : kcalMap[cell.dateKey]
                  const tags = cell.empty ? null : dayTagsMap[cell.dateKey]
                  const hasActivity = !cell.empty && (kcal || 0) > 0
                  const reached = demoMode ? hasActivity : hasActivity && (kcal || 0) >= activityGoal
                  return (
                    <DateCell
                      key={cell.key}
                      cell={cell}
                      kcal={kcal}
                      tags={tags}
                      reached={reached}
                    />
                  )
                })}
              </View>
            </View>
          </View>

          <Text className="cal-section-title">统计</Text>

          <View className="cal-exercise-card">
            <Text className="cal-exercise-card__title">锻炼时间</Text>
            {stats.actionGroups.length ? (
              <View className="cal-exercise-card__list">
                {stats.actionGroups.map((g) => {
                  const pct = stats.totalMinutes
                    ? Math.max(8, Math.round((g.minutes / stats.totalMinutes) * 100))
                    : 100
                  return (
                    <View key={g.name} className="cal-exercise-bar">
                      <View className="cal-exercise-bar__track">
                        <View className="cal-exercise-bar__fill" style={{ width: `${pct}%` }}>
                          <ClayIcon variant="run" size="sm" />
                          <Text className="cal-exercise-bar__count">X{g.count}</Text>
                        </View>
                      </View>
                      <View className="cal-exercise-bar__meta">
                        <Text className="cal-exercise-bar__min">{g.minutes}m</Text>
                        <Text className="cal-exercise-bar__name">{g.name}</Text>
                      </View>
                    </View>
                  )
                })}
              </View>
            ) : (
              <Text className="cal-exercise-card__empty">本月暂无锻炼记录</Text>
            )}
          </View>

          <View className="cal-stat-list">
            <StatMetricRow
              label="最长运动时间"
              value={stats.longest ? stats.longest.minutes : 0}
              unit="分钟"
              sub={stats.longest ? stats.longest.dateLabel : '--'}
            />
            <View className="cal-stat-list__divider" />
            <StatMetricRow
              label="最高强度"
              value={stats.highestMets ? stats.highestMets.mets : 0}
              unit="METs"
              sub={stats.highestMets ? stats.highestMets.dateLabel : '--'}
            />
            <View className="cal-stat-list__divider" />
            <StatMetricRow
              label="最高耗能"
              value={stats.highestKcal ? stats.highestKcal.kcal : 0}
              unit="千卡"
              sub={stats.highestKcal ? stats.highestKcal.dateLabel : '--'}
            />
            <View className="cal-stat-list__divider" />
            <StatMetricRow
              label="最高频率"
              value={stats.highestFreq ? stats.highestFreq.count : 0}
              unit="次"
              sub={stats.highestFreq ? stats.highestFreq.dateLabel : '--'}
            />
          </View>

          <View className="cal-equiv-card">
            <Text className="cal-equiv-card__title">总热量相当于</Text>
            <View className="cal-equiv-card__foods">
              {FOOD_EQUIVALENTS.map((emoji, i) => (
                <Text key={i} className="cal-equiv-card__food">
                  {emoji}
                </Text>
              ))}
            </View>
          </View>

          {historyItems.length ? (
            <SelectDeleteHeader
              title="历史"
              editMode={historyDelete.editMode}
              selectedTitle={historyDelete.headerTitle}
              onEnterEdit={historyDelete.enterEditMode}
              onCancelEdit={historyDelete.exitEditMode}
            />
          ) : (
            <Text className="cal-section-title">历史</Text>
          )}
          {historyItems.length ? (
            <View className="cal-history">
              {historyItems.map((item) => (
                <View
                  key={item.id}
                  className="cal-history__row"
                  onClick={() => {
                    if (historyDelete.editMode) historyDelete.toggleSelect(item.id)
                  }}
                >
                  {historyDelete.editMode ? (
                    <SelectDeleteCheckbox
                      checked={historyDelete.isSelected(item.id)}
                      onToggle={() => historyDelete.toggleSelect(item.id)}
                    />
                  ) : null}
                  <View className="cal-history__icon">
                    <ClayIcon variant={item.iconVariant || 'run'} size="sm" />
                  </View>
                  <View className="cal-history__main">
                    <Text className="cal-history__title">{item.title}</Text>
                    <Text className="cal-history__sub">{item.sub}</Text>
                  </View>
                  {!historyDelete.editMode ? (
                    <Text className="cal-history__arrow">›</Text>
                  ) : null}
                </View>
              ))}
            </View>
          ) : (
            <View className="cal-history cal-history--empty">
              <Text className="cal-history__empty-text">暂无记录</Text>
            </View>
          )}
          <Text className="cal-history__footnote">
            {historyShowsRecentFallback
              ? '当前查看月份暂无记录，已展示最近 5 条历史。查看更多请前往首页体重计划右上角进入消耗与数据。'
              : '仅展示最近 5 条记录。查看更多数据请前往首页体重计划卡片右上角按钮，进入消耗与数据查看。'}
          </Text>
        </View>
      </ScrollView>

      <CalendarSettingsSheet open={settingsOpen} onClose={() => setSettingsOpen(false)} />

      <SelectDeleteBottomBar
        visible={historyDelete.editMode}
        count={historyDelete.selectedCount}
        onDelete={historyDelete.requestDelete}
      />
    </View>
  )
}
