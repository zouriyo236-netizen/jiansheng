import { View } from '@tarojs/components'
import { resolveExercisePose } from './workoutPoseMap'
import './workoutTaskIcon.scss'

function iconKindFromPose(pose, action) {
  if (!pose) return 'fitness'
  if (pose.startsWith('swim')) return 'swim'
  if (pose === 'run' || pose === 'run_sprint') return 'run'
  if (pose === 'walk' || pose === 'stairs' || pose === 'hike') return 'walk'
  if (pose === 'cycle') return 'cycle'
  if (pose === 'jump_rope') return 'rope'
  if (action?.stroke) return 'swim'
  if (action?.runType) return 'run'
  return 'fitness'
}

export function WorkoutTaskIcon({ action, className = '' }) {
  const pose = resolveExercisePose(action)
  const kind = iconKindFromPose(pose, action)

  return (
    <View className={`wk-task-icon wk-task-icon--${kind} ${className}`}>
      {kind === 'swim' && (
        <>
          <View className="wk-task-icon__wave wk-task-icon__wave--1" />
          <View className="wk-task-icon__wave wk-task-icon__wave--2" />
          <View className="wk-task-icon__swimmer" />
        </>
      )}
      {kind === 'run' && (
        <>
          <View className="wk-task-icon__runner-head" />
          <View className="wk-task-icon__runner-body" />
          <View className="wk-task-icon__runner-leg wk-task-icon__runner-leg--f" />
          <View className="wk-task-icon__runner-leg wk-task-icon__runner-leg--b" />
        </>
      )}
      {kind === 'walk' && (
        <>
          <View className="wk-task-icon__walker-head" />
          <View className="wk-task-icon__walker-body" />
          <View className="wk-task-icon__walker-leg wk-task-icon__walker-leg--l" />
          <View className="wk-task-icon__walker-leg wk-task-icon__walker-leg--r" />
        </>
      )}
      {kind === 'cycle' && (
        <>
          <View className="wk-task-icon__wheel wk-task-icon__wheel--f" />
          <View className="wk-task-icon__wheel wk-task-icon__wheel--b" />
          <View className="wk-task-icon__bike-frame" />
        </>
      )}
      {kind === 'rope' && (
        <>
          <View className="wk-task-icon__rope-arc" />
          <View className="wk-task-icon__rope-handle wk-task-icon__rope-handle--l" />
          <View className="wk-task-icon__rope-handle wk-task-icon__rope-handle--r" />
        </>
      )}
      {kind === 'fitness' && (
        <>
          <View className="wk-task-icon__dumb wk-task-icon__dumb--l" />
          <View className="wk-task-icon__dumb wk-task-icon__dumb--r" />
          <View className="wk-task-icon__dumb-bar" />
        </>
      )}
    </View>
  )
}
