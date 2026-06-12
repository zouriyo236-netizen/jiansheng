import { View, Text, Input, ScrollView } from '@tarojs/components'
import Taro from '@tarojs/taro'
import { useCallback, useMemo, useState } from 'react'
import { addWeightRecord, getWeightLogs } from '../../utils/storage'
import {
  getAddWeightGoalFeedback,
  getWeightComparisons,
  getLatestWeightJin,
} from '../../utils/weightCenter'
import './index.scss'

export default function AddWeight() {
  const logs = useMemo(() => getWeightLogs(), [])
  const latestJin = useMemo(() => getLatestWeightJin(logs) ?? 120, [logs])

  const [inputVal, setInputVal] = useState(() => String(getLatestWeightJin(getWeightLogs()) ?? 120))
  const [bumpKey, setBumpKey] = useState(0)

  const currentJin = useMemo(() => {
    const n = Number(inputVal)
    return n > 0 ? Math.round(n * 10) / 10 : latestJin
  }, [inputVal, latestJin])

  const goalFb = useMemo(() => getAddWeightGoalFeedback(currentJin), [currentJin, bumpKey])
  const compare = useMemo(
    () => getWeightComparisons(logs, currentJin),
    [logs, currentJin, bumpKey]
  )

  const handleInput = useCallback((e) => {
    setInputVal(e.detail.value)
    setBumpKey((k) => k + 1)
  }, [])

  const handleSave = useCallback(() => {
    const w = Number(inputVal)
    if (!w || w <= 0) {
      Taro.showToast({ title: '请输入有效体重', icon: 'none' })
      return
    }
    if (w < 50 || w > 400) {
      Taro.showToast({ title: '请输入合理体重（斤）', icon: 'none' })
      return
    }

    addWeightRecord(w)
    Taro.showToast({ title: '记录已保存', icon: 'success' })
    setTimeout(() => {
      Taro.navigateBack()
    }, 600)
  }, [inputVal])

  const renderDiff = (diff, unit = '斤') => {
    if (diff == null) return <Text className="compare-row__pending">暂无对比数据</Text>
    const down = diff <= 0
    return (
      <Text className={`compare-row__val num-font compare-row__val--${down ? 'down' : 'up'}`}>
        {down ? '↓' : '↑'} {Math.abs(diff).toFixed(1)} {unit}
      </Text>
    )
  }

  return (
    <ScrollView className="add-weight-page" scrollY enhanced showScrollbar={false}>
      <View className="add-weight-page__inner">
        <View className="add-weight-hero">
          <Text className="add-weight-hero__label">今日体重</Text>
          <View className="add-weight-hero__input-row">
            <Input
              className="add-weight-hero__input num-font"
              type="digit"
              value={inputVal}
              onInput={handleInput}
              maxlength={5}
            />
            <Text className="add-weight-hero__unit">斤</Text>
          </View>
        </View>

        <View className="add-weight-card">
          <Text className="add-weight-card__title">目标反馈</Text>
          <Text className="add-weight-card__remain num-font">
            距离目标还差 {goalFb.remainKg} kg
          </Text>
          <View className="add-weight-progress">
            <View className="add-weight-progress__track">
              <View
                className="add-weight-progress__fill"
                style={{ width: `${goalFb.progressPct}%` }}
              />
            </View>
            <Text className="add-weight-progress__hint">
              从 {goalFb.initialJin} 斤 → 目标 {goalFb.targetJin} 斤 · 已完成{' '}
              {goalFb.progressPct}%
            </Text>
          </View>
        </View>

        <View className="add-weight-card">
          <Text className="add-weight-card__title">多维对比</Text>
          <View className="compare-row">
            <Text className="compare-row__label">7 天对比</Text>
            {renderDiff(compare.weekDiff)}
          </View>
          <View className="compare-row compare-row--last">
            <Text className="compare-row__label">较历史最高</Text>
            {renderDiff(compare.maxDiff)}
          </View>
        </View>

        <View
          className="add-weight-save pressable"
          hoverClass="pressable--active"
          onClick={handleSave}
        >
          <Text className="add-weight-save__text">保存记录</Text>
        </View>
      </View>
    </ScrollView>
  )
}
