import Taro from '@tarojs/taro'
import { DOUBAO_API_KEY, DOUBAO_API_URL, DOUBAO_MODEL } from '../config/doubao'

export const BLOCKED_TOAST = '目前识别不了哦，请重新上传真实的饭菜照片~'

const LOADING_TITLE = '🤖 AI 正在透过镜头拆解食物热量...'

/** 去掉 data:image/xxx;base64, 前缀，只保留纯净 base64 */
export function sanitizeBase64(raw) {
  if (!raw) return ''
  let s = String(raw).trim()
  const comma = s.indexOf(',')
  if (s.startsWith('data:') && comma !== -1) {
    s = s.slice(comma + 1)
  }
  return s.replace(/\s/g, '')
}

export function detectImageMimeType(filePath = '') {
  const lower = String(filePath).toLowerCase()
  if (lower.endsWith('.png')) return 'image/png'
  if (lower.endsWith('.webp')) return 'image/webp'
  if (lower.endsWith('.heic')) return 'image/heic'
  if (lower.endsWith('.heif')) return 'image/heif'
  if (lower.endsWith('.bmp')) return 'image/bmp'
  return 'image/jpeg'
}

export async function readPureImageBase64(filePath) {
  const raw = await new Promise((resolve, reject) => {
    Taro.getFileSystemManager().readFile({
      filePath,
      encoding: 'base64',
      success: (res) => resolve(res.data),
      fail: reject,
    })
  })

  return sanitizeBase64(raw)
}

export function buildFoodAnalysisPrompt(userNote) {
  return `你是专业营养师。分析图中食物。用户说明：${userNote || '无'}。非食物则 confidence 填「拦截」。是食物则估算 foodName、weight(克)、calories(kcal)、protein、carbs、fat(g)、confidence(高/中/低/拦截)、note。只输出一行 JSON，不要 markdown。`
}

export function cleanAiJsonText(text) {
  return String(text || '')
    .replace(/```json/gi, '')
    .replace(/```/g, '')
    .trim()
}

export function parseWeightGram(value) {
  if (value === null || value === undefined) return 0
  if (typeof value === 'number') return value
  const m = String(value).match(/[\d.]+/)
  return m ? Math.round(parseFloat(m[0]) * 10) / 10 : 0
}

export function mapAiResultToFood(ai, imagePath, userNote) {
  return {
    title: (ai.foodName || '').trim() || '未命名食物',
    weight: parseWeightGram(ai.weight),
    kcal: Math.round(Number(ai.calories) || 0),
    protein: Math.round((Number(ai.protein) || 0) * 10) / 10,
    carbs: Math.round((Number(ai.carbs) || 0) * 10) / 10,
    fat: Math.round((Number(ai.fat) || 0) * 10) / 10,
    remark: ai.note || '',
    confidence: ai.confidence || '中',
    image: imagePath,
    note: userNote || '',
    raw: ai,
  }
}

export function isValidFood(food) {
  if (!food || !food.title) return false
  if (String(food.confidence).trim() === '拦截') return false
  return Number(food.kcal) > 0 || Number(food.protein) > 0
}

function friendlyDoubaoError(statusCode, apiMessage = '') {
  const msg = String(apiMessage || '')
  if (statusCode === 401 || msg.includes('Authentication') || msg.includes('API key')) {
    return '豆包 API Key 无效，请在 src/config/doubao.js 填写正确密钥'
  }
  if (statusCode === 404 || msg.includes('NotFound') || msg.includes('not found')) {
    return '模型或接入点不存在，请检查 DOUBAO_MODEL 是否已在方舟控制台开通'
  }
  if (statusCode === 429 || msg.includes('quota') || msg.includes('限流') || msg.includes('Quota')) {
    return '豆包免费额度已用尽，请明日再试或在火山方舟控制台查看余量'
  }
  return msg || `豆包请求失败 (${statusCode})`
}

async function callDoubaoWithImage(imageBase64, userNote, imageMime = 'image/jpeg') {
  const dataUri = `data:${imageMime};base64,${imageBase64}`

  return Taro.request({
    url: DOUBAO_API_URL,
    method: 'POST',
    header: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${DOUBAO_API_KEY}`,
    },
    data: {
      model: DOUBAO_MODEL,
      messages: [
        {
          role: 'user',
          content: [
            {
              type: 'image_url',
              image_url: { url: dataUri },
            },
            {
              type: 'text',
              text: buildFoodAnalysisPrompt(userNote.trim()),
            },
          ],
        },
      ],
    },
    timeout: 90000,
  })
}

/** 前端直连豆包视觉 API（火山方舟） */
export async function requestFoodAnalysis(imagePath, userNote = '') {
  if (!DOUBAO_API_KEY?.trim()) {
    throw new Error(
      '请先在 src/config/doubao.js 填写 DOUBAO_API_KEY（火山方舟控制台创建）'
    )
  }

  const imageBase64 = await readPureImageBase64(imagePath)
  const imageMime = detectImageMimeType(imagePath)
  if (!imageBase64) {
    throw new Error('图片读取失败，请重新选择照片')
  }

  const res = await callDoubaoWithImage(imageBase64, userNote, imageMime)

  if (res.statusCode >= 400) {
    const errMsg =
      res.data?.error?.message ||
      res.data?.message ||
      friendlyDoubaoError(res.statusCode)
    throw new Error(friendlyDoubaoError(res.statusCode, errMsg))
  }

  const aiText = res.data?.choices?.[0]?.message?.content
  if (!aiText) {
    throw new Error('AI 未返回有效内容')
  }

  const cleaned = cleanAiJsonText(aiText)
  const parsed = JSON.parse(cleaned)

  if (String(parsed.confidence || '').trim() === '拦截') {
    return { blocked: true, parsed }
  }

  const food = mapAiResultToFood(parsed, imagePath, userNote)
  if (!isValidFood(food)) {
    return { blocked: true, parsed }
  }

  return { blocked: false, food, parsed }
}

/** @deprecated 请使用 requestFoodAnalysis */
export const requestGeminiFoodAnalysis = requestFoodAnalysis

export { LOADING_TITLE }
