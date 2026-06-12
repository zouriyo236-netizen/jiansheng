import { View, Text, ScrollView, Input } from '@tarojs/components'
import Taro, { useDidShow, useRouter } from '@tarojs/taro'
import { useCallback, useEffect, useMemo, useState } from 'react'
import {
  buildMonthTimelineDays,
  getMonthOptions,
  getTodayDateKey,
  getBurnSummary,
  getExtraByDate,
  addExtraConsumeItem,
  getDataOverviewMetrics,
  getActivityRingData,
  getAllWorkoutConsumeRecords,
  getConsumeRecordsForDate,
  deleteExtraConsumeItem,
  CONSUME_SECTIONS,
  CONSUME_UPDATED,
  calcBmrKcal,
} from '../../utils/consumeCenter'
import {
  deleteWorkoutLog,
  getWorkoutLogsForDate,
  WORKOUT_LOGS_UPDATED,
} from '../../utils/workoutStorage'
import { useSecondaryPageTabBar } from '../../hooks/useSecondaryPageTabBar'
import { useSelectDelete } from '../../hooks/useSelectDelete'
import { SelectDeleteCheckbox, SelectDeleteBottomBar } from '../../components/SelectDelete'
import '../../components/SelectDelete/selectDelete.scss'
import { ThreeMonthDateSheet } from '../healthRings/ThreeMonthDateSheet'
import './index.scss'

function clampDateKeyToMonth(dateKey, monthOffset) {
  const now = new Date()
  const anchor = new Date(now.getFullYear(), now.getMonth() - monthOffset, 1)
  const year = anchor.getFullYear()
  const month = anchor.getMonth()
  const daysInMonth = new Date(year, month + 1, 0).getDate()
  const parts = String(dateKey || '').split('-').map(Number)
  const day = Math.min(Math.max(1, parts[2] || 1), daysInMonth)
  return `${year}-${String(month + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}`
}

function TimelineBar({
  monthLabel,
  days,
  selectedKey,
  onSelectDay,
  onToggleMonth,
  monthOpen,
  onOpenDatePicker,
}) {
  return (
    <View className="co-timeline">
      <View className="co-timeline__top">
        <View
          className="co-month pressable"
          hoverClass="pressable--active"
          onClick={onToggleMonth}
        >
          <Text className="co-month__text">{monthLabel}</Text>
          <Text className={`co-month__arrow ${monthOpen ? 'co-month__arrow--open' : ''}`}>▼</Text>
        </View>
        <Text className="co-timeline__hint">左右滑动选日期</Text>
      </View>

      {monthOpen && (
        <View className="co-month-panel">
          {getMonthOptions().map((m) => (
            <View
              key={m.offset}
              className="co-month-panel__item pressable"
              hoverClass="pressable--active"
              onClick={() => onToggleMonth(m.offset)}
            >
              <Text className="co-month-panel__text">{m.label}</Text>
            </View>
          ))}
        </View>
      )}

      <ScrollView
        className="co-days-scroll"
        scrollX
        enhanced
        showScrollbar={false}
        scrollIntoView={selectedKey ? `day-${selectedKey}` : ''}
        scrollWithAnimation
      >
        <View className="co-days">
          {days.map((d) => (
            <View
              key={d.dateKey}
              id={`day-${d.dateKey}`}
              className={`co-day pressable ${selectedKey === d.dateKey ? 'co-day--active' : ''} ${d.isToday ? 'co-day--today' : ''}`}
              hoverClass="pressable--active"
              onClick={() => onSelectDay(d.dateKey)}
            >
              <Text className="co-day__week">{d.weekday.replace('周', '')}</Text>
              <Text className="co-day__num">{d.day}</Text>
              {d.isToday && <View className="co-day__dot" />}
            </View>
          ))}
          <View
            className="co-day co-day--picker pressable"
            hoverClass="pressable--active"
            onClick={onOpenDatePicker}
          >
            <Text className="co-day__plus">+</Text>
          </View>
        </View>
      </ScrollView>
    </View>
  )
}

function ActivityRings({ data, onAddRecord }) {
  const kcalPct = Math.min(100, Math.round((data.kcal.current / data.kcal.target) * 100))
  const trainPct = Math.min(100, Math.round((data.train.current / data.train.target) * 100))
  const stepsPct = Math.min(100, Math.round((data.steps.current / data.steps.target) * 100))

  return (
    <View className="co-rings">
      <View className="co-rings__duck">🦆</View>
      <View className="co-rings__stage">
        <View
          className="co-ring co-ring--outer"
          style={{
            background: `conic-gradient(#FF75B3 0% ${kcalPct}%, rgba(255,117,179,0.12) ${kcalPct}% 100%)`,
          }}
        >
          <View
            className="co-ring co-ring--mid"
            style={{
              background: `conic-gradient(#FF9EC4 0% ${trainPct}%, rgba(255,158,196,0.15) ${trainPct}% 100%)`,
            }}
          >
            <View
              className="co-ring co-ring--inner"
              style={{
                background: `conic-gradient(#FFB6D8 0% ${stepsPct}%, rgba(255,182,216,0.12) ${stepsPct}% 100%)`,
              }}
            >
              <View className="co-ring__core">
                <Text className="co-ring__emoji">✨</Text>
              </View>
            </View>
          </View>
        </View>
      </View>

      <View className="co-rings__stats">
        <View
          className="co-ring-stat pressable"
          hoverClass="pressable--active"
          onClick={onAddRecord}
        >
          <View className="co-ring-stat__dot co-ring-stat__dot--pink" />
          <Text className="co-ring-stat__label">活动热量</Text>
          <Text className="co-ring-stat__val">
            {data.kcal.current}/{data.kcal.target} 千卡
          </Text>
        </View>
        <View className="co-ring-stat">
          <View className="co-ring-stat__dot co-ring-stat__dot--pink-soft" />
          <Text className="co-ring-stat__label">训练时长</Text>
          <Text className="co-ring-stat__val">
            {data.train.current}/{data.train.target} 分钟
          </Text>
        </View>
        <View className="co-ring-stat">
          <View className="co-ring-stat__dot co-ring-stat__dot--pink-light" />
          <Text className="co-ring-stat__label">今日步数</Text>
          <Text className="co-ring-stat__val">{data.steps.current} 步</Text>
        </View>
      </View>

      <View
        className="co-add-record pressable"
        hoverClass="pressable--active"
        onClick={onAddRecord}
      >
        <Text className="co-add-record__text">+ 添加记录</Text>
      </View>
    </View>
  )
}

function ConsumeSectionBlock({ section, items, totalKcal, highlight }) {
  return (
    <View className={`co-block ${highlight ? 'co-block--highlight' : ''}`}>
      <View className="co-block__head">
        <Text className="co-block__icon">{section.icon}</Text>
        <Text className="co-block__title">{section.title}</Text>
        <Text className="co-block__sum">{totalKcal} kcal</Text>
      </View>
      <View className="co-block__list">
        {items.length === 0 ? (
          <Text className="co-block__empty">这一天还没有记录，去添加一点元气吧～</Text>
        ) : (
          items.map((item) => (
            <View key={item.id} className="co-block__row">
              <Text className="co-block__row-text">{item.text}</Text>
              <Text className="co-block__row-kcal">+{item.kcal} kcal</Text>
            </View>
          ))
        )}
      </View>
    </View>
  )
}

function ExtraAddSheet({ open, value, onChange, onClose, onSubmit }) {
  return (
    <View className={`co-add-sheet ${open ? 'co-add-sheet--open' : ''}`}>
      <View className="co-add-sheet__mask" catchMove onClick={onClose} />
      <View className="co-add-sheet__panel">
        <View className="co-add-sheet__handle" />
        <Text className="co-add-sheet__title">添加多余消耗</Text>
        <Text className="co-add-sheet__sub">
          例如：刚才扫地擦窗 30 分钟 / 跟着视频做了 20 分钟拉伸
        </Text>
        <Input
          className="co-add-sheet__input"
          placeholder="描述你刚才做了什么～"
          placeholderClass="co-add-sheet__ph"
          value={value}
          onInput={(e) => onChange(e.detail.value)}
        />
        <View
          className="co-add-sheet__btn pressable"
          hoverClass="pressable--active"
          onClick={onSubmit}
        >
          <Text className="co-add-sheet__btn-text">智能识别并添加</Text>
        </View>
      </View>
    </View>
  )
}

function ConsumeRecordsPanel({ records, editMode, isSelected, onToggleSelect, onEnterEdit, onCancelEdit }) {
  return (
    <View className="co-records">
      <View className="co-records__head">
        <Text className="co-records__title">消耗记录</Text>
        {records.length > 0 ? (
          <Text
            className="co-records__edit pressable"
            hoverClass="pressable--active"
            onClick={editMode ? onCancelEdit : onEnterEdit}
          >
            {editMode ? '取消' : '选择'}
          </Text>
        ) : null}
      </View>
      {records.length === 0 ? (
        <Text className="co-records__empty">还没有健身记录，去添加一点元气吧～</Text>
      ) : (
        <View className="co-records__list">
          {records.map((item) => (
            <View
              key={item.id}
              className="co-records__row"
              onClick={() => {
                if (editMode) onToggleSelect?.(item.id)
              }}
            >
              {editMode ? (
                <SelectDeleteCheckbox
                  checked={isSelected?.(item.id)}
                  onToggle={() => onToggleSelect?.(item.id)}
                />
              ) : null}
              <View className="co-records__main">
                <Text className="co-records__text">{item.text}</Text>
              </View>
              <Text className="co-records__kcal">+{item.kcal} kcal</Text>
            </View>
          ))}
        </View>
      )}
    </View>
  )
}

export default function ConsumeOverview() {
  const router = useRouter()
  const [mainTab, setMainTab] = useState('consume')
  const [monthOffset, setMonthOffset] = useState(0)
  const [monthOpen, setMonthOpen] = useState(false)
  const [selectedDate, setSelectedDate] = useState(getTodayDateKey())
  const [highlightSection, setHighlightSection] = useState('')
  const [addOpen, setAddOpen] = useState(false)
  const [addText, setAddText] = useState('')
  const [dateSheetOpen, setDateSheetOpen] = useState(false)
  const [refreshKey, setRefreshKey] = useState(0)

  useSecondaryPageTabBar()

  useDidShow(() => {
    setRefreshKey((k) => k + 1)
    if (!router.params?.dateKey) {
      setSelectedDate(getTodayDateKey())
      setMonthOffset(0)
    }
  })

  useEffect(() => {
    const bump = () => setRefreshKey((k) => k + 1)
    Taro.eventCenter.on(WORKOUT_LOGS_UPDATED, bump)
    Taro.eventCenter.on(CONSUME_UPDATED, bump)
    return () => {
      Taro.eventCenter.off(WORKOUT_LOGS_UPDATED, bump)
      Taro.eventCenter.off(CONSUME_UPDATED, bump)
    }
  }, [])

  useEffect(() => {
    const tab = router.params?.tab
    const section = router.params?.section || ''
    const dateKey = router.params?.dateKey
    if (tab === 'data') setMainTab('data')
    else setMainTab('consume')
    if (dateKey) setSelectedDate(dateKey)
    if (section) setHighlightSection(section)
    setTimeout(() => setHighlightSection(''), 2400)
  }, [router.params])

  const monthOptions = useMemo(() => getMonthOptions(), [])
  const monthLabel = monthOptions.find((m) => m.offset === monthOffset)?.label || '本月'
  const days = useMemo(() => buildMonthTimelineDays(monthOffset), [monthOffset, refreshKey])

  const burn = useMemo(
    () => getBurnSummary({ dateKey: selectedDate }),
    [selectedDate, refreshKey]
  )

  const extras = useMemo(
    () => getExtraByDate(selectedDate),
    [selectedDate, refreshKey]
  )

  const metrics = useMemo(() => getDataOverviewMetrics(), [refreshKey])
  const rings = useMemo(() => getActivityRingData(selectedDate), [selectedDate, refreshKey])

  const consumeRecords = useMemo(() => {
    const workouts = getAllWorkoutConsumeRecords()
    const extras = getConsumeRecordsForDate(selectedDate).filter((r) => r.kind === 'extra')
    return [...workouts, ...extras].sort((a, b) => b.time - a.time)
  }, [selectedDate, refreshKey])

  const recordDelete = useSelectDelete({
    onDelete: (ids) => {
      ids.forEach((id) => {
        const item = consumeRecords.find((r) => r.id === id)
        if (!item) return
        if (item.kind === 'workout') deleteWorkoutLog(id)
        else deleteExtraConsumeItem(id)
      })
      setRefreshKey((k) => k + 1)
      Taro.showToast({ title: '已删除', icon: 'none' })
    },
  })

  const sectionData = useMemo(() => {
    const bmrItems =
      selectedDate === getTodayDateKey()
        ? [{ id: 'bmr_base', text: '基础代谢（自动估算）', kcal: calcBmrKcal() }]
        : [{ id: 'bmr_base', text: '基础代谢', kcal: calcBmrKcal() }]

    const activityExtras = extras.filter((e) => e.section === 'activity')
    const workoutItems = getWorkoutLogsForDate(selectedDate).map((log) => ({
      id: log.id,
      text: `${log.actionName || '运动'} · ${log.minutes || 0}分钟`,
      kcal: Number(log.kcal) || 0,
    }))
    let activityItems = [
      ...workoutItems,
      ...activityExtras.map((e) => ({ id: e.id, text: e.text, kcal: e.kcal })),
    ]
    if (activityItems.length === 0 && burn.activity > 0) {
      activityItems = [{ id: 'activity_base', text: '日常活动（基础估算）', kcal: 120 }]
    }

    const totalItems = [
      { id: 't1', text: '基础代谢合计', kcal: burn.bmr },
      { id: 't2', text: '活动消耗合计', kcal: burn.activity },
    ]

    return {
      bmr: { items: bmrItems, total: burn.bmr },
      activity: { items: activityItems, total: burn.activity },
      total: { items: totalItems, total: burn.total },
    }
  }, [selectedDate, extras, burn, refreshKey])

  const handleToggleMonth = useCallback(
    (offset) => {
      if (typeof offset === 'number') {
        setMonthOffset(offset)
        setMonthOpen(false)
        setSelectedDate((prev) => clampDateKeyToMonth(prev, offset))
        return
      }
      setMonthOpen((v) => !v)
    },
    []
  )

  const handlePickDate = useCallback((dateKey) => {
    setSelectedDate(dateKey)
    const now = new Date()
    const [y, m] = dateKey.split('-').map(Number)
    const target = new Date(y, m - 1, 1)
    const diffMonths =
      (now.getFullYear() - target.getFullYear()) * 12 + (now.getMonth() - target.getMonth())
    if (diffMonths >= 0 && diffMonths <= 2) {
      setMonthOffset(diffMonths)
    }
  }, [])

  const handleSubmitExtra = useCallback(() => {
    const text = addText.trim()
    if (!text) {
      Taro.showToast({ title: '请先描述你的活动', icon: 'none' })
      return
    }
    const item = addExtraConsumeItem({ text, dateKey: selectedDate })
    setAddText('')
    setAddOpen(false)
    setRefreshKey((k) => k + 1)
    Taro.showToast({
      title: `已归入${item.section === 'bmr' ? '基础代谢' : '活动消耗'}`,
      icon: 'success',
    })
  }, [addText, selectedDate])

  const goConsumeFromData = useCallback(() => {
    setMainTab('consume')
    setHighlightSection('activity')
    setTimeout(() => setHighlightSection(''), 2000)
  }, [])

  return (
    <View className={`co-page ${addOpen || dateSheetOpen ? 'co-page--locked' : ''}`}>
      <View className="co-page__header-safe">
        <View className="co-page__nav">
          <View
            className="co-page__back pressable"
            hoverClass="pressable--active"
            onClick={() => Taro.navigateBack()}
          >
            <Text className="co-page__back-icon">‹</Text>
          </View>
          <Text className="co-page__title">消耗与数据</Text>
          <View className="co-page__nav-spacer" />
        </View>
        <View className="co-page__header-body">
      <View className="co-tabs">
        <View
          className={`co-tab pressable ${mainTab === 'consume' ? 'co-tab--active' : ''}`}
          hoverClass="pressable--active"
          onClick={() => setMainTab('consume')}
        >
          <Text className="co-tab__text">消耗总览</Text>
        </View>
        <View
          className={`co-tab pressable ${mainTab === 'data' ? 'co-tab--active' : ''}`}
          hoverClass="pressable--active"
          onClick={() => setMainTab('data')}
        >
          <Text className="co-tab__text">数据概览</Text>
        </View>
      </View>

      <TimelineBar
        monthLabel={monthLabel}
        days={days}
        selectedKey={selectedDate}
        onSelectDay={setSelectedDate}
        onToggleMonth={handleToggleMonth}
        monthOpen={monthOpen}
        onOpenDatePicker={() => setDateSheetOpen(true)}
      />
        </View>
      </View>

      <ScrollView className="co-scroll" scrollY enhanced showScrollbar={false}>
        {mainTab === 'consume' ? (
          <View className="co-consume">
            <View className="co-quick-add">
              <View
                className="co-quick-add__btn pressable"
                hoverClass="pressable--active"
                onClick={() => setAddOpen(true)}
              >
                <Text className="co-quick-add__plus">+</Text>
              </View>
              <Text className="co-quick-add__text">添加多余消耗</Text>
            </View>

            <ConsumeSectionBlock
              section={CONSUME_SECTIONS.bmr}
              items={sectionData.bmr.items}
              totalKcal={sectionData.bmr.total}
              highlight={highlightSection === 'bmr'}
            />
            <ConsumeSectionBlock
              section={CONSUME_SECTIONS.activity}
              items={sectionData.activity.items}
              totalKcal={sectionData.activity.total}
              highlight={highlightSection === 'activity'}
            />
            <ConsumeSectionBlock
              section={CONSUME_SECTIONS.total}
              items={sectionData.total.items}
              totalKcal={sectionData.total.total}
              highlight={highlightSection === 'total'}
            />

            <ConsumeRecordsPanel
              records={consumeRecords}
              editMode={recordDelete.editMode}
              isSelected={recordDelete.isSelected}
              onToggleSelect={recordDelete.toggleSelect}
              onEnterEdit={recordDelete.enterEditMode}
              onCancelEdit={recordDelete.exitEditMode}
            />
          </View>
        ) : (
          <View className="co-data">
            <View className="co-metrics">
              <View className="co-metric">
                <Text className="co-metric__label">BMI 值</Text>
                <Text className="co-metric__val">{metrics.bmi}</Text>
                <Text className="co-metric__sub">{metrics.bmiLabel}</Text>
              </View>
              <View className="co-metric">
                <Text className="co-metric__label">预估体脂率</Text>
                <Text className="co-metric__val">{metrics.fatPct}%</Text>
              </View>
              <View className="co-metric">
                <Text className="co-metric__label">基础代谢</Text>
                <Text className="co-metric__val co-metric__val--sm">{metrics.bmr}</Text>
                <Text className="co-metric__sub">千卡/天</Text>
              </View>
            </View>

            <ActivityRings data={rings} onAddRecord={goConsumeFromData} />
          </View>
        )}
        <View className="co-scroll__pad" />
      </ScrollView>

      <ExtraAddSheet
        open={addOpen}
        value={addText}
        onChange={setAddText}
        onClose={() => setAddOpen(false)}
        onSubmit={handleSubmitExtra}
      />

      <ThreeMonthDateSheet
        open={dateSheetOpen}
        selectedDateKey={selectedDate}
        onClose={() => setDateSheetOpen(false)}
        onSelectDate={handlePickDate}
      />

      <SelectDeleteBottomBar
        visible={recordDelete.editMode}
        count={recordDelete.selectedCount}
        onDelete={recordDelete.requestDelete}
      />
    </View>
  )
}
