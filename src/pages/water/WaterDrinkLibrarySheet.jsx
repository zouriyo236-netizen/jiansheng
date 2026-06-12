import { View, Text, ScrollView, Input } from '@tarojs/components'
import { useCallback, useEffect, useMemo, useState } from 'react'
import { WaterDrinkIcon } from '../../components/WaterDrinkIcon'
import { hideTabBarForOverlay, showTabBarAfterOverlay } from '../../utils/tabBar'
import { OVERLAY_SHELL_STYLE } from '../../utils/overlayShell'
import {
  DRINK_PICKER_CATEGORIES,
  getDrinksByCategory,
  resolveDrinkVariant,
} from '../../utils/waterDrinkCatalog'
import './waterDrinkLibrarySheet.scss'

export function WaterDrinkLibrarySheet({ open, onClose, onPickDrink }) {
  const [visible, setVisible] = useState(false)
  const [animIn, setAnimIn] = useState(false)
  const [activeCategory, setActiveCategory] = useState('常见')
  const [search, setSearch] = useState('')

  useEffect(() => {
    if (open) {
      hideTabBarForOverlay()
      setSearch('')
      setActiveCategory('常见')
      setVisible(true)
      requestAnimationFrame(() => setAnimIn(true))
      return undefined
    }
    setAnimIn(false)
    const timer = setTimeout(() => {
      setVisible(false)
      showTabBarAfterOverlay()
    }, 280)
    return () => clearTimeout(timer)
  }, [open])

  const drinks = useMemo(() => {
    const q = search.trim()
    if (q) {
      const merged = DRINK_PICKER_CATEGORIES.flatMap((cat) => getDrinksByCategory(cat))
      const seen = new Set()
      return merged.filter((d) => {
        if (!d.name.includes(q) || seen.has(d.name)) return false
        seen.add(d.name)
        return true
      })
    }
    return getDrinksByCategory(activeCategory)
  }, [activeCategory, search])

  const handlePick = useCallback(
    (drink) => {
      onPickDrink?.(drink)
      onClose?.()
    },
    [onClose, onPickDrink]
  )

  if (!visible) return null

  return (
    <View
      className={`wdl ${animIn ? 'wdl--open' : ''}`}
      style={OVERLAY_SHELL_STYLE}
      catchMove
      onTouchMove={(e) => e.stopPropagation?.()}
    >
      <View className="wdl__mask" onClick={onClose} />
      <View className={`wdl__panel ${animIn ? 'wdl__panel--open' : ''}`}>
        <View className="wdl__header">
          <Text className="wdl__close pressable" onClick={onClose}>
            ✕
          </Text>
          <Text className="wdl__title">我的饮品</Text>
          <View className="wdl__header-spacer" />
        </View>

        <View className="wdl__search-wrap">
          <Text className="wdl__search-icon">🔍</Text>
          <Input
            className="wdl__search-input"
            placeholder="搜索饮品"
            placeholderClass="wdl__search-placeholder"
            value={search}
            onInput={(e) => setSearch(e.detail.value)}
          />
        </View>

        <View className="wdl__body">
          <ScrollView className="wdl__sidebar" scrollY enhanced showScrollbar={false}>
            {DRINK_PICKER_CATEGORIES.map((cat) => (
              <View
                key={cat}
                className={`wdl__cat ${activeCategory === cat && !search.trim() ? 'wdl__cat--active' : ''} pressable`}
                hoverClass="pressable--active"
                onClick={() => {
                  setSearch('')
                  setActiveCategory(cat)
                }}
              >
                <Text
                  className={`wdl__cat-text ${activeCategory === cat && !search.trim() ? 'wdl__cat-text--active' : ''}`}
                >
                  {cat}
                </Text>
              </View>
            ))}
          </ScrollView>

          <ScrollView className="wdl__list" scrollY enhanced showScrollbar={false}>
            <View className="wdl__list-inner">
              {drinks.map((d, i) => (
                <View key={`${d.name}-${i}`} className="wdl__item">
                  <WaterDrinkIcon variant={resolveDrinkVariant(d.name)} size="md" />
                  <View className="wdl__item-center">
                    <Text className="wdl__item-name">{d.name}</Text>
                    <Text className="wdl__item-sub">{d.sub}</Text>
                  </View>
                  <View
                    className="wdl__add pressable"
                    hoverClass="pressable--active"
                    onClick={() => handlePick(d)}
                  >
                    <Text className="wdl__add-text">+</Text>
                  </View>
                </View>
              ))}
            </View>
          </ScrollView>
        </View>
      </View>
    </View>
  )
}
