/** 有氧类运动 — 多泳姿 / 多时长 / 多强度 */

function cardio(id, name, meta, minutes, kcal, pose, tags = []) {
  return {
    id,
    category: 'cardio',
    name,
    muscle: meta.muscle || '全身',
    gear: meta.gear || '有氧',
    stroke: meta.stroke,
    runType: meta.runType,
    minutes,
    kcal,
    pose,
    tags,
  }
}

export const SWIM_EXERCISES = [
  cardio('swim_free_30', '自由泳 · 30分钟', { stroke: '自由泳', gear: '游泳' }, 30, 200, 'swim_freestyle', ['swim']),
  cardio('swim_free_60', '自由泳 · 60分钟', { stroke: '自由泳', gear: '游泳' }, 60, 380, 'swim_freestyle', ['swim']),
  cardio('swim_free_120', '自由泳 · 120分钟', { stroke: '自由泳', gear: '游泳' }, 120, 720, 'swim_freestyle', ['swim']),
  cardio('swim_breast_30', '蛙泳 · 30分钟', { stroke: '蛙泳', gear: '游泳' }, 30, 180, 'swim_breaststroke', ['swim']),
  cardio('swim_breast_60', '蛙泳 · 60分钟', { stroke: '蛙泳', gear: '游泳' }, 60, 340, 'swim_breaststroke', ['swim']),
  cardio('swim_back_30', '仰泳 · 30分钟', { stroke: '仰泳', gear: '游泳' }, 30, 170, 'swim_backstroke', ['swim']),
  cardio('swim_back_60', '仰泳 · 60分钟', { stroke: '仰泳', gear: '游泳' }, 60, 320, 'swim_backstroke', ['swim']),
  cardio('swim_fly_30', '蝶泳 · 30分钟', { stroke: '蝶泳', gear: '游泳' }, 30, 220, 'swim_butterfly', ['swim']),
  cardio('swim_medley_45', '混合泳 · 45分钟', { stroke: '混合泳', gear: '游泳' }, 45, 280, 'swim_medley', ['swim']),
]

export const RUN_EXERCISES = [
  cardio('run_jog_30', '慢跑 · 30分钟', { runType: '慢跑', gear: '户外' }, 30, 150, 'run', ['run']),
  cardio('run_jog_60', '慢跑 · 60分钟', { runType: '慢跑', gear: '户外' }, 60, 290, 'run', ['run']),
  cardio('run_std_30', '跑步 · 30分钟', { runType: '跑步', gear: '户外' }, 30, 180, 'run', ['run']),
  cardio('run_std_60', '跑步 · 60分钟', { runType: '跑步', gear: '户外' }, 60, 350, 'run', ['run']),
  cardio('run_std_120', '跑步 · 120分钟', { runType: '长跑', gear: '户外' }, 120, 680, 'run', ['run']),
  cardio('run_interval_20', '间歇跑 · 20分钟', { runType: '间歇跑', gear: '户外' }, 20, 160, 'run_sprint', ['run']),
]

export const OTHER_CARDIO_EXERCISES = [
  cardio('cardio_rope_15', '跳绳 · 15分钟', { gear: '跳绳' }, 15, 120, 'jump_rope', ['cardio']),
  cardio('cardio_rope_30', '跳绳 · 30分钟', { gear: '跳绳' }, 30, 220, 'jump_rope', ['cardio']),
  cardio('cardio_cycle_30', '骑行 · 30分钟', { gear: '骑行' }, 30, 160, 'cycle', ['cardio']),
  cardio('cardio_cycle_60', '骑行 · 60分钟', { gear: '骑行' }, 60, 310, 'cycle', ['cardio']),
  cardio('cardio_walk_30', '快走 · 30分钟', { gear: '户外' }, 30, 100, 'walk', ['cardio']),
  cardio('cardio_walk_60', '快走 · 60分钟', { gear: '户外' }, 60, 190, 'walk', ['cardio']),
  cardio('cardio_stairs_20', '爬楼梯 · 20分钟', { gear: '楼梯' }, 20, 120, 'stairs', ['cardio']),
  cardio('cardio_badminton_30', '羽毛球 · 30分钟', { gear: '球类' }, 30, 140, 'sport', ['cardio']),
  cardio('cardio_hike_60', '登山徒步 · 60分钟', { gear: '户外' }, 60, 280, 'walk', ['cardio']),
  cardio('cardio_aerobic_25', '有氧操 · 25分钟', { gear: '徒手' }, 25, 110, 'jack', ['cardio']),
]

export const CARDIO_EXERCISES = [
  ...SWIM_EXERCISES,
  ...RUN_EXERCISES,
  ...OTHER_CARDIO_EXERCISES,
]
