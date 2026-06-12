import { View, Text, Input, Image } from '@tarojs/components'
import Taro, { useDidShow } from '@tarojs/taro'
import { useCallback, useState } from 'react'
import { KEYS, setStorage } from '../../utils/storage'
import {
  requestFoodAnalysis,
  BLOCKED_TOAST,
  LOADING_TITLE,
} from '../../services/analyzeFood'
import './index.scss'

export default function DietUpload() {
  const [imagePath, setImagePath] = useState('')
  const [note, setNote] = useState('')
  const [identifying, setIdentifying] = useState(false)
  const [voiceOn, setVoiceOn] = useState(false)

  useDidShow(() => {
    setImagePath('')
    setNote('')
    setIdentifying(false)
    try {
      Taro.removeStorageSync(KEYS.PENDING_FOOD)
    } catch (e) {
      /* ignore */
    }
  })

  const handleChooseImage = useCallback(async () => {
    try {
      const res = await Taro.chooseMedia({
        count: 1,
        mediaType: ['image'],
        sizeType: ['original'],
        sourceType: ['album', 'camera'],
      })
      const filePath = res.tempFiles?.[0]?.tempFilePath || ''
      if (filePath) {
        setImagePath(filePath)
      }
    } catch (e) {
      if (!e?.errMsg?.includes('cancel')) {
        Taro.showToast({ title: '未选择图片', icon: 'none' })
      }
    }
  }, [])

  const clearImage = useCallback(() => setImagePath(''), [])

  const handleVoiceStart = useCallback(() => {
    setVoiceOn(true)
    Taro.showToast({ title: '正在聆听…', icon: 'none', duration: 600 })
  }, [])

  const handleVoiceEnd = useCallback(() => {
    if (!voiceOn) return
    setVoiceOn(false)
  }, [voiceOn])

  /** 👁️ 识别食物 — 豆包视觉 API（火山方舟） */
  const handleIdentify = useCallback(async () => {
    if (identifying) return

    if (!imagePath) {
      Taro.showToast({ title: '请先上传饭菜照片', icon: 'none' })
      return
    }

    setIdentifying(true)
    Taro.showLoading({ title: LOADING_TITLE, mask: true })

    try {
      const result = await requestFoodAnalysis(imagePath, note)

      if (result.blocked) {
        Taro.removeStorageSync(KEYS.PENDING_FOOD)
        Taro.showToast({
          title: BLOCKED_TOAST,
          icon: 'none',
          duration: 2800,
        })
        return
      }

      setStorage(KEYS.PENDING_FOOD, result.food)
      Taro.navigateTo({ url: '/pages/diet/confirm' })
    } catch (err) {
      console.error('[豆包识别]', err)
      Taro.removeStorageSync(KEYS.PENDING_FOOD)

      const errMsg = err?.errMsg || ''
      let tip = '识别失败，请稍后重试'

      if (errMsg.includes('request:fail')) {
        tip =
          '网络请求被拦截：请在开发者工具勾选「不校验合法域名」，并添加 ark.cn-beijing.volces.com'
      } else if (err instanceof SyntaxError || String(err?.message || '').includes('JSON')) {
        tip = 'AI 返回格式异常，请换一张更清晰的食物照片重试'
      } else if (err?.message) {
        tip = err.message
      }

      Taro.showToast({ title: tip, icon: 'none', duration: 3000 })
    } finally {
      Taro.hideLoading()
      setIdentifying(false)
    }
  }, [imagePath, note, identifying])

  return (
    <View className="upload-page">
      <View className="upload-page__bg" />
      <View className="upload-sheet upload-sheet--open">
        <View className="upload-sheet__handle" />
        <Text className="upload-sheet__title">记录一餐</Text>
        <Text className="upload-sheet__sub">豆包视觉 · 火山方舟</Text>

        <View className="upload-camera">
          {imagePath ? (
            <View className="upload-camera__preview">
              <Image className="upload-camera__img" src={imagePath} mode="aspectFill" />
              <View
                className="upload-camera__clear pressable"
                hoverClass="pressable--active"
                onClick={clearImage}
              >
                <Text className="upload-camera__clear-icon">×</Text>
              </View>
            </View>
          ) : (
            <View
              className="upload-camera__placeholder pressable"
              hoverClass="pressable--active"
              onClick={handleChooseImage}
            >
              <View className="upload-camera__art">
                <View className="upload-camera__lens" />
                <View className="upload-camera__flash" />
              </View>
              <Text className="upload-camera__tip">
                拍照可识别食物，可配合文字补充说明
              </Text>
            </View>
          )}
        </View>

        <View className="upload-note-row">
          <Input
            className="upload-note"
            placeholder="补充说明（可选），如：午餐一份烤鸡胸配芒果沙拉"
            placeholderClass="upload-note__ph"
            value={note}
            onInput={(e) => setNote(e.detail.value)}
          />
          <View
            className={`upload-mic pressable ${voiceOn ? 'upload-mic--on' : ''}`}
            hoverClass="pressable--active"
            onTouchStart={handleVoiceStart}
            onTouchEnd={handleVoiceEnd}
            onTouchCancel={handleVoiceEnd}
          >
            <Text className="upload-mic__icon">🎙️</Text>
          </View>
        </View>

        <View
          className={`upload-submit pressable ${identifying ? 'upload-submit--loading' : ''}`}
          hoverClass="pressable--active"
          onClick={handleIdentify}
        >
          <Text className="upload-submit__text">
            {identifying ? LOADING_TITLE : '👁️ 识别食物'}
          </Text>
        </View>
      </View>
    </View>
  )
}
