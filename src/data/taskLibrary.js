/** 任务大厅 · 五大马卡龙难度区 Mock 数据（每区 ≥8 项） */

export const TASK_TABS = [
  { key: 'recommend', label: '✨ 推荐区', accent: '#AF52DE', soft: 'rgba(175, 82, 222, 0.14)' },
  { key: 'superEasy', label: '🟢 超级容易区', accent: '#34C759', soft: 'rgba(52, 199, 89, 0.14)' },
  { key: 'easy', label: '🟡 容易区', accent: '#FFCC00', soft: 'rgba(255, 204, 0, 0.18)' },
  { key: 'pressure', label: '🟠 有点压力区', accent: '#FF9500', soft: 'rgba(255, 149, 0, 0.16)' },
  { key: 'devil', label: '🔴 魔鬼难度区', accent: '#FF3B30', soft: 'rgba(255, 59, 48, 0.14)' },
]

export const TASK_LIBRARY = {
  recommend: [
    { id: 'r1', emoji: '🌟', title: '晨起唤醒拉伸 5 分钟', sub: '元气开局 · 约 18 kcal', kcal: 18 },
    { id: 'r2', emoji: '🚶', title: '饭后散步 2000 步', sub: '消化友好 · 约 45 kcal', kcal: 45 },
    { id: 'r3', emoji: '🧘', title: '工位肩颈放松 3 分钟', sub: '久坐救星 · 约 12 kcal', kcal: 12 },
    { id: 'r4', emoji: '💧', title: '喝水间隙深蹲 15 个', sub: '微汗即可 · 约 22 kcal', kcal: 22 },
    { id: 'r5', emoji: '🎵', title: '跟跳治愈操 8 分钟', sub: '节奏轻快 · 约 48 kcal', kcal: 48 },
    { id: 'r6', emoji: '🪢', title: '跳绳间歇 6 分钟', sub: '心肺唤醒 · 约 62 kcal', kcal: 62 },
    { id: 'r7', emoji: '🌿', title: '阳台深呼吸 2 分钟', sub: '几乎零压力 · 约 5 kcal', kcal: 5 },
    { id: 'r8', emoji: '🦆', title: '鸭子步绕圈 3 分钟', sub: '趣味打卡 · 约 28 kcal', kcal: 28 },
  ],
  superEasy: [
    { id: 'se1', emoji: '🐣', title: '原地踏步 3 分钟', sub: '超级轻松 · 约 15 kcal', kcal: 15 },
    { id: 'se2', emoji: '🌸', title: '手臂画圈 2 分钟', sub: '关节友好 · 约 8 kcal', kcal: 8 },
    { id: 'se3', emoji: '😊', title: '微笑耸肩 20 次', sub: '肩颈舒缓 · 约 6 kcal', kcal: 6 },
    { id: 'se4', emoji: '🧸', title: '靠墙静蹲 1 分钟', sub: '新手友好 · 约 10 kcal', kcal: 10 },
    { id: 'se5', emoji: '🍃', title: '单脚站立平衡 90 秒', sub: '核心微练 · 约 9 kcal', kcal: 9 },
    { id: 'se6', emoji: '☁️', title: '腹式呼吸 4 分钟', sub: '放松身心 · 约 7 kcal', kcal: 7 },
    { id: 'se7', emoji: '🎀', title: '脚踝绕环 30 次', sub: '零门槛 · 约 5 kcal', kcal: 5 },
    { id: 'se8', emoji: '🫧', title: '轻柔摆胯 2 分钟', sub: '像跳舞一样 · 约 14 kcal', kcal: 14 },
  ],
  easy: [
    { id: 'ea1', emoji: '🚶‍♀️', title: '快走 15 分钟', sub: '轻松出汗 · 约 72 kcal', kcal: 72 },
    { id: 'ea2', emoji: '🚴', title: '慢速骑行 12 分钟', sub: '膝盖友好 · 约 65 kcal', kcal: 65 },
    { id: 'ea3', emoji: '🤸', title: '开合跳 40 个', sub: '节奏可控 · 约 38 kcal', kcal: 38 },
    { id: 'ea4', emoji: '🏃', title: '慢跑 1 公里', sub: '循序渐进 · 约 85 kcal', kcal: 85 },
    { id: 'ea5', emoji: '🧘‍♀️', title: '瑜伽流 10 分钟', sub: '柔韧拉伸 · 约 42 kcal', kcal: 42 },
    { id: 'ea6', emoji: '🎧', title: '跟练燃脂操 12 分钟', sub: '视频友好 · 约 78 kcal', kcal: 78 },
    { id: 'ea7', emoji: '⚽', title: '原地高抬腿 60 秒', sub: '有点喘但可坚持 · 约 35 kcal', kcal: 35 },
    { id: 'ea8', emoji: '🌻', title: '楼梯慢爬 5 层', sub: '日常场景 · 约 55 kcal', kcal: 55 },
  ],
  pressure: [
    { id: 'pr1', emoji: '🏃‍♂️', title: '间歇跑 20 分钟', sub: '有点压力 · 约 145 kcal', kcal: 145 },
    { id: 'pr2', emoji: '🪢', title: '跳绳 15 分钟', sub: '心肺挑战 · 约 165 kcal', kcal: 165 },
    { id: 'pr3', emoji: '🏋️', title: '深蹲 50 个', sub: '腿部酸胀 · 约 58 kcal', kcal: 58 },
    { id: 'pr4', emoji: '💪', title: '俯卧撑 30 个', sub: '上肢发力 · 约 52 kcal', kcal: 52 },
    { id: 'pr5', emoji: '🔥', title: '波比跳 20 个', sub: '全身燃脂 · 约 72 kcal', kcal: 72 },
    { id: 'pr6', emoji: '🎯', title: '壶铃摇摆 12 分钟', sub: '力量耐力 · 约 98 kcal', kcal: 98 },
    { id: 'pr7', emoji: '⛰️', title: '登山跑 3 组×45 秒', sub: '核心轰炸 · 约 88 kcal', kcal: 88 },
    { id: 'pr8', emoji: '🥊', title: '空击组合 10 分钟', sub: '释放压力 · 约 95 kcal', kcal: 95 },
  ],
  devil: [
    { id: 'dv1', emoji: '😈', title: 'HIIT 地狱 25 分钟', sub: '魔鬼级 · 约 280 kcal', kcal: 280 },
    { id: 'dv2', emoji: '🔥', title: '波比跳 50 个', sub: '腿会抖 · 约 175 kcal', kcal: 175 },
    { id: 'dv3', emoji: '⚡', title: '冲刺跑 8×100 米', sub: '肺在燃烧 · 约 220 kcal', kcal: 220 },
    { id: 'dv4', emoji: '🏋️‍♀️', title: '深蹲跳 40 个', sub: '膝盖请热身 · 约 92 kcal', kcal: 92 },
    { id: 'dv5', emoji: '💀', title: 'Burpee+俯卧撑 30 组', sub: '不建议天天做 · 约 198 kcal', kcal: 198 },
    { id: 'dv6', emoji: '🦍', title: '熊爬+螃蟹走 15 分钟', sub: '全身协调地狱 · 约 135 kcal', kcal: 135 },
    { id: 'dv7', emoji: '🎖️', title: '战绳爆发 12 分钟', sub: '手臂炸裂 · 约 158 kcal', kcal: 158 },
    { id: 'dv8', emoji: '👹', title: 'Tabata 全身 20 分钟', sub: '4分钟×5轮 · 约 245 kcal', kcal: 245 },
  ],
}
