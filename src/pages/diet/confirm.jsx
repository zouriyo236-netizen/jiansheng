import { View, Text, Image, ScrollView } from '@tarojs/components'
import Taro, { useDidShow } from '@tarojs/taro'
import { useState } from 'react'
import {
  KEYS,
  getStorage,
  addHistoryEntry,
  getGoals,
} from '../../utils/storage'
import { isValidFood } from '../../services/analyzeFood'
import './confirm.scss'

const NUTRIENTS = [
  { key: 'kcal', label: '热量', unit: 'kcal', color: '#FF9500', shadow: 'rgba(255, 149, 0, 0.2)' },
  { key: 'protein', label: '蛋白质', unit: 'g', color: '#FF3B30', shadow: 'rgba(255, 59, 48, 0.18)' },
  { key: 'carbs', label: '碳水', unit: 'g', color: '#007AFF', shadow: 'rgba(0, 122, 255, 0.18)' },
  { key: 'fat', label: '脂肪', unit: 'g', color: '#FFCC00', shadow: 'rgba(255, 204, 0, 0.22)' },
]

export default function DietConfirm() {
  const [food, setFood] = useState(null)
  const [loadError, setLoadError] = useState('')

  useDidShow(() => {
    const pending = getStorage(KEYS.PENDING_FOOD, null)
    if (!isValidFood(pending)) {
      setFood(null)
      setLoadError(
        pending
          ? '识别数据不完整，可能是上次失败的缓存。请返回重新识别。'
          : '暂无识别数据，请先在上传页完成 AI 识别。'
      )
      try {
        Taro.removeStorageSync(KEYS.PENDING_FOOD)
      } catch (e) {
        /* ignore */
      }
      return
    }
    setLoadError('')
    setFood(pending)
  })

  const handleConfirm = () => {
    if (!isValidFood(food)) {
      Taro.showToast({ title: '数据无效，请重新识别', icon: 'none' })
      return
    }
    addHistoryEntry(food)
    Taro.removeStorageSync(KEYS.PENDING_FOOD)
    Taro.showToast({ title: '已记入今日饮食', icon: 'success' })
    setTimeout(() => {
      Taro.switchTab({ url: '/pages/history/index' })
    }, 400)
  }

  const handleAdjust = () => {
    Taro.showToast({ title: '手动调整即将上线', icon: 'none' })
  }

  const goBackUpload = () => {
    Taro.removeStorageSync(KEYS.PENDING_FOOD)
    Taro.switchTab({ url: '/pages/history/index' })
  }

  if (!food) {
    return (
      <View className="confirm-page confirm-page--empty">
        <Text className="confirm-page__empty">{loadError}</Text>
        <View
          className="confirm-back pressable"
          hoverClass="pressable--active"
          onClick={goBackUpload}
        >
          <Text>返回重新上传</Text>
        </View>
      </View>
    )
  }

  return (
    <View className="confirm-page">
      <View className="confirm-nav">
        <Text
          className="confirm-nav__back pressable"
          hoverClass="pressable--active"
          onClick={goBackUpload}
        >
          返回
        </Text>
        <Text
          className="confirm-nav__action pressable"
          hoverClass="pressable--active"
          onClick={handleConfirm}
        >
          确认
        </Text>
      </View>

      <ScrollView className="confirm-scroll" scrollY enhanced showScrollbar={false}>
        <View className="confirm-inner">
          {food.image ? (
            <Image className="confirm-hero" src={food.image} mode="aspectFill" />
          ) : null}

          <Text className="confirm-title">
            {food.title} | {food.weight}g
          </Text>
          <Text className="confirm-ai-badge">Powered by 豆包</Text>

          {food.note ? (
            <Text className="confirm-note">「{food.note}」</Text>
          ) : null}

          <View
            className="confirm-edit pressable"
            hoverClass="pressable--active"
            onClick={handleAdjust}
          >
            <Text className="confirm-edit__icon">🖊️</Text>
            <Text className="confirm-edit__text">手动调整</Text>
          </View>

          <View className="confirm-grid">
            {NUTRIENTS.map((n) => (
              <View
                key={n.key}
                className="confirm-nutri"
                style={{ boxShadow: `0 12rpx 32rpx ${n.shadow}` }}
              >
                <Text className="confirm-nutri__label">{n.label}</Text>
                <Text className="confirm-nutri__value" style={{ color: n.color }}>
                  {food[n.key]}
                </Text>
                <Text className="confirm-nutri__unit">{n.unit}</Text>
              </View>
            ))}
          </View>

          <View className="confirm-remark">
            <Text className="confirm-remark__title">智能备注</Text>
            <Text className="confirm-remark__body">{food.remark || '暂无备注'}</Text>
            <View className="confirm-confidence">
              <View className="confirm-confidence__icon">
                <Text className="confirm-confidence__check">✓</Text>
              </View>
              <Text className="confirm-confidence__text">
                置信度：{food.confidence || '高'}
              </Text>
            </View>
          </View>

          <View className="confirm-hint">
            <Text>今日目标 {getGoals().kcal} kcal · 确认后将写入历史</Text>
          </View>
        </View>
      </ScrollView>
    </View>
  )
}
