const TIME_KEYWORDS = ['跑', '走', '散步', '骑', '游', '拉伸']
const COUNT_KEYWORDS = ['蹲', '撑', '卧', '跳', '举', '次', '个']

/**
 * 根据运动名称智能识别单位类型
 * @returns {'time'|'count'|null}
 */
export function detectUnitType(text = '') {
  const value = String(text).trim()
  if (!value) return null

  const hasTime = TIME_KEYWORDS.some((k) => value.includes(k))
  const hasCount = COUNT_KEYWORDS.some((k) => value.includes(k))

  if (hasCount && !hasTime) return 'count'
  if (hasTime && !hasCount) return 'time'
  if (hasCount && hasTime) return 'count'
  return null
}

export { TIME_KEYWORDS, COUNT_KEYWORDS }
