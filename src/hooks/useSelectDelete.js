import { useCallback, useMemo, useState } from 'react'
import Taro from '@tarojs/taro'

const DEFAULT_CONFIRM = {
  title: '删除确认',
  content: '您确定要删除选中的打卡记录吗？该操作不可撤销。',
  cancelText: '取消',
  confirmText: '确定',
  confirmColor: '#FF75B3',
}

export function useSelectDelete({
  onDelete,
  confirm = DEFAULT_CONFIRM,
} = {}) {
  const [editMode, setEditMode] = useState(false)
  const [selectedIds, setSelectedIds] = useState([])

  const selectedCount = selectedIds.length

  const enterEditMode = useCallback(() => {
    setEditMode(true)
    setSelectedIds([])
  }, [])

  const exitEditMode = useCallback(() => {
    setEditMode(false)
    setSelectedIds([])
  }, [])

  const toggleSelect = useCallback((id) => {
    setSelectedIds((prev) =>
      prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]
    )
  }, [])

  const isSelected = useCallback((id) => selectedIds.includes(id), [selectedIds])

  const requestDelete = useCallback(() => {
    if (!selectedCount) return

    Taro.showModal({
      title: confirm.title,
      content: confirm.content,
      cancelText: confirm.cancelText,
      confirmText: confirm.confirmText,
      confirmColor: confirm.confirmColor,
      success: (res) => {
        if (res.confirm) {
          onDelete?.(selectedIds)
          exitEditMode()
        }
      },
    })
  }, [confirm, exitEditMode, onDelete, selectedCount, selectedIds])

  const headerTitle = useMemo(
    () => (editMode ? `已选择 (${selectedCount})` : null),
    [editMode, selectedCount]
  )

  return {
    editMode,
    selectedIds,
    selectedCount,
    headerTitle,
    enterEditMode,
    exitEditMode,
    toggleSelect,
    isSelected,
    requestDelete,
  }
}
