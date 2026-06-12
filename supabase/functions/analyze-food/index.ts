import { serve } from 'https://deno.land/std@0.168.0/http/server.ts'

const CORS_HEADERS = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers':
    'authorization, x-client-info, apikey, content-type',
  'Access-Control-Allow-Methods': 'POST, OPTIONS',
}

const GEMINI_API_KEY = Deno.env.get('GEMINI_API_KEY') ?? ''
const GEMINI_MODEL = 'gemini-1.5-flash'

function jsonResponse(body: unknown, status = 200) {
  return new Response(JSON.stringify(body), {
    status,
    headers: {
      ...CORS_HEADERS,
      'Content-Type': 'application/json',
    },
  })
}

function buildPrompt(userNote: string) {
  return `你是一个极度专业的运动营养师和视觉识别智能体。请仔细分析这张饭菜照片。
用户的补充说明是：「${userNote || '无'}」。
请准确评估：
1. 如果这张图完全不是食物、或者是纯文字、纯标签、营养成份表截图，请将 confidence 设为 "拦截"，其他数值字段填 0，foodName 留空字符串。
2. 如果是食物，请估算食物的名字、克重、热量(kcal)、蛋白质(g)、碳水(g)、脂肪(g)。

⚠️ 必须且只能返回标准的、纯净的 JSON 字符串，绝不能包含 markdown 标记(如 \`\`\`json)，绝不能包含任何解释性文本。
JSON 结构严格限制如下：
{
  "foodName": "食物名称(若有多种请用加号连接)",
  "weight": "预估重量(如 350.0g)",
  "calories": 208,
  "protein": 11.1,
  "carbs": 7.8,
  "fat": 10.0,
  "confidence": "高/中/低/拦截",
  "note": "一句话治愈系营养分析备注"
}`
}

function stripMarkdownJson(text: string) {
  let s = text.trim()
  if (s.startsWith('```')) {
    s = s.replace(/^```json\s*/i, '').replace(/^```\s*/i, '').replace(/```$/, '').trim()
  }
  return s
}

serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response('ok', { headers: CORS_HEADERS })
  }

  if (req.method !== 'POST') {
    return jsonResponse({ error: 'Method not allowed', confidence: '拦截' }, 405)
  }

  if (!GEMINI_API_KEY) {
    return jsonResponse({
      error: 'GEMINI_API_KEY 未配置，请在 Supabase 执行: supabase secrets set GEMINI_API_KEY=你的密钥',
      confidence: '拦截',
    })
  }

  try {
    const { imageBase64, userNote } = await req.json()

    if (!imageBase64 || typeof imageBase64 !== 'string') {
      return jsonResponse({
        error: '缺少图片数据',
        confidence: '拦截',
      })
    }

    const prompt = buildPrompt(userNote || '')

    const geminiRes = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/${GEMINI_MODEL}:generateContent?key=${GEMINI_API_KEY}`,
      {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          contents: [
            {
              parts: [
                { text: prompt },
                {
                  inline_data: {
                    mime_type: 'image/jpeg',
                    data: imageBase64,
                  },
                },
              ],
            },
          ],
        }),
      }
    )

    const geminiData = await geminiRes.json()

    if (!geminiRes.ok) {
      console.error('Gemini API error', geminiData)
      return jsonResponse({
        error: geminiData?.error?.message || 'Gemini 请求失败',
        confidence: '拦截',
      })
    }

    const aiText =
      geminiData?.candidates?.[0]?.content?.parts?.[0]?.text?.trim() || ''

    if (!aiText) {
      return jsonResponse({
        error: '模型未返回内容',
        confidence: '拦截',
      })
    }

    const cleaned = stripMarkdownJson(aiText)
    let parsed: Record<string, unknown>

    try {
      parsed = JSON.parse(cleaned)
    } catch {
      console.error('JSON parse failed', cleaned)
      return jsonResponse({
        error: 'AI 返回格式异常',
        confidence: '拦截',
        raw: cleaned.slice(0, 200),
      })
    }

    return jsonResponse(parsed)
  } catch (error) {
    console.error(error)
    return jsonResponse({
      error: error instanceof Error ? error.message : '未知错误',
      confidence: '拦截',
    })
  }
})
