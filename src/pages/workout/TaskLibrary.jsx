import { View, Text, ScrollView } from '@tarojs/components'
import Taro from '@tarojs/taro'
import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { GradientIcon } from '../../components/GradientIcon'
import { useSelectDelete } from '../../hooks/useSelectDelete'
import {
  SelectDeleteHeader,
  SelectDeleteCheckbox,
  SelectDeleteBottomBar,
} from '../../components/SelectDelete'
import '../../components/SelectDelete/selectDelete.scss'
import {
  CUSTOM_TAB_ITEM,
  getActionsByCategory,
  LIBRARY_CATEGORIES,
  TAB_CUSTOM,
  deleteCustomWorkouts,
} from './workoutData'
import { WorkoutExerciseCard } from './WorkoutExerciseCard'
import './workoutExerciseCard.scss'
import './taskLibrary.scss'

const SECTION_KEYS = LIBRARY_CATEGORIES.map((cat) => cat.key)
const SCROLL_ANCHOR = 72

function SidebarItem({ label, active, onClick }) {
  return (
    <View
      className={`wk-side-item ${active ? 'wk-side-item--active' : ''}`}
      onClick={onClick}
    >
      {active ? <View className="wk-side-item__bar" /> : null}
      <Text className={`wk-side-item__text ${active ? 'wk-side-item__text--active' : ''}`}>
        {label}
      </Text>
    </View>
  )
}

function CustomTaskEntry({ onOpenCreate }) {
  return (
    <View
      className="wk-custom-entry-card pressable"
      hoverClass="pressable--active"
      onClick={onOpenCreate}
    >
      <GradientIcon variant="custom" size="sm" className="wk-custom-entry-card__icon" />
      <View className="wk-custom-entry-card__body">
        <Text className="wk-custom-entry-card__title">自定义添加任务</Text>
        <Text className="wk-custom-entry-card__sub">创建你的专属运动计划</Text>
      </View>
      <View className="wk-custom-entry-card__plus">
        <Text className="wk-custom-entry-card__plus-icon">+</Text>
      </View>
    </View>
  )
}

function LibrarySection({ sectionId, title, actions, onQuickAdd }) {
  if (!actions?.length) return null

  return (
    <View id={sectionId} className="wk-library-section">
      <Text className="wk-library-section__title">{title}</Text>
      <View className="wk-library-section__stack">
        {actions.map((action) => (
          <WorkoutExerciseCard key={action.id} action={action} onClick={onQuickAdd} />
        ))}
      </View>
    </View>
  )
}

function CustomLibraryCard({
  action,
  onQuickAdd,
  editMode,
  selected,
  onToggleSelect,
  selectable,
}) {
  return (
    <View
      className="wk-library-custom-row"
      onClick={() => {
        if (editMode && selectable) onToggleSelect?.(action.id)
      }}
    >
      {editMode && selectable ? (
        <SelectDeleteCheckbox checked={selected} onToggle={() => onToggleSelect?.(action.id)} />
      ) : null}
      <WorkoutExerciseCard
        action={action}
        className="wk-library-custom-row__card"
        onClick={editMode && selectable ? undefined : onQuickAdd}
      />
    </View>
  )
}

export function TaskLibrary({
  allActions,
  recentIds,
  onBack,
  onQuickAdd,
  onOpenCustomCreate,
  onCustomDeleted,
}) {
  const [activeTab, setActiveTab] = useState(SECTION_KEYS[0])
  const [scrollIntoView, setScrollIntoView] = useState('')
  const scrollingFromTab = useRef(false)
  const sectionOffsetsRef = useRef([])
  const scrollSyncTimer = useRef(null)
  const isCustomTab = activeTab === TAB_CUSTOM
  const customActions = isCustomTab ? getActionsByCategory(allActions, TAB_CUSTOM, recentIds) : []

  const customDelete = useSelectDelete({
    onDelete: (ids) => {
      deleteCustomWorkouts(ids)
      onCustomDeleted?.()
    },
    confirm: {
      title: '删除确认',
      content: '您确定要删除选中的打卡记录吗？该操作不可撤销。',
      cancelText: '取消',
      confirmText: '确定',
      confirmColor: '#FF75B3',
    },
  })

  const sectionBlocks = useMemo(
    () =>
      LIBRARY_CATEGORIES.map((cat) => ({
        key: cat.key,
        title: cat.label,
        actions: getActionsByCategory(allActions, cat.key, recentIds),
      })),
    [allActions, recentIds]
  )

  const visibleBlocks = useMemo(
    () => sectionBlocks.filter((block) => block.actions.length > 0),
    [sectionBlocks]
  )

  const measureSectionOffsets = useCallback(() => {
    if (isCustomTab || !visibleBlocks.length) return
    Taro.nextTick(() => {
      const query = Taro.createSelectorQuery()
      visibleBlocks.forEach((block) => {
        query.select(`#wk-section-${block.key}`).boundingClientRect()
      })
      query.select('.wk-library__content').boundingClientRect()
      query.exec((res) => {
        const content = res?.[res.length - 1]
        const sections = res?.slice(0, -1) || []
        if (!sections.length || !content) return
        sectionOffsetsRef.current = sections
          .map((rect, idx) => ({
            key: visibleBlocks[idx]?.key,
            top: Math.max(0, (rect?.top || 0) - (content.top || 0)),
          }))
          .filter((item) => item.key)
      })
    })
  }, [isCustomTab, visibleBlocks])

  useEffect(() => {
    measureSectionOffsets()
  }, [sectionBlocks, measureSectionOffsets, recentIds])

  const resolveTabFromScrollTop = useCallback(
    (scrollTop) => {
      const offsets = sectionOffsetsRef.current
      if (!offsets.length) return visibleBlocks[0]?.key || SECTION_KEYS[0]
      let nextKey = offsets[0].key
      offsets.forEach((item) => {
        if (scrollTop + SCROLL_ANCHOR >= item.top) nextKey = item.key
      })
      return nextKey
    },
    [visibleBlocks]
  )

  const handleMainScroll = useCallback(
    (e) => {
      if (scrollIntoView) setScrollIntoView('')
      if (isCustomTab || scrollingFromTab.current) return
      const scrollTop = Number(e?.detail?.scrollTop) || 0
      if (scrollSyncTimer.current) clearTimeout(scrollSyncTimer.current)
      scrollSyncTimer.current = setTimeout(() => {
        const nextKey = resolveTabFromScrollTop(scrollTop)
        if (nextKey && nextKey !== activeTab) setActiveTab(nextKey)
      }, 32)
    },
    [activeTab, isCustomTab, resolveTabFromScrollTop, scrollIntoView]
  )

  const handleTabChange = useCallback(
    (key) => {
      customDelete.exitEditMode()
      scrollingFromTab.current = true
      setActiveTab(key)
      if (key !== TAB_CUSTOM) {
        setScrollIntoView(`wk-section-${key}`)
        setTimeout(() => {
          scrollingFromTab.current = false
          measureSectionOffsets()
        }, 480)
      } else {
        scrollingFromTab.current = false
      }
    },
    [customDelete, measureSectionOffsets]
  )

  return (
    <View className="wk-library">
      <View className="wk-library__header-safe">
        <View className="wk-library__nav">
          <View
            className="wk-library__back pressable"
            hoverClass="pressable--active"
            onClick={onBack}
          >
            <Text className="wk-library__back-icon">‹</Text>
          </View>
          <Text className="wk-library__nav-title">系统任务库</Text>
          <View className="wk-library__nav-spacer" />
        </View>
      </View>

      <View className="wk-library__split">
        <View className="wk-library__sidebar">
          <ScrollView className="wk-library__sidebar-scroll" scrollY showScrollbar={false}>
            {LIBRARY_CATEGORIES.map((cat) => (
              <SidebarItem
                key={cat.key}
                label={cat.label}
                active={activeTab === cat.key}
                onClick={() => handleTabChange(cat.key)}
              />
            ))}
            <SidebarItem
              label={CUSTOM_TAB_ITEM.label}
              active={activeTab === TAB_CUSTOM}
              onClick={() => handleTabChange(TAB_CUSTOM)}
            />
          </ScrollView>
        </View>

        <View className="wk-library__main">
          {isCustomTab ? (
            <View className="wk-library__custom-panel">
              {customActions.length > 0 ? (
                <SelectDeleteHeader
                  title="自定义运动"
                  editMode={customDelete.editMode}
                  selectedTitle={customDelete.headerTitle}
                  onEnterEdit={customDelete.enterEditMode}
                  onCancelEdit={customDelete.exitEditMode}
                />
              ) : null}
              <ScrollView className="wk-library__main-scroll" scrollY showScrollbar={false}>
                <View className="wk-library__content">
                  <CustomTaskEntry onOpenCreate={onOpenCustomCreate} />
                  {customActions.map((action) => (
                    <CustomLibraryCard
                      key={action.id}
                      action={action}
                      onQuickAdd={onQuickAdd}
                      editMode={customDelete.editMode}
                      selected={customDelete.isSelected(action.id)}
                      onToggleSelect={customDelete.toggleSelect}
                      selectable
                    />
                  ))}
                </View>
              </ScrollView>
            </View>
          ) : (
            <ScrollView
              className="wk-library__main-scroll"
              scrollY
              showScrollbar={false}
              scrollIntoView={scrollIntoView}
              scrollWithAnimation
              onScroll={handleMainScroll}
            >
              <View className="wk-library__content">
                {sectionBlocks.map((block) => (
                  <LibrarySection
                    key={block.key}
                    sectionId={`wk-section-${block.key}`}
                    title={block.title}
                    actions={block.actions}
                    onQuickAdd={onQuickAdd}
                  />
                ))}
              </View>
            </ScrollView>
          )}
        </View>
      </View>

      <SelectDeleteBottomBar
        visible={isCustomTab && customDelete.editMode}
        count={customDelete.selectedCount}
        onDelete={customDelete.requestDelete}
      />
    </View>
  )
}
