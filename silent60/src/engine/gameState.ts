import { CREW_ATTRIBUTES, CREW_DATA, CREW_IDS } from '../data/crew';
import { DIFFICULTIES, ITEMS } from '../data/items';
import {
  formatEventText,
  getAliveCrewIds,
  getCompanionId,
  hasWorkingItem,
  rollOutcome,
  selectEventForPhase
} from './eventEngine';
import { audioEngine } from './audioEngine';
import type {
  CrewId,
  CrewRuntimeState,
  DifficultyId,
  EndingId,
  EventChoice,
  EventEffect,
  GameModeId,
  GameState,
  InventoryItemState,
  ItemId,
  LogEntry,
  MetaProgress,
  NightStance,
  SeaWeather
} from '../types';

// ============================================================================
// Core Simulation & Survival State Machine (Hidden Deep Simulation Engine)
// Harmonized 30-day survival pacing modeled after Don't Sleep With The Fishes
// & 60 Seconds! Reatomized: tight economy, weather tactics, night watch stance,
// Agony infection spiral, salt corrosion, and Day 14/24/35 threat escalation!
// ============================================================================

export const WEATHER_META: Record<
  SeaWeather,
  { icon: string; name: string; hint: string }
> = {
  fog: { icon: '🌫', name: '浓雾', hint: '能见度低，海况平稳' },
  rain: { icon: '🌧', name: '暴雨', hint: '可接雨水补淡水 · 难钓鱼' },
  squall: { icon: '⛈', name: '风暴前兆', hint: '今夜必有巨浪或巨兽，快修船留锚' },
  blood_tide: { icon: '🩸', name: '血潮', hint: '鱼群异变 · 深海异宝与凝视大增' },
  dead_calm: { icon: '🕯', name: '死寂', hint: '电台信号暴涨 · 极易招伪人与幽灵' }
};

const META_STORAGE_KEY = 'silent60_black_tide_meta_v2';
const AUTOSAVE_STORAGE_KEY = 'silent60_black_tide_autosave_v1';

export function saveActiveRun(state: GameState): void {
  try {
    if (state.phase === 'day' || state.phase === 'night') {
      localStorage.setItem(AUTOSAVE_STORAGE_KEY, JSON.stringify(state));
    }
  } catch {
    // ignore storage quota errors
  }
}

export function loadActiveRun(): GameState | null {
  try {
    const raw = localStorage.getItem(AUTOSAVE_STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as Partial<GameState>;
    if (parsed && typeof parsed.day === 'number' && parsed.player && parsed.inventory && parsed.crew) {
      return {
        mode: 'apocalypse',
        weather: 'fog',
        nightStance: 'rest',
        pendingApDelta: 0,
        rainCollectedToday: false,
        catPettedToday: false,
        traderPacts: 0,
        ...parsed
      } as GameState;
    }
  } catch {
    // ignore parse errors
  }
  return null;
}

export function clearActiveRun(): void {
  try {
    localStorage.removeItem(AUTOSAVE_STORAGE_KEY);
  } catch {
    // ignore
  }
}

export function loadMetaProgress(): MetaProgress {
  try {
    const raw = localStorage.getItem(META_STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as Partial<MetaProgress>;
      const migratedEndings = (parsed.unlockedEndings ?? []).map((id) =>
        (id as string) === 'E01_SUNK_WITH_VESPER' ? 'E01_STARVED_ADRIFT' : id
      ) as EndingId[];
      return {
        runCount: parsed.runCount ?? 0,
        unlockedEndings: Array.from(new Set(migratedEndings)),
        unlockedLoreIds: parsed.unlockedLoreIds ?? [],
        bestDay: parsed.bestDay ?? 0,
        totalRunsSurvived: parsed.totalRunsSurvived ?? 0,
        bestScavengeItems: parsed.bestScavengeItems ?? 0
      };
    }
  } catch {
    // ignore storage errors
  }
  return {
    runCount: 0,
    unlockedEndings: [],
    unlockedLoreIds: [],
    bestDay: 0,
    totalRunsSurvived: 0,
    bestScavengeItems: 0
  };
}

export function saveMetaProgress(meta: MetaProgress): void {
  try {
    localStorage.setItem(META_STORAGE_KEY, JSON.stringify(meta));
  } catch {
    // ignore storage errors
  }
}

export function clamp(n: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, Math.round(n)));
}

export function rollDailyWeather(state: GameState): SeaWeather {
  const r = Math.random();
  const isLate = state.day >= 16;
  const highGaze = state.gaze >= 48 || state.headingBias === 'deep';
  if (highGaze && r < 0.22) return 'blood_tide';
  if (isLate && r < 0.44) return 'squall';
  if (r < 0.25) return 'rain';
  if (r < 0.46) return 'squall';
  if (r < 0.64) return 'dead_calm';
  if (r < 0.76 && state.day >= 6) return 'blood_tide';
  return 'fog';
}

export function createEmptyInventory(): Record<ItemId, InventoryItemState> {
  const inv = {} as Record<ItemId, InventoryItemState>;
  (Object.keys(ITEMS) as ItemId[]).forEach((id) => {
    inv[id] = {
      count: 0,
      durability: ITEMS[id].hasDurability ? 100 : undefined
    };
  });
  return inv;
}

export function createInitialCrew(): Record<CrewId, CrewRuntimeState> {
  const crew = {} as Record<CrewId, CrewRuntimeState>;
  CREW_IDS.forEach((id) => {
    crew[id] = {
      id,
      recruited: false,
      alive: true,
      hp: 100,
      hunger: 88,
      thirst: 88,
      sanity: 86,
      infection: 0,
      trust: 10,
      talkedToday: false,
      supportUsedToday: false,
      loreUnlocked: 0
    };
  });
  return crew;
}

export function createNewGameState(difficulty: DifficultyId, mode: GameModeId = 'apocalypse'): GameState {
  return {
    mode,
    difficulty,
    phase: 'scavenge',
    day: 1,
    weather: 'fog',
    nightStance: 'rest',
    pendingApDelta: 0,
    rainCollectedToday: false,
    catPettedToday: false,
    player: {
      hp: 100,
      hunger: 92,
      thirst: 92,
      sanity: 90,
      infection: 0,
      ap: 3,
      maxAp: 3,
      fedToday: false,
      drankToday: false
    },
    crew: createInitialCrew(),
    hasCat: false,
    seagulls: 0,
    traderPacts: 0,
    hullHp: 100,
    danger: 0,
    gaze: 8,
    signal: 0,
    paranoia: 8,
    lettersSent: 0,
    motorProgress: 0,
    headingBias: 'center',
    inventory: createEmptyInventory(),
    flags: [],
    eventHistory: {},
    driftingCrateAvailable: true,
    mimicCrateDays: 0,
    activeEvent: null,
    lastToast: '',
    logs: [],
    ending: null,
    deathReason: ''
  };
}

/** Survival Mode preset (like 60 Seconds! Survival): skips 60s scavenge and rolls random crew & gear! */
export function populateSurvivalPreset(state: GameState): void {
  const isHard = state.difficulty === 'drowning';
  const isCalm = state.difficulty === 'calm';
  addItem(state, 'canned_food', isHard ? 2 : isCalm ? 4 : 3);
  addItem(state, 'fresh_water', isHard ? 3 : isCalm ? 5 : 4);
  addItem(state, 'bait', isHard ? 1 : 2);
  addItem(state, 'bandage', 1);
  if (isCalm) addItem(state, 'medkit', 1);
  if (!isHard) addItem(state, 'sedative', 1);
  addItem(state, 'scrap', isHard ? 1 : 2);
  addItem(state, 'duct_tape', 1);
  addItem(state, 'battery', 1);
  addItem(state, 'flare_ammo', 1);
  addItem(state, 'message_bottle', 2);

  // Core tools + random subset so every Survival run feels genuinely different!
  addItem(state, 'flashlight', 1);
  addItem(state, 'radio', 1);
  addItem(state, 'compass', 1);
  addItem(state, 'tarp', 1);
  const bonusPool: ItemId[] = ['anchor', 'harpoon_gun', 'fishing_net', 'scuba', 'blackbox', 'flare_gun'];
  for (let i = bonusPool.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [bonusPool[i], bonusPool[j]] = [bonusPool[j], bonusPool[i]];
  }
  const pickCount = isHard ? 2 : isCalm ? 5 : 4;
  bonusPool.slice(0, pickCount).forEach((id) => addItem(state, id, 1));

  const pick: CrewId = CREW_IDS[Math.floor(Math.random() * CREW_IDS.length)];
  state.crew[pick].recruited = true;
  state.hasCat = !isHard && Math.random() < 0.72;
  state.phase = 'day';
  state.weather = 'fog';
  state.lastToast = `沉钟号沉没了。随行同伴是【${CREW_DATA[pick].name}】${state.hasCat ? '与船猫雾爪' : ''}。`;
  pushLog(state, state.lastToast, 'info');
}

/** Challenge Mode: Solo Adrift (孤舟绝境) — No companion, no cat, razor-thin supplies! */
export function populateSoloChallengePreset(state: GameState): void {
  const isCalm = state.difficulty === 'calm';
  addItem(state, 'canned_food', isCalm ? 3 : 2);
  addItem(state, 'fresh_water', isCalm ? 4 : 3);
  addItem(state, 'bait', 2);
  addItem(state, 'bandage', 1);
  addItem(state, 'scrap', 2);
  addItem(state, 'duct_tape', 1);
  addItem(state, 'message_bottle', 2);
  addItem(state, 'flashlight', 1);
  addItem(state, 'radio', 1);
  addItem(state, 'compass', 1);
  addItem(state, 'tarp', 1);
  addItem(state, 'harpoon_gun', 1);
  if (isCalm) addItem(state, 'anchor', 1);

  state.hasCat = false;
  state.danger = 1;
  state.gaze = 14;
  state.phase = 'day';
  state.weather = 'squall';
  state.lastToast = '【孤舟绝境】没有同伴，没有船猫，风暴正在逼近——看你孤身一人能撑过几个日夜！';
  pushLog(state, state.lastToast, 'warn');
}

export function pushLog(state: GameState, text: string, tone: LogEntry['tone'] = 'info'): void {
  const phaseLabel = state.phase === 'day' ? '昼' : state.phase === 'night' ? '夜' : '序';
  state.logs.unshift({ day: state.day, phase: phaseLabel, text, tone });
  state.lastToast = text;
  if (state.logs.length > 56) state.logs.length = 56;
}

export function addItem(state: GameState, id: ItemId, qty = 1): void {
  const slot = state.inventory[id];
  if (!slot) return;
  if (ITEMS[id].hasDurability) {
    slot.count = Math.max(1, Math.round(slot.count + qty));
    slot.durability = 100;
  } else {
    slot.count = Math.round((slot.count + qty) * 2) / 2;
  }
}

export function removeItem(state: GameState, id: ItemId, qty = 1): boolean {
  const slot = state.inventory[id];
  if (!slot || slot.count + 1e-6 < qty) return false;
  slot.count = Math.max(0, Math.round((slot.count - qty) * 2) / 2);
  if (slot.count <= 0 && ITEMS[id].hasDurability) {
    slot.count = 0;
    slot.durability = 0;
  }
  return true;
}

export function damageTool(state: GameState, id: ItemId, amount: number): void {
  const slot = state.inventory[id];
  if (!slot || slot.count <= 0 || slot.durability === undefined) return;
  slot.durability = Math.max(0, slot.durability - amount);
  if (slot.durability === 0) {
    pushLog(state, `${ITEMS[id].name}坏了。`, 'warn');
  }
}

export function triggerEnding(
  state: GameState,
  meta: MetaProgress,
  endingId: EndingId,
  deathReason = ''
): void {
  state.ending = endingId;
  state.deathReason = deathReason;
  state.phase = 'ending';
  state.activeEvent = null;

  meta.runCount += 1;
  meta.bestDay = Math.max(meta.bestDay, state.day);
  if (!meta.unlockedEndings.includes(endingId)) {
    meta.unlockedEndings.push(endingId);
  }
  const winEndings: EndingId[] = [
    'E05_SILENT_COAST_GUARD',
    'E07_BREAK_THE_FOG',
    'E10_DAWN_BREAKER',
    'E12_MERCHANT_STOWAWAY',
    'E13_LINLAN_WHISTLEBLOWER',
    'E14_GREG_IRON_VOYAGE',
    'E15_ISAAC_NEW_KEEPER'
  ];
  if (winEndings.includes(endingId)) {
    meta.totalRunsSurvived += 1;
  }
  const loreKeys: ItemId[] = ['blackbox', 'sonar_core', 'sea_chart', 'log_page_1', 'log_page_2', 'log_page_3'];
  loreKeys.forEach((k) => {
    if (state.inventory[k].count > 0 && !meta.unlockedLoreIds.includes(k)) {
      meta.unlockedLoreIds.push(k);
    }
  });
  saveMetaProgress(meta);
}

// ============================================================================
// DAYTIME POINT-AND-CLICK ACTIONS
// ============================================================================

export function useConsumableOnTarget(
  state: GameState,
  itemId: ItemId,
  target: 'player' | CrewId,
  half = false
): string {
  const avail = state.inventory[itemId].count;
  if (avail <= 0) return '物资不足。';

  const isPlayer = target === 'player';
  const crewMember = isPlayer ? null : state.crew[target];
  if (!isPlayer && (!crewMember || !crewMember.recruited || !crewMember.alive)) {
    return '同伴不在船上。';
  }
  const targetName = isPlayer ? '你' : CREW_DATA[target].name;

  if (itemId === 'canned_food') {
    const useHalf = half || avail < 1;
    const qty = useHalf ? 0.5 : 1;
    removeItem(state, 'canned_food', qty);
    const hGain = useHalf ? 34 : 62;
    const tGain = useHalf ? 4 : 8;
    if (isPlayer) {
      state.player.hunger = clamp(state.player.hunger + hGain, 0, 100);
      state.player.thirst = clamp(state.player.thirst + tGain, 0, 100);
      state.player.fedToday = true;
    } else if (crewMember) {
      crewMember.hunger = clamp(crewMember.hunger + hGain + 2, 0, 100);
      crewMember.thirst = clamp(crewMember.thirst + tGain, 0, 100);
      crewMember.trust = clamp(crewMember.trust + (useHalf ? 6 : 10), -100, 100);
    }
    audioEngine.playSfx('eat');
    const msg = useHalf ? `${targetName}吃了半盒鱼罐头。` : `${targetName}吃下一盒鱼罐头。`;
    pushLog(state, msg, 'good');
    return msg;
  }

  if (itemId === 'cooked_fish') {
    removeItem(state, 'cooked_fish', 1);
    if (isPlayer) {
      state.player.hunger = clamp(state.player.hunger + 50, 0, 100);
      state.player.thirst = clamp(state.player.thirst + 8, 0, 100);
      state.player.sanity = clamp(state.player.sanity + 6, 0, 100);
      state.player.fedToday = true;
    } else if (crewMember) {
      crewMember.hunger = clamp(crewMember.hunger + 52, 0, 100);
      crewMember.thirst = clamp(crewMember.thirst + 8, 0, 100);
      crewMember.sanity = clamp(crewMember.sanity + 8, 0, 100);
      crewMember.trust = clamp(crewMember.trust + 12, -100, 100);
    }
    audioEngine.playSfx('eat');
    const msg = `${targetName}吃了炭烤海鱼。`;
    pushLog(state, msg, 'good');
    return msg;
  }

  if (itemId === 'raw_fish') {
    removeItem(state, 'raw_fish', 1);
    const sickChance = state.weather === 'blood_tide' ? 0.42 : state.day >= 18 ? 0.3 : 0.22;
    const gotSick = Math.random() < sickChance;
    if (isPlayer) {
      state.player.hunger = clamp(state.player.hunger + 28, 0, 100);
      state.player.thirst = clamp(state.player.thirst + 5, 0, 100);
      if (gotSick) {
        state.player.infection = clamp(state.player.infection + 1, 0, 5);
        state.player.sanity = clamp(state.player.sanity - 5, 0, 100);
      }
    } else if (crewMember) {
      crewMember.hunger = clamp(crewMember.hunger + 30, 0, 100);
      crewMember.thirst = clamp(crewMember.thirst + 5, 0, 100);
      if (gotSick) {
        crewMember.infection = clamp(crewMember.infection + 1, 0, 5);
        crewMember.sanity = clamp(crewMember.sanity - 5, 0, 100);
      }
      crewMember.trust = clamp(crewMember.trust + 3, -100, 100);
    }
    audioEngine.playSfx('eat');
    const msg = gotSick
      ? `${targetName}咽下生鱼后胃里翻绞，发起低烧。`
      : `${targetName}吃下一条生鱼。`;
    pushLog(state, msg, gotSick ? 'warn' : 'info');
    return msg;
  }

  if (itemId === 'fresh_water') {
    const useHalf = half || avail < 1;
    const qty = useHalf ? 0.5 : 1;
    removeItem(state, 'fresh_water', qty);
    const tGain = useHalf ? 36 : 66;
    const sGain = useHalf ? 2 : 4;
    if (isPlayer) {
      state.player.thirst = clamp(state.player.thirst + tGain, 0, 100);
      state.player.sanity = clamp(state.player.sanity + sGain, 0, 100);
      state.player.drankToday = true;
    } else if (crewMember) {
      crewMember.thirst = clamp(crewMember.thirst + tGain + 2, 0, 100);
      crewMember.trust = clamp(crewMember.trust + (useHalf ? 6 : 10), -100, 100);
    }
    audioEngine.playSfx('drink');
    const msg = useHalf ? `${targetName}喝了半瓶淡水。` : `${targetName}喝下一瓶淡水。`;
    pushLog(state, msg, 'good');
    return msg;
  }

  if (itemId === 'medkit') {
    removeItem(state, 'medkit', 1);
    if (isPlayer) {
      state.player.hp = clamp(state.player.hp + 50, 0, 100);
      state.player.infection = clamp(state.player.infection - 2, 0, 5);
    } else if (crewMember) {
      crewMember.hp = clamp(crewMember.hp + 54, 0, 100);
      crewMember.infection = clamp(crewMember.infection - 2, 0, 5);
      crewMember.trust = clamp(crewMember.trust + 20, -100, 100);
    }
    audioEngine.playSfx('heal');
    const msg = `${targetName}用急救箱包扎清创，伤势与感染大幅好转！`;
    pushLog(state, msg, 'good');
    return msg;
  }

  if (itemId === 'bandage') {
    removeItem(state, 'bandage', 1);
    if (isPlayer) {
      state.player.hp = clamp(state.player.hp + 24, 0, 100);
      if (state.player.infection <= 2) {
        state.player.infection = clamp(state.player.infection - 1, 0, 5);
      }
    } else if (crewMember) {
      crewMember.hp = clamp(crewMember.hp + 26, 0, 100);
      if (crewMember.infection <= 2) {
        crewMember.infection = clamp(crewMember.infection - 1, 0, 5);
      }
      crewMember.trust = clamp(crewMember.trust + 10, -100, 100);
    }
    audioEngine.playSfx('heal');
    const heavyInf = isPlayer ? state.player.infection >= 3 : (crewMember?.infection ?? 0) >= 3;
    const msg = heavyInf
      ? `${targetName}缠上绷带暂时止血，但伤口已深度溃烂，仍需急救箱清创！`
      : `${targetName}缠好绷带止血。`;
    pushLog(state, msg, heavyInf ? 'warn' : 'good');
    return msg;
  }

  if (itemId === 'sedative') {
    removeItem(state, 'sedative', 1);
    if (isPlayer) {
      state.player.sanity = clamp(state.player.sanity + 36, 0, 100);
    } else if (crewMember) {
      crewMember.sanity = clamp(crewMember.sanity + 38, 0, 100);
      crewMember.trust = clamp(crewMember.trust + 10, -100, 100);
    }
    state.paranoia = clamp(state.paranoia - 12, 0, 100);
    audioEngine.playSfx('heal');
    const msg = `${targetName}服下镇静剂，尖锐耳鸣暂时退散。`;
    pushLog(state, msg, 'good');
    return msg;
  }

  return '无法直接使用。';
}

export function performFishing(state: GameState, useBait: boolean): string {
  if (state.player.ap < 1) return '今天已经没力气了，入睡迎接明天吧。';
  state.player.ap -= 1;

  let baitUsed = false;
  if (useBait && state.inventory.bait.count > 0) {
    removeItem(state, 'bait', 1);
    baitUsed = true;
  }

  audioEngine.playSfx('splash');
  const catBonus = state.hasCat ? 0.07 : 0;
  const baitBonus = baitUsed ? 0.38 : 0;
  const rainPenalty = state.weather === 'rain' || state.weather === 'squall' ? -0.15 : 0;
  const lateDepletion = state.day >= 18 ? -0.08 : 0;
  const roll = Math.random();

  // Rare lore hook (Damian Log Page III)
  if (state.day >= 7 && state.inventory.log_page_3.count === 0 && roll < (state.weather === 'blood_tide' ? 0.16 : 0.08)) {
    addItem(state, 'log_page_3', 1);
    const msg = '鱼钩拉起一只焊死的铜管，里面卷着【达米安残页 III】！';
    pushLog(state, msg, 'lore');
    return msg;
  }

  const fishChance = Math.max(0.16, 0.31 + baitBonus + catBonus + rainPenalty + lateDepletion);
  if (roll < fishChance) {
    const taintedChance = state.weather === 'blood_tide' ? 0.36 : state.day >= 18 ? 0.18 : 0.04;
    if (Math.random() < taintedChance) {
      addItem(state, 'raw_fish', 1);
      state.player.sanity = clamp(state.player.sanity - 8, 0, 100);
      state.gaze = clamp(state.gaze + 5, 0, 100);
      const msg = '拉上来一条长着人齿的灰白怪鱼……必须拿废铁烤透才敢吃！';
      pushLog(state, msg, 'warn');
      return msg;
    }

    const bigCatch = Math.random() < (baitUsed ? 0.32 : 0.08);
    const qty = bigCatch ? 2 : 1;
    addItem(state, 'raw_fish', qty);
    const msg = bigCatch
      ? `力搏黑浪！拉起一条沉甸甸的深海大鱼（生鱼 ×${qty}）！`
      : '浮标一沉，成功钓起一条冰冷的银海鱼。';
    pushLog(state, msg, 'good');
    return msg;
  }

  if (roll < fishChance + 0.11) {
    const lootPool: ItemId[] = ['scrap', 'battery', 'message_bottle', 'bait'];
    const picked = lootPool[Math.floor(Math.random() * lootPool.length)];
    addItem(state, picked, 1);
    const msg = `鱼线勾住一只浮袋，摸出【${ITEMS[picked].name}】！`;
    pushLog(state, msg, 'info');
    return msg;
  }

  if (roll < fishChance + 0.24) {
    addItem(state, 'scrap', 1);
    const msg = '拉起一团缠满锈铁丝的海藻，勉强拆出【废铁 ×1】。';
    pushLog(state, msg, 'info');
    return msg;
  }

  const trashLines = [
    '半天只拉上一只发臭的破橡胶靴，白费一趟体力……',
    '鱼线挂到水底黑藻断了，空手而归。',
    '一只苍白空塑料瓶浮上水面——挂鱼饵才好咬钩。'
  ];
  const msg = trashLines[Math.floor(Math.random() * trashLines.length)];
  pushLog(state, msg, 'warn');
  return msg;
}

/** Active Fishing Net Cast: consumes 1 AP + 30 net durability (max ~3 casts per full net!) */
export function performNetCast(state: GameState): string {
  if (state.player.ap < 1) return '今天已经没力气撒网了。';
  if (!hasWorkingItem(state, 'fishing_net', true)) return '需要完好的抄网！';
  state.player.ap -= 1;
  damageTool(state, 'fishing_net', 30);
  audioEngine.playSfx('splash');

  const roll = Math.random();
  if (roll < 0.54) {
    const qty = Math.random() < 0.34 ? 2 : 1;
    addItem(state, 'raw_fish', qty);
    if (Math.random() < 0.25) addItem(state, 'bait', 1);
    const msg = `一网兜起银亮鱼群（生鱼 ×${qty}），网绳磨断了几根。`;
    pushLog(state, msg, 'good');
    return msg;
  }
  if (roll < 0.78) {
    const pool: ItemId[] = ['scrap', 'message_bottle', 'bait', 'bandage', 'duct_tape'];
    const picked = pool[Math.floor(Math.random() * pool.length)];
    addItem(state, picked, 1);
    const msg = `抄网捞住随波漂过的包裹，收获【${ITEMS[picked].name}】！`;
    pushLog(state, msg, 'good');
    return msg;
  }
  state.player.sanity = clamp(state.player.sanity - 6, 0, 100);
  const msg = '网兜沉得吓人，拉起却灌满黑泥和腐烂水藻，什么能用的也没有……';
  pushLog(state, msg, 'warn');
  return msg;
}

/**
 * High-Risk / Variable-Reward Deep Dive (Rebalanced strictly against Don't Sleep With The Fishes!):
 * - Costs 2 AP + heavy 42-48 Scuba durability (max ~2 dives before repair!) + Gaze +14
 * - 32% empty/danger roll (only scrap or empty-handed + cut/infection/sanity hit!)
 * - 46% single useful wreck item (1 item, NEVER guaranteed 2 items!)
 * - 22% jackpot / key lore relic (sonar_core, sea_chart, log_page_2, or medkit + scrap)
 */
export function performScubaDive(state: GameState): string {
  if (state.player.ap < 2) return '下潜沉船残骸需要 2 点体力！';
  if (!hasWorkingItem(state, 'scuba', true)) return '需要完好的潜水装备！';
  state.player.ap -= 2;
  const wear = 42 + Math.floor(Math.random() * 8); // 42..49 durability wear!
  damageTool(state, 'scuba', wear);
  state.gaze = clamp(state.gaze + 14, 0, 100);
  audioEngine.playSfx('splash');

  const isBlood = state.weather === 'blood_tide';
  const linlanAlive = state.crew.linlan.recruited && state.crew.linlan.alive && state.crew.linlan.trust >= 20;

  // High underwater risk: 36% base (46% in blood tide), slightly eased by Lin Lan
  const hazardRate = (isBlood ? 0.46 : 0.36) - (linlanAlive ? 0.08 : 0);
  let hazardNote = '';
  if (Math.random() < hazardRate) {
    const dmg = 16 + Math.floor(Math.random() * 14); // -16..-29 HP!
    state.player.hp = clamp(state.player.hp - dmg, 0, 100);
    if (Math.random() < 0.5) {
      state.player.infection = clamp(state.player.infection + 1, 0, 5);
      hazardNote = '（遭暗礁毒刺割伤并引发感染！）';
    } else {
      hazardNote = '（被水下尖铁与冰冷黑影扯伤！）';
    }
    state.player.sanity = clamp(state.player.sanity - 10, 0, 100);
  }

  const roll = Math.random();

  // 30% Bust / Low-yield dive (prevents infinite scuba farming!)
  if (roll < 0.3) {
    if (Math.random() < 0.55) {
      addItem(state, 'scrap', 1);
      const msg = `船底浑浊发黑、氧气快见底了，只撬回 1 份【废铁】便仓皇浮出！${hazardNote}`;
      pushLog(state, msg, 'warn');
      return msg;
    }
    state.player.sanity = clamp(state.player.sanity - 8, 0, 100);
    const msg = `水下氧气管猛烈抽搐，你隐约看见一只苍白手掌贴住面罩——空手逃回船面！${hazardNote}`;
    pushLog(state, msg, 'danger');
    return msg;
  }

  // 24% Key Lore / Deep Relic discovery window
  if (roll < 0.54) {
    if (state.day >= 5 && state.inventory.sonar_core.count === 0 && Math.random() < (isBlood ? 0.65 : 0.45)) {
      addItem(state, 'sonar_core', 1);
      const msg = `你在漆黑礁石缝里摸到一枚温热跳动的【青铜声呐核】！水下有巨物缓缓睁开了眼……${hazardNote}`;
      pushLog(state, msg, 'lore');
      return msg;
    }
    if (state.inventory.sea_chart.count === 0 && Math.random() < 0.55) {
      addItem(state, 'sea_chart', 1);
      const msg = `你在沉船暗格里找到一卷防水的【暗流海图】！${hazardNote}`;
      pushLog(state, msg, 'lore');
      return msg;
    }
    if (state.day >= 6 && state.inventory.log_page_2.count === 0 && Math.random() < 0.55) {
      addItem(state, 'log_page_2', 1);
      const msg = `你在船长室碎柜里翻出【达米安残页 II】！${hazardNote}`;
      pushLog(state, msg, 'lore');
      return msg;
    }
  }

  // Standard dive reward: 1 single high-value item (rare 22% bonus scrap!)
  const pool: ItemId[] = ['medkit', 'canned_food', 'fresh_water', 'flare_ammo', 'battery', 'duct_tape', 'sedative', 'bandage'];
  const p1 = pool[Math.floor(Math.random() * pool.length)];
  addItem(state, p1, 1);
  const bonusScrap = Math.random() < 0.22;
  if (bonusScrap) addItem(state, 'scrap', 1);
  const msg = `顶着刺骨水压潜入残骸，抢回【${ITEMS[p1].shortName}】${bonusScrap ? '与 1 废铁' : ''}！${hazardNote}`;
  pushLog(state, msg, hazardNote ? 'warn' : 'good');
  return msg;
}

/** Rainwater Harvester during Rain or Squall weather */
export function performCollectRain(state: GameState): string {
  if (state.weather !== 'rain' && state.weather !== 'squall') return '只有雨天才能接雨水。';
  if (state.rainCollectedToday) return '今天已经接过雨水了。';
  if (state.player.ap < 1) return '今天体力不足。';

  state.player.ap -= 1;
  state.rainCollectedToday = true;
  audioEngine.playSfx('splash');

  if (hasWorkingItem(state, 'tarp', true)) {
    damageTool(state, 'tarp', 10);
    addItem(state, 'fresh_water', 2);
    const msg = '支起黑伞油布接满雨水，收获【淡水 ×2】。';
    pushLog(state, msg, 'good');
    return msg;
  }

  addItem(state, 'fresh_water', 1);
  state.player.sanity = clamp(state.player.sanity - 4, 0, 100);
  let chill = '';
  if (Math.random() < (state.weather === 'squall' ? 0.3 : 0.18)) {
    state.player.infection = clamp(state.player.infection + 1, 0, 5);
    chill = '淋透冷雨后开始发冷。';
  }
  const msg = `淋雨接回【淡水 ×1】。${chill}`;
  pushLog(state, msg, chill ? 'warn' : 'info');
  return msg;
}

/** Compass Steering: Shift boat heading toward shallow shipping lanes or deep Black Tide! */
export function performSetHeading(state: GameState, heading: 'shore' | 'center' | 'deep'): string {
  if (state.headingBias === heading) return '当前正是这个航向。';
  const hasCompass = hasWorkingItem(state, 'compass', true);
  if (!hasCompass) {
    if (state.player.ap < 1) return '没有铜罗盘，徒手改舵需要 1 点体力。';
    state.player.ap -= 1;
  } else {
    damageTool(state, 'compass', 6);
  }
  state.headingBias = heading;
  state.flags = state.flags.filter((f) => f !== 'heading_shore' && f !== 'heading_deep');
  if (heading === 'shore') state.flags.push('heading_shore');
  if (heading === 'deep') state.flags.push('heading_deep');
  audioEngine.playClick();

  const label =
    heading === 'shore'
      ? '调整舵角朝浅海航道划去——更易遇见货轮、警卫队与灯塔。'
      : heading === 'deep'
        ? '逆风切入黑潮深处——深海异宝、夜商与真结局线索大幅增加，但也更致命！'
        : '收起木桨随波漂流，航向回归均衡。';
  pushLog(state, label, heading === 'deep' ? 'warn' : 'info');
  return label;
}

/** Scrape hull-eating mutated barnacles before they chew the lifeboat apart! */
export function performScrapeBarnacles(state: GameState): string {
  if (!state.flags.includes('hull_barnacles')) return '船底目前很干净。';
  if (state.player.ap < 1) return '今天体力不足。';
  state.player.ap -= 1;
  state.flags = state.flags.filter((f) => f !== 'hull_barnacles');
  if (hasWorkingItem(state, 'harpoon_gun', true)) {
    damageTool(state, 'harpoon_gun', 10);
  } else {
    state.player.hp = clamp(state.player.hp - 6, 0, 100);
  }
  audioEngine.playSfx('creak');
  const msg = '费力刮净船底像牙齿般咬住木板的苍白藤壶，船体不再持续漏水！';
  pushLog(state, msg, 'good');
  return msg;
}

export function performSendBottle(state: GameState): string {
  if (state.player.ap < 1) return '今天体力不足。';
  if (state.inventory.message_bottle.count < 1) return '没有空漂流瓶了。';
  state.player.ap -= 1;
  removeItem(state, 'message_bottle', 1);
  state.lettersSent += 1;
  state.signal = clamp(state.signal + 15, 0, 100);
  state.player.sanity = clamp(state.player.sanity + 5, 0, 100);
  audioEngine.playSfx('splash');
  const msg =
    state.lettersSent === 1
      ? '你封好求救坐标抛进暗流（已寄第 1 封漂流瓶）！过几天留意雾外渔船的回音浮标！'
      : `你又抛出一封求救瓶（已寄第 ${state.lettersSent} 封）！顺着洋流，夜航偷渡渔船与警卫队更容易找来！`;
  pushLog(state, msg, 'good');
  return msg;
}

export function performRadioTune(state: GameState): string {
  if (state.player.ap < 1) return '今天体力不足。';
  if (!hasWorkingItem(state, 'radio', true)) return '缺少完好的短波电台！';
  state.player.ap -= 1;
  const calmBoost = state.weather === 'dead_calm' ? 1.4 : 1.0;
  const gain = Math.round((14 + Math.floor(Math.random() * 6)) * calmBoost);
  state.signal = clamp(state.signal + gain, 0, 100);
  state.gaze = clamp(state.gaze + 4, 0, 100);
  damageTool(state, 'radio', 18);
  audioEngine.playSfx('radio');

  const msg =
    state.signal >= 85
      ? '电台里终于传来清晰的海岸警卫队应答声！留神今晚的海面！'
      : state.weather === 'dead_calm'
        ? '死寂海面电波异常通透！求救信号大幅推进了一截！'
        : '短波滴滴作响，微弱的求救信号又往公海推进了一段。';
  pushLog(state, msg, 'good');
  return msg;
}

export function performCookFish(state: GameState): string {
  if (state.inventory.raw_fish.count < 1 || state.inventory.scrap.count < 1) {
    return '烤鱼需要 1 生鱼 + 1 废铁点火。';
  }
  removeItem(state, 'raw_fish', 1);
  removeItem(state, 'scrap', 1);
  addItem(state, 'cooked_fish', 1);
  audioEngine.playSfx('heal');
  const msg = '借铁罐点起一小簇火苗，烤出香气扑鼻的【炭烤海鱼】！';
  pushLog(state, msg, 'good');
  return msg;
}

export function performRepairHull(state: GameState): string {
  if (state.player.ap < 1) return '今天体力不足。';
  if (state.inventory.scrap.count < 1) return '修船需要至少 1 份废铁零件。';
  state.player.ap -= 1;
  removeItem(state, 'scrap', 1);
  const gregAlive = state.crew.greg.recruited && state.crew.greg.alive;
  const gain = gregAlive ? 26 : 18;
  state.hullHp = clamp(state.hullHp + gain, 0, 100);
  audioEngine.playSfx('creak');
  const msg = gregAlive ? '在老格雷格指点下钉紧木板，船体扎实多了！' : '你铆补了漏水船缝，船体稳固了一些。';
  pushLog(state, msg, 'good');
  return msg;
}

export function performRepairTool(state: GameState, toolId: ItemId, useBattery = false): string {
  const slot = state.inventory[toolId];
  if (!slot || slot.count <= 0 || slot.durability === undefined) return '未持有该工具。';
  if (slot.durability >= 100) return '这件工具还完好无损。';

  if (useBattery && (toolId === 'flashlight' || toolId === 'radio')) {
    if (state.inventory.battery.count < 1) return '缺少干电池。';
    removeItem(state, 'battery', 1);
    slot.durability = clamp(slot.durability + 50, 0, 100);
    audioEngine.playPickup();
    const msg = `换上新电池，${ITEMS[toolId].shortName}恢复了一半电力！`;
    pushLog(state, msg, 'good');
    return msg;
  }

  const isPrecision = toolId === 'scuba' || toolId === 'radio';

  if (state.inventory.duct_tape.count > 0 && state.player.ap >= 1) {
    state.player.ap -= 1;
    removeItem(state, 'duct_tape', 1);
    const gain = isPrecision ? 35 : 46;
    slot.durability = clamp(slot.durability + gain, 0, 100);
    audioEngine.playSfx('creak');
    const msg = isPrecision
      ? `耗费 1 体力拿防水胶带勉强封补【${ITEMS[toolId].shortName}】（+${gain}% 耐久）。`
      : `用防水胶带缠紧【${ITEMS[toolId].shortName}】（+${gain}% 耐久）！`;
    pushLog(state, msg, 'good');
    return msg;
  }

  if (state.inventory.scrap.count >= 2 && state.player.ap >= 1) {
    state.player.ap -= 1;
    removeItem(state, 'scrap', 2);
    const gain = isPrecision ? 30 : 38;
    slot.durability = clamp(slot.durability + gain, 0, 100);
    audioEngine.playSfx('creak');
    const msg = `拿 2 废铁敲敲打打粗修了【${ITEMS[toolId].shortName}】（+${gain}% 耐久）。`;
    pushLog(state, msg, 'good');
    return msg;
  }

  return '修工具需要 1 体力 + 1 胶带（或 2 废铁）。';
}

export function performUpgradeMotor(state: GameState): string {
  if (state.player.ap < 1) return '今天体力不足。';
  if (state.inventory.scrap.count < 2) return '改装船尾马达需要 2 份废铁。';
  if (state.motorProgress >= 100) return '应急马达已经改装完毕！';
  state.player.ap -= 1;
  removeItem(state, 'scrap', 2);
  const gregAlive = state.crew.greg.recruited && state.crew.greg.alive;
  const gain = gregAlive ? 38 : 28;
  state.motorProgress = clamp(state.motorProgress + gain, 0, 100);
  if (state.motorProgress >= 100 && !state.flags.includes('motor_ready')) {
    state.flags.push('motor_ready');
  }
  audioEngine.playSfx('creak');
  const msg =
    state.motorProgress >= 100
      ? '应急推进马达轰隆启动！只要手头有《暗流海图》，就能找机会冲出雾墙！'
      : `敲修船尾应急马达（进度 ${state.motorProgress}%），离发动又近了一步。`;
  pushLog(state, msg, 'good');
  return msg;
}

/** Heavy Haul: Opening a drifting crate solo costs 2 AP (or let a healthy companion haul it!).
 *  Leaving a crate unopened for 2+ days risks a daytime Mimic ambush! */
export function performOpenDriftingCrate(state: GameState): string {
  if (!state.driftingCrateAvailable) return '海面上没有漂流箱。';
  if (state.player.ap < 2) return '徒手拉起沉重的漂流木箱需要 2 点体力（或请健康同伴帮忙捞箱）！';
  state.player.ap -= 2;
  const age = state.mimicCrateDays;
  state.driftingCrateAvailable = false;
  state.mimicCrateDays = 0;
  state.flags = state.flags.filter((f) => f !== 'mimic_ready');

  // Mimic trap if player neglected the crate too long!
  if (age >= 2 && Math.random() < (age >= 3 ? 0.78 : 0.44)) {
    audioEngine.playSfx('scare');
    state.player.hp = clamp(state.player.hp - 24, 0, 100);
    state.player.sanity = clamp(state.player.sanity - 12, 0, 100);
    addItem(state, 'scrap', 1);
    const msg = '箱盖猛然裂开成满嘴灰白利齿——放太久异变成宝箱怪了！你拼死踹落海里，手臂鲜血淋漓！';
    pushLog(state, msg, 'danger');
    return msg;
  }

  const roll = Math.random();
  const rewards: ItemId[] = [];
  if (roll < 0.16) {
    // Soggy ruined crate: only scrap
    rewards.push('scrap');
  } else if (roll < 0.44) {
    rewards.push(Math.random() < 0.5 ? 'canned_food' : 'fresh_water', 'bait');
  } else if (roll < 0.72) {
    rewards.push('scrap', Math.random() < 0.5 ? 'duct_tape' : 'battery');
  } else if (roll < 0.9) {
    rewards.push('bandage', Math.random() < 0.5 ? 'flare_ammo' : 'message_bottle');
  } else {
    rewards.push('medkit');
    if (state.inventory.sea_chart.count === 0) rewards.push('sea_chart');
  }
  rewards.forEach((id) => addItem(state, id, 1));
  audioEngine.playPickup();

  const msg =
    rewards.length === 1 && rewards[0] === 'scrap'
      ? '撬开泡烂的木箱，里头全灌满海水，只拆出【废铁 ×1】……'
      : `费力撬开漂流箱，翻出：${rewards.map((r) => ITEMS[r].shortName).join('、')}！`;
  pushLog(state, msg, rewards.length === 1 && rewards[0] === 'scrap' ? 'warn' : 'good');
  return msg;
}

export function performTalkCrew(state: GameState, crewId: CrewId): string {
  if (state.player.ap < 1) return '今天已经累了，歇会儿吧。';
  const c = state.crew[crewId];
  if (!c || !c.recruited || !c.alive) return '同伴不在船上。';
  if (c.talkedToday) {
    const lines = CREW_DATA[crewId].chatLines;
    const msg = `${CREW_DATA[crewId].name}：${lines[Math.floor(Math.random() * lines.length)]}`;
    state.lastToast = msg;
    return msg;
  }

  state.player.ap -= 1;
  c.talkedToday = true;
  c.sanity = clamp(c.sanity + 16, 0, 100);
  c.trust = clamp(c.trust + 16, -100, 100);
  state.player.sanity = clamp(state.player.sanity + 7, 0, 100);
  state.paranoia = clamp(state.paranoia - 12, 0, 100);
  audioEngine.playClick();

  const def = CREW_DATA[crewId];
  if (c.loreUnlocked < 3) {
    const lore = def.loreStages[c.loreUnlocked];
    c.loreUnlocked += 1;
    const msg = `${def.name}压低声音：${lore}`;
    pushLog(state, msg, 'lore');
    return msg;
  }

  const msg = `${def.name}和你聊起陆地往事，紧绷的神经轻松了不少。`;
  pushLog(state, msg, 'info');
  return msg;
}

export function performCrewSupport(state: GameState, crewId: CrewId): string {
  if (state.player.ap < 1) return '今天体力不足。';
  const c = state.crew[crewId];
  if (!c || !c.recruited || !c.alive) return '同伴不在船上。';
  if (c.supportUsedToday) return '今天已经请对方帮过忙了。';
  if (c.trust < -20) return `${CREW_DATA[crewId].name}神色戒备，拒绝帮你。`;
  if (c.hunger < 30 || c.thirst < 30 || c.hp < 35 || c.infection >= 3) {
    return `${CREW_DATA[crewId].name}太虚弱了，先给点食物、淡水或药吧。`;
  }

  if (crewId === 'greg') {
    if (state.inventory.scrap.count < 1) {
      return '老格雷格的精修手艺至少需要 1 份废铁零件（不能凭空变零件）！';
    }
    state.player.ap -= 1;
    removeItem(state, 'scrap', 1);
    c.supportUsedToday = true;
    c.hunger = clamp(c.hunger - 8, 0, 100);
    c.thirst = clamp(c.thirst - 8, 0, 100);
    audioEngine.playSfx('creak');

    const brokenTool = (Object.keys(ITEMS) as ItemId[]).find(
      (id) => ITEMS[id].hasDurability && state.inventory[id].count > 0 && (state.inventory[id].durability ?? 100) < 75
    );
    if (brokenTool) {
      const gain = brokenTool === 'scuba' || brokenTool === 'radio' ? 45 : 58;
      state.inventory[brokenTool].durability = clamp((state.inventory[brokenTool].durability ?? 0) + gain, 0, 100);
      const msg = `老格雷格用 1 份废铁精修了【${ITEMS[brokenTool].shortName}】（+${gain}% 耐久，比你自己省一半料）！`;
      pushLog(state, msg, 'good');
      return msg;
    }
    state.hullHp = clamp(state.hullHp + 30, 0, 100);
    const msg = '老格雷格拿着 1 份废铁替你把船骨狠狠加固了一遍（船体大幅恢复）！';
    pushLog(state, msg, 'good');
    return msg;
  }

  state.player.ap -= 1;
  c.supportUsedToday = true;
  c.hunger = clamp(c.hunger - 7, 0, 100);
  c.thirst = clamp(c.thirst - 7, 0, 100);
  audioEngine.playSfx('heal');

  if (crewId === 'linlan') {
    if (state.inventory.bandage.count > 0) {
      removeItem(state, 'bandage', 1);
      state.player.hp = clamp(state.player.hp + 42, 0, 100);
      state.player.infection = clamp(state.player.infection - 2, 0, 5);
      const msg = '林岚借你的 1 卷绷带做了精细清创缝合，效果堪比急救箱！';
      pushLog(state, msg, 'good');
      return msg;
    }
    state.player.hp = clamp(state.player.hp + 14, 0, 100);
    if (state.player.infection <= 2) {
      state.player.infection = clamp(state.player.infection - 1, 0, 5);
    }
    const msg = '手头缺绷带，林岚只能替你简单冷敷止痛（手头有绷带时她能发挥急救箱级疗效）！';
    pushLog(state, msg, 'info');
    return msg;
  }

  // Isaac
  state.player.sanity = clamp(state.player.sanity + 16, 0, 100);
  c.sanity = clamp(c.sanity + 12, 0, 100);
  state.paranoia = clamp(state.paranoia - 14, 0, 100);
  state.gaze = clamp(state.gaze + 6, 0, 100);
  const msg = '艾萨克低声念起古老祷词安抚了心神，但深海似乎也听见了这串音节……';
  pushLog(state, msg, 'lore');
  return msg;
}

/**
 * Every healthy ship crewmate can pitch in on everyday boat chores (saves your AP!),
 * balanced against Don't Sleep With The Fishes Wellness Check — NO infinite 0-cost loops!
 */
export function performCrewChore(
  state: GameState,
  crewId: CrewId,
  chore: 'fish' | 'patch' | 'crate'
): string {
  const c = state.crew[crewId];
  const def = CREW_DATA[crewId];
  if (!c || !c.recruited || !c.alive) return '同伴不在船上。';
  if (c.supportUsedToday) return `${def.name}今天已经帮过忙，需要喘口气。`;
  if (c.trust < -15) return `${def.name}对你心存戒备，不愿搭把手。`;
  if (c.hunger < 30 || c.thirst < 30 || c.hp < 35 || c.sanity < 25 || c.infection >= 3) {
    return `${def.name}状态太差，先照顾好对方再请人帮忙吧。`;
  }

  const attr = CREW_ATTRIBUTES[crewId];

  if (chore === 'crate') {
    if (!state.driftingCrateAvailable) return '海面上没有漂流木箱。';
    if (state.player.ap < 1) return '体力不足。';
    const age = state.mimicCrateDays;
    state.player.ap -= 1;
    c.supportUsedToday = true;
    c.hunger = clamp(c.hunger - 10, 0, 100);
    c.thirst = clamp(c.thirst - 9, 0, 100);
    state.driftingCrateAvailable = false;
    state.mimicCrateDays = 0;
    state.flags = state.flags.filter((f) => f !== 'mimic_ready');

    if (age >= 2 && Math.random() < (age >= 3 ? 0.72 : 0.38)) {
      audioEngine.playSfx('scare');
      c.hp = clamp(c.hp - 18, 0, 100);
      c.sanity = clamp(c.sanity - 10, 0, 100);
      addItem(state, 'scrap', 1);
      const msg = `${def.name}刚撬开漂流箱就被宝箱怪咬伤了手，好在拼死踹回海里！`;
      pushLog(state, msg, 'danger');
      return msg;
    }

    const roll = Math.random();
    const pool: ItemId[] = ['canned_food', 'fresh_water', 'scrap', 'duct_tape', 'battery', 'bandage', 'message_bottle'];
    const p1 = pool[Math.floor(Math.random() * pool.length)];
    addItem(state, p1, 1);
    let extraText = '';
    if (roll < 0.35 + attr.phy * 0.06) {
      addItem(state, 'scrap', 1);
      extraText = '、废铁';
    }
    audioEngine.playPickup();
    const msg = `与${def.name}合力捞起漂流箱，翻出【${ITEMS[p1].shortName}${extraText}】！`;
    pushLog(state, msg, 'good');
    return msg;
  }

  if (chore === 'patch') {
    if (state.inventory.scrap.count < 1) {
      return `帮忙修船需要提供 1 份废铁零件（可省下你的体力并修得更牢）！`;
    }
    removeItem(state, 'scrap', 1);
    c.supportUsedToday = true;
    c.hunger = clamp(c.hunger - 9, 0, 100);
    c.thirst = clamp(c.thirst - 9, 0, 100);
    audioEngine.playSfx('creak');
    const gain = 12 + attr.tec * 4; // Greg (+28), Isaac (+24), Lin Lan (+20)
    state.hullHp = clamp(state.hullHp + gain, 0, 100);
    const msg = `${def.name}拿着你给的废铁替你大修船板，船体牢固了不少！`;
    pushLog(state, msg, 'good');
    return msg;
  }

  // chore === 'fish'
  c.supportUsedToday = true;
  c.hunger = clamp(c.hunger - 8, 0, 100);
  c.thirst = clamp(c.thirst - 7, 0, 100);
  audioEngine.playSfx('splash');
  const rainPenalty = state.weather === 'rain' || state.weather === 'squall' ? -0.14 : 0;
  const catchRate = Math.max(0.22, 0.36 + attr.ins * 0.09 + rainPenalty);
  if (Math.random() < catchRate) {
    const qty = Math.random() < attr.ins * 0.07 ? 2 : 1;
    addItem(state, 'raw_fish', qty);
    const msg = `${def.name}替你守了一阵鱼竿，稳稳拉起 ${qty} 条海鱼！`;
    pushLog(state, msg, 'good');
    return msg;
  }
  if (Math.random() < 0.45) {
    addItem(state, 'scrap', 1);
    const msg = `${def.name}甩竿没中鱼，只勾回 1 份废铁零件。`;
    pushLog(state, msg, 'info');
    return msg;
  }
  const msg = `${def.name}守了半晌鱼竿，只拉上一团湿海草。`;
  pushLog(state, msg, 'warn');
  return msg;
}

// ============================================================================
// NIGHT WATCH STANCE, TRANSITION & EVENT RESOLUTION
// ============================================================================

export function startNightPhase(state: GameState, meta: MetaProgress, stance: NightStance = 'rest'): void {
  state.phase = 'night';
  state.nightStance = stance;
  audioEngine.playSfx('bell');

  const compId = getCompanionId(state);
  const comp = compId ? state.crew[compId] : null;

  if (stance === 'rest') {
    if (state.player.hunger >= 25 && state.player.thirst >= 25) {
      state.player.hp = clamp(state.player.hp + 5, 0, 100);
    }
    state.player.sanity = clamp(state.player.sanity + 6, 0, 100);
  } else if (stance === 'watch') {
    // Trusted healthy companion shares night watch so you don't lose tomorrow's AP!
    if (comp && comp.trust >= 15 && comp.hp >= 40 && comp.sanity >= 35) {
      comp.sanity = clamp(comp.sanity - 6, 0, 100);
      pushLog(state, `${CREW_DATA[compId!].name}陪你轮班守夜，减轻了明天的疲惫。`, 'info');
    } else {
      state.pendingApDelta -= 1;
      pushLog(state, '你独自端坐船尾彻夜警戒，明天会非常疲惫。', 'warn');
    }
  } else if (stance === 'silent') {
    state.gaze = clamp(state.gaze - 6, 0, 100);
    state.player.sanity = clamp(state.player.sanity - 4, 0, 100);
    pushLog(state, '你们熄灭所有船灯，在伸手不见五指的黑雾里屏息静默。', 'info');
  }

  const resolution = selectEventForPhase('night', state, meta);
  state.activeEvent = resolution;

  if (resolution) {
    const hist = state.eventHistory[resolution.event.id] ?? { count: 0, lastDay: 0 };
    hist.count += 1;
    hist.lastDay = state.day;
    state.eventHistory[resolution.event.id] = hist;
    if (resolution.event.nature === 'physical' || resolution.event.nature === 'impostor') {
      audioEngine.playFoghorn();
    }
    // Night watch automatically reveals the first warning clue!
    if (stance === 'watch' && resolution.event.clues) {
      resolution.inspectedClues.memory = true;
    }
  }
}

export function inspectEventClue(
  state: GameState,
  kind: 'cat' | 'compass' | 'flashlight' | 'memory'
): string {
  const act = state.activeEvent;
  if (!act || !act.event.clues) return '周围静悄悄的，看不出多余端倪。';
  const clues = act.event.clues;

  if (kind === 'cat') {
    if (!state.hasCat) return '船上没有船猫雾爪。';
    act.inspectedClues.cat = true;
    const map = {
      calm: '雾爪安稳地蜷着舔爪——没有非人恶意。',
      uneasy: '雾爪压低耳朵，喉咙里发出戒备低呜。',
      hiss: '雾爪炸毛弓背，死死冲黑雾哈气！！',
      none: '雾爪没有异动。'
    };
    return map[clues.catReaction];
  }

  if (kind === 'compass') {
    if (!hasWorkingItem(state, 'compass', true)) return '手头没有完好的铜罗盘。';
    act.inspectedClues.compass = true;
    const map = {
      steady: '罗盘磁针稳稳指北，磁场正常。',
      tremble: '铜针微微发颤，水下有庞然大物。',
      spinning: '铜针疯狂打转！！外面不是普通生物！！'
    };
    return map[clues.compassBehavior];
  }

  if (kind === 'flashlight') {
    if (!hasWorkingItem(state, 'flashlight', true)) return '没有有电的手电筒。';
    act.inspectedClues.flashlight = true;
    return clues.flashlightResult;
  }

  act.inspectedClues.memory = true;
  if (act.resolvedTargetCrew) {
    const def = CREW_DATA[act.resolvedTargetCrew];
    return `想起${def.name}的特征（${def.secretClue}）——${clues.detailHint}`;
  }
  return clues.detailHint;
}

export function performPetCat(state: GameState): string {
  if (!state.hasCat) return '船上没有船猫雾爪。';
  audioEngine.playSfx('cat');
  if (state.catPettedToday) {
    const purrs = [
      '雾爪眯起琥珀色眼睛呼噜呼噜，尾巴扫过你的手腕。',
      '雾爪蜷回船舷，轻轻“喵”了一声。',
      '雾爪打了个哈欠，安安静静地替你盯着海面。'
    ];
    const msg = purrs[Math.floor(Math.random() * purrs.length)];
    state.lastToast = msg;
    return msg;
  }
  state.catPettedToday = true;
  state.player.sanity = clamp(state.player.sanity + 4, 0, 100);
  const msg = '雾爪呼噜呼噜蹭了蹭你的掌心，恐慌平复了一丝。';
  pushLog(state, msg, 'good');
  return msg;
}

export function applyEventEffect(
  state: GameState,
  eff: EventEffect,
  meta: MetaProgress,
  targetCrew?: CrewId
): void {
  const diff = DIFFICULTIES[state.difficulty];
  // Smooth 35-day lethality curve (tense escalation without unfair 2x instant-kill spikes)
  const dayEscalation =
    state.day >= 36 ? 1.55 : state.day >= 26 ? 1.3 : state.day >= 16 ? 1.15 : 1.0;
  const dmgScale = diff.damageMultiplier * dayEscalation;

  if (eff.playerHp) {
    const delta = eff.playerHp < 0 ? Math.round(eff.playerHp * dmgScale) : eff.playerHp;
    state.player.hp = clamp(state.player.hp + delta, 0, 100);
  }
  if (eff.playerHunger) state.player.hunger = clamp(state.player.hunger + eff.playerHunger, 0, 100);
  if (eff.playerThirst) state.player.thirst = clamp(state.player.thirst + eff.playerThirst, 0, 100);
  if (eff.playerSanity) state.player.sanity = clamp(state.player.sanity + eff.playerSanity, 0, 100);
  if (eff.playerInfection) state.player.infection = clamp(state.player.infection + eff.playerInfection, 0, 5);
  if (eff.nextDayApDelta) state.pendingApDelta = clamp(state.pendingApDelta + eff.nextDayApDelta, -2, 1);

  if (eff.hullHp) {
    const delta = eff.hullHp < 0 ? Math.round(eff.hullHp * dmgScale) : eff.hullHp;
    state.hullHp = clamp(state.hullHp + delta, 0, 100);
  }
  if (eff.repairHull) state.hullHp = clamp(state.hullHp + eff.repairHull, 0, 100);
  if (eff.danger) state.danger = clamp(state.danger + eff.danger, 0, 5);
  if (eff.gaze) state.gaze = clamp(state.gaze + eff.gaze, 0, 100);
  if (eff.signal) state.signal = clamp(state.signal + eff.signal, 0, 100);
  if (eff.paranoia) state.paranoia = clamp(state.paranoia + eff.paranoia, 0, 100);
  if (eff.motorProgress) {
    state.motorProgress = clamp(state.motorProgress + eff.motorProgress, 0, 100);
    if (state.motorProgress >= 100 && !state.flags.includes('motor_ready')) {
      state.flags.push('motor_ready');
    }
  }
  if (eff.lettersSentDelta) state.lettersSent += eff.lettersSentDelta;
  if (eff.traderPactsDelta) state.traderPacts += eff.traderPactsDelta;

  const alive = getAliveCrewIds(state);
  if (eff.allCrewTrust) alive.forEach((id) => (state.crew[id].trust = clamp(state.crew[id].trust + eff.allCrewTrust!, -100, 100)));
  if (eff.allCrewSanity) alive.forEach((id) => (state.crew[id].sanity = clamp(state.crew[id].sanity + eff.allCrewSanity!, 0, 100)));
  if (eff.allCrewHp) alive.forEach((id) => (state.crew[id].hp = clamp(state.crew[id].hp + eff.allCrewHp!, 0, 100)));

  if (targetCrew && state.crew[targetCrew]) {
    const c = state.crew[targetCrew];
    if (eff.targetCrewTrust) c.trust = clamp(c.trust + eff.targetCrewTrust, -100, 100);
    if (eff.targetCrewHp) c.hp = clamp(c.hp + eff.targetCrewHp, 0, 100);
    if (eff.targetCrewSanity) c.sanity = clamp(c.sanity + eff.targetCrewSanity, 0, 100);
    if (eff.targetCrewInfection) c.infection = clamp(c.infection + eff.targetCrewInfection, 0, 5);
    if (eff.killTargetCrew) {
      c.alive = false;
      c.hp = 0;
      c.deathCause = eff.killTargetCrew;
      pushLog(state, `${CREW_DATA[targetCrew].name}${eff.killTargetCrew}。`, 'danger');
    }
  }

  if (eff.addItems) {
    (Object.entries(eff.addItems) as [ItemId, number][]).forEach(([id, q]) => {
      if (q) addItem(state, id, q);
    });
  }
  if (eff.removeItems) {
    (Object.entries(eff.removeItems) as [ItemId, number][]).forEach(([id, q]) => {
      if (q) removeItem(state, id, q);
    });
  }
  if (eff.damageTool) {
    damageTool(state, eff.damageTool.id, eff.damageTool.amount);
  }

  if (eff.addFlags) {
    eff.addFlags.forEach((f) => {
      if (!state.flags.includes(f)) state.flags.push(f);
    });
  }
  if (eff.removeFlags) {
    state.flags = state.flags.filter((f) => !eff.removeFlags!.includes(f));
  }
  if (eff.addCat) state.hasCat = true;
  if (eff.loseCat) state.hasCat = false;
  if (eff.addSeagull) state.seagulls = clamp(state.seagulls + eff.addSeagull, 0, 3);
  if (eff.clearSeagulls) state.seagulls = 0;

  if (eff.triggerEnding) {
    triggerEnding(state, meta, eff.triggerEnding);
  }
}

export function resolveEventChoice(
  state: GameState,
  choice: EventChoice,
  meta: MetaProgress
): void {
  const act = state.activeEvent;
  if (!act || act.resolved) return;

  // Easter egg: trying to cannibalize Old Greg -> he bashes you with his heavy wrench!
  if (act.event.id === 'night_cannibal_tempt' && choice.id === 'commit_cannibal' && act.resolvedTargetCrew === 'greg') {
    audioEngine.playSfx('scare');
    act.resolved = true;
    act.resultText = '小刀刚靠近，老格雷格睁眼抄起铁扳手迎面砸下：“小崽子，我早防着你发疯了！”';
    act.resultTone = 'danger';
    state.player.hp = 0;
    pushLog(state, act.resultText, 'danger');
    triggerEnding(state, meta, 'E02_BLACK_SEA_CORPSE', '深夜偷袭老格雷格反被铁扳手击毙');
    return;
  }

  const outcome = rollOutcome(choice);
  if (outcome.sfx) audioEngine.playSfx(outcome.sfx);

  const formatted = formatEventText(outcome.text, act.resolvedTargetCrew);
  act.resolved = true;
  act.resultText = formatted;
  act.resultTone =
    outcome.effects.playerHp && outcome.effects.playerHp < -15
      ? 'danger'
      : outcome.effects.triggerEnding
        ? 'horror'
        : 'info';

  pushLog(state, formatted, act.resultTone);
  applyEventEffect(state, outcome.effects, meta, act.resolvedTargetCrew);

  if (!state.ending) {
    checkFatalEndings(state, meta);
  }
}

export function advanceToNextDay(state: GameState, meta: MetaProgress): void {
  if (state.ending) return;

  if (state.phase === 'day' && state.activeEvent?.resolved) {
    state.activeEvent = null;
    return;
  }

  const diff = DIFFICULTIES[state.difficulty];
  const prevWeather = state.weather;
  state.day += 1;
  state.phase = 'day';
  state.activeEvent = null;
  state.rainCollectedToday = false;
  state.catPettedToday = false;

  audioEngine.playSfx('dawn');

  // Danger escalates smoothly across a 35-day arc (D8->1, D15->2, D22->3, D29->4, D36->5)
  const baseDanger = Math.min(5, Math.floor((state.day - 1) / 7));
  if (baseDanger > state.danger) {
    state.danger = baseDanger;
  }

  // Steady Black Tide hull wear (manageable with scrap, never sudden surprise death)
  let hullErosion = state.day >= 32 ? 5 : state.day >= 20 ? 3 : state.day >= 10 ? 1 : 0;
  if (prevWeather === 'squall') hullErosion += 2;
  if (state.flags.includes('hull_barnacles')) hullErosion += 4;
  if (hullErosion > 0) {
    state.hullHp = clamp(state.hullHp - hullErosion, 0, 100);
    if (state.flags.includes('hull_barnacles')) {
      pushLog(state, '船底藤壶啃噬着木板，船体持续受损。', 'warn');
    } else if (state.day >= 20) {
      pushLog(state, '暗涌与盐蚀不断冲刷船板。', 'warn');
    }
  }

  // Rising Gaze pressure across the 30+ day arc
  const gazeRise = state.day >= 35 ? 5 : state.day >= 24 ? 3 : state.day >= 14 ? 2 : 1;
  state.gaze = clamp(state.gaze + gazeRise + (prevWeather === 'blood_tide' ? 3 : 0), 0, 100);

  // Roll today's new Sea Weather!
  state.weather = rollDailyWeather(state);

  // Passive tarp rainwater collection overnight during rainy/squall dawns
  if ((state.weather === 'rain' || state.weather === 'squall') && hasWorkingItem(state, 'tarp', true) && Math.random() < 0.25) {
    damageTool(state, 'tarp', 6);
    addItem(state, 'fresh_water', 1);
    pushLog(state, '黑伞油布兜住了昨夜的雨水，收获【淡水 ×1】。', 'good');
  }

  // Player daily vital tick (balanced with 0.5 half-rationing across a 30+ day arc)
  state.player.hunger = clamp(state.player.hunger - Math.round(14 * diff.hungerDecayRate), 0, 100);
  state.player.thirst = clamp(state.player.thirst - Math.round(17 * diff.thirstDecayRate), 0, 100);

  if (diff.nightAutoHeal > 0 && state.player.hunger > 30 && state.player.thirst > 30 && state.player.infection === 0 && state.hullHp > 15) {
    state.player.hp = clamp(state.player.hp + diff.nightAutoHeal, 0, 100);
  }

  // Unified HP-only vital drain: depleted hunger/thirst/hull/sanity/infection sap HP rather than instant-killing from full health!
  if (state.player.hunger <= 0) {
    state.player.hp = clamp(state.player.hp - 12, 0, 100);
    pushLog(state, '饥饿难耐，生命正在流失……', 'danger');
  }
  if (state.player.thirst <= 0) {
    state.player.hp = clamp(state.player.hp - 16, 0, 100);
    state.player.sanity = clamp(state.player.sanity - 8, 0, 100);
    pushLog(state, '极度脱水，生命正在流失！', 'danger');
  }
  if (state.hullHp <= 0) {
    state.player.hp = clamp(state.player.hp - 18, 0, 100);
    pushLog(state, '船板破损渗进冰冷海水，急需废铁修船！', 'danger');
  }

  if (state.player.infection > 0) {
    if (state.player.infection >= 3) {
      state.player.hp = clamp(state.player.hp - 10, 0, 100);
      pushLog(state, '伤口发黑高烧，急需救治！', 'danger');
    } else if (state.player.infection >= 2) {
      state.player.hp = clamp(state.player.hp - 5, 0, 100);
    }
    if (Math.random() < (state.player.infection + 1) * 0.06) {
      state.player.infection = clamp(state.player.infection + 1, 0, 5);
    } else if (state.player.infection <= 2 && state.player.hunger > 60 && state.player.thirst > 60 && Math.random() < 0.2) {
      state.player.infection = clamp(state.player.infection - 1, 0, 5);
    }
  }

  // Solitude vs Companion sanity drift + zero-sanity HP drain (no sudden instant kill at full HP!)
  const companionId = getCompanionId(state);
  const solitudePenalty = companionId ? 3 : 8;
  const catRelief = state.hasCat ? 2 : 0;
  state.player.sanity = clamp(state.player.sanity - solitudePenalty + catRelief, 0, 100);

  if (state.player.sanity <= 0) {
    state.player.hp = clamp(state.player.hp - 14, 0, 100);
    pushLog(state, '幻觉与失眠彻底折磨着你，生命正在消逝……', 'horror');
  } else if (state.player.sanity <= 28) {
    state.pendingApDelta -= 1;
    if (Math.random() < 0.22) {
      if (state.inventory.fresh_water.count >= 0.5) {
        removeItem(state, 'fresh_water', 0.5);
        pushLog(state, '你在噩梦里惊醒，打翻了半瓶淡水……', 'horror');
      } else {
        state.player.hp = clamp(state.player.hp - 6, 0, 100);
        pushLog(state, '彻夜噩梦让你抓伤了自己……', 'horror');
      }
    }
  }

  state.player.fedToday = false;
  state.player.drankToday = false;

  // Daily Action Points (3 base; severe hunger/thirst drops 1 AP)
  let ap = 3;
  if (state.player.hunger < 20) ap -= 1;
  if (state.player.thirst < 20) ap -= 1;
  ap += state.pendingApDelta;
  state.pendingApDelta = 0;
  ap = clamp(ap, 1, 4);
  state.player.ap = ap;
  state.player.maxAp = Math.max(3, ap);

  // Single Companion daily tick
  if (companionId) {
    const c = state.crew[companionId];
    const neglected = !c.talkedToday;
    c.talkedToday = false;
    c.supportUsedToday = false;
    c.hunger = clamp(c.hunger - Math.round(11 * diff.hungerDecayRate), 0, 100);
    c.thirst = clamp(c.thirst - Math.round(14 * diff.thirstDecayRate), 0, 100);
    c.sanity = clamp(c.sanity - (neglected ? 5 : 2), 0, 100);
    if (neglected) {
      c.trust = clamp(c.trust - 2, -100, 100);
      state.paranoia = clamp(state.paranoia + 2, 0, 100);
    }

    if (c.hunger <= 0) {
      c.hp = clamp(c.hp - 12, 0, 100);
      c.trust = clamp(c.trust - 10, -100, 100);
      state.paranoia = clamp(state.paranoia + 6, 0, 100);
    }
    if (c.thirst <= 0) {
      c.hp = clamp(c.hp - 15, 0, 100);
      c.trust = clamp(c.trust - 12, -100, 100);
    }
    if (c.sanity <= 0) {
      c.hp = clamp(c.hp - 12, 0, 100);
    }
    if (c.infection > 0) {
      if (c.infection >= 3) c.hp = clamp(c.hp - 10, 0, 100);
      else if (c.infection >= 2) c.hp = clamp(c.hp - 5, 0, 100);
      if (Math.random() < (c.infection + 1) * 0.05) c.infection = clamp(c.infection + 1, 0, 5);
    }

    if (c.hp <= 0) {
      c.alive = false;
      c.deathCause =
        c.sanity <= 0
          ? '精神崩溃坠入黑海'
          : c.thirst <= 0
            ? '因脱水离世'
            : c.hunger <= 0
              ? '因饥饿离世'
              : '因伤病不治离世';
      state.player.sanity = clamp(state.player.sanity - 18, 0, 100);
      pushLog(state, `${CREW_DATA[companionId].name}${c.deathCause}，船头空了下来……`, 'danger');
    }
  }

  // Drifting Crate & Mimic incubation
  if (state.driftingCrateAvailable) {
    state.mimicCrateDays += 1;
    if (state.mimicCrateDays >= 2 && !state.flags.includes('mimic_ready')) {
      state.flags.push('mimic_ready');
      pushLog(state, '那只没捞的漂流箱似乎离船边更近了……', 'warn');
    }
  } else if (Math.random() < 0.3) {
    state.driftingCrateAvailable = true;
    state.mimicCrateDays = 0;
  }

  // Seagull omen buildup
  if (state.seagulls > 0 && state.seagulls < 3 && Math.random() < 0.22) {
    state.seagulls += 1;
    state.gaze = clamp(state.gaze + 5, 0, 100);
    pushLog(state, `又有一只黑眼海鸥落在了船舷上（共 ${state.seagulls} 只）。`, 'warn');
  }

  // Fatal checks (HP-based!)
  checkFatalEndings(state, meta);
  if (state.ending) return;

  // High-randomness Daytime random encounter
  if (Math.random() < 0.76 || state.paranoia >= 55 || (state.seagulls >= 3 && state.day >= 18)) {
    const dayEv = selectEventForPhase('day', state, meta);
    if (dayEv) {
      state.activeEvent = dayEv;
      const hist = state.eventHistory[dayEv.event.id] ?? { count: 0, lastDay: 0 };
      hist.count += 1;
      hist.lastDay = state.day;
      state.eventHistory[dayEv.event.id] = hist;
    }
  }

  if (!state.activeEvent) {
    const w = WEATHER_META[state.weather];
    state.lastToast = `第 ${state.day} 天 · ${w.icon}${w.name}`;
  }
}

export function checkFatalEndings(state: GameState, meta: MetaProgress): void {
  if (state.ending) return;

  // Unified transparent survival death: ONLY HP reaching 0 ends the run (no sudden surprise deaths at high HP!)
  if (state.player.hp <= 0) {
    if (state.player.sanity <= 0) {
      triggerEnding(state, meta, 'E03_WHITE_NOISE_MADNESS', '理智崩塌，在白噪幻觉中耗尽了最后一口气');
      return;
    }
    if (state.player.thirst <= 0 || state.player.hunger <= 0) {
      const reason = state.player.thirst <= 0 ? '严重脱水，生命耗尽' : '饥荒殆尽，生命耗尽';
      triggerEnding(state, meta, 'E01_STARVED_ADRIFT', reason);
      return;
    }
    const reason =
      state.hullHp <= 0
        ? '木船进水失温，沉入黑海'
        : state.player.infection >= 3
          ? '伤口感染恶化，不治身亡'
          : '在黑海袭击中伤重不治';
    triggerEnding(state, meta, 'E02_BLACK_SEA_CORPSE', reason);
    return;
  }

  const companion = getCompanionId(state);
  if (companion && state.day >= 12 && state.crew[companion].trust <= -80 && state.paranoia >= 80) {
    triggerEnding(state, meta, 'E04_MUTINY_EXILE', `${CREW_DATA[companion].name}彻底失去信任，趁夜夺船将你放逐`);
  }
}
