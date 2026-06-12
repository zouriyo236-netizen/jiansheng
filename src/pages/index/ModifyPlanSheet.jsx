import { View, Text, Input, PickerView, PickerViewColumn } from '@tarojs/components'
import Taro from '@tarojs/taro'
import { useCallback, useEffect, useMemo, useState } from 'react'
import {
  computeWeeklyLossKg,
  getWeightPlan,
  saveWeightPlan,
} from '../../utils/weightPlanStorage'
import { parseDateKey } from '../../utils/userState'
import { OVERLAY_SHELL_STYLE } from '../../utils/overlayShell'
import './modifyPlanSheet.scss'

const PICKER_ITEM = {
  lineHeight: '44PX',
  textAlign: 'center',
  fontSize: '20PX',
  fontWeight: '500',
  color: '#1a1c24',
}

function getDaysInMonth(year, month) {
  return new Date(year, month, 0).getDate()
}

function dateKeyToIndices(dateKey, years) {
  const { year, month, day } = parseDateKey(dateKey)
  const yi = Math.max(0, years.indexOf(year))
  const mi = month
  const maxDay = getDaysInMonth(year, month + 1)
  const di = Math.min(day - 1, maxDay - 1)
  return [yi >= 0 ? yi : years.length - 1, mi, di]
}

function indicesToDateKey(indices, years, months, days) {
  const year = years[indices[0]] ?? years[years.length - 1]
  const month = months[indices[1]] ?? 1
  const maxDay = getDaysInMonth(year, month)
  const day = Math.min((days[indices[2]] ?? 1), maxDay)
  const m = String(month).padStart(2, '0')
  const d = String(day).padStart(2, '0')
  return `${year}-${m}-${d}`
}

function PlanRow({ icon, iconBg, label, value, onClick, editing, children }) {
  return (
    <View className="mps-row">
      <View className="mps-row__main pressable" hoverClass="pressable--active" onClick={onClick}>
        <View className="mps-row__icon" style={{ backgroundColor: iconBg }}>
          <Text className="mps-row__icon-text">{icon}</Text>
        </View>
        <Text className="mps-row__label">{label}</Text>
        <Text className="mps-row__value">{value}</Text>
        <Text className="mps-row__chev">›</Text>
      </View>
      {editing ? children : null}
    </View>
  )
}

export function ModifyPlanSheet({ open, onClose, onSaved }) {
  const [visible, setVisible] = useState(false)
  const [animIn, setAnimIn] = useState(false)
  const [initialKg, setInitialKg] = useState('50.7')
  const [targetKg, setTargetKg] = useState('49.7')
  const [startKey, setStartKey] = useState('')
  const [endKey, setEndKey] = useState('')
  const [editingWeight, setEditingWeight] = useState(null)
  const [editingDate, setEditingDate] = useState(null)

  const years = useMemo(() => {
    const now = new Date().getFullYear()
    return Array.from({ length: 12 }, (_, i) => now - 2 + i)
  }, [])
  const months = useMemo(() => Array.from({ length: 12 }, (_, i) => i + 1), [])
  const days = useMemo(() => Array.from({ length: 31 }, (_, i) => i + 1), [])

  const [startPicker, setStartPicker] = useState([0, 0, 0])
  const [endPicker, setEndPicker] = useState([0, 0, 0])

  const loadPlan = useCallback(() => {
    const plan = getWeightPlan()
    setInitialKg(String(plan.initialWeightKg))
    setTargetKg(String(plan.targetWeightKg))
    setStartKey(plan.startDateKey)
    setEndKey(plan.endDateKey)
    setStartPicker(dateKeyToIndices(plan.startDateKey, years))
    setEndPicker(dateKeyToIndices(plan.endDateKey, years))
  }, [years])

  useEffect(() => {
    if (open) {
      loadPlan()
      setEditingWeight(null)
      setEditingDate(null)
      setVisible(true)
      requestAnimationFrame(() => setAnimIn(true))
      return undefined
    }
    setAnimIn(false)
    const timer = setTimeout(() => setVisible(false), 280)
    return () => clearTimeout(timer)
  }, [open, loadPlan])

  const weeklyLoss = useMemo(() => {
    const i = Number(initialKg)
    const t = Number(targetKg)
    if (!i || !t || !startKey || !endKey) return '--'
    return computeWeeklyLossKg(i, t, startKey, endKey).toFixed(2)
  }, [initialKg, targetKg, startKey, endKey])

  const handleDone = useCallback(() => {
    const i = Number(initialKg)
    const t = Number(targetKg)
    if (!i || i < 30 || i > 200) {
      Taro.showToast({ title: '请输入有效初始体重', icon: 'none' })
      return
    }
    if (!t || t < 30 || t > 200) {
      Taro.showToast({ title: '请输入有效目标体重', icon: 'none' })
      return
    }
    if (endKey < startKey) {
      Taro.showToast({ title: '结束日期不能早于开始日期', icon: 'none' })
      return
    }
    saveWeightPlan({
      initialWeightKg: Number(i.toFixed(1)),
      targetWeightKg: Number(t.toFixed(1)),
      startDateKey: startKey,
      endDateKey: endKey,
    })
    Taro.showToast({ title: '计划已更新', icon: 'success' })
    onSaved?.()
    onClose?.()
  }, [initialKg, targetKg, startKey, endKey, onClose, onSaved])

  if (!visible) return null

  return (
    <View
      className={`mps ${animIn ? 'mps--open' : ''}`}
      catchMove
      style={OVERLAY_SHELL_STYLE}
    >
      <View className="mps__mask" onClick={onClose} />
      <View className={`mps__panel ${animIn ? 'mps__panel--open' : ''}`}>
        <View className="mps__head">
          <View className="mps__close pressable" hoverClass="pressable--active" onClick={onClose}>
            <Text className="mps__close-x">×</Text>
          </View>
          <Text className="mps__title">修改你的计划</Text>
        </View>

        <PlanRow
          icon="⚖"
          iconBg="rgba(0,208,108,0.15)"
          label="初始体重"
          value={`${initialKg}公斤`}
          onClick={() => {
            setEditingDate(null)
            setEditingWeight(editingWeight === 'initial' ? null : 'initial')
          }}
          editing={editingWeight === 'initial'}
        >
          <View className="mps-weight-edit">
            <Input
              className="mps-weight-edit__input"
              type="digit"
              value={initialKg}
              focus
              onInput={(e) => setInitialKg(e.detail.value)}
            />
            <Text className="mps-weight-edit__unit">公斤</Text>
          </View>
        </PlanRow>

        <PlanRow
          icon="🕐"
          iconBg="rgba(90,200,250,0.2)"
          label="开始日期"
          value={startKey}
          onClick={() => {
            setEditingWeight(null)
            setEditingDate(editingDate === 'start' ? null : 'start')
          }}
          editing={editingDate === 'start'}
        >
          <PickerView
            className="mps-picker"
            value={startPicker}
            immediateChange
            onChange={(e) => {
              const next = e.detail.value.map(Number)
              setStartPicker(next)
              setStartKey(indicesToDateKey(next, years, months, days))
            }}
            indicatorStyle="height: 44PX;"
          >
            <PickerViewColumn>
              {years.map((y) => (
                <View key={y} style={PICKER_ITEM}>{y}</View>
              ))}
            </PickerViewColumn>
            <PickerViewColumn>
              {months.map((m) => (
                <View key={m} style={PICKER_ITEM}>{m}</View>
              ))}
            </PickerViewColumn>
            <PickerViewColumn>
              {days.map((d) => (
                <View key={d} style={PICKER_ITEM}>{d}</View>
              ))}
            </PickerViewColumn>
          </PickerView>
        </PlanRow>

        <PlanRow
          icon="⚖"
          iconBg="rgba(0,208,108,0.15)"
          label="目标体重"
          value={`${targetKg}公斤`}
          onClick={() => {
            setEditingDate(null)
            setEditingWeight(editingWeight === 'target' ? null : 'target')
          }}
          editing={editingWeight === 'target'}
        >
          <View className="mps-weight-edit">
            <Input
              className="mps-weight-edit__input"
              type="digit"
              value={targetKg}
              focus
              onInput={(e) => setTargetKg(e.detail.value)}
            />
            <Text className="mps-weight-edit__unit">公斤</Text>
          </View>
        </PlanRow>

        <PlanRow
          icon="🕐"
          iconBg="rgba(90,200,250,0.2)"
          label="结束日期"
          value={endKey}
          onClick={() => {
            setEditingWeight(null)
            setEditingDate(editingDate === 'end' ? null : 'end')
          }}
          editing={editingDate === 'end'}
        >
          <PickerView
            className="mps-picker"
            value={endPicker}
            immediateChange
            onChange={(e) => {
              const next = e.detail.value.map(Number)
              setEndPicker(next)
              setEndKey(indicesToDateKey(next, years, months, days))
            }}
            indicatorStyle="height: 44PX;"
          >
            <PickerViewColumn>
              {years.map((y) => (
                <View key={y} style={PICKER_ITEM}>{y}</View>
              ))}
            </PickerViewColumn>
            <PickerViewColumn>
              {months.map((m) => (
                <View key={m} style={PICKER_ITEM}>{m}</View>
              ))}
            </PickerViewColumn>
            <PickerViewColumn>
              {days.map((d) => (
                <View key={d} style={PICKER_ITEM}>{d}</View>
              ))}
            </PickerViewColumn>
          </PickerView>
        </PlanRow>

        <Text className="mps__hint">预计每周体重下降: {weeklyLoss}公斤</Text>

        <View
          className="mps__done pressable"
          hoverClass="pressable--active"
          onClick={handleDone}
        >
          <Text className="mps__done-text">完成</Text>
        </View>
      </View>
    </View>
  )
}
