import './style.css';
import { resolveAssetUrl } from './assets/bundledAssets';
import {
  CREW_DATA,
  getCrewHealthBadge,
  getCrewHungerBadge,
  getCrewMoodBadge,
  getCrewThirstBadge
} from './data/crew';
import { ALL_ENDING_IDS, ENDINGS } from './data/endings';
import { DIFFICULTIES, ITEMS } from './data/items';
import { audioEngine } from './engine/audioEngine';
import { canUseChoice, getCompanionId, getDisplayedEventCopy, hasWorkingItem } from './engine/eventEngine';
import {
  WEATHER_META,
  addItem,
  advanceToNextDay,
  clearActiveRun,
  createNewGameState,
  inspectEventClue,
  loadActiveRun,
  loadMetaProgress,
  performCollectRain,
  performCookFish,
  performCrewChore,
  performCrewSupport,
  performFishing,
  performNetCast,
  performOpenDriftingCrate,
  performPetCat,
  performRadioTune,
  performRepairHull,
  performRepairTool,
  performScrapeBarnacles,
  performScubaDive,
  performSendBottle,
  performSetHeading,
  performTalkCrew,
  performUpgradeMotor,
  populateSoloChallengePreset,
  populateSurvivalPreset,
  resolveEventChoice,
  saveActiveRun,
  saveMetaProgress,
  startNightPhase,
  useConsumableOnTarget
} from './engine/gameState';
import { PsxPostPipeline } from './render/psxPostProcess';
import { BoatHoverInfo, RigSurvivalScene } from './render/rigSurvivalScene';
import { ScavengeHudSnapshot, ScavengeResult, ShipScavengeScene } from './render/shipScavengeScene';
import type { CrewId, DifficultyId, EndingId, GameModeId, GameState, ItemId, MetaProgress } from './types';

// ============================================================================
// 《静默六十秒：黑潮》(SILENT 60: BLACK TIDE)
// Application Orchestrator & Authentic Indie PS1 Maritime Horror UI
// ============================================================================

type ActivePopover = null | 'crew' | 'supply' | 'rod' | 'gear' | 'log';

type CinemaFxKind = 'dawn' | 'rescue' | 'lighthouse' | 'sink' | 'blood' | 'madness' | 'ghost' | 'feathers' | 'adrift';

const GAME_MODES: Array<{ id: GameModeId; name: string; note: string }> = [
  { id: 'apocalypse', name: '黑潮启示录', note: '60秒搜刮逃生' },
  { id: 'survival', name: '漂流生存', note: '随机物资出海' },
  { id: 'challenge_solo', name: '孤舟绝境', note: '单人风暴挑战' },
  { id: 'scavenge_drill', name: '搜刮演习', note: '60秒计时练习' }
];

const ENDING_CINEMA_META: Record<EndingId, { fx: CinemaFxKind; beat: string }> = {
  E01_STARVED_ADRIFT: { fx: 'adrift', beat: '木桨垂在灰白海面上，再也没有力气划出下一程……' },
  E02_BLACK_SEA_CORPSE: { fx: 'sink', beat: '冰冷的黑潮涌过船舷，微弱的提灯缓缓沉入海底。' },
  E03_WHITE_NOISE_MADNESS: { fx: 'madness', beat: '满月咧开嘴角，白噪音里终于听清了那声轻笑。' },
  E04_MUTINY_EXILE: { fx: 'adrift', beat: '浓雾吞没了远去的船影，只剩浪花拍打孤身漂浮的你。' },
  E05_SILENT_COAST_GUARD: { fx: 'rescue', beat: '探照灯撕开浓雾，汽笛声终于把你们带回人间。' },
  E06_COMPANY_RECOVERY: { fx: 'rescue', beat: '苍白探照灯笼罩甲板，黑匣子回到了它原本的主人手里。' },
  E07_BREAK_THE_FOG: { fx: 'lighthouse', beat: '马达轰鸣劈开狂浪，灯塔的金光正照亮雾墙之外！' },
  E08_GHOST_SHIP_SHIFT: { fx: 'ghost', beat: '幽绿雾灯亮起，旧货轮的甲板上多了一名新船员。' },
  E09_ABYSSAL_HYMN: { fx: 'blood', beat: '血月倒映在镜面般的黑海，你松开双手沉向温热深渊。' },
  E10_DAWN_BREAKER: { fx: 'dawn', beat: '青铜声呐震碎浓雾，沉睡多年的第一缕金色朝霞照亮海面！' },
  E11_FEATHER_ASCENSION: { fx: 'feathers', beat: '黑羽漫天翻涌，木船空了下来，风声里多了一阵鸦鸣。' },
  E12_MERCHANT_STOWAWAY: { fx: 'rescue', beat: '柴油机低沉震动，你们蜷在鱼舱里驶离了无尽盲海。' },
  E13_LINLAN_WHISTLEBLOWER: { fx: 'rescue', beat: '海风吹散消毒水味，林岚紧攥着黑匣子与你望向海岸线。' },
  E14_GREG_IRON_VOYAGE: { fx: 'lighthouse', beat: '老格雷格把油门推到底，滚滚黑烟冲破了压顶的雾墙！' },
  E15_ISAAC_NEW_KEEPER: { fx: 'ghost', beat: '幽蓝钟声响彻深渊，新的守海人点亮了雾中的长明灯。' },
  E16_CARNIVAL_OF_HUNGER: { fx: 'blood', beat: '搜救艇的灯光刺得睁不开眼，你悄悄擦去了袖口的暗红。' },
  E17_NIGHT_TRADER_APPRENTICE: { fx: 'ghost', beat: '你接过那盏永不熄灭的绿油灯，独自摇桨驶向下一艘迷途小舟。' },
  E18_DEBT_COLLECTED: { fx: 'sink', beat: '巨影自船底浮出，沉钟号欠下的最后一笔账终于结清。' }
};

function detectMobileLayout(): boolean {
  return (
    window.matchMedia('(pointer: coarse)').matches ||
    'ontouchstart' in window ||
    navigator.maxTouchPoints > 0 ||
    window.innerWidth <= 860
  );
}

class Silent60App {
  private canvas: HTMLCanvasElement;
  private uiRoot: HTMLElement;
  private psx: PsxPostPipeline;

  private meta: MetaProgress;
  private state: GameState;
  private selectedDifficulty: DifficultyId = 'black_tide';
  private selectedMode: GameModeId = 'apocalypse';
  private showArchive = false;
  private touchControlsEnabled: boolean = detectMobileLayout();

  private activePopover: ActivePopover = null;
  private selectedInvItem: ItemId | null = null;
  private launchCutscene: {
    inBoatAtZero: boolean;
    droppedLabels: string[];
    savedItems: ItemId[];
    savedCrew: CrewId | null;
    savedCat: boolean;
    isDrill: boolean;
  } | null = null;
  private endingCutscene: {
    endingId: EndingId;
    stage: 'cinema' | 'epilogue';
    timerId: number | null;
    fromArchive?: boolean;
  } | null = null;
  private clueFeedback = '';
  private toastText = '';
  private toastUntil = 0;

  private scavengeScene: ShipScavengeScene | null = null;
  private boatScene: RigSurvivalScene;
  private lastScavengeSnap: ScavengeHudSnapshot | null = null;
  private lastHover: BoatHoverInfo | null = null;
  private lastTime = performance.now();

  constructor() {
    this.canvas = document.getElementById('game-canvas') as HTMLCanvasElement;
    this.uiRoot = document.getElementById('ui-root') as HTMLElement;

    audioEngine.armAutoUnlock();
    this.psx = new PsxPostPipeline(this.canvas);
    this.meta = loadMetaProgress();
    this.state = this.createTitlePreviewState();

    this.boatScene = new RigSurvivalScene(this.canvas, (info) => this.handleBoat3DClick(info));

    window.addEventListener('resize', () => {
      const w = window.innerWidth;
      const h = window.innerHeight;
      this.psx.resize();
      this.boatScene.onViewportResize(w, h);
      if (this.scavengeScene) {
        this.scavengeScene.onViewportResize(w, h);
      }
      if (w <= 860 && !this.touchControlsEnabled) {
        this.touchControlsEnabled = true;
        if (this.state.phase === 'scavenge') this.renderUi();
      }
    });

    this.renderUi();
    requestAnimationFrame((t) => this.loop(t));
  }

  private createTitlePreviewState(): GameState {
    const s = createNewGameState(this.selectedDifficulty);
    s.phase = 'title';
    // Atmospheric rocking boat preview with Fogpaw & sample cargo — no pre-chosen crewmate
    s.hasCat = true;
    addItem(s, 'canned_food', 3);
    addItem(s, 'fresh_water', 3);
    addItem(s, 'radio', 1);
    addItem(s, 'compass', 1);
    addItem(s, 'flashlight', 1);
    addItem(s, 'medkit', 1);
    return s;
  }

  private showToast(msg: string, ms = 3400): void {
    this.toastText = msg;
    this.toastUntil = performance.now() + ms;
    this.renderUi();
  }

  private clearEndingCutscene(): void {
    if (this.endingCutscene?.timerId !== null && this.endingCutscene?.timerId !== undefined) {
      window.clearTimeout(this.endingCutscene.timerId);
    }
    this.endingCutscene = null;
  }

  private startEndingCutscene(endingId: EndingId, fromArchive = false): void {
    this.clearEndingCutscene();
    const ending = ENDINGS[endingId] ?? ENDINGS.E02_BLACK_SEA_CORPSE;
    audioEngine.init();
    audioEngine.playEndingTheme(ending.tier);
    const timerId = window.setTimeout(() => {
      if (this.endingCutscene && this.endingCutscene.endingId === endingId && this.endingCutscene.stage === 'cinema') {
        this.endingCutscene.stage = 'epilogue';
        this.endingCutscene.timerId = null;
        this.renderUi();
      }
    }, 4300);
    this.endingCutscene = { endingId, stage: 'cinema', timerId, fromArchive };
  }

  private startSelectedMode(modeOverride?: GameModeId): void {
    const mode = modeOverride ?? this.selectedMode;
    this.selectedMode = mode;
    if (mode === 'apocalypse' || mode === 'scavenge_drill') {
      this.startScavengeMode(mode);
    } else if (mode === 'challenge_solo') {
      this.startSoloChallengeMode();
    } else {
      this.startDirectDriftMode();
    }
  }

  private startScavengeMode(mode: GameModeId = 'apocalypse'): void {
    audioEngine.init();
    audioEngine.playClick();
    clearActiveRun();
    this.clearEndingCutscene();
    this.boatScene.resetVisualState();
    this.showArchive = false;
    this.activePopover = null;
    this.selectedInvItem = null;
    this.launchCutscene = null;
    this.clueFeedback = '';
    this.toastText = '';
    this.state = createNewGameState(this.selectedDifficulty, mode);
    this.state.phase = 'scavenge';

    if (this.scavengeScene) {
      this.scavengeScene.dispose();
    }
    this.scavengeScene = new ShipScavengeScene(
      this.canvas,
      this.selectedDifficulty,
      (res) => this.handleScavengeComplete(res),
      (msg) => this.showToast(msg, 2600)
    );
    this.renderUi();
  }

  private startDirectDriftMode(): void {
    audioEngine.init();
    audioEngine.playClick();
    clearActiveRun();
    this.clearEndingCutscene();
    this.boatScene.resetVisualState();
    this.showArchive = false;
    if (this.scavengeScene) {
      this.scavengeScene.dispose();
      this.scavengeScene = null;
    }
    this.activePopover = null;
    this.selectedInvItem = null;
    this.launchCutscene = null;
    this.clueFeedback = '';
    this.state = createNewGameState(this.selectedDifficulty, 'survival');
    populateSurvivalPreset(this.state);
    this.showToast(this.state.lastToast, 3600);
    this.renderUi();
  }

  private startSoloChallengeMode(): void {
    audioEngine.init();
    audioEngine.playClick();
    clearActiveRun();
    this.clearEndingCutscene();
    this.boatScene.resetVisualState();
    this.showArchive = false;
    if (this.scavengeScene) {
      this.scavengeScene.dispose();
      this.scavengeScene = null;
    }
    this.activePopover = null;
    this.selectedInvItem = null;
    this.launchCutscene = null;
    this.clueFeedback = '';
    this.state = createNewGameState(this.selectedDifficulty, 'challenge_solo');
    populateSoloChallengePreset(this.state);
    this.showToast(this.state.lastToast, 3600);
    this.renderUi();
  }

  private handleScavengeComplete(res: ScavengeResult): void {
    if (this.scavengeScene) {
      this.scavengeScene.dispose();
      this.scavengeScene = null;
    }

    res.items.forEach((id) => addItem(this.state, id, 1));
    if (res.items.length === 0) {
      addItem(this.state, 'canned_food', 1);
      addItem(this.state, 'fresh_water', 1);
    }
    if (res.crew.length > 0) {
      this.state.crew[res.crew[0]].recruited = true;
    }
    this.state.hasCat = res.hasCat;
    this.state.phase = 'day';
    this.state.scavengeSummary = {
      itemsGrabbed: res.items.length,
      crewSaved: res.crew,
      catSaved: res.hasCat
    };

    const totalGrabbed = res.items.length + res.crew.length + (res.hasCat ? 1 : 0);
    if (totalGrabbed > this.meta.bestScavengeItems) {
      this.meta.bestScavengeItems = totalGrabbed;
      saveMetaProgress(this.meta);
    }

    audioEngine.playFoghorn();
    audioEngine.playSfx('splash');

    this.launchCutscene = {
      inBoatAtZero: res.inBoatAtZero,
      droppedLabels: res.droppedLabels,
      savedItems: [...res.items],
      savedCrew: res.crew[0] ?? null,
      savedCat: res.hasCat,
      isDrill: this.state.mode === 'scavenge_drill'
    };
    this.toastText = '';
    this.renderUi();
  }

  private handleBoat3DClick(info: BoatHoverInfo): void {
    if (this.state.phase !== 'day' || this.state.activeEvent || this.launchCutscene) return;
    audioEngine.init();
    audioEngine.playClick();

    if (info.kind === 'cat') {
      this.showToast(performPetCat(this.state), 3000);
      this.renderUi();
      return;
    }
    if (info.kind === 'drifting_crate') {
      const msg = performOpenDriftingCrate(this.state);
      this.showToast(msg, 3400);
      this.renderUi();
      return;
    }

    this.activePopover = info.kind === 'crew' ? 'crew' : info.kind;
    this.renderUi();
  }

  private returnToTitle(): void {
    if (this.scavengeScene) {
      this.scavengeScene.dispose();
      this.scavengeScene = null;
    }
    this.clearEndingCutscene();
    this.boatScene.resetVisualState();
    this.showArchive = false;
    this.activePopover = null;
    this.selectedInvItem = null;
    this.launchCutscene = null;
    this.state = this.createTitlePreviewState();
    this.renderUi();
  }

  // ==================== MAIN ANIMATION LOOP ====================
  private loop(now: number): void {
    requestAnimationFrame((t) => this.loop(t));
    const dt = Math.min(0.05, (now - this.lastTime) / 1000);
    this.lastTime = now;
    const tSec = now * 0.001;

    if (this.state.phase === 'scavenge' && this.scavengeScene) {
      const activeScav = this.scavengeScene;
      const snap = activeScav.update(dt);
      if (this.state.phase === 'scavenge' && this.scavengeScene === activeScav) {
        this.lastScavengeSnap = snap;
        const alertTint = snap.isScoutPhase ? 0 : Math.max(0, Math.sin(tSec * 7.5)) * 0.35;
        this.psx.setUniforms({ time: tSec, sanity: 92, isNight: false, bloodTint: alertTint });
        this.psx.render(activeScav.scene, activeScav.camera);
        this.updateScavengeHudLive(snap);
      } else {
        this.boatScene.update(dt, this.state);
        this.psx.setUniforms({ time: tSec, sanity: this.state.player.sanity, isNight: false, bloodTint: 0 });
        this.psx.render(this.boatScene.scene, this.boatScene.camera);
      }
    } else {
      this.boatScene.update(dt, this.state);
      const endingFx = this.state.phase === 'ending' && this.state.ending ? ENDING_CINEMA_META[this.state.ending]?.fx : null;
      const isNight =
        this.state.phase === 'night' ||
        endingFx === 'madness' ||
        endingFx === 'blood' ||
        endingFx === 'lighthouse' ||
        endingFx === 'ghost';
      const bloodTint =
        this.state.activeEvent?.event.visual === 'blood_moon' || endingFx === 'blood' ? 0.68 : 0.0;
      const effectiveSanity =
        endingFx === 'dawn' || endingFx === 'rescue' || endingFx === 'feathers'
          ? 96
          : endingFx === 'madness'
            ? 18
            : this.state.player.sanity;
      this.psx.setUniforms({ time: tSec, sanity: effectiveSanity, isNight, bloodTint });
      this.psx.render(this.boatScene.scene, this.boatScene.camera);
      audioEngine.updateAtmosphere(isNight, effectiveSanity, this.state.gaze, this.state.weather);

      const hover = this.boatScene.getHoverInfo();
      this.updateWorldTooltipLive(hover);
    }

    if (this.toastText && performance.now() > this.toastUntil) {
      this.toastText = '';
      const toastEl = document.getElementById('live-toast');
      if (toastEl) toastEl.style.display = 'none';
    }
  }

  /** Fast per-frame DOM update for 60s watch, hands bobbing, circular slots, and crosshair */
  private updateScavengeHudLive(snap: ScavengeHudSnapshot): void {
    const numEl = document.getElementById('watch-num');
    if (numEl) {
      const sec = Math.ceil(snap.timeRemaining);
      numEl.textContent = String(sec);
      numEl.className = `scav-watch-num ${snap.isScoutPhase ? 'scout' : ''}`;
    }
    const tagEl = document.getElementById('watch-tag');
    if (tagEl) {
      tagEl.textContent = snap.isScoutPhase ? '侦查' : snap.inEscapeZone ? '按 R 起航' : '倒计时';
    }
    const roomEl = document.getElementById('scav-room-text');
    if (roomEl) {
      const comp = snap.depositedCrew.length > 0 ? ` · ${CREW_DATA[snap.depositedCrew[0]].name}` : '';
      const cat = snap.depositedCat ? ' · 雾爪' : '';
      roomEl.textContent = `${snap.currentRoom}  |  已装 ${snap.depositedItemsCount}${comp}${cat}`;
    }

    const guideEl = document.getElementById('scav-trip-banner');
    if (guideEl) {
      if (snap.isScoutPhase) {
        guideEl.style.display = 'block';
        guideEl.className = 'scav-trip-banner scout';
        guideEl.textContent = '观察船舱 · 身后绿灯为救生艇';
      } else if (snap.timeRemaining <= 10 && !snap.inEscapeZone) {
        guideEl.style.display = 'block';
        guideEl.className = 'scav-trip-banner urgent';
        guideEl.textContent = `最后 ${Math.ceil(snap.timeRemaining)} 秒！`;
      } else if (snap.usedSlots >= snap.maxSlots) {
        guideEl.style.display = 'block';
        guideEl.className = 'scav-trip-banner full';
        guideEl.textContent = '双手已满 · 回船尾绿灯装船';
      } else {
        guideEl.style.display = 'none';
      }
    }

    // Update 3 circular slots ONLY when slot content changes
    const slotsWrap = document.getElementById('scav-slots');
    if (slotsWrap) {
      const sig = snap.carrying.map((c) => `${c.sprite}:${c.slots}`).join('|');
      if (slotsWrap.dataset.sig !== sig) {
        slotsWrap.dataset.sig = sig;
        const expanded: Array<{ sprite: string; label: string } | null> = [];
        for (const item of snap.carrying) {
          expanded.push({ sprite: item.sprite, label: item.label });
          for (let k = 1; k < item.slots; k++) {
            expanded.push({ sprite: item.sprite, label: '' });
          }
        }
        while (expanded.length < 3) expanded.push(null);
        slotsWrap.innerHTML = expanded
          .slice(0, 3)
          .map((slot) =>
            slot
              ? `<div class="scav-circle filled"><img src="${resolveAssetUrl(slot.sprite)}" alt="" />${slot.label ? `<span class="scav-circle-sub">${slot.label.slice(0, 4)}</span>` : ''}</div>`
              : `<div class="scav-circle"></div>`
          )
          .join('');
      }
    }

    // Update center crosshair & concise 2-5 char target label
    const dotEl = document.getElementById('scav-dot');
    const aimEl = document.getElementById('scav-aim-tag');
    if (dotEl && aimEl) {
      if (snap.aimTarget) {
        dotEl.className = 'scav-dot hot';
        aimEl.style.display = 'block';
        aimEl.className = `scav-aim-tag ${snap.aimTarget.canGrab ? '' : 'blocked'}`;
        aimEl.textContent = snap.aimTarget.canGrab
          ? `[E/点击] ${snap.aimTarget.label}`
          : `${snap.aimTarget.label} (${snap.aimTarget.reason ?? ''})`;
      } else {
        dotEl.className = 'scav-dot';
        aimEl.style.display = 'none';
      }
    }

    // First-person PS1 grabbing hands bob + grab lunge!
    const lh = document.getElementById('fp-hand-left');
    const rh = document.getElementById('fp-hand-right');
    if (lh && rh) {
      const bobX = snap.isMoving ? Math.cos(snap.walkPhase) * 9 : 0;
      const bobY = snap.isMoving ? Math.abs(Math.sin(snap.walkPhase)) * 12 : Math.sin(performance.now() * 0.002) * 3;
      const lungeY = -snap.handPulse * 46;
      const lungeScale = 1 + snap.handPulse * 0.14;
      lh.style.transform = `translate(${bobX}px, ${bobY + lungeY}px) scale(${lungeScale})`;
      rh.style.transform = `translate(${-bobX}px, ${bobY + lungeY}px) scale(${lungeScale})`;
    }

    const departBtn = document.getElementById('btn-scav-depart');
    if (departBtn) {
      departBtn.style.display = snap.inEscapeZone && !snap.isScoutPhase ? 'inline-block' : 'none';
    }
    const touchDepart = document.getElementById('btn-touch-depart');
    if (touchDepart) {
      touchDepart.style.display = snap.inEscapeZone && !snap.isScoutPhase ? 'flex' : 'none';
    }
  }

  private updateWorldTooltipLive(hover: BoatHoverInfo | null): void {
    this.lastHover = hover;
    const tip = document.getElementById('world-tooltip');
    if (!tip) return;
    if (hover && !this.activePopover && this.state.phase === 'day' && !this.state.activeEvent) {
      tip.style.display = 'block';
      tip.textContent = hover.label;
      const halfW = (tip.offsetWidth || 160) * 0.5;
      const clampedX = Math.max(halfW + 10, Math.min(window.innerWidth - halfW - 10, hover.screenX));
      tip.style.left = `${clampedX}px`;
      tip.style.top = `${Math.max(82, hover.screenY)}px`;
    } else {
      tip.style.display = 'none';
    }
  }

  // ==================== FULL UI RENDERER ====================
  private renderUi(): void {
    const s = this.state;

    if (s.phase === 'day' || s.phase === 'night') {
      saveActiveRun(s);
    } else if (s.phase === 'ending' && !this.endingCutscene?.fromArchive) {
      clearActiveRun();
    }

    if (s.phase === 'title') {
      this.uiRoot.innerHTML = this.renderTitleHtml();
      this.bindTitleHandlers();
      return;
    }

    if (s.phase === 'scavenge') {
      this.uiRoot.innerHTML = this.renderScavengeHtml();
      this.bindScavengeHandlers();
      if (this.lastScavengeSnap) this.updateScavengeHudLive(this.lastScavengeSnap);
      return;
    }

    if (s.phase === 'ending') {
      const endId = s.ending ?? 'E02_BLACK_SEA_CORPSE';
      if (!this.endingCutscene || this.endingCutscene.endingId !== endId) {
        this.startEndingCutscene(endId, false);
      }
      this.uiRoot.innerHTML = this.renderEndingHtml();
      this.bindEndingHandlers();
      return;
    }

    if (this.launchCutscene) {
      this.uiRoot.innerHTML = this.renderLaunchCutsceneHtml();
      const bGo = document.getElementById('btn-launch-continue');
      if (bGo) {
        bGo.onclick = () => {
          audioEngine.playClick();
          this.state.mode = 'apocalypse';
          this.launchCutscene = null;
          this.showToast('第 1 天黎明。点击船上的同伴、鱼竿、木箱或电台开始求生。', 3600);
          this.renderUi();
        };
      }
      const bDrillAgain = document.getElementById('btn-drill-retry');
      if (bDrillAgain) {
        bDrillAgain.onclick = () => this.startScavengeMode('scavenge_drill');
      }
      const bDrillTitle = document.getElementById('btn-drill-title');
      if (bDrillTitle) {
        bDrillTitle.onclick = () => this.returnToTitle();
      }
      return;
    }

    // Phase: 'day' or 'night'
    this.uiRoot.innerHTML = this.renderBoatHudHtml();
    this.bindBoatHudHandlers();
    if (this.lastHover) this.updateWorldTooltipLive(this.lastHover);
  }

  private renderLaunchCutsceneHtml(): string {
    const lc = this.launchCutscene!;
    const counts = new Map<ItemId, number>();
    lc.savedItems.forEach((id) => counts.set(id, (counts.get(id) ?? 0) + 1));

    const totalGrabbed = lc.savedItems.length + (lc.savedCrew ? 1 : 0) + (lc.savedCat ? 1 : 0);
    const headline = lc.isDrill
      ? `演习结束 · 装船 ${totalGrabbed} 项`
      : lc.inBoatAtZero
        ? '解缆离舰 · 救生艇滑入黑潮'
        : '最后一秒跃船 · 沉钟号沉海';
    let narrative = '';
    if (lc.isDrill) {
      narrative = `历史最佳装船记录：${this.meta.bestScavengeItems} 项。`;
    } else if (lc.inBoatAtZero) {
      narrative = '你在船体沉没前退回船尾，解开缆绳带着装好的物资滑进冰冷浓雾。沉钟号消失在黑海之下。';
    } else if (lc.droppedLabels.length > 0) {
      narrative = `倒计时耗尽！你跃上救生艇，手里未放下的【${lc.droppedLabels.join('、')}】落入黑海，已装船的物资保住了。`;
    } else {
      narrative = '倒计时耗尽！你在甲板倾覆前跃入救生艇，滑入茫茫黑雾……';
    }

    const itemChips = Array.from(counts.entries())
      .map(
        ([id, qty]) => `
          <div class="launch-loot-chip">
            <img src="${resolveAssetUrl(ITEMS[id].sprite)}" alt="" />
            <span>${ITEMS[id].shortName}${qty > 1 ? ` ×${qty}` : ''}</span>
          </div>
        `
      )
      .join('');

    const fallbackNote =
      lc.savedItems.length === 0
        ? '<div class="launch-empty-note">救生艇暗格里还剩 1 罐鱼肉和 1 瓶淡水。</div>'
        : '';

    const actionsHtml = lc.isDrill
      ? `
        <div class="title-actions">
          <button class="psx-btn primary" id="btn-drill-retry">再练一次</button>
          <button class="psx-btn" id="btn-launch-continue">直接出海 →</button>
          <button class="psx-btn sm" id="btn-drill-title">返回主菜单</button>
        </div>
      `
      : `<button class="psx-btn primary launch-go-btn" id="btn-launch-continue">第 1 天 · 起航 →</button>`;

    return `
      <div class="launch-curtain">
        <div class="launch-card">
          <div class="launch-eyebrow">${lc.isDrill ? 'SCAVENGE DRILL' : 'DEPARTURE'}</div>
          <h2 class="launch-title">${headline}</h2>
          <p class="launch-desc">${narrative}</p>

          <div class="launch-roster-row">
            ${
              lc.savedCrew
                ? `<div class="launch-crew-badge">
                    <img src="${resolveAssetUrl(CREW_DATA[lc.savedCrew].sprite)}" alt="" />
                    <span>随行同伴：${CREW_DATA[lc.savedCrew].name}</span>
                  </div>`
                : `<div class="launch-crew-badge solo"><span>独自漂流</span></div>`
            }
            ${
              lc.savedCat
                ? `<div class="launch-crew-badge">
                    <img src="${resolveAssetUrl('./assets/crew_cat.png')}" alt="" />
                    <span>船猫雾爪</span>
                  </div>`
                : ''
            }
          </div>

          <div class="launch-loot-grid">
            ${itemChips || fallbackNote}
          </div>

          ${actionsHtml}
        </div>
      </div>
    `;
  }

  private renderTitleHtml(): string {
    const archiveModal = this.showArchive ? this.renderArchiveModalHtml() : '';
    const saved = loadActiveRun();
    return `
      <div class="title-screen">
        <div class="title-column">
          <h1 class="title-main">静默六十秒：黑潮</h1>
          <div class="title-sub">SILENT 60: BLACK TIDE</div>
          <div class="title-rule"></div>

          <nav class="title-menu" aria-label="主菜单">
            ${
              saved
                ? `
                <button class="menu-item featured" id="btn-resume-save">
                  <span class="menu-item-left"><span class="menu-chevron">▸</span>继续漂流</span>
                  <span class="menu-item-note">第 ${saved.day} 天</span>
                </button>
              `
                : ''
            }
            ${GAME_MODES.map((m, idx) => {
              const note =
                m.id === 'scavenge_drill' && this.meta.bestScavengeItems > 0
                  ? `${m.note} · 最佳 ${this.meta.bestScavengeItems}`
                  : m.note;
              const isPrimary = !saved && idx === 0;
              return `
                <button class="menu-item ${isPrimary ? 'featured' : ''}" data-launch-mode="${m.id}">
                  <span class="menu-item-left"><span class="menu-chevron">▸</span>${m.name}</span>
                  <span class="menu-item-note">${note}</span>
                </button>
              `;
            }).join('')}
            <div class="menu-divider"></div>
            <button class="menu-item" id="btn-open-archive">
              <span class="menu-item-left"><span class="menu-chevron">▸</span>结局档案</span>
              <span class="menu-item-note">${this.meta.unlockedEndings.length} / ${ALL_ENDING_IDS.length}</span>
            </button>
          </nav>

          <div class="title-diff-bar">
            <span class="title-diff-label">海况：</span>
            ${(['calm', 'black_tide', 'drowning'] as DifficultyId[])
              .map(
                (d) => `
                  <button class="diff-link ${this.selectedDifficulty === d ? 'active' : ''}" data-diff="${d}">
                    ${DIFFICULTIES[d].name}
                  </button>
                `
              )
              .join('')}
          </div>
        </div>
      </div>
      ${archiveModal}
    `;
  }

  private renderArchiveModalHtml(): string {
    const tierLabel: Record<string, string> = {
      true: '真结局',
      good: '生还',
      secret: '隐藏',
      dark: '黑暗',
      bad: '沉没'
    };
    return `
      <div class="ending-modal">
        <div class="ending-card">
          <div class="ending-code">周目 #${this.meta.runCount + 1} · 最高存活第 ${this.meta.bestDay} 天 · 已解锁 ${this.meta.unlockedEndings.length}/${ALL_ENDING_IDS.length}</div>
          <div class="ending-title">黑潮结局档案</div>
          <div class="archive-grid">
            ${ALL_ENDING_IDS.map((eid) => {
              const e = ENDINGS[eid];
              const unlocked = this.meta.unlockedEndings.includes(eid);
              return `
                <div class="archive-item ${unlocked ? 'unlocked' : ''}" ${unlocked ? `data-replay-ending="${eid}" style="cursor:pointer"` : ''}>
                  <div style="color:${unlocked ? '#e5b963' : '#7b8a8c'};font-weight:600;font-size:14px;">
                    ${e.code} ${unlocked ? e.title : '？？？'}
                    <span class="tier-pill ${e.tier}">${tierLabel[e.tier] ?? e.tier}</span>
                  </div>
                  <div style="color:#98a6a4;margin-top:5px;font-size:12px;line-height:1.45;">
                    ${unlocked ? `${e.subtitle}（点击回放动画）` : e.hint}
                  </div>
                </div>
              `;
            }).join('')}
          </div>
          <button class="psx-btn primary" id="btn-close-archive">关闭</button>
        </div>
      </div>
    `;
  }

  private renderScavengeHtml(): string {
    const toastStyle = this.toastText ? 'display:block' : 'display:none';
    const touchUi = this.touchControlsEnabled
      ? `
        <div class="touch-joy-zone" id="touch-joy-zone" aria-label="移动摇杆">
          <div class="touch-joy-ring"></div>
          <div class="touch-joy-knob" id="touch-joy-knob"></div>
        </div>
        <div class="touch-action-pad">
          <button class="touch-act-btn turn" id="btn-touch-turn">180°转身</button>
          <button class="touch-act-btn drop" id="btn-touch-drop">丢弃</button>
          <button class="touch-act-btn depart" id="btn-touch-depart" style="display:none">起航</button>
          <button class="touch-act-btn grab" id="btn-touch-grab">抓取</button>
        </div>
      `
      : '';

    return `
      <div class="scav-top-left">
        <div class="scav-room-pill" id="scav-room-text">主木舱走廊  |  已装船 0</div>
      </div>

      <div class="scav-circle-slots" id="scav-slots">
        <div class="scav-circle"></div>
        <div class="scav-circle"></div>
        <div class="scav-circle"></div>
      </div>
      <div class="scav-trip-banner" id="scav-trip-banner" style="display:none"></div>

      <div class="scav-watch-wrap">
        <img class="scav-watch-img" src="${resolveAssetUrl('./assets/hud_watch.png')}" alt="watch" />
        <div class="scav-watch-num" id="watch-num">60</div>
        <div class="scav-watch-tag" id="watch-tag">侦查船舱</div>
      </div>

      <div class="scav-reticle">
        <div class="scav-dot" id="scav-dot"></div>
        <div class="scav-aim-tag" id="scav-aim-tag" style="display:none"></div>
      </div>

      <div class="toast-banner" id="live-toast" style="${toastStyle}">${this.toastText}</div>

      <img class="fp-hand left ${this.touchControlsEnabled ? 'mobile-dim' : ''}" id="fp-hand-left" src="${resolveAssetUrl('./assets/hud_hand_left.png')}" alt="" />
      <img class="fp-hand right ${this.touchControlsEnabled ? 'mobile-dim' : ''}" id="fp-hand-right" src="${resolveAssetUrl('./assets/hud_hand_right.png')}" alt="" />

      ${touchUi}

      <div class="scav-bottom-hint">
        <span class="desktop-only-hint">WASD 移动 · X 转身 · 左键/E 抓取 · 右键/G 丢弃 · 回船尾绿灯装船</span>
        <span class="mobile-only-hint">摇杆移动 · 划屏环顾 · 点击抓取 · 回船尾装船</span>
        <button class="psx-btn sm" id="btn-toggle-touch">${this.touchControlsEnabled ? '隐藏摇杆' : '触屏摇杆'}</button>
        <button class="psx-btn sm desktop-only-btn" id="btn-lock-mouse">锁定视角</button>
        <button class="psx-btn sm primary" id="btn-scav-depart" style="display:none">立刻起航 [R]</button>
      </div>
    `;
  }

  private renderBoatHudHtml(): string {
    const s = this.state;
    const p = s.player;
    const compId = getCompanionId(s);
    const toastStyle = this.toastText ? 'display:block' : 'display:none';
    const wMeta = WEATHER_META[s.weather ?? 'fog'];

    const apPips = Array.from({ length: Math.max(3, p.maxAp) }, (_, i) => {
      return `<div class="ap-pip ${i < p.ap ? 'lit' : ''}" title="今日剩余体力"></div>`;
    }).join('');

    const bar = (icon: string, val: number, cls: string, title: string) => `
      <div class="mini-bar-item" title="${title}">
        <span>${icon}</span>
        <div class="mini-track"><div class="mini-fill ${val <= 28 ? 'low' : cls}" style="width:${Math.max(4, val)}%"></div></div>
      </div>
    `;

    let overlayHtml = '';
    if (s.activeEvent) {
      overlayHtml = this.renderEventCinemaHtml();
    } else if (s.phase === 'day' && this.activePopover) {
      overlayHtml = this.renderPopoverHtml();
    }

    const showDayDock = s.phase === 'day' && !s.activeEvent;

    return `
      <div class="boat-topbar">
        <div class="diegetic-strip">
          <div class="day-badge">第 ${s.day} 天${s.phase === 'night' ? ' · 深夜' : ''}</div>
          ${s.phase === 'day' ? `<div class="weather-badge ${s.weather}">${wMeta.icon} ${wMeta.name}</div>` : ''}
          ${s.phase === 'day' ? `<div class="ap-pips" title="行动体力">${apPips}</div>` : ''}
          <div class="mini-bars">
            ${bar('♥', p.hp, 'hp', '生命')}
            ${bar('🍖', p.hunger, 'food', '饱腹')}
            ${bar('💧', p.thirst, 'water', '水分')}
            ${bar('⚓', s.hullHp, 'hull', '船体')}
            ${bar('◉', p.sanity, 'san', '理智')}
          </div>
        </div>
        <div class="top-right-tools">
          <button class="psx-btn sm" id="btn-toggle-log">日志</button>
          <button class="psx-btn sm" id="btn-toggle-mute">${audioEngine.isMuted() ? '静音' : '音效'}</button>
          <button class="psx-btn sm" id="btn-back-title">菜单</button>
        </div>
      </div>

      <div class="toast-banner" id="live-toast" style="${toastStyle}">${this.toastText}</div>
      <div class="world-tooltip" id="world-tooltip" style="display:none"></div>

      ${overlayHtml}

      ${
        showDayDock
          ? `
        <div class="boat-bottom-bar">
          <div class="quick-dock">
            ${
              compId
                ? `<button class="dock-btn ${this.activePopover === 'crew' ? 'active' : ''}" data-open-pop="crew">
                    <img src="${resolveAssetUrl(CREW_DATA[compId].sprite)}" alt="" />${CREW_DATA[compId].name}
                  </button>`
                : ''
            }
            <button class="dock-btn ${this.activePopover === 'supply' ? 'active' : ''}" data-open-pop="supply">
              <img src="${resolveAssetUrl('./assets/item_canned_food.png')}" alt="" />补给箱
            </button>
            <button class="dock-btn ${this.activePopover === 'rod' ? 'active' : ''}" data-open-pop="rod">
              <img src="${resolveAssetUrl('./assets/item_net_tarp.png')}" alt="" />垂钓 / 深潜
            </button>
            <button class="dock-btn ${this.activePopover === 'gear' ? 'active' : ''}" data-open-pop="gear">
              <img src="${resolveAssetUrl('./assets/item_radio.png')}" alt="" />电台 / 修船
            </button>
            ${
              s.driftingCrateAvailable
                ? `<button class="dock-btn" id="btn-quick-crate">
                    <img src="${resolveAssetUrl('./assets/item_blackbox_tape.png')}" alt="" />打捞漂流箱
                  </button>`
                : ''
            }
          </div>

          <button class="sleep-btn" id="btn-go-sleep">☾ 入睡</button>
        </div>
      `
          : ''
      }
    `;
  }

  private renderPopoverHtml(): string {
    const s = this.state;
    const pop = this.activePopover;

    if (pop === 'log') {
      return `
        <div class="popover-card">
          <div class="popover-head">
            <div class="popover-title">航海简记</div>
            <button class="close-x" id="btn-close-pop">×</button>
          </div>
          <div class="log-list">
            ${s.logs
              .slice(0, 18)
              .map((l) => `<div class="log-row ${l.tone}">[第${l.day}天 ${l.phase}] ${l.text}</div>`)
              .join('') || '<div class="log-row">海面静悄悄的。</div>'}
          </div>
        </div>
      `;
    }

    if (pop === 'crew') {
      const compId = getCompanionId(s);
      if (!compId) return '';
      const def = CREW_DATA[compId];
      const c = s.crew[compId];
      const hungerB = getCrewHungerBadge(c);
      const thirstB = getCrewThirstBadge(c);
      const moodB = getCrewMoodBadge(c);
      const hpB = getCrewHealthBadge(c);
      return `
        <div class="popover-card">
          <div class="popover-head">
            <div class="popover-title">${def.name} · ${def.role}</div>
            <button class="close-x" id="btn-close-pop">×</button>
          </div>
          <div class="crew-pop-body">
            <img class="crew-pop-avatar" src="${resolveAssetUrl(def.sprite)}" alt="${def.name}" />
            <div style="flex:1">
              <div class="crew-qual-badges">
                <span class="q-badge ${hpB.tone}">${hpB.text}</span>
                <span class="q-badge ${hungerB.tone}">${hungerB.text}</span>
                <span class="q-badge ${thirstB.tone}">${thirstB.text}</span>
                <span class="q-badge ${moodB.tone}">${moodB.text}</span>
              </div>
              <div style="font-size:14px;line-height:1.55;color:#c2cecc;margin-bottom:12px;">
                ${def.chatLines[(s.day + c.loreUnlocked) % def.chatLines.length]}
              </div>
              <div class="action-row-wrap">
                <button class="psx-btn sm primary" id="btn-crew-talk">${c.talkedToday ? '闲聊两句' : '深谈交流'}</button>
                <button class="psx-btn sm" id="btn-crew-support" ${c.supportUsedToday ? 'disabled' : ''}>专长·${def.supportName}</button>
                <button class="psx-btn sm" data-crew-chore="fish" ${c.supportUsedToday ? 'disabled' : ''}>帮忙钓鱼</button>
                <button class="psx-btn sm" data-crew-chore="patch" ${c.supportUsedToday || s.inventory.scrap.count < 1 ? 'disabled' : ''}>帮忙修船</button>
                ${s.driftingCrateAvailable ? `<button class="psx-btn sm" data-crew-chore="crate" ${c.supportUsedToday || s.player.ap < 1 ? 'disabled' : ''}>合力捞箱</button>` : ''}
                <button class="psx-btn sm" id="btn-crew-feed" ${s.inventory.canned_food.count + s.inventory.cooked_fish.count + s.inventory.raw_fish.count <= 0 ? 'disabled' : ''}>分些食物</button>
                <button class="psx-btn sm" id="btn-crew-water" ${s.inventory.fresh_water.count <= 0 ? 'disabled' : ''}>分半瓶水</button>
                <button class="psx-btn sm" id="btn-crew-heal" ${s.inventory.medkit.count + s.inventory.bandage.count <= 0 ? 'disabled' : ''}>替其疗伤</button>
              </div>
            </div>
          </div>
        </div>
      `;
    }

    if (pop === 'rod') {
      const hasBait = s.inventory.bait.count > 0;
      const hasNet = hasWorkingItem(s, 'fishing_net', true);
      const hasScuba = hasWorkingItem(s, 'scuba', true);
      return `
        <div class="popover-card">
          <div class="popover-head">
            <div class="popover-title">海钓鱼竿与深潜</div>
            <button class="close-x" id="btn-close-pop">×</button>
          </div>
          <div class="action-row-wrap">
            <button class="psx-btn primary" id="btn-fish-normal" ${s.player.ap < 1 ? 'disabled' : ''}>甩竿垂钓</button>
            <button class="psx-btn" id="btn-fish-bait" ${s.player.ap < 1 || !hasBait ? 'disabled' : ''}>挂饵海钓（余${s.inventory.bait.count}）</button>
            <button class="psx-btn" id="btn-net-cast" ${s.player.ap < 1 || !hasNet ? 'disabled' : ''}>撒网捕鱼</button>
            <button class="psx-btn" id="btn-scuba-dive" ${s.player.ap < 2 || !hasScuba ? 'disabled' : ''}>深潜搜刮</button>
          </div>
          <div style="margin-top:10px;font-size:13px;color:#99a8a6;">
            垂钓与撒网获取海鱼；穿潜水装备可下潜搜寻沉船物资。
          </div>
        </div>
      `;
    }

    if (pop === 'gear') {
      const hasRadio = hasWorkingItem(s, 'radio', true);
      const hasBottle = s.inventory.message_bottle.count > 0;
      const hasScrap = s.inventory.scrap.count > 0;
      const has2Scrap = s.inventory.scrap.count >= 2;
      const hasBarnacles = s.flags.includes('hull_barnacles');
      const canRain = s.weather === 'rain' || s.weather === 'squall';
      return `
        <div class="popover-card">
          <div class="popover-head">
            <div class="popover-title">船载电台与检修</div>
            <button class="close-x" id="btn-close-pop">×</button>
          </div>
          <div class="action-row-wrap">
            <button class="psx-btn primary" id="btn-radio-tune" ${s.player.ap < 1 || !hasRadio ? 'disabled' : ''}>短波求救</button>
            <button class="psx-btn" id="btn-send-bottle" ${s.player.ap < 1 || !hasBottle ? 'disabled' : ''}>投漂流瓶（余${s.inventory.message_bottle.count}）</button>
            <button class="psx-btn" id="btn-repair-hull" ${s.player.ap < 1 || !hasScrap ? 'disabled' : ''}>废铁修船</button>
            <button class="psx-btn" id="btn-upgrade-motor" ${s.player.ap < 1 || !has2Scrap || s.motorProgress >= 100 ? 'disabled' : ''}>
              ${s.motorProgress >= 100 ? '应急马达已就绪' : `改装马达（${s.motorProgress}%）`}
            </button>
            ${
              canRain
                ? `<button class="psx-btn primary" id="btn-collect-rain" ${s.player.ap < 1 || s.rainCollectedToday ? 'disabled' : ''}>
                    ${s.rainCollectedToday ? '今日已接雨水' : '收集雨水'}
                  </button>`
                : ''
            }
            ${
              hasBarnacles
                ? `<button class="psx-btn primary" id="btn-scrape-barnacles" ${s.player.ap < 1 ? 'disabled' : ''}>刮除藤壶</button>`
                : ''
            }
          </div>
          <div class="heading-row">
            <span class="heading-label">调整航向：</span>
            <button class="psx-btn sm ${s.headingBias === 'shore' ? 'primary' : ''}" data-heading="shore">浅海航道</button>
            <button class="psx-btn sm ${s.headingBias === 'center' ? 'primary' : ''}" data-heading="center">随波漂流</button>
            <button class="psx-btn sm ${s.headingBias === 'deep' ? 'primary' : ''}" data-heading="deep">黑潮深处</button>
          </div>
        </div>
      `;
    }

    // Supply Crate Icon Grid
    const owned = (Object.keys(ITEMS) as ItemId[]).filter((id) => s.inventory[id].count > 0);
    if (this.selectedInvItem && s.inventory[this.selectedInvItem].count <= 0) {
      this.selectedInvItem = owned[0] ?? null;
    } else if (!this.selectedInvItem && owned.length > 0) {
      this.selectedInvItem = owned[0];
    }

    const selId = this.selectedInvItem;
    const selDef = selId ? ITEMS[selId] : null;
    const selSlot = selId ? s.inventory[selId] : null;
    const compId = getCompanionId(s);

    let selActionsHtml = '';
    if (selId && selDef && selSlot) {
      if (selId === 'canned_food') {
        const hasWhole = selSlot.count >= 1;
        selActionsHtml += `<button class="psx-btn sm primary" data-use-self-half="${selId}">吃半盒</button>`;
        if (hasWhole) selActionsHtml += `<button class="psx-btn sm" data-use-self="${selId}">吃一盒</button>`;
        if (compId) {
          selActionsHtml += `<button class="psx-btn sm" data-use-crew-half="${selId}">给${CREW_DATA[compId].name}半盒</button>`;
          if (hasWhole) selActionsHtml += `<button class="psx-btn sm" data-use-crew="${selId}">给${CREW_DATA[compId].name}一盒</button>`;
        }
      } else if (selId === 'fresh_water') {
        const hasWhole = selSlot.count >= 1;
        selActionsHtml += `<button class="psx-btn sm primary" data-use-self-half="${selId}">喝半瓶</button>`;
        if (hasWhole) selActionsHtml += `<button class="psx-btn sm" data-use-self="${selId}">喝一瓶</button>`;
        if (compId) {
          selActionsHtml += `<button class="psx-btn sm" data-use-crew-half="${selId}">给${CREW_DATA[compId].name}半瓶</button>`;
          if (hasWhole) selActionsHtml += `<button class="psx-btn sm" data-use-crew="${selId}">给${CREW_DATA[compId].name}一瓶</button>`;
        }
      } else if (selDef.category === 'consumable' && selId !== 'bait') {
        selActionsHtml += `<button class="psx-btn sm primary" data-use-self="${selId}">自己食用</button>`;
        if (compId) {
          selActionsHtml += `<button class="psx-btn sm" data-use-crew="${selId}">给${CREW_DATA[compId].name}</button>`;
        }
        if (selId === 'raw_fish') {
          selActionsHtml += `<button class="psx-btn sm" id="btn-cook-fish" ${s.inventory.scrap.count < 1 ? 'disabled' : ''}>烤熟生鱼</button>`;
        }
      } else if (selDef.category === 'medical') {
        selActionsHtml += `<button class="psx-btn sm primary" data-use-self="${selId}">自己使用</button>`;
        if (compId) {
          selActionsHtml += `<button class="psx-btn sm" data-use-crew="${selId}">给${CREW_DATA[compId].name}用</button>`;
        }
      } else if (selDef.hasDurability && (selSlot.durability ?? 100) < 100) {
        if ((selId === 'flashlight' || selId === 'radio') && s.inventory.battery.count > 0) {
          selActionsHtml += `<button class="psx-btn sm primary" data-charge-tool="${selId}">换电池充电</button>`;
        }
        selActionsHtml += `<button class="psx-btn sm" data-fix-tool="${selId}">修补工具</button>`;
      }
    }

    return `
      <div class="popover-card">
        <div class="popover-head">
          <div class="popover-title">船内补给箱</div>
          <button class="close-x" id="btn-close-pop">×</button>
        </div>
        <div class="inv-icon-grid">
          ${
            owned.length === 0
              ? '<div style="font-size:14px;color:#8f9e9e;grid-column:1/-1;">木箱里空空如也……试着去钓些鱼吧。</div>'
              : owned
                  .map((id) => {
                    const def = ITEMS[id];
                    const slot = s.inventory[id];
                    const dur = slot.durability;
                    return `
                      <div class="inv-tile ${this.selectedInvItem === id ? 'selected' : ''}" data-inv-pick="${id}">
                        <span class="inv-count">${def.hasDurability ? '' : `×${slot.count}`}</span>
                        <img src="${resolveAssetUrl(def.sprite)}" alt="${def.shortName}" />
                        <div class="inv-tile-name">${def.shortName}</div>
                        ${
                          dur !== undefined
                            ? `<div class="inv-dur-bar"><div class="inv-dur-fill ${dur <= 30 ? 'low' : ''}" style="width:${dur}%"></div></div>`
                            : ''
                        }
                      </div>
                    `;
                  })
                  .join('')
          }
        </div>
        ${
          selDef
            ? `
          <div class="inv-detail-strip">
            <div style="font-size:14px;color:#d6dcd4;">
              <strong style="color:#efd49c">${selDef.name}</strong> — ${selDef.shortHint}
            </div>
            <div class="action-row-wrap">${selActionsHtml}</div>
          </div>
        `
            : ''
        }
      </div>
    `;
  }

  private renderEventCinemaHtml(): string {
    const s = this.state;
    const act = s.activeEvent!;
    const copy = getDisplayedEventCopy(act, s.player.sanity);
    const hasClues = !!act.event.clues && !act.resolved;

    const clueButtons = hasClues
      ? `
        <div class="clue-strip">
          ${s.hasCat ? `<button class="clue-chip" data-clue="cat">看雾爪</button>` : ''}
          ${hasWorkingItem(s, 'compass', true) ? `<button class="clue-chip" data-clue="compass">看罗盘</button>` : ''}
          ${hasWorkingItem(s, 'flashlight', true) ? `<button class="clue-chip" data-clue="flashlight">照一下</button>` : ''}
          <button class="clue-chip" data-clue="memory">细看</button>
        </div>
      `
      : '';

    let bodyHtml = '';
    if (act.resolved) {
      bodyHtml = `
        <div class="event-result-text">${act.resultText ?? ''}</div>
        <button class="psx-btn primary" id="btn-event-next">
          ${s.phase === 'night' ? '迎接黎明 →' : '继续漂流 →'}
        </button>
      `;
    } else {
      bodyHtml = `
        <div class="event-desc">${copy.description}</div>
        ${this.clueFeedback ? `<div class="clue-feedback">${this.clueFeedback}</div>` : ''}
        <div class="choice-icon-row">
          ${act.event.choices
            .map((ch) => {
              const check = canUseChoice(ch, s);
              const label = copy.isGlitched && ch.glitchedLabel ? ch.glitchedLabel : ch.label;
              const sprite = ch.requiredItem ? resolveAssetUrl(ITEMS[ch.requiredItem].sprite) : '';
              return `
                <button class="choice-card" data-choice-id="${ch.id}" ${check.allowed ? '' : 'disabled'}>
                  ${sprite ? `<img src="${sprite}" alt="" />` : ''}
                  <span>${label}</span>
                  ${!check.allowed && check.reason ? `<span class="choice-reason">(${check.reason})</span>` : ''}
                </button>
              `;
            })
            .join('')}
        </div>
      `;
    }

    return `
      <div class="event-cinema-bar ${copy.isGlitched ? 'glitched' : ''}">
        <div class="event-head">
          <div class="event-title">${copy.title}</div>
          ${clueButtons}
        </div>
        ${bodyHtml}
      </div>
    `;
  }

  private renderEndingHtml(): string {
    const endId: EndingId = this.state.ending ?? 'E02_BLACK_SEA_CORPSE';
    const ending = ENDINGS[endId] ?? ENDINGS.E02_BLACK_SEA_CORPSE;
    const cinema = ENDING_CINEMA_META[endId];
    const stage = this.endingCutscene?.stage ?? 'epilogue';

    if (stage === 'cinema') {
      return `
        <div class="ending-cinema">
          <div class="cinema-bar-top"></div>
          <div class="cinema-fx ${cinema.fx}"></div>
          <div class="cinema-caption">
            <div class="cinema-caption-code">${ending.code} · ${ending.subtitle}</div>
            <div class="cinema-caption-title">${ending.title}</div>
            <div class="cinema-caption-line">${cinema.beat}</div>
          </div>
          <button class="cinema-skip-btn" id="btn-cinema-skip">跳过动画 ▸</button>
          <div class="cinema-bar-bottom"></div>
        </div>
      `;
    }

    const fromArchive = !!this.endingCutscene?.fromArchive;
    return `
      <div class="ending-modal">
        <div class="ending-card">
          <div class="ending-code">${ending.code} · ${ending.subtitle}${fromArchive ? '' : ` · 存活第 ${this.state.day} 天`}</div>
          <div class="ending-title">${ending.title}</div>
          ${this.state.deathReason ? `<div style="color:#eb9388;font-size:15px;margin-bottom:14px;">${this.state.deathReason}</div>` : ''}
          <div class="ending-epilogue">${ending.epilogue}</div>
          <div class="title-actions">
            <button class="psx-btn sm" id="btn-end-replay">重播动画</button>
            ${fromArchive ? '' : '<button class="psx-btn primary" id="btn-end-retry">重新起航</button>'}
            <button class="psx-btn ${fromArchive ? 'primary' : ''}" id="btn-end-title">返回主菜单</button>
          </div>
        </div>
      </div>
    `;
  }

  // ==================== EVENT BINDINGS ====================
  private bindTitleHandlers(): void {
    this.uiRoot.querySelectorAll<HTMLElement>('[data-launch-mode]').forEach((el) => {
      el.onclick = () => {
        const mode = el.dataset.launchMode as GameModeId;
        this.startSelectedMode(mode);
      };
    });
    this.uiRoot.querySelectorAll<HTMLElement>('[data-diff]').forEach((el) => {
      el.onclick = () => {
        audioEngine.init();
        audioEngine.playClick();
        this.selectedDifficulty = el.dataset.diff as DifficultyId;
        this.renderUi();
      };
    });
    const bRes = document.getElementById('btn-resume-save');
    if (bRes) {
      bRes.onclick = () => {
        const saved = loadActiveRun();
        if (!saved) return;
        audioEngine.init();
        audioEngine.playClick();
        this.clearEndingCutscene();
        this.boatScene.resetVisualState();
        this.state = saved;
        this.activePopover = null;
        this.launchCutscene = null;
        this.showToast(`欢迎回来，继续第 ${saved.day} 天漂流。`, 2800);
        this.renderUi();
      };
    }
    const bArc = document.getElementById('btn-open-archive');
    if (bArc) bArc.onclick = () => { audioEngine.playClick(); this.showArchive = true; this.renderUi(); };
    const bCloseArc = document.getElementById('btn-close-archive');
    if (bCloseArc) bCloseArc.onclick = () => { audioEngine.playClick(); this.showArchive = false; this.renderUi(); };

    // Clicking any unlocked ending in Archive replays its full 3D animated ending cutscene!
    this.uiRoot.querySelectorAll<HTMLElement>('[data-replay-ending]').forEach((el) => {
      el.onclick = () => {
        const eid = el.dataset.replayEnding as EndingId;
        this.showArchive = false;
        this.boatScene.resetVisualState();
        this.state.ending = eid;
        this.state.deathReason = '';
        this.state.phase = 'ending';
        this.startEndingCutscene(eid, true);
        this.renderUi();
      };
    });
  }

  private bindScavengeHandlers(): void {
    const lockBtn = document.getElementById('btn-lock-mouse');
    if (lockBtn) lockBtn.onclick = () => this.scavengeScene?.requestPointerLock();
    const depBtn = document.getElementById('btn-scav-depart');
    if (depBtn) depBtn.onclick = () => this.scavengeScene?.forceEscapeNow();
    const togTouch = document.getElementById('btn-toggle-touch');
    if (togTouch) {
      togTouch.onclick = () => {
        this.touchControlsEnabled = !this.touchControlsEnabled;
        this.scavengeScene?.setJoystickVector(0, 0);
        this.renderUi();
      };
    }

    const bGrab = document.getElementById('btn-touch-grab');
    if (bGrab) bGrab.onclick = () => this.scavengeScene?.triggerGrabButton();
    const bTurn = document.getElementById('btn-touch-turn');
    if (bTurn) bTurn.onclick = () => this.scavengeScene?.spin180();
    const bDrop = document.getElementById('btn-touch-drop');
    if (bDrop) bDrop.onclick = () => this.scavengeScene?.triggerDropButton();
    const bDep = document.getElementById('btn-touch-depart');
    if (bDep) bDep.onclick = () => this.scavengeScene?.forceEscapeNow();

    const zone = document.getElementById('touch-joy-zone');
    const knob = document.getElementById('touch-joy-knob');
    if (zone && knob) {
      let activeTouchId: number | null = null;
      let mouseActive = false;
      const maxR = 42;

      const updateStick = (clientX: number, clientY: number) => {
        const rect = zone.getBoundingClientRect();
        const cx = rect.left + rect.width / 2;
        const cy = rect.top + rect.height / 2;
        let dx = clientX - cx;
        let dy = clientY - cy;
        const dist = Math.hypot(dx, dy);
        if (dist > maxR) {
          dx = (dx / dist) * maxR;
          dy = (dy / dist) * maxR;
        }
        knob.style.transform = `translate(${dx}px, ${dy}px)`;
        this.scavengeScene?.setJoystickVector(dx / maxR, -dy / maxR);
      };

      const resetStick = () => {
        activeTouchId = null;
        mouseActive = false;
        knob.style.transform = 'translate(0px, 0px)';
        this.scavengeScene?.setJoystickVector(0, 0);
      };

      zone.addEventListener(
        'touchstart',
        (e) => {
          e.preventDefault();
          e.stopPropagation();
          if (activeTouchId !== null) return;
          const t = e.changedTouches[0];
          if (!t) return;
          activeTouchId = t.identifier;
          updateStick(t.clientX, t.clientY);
        },
        { passive: false }
      );

      zone.addEventListener(
        'touchmove',
        (e) => {
          if (activeTouchId === null) return;
          for (let i = 0; i < e.changedTouches.length; i++) {
            const t = e.changedTouches[i];
            if (t.identifier === activeTouchId) {
              e.preventDefault();
              e.stopPropagation();
              updateStick(t.clientX, t.clientY);
              break;
            }
          }
        },
        { passive: false }
      );

      const onTouchEnd = (e: TouchEvent) => {
        if (activeTouchId === null) return;
        for (let i = 0; i < e.changedTouches.length; i++) {
          if (e.changedTouches[i].identifier === activeTouchId) {
            e.preventDefault();
            resetStick();
            break;
          }
        }
      };
      zone.addEventListener('touchend', onTouchEnd, { passive: false });
      zone.addEventListener('touchcancel', onTouchEnd, { passive: false });

      zone.addEventListener('mousedown', (e) => {
        e.preventDefault();
        e.stopPropagation();
        mouseActive = true;
        updateStick(e.clientX, e.clientY);
      });
      window.addEventListener('mousemove', (e) => {
        if (mouseActive) updateStick(e.clientX, e.clientY);
      });
      window.addEventListener('mouseup', () => {
        if (mouseActive) resetStick();
      });
    }
  }

  private bindBoatHudHandlers(): void {
    const s = this.state;
    const compId = getCompanionId(s);

    const bLog = document.getElementById('btn-toggle-log');
    if (bLog) bLog.onclick = () => { this.activePopover = this.activePopover === 'log' ? null : 'log'; this.renderUi(); };
    const bMute = document.getElementById('btn-toggle-mute');
    if (bMute) bMute.onclick = () => { audioEngine.setMuted(!audioEngine.isMuted()); this.renderUi(); };
    const bTitle = document.getElementById('btn-back-title');
    if (bTitle) bTitle.onclick = () => this.returnToTitle();

    this.uiRoot.querySelectorAll<HTMLElement>('[data-open-pop]').forEach((el) => {
      el.onclick = () => {
        audioEngine.init();
        audioEngine.playClick();
        const target = el.dataset.openPop as ActivePopover;
        this.activePopover = this.activePopover === target ? null : target;
        this.renderUi();
      };
    });

    const bQuickCrate = document.getElementById('btn-quick-crate');
    if (bQuickCrate) {
      bQuickCrate.onclick = () => {
        audioEngine.init();
        const msg = performOpenDriftingCrate(s);
        this.showToast(msg);
        this.renderUi();
      };
    }

    // Direct night transition — no extra night-stance popup!
    const bSleep = document.getElementById('btn-go-sleep');
    if (bSleep) {
      bSleep.onclick = () => {
        audioEngine.init();
        audioEngine.playClick();
        this.activePopover = null;
        this.clueFeedback = '';
        startNightPhase(s, this.meta, 'rest');
        this.renderUi();
      };
    }

    const bClosePop = document.getElementById('btn-close-pop');
    if (bClosePop) bClosePop.onclick = () => { this.activePopover = null; this.renderUi(); };

    // Crew Popover Actions
    if (compId) {
      const bTalk = document.getElementById('btn-crew-talk');
      if (bTalk) bTalk.onclick = () => { this.showToast(performTalkCrew(s, compId), 4200); this.renderUi(); };
      const bSup = document.getElementById('btn-crew-support');
      if (bSup) bSup.onclick = () => { this.showToast(performCrewSupport(s, compId), 3600); this.renderUi(); };
      this.uiRoot.querySelectorAll<HTMLElement>('[data-crew-chore]').forEach((el) => {
        el.onclick = () => {
          const chore = el.dataset.crewChore as 'fish' | 'patch' | 'crate';
          this.showToast(performCrewChore(s, compId, chore), 3600);
          this.renderUi();
        };
      });
      const bFeed = document.getElementById('btn-crew-feed');
      if (bFeed) {
        bFeed.onclick = () => {
          const item: ItemId =
            s.inventory.cooked_fish.count > 0 ? 'cooked_fish' : s.inventory.canned_food.count > 0 ? 'canned_food' : 'raw_fish';
          this.showToast(useConsumableOnTarget(s, item, compId, item === 'canned_food'));
          this.renderUi();
        };
      }
      const bWater = document.getElementById('btn-crew-water');
      if (bWater) bWater.onclick = () => { this.showToast(useConsumableOnTarget(s, 'fresh_water', compId, true)); this.renderUi(); };
      const bHeal = document.getElementById('btn-crew-heal');
      if (bHeal) {
        bHeal.onclick = () => {
          const item: ItemId = s.inventory.medkit.count > 0 ? 'medkit' : 'bandage';
          this.showToast(useConsumableOnTarget(s, item, compId));
          this.renderUi();
        };
      }
    }

    // Rod, Net & Diving Actions
    const bFishN = document.getElementById('btn-fish-normal');
    if (bFishN) bFishN.onclick = () => { this.showToast(performFishing(s, false), 3400); this.renderUi(); };
    const bFishB = document.getElementById('btn-fish-bait');
    if (bFishB) bFishB.onclick = () => { this.showToast(performFishing(s, true), 3400); this.renderUi(); };
    const bNet = document.getElementById('btn-net-cast');
    if (bNet) bNet.onclick = () => { this.showToast(performNetCast(s), 3600); this.renderUi(); };
    const bScuba = document.getElementById('btn-scuba-dive');
    if (bScuba) bScuba.onclick = () => { this.showToast(performScubaDive(s), 4400); this.renderUi(); };

    // Boat Gear, Weather & Steering Actions
    const bRadio = document.getElementById('btn-radio-tune');
    if (bRadio) bRadio.onclick = () => { this.showToast(performRadioTune(s), 3600); this.renderUi(); };
    const bBottle = document.getElementById('btn-send-bottle');
    if (bBottle) bBottle.onclick = () => { this.showToast(performSendBottle(s), 3600); this.renderUi(); };
    const bHull = document.getElementById('btn-repair-hull');
    if (bHull) bHull.onclick = () => { this.showToast(performRepairHull(s)); this.renderUi(); };
    const bMotor = document.getElementById('btn-upgrade-motor');
    if (bMotor) bMotor.onclick = () => { this.showToast(performUpgradeMotor(s), 3800); this.renderUi(); };
    const bRain = document.getElementById('btn-collect-rain');
    if (bRain) bRain.onclick = () => { this.showToast(performCollectRain(s), 3600); this.renderUi(); };
    const bBarn = document.getElementById('btn-scrape-barnacles');
    if (bBarn) bBarn.onclick = () => { this.showToast(performScrapeBarnacles(s), 3600); this.renderUi(); };
    this.uiRoot.querySelectorAll<HTMLElement>('[data-heading]').forEach((el) => {
      el.onclick = () => {
        const heading = el.dataset.heading as 'shore' | 'center' | 'deep';
        this.showToast(performSetHeading(s, heading), 3600);
        this.renderUi();
      };
    });

    // Supply Crate Tile Selection & Actions (Half + Whole rationing!)
    this.uiRoot.querySelectorAll<HTMLElement>('[data-inv-pick]').forEach((el) => {
      el.onclick = () => {
        this.selectedInvItem = el.dataset.invPick as ItemId;
        this.renderUi();
      };
    });
    this.uiRoot.querySelectorAll<HTMLElement>('[data-use-self-half]').forEach((el) => {
      el.onclick = () => { this.showToast(useConsumableOnTarget(s, el.dataset.useSelfHalf as ItemId, 'player', true)); this.renderUi(); };
    });
    this.uiRoot.querySelectorAll<HTMLElement>('[data-use-self]').forEach((el) => {
      el.onclick = () => { this.showToast(useConsumableOnTarget(s, el.dataset.useSelf as ItemId, 'player', false)); this.renderUi(); };
    });
    this.uiRoot.querySelectorAll<HTMLElement>('[data-use-crew-half]').forEach((el) => {
      el.onclick = () => {
        if (compId) this.showToast(useConsumableOnTarget(s, el.dataset.useCrewHalf as ItemId, compId, true));
        this.renderUi();
      };
    });
    this.uiRoot.querySelectorAll<HTMLElement>('[data-use-crew]').forEach((el) => {
      el.onclick = () => {
        if (compId) this.showToast(useConsumableOnTarget(s, el.dataset.useCrew as ItemId, compId, false));
        this.renderUi();
      };
    });
    const bCook = document.getElementById('btn-cook-fish');
    if (bCook) bCook.onclick = () => { this.showToast(performCookFish(s)); this.renderUi(); };
    this.uiRoot.querySelectorAll<HTMLElement>('[data-charge-tool]').forEach((el) => {
      el.onclick = () => { this.showToast(performRepairTool(s, el.dataset.chargeTool as ItemId, true)); this.renderUi(); };
    });
    this.uiRoot.querySelectorAll<HTMLElement>('[data-fix-tool]').forEach((el) => {
      el.onclick = () => { this.showToast(performRepairTool(s, el.dataset.fixTool as ItemId, false)); this.renderUi(); };
    });

    // Event Clues & Choices
    this.uiRoot.querySelectorAll<HTMLElement>('[data-clue]').forEach((el) => {
      el.onclick = () => {
        const k = el.dataset.clue as 'cat' | 'compass' | 'flashlight' | 'memory';
        this.clueFeedback = inspectEventClue(s, k);
        this.renderUi();
      };
    });
    this.uiRoot.querySelectorAll<HTMLElement>('[data-choice-id]').forEach((el) => {
      el.onclick = () => {
        const act = s.activeEvent;
        if (!act) return;
        const ch = act.event.choices.find((c) => c.id === el.dataset.choiceId);
        if (!ch) return;
        this.clueFeedback = '';
        resolveEventChoice(s, ch, this.meta);
        this.renderUi();
      };
    });
    const bNext = document.getElementById('btn-event-next');
    if (bNext) {
      bNext.onclick = () => {
        this.clueFeedback = '';
        advanceToNextDay(s, this.meta);
        this.renderUi();
      };
    }
  }

  private bindEndingHandlers(): void {
    const bSkip = document.getElementById('btn-cinema-skip');
    if (bSkip) {
      bSkip.onclick = () => {
        audioEngine.playClick();
        if (this.endingCutscene) {
          if (this.endingCutscene.timerId !== null) {
            window.clearTimeout(this.endingCutscene.timerId);
            this.endingCutscene.timerId = null;
          }
          this.endingCutscene.stage = 'epilogue';
          this.renderUi();
        }
      };
    }
    const bReplay = document.getElementById('btn-end-replay');
    if (bReplay) {
      bReplay.onclick = () => {
        audioEngine.playClick();
        const endId: EndingId = this.state.ending ?? 'E02_BLACK_SEA_CORPSE';
        const fromArchive = !!this.endingCutscene?.fromArchive;
        this.boatScene.resetVisualState();
        this.startEndingCutscene(endId, fromArchive);
        this.renderUi();
      };
    }
    const bRetry = document.getElementById('btn-end-retry');
    if (bRetry) bRetry.onclick = () => this.startSelectedMode();
    const bTitle = document.getElementById('btn-end-title');
    if (bTitle) bTitle.onclick = () => this.returnToTitle();
  }
}

if (document.readyState === 'loading') {
  window.addEventListener('DOMContentLoaded', () => {
    new Silent60App();
  });
} else {
  new Silent60App();
}
