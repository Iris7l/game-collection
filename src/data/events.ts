import type { GameEvent } from '../types';

// ============================================================================
// 45 High-Randomness, Short & Punchy Day/Night Events (PS1 Horror + 60s Survival)
// - 15 Daytime Random Sea & Companion Events
// - 30 Nighttime Horror, Anomaly, Visitor & Ending Climax Events
// Every prompt is 1-2 crisp sentences so players play, not read walls of text.
// ============================================================================

export const GAME_EVENTS: GameEvent[] = [
  // ==========================================================================
  // DAYTIME RANDOM EVENTS (15)
  // ==========================================================================
  {
    id: 'day_cat_drift',
    title: '纸箱里的湿猫',
    phase: 'day',
    nature: 'neutral',
    visual: 'none',
    weight: 22,
    cooldownDays: 99,
    maxOccurrences: 1,
    conditions: { minDay: 2, hasCat: false },
    description: '雾里漂来一只快散架的木箱，湿漉漉的三花船猫“雾爪”正死死抓着箱沿冲你发抖。',
    choices: [
      {
        id: 'save_cat_fish',
        label: '扔生鱼拉它上船',
        requiredItem: 'raw_fish',
        outcomes: [
          { weight: 100, text: '雾爪扑上船舷抖落海水，亲昵地蹭了蹭你的裤脚。有它在，夜里稳当多了。', effects: { removeItems: { raw_fish: 1 }, addCat: true, playerSanity: 14 }, sfx: 'heal' }
        ]
      },
      {
        id: 'save_cat_can',
        label: '开鱼罐头救它',
        requiredItem: 'canned_food',
        outcomes: [
          { weight: 100, text: '雾爪闻着腥味一跃跳进救生艇，叼走鱼肉后安稳蜷在船头。', effects: { removeItems: { canned_food: 1 }, addCat: true, playerSanity: 12 }, sfx: 'heal' }
        ]
      },
      {
        id: 'save_cat_net',
        label: '用抄网捞起',
        requiredItem: 'fishing_net',
        requiresWorkingTool: true,
        outcomes: [
          { weight: 100, text: '抄网精准兜住了这团湿毛球，雾爪喵了一声跳到你的膝盖上。', effects: { addCat: true, playerSanity: 10, damageTool: { id: 'fishing_net', amount: 15 } }, sfx: 'splash' }
        ]
      },
      {
        id: 'ignore_cat',
        label: '划开不管',
        outcomes: [
          { weight: 100, text: '木箱缓缓沉进灰雾。身后那声细弱的猫叫让你整天心神不宁。', effects: { playerSanity: -10, gaze: 5 } }
        ]
      }
    ]
  },
  {
    id: 'day_seagull_omen',
    title: '黑眼海鸥',
    phase: 'day',
    nature: 'neutral',
    visual: 'none',
    weight: 18,
    cooldownDays: 4,
    maxOccurrences: 3,
    conditions: { minDay: 2 },
    description: '一只眼珠全黑的海鸥无声落在船头，歪着脖子死死盯着你们。',
    choices: [
      {
        id: 'feed_gull',
        label: '喂生鱼交好',
        requiredItem: 'raw_fish',
        outcomes: [
          { weight: 65, text: '它叼起生鱼振翅飞走，顺手把嘴里衔着的闪亮电池掉进了船舱，临走回头看了你一眼。', effects: { removeItems: { raw_fish: 1 }, addItems: { battery: 1 }, addFlags: ['gull_befriended'], playerSanity: 6 }, sfx: 'heal' },
          { weight: 35, text: '它吞下鱼肉亲昵地蹭了蹭船头木柱，振翅消失在浓雾深处。', effects: { removeItems: { raw_fish: 1 }, addFlags: ['gull_befriended'], addSeagull: 1, playerSanity: 4 } }
        ]
      },
      {
        id: 'shoo_gull',
        label: '挥手赶走',
        outcomes: [
          { weight: 60, text: '海鸥发出像婴儿哭声一样的尖叫，振翅钻进浓雾。', effects: { playerSanity: -3 } },
          { weight: 40, text: '它俯冲狠啄了你的手背一口才飞离！', effects: { playerHp: -8, addSeagull: 1 }, sfx: 'scare' }
        ]
      },
      {
        id: 'shoot_gull',
        label: '鱼叉击落',
        requiredItem: 'harpoon_gun',
        requiresWorkingTool: true,
        outcomes: [
          { weight: 100, text: '鱼叉穿透黑羽，溅出的却是浓稠黑泥！雾中传来成群刺耳的鸥鸣回响……', effects: { gaze: 12, danger: 1, addFlags: ['gull_cursed'], damageTool: { id: 'harpoon_gun', amount: 15 }, addItems: { bait: 2 } }, sfx: 'gunshot' }
        ]
      }
    ]
  },
  {
    id: 'day_rain_squall',
    title: '灰雾骤雨',
    phase: 'day',
    nature: 'neutral',
    visual: 'storm',
    weight: 20,
    cooldownDays: 3,
    maxOccurrences: 9,
    conditions: { minDay: 2 },
    description: '头顶雾层骤然转黑，冰冷的大雨倾盆而下，正好是接淡水的好时机。',
    choices: [
      {
        id: 'rain_tarp',
        label: '撑起黑伞油布',
        requiredItem: 'tarp',
        requiresWorkingTool: true,
        outcomes: [
          { weight: 80, text: '你接满两瓶清冽的雨水，顺手冲掉了甲板上的腥臭海盐！', effects: { addItems: { fresh_water: 2 }, playerSanity: 6, damageTool: { id: 'tarp', amount: 12 } }, sfx: 'splash' },
          { weight: 20, text: '雨水混着奇怪的铁锈味，但过滤后仍攒下一瓶可饮用的淡水。', effects: { addItems: { fresh_water: 1 }, damageTool: { id: 'tarp', amount: 15 } }, sfx: 'splash' }
        ]
      },
      {
        id: 'rain_bottle',
        label: '用漂流瓶接雨',
        requiredItem: 'message_bottle',
        outcomes: [
          { weight: 100, text: '虽然淋得透湿，但勉强灌满了一整瓶淡水。', effects: { removeItems: { message_bottle: 1 }, addItems: { fresh_water: 1 }, playerThirst: 15 }, sfx: 'splash' }
        ]
      },
      {
        id: 'rain_drink',
        label: '直接张嘴喝雨水',
        outcomes: [
          { weight: 65, text: '冰雨润湿了干裂的嘴唇，稍微缓过一口气。', effects: { playerThirst: 22 } },
          { weight: 35, text: '雨水带着刺鼻的死鱼腥味，喝下去胃里一阵翻江倒海！', effects: { playerThirst: 10, playerInfection: 1 } }
        ]
      }
    ]
  },
  {
    id: 'day_fish_frenzy',
    title: '沸腾银鱼群',
    phase: 'day',
    nature: 'neutral',
    visual: 'none',
    weight: 18,
    cooldownDays: 4,
    maxOccurrences: 6,
    conditions: { minDay: 2 },
    description: '船底海水突然像烧开了一样翻涌，成百上千条银鱼发疯似的跃出水面，仿佛在躲避水下的什么东西。',
    choices: [
      {
        id: 'net_frenzy',
        label: '使用抄网',
        requiredItem: 'fishing_net',
        requiresWorkingTool: true,
        outcomes: [
          { weight: 75, text: '一网兜起三条肥硕银鱼！水底黑影一闪而过。', effects: { addItems: { raw_fish: 3 }, damageTool: { id: 'fishing_net', amount: 18 } }, sfx: 'splash' },
          { weight: 25, text: '捞起两条鱼和一个发旧的防水药包！', effects: { addItems: { raw_fish: 2, bandage: 1 }, damageTool: { id: 'fishing_net', amount: 20 } }, sfx: 'splash' }
        ]
      },
      {
        id: 'hand_grab_fish',
        label: '徒手抓鱼',
        outcomes: [
          { weight: 55, text: '手忙脚乱按住两条跳进船舱的鱼。', effects: { addItems: { raw_fish: 2 } }, sfx: 'splash' },
          { weight: 45, text: '刚伸手进水，一条冰冷的带齿鱼尾狠狠划破了你的小臂！', effects: { addItems: { raw_fish: 1 }, playerHp: -14, playerInfection: 1 }, sfx: 'scare' }
        ]
      },
      {
        id: 'leave_frenzy',
        label: '按兵不动',
        outcomes: [
          { weight: 100, text: '鱼群瞬间散尽，一条足有船身长的阴影在船底无声滑过。好险没伸手。', effects: { playerSanity: 4 } }
        ]
      }
    ]
  },
  {
    id: 'day_floating_wreck',
    title: '半沉无名渔船',
    phase: 'day',
    nature: 'neutral',
    visual: 'ghost_ship',
    weight: 16,
    cooldownDays: 5,
    maxOccurrences: 3,
    conditions: { minDay: 3 },
    description: '雾里浮出一截半沉的木壳渔船残骸，淹在水下的驾驶舱里似乎闪着亮光。',
    choices: [
      {
        id: 'wreck_scuba',
        label: '戴潜水镜下潜',
        requiredItem: 'scuba',
        requiresWorkingTool: true,
        outcomes: [
          { weight: 55, text: '你在水下柜子里翻出急救箱、罐头和一卷防水胶带！', effects: { addItems: { medkit: 1, canned_food: 1, duct_tape: 1 }, damageTool: { id: 'scuba', amount: 25 }, gaze: 6 }, sfx: 'splash' },
          { weight: 45, text: '水下枯骨怀里攥着【暗流海图】与一发红色信号弹！', effects: { addItems: { sea_chart: 1, flare_ammo: 1, scrap: 1 }, damageTool: { id: 'scuba', amount: 25 }, playerSanity: -8 }, sfx: 'sonar' }
        ]
      },
      {
        id: 'wreck_scrap',
        label: '靠舷扒点外层零件',
        outcomes: [
          { weight: 70, text: '撬下两块厚铁皮和半瓶淡水，赶紧划开了。', effects: { addItems: { scrap: 2, fresh_water: 1 } }, sfx: 'creak' },
          { weight: 30, text: '残骸突然向一侧倾覆，刮伤了救生艇外板！', effects: { addItems: { scrap: 1 }, hullHp: -14 }, sfx: 'creak' }
        ]
      },
      {
        id: 'wreck_skip',
        label: '绕道远离',
        outcomes: [
          { weight: 100, text: '残骸很快被黑雾吞没，甲板上隐约传来铁门撞击声。', effects: { gaze: -4 } }
        ]
      }
    ]
  },
  {
    id: 'day_radio_numbers',
    title: '短波数字幽灵台',
    phase: 'day',
    nature: 'neutral',
    visual: 'none',
    weight: 15,
    cooldownDays: 5,
    maxOccurrences: 3,
    conditions: { minDay: 3, requiredItems: ['radio'] },
    description: '电台自己跳到了 404.0 频段，机械女声正一字一顿念出沉钟号全体船员的名字。',
    choices: [
      {
        id: 'radio_record',
        label: '继续监听并调频',
        requiredItem: 'radio',
        requiresWorkingTool: true,
        outcomes: [
          { weight: 55, text: '杂音尽头闪过海岸警卫队应答码，你的求救定位更准了！', effects: { signal: 18, playerSanity: -6, gaze: 5, damageTool: { id: 'radio', amount: 12 } }, sfx: 'radio' },
          { weight: 45, text: '电台报出一串反相坐标——你在日志里记下了【达米安残页 II】的频段！', effects: { addItems: { log_page_2: 1 }, playerSanity: -10, gaze: 8, damageTool: { id: 'radio', amount: 14 } }, sfx: 'sonar' }
        ]
      },
      {
        id: 'radio_off',
        label: '立刻拔电源关机',
        outcomes: [
          { weight: 100, text: '刺耳的噪音戛然而止。船舱恢复死寂。', effects: { playerSanity: 4, gaze: -4 } }
        ]
      }
    ]
  },
  {
    id: 'day_bottle_reply',
    title: '蜡封漂流瓶',
    phase: 'day',
    nature: 'neutral',
    visual: 'none',
    weight: 16,
    cooldownDays: 4,
    maxOccurrences: 3,
    conditions: { minDay: 4 },
    description: '一只缠满海藻的绿玻璃漂流瓶轻轻磕在木船侧面，瓶塞滴着暗红火漆。',
    choices: [
      {
        id: 'open_bottle',
        label: '捞上来撬开蜡封',
        outcomes: [
          { weight: 40, text: '里面卷着【达米安残页 I】：“契约到期若我变样，请立刻凿沉我。”', effects: { addItems: { log_page_1: 1, message_bottle: 1 }, playerSanity: -4 }, sfx: 'splash' },
          { weight: 35, text: '纸条上画着一条避开暗礁的航线——【暗流海图】！', effects: { addItems: { sea_chart: 1, message_bottle: 1 }, playerSanity: 6 }, sfx: 'heal' },
          { weight: 25, text: '瓶里只有一行歪扭血字：“你背后坐着的那个人不是他。”', effects: { addItems: { message_bottle: 1 }, playerSanity: -12, paranoia: 14 }, sfx: 'scare' }
        ]
      },
      {
        id: 'ignore_bottle',
        label: '推开它',
        outcomes: [
          { weight: 100, text: '漂流瓶在浪涡里打了个转，沉下去了。', effects: {} }
        ]
      }
    ]
  },
  {
    id: 'day_kelp_tangle',
    title: '锈丝缠桨',
    phase: 'day',
    nature: 'physical',
    visual: 'none',
    weight: 15,
    cooldownDays: 5,
    maxOccurrences: 4,
    conditions: { minDay: 3 },
    description: '一团夹杂生锈铁丝的漆黑海带死死缠住船底，木船沉重地往下坠。',
    choices: [
      {
        id: 'kelp_harpoon',
        label: '使用鱼叉枪',
        requiredItem: 'harpoon_gun',
        requiresWorkingTool: true,
        outcomes: [
          { weight: 100, text: '利刃削断海带，还从里头拽出几块完好的金属废铁！', effects: { addItems: { scrap: 2 }, damageTool: { id: 'harpoon_gun', amount: 12 } }, sfx: 'creak' }
        ]
      },
      {
        id: 'kelp_hand',
        label: '探手硬扯',
        outcomes: [
          { weight: 55, text: '满手血口子，总算扯开了这团恶心的东西。', effects: { playerHp: -10, addItems: { scrap: 1 } } },
          { weight: 45, text: '锈铁丝划破手掌，伤口立刻发黑发烫！', effects: { playerHp: -14, playerInfection: 1 }, sfx: 'scare' }
        ]
      },
      {
        id: 'kelp_drag',
        label: '不管，任它拖着',
        outcomes: [
          { weight: 100, text: '海带把船底磨开一道细缝，渗进不少海水。', effects: { hullHp: -16, gaze: 5 }, sfx: 'creak' }
        ]
      }
    ]
  },
  {
    id: 'day_sun_mirage',
    title: '雾中海市蜃楼',
    phase: 'day',
    nature: 'hallucination',
    visual: 'lighthouse',
    weight: 14,
    cooldownDays: 5,
    maxOccurrences: 3,
    conditions: { minDay: 4 },
    description: '浓雾忽然透出一片阳光明媚的沙滩轮廓，甚至能听见码头汽笛声。',
    choices: [
      {
        id: 'mirage_compass',
        label: '使用铜罗盘',
        requiredItem: 'compass',
        requiresWorkingTool: true,
        outcomes: [
          { weight: 100, text: '罗盘指针死死指向反方向！你冷汗直冒——那片“沙滩”正下方是深海暗礁。', effects: { playerSanity: 10, addFlags: ['heading_shore'], damageTool: { id: 'compass', amount: 10 } }, sfx: 'heal' }
        ]
      },
      {
        id: 'mirage_row',
        label: '拼命朝陆地划去',
        outcomes: [
          { weight: 30, text: '居然真的顺流漂向了浅海航道，风浪变轻了些。', effects: { addFlags: ['heading_shore'], playerHunger: -10 } },
          { weight: 70, text: '划到跟前只剩冰冷雾墙与暗礁，船底被刮得嘎吱作响！', effects: { hullHp: -18, playerSanity: -14, addFlags: ['heading_deep'] }, sfx: 'creak' }
        ]
      },
      {
        id: 'mirage_ignore',
        label: '低头不看',
        outcomes: [
          { weight: 100, text: '几分钟后海市蜃楼像融化的蜡一样塌回黑海。', effects: { playerSanity: 4 } }
        ]
      }
    ]
  },
  {
    id: 'day_crew_fever',
    title: '同伴高烧呓语',
    phase: 'day',
    nature: 'neutral',
    visual: 'sick_crew',
    weight: 15,
    cooldownDays: 6,
    maxOccurrences: 3,
    conditions: { minDay: 4, anyCrewAlive: true },
    targetCrew: 'random',
    description: '{CREW}浑身打摆子，脸色发青地缩在船头，嘴里反复念叨海底有钟在响。',
    choices: [
      {
        id: 'fever_medkit',
        label: '使用急救箱',
        requiredItem: 'medkit',
        outcomes: [
          { weight: 100, text: '{CREW}退了烧，虚弱地握住你的手：“谢谢……我欠你一条命。”', effects: { removeItems: { medkit: 1 }, targetCrewHp: 35, targetCrewInfection: -2, targetCrewTrust: 26 }, sfx: 'heal' }
        ]
      },
      {
        id: 'fever_water',
        label: '喂淡水',
        requiredItem: 'fresh_water',
        outcomes: [
          { weight: 75, text: '清凉的淡水让{CREW}稍微清醒了些。', effects: { removeItems: { fresh_water: 1 }, targetCrewHp: 12, targetCrewTrust: 12 }, sfx: 'heal' },
          { weight: 25, text: '烧退了一点，但咳血仍未止住。', effects: { removeItems: { fresh_water: 1 }, targetCrewInfection: 1, targetCrewTrust: 8 } }
        ]
      },
      {
        id: 'fever_ignore',
        label: '让其硬扛',
        outcomes: [
          { weight: 100, text: '{CREW}瑟缩在船角，看你的眼神冷了几分。', effects: { targetCrewHp: -18, targetCrewInfection: 1, targetCrewTrust: -22, paranoia: 12 } }
        ]
      }
    ]
  },
  {
    id: 'day_crew_secret',
    title: '藏在座位下的铁盒',
    phase: 'day',
    nature: 'neutral',
    visual: 'none',
    weight: 14,
    cooldownDays: 7,
    maxOccurrences: 2,
    conditions: { minDay: 5, anyCrewAlive: true },
    targetCrew: 'random',
    description: '你无意间看见{CREW}把一个生锈小铁盒匆忙塞回坐板底下。',
    choices: [
      {
        id: 'secret_ask_calm',
        label: '平和地开口询问',
        outcomes: [
          { weight: 65, text: '{CREW}沉默片刻，把里头藏着的急救绷带和一张前船长旧字条分给了你。', effects: { addItems: { bandage: 1, log_page_1: 1 }, targetCrewTrust: 12 }, sfx: 'heal' },
          { weight: 35, text: '{CREW}说那是留给家人的遗书，两人一时无言，气氛反而缓和了些。', effects: { targetCrewTrust: 10, playerSanity: 6 } }
        ]
      },
      {
        id: 'secret_snatch',
        label: '一把抢过来打开',
        outcomes: [
          { weight: 60, text: '里面藏着两盒私留的沙丁鱼罐头！但{CREW}的眼神彻底冰冷下来。', effects: { addItems: { canned_food: 2 }, targetCrewTrust: -28, paranoia: 18 }, sfx: 'scare' },
          { weight: 40, text: '里面只是一张褪色全家福。{CREW}气得浑身发抖，抢回盒子不再理你。', effects: { targetCrewTrust: -32, playerSanity: -8, paranoia: 20 } }
        ]
      },
      {
        id: 'secret_ignore',
        label: '装作没看见',
        outcomes: [
          { weight: 100, text: '你移开视线。片刻后{CREW}悄悄递给你半块干粮。', effects: { playerHunger: 14, targetCrewTrust: 10 } }
        ]
      }
    ]
  },
  {
    id: 'day_damian_buoy',
    title: '1991 锈浮标',
    phase: 'day',
    nature: 'neutral',
    visual: 'none',
    weight: 14,
    cooldownDays: 8,
    maxOccurrences: 2,
    conditions: { minDay: 6 },
    description: '一座写着“SS LONGNIGHT 1991”的浮标在雾中慢悠悠敲着闷钟，底部挂着密封铁筒。',
    choices: [
      {
        id: 'buoy_scuba',
        label: '戴潜水镜下潜',
        requiredItem: 'scuba',
        requiresWorkingTool: true,
        outcomes: [
          { weight: 60, text: '铁筒里封着【达米安残页 III】和一枚发光的青铜声呐核！', effects: { addItems: { log_page_3: 1, sonar_core: 1 }, damageTool: { id: 'scuba', amount: 28 }, gaze: 14 }, sfx: 'sonar' },
          { weight: 40, text: '你撬出两份珍贵电池与【达米安残页 II】，浮标钟声陡然急促！', effects: { addItems: { battery: 2, log_page_2: 1 }, damageTool: { id: 'scuba', amount: 22 }, gaze: 8 }, sfx: 'sonar' }
        ]
      },
      {
        id: 'buoy_net',
        label: '使用抄网',
        requiredItem: 'fishing_net',
        requiresWorkingTool: true,
        outcomes: [
          { weight: 100, text: '捞起一卷防水胶带和一发红色信号弹！', effects: { addItems: { duct_tape: 1, flare_ammo: 1 }, damageTool: { id: 'fishing_net', amount: 15 } }, sfx: 'splash' }
        ]
      },
      {
        id: 'buoy_leave',
        label: '趁钟声停前离开',
        outcomes: [
          { weight: 100, text: '你默默划远，那闷重的铜钟声仍跟着海浪飘了很久。', effects: { gaze: -3 } }
        ]
      }
    ]
  },
  {
    id: 'day_black_oil',
    title: '翻泡黑油带',
    phase: 'day',
    nature: 'physical',
    visual: 'none',
    weight: 14,
    cooldownDays: 5,
    maxOccurrences: 4,
    conditions: { minDay: 5 },
    description: '海面浮起一大片彩虹色粘稠黑油，气泡破裂时散发刺鼻的硫磺与铁锈味。',
    choices: [
      {
        id: 'oil_compass',
        label: '使用铜罗盘',
        requiredItem: 'compass',
        requiresWorkingTool: true,
        outcomes: [
          { weight: 100, text: '你借着风向顺边绕出黑油带，安然无恙。', effects: { playerSanity: 4, damageTool: { id: 'compass', amount: 8 } } }
        ]
      },
      {
        id: 'oil_row_fast',
        label: '憋气猛划冲过去',
        outcomes: [
          { weight: 55, text: '虽然呛了几口黑气，但顺手捞起一只被油污泡着的铁罐！', effects: { addItems: { canned_food: 1, scrap: 1 }, playerHp: -8 } },
          { weight: 45, text: '毒雾熏得头晕目眩，船底还沾满腐蚀黑泥！', effects: { playerHp: -12, playerSanity: -10, hullHp: -10 }, sfx: 'creak' }
        ]
      }
    ]
  },
  {
    id: 'day_paranoia_rift',
    title: '死寂里的猜忌',
    phase: 'day',
    nature: 'hallucination',
    visual: 'none',
    weight: 16,
    cooldownDays: 5,
    maxOccurrences: 3,
    conditions: { minDay: 6, minParanoia: 35, anyCrewAlive: true },
    targetCrew: 'random',
    description: '{CREW}死死攥着木桨，声音发抖：“你昨晚一直在对着黑海说话……你真的是原来那个大副吗？”',
    choices: [
      {
        id: 'rift_food',
        label: '递出鱼罐头',
        requiredItem: 'canned_food',
        outcomes: [
          { weight: 100, text: '{CREW}接过罐头长叹一声，紧绷的肩膀终于放了下来。', effects: { removeItems: { canned_food: 1 }, targetCrewTrust: 22, paranoia: -20, targetCrewSanity: 14 }, sfx: 'heal' }
        ]
      },
      {
        id: 'rift_sedative',
        label: '递出镇静剂',
        requiredItem: 'sedative',
        outcomes: [
          { weight: 100, text: '药效很快抚平了{CREW}颤抖的神经，猜忌雾散。', effects: { removeItems: { sedative: 1 }, targetCrewTrust: 18, targetCrewSanity: 32, paranoia: -26 }, sfx: 'heal' }
        ]
      },
      {
        id: 'rift_calm',
        label: '摊开双手慢慢解释',
        outcomes: [
          { weight: 60, text: '你举起手背旧伤证明自己。{CREW}勉强点了点头。', effects: { targetCrewTrust: 8, paranoia: -10 } },
          { weight: 40, text: '对方并不买账，整天都背对着你坐在船头。', effects: { targetCrewTrust: -12, paranoia: 12, playerSanity: -6 } }
        ]
      }
    ]
  },
  {
    id: 'day_mutiny_tension',
    title: '白昼兵变',
    phase: 'day',
    nature: 'physical',
    visual: 'fog_figure',
    weight: 28,
    cooldownDays: 6,
    maxOccurrences: 2,
    isUrgent: true,
    conditions: { minDay: 10, minParanoia: 68, anyCrewAlive: true },
    targetCrew: 'random',
    description: '{CREW}突然抄起船尾撬棍指向你的胸口：“物资全是你在管，再跟你耗下去我必死无疑！”',
    choices: [
      {
        id: 'mutiny_harpoon',
        label: '举起鱼叉枪',
        requiredItem: 'harpoon_gun',
        requiresWorkingTool: true,
        outcomes: [
          { weight: 100, text: '冰冷的钢叉逼得{CREW}丢下撬棍，局面暂时压住了，但裂痕更深。', effects: { paranoia: -24, targetCrewTrust: -15, damageTool: { id: 'harpoon_gun', amount: 12 } }, sfx: 'gunshot' }
        ]
      },
      {
        id: 'mutiny_share',
        label: '交出两份罐头',
        requiredItem: 'canned_food',
        outcomes: [
          { weight: 100, text: '你把食物堆到对方脚边。{CREW}红着眼眶把撬棍扔回了船底。', effects: { removeItems: { canned_food: 2 }, paranoia: -36, targetCrewTrust: 26 }, sfx: 'heal' }
        ]
      },
      {
        id: 'mutiny_fight',
        label: '赤手夺械',
        outcomes: [
          { weight: 45, text: '扭打中你挨了一闷棍，好在把撬棍甩进了海里！', effects: { playerHp: -22, paranoia: -16, targetCrewTrust: -20 }, sfx: 'scare' },
          { weight: 55, text: '你脚下一滑被掀翻在船板，醒来时已经被绑在空木筏上推向黑雾……', effects: { triggerEnding: 'E04_MUTINY_EXILE' }, sfx: 'scare' }
        ]
      }
    ]
  },

  // ==========================================================================
  // NIGHTTIME HORROR, SURVIVAL & ENDING EVENTS (30)
  // ==========================================================================
  {
    id: 'night_peaceful',
    title: '黑海静夜',
    phase: 'night',
    nature: 'neutral',
    visual: 'none',
    weight: 20,
    cooldownDays: 0,
    maxOccurrences: 99,
    conditions: { minDay: 1 },
    description: '今晚只有黑浪拍打木船的轻响，雾层稀薄，难得没有东西靠近。',
    choices: [
      {
        id: 'sleep_peaceful',
        label: '闭眼安心入睡',
        outcomes: [
          { weight: 45, text: '你沉沉睡了一觉，醒来时精神好了许多。', effects: { playerSanity: 8, playerHp: 5 }, sfx: 'heal' },
          { weight: 25, text: '夜里海风送来一只漂流铁盒，天亮时你顺手捞进一罐鱼肉！', effects: { playerSanity: 6, addItems: { canned_food: 1 } }, sfx: 'heal' },
          { weight: 20, text: '半梦半醒间听见遥远汽笛声，让你重燃了一点希望。', effects: { playerSanity: 10, signal: 5 } },
          { weight: 10, text: '虽然平安无事，但梦里全是沉船时的铁门撞击声。', effects: { playerSanity: -2 } }
        ]
      }
    ]
  },
  {
    id: 'night_storm_surge',
    title: '黑潮暴风雨',
    phase: 'night',
    nature: 'physical',
    visual: 'storm',
    weight: 22,
    cooldownDays: 2,
    maxOccurrences: 99,
    conditions: { minDay: 1 },
    description: '乌云压低到几乎贴着海面，闪电劈开浓雾，巨浪像墙一样朝木船砸来！',
    choices: [
      {
        id: 'storm_anchor',
        label: '抛下重铁锚',
        requiredItem: 'anchor',
        requiresWorkingTool: true,
        outcomes: [
          { weight: 100, text: '铁锚死死扣住海底暗流，木船在巨浪中稳住了阵脚！', effects: { hullHp: -4, damageTool: { id: 'anchor', amount: 18 } }, sfx: 'splash' }
        ]
      },
      {
        id: 'storm_tarp',
        label: '拉起黑伞油布',
        requiredItem: 'tarp',
        requiresWorkingTool: true,
        outcomes: [
          { weight: 100, text: '油布挡住倾盆暴雨，天亮后还顺便攒了一瓶淡水！', effects: { hullHp: -10, addItems: { fresh_water: 1 }, damageTool: { id: 'tarp', amount: 20 } }, sfx: 'splash' }
        ]
      },
      {
        id: 'storm_sleep',
        label: '死抓船板硬扛',
        outcomes: [
          { weight: 60, text: '浪头灌满船底，木板发出可怕的脆响，全身冻得发紫！', effects: { hullHp: -22, playerHp: -12, playerSanity: -8 }, sfx: 'creak' },
          { weight: 40, text: '狂风掀飞了不少零件，船体裂开大口子！', effects: { hullHp: -28, playerHp: -16, playerInfection: 1 }, sfx: 'scare' }
        ]
      }
    ]
  },
  {
    id: 'night_anglerfish',
    title: '深渊巨鮟鱇',
    phase: 'night',
    nature: 'physical',
    visual: 'anglerfish',
    weight: 20,
    cooldownDays: 2,
    maxOccurrences: 99,
    conditions: { minDay: 2 },
    description: '船底黑水泛起一盏摇晃的幽绿灯笼——一张布满利齿的巨口正缓缓浮出海面！',
    clues: {
      catReaction: 'hiss',
      compassBehavior: 'tremble',
      flashlightResult: '手电强光照到它浑浊的白眼，巨鱼剧烈抽搐着后退！',
      detailHint: '深海掠食者畏惧强光与金属尖刺。'
    },
    choices: [
      {
        id: 'angler_flash',
        label: '打开手电筒',
        requiredItem: 'flashlight',
        requiresWorkingTool: true,
        outcomes: [
          { weight: 100, text: '刺眼强光灼痛了深海盲眼！巨鮟鱇凄厉嘶鸣着沉回深渊！', effects: { damageTool: { id: 'flashlight', amount: 18 }, playerSanity: 4 }, sfx: 'splash' }
        ]
      },
      {
        id: 'angler_harpoon',
        label: '使用鱼叉枪',
        requiredItem: 'harpoon_gun',
        requiresWorkingTool: true,
        outcomes: [
          { weight: 100, text: '钢叉狠狠钉入鱼鳃！它惨叫遁逃，船边浮起两大块肥鱼肉！', effects: { addItems: { raw_fish: 2 }, damageTool: { id: 'harpoon_gun', amount: 22 } }, sfx: 'gunshot' }
        ]
      },
      {
        id: 'angler_fish',
        label: '抛出一条生鱼',
        requiredItem: 'raw_fish',
        outcomes: [
          { weight: 100, text: '巨口一口吞掉浮鱼，满足地沉进了漆黑水面。', effects: { removeItems: { raw_fish: 1 } }, sfx: 'splash' }
        ]
      },
      {
        id: 'angler_sleep',
        label: '闭眼装死',
        outcomes: [
          { weight: 100, text: '咔嚓一声巨响！船舷被硬生生啃去一块木板，利齿擦破你的小腿！', effects: { hullHp: -24, playerHp: -24, playerSanity: -12 }, sfx: 'scare' }
        ]
      }
    ]
  },
  {
    id: 'night_smiling_moon',
    title: '微笑满月',
    phase: 'night',
    nature: 'hallucination',
    visual: 'smiling_moon',
    weight: 18,
    cooldownDays: 3,
    maxOccurrences: 99,
    conditions: { minDay: 2 },
    description: '厚雾撕开圆洞，硕大的惨白满月垂在头顶——它长着空洞双眼，正对你咧嘴狂笑。',
    lowSanityOverride: {
      sanityThreshold: 40,
      glitchedTitle: '它认出你了',
      glitchedDescription: '抬头笑回去吧。只要你也对它笑，海浪就再也不会冷了。'
    },
    clues: {
      catReaction: 'uneasy',
      compassBehavior: 'spinning',
      flashlightResult: '光柱在月光下毫无作用，千万别拿武器乱射！',
      detailHint: '只要彻底遮住视线不与它对视，就伤不到你。'
    },
    choices: [
      {
        id: 'moon_tarp',
        label: '撑起黑伞油布',
        requiredItem: 'tarp',
        requiresWorkingTool: true,
        outcomes: [
          { weight: 100, text: '你躲进油布阴影捂住耳朵。天亮揭开时，笑声已荡然无存。', effects: { playerSanity: 6, damageTool: { id: 'tarp', amount: 14 } } }
        ]
      },
      {
        id: 'moon_sedative',
        label: '服用镇静剂',
        requiredItem: 'sedative',
        outcomes: [
          { weight: 100, text: '药片让意识迅速沉入无梦深渊，笑脸再也钻不进你的脑子。', effects: { removeItems: { sedative: 1 }, playerSanity: 22 }, sfx: 'heal' }
        ]
      },
      {
        id: 'moon_harpoon_trap',
        label: '朝月亮开枪',
        requiredItem: 'harpoon_gun',
        requiresWorkingTool: true,
        outcomes: [
          { weight: 100, text: '鱼叉飞进黑夜后笔直砸回船底！笑声在颅骨里炸开，你嘴角不受控地上扬！', effects: { hullHp: -14, playerSanity: -26, gaze: 14, damageTool: { id: 'harpoon_gun', amount: 25 } }, sfx: 'scare' }
        ]
      },
      {
        id: 'moon_sleep',
        label: '闭眼蒙头硬睡',
        outcomes: [
          { weight: 50, text: '隔着眼皮都能感到那道炙白视线，整晚冷汗湿透衣背。', effects: { playerSanity: -14, gaze: 8 } },
          { weight: 50, text: '你忍不住偷瞄了一眼——它的牙齿居然在轻轻打颤！', effects: { playerSanity: -22, gaze: 12 }, sfx: 'scare' }
        ]
      }
    ]
  },
  {
    id: 'night_blood_moon',
    title: '血月潮汐',
    phase: 'night',
    nature: 'neutral',
    visual: 'blood_moon',
    weight: 14,
    cooldownDays: 5,
    maxOccurrences: 4,
    conditions: { minDay: 5 },
    description: '血红满月把大海染成粘稠的暗红镜面，船旁沉浮着一枚发出低沉心跳声的青铜球核。',
    choices: [
      {
        id: 'blood_net',
        label: '使用抄网',
        requiredItem: 'fishing_net',
        requiresWorkingTool: true,
        outcomes: [
          { weight: 100, text: '温热的【青铜声呐核】落入网中！海底瞬间响起震耳欲聋的回鸣！', effects: { addItems: { sonar_core: 1 }, gaze: 18, playerSanity: -10, damageTool: { id: 'fishing_net', amount: 22 } }, sfx: 'sonar' }
        ]
      },
      {
        id: 'blood_scuba',
        label: '戴潜水镜下潜',
        requiredItem: 'scuba',
        requiresWorkingTool: true,
        outcomes: [
          { weight: 100, text: '你不仅捧回【青铜声呐核】，还顺手抓出两份完好急救绷带！', effects: { addItems: { sonar_core: 1, bandage: 2 }, gaze: 16, playerSanity: -12, damageTool: { id: 'scuba', amount: 25 } }, sfx: 'sonar' }
        ]
      },
      {
        id: 'blood_sleep',
        label: '别碰它，闭眼熬过血夜',
        outcomes: [
          { weight: 100, text: '血月沉海后一切恢复漆黑，但船底多出一层腥红海盐。', effects: { playerSanity: -8, gaze: 6 } }
        ]
      }
    ]
  },
  {
    id: 'night_shadow_impostor',
    title: '船头多出一个人',
    phase: 'night',
    nature: 'impostor',
    visual: 'shadow_crew',
    weight: 19,
    cooldownDays: 3,
    maxOccurrences: 99,
    conditions: { minDay: 3 },
    targetCrew: 'random',
    description: '黑雾里爬上一个浑身湿透的黑影，顶着{CREW}的脸，眼眶里闪着幽白微光：“大副，把灯关了，让我上去。”',
    clues: {
      catReaction: 'hiss',
      compassBehavior: 'spinning',
      flashlightResult: '光束照过去——它脚下空荡荡的，根本没有影子！',
      detailHint: '仔细看！真的同伴已经在船里坐着了！'
    },
    choices: [
      {
        id: 'imp_flash',
        label: '打开手电筒',
        requiredItem: 'flashlight',
        requiresWorkingTool: true,
        outcomes: [
          { weight: 100, text: '伪人发出非人的尖啸，五官像融化的蜡油般塌缩，化作黑雾退入海面！', effects: { damageTool: { id: 'flashlight', amount: 18 }, playerSanity: 8, paranoia: -6 }, sfx: 'scare' }
        ]
      },
      {
        id: 'imp_harpoon',
        label: '使用鱼叉枪',
        requiredItem: 'harpoon_gun',
        requiresWorkingTool: true,
        outcomes: [
          { weight: 100, text: '鱼叉扎穿湿冷黑影，溅出一滩刺鼻黑泥，它嘶吼着滑落海里。', effects: { damageTool: { id: 'harpoon_gun', amount: 22 }, gaze: 6 }, sfx: 'gunshot' }
        ]
      },
      {
        id: 'imp_compass',
        label: '使用铜罗盘',
        requiredItem: 'compass',
        requiresWorkingTool: true,
        outcomes: [
          { weight: 100, text: '狂转的铜针骤然停定！伪人被戳穿假面，发出一声怪笑沉回雾中。', effects: { playerSanity: 4, damageTool: { id: 'compass', amount: 14 } }, sfx: 'sonar' }
        ]
      },
      {
        id: 'imp_sleep',
        label: '装睡不理',
        outcomes: [
          { weight: 100, text: '冰冷湿滑的手指紧紧掐住你的脖颈，耳边全是你的求救录音！', effects: { playerHp: -26, playerSanity: -20, gaze: 12 }, sfx: 'scare' }
        ]
      }
    ]
  },
  {
    id: 'night_real_crew_sick',
    title: '寒夜咳血',
    phase: 'night',
    nature: 'neutral',
    visual: 'sick_crew',
    weight: 16,
    cooldownDays: 4,
    maxOccurrences: 4,
    conditions: { minDay: 3, anyCrewAlive: true },
    targetCrew: 'random',
    description: '{CREW}半夜剧烈呛咳，捂着胸口朝你伸手求助，黑暗中呼吸急促得像快断气。',
    lowSanityOverride: {
      sanityThreshold: 38,
      glitchedTitle: '它在假装咳嗽',
      glitchedDescription: '黑暗里那张脸苍白扭曲，喘息声听起来像是水底的怪物在模仿{CREW}！'
    },
    clues: {
      catReaction: 'calm',
      compassBehavior: 'steady',
      flashlightResult: '灯光下影子完好，手背旧伤清清楚楚——这是真的{CREW}！',
      detailHint: '千万别在低理智下把真正的同伴当成伪人射杀！'
    },
    choices: [
      {
        id: 'real_medkit',
        label: '使用急救箱',
        requiredItem: 'medkit',
        outcomes: [
          { weight: 100, text: '你及时止住呛咳，{CREW}满眼感激：“我还以为自己熬不过今晚……”', effects: { removeItems: { medkit: 1 }, targetCrewHp: 35, targetCrewInfection: -2, targetCrewTrust: 28, playerSanity: 6 }, sfx: 'heal' }
        ]
      },
      {
        id: 'real_bandage',
        label: '用绷带和淡水',
        requiredItem: 'bandage',
        outcomes: [
          { weight: 100, text: '简单护理后{CREW}的呼吸平缓下来，轻轻向你道谢。', effects: { removeItems: { bandage: 1 }, targetCrewHp: 18, targetCrewTrust: 16 }, sfx: 'heal' }
        ]
      },
      {
        id: 'real_shoot_tragedy',
        label: '使用鱼叉枪',
        glitchedLabel: '射杀这只怪物！',
        requiredItem: 'harpoon_gun',
        requiresWorkingTool: true,
        outcomes: [
          { weight: 100, text: '惨叫撕破黑夜！滚烫鲜血溅满木板——你亲手杀死了真正的{CREW}！！', effects: { killTargetCrew: '在深夜被你误当成伪人射杀', playerSanity: -42, paranoia: 35 }, sfx: 'gunshot' }
        ]
      },
      {
        id: 'real_ignore',
        label: '缩在船尾装睡',
        outcomes: [
          { weight: 100, text: '{CREW}痛苦咳了一整夜，天亮时脸色死灰，对你彻底寒了心。', effects: { targetCrewHp: -22, targetCrewInfection: 1, targetCrewTrust: -26, paranoia: 15 } }
        ]
      }
    ]
  },
  {
    id: 'night_night_trader',
    title: '提灯渡鸦舟',
    phase: 'night',
    nature: 'neutral',
    visual: 'night_trader',
    weight: 17,
    cooldownDays: 4,
    maxOccurrences: 99,
    conditions: { minDay: 2 },
    description: '一叶黑木孤舟挂着幽黄青铜灯无声靠舷，斗篷人摊开裹布，沙哑道：“等价交换，大副。”',
    choices: [
      {
        id: 'trade_scrap_medkit',
        label: '2废铁 换 急救箱+淡水',
        requiredItem: 'scrap',
        outcomes: [
          { weight: 100, text: '渡鸦人点点头，将崭新急救箱与淡水递给你，划桨消失在浓雾里。', effects: { removeItems: { scrap: 2 }, addItems: { medkit: 1, fresh_water: 1 }, traderPactsDelta: 1 }, sfx: 'heal' }
        ]
      },
      {
        id: 'trade_fish_tools',
        label: '2生鱼 换 电池+信号弹',
        requiredItem: 'raw_fish',
        outcomes: [
          { weight: 100, text: '生鱼落进兜帽深处，一枚红信号弹与电池轻轻滑到你脚边。', effects: { removeItems: { raw_fish: 2 }, addItems: { battery: 1, flare_ammo: 1 }, traderPactsDelta: 1 }, sfx: 'heal' }
        ]
      },
      {
        id: 'trade_food_lore',
        label: '2罐头 换 达米安残页+海图',
        requiredItem: 'canned_food',
        outcomes: [
          { weight: 100, text: '“前船长落在我船上的。”他丢下一卷防水地图与发黄笔记。', effects: { removeItems: { canned_food: 2 }, addItems: { sea_chart: 1, log_page_2: 1 }, traderPactsDelta: 1 }, sfx: 'sonar' }
        ]
      },
      {
        id: 'trade_decline',
        label: '摆手谢绝，闭眼睡觉',
        outcomes: [
          { weight: 100, text: '青铜灯火渐渐远去，海面重归寂静。', effects: {} }
        ]
      }
    ]
  },
  {
    id: 'night_deep_handyman',
    title: '苍白巨手',
    phase: 'night',
    nature: 'physical',
    visual: 'handyman',
    weight: 17,
    cooldownDays: 4,
    maxOccurrences: 99,
    conditions: { minDay: 4 },
    description: '一只布满藤壶、大得像船帆的苍白巨手搭上船舷，五指缓缓摊开，似乎在讨要什么。',
    clues: {
      catReaction: 'uneasy',
      compassBehavior: 'tremble',
      flashlightResult: '它不惧灯光，但似乎偏爱食物或金属零件。',
      detailHint: '给它一点东西，也许它会回礼。'
    },
    choices: [
      {
        id: 'hand_fish',
        label: '放下两条生鱼',
        requiredItem: 'raw_fish',
        outcomes: [
          { weight: 75, text: '巨手合拢沉入海底，片刻后又把一只完好的干电池和罐头轻轻搁回船板！', effects: { removeItems: { raw_fish: 1 }, addItems: { battery: 1, canned_food: 1 }, gaze: -4, traderPactsDelta: 1 }, sfx: 'splash' },
          { weight: 25, text: '巨手满意地缩回深水，甚至顺手把船底一道暗缝抹平了。', effects: { removeItems: { raw_fish: 1 }, repairHull: 18, traderPactsDelta: 1 }, sfx: 'heal' }
        ]
      },
      {
        id: 'hand_scrap',
        label: '放下两份废铁',
        requiredItem: 'scrap',
        outcomes: [
          { weight: 100, text: '巨手捏碎铁块，将一卷防水胶带与一枚信号弹丢给你后沉海。', effects: { removeItems: { scrap: 2 }, addItems: { duct_tape: 1, flare_ammo: 1 }, traderPactsDelta: 1 }, sfx: 'splash' }
        ]
      },
      {
        id: 'hand_harpoon',
        label: '使用鱼叉枪',
        requiredItem: 'harpoon_gun',
        requiresWorkingTool: true,
        outcomes: [
          { weight: 100, text: '巨手暴怒猛拍船舷！整条木船几乎翻覆，你被掀翻在地！', effects: { hullHp: -32, playerHp: -22, danger: 1, nextDayApDelta: -1, damageTool: { id: 'harpoon_gun', amount: 28 } }, sfx: 'scare' }
        ]
      },
      {
        id: 'hand_sleep',
        label: '假装没看见',
        outcomes: [
          { weight: 100, text: '巨手抓走了一盒罐头，在木板上留下五道深深的藤壶抓痕。', effects: { removeItems: { canned_food: 1 }, hullHp: -14, playerSanity: -10 }, sfx: 'creak' }
        ]
      }
    ]
  },
  {
    id: 'night_damian_skeleton',
    title: '前船长的枯骨',
    phase: 'night',
    nature: 'neutral',
    visual: 'skeleton',
    weight: 16,
    cooldownDays: 99,
    maxOccurrences: 1,
    conditions: { minDay: 5 },
    description: '戴着破旧船长帽的枯骨平浮在船边，怀里死死抱着一个密封铜匣，空眼窝正望着你。',
    choices: [
      {
        id: 'skel_take',
        label: '轻声致敬，取走铜匣',
        outcomes: [
          { weight: 100, text: '铜匣里装着【达米安残页 I】与一枚红色信号弹！枯骨随着浪花缓缓沉向深渊。', effects: { addItems: { log_page_1: 1, flare_ammo: 1 }, playerSanity: -4 }, sfx: 'sonar' }
        ]
      },
      {
        id: 'skel_push',
        label: '拿船桨推开',
        outcomes: [
          { weight: 100, text: '白骨散架沉底，帽檐下飘出一缕挥之不去的腥冷叹息。', effects: { playerSanity: -8, gaze: 6 } }
        ]
      }
    ]
  },
  {
    id: 'night_shark_circle',
    title: '黑背鲨群撞船',
    phase: 'night',
    nature: 'physical',
    visual: 'anglerfish',
    weight: 18,
    cooldownDays: 3,
    maxOccurrences: 99,
    conditions: { minDay: 3 },
    description: '数道惨白背鳍绕着木船疾驰，沉重的撞击不断顶得船底木板嘎吱乱晃！',
    choices: [
      {
        id: 'shark_harpoon',
        label: '使用鱼叉枪',
        requiredItem: 'harpoon_gun',
        requiresWorkingTool: true,
        outcomes: [
          { weight: 80, text: '一箭贯穿背鳍！血水散开，鲨群瞬间撕咬着同伴退去，留下两块生鱼肉！', effects: { addItems: { raw_fish: 2 }, damageTool: { id: 'harpoon_gun', amount: 18 } }, sfx: 'gunshot' },
          { weight: 20, text: '击退了鲨群，但船舷仍被尾巴扫裂了一道缝。', effects: { hullHp: -10, damageTool: { id: 'harpoon_gun', amount: 22 } }, sfx: 'gunshot' }
        ]
      },
      {
        id: 'shark_bait',
        label: '抛出一条生鱼',
        requiredItem: 'raw_fish',
        outcomes: [
          { weight: 100, text: '鲨群蜂拥扑向远处浮鱼，木船躲过一劫。', effects: { removeItems: { raw_fish: 1 } }, sfx: 'splash' }
        ]
      },
      {
        id: 'shark_anchor',
        label: '抛下重铁锚',
        requiredItem: 'anchor',
        requiresWorkingTool: true,
        outcomes: [
          { weight: 100, text: '铁锚沉闷入水，剧烈震动吓散了饥饿的鲨群。', effects: { damageTool: { id: 'anchor', amount: 15 } }, sfx: 'splash' }
        ]
      },
      {
        id: 'shark_sleep',
        label: '蜷缩硬撑',
        outcomes: [
          { weight: 100, text: '鲨鱼撞裂船尾木板，冰冷海水灌湿了整条救生艇！', effects: { hullHp: -24, playerHp: -12, playerSanity: -8 }, sfx: 'creak' }
        ]
      }
    ]
  },
  {
    id: 'night_siren_hymn',
    title: '雾中人鱼哼唱',
    phase: 'night',
    nature: 'hallucination',
    visual: 'fog_figure',
    weight: 16,
    cooldownDays: 4,
    maxOccurrences: 99,
    conditions: { minDay: 4 },
    description: '漆黑雾幕后飘来温柔空灵的哼唱——声音竟像极了你最挂念的那个人，催你跳进水里。',
    clues: {
      catReaction: 'hiss',
      compassBehavior: 'spinning',
      flashlightResult: '灯光下水面空无一人，只有翻腾的黑泡。',
      detailHint: '别听、别看，压住脑海里的幻觉！'
    },
    choices: [
      {
        id: 'siren_radio',
        label: '开启短波电台',
        requiredItem: 'radio',
        requiresWorkingTool: true,
        outcomes: [
          { weight: 100, text: '沙沙白噪音彻底撕碎了诡异哼唱，你的神智立刻清醒！', effects: { playerSanity: 8, damageTool: { id: 'radio', amount: 12 } }, sfx: 'radio' }
        ]
      },
      {
        id: 'siren_sedative',
        label: '服用镇静剂',
        requiredItem: 'sedative',
        outcomes: [
          { weight: 100, text: '镇静剂压住了心跳，诱惑的低语再也钻不进脑海。', effects: { removeItems: { sedative: 1 }, playerSanity: 20 }, sfx: 'heal' }
        ]
      },
      {
        id: 'siren_listen',
        label: '闭眼聆听',
        outcomes: [
          { weight: 100, text: '醒来时你半个身子已经挂在船舷外，冰水呛进肺里，理智骤跌！', effects: { playerHp: -14, playerSanity: -22, gaze: 10 }, sfx: 'scare' }
        ]
      }
    ]
  },
  {
    id: 'night_whirlpool',
    title: '无底海漩',
    phase: 'night',
    nature: 'physical',
    visual: 'storm',
    weight: 15,
    cooldownDays: 4,
    maxOccurrences: 99,
    conditions: { minDay: 5 },
    description: '船下海水骤然顺时针塌陷，发出巨兽吞咽般的轰鸣，救生艇疯狂打转！',
    choices: [
      {
        id: 'whirl_anchor',
        label: '抛下重铁锚',
        requiredItem: 'anchor',
        requiresWorkingTool: true,
        outcomes: [
          { weight: 100, text: '铁链绷得笔直，木船硬生生卡在漩涡外沿逃过一劫！', effects: { hullHp: -6, damageTool: { id: 'anchor', amount: 22 } }, sfx: 'creak' }
        ]
      },
      {
        id: 'whirl_compass',
        label: '使用铜罗盘',
        requiredItem: 'compass',
        requiresWorkingTool: true,
        outcomes: [
          { weight: 75, text: '你顺着离心暗流猛划十余桨，惊险甩开了涡心！', effects: { playerHunger: -10, damageTool: { id: 'compass', amount: 14 } }, sfx: 'splash' },
          { weight: 25, text: '虽然逃出漩涡，但船板被暗流扭得咯吱直响！', effects: { hullHp: -16, playerHunger: -8 }, sfx: 'creak' }
        ]
      },
      {
        id: 'whirl_sleep',
        label: '拼命舀水硬撑',
        outcomes: [
          { weight: 100, text: '整条船在漩涡里转了整整半小时，船体严重受损，物资也被卷走！', effects: { hullHp: -26, playerHp: -14, removeItems: { scrap: 1 } }, sfx: 'scare' }
        ]
      }
    ]
  },
  {
    id: 'night_mimic_chest',
    title: '箱子张开了嘴',
    phase: 'night',
    nature: 'impostor',
    visual: 'chest_mimic',
    weight: 28,
    cooldownDays: 5,
    maxOccurrences: 4,
    isUrgent: true,
    conditions: { minDay: 3, requiredFlags: ['mimic_ready'] },
    description: '那只几天没拆的漂流木箱半夜自己弹开了盖——里面没有物资，只有两排雪白人牙和湿滑长舌！',
    choices: [
      {
        id: 'mimic_harpoon',
        label: '使用鱼叉枪',
        requiredItem: 'harpoon_gun',
        requiresWorkingTool: true,
        outcomes: [
          { weight: 100, text: '鱼叉把拟态怪钉死在船舷，它吐出两罐完好肉罐头后化水逃遁！', effects: { addItems: { canned_food: 2 }, removeFlags: ['mimic_ready'], damageTool: { id: 'harpoon_gun', amount: 18 } }, sfx: 'gunshot' }
        ]
      },
      {
        id: 'mimic_flash',
        label: '打开手电筒',
        requiredItem: 'flashlight',
        requiresWorkingTool: true,
        outcomes: [
          { weight: 100, text: '怪箱被强光照得痉挛抽搐，啪嗒一声翻进黑海！', effects: { removeFlags: ['mimic_ready'], damageTool: { id: 'flashlight', amount: 16 } }, sfx: 'splash' }
        ]
      },
      {
        id: 'mimic_kick',
        label: '飞脚踹下海',
        outcomes: [
          { weight: 100, text: '怪箱咬破你的鞋帮扯下一大块皮肉才滚进海里！', effects: { playerHp: -24, playerInfection: 1, removeFlags: ['mimic_ready'] }, sfx: 'scare' }
        ]
      }
    ]
  },
  {
    id: 'night_fog_whisper',
    title: '船底敲门声',
    phase: 'night',
    nature: 'hallucination',
    visual: 'none',
    weight: 16,
    cooldownDays: 3,
    maxOccurrences: 99,
    conditions: { minDay: 2 },
    description: '“咚、咚、咚。”有人就在你脚底那层薄木板下面，礼貌地敲了三下船底。',
    choices: [
      {
        id: 'knock_back',
        label: '回敲三下',
        outcomes: [
          { weight: 45, text: '水下传来一声愉悦的低笑，一件闪亮工具浮上了船边……', effects: { addItems: { duct_tape: 1 }, gaze: 10, playerSanity: -8 }, sfx: 'sonar' },
          { weight: 55, text: '回敲刚落，整块船底突然被一股巨力顶得剧烈震颤！', effects: { hullHp: -18, playerSanity: -14, gaze: 12 }, sfx: 'scare' }
        ]
      },
      {
        id: 'knock_flash',
        label: '打开手电筒',
        requiredItem: 'flashlight',
        requiresWorkingTool: true,
        outcomes: [
          { weight: 100, text: '光束照出一张贴在船底的惨白人脸，它眨了下眼便飞速沉没了。', effects: { playerSanity: -6, damageTool: { id: 'flashlight', amount: 10 } }, sfx: 'scare' }
        ]
      },
      {
        id: 'knock_sleep',
        label: '当没听见，闭眼入睡',
        outcomes: [
          { weight: 100, text: '敲门声耐心地重复了整整六十分钟，在黎明前停了下来。', effects: { playerSanity: -6 } }
        ]
      }
    ]
  },
  {
    id: 'night_phantom_radio',
    title: '明天的求救录音',
    phase: 'night',
    nature: 'hallucination',
    visual: 'none',
    weight: 14,
    cooldownDays: 5,
    maxOccurrences: 3,
    conditions: { minDay: 4, requiredItems: ['radio'] },
    description: '没插电的短波电台亮起绿灯，沙沙声里传出你自己的哭喊：“别睡！它在第……天吃了我们！”',
    choices: [
      {
        id: 'phantom_tune',
        label: '逆向追踪信号源',
        requiredItem: 'radio',
        requiresWorkingTool: true,
        outcomes: [
          { weight: 65, text: '你借着异常回波把真实求救信号放大了数倍！', effects: { signal: 18, playerSanity: -8, gaze: 6, damageTool: { id: 'radio', amount: 14 } }, sfx: 'radio' },
          { weight: 35, text: '电流烧焦手指，但收到了前船长留下的残页频段！', effects: { addItems: { log_page_2: 1 }, playerSanity: -12, playerHp: -6 }, sfx: 'sonar' }
        ]
      },
      {
        id: 'phantom_sleep',
        label: '用布盖住电台入睡',
        outcomes: [
          { weight: 100, text: '录音在毛毯下闷闷地循环了一夜，天亮后指针彻底停摆。', effects: { playerSanity: -10 } }
        ]
      }
    ]
  },
  {
    id: 'night_leech_rain',
    title: '黑蛭骤雨',
    phase: 'night',
    nature: 'physical',
    visual: 'storm',
    weight: 14,
    cooldownDays: 5,
    maxOccurrences: 4,
    conditions: { minDay: 5 },
    description: '天空啪嗒啪嗒砸下冰冷滑腻的东西——借闪电一看，全是扭动的漆黑海蛭！',
    choices: [
      {
        id: 'leech_tarp',
        label: '撑起黑伞油布',
        requiredItem: 'tarp',
        requiresWorkingTool: true,
        outcomes: [
          { weight: 100, text: '滑腻的虫体顺着油布滑进海里，船舱安然无恙，还顺手抓了点鱼饵！', effects: { addItems: { bait: 2 }, damageTool: { id: 'tarp', amount: 16 } }, sfx: 'splash' }
        ]
      },
      {
        id: 'leech_endure',
        label: '徒手拍打硬撑',
        outcomes: [
          { weight: 100, text: '浑身被叮咬出大片红肿血点，又痛又恶心！', effects: { playerHp: -14, playerInfection: 1, playerSanity: -10 }, sfx: 'scare' }
        ]
      }
    ]
  },
  {
    id: 'night_floating_lanterns',
    title: '幽蓝海灯阵',
    phase: 'night',
    nature: 'neutral',
    visual: 'none',
    weight: 14,
    cooldownDays: 6,
    maxOccurrences: 3,
    conditions: { minDay: 4 },
    description: '成百上千盏幽蓝水灯静静漂过黑海，每一盏灯芯里都封着一枚陈旧铜币与船员铭牌。',
    choices: [
      {
        id: 'lantern_net',
        label: '使用抄网',
        requiredItem: 'fishing_net',
        requiresWorkingTool: true,
        outcomes: [
          { weight: 65, text: '灯座里藏着干电池和一卷漂流瓶信纸！水灯温顺地散开了。', effects: { addItems: { battery: 1, message_bottle: 1 }, playerSanity: 4, damageTool: { id: 'fishing_net', amount: 10 } }, sfx: 'heal' },
          { weight: 35, text: '铭牌上赫然刻着你的名字——日期是 1991 年！', effects: { playerSanity: -16, gaze: 10 }, sfx: 'scare' }
        ]
      },
      {
        id: 'lantern_watch',
        label: '静静目送它们远去',
        outcomes: [
          { weight: 100, text: '幽蓝光海让人奇异地平静下来，紧绷的神经松弛不少。', effects: { playerSanity: 12, gaze: -4 }, sfx: 'heal' }
        ]
      }
    ]
  },
  {
    id: 'night_mirror_water',
    title: '镜面黑海',
    phase: 'night',
    nature: 'hallucination',
    visual: 'shadow_crew',
    weight: 14,
    cooldownDays: 5,
    maxOccurrences: 4,
    conditions: { minDay: 6, maxPlayerSanity: 65 },
    description: '大风骤停，黑海平得像一面梳妆镜。你低头看去——水里的“你”没有眨眼，正慢慢抬起手。',
    choices: [
      {
        id: 'mirror_flash',
        label: '打开手电筒',
        requiredItem: 'flashlight',
        requiresWorkingTool: true,
        outcomes: [
          { weight: 100, text: '光斑打破水面镜象，倒影惊恐缩回水底，海浪重新涌动。', effects: { playerSanity: 10, damageTool: { id: 'flashlight', amount: 12 } } }
        ]
      },
      {
        id: 'mirror_sedative',
        label: '服用镇静剂',
        requiredItem: 'sedative',
        outcomes: [
          { weight: 100, text: '幻视迅速褪去，你安稳睡到了天亮。', effects: { removeItems: { sedative: 1 }, playerSanity: 24 }, sfx: 'heal' }
        ]
      },
      {
        id: 'mirror_touch',
        label: '伸手碰一碰倒影',
        outcomes: [
          { weight: 100, text: '冰冷的掌心反手攥住你的手腕猛拽！你拼命挣脱，心神大乱！', effects: { playerHp: -12, playerSanity: -22, gaze: 14 }, sfx: 'scare' }
        ]
      }
    ]
  },
  {
    id: 'night_sunken_bell',
    title: '海底青铜钟鸣',
    phase: 'night',
    nature: 'hallucination',
    visual: 'blood_moon',
    weight: 14,
    cooldownDays: 5,
    maxOccurrences: 4,
    conditions: { minDay: 7, minGaze: 25 },
    description: '万米海沟深处传来一声宏大沉闷的铜钟巨响，木船震得嗡嗡发抖，耳膜隐隐渗血。',
    choices: [
      {
        id: 'bell_sonar',
        label: '拿出青铜声呐核',
        requiredItem: 'sonar_core',
        outcomes: [
          { weight: 100, text: '声呐核吸收了钟波，反而为你指明了一丝雾墙薄弱方向！', effects: { addFlags: ['heading_shore'], playerSanity: 10, signal: 10 }, sfx: 'sonar' }
        ]
      },
      {
        id: 'bell_sedative',
        label: '服用镇静剂',
        requiredItem: 'sedative',
        outcomes: [
          { weight: 100, text: '你安稳熬过了震耳欲聋的深海钟鸣。', effects: { removeItems: { sedative: 1 }, playerSanity: 16 }, sfx: 'heal' }
        ]
      },
      {
        id: 'bell_endure',
        label: '捂耳硬扛',
        outcomes: [
          { weight: 100, text: '耳鸣持续到天亮，太阳穴像被铁钉敲打一样剧痛！', effects: { playerSanity: -16, playerHp: -8, gaze: 10 }, sfx: 'sonar' }
        ]
      }
    ]
  },
  {
    id: 'night_sleep_killer',
    title: '【二周目异变】船尾白刃',
    phase: 'night',
    nature: 'impostor',
    visual: 'sleep_killer',
    weight: 22,
    cooldownDays: 6,
    maxOccurrences: 3,
    conditions: { minDay: 4, minRunCount: 1 },
    description: '半梦半醒间，一团惨白人形无声伏在船尾，沾满海泥的锈刀正慢慢贴近你的咽喉！',
    choices: [
      {
        id: 'killer_harpoon',
        label: '使用鱼叉枪',
        requiredItem: 'harpoon_gun',
        requiresWorkingTool: true,
        outcomes: [
          { weight: 100, text: '钢叉狠狠扎透白影肩胛！它丢下一份【达米安残页 III】翻身遁入黑雾！', effects: { addItems: { log_page_3: 1 }, damageTool: { id: 'harpoon_gun', amount: 22 }, playerSanity: 6 }, sfx: 'gunshot' }
        ]
      },
      {
        id: 'killer_flash',
        label: '打开手电筒',
        requiredItem: 'flashlight',
        requiresWorkingTool: true,
        outcomes: [
          { weight: 100, text: '强光瞬间逼退白影，甲板上只留下一排湿冷的赤脚印。', effects: { damageTool: { id: 'flashlight', amount: 20 } }, sfx: 'scare' }
        ]
      },
      {
        id: 'killer_sleep',
        label: '来不及睁眼',
        outcomes: [
          { weight: 100, text: '胸口挨了一道深可见骨的划伤！你剧痛惊醒，白影已消失不见！', effects: { playerHp: -34, playerInfection: 1, playerSanity: -16 }, sfx: 'scare' }
        ]
      }
    ]
  },
  {
    id: 'night_cannibal_tempt',
    title: '极饥低语',
    phase: 'night',
    nature: 'hallucination',
    visual: 'none',
    weight: 18,
    cooldownDays: 7,
    maxOccurrences: 2,
    conditions: { minDay: 5, maxPlayerHunger: 24, anyCrewAlive: true },
    targetCrew: 'random',
    description: '胃袋绞痛得发黑。月光下熟睡的{CREW}近在咫尺，你脑海里突然冒出一个可怕的念头……',
    choices: [
      {
        id: 'resist_cannibal',
        label: '咬破舌尖清醒过来',
        outcomes: [
          { weight: 100, text: '铁锈血味把你拉回人间。你死死攥住船板熬到天亮。', effects: { playerHp: -4, playerSanity: 10 } }
        ]
      },
      {
        id: 'commit_cannibal',
        label: '趁黑摸出小刀……',
        outcomes: [
          { weight: 100, text: '天亮时船头空了。你的肚子不再叫了，可船上从此再也没有第二道呼吸声。', effects: { killTargetCrew: '在极度饥荒之夜被你残忍杀害', addFlags: ['committed_cannibalism'], playerHunger: 75, playerSanity: -46, gaze: 26, paranoia: 40 }, sfx: 'scare' }
        ]
      }
    ]
  },
  {
    id: 'night_freighter_pass',
    title: '雾边货轮探照灯',
    phase: 'night',
    nature: 'rescue',
    visual: 'rescue_ship',
    weight: 16,
    cooldownDays: 5,
    maxOccurrences: 4,
    conditions: { minDay: 6 },
    description: '百米外浓雾被雪亮探照灯划开！一艘远洋货轮的剪影正隆隆驶过！',
    choices: [
      {
        id: 'freighter_flare',
        label: '发射信号弹',
        requiredItem: 'flare_ammo',
        outcomes: [
          { weight: 100, text: '赤红火球撕裂雾空！货轮拉响三声回礼长笛并拍发电报通报了你的坐标！', effects: { removeItems: { flare_ammo: 1 }, signal: 32, addFlags: ['heading_shore'], playerSanity: 14 }, sfx: 'gunshot' }
        ]
      },
      {
        id: 'freighter_radio',
        label: '开启短波电台',
        requiredItem: 'radio',
        requiresWorkingTool: true,
        outcomes: [
          { weight: 100, text: '“收到沉钟号微弱呼救，已转发海岸警卫队！”求救信号大幅增强！', effects: { signal: 24, playerSanity: 10, damageTool: { id: 'radio', amount: 15 } }, sfx: 'radio' }
        ]
      },
      {
        id: 'freighter_flash',
        label: '打开手电筒',
        requiredItem: 'flashlight',
        requiresWorkingTool: true,
        outcomes: [
          { weight: 65, text: '货轮甲板有人朝你挥灯回应，定位信号提高了不少！', effects: { signal: 14, damageTool: { id: 'flashlight', amount: 14 } } },
          { weight: 35, text: '雾太厚了，手电光没能穿过去，货轮渐行渐远。', effects: { playerSanity: -6, damageTool: { id: 'flashlight', amount: 12 } } }
        ]
      },
      {
        id: 'freighter_shout',
        label: '声嘶力竭大喊',
        outcomes: [
          { weight: 100, text: '引擎轰鸣淹没了你的呼救，海面重新归于死寂。', effects: { playerSanity: -10 } }
        ]
      }
    ]
  },
  {
    id: 'night_ghost_ship',
    title: '无灯幽灵货船',
    phase: 'night',
    nature: 'impostor',
    visual: 'ghost_ship',
    weight: 16,
    cooldownDays: 5,
    maxOccurrences: 4,
    conditions: { minDay: 16, minGaze: 35 },
    description: '一艘锈迹斑斑的老货船毫无声息地滑到船边，船体一盏灯都没开，甲板上站满沉默人影。',
    clues: {
      catReaction: 'hiss',
      compassBehavior: 'spinning',
      flashlightResult: '手电扫过船舷——斑驳漆字写着：SS LONGNIGHT · 1991！',
      detailHint: '绝不要对无声无灯的船求救或登船！'
    },
    choices: [
      {
        id: 'ghost_signal_trap',
        label: '靠近并登船',
        requiredItem: 'flashlight',
        outcomes: [
          { weight: 100, text: '舷梯自己放了下来。踏上甲板瞬间，铁门在身后轰然反锁……', effects: { triggerEnding: 'E08_GHOST_SHIP_SHIFT' }, sfx: 'scare' }
        ]
      },
      {
        id: 'ghost_hide',
        label: '熄灯伏低，屏住呼吸',
        outcomes: [
          { weight: 100, text: '老货船幽灵般擦舷驶过，甲板上数十双苍白眼睛齐刷刷转向别处。好险！', effects: { playerSanity: -4, gaze: -4 } }
        ]
      },
      {
        id: 'ghost_compass',
        label: '使用铜罗盘',
        requiredItem: 'compass',
        requiresWorkingTool: true,
        outcomes: [
          { weight: 100, text: '你果断调转船头避开它的尾流，远离了深渊暗流。', effects: { addFlags: ['heading_shore'], playerSanity: 6, damageTool: { id: 'compass', amount: 10 } } }
        ]
      }
    ]
  },
  {
    id: 'night_kraken_toll',
    title: '深海巨鱿索债',
    phase: 'night',
    nature: 'physical',
    visual: 'kraken',
    weight: 18,
    cooldownDays: 5,
    maxOccurrences: 99,
    conditions: { minDay: 14, minDanger: 2 },
    description: '数条水桶粗的漆黑触须轰然绞住木船，水面裂开一只餐桌大的冷绿巨瞳！',
    choices: [
      {
        id: 'kraken_anchor',
        label: '抛下重铁锚',
        requiredItem: 'anchor',
        requiresWorkingTool: true,
        outcomes: [
          { weight: 100, text: '铁锚精准砸碎深海巨瞳！剧痛让巨鱿松开触须沉回深渊！', effects: { damageTool: { id: 'anchor', amount: 38 }, addItems: { raw_fish: 2 }, addFlags: ['survived_kraken'], danger: -1 }, sfx: 'splash' }
        ]
      },
      {
        id: 'kraken_harpoon',
        label: '使用鱼叉枪',
        requiredItem: 'harpoon_gun',
        requiresWorkingTool: true,
        outcomes: [
          { weight: 100, text: '墨汁喷满船板，巨鱿吃痛退去，但船舷也被绞断数根木肋！', effects: { hullHp: -22, damageTool: { id: 'harpoon_gun', amount: 34 }, addFlags: ['survived_kraken'], addItems: { raw_fish: 1 } }, sfx: 'gunshot' }
        ]
      },
      {
        id: 'kraken_food',
        label: '抛出两份罐头',
        requiredItem: 'canned_food',
        outcomes: [
          { weight: 100, text: '触须卷走罐头，缓缓沉回了墨黑海面。', effects: { removeItems: { canned_food: 2 }, gaze: 8 }, sfx: 'splash' }
        ]
      },
      {
        id: 'kraken_sleep',
        label: '束手无策',
        outcomes: [
          { weight: 65, text: '木船像火柴盒般发出恐怖脆响，你浑身是血险些被触须拖入黑海！', effects: { hullHp: -46, playerHp: -34, playerSanity: -22, nextDayApDelta: -1 }, sfx: 'scare' },
          { weight: 35, text: '没有铁锚与武器，十二条黑触须齐齐扣死船舷，将你们拖入无底深渊！', effects: { triggerEnding: 'E18_DEBT_COLLECTED' }, sfx: 'scare' }
        ]
      }
    ]
  },
  {
    id: 'night_abyss_whale',
    title: '船底巨鲸翻身',
    phase: 'night',
    nature: 'neutral',
    visual: 'none',
    weight: 15,
    cooldownDays: 5,
    maxOccurrences: 4,
    conditions: { minDay: 3 },
    description: '一条长满荧光藤壶的古老巨鲸贴着船底缓缓浮过，长鸣震得水花四溅。',
    choices: [
      {
        id: 'whale_listen',
        label: '静静把手浸进温热海水中',
        outcomes: [
          { weight: 70, text: '悠长鲸鸣奇异地安抚了恐慌，尾流还托起一只漂流补给袋！', effects: { playerSanity: 14, addItems: { canned_food: 1, fresh_water: 1 } }, sfx: 'heal' },
          { weight: 30, text: '鲸尾掀起的涌浪把船顶歪，但并无恶意。', effects: { hullHp: -8, playerSanity: 8 }, sfx: 'splash' }
        ]
      },
      {
        id: 'whale_net',
        label: '使用抄网',
        requiredItem: 'fishing_net',
        requiresWorkingTool: true,
        outcomes: [
          { weight: 100, text: '捞起两条跟在鲸腹旁的小海鱼和几份鱼饵！', effects: { addItems: { raw_fish: 2, bait: 2 }, damageTool: { id: 'fishing_net', amount: 10 } }, sfx: 'splash' }
        ]
      }
    ]
  },
  {
    id: 'night_survivor_sos',
    title: '另一艘救生艇的杂音',
    phase: 'night',
    nature: 'neutral',
    visual: 'none',
    weight: 15,
    cooldownDays: 6,
    maxOccurrences: 3,
    conditions: { minDay: 4, requiredItems: ['radio'] },
    description: '电台里断断续续传来另一个幸存者的喘息：“喂？有人在吗……别相信月亮……”',
    choices: [
      {
        id: 'sos_reply',
        label: '回话交换方位与情报',
        requiredItem: 'radio',
        requiresWorkingTool: true,
        outcomes: [
          { weight: 60, text: '对方报出了一段避雾航向，你的求救信号和士气大涨！', effects: { signal: 14, playerSanity: 10, addFlags: ['heading_shore'], damageTool: { id: 'radio', amount: 12 } }, sfx: 'radio' },
          { weight: 40, text: '信号突然被湿滑喘息声吞没——对面发出了和你一模一样的笑声！', effects: { playerSanity: -14, gaze: 8, damageTool: { id: 'radio', amount: 12 } }, sfx: 'scare' }
        ]
      },
      {
        id: 'sos_quiet',
        label: '只听不说，保存电量',
        outcomes: [
          { weight: 100, text: '对方在杂音中消失了，但你记住了它提到的雾墙弱点。', effects: { signal: 6 } }
        ]
      }
    ]
  },
  {
    id: 'night_music_box',
    title: '藤壶八音盒',
    phase: 'night',
    nature: 'hallucination',
    visual: 'none',
    weight: 15,
    cooldownDays: 5,
    maxOccurrences: 3,
    conditions: { minDay: 3 },
    description: '雾中漂来一只自行发条旋转的铜八音盒，走调的摇篮曲在黑海上传得很远。',
    choices: [
      {
        id: 'mbox_open',
        label: '捞起来拆开看看',
        outcomes: [
          { weight: 55, text: '底座夹层里藏着一卷防水胶带和干电池，乐声戛然而止。', effects: { addItems: { duct_tape: 1, battery: 1 } }, sfx: 'heal' },
          { weight: 45, text: '打开盖子竟飞出一股冰冷黑雾，刺耳童谣在脑海里回荡整夜！', effects: { playerSanity: -16, gaze: 10 }, sfx: 'scare' }
        ]
      },
      {
        id: 'mbox_smash',
        label: '抛下重铁锚',
        requiredItem: 'anchor',
        requiresWorkingTool: true,
        outcomes: [
          { weight: 100, text: '铜盒碎成废铁零件，烦人的曲子终于彻底闭嘴了。', effects: { addItems: { scrap: 2 }, playerSanity: 6, damageTool: { id: 'anchor', amount: 8 } }, sfx: 'creak' }
        ]
      },
      {
        id: 'mbox_ignore',
        label: '任它漂走',
        outcomes: [
          { weight: 100, text: '走调的旋律慢慢融进了海浪声。', effects: { playerSanity: -4 } }
        ]
      }
    ]
  },
  {
    id: 'night_green_fog',
    title: '磷光毒雾',
    phase: 'night',
    nature: 'physical',
    visual: 'fog_figure',
    weight: 15,
    cooldownDays: 4,
    maxOccurrences: 5,
    conditions: { minDay: 4 },
    description: '海面涌起一层泛着惨绿磷光的厚重海雾，吸进一口喉咙就火辣辣地发痒！',
    choices: [
      {
        id: 'gfog_scuba',
        label: '戴上潜水装备',
        requiredItem: 'scuba',
        requiresWorkingTool: true,
        outcomes: [
          { weight: 100, text: '氧气面罩隔绝了剧毒磷雾，你甚至借机看清了水面漂着的急救绷带！', effects: { addItems: { bandage: 1 }, damageTool: { id: 'scuba', amount: 14 } }, sfx: 'heal' }
        ]
      },
      {
        id: 'gfog_tarp',
        label: '拉起黑伞油布',
        requiredItem: 'tarp',
        requiresWorkingTool: true,
        outcomes: [
          { weight: 100, text: '厚实油布挡住了大半毒雾，安然度过。', effects: { playerHp: -4, damageTool: { id: 'tarp', amount: 14 } } }
        ]
      },
      {
        id: 'gfog_endure',
        label: '用湿袖子硬扛',
        outcomes: [
          { weight: 100, text: '咳嗽了半宿，胸口闷痛发烧！', effects: { playerHp: -12, playerInfection: 1, playerSanity: -8 } }
        ]
      }
    ]
  },
  {
    id: 'night_lost_compass_echo',
    title: '指针倒转之夜',
    phase: 'night',
    nature: 'neutral',
    visual: 'none',
    weight: 14,
    cooldownDays: 5,
    maxOccurrences: 4,
    conditions: { minDay: 3 },
    description: '今夜海风诡异地同时从四面八方吹来，连星光都被吸进海面。你必须决定往哪边划。',
    choices: [
      {
        id: 'dir_compass',
        label: '使用铜罗盘',
        requiredItem: 'compass',
        requiresWorkingTool: true,
        outcomes: [
          { weight: 100, text: '罗盘稳稳指明洋流外侧！天亮时海雾明显变薄，靠近航道了！', effects: { addFlags: ['heading_shore'], signal: 10, playerSanity: 6, damageTool: { id: 'compass', amount: 10 } }, sfx: 'heal' }
        ]
      },
      {
        id: 'dir_bottle',
        label: '投下漂流瓶',
        requiredItem: 'message_bottle',
        outcomes: [
          { weight: 100, text: '玻璃瓶被洋流飞速卷向远方，你跟着这股暖流稳稳漂了一夜。', effects: { removeItems: { message_bottle: 1 }, lettersSentDelta: 1, signal: 12, addFlags: ['heading_shore'] }, sfx: 'splash' }
        ]
      },
      {
        id: 'dir_drift',
        label: '收桨随波逐流',
        outcomes: [
          { weight: 50, text: '暗流把船带进了黑潮更深处，夜色冷得刺骨。', effects: { addFlags: ['heading_deep'], gaze: 8 } },
          { weight: 50, text: '天亮时船边卡着一块厚木板和废铁！', effects: { addItems: { scrap: 2 } } }
        ]
      }
    ]
  },

  // ==========================================================================
  // ENDING CLIMAX NIGHT EVENTS (5 Major Story Endings!)
  // ==========================================================================
  {
    id: 'night_coast_guard_patrol',
    title: '海岸警卫队巡逻艇',
    phase: 'night',
    nature: 'rescue',
    visual: 'coast_guard',
    weight: 45,
    cooldownDays: 3,
    maxOccurrences: 3,
    isUrgent: true,
    conditions: { minDay: 24, minSignal: 90 },
    description: '红蓝爆闪灯刺透浓雾，高音喇叭回荡海面：“沉钟号幸存者！请发射信号确认方位！”',
    choices: [
      {
        id: 'cg_flare',
        label: '发射信号弹',
        requiredItem: 'flare_ammo',
        outcomes: [
          { weight: 100, text: '红光照亮整片盲海！巡逻艇靠舷放下救生网，你们终于逃出生天！', effects: { removeItems: { flare_ammo: 1 }, triggerEnding: 'E05_SILENT_COAST_GUARD' }, sfx: 'gunshot' }
        ]
      },
      {
        id: 'cg_radio',
        label: '开启短波电台',
        requiredItem: 'radio',
        requiresWorkingTool: true,
        outcomes: [
          { weight: 100, text: '雷达精准锁定你们的木船！探照灯瞬间将绝望驱散！', effects: { triggerEnding: 'E05_SILENT_COAST_GUARD' }, sfx: 'radio' }
        ]
      },
      {
        id: 'cg_wait',
        label: '继续漂流',
        outcomes: [
          { weight: 100, text: '你关掉光源目送巡逻艇驶离。盲海深处的秘密还没结束。', effects: { signal: -15, playerSanity: 4 } }
        ]
      }
    ]
  },
  {
    id: 'night_company_recovery',
    title: 'HSM 黑色回收船',
    phase: 'night',
    nature: 'rescue',
    visual: 'company_ship',
    weight: 34,
    cooldownDays: 4,
    maxOccurrences: 2,
    isUrgent: true,
    conditions: { minDay: 18, requiredItems: ['blackbox'] },
    description: '漆黑钢船破雾逼近，广播冰冷响起：“大副，交出加密黑匣子，公司立即接你返航。”',
    choices: [
      {
        id: 'comp_handover',
        label: '交出黑匣子登船',
        requiredItem: 'blackbox',
        outcomes: [
          { weight: 100, text: '武装人员接过黑匣子，随后船舱铁门在你身后沉重落锁……', effects: { triggerEnding: 'E06_COMPANY_RECOVERY' }, sfx: 'creak' }
        ]
      },
      {
        id: 'comp_hide',
        label: '绝不交出！熄灯潜入浓雾',
        outcomes: [
          { weight: 100, text: '探照灯擦着船边扫过，你死死抱住黑匣子躲进雾障深处。', effects: { playerSanity: 8, addFlags: ['refused_company'] } }
        ]
      }
    ]
  },
  {
    id: 'night_lighthouse_breakthrough',
    title: '雾墙裂隙与灯塔',
    phase: 'night',
    nature: 'rescue',
    visual: 'lighthouse',
    weight: 45,
    cooldownDays: 3,
    maxOccurrences: 3,
    isUrgent: true,
    conditions: { minDay: 26, requiredItems: ['sea_chart'], requiredFlags: ['motor_ready'] },
    description: '雾墙突然裂出一道狭长海道，远方真实海岸的金色灯塔正缓缓旋转！马达已全速轰鸣！',
    choices: [
      {
        id: 'lh_charge',
        label: '冲向灯塔',
        outcomes: [
          { weight: 100, text: '应急马达咆哮着撕开黑潮雾墙！身后触须扑了个空，你们自己杀出了盲海！', effects: { triggerEnding: 'E07_BREAK_THE_FOG' }, sfx: 'sonar' }
        ]
      },
      {
        id: 'lh_stay',
        label: '留在海上',
        outcomes: [
          { weight: 100, text: '你压下油门看着灯塔隐入云雾，决意彻底终结海底契约。', effects: { playerSanity: 6 } }
        ]
      }
    ]
  },
  {
    id: 'night_abyssal_call',
    title: '归渊之邀',
    phase: 'night',
    nature: 'hallucination',
    visual: 'blood_moon',
    weight: 34,
    cooldownDays: 4,
    maxOccurrences: 3,
    isUrgent: true,
    conditions: { minDay: 20, minGaze: 85 },
    description: '整片黑海化作静止的暗红星镜，温柔宏大的合唱自海底涌起：“放下船桨，回家吧。”',
    choices: [
      {
        id: 'abyss_accept',
        label: '解下救生衣，迈入黑海',
        outcomes: [
          { weight: 100, text: '寒冷与饥饿瞬间消散。盲海迎来了它新的守望者。', effects: { triggerEnding: 'E09_ABYSSAL_HYMN' }, sfx: 'sonar' }
        ]
      },
      {
        id: 'abyss_resist',
        label: '咬牙掐痛自己拒绝呼唤',
        outcomes: [
          { weight: 100, text: '你狠狠咬破嘴唇，挣脱了甜美的溺亡诱惑！', effects: { playerHp: -10, playerSanity: -10, gaze: -18 }, sfx: 'scare' }
        ]
      }
    ]
  },
  {
    id: 'night_the_one_awakens',
    title: '终局：深渊核心升海',
    phase: 'night',
    nature: 'physical',
    visual: 'the_one',
    weight: 90,
    cooldownDays: 2,
    maxOccurrences: 3,
    isUrgent: true,
    conditions: { minDay: 30, requiredItems: ['blackbox', 'sonar_core'] },
    description: '整片盲海轰然分开，缠满青铜锁链的深渊巨瞳浮出水面！这是切断百年契约的唯一瞬间！',
    choices: [
      {
        id: 'broadcast_antiphase',
        label: '将声呐核接入电台',
        requiredItem: 'radio',
        requiresWorkingTool: true,
        outcomes: [
          { weight: 100, text: '青白电弧撕裂百年盲雾！海底青铜契约在剧烈共振中彻底崩碎，真实的黎明降临了！', effects: { triggerEnding: 'E10_DAWN_BREAKER' }, sfx: 'sonar' }
        ]
      },
      {
        id: 'the_one_flee',
        label: '拼死划离',
        outcomes: [
          { weight: 100, text: '巨浪拍碎了半边船舷，但你死死守住核心逃入浓雾，静待下一次契机！', effects: { hullHp: -24, playerSanity: -14 }, sfx: 'scare' }
        ]
      }
    ]
  },

  // ==========================================================================
  // MULTI-DAY CAUSAL CHAINS: MESSAGE BOTTLES & SEAGULLS (4 Events)
  // ==========================================================================
  {
    id: 'day_bottle_echo_supply',
    title: '漂流瓶的回音浮标！',
    phase: 'day',
    nature: 'rescue',
    visual: 'none',
    weight: 34,
    cooldownDays: 5,
    maxOccurrences: 2,
    conditions: { minDay: 5, minLettersSent: 1 },
    description: '雾里漂来一只绑着橙色防水布的补给浮标！纸条上潦草写着：“捡到你的漂流瓶了！我们进不去浓雾，先顺洋流放些补给，再扔一瓶确定你还在！”',
    choices: [
      {
        id: 'bottle_claim_buoy',
        label: '拉上浮标，收下全部补给！',
        outcomes: [
          {
            weight: 100,
            text: '防水布里塞着肉罐头、淡水、一颗信号弹和一只空瓶！你终于和雾外的活人搭上线了！',
            effects: {
              addItems: { canned_food: 1, fresh_water: 1, flare_ammo: 1, message_bottle: 1 },
              addFlags: ['bottle_trawler_alerted', 'heading_shore'],
              signal: 18,
              playerSanity: 14
            },
            sfx: 'heal'
          }
        ]
      }
    ]
  },
  {
    id: 'night_bottle_trawler_visit',
    title: '顺瓶而来的夜航渔船',
    phase: 'night',
    nature: 'rescue',
    visual: 'rescue_ship',
    weight: 38,
    cooldownDays: 6,
    maxOccurrences: 2,
    conditions: { minDay: 11, minLettersSent: 2, requiredFlags: ['bottle_trawler_alerted'] },
    description: '温暖的暖黄船灯劈开雾幕！一艘老拖网渔船顺着你寄出的漂流瓶摸到了雾边，老船长挥手喊道：“小子！我们把你的坐标报给警卫队了，需要什么赶紧接住！”',
    choices: [
      {
        id: 'trawler_supply',
        label: '接过海图、急救箱与罐头',
        outcomes: [
          {
            weight: 100,
            text: '渔船抛来沉甸甸的补给袋：急救箱、肉罐头和《暗流海图》！老船长冲你鸣笛三声驶出浓雾。',
            effects: {
              addItems: { medkit: 1, canned_food: 2, sea_chart: 1 },
              signal: 24,
              playerSanity: 18
            },
            sfx: 'heal'
          }
        ]
      },
      {
        id: 'trawler_tow',
        label: '请他把你们拉近警卫队航道！',
        outcomes: [
          {
            weight: 100,
            text: '拖索拉着救生艇冲出数海里黑雾！电台求救信号猛增，离海岸警卫队巡逻区只有一步之遥！',
            effects: {
              signal: 42,
              addFlags: ['heading_shore'],
              repairHull: 16,
              playerSanity: 16
            },
            sfx: 'radio'
          }
        ]
      }
    ]
  },
  {
    id: 'night_gull_miracle',
    title: '黑眼海鸥衔火报恩',
    phase: 'night',
    nature: 'neutral',
    visual: 'none',
    weight: 26,
    cooldownDays: 6,
    maxOccurrences: 2,
    conditions: { minDay: 4, requiredFlags: ['gull_befriended'] },
    description: '漆黑浪头下原本有巨影游近——那只曾被你喂过生鱼的黑眼海鸥突然俯冲尖鸣吓退水下黑影，把嘴里衔着的红亮东西丢进你怀里！',
    choices: [
      {
        id: 'gull_gift_accept',
        label: '轻声道谢，收下它的回礼',
        outcomes: [
          {
            weight: 60,
            text: '居然是一枚崭新的红色信号弹和一条还在扑腾的海鱼！善意在黑海里也有回响。',
            effects: { addItems: { flare_ammo: 1, raw_fish: 1 }, playerSanity: 12, gaze: -6 },
            sfx: 'heal'
          },
          {
            weight: 40,
            text: '它衔来一只焊紧的铜哨和一块干电池，绕着木船盘旋三圈才隐入夜雾。',
            effects: { addItems: { battery: 1, duct_tape: 1 }, playerSanity: 10, signal: 10 },
            sfx: 'heal'
          }
        ]
      }
    ]
  },
  {
    id: 'night_gull_swarm',
    title: '黑羽鸥群复仇',
    phase: 'night',
    nature: 'physical',
    visual: 'storm',
    weight: 26,
    cooldownDays: 5,
    maxOccurrences: 2,
    conditions: { minDay: 4, requiredFlags: ['gull_cursed'] },
    description: '上百只全黑眼珠的海鸥从浓雾中倾泻而下，疯狂啄击船板与补给箱，像在替那只死去的同类讨债！',
    choices: [
      {
        id: 'gull_swarm_tarp',
        label: '撑起黑伞油布',
        requiredItem: 'tarp',
        requiresWorkingTool: true,
        outcomes: [
          {
            weight: 100,
            text: '尖喙密集砸在油布上像下冰雹，好在物资和人全保住了，鸥群散去后诅咒消解。',
            effects: { removeFlags: ['gull_cursed'], damageTool: { id: 'tarp', amount: 18 } },
            sfx: 'splash'
          }
        ]
      },
      {
        id: 'gull_swarm_flash',
        label: '打开手电筒',
        requiredItem: 'flashlight',
        requiresWorkingTool: true,
        outcomes: [
          {
            weight: 100,
            text: '刺眼强光逼退了发狂的鸥群，留下满甲板漆黑羽毛。',
            effects: { removeFlags: ['gull_cursed'], damageTool: { id: 'flashlight', amount: 16 }, playerSanity: -4 },
            sfx: 'scare'
          }
        ]
      },
      {
        id: 'gull_swarm_endure',
        label: '抱头硬扛',
        outcomes: [
          {
            weight: 100,
            text: '脸颊与手背被啄得血肉模糊，一只海鸥还叼走了一盒罐头！',
            effects: { playerHp: -18, removeItems: { canned_food: 1 }, removeFlags: ['gull_cursed'], playerSanity: -10 },
            sfx: 'scare'
          }
        ]
      }
    ]
  },

  // ==========================================================================
  // COMPANION-EXCLUSIVE 3-STAGE STORYLINES (9 Events: Lin Lan / Greg / Isaac)
  // ==========================================================================

  // --- 林岚专属 3 步剧情线 ---
  {
    id: 'day_linlan_1_serum',
    title: '【林岚】同批号神经血清箱',
    phase: 'day',
    nature: 'neutral',
    visual: 'none',
    weight: 30,
    cooldownDays: 99,
    maxOccurrences: 1,
    conditions: { minDay: 4, requiredCrewAlive: ['linlan'] },
    targetCrew: 'linlan',
    description: '林岚从漂过的医药箱里认出一排蓝玻璃药瓶，脸色骤变：“这就是出航前公司强逼大家打的‘防晕船针’——其实是致幻抑制剂！”',
    choices: [
      {
        id: 'linlan_distill',
        label: '帮林岚提纯中和成镇静与急救药',
        outcomes: [
          {
            weight: 100,
            text: '林岚熟练调配出两支安全镇静剂和一份急救箱，眼神坚定起来：“这次绝不再听公司摆布。”',
            effects: {
              addItems: { sedative: 2, medkit: 1 },
              addFlags: ['linlan_arc_1'],
              targetCrewTrust: 20,
              playerSanity: 8
            },
            sfx: 'heal'
          }
        ]
      },
      {
        id: 'linlan_dump',
        label: '太危险，整箱砸进黑海',
        outcomes: [
          {
            weight: 100,
            text: '蓝药水散进海面冒起白烟。林岚长舒一口气，对你的果断多了几分信任。',
            effects: { addFlags: ['linlan_arc_1'], targetCrewTrust: 12, gaze: -5 }
          }
        ]
      }
    ]
  },
  {
    id: 'night_linlan_2_sister',
    title: '【林岚】雾里传来姐姐的哭声',
    phase: 'night',
    nature: 'hallucination',
    visual: 'fog_figure',
    weight: 32,
    cooldownDays: 99,
    maxOccurrences: 1,
    conditions: { minDay: 10, requiredCrewAlive: ['linlan'], requiredFlags: ['linlan_arc_1'] },
    targetCrew: 'linlan',
    description: '黑雾深处飘来温柔熟悉的女声：“小岚，水里不冷……”林岚泪流满面，失神地迈出脚准备翻过船舷！',
    choices: [
      {
        id: 'linlan_pull_flash',
        label: '打开手电筒抱住她',
        requiredItem: 'flashlight',
        requiresWorkingTool: true,
        outcomes: [
          {
            weight: 100,
            text: '光束照散那团湿冷雾影，哭声瞬间变回难听的水泡声！林岚扑在你肩头痛哭，终于走出多年心魔，并交出私藏的【达米安残页 II】！',
            effects: {
              addItems: { log_page_2: 1 },
              addFlags: ['linlan_arc_2'],
              targetCrewTrust: 32,
              targetCrewSanity: 28,
              playerSanity: 14,
              damageTool: { id: 'flashlight', amount: 14 }
            },
            sfx: 'heal'
          }
        ]
      },
      {
        id: 'linlan_pull_bare',
        label: '拼命拽回船内，大声喊醒她',
        outcomes: [
          {
            weight: 100,
            text: '你在船板上拉扯着按住林岚，直到她剧烈喘息着清醒过来：“谢谢……差点就信了它……”',
            effects: {
              addFlags: ['linlan_arc_2'],
              playerHp: -6,
              targetCrewTrust: 24,
              targetCrewSanity: 18,
              playerSanity: 6
            },
            sfx: 'scare'
          }
        ]
      }
    ]
  },
  {
    id: 'day_linlan_3_survivor',
    title: '【林岚】漂浮的染病水手',
    phase: 'day',
    nature: 'neutral',
    visual: 'none',
    weight: 32,
    cooldownDays: 99,
    maxOccurrences: 1,
    conditions: { minDay: 16, requiredCrewAlive: ['linlan'], requiredFlags: ['linlan_arc_2'] },
    targetCrew: 'linlan',
    description: '一名浑身发青的落水渔民死死抱着浮木求救。林岚贴近听了听脉搏，低声道：“心跳还是活人的！给我几分钟，我能救他！”',
    choices: [
      {
        id: 'linlan_save_sailor',
        label: '支持林岚现场抢救',
        outcomes: [
          {
            weight: 100,
            text: '渔民吐出黑水醒了过来！他临漂离前把防水袋里的《暗流海图》、信号弹和肉罐头全塞给了你们！',
            effects: {
              addItems: { sea_chart: 1, flare_ammo: 1, canned_food: 1 },
              addFlags: ['linlan_arc_3'],
              signal: 14,
              targetCrewTrust: 20,
              playerSanity: 14
            },
            sfx: 'heal'
          }
        ]
      },
      {
        id: 'linlan_leave_sailor',
        label: '怕染病，摇摇头划开',
        outcomes: [
          {
            weight: 100,
            text: '林岚紧抿着嘴收起听诊器，一路沉默地看着浮木远去。',
            effects: { targetCrewTrust: -18, playerSanity: -8 }
          }
        ]
      }
    ]
  },

  // --- 老格雷格专属 3 步剧情线 ---
  {
    id: 'day_greg_1_engine',
    title: '【老格雷格】半沉老式柴油机',
    phase: 'day',
    nature: 'neutral',
    visual: 'ghost_ship',
    weight: 30,
    cooldownDays: 99,
    maxOccurrences: 1,
    conditions: { minDay: 4, requiredCrewAlive: ['greg'] },
    targetCrew: 'greg',
    description: '老格雷格眼睛一亮，拍着船舷大笑：“前面残骸上挂着一台老式船尾柴油机！给我搭把手，咱能直接把救生艇改出马达！”',
    choices: [
      {
        id: 'greg_salvage_engine',
        label: '和老格雷格联手拆回机芯',
        outcomes: [
          {
            weight: 100,
            text: '两人满手黑油把核心齿轮和点火器扛上木船！应急马达进度猛增一大截，还多拆出两份废铁！',
            effects: {
              motorProgress: 42,
              addItems: { scrap: 2 },
              addFlags: ['greg_arc_1'],
              targetCrewTrust: 22,
              playerSanity: 8
            },
            sfx: 'creak'
          }
        ]
      },
      {
        id: 'greg_skip_engine',
        label: '海浪太急，算了',
        outcomes: [
          {
            weight: 100,
            text: '老格雷格啧了一声，但还是把顺手钩到的 1 份废铁收进了工具箱。',
            effects: { addItems: { scrap: 1 }, addFlags: ['greg_arc_1'] }
          }
        ]
      }
    ]
  },
  {
    id: 'night_greg_2_longnight',
    title: '【老格雷格】1991 长夜号旧钢板',
    phase: 'night',
    nature: 'neutral',
    visual: 'ghost_ship',
    weight: 32,
    cooldownDays: 99,
    maxOccurrences: 1,
    conditions: { minDay: 10, requiredCrewAlive: ['greg'], requiredFlags: ['greg_arc_1'] },
    targetCrew: 'greg',
    description: '船舷刮过一块浮起的锈铁舱门，老格雷格摸着上面的焊缝浑身一震：“这是我 1991 年亲手焊在长夜号上的暗格！里面还封着东西！”',
    choices: [
      {
        id: 'greg_pry_hatch',
        label: '借大扳手联手撬开旧暗格',
        outcomes: [
          {
            weight: 100,
            text: '铁匣弹开！里面封着【达米安残页 I】与红色信号弹，老格雷格还顺手把救生艇底板加固了一番！',
            effects: {
              addItems: { log_page_1: 1, flare_ammo: 1 },
              repairHull: 24,
              addFlags: ['greg_arc_2'],
              targetCrewTrust: 26,
              playerSanity: 10
            },
            sfx: 'creak'
          }
        ]
      }
    ]
  },
  {
    id: 'day_greg_3_current_gamble',
    title: '【老格雷格】硬闯冷暖暗流带',
    phase: 'day',
    nature: 'physical',
    visual: 'lighthouse',
    weight: 32,
    cooldownDays: 99,
    maxOccurrences: 1,
    conditions: { minDay: 16, requiredCrewAlive: ['greg'], requiredFlags: ['greg_arc_2'] },
    targetCrew: 'greg',
    description: '老格雷格抓起一把海水闻了闻：“暖流混着淡水味——冲过前面这段乱浪，外头就是灯塔航道！敢不敢陪老子赌一把？”',
    choices: [
      {
        id: 'greg_charge_rapids',
        label: '相信老格雷格，全速划过去！',
        outcomes: [
          {
            weight: 72,
            text: '两人咬牙顶着狂浪连划百桨！木船猛地冲入浅海航道，雾墙明显变薄，还捞到一份《暗流海图》！',
            effects: {
              addItems: { sea_chart: 1 },
              motorProgress: 38,
              addFlags: ['heading_shore', 'greg_arc_3'],
              signal: 20,
              targetCrewTrust: 25,
              playerSanity: 12
            },
            sfx: 'splash'
          },
          {
            weight: 28,
            text: '暗流刮裂了几块船板，但终究冲进了浅水航道，离硬闯出雾墙只差最后一口气！',
            effects: {
              addItems: { sea_chart: 1 },
              hullHp: -18,
              addFlags: ['heading_shore', 'greg_arc_3'],
              signal: 16,
              targetCrewTrust: 16
            },
            sfx: 'creak'
          }
        ]
      },
      {
        id: 'greg_play_safe',
        label: '稳妥为主，绕边慢漂',
        outcomes: [
          {
            weight: 100,
            text: '老格雷格点点头尊重你的决定，顺手帮木船紧了紧螺丝。',
            effects: { repairHull: 10, targetCrewTrust: 8 }
          }
        ]
      }
    ]
  },

  // --- 艾萨克专属 3 步剧情线 ---
  {
    id: 'day_isaac_1_scroll',
    title: '【艾萨克】漂木上的古老铭文',
    phase: 'day',
    nature: 'neutral',
    visual: 'none',
    weight: 30,
    cooldownDays: 99,
    maxOccurrences: 1,
    conditions: { minDay: 4, requiredCrewAlive: ['isaac'] },
    targetCrew: 'isaac',
    description: '一截焦黑沉船木板浮到舷边，上面刻满同心圆波纹。艾萨克翻开黑皮档案逐字破译：“这是前船长达米安留下的反相咒记。”',
    choices: [
      {
        id: 'isaac_transcribe',
        label: '请艾萨克抄录进航海日志',
        outcomes: [
          {
            weight: 100,
            text: '艾萨克冷静译出完整频段——你直接获得了【达米安残页 I】，连周围压抑的寒意都退散了不少！',
            effects: {
              addItems: { log_page_1: 1, message_bottle: 1 },
              addFlags: ['isaac_arc_1'],
              gaze: -10,
              targetCrewTrust: 20,
              playerSanity: 10
            },
            sfx: 'sonar'
          }
        ]
      }
    ]
  },
  {
    id: 'night_isaac_2_bell_rite',
    title: '【艾萨克】午夜铜钟对答',
    phase: 'night',
    nature: 'hallucination',
    visual: 'blood_moon',
    weight: 32,
    cooldownDays: 99,
    maxOccurrences: 1,
    conditions: { minDay: 10, requiredCrewAlive: ['isaac'], requiredFlags: ['isaac_arc_1'] },
    targetCrew: 'isaac',
    description: '血月微亮，海底深处轰然响起三声青铜巨钟！艾萨克合上双目低语：“只要我用反调祷词应答，就能逼水下的东西吐出它的心核。”',
    choices: [
      {
        id: 'isaac_draw_core',
        label: '护住艾萨克，引出海底青铜核！',
        outcomes: [
          {
            weight: 100,
            text: '古拉丁逆调在黑海回荡！水面轰然浮起一枚跳动的【青铜声呐核】，艾萨克苍白地笑道：“通往断契的钥匙到手了。”',
            effects: {
              addItems: { sonar_core: 1 },
              addFlags: ['isaac_arc_2'],
              targetCrewTrust: 26,
              playerSanity: -6,
              gaze: 12
            },
            sfx: 'sonar'
          }
        ]
      },
      {
        id: 'isaac_calm_rite',
        label: '别招惹深海，改为安魂净海',
        outcomes: [
          {
            weight: 100,
            text: '钟鸣渐渐平息。海面恢复安宁，你与艾萨克紧绷的精神彻底舒缓下来。',
            effects: {
              addFlags: ['isaac_arc_2'],
              playerSanity: 22,
              targetCrewSanity: 22,
              gaze: -16,
              targetCrewTrust: 18
            },
            sfx: 'heal'
          }
        ]
      }
    ]
  },
  {
    id: 'night_isaac_3_mirror',
    title: '【艾萨克】打碎深渊之镜',
    phase: 'night',
    nature: 'hallucination',
    visual: 'shadow_crew',
    weight: 32,
    cooldownDays: 99,
    maxOccurrences: 1,
    conditions: { minDay: 16, requiredCrewAlive: ['isaac'], requiredFlags: ['isaac_arc_2'] },
    targetCrew: 'isaac',
    description: '漆黑水面化作无边镜面，映出无数张你的脸在低语。艾萨克将黑皮书第 60 页撕下递给你：“念出真名，别让它替你写结局！”',
    choices: [
      {
        id: 'isaac_shatter_mirror',
        label: '与艾萨克齐声击碎水面幻镜！',
        outcomes: [
          {
            weight: 100,
            text: '镜面应声碎裂成万点荧光！你收下【达米安残页 III】与一瓶镇静剂——揭开盲海终局的拼图已经近在眼前！',
            effects: {
              addItems: { log_page_3: 1, sedative: 1 },
              addFlags: ['isaac_arc_3'],
              playerSanity: 20,
              targetCrewTrust: 28,
              paranoia: -22,
              gaze: -10
            },
            sfx: 'sonar'
          }
        ]
      }
    ]
  },

  // ============================================================================
  // MASSIVE SURVIVAL, PSYCHOLOGICAL HORROR & 8 NEW ENDING CHAINS (+32 EVENTS!)
  // ============================================================================

  // --- 新增 14 个高随机性白昼危机/抉择/探索事件 ---
  {
    id: 'day_acid_fog_corrosion',
    title: '硫黄酸蚀雾',
    phase: 'day',
    nature: 'physical',
    visual: 'storm',
    weight: 15,
    cooldownDays: 5,
    maxOccurrences: 4,
    conditions: { minDay: 4 },
    description: '一片刺鼻的暗黄海雾压低海面，铁件与木板发出嘶嘶白烟，裸露的皮肤刺痛灼烧！',
    choices: [
      {
        id: 'acid_tarp',
        label: '撑起黑伞油布',
        requiredItem: 'tarp',
        requiresWorkingTool: true,
        outcomes: [
          { weight: 100, text: '油布挡住酸雾护住了你们，但船体木板被啃掉一层表漆。', effects: { hullHp: -10, damageTool: { id: 'tarp', amount: 24 } }, sfx: 'creak' }
        ]
      },
      {
        id: 'acid_scuba_mask',
        label: '戴上潜水装备',
        requiredItem: 'scuba',
        requiresWorkingTool: true,
        outcomes: [
          { weight: 100, text: '你憋气猛划一刻钟终于冲出黄雾，几乎没受外伤！', effects: { damageTool: { id: 'scuba', amount: 18 }, playerHunger: -8 }, sfx: 'splash' }
        ]
      },
      {
        id: 'acid_endure',
        label: '用湿袖口捂鼻硬扛过去',
        outcomes: [
          { weight: 100, text: '酸雾灼得喉咙咳出血丝，船板也渗进不少黑水……', effects: { playerHp: -16, playerInfection: 1, hullHp: -14, playerSanity: -8 }, sfx: 'scare' }
        ]
      }
    ]
  },
  {
    id: 'day_stowaway_rat',
    title: '偷粮黑海鼠',
    phase: 'day',
    nature: 'physical',
    visual: 'none',
    weight: 16,
    cooldownDays: 5,
    maxOccurrences: 4,
    conditions: { minDay: 3 },
    description: '补给木箱传出悉索啃咬声！一只瘦长如猫、长满海虱的湿黑巨鼠正拖着你藏的干粮钻进舱缝！',
    choices: [
      {
        id: 'rat_cat_hunt',
        label: '唤雾爪过来',
        outcomes: [
          { weight: 100, text: '雾爪闪电般扑住海鼠叼到船头，不但保住了口粮，还顺手从鼠窝掏出 1 块电池！', effects: { addItems: { battery: 1 }, playerSanity: 8 }, sfx: 'heal' }
        ]
      },
      {
        id: 'rat_harpoon',
        label: '使用鱼叉枪',
        requiredItem: 'harpoon_gun',
        requiresWorkingTool: true,
        outcomes: [
          { weight: 65, text: '一叉把海鼠挑落海里，成功保住物资！', effects: { damageTool: { id: 'harpoon_gun', amount: 12 } }, sfx: 'gunshot' },
          { weight: 35, text: '叉歪砸穿一块舱板，海鼠叼走口粮逃之夭夭！', effects: { hullHp: -10, removeItems: { canned_food: 1 }, damageTool: { id: 'harpoon_gun', amount: 14 } }, sfx: 'creak' }
        ]
      },
      {
        id: 'rat_chase_bare',
        label: '徒手去抓偷粮鼠',
        outcomes: [
          { weight: 45, text: '你一脚把海鼠踢飞下海，保住了食物！', effects: { playerHunger: -5 } },
          { weight: 55, text: '手背被海鼠狠狠咬出一排深牙印！口粮也被拖烂一盒！', effects: { playerHp: -14, playerInfection: 1, removeItems: { canned_food: 1 } }, sfx: 'scare' }
        ]
      }
    ]
  },
  {
    id: 'day_abandoned_lifeboat',
    title: '空的二号救生艇',
    phase: 'day',
    nature: 'neutral',
    visual: 'ghost_ship',
    weight: 15,
    cooldownDays: 7,
    maxOccurrences: 2,
    conditions: { minDay: 4 },
    description: '雾里缓缓漂来一艘同款木艇，舷侧写着“Beacon Rig-02”。艇内空无一人，只散落着带血的罐头盒与半本字迹潦草的日记。',
    choices: [
      {
        id: 'rig02_loot_all',
        label: '跳过去彻底翻找补给',
        outcomes: [
          { weight: 62, text: '你在血迹木箱里搜出【淡水 ×1】、【绷带 ×1】与【达米安残页 I】！', effects: { addItems: { fresh_water: 1, bandage: 1, log_page_1: 1 }, playerSanity: -10, gaze: 8 }, sfx: 'sonar' },
          { weight: 38, text: '刚伸手翻箱，舱底猛地扑出一团黑藻触手划伤你小腿！只抢回 1 罐头便连滚带爬跳回船！', effects: { addItems: { canned_food: 1 }, playerHp: -20, playerInfection: 1, playerSanity: -12 }, sfx: 'scare' }
        ]
      },
      {
        id: 'rig02_hook_net',
        label: '使用抄网',
        requiredItem: 'fishing_net',
        requiresWorkingTool: true,
        outcomes: [
          { weight: 100, text: '谨慎起见隔着水钩过一只浮包，安全拿到【废铁 ×1】与【信号弹 ×1】！', effects: { addItems: { scrap: 1, flare_ammo: 1 }, damageTool: { id: 'fishing_net', amount: 18 } }, sfx: 'splash' }
        ]
      },
      {
        id: 'rig02_leave',
        label: '晦气至极，赶紧划远',
        outcomes: [
          { weight: 100, text: '你移开视线远离了那艘空艇，背脊久久发寒。', effects: { playerSanity: -3 } }
        ]
      }
    ]
  },
  {
    id: 'day_sunburn_delirium',
    title: '白炽海雾暴晒',
    phase: 'day',
    nature: 'physical',
    visual: 'none',
    weight: 14,
    cooldownDays: 5,
    maxOccurrences: 4,
    conditions: { minDay: 3, requiredWeather: ['fog', 'dead_calm'] },
    description: '海雾突然反射出刺眼惨白强光，毫无遮蔽的救生艇热如蒸笼，皮肤起泡、喉咙火烧般干渴！',
    choices: [
      {
        id: 'sun_tarp',
        label: '撑起黑伞油布',
        requiredItem: 'tarp',
        requiresWorkingTool: true,
        outcomes: [
          { weight: 100, text: '阴凉棚挡住了毒光，你与同伴安稳熬过了酷热午后。', effects: { damageTool: { id: 'tarp', amount: 12 }, playerSanity: 4, allCrewTrust: 6 } }
        ]
      },
      {
        id: 'sun_water_cool',
        label: '用一瓶淡水降温',
        requiredItem: 'fresh_water',
        outcomes: [
          { weight: 100, text: '虽心疼淡水，但总算没中暑脱水。', effects: { removeItems: { fresh_water: 1 }, playerThirst: 14, allCrewTrust: 8 } }
        ]
      },
      {
        id: 'sun_endure',
        label: '忍渴硬晒到黄昏',
        outcomes: [
          { weight: 100, text: '酷热抽干了全身水分，眼前一阵阵发白眩晕……', effects: { playerThirst: -24, playerHp: -10, playerSanity: -10, nextDayApDelta: -1 } }
        ]
      }
    ]
  },
  {
    id: 'day_flying_fish_storm',
    title: '银翼飞鱼群撞船',
    phase: 'day',
    nature: 'neutral',
    visual: 'none',
    weight: 15,
    cooldownDays: 5,
    maxOccurrences: 4,
    conditions: { minDay: 2 },
    description: '海面下似有庞大捕食者驱赶，成群银蓝飞鱼破浪跃起，噼里啪啦砸进你的救生艇——其中混着几条背鳍紫红的毒鱼！',
    choices: [
      {
        id: 'flyfish_net',
        label: '使用抄网',
        requiredItem: 'fishing_net',
        requiresWorkingTool: true,
        outcomes: [
          { weight: 100, text: '避开毒刺稳稳收下 2 条鲜活生鱼与 1 份鱼饵！', effects: { addItems: { raw_fish: 2, bait: 1 }, damageTool: { id: 'fishing_net', amount: 14 } }, sfx: 'splash' }
        ]
      },
      {
        id: 'flyfish_grab',
        label: '徒手一把全抓进木箱',
        outcomes: [
          { weight: 55, text: '动作够快，顺手抢下 2 条肥美的海鱼！', effects: { addItems: { raw_fish: 2 } }, sfx: 'splash' },
          { weight: 45, text: '抓到鱼的同时掌心被紫毒棘狠狠扎穿，肿得发黑！', effects: { addItems: { raw_fish: 1 }, playerHp: -15, playerInfection: 1 }, sfx: 'scare' }
        ]
      },
      {
        id: 'flyfish_duck',
        label: '抱头蹲下躲避飞鱼撞击',
        outcomes: [
          { weight: 100, text: '鱼群呼啸掠过，只在船底留下 1 条跌晕的小生鱼。', effects: { addItems: { raw_fish: 1 } } }
        ]
      }
    ]
  },
  {
    id: 'day_mutated_barnacles',
    title: '啃船苍白藤壶',
    phase: 'day',
    nature: 'physical',
    visual: 'none',
    weight: 16,
    cooldownDays: 6,
    maxOccurrences: 3,
    conditions: { minDay: 6, forbiddenFlags: ['hull_barnacles'] },
    description: '船底传来密密麻麻的咔嚓啮咬声！探头一看，船腹竟密布着像人类臼齿般的苍白藤壶，正一点点咬穿船板！',
    choices: [
      {
        id: 'barn_scrape_now',
        label: '使用鱼叉枪',
        requiredItem: 'harpoon_gun',
        requiresWorkingTool: true,
        outcomes: [
          { weight: 100, text: '腥臭汁液四溅，你耗费工具耐久终于把活体藤壶铲干净了！', effects: { damageTool: { id: 'harpoon_gun', amount: 22 }, playerHunger: -8 }, sfx: 'creak' }
        ]
      },
      {
        id: 'barn_greg_fix',
        label: '请老格雷格用热油铁铲除根',
        requiredCrew: 'greg',
        outcomes: [
          { weight: 100, text: '老格雷格骂骂咧咧地抄起铁铲三两下全刮干净，还加固了船底！', effects: { repairHull: 10, targetCrewTrust: 8 }, sfx: 'creak' }
        ]
      },
      {
        id: 'barn_ignore',
        label: '太渗人了，先放着不管',
        outcomes: [
          { weight: 100, text: '那些臼齿般的藤壶继续牢牢咬在船底（之后可在「电台/修船」里花体力刮除，否则每天额外掉船血！）', effects: { addFlags: ['hull_barnacles'], hullHp: -8, playerSanity: -8 }, sfx: 'creak' }
        ]
      }
    ]
  },
  {
    id: 'day_crew_theft_suspicion',
    title: '少了一盒罐头',
    phase: 'day',
    nature: 'hallucination',
    visual: 'none',
    weight: 16,
    cooldownDays: 6,
    maxOccurrences: 3,
    conditions: { minDay: 4, anyCrewAlive: true },
    targetCrew: 'random',
    description: '清点补给箱时你愣住了——昨天明明还摆在角落的一盒口粮不见了。船头的{CREW}正低着头搓手指，眼神有些躲闪。',
    choices: [
      {
        id: 'theft_confront',
        label: '厉声质问{CREW}并搜查行囊',
        outcomes: [
          { weight: 50, text: '{CREW}涨红了脸交出半盒偷藏的干粮，但你们之间裂开了一道冰冷的缝隙。', effects: { addItems: { canned_food: 1 }, targetCrewTrust: -22, paranoia: 18 } },
          { weight: 50, text: '行囊里空空如也！其实是你记错了数量……{CREW}失望地转过头不再看你。', effects: { targetCrewTrust: -28, paranoia: 22, playerSanity: -10 } }
        ]
      },
      {
        id: 'theft_forgive',
        label: '装作没发现，把另一份食物分给对方',
        outcomes: [
          { weight: 100, text: '{CREW}怔了怔，眼眶发红地小声道歉，并主动把藏着的一枚干电池塞进了公共箱。', effects: { addItems: { battery: 1 }, targetCrewTrust: 20, paranoia: -14, playerSanity: 6 }, sfx: 'heal' }
        ]
      },
      {
        id: 'theft_silent',
        label: '不动声色暗中记账',
        outcomes: [
          { weight: 100, text: '谁也没有戳破那层窗纸，但海风里的猜忌愈发沉重。', effects: { paranoia: 14, targetCrewTrust: -8 } }
        ]
      }
    ]
  },
  {
    id: 'day_distress_flare_distant',
    title: '雾墙里的绿光信号',
    phase: 'day',
    nature: 'impostor',
    visual: 'fog_figure',
    weight: 15,
    cooldownDays: 6,
    maxOccurrences: 3,
    conditions: { minDay: 5 },
    description: '浓雾深处升起一颗惨绿色的求救信号弹，随后传来断断续续的哨声——正规海事信号弹都是红色的！',
    clues: {
      catReaction: 'hiss',
      compassBehavior: 'spinning',
      flashlightResult: '绿光落地后竟在海面上连成了一张咧嘴笑脸！',
      detailHint: '这绝不是人类的海事求救信号！'
    },
    choices: [
      {
        id: 'gflare_row_toward',
        label: '划过去看看',
        outcomes: [
          { weight: 30, text: '竟真捡到一只缠在浮木上的防水医疗包，但周围一个活人也没有……', effects: { addItems: { medkit: 1 }, gaze: 14, playerSanity: -12 }, sfx: 'sonar' },
          { weight: 70, text: '绿光骤灭！水下巨影猛撞船底，无数冷手抓向船舷，你拼命才脱身！', effects: { hullHp: -24, playerHp: -18, gaze: 16, playerSanity: -16 }, sfx: 'scare' }
        ]
      },
      {
        id: 'gflare_compass_avoid',
        label: '使用铜罗盘',
        requiredItem: 'compass',
        requiresWorkingTool: true,
        outcomes: [
          { weight: 100, text: '罗盘救了你一命——你绕开海底诱饵，反而顺流撞进一条安全浅道。', effects: { addFlags: ['heading_shore'], playerSanity: 8, damageTool: { id: 'compass', amount: 10 } } }
        ]
      },
      {
        id: 'gflare_ignore',
        label: '原地不动',
        outcomes: [
          { weight: 100, text: '哨声戛然而止，绿雾缓缓沉回海下。', effects: { playerSanity: -4 } }
        ]
      }
    ]
  },
  {
    id: 'day_floating_coffin',
    title: 'HSM 编号黑漆铁柜',
    phase: 'day',
    nature: 'neutral',
    visual: 'none',
    weight: 15,
    cooldownDays: 7,
    maxOccurrences: 2,
    conditions: { minDay: 5 },
    description: '一口两米长的黑漆防水铁箱浮过船舷，印着“HSM-BIOLAB 禁启”的警示黄条，锁扣已经锈松。',
    choices: [
      {
        id: 'coffin_pry',
        label: '硬撬开铁柜搜查',
        outcomes: [
          { weight: 58, text: '里面封着冷链抗毒素与补给：获得【急救箱 ×1】、【镇静剂 ×1】与【达米安残页 II】！', effects: { addItems: { medkit: 1, sedative: 1, log_page_2: 1 }, gaze: 10 }, sfx: 'sonar' },
          { weight: 42, text: '一股冰冷灰雾喷了你满脸！里面只有腐烂标本与剧毒孢子！', effects: { playerInfection: 2, playerHp: -14, playerSanity: -14 }, sfx: 'scare' }
        ]
      },
      {
        id: 'coffin_linlan_open',
        label: '请林岚做好隔离再开锁',
        requiredCrew: 'linlan',
        outcomes: [
          { weight: 100, text: '林岚捂住口鼻先泄压再开箱，安全取出【急救箱 ×1】与【淡水 ×1】！', effects: { addItems: { medkit: 1, fresh_water: 1 }, targetCrewTrust: 14 }, sfx: 'heal' }
        ]
      },
      {
        id: 'coffin_push',
        label: '别碰公司的鬼东西，推远它',
        outcomes: [
          { weight: 100, text: '黑漆铁箱打着旋漂向深海雾障。', effects: { playerSanity: 4 } }
        ]
      }
    ]
  },
  {
    id: 'day_cat_omen_hunt',
    title: '雾爪的意外收获',
    phase: 'day',
    nature: 'neutral',
    visual: 'none',
    weight: 15,
    cooldownDays: 5,
    maxOccurrences: 4,
    conditions: { minDay: 3, hasCat: true },
    description: '船猫雾爪突然蹲在船头竖起尾巴，敏捷一爪从浪花里拍住一件闪闪发亮的漂浮小包裹！',
    choices: [
      {
        id: 'cat_reward_fish',
        label: '赏雾爪一条生鱼并接过战利品',
        requiredItem: 'raw_fish',
        outcomes: [
          { weight: 100, text: '雾爪满足地呼噜打滚！你拆开防水小袋，竟找出【淡水 ×1】与【胶带 ×1】！', effects: { removeItems: { raw_fish: 1 }, addItems: { fresh_water: 1, duct_tape: 1 }, playerSanity: 14 }, sfx: 'heal' }
        ]
      },
      {
        id: 'cat_pet_take',
        label: '挠挠雾爪下巴收下东西',
        outcomes: [
          { weight: 100, text: '袋里是一枚【鱼饵】和【绷带】，有只聪明船猫真好！', effects: { addItems: { bait: 1, bandage: 1 }, playerSanity: 8 }, sfx: 'heal' }
        ]
      }
    ]
  },
  {
    id: 'day_crew_birthday_token',
    title: '海上的简陋纪念日',
    phase: 'day',
    nature: 'neutral',
    visual: 'none',
    weight: 14,
    cooldownDays: 10,
    maxOccurrences: 2,
    conditions: { minDay: 5, anyCrewAlive: true },
    targetCrew: 'random',
    description: '{CREW}在船板刻下今天的划痕，忽然苦笑：“要是还在陆地上，今天刚好是我家里人的生日……真怀念热汤啊。”',
    choices: [
      {
        id: 'bday_share_food',
        label: '开一盒鱼罐头陪对方简单庆祝',
        requiredItem: 'canned_food',
        outcomes: [
          { weight: 100, text: '你们在冷雾里分食了同一盒沙丁鱼罐头，疲惫与猜忌一扫而空，彼此更加信任！', effects: { removeItems: { canned_food: 1 }, playerHunger: 18, playerSanity: 20, targetCrewSanity: 26, targetCrewTrust: 28, paranoia: -20 }, sfx: 'heal' }
        ]
      },
      {
        id: 'bday_share_water',
        label: '用一瓶淡水以水代酒碰杯',
        requiredItem: 'fresh_water',
        outcomes: [
          { weight: 100, text: '“敬活着回到陆地！”清凉的淡水润湿干喉，船头难得响起笑声。', effects: { removeItems: { fresh_water: 1 }, playerThirst: 20, playerSanity: 16, targetCrewSanity: 20, targetCrewTrust: 22, paranoia: -16 }, sfx: 'heal' }
        ]
      },
      {
        id: 'bday_refuse',
        label: '省着点吃吧，现在顾不上过节',
        outcomes: [
          { weight: 100, text: '{CREW}沉默地收起小刀，低头盯着灰黑海面一整天。', effects: { targetCrewTrust: -14, targetCrewSanity: -12, paranoia: 10 } }
        ]
      }
    ]
  },
  {
    id: 'day_oil_slick_fire',
    title: '燃火黑油海带',
    phase: 'day',
    nature: 'physical',
    visual: 'storm',
    weight: 14,
    cooldownDays: 6,
    maxOccurrences: 3,
    conditions: { minDay: 7 },
    description: '一道低空闷雷劈中前方沉船漏出的重油带，橙红火墙瞬间贴着海面呼啸卷来！',
    choices: [
      {
        id: 'fire_anchor_swing',
        label: '抛下重铁锚',
        requiredItem: 'anchor',
        requiresWorkingTool: true,
        outcomes: [
          { weight: 100, text: '铁锚猛拉船尾借力转向，险之又险擦过火墙边缘！', effects: { damageTool: { id: 'anchor', amount: 24 }, hullHp: -8 }, sfx: 'splash' }
        ]
      },
      {
        id: 'fire_tarp_shield',
        label: '拉起黑伞油布',
        requiredItem: 'tarp',
        requiresWorkingTool: true,
        outcomes: [
          { weight: 100, text: '湿油布烫得冒白烟，但保住了你们的命！', effects: { damageTool: { id: 'tarp', amount: 34 }, hullHp: -14, playerHp: -8 }, sfx: 'creak' }
        ]
      },
      {
        id: 'fire_row_hard',
        label: '拼命划桨硬闯浓烟',
        outcomes: [
          { weight: 100, text: '火星燎焦了木船外板，滚烫黑烟呛得你剧烈咳喘！', effects: { hullHp: -24, playerHp: -18, playerThirst: -14, nextDayApDelta: -1 }, sfx: 'scare' }
        ]
      }
    ]
  },
  {
    id: 'day_seagull_flock_climax',
    title: '百鸥遮天',
    phase: 'day',
    nature: 'hallucination',
    visual: 'fog_figure',
    weight: 85,
    cooldownDays: 3,
    maxOccurrences: 3,
    isUrgent: true,
    conditions: { minDay: 18, minSeagulls: 3 },
    description: '船舷的三只黑眼海鸥同时仰头尖鸣！转瞬之间，遮天蔽日的纯黑眼海鸥盘旋落下，齐齐衔住缆绳与你的衣领，似要将木船拖上云端……',
    choices: [
      {
        id: 'gull_ascend_accept',
        label: '松开船桨，任凭群鸥带你飞离黑潮',
        outcomes: [
          { weight: 100, text: '百双羽翼同时扇动！失重感裹挟着尖锐鸥鸣，你们的救生艇缓缓升离墨黑海面……', effects: { triggerEnding: 'E11_FEATHER_ASCENSION' }, sfx: 'sonar' }
        ]
      },
      {
        id: 'gull_shoot_scatter',
        label: '使用鱼叉枪',
        requiredItem: 'harpoon_gun',
        requiresWorkingTool: true,
        outcomes: [
          { weight: 100, text: '白羽与黑血漫天飞舞！你拼死打散了诡异鸥群，但也受了重伤。', effects: { clearSeagulls: true, playerHp: -22, playerSanity: -12, damageTool: { id: 'harpoon_gun', amount: 26 } }, sfx: 'gunshot' }
        ]
      },
      {
        id: 'gull_flare_scatter',
        label: '发射信号弹',
        requiredItem: 'flare_ammo',
        outcomes: [
          { weight: 100, text: '刺目红光爆裂，受惊的黑眼鸥群尖叫着散入云层！', effects: { removeItems: { flare_ammo: 1 }, clearSeagulls: true, signal: 14 }, sfx: 'gunshot' }
        ]
      }
    ]
  },
  {
    id: 'day_whistleblower_beacon',
    title: '【林岚终章】公海记者调查船',
    phase: 'day',
    nature: 'rescue',
    visual: 'coast_guard',
    weight: 60,
    cooldownDays: 4,
    maxOccurrences: 3,
    isUrgent: true,
    conditions: {
      minDay: 24,
      requiredCrewAlive: ['linlan'],
      requiredFlags: ['linlan_arc_3'],
      requiredItems: ['blackbox'],
      minCompanionTrust: 40
    },
    targetCrew: 'linlan',
    description: '电波里切入一艘国际海事调查记者船的公开频道！林岚攥紧黑匣子与神经血清样本望向你：“就是现在！只要截住他们，HSM 再也捂不住沉钟号的真相了！”',
    choices: [
      {
        id: 'linlan_end_expose',
        label: '与林岚发信登船',
        outcomes: [
          { weight: 100, text: '记者船的桔色救生艇破雾而来！林岚紧握你的手跃上甲板，闪光灯与快门声撕破了盲海十年的沉默……', effects: { triggerEnding: 'E13_LINLAN_WHISTLEBLOWER' }, sfx: 'radio' }
        ]
      },
      {
        id: 'linlan_end_wait',
        label: '暂不撤离',
        outcomes: [
          { weight: 100, text: '林岚深吸一口气点点头：“好，我陪你把海底的帐也一起算清。”', effects: { playerSanity: 10, targetCrewTrust: 10 } }
        ]
      }
    ]
  },

  // --- 新增 18 个高张力黑夜恐怖、心理陷阱与多结局事件 ---
  {
    id: 'night_pirate_scavengers',
    title: '雾中劫船匪艇',
    phase: 'night',
    nature: 'physical',
    visual: 'fog_figure',
    weight: 18,
    cooldownDays: 5,
    maxOccurrences: 5,
    conditions: { minDay: 5 },
    description: '一艘拼凑铁皮艇猛地撞上船舷！两个双目赤红、饿疯了的落难水手举着锈铁管嘶吼：“把淡水和罐头全交出来！”',
    choices: [
      {
        id: 'pirate_harpoon',
        label: '举起鱼叉枪',
        requiredItem: 'harpoon_gun',
        requiresWorkingTool: true,
        outcomes: [
          { weight: 78, text: '寒光铁叉顶在匪首咽喉前！对方骂着狠话狼狈划进黑雾，还掉下一瓶淡水！', effects: { addItems: { fresh_water: 1 }, damageTool: { id: 'harpoon_gun', amount: 22 }, playerSanity: 6 }, sfx: 'gunshot' },
          { weight: 22, text: '双方爆发短兵厮杀！你虽击退劫匪，肩膀却挨了狠狠一铁管！', effects: { playerHp: -22, damageTool: { id: 'harpoon_gun', amount: 28 } }, sfx: 'scare' }
        ]
      },
      {
        id: 'pirate_flare_blind',
        label: '发射信号弹',
        requiredItem: 'flare_ammo',
        outcomes: [
          { weight: 100, text: '炽烈镁光晃瞎劫匪双眼！铁皮艇惨叫着撞进浓雾，再也不敢靠近！', effects: { removeItems: { flare_ammo: 1 }, signal: 10, playerSanity: 8 }, sfx: 'gunshot' }
        ]
      },
      {
        id: 'pirate_bribe',
        label: '交出两份罐头',
        requiredItem: 'canned_food',
        outcomes: [
          { weight: 100, text: '疯癫水手一把夺过罐头狂笑着划远，至少保住了性命。', effects: { removeItems: { canned_food: 2 }, playerSanity: -8 } }
        ]
      },
      {
        id: 'pirate_fight_bare',
        label: '抄起木桨死拼到底！',
        outcomes: [
          { weight: 35, text: '你拼命挥桨把一人砸下水，逼退了匪艇，自己也挂了彩！', effects: { playerHp: -20, hullHp: -12 }, sfx: 'creak' },
          { weight: 65, text: '双拳难敌铁管！你被打得头破血流，匪徒洗劫了补给还砸裂船舷！', effects: { playerHp: -34, hullHp: -18, removeItems: { fresh_water: 1, canned_food: 1 }, nextDayApDelta: -1 }, sfx: 'scare' }
        ]
      }
    ]
  },
  {
    id: 'night_doppelganger_voice',
    title: '水下的你的声音',
    phase: 'night',
    nature: 'impostor',
    visual: 'shadow_crew',
    weight: 18,
    cooldownDays: 5,
    maxOccurrences: 4,
    conditions: { minDay: 6, anyCrewAlive: true },
    targetCrew: 'random',
    description: '漆黑船舷外骤然响起和你一模一样的声音，焦急地朝{CREW}大喊：“快拉我上去！船上那个是假的！我才刚游回来！”{CREW}脸色煞白地举起了铁撬棍！',
    clues: {
      catReaction: 'hiss',
      compassBehavior: 'spinning',
      flashlightResult: '水面下根本没有人体轮廓，只有一张紧贴浪皮的空洞人脸！',
      detailHint: '平时的信任与暗号在此刻决定生死！'
    },
    choices: [
      {
        id: 'dopple_flash_expose',
        label: '打开手电筒照水下',
        requiredItem: 'flashlight',
        requiresWorkingTool: true,
        outcomes: [
          { weight: 100, text: '强光拆穿了水面下那张浮皮怪物！{CREW}长舒一口气，两人背靠背度过寒夜。', effects: { damageTool: { id: 'flashlight', amount: 18 }, targetCrewTrust: 16, paranoia: -12 }, sfx: 'scare' }
        ]
      },
      {
        id: 'dopple_calm_proof',
        label: '开口试探',
        outcomes: [
          { weight: 65, text: '{CREW}听出真伪放下撬棍，水下那张脸发出不甘的咕噜声沉入深海。', effects: { targetCrewTrust: 12, playerSanity: -6 } },
          { weight: 35, text: '{CREW}在恐惧中惊慌失措，险些一棍砸中你！整晚谁也没敢合眼！', effects: { playerHp: -16, paranoia: 22, targetCrewTrust: -14, nextDayApDelta: -1 }, sfx: 'scare' }
        ]
      },
      {
        id: 'dopple_harpoon_water',
        label: '使用鱼叉枪',
        requiredItem: 'harpoon_gun',
        requiresWorkingTool: true,
        outcomes: [
          { weight: 100, text: '黑水爆开刺耳尖啸，模仿你的声音瞬间化作气泡消散！', effects: { damageTool: { id: 'harpoon_gun', amount: 18 }, gaze: 8, playerSanity: 4 }, sfx: 'gunshot' }
        ]
      }
    ]
  },
  {
    id: 'night_parasite_mist',
    title: '深海孢子潮',
    phase: 'night',
    nature: 'physical',
    visual: 'storm',
    weight: 16,
    cooldownDays: 5,
    maxOccurrences: 4,
    conditions: { minDay: 6 },
    description: '海面浮起一层荧光紫粉尘雾，呼吸间满是腐烂海贝的甜腻腥气——孢子正往肺里钻！',
    choices: [
      {
        id: 'spore_tarp',
        label: '拉起黑伞油布',
        requiredItem: 'tarp',
        requiresWorkingTool: true,
        outcomes: [
          { weight: 100, text: '油布隔绝了绝大部分毒孢，你们安稳熬过紫雾！', effects: { damageTool: { id: 'tarp', amount: 22 } } }
        ]
      },
      {
        id: 'spore_scuba',
        label: '戴上潜水装备',
        requiredItem: 'scuba',
        requiresWorkingTool: true,
        outcomes: [
          { weight: 100, text: '呼吸阀完美挡住毒雾，一夜毫发无伤！', effects: { damageTool: { id: 'scuba', amount: 16 } } }
        ]
      },
      {
        id: 'spore_breathe',
        label: '拿衣服蒙脸硬撑到黎明',
        outcomes: [
          { weight: 100, text: '天亮时剧烈咳嗽、浑身滚烫——毒孢钻进了伤口与肺叶！', effects: { playerInfection: 2, playerHp: -14, allCrewHp: -12, nextDayApDelta: -1 }, sfx: 'scare' }
        ]
      }
    ]
  },
  {
    id: 'night_dead_mans_chest',
    title: '铁链钩起的沉海保险柜',
    phase: 'night',
    nature: 'physical',
    visual: 'none',
    weight: 15,
    cooldownDays: 7,
    maxOccurrences: 2,
    conditions: { minDay: 7, requiredItems: ['anchor'] },
    description: '船底突然猛地一沉！抛下的铁锚似乎牢牢钩住海底一只厚重保险柜，拉得木船船尾不断吃水下陷！',
    choices: [
      {
        id: 'chest_haul_hard',
        label: '拼死绞缆把保险柜拉上船！',
        requiredItem: 'anchor',
        requiresWorkingTool: true,
        outcomes: [
          { weight: 62, text: '铁锚链磨得火星四溅，保险柜轰然翻进艇内！里面塞着【急救箱】【信号弹 ×2】与【淡水】！', effects: { damageTool: { id: 'anchor', amount: 42 }, hullHp: -14, addItems: { medkit: 1, flare_ammo: 2, fresh_water: 1 }, nextDayApDelta: -1 }, sfx: 'creak' },
          { weight: 38, text: '缆绳崩断反抽，木船险些进水倾覆！只顺手捞到 2 份废铁。', effects: { damageTool: { id: 'anchor', amount: 60 }, hullHp: -22, playerHp: -16, addItems: { scrap: 2 } }, sfx: 'scare' }
        ]
      },
      {
        id: 'chest_cut_free',
        label: '果断松链脱钩保船要紧',
        outcomes: [
          { weight: 100, text: '船身猛然弹起恢复平稳，保住了救生艇与铁锚。', effects: { damageTool: { id: 'anchor', amount: 14 } } }
        ]
      }
    ]
  },
  {
    id: 'night_radio_reverse_code',
    title: '倒放的遇难名单',
    phase: 'night',
    nature: 'hallucination',
    visual: 'fog_figure',
    weight: 15,
    cooldownDays: 6,
    maxOccurrences: 3,
    conditions: { minDay: 5, requiredItems: ['radio'] },
    description: '未开机的短波电台自己亮起红灯，用冰冷的倒放女声逐一念出沉钟号失踪船员的名字……最后清晰地停在了你的名字上。',
    choices: [
      {
        id: 'rcode_decode',
        label: '忍着寒意监听完整频段并记下',
        requiredItem: 'radio',
        requiresWorkingTool: true,
        outcomes: [
          { weight: 70, text: '在毛骨悚然的倒放声末尾藏着一组航标坐标！求救信号大涨，并拼出【达米安残页 III】！', effects: { signal: 18, addItems: { log_page_3: 1 }, playerSanity: -14, gaze: 10 }, sfx: 'radio' },
          { weight: 30, text: '广播骤然变成你自己的尖叫声，耳膜仿佛被钢针贯穿！', effects: { playerSanity: -26, nextDayApDelta: -1, gaze: 12 }, sfx: 'scare' }
        ]
      },
      {
        id: 'rcode_battery_pull',
        label: '立刻抠出电池砸断电流',
        outcomes: [
          { weight: 100, text: '哪怕没装电池，喇叭还是发出一声轻笑才彻底安静下来。', effects: { playerSanity: -8, damageTool: { id: 'radio', amount: 12 } } }
        ]
      }
    ]
  },
  {
    id: 'night_false_lighthouse',
    title: '礁石上的假灯塔',
    phase: 'night',
    nature: 'impostor',
    visual: 'lighthouse',
    weight: 17,
    cooldownDays: 6,
    maxOccurrences: 3,
    conditions: { minDay: 8, minGaze: 20 },
    description: '浓雾前方竟出现一束温暖旋转的黄白灯塔光！耳边还传来隐约海港钟声，诱惑着你立刻全速划向光源！',
    clues: {
      catReaction: 'hiss',
      compassBehavior: 'spinning',
      flashlightResult: '手电照向光柱下方——那根本不是海岸，是一排挂满遇难船员油灯的锋利黑礁！',
      detailHint: '真灯塔绝不会出现在罗盘乱转的深海区！'
    },
    choices: [
      {
        id: 'flh_charge',
        label: '划向灯光',
        outcomes: [
          { weight: 100, text: '轰隆！！船底狠狠撞上挂满骷髅灯笼的黑礁！那根本是吞船的诱饵陷阱！', effects: { hullHp: -36, playerHp: -22, playerSanity: -18, nextDayApDelta: -1 }, sfx: 'scare' }
        ]
      },
      {
        id: 'flh_compass_steer',
        label: '使用铜罗盘',
        requiredItem: 'compass',
        requiresWorkingTool: true,
        outcomes: [
          { weight: 100, text: '你冷静绕开死神礁石，还从外圈碎木里捞起【信号弹 ×1】与【废铁 ×1】！', effects: { addItems: { flare_ammo: 1, scrap: 1 }, damageTool: { id: 'compass', amount: 12 }, playerSanity: 8 }, sfx: 'splash' }
        ]
      },
      {
        id: 'flh_anchor_stop',
        label: '抛下重铁锚',
        requiredItem: 'anchor',
        requiresWorkingTool: true,
        outcomes: [
          { weight: 100, text: '片刻后黄灯倏地熄灭，礁石像巨兽脊背般缓缓潜回水底……好险！', effects: { damageTool: { id: 'anchor', amount: 16 }, playerSanity: 4 } }
        ]
      }
    ]
  },
  {
    id: 'night_red_rain_blessing',
    title: '腥红温雨',
    phase: 'night',
    nature: 'hallucination',
    visual: 'blood_moon',
    weight: 16,
    cooldownDays: 6,
    maxOccurrences: 3,
    conditions: { minDay: 6 },
    description: '漆黑云层降下温热粘稠的暗红雨点，滴在嘴唇上带着诡异的甘甜铁锈味。干渴的喉咙疯狂催促你张嘴畅饮……',
    choices: [
      {
        id: 'rrain_tarp',
        label: '撑起黑伞油布',
        requiredItem: 'tarp',
        requiresWorkingTool: true,
        outcomes: [
          { weight: 100, text: '油布上溅满猩红水珠，但你们滴水未沾安然过夜。', effects: { damageTool: { id: 'tarp', amount: 20 }, gaze: -4 } }
        ]
      },
      {
        id: 'rrain_drink',
        label: '太渴了……仰头喝下温热红雨',
        outcomes: [
          { weight: 100, text: '喉咙瞬间滋润，可脑海里涌入无数不属于你的海底溺亡记忆！', effects: { playerThirst: 45, playerSanity: -24, playerInfection: 1, gaze: 18 }, sfx: 'sonar' }
        ]
      },
      {
        id: 'rrain_hide',
        label: '蜷缩舱底紧闭嘴唇忍过去',
        outcomes: [
          { weight: 100, text: '湿黏红雨浸透衣领，寒意渗入骨髓。', effects: { playerSanity: -10, playerInfection: 1, gaze: 8 } }
        ]
      }
    ]
  },
  {
    id: 'night_sunken_submarine',
    title: '锈蚀老潜艇浮出换气',
    phase: 'night',
    nature: 'neutral',
    visual: 'ghost_ship',
    weight: 15,
    cooldownDays: 8,
    maxOccurrences: 2,
    conditions: { minDay: 8 },
    description: '伴随轰鸣气泡，一艘布满绿锈的古老潜艇在十米外破水浮起。指挥塔顶盖咔哒旋开，一只套着湿橡胶手套的手朝你递出一只金属密封盒……',
    choices: [
      {
        id: 'sub_trade_scrap',
        label: '递过去 2 份废铁换取金属盒',
        requiredItem: 'scrap',
        outcomes: [
          { weight: 100, text: '潜艇舱盖迅速合拢下潜。你打开密封盒，收获【急救箱 ×1】、【淡水 ×1】与【电池 ×1】！', effects: { removeItems: { scrap: 2 }, addItems: { medkit: 1, fresh_water: 1, battery: 1 }, traderPactsDelta: 1, gaze: 6 }, sfx: 'sonar' }
        ]
      },
      {
        id: 'sub_radio_hail',
        label: '开启短波电台',
        requiredItem: 'radio',
        requiresWorkingTool: true,
        outcomes: [
          { weight: 100, text: '电台传回 1974 年的旧电码与航向指引——求救信号推进了一大截！', effects: { signal: 22, damageTool: { id: 'radio', amount: 14 }, playerSanity: -6 }, sfx: 'radio' }
        ]
      },
      {
        id: 'sub_back_away',
        label: '来历不明，划离潜艇漩涡',
        outcomes: [
          { weight: 100, text: '老潜艇无声沉入深海，只留下大片油花。', effects: { playerSanity: 4 } }
        ]
      }
    ]
  },
  {
    id: 'night_cat_nightmare_ward',
    title: '黑影扑床 · 雾爪护主',
    phase: 'night',
    nature: 'impostor',
    visual: 'shadow_crew',
    weight: 16,
    cooldownDays: 8,
    maxOccurrences: 2,
    conditions: { minDay: 8, hasCat: true, minDanger: 2 },
    description: '半夜你被冰冷窒息感惊醒——一团细长漆黑影鬼正贴在你胸口伸爪掐喉！船猫雾爪尖叫着纵身跃起扑向黑影面门！',
    choices: [
      {
        id: 'catward_flash_save',
        label: '打开手电筒',
        requiredItem: 'flashlight',
        requiresWorkingTool: true,
        outcomes: [
          { weight: 100, text: '雪白强光灼散影鬼！雾爪轻巧落回你肩头呼噜蹭脸，毫发无伤！', effects: { damageTool: { id: 'flashlight', amount: 24 }, playerSanity: 14, gaze: -8 }, sfx: 'heal' }
        ]
      },
      {
        id: 'catward_let_cat_block',
        label: '动弹不得，只能靠雾爪拼死挡灾',
        outcomes: [
          { weight: 55, text: '雾爪疯狂撕咬黑影替你捡回一条命，自己却受惊负伤躲进角落瑟瑟发抖……', effects: { playerHp: -10, playerSanity: -14 }, sfx: 'scare' },
          { weight: 45, text: '雾爪扑落海面与黑影一同坠入深水！你保住了性命，可船舷上从此再也没有那道温暖橘影……', effects: { loseCat: true, playerSanity: -28 }, sfx: 'scare' }
        ]
      }
    ]
  },
  {
    id: 'night_hallucination_feast',
    title: '甲板上的温热盛宴',
    phase: 'night',
    nature: 'hallucination',
    visual: 'smiling_moon',
    weight: 18,
    cooldownDays: 5,
    maxOccurrences: 4,
    conditions: { minDay: 5, maxPlayerSanity: 58 },
    description: '不知何时，破旧木板中央摆上了冒着白气的烤肉、面包与清澈泉水！香味勾得你口水直流——快吃吧！',
    lowSanityOverride: {
      sanityThreshold: 50,
      glitchedTitle: '★ 补给奇迹！丰盛晚餐 ★',
      glitchedDescription: '太棒了！热腾腾的烤全鸡与纯净山泉水就摆在面前！快大口吃下补满体力吧，不要怀疑！'
    },
    clues: {
      catReaction: 'hiss',
      compassBehavior: 'spinning',
      flashlightResult: '灯光下哪有什么烤肉——盘子里全是生锈铁钉、烂海藻与发黑死鱼骨！',
      detailHint: '这艘破船上不可能凭空出现热腾腾的烤鸡！'
    },
    choices: [
      {
        id: 'feast_eat_trap',
        label: '大口吞下烤肉与泉水！',
        glitchedLabel: '大口狂吃补满生命与饱腹！！',
        outcomes: [
          { weight: 100, text: '满嘴腥咸与铁锈割破了口腔——你刚才生吞了一把锈钉与腐烂海藻！', effects: { playerHp: -26, playerInfection: 2, playerSanity: -18, nextDayApDelta: -1 }, sfx: 'scare' }
        ]
      },
      {
        id: 'feast_sedative',
        label: '服用镇静剂',
        requiredItem: 'sedative',
        outcomes: [
          { weight: 100, text: '药力化开，幻觉盛宴瞬间化作冰冷海水，你的神智恢复清澈！', effects: { removeItems: { sedative: 1 }, playerSanity: 28, paranoia: -16 }, sfx: 'heal' }
        ]
      },
      {
        id: 'feast_dump',
        label: '闭上眼一把掀翻进海里',
        outcomes: [
          { weight: 100, text: '海面传出几声沉闷铁块落水声。你冷汗涔涔，好险没上当！', effects: { playerSanity: 10, gaze: -4 } }
        ]
      }
    ]
  },
  {
    id: 'night_abyssal_choir',
    title: '百骸合唱团',
    phase: 'night',
    nature: 'hallucination',
    visual: 'fog_figure',
    weight: 16,
    cooldownDays: 6,
    maxOccurrences: 4,
    conditions: { minDay: 9, minGaze: 30 },
    description: '数十具穿着沉钟号橙色救生衣的苍白浮尸围成一圈，仰面漂在水上齐声哼唱古老的水手安魂歌，节奏与你的心跳完全重合！',
    choices: [
      {
        id: 'choir_radio_jam',
        label: '开启短波电台',
        requiredItem: 'radio',
        requiresWorkingTool: true,
        outcomes: [
          { weight: 100, text: '刺耳电波电流震碎诡异和声，浮尸缓缓沉回雾海！', effects: { damageTool: { id: 'radio', amount: 18 }, playerSanity: 8, gaze: -8 }, sfx: 'radio' }
        ]
      },
      {
        id: 'choir_isaac_counter',
        label: '请艾萨克开口',
        requiredCrew: 'isaac',
        outcomes: [
          { weight: 100, text: '艾萨克平静念完最后一句，浮尸齐刷刷合上双目沉入海底，水面留下 1 份珍贵【镇静剂】！', effects: { addItems: { sedative: 1 }, playerSanity: 14, gaze: -12, targetCrewTrust: 14 }, sfx: 'sonar' }
        ]
      },
      {
        id: 'choir_endure',
        label: '死死捂住耳朵熬到天亮',
        outcomes: [
          { weight: 100, text: '歌声直接钻进颅骨，天亮时你浑身脱力、冷汗湿透！', effects: { playerSanity: -22, gaze: 12, nextDayApDelta: -1 }, sfx: 'scare' }
        ]
      }
    ]
  },
  {
    id: 'night_storm_double_crisis',
    title: '双峰怒涛：保船还是保粮',
    phase: 'night',
    nature: 'physical',
    visual: 'storm',
    weight: 18,
    cooldownDays: 5,
    maxOccurrences: 5,
    conditions: { minDay: 10 },
    description: '两道十米高的断头巨浪接连拍下！木船底板喀嚓崩裂，同时绑补给箱的绳索被巨浪扯断，木箱正滑向船尾！',
    choices: [
      {
        id: 'double_anchor_hold',
        label: '抛下重铁锚',
        requiredItem: 'anchor',
        requiresWorkingTool: true,
        outcomes: [
          { weight: 100, text: '重铁锚硬生生拽住船头顶过巨浪，船与补给全保住了！', effects: { damageTool: { id: 'anchor', amount: 34 }, hullHp: -10 }, sfx: 'splash' }
        ]
      },
      {
        id: 'double_save_hull',
        label: '舍弃部分补给，全力堵漏保船！',
        outcomes: [
          { weight: 100, text: '一瓶淡水与一盒罐头滚进黑海，但你死死压住了船身免于倾覆！', effects: { removeItems: { fresh_water: 1, canned_food: 1 }, hullHp: -12, playerSanity: -8 }, sfx: 'creak' }
        ]
      },
      {
        id: 'double_save_crate',
        label: '拼死抱紧补给箱任凭船体硬抗！',
        outcomes: [
          { weight: 100, text: '你保住了口粮，但巨浪把船板拍裂数道大口子，自己也被木桩砸成重伤！', effects: { hullHp: -34, playerHp: -22, nextDayApDelta: -1 }, sfx: 'scare' }
        ]
      }
    ]
  },
  {
    id: 'night_kraken_debt_final',
    title: '深渊讨债：巨鱿绞杀',
    phase: 'night',
    nature: 'physical',
    visual: 'kraken',
    weight: 28,
    cooldownDays: 3,
    maxOccurrences: 99,
    conditions: { minDay: 34, minDanger: 4 },
    description: '你在盲海逗留太久了！海面彻底沸腾，十二条巨柱般漆黑触须从四面八方扣死救生艇——深渊收账员亲自来清账了！',
    choices: [
      {
        id: 'kdebt_anchor_smash',
        label: '抛下重铁锚',
        requiredItem: 'anchor',
        requiresWorkingTool: true,
        outcomes: [
          { weight: 75, text: '铁锚崩出大片裂纹，但你硬生生砸退了深渊收账者！', effects: { damageTool: { id: 'anchor', amount: 55 }, hullHp: -24, playerHp: -16, addFlags: ['survived_kraken'], nextDayApDelta: -1 }, sfx: 'splash' },
          { weight: 25, text: '铁锚断落海底，船身重创勉强漂脱，但下次绝不会再有好运！', effects: { damageTool: { id: 'anchor', amount: 100 }, hullHp: -38, playerHp: -24, addFlags: ['survived_kraken'], nextDayApDelta: -1 }, sfx: 'scare' }
        ]
      },
      {
        id: 'kdebt_harpoon_frenzy',
        label: '使用鱼叉枪',
        requiredItem: 'harpoon_gun',
        requiresWorkingTool: true,
        outcomes: [
          { weight: 70, text: '滚烫墨血浇了你满身，你顶着重伤硬生生杀出触须绞网！', effects: { damageTool: { id: 'harpoon_gun', amount: 52 }, hullHp: -28, playerHp: -24, addFlags: ['survived_kraken'], nextDayApDelta: -1 }, sfx: 'gunshot' },
          { weight: 30, text: '鱼叉折断在厚皮上，墨黑触须合拢将木船垂直拖向无光海沟……', effects: { triggerEnding: 'E18_DEBT_COLLECTED' }, sfx: 'scare' }
        ]
      },
      {
        id: 'kdebt_helpless',
        label: '无力抵抗深渊收账',
        outcomes: [
          { weight: 100, text: '十二条漆黑触须如合上账簿般稳稳扣死船舷，将整艘救生艇拖入无底海沟……', effects: { triggerEnding: 'E18_DEBT_COLLECTED' }, sfx: 'scare' }
        ]
      }
    ]
  },

  // --- 5 个全新专属多结局终局事件（E12 / E14 / E15 / E16 / E17） ---
  {
    id: 'night_trawler_smuggle_escape',
    title: '无名渔船的暗舱（偷渡逃生）',
    phase: 'night',
    nature: 'rescue',
    visual: 'rescue_ship',
    weight: 50,
    cooldownDays: 4,
    maxOccurrences: 3,
    isUrgent: true,
    conditions: { minDay: 22, minLettersSent: 2, requiredFlags: ['bottle_trawler_alerted'] },
    description: '那艘捡到你漂流瓶的老旧拖网渔船熄着航行灯悄悄贴上船舷！船老大压低声音扔下绳梯：“HSM 封锁船就在外圈，想活命就躲进我鱼舱偷渡回去！”',
    choices: [
      {
        id: 'trawler_stowaway_pay',
        label: '付两份罐头登船',
        requiredItem: 'canned_food',
        outcomes: [
          { weight: 100, text: '你翻身跃上绳梯钻进冰冷腥咸的鱼舱！引擎低鸣启动，老渔船载着你们悄然穿出盲海封锁……', effects: { removeItems: { canned_food: 2 }, triggerEnding: 'E12_MERCHANT_STOWAWAY' }, sfx: 'splash' }
        ]
      },
      {
        id: 'trawler_stowaway_compass',
        label: '交出铜罗盘登船',
        requiredItem: 'compass',
        outcomes: [
          { weight: 100, text: '船老大掂了掂铜罗盘满意点头，一把将你们拉进鱼舱全速撤离雾区！', effects: { removeItems: { compass: 1 }, triggerEnding: 'E12_MERCHANT_STOWAWAY' }, sfx: 'splash' }
        ]
      },
      {
        id: 'trawler_stowaway_decline',
        label: '谢绝并划开',
        outcomes: [
          { weight: 100, text: '船老大摇摇头扔下一瓶淡水与信号弹，渔船很快隐没在雾海里。', effects: { addItems: { fresh_water: 1, flare_ammo: 1 }, signal: 12 } }
        ]
      }
    ]
  },
  {
    id: 'night_greg_iron_breakout',
    title: '【老格雷格终章】焊死船头硬撞雾墙',
    phase: 'night',
    nature: 'rescue',
    visual: 'lighthouse',
    weight: 60,
    cooldownDays: 4,
    maxOccurrences: 3,
    isUrgent: true,
    conditions: {
      minDay: 24,
      requiredCrewAlive: ['greg'],
      requiredFlags: ['greg_arc_3'],
      minMotorProgress: 70,
      minCompanionTrust: 40
    },
    targetCrew: 'greg',
    description: '老格雷格满手黑油一把拍亮船尾柴油机，钢板焊死在船头寒光凛凛！他咧嘴狂笑：“浅海暗礁缺口就在前面五百米！油门踩到底，老子带你直接撞穿鬼雾墙！”',
    choices: [
      {
        id: 'greg_end_ram',
        label: '与老格雷格发动马达',
        outcomes: [
          { weight: 100, text: '柴油机爆出震天怒吼！加固木艇如一头铁牛撞碎冰冷暗礁，迎着真实黎明的海风杀出盲海！', effects: { triggerEnding: 'E14_GREG_IRON_VOYAGE' }, sfx: 'gunshot' }
        ]
      },
      {
        id: 'greg_end_hold',
        label: '先留一留',
        outcomes: [
          { weight: 100, text: '老格雷格抹了把脸点点头：“行，引擎一直给你热着！”', effects: { motorProgress: 20, targetCrewTrust: 8 } }
        ]
      }
    ]
  },
  {
    id: 'night_isaac_seal_pact',
    title: '【艾萨克终章】第十三声封海钟',
    phase: 'night',
    nature: 'rescue',
    visual: 'the_one',
    weight: 60,
    cooldownDays: 4,
    maxOccurrences: 3,
    isUrgent: true,
    conditions: {
      minDay: 24,
      requiredCrewAlive: ['isaac'],
      requiredFlags: ['isaac_arc_3'],
      requiredItems: ['sonar_core'],
      minCompanionTrust: 40
    },
    targetCrew: 'isaac',
    description: '海面雾墙裂开一道漆黑古门，十二声海底钟鸣接连炸响。艾萨克托起发光的青铜声呐核望向你：“只差最后第十三声钟鸣——我们可以永远封死盲海，只是我们也将成为新的守钟人。”',
    choices: [
      {
        id: 'isaac_end_seal',
        label: '与艾萨克启动声呐核',
        outcomes: [
          { weight: 100, text: '庄严的第十三声青铜钟鸣横扫万里黑潮！风暴平息、雾门合拢，从此再无无辜船只坠入深渊……', effects: { triggerEnding: 'E15_ISAAC_NEW_KEEPER' }, sfx: 'sonar' }
        ]
      },
      {
        id: 'isaac_end_refuse',
        label: '我们要活着回家，不能留在这里！',
        outcomes: [
          { weight: 100, text: '艾萨克轻叹着收起声呐核，温和一笑：“那我们就用它炸碎契约，一起回家。”', effects: { playerSanity: 14, gaze: -10, targetCrewTrust: 12 } }
        ]
      }
    ]
  },
  {
    id: 'night_cannibal_aftermath',
    title: '空座上的咀嚼声',
    phase: 'night',
    nature: 'rescue',
    visual: 'shadow_crew',
    weight: 55,
    cooldownDays: 4,
    maxOccurrences: 2,
    isUrgent: true,
    conditions: { minDay: 22, soloOnly: true, requiredFlags: ['committed_cannibalism'] },
    description: '一艘过路搜救艇的探照灯终于锁定了孤零零的木船。可当你举手呼救时，船头沾血的空座位上分明传来一声熟悉的轻笑与湿冷咀嚼声……',
    choices: [
      {
        id: 'cannibal_board_rescue',
        label: '爬上搜救艇',
        outcomes: [
          { weight: 100, text: '你活了下来。只是每当夜深人静闭上眼睛，船头那道空座位永远跟着你回到了陆地……', effects: { triggerEnding: 'E16_CARNIVAL_OF_HUNGER' }, sfx: 'scare' }
        ]
      },
      {
        id: 'cannibal_refuse',
        label: '继续漂流',
        outcomes: [
          { weight: 100, text: '你躲进黑雾目送搜救艇离开，罪孽与寒风陪着你走向盲海深处。', effects: { playerSanity: -16, gaze: 18 } }
        ]
      }
    ]
  },
  {
    id: 'night_trader_final_offer',
    title: '提灯人的第二盏绿灯',
    phase: 'night',
    nature: 'neutral',
    visual: 'night_trader',
    weight: 55,
    cooldownDays: 4,
    maxOccurrences: 2,
    isUrgent: true,
    conditions: { minDay: 20, minTraderPacts: 3 },
    description: '提灯渡鸦舟第四次无声靠舷。这次斗篷人没有摊开货物，而是缓缓将一盏温热跳动的幽绿铜灯与一支黑木桨递到你面前：“你已偿清三份契约……愿接下这盏灯，摆渡盲海迷途人吗？”',
    choices: [
      {
        id: 'trader_accept_lantern',
        label: '接过幽绿油灯',
        outcomes: [
          { weight: 100, text: '你握紧温热铜灯，饥寒、痛楚与死亡刹那远去——黑潮深处从此多了一盏安静指引迷航者的幽绿孤灯。', effects: { triggerEnding: 'E17_NIGHT_TRADER_APPRENTICE' }, sfx: 'sonar' }
        ]
      },
      {
        id: 'trader_decline_gift',
        label: '谢绝油灯',
        outcomes: [
          { weight: 100, text: '斗篷人低声轻笑，将【急救箱 ×1】、【淡水 ×2】与【信号弹 ×1】留在船头后永远消失在黑雾里。', effects: { addItems: { medkit: 1, fresh_water: 2, flare_ammo: 1 }, signal: 18, playerSanity: 14 }, sfx: 'heal' }
        ]
      }
    ]
  }
];
