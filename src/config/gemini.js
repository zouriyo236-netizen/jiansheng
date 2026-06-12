/** 前端直连 Gemini（仅用于本地/测试，正式版建议改回服务端中转） */
export const GEMINI_API_KEY = 'AIzaSyAZqM8G4z7Xwfo45NnhSejJX9AXzWDRZ6M'

/** v1beta 下 gemini-1.5-flash 已 404，需使用 2.x 系列 */
export const GEMINI_MODEL = 'gemini-2.0-flash'

export const GEMINI_FALLBACK_MODELS = ['gemini-2.0-flash-lite', 'gemini-2.0-flash-001']

export function getGeminiGenerateUrl(model = GEMINI_MODEL) {
  return `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${GEMINI_API_KEY}`
}

export const GEMINI_GENERATE_URL = getGeminiGenerateUrl()
