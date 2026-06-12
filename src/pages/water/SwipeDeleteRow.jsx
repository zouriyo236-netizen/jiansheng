import { View, Text } from '@tarojs/components'
import { useCallback, useRef, useState } from 'react'
import './swipeDeleteRow.scss'

const DELETE_WIDTH = 72

export function SwipeDeleteRow({ open, onOpen, onClose, onDelete, children }) {
  const startX = useRef(0)
  const startOffset = useRef(0)
  const swiping = useRef(false)
  const [dragOffset, setDragOffset] = useState(null)

  const handleTouchStart = useCallback(
    (e) => {
      startX.current = e.touches[0].clientX
      startOffset.current = open ? -DELETE_WIDTH : 0
      swiping.current = true
      setDragOffset(startOffset.current)
    },
    [open]
  )

  const handleTouchMove = useCallback((e) => {
    if (!swiping.current) return
    const dx = e.touches[0].clientX - startX.current
    const next = Math.min(0, Math.max(-DELETE_WIDTH, startOffset.current + dx))
    setDragOffset(next)
  }, [])

  const handleTouchEnd = useCallback(
    (e) => {
      if (!swiping.current) return
      swiping.current = false
      const dx = e.changedTouches[0].clientX - startX.current
      const finalOffset = Math.min(0, Math.max(-DELETE_WIDTH, startOffset.current + dx))
      setDragOffset(null)
      if (finalOffset < -DELETE_WIDTH / 2) {
        onOpen?.()
      } else {
        onClose?.()
      }
    },
    [onClose, onOpen]
  )

  const offset = dragOffset !== null ? dragOffset : open ? -DELETE_WIDTH : 0

  return (
    <View className="swipe-row">
      <View
        className="swipe-row__delete pressable"
        hoverClass="pressable--active"
        onClick={onDelete}
      >
        <Text className="swipe-row__delete-icon">🗑️</Text>
      </View>
      <View
        className="swipe-row__content"
        style={{ transform: `translateX(${offset}PX)` }}
        onTouchStart={handleTouchStart}
        onTouchMove={handleTouchMove}
        onTouchEnd={handleTouchEnd}
      >
        {children}
      </View>
    </View>
  )
}
