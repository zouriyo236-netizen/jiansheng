import { CARDIO_EXERCISES } from './workoutCardioExercises'

/** 系统任务库 — 每类 16 项（≥15） */

function act(id, category, name, muscle, gear, sets, reps, kcal, unit = '次', pose) {
  return { id, category, name, muscle, gear, sets, reps, kcal, unit, pose }
}

const HOME_ACTIONS = [
  act('home_sq', 'home', '自重深蹲', '腿部', '徒手', 4, 15, 80),
  act('home_push', 'home', '俯卧撑', '胸肩', '徒手', 3, 12, 65),
  act('home_plank', 'home', '平板支撑', '核心', '徒手', 3, 45, 45, '秒'),
  act('home_lunge', 'home', '弓步蹲', '腿部', '徒手', 3, 12, 70),
  act('home_jack', 'home', '开合跳', '全身', '徒手', 3, 30, 45),
  act('home_bridge', 'home', '臀桥', '臀腿', '徒手', 3, 15, 40),
  act('home_climb', 'home', '登山跑', '核心', '徒手', 3, 20, 60),
  act('home_crunch', 'home', '卷腹', '腹部', '徒手', 3, 20, 35),
  act('home_burpee', 'home', '简易波比', '全身', '徒手', 3, 10, 85),
  act('home_sq_jump', 'home', '深蹲跳', '腿部', '徒手', 3, 12, 75),
  act('home_side_leg', 'home', '侧卧抬腿', '臀腿', '徒手', 3, 16, 32),
  act('home_wall_sit', 'home', '靠墙静蹲', '腿部', '徒手', 3, 40, 50, '秒'),
  act('home_leg_raise', 'home', '仰卧举腿', '腹部', '徒手', 3, 12, 38),
  act('home_superman', 'home', '超人式', '背部', '徒手', 3, 12, 30),
  act('home_knee_push', 'home', '跪姿俯卧撑', '胸肩', '徒手', 3, 15, 45),
  act('home_high_knee', 'home', '高抬腿', '有氧', '徒手', 3, 40, 55, '秒'),
]

const STRETCH_ACTIONS = [
  act('stretch_neck', 'stretch', '颈肩放松', '颈肩', '徒手', 2, 30, 12, '秒'),
  act('stretch_waist', 'stretch', '站姿转体', '腰腹', '徒手', 2, 16, 18),
  act('stretch_leg', 'stretch', '大腿后侧拉伸', '腿部', '徒手', 2, 25, 14, '秒'),
  act('stretch_calf', 'stretch', '小腿拉伸', '小腿', '徒手', 2, 20, 10, '秒'),
  act('stretch_toe', 'stretch', '坐姿体前屈', '腰背', '徒手', 2, 30, 16, '秒'),
  act('stretch_butterfly', 'stretch', '蝴蝶式拉伸', '髋部', '徒手', 2, 40, 15, '秒'),
  act('stretch_side', 'stretch', '站姿侧弯', '腰腹', '徒手', 2, 12, 14),
  act('stretch_spine', 'stretch', '胸椎旋转', '背部', '徒手', 2, 10, 16),
  act('stretch_hip', 'stretch', '髋屈肌拉伸', '髋部', '徒手', 2, 30, 18, '秒'),
  act('stretch_shoulder', 'stretch', '肩部交叉拉伸', '肩部', '徒手', 2, 25, 12, '秒'),
  act('stretch_tricep', 'stretch', '三头肌拉伸', '手臂', '徒手', 2, 20, 10, '秒'),
  act('stretch_wrist', 'stretch', '手腕屈伸', '手腕', '徒手', 2, 15, 8),
  act('stretch_lunge', 'stretch', '弓步髋拉伸', '髋部', '徒手', 2, 30, 20, '秒'),
  act('stretch_cat', 'stretch', '猫式伸展', '脊柱', '徒手', 2, 10, 14),
  act('stretch_knee', 'stretch', '站姿抱膝', '腿部', '徒手', 2, 12, 12),
  act('stretch_full', 'stretch', '全身舒展', '全身', '徒手', 2, 40, 22, '秒'),
]

const OFFICE_ACTIONS = [
  act('office_neck', 'office', '颈部拉伸', '颈部', '徒手', 2, 30, 15, '秒'),
  act('office_shoulder', 'office', '肩部环绕', '肩部', '徒手', 3, 15, 20),
  act('office_wrist', 'office', '手腕放松', '手腕', '徒手', 2, 20, 12),
  act('office_stand', 'office', '站立提踵', '小腿', '徒手', 3, 20, 25),
  act('office_twist', 'office', '坐姿脊柱扭转', '腰背', '徒手', 2, 10, 16),
  act('office_desk_push', 'office', '桌上俯卧撑', '胸肩', '徒手', 3, 12, 40),
  act('office_chair_sq', 'office', '椅子深蹲', '腿部', '徒手', 3, 15, 45),
  act('office_leg_raise', 'office', '坐姿抬腿', '核心', '徒手', 3, 12, 28),
  act('office_scap', 'office', '肩胛收紧', '背部', '徒手', 3, 15, 18),
  act('office_kick', 'office', '站姿后踢腿', '臀腿', '徒手', 3, 12, 22),
  act('office_circle', 'office', '手臂画圈', '肩部', '徒手', 2, 20, 14),
  act('office_chest', 'office', '胸肌门框拉伸', '胸部', '徒手', 2, 25, 12, '秒'),
  act('office_ankle', 'office', '坐姿踝泵', '小腿', '徒手', 2, 20, 10),
  act('office_wall', 'office', '靠墙站立', '体态', '徒手', 1, 60, 8, '秒'),
  act('office_eye', 'office', '眼球放松操', '眼部', '徒手', 2, 10, 6),
  act('office_breath', 'office', '深呼吸调息', '放松', '徒手', 3, 8, 10),
]

const YOGA_ACTIONS = [
  act('yoga_cat', 'yoga', '猫牛式', '脊柱', '徒手', 3, 10, 30),
  act('yoga_dog', 'yoga', '下犬式', '全身', '徒手', 3, 30, 35, '秒'),
  act('yoga_child', 'yoga', '婴儿式', '放松', '徒手', 2, 40, 18, '秒'),
  act('yoga_tree', 'yoga', '树式平衡', '腿部', '徒手', 2, 30, 22, '秒'),
  act('yoga_warrior1', 'yoga', '战士一式', '腿部', '徒手', 2, 30, 40, '秒'),
  act('yoga_warrior2', 'yoga', '战士二式', '腿部', '徒手', 2, 30, 38, '秒'),
  act('yoga_triangle', 'yoga', '三角式', '腰腹', '徒手', 2, 20, 32, '秒'),
  act('yoga_boat', 'yoga', '船式', '核心', '徒手', 3, 20, 36, '秒'),
  act('yoga_bridge', 'yoga', '桥式', '臀腿', '徒手', 3, 15, 28),
  act('yoga_cobra', 'yoga', '眼镜蛇式', '背部', '徒手', 3, 12, 26),
  act('yoga_pigeon', 'yoga', '鸽子式', '髋部', '徒手', 2, 30, 30, '秒'),
  act('yoga_seat_fold', 'yoga', '坐立前屈', '腰背', '徒手', 2, 30, 24, '秒'),
  act('yoga_plank', 'yoga', '瑜伽平板', '核心', '徒手', 3, 30, 34, '秒'),
  act('yoga_side_plank', 'yoga', '侧板式', '核心', '徒手', 2, 20, 30, '秒'),
  act('yoga_happy', 'yoga', '快乐婴儿式', '髋部', '徒手', 2, 30, 20, '秒'),
  act('yoga_corpse', 'yoga', '摊尸式放松', '放松', '徒手', 1, 120, 15, '秒'),
]

const GEAR_ACTIONS = [
  act('gear_dumbbell', 'gear', '哑铃弯举', '手臂', '哑铃', 3, 12, 55),
  act('gear_band', 'gear', '弹力带划船', '背部', '弹力带', 4, 15, 60),
  act('gear_kettle', 'gear', '壶铃摇摆', '全身', '壶铃', 3, 15, 90),
  act('gear_jump', 'gear', '跳绳', '有氧', '跳绳', 3, 100, 120, '次'),
  act('gear_db_press', 'gear', '哑铃推举', '肩部', '哑铃', 3, 12, 58),
  act('gear_db_sq', 'gear', '哑铃深蹲', '腿部', '哑铃', 4, 12, 82),
  act('gear_band_sq', 'gear', '弹力带深蹲', '腿部', '弹力带', 4, 15, 70),
  act('gear_lat_raise', 'gear', '哑铃侧平举', '肩部', '哑铃', 3, 12, 48),
  act('gear_band_press', 'gear', '弹力带胸推', '胸部', '弹力带', 3, 15, 52),
  act('gear_kb_sq', 'gear', '壶铃深蹲', '腿部', '壶铃', 3, 12, 88),
  act('gear_jump_dbl', 'gear', '双摇跳绳', '有氧', '跳绳', 3, 60, 130, '次'),
  act('gear_db_row', 'gear', '哑铃俯身划船', '背部', '哑铃', 3, 12, 62),
  act('gear_band_bridge', 'gear', '弹力带臀桥', '臀腿', '弹力带', 3, 15, 44),
  act('gear_db_lunge', 'gear', '哑铃弓步', '腿部', '哑铃', 3, 10, 76),
  act('gear_grip', 'gear', '握力器练习', '前臂', '握力器', 3, 20, 28),
  act('gear_foam', 'gear', '泡沫轴放松', '放松', '泡沫轴', 2, 60, 20, '秒'),
]

export const LIBRARY_ACTIONS = [
  ...CARDIO_EXERCISES,
  ...HOME_ACTIONS,
  ...STRETCH_ACTIONS,
  ...OFFICE_ACTIONS,
  ...YOGA_ACTIONS,
  ...GEAR_ACTIONS,
]

export const LIBRARY_ACTIONS_BY_CATEGORY = {
  cardio: CARDIO_EXERCISES,
  home: HOME_ACTIONS,
  stretch: STRETCH_ACTIONS,
  office: OFFICE_ACTIONS,
  yoga: YOGA_ACTIONS,
  gear: GEAR_ACTIONS,
}
