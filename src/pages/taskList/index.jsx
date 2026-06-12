import { View, Text, ScrollView, Input } from '@tarojs/components'
import Taro, { useDidShow } from '@tarojs/taro'
import { useCallback, useMemo, useState } from 'react'
import { detectUnitType } from '../../utils/smartUnit'
import { TASK_TABS, TASK_LIBRARY } from '../../data/taskLibrary'
import { toDateKey } from '../../utils/userState'
import {
  getTasksForDate,
  addTaskForDate,
  removeTaskForDate,
  normalizeTask,
  migrateLegacyDashboardTasksIfNeeded,
} from '../../utils/tasksByDate'
import './index.scss'

const QUICK_TAGS = ['散步', '跑步', '跳绳', '深蹲', '俯撑']

const TOAST_ADD_OK = '成功加入今日任务栏'
const TOAST_REMOVE_OK = '已取消添加'

function readTodayTasks() {
  migrateLegacyDashboardTasksIfNeeded()
  return getTasksForDate(toDateKey())
}

function Stepper({ label, value, unit, steps, onChange }) {
  const handleMinus = () => {
    const next = Math.max(steps[0], value - steps[1])
    onChange(next)
  }

  const handlePlus = () => {
    onChange(value + steps[1])
  }

  return (
    <View className="stepper">
      <Text className="stepper__label">{label}</Text>
      <View className="stepper__row">
        <View
          className="stepper__btn pressable"
          hoverClass="pressable--active"
          onClick={handleMinus}
        >
          <Text className="stepper__btn-text">−</Text>
        </View>
        <View className="stepper__value-wrap">
          <Text className="stepper__value">{value}</Text>
          <Text className="stepper__unit">{unit}</Text>
        </View>
        <View
          className="stepper__btn pressable"
          hoverClass="pressable--active"
          onClick={handlePlus}
        >
          <Text className="stepper__btn-text">+</Text>
        </View>
      </View>
    </View>
  )
}

function SmartAddSheet({
  open,
  sportName,
  unitType,
  timeValue,
  countValue,
  onClose,
  onNameChange,
  onTagClick,
  onTimeChange,
  onCountChange,
  onConfirm,
}) {
  return (
    <View className={`add-sheet ${open ? 'add-sheet--open' : ''}`}>
      <View className="add-sheet__mask" catchMove onClick={onClose} />
      <View className="add-sheet__panel">
        <View className="add-sheet__handle" />
        <View className="add-sheet__head">
          <Text className="add-sheet__title">添加自定义运动</Text>
          <View
            className="add-sheet__close pressable"
            hoverClass="pressable--active"
            onClick={onClose}
          >
            <Text className="add-sheet__close-icon">×</Text>
          </View>
        </View>

        <Text className="add-sheet__field-label">运动名称</Text>
        <Input
          className="add-sheet__input"
          placeholder="输入或选择下方标签"
          placeholderClass="add-sheet__placeholder"
          value={sportName}
          onInput={(e) => onNameChange(e.detail.value)}
        />

        <View className="add-sheet__tags">
          {QUICK_TAGS.map((tag) => (
            <View
              key={tag}
              className="add-sheet__tag pressable"
              hoverClass="pressable--active"
              onClick={() => onTagClick(tag)}
            >
              <Text className="add-sheet__tag-text">{tag}</Text>
            </View>
          ))}
        </View>

        {unitType === 'time' && (
          <View className="add-sheet__stepper-wrap add-sheet__stepper-wrap--fade">
            <Stepper
              label="时长 (分钟)"
              value={timeValue}
              unit="分钟"
              steps={[5, 5]}
              onChange={onTimeChange}
            />
          </View>
        )}

        {unitType === 'count' && (
          <View className="add-sheet__stepper-wrap add-sheet__stepper-wrap--fade">
            <Stepper
              label="目标 (个/次)"
              value={countValue}
              unit="个"
              steps={[10, 10]}
              onChange={onCountChange}
            />
          </View>
        )}

        <View
          className="add-sheet__submit pressable"
          hoverClass="pressable--active"
          onClick={onConfirm}
        >
          <Text className="add-sheet__submit-text">确认添加</Text>
        </View>
      </View>
    </View>
  )
}

function HallTaskCard({ task, accent, added, onToggleAction }) {
  return (
    <View className="hall-card" style={{ '--card-accent': accent }}>
      <View className="hall-card__icon-wrap">
        <Text className="hall-card__emoji">{task.emoji}</Text>
      </View>
      <View className="hall-card__body">
        <Text className="hall-card__title">{task.title}</Text>
        <Text className="hall-card__sub">{task.sub}</Text>
      </View>
      <View className="hall-card__ops">
        <View className="hall-card__kcal-wrap">
          <Text className="hall-card__kcal">{task.kcal}</Text>
          <Text className="hall-card__kcal-unit">kcal</Text>
        </View>
        <View
          className={`hall-card__action pressable ${
            added ? 'hall-card__action--minus' : 'hall-card__action--plus'
          }`}
          hoverClass="pressable--active"
          onClick={onToggleAction}
        >
          {added ? (
            <Text className="hall-card__action-text hall-card__action-text--minus">−</Text>
          ) : (
            <Text className="hall-card__action-text">+</Text>
          )}
        </View>
      </View>
    </View>
  )
}

export default function TaskList() {
  const [isAddModalOpen, setIsAddModalOpen] = useState(false)
  const [activeTab, setActiveTab] = useState('recommend')
  const [tabFadeKey, setTabFadeKey] = useState(0)
  const [sportName, setSportName] = useState('')
  const [timeValue, setTimeValue] = useState(10)
  const [countValue, setCountValue] = useState(20)
  const [todayTasks, setTodayTasks] = useState([])
  const [todayTaskIds, setTodayTaskIds] = useState(new Set())

  const unitType = useMemo(() => detectUnitType(sportName), [sportName])

  const activeTabMeta = useMemo(
    () => TASK_TABS.find((t) => t.key === activeTab) || TASK_TABS[0],
    [activeTab]
  )

  const displayTasks = useMemo(() => {
    const base = TASK_LIBRARY[activeTab] || []
    if (activeTab === 'recommend') {
      const baseRecommend = TASK_LIBRARY.recommend || []
      const fromCache = todayTasks.filter(
        (t) => !baseRecommend.some((b) => b.id === t.id)
      )
      return [...fromCache, ...baseRecommend]
    }
    return base
  }, [activeTab, todayTasks])

  const handleTabChange = useCallback((key) => {
    if (key === activeTab) return
    setActiveTab(key)
    setTabFadeKey((k) => k + 1)
  }, [activeTab])

  const syncTodayTasks = useCallback(() => {
    const list = readTodayTasks()
    setTodayTasks(list)
    setTodayTaskIds(new Set(list.map((t) => t.id)))
  }, [])

  useDidShow(() => {
    syncTodayTasks()
  })

  const addToToday = useCallback(
    (task) => {
      const dateKey = toDateKey()
      const id = task?.id
      if (!id) return false

      const list = readTodayTasks()
      if (list.some((t) => t.id === id)) return false

      const nextTask = normalizeTask({
        ...task,
        done: false,
        source:
          task.source ||
          (String(id).startsWith('custom_') ? 'custom' : 'hall'),
      })
      if (!nextTask) return false

      const beforeLen = list.length
      const next = addTaskForDate(dateKey, nextTask)
      if (next.length === beforeLen) return false

      setTodayTasks(next)
      setTodayTaskIds(new Set(next.map((t) => t.id)))
      return true
    },
    []
  )

  const removeFromToday = useCallback((taskId) => {
    const dateKey = toDateKey()
    if (!taskId) return false
    const next = removeTaskForDate(dateKey, taskId)
    setTodayTasks(next)
    setTodayTaskIds(new Set(next.map((t) => t.id)))
    return true
  }, [])

  const handleToggleTask = useCallback(
    (task) => {
      const isAdded = todayTaskIds.has(task.id)
      if (isAdded) {
        removeFromToday(task.id)
        Taro.showToast({ title: TOAST_REMOVE_OK, icon: 'none', duration: 1800 })
      } else {
        const ok = addToToday(task)
        if (ok) {
          Taro.showToast({ title: TOAST_ADD_OK, icon: 'none', duration: 1800 })
        }
      }
    },
    [todayTaskIds, addToToday, removeFromToday]
  )

  const openAddModal = useCallback(() => {
    setSportName('')
    setTimeValue(10)
    setCountValue(20)
    setIsAddModalOpen(true)
  }, [])

  const closeAddModal = useCallback(() => {
    setIsAddModalOpen(false)
  }, [])

  const handleTagClick = useCallback((tag) => {
    setSportName(tag)
  }, [])

  const handleConfirmAdd = useCallback(() => {
    const name = sportName.trim()
    if (!name) {
      Taro.showToast({ title: '请输入运动名称', icon: 'none' })
      return
    }

    if (!unitType) {
      Taro.showToast({ title: '请选择或输入可识别的运动', icon: 'none' })
      return
    }

    const target = unitType === 'time' ? `${timeValue} 分钟` : `${countValue} 个`
    const newTask = {
      id: `custom_${Date.now()}`,
      emoji: '✨',
      title: `${name} ${target}`,
      sub: '自定义任务 · 待开始',
      kcal: unitType === 'time' ? timeValue * 5 : countValue * 2,
      done: false,
      source: 'custom',
    }

    const ok = addToToday(newTask)
    setActiveTab('recommend')
    setIsAddModalOpen(false)
    if (ok) {
      Taro.showToast({ title: TOAST_ADD_OK, icon: 'none', duration: 1800 })
    }
  }, [sportName, unitType, timeValue, countValue, addToToday])

  return (
    <View className={`task-list ${isAddModalOpen ? 'task-list--locked' : ''}`}>
      <ScrollView className="task-list__scroll" scrollY enhanced showScrollbar={false}>
        <View className="task-list__inner">
          <View
            className="add-card pressable"
            hoverClass="pressable--active"
            onClick={openAddModal}
          >
            <Text className="add-card__plus">+</Text>
            <Text className="add-card__text">添加自定义运动</Text>
          </View>

          <ScrollView className="macaron-tabs" scrollX enhanced showScrollbar={false}>
            <View className="macaron-tabs__inner">
              {TASK_TABS.map((tab) => (
                <View
                  key={tab.key}
                  className={`macaron-tab pressable ${activeTab === tab.key ? 'macaron-tab--active' : ''}`}
                  style={{
                    '--tab-accent': tab.accent,
                    '--tab-soft': tab.soft,
                  }}
                  hoverClass="pressable--active"
                  onClick={() => handleTabChange(tab.key)}
                >
                  <Text className="macaron-tab__text">{tab.label}</Text>
                </View>
              ))}
            </View>
          </ScrollView>

          <View key={tabFadeKey} className="task-waterfall task-waterfall--fade">
            <View className="task-waterfall__head">
              <View
                className="task-waterfall__dot"
                style={{ background: activeTabMeta.accent }}
              />
              <Text className="task-waterfall__count">{displayTasks.length} 项任务</Text>
            </View>
            <View className="task-list__cards">
              {displayTasks.map((task) => (
                <HallTaskCard
                  key={task.id}
                  task={task}
                  accent={activeTabMeta.accent}
                  added={todayTaskIds.has(task.id)}
                  onToggleAction={() => handleToggleTask(task)}
                />
              ))}
            </View>
          </View>
        </View>
      </ScrollView>

      <SmartAddSheet
        open={isAddModalOpen}
        sportName={sportName}
        unitType={unitType}
        timeValue={timeValue}
        countValue={countValue}
        onClose={closeAddModal}
        onNameChange={setSportName}
        onTagClick={handleTagClick}
        onTimeChange={setTimeValue}
        onCountChange={setCountValue}
        onConfirm={handleConfirmAdd}
      />
    </View>
  )
}
