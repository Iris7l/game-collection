import type { DifficultyConfig, DifficultyId, ItemDefinition, ItemId } from '../types';

export const DIFFICULTIES: Record<DifficultyId, DifficultyConfig> = {
  calm: {
    id: 'calm',
    name: '微风',
    subtitle: '微风',
    scoutSeconds: 10,
    scavengeSeconds: 60,
    hungerDecayRate: 0.75,
    thirstDecayRate: 0.75,
    damageMultiplier: 0.75,
    negativeEventMultiplier: 0.85,
    nightAutoHeal: 5
  },
  black_tide: {
    id: 'black_tide',
    name: '黑潮',
    subtitle: '黑潮',
    scoutSeconds: 6,
    scavengeSeconds: 60,
    hungerDecayRate: 1.0,
    thirstDecayRate: 1.0,
    damageMultiplier: 1.08,
    negativeEventMultiplier: 1.05,
    nightAutoHeal: 2
  },
  drowning: {
    id: 'drowning',
    name: '溺渊',
    subtitle: '溺渊',
    scoutSeconds: 2,
    scavengeSeconds: 60,
    hungerDecayRate: 1.28,
    thirstDecayRate: 1.28,
    damageMultiplier: 1.38,
    negativeEventMultiplier: 1.35,
    nightAutoHeal: 0
  }
};

export const ITEMS: Record<ItemId, ItemDefinition> = {
  canned_food: {
    id: 'canned_food',
    name: '沙丁鱼罐头',
    shortName: '鱼罐头',
    category: 'consumable',
    slots: 1,
    sprite: './assets/item_canned_food.png',
    shortHint: '充饥补体力',
    spawnRoomHint: '货架'
  },
  fresh_water: {
    id: 'fresh_water',
    name: '淡水玻璃瓶',
    shortName: '淡水',
    category: 'consumable',
    slots: 1,
    sprite: './assets/item_fresh_water.png',
    shortHint: '解渴稳神智',
    spawnRoomHint: '木桶旁'
  },
  raw_fish: {
    id: 'raw_fish',
    name: '生海鱼',
    shortName: '生鱼',
    category: 'consumable',
    slots: 1,
    sprite: './assets/item_canned_food.png',
    shortHint: '可生吃、烤熟或喂给黑海里的东西'
  },
  cooked_fish: {
    id: 'cooked_fish',
    name: '炭烤海鱼',
    shortName: '烤鱼',
    category: 'consumable',
    slots: 1,
    sprite: './assets/item_canned_food.png',
    shortHint: '暖胃充饥并回理智'
  },
  bait: {
    id: 'bait',
    name: '腥鱼饵',
    shortName: '鱼饵',
    category: 'consumable',
    slots: 1,
    sprite: './assets/item_canned_food.png',
    shortHint: '挂钩垂钓更易中大鱼'
  },
  medkit: {
    id: 'medkit',
    name: '船用急救箱',
    shortName: '急救箱',
    category: 'medical',
    slots: 1,
    sprite: './assets/item_medkit.png',
    shortHint: '大幅回血并治病',
    spawnRoomHint: '医务角'
  },
  bandage: {
    id: 'bandage',
    name: '绷带',
    shortName: '绷带',
    category: 'medical',
    slots: 1,
    sprite: './assets/item_medkit.png',
    shortHint: '简单止血包扎'
  },
  sedative: {
    id: 'sedative',
    name: '镇静剂',
    shortName: '镇静剂',
    category: 'medical',
    slots: 1,
    sprite: './assets/item_medkit.png',
    shortHint: '压制幻觉与耳鸣'
  },
  flashlight: {
    id: 'flashlight',
    name: '防爆手电',
    shortName: '手电筒',
    category: 'tool',
    slots: 1,
    sprite: './assets/item_flashlight.png',
    hasDurability: true,
    shortHint: '黑夜照怪、识破伪人',
    spawnRoomHint: '驾驶台'
  },
  anchor: {
    id: 'anchor',
    name: '重铁锚',
    shortName: '铁锚',
    category: 'tool',
    slots: 1,
    sprite: './assets/item_anchor.png',
    hasDurability: true,
    shortHint: '稳船抗浪、抵挡巨兽',
    spawnRoomHint: '舱尾'
  },
  harpoon_gun: {
    id: 'harpoon_gun',
    name: '鱼叉枪',
    shortName: '鱼叉枪',
    category: 'tool',
    slots: 1,
    sprite: './assets/item_harpoon_gun.png',
    hasDurability: true,
    shortHint: '击退真实海怪（莫射幻觉）',
    spawnRoomHint: '货舱'
  },
  radio: {
    id: 'radio',
    name: '短波电台',
    shortName: '电台',
    category: 'tool',
    slots: 1,
    sprite: './assets/item_radio.png',
    hasDurability: true,
    shortHint: '发求救波与听异常频段',
    spawnRoomHint: '驾驶台'
  },
  compass: {
    id: 'compass',
    name: '铜罗盘',
    shortName: '罗盘',
    category: 'tool',
    slots: 1,
    sprite: './assets/item_compass.png',
    hasDurability: true,
    shortHint: '辨向、遇鬼会狂转',
    spawnRoomHint: '驾驶台'
  },
  fishing_net: {
    id: 'fishing_net',
    name: '抄网',
    shortName: '抄网',
    category: 'tool',
    slots: 1,
    sprite: './assets/item_net_tarp.png',
    hasDurability: true,
    shortHint: '捞鱼群与海面异物',
    spawnRoomHint: '货架'
  },
  tarp: {
    id: 'tarp',
    name: '黑伞油布',
    shortName: '黑伞棚',
    category: 'tool',
    slots: 1,
    sprite: './assets/item_net_tarp.png',
    hasDurability: true,
    shortHint: '挡暴风雨与笑脸月亮',
    spawnRoomHint: '水手区'
  },
  flare_gun: {
    id: 'flare_gun',
    name: '信号枪',
    shortName: '信号枪',
    category: 'tool',
    slots: 1,
    sprite: './assets/item_flare_gun.png',
    hasDurability: true,
    shortHint: '向过路船只发红光',
    spawnRoomHint: '驾驶台'
  },
  scuba: {
    id: 'scuba',
    name: '潜水装备',
    shortName: '潜水镜',
    category: 'tool',
    slots: 1,
    sprite: './assets/item_scuba.png',
    hasDurability: true,
    shortHint: '白天潜入船底搜刮宝物',
    spawnRoomHint: '甲板地板'
  },
  message_bottle: {
    id: 'message_bottle',
    name: '空漂流瓶',
    shortName: '漂流瓶',
    category: 'material',
    slots: 1,
    sprite: './assets/item_bottle.png',
    shortHint: '写信投海，吸引过路船',
    spawnRoomHint: '木桶旁'
  },
  battery: {
    id: 'battery',
    name: '干电池',
    shortName: '电池',
    category: 'material',
    slots: 1,
    sprite: './assets/item_flashlight.png',
    shortHint: '给手电与电台充电'
  },
  flare_ammo: {
    id: 'flare_ammo',
    name: '信号弹',
    shortName: '信号弹',
    category: 'material',
    slots: 1,
    sprite: './assets/item_flare_gun.png',
    shortHint: '发射求救红光'
  },
  scrap: {
    id: 'scrap',
    name: '废铁零件',
    shortName: '废铁',
    category: 'material',
    slots: 1,
    sprite: './assets/item_blackbox_tape.png',
    shortHint: '修船、烤鱼或改马达'
  },
  duct_tape: {
    id: 'duct_tape',
    name: '防水胶带',
    shortName: '胶带',
    category: 'material',
    slots: 1,
    sprite: './assets/item_blackbox_tape.png',
    shortHint: '快速修好破损工具'
  },
  blackbox: {
    id: 'blackbox',
    name: '加密黑匣子',
    shortName: '黑匣子',
    category: 'key',
    slots: 1,
    sprite: './assets/item_blackbox_tape.png',
    shortHint: '沉钟号的秘密，公司急着收回',
    spawnRoomHint: '驾驶台'
  },
  sonar_core: {
    id: 'sonar_core',
    name: '青铜声呐核',
    shortName: '声呐核',
    category: 'key',
    slots: 1,
    sprite: './assets/item_sonar_core.png',
    shortHint: '温热跳动的海底异物'
  },
  sea_chart: {
    id: 'sea_chart',
    name: '暗流海图',
    shortName: '海图',
    category: 'key',
    slots: 1,
    sprite: './assets/item_compass.png',
    shortHint: '标着雾墙出口与灯塔方向'
  },
  log_page_1: {
    id: 'log_page_1',
    name: '达米安残页 I',
    shortName: '残页 I',
    category: 'key',
    slots: 1,
    sprite: './assets/item_bottle.png',
    shortHint: '“契约到期若我变样，请凿沉我。”'
  },
  log_page_2: {
    id: 'log_page_2',
    name: '达米安残页 II',
    shortName: '残页 II',
    category: 'key',
    slots: 1,
    sprite: './assets/item_bottle.png',
    shortHint: '“每次出航都在填海底的赤字。”'
  },
  log_page_3: {
    id: 'log_page_3',
    name: '达米安残页 III',
    shortName: '残页 III',
    category: 'key',
    slots: 1,
    sprite: './assets/item_bottle.png',
    shortHint: '“将声呐核接入电台发反相波！”'
  }
};
