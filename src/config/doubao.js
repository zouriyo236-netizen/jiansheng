/**
 * 火山方舟 · 豆包视觉 API
 * 开通步骤：https://console.volcengine.com/ark
 * 1. 注册火山引擎 → 进入「火山方舟」
 * 2. 创建 API Key（推理接入）
 * 3. 在「模型广场」开通视觉模型（如 doubao-1-5-vision-pro），或创建「推理接入点」复制 ep-xxx
 * 4. 新用户通常有免费推理额度，以控制台为准
 */
export const DOUBAO_API_KEY = ''

/** 推理接入点 ID（ep-xxxxxxxx）或已开通的视觉模型名 */
export const DOUBAO_MODEL = 'doubao-1-5-vision-pro-32k-250115'

export const DOUBAO_API_URL =
  'https://ark.cn-beijing.volces.com/api/v3/chat/completions'
