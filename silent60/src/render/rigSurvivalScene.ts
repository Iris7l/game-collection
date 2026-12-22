import * as THREE from 'three';
import { CREW_DATA } from '../data/crew';
import { getCompanionId } from '../engine/eventEngine';
import { applyPsxVertexSnap } from './psxPostProcess';
import { getPsxTextures, getSpriteTexture, loadPsxGlb } from './psxTextures';
import type { CrewId, EndingId, GameState, ItemId, NightEntityVisual } from '../types';

// ============================================================================
// Phase 2: Point-and-Click PS1 Wooden Lifeboat Survival Scene
// - Curved low-poly lifeboat.glb rocking on foggy dark PS1 waves
// - 1 Seated PS1 Companion across the bow bench + Calico ship cat Fogpaw
// - Dynamic 3D Boat Inventory Props (60 Seconds!-style)
// - Dynamic 3D Weather Particles (angled PS1 rain streaks & blood-tide spores)
// - Dynamic Night Horror Entities + Live 3D Ending Cinematic Choreography
// ============================================================================

export type BoatInteractKind =
  | 'crew'
  | 'cat'
  | 'rod'
  | 'supply'
  | 'gear'
  | 'drifting_crate';

export interface BoatHoverInfo {
  kind: BoatInteractKind;
  label: string;
  screenX: number;
  screenY: number;
  crewId?: CrewId;
}

interface DynamicToolProp {
  itemIds: ItemId[];
  mesh: THREE.Mesh;
  baseRotZ: number;
  baseY: number;
  pulse?: boolean;
}

export class RigSurvivalScene {
  public readonly scene: THREE.Scene;
  public readonly camera: THREE.PerspectiveCamera;

  private readonly boatGroup: THREE.Group;
  private readonly cargoGroup: THREE.Group;
  private readonly oceanMesh: THREE.Mesh;
  private readonly oceanBasePos: Float32Array;
  private readonly skyFog: THREE.FogExp2;
  private readonly ambientLight: THREE.AmbientLight;
  private readonly dirLight: THREE.DirectionalLight;
  private readonly lanternLight: THREE.PointLight;
  private readonly flashlight: THREE.SpotLight;
  private readonly flashlightTarget: THREE.Object3D;

  // Interactive 3D clickable meshes
  private readonly interactables: THREE.Object3D[] = [];
  private companionMesh: THREE.Mesh | null = null;
  private companionCurrentId: CrewId | null = null;
  private catMesh: THREE.Mesh;
  private rodGroup: THREE.Group;
  private supplyCrateGroup: THREE.Group;
  private gearGroup: THREE.Group;
  private driftingCrateGroup: THREE.Group;
  private seagullMeshes: THREE.Mesh[] = [];
  private lanternFlame: THREE.Mesh;

  // Dynamic 3D Physical Inventory Pools (visibly sync with state.inventory!)
  private canMeshes: THREE.Mesh[] = [];
  private waterMeshes: THREE.Mesh[] = [];
  private fishMeshes: THREE.Mesh[] = [];
  private medMeshes: THREE.Mesh[] = [];
  private bottleMeshes: THREE.Mesh[] = [];
  private scrapMeshes: THREE.Mesh[] = [];
  private toolProps: DynamicToolProp[] = [];
  private lastInventorySig = '';

  // Dynamic 3D Weather Particles (PS1 rain streaks + blood-tide spores)
  private rainLines: THREE.LineSegments;
  private rainSeeds: Float32Array;
  private bloodSpores: THREE.Points;
  private sporeSeeds: Float32Array;

  // Night monster / anomaly entity container
  private entityGroup: THREE.Group;
  private currentEntityVisual: NightEntityVisual = 'none';
  private entityAccentLight: THREE.PointLight;

  // Live 3D Ending Cinematic State
  private activeEndingId: EndingId | null = null;
  private endingElapsed = 0;

  // Mouse raycast & parallax
  private canvas: HTMLCanvasElement;
  private raycaster = new THREE.Raycaster();
  private mouseNdc = new THREE.Vector2(0, 0);
  private mouseClient = { x: 0, y: 0 };
  private hovered: BoatHoverInfo | null = null;
  private onInteract: ((info: BoatHoverInfo) => void) | null = null;

  private elapsed = 0;
  private boundMouseMove: (e: MouseEvent) => void;
  private boundClick: (e: MouseEvent) => void;
  private boundTouchAim: (e: TouchEvent) => void;

  constructor(canvas: HTMLCanvasElement, onInteract?: (info: BoatHoverInfo) => void) {
    this.canvas = canvas;
    this.onInteract = onInteract ?? null;

    this.scene = new THREE.Scene();
    this.scene.background = new THREE.Color(0x1b2b34);
    this.skyFog = new THREE.FogExp2(0x1b2b34, 0.045);
    this.scene.fog = this.skyFog;

    // Seated inside stern looking forward toward bow bench & misty sea (widen FOV for mobile portrait!)
    const aspect = window.innerWidth / Math.max(1, window.innerHeight);
    this.camera = new THREE.PerspectiveCamera(aspect < 1 ? 78 : 62, aspect, 0.1, 80);
    this.camera.position.set(0, 1.56, 2.02);
    this.camera.lookAt(0, 1.02, -3.0);

    // Readable PS1 lighting (decay=1 on point/spot lights for authentic illumination!)
    this.ambientLight = new THREE.AmbientLight(0x88a4b0, 1.15);
    this.scene.add(this.ambientLight);

    this.dirLight = new THREE.DirectionalLight(0xcde2eb, 1.15);
    this.dirLight.position.set(5, 11, 7);
    this.scene.add(this.dirLight);

    this.boatGroup = new THREE.Group();
    this.scene.add(this.boatGroup);

    this.cargoGroup = new THREE.Group();
    this.boatGroup.add(this.cargoGroup);

    // Warm boat bow lantern
    this.lanternLight = new THREE.PointLight(0xffb45c, 2.2, 9.5, 1.0);
    this.lanternLight.position.set(0.0, 1.45, -2.25);
    this.boatGroup.add(this.lanternLight);

    // Mouse-swept night flashlight cone
    this.flashlight = new THREE.SpotLight(0xfff4d6, 0.0, 26, Math.PI / 5.2, 0.45, 1.0);
    this.flashlight.position.set(0.18, 1.48, 1.85);
    this.flashlightTarget = new THREE.Object3D();
    this.flashlightTarget.position.set(0, 0.9, -6.5);
    this.scene.add(this.flashlightTarget);
    this.flashlight.target = this.flashlightTarget;
    this.scene.add(this.flashlight);

    // Dynamic accent light for horror entities (anglerfish green / blood moon red / trader gold)
    this.entityAccentLight = new THREE.PointLight(0x66ffaa, 0.0, 16, 1.0);
    this.entityAccentLight.position.set(0, 2.0, -4.5);
    this.scene.add(this.entityAccentLight);

    // Build rolling dark PS1 ocean
    const { mesh, basePos } = this.buildOcean();
    this.oceanMesh = mesh;
    this.oceanBasePos = basePos;
    this.scene.add(this.oceanMesh);

    // Load sculpted curved wooden lifeboat.glb
    const tex = getPsxTextures();
    const boatMat = applyPsxVertexSnap(
      new THREE.MeshLambertMaterial({ map: tex.wetWood, color: 0xc2a888, side: THREE.DoubleSide })
    );
    loadPsxGlb('./models/lifeboat.glb', boatMat)
      .then((grp) => {
        grp.position.set(0, 0, 0);
        this.boatGroup.add(grp);
      })
      .catch(() => {
        const fb = new THREE.Mesh(new THREE.BoxGeometry(2.6, 0.2, 4.8), boatMat);
        this.boatGroup.add(fb);
      });

    // Bow lantern pole + warm flame mesh
    const poleMat = applyPsxVertexSnap(new THREE.MeshLambertMaterial({ map: tex.rustHull }));
    const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.045, 1.15, 5), poleMat);
    pole.position.set(0.0, 1.12, -2.55);
    this.boatGroup.add(pole);
    this.lanternFlame = new THREE.Mesh(
      new THREE.OctahedronGeometry(0.11, 0),
      new THREE.MeshBasicMaterial({ color: 0xffc66b })
    );
    this.lanternFlame.position.set(0.0, 1.54, -2.42);
    this.boatGroup.add(this.lanternFlame);

    // Interactive hotspot 1: Fogpaw Ship Cat on Left Gunwale
    this.catMesh = this.makeSpriteBillboard('./assets/crew_cat.png', 0.56, 0.68);
    this.catMesh.position.set(-0.98, 1.06, -0.82);
    this.catMesh.visible = false;
    this.tagInteractable(this.catMesh, 'cat', '雾爪');
    this.boatGroup.add(this.catMesh);

    // Interactive hotspot 2: Sculpted Fishing Rod on Right Gunwale
    this.rodGroup = this.buildFishingRod();
    this.boatGroup.add(this.rodGroup);

    // Interactive hotspot 3: Wooden Supply Crate inside Boat Left Mid
    this.supplyCrateGroup = this.buildSupplyCrate();
    this.boatGroup.add(this.supplyCrateGroup);

    // Interactive hotspot 4: Boat Gear & Shortwave Bench on Right Mid
    this.gearGroup = this.buildBoatGear();
    this.boatGroup.add(this.gearGroup);

    // Build dynamic physical inventory props that mirror actual boat stock
    this.buildDynamicCargoProps();

    // Interactive hotspot 5: Bobbing Drifting Crate on the Water outside Bow-Left
    this.driftingCrateGroup = this.buildDriftingCrate();
    this.scene.add(this.driftingCrateGroup);

    // Black-eyed Seagulls perched near bow tip
    this.buildSeagulls();

    // 3D Weather Particle Systems (Rain Streaks + Blood-Tide Spores)
    const rain = this.buildRainParticles();
    this.rainLines = rain.lines;
    this.rainSeeds = rain.seeds;
    this.scene.add(this.rainLines);

    const spores = this.buildBloodSpores();
    this.bloodSpores = spores.points;
    this.sporeSeeds = spores.seeds;
    this.scene.add(this.bloodSpores);

    // Container for Night Horror Monsters / Ships / Moons
    this.entityGroup = new THREE.Group();
    this.scene.add(this.entityGroup);

    // Mouse & Touch listeners for hover highlight, night flashlight sweep, and direct 3D tap/click
    const updatePointerCoords = (clientX: number, clientY: number) => {
      const rect = this.canvas.getBoundingClientRect();
      this.mouseClient.x = clientX;
      this.mouseClient.y = clientY;
      this.mouseNdc.x = ((clientX - rect.left) / Math.max(1, rect.width)) * 2 - 1;
      this.mouseNdc.y = -((clientY - rect.top) / Math.max(1, rect.height)) * 2 + 1;
    };

    this.boundMouseMove = (e) => updatePointerCoords(e.clientX, e.clientY);
    this.boundClick = (e) => {
      if (e.button !== 0) return;
      updatePointerCoords(e.clientX, e.clientY);
      const hit = this.pickInteractable();
      if (hit && this.onInteract) {
        this.onInteract(hit);
      }
    };
    this.boundTouchAim = (e) => {
      const t = e.touches[0] ?? e.changedTouches[0];
      if (!t) return;
      updatePointerCoords(t.clientX, t.clientY);
    };

    window.addEventListener('mousemove', this.boundMouseMove);
    this.canvas.addEventListener('click', this.boundClick);
    this.canvas.addEventListener('touchstart', this.boundTouchAim, { passive: true });
    this.canvas.addEventListener('touchmove', this.boundTouchAim, { passive: true });
  }

  public onViewportResize(w: number, h: number): void {
    const aspect = w / Math.max(1, h);
    this.camera.aspect = aspect;
    this.camera.fov = aspect < 1 ? 78 : 62;
    this.camera.updateProjectionMatrix();
  }

  public dispose(): void {
    window.removeEventListener('mousemove', this.boundMouseMove);
    this.canvas.removeEventListener('click', this.boundClick);
    this.canvas.removeEventListener('touchstart', this.boundTouchAim);
    this.canvas.removeEventListener('touchmove', this.boundTouchAim);
  }

  public getHoverInfo(): BoatHoverInfo | null {
    return this.hovered;
  }

  private tagInteractable(obj: THREE.Object3D, kind: BoatInteractKind, label: string, crewId?: CrewId): void {
    obj.userData.interact = { kind, label, crewId };
    obj.traverse((child) => {
      child.userData.interact = { kind, label, crewId };
    });
    if (!this.interactables.includes(obj)) {
      this.interactables.push(obj);
    }
  }

  private makeSpriteBillboard(url: string, width: number, height: number, unlit = false): THREE.Mesh {
    const map = getSpriteTexture(url);
    const mat = unlit
      ? new THREE.MeshBasicMaterial({ map, transparent: true, alphaTest: 0.45, side: THREE.DoubleSide })
      : new THREE.MeshLambertMaterial({ map, transparent: true, alphaTest: 0.45, side: THREE.DoubleSide });
    return new THREE.Mesh(new THREE.PlaneGeometry(width, height), mat);
  }

  private buildOcean(): { mesh: THREE.Mesh; basePos: Float32Array } {
    const tex = getPsxTextures();
    const geo = new THREE.PlaneGeometry(110, 110, 26, 26);
    geo.rotateX(-Math.PI / 2);
    const basePos = new Float32Array(geo.attributes.position.array);
    const mat = new THREE.MeshLambertMaterial({
      map: tex.darkOcean,
      color: 0x3b6878
    });
    const mesh = new THREE.Mesh(geo, mat);
    mesh.position.y = -0.08;
    return { mesh, basePos };
  }

  private buildFishingRod(): THREE.Group {
    const grp = new THREE.Group();
    grp.position.set(1.06, 0.72, 0.15);

    const woodMat = applyPsxVertexSnap(new THREE.MeshLambertMaterial({ color: 0x7c5a38 }));
    const reelMat = applyPsxVertexSnap(new THREE.MeshLambertMaterial({ color: 0xb89650 }));
    const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.042, 2.35, 5), woodMat);
    pole.position.set(0.42, 0.58, -0.45);
    pole.rotation.z = -0.62;
    pole.rotation.x = -0.35;
    grp.add(pole);

    const reel = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.08, 0.09, 6), reelMat);
    reel.position.set(0.08, 0.2, -0.08);
    reel.rotation.z = Math.PI / 2;
    grp.add(reel);

    const lineMat = new THREE.MeshBasicMaterial({ color: 0xcfdad6 });
    const line = new THREE.Mesh(new THREE.CylinderGeometry(0.006, 0.006, 1.65, 4), lineMat);
    line.position.set(1.05, 0.25, -1.0);
    grp.add(line);

    const bobber = new THREE.Mesh(new THREE.SphereGeometry(0.08, 6, 5), new THREE.MeshBasicMaterial({ color: 0xd9483b }));
    bobber.position.set(1.05, -0.58, -1.0);
    grp.add(bobber);

    const hitbox = new THREE.Mesh(
      new THREE.BoxGeometry(1.1, 1.4, 1.3),
      new THREE.MeshBasicMaterial({ visible: false })
    );
    hitbox.position.set(0.35, 0.45, -0.4);
    grp.add(hitbox);

    this.tagInteractable(grp, 'rod', '鱼竿');
    return grp;
  }

  private buildSupplyCrate(): THREE.Group {
    const grp = new THREE.Group();
    grp.position.set(-0.76, 0.08, 0.28);

    const tex = getPsxTextures();
    const crateMat = applyPsxVertexSnap(new THREE.MeshLambertMaterial({ map: tex.crate }));
    loadPsxGlb('./models/crate.glb', crateMat)
      .then((m) => {
        m.scale.setScalar(0.76);
        m.rotation.y = 0.14;
        grp.add(m);
        this.tagInteractable(grp, 'supply', '补给箱');
      })
      .catch(() => {});

    // Generous click proxy so crate remains clickable even when empty
    const hitbox = new THREE.Mesh(
      new THREE.BoxGeometry(0.95, 1.15, 0.95),
      new THREE.MeshBasicMaterial({ visible: false })
    );
    hitbox.position.set(0, 0.55, 0);
    grp.add(hitbox);

    this.tagInteractable(grp, 'supply', '补给箱');
    return grp;
  }

  private buildBoatGear(): THREE.Group {
    const grp = new THREE.Group();
    grp.position.set(0.72, 0.48, -0.45);

    // Subtle wooden thwart tool tray so bench area stays readable & clickable even when tools are gone
    const trayMat = applyPsxVertexSnap(new THREE.MeshLambertMaterial({ color: 0x4b3b2c }));
    const tray = new THREE.Mesh(new THREE.BoxGeometry(0.68, 0.06, 0.58), trayMat);
    tray.position.set(-0.06, 0.02, 0.04);
    grp.add(tray);

    const hitbox = new THREE.Mesh(
      new THREE.BoxGeometry(0.92, 0.85, 0.85),
      new THREE.MeshBasicMaterial({ visible: false })
    );
    hitbox.position.set(-0.08, 0.28, 0.06);
    grp.add(hitbox);

    this.tagInteractable(grp, 'gear', '电台');
    return grp;
  }

  /**
   * 60 Seconds!-style Dynamic 3D Physical Boat Inventory:
   * Every sardine can, water bottle, caught fish, medkit, bottle, and tool
   * physically sits inside the rocking lifeboat and disappears one-by-one as consumed!
   */
  private buildDynamicCargoProps(): void {
    const addPool = (
      target: THREE.Mesh[],
      sprite: string,
      w: number,
      h: number,
      slots: Array<[number, number, number, number?]>,
      kind: BoatInteractKind,
      label: string
    ) => {
      for (const [x, y, z, rotZ = 0] of slots) {
        const mesh = this.makeSpriteBillboard(sprite, w, h);
        mesh.position.set(x, y, z);
        mesh.rotation.z = rotZ;
        mesh.visible = false;
        this.tagInteractable(mesh, kind, label);
        this.cargoGroup.add(mesh);
        target.push(mesh);
      }
    };

    // 1. Up to 6 Sardine Cans stacked cleanly in a pyramid atop/beside left supply crate
    addPool(
      this.canMeshes,
      './assets/item_canned_food.png',
      0.28,
      0.24,
      [
        [-0.9, 0.81, 0.34, -0.05],
        [-0.64, 0.81, 0.36, 0.04],
        [-0.77, 0.81, 0.14, 0.02],
        [-0.84, 1.01, 0.26, -0.04],
        [-0.66, 1.01, 0.25, 0.05],
        [-0.75, 1.19, 0.25, 0.0]
      ],
      'supply',
      '补给箱'
    );

    // 2. Up to 6 Fresh Water Glass Bottles lined along port rail & crate rim
    addPool(
      this.waterMeshes,
      './assets/item_fresh_water.png',
      0.2,
      0.34,
      [
        [-0.5, 0.86, 0.06, 0.03],
        [-0.38, 0.84, 0.26, -0.04],
        [-1.02, 0.85, 0.08, 0.05],
        [-1.04, 0.86, -0.22, -0.03],
        [-0.86, 0.82, -0.34, 0.02],
        [-0.44, 0.84, -0.18, -0.02]
      ],
      'supply',
      '补给箱'
    );

    // 3. Up to 4 Fish (raw + cooked) near starboard floorboard / rod
    addPool(
      this.fishMeshes,
      './assets/item_canned_food.png',
      0.26,
      0.2,
      [
        [0.54, 0.48, 0.42, 0.12],
        [0.74, 0.5, 0.26, -0.1],
        [0.36, 0.46, 0.28, 0.06],
        [0.62, 0.52, 0.1, -0.08]
      ],
      'supply',
      '补给箱'
    );

    // 4. Up to 3 Medical Supplies tucked beside supply crate
    addPool(
      this.medMeshes,
      './assets/item_medkit.png',
      0.32,
      0.28,
      [
        [-0.32, 0.58, 0.46, -0.05],
        [-0.24, 0.54, 0.12, 0.04],
        [-0.46, 0.54, 0.56, 0.08]
      ],
      'supply',
      '补给箱'
    );

    // 5. Up to 3 Message Bottles tucked along bow thwart
    addPool(
      this.bottleMeshes,
      './assets/item_bottle.png',
      0.22,
      0.3,
      [
        [0.36, 0.78, -1.04, 0.08],
        [0.5, 0.76, -1.18, -0.07],
        [0.2, 0.76, -1.16, 0.04]
      ],
      'gear',
      '电台'
    );

    // 6. Up to 3 Scrap / Duct Tape bundles near tool bench
    addPool(
      this.scrapMeshes,
      './assets/item_blackbox_tape.png',
      0.25,
      0.22,
      [
        [0.56, 0.58, -0.72, -0.08],
        [0.4, 0.56, -0.56, 0.06],
        [0.76, 0.56, -0.74, 0.1]
      ],
      'supply',
      '补给箱'
    );

    // 7. Distinct 3D Tools & Key Relics across the boat
    const addTool = (
      itemIds: ItemId[],
      sprite: string,
      w: number,
      h: number,
      x: number,
      y: number,
      z: number,
      kind: BoatInteractKind,
      label: string,
      rotZ = 0,
      unlit = false,
      pulse = false
    ) => {
      const mesh = this.makeSpriteBillboard(sprite, w, h, unlit);
      mesh.position.set(x, y, z);
      mesh.rotation.z = rotZ;
      mesh.visible = false;
      this.tagInteractable(mesh, kind, label);
      this.cargoGroup.add(mesh);
      this.toolProps.push({ itemIds, mesh, baseRotZ: rotZ, baseY: y, pulse });
    };

    addTool(['radio'], './assets/item_radio.png', 0.44, 0.5, 0.72, 0.74, -0.45, 'gear', '电台');
    addTool(['blackbox'], './assets/item_blackbox_tape.png', 0.36, 0.3, 0.46, 0.66, -0.22, 'gear', '电台');
    addTool(['compass'], './assets/item_compass.png', 0.28, 0.28, 0.24, 0.58, 0.38, 'gear', '电台');
    addTool(['flashlight'], './assets/item_flashlight.png', 0.32, 0.22, 0.0, 0.54, 0.56, 'gear', '电台', -0.1);
    addTool(['harpoon_gun'], './assets/item_harpoon_gun.png', 0.62, 0.34, 0.94, 0.94, -0.82, 'gear', '电台', 0.16);
    addTool(['anchor'], './assets/item_anchor.png', 0.42, 0.48, 0.56, 0.76, -1.62, 'gear', '电台', -0.08);
    addTool(['fishing_net'], './assets/item_net_tarp.png', 0.42, 0.42, 0.96, 0.88, -0.18, 'rod', '鱼竿', 0.08);
    addTool(['tarp'], './assets/item_net_tarp.png', 0.46, 0.38, -0.62, 0.78, -1.52, 'gear', '电台', -0.12);
    addTool(['flare_gun', 'flare_ammo'], './assets/item_flare_gun.png', 0.34, 0.26, 0.86, 0.66, 0.36, 'gear', '电台', 0.12);
    addTool(['scuba'], './assets/item_scuba.png', 0.38, 0.36, 0.88, 0.64, 0.04, 'rod', '鱼竿', -0.05);
    addTool(['sea_chart'], './assets/item_compass.png', 0.34, 0.26, -0.2, 0.62, -0.46, 'gear', '电台', 0.06);
    addTool(['sonar_core'], './assets/item_sonar_core.png', 0.46, 0.46, 0.0, 0.8, -1.94, 'gear', '电台', 0, true, true);
  }

  /** Force full visual resync on game restart so no stale props or monsters linger */
  public resetVisualState(): void {
    this.lastInventorySig = '';
    this.activeEndingId = null;
    this.endingElapsed = 0;
    this.camera.position.set(0, 1.56, 2.02);
    this.rebuildNightEntity('none');
  }

  private syncInventoryVisuals(state: GameState): void {
    const inv = state.inventory;
    const sig = [
      inv.canned_food.count,
      inv.fresh_water.count,
      inv.raw_fish.count,
      inv.cooked_fish.count,
      inv.medkit.count,
      inv.bandage.count,
      inv.sedative.count,
      inv.message_bottle.count,
      inv.scrap.count,
      inv.duct_tape.count,
      inv.radio.count, inv.radio.durability ?? 100,
      inv.blackbox.count,
      inv.compass.count, inv.compass.durability ?? 100,
      inv.flashlight.count, inv.flashlight.durability ?? 100,
      inv.harpoon_gun.count, inv.harpoon_gun.durability ?? 100,
      inv.anchor.count, inv.anchor.durability ?? 100,
      inv.fishing_net.count, inv.fishing_net.durability ?? 100,
      inv.tarp.count, inv.tarp.durability ?? 100,
      inv.flare_gun.count, inv.flare_ammo.count,
      inv.scuba.count, inv.scuba.durability ?? 100,
      inv.sea_chart.count,
      inv.sonar_core.count
    ].join(',');

    if (sig === this.lastInventorySig) return;
    this.lastInventorySig = sig;

    const cans = Math.ceil(inv.canned_food.count);
    this.canMeshes.forEach((m, i) => {
      m.visible = i < cans;
    });

    const waters = Math.ceil(inv.fresh_water.count);
    this.waterMeshes.forEach((m, i) => {
      m.visible = i < waters;
    });

    const cooked = inv.cooked_fish.count;
    const raw = inv.raw_fish.count;
    const totalFish = cooked + raw;
    this.fishMeshes.forEach((m, i) => {
      m.visible = i < totalFish;
      if (m.visible) {
        const mat = m.material as THREE.MeshLambertMaterial;
        mat.color.setHex(i < cooked ? 0xe0b272 : 0x9ac2cc);
      }
    });

    const meds = inv.medkit.count + inv.bandage.count + inv.sedative.count;
    this.medMeshes.forEach((m, i) => {
      m.visible = i < meds;
    });

    const bottles = inv.message_bottle.count;
    this.bottleMeshes.forEach((m, i) => {
      m.visible = i < bottles;
    });

    const scraps = inv.scrap.count + inv.duct_tape.count;
    this.scrapMeshes.forEach((m, i) => {
      m.visible = i < scraps;
    });

    for (const tp of this.toolProps) {
      const owned = tp.itemIds.some((id) => inv[id].count > 0);
      tp.mesh.visible = owned;
      if (owned) {
        const primary = inv[tp.itemIds[0]];
        const broken = primary.count > 0 && primary.durability !== undefined && primary.durability <= 0;
        tp.mesh.rotation.z = broken ? tp.baseRotZ + 0.36 : tp.baseRotZ;
        const mat = tp.mesh.material as THREE.MeshLambertMaterial;
        if ('color' in mat && !tp.pulse) {
          mat.color.setHex(broken ? 0x6e6864 : 0xffffff);
        }
      }
    }
  }

  private buildRainParticles(): { lines: THREE.LineSegments; seeds: Float32Array } {
    const count = 130;
    const positions = new Float32Array(count * 6);
    const seeds = new Float32Array(count * 4); // x, y, z, speed
    for (let i = 0; i < count; i++) {
      const x = (Math.random() - 0.5) * 14;
      const y = Math.random() * 8;
      const z = -10 + Math.random() * 13;
      const spd = 9 + Math.random() * 5;
      seeds[i * 4] = x;
      seeds[i * 4 + 1] = y;
      seeds[i * 4 + 2] = z;
      seeds[i * 4 + 3] = spd;

      const p = i * 6;
      positions[p] = x;
      positions[p + 1] = y;
      positions[p + 2] = z;
      positions[p + 3] = x - 0.12;
      positions[p + 4] = y - 0.52;
      positions[p + 5] = z;
    }
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    const mat = new THREE.LineBasicMaterial({
      color: 0xa6c4d0,
      transparent: true,
      opacity: 0.46
    });
    const lines = new THREE.LineSegments(geo, mat);
    lines.visible = false;
    return { lines, seeds };
  }

  private buildBloodSpores(): { points: THREE.Points; seeds: Float32Array } {
    const count = 56;
    const positions = new Float32Array(count * 3);
    const seeds = new Float32Array(count * 4);
    for (let i = 0; i < count; i++) {
      const x = (Math.random() - 0.5) * 12;
      const y = Math.random() * 4.5;
      const z = -9 + Math.random() * 11;
      const phase = Math.random() * Math.PI * 2;
      seeds[i * 4] = x;
      seeds[i * 4 + 1] = y;
      seeds[i * 4 + 2] = z;
      seeds[i * 4 + 3] = phase;
      positions[i * 3] = x;
      positions[i * 3 + 1] = y;
      positions[i * 3 + 2] = z;
    }
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    const mat = new THREE.PointsMaterial({
      color: 0xd94444,
      size: 0.08,
      transparent: true,
      opacity: 0.72
    });
    const points = new THREE.Points(geo, mat);
    points.visible = false;
    return { points, seeds };
  }

  private buildDriftingCrate(): THREE.Group {
    const grp = new THREE.Group();
    grp.position.set(-2.65, 0.02, -3.25);

    const tex = getPsxTextures();
    const crateMat = applyPsxVertexSnap(new THREE.MeshLambertMaterial({ map: tex.crate, color: 0xd9b88a }));
    loadPsxGlb('./models/crate.glb', crateMat)
      .then((m) => {
        m.scale.setScalar(0.92);
        grp.add(m);
        this.tagInteractable(grp, 'drifting_crate', '漂流箱');
      })
      .catch(() => {});

    const hitbox = new THREE.Mesh(
      new THREE.BoxGeometry(1.15, 1.15, 1.15),
      new THREE.MeshBasicMaterial({ visible: false })
    );
    hitbox.position.set(0, 0.45, 0);
    grp.add(hitbox);

    this.tagInteractable(grp, 'drifting_crate', '漂流箱');
    return grp;
  }

  private buildSeagulls(): void {
    const bodyMat = new THREE.MeshLambertMaterial({ color: 0xc8ccd0 });
    const positions: Array<[number, number, number]> = [
      [-0.45, 0.96, -2.2],
      [0.48, 0.96, -2.18],
      [0.0, 1.78, -2.55]
    ];
    positions.forEach(([x, y, z]) => {
      const gull = new THREE.Mesh(new THREE.ConeGeometry(0.11, 0.32, 5), bodyMat);
      gull.rotation.x = Math.PI / 2;
      gull.position.set(x, y, z);
      gull.visible = false;
      this.boatGroup.add(gull);
      this.seagullMeshes.push(gull);
    });
  }

  private syncCompanionVisual(state: GameState): void {
    const compId = getCompanionId(state);

    if (compId !== this.companionCurrentId) {
      if (this.companionMesh) {
        this.boatGroup.remove(this.companionMesh);
        const idx = this.interactables.indexOf(this.companionMesh);
        if (idx >= 0) this.interactables.splice(idx, 1);
        this.companionMesh = null;
      }
      this.companionCurrentId = compId;

      if (compId) {
        const def = CREW_DATA[compId];
        const w = compId === 'greg' ? 0.96 : 0.84;
        const h = 1.62;
        const mesh = this.makeSpriteBillboard(def.sprite, w, h);
        mesh.position.set(0.0, 1.12, -1.24);
        this.tagInteractable(mesh, 'crew', def.name, compId);
        this.boatGroup.add(mesh);
        this.companionMesh = mesh;
      }
    }

    if (this.companionMesh && compId) {
      const c = state.crew[compId];
      const mat = this.companionMesh.material as THREE.MeshLambertMaterial;
      if (c.infection >= 2 || c.hp < 40) {
        mat.color.setHex(0x9fb8a8);
      } else if (c.trust < -25) {
        mat.color.setHex(0xb89c9c);
      } else {
        mat.color.setHex(0xffffff);
      }
    }
  }

  private rebuildNightEntity(visual: NightEntityVisual): void {
    while (this.entityGroup.children.length > 0) {
      this.entityGroup.remove(this.entityGroup.children[0]);
    }
    this.currentEntityVisual = visual;
    this.entityAccentLight.intensity = 0;

    if (visual === 'none' || visual === 'storm' || visual === 'sick_crew') return;

    const tex = getPsxTextures();

    if (visual === 'anglerfish') {
      const sp = this.makeSpriteBillboard('./assets/monster_angler.png', 3.4, 3.6);
      sp.position.set(0.0, 1.45, -4.6);
      this.entityGroup.add(sp);
      this.entityAccentLight.color.setHex(0x88ffaa);
      this.entityAccentLight.position.set(-0.5, 2.3, -4.0);
      this.entityAccentLight.intensity = 3.2;
      return;
    }

    if (visual === 'smiling_moon') {
      const sp = this.makeSpriteBillboard('./assets/monster_moon.png', 6.4, 6.4, true);
      sp.position.set(0.0, 5.2, -16.5);
      this.entityGroup.add(sp);
      this.entityAccentLight.color.setHex(0xd8d6c0);
      this.entityAccentLight.position.set(0, 5.0, -10);
      this.entityAccentLight.intensity = 2.0;
      return;
    }

    if (visual === 'blood_moon') {
      const disc = new THREE.Mesh(
        new THREE.PlaneGeometry(7.2, 7.2),
        new THREE.MeshBasicMaterial({ map: tex.bloodMoon, transparent: true, fog: false })
      );
      disc.position.set(0, 5.4, -17.5);
      this.entityGroup.add(disc);

      const core = this.makeSpriteBillboard('./assets/item_sonar_core.png', 0.95, 0.95, true);
      core.position.set(0.6, 0.35, -3.8);
      this.entityGroup.add(core);

      this.entityAccentLight.color.setHex(0xd92b2b);
      this.entityAccentLight.position.set(0, 3.5, -6.5);
      this.entityAccentLight.intensity = 3.6;
      return;
    }

    if (visual === 'shadow_crew' || visual === 'sleep_killer' || visual === 'fog_figure') {
      const sp = this.makeSpriteBillboard('./assets/monster_shadow.png', 1.65, 2.55);
      sp.position.set(0.35, 1.35, -3.25);
      this.entityGroup.add(sp);
      this.entityAccentLight.color.setHex(0x8eb8c8);
      this.entityAccentLight.position.set(0.35, 2.1, -2.9);
      this.entityAccentLight.intensity = 1.6;
      return;
    }

    if (visual === 'kraken' || visual === 'the_one') {
      const sp = this.makeSpriteBillboard('./assets/monster_kraken.png', 5.4, 4.4);
      sp.position.set(0.0, 2.25, -6.4);
      this.entityGroup.add(sp);

      if (visual === 'the_one') {
        const eye = new THREE.Mesh(
          new THREE.PlaneGeometry(3.4, 2.1),
          new THREE.MeshBasicMaterial({ map: tex.abyssEye, transparent: true, fog: false })
        );
        eye.position.set(0, 3.4, -7.2);
        this.entityGroup.add(eye);
      }
      this.entityAccentLight.color.setHex(visual === 'the_one' ? 0x62f2b8 : 0x52b884);
      this.entityAccentLight.position.set(0, 2.8, -5.0);
      this.entityAccentLight.intensity = 3.4;
      return;
    }

    if (visual === 'night_trader') {
      const sp = this.makeSpriteBillboard('./assets/monster_trader.png', 3.1, 2.75);
      sp.position.set(-1.35, 1.25, -4.4);
      this.entityGroup.add(sp);
      this.entityAccentLight.color.setHex(0xffb84d);
      this.entityAccentLight.position.set(-1.2, 1.7, -3.8);
      this.entityAccentLight.intensity = 3.5;
      return;
    }

    if (visual === 'handyman') {
      const sp = this.makeSpriteBillboard('./assets/monster_hand.png', 2.4, 3.5);
      sp.position.set(-0.55, 1.55, -3.15);
      this.entityGroup.add(sp);
      this.entityAccentLight.color.setHex(0x9fb8b0);
      this.entityAccentLight.position.set(-0.5, 2.2, -2.6);
      this.entityAccentLight.intensity = 2.0;
      return;
    }

    if (visual === 'skeleton') {
      const sp = this.makeSpriteBillboard('./assets/monster_skeleton.png', 1.6, 2.2);
      sp.position.set(1.15, 0.95, -3.4);
      this.entityGroup.add(sp);
      this.entityAccentLight.color.setHex(0xa8c8be);
      this.entityAccentLight.position.set(1.1, 1.4, -3.0);
      this.entityAccentLight.intensity = 1.8;
      return;
    }

    if (visual === 'chest_mimic') {
      const crateMat = applyPsxVertexSnap(new THREE.MeshLambertMaterial({ map: tex.crate, color: 0xb8524a }));
      const mimic = new THREE.Mesh(new THREE.BoxGeometry(1.1, 0.95, 1.0), crateMat);
      mimic.position.set(0, 0.95, -2.35);
      this.entityGroup.add(mimic);
      this.entityAccentLight.color.setHex(0xd93838);
      this.entityAccentLight.position.set(0, 1.5, -2.2);
      this.entityAccentLight.intensity = 2.8;
      return;
    }

    if (visual === 'lighthouse') {
      const tower = new THREE.Mesh(
        new THREE.CylinderGeometry(0.45, 0.85, 6.2, 7),
        new THREE.MeshLambertMaterial({ color: 0xd8d2c5 })
      );
      tower.position.set(0, 2.8, -14.5);
      this.entityGroup.add(tower);
      const bulb = new THREE.Mesh(
        new THREE.SphereGeometry(0.55, 6, 6),
        new THREE.MeshBasicMaterial({ color: 0xffe89e, fog: false })
      );
      bulb.position.set(0, 6.0, -14.5);
      this.entityGroup.add(bulb);
      this.entityAccentLight.color.setHex(0xffe08a);
      this.entityAccentLight.position.set(0, 5.8, -12);
      this.entityAccentLight.intensity = 4.0;
      return;
    }

    // Ships: ghost_ship, rescue_ship, company_ship, coast_guard
    const hullMat = new THREE.MeshLambertMaterial({
      map: tex.rustHull,
      color: visual === 'coast_guard' ? 0xd8d8d8 : visual === 'company_ship' ? 0x262a2e : 0x3a524d
    });
    const hull = new THREE.Mesh(new THREE.BoxGeometry(9.6, 2.3, 3.2), hullMat);
    hull.position.set(0, 1.0, -11.5);
    this.entityGroup.add(hull);
    const bridge = new THREE.Mesh(new THREE.BoxGeometry(3.2, 2.4, 2.2), hullMat);
    bridge.position.set(1.2, 3.2, -11.5);
    this.entityGroup.add(bridge);

    if (visual !== 'ghost_ship') {
      const lampColor = visual === 'coast_guard' ? 0x54a8ff : visual === 'company_ship' ? 0xffffff : 0xffdb85;
      const beam = new THREE.Mesh(
        new THREE.SphereGeometry(0.45, 6, 6),
        new THREE.MeshBasicMaterial({ color: lampColor, fog: false })
      );
      beam.position.set(0.4, 3.8, -10.2);
      this.entityGroup.add(beam);
      this.entityAccentLight.color.setHex(lampColor);
      this.entityAccentLight.position.set(0.4, 3.8, -9.2);
      this.entityAccentLight.intensity = 4.2;
    }
  }

  private pickInteractable(): BoatHoverInfo | null {
    this.raycaster.setFromCamera(this.mouseNdc, this.camera);
    const active = this.interactables.filter((o) => o.visible);
    const hits = this.raycaster.intersectObjects(active, true);
    for (const h of hits) {
      const meta = h.object.userData.interact as { kind: BoatInteractKind; label: string; crewId?: CrewId } | undefined;
      if (meta) {
        return {
          kind: meta.kind,
          label: meta.label,
          crewId: meta.crewId,
          screenX: this.mouseClient.x,
          screenY: this.mouseClient.y
        };
      }
    }
    return null;
  }

  public update(dt: number, state: GameState): void {
    this.elapsed += dt;

    // 1. Sync boat inhabitants & dynamic 3D physical inventory props
    this.syncCompanionVisual(state);
    this.syncInventoryVisuals(state);
    this.catMesh.visible = state.hasCat;
    this.driftingCrateGroup.visible = state.phase === 'day' && state.driftingCrateAvailable;
    this.seagullMeshes.forEach((g, idx) => {
      g.visible = idx < state.seagulls;
    });

    // 2. Sync night monster / anomaly visual (or dedicated 3D Ending Cinematic visual!)
    if (state.phase === 'ending' && state.ending) {
      if (this.activeEndingId !== state.ending) {
        this.activeEndingId = state.ending;
        this.endingElapsed = 0;
        const endVisualMap: Partial<Record<EndingId, NightEntityVisual>> = {
          E02_BLACK_SEA_CORPSE: 'kraken',
          E03_WHITE_NOISE_MADNESS: 'smiling_moon',
          E04_MUTINY_EXILE: 'fog_figure',
          E05_SILENT_COAST_GUARD: 'coast_guard',
          E06_COMPANY_RECOVERY: 'company_ship',
          E07_BREAK_THE_FOG: 'lighthouse',
          E08_GHOST_SHIP_SHIFT: 'ghost_ship',
          E09_ABYSSAL_HYMN: 'blood_moon',
          E10_DAWN_BREAKER: 'lighthouse',
          E12_MERCHANT_STOWAWAY: 'rescue_ship',
          E13_LINLAN_WHISTLEBLOWER: 'coast_guard',
          E14_GREG_IRON_VOYAGE: 'lighthouse',
          E15_ISAAC_NEW_KEEPER: 'ghost_ship',
          E16_CARNIVAL_OF_HUNGER: 'blood_moon',
          E17_NIGHT_TRADER_APPRENTICE: 'night_trader',
          E18_DEBT_COLLECTED: 'kraken'
        };
        this.rebuildNightEntity(endVisualMap[state.ending] ?? 'none');
      }
      this.endingElapsed += dt;
    } else {
      if (this.activeEndingId !== null) {
        this.activeEndingId = null;
        this.endingElapsed = 0;
      }
      const activeVisual: NightEntityVisual =
        state.phase === 'night' && state.activeEvent
          ? state.activeEvent.event.visual
          : state.phase === 'day' && state.activeEvent
            ? state.activeEvent.event.visual
            : 'none';
      if (activeVisual !== this.currentEntityVisual) {
        this.rebuildNightEntity(activeVisual);
      }
    }

    const activeVisual = this.currentEntityVisual;
    const isEnding = state.phase === 'ending' && !!state.ending;
    const endT = Math.min(1, this.endingElapsed / 4.2);

    // 3. Atmosphere lighting by Ending / Day / Night + Weather
    const isNight = state.phase === 'night' || (isEnding && state.ending !== 'E10_DAWN_BREAKER' && state.ending !== 'E01_STARVED_ADRIFT' && state.ending !== 'E11_FEATHER_ASCENSION');
    const isBlood =
      activeVisual === 'blood_moon' ||
      (!isEnding && !isNight && state.weather === 'blood_tide') ||
      (isEnding && (state.ending === 'E09_ABYSSAL_HYMN' || state.ending === 'E16_CARNIVAL_OF_HUNGER'));
    const isStorm =
      activeVisual === 'storm' ||
      (!isEnding && state.weather === 'squall') ||
      (isEnding && (state.ending === 'E02_BLACK_SEA_CORPSE' || state.ending === 'E18_DEBT_COLLECTED' || state.ending === 'E14_GREG_IRON_VOYAGE'));
    const isRain = !isEnding && !isNight && state.weather === 'rain';
    const isDeadCalm = (!isEnding && !isNight && state.weather === 'dead_calm') || (isEnding && state.ending === 'E01_STARVED_ADRIFT');

    if (isEnding && state.ending === 'E10_DAWN_BREAKER') {
      // True Ending: Golden sunrise breaks through the black fog!
      const dawnColor = new THREE.Color(0x16222c).lerp(new THREE.Color(0xdca05c), endT);
      (this.scene.background as THREE.Color).lerp(dawnColor, dt * 2.5);
      this.skyFog.color.lerp(dawnColor, dt * 2.5);
      this.skyFog.density = 0.045 - endT * 0.032;
      this.ambientLight.intensity = 0.6 + endT * 1.45;
      this.dirLight.intensity = 0.5 + endT * 2.1;
      this.lanternLight.intensity = 1.4 * (1 - endT * 0.7);
      this.flashlight.intensity = 0;
    } else if (isNight) {
      const bgHex =
        isEnding && (state.ending === 'E08_GHOST_SHIP_SHIFT' || state.ending === 'E15_ISAAC_NEW_KEEPER' || state.ending === 'E17_NIGHT_TRADER_APPRENTICE')
          ? 0x091f1c
          : isBlood
            ? 0x28090b
            : 0x050a0e;
      (this.scene.background as THREE.Color).lerp(new THREE.Color(bgHex), dt * 3);
      this.skyFog.color.lerp(new THREE.Color(bgHex), dt * 3);
      this.skyFog.density = isStorm ? 0.068 : 0.052;
      this.ambientLight.intensity = isBlood ? 0.54 : 0.36;
      this.dirLight.intensity = isEnding && (state.ending === 'E05_SILENT_COAST_GUARD' || state.ending === 'E06_COMPANY_RECOVERY' || state.ending === 'E13_LINLAN_WHISTLEBLOWER') ? 0.8 + endT * 1.6 : 0.26;
      this.lanternLight.intensity = 1.9 + Math.sin(this.elapsed * 9.5) * 0.22;
      this.flashlight.intensity = isEnding ? 2.4 : 5.4;
      this.flashlightTarget.position.set(
        isEnding ? Math.sin(this.elapsed * 1.6) * 4.5 : this.mouseNdc.x * 4.5,
        1.15 + this.mouseNdc.y * 2.4,
        -5.8
      );
    } else {
      const bgHex =
        isEnding && state.ending === 'E01_STARVED_ADRIFT'
          ? 0x3a464d
          : isBlood
            ? 0x3a1c20
            : isStorm
              ? 0x1a2832
              : isRain
                ? 0x21323d
                : isDeadCalm
                  ? 0x3b4d54
                  : 0x2f4956;
      (this.scene.background as THREE.Color).lerp(new THREE.Color(bgHex), dt * 3);
      this.skyFog.color.lerp(new THREE.Color(bgHex), dt * 3);
      this.skyFog.density = isStorm ? 0.044 : isRain ? 0.036 : isDeadCalm ? 0.032 : 0.022;
      this.ambientLight.intensity = isBlood ? 1.12 : isStorm ? 0.85 : isRain ? 1.02 : 1.38;
      this.dirLight.intensity = isStorm ? 0.68 : isRain ? 0.88 : isDeadCalm ? 1.15 : 1.42;
      this.lanternLight.intensity = 1.25 + Math.sin(this.elapsed * 6.5) * 0.1;
      this.flashlight.intensity = 0.0;
    }

    // Lightning flashes during storms / squalls
    if (isStorm && Math.random() < 0.014) {
      this.dirLight.intensity = 4.2;
    }

    // 3b. Dynamic 3D Weather Particles (angled rain streaks & eerie blood spores)
    const showRain = isRain || isStorm;
    this.rainLines.visible = showRain;
    if (showRain) {
      const rainAttr = this.rainLines.geometry.attributes.position as THREE.BufferAttribute;
      const pos = rainAttr.array as Float32Array;
      const count = this.rainSeeds.length / 4;
      const speedMult = isStorm ? 1.55 : 1.0;
      const slant = isStorm ? -0.26 : -0.11;
      for (let i = 0; i < count; i++) {
        const s = i * 4;
        let y = this.rainSeeds[s + 1] - this.rainSeeds[s + 3] * speedMult * dt;
        let x = this.rainSeeds[s] + slant * 3.5 * dt;
        if (y < -0.2) {
          y = 6.8 + Math.random() * 1.6;
          x = (Math.random() - 0.5) * 14;
        }
        this.rainSeeds[s] = x;
        this.rainSeeds[s + 1] = y;
        const z = this.rainSeeds[s + 2];
        const p = i * 6;
        pos[p] = x;
        pos[p + 1] = y;
        pos[p + 2] = z;
        pos[p + 3] = x + slant;
        pos[p + 4] = y - (isStorm ? 0.68 : 0.46);
        pos[p + 5] = z;
      }
      rainAttr.needsUpdate = true;
    }

    this.bloodSpores.visible = isBlood;
    if (isBlood) {
      const spAttr = this.bloodSpores.geometry.attributes.position as THREE.BufferAttribute;
      const pos = spAttr.array as Float32Array;
      const count = this.sporeSeeds.length / 4;
      for (let i = 0; i < count; i++) {
        const s = i * 4;
        let y = this.sporeSeeds[s + 1] + dt * 0.48;
        if (y > 4.6) y = 0.05;
        this.sporeSeeds[s + 1] = y;
        const ph = this.sporeSeeds[s + 3];
        pos[i * 3] = this.sporeSeeds[s] + Math.sin(this.elapsed * 0.9 + ph) * 0.32;
        pos[i * 3 + 1] = y;
        pos[i * 3 + 2] = this.sporeSeeds[s + 2] + Math.cos(this.elapsed * 0.7 + ph) * 0.24;
      }
      spAttr.needsUpdate = true;
    }

    // 4. Rolling PS1 waves & boat buoyancy rock
    const isSurging =
      isEnding &&
      (state.ending === 'E07_BREAK_THE_FOG' || state.ending === 'E14_GREG_IRON_VOYAGE' || state.ending === 'E05_SILENT_COAST_GUARD' || state.ending === 'E13_LINLAN_WHISTLEBLOWER');
    const amp = isStorm ? 0.26 : isRain ? 0.16 : isDeadCalm ? 0.03 : 0.11;
    const posAttr = this.oceanMesh.geometry.attributes.position as THREE.BufferAttribute;
    const arr = posAttr.array as Float32Array;
    for (let i = 0; i < arr.length; i += 3) {
      const bx = this.oceanBasePos[i];
      const bz = this.oceanBasePos[i + 2];
      arr[i + 1] =
        Math.sin(bx * 0.25 + this.elapsed * 1.65) * amp +
        Math.cos(bz * 0.22 + this.elapsed * 1.3) * amp;
    }
    posAttr.needsUpdate = true;
    (this.oceanMesh.material as THREE.MeshLambertMaterial).map!.offset.y -=
      dt * (isSurging ? 0.32 : isStorm ? 0.14 : isDeadCalm ? 0.015 : 0.05);

    const roll = Math.sin(this.elapsed * 1.15) * (isStorm ? 0.072 : isDeadCalm ? 0.008 : 0.028);
    const pitch = Math.cos(this.elapsed * 0.92) * (isStorm ? 0.044 : isDeadCalm ? 0.006 : 0.018);
    this.boatGroup.rotation.z = roll;
    this.boatGroup.rotation.x = pitch;
    this.boatGroup.position.y = Math.sin(this.elapsed * 1.35) * (isStorm ? 0.1 : isDeadCalm ? 0.014 : 0.045);

    // Living motion: companion breathing, Fogpaw cat idle sway, glowing sonar core pulse
    if (this.companionMesh) {
      this.companionMesh.position.y = 1.12 + Math.sin(this.elapsed * 2.0) * 0.014;
      this.companionMesh.rotation.z = Math.sin(this.elapsed * 1.05) * 0.018;
    }
    if (this.catMesh.visible) {
      this.catMesh.position.y = 1.06 + Math.sin(this.elapsed * 2.8) * 0.01;
    }
    for (const tp of this.toolProps) {
      if (tp.pulse && tp.mesh.visible) {
        tp.mesh.position.y = tp.baseY + Math.sin(this.elapsed * 3.2) * 0.035;
        tp.mesh.scale.setScalar(0.96 + Math.sin(this.elapsed * 4.5) * 0.06);
      }
    }

    // Subtle breathing / bobbing on drifting crate & night monsters
    if (this.driftingCrateGroup.visible) {
      this.driftingCrateGroup.position.y = 0.04 + Math.sin(this.elapsed * 2.1) * 0.09;
      this.driftingCrateGroup.rotation.y = Math.sin(this.elapsed * 0.7) * 0.25;
    }
    if (this.entityGroup.children.length > 0) {
      this.entityGroup.position.y = Math.sin(this.elapsed * 1.5) * 0.12;
      this.entityGroup.position.z = isSurging ? endT * 4.2 : 0;
      if (this.currentEntityVisual === 'chest_mimic') {
        this.entityGroup.position.x = (Math.random() - 0.5) * 0.06;
      } else {
        this.entityGroup.position.x = 0;
      }
    }
    this.lanternFlame.scale.setScalar(0.92 + Math.sin(this.elapsed * 14) * 0.12);
    this.lanternFlame.position.x = -roll * 1.6;

    // 4b. Camera Choreography: Ending Cutscene vs Title Cover Framing vs Gameplay Parallax
    if (isEnding && state.ending) {
      const e = state.ending;
      if (e === 'E02_BLACK_SEA_CORPSE' || e === 'E18_DEBT_COLLECTED' || e === 'E09_ABYSSAL_HYMN') {
        // Sink below the dark waves while looking upward at the surface/beast
        this.camera.position.set(Math.sin(this.endingElapsed * 1.2) * 0.18, 1.56 - endT * 1.95, 2.02 - endT * 0.8);
        this.camera.lookAt(0, 1.1 + endT * 1.6, -4.5);
        this.camera.rotation.z = roll * 1.2 + endT * 0.22;
      } else if (e === 'E03_WHITE_NOISE_MADNESS') {
        // Dutch-angle tilt staring up into the giant Smiling Moon
        this.camera.position.set(0, 1.56 + endT * 0.2, 2.02);
        this.camera.lookAt(0, 1.4 + endT * 3.2, -12.0);
        this.camera.rotation.z = endT * 0.28 * Math.sin(this.endingElapsed * 0.9 + 1.0);
      } else if (e === 'E11_FEATHER_ASCENSION') {
        // Ascend skyward into silver mist
        this.camera.position.set(0, 1.56 + endT * 1.8, 2.02);
        this.camera.lookAt(0, 1.6 + endT * 4.5, -5.0);
        this.camera.rotation.z = Math.sin(this.endingElapsed) * 0.06;
      } else if (e === 'E10_DAWN_BREAKER') {
        // Warm golden horizon rise
        this.camera.position.set(0, 1.56 + endT * 0.45, 2.02 - endT * 1.2);
        this.camera.lookAt(0, 1.3 + endT * 0.9, -10.0);
        this.camera.rotation.z = roll * 0.3;
      } else if (e === 'E01_STARVED_ADRIFT' || e === 'E04_MUTINY_EXILE') {
        // Pull back & drift slowly away over the quiet empty wooden boat
        this.camera.position.set(endT * 0.55, 1.56 + endT * 0.95, 2.02 + endT * 1.35);
        this.camera.lookAt(0, 0.72, -1.2);
        this.camera.rotation.z = roll * 0.4;
      } else {
        // Rescue ship / Lighthouse / Ghost ferryman forward glide
        this.camera.position.set(Math.sin(this.endingElapsed * 0.6) * 0.2, 1.56 + endT * 0.12, 2.02 - endT * 1.45);
        this.camera.lookAt(0, 1.35 + endT * 0.4, -9.5);
        this.camera.rotation.z = roll * 0.5;
      }
    } else if (state.phase === 'title') {
      // Frame the wooden boat cleanly on the right side so left vertical menu breathes naturally!
      const isWide = window.innerWidth > 860;
      const offsetX = isWide ? -0.58 : 0;
      const lookX = isWide ? -1.48 : 0;
      this.camera.position.x += (offsetX + this.mouseNdc.x * 0.16 - this.camera.position.x) * Math.min(1, dt * 3);
      this.camera.position.y += (1.58 + this.mouseNdc.y * 0.07 - this.camera.position.y) * Math.min(1, dt * 3);
      this.camera.position.z += (2.15 - this.camera.position.z) * Math.min(1, dt * 3);
      this.camera.lookAt(lookX + this.mouseNdc.x * 0.28, 1.02 + this.mouseNdc.y * 0.2, -3.2);
      this.camera.rotation.z = roll * 0.45;
    } else {
      // Gameplay subtle mouse parallax from Captain's seat
      const targetX = this.mouseNdc.x * 0.28;
      const targetY = 1.56 + this.mouseNdc.y * 0.1;
      this.camera.position.x += (targetX - this.camera.position.x) * Math.min(1, dt * 4);
      this.camera.position.y += (targetY - this.camera.position.y) * Math.min(1, dt * 4);
      this.camera.position.z += (2.02 - this.camera.position.z) * Math.min(1, dt * 4);
      this.camera.lookAt(this.mouseNdc.x * 0.55, 1.0 + this.mouseNdc.y * 0.35, -3.2);
      this.camera.rotation.z = roll * 0.55;
    }

    // 5. Update 3D point-and-click hover info during daytime free play
    if (state.phase === 'day' && !state.activeEvent) {
      this.hovered = this.pickInteractable();
      this.canvas.style.cursor = this.hovered ? 'pointer' : 'default';
    } else {
      this.hovered = null;
      this.canvas.style.cursor = 'default';
    }
  }
}
