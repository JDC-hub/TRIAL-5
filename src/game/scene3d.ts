import * as THREE from 'three';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import {
  BASTION_PLOTS,
  BaseBuildingKey,
  BastionPlotKey,
  CITIES,
  KEYS,
  KINGDOM_SITES,
  PROVINCE_BORDERS,
  RY,
  WH,
  WORLD_LANDMARKS,
  WW,
} from './data';
import { ELEV_STEP, LEVEL_MAPS, LevelMapDef, LevelMapPoi, MapId, TileKind, tileElevationAt, tileHeightAt } from './levels';
import { ActorRig, BattlePoiKind, ModelLibrary } from './models3d';
import { getSprite48Texture } from './sprites48';

export interface RenderPoiState {
  id: string;
  kind: BattlePoiKind;
  name: string;
  buffText: string;
  bx: number;
  by: number;
  owner: 'neutral' | 'player' | 'enemy';
  progress: number;
  consumed?: boolean;
}

export const BATTLE_GRID_COLS = 7;
export const BATTLE_GRID_ROWS = 5;

export function gridColToBx(col: number): number {
  return 45 + Math.max(0, Math.min(BATTLE_GRID_COLS - 1, col)) * 38;
}

export function gridRowToBy(row: number): number {
  return 51 + Math.max(0, Math.min(BATTLE_GRID_ROWS - 1, row)) * 28;
}

export interface RenderBattleSquad {
  id: number;
  team: 'p' | 'e';
  hero?: boolean;
  k: string;
  n: string;
  lv: number;
  mem: number;
  memMax: number;
  hp: number;
  maxHp: number;
  x: number;
  y: number;
  gridCol?: number;
  gridRow?: number;
  shield?: number;
  maxShield?: number;
  weaknesses?: string[];
  intent?: string;
  telegraphing?: boolean;
  guarding?: boolean;
  order: string;
  selected: boolean;
  boss?: boolean;
  bossCharge?: number;
  guard?: number;
  maxGuard?: number;
  staggerTimer?: number;
  bonePileTimer?: number;
  tag?: string;
  fl: number;
  facing: number;
  attacking: boolean;
}

export interface RenderBattleTelegraph {
  id: number;
  shape: 'circle' | 'line';
  bx: number;
  by: number;
  r: number;
  progress: number;
  color: string;
  label?: string;
}

export interface RenderBattleObject {
  id: string;
  kind: 'barrel' | 'cannon';
  name: string;
  bx: number;
  by: number;
  used: boolean;
  cd: number;
}

export interface RenderProjectile {
  x: number;
  y: number;
  tx: number;
  ty: number;
  color: string;
  size: number;
  t: number;
}

export interface RenderSkillFx {
  kind: 'slash' | 'volley' | 'fireball' | 'backstab' | 'lightning' | 'aegis' | 'split' | 'warcry' | 'chaos' | 'sao_slash' | 'sao_switch' | 'sao_ult';
  sx: number;
  sy: number;
  tx: number;
  ty: number;
  t: number;
}

export interface RenderDamagePop {
  x: number;
  y: number;
  text: string;
  color: string;
  t: number;
}

export interface RenderBattleState {
  biome: LevelMapDef['biome'];
  loadProgress?: number;
  squads: RenderBattleSquad[];
  pois: RenderPoiState[];
  telegraphs?: RenderBattleTelegraph[];
  objects?: RenderBattleObject[];
  projs: RenderProjectile[];
  fx: RenderSkillFx[];
  pops: RenderDamagePop[];
  moveMarker: { x: number; y: number } | null;
  aimPreview?: { bx: number; by: number; radius: number; color: string } | null;
  activeUnitId?: number | null;
  moveTiles?: { col: number; row: number }[];
  attackTiles?: { col: number; row: number }[];
  telegraphTiles?: { col: number; row: number; label?: string }[];
  selectedTile?: { col: number; row: number } | null;
  rallyPips?: number;
}

export interface RenderMapEntityEnemy {
  id: string;
  foeKey: string;
  name: string;
  lv: number;
  recPwr?: number;
  x: number;
  z: number;
  boss?: boolean;
  defeated: boolean;
}

export interface RenderLiveEnemy {
  id: string;
  foeKey: string;
  name: string;
  lv: number;
  x: number;
  z: number;
  hp: number;
  maxHp: number;
  windup: number;
  bonePile: boolean;
  fl: number;
  facingLeft: boolean;
  elite: boolean;
}

export interface RenderMapInteractable {
  id: string;
  kind: 'nest' | 'totem' | 'barrel' | 'cannon';
  name: string;
  x: number;
  z: number;
  hp: number;
  maxHp: number;
  resolved: boolean;
  cd: number;
}

export interface RenderLiveFx {
  id: number;
  kind: 'slash' | 'burst' | 'beam' | 'ring' | 'switch' | 'ult';
  x: number;
  z: number;
  tx?: number;
  tz?: number;
  radius: number;
  color: string;
  t: number;
}

export interface RenderLivePop {
  id: number;
  x: number;
  z: number;
  text: string;
  color: string;
  t: number;
}

export interface RenderMapChest {
  id: string;
  kind: 'wood' | 'crate' | 'iron' | 'gild';
  x: number;
  z: number;
  opened: boolean;
}

export interface RenderMapNpc {
  id: string;
  name: string;
  spriteKey: string;
  x: number;
  z: number;
  questMark?: '!' | '?';
  resolved?: boolean;
}

export interface RenderMapPoi {
  id: string;
  kind: LevelMapPoi['kind'];
  name: string;
  x: number;
  z: number;
  resolved: boolean;
}

export interface RenderMapAmbush {
  id: string;
  title: string;
  x: number;
  z: number;
  triggered: boolean;
}

export interface RenderMapState {
  mapId: MapId;
  heroPos: { x: number; z: number; rotY: number; moving: boolean; key: string };
  partyKeys: string[];
  troopKeys: string[];
  stance?: 'follow' | 'charge' | 'guard' | 'volley';
  dodgeActive?: boolean;
  walkTarget: { x: number; z: number } | null;
  walkPath?: { x: number; z: number }[];
  enemies: RenderMapEntityEnemy[];
  liveEnemies?: RenderLiveEnemy[];
  interactables?: RenderMapInteractable[];
  liveFx?: RenderLiveFx[];
  livePops?: RenderLivePop[];
  chests: RenderMapChest[];
  npcs: RenderMapNpc[];
  mapPois?: RenderMapPoi[];
  ambushes?: RenderMapAmbush[];
  revealedMinimap?: boolean;
  baseLevels: Record<BaseBuildingKey, number>;
  bastionPlots: Record<BastionPlotKey, number>;
  baseUnlocked: boolean;
  nearbyInteractId: string | null;
}

export interface RenderWorldDailyBoss {
  id: string;
  name: string;
  wx: number;
  wy: number;
  defeatedToday: boolean;
  unlocked: boolean;
}

export interface RenderWorldEvent {
  id: string;
  title: string;
  kind: 'surge' | 'caravan';
  wx: number;
  wy: number;
}

export interface RenderWorldFeature {
  id: string;
  name: string;
  kind: 'dungeon' | 'tower';
  targetId: string;
  wx: number;
  wy: number;
  unlocked: boolean;
}

export interface RenderWorldState {
  heroPos: { x: number; y: number; rotY: number; traveling: boolean; key: string };
  walkTarget?: { x: number; y: number } | null;
  selectedCityIdx: number;
  selectedSiteIdx: number | null;
  playerRank: number;
  cityStates: { locked: boolean; siege: boolean; name: string; cap?: boolean; activeQuest: boolean }[];
  siteStatuses: ('allied' | 'threat' | 'enemy')[];
  hasBase: boolean;
  dailyBosses: RenderWorldDailyBoss[];
  worldEvents: RenderWorldEvent[];
  worldFeatures?: RenderWorldFeature[];
}

export interface SceneRenderState {
  mode: 'intro' | 'menu' | 'world' | 'map' | 'battle_load' | 'battle' | 'victory';
  time: number;
  shake: number;
  camPulse?: number;
  menuSelected: number;
  map?: RenderMapState;
  world?: RenderWorldState;
  battle?: RenderBattleState;
}

export interface ProjectedMarker {
  id: string;
  kind:
    | 'npc'
    | 'enemy'
    | 'liveEnemy'
    | 'interactable'
    | 'chest'
    | 'gate'
    | 'city'
    | 'site'
    | 'squad'
    | 'poi'
    | 'battleObject'
    | 'mapPoi'
    | 'ambush'
    | 'pop'
    | 'menuClass'
    | 'dailyBoss'
    | 'worldEvent'
    | 'worldFeature';
  px: number;
  py: number;
  label: string;
  sub?: string;
  lv?: number;
  recPwr?: number;
  hp?: number;
  maxHp?: number;
  mem?: number;
  team?: 'p' | 'e';
  tone?: 'hero' | 'boss' | 'even' | 'high' | 'low' | 'skull';
  mark?: '!' | '?';
  color?: string;
  progress?: number;
  active?: boolean;
  windup?: number;
  bonePile?: boolean;
  guard?: number;
  maxGuard?: number;
  staggered?: boolean;
  shield?: number;
  maxShield?: number;
  weaknesses?: string[];
  intent?: string;
  telegraphing?: boolean;
  guarding?: boolean;
  gridCol?: number;
  gridRow?: number;
  elite?: boolean;
  cd?: number;
}

export type ScenePickResult =
  | { kind: 'menuClass'; index: number }
  | { kind: 'npc'; id: string }
  | { kind: 'enemy'; id: string }
  | { kind: 'liveEnemy'; id: string }
  | { kind: 'interactable'; id: string }
  | { kind: 'chest'; id: string }
  | { kind: 'mapPoi'; id: string }
  | { kind: 'structure'; id: string; baseBuilding?: BaseBuildingKey }
  | { kind: 'bastionPlot'; plotKey: BastionPlotKey }
  | { kind: 'gate'; id: string }
  | { kind: 'ground'; gx: number; gz: number }
  | { kind: 'city'; index: number }
  | { kind: 'site'; index: number }
  | { kind: 'dailyBoss'; id: string }
  | { kind: 'worldEvent'; id: string }
  | { kind: 'worldFeature'; id: string; featureKind: 'dungeon' | 'tower'; targetId: string }
  | { kind: 'worldGround'; wx: number; wy: number }
  | { kind: 'battleSquad'; id: number }
  | { kind: 'battleTile'; col: number; row: number }
  | { kind: 'battlePoi'; id: string }
  | { kind: 'battleObject'; id: string }
  | { kind: 'battleGround'; bx: number; by: number };

const _v3 = new THREE.Vector3();
const _v3b = new THREE.Vector3();
const _m4 = new THREE.Matrix4();
const _ndc = new THREE.Vector2();
const _raycaster = new THREE.Raycaster();
const _groundPlane = new THREE.Plane(new THREE.Vector3(0, 1, 0), 0);

function detectSoftwareGl(): boolean {
  try {
    const c = document.createElement('canvas');
    const gl = c.getContext('webgl2') || c.getContext('webgl');
    if (!gl) return true;
    const dbg = gl.getExtension('WEBGL_debug_renderer_info');
    const renderer = dbg ? String(gl.getParameter(dbg.UNMASKED_RENDERER_WEBGL) || '') : '';
    const ext = gl.getExtension('WEBGL_lose_context');
    ext?.loseContext();
    return /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(renderer);
  } catch {
    return false;
  }
}

function animateRig(
  rig: ActorRig,
  t: number,
  moving: boolean,
  phase = 0,
  attackBurst = false,
  camYaw = 0,
  facingLeft = false,
  hitFlash = 0
) {
  const rate = attackBurst ? 12 : moving ? 6.8 : 2.1;
  const nextFrame: 0 | 1 = Math.floor(t * rate + phase) % 2 === 1 ? 1 : 0;
  if (nextFrame !== rig.currentFrame) {
    rig.currentFrame = nextFrame;
    rig.mat.map = getSprite48Texture(rig.spriteKey, nextFrame);
  }

  let parentRotY = rig.root.rotation.y;
  if (rig.root.parent && rig.root.parent.type === 'Group') {
    parentRotY += rig.root.parent.rotation.y;
  }
  rig.card.rotation.y = camYaw - parentRotY;
  rig.card.rotation.x = -0.16;

  rig.card.scale.x = facingLeft ? -rig.baseScaleX : rig.baseScaleX;
  const idleBreath = !moving && !attackBurst ? 1 + Math.sin(t * 3.1 + phase) * 0.025 : 1;
  rig.card.scale.y = rig.baseScaleY * idleBreath;

  const hop = moving ? Math.abs(Math.sin(t * 11.5 + phase)) * 0.14 : 0;
  const lunge = attackBurst ? (facingLeft ? -0.22 : 0.22) * Math.abs(Math.sin(t * 22)) : 0;
  rig.card.position.set(lunge, hop, 0);

  if (hitFlash > 0) {
    rig.mat.emissive.set('#ff3b2f');
    rig.mat.emissiveIntensity = Math.min(1.2, hitFlash * 0.26);
  } else {
    rig.mat.emissiveIntensity = 0;
  }
}

export class Scene3DController {
  private container: HTMLElement | null = null;
  private renderer: THREE.WebGLRenderer | null = null;
  private scene = new THREE.Scene();
  private camera = new THREE.PerspectiveCamera(40, 16 / 10, 0.25, 480);
  private libs: ModelLibrary | null = null;
  private pmrem: THREE.PMREMGenerator | null = null;
  private envRT: THREE.WebGLRenderTarget | null = null;
  private isSoftwareGl = false;
  private contextLost = false;
  private resizeObs: ResizeObserver | null = null;

  private keyLight = new THREE.DirectionalLight('#d8c9d6', 1.75);
  private hemiLight = new THREE.HemisphereLight('#5c527a', '#26181c', 0.56);
  private fxLight = new THREE.PointLight('#ff6e2b', 0, 18);
  private brazierLight = new THREE.PointLight('#ff6b26', 0, 22);
  private brazierBaseIntensity = 0;

  private staticGroup = new THREE.Group();
  private dynamicGroup = new THREE.Group();
  private fxGroup = new THREE.Group();
  private pickables: THREE.Object3D[] = [];

  private builtSignature = '';
  private baseSignature = '';

  private menuPedestals: { group: THREE.Group; rig: ActorRig; ring: THREE.Mesh; idx: number }[] = [];
  private introHero: ActorRig | null = null;
  private introAllies: ActorRig[] = [];
  private introSlimes: ActorRig[] = [];

  private emberPoints: THREE.Points | null = null;
  private emberGeo: THREE.BufferGeometry | null = null;
  private emberSpan = { cx: 0, cz: 0, sx: 26, sz: 18 };
  private emberPhases = new Float32Array(160);

  private mapHeroRig: ActorRig | null = null;
  private mapHeroFacingLeft = false;
  private mapFollowerRigs: { rig: ActorRig; facingLeft: boolean }[] = [];
  private mapEnemyRigs = new Map<string, { rig: ActorRig; ring: THREE.Mesh; facingLeft: boolean }>();
  private mapLiveEnemyRigs = new Map<string, { rig: ActorRig; ring: THREE.Mesh; windupRing: THREE.Mesh; facingLeft: boolean }>();
  private mapInteractableModels = new Map<string, { root: THREE.Group; resolved: boolean; kind: 'nest' | 'totem' | 'barrel' | 'cannon' }>();
  private mapNpcRigs = new Map<string, { rig: ActorRig; facingLeft: boolean }>();
  private mapChestModels = new Map<string, { root: THREE.Group; lid: THREE.Group }>();
  private mapPoiModels = new Map<string, { root: THREE.Group; resolved: boolean }>();
  private mapAmbushRings = new Map<string, THREE.Mesh>();
  private mapStructureGroups = new Map<string, THREE.Group>();
  private mapClashRigs: { ally: ActorRig; foe: ActorRig; x: number; z: number }[] = [];
  private mapBillboardStatic: THREE.Mesh[] = [];
  private mapBrazierSprites: THREE.Mesh[] = [];
  private mapWalkRing: THREE.Mesh | null = null;
  private currentMapDef: LevelMapDef | null = null;

  private worldHeroRig: ActorRig | null = null;
  private worldHeroFacingLeft = false;
  private worldSelectRing: THREE.Mesh | null = null;
  private worldMoveRing: THREE.Mesh | null = null;
  private worldCityGroups: THREE.Group[] = [];
  private worldSiteGroups: THREE.Group[] = [];
  private worldCaravans: { group: THREE.Group; baseWx: number; wy: number; span: number; speed: number }[] = [];
  private worldTextures: THREE.Texture[] = [];

  private battleSquadRigs = new Map<
    number,
    { group: THREE.Group; members: ActorRig[]; ring: THREE.Mesh; dangerRing: THREE.Mesh }
  >();
  private battlePoiModels = new Map<
    string,
    { root: THREE.Group; ring: THREE.Mesh; progressArc: THREE.Mesh; beacon: THREE.Object3D }
  >();
  private battleObjectModels = new Map<string, { root: THREE.Group; used: boolean; kind: 'barrel' | 'cannon' }>();
  private battleMoveRing: THREE.Mesh | null = null;
  private battleAimRing: THREE.Mesh | null = null;
  private battleGridOverlays: THREE.Mesh[][] = [];

  private camTarget = new THREE.Vector3();
  private camPos = new THREE.Vector3(0, 12, 13);
  private zoomScale = 1.0;
  private targetZoom = 1.0;
  private panOffset = new THREE.Vector2(0, 0);
  private panTarget = new THREE.Vector2(0, 0);
  private camVelLead = new THREE.Vector2(0, 0);
  private lastHeroWorldPos = new THREE.Vector2(0, 0);
  private hasLastHeroWorldPos = false;

  private backdropLoader = new THREE.TextureLoader();
  private backdropTextures = new Map<string, THREE.Texture>();
  private activeBackdropTex: THREE.Texture | null = null;

  private pathDotPool: THREE.Mesh[] = [];
  private hoverRing: THREE.Mesh | null = null;
  private hoverPos: { x: number; y: number; z: number } | null = null;
  private dustPool: {
    mesh: THREE.Mesh;
    mat: THREE.MeshBasicMaterial;
    vx: number;
    vy: number;
    vz: number;
    life: number;
    maxLife: number;
  }[] = [];
  private dustSpawnTimer = 0;

  private worldTerrainGrid: string[][] = [];

  constructor(worldGrid: string[][]) {
    this.worldTerrainGrid = worldGrid;
    this.scene.add(this.keyLight);
    this.scene.add(this.keyLight.target);
    this.scene.add(this.hemiLight);
    this.scene.add(this.fxLight);
    this.scene.add(this.brazierLight);
    this.scene.add(this.staticGroup);
    this.scene.add(this.dynamicGroup);
    this.scene.add(this.fxGroup);

    this.keyLight.position.set(18, 28, 16);
    this.keyLight.shadow.mapSize.set(1024, 1024);
    this.keyLight.shadow.camera.near = 2;
    this.keyLight.shadow.camera.far = 90;
    const d = 24;
    this.keyLight.shadow.camera.left = -d;
    this.keyLight.shadow.camera.right = d;
    this.keyLight.shadow.camera.top = d;
    this.keyLight.shadow.camera.bottom = -d;
    this.keyLight.shadow.bias = -0.001;
  }

  mount(el: HTMLElement | null) {
    if (this.container === el) return;
    this.unmount();
    if (!el) return;
    this.container = el;
    this.isSoftwareGl = detectSoftwareGl();

    const renderer = new THREE.WebGLRenderer({
      antialias: !this.isSoftwareGl,
      powerPreference: 'high-performance',
    });
    renderer.setPixelRatio(this.isSoftwareGl ? 1 : Math.min(window.devicePixelRatio || 1, 2));
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 0.94;
    renderer.shadowMap.enabled = !this.isSoftwareGl;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    renderer.domElement.style.display = 'block';
    renderer.domElement.style.width = '100%';
    renderer.domElement.style.height = '100%';
    el.innerHTML = '';
    el.appendChild(renderer.domElement);

    renderer.domElement.addEventListener('webglcontextlost', this.onContextLost);
    renderer.domElement.addEventListener('webglcontextrestored', this.onContextRestored);

    this.renderer = renderer;
    this.libs = new ModelLibrary();

    this.pmrem = new THREE.PMREMGenerator(renderer);
    const roomEnv = new RoomEnvironment();
    this.envRT = this.pmrem.fromScene(roomEnv, 0.04);
    this.scene.environment = this.envRT.texture;
    roomEnv.dispose();

    this.handleResize();
    this.resizeObs = new ResizeObserver(() => this.handleResize());
    this.resizeObs.observe(el);
    this.builtSignature = '';
  }

  unmount() {
    this.resizeObs?.disconnect();
    this.resizeObs = null;
    if (this.renderer) {
      this.renderer.domElement.removeEventListener('webglcontextlost', this.onContextLost);
      this.renderer.domElement.removeEventListener('webglcontextrestored', this.onContextRestored);
      this.renderer.dispose();
      this.renderer.domElement.remove();
      this.renderer = null;
    }
    this.envRT?.dispose();
    this.envRT = null;
    this.pmrem?.dispose();
    this.pmrem = null;
    this.backdropTextures.forEach((t) => t.dispose());
    this.backdropTextures.clear();
    this.activeBackdropTex = null;
    this.libs?.dispose();
    this.libs = null;
    this.clearGroups();
    this.container = null;
    this.builtSignature = '';
  }

  private onContextLost = (e: Event) => {
    e.preventDefault();
    this.contextLost = true;
  };

  private onContextRestored = () => {
    this.contextLost = false;
    this.builtSignature = '';
  };

  adjustZoom(multiplier: number) {
    this.targetZoom = THREE.MathUtils.clamp(this.targetZoom * multiplier, 0.52, 2.35);
  }

  setZoom(val: number) {
    this.targetZoom = THREE.MathUtils.clamp(val, 0.52, 2.35);
  }

  getZoom(): number {
    return this.targetZoom;
  }

  panCameraBy(dxPx: number, dyPx: number, mode: SceneRenderState['mode']) {
    if (mode !== 'map' && mode !== 'world') return;
    const scale = (mode === 'world' ? 0.068 : 0.028) * this.zoomScale;
    const limit = mode === 'world' ? 42 : 18;
    this.panTarget.x = THREE.MathUtils.clamp(this.panTarget.x - dxPx * scale, -limit, limit);
    this.panTarget.y = THREE.MathUtils.clamp(this.panTarget.y - dyPx * scale, -limit, limit);
  }

  resetPan() {
    this.panTarget.set(0, 0);
  }

  hasPanOffset(): boolean {
    return this.panTarget.lengthSq() > 0.25 || this.panOffset.lengthSq() > 0.25;
  }

  updateHoverPointer(clientX: number, clientY: number, mode: SceneRenderState['mode']) {
    if (mode !== 'map' && mode !== 'world') {
      this.hoverPos = null;
      return;
    }
    if (!this.renderer || !this.container) return;
    const rect = this.renderer.domElement.getBoundingClientRect();
    if (rect.width <= 0 || rect.height <= 0) return;
    _ndc.x = ((clientX - rect.left) / rect.width) * 2 - 1;
    _ndc.y = -((clientY - rect.top) / rect.height) * 2 + 1;
    _raycaster.setFromCamera(_ndc, this.camera);
    if (_raycaster.ray.intersectPlane(_groundPlane, _v3)) {
      if (mode === 'map' && this.currentMapDef) {
        const gx = Math.max(1, Math.min(this.currentMapDef.w - 2, _v3.x));
        const gz = Math.max(1, Math.min(this.currentMapDef.h - 2, _v3.z));
        this.hoverPos = { x: gx, y: tileHeightAt(this.currentMapDef, gx, gz) + 0.04, z: gz };
      } else if (mode === 'world') {
        const wx = Math.max(2, Math.min(WW - 3, _v3.x / 0.72 + WW / 2));
        const wy = Math.max(2, Math.min(WH - 3, _v3.z / 0.72 + WH / 2));
        this.hoverPos = {
          x: (wx - WW / 2) * 0.72,
          y: Math.max(0.24, this.worldElevationAt(wx, wy) + 0.08),
          z: (wy - WH / 2) * 0.72,
        };
      }
    }
  }

  private portraitPull(): number {
    const aspect = this.camera.aspect || 1;
    return aspect < 1 ? Math.min(1.42, 1 + (1 - aspect) * 0.55) : 1;
  }

  private updateBackdropCover(tex: THREE.Texture | null) {
    if (!tex || !this.container) return;
    const img = tex.image as { width?: number; height?: number } | undefined;
    const iw = img?.width || 16;
    const ih = img?.height || 9;
    const targetAspect = Math.max(0.1, this.container.clientWidth / Math.max(1, this.container.clientHeight));
    const imgAspect = iw / Math.max(1, ih);
    if (targetAspect > imgAspect) {
      const sy = imgAspect / targetAspect;
      tex.repeat.set(1, sy);
      tex.offset.set(0, (1 - sy) * 0.5);
    } else {
      const sx = targetAspect / imgAspect;
      tex.repeat.set(sx, 1);
      tex.offset.set((1 - sx) * 0.5, 0);
    }
    tex.needsUpdate = true;
  }

  private applyBackdropTexture(url: string, fallbackHex: string) {
    const cached = this.backdropTextures.get(url);
    if (cached) {
      this.activeBackdropTex = cached;
      this.scene.background = cached;
      this.updateBackdropCover(cached);
      return;
    }
    this.scene.background = new THREE.Color(fallbackHex);
    this.backdropLoader.load(
      url,
      (tex) => {
        tex.colorSpace = THREE.SRGBColorSpace;
        tex.magFilter = THREE.LinearFilter;
        tex.minFilter = THREE.LinearMipmapLinearFilter;
        this.backdropTextures.set(url, tex);
        if (this.builtSignature.startsWith('battle:')) {
          this.activeBackdropTex = tex;
          this.scene.background = tex;
          this.updateBackdropCover(tex);
        }
      },
      undefined,
      () => {
        // Fallback flat sky color remains active if image unavailable
      }
    );
  }

  private handleResize() {
    if (!this.container || !this.renderer) return;
    const w = Math.max(1, this.container.clientWidth);
    const h = Math.max(1, this.container.clientHeight);
    this.renderer.setSize(w, h, false);
    const aspect = w / h;
    this.camera.aspect = aspect;
    this.camera.fov = aspect < 1 ? Math.min(62, Math.max(40, 40 / Math.pow(Math.max(0.42, aspect), 0.42))) : 40;
    this.camera.updateProjectionMatrix();
    if (this.scene.background === this.activeBackdropTex) {
      this.updateBackdropCover(this.activeBackdropTex);
    }
  }

  private clearGroup(g: THREE.Group) {
    while (g.children.length > 0) {
      const ch = g.children[0];
      g.remove(ch);
      ch.traverse((obj) => {
        const m = obj as THREE.Mesh;
        if (m.geometry && !m.geometry.userData?.shared) {
          m.geometry.dispose();
        }
        const mat = m.material as THREE.Material | THREE.Material[] | undefined;
        if (mat && !Array.isArray(mat) && mat.userData?.perRig) {
          mat.dispose();
        }
      });
    }
  }

  private clearGroups() {
    this.clearGroup(this.staticGroup);
    this.clearGroup(this.dynamicGroup);
    this.clearGroup(this.fxGroup);
    this.worldTextures.forEach((t) => t.dispose());
    this.worldTextures = [];
    this.pickables = [];
    this.menuPedestals = [];
    this.introHero = null;
    this.introAllies = [];
    this.introSlimes = [];
    this.emberPoints = null;
    this.emberGeo = null;
    this.mapHeroRig = null;
    this.mapHeroFacingLeft = false;
    this.mapFollowerRigs = [];
    this.mapEnemyRigs.clear();
    this.mapLiveEnemyRigs.clear();
    this.mapInteractableModels.clear();
    this.mapNpcRigs.clear();
    this.mapChestModels.clear();
    this.mapPoiModels.clear();
    this.mapAmbushRings.clear();
    this.mapStructureGroups.clear();
    this.mapClashRigs = [];
    this.mapBillboardStatic = [];
    this.mapBrazierSprites = [];
    this.mapWalkRing = null;
    this.worldHeroRig = null;
    this.worldHeroFacingLeft = false;
    this.worldSelectRing = null;
    this.worldMoveRing = null;
    this.worldCityGroups = [];
    this.worldSiteGroups = [];
    this.worldCaravans = [];
    this.battleSquadRigs.clear();
    this.battlePoiModels.clear();
    this.battleObjectModels.clear();
    this.battleMoveRing = null;
    this.battleAimRing = null;
    this.battleGridOverlays = [];
    this.pathDotPool = [];
    this.hoverRing = null;
    this.hoverPos = null;
    this.dustPool = [];
    this.hasLastHeroWorldPos = false;
    this.camVelLead.set(0, 0);
    this.panOffset.set(0, 0);
    this.panTarget.set(0, 0);
    this.brazierLight.intensity = 0;
    this.brazierBaseIntensity = 0;
  }

  private initTravelIndicators(isWorld: boolean) {
    const dotGeo = new THREE.CircleGeometry(isWorld ? 0.42 : 0.14, 12);
    dotGeo.rotateX(-Math.PI / 2);
    dotGeo.userData.shared = true;
    const dotMat = new THREE.MeshBasicMaterial({
      color: isWorld ? '#f2c14e' : '#64e8ff',
      transparent: true,
      opacity: 0.85,
      side: THREE.DoubleSide,
      depthWrite: false,
    });
    dotMat.userData.perRig = true;
    this.pathDotPool = [];
    for (let i = 0; i < 24; i++) {
      const m = new THREE.Mesh(dotGeo, dotMat);
      m.visible = false;
      this.dynamicGroup.add(m);
      this.pathDotPool.push(m);
    }

    const hovGeo = new THREE.RingGeometry(isWorld ? 0.8 : 0.28, isWorld ? 1.08 : 0.4, 20);
    hovGeo.rotateX(-Math.PI / 2);
    const hovMat = new THREE.MeshBasicMaterial({
      color: '#ffffff',
      transparent: true,
      opacity: 0.42,
      side: THREE.DoubleSide,
      depthWrite: false,
    });
    hovMat.userData.perRig = true;
    this.hoverRing = new THREE.Mesh(hovGeo, hovMat);
    this.hoverRing.visible = false;
    this.dynamicGroup.add(this.hoverRing);

    const dustGeo = new THREE.CircleGeometry(isWorld ? 0.28 : 0.12, 8);
    dustGeo.rotateX(-Math.PI / 2);
    dustGeo.userData.shared = true;
    this.dustPool = [];
    for (let i = 0; i < 16; i++) {
      const mat = new THREE.MeshBasicMaterial({
        color: isWorld ? '#e8d7b8' : '#d9ccb2',
        transparent: true,
        opacity: 0,
        side: THREE.DoubleSide,
        depthWrite: false,
      });
      mat.userData.perRig = true;
      const mesh = new THREE.Mesh(dustGeo, mat);
      mesh.visible = false;
      this.dynamicGroup.add(mesh);
      this.dustPool.push({ mesh, mat, vx: 0, vy: 0, vz: 0, life: 0, maxLife: 0.45 });
    }
  }

  private collectStaticBillboards() {
    this.mapBillboardStatic = [];
    this.mapBrazierSprites = [];
    this.staticGroup.traverse((o) => {
      const m = o as THREE.Mesh;
      if (m.userData?.isBillboard) {
        this.mapBillboardStatic.push(m);
        if (m.userData?.brazierSprite) this.mapBrazierSprites.push(m);
      }
    });
  }

  private createEmberSystem(cx: number, cz: number, sx: number, sz: number) {
    const count = this.emberPhases.length;
    const positions = new Float32Array(count * 3);
    for (let i = 0; i < count; i++) {
      const h = ((i * 2654435761) >>> 0) / 4294967295;
      const h2 = (((i + 37) * 1664525 + 1013904223) >>> 0) / 4294967295;
      const h3 = (((i + 91) * 22695477 + 1) >>> 0) / 4294967295;
      positions[i * 3] = cx + (h - 0.5) * sx;
      positions[i * 3 + 1] = 0.2 + h2 * 5.2;
      positions[i * 3 + 2] = cz + (h3 - 0.5) * sz;
      this.emberPhases[i] = h * Math.PI * 2;
    }
    this.emberSpan = { cx, cz, sx, sz };
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    const mat = new THREE.PointsMaterial({
      color: '#ff9c3b',
      size: 0.16,
      transparent: true,
      opacity: 0.85,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    });
    mat.userData.perRig = true;
    const pts = new THREE.Points(geo, mat);
    this.emberGeo = geo;
    this.emberPoints = pts;
    this.staticGroup.add(pts);
  }

  private buildHorizonSilhouettes(cx: number, backZ: number, span: number, withRuins = true) {
    const libs = this.libs!;
    const ridgeMat = new THREE.MeshStandardMaterial({ color: '#211c26', roughness: 0.94 });
    ridgeMat.userData.perRig = true;
    const cliffMat = new THREE.MeshStandardMaterial({ color: '#332833', roughness: 0.9 });
    cliffMat.userData.perRig = true;

    const peaks = 7;
    for (let i = 0; i < peaks; i++) {
      const t = i / (peaks - 1) - 0.5;
      const px = cx + t * span * 1.45;
      const h = 4.6 + ((i * 7) % 5) * 1.45;
      const r = 4.4 + (i % 3) * 1.25;
      const cone = new THREE.Mesh(new THREE.ConeGeometry(r, h, 5), i % 2 === 0 ? ridgeMat : cliffMat);
      cone.rotation.y = Math.PI / 4 + i * 0.25;
      cone.position.set(px, h * 0.36 - 0.6, backZ - 5.5 - (i % 2) * 3.0);
      this.staticGroup.add(cone);

      if (withRuins && i % 2 === 1) {
        const spire = new THREE.Mesh(new THREE.BoxGeometry(1.15, 2.8, 1.15), libs.materials.basaltWall);
        spire.position.set(px + 1.8, 1.1, backZ - 2.4);
        this.staticGroup.add(spire);
      }
    }
  }

  private setEnvironmentSky(bgHex: string, fogHex: string, near: number, far: number) {
    this.activeBackdropTex = null;
    this.scene.background = new THREE.Color(bgHex);
    this.scene.fog = new THREE.Fog(fogHex, near, far);
  }

  private ensureSceneBuilt(state: SceneRenderState) {
    if (!this.libs) return;

    if (state.mode === 'intro') {
      if (this.builtSignature === 'intro') return;
      this.clearGroups();
      this.builtSignature = 'intro';
      this.setEnvironmentSky('#120c18', '#221426', 14, 42);
      this.buildIntroDiorama();
      this.collectStaticBillboards();
      return;
    }

    if (state.mode === 'menu') {
      if (this.builtSignature === 'menu') return;
      this.clearGroups();
      this.builtSignature = 'menu';
      this.setEnvironmentSky('#0f0a14', '#1d1222', 13, 40);
      this.buildMenuDiorama();
      this.collectStaticBillboards();
      return;
    }

    if (state.mode === 'map' && state.map) {
      const mapId = state.map.mapId;
      const plotSig = state.map.bastionPlots
        ? Object.entries(state.map.bastionPlots)
            .map(([k, v]) => `${k}:${v}`)
            .join(',')
        : '';
      const poiSig = (state.map.mapPois || []).map((p) => `${p.id}:${p.resolved ? 1 : 0}`).join(',');
      const baseSig = `${state.map.baseUnlocked}-${state.map.baseLevels.keep}-${state.map.baseLevels.forge}-${state.map.baseLevels.barracks}-${state.map.baseLevels.tavern}-${plotSig}-${poiSig}`;
      if (this.builtSignature !== `map:${mapId}`) {
        this.clearGroups();
        this.builtSignature = `map:${mapId}`;
        this.baseSignature = baseSig;
        this.buildMapScene(state.map);
        this.collectStaticBillboards();
      } else if (this.baseSignature !== baseSig) {
        this.baseSignature = baseSig;
        if (mapId === 'vg') this.rebuildVgBaseStructures(state.map);
        this.rebuildMapPois(state.map);
        this.collectStaticBillboards();
      }
      return;
    }

    if (state.mode === 'world' && state.world) {
      const dailySig = state.world.dailyBosses.map((d) => `${d.id}:${d.defeatedToday ? 1 : 0}:${d.unlocked ? 1 : 0}`).join(',');
      const evtSig = state.world.worldEvents.map((e) => e.id).join(',');
      const featSig = (state.world.worldFeatures || []).map((f) => `${f.id}:${f.unlocked ? 1 : 0}`).join(',');
      const lockSig = state.world.cityStates.map((c) => (c.locked ? '1' : '0')).join('');
      const sig = `world:${state.world.hasBase ? 1 : 0}:r${state.world.playerRank}:${lockSig}:${dailySig}:${evtSig}:${featSig}`;
      if (this.builtSignature !== sig) {
        this.clearGroups();
        this.builtSignature = sig;
        this.setEnvironmentSky('#121622', '#202436', 92, 235);
        this.buildWorldScene(state.world);
        this.collectStaticBillboards();
      }
      return;
    }

    if ((state.mode === 'battle' || state.mode === 'battle_load') && state.battle) {
      const bSig = `battle:${state.battle.biome}:${state.battle.pois.map((p) => p.id).join(',')}`;
      if (this.builtSignature !== bSig) {
        this.clearGroups();
        this.builtSignature = bSig;
        this.buildBattleArena(state.battle);
        this.collectStaticBillboards();
      }
      return;
    }
  }

  private buildIntroDiorama() {
    const libs = this.libs!;
    const floor = new THREE.Mesh(new THREE.BoxGeometry(28, 0.5, 20), libs.materials.grass);
    floor.position.y = -0.25;
    floor.receiveShadow = true;
    this.staticGroup.add(floor);

    const mudPatch = new THREE.Mesh(new THREE.BoxGeometry(11, 0.04, 9), libs.materials.mud);
    mudPatch.position.set(3.5, 0.01, 0.5);
    mudPatch.receiveShadow = true;
    this.staticGroup.add(mudPatch);

    const road = new THREE.Mesh(new THREE.BoxGeometry(28, 0.05, 3.3), libs.materials.road);
    road.position.set(0, 0.02, 2.0);
    road.receiveShadow = true;
    this.staticGroup.add(road);

    const plaza = new THREE.Mesh(new THREE.BoxGeometry(6.8, 0.06, 6.2), libs.materials.cobble);
    plaza.position.set(-2.5, 0.025, 0.8);
    plaza.receiveShadow = true;
    this.staticGroup.add(plaza);

    this.buildHorizonSilhouettes(0, -10, 28, true);

    const tower = libs.buildStructure3D('watchtower');
    tower.position.set(-6.8, 0, -3.2);
    const cot = libs.buildStructure3D('burned_cottage', { burned: true });
    cot.position.set(6.2, 0, -3.4);
    const pillar1 = libs.buildStructure3D('ruin_pillar');
    pillar1.position.set(-1.8, 0, -3.0);
    const pillar2 = libs.buildStructure3D('ruin_pillar');
    pillar2.position.set(2.4, 0, -4.1);
    const bar1 = libs.buildStructure3D('barricade');
    bar1.position.set(-0.6, 0, 3.6);
    const bar2 = libs.buildStructure3D('barricade');
    bar2.position.set(2.2, 0, -0.8);
    const pike = libs.buildStructure3D('skull_pike');
    pike.position.set(4.3, 0, 3.5);
    const ban = libs.buildStructure3D('banner');
    ban.position.set(-5.6, 0, 0.2);
    const braz1 = libs.buildStructure3D('brazier');
    braz1.position.set(-2.2, 0, -0.5);
    const braz2 = libs.buildStructure3D('brazier');
    braz2.position.set(3.4, 0, -1.2);
    this.staticGroup.add(tower, cot, pillar1, pillar2, bar1, bar2, pike, ban, braz1, braz2);

    this.brazierLight.position.set(0.2, 2.1, -0.4);
    this.brazierBaseIntensity = 3.2;
    this.brazierLight.intensity = 3.2;

    [-9.5, -3.6, 0.8, 8.8].forEach((tx, idx) => {
      const tr = libs.buildTree3D(false, idx >= 1);
      tr.position.set(tx, 0, -6.2 + (idx % 2) * 1.1);
      this.staticGroup.add(tr);
    });

    this.createEmberSystem(0, 0, 24, 16);

    this.introHero = libs.buildActor3D('hero~w1~h1~a1', 1.16);
    this.introHero.root.position.set(-3.1, 0, 2.1);
    this.dynamicGroup.add(this.introHero.root);

    ['soldier', 'knight'].forEach((k, idx) => {
      const a = libs.buildActor3D(k, 1.02);
      a.root.position.set(-4.8 - idx * 1.4, 0, 0.9 + idx * 1.9);
      this.dynamicGroup.add(a.root);
      this.introAllies.push(a);
    });

    ['split_slime', 'void_slime', 'warlord_raider', 'gel'].forEach((k, idx) => {
      const s = libs.buildActor3D(k, k === 'gel' ? 1.24 : 1.04, false);
      s.root.position.set(1.5 + idx * 1.9, 0, 1.2 + (idx % 2) * 1.4);
      this.dynamicGroup.add(s.root);
      this.introSlimes.push(s);
    });

    this.camPos.set(0, 4.4, 10.6);
    this.camTarget.set(0, 1.0, 0.2);
    this.camera.position.copy(this.camPos);
    this.camera.lookAt(this.camTarget);
  }

  private buildMenuDiorama() {
    const libs = this.libs!;
    const floor = new THREE.Mesh(new THREE.CylinderGeometry(11, 12, 0.6, 24), libs.materials.cobble);
    floor.position.y = -0.3;
    floor.receiveShadow = true;
    this.staticGroup.add(floor);

    [-5.8, 5.8].forEach((bx) => {
      const br = libs.buildStructure3D('brazier');
      br.position.set(bx, 0, -1.6);
      this.staticGroup.add(br);
    });
    this.brazierLight.position.set(0, 2.5, 1.8);
    this.brazierBaseIntensity = 2.6;
    this.brazierLight.intensity = 2.6;
    this.createEmberSystem(0, -1, 18, 12);

    const xs = [-3.2, 0, 3.2];
    KEYS.forEach((ck, idx) => {
      const group = new THREE.Group();
      group.position.set(xs[idx], 0, 0);

      const dais = new THREE.Mesh(new THREE.CylinderGeometry(1.12, 1.28, 0.42, 10), libs.materials.stoneWall);
      dais.position.y = 0.21;
      dais.receiveShadow = true;
      dais.userData.pick = { kind: 'menuClass', index: idx } satisfies ScenePickResult;
      this.pickables.push(dais);

      const ring = new THREE.Mesh(
        new THREE.RingGeometry(1.14, 1.34, 24),
        new THREE.MeshBasicMaterial({ color: '#f2c14e', side: THREE.DoubleSide })
      );
      ring.rotation.x = -Math.PI / 2;
      ring.position.y = 0.04;

      const rig = libs.buildActor3D(ck, 1.38);
      rig.root.position.y = 0.42;
      rig.root.traverse((o) => {
        o.userData.pick = { kind: 'menuClass', index: idx } satisfies ScenePickResult;
        this.pickables.push(o);
      });

      group.add(dais, ring, rig.root);
      this.dynamicGroup.add(group);
      this.menuPedestals.push({ group, rig, ring, idx });
    });

    this.camPos.set(0, 3.9, 9.5);
    this.camTarget.set(0, 1.15, 0);
    this.camera.position.copy(this.camPos);
    this.camera.lookAt(this.camTarget);
  }

  private buildMapScene(mapState: RenderMapState) {
    const libs = this.libs!;
    const def = LEVEL_MAPS[mapState.mapId];
    this.currentMapDef = def;

    const biomeSky: Record<LevelMapDef['biome'], [string, string]> = {
      village: ['#181b26', '#2a222d'],
      river: ['#141c29', '#222b3b'],
      outskirts: ['#211116', '#381a1f'],
      keep: ['#161824', '#262333'],
      harbor: ['#111c29', '#1c2b3d'],
      fortress: ['#171f2b', '#263142'],
    };
    const [bg, fog] = biomeSky[def.biome];
    this.setEnvironmentSky(bg, fog, def.w >= 100 ? 28 : 20, def.w >= 100 ? 84 : 58);

    const buckets: Record<TileKind, { x: number; z: number; h: number; el: number }[]> = {
      G: [],
      R: [],
      C: [],
      W: [],
      B: [],
      M: [],
      S: [],
      F: [],
      K: [],
      E: [],
      D: [],
      A: [],
      N: [],
    };
    const terracePlinths: { x: number; z: number; topH: number }[] = [];

    for (let z = 0; z < def.h; z++) {
      for (let x = 0; x < def.w; x++) {
        const tk = def.tiles[z][x];
        const h = tileHeightAt(def, x, z);
        const el = tileElevationAt(def, x, z);
        if (buckets[tk]) buckets[tk].push({ x, z, h, el });
        if (el > 0.05 && tk !== 'K' && tk !== 'A' && tk !== 'W') {
          const isEdge =
            tileElevationAt(def, x + 1, z) < el - 0.1 ||
            tileElevationAt(def, x - 1, z) < el - 0.1 ||
            tileElevationAt(def, x, z + 1) < el - 0.1 ||
            tileElevationAt(def, x, z - 1) < el - 0.1;
          if (isEdge) {
            terracePlinths.push({ x, z, topH: h });
          }
        }
      }
    }

    const matFor: Record<TileKind, THREE.Material> = {
      G: libs.materials.grass,
      R: libs.materials.road,
      C: libs.materials.cobble,
      W: libs.materials.water,
      B: libs.materials.bridge,
      M: libs.materials.mud,
      S: libs.materials.snow,
      F: libs.materials.forestFloor,
      K: libs.materials.cliff,
      E: libs.materials.grass,
      D: libs.materials.reed,
      A: libs.materials.ramp,
      N: libs.materials.sand,
    };

    const flatGeo = new THREE.BoxGeometry(1.01, 0.3, 1.01);
    const cliffGeo = new THREE.BoxGeometry(1.02, 1.65, 1.02);

    (Object.keys(buckets) as TileKind[]).forEach((tk) => {
      if (tk === 'A') return;
      const list = buckets[tk];
      if (!list.length) return;
      const geo = tk === 'K' ? cliffGeo : flatGeo;
      const im = new THREE.InstancedMesh(geo, matFor[tk], list.length);
      im.receiveShadow = true;
      im.castShadow = tk === 'K';
      list.forEach((cell, i) => {
        const yPos = tk === 'K' ? cell.el * ELEV_STEP + 0.55 : cell.h - 0.15;
        _m4.makeTranslation(cell.x, yPos, cell.z);
        im.setMatrixAt(i, _m4);
      });
      im.instanceMatrix.needsUpdate = true;
      im.computeBoundingSphere();
      im.userData.isMapGround = true;
      this.pickables.push(im);
      this.staticGroup.add(im);
    });

    // Under-terrace stone foundations for raised hills/plateaus
    if (terracePlinths.length) {
      const unitGeo = new THREE.BoxGeometry(1.01, 1.0, 1.01);
      const im = new THREE.InstancedMesh(unitGeo, libs.materials.stoneWall, terracePlinths.length);
      im.receiveShadow = true;
      im.castShadow = true;
      terracePlinths.forEach((cell, i) => {
        const baseY = -0.35;
        const height = Math.max(0.25, cell.topH - 0.15 - baseY);
        _m4.makeScale(1, height, 1);
        _m4.setPosition(cell.x, baseY + height / 2, cell.z);
        im.setMatrixAt(i, _m4);
      });
      im.instanceMatrix.needsUpdate = true;
      im.computeBoundingSphere();
      this.staticGroup.add(im);
    }

    // Sloped HD-2D Ramp Tiles ('A') bridging elevation tiers
    if (buckets.A.length && def.elevations) {
      const rampGeo = new THREE.BoxGeometry(1.06, 0.24, 1.02);
      buckets.A.forEach((cell) => {
        const tx = cell.x;
        const tz = cell.z;
        const eL = def.elevations![tz]?.[Math.max(0, tx - 1)] ?? cell.el;
        const eR = def.elevations![tz]?.[Math.min(def.w - 1, tx + 1)] ?? cell.el;
        const eU = def.elevations![Math.max(0, tz - 1)]?.[tx] ?? cell.el;
        const eD = def.elevations![Math.min(def.h - 1, tz + 1)]?.[tx] ?? cell.el;

        const mesh = new THREE.Mesh(rampGeo, libs.materials.ramp);
        mesh.receiveShadow = true;
        mesh.castShadow = true;
        mesh.userData.isMapGround = true;

        const dx = (eR - eL) * ELEV_STEP;
        const dz = (eD - eU) * ELEV_STEP;
        const avgY = ((eL + eR + eU + eD) * 0.25) * ELEV_STEP;
        mesh.position.set(tx, avgY - 0.06, tz);
        if (Math.abs(dx) >= Math.abs(dz) && Math.abs(dx) > 0.05) {
          mesh.rotation.z = Math.atan2(dx * 0.5, 1.0);
        } else if (Math.abs(dz) > 0.05) {
          mesh.rotation.x = -Math.atan2(dz * 0.5, 1.0);
        }
        this.pickables.push(mesh);
        this.staticGroup.add(mesh);

        // Ramp stone base underfill so no underside gap shows
        const baseSupport = new THREE.Mesh(new THREE.BoxGeometry(1.0, Math.max(0.25, avgY + 0.3), 1.0), libs.materials.stoneWall);
        baseSupport.position.set(tx, (avgY - 0.3) / 2, tz);
        baseSupport.receiveShadow = true;
        this.staticGroup.add(baseSupport);
      });
    }

    if (buckets.E.length) {
      const postGeo = new THREE.BoxGeometry(0.18, 0.72, 0.18);
      const railGeo = new THREE.BoxGeometry(1.02, 0.12, 0.12);
      const posts = new THREE.InstancedMesh(postGeo, libs.materials.fence, buckets.E.length);
      const rails = new THREE.InstancedMesh(railGeo, libs.materials.fence, buckets.E.length);
      buckets.E.forEach((cell, i) => {
        _m4.makeTranslation(cell.x, cell.h + 0.36, cell.z);
        posts.setMatrixAt(i, _m4);
        _m4.makeTranslation(cell.x, cell.h + 0.48, cell.z);
        rails.setMatrixAt(i, _m4);
      });
      posts.instanceMatrix.needsUpdate = true;
      rails.instanceMatrix.needsUpdate = true;
      posts.computeBoundingSphere();
      rails.computeBoundingSphere();
      this.staticGroup.add(posts, rails);
    }

    if (buckets.D.length) {
      const reedGeo = new THREE.ConeGeometry(0.08, 0.6, 4);
      const reeds = new THREE.InstancedMesh(reedGeo, libs.materials.reed, buckets.D.length * 2);
      buckets.D.forEach((cell, i) => {
        _m4.makeTranslation(cell.x - 0.18, cell.h + 0.25, cell.z + 0.12);
        reeds.setMatrixAt(i * 2, _m4);
        _m4.makeTranslation(cell.x + 0.2, cell.h + 0.28, cell.z - 0.16);
        reeds.setMatrixAt(i * 2 + 1, _m4);
      });
      reeds.instanceMatrix.needsUpdate = true;
      reeds.computeBoundingSphere();
      this.staticGroup.add(reeds);
    }

    def.trees.forEach((tr) => {
      const tree = libs.buildTree3D(tr.snow, tr.dead);
      const y = tileHeightAt(def, tr.x, tr.z);
      tree.position.set(tr.x, y, tr.z);
      if (tr.scale) tree.scale.setScalar(tr.scale);
      this.staticGroup.add(tree);
    });
    def.rocks.forEach((rk) => {
      const rock = libs.buildRock3D(rk.scale || 1);
      rock.position.set(rk.x, tileHeightAt(def, rk.x, rk.z), rk.z);
      this.staticGroup.add(rock);
    });

    this.rebuildVgBaseStructures(mapState);

    def.gates.forEach((gt) => {
      const portal = libs.buildGatePortal3D();
      portal.position.set(gt.x, tileHeightAt(def, gt.x, gt.z), gt.z);
      portal.traverse((o) => {
        o.userData.pick = { kind: 'gate', id: gt.id } satisfies ScenePickResult;
        this.pickables.push(o);
      });
      this.staticGroup.add(portal);
    });

    mapState.chests.forEach((ch) => {
      const chest = libs.buildChest3D(ch.kind, ch.opened);
      chest.root.position.set(ch.x, tileHeightAt(def, ch.x, ch.z), ch.z);
      chest.root.traverse((o) => {
        o.userData.pick = { kind: 'chest', id: ch.id } satisfies ScenePickResult;
        this.pickables.push(o);
      });
      this.dynamicGroup.add(chest.root);
      this.mapChestModels.set(ch.id, chest);
    });

    this.rebuildMapPois(mapState);

    (mapState.ambushes || []).forEach((amb) => {
      const ring = new THREE.Mesh(
        new THREE.RingGeometry(0.55, 0.85, 18),
        new THREE.MeshBasicMaterial({ color: '#ff4238', transparent: true, opacity: 0.45, side: THREE.DoubleSide })
      );
      ring.rotation.x = -Math.PI / 2;
      ring.position.set(amb.x, tileHeightAt(def, amb.x, amb.z) + 0.06, amb.z);
      ring.visible = false;
      this.dynamicGroup.add(ring);
      this.mapAmbushRings.set(amb.id, ring);
    });

    mapState.npcs.forEach((npc) => {
      const rig = libs.buildActor3D(npc.spriteKey, 1.0);
      rig.root.position.set(npc.x, tileHeightAt(def, npc.x, npc.z), npc.z);
      rig.root.traverse((o) => {
        o.userData.pick = { kind: 'npc', id: npc.id } satisfies ScenePickResult;
        this.pickables.push(o);
      });
      this.dynamicGroup.add(rig.root);
      this.mapNpcRigs.set(npc.id, { rig, facingLeft: false });
    });

    mapState.enemies.forEach((en) => {
      if (en.defeated) return;
      const rig = libs.buildActor3D(en.foeKey, en.boss ? 1.26 : 1.0, false);
      const ring = new THREE.Mesh(
        new THREE.RingGeometry(0.55, 0.72, 18),
        new THREE.MeshBasicMaterial({ color: en.boss ? '#ff3b30' : '#ff7b47', side: THREE.DoubleSide })
      );
      ring.rotation.x = -Math.PI / 2;
      ring.position.y = 0.04;
      rig.root.add(ring);
      rig.root.position.set(en.x, tileHeightAt(def, en.x, en.z), en.z);
      rig.root.traverse((o) => {
        o.userData.pick = { kind: 'enemy', id: en.id } satisfies ScenePickResult;
        this.pickables.push(o);
      });
      this.dynamicGroup.add(rig.root);
      this.mapEnemyRigs.set(en.id, { rig, ring, facingLeft: true });
    });

    def.clashes.forEach((cl) => {
      const ally = libs.buildActor3D(cl.allyKey, 0.92);
      const foe = libs.buildActor3D(cl.foeKey, 0.92, false);
      const y = tileHeightAt(def, cl.x, cl.z);
      ally.root.position.set(cl.x - 0.65, y, cl.z);
      foe.root.position.set(cl.x + 0.65, y, cl.z);
      this.dynamicGroup.add(ally.root, foe.root);
      this.mapClashRigs.push({ ally, foe, x: cl.x, z: cl.z });
    });

    this.mapHeroRig = libs.buildActor3D(mapState.heroPos.key, 1.08);
    this.mapHeroRig.root.position.set(
      mapState.heroPos.x,
      tileHeightAt(def, mapState.heroPos.x, mapState.heroPos.z),
      mapState.heroPos.z
    );
    this.dynamicGroup.add(this.mapHeroRig.root);

    const escorts = [...mapState.partyKeys, ...mapState.troopKeys.slice(0, 6)];
    escorts.forEach((ek) => {
      const fRig = libs.buildActor3D(ek, ek === 'cat' ? 0.78 : 0.9);
      fRig.root.position.copy(this.mapHeroRig!.root.position);
      this.dynamicGroup.add(fRig.root);
      this.mapFollowerRigs.push({ rig: fRig, facingLeft: false });
    });

    this.mapWalkRing = new THREE.Mesh(
      new THREE.RingGeometry(0.32, 0.46, 20),
      new THREE.MeshBasicMaterial({ color: '#64e8ff', side: THREE.DoubleSide })
    );
    this.mapWalkRing.rotation.x = -Math.PI / 2;
    this.mapWalkRing.visible = false;
    this.dynamicGroup.add(this.mapWalkRing);
    this.initTravelIndicators(false);

    this.buildHorizonSilhouettes(def.w * 0.5, -5.5, def.w * 1.1, def.biome !== 'river');
    this.createEmberSystem(def.w * 0.5, def.h * 0.5, def.w, def.h);
    const firstBrazier = def.structures.find((s) => s.kind === 'brazier');
    if (firstBrazier) {
      this.brazierLight.position.set(firstBrazier.x, tileHeightAt(def, firstBrazier.x, firstBrazier.z) + 2.2, firstBrazier.z);
    } else {
      this.brazierLight.position.set(mapState.heroPos.x, 2.5, mapState.heroPos.z);
    }
    this.brazierBaseIntensity = 2.6;
    this.brazierLight.intensity = 2.6;

    const hy = tileHeightAt(def, mapState.heroPos.x, mapState.heroPos.z);
    this.camPos.set(mapState.heroPos.x, hy + 8.8, mapState.heroPos.z + 11.2);
    this.camTarget.set(mapState.heroPos.x, hy + 0.75, mapState.heroPos.z);
  }

  private rebuildMapPois(mapState: RenderMapState) {
    const libs = this.libs!;
    const def = LEVEL_MAPS[mapState.mapId];
    this.mapPoiModels.forEach((rec) => this.dynamicGroup.remove(rec.root));
    this.mapPoiModels.clear();

    (mapState.mapPois || []).forEach((poi) => {
      const m = libs.buildMapPoi3D(poi.kind, poi.resolved);
      m.position.set(poi.x, tileHeightAt(def, poi.x, poi.z), poi.z);
      m.traverse((o) => {
        o.userData.pick = { kind: 'mapPoi', id: poi.id } satisfies ScenePickResult;
        this.pickables.push(o);
      });
      this.dynamicGroup.add(m);
      this.mapPoiModels.set(poi.id, { root: m, resolved: poi.resolved });
    });
  }

  private rebuildVgBaseStructures(mapState: RenderMapState) {
    const libs = this.libs!;
    const def = LEVEL_MAPS[mapState.mapId];
    this.mapStructureGroups.forEach((grp) => this.staticGroup.remove(grp));
    this.mapStructureGroups.clear();

    def.structures.forEach((st) => {
      const lv = st.baseBuilding && mapState.baseUnlocked ? mapState.baseLevels[st.baseBuilding] || 1 : 1;
      const isLiberatedCot = st.kind === 'burned_cottage' && mapState.mapId === 'vg' && mapState.baseUnlocked;
      const kind = isLiberatedCot ? 'cottage' : st.kind;
      const m = libs.buildStructure3D(kind, {
        burned: isLiberatedCot ? false : st.burned,
        upgradeLv: lv,
        baseBuilding: st.baseBuilding,
        provinceStyle: def.provinceStyle,
      });
      m.position.set(st.x, tileHeightAt(def, st.x, st.z), st.z);
      if (st.rotY && kind !== 'brazier' && kind !== 'banner') m.rotation.y = st.rotY;
      m.traverse((o) => {
        o.userData.pick = { kind: 'structure', id: st.id, baseBuilding: st.baseBuilding } satisfies ScenePickResult;
        this.pickables.push(o);
      });
      this.staticGroup.add(m);
      this.mapStructureGroups.set(st.id, m);
    });

    if (mapState.mapId === 'vg' && mapState.baseUnlocked) {
      BASTION_PLOTS.forEach((plot) => {
        const plLv = mapState.bastionPlots?.[plot.key] || 0;
        const pm = libs.buildBastionPlot3D(plot.key, plLv);
        pm.position.set(plot.x, tileHeightAt(def, plot.x, plot.z), plot.z);
        pm.traverse((o) => {
          o.userData.pick = { kind: 'bastionPlot', plotKey: plot.key } satisfies ScenePickResult;
          this.pickables.push(o);
        });
        this.staticGroup.add(pm);
        this.mapStructureGroups.set(`plot_${plot.key}`, pm);
      });
    }
  }

  private worldTileCharAt(gx: number, gy: number): string {
    const ix = Math.max(0, Math.min(WW - 1, Math.round(gx)));
    const iy = Math.max(0, Math.min(WH - 1, Math.round(gy)));
    return this.worldTerrainGrid[iy]?.[ix] || '~';
  }

  private worldElevationAt(gx: number, gy: number): number {
    // Flatten plateaus cleanly beneath cities & frontier sites
    for (const c of CITIES) {
      const cx = c.x + c.w / 2;
      const cy = c.y + c.h / 2;
      if (Math.hypot(gx - cx, gy - cy) < Math.max(c.w, c.h) * 0.68) {
        return c.port ? 0.36 : 0.46;
      }
    }
    const baseHeight = (ch: string): number => {
      if (ch === '~') return -0.72;
      if (ch === 's' || ch === 'd') return 0.22;
      if (ch === 'w') return 0.14;
      if (ch === 'r' || ch === 'b' || ch === 'G') return 0.38;
      if (ch === 'f' || ch === 'C') return 0.38;
      if (ch === 't') return 0.54 + Math.sin(gx * 0.42 + gy * 0.35) * 0.12;
      if (ch === 'W' || ch === 'U') return 0.52;
      if (ch === 'm') {
        const ridge = Math.abs(Math.sin(gx * 0.56) * Math.cos(gy * 0.5)) * 1.55;
        return 2.15 + ridge;
      }
      return 0.34 + Math.sin(gx * 0.25) * Math.cos(gy * 0.22) * 0.07;
    };

    const hC = baseHeight(this.worldTileCharAt(gx, gy));
    const hL = baseHeight(this.worldTileCharAt(gx - 1, gy));
    const hR = baseHeight(this.worldTileCharAt(gx + 1, gy));
    const hU = baseHeight(this.worldTileCharAt(gx, gy - 1));
    const hD = baseHeight(this.worldTileCharAt(gx, gy + 1));
    return hC * 0.58 + (hL + hR + hU + hD) * 0.105;
  }

  private createWorldCanvasTexture(world: RenderWorldState): THREE.CanvasTexture {
    const texW = 1600;
    const texH = 1040;
    const c = document.createElement('canvas');
    c.width = texW;
    c.height = texH;
    const ctx = c.getContext('2d')!;
    const cellW = texW / WW;
    const cellH = texH / WH;

    const palette: Record<string, string> = {
      '.': '#294522',
      t: '#1a381b',
      m: '#393e4a',
      '~': '#0f3f5e',
      s: '#7d6b48',
      r: '#6b533b',
      b: '#543822',
      C: '#4a4e59',
      W: '#434854',
      U: '#2b2f38',
      G: '#8a6627',
      f: '#424f24',
      d: '#453e25',
      w: '#23361c',
      h: '#4a4033',
    };

    for (let y = 0; y < WH; y++) {
      for (let x = 0; x < WW; x++) {
        const ch = this.worldTerrainGrid[y]?.[x] || '.';
        let col = palette[ch] || '#294522';
        if (ch === 'm' && (y < 30 || ((x * 7 + y * 3) % 11 === 0))) {
          col = '#6f7e8f';
        }
        ctx.fillStyle = col;
        ctx.fillRect(Math.floor(x * cellW), Math.floor(y * cellH), Math.ceil(cellW), Math.ceil(cellH));

        // Crisp road highlights & stormy coastal surf
        if (ch === 'r') {
          ctx.fillStyle = '#85694b';
          ctx.fillRect(Math.floor(x * cellW + 2), Math.floor(y * cellH + 2), Math.max(2, Math.ceil(cellW - 4)), Math.max(2, Math.ceil(cellH - 4)));
        } else if (ch === '~') {
          const nearLand =
            this.worldTileCharAt(x + 1, y) !== '~' ||
            this.worldTileCharAt(x - 1, y) !== '~' ||
            this.worldTileCharAt(x, y + 1) !== '~' ||
            this.worldTileCharAt(x, y - 1) !== '~';
          if (nearLand) {
            ctx.fillStyle = '#256c8f';
            ctx.fillRect(Math.floor(x * cellW), Math.floor(y * cellH), Math.ceil(cellW), Math.ceil(cellH));
          }
        }
      }
    }

    // Draw closed Province Borders & regional territory tinting directly on the 3D terrain canvas
    PROVINCE_BORDERS.forEach((reg) => {
      const unlocked = world.playerRank >= reg.minRank && (reg.id !== 'greywatch_highlands' || !world.cityStates[4]?.locked);
      ctx.save();
      ctx.beginPath();
      reg.points.forEach(([px, py], idx) => {
        const tx = px * cellW;
        const ty = py * cellH;
        if (idx === 0) ctx.moveTo(tx, ty);
        else ctx.lineTo(tx, ty);
      });
      ctx.closePath();
      ctx.fillStyle = unlocked ? reg.tint : 'rgba(18, 12, 18, 0.24)';
      ctx.fill();

      ctx.lineWidth = unlocked ? 4.5 : 3.2;
      ctx.strokeStyle = 'rgba(10, 8, 12, 0.72)';
      ctx.stroke();

      ctx.lineWidth = unlocked ? 2.4 : 1.6;
      ctx.setLineDash(unlocked ? [] : [10, 8]);
      ctx.strokeStyle = unlocked ? reg.color : '#8a5c64';
      ctx.stroke();
      ctx.restore();
    });

    const tex = new THREE.CanvasTexture(c);
    tex.colorSpace = THREE.SRGBColorSpace;
    tex.anisotropy = 4;
    tex.needsUpdate = true;
    this.worldTextures.push(tex);
    return tex;
  }

  private buildWorldScene(world: RenderWorldState) {
    const libs = this.libs!;
    const scaleX = 0.72;
    const scaleZ = 0.72;
    const mapW = WW * scaleX;
    const mapH = WH * scaleZ;

    // Animated Sea Plane covering expanded non-rectangular continent
    const ocean = new THREE.Mesh(
      new THREE.PlaneGeometry(mapW + 140, mapH + 140),
      libs.materials.water
    );
    ocean.rotation.x = -Math.PI / 2;
    ocean.position.y = -0.04;
    ocean.receiveShadow = true;
    this.staticGroup.add(ocean);

    // High-Density 240×160 Sculpted Terrain Mesh + Painted Crisp 1600×1040 CanvasTexture
    const segX = 240;
    const segZ = 160;
    const terrainGeo = new THREE.PlaneGeometry(mapW, mapH, segX, segZ);
    terrainGeo.rotateX(-Math.PI / 2);
    const posAttr = terrainGeo.attributes.position as THREE.BufferAttribute;

    for (let i = 0; i < posAttr.count; i++) {
      const wx = posAttr.getX(i);
      const wz = posAttr.getZ(i);
      const gx = wx / scaleX + WW / 2;
      const gy = wz / scaleZ + WH / 2;
      posAttr.setY(i, this.worldElevationAt(gx, gy));
    }
    terrainGeo.computeVertexNormals();

    const mapTex = this.createWorldCanvasTexture(world);
    const terrainMat = new THREE.MeshStandardMaterial({
      map: mapTex,
      roughness: 0.88,
      metalness: 0.05,
    });
    terrainMat.userData.perRig = true;
    const terrainMesh = new THREE.Mesh(terrainGeo, terrainMat);
    terrainMesh.receiveShadow = true;
    terrainMesh.castShadow = true;
    terrainMesh.userData.isWorldGround = true;
    this.pickables.push(terrainMesh);
    this.staticGroup.add(terrainMesh);

    // Monumental 3D Stone Kingdom Perimeter Walls, Bastion Towers & Gatehouses ('W', 'U', 'G')
    const borderWalls: { x: number; y: number; z: number; rotY: number }[] = [];
    const borderBastions: { x: number; y: number; z: number }[] = [];
    const borderGates: { x: number; y: number; z: number; rotY: number }[] = [];

    for (let gy = 4; gy < WH - 4; gy++) {
      for (let gx = 4; gx < WW - 4; gx++) {
        const ch = this.worldTileCharAt(gx, gy);
        if (ch !== 'W' && ch !== 'U' && ch !== 'G') continue;
        const wx = (gx - WW / 2) * scaleX;
        const wz = (gy - WH / 2) * scaleZ;
        const wy = Math.max(0.28, this.worldElevationAt(gx, gy));
        const dxCenter = gx - WW * 0.5;
        const dyCenter = gy - WH * 0.5;
        const rotY = Math.atan2(dxCenter, dyCenter);
        if (ch === 'W') {
          borderWalls.push({ x: wx, y: wy, z: wz, rotY });
        } else if (ch === 'U') {
          borderBastions.push({ x: wx, y: wy, z: wz });
        } else if (ch === 'G' && (gx + gy) % 2 === 0) {
          borderGates.push({ x: wx, y: wy, z: wz, rotY });
        }
      }
    }

    if (borderWalls.length) {
      const wallSegGeo = new THREE.BoxGeometry(0.95, 1.35, 0.65);
      const wallCapGeo = new THREE.BoxGeometry(1.02, 0.24, 0.78);
      const wallIm = new THREE.InstancedMesh(wallSegGeo, libs.materials.stoneWall, borderWalls.length);
      const capIm = new THREE.InstancedMesh(wallCapGeo, libs.materials.limestoneWall, borderWalls.length);
      wallIm.castShadow = true;
      wallIm.receiveShadow = true;
      borderWalls.forEach((bw, i) => {
        _m4.makeRotationY(bw.rotY);
        _m4.setPosition(bw.x, bw.y + 0.55, bw.z);
        wallIm.setMatrixAt(i, _m4);
        _m4.makeRotationY(bw.rotY);
        _m4.setPosition(bw.x, bw.y + 1.25, bw.z);
        capIm.setMatrixAt(i, _m4);
      });
      wallIm.instanceMatrix.needsUpdate = true;
      capIm.instanceMatrix.needsUpdate = true;
      wallIm.computeBoundingSphere();
      capIm.computeBoundingSphere();
      this.staticGroup.add(wallIm, capIm);
    }

    if (borderBastions.length) {
      const towerGeo = new THREE.CylinderGeometry(0.68, 0.82, 2.25, 8);
      const roofGeo = new THREE.ConeGeometry(0.86, 0.95, 8);
      const towerIm = new THREE.InstancedMesh(towerGeo, libs.materials.basaltWall, borderBastions.length);
      const roofIm = new THREE.InstancedMesh(roofGeo, libs.materials.roofDark, borderBastions.length);
      towerIm.castShadow = true;
      borderBastions.forEach((bb, i) => {
        _m4.makeTranslation(bb.x, bb.y + 1.0, bb.z);
        towerIm.setMatrixAt(i, _m4);
        _m4.makeTranslation(bb.x, bb.y + 2.45, bb.z);
        roofIm.setMatrixAt(i, _m4);
      });
      towerIm.instanceMatrix.needsUpdate = true;
      roofIm.instanceMatrix.needsUpdate = true;
      towerIm.computeBoundingSphere();
      roofIm.computeBoundingSphere();
      this.staticGroup.add(towerIm, roofIm);
    }

    borderGates.forEach((bg) => {
      const gh = libs.buildWorldLandmark3D('gatehouse', true);
      gh.position.set(bg.x, bg.y, bg.z);
      gh.rotation.y = bg.rotY;
      gh.scale.setScalar(0.95);
      this.staticGroup.add(gh);
    });

    // 3D Arched River Bridges wherever WM[y][x] === 'b'
    const bridges: { x: number; y: number; z: number }[] = [];
    for (let gy = 2; gy < WH - 2; gy += 2) {
      for (let gx = 2; gx < WW - 2; gx += 2) {
        if (this.worldTileCharAt(gx, gy) === 'b') {
          bridges.push({
            x: (gx - WW / 2) * scaleX,
            y: 0.34,
            z: (gy - WH / 2) * scaleZ,
          });
        }
      }
    }
    if (bridges.length) {
      const bridgeGeo = new THREE.BoxGeometry(1.5, 0.22, 1.35);
      const im = new THREE.InstancedMesh(bridgeGeo, libs.materials.bridge, bridges.length);
      im.castShadow = true;
      im.receiveShadow = true;
      bridges.forEach((b, i) => {
        _m4.makeTranslation(b.x, b.y, b.z);
        im.setMatrixAt(i, _m4);
      });
      im.instanceMatrix.needsUpdate = true;
      im.computeBoundingSphere();
      this.staticGroup.add(im);
    }

    // Scatter 3D Forests & Mountain Peaks anchored to sculpted elevation
    const greenTrees: { x: number; y: number; z: number; scale: number }[] = [];
    const snowTrees: { x: number; y: number; z: number; scale: number }[] = [];
    const peaks: { x: number; y: number; z: number; scale: number; snowy: boolean }[] = [];

    for (let gy = 3; gy < WH - 3; gy += 3) {
      for (let gx = 3; gx < WW - 3; gx += 3) {
        const ch = this.worldTileCharAt(gx, gy);
        const wx = (gx - WW / 2) * scaleX + Math.sin(gx * 3.1 + gy) * 0.32;
        const wz = (gy - WH / 2) * scaleZ + Math.cos(gy * 2.7 + gx) * 0.32;
        const elev = this.worldElevationAt(gx, gy);
        if (ch === 't') {
          const item = { x: wx, y: elev, z: wz, scale: 0.85 + ((gx * 7 + gy * 13) % 5) * 0.08 };
          if (gy < 28) snowTrees.push(item);
          else greenTrees.push(item);
        } else if (ch === 'm' && (gx + gy) % 2 === 0) {
          peaks.push({
            x: wx,
            y: elev - 0.25,
            z: wz,
            scale: 1.05 + ((gx * 3 + gy * 5) % 4) * 0.24,
            snowy: gy < 32 || elev >= 2.55,
          });
        }
      }
    }

    if (greenTrees.length) {
      const cone = new THREE.ConeGeometry(0.54, 1.45, 6);
      const treeMat = new THREE.MeshStandardMaterial({ color: '#1b3d1e', roughness: 0.9 });
      treeMat.userData.perRig = true;
      const im = new THREE.InstancedMesh(cone, treeMat, greenTrees.length);
      im.castShadow = true;
      greenTrees.forEach((tr, i) => {
        _m4.makeScale(tr.scale, tr.scale, tr.scale);
        _m4.setPosition(tr.x, tr.y + 0.65 * tr.scale, tr.z);
        im.setMatrixAt(i, _m4);
      });
      im.instanceMatrix.needsUpdate = true;
      im.computeBoundingSphere();
      this.staticGroup.add(im);
    }
    if (snowTrees.length) {
      const cone = new THREE.ConeGeometry(0.54, 1.45, 6);
      const im = new THREE.InstancedMesh(cone, libs.materials.snow, snowTrees.length);
      im.castShadow = true;
      snowTrees.forEach((tr, i) => {
        _m4.makeScale(tr.scale, tr.scale, tr.scale);
        _m4.setPosition(tr.x, tr.y + 0.65 * tr.scale, tr.z);
        im.setMatrixAt(i, _m4);
      });
      im.instanceMatrix.needsUpdate = true;
      im.computeBoundingSphere();
      this.staticGroup.add(im);
    }
    if (peaks.length) {
      const peakGeo = new THREE.ConeGeometry(1.1, 2.2, 5);
      const normPeaks = peaks.filter((p) => !p.snowy);
      const snowPeaks = peaks.filter((p) => p.snowy);
      if (normPeaks.length) {
        const im = new THREE.InstancedMesh(peakGeo, libs.materials.cliff, normPeaks.length);
        im.castShadow = true;
        normPeaks.forEach((pk, i) => {
          _m4.makeScale(pk.scale, pk.scale * 1.15, pk.scale);
          _m4.setPosition(pk.x, pk.y + 0.65 * pk.scale, pk.z);
          im.setMatrixAt(i, _m4);
        });
        im.instanceMatrix.needsUpdate = true;
        im.computeBoundingSphere();
        this.staticGroup.add(im);
      }
      if (snowPeaks.length) {
        const im = new THREE.InstancedMesh(peakGeo, libs.materials.snow, snowPeaks.length);
        im.castShadow = true;
        snowPeaks.forEach((pk, i) => {
          _m4.makeScale(pk.scale, pk.scale * 1.22, pk.scale);
          _m4.setPosition(pk.x, pk.y + 0.72 * pk.scale, pk.z);
          im.setMatrixAt(i, _m4);
        });
        im.instanceMatrix.needsUpdate = true;
        im.computeBoundingSphere();
        this.staticGroup.add(im);
      }
    }

    // Natural Medieval Boundary Cairns along Aqualis frontier (replacing floating neon boxes)
    PROVINCE_BORDERS.forEach((b) => {
      b.points.forEach(([px, py]) => {
        const cx = (px - WW / 2) * scaleX;
        const cz = (py - WH / 2) * scaleZ;
        const cy = Math.max(0.24, this.worldElevationAt(px, py));
        const cairn = libs.buildWorldLandmark3D('cairn', world.playerRank >= b.minRank);
        cairn.position.set(cx, cy, cz);
        cairn.scale.setScalar(0.85);
        this.staticGroup.add(cairn);
      });
    });

    // Living Medieval World Landmarks (Gatehouses, Windmills, Wheat Farms, Bridges, Galleys, Lighthouses, Lumber Yards, Oases)
    WORLD_LANDMARKS.forEach((lm) => {
      const lx = (lm.wx - WW / 2) * scaleX;
      const lz = (lm.wy - WH / 2) * scaleZ;
      const unlocked = lm.minRank ? world.playerRank >= lm.minRank : true;
      const ly =
        lm.kind === 'galley'
          ? 0.04
          : lm.kind === 'bridge'
          ? 0.25
          : Math.max(0.24, this.worldElevationAt(lm.wx, lm.wy));
      const mesh = libs.buildWorldLandmark3D(lm.kind, unlocked);
      mesh.position.set(lx, ly, lz);
      if (lm.rotY) mesh.rotation.y = lm.rotY;
      this.staticGroup.add(mesh);
    });

    // Ambient Medieval Supply Caravans gliding softly along the Royal Highway
    [
      { baseWx: 60, wy: RY, span: 10, speed: 0.22 },
      { baseWx: 96, wy: RY, span: 11, speed: 0.18 },
      { baseWx: 118, wy: 56, span: 6, speed: 0.24 },
    ].forEach((cCfg, idx) => {
      const wagon = libs.buildStructure3D('wagon');
      wagon.scale.setScalar(0.55);
      const wx = (cCfg.baseWx - WW / 2) * scaleX;
      const wz = (cCfg.wy - WH / 2) * scaleZ;
      const wy = Math.max(0.32, this.worldElevationAt(cCfg.baseWx, cCfg.wy));
      wagon.position.set(wx, wy, wz);
      this.dynamicGroup.add(wagon);
      this.worldCaravans.push({
        group: wagon,
        baseWx: cCfg.baseWx + idx * 0.5,
        wy: cCfg.wy,
        span: cCfg.span,
        speed: cCfg.speed,
      });
    });

    // Large Multi-Building 3D Provinces & Towns grounded on sculpted plateaus
    CITIES.forEach((c, idx) => {
      const st = world.cityStates[idx];
      const gx = c.x + c.w / 2;
      const gy = c.y + c.h / 2;
      const cx = (gx - WW / 2) * scaleX;
      const cz = (gy - WH / 2) * scaleZ;
      const cy = Math.max(0.24, this.worldElevationAt(gx, gy));
      const cg = libs.buildProvinceComplex3D(c, {
        burning: !!c.burning,
        hasBase: world.hasBase,
      });
      cg.position.set(cx, cy, cz);

      if (st?.siege && !c.burning) {
        const fl = new THREE.Mesh(new THREE.ConeGeometry(0.45, 1.1, 6), libs.materials.flame);
        fl.position.set(0.9, 1.85, 0.6);
        fl.userData.flicker = true;
        cg.add(fl);
      }

      cg.traverse((o) => {
        o.userData.pick = { kind: 'city', index: idx } satisfies ScenePickResult;
        this.pickables.push(o);
      });
      this.staticGroup.add(cg);
      this.worldCityGroups.push(cg);
    });

    // 3D Strategic Kingdom Sites with Regional Province Architecture & Burning Outer Sites
    KINGDOM_SITES.forEach((site, idx) => {
      const gx = site.x + site.w / 2;
      const gy = site.y + site.h / 2;
      const sx = (gx - WW / 2) * scaleX;
      const sz = (gy - WH / 2) * scaleZ;
      const sy = Math.max(0.22, this.worldElevationAt(gx, gy));
      const sg = new THREE.Group();
      sg.position.set(sx, sy, sz);
      const isBurn = !!site.outerBurning;
      const kind = isBurn ? 'burned_cottage' : site.kind === 'camp' ? 'tent' : site.kind === 'fort' ? 'watchtower' : 'cottage';
      const m = libs.buildStructure3D(kind, { provinceStyle: site.provinceStyle, burned: isBurn });
      m.scale.setScalar(site.kind === 'estate' ? 0.84 : 0.72);
      sg.add(m);

      if (isBurn) {
        const fl = new THREE.Mesh(new THREE.ConeGeometry(0.4, 1.1, 5), libs.materials.flame);
        fl.position.set(-0.2, 1.65, 0.1);
        fl.userData.flicker = true;
        sg.add(fl);
      }

      const status = world.siteStatuses[idx];
      const flag = new THREE.Mesh(
        new THREE.BoxGeometry(0.14, 1.5, 0.14),
        libs.materials.woodTimber
      );
      flag.position.set(0.85, 0.75, 0.4);
      const pennant = new THREE.Mesh(
        new THREE.BoxGeometry(0.55, 0.35, 0.08),
        new THREE.MeshBasicMaterial({ color: isBurn || status === 'enemy' ? '#ff5244' : status === 'threat' ? '#f2c14e' : '#4ce07a' })
      );
      pennant.material.userData.perRig = true;
      pennant.position.set(1.12, 1.32, 0.4);
      sg.add(flag, pennant);

      sg.traverse((o) => {
        o.userData.pick = { kind: 'site', index: idx } satisfies ScenePickResult;
        this.pickables.push(o);
      });
      this.staticGroup.add(sg);
      this.worldSiteGroups.push(sg);
    });

    // Daily Province Boss Altars on World Map
    world.dailyBosses.forEach((db) => {
      const dx = (db.wx - WW / 2) * scaleX;
      const dz = (db.wy - WH / 2) * scaleZ;
      const dy = Math.max(0.26, this.worldElevationAt(db.wx, db.wy));
      const dg = new THREE.Group();
      dg.position.set(dx, dy, dz);

      const pedestal = new THREE.Mesh(new THREE.CylinderGeometry(1.1, 1.35, 0.35, 8), libs.materials.darkIron);
      pedestal.position.y = 0.18;
      const crystal = new THREE.Mesh(
        new THREE.OctahedronGeometry(0.55, 0),
        db.defeatedToday ? libs.materials.stoneWall : libs.materials.flame
      );
      crystal.position.y = 1.25;
      crystal.userData.bob = true;
      const ring = new THREE.Mesh(
        new THREE.RingGeometry(1.3, 1.55, 20),
        new THREE.MeshBasicMaterial({
          color: db.defeatedToday ? '#7e8896' : db.unlocked ? '#ff3f38' : '#7a5252',
          side: THREE.DoubleSide,
        })
      );
      ring.material.userData.perRig = true;
      ring.rotation.x = -Math.PI / 2;
      ring.position.y = 0.08;
      dg.add(pedestal, crystal, ring);

      dg.traverse((o) => {
        o.userData.pick = { kind: 'dailyBoss', id: db.id } satisfies ScenePickResult;
        this.pickables.push(o);
      });
      this.staticGroup.add(dg);
    });

    // Dynamic World Surges & Merchant Caravans
    world.worldEvents.forEach((ev) => {
      const ex = (ev.wx - WW / 2) * scaleX;
      const ez = (ev.wy - WH / 2) * scaleZ;
      const ey = Math.max(0.25, this.worldElevationAt(ev.wx, ev.wy));
      const eg = new THREE.Group();
      eg.position.set(ex, ey, ez);

      const beacon = new THREE.Mesh(
        new THREE.OctahedronGeometry(0.45, 0),
        new THREE.MeshBasicMaterial({ color: ev.kind === 'caravan' ? '#6be888' : '#b862ff' })
      );
      beacon.material.userData.perRig = true;
      beacon.position.y = 1.05;
      beacon.userData.bob = true;
      const base = libs.buildStructure3D(ev.kind === 'caravan' ? 'wagon' : 'brazier');
      base.scale.setScalar(0.62);
      eg.add(base, beacon);
      eg.traverse((o) => {
        o.userData.pick = { kind: 'worldEvent', id: ev.id } satisfies ScenePickResult;
        this.pickables.push(o);
      });
      this.staticGroup.add(eg);
    });

    // 3D Kingdom Map Dungeon & 100-Floor Abyssal Tower + Well Landmarks
    (world.worldFeatures || []).forEach((wf) => {
      const fx = (wf.wx - WW / 2) * scaleX;
      const fz = (wf.wy - WH / 2) * scaleZ;
      const fy = Math.max(0.24, this.worldElevationAt(wf.wx, wf.wy));
      const fg = libs.buildWorldSpecial3D(wf.id, wf.unlocked);
      fg.position.set(fx, fy, fz);
      fg.traverse((o) => {
        o.userData.pick = {
          kind: 'worldFeature',
          id: wf.id,
          featureKind: wf.kind,
          targetId: wf.targetId,
        } satisfies ScenePickResult;
        this.pickables.push(o);
      });
      this.staticGroup.add(fg);
    });

    this.worldSelectRing = new THREE.Mesh(
      new THREE.RingGeometry(1.85, 2.35, 24),
      new THREE.MeshBasicMaterial({ color: '#f2c14e', side: THREE.DoubleSide })
    );
    this.worldSelectRing.rotation.x = -Math.PI / 2;
    this.worldSelectRing.position.y = 0.52;
    this.dynamicGroup.add(this.worldSelectRing);

    this.worldMoveRing = new THREE.Mesh(
      new THREE.RingGeometry(0.75, 1.15, 24),
      new THREE.MeshBasicMaterial({ color: '#4ce07a', side: THREE.DoubleSide })
    );
    this.worldMoveRing.rotation.x = -Math.PI / 2;
    this.worldMoveRing.visible = false;
    this.dynamicGroup.add(this.worldMoveRing);
    this.initTravelIndicators(true);

    // Mounted Hero Warhorse reflecting live equipped weapon/helm/armor!
    this.worldHeroRig = libs.buildActor3D(world.heroPos.key, 1.48);
    const hx = (world.heroPos.x - WW / 2) * scaleX;
    const hz = (world.heroPos.y - WH / 2) * scaleZ;
    const hy = Math.max(0.26, this.worldElevationAt(world.heroPos.x, world.heroPos.y));
    this.worldHeroRig.root.position.set(hx, hy, hz);
    this.dynamicGroup.add(this.worldHeroRig.root);

    this.camPos.set(hx, 23, hz + 22);
    this.camTarget.set(hx, hy + 0.4, hz);
  }

  private buildBattleArena(battle: RenderBattleState) {
    const libs = this.libs!;
    const biome = battle.biome;
    const skyMap: Record<LevelMapDef['biome'], [string, string, THREE.Material]> = {
      village: ['#140e19', '#241524', libs.materials.mud],
      river: ['#111521', '#1c2233', libs.materials.mud],
      outskirts: ['#1c0c12', '#2e1319', libs.materials.mud],
      keep: ['#130f1a', '#211829', libs.materials.basaltWall],
      harbor: ['#0f1621', '#1a2433', libs.materials.basaltWall],
      fortress: ['#121824', '#1d2638', libs.materials.basaltWall],
    };
    const [bg, fog, floorMat] = skyMap[biome];
    this.setEnvironmentSky(bg, fog, 26, 78);

    // Grim horizon crags & ruined monoliths behind the dark arena
    this.buildHorizonSilhouettes(0, -10, 32, true);

    // Scorched earth & basalt terrace base
    const baseTerrain = new THREE.Mesh(new THREE.BoxGeometry(38, 1.8, 21), floorMat);
    baseTerrain.position.set(0, -1.04, 0.8);
    baseTerrain.receiveShadow = true;
    baseTerrain.userData.isBattleGround = true;
    this.pickables.push(baseTerrain);
    this.staticGroup.add(baseTerrain);

    // Stepped obsidian & cracked basalt ruin deck under the 7x5 tactical grid
    const stoneDeck = new THREE.Mesh(new THREE.BoxGeometry(27.6, 0.36, 16.2), libs.materials.basaltWall);
    stoneDeck.position.set(0, -0.18, 0);
    stoneDeck.receiveShadow = true;
    stoneDeck.userData.isBattleGround = true;
    this.pickables.push(stoneDeck);
    this.staticGroup.add(stoneDeck);

    // Build 7x5 Interactive Basalt Grid Tiles + High-Contrast Tactical Overlays
    this.battleGridOverlays = [];
    const paverGeo = new THREE.BoxGeometry(3.26, 0.12, 2.56);
    paverGeo.userData.shared = true;
    const overlayGeo = new THREE.PlaneGeometry(3.12, 2.42);
    overlayGeo.rotateX(-Math.PI / 2);
    overlayGeo.userData.shared = true;

    const paverAltA = new THREE.MeshStandardMaterial({ map: libs.textures.basalt, color: '#393240', roughness: 0.88 });
    const paverAltB = new THREE.MeshStandardMaterial({ map: libs.textures.basalt, color: '#29232e', roughness: 0.9 });
    const paverScorch = new THREE.MeshStandardMaterial({ map: libs.textures.burnedPlaster, color: '#452b2d', roughness: 0.92 });
    paverAltA.userData.perRig = true;
    paverAltB.userData.perRig = true;
    paverScorch.userData.perRig = true;

    for (let row = 0; row < BATTLE_GRID_ROWS; row++) {
      const rowArr: THREE.Mesh[] = [];
      for (let col = 0; col < BATTLE_GRID_COLS; col++) {
        const bx = gridColToBx(col);
        const by = gridRowToBy(row);
        const { x, z } = this.battleToWorld(bx, by);
        const isEdgeScorch = (row === 0 || row === BATTLE_GRID_ROWS - 1) && (col + row) % 3 === 0;
        const pMat = isEdgeScorch ? paverScorch : (col + row) % 2 === 0 ? paverAltA : paverAltB;
        const paver = new THREE.Mesh(paverGeo, pMat);
        paver.position.set(x, -0.02, z);
        paver.receiveShadow = true;
        paver.userData.pick = { kind: 'battleTile', col, row } satisfies ScenePickResult;
        this.pickables.push(paver);
        this.staticGroup.add(paver);

        const ovMat = new THREE.MeshBasicMaterial({
          color: '#64748b',
          transparent: true,
          opacity: 0.11,
          side: THREE.DoubleSide,
          depthWrite: false,
        });
        ovMat.userData.perRig = true;
        const ov = new THREE.Mesh(overlayGeo, ovMat);
        ov.position.set(x, 0.055, z);
        ov.userData.pick = { kind: 'battleTile', col, row } satisfies ScenePickResult;
        this.pickables.push(ov);
        this.staticGroup.add(ov);
        rowArr.push(ov);
      }
      this.battleGridOverlays.push(rowArr);
    }

    // Shattered basalt parapets & flaming chaos braziers framing the arena
    const lowStepGeo = new THREE.BoxGeometry(4.2, 0.56, 2.2);
    [-10.2, -5.2, 5.2, 10.2].forEach((sx) => {
      const curb = new THREE.Mesh(lowStepGeo, libs.materials.basaltWall);
      curb.position.set(sx, 0.16, -8.35);
      curb.receiveShadow = true;
      this.staticGroup.add(curb);
    });

    [-13.8, -11.4, 11.4, 13.8].forEach((px, idx) => {
      const pil = libs.buildStructure3D('ruin_pillar');
      pil.position.set(px, 0, -7.8 - (idx % 2) * 1.4);
      pil.scale.setScalar(idx === 0 || idx === 3 ? 1.25 : 0.92);
      this.staticGroup.add(pil);
    });

    [-13.2, 13.2].forEach((bx) => {
      [-5.6, 5.6].forEach((bz) => {
        const br = libs.buildStructure3D('brazier');
        br.position.set(bx, 0, bz);
        this.staticGroup.add(br);
      });
    });

    [-14.6, -12.8, 12.8, 14.6].forEach((tx, idx) => {
      const tr = libs.buildTree3D(biome === 'fortress', true);
      tr.position.set(tx, -0.2, -5.2 - (idx % 2) * 2.1);
      this.staticGroup.add(tr);
    });

    if (biome === 'keep' || biome === 'fortress') {
      [-14.2, 14.2].forEach((bx) => {
        const wall = new THREE.Mesh(new THREE.BoxGeometry(3.4, 3.2, 1.8), libs.materials.basaltWall);
        wall.position.set(bx, 1.5, -8.5);
        wall.castShadow = true;
        this.staticGroup.add(wall);
      });
    }

    // Persistent chaotic embers & brazier glow in every battle
    this.createEmberSystem(0, 0, 28, 16);
    this.brazierLight.position.set(0, 3.2, -4.5);
    this.brazierBaseIntensity = 2.4;
    this.brazierLight.intensity = 2.4;

    battle.pois.forEach((poi) => {
      const model = libs.buildBattlePoi3D(poi.kind);
      const { x, z } = this.battleToWorld(poi.bx, poi.by);
      model.root.position.set(x, 0, z);
      model.root.traverse((o) => {
        o.userData.pick = { kind: 'battlePoi', id: poi.id } satisfies ScenePickResult;
        this.pickables.push(o);
      });
      this.dynamicGroup.add(model.root);
      this.battlePoiModels.set(poi.id, model);
    });

    (battle.objects || []).forEach((obj) => {
      const root = libs.buildInteractiveProp3D(obj.kind, obj.used);
      const { x, z } = this.battleToWorld(obj.bx, obj.by);
      root.position.set(x, 0, z);
      root.traverse((o) => {
        o.userData.pick = { kind: 'battleObject', id: obj.id } satisfies ScenePickResult;
        this.pickables.push(o);
      });
      this.dynamicGroup.add(root);
      this.battleObjectModels.set(obj.id, { root, used: obj.used, kind: obj.kind });
    });

    this.battleMoveRing = new THREE.Mesh(
      new THREE.RingGeometry(0.45, 0.65, 22),
      new THREE.MeshBasicMaterial({ color: '#f5c84c', side: THREE.DoubleSide })
    );
    this.battleMoveRing.rotation.x = -Math.PI / 2;
    this.battleMoveRing.visible = false;
    this.dynamicGroup.add(this.battleMoveRing);

    this.battleAimRing = new THREE.Mesh(
      new THREE.RingGeometry(0.82, 1.0, 28),
      new THREE.MeshBasicMaterial({ color: '#ff8a32', transparent: true, opacity: 0.78, side: THREE.DoubleSide })
    );
    this.battleAimRing.rotation.x = -Math.PI / 2;
    this.battleAimRing.visible = false;
    this.dynamicGroup.add(this.battleAimRing);

    this.camPos.set(0, 9.6, 15.6);
    this.camTarget.set(0, 0.75, -0.3);
  }

  private battleToWorld(bx: number, by: number): { x: number; z: number } {
    return {
      x: ((bx - 159) / 159) * 14.5,
      z: ((by - 107) / 73) * 7.2,
    };
  }

  private worldToBattle(wx: number, wz: number): { bx: number; by: number } {
    return {
      bx: Math.max(4, Math.min(314, (wx / 14.5) * 159 + 159)),
      by: Math.max(34, Math.min(180, (wz / 7.2) * 73 + 107)),
    };
  }

  render(state: SceneRenderState, dt: number) {
    if (!this.renderer || !this.libs || this.contextLost) return;
    this.ensureSceneBuilt(state);
    this.zoomScale = THREE.MathUtils.damp(this.zoomScale, this.targetZoom, 10, dt);
    const t = state.time;

    const camYaw = Math.atan2(this.camPos.x - this.camTarget.x, this.camPos.z - this.camTarget.z);

    this.mapBillboardStatic.forEach((m) => {
      m.rotation.y = camYaw;
      m.rotation.x = -0.14;
    });
    const fireFrame: 0 | 1 = Math.floor(t * 7) % 2 === 1 ? 1 : 0;
    const fireTex = getSprite48Texture('brazier_fire', fireFrame);
    this.mapBrazierSprites.forEach((m) => {
      const mat = m.material as THREE.MeshStandardMaterial;
      if (mat.map !== fireTex) mat.map = fireTex;
    });

    if (this.brazierBaseIntensity > 0) {
      this.brazierLight.intensity =
        this.brazierBaseIntensity + Math.sin(t * 13.5) * 0.45 + Math.cos(t * 23.0) * 0.25;
    }

    if (this.emberGeo) {
      const posAttr = this.emberGeo.getAttribute('position') as THREE.BufferAttribute;
      const arr = posAttr.array as Float32Array;
      const { cx, cz, sx, sz } = this.emberSpan;
      const halfX = sx * 0.5;
      const halfZ = sz * 0.5;
      for (let i = 0; i < this.emberPhases.length; i++) {
        const idx = i * 3;
        const ph = this.emberPhases[i];
        arr[idx] += Math.sin(t * 1.4 + ph) * 0.35 * dt;
        arr[idx + 1] += (0.85 + (i % 3) * 0.22) * dt;
        arr[idx + 2] += Math.cos(t * 1.1 + ph) * 0.28 * dt;
        if (arr[idx + 1] > 5.8) {
          arr[idx + 1] = 0.2;
          arr[idx] = cx + Math.sin(ph * 3.1 + t) * 0.5 * halfX * 1.8;
          arr[idx + 2] = cz + Math.cos(ph * 2.3 + t) * 0.5 * halfZ * 1.8;
        }
      }
      posAttr.needsUpdate = true;
    }

    this.staticGroup.traverse((o) => {
      if (o.userData.flicker) {
        const s = 0.85 + Math.sin(t * 17 + o.id) * 0.22;
        o.scale.set(s, s * 1.15, s);
      }
      if (o.userData.smokeRise) {
        const sr = o.userData.smokeRise as { baseY: number; phase: number };
        const cycle = (t * 0.45 + sr.phase) % 2.4;
        o.position.y = sr.baseY + cycle * 1.35;
        const sc = 0.75 + cycle * 0.45;
        o.scale.setScalar(sc);
      }
      if (o.userData.flickerPool) {
        const s = 0.94 + Math.sin(t * 11 + o.id) * 0.08;
        o.scale.set(s, 1, s);
      }
      if (o.userData.spinZ) o.rotation.z += dt * 1.6;
      if (o.userData.bob) o.position.y = 1.15 + Math.sin(t * 2.5) * 0.16;
      if (o.userData.pulse && (o as THREE.Mesh).material) {
        ((o as THREE.Mesh).material as THREE.MeshBasicMaterial).opacity = 0.35 + Math.sin(t * 3.5) * 0.15;
      }
    });

    if (state.mode === 'intro') {
      if (this.introHero) animateRig(this.introHero, t, false, 0, Math.sin(t * 2.5) > 0.75, camYaw, false);
      this.introAllies.forEach((a, i) => animateRig(a, t, false, i * 0.9, Math.sin(t * 3.1 + i) > 0.8, camYaw, false));
      this.introSlimes.forEach((s, i) => animateRig(s, t, true, i * 1.3, Math.sin(t * 2.9 + i) > 0.72, camYaw, true));
      this.camPos.set(Math.sin(t * 0.22) * 1.8, 4.4, 10.6);
      this.camTarget.set(0, 1.0, 0.2);
    } else if (state.mode === 'menu') {
      this.menuPedestals.forEach((p) => {
        const sel = p.idx === state.menuSelected;
        animateRig(p.rig, t, sel, p.idx, sel && Math.sin(t * 4) > 0.7, camYaw, false);
        p.ring.visible = sel;
        p.ring.scale.setScalar(sel ? 1.05 + Math.sin(t * 5) * 0.06 : 1);
      });
      this.camPos.set(0, 3.9, 9.5);
      this.camTarget.set(0, 1.15, 0);
    } else if (state.mode === 'map' && state.map && this.currentMapDef) {
      this.syncMapFrame(state.map, t, dt, camYaw);
    } else if (state.mode === 'world' && state.world) {
      this.syncWorldFrame(state.world, t, dt, camYaw);
    } else if ((state.mode === 'battle' || state.mode === 'battle_load') && state.battle) {
      this.syncBattleFrame(state.battle, state.mode === 'battle_load', t, dt, camYaw, state.camPulse || 0);
    }

    let sx = 0;
    let sy = 0;
    if (state.shake > 0) {
      sx = (Math.random() - 0.5) * state.shake * 0.095;
      sy = (Math.random() - 0.5) * state.shake * 0.095;
    }

    this.camera.position.set(this.camPos.x + sx, this.camPos.y + sy, this.camPos.z);
    this.camera.lookAt(this.camTarget);

    this.keyLight.position.set(this.camTarget.x + 14, 24, this.camTarget.z + 12);
    this.keyLight.target.position.copy(this.camTarget);
    this.keyLight.target.updateMatrixWorld();

    this.renderer.render(this.scene, this.camera);
  }

  private syncMapFrame(mapState: RenderMapState, t: number, dt: number, camYaw: number) {
    const def = this.currentMapDef!;
    if (this.mapHeroRig) {
      if (this.mapHeroRig.spriteKey !== mapState.heroPos.key) {
        this.mapHeroRig.spriteKey = mapState.heroPos.key;
        this.mapHeroRig.mat.map = getSprite48Texture(mapState.heroPos.key, this.mapHeroRig.currentFrame);
      }

      const hy = tileHeightAt(def, mapState.heroPos.x, mapState.heroPos.z);
      this.mapHeroRig.root.position.set(mapState.heroPos.x, hy, mapState.heroPos.z);
      const sx = Math.sin(mapState.heroPos.rotY);
      if (Math.abs(sx) > 0.15) this.mapHeroFacingLeft = sx < 0;
      animateRig(this.mapHeroRig, t, mapState.heroPos.moving, 0, false, camYaw, this.mapHeroFacingLeft);

      let leadX = mapState.heroPos.x;
      let leadZ = mapState.heroPos.z;
      this.mapFollowerRigs.forEach((fEntry, idx) => {
        const dx = leadX - fEntry.rig.root.position.x;
        const dz = leadZ - fEntry.rig.root.position.z;
        const dist = Math.hypot(dx, dz);
        const want = idx === 0 ? 1.15 : 0.95;
        let moving = false;
        const followSpd = def.w >= 100 ? 11.2 : 5.4;
        if (dist > want) {
          const step = Math.min(dist - want, Math.max(0.02, followSpd * dt));
          fEntry.rig.root.position.x += (dx / dist) * step;
          fEntry.rig.root.position.z += (dz / dist) * step;
          if (Math.abs(dx) > 0.02) fEntry.facingLeft = dx < 0;
          moving = true;
        }
        fEntry.rig.root.position.y = tileHeightAt(def, fEntry.rig.root.position.x, fEntry.rig.root.position.z);
        animateRig(fEntry.rig, t, moving, idx + 1.2, false, camYaw, fEntry.facingLeft);
        leadX = fEntry.rig.root.position.x;
        leadZ = fEntry.rig.root.position.z;
      });
    }

    if (this.mapWalkRing) {
      if (mapState.walkTarget) {
        this.mapWalkRing.visible = true;
        this.mapWalkRing.position.set(
          mapState.walkTarget.x,
          tileHeightAt(def, mapState.walkTarget.x, mapState.walkTarget.z) + 0.05,
          mapState.walkTarget.z
        );
        this.mapWalkRing.scale.setScalar(0.9 + Math.sin(t * 7) * 0.12);
      } else {
        this.mapWalkRing.visible = false;
      }
    }

    mapState.chests.forEach((ch) => {
      const m = this.mapChestModels.get(ch.id);
      if (m) m.lid.rotation.x = ch.opened ? -1.2 : 0;
    });

    mapState.npcs.forEach((npc) => {
      const rec = this.mapNpcRigs.get(npc.id);
      if (!rec) return;
      const dx = mapState.heroPos.x - npc.x;
      if (Math.abs(dx) > 0.25 && Math.hypot(dx, mapState.heroPos.z - npc.z) < 4.5) {
        rec.facingLeft = dx < 0;
      }
      animateRig(rec.rig, t, false, npc.x, false, camYaw, rec.facingLeft);
    });

    mapState.enemies.forEach((en) => {
      const rec = this.mapEnemyRigs.get(en.id);
      if (!rec) return;
      rec.rig.root.visible = !en.defeated;
      if (!en.defeated) {
        const oldX = rec.rig.root.position.x;
        const dx = en.x - oldX;
        if (Math.abs(dx) > 0.002) {
          rec.facingLeft = dx < 0;
        }
        rec.rig.root.position.set(en.x, tileHeightAt(def, en.x, en.z), en.z);
        animateRig(rec.rig, t, true, en.lv, false, camYaw, rec.facingLeft);
      }
    });

    (mapState.ambushes || []).forEach((amb) => {
      const ring = this.mapAmbushRings.get(amb.id);
      if (!ring) return;
      const dist = Math.hypot(amb.x - mapState.heroPos.x, amb.z - mapState.heroPos.z);
      ring.visible = !amb.triggered && (!!mapState.revealedMinimap || dist < 3.6);
      if (ring.visible) ring.scale.setScalar(0.95 + Math.sin(t * 7) * 0.14);
    });

    const libs = this.libs!;
    this.mapClashRigs.forEach((c, idx) => {
      const burst = Math.sin(t * 4.5 + idx) > 0.55;
      animateRig(c.ally, t, false, idx, burst, camYaw, false);
      animateRig(c.foe, t, false, idx + 0.7, !burst, camYaw, true);
    });

    // Live Map Skirmish Enemies (with windup telegraphs & Skeleton Bone Pile state)
    const activeLiveIds = new Set<string>();
    (mapState.liveEnemies || []).forEach((le) => {
      activeLiveIds.add(le.id);
      let rec = this.mapLiveEnemyRigs.get(le.id);
      if (!rec) {
        const rig = libs.buildActor3D(le.foeKey, le.elite ? 1.15 : 0.94, false);
        const ring = new THREE.Mesh(
          new THREE.RingGeometry(0.42, 0.58, 16),
          new THREE.MeshBasicMaterial({ color: le.elite ? '#ff9d3b' : '#f43f5e', side: THREE.DoubleSide })
        );
        ring.material.userData.perRig = true;
        ring.rotation.x = -Math.PI / 2;
        ring.position.y = 0.04;
        const windupRing = new THREE.Mesh(
          new THREE.RingGeometry(0.7, 1.02, 20),
          new THREE.MeshBasicMaterial({ color: '#ff3b30', transparent: true, opacity: 0.72, side: THREE.DoubleSide })
        );
        windupRing.material.userData.perRig = true;
        windupRing.rotation.x = -Math.PI / 2;
        windupRing.position.y = 0.06;
        windupRing.visible = false;
        rig.root.add(ring, windupRing);
        rig.root.traverse((o) => {
          o.userData.pick = { kind: 'liveEnemy', id: le.id } satisfies ScenePickResult;
          this.pickables.push(o);
        });
        this.dynamicGroup.add(rig.root);
        rec = { rig, ring, windupRing, facingLeft: le.facingLeft };
        this.mapLiveEnemyRigs.set(le.id, rec);
      }
      rec.rig.root.visible = true;
      rec.rig.root.position.set(le.x, tileHeightAt(def, le.x, le.z), le.z);
      animateRig(rec.rig, t, !le.bonePile, le.lv + le.x * 0.1, le.windup > 0.65, camYaw, le.facingLeft, le.fl);
      if (le.bonePile) {
        rec.rig.card.scale.y *= 0.42;
        (rec.ring.material as THREE.MeshBasicMaterial).color.set('#cbd5e1');
        rec.windupRing.visible = false;
      } else {
        (rec.ring.material as THREE.MeshBasicMaterial).color.set(le.elite ? '#ff9d3b' : '#f43f5e');
        rec.windupRing.visible = le.windup > 0.02;
        if (rec.windupRing.visible) {
          rec.windupRing.scale.setScalar(0.75 + le.windup * 0.95);
        }
      }
    });
    for (const [id, rec] of this.mapLiveEnemyRigs.entries()) {
      if (!activeLiveIds.has(id)) {
        rec.rig.root.visible = false;
      }
    }

    // Live Map Interactive Props (Slime Nests, Necro Totems, Oil Barrels, Harbor Cannons)
    (mapState.interactables || []).forEach((pr) => {
      let rec = this.mapInteractableModels.get(pr.id);
      if (!rec || rec.resolved !== pr.resolved) {
        if (rec) this.dynamicGroup.remove(rec.root);
        const root = libs.buildInteractiveProp3D(pr.kind, pr.resolved);
        root.position.set(pr.x, tileHeightAt(def, pr.x, pr.z), pr.z);
        root.traverse((o) => {
          o.userData.pick = { kind: 'interactable', id: pr.id } satisfies ScenePickResult;
          this.pickables.push(o);
        });
        this.dynamicGroup.add(root);
        rec = { root, resolved: pr.resolved, kind: pr.kind };
        this.mapInteractableModels.set(pr.id, rec);
      }
    });

    // Live Map Skill, SAO Switch & Ultimate OA FX
    this.clearGroup(this.fxGroup);
    (mapState.liveFx || []).forEach((fx) => {
      const fy = tileHeightAt(def, fx.x, fx.z) + 0.14;
      const ring = new THREE.Mesh(
        new THREE.RingGeometry(Math.max(0.2, fx.radius * fx.t * 0.65), Math.max(0.45, fx.radius * (0.35 + fx.t * 0.75)), 24),
        new THREE.MeshBasicMaterial({
          color: fx.color,
          transparent: true,
          opacity: Math.max(0, (1 - fx.t) * 0.9),
          side: THREE.DoubleSide,
          depthWrite: false,
        })
      );
      ring.material.userData.perRig = true;
      ring.rotation.x = -Math.PI / 2;
      ring.position.set(fx.x, fy, fx.z);
      this.fxGroup.add(ring);
      if (fx.kind === 'slash') {
        [-0.45, 0.45].forEach((tilt, idx) => {
          const arc = new THREE.Mesh(
            new THREE.RingGeometry(0.95, 1.85, 18, 1, -1.1, 2.2),
            new THREE.MeshBasicMaterial({
              color: idx === 0 ? fx.color : '#ffffff',
              transparent: true,
              opacity: Math.max(0, (1 - fx.t) * 0.92),
              side: THREE.DoubleSide,
              depthWrite: false,
            })
          );
          arc.material.userData.perRig = true;
          arc.rotation.x = -Math.PI / 2 + tilt * 0.6;
          arc.rotation.z = tilt * 1.1;
          arc.position.set(fx.x, fy + 0.65, fx.z);
          arc.scale.setScalar(0.85 + fx.t * 0.9);
          this.fxGroup.add(arc);
        });
      }
      if (fx.kind === 'burst' || fx.kind === 'beam') {
        const pillar = new THREE.Mesh(
          new THREE.CylinderGeometry(0.18, fx.radius * 0.32, 3.2 * (1 - fx.t * 0.4), 10),
          new THREE.MeshBasicMaterial({
            color: fx.color,
            transparent: true,
            opacity: Math.max(0, (1 - fx.t) * 0.68),
            depthWrite: false,
          })
        );
        pillar.material.userData.perRig = true;
        pillar.position.set(fx.x, fy + 1.4, fx.z);
        this.fxGroup.add(pillar);
      }
      if (fx.kind === 'switch') {
        const tx = fx.tx ?? fx.x + 1.5;
        const tz = fx.tz ?? fx.z;
        const ty = tileHeightAt(def, tx, tz) + 0.4;
        const dx = tx - fx.x;
        const dz = tz - fx.z;
        const dist = Math.max(0.5, Math.hypot(dx, dz));
        const yaw = Math.atan2(dx, dz);
        [-0.22, 0.22].forEach((off, idx) => {
          const beam = new THREE.Mesh(
            new THREE.BoxGeometry(0.16, 0.16, dist),
            new THREE.MeshBasicMaterial({
              color: idx === 0 ? '#5ce1ff' : '#ffd24a',
              transparent: true,
              opacity: Math.max(0, (1 - fx.t) * 0.92),
              depthWrite: false,
            })
          );
          beam.material.userData.perRig = true;
          beam.position.set((fx.x + tx) * 0.5 + off, (fy + ty) * 0.5 + 0.45, (fx.z + tz) * 0.5);
          beam.rotation.y = yaw + (idx === 0 ? 0.08 : -0.08);
          this.fxGroup.add(beam);
        });
        const flash = new THREE.Mesh(
          new THREE.RingGeometry(0.6, fx.radius * 0.95, 22),
          new THREE.MeshBasicMaterial({
            color: '#5ce1ff',
            transparent: true,
            opacity: Math.max(0, (1 - fx.t) * 0.85),
            side: THREE.DoubleSide,
            depthWrite: false,
          })
        );
        flash.material.userData.perRig = true;
        flash.rotation.x = -Math.PI / 2;
        flash.position.set(tx, ty - 0.15, tz);
        this.fxGroup.add(flash);
      }
      if (fx.kind === 'ult') {
        const skyBeam = new THREE.Mesh(
          new THREE.CylinderGeometry(0.45, fx.radius * 0.42, 7.2, 14),
          new THREE.MeshBasicMaterial({
            color: fx.color,
            transparent: true,
            opacity: Math.max(0, (1 - fx.t) * 0.72),
            depthWrite: false,
          })
        );
        skyBeam.material.userData.perRig = true;
        skyBeam.position.set(fx.x, fy + 3.4, fx.z);
        this.fxGroup.add(skyBeam);
        for (let r = 0; r < 3; r++) {
          const halo = new THREE.Mesh(
            new THREE.RingGeometry(0.9 + r * 0.55 + fx.t * 1.4, 1.15 + r * 0.55 + fx.t * 1.4, 28),
            new THREE.MeshBasicMaterial({
              color: r === 1 ? '#ffffff' : fx.color,
              transparent: true,
              opacity: Math.max(0, (1 - fx.t) * 0.9),
              side: THREE.DoubleSide,
              depthWrite: false,
            })
          );
          halo.material.userData.perRig = true;
          halo.rotation.x = -Math.PI / 2 + (r === 0 ? 0 : r === 1 ? 0.35 : -0.35);
          halo.position.set(fx.x, fy + 0.5 + r * 0.9, fx.z);
          this.fxGroup.add(halo);
        }
      }
    });

    if (this.mapHeroRig && mapState.dodgeActive) {
      this.mapHeroRig.card.position.y += 0.28;
    }

    if (this.hoverRing) {
      if (this.hoverPos && !mapState.heroPos.moving) {
        this.hoverRing.visible = true;
        this.hoverRing.position.set(this.hoverPos.x, this.hoverPos.y + 0.04, this.hoverPos.z);
        this.hoverRing.scale.setScalar(0.92 + Math.sin(t * 5) * 0.08);
      } else {
        this.hoverRing.visible = false;
      }
    }

    // Dotted 3D Breadcrumb Trail along active A* path
    const walkPts = mapState.walkPath && mapState.walkPath.length > 0 ? mapState.walkPath : mapState.walkTarget ? [mapState.walkTarget] : [];
    const stride = Math.max(1, Math.ceil(walkPts.length / this.pathDotPool.length));
    let dotIdx = 0;
    for (let i = 0; i < walkPts.length && dotIdx < this.pathDotPool.length; i += stride) {
      const pt = walkPts[i];
      const dot = this.pathDotPool[dotIdx++];
      dot.visible = true;
      dot.position.set(pt.x, tileHeightAt(def, pt.x, pt.z) + 0.06, pt.z);
      const wave = 0.72 + Math.sin(t * 6 - i * 0.55) * 0.2;
      dot.scale.setScalar(wave);
    }
    for (let i = dotIdx; i < this.pathDotPool.length; i++) {
      this.pathDotPool[i].visible = false;
    }

    // Subtle Footstep Dust Puffs during Map March
    this.updateDustParticles(dt, mapState.heroPos.moving, mapState.heroPos.x, tileHeightAt(def, mapState.heroPos.x, mapState.heroPos.z), mapState.heroPos.z, 0.9);

    const hy = tileHeightAt(def, mapState.heroPos.x, mapState.heroPos.z);
    if (!this.hasLastHeroWorldPos) {
      this.lastHeroWorldPos.set(mapState.heroPos.x, mapState.heroPos.z);
      this.hasLastHeroWorldPos = true;
    }
    const vx = (mapState.heroPos.x - this.lastHeroWorldPos.x) / Math.max(0.008, dt);
    const vz = (mapState.heroPos.z - this.lastHeroWorldPos.y) / Math.max(0.008, dt);
    this.lastHeroWorldPos.set(mapState.heroPos.x, mapState.heroPos.z);
    const leadAlpha = 1 - Math.exp(-3.8 * dt);
    this.camVelLead.x = THREE.MathUtils.lerp(this.camVelLead.x, THREE.MathUtils.clamp(vx * 0.14, -1.4, 1.4), leadAlpha);
    this.camVelLead.y = THREE.MathUtils.lerp(this.camVelLead.y, THREE.MathUtils.clamp(vz * 0.14, -1.2, 1.2), leadAlpha);
    if (mapState.heroPos.moving) this.panTarget.set(0, 0);
    this.panOffset.lerp(this.panTarget, 1 - Math.exp(-7.5 * dt));

    const zMul = this.zoomScale * this.portraitPull();
    const alpha = 1 - Math.exp(-7 * dt);
    const focusX = mapState.heroPos.x + this.camVelLead.x + this.panOffset.x;
    const focusZ = mapState.heroPos.z + this.camVelLead.y + this.panOffset.y;
    _v3.set(focusX, hy + 0.75, focusZ);
    this.camTarget.lerp(_v3, alpha);
    _v3b.set(focusX, hy + 8.8 * zMul, focusZ + 11.2 * zMul);
    this.camPos.lerp(_v3b, alpha);
  }

  private updateDustParticles(dt: number, emit: boolean, x: number, y: number, z: number, scale: number) {
    if (emit) {
      this.dustSpawnTimer -= dt;
      if (this.dustSpawnTimer <= 0) {
        this.dustSpawnTimer = 0.11;
        const slot = this.dustPool.find((d) => d.life <= 0);
        if (slot) {
          slot.life = slot.maxLife;
          slot.vx = (Math.random() - 0.5) * 0.7 * scale;
          slot.vy = (0.35 + Math.random() * 0.25) * scale;
          slot.vz = (Math.random() - 0.5) * 0.7 * scale;
          slot.mesh.position.set(x + (Math.random() - 0.5) * 0.25 * scale, y + 0.08, z + (Math.random() - 0.5) * 0.25 * scale);
          slot.mesh.scale.setScalar(0.6);
          slot.mesh.visible = true;
        }
      }
    }
    for (let i = 0; i < this.dustPool.length; i++) {
      const p = this.dustPool[i];
      if (p.life <= 0) continue;
      p.life -= dt;
      if (p.life <= 0) {
        p.mesh.visible = false;
        p.mat.opacity = 0;
        continue;
      }
      const prog = 1 - p.life / p.maxLife;
      p.mesh.position.x += p.vx * dt;
      p.mesh.position.y += p.vy * dt;
      p.mesh.position.z += p.vz * dt;
      p.mesh.scale.setScalar(0.6 + prog * 1.1);
      p.mat.opacity = (1 - prog) * 0.36;
    }
  }

  private syncWorldFrame(world: RenderWorldState, t: number, dt: number, camYaw: number) {
    const scaleX = 0.72;
    const scaleZ = 0.72;
    this.worldCaravans.forEach((cv, i) => {
      const gx = cv.baseWx + Math.sin(t * cv.speed + i * 2.1) * cv.span;
      const cx = (gx - WW / 2) * scaleX;
      const cz = (cv.wy - WH / 2) * scaleZ;
      const cy = Math.max(0.32, this.worldElevationAt(gx, cv.wy));
      cv.group.position.set(cx, cy, cz);
      cv.group.rotation.y = Math.cos(t * cv.speed + i * 2.1) >= 0 ? Math.PI / 2 : -Math.PI / 2;
    });
    const hx = (world.heroPos.x - WW / 2) * scaleX;
    const hz = (world.heroPos.y - WH / 2) * scaleZ;
    const hy = Math.max(0.26, this.worldElevationAt(world.heroPos.x, world.heroPos.y));
    if (this.worldHeroRig) {
      if (this.worldHeroRig.spriteKey !== world.heroPos.key) {
        this.worldHeroRig.spriteKey = world.heroPos.key;
        this.worldHeroRig.mat.map = getSprite48Texture(world.heroPos.key, this.worldHeroRig.currentFrame);
      }
      this.worldHeroRig.root.position.set(hx, hy, hz);
      const sx = Math.sin(world.heroPos.rotY);
      if (Math.abs(sx) > 0.15) this.worldHeroFacingLeft = sx < 0;
      animateRig(this.worldHeroRig, t, world.heroPos.traveling, 0, false, camYaw, this.worldHeroFacingLeft);
    }
    if (this.worldSelectRing) {
      let sgx = 0;
      let sgy = 0;
      if (world.selectedSiteIdx !== null && KINGDOM_SITES[world.selectedSiteIdx]) {
        const s = KINGDOM_SITES[world.selectedSiteIdx];
        sgx = s.x + s.w / 2;
        sgy = s.y + s.h / 2;
      } else {
        const c = CITIES[world.selectedCityIdx] || CITIES[8];
        sgx = c.x + c.w / 2;
        sgy = c.y + c.h / 2;
      }
      const sx = (sgx - WW / 2) * scaleX;
      const sz = (sgy - WH / 2) * scaleZ;
      const sy = Math.max(0.32, this.worldElevationAt(sgx, sgy) + 0.14);
      this.worldSelectRing.position.set(sx, sy, sz);
      this.worldSelectRing.scale.setScalar(1 + Math.sin(t * 5) * 0.1);
    }
    if (this.worldMoveRing) {
      if (world.walkTarget) {
        const mx = (world.walkTarget.x - WW / 2) * scaleX;
        const mz = (world.walkTarget.y - WH / 2) * scaleZ;
        const my = Math.max(0.26, this.worldElevationAt(world.walkTarget.x, world.walkTarget.y) + 0.12);
        this.worldMoveRing.visible = true;
        this.worldMoveRing.position.set(mx, my, mz);
        this.worldMoveRing.scale.setScalar(0.95 + Math.sin(t * 7) * 0.14);
      } else {
        this.worldMoveRing.visible = false;
      }
    }

    if (this.hoverRing) {
      if (this.hoverPos && !world.heroPos.traveling) {
        this.hoverRing.visible = true;
        this.hoverRing.position.set(this.hoverPos.x, this.hoverPos.y + 0.04, this.hoverPos.z);
        this.hoverRing.scale.setScalar(0.92 + Math.sin(t * 5) * 0.08);
      } else {
        this.hoverRing.visible = false;
      }
    }

    // Dotted 3D Route Trail on Kingdom Map
    if (world.walkTarget) {
      const tx = (world.walkTarget.x - WW / 2) * scaleX;
      const tz = (world.walkTarget.y - WH / 2) * scaleZ;
      const dist = Math.hypot(tx - hx, tz - hz);
      const count = Math.min(this.pathDotPool.length, Math.max(2, Math.floor(dist / 2.2)));
      for (let i = 0; i < this.pathDotPool.length; i++) {
        const dot = this.pathDotPool[i];
        if (i < count) {
          const frac = (i + 1) / (count + 1);
          const gx = THREE.MathUtils.lerp(world.heroPos.x, world.walkTarget.x, frac);
          const gy = THREE.MathUtils.lerp(world.heroPos.y, world.walkTarget.y, frac);
          const wx = (gx - WW / 2) * scaleX;
          const wz = (gy - WH / 2) * scaleZ;
          const wy = Math.max(0.26, this.worldElevationAt(gx, gy) + 0.1);
          dot.visible = true;
          dot.position.set(wx, wy, wz);
          dot.scale.setScalar(0.75 + Math.sin(t * 6 - i * 0.6) * 0.18);
        } else {
          dot.visible = false;
        }
      }
    } else {
      for (let i = 0; i < this.pathDotPool.length; i++) {
        this.pathDotPool[i].visible = false;
      }
    }

    this.updateDustParticles(dt, world.heroPos.traveling, hx, hy, hz, 1.9);

    if (!this.hasLastHeroWorldPos) {
      this.lastHeroWorldPos.set(hx, hz);
      this.hasLastHeroWorldPos = true;
    }
    const vx = (hx - this.lastHeroWorldPos.x) / Math.max(0.008, dt);
    const vz = (hz - this.lastHeroWorldPos.y) / Math.max(0.008, dt);
    this.lastHeroWorldPos.set(hx, hz);
    const leadAlpha = 1 - Math.exp(-3.4 * dt);
    this.camVelLead.x = THREE.MathUtils.lerp(this.camVelLead.x, THREE.MathUtils.clamp(vx * 0.18, -2.5, 2.5), leadAlpha);
    this.camVelLead.y = THREE.MathUtils.lerp(this.camVelLead.y, THREE.MathUtils.clamp(vz * 0.18, -2.2, 2.2), leadAlpha);
    if (world.heroPos.traveling) this.panTarget.set(0, 0);
    this.panOffset.lerp(this.panTarget, 1 - Math.exp(-6.5 * dt));

    const zMul = this.zoomScale * this.portraitPull();
    const alpha = 1 - Math.exp(-5.5 * dt);
    const focusX = hx + this.camVelLead.x + this.panOffset.x;
    const focusZ = hz + this.camVelLead.y + this.panOffset.y;
    _v3.set(focusX, hy + 0.4, focusZ);
    this.camTarget.lerp(_v3, alpha);
    _v3b.set(focusX, 23 * zMul, focusZ + 22 * zMul);
    this.camPos.lerp(_v3b, alpha);
  }

  private syncBattleFrame(
    battle: RenderBattleState,
    isLoading: boolean,
    t: number,
    dt: number,
    camYaw: number,
    camPulse: number
  ) {
    const libs = this.libs!;
    const activeIds = new Set<number>();

    battle.squads.forEach((sq) => {
      if (sq.mem <= 0) return;
      activeIds.add(sq.id);
      let entry = this.battleSquadRigs.get(sq.id);
      if (!entry) {
        const group = new THREE.Group();
        const ring = new THREE.Mesh(
          new THREE.RingGeometry(0.7, 0.92, 20),
          new THREE.MeshBasicMaterial({
            color: sq.team === 'p' ? '#f2c14e' : '#ff4d40',
            side: THREE.DoubleSide,
          })
        );
        ring.rotation.x = -Math.PI / 2;
        ring.position.y = 0.04;
        group.add(ring);

        const dangerRing = new THREE.Mesh(
          new THREE.RingGeometry(0.4, 2.3, 28),
          new THREE.MeshBasicMaterial({
            color: '#ff2b2b',
            transparent: true,
            opacity: 0.45,
            side: THREE.DoubleSide,
            depthWrite: false,
          })
        );
        dangerRing.rotation.x = -Math.PI / 2;
        dangerRing.position.y = 0.05;
        dangerRing.visible = false;
        group.add(dangerRing);

        const members: ActorRig[] = [];
        const showCount = Math.min(4, Math.max(1, sq.memMax));
        for (let m = 0; m < showCount; m++) {
          const rig = libs.buildActor3D(sq.k, sq.boss ? 1.32 : 0.96, sq.team === 'p');
          const ox = showCount === 1 ? 0 : m % 2 === 0 ? -0.45 : 0.45;
          const oz = showCount <= 2 ? 0 : m < 2 ? -0.42 : 0.42;
          rig.root.position.set(ox, 0, oz);
          rig.root.traverse((o) => {
            o.userData.pick = { kind: 'battleSquad', id: sq.id } satisfies ScenePickResult;
            this.pickables.push(o);
          });
          group.add(rig.root);
          members.push(rig);
        }

        this.dynamicGroup.add(group);
        entry = { group, members, ring, dangerRing };
        this.battleSquadRigs.set(sq.id, entry);
      }

      const { x, z } = this.battleToWorld(sq.x, sq.y);
      const distMove = Math.hypot(x - entry.group.position.x, z - entry.group.position.z);
      if (entry.group.position.lengthSq() < 0.0001 || distMove > 9) {
        entry.group.position.set(x, 0, z);
      } else {
        const lerpAlpha = 1 - Math.exp(-14 * dt);
        entry.group.position.x = THREE.MathUtils.lerp(entry.group.position.x, x, lerpAlpha);
        entry.group.position.z = THREE.MathUtils.lerp(entry.group.position.z, z, lerpAlpha);
      }
      const facingLeft = sq.facing < 0;
      const isTurnActive = battle.activeUnitId != null ? sq.id === battle.activeUnitId : sq.selected;
      entry.ring.visible = isTurnActive || sq.selected || sq.team === 'e';
      if (isTurnActive || sq.selected) entry.ring.scale.setScalar(1.04 + Math.sin(t * 7) * 0.08);
      const ringMat = entry.ring.material as THREE.MeshBasicMaterial;
      if (sq.bonePileTimer && sq.bonePileTimer > 0) ringMat.color.set('#cbd5e1');
      else if (sq.staggerTimer && sq.staggerTimer > 0) ringMat.color.set('#ffe680');
      else if (isTurnActive) ringMat.color.set('#f5c84c');
      else ringMat.color.set(sq.team === 'p' ? '#38bdf8' : '#ef4444');

      if (sq.bossCharge && sq.bossCharge > 0) {
        entry.dangerRing.visible = true;
        entry.dangerRing.scale.setScalar(0.55 + sq.bossCharge * 0.75);
        (entry.dangerRing.material as THREE.MeshBasicMaterial).opacity = 0.35 + Math.sin(t * 24) * 0.2;
      } else {
        entry.dangerRing.visible = false;
      }

      const visibleMembers = Math.min(
        entry.members.length,
        Math.max(1, Math.ceil((sq.mem / Math.max(1, sq.memMax)) * entry.members.length))
      );
      entry.members.forEach((mRig, idx) => {
        mRig.root.visible = idx < visibleMembers;
        if (mRig.root.visible) {
          if (sq.hero && mRig.spriteKey !== sq.k) {
            mRig.spriteKey = sq.k;
            mRig.mat.map = getSprite48Texture(sq.k, mRig.currentFrame);
          }
          animateRig(mRig, t, !isLoading && !(sq.bonePileTimer && sq.bonePileTimer > 0), idx + sq.id, sq.attacking, camYaw, facingLeft, sq.fl);
          if (sq.bonePileTimer && sq.bonePileTimer > 0) {
            mRig.card.scale.y *= 0.42;
          }
        }
      });
    });

    for (const [id, rec] of this.battleSquadRigs.entries()) {
      if (!activeIds.has(id)) {
        this.dynamicGroup.remove(rec.group);
        this.battleSquadRigs.delete(id);
      }
    }

    (battle.objects || []).forEach((obj) => {
      const rec = this.battleObjectModels.get(obj.id);
      if (!rec) return;
      if (rec.used !== obj.used) {
        this.dynamicGroup.remove(rec.root);
        const nextRoot = libs.buildInteractiveProp3D(obj.kind, obj.used);
        const { x, z } = this.battleToWorld(obj.bx, obj.by);
        nextRoot.position.set(x, 0, z);
        nextRoot.traverse((o) => {
          o.userData.pick = { kind: 'battleObject', id: obj.id } satisfies ScenePickResult;
          this.pickables.push(o);
        });
        this.dynamicGroup.add(nextRoot);
        rec.root = nextRoot;
        rec.used = obj.used;
      }
    });

    battle.pois.forEach((poi) => {
      const m = this.battlePoiModels.get(poi.id);
      if (!m) return;
      const mat = m.ring.material as THREE.MeshBasicMaterial;
      const arcMat = m.progressArc.material as THREE.MeshBasicMaterial;
      if (poi.consumed) {
        mat.color.set('#555a60');
        m.progressArc.visible = false;
        m.beacon.visible = false;
      } else if (poi.owner === 'player') {
        mat.color.set('#4ce07a');
        arcMat.color.set('#4ce07a');
        m.progressArc.visible = true;
        m.progressArc.scale.setScalar(1);
        if (poi.kind === 'ballista') {
          const liveEnemies = battle.squads.filter((sq) => sq.team === 'e' && sq.mem > 0);
          if (liveEnemies.length) {
            const nearest = liveEnemies.reduce((a, b) =>
              Math.hypot(b.x - poi.bx, b.y - poi.by) < Math.hypot(a.x - poi.bx, a.y - poi.by) ? b : a
            );
            const pPos = this.battleToWorld(poi.bx, poi.by);
            const ePos = this.battleToWorld(nearest.x, nearest.y);
            m.beacon.rotation.y = Math.atan2(ePos.x - pPos.x, ePos.z - pPos.z);
          } else {
            m.beacon.rotation.y = Math.PI / 2;
          }
        } else {
          m.beacon.rotation.y = t * 2.2;
        }
      } else if (poi.owner === 'enemy') {
        mat.color.set('#ff5244');
        arcMat.color.set('#ff5244');
        m.progressArc.visible = true;
        m.progressArc.scale.setScalar(1);
      } else {
        mat.color.set('#f2c14e');
        if (poi.progress > 2) {
          m.progressArc.visible = true;
          arcMat.color.set('#f2c14e');
          m.progressArc.scale.setScalar(0.32 + (poi.progress / 100) * 0.68);
        } else {
          m.progressArc.visible = false;
        }
        if (poi.kind === 'ballista') {
          m.beacon.rotation.y = Math.sin(t * 0.7) * 0.35 + Math.PI / 2;
        } else {
          m.beacon.rotation.y = t * 0.9;
        }
      }
      m.ring.scale.setScalar(1 + Math.sin(t * 4) * 0.05);
    });

    // Paint 7x5 Tactical Grid Tile Overlays (move, attack, danger telegraph, active turn)
    if (this.battleGridOverlays.length === BATTLE_GRID_ROWS) {
      const moveSet = new Set((battle.moveTiles || []).map((c) => `${c.col},${c.row}`));
      const atkSet = new Set((battle.attackTiles || []).map((c) => `${c.col},${c.row}`));
      const teleSet = new Set((battle.telegraphTiles || []).map((c) => `${c.col},${c.row}`));
      const activeSq = battle.squads.find((s) => s.mem > 0 && s.id === battle.activeUnitId);
      const activeKey =
        activeSq && activeSq.gridCol != null && activeSq.gridRow != null ? `${activeSq.gridCol},${activeSq.gridRow}` : '';
      const selKey = battle.selectedTile ? `${battle.selectedTile.col},${battle.selectedTile.row}` : '';

      for (let r = 0; r < BATTLE_GRID_ROWS; r++) {
        for (let c = 0; c < BATTLE_GRID_COLS; c++) {
          const ov = this.battleGridOverlays[r]?.[c];
          if (!ov) continue;
          const mat = ov.material as THREE.MeshBasicMaterial;
          const k = `${c},${r}`;
          if (teleSet.has(k)) {
            mat.color.set('#ef4444');
            mat.opacity = 0.44 + Math.sin(t * 9) * 0.14;
          } else if (k === selKey) {
            mat.color.set('#fde047');
            mat.opacity = 0.45;
          } else if (atkSet.has(k)) {
            mat.color.set('#f97316');
            mat.opacity = 0.36 + Math.sin(t * 6) * 0.08;
          } else if (moveSet.has(k)) {
            mat.color.set('#38bdf8');
            mat.opacity = 0.35 + Math.sin(t * 5) * 0.07;
          } else if (k === activeKey) {
            mat.color.set('#f5c84c');
            mat.opacity = 0.34;
          } else {
            mat.color.set('#cbd5e1');
            mat.opacity = 0.07;
          }
        }
      }
    }

    if (this.battleMoveRing) {
      if (battle.moveMarker && !isLoading) {
        const { x, z } = this.battleToWorld(battle.moveMarker.x, battle.moveMarker.y);
        this.battleMoveRing.visible = true;
        this.battleMoveRing.position.set(x, 0.06, z);
        this.battleMoveRing.scale.setScalar(0.95 + Math.sin(t * 8) * 0.1);
      } else {
        this.battleMoveRing.visible = false;
      }
    }

    if (this.battleAimRing) {
      if (battle.aimPreview && !isLoading) {
        const { x, z } = this.battleToWorld(battle.aimPreview.bx, battle.aimPreview.by);
        this.battleAimRing.visible = true;
        this.battleAimRing.position.set(x, 0.09, z);
        (this.battleAimRing.material as THREE.MeshBasicMaterial).color.set(battle.aimPreview.color);
        const radWorld = Math.max(1.2, (battle.aimPreview.radius / 159) * 14.5);
        this.battleAimRing.scale.setScalar(radWorld * (0.94 + Math.sin(t * 9) * 0.07));
      } else {
        this.battleAimRing.visible = false;
      }
    }

    this.clearGroup(this.fxGroup);
    let activeFlamePos: THREE.Vector3 | null = null;
    let fxLightCol = '#ff8a32';
    let fxLightStrength = 0;

    // Crimson/Elemental Boss & Mage Ground Warning Telegraphs
    (battle.telegraphs || []).forEach((tg) => {
      const { x, z } = this.battleToWorld(tg.bx, tg.by);
      const rW = Math.max(1.1, (tg.r / 159) * 14.5);
      const outer = new THREE.Mesh(
        new THREE.RingGeometry(rW * 0.88, rW, 28),
        new THREE.MeshBasicMaterial({
          color: tg.color,
          transparent: true,
          opacity: 0.85,
          side: THREE.DoubleSide,
          depthWrite: false,
        })
      );
      outer.material.userData.perRig = true;
      outer.rotation.x = -Math.PI / 2;
      outer.position.set(x, 0.08, z);

      const inner = new THREE.Mesh(
        new THREE.CircleGeometry(Math.max(0.1, rW * Math.max(0.05, tg.progress)), 24),
        new THREE.MeshBasicMaterial({
          color: tg.color,
          transparent: true,
          opacity: 0.28 + tg.progress * 0.25,
          side: THREE.DoubleSide,
          depthWrite: false,
        })
      );
      inner.material.userData.perRig = true;
      inner.rotation.x = -Math.PI / 2;
      inner.position.set(x, 0.07, z);
      this.fxGroup.add(outer, inner);
    });

    battle.projs.forEach((pr) => {
      const p0 = this.battleToWorld(pr.x, pr.y);
      const p1 = this.battleToWorld(pr.tx, pr.ty);
      const px = THREE.MathUtils.lerp(p0.x, p1.x, pr.t);
      const pz = THREE.MathUtils.lerp(p0.z, p1.z, pr.t);
      const py = 0.95 + Math.sin(pr.t * Math.PI) * (pr.size >= 4 ? 2.4 : 0.75);
      const m = new THREE.Mesh(
        new THREE.SphereGeometry(pr.size >= 4 ? 0.32 : 0.14, 8, 6),
        new THREE.MeshBasicMaterial({ color: pr.color })
      );
      m.position.set(px, py, pz);
      this.fxGroup.add(m);
    });

    // Overacting 3D Multi-Layered Skill & Impact Spectacles!
    battle.fx.forEach((fx) => {
      const s0 = this.battleToWorld(fx.sx, fx.sy);
      const s1 = this.battleToWorld(fx.tx, fx.ty);

      if (fx.kind === 'slash' || fx.kind === 'aegis') {
        const isAegis = fx.kind === 'aegis';
        const angle = -Math.atan2(s1.z - s0.z, s1.x - s0.x);
        // Twin crossed shockwave crescents
        [-0.35, 0.35].forEach((tilt, idx) => {
          const ring = new THREE.Mesh(
            new THREE.RingGeometry(1.15, 2.35, 20, 1, isAegis ? 0 : -1.05, isAegis ? Math.PI * 2 : 2.1),
            new THREE.MeshBasicMaterial({
              color: isAegis ? (idx === 0 ? '#78d4ff' : '#ffd866') : idx === 0 ? '#ffe066' : '#ff5b42',
              transparent: true,
              opacity: Math.max(0, 1 - fx.t),
              side: THREE.DoubleSide,
            })
          );
          ring.rotation.x = -Math.PI / 2 + tilt * 0.45;
          if (!isAegis) ring.rotation.z = angle + tilt * 0.5;
          ring.position.set(isAegis ? s0.x : s1.x, 0.85 + idx * 0.2, isAegis ? s0.z : s1.z);
          ring.scale.setScalar(0.85 + fx.t * (isAegis ? 1.6 : 1.45));
          this.fxGroup.add(ring);
        });
        if (isAegis) {
          const dome = new THREE.Mesh(
            new THREE.SphereGeometry(1.2 + fx.t * 2.1, 14, 10),
            new THREE.MeshBasicMaterial({ color: '#6be0ff', transparent: true, opacity: 0.38 * (1 - fx.t), wireframe: true })
          );
          dome.position.set(s0.x, 0.8, s0.z);
          this.fxGroup.add(dome);
        }
        fxLightCol = isAegis ? '#68d4ff' : '#ffb84d';
        fxLightStrength = 5.2;
        activeFlamePos = new THREE.Vector3(isAegis ? s0.x : s1.x, 1.4, isAegis ? s0.z : s1.z);
      } else if (fx.kind === 'fireball') {
        if (fx.t < 0.4) {
          const k = fx.t / 0.4;
          const curX = THREE.MathUtils.lerp(s0.x, s1.x, k);
          const curZ = THREE.MathUtils.lerp(s0.z, s1.z, k);
          const curY = 1.6 + Math.sin(k * Math.PI) * 3.8;
          const meteor = new THREE.Mesh(new THREE.SphereGeometry(0.72, 12, 10), libs.materials.flame);
          meteor.position.set(curX, curY, curZ);
          this.fxGroup.add(meteor);
          // Ember trail orbs
          for (let tr = 1; tr <= 3; tr++) {
            const tk = Math.max(0, k - tr * 0.08);
            const orb = new THREE.Mesh(
              new THREE.SphereGeometry(0.45 - tr * 0.09, 8, 6),
              new THREE.MeshBasicMaterial({ color: tr === 1 ? '#ff9c38' : '#ff4520', transparent: true, opacity: 0.8 })
            );
            orb.position.set(
              THREE.MathUtils.lerp(s0.x, s1.x, tk),
              1.6 + Math.sin(tk * Math.PI) * 3.8,
              THREE.MathUtils.lerp(s0.z, s1.z, tk)
            );
            this.fxGroup.add(orb);
          }
          activeFlamePos = meteor.position.clone();
        } else {
          const k = (fx.t - 0.4) / 0.6;
          // Core blast sphere + expanding shockwave ring + 4 flame geyser pillars
          const blast = new THREE.Mesh(
            new THREE.SphereGeometry(1.5 + k * 3.6, 14, 12),
            new THREE.MeshBasicMaterial({ color: '#ff6a1a', transparent: true, opacity: 0.9 * (1 - k) })
          );
          blast.position.set(s1.x, 0.8, s1.z);
          const wave = new THREE.Mesh(
            new THREE.RingGeometry(0.8 + k * 2.8, 1.4 + k * 3.8, 28),
            new THREE.MeshBasicMaterial({ color: '#ffd052', transparent: true, opacity: 0.9 * (1 - k), side: THREE.DoubleSide })
          );
          wave.rotation.x = -Math.PI / 2;
          wave.position.set(s1.x, 0.14, s1.z);
          this.fxGroup.add(blast, wave);

          for (let g = 0; g < 4; g++) {
            const ang = (g * Math.PI) / 2 + k * 1.4;
            const spire = new THREE.Mesh(
              new THREE.ConeGeometry(0.45, 2.8 * (1 - k * 0.4), 6),
              new THREE.MeshBasicMaterial({ color: '#ff962e', transparent: true, opacity: 0.85 * (1 - k) })
            );
            spire.position.set(s1.x + Math.cos(ang) * (1.2 + k * 1.6), 1.2 * (1 - k * 0.4), s1.z + Math.sin(ang) * (1.2 + k * 1.6));
            this.fxGroup.add(spire);
          }
          activeFlamePos = blast.position.clone();
        }
        fxLightCol = '#ff6a22';
        fxLightStrength = 7.5;
      } else if (fx.kind === 'lightning') {
        // Multi-segment jagged sky-fork lightning + electric floor shockwave
        const boltColor = '#8ef5ff';
        for (let b = 0; b < 3; b++) {
          const offX = (b - 1) * 0.55;
          const offZ = (b % 2 === 0 ? 1 : -1) * 0.35;
          const bolt = new THREE.Mesh(
            new THREE.CylinderGeometry(0.11, 0.36, 6.2, 6),
            new THREE.MeshBasicMaterial({ color: b === 1 ? '#ffffff' : boltColor, transparent: true, opacity: 0.95 * (1 - fx.t) })
          );
          bolt.position.set(s1.x + offX, 3.1, s1.z + offZ);
          bolt.rotation.z = (b - 1) * 0.16;
          this.fxGroup.add(bolt);
        }
        const ring = new THREE.Mesh(
          new THREE.RingGeometry(0.6 + fx.t * 2.2, 1.1 + fx.t * 2.6, 24),
          new THREE.MeshBasicMaterial({ color: boltColor, transparent: true, opacity: 1 - fx.t, side: THREE.DoubleSide })
        );
        ring.rotation.x = -Math.PI / 2;
        ring.position.set(s1.x, 0.12, s1.z);
        this.fxGroup.add(ring);
        fxLightCol = '#7aefff';
        fxLightStrength = 7.0;
        activeFlamePos = new THREE.Vector3(s1.x, 1.6, s1.z);
      } else if (fx.kind === 'volley') {
        // 20+ rapid-fire arcing/raining arrows with ground burst ring
        for (let i = 0; i < 20; i++) {
          const drop = new THREE.Mesh(
            new THREE.CylinderGeometry(0.035, 0.045, 0.95, 5),
            new THREE.MeshBasicMaterial({ color: i % 3 === 0 ? '#ffffff' : '#ffe678' })
          );
          const ox = Math.sin(i * 1.93) * 2.15;
          const oz = Math.cos(i * 2.37) * 1.65;
          const delay = (i % 5) * 0.08;
          const localT = Math.max(0, Math.min(1, (fx.t - delay) / (1 - delay)));
          drop.position.set(s1.x + ox, Math.max(0.25, 6.4 * (1 - localT)), s1.z + oz);
          drop.rotation.z = -0.22;
          this.fxGroup.add(drop);
        }
        const zoneRing = new THREE.Mesh(
          new THREE.RingGeometry(1.7, 2.25, 24),
          new THREE.MeshBasicMaterial({ color: '#ffd966', transparent: true, opacity: 0.75 * (1 - fx.t), side: THREE.DoubleSide })
        );
        zoneRing.rotation.x = -Math.PI / 2;
        zoneRing.position.set(s1.x, 0.1, s1.z);
        this.fxGroup.add(zoneRing);
      } else if (fx.kind === 'backstab') {
        for (let s = 0; s < 3; s++) {
          const dash = new THREE.Mesh(
            new THREE.ConeGeometry(0.42 + s * 0.18, 2.5, 6),
            new THREE.MeshBasicMaterial({
              color: s === 1 ? '#5be376' : '#c45cff',
              transparent: true,
              opacity: 0.9 * (1 - fx.t),
            })
          );
          dash.rotation.x = Math.PI / 2;
          dash.rotation.z = (s - 1) * 0.45;
          dash.position.set(s1.x, 0.85 + s * 0.18, s1.z);
          this.fxGroup.add(dash);
        }
        fxLightCol = '#b85cff';
        fxLightStrength = 5.0;
        activeFlamePos = new THREE.Vector3(s1.x, 1.2, s1.z);
      } else if (fx.kind === 'warcry') {
        const ring = new THREE.Mesh(
          new THREE.RingGeometry(0.9 + fx.t * 4.8, 1.45 + fx.t * 5.2, 32),
          new THREE.MeshBasicMaterial({ color: '#f2c14e', transparent: true, opacity: 0.9 * (1 - fx.t), side: THREE.DoubleSide })
        );
        ring.rotation.x = -Math.PI / 2;
        ring.position.set(s0.x, 0.15, s0.z);
        const pillar = new THREE.Mesh(
          new THREE.CylinderGeometry(0.55, 0.95, 4.4 * (1 - fx.t * 0.3), 12),
          new THREE.MeshBasicMaterial({ color: '#ffe27a', transparent: true, opacity: 0.48 * (1 - fx.t) })
        );
        pillar.position.set(s0.x, 2.2, s0.z);
        this.fxGroup.add(ring, pillar);
        fxLightCol = '#ffd866';
        fxLightStrength = 6.0;
        activeFlamePos = new THREE.Vector3(s0.x, 1.8, s0.z);
      } else if (fx.kind === 'sao_slash') {
        const angle = -Math.atan2(s1.z - s0.z, s1.x - s0.x);
        // Quadruple SAO Crossing Sword-Skill Crescent Arcs
        [-0.7, -0.25, 0.25, 0.7].forEach((tilt, idx) => {
          const ring = new THREE.Mesh(
            new THREE.RingGeometry(1.1 + idx * 0.16, 2.3 + idx * 0.2, 22, 1, -1.25, 2.5),
            new THREE.MeshBasicMaterial({
              color: idx % 2 === 0 ? '#6ee7ff' : '#ffd257',
              transparent: true,
              opacity: Math.max(0, 1 - fx.t),
              side: THREE.DoubleSide,
            })
          );
          ring.rotation.x = -Math.PI / 2 + tilt * 0.65;
          ring.rotation.z = angle + tilt * 0.9;
          ring.position.set(s1.x, 0.8 + idx * 0.22, s1.z);
          ring.scale.setScalar(0.95 + fx.t * 1.55);
          this.fxGroup.add(ring);
        });
        const flashStar = new THREE.Mesh(
          new THREE.OctahedronGeometry(0.65 * (1 - fx.t * 0.5), 0),
          new THREE.MeshBasicMaterial({ color: '#ffffff', transparent: true, opacity: Math.max(0, 1 - fx.t) })
        );
        flashStar.position.set(s1.x, 1.15, s1.z);
        flashStar.rotation.y = fx.t * 6;
        this.fxGroup.add(flashStar);
        fxLightCol = '#66e4ff';
        fxLightStrength = 7.2;
        activeFlamePos = new THREE.Vector3(s1.x, 1.4, s1.z);
      } else if (fx.kind === 'sao_switch') {
        const dx = s1.x - s0.x;
        const dz = s1.z - s0.z;
        const dist = Math.max(0.6, Math.hypot(dx, dz));
        const yaw = Math.atan2(dx, dz);
        // Intersecting Twin Switch Dash Beams + Cross Slash
        [-0.25, 0.25].forEach((off, idx) => {
          const ribbon = new THREE.Mesh(
            new THREE.BoxGeometry(0.18, 0.18, dist),
            new THREE.MeshBasicMaterial({
              color: idx === 0 ? '#5ce1ff' : '#ffd24a',
              transparent: true,
              opacity: Math.max(0, (1 - fx.t) * 0.92),
            })
          );
          ribbon.position.set((s0.x + s1.x) * 0.5 + off, 0.95 + (idx === 0 ? 0.18 : -0.18), (s0.z + s1.z) * 0.5);
          ribbon.rotation.y = yaw + (idx === 0 ? 0.08 : -0.08);
          this.fxGroup.add(ribbon);
        });
        [s0, s1].forEach((pt, idx) => {
          const ring = new THREE.Mesh(
            new THREE.RingGeometry(0.75 + fx.t * 1.6, 1.2 + fx.t * 2.0, 24),
            new THREE.MeshBasicMaterial({
              color: idx === 0 ? '#ffd24a' : '#5ce1ff',
              transparent: true,
              opacity: Math.max(0, 1 - fx.t),
              side: THREE.DoubleSide,
            })
          );
          ring.rotation.x = -Math.PI / 2;
          ring.position.set(pt.x, 0.14, pt.z);
          this.fxGroup.add(ring);
        });
        fxLightCol = '#5ce1ff';
        fxLightStrength = 8.0;
        activeFlamePos = new THREE.Vector3((s0.x + s1.x) * 0.5, 1.5, (s0.z + s1.z) * 0.5);
      } else if (fx.kind === 'sao_ult') {
        // Colossal Celestial Ring Array + Orbital Sky Pillar + 8 Energy Lances
        const pillar = new THREE.Mesh(
          new THREE.CylinderGeometry(0.7, 2.2, 8.6 * (1 - fx.t * 0.2), 16),
          new THREE.MeshBasicMaterial({ color: '#ffd24a', transparent: true, opacity: 0.78 * (1 - fx.t) })
        );
        pillar.position.set(s1.x, 4.2, s1.z);
        this.fxGroup.add(pillar);
        for (let r = 0; r < 3; r++) {
          const halo = new THREE.Mesh(
            new THREE.RingGeometry(1.4 + r * 0.85 + fx.t * 2.6, 1.9 + r * 0.85 + fx.t * 2.6, 32),
            new THREE.MeshBasicMaterial({
              color: r === 1 ? '#5ce1ff' : r === 2 ? '#ffffff' : '#ffd24a',
              transparent: true,
              opacity: 0.9 * (1 - fx.t),
              side: THREE.DoubleSide,
            })
          );
          halo.rotation.x = -Math.PI / 2 + (r - 1) * 0.28;
          halo.position.set(s1.x, 0.6 + r * 1.35, s1.z);
          this.fxGroup.add(halo);
        }
        for (let l = 0; l < 8; l++) {
          const ang = (l * Math.PI) / 4 + fx.t * 2.4;
          const lance = new THREE.Mesh(
            new THREE.ConeGeometry(0.32, 3.4, 5),
            new THREE.MeshBasicMaterial({
              color: l % 2 === 0 ? '#5ce1ff' : '#ffd24a',
              transparent: true,
              opacity: 0.92 * (1 - fx.t),
            })
          );
          lance.position.set(s1.x + Math.cos(ang) * (1.2 + fx.t * 3.1), 1.6, s1.z + Math.sin(ang) * (1.2 + fx.t * 3.1));
          lance.rotation.z = -Math.cos(ang) * 0.6;
          lance.rotation.x = Math.sin(ang) * 0.6;
          this.fxGroup.add(lance);
        }
        fxLightCol = '#ffd866';
        fxLightStrength = 9.5;
        activeFlamePos = new THREE.Vector3(s1.x, 2.4, s1.z);
      } else if (fx.kind === 'split' || fx.kind === 'chaos') {
        const col = fx.kind === 'chaos' ? '#b842ff' : '#6be35b';
        const ring = new THREE.Mesh(
          new THREE.RingGeometry(0.6 + fx.t * 2.1, 1.05 + fx.t * 2.5, 22),
          new THREE.MeshBasicMaterial({ color: col, transparent: true, opacity: 0.9 * (1 - fx.t), side: THREE.DoubleSide })
        );
        ring.rotation.x = -Math.PI / 2;
        ring.position.set(s1.x, 0.14, s1.z);
        const burst = new THREE.Mesh(
          new THREE.SphereGeometry(0.6 + fx.t * 1.6, 10, 8),
          new THREE.MeshBasicMaterial({ color: col, transparent: true, opacity: 0.65 * (1 - fx.t) })
        );
        burst.position.set(s1.x, 0.75, s1.z);
        this.fxGroup.add(ring, burst);
        fxLightCol = col;
        fxLightStrength = 4.8;
        activeFlamePos = burst.position.clone();
      }
    });

    if (activeFlamePos) {
      this.fxLight.color.set(fxLightCol);
      this.fxLight.position.copy(activeFlamePos).add(new THREE.Vector3(0, 1.4, 0));
      this.fxLight.intensity = fxLightStrength;
    } else {
      this.fxLight.intensity = 0;
    }

    const zMul = this.zoomScale * this.portraitPull() * (1 - camPulse * 0.11);
    if (isLoading) {
      const p = battle.loadProgress ?? 0;
      const angle = THREE.MathUtils.lerp(-0.55, 0.15, p);
      this.camPos.set(Math.sin(angle) * 18 * zMul, 10.6 * zMul - p * 1.1, Math.cos(angle) * 18 * zMul);
      this.camTarget.set(0, 0.8, -0.3);
    } else {
      const alpha = 1 - Math.exp(-6 * dt);
      _v3.set(0, 0.75, -0.3);
      this.camTarget.lerp(_v3, alpha);
      _v3b.set(0, 9.6 * zMul, 15.6 * zMul);
      this.camPos.lerp(_v3b, alpha);
    }
  }

  projectMarkers(state: SceneRenderState): ProjectedMarker[] {
    if (!this.renderer || !this.container) return [];
    const w = this.container.clientWidth;
    const h = this.container.clientHeight;
    if (w <= 0 || h <= 0) return [];
    const out: ProjectedMarker[] = [];

    const projectVec = (wx: number, wy: number, wz: number): { px: number; py: number } | null => {
      _v3.set(wx, wy, wz);
      _v3.project(this.camera);
      if (_v3.z > 1) return null;
      const px = (_v3.x + 1) * 0.5 * w;
      const py = (1 - _v3.y) * 0.5 * h;
      if (px < -40 || px > w + 40 || py < -30 || py > h + 30) return null;
      return { px, py };
    };

    if (state.mode === 'menu') {
      const labels = ['Swordsman', 'Ranger', 'Mage'];
      const xs = [-3.2, 0, 3.2];
      labels.forEach((lbl, idx) => {
        const pt = projectVec(xs[idx], 2.75, 0);
        if (pt) {
          out.push({
            id: `menu_${idx}`,
            kind: 'menuClass',
            px: pt.px,
            py: pt.py,
            label: `${idx + 1}. ${lbl}`,
            active: idx === state.menuSelected,
          });
        }
      });
    } else if (state.mode === 'map' && state.map && this.currentMapDef) {
      const def = this.currentMapDef;
      const hx = state.map.heroPos.x;
      const hz = state.map.heroPos.z;

      // Clean proximity-filtered markers on Level Map (reduced overlap clutter)
      state.map.npcs.forEach((npc) => {
        const d = Math.hypot(npc.x - hx, npc.z - hz);
        const show = d < 8.5 || (!!npc.questMark && !npc.resolved) || state.map?.nearbyInteractId === npc.id;
        if (!show) return;
        const pt = projectVec(npc.x, tileHeightAt(def, npc.x, npc.z) + 1.95, npc.z);
        if (pt) {
          out.push({
            id: npc.id,
            kind: 'npc',
            px: pt.px,
            py: pt.py,
            label: npc.name,
            mark: npc.resolved ? undefined : npc.questMark,
            active: state.map?.nearbyInteractId === npc.id,
          });
        }
      });

      state.map.enemies.forEach((en) => {
        if (en.defeated) return;
        const d = Math.hypot(en.x - hx, en.z - hz);
        if (!en.boss && d > 8.5 && !state.map?.revealedMinimap) return;
        const pt = projectVec(en.x, tileHeightAt(def, en.x, en.z) + (en.boss ? 2.5 : 1.75), en.z);
        if (pt) {
          out.push({
            id: en.id,
            kind: 'enemy',
            px: pt.px,
            py: pt.py,
            label: en.name,
            lv: en.lv,
            tone: en.boss ? 'boss' : 'even',
          });
        }
      });

      state.map.chests.forEach((ch) => {
        if (ch.opened) return;
        if (Math.hypot(ch.x - hx, ch.z - hz) < 5.5 || state.map?.revealedMinimap) {
          const pt = projectVec(ch.x, tileHeightAt(def, ch.x, ch.z) + 1.2, ch.z);
          if (pt) out.push({ id: ch.id, kind: 'chest', px: pt.px, py: pt.py, label: 'Chest' });
        }
      });

      (state.map.mapPois || []).forEach((poi) => {
        if (poi.resolved) return;
        if (Math.hypot(poi.x - hx, poi.z - hz) < 7.5 || state.map?.revealedMinimap) {
          const pt = projectVec(poi.x, tileHeightAt(def, poi.x, poi.z) + 1.8, poi.z);
          if (pt) {
            out.push({
              id: poi.id,
              kind: 'mapPoi',
              px: pt.px,
              py: pt.py,
              label: poi.name,
              sub: poi.kind,
              active: state.map?.nearbyInteractId === poi.id,
            });
          }
        }
      });

      (state.map.ambushes || []).forEach((amb) => {
        if (amb.triggered) return;
        const d = Math.hypot(amb.x - hx, amb.z - hz);
        if (state.map?.revealedMinimap || d < 3.6) {
          const pt = projectVec(amb.x, tileHeightAt(def, amb.x, amb.z) + 1.5, amb.z);
          if (pt) out.push({ id: amb.id, kind: 'ambush', px: pt.px, py: pt.py, label: amb.title });
        }
      });

      def.gates.forEach((gt) => {
        if (Math.hypot(gt.x - hx, gt.z - hz) < 8.5) {
          const pt = projectVec(gt.x, tileHeightAt(def, gt.x, gt.z) + 2.75, gt.z);
          if (pt) out.push({ id: gt.id, kind: 'gate', px: pt.px, py: pt.py, label: gt.label });
        }
      });

      (state.map.liveEnemies || []).forEach((le) => {
        if (Math.hypot(le.x - hx, le.z - hz) > 11.5 && !state.map?.revealedMinimap) return;
        const pt = projectVec(le.x, tileHeightAt(def, le.x, le.z) + 1.8, le.z);
        if (pt) {
          out.push({
            id: le.id,
            kind: 'liveEnemy',
            px: pt.px,
            py: pt.py,
            label: le.bonePile ? 'Bone Pile' : le.name,
            lv: le.lv,
            hp: le.hp,
            maxHp: le.maxHp,
            windup: le.windup,
            bonePile: le.bonePile,
            elite: le.elite,
          });
        }
      });

      (state.map.interactables || []).forEach((pr) => {
        if (pr.resolved) return;
        if (Math.hypot(pr.x - hx, pr.z - hz) > 10 && !state.map?.revealedMinimap) return;
        const pt = projectVec(pr.x, tileHeightAt(def, pr.x, pr.z) + 1.65, pr.z);
        if (pt) {
          out.push({
            id: pr.id,
            kind: 'interactable',
            px: pt.px,
            py: pt.py,
            label: pr.name,
            sub: pr.kind,
            hp: pr.hp,
            maxHp: pr.maxHp,
            cd: Math.ceil(pr.cd),
          });
        }
      });

      (state.map.livePops || []).slice(-10).forEach((pop) => {
        const pt = projectVec(pop.x, tileHeightAt(def, pop.x, pop.z) + 1.7 + pop.t * 1.1, pop.z);
        if (pt) {
          out.push({
            id: `lpop_${pop.id}`,
            kind: 'pop',
            px: pt.px,
            py: pt.py,
            label: pop.text,
            color: pop.color,
          });
        }
      });
    } else if (state.mode === 'world' && state.world) {
      const scaleX = 0.72;
      const scaleZ = 0.72;
      const hx = state.world.heroPos.x;
      const hy = state.world.heroPos.y;

      CITIES.forEach((c, idx) => {
        if (c.foreign) return;
        const st = state.world!.cityStates[idx];
        const gx = c.x + c.w / 2;
        const gy = c.y + c.h / 2;
        const d = Math.hypot(gx - hx, gy - hy);
        const isSel = state.world!.selectedCityIdx === idx && state.world!.selectedSiteIdx === null;
        if (st?.locked && !st.activeQuest && !isSel && !c.isProvince && d > 85) return;
        const cx = (gx - WW / 2) * scaleX;
        const cz = (gy - WH / 2) * scaleZ;
        const cy = Math.max(0.24, this.worldElevationAt(gx, gy)) + (c.isProvince ? 4.1 : 3.0);
        const pt = projectVec(cx, cy, cz);
        if (pt) {
          const isSkull = !!c.burning;
          out.push({
            id: `city_${idx}`,
            kind: 'city',
            px: pt.px,
            py: pt.py,
            label: st?.name || c.n,
            lv: isSkull || c.cap ? undefined : c.lv,
            tone: isSkull ? 'skull' : c.cap ? 'hero' : 'even',
            mark: st?.activeQuest ? '!' : undefined,
            color: isSkull ? '#ff5a4a' : st?.locked ? '#a0a0aa' : st?.siege ? '#ff7c6e' : st?.cap ? '#76baff' : '#f2c14e',
            active: isSel,
          });
        }
      });

      KINGDOM_SITES.forEach((site, idx) => {
        const gx = site.x + site.w / 2;
        const gy = site.y + site.h / 2;
        const status = state.world!.siteStatuses[idx];
        const isSel = state.world!.selectedSiteIdx === idx;
        const d = Math.hypot(gx - hx, gy - hy);
        // Show site markers cleanly only when selected or close to hero
        if (!isSel && d > 34 && status === 'allied') return;
        if (!isSel && d > 44) return;
        const sx = (gx - WW / 2) * scaleX;
        const sz = (gy - WH / 2) * scaleZ;
        const sy = Math.max(0.22, this.worldElevationAt(gx, gy)) + 2.2;
        const pt = projectVec(sx, sy, sz);
        if (pt) {
          out.push({
            id: `site_${idx}`,
            kind: 'site',
            px: pt.px,
            py: pt.py,
            label: site.n,
            lv: site.outerBurning ? undefined : site.lv,
            tone: site.outerBurning ? 'skull' : 'even',
            color: site.outerBurning || status === 'enemy' ? '#ff8a70' : status === 'threat' ? '#f2c14e' : '#9ae09a',
            active: isSel,
          });
        }
      });

      state.world.dailyBosses.forEach((db) => {
        if (!db.unlocked) return;
        const dx = (db.wx - WW / 2) * scaleX;
        const dz = (db.wy - WH / 2) * scaleZ;
        const dy = Math.max(0.26, this.worldElevationAt(db.wx, db.wy)) + 2.5;
        const pt = projectVec(dx, dy, dz);
        if (pt) {
          out.push({
            id: db.id,
            kind: 'dailyBoss',
            px: pt.px,
            py: pt.py,
            label: db.defeatedToday ? `${db.name} (Done)` : `Daily: ${db.name}`,
            color: db.defeatedToday ? '#8c96a4' : '#ff4d42',
          });
        }
      });

      state.world.worldEvents.forEach((ev) => {
        const ex = (ev.wx - WW / 2) * scaleX;
        const ez = (ev.wy - WH / 2) * scaleZ;
        const ey = Math.max(0.26, this.worldElevationAt(ev.wx, ev.wy)) + 2.3;
        const pt = projectVec(ex, ey, ez);
        if (pt) {
          out.push({
            id: ev.id,
            kind: 'worldEvent',
            px: pt.px,
            py: pt.py,
            label: ev.title,
            color: ev.kind === 'caravan' ? '#6be888' : '#d282ff',
          });
        }
      });

      (state.world.worldFeatures || []).forEach((wf) => {
        const fx = (wf.wx - WW / 2) * scaleX;
        const fz = (wf.wy - WH / 2) * scaleZ;
        const fy = Math.max(0.26, this.worldElevationAt(wf.wx, wf.wy)) + (wf.kind === 'tower' ? 6.2 : 3.7);
        const pt = projectVec(fx, fy, fz);
        if (pt) {
          out.push({
            id: `wf_${wf.id}`,
            kind: 'worldFeature',
            px: pt.px,
            py: pt.py,
            label: wf.name,
            sub: wf.kind === 'tower' ? '100-Floor Spire' : 'Dungeon',
            color: wf.unlocked ? (wf.kind === 'tower' ? '#d88aff' : '#64d2ff') : '#8c96a4',
          });
        }
      });
    } else if ((state.mode === 'battle' || state.mode === 'battle_load') && state.battle) {
      state.battle.pois.forEach((poi) => {
        const { x, z } = this.battleToWorld(poi.bx, poi.by);
        const pt = projectVec(x, 2.75, z);
        if (pt) {
          out.push({
            id: poi.id,
            kind: 'poi',
            px: pt.px,
            py: pt.py,
            label: poi.name,
            sub: poi.owner === 'player' ? `Held · ${poi.buffText}` : poi.buffText,
            progress: poi.progress,
            color: poi.consumed ? '#9aa0a6' : poi.owner === 'player' ? '#4ce07a' : poi.owner === 'enemy' ? '#ff6a5e' : '#f2c14e',
          });
        }
      });

      (state.battle.objects || []).forEach((obj) => {
        if (obj.used) return;
        const { x, z } = this.battleToWorld(obj.bx, obj.by);
        const pt = projectVec(x, 1.9, z);
        if (pt) {
          out.push({
            id: obj.id,
            kind: 'battleObject',
            px: pt.px,
            py: pt.py,
            label: obj.name,
            sub: obj.cd > 0 ? `Reload ${Math.ceil(obj.cd)}s` : obj.kind === 'barrel' ? 'Click: Ignite!' : 'Click: Fire!',
            cd: Math.ceil(obj.cd),
            color: obj.kind === 'barrel' ? '#ff7847' : '#ffe680',
          });
        }
      });

      state.battle.squads.forEach((sq) => {
        if (sq.mem <= 0 && !(sq.bonePileTimer && sq.bonePileTimer > 0)) return;
        const { x, z } = this.battleToWorld(sq.x, sq.y);
        const pt = projectVec(x, sq.boss ? 2.9 : 2.15, z);
        if (pt) {
          out.push({
            id: `sq_${sq.id}`,
            kind: 'squad',
            px: pt.px,
            py: pt.py,
            label: sq.bonePileTimer && sq.bonePileTimer > 0 ? `Bone Pile` : sq.n,
            sub: sq.selected && sq.team === 'p' ? sq.order : sq.boss ? sq.tag : undefined,
            lv: sq.lv,
            hp: sq.hp,
            maxHp: sq.maxHp,
            mem: sq.mem,
            team: sq.team,
            active: state.battle?.activeUnitId != null ? sq.id === state.battle.activeUnitId : sq.selected,
            guard: sq.guard,
            maxGuard: sq.maxGuard,
            staggered: (sq.staggerTimer || 0) > 0,
            bonePile: (sq.bonePileTimer || 0) > 0,
            shield: sq.shield,
            maxShield: sq.maxShield,
            weaknesses: sq.weaknesses,
            intent: sq.intent,
            telegraphing: sq.telegraphing,
            guarding: sq.guarding,
            gridCol: sq.gridCol,
            gridRow: sq.gridRow,
          });
        }
      });

      state.battle.pops.slice(-14).forEach((pop, idx) => {
        const { x, z } = this.battleToWorld(pop.x, pop.y);
        const pt = projectVec(x, 1.9 + pop.t * 1.15, z);
        if (pt) {
          out.push({
            id: `pop_${idx}`,
            kind: 'pop',
            px: pt.px,
            py: pt.py,
            label: pop.text,
            color: pop.color,
          });
        }
      });
    }

    return out;
  }

  raycast(clientX: number, clientY: number, mode: SceneRenderState['mode']): ScenePickResult | null {
    if (!this.renderer || !this.container) return null;
    const rect = this.renderer.domElement.getBoundingClientRect();
    if (rect.width <= 0 || rect.height <= 0) return null;
    _ndc.x = ((clientX - rect.left) / rect.width) * 2 - 1;
    _ndc.y = -((clientY - rect.top) / rect.height) * 2 + 1;
    _raycaster.setFromCamera(_ndc, this.camera);

    const hits = _raycaster.intersectObjects(this.pickables, false);
    const isVis = (obj: THREE.Object3D | null): boolean => {
      let cur: THREE.Object3D | null = obj;
      while (cur) {
        if (!cur.visible) return false;
        cur = cur.parent;
      }
      return true;
    };
    for (const hit of hits) {
      if (!isVis(hit.object)) continue;
      const pick = hit.object.userData.pick as ScenePickResult | undefined;
      if (pick) return pick;
      if (mode === 'map' && hit.object.userData.isMapGround) {
        return { kind: 'ground', gx: hit.point.x, gz: hit.point.z };
      }
      if (mode === 'world' && hit.object.userData.isWorldGround) {
        return {
          kind: 'worldGround',
          wx: Math.max(2, Math.min(WW - 3, hit.point.x / 0.72 + WW / 2)),
          wy: Math.max(2, Math.min(WH - 3, hit.point.z / 0.72 + WH / 2)),
        };
      }
      if (mode === 'battle' && hit.object.userData.isBattleGround) {
        const b = this.worldToBattle(hit.point.x, hit.point.z);
        return { kind: 'battleGround', bx: b.bx, by: b.by };
      }
    }

    if (mode === 'map') {
      if (_raycaster.ray.intersectPlane(_groundPlane, _v3)) {
        return { kind: 'ground', gx: _v3.x, gz: _v3.z };
      }
    } else if (mode === 'world') {
      if (_raycaster.ray.intersectPlane(_groundPlane, _v3)) {
        return {
          kind: 'worldGround',
          wx: Math.max(2, Math.min(WW - 3, _v3.x / 0.72 + WW / 2)),
          wy: Math.max(2, Math.min(WH - 3, _v3.z / 0.72 + WH / 2)),
        };
      }
    } else if (mode === 'battle') {
      if (_raycaster.ray.intersectPlane(_groundPlane, _v3)) {
        const b = this.worldToBattle(_v3.x, _v3.z);
        return { kind: 'battleGround', bx: b.bx, by: b.by };
      }
    }
    return null;
  }

  afterDraw(tick: () => void) {
    if (!this.isSoftwareGl || !this.renderer) {
      requestAnimationFrame(tick);
      return;
    }
    const gl = this.renderer.getContext() as WebGL2RenderingContext;
    const sync = gl.fenceSync ? gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0) : null;
    if (!sync) {
      requestAnimationFrame(tick);
      return;
    }
    gl.flush();
    const t0 = performance.now();
    const poll = () => {
      if (!this.renderer || this.contextLost) return;
      const status = gl.clientWaitSync(sync, 0, 0);
      if (status !== gl.TIMEOUT_EXPIRED || performance.now() - t0 > 80) {
        gl.deleteSync(sync);
        tick();
      } else {
        requestAnimationFrame(poll);
      }
    };
    requestAnimationFrame(poll);
  }
}
