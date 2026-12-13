import { sfx } from '../audio/sfx';
import {
  ALCHEMY_RECIPES,
  AH,
  ASCENSION_MAP,
  AWAKEN_COSTS,
  AX,
  BASTION_PLOTS,
  BastionPlotKey,
  BASE_BUILDINGS,
  BaseBuildingKey,
  buildWorldMap,
  CC,
  CGR,
  CITIES,
  CityDef,
  CL,
  DAILY_BOSSES,
  DUNGEONS,
  DungeonDef,
  ELEMENTAL_COMBOS,
  ELEMENTAL_SKILL_MAP,
  ELEMENTAL_SKILLS,
  ElementKey,
  ELEMENTS_META,
  EquipSlot,
  EquipSlotKey,
  FOES,
  FORGE_SLOT_CAP_BY_LV,
  GearItem,
  gearCodexKey,
  GearTier,
  getElementAdvantage,
  getGearTier,
  getRegionAtWorld,
  getSlotStatBonus,
  getTowerFloorConfig,
  GN,
  HERO_LV_XP,
  HH_HP,
  HX,
  INVENTORY_ITEMS,
  isClassBranchedGear,
  KEYS,
  KINGDOM_SITES,
  LOOT_TABLES,
  LootDropEntry,
  NAMED_GEAR,
  PR,
  PROVINCE_BORDERS,
  PROVINCE_META,
  ProvinceStyle,
  RANK_TROOP_CAP,
  RECRUIT_DEFS,
  RECRUIT_MAP,
  RN,
  RNM,
  RW,
  RY,
  SH,
  SLOT_LABELS,
  SLOT_UPGRADE_MAX,
  SN,
  TACTICAL_SKILLS,
  TC,
  TN,
  TOWER_WHISPERS,
  TROOP_ELEMENT,
  TROOP_STAR_ATK_PCT,
  TROOP_STAR_COSTS,
  TROOP_STAR_HP_PCT,
  TROOP_STAR_MAX,
  TROOP_SUMMON_WEIGHTS,
  TROOP_WEIGHT,
  TroopKey,
  TS_,
  TutorialTopicDef,
  ULTIMATE_SKILLS,
  UltimateSkillDef,
  UNIVERSAL_GN,
  WA,
  WH,
  WORLD_SPECIAL_BUILDINGS,
  WW,
  WX,
} from './data';
import {
  canStepElevation,
  isBlockedTile,
  LEVEL_MAPS,
  LevelAmbush,
  LevelEnemy,
  LevelMapDef,
  LevelMapPoi,
  LevelNpc,
  MapId,
  NpcChoiceOption,
  provinceOfMap,
} from './levels';
import { BattlePoiKind } from './models3d';
import {
  BATTLE_GRID_COLS,
  BATTLE_GRID_ROWS,
  gridColToBx,
  gridRowToBy,
  ProjectedMarker,
  RenderBattleObject,
  RenderBattleTelegraph,
  RenderLiveEnemy,
  RenderLiveFx,
  RenderLivePop,
  RenderMapInteractable,
  RenderPoiState,
  Scene3DController,
  SceneRenderState,
} from './scene3d';
import {
  AOV,
  armorIcon,
  AscensionKey,
  AT,
  CI,
  ClassKey,
  CP,
  DECISION_ICONS,
  DECISION_PAL,
  DecisionIconKey,
  drawBitmapText,
  drawRows48,
  ELEMENTAL_SKILL_ICONS,
  helmetIcon,
  HK,
  HOV,
  human,
  iconOverlay,
  PAL,
  SHIELD_CREST,
  SKILL_ICONS,
  SKILL_PAL,
  SP,
  WOV,
} from './sprites';
import { drawSprite48, encodeHeroSpriteKey } from './sprites48';

export type GameMode = 'intro' | 'menu' | 'world' | 'map' | 'battle_load' | 'battle' | 'victory';
export type SquadOrderType = 'adv' | 'hold' | 'guard' | 'charge' | 'retreat' | 'move' | 'focus';
export type MapSquadStance = 'follow' | 'charge' | 'guard' | 'volley';

export interface LootFlashItem {
  id: number;
  label: string;
  sub?: string;
  icon: DecisionIconKey;
  rarity: number;
  amount?: number;
  expiresAt: number;
}

export interface LiveMapEnemyRuntime {
  id: string;
  foeKey: string;
  name: string;
  lv: number;
  x: number;
  z: number;
  homeX: number;
  homeZ: number;
  patrolRadius: number;
  hp: number;
  maxHp: number;
  atk: number;
  xp: number;
  rp: number;
  matDrop?: string;
  windupTimer: number;
  bonePileTimer: number;
  fl: number;
  facingLeft: boolean;
  elite?: boolean;
  sourceInteractableId?: string;
}

export interface LiveMapPropRuntime {
  id: string;
  kind: 'nest' | 'totem' | 'barrel' | 'cannon';
  name: string;
  x: number;
  z: number;
  hp: number;
  maxHp: number;
  resolved: boolean;
  spawnCd: number;
  cd: number;
  foeSpawn?: string;
}

export interface LiveMapFx {
  id: number;
  kind: 'slash' | 'blast' | 'dodge' | 'heal' | 'lightning' | 'fire' | 'switch' | 'ult';
  x: number;
  z: number;
  tx?: number;
  tz?: number;
  radius: number;
  color: string;
  life: number;
  maxLife: number;
}

export interface LiveMapPop {
  id: number;
  x: number;
  z: number;
  text: string;
  color: string;
  life: number;
  maxLife: number;
}

export interface BattleTelegraph {
  id: number;
  shape: 'circle' | 'line';
  bx: number;
  by: number;
  r: number;
  timer: number;
  maxTimer: number;
  dmg: number;
  el: ElementKey;
  sourceIdx: number;
  label: string;
}

export interface BattleObjectRuntime {
  id: string;
  kind: 'barrel' | 'cannon';
  name: string;
  bx: number;
  by: number;
  hp: number;
  maxHp: number;
  used: boolean;
  cd: number;
}

const ALL_TROOP_KEYS: TroopKey[] = ['soldier', 'barcher', 'knight', 'cleric', 'halberd', 'apprentice', 'cav', 'cat', 'paladin'];

function makeTroopNumberMap(fill = 0): Record<TroopKey, number> {
  return {
    soldier: fill,
    barcher: fill,
    knight: fill,
    cleric: fill,
    halberd: fill,
    apprentice: fill,
    cav: fill,
    cat: fill,
    paladin: fill,
  };
}

function makeTroopRowMap(): Record<TroopKey, 'front' | 'back'> {
  return {
    soldier: RECRUIT_MAP.soldier.defaultRow,
    barcher: RECRUIT_MAP.barcher.defaultRow,
    knight: RECRUIT_MAP.knight.defaultRow,
    cleric: RECRUIT_MAP.cleric.defaultRow,
    halberd: RECRUIT_MAP.halberd.defaultRow,
    apprentice: RECRUIT_MAP.apprentice.defaultRow,
    cav: RECRUIT_MAP.cav.defaultRow,
    cat: RECRUIT_MAP.cat.defaultRow,
    paladin: RECRUIT_MAP.paladin.defaultRow,
  };
}

function makeTroopUnlockMap(): Record<TroopKey, boolean> {
  return {
    soldier: true,
    barcher: true,
    knight: true,
    cleric: true,
    halberd: true,
    apprentice: true,
    cav: false,
    cat: false,
    paladin: false,
  };
}

function makeBastionPlotMap(): Record<BastionPlotKey, number> {
  return {
    wall_east: 0,
    tower_north: 0,
    tower_south: 0,
    spikes_gate: 0,
    brazier_ward: 0,
    econ_yard: 0,
  };
}

function todayLocalStr(): string {
  const d = new Date();
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}

export function formatCalendarDay(calDay: number): string {
  const safeDay = Math.max(1, Math.floor(calDay));
  const year = Math.floor((safeDay - 1) / 30);
  const day = ((safeDay - 1) % 30) + 1;
  return `Year ${year}, Day ${day}`;
}

export interface ToastItem {
  id: number;
  title: string;
  detail?: string;
  icon: DecisionIconKey;
  tone: 'gold' | 'good' | 'warn' | 'info';
  expiresAt: number;
}

export interface Squad {
  id: number;
  team: 'p' | 'e';
  hero?: number;
  k: string;
  n: string;
  lv?: number;
  mem: number;
  memMax: number;
  hp: number;
  hpEach: number;
  atk: number;
  defStat?: number;
  rng: number;
  spd: number;
  cd: number;
  cdT: number;
  x: number;
  y: number;
  order: { t: SquadOrderType; mx?: number; my?: number; tg?: Squad };
  hit: number;
  fl: number;
  facing: number;
  dead?: number;
  gone?: number;
  xpE?: number;
  boss?: number;
  tag?: string;
  sp?: 'heal' | 'tox' | 'shield' | 'empower' | 'frenzy' | 'split' | 'chaos' | 'reassemble' | 'summon_bones';
  element?: ElementKey;
  bleed?: number;
  burn?: number;
  chill?: number;
  guard?: number;
  maxGuard?: number;
  staggerTimer?: number;
  bonePileTimer?: number;
  aegisTimer?: number;
  bulwarkTimer?: number;
  frenzyBuffTimer?: number;
  hasSplit?: boolean;
  cauterized?: boolean;
  bossCharge?: number;
  bossChargeCd?: number;
  enraged?: boolean;
  ln?: [number, number, number];
  gridCol: number;
  gridRow: number;
  shield: number;
  maxShield: number;
  weaknesses: ElementKey[];
  turnMoved?: boolean;
  guarding?: boolean;
  staggerTurns?: number;
  intent?: string;
  telegraphing?: boolean;
  telegraphTarget?: {
    cells: { col: number; row: number }[];
    dmg: number;
    el: ElementKey;
    label: string;
  };
}

interface FloatingPop {
  x: number;
  y: number;
  text: string;
  color: string;
  life: number;
  maxLife: number;
}

interface Projectile {
  x: number;
  y: number;
  tx: number;
  ty: number;
  color: string;
  size: number;
  life: number;
  maxLife: number;
}

interface SkillFx {
  kind: 'slash' | 'volley' | 'fireball' | 'backstab' | 'lightning' | 'aegis' | 'split' | 'warcry' | 'chaos' | 'sao_slash' | 'sao_switch' | 'sao_ult';
  sx: number;
  sy: number;
  tx: number;
  ty: number;
  life: number;
  maxLife: number;
}

export interface BattlePoiRuntime extends RenderPoiState {
  radius: number;
  actionCd?: number;
}

export interface DungeonWaveBanner {
  dungeonId: string;
  name: string;
  difficulty: 'normal' | 'hard';
  wave: number;
  total: number;
}

export type TurnPhase = 'player_select' | 'animating' | 'enemy_turn';
export type PlayerSubMode = 'command' | 'move' | 'attack' | 'skill';

export interface BattleState {
  biome: LevelMapDef['biome'];
  sq: Squad[];
  sel: Squad | null;
  paused: boolean;
  autoBattle: boolean;
  holdSkill: boolean;
  speed: 1 | 2 | 3;
  skcd: number;
  skillCds: [number, number, number];
  tacticalCd: number;
  battleElapsed: number;
  waves?: { triggerAt: number; spawned: boolean; entries: { k: string; count: number; lv: number }[] }[];
  warCryCd: number;
  warCryTimer: number;
  hornTimer: number;
  hasteTimer?: number;
  dungeonWaveInfo?: DungeonWaveBanner;
  towerFloor?: number;
  isSparring?: boolean;
  sparringTimer?: number;
  isBastionDefense?: boolean;
  main: Squad;
  tk: number;
  pois: BattlePoiRuntime[];
  telegraphs: BattleTelegraph[];
  objects: BattleObjectRuntime[];
  synergies: string[];
  pops: FloatingPop[];
  projs: Projectile[];
  fx: SkillFx[];
  moveMarker: { x: number; y: number } | null;
  turnRound: number;
  turnQueue: number[];
  activeUnitId: number | null;
  turnPhase: TurnPhase;
  phaseTimer: number;
  playerSubMode: PlayerSubMode;
  pendingSkillSlot: 0 | 1 | 2 | null;
  rallyPips: number;
  skillTurnCds: [number, number, number];
  tacticalTurnCd: number;
  warCryTurnCd: number;
  switchTurnCd: number;
  skillConnectReady?: boolean;
  selectedTile: { col: number; row: number } | null;
  moveTiles: { col: number; row: number }[];
  attackTiles: { col: number; row: number }[];
  telegraphTiles: { col: number; row: number; label?: string }[];
}

export interface PlayerState {
  hp: number;
  max: number;
  atk: number;
  lv: number;
  xp: number;
  ultCharge: number;
  pot: number;
  horn: number;
  tonic: number;
  fireFlask: number;
  hasteDraught: number;
  ore: number;
  callSeals: number;
  catalysts: number;
  materials: Record<string, number>;
  calDay: number;
  k: ClassKey | AscensionKey | 'hero';
  ascension?: AscensionKey;
  element: ElementKey;
  unlockedSkills: string[];
  equippedSkills: [string, string, string];
  cls: string;
  cd: number;
  rk: number;
  rp: number;
  gold: number;
  sup: number;
  timber: number;
  eq: {
    w: GearItem | null;
    h: GearItem | null;
    a: GearItem | null;
    c: GearItem | null;
    c2: GearItem | null;
  };
  slotLevels: Record<EquipSlotKey, number>;
  inv: GearItem[];
  tr: Record<TroopKey, number>;
  troopStars: Record<TroopKey, number>;
  troopShards: Record<TroopKey, number>;
  unlockedTroops: Record<TroopKey, boolean>;
  troopRows: Record<TroopKey, 'front' | 'back'>;
}

export interface BaseState {
  unlocked: boolean;
  keep: number;
  forge: number;
  barracks: number;
  tavern: number;
  selectedNpc: BaseBuildingKey;
  tributeReady: boolean;
  lyraHealReady: boolean;
  blessingActive: boolean;
  companionTalks: Partial<Record<ClassKey, boolean>>;
}

export interface QuestView {
  name: string;
  lv?: number;
  recPwr?: number;
  optional: boolean;
  done: boolean;
  hint: string;
}

export interface BaseSnapshot {
  unlocked: boolean;
  keep: number;
  forge: number;
  barracks: number;
  tavern: number;
  selectedNpc: BaseBuildingKey;
  tributeReady: boolean;
  tributeReward: { gold: number; sup: number; timber: number; ore: number; pot: number };
  lyraHealReady: boolean;
  triageCost: { gold: number; sup: number };
  blessingActive: boolean;
  forgeDiscountPct: number;
  troopBonusLabel: string;
  potionHealBonus: number;
  companionTalks: Record<ClassKey, boolean>;
  plots: Record<BastionPlotKey, number>;
}

export interface WorldSiteSnapshot {
  idx: number;
  name: string;
  kind: 'village' | 'hamlet' | 'estate' | 'camp' | 'fort';
  lv: number;
  minRank: number;
  recPwr: number;
  faction: string;
  status: 'allied' | 'threat' | 'enemy';
  dailyGold: number;
  dailySup: number;
  desc: string;
  cleared: boolean;
  outerBurning?: boolean;
}

export interface WorldEventRuntime {
  id: string;
  title: string;
  desc: string;
  kind: 'surge' | 'caravan';
  wx: number;
  wy: number;
  expiresDay: number;
}

export interface DailyBossSnapshot {
  id: 'daily_prologue' | 'daily_ch1';
  chapter: 'Prologue' | 'Chapter 1';
  name: string;
  subtitle: string;
  lv: number;
  recPwr: number;
  minRank: number;
  unlocked: boolean;
  defeatedToday: boolean;
  lore: string;
  dropTableKey: 'daily_prologue' | 'daily_ch1';
}

export interface PreBattlePreviewSnapshot {
  title: string;
  subtitle: string;
  enemyLv: number;
  recPwr: number;
  yourPwr?: number;
  isBoss: boolean;
  isDanger?: boolean;
  advice?: string;
  dropTableKey?: string;
  buffs: string[];
}

export interface DialogChoiceView extends NpcChoiceOption {
  index: number;
  icon: DecisionIconKey;
  disabled: boolean;
  disabledReason?: string;
}

export interface ActiveDialogSnapshot {
  npcId: string;
  name: string;
  role: string;
  line: string;
  choicePrompt?: string;
  choices?: DialogChoiceView[];
  resolved?: boolean;
  linearRp?: number;
  service?: LevelNpc['service'];
}

export interface MapHudSnapshot {
  mapId: MapId;
  chapterLabel: string;
  name: string;
  subtitle: string;
  tier: 0 | 1;
  lvRange: string;
  recPwr: number;
  dungeonId?: string;
  isHomeBase: boolean;
  nearbyPrompt: { kind: 'npc' | 'chest' | 'gate' | 'mapPoi'; id: string; label: string } | null;
  enemiesRemaining: number;
  chestsRemaining: number;
  poisRemaining: number;
  revealedMinimap: boolean;
}

export interface BattleLoadSnapshot {
  title: string;
  subtitle: string;
  biome: LevelMapDef['biome'];
  progress: number; // 0..100
  playerPowerLabel: string;
  enemyLabel: string;
  enemyLv: number;
  buffs: string[];
  pois: { name: string; buffText: string; kind: BattlePoiKind }[];
}

export interface GameSnapshot {
  mode: GameMode;
  areaId: string;
  areaName: string;
  calDay: number;
  calLabel: string;
  player: PlayerState;
  party: ClassKey[];
  locked: ClassKey[];
  flags: Record<string, unknown>;
  log: string[];
  toasts: ToastItem[];
  lootFlashes: LootFlashItem[];
  activeTutorialId: TutorialTopicDef['id'] | null;
  seenTutorials: string[];
  inventoryOpen: boolean;
  directoryOpen: boolean;
  mapStance: MapSquadStance;
  liveCombat: {
    heroAtkCd: number;
    heroDodgeCd: number;
    dodgeActive: boolean;
    switchCd: number;
    tacticalCd: number;
    sigCd: number;
    warCryCd: number;
    ultCharge: number;
    skillCds: [number, number, number];
    enemiesAlive: number;
    propsActive: number;
    nearbyProp: { id: string; kind: string; name: string } | null;
  } | null;
  projectedMarkers: ProjectedMarker[];
  battle: {
    paused: boolean;
    autoBattle: boolean;
    holdSkill: boolean;
    speed: 1 | 2 | 3;
    turnRound: number;
    turnPhase: TurnPhase;
    playerSubMode: PlayerSubMode;
    pendingSkillSlot: 0 | 1 | 2 | null;
    activeUnitId: number | null;
    activeUnitName: string;
    activeUnitTeam: 'p' | 'e';
    activeUnitIsHero: boolean;
    turnMoved: boolean;
    rallyPips: number;
    switchTurnCd: number;
    skillConnectReady: boolean;
    ultCharge: number;
    bossEnraged?: boolean;
    turnQueue: {
      id: number;
      name: string;
      key: string;
      team: 'p' | 'e';
      hero: boolean;
      boss: boolean;
      staggered: boolean;
      intent?: string;
    }[];
    skcd: number;
    skMaxCd: number;
    skillCds: [number, number, number];
    skillTurnCds: [number, number, number];
    tacticalCd: number;
    tacticalTurnCd: number;
    tacticalMaxCd: number;
    tacticalName: string;
    tacticalDesc: string;
    heroElement: ElementKey;
    synergies: string[];
    wavePendingCount: number;
    battleElapsed: number;
    warCryCd: number;
    warCryTurnCd: number;
    warCryTimer: number;
    hornTimer: number;
    dungeonWaveInfo?: DungeonWaveBanner;
    towerFloor?: number;
    isSparring?: boolean;
    sparringTimer?: number;
    isBastionDefense?: boolean;
    selectedName: string | null;
    selectedHp: number;
    selectedMaxHp: number;
    selectedMem: number;
    bossName: string;
    bossTag?: string;
    bossShield?: number;
    bossMaxShield?: number;
    bossWeaknesses?: ElementKey[];
    bossGuard?: number;
    bossMaxGuard?: number;
    bossStaggered?: boolean;
    targetIntent?: string;
    objects: { id: string; kind: 'barrel' | 'cannon'; name: string; used: boolean; cd: number }[];
    pois: { id: string; name: string; buffText: string; owner: string; progress: number; consumed?: boolean }[];
  } | null;
  battleLoad: BattleLoadSnapshot | null;
  mapHud: MapHudSnapshot | null;
  activeDialog: ActiveDialogSnapshot | null;
  baseModalOpen: boolean;
  base: BaseSnapshot;
  world: {
    selectedCity: string;
    selectedStatus: string;
    traveling: boolean;
    canRide: boolean;
    canFastTravel: boolean;
    selectedSite: WorldSiteSnapshot | null;
    currentRegion: { id: string; label: string; chapterLabel: string; color: string; blightFaction: string; liberationPct: number };
    regionStats: Record<string, { liberated: number; total: number; pct: number }>;
  } | null;
  allSites: WorldSiteSnapshot[];
  siteModalIdx: number | null;
  worldEvents: WorldEventRuntime[];
  dailyBosses: DailyBossSnapshot[];
  dungeonModalId: string | null;
  towerModalOpen: boolean;
  towerUnlocked: boolean;
  towerFloor: number;
  towerClearedMax: number;
  towerAutoClimb: boolean;
  towerUnlockedEchoes: number[];
  preBattlePreview: PreBattlePreviewSnapshot | null;
  skillCallout: { title: string; sub?: string; color: string; style?: 'switch' | 'connect' | 'ultimate' | 'break' | 'boss' } | null;
  ultCharge: number;
  ultimateDef: UltimateSkillDef;
  edgeFlash: { color: string; alpha: number } | null;
  shopKey: string | null;
  hasSave: boolean;
  saveSupported: boolean;
  quests: QuestView[];
  choiceHistory: string[];
  rankName: string;
  nextRankXp: number;
  prevRankXp: number;
  nextLvXp: number;
  totalTroops: number;
  troopWeightUsed: number;
  troopCapacity: number;
  heroPwr: number;
  companyPwr: number;
  canAscend: boolean;
  ascension: AscensionKey | null;
  baseClass: ClassKey | null;
  heroElement: ElementKey;
  unlockedSkills: string[];
  equippedSkills: [string, string, string];
  dungeonClears: Record<string, number>;
  defStat: number;
  critStat: number;
  skillStat: number;
  spdStat: number;
  isPrologueTier: boolean;
  seenFoes: string[];
  seenGear: string[];
  menuSelected: number;
}

type PendingBattle =
  | {
      kind: 'map_enemy';
      mapId: MapId;
      enemyId: string;
      enemy: LevelEnemy;
      returnMode: 'map';
    }
  | {
      kind: 'patrol';
      mapId: MapId;
      returnMode: 'map';
    }
  | {
      kind: 'site';
      siteIdx: number;
      returnMode: 'world';
    }
  | {
      kind: 'dungeon';
      dungeonId: string;
      difficulty: 'normal' | 'hard';
      waveIdx: number;
      returnMode: 'world' | 'map';
    }
  | {
      kind: 'tower';
      floor: number;
      autoClimb: boolean;
      returnMode: 'world' | 'map';
    }
  | {
      kind: 'daily';
      bossId: 'daily_prologue' | 'daily_ch1';
      returnMode: 'world' | 'map';
    }
  | {
      kind: 'bastion_defense';
      returnMode: 'map';
    }
  | {
      kind: 'sparring';
      returnMode: 'map' | 'world';
    }
  | {
      kind: 'world_event';
      eventId: string;
      returnMode: 'world';
    }
  | {
      kind: 'ambush';
      mapId: MapId;
      ambushId: string;
      ambush: LevelAmbush;
      returnMode: 'map';
    }
  | {
      kind: 'map_poi';
      mapId: MapId;
      poiId: string;
      returnMode: 'map';
    };

const SK = 'pixelruins4';
const rnd = (n: number) => Math.floor(Math.random() * n);
const bd2 = (a: { x: number; y: number }, b: { x: number; y: number }) => Math.hypot(a.x - b.x, a.y - b.y);
const BY0 = 34;
const BY1 = 180;

export class PixelRuinsEngine {
  private listeners = new Set<() => void>();
  private snapshotCache: GameSnapshot | null = null;
  private scene3d: Scene3DController;
  private running = false;
  private lastFrameTs = 0;
  private simTime = 0;

  mode: GameMode = 'intro';
  P: PlayerState = this.createInitialPlayer();
  PARTY: ClassKey[] = [];
  LOCKED: ClassKey[] = [];
  FL: Record<string, string | number> = {};
  seenFoes: string[] = [];
  seenGear: string[] = [];

  WM: string[][] = buildWorldMap();

  activeMapId: MapId = 'vg';
  unlockedMaps: MapId[] = ['vg'];
  clearedMaps: MapId[] = [];
  defeatedEnemies: string[] = [];
  openedChests: string[] = [];
  resolvedNpcs: string[] = [];
  triggeredAmbushes: string[] = [];
  resolvedMapPois: string[] = [];
  revealedMinimapMaps: MapId[] = [];

  // 3D Level Map live runtime state + A* path queue
  mapHero = { x: 16, z: 15, rotY: 0, moving: false };
  mapWalkTarget: { x: number; z: number } | null = null;
  mapWalkPath: { x: number; z: number }[] = [];
  pendingMapTarget: { kind: 'npc' | 'chest' | 'enemy' | 'gate' | 'mapPoi' | 'bastionPlot' | 'interactable'; id: string; x: number; z: number } | null = null;
  mapEnemyPos = new Map<string, { x: number; z: number; phase: number }>();
  activeDialog: LevelNpc | null = null;
  baseModalOpen = false;
  dungeonModalId: string | null = null;
  towerModalOpen = false;
  inventoryOpen = false;
  directoryOpen = false;
  activeTutorialId: TutorialTopicDef['id'] | null = null;
  seenTutorials: string[] = [];

  // Persistent Battle Preferences & Live Skirmish State
  prefAutoBattle = false;
  prefHoldSkill = false;
  prefSpeed: 1 | 2 | 3 = 1;
  mapStance: MapSquadStance = 'follow';
  liveMapEnemies: LiveMapEnemyRuntime[] = [];
  liveMapProps: LiveMapPropRuntime[] = [];
  liveMapFx: LiveMapFx[] = [];
  liveMapPops: LiveMapPop[] = [];
  private nextLiveFxId = 1;
  private nextTelegraphId = 1;
  liveHeroAtkCd = 0;
  liveHeroDodgeCd = 0;
  liveHeroDodgeTimer = 0;
  liveSwitchCd = 0;
  liveTacticalCd = 0;
  liveSigCd = 0;
  liveWarCryCd = 0;
  liveSkillCds: [number, number, number] = [0, 0, 0];
  private escortOffsets = new Map<number, { x: number; z: number; atkCd: number; facingLeft: boolean }>();
  private lastWorldRegionId = 'brindle_march';

  base: BaseState = this.createInitialBase();
  bastionPlots: Record<BastionPlotKey, number> = makeBastionPlotMap();
  clearedSites: number[] = [];
  siteStates: Record<number, 'allied' | 'threat' | 'enemy'> = {};
  siteModalIdx: number | null = null;
  worldEvents: WorldEventRuntime[] = [];
  dungeonClears: Record<string, number> = {};
  selectedSiteIdx: number | null = null;

  // Endgame: 100-Floor Tower, Daily Bosses, Level Milestones & Spectacle VFX
  towerFloor = 1;
  towerClearedMax = 0;
  towerAutoClimb = false;
  towerUnlockedEchoes: number[] = [];
  towerFirstClearRp: number[] = [];
  dailyWins: Record<string, string> = {};
  claimedLevelRp: number[] = [];

  private pendingBattle: PendingBattle | null = null;
  private preBattleAction: (() => void) | null = null;
  preBattlePreview: PreBattlePreviewSnapshot | null = null;

  BF: BattleState | null = null;
  private nextSquadId = 1;
  private battleLoadTimer = 0;
  private battleLoadDuration = 1.2;
  private queuedBattleOpts: { k: string; lv: number; count: number; nerf: number; pool: string[]; biome: LevelMapDef['biome'] } | null = null;

  // Combat spectacle states
  private hitStopTimer = 0;
  private camPulse = 0;
  private skillCallout: { title: string; sub?: string; color: string; style?: 'switch' | 'connect' | 'ultimate' | 'break' | 'boss'; expiresAt: number } | null = null;
  private edgeFlash: { color: string; alpha: number } | null = null;

  foe: {
    k: string;
    n: string;
    hp: number;
    max: number;
    atk: number;
    xp: number;
    lv: number;
    boss?: number;
    tag?: string;
    sp?: 'heal' | 'tox' | 'shield' | 'empower' | 'frenzy' | 'split' | 'chaos' | 'reassemble' | 'summon_bones';
  } | null = null;

  tick = 0;
  shake = 0;
  busy = false;
  MS = 0;
  mr = 1;

  cur = 8;
  sel = 8;
  trav = 0;
  route: [number, number][] = [];
  ri = 1;
  HD = 1;
  WP = { x: CITIES[8].ex, y: CITIES[8].ey };
  worldWalkTarget: {
    x: number;
    y: number;
    arriveCityIdx?: number;
    arriveSiteIdx?: number;
    arriveDailyId?: string;
    arriveEventId?: string;
    arriveSpecial?: { id: string; featureKind: 'dungeon' | 'tower'; targetId: string };
  } | null = null;
  heldDir: [number, number] | null = null;
  private mapTravelMul = 0;
  private worldTravelMul = 0;

  log: string[] = ['Press any key or tap the screen to begin your defense of Brindle Hollow.'];
  toasts: ToastItem[] = [];
  private nextToastId = 1;
  lootFlashes: LootFlashItem[] = [];
  private nextLootFlashId = 1;

  SHOP: string | null = null;
  SVOK = true;
  private BP: Partial<Record<ClassKey, { t: string }>> = {};
  private projectedMarkers: ProjectedMarker[] = [];

  constructor() {
    try {
      localStorage.setItem('pr_t', '1');
      localStorage.removeItem('pr_t');
    } catch {
      this.SVOK = false;
    }
    this.scene3d = new Scene3DController(this.WM);
    this.syncWorldState();
    this.initMapEntities('vg');
    this.mode = 'intro';
  }

  private createInitialPlayer(): PlayerState {
    return {
      hp: 36,
      max: 36,
      atk: 5,
      lv: 1,
      xp: 0,
      ultCharge: 0,
      pot: 2,
      horn: 1,
      tonic: 1,
      fireFlask: 1,
      hasteDraught: 0,
      ore: 0,
      callSeals: 1,
      catalysts: 0,
      materials: {},
      calDay: 1,
      k: 'hero',
      ascension: undefined,
      element: 'earth',
      unlockedSkills: ['sw_earth_cleave'],
      equippedSkills: ['sw_earth_cleave', '', ''],
      cls: 'Exiled Officer',
      cd: 0,
      rk: 1,
      rp: 0,
      gold: 0,
      sup: 0,
      timber: 0,
      eq: { w: null, h: null, a: null, c: null, c2: null },
      slotLevels: { w: 0, h: 0, a: 0, c: 0, c2: 0 },
      inv: [],
      tr: makeTroopNumberMap(0),
      troopStars: makeTroopNumberMap(0),
      troopShards: makeTroopNumberMap(0),
      unlockedTroops: makeTroopUnlockMap(),
      troopRows: makeTroopRowMap(),
    };
  }

  private createInitialBase(): BaseState {
    return {
      unlocked: false,
      keep: 1,
      forge: 1,
      barracks: 1,
      tavern: 1,
      selectedNpc: 'keep',
      tributeReady: false,
      lyraHealReady: true,
      blessingActive: false,
      companionTalks: {},
    };
  }

  private initMapEntities(mapId: MapId) {
    const def = LEVEL_MAPS[mapId];
    this.mapHero = { x: def.spawn.x, z: def.spawn.z, rotY: 0, moving: false };
    this.mapWalkTarget = null;
    this.mapWalkPath = [];
    this.pendingMapTarget = null;
    this.mapEnemyPos.clear();
    this.liveMapEnemies = [];
    this.liveMapProps = [];
    this.liveMapFx = [];
    this.liveMapPops = [];
    this.escortOffsets.clear();
    def.enemies.forEach((en, idx) => {
      this.mapEnemyPos.set(en.id, { x: en.x, z: en.z, phase: idx * 1.4 });
      if (en.skirmish && !this.defeatedEnemies.includes(en.id)) {
        const f = FOES[en.foeKey] || FOES.slime;
        const maxHp = Math.max(18, Math.round(f.hp * (1 + 0.16 * (en.lv - 1)) * (en.count > 1 ? 1.35 : 1)));
        this.liveMapEnemies.push({
          id: en.id,
          foeKey: en.foeKey,
          name: en.name,
          lv: en.lv,
          x: en.x,
          z: en.z,
          homeX: en.x,
          homeZ: en.z,
          patrolRadius: en.patrolRadius,
          hp: maxHp,
          maxHp,
          atk: Math.max(3, Math.round(f.atk + (en.lv - 1) * 0.65)),
          xp: Math.round(f.xp * en.count),
          rp: en.rp || 0,
          matDrop: f.matDrop || 'slime_core',
          windupTimer: 0,
          bonePileTimer: 0,
          fl: 0,
          facingLeft: true,
          elite: !!en.elite,
        });
      }
    });
    (def.interactables || []).forEach((prop) => {
      this.liveMapProps.push({
        id: prop.id,
        kind: prop.kind,
        name: prop.name,
        x: prop.x,
        z: prop.z,
        hp: prop.hp,
        maxHp: prop.hp,
        resolved: this.resolvedMapPois.includes(prop.id),
        spawnCd: 6,
        cd: 0,
        foeSpawn: prop.foeSpawn,
      });
    });
  }

  private unlockAvailableSkills() {
    const baseCk = this.baseClassOfPlayer() || 'sword';
    const classSkills = ELEMENTAL_SKILLS.filter((sk) => sk.baseClass === baseCk);
    const unlocked = new Set<string>(this.P.unlockedSkills || []);
    const aqUnlocked = this.isAqualisUnlocked();
    const aqDone = this.clearedMaps.includes('aq') || !!this.FL.aq;

    classSkills.forEach((sk) => {
      if (sk.unlockType === 'starter') unlocked.add(sk.id);
      if (sk.unlockType === 'lv' && typeof sk.unlockVal === 'number' && this.P.lv >= sk.unlockVal) {
        unlocked.add(sk.id);
      }
      if (sk.unlockType === 'tome' && sk.unlockVal === 'aq_tome' && aqUnlocked) {
        unlocked.add(sk.id);
      }
      if (sk.unlockType === 'tome' && sk.unlockVal === 'vex_tome' && aqDone) {
        unlocked.add(sk.id);
      }
    });

    const newlyAdded = Array.from(unlocked).filter((id) => !(this.P.unlockedSkills || []).includes(id));
    this.P.unlockedSkills = Array.from(unlocked);

    // Ensure valid equipped loadout in slots 0..2
    const nextEq: [string, string, string] = [...(this.P.equippedSkills || ['', '', ''])] as [string, string, string];
    for (let i = 0; i < 3; i++) {
      if (nextEq[i] && (!ELEMENTAL_SKILL_MAP[nextEq[i]] || ELEMENTAL_SKILL_MAP[nextEq[i]].baseClass !== baseCk)) {
        nextEq[i] = '';
      }
    }
    this.P.unlockedSkills.forEach((id) => {
      if (!nextEq.includes(id)) {
        const emptyIdx = nextEq.findIndex((s) => !s);
        if (emptyIdx >= 0) nextEq[emptyIdx] = id;
      }
    });
    if (!nextEq[0] && classSkills[0]) nextEq[0] = classSkills[0].id;
    this.P.equippedSkills = nextEq;

    newlyAdded.forEach((id) => {
      const sk = ELEMENTAL_SKILL_MAP[id];
      if (sk) {
        this.pushToast(`Skill Unlocked: ${sk.name}`, `${ELEMENTS_META[sk.element].name} · ${sk.shortDesc}`, 'star', 'gold');
      }
    });
  }

  equipSkillSlot(slotIdx: 0 | 1 | 2, skillId: string) {
    if (!this.P.unlockedSkills.includes(skillId)) return;
    const next: [string, string, string] = [...this.P.equippedSkills] as [string, string, string];
    const prevIdx = next.indexOf(skillId);
    if (prevIdx >= 0 && prevIdx !== slotIdx) {
      next[prevIdx] = next[slotIdx];
    }
    next[slotIdx] = skillId;
    this.P.equippedSkills = next;
    const sk = ELEMENTAL_SKILL_MAP[skillId];
    if (sk) {
      this.P.element = sk.element;
      sfx.click();
      this.pushToast(`Slot ${slotIdx + 1}: ${sk.name}`, `${ELEMENTS_META[sk.element].name} · ${sk.shortDesc}`, 'star', 'info');
    }
    this.save();
    this.emit();
  }

  private syncWorldState() {
    const vgDone = this.clearedMaps.includes('vg') || !!this.FL.vg;
    const hvDone = this.clearedMaps.includes('hv') || !!this.FL.hv;
    const twOutDone = this.clearedMaps.includes('tw_out') || !!this.FL.twOutDone;
    const twKeepDone = this.clearedMaps.includes('tw_keep') || !!this.FL.pro;
    const aqDone = this.clearedMaps.includes('aq') || !!this.FL.aq;
    const gwDone = this.clearedMaps.includes('gw') || !!this.FL.gw;

    this.unlockAvailableSkills();
    this.base.unlocked = vgDone;
    CITIES[8].n = vgDone ? 'Brindle Bastion' : 'Brindle Hollow';
    CITIES[8].siege = vgDone ? 0 : 1;
    CITIES[9].lock = vgDone ? 0 : 1;
    CITIES[9].siege = vgDone && !hvDone ? 1 : 0;
    CITIES[10].lock = hvDone ? 0 : 1;
    CITIES[10].siege = hvDone && !twOutDone ? 1 : 0;
    CITIES[11].lock = twOutDone ? 0 : 1;
    CITIES[11].siege = twKeepDone ? 0 : 1;
    CITIES[1].lock = twKeepDone && this.P.rk >= 3 ? 0 : 1;
    CITIES[1].siege = aqDone ? 0 : 1;
    // Chapter 2: Greywatch Highlands (Skeleton Citadel) unlocks once Aqualis is liberated & Rank 4!
    CITIES[4].lock = aqDone && this.P.rk >= 4 ? 0 : 1;
    CITIES[4].siege = gwDone ? 0 : 1;
    CITIES[4].burning = gwDone ? 0 : 1;
  }

  private getSiteStatus(idx: number): 'allied' | 'threat' | 'enemy' {
    if (this.siteStates[idx]) return this.siteStates[idx];
    if (this.clearedSites.includes(idx)) return 'allied';
    return KINGDOM_SITES[idx]?.status || 'allied';
  }

  private isDailyBossUnlocked(id: 'daily_prologue' | 'daily_ch1'): boolean {
    if (id === 'daily_prologue') return (this.clearedMaps.includes('hv') || !!this.FL.hv) && this.P.rk >= 2;
    return this.isAqualisUnlocked() && this.P.rk >= 3;
  }

  private isDailyBossDefeatedToday(id: 'daily_prologue' | 'daily_ch1'): boolean {
    return this.dailyWins[id] === todayLocalStr();
  }

  isTowerUnlocked(): boolean {
    return this.isAqualisUnlocked() && this.P.rk >= 3;
  }

  advanceDays(days: number, reason?: string) {
    if (days <= 0) return;
    let totalGold = 0;
    let totalSup = 0;
    let totalTimber = 0;
    let totalOre = 0;
    let totalSeals = 0;

    for (let d = 0; d < days; d++) {
      this.P.calDay += 1;

      // Collect Bastion Economy Yard daily yield
      const econLv = this.base.unlocked ? this.bastionPlots.econ_yard || 0 : 0;
      if (econLv === 1) {
        totalGold += 5;
        totalSup += 3;
        totalTimber += 2;
        totalOre += 1;
      } else if (econLv === 2) {
        totalGold += 9;
        totalSup += 5;
        totalTimber += 4;
        totalOre += 1;
      } else if (econLv >= 3) {
        totalGold += 15;
        totalSup += 8;
        totalTimber += 6;
        totalOre += 2;
        if (this.P.calDay % 4 === 0) totalSeals += 1;
      }

      // Allied Kingdom Sites daily tribute
      if (this.base.unlocked) {
        KINGDOM_SITES.forEach((site, idx) => {
          if (this.getSiteStatus(idx) === 'allied') {
            totalGold += Math.round(site.dailyGold * 0.5);
            totalSup += Math.max(1, Math.round(site.dailySup * 0.5));
            totalTimber += 2;
          }
        });
      }

      // Counter-attacks & threat escalation as calendar days pass (only after Prologue Keep or Day 4+)
      if (this.base.unlocked && this.P.calDay >= 4) {
        const threatenedIdx = KINGDOM_SITES.findIndex((_, idx) => this.getSiteStatus(idx) === 'threat');
        if (threatenedIdx >= 0 && rnd(100) < 20) {
          this.siteStates[threatenedIdx] = 'enemy';
          this.pushToast(
            `${KINGDOM_SITES[threatenedIdx].n} Overrun!`,
            'Fell to Enemy Control',
            'skull',
            'warn'
          );
        } else if (rnd(100) < 22) {
          const alliedCandidates = KINGDOM_SITES.map((_, idx) => idx).filter(
            (idx) => this.getSiteStatus(idx) === 'allied' && KINGDOM_SITES[idx].minRank <= this.P.rk
          );
          if (alliedCandidates.length > 0) {
            const pickIdx = alliedCandidates[rnd(alliedCandidates.length)];
            this.siteStates[pickIdx] = 'threat';
            this.pushToast(
              `Raid on ${KINGDOM_SITES[pickIdx].n}!`,
              'Check Kingdom Map to Defend',
              'fire',
              'warn'
            );
          }
        }
      }

      // Refresh Dynamic World Events
      this.worldEvents = this.worldEvents.filter((ev) => ev.expiresDay > this.P.calDay);
      if (this.base.unlocked && this.worldEvents.length < 2 && rnd(100) < 55) {
        const spots: [number, number][] = [
          [150, 88],
          [156, 68],
          [166, 94],
          [178, 72],
          [140, 82],
        ];
        const spot = spots[rnd(spots.length)];
        const isCaravan = rnd(100) < 48;
        const evId = `we_${this.P.calDay}_${rnd(999)}`;
        this.worldEvents.push({
          id: evId,
          kind: isCaravan ? 'caravan' : 'surge',
          title: isCaravan ? 'Relief Supply Caravan' : 'Veyl-Mire Slime Surge',
          desc: isCaravan
            ? 'Escort stranded Crownhold merchants for Rations, Timber, Gold & a War Seal.'
            : 'Clear the oozing Slime Surge for Ember Ore, XP & Troop Shards.',
          wx: spot[0],
          wy: spot[1],
          expiresDay: this.P.calDay + 4,
        });
      }
    }

    if (totalGold > 0 || totalSup > 0 || totalTimber > 0 || totalOre > 0 || totalSeals > 0) {
      this.P.gold += totalGold;
      this.P.sup += totalSup;
      this.P.timber += totalTimber;
      this.P.ore += totalOre;
      this.P.callSeals += totalSeals;
      const summary = [
        totalGold ? `+${totalGold}g` : '',
        totalSup ? `+${totalSup} Rat` : '',
        totalTimber ? `+${totalTimber} Tim` : '',
        totalOre ? `+${totalOre} Ore` : '',
        totalSeals ? `+${totalSeals} Seal` : '',
      ]
        .filter(Boolean)
        .join(' · ');
      this.pushToast(`${formatCalendarDay(this.P.calDay)}`, `${reason ? `${reason}: ` : ''}${summary}`, 'gold', 'info');
    }
  }

  // ---- On-Screen Toasts, Loot Flashes & Log ----
  pushLootFlash(label: string, icon: DecisionIconKey, rarity = 1, amount?: number, sub?: string) {
    const now = performance.now();
    this.lootFlashes = [
      ...this.lootFlashes.filter((f) => f.expiresAt > now).slice(-4),
      {
        id: this.nextLootFlashId++,
        label,
        sub,
        icon,
        rarity,
        amount,
        expiresAt: now + 3400,
      },
    ];
    this.emit();
  }

  pushToast(title: string, detail?: string, icon: DecisionIconKey = 'gold', tone: ToastItem['tone'] = 'info') {
    const now = performance.now();
    this.toasts = [
      ...this.toasts.filter((t) => t.expiresAt > now).slice(-3),
      { id: this.nextToastId++, title, detail, icon, tone, expiresAt: now + 4200 },
    ];
    this.emit();
  }

  say(t: string, add = false) {
    if (!add) this.log = [];
    this.log.push(t);
    this.log = this.log.slice(-5);
    this.emit();
  }

  subscribe(fn: () => void): () => void {
    this.listeners.add(fn);
    return () => this.listeners.delete(fn);
  }

  private emit() {
    this.snapshotCache = null;
    this.listeners.forEach((fn) => fn());
  }

  // ---- 3D Viewport Lifecycle ----
  attach3DContainer(el: HTMLElement | null) {
    if (!el) {
      this.running = false;
      this.scene3d.unmount();
      return;
    }
    this.scene3d.mount(el);
    if (!this.running) {
      this.running = true;
      this.lastFrameTs = performance.now();
      const stepFrame = () => {
        if (!this.running) return;
        const now = performance.now();
        const dt = Math.min(0.05, Math.max(0.001, (now - this.lastFrameTs) / 1000));
        this.lastFrameTs = now;
        this.simTime += dt;
        this.tick++;
        if (this.shake > 0) this.shake = Math.max(0, this.shake - dt * 24);
        if (this.camPulse > 0) this.camPulse = Math.max(0, this.camPulse - dt * 2.8);

        this.updateSimulation(dt, now);
        const renderState = this.buildSceneRenderState();
        this.scene3d.render(renderState, dt);

        if (this.tick % 2 === 0) {
          this.projectedMarkers = this.scene3d.projectMarkers(renderState);
          this.emit();
        }
        this.scene3d.afterDraw(stepFrame);
      };
      this.scene3d.afterDraw(stepFrame);
    }
  }

  adjustCameraZoom(multiplier: number) {
    this.scene3d.adjustZoom(multiplier);
  }

  setCameraZoom(val: number) {
    this.scene3d.setZoom(val);
  }

  panCameraBy(dxPx: number, dyPx: number) {
    this.scene3d.panCameraBy(dxPx, dyPx, this.mode);
  }

  centerCamera() {
    this.scene3d.resetPan();
  }

  hasCameraPan(): boolean {
    return this.scene3d.hasPanOffset();
  }

  updateViewportHover(clientX: number, clientY: number) {
    if (this.mode === 'map' || this.mode === 'world') {
      this.scene3d.updateHoverPointer(clientX, clientY, this.mode);
    }
  }

  private updateSimulation(dt: number, now: number) {
    if (this.toasts.some((t) => t.expiresAt <= now)) {
      this.toasts = this.toasts.filter((t) => t.expiresAt > now);
      this.emit();
    }
    if (this.lootFlashes.some((f) => f.expiresAt <= now)) {
      this.lootFlashes = this.lootFlashes.filter((f) => f.expiresAt > now);
      this.emit();
    }
    if (this.skillCallout && this.skillCallout.expiresAt <= now) {
      this.skillCallout = null;
      this.emit();
    }
    if (this.edgeFlash) {
      this.edgeFlash = { color: this.edgeFlash.color, alpha: this.edgeFlash.alpha - dt * 1.9 };
      if (this.edgeFlash.alpha <= 0.02) this.edgeFlash = null;
    }

    const modalBlocking =
      !!this.activeDialog ||
      this.baseModalOpen ||
      this.towerModalOpen ||
      this.siteModalIdx !== null ||
      this.inventoryOpen ||
      !!this.activeTutorialId ||
      !!this.preBattlePreview;

    if (this.mode === 'map' && !modalBlocking) {
      this.updateMap(dt);
    } else if (this.mode === 'world' && !modalBlocking) {
      this.updateWorld(dt);
    } else if (this.mode === 'battle_load') {
      this.battleLoadTimer += dt;
      if (this.battleLoadTimer >= this.battleLoadDuration) {
        this.skipBattleLoad();
      } else if (this.tick % 4 === 0) {
        this.emit();
      }
    } else if (this.mode === 'battle' && this.BF && !this.BF.paused) {
      if (this.hitStopTimer > 0) {
        this.hitStopTimer = Math.max(0, this.hitStopTimer - dt);
        return;
      }
      const steps = this.BF.speed === 3 ? 3 : this.BF.speed === 2 ? 2 : 1;
      for (let s = 0; s < steps; s++) {
        if (this.mode !== 'battle' || !this.BF || this.BF.paused) break;
        this.bfstep(dt);
      }
    }
  }

  private buildSceneRenderState(): SceneRenderState {
    const def = LEVEL_MAPS[this.activeMapId];
    const nearby = this.mode === 'map' ? this.findNearbyInteractable() : null;
    const heroMapSprite = encodeHeroSpriteKey(this.P.k, this.P.eq, false);
    const heroWorldSprite = encodeHeroSpriteKey(this.P.k, this.P.eq, true);
    const skirmishIds = new Set(this.liveMapEnemies.map((e) => e.id));

    const liveEnemyStates: RenderLiveEnemy[] = this.liveMapEnemies.map((le) => ({
      id: le.id,
      foeKey: le.foeKey,
      name: le.name,
      lv: le.lv,
      x: le.x,
      z: le.z,
      hp: Math.max(0, Math.round(le.hp)),
      maxHp: le.maxHp,
      windup: le.windupTimer > 0 ? Math.min(1, 1 - le.windupTimer / 0.85) : 0,
      bonePile: le.bonePileTimer > 0,
      fl: le.fl,
      facingLeft: le.facingLeft,
      elite: Boolean(le.elite),
    }));

    const interactableStates: RenderMapInteractable[] = this.liveMapProps.map((pr) => ({
      id: pr.id,
      kind: pr.kind,
      name: pr.name,
      x: pr.x,
      z: pr.z,
      hp: Math.max(0, Math.round(pr.hp)),
      maxHp: pr.maxHp,
      resolved: pr.resolved,
      cd: pr.cd,
    }));

    const liveFxStates: RenderLiveFx[] = this.liveMapFx.map((f) => ({
      id: f.id,
      kind:
        f.kind === 'slash'
          ? 'slash'
          : f.kind === 'switch'
          ? 'switch'
          : f.kind === 'ult'
          ? 'ult'
          : f.kind === 'lightning'
          ? 'beam'
          : f.kind === 'dodge' || f.kind === 'heal'
          ? 'ring'
          : 'burst',
      x: f.x,
      z: f.z,
      tx: f.tx,
      tz: f.tz,
      radius: f.radius,
      color: f.color,
      t: 1 - f.life / f.maxLife,
    }));

    const livePopStates: RenderLivePop[] = this.liveMapPops.map((p) => ({
      id: p.id,
      x: p.x,
      z: p.z,
      text: p.text,
      color: p.color,
      t: 1 - p.life / p.maxLife,
    }));

    return {
      mode: this.mode,
      time: this.simTime,
      shake: this.shake,
      camPulse: this.camPulse,
      menuSelected: this.MS,
      map:
        this.mode === 'map'
          ? {
              mapId: this.activeMapId,
              heroPos: { ...this.mapHero, key: heroMapSprite },
              partyKeys: [...this.PARTY],
              troopKeys: this.expandTroopKeys(),
              stance: this.mapStance,
              dodgeActive: this.liveHeroDodgeTimer > 0,
              walkTarget: this.mapWalkTarget,
              walkPath: this.mapWalkPath.length > 0 ? this.mapWalkPath.map((p) => ({ x: p.x, z: p.z })) : undefined,
              enemies: def.enemies
                .filter((en) => !en.skirmish && !skirmishIds.has(en.id))
                .map((en) => {
                  const pos = this.mapEnemyPos.get(en.id);
                  return {
                    id: en.id,
                    foeKey: en.foeKey,
                    name: en.name,
                    lv: en.lv,
                    recPwr: en.recPwr ?? def.recPwr,
                    x: pos ? pos.x : en.x,
                    z: pos ? pos.z : en.z,
                    boss: en.boss,
                    defeated: this.defeatedEnemies.includes(en.id),
                  };
                }),
              liveEnemies: liveEnemyStates,
              interactables: interactableStates,
              liveFx: liveFxStates,
              livePops: livePopStates,
              chests: def.chests.map((ch) => ({
                id: ch.id,
                kind: ch.kind,
                x: ch.x,
                z: ch.z,
                opened: this.openedChests.includes(ch.id),
              })),
              npcs: def.npcs.map((n) => ({
                id: n.id,
                name: n.name,
                spriteKey: n.spriteKey,
                x: n.x,
                z: n.z,
                questMark: n.questMark,
                resolved: this.resolvedNpcs.includes(n.id),
              })),
              mapPois: def.mapPois.map((p) => ({
                id: p.id,
                kind: p.kind,
                name: p.name,
                x: p.x,
                z: p.z,
                resolved: this.resolvedMapPois.includes(p.id),
              })),
              ambushes: def.ambushes.map((amb) => ({
                id: amb.id,
                title: amb.title,
                x: amb.x,
                z: amb.z,
                triggered: this.triggeredAmbushes.includes(amb.id),
              })),
              revealedMinimap: this.revealedMinimapMaps.includes(this.activeMapId),
              baseLevels: {
                keep: this.base.keep,
                forge: this.base.forge,
                barracks: this.base.barracks,
                tavern: this.base.tavern,
              },
              bastionPlots: { ...this.bastionPlots },
              baseUnlocked: this.base.unlocked,
              nearbyInteractId: nearby?.id ?? null,
            }
          : undefined,
      world:
        this.mode === 'world'
          ? {
              heroPos: {
                x: this.WP.x,
                y: this.WP.y,
                rotY: this.HD >= 0 ? Math.PI / 2 : -Math.PI / 2,
                traveling: !!this.trav || !!this.worldWalkTarget,
                key: heroWorldSprite,
              },
              walkTarget: this.worldWalkTarget ? { x: this.worldWalkTarget.x, y: this.worldWalkTarget.y } : null,
              selectedCityIdx: this.sel,
              selectedSiteIdx: this.selectedSiteIdx,
              playerRank: this.P.rk,
              cityStates: CITIES.map((c) => ({
                locked: !this.canEnterCity(c),
                siege: !!c.siege,
                name: c.n,
                cap: !!c.cap,
                activeQuest: !!c.area && this.unlockedMaps.includes(c.area as MapId) && !this.clearedMaps.includes(c.area as MapId),
              })),
              siteStatuses: KINGDOM_SITES.map((_, idx) => this.getSiteStatus(idx)),
              hasBase: this.base.unlocked,
              dailyBosses: DAILY_BOSSES.map((db) => ({
                id: db.id,
                name: db.name,
                wx: db.wx,
                wy: db.wy,
                defeatedToday: this.isDailyBossDefeatedToday(db.id),
                unlocked: this.isDailyBossUnlocked(db.id),
              })),
              worldEvents: this.worldEvents.map((ev) => ({
                id: ev.id,
                title: ev.title,
                kind: ev.kind,
                wx: ev.wx,
                wy: ev.wy,
              })),
              worldFeatures: WORLD_SPECIAL_BUILDINGS.map((f) => ({
                id: f.id,
                name: f.name,
                kind: f.kind,
                targetId: f.targetId,
                wx: f.wx,
                wy: f.wy,
                unlocked: f.kind === 'tower' ? this.isTowerUnlocked() : this.isDungeonUnlocked(f.targetId),
              })),
            }
          : undefined,
      battle:
        (this.mode === 'battle' || this.mode === 'battle_load') && this.BF
          ? {
              biome: this.BF.biome,
              loadProgress:
                this.mode === 'battle_load'
                  ? Math.min(1, this.battleLoadTimer / this.battleLoadDuration)
                  : undefined,
              squads: this.BF.sq.map((s) => ({
                id: s.id,
                team: s.team,
                hero: !!s.hero,
                k: s.hero ? heroMapSprite : s.k,
                n: s.n,
                lv: s.lv || this.P.lv,
                mem: s.mem,
                memMax: s.memMax,
                hp: Math.max(0, Math.round(s.hp)),
                maxHp: s.hpEach * s.memMax,
                x: s.x,
                y: s.y,
                gridCol: s.gridCol,
                gridRow: s.gridRow,
                shield: s.shield,
                maxShield: s.maxShield,
                weaknesses: s.weaknesses,
                intent: s.intent,
                telegraphing: s.telegraphing,
                guarding: s.guarding,
                order: s.guarding ? 'GUARD' : s.order.t.toUpperCase(),
                selected: this.BF!.activeUnitId === s.id || this.BF!.sel === s,
                boss: !!s.boss,
                bossCharge: s.telegraphing ? 1 : s.bossCharge ?? 0,
                guard: s.guard,
                maxGuard: s.maxGuard,
                staggerTimer: (s.staggerTurns || 0) > 0 ? s.staggerTurns : s.staggerTimer,
                bonePileTimer: s.bonePileTimer,
                tag: s.tag,
                fl: s.fl,
                facing: s.team === 'p' ? Math.PI / 2 : -Math.PI / 2,
                attacking: !!s.ln && s.ln[2] > 0,
              })),
              pois: this.BF.pois.map((p) => ({ ...p })),
              telegraphs: this.BF.telegraphs.map(
                (t): RenderBattleTelegraph => ({
                  id: t.id,
                  shape: t.shape,
                  bx: t.bx,
                  by: t.by,
                  r: t.r,
                  progress: Math.min(1, 1 - t.timer / Math.max(0.1, t.maxTimer)),
                  color: t.el === 'light' ? '#ffe680' : t.el === 'water' ? '#52b8ff' : '#ff4438',
                  label: t.label,
                })
              ),
              objects: this.BF.objects.map(
                (o): RenderBattleObject => ({
                  id: o.id,
                  kind: o.kind,
                  name: o.name,
                  bx: o.bx,
                  by: o.by,
                  used: o.used,
                  cd: o.cd,
                })
              ),
              projs: this.BF.projs.map((pr) => ({
                x: pr.x,
                y: pr.y,
                tx: pr.tx,
                ty: pr.ty,
                color: pr.color,
                size: pr.size,
                t: 1 - pr.life / pr.maxLife,
              })),
              fx: this.BF.fx.map((f) => ({
                kind: f.kind,
                sx: f.sx,
                sy: f.sy,
                tx: f.tx,
                ty: f.ty,
                t: 1 - f.life / f.maxLife,
              })),
              pops: this.BF.pops.map((p) => ({
                x: p.x,
                y: p.y,
                text: p.text,
                color: p.color,
                t: 1 - p.life / p.maxLife,
              })),
              moveMarker: this.BF.moveMarker,
              aimPreview: null,
              activeUnitId: this.BF.activeUnitId,
              moveTiles: this.BF.moveTiles,
              attackTiles: this.BF.attackTiles,
              telegraphTiles: this.BF.telegraphTiles,
              selectedTile: this.BF.selectedTile,
              rallyPips: this.BF.rallyPips,
            }
          : undefined,
    };
  }

  private expandTroopKeys(): string[] {
    const out: string[] = [];
    ALL_TROOP_KEYS.forEach((k) => {
      const c = Math.min(2, this.P.tr[k] || 0);
      for (let i = 0; i < c; i++) out.push(k);
    });
    return out.slice(0, 6);
  }

  // ---- 3D Level Map Movement, A* Pathfinding & Interaction ----
  private isTileNodePassable(def: LevelMapDef, tx: number, tz: number): boolean {
    if (tx < 1 || tx > def.w - 2 || tz < 1 || tz > def.h - 2) return false;
    const tk = def.tiles[tz]?.[tx];
    if (!tk || isBlockedTile(tk)) return false;
    for (const st of def.structures) {
      if (st.blocks && Math.hypot(tx - st.x, tz - st.z) < (st.radius || 1.2) + 0.12) {
        return false;
      }
    }
    return true;
  }

  private isPassable(def: LevelMapDef, x: number, z: number): boolean {
    if (x < 0.8 || x > def.w - 1.8 || z < 0.8 || z > def.h - 1.8) return false;
    const checks = [
      [x - 0.28, z - 0.28],
      [x + 0.28, z - 0.28],
      [x - 0.28, z + 0.28],
      [x + 0.28, z + 0.28],
    ];
    for (const [cx, cz] of checks) {
      const tx = Math.round(cx);
      const tz = Math.round(cz);
      const tk = def.tiles[tz]?.[tx];
      if (!tk || isBlockedTile(tk)) return false;
    }
    for (const st of def.structures) {
      if (st.blocks && Math.hypot(x - st.x, z - st.z) < (st.radius || 1.2)) {
        return false;
      }
    }
    return true;
  }

  private findNearestPassableNode(def: LevelMapDef, gx: number, gz: number): [number, number] | null {
    const tx0 = Math.max(1, Math.min(def.w - 2, Math.round(gx)));
    const tz0 = Math.max(1, Math.min(def.h - 2, Math.round(gz)));
    if (this.isTileNodePassable(def, tx0, tz0)) return [tx0, tz0];

    let best: [number, number] | null = null;
    let bestD = Infinity;
    for (let r = 1; r <= 4; r++) {
      for (let dz = -r; dz <= r; dz++) {
        for (let dx = -r; dx <= r; dx++) {
          const nx = tx0 + dx;
          const nz = tz0 + dz;
          if (!this.isTileNodePassable(def, nx, nz)) continue;
          const d = Math.hypot(nx - gx, nz - gz);
          if (d < bestD) {
            bestD = d;
            best = [nx, nz];
          }
        }
      }
      if (best) return best;
    }
    return null;
  }

  private findLevelPathAStar(def: LevelMapDef, sx: number, sz: number, gx: number, gz: number): { x: number; z: number }[] {
    const startNode = this.findNearestPassableNode(def, sx, sz) ?? [Math.round(sx), Math.round(sz)];
    const goalNode = this.findNearestPassableNode(def, gx, gz);
    if (!goalNode) return [];

    const [sx0, sz0] = startNode;
    const [gx0, gz0] = goalNode;
    if (sx0 === gx0 && sz0 === gz0) {
      return this.isPassable(def, gx, gz) ? [{ x: gx, z: gz }] : [{ x: gx0, z: gz0 }];
    }

    const keyOf = (x: number, z: number) => z * def.w + x;
    const startK = keyOf(sx0, sz0);
    const goalK = keyOf(gx0, gz0);

    const openHeap: number[] = [startK];
    const inOpen = new Set<number>([startK]);
    const closed = new Set<number>();
    const gScore = new Map<number, number>([[startK, 0]]);
    const fScore = new Map<number, number>([[startK, Math.hypot(gx0 - sx0, gz0 - sz0)]]);
    const cameFrom = new Map<number, number>();

    const pushOpen = (node: number) => {
      openHeap.push(node);
      let idx = openHeap.length - 1;
      while (idx > 0) {
        const parent = (idx - 1) >> 1;
        if ((fScore.get(openHeap[idx]) ?? Infinity) < (fScore.get(openHeap[parent]) ?? Infinity)) {
          const tmp = openHeap[idx];
          openHeap[idx] = openHeap[parent];
          openHeap[parent] = tmp;
          idx = parent;
        } else break;
      }
    };
    const popOpen = (): number | undefined => {
      if (openHeap.length === 0) return undefined;
      const top = openHeap[0];
      const last = openHeap.pop()!;
      if (openHeap.length > 0) {
        openHeap[0] = last;
        let idx = 0;
        const n = openHeap.length;
        while (true) {
          let smallest = idx;
          const l = idx * 2 + 1;
          const r = idx * 2 + 2;
          if (l < n && (fScore.get(openHeap[l]) ?? Infinity) < (fScore.get(openHeap[smallest]) ?? Infinity)) smallest = l;
          if (r < n && (fScore.get(openHeap[r]) ?? Infinity) < (fScore.get(openHeap[smallest]) ?? Infinity)) smallest = r;
          if (smallest === idx) break;
          const tmp = openHeap[idx];
          openHeap[idx] = openHeap[smallest];
          openHeap[smallest] = tmp;
          idx = smallest;
        }
      }
      return top;
    };

    const dirs: [number, number, number][] = [
      [1, 0, 1],
      [-1, 0, 1],
      [0, 1, 1],
      [0, -1, 1],
      [1, 1, 1.414],
      [-1, 1, 1.414],
      [1, -1, 1.414],
      [-1, -1, 1.414],
    ];

    let iterations = 0;
    const maxIters = def.w >= 100 ? 22000 : 2500;
    while (openHeap.length > 0 && iterations++ < maxIters) {
      const curK = popOpen()!;
      inOpen.delete(curK);
      if (curK === goalK) {
        const rawPts: { x: number; z: number }[] = [];
        let trace: number | undefined = curK;
        while (trace !== undefined && trace !== startK) {
          const tx = trace % def.w;
          const tz = Math.floor(trace / def.w);
          rawPts.push({ x: tx, z: tz });
          trace = cameFrom.get(trace);
        }
        rawPts.reverse();
        if (rawPts.length > 0 && this.isPassable(def, gx, gz) && canStepElevation(def, gx0, gz0, Math.round(gx), Math.round(gz))) {
          rawPts[rawPts.length - 1] = { x: gx, z: gz };
        }
        return rawPts;
      }

      closed.add(curK);
      const cx = curK % def.w;
      const cz = Math.floor(curK / def.w);
      const curG = gScore.get(curK) ?? Infinity;

      for (const [dx, dz, stepCost] of dirs) {
        const nx = cx + dx;
        const nz = cz + dz;
        const nk = keyOf(nx, nz);
        if (closed.has(nk)) continue;
        if (!this.isTileNodePassable(def, nx, nz)) continue;
        if (!canStepElevation(def, cx, cz, nx, nz)) continue;
        if (dx !== 0 && dz !== 0) {
          if (
            !this.isTileNodePassable(def, cx + dx, cz) ||
            !this.isTileNodePassable(def, cx, cz + dz) ||
            !canStepElevation(def, cx, cz, cx + dx, cz) ||
            !canStepElevation(def, cx, cz, cx, cz + dz)
          ) {
            continue;
          }
        }
        const tentG = curG + stepCost;
        if (tentG < (gScore.get(nk) ?? Infinity)) {
          cameFrom.set(nk, curK);
          gScore.set(nk, tentG);
          fScore.set(nk, tentG + Math.hypot(gx0 - nx, gz0 - nz));
          if (!inOpen.has(nk)) {
            pushOpen(nk);
            inOpen.add(nk);
          }
        }
      }
    }
    return [];
  }

  private setMapWalkDestination(gx: number, gz: number) {
    const def = LEVEL_MAPS[this.activeMapId];
    const path = this.findLevelPathAStar(def, this.mapHero.x, this.mapHero.z, gx, gz);
    if (path.length > 0) {
      this.mapWalkPath = path;
      this.mapWalkTarget = path[path.length - 1];
    } else {
      this.mapWalkPath = [];
      this.mapWalkTarget = null;
    }
  }

  private addLivePop(x: number, z: number, text: string, color: string) {
    this.liveMapPops.push({
      id: this.nextLiveFxId++,
      x,
      z,
      text,
      color,
      life: 0.72,
      maxLife: 0.72,
    });
  }

  private addUltCharge(amount: number) {
    this.P.ultCharge = Math.max(0, Math.min(100, Math.round((this.P.ultCharge || 0) + amount)));
  }

  private addLiveFx(
    kind: LiveMapFx['kind'],
    x: number,
    z: number,
    radius: number,
    color: string,
    tx?: number,
    tz?: number
  ) {
    this.liveMapFx.push({
      id: this.nextLiveFxId++,
      kind,
      x,
      z,
      tx,
      tz,
      radius,
      color,
      life: kind === 'ult' ? 0.68 : kind === 'switch' ? 0.48 : 0.38,
      maxLife: kind === 'ult' ? 0.68 : kind === 'switch' ? 0.48 : 0.38,
    });
  }

  private damageLiveEnemy(en: LiveMapEnemyRuntime, dmg: number, el?: ElementKey, isSkill = false) {
    if (en.bonePileTimer > 0) {
      if (el === 'fire' || el === 'light') {
        en.bonePileTimer = 0;
        en.hp = 0;
        this.addLivePop(en.x, en.z, 'PURIFIED!', '#ffe680');
        this.addLiveFx('lightning', en.x, en.z, 1.8, '#ffe680');
        this.onLiveEnemySlain(en);
      } else {
        this.addLivePop(en.x, en.z, 'BONE PILE (USE FIRE/LIGHT)', '#b8c4d4');
      }
      return;
    }

    const foeDef = FOES[en.foeKey];
    const mult = getElementAdvantage(el, foeDef?.element);
    const finalDmg = Math.max(1, Math.round(dmg * mult));
    en.hp -= finalDmg;
    en.fl = 0.16;
    if (isSkill && (el === 'fire' || el === 'light')) {
      en.windupTimer = 0;
    }
    this.addLivePop(en.x, en.z, mult > 1 ? `WEAK -${finalDmg}` : `-${finalDmg}`, mult > 1 ? '#72f0ff' : '#ffd060');

    if (en.hp <= 0) {
      if (foeDef?.sp === 'reassemble' && el !== 'fire' && el !== 'light') {
        en.hp = 0;
        en.bonePileTimer = 6.5;
        en.windupTimer = 0;
        this.addLivePop(en.x, en.z, 'BONE PILE (6s)!', '#9ee0ff');
      } else {
        this.onLiveEnemySlain(en);
      }
    }
  }

  private onLiveEnemySlain(en: LiveMapEnemyRuntime) {
    this.liveMapEnemies = this.liveMapEnemies.filter((e) => e.id !== en.id);
    if (!en.sourceInteractableId && !this.defeatedEnemies.includes(en.id)) {
      this.defeatedEnemies.push(en.id);
    }
    const goldGain = 2 + Math.round(en.lv * 0.7);
    this.P.gold += goldGain;
    this.P.sup += 1;
    if (en.rp > 0) this.rank(en.rp);
    const leveled = this.gainXp(en.xp, en.lv);
    if (leveled) sfx.levelUp();
    else sfx.chest();

    const matKey = en.matDrop || 'slime_core';
    const matItem = INVENTORY_ITEMS.find((i) => i.id === matKey);
    const matAmt = en.elite ? 2 : 1;
    this.P.materials = { ...this.P.materials, [matKey]: (this.P.materials[matKey] || 0) + matAmt };
    if (matItem) {
      this.pushLootFlash(matItem.name, matItem.icon, matItem.rarity, matAmt, `Dropped by ${en.name}`);
    }
    if (rnd(100) < 18) {
      this.P.pot += 1;
      this.pushLootFlash('Field Potion', 'potion', 1, 1, 'Skirmish Supply');
    }
    this.addLivePop(en.x, en.z, `+${en.xp} XP · +${goldGain}g`, '#7ae388');
    this.save();
    this.emit();
  }

  private detonateMapBarrel(prop: LiveMapPropRuntime) {
    if (prop.resolved) return;
    prop.resolved = true;
    prop.hp = 0;
    if (!this.resolvedMapPois.includes(prop.id)) this.resolvedMapPois.push(prop.id);
    sfx.skill();
    this.shake = 10;
    this.addLiveFx('fire', prop.x, prop.z, 4.4, '#ff7847');
    this.addLivePop(prop.x, prop.z, 'OIL BLAST!', '#ff8a3a');
    for (const en of [...this.liveMapEnemies]) {
      if (Math.hypot(en.x - prop.x, en.z - prop.z) <= 4.6) {
        this.damageLiveEnemy(en, Math.max(24, this.P.atk * 4.2), 'fire', true);
      }
    }
    this.save();
    this.emit();
  }

  private fireMapCannon(prop: LiveMapPropRuntime) {
    if (prop.cd > 0) return;
    prop.cd = 10;
    sfx.skill();
    this.shake = 9;
    const targets = [...this.liveMapEnemies]
      .sort((a, b) => Math.hypot(a.x - prop.x, a.z - prop.z) - Math.hypot(b.x - prop.x, b.z - prop.z))
      .slice(0, 3);
    const tx = targets[0]?.x ?? prop.x + 6;
    const tz = targets[0]?.z ?? prop.z;
    this.addLiveFx('blast', tx, tz, 4.0, '#ffd24a');
    this.addLivePop(prop.x, prop.z, 'CANNON SALVO!', '#ffe680');
    for (const en of [...this.liveMapEnemies]) {
      if (Math.hypot(en.x - tx, en.z - tz) <= 4.5) {
        this.damageLiveEnemy(en, Math.max(28, this.P.atk * 4.5), 'fire', true);
      }
    }
    this.emit();
  }

  private damageLiveProp(prop: LiveMapPropRuntime, dmg: number) {
    if (prop.resolved) return;
    if (prop.kind === 'barrel') {
      this.detonateMapBarrel(prop);
      return;
    }
    if (prop.kind === 'cannon') {
      this.fireMapCannon(prop);
      return;
    }
    prop.hp -= Math.max(1, Math.round(dmg));
    this.addLivePop(prop.x, prop.z, `-${Math.round(dmg)}`, '#ffa450');
    if (prop.hp <= 0) {
      prop.resolved = true;
      if (!this.resolvedMapPois.includes(prop.id)) this.resolvedMapPois.push(prop.id);
      const isTotem = prop.kind === 'totem';
      const matKey = isTotem ? 'necro_dust' : 'volatile_core';
      const matDef = INVENTORY_ITEMS.find((i) => i.id === matKey);
      this.P.materials = { ...this.P.materials, [matKey]: (this.P.materials[matKey] || 0) + 2 };
      this.P.ore += 1;
      if (matDef) this.pushLootFlash(matDef.name, matDef.icon, matDef.rarity, 2, `${prop.name} Destroyed!`);
      this.pushToast(`${prop.name} Purged!`, '+2 Alchemy Mats · +1 Ember Ore', isTotem ? 'skull' : 'fire', 'good');
      this.addLiveFx('blast', prop.x, prop.z, 3.2, isTotem ? '#ffe680' : '#66ff99');
      this.save();
      this.emit();
    }
  }

  setMapStance(stance: MapSquadStance) {
    if (this.mapStance === stance) return;
    this.mapStance = stance;
    sfx.click();
    const desc: Record<MapSquadStance, string> = {
      follow: 'Escort Follow: Company marches alongside Hero',
      charge: 'Charge Stance: Troops actively hunt nearby Slimes & Nests',
      guard: 'Shield Guard: Tight defensive ring (-30% damage)',
      volley: 'Volley Focus: Concentrate fire on highest threat',
    };
    this.say(desc[stance]);
    this.emit();
  }

  heroLiveAttack() {
    if (this.mode !== 'map' || this.liveHeroAtkCd > 0) return;
    this.liveHeroAtkCd = 0.45;
    sfx.hit();
    const atkEl = this.P.element;
    const fxX = this.mapHero.x + Math.sin(this.mapHero.rotY) * 1.4;
    const fxZ = this.mapHero.z + Math.cos(this.mapHero.rotY) * 1.4;
    this.addLiveFx('slash', fxX, fxZ, 2.3, ELEMENTS_META[atkEl].color);
    let hitSomething = false;
    for (const en of [...this.liveMapEnemies]) {
      if (Math.hypot(en.x - this.mapHero.x, en.z - this.mapHero.z) <= 3.1) {
        this.damageLiveEnemy(en, this.P.atk * 1.25 + rnd(3), atkEl, false);
        hitSomething = true;
      }
    }
    for (const pr of this.liveMapProps) {
      if (!pr.resolved && Math.hypot(pr.x - this.mapHero.x, pr.z - this.mapHero.z) <= 3.1) {
        this.damageLiveProp(pr, this.P.atk * 1.3);
        hitSomething = true;
      }
    }
    if (hitSomething) {
      this.addUltCharge(10);
    } else {
      this.addLivePop(fxX, fxZ, 'SWING', '#d4c3a3');
    }
    this.emit();
  }

  heroLiveDodge() {
    if (this.mode !== 'map' || this.liveHeroDodgeCd > 0) return;
    this.liveHeroDodgeCd = 2.6;
    this.liveHeroDodgeTimer = 0.55;
    sfx.arrow();
    const def = LEVEL_MAPS[this.activeMapId];
    const dirX = Math.sin(this.mapHero.rotY);
    const dirZ = Math.cos(this.mapHero.rotY);
    const nx = this.mapHero.x + dirX * 2.4;
    const nz = this.mapHero.z + dirZ * 2.4;
    if (this.isPassable(def, nx, nz)) {
      this.mapHero.x = nx;
      this.mapHero.z = nz;
    }
    this.addLiveFx('dodge', this.mapHero.x, this.mapHero.z, 1.5, '#72e3ff');
    this.addLivePop(this.mapHero.x, this.mapHero.z, 'DODGE!', '#72e3ff');
    this.emit();
  }

  heroLiveSwitch() {
    if (this.mode !== 'map') return;
    if (this.liveSwitchCd > 0) {
      this.say(`Switch recharging (${this.liveSwitchCd.toFixed(1)}s).`);
      return;
    }
    const def = LEVEL_MAPS[this.activeMapId];
    const oldX = this.mapHero.x;
    const oldZ = this.mapHero.z;
    const backX = oldX - Math.sin(this.mapHero.rotY) * 2.1;
    const backZ = oldZ - Math.cos(this.mapHero.rotY) * 2.1;
    if (this.isPassable(def, backX, backZ)) {
      this.mapHero.x = backX;
      this.mapHero.z = backZ;
    }
    this.liveSwitchCd = 5.5;
    this.liveHeroDodgeTimer = Math.max(this.liveHeroDodgeTimer, 0.65);

    const nearTarget = this.liveMapEnemies
      .filter((e) => Math.hypot(e.x - oldX, e.z - oldZ) <= 9.0)
      .sort((a, b) => Math.hypot(a.x - oldX, a.z - oldZ) - Math.hypot(b.x - oldX, b.z - oldZ))[0];
    const strikeX = nearTarget ? nearTarget.x : oldX + Math.sin(this.mapHero.rotY) * 2.4;
    const strikeZ = nearTarget ? nearTarget.z : oldZ + Math.cos(this.mapHero.rotY) * 2.4;

    this.addLiveFx('switch', oldX, oldZ, 2.8, '#5ce1ff', strikeX, strikeZ);
    const hasTroops = this.expandTroopKeys().length > 0;
    this.addLivePop(strikeX, strikeZ, 'SWITCH!', '#5ce1ff');
    this.triggerCombatSpectacle(
      'SWITCH!',
      hasTroops ? 'Hero Vaults Back · Vanguard Strikes Forward' : 'Phantom Afterimage Cross-Strike',
      '#5ce1ff',
      0.06,
      0.85,
      0.34,
      'switch'
    );
    sfx.skill();
    this.addUltCharge(18);

    const dmg = Math.max(4, Math.round(this.P.atk * 1.55));
    for (const en of [...this.liveMapEnemies]) {
      if (Math.hypot(en.x - strikeX, en.z - strikeZ) <= 3.0) {
        this.damageLiveEnemy(en, dmg, this.P.element, true);
      }
    }
    for (const pr of this.liveMapProps) {
      if (!pr.resolved && Math.hypot(pr.x - strikeX, pr.z - strikeZ) <= 3.0) {
        this.damageLiveProp(pr, dmg * 1.2);
      }
    }
    this.emit();
  }

  castLiveMapTactical() {
    if (this.mode !== 'map') return;
    if (this.liveTacticalCd > 0) {
      this.say(`Tactical Art recharging (${this.liveTacticalCd.toFixed(1)}s).`);
      return;
    }
    const baseCk = this.baseClassOfPlayer() || 'sword';
    const tact = TACTICAL_SKILLS[baseCk];
    const def = LEVEL_MAPS[this.activeMapId];
    this.liveTacticalCd = tact.cd;
    this.liveHeroDodgeTimer = Math.max(this.liveHeroDodgeTimer, 0.6);
    sfx.skill();
    this.addUltCharge(14);

    const dirX = Math.sin(this.mapHero.rotY);
    const dirZ = Math.cos(this.mapHero.rotY);
    const stepMult = baseCk === 'ranger' ? -2.3 : 2.6;
    const nx = this.mapHero.x + dirX * stepMult;
    const nz = this.mapHero.z + dirZ * stepMult;
    if (this.isPassable(def, nx, nz)) {
      this.mapHero.x = nx;
      this.mapHero.z = nz;
    }

    const nearTarget = this.liveMapEnemies
      .filter((e) => Math.hypot(e.x - this.mapHero.x, e.z - this.mapHero.z) <= 9.0)
      .sort((a, b) => Math.hypot(a.x - this.mapHero.x, a.z - this.mapHero.z) - Math.hypot(b.x - this.mapHero.x, b.z - this.mapHero.z))[0];
    const tx = nearTarget ? nearTarget.x : this.mapHero.x + dirX * 2.2;
    const tz = nearTarget ? nearTarget.z : this.mapHero.z + dirZ * 2.2;
    this.addLiveFx(baseCk === 'sword' ? 'slash' : 'blast', tx, tz, 2.7, '#72e3ff');
    this.addLivePop(this.mapHero.x, this.mapHero.z, `${tact.name.toUpperCase()}!`, '#72e3ff');

    const dmg = Math.max(4, Math.round(this.P.atk * 1.45));
    for (const en of [...this.liveMapEnemies]) {
      if (Math.hypot(en.x - tx, en.z - tz) <= 2.9) {
        this.damageLiveEnemy(en, dmg, this.P.element, true);
      }
    }
    this.emit();
  }

  castLiveMapSignature() {
    if (this.mode !== 'map') return;
    if (this.liveSigCd > 0) {
      this.say(`Signature Art recharging (${this.liveSigCd.toFixed(1)}s).`);
      return;
    }
    const spec = this.getHeroSkillSpec(0);
    const ascDef = this.P.ascension ? ASCENSION_MAP[this.P.ascension] : null;
    const baseDef = this.baseClassOfPlayer() ? CL[this.baseClassOfPlayer()!] : CL.sword;
    const sigName = ascDef ? ascDef.sk : baseDef.sk;
    const elColor = ELEMENTS_META[this.P.element].color;
    this.liveSigCd = 8.0;
    sfx.skill();
    this.shake = 7;
    this.addUltCharge(18);

    const nearTarget = this.liveMapEnemies
      .filter((e) => Math.hypot(e.x - this.mapHero.x, e.z - this.mapHero.z) <= 10)
      .sort((a, b) => Math.hypot(a.x - this.mapHero.x, a.z - this.mapHero.z) - Math.hypot(b.x - this.mapHero.x, b.z - this.mapHero.z))[0];
    const cx = nearTarget ? nearTarget.x : this.mapHero.x + Math.sin(this.mapHero.rotY) * 2.5;
    const cz = nearTarget ? nearTarget.z : this.mapHero.z + Math.cos(this.mapHero.rotY) * 2.5;
    const radius = Math.max(2.9, spec.radius / 11);
    this.addLiveFx('slash', cx, cz, radius, elColor);
    this.addLivePop(cx, cz, `${sigName.toUpperCase()}!`, elColor);
    this.triggerCombatSpectacle(`${sigName.toUpperCase()}!`, 'Signature Martial Art', elColor, 0.05, 0.75, 0.28, 'connect');

    const dmg = Math.max(5, Math.round(this.P.atk * 2.05 * (1 + this.totalSkl() / 120)));
    for (const en of [...this.liveMapEnemies]) {
      if (Math.hypot(en.x - cx, en.z - cz) <= radius + 0.6) {
        this.damageLiveEnemy(en, dmg, this.P.element, true);
      }
    }
    for (const pr of this.liveMapProps) {
      if (!pr.resolved && Math.hypot(pr.x - cx, pr.z - cz) <= radius + 0.6) {
        this.damageLiveProp(pr, dmg * 1.25);
      }
    }
    this.emit();
  }

  castLiveMapWarCry() {
    if (this.mode !== 'map') return;
    if (this.liveWarCryCd > 0) {
      this.say(`War Cry recharging (${this.liveWarCryCd.toFixed(1)}s).`);
      return;
    }
    this.liveWarCryCd = 14.0;
    const heal = Math.max(3, Math.round(this.P.max * 0.08));
    this.P.hp = Math.min(this.P.max, this.P.hp + heal);
    sfx.rankUp();
    this.addUltCharge(14);
    this.addLiveFx('blast', this.mapHero.x, this.mapHero.z, 3.6, '#ffd24a');
    this.addLivePop(this.mapHero.x, this.mapHero.z, `WAR CRY +${heal} HP!`, '#ffd24a');
    this.triggerCombatSpectacle('COMMANDER’S WAR CRY!', '+8% HP · +14% Overdrive', '#ffd24a', 0.04, 0.6, 0.25);
    this.emit();
  }

  castLiveMapUltimate() {
    if (this.mode !== 'map') return;
    if (this.P.ultCharge < 100) {
      this.say(`Overdrive at ${this.P.ultCharge}% — reach 100% to unleash Class Ultimate!`);
      return;
    }
    const baseCk = this.baseClassOfPlayer() || 'sword';
    const ult = ULTIMATE_SKILLS[baseCk];
    this.P.ultCharge = 0;
    sfx.rankUp();
    this.shake = 14;

    const nearTarget = this.liveMapEnemies
      .filter((e) => Math.hypot(e.x - this.mapHero.x, e.z - this.mapHero.z) <= 12)
      .sort((a, b) => Math.hypot(a.x - this.mapHero.x, a.z - this.mapHero.z) - Math.hypot(b.x - this.mapHero.x, b.z - this.mapHero.z))[0];
    const cx = nearTarget ? nearTarget.x : this.mapHero.x + Math.sin(this.mapHero.rotY) * 2.8;
    const cz = nearTarget ? nearTarget.z : this.mapHero.z + Math.cos(this.mapHero.rotY) * 2.8;

    this.addLiveFx('ult', cx, cz, 4.4, ult.color);
    this.addLivePop(cx, cz, ult.name.toUpperCase(), ult.color);
    this.triggerCombatSpectacle(`${ult.name.toUpperCase()}!`, ult.subtitle, ult.color, 0.085, 1.15, 0.48, 'ultimate');

    const dmg = Math.max(12, Math.round(this.P.atk * ult.dmgMult * (1 + this.totalSkl() / 110)));
    for (const en of [...this.liveMapEnemies]) {
      if (Math.hypot(en.x - cx, en.z - cz) <= 4.8) {
        this.damageLiveEnemy(en, dmg, this.P.element, true);
      }
    }
    for (const pr of this.liveMapProps) {
      if (!pr.resolved && Math.hypot(pr.x - cx, pr.z - cz) <= 4.8) {
        this.damageLiveProp(pr, dmg * 1.4);
      }
    }
    this.emit();
  }

  castLiveMapSkill(slotIdx: 0 | 1 | 2) {
    if (this.mode !== 'map') return;
    if (this.liveSkillCds[slotIdx] > 0) {
      this.say('Skill is recharging.');
      return;
    }
    const skillId = this.P.equippedSkills[slotIdx];
    const sk = skillId ? ELEMENTAL_SKILL_MAP[skillId] : undefined;
    if (!sk) return;

    this.P.element = sk.element;
    this.liveSkillCds[slotIdx] = sk.cooldown;
    sfx.skill();
    this.addUltCharge(16);
    const elColor = ELEMENTS_META[sk.element].color;
    const nearTarget = this.liveMapEnemies
      .filter((e) => Math.hypot(e.x - this.mapHero.x, e.z - this.mapHero.z) <= 9.5)
      .sort((a, b) => Math.hypot(a.x - this.mapHero.x, a.z - this.mapHero.z) - Math.hypot(b.x - this.mapHero.x, b.z - this.mapHero.z))[0];
    const cx = nearTarget ? nearTarget.x : this.mapHero.x + Math.sin(this.mapHero.rotY) * 2.6;
    const cz = nearTarget ? nearTarget.z : this.mapHero.z + Math.cos(this.mapHero.rotY) * 2.6;
    const blastRadius = Math.max(2.6, sk.radius / 12);

    this.addLiveFx(sk.element === 'light' ? 'lightning' : sk.element === 'fire' ? 'fire' : 'slash', cx, cz, blastRadius, elColor);
    this.addLivePop(this.mapHero.x, this.mapHero.z, `${sk.name}!`, elColor);

    const dmg = Math.round(this.P.atk * sk.dmgMult * (1 + this.totalSkl() / 120));
    for (const en of [...this.liveMapEnemies]) {
      if (Math.hypot(en.x - cx, en.z - cz) <= blastRadius + 0.8) {
        this.damageLiveEnemy(en, dmg, sk.element, true);
      }
    }
    for (const pr of this.liveMapProps) {
      if (!pr.resolved && Math.hypot(pr.x - cx, pr.z - cz) <= blastRadius + 0.8) {
        this.damageLiveProp(pr, dmg * 1.2);
      }
    }
    if (sk.healPct) {
      const heal = Math.max(3, Math.round((this.P.max * sk.healPct) / 100));
      this.P.hp = Math.min(this.P.max, this.P.hp + heal);
      this.addLivePop(this.mapHero.x, this.mapHero.z - 0.5, `+${heal} HP`, '#68e8ff');
    }
    this.emit();
  }

  triggerNearbyMapProp() {
    if (this.mode !== 'map') return;
    const pr = this.liveMapProps.find((p) => !p.resolved && Math.hypot(p.x - this.mapHero.x, p.z - this.mapHero.z) <= 3.2);
    if (!pr) return;
    this.damageLiveProp(pr, this.P.atk * 1.5);
  }

  private updateMap(dt: number) {
    const def = LEVEL_MAPS[this.activeMapId];
    if (this.liveHeroAtkCd > 0) this.liveHeroAtkCd = Math.max(0, this.liveHeroAtkCd - dt);
    if (this.liveHeroDodgeCd > 0) this.liveHeroDodgeCd = Math.max(0, this.liveHeroDodgeCd - dt);
    if (this.liveHeroDodgeTimer > 0) this.liveHeroDodgeTimer = Math.max(0, this.liveHeroDodgeTimer - dt);
    if (this.liveSwitchCd > 0) this.liveSwitchCd = Math.max(0, this.liveSwitchCd - dt);
    if (this.liveTacticalCd > 0) this.liveTacticalCd = Math.max(0, this.liveTacticalCd - dt);
    if (this.liveSigCd > 0) this.liveSigCd = Math.max(0, this.liveSigCd - dt);
    if (this.liveWarCryCd > 0) this.liveWarCryCd = Math.max(0, this.liveWarCryCd - dt);
    for (let i = 0; i < 3; i++) {
      if (this.liveSkillCds[i] > 0) this.liveSkillCds[i] = Math.max(0, this.liveSkillCds[i] - dt);
    }
    this.liveMapFx = this.liveMapFx.filter((f) => {
      f.life -= dt;
      return f.life > 0;
    });
    this.liveMapPops = this.liveMapPops.filter((p) => {
      p.life -= dt;
      return p.life > 0;
    });

    let dx = 0;
    let dz = 0;
    const curTk = def.tiles[Math.round(this.mapHero.z)]?.[Math.round(this.mapHero.x)];
    const roadBoost = curTk === 'R' || curTk === 'C' || curTk === 'B' ? 1.8 : 0;
    const speed = (def.w >= 100 ? 11.2 : 5.8) + roadBoost + this.totalSpd() * 0.045;

    if (this.heldDir) {
      dx = this.heldDir[0];
      dz = this.heldDir[1];
      this.mapWalkTarget = null;
      this.mapWalkPath = [];
      this.pendingMapTarget = null;
    } else if (this.mapWalkPath.length > 0) {
      while (this.mapWalkPath.length > 0) {
        const wp = this.mapWalkPath[0];
        const dist = Math.hypot(wp.x - this.mapHero.x, wp.z - this.mapHero.z);
        if (dist < 0.34) {
          this.mapWalkPath.shift();
        } else {
          dx = (wp.x - this.mapHero.x) / dist;
          dz = (wp.z - this.mapHero.z) / dist;
          break;
        }
      }
      if (this.mapWalkPath.length === 0) {
        this.mapWalkTarget = null;
      }
    } else if (this.mapWalkTarget) {
      const tx = this.mapWalkTarget.x - this.mapHero.x;
      const tz = this.mapWalkTarget.z - this.mapHero.z;
      const dist = Math.hypot(tx, tz);
      if (dist < 0.25) {
        this.mapWalkTarget = null;
      } else {
        dx = tx / dist;
        dz = tz / dist;
      }
    }

    const len = Math.hypot(dx, dz);
    if (len > 0.01) {
      this.mapTravelMul = Math.min(1, this.mapTravelMul + dt * 7.5);
      const effSpeed = speed * (0.35 + 0.65 * this.mapTravelMul);
      const ux = dx / len;
      const uz = dz / len;
      const stepX = ux * effSpeed * dt;
      const stepZ = uz * effSpeed * dt;
      let moved = false;
      const curTx = Math.round(this.mapHero.x);
      const curTz = Math.round(this.mapHero.z);

      const nx = this.mapHero.x + stepX;
      if (this.isPassable(def, nx, this.mapHero.z) && canStepElevation(def, curTx, curTz, Math.round(nx), curTz)) {
        this.mapHero.x = nx;
        moved = true;
      }
      const nz = this.mapHero.z + stepZ;
      if (this.isPassable(def, this.mapHero.x, nz) && canStepElevation(def, Math.round(this.mapHero.x), curTz, Math.round(this.mapHero.x), Math.round(nz))) {
        this.mapHero.z = nz;
        moved = true;
      }
      this.mapHero.rotY = Math.atan2(ux, uz);
      this.mapHero.moving = moved;
      if (!moved) {
        this.mapWalkTarget = null;
        this.mapWalkPath = [];
        this.mapTravelMul = 0;
      }
    } else {
      this.mapHero.moving = false;
      this.mapTravelMul = Math.max(0, this.mapTravelMul - dt * 9);
    }

    // Complete pending click-to-interact when close enough
    if (this.pendingMapTarget) {
      const d = Math.hypot(this.mapHero.x - this.pendingMapTarget.x, this.mapHero.z - this.pendingMapTarget.z);
      if (d <= 2.45) {
        const tgt = this.pendingMapTarget;
        this.pendingMapTarget = null;
        this.mapWalkTarget = null;
        this.mapWalkPath = [];
        this.triggerMapTarget(tgt.kind, tgt.id);
        return;
      }
    }

    // Surprise Ambush Zones!
    for (const amb of def.ambushes) {
      if (this.triggeredAmbushes.includes(amb.id)) continue;
      const d = Math.hypot(this.mapHero.x - amb.x, this.mapHero.z - amb.z);
      if (d < amb.radius) {
        this.triggeredAmbushes.push(amb.id);
        this.mapWalkTarget = null;
        this.mapWalkPath = [];
        this.pendingMapTarget = null;
        this.heldDir = null;
        this.triggerCombatSpectacle('AMBUSH!', amb.title, '#ff4d38', 0.05, 0.7, 0.35);
        this.pendingBattle = {
          kind: 'ambush',
          mapId: this.activeMapId,
          ambushId: amb.id,
          ambush: amb,
          returnMode: 'map',
        };
        this.say(amb.ambushText);
        this.fight(amb.foeKey, {
          lv: amb.lv,
          count: amb.count,
          pool: amb.pool,
          biome: amb.biome ?? def.biome,
        });
        return;
      }
    }

    // Live Skirmish Enemies (Real-time on the map, zero loading screen!)
    for (const le of [...this.liveMapEnemies]) {
      if (le.fl > 0) le.fl = Math.max(0, le.fl - dt);
      if (le.bonePileTimer > 0) {
        le.bonePileTimer -= dt;
        if (le.bonePileTimer <= 0) {
          le.bonePileTimer = 0;
          le.hp = Math.round(le.maxHp * 0.55);
          this.addLivePop(le.x, le.z, 'REASSEMBLED!', '#9ee0ff');
        }
        continue;
      }
      const dToHero = Math.hypot(this.mapHero.x - le.x, this.mapHero.z - le.z);
      if (le.windupTimer > 0) {
        le.windupTimer -= dt;
        if (le.windupTimer <= 0) {
          if (dToHero <= 2.35 && this.liveHeroDodgeTimer <= 0) {
            const raw = Math.max(1, le.atk - Math.floor(this.totalDef() * 0.55));
            const dmg = this.mapStance === 'guard' ? Math.max(1, Math.round(raw * 0.7)) : raw;
            this.P.hp = Math.max(1, this.P.hp - dmg);
            this.addLivePop(this.mapHero.x, this.mapHero.z, `-${dmg}`, '#ff4d38');
            sfx.hit();
            if (this.P.hp <= 1) {
              this.P.hp = Math.round(this.P.max * 0.5);
              this.mapHero.x = def.spawn.x;
              this.mapHero.z = def.spawn.z;
              this.pushToast('Retreated to Safe Camp', 'Recovered 50% HP', 'potion', 'warn');
            }
          } else if (this.liveHeroDodgeTimer > 0) {
            this.addLivePop(this.mapHero.x, this.mapHero.z, 'EVADED!', '#72e3ff');
          }
        }
      } else if (dToHero <= 1.85) {
        le.windupTimer = 0.85;
      } else if (dToHero <= 6.2) {
        const step = 2.6 * dt;
        const ux = (this.mapHero.x - le.x) / Math.max(0.1, dToHero);
        const uz = (this.mapHero.z - le.z) / Math.max(0.1, dToHero);
        le.facingLeft = ux < 0;
        const nx = le.x + ux * step;
        const nz = le.z + uz * step;
        if (this.isPassable(def, nx, nz)) {
          le.x = nx;
          le.z = nz;
        }
      } else {
        const ang = this.simTime * 0.8 + le.homeX;
        const tx = le.homeX + Math.sin(ang) * le.patrolRadius * 0.55;
        const tz = le.homeZ + Math.cos(ang * 0.8) * le.patrolRadius * 0.55;
        const dHome = Math.hypot(tx - le.x, tz - le.z);
        if (dHome > 0.15) {
          le.x += ((tx - le.x) / dHome) * 1.4 * dt;
          le.z += ((tz - le.z) / dHome) * 1.4 * dt;
        }
      }
    }

    // Live Map Interactables (Slime Nests / Skeleton Totems spawn packs; Cannons cool down)
    for (const pr of this.liveMapProps) {
      if (pr.cd > 0) pr.cd = Math.max(0, pr.cd - dt);
      if (pr.resolved) continue;
      if ((pr.kind === 'nest' || pr.kind === 'totem') && pr.foeSpawn) {
        pr.spawnCd -= dt;
        if (pr.spawnCd <= 0) {
          pr.spawnCd = 16;
          const activeFromProp = this.liveMapEnemies.filter((e) => e.sourceInteractableId === pr.id).length;
          if (activeFromProp < 1 && this.liveMapEnemies.length < 14 && Math.hypot(pr.x - this.mapHero.x, pr.z - this.mapHero.z) < 16) {
            const f = FOES[pr.foeSpawn] || FOES.slime;
            const lv = Math.max(1, def.tier === 1 ? 8 : 3);
            const maxHp = Math.max(18, Math.round(f.hp * (1 + 0.15 * (lv - 1))));
            this.liveMapEnemies.push({
              id: `${pr.id}_sp_${Date.now()}_${rnd(99)}`,
              foeKey: pr.foeSpawn,
              name: f.n,
              lv,
              x: pr.x + (rnd(2) ? 1.2 : -1.2),
              z: pr.z + 1.0,
              homeX: pr.x,
              homeZ: pr.z,
              patrolRadius: 3,
              hp: maxHp,
              maxHp,
              atk: Math.max(3, f.atk),
              xp: f.xp,
              rp: 0,
              matDrop: f.matDrop || (pr.kind === 'totem' ? 'bone_shard' : 'slime_core'),
              windupTimer: 0,
              bonePileTimer: 0,
              fl: 0,
              facingLeft: true,
              sourceInteractableId: pr.id,
            });
            this.addLivePop(pr.x, pr.z, pr.kind === 'totem' ? 'RISEN!' : 'SPAWNED!', '#ff7847');
          }
        }
      }
    }

    // Squad Escort AI assisting in Live Skirmishes (respects mapStance!)
    const escortCount = Math.min(4, this.expandTroopKeys().length);
    if (escortCount > 0 && this.liveMapEnemies.length > 0) {
      const heroNearby = this.liveMapEnemies
        .filter((e) => Math.hypot(e.x - this.mapHero.x, e.z - this.mapHero.z) <= (this.mapStance === 'charge' ? 10 : 6.2))
        .sort((a, b) => (this.mapStance === 'volley' ? b.hp - a.hp : Math.hypot(a.x - this.mapHero.x, a.z - this.mapHero.z) - Math.hypot(b.x - this.mapHero.x, b.z - this.mapHero.z)));
      if (heroNearby.length > 0) {
        const target = heroNearby[0];
        for (let idx = 0; idx < escortCount; idx++) {
          const st = this.escortOffsets.get(idx) ?? { x: this.mapHero.x, z: this.mapHero.z, atkCd: 0.4 * idx, facingLeft: false };
          st.atkCd -= dt;
          if (st.atkCd <= 0) {
            st.atkCd = this.mapStance === 'volley' ? 1.2 : this.mapStance === 'charge' ? 1.35 : 1.7;
            const dEscort = Math.hypot(target.x - this.mapHero.x, target.z - this.mapHero.z);
            if (dEscort <= (this.mapStance === 'volley' ? 7.5 : 5.5)) {
              const escortDmg = Math.max(2, Math.round((this.P.atk * 0.45 + 2) * (this.mapStance === 'guard' ? 0.8 : 1.05)));
              this.damageLiveEnemy(target, escortDmg, undefined, false);
              if (idx === 0) this.addLiveFx('slash', target.x, target.z, 1.4, '#d4a359');
            }
          }
          this.escortOffsets.set(idx, st);
        }
      }
    }

    // Update roaming set-piece enemy patrols & contact aggro (skip skirmish foes)
    for (const en of def.enemies) {
      if (en.skirmish || this.defeatedEnemies.includes(en.id)) continue;
      const rec = this.mapEnemyPos.get(en.id);
      if (!rec) continue;
      rec.phase += dt * 1.4;
      rec.x = en.x + Math.sin(rec.phase) * en.patrolRadius * 0.6;
      rec.z = en.z + Math.cos(rec.phase * 0.7) * en.patrolRadius * 0.5;

      const d = Math.hypot(this.mapHero.x - rec.x, this.mapHero.z - rec.z);
      if (d < (en.boss ? 1.65 : 1.35)) {
        this.startMapEnemyBattle(en);
        return;
      }
    }

    // Auto-step on exit gate
    for (const gt of def.gates) {
      if (Math.hypot(this.mapHero.x - gt.x, this.mapHero.z - gt.z) < 1.35) {
        if (gt.target === 'world') this.returnToWorldMap();
        else this.enterMap(gt.target);
        return;
      }
    }
  }

  private findNearbyInteractable(): { kind: 'npc' | 'chest' | 'gate' | 'mapPoi'; id: string; label: string } | null {
    const def = LEVEL_MAPS[this.activeMapId];
    for (const ch of def.chests) {
      if (!this.openedChests.includes(ch.id) && Math.hypot(this.mapHero.x - ch.x, this.mapHero.z - ch.z) < 2.2) {
        return { kind: 'chest', id: ch.id, label: `Open ${ch.kind === 'gild' ? 'Gilded Chest' : ch.kind === 'iron' ? 'Strongbox' : ch.kind === 'crate' ? 'Field Crate' : 'Chest'}` };
      }
    }
    for (const poi of def.mapPois) {
      if (!this.resolvedMapPois.includes(poi.id) && Math.hypot(this.mapHero.x - poi.x, this.mapHero.z - poi.z) < (poi.radius || 2.3)) {
        const lbl =
          poi.kind === 'shrine'
            ? `Pray at ${poi.name}`
            : poi.kind === 'lookout'
            ? `Climb ${poi.name}`
            : poi.kind === 'rift'
            ? `Purge ${poi.name}`
            : poi.kind === 'switch'
            ? `Activate ${poi.name}`
            : poi.kind === 'camp'
            ? `Rest at ${poi.name}`
            : `Search ${poi.name}`;
        return { kind: 'mapPoi', id: poi.id, label: lbl };
      }
    }
    for (const npc of def.npcs) {
      if (Math.hypot(this.mapHero.x - npc.x, this.mapHero.z - npc.z) < 2.5) {
        return { kind: 'npc', id: npc.id, label: `Talk to ${npc.name}` };
      }
    }
    for (const gt of def.gates) {
      if (Math.hypot(this.mapHero.x - gt.x, this.mapHero.z - gt.z) < 2.4) {
        return { kind: 'gate', id: gt.id, label: gt.label };
      }
    }
    return null;
  }

  interactNearest() {
    if (this.mode !== 'map') return;
    const near = this.findNearbyInteractable();
    if (near) {
      this.triggerMapTarget(near.kind, near.id);
      return;
    }
    const nearProp = this.liveMapProps.find((p) => !p.resolved && Math.hypot(p.x - this.mapHero.x, p.z - this.mapHero.z) <= 3.0);
    if (nearProp) {
      this.triggerMapTarget('interactable', nearProp.id);
    }
  }

  private triggerMapTarget(kind: 'npc' | 'chest' | 'enemy' | 'gate' | 'mapPoi' | 'bastionPlot' | 'interactable', id: string) {
    if (kind === 'interactable') {
      const pr = this.liveMapProps.find((p) => p.id === id && !p.resolved);
      if (pr) this.damageLiveProp(pr, this.P.atk * 1.6);
      return;
    }
    const def = LEVEL_MAPS[this.activeMapId];
    if (kind === 'chest') {
      const ch = def.chests.find((c) => c.id === id);
      if (!ch || this.openedChests.includes(ch.id)) return;
      this.openedChests.push(ch.id);
      const bonusSup = ch.randomSupply ? 1 + rnd(3) : 0;
      const bonusTim = ch.randomSupply ? 1 + rnd(3) : 0;
      const bonusOre = ch.randomSupply && rnd(100) < 45 ? 1 : 0;
      const supGain = ch.sup + bonusSup;
      const timGain = (ch.timber || 0) + bonusTim;
      const oreGain = (ch.ore || 0) + bonusOre;
      this.P.gold += ch.gold;
      this.P.sup += supGain;
      if (timGain) this.P.timber += timGain;
      if (oreGain) this.P.ore += oreGain;
      if (ch.pot) this.P.pot += ch.pot;
      if (ch.seals) this.P.callSeals += ch.seals;
      sfx.chest();
      this.pushToast(
        ch.randomSupply ? 'Field Cache Looted' : 'Chest Opened',
        `+${ch.gold}g · +${supGain} Rat${timGain ? ` · +${timGain} Tim` : ''}${oreGain ? ` · +${oreGain} Ore` : ''}${ch.seals ? ` · +${ch.seals} Seal` : ''}${ch.pot ? ` · +${ch.pot} Pot` : ''}`,
        ch.seals ? 'seal' : timGain > 0 && !oreGain ? 'timber' : oreGain ? 'ore' : 'gold',
        'gold'
      );
      this.say(
        `Looted cache: +${ch.gold} Gold, +${supGain} Rations${timGain ? `, +${timGain} Timber` : ''}${oreGain ? `, +${oreGain} Ember Ore` : ''}${ch.seals ? `, +${ch.seals} War Seal` : ''}${ch.pot ? `, +${ch.pot} Potion` : ''}.`
      );
      if (ch.gearRarity !== undefined) {
        this.found(this.rg(ch.gearRarity, ch.tier, undefined, provinceOfMap(this.activeMapId)), true);
      }
      if (ch.rp > 0) this.rank(ch.rp);
      this.save();
      this.emit();
      return;
    }

    if (kind === 'mapPoi') {
      const poi = def.mapPois.find((p) => p.id === id);
      if (!poi || this.resolvedMapPois.includes(poi.id)) return;
      if (poi.kind === 'shrine') {
        this.resolvedMapPois.push(poi.id);
        this.P.hp = this.P.max;
        this.P.pot += 1;
        sfx.heal();
        this.pushToast(poi.name, 'Full HP Restored · +1 Potion', 'shrine', 'good');
        this.say(`${poi.name}: Sanctuary waters restore your Hero HP and grant +1 Potion.`);
        this.save();
        this.emit();
      } else if (poi.kind === 'lookout') {
        this.resolvedMapPois.push(poi.id);
        if (!this.revealedMinimapMaps.includes(this.activeMapId)) {
          this.revealedMinimapMaps.push(this.activeMapId);
        }
        this.P.callSeals += 1;
        this.P.sup += 4;
        sfx.rankUp();
        this.pushToast(`${poi.name} Surveyed`, 'Ambush Spots Revealed · +1 Seal · +4 Rations', 'banner', 'gold');
        this.say(`${poi.name}: Revealed enemy ambushes on the minimap and recovered +1 War Seal & +4 Rations.`);
        this.save();
        this.emit();
      } else if (poi.kind === 'cache') {
        this.resolvedMapPois.push(poi.id);
        const g = 6 + def.tier * 8 + rnd(6);
        const s = 4 + rnd(4);
        const tm = 4 + rnd(4);
        const or = 1 + rnd(2) + def.tier;
        this.P.gold += g;
        this.P.sup += s;
        this.P.timber += tm;
        this.P.ore += or;
        if (rnd(100) < 35) this.P.horn += 1;
        sfx.chest();
        this.pushToast(poi.name, `+${g}g · +${s} Rat · +${tm} Tim · +${or} Ore`, 'timber', 'gold');
        this.say(`${poi.name}: Salvaged +${g} Gold, +${s} Rations, +${tm} Timber, +${or} Ember Ore.`);
        this.save();
        this.emit();
      } else if (poi.kind === 'rift') {
        sfx.hit();
        this.pendingBattle = {
          kind: 'map_poi',
          mapId: this.activeMapId,
          poiId: poi.id,
          returnMode: 'map',
        };
        const lv = def.tier === 1 ? 9 : 4;
        const foeKey = def.tier === 1 ? 'void_slime' : 'split_slime';
        this.say(`Purging ${poi.name}!`);
        this.fight(foeKey, {
          lv,
          count: 3,
          pool: def.tier === 1 ? ['void_slime', 'split_slime', 'crusade_zealot'] : ['split_slime', 'toxic', 'slime'],
          biome: def.biome,
        });
      } else if (poi.kind === 'switch') {
        this.resolvedMapPois.push(poi.id);
        sfx.rankUp();
        this.pushToast(`${poi.name} Activated`, 'Citadel Ward Seal Weakened', 'fire', 'gold');
        this.say(`${poi.name} unlocked! A heavy seal mechanism grinds open ahead.`);
        this.save();
        this.emit();
      } else if (poi.kind === 'camp') {
        this.resolvedMapPois.push(poi.id);
        const healAmt = Math.min(this.P.max - this.P.hp, Math.round(this.P.max * 0.4));
        this.P.hp = Math.min(this.P.max, this.P.hp + healAmt);
        this.P.sup += 4;
        this.P.timber += 3;
        this.P.pot += 1;
        sfx.heal();
        this.pushToast(poi.name, '+40% HP · +4 Rat · +3 Tim · +1 Pot', 'ration', 'good');
        this.say(`${poi.name}: Field rest restored ${healAmt} HP and salvaged +4 Rations, +3 Timber, +1 Potion.`);
        this.save();
        this.emit();
      }
      return;
    }

    if (kind === 'bastionPlot') {
      if (this.activeMapId === 'vg' && this.base.unlocked) {
        this.base.selectedNpc = 'keep';
        this.baseModalOpen = true;
        this.emit();
      }
      return;
    }

    if (kind === 'npc') {
      const npc = def.npcs.find((n) => n.id === id);
      if (!npc) return;
      sfx.click();
      // If Brindle Hollow is liberated into Home Base, Base NPCs open quick Base actions
      if (this.activeMapId === 'vg' && this.base.unlocked) {
        if (npc.id === 'vg_elder') {
          this.base.selectedNpc = 'keep';
          this.baseModalOpen = true;
          this.say('Elder Aldric: Welcome to Brindle Bastion Keep!');
          this.emit();
          return;
        }
        if (npc.id === 'vg_smith') {
          this.base.selectedNpc = 'forge';
          this.openBaseForge();
          this.baseModalOpen = true;
          return;
        }
        if (npc.id === 'vg_mara') {
          this.base.selectedNpc = 'barracks';
          this.baseModalOpen = true;
          this.emit();
          return;
        }
        if (npc.id === 'vg_lyra') {
          this.base.selectedNpc = 'tavern';
          this.baseModalOpen = true;
          const cost = this.triageCost();
          this.say(`Sister Lyra: Sanctuary triage (${cost.gold}g · ${cost.sup} Rat) refreshes once per victory.`);
          this.emit();
          return;
        }
      }

      if (npc.service === 'triage') {
        if (!this.resolvedNpcs.includes(npc.id)) {
          this.resolvedNpcs.push(npc.id);
          const healAmt = Math.min(this.P.max - this.P.hp, Math.round(this.P.max * 0.55));
          this.P.hp = Math.min(this.P.max, this.P.hp + healAmt);
          sfx.heal();
          this.pushToast('Field Triage Applied', `+${healAmt} HP Restored (1× Use)`, 'potion', 'good');
          this.save();
        } else {
          this.pushToast(npc.name, 'Field triage supplies are already spent.', 'potion', 'info');
        }
      } else if (npc.service === 'forge' || npc.service === 'base_forge') {
        this.openLocalForge();
      }
      this.activeDialog = npc;
      this.say(`${npc.name}: "${npc.talkLine}"`);
      this.emit();
      return;
    }

    if (kind === 'enemy') {
      const en = def.enemies.find((e) => e.id === id);
      if (en && !this.defeatedEnemies.includes(en.id)) {
        this.startMapEnemyBattle(en);
      }
      return;
    }

    if (kind === 'gate') {
      const gt = def.gates.find((g) => g.id === id);
      if (!gt) return;
      if (gt.target === 'world') this.returnToWorldMap();
      else this.enterMap(gt.target);
    }
  }

  closeDialog() {
    this.activeDialog = null;
    this.emit();
  }

  pickDialogChoice(choiceIdx: number) {
    const npc = this.activeDialog;
    if (!npc || !npc.choices) return;
    const ch = npc.choices[choiceIdx];
    if (!ch) return;
    if (this.resolvedNpcs.includes(npc.id)) return;

    if (ch.reqGold && this.P.gold < ch.reqGold) {
      this.say(`Need ${ch.reqGold} Gold.`);
      return;
    }
    if (ch.reqSup && this.P.sup < ch.reqSup) {
      this.say(`Need ${ch.reqSup} Rations.`);
      return;
    }

    sfx.click();
    this.resolvedNpcs.push(npc.id);

    if (ch.gold) this.P.gold = Math.max(0, this.P.gold + ch.gold);
    if (ch.sup) this.P.sup = Math.max(0, this.P.sup + ch.sup);
    if (ch.pot) this.P.pot = Math.max(0, this.P.pot + ch.pot);
    if (ch.fullHeal) this.P.hp = this.P.max;
    if (ch.flag) this.FL[ch.flag.key] = ch.flag.value;
    if (ch.nerfBoss) this.FL[`nerf_${this.activeMapId}`] = 1;
    if (ch.troop) {
      this.grantUnitOrReward(ch.troop.key, ch.troop.fallbackGold, 0, ch.troop.label);
    }

    this.pushToast(ch.label, ch.outcome, this.guessChoiceIcon(ch), 'good');
    this.say(ch.outcome);
    this.activeDialog = null;
    this.save();
    this.emit();
  }

  private guessChoiceIcon(c: NpcChoiceOption): DecisionIconKey {
    if (c.nerfBoss) return 'fire';
    if (c.troop) return 'shield';
    if (c.gold && c.gold > 0) return 'gold';
    if (c.sup && c.sup > 0) return 'ration';
    if (c.pot && c.pot > 0) return 'potion';
    return 'banner';
  }

  private startMapEnemyBattle(en: LevelEnemy, bypassWarning = false) {
    const def = LEVEL_MAPS[this.activeMapId];
    if (en.reqPois?.length) {
      const missing = en.reqPois.filter((pid) => !this.resolvedMapPois.includes(pid));
      if (missing.length > 0) {
        const names = missing
          .map((pid) => def.mapPois.find((p) => p.id === pid)?.name || pid)
          .join(' & ');
        sfx.hit();
        this.heldDir = null;
        this.mapWalkTarget = null;
        this.mapWalkPath = [];
        this.pendingMapTarget = null;
        this.pushToast(`${en.name} Sealed`, `Activate ${names} first`, 'warning', 'warn');
        this.say(`${en.name} is warded! Activate ${names} first to break the barrier.`);
        this.emit();
        return;
      }
    }

    const yourPwr = this.calcCompanyPwr();
    const recPwr = en.recPwr ?? def.recPwr;
    const nerf = en.boss && this.FL[`nerf_${this.activeMapId}`] ? 0.22 : 0;
    const effectiveRec = nerf > 0 ? Math.round(recPwr * 0.85) : recPwr;

    if (!bypassWarning && yourPwr < Math.round(effectiveRec * 0.9)) {
      this.heldDir = null;
      this.mapWalkTarget = null;
      this.mapWalkPath = [];
      this.pendingMapTarget = null;
      this.preBattlePreview = {
        title: `Danger: ${en.name}`,
        subtitle: `Enemy pack is stronger than your current company (${def.name}).`,
        enemyLv: en.lv,
        recPwr: effectiveRec,
        yourPwr,
        isBoss: !!en.boss,
        isDanger: true,
        advice: 'Recruit troops (B), upgrade equipment slots with Ember Ore (E), or grab chests/POIs before charging.',
        dropTableKey: FOES[en.foeKey]?.dropTable,
        buffs: nerf > 0 ? ['Sabotage Active: -22% Boss HP'] : [],
      };
      this.preBattleAction = () => this.startMapEnemyBattle(en, true);
      sfx.hit();
      this.say(`Warning! ${en.name} recommends ${effectiveRec} PWR (You: ${yourPwr} PWR).`);
      this.emit();
      return;
    }

    this.pendingBattle = {
      kind: 'map_enemy',
      mapId: this.activeMapId,
      enemyId: en.id,
      enemy: en,
      returnMode: 'map',
    };
    this.say(`Engaging ${en.name} (Lv ${en.lv})!`);
    this.fight(en.foeKey, {
      lv: en.lv,
      count: en.count,
      nerf,
      pool: en.pool,
      biome: def.biome,
    });
  }

  setInventoryOpen(open: boolean) {
    this.inventoryOpen = open;
    sfx.click();
    this.emit();
  }

  setDirectoryOpen(open: boolean) {
    this.directoryOpen = open;
    sfx.click();
    this.emit();
  }

  openTutorial(id: TutorialTopicDef['id']) {
    this.activeTutorialId = id;
    if (!this.seenTutorials.includes(id)) this.seenTutorials.push(id);
    sfx.click();
    this.emit();
  }

  dismissTutorial() {
    this.activeTutorialId = null;
    sfx.click();
    this.save();
    this.emit();
  }

  craftAlchemyRecipe(recipeId: string) {
    const rec = ALCHEMY_RECIPES.find((r) => r.id === recipeId);
    if (!rec) return;
    for (const ing of rec.ingredients) {
      if ((this.P.materials[ing.key] || 0) < ing.amount) {
        this.say(`Need ${ing.amount} ${ing.label} to craft ${rec.name}.`);
        return;
      }
    }
    const nextMats = { ...this.P.materials };
    for (const ing of rec.ingredients) {
      nextMats[ing.key] = Math.max(0, (nextMats[ing.key] || 0) - ing.amount);
    }
    this.P.materials = nextMats;
    if (rec.outKind === 'pot') this.P.pot += rec.outAmount;
    else if (rec.outKind === 'tonic') this.P.tonic += rec.outAmount;
    else if (rec.outKind === 'fireFlask') this.P.fireFlask += rec.outAmount;
    else if (rec.outKind === 'hasteDraught') this.P.hasteDraught += rec.outAmount;
    else if (rec.outKind === 'ore') this.P.ore += rec.outAmount;
    else if (rec.outKind === 'seals') this.P.callSeals += rec.outAmount;
    else if (rec.outKind === 'catalysts') this.P.catalysts += rec.outAmount;
    sfx.rankUp();
    this.pushLootFlash(rec.name, rec.outIcon, 2, rec.outAmount, 'Alchemy Crafted!');
    this.pushToast(`Crafted ${rec.name}`, rec.desc, rec.outIcon, 'good');
    this.save();
    this.emit();
  }

  useInventoryConsumable(id: 'pot' | 'horn' | 'tonic' | 'fireFlask' | 'hasteDraught') {
    if (this.mode === 'battle') {
      if (id === 'pot') this.battleAction('pot');
      else if (id === 'horn') this.battleAction('horn');
      else if (id === 'tonic') this.battleAction('tonic');
      else if (id === 'fireFlask') this.battleAction('fire_flask');
      else if (id === 'hasteDraught') this.battleAction('haste_draught');
      this.inventoryOpen = false;
      this.emit();
      return;
    }
    if (id === 'pot') {
      if (this.P.pot <= 0) {
        this.say('No potions left.');
        return;
      }
      if (this.P.hp >= this.P.max) {
        this.say('Hero HP is already full.');
        return;
      }
      this.P.pot--;
      const healAmt = Math.min(22 + this.gear('pot'), this.P.max - this.P.hp);
      this.P.hp = Math.min(this.P.max, this.P.hp + healAmt);
      sfx.heal();
      if (this.mode === 'map') this.addLivePop(this.mapHero.x, this.mapHero.z, `+${healAmt} HP`, '#4caf50');
      this.pushToast('Used Field Potion', `+${healAmt} Hero HP Restored`, 'potion', 'good');
    } else if (id === 'fireFlask' && this.mode === 'map') {
      if (this.P.fireFlask <= 0) {
        this.say('No Fire Flasks left.');
        return;
      }
      this.P.fireFlask--;
      sfx.skill();
      this.addLiveFx('fire', this.mapHero.x, this.mapHero.z, 4.0, '#ff7847');
      this.addLivePop(this.mapHero.x, this.mapHero.z, 'FIRE FLASK!', '#ff7847');
      for (const en of [...this.liveMapEnemies]) {
        if (Math.hypot(en.x - this.mapHero.x, en.z - this.mapHero.z) <= 4.2) {
          this.damageLiveEnemy(en, Math.max(20, this.P.atk * 3.5), 'fire', true);
        }
      }
      for (const pr of this.liveMapProps) {
        if (!pr.resolved && Math.hypot(pr.x - this.mapHero.x, pr.z - this.mapHero.z) <= 4.2) {
          this.damageLiveProp(pr, Math.max(25, this.P.atk * 3.8));
        }
      }
    } else if (id === 'hasteDraught' && this.mode === 'map') {
      if (this.P.hasteDraught <= 0) {
        this.say('No Haste Draughts left.');
        return;
      }
      this.P.hasteDraught--;
      this.liveSkillCds = [0, 0, 0];
      sfx.rankUp();
      this.addLivePop(this.mapHero.x, this.mapHero.z, 'SKILL RESET!', '#ffe680');
      this.pushToast('Haste Draught', 'All 3 Live Skill cooldowns reset!', 'haste_draught', 'good');
    } else if (id === 'tonic' && this.mode === 'map') {
      if (this.P.tonic <= 0) return;
      this.P.tonic--;
      this.P.hp = Math.min(this.P.max, this.P.hp + 20);
      this.liveSkillCds = [
        Math.max(0, this.liveSkillCds[0] - 4),
        Math.max(0, this.liveSkillCds[1] - 4),
        Math.max(0, this.liveSkillCds[2] - 4),
      ];
      sfx.heal();
      this.addLivePop(this.mapHero.x, this.mapHero.z, '+20 HP · -4s CD', '#68e8ff');
    } else {
      this.pushToast('Best Used in Battle', 'War Horns empower full 3D tactical battles.', 'banner', 'info');
    }
    this.save();
    this.emit();
  }

  enterMap(mapId: MapId, silent = false) {
    this.activeMapId = mapId;
    if (!this.unlockedMaps.includes(mapId)) this.unlockedMaps.push(mapId);
    this.mode = 'map';
    this.SHOP = null;
    this.activeDialog = null;
    this.baseModalOpen = false;
    this.dungeonModalId = null;
    this.towerModalOpen = false;
    this.siteModalIdx = null;
    this.preBattlePreview = null;
    this.pendingBattle = null;
    this.initMapEntities(mapId);
    const def = LEVEL_MAPS[mapId];
    const displayName = mapId === 'vg' && this.base.unlocked ? 'Brindle Bastion' : def.name;
    if (!silent) {
      this.say(
        mapId === 'vg' && this.base.unlocked
          ? `Entered Brindle Bastion! Tap stewards or Bastion Plots to build defenses, spar, or rest.`
          : `Entered ${def.chapterLabel}: ${displayName}. Use Space/J to strike slimes live or tap to march.`
      );
      if (mapId === 'vg' && !this.seenTutorials.includes('skirmish')) {
        this.openTutorial('skirmish');
      } else if (mapId === 'hv' && !this.seenTutorials.includes('elements')) {
        this.openTutorial('elements');
      }
    }
    this.save();
    this.emit();
  }

  returnToWorldMap() {
    sfx.click();
    this.SHOP = null;
    this.activeDialog = null;
    this.baseModalOpen = false;
    this.towerModalOpen = false;
    this.siteModalIdx = null;
    this.preBattlePreview = null;
    this.worldWalkTarget = null;
    this.trav = 0;
    this.route = [];
    this.mode = 'world';
    this.selectedSiteIdx = null;
    this.say('Kingdom Map: Tap terrain to ride, tap cities/settlements, Daily Bosses, or the Abyssal Tower.');
    this.save();
    this.emit();
  }

  // ---- Troop Weight & Capacity ----
  troopWeightUsed(): number {
    return (Object.keys(TROOP_WEIGHT) as TroopKey[]).reduce(
      (sum, k) => sum + (this.P.tr[k] || 0) * TROOP_WEIGHT[k],
      0
    );
  }

  troopCapacity(): number {
    return RANK_TROOP_CAP[this.P.rk] ?? 7;
  }

  // ---- Class Ascension & Power Ratings ----
  baseClassOfPlayer(): ClassKey | null {
    if (this.P.k === 'hero') return null;
    const asc = ASCENSION_MAP[this.P.k as AscensionKey];
    if (asc) return asc.baseClass;
    if (CL[this.P.k as ClassKey]) return this.P.k as ClassKey;
    return null;
  }

  canAscend(): boolean {
    return !this.P.ascension && !!this.baseClassOfPlayer() && (this.isAqualisUnlocked() || this.P.rk >= 3);
  }

  ascendClass(ascKey: AscensionKey) {
    if (this.mode === 'battle' || this.mode === 'battle_load' || this.mode === 'intro' || this.mode === 'menu') return;
    if (!this.canAscend()) {
      this.say('Ascension unlocks after clearing Prologue Keep (Karrowgate) or reaching Rank 3.');
      return;
    }
    const baseCk = this.baseClassOfPlayer();
    const asc = ASCENSION_MAP[ascKey];
    if (!asc || !baseCk || asc.baseClass !== baseCk) return;

    this.P.max += asc.bonusHp;
    this.P.atk += asc.bonusAtk;
    this.P.hp = this.P.max;
    this.P.ascension = ascKey;
    this.P.k = ascKey;
    this.P.cls = asc.name;
    this.P.element = asc.element;
    this.unlockAvailableSkills();
    this.look();
    sfx.rankUp();
    this.pushToast(`Ascended: ${asc.name}!`, `${asc.sk} · ${ELEMENTS_META[asc.element].name} · ${asc.passiveDesc}`, 'crown', 'gold');
    this.say(`Class Ascended to ${asc.name} (${asc.title})! Attuned to ${ELEMENTS_META[asc.element].name} and unlocked ${asc.sk}.`);
    this.save();
    this.emit();
  }

  totalDef(): number {
    const asc = this.P.ascension ? ASCENSION_MAP[this.P.ascension] : null;
    return this.gear('def') + (asc?.bonusDef ?? 0);
  }

  totalCrit(): number {
    const asc = this.P.ascension ? ASCENSION_MAP[this.P.ascension] : null;
    return this.gear('crit') + (asc?.bonusCrit ?? 0);
  }

  totalSkl(): number {
    const asc = this.P.ascension ? ASCENSION_MAP[this.P.ascension] : null;
    return this.gear('skl') + (asc?.bonusSkl ?? 0);
  }

  totalSpd(): number {
    const asc = this.P.ascension ? ASCENSION_MAP[this.P.ascension] : null;
    return this.gear('spd') + (asc?.bonusSpd ?? 0);
  }

  calcHeroPwr(): number {
    return Math.round(
      this.P.max * 0.72 +
        this.P.atk * 5.2 +
        this.totalDef() * 4.5 +
        this.totalCrit() * 1.15 +
        this.totalSkl() * 0.45 +
        this.totalSpd() * 0.6
    );
  }

  calcCompanyPwr(): number {
    let pwr = this.calcHeroPwr();
    const barracksMult = !this.base.unlocked ? 1 : this.base.barracks >= 3 ? 1.22 : this.base.barracks === 2 ? 1.12 : 1;
    const troopValues: Record<TroopKey, number> = {
      soldier: 14,
      barcher: 15,
      knight: 24,
      cleric: 22,
      halberd: 26,
      apprentice: 20,
      cav: 34,
      cat: 42,
      paladin: 56,
    };
    ALL_TROOP_KEYS.forEach((k) => {
      const star = this.P.troopStars?.[k] || 0;
      const starMult = 1 + star * 0.08;
      pwr += Math.round((this.P.tr[k] || 0) * troopValues[k] * barracksMult * starMult);
    });
    return pwr;
  }

  // ---- 5-Slot Gear Helpers (2nd Charm at Rank 3), Relic Awakening, Quick-Sell & Salvage ----
  private isAqualisUnlocked(): boolean {
    return this.clearedMaps.includes('tw_keep') || !!this.FL.pro;
  }

  private currentGearTier(): GearTier {
    const pb = this.pendingBattle;
    if (pb?.kind === 'dungeon') {
      return DUNGEONS.find((d) => d.id === pb.dungeonId)?.tier ?? 0;
    }
    if (pb?.kind === 'daily') {
      return pb.bossId === 'daily_ch1' ? 1 : 0;
    }
    if (pb?.kind === 'tower') return 1;
    if (this.mode === 'map') {
      if (this.activeMapId === 'vg' && this.base.unlocked) {
        return this.isAqualisUnlocked() ? 1 : 0;
      }
      return LEVEL_MAPS[this.activeMapId]?.tier ?? 0;
    }
    if ((this.mode === 'battle' || this.mode === 'battle_load') && this.pendingBattle?.kind === 'site') {
      const site = KINGDOM_SITES[this.pendingBattle.siteIdx];
      return site && site.lv >= 7 && this.isAqualisUnlocked() ? 1 : 0;
    }
    if ((this.mode === 'battle' || this.mode === 'battle_load') && (this.pendingBattle?.kind === 'map_enemy' || this.pendingBattle?.kind === 'patrol')) {
      return LEVEL_MAPS[this.pendingBattle.mapId]?.tier ?? 0;
    }
    return this.isAqualisUnlocked() && (this.sel === 1 || this.sel === 4) ? 1 : 0;
  }

  tierOf(it: GearItem): GearTier {
    return getGearTier(it);
  }

  itemPrice(it: GearItem): number {
    const namedBonus = it.namedId ? 45 : 0;
    const awakeBonus = it.awakened ? 90 : 0;
    return (PR[this.tr(it)] || 18) + (this.tierOf(it) === 1 ? 35 : this.tierOf(it) === 2 ? 85 : 0) + namedBonus + awakeBonus;
  }

  buyPrice(it: GearItem): number {
    const base = this.itemPrice(it);
    if (!this.base.unlocked) return base;
    if (this.base.forge >= 3) return Math.max(1, Math.round(base * 0.8));
    if (this.base.forge === 2) return Math.max(1, Math.round(base * 0.9));
    return base;
  }

  st(it: GearItem): Record<string, number> {
    const o: Record<string, number> = {};
    const t = it.namedId && NAMED_GEAR[it.namedId] ? NAMED_GEAR[it.namedId].rarity : it.t || 0;
    const tier = this.tierOf(it);
    const isT1 = tier === 1;
    const isT2 = tier === 2;
    const branched = it.s !== 'c' && isClassBranchedGear(t, tier);
    const k: ClassKey = it.k && CL[it.k] ? it.k : this.baseClassOfPlayer() || 'sword';

    if (it.s === 'w') {
      o.atk = (WA[t] || 2) + (isT2 ? 3 : isT1 ? 1 : 0);
      if (branched) {
        const [x, v] = WX[k];
        if (v[t]) o[x] = v[t];
      } else if (isT1) {
        o.crit = 5;
        o.skl = 12;
      }
    } else if (it.s === 'h') {
      if (branched) {
        o.hp = (HH_HP[k][t] || 3) + (isT2 ? 6 : isT1 ? 3 : 0);
        const [x, v] = HX[k];
        if (v[t]) o[x] = v[t];
      } else {
        o.hp = isT1 ? 12 : 3;
        if (isT1) o.def = 2;
      }
    } else if (it.s === 'a') {
      if (branched) {
        o.hp = (AH[k][t] || 6) + (isT2 ? 10 : isT1 ? 5 : 0);
        const [x, v] = AX[k];
        if (v[t]) o[x] = v[t];
      } else {
        o.hp = isT1 ? 20 : 6;
        o.spd = isT1 ? 5 : 2;
        if (isT1) o.def = 2;
      }
    } else if (it.s === 'c' && it.id !== undefined) {
      const c = CC[it.id];
      if (c) {
        if (c.atk) o.atk = c.atk;
        if (c.hp) o.hp = c.hp;
        if (c.def) o.def = c.def;
        if (c.crit) o.crit = c.crit;
        if (c.pot) o.pot = c.pot;
        if (c.skl) o.skl = c.skl;
        if (c.spd) o.spd = c.spd;
      }
    }

    if (it.namedId && NAMED_GEAR[it.namedId]) {
      const nb = NAMED_GEAR[it.namedId].bonus;
      (Object.keys(nb) as (keyof typeof nb)[]).forEach((stat) => {
        const val = nb[stat];
        if (val) o[stat] = (o[stat] || 0) + val;
      });
    }

    if (it.awakened) {
      for (const key of Object.keys(o)) {
        o[key] = Math.max(o[key] + 1, Math.round(o[key] * 1.18));
      }
    }
    return o;
  }

  nm(it: GearItem): string {
    let baseName = 'Gear';
    if (it.s === 'c' && it.id !== undefined) baseName = CC[it.id]?.n || 'Charm';
    else if (it.namedId && NAMED_GEAR[it.namedId]) baseName = NAMED_GEAR[it.namedId].name;
    else if (it.s !== 'c') {
      const tier = this.tierOf(it);
      const t = it.t || 0;
      if (!isClassBranchedGear(t, tier)) {
        baseName = tier === 2 ? UNIVERSAL_GN[it.s].t2 : tier === 1 ? UNIVERSAL_GN[it.s].t1 : UNIVERSAL_GN[it.s].t0;
      } else {
        const k: ClassKey = it.k && CL[it.k] ? it.k : 'sword';
        baseName = GN[it.s][k][t] || 'Gear';
      }
    }
    const prefix = it.awakened ? 'Awakened ' : '';
    const provTag =
      it.province && !it.namedId && it.s !== 'c' && PROVINCE_META[it.province]
        ? PROVINCE_META[it.province].gearPrefixes[it.s]
        : '';
    const useProv =
      provTag && !baseName.toLowerCase().startsWith(provTag.split(' ')[0].toLowerCase())
        ? `${provTag} `
        : '';
    return `${prefix}${useProv}${baseName}`;
  }

  tr(it: GearItem): number {
    if (it.s === 'c' && it.id !== undefined) return CC[it.id]?.t ?? 0;
    if (it.namedId && NAMED_GEAR[it.namedId]) return NAMED_GEAR[it.namedId].rarity;
    return it.t || 0;
  }

  gear(k: string): number {
    const baseSum = (['w', 'h', 'a', 'c'] as EquipSlot[]).reduce(
      (a, s) => a + (this.P.eq[s] ? this.st(this.P.eq[s]!)[k] || 0 : 0),
      0
    );
    const c2Val = this.P.eq.c2 ? this.st(this.P.eq.c2)[k] || 0 : 0;
    const slotKeys: EquipSlotKey[] = this.P.rk >= 3 ? ['w', 'h', 'a', 'c', 'c2'] : ['w', 'h', 'a', 'c'];
    const slotSum = slotKeys.reduce((a, s) => {
      const bonus = getSlotStatBonus(s, this.P.slotLevels?.[s] || 0);
      return a + ((bonus as Record<string, number | undefined>)[k] || 0);
    }, 0);
    return baseSum + c2Val + slotSum;
  }

  ds(it: GearItem): string {
    return Object.entries(this.st(it))
      .map(([k, v]) => `+${v}${k === 'crit' || k === 'skl' ? '%' : ''} ${SN[k]}`)
      .join(', ');
  }

  private same(a: GearItem, b: GearItem): boolean {
    return gearCodexKey(a) === gearCodexKey(b) && !!a.awakened === !!b.awakened;
  }

  gi(
    k: ClassKey | AscensionKey | 'hero',
    s: Exclude<EquipSlot, 'c'>,
    t: number,
    tier: GearTier = 0,
    province?: ProvinceStyle
  ): GearItem {
    const clampedT =
      tier === 0 ? Math.max(0, Math.min(2, t)) : tier === 1 ? Math.max(2, Math.min(4, t)) : Math.max(3, Math.min(5, t));
    const prov = province ?? (this.mode === 'map' ? provinceOfMap(this.activeMapId) : undefined);
    if (!isClassBranchedGear(clampedT, tier)) {
      return { s, t: clampedT, tier, province: prov };
    }
    const baseFromAsc = ASCENSION_MAP[k as AscensionKey]?.baseClass;
    const ck: ClassKey = baseFromAsc || (k !== 'hero' && CL[k as ClassKey] ? (k as ClassKey) : 'sword');
    return { s, k: ck, t: clampedT, tier, province: prov };
  }

  rg(t: number, forcedTier?: GearTier, forcedSlot?: EquipSlot, province?: ProvinceStyle): GearItem {
    const tier: GearTier = forcedTier ?? this.currentGearTier();
    const clamped =
      tier === 0 ? Math.max(0, Math.min(2, t)) : tier === 1 ? Math.max(2, Math.min(4, t)) : Math.max(3, Math.min(5, t));
    const slots: EquipSlot[] = ['w', 'h', 'a', 'c'];
    const s = forcedSlot || slots[rnd(slots.length)];
    if (s === 'c') {
      const tierIds = CC.map((_, i) => i).filter((i) => CC[i].tier === tier);
      const exactIds = tierIds.filter((i) => CC[i].t <= clamped);
      const pool = exactIds.length ? exactIds : tierIds;
      const chosenId = pool[rnd(pool.length)] ?? 0;
      return { s, id: chosenId, tier: CC[chosenId].tier };
    }
    return this.gi(this.P.k, s, clamped, tier, province ?? provinceOfMap(this.activeMapId));
  }

  look() {
    const k = this.baseClassOfPlayer();
    if (!k) return;
    const p = PAL[k];
    const { w, h, a } = this.P.eq;
    if (!this.BP[k]) this.BP[k] = { t: p.t };
    p.t = a ? AT[k][Math.min(this.tr(a), 4)] : this.BP[k]!.t;
    p.q = w ? TC[this.tr(w)] : '#ced7e6';
    p.j = h ? TC[this.tr(h)] : '#f2c14e';
    p.z = a ? TC[this.tr(a)] : '#ced7e6';
    SP[k] = human(HK[k], [
      ...(w ? WOV[k][Math.min(w.t || 0, 2)] : []),
      ...(h ? HOV[k][Math.min(h.t || 0, 2)] : []),
      ...(a ? AOV[k][Math.min(a.t || 0, 2)] : []),
    ]);
  }

  private applyItemStats(it: GearItem, d: number) {
    const s = this.st(it);
    this.P.atk += d * (s.atk || 0);
    this.P.max += d * (s.hp || 0);
    if (d > 0) this.P.hp += s.hp || 0;
    this.P.hp = Math.max(1, Math.min(this.P.hp, this.P.max));
  }

  private unlockFoe(k: string) {
    if (!FOES[k]) return;
    if (!this.seenFoes.includes(k)) this.seenFoes = [...this.seenFoes, k];
  }

  private unlockGear(it: GearItem | null | undefined) {
    if (!it) return;
    const key = gearCodexKey(it);
    if (!this.seenGear.includes(key)) this.seenGear = [...this.seenGear, key];
  }

  private syncCodexFromState() {
    (['w', 'h', 'a', 'c'] as EquipSlot[]).forEach((s) => this.unlockGear(this.P.eq[s]));
    this.unlockGear(this.P.eq.c2);
    this.P.inv.forEach((it) => this.unlockGear(it));
    if (this.FL.pro) this.unlockFoe('king');
    if (this.FL.aq) this.unlockFoe('vex');
    if (this.FL.gw) this.unlockFoe('gel');
  }

  equip(it: GearItem, targetSlot?: 'c' | 'c2') {
    this.unlockGear(it);
    if (it.s === 'c') {
      const useC2 = targetSlot === 'c2' || (!targetSlot && !!this.P.eq.c && !this.P.eq.c2 && this.P.rk >= 3);
      if (useC2 && this.P.rk < 3) {
        this.say('2nd Charm slot unlocks at Rank 3 (Field Captain).');
        return;
      }
      const i = this.P.inv.findIndex((o) => this.same(o, it));
      if (i >= 0) this.P.inv.splice(i, 1);
      const slotKey = useC2 ? 'c2' : 'c';
      const old = this.P.eq[slotKey];
      if (old) {
        this.applyItemStats(old, -1);
        this.P.inv.push(old);
      }
      this.P.eq[slotKey] = it;
      this.applyItemStats(it, 1);
      this.look();
      this.emit();
      return;
    }

    const i = this.P.inv.findIndex((o) => this.same(o, it));
    if (i >= 0) this.P.inv.splice(i, 1);
    const old = this.P.eq[it.s];
    if (old) {
      this.applyItemStats(old, -1);
      this.P.inv.push(old);
    }
    this.P.eq[it.s] = it;
    this.applyItemStats(it, 1);
    this.look();
    this.emit();
  }

  unequipCharm2() {
    const old = this.P.eq.c2;
    if (!old) return;
    this.applyItemStats(old, -1);
    this.P.eq.c2 = null;
    this.P.inv.push(old);
    sfx.click();
    this.say(`Unequipped ${this.nm(old)} from Charm II.`);
    this.save();
    this.emit();
  }

  found(it: GearItem, add = false) {
    this.unlockGear(it);
    this.P.inv.push(it);
    const auto =
      it.s === 'c'
        ? !this.P.eq.c || (!this.P.eq.c2 && this.P.rk >= 3)
        : !this.P.eq[it.s];
    if (auto) this.equip(it);
    const rar = this.tr(it);
    const itemName = `${this.nm(it)} [${TN[rar]}]`;
    this.pushLootFlash(itemName, it.s === 'c' ? 'star' : it.s === 'w' ? 'sword' : 'shield', Math.min(4, rar), 1, this.ds(it));
    this.pushToast(auto ? `Equipped ${itemName}` : `Gear Found: ${itemName}`, this.ds(it), 'forge', 'gold');
    this.say(
      `Found [T${this.tierOf(it)}] ${itemName} (${this.ds(it)})${auto ? ' — Equipped!' : ' — Open Gear (E) to equip.'}`,
      add
    );
    this.save();
    this.emit();
  }

  private rollLootTable(tableIdOrEntries: string | LootDropEntry[], addLog = true) {
    const entries = typeof tableIdOrEntries === 'string' ? LOOT_TABLES[tableIdOrEntries] : tableIdOrEntries;
    if (!entries?.length) return;
    let totalOre = 0;
    let totalTimber = 0;
    let totalRations = 0;
    let totalSeals = 0;
    let totalCatalysts = 0;
    for (const entry of entries) {
      if (Math.random() * 100 >= entry.chancePct) continue;
      if (entry.kind === 'ore') {
        const [minA, maxA] = entry.amount || [1, 2];
        const amt = minA + rnd(Math.max(1, maxA - minA + 1));
        totalOre += amt;
        this.P.ore += amt;
      } else if (entry.kind === 'timber') {
        const [minA, maxA] = entry.amount || [2, 4];
        const amt = minA + rnd(Math.max(1, maxA - minA + 1));
        totalTimber += amt;
        this.P.timber += amt;
      } else if (entry.kind === 'ration') {
        const [minA, maxA] = entry.amount || [2, 4];
        const amt = minA + rnd(Math.max(1, maxA - minA + 1));
        totalRations += amt;
        this.P.sup += amt;
      } else if (entry.kind === 'seal') {
        const [minA, maxA] = entry.amount || [1, 1];
        const amt = minA + rnd(Math.max(1, maxA - minA + 1));
        totalSeals += amt;
        this.P.callSeals += amt;
      } else if (entry.kind === 'catalyst') {
        const [minA, maxA] = entry.amount || [1, 1];
        const amt = minA + rnd(Math.max(1, maxA - minA + 1));
        totalCatalysts += amt;
        this.P.catalysts += amt;
      } else if (entry.kind === 'horn') {
        const [minA, maxA] = entry.amount || [1, 1];
        const amt = minA + rnd(Math.max(1, maxA - minA + 1));
        this.P.horn += amt;
        this.pushLootFlash('War Horn', 'banner', 2, amt, 'Battle ATK Buff');
        this.pushToast(`+${amt} War Horn`, 'Battle Buff (+25% Squad ATK)', 'banner', 'gold');
        this.say(`Looted +${amt} War Horn!`, addLog);
      } else if (entry.kind === 'tonic') {
        const [minA, maxA] = entry.amount || [1, 1];
        const amt = minA + rnd(Math.max(1, maxA - minA + 1));
        this.P.tonic += amt;
        this.pushLootFlash('Purify Tonic', 'tonic', 2, amt, '-4s Skill CD');
        this.pushToast(`+${amt} Purify Tonic`, 'Heals +24 & -4s Skill CD', 'tonic', 'good');
        this.say(`Looted +${amt} Purify Tonic!`, addLog);
      } else if (entry.kind === 'charm') {
        const cid = entry.charmId ?? 0;
        this.found({ s: 'c', id: cid, tier: CC[cid]?.tier ?? 0 }, addLog);
      } else if (entry.kind === 'named' && entry.namedId && NAMED_GEAR[entry.namedId]) {
        const nd = NAMED_GEAR[entry.namedId];
        const ck = this.baseClassOfPlayer() || undefined;
        this.found({ s: nd.s, t: nd.rarity, tier: nd.tier, namedId: nd.id, k: nd.k || ck }, addLog);
      } else if (entry.kind === 'gear') {
        const tier = entry.tier ?? this.currentGearTier();
        const r = entry.rarity ?? (tier === 0 ? 1 : 2);
        const prov = provinceOfMap(this.activeMapId);
        const it =
          entry.slot && entry.slot !== 'c'
            ? this.gi(this.P.k, entry.slot, r, tier, prov)
            : this.rg(r, tier, entry.slot, prov);
        this.found(it, addLog);
      }
    }
    if (totalRations > 0) {
      this.pushLootFlash('War Rations', 'ration', 0, totalRations);
      this.pushToast(`+${totalRations} War Rations`, 'Army Recruitment & Camp Rations', 'ration', 'info');
      this.say(`Collected +${totalRations} War Rations.`, addLog);
    }
    if (totalTimber > 0) {
      this.pushLootFlash('Timber & Stone', 'timber', 1, totalTimber);
      this.pushToast(`+${totalTimber} Timber & Stone`, 'Bastion Construction Resource', 'timber', 'info');
      this.say(`Collected +${totalTimber} Timber & Stone.`, addLog);
    }
    if (totalOre > 0) {
      this.pushLootFlash('Ember Ore', 'ore', 2, totalOre);
      this.pushToast(`+${totalOre} Ember Ore`, 'Forge Tempering Resource', 'ore', 'info');
      this.say(`Collected +${totalOre} Ember Ore.`, addLog);
    }
    if (totalSeals > 0) {
      this.pushLootFlash('War Seal', 'seal', 3, totalSeals);
      this.pushToast(`+${totalSeals} War Seal`, 'Army Summon Banner', 'seal', 'gold');
      this.say(`Collected +${totalSeals} War Seal(s).`, addLog);
    }
    if (totalCatalysts > 0) {
      this.pushLootFlash('Chaos Catalyst', 'catalyst', 4, totalCatalysts);
      this.pushToast(`+${totalCatalysts} Chaos Catalyst`, 'Awakens Named Relics (+35%)', 'catalyst', 'gold');
      this.say(`Obtained +${totalCatalysts} Chaos Catalyst!`, addLog);
    }
  }

  private drops() {
    if (!this.foe) return;
    if (this.pendingBattle?.kind === 'dungeon' || this.pendingBattle?.kind === 'tower' || this.pendingBattle?.kind === 'sparring') return;
    const f = FOES[this.foe.k];
    if (f?.matDrop) {
      const amt = f.boss ? 3 : 1 + (rnd(100) < 35 ? 1 : 0);
      this.P.materials = { ...this.P.materials, [f.matDrop]: (this.P.materials[f.matDrop] || 0) + amt };
      const matDef = INVENTORY_ITEMS.find((i) => i.id === f.matDrop);
      if (matDef) {
        this.pushLootFlash(matDef.name, matDef.icon, matDef.rarity, amt, `Bag Material · Alchemy`);
      }
    }
    if (f?.dropTable && LOOT_TABLES[f.dropTable]) {
      this.rollLootTable(f.dropTable, true);
      return;
    }
    if (rnd(100) < 3) {
      const lv = this.foe.lv || 1;
      const tier = this.currentGearTier();
      const tVal = tier === 0 ? (lv >= 5 ? 2 : lv >= 3 ? 1 : 0) : lv >= 11 ? 4 : lv >= 9 ? 3 : 2;
      this.found(this.rg(tVal, tier), true);
    }
  }

  slotUpgradeCost(slot: EquipSlotKey): { ore: number; gold: number; maxLv: number; curLv: number } {
    const forgeLv = this.base.unlocked ? Math.max(1, Math.min(3, this.base.forge)) : 1;
    const maxLv = FORGE_SLOT_CAP_BY_LV[forgeLv - 1] ?? 3;
    const curLv = this.P.slotLevels?.[slot] || 0;
    const nextLv = curLv + 1;
    return {
      ore: 2 + nextLv * 2,
      gold: 8 + nextLv * 9,
      maxLv,
      curLv,
    };
  }

  upgradeGearSlot(slot: EquipSlotKey) {
    if (this.mode !== 'map' && this.mode !== 'world') {
      this.say('Upgrade equipment slots outside of battle.');
      return;
    }
    if (slot === 'c2' && this.P.rk < 3) {
      this.say('Charm II Slot unlocks at Rank 3.');
      return;
    }
    const cost = this.slotUpgradeCost(slot);
    if (cost.curLv >= cost.maxLv) {
      const forgeLv = this.base.unlocked ? Math.max(1, Math.min(3, this.base.forge)) : 1;
      this.say(
        cost.curLv < SLOT_UPGRADE_MAX && forgeLv < 3
          ? `Upgrade Brindle Bastion Forge to Lv ${forgeLv + 1} to unlock higher Slot Upgrades.`
          : `${SLOT_LABELS[slot]} is already at +${SLOT_UPGRADE_MAX} maximum.`
      );
      return;
    }
    if (this.P.ore < cost.ore || this.P.gold < cost.gold) {
      this.say(`Need ${cost.ore} Ember Ore & ${cost.gold} Gold to upgrade ${SLOT_LABELS[slot]}.`);
      return;
    }
    const prevBonus = getSlotStatBonus(slot, cost.curLv);
    const nextBonus = getSlotStatBonus(slot, cost.curLv + 1);
    this.P.ore -= cost.ore;
    this.P.gold -= cost.gold;
    this.P.slotLevels = { ...this.P.slotLevels, [slot]: cost.curLv + 1 };
    const atkDelta = (nextBonus.atk || 0) - (prevBonus.atk || 0);
    const hpDelta = (nextBonus.hp || 0) - (prevBonus.hp || 0);
    if (atkDelta) this.P.atk += atkDelta;
    if (hpDelta) {
      this.P.max += hpDelta;
      this.P.hp = Math.min(this.P.max, this.P.hp + hpDelta);
    }
    sfx.rankUp();
    this.pushToast(`${SLOT_LABELS[slot]} +${cost.curLv + 1}`, 'Permanent slot bonus retained across gear swaps', 'ore', 'gold');
    this.say(`${SLOT_LABELS[slot]} upgraded to +${cost.curLv + 1}!`);
    this.save();
    this.emit();
  }

  scoreGearItem(it: GearItem): number {
    const s = this.st(it);
    const base =
      (s.atk || 0) * 4.2 +
      (s.hp || 0) * 0.48 +
      (s.def || 0) * 3.8 +
      (s.crit || 0) * 1.4 +
      (s.spd || 0) * 1.1 +
      (s.skl || 0) * 0.45 +
      (s.pot || 0) * 0.65;
    const tierBonus = this.tierOf(it) * 8;
    const rarBonus = this.tr(it) * 2;
    const awakeBonus = it.awakened ? 20 : 0;
    const classBonus = it.k && it.k === this.baseClassOfPlayer() ? 1.5 : 0;
    return base + tierBonus + rarBonus + awakeBonus + classBonus;
  }

  equipBestGear() {
    if (this.mode !== 'map' && this.mode !== 'world') {
      this.say('Equip gear outside of battle.');
      return;
    }
    let swaps = 0;
    (['w', 'h', 'a'] as const).forEach((slot) => {
      let bestItem: GearItem | null = null;
      let bestScore = this.P.eq[slot] ? this.scoreGearItem(this.P.eq[slot]!) : -1;
      for (const it of this.P.inv) {
        if (it.s !== slot) continue;
        const sc = this.scoreGearItem(it);
        if (sc > bestScore) {
          bestScore = sc;
          bestItem = it;
        }
      }
      if (bestItem) {
        this.equip(bestItem);
        swaps++;
      }
    });

    const c2Open = this.P.rk >= 3;
    const oldC = this.P.eq.c;
    const oldC2 = c2Open ? this.P.eq.c2 : null;
    const charmPool: GearItem[] = [];
    if (oldC) charmPool.push(oldC);
    if (c2Open && oldC2) charmPool.push(oldC2);
    const bagCharms = this.P.inv.filter((it) => it.s === 'c');
    charmPool.push(...bagCharms);
    if (charmPool.length > 0) {
      charmPool.sort((a, b) => this.scoreGearItem(b) - this.scoreGearItem(a));
      const newC = charmPool[0] || null;
      const newC2 = c2Open ? charmPool[1] || null : this.P.eq.c2;
      const changedC = (!!oldC !== !!newC) || (oldC && newC && !this.same(oldC, newC));
      const changedC2 = c2Open && ((!!oldC2 !== !!newC2) || (oldC2 && newC2 && !this.same(oldC2, newC2)));
      if (changedC || changedC2) {
        if (oldC) this.applyItemStats(oldC, -1);
        if (c2Open && oldC2) this.applyItemStats(oldC2, -1);
        const usedIndices = new Set<number>([0]);
        if (c2Open && newC2) usedIndices.add(1);
        const remainingCharms = charmPool.filter((_, idx) => !usedIndices.has(idx));
        this.P.inv = [...this.P.inv.filter((it) => it.s !== 'c'), ...remainingCharms];
        this.P.eq.c = newC;
        if (newC) this.applyItemStats(newC, 1);
        if (c2Open) {
          this.P.eq.c2 = newC2;
          if (newC2) this.applyItemStats(newC2, 1);
        }
        swaps += (changedC ? 1 : 0) + (changedC2 ? 1 : 0);
      }
    }

    if (swaps > 0) {
      this.look();
      sfx.rankUp();
      this.pushToast('Quick Equipped Best', `${swaps} slot${swaps > 1 ? 's' : ''} upgraded to top gear`, 'forge', 'gold');
      this.say(`Quick Equipped best gear across ${swaps} slot${swaps > 1 ? 's' : ''}!`);
      this.save();
      this.emit();
    } else {
      sfx.click();
      this.say('Already wearing your highest-stat gear.');
    }
  }

  awakenEquippedNamed(slot: EquipSlot | 'c2') {
    if (this.mode !== 'map' && this.mode !== 'world') return;
    const it = this.P.eq[slot];
    if (!it || !it.namedId) {
      this.say('Only Named Relics can be Awakened.');
      return;
    }
    if (it.awakened) {
      this.say(`${this.nm(it)} is already Awakened.`);
      return;
    }
    if (!this.base.unlocked || this.base.forge < 2) {
      this.say('Requires Brindle Bastion Forge Lv 2+ to Awaken Relics.');
      return;
    }
    if (
      this.P.catalysts < AWAKEN_COSTS.catalysts ||
      this.P.ore < AWAKEN_COSTS.ore ||
      this.P.gold < AWAKEN_COSTS.gold
    ) {
      this.say(
        `Need ${AWAKEN_COSTS.catalysts} Catalyst, ${AWAKEN_COSTS.ore} Ember Ore & ${AWAKEN_COSTS.gold} Gold.`
      );
      return;
    }
    this.applyItemStats(it, -1);
    this.P.catalysts -= AWAKEN_COSTS.catalysts;
    this.P.ore -= AWAKEN_COSTS.ore;
    this.P.gold -= AWAKEN_COSTS.gold;
    it.awakened = true;
    this.applyItemStats(it, 1);
    sfx.rankUp();
    this.pushToast(`Relic Awakened!`, `${this.nm(it)} (+18% Stats & Chaos Ward)`, 'star', 'gold');
    this.say(`Awakened ${this.nm(it)}! +18% base stats & grants Chaos Ward (-18% enemy Chaos/Slime DMG)!`);
    this.save();
    this.emit();
  }

  salvageBagItem(i: number) {
    if (this.mode !== 'map' && this.mode !== 'world') return;
    const it = this.P.inv.splice(i, 1)[0];
    if (!it) return;
    const oreGain = 2 + this.tr(it) * 2 + this.tierOf(it) * 3;
    const goldGain = Math.max(2, Math.round(this.itemPrice(it) * 0.25));
    this.P.ore += oreGain;
    this.P.gold += goldGain;
    sfx.click();
    this.pushToast(`Salvaged ${this.nm(it)}`, `+${oreGain} Ember Ore · +${goldGain}g`, 'ore', 'info');
    this.say(`Salvaged ${this.nm(it)} into +${oreGain} Ember Ore & +${goldGain} Gold.`);
    this.save();
    this.emit();
  }

  quickSellByFilter(maxRarity: number, tierFilter: 'all' | GearTier = 'all') {
    if (this.mode !== 'map' && this.mode !== 'world') return;
    let count = 0;
    let goldTotal = 0;
    const keep: GearItem[] = [];
    for (const it of this.P.inv) {
      const r = this.tr(it);
      const t = this.tierOf(it);
      const match = !it.namedId && !it.awakened && r <= maxRarity && (tierFilter === 'all' || t === tierFilter);
      if (match) {
        count++;
        goldTotal += Math.round(this.itemPrice(it) / 2);
      } else {
        keep.push(it);
      }
    }
    if (count === 0) {
      this.say('No matching non-Relic bag gear to Quick-Sell.');
      return;
    }
    this.P.inv = keep;
    this.P.gold += goldTotal;
    sfx.chest();
    this.pushToast(`Quick-Sold ${count} Gear`, `+${goldTotal} Gold`, 'gold', 'info');
    this.say(`Quick-Sold ${count} items for +${goldTotal} Gold.`);
    this.save();
    this.emit();
  }

  salvageByFilter(maxRarity: number, tierFilter: 'all' | GearTier = 'all') {
    if (this.mode !== 'map' && this.mode !== 'world') return;
    let count = 0;
    let oreTotal = 0;
    let goldTotal = 0;
    const keep: GearItem[] = [];
    for (const it of this.P.inv) {
      const r = this.tr(it);
      const t = this.tierOf(it);
      const match = !it.namedId && !it.awakened && r <= maxRarity && (tierFilter === 'all' || t === tierFilter);
      if (match) {
        count++;
        oreTotal += 2 + r * 2 + t * 3;
        goldTotal += Math.max(2, Math.round(this.itemPrice(it) * 0.25));
      } else {
        keep.push(it);
      }
    }
    if (count === 0) {
      this.say('No matching non-Relic bag gear to Salvage.');
      return;
    }
    this.P.inv = keep;
    this.P.ore += oreTotal;
    this.P.gold += goldTotal;
    sfx.click();
    this.pushToast(`Salvaged ${count} Gear`, `+${oreTotal} Ore · +${goldTotal}g`, 'ore', 'info');
    this.say(`Bulk-Salvaged ${count} items into +${oreTotal} Ember Ore & +${goldTotal} Gold.`);
    this.save();
    this.emit();
  }

  shopItem(x: [EquipSlot, number, GearTier?]): GearItem {
    if (x[0] === 'c') {
      const id = x[1];
      return { s: 'c', id, tier: CC[id]?.tier ?? 0 };
    }
    const tier: GearTier = x[2] ?? (x[1] >= 3 ? 1 : 0);
    return this.gi(this.P.k, x[0], x[1], tier, provinceOfMap(this.activeMapId));
  }

  equipFromBag(i: number, targetSlot?: 'c' | 'c2') {
    const it = this.P.inv[i];
    if (!it) return;
    sfx.click();
    this.equip(it, targetSlot);
    this.pushToast(`Equipped ${this.nm(it)}`, this.ds(it), 'forge', 'good');
    this.say(`Equipped [T${this.tierOf(it)}] ${this.nm(it)} [${TN[this.tr(it)]}].`);
    this.save();
    this.emit();
  }

  buyShopItem(i: number) {
    if (!this.SHOP || !SH[this.SHOP]) return;
    const it = this.shopItem(SH[this.SHOP][i]);
    const p = this.buyPrice(it);
    if (this.P.gold < p) {
      this.say('Not enough Gold.');
      return;
    }
    this.P.gold -= p;
    this.unlockGear(it);
    this.P.inv.push(it);
    sfx.chest();
    this.pushToast(`Bought ${this.nm(it)}`, `-${p} Gold`, 'forge', 'gold');
    this.say(`Bought [T${this.tierOf(it)}] ${this.nm(it)} [${TN[this.tr(it)]}] for ${p} Gold.`);
    this.save();
    this.emit();
  }

  sellBagItem(i: number) {
    const it = this.P.inv.splice(i, 1)[0];
    if (!it) return;
    const p = Math.round(this.itemPrice(it) / 2);
    this.P.gold += p;
    sfx.click();
    this.pushToast(`Sold ${this.nm(it)}`, `+${p} Gold`, 'gold', 'info');
    this.say(`Sold [T${this.tierOf(it)}] ${this.nm(it)} [${TN[this.tr(it)]}] for ${p} Gold.`);
    this.save();
    this.emit();
  }

  openShop(key: string) {
    this.SHOP = key;
    this.emit();
  }

  openLocalForge() {
    const tier = this.currentGearTier() === 1 ? 't1' : 't0';
    const lv = this.base.unlocked ? Math.max(1, this.base.forge) : 1;
    this.openShop(`base_${lv}_${tier}`);
    this.say(`Forge Lv ${lv} (${tier.toUpperCase()}): Select stock in the Gear tab.`);
  }

  openBaseForge() {
    const tier = this.isAqualisUnlocked() ? 't1' : 't0';
    const lv = Math.max(1, this.base.forge);
    this.openShop(`base_${lv}_${tier}`);
    this.say(`Master Smith Torin (Forge Lv ${lv}): Forge stock opened in Gear tab.`);
  }

  closeShop() {
    this.SHOP = null;
    this.emit();
  }

  // ---- Army Recruitment, Troop Call Banner, Rows & Dismissal ----
  private rollWeightedTroop(): TroopKey {
    const eligible = TROOP_SUMMON_WEIGHTS.filter((e) => (RECRUIT_MAP[e.key]?.minRank ?? 1) <= this.P.rk);
    const pool = eligible.length > 0 ? eligible : TROOP_SUMMON_WEIGHTS.filter((e) => (RECRUIT_MAP[e.key]?.minRank ?? 1) <= 1);
    const totalW = pool.reduce((s, e) => s + e.weight, 0);
    let r = Math.random() * totalW;
    for (const e of pool) {
      r -= e.weight;
      if (r <= 0) return e.key;
    }
    return 'soldier';
  }

  summonTroop(times: 1 | 5, mode: 'seal' | 'gold') {
    if (this.mode === 'battle' || this.mode === 'battle_load' || this.mode === 'intro' || this.mode === 'menu') {
      this.say('Call troops outside of battle.');
      return;
    }
    const sealCost = times;
    const goldCost = times === 5 ? 82 : 18;
    const supCost = times === 5 ? 26 : 6;
    if (mode === 'seal') {
      if (this.P.callSeals < sealCost) {
        this.say(`Need ${sealCost} War Seal(s).`);
        return;
      }
      this.P.callSeals -= sealCost;
    } else {
      if (this.P.gold < goldCost || this.P.sup < supCost) {
        this.say(`Need ${goldCost} Gold & ${supCost} Rations for ${times}x Troop Call.`);
        return;
      }
      this.P.gold -= goldCost;
      this.P.sup -= supCost;
    }

    const summary: string[] = [];
    for (let i = 0; i < times; i++) {
      const k = this.rollWeightedTroop();
      const def = RECRUIT_MAP[k];
      const wasLocked = !this.P.unlockedTroops[k];
      if (wasLocked) {
        this.P.unlockedTroops = { ...this.P.unlockedTroops, [k]: true };
        if (this.troopWeightUsed() + def.weight <= this.troopCapacity()) {
          this.P.tr[k]++;
          summary.push(`NEW ${def.name} (+1 Joined)`);
        } else {
          this.P.troopShards = { ...this.P.troopShards, [k]: (this.P.troopShards[k] || 0) + 3 };
          summary.push(`NEW ${def.name} (+3 Shards)`);
        }
      } else {
        this.P.troopShards = { ...this.P.troopShards, [k]: (this.P.troopShards[k] || 0) + 2 };
        if (this.troopWeightUsed() + def.weight <= this.troopCapacity() && (this.P.tr[k] || 0) < 4) {
          this.P.tr[k]++;
          summary.push(`${def.name} (+1 Unit, +2 Shards)`);
        } else {
          this.P.troopShards[k] += 1;
          summary.push(`${def.name} (+3 Shards)`);
        }
      }
    }

    sfx.recruit();
    const compact = summary.slice(0, 3).join(', ') + (summary.length > 3 ? ` (+${summary.length - 3} more)` : '');
    this.pushToast(`Troop Call (${times}x)`, compact, 'seal', 'gold');
    this.say(`Banner Call (${times}x): ${summary.join(' | ')}`);
    this.save();
    this.emit();
  }

  toggleTroopRow(key: TroopKey) {
    const next: 'front' | 'back' = this.P.troopRows[key] === 'front' ? 'back' : 'front';
    this.P.troopRows = { ...this.P.troopRows, [key]: next };
    sfx.click();
    this.say(`${RECRUIT_MAP[key]?.name || key} assigned to ${next.toUpperCase()} row.`);
    this.save();
    this.emit();
  }

  recruitTroop(key: TroopKey) {
    const def = RECRUIT_DEFS.find((d) => d.key === key);
    if (!def) return;
    if (this.mode === 'battle' || this.mode === 'battle_load' || this.mode === 'intro' || this.mode === 'menu') {
      this.say('Recruit troops outside of battle.');
      return;
    }
    const unlocked = !!this.P.unlockedTroops[key] || this.P.rk >= def.minRank;
    if (!unlocked) {
      this.say(`${def.name} unlocks at Rank ${def.minRank} or via Troop Call Banner.`);
      return;
    }
    const used = this.troopWeightUsed();
    const cap = this.troopCapacity();
    if (used + def.weight > cap) {
      this.say(`Army capacity full (${used}/${cap}). Dismiss a unit or raise Rank.`);
      return;
    }
    if (this.P.sup < def.supCost || this.P.gold < def.goldCost) {
      this.say(`Need ${def.supCost} Rations and ${def.goldCost} Gold.`);
      return;
    }
    this.P.sup -= def.supCost;
    this.P.gold -= def.goldCost;
    this.P.tr[key] += def.count;
    sfx.recruit();
    this.pushToast(`Recruited +1 ${def.name}`, `Squad ${used + def.weight}/${cap} slots`, 'shield', 'good');
    this.say(`Recruited +${def.count} ${def.name} (1 Slot). Squad ${used + def.weight}/${cap}.`);
    this.save();
    this.emit();
  }

  dismissTroop(key: TroopKey) {
    if (this.mode === 'battle' || this.mode === 'battle_load' || this.mode === 'intro' || this.mode === 'menu') return;
    if ((this.P.tr[key] || 0) <= 0) return;
    const def = RECRUIT_DEFS.find((d) => d.key === key);
    this.P.tr[key]--;
    const refundSup = def ? Math.max(1, Math.floor(def.supCost / 2)) : 1;
    this.P.sup += refundSup;
    sfx.click();
    this.pushToast(`Dismissed ${def ? def.name : key}`, `+${refundSup} Rations`, 'ration', 'info');
    this.say(`Dismissed 1 ${def ? def.name : key}. Recovered +${refundSup} Rations.`);
    this.save();
    this.emit();
  }

  troopStarCost(key: TroopKey): number {
    const cur = this.P.troopStars?.[key] || 0;
    if (cur >= TROOP_STAR_MAX) return 0;
    return TROOP_STAR_COSTS[key]?.[cur] ?? 99;
  }

  upgradeTroopStar(key: TroopKey) {
    if (this.mode === 'battle' || this.mode === 'battle_load' || this.mode === 'intro' || this.mode === 'menu') {
      this.say('Train troop stars outside of battle.');
      return;
    }
    const cur = this.P.troopStars?.[key] || 0;
    if (cur >= TROOP_STAR_MAX) {
      this.say('This troop class is already at 5★ maximum.');
      return;
    }
    const cost = this.troopStarCost(key);
    const shards = this.P.troopShards?.[key] || 0;
    const totalAvail = shards + this.P.sup;
    if (totalAvail < cost) {
      this.say(`Need ${cost} Shards + Rations combined to train to ${cur + 1}★ (have ${shards} Shards + ${this.P.sup} Rat).`);
      return;
    }
    const spendShards = Math.min(shards, cost);
    const spendSup = cost - spendShards;
    this.P.troopShards = { ...this.P.troopShards, [key]: shards - spendShards };
    this.P.sup -= spendSup;
    const nextStar = cur + 1;
    this.P.troopStars = { ...this.P.troopStars, [key]: nextStar };
    const def = RECRUIT_DEFS.find((d) => d.key === key);
    sfx.rankUp();
    this.pushToast(
      `${def ? def.name : key} → ${nextStar}★`,
      `+${nextStar * TROOP_STAR_HP_PCT}% HP · +${nextStar * TROOP_STAR_ATK_PCT}% ATK`,
      'star',
      'gold'
    );
    this.say(
      `Upgraded ${def ? def.name : key} to ${nextStar}★ (used ${spendShards} Shards, ${spendSup} Rations)!`
    );
    this.save();
    this.emit();
  }

  craftFieldPotion() {
    if (this.mode === 'battle' || this.mode === 'battle_load' || this.mode === 'intro' || this.mode === 'menu') return;
    if (this.P.sup < 3) {
      this.say('Need 3 Rations to brew a field potion.');
      return;
    }
    this.P.sup -= 3;
    this.P.pot += 1;
    sfx.heal();
    this.pushToast('+1 Healing Potion', '-3 Rations', 'potion', 'good');
    this.say('Prepared +1 Healing Potion from Rations.');
    this.save();
    this.emit();
  }

  craftWarHorn() {
    if (this.mode === 'battle' || this.mode === 'battle_load' || this.mode === 'intro' || this.mode === 'menu') return;
    if (this.P.sup < 4 || this.P.gold < 8) {
      this.say('Need 4 Rations & 8 Gold to craft a War Horn.');
      return;
    }
    this.P.sup -= 4;
    this.P.gold -= 8;
    this.P.horn += 1;
    sfx.recruit();
    this.pushToast('+1 War Horn', 'Battle Buff (+25% Squad ATK/SPD)', 'banner', 'gold');
    this.say('Crafted +1 War Horn (-4 Rat, -8g).');
    this.save();
    this.emit();
  }

  craftPurifyTonic() {
    if (this.mode === 'battle' || this.mode === 'battle_load' || this.mode === 'intro' || this.mode === 'menu') return;
    if (this.P.sup < 3 || this.P.gold < 6) {
      this.say('Need 3 Rations & 6 Gold to brew a Purify Tonic.');
      return;
    }
    this.P.sup -= 3;
    this.P.gold -= 6;
    this.P.tonic += 1;
    sfx.heal();
    this.pushToast('+1 Purify Tonic', 'Heals +24 HP & -4s Skill CD', 'tonic', 'good');
    this.say('Brewed +1 Purify Tonic (-3 Rat, -6g).');
    this.save();
    this.emit();
  }

  private grantUnitOrReward(key: TroopKey, fallbackGold: number, fallbackPots: number, joinLabel: string) {
    this.P.unlockedTroops = { ...this.P.unlockedTroops, [key]: true };
    const wt = TROOP_WEIGHT[key];
    if (this.troopWeightUsed() + wt <= this.troopCapacity()) {
      this.P.tr[key]++;
      this.pushToast(`+1 ${joinLabel} Joined`, 'Army Command', 'shield', 'good');
      this.say(`Reinforcement: +1 ${joinLabel} joins your army!`, true);
    } else {
      this.P.gold += fallbackGold;
      this.P.pot += fallbackPots;
      this.pushToast(`Reserve Stipend`, `+${fallbackGold}g${fallbackPots ? ` +${fallbackPots} Pot` : ''}`, 'gold', 'gold');
      this.say(`Army cap full — receive +${fallbackGold} Gold instead.`, true);
    }
  }

  private unlockCompanionIfDue() {
    // Solo Commander mode: no AI hero companions; hero deploys strictly with recruited troops.
    this.PARTY = [];
    this.LOCKED = [];
  }

  rank(n: number) {
    if (n <= 0) return;
    const aqDone = this.clearedMaps.includes('aq') || !!this.FL.aq;
    const nextRp = this.P.rp + n;
    // Hard Rank 3 Gate: Rank 4 (80 RP) cannot be crossed until Aqualis is liberated!
    if (!aqDone && nextRp >= 80) {
      if (this.P.rp < 79) {
        this.P.rp = 79;
        this.pushToast('Rank 3 Mastery Cap Reached', 'Liberate Aqualis to unlock Rank 4 & Ch.2!', 'crown', 'warn');
        this.say('Hard Rank 3 Gate: Defeat Commander Vex in Aqualis before advancing to Rank 4!');
      }
    } else {
      this.P.rp = nextRp;
    }

    let rankedUp = false;
    while (RN[this.P.rk] && this.P.rp >= RN[this.P.rk] && this.P.rk < 7) {
      if (this.P.rk === 3 && !aqDone) break;
      this.P.rk++;
      rankedUp = true;
      const r = RW[this.P.rk] || {};
      const cap = this.troopCapacity();
      let t = '';
      for (const k of Object.keys(r) as TroopKey[]) {
        this.P.unlockedTroops = { ...this.P.unlockedTroops, [k]: true };
        const count = r[k] || 0;
        const wt = TROOP_WEIGHT[k];
        for (let i = 0; i < count; i++) {
          if (this.troopWeightUsed() + wt <= cap) {
            this.P.tr[k]++;
            t += ` +1 ${RECRUIT_MAP[k]?.name || k}`;
          } else {
            this.P.sup += wt * 2;
            this.P.gold += wt * 3;
          }
        }
      }
      this.pushToast(`RANK UP · ${RNM[this.P.rk - 1]}`, `Rank ${this.P.rk} · Cap ${cap} slots${t}`, 'crown', 'gold');
      this.say(`RANK UP! Rank ${this.P.rk}: ${RNM[this.P.rk - 1]} (Cap ${cap} slots)!${t}`, true);
      if (this.P.rk === 3) {
        const c2Lv = this.P.slotLevels?.c2 || 0;
        if (c2Lv > 0) {
          const b = getSlotStatBonus('c2', c2Lv);
          if (b.atk) this.P.atk += b.atk;
          if (b.hp) {
            this.P.max += b.hp;
            this.P.hp = Math.min(this.P.max, this.P.hp + b.hp);
          }
        }
        this.pushToast('2nd Charm Slot Open!', 'Equip two Charms in Gear', 'star', 'gold');
      }
      this.unlockCompanionIfDue();
    }
    if (rankedUp) sfx.rankUp();
    this.syncWorldState();
    this.emit();
  }

  private gainXp(amount: number, foeLv?: number): boolean {
    if (amount <= 0) return false;
    let scaled = amount;
    if (foeLv !== undefined && foeLv < this.P.lv - 1) {
      const gap = this.P.lv - 1 - foeLv;
      const mult = Math.max(0.2, 1 - gap * 0.25);
      scaled = Math.max(1, Math.round(amount * mult));
    }
    this.P.xp += scaled;
    let leveled = false;
    while (this.P.xp >= HERO_LV_XP(this.P.lv)) {
      this.P.xp -= HERO_LV_XP(this.P.lv);
      this.P.lv++;
      this.P.max += 3;
      const atkGain = this.P.lv % 2 === 0 ? 1 : 0;
      if (atkGain) this.P.atk += atkGain;
      this.P.hp = this.P.max;
      leveled = true;
      this.pushToast(`Level Up! Lv ${this.P.lv}`, `+3 Max HP${atkGain ? ' · +1 ATK' : ''} · Full Heal`, 'sword', 'good');
      this.say(`Level up! You are now Level ${this.P.lv}.`, true);
    }
    if (leveled) {
      this.unlockAvailableSkills();
    }
    return leveled;
  }

  // ---- Intro & Class Selection ----
  endIntro() {
    if (this.mode !== 'intro') return;
    sfx.click();
    this.mode = 'menu';
    this.mr = 1;
    this.say('Click a 48×48 Hero Pedestal or press 1–3 to choose your Exiled Officer class.');
    this.emit();
  }

  selectMenuClass(i: number) {
    if (this.mode !== 'menu') return;
    this.MS = ((i % KEYS.length) + KEYS.length) % KEYS.length;
    this.say(CL[KEYS[this.MS]].d);
  }

  pickClass(i: number) {
    if (this.mode !== 'menu' || !this.mr) return;
    const k = KEYS[i];
    if (!k) return;
    const c = CL[k];
    sfx.rankUp();
    this.P = this.createInitialPlayer();
    this.FL = {};
    this.unlockedMaps = ['vg'];
    this.clearedMaps = [];
    this.defeatedEnemies = [];
    this.openedChests = [];
    this.resolvedNpcs = [];
    this.triggeredAmbushes = [];
    this.resolvedMapPois = [];
    this.revealedMinimapMaps = [];
    this.base = this.createInitialBase();
    this.bastionPlots = makeBastionPlotMap();
    this.clearedSites = [];
    this.siteStates = {};
    this.siteModalIdx = null;
    this.worldEvents = [];
    this.dungeonClears = {};
    this.selectedSiteIdx = null;
    this.dungeonModalId = null;
    this.towerModalOpen = false;
    this.inventoryOpen = false;
    this.directoryOpen = false;
    this.activeTutorialId = null;
    this.seenTutorials = [];
    this.lootFlashes = [];
    this.towerFloor = 1;
    this.towerClearedMax = 0;
    this.towerAutoClimb = false;
    this.towerUnlockedEchoes = [];
    this.towerFirstClearRp = [];
    this.dailyWins = {};
    this.claimedLevelRp = [];
    this.preBattlePreview = null;
    this.preBattleAction = null;
    this.skillCallout = null;
    this.edgeFlash = null;
    this.seenFoes = [];
    this.seenGear = [];
    this.P.k = k;
    this.P.ascension = undefined;
    this.P.element = k === 'sword' ? 'earth' : k === 'ranger' ? 'wind' : 'fire';
    const starterSkill = k === 'sword' ? 'sw_earth_cleave' : k === 'ranger' ? 'rg_wind_gale' : 'mg_fire_meteor';
    this.P.unlockedSkills = [starterSkill];
    this.P.equippedSkills = [starterSkill, '', ''];
    this.P.cls = c.n;
    this.P.max = this.P.hp = c.hp;
    this.P.atk = c.atk;
    this.P.gold = 12;
    this.P.sup = 14;
    this.P.timber = 8;
    this.P.ore = 2;
    this.P.callSeals = 2;
    this.P.fireFlask = 1;
    this.P.tr.soldier = 1;
    this.P.tr.barcher = 1;
    this.equip(this.gi(k, 'w', 0, 0, 'brindle'));
    this.equip(this.gi(k, 'h', 0, 0, 'brindle'));
    this.equip(this.gi(k, 'a', 0, 0, 'brindle'));
    this.syncCodexFromState();
    this.PARTY = [];
    this.LOCKED = [];
    this.cur = this.sel = 8;
    this.WP.x = CITIES[8].ex;
    this.WP.y = CITIES[8].ey;
    this.syncWorldState();
    this.enterMap('vg');
    this.pushToast(`Exiled ${c.n}`, 'Starter Gear & Retinue Ready', 'sword', 'good');
  }

  // ---- Home Base, Defense Plots & Sparring ----
  openBaseModal(npc?: BaseBuildingKey) {
    if (!this.base.unlocked) {
      this.say('Clear Brindle Hollow first to rebuild your Home Base!');
      return;
    }
    if (npc) this.base.selectedNpc = npc;
    this.baseModalOpen = true;
    this.emit();
  }

  closeBaseModal() {
    this.baseModalOpen = false;
    this.emit();
  }

  private getTributeAmounts(): { gold: number; sup: number; timber: number; ore: number; pot: number } {
    const k = this.base.keep;
    const baseGold = k === 3 ? 45 : k === 2 ? 26 : 12;
    const baseSup = k === 3 ? 20 : k === 2 ? 12 : 6;
    const baseTimber = k === 3 ? 12 : k === 2 ? 6 : 3;
    const baseOre = k === 3 ? 6 : k === 2 ? 3 : 0;
    const tradeBonusGold = this.FL.vgBuild === 'trade' ? 8 : 0;
    const tradeBonusSup = this.FL.vgBuild === 'trade' ? 3 : 0;
    const fortPot = this.FL.vgBuild === 'fort' ? 1 : 0;
    return {
      gold: baseGold + tradeBonusGold,
      sup: baseSup + tradeBonusSup,
      timber: baseTimber,
      ore: baseOre,
      pot: fortPot,
    };
  }

  talkBaseNpc(npc: BaseBuildingKey) {
    if (!this.base.unlocked) return;
    sfx.click();
    this.base.selectedNpc = npc;
    const def = BASE_BUILDINGS[npc];
    const lv = this.base[npc];
    this.say(`${def.npcName} (${def.name} Lv ${lv}): ${def.levels[lv - 1]}`);
    this.emit();
  }

  upgradeBaseBuilding(key: BaseBuildingKey) {
    if (!this.base.unlocked || this.mode === 'battle' || this.mode === 'battle_load') return;
    const curLv = this.base[key];
    const def = BASE_BUILDINGS[key];
    if (curLv >= def.maxLv) return;
    if (key !== 'keep' && curLv >= this.base.keep) {
      this.say(`Upgrade Bastion Keep to Lv ${curLv + 1} before expanding ${def.name}.`);
      return;
    }
    const cost = def.costs[curLv - 1];
    if (this.P.gold < cost.gold || this.P.timber < cost.timber) {
      this.say(`Need ${cost.gold} Gold and ${cost.timber} Timber to upgrade ${def.name}.`);
      return;
    }
    this.P.gold -= cost.gold;
    this.P.timber -= cost.timber;
    this.base[key] = curLv + 1;
    sfx.rankUp();
    this.pushToast(`${def.name} Lv ${curLv + 1}`, 'Stronghold Wing Upgraded', 'crown', 'gold');
    this.say(`${def.name} upgraded to Lv ${curLv + 1}!`);
    if (key === 'forge' && this.SHOP?.startsWith('base_')) this.openBaseForge();
    this.save();
    this.emit();
  }

  upgradeBastionPlot(plotKey: BastionPlotKey) {
    if (!this.base.unlocked || this.mode === 'battle' || this.mode === 'battle_load') return;
    const def = BASTION_PLOTS.find((p) => p.key === plotKey);
    if (!def) return;
    const curLv = this.bastionPlots[plotKey] || 0;
    if (curLv >= def.maxLv) {
      this.say(`${def.name} is already Lv ${def.maxLv}.`);
      return;
    }
    if (curLv >= this.base.keep) {
      this.say(`Upgrade Bastion Keep to Lv ${curLv + 1} before upgrading ${def.name} further.`);
      return;
    }
    const cost = def.costs[curLv];
    if (this.P.gold < cost.gold || this.P.timber < cost.timber) {
      this.say(`Need ${cost.gold} Gold and ${cost.timber} Timber to build/upgrade ${def.name}.`);
      return;
    }
    this.P.gold -= cost.gold;
    this.P.timber -= cost.timber;
    this.bastionPlots = { ...this.bastionPlots, [plotKey]: curLv + 1 };
    sfx.rankUp();
    this.pushToast(`${def.name} Lv ${curLv + 1}`, def.effectByLv[curLv], 'bastion', 'gold');
    this.say(`${def.name} upgraded to Lv ${curLv + 1}: ${def.effectByLv[curLv]}`);
    this.save();
    this.emit();
  }

  restAndCollectBastion() {
    if (!this.base.unlocked || (this.mode !== 'map' && this.mode !== 'world')) return;
    if (this.base.tributeReady) {
      this.claimBaseTribute();
    }
    if (this.P.hp < this.P.max) {
      if (this.P.sup >= 3) {
        this.P.sup -= 3;
        const healAmt = Math.min(this.P.max - this.P.hp, Math.round(this.P.max * 0.4));
        this.P.hp = Math.min(this.P.max, this.P.hp + healAmt);
        sfx.heal();
        this.pushToast('Field Bandage & Rest', `-3 Rations · +${healAmt} HP`, 'potion', 'good');
      } else {
        this.pushToast('Day Advanced', 'Need 3 Rations to Bandage Hero HP', 'ration', 'warn');
      }
    }
    this.advanceDays(1, 'Bastion Day');
    this.save();
    this.emit();
  }

  startBastionDefenseTest() {
    if (!this.base.unlocked || this.mode === 'battle' || this.mode === 'battle_load') return;
    const ret: 'map' | 'world' = this.mode === 'world' ? 'world' : 'map';
    const isT1 = this.isAqualisUnlocked();
    const lv = isT1 ? Math.max(8, this.P.lv) : Math.max(3, this.P.lv);
    const foe = isT1 ? 'split_slime' : 'warlord_raider';
    const pool = isT1 ? ['void_slime', 'split_slime', 'sknight', 'crusade_zealot'] : ['slime', 'split_slime', 'warlord_archer'];
    this.pendingBattle = { kind: 'bastion_defense', returnMode: ret === 'world' ? 'map' : 'map' };
    this.baseModalOpen = false;
    this.say('Sounding Bastion Alarm! Settlement defense towers & walls are active!');
    this.fight(foe, {
      lv,
      count: 4,
      pool,
      biome: 'village',
      isBastionDefense: true,
    });
  }

  startBarracksSparring() {
    if (!this.base.unlocked || this.mode === 'battle' || this.mode === 'battle_load') return;
    const ret: 'map' | 'world' = this.mode === 'world' ? 'world' : 'map';
    this.pendingBattle = { kind: 'sparring', returnMode: ret };
    this.baseModalOpen = false;
    this.say('Barracks Sparring Drill (15s · Zero Casualties): Test Formation, Skills & War Cry!');
    this.fight('mud', {
      lv: Math.max(2, this.P.lv),
      count: 2,
      pool: ['mud', 'slime'],
      biome: 'village',
      isSparring: true,
    });
  }

  claimBaseTribute() {
    if (!this.base.unlocked) return;
    if (!this.base.tributeReady) {
      this.say('Elder Aldric: Tribute coffers refill after any victory.');
      return;
    }
    const rew = this.getTributeAmounts();
    this.P.gold += rew.gold;
    this.P.sup += rew.sup;
    this.P.timber += rew.timber;
    if (rew.ore > 0) this.P.ore += rew.ore;
    if (rew.pot > 0) this.P.pot += rew.pot;
    this.base.tributeReady = false;
    sfx.chest();
    this.pushToast(
      'Bastion Tribute Claimed',
      `+${rew.gold}g · +${rew.sup} Rat · +${rew.timber} Tim${rew.ore ? ` · +${rew.ore} Ore` : ''}${rew.pot ? ` · +${rew.pot} Pot` : ''}`,
      'gold',
      'gold'
    );
    this.say(
      `Tribute collected: +${rew.gold} Gold, +${rew.sup} Rations, +${rew.timber} Timber${rew.ore ? `, +${rew.ore} Ember Ore` : ''}${rew.pot ? `, +${rew.pot} Potion` : ''}.`
    );
    this.save();
    this.emit();
  }

  triageCost(): { gold: number; sup: number } {
    return this.isAqualisUnlocked() ? { gold: 18, sup: 2 } : { gold: 10, sup: 2 };
  }

  useBaseHealer() {
    if (!this.base.unlocked) return;
    if (!this.base.lyraHealReady) {
      this.say('Sister Lyra: Sanctuary triage is spent—win any battle to replenish herbs.');
      return;
    }
    if (this.P.hp >= this.P.max) {
      this.say('Sister Lyra: Your Hero is already at full health.');
      return;
    }
    const cost = this.triageCost();
    if (this.P.gold < cost.gold || this.P.sup < cost.sup) {
      this.say(`Sister Lyra: Need ${cost.gold} Gold and ${cost.sup} Rations for Sanctuary Triage.`);
      return;
    }
    this.P.gold -= cost.gold;
    this.P.sup -= cost.sup;
    this.base.lyraHealReady = false;
    this.P.hp = this.P.max;
    sfx.heal();
    this.pushToast('Sanctuary Triage', `-${cost.gold}g · -${cost.sup} Rat · Full HP`, 'potion', 'good');
    this.say(`Sister Lyra restores your Hero HP (-${cost.gold}g, -${cost.sup} Rat). Refreshes after 1 victory.`);
    this.save();
    this.emit();
  }

  activateBaseBlessing() {
    if (!this.base.unlocked || this.base.tavern < 2) return;
    this.P.hp = this.P.max;
    this.base.blessingActive = true;
    sfx.skill();
    const txt = this.base.tavern >= 3 ? '+22% Hero HP & ATK next battle' : '+15% Hero ATK next battle';
    this.pushToast('Sanctuary Blessing Active', txt, 'banner', 'good');
    this.say(`Sanctuary Blessing active! Next battle: ${txt}.`);
    this.save();
    this.emit();
  }

  talkCompanion(k: ClassKey) {
    if (!this.PARTY.includes(k)) return;
    sfx.click();
    const lines: Record<ClassKey, string> = {
      sword: 'Swordsman: "The Iron Regency exiled us under Kael-Zorath’s forged seal. Hold Brindle Bastion so Crownhold sees the truth."',
      ranger: 'Ranger: "Every slime puddle comes from Veyl-Mire—and the Crimson Crusade collars hellhounds under Aurelia-Nox’s false halo."',
      mage: 'Mage: "Gelthrax is only General #1 of 10. Below Aqualis, the Abyssal Tower holds echoes of the Unmaking Trinity."',
    };
    this.say(lines[k]);
    if (!this.base.companionTalks[k]) {
      this.base.companionTalks[k] = true;
      this.P.sup += 8;
      this.P.timber += 4;
      if (this.gainXp(18, this.P.lv)) sfx.levelUp();
      else sfx.rankUp();
      this.pushToast(`${CL[k].n} Briefing`, '+8 Rations · +4 Timber · +18 XP', 'ration', 'good');
      this.save();
    }
    this.emit();
  }

  // ---- Prologue & Ch.1 Dungeons + 100-Floor Abyssal Tower ----
  isDungeonUnlocked(dungeonId: string): boolean {
    if (dungeonId === 'dng_watchtower') return this.clearedMaps.includes('vg') || !!this.FL.vg;
    if (dungeonId === 'dng_gloomfen') return this.isAqualisUnlocked();
    if (dungeonId === 'dng_tidepool') return this.isAqualisUnlocked() && this.P.rk >= 3;
    return false;
  }

  openDungeonModal(dungeonId: string) {
    this.dungeonModalId = dungeonId;
    sfx.click();
    this.emit();
  }

  closeDungeonModal() {
    this.dungeonModalId = null;
    this.emit();
  }

  enterDungeon(dungeonId: string, difficulty: 'normal' | 'hard' = 'normal') {
    if (this.mode === 'battle' || this.mode === 'battle_load' || this.mode === 'intro' || this.mode === 'menu') {
      this.say('Finish your current engagement before entering a dungeon.');
      return;
    }
    const def = DUNGEONS.find((d) => d.id === dungeonId);
    if (!def) return;
    if (!this.isDungeonUnlocked(dungeonId)) {
      this.say(`Locked: ${def.unlockRequirement}.`);
      return;
    }
    this.dungeonModalId = null;
    const ret: 'world' | 'map' = this.mode === 'world' ? 'world' : 'map';
    this.launchDungeonWave(def, difficulty, 0, ret);
  }

  private launchDungeonWave(def: DungeonDef, difficulty: 'normal' | 'hard', waveIdx: number, returnMode: 'world' | 'map') {
    const wave = def.waves[waveIdx];
    if (!wave) return;
    const baseLv = def.tier === 1 ? 8 : 3;
    const lv = baseLv + wave.lvOffset + (difficulty === 'hard' ? 2 : 0);
    const count = wave.count + (difficulty === 'hard' ? 1 : 0);
    this.pendingBattle = {
      kind: 'dungeon',
      dungeonId: def.id,
      difficulty,
      waveIdx,
      returnMode,
    };
    this.say(`${def.name} (${difficulty.toUpperCase()}) — Wave ${waveIdx + 1}/${def.waves.length}!`);
    this.fight(wave.foeKey, {
      lv,
      count,
      pool: wave.pool,
      biome: def.biome,
      dungeonWaveInfo: {
        dungeonId: def.id,
        name: def.name,
        difficulty,
        wave: waveIdx + 1,
        total: def.waves.length,
      },
    });
  }

  openTowerModal() {
    this.towerModalOpen = true;
    this.emit();
  }

  closeTowerModal() {
    this.towerModalOpen = false;
    this.emit();
  }

  toggleTowerAutoClimb() {
    this.towerAutoClimb = !this.towerAutoClimb;
    sfx.click();
    this.emit();
  }

  enterTowerFloor(floor?: number, autoClimb?: boolean) {
    if (this.mode === 'battle' || this.mode === 'battle_load' || this.mode === 'intro' || this.mode === 'menu') return;
    if (!this.isTowerUnlocked()) {
      this.say('Abyssal Tower unlocks after clearing Karrowgate Keep & reaching Rank 3.');
      return;
    }
    const maxAllowed = Math.min(100, this.towerClearedMax + 1);
    const targetFloor = Math.max(1, Math.min(maxAllowed, floor ?? this.towerFloor));
    this.towerFloor = targetFloor;
    if (autoClimb !== undefined) this.towerAutoClimb = autoClimb;
    const cfg = getTowerFloorConfig(targetFloor);
    const ret: 'world' | 'map' = this.mode === 'world' ? 'world' : 'map';
    this.towerModalOpen = false;
    this.pendingBattle = {
      kind: 'tower',
      floor: targetFloor,
      autoClimb: this.towerAutoClimb,
      returnMode: ret,
    };
    this.say(`Entering ${cfg.title} (Resources Only)!`);
    this.fight(cfg.bossKey, {
      lv: cfg.lv,
      count: cfg.count,
      pool: cfg.pool,
      biome: targetFloor % 10 === 0 ? 'fortress' : 'keep',
      towerFloor: targetFloor,
    });
  }

  fastClearTower(floor?: number) {
    if (!this.isTowerUnlocked() || this.towerClearedMax <= 0) {
      this.say('Clear at least Floor 1 manually before using Fast Clear.');
      return;
    }
    const targetFloor = Math.max(1, Math.min(this.towerClearedMax, floor ?? this.towerClearedMax));
    if (this.P.sup < 5) {
      this.say('Fast Clear requires 5 Rations.');
      return;
    }
    this.P.sup -= 5;
    const cfg = getTowerFloorConfig(targetFloor);
    this.P.gold += cfg.rewards.gold;
    this.P.timber += cfg.rewards.timber;
    this.P.ore += cfg.rewards.ore;
    this.P.callSeals += cfg.rewards.seals;
    if (cfg.rewards.pot) this.P.pot += cfg.rewards.pot;
    if (cfg.rewards.horn) this.P.horn += cfg.rewards.horn;
    if (cfg.rewards.tonic) this.P.tonic += cfg.rewards.tonic;
    if (cfg.rewards.catalyst) this.P.catalysts += cfg.rewards.catalyst;
    if (cfg.whisperEcho && !this.towerUnlockedEchoes.includes(targetFloor)) {
      this.towerUnlockedEchoes = [...this.towerUnlockedEchoes, targetFloor];
    }
    this.advanceDays(1, `Tower Fast Clear F${targetFloor}`);
    sfx.chest();
    this.pushToast(
      `Fast Cleared Floor ${targetFloor}`,
      `+${cfg.rewards.gold}g · +${cfg.rewards.timber} Tim · +${cfg.rewards.ore} Ore · +${cfg.rewards.seals} Seal`,
      'tower',
      'gold'
    );
    this.say(`Fast Cleared Abyssal Tower Floor ${targetFloor} for resources (-5 Rations)!`);
    this.save();
    this.emit();
  }

  // ---- Daily Province Bosses (1 Victory per Real Local Calendar Day) ----
  challengeDailyBoss(id: 'daily_prologue' | 'daily_ch1', bypassWarning = false) {
    if (this.mode === 'battle' || this.mode === 'battle_load' || this.mode === 'intro' || this.mode === 'menu') return;
    const boss = DAILY_BOSSES.find((b) => b.id === id);
    if (!boss) return;
    if (!this.isDailyBossUnlocked(id)) {
      this.say(`${boss.name} unlocks in ${boss.chapter} (Rank ${boss.minRank}+).`);
      return;
    }
    if (this.isDailyBossDefeatedToday(id)) {
      this.say(`${boss.name} has already been slain today. Returns tomorrow!`);
      return;
    }
    const yourPwr = this.calcCompanyPwr();
    if (!bypassWarning && yourPwr < Math.round(boss.recPwr * 0.9)) {
      this.preBattlePreview = {
        title: `Danger: ${boss.name}`,
        subtitle: boss.subtitle,
        enemyLv: boss.lv,
        recPwr: boss.recPwr,
        yourPwr,
        isBoss: true,
        isDanger: true,
        advice: 'Province Bosses hit hard (defeat will NOT lock out your daily retry). Boost PWR or stock Potions!',
        dropTableKey: boss.dropTableKey,
        buffs: [],
      };
      this.preBattleAction = () => this.challengeDailyBoss(id, true);
      this.emit();
      return;
    }
    const ret: 'world' | 'map' = this.mode === 'world' ? 'world' : 'map';
    this.pendingBattle = { kind: 'daily', bossId: id, returnMode: ret };
    this.say(`Challenging Daily Province Boss: ${boss.name} (Lv ${boss.lv})!`);
    this.fight(boss.foeKey, {
      lv: boss.lv,
      count: 1,
      pool: boss.pool,
      biome: boss.biome,
    });
  }

  // ---- Strategic Kingdom Settlements & Dynamic World Events ----
  openSiteModal(idx: number) {
    if (!KINGDOM_SITES[idx]) return;
    this.selectedSiteIdx = idx;
    this.siteModalIdx = idx;
    this.emit();
  }

  closeSiteModal() {
    this.siteModalIdx = null;
    this.emit();
  }

  commandStrategicSite(idx: number, mode: 'assault' | 'battle') {
    const site = KINGDOM_SITES[idx];
    if (!site) return;
    if (site.outerBurning) {
      this.say(`${site.n} burns under Chaos siege beyond Chapter 1 (Future Chapter).`);
      this.siteModalIdx = null;
      this.emit();
      return;
    }
    const status = this.getSiteStatus(idx);
    if (status === 'allied') {
      this.say(`${site.n} is already Allied (+${site.dailyGold}g, +${site.dailySup} Rations daily).`);
      this.siteModalIdx = null;
      this.emit();
      return;
    }
    if (mode === 'battle') {
      this.siteModalIdx = null;
      this.selectedSiteIdx = idx;
      this.raidSelectedWorldSite();
      return;
    }

    // Instant Army Assault / Defense Resolution
    const supCost = Math.max(3, Math.round(site.lv * 0.6));
    if (this.P.sup < supCost) {
      this.say(`Need ${supCost} Rations to dispatch your troops to ${site.n}.`);
      return;
    }
    const pwr = this.calcCompanyPwr();
    if (this.troopWeightUsed() <= 0 && pwr < site.recPwr) {
      this.say('Recruit troops or raise Power before ordering a Strategic Assault.');
      return;
    }
    this.P.sup -= supCost;
    this.siteModalIdx = null;
    this.advanceDays(1, `${site.n} Campaign`);

    const winChance = pwr >= site.recPwr ? 0.94 : pwr >= site.recPwr * 0.78 ? 0.72 : 0.42;
    if (Math.random() <= winChance) {
      this.siteStates = { ...this.siteStates, [idx]: 'allied' };
      if (!this.clearedSites.includes(idx)) this.clearedSites.push(idx);
      const g = 18 + site.lv * 2;
      const s = 6 + Math.floor(site.lv / 2);
      const tm = 5 + Math.floor(site.lv / 2);
      const ore = 3 + Math.floor(site.lv / 3);
      this.P.gold += g;
      this.P.sup += s;
      this.P.timber += tm;
      this.P.ore += ore;
      if (this.gainXp(20 + site.lv * 3, site.lv)) sfx.levelUp();
      else sfx.rankUp();
      this.pushToast(`${site.n} Liberated!`, `+${g}g · +${s} Rat · +${tm} Tim · +${ore} Ore`, 'banner', 'gold');
      this.say(`Troops secured ${site.n}! Now Allied (+${g}g, +${s} Rations, +${tm} Timber, +${ore} Ore).`);
    } else {
      // Failed assault hurts 1 frontline levy if present
      if ((this.P.tr.soldier || 0) > 0) this.P.tr.soldier--;
      else if ((this.P.tr.barcher || 0) > 0) this.P.tr.barcher--;
      sfx.defeat();
      this.pushToast(`${site.n} Assault Repelled`, 'Raise Power or fight in 3D', 'skull', 'warn');
      this.say(`Troops were repelled at ${site.n}. Fight directly in 3D Battle or boost Company Power!`);
    }
    this.save();
    this.emit();
  }

  interactWorldEvent(eventId: string) {
    if (this.mode !== 'world') return;
    const ev = this.worldEvents.find((e) => e.id === eventId);
    if (!ev) return;
    if (ev.kind === 'caravan') {
      this.worldEvents = this.worldEvents.filter((e) => e.id !== eventId);
      this.P.gold += 24;
      this.P.sup += 14;
      this.P.timber += 8;
      this.P.callSeals += 1;
      this.advanceDays(1, 'Caravan Escort');
      sfx.chest();
      this.pushToast('Caravan Escorted!', '+24g · +14 Rat · +8 Tim · +1 Seal', 'seal', 'gold');
      this.say('Escorted Relief Supply Caravan safely! +24 Gold, +14 Rations, +8 Timber, +1 War Seal.');
      this.save();
      this.emit();
      return;
    }
    this.pendingBattle = { kind: 'world_event', eventId, returnMode: 'world' };
    this.say(`Intercepting ${ev.title}!`);
    this.fight('split_slime', {
      lv: Math.max(4, this.P.lv),
      count: 3,
      pool: ['slime', 'split_slime', 'toxic', 'moss'],
      biome: 'outskirts',
    });
  }

  confirmPreBattle() {
    const fn = this.preBattleAction;
    this.preBattlePreview = null;
    this.preBattleAction = null;
    if (fn) fn();
    else this.emit();
  }

  cancelPreBattle() {
    this.preBattlePreview = null;
    this.preBattleAction = null;
    this.emit();
  }

  // ---- Kingdom Map Site Raids ----
  raidSelectedWorldSite(bypassWarning = false) {
    if (this.mode !== 'world' || (this.trav && this.route.length) || this.selectedSiteIdx === null) return;
    this.worldWalkTarget = null;
    this.trav = 0;
    const idx = this.selectedSiteIdx;
    const site = KINGDOM_SITES[idx];
    if (!site) return;
    if (site.outerBurning) {
      this.say(`${site.n} lies beyond Chapter 1 under Chaos siege (Future Chapter).`);
      this.emit();
      return;
    }
    const status = this.getSiteStatus(idx);
    if (status === 'allied') return;
    const yourPwr = this.calcCompanyPwr();
    if (!bypassWarning && yourPwr < Math.round(site.recPwr * 0.9)) {
      this.preBattlePreview = {
        title: `Danger: ${site.n}`,
        subtitle: `Garrison Lv ${site.lv} (${site.faction})`,
        enemyLv: site.lv,
        recPwr: site.recPwr,
        yourPwr,
        isBoss: false,
        isDanger: true,
        advice: 'Consider Dispatching Troops once stronger, recruiting at Army Camp (B), or upgrading gear first.',
        buffs: [],
      };
      this.preBattleAction = () => this.raidSelectedWorldSite(true);
      this.emit();
      return;
    }
    const factionPools: Record<string, [string, string[]]> = {
      warlords: ['warlord_raider', ['warlord_raider', 'warlord_archer', 'slime']],
      regency: ['regency_shield', ['regency_shield', 'regency_xbow']],
      crusade: ['crusade_priest', ['crusade_zealot', 'bound_hound', 'crusade_priest']],
      demon: [site.lv >= 7 ? 'sknight' : 'split_slime', ['slime', 'split_slime', 'ember', 'sknight', 'archer']],
    };
    const [foe, pool] = factionPools[site.faction] || ['slime', ['slime', 'split_slime', 'ember', 'archer']];
    this.pendingBattle = { kind: 'site', siteIdx: idx, returnMode: 'world' };
    this.say(`Deploying army to ${status === 'enemy' ? 'conquer' : 'defend'} ${site.n}!`);
    this.fight(foe, {
      lv: site.lv,
      count: site.kind === 'camp' ? 3 : 2,
      pool,
      biome: site.kind === 'camp' ? 'outskirts' : site.kind === 'fort' ? 'keep' : 'village',
    });
  }

  // ---- Real-Time 3D Army Battle & Battlefield POIs ----
  private hasAwakenedRelic(): boolean {
    return Boolean(
      this.P.eq.w?.awakened ||
        this.P.eq.h?.awakened ||
        this.P.eq.a?.awakened ||
        this.P.eq.c?.awakened ||
        this.P.eq.c2?.awakened
    );
  }

  private triggerCombatSpectacle(
    title: string,
    sub: string | undefined,
    color: string,
    hitStop = 0.06,
    pulse = 0.9,
    flashAlpha = 0.36,
    style?: 'switch' | 'connect' | 'ultimate' | 'break' | 'boss'
  ) {
    this.hitStopTimer = Math.max(this.hitStopTimer, hitStop);
    this.camPulse = Math.max(this.camPulse, pulse);
    this.skillCallout = { title, sub, color, style, expiresAt: performance.now() + 1500 };
    this.edgeFlash = { color, alpha: flashAlpha };
  }

  private mkSquad(
    o: Partial<Squad> & { team: 'p' | 'e'; k: string; n: string; hpEach: number; atk: number; rng: number; spd: number; cd: number }
  ): Squad {
    const m = o.mem || 1;
    const gridCol = o.gridCol ?? (o.team === 'p' ? 1 : 5);
    const gridRow = o.gridRow ?? 2;
    return {
      id: this.nextSquadId++,
      mem: m,
      order: { t: 'adv' },
      cdT: 0,
      hit: 0,
      fl: 0,
      facing: o.team === 'p' ? Math.PI / 2 : -Math.PI / 2,
      x: o.x ?? gridColToBx(gridCol),
      y: o.y ?? gridRowToBy(gridRow),
      ...o,
      gridCol,
      gridRow,
      shield: o.shield ?? 0,
      maxShield: o.maxShield ?? 0,
      weaknesses: o.weaknesses ? [...o.weaknesses] : [],
      staggerTurns: o.staggerTurns ?? 0,
      memMax: m,
      hp: m * o.hpEach,
    };
  }

  elv(k: string): number {
    const f = FOES[k];
    if (f?.lv) return f.lv;
    return 1;
  }

  private mkEnemySquad(k: string, lv: number, mem: number, nerf = 0): Squad {
    const f = FOES[k] || FOES.slime;
    const m = f.boss ? 1.32 : (1 + 0.16 * (lv - 1)) * 1.55;
    const he = Math.max(10, Math.round(f.hp * m * Math.max(0.5, 1 - nerf)));
    const at = f.atk + (f.boss ? Math.floor((lv - 1) * 0.42) : Math.floor((lv - 1) * 0.72));
    const maxShield = Math.max(1, Math.round((f.maxShield ?? (f.boss ? 5 : 2)) * (nerf > 0.2 ? 0.85 : 1)));
    return this.mkSquad({
      team: 'e',
      k,
      n: f.n,
      lv,
      mem,
      hpEach: he,
      atk: at,
      defStat: f.def || 0,
      rng: f.rng ?? (f.boss ? 24 : 16),
      spd: f.boss ? 30 : k === 'bound_hound' || k === 'bat' || k === 'skel_archer' ? 38 : 30,
      cd: f.boss ? 1.48 : 1.62,
      xpE: Math.round(f.xp * Math.max(0.45, Math.min(1.6, 1 + 0.12 * (lv - this.P.lv)))),
      boss: f.boss,
      tag: f.tag,
      sp: f.sp,
      element: f.element,
      shield: maxShield,
      maxShield,
      weaknesses: f.weaknesses ? [...f.weaknesses] : ['fire'],
      guard: f.boss ? 100 : undefined,
      maxGuard: f.boss ? 100 : undefined,
      staggerTimer: 0,
      staggerTurns: 0,
      bonePileTimer: 0,
      bossCharge: 0,
      bossChargeCd: f.boss ? 5.6 : undefined,
    });
  }

  private buildBattlePois(biome: LevelMapDef['biome'], isMajorBattle: boolean): BattlePoiRuntime[] {
    if (!isMajorBattle) {
      const kind: BattlePoiKind =
        biome === 'river' || biome === 'fortress'
          ? 'ballista'
          : biome === 'harbor'
          ? 'shrine'
          : 'altar';
      const meta: Record<BattlePoiKind, { name: string; buffText: string }> = {
        altar: { name: 'Sunfire Altar', buffText: '+25% Squad ATK' },
        ballista: { name: 'Siege Ballista', buffText: 'Fires Heavy Bolts' },
        shrine: { name: 'Sanctuary Well', buffText: 'Heals Allies & -CD' },
      };
      return [
        {
          id: `poi_${kind}`,
          kind,
          name: meta[kind].name,
          buffText: meta[kind].buffText,
          bx: gridColToBx(3),
          by: gridRowToBy(2),
          owner: 'neutral',
          progress: 0,
          radius: 32,
          actionCd: 1,
        },
      ];
    }

    const supportKind: BattlePoiKind = biome === 'harbor' || biome === 'keep' ? 'shrine' : 'altar';
    return [
      {
        id: `poi_${supportKind}`,
        kind: supportKind,
        name: supportKind === 'shrine' ? 'Sanctuary Well' : 'Sunfire Altar',
        buffText: supportKind === 'shrine' ? 'Heals Allies & -CD' : '+25% Squad ATK',
        bx: gridColToBx(2),
        by: gridRowToBy(1),
        owner: 'neutral',
        progress: 0,
        radius: 32,
        actionCd: 1,
      },
      {
        id: 'poi_ballista',
        kind: 'ballista',
        name: 'Siege Ballista',
        buffText: 'Fires Heavy Bolts',
        bx: gridColToBx(4),
        by: gridRowToBy(3),
        owner: 'neutral',
        progress: 0,
        radius: 32,
        actionCd: 1,
      },
    ];
  }

  private isGridTileOccupied(col: number, row: number, ignoreId?: number): boolean {
    const B = this.BF;
    if (!B) return false;
    return B.sq.some(
      (s) => s.id !== ignoreId && (s.mem > 0 || (s.bonePileTimer || 0) > 0) && !s.gone && s.gridCol === col && s.gridRow === row
    );
  }

  private findFreeGridCell(prefCol: number, prefRow: number, minCol: number, maxCol: number, taken: Set<string>): { col: number; row: number } {
    const clampedCol = Math.max(minCol, Math.min(maxCol, prefCol));
    const clampedRow = Math.max(0, Math.min(BATTLE_GRID_ROWS - 1, prefRow));
    const key0 = `${clampedCol},${clampedRow}`;
    if (!taken.has(key0)) return { col: clampedCol, row: clampedRow };
    for (let rad = 1; rad <= 6; rad++) {
      for (let dc = -rad; dc <= rad; dc++) {
        for (let dr = -rad; dr <= rad; dr++) {
          const c = clampedCol + dc;
          const r = clampedRow + dr;
          if (c < minCol || c > maxCol || r < 0 || r >= BATTLE_GRID_ROWS) continue;
          const k = `${c},${r}`;
          if (!taken.has(k)) return { col: c, row: r };
        }
      }
    }
    return { col: clampedCol, row: clampedRow };
  }

  private setSquadGrid(sq: Squad, col: number, row: number) {
    sq.gridCol = Math.max(0, Math.min(BATTLE_GRID_COLS - 1, col));
    sq.gridRow = Math.max(0, Math.min(BATTLE_GRID_ROWS - 1, row));
  }

  private getSquadMoveRange(sq: Squad): number {
    if (sq.k === 'cav' || sq.k === 'ranger' || sq.k === 'stalker' || sq.k === 'bound_hound' || sq.k === 'bat') return 3;
    if (sq.k === 'cat') return 1;
    return 2;
  }

  private getSquadAttackRange(sq: Squad): number {
    if (sq.rng >= 80) return 5;
    if (sq.rng >= 42) return 3;
    return 1;
  }

  private gridCheb(a: { gridCol: number; gridRow: number }, b: { gridCol: number; gridRow: number }): number {
    return Math.max(Math.abs(a.gridCol - b.gridCol), Math.abs(a.gridRow - b.gridRow));
  }

  private gridManh(c1: number, r1: number, c2: number, r2: number): number {
    return Math.abs(c1 - c2) + Math.abs(r1 - r2);
  }

  private computeMoveTiles(sq: Squad): { col: number; row: number }[] {
    if (!this.BF || sq.turnMoved) return [];
    const maxSteps = this.getSquadMoveRange(sq);
    const out: { col: number; row: number }[] = [];
    const dist = new Map<string, number>();
    const q: { col: number; row: number; d: number }[] = [{ col: sq.gridCol, row: sq.gridRow, d: 0 }];
    dist.set(`${sq.gridCol},${sq.gridRow}`, 0);

    while (q.length > 0) {
      const cur = q.shift()!;
      if (cur.d > 0) out.push({ col: cur.col, row: cur.row });
      if (cur.d >= maxSteps) continue;
      const dirs: [number, number][] = [
        [1, 0],
        [-1, 0],
        [0, 1],
        [0, -1],
      ];
      for (const [dc, dr] of dirs) {
        const nc = cur.col + dc;
        const nr = cur.row + dr;
        if (nc < 0 || nc >= BATTLE_GRID_COLS || nr < 0 || nr >= BATTLE_GRID_ROWS) continue;
        const k = `${nc},${nr}`;
        if (dist.has(k)) continue;
        if (this.isGridTileOccupied(nc, nr, sq.id)) continue;
        dist.set(k, cur.d + 1);
        q.push({ col: nc, row: nr, d: cur.d + 1 });
      }
    }
    return out;
  }

  private computeAttackTiles(sq: Squad, customRange?: number): { col: number; row: number }[] {
    if (!this.BF) return [];
    const rg = customRange ?? this.getSquadAttackRange(sq);
    if (customRange !== undefined) {
      const tiles: { col: number; row: number }[] = [];
      for (let c = 0; c < BATTLE_GRID_COLS; c++) {
        for (let r = 0; r < BATTLE_GRID_ROWS; r++) {
          if (this.gridManh(sq.gridCol, sq.gridRow, c, r) <= rg) {
            tiles.push({ col: c, row: r });
          }
        }
      }
      return tiles;
    }
    return this.BF.sq
      .filter(
        (e) =>
          e.team === 'e' &&
          (e.mem > 0 || (e.bonePileTimer || 0) > 0) &&
          this.gridCheb(sq, e) <= rg
      )
      .map((e) => ({ col: e.gridCol, row: e.gridRow }));
  }

  private refreshTelegraphTiles() {
    const B = this.BF;
    if (!B) return;
    const seen = new Set<string>();
    const out: { col: number; row: number; label?: string }[] = [];
    for (const s of B.sq) {
      if (s.team === 'e' && s.mem > 0 && s.telegraphing && s.telegraphTarget && !(s.staggerTurns && s.staggerTurns > 0)) {
        for (const cell of s.telegraphTarget.cells) {
          const k = `${cell.col},${cell.row}`;
          if (!seen.has(k)) {
            seen.add(k);
            out.push({ col: cell.col, row: cell.row, label: s.telegraphTarget.label });
          }
        }
      }
    }
    B.telegraphTiles = out;
  }

  private assignEnemyIntent(enemy: Squad) {
    const B = this.BF;
    if (!B || enemy.mem <= 0 || (enemy.bonePileTimer || 0) > 0) return;
    if (enemy.staggerTurns && enemy.staggerTurns > 0) {
      enemy.intent = 'STAGGERED';
      enemy.telegraphing = false;
      enemy.telegraphTarget = undefined;
      return;
    }
    const pLive = B.sq.filter((p) => p.team === 'p' && p.mem > 0 && !p.gone);
    if (!pLive.length) return;
    const nearest = pLive.reduce((a, b) =>
      this.gridManh(enemy.gridCol, enemy.gridRow, b.gridCol, b.gridRow) <
      this.gridManh(enemy.gridCol, enemy.gridRow, a.gridCol, a.gridRow)
        ? b
        : a
    );

    const isHeavy = !!enemy.boss || enemy.k === 'warlord_capt' || enemy.k === 'sknight' || enemy.k === 'regency_xbow';
    const shouldTelegraph = !B.isSparring && isHeavy && (B.turnRound % 2 === 1 || !!enemy.boss);

    if (shouldTelegraph && !enemy.telegraphing) {
      const cells: { col: number; row: number }[] = [];
      if (enemy.boss) {
        // 2x2 or cross slam around target player unit
        const offsets: [number, number][] = [
          [0, 0],
          [-1, 0],
          [0, -1],
          [0, 1],
        ];
        for (const [dc, dr] of offsets) {
          const c = Math.max(0, Math.min(BATTLE_GRID_COLS - 1, nearest.gridCol + dc));
          const r = Math.max(0, Math.min(BATTLE_GRID_ROWS - 1, nearest.gridRow + dr));
          if (!cells.some((x) => x.col === c && x.row === r)) cells.push({ col: c, row: r });
        }
      } else {
        cells.push({ col: nearest.gridCol, row: nearest.gridRow });
        const adjRow = nearest.gridRow + (nearest.gridRow < BATTLE_GRID_ROWS - 1 ? 1 : -1);
        cells.push({ col: nearest.gridCol, row: adjRow });
      }
      const label = enemy.sp === 'summon_bones' ? 'Soul Tempest' : enemy.boss ? 'Boss Slam' : 'Heavy Cleave';
      enemy.telegraphing = true;
      enemy.intent = `${label}!`;
      enemy.telegraphTarget = {
        cells,
        dmg: Math.round(enemy.atk * (enemy.boss ? 1.55 : 1.35)),
        el: enemy.element || 'dark',
        label,
      };
    } else if (enemy.sp === 'summon_bones' && B.sq.filter((f) => f.team === 'e' && f.mem > 0).length < 4 && B.turnRound % 2 === 0) {
      enemy.intent = 'Raise Bones';
      enemy.telegraphing = false;
      enemy.telegraphTarget = undefined;
    } else if (enemy.sp === 'heal') {
      enemy.intent = 'Mend Ally';
      enemy.telegraphing = false;
      enemy.telegraphTarget = undefined;
    } else {
      const rg = this.getSquadAttackRange(enemy);
      enemy.intent = rg >= 3 ? `Volley (${enemy.atk})` : `Strike (${enemy.atk})`;
      enemy.telegraphing = false;
      enemy.telegraphTarget = undefined;
    }
  }

  private buildTurnQueue(): number[] {
    const B = this.BF;
    if (!B) return [];
    return B.sq
      .filter((s) => (s.mem > 0 || (s.bonePileTimer || 0) > 0) && !s.gone)
      .sort((a, b) => {
        const spdA = a.spd + (a.hero ? 6 : 0) - (a.chill && a.chill > 0 ? 8 : 0);
        const spdB = b.spd + (b.hero ? 6 : 0) - (b.chill && b.chill > 0 ? 8 : 0);
        if (spdB !== spdA) return spdB - spdA;
        if (a.team !== b.team) return a.team === 'p' ? -1 : 1;
        return a.id - b.id;
      })
      .map((s) => s.id);
  }

  private getActiveBattleUnit(): Squad | null {
    const B = this.BF;
    if (!B || B.activeUnitId === null) return null;
    return B.sq.find((s) => s.id === B.activeUnitId && s.mem > 0 && !s.gone) || null;
  }

  private startNewTurnRound() {
    const B = this.BF;
    if (!B) return;
    B.turnRound += 1;

    // Tick turn-based cooldowns & round durations
    for (let i = 0; i < 3; i++) {
      if (B.skillTurnCds[i] > 0) B.skillTurnCds[i] = Math.max(0, B.skillTurnCds[i] - 1);
      B.skillCds[i] = B.skillTurnCds[i];
    }
    if (B.tacticalTurnCd > 0) {
      B.tacticalTurnCd = Math.max(0, B.tacticalTurnCd - 1);
      B.tacticalCd = B.tacticalTurnCd;
    }
    if (B.warCryTurnCd > 0) {
      B.warCryTurnCd = Math.max(0, B.warCryTurnCd - 1);
      B.warCryCd = B.warCryTurnCd;
    }
    if (B.switchTurnCd > 0) {
      B.switchTurnCd = Math.max(0, B.switchTurnCd - 1);
    }
    if (B.warCryTimer > 0) B.warCryTimer = Math.max(0, B.warCryTimer - 1);
    if (B.hornTimer > 0) B.hornTimer = Math.max(0, B.hornTimer - 1);
    if (B.hasteTimer && B.hasteTimer > 0) B.hasteTimer = Math.max(0, B.hasteTimer - 1);
    for (const obj of B.objects) {
      if (obj.cd > 0) obj.cd = Math.max(0, obj.cd - 1);
    }

    // Tick Bone Piles, Burns, Bleeds, Chills, Buffs once per round
    for (const sq of B.sq) {
      if (sq.bonePileTimer && sq.bonePileTimer > 0) {
        sq.bonePileTimer = Math.max(0, sq.bonePileTimer - 1);
        if (sq.bonePileTimer <= 0) {
          sq.cauterized = true;
          sq.mem = Math.max(1, Math.ceil(sq.memMax * 0.5));
          sq.hp = sq.hpEach * sq.mem * 0.65;
          sq.dead = 0;
          sq.shield = sq.maxShield;
          this.addPop(sq.x, sq.y - 14, 'BONES REASSEMBLED!', '#9ee0ff');
        }
      }
      if (sq.mem <= 0 || sq.gone) continue;
      if (sq.team === 'p') sq.guarding = false;
      if (sq.burn && sq.burn > 0) {
        sq.burn = Math.max(0, sq.burn - 1);
        const burnDmg = Math.max(3, Math.round(sq.hpEach * 0.08));
        sq.hp -= burnDmg;
        sq.mem = sq.hero ? (sq.hp > 0 ? 1 : 0) : Math.max(0, Math.ceil(sq.hp / sq.hpEach));
        this.addPop(sq.x, sq.y - 10, `-${burnDmg} BURN`, '#ff7847');
      }
      if (sq.bleed && sq.bleed > 0) {
        sq.bleed = Math.max(0, sq.bleed - 1);
        const bleedDmg = Math.max(2, Math.round(sq.hpEach * 0.06));
        sq.hp -= bleedDmg;
        sq.mem = sq.hero ? (sq.hp > 0 ? 1 : 0) : Math.max(0, Math.ceil(sq.hp / sq.hpEach));
        this.addPop(sq.x, sq.y - 10, `-${bleedDmg} BLEED`, '#7cf2a8');
      }
      if (sq.chill && sq.chill > 0) sq.chill = Math.max(0, sq.chill - 1);
      if (sq.bulwarkTimer && sq.bulwarkTimer > 0) sq.bulwarkTimer = Math.max(0, sq.bulwarkTimer - 1);
      if (sq.frenzyBuffTimer && sq.frenzyBuffTimer > 0) sq.frenzyBuffTimer = Math.max(0, sq.frenzyBuffTimer - 1);
      if (sq.aegisTimer && sq.aegisTimer > 0) sq.aegisTimer = Math.max(0, sq.aegisTimer - 1);
    }

    // Bastion turrets & held POIs act once per round
    const live = B.sq.filter((s) => s.mem > 0 && !s.gone);
    const foesLive = live.filter((s) => s.team === 'e');
    if (B.isBastionDefense && foesLive.length > 0) {
      const northLv = this.bastionPlots.tower_north || 0;
      const southLv = this.bastionPlots.tower_south || 0;
      const brazierLv = this.bastionPlots.brazier_ward || 0;
      if (northLv > 0) {
        const tg = foesLive[0];
        const dmg = northLv >= 3 ? 24 : northLv === 2 ? 15 : 8;
        B.projs.push({ x: 38, y: 52, tx: tg.x, ty: tg.y, color: '#ffe48a', size: 3, life: 12, maxLife: 12 });
        tg.hp -= dmg;
        tg.mem = Math.max(0, Math.ceil(tg.hp / tg.hpEach));
        this.addPop(tg.x, tg.y - 10, `TOWER -${dmg}`, '#ffe48a');
      }
      if (southLv > 0) {
        const tg = foesLive[foesLive.length - 1];
        const dmg = southLv >= 3 ? 28 : southLv === 2 ? 18 : 10;
        B.projs.push({ x: 38, y: 156, tx: tg.x, ty: tg.y, color: '#ffaa50', size: 4, life: 12, maxLife: 12 });
        tg.hp -= dmg;
        tg.mem = Math.max(0, Math.ceil(tg.hp / tg.hpEach));
        this.addPop(tg.x, tg.y - 10, `BALLISTA -${dmg}`, '#ffaa50');
      }
      if (brazierLv >= 2) {
        const healAmt = brazierLv >= 3 ? 8 : 4;
        live.forEach((ally) => {
          if (ally.team === 'p') ally.hp = Math.min(ally.hpEach * ally.memMax, ally.hp + healAmt);
        });
      }
    }

    for (const poi of B.pois) {
      if (poi.consumed || poi.owner !== 'player') continue;
      if (poi.kind === 'ballista' && foesLive.length > 0) {
        const tg = foesLive[0];
        const boltDm = Math.round(12 + this.P.lv * 3.5);
        B.projs.push({ x: poi.bx, y: poi.by, tx: tg.x, ty: tg.y, color: '#ffe078', size: 4, life: 12, maxLife: 12 });
        sfx.arrow();
        tg.hp -= boltDm;
        tg.mem = Math.max(0, Math.ceil(tg.hp / tg.hpEach));
        tg.fl = 6;
        this.addPop(tg.x, tg.y - 11, `BOLT -${boltDm}`, '#ffe078');
      } else if (poi.kind === 'shrine') {
        live.forEach((ally) => {
          if (ally.team === 'p') {
            const maxHp = ally.hpEach * ally.memMax;
            if (ally.hp < maxHp) {
              const heal = Math.min(maxHp - ally.hp, Math.max(4, Math.round(maxHp * 0.1)));
              ally.hp += heal;
              if (ally.hero && !B.isSparring) this.P.hp = Math.min(this.P.max, Math.round(ally.hp));
              this.addPop(ally.x, ally.y - 10, `+${heal}`, '#56e8ff');
            }
          }
        });
      }
    }

    B.turnQueue = this.buildTurnQueue();
    if (B.isSparring && B.turnRound >= 6) {
      this.BF = null;
      this.win();
      return;
    }
    this.bend();
  }

  private beginNextTurn() {
    const B = this.BF;
    if (!B || this.mode !== 'battle') return;

    this.bend();
    if (!this.BF || this.mode !== 'battle') return;

    // Pop until we find a live unit or finish the round
    let nextSq: Squad | undefined;
    while (B.turnQueue.length > 0 && !nextSq) {
      const uid = B.turnQueue.shift()!;
      const cand = B.sq.find((s) => s.id === uid && s.mem > 0 && !s.gone);
      if (cand) nextSq = cand;
    }

    if (!nextSq) {
      this.startNewTurnRound();
      if (!this.BF || this.mode !== 'battle') return;
      while (B.turnQueue.length > 0 && !nextSq) {
        const uid = B.turnQueue.shift()!;
        const cand = B.sq.find((s) => s.id === uid && s.mem > 0 && !s.gone);
        if (cand) nextSq = cand;
      }
      if (!nextSq) return;
    }

    B.activeUnitId = nextSq.id;
    nextSq.turnMoved = false;
    B.playerSubMode = 'command';
    B.pendingSkillSlot = null;

    // Handle Staggered (Broken) unit recovery
    if (nextSq.staggerTurns && nextSq.staggerTurns > 0) {
      nextSq.staggerTurns -= 1;
      if (nextSq.staggerTurns <= 0) {
        nextSq.shield = nextSq.maxShield;
        nextSq.staggerTimer = 0;
        this.assignEnemyIntent(nextSq);
        this.addPop(nextSq.x, nextSq.y - 14, 'SHIELD RESTORED', '#d8d0c5');
      } else {
        nextSq.intent = 'STAGGERED';
        this.addPop(nextSq.x, nextSq.y - 14, 'STAGGERED!', '#ffe680');
      }
      B.moveTiles = [];
      B.attackTiles = [];
      B.selectedTile = { col: nextSq.gridCol, row: nextSq.gridRow };
      B.turnPhase = 'animating';
      B.phaseTimer = Math.max(0.2, 0.45 / B.speed);
      this.refreshTelegraphTiles();
      this.emit();
      return;
    }

    if (nextSq.team === 'p') {
      B.sel = nextSq;
      nextSq.guarding = false;
      B.turnPhase = 'player_select';
      B.selectedTile = { col: nextSq.gridCol, row: nextSq.gridRow };
      B.moveTiles = this.computeMoveTiles(nextSq);
      B.attackTiles = this.computeAttackTiles(nextSq);
      B.phaseTimer = B.autoBattle ? Math.max(0.14, 0.34 / B.speed) : 0;
      this.say(
        B.autoBattle
          ? `Auto-Turn: ${nextSq.n}`
          : `${nextSq.n}'s Turn — Click a blue tile to Move, an enemy to Attack, or pick a Command.`
      );
    } else {
      B.turnPhase = 'enemy_turn';
      B.moveTiles = [];
      B.attackTiles = [];
      B.selectedTile = { col: nextSq.gridCol, row: nextSq.gridRow };
      B.phaseTimer = Math.max(0.22, 0.52 / B.speed);
    }
    this.refreshTelegraphTiles();
    this.emit();
  }

  private captureNearbyBattlePoi(unit: Squad) {
    const B = this.BF;
    if (!B || unit.team !== 'p') return;
    const ux = gridColToBx(unit.gridCol);
    const uy = gridRowToBy(unit.gridRow);
    for (const poi of B.pois) {
      if (poi.consumed || poi.owner === 'player') continue;
      if (Math.hypot(ux - poi.bx, uy - poi.by) <= poi.radius + 14) {
        poi.progress = 100;
        poi.owner = 'player';
        sfx.chest();
        this.addPop(poi.bx, poi.by - 12, `${poi.name} CAPTURED!`, '#f2c14e');
        this.pushToast(`Captured ${poi.name}`, poi.buffText, 'banner', 'good');
      }
    }
  }

  private executePlayerMove(unit: Squad, col: number, row: number) {
    const B = this.BF;
    if (!B) return;
    this.setSquadGrid(unit, col, row);
    unit.turnMoved = true;
    B.moveMarker = { x: gridColToBx(col), y: gridRowToBy(row) };
    B.selectedTile = { col, row };
    this.captureNearbyBattlePoi(unit);
    B.moveTiles = [];
    B.attackTiles = this.computeAttackTiles(unit);
    B.playerSubMode = 'command';
    sfx.click();
    this.say(`${unit.n} moved to (${col + 1}, ${row + 1}). Choose Attack, Skill, or Guard.`, true);
    this.emit();
  }

  private executeBasicAttack(attacker: Squad, target: Squad, empowered = false) {
    const B = this.BF;
    if (!B) return;
    attacker.facing = target.x >= attacker.x ? Math.PI / 2 : -Math.PI / 2;
    let dm = attacker.atk * attacker.mem * (0.94 + Math.random() * 0.14);
    if (empowered && B.rallyPips > 0) {
      B.rallyPips -= 1;
      dm *= 1.45;
      this.addPop(attacker.x, attacker.y - 16, 'RALLY STRIKE!', '#ffe680');
    }
    const atkEl = attacker.hero ? this.P.element : attacker.element;
    this.bapply(attacker, target, dm, empowered, atkEl);
    if (attacker.team === 'p') {
      B.rallyPips = Math.min(4, B.rallyPips + 1);
      this.addUltCharge(12);
    }
    B.moveTiles = [];
    B.attackTiles = [];
    B.playerSubMode = 'command';
    B.pendingSkillSlot = null;
    B.turnPhase = 'animating';
    B.phaseTimer = Math.max(0.18, 0.42 / B.speed);
    this.bend();
    this.emit();
  }

  private executeEnemyTurn(enemy: Squad) {
    const B = this.BF;
    if (!B || enemy.mem <= 0 || enemy.gone) {
      this.beginNextTurn();
      return;
    }

    // 1. Detonate queued telegraph on enemy's turn
    if (enemy.telegraphing && enemy.telegraphTarget) {
      const tel = enemy.telegraphTarget;
      enemy.telegraphing = false;
      enemy.telegraphTarget = undefined;
      const center = tel.cells[0] || { col: enemy.gridCol, row: enemy.gridRow };
      const cx = gridColToBx(center.col);
      const cy = gridRowToBy(center.row);
      B.fx.push({ kind: tel.el === 'light' ? 'lightning' : 'chaos', sx: enemy.x, sy: enemy.y, tx: cx, ty: cy, life: 30, maxLife: 30 });
      this.shake = 10;
      this.camPulse = Math.max(this.camPulse, 0.65);
      this.edgeFlash = { color: '#ff3434', alpha: 0.34 };
      this.addPop(cx, cy - 16, tel.label.toUpperCase(), '#ff4c4c');

      B.sq.forEach((ally) => {
        if (ally.team === 'p' && ally.mem > 0 && !ally.gone) {
          const hit = tel.cells.some((c) => c.col === ally.gridCol && c.row === ally.gridRow);
          if (hit) {
            this.bapply(enemy, ally, tel.dmg, true, tel.el);
          }
        }
      });

      this.assignEnemyIntent(enemy);
      this.refreshTelegraphTiles();
      B.turnPhase = 'animating';
      B.phaseTimer = Math.max(0.24, 0.5 / B.speed);
      this.bend();
      this.emit();
      return;
    }

    // 2. Summon Skeletons if Lich Boss intent was Raise Bones
    if (enemy.intent === 'Raise Bones') {
      const taken = new Set(B.sq.filter((s) => s.mem > 0 && !s.gone).map((s) => `${s.gridCol},${s.gridRow}`));
      const pos = this.findFreeGridCell(Math.max(4, enemy.gridCol - 1), enemy.gridRow, 4, BATTLE_GRID_COLS - 1, taken);
      const boneSq = this.mkEnemySquad('skel_warrior', Math.max(1, (enemy.lv || 11) - 1), 2, 0);
      this.setSquadGrid(boneSq, pos.col, pos.row);
      boneSq.x = gridColToBx(pos.col);
      boneSq.y = gridRowToBy(pos.row);
      this.assignEnemyIntent(boneSq);
      B.sq.push(boneSq);
      this.addPop(boneSq.x, boneSq.y - 14, 'SKELETONS RAISED!', '#5eead4');
      this.assignEnemyIntent(enemy);
      this.refreshTelegraphTiles();
      B.turnPhase = 'animating';
      B.phaseTimer = Math.max(0.22, 0.45 / B.speed);
      this.emit();
      return;
    }

    // 3. Mend Ally if priest/healer
    if (enemy.intent === 'Mend Ally') {
      const hurt = B.sq
        .filter((e) => e.team === 'e' && e.mem > 0 && e.hp < e.hpEach * e.memMax)
        .sort((a, b) => a.hp / (a.hpEach * a.memMax) - b.hp / (b.hpEach * b.memMax));
      if (hurt.length > 0) {
        const patient = hurt[0];
        const healAmt = Math.max(6, Math.round(enemy.atk * 1.4));
        patient.hp = Math.min(patient.hpEach * patient.memMax, patient.hp + healAmt);
        patient.mem = Math.max(1, Math.ceil(patient.hp / patient.hpEach));
        this.addPop(patient.x, patient.y - 12, `+${healAmt}`, '#5eead4');
        sfx.heal();
        this.assignEnemyIntent(enemy);
        B.turnPhase = 'animating';
        B.phaseTimer = Math.max(0.2, 0.42 / B.speed);
        this.emit();
        return;
      }
    }

    // 4. Move toward nearest player unit and attack if in range
    const pLive = B.sq.filter((p) => p.team === 'p' && p.mem > 0 && !p.gone);
    if (!pLive.length) {
      this.bend();
      return;
    }
    const target = pLive.reduce((a, b) =>
      this.gridManh(enemy.gridCol, enemy.gridRow, b.gridCol, b.gridRow) <
      this.gridManh(enemy.gridCol, enemy.gridRow, a.gridCol, a.gridRow)
        ? b
        : a
    );
    const atkRg = this.getSquadAttackRange(enemy);
    if (this.gridCheb(enemy, target) > atkRg) {
      const moveRg = this.getSquadMoveRange(enemy);
      let bestCol = enemy.gridCol;
      let bestRow = enemy.gridRow;
      let bestDist = this.gridManh(enemy.gridCol, enemy.gridRow, target.gridCol, target.gridRow);
      for (let c = 0; c < BATTLE_GRID_COLS; c++) {
        for (let r = 0; r < BATTLE_GRID_ROWS; r++) {
          const steps = this.gridManh(enemy.gridCol, enemy.gridRow, c, r);
          if (steps <= 0 || steps > moveRg) continue;
          if (this.isGridTileOccupied(c, r, enemy.id)) continue;
          const dToTarget = this.gridManh(c, r, target.gridCol, target.gridRow);
          if (dToTarget < bestDist) {
            bestDist = dToTarget;
            bestCol = c;
            bestRow = r;
          }
        }
      }
      this.setSquadGrid(enemy, bestCol, bestRow);
    }

    if (this.gridCheb(enemy, target) <= atkRg) {
      const dm = enemy.atk * enemy.mem * (0.9 + Math.random() * 0.2);
      this.bapply(enemy, target, dm, false, enemy.element);
    }

    this.assignEnemyIntent(enemy);
    this.refreshTelegraphTiles();
    B.turnPhase = 'animating';
    B.phaseTimer = Math.max(0.22, 0.45 / B.speed);
    this.bend();
    this.emit();
  }

  private runTurnAutoBattle(unit: Squad) {
    const B = this.BF;
    if (!B || unit.team !== 'p') return;
    const enemies = B.sq.filter((e) => e.team === 'e' && (e.mem > 0 || (e.bonePileTimer || 0) > 0));
    if (!enemies.length) {
      this.bend();
      return;
    }

    if (unit.hero && unit.hp / Math.max(1, unit.hpEach) < 0.36 && this.P.pot > 0) {
      this.battleAction('pot');
    }

    // Prioritize enemy matching weakness or nearest
    const sorted = [...enemies].sort((a, b) => {
      const dA = this.gridManh(unit.gridCol, unit.gridRow, a.gridCol, a.gridRow);
      const dB = this.gridManh(unit.gridCol, unit.gridRow, b.gridCol, b.gridRow);
      return dA - dB;
    });
    const bestTarget = sorted[0];

    // If standing on a red telegraph tile and haven't moved, step off!
    const inDanger = B.telegraphTiles.some((t) => t.col === unit.gridCol && t.row === unit.gridRow);
    if (inDanger && !unit.turnMoved) {
      const safeMoves = this.computeMoveTiles(unit).filter(
        (m) => !B.telegraphTiles.some((t) => t.col === m.col && t.row === m.row)
      );
      if (safeMoves.length > 0) {
        const bestSafe = safeMoves.sort(
          (a, b) => this.gridManh(a.col, a.row, bestTarget.gridCol, bestTarget.gridRow) - this.gridManh(b.col, b.row, bestTarget.gridCol, bestTarget.gridRow)
        )[0];
        this.executePlayerMove(unit, bestSafe.col, bestSafe.row);
      }
    }

    // Hero casts ready elemental skill matching enemy weakness unless Hold Skill is ON
    if (unit.hero && !B.holdSkill) {
      const matchingSlot = ([0, 1, 2] as const).find((idx) => {
        const sid = this.P.equippedSkills[idx];
        const sk = sid ? ELEMENTAL_SKILL_MAP[sid] : undefined;
        return sk && B.skillTurnCds[idx] <= 0 && bestTarget.weaknesses.includes(sk.element);
      });
      const fallbackSlot = ([0, 1, 2] as const).find((idx) => {
        const sid = this.P.equippedSkills[idx];
        return sid && ELEMENTAL_SKILL_MAP[sid] && B.skillTurnCds[idx] <= 0;
      });
      const slot = matchingSlot ?? fallbackSlot;
      if (slot !== undefined) {
        this.castBattleSkillSlot(slot, bestTarget.gridCol, bestTarget.gridRow);
        return;
      }
    }

    // Otherwise step into attack range if needed & strike!
    const rg = this.getSquadAttackRange(unit);
    if (this.gridCheb(unit, bestTarget) > rg && !unit.turnMoved) {
      const moves = this.computeMoveTiles(unit);
      if (moves.length > 0) {
        const bestMove = moves.sort(
          (a, b) => this.gridManh(a.col, a.row, bestTarget.gridCol, bestTarget.gridRow) - this.gridManh(b.col, b.row, bestTarget.gridCol, bestTarget.gridRow)
        )[0];
        this.executePlayerMove(unit, bestMove.col, bestMove.row);
      }
    }

    if (this.gridCheb(unit, bestTarget) <= rg) {
      this.executeBasicAttack(unit, bestTarget, B.rallyPips >= 2);
    } else {
      this.battleAction('guard');
    }
  }

  fight(
    k: string,
    opts?: {
      lv?: number;
      count?: number;
      nerf?: number;
      pool?: string[];
      biome?: LevelMapDef['biome'];
      dungeonWaveInfo?: DungeonWaveBanner;
      towerFloor?: number;
      isSparring?: boolean;
      isBastionDefense?: boolean;
    }
  ) {
    this.heldDir = null;
    this.SHOP = null;
    this.activeDialog = null;
    this.baseModalOpen = false;
    this.towerModalOpen = false;
    this.siteModalIdx = null;
    const f = FOES[k] || FOES.slime;
    const lv = opts?.lv ?? (f.boss ? f.lv || 8 : Math.max(1, this.P.lv));
    const nerf = opts?.nerf ?? 0;
    const pool = opts?.pool && opts.pool.length ? opts.pool : ['slime', 'split_slime'];
    const count = opts?.count ?? 2;
    const biome = opts?.biome ?? LEVEL_MAPS[this.activeMapId]?.biome ?? 'village';

    const es: Squad[] = opts?.isSparring
      ? [
          this.mkSquad({
            team: 'e',
            k: 'mud',
            n: 'Bastion Target Dummy',
            lv,
            mem: 2,
            hpEach: Math.max(120, 45 + this.P.lv * 18),
            atk: 3,
            defStat: 1,
            rng: 16,
            spd: 12,
            cd: 2.0,
            xpE: 0,
            element: 'earth',
            shield: 3,
            maxShield: 3,
            weaknesses: ['fire', 'earth'],
            tag: '5-Round Drill',
          }),
        ]
      : f.boss
      ? [
          this.mkEnemySquad(k, lv, 1, nerf),
          this.mkEnemySquad(pool[0], Math.max(1, lv - 1), k === 'vex' && this.FL.aqPlan === 'fleet' ? 1 : 2, nerf),
        ]
      : [this.mkEnemySquad(k, lv, Math.min(count, 3), nerf)].concat(
          count > 3 ? [this.mkEnemySquad(pool[rnd(pool.length)], Math.max(1, lv - 1), count - 3, nerf)] : []
        );

    const waves: BattleState['waves'] =
      !opts?.isSparring && (f.boss || count >= 3)
        ? [
            {
              triggerAt: 99,
              spawned: false,
              entries: [
                {
                  k: pool[Math.min(1, pool.length - 1)] || pool[0] || k,
                  count: f.boss ? 2 : 1,
                  lv: Math.max(1, lv - 1),
                },
              ],
            },
          ]
        : undefined;

    if (!opts?.isSparring) {
      this.unlockFoe(k);
      es.forEach((sq) => this.unlockFoe(sq.k));
    }

    let heroHpMult = 1;
    let heroAtkMult = 1;
    if (this.base.unlocked && this.base.blessingActive && !opts?.isSparring) {
      if (this.base.tavern >= 3) {
        heroHpMult = 1.22;
        heroAtkMult = 1.22;
      } else if (this.base.tavern >= 2) {
        heroAtkMult = 1.15;
      }
      this.base.blessingActive = false;
    }

    const barracksHpMult = !this.base.unlocked ? 1 : this.base.barracks >= 3 ? 1.22 : this.base.barracks === 2 ? 1.12 : 1;
    const barracksAtkMult = !this.base.unlocked ? 1 : this.base.barracks >= 3 ? 1.2 : this.base.barracks === 2 ? 1.1 : 1;

    const heroMax = Math.round(this.P.max * heroHpMult);
    const heroHp = opts?.isSparring ? heroMax : Math.min(heroMax, Math.round(this.P.hp * heroHpMult));

    const ps: Squad[] = [
      this.mkSquad({
        team: 'p',
        hero: 1,
        k: this.P.k,
        n: this.P.cls || 'Hero',
        hpEach: heroMax,
        atk: Math.round(this.P.atk * heroAtkMult),
        defStat: this.totalDef(),
        rng: CGR[this.P.k] || 22,
        spd: 52 + this.totalSpd() * 0.85,
        cd: 1.25,
        element: this.P.element,
      }),
    ];
    ps[0].hp = Math.max(1, heroHp);
    ps[0].mem = 1;

    // Solo Commander + Recruited Troops strictly (no AI hero companions)
    TS_.forEach(([c, nm2, he, at, rg, sp, cd, defVal]) => {
      const m = Math.min(10, this.P.tr[c] || 0);
      if (m) {
        const star = this.P.troopStars?.[c] || 0;
        const starHpMult = 1 + (star * TROOP_STAR_HP_PCT) / 100;
        const starAtkMult = 1 + (star * TROOP_STAR_ATK_PCT) / 100;
        ps.push(
          this.mkSquad({
            team: 'p',
            k: c,
            n: star > 0 ? `${nm2} ${star}★` : nm2,
            mem: m,
            hpEach: Math.round((he + (this.P.lv >> 2)) * barracksHpMult * starHpMult),
            atk: Math.round((at + (this.P.lv >> 3)) * barracksAtkMult * starAtkMult),
            defStat: defVal || 0,
            rng: rg,
            spd: Math.round(sp * 0.85),
            cd: Number((cd * 1.28).toFixed(2)),
            element: TROOP_ELEMENT[c],
          })
        );
      }
    });

    const takenCells = new Set<string>();
    const frontQueue: Squad[] = [];
    const backQueue: Squad[] = [];
    ps.forEach((u) => {
      if (u.hero) {
        const isFrontHero = !this.baseClassOfPlayer() || this.baseClassOfPlayer() === 'sword' || this.P.k === 'stalker';
        (isFrontHero ? frontQueue : backQueue).push(u);
      } else {
        const row = this.P.troopRows[u.k as TroopKey] || RECRUIT_MAP[u.k as TroopKey]?.defaultRow || 'front';
        (row === 'front' ? frontQueue : backQueue).push(u);
      }
    });

    const rowOrder = [2, 1, 3, 0, 4];
    frontQueue.forEach((u, i) => {
      const prefRow = rowOrder[i % rowOrder.length];
      const cell = this.findFreeGridCell(1, prefRow, 0, 2, takenCells);
      takenCells.add(`${cell.col},${cell.row}`);
      this.setSquadGrid(u, cell.col, cell.row);
      u.x = gridColToBx(cell.col);
      u.y = gridRowToBy(cell.row);
    });
    backQueue.forEach((u, i) => {
      const prefRow = rowOrder[i % rowOrder.length];
      const cell = this.findFreeGridCell(0, prefRow, 0, 2, takenCells);
      takenCells.add(`${cell.col},${cell.row}`);
      this.setSquadGrid(u, cell.col, cell.row);
      u.x = gridColToBx(cell.col);
      u.y = gridRowToBy(cell.row);
    });

    es.forEach((u, i) => {
      const prefCol = i === 0 && es.length > 1 ? 5 : 5 + (i % 2);
      const prefRow = rowOrder[i % rowOrder.length];
      const cell = this.findFreeGridCell(prefCol, prefRow, 4, BATTLE_GRID_COLS - 1, takenCells);
      takenCells.add(`${cell.col},${cell.row}`);
      this.setSquadGrid(u, cell.col, cell.row);
      u.x = gridColToBx(cell.col);
      u.y = gridRowToBy(cell.row);
    });

    const isMajorBattle = !!(f.boss || opts?.dungeonWaveInfo || opts?.towerFloor || count >= 3) && !opts?.isSparring;
    const battleObjs: BattleObjectRuntime[] = [];
    if (!opts?.isSparring) {
      battleObjs.push({
        id: 'obj_barrel_1',
        kind: 'barrel',
        name: 'Alchemical Oil Barrel',
        bx: gridColToBx(4),
        by: gridRowToBy(2),
        hp: 15,
        maxHp: 15,
        used: false,
        cd: 0,
      });
      if (biome === 'harbor' || biome === 'keep' || isMajorBattle) {
        battleObjs.push({
          id: 'obj_cannon_1',
          kind: 'cannon',
          name: biome === 'harbor' ? 'Harbor Broadside Cannon' : 'Siege Mortar',
          bx: gridColToBx(2),
          by: gridRowToBy(4),
          hp: 40,
          maxHp: 40,
          used: false,
          cd: 0,
        });
      }
    }

    this.BF = {
      biome,
      sq: [...ps, ...es],
      sel: ps[0],
      paused: false,
      autoBattle: this.prefAutoBattle,
      holdSkill: this.prefHoldSkill,
      speed: this.prefSpeed,
      skcd: 0,
      skillCds: [0, 0, 0],
      tacticalCd: 0,
      battleElapsed: 0,
      waves,
      warCryCd: 0,
      warCryTimer: 0,
      hornTimer: 0,
      hasteTimer: 0,
      dungeonWaveInfo: opts?.dungeonWaveInfo,
      towerFloor: opts?.towerFloor,
      isSparring: opts?.isSparring,
      sparringTimer: opts?.isSparring ? 0 : undefined,
      isBastionDefense: opts?.isBastionDefense,
      main: es[0],
      tk: 0,
      pois: opts?.isSparring ? [] : this.buildBattlePois(biome, isMajorBattle),
      telegraphs: [],
      objects: battleObjs,
      synergies: [],
      pops: [],
      projs: [],
      fx: [],
      moveMarker: null,
      turnRound: 1,
      turnQueue: [],
      activeUnitId: null,
      turnPhase: 'player_select',
      phaseTimer: 0,
      playerSubMode: 'command',
      pendingSkillSlot: null,
      rallyPips: 1,
      skillTurnCds: [0, 0, 0],
      tacticalTurnCd: 0,
      warCryTurnCd: 0,
      switchTurnCd: 0,
      skillConnectReady: false,
      selectedTile: null,
      moveTiles: [],
      attackTiles: [],
      telegraphTiles: [],
    };
    es.forEach((enemy) => this.assignEnemyIntent(enemy));
    this.BF.turnQueue = this.buildTurnQueue();

    this.foe = {
      k,
      n: opts?.isSparring ? 'Barracks Sparring Dummy' : f.n,
      hp: es[0].hp,
      max: es[0].hp,
      atk: f.atk,
      xp: opts?.isSparring ? 0 : f.xp,
      lv,
      boss: f.boss,
      tag: opts?.isSparring ? 'Zero Casualties · 5 Rounds' : f.tag,
      sp: f.sp,
    };
    this.queuedBattleOpts = { k, lv, count, nerf, pool, biome };
    this.battleLoadTimer = 0;
    this.mode = 'battle_load';
    sfx.hit();
    this.emit();
  }

  skipBattleLoad() {
    if (this.mode !== 'battle_load' || !this.BF) return;
    this.mode = 'battle';
    this.BF.paused = false;
    if (this.BF.main.boss && !this.seenTutorials.includes('telegraph')) {
      this.openTutorial('telegraph');
    }
    this.beginNextTurn();
  }

  private addPop(x: number, y: number, text: string, color: string) {
    if (!this.BF) return;
    this.BF.pops.push({ x, y, text, color, life: 36, maxLife: 36 });
  }

  private isSquadNearPoi(sq: Squad, kind: BattlePoiKind): boolean {
    if (!this.BF) return false;
    return this.BF.pois.some(
      (p) => p.kind === kind && p.owner === 'player' && Math.hypot(sq.x - p.bx, sq.y - p.by) < p.radius + 36
    );
  }

  private bapply(
    s: Squad,
    t: Squad,
    rawDm: number,
    isSkill = false,
    forcedEl?: ElementKey,
    skDef?: (typeof ELEMENTAL_SKILLS)[number]
  ) {
    const B = this.BF;
    if (!B) return;

    if (t.bonePileTimer && t.bonePileTimer > 0) {
      const checkEl = forcedEl ?? (s.hero ? this.P.element : s.element ?? FOES[s.k]?.element);
      if (skDef?.purifiesBones || checkEl === 'fire' || checkEl === 'light') {
        t.bonePileTimer = 0;
        t.hp = 0;
        t.mem = 0;
        t.dead = 1;
        t.cauterized = true;
        B.fx.push({ kind: 'lightning', sx: s.x, sy: s.y, tx: t.x, ty: t.y, life: 24, maxLife: 24 });
        this.addPop(t.x, t.y - 14, 'SOLAR PURGE!', '#ffe680');
        if (!B.synergies.includes('Solar Purification')) B.synergies = [...B.synergies.slice(-2), 'Solar Purification'];
      }
      return;
    }

    let dm = rawDm;
    const atkEl: ElementKey | undefined = forcedEl ?? (s.hero ? this.P.element : s.element ?? FOES[s.k]?.element);
    const defEl: ElementKey | undefined = t.hero ? this.P.element : t.element ?? FOES[t.k]?.element;
    const elMult = atkEl === 'dark' ? 1.12 : getElementAdvantage(atkEl, defEl);
    dm *= elMult;

    const hitsWeakness = !!(s.team === 'p' && t.team === 'e' && atkEl && t.weaknesses.includes(atkEl));
    if (hitsWeakness) {
      dm *= 1.25;
    }

    if (s.team === 'p') {
      if (B.pois.some((p) => p.kind === 'altar' && p.owner === 'player')) dm *= 1.25;
      if (B.hornTimer > 0) dm *= 1.25;
      if (B.warCryTimer > 0) dm *= 1.22;
      if (s.k === 'halberd' && t.boss) dm *= 1.35;
      if (
        (s.k === 'cleric' || s.k === 'paladin') &&
        (t.sp === 'chaos' ||
          t.sp === 'reassemble' ||
          t.sp === 'summon_bones' ||
          t.k === 'void_slime' ||
          t.k.startsWith('skel_') ||
          t.k === 'archlich_morvath' ||
          FOES[t.k]?.faction === 'crusade')
      ) {
        dm *= 1.45;
      }
    }
    if (
      s.team === 'e' &&
      (s.k.startsWith('crusade') || s.k === 'bound_hound' || FOES[s.k]?.faction === 'demon') &&
      B.sq.some((o) => o.team === 'e' && o.mem > 0 && o.sp === 'empower')
    ) {
      dm *= 1.3;
    }
    if (s.sp === 'frenzy' && s.hp < s.hpEach * s.memMax * 0.5) {
      dm *= 1.25;
    }

    if (B.isBastionDefense) {
      const wallLv = this.bastionPlots.wall_east || 0;
      const brazierLv = this.bastionPlots.brazier_ward || 0;
      if (t.team === 'p' && wallLv > 0) {
        dm *= wallLv >= 3 ? 0.62 : wallLv === 2 ? 0.76 : 0.88;
      }
      if (s.team === 'e' && brazierLv > 0) {
        dm *= brazierLv >= 3 ? 0.72 : brazierLv === 2 ? 0.8 : 0.88;
      }
    }

    // Elemental Combos!
    if (s.team === 'p' && atkEl === 'light' && t.chill && t.chill > 0) {
      dm *= 1.45;
      B.fx.push({ kind: 'lightning', sx: s.x, sy: s.y, tx: t.x, ty: t.y, life: 24, maxLife: 24 });
      this.addPop(t.x, t.y - 18, 'GALVANIC OVERLOAD!', '#ffe680');
      if (!B.synergies.includes('Galvanic Overload')) B.synergies = [...B.synergies.slice(-2), 'Galvanic Overload'];
    } else if (s.team === 'p' && atkEl === 'wind' && (t.staggerTurns || 0) > 0) {
      dm *= 1.35;
      this.addPop(t.x, t.y - 18, 'SHRAPNEL TEMPEST!', '#72e3a4');
      if (!B.synergies.includes('Shrapnel Tempest')) B.synergies = [...B.synergies.slice(-2), 'Shrapnel Tempest'];
    } else if (s.team === 'p' && atkEl === 'fire' && (t.sp === 'split' || t.burn)) {
      dm *= 1.22;
      t.cauterized = true;
      if (!B.synergies.includes('Mire Detonation')) B.synergies = [...B.synergies.slice(-2), 'Mire Detonation'];
    }

    if (skDef?.stopsSlimeSplit || atkEl === 'fire') {
      t.cauterized = true;
    }

    if ((t.staggerTurns && t.staggerTurns > 0) || (t.staggerTimer && t.staggerTimer > 0)) {
      dm *= 1.45;
    }

    let tDef = t.hero ? this.totalDef() : t.defStat || 0;
    if (t.burn && t.burn > 0) tDef = Math.floor(tDef * 0.65);
    dm = isSkill ? Math.max(1, dm - Math.floor(tDef * 0.4)) : Math.max(1, dm - tDef);

    if (t.team === 'p' && t.guarding) dm *= 0.6;
    if (t.bulwarkTimer && t.bulwarkTimer > 0) dm *= 0.55;
    if (t.team === 'p' && this.isSquadNearPoi(t, 'ballista')) dm = Math.max(1, dm - 2);
    if (t.team === 'p' && this.hasAwakenedRelic()) {
      dm *= 0.82;
    }
    if (
      t.team === 'p' &&
      (s.sp === 'chaos' || FOES[s.k]?.faction === 'demon') &&
      B.sq.some((p) => p.team === 'p' && p.k === 'paladin' && p.mem > 0 && bd2(p, t) <= 92)
    ) {
      dm *= 0.8;
    }
    if (t.team === 'p' && this.P.ascension === 'vanguard') {
      const heroSq = B.sq[0];
      if (heroSq.mem > 0 && bd2(t, heroSq) <= 95) {
        dm *= heroSq.aegisTimer && heroSq.aegisTimer > 0 ? 0.8 : 0.9;
      }
    }

    let isCrit = false;
    if (s.team === 'p' && (s.hero || s.k === 'stalker')) {
      const bonusCrit = s.frenzyBuffTimer && s.frenzyBuffTimer > 0 ? 25 : 0;
      const critChance = (s.k === 'stalker' ? 14 : 8) + (s.hero ? this.totalCrit() : 0) + bonusCrit;
      if (rnd(100) < critChance) {
        dm *= 1.65;
        isCrit = true;
        this.hitStopTimer = Math.max(this.hitStopTimer, 0.042);
        this.camPulse = Math.max(this.camPulse, 0.45);
      }
    }

    if (t.sp === 'shield' && !isSkill && !isCrit && !(s.hero && this.P.ascension === 'sharpshooter')) {
      dm *= 0.75;
    }

    dm = Math.max(1, Math.round(dm));
    t.hp -= dm;
    t.mem = t.hero ? (t.hp > 0 ? 1 : 0) : Math.max(0, Math.ceil(t.hp / t.hpEach));
    t.fl = 7;
    s.ln = [t.x, t.y, 7];

    // Shield & Weakness Break System
    if (s.team === 'p' && t.team === 'e' && t.shield > 0 && t.mem > 0) {
      let shieldChip = hitsWeakness ? (isSkill ? 2 : 1) : isSkill && skDef?.shattersGuard ? 1 : 0;
      if (skDef?.shattersGuard) shieldChip += 1;
      if (shieldChip > 0) {
        t.shield = Math.max(0, t.shield - shieldChip);
        if (t.shield === 0) {
          const breakBonus = Math.max(6, Math.round(dm * 0.35));
          t.hp -= breakBonus;
          t.mem = Math.max(0, Math.ceil(t.hp / t.hpEach));
          t.staggerTurns = 1;
          t.staggerTimer = 2.0;
          t.telegraphing = false;
          t.telegraphTarget = undefined;
          t.intent = 'STAGGERED';
          t.bossCharge = 0;
          this.refreshTelegraphTiles();
          this.shake = 12;
          B.skillConnectReady = true;
          this.addUltCharge(25);
          this.addPop(t.x, t.y - 22, `WEAKNESS BREAK! -${breakBonus}`, '#ffe680');
          this.triggerCombatSpectacle(
            'WEAKNESS BREAK!',
            `${t.n} Staggered · SWITCH! / Skill Connect Ready (+20%)`,
            '#ffe680',
            0.075,
            1.0,
            0.4,
            'break'
          );
        }
      }
    }

    // 50% HP Boss Enrage + Shield Overload
    if (t.team === 'e' && t.boss && !t.enraged && t.mem > 0 && t.hp > 0 && t.hp <= t.hpEach * t.memMax * 0.5) {
      t.enraged = true;
      t.atk = Math.max(t.atk + 2, Math.round(t.atk * 1.25));
      t.maxShield = Math.max(t.maxShield + 1, 4);
      t.shield = t.maxShield;
      t.staggerTurns = 0;
      t.staggerTimer = 0;
      this.shake = 14;
      this.addPop(t.x, t.y - 24, 'BOSS ENRAGED! SHIELD OVERLOAD', '#ff3b3b');
      this.triggerCombatSpectacle(
        'BOSS SHIELD OVERLOAD!',
        `${t.n} Phase-2 Fury · Shields Rebuilt & +25% ATK!`,
        '#ff3b3b',
        0.085,
        1.1,
        0.46,
        'boss'
      );
      this.say(`${t.n} enters Phase-2 Fury! Shields overloaded (${t.shield}/${t.maxShield}) and +25% ATK!`, true);
    }

    if (s.hero && this.P.ascension === 'stalker' && t.mem > 0) {
      t.bleed = 2;
    }

    if (atkEl && t.mem > 0 && (isSkill || hitsWeakness || (s.hero && rnd(100) < 40))) {
      if (atkEl === 'fire') {
        t.burn = 2;
      } else if (atkEl === 'water') {
        t.chill = 2;
      } else if (atkEl === 'earth' && s.hero) {
        s.bulwarkTimer = Math.max(s.bulwarkTimer || 0, 2);
      } else if (atkEl === 'light' && (skDef?.interruptsTelegraph || hitsWeakness)) {
        if (t.telegraphing) {
          t.telegraphing = false;
          t.telegraphTarget = undefined;
          t.intent = 'Interrupted';
          this.refreshTelegraphTiles();
          B.fx.push({ kind: 'lightning', sx: s.x, sy: s.y, tx: t.x, ty: t.y, life: 22, maxLife: 22 });
          this.addPop(t.x, t.y - 16, 'LIGHTNING INTERRUPT!', '#ffe680');
        }
      }
    }

    if (s.rng > 40) {
      const col =
        atkEl
          ? ELEMENTS_META[atkEl].color
          : s.k === 'mage' || s.k === 'pyromancer'
          ? '#ff8a3a'
          : s.k === 'arcanist'
          ? '#52d6ff'
          : s.k === 'cleric'
          ? '#82ffca'
          : s.k === 'cat'
          ? '#b0a698'
          : '#f2e08a';
      B.projs.push({ x: s.x, y: s.y, tx: t.x, ty: t.y, color: col, size: s.k === 'cat' ? 4 : 2, life: 12, maxLife: 12 });
      if (s.rng >= 80) sfx.arrow();
      else sfx.hit();
    } else {
      sfx.hit();
    }

    const popColor = t.team === 'e' ? (isCrit ? '#fff280' : hitsWeakness || elMult > 1 ? '#72f0ff' : '#ffd060') : '#ff5a4a';
    this.addPop(
      t.x + rnd(8) - 4,
      t.y - 10,
      isCrit ? `CRIT -${dm}` : hitsWeakness ? `WEAK! -${dm}` : `-${dm}`,
      popColor
    );
    if (s.sp === 'tox' && t.hero && rnd(3) === 0) t.hp -= 2;
    if (t.hero && !B.isSparring) this.P.hp = Math.max(0, Math.min(this.P.max, Math.round(t.hp)));

    if (t.team === 'e' && t.sp === 'split' && !t.hasSplit && !t.cauterized && t.mem > 0 && t.hp <= t.hpEach * t.memMax * 0.52) {
      t.hasSplit = true;
      B.fx.push({ kind: 'split', sx: t.x, sy: t.y, tx: t.x, ty: t.y, life: 28, maxLife: 28 });
      this.addPop(t.x, t.y - 16, 'SLIME SPLIT!', '#66ff99');
      const spawnLv = Math.max(1, (t.lv || 4) - 1);
      const taken = new Set(B.sq.filter((q) => q.mem > 0 && !q.gone).map((q) => `${q.gridCol},${q.gridRow}`));
      for (let sp = 0; sp < 2; sp++) {
        const dropSq = this.mkEnemySquad('slime', spawnLv, 1, 0);
        const pos = this.findFreeGridCell(t.gridCol, t.gridRow + (sp === 0 ? -1 : 1), 3, BATTLE_GRID_COLS - 1, taken);
        taken.add(`${pos.col},${pos.row}`);
        this.setSquadGrid(dropSq, pos.col, pos.row);
        dropSq.x = gridColToBx(pos.col);
        dropSq.y = gridRowToBy(pos.row);
        this.assignEnemyIntent(dropSq);
        B.sq.push(dropSq);
      }
      this.say(`${t.n} ruptures into 2 Sea Slimes! (Hit with Fire to prevent splits)`, true);
    }

    if (s.k === 'cat' && s.team === 'p') {
      B.sq.forEach((o) => {
        if (o !== t && o.team === 'e' && o.mem > 0 && this.gridCheb(o, t) <= 1) {
          const splash = Math.round(dm * 0.5);
          o.hp -= splash;
          o.mem = Math.max(0, Math.ceil(o.hp / o.hpEach));
          o.fl = 4;
          this.addPop(o.x, o.y - 8, `-${splash}`, '#f2a03a');
        }
      });
    }
    if (t.mem <= 0 && !t.dead) {
      if (t.team === 'e' && t.sp === 'reassemble' && !t.cauterized && !skDef?.purifiesBones && atkEl !== 'fire' && atkEl !== 'light') {
        t.bonePileTimer = 2;
        t.telegraphing = false;
        t.telegraphTarget = undefined;
        t.intent = 'Reforming (2t)';
        this.refreshTelegraphTiles();
        this.addPop(t.x, t.y - 14, 'BONE PILE (2 TURNS)!', '#9ee0ff');
        this.say(`${t.n} collapsed into a Bone Pile — use Fire or Light to purify it!`, true);
      } else {
        t.dead = 1;
        t.telegraphing = false;
        t.telegraphTarget = undefined;
        this.refreshTelegraphTiles();
        this.say(`${t.n}${t.hero ? ' falls!' : ' is defeated!'}`, true);
      }
    }
  }

  private cas() {
    if (!this.BF || this.BF.isSparring) return;
    let t = '';
    this.BF.sq.forEach((s) => {
      if (s.team !== 'p' || s.hero) return;
      if (ALL_TROOP_KEYS.includes(s.k as TroopKey)) {
        const tk = s.k as TroopKey;
        const l = Math.floor((s.memMax - s.mem) * 0.5);
        if (l > 0) {
          this.P.tr[tk] = Math.max(0, (this.P.tr[tk] || 0) - l);
          t += ` ${l} ${RECRUIT_MAP[tk]?.name || tk}`;
        }
      }
    });
    if (t) this.say('Casualties:' + t, true);
  }

  private spawnBattleWave(wave: NonNullable<BattleState['waves']>[number]) {
    const B = this.BF;
    if (!B || wave.spawned) return;
    wave.spawned = true;
    const taken = new Set(B.sq.filter((q) => q.mem > 0 && !q.gone).map((q) => `${q.gridCol},${q.gridRow}`));
    wave.entries.forEach((entry, idx) => {
      const sq = this.mkEnemySquad(entry.k, entry.lv, entry.count, 0);
      const cell = this.findFreeGridCell(6, 1 + idx * 2, 4, BATTLE_GRID_COLS - 1, taken);
      taken.add(`${cell.col},${cell.row}`);
      this.setSquadGrid(sq, cell.col, cell.row);
      sq.x = gridColToBx(cell.col);
      sq.y = gridRowToBy(cell.row);
      this.assignEnemyIntent(sq);
      B.sq.push(sq);
    });
    this.addPop(268, 88, 'REINFORCEMENTS!', '#ff6a4a');
    this.pushToast('Enemy Wave 2!', 'Reinforcements enter from the east', 'ambush', 'warn');
    this.say('Wave 2 enemy reinforcements have arrived!', true);
  }

  private bend() {
    const B = this.BF;
    if (!B) return;
    const h = B.sq[0];
    if (h.mem <= 0) {
      this.BF = null;
      this.lose();
      return;
    }
    const es = B.sq.filter((s) => s.team === 'e');
    if (B.isSparring && B.turnRound >= 6) {
      this.BF = null;
      this.win();
      return;
    }
    if (!es.some((s) => s.mem > 0 || (s.bonePileTimer || 0) > 0)) {
      const nextWave = B.waves?.find((w) => !w.spawned);
      if (nextWave) {
        this.spawnBattleWave(nextWave);
        return;
      }
      const xp = es.reduce((a, s) => a + (s.xpE || 6) * s.memMax, 0);
      const m = es[0];
      this.cas();
      this.foe = {
        k: m.k,
        n: this.pendingBattle?.kind === 'map_enemy' ? this.pendingBattle.enemy.name : m.n,
        hp: 0,
        max: 1,
        atk: m.atk,
        xp: B.isSparring ? 0 : xp,
        lv: m.lv || 1,
        boss: m.boss,
        tag: m.tag,
      };
      this.BF = null;
      this.win();
      return;
    }
    if (h.gone) {
      this.cas();
      this.BF = null;
      const ret = this.pendingBattle?.returnMode ?? 'map';
      this.pendingBattle = null;
      this.foe = null;
      this.mode = ret;
      this.say('You withdraw from battle in good order.');
      this.emit();
    }
  }

  private bfstep(dt: number) {
    const B = this.BF;
    if (!B) return;
    B.tk++;
    B.battleElapsed += dt;

    // Smooth visual glide to assigned grid tile
    for (const s of B.sq) {
      const tx = gridColToBx(s.gridCol);
      const ty = gridRowToBy(s.gridRow);
      s.x += (tx - s.x) * Math.min(1, dt * 12);
      s.y += (ty - s.y) * Math.min(1, dt * 12);
      if (s.ln && s.ln[2] > 0) s.ln[2]--;
    }

    B.pops = B.pops.filter((p) => {
      p.y -= 0.25;
      p.life--;
      return p.life > 0;
    });
    B.projs = B.projs.filter((p) => {
      p.life--;
      return p.life > 0;
    });
    B.fx = B.fx.filter((f) => {
      f.life--;
      return f.life > 0;
    });

    if (B.turnPhase === 'animating') {
      B.phaseTimer -= dt;
      if (B.phaseTimer <= 0) {
        this.beginNextTurn();
      }
    } else if (B.turnPhase === 'enemy_turn') {
      B.phaseTimer -= dt;
      if (B.phaseTimer <= 0) {
        const enemy = this.getActiveBattleUnit();
        if (enemy && enemy.team === 'e') {
          this.executeEnemyTurn(enemy);
        } else {
          this.beginNextTurn();
        }
      }
    } else if (B.turnPhase === 'player_select' && B.autoBattle) {
      B.phaseTimer -= dt;
      if (B.phaseTimer <= 0) {
        const active = this.getActiveBattleUnit();
        if (active && active.team === 'p') {
          this.runTurnAutoBattle(active);
        } else {
          this.beginNextTurn();
        }
      }
    }

    if (B.tk % 12 === 0) this.emit();
    this.bend();
  }

  private playerSquads(): Squad[] {
    if (!this.BF) return [];
    return this.BF.sq.filter((s) => s.team === 'p' && s.mem > 0 && !s.gone);
  }

  selectBattleSquad(i: number) {
    const l = this.playerSquads();
    if (l[i] && this.BF) {
      this.BF.sel = l[i];
      sfx.click();
      this.emit();
    }
  }

  private getHeroSkillSpec(slotIdx = 0): { name: string; maxRg: number; cooldown: number; radius: number; element: ElementKey } {
    const sid = this.P.equippedSkills[slotIdx];
    const sk = sid ? ELEMENTAL_SKILL_MAP[sid] : undefined;
    if (sk) {
      return { name: sk.name, maxRg: sk.range, cooldown: sk.cooldown, radius: sk.radius, element: sk.element };
    }
    const ascDef = this.P.ascension ? ASCENSION_MAP[this.P.ascension] : null;
    const baseDef = this.baseClassOfPlayer() ? CL[this.baseClassOfPlayer()!] : CL.sword;
    return {
      name: ascDef ? ascDef.sk : baseDef.sk,
      maxRg: ascDef ? ascDef.skRange : baseDef.skRange,
      cooldown: ascDef ? ascDef.skCooldown : baseDef.skCooldown,
      radius: 40,
      element: this.P.element,
    };
  }

  updateBattleAimHover(_clientX: number, _clientY: number) {
    // Handled natively via 7x5 grid overlay tiles
  }

  triggerBattleObject(objId: string) {
    const B = this.BF;
    if (!B || this.mode !== 'battle') return;
    const obj = B.objects.find((o) => o.id === objId);
    if (!obj || obj.used || obj.cd > 0) return;
    const h = B.sq[0];
    sfx.skill();
    this.shake = 12;
    if (obj.kind === 'barrel') {
      obj.used = true;
      B.fx.push({ kind: 'fireball', sx: obj.bx, sy: obj.by, tx: obj.bx, ty: obj.by, life: 36, maxLife: 36 });
      this.addPop(obj.bx, obj.by - 16, 'OIL BARREL BLAST!', '#ff7847');
      this.triggerCombatSpectacle('OIL BARREL IGNITED!', 'AoE Fire Scorch + Shield Break', '#ff7847', 0.06, 0.9, 0.34);
      B.sq.forEach((e) => {
        if (e.team === 'e' && (e.mem > 0 || (e.bonePileTimer || 0) > 0) && Math.hypot(e.x - obj.bx, e.y - obj.by) <= 78) {
          this.bapply(h, e, Math.max(18, this.P.atk * 3.4), true, 'fire');
        }
      });
    } else {
      obj.cd = 3;
      const foes = B.sq.filter((e) => e.team === 'e' && e.mem > 0).sort((a, b) => b.hp - a.hp);
      const tg = foes[0];
      if (tg) {
        B.fx.push({ kind: 'fireball', sx: obj.bx, sy: obj.by, tx: tg.x, ty: tg.y, life: 30, maxLife: 30 });
        this.addPop(obj.bx, obj.by - 16, 'CANNON BROADSIDE!', '#ffe680');
        this.triggerCombatSpectacle('CANNON SALVO!', 'Heavy Siege Bombardment', '#ffe680', 0.06, 0.85, 0.3);
        B.sq.forEach((e) => {
          if (e.team === 'e' && e.mem > 0 && this.gridCheb(e, tg) <= 1) {
            this.bapply(h, e, Math.max(20, this.P.atk * 3.6), true, 'fire');
          }
        });
      }
    }
    this.bend();
    this.emit();
  }

  castBattleSkillSlot(slotIdx: 0 | 1 | 2, targetCol?: number, targetRow?: number) {
    const B = this.BF;
    if (!B || this.mode !== 'battle') return;
    if (B.turnPhase !== 'player_select') {
      this.say('Wait for an ally turn to cast skills.', true);
      return;
    }
    const active = this.getActiveBattleUnit() || B.sq[0];
    const caster = active && active.team === 'p' ? active : B.sq[0];
    const sid = this.P.equippedSkills[slotIdx];
    const sk = sid ? ELEMENTAL_SKILL_MAP[sid] : undefined;
    if (!sk) return;
    if (B.skillTurnCds[slotIdx] > 0) {
      this.say(`${sk.name} is on cooldown (${B.skillTurnCds[slotIdx]}t).`, true);
      return;
    }
    const enemies = B.sq
      .filter((s) => s.team === 'e' && (s.mem > 0 || (s.bonePileTimer || 0) > 0))
      .sort((x, y) => this.gridManh(caster.gridCol, caster.gridRow, x.gridCol, x.gridRow) - this.gridManh(caster.gridCol, caster.gridRow, y.gridCol, y.gridRow));
    if (!enemies.length) return;

    this.P.element = sk.element;
    caster.element = sk.element;
    const turnCd = Math.max(1, Math.min(4, Math.ceil(sk.cooldown / 3)));
    B.skillTurnCds[slotIdx] = turnCd;
    B.skillCds[slotIdx] = turnCd;
    B.pendingSkillSlot = null;
    B.playerSubMode = 'command';

    const tCol = targetCol ?? enemies[0].gridCol;
    const tRow = targetRow ?? enemies[0].gridRow;
    const tx = gridColToBx(tCol);
    const ty = gridRowToBy(tRow);

    const fxKind =
      sk.element === 'light'
        ? 'lightning'
        : sk.element === 'fire'
        ? 'fireball'
        : sk.element === 'wind'
        ? 'volley'
        : sk.element === 'dark'
        ? 'chaos'
        : sk.element === 'water'
        ? 'aegis'
        : 'sao_slash';
    B.fx.push({ kind: fxKind, sx: caster.x, sy: caster.y, tx, ty, life: 36, maxLife: 36 });
    if (this.baseClassOfPlayer() === 'sword' && fxKind !== 'sao_slash') {
      B.fx.push({ kind: 'sao_slash', sx: caster.x, sy: caster.y, tx, ty, life: 32, maxLife: 32 });
    }
    sfx.skill();
    this.shake = 10;
    this.addUltCharge(18);
    const elMeta = ELEMENTS_META[sk.element];
    const connected = !!B.skillConnectReady;
    if (connected) {
      B.skillConnectReady = false;
      this.triggerCombatSpectacle(
        `SKILL CONNECT! · ${sk.name.toUpperCase()}`,
        `+20% Chain Damage · ${elMeta.name}`,
        '#5ce1ff',
        0.075,
        1.0,
        0.4,
        'connect'
      );
      this.addPop(caster.x, caster.y - 18, 'SKILL CONNECT! +20%', '#5ce1ff');
    } else {
      B.skillConnectReady = true;
      this.triggerCombatSpectacle(`${sk.name.toUpperCase()}!`, `${elMeta.name} Art · ${sk.shortDesc}`, elMeta.color, 0.065, 0.9, 0.34, 'connect');
    }
    this.say(`${sk.name} (${elMeta.name})!`, true);

    const isAoE = sk.radius >= 38;
    const connectMult = connected ? 1.2 : 1;
    const dmg = (this.P.atk + rnd(4)) * sk.dmgMult * connectMult * (1 + this.totalSkl() / 100);
    const targets = B.sq.filter(
      (o) =>
        o.team === 'e' &&
        (o.mem > 0 || (o.bonePileTimer || 0) > 0) &&
        (isAoE ? Math.max(Math.abs(o.gridCol - tCol), Math.abs(o.gridRow - tRow)) <= 1 : o.gridCol === tCol && o.gridRow === tRow)
    );
    if (targets.length > 0) {
      targets.forEach((o) => this.bapply(caster, o, dmg / (targets.length > 1 ? 1.15 : 1), true, sk.element, sk));
    } else {
      this.bapply(caster, enemies[0], dmg, true, sk.element, sk);
    }

    for (const obj of B.objects) {
      if (!obj.used && obj.kind === 'barrel' && Math.hypot(obj.bx - tx, obj.by - ty) <= 45) {
        this.triggerBattleObject(obj.id);
      }
    }

    if (sk.healPct) {
      B.sq.forEach((ally) => {
        if (ally.team === 'p' && ally.mem > 0 && !ally.gone) {
          const healAmt = Math.max(3, Math.round((ally.hpEach * ally.memMax * sk.healPct!) / 100));
          ally.hp = Math.min(ally.hpEach * ally.memMax, ally.hp + healAmt);
          if (ally.hero && !B.isSparring) this.P.hp = Math.min(this.P.max, Math.round(ally.hp));
          this.addPop(ally.x, ally.y - 10, `+${healAmt}`, '#68e8ff');
        }
      });
    }

    B.moveTiles = [];
    B.attackTiles = [];
    B.turnPhase = 'animating';
    B.phaseTimer = Math.max(0.24, 0.5 / B.speed);
    this.bend();
    this.emit();
  }

  battleAction(
    a:
      | 'pause'
      | 'auto'
      | 'hold_skill'
      | 'speed'
      | 'mode_command'
      | 'mode_move'
      | 'mode_attack'
      | 'attack'
      | 'guard'
      | 'switch'
      | 'ultimate'
      | 'end_turn'
      | 'pot'
      | 'horn'
      | 'tonic'
      | 'fire_flask'
      | 'haste_draught'
      | 'warcry'
      | 'tactical'
      | 'skill'
      | 'skill_0'
      | 'skill_1'
      | 'skill_2'
      | 'retreat'
  ) {
    const B = this.BF;
    if (!B || this.mode !== 'battle') return;
    if (a === 'pause') {
      B.paused = !B.paused;
      sfx.click();
      this.emit();
      return;
    }
    if (a === 'auto') {
      B.autoBattle = !B.autoBattle;
      this.prefAutoBattle = B.autoBattle;
      if (B.autoBattle && B.turnPhase === 'player_select') {
        B.phaseTimer = 0.2;
      }
      sfx.click();
      this.say(`Auto-Battle ${B.autoBattle ? 'ON (Saved for future battles)' : 'OFF'}.`, true);
      this.save();
      this.emit();
      return;
    }
    if (a === 'hold_skill') {
      B.holdSkill = !B.holdSkill;
      this.prefHoldSkill = B.holdSkill;
      sfx.click();
      this.say(`Hold Hero Skill ${B.holdSkill ? 'ON (Manual Cast)' : 'OFF (Auto Casts Skill)'}.`, true);
      this.save();
      this.emit();
      return;
    }
    if (a === 'speed') {
      B.speed = B.speed === 1 ? 2 : B.speed === 2 ? 3 : 1;
      this.prefSpeed = B.speed;
      sfx.click();
      this.save();
      this.emit();
      return;
    }
    if (a === 'retreat') {
      const h = B.sq[0];
      if ((B.main.boss || B.dungeonWaveInfo || B.towerFloor) && !B.isSparring) {
        this.say(`There is no retreating from ${B.dungeonWaveInfo ? B.dungeonWaveInfo.name : B.towerFloor ? `Tower F${B.towerFloor}` : B.main.n}.`, true);
        return;
      }
      h.gone = 1;
      sfx.click();
      this.bend();
      this.emit();
      return;
    }

    if (B.turnPhase !== 'player_select') {
      this.say('Wait for your unit turn!', true);
      return;
    }

    const active = this.getActiveBattleUnit();
    if (!active || active.team !== 'p') return;

    if (a === 'mode_command') {
      B.playerSubMode = 'command';
      B.pendingSkillSlot = null;
      B.moveTiles = this.computeMoveTiles(active);
      B.attackTiles = this.computeAttackTiles(active);
      sfx.click();
      this.emit();
      return;
    }
    if (a === 'mode_move') {
      if (active.turnMoved) {
        this.say(`${active.n} already moved this turn.`, true);
        return;
      }
      B.playerSubMode = 'move';
      B.pendingSkillSlot = null;
      B.moveTiles = this.computeMoveTiles(active);
      B.attackTiles = [];
      sfx.click();
      this.say('Click any highlighted blue tile to move.', true);
      this.emit();
      return;
    }
    if (a === 'mode_attack') {
      B.playerSubMode = 'attack';
      B.pendingSkillSlot = null;
      B.moveTiles = [];
      B.attackTiles = this.computeAttackTiles(active);
      sfx.click();
      this.say('Click an enemy tile in range to attack.', true);
      this.emit();
      return;
    }
    if (a === 'attack') {
      const rg = this.getSquadAttackRange(active);
      const enemies = B.sq
        .filter((e) => e.team === 'e' && (e.mem > 0 || (e.bonePileTimer || 0) > 0))
        .sort((x, y) => this.gridManh(active.gridCol, active.gridRow, x.gridCol, x.gridRow) - this.gridManh(active.gridCol, active.gridRow, y.gridCol, y.gridRow));
      if (!enemies.length) return;
      const inRange = enemies.find((e) => this.gridCheb(active, e) <= rg);
      if (inRange) {
        this.executeBasicAttack(active, inRange, B.rallyPips >= 2);
      } else if (!active.turnMoved) {
        const moves = this.computeMoveTiles(active);
        const bestMove = moves.sort(
          (x, y) => this.gridManh(x.col, x.row, enemies[0].gridCol, enemies[0].gridRow) - this.gridManh(y.col, y.row, enemies[0].gridCol, enemies[0].gridRow)
        )[0];
        if (bestMove) {
          this.executePlayerMove(active, bestMove.col, bestMove.row);
          if (this.gridCheb(active, enemies[0]) <= rg) {
            this.executeBasicAttack(active, enemies[0], B.rallyPips >= 2);
          }
        }
      } else {
        this.say('No enemy within range—choose Guard or End Turn.', true);
      }
      return;
    }
    if (a === 'guard') {
      active.guarding = true;
      B.rallyPips = Math.min(4, B.rallyPips + 1);
      this.addUltCharge(12);
      sfx.click();
      this.addPop(active.x, active.y - 14, 'GUARD (+40% DEF · +1 RALLY)', '#52b8ff');
      this.say(`${active.n} takes a defensive guard (+1 Rally Pip).`, true);
      B.moveTiles = [];
      B.attackTiles = [];
      B.turnPhase = 'animating';
      B.phaseTimer = Math.max(0.16, 0.34 / B.speed);
      this.emit();
      return;
    }
    if (a === 'switch') {
      if (B.switchTurnCd > 0) {
        this.say(`SWITCH! recharging (${B.switchTurnCd}t).`, true);
        return;
      }
      const allies = B.sq.filter((p) => p.team === 'p' && p.id !== active.id && p.mem > 0 && !p.gone);
      const enemies = B.sq
        .filter((e) => e.team === 'e' && (e.mem > 0 || (e.bonePileTimer || 0) > 0))
        .sort((x, y) => this.gridManh(active.gridCol, active.gridRow, x.gridCol, x.gridRow) - this.gridManh(active.gridCol, active.gridRow, y.gridCol, y.gridRow));
      if (!enemies.length) return;
      const partner =
        allies.find((al) => B.telegraphTiles.some((t) => t.col === al.gridCol && t.row === al.gridRow)) ||
        allies.find((al) => al.hero) ||
        allies[0];

      const oldX = active.x;
      const oldY = active.y;
      let striker = active;
      let labelSub = 'Solo Phantom Cross-Switch';
      if (partner) {
        const oldCol = active.gridCol;
        const oldRow = active.gridRow;
        const pCol = partner.gridCol;
        const pRow = partner.gridRow;
        this.setSquadGrid(active, pCol, pRow);
        this.setSquadGrid(partner, oldCol, oldRow);
        striker = partner;
        labelSub = `${active.n} ⇄ ${partner.n} Crossing Follow-Up`;
        B.fx.push({ kind: 'sao_switch', sx: oldX, sy: oldY, tx: gridColToBx(pCol), ty: gridRowToBy(pRow), life: 36, maxLife: 36 });
      } else {
        B.fx.push({ kind: 'sao_switch', sx: oldX, sy: oldY, tx: enemies[0].x, ty: enemies[0].y, life: 34, maxLife: 34 });
      }
      B.switchTurnCd = 2;
      B.rallyPips = Math.min(4, B.rallyPips + 1);
      this.addUltCharge(18);
      sfx.skill();
      this.shake = 11;

      const chained = !!B.skillConnectReady;
      B.skillConnectReady = false;
      const dmgMult = chained ? 1.55 : 1.3;
      const dmg = Math.max(4, striker.atk * striker.mem * dmgMult);
      const switchEl = striker.hero ? this.P.element : striker.element || this.P.element;
      const tg = enemies[0];

      this.triggerCombatSpectacle(
        chained ? 'SWITCH! · SKILL CONNECT!' : 'SWITCH!',
        chained ? `${labelSub} (+20% Chain)` : labelSub,
        '#5ce1ff',
        0.08,
        1.05,
        0.42,
        'switch'
      );
      this.addPop(striker.x, striker.y - 16, chained ? 'SWITCH CONNECT!' : 'SWITCH!', '#5ce1ff');
      if (tg.shield > 0) {
        tg.shield = Math.max(0, tg.shield - 1);
      }
      this.bapply(striker, tg, dmg, true, switchEl);
      B.sel = striker;
      B.moveTiles = [];
      B.attackTiles = [];
      B.playerSubMode = 'command';
      B.pendingSkillSlot = null;
      B.turnPhase = 'animating';
      B.phaseTimer = Math.max(0.24, 0.48 / B.speed);
      this.bend();
      this.emit();
      return;
    }
    if (a === 'ultimate') {
      if (this.P.ultCharge < 100) {
        this.say(`Overdrive at ${this.P.ultCharge}% — reach 100% to unleash Class Ultimate!`, true);
        return;
      }
      const h = B.sq[0];
      const baseCk = this.baseClassOfPlayer() || 'sword';
      const ult = ULTIMATE_SKILLS[baseCk];
      const enemies = B.sq.filter((e) => e.team === 'e' && (e.mem > 0 || (e.bonePileTimer || 0) > 0));
      if (!enemies.length) return;
      const target = enemies.find((e) => e.boss) || enemies[0];
      this.P.ultCharge = 0;
      sfx.rankUp();
      this.shake = 15;
      B.fx.push({ kind: 'sao_ult', sx: h.x, sy: h.y, tx: target.x, ty: target.y, life: 44, maxLife: 44 });
      this.triggerCombatSpectacle(
        `${ult.name.toUpperCase()}!`,
        ult.subtitle,
        ult.color,
        0.095,
        1.2,
        0.52,
        'ultimate'
      );
      this.addPop(target.x, target.y - 20, ult.name.toUpperCase(), ult.color);
      const baseDmg = (this.P.atk + rnd(4)) * ult.dmgMult * (1 + this.totalSkl() / 110);
      enemies.forEach((e) => {
        if (this.gridCheb(e, target) <= 2) {
          if (e.shield > 0) {
            e.shield = Math.max(0, e.shield - ult.shieldBreak);
            if (e.shield === 0) {
              e.staggerTurns = 1;
              e.staggerTimer = 2.0;
              e.telegraphing = false;
              e.telegraphTarget = undefined;
              e.intent = 'STAGGERED';
            }
          }
          this.bapply(h, e, baseDmg, true, this.P.element);
        }
      });
      B.skillConnectReady = true;
      B.moveTiles = [];
      B.attackTiles = [];
      B.playerSubMode = 'command';
      B.turnPhase = 'animating';
      B.phaseTimer = Math.max(0.32, 0.6 / B.speed);
      this.refreshTelegraphTiles();
      this.bend();
      this.emit();
      return;
    }
    if (a === 'end_turn') {
      sfx.click();
      B.moveTiles = [];
      B.attackTiles = [];
      this.beginNextTurn();
      return;
    }

    if (a === 'pot') {
      const h = B.sq[0];
      if (!this.P.pot) {
        this.say('No potions left.', true);
        return;
      }
      if (h.hp >= h.hpEach) {
        this.say('You are at full health.', true);
        return;
      }
      this.P.pot--;
      const tavernBonus = !this.base.unlocked ? 0 : this.base.tavern >= 3 ? 14 : this.base.tavern === 2 ? 6 : 0;
      const x = Math.min(20 + this.gear('pot') + tavernBonus, h.hpEach - h.hp);
      h.hp += x;
      if (!B.isSparring) this.P.hp = Math.min(this.P.max, Math.round(h.hp));
      sfx.heal();
      this.addPop(h.x, h.y - 12, `+${Math.round(x)}`, '#4caf50');
      this.say(`You drink a potion and recover ${Math.round(x)} HP.`, true);
      this.emit();
      return;
    }
    if (a === 'horn') {
      if (this.P.horn <= 0) {
        this.say('No War Horns remaining.', true);
        return;
      }
      this.P.horn--;
      B.hornTimer = 2;
      B.rallyPips = Math.min(4, B.rallyPips + 1);
      sfx.rankUp();
      const h = B.sq[0];
      this.addPop(h.x, h.y - 14, 'WAR HORN! +25% ATK', '#f2c14e');
      this.triggerCombatSpectacle('WAR HORN!', '+25% Squad ATK for 2 Rounds', '#f2c14e', 0.04, 0.65, 0.25);
      this.emit();
      return;
    }
    if (a === 'tonic') {
      if (this.P.tonic <= 0) {
        this.say('No Purify Tonics remaining.', true);
        return;
      }
      this.P.tonic--;
      const h = B.sq[0];
      const healAmt = Math.min(24 + this.gear('pot'), Math.max(0, h.hpEach - h.hp));
      h.hp += healAmt;
      if (!B.isSparring) this.P.hp = Math.min(this.P.max, Math.round(h.hp));
      B.skillTurnCds = [
        Math.max(0, B.skillTurnCds[0] - 1),
        Math.max(0, B.skillTurnCds[1] - 1),
        Math.max(0, B.skillTurnCds[2] - 1),
      ];
      B.skillCds = [...B.skillTurnCds];
      sfx.heal();
      this.addPop(h.x, h.y - 14, healAmt > 0 ? `+${Math.round(healAmt)} · -1t CD` : '-1 Turn CD', '#68e8ff');
      this.emit();
      return;
    }
    if (a === 'fire_flask') {
      if (this.P.fireFlask <= 0) {
        this.say('No Fire Flasks remaining.', true);
        return;
      }
      this.P.fireFlask--;
      const h = B.sq[0];
      const target = B.sq.filter((s) => s.team === 'e' && (s.mem > 0 || (s.bonePileTimer || 0) > 0))[0];
      if (!target) return;
      B.fx.push({ kind: 'fireball', sx: h.x, sy: h.y, tx: target.x, ty: target.y, life: 34, maxLife: 34 });
      sfx.skill();
      this.addPop(target.x, target.y - 14, 'FIRE FLASK!', '#ff7847');
      this.triggerCombatSpectacle('ALCHEMICAL FIRE FLASK!', 'Breaks Fire Shields & Purifies Bones', '#ff7847', 0.05, 0.8, 0.3);
      B.sq.forEach((e) => {
        if (e.team === 'e' && (e.mem > 0 || (e.bonePileTimer || 0) > 0) && this.gridCheb(e, target) <= 1) {
          this.bapply(h, e, Math.max(18, this.P.atk * 3.1), true, 'fire');
        }
      });
      this.bend();
      this.emit();
      return;
    }
    if (a === 'haste_draught') {
      if (this.P.hasteDraught <= 0) {
        this.say('No Haste Draughts remaining.', true);
        return;
      }
      this.P.hasteDraught--;
      B.hasteTimer = 2;
      B.skillTurnCds = [0, 0, 0];
      B.skillCds = [0, 0, 0];
      B.rallyPips = Math.min(4, B.rallyPips + 1);
      sfx.rankUp();
      const h = B.sq[0];
      this.addPop(h.x, h.y - 16, 'HASTE! SKILLS READY', '#ffe680');
      this.triggerCombatSpectacle('HASTE DRAUGHT!', 'All Skill Cooldowns Reset', '#ffe680', 0.04, 0.7, 0.28);
      this.emit();
      return;
    }
    if (a === 'warcry') {
      if (B.warCryTurnCd > 0) {
        this.say(`War Cry recharging (${B.warCryTurnCd}t).`, true);
        return;
      }
      const h = B.sq[0];
      B.warCryTurnCd = 3;
      B.warCryCd = 3;
      B.warCryTimer = 2;
      B.rallyPips = Math.min(4, B.rallyPips + 1);
      this.addUltCharge(14);
      B.fx.push({ kind: 'warcry', sx: h.x, sy: h.y, tx: h.x, ty: h.y, life: 32, maxLife: 32 });
      B.sq.forEach((p) => {
        if (p.team === 'p' && p.mem > 0 && !p.gone) {
          const maxHp = p.hpEach * p.memMax;
          const healAmt = Math.max(2, Math.round(maxHp * 0.08));
          p.hp = Math.min(maxHp, p.hp + healAmt);
          this.addPop(p.x, p.y - 11, `RALLY +${healAmt}`, '#ffd24a');
        }
      });
      sfx.rankUp();
      this.shake = 7;
      this.triggerCombatSpectacle('COMMANDER’S WAR CRY!', '+22% ATK · +1 Rally Pip · +8% HP', '#ffd24a', 0.05, 0.75, 0.28);
      this.emit();
      return;
    }
    if (a === 'tactical') {
      if (B.tacticalTurnCd > 0) {
        this.say(`Tactical Skill recharging (${B.tacticalTurnCd}t).`, true);
        return;
      }
      const h = B.sq[0];
      const baseCk = this.baseClassOfPlayer() || 'sword';
      const tact = TACTICAL_SKILLS[baseCk];
      const enemies = B.sq
        .filter((s) => s.team === 'e' && s.mem > 0)
        .sort((x, y) => this.gridManh(h.gridCol, h.gridRow, x.gridCol, x.gridRow) - this.gridManh(h.gridCol, h.gridRow, y.gridCol, y.gridRow));
      const nearest = enemies[0];
      B.tacticalTurnCd = 2;
      B.tacticalCd = 2;
      this.addUltCharge(14);
      sfx.skill();
      const taken = new Set(B.sq.filter((q) => q.id !== h.id && q.mem > 0 && !q.gone).map((q) => `${q.gridCol},${q.gridRow}`));
      if (baseCk === 'sword' && nearest) {
        const dest = this.findFreeGridCell(Math.max(0, nearest.gridCol - 1), nearest.gridRow, 0, BATTLE_GRID_COLS - 1, taken);
        this.setSquadGrid(h, dest.col, dest.row);
        h.guarding = true;
        h.bulwarkTimer = 2;
        B.fx.push({ kind: 'sao_slash', sx: h.x, sy: h.y, tx: gridColToBx(dest.col), ty: gridRowToBy(dest.row), life: 28, maxLife: 28 });
        this.addPop(h.x, h.y - 14, tact.name.toUpperCase(), '#6ee7ff');
      } else if (baseCk === 'ranger') {
        const dest = this.findFreeGridCell(Math.max(0, h.gridCol - 1), h.gridRow, 0, BATTLE_GRID_COLS - 1, taken);
        this.setSquadGrid(h, dest.col, dest.row);
        h.frenzyBuffTimer = 2;
        if (nearest) {
          B.fx.push({ kind: 'volley', sx: h.x, sy: h.y, tx: nearest.x, ty: nearest.y, life: 22, maxLife: 22 });
          this.bapply(h, nearest, Math.round(this.P.atk * 1.4), true);
        }
        this.addPop(h.x, h.y - 14, tact.name.toUpperCase(), '#72e3a4');
      } else {
        const dest = this.findFreeGridCell(Math.max(0, h.gridCol - 1), h.gridRow === 0 ? 4 : 0, 0, BATTLE_GRID_COLS - 1, taken);
        this.setSquadGrid(h, dest.col, dest.row);
        if (nearest) {
          B.fx.push({ kind: this.P.element === 'light' ? 'lightning' : 'fireball', sx: h.x, sy: h.y, tx: nearest.x, ty: nearest.y, life: 24, maxLife: 24 });
          this.bapply(h, nearest, Math.round(this.P.atk * 1.55), true);
        }
        this.addPop(h.x, h.y - 14, tact.name.toUpperCase(), '#52d6ff');
      }
      if (active.id === h.id) {
        B.moveTiles = this.computeMoveTiles(h);
        B.attackTiles = this.computeAttackTiles(h);
        B.selectedTile = { col: h.gridCol, row: h.gridRow };
      }
      this.say(`${tact.name}! (Free Action)`, true);
      this.bend();
      this.emit();
      return;
    }
    if (a === 'skill_0' || a === 'skill_1' || a === 'skill_2' || a === 'skill') {
      const slot: 0 | 1 | 2 = a === 'skill_1' ? 1 : a === 'skill_2' ? 2 : 0;
      const sid = this.P.equippedSkills[slot];
      const sk = sid ? ELEMENTAL_SKILL_MAP[sid] : undefined;
      if (!sk) return;
      if (B.skillTurnCds[slot] > 0) {
        this.say(`${sk.name} recharging (${B.skillTurnCds[slot]}t).`, true);
        return;
      }
      if (B.playerSubMode === 'skill' && B.pendingSkillSlot === slot) {
        this.castBattleSkillSlot(slot);
      } else {
        B.playerSubMode = 'skill';
        B.pendingSkillSlot = slot;
        B.moveTiles = [];
        B.attackTiles = this.computeAttackTiles(active, 6);
        sfx.click();
        this.say(`${sk.name}: Click an enemy or tile to strike (or press [${slot + 1}] again for nearest).`, true);
        this.emit();
      }
      return;
    }
  }

  private win() {
    const pending = this.pendingBattle;
    this.pendingBattle = null;

    if (pending?.kind === 'sparring') {
      this.foe = null;
      this.mode = pending.returnMode;
      this.P.hp = this.P.max;
      sfx.rankUp();
      this.pushToast('Sparring Drill Complete', 'Zero Casualties · HP Restored', 'sword', 'good');
      this.say('Barracks Sparring Drill finished! Zero casualties taken.');
      this.emit();
      return;
    }

    if (!this.foe) return;
    this.unlockFoe(this.foe.k);
    const foeLv = this.foe.lv;
    const foeXp = this.foe.xp;
    const foeName = this.foe.n;

    if (pending?.kind === 'tower') {
      const cfg = getTowerFloorConfig(pending.floor);
      this.P.gold += cfg.rewards.gold;
      this.P.timber += cfg.rewards.timber;
      this.P.ore += cfg.rewards.ore;
      this.P.callSeals += cfg.rewards.seals;
      if (cfg.rewards.pot) this.P.pot += cfg.rewards.pot;
      if (cfg.rewards.horn) this.P.horn += cfg.rewards.horn;
      if (cfg.rewards.tonic) this.P.tonic += cfg.rewards.tonic;
      if (cfg.rewards.catalyst) this.P.catalysts += cfg.rewards.catalyst;
      this.towerClearedMax = Math.max(this.towerClearedMax, pending.floor);
      if (cfg.isBoss && !this.towerFirstClearRp.includes(pending.floor)) {
        this.towerFirstClearRp = [...this.towerFirstClearRp, pending.floor];
        this.rank(2);
      }
      if (cfg.whisperEcho && !this.towerUnlockedEchoes.includes(pending.floor)) {
        this.towerUnlockedEchoes = [...this.towerUnlockedEchoes, pending.floor];
        this.pushToast(cfg.whisperEcho.title, cfg.whisperEcho.line.slice(0, 54) + '...', 'chaos', 'gold');
      }
      if (this.base.unlocked) this.base.lyraHealReady = true;
      if (this.gainXp(foeXp + 10 + Math.floor(pending.floor * 0.6), foeLv)) sfx.levelUp();
      else sfx.chest();
      if (cfg.rewards.gold > 0) this.pushLootFlash('Gold Marks', 'gold', 0, cfg.rewards.gold, 'Abyssal Tower Reward');
      if (cfg.rewards.timber > 0) this.pushLootFlash('Timber & Stone', 'timber', 1, cfg.rewards.timber, 'Tower Salvage');
      if (cfg.rewards.ore > 0) this.pushLootFlash('Ember Ore', 'ore', 2, cfg.rewards.ore, 'Tower Forge Ore');
      if (cfg.rewards.seals > 0) this.pushLootFlash('War Seal', 'seal', 3, cfg.rewards.seals, 'Tower Summon Seal');
      if (cfg.rewards.catalyst) this.pushLootFlash('Chaos Catalyst', 'catalyst', 4, cfg.rewards.catalyst, 'Tower Boss Relic');
      this.pushToast(
        `Floor ${pending.floor} Cleared!`,
        `+${cfg.rewards.gold}g · +${cfg.rewards.timber} Tim · +${cfg.rewards.ore} Ore · +${cfg.rewards.seals} Seal`,
        'tower',
        'gold'
      );
      if (pending.floor % 5 === 0 || cfg.isBoss) {
        this.advanceDays(1, `Tower F${pending.floor}`);
      }
      this.foe = null;
      if (pending.autoClimb && pending.floor < 100 && this.P.hp > 0) {
        this.P.hp = Math.min(this.P.max, Math.round(this.P.hp + this.P.max * 0.2));
        this.save();
        this.enterTowerFloor(pending.floor + 1, true);
        return;
      }
      this.mode = pending.returnMode;
      this.save();
      this.emit();
      return;
    }

    const gd = 3 + Math.round(foeXp / 6);
    const supBonus = this.foe.boss ? 4 : 1;
    const timBonus = this.foe.boss ? 3 : 1;
    this.P.gold += gd;
    this.P.sup += supBonus;
    this.P.timber += timBonus;
    if (this.base.unlocked) this.base.lyraHealReady = true;
    this.pushToast(`${foeName} Defeated!`, `+${gd}g · +${supBonus} Rat · +${timBonus} Tim · +${foeXp} XP`, 'sword', 'good');
    this.say(`${foeName} defeated! +${foeXp} XP, +${gd} Gold, +${supBonus} Rations, +${timBonus} Timber.`, true);
    this.drops();

    if (this.gainXp(foeXp, foeLv)) sfx.levelUp();
    else sfx.chest();

    this.foe = null;

    if (pending?.kind === 'dungeon') {
      const def = DUNGEONS.find((d) => d.id === pending.dungeonId);
      if (def && pending.waveIdx + 1 < def.waves.length) {
        this.P.hp = Math.min(this.P.max, Math.round(this.P.hp + this.P.max * 0.2));
        this.launchDungeonWave(def, pending.difficulty, pending.waveIdx + 1, pending.returnMode);
        return;
      }
      if (def) {
        const isFirstClear = (this.dungeonClears[def.id] || 0) === 0;
        this.dungeonClears[def.id] = (this.dungeonClears[def.id] || 0) + 1;
        const isHard = pending.difficulty === 'hard';
        const clearGold = Math.round(10 * (isHard ? 1.5 : 1));
        const clearRank = isFirstClear ? (def.tier === 1 ? 3 : 2) : 0;
        this.P.gold += clearGold;
        if (clearRank > 0) this.rank(clearRank);
        this.rollLootTable(isHard ? def.dropTableHard : def.dropTableNormal, true);
        if (this.base.unlocked) this.base.tributeReady = true;
        this.advanceDays(1, def.name);
        this.pushToast(
          `${def.name} Cleared!`,
          `+${clearGold}g${clearRank ? ` · +${clearRank} Rank` : ''} · Loot Rolled`,
          'crown',
          'gold'
        );
        this.say(`${def.name} (${pending.difficulty.toUpperCase()}) cleared!`, true);
      }
      this.mode = pending.returnMode;
    } else if (pending?.kind === 'daily') {
      const boss = DAILY_BOSSES.find((b) => b.id === pending.bossId);
      this.dailyWins = { ...this.dailyWins, [pending.bossId]: todayLocalStr() };
      if (boss) {
        this.P.gold += boss.id === 'daily_ch1' ? 28 : 14;
        this.P.sup += boss.id === 'daily_ch1' ? 10 : 6;
        this.P.timber += boss.id === 'daily_ch1' ? 7 : 4;
        this.rollLootTable(boss.dropTableKey, true);
        this.advanceDays(1, boss.name);
        this.pushToast(`Daily Boss Slain: ${boss.name}`, 'Claimed Today’s Daily Vault!', 'crown', 'gold');
      }
      this.mode = pending.returnMode;
    } else if (pending?.kind === 'bastion_defense') {
      this.P.gold += 14;
      this.P.sup += 5;
      this.P.timber += 4;
      this.P.ore += 2;
      this.P.callSeals += 1;
      this.pushLootFlash('14 Gold & 1 War Seal', 'seal', 3, 1, 'Bastion Defense Spoils');
      this.advanceDays(1, 'Bastion Defense');
      this.pushToast('Bastion Defended!', '+14g · +5 Rat · +4 Tim · +2 Ore', 'bastion', 'gold');
      this.mode = pending.returnMode;
    } else if (pending?.kind === 'world_event') {
      this.worldEvents = this.worldEvents.filter((e) => e.id !== pending.eventId);
      this.P.gold += 12;
      this.P.ore += 3;
      this.P.callSeals += 1;
      this.pushLootFlash('3 Ember Ore & 1 Seal', 'ore', 2, 3, 'Slime Surge Cleared');
      this.advanceDays(1, 'Slime Surge');
      this.pushToast('Slime Surge Cleared!', '+12g · +3 Ore · +1 Seal', 'seal', 'gold');
      this.mode = pending.returnMode;
    } else if (pending?.kind === 'ambush') {
      this.P.gold += 6;
      this.P.ore += 1;
      this.P.callSeals += 1;
      this.pushToast(`Ambush Survived!`, '+6g · +1 Ore · +1 War Seal', 'ambush', 'gold');
      this.say(`Survived ${pending.ambush.title}! Recovered +6 Gold, +1 Ember Ore, +1 War Seal.`, true);
      if (rnd(100) < 28) {
        const tier = LEVEL_MAPS[pending.mapId]?.tier ?? 0;
        this.found(this.rg(tier === 0 ? 1 : 2, tier, undefined, provinceOfMap(pending.mapId)), true);
      }
      this.mode = 'map';
    } else if (pending?.kind === 'map_poi') {
      if (!this.resolvedMapPois.includes(pending.poiId)) {
        this.resolvedMapPois.push(pending.poiId);
      }
      const tier = LEVEL_MAPS[pending.mapId]?.tier ?? 0;
      this.P.ore += 2 + tier;
      this.P.callSeals += 1;
      this.pushToast('Chaos Rift Sealed!', `+${2 + tier} Ore · +1 War Seal`, 'chaos', 'gold');
      if (rnd(100) < 35) {
        this.found(this.rg(tier === 0 ? 1 : 3, tier, undefined, provinceOfMap(pending.mapId)), true);
      }
      this.mode = 'map';
    } else if (pending?.kind === 'map_enemy') {
      if (!this.defeatedEnemies.includes(pending.enemyId)) {
        this.defeatedEnemies.push(pending.enemyId);
      }
      if (this.base.unlocked) this.base.tributeReady = true;
      if (pending.enemy.rp > 0) this.rank(pending.enemy.rp);

      if (pending.enemy.boss) {
        this.advanceDays(1, pending.enemy.name);
        this.onMapLiberated(pending.mapId, pending.enemy);
      }
      if (this.mode !== 'victory') {
        this.mode = 'map';
      }
    } else if (pending?.kind === 'site') {
      const idx = pending.siteIdx;
      const site = KINGDOM_SITES[idx];
      this.siteStates = { ...this.siteStates, [idx]: 'allied' };
      if (!this.clearedSites.includes(idx)) this.clearedSites.push(idx);
      if (this.base.unlocked) this.base.tributeReady = true;
      this.P.gold += 14;
      this.P.sup += 6;
      this.P.timber += 4;
      this.P.ore += 2;
      this.P.callSeals += 1;
      this.advanceDays(1, site.n);
      this.mode = 'world';
      this.pushToast(`${site.n} Allied!`, '+14g · +6 Rat · +4 Tim · +2 Ore', 'banner', 'gold');
      this.say(`${site.n} secured! +14 Gold, +6 Rations, +4 Timber, +2 Ember Ore, +1 War Seal.`, true);
    } else {
      if (this.base.unlocked) this.base.tributeReady = true;
      this.mode = pending?.returnMode ?? 'map';
    }

    this.save();
    this.emit();
  }

  private onMapLiberated(mapId: MapId, enemy: LevelEnemy) {
    if (!this.clearedMaps.includes(mapId)) this.clearedMaps.push(mapId);
    if (enemy.unlocksNextMap && !this.unlockedMaps.includes(enemy.unlocksNextMap)) {
      this.unlockedMaps.push(enemy.unlocksNextMap);
    }
    if (mapId === 'vg') {
      this.FL.vg = 1;
      this.base.unlocked = true;
      this.base.tributeReady = true;
      this.pushToast('Brindle Bastion Unlocked!', 'Home Base, Plots & Watchtower Open', 'crown', 'gold');
      this.say('Warchief Dren falls! Brindle Hollow rebuilds into BRINDLE BASTION—your Home Base! Reedwater & Watchtower Dungeon unlocked.', true);
    } else if (mapId === 'hv') {
      this.FL.hv = 1;
      this.pushToast('Reedwater Free!', 'Karrowgate Outskirts Unlocked', 'bridge', 'gold');
    } else if (mapId === 'tw_out') {
      this.FL.twOutDone = 1;
      this.pushToast('Outer Gate Breached!', 'Karrowgate Keep Unlocked', 'fire', 'gold');
    } else if (mapId === 'tw_keep') {
      this.FL.pro = 1;
      this.pushToast('Prologue Complete!', 'Ascension, Tower & Ch.1 Open', 'crown', 'gold');
      this.say('Captain Gloomgel defeated! Stage-1 Class Ascension & Chapter 1 Abyssal Tower unlocked!', true);
    } else if (mapId === 'aq') {
      this.FL.aq = 1;
      this.pushLootFlash('Aqualis Liberated!', 'crown', 4, undefined, 'Rank 4 Cap Lifted · Ch.2 Open');
      this.pushToast('Chapter 1 Complete!', 'Aqualis Harbor Liberated · Rank 4 Unlocked!', 'crown', 'gold');
      this.say('Commander Vex falls! Aqualis Harbor is liberated—Rank 4 & Chapter 2 Greywatch Highlands (Skeleton Legion) unlocked at Rank 4!', true);
    } else if (mapId === 'gw') {
      this.FL.gw = 1;
      this.mode = 'victory';
      this.pushLootFlash('Greywatch Liberated!', 'crown', 4, undefined, 'Archlich Morvath & Gelthrax Defeated');
      this.pushToast('Chapter 2 Triumph!', 'Skeleton Citadel Fallen · Realm Saved', 'crown', 'gold');
    }
    this.syncWorldState();
  }

  private lose() {
    this.BF = null;
    sfx.defeat();
    this.P.hp = Math.max(1, Math.round(this.P.max * 0.5));
    const ret = this.pendingBattle?.returnMode ?? 'map';
    const wasDaily = this.pendingBattle?.kind === 'daily';
    this.pendingBattle = null;
    this.foe = null;
    this.mode = ret;
    if (ret === 'map') {
      const def = LEVEL_MAPS[this.activeMapId];
      this.mapHero.x = def.spawn.x;
      this.mapHero.z = def.spawn.z;
    }
    this.pushToast('Retreated to Camp', wasDaily ? 'Daily Boss Retry Available' : '50% HP Recovered', 'potion', 'warn');
    this.say(
      wasDaily
        ? 'You fell in combat... Your Daily Boss attempt was NOT locked out—reorganize and retry!'
        : 'You fell in combat... Allies pull you back to camp, recovering at 50% HP.'
    );
    this.emit();
  }

  // ---- Kingdom Map Travel & Fast Travel ----
  private canEnterCity(c: CityDef): boolean {
    if (c.n === 'Aqualis' && (this.P.rk < 3 || !this.isAqualisUnlocked())) return false;
    if (c.n === 'Greywatch' && (!(this.clearedMaps.includes('aq') || !!this.FL.aq) || this.P.rk < 4)) return false;
    return !c.lock;
  }

  fastTravel() {
    if (this.mode !== 'world' || (this.trav && this.route.length)) return;
    this.worldWalkTarget = null;
    this.trav = 0;
    const c = CITIES[this.sel];
    if (!this.canEnterCity(c)) {
      this.say(
        c.n === 'Aqualis'
          ? 'Aqualis requires clearing Karrowgate Keep and reaching Rank 3.'
          : `${c.n} is locked. Finish the previous region first.`
      );
      return;
    }
    const movedCity = this.sel !== this.cur;
    this.selectedSiteIdx = null;
    this.cur = this.sel;
    this.WP.x = c.ex;
    this.WP.y = c.ey;
    if (movedCity) this.advanceDays(1, `Travel to ${c.n}`);
    sfx.rankUp();
    this.say(`Fast traveled to ${c.n}.`);
    this.arrive(c);
  }

  ride() {
    if (this.mode !== 'world' || (this.trav && this.route.length)) return;
    this.worldWalkTarget = null;
    this.trav = 0;
    this.selectedSiteIdx = null;
    const c = CITIES[this.sel];
    if (this.sel === this.cur) {
      this.arrive(c);
      return;
    }
    if (!this.canEnterCity(c)) {
      this.say(
        c.n === 'Aqualis'
          ? 'Aqualis unlocks after Karrowgate Keep and Rank 3.'
          : `${c.n} is locked. Finish the previous region first.`
      );
      return;
    }
    const a = CITIES[this.cur];
    this.route = [
      [a.ex, a.ey],
      [a.ex, RY],
      [c.ex, RY],
      [c.ex, c.ey],
    ];
    this.ri = 1;
    this.WP.x = a.ex;
    this.WP.y = a.ey;
    this.trav = 1;
    this.advanceDays(1, `March to ${c.n}`);
    sfx.click();
    this.say(`Riding out to ${c.n}...`);
    this.emit();
  }

  private isWorldLandPassable(wx: number, wy: number): boolean {
    const ix = Math.max(0, Math.min(WW - 1, Math.round(wx)));
    const iy = Math.max(0, Math.min(WH - 1, Math.round(wy)));
    const ch = this.WM[iy]?.[ix] || '~';
    return ch !== '~';
  }

  private updateWorld(dt: number) {
    const regNow = getRegionAtWorld(this.WP.x, this.WP.y);
    if (regNow.id !== this.lastWorldRegionId) {
      this.lastWorldRegionId = regNow.id;
      this.pushToast(`Entered ${regNow.label}`, `${regNow.chapterLabel} · ${regNow.blightFaction}`, 'banner', 'info');
      this.emit();
    }
    if (this.trav && this.route.length) {
      this.stepHorse(dt);
      return;
    }

    const spdBase = 42 * dt;
    if (this.heldDir) {
      this.worldWalkTarget = null;
      const [dx, dy] = this.heldDir;
      const len = Math.hypot(dx, dy);
      if (len > 0.01) {
        this.trav = 1;
        this.worldTravelMul = Math.min(1, this.worldTravelMul + dt * 6.5);
        const spd = spdBase * (0.35 + 0.65 * this.worldTravelMul);
        const ux = dx / len;
        const uy = dy / len;
        if (Math.abs(ux) > 0.05) this.HD = Math.sign(ux);
        const nx = Math.max(2, Math.min(WW - 3, this.WP.x + ux * spd));
        const ny = Math.max(2, Math.min(WH - 3, this.WP.y + uy * spd));
        if (this.isWorldLandPassable(nx, this.WP.y)) this.WP.x = nx;
        if (this.isWorldLandPassable(this.WP.x, ny)) this.WP.y = ny;
      }
      return;
    }

    if (this.worldWalkTarget) {
      const dx = this.worldWalkTarget.x - this.WP.x;
      const dy = this.worldWalkTarget.y - this.WP.y;
      const dist = Math.hypot(dx, dy);
      if (dist <= 1.8) {
        const tgt = this.worldWalkTarget;
        this.worldWalkTarget = null;
        this.trav = 0;
        this.worldTravelMul = 0;
        if (tgt.arriveCityIdx !== undefined) {
          const c = CITIES[tgt.arriveCityIdx];
          this.sel = tgt.arriveCityIdx;
          if (this.canEnterCity(c)) {
            if (this.cur !== tgt.arriveCityIdx) this.advanceDays(1, `March to ${c.n}`);
            this.cur = tgt.arriveCityIdx;
            this.arrive(c);
          } else {
            this.say(`${c.n} is locked (${this.cityStatusLabel(c)}).`);
            this.emit();
          }
        } else if (tgt.arriveSiteIdx !== undefined) {
          this.openSiteModal(tgt.arriveSiteIdx);
        } else if (tgt.arriveDailyId) {
          this.challengeDailyBoss(tgt.arriveDailyId as 'daily_prologue' | 'daily_ch1');
        } else if (tgt.arriveEventId) {
          this.interactWorldEvent(tgt.arriveEventId);
        } else if (tgt.arriveSpecial) {
          if (tgt.arriveSpecial.featureKind === 'tower') {
            if (this.isTowerUnlocked()) this.openTowerModal();
            else {
              this.say('Abyssal Tower & Well unlocks after clearing Karrowgate Keep & reaching Rank 3.');
              this.emit();
            }
          } else {
            this.openDungeonModal(tgt.arriveSpecial.targetId);
          }
        } else {
          this.emit();
        }
        return;
      }
      this.trav = 1;
      this.worldTravelMul = Math.min(1, this.worldTravelMul + dt * 5.5);
      const arriveEase = dist < 5 ? Math.max(0.45, dist / 5) : 1;
      const spd = spdBase * (0.35 + 0.65 * this.worldTravelMul) * arriveEase;
      const ux = dx / dist;
      const uy = dy / dist;
      if (Math.abs(ux) > 0.05) this.HD = Math.sign(ux);
      const stepX = ux * spd;
      const stepY = uy * spd;
      if (
        this.worldWalkTarget.arriveCityIdx !== undefined ||
        this.worldWalkTarget.arriveSiteIdx !== undefined ||
        this.worldWalkTarget.arriveDailyId !== undefined ||
        this.worldWalkTarget.arriveEventId !== undefined ||
        this.worldWalkTarget.arriveSpecial !== undefined
      ) {
        this.WP.x = Math.max(2, Math.min(WW - 3, this.WP.x + stepX));
        this.WP.y = Math.max(2, Math.min(WH - 3, this.WP.y + stepY));
      } else {
        let moved = false;
        if (this.isWorldLandPassable(this.WP.x + stepX, this.WP.y)) {
          this.WP.x += stepX;
          moved = true;
        }
        if (this.isWorldLandPassable(this.WP.x, this.WP.y + stepY)) {
          this.WP.y += stepY;
          moved = true;
        }
        if (!moved) {
          this.worldWalkTarget = null;
          this.trav = 0;
          this.worldTravelMul = 0;
        }
      }
      return;
    }

    this.trav = 0;
    this.worldTravelMul = 0;
  }

  private stepHorse(dt: number) {
    const t = this.route[this.ri];
    if (!t) {
      this.trav = 0;
      this.route = [];
      this.cur = this.sel;
      this.arrive(CITIES[this.sel]);
      return;
    }
    const dx = t[0] - this.WP.x;
    const dy = t[1] - this.WP.y;
    const d = Math.hypot(dx, dy);
    const spd = 38 * dt;
    if (d <= spd + 0.1) {
      this.WP.x = t[0];
      this.WP.y = t[1];
      this.ri++;
      return;
    }
    if (Math.abs(dx) > 0.01) this.HD = Math.sign(dx);
    this.WP.x += (dx / d) * spd;
    this.WP.y += (dy / d) * spd;
  }

  private arrive(c: CityDef) {
    if (c.cap) {
      this.say('Crownhold: Royal Capital garrison holds strong. Visit Brindle Bastion Sanctuary or use Field Camps to tend wounds.');
      this.emit();
    } else if (c.area && LEVEL_MAPS[c.area as MapId]) {
      this.enterMap(c.area as MapId);
    } else {
      this.say(`${c.n}: Allied garrison holds strong.`);
    }
  }

  private cityStatusLabel(c: CityDef): string {
    if (c.n === 'Aqualis' && (this.P.rk < 3 || !this.isAqualisUnlocked())) return 'Locked · Prologue IV / Rank 3';
    if (c.n === 'Greywatch' && (!(this.clearedMaps.includes('aq') || !!this.FL.aq) || this.P.rk < 4)) return 'Locked · Ch.2 / Rank 4';
    if (c.lock) return 'Locked';
    if (c.cap) return 'Royal Capital · Safe';
    if (c.n === 'Brindle Bastion') return 'Home Base · Stronghold';
    if (c.siege) return 'Active Campaign';
    return 'Safe · Liberated';
  }

  // ---- Input & Raycast Picking ----
  setHeldDir(dx: number, dy: number) {
    if (!dx && !dy) {
      this.heldDir = null;
      return;
    }
    if (this.mode === 'intro') {
      this.endIntro();
      return;
    }
    if (this.mode === 'menu' && dx) {
      this.selectMenuClass(this.MS + dx);
      return;
    }
    this.heldDir = [dx, dy];
  }

  clearHeldDir(dx?: number, dy?: number) {
    if (!this.heldDir) return;
    if (dx === undefined || (this.heldDir[0] === dx && this.heldDir[1] === dy)) {
      this.heldDir = null;
    }
  }

  handleViewportPointer(clientX: number, clientY: number) {
    if (this.mode === 'intro') {
      this.endIntro();
      return;
    }
    const pick = this.scene3d.raycast(clientX, clientY, this.mode);
    if (!pick) return;

    if (this.mode === 'menu' && pick.kind === 'menuClass') {
      if (pick.index === this.MS) this.pickClass(pick.index);
      else {
        sfx.click();
        this.selectMenuClass(pick.index);
      }
      return;
    }

    if (this.mode === 'map') {
      const def = LEVEL_MAPS[this.activeMapId];
      if (pick.kind === 'npc') {
        const npc = def.npcs.find((n) => n.id === pick.id);
        if (npc) {
          this.pendingMapTarget = { kind: 'npc', id: npc.id, x: npc.x, z: npc.z };
          this.setMapWalkDestination(npc.x, npc.z);
        }
        return;
      }
      if (pick.kind === 'chest') {
        const ch = def.chests.find((c) => c.id === pick.id);
        if (ch && !this.openedChests.includes(ch.id)) {
          this.pendingMapTarget = { kind: 'chest', id: ch.id, x: ch.x, z: ch.z };
          this.setMapWalkDestination(ch.x, ch.z);
        }
        return;
      }
      if (pick.kind === 'enemy') {
        const pos = this.mapEnemyPos.get(pick.id);
        const en = def.enemies.find((e) => e.id === pick.id);
        if (en && !this.defeatedEnemies.includes(en.id)) {
          const ex = pos?.x ?? en.x;
          const ez = pos?.z ?? en.z;
          this.pendingMapTarget = { kind: 'enemy', id: en.id, x: ex, z: ez };
          this.setMapWalkDestination(ex, ez);
        }
        return;
      }
      if (pick.kind === 'gate') {
        const gt = def.gates.find((g) => g.id === pick.id);
        if (gt) {
          this.pendingMapTarget = { kind: 'gate', id: gt.id, x: gt.x, z: gt.z };
          this.setMapWalkDestination(gt.x, gt.z);
        }
        return;
      }
      if (pick.kind === 'mapPoi') {
        const poi = def.mapPois.find((p) => p.id === pick.id);
        if (poi && !this.resolvedMapPois.includes(poi.id)) {
          this.pendingMapTarget = { kind: 'mapPoi', id: poi.id, x: poi.x, z: poi.z };
          this.setMapWalkDestination(poi.x, poi.z);
        }
        return;
      }
      if (pick.kind === 'liveEnemy') {
        const le = this.liveMapEnemies.find((e) => e.id === pick.id && e.hp > 0);
        if (le) {
          if (Math.hypot(le.x - this.mapHero.x, le.z - this.mapHero.z) <= 3.1) {
            this.heroLiveAttack();
          } else {
            this.setMapWalkDestination(le.x, le.z);
          }
        }
        return;
      }
      if (pick.kind === 'interactable') {
        const pr = this.liveMapProps.find((p) => p.id === pick.id && !p.resolved);
        if (pr) {
          this.pendingMapTarget = { kind: 'interactable', id: pr.id, x: pr.x, z: pr.z };
          this.setMapWalkDestination(pr.x, pr.z);
        }
        return;
      }
      if (pick.kind === 'structure' && pick.baseBuilding && this.base.unlocked && this.activeMapId === 'vg') {
        this.openBaseModal(pick.baseBuilding);
        return;
      }
      if (pick.kind === 'bastionPlot' && this.base.unlocked && this.activeMapId === 'vg') {
        this.openBaseModal('keep');
        return;
      }
      if (pick.kind === 'ground') {
        this.pendingMapTarget = null;
        this.setMapWalkDestination(
          Math.max(1, Math.min(def.w - 2, pick.gx)),
          Math.max(1, Math.min(def.h - 2, pick.gz))
        );
      }
      return;
    }

    if (this.mode === 'world') {
      if (pick.kind === 'city') {
        this.selectedSiteIdx = null;
        this.route = [];
        this.sel = pick.index;
        const c = CITIES[pick.index];
        const dist = Math.hypot(this.WP.x - c.ex, this.WP.y - c.ey);
        sfx.click();
        if (dist <= 6.5) {
          this.worldWalkTarget = null;
          this.trav = 0;
          if (this.canEnterCity(c)) {
            if (this.cur !== pick.index) this.advanceDays(1, `March to ${c.n}`);
            this.cur = pick.index;
            this.arrive(c);
          } else {
            this.say(`${c.n} (${this.cityStatusLabel(c)}).`);
            this.emit();
          }
        } else {
          this.worldWalkTarget = { x: c.ex, y: c.ey, arriveCityIdx: pick.index };
          this.trav = 1;
          this.say(`Riding to ${c.n}...`);
          this.emit();
        }
      } else if (pick.kind === 'site') {
        this.route = [];
        this.selectedSiteIdx = pick.index;
        const s = KINGDOM_SITES[pick.index];
        const sx = s.x + s.w / 2;
        const sy = s.y + s.h / 2;
        sfx.click();
        if (Math.hypot(this.WP.x - sx, this.WP.y - sy) <= 6.5) {
          this.worldWalkTarget = null;
          this.trav = 0;
          this.openSiteModal(pick.index);
        } else {
          this.worldWalkTarget = { x: sx, y: sy, arriveSiteIdx: pick.index };
          this.trav = 1;
          this.say(`Riding to ${s.n}...`);
          this.emit();
        }
      } else if (pick.kind === 'dailyBoss') {
        const db = DAILY_BOSSES.find((b) => b.id === pick.id);
        if (!db) return;
        this.route = [];
        sfx.click();
        if (Math.hypot(this.WP.x - db.wx, this.WP.y - db.wy) <= 7.0) {
          this.worldWalkTarget = null;
          this.trav = 0;
          this.challengeDailyBoss(db.id);
        } else {
          this.worldWalkTarget = { x: db.wx, y: db.wy, arriveDailyId: db.id };
          this.trav = 1;
          this.say(`Riding to Daily Province Boss: ${db.name}...`);
          this.emit();
        }
      } else if (pick.kind === 'worldEvent') {
        const ev = this.worldEvents.find((e) => e.id === pick.id);
        if (!ev) return;
        this.route = [];
        sfx.click();
        if (Math.hypot(this.WP.x - ev.wx, this.WP.y - ev.wy) <= 7.0) {
          this.worldWalkTarget = null;
          this.trav = 0;
          this.interactWorldEvent(ev.id);
        } else {
          this.worldWalkTarget = { x: ev.wx, y: ev.wy, arriveEventId: ev.id };
          this.trav = 1;
          this.say(`Moving to ${ev.title}...`);
          this.emit();
        }
      } else if (pick.kind === 'worldFeature') {
        const wf = WORLD_SPECIAL_BUILDINGS.find((f) => f.id === pick.id);
        if (!wf) return;
        this.route = [];
        sfx.click();
        if (Math.hypot(this.WP.x - wf.wx, this.WP.y - wf.wy) <= 7.5) {
          this.worldWalkTarget = null;
          this.trav = 0;
          if (pick.featureKind === 'tower') {
            if (this.isTowerUnlocked()) this.openTowerModal();
            else {
              this.say('Abyssal Tower & Well unlocks after clearing Karrowgate Keep & reaching Rank 3.');
              this.emit();
            }
          } else {
            this.openDungeonModal(pick.targetId);
          }
        } else {
          this.worldWalkTarget = {
            x: wf.wx,
            y: wf.wy,
            arriveSpecial: { id: pick.id, featureKind: pick.featureKind, targetId: pick.targetId },
          };
          this.trav = 1;
          this.say(`Riding to ${wf.name}...`);
          this.emit();
        }
      } else if (pick.kind === 'worldGround') {
        this.route = [];
        this.selectedSiteIdx = null;
        this.worldWalkTarget = { x: pick.wx, y: pick.wy };
        this.trav = 1;
        sfx.click();
        this.emit();
      }
      return;
    }

    if (this.mode === 'battle' && this.BF) {
      const B = this.BF;
      if (pick.kind === 'battleObject') {
        this.triggerBattleObject(pick.id);
        return;
      }
      if (B.turnPhase !== 'player_select') {
        this.say('Wait for an ally turn!', true);
        return;
      }
      const active = this.getActiveBattleUnit();
      if (!active || active.team !== 'p') return;

      if (pick.kind === 'battleSquad') {
        const sq = B.sq.find((s) => s.id === pick.id && (s.mem > 0 || (s.bonePileTimer || 0) > 0) && !s.gone);
        if (!sq) return;
        if (sq.team === 'p') {
          B.sel = sq;
          sfx.click();
          this.emit();
          return;
        }
        if (B.playerSubMode === 'skill' && B.pendingSkillSlot !== null) {
          this.castBattleSkillSlot(B.pendingSkillSlot, sq.gridCol, sq.gridRow);
          return;
        }
        const rg = this.getSquadAttackRange(active);
        if (this.gridCheb(active, sq) <= rg) {
          this.executeBasicAttack(active, sq, B.rallyPips >= 2);
          return;
        }
        if (!active.turnMoved) {
          const moves = this.computeMoveTiles(active);
          const reachableAdj = moves.filter(
            (m) => Math.max(Math.abs(m.col - sq.gridCol), Math.abs(m.row - sq.gridRow)) <= rg
          );
          if (reachableAdj.length > 0) {
            const best = reachableAdj.sort(
              (a, b) => this.gridManh(active.gridCol, active.gridRow, a.col, a.row) - this.gridManh(active.gridCol, active.gridRow, b.col, b.row)
            )[0];
            this.executePlayerMove(active, best.col, best.row);
            this.executeBasicAttack(active, sq, B.rallyPips >= 2);
            return;
          }
        }
        this.say(`${sq.n} is out of reach—Move closer first!`, true);
        return;
      }

      if (pick.kind === 'battleTile') {
        const { col, row } = pick;
        B.selectedTile = { col, row };
        if (B.playerSubMode === 'skill' && B.pendingSkillSlot !== null) {
          this.castBattleSkillSlot(B.pendingSkillSlot, col, row);
          return;
        }
        const foeOnTile = B.sq.find(
          (e) => e.team === 'e' && (e.mem > 0 || (e.bonePileTimer || 0) > 0) && e.gridCol === col && e.gridRow === row
        );
        if (foeOnTile) {
          const rg = this.getSquadAttackRange(active);
          if (this.gridCheb(active, foeOnTile) <= rg) {
            this.executeBasicAttack(active, foeOnTile, B.rallyPips >= 2);
            return;
          }
          if (!active.turnMoved) {
            const moves = this.computeMoveTiles(active);
            const adj = moves.filter(
              (m) => Math.max(Math.abs(m.col - foeOnTile.gridCol), Math.abs(m.row - foeOnTile.gridRow)) <= rg
            );
            if (adj.length > 0) {
              this.executePlayerMove(active, adj[0].col, adj[0].row);
              this.executeBasicAttack(active, foeOnTile, B.rallyPips >= 2);
              return;
            }
          }
          this.say(`${foeOnTile.n} is out of attack range.`, true);
          return;
        }
        const canMove = B.moveTiles.some((m) => m.col === col && m.row === row);
        if (canMove && !active.turnMoved) {
          this.executePlayerMove(active, col, row);
          return;
        }
      }

      if (pick.kind === 'battlePoi') {
        const poi = B.pois.find((p) => p.id === pick.id);
        if (poi) {
          const pCol = Math.round((poi.bx - 45) / 38);
          const pRow = Math.round((poi.by - 51) / 28);
          if (B.moveTiles.some((m) => m.col === pCol && m.row === pRow) && !active.turnMoved) {
            this.executePlayerMove(active, pCol, pRow);
          }
        }
      }
    }
  }

  // ---- Minimap Renderer & Click-to-Walk ----
  drawMinimap(canvas: HTMLCanvasElement) {
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    ctx.imageSmoothingEnabled = false;
    const cw = canvas.width;
    const ch = canvas.height;
    ctx.clearRect(0, 0, cw, ch);

    if (this.mode === 'map') {
      const def = LEVEL_MAPS[this.activeMapId];
      const sx = cw / def.w;
      const sz = ch / def.h;
      const tileColors: Record<string, string> = {
        G: '#3b3129',
        R: '#705a44',
        C: '#585256',
        W: '#1a3147',
        B: '#6b4728',
        M: '#2d221d',
        S: '#95a5b2',
        F: '#21241c',
        K: '#484348',
        E: '#5c3c22',
        D: '#3f4029',
        A: '#9e825a',
        N: '#c7a96f',
      };
      for (let z = 0; z < def.h; z++) {
        for (let x = 0; x < def.w; x++) {
          const tk = def.tiles[z][x];
          ctx.fillStyle = tileColors[tk] || '#3b3129';
          ctx.fillRect(Math.floor(x * sx), Math.floor(z * sz), Math.ceil(sx), Math.ceil(sz));
          const elev = def.elevations?.[z]?.[x] || 0;
          if (elev > 0 && tk !== 'A') {
            ctx.fillStyle = elev >= 2 ? 'rgba(255,245,220,0.16)' : 'rgba(255,245,220,0.08)';
            ctx.fillRect(Math.floor(x * sx), Math.floor(z * sz), Math.ceil(sx), Math.ceil(sz));
          }
        }
      }

      // Structures
      ctx.fillStyle = '#d4c3a3';
      def.structures.forEach((st) => {
        ctx.fillRect(Math.round(st.x * sx) - 2, Math.round(st.z * sz) - 2, 5, 5);
      });

      // Gates
      def.gates.forEach((gt) => {
        ctx.fillStyle = '#5ee0ff';
        ctx.fillRect(Math.round(gt.x * sx) - 2, Math.round(gt.z * sz) - 2, 5, 5);
      });

      // Chests
      def.chests.forEach((c) => {
        if (this.openedChests.includes(c.id)) return;
        const cx = Math.round(c.x * sx);
        const cz = Math.round(c.z * sz);
        ctx.fillStyle = '#151114';
        ctx.fillRect(cx - 3, cz - 3, 6, 6);
        ctx.fillStyle = '#f2c14e';
        ctx.fillRect(cx - 2, cz - 2, 4, 4);
      });

      // Map POIs (Shrines, Lookouts, Caches, Chaos Rifts, Switches, Field Camps)
      def.mapPois.forEach((poi) => {
        if (this.resolvedMapPois.includes(poi.id)) return;
        const px = Math.round(poi.x * sx);
        const pz = Math.round(poi.z * sz);
        ctx.fillStyle =
          poi.kind === 'shrine'
            ? '#52e0ff'
            : poi.kind === 'lookout'
            ? '#ffd24a'
            : poi.kind === 'rift'
            ? '#d948ff'
            : poi.kind === 'switch'
            ? '#fbbf24'
            : poi.kind === 'camp'
            ? '#4ade80'
            : '#86efac';
        ctx.fillRect(px - 2, pz - 2, 4, 4);
      });

      // Ambushes revealed when Lookout Tower was surveyed
      if (this.revealedMinimapMaps.includes(this.activeMapId)) {
        def.ambushes.forEach((amb) => {
          if (this.triggeredAmbushes.includes(amb.id)) return;
          const ax = Math.round(amb.x * sx);
          const az = Math.round(amb.z * sz);
          ctx.strokeStyle = '#ff4438';
          ctx.lineWidth = 1;
          ctx.strokeRect(ax - 4, az - 4, 8, 8);
        });
      }

      // Live Skirmish Props (Nests, Totems, Barrels, Harbor Cannons)
      this.liveMapProps.forEach((pr) => {
        if (pr.resolved) return;
        const px = Math.round(pr.x * sx);
        const pz = Math.round(pr.z * sz);
        ctx.fillStyle = pr.kind === 'barrel' ? '#ff7847' : pr.kind === 'cannon' ? '#ffd24a' : pr.kind === 'totem' ? '#5eead4' : '#a855f7';
        ctx.fillRect(px - 2, pz - 2, 5, 5);
      });

      // Set-piece Enemies
      def.enemies.forEach((en) => {
        if (en.skirmish || this.defeatedEnemies.includes(en.id)) return;
        const pos = this.mapEnemyPos.get(en.id);
        const ex = Math.round((pos?.x ?? en.x) * sx);
        const ez = Math.round((pos?.z ?? en.z) * sz);
        const r = en.boss ? 4 : 3;
        ctx.fillStyle = '#151114';
        ctx.beginPath();
        ctx.arc(ex, ez, r + 1, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = en.boss ? '#ff3a30' : '#ff6f59';
        ctx.beginPath();
        ctx.arc(ex, ez, r, 0, Math.PI * 2);
        ctx.fill();
      });

      // Live Skirmish Enemies
      this.liveMapEnemies.forEach((le) => {
        if (le.hp <= 0 && le.bonePileTimer <= 0) return;
        const ex = Math.round(le.x * sx);
        const ez = Math.round(le.z * sz);
        ctx.fillStyle = le.bonePileTimer > 0 ? '#cbd5e1' : le.elite ? '#ff9838' : '#f43f5e';
        ctx.beginPath();
        ctx.arc(ex, ez, le.elite ? 3.5 : 2.5, 0, Math.PI * 2);
        ctx.fill();
      });

      // NPCs
      def.npcs.forEach((npc) => {
        const nx = Math.round(npc.x * sx);
        const nz = Math.round(npc.z * sz);
        ctx.fillStyle = '#57d4ff';
        ctx.fillRect(nx - 2, nz - 2, 4, 4);
        if (npc.questMark && !this.resolvedNpcs.includes(npc.id)) {
          drawBitmapText(ctx, npc.questMark, nx, nz - 9, npc.questMark === '!' ? '#ff4238' : '#ffd24a', 1, {
            align: 'center',
            shadow: '#000',
          });
        }
      });

      // A* Path Breadcrumbs + Target
      if (this.mapWalkPath.length > 0) {
        ctx.fillStyle = 'rgba(100, 232, 255, 0.75)';
        this.mapWalkPath.forEach((pt, idx) => {
          if (idx % 2 === 0 || idx === this.mapWalkPath.length - 1) {
            ctx.fillRect(Math.round(pt.x * sx) - 1, Math.round(pt.z * sz) - 1, 2, 2);
          }
        });
      }
      if (this.mapWalkTarget) {
        ctx.strokeStyle = '#64e8ff';
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        ctx.arc(this.mapWalkTarget.x * sx, this.mapWalkTarget.z * sz, 4, 0, Math.PI * 2);
        ctx.stroke();
      }

      // Hero Dot
      const hx = Math.round(this.mapHero.x * sx);
      const hz = Math.round(this.mapHero.z * sz);
      ctx.fillStyle = '#ffffff';
      ctx.beginPath();
      ctx.arc(hx, hz, 4.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#3a8ae0';
      ctx.beginPath();
      ctx.arc(hx, hz, 3, 0, Math.PI * 2);
      ctx.fill();
    } else if (this.mode === 'world') {
      const sx = cw / WW;
      const sy = ch / WH;
      const MC: Record<string, string> = {
        '.': '#3b3129',
        t: '#21241c',
        m: '#4a4956',
        '~': '#182c40',
        s: '#736250',
        r: '#705a44',
        C: '#585256',
        W: '#6b656a',
        U: '#4b464a',
        G: '#705a44',
        f: '#635838',
        b: '#5c3c22',
        d: '#695846',
        w: '#3f4029',
        h: '#453b2f',
      };
      for (let y = 0; y < WH; y += 2) {
        for (let x = 0; x < WW; x += 2) {
          ctx.fillStyle = MC[this.WM[y][x]] || '#3b3129';
          ctx.fillRect(Math.floor(x * sx), Math.floor(y * sy), Math.ceil(sx * 2), Math.ceil(sy * 2));
        }
      }
      KINGDOM_SITES.forEach((s, idx) => {
        const st = this.getSiteStatus(idx);
        ctx.fillStyle = st === 'enemy' ? '#ff5244' : st === 'threat' ? '#f2c14e' : '#7ae388';
        ctx.fillRect(Math.round(s.x * sx), Math.round(s.y * sy), 4, 4);
      });
      DAILY_BOSSES.forEach((db) => {
        if (!this.isDailyBossUnlocked(db.id) || this.isDailyBossDefeatedToday(db.id)) return;
        ctx.fillStyle = '#d948ff';
        ctx.fillRect(Math.round(db.wx * sx) - 2, Math.round(db.wy * sy) - 2, 5, 5);
      });
      WORLD_SPECIAL_BUILDINGS.forEach((wf) => {
        ctx.fillStyle = wf.kind === 'tower' ? '#d88aff' : '#64d2ff';
        ctx.fillRect(Math.round(wf.wx * sx) - 2, Math.round(wf.wy * sy) - 2, 5, 5);
      });
      this.worldEvents.forEach((ev) => {
        ctx.fillStyle = ev.kind === 'caravan' ? '#6be0ff' : '#ff6a3a';
        ctx.fillRect(Math.round(ev.wx * sx) - 2, Math.round(ev.wy * sy) - 2, 4, 4);
      });
      PROVINCE_BORDERS.forEach((reg) => {
        ctx.strokeStyle = reg.color;
        ctx.lineWidth = 1;
        ctx.beginPath();
        reg.points.forEach((pt, idx) => {
          const rx = pt[0] * sx;
          const ry = pt[1] * sy;
          if (idx === 0) ctx.moveTo(rx, ry);
          else ctx.lineTo(rx, ry);
        });
        ctx.stroke();
      });
      CITIES.forEach((c) => {
        ctx.fillStyle = c.lock ? '#aaa' : c.cap ? '#4a8aff' : c.siege ? '#e2604d' : '#f2c14e';
        ctx.fillRect(Math.round(c.x * sx), Math.round(c.y * sy), Math.max(4, Math.round(c.w * sx)), Math.max(4, Math.round(c.h * sy)));
      });
      ctx.fillStyle = '#fff';
      ctx.fillRect(Math.round(this.WP.x * sx) - 2, Math.round(this.WP.y * sy) - 2, 5, 5);
    }
  }

  handleMinimapClick(normX: number, normY: number) {
    if (this.mode === 'map') {
      const def = LEVEL_MAPS[this.activeMapId];
      const gx = Math.max(1, Math.min(def.w - 2, normX * def.w));
      const gz = Math.max(1, Math.min(def.h - 2, normY * def.h));
      this.pendingMapTarget = null;
      this.setMapWalkDestination(gx, gz);
      sfx.click();
    } else if (this.mode === 'world') {
      const wx = Math.max(2, Math.min(WW - 3, normX * WW));
      const wy = Math.max(2, Math.min(WH - 3, normY * WH));
      this.route = [];
      this.selectedSiteIdx = null;
      this.worldWalkTarget = { x: wx, y: wy };
      this.trav = 1;
      sfx.click();
      this.emit();
    }
  }

  // ---- Save / Load / Reset ----
  hasSave(): boolean {
    try {
      return !!localStorage.getItem(SK);
    } catch {
      return false;
    }
  }

  save() {
    if (this.mode !== 'map' && this.mode !== 'world') return;
    try {
      localStorage.setItem(
        SK,
        JSON.stringify({
          v: 5,
          FL: this.FL,
          P: { ...this.P },
          L: this.LOCKED,
          PT: this.PARTY,
          SF: this.seenFoes,
          SG: this.seenGear,
          um: this.unlockedMaps,
          cm: this.clearedMaps,
          de: this.defeatedEnemies,
          oc: this.openedChests,
          rn: this.resolvedNpcs,
          ta: this.triggeredAmbushes,
          mp: this.resolvedMapPois,
          rm: this.revealedMinimapMaps,
          base: this.base,
          bp: this.bastionPlots,
          sites: this.clearedSites,
          ss: this.siteStates,
          we: this.worldEvents,
          dc: this.dungeonClears,
          tf: this.towerFloor,
          tcm: this.towerClearedMax,
          tac: this.towerAutoClimb,
          te: this.towerUnlockedEchoes,
          tfr: this.towerFirstClearRp,
          dw: this.dailyWins,
          clp: this.claimedLevelRp,
          pab: this.prefAutoBattle,
          phs: this.prefHoldSkill,
          psp: this.prefSpeed,
          stut: this.seenTutorials,
          mst: this.mapStance,
          ar: this.mode === 'map' ? this.activeMapId : null,
          wc: this.cur,
        })
      );
    } catch {
      this.SVOK = false;
    }
  }

  load() {
    try {
      const raw = localStorage.getItem(SK);
      if (!raw) return;
      const d = JSON.parse(raw);
      this.FL = d.FL || {};
      const baseP = this.createInitialPlayer();
      const rawEq = d.P?.eq || {};
      const hasSavedSlots = !!d.P?.slotLevels;
      const loadedSlotLevels: Record<EquipSlotKey, number> = {
        w: Math.max(0, Math.min(SLOT_UPGRADE_MAX, d.P?.slotLevels?.w ?? 0)),
        h: Math.max(0, Math.min(SLOT_UPGRADE_MAX, d.P?.slotLevels?.h ?? 0)),
        a: Math.max(0, Math.min(SLOT_UPGRADE_MAX, d.P?.slotLevels?.a ?? 0)),
        c: Math.max(0, Math.min(SLOT_UPGRADE_MAX, d.P?.slotLevels?.c ?? 0)),
        c2: Math.max(0, Math.min(SLOT_UPGRADE_MAX, d.P?.slotLevels?.c2 ?? 0)),
      };
      this.P = {
        ...baseP,
        ...d.P,
        element: d.P?.element || baseP.element,
        unlockedSkills: Array.isArray(d.P?.unlockedSkills) ? d.P.unlockedSkills : baseP.unlockedSkills,
        equippedSkills: Array.isArray(d.P?.equippedSkills) && d.P.equippedSkills.length === 3 ? d.P.equippedSkills : baseP.equippedSkills,
        materials: d.P?.materials && typeof d.P.materials === 'object' ? d.P.materials : {},
        fireFlask: d.P?.fireFlask ?? 1,
        hasteDraught: d.P?.hasteDraught ?? 0,
        timber: d.P?.timber ?? 10,
        ore: d.P?.ore ?? d.P?.scrap ?? 0,
        callSeals: d.P?.callSeals ?? 1,
        catalysts: d.P?.catalysts ?? 0,
        ultCharge: Math.max(0, Math.min(100, d.P?.ultCharge ?? 0)),
        calDay: Math.max(1, d.P?.calDay ?? 1),
        eq: {
          w: rawEq.w || null,
          h: rawEq.h || null,
          a: rawEq.a || null,
          c: rawEq.c || null,
          c2: rawEq.c2 || null,
        },
        slotLevels: loadedSlotLevels,
        tr: { ...baseP.tr, ...(d.P?.tr || {}) },
        troopStars: { ...baseP.troopStars, ...(d.P?.troopStars || {}) },
        troopShards: { ...baseP.troopShards, ...(d.P?.troopShards || {}) },
        unlockedTroops: { ...baseP.unlockedTroops, ...(d.P?.unlockedTroops || {}) },
        troopRows: { ...baseP.troopRows, ...(d.P?.troopRows || {}) },
      };
      if (!hasSavedSlots) {
        (['w', 'h', 'a', 'c', 'c2'] as EquipSlotKey[]).forEach((s) => {
          const legUpg = Math.max(0, Math.min(SLOT_UPGRADE_MAX, rawEq[s]?.upgrade || 0));
          if (legUpg > 0) {
            this.P.slotLevels[s] = legUpg;
            const bonus = getSlotStatBonus(s, legUpg);
            if (s !== 'c2' || this.P.rk >= 3) {
              this.P.atk = Math.max(1, this.P.atk + (bonus.atk || 0) - legUpg);
              this.P.max = Math.max(10, this.P.max + (bonus.hp || 0) - legUpg);
              this.P.hp = Math.min(this.P.max, this.P.hp);
            }
          }
        });
      }
      this.LOCKED = [];
      this.PARTY = [];
      this.seenFoes = Array.isArray(d.SF) ? d.SF : [];
      this.seenGear = Array.isArray(d.SG) ? d.SG : [];
      this.unlockedMaps = Array.isArray(d.um) ? d.um : ['vg'];
      this.clearedMaps = Array.isArray(d.cm) ? d.cm : [];
      this.defeatedEnemies = Array.isArray(d.de) ? d.de : [];
      this.openedChests = Array.isArray(d.oc) ? d.oc : [];
      this.resolvedNpcs = Array.isArray(d.rn) ? d.rn : [];
      this.triggeredAmbushes = Array.isArray(d.ta) ? d.ta : [];
      this.resolvedMapPois = Array.isArray(d.mp) ? d.mp : [];
      this.revealedMinimapMaps = Array.isArray(d.rm) ? d.rm : [];
      this.base = { ...this.createInitialBase(), ...(d.base || {}) };
      this.bastionPlots = { ...makeBastionPlotMap(), ...(d.bp || {}) };
      this.clearedSites = Array.isArray(d.sites) ? d.sites : [];
      this.siteStates = d.ss && typeof d.ss === 'object' ? d.ss : {};
      this.worldEvents = Array.isArray(d.we) ? d.we : [];
      this.dungeonClears = d.dc && typeof d.dc === 'object' ? d.dc : {};
      this.towerFloor = Math.max(1, d.tf ?? 1);
      this.towerClearedMax = Math.max(0, d.tcm ?? 0);
      this.towerAutoClimb = !!d.tac;
      this.towerUnlockedEchoes = Array.isArray(d.te) ? d.te : [];
      this.towerFirstClearRp = Array.isArray(d.tfr) ? d.tfr : [];
      this.dailyWins = d.dw && typeof d.dw === 'object' ? d.dw : {};
      this.claimedLevelRp = Array.isArray(d.clp) ? d.clp : [];
      this.prefAutoBattle = !!d.pab;
      this.prefHoldSkill = !!d.phs;
      this.prefSpeed = d.psp === 3 ? 3 : d.psp === 2 ? 2 : 1;
      this.seenTutorials = Array.isArray(d.stut) ? d.stut : [];
      this.mapStance = d.mst === 'charge' || d.mst === 'guard' || d.mst === 'volley' ? d.mst : 'follow';
      this.selectedSiteIdx = null;
      this.siteModalIdx = null;
      this.dungeonModalId = null;
      this.towerModalOpen = false;
      this.inventoryOpen = false;
      this.directoryOpen = false;
      this.activeTutorialId = null;
      this.pendingBattle = null;

      this.syncCodexFromState();
      this.syncWorldState();
      this.cur = this.sel = typeof d.wc === 'number' ? d.wc : 8;
      if (d.ar && LEVEL_MAPS[d.ar as MapId]) {
        this.enterMap(d.ar as MapId, true);
      } else {
        this.mode = 'world';
        this.WP.x = CITIES[this.cur].ex;
        this.WP.y = CITIES[this.cur].ey;
      }
      this.look();
      this.unlockCompanionIfDue();
      sfx.click();
      this.pushToast('Campaign Loaded', `${formatCalendarDay(this.P.calDay)} · ${this.activeMapId ? LEVEL_MAPS[this.activeMapId].name : 'Kingdom Map'}`, 'banner', 'info');
      this.say('Game loaded.');
      this.emit();
    } catch {
      this.say('The save could not be loaded.');
    }
  }

  manualSave() {
    if (this.mode !== 'map' && this.mode !== 'world') {
      this.say('Finish battle before saving.');
      return;
    }
    this.save();
    sfx.click();
    this.pushToast('Game Saved', this.SVOK ? 'Saved to browser' : 'Storage unavailable', 'banner', 'good');
  }

  resetGame() {
    try {
      localStorage.removeItem(SK);
    } catch {
      // ignore
    }
    this.FL = {};
    this.seenFoes = [];
    this.seenGear = [];
    this.P = this.createInitialPlayer();
    this.PARTY = [];
    this.LOCKED = [];
    this.unlockedMaps = ['vg'];
    this.clearedMaps = [];
    this.defeatedEnemies = [];
    this.openedChests = [];
    this.resolvedNpcs = [];
    this.triggeredAmbushes = [];
    this.resolvedMapPois = [];
    this.revealedMinimapMaps = [];
    this.base = this.createInitialBase();
    this.bastionPlots = makeBastionPlotMap();
    this.clearedSites = [];
    this.siteStates = {};
    this.worldEvents = [];
    this.dungeonClears = {};
    this.towerFloor = 1;
    this.towerClearedMax = 0;
    this.towerAutoClimb = false;
    this.towerUnlockedEchoes = [];
    this.towerFirstClearRp = [];
    this.dailyWins = {};
    this.claimedLevelRp = [];
    this.selectedSiteIdx = null;
    this.siteModalIdx = null;
    this.dungeonModalId = null;
    this.towerModalOpen = false;
    this.pendingBattle = null;
    this.preBattlePreview = null;
    this.preBattleAction = null;
    this.skillCallout = null;
    this.edgeFlash = null;
    this.BF = null;
    this.foe = null;
    this.SHOP = null;
    this.activeDialog = null;
    this.baseModalOpen = false;
    this.inventoryOpen = false;
    this.directoryOpen = false;
    this.activeTutorialId = null;
    this.seenTutorials = [];
    this.lootFlashes = [];
    this.toasts = [];
    this.trav = 0;
    this.cur = 8;
    this.sel = 8;
    this.syncWorldState();
    this.mode = 'intro';
    this.say('Press any key or tap the screen to begin your defense of Brindle Hollow.');
    this.emit();
  }

  continueExploringAfterVictory() {
    this.mode = 'world';
    this.say('Chapter 2 Triumph! Archlich Morvath & General Gelthrax fell! Climb the Abyssal Tower, slay Daily Province Bosses, or defend Kingdom settlements.');
    this.emit();
  }

  private getWorldRegionStats(): Record<string, { liberated: number; total: number; pct: number }> {
    const out: Record<string, { liberated: number; total: number; pct: number }> = {};
    PROVINCE_BORDERS.forEach((reg) => {
      let total = 0;
      let lib = 0;
      CITIES.forEach((c) => {
        if (getRegionAtWorld(c.ex, c.ey).id === reg.id) {
          total += 2;
          if (c.cap || (c.area ? this.clearedMaps.includes(c.area as MapId) : !c.lock && !c.siege)) lib += 2;
        }
      });
      KINGDOM_SITES.forEach((s, idx) => {
        if (getRegionAtWorld(s.x + s.w / 2, s.y + s.h / 2).id === reg.id) {
          total += 1;
          if (this.getSiteStatus(idx) === 'allied') lib += 1;
        }
      });
      if (total === 0) {
        total = 1;
        lib = reg.id === 'crownhold_heartland' ? 1 : 0;
      }
      out[reg.id] = { liberated: lib, total, pct: Math.min(100, Math.round((lib / total) * 100)) };
    });
    return out;
  }

  // ---- Snapshot for React UI ----
  getSnapshot(): GameSnapshot {
    if (this.snapshotCache) return this.snapshotCache;

    const questsDef = [
      { n: 'Prologue I: Hold Brindle Hollow', lv: 2, recPwr: 55, t: 1, a: () => true, d: () => this.clearedMaps.includes('vg'), h: () => 'Defeat Warchief Dren in Brindle Hollow to unlock Brindle Bastion & Watchtower Ruins.' },
      { n: 'Prologue II: Reclaim Reedwater Dam', lv: 4, recPwr: 85, t: 1, a: () => this.clearedMaps.includes('vg'), d: () => this.clearedMaps.includes('hv'), h: () => 'Drive out the Fractured Warlords & Mire Slimes at Reedwater Dam.' },
      { n: 'Prologue III: Karrowgate Outskirts', lv: 5, recPwr: 110, t: 1, a: () => this.clearedMaps.includes('hv'), d: () => this.clearedMaps.includes('tw_out'), h: () => 'Break the Warlord-Slime palisades at Karrowgate Outskirts.' },
      { n: 'Prologue IV: Captain Gloomgel (Veyl-Mire)', lv: 7, recPwr: 145, t: 1, a: () => this.clearedMaps.includes('tw_out'), d: () => this.clearedMaps.includes('tw_keep'), h: () => 'Defeat Captain Gloomgel at Karrowgate Keep to unlock Class Ascension & Chapter 1.' },
      { n: 'Chapter 1.1: Stage-1 Class Ascension', lv: 7, recPwr: 145, t: 2, a: () => this.canAscend() || !!this.P.ascension, d: () => !!this.P.ascension, h: () => 'Open Gear (E) to choose one of 2 Tier-1 Class Ascensions for your hero.' },
      { n: 'Chapter 1 Finale: Liberate Aqualis Coast (Vex)', lv: 10, recPwr: 215, t: 1, a: () => true, d: () => this.clearedMaps.includes('aq'), h: () => (!this.clearedMaps.includes('tw_keep') || this.P.rk < 3 ? 'Clear Prologue IV & reach Rank 3 to enter Aqualis Coast (Rank 4 capped until cleared).' : 'Defeat Commander Vex in Aqualis Province to lift the Rank 3 cap & enter Ch.2!') },
      { n: 'Chapter 2: Greywatch Skeleton Citadel', lv: 12, recPwr: 270, t: 1, a: () => this.clearedMaps.includes('aq'), d: () => this.clearedMaps.includes('gw'), h: () => (this.P.rk < 4 ? 'Reach Rank 4 after liberating Aqualis to march into Greywatch Highlands.' : 'Shatter the Skeleton Legion and defeat Archlich Morvath & General Gelthrax!') },
      { n: 'Endgame: Abyssal Tower (100 Floors)', lv: 9, recPwr: 190, t: 2, a: () => this.isTowerUnlocked(), d: () => this.towerClearedMax >= 100, h: () => `Floor ${this.towerClearedMax}/100 cleared · Resources, Troop Call Seals & Trinity Echoes.` },
      { n: 'Stronghold: Build Brindle Bastion', lv: 4, recPwr: 100, t: 2, a: () => this.base.unlocked, d: () => this.base.keep >= 3 && this.base.forge >= 3 && this.base.barracks >= 3 && this.base.tavern >= 3, h: () => `Keep Lv ${this.base.keep} · Forge Lv ${this.base.forge} · Barracks Lv ${this.base.barracks} · Sanctuary Lv ${this.base.tavern}` },
    ];

    const quests: QuestView[] = questsDef
      .filter((q) => q.a())
      .map((q) => ({ name: q.n, lv: q.lv, recPwr: q.recPwr, optional: q.t === 2, done: q.d(), hint: q.h() }));

    const dc: [() => string | number | undefined, Record<string, string>][] = [
      [() => this.FL.vgBuild, { fort: 'Brindle Bastion: Fortified Timber Palisades.', trade: 'Brindle Bastion: Chartered Trade Guild.' }],
      [() => this.FL.hvDam, { flushed: 'Reedwater: Flushed the upstream dam sluice.', saved: 'Reedwater: Preserved mill flour stores.' }],
      [() => this.FL.twoSiege, { archers: 'Karrowgate Outskirts: Lit signal braziers.', rescued: 'Karrowgate Outskirts: Rescued pinned knights.' }],
      [() => this.FL.twKeepPlan, { vanguard: 'Karrowgate Keep: Royal vanguard barrage.', militia: 'Karrowgate Keep: Armed citizen militia.' }],
      [() => this.FL.aqPlan, { fleet: 'Aqualis: Bombarded Iron Regency harbor fleet.', marines: 'Aqualis: Mustered exiled harbor lancers.' }],
      [() => this.FL.gwPlan, { salvo: 'Greywatch: Catapult salvo on General Gelthrax.', catapult: 'Greywatch: Deployed siege catapult.' }],
    ];
    const choiceHistory = dc.map(([f, m]) => (f() !== undefined ? m[String(f())] : undefined)).filter((x): x is string => Boolean(x));

    const prevRankXp = RN[this.P.rk - 1] || 0;
    const nextRankXp = RN[this.P.rk] || RN[RN.length - 1];
    const totalTroops = Object.values(this.P.tr).reduce((a, b) => a + b, 0);
    const selSq = this.BF?.sel;
    const selCity = CITIES[this.sel];
    const def = LEVEL_MAPS[this.activeMapId];
    const nearby = this.mode === 'map' ? this.findNearbyInteractable() : null;
    const heroPwr = this.calcHeroPwr();
    const companyPwr = this.calcCompanyPwr();

    const troopBonusLabel =
      this.base.barracks >= 3 ? '+22% Troop HP & +20% ATK' : this.base.barracks === 2 ? '+12% Troop HP & +10% ATK' : 'Base Troop Stats';

    const baseSnap: BaseSnapshot = {
      unlocked: this.base.unlocked,
      keep: this.base.keep,
      forge: this.base.forge,
      barracks: this.base.barracks,
      tavern: this.base.tavern,
      selectedNpc: this.base.selectedNpc,
      tributeReady: this.base.tributeReady,
      tributeReward: this.getTributeAmounts(),
      lyraHealReady: this.base.lyraHealReady,
      triageCost: this.triageCost(),
      blessingActive: this.base.blessingActive,
      forgeDiscountPct: this.base.forge >= 3 ? 20 : this.base.forge === 2 ? 10 : 0,
      troopBonusLabel,
      potionHealBonus: this.base.tavern >= 3 ? 14 : this.base.tavern === 2 ? 6 : 0,
      companionTalks: {
        sword: !!this.base.companionTalks.sword,
        ranger: !!this.base.companionTalks.ranger,
        mage: !!this.base.companionTalks.mage,
      },
      plots: { ...this.bastionPlots },
    };

    const allSites: WorldSiteSnapshot[] = KINGDOM_SITES.map((s, idx) => ({
      idx,
      name: s.n,
      kind: s.kind,
      lv: s.lv,
      minRank: s.minRank,
      recPwr: s.recPwr,
      faction: s.faction,
      status: this.getSiteStatus(idx),
      dailyGold: s.dailyGold,
      dailySup: s.dailySup,
      desc: s.desc,
      cleared: this.clearedSites.includes(idx),
      outerBurning: s.outerBurning,
    }));

    const selectedSite =
      this.mode === 'world' && this.selectedSiteIdx !== null && allSites[this.selectedSiteIdx]
        ? allSites[this.selectedSiteIdx]
        : null;

    const dailyBosses: DailyBossSnapshot[] = DAILY_BOSSES.map((b) => ({
      id: b.id,
      chapter: b.chapter,
      name: b.name,
      subtitle: b.subtitle,
      lv: b.lv,
      recPwr: b.recPwr,
      minRank: b.minRank,
      unlocked: this.isDailyBossUnlocked(b.id),
      defeatedToday: this.isDailyBossDefeatedToday(b.id),
      lore: b.lore,
      dropTableKey: b.dropTableKey,
    }));

    const areaName =
      this.mode === 'world'
        ? 'HD-2D Kingdom Map · Realm of Pixel'
        : this.mode === 'map'
        ? `${def.chapterLabel} · ${this.activeMapId === 'vg' && this.base.unlocked ? 'Brindle Bastion' : def.name}`
        : this.mode === 'battle_load'
        ? `Deploying · ${this.BF?.towerFloor ? `Abyssal Tower F${this.BF.towerFloor}` : this.BF?.dungeonWaveInfo ? `${this.BF.dungeonWaveInfo.name} W${this.BF.dungeonWaveInfo.wave}` : this.foe?.n || def.name}`
        : this.mode === 'battle'
        ? `Battle · ${this.BF?.isSparring ? 'Sparring Dummy Drill' : this.BF?.isBastionDefense ? 'Brindle Bastion Defense' : this.BF?.towerFloor ? `Abyssal Tower F${this.BF.towerFloor}` : this.BF?.dungeonWaveInfo ? `${this.BF.dungeonWaveInfo.name} (${this.BF.dungeonWaveInfo.wave}/${this.BF.dungeonWaveInfo.total})` : this.foe?.n || def.name}`
        : 'Pixel Ruins · HD-2D Tactics';

    const buffs: string[] = [];
    if (this.base.unlocked && this.base.barracks >= 2) buffs.push(`Barracks Lv ${this.base.barracks}: ${troopBonusLabel}`);
    if (this.base.unlocked && this.base.blessingActive) buffs.push(`Sanctuary Lv ${this.base.tavern}: Hero Blessing Ready`);
    if (this.FL[`nerf_${this.activeMapId}`]) buffs.push('Tactical Advantage: Commander Weakened');

    const nowMs = performance.now();
    this.snapshotCache = {
      mode: this.mode,
      areaId: this.activeMapId,
      areaName,
      calDay: this.P.calDay,
      calLabel: formatCalendarDay(this.P.calDay),
      player: {
        ...this.P,
        eq: { ...this.P.eq },
        slotLevels: { ...this.P.slotLevels },
        inv: [...this.P.inv],
        materials: { ...this.P.materials },
        unlockedSkills: [...this.P.unlockedSkills],
        equippedSkills: [...this.P.equippedSkills] as [string, string, string],
        tr: { ...this.P.tr },
        troopStars: { ...this.P.troopStars },
        troopShards: { ...this.P.troopShards },
        unlockedTroops: { ...this.P.unlockedTroops },
        troopRows: { ...this.P.troopRows },
      },
      party: [...this.PARTY],
      locked: [...this.LOCKED],
      flags: { ...this.FL },
      log: [...this.log],
      toasts: [...this.toasts],
      lootFlashes: [...this.lootFlashes],
      activeTutorialId: this.activeTutorialId,
      seenTutorials: [...this.seenTutorials],
      inventoryOpen: this.inventoryOpen,
      directoryOpen: this.directoryOpen,
      mapStance: this.mapStance,
      liveCombat:
        this.mode === 'map'
          ? {
              heroAtkCd: this.liveHeroAtkCd,
              heroDodgeCd: this.liveHeroDodgeCd,
              dodgeActive: this.liveHeroDodgeTimer > 0,
              switchCd: this.liveSwitchCd,
              tacticalCd: this.liveTacticalCd,
              sigCd: this.liveSigCd,
              warCryCd: this.liveWarCryCd,
              ultCharge: this.P.ultCharge,
              skillCds: [...this.liveSkillCds] as [number, number, number],
              enemiesAlive: this.liveMapEnemies.filter((e) => e.hp > 0 || e.bonePileTimer > 0).length,
              propsActive: this.liveMapProps.filter((p) => !p.resolved).length,
              nearbyProp: (() => {
                const pr = this.liveMapProps.find((p) => !p.resolved && Math.hypot(p.x - this.mapHero.x, p.z - this.mapHero.z) <= 3.2);
                return pr ? { id: pr.id, kind: pr.kind, name: pr.name } : null;
              })(),
            }
          : null,
      projectedMarkers: [...this.projectedMarkers],
      battle:
        this.mode === 'battle' && this.BF
          ? (() => {
              const baseCk = this.baseClassOfPlayer() || 'sword';
              const tact = TACTICAL_SKILLS[baseCk];
              const bMain = this.BF!.main;
              const active = this.getActiveBattleUnit();
              const queueItems = [
                ...(active ? [active] : []),
                ...this.BF.turnQueue
                  .map((id) => this.BF!.sq.find((s) => s.id === id && s.mem > 0 && !s.gone))
                  .filter((x): x is Squad => Boolean(x)),
              ].map((s) => ({
                id: s.id,
                name: s.n,
                key: s.hero ? this.P.k : s.k,
                team: s.team,
                hero: !!s.hero,
                boss: !!s.boss,
                staggered: (s.staggerTurns || 0) > 0,
                intent: s.intent,
              }));
              return {
                paused: this.BF.paused,
                autoBattle: this.BF.autoBattle,
                holdSkill: this.BF.holdSkill,
                speed: this.BF.speed,
                turnRound: this.BF.turnRound,
                turnPhase: this.BF.turnPhase,
                playerSubMode: this.BF.playerSubMode,
                pendingSkillSlot: this.BF.pendingSkillSlot,
                activeUnitId: this.BF.activeUnitId,
                activeUnitName: active?.n || this.P.cls || 'Hero',
                activeUnitTeam: active?.team || 'p',
                activeUnitIsHero: !!active?.hero,
                turnMoved: !!active?.turnMoved,
                rallyPips: this.BF.rallyPips,
                switchTurnCd: this.BF.switchTurnCd,
                skillConnectReady: !!this.BF.skillConnectReady,
                ultCharge: this.P.ultCharge,
                bossEnraged: !!bMain.enraged,
                turnQueue: queueItems.slice(0, 7),
                skcd: this.BF.skcd,
                skMaxCd: this.getHeroSkillSpec().cooldown,
                skillCds: [...this.BF.skillCds] as [number, number, number],
                skillTurnCds: [...this.BF.skillTurnCds] as [number, number, number],
                tacticalCd: this.BF.tacticalCd,
                tacticalTurnCd: this.BF.tacticalTurnCd,
                tacticalMaxCd: 2,
                tacticalName: tact.name,
                tacticalDesc: tact.desc,
                heroElement: this.P.element,
                synergies: [...this.BF.synergies],
                wavePendingCount: this.BF.waves ? this.BF.waves.filter((w) => !w.spawned).length : 0,
                battleElapsed: this.BF.battleElapsed,
                warCryCd: this.BF.warCryCd,
                warCryTurnCd: this.BF.warCryTurnCd,
                warCryTimer: this.BF.warCryTimer,
                hornTimer: this.BF.hornTimer,
                dungeonWaveInfo: this.BF.dungeonWaveInfo,
                towerFloor: this.BF.towerFloor,
                isSparring: this.BF.isSparring,
                sparringTimer: this.BF.sparringTimer,
                isBastionDefense: this.BF.isBastionDefense,
                selectedName: selSq && selSq.mem > 0 ? selSq.n : null,
                selectedHp: selSq ? Math.max(0, Math.round(selSq.hp)) : 0,
                selectedMaxHp: selSq ? selSq.hpEach * selSq.memMax : 0,
                selectedMem: selSq ? selSq.mem : 0,
                bossName: bMain.boss ? bMain.n : `${bMain.n} Skirmish`,
                bossTag: bMain.tag,
                bossShield: bMain.shield,
                bossMaxShield: bMain.maxShield,
                bossWeaknesses: [...bMain.weaknesses],
                bossGuard: bMain.guard,
                bossMaxGuard: bMain.maxGuard,
                bossStaggered: (bMain.staggerTurns || 0) > 0 || (bMain.staggerTimer || 0) > 0,
                targetIntent: bMain.intent,
                objects: this.BF.objects.map((o) => ({
                  id: o.id,
                  kind: o.kind,
                  name: o.name,
                  used: o.used,
                  cd: Math.ceil(o.cd),
                })),
                pois: this.BF.pois.map((p) => ({
                  id: p.id,
                  name: p.name,
                  buffText: p.buffText,
                  owner: p.owner,
                  progress: Math.round(p.progress),
                  consumed: p.consumed,
                })),
              };
            })()
          : null,
      battleLoad:
        this.mode === 'battle_load' && this.BF && this.queuedBattleOpts
          ? {
              title: this.foe?.n || 'Skirmish',
              subtitle: `${def.name} · ${this.BF.biome.toUpperCase()} Battlefield`,
              biome: this.BF.biome,
              progress: Math.min(100, Math.round((this.battleLoadTimer / this.battleLoadDuration) * 100)),
              playerPowerLabel: `${this.P.cls} · PWR ${companyPwr}`,
              enemyLabel: this.foe?.n || 'Enemy Pack',
              enemyLv: this.queuedBattleOpts.lv,
              buffs,
              pois: this.BF.pois.map((p) => ({ name: p.name, buffText: p.buffText, kind: p.kind })),
            }
          : null,
      mapHud:
        this.mode === 'map'
          ? {
              mapId: this.activeMapId,
              chapterLabel: def.chapterLabel,
              name: this.activeMapId === 'vg' && this.base.unlocked ? 'Brindle Bastion' : def.name,
              subtitle: this.activeMapId === 'vg' && this.base.unlocked ? 'Exiled Officer Stronghold · Upgradable Base' : def.subtitle,
              tier: def.tier,
              lvRange: def.lvRange,
              recPwr: def.recPwr,
              dungeonId: def.dungeonId,
              isHomeBase: this.activeMapId === 'vg' && this.base.unlocked,
              nearbyPrompt: nearby,
              enemiesRemaining: def.enemies.filter((e) => !this.defeatedEnemies.includes(e.id)).length,
              chestsRemaining: def.chests.filter((c) => !this.openedChests.includes(c.id)).length,
              poisRemaining: def.mapPois.filter((p) => !this.resolvedMapPois.includes(p.id)).length,
              revealedMinimap: this.revealedMinimapMaps.includes(this.activeMapId),
            }
          : null,
      activeDialog: this.activeDialog
        ? {
            npcId: this.activeDialog.id,
            name: this.activeDialog.name,
            role: this.activeDialog.role,
            line: this.activeDialog.talkLine,
            choicePrompt: this.activeDialog.choicePrompt,
            resolved: this.resolvedNpcs.includes(this.activeDialog.id),
            linearRp: this.activeDialog.linearRp,
            service: this.activeDialog.service,
            choices: this.activeDialog.choices?.map((c, index) => {
              const disabledReason = c.reqGold && this.P.gold < c.reqGold ? `Need ${c.reqGold}g` : c.reqSup && this.P.sup < c.reqSup ? `Need ${c.reqSup} Rat` : undefined;
              return {
                ...c,
                index,
                icon: this.guessChoiceIcon(c),
                disabled: !!disabledReason,
                disabledReason,
              };
            }),
          }
        : null,
      baseModalOpen: this.baseModalOpen,
      base: baseSnap,
      world:
        this.mode === 'world'
          ? (() => {
              const regionStats = this.getWorldRegionStats();
              const curReg = getRegionAtWorld(this.WP.x, this.WP.y);
              return {
                selectedCity: selCity.n,
                selectedStatus: this.cityStatusLabel(selCity),
                traveling: !!this.trav,
                canRide: !this.trav,
                canFastTravel: !this.trav && this.sel !== this.cur && this.canEnterCity(selCity),
                selectedSite,
                currentRegion: {
                  id: curReg.id,
                  label: curReg.label,
                  chapterLabel: curReg.chapterLabel,
                  color: curReg.color,
                  blightFaction: curReg.blightFaction,
                  liberationPct: regionStats[curReg.id]?.pct ?? 0,
                },
                regionStats,
              };
            })()
          : null,
      allSites,
      siteModalIdx: this.siteModalIdx,
      worldEvents: [...this.worldEvents],
      dailyBosses,
      dungeonModalId: this.dungeonModalId,
      towerModalOpen: this.towerModalOpen,
      towerUnlocked: this.isTowerUnlocked(),
      towerFloor: this.towerFloor,
      towerClearedMax: this.towerClearedMax,
      towerAutoClimb: this.towerAutoClimb,
      towerUnlockedEchoes: [...this.towerUnlockedEchoes],
      preBattlePreview: this.preBattlePreview ? { ...this.preBattlePreview } : null,
      skillCallout:
        this.skillCallout && this.skillCallout.expiresAt > nowMs
          ? { title: this.skillCallout.title, sub: this.skillCallout.sub, color: this.skillCallout.color, style: this.skillCallout.style }
          : null,
      ultCharge: this.P.ultCharge,
      ultimateDef: ULTIMATE_SKILLS[this.baseClassOfPlayer() || 'sword'],
      edgeFlash: this.edgeFlash && this.edgeFlash.alpha > 0.02 ? { ...this.edgeFlash } : null,
      shopKey: this.SHOP,
      hasSave: this.hasSave(),
      saveSupported: this.SVOK,
      quests,
      choiceHistory,
      rankName: RNM[this.P.rk - 1] || 'Marshal',
      nextRankXp,
      prevRankXp,
      nextLvXp: HERO_LV_XP(this.P.lv),
      totalTroops,
      troopWeightUsed: this.troopWeightUsed(),
      troopCapacity: this.troopCapacity(),
      heroPwr,
      companyPwr,
      canAscend: this.canAscend(),
      ascension: this.P.ascension || null,
      baseClass: this.baseClassOfPlayer(),
      heroElement: this.P.element,
      unlockedSkills: [...this.P.unlockedSkills],
      equippedSkills: [...this.P.equippedSkills] as [string, string, string],
      dungeonClears: { ...this.dungeonClears },
      defStat: this.totalDef(),
      critStat: this.totalCrit(),
      skillStat: this.totalSkl(),
      spdStat: this.totalSpd(),
      isPrologueTier: this.currentGearTier() === 0,
      seenFoes: [...this.seenFoes],
      seenGear: [...this.seenGear],
      menuSelected: this.MS,
    };
    return this.snapshotCache;
  }

  // ---- Offscreen & UI Inspector Canvas Renderers (48x48 Outlined Pixel Art) ----
  drawDecisionIconCanvas(canvas: HTMLCanvasElement, icon: DecisionIconKey) {
    const x = canvas.getContext('2d');
    if (!x) return;
    x.setTransform(1, 0, 0, 1, 0, 0);
    x.imageSmoothingEnabled = false;
    x.clearRect(0, 0, canvas.width, canvas.height);
    const size = Math.min(canvas.width, canvas.height);
    drawRows48(x, DECISION_ICONS[icon] || DECISION_ICONS.gold, DECISION_PAL[icon] || DECISION_PAL.gold, 0, 0, size);
  }

  drawCharCanvas(canvas: HTMLCanvasElement) {
    const x = canvas.getContext('2d');
    if (!x) return;
    x.setTransform(2, 0, 0, 2, 0, 0);
    x.imageSmoothingEnabled = false;
    const t = (Date.now() / 240) | 0;
    const frame: 0 | 1 = t % 2 === 0 ? 0 : 1;

    ['#1a1214', '#2a1a1a', '#3a2220', '#52302a'].forEach((q, i) => {
      x.fillStyle = q;
      x.fillRect(0, i * 40, 256, 40);
    });
    x.fillStyle = '#2a2622';
    x.fillRect(0, 154, 256, 38);
    x.fillStyle = '#3e352e';
    x.fillRect(0, 154, 256, 2);
    x.fillStyle = 'rgba(0,0,0,.45)';
    x.fillRect(84, 146, 88, 8);

    const k = encodeHeroSpriteKey(this.P.k, this.P.eq, false);
    const bob = Math.round(Math.sin(t * 0.7) * 2);
    drawSprite48(x, k, 80, 32 + bob, 96, frame);

    const slots: ['w' | 'h' | 'a' | 'c' | 'c2', string, number, number, number][] = [
      ['w', 'WEAPON', 10, 14, 58],
      ['h', 'HELMET', 10, 84, 58],
      ['a', 'ARMOR', 192, 6, 46],
      ['c', 'CHARM I', 192, 56, 46],
      ['c2', 'CHARM II', 192, 106, 46],
    ];

    slots.forEach(([s, lb, bx, by, bh]) => {
      const it = this.P.eq[s];
      const lockedC2 = s === 'c2' && this.P.rk < 3;
      const slotLv = this.P.slotLevels?.[s] || 0;
      const r = it ? this.tr(it) : 0;
      const col = it ? (r === 8 ? '#6a6a7a' : TC[r]) : lockedC2 ? '#784848' : '#4a3f38';
      x.fillStyle = '#181316';
      x.fillRect(bx, by, 54, bh);
      x.fillStyle = col;
      x.fillRect(bx, by, 54, 2);
      x.fillRect(bx, by + bh - 2, 54, 2);
      x.fillRect(bx, by, 2, bh);
      x.fillRect(bx + 52, by, 2, bh);
      const hdr = slotLv > 0 && !lockedC2 ? `${lb.slice(0, 5)} +${slotLv}` : lb;
      drawBitmapText(x, hdr, bx + 4, by + 3, slotLv > 0 && !lockedC2 ? '#f2c14e' : '#c8bfb2', 1, { shadow: false });
      if (it) {
        const iconScale = bh < 50 ? 1.5 : 2;
        const iconOff = bh < 50 ? 15 : 11;
        this.drawGearIcon(x, it, bx + iconOff, by + 11, iconScale);
        const aw = it.awakened ? '★' : '';
        drawBitmapText(x, `T${this.tierOf(it)} ${TN[r].slice(0, 4).toUpperCase()}${aw}`, bx + 4, by + bh - 10, col, 1, { shadow: false });
      } else if (lockedC2) {
        drawBitmapText(x, 'LOCK R3', bx + 6, by + Math.round(bh / 2) - 2, '#9e6262', 1, { shadow: false });
      } else {
        drawBitmapText(x, 'EMPTY', bx + 12, by + Math.round(bh / 2) - 2, '#5c4e46', 1, { shadow: false });
      }
    });

    this.drawLevelShield(x, this.P.lv, 62, 161, 1, { isHero: true });
    drawBitmapText(x, `PWR ${this.calcHeroPwr()} · ATK ${this.P.atk}`, 80, 161, '#f2c14e', 1);
    drawBitmapText(x, `HP ${this.P.max} · DEF ${this.totalDef()}`, 80, 174, '#eee', 1);
  }

  private drawLevelShield(
    x: CanvasRenderingContext2D,
    lv: number,
    px: number,
    py: number,
    scale = 1,
    opts?: { isHero?: boolean }
  ) {
    const face = opts?.isHero ? '#3468c8' : '#736f7d';
    const trim = opts?.isHero ? '#f2c14e' : '#c8c4d2';
    drawRows48(x, SHIELD_CREST, { o: '#10141c', b: trim, f: face, d: '#24222b' }, px, py, 16 * scale, { stripBoxFrame: false });
    drawBitmapText(x, String(lv), px + 8 * scale, py + 4 * scale, '#fff', scale, { align: 'center', shadow: '#000' });
  }

  drawFoePreviewCanvas(canvas: HTMLCanvasElement, foeKey: string, unlocked: boolean) {
    const x = canvas.getContext('2d');
    if (!x) return;
    x.setTransform(1, 0, 0, 1, 0, 0);
    x.imageSmoothingEnabled = false;
    x.clearRect(0, 0, canvas.width, canvas.height);
    x.fillStyle = '#181316';
    x.fillRect(0, 0, canvas.width, canvas.height);
    const size = Math.min(canvas.width, canvas.height) - 8;
    const offset = Math.round((canvas.width - size) / 2);
    drawSprite48(x, foeKey, offset, offset, size, 0, !unlocked);
  }

  drawSkillLogoCanvas(canvas: HTMLCanvasElement, skillOrClassKey: ClassKey | AscensionKey | string) {
    const x = canvas.getContext('2d');
    if (!x) return;
    x.setTransform(1, 0, 0, 1, 0, 0);
    x.imageSmoothingEnabled = false;
    x.clearRect(0, 0, canvas.width, canvas.height);
    x.fillStyle = '#120d10';
    x.fillRect(0, 0, canvas.width, canvas.height);
    const size = Math.min(canvas.width, canvas.height);
    const elIcon = ELEMENTAL_SKILL_ICONS[skillOrClassKey];
    const icon = elIcon ? elIcon.grid : (SKILL_ICONS as Record<string, string[]>)[skillOrClassKey] || SKILL_ICONS.sword;
    const pal = elIcon ? elIcon.pal : (SKILL_PAL as Record<string, Record<string, string>>)[skillOrClassKey] || SKILL_PAL.sword;
    drawRows48(x, icon, pal, Math.round((canvas.width - size) / 2), Math.round((canvas.height - size) / 2), size);
  }

  drawGearPreviewCanvas(canvas: HTMLCanvasElement, item: GearItem, unlocked: boolean) {
    const x = canvas.getContext('2d');
    if (!x) return;
    x.setTransform(1, 0, 0, 1, 0, 0);
    x.imageSmoothingEnabled = false;
    x.clearRect(0, 0, canvas.width, canvas.height);
    x.fillStyle = unlocked ? '#181316' : '#131014';
    x.fillRect(0, 0, canvas.width, canvas.height);
    const size = Math.min(canvas.width, canvas.height) - 4;
    const offset = Math.round((canvas.width - size) / 2);
    this.drawGearIcon(x, item, offset, offset, size / 16);
  }

  drawLootDropIconCanvas(canvas: HTMLCanvasElement, entry: LootDropEntry) {
    const x = canvas.getContext('2d');
    if (!x) return;
    x.setTransform(1, 0, 0, 1, 0, 0);
    x.imageSmoothingEnabled = false;
    x.clearRect(0, 0, canvas.width, canvas.height);
    x.fillStyle = '#161215';
    x.fillRect(0, 0, canvas.width, canvas.height);
    const size = Math.min(canvas.width, canvas.height);

    if (entry.kind === 'charm') {
      const target = size - 4;
      const offset = Math.round((canvas.width - target) / 2);
      this.drawGearIcon(x, { s: 'c', id: entry.charmId ?? 0 }, offset, offset, target / 16);
      return;
    }
    if (entry.kind === 'named' && entry.namedId && NAMED_GEAR[entry.namedId]) {
      const ng = NAMED_GEAR[entry.namedId];
      const target = size - 4;
      const offset = Math.round((canvas.width - target) / 2);
      this.drawGearIcon(x, { s: ng.s, t: ng.rarity, tier: ng.tier, namedId: ng.id, k: ng.k }, offset, offset, target / 16);
      return;
    }
    if (entry.kind === 'gear') {
      const target = size - 4;
      const offset = Math.round((canvas.width - target) / 2);
      this.drawGearIcon(
        x,
        { s: entry.slot ?? 'w', k: this.baseClassOfPlayer() || 'sword', t: entry.rarity ?? 0, tier: entry.tier ?? 0 },
        offset,
        offset,
        target / 16
      );
      return;
    }

    const iconMap: Record<string, DecisionIconKey> = {
      ore: 'ore',
      timber: 'timber',
      ration: 'ration',
      seal: 'seal',
      catalyst: 'catalyst',
      tonic: 'tonic',
      horn: 'banner',
    };
    const key: DecisionIconKey = iconMap[entry.kind] || 'gold';
    drawRows48(x, DECISION_ICONS[key], DECISION_PAL[key], 0, 0, size);
  }

  private drawGearIcon(x: CanvasRenderingContext2D, it: GearItem, px: number, py: number, s: number) {
    const baseCk = this.baseClassOfPlayer() || 'sword';
    const ck: ClassKey = it.k && CL[it.k] ? it.k : baseCk;
    const r = Math.max(0, this.tr(it));
    const t = Math.max(0, Math.min(2, r));
    const target = s * 16;
    if (it.s === 'c' && it.id !== undefined) {
      const charmRows = CI[it.id] || CI[0];
      const charmTier = CC[it.id]?.t ?? 0;
      drawRows48(x, charmRows, { ...CP, q: TC[charmTier] || TC[0] }, px, py, target, { stripBoxFrame: false });
    } else if (it.s === 'w') {
      drawRows48(x, iconOverlay(WOV[ck][t]), { ...PAL[ck], q: TC[r] || TC[0] }, px, py, target, { stripBoxFrame: false });
    } else if (it.s === 'h') {
      drawRows48(x, helmetIcon(ck, r), { ...PAL[ck], j: TC[r] || TC[0] }, px, py, target, { stripBoxFrame: false });
    } else if (it.s === 'a') {
      drawRows48(x, armorIcon(ck, r), { ...PAL[ck], z: TC[r] || TC[0], t: AT[ck][Math.min(r, 4)] }, px, py, target, { stripBoxFrame: false });
    }
  }
}

export const gameEngine = new PixelRuinsEngine();
