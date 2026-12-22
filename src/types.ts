// ============================================================================
// 《静默六十秒：黑潮》(SILENT 60: BLACK TIDE)
// Core TypeScript Domain Models (3-Pick-1 Companion + Diegetic Survival)
// ============================================================================

export type DifficultyId = 'calm' | 'black_tide' | 'drowning';

export interface DifficultyConfig {
  id: DifficultyId;
  name: string;
  subtitle: string;
  scoutSeconds: number;
  scavengeSeconds: number;
  hungerDecayRate: number;
  thirstDecayRate: number;
  damageMultiplier: number;
  negativeEventMultiplier: number;
  nightAutoHeal: number;
}

export type GamePhase =
  | 'title'
  | 'scavenge'
  | 'day'
  | 'night'
  | 'ending';

export type ItemCategory = 'consumable' | 'medical' | 'tool' | 'material' | 'key';

export type ItemId =
  // Consumables
  | 'canned_food'
  | 'fresh_water'
  | 'raw_fish'
  | 'cooked_fish'
  | 'bait'
  // Medical & Sanity
  | 'medkit'
  | 'bandage'
  | 'sedative'
  // Tools (with durability 0-100)
  | 'flashlight'
  | 'anchor'
  | 'harpoon_gun'
  | 'radio'
  | 'compass'
  | 'fishing_net'
  | 'tarp'
  | 'flare_gun'
  | 'scuba'
  // Utility & Materials
  | 'message_bottle'
  | 'battery'
  | 'flare_ammo'
  | 'scrap'
  | 'duct_tape'
  // Key Story / Lore items
  | 'blackbox'
  | 'sonar_core'
  | 'sea_chart'
  | 'log_page_1'
  | 'log_page_2'
  | 'log_page_3';

export interface ItemDefinition {
  id: ItemId;
  name: string;
  shortName: string;
  category: ItemCategory;
  slots: number; // Slot cost in 60s cabin scavenge (1-2; max capacity = 3)
  sprite: string; // Path to PS1 PNG sprite under ./assets/
  shortHint: string; // Concise 1-line hint (no walls of text!)
  hasDurability?: boolean;
  spawnRoomHint?: string;
}

export interface InventoryItemState {
  count: number;
  durability?: number; // 0..100 for tools (0 = broken)
}

export type CrewId = 'linlan' | 'greg' | 'isaac';

export type TrustTier = 'hostile' | 'suspicious' | 'neutral' | 'trusted' | 'devoted';

export interface CrewDefinition {
  id: CrewId;
  name: string;
  role: string;
  slots: number; // Weight cost when escorting in 60s phase (takes 2 slots)
  sprite: string; // Path to PS1 full-body sprite
  traitTag: string; // Ultra-short 4-char tag
  supportName: string;
  supportShort: string;
  secretClue: string; // True detail real crewmate knows; impostor gets wrong
  loreStages: [string, string, string];
  chatLines: string[]; // Short atmospheric boat banter
  favoriteItem: ItemId;
}

export interface CrewRuntimeState {
  id: CrewId;
  recruited: boolean;
  alive: boolean;
  hp: number; // 0..100
  hunger: number; // 0..100
  thirst: number; // 0..100
  sanity: number; // 0..100
  infection: number; // 0..5
  trust: number; // -100..+100
  talkedToday: boolean;
  supportUsedToday: boolean;
  loreUnlocked: number; // 0..3
  deathCause?: string;
}

export interface PlayerState {
  hp: number; // 0..100
  hunger: number; // 0..100
  thirst: number; // 0..100
  sanity: number; // 0..100
  infection: number; // 0..5
  ap: number; // Current daytime Action Points (base 3)
  maxAp: number;
  fedToday: boolean;
  drankToday: boolean;
}

export type NightEntityVisual =
  | 'none'
  | 'storm'
  | 'blood_moon'
  | 'smiling_moon'
  | 'anglerfish'
  | 'shadow_crew'
  | 'sick_crew'
  | 'ghost_ship'
  | 'night_trader'
  | 'handyman'
  | 'kraken'
  | 'the_one'
  | 'rescue_ship'
  | 'company_ship'
  | 'coast_guard'
  | 'lighthouse'
  | 'skeleton'
  | 'chest_mimic'
  | 'sleep_killer'
  | 'fog_figure';

export type ThreatNature = 'physical' | 'hallucination' | 'impostor' | 'neutral' | 'rescue';

export interface EventClues {
  catReaction: 'calm' | 'uneasy' | 'hiss' | 'none';
  compassBehavior: 'steady' | 'tremble' | 'spinning';
  flashlightResult: string;
  detailHint: string;
}

export type SeaWeather = 'fog' | 'rain' | 'squall' | 'blood_tide' | 'dead_calm';

export type NightStance = 'rest' | 'watch' | 'silent';

export interface EventCondition {
  minDay?: number;
  maxDay?: number;
  minDanger?: number;
  maxDanger?: number;
  minGaze?: number;
  minSignal?: number;
  minParanoia?: number;
  maxPlayerSanity?: number;
  maxPlayerHunger?: number;
  minRunCount?: number;
  minLettersSent?: number;
  minSeagulls?: number;
  minTraderPacts?: number;
  minMotorProgress?: number;
  minCompanionTrust?: number;
  requiredWeather?: SeaWeather[];
  requiredCrewAlive?: CrewId[];
  anyCrewAlive?: boolean;
  soloOnly?: boolean;
  requiredItems?: ItemId[];
  requiredFlags?: string[];
  forbiddenFlags?: string[];
  hasCat?: boolean;
}

export interface EventEffect {
  playerHp?: number;
  playerHunger?: number;
  playerThirst?: number;
  playerSanity?: number;
  playerInfection?: number;
  hullHp?: number;
  danger?: number;
  gaze?: number;
  signal?: number;
  paranoia?: number;
  allCrewTrust?: number;
  allCrewSanity?: number;
  allCrewHp?: number;
  targetCrewTrust?: number;
  targetCrewHp?: number;
  targetCrewSanity?: number;
  targetCrewInfection?: number;
  killTargetCrew?: string;
  nextDayApDelta?: number;
  addItems?: Partial<Record<ItemId, number>>;
  removeItems?: Partial<Record<ItemId, number>>;
  damageTool?: { id: ItemId; amount: number };
  repairHull?: number;
  addFlags?: string[];
  removeFlags?: string[];
  triggerEnding?: EndingId;
  addCat?: boolean;
  loseCat?: boolean;
  addSeagull?: number;
  clearSeagulls?: boolean;
  motorProgress?: number;
  lettersSentDelta?: number;
  traderPactsDelta?: number;
}

export interface EventOutcome {
  weight: number;
  text: string;
  effects: EventEffect;
  sfx?: 'scare' | 'splash' | 'radio' | 'creak' | 'sonar' | 'heal' | 'gunshot';
}

export interface EventChoice {
  id: string;
  label: string;
  glitchedLabel?: string;
  requiredItem?: ItemId;
  requiresWorkingTool?: boolean;
  requiredCrew?: CrewId;
  outcomes: EventOutcome[];
}

export interface GameEvent {
  id: string;
  title: string;
  phase: 'day' | 'night';
  nature: ThreatNature;
  visual: NightEntityVisual;
  weight: number;
  cooldownDays: number;
  maxOccurrences: number;
  conditions: EventCondition;
  description: string; // Keep crisp & punchy: 1-2 sentences!
  lowSanityOverride?: {
    sanityThreshold: number;
    glitchedTitle?: string;
    glitchedDescription: string;
  };
  clues?: EventClues;
  targetCrew?: CrewId | 'random';
  choices: EventChoice[];
  isUrgent?: boolean;
}

export type GameModeId = 'apocalypse' | 'survival' | 'challenge_solo' | 'scavenge_drill';

export type EndingId =
  | 'E01_STARVED_ADRIFT'
  | 'E02_BLACK_SEA_CORPSE'
  | 'E03_WHITE_NOISE_MADNESS'
  | 'E04_MUTINY_EXILE'
  | 'E05_SILENT_COAST_GUARD'
  | 'E06_COMPANY_RECOVERY'
  | 'E07_BREAK_THE_FOG'
  | 'E08_GHOST_SHIP_SHIFT'
  | 'E09_ABYSSAL_HYMN'
  | 'E10_DAWN_BREAKER'
  | 'E11_FEATHER_ASCENSION'
  | 'E12_MERCHANT_STOWAWAY'
  | 'E13_LINLAN_WHISTLEBLOWER'
  | 'E14_GREG_IRON_VOYAGE'
  | 'E15_ISAAC_NEW_KEEPER'
  | 'E16_CARNIVAL_OF_HUNGER'
  | 'E17_NIGHT_TRADER_APPRENTICE'
  | 'E18_DEBT_COLLECTED';

export interface EndingDefinition {
  id: EndingId;
  code: string;
  title: string;
  subtitle: string;
  tier: 'true' | 'good' | 'secret' | 'dark' | 'bad';
  epilogue: string;
  visual: NightEntityVisual;
  hint: string;
}

export interface LogEntry {
  day: number;
  phase: string;
  text: string;
  tone: 'info' | 'warn' | 'danger' | 'horror' | 'good' | 'lore';
}

export interface ActiveEventResolution {
  event: GameEvent;
  resolvedTargetCrew?: CrewId;
  inspectedClues: {
    cat: boolean;
    compass: boolean;
    flashlight: boolean;
    memory: boolean;
  };
  resultText?: string;
  resultTone?: LogEntry['tone'];
  resolved: boolean;
}

export interface MetaProgress {
  runCount: number;
  unlockedEndings: EndingId[];
  unlockedLoreIds: string[];
  bestDay: number;
  totalRunsSurvived: number;
  bestScavengeItems: number;
}

export interface GameState {
  mode: GameModeId;
  difficulty: DifficultyId;
  phase: GamePhase;
  day: number;
  weather: SeaWeather;
  nightStance: NightStance;
  pendingApDelta: number;
  rainCollectedToday: boolean;
  catPettedToday: boolean;
  player: PlayerState;
  crew: Record<CrewId, CrewRuntimeState>;
  hasCat: boolean;
  seagulls: number;
  traderPacts: number;
  hullHp: number; // 0..100
  danger: number; // Hidden 0..5
  gaze: number; // Hidden 0..100
  signal: number; // Hidden 0..100
  paranoia: number; // Hidden 0..100
  lettersSent: number; // Message bottles cast into the fog
  motorProgress: number; // Hidden 0..100 for E07 Break the Fog
  headingBias: 'center' | 'deep' | 'shore';
  inventory: Record<ItemId, InventoryItemState>;
  flags: string[];
  eventHistory: Record<string, { count: number; lastDay: number }>;
  driftingCrateAvailable: boolean;
  mimicCrateDays: number;
  activeEvent: ActiveEventResolution | null;
  lastToast: string; // Brief diegetic feedback line
  logs: LogEntry[];
  ending: EndingId | null;
  deathReason: string;
  scavengeSummary?: {
    itemsGrabbed: number;
    crewSaved: CrewId[];
    catSaved: boolean;
  };
}
