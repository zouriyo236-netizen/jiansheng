import Taro from '@tarojs/taro'
import { toDateKey } from './userState'

export const STORAGE_KEYS = {
  TASKS_BY_DATE: 'tasksByDate',
  TASKS_DATE_META: 'tasksDateMeta',
  LEGACY_DASHBOARD: 'dashboardTasks',
}

export const MAX_MY_TASKS = Number.POSITIVE_INFINITY

export const MAX_TASKS_TOAST = ''

export const HALL_MAX_TASKS_TOAST = ''

/** 首页默认展示的 3 项 */
export const DEFAULT_RECOMMENDATIONS = [
  {
    id: 'rec_post_meal_walk',
    emoji: '🚶',
    title: '饭后散步 15 分钟',
    sub: '15分钟 | 68kcal',
    kcal: 68,
    fromRecommendation: true,
  },
  {
    id: 'rec_water_8',
    emoji: '💧',
    title: '喝够 8 杯水',
    sub: '全天 | 0kcal',
    kcal: 0,
    fromRecommendation: true,
  },
  {
    id: 'rec_bed_stretch',
    emoji: '🧘',
    title: '睡前拉伸',
    sub: '10分钟 | 35kcal',
    kcal: 35,
    fromRecommendation: true,
  },
]

/** 推荐任务池（换一换从此轮换） */
export const RECOMMENDATION_POOL = [
  ...DEFAULT_RECOMMENDATIONS,
  {
    id: 'rec_morning_stretch',
    emoji: '🌟',
    title: '晨起唤醒拉伸 5 分钟',
    sub: '5分钟 | 18kcal',
    kcal: 18,
    fromRecommendation: true,
  },
  {
    id: 'rec_desk_neck',
    emoji: '🧘',
    title: '工位肩颈放松 3 分钟',
    sub: '3分钟 | 12kcal',
    kcal: 12,
    fromRecommendation: true,
  },
  {
    id: 'rec_water_squat',
    emoji: '💧',
    title: '喝水间隙深蹲 15 个',
    sub: '2分钟 | 22kcal',
    kcal: 22,
    fromRecommendation: true,
  },
  {
    id: 'rec_dance_8',
    emoji: '🎵',
    title: '跟跳治愈操 8 分钟',
    sub: '8分钟 | 48kcal',
    kcal: 48,
    fromRecommendation: true,
  },
  {
    id: 'rec_rope_6',
    emoji: '🪢',
    title: '跳绳间歇 6 分钟',
    sub: '6分钟 | 62kcal',
    kcal: 62,
    fromRecommendation: true,
  },
  {
    id: 'rec_balcony_breath',
    emoji: '🌿',
    title: '阳台深呼吸 2 分钟',
    sub: '2分钟 | 5kcal',
    kcal: 5,
    fromRecommendation: true,
  },
  {
    id: 'rec_fast_walk',
    emoji: '🚶‍♀️',
    title: '快走 15 分钟',
    sub: '15分钟 | 72kcal',
    kcal: 72,
    fromRecommendation: true,
  },
  {
    id: 'rec_jumping_jack',
    emoji: '🤸',
    title: '开合跳 40 个',
    sub: '5分钟 | 38kcal',
    kcal: 38,
    fromRecommendation: true,
  },
]

const DEFAULT_REC_IDS = DEFAULT_RECOMMENDATIONS.map((t) => t.id)
const ALL_REC_IDS = new Set(RECOMMENDATION_POOL.map((t) => t.id))

function safeObject(raw) {
  if (raw && typeof raw === 'object' && !Array.isArray(raw)) return raw
  if (typeof raw === 'string') {
    try {
      const parsed = JSON.parse(raw)
      return parsed && typeof parsed === 'object' && !Array.isArray(parsed) ? parsed : {}
    } catch (e) {
      return {}
    }
  }
  return {}
}

function safeArray(raw) {
  if (Array.isArray(raw)) return raw
  if (typeof raw === 'string') {
    try {
      const parsed = JSON.parse(raw)
      return Array.isArray(parsed) ? parsed : []
    } catch (e) {
      return []
    }
  }
  return []
}

/** @returns {'recommend'|'hall'|'custom'} */
export function resolveTaskSource(t, id) {
  const src = t?.source
  if (src === 'recommend' || src === 'hall' || src === 'custom') return src
  if (t?.fromRecommendation || ALL_REC_IDS.has(id)) return 'recommend'
  if (String(id).startsWith('custom_')) return 'custom'
  return 'hall'
}

export function normalizeTask(t) {
  const id = t?.id
  if (!id) return null
  const source = resolveTaskSource(t, id)
  const done = !!t?.done
  const rawSub =
    t?.rawSub ||
    (typeof t?.sub === 'string' && !t.sub.startsWith('已达成') ? t.sub : '待开始')

  return {
    id,
    emoji: t?.emoji || '✨',
    title: t?.title || '未命名任务',
    sub: done ? '已达成 · 元气满满' : rawSub,
    rawSub,
    kcal: Number(t?.kcal) || 0,
    done,
    source,
    completedAt: t?.completedAt || null,
    /** @deprecated 请用 source === 'recommend' */
    fromRecommendation: source === 'recommend',
  }
}

function readTasksByDate() {
  try {
    return safeObject(Taro.getStorageSync(STORAGE_KEYS.TASKS_BY_DATE))
  } catch (e) {
    return {}
  }
}

function writeTasksByDate(map) {
  try {
    Taro.setStorageSync(STORAGE_KEYS.TASKS_BY_DATE, map)
  } catch (e) {
    /* ignore */
  }
}

function readMetaByDate() {
  try {
    return safeObject(Taro.getStorageSync(STORAGE_KEYS.TASKS_DATE_META))
  } catch (e) {
    return {}
  }
}

function writeMetaByDate(map) {
  try {
    Taro.setStorageSync(STORAGE_KEYS.TASKS_DATE_META, map)
  } catch (e) {
    /* ignore */
  }
}

function createDefaultMeta() {
  return {
    recSectionDismissed: false,
    recDisplayedIds: [...DEFAULT_REC_IDS],
    recPoolIds: [...DEFAULT_REC_IDS],
  }
}

function isSectionDismissed(meta) {
  return !!(meta.recSectionDismissed || meta.recCardDismissed)
}

function ensureDisplayedIds(meta) {
  if (Array.isArray(meta.recDisplayedIds) && meta.recDisplayedIds.length) {
    return meta.recDisplayedIds
  }
  if (Array.isArray(meta.recPoolIds) && meta.recPoolIds.length) {
    return meta.recPoolIds.slice(0, 3)
  }
  return [...DEFAULT_REC_IDS]
}

export function migrateLegacyDashboardTasksIfNeeded() {
  try {
    const legacy = Taro.getStorageSync(STORAGE_KEYS.LEGACY_DASHBOARD)
    const list = safeArray(legacy)
    if (!list.length) return

    const today = toDateKey()
    const map = readTasksByDate()
    if (!map[today]?.length) {
      map[today] = list.map(normalizeTask).filter(Boolean)
      writeTasksByDate(map)
    }
    Taro.removeStorageSync(STORAGE_KEYS.LEGACY_DASHBOARD)
  } catch (e) {
    /* ignore */
  }
}

export function getDateMeta(dateKey) {
  migrateLegacyDashboardTasksIfNeeded()
  const all = readMetaByDate()
  if (!all[dateKey]) {
    const next = { ...all, [dateKey]: createDefaultMeta() }
    writeMetaByDate(next)
    return createDefaultMeta()
  }
  const meta = all[dateKey]
  meta.recDisplayedIds = ensureDisplayedIds(meta)
  if (!Array.isArray(meta.recPoolIds) || !meta.recPoolIds.length) {
    meta.recPoolIds = [...meta.recDisplayedIds]
  }
  return meta
}

export function setDateMeta(dateKey, patch) {
  const all = readMetaByDate()
  const prev = getDateMeta(dateKey)
  all[dateKey] = { ...prev, ...patch }
  writeMetaByDate(all)
}

export function getTasksForDate(dateKey) {
  migrateLegacyDashboardTasksIfNeeded()
  const map = readTasksByDate()
  return (map[dateKey] || []).map(normalizeTask).filter(Boolean)
}

export function canAddMoreTasks(dateKey) {
  return true
}

export function setTasksForDate(dateKey, tasks) {
  const map = readTasksByDate()
  map[dateKey] = tasks.map(normalizeTask).filter(Boolean)
  writeTasksByDate(map)
}

export function addTaskForDate(dateKey, task) {
  const normalized = normalizeTask({ ...task, done: false })
  if (!normalized) return getTasksForDate(dateKey)
  const list = getTasksForDate(dateKey)
  if (list.some((t) => t.id === normalized.id)) return list
  const next = [normalized, ...list]
  setTasksForDate(dateKey, next)
  return next
}

export function removeTaskForDate(dateKey, taskId) {
  const next = getTasksForDate(dateKey).filter((t) => t.id !== taskId)
  setTasksForDate(dateKey, next)
  return next
}

export function updateTaskForDate(dateKey, taskId, patch) {
  const next = getTasksForDate(dateKey).map((t) => {
    if (t.id !== taskId) return t
    const merged = { ...t, ...patch }
    if (patch.done === true && !t.done) {
      merged.completedAt = Date.now()
    }
    if (patch.done === false) {
      merged.completedAt = null
    }
    return normalizeTask(merged)
  })
  setTasksForDate(dateKey, next)
  return next
}

/** 切换任务达成状态（首页「已完成」打卡） */
export function toggleTaskDone(dateKey, taskId) {
  const target = getTasksForDate(dateKey).find((t) => t.id === taskId)
  if (!target) return { tasks: getTasksForDate(dateKey), becameDone: false }
  const willDone = !target.done
  const tasks = updateTaskForDate(dateKey, taskId, { done: willDone })
  return { tasks, becameDone: willDone, task: tasks.find((t) => t.id === taskId) }
}

export function getRecommendationTasksForDate(dateKey) {
  const meta = getDateMeta(dateKey)
  const myIds = new Set(getTasksForDate(dateKey).map((t) => t.id))
  const displayed = ensureDisplayedIds(meta)
  return RECOMMENDATION_POOL.filter(
    (rec) => displayed.includes(rec.id) && !myIds.has(rec.id)
  )
}

export function isRecommendSectionVisible(dateKey) {
  const meta = getDateMeta(dateKey)
  if (isSectionDismissed(meta)) return false
  return getRecommendationTasksForDate(dateKey).length > 0
}

/** @deprecated */
export function isRecCardVisible(dateKey) {
  return isRecommendSectionVisible(dateKey)
}

export function dismissRecommendSection(dateKey) {
  setDateMeta(dateKey, { recSectionDismissed: true, recCardDismissed: true })
}

/** @deprecated */
export function dismissRecCard(dateKey) {
  dismissRecommendSection(dateKey)
}

/** 换一换：从推荐池轮换另外 3 个任务 */
export function shuffleRecommendations(dateKey) {
  const myIds = new Set(getTasksForDate(dateKey).map((t) => t.id))
  const meta = getDateMeta(dateKey)
  const current = new Set(ensureDisplayedIds(meta))
  const candidates = RECOMMENDATION_POOL.filter((t) => !myIds.has(t.id))

  if (!candidates.length) {
    return getRecommendationTasksForDate(dateKey)
  }

  let picked = []
  const fresh = candidates.filter((t) => !current.has(t.id))
  const pool = fresh.length >= 3 ? fresh : candidates
  const shuffled = [...pool].sort(() => Math.random() - 0.5)
  picked = shuffled.slice(0, Math.min(3, shuffled.length))

  if (picked.length < 3 && candidates.length > picked.length) {
    const rest = candidates
      .filter((t) => !picked.some((p) => p.id === t.id))
      .sort(() => Math.random() - 0.5)
    picked = [...picked, ...rest].slice(0, Math.min(3, candidates.length))
  }

  setDateMeta(dateKey, {
    recDisplayedIds: picked.map((t) => t.id),
    recSectionDismissed: false,
    recCardDismissed: false,
  })

  return getRecommendationTasksForDate(dateKey)
}

export function addRecommendationToMyTasks(dateKey, recId) {
  if (!canAddMoreTasks(dateKey)) {
    return {
      myTasks: getTasksForDate(dateKey),
      recommendations: getRecommendationTasksForDate(dateKey),
      limitHit: true,
    }
  }

  const rec = RECOMMENDATION_POOL.find((t) => t.id === recId)
  if (!rec) {
    return {
      myTasks: getTasksForDate(dateKey),
      recommendations: getRecommendationTasksForDate(dateKey),
      limitHit: false,
    }
  }

  const myTasks = addTaskForDate(dateKey, {
    ...rec,
    source: 'recommend',
    done: false,
  })
  const recommendations = getRecommendationTasksForDate(dateKey)
  return { myTasks, recommendations, limitHit: false }
}

export function removeMyTask(dateKey, taskId) {
  const list = getTasksForDate(dateKey)
  const target = list.find((t) => t.id === taskId)
  const myTasks = removeTaskForDate(dateKey, taskId)

  if (target?.fromRecommendation && ALL_REC_IDS.has(taskId)) {
    const meta = getDateMeta(dateKey)
    const displayed = ensureDisplayedIds(meta)
    const nextDisplayed = displayed.includes(taskId)
      ? displayed
      : [taskId, ...displayed].slice(0, 3)
    setDateMeta(dateKey, {
      recDisplayedIds: nextDisplayed,
      recSectionDismissed: false,
      recCardDismissed: false,
    })
  }

  const recommendations = getRecommendationTasksForDate(dateKey)
  return { myTasks, recommendations }
}

export function getTodayTaskIds() {
  return new Set(getTasksForDate(toDateKey()).map((t) => t.id))
}
