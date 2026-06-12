import { View, Text, ScrollView } from '@tarojs/components'
import Taro, { useDidShow, useUnload } from '@tarojs/taro'
import { useCallback, useMemo, useState } from 'react'
import { WaterAstronautPenguin } from '../../components/WaterAstronautPenguin/WaterAstronautPenguin'
import { DrinkClayIcon, resolveClayDrinkType } from '../../components/DrinkClayIcon'
import { QUICK_DRINKS } from '../../utils/waterDrinkCatalog'
import {
  addWaterLog,
  deleteWaterLog,
  formatMl,
  getWaterLogs,
  getWaterGoal,
} from '../../utils/waterStorage'
import { parseDateKey, toDateKey } from '../../utils/userState'
import { WaterCalendarSheet } from './WaterCalendarSheet'
import { hideTabBarForOverlay, showTabBarAfterOverlay } from '../../utils/tabBar'
import { WaterConfigSheet } from './WaterConfigSheet'
import { WaterHydrationInfoSheet } from './WaterHydrationInfoSheet'
import { WaterKeyboardSheet } from './WaterKeyboardSheet'
import { WaterDrinkLibrarySheet } from './WaterDrinkLibrarySheet'
import { useSelectDelete } from '../../hooks/useSelectDelete'
import './waterDateSwitcher.scss'
import './index.scss'

const TIME_TABS = ['天', '周', '月', '年']

const QUICK_CLAY_TYPES = {
  水: 'water',
  美式咖啡: 'coffee',
  茶: 'tea',
  奶茶: 'milk_tea',
  牛奶: 'milk',
  拿铁: 'latte',
}

function shiftDateKey(dateKey, deltaDays) {
  const { year, month, day } = parseDateKey(dateKey)
  return toDateKey(new Date(year, month, day + deltaDays))
}

function getMondayKey(dateKey) {
  const { year, month, day } = parseDateKey(dateKey)
  const d = new Date(year, month, day)
  const dow = d.getDay()
  const diff = dow === 0 ? -6 : 1 - dow
  d.setDate(d.getDate() + diff)
  return toDateKey(d)
}

function filterLogsByTab(logs, activeTab, anchorDateKey) {
  const { year, month } = parseDateKey(anchorDateKey)

  if (activeTab === '天') {
    return logs.filter((l) => l.dateKey === anchorDateKey)
  }
  if (activeTab === '周') {
    const monday = getMondayKey(anchorDateKey)
    const mon = parseDateKey(monday)
    const start = new Date(mon.year, mon.month, mon.day)
    const end = new Date(start)
    end.setDate(end.getDate() + 6)
    return logs.filter((l) => {
      const p = parseDateKey(l.dateKey)
      const dt = new Date(p.year, p.month, p.day)
      return dt >= start && dt <= end
    })
  }
  if (activeTab === '月') {
    return logs.filter((l) => {
      const p = parseDateKey(l.dateKey)
      return p.year === year && p.month === month
    })
  }
  if (activeTab === '年') {
    return logs.filter((l) => parseDateKey(l.dateKey).year === year)
  }
  return logs
}

function buildRangeLabel(activeTab, anchorDateKey, todayKey) {
  const { year, month, day } = parseDateKey(anchorDateKey)
  if (activeTab === '天') {
    if (anchorDateKey === todayKey) return '今日'
    return `${month + 1}月${day}日`
  }
  if (activeTab === '周') return '本周'
  if (activeTab === '月') return `${month + 1}月`
  if (activeTab === '年') return `${year}年`
  return '今日'
}

function getDaysInMonth(year, month) {
  return new Date(year, month + 1, 0).getDate()
}

/** 按天/周/月/年缩放饮水目标 */
function resolveRangeGoalMl(activeTab, anchorDateKey, dailyMl = 1500) {
  const daily = Math.max(1, Number(dailyMl) || 1500)
  const { year, month } = parseDateKey(anchorDateKey)

  if (activeTab === '周') return daily * 7
  if (activeTab === '月') return daily * getDaysInMonth(year, month)
  if (activeTab === '年') return daily * 365
  return daily
}

export default function WaterPage() {
  const [activeTab, setActiveTab] = useState('天')
  const [isCalendarOpen, setIsCalendarOpen] = useState(false)
  const [anchorDateKey, setAnchorDateKey] = useState(() => toDateKey())
  const [configOpen, setConfigOpen] = useState(() => {
    try {
      return Taro.getCurrentInstance()?.router?.params?.openConfig === '1'
    } catch (e) {
      return false
    }
  })
  const [hydrationInfoOpen, setHydrationInfoOpen] = useState(false)
  const [libraryOpen, setLibraryOpen] = useState(false)
  const [keyboardOpen, setKeyboardOpen] = useState(false)
  const [selectedDrink, setSelectedDrink] = useState(null)
  const [keyboardDefaultMl, setKeyboardDefaultMl] = useState('200')
  const [refreshKey, setRefreshKey] = useState(0)

  const reload = useCallback(() => {
    setRefreshKey((k) => k + 1)
  }, [])

  const historyDelete = useSelectDelete({
    onDelete: (ids) => {
      ids.forEach((id) => deleteWaterLog(id))
      reload()
      Taro.showToast({ title: '已删除', icon: 'none' })
    },
    confirm: {
      title: '删除确认',
      content: '您确定要删除选中的打卡记录吗？该操作无法撤销。',
      cancelText: '取消',
      confirmText: '确定',
      confirmColor: '#FF75B3',
    },
  })

  const todayKey = useMemo(() => toDateKey(), [refreshKey])

  useDidShow(() => {
    hideTabBarForOverlay()
    reload()
  })

  useUnload(() => {
    showTabBarAfterOverlay()
  })

  const goal = useMemo(() => getWaterGoal(), [refreshKey])

  const allLogs = useMemo(() => getWaterLogs(), [refreshKey])

  const rangeLogs = useMemo(
    () => filterLogsByTab(allLogs, activeTab, anchorDateKey),
    [allLogs, activeTab, anchorDateKey]
  )

  const rangeTotal = useMemo(
    () => rangeLogs.reduce((sum, l) => sum + l.amountMl, 0),
    [rangeLogs]
  )

  const activeRangeText = useMemo(
    () => buildRangeLabel(activeTab, anchorDateKey, todayKey),
    [activeTab, anchorDateKey, todayKey]
  )

  const calendarMode = activeTab === '天' ? 'day' : activeTab === '年' ? 'none' : 'day'

  const rangeGoalMl = useMemo(
    () => resolveRangeGoalMl(activeTab, anchorDateKey, goal.dailyMl),
    [activeTab, anchorDateKey, goal.dailyMl]
  )

  const displayPct = useMemo(() => {
    if (!rangeGoalMl) return 0
    return Math.min(100, Math.round((rangeTotal / rangeGoalMl) * 100))
  }, [rangeTotal, rangeGoalMl])

  const canGoNext = useMemo(() => {
    if (activeTab === '天') return anchorDateKey < todayKey
    return false
  }, [activeTab, anchorDateKey, todayKey])

  const handleTabChange = useCallback(
    (tab) => {
      setActiveTab(tab)
      historyDelete.exitEditMode()
      if (tab === '天') setAnchorDateKey(todayKey)
    },
    [historyDelete, todayKey]
  )

  const handlePrevRange = useCallback(() => {
    if (activeTab === '天') {
      setAnchorDateKey((k) => shiftDateKey(k, -1))
    }
  }, [activeTab])

  const handleNextRange = useCallback(() => {
    if (activeTab === '天' && canGoNext) {
      setAnchorDateKey((k) => shiftDateKey(k, 1))
    }
  }, [activeTab, canGoNext])

  const handleOpenCalendar = useCallback(() => {
    if (activeTab === '天') setIsCalendarOpen(true)
  }, [activeTab])

  const handleSelectDate = useCallback((dateKey) => {
    setAnchorDateKey(dateKey)
    setIsCalendarOpen(false)
  }, [])

  const handleBack = useCallback(() => {
    Taro.navigateBack()
  }, [])

  const openKeyboardForDrink = useCallback((drink, defaultMl = 200) => {
    setSelectedDrink(drink)
    setKeyboardDefaultMl(String(defaultMl))
    setKeyboardOpen(true)
  }, [])

  const handleQuickDrink = useCallback(
    (drink) => {
      openKeyboardForDrink({ name: drink.name }, drink.defaultMl)
    },
    [openKeyboardForDrink]
  )

  const handleLibraryPick = useCallback(
    (drink) => {
      openKeyboardForDrink({ name: drink.name }, 200)
    },
    [openKeyboardForDrink]
  )

  const handleKeyboardSave = useCallback(
    ({ drink, amountMl }) => {
      addWaterLog({
        drinkId: drink?.id || `drink_${Date.now()}`,
        drinkName: drink?.name || '水',
        amountMl,
      })
      Taro.showToast({ title: `+${amountMl}毫升`, icon: 'none' })
      reload()
    },
    [reload]
  )

  const toggleEditMode = useCallback(() => {
    if (historyDelete.editMode) {
      historyDelete.exitEditMode()
    } else {
      historyDelete.enterEditMode()
    }
  }, [historyDelete])

  const historyItems =
    rangeLogs.length > 0
      ? rangeLogs
      : [
          {
            id: 'demo-1',
            drinkName: '水',
            amountMl: 200,
            timeLabel: '13:28',
            isDefault: true,
          },
          {
            id: 'demo-2',
            drinkName: '美式咖啡',
            amountMl: 200,
            timeLabel: '13:27',
          },
          {
            id: 'demo-3',
            drinkName: '茶',
            amountMl: 200,
            timeLabel: '12:05',
          },
        ]

  const isDemoHistory = rangeLogs.length === 0
  const headerTitle = historyDelete.editMode
    ? `已选择 (${historyDelete.selectedCount})`
    : '喝水'

  return (
    <View className="water-page">
      <View className="water-page__header">
        <Text
          className="water-page__back pressable"
          hoverClass="pressable--active"
          onClick={handleBack}
        >
          ‹
        </Text>
        <Text className="water-page__title">{headerTitle}</Text>
        <Text
          className="water-page__gear pressable"
          hoverClass="pressable--active"
          onClick={() => setConfigOpen(true)}
        >
          ⚙️
        </Text>
      </View>

      <ScrollView className="water-page__scroll" scrollY enhanced showScrollbar={false}>
        <View className="water-page__content">
          <View className="water-tabs">
            {TIME_TABS.map((t) => {
              const active = activeTab === t
              return (
                <View
                  key={t}
                  className={`water-tabs__item ${active ? 'water-tabs__item--active' : ''} pressable`}
                  hoverClass="pressable--active"
                  onClick={() => handleTabChange(t)}
                >
                  <Text
                    className={`water-tabs__item-text ${
                      active ? 'water-tabs__item-text--active' : ''
                    }`}
                  >
                    {t}
                  </Text>
                </View>
              )
            })}
          </View>

          <View className="water-date-switcher">
            <View
              className="water-date-switcher__arrow pressable"
              hoverClass="pressable--active"
              onClick={handlePrevRange}
            >
              <Text className="water-date-switcher__arrow-icon">‹</Text>
            </View>
            <View
              className={`water-date-switcher__center pressable ${
                calendarMode === 'none' ? 'water-date-switcher__center--disabled' : ''
              }`}
              hoverClass={calendarMode !== 'none' ? 'pressable--active' : undefined}
              onClick={handleOpenCalendar}
            >
              <Text className="water-date-switcher__label">{activeRangeText}</Text>
              {calendarMode !== 'none' ? (
                <Text className="water-date-switcher__caret">▼</Text>
              ) : null}
            </View>
            <View
              className={`water-date-switcher__arrow ${
                canGoNext ? 'pressable' : 'water-date-switcher__arrow--disabled'
              }`}
              hoverClass={canGoNext ? 'pressable--active' : undefined}
              onClick={canGoNext ? handleNextRange : undefined}
            >
              <Text
                className={`water-date-switcher__arrow-icon ${
                  canGoNext ? '' : 'water-date-switcher__arrow-icon--disabled'
                }`}
              >
                ›
              </Text>
            </View>
          </View>

          <View className="water-gauge">
            <View className="water-gauge__row">
              <Text className="water-gauge__val">{formatMl(rangeTotal || 600)}</Text>
              <Text className="water-gauge__unit">毫升</Text>
            </View>
            <Text className="water-gauge__pct">{displayPct}%</Text>
            <View className="water-gauge__penguin">
              <WaterAstronautPenguin />
            </View>
          </View>

          <ScrollView
            className="water-quick"
            scrollX
            enhanced
            showScrollbar={false}
          >
            <View className="water-quick__inner">
              {QUICK_DRINKS.map((d) => (
                <View
                  key={d.name}
                  className="water-quick__item pressable"
                  hoverClass="pressable--active"
                  onClick={() => handleQuickDrink(d)}
                >
                  <DrinkClayIcon type={QUICK_CLAY_TYPES[d.name] || 'water'} size="lg" />
                  <Text className="water-quick__label">{d.name}</Text>
                </View>
              ))}
              <View
                className="water-quick__item pressable"
                hoverClass="pressable--active"
                onClick={() => setConfigOpen(true)}
              >
                <View className="water-quick__add">
                  <Text className="water-quick__add-text">+</Text>
                </View>
              </View>
            </View>
          </ScrollView>

          <View className="water-card water-card--intake">
            <View className="water-card__intake-head">
              <Text className="water-card__section-title">{activeRangeText}摄入量</Text>
              <View
                className="water-card__help-btn pressable"
                hoverClass="pressable--active"
                onClick={() => setHydrationInfoOpen(true)}
              >
                <Text className="water-card__help">?</Text>
              </View>
            </View>
            <Text className="water-card__intake-val">
              {formatMl(rangeTotal || 600)}
              <Text className="water-card__intake-goal">
                {' '}
                / {formatMl(rangeGoalMl)}毫升
              </Text>
            </Text>
            <View className="water-card__progress">
              <View
                className="water-card__progress-fill"
                style={{ width: `${Math.min(100, displayPct)}%` }}
              />
            </View>
          </View>

          <View className="water-card water-card--history">
            <View className="water-card__history-head">
              <Text className="water-card__section-title">历史记录</Text>
              {!isDemoHistory ? (
                <Text
                  className="water-card__trash pressable"
                  hoverClass="pressable--active"
                  onClick={toggleEditMode}
                >
                  {historyDelete.editMode ? '取消' : '🗑️'}
                </Text>
              ) : (
                <Text
                  className="water-card__library pressable"
                  hoverClass="pressable--active"
                  onClick={() => setLibraryOpen(true)}
                >
                  +
                </Text>
              )}
            </View>

            {historyItems.map((item, idx) => {
              const itemPct = Math.min(
                100,
                Math.round((item.amountMl / (goal.dailyMl || 1500)) * 100)
              )
              const clayType = resolveClayDrinkType(item.drinkName)
              const isChecked = historyDelete.isSelected(item.id)
              const isLast = idx === historyItems.length - 1

              return (
                <View
                  key={item.id}
                  className={`water-history-row ${isLast ? 'water-history-row--last' : ''} ${
                    historyDelete.editMode && !isDemoHistory ? 'pressable' : ''
                  }`}
                  hoverClass={
                    historyDelete.editMode && !isDemoHistory ? 'pressable--active' : undefined
                  }
                  onClick={() => {
                    if (!isDemoHistory && historyDelete.editMode) {
                      historyDelete.toggleSelect(item.id)
                    }
                  }}
                >
                  {historyDelete.editMode && !isDemoHistory ? (
                    <View
                      className={`water-history-row__checkbox ${
                        isChecked ? 'water-history-row__checkbox--on' : ''
                      }`}
                    >
                      {isChecked ? <View className="water-history-row__checkbox-dot" /> : null}
                    </View>
                  ) : null}

                  <View className="water-history-row__main">
                    <View className="water-history-row__left">
                      <DrinkClayIcon type={clayType} size="sm" />
                      <View className="water-history-row__text">
                        <Text className="water-history-row__amount">
                          {formatMl(item.amountMl)}毫升
                        </Text>
                        <Text className="water-history-row__sub">
                          {item.drinkName} {item.timeLabel}
                          {item.isDefault ? ' (默认)' : ''}
                        </Text>
                      </View>
                    </View>
                    <Text className="water-history-row__goal">目标 {itemPct}%</Text>
                  </View>
                </View>
              )
            })}
          </View>

          <View className="water-page__pad" />
        </View>
      </ScrollView>

      {historyDelete.editMode && !isDemoHistory ? (
        <View
          className={`water-delete-bar ${
            historyDelete.selectedCount > 0 ? 'water-delete-bar--active' : ''
          } pressable`}
          hoverClass="pressable--active"
          onClick={historyDelete.requestDelete}
        >
          <Text className="water-delete-bar__text">
            删除 ({historyDelete.selectedCount})
          </Text>
        </View>
      ) : null}

      <WaterConfigSheet
        open={configOpen}
        onClose={() => setConfigOpen(false)}
        onSaved={reload}
      />

      <WaterHydrationInfoSheet
        open={hydrationInfoOpen}
        onClose={() => setHydrationInfoOpen(false)}
      />

      <WaterDrinkLibrarySheet
        open={libraryOpen}
        onClose={() => setLibraryOpen(false)}
        onPickDrink={handleLibraryPick}
      />

      <WaterKeyboardSheet
        open={keyboardOpen}
        drink={selectedDrink}
        initialVolume={keyboardDefaultMl}
        onClose={() => setKeyboardOpen(false)}
        onSave={handleKeyboardSave}
      />

      <WaterCalendarSheet
        open={isCalendarOpen}
        onClose={() => setIsCalendarOpen(false)}
        selectedDateKey={anchorDateKey}
        todayKey={todayKey}
        onSelectDate={handleSelectDate}
      />
    </View>
  )
}
