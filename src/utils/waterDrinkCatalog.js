/** 喝水模块 — 9 大品类饮品目录 Mock 数据 */

export const WATER_CATEGORIES = [
  '常见',
  '自定义',
  '收藏',
  '茶饮',
  '咖啡',
  '乳制饮品',
  '果汁',
  '碳酸饮料',
  '功能饮料',
  '酒',
]

/** 饮品选择页侧栏（不含自定义、收藏） */
export const DRINK_PICKER_CATEGORIES = WATER_CATEGORIES.filter(
  (cat) => cat !== '自定义' && cat !== '收藏'
)

const HYDRATION_EXACT = {
  水: 100,
  美式咖啡: 98,
  冰美式: 98,
  拿铁: 88,
  生椰拿铁: 88,
  燕麦拿铁: 88,
  全脂牛奶: 88,
  脱脂牛奶: 88,
  低脂牛奶: 88,
  燕麦奶: 88,
  无糖豆浆: 92,
  可乐: 90,
  零度可乐: 90,
  红茶: 90,
  绿茶: 90,
  乌龙茶: 90,
  无糖乌龙茶: 90,
  苏打水: 100,
  苏打气泡水: 100,
  椰子水: 95,
  柠檬水: 92,
  橙汁: 85,
  大麦茶: 90,
  冷萃咖啡: 96,
  奶茶: 82,
  茶: 90,
  牛奶: 88,
}

const HYDRATION_RULES = [
  { test: /^(纯净水|矿泉水|气泡水|电解质水|补水)/, ml: 100 },
  { test: /美式|浓缩|冷萃|冰美式|挂耳|冰滴/, ml: 98 },
  { test: /拿铁|卡布|摩卡|澳白|玛奇朵|生椰/, ml: 88 },
  { test: /咖啡/, ml: 92 },
  { test: /牛奶|牛乳|燕麦奶|椰乳|旺仔|舒化|酸奶|乳制/, ml: 88 },
  { test: /豆浆/, ml: 92 },
  { test: /茶|乌龙|龙井|普洱|铁观音|茉莉|菊花|大红袍|四季春|金骏眉|碧螺春|大麦/, ml: 90 },
  { test: /可乐|雪碧|芬达|碳酸|汽水/, ml: 90 },
  { test: /椰子水/, ml: 95 },
  { test: /汁|果蔬/, ml: 85 },
  { test: /奶茶|奶昔/, ml: 82 },
  { test: /酒|啤酒|红酒|威士忌|香槟|梅酒|清酒/, ml: 70 },
  { test: /电解质|功能|能量饮|维生素/, ml: 94 },
  { test: /水/, ml: 100 },
]

/** 每喝 100ml 饮品，约等于补水量（毫升） */
export function getDrinkHydrationMl(name = '') {
  const key = String(name).trim()
  if (HYDRATION_EXACT[key] != null) return HYDRATION_EXACT[key]
  for (const rule of HYDRATION_RULES) {
    if (rule.test.test(key)) return rule.ml
  }
  return 90
}

export function formatDrinkHydrationLabel(name = '') {
  return `${getDrinkHydrationMl(name)}毫升/100毫升`
}

function item(name) {
  return { name, sub: formatDrinkHydrationLabel(name) }
}

export const WATER_DRINK_CATALOG = {
  常见: [
    item('水'),
    item('美式咖啡'),
    item('拿铁'),
    item('全脂牛奶'),
    item('无糖豆浆'),
    item('可乐'),
    item('红茶'),
    item('绿茶'),
    item('乌龙茶'),
    item('苏打水'),
    item('椰子水'),
    item('柠檬水'),
    item('橙汁'),
    item('大麦茶'),
    item('冰美式'),
  ],
  自定义: [
    item('自制低脂奶茶'),
    item('每日续命水'),
    item('元气乳清'),
    item('柠檬红茶'),
    item('暴打柠檬鸭屎香'),
    item('生椰拿铁'),
    item('燕麦拿铁'),
    item('美式浓缩'),
    item('蜂蜜水'),
    item('电解质补给'),
  ],
  收藏: [
    item('冰美式'),
    item('生椰拿铁'),
    item('无糖乌龙茶'),
    item('椰子水'),
    item('苏打气泡水'),
    item('燕麦奶'),
    item('冷萃咖啡'),
    item('大麦茶'),
    item('电解质水'),
    item('低糖柠檬茶'),
  ],
  茶饮: [
    item('普洱茶'),
    item('龙井'),
    item('铁观音'),
    item('茉莉花茶'),
    item('菊花茶'),
    item('大红袍'),
    item('白茶'),
    item('四季春'),
    item('金骏眉'),
    item('碧螺春'),
  ],
  咖啡: [
    item('浓缩咖啡 Espresso'),
    item('卡布奇诺'),
    item('摩卡'),
    item('焦糖玛奇朵'),
    item('澳白 Flat White'),
    item('冷萃咖啡'),
    item('美式咖啡'),
    item('挂耳咖啡'),
    item('冰滴咖啡'),
    item('白咖啡'),
  ],
  乳制饮品: [
    item('脱脂牛奶'),
    item('低脂牛奶'),
    item('舒化奶'),
    item('酸奶饮品'),
    item('植物奶'),
    item('燕麦奶'),
    item('厚椰乳'),
    item('水牛奶'),
    item('旺仔牛奶'),
    item('调味乳'),
  ],
  果汁: [
    item('鲜榨橙汁'),
    item('苹果汁'),
    item('葡萄汁'),
    item('西瓜汁'),
    item('芒果汁'),
    item('混合果蔬汁'),
    item('NFC 橙汁'),
    item('胡萝卜汁'),
    item('石榴汁'),
    item('凤梨汁'),
  ],
  碳酸饮料: [
    item('可乐'),
    item('零度可乐'),
    item('雪碧'),
    item('芬达'),
    item('苏打水'),
    item('气泡水'),
    item('干姜汽水'),
    item('柠檬汽水'),
    item('盐汽水'),
    item('无糖气泡饮'),
  ],
  功能饮料: [
    item('电解质饮料'),
    item('运动能量饮'),
    item('维生素饮料'),
    item('牛磺酸功能饮'),
    item('低糖能量饮'),
    item('补水型功能饮'),
    item('咖啡因饮料'),
    item('BCAA 补给'),
    item('代餐奶昔'),
    item('蛋白饮料'),
  ],
  酒: [
    item('啤酒'),
    item('低醇啤酒'),
    item('红酒'),
    item('白葡萄酒'),
    item('清酒'),
    item('梅酒'),
    item('鸡尾酒'),
    item('威士忌'),
    item('香槟'),
    item('无醇啤酒'),
  ],
}

export function getDrinksByCategory(category) {
  return WATER_DRINK_CATALOG[category] || WATER_DRINK_CATALOG['常见']
}

export const QUICK_DRINKS = [
  { name: '水', gradient: 'water', defaultMl: 200 },
  { name: '美式咖啡', gradient: 'coffee', defaultMl: 200 },
  { name: '茶', gradient: 'tea', defaultMl: 200 },
  { name: '奶茶', gradient: 'milktea', defaultMl: 300 },
  { name: '牛奶', gradient: 'milk', defaultMl: 250 },
  { name: '拿铁', gradient: 'coffee', defaultMl: 250 },
]

/** 根据饮品名称推断软陶图标 variant */
export function resolveDrinkVariant(name = '') {
  const n = String(name).toLowerCase()
  if (/水|苏打|气泡|电解/.test(name) && !/奶茶|热水/.test(name)) return 'water'
  if (/茶|乌龙|龙井|普洱|铁观音|茉莉花|菊花|大红袍|四季春|金骏眉|碧螺春/.test(name)) return 'tea'
  if (/咖啡|拿铁|美式|摩卡|浓缩|冷萃|挂耳|澳白|卡布/.test(name)) return 'coffee'
  if (/奶|乳|豆浆|椰乳|燕麦奶|旺仔/.test(name)) return 'milk'
  if (/汁|橙|苹果|葡萄|芒果|凤梨|胡萝卜|石榴|果蔬/.test(name)) return 'juice'
  if (/奶茶|奶昔/.test(name)) return 'milktea'
  if (/可乐|雪碧|芬达|碳酸/.test(name)) return 'soda'
  if (n.includes('酒') || /啤酒|红酒|威士忌/.test(name)) return 'default'
  return 'water'
}
