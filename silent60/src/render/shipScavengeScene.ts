import * as THREE from 'three';
import { CREW_DATA, CREW_IDS } from '../data/crew';
import { DIFFICULTIES, ITEMS } from '../data/items';
import { applyPsxVertexSnap } from './psxPostProcess';
import { getPsxTextures, getSpriteTexture, loadPsxGlb } from './psxTextures';
import { audioEngine } from '../engine/audioEngine';
import type { CrewId, DifficultyId, ItemId } from '../types';

// ============================================================================
// Phase 1: 60-Second Unlimited Multi-Trip 3D/2.5D PS1 Cabin Scavenging
// - Grab up to 3 circular slots -> sprint back to stern green lifeboat bay
//   (auto-dumps into boat & visually piles loot inside lifeboat!) -> sprint
//   right back into the sinking ship for trip #2, #3, #4, #5+ until watch hits 0!
// - Every run randomizes 34+ item placements & shuffles crew room positions!
// - Crisp 960x540 visibility, light atmospheric fog, sculpted GLB furniture.
// ============================================================================

export interface ScavengePickup {
  uid: string;
  kind: 'item' | 'crew' | 'cat';
  itemId?: ItemId;
  crewId?: CrewId;
  label: string;
  sprite: string;
  slots: number;
  mesh: THREE.Mesh;
  baseY: number;
  collected: boolean;
}

export interface ScavengeHudSnapshot {
  isScoutPhase: boolean;
  timeRemaining: number;
  maxSlots: number;
  usedSlots: number;
  carrying: Array<{ label: string; sprite: string; slots: number; kind: 'item' | 'crew' | 'cat' }>;
  inEscapeZone: boolean;
  aimTarget: { label: string; sprite: string; slots: number; canGrab: boolean; reason?: string } | null;
  depositedItemsCount: number;
  depositedCrew: CrewId[];
  depositedCat: boolean;
  tripsCompleted: number;
  currentRoom: string;
  pointerLocked: boolean;
  isMoving: boolean;
  handPulse: number;
  walkPhase: number;
}

export interface ScavengeResult {
  escaped: boolean;
  inBoatAtZero: boolean;
  droppedLabels: string[];
  items: ItemId[];
  crew: CrewId[];
  hasCat: boolean;
}

interface WallRect {
  minX: number;
  maxX: number;
  minZ: number;
  maxZ: number;
}

function shuffle<T>(arr: T[]): T[] {
  const copy = [...arr];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

export class ShipScavengeScene {
  public readonly scene: THREE.Scene;
  public readonly camera: THREE.PerspectiveCamera;

  private readonly shipGroup: THREE.Group;
  private readonly boatPileGroup: THREE.Group;
  private readonly waterMesh: THREE.Mesh;
  private readonly leakDrops: THREE.Mesh[] = [];
  private readonly strobeLights: THREE.PointLight[] = [];
  private readonly headlamp: THREE.PointLight;
  private readonly walls: WallRect[] = [];
  private readonly wallMeshes: THREE.Mesh[] = [];
  private readonly pickups: ScavengePickup[] = [];

  private scoutLeft: number;
  private scavengeLeft: number;
  private alarmStarted = false;
  private finished = false;
  private elapsed = 0;

  // Player state (starts facing richly furnished cabin interior; stern lifeboat right behind at z >= 5.5!)
  private pos = new THREE.Vector3(0, 1.48, 4.1);
  private yaw = 0; // Looking North (-Z)
  private pitch = -0.04;
  private readonly maxSlots = 3;
  private carrying: ScavengePickup[] = [];
  private depositedItems: ItemId[] = [];
  private depositedCrew: CrewId[] = [];
  private depositedCat = false;
  private tripsCompleted = 0;
  private isMoving = false;
  private walkPhase = 0;
  private handPulse = 0;
  private lastTickSec = -1;
  private lastStepIdx = 0;

  // Input (Keyboard + Mouse + Multi-Touch Mobile!)
  private keys = new Set<string>();
  private joyVec = { x: 0, y: 0 }; // Mobile left-thumb joystick (-1..1)
  private targetTurnDelta = 0; // Smooth 180-degree quick turn animation
  private dragging = false;
  private lastMouseX = 0;
  private lastMouseY = 0;
  private lookTouchId: number | null = null;
  private lookTouchStart = { x: 0, y: 0 };
  private lookTouchLast = { x: 0, y: 0 };
  private lookTouchMoved = false;
  private pointerLocked = false;
  private canvas: HTMLCanvasElement;
  private raycaster = new THREE.Raycaster();
  private onComplete: (result: ScavengeResult) => void;
  private onToast: (msg: string) => void;

  private boundKeyDown: (e: KeyboardEvent) => void;
  private boundKeyUp: (e: KeyboardEvent) => void;
  private boundMouseDown: (e: MouseEvent) => void;
  private boundMouseUp: () => void;
  private boundMouseMove: (e: MouseEvent) => void;
  private boundTouchStart: (e: TouchEvent) => void;
  private boundTouchMove: (e: TouchEvent) => void;
  private boundTouchEnd: (e: TouchEvent) => void;
  private boundContextMenu: (e: MouseEvent) => void;
  private boundPointerLockChange: () => void;

  constructor(
    canvas: HTMLCanvasElement,
    difficulty: DifficultyId,
    onComplete: (result: ScavengeResult) => void,
    onToast: (msg: string) => void
  ) {
    this.canvas = canvas;
    this.onComplete = onComplete;
    this.onToast = onToast;

    const cfg = DIFFICULTIES[difficulty];
    this.scoutLeft = cfg.scoutSeconds;
    this.scavengeLeft = cfg.scavengeSeconds;

    this.scene = new THREE.Scene();
    this.scene.background = new THREE.Color(0x0c1318);
    // Light atmospheric fog so you can clearly read every barrel, shelf, item & crewmate!
    this.scene.fog = new THREE.FogExp2(0x101920, 0.032);

    const aspect = window.innerWidth / Math.max(1, window.innerHeight);
    this.camera = new THREE.PerspectiveCamera(aspect < 1 ? 82 : 70, aspect, 0.1, 50);
    this.shipGroup = new THREE.Group();
    this.scene.add(this.shipGroup);

    this.boatPileGroup = new THREE.Group();
    this.shipGroup.add(this.boatPileGroup);

    // Clear, readable warm-grime cabin lighting
    const hemi = new THREE.HemisphereLight(0xb8c8d0, 0x5c4b39, 1.45);
    this.scene.add(hemi);

    this.headlamp = new THREE.PointLight(0xfff4de, 3.2, 20, 1.0);
    this.scene.add(this.headlamp);

    this.buildShipArchitecture();
    this.waterMesh = this.buildFloodWater();
    this.shipGroup.add(this.waterMesh);
    this.spawnRandomizedShipContents();

    this.boundKeyDown = (e) => this.handleKeyDown(e);
    this.boundKeyUp = (e) => this.keys.delete(e.code);
    this.boundMouseDown = (e) => this.handleMouseDown(e);
    this.boundMouseUp = () => {
      this.dragging = false;
    };
    this.boundMouseMove = (e) => this.handleMouseMove(e);
    this.boundTouchStart = (e) => this.handleTouchStart(e);
    this.boundTouchMove = (e) => this.handleTouchMove(e);
    this.boundTouchEnd = (e) => this.handleTouchEnd(e);
    this.boundContextMenu = (e) => {
      e.preventDefault();
      this.dropLastCarrying();
    };
    this.boundPointerLockChange = () => {
      this.pointerLocked = document.pointerLockElement === this.canvas;
    };

    window.addEventListener('keydown', this.boundKeyDown);
    window.addEventListener('keyup', this.boundKeyUp);
    this.canvas.addEventListener('mousedown', this.boundMouseDown);
    this.canvas.addEventListener('touchstart', this.boundTouchStart, { passive: false });
    this.canvas.addEventListener('touchmove', this.boundTouchMove, { passive: false });
    this.canvas.addEventListener('touchend', this.boundTouchEnd, { passive: false });
    this.canvas.addEventListener('touchcancel', this.boundTouchEnd, { passive: false });
    this.canvas.addEventListener('contextmenu', this.boundContextMenu);
    window.addEventListener('mouseup', this.boundMouseUp);
    window.addEventListener('mousemove', this.boundMouseMove);
    document.addEventListener('pointerlockchange', this.boundPointerLockChange);
  }

  public dispose(): void {
    audioEngine.startKlaxon(false);
    if (document.pointerLockElement === this.canvas) {
      document.exitPointerLock?.();
    }
    window.removeEventListener('keydown', this.boundKeyDown);
    window.removeEventListener('keyup', this.boundKeyUp);
    this.canvas.removeEventListener('mousedown', this.boundMouseDown);
    this.canvas.removeEventListener('touchstart', this.boundTouchStart);
    this.canvas.removeEventListener('touchmove', this.boundTouchMove);
    this.canvas.removeEventListener('touchend', this.boundTouchEnd);
    this.canvas.removeEventListener('touchcancel', this.boundTouchEnd);
    this.canvas.removeEventListener('contextmenu', this.boundContextMenu);
    window.removeEventListener('mouseup', this.boundMouseUp);
    window.removeEventListener('mousemove', this.boundMouseMove);
    document.removeEventListener('pointerlockchange', this.boundPointerLockChange);
  }

  public onViewportResize(w: number, h: number): void {
    const aspect = w / Math.max(1, h);
    this.camera.aspect = aspect;
    this.camera.fov = aspect < 1 ? 82 : 70;
    this.camera.updateProjectionMatrix();
  }

  /** Mobile virtual joystick vector (-1..1, x=right, y=forward) */
  public setJoystickVector(x: number, y: number): void {
    this.joyVec.x = Math.max(-1, Math.min(1, x));
    this.joyVec.y = Math.max(-1, Math.min(1, y));
  }

  /** Trigger grab/deposit from mobile touch button */
  public triggerGrabButton(): void {
    this.tryGrabOrDeposit();
  }

  /** Trigger drop last item from mobile touch button */
  public triggerDropButton(): void {
    this.dropLastCarrying();
  }

  /** Smoothly spin 180 degrees to sprint straight back to the stern lifeboat! */
  public spin180(): void {
    this.targetTurnDelta += Math.PI;
  }

  public requestPointerLock(): void {
    try {
      this.canvas.requestPointerLock?.();
    } catch {
      // drag-look still works seamlessly
    }
  }

  public forceEscapeNow(): void {
    if (this.finished) return;
    if (this.pos.z >= 5.5) {
      this.finishScavenge(true);
    } else {
      this.onToast('先退回船尾绿灯【木质救生艇】内再起航！');
    }
  }

  private addWallBox(x: number, y: number, z: number, w: number, h: number, d: number, mat: THREE.Material, collide = true): void {
    const mesh = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat);
    mesh.position.set(x, y, z);
    this.shipGroup.add(mesh);
    this.wallMeshes.push(mesh);
    if (collide) {
      this.walls.push({
        minX: x - w / 2 - 0.34,
        maxX: x + w / 2 + 0.34,
        minZ: z - d / 2 - 0.34,
        maxZ: z + d / 2 + 0.34
      });
    }
  }

  private placeGlbProp(url: string, mat: THREE.Material, x: number, y: number, z: number, rotY = 0, scale = 1.0, addCollider = false, colRadius = 0.45): void {
    if (addCollider) {
      this.walls.push({
        minX: x - colRadius,
        maxX: x + colRadius,
        minZ: z - colRadius,
        maxZ: z + colRadius
      });
    }
    loadPsxGlb(url, mat)
      .then((grp) => {
        grp.position.set(x, y, z);
        grp.rotation.y = rotY;
        grp.scale.setScalar(scale);
        this.shipGroup.add(grp);
      })
      .catch(() => {});
  }

  private buildShipArchitecture(): void {
    const tex = getPsxTextures();
    const deckMat = applyPsxVertexSnap(new THREE.MeshLambertMaterial({ map: tex.wetWood }));
    const wallMat = applyPsxVertexSnap(new THREE.MeshLambertMaterial({ map: tex.cabinWall }));
    const rustMat = applyPsxVertexSnap(new THREE.MeshLambertMaterial({ map: tex.rustHull }));
    const crateMat = applyPsxVertexSnap(new THREE.MeshLambertMaterial({ map: tex.crate }));
    const barrelMat = applyPsxVertexSnap(new THREE.MeshLambertMaterial({ map: tex.barrelStaves }));
    const boatMat = applyPsxVertexSnap(new THREE.MeshLambertMaterial({ map: tex.wetWood, color: 0xc9ac84, side: THREE.DoubleSide }));
    const ceilMat = applyPsxVertexSnap(new THREE.MeshLambertMaterial({ map: tex.ceiling }));
    const hazardMat = applyPsxVertexSnap(new THREE.MeshLambertMaterial({ map: tex.hazardStripe }));

    // Interior wooden plank deck (x: -8.5..8.5, z: -13.5..6.0)
    const floor = new THREE.Mesh(new THREE.PlaneGeometry(17, 20, 8, 10), deckMat);
    floor.rotation.x = -Math.PI / 2;
    floor.position.set(0, 0, -3.7);
    this.shipGroup.add(floor);

    // Timber ceiling with beams
    const ceil = new THREE.Mesh(new THREE.PlaneGeometry(17, 20, 6, 8), ceilMat);
    ceil.rotation.x = Math.PI / 2;
    ceil.position.set(0, 3.05, -3.7);
    this.shipGroup.add(ceil);

    for (let bz = -11; bz <= 5; bz += 3.2) {
      const beam = new THREE.Mesh(new THREE.BoxGeometry(16.8, 0.22, 0.24), deckMat);
      beam.position.set(0, 2.94, bz);
      this.shipGroup.add(beam);
    }

    // Outer cabin walls
    this.addWallBox(-8.5, 1.55, -3.7, 0.4, 3.1, 20.0, wallMat);
    this.addWallBox(8.5, 1.55, -3.7, 0.4, 3.1, 20.0, wallMat);
    this.addWallBox(0, 1.55, -13.6, 17.4, 3.1, 0.4, rustMat);

    // Stern exit wall with extra-wide open bay directly behind player (z = 5.6)
    this.addWallBox(-5.8, 1.55, 5.6, 5.8, 3.1, 0.35, wallMat);
    this.addWallBox(5.8, 1.55, 5.6, 5.8, 3.1, 0.35, wallMat);

    // Interior compartment bulkheads (wide easy-run doorways!)
    this.addWallBox(-3.2, 1.55, -9.2, 0.25, 3.1, 4.2, wallMat);
    this.addWallBox(-3.2, 1.55, -1.7, 0.25, 3.1, 4.2, wallMat);
    this.addWallBox(3.2, 1.55, -9.2, 0.25, 3.1, 4.2, wallMat);
    this.addWallBox(3.2, 1.55, -1.7, 0.25, 3.1, 4.2, wallMat);
    this.addWallBox(-5.9, 1.55, -5.2, 5.0, 3.1, 0.25, wallMat);
    this.addWallBox(5.9, 1.55, -5.2, 5.0, 3.1, 0.25, wallMat);

    // Stern Escape & Drop-Off Bay (z: 5.6..10.5) — glowing green floor strip + curved lifeboat.glb!
    const dockFloor = new THREE.Mesh(
      new THREE.BoxGeometry(9.6, 0.26, 5.0),
      applyPsxVertexSnap(new THREE.MeshLambertMaterial({ map: tex.wetWood, color: 0x8cc29e }))
    );
    dockFloor.position.set(0, -0.08, 8.1);
    this.shipGroup.add(dockFloor);

    const strip = new THREE.Mesh(new THREE.BoxGeometry(5.6, 0.06, 0.48), hazardMat);
    strip.position.set(0, 0.03, 5.65);
    this.shipGroup.add(strip);

    // Sculpted curved wooden lifeboat.glb moored right inside stern bay!
    this.placeGlbProp('./models/lifeboat.glb', boatMat, 0, 0.06, 8.5, Math.PI / 2, 0.9, false);

    // Unmistakable bright emerald evacuation beacon overhead
    const beaconBulb = new THREE.Mesh(
      new THREE.OctahedronGeometry(0.28, 0),
      new THREE.MeshBasicMaterial({ color: 0x5effa2 })
    );
    beaconBulb.position.set(0, 2.55, 7.6);
    this.shipGroup.add(beaconBulb);

    const exitLight = new THREE.PointLight(0x5effa2, 4.2, 13, 1.0);
    exitLight.position.set(0, 2.4, 7.2);
    this.shipGroup.add(exitLight);

    // Sculpted GLB Cabin Furniture (Barrels, Shelves, Stools, Cargo Crates)
    this.placeGlbProp('./models/barrel.glb', barrelMat, -2.15, 0, 1.45, 0.2, 1.05, true, 0.46);
    this.placeGlbProp('./models/barrel.glb', barrelMat, -1.45, 0, 0.95, 1.1, 0.96, true, 0.42);
    this.placeGlbProp('./models/shelf.glb', deckMat, 2.15, 0, 1.55, -Math.PI / 2, 1.02, true, 0.5);
    this.placeGlbProp('./models/crate.glb', crateMat, 1.9, 0, -0.45, 0.12, 0.92, true, 0.46);
    this.placeGlbProp('./models/stool.glb', deckMat, -1.45, 0, 2.25, 0, 1.0, false);

    // Animated water leak streaming from foreground barrel
    const dropMat = new THREE.MeshBasicMaterial({ color: 0x86c5d8, transparent: true, opacity: 0.78 });
    for (let i = 0; i < 6; i++) {
      const drop = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.09, 0.05), dropMat);
      drop.position.set(-1.72 + i * 0.05, 0.52 - i * 0.08, 1.45);
      this.shipGroup.add(drop);
      this.leakDrops.push(drop);
    }

    // West Infirmary & Quarters furniture
    this.placeGlbProp('./models/shelf.glb', deckMat, -7.4, 0, 2.0, Math.PI / 2, 1.05, true, 0.52);
    this.placeGlbProp('./models/crate.glb', crateMat, -6.8, 0, -2.6, 0.2, 1.0, true, 0.48);
    this.placeGlbProp('./models/stool.glb', deckMat, -4.8, 0, 2.2, 0.3, 1.0, false);
    this.placeGlbProp('./models/barrel.glb', barrelMat, -7.2, 0, -7.5, 0, 1.0, true, 0.44);
    this.placeGlbProp('./models/shelf.glb', deckMat, -7.3, 0, -10.5, Math.PI / 2, 1.0, true, 0.5);

    // East Galley & Cargo Bay furniture
    this.placeGlbProp('./models/barrel.glb', barrelMat, 6.8, 0, 2.2, 0.4, 1.1, true, 0.46);
    this.placeGlbProp('./models/barrel.glb', barrelMat, 7.2, 0, 1.1, 0.9, 1.0, true, 0.44);
    this.placeGlbProp('./models/crate.glb', crateMat, 6.4, 0, -2.4, -0.15, 1.05, true, 0.5);
    this.placeGlbProp('./models/crate.glb', crateMat, 6.4, 0.88, -2.4, 0.25, 0.85, false);
    this.placeGlbProp('./models/shelf.glb', deckMat, 7.4, 0, -8.8, -Math.PI / 2, 1.05, true, 0.52);

    // Center corridor crate & North Wheelhouse helm desk
    this.placeGlbProp('./models/crate.glb', crateMat, -1.7, 0, -3.9, 0.08, 0.9, true, 0.46);
    this.placeGlbProp('./models/crate.glb', crateMat, 0.0, 0, -11.9, 0, 1.15, true, 0.6);
    this.placeGlbProp('./models/barrel.glb', barrelMat, 2.1, 0, -11.6, 0.5, 1.0, true, 0.44);

    // Warm ship bulkhead lanterns + emergency red strobes
    const lanternCoords: Array<[number, number, number]> = [
      [0, 2.65, 2.2],
      [0, 2.65, -4.5],
      [0, 2.65, -10.8],
      [-5.6, 2.6, 1.5],
      [5.6, 2.6, 1.5],
      [-5.6, 2.6, -9.0],
      [5.6, 2.6, -9.0]
    ];
    lanternCoords.forEach(([lx, ly, lz], idx) => {
      const warm = new THREE.PointLight(0xffd296, 3.1, 14, 1.0);
      warm.position.set(lx, ly, lz);
      this.shipGroup.add(warm);

      if (idx < 3) {
        const strobe = new THREE.PointLight(0xe03228, 0.0, 14, 1.0);
        strobe.position.set(lx, ly - 0.15, lz);
        this.shipGroup.add(strobe);
        this.strobeLights.push(strobe);
      }
    });
  }

  private buildFloodWater(): THREE.Mesh {
    const tex = getPsxTextures();
    const mat = new THREE.MeshLambertMaterial({
      map: tex.darkOcean,
      transparent: true,
      opacity: 0.72,
      color: 0x1a4250
    });
    const mesh = new THREE.Mesh(new THREE.PlaneGeometry(24, 28, 6, 6), mat);
    mesh.rotation.x = -Math.PI / 2;
    mesh.position.set(0, -0.35, -3);
    return mesh;
  }

  private createSpritePickup(
    uid: string,
    kind: 'item' | 'crew' | 'cat',
    label: string,
    spriteUrl: string,
    slots: number,
    width: number,
    height: number,
    x: number,
    y: number,
    z: number,
    itemId?: ItemId,
    crewId?: CrewId
  ): void {
    const map = getSpriteTexture(spriteUrl);
    const mat = new THREE.MeshLambertMaterial({
      map,
      transparent: true,
      alphaTest: 0.45,
      side: THREE.DoubleSide
    });
    const geo = new THREE.PlaneGeometry(width, height);
    const mesh = new THREE.Mesh(geo, mat);
    mesh.position.set(x, y, z);
    mesh.userData.pickupUid = uid;
    this.shipGroup.add(mesh);

    this.pickups.push({
      uid,
      kind,
      itemId,
      crewId,
      label,
      sprite: spriteUrl,
      slots,
      mesh,
      baseY: y,
      collected: false
    });
  }

  /**
   * High-Randomness 34-Spot Spawner:
   * Every single run shuffles abundant supplies, rare tools, AND crew room locations
   * so players can sprint back and forth hauling as much loot as possible in 60s!
   */
  private spawnRandomizedShipContents(): void {
    const spots: Array<[number, number, number, number]> = [
      // Foreground shelf, barrels, crates & corridor (6 immediate grabs!)
      [1.92, 1.56, 1.75, 0.54],
      [1.92, 0.96, 1.32, 0.54],
      [1.9, 1.12, -0.45, 0.58],
      [0.48, 0.45, 1.25, 0.68],
      [-1.45, 1.24, 0.95, 0.54],
      [-0.85, 0.46, -1.6, 0.58],
      // Center corridor & stern approach (4 spots)
      [0.95, 0.46, -3.5, 0.58],
      [-0.95, 0.46, -6.2, 0.58],
      [1.1, 0.46, -6.8, 0.58],
      [0.0, 0.46, -8.8, 0.62],
      // West Infirmary (6 spots)
      [-7.1, 1.56, 2.0, 0.56],
      [-7.1, 0.96, 1.75, 0.52],
      [-6.8, 1.15, -2.6, 0.54],
      [-4.9, 0.46, -1.8, 0.56],
      [-5.6, 0.46, 3.4, 0.56],
      [-4.4, 0.46, -3.9, 0.56],
      // West Bunks / North-West (5 spots)
      [-6.5, 0.5, -7.8, 0.62],
      [-7.0, 1.54, -10.5, 0.54],
      [-7.0, 0.96, -10.2, 0.54],
      [-5.2, 0.46, -10.4, 0.56],
      [-4.4, 0.46, -7.2, 0.56],
      // East Galley (6 spots)
      [5.2, 0.46, 2.2, 0.56],
      [6.8, 1.38, 2.2, 0.56],
      [7.2, 1.28, 1.1, 0.56],
      [5.0, 0.52, -1.5, 0.64],
      [6.4, 1.85, -2.4, 0.72],
      [4.7, 0.46, 3.5, 0.56],
      // East Cargo Bay (4 spots)
      [4.8, 0.46, -7.2, 0.56],
      [7.1, 1.54, -8.8, 0.56],
      [7.1, 0.96, -8.4, 0.56],
      [5.5, 0.52, -10.4, 0.66],
      // North Wheelhouse / Helm (5 spots)
      [-0.45, 1.36, -11.9, 0.58],
      [0.45, 1.36, -11.9, 0.56],
      [2.1, 1.28, -11.6, 0.58],
      [-2.0, 0.48, -11.2, 0.56],
      [0.0, 0.52, -10.1, 0.64]
    ];

    // Core guaranteed survival staples + rich randomized wildcard pool (34 total items!)
    const coreGuaranteed: ItemId[] = [
      'canned_food', 'canned_food', 'canned_food', 'canned_food', 'canned_food',
      'fresh_water', 'fresh_water', 'fresh_water', 'fresh_water', 'fresh_water', 'fresh_water',
      'medkit', 'medkit', 'bandage', 'sedative',
      'flashlight', 'radio', 'compass', 'anchor', 'harpoon_gun',
      'fishing_net', 'tarp', 'flare_gun', 'flare_ammo', 'scuba',
      'message_bottle', 'battery', 'scrap', 'duct_tape', 'blackbox'
    ];
    const wildcardPool: ItemId[] = [
      'canned_food', 'fresh_water', 'fresh_water', 'medkit', 'bandage', 'sedative', 'bait',
      'battery', 'flare_ammo', 'scrap', 'duct_tape', 'message_bottle', 'sea_chart', 'scuba'
    ];

    const finalPool: ItemId[] = [...coreGuaranteed];
    while (finalPool.length < spots.length) {
      finalPool.push(wildcardPool[Math.floor(Math.random() * wildcardPool.length)]);
    }

    const shuffledItems = shuffle(finalPool);
    const shuffledSpots = shuffle(spots);

    shuffledItems.forEach((itemId, idx) => {
      const [x, y, z, scale] = shuffledSpots[idx];
      const def = ITEMS[itemId];
      const uid = `item_${itemId}_${idx}`;
      this.createSpritePickup(uid, 'item', def.shortName, def.sprite, def.slots, scale, scale, x, y, z, itemId);
    });

    // Randomly shuffle the 3 healthy crewmates across 5 iconic cabin rooms every run!
    const crewSpots: Array<[number, number, number]> = shuffle([
      [-5.1, 0.94, 1.2],   // West Infirmary
      [5.1, 0.94, 0.9],    // East Galley
      [-1.1, 0.94, -8.2],  // North Helm Corridor
      [-5.4, 0.94, -8.4],  // West Bunks
      [5.2, 0.94, -8.6]    // East Cargo
    ]);

    CREW_IDS.forEach((cid, i) => {
      const def = CREW_DATA[cid];
      const [cx, cy, cz] = crewSpots[i];
      const w = cid === 'greg' ? 1.02 : 0.9;
      this.createSpritePickup(
        `crew_${cid}`,
        'crew',
        `${def.name} · ${def.traitTag}`,
        def.sprite,
        def.slots,
        w,
        1.82,
        cx,
        cy,
        cz,
        undefined,
        cid
      );
    });

    // Randomly place calico ship cat Fogpaw on one of 3 cozy perches!
    const catSpots: Array<[number, number, number]> = [
      [-1.7, 1.12, -3.9],
      [-2.15, 1.26, 1.45],
      [1.85, 1.1, -0.45]
    ];
    const [kx, ky, kz] = catSpots[Math.floor(Math.random() * catSpots.length)];
    this.createSpritePickup('cat_fogpaw', 'cat', '船猫雾爪', './assets/crew_cat.png', 1, 0.58, 0.68, kx, ky, kz);
  }

  private addVisualLootToLifeboat(p: ScavengePickup): void {
    const idx = this.boatPileGroup.children.length;
    const map = getSpriteTexture(p.sprite);
    const mat = new THREE.MeshLambertMaterial({
      map,
      transparent: true,
      alphaTest: 0.45,
      side: THREE.DoubleSide
    });
    const isCrew = p.kind === 'crew';
    const w = isCrew ? 0.72 : 0.44;
    const h = isCrew ? 1.38 : 0.44;
    const mesh = new THREE.Mesh(new THREE.PlaneGeometry(w, h), mat);
    if (isCrew) {
      mesh.position.set(0.0, 1.02, 8.65);
    } else {
      const col = idx % 5;
      const row = Math.floor(idx / 5);
      mesh.position.set(-1.1 + col * 0.52, 0.58 + (row % 2) * 0.25, 8.15 + (row % 3) * 0.24);
    }
    this.boatPileGroup.add(mesh);
  }

  private getUsedSlots(): number {
    return this.carrying.reduce((s, p) => s + p.slots, 0);
  }

  private hasAnyCrewCarriedOrDeposited(): boolean {
    return this.depositedCrew.length > 0 || this.carrying.some((c) => c.kind === 'crew');
  }

  private readonly grabReach = 2.15;
  private readonly previewReach = 4.6;

  private findAimedPickup(
    ndcX = 0,
    ndcY = 0,
    maxDist = this.grabReach
  ): { pickup: ScavengePickup; dist: number } | null {
    this.raycaster.setFromCamera(new THREE.Vector2(ndcX, ndcY), this.camera);
    this.raycaster.far = maxDist;
    const activeMeshes = this.pickups.filter((p) => !p.collected).map((p) => p.mesh);
    const hits = this.raycaster.intersectObjects(activeMeshes, false);
    if (hits.length === 0) return null;

    const hit = hits[0];
    // Prevent grabbing items through solid cabin walls!
    this.raycaster.far = hit.distance;
    const wallHits = this.raycaster.intersectObjects(this.wallMeshes, false);
    if (wallHits.length > 0 && wallHits[0].distance < hit.distance - 0.05) {
      return null;
    }

    const uid = hit.object.userData.pickupUid as string | undefined;
    if (!uid) return null;
    const pickup = this.pickups.find((p) => p.uid === uid && !p.collected);
    if (!pickup) return null;

    // Also enforce true horizontal walk-up distance
    const horizDist = Math.hypot(this.pos.x - pickup.mesh.position.x, this.pos.z - pickup.mesh.position.z);
    if (horizDist > maxDist + 0.15) return null;

    return { pickup, dist: horizDist };
  }

  private dropLastCarrying(): void {
    if (this.finished || this.carrying.length === 0) return;
    const dropped = this.carrying.pop()!;
    dropped.collected = false;
    dropped.mesh.visible = true;
    const forward = new THREE.Vector3(-Math.sin(this.yaw), 0, -Math.cos(this.yaw));
    dropped.mesh.position.set(
      Math.max(-7.5, Math.min(7.5, this.pos.x + forward.x * 1.1)),
      dropped.kind === 'crew' ? 0.94 : 0.5,
      Math.max(-12.5, Math.min(4.8, this.pos.z + forward.z * 1.1))
    );
    dropped.baseY = dropped.mesh.position.y;
    audioEngine.playClick();
    this.onToast(`放下【${dropped.label}】`);
  }

  private tryGrabOrDeposit(clickNdc?: { x: number; y: number }): void {
    if (this.finished) return;
    if (this.scoutLeft > 0) {
      this.onToast('侦查倒计时：先看清物资和同伴位置，警报响起即可开抢！');
      return;
    }

    // Near or inside stern lifeboat bay while carrying -> toss straight into boat!
    if (this.pos.z >= 4.7 && this.carrying.length > 0) {
      this.depositCarrying();
      return;
    }

    const hit =
      this.findAimedPickup(0, 0, this.grabReach) ??
      (clickNdc ? this.findAimedPickup(clickNdc.x, clickNdc.y, this.grabReach) : null);
    if (!hit) {
      // Check if player tried to click an item that is visible but still too far away!
      const farHit =
        this.findAimedPickup(0, 0, this.previewReach) ??
        (clickNdc ? this.findAimedPickup(clickNdc.x, clickNdc.y, this.previewReach) : null);
      if (farHit) {
        this.onToast(`【${farHit.pickup.label}】离太远了，走近一点再拿！`);
      } else if (this.pos.z >= 5.5) {
        this.onToast('双手已空！快冲回船舱继续拿，或按 [R] 直接起航！');
      }
      return;
    }

    const aimed = hit.pickup;
    if (aimed.kind === 'crew' && this.hasAnyCrewCarriedOrDeposited()) {
      this.onToast('救生艇只能带一位同伴！可继续去抢其他物资！');
      return;
    }

    const used = this.getUsedSlots();
    if (used + aimed.slots > this.maxSlots) {
      this.onToast('双手已满！转身跑回船尾绿灯救生艇自动放下，再回来拿！');
      return;
    }

    aimed.collected = true;
    aimed.mesh.visible = false;
    this.carrying.push(aimed);
    this.handPulse = 1.0;
    audioEngine.playPickup();

    const newUsed = this.getUsedSlots();
    if (newUsed >= this.maxSlots) {
      this.onToast(`抓起【${aimed.label}】！双手已满，快退回船尾绿灯救生艇放下再继续拿！`);
    } else {
      this.onToast(`抓起【${aimed.label}】（还可再拿 ${this.maxSlots - newUsed} 格）`);
    }
  }

  private depositCarrying(): void {
    if (this.carrying.length === 0) return;
    const names: string[] = [];
    for (const p of this.carrying) {
      this.addVisualLootToLifeboat(p);
      if (p.kind === 'item' && p.itemId) {
        this.depositedItems.push(p.itemId);
        names.push(p.label);
      } else if (p.kind === 'crew' && p.crewId && this.depositedCrew.length === 0) {
        this.depositedCrew.push(p.crewId);
        names.push(CREW_DATA[p.crewId].name);
      } else if (p.kind === 'cat') {
        this.depositedCat = true;
        names.push('雾爪');
      }
    }
    this.carrying = [];
    this.tripsCompleted += 1;
    this.handPulse = 1.0;
    audioEngine.playDeposit();
    this.onToast(`第 ${this.tripsCompleted} 趟装船：${names.join('、')}！双手已空，快回去继续搬！`);
  }

  private handleKeyDown(e: KeyboardEvent): void {
    this.keys.add(e.code);
    if (e.code === 'KeyE' || e.code === 'Space') {
      e.preventDefault();
      this.tryGrabOrDeposit();
    } else if (e.code === 'KeyG') {
      this.dropLastCarrying();
    } else if (e.code === 'KeyX') {
      this.spin180();
    } else if (e.code === 'KeyR') {
      this.forceEscapeNow();
    }
  }

  private handleTouchStart(e: TouchEvent): void {
    e.preventDefault();
    if (this.lookTouchId !== null) return;
    const t = e.changedTouches[0];
    if (!t) return;
    this.lookTouchId = t.identifier;
    this.lookTouchStart = { x: t.clientX, y: t.clientY };
    this.lookTouchLast = { x: t.clientX, y: t.clientY };
    this.lookTouchMoved = false;
  }

  private handleTouchMove(e: TouchEvent): void {
    if (this.lookTouchId === null) return;
    for (let i = 0; i < e.changedTouches.length; i++) {
      const t = e.changedTouches[i];
      if (t.identifier === this.lookTouchId) {
        e.preventDefault();
        const dx = t.clientX - this.lookTouchLast.x;
        const dy = t.clientY - this.lookTouchLast.y;
        this.lookTouchLast = { x: t.clientX, y: t.clientY };
        if (Math.hypot(t.clientX - this.lookTouchStart.x, t.clientY - this.lookTouchStart.y) > 10) {
          this.lookTouchMoved = true;
        }
        this.yaw -= dx * 0.0062;
        this.pitch = Math.max(-0.65, Math.min(0.65, this.pitch - dy * 0.005));
        break;
      }
    }
  }

  private handleTouchEnd(e: TouchEvent): void {
    if (this.lookTouchId === null) return;
    for (let i = 0; i < e.changedTouches.length; i++) {
      const t = e.changedTouches[i];
      if (t.identifier === this.lookTouchId) {
        this.lookTouchId = null;
        // Quick tap on 3D item grabs it directly!
        if (!this.lookTouchMoved) {
          const rect = this.canvas.getBoundingClientRect();
          const ndcX = ((t.clientX - rect.left) / Math.max(1, rect.width)) * 2 - 1;
          const ndcY = -((t.clientY - rect.top) / Math.max(1, rect.height)) * 2 + 1;
          this.tryGrabOrDeposit({ x: ndcX, y: ndcY });
        }
        break;
      }
    }
  }

  private handleMouseDown(e: MouseEvent): void {
    if (e.button === 0) {
      this.dragging = true;
      this.lastMouseX = e.clientX;
      this.lastMouseY = e.clientY;
      if (!this.pointerLocked) {
        const rect = this.canvas.getBoundingClientRect();
        const ndcX = ((e.clientX - rect.left) / Math.max(1, rect.width)) * 2 - 1;
        const ndcY = -((e.clientY - rect.top) / Math.max(1, rect.height)) * 2 + 1;
        this.tryGrabOrDeposit({ x: ndcX, y: ndcY });
      } else {
        this.tryGrabOrDeposit();
      }
    }
  }

  private handleMouseMove(e: MouseEvent): void {
    if (this.pointerLocked) {
      this.yaw -= e.movementX * 0.0024;
      this.pitch = Math.max(-0.65, Math.min(0.65, this.pitch - e.movementY * 0.0022));
    } else if (this.dragging) {
      const dx = e.clientX - this.lastMouseX;
      const dy = e.clientY - this.lastMouseY;
      this.lastMouseX = e.clientX;
      this.lastMouseY = e.clientY;
      this.yaw -= dx * 0.0048;
      this.pitch = Math.max(-0.65, Math.min(0.65, this.pitch - dy * 0.0042));
    }
  }

  private isColliding(x: number, z: number): boolean {
    if (x < -8.0 || x > 8.0 || z < -13.1 || z > 9.4) return true;
    if (z > 5.6 && (x < -3.0 || x > 3.0)) return true;
    for (const w of this.walls) {
      if (x >= w.minX && x <= w.maxX && z >= w.minZ && z <= w.maxZ) {
        return true;
      }
    }
    return false;
  }

  private getCurrentRoomName(): string {
    if (this.pos.z >= 5.5) return '船尾绿灯救生艇（装船区）';
    if (this.pos.z <= -6.0 && Math.abs(this.pos.x) <= 3.2) return '驾驶台';
    if (this.pos.x < -3.2 && this.pos.z > -5.2) return '西侧医务舱';
    if (this.pos.x < -3.2 && this.pos.z <= -5.2) return '水手铺位';
    if (this.pos.x > 3.2 && this.pos.z > -5.2) return '东侧补给舱';
    if (this.pos.x > 3.2 && this.pos.z <= -5.2) return '货舱';
    return '主木舱走廊';
  }

  private finishScavenge(inBoatAtZero: boolean): void {
    if (this.finished) return;
    this.finished = true;
    audioEngine.startKlaxon(false);
    if (document.pointerLockElement === this.canvas) {
      document.exitPointerLock?.();
    }

    let droppedLabels: string[] = [];
    if (inBoatAtZero) {
      this.depositCarrying();
    } else if (this.carrying.length > 0) {
      // Final un-deposited trip slips into the black tide, while everything already loaded stays safe!
      droppedLabels = this.carrying.map((c) => c.label);
      this.carrying = [];
    }

    this.onComplete({
      escaped: true,
      inBoatAtZero,
      droppedLabels,
      items: [...this.depositedItems],
      crew: [...this.depositedCrew],
      hasCat: this.depositedCat
    });
  }

  public update(dt: number): ScavengeHudSnapshot {
    this.elapsed += dt;
    this.handPulse = Math.max(0, this.handPulse - dt * 4.5);

    // Smooth 180-degree quick turn interpolation
    if (Math.abs(this.targetTurnDelta) > 0.001) {
      const step = Math.min(Math.abs(this.targetTurnDelta), dt * 11.5) * Math.sign(this.targetTurnDelta);
      this.yaw += step;
      this.targetTurnDelta -= step;
    }

    if (!this.finished) {
      if (this.scoutLeft > 0) {
        this.scoutLeft = Math.max(0, this.scoutLeft - dt);
        const sSec = Math.ceil(this.scoutLeft);
        if (sSec !== this.lastTickSec && sSec > 0) {
          this.lastTickSec = sSec;
          audioEngine.playWatchTick(false);
        }
        if (this.scoutLeft === 0 && !this.alarmStarted) {
          this.alarmStarted = true;
          this.lastTickSec = -1;
          audioEngine.startKlaxon(true);
          this.onToast('60 秒倒计时开始！');
        }
      } else {
        this.scavengeLeft = Math.max(0, this.scavengeLeft - dt);
        const cSec = Math.ceil(this.scavengeLeft);
        if (cSec !== this.lastTickSec && cSec > 0) {
          this.lastTickSec = cSec;
          audioEngine.playWatchTick(cSec <= 10);
        }
        if (this.scavengeLeft <= 0) {
          const inBoatAtZero = this.pos.z >= 5.5;
          this.finishScavenge(inBoatAtZero);
        }
      }

      if (this.keys.has('KeyQ') || this.keys.has('ArrowLeft')) this.yaw += 2.3 * dt;
      if (this.keys.has('KeyF') || this.keys.has('ArrowRight')) this.yaw -= 2.3 * dt;

      if (this.scoutLeft > 0) {
        // Pre-countdown observation: stand in place and look around only!
        this.isMoving = false;
      } else {
        const forward = new THREE.Vector3(-Math.sin(this.yaw), 0, -Math.cos(this.yaw));
        const right = new THREE.Vector3(Math.cos(this.yaw), 0, -Math.sin(this.yaw));
        const move = new THREE.Vector3();

        if (this.keys.has('KeyW') || this.keys.has('ArrowUp')) move.add(forward);
        if (this.keys.has('KeyS') || this.keys.has('ArrowDown')) move.sub(forward);
        if (this.keys.has('KeyD')) move.add(right);
        if (this.keys.has('KeyA')) move.sub(right);

        // Blend mobile virtual joystick vector!
        if (Math.abs(this.joyVec.x) > 0.08 || Math.abs(this.joyVec.y) > 0.08) {
          move.addScaledVector(right, this.joyVec.x);
          move.addScaledVector(forward, this.joyVec.y);
        }

        this.isMoving = move.lengthSq() > 0.01;
        if (this.isMoving) {
          const mag = Math.min(1, move.length());
          move.normalize();
          const usedSlots = this.getUsedSlots();
          const speed = (6.2 - usedSlots * 0.28) * mag;
          const nx = this.pos.x + move.x * speed * dt;
          const nz = this.pos.z + move.z * speed * dt;
          if (!this.isColliding(nx, this.pos.z)) this.pos.x = nx;
          if (!this.isColliding(this.pos.x, nz)) this.pos.z = nz;
          this.walkPhase += dt * (10.5 * mag);
          const stepIdx = Math.floor(this.walkPhase / Math.PI);
          if (stepIdx !== this.lastStepIdx) {
            this.lastStepIdx = stepIdx;
            audioEngine.playFootstep();
          }
        }
      }

      // Instant auto-deposit the moment you cross into the green stern lifeboat bay!
      if (!this.finished && this.pos.z >= 5.5 && this.carrying.length > 0) {
        this.depositCarrying();
      }
    }

    // Sinking hull roll & rising seawater
    const progress = 1 - this.scavengeLeft / 60;
    const tiltZ = Math.sin(this.elapsed * 0.9) * (0.016 + progress * 0.048) + progress * 0.045;
    this.shipGroup.rotation.z = tiltZ;
    this.waterMesh.position.y = -0.35 + progress * 0.72 + Math.sin(this.elapsed * 2.2) * 0.02;
    (this.waterMesh.material as THREE.MeshLambertMaterial).map!.offset.y += dt * 0.14;

    this.leakDrops.forEach((d, idx) => {
      const t = (this.elapsed * 2.2 + idx * 0.17) % 1;
      d.position.set(-1.72 + t * 0.34, 0.56 - t * t * 0.56, 1.45);
    });

    const strobeVal = this.scoutLeft <= 0 ? (Math.sin(this.elapsed * 7.5) > 0.3 ? 1.9 : 0.15) : 0;
    this.strobeLights.forEach((l) => {
      l.intensity = strobeVal;
    });

    // Billboard pickups & boat loot pile cleanly toward player
    for (const p of this.pickups) {
      if (p.collected) continue;
      const dx = this.pos.x - p.mesh.position.x;
      const dz = this.pos.z - p.mesh.position.z;
      p.mesh.rotation.y = Math.atan2(dx, dz);
      p.mesh.position.y = p.baseY + Math.sin(this.elapsed * 2.5 + p.mesh.position.x + p.mesh.position.z) * 0.02;
    }
    for (const child of this.boatPileGroup.children) {
      child.rotation.y = Math.atan2(this.pos.x - child.position.x, this.pos.z - child.position.z);
    }

    const bobY = this.isMoving ? Math.sin(this.walkPhase) * 0.04 : Math.sin(this.elapsed * 1.4) * 0.008;
    this.camera.position.set(this.pos.x, this.pos.y + bobY, this.pos.z);
    this.camera.rotation.order = 'YXZ';
    this.camera.rotation.y = this.yaw;
    this.camera.rotation.x = this.pitch;
    this.camera.rotation.z = tiltZ * 0.4;
    this.headlamp.position.copy(this.camera.position);

    const closeHit = this.findAimedPickup(0, 0, this.grabReach);
    const farHit = closeHit ? null : this.findAimedPickup(0, 0, this.previewReach);
    const usedSlots = this.getUsedSlots();
    let aimTarget: ScavengeHudSnapshot['aimTarget'] = null;
    if (closeHit) {
      const aimed = closeHit.pickup;
      let canGrab = usedSlots + aimed.slots <= this.maxSlots;
      let reason: string | undefined;
      if (this.scoutLeft > 0) {
        canGrab = false;
        reason = '侦查中';
      } else if (aimed.kind === 'crew' && this.hasAnyCrewCarriedOrDeposited()) {
        canGrab = false;
        reason = '限带1位同伴';
      } else if (!canGrab) {
        reason = '双手已满，先放回救生艇';
      }
      aimTarget = {
        label: aimed.label,
        sprite: aimed.sprite,
        slots: aimed.slots,
        canGrab,
        reason
      };
    } else if (farHit) {
      aimTarget = {
        label: farHit.pickup.label,
        sprite: farHit.pickup.sprite,
        slots: farHit.pickup.slots,
        canGrab: false,
        reason: '走近一点'
      };
    }

    return {
      isScoutPhase: this.scoutLeft > 0,
      timeRemaining: this.scoutLeft > 0 ? this.scoutLeft : this.scavengeLeft,
      maxSlots: this.maxSlots,
      usedSlots,
      carrying: this.carrying.map((c) => ({
        label: c.label,
        sprite: c.sprite,
        slots: c.slots,
        kind: c.kind
      })),
      inEscapeZone: this.pos.z >= 5.5,
      aimTarget,
      depositedItemsCount: this.depositedItems.length,
      depositedCrew: [...this.depositedCrew],
      depositedCat: this.depositedCat,
      tripsCompleted: this.tripsCompleted,
      currentRoom: this.getCurrentRoomName(),
      pointerLocked: this.pointerLocked,
      isMoving: this.isMoving,
      handPulse: this.handPulse,
      walkPhase: this.walkPhase
    };
  }
}
