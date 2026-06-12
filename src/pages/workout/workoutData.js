import Taro from '@tarojs/taro'
import { LIBRARY_ACTIONS, LIBRARY_ACTIONS_BY_CATEGORY } from './workoutLibraryActions'
import {
  CARDIO_EXERCISES,
  OTHER_CARDIO_EXERCISES,
  RUN_EXERCISES,
  SWIM_EXERCISES,
} from './workoutCardioExercises'

export const PINK = '#FF75B3'
export const PINK_SOFT = '#FFECF2'
export const TAB_CUSTOM = 'custom'

/** 任务库左侧分类（不含「自定义任务」） */
export const LIBRARY_CATEGORIES = [
  { key: 'recent', label: '最近常练' },
  { key: 'cardio', label: '有氧游泳' },
  { key: 'home', label: '徒手居家' },
  { key: 'stretch', label: '碎片拉伸' },
  { key: 'office', label: '办公舒展' },
  { key: 'yoga', label: '轻柔瑜伽' },
  { key: 'gear', label: '小器械' },
]

export const CUSTOM_TAB_ITEM = { key: TAB_CUSTOM, label: '自定义任务' }

const CATEGORY_LABELS = {
  recent: '综合训练',
  cardio: '有氧游泳',
  home: '徒手居家',
  stretch: '碎片拉伸',
  office: '办公舒展',
  yoga: '轻柔瑜伽',
  gear: '小器械',
  custom: '自定义',
}

export const DEFAULT_ACTIONS = LIBRARY_ACTIONS

export { LIBRARY_ACTIONS_BY_CATEGORY }

/** 首页健身浮层 — 常见运动（10 项，无专业器材） */
export const FITNESS_PICKER_CATEGORY = { key: 'common', label: '常见' }

/** 首页健身浮层 — 有氧类（含多泳姿 / 多时长） */
export const COMMON_FITNESS_EXERCISES = CARDIO_EXERCISES

export const FITNESS_PICKER_SIDEBAR = [
  { key: 'all', label: '全部' },
  { key: 'swim', label: '游泳' },
  { key: 'run', label: '跑步' },
  { key: 'cardio', label: '其他有氧' },
]

export const HOME_RECOMMENDED_IDS = [
  'stretch_neck',
  'home_plank',
  'office_shoulder',
  'stretch_leg',
  'home_sq',
  'stretch_waist',
]

/** 健身页 — 徒手训练 */
export const WORKOUT_BODYWEIGHT_EXERCISES = [
  { id: 'wk_jack', name: '开合跳', muscle: '全身', gear: '徒手', sets: 3, reps: 30, kcal: 45, pose: 'jack' },
  { id: 'wk_sq', name: '自重深蹲', muscle: '腿部', gear: '徒手', sets: 4, reps: 15, kcal: 80, pose: 'squat' },
  { id: 'wk_push', name: '俯卧撑', muscle: '胸肩', gear: '徒手', sets: 3, reps: 12, kcal: 65, pose: 'pushup' },
  { id: 'wk_plank', name: '平板支撑', muscle: '核心', gear: '徒手', sets: 3, reps: 45, unit: '秒', kcal: 45, pose: 'plank' },
  { id: 'wk_lunge', name: '弓步蹲', muscle: '腿部', gear: '徒手', sets: 3, reps: 12, kcal: 70, pose: 'lunge' },
  { id: 'wk_knee', name: '高抬腿', muscle: '有氧', gear: '徒手', sets: 3, reps: 40, unit: '秒', kcal: 55, pose: 'high_knee' },
  { id: 'wk_bridge', name: '臀桥', muscle: '臀腿', gear: '徒手', sets: 3, reps: 15, kcal: 40, pose: 'bridge' },
  { id: 'wk_climb', name: '登山跑', muscle: '核心', gear: '徒手', sets: 3, reps: 20, kcal: 60, pose: 'climber' },
  { id: 'wk_crunch', name: '卷腹', muscle: '腹部', gear: '徒手', sets: 3, reps: 20, kcal: 35, pose: 'crunch' },
  { id: 'wk_stretch', name: '站姿拉伸', muscle: '拉伸', gear: '徒手', sets: 2, reps: 30, unit: '秒', kcal: 18, pose: 'full_stretch' },
]

/** 健身页分区列表 */
export const WORKOUT_PAGE_SECTIONS = [
  { key: 'swim', title: '游泳', items: SWIM_EXERCISES },
  { key: 'run', title: '跑步', items: RUN_EXERCISES },
  { key: 'cardio', title: '其他有氧', items: OTHER_CARDIO_EXERCISES },
  { key: 'bodyweight', title: '徒手训练', items: WORKOUT_BODYWEIGHT_EXERCISES },
]

export const WORKOUT_PAGE_EXERCISES = WORKOUT_PAGE_SECTIONS.flatMap((s) => s.items)

export function formatWorkoutCardMeta(action) {
  if (action?.category === 'cardio' && action?.minutes != null) {
    return `${action.gear} · 约${action.kcal}千卡`
  }
  const muscle = action.muscle || '全身'
  const gear = action.gear || '徒手'
  return `${muscle} · ${gear}`
}

export function formatActionMeta(action) {
  const unit = action.unit || '次'
  return `${action.sets} 组 × ${action.reps} ${unit} · 约 ${action.kcal} 千卡`
}

/** 列表副标题：100千卡/30分钟 */
export function formatActionSubtitle(action) {
  const minutes =
    action.minutes != null
      ? action.minutes
      : estimateWorkoutMinutes(action.sets, action.reps)
  return `${action.kcal}千卡/${minutes}分钟`
}

export function getActionCategoryLabel(action) {
  if (action?.custom) return '自定义'
  const key = action?.category || 'recent'
  if (key === 'common' || key === 'cardio') return '有氧运动'
  if (key === 'stretch' || key === 'yoga' || key === 'office') return '有氧拉伸'
  if (key === 'gear' || key === 'home') return '无氧运动'
  return CATEGORY_LABELS[key] || '综合训练'
}

/** 打卡浮层固定使用「分钟」作为录入单位 */
export const CHECKIN_UNIT = '分钟'

export function getDefaultCheckInMinutes(action) {
  if (action?.minutes != null) return String(action.minutes)
  return String(estimateWorkoutMinutes(action?.sets, action?.reps))
}

export function formatTodayTimeLabel() {
  const d = new Date()
  const pad = (n) => String(n).padStart(2, '0')
  return `今日, ${pad(d.getHours())}:${pad(d.getMinutes())}`
}

const STORAGE_CUSTOM = 'yuanqi_custom_workouts'
const STORAGE_RECENT = 'yuanqi_workout_recent_ids'

export function loadCustomWorkouts() {
  try {
    const raw = Taro.getStorageSync(STORAGE_CUSTOM)
    return Array.isArray(raw) ? raw : []
  } catch (e) {
    return []
  }
}

export function saveCustomWorkouts(list) {
  try {
    Taro.setStorageSync(STORAGE_CUSTOM, list)
  } catch (e) {
    /* ignore */
  }
}

export function appendCustomWorkout(action) {
  const list = loadCustomWorkouts()
  const next = [
    ...list,
    {
      ...action,
      custom: true,
      category: TAB_CUSTOM,
    },
  ]
  saveCustomWorkouts(next)
  return next
}

export function deleteCustomWorkouts(ids) {
  const idSet = new Set(ids || [])
  const next = loadCustomWorkouts().filter((a) => !idSet.has(a.id))
  saveCustomWorkouts(next)
  return next
}

export function estimateWorkoutMinutes(sets, reps) {
  const s = Math.max(1, Number(sets) || 1)
  const r = Math.max(1, Number(reps) || 1)
  return Math.max(1, Math.round((s * r) / 5))
}

export function loadRecentIds() {
  try {
    const raw = Taro.getStorageSync(STORAGE_RECENT)
    return Array.isArray(raw) ? raw : []
  } catch (e) {
    return []
  }
}

export function pushRecentId(id) {
  const prev = loadRecentIds()
  const next = [id, ...prev.filter((x) => x !== id)].slice(0, 12)
  try {
    Taro.setStorageSync(STORAGE_RECENT, next)
  } catch (e) {
    /* ignore */
  }
  return next
}

export function getActionsByCategory(allActions, categoryKey, recentIds) {
  if (categoryKey === 'recent') {
    const map = new Map(allActions.map((a) => [a.id, a]))
    const fromRecent = recentIds.map((id) => map.get(id)).filter(Boolean)
    if (fromRecent.length > 0) return fromRecent
    return Object.values(LIBRARY_ACTIONS_BY_CATEGORY).flatMap((list) => list.slice(0, 3))
  }
  if (categoryKey === TAB_CUSTOM) {
    return allActions.filter((a) => a.custom || a.category === TAB_CUSTOM)
  }
  const builtIn = LIBRARY_ACTIONS_BY_CATEGORY[categoryKey]
  if (builtIn?.length) return builtIn
  return allActions.filter((a) => a.category === categoryKey && !a.custom)
}

export function getHomeRecommended(allActions) {
  const map = new Map(allActions.map((a) => [a.id, a]))
  return HOME_RECOMMENDED_IDS.map((id) => map.get(id)).filter(Boolean)
}
