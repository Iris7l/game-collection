import type { CrewDefinition, CrewId, CrewRuntimeState, TrustTier } from '../types';

export const CREW_IDS: CrewId[] = ['linlan', 'greg', 'isaac'];

/**
 * Hidden 3-axis competency profile (1..4) for backend task efficiency:
 * Every crewmate is physically healthy & capable of general shipboard work
 * (fishing, hauling crates, patching hull, standing watch), while their
 * identity & personality grant distinct strengths and story arcs!
 */
export interface CrewAttributeProfile {
  phy: number; // 体能 / 体力作业（打捞、搏浪、对抗）
  tec: number; // 工程 / 机械维护（修船、修工具、改马达、调频）
  ins: number; // 洞察 / 心理抗压（医疗、垂钓手感、辨识异常与伪人）
}

export const CREW_ATTRIBUTES: Record<CrewId, CrewAttributeProfile> = {
  linlan: { phy: 2, tec: 2, ins: 4 },
  greg: { phy: 4, tec: 4, ins: 2 },
  isaac: { phy: 2, tec: 3, ins: 4 }
};

export const CREW_DATA: Record<CrewId, CrewDefinition> = {
  linlan: {
    id: 'linlan',
    name: '林岚',
    role: '随船医师',
    slots: 2,
    sprite: './assets/crew_linlan.png',
    traitTag: '医疗洞察',
    supportName: '应急清创',
    supportShort: '免急救箱包扎回血并压制感染',
    secretClue: '左腕有 1994 年夜班留下的缝合疤痕',
    loreStages: [
      '“出航前公司逼所有人打了防晕船针——瓶身编号其实是神经抑制剂。”',
      '“我曾没能救回姐姐，总听见海里有她的声音。上这艘船只是为了封口费。”',
      '“我量过你的脉搏，进雾后每分钟慢了十二下——和 1991 年那份档案一模一样。”'
    ],
    chatLines: [
      '“听诊器贴在船底，能听见海水在有节奏地呼吸。”',
      '“船上的粗活我也能搭把手，别把所有事全扛自己肩上。”',
      '“手边最好留支手电，黑雾里的东西怕强光。”'
    ],
    favoriteItem: 'medkit'
  },
  greg: {
    id: 'greg',
    name: '老格雷格',
    role: '资深轮机长',
    slots: 2,
    sprite: './assets/crew_greg.png',
    traitTag: '工程体能',
    supportName: '敲修加固',
    supportShort: '免材料修船体或把破损工具敲修如新',
    secretClue: '右手小指在格拉斯哥船厂留有老茧与旧疤',
    loreStages: [
      '“沉钟号不是撞礁——船底撞上了一根在水下垂直呼吸的青铜管。”',
      '“1991 年我改装过姐妹船长夜号，公司亲手焊死了救生电台的公开频段。”',
      '“凑够废料和海图，我能把船尾应急马达改出来，带咱们硬撞出这片死雾！”'
    ],
    chatLines: [
      '“木头嘎吱响不可怕，哪天彻底安静了才要命。”',
      '“捞箱子、修船板、甩鱼竿，只要有口饭吃，这副硬身板都能干！”',
      '“给我两块废铁，我能让这破船再飘十天。”'
    ],
    favoriteItem: 'scrap'
  },
  isaac: {
    id: 'isaac',
    name: '艾萨克',
    role: '海事档案员 / 随船牧师',
    slots: 2,
    sprite: './assets/crew_isaac.png',
    traitTag: '稳心秘辛',
    supportName: '低语安魂',
    supportShort: '强力安抚理智、驱散猜忌与幻听',
    secretClue: '黑皮航海日志第 60 页画满红墨水同心圆',
    loreStages: [
      '“前船长达米安不是逃走的——沉船前他自己打开舱门走进了黑海。”',
      '“盲海下不是神明，是一面专吃债务与记忆的青铜之镜。”',
      '“找齐声呐核心与前船长残页，在注视最盛的夜里反向广播，才能烧毁契约。”'
    ],
    chatLines: [
      '“今晚如果月亮在笑，千万别抬头看它。”',
      '“垂钓、看罗盘、守电台这些活计我都会，交给我一部分吧。”',
      '“心定下来，黑雾最爱挑发抖的人下手。”'
    ],
    favoriteItem: 'compass'
  }
};

export function getTrustTier(trust: number): TrustTier {
  if (trust >= 65) return 'devoted';
  if (trust >= 20) return 'trusted';
  if (trust >= -24) return 'neutral';
  if (trust >= -65) return 'suspicious';
  return 'hostile';
}

/** Crisp icon-first badges: clear separation of Hunger vs Thirst without wordy prose */
export function getCrewHungerBadge(c: CrewRuntimeState): { text: string; tone: 'good' | 'warn' | 'danger' } {
  if (c.hunger >= 60) return { text: '🍖 饱足', tone: 'good' };
  if (c.hunger >= 28) return { text: '🍖 饥饿', tone: 'warn' };
  return { text: '🍖 极饿', tone: 'danger' };
}

export function getCrewThirstBadge(c: CrewRuntimeState): { text: string; tone: 'good' | 'warn' | 'danger' } {
  if (c.thirst >= 60) return { text: '💧 润泽', tone: 'good' };
  if (c.thirst >= 28) return { text: '💧 口渴', tone: 'warn' };
  return { text: '💧 脱水', tone: 'danger' };
}

export function getCrewMoodBadge(c: CrewRuntimeState): { text: string; tone: 'good' | 'warn' | 'danger' } {
  if (c.sanity <= 28) return { text: '◉ 恍惚', tone: 'danger' };
  if (c.trust <= -30) return { text: '◉ 戒备', tone: 'danger' };
  if (c.sanity <= 55 || c.trust < 10) return { text: '◉ 焦躁', tone: 'warn' };
  if (c.trust >= 50) return { text: '◉ 信赖', tone: 'good' };
  return { text: '◉ 平静', tone: 'good' };
}

export function getCrewHealthBadge(c: CrewRuntimeState): { text: string; tone: 'good' | 'warn' | 'danger' } {
  if (c.hp <= 35 || c.infection >= 3) return { text: '♥ 危重', tone: 'danger' };
  if (c.hp <= 70 || c.infection >= 1) return { text: '♥ 受伤', tone: 'warn' };
  return { text: '♥ 健康', tone: 'good' };
}

export function getInfectionLabel(level: number): string {
  if (level <= 0) return '健康';
  if (level === 1) return '低烧';
  if (level === 2) return '恶化';
  if (level === 3) return '重度侵蚀';
  return '危重';
}
