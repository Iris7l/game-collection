import { CREW_DATA, CREW_IDS } from '../data/crew';
import { GAME_EVENTS } from '../data/events';
import type {
  ActiveEventResolution,
  CrewId,
  EventChoice,
  EventOutcome,
  GameEvent,
  GameState,
  ItemId,
  MetaProgress
} from '../types';

// ============================================================================
// Weighted Conditional Event Engine (Hidden Backend Complexity, Clean Front-End)
// ============================================================================

export function getAliveCrewIds(state: GameState): CrewId[] {
  return CREW_IDS.filter((id) => state.crew[id].recruited && state.crew[id].alive);
}

/** Returns the single active companion aboard the lifeboat (3-pick-1), or null if solo */
export function getCompanionId(state: GameState): CrewId | null {
  const alive = getAliveCrewIds(state);
  return alive.length > 0 ? alive[0] : null;
}

export function hasWorkingItem(state: GameState, id: ItemId, requireWorking = false): boolean {
  const slot = state.inventory[id];
  if (!slot || slot.count <= 0) return false;
  if (requireWorking && slot.durability !== undefined && slot.durability <= 0) {
    return false;
  }
  return true;
}

export function checkEventConditions(
  ev: GameEvent,
  state: GameState,
  meta: MetaProgress
): boolean {
  const c = ev.conditions;
  const hist = state.eventHistory[ev.id];

  if (hist) {
    if (ev.maxOccurrences > 0 && hist.count >= ev.maxOccurrences) return false;
    if (ev.cooldownDays > 0 && state.day - hist.lastDay < ev.cooldownDays) return false;
  }

  if (c.minDay !== undefined && state.day < c.minDay) return false;
  if (c.maxDay !== undefined && state.day > c.maxDay) return false;
  if (c.minDanger !== undefined && state.danger < c.minDanger) return false;
  if (c.maxDanger !== undefined && state.danger > c.maxDanger) return false;
  if (c.minGaze !== undefined && state.gaze < c.minGaze) return false;
  if (c.minSignal !== undefined && state.signal < c.minSignal) return false;
  if (c.minParanoia !== undefined && state.paranoia < c.minParanoia) return false;
  if (c.maxPlayerSanity !== undefined && state.player.sanity > c.maxPlayerSanity) return false;
  if (c.maxPlayerHunger !== undefined && state.player.hunger > c.maxPlayerHunger) return false;
  if (c.minRunCount !== undefined && meta.runCount < c.minRunCount) return false;
  if (c.minLettersSent !== undefined && state.lettersSent < c.minLettersSent) return false;
  if (c.minSeagulls !== undefined && state.seagulls < c.minSeagulls) return false;
  if (c.minTraderPacts !== undefined && state.traderPacts < c.minTraderPacts) return false;
  if (c.minMotorProgress !== undefined && state.motorProgress < c.minMotorProgress) return false;
  if (c.requiredWeather && !c.requiredWeather.includes(state.weather)) return false;
  if (c.hasCat !== undefined && state.hasCat !== c.hasCat) return false;

  const aliveCrew = getAliveCrewIds(state);
  if (c.anyCrewAlive && aliveCrew.length === 0) return false;
  if (c.soloOnly && aliveCrew.length > 0) return false;
  if (c.requiredCrewAlive) {
    for (const cid of c.requiredCrewAlive) {
      if (!aliveCrew.includes(cid)) return false;
    }
  }
  if (c.minCompanionTrust !== undefined) {
    const comp = getCompanionId(state);
    if (!comp || state.crew[comp].trust < c.minCompanionTrust) return false;
  }

  if (c.requiredItems) {
    for (const itemId of c.requiredItems) {
      if (!hasWorkingItem(state, itemId, false)) return false;
    }
  }

  if (c.requiredFlags) {
    for (const f of c.requiredFlags) {
      if (!state.flags.includes(f)) return false;
    }
  }

  if (c.forbiddenFlags) {
    for (const f of c.forbiddenFlags) {
      if (state.flags.includes(f)) return false;
    }
  }

  return true;
}

export function selectEventForPhase(
  phase: 'day' | 'night',
  state: GameState,
  meta: MetaProgress
): ActiveEventResolution | null {
  const candidates = GAME_EVENTS.filter(
    (ev) => ev.phase === phase && checkEventConditions(ev, state, meta)
  );

  if (candidates.length === 0) return null;

  const urgent = candidates.filter((e) => e.isUrgent);
  const pool = urgent.length > 0 ? urgent : candidates;

  const companion = getCompanionId(state);

  const weighted = pool.map((ev) => {
    let w = ev.weight;
    // Escalating hostility across a full 30+ day survival arc
    if (ev.id === 'night_peaceful') {
      if (state.day >= 27) w *= 0.12;
      else if (state.day >= 17) w *= 0.35;
      else if (state.day >= 8) w *= 0.65;
      if (state.difficulty === 'drowning') w *= 0.35;
      else if (state.difficulty === 'calm') w *= 1.3;
    }

    if (state.difficulty === 'drowning' && (ev.nature === 'physical' || ev.nature === 'impostor')) {
      w *= 1.55;
    } else if (state.difficulty === 'black_tide' && state.day >= 14 && (ev.nature === 'physical' || ev.nature === 'impostor')) {
      w *= 1.25;
    }

    // Weather-driven atmospheric weighting
    if (phase === 'night') {
      if (state.weather === 'squall' && (ev.visual === 'storm' || ev.visual === 'kraken' || ev.id === 'night_whirlpool' || ev.id === 'night_storm_double_crisis')) {
        w *= 2.1;
      }
      if (state.weather === 'blood_tide' && (ev.visual === 'blood_moon' || ev.visual === 'the_one' || ev.id === 'night_red_rain_blessing' || ev.id === 'night_abyssal_choir')) {
        w *= 2.0;
      }
      if (state.weather === 'dead_calm' && (ev.nature === 'impostor' || ev.nature === 'hallucination' || ev.visual === 'ghost_ship' || ev.visual === 'smiling_moon')) {
        w *= 1.85;
      }
      // Night watch stance modifies ambush vs rescue discovery
      if (state.nightStance === 'silent') {
        if (ev.nature === 'physical') w *= 0.48;
        if (ev.nature === 'rescue') w *= 0.25;
        if (ev.nature === 'hallucination') w *= 1.35;
      }
      // Late-game anti-stall debt escalation (Day 34+ forces lethal Kraken/storm showdowns!)
      if (state.day >= 34 && (ev.id === 'night_kraken_debt_final' || ev.id === 'night_kraken_toll' || ev.id === 'night_storm_double_crisis')) {
        w *= 3.0;
      }
    }

    // Active compass steering bias
    if (state.headingBias === 'deep' || state.flags.includes('heading_deep')) {
      if (
        ev.id === 'night_blood_moon' ||
        ev.id === 'night_shadow_impostor' ||
        ev.id === 'night_deep_handyman' ||
        ev.id === 'night_night_trader' ||
        ev.id === 'night_the_one_awakens' ||
        ev.id === 'night_sunken_submarine'
      ) {
        w *= 1.65;
      }
    }
    if (state.headingBias === 'shore' || state.flags.includes('heading_shore')) {
      if (
        ev.id === 'night_coast_guard_patrol' ||
        ev.id === 'night_lighthouse_breakthrough' ||
        ev.id === 'night_freighter_pass' ||
        ev.id === 'night_trawler_smuggle_escape' ||
        ev.id === 'day_bottle_echo_supply' ||
        ev.id === 'day_whistleblower_beacon'
      ) {
        w *= 1.65;
      }
    }

    // Strongly reward companion-exclusive storylines, ending chains & causal payoffs!
    if (ev.conditions.requiredCrewAlive && ev.conditions.requiredCrewAlive.length > 0) {
      w *= 1.55;
    }
    if (ev.conditions.minLettersSent && state.lettersSent >= ev.conditions.minLettersSent) {
      w *= 1.75;
    }
    if (state.lettersSent > 0 && (ev.id === 'night_freighter_pass' || ev.id === 'night_coast_guard_patrol')) {
      w *= 1 + Math.min(0.9, state.lettersSent * 0.25);
    }
    // Slight recency decay so players see fresh varied events instead of repeats!
    const hist = state.eventHistory[ev.id];
    if (hist && hist.count > 0) {
      w *= Math.max(0.35, 1 / (1 + hist.count * 0.6));
    }
    // Healthy & trusted companion helps keep watch passively (modest bonus)
    if (ev.id === 'night_peaceful' && companion && state.crew[companion].trust >= 25 && state.crew[companion].hp >= 50) {
      w *= 1.15;
    }
    return { ev, w };
  });

  const totalWeight = weighted.reduce((sum, item) => sum + item.w, 0);
  let roll = Math.random() * totalWeight;
  let picked = weighted[0].ev;
  for (const item of weighted) {
    roll -= item.w;
    if (roll <= 0) {
      picked = item.ev;
      break;
    }
  }

  let targetCrew: CrewId | undefined;
  if (picked.targetCrew === 'random') {
    const alive = getAliveCrewIds(state);
    if (alive.length > 0) {
      targetCrew = alive[Math.floor(Math.random() * alive.length)];
    } else {
      targetCrew = CREW_IDS[Math.floor(Math.random() * CREW_IDS.length)];
    }
  } else if (picked.targetCrew) {
    targetCrew = picked.targetCrew;
  }

  return {
    event: picked,
    resolvedTargetCrew: targetCrew,
    inspectedClues: {
      cat: false,
      compass: false,
      flashlight: false,
      memory: false
    },
    resolved: false
  };
}

export function formatEventText(raw: string, targetCrew?: CrewId): string {
  if (!targetCrew) return raw.replace(/\{CREW\}/g, '同伴');
  return raw.replace(/\{CREW\}/g, CREW_DATA[targetCrew].name);
}

export function getDisplayedEventCopy(
  resolution: ActiveEventResolution,
  playerSanity: number
): { title: string; description: string; isGlitched: boolean } {
  const ev = resolution.event;
  if (ev.lowSanityOverride && playerSanity <= ev.lowSanityOverride.sanityThreshold) {
    return {
      title: formatEventText(ev.lowSanityOverride.glitchedTitle ?? ev.title, resolution.resolvedTargetCrew),
      description: formatEventText(ev.lowSanityOverride.glitchedDescription, resolution.resolvedTargetCrew),
      isGlitched: true
    };
  }
  return {
    title: formatEventText(ev.title, resolution.resolvedTargetCrew),
    description: formatEventText(ev.description, resolution.resolvedTargetCrew),
    isGlitched: false
  };
}

export function canUseChoice(choice: EventChoice, state: GameState): { allowed: boolean; reason?: string } {
  if (choice.id === 'broadcast_antiphase') {
    const pages =
      (state.inventory.log_page_1.count > 0 ? 1 : 0) +
      (state.inventory.log_page_2.count > 0 ? 1 : 0) +
      (state.inventory.log_page_3.count > 0 ? 1 : 0);
    if (pages < 2) {
      return { allowed: false, reason: `需 2 份残页（${pages}/2）` };
    }
  }
  if (
    (choice.id === 'trade_scrap_medkit' || choice.id === 'hand_scrap' || choice.id === 'sub_trade_scrap') &&
    state.inventory.scrap.count < 2
  ) {
    return { allowed: false, reason: '需 2 废铁' };
  }
  if (choice.id === 'trade_fish_tools' && state.inventory.raw_fish.count < 2) {
    return { allowed: false, reason: '需 2 生鱼' };
  }
  if (
    (choice.id === 'trade_food_lore' ||
      choice.id === 'kraken_food' ||
      choice.id === 'mutiny_share' ||
      choice.id === 'pirate_bribe' ||
      choice.id === 'trawler_stowaway_pay') &&
    state.inventory.canned_food.count < 2
  ) {
    return { allowed: false, reason: '需 2 罐头' };
  }
  if (choice.id === 'rat_cat_hunt' && !state.hasCat) {
    return { allowed: false, reason: '未带雾爪' };
  }
  if (choice.requiredCrew) {
    const c = state.crew[choice.requiredCrew];
    if (!c || !c.recruited || !c.alive) {
      return { allowed: false, reason: `需 ${CREW_DATA[choice.requiredCrew].name} 在船` };
    }
  }

  if (choice.requiredItem) {
    if (!hasWorkingItem(state, choice.requiredItem, !!choice.requiresWorkingTool)) {
      return {
        allowed: false,
        reason: choice.requiresWorkingTool ? '工具未带或已损毁' : '未持有'
      };
    }
  }

  return { allowed: true };
}

export function rollOutcome(choice: EventChoice): EventOutcome {
  const total = choice.outcomes.reduce((s, o) => s + o.weight, 0);
  let r = Math.random() * total;
  for (const o of choice.outcomes) {
    r -= o.weight;
    if (r <= 0) return o;
  }
  return choice.outcomes[0];
}
