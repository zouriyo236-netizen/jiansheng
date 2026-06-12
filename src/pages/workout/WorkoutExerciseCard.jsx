import { View, Text } from '@tarojs/components'
import { formatWorkoutCardMeta } from './workoutData'
import { WorkoutTaskIcon } from './WorkoutTaskIcon'
import './workoutTaskIcon.scss'

export function WorkoutExerciseCard({ action, onClick, className = '' }) {
  return (
    <View
      className={`wk-exercise-card pressable ${className}`}
      hoverClass="pressable--active"
      onClick={() => onClick?.(action)}
    >
      <View className="wk-exercise-card__thumb">
        <WorkoutTaskIcon action={action} />
      </View>
      <View className="wk-exercise-card__body">
        <Text className="wk-exercise-card__name">{action.name}</Text>
        <Text className="wk-exercise-card__meta">{formatWorkoutCardMeta(action)}</Text>
      </View>
    </View>
  )
}
