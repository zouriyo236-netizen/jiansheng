import { View, Text, ScrollView } from '@tarojs/components'
import { useEffect, useState } from 'react'
import { useOverlayTabBar } from '../../hooks/useOverlayTabBar'
import { WaterDrinkIcon } from '../../components/WaterDrinkIcon'
import { OVERLAY_SHELL_STYLE } from '../../utils/overlayShell'
import './waterHydrationInfoSheet.scss'

const HYDRATION_BODY =
  '研究表明，不同饮料在体内的补水效果和停留时间各不相同——液体摄入量不能直接等同于补水量。例如，茶的含水量约为 90%，因此喝 300 毫升茶可提供约 270 毫升的水分。虽然牛奶由约 85%-90% 的水组成，但其脂肪、蛋白质、乳糖和钠含量有助于水分在体内停留更长时间。一些研究表明，牛奶的补水效果可能优于纯净水。水果和蔬菜的含水量很高 (80%-95%)，可以补充水分，但要替代一杯水则需要摄入大量。它们更适合作为营养丰富的零食，应与定期饮水搭配。'

export function WaterHydrationInfoSheet({ open, onClose }) {
  const [visible, setVisible] = useState(false)
  const [animIn, setAnimIn] = useState(false)

  useOverlayTabBar(open)

  useEffect(() => {
    if (open) {
      setVisible(true)
      requestAnimationFrame(() => setAnimIn(true))
      return undefined
    }
    setAnimIn(false)
    const timer = setTimeout(() => setVisible(false), 280)
    return () => clearTimeout(timer)
  }, [open])

  if (!visible) return null

  return (
    <View
      className={`whi ${animIn ? 'whi--open' : ''}`}
      catchMove
      style={OVERLAY_SHELL_STYLE}
      onTouchMove={(e) => e.stopPropagation?.()}
    >
      <View className="whi__mask" onClick={onClose} />
      <View className={`whi__panel ${animIn ? 'whi__panel--open' : ''}`}>
        <View className="whi__handle" />
        <Text className="whi__title">不同饮料的含水量不同</Text>

        <View className="whi__samples">
          <View className="whi-sample">
            <View className="whi-sample__icon-box">
              <WaterDrinkIcon variant="tea" size="md" />
            </View>
            <Text className="whi-sample__name">绿茶</Text>
            <View className="whi-sample__badge">
              <Text className="whi-sample__badge-text">90%</Text>
            </View>
          </View>
          <View className="whi-sample">
            <View className="whi-sample__icon-box">
              <WaterDrinkIcon variant="milk" size="md" />
            </View>
            <Text className="whi-sample__name">牛奶</Text>
            <View className="whi-sample__badge">
              <Text className="whi-sample__badge-text">85%-90%</Text>
            </View>
          </View>
        </View>

        <ScrollView className="whi__scroll" scrollY enhanced showScrollbar={false}>
          <Text className="whi__body">{HYDRATION_BODY}</Text>
        </ScrollView>
      </View>
    </View>
  )
}
