import { View, Text, ScrollView, Input } from '@tarojs/components'
import Taro from '@tarojs/taro'
import { useCallback, useMemo, useState } from 'react'
import { WaterDrinkIcon } from '../../../components/WaterDrinkIcon'
import {
  DRINK_PICKER_CATEGORIES,
  formatDrinkHydrationLabel,
  getDrinksByCategory,
  resolveDrinkVariant,
} from '../../../utils/waterDrinkCatalog'
import { getWaterDrinks, saveWaterDrinks } from '../../../utils/waterStorage'
import { useSelectDelete } from '../../../hooks/useSelectDelete'
import {
  SelectDeleteHeader,
  SelectDeleteCheckbox,
  SelectDeleteBottomBar,
} from '../../../components/SelectDelete'
import '../../../components/SelectDelete/selectDelete.scss'
import { WaterKeyboardSheet } from '../WaterKeyboardSheet'
import './index.scss'

function DragHandle() {
  return (
    <View className="wd-drag">
      <View className="wd-drag__line" />
      <View className="wd-drag__line" />
      <View className="wd-drag__line" />
    </View>
  )
}

export default function WaterDrinksPage() {
  const [drinks, setDrinks] = useState(() => getWaterDrinks())
  const [activeCategory, setActiveCategory] = useState('常见')
  const [search, setSearch] = useState('')
  const [keyboardOpen, setKeyboardOpen] = useState(false)
  const [selectedDrink, setSelectedDrink] = useState(null)

  const catalogDrinks = useMemo(() => {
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

  const drinkDelete = useSelectDelete({
    onDelete: (ids) => {
      const idSet = new Set(ids)
      setDrinks((prev) => prev.filter((d) => !idSet.has(d.id)))
      Taro.showToast({ title: '已删除', icon: 'none' })
    },
    confirm: {
      title: '删除确认',
      content: '您确定要删除该自定义饮品吗？',
      cancelText: '取消',
      confirmText: '确定',
      confirmColor: '#FF75B3',
    },
  })

  const handleBack = useCallback(() => {
    Taro.navigateBack()
  }, [])

  const handleSave = useCallback(() => {
    saveWaterDrinks(drinks)
    Taro.showToast({ title: '已保存', icon: 'success' })
    setTimeout(() => Taro.navigateBack(), 400)
  }, [drinks])

  const handleMoveUp = useCallback((index) => {
    if (index <= 0) return
    setDrinks((prev) => {
      const next = [...prev]
      ;[next[index - 1], next[index]] = [next[index], next[index - 1]]
      return next
    })
  }, [])

  const handleAddFromCatalog = useCallback((item) => {
    const exists = drinks.some((d) => d.name === item.name)
    if (exists) {
      Taro.showToast({ title: '已在列表中', icon: 'none' })
      return
    }
    const variant = resolveDrinkVariant(item.name)
    setDrinks((prev) => [
      ...prev,
      {
        id: `drink_${Date.now()}`,
        name: item.name,
        amountMl: 200,
        emoji: '💧',
        gradient: variant,
      },
    ])
    Taro.showToast({ title: '已添加', icon: 'success' })
  }, [drinks])

  const handleKeyboardSave = useCallback(({ drink, amountMl }) => {
    const id = `drink_${Date.now()}`
    const variant = resolveDrinkVariant(drink?.name)
    setDrinks((prev) => [
      ...prev,
      {
        id,
        name: drink?.name || '新饮品',
        amountMl,
        emoji: '💧',
        gradient: variant,
      },
    ])
    Taro.showToast({ title: '已添加', icon: 'success' })
  }, [])

  const handleCategoryChange = useCallback(
    (cat) => {
      drinkDelete.exitEditMode()
      setSearch('')
      setActiveCategory(cat)
    },
    [drinkDelete]
  )

  return (
    <View className="wd-page">
      <View className="wd-page__header">
        <View
          className="wd-page__back pressable"
          hoverClass="pressable--active"
          onClick={handleBack}
        >
          <Text className="wd-page__back-icon">‹</Text>
        </View>
        <Text className="wd-page__title">我的饮品</Text>
        <View className="wd-page__spacer" />
      </View>

      <View className="wd-page__search-wrap">
        <Text className="wd-page__search-icon">🔍</Text>
        <Input
          className="wd-page__search-input"
          placeholder="搜索饮品"
          placeholderClass="wd-page__search-placeholder"
          value={search}
          onInput={(e) => setSearch(e.detail.value)}
        />
      </View>

      <View className="wd-page__catalog">
        <ScrollView className="wd-page__sidebar" scrollY enhanced showScrollbar={false}>
          {DRINK_PICKER_CATEGORIES.map((cat) => (
            <View
              key={cat}
              className={`wd-page__cat ${activeCategory === cat && !search.trim() ? 'wd-page__cat--active' : ''} pressable`}
              onClick={() => handleCategoryChange(cat)}
            >
              <Text
                className={`wd-page__cat-text ${activeCategory === cat && !search.trim() ? 'wd-page__cat-text--active' : ''}`}
              >
                {cat}
              </Text>
            </View>
          ))}
        </ScrollView>

        <ScrollView className="wd-page__scroll" scrollY enhanced showScrollbar={false}>
          <View className="wd-page__inner">
            {drinks.length > 0 ? (
              <>
                <SelectDeleteHeader
                  title="已选饮品"
                  editMode={drinkDelete.editMode}
                  selectedTitle={drinkDelete.headerTitle}
                  onEnterEdit={drinkDelete.enterEditMode}
                  onCancelEdit={drinkDelete.exitEditMode}
                />
                {drinks.map((d, i) => (
                  <View
                    key={d.id}
                    className="wd-item-wrap"
                    onClick={() => {
                      if (drinkDelete.editMode) drinkDelete.toggleSelect(d.id)
                    }}
                  >
                    {drinkDelete.editMode ? (
                      <SelectDeleteCheckbox
                        checked={drinkDelete.isSelected(d.id)}
                        onToggle={() => drinkDelete.toggleSelect(d.id)}
                      />
                    ) : null}
                    <View className="wd-item">
                      <WaterDrinkIcon
                        variant={d.gradient || resolveDrinkVariant(d.name)}
                        size="lg"
                      />
                      <View className="wd-item__center">
                        <Text className="wd-item__name">{d.name}</Text>
                        <Text className="wd-item__sub">
                          {formatDrinkHydrationLabel(d.name)}
                        </Text>
                      </View>
                      {!drinkDelete.editMode ? (
                        <View
                          className="wd-item__drag pressable"
                          onClick={(e) => {
                            e.stopPropagation?.()
                            handleMoveUp(i)
                          }}
                        >
                          <DragHandle />
                        </View>
                      ) : null}
                    </View>
                  </View>
                ))}
              </>
            ) : null}

            {!search.trim() ? (
              <Text className="wd-page__section-label">{activeCategory}</Text>
            ) : (
              <Text className="wd-page__section-label">搜索结果</Text>
            )}

            {catalogDrinks.map((d, i) => (
              <View key={`${d.name}-${i}`} className="wd-item">
                <WaterDrinkIcon variant={resolveDrinkVariant(d.name)} size="lg" />
                <View className="wd-item__center">
                  <Text className="wd-item__name">{d.name}</Text>
                  <Text className="wd-item__sub">{d.sub}</Text>
                </View>
                <View
                  className="wd-item__add pressable"
                  onClick={() => handleAddFromCatalog(d)}
                >
                  <Text className="wd-item__add-text">+</Text>
                </View>
              </View>
            ))}
          </View>
        </ScrollView>
      </View>

      <View className="wd-page__footer">
        <View
          className="wd-save pressable"
          hoverClass="pressable--active"
          onClick={handleSave}
        >
          <Text className="wd-save__text">保存</Text>
        </View>
      </View>

      <WaterKeyboardSheet
        open={keyboardOpen}
        drink={selectedDrink}
        initialVolume="200"
        onClose={() => setKeyboardOpen(false)}
        onSave={handleKeyboardSave}
      />

      <SelectDeleteBottomBar
        visible={drinkDelete.editMode}
        count={drinkDelete.selectedCount}
        onDelete={drinkDelete.requestDelete}
      />
    </View>
  )
}
