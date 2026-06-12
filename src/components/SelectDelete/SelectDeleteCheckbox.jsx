import { View, Text } from '@tarojs/components'
import './selectDelete.scss'

export function SelectDeleteCheckbox({ checked = false, onToggle }) {
  return (
    <View
      className={`sd-checkbox pressable ${checked ? 'sd-checkbox--on' : ''}`}
      hoverClass="pressable--active"
      onClick={(e) => {
        e?.stopPropagation?.()
        onToggle?.()
      }}
    >
      {checked ? <Text className="sd-checkbox__tick">✓</Text> : null}
    </View>
  )
}
