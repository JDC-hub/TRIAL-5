import { BaseBuildingKey, FoeFaction, ProvinceStyle, TroopKey } from './data';
import { AscensionKey, ClassKey } from './sprites';

export type MapId = 'vg' | 'hv' | 'tw_out' | 'tw_keep' | 'aq' | 'gw' | 'sm_tidepool';

export type TileKind =
  | 'G' // grass
  | 'R' // dirt / gravel road
  | 'C' // cobble / stone plaza
  | 'W' // deep water (blocked)
  | 'B' // bridge / pier deck (walkable over water)
  | 'M' // mud / scorched earth
  | 'S' // snow
  | 'N' // coastal sand (walkable beach)
  | 'F' // dense forest edge (blocked)
  | 'K' // cliff / stone battlement wall (blocked)
  | 'E' // fence / palisade (blocked)
  | 'D' // reeds / shallow marsh / tidepool (walkable)
  | 'A'; // walkable sloped ramp / stone stairway bridging elevations

export type StructureKind =
  | 'cottage'
  | 'burned_cottage'
  | 'keep'
  | 'forge'
  | 'barracks'
  | 'tavern'
  | 'mill'
  | 'shrine'
  | 'watchtower'
  | 'lighthouse'
  | 'galley'
  | 'tent'
  | 'gate'
  | 'fountain'
  | 'well'
  | 'market_stall'
  | 'brazier'
  | 'wagon'
  | 'banner'
  | 'barricade'
  | 'ruin_pillar'
  | 'skull_pike';

export interface LevelStructure {
  id: string;
  kind: StructureKind;
  name: string;
  x: number;
  z: number;
  rotY?: number;
  baseBuilding?: BaseBuildingKey;
  burned?: boolean;
  blocks?: boolean;
  radius?: number;
}

export interface NpcChoiceOption {
  label: string;
  hint: string;
  reqGold?: number;
  reqSup?: number;
  gold?: number;
  sup?: number;
  pot?: number;
  hpDelta?: number;
  fullHeal?: boolean;
  troop?: { key: TroopKey; label: string; fallbackGold: number };
  flag?: { key: string; value: string | number };
  nerfBoss?: boolean;
  outcome: string;
}

export interface LevelNpc {
  id: string;
  name: string;
  role: string;
  spriteKey: ClassKey | AscensionKey | 'hero' | 'soldier' | 'knight' | 'elder' | 'smith' | 'healer' | 'peddler';
  x: number;
  z: number;
  questMark?: '!' | '?';
  service?: 'triage' | 'forge' | 'base_keep' | 'base_forge' | 'base_barracks' | 'base_tavern' | 'shrine' | 'choice' | 'talk';
  talkLine: string;
  choicePrompt?: string;
  choices?: NpcChoiceOption[];
  linearRp?: number;
}

export interface LevelChest {
  id: string;
  kind: 'wood' | 'crate' | 'iron' | 'gild';
  x: number;
  z: number;
  gold: number;
  sup: number;
  timber?: number;
  randomSupply?: boolean;
  ore?: number;
  pot?: number;
  seals?: number;
  gearRarity?: number;
  tier: 0 | 1;
  rp: number; // Strictly 0 (Rank Points only come from linear story & level milestones)
}

export interface LevelAmbush {
  id: string;
  title: string;
  x: number;
  z: number;
  radius: number;
  foeKey: string;
  lv: number;
  recPwr: number;
  count: number;
  pool: string[];
  faction?: FoeFaction;
  biome?: LevelMapDef['biome'];
  ambushText: string;
}

export interface LevelMapPoi {
  id: string;
  kind: 'shrine' | 'lookout' | 'cache' | 'rift' | 'switch' | 'camp';
  name: string;
  x: number;
  z: number;
  radius?: number;
}

export interface LevelEnemy {
  id: string;
  foeKey: string;
  name: string;
  lv: number;
  recPwr?: number;
  faction?: FoeFaction;
  count: number;
  x: number;
  z: number;
  patrolRadius: number;
  boss?: boolean;
  elite?: boolean;
  skirmish?: boolean;
  rp: number;
  reqPois?: string[];
  unlocksNextMap?: MapId;
  pool: string[];
}

export interface LevelInteractable {
  id: string;
  kind: 'nest' | 'totem' | 'barrel' | 'cannon';
  name: string;
  x: number;
  z: number;
  hp: number;
  foeSpawn?: string;
}

export interface AmbientClash {
  x: number;
  z: number;
  allyKey: 'soldier' | 'barcher' | 'knight' | 'halberd' | 'regency_shield';
  foeKey: string;
}

export interface LevelGate {
  id: string;
  label: string;
  x: number;
  z: number;
  target: 'world' | MapId;
}

export interface LevelMapDef {
  id: MapId;
  order: number;
  chapterLabel: string;
  name: string;
  subtitle: string;
  provinceStyle: ProvinceStyle;
  tier: 0 | 1;
  lvRange: string;
  recPwr: number;
  dungeonId?: string;
  biome: 'village' | 'river' | 'outskirts' | 'keep' | 'harbor' | 'fortress';
  w: number;
  h: number;
  spawn: { x: number; z: number };
  tiles: TileKind[][];
  elevations?: number[][];
  structures: LevelStructure[];
  npcs: LevelNpc[];
  chests: LevelChest[];
  enemies: LevelEnemy[];
  interactables?: LevelInteractable[];
  ambushes: LevelAmbush[];
  mapPois: LevelMapPoi[];
  clashes: AmbientClash[];
  gates: LevelGate[];
  trees: { x: number; z: number; snow?: boolean; dead?: boolean; scale?: number }[];
  rocks: { x: number; z: number; scale?: number }[];
}

export const ELEV_STEP = 0.92;

function makeGrid<T>(w: number, h: number, fill: T): T[][] {
  return Array.from({ length: h }, () => Array.from({ length: w }, () => fill));
}

function paintRect<T>(g: T[][], x0: number, z0: number, w: number, h: number, t: T) {
  for (let z = z0; z < z0 + h; z++) {
    if (!g[z]) continue;
    for (let x = x0; x < x0 + w; x++) {
      if (g[z][x] !== undefined) g[z][x] = t;
    }
  }
}

function paintBorder(g: TileKind[][], t: TileKind) {
  const h = g.length;
  const w = g[0].length;
  for (let x = 0; x < w; x++) {
    g[0][x] = t;
    g[h - 1][x] = t;
  }
  for (let z = 0; z < h; z++) {
    g[z][0] = t;
    g[z][w - 1] = t;
  }
}

export function isBlockedTile(t: TileKind): boolean {
  return t === 'W' || t === 'F' || t === 'K' || t === 'E';
}

export function tileElevationAt(map: LevelMapDef, gx: number, gz: number): number {
  if (!map.elevations) return 0;
  const tx = Math.max(0, Math.min(map.w - 1, Math.round(gx)));
  const tz = Math.max(0, Math.min(map.h - 1, Math.round(gz)));
  const tile = map.tiles[tz]?.[tx];
  const baseEl = map.elevations[tz]?.[tx] ?? 0;
  if (tile !== 'A') return baseEl;

  // Smoothly interpolate sloped ramp tiles ('A') toward adjacent elevations
  const l = map.elevations[tz]?.[Math.max(0, tx - 1)] ?? baseEl;
  const r = map.elevations[tz]?.[Math.min(map.w - 1, tx + 1)] ?? baseEl;
  const u = map.elevations[Math.max(0, tz - 1)]?.[tx] ?? baseEl;
  const d = map.elevations[Math.min(map.h - 1, tz + 1)]?.[tx] ?? baseEl;
  if (l !== r) {
    const fx = Math.max(0, Math.min(1, gx - tx + 0.5));
    return l + (r - l) * fx;
  }
  if (u !== d) {
    const fz = Math.max(0, Math.min(1, gz - tz + 0.5));
    return u + (d - u) * fz;
  }
  return baseEl + 0.5;
}

export function tileHeightAt(map: LevelMapDef, gx: number, gz: number): number {
  const tx = Math.max(0, Math.min(map.w - 1, Math.round(gx)));
  const tz = Math.max(0, Math.min(map.h - 1, Math.round(gz)));
  const t = map.tiles[tz]?.[tx] ?? 'G';
  const elHeight = tileElevationAt(map, gx, gz) * ELEV_STEP;
  if (t === 'W') return -0.38;
  if (t === 'D') return elHeight - 0.06;
  if (t === 'N') return elHeight + 0.01;
  if (t === 'B') return elHeight + 0.14;
  if (t === 'K') return elHeight + 1.15;
  if (t === 'F') return elHeight + 0.15;
  if (t === 'C') return elHeight + 0.05;
  if (t === 'R' || t === 'A') return elHeight + 0.03;
  const wave = map.elevations ? 0 : Math.sin(gx * 0.35) * Math.cos(gz * 0.32) * 0.06;
  return elHeight + (map.biome === 'fortress' ? 0.12 + wave : wave);
}

export function canStepElevation(map: LevelMapDef, x1: number, z1: number, x2: number, z2: number): boolean {
  if (!map.elevations) return true;
  const t1 = map.tiles[z1]?.[x1];
  const t2 = map.tiles[z2]?.[x2];
  if (t1 === 'A' || t2 === 'A') return true;
  const e1 = map.elevations[z1]?.[x1] ?? 0;
  const e2 = map.elevations[z2]?.[x2] ?? 0;
  return Math.abs(e1 - e2) <= 0.45;
}

// 1. Brindle Hollow (Prologue I — Exile's Sanctuary & Customizable Settlement Plots)
function buildBrindleHollow(): LevelMapDef {
  const w = 34;
  const h = 26;
  const g = makeGrid<TileKind>(w, h, 'G');
  paintBorder(g, 'F');
  paintRect(g, 2, 12, 30, 3, 'R');
  paintRect(g, 13, 6, 8, 13, 'C');
  paintRect(g, 15, 3, 4, 4, 'R');
  paintRect(g, 23, 18, 6, 4, 'W');
  paintRect(g, 21, 17, 2, 2, 'D');
  paintRect(g, 4, 17, 6, 1, 'E');
  paintRect(g, 9, 17, 1, 6, 'E');
  paintRect(g, 20, 9, 12, 9, 'M');
  paintRect(g, 3, 4, 8, 6, 'M');
  paintRect(g, 24, 14, 7, 3, 'C');
  g[13][w - 1] = 'R';
  g[12][w - 1] = 'R';

  const trees: LevelMapDef['trees'] = [];
  for (let x = 1; x < w - 1; x += 2) {
    trees.push({ x, z: 1.2, scale: 1.05, dead: x > 18 });
    trees.push({ x: x + 0.6, z: h - 2.1, scale: 0.95, dead: x > 14 });
  }
  for (let z = 3; z < h - 3; z += 3) {
    trees.push({ x: 1.4, z, scale: 1.0, dead: z > 13 });
    if (z < 10 || z > 16) trees.push({ x: w - 2.3, z, scale: 1.05, dead: true });
  }
  trees.push(
    { x: 7, z: 6, scale: 1.1, dead: true },
    { x: 25, z: 7, scale: 1.15, dead: true },
    { x: 28, z: 10, scale: 0.95, dead: true },
    { x: 21.5, z: 5.5, scale: 1.0, dead: true }
  );

  return {
    id: 'vg',
    order: 1,
    chapterLabel: 'Prologue I',
    name: 'Brindle Hollow',
    subtitle: 'Exile Outpost & Player Bastion',
    provinceStyle: 'brindle',
    tier: 0,
    lvRange: 'Lv 1–2',
    recPwr: 58,
    dungeonId: 'dng_watchtower',
    biome: 'village',
    w,
    h,
    spawn: { x: 16, z: 15 },
    tiles: g,
    structures: [
      { id: 'keep', kind: 'keep', name: 'Bastion Keep', x: 16.5, z: 5.5, baseBuilding: 'keep', blocks: true, radius: 2.1 },
      { id: 'forge', kind: 'forge', name: 'Blacksmith Forge', x: 8.5, z: 9.2, rotY: 0.4, baseBuilding: 'forge', blocks: true, radius: 1.6 },
      { id: 'barracks', kind: 'barracks', name: 'War Barracks', x: 24.5, z: 9.2, rotY: -0.4, baseBuilding: 'barracks', blocks: true, radius: 1.6 },
      { id: 'tavern', kind: 'tavern', name: 'Sanctuary & Tavern', x: 12.2, z: 17.5, baseBuilding: 'tavern', blocks: true, radius: 1.6 },
      { id: 'cot1', kind: 'burned_cottage', name: 'East Cottage', x: 26.5, z: 15.5, burned: true, blocks: true, radius: 1.3 },
      { id: 'cot2', kind: 'cottage', name: 'Baker Cottage', x: 7.5, z: 15.2, blocks: true, radius: 1.3 },
      { id: 'well', kind: 'well', name: 'Village Well', x: 16.5, z: 11.5, blocks: true, radius: 0.8 },
      { id: 'watch', kind: 'watchtower', name: 'East Watchpost', x: 29.5, z: 9.5, blocks: true, radius: 1.2 },
      { id: 'vg_braz1', kind: 'brazier', name: 'Gate Brazier', x: 20.8, z: 11.5, blocks: false },
      { id: 'vg_braz2', kind: 'brazier', name: 'East Brazier', x: 28.2, z: 14.8, blocks: false },
      { id: 'vg_bar1', kind: 'barricade', name: 'Broken Barricade', x: 22.0, z: 15.4, blocks: false },
      { id: 'vg_bar2', kind: 'barricade', name: 'East Spike Line', x: 27.2, z: 11.5, blocks: false },
      { id: 'vg_pil1', kind: 'ruin_pillar', name: 'Shattered Pillar', x: 19.6, z: 16.5, blocks: false },
      { id: 'vg_pike1', kind: 'skull_pike', name: 'Raider Warning Pike', x: 29.0, z: 16.2, blocks: false },
      { id: 'vg_ban1', kind: 'banner', name: 'Exile Standard', x: 14.2, z: 8.6, blocks: false },
    ],
    npcs: [
      {
        id: 'vg_elder',
        name: 'Elder Aldric',
        role: 'Village Steward',
        spriteKey: 'elder',
        x: 16.5,
        z: 8.2,
        questMark: '!',
        service: 'choice',
        talkLine: 'Veyl-Mire’s slimes bubble from the marshes while Warchief Dren’s raiders strike at dawn—some whisper dark heralds pay Dren to keep the border bleeding. Break Dren and fortify Brindle!',
        choicePrompt: 'How shall Elder Aldric rebuild Brindle Hollow into your Bastion?',
        linearRp: 0,
        choices: [
          {
            label: 'Fortify Timber Palisades',
            hint: 'Future Keep tributes also grant +1 Healing Draught',
            flag: { key: 'vgBuild', value: 'fort' },
            pot: 1,
            outcome: 'Carpenters reinforce the walls with oak stakes (+1 Healing Draught, +Fortified Bastion perk).',
          },
          {
            label: 'Charter Caravan Guild',
            hint: 'Future Keep tributes grant +8 Gold & +3 Supplies',
            flag: { key: 'vgBuild', value: 'trade' },
            gold: 12,
            outcome: 'Merchants pledge regular supply caravans (+12 Gold, +Trade Charter perk).',
          },
        ],
      },
      {
        id: 'vg_smith',
        name: 'Smith Torin',
        role: 'Blacksmith & Slot Forge',
        spriteKey: 'smith',
        x: 10.2,
        z: 10.5,
        questMark: '?',
        service: 'base_forge',
        talkLine: 'Bring Ember Ore from chests and battles! Upgrading an Equipment Slot permanently empowers every weapon, helm, or armor you equip in it.',
      },
      {
        id: 'vg_mara',
        name: 'Captain Mara',
        role: 'Barracks Commander',
        spriteKey: 'knight',
        x: 22.8,
        z: 10.6,
        service: 'base_barracks',
        talkLine: 'Use Troop Call Seals to summon Archers, Clerics, Halberdiers & Paladins—each unit takes 1 precious squad slot.',
      },
      {
        id: 'vg_lyra',
        name: 'Sister Lyra',
        role: 'Sanctuary Triage',
        spriteKey: 'healer',
        x: 13.8,
        z: 16.5,
        service: 'base_tavern',
        talkLine: 'The Three Unmakers stir beneath our ruins. Triage herbs are scarce—I can mend your hero at the Sanctuary clinic once after each battle victory.',
      },
      {
        id: 'vg_wren',
        name: 'Scout Wren',
        role: 'Frontier Lookout',
        spriteKey: 'ranger',
        x: 20.5,
        z: 13.5,
        questMark: '?',
        service: 'talk',
        talkLine: 'Slimes flood the east road under Warchief Dren. Tap anywhere on the ground to auto-navigate around fences!',
      },
    ],
    chests: [
      { id: 'vg_c1', kind: 'wood', x: 4.5, z: 6.5, gold: 4, sup: 2, timber: 2, ore: 0, pot: 1, seals: 0, tier: 0, rp: 0 },
      { id: 'vg_c2', kind: 'iron', x: 5.5, z: 21.5, gold: 5, sup: 3, timber: 2, ore: 1, seals: 0, tier: 0, rp: 0 },
      { id: 'vg_c3', kind: 'crate', x: 28.5, z: 6.0, gold: 4, sup: 3, timber: 2, ore: 1, randomSupply: true, tier: 0, rp: 0 },
      { id: 'vg_c4', kind: 'crate', x: 11.2, z: 22.4, gold: 3, sup: 2, timber: 1, ore: 0, pot: 1, tier: 0, rp: 0 },
      { id: 'vg_c5', kind: 'wood', x: 20.5, z: 20.2, gold: 5, sup: 2, timber: 2, ore: 1, seals: 0, gearRarity: 0, tier: 0, rp: 0 },
      { id: 'vg_c6', kind: 'crate', x: 3.4, z: 15.0, gold: 3, sup: 3, timber: 1, randomSupply: true, tier: 0, rp: 0 },
    ],
    enemies: [
      { id: 'vg_e1', foeKey: 'slime', name: 'East Road Sea Slimes', lv: 1, recPwr: 48, faction: 'demon', count: 3, x: 22.5, z: 14.0, patrolRadius: 2.0, skirmish: true, rp: 0, pool: ['slime', 'moss'] },
      { id: 'vg_e2', foeKey: 'moss', name: 'West Grove Slimes', lv: 2, recPwr: 52, faction: 'demon', count: 3, x: 5.8, z: 11.5, patrolRadius: 1.8, skirmish: true, rp: 0, pool: ['moss', 'slime'] },
      { id: 'vg_e3', foeKey: 'bat', name: 'Ash Bat Flock', lv: 2, recPwr: 56, faction: 'demon', count: 3, x: 11.5, z: 4.5, patrolRadius: 1.8, skirmish: true, rp: 0, pool: ['bat', 'slime', 'moss'] },
      { id: 'vg_e4', foeKey: 'mud', name: 'Pond Mud Oozes', lv: 2, recPwr: 62, faction: 'demon', count: 3, x: 21.5, z: 18.8, patrolRadius: 1.7, skirmish: true, rp: 0, pool: ['mud', 'slime', 'moss'] },
      { id: 'vg_e5', foeKey: 'toxic', name: 'East Mire Surge', lv: 3, recPwr: 68, faction: 'demon', count: 3, x: 26.2, z: 16.5, patrolRadius: 1.9, rp: 0, pool: ['toxic', 'mud', 'slime'] },
      { id: 'vg_e6', foeKey: 'goblin', name: 'Mire Nest Thralls', lv: 3, recPwr: 64, faction: 'demon', count: 3, x: 26.0, z: 6.5, patrolRadius: 1.6, skirmish: true, rp: 0, pool: ['goblin', 'slime', 'moss'] },
      { id: 'vg_elite', foeKey: 'sknight', name: 'Bounty: Slime Matron', lv: 4, recPwr: 84, faction: 'demon', count: 3, x: 5.2, z: 20.5, patrolRadius: 1.4, elite: true, rp: 0, pool: ['sknight', 'moss', 'toxic'] },
      { id: 'vg_boss', foeKey: 'warlord_capt', name: 'Warchief Dren (Discord)', lv: 4, recPwr: 86, faction: 'warlords', count: 3, x: 29.8, z: 13.2, patrolRadius: 1.0, boss: true, rp: 4, unlocksNextMap: 'hv', pool: ['warlord_capt', 'slime', 'warlord_raider'] },
    ],
    interactables: [
      { id: 'vg_nest1', kind: 'nest', name: 'Orchard Slime Nest', x: 24.0, z: 17.5, hp: 45, foeSpawn: 'slime' },
      { id: 'vg_nest2', kind: 'nest', name: 'North Woods Ooze Mound', x: 10.5, z: 5.2, hp: 45, foeSpawn: 'moss' },
      { id: 'vg_brl1', kind: 'barrel', name: 'Pitch Oil Barrel', x: 25.5, z: 13.8, hp: 18 },
      { id: 'vg_brl2', kind: 'barrel', name: 'Orchard Oil Cask', x: 6.8, z: 19.2, hp: 18 },
    ],
    ambushes: [
      { id: 'vg_amb1', title: 'Orchard Slime Spore Trap', x: 6.2, z: 20.0, radius: 1.9, foeKey: 'moss', lv: 2, recPwr: 54, count: 3, faction: 'demon', pool: ['moss', 'slime', 'bat'], ambushText: 'Marsh slimes spring out from beneath the orchard fence!' },
      { id: 'vg_amb2', title: 'Mire Puddle Burst', x: 25.0, z: 12.2, radius: 1.8, foeKey: 'mud', lv: 2, recPwr: 60, count: 3, faction: 'demon', pool: ['moss', 'mud', 'slime'], ambushText: 'Bubbling slimes erupt from the scorched mud!' },
    ],
    mapPois: [
      { id: 'vg_poi_shrine', kind: 'shrine', name: 'Old Exile Shrine', x: 16.5, z: 21.8, radius: 1.6 },
      { id: 'vg_poi_lookout', kind: 'lookout', name: 'Timber Scout Tower', x: 4.5, z: 11.8, radius: 1.6 },
      { id: 'vg_poi_cache', kind: 'cache', name: 'Mire Timber Pile', x: 22.8, z: 5.4, radius: 1.6 },
      { id: 'vg_poi_camp', kind: 'camp', name: 'West Timber Supply Camp', x: 13.5, z: 21.5, radius: 1.6 },
    ],
    clashes: [
      { x: 24.0, z: 12.6, allyKey: 'soldier', foeKey: 'slime' },
      { x: 10.5, z: 14.5, allyKey: 'barcher', foeKey: 'moss' },
    ],
    gates: [
      { id: 'vg_world', label: 'Kingdom Map Gate', x: 32.2, z: 13.0, target: 'world' },
    ],
    trees,
    rocks: [
      { x: 3.5, z: 19.5, scale: 1.1 },
      { x: 21.8, z: 20.5, scale: 1.2 },
      { x: 29.5, z: 19.5, scale: 1.0 },
    ],
  };
}

// 2. Reedwater (Prologue II — Leveled Shrine Hill + River Slimes Contest the Dam)
function buildReedwater(): LevelMapDef {
  const w = 36;
  const h = 26;
  const g = makeGrid<TileKind>(w, h, 'G');
  const elev = makeGrid(w, h, 0);
  paintBorder(g, 'F');
  paintRect(g, 16, 1, 3, h - 2, 'W');
  paintRect(g, 15, 11, 5, 3, 'B');
  paintRect(g, 16, 20, 3, 2, 'D');
  paintRect(g, 2, 11, 13, 3, 'R');
  paintRect(g, 20, 11, 14, 3, 'R');
  paintRect(g, 22, 6, 8, 5, 'C');
  paintRect(g, 4, 4, 6, 4, 'D');
  paintRect(g, 10, 4, 2, 6, 'E');
  paintRect(g, 20, 14, 13, 8, 'M');
  paintRect(g, 4, 14, 10, 7, 'M');
  // Raised West Shrine Hill (elev = 1) with walkable Ramp ('A') at x=10, z=18..19
  paintRect(elev, 4, 16, 6, 7, 1);
  paintRect(g, 4, 16, 6, 7, 'C');
  g[18][10] = 'A';
  g[19][10] = 'A';
  g[12][1] = 'R';
  g[12][w - 1] = 'R';

  const trees: LevelMapDef['trees'] = [];
  for (let x = 2; x < w - 2; x += 3) {
    if (Math.abs(x - 17) > 2) {
      trees.push({ x, z: 1.5, scale: 1.0, dead: x > 18 });
      trees.push({ x, z: h - 2.0, scale: 0.95, dead: x > 14 });
    }
  }
  trees.push({ x: 30, z: 18, scale: 1.1, dead: true });

  return {
    id: 'hv',
    order: 2,
    chapterLabel: 'Prologue II',
    name: 'Reedwater',
    subtitle: 'Contested Mill & River Crossing',
    provinceStyle: 'brindle',
    tier: 0,
    lvRange: 'Lv 3–4',
    recPwr: 88,
    biome: 'river',
    w,
    h,
    spawn: { x: 4.5, z: 12.5 },
    tiles: g,
    elevations: elev,
    structures: [
      { id: 'mill', kind: 'mill', name: 'Reedwater Mill', x: 20.5, z: 7.5, blocks: true, radius: 1.8 },
      { id: 'hv_cot1', kind: 'cottage', name: 'Ferryman Hut', x: 12.2, z: 8.5, blocks: true, radius: 1.3 },
      { id: 'hv_cot2', kind: 'burned_cottage', name: 'East Granary', x: 26.5, z: 16.8, burned: true, blocks: true, radius: 1.4 },
      { id: 'hv_shrine', kind: 'shrine', name: 'Hilltop River Shrine', x: 6.5, z: 19.0, blocks: true, radius: 1.1 },
      { id: 'hv_wagon', kind: 'wagon', name: 'Peddler Wagon', x: 11.2, z: 14.8, blocks: true, radius: 1.0 },
      { id: 'hv_tower', kind: 'watchtower', name: 'Dam Watchtower', x: 30.0, z: 7.5, blocks: true, radius: 1.2 },
      { id: 'hv_braz1', kind: 'brazier', name: 'Bridge Brazier', x: 14.4, z: 10.6, blocks: false },
      { id: 'hv_braz2', kind: 'brazier', name: 'East Bank Brazier', x: 22.8, z: 14.6, blocks: false },
      { id: 'hv_bar1', kind: 'barricade', name: 'Bridge Spikes', x: 21.0, z: 10.6, blocks: false },
      { id: 'hv_pil1', kind: 'ruin_pillar', name: 'Dam Ruin', x: 27.6, z: 11.0, blocks: false },
      { id: 'hv_pike1', kind: 'skull_pike', name: 'Poacher Pike', x: 29.0, z: 15.2, blocks: false },
    ],
    npcs: [
      {
        id: 'hv_bram',
        name: 'Peddler Bram',
        role: 'River Merchant',
        spriteKey: 'peddler',
        x: 11.2,
        z: 13.0,
        questMark: '?',
        service: 'forge',
        talkLine: 'Slimes poured down the river carrying pieces of fallen knights—Veyl-Mire is swallowing everything upstream!',
      },
      {
        id: 'hv_elder',
        name: 'Miller Hobb',
        role: 'Hamlet Foreman',
        spriteKey: 'elder',
        x: 23.0,
        z: 8.8,
        questMark: '!',
        service: 'choice',
        talkLine: 'The Dam Slime Knight bars the east bridge while splitting oozes crawl over the millwheel! Help us decide how to handle the floodgate.',
        choicePrompt: 'Open the Reedwater dam sluice or preserve the mill flour stores?',
        linearRp: 0,
        choices: [
          {
            label: 'Flush the Upstream Sluice',
            hint: 'Weakens the Dam Slime Knight (-25% HP) · -4 Supplies',
            reqSup: 4,
            sup: -4,
            nerfBoss: true,
            flag: { key: 'hvDam', value: 'flushed' },
            outcome: 'Rushing river water sweeps the Slime Knight’s vanguard off balance! (-4 Supplies, Boss weakened)',
          },
          {
            label: 'Save the Mill Flour Stores',
            hint: 'Keep the mill dry · +6 Supplies, +1 Draught',
            sup: 6,
            pot: 1,
            flag: { key: 'hvDam', value: 'saved' },
            outcome: 'Your troops haul dry flour sacks to safety (+6 Supplies, +1 Healing Draught).',
          },
        ],
      },
      {
        id: 'hv_shrine_npc',
        name: 'Shrine Maiden',
        role: 'One-Time Triage Spring',
        spriteKey: 'healer',
        x: 8.2,
        z: 18.8,
        service: 'triage',
        talkLine: 'Our hilltop spring holds a single draught of sacred water—take this triage blessing before facing the Dam.',
      },
    ],
    chests: [
      { id: 'hv_c1', kind: 'crate', x: 5.5, z: 6.2, gold: 5, sup: 3, timber: 2, ore: 1, seals: 0, tier: 0, rp: 0 },
      { id: 'hv_c2', kind: 'gild', x: 27.5, z: 21.0, gold: 8, sup: 3, timber: 2, ore: 1, seals: 1, gearRarity: 1, tier: 0, rp: 0 },
      { id: 'hv_c3', kind: 'wood', x: 5.5, z: 21.5, gold: 4, sup: 3, timber: 2, ore: 0, pot: 1, tier: 0, rp: 0 },
      { id: 'hv_c4', kind: 'crate', x: 22.0, z: 4.0, gold: 4, sup: 3, timber: 2, ore: 1, randomSupply: true, tier: 0, rp: 0 },
      { id: 'hv_c5', kind: 'iron', x: 32.5, z: 20.5, gold: 7, sup: 3, timber: 2, ore: 1, seals: 0, gearRarity: 1, tier: 0, rp: 0 },
    ],
    enemies: [
      { id: 'hv_e1', foeKey: 'mud', name: 'Bridge Mud Slimes', lv: 4, recPwr: 88, faction: 'demon', count: 3, x: 16.8, z: 12.5, patrolRadius: 1.2, skirmish: true, rp: 0, pool: ['mud', 'slime', 'moss'] },
      { id: 'hv_e2', foeKey: 'toxic', name: 'Reed Toxic Slimes', lv: 4, recPwr: 96, faction: 'demon', count: 3, x: 7.0, z: 6.8, patrolRadius: 1.5, skirmish: true, rp: 0, pool: ['toxic', 'mud', 'split_slime'] },
      { id: 'hv_e3', foeKey: 'split_slime', name: 'East Bank Splitter Pack', lv: 5, recPwr: 108, faction: 'demon', count: 4, x: 25.0, z: 14.5, patrolRadius: 2.0, rp: 0, pool: ['split_slime', 'toxic', 'mud'] },
      { id: 'hv_e4', foeKey: 'goblin', name: 'Mill Yard Thralls', lv: 4, recPwr: 94, faction: 'demon', count: 3, x: 26.5, z: 8.5, patrolRadius: 1.5, skirmish: true, rp: 0, pool: ['goblin', 'mud', 'moss'] },
      { id: 'hv_e5', foeKey: 'split_slime', name: 'South Mud Oozes', lv: 5, recPwr: 108, faction: 'demon', count: 4, x: 22.5, z: 19.5, patrolRadius: 1.8, skirmish: true, rp: 0, pool: ['split_slime', 'toxic', 'mud'] },
      { id: 'hv_e6', foeKey: 'moss', name: 'Hilltop Marsh Slimes', lv: 4, recPwr: 90, faction: 'demon', count: 3, x: 5.5, z: 17.5, patrolRadius: 1.4, skirmish: true, rp: 0, pool: ['moss', 'mud', 'slime'] },
      { id: 'hv_boss', foeKey: 'sknight', name: 'Dam Slime Knight', lv: 6, recPwr: 124, faction: 'demon', count: 3, x: 31.2, z: 12.2, patrolRadius: 1.0, boss: true, rp: 6, unlocksNextMap: 'tw_out', pool: ['sknight', 'mud', 'toxic', 'split_slime'] },
    ],
    interactables: [
      { id: 'hv_nest1', kind: 'nest', name: 'Mill Dam Slime Nest', x: 24.5, z: 18.0, hp: 58, foeSpawn: 'toxic' },
      { id: 'hv_brl1', kind: 'barrel', name: 'Floodgate Oil Barrel', x: 29.2, z: 12.6, hp: 20 },
      { id: 'hv_brl2', kind: 'barrel', name: 'West Bridge Oil Cask', x: 14.8, z: 12.5, hp: 20 },
    ],
    ambushes: [
      { id: 'hv_amb1', title: 'Mill Granary Slime Ambush', x: 20.5, z: 16.5, radius: 1.9, foeKey: 'split_slime', lv: 4, recPwr: 84, count: 3, faction: 'demon', pool: ['split_slime', 'toxic', 'mud'], ambushText: 'Splitting oozes drop from the burned granary rafters!' },
      { id: 'hv_amb2', title: 'Reed Marsh Surge', x: 7.8, z: 8.0, radius: 1.7, foeKey: 'toxic', lv: 4, recPwr: 82, count: 3, faction: 'demon', pool: ['toxic', 'slime', 'mud'], ambushText: 'Caustic marsh slimes surge out of the reeds!' },
    ],
    mapPois: [
      { id: 'hv_poi_lookout', kind: 'lookout', name: 'Mill Rooftop Scout Post', x: 14.5, z: 6.5, radius: 1.6 },
      { id: 'hv_poi_cache', kind: 'cache', name: 'Flooded Driftwood Cache', x: 30.2, z: 21.5, radius: 1.6 },
      { id: 'hv_poi_rift', kind: 'rift', name: 'Veyl-Mire Ooze Seep', x: 29.0, z: 18.0, radius: 1.6 },
      { id: 'hv_poi_camp', kind: 'camp', name: 'Riverbank Field Camp', x: 20.5, z: 4.5, radius: 1.6 },
    ],
    clashes: [
      { x: 14.0, z: 10.5, allyKey: 'soldier', foeKey: 'mud' },
      { x: 24.5, z: 11.2, allyKey: 'barcher', foeKey: 'split_slime' },
    ],
    gates: [
      { id: 'hv_world', label: 'Kingdom Map', x: 2.2, z: 12.5, target: 'world' },
    ],
    trees,
    rocks: [
      { x: 14.2, z: 5.0, scale: 1.2 },
      { x: 20.5, z: 20.0, scale: 1.1 },
    ],
  };
}

// 3. Karrowgate Outskirts (Prologue III — Elevated Watchtower Ridges & Siege Trenches)
function buildKarrowgateOutskirts(): LevelMapDef {
  const w = 38;
  const h = 28;
  const g = makeGrid<TileKind>(w, h, 'M');
  const elev = makeGrid(w, h, 0);
  paintBorder(g, 'K');
  paintRect(g, 2, 12, 34, 4, 'R');
  paintRect(g, 14, 5, 10, 18, 'C');
  paintRect(g, 12, 2, 1, 9, 'E');
  paintRect(g, 12, 17, 1, 9, 'E');
  paintRect(g, 25, 2, 1, 9, 'E');
  paintRect(g, 25, 17, 1, 9, 'E');
  // North Watchtower Ridge (elev = 1) with ramp at x=14..15, z=10
  paintRect(elev, 7, 3, 5, 7, 1);
  paintRect(g, 7, 3, 5, 7, 'C');
  g[8][12] = 'A';
  g[9][12] = 'A';
  // South Ridge (elev = 1) with ramp at x=25, z=20..21
  paintRect(elev, 26, 18, 8, 7, 1);
  paintRect(g, 26, 18, 8, 7, 'C');
  g[20][25] = 'A';
  g[21][25] = 'A';

  g[13][1] = 'R';
  g[14][1] = 'R';
  g[13][w - 1] = 'R';
  g[14][w - 1] = 'R';

  const trees: LevelMapDef['trees'] = [];
  for (let i = 0; i < 12; i++) {
    trees.push({ x: 3 + ((i * 5) % 30), z: i % 2 ? 2.5 : h - 2.8, dead: true, scale: 0.95 });
  }

  return {
    id: 'tw_out',
    order: 3,
    chapterLabel: 'Prologue III',
    name: 'Karrowgate Outskirts',
    subtitle: 'Outer Palisades & Elevated Bastions',
    provinceStyle: 'brindle',
    tier: 0,
    lvRange: 'Lv 5–7',
    recPwr: 138,
    biome: 'outskirts',
    w,
    h,
    spawn: { x: 4.0, z: 13.8 },
    tiles: g,
    elevations: elev,
    structures: [
      { id: 'two_gate', kind: 'gate', name: 'Outer Siege Gate', x: 33.5, z: 13.5, blocks: true, radius: 1.6 },
      { id: 'two_watch1', kind: 'watchtower', name: 'North Ridge Tower', x: 9.5, z: 6.0, blocks: true, radius: 1.2 },
      { id: 'two_watch2', kind: 'watchtower', name: 'East Watchtower', x: 27.5, z: 8.5, blocks: true, radius: 1.2 },
      { id: 'two_braz1', kind: 'brazier', name: 'South Signal Brazier', x: 18.0, z: 20.5, blocks: true, radius: 0.9 },
      { id: 'two_braz2', kind: 'brazier', name: 'North Signal Brazier', x: 18.0, z: 6.5, blocks: true, radius: 0.9 },
      { id: 'two_wagon', kind: 'wagon', name: 'Quartermaster Wagon', x: 8.5, z: 18.0, blocks: true, radius: 1.1 },
      { id: 'two_tent1', kind: 'tent', name: 'Allied Command Tent', x: 5.0, z: 7.0, blocks: true, radius: 1.3 },
      { id: 'two_cot', kind: 'burned_cottage', name: 'Ridge Keep Ruins', x: 29.5, z: 21.0, burned: true, blocks: true, radius: 1.5 },
      { id: 'two_bar1', kind: 'barricade', name: 'Trench Stakes', x: 14.2, z: 11.5, blocks: false },
      { id: 'two_bar2', kind: 'barricade', name: 'Gate Barricade', x: 26.8, z: 16.4, blocks: false },
      { id: 'two_pil1', kind: 'ruin_pillar', name: 'Broken Bastion Pillar', x: 21.5, z: 9.2, blocks: false },
      { id: 'two_pike1', kind: 'skull_pike', name: 'Demon Warning Pike', x: 29.6, z: 11.2, blocks: false },
      { id: 'two_ban1', kind: 'banner', name: 'Vanguard Banner', x: 12.0, z: 11.2, blocks: false },
    ],
    npcs: [
      {
        id: 'two_qm',
        name: 'Quartermaster Vane',
        role: 'Siege Supply & Arms',
        spriteKey: 'smith',
        x: 8.8,
        z: 16.0,
        questMark: '?',
        service: 'forge',
        talkLine: 'Our supply wagon made it past the trench! Temper your weapon before pushing the outer gate.',
      },
      {
        id: 'two_capt',
        name: 'Lieutenant Dain',
        role: 'Exiled Officer’s Aide',
        spriteKey: 'knight',
        x: 15.5,
        z: 10.5,
        questMark: '!',
        service: 'choice',
        talkLine: 'Crownhold delayed our relief order—Kael-Zorath’s agents must be forging dispatches in the capital while Veyl-Mire’s slimes overrun the breach!',
        choicePrompt: 'Direct our artillery onto the Breach Warden or rescue pinned riders?',
        linearRp: 0,
        choices: [
          {
            label: 'Light the Signal Braziers',
            hint: 'Volleys weaken the Breach Warden (-25% HP) · -4 Supplies',
            reqSup: 4,
            sup: -4,
            nerfBoss: true,
            flag: { key: 'twoSiege', value: 'archers' },
            outcome: 'Signal smoke directs flaming volleys onto the gatehouse defenders! (-4 Supplies)',
          },
          {
            label: 'Rescue Pinned Vanguard',
            hint: 'Gain +1 Shield Knight (or +18 Gold)',
            troop: { key: 'knight', label: 'Shield Knight', fallbackGold: 18 },
            flag: { key: 'twoSiege', value: 'rescued' },
            outcome: 'Grateful knights rally straight to your banner!',
          },
        ],
      },
    ],
    chests: [
      { id: 'two_c1', kind: 'iron', x: 5.0, z: 22.0, gold: 6, sup: 4, timber: 2, ore: 1, seals: 0, gearRarity: 1, tier: 0, rp: 0 },
      { id: 'two_c2', kind: 'crate', x: 22.0, z: 4.5, gold: 5, sup: 4, timber: 2, ore: 1, pot: 1, seals: 0, tier: 0, rp: 0 },
      { id: 'two_c3', kind: 'wood', x: 9.0, z: 4.8, gold: 5, sup: 3, timber: 2, ore: 0, gearRarity: 0, tier: 0, rp: 0 },
      { id: 'two_c4', kind: 'crate', x: 31.5, z: 21.5, gold: 7, sup: 4, timber: 2, ore: 1, randomSupply: true, tier: 0, rp: 0 },
      { id: 'two_c5', kind: 'iron', x: 20.0, z: 24.0, gold: 8, sup: 4, timber: 2, ore: 1, seals: 1, gearRarity: 1, tier: 0, rp: 0 },
    ],
    enemies: [
      { id: 'two_e1', foeKey: 'split_slime', name: 'Trench Splitter Slimes', lv: 6, recPwr: 126, faction: 'demon', count: 4, x: 16.5, z: 14.0, patrolRadius: 1.8, skirmish: true, rp: 0, pool: ['split_slime', 'ember', 'slime'] },
      { id: 'two_e2', foeKey: 'toxic', name: 'Marsh & Ember Slime Horde', lv: 6, recPwr: 132, faction: 'demon', count: 4, x: 22.0, z: 18.0, patrolRadius: 2.0, skirmish: true, rp: 0, pool: ['toxic', 'ember', 'split_slime'] },
      { id: 'two_e3', foeKey: 'sknight', name: 'Gatehouse Slime Sentry', lv: 7, recPwr: 148, faction: 'demon', count: 3, x: 28.5, z: 14.0, patrolRadius: 1.5, rp: 0, pool: ['sknight', 'ember', 'archer'] },
      { id: 'two_e4', foeKey: 'ember', name: 'North Palisade Embers', lv: 6, recPwr: 128, faction: 'demon', count: 4, x: 16.5, z: 7.5, patrolRadius: 1.6, skirmish: true, rp: 0, pool: ['ember', 'bat', 'split_slime'] },
      { id: 'two_e5', foeKey: 'archer', name: 'Trench Spitter Slimes', lv: 6, recPwr: 130, faction: 'demon', count: 3, x: 6.5, z: 21.0, patrolRadius: 1.5, skirmish: true, rp: 0, pool: ['archer', 'ember', 'toxic'] },
      { id: 'two_e6', foeKey: 'sknight', name: 'South Ridge Guard', lv: 7, recPwr: 148, faction: 'demon', count: 3, x: 28.5, z: 22.0, patrolRadius: 1.4, rp: 0, pool: ['sknight', 'ember', 'toxic'] },
      { id: 'two_boss', foeKey: 'sknight', name: 'Breach Warden', lv: 7, recPwr: 162, faction: 'demon', count: 4, x: 31.8, z: 13.5, patrolRadius: 1.0, boss: true, rp: 7, unlocksNextMap: 'tw_keep', pool: ['sknight', 'split_slime', 'ember'] },
    ],
    interactables: [
      { id: 'two_nest1', kind: 'nest', name: 'Trench Spawning Nest', x: 19.5, z: 21.5, hp: 72, foeSpawn: 'split_slime' },
      { id: 'two_brl1', kind: 'barrel', name: 'Siege Trench Oil Keg', x: 27.2, z: 14.4, hp: 22 },
      { id: 'two_can1', kind: 'cannon', name: 'North Ridge Field Cannon', x: 10.6, z: 7.5, hp: 35 },
    ],
    ambushes: [
      { id: 'two_amb1', title: 'Siege Trench Trap', x: 19.5, z: 14.5, radius: 1.9, foeKey: 'ember', lv: 5, recPwr: 112, count: 3, faction: 'demon', pool: ['ember', 'split_slime', 'toxic'], ambushText: 'Ember slimes burst out of the collapsed trench timbers!' },
      { id: 'two_amb2', title: 'Ridge Ramp Slime Surge', x: 25.5, z: 20.5, radius: 1.8, foeKey: 'sknight', lv: 6, recPwr: 122, count: 3, faction: 'demon', pool: ['sknight', 'archer', 'ember'], ambushText: 'Armored slimes storm down the stone ramp!' },
    ],
    mapPois: [
      { id: 'two_poi_shrine', kind: 'shrine', name: 'Vanguard Field Shrine', x: 6.0, z: 6.0, radius: 1.6 },
      { id: 'two_poi_lookout', kind: 'lookout', name: 'North Ridge Signal Post', x: 9.5, z: 8.5, radius: 1.6 },
      { id: 'two_poi_cache', kind: 'cache', name: 'Shattered Munitions Crate', x: 29.0, z: 5.5, radius: 1.6 },
    ],
    clashes: [
      { x: 14.0, z: 17.0, allyKey: 'knight', foeKey: 'ember' },
      { x: 26.5, z: 11.0, allyKey: 'barcher', foeKey: 'split_slime' },
    ],
    gates: [
      { id: 'two_world', label: 'Kingdom Map', x: 2.2, z: 13.8, target: 'world' },
    ],
    trees,
    rocks: [
      { x: 19.5, z: 10.5, scale: 1.1 },
      { x: 30.0, z: 5.5, scale: 1.3 },
    ],
  };
}

// 4. Karrowgate Keep (Prologue Finale — Elevated Citadel Dais & Captain Gloomgel)
function buildKarrowgateKeep(): LevelMapDef {
  const w = 38;
  const h = 30;
  const g = makeGrid<TileKind>(w, h, 'C');
  const elev = makeGrid(w, h, 0);
  paintBorder(g, 'K');
  paintRect(g, 16, 2, 6, 26, 'R');
  paintRect(g, 3, 13, 32, 4, 'R');
  paintRect(g, 3, 7, 8, 1, 'K');
  paintRect(g, 10, 3, 1, 5, 'K');
  paintRect(g, 11, 10, 5, 4, 'M');
  paintRect(g, 22, 11, 6, 4, 'M');
  // Raised North Citadel Dais (elev = 1) with grand central stair ramp ('A') at z=10, x=17..20
  paintRect(elev, 12, 3, 14, 7, 1);
  paintRect(g, 17, 10, 4, 1, 'A');
  g[27][18] = 'R';
  g[27][19] = 'R';

  return {
    id: 'tw_keep',
    order: 4,
    chapterLabel: 'Prologue Finale',
    name: 'Karrowgate Keep',
    subtitle: 'Citadel Dais & Captain Gloomgel',
    provinceStyle: 'brindle',
    tier: 0,
    lvRange: 'Lv 7–8',
    recPwr: 175,
    biome: 'keep',
    w,
    h,
    spawn: { x: 18.5, z: 25.5 },
    tiles: g,
    elevations: elev,
    structures: [
      { id: 'twk_f1', kind: 'fountain', name: 'West Plaza Fountain', x: 11.5, z: 18.5, blocks: true, radius: 1.4 },
      { id: 'twk_f2', kind: 'fountain', name: 'East Plaza Fountain', x: 26.5, z: 18.5, blocks: true, radius: 1.4 },
      { id: 'twk_shrine', kind: 'shrine', name: 'Chapel of the Dawn', x: 30.5, z: 10.5, blocks: true, radius: 1.3 },
      { id: 'twk_forge', kind: 'forge', name: 'Citadel Armory', x: 6.5, z: 22.0, blocks: true, radius: 1.6 },
      { id: 'twk_barr', kind: 'barracks', name: 'Keep Garrison', x: 30.0, z: 22.5, blocks: true, radius: 1.6 },
      { id: 'twk_gate', kind: 'gate', name: 'Citadel North Gate', x: 18.5, z: 4.5, blocks: true, radius: 1.8 },
      { id: 'twk_b1', kind: 'brazier', name: 'Citadel Brazier', x: 14.5, z: 9.5, blocks: true, radius: 0.9 },
      { id: 'twk_b2', kind: 'brazier', name: 'Citadel Brazier', x: 22.5, z: 9.5, blocks: true, radius: 0.9 },
      { id: 'twk_bar1', kind: 'barricade', name: 'Breach Barricade', x: 15.2, z: 12.2, blocks: false },
      { id: 'twk_pil1', kind: 'ruin_pillar', name: 'Shattered Colonnade', x: 22.8, z: 12.4, blocks: false },
      { id: 'twk_pike1', kind: 'skull_pike', name: 'Gloomgel Totem', x: 18.5, z: 11.2, blocks: false },
      { id: 'twk_ban1', kind: 'banner', name: 'Loyalist Standard', x: 14.0, z: 23.0, blocks: false },
    ],
    npcs: [
      {
        id: 'twk_chaplain',
        name: 'Chaplain Sera',
        role: 'One-Time Field Triage',
        spriteKey: 'healer',
        x: 29.0,
        z: 12.2,
        questMark: '?',
        service: 'triage',
        talkLine: 'Our chapel stocks only a single triage draught. Remember to pull the West Citadel Ward Valve before confronting Captain Gloomgel!',
      },
      {
        id: 'twk_smith',
        name: 'Armorer Hal',
        role: 'Citadel Forge',
        spriteKey: 'smith',
        x: 8.5,
        z: 20.8,
        service: 'forge',
        talkLine: 'Best Prologue steel in Karrowgate—upgrade your weapon and armor slots before climbing the Citadel Dais.',
      },
      {
        id: 'twk_marshal',
        name: 'Commander Orin',
        role: 'Loyalist Officer',
        spriteKey: 'vanguard',
        x: 15.0,
        z: 21.5,
        questMark: '!',
        service: 'choice',
        talkLine: 'Captain Gloomgel holds the Citadel Dais behind a locked ward seal. Pull the Citadel Ward Valve to the west, then break him!',
        choicePrompt: 'Signal Loyalist archers or arm Citizen Militia?',
        linearRp: 0,
        choices: [
          {
            label: 'Signal Loyalists Volley',
            hint: 'Weaken Captain Gloomgel (-20% HP) · -20 Gold',
            reqGold: 20,
            gold: -20,
            nerfBoss: true,
            flag: { key: 'twKeepPlan', value: 'vanguard' },
            outcome: 'Trumpets sound as allied crossbows pin Gloomgel’s ooze guard! (-20 Gold)',
          },
          {
            label: 'Equip Citizen Militia',
            hint: 'Gain +1 Spear Levy & +1 Healing Draught',
            pot: 1,
            troop: { key: 'soldier', label: 'Spear Levy', fallbackGold: 16 },
            flag: { key: 'twKeepPlan', value: 'militia' },
            outcome: 'Armed defenders rally to your side with spare draughts (+1 Healing Draught).',
          },
        ],
      },
    ],
    chests: [
      { id: 'twk_c1', kind: 'gild', x: 6.0, z: 4.5, gold: 15, sup: 7, timber: 4, ore: 2, seals: 1, gearRarity: 2, tier: 0, rp: 0 },
      { id: 'twk_c2', kind: 'iron', x: 32.0, z: 6.0, gold: 12, sup: 7, timber: 4, ore: 2, pot: 1, seals: 1, tier: 0, rp: 0 },
      { id: 'twk_c3', kind: 'crate', x: 5.5, z: 25.5, gold: 9, sup: 7, timber: 3, ore: 1, randomSupply: true, tier: 0, rp: 0 },
      { id: 'twk_c4', kind: 'iron', x: 32.5, z: 25.0, gold: 12, sup: 6, timber: 3, ore: 2, gearRarity: 2, tier: 0, rp: 0 },
      { id: 'twk_c5', kind: 'crate', x: 24.5, z: 12.0, gold: 10, sup: 6, timber: 3, ore: 2, pot: 1, tier: 0, rp: 0 },
    ],
    enemies: [
      { id: 'twk_e1', foeKey: 'ember', name: 'Courtyard Slime Tide', lv: 6, recPwr: 132, faction: 'demon', count: 3, x: 18.5, z: 16.5, patrolRadius: 1.8, skirmish: true, rp: 0, pool: ['ember', 'split_slime', 'sknight'] },
      { id: 'twk_e2', foeKey: 'sknight', name: 'Plaza Slime Knights', lv: 7, recPwr: 142, faction: 'demon', count: 2, x: 12.0, z: 11.5, patrolRadius: 1.5, rp: 0, pool: ['sknight', 'ember', 'archer'] },
      { id: 'twk_e3', foeKey: 'bone', name: 'Armory Bone & Toxic Slimes', lv: 7, recPwr: 146, faction: 'demon', count: 3, x: 7.0, z: 9.5, patrolRadius: 1.2, skirmish: true, rp: 0, pool: ['bone', 'toxic', 'ember'] },
      { id: 'twk_e4', foeKey: 'archer', name: 'East Colonnade Spitters', lv: 7, recPwr: 138, faction: 'demon', count: 3, x: 27.5, z: 14.5, patrolRadius: 1.7, skirmish: true, rp: 0, pool: ['archer', 'ember', 'split_slime'] },
      { id: 'twk_e5', foeKey: 'sknight', name: 'West Wall Vanguard', lv: 7, recPwr: 145, faction: 'demon', count: 2, x: 6.5, z: 16.5, patrolRadius: 1.5, rp: 0, pool: ['sknight', 'bone', 'toxic'] },
      { id: 'twk_e6', foeKey: 'split_slime', name: 'Dais Guard Oozes', lv: 7, recPwr: 150, faction: 'demon', count: 3, x: 14.5, z: 6.5, patrolRadius: 1.2, skirmish: true, rp: 0, pool: ['split_slime', 'sknight', 'ember'] },
      { id: 'twk_boss', foeKey: 'king', name: 'Captain Gloomgel', lv: 7, recPwr: 158, faction: 'demon', count: 1, x: 18.5, z: 7.2, patrolRadius: 0.8, boss: true, rp: 8, reqPois: ['twk_sw1'], unlocksNextMap: 'aq', pool: ['split_slime', 'ember', 'sknight'] },
    ],
    interactables: [
      { id: 'twk_nest1', kind: 'nest', name: 'Breach Ooze Vat', x: 14.2, z: 12.5, hp: 78, foeSpawn: 'ember' },
      { id: 'twk_brl1', kind: 'barrel', name: 'Citadel Powder Barrel', x: 20.5, z: 13.5, hp: 22 },
      { id: 'twk_can1', kind: 'cannon', name: 'Bastion Ramp Cannon', x: 22.8, z: 16.2, hp: 40 },
    ],
    ambushes: [
      { id: 'twk_amb1', title: 'Citadel Stairs Ambush', x: 18.5, z: 12.0, radius: 1.9, foeKey: 'sknight', lv: 7, recPwr: 144, count: 2, faction: 'demon', pool: ['sknight', 'ember', 'bone'], ambushText: 'Ooze-plated knights drop down from the colonnade!' },
      { id: 'twk_amb2', title: 'Keep Garrison Raid', x: 26.5, z: 21.5, radius: 1.7, foeKey: 'bone', lv: 7, recPwr: 140, count: 3, faction: 'demon', pool: ['bone', 'toxic', 'archer'], ambushText: 'Bone slimes rattle out of the shattered barracks!' },
    ],
    mapPois: [
      { id: 'twk_poi_lookout', kind: 'lookout', name: 'Citadel Parapet Spire', x: 11.5, z: 15.5, radius: 1.6 },
      { id: 'twk_poi_cache', kind: 'cache', name: 'Armory Timber Reserve', x: 31.5, z: 17.0, radius: 1.6 },
      { id: 'twk_poi_rift', kind: 'rift', name: 'Dissolution Well', x: 24.5, z: 5.5, radius: 1.6 },
      { id: 'twk_sw1', kind: 'switch', name: 'Citadel Ward Valve', x: 7.0, z: 5.5, radius: 1.8 },
    ],
    clashes: [
      { x: 15.0, z: 14.5, allyKey: 'knight', foeKey: 'ember' },
      { x: 23.0, z: 14.5, allyKey: 'soldier', foeKey: 'sknight' },
    ],
    gates: [
      { id: 'twk_world', label: 'Kingdom Map', x: 18.5, z: 27.2, target: 'world' },
    ],
    trees: [],
    rocks: [
      { x: 5.5, z: 15.5, scale: 1.1 },
      { x: 33.5, z: 16.0, scale: 1.1 },
    ],
  };
}

// 5. Aqualis Coast (Chapter 1 Full-Region Map: Emerald Pinewoods, Saltwind Beaches & Tidepools, Harbor City, Piers & Anchored Fleet)
function buildAqualis(): LevelMapDef {
  const w = 112;
  const h = 68;
  const g = makeGrid<TileKind>(w, h, 'C');
  const elev = makeGrid(w, h, 0);
  paintBorder(g, 'K');

  // 1) West Zone: Emerald Pinewoods & Marsh Woods (x = 1..28, z = 1..48)
  paintRect(g, 1, 1, 27, 46, 'G');
  paintRect(g, 2, 3, 5, 16, 'F');
  paintRect(g, 2, 29, 4, 15, 'F');
  paintRect(g, 15, 7, 6, 6, 'M');
  paintRect(g, 12, 31, 6, 7, 'D');

  // 2) South Zone: Saltwind Coastal Sand, Tidepools & Shallow Surf (x = 1..78, z = 47..66)
  paintRect(g, 1, 47, 74, 15, 'N');
  paintRect(g, 1, 61, 76, 6, 'W');
  paintRect(g, 22, 53, 14, 7, 'D');
  paintRect(g, 48, 52, 12, 8, 'D');
  paintRect(g, 60, 52, 11, 7, 'C'); // Sunken Crypt Sea-Temple Plaza

  // 3) East Ocean & Anchored Fleet Armada (x = 74..110, z = 1..66)
  paintRect(g, 74, 1, 36, h - 2, 'W');
  // Central Harbor Pier Spine -> Citadel Flagship Wharf
  paintRect(g, 73, 29, 14, 5, 'B');
  paintRect(g, 87, 21, 17, 21, 'C'); // Admiralty Fleet Bastion / Flagship Wharf
  paintRect(elev, 94, 24, 9, 15, 1); // Raised Flagship Command Deck
  paintRect(g, 92, 30, 2, 3, 'A');
  paintRect(g, 104, 30, 5, 3, 'B'); // East Lighthouse Breakwater

  // North Fleet Pier -> Anchored Galleys 1 & 2
  paintRect(g, 73, 12, 12, 4, 'B');
  paintRect(g, 85, 8, 9, 10, 'B'); // Docked Sea Galley I Deck
  paintRect(g, 94, 12, 4, 3, 'B');
  paintRect(g, 98, 9, 8, 9, 'B'); // Docked Sea Galley II Deck

  // South Fleet Pier -> Anchored Galleys 3 & 4
  paintRect(g, 73, 50, 12, 4, 'B');
  paintRect(g, 85, 47, 9, 10, 'B'); // Docked Sea Galley III Deck
  paintRect(g, 94, 50, 4, 3, 'B');
  paintRect(g, 98, 47, 8, 9, 'B'); // Docked Sea Galley IV Deck
  paintRect(g, 69, 51, 5, 4, 'R'); // Coastal sand road onto South Fleet Pier

  // 4) Central Canal dividing West Woods from Harbor Town (x = 32..36)
  paintRect(g, 32, 2, 5, 45, 'W');
  paintRect(g, 31, 14, 7, 4, 'B'); // North Timber Bridge
  paintRect(g, 31, 29, 7, 5, 'B'); // Grand Highway Bridge

  // 5) Main Arteries connecting Forests -> Beaches -> Harbor -> Fleet Piers
  paintRect(g, 2, 29, 72, 5, 'R');   // Grand Coast-to-Harbor Highway
  paintRect(g, 18, 14, 55, 4, 'R');  // Upper Pinewoods & Canal Street
  paintRect(g, 16, 14, 4, 38, 'R');  // Forest Trail South down to Saltwind Beach
  paintRect(g, 52, 8, 5, 46, 'R');   // Harbor Spine North-South
  paintRect(g, 70, 10, 4, 46, 'R');  // Sea-Wall Quayside Promenade
  // Re-stamp Canal Bridges cleanly
  paintRect(g, 31, 14, 7, 4, 'B');
  paintRect(g, 31, 29, 7, 5, 'B');

  // Elevated Tidecaller Acropolis (Harbor North-Center x=42..64, z=4..12)
  paintRect(elev, 42, 4, 22, 9, 1);
  paintRect(g, 42, 4, 22, 9, 'C');
  paintRect(g, 52, 13, 5, 2, 'A');

  // Slime-blighted craters in Harbor & Forest
  paintRect(g, 40, 36, 9, 7, 'M');
  paintRect(g, 60, 20, 8, 7, 'M');

  // Open west gate entry
  g[31][0] = 'R';
  g[32][0] = 'R';

  const trees: LevelMapDef['trees'] = [];
  for (let z = 4; z <= 44; z += 4) {
    trees.push({ x: 8 + (z % 5), z, scale: 1.15 });
    if (z < 24 || z > 35) trees.push({ x: 22 + ((z * 3) % 5), z: z + 1, scale: 1.05 });
  }
  trees.push(
    { x: 11, z: 48, scale: 1.0 },
    { x: 38, z: 50, scale: 0.95 },
    { x: 42, z: 22, scale: 1.05 },
    { x: 65, z: 41, scale: 1.0 }
  );

  return {
    id: 'aq',
    order: 5,
    chapterLabel: 'Chapter 1 · Aqualis Region',
    name: 'Aqualis Coast & Fleet',
    subtitle: 'Pinewoods, Beaches, Harbor City & Anchored Armada (Rank 3)',
    provinceStyle: 'aqualis',
    tier: 1,
    lvRange: 'Lv 8–10',
    recPwr: 195,
    dungeonId: 'tower_ch1',
    biome: 'harbor',
    w,
    h,
    spawn: { x: 4.5, z: 31.5 },
    tiles: g,
    elevations: elev,
    structures: [
      // Forest & Beach Landmarks
      { id: 'aq_camp_w', kind: 'tent', name: 'Pinewoods Ranger Outpost', x: 12.0, z: 24.0, blocks: true, radius: 1.4 },
      { id: 'aq_shrine_b', kind: 'shrine', name: 'Saltwind Tide Shrine', x: 38.0, z: 52.0, blocks: true, radius: 1.3 },
      { id: 'aq_braz_b', kind: 'brazier', name: 'Beach Signal Brazier', x: 58.0, z: 56.0, blocks: false },
      // Harbor Town Ward
      { id: 'aq_forge', kind: 'forge', name: 'Aqualis T1 Grand Foundry', x: 42.0, z: 42.0, blocks: true, radius: 1.8 },
      { id: 'aq_barr', kind: 'barracks', name: 'Harbor Marine Barracks', x: 42.0, z: 21.0, blocks: true, radius: 1.8 },
      { id: 'aq_tavern', kind: 'tavern', name: 'Saltwind Anchor Tavern', x: 62.0, z: 40.0, blocks: true, radius: 1.7 },
      { id: 'aq_shrine', kind: 'shrine', name: 'Tidecaller Acropolis', x: 54.0, z: 7.5, blocks: true, radius: 1.5 },
      { id: 'aq_fount', kind: 'fountain', name: 'Harbor Plaza Fountain', x: 55.0, z: 27.5, blocks: true, radius: 1.5 },
      { id: 'aq_stall1', kind: 'market_stall', name: 'Fishmonger Stall', x: 46.0, z: 26.5, blocks: true, radius: 1.1 },
      { id: 'aq_stall2', kind: 'market_stall', name: 'Marine Provisioner', x: 46.0, z: 35.5, blocks: true, radius: 1.1 },
      { id: 'aq_wt1', kind: 'watchtower', name: 'North Canal Tower', x: 68.5, z: 9.0, blocks: true, radius: 1.3 },
      { id: 'aq_wt2', kind: 'watchtower', name: 'South Quayside Tower', x: 68.5, z: 46.5, blocks: true, radius: 1.3 },
      // Piers & Anchored Fleet Armada
      { id: 'aq_gate', kind: 'gate', name: 'Admiralty Wharf Gate', x: 89.0, z: 31.5, blocks: true, radius: 1.6 },
      { id: 'aq_keep', kind: 'keep', name: 'Admiralty Blockade Bastion', x: 100.5, z: 31.5, blocks: true, radius: 2.1 },
      { id: 'aq_light', kind: 'lighthouse', name: 'Grand Aqualis Lighthouse', x: 108.0, z: 31.5, blocks: true, radius: 1.6 },
      { id: 'aq_galley1', kind: 'galley', name: 'Oozed Escort Galley', x: 89.5, z: 12.5, blocks: false },
      { id: 'aq_galley2', kind: 'galley', name: 'Harbor Caravel', x: 102.0, z: 13.0, blocks: false },
      { id: 'aq_galley3', kind: 'galley', name: 'South Fleet Brig', x: 89.5, z: 51.5, blocks: false },
      { id: 'aq_galley4', kind: 'galley', name: 'Vanguard Warship', x: 102.0, z: 51.5, blocks: false },
      { id: 'aq_ban1', kind: 'banner', name: 'Aqualis Fleet Standard', x: 86.0, z: 27.5, blocks: false },
    ],
    npcs: [
      {
        id: 'aq_smith',
        name: 'Grand Smith Vael',
        role: 'T1 Master Foundry',
        spriteKey: 'smith',
        x: 44.5,
        z: 40.5,
        questMark: '?',
        service: 'forge',
        talkLine: 'Slimes swallowed the outer pinewoods and beaches while Vex locks the piers! Craft T1 gear & Ember slots right here.',
      },
      {
        id: 'aq_harbormaster',
        name: 'Harbormaster Corin',
        role: 'Fleet Admiral',
        spriteKey: 'marshal',
        x: 61.0,
        z: 27.0,
        questMark: '!',
        service: 'choice',
        talkLine: 'Commander Vex holds the anchored fleet on Admiralty Wharf. Open the North Sea-Wall Valve and South Pier Winch to breach his blockade!',
        choicePrompt: 'Bombard Vex’s flagship pier or muster Aqualis Lancer Cavalry?',
        linearRp: 0,
        choices: [
          {
            label: 'Fire Harbor Mortar Salvo',
            hint: 'Weakens Commander Vex (-25% HP) · -25 Gold',
            reqGold: 25,
            gold: -25,
            nerfBoss: true,
            flag: { key: 'aqPlan', value: 'fleet' },
            outcome: 'Pier cannons hammer Vex’s flagship deck and thin his guard! (-25 Gold)',
          },
          {
            label: 'Muster Harbor Lancers',
            hint: 'Gain +1 Lancer Cavalry (or +24 Gold) & +6 Supplies',
            sup: 6,
            troop: { key: 'cav', label: 'Lancer Cavalry', fallbackGold: 24 },
            flag: { key: 'aqPlan', value: 'marines' },
            outcome: 'Aqualis lancers gallop down the quay under your banner! (+6 Supplies)',
          },
        ],
      },
      {
        id: 'aq_priest',
        name: 'Tide Priestess',
        role: 'One-Time Acropolis Triage',
        spriteKey: 'healer',
        x: 54.0,
        z: 10.5,
        service: 'triage',
        talkLine: 'Take the Tidecaller Spring’s triage blessing before storming the anchored warships!',
      },
    ],
    chests: [
      { id: 'aq_c1', kind: 'iron', x: 11.0, z: 10.0, gold: 18, sup: 8, timber: 4, ore: 2, seals: 1, gearRarity: 2, tier: 1, rp: 0 },
      { id: 'aq_c2', kind: 'crate', x: 25.0, z: 57.0, gold: 16, sup: 9, timber: 5, ore: 2, randomSupply: true, tier: 1, rp: 0 },
      { id: 'aq_c3', kind: 'gild', x: 54.0, z: 6.5, gold: 24, sup: 9, timber: 5, ore: 3, seals: 1, gearRarity: 3, tier: 1, rp: 0 },
      { id: 'aq_c4', kind: 'iron', x: 102.0, z: 12.0, gold: 22, sup: 8, timber: 5, ore: 3, seals: 1, gearRarity: 2, tier: 1, rp: 0 },
      { id: 'aq_c5', kind: 'gild', x: 102.0, z: 52.0, gold: 26, sup: 10, timber: 5, ore: 4, seals: 1, gearRarity: 3, tier: 1, rp: 0 },
      { id: 'aq_c6', kind: 'gild', x: 105.0, z: 31.5, gold: 32, sup: 12, timber: 7, ore: 5, pot: 2, seals: 1, gearRarity: 3, tier: 1, rp: 0 },
    ],
    enemies: [
      // Forest & Beach Live Skirmish Swarms (Demon Slimes)
      { id: 'aq_e1', foeKey: 'moss', name: 'Pinewoods Slime Pack', lv: 8, recPwr: 165, faction: 'demon', count: 3, x: 18.0, z: 22.0, patrolRadius: 2.2, skirmish: true, rp: 0, pool: ['moss', 'split_slime', 'toxic'] },
      { id: 'aq_e2', foeKey: 'split_slime', name: 'Woods Splitter Tide', lv: 8, recPwr: 172, faction: 'demon', count: 3, x: 24.0, z: 15.0, patrolRadius: 2.0, skirmish: true, rp: 0, pool: ['split_slime', 'ember', 'archer'] },
      { id: 'aq_e3', foeKey: 'toxic', name: 'Saltwind Beach Slimes', lv: 8, recPwr: 170, faction: 'demon', count: 3, x: 30.0, z: 54.0, patrolRadius: 2.4, skirmish: true, rp: 0, pool: ['toxic', 'slime', 'split_slime'] },
      { id: 'aq_e4', foeKey: 'sknight', name: 'Tidepool Slime Knights', lv: 9, recPwr: 184, faction: 'demon', count: 3, x: 52.0, z: 55.0, patrolRadius: 2.0, rp: 0, pool: ['sknight', 'toxic', 'void_slime'] },
      // Harbor Town & Piers
      { id: 'aq_e5', foeKey: 'void_slime', name: 'Harbor Void Slimes', lv: 9, recPwr: 188, faction: 'demon', count: 3, x: 46.0, z: 31.5, patrolRadius: 2.2, skirmish: true, rp: 0, pool: ['void_slime', 'split_slime', 'archer'] },
      { id: 'aq_e6', foeKey: 'sknight', name: 'Acropolis Foot Slimes', lv: 9, recPwr: 190, faction: 'demon', count: 3, x: 54.0, z: 16.5, patrolRadius: 2.0, skirmish: true, rp: 0, pool: ['sknight', 'ember', 'bone'] },
      { id: 'aq_e7', foeKey: 'ember', name: 'North Ship Pier Slimes', lv: 9, recPwr: 192, faction: 'demon', count: 3, x: 89.0, z: 13.0, patrolRadius: 1.8, rp: 0, pool: ['ember', 'void_slime', 'sknight'] },
      { id: 'aq_e8', foeKey: 'split_slime', name: 'South Fleet Ooze Swarm', lv: 9, recPwr: 194, faction: 'demon', count: 3, x: 89.0, z: 51.0, patrolRadius: 1.8, skirmish: true, rp: 0, pool: ['split_slime', 'toxic', 'archer'] },
      { id: 'aq_e9', foeKey: 'regency_shield', name: 'Admiralty Wharf Phalanx', lv: 10, recPwr: 205, faction: 'regency', count: 3, x: 84.0, z: 31.5, patrolRadius: 1.5, rp: 0, pool: ['regency_shield', 'regency_xbow', 'void_slime'] },
      { id: 'aq_boss', foeKey: 'vex', name: 'Commander Vex (Harbor Flagship)', lv: 10, recPwr: 215, faction: 'regency', count: 1, x: 97.5, z: 31.5, patrolRadius: 1.0, boss: true, rp: 20, reqPois: ['aq_sw1', 'aq_sw2'], unlocksNextMap: 'gw', pool: ['void_slime', 'regency_shield', 'regency_xbow'] },
    ],
    interactables: [
      { id: 'aq_nest1', kind: 'nest', name: 'Pinewoods Mire Nest', x: 18.0, z: 10.5, hp: 90, foeSpawn: 'split_slime' },
      { id: 'aq_nest2', kind: 'nest', name: 'Beach Driftwood Nest', x: 42.0, z: 56.0, hp: 95, foeSpawn: 'toxic' },
      { id: 'aq_brl1', kind: 'barrel', name: 'Quayside Powder Barrel', x: 64.0, z: 31.5, hp: 25 },
      { id: 'aq_brl2', kind: 'barrel', name: 'North Ship Tar Cask', x: 96.0, z: 13.5, hp: 25 },
      { id: 'aq_can1', kind: 'cannon', name: 'Harbor Sea-Wall Cannon', x: 72.0, z: 26.5, hp: 50 },
      { id: 'aq_can2', kind: 'cannon', name: 'South Pier Mortar', x: 72.0, z: 48.0, hp: 50 },
    ],
    ambushes: [
      { id: 'aq_amb1', title: 'Saltwind Tide Surge', x: 18.0, z: 47.0, radius: 2.3, foeKey: 'toxic', lv: 8, recPwr: 175, count: 3, faction: 'demon', pool: ['toxic', 'split_slime', 'archer'], ambushText: 'Toxic sea slimes erupt from the coastal tidepools!' },
      { id: 'aq_amb2', title: 'Grand Wharf Void Ambush', x: 78.0, z: 31.5, radius: 2.3, foeKey: 'void_slime', lv: 10, recPwr: 204, count: 3, faction: 'demon', pool: ['void_slime', 'sknight', 'archer'], ambushText: 'Veyl-Mire Void Slimes climb onto the flagship causeway!' },
    ],
    mapPois: [
      { id: 'aq_poi_lookout', kind: 'lookout', name: 'Pinewoods Canopy Spire', x: 10.5, z: 29.0, radius: 1.8 },
      { id: 'aq_poi_cache', kind: 'cache', name: 'Saltwind Wreck Salvage', x: 26.0, z: 58.0, radius: 1.8 },
      { id: 'aq_poi_rift', kind: 'rift', name: 'Harbor Void Fissure', x: 64.0, z: 23.0, radius: 1.8 },
      { id: 'aq_sw1', kind: 'switch', name: 'North Fleet Chain Lock', x: 100.0, z: 15.0, radius: 2.0 },
      { id: 'aq_sw2', kind: 'switch', name: 'South Pier Flood Winch', x: 100.0, z: 49.0, radius: 2.0 },
    ],
    clashes: [
      { x: 34.0, z: 27.0, allyKey: 'halberd', foeKey: 'split_slime' },
      { x: 66.0, z: 35.0, allyKey: 'knight', foeKey: 'void_slime' },
    ],
    gates: [
      { id: 'aq_world', label: 'Kingdom Map', x: 2.0, z: 31.5, target: 'world' },
      { id: 'aq_gate_crypt', label: 'Sunken Tidepool Depths', x: 64.0, z: 55.5, target: 'sm_tidepool' },
    ],
    trees,
    rocks: [
      { x: 8.0, z: 50.0, scale: 1.2 },
      { x: 36.0, z: 57.0, scale: 1.3 },
      { x: 68.0, z: 16.0, scale: 1.2 },
    ],
  };
}

// 6. Greywatch Keep (Chapter 2 — Skeleton Legion Highlands Citadel & Archlich Morvath)
function buildGreywatch(): LevelMapDef {
  const w = 42;
  const h = 30;
  const g = makeGrid<TileKind>(w, h, 'S');
  const elev = makeGrid(w, h, 0);
  paintBorder(g, 'K');
  paintRect(g, 14, 1, 3, h - 2, 'W');
  paintRect(g, 13, 13, 5, 4, 'B');
  paintRect(g, 18, 5, 21, 20, 'C');
  paintRect(g, 2, 13, 11, 4, 'R');
  paintRect(g, 18, 13, 20, 4, 'R');
  paintRect(g, 3, 5, 9, 6, 'M');
  paintRect(g, 22, 6, 10, 6, 'M');
  paintRect(g, 23, 18, 11, 6, 'M');
  // Tier 1 Courtyard Terrace (x >= 18) with ramp at x=18, z=14..15
  paintRect(elev, 18, 3, 22, 24, 1);
  g[14][18] = 'A';
  g[15][18] = 'A';
  // Tier 2 Necropolis Citadel Dais (x >= 30, z: 8..22) with ramp at x=30, z=14..15
  paintRect(elev, 30, 8, 10, 14, 2);
  g[14][30] = 'A';
  g[15][30] = 'A';
  g[15][1] = 'R';

  const trees: LevelMapDef['trees'] = [];
  for (let i = 0; i < 14; i++) {
    trees.push({
      x: 3 + (i % 4) * 2.5,
      z: i < 7 ? 3 + (i % 3) * 2.5 : 22 + (i % 3) * 2.2,
      snow: i % 2 === 0,
      dead: i % 2 === 1,
      scale: 1.1,
    });
  }

  return {
    id: 'gw',
    order: 6,
    chapterLabel: 'Chapter 2 · Skeleton Legion',
    name: 'Greywatch Citadel',
    subtitle: 'Frozen Ossuary, Skeleton Legion & Archlich Morvath',
    provinceStyle: 'greywatch',
    tier: 1,
    lvRange: 'Lv 10–13',
    recPwr: 255,
    dungeonId: 'tower_ch1',
    biome: 'fortress',
    w,
    h,
    spawn: { x: 4.0, z: 15.0 },
    tiles: g,
    elevations: elev,
    structures: [
      { id: 'gw_shrine', kind: 'shrine', name: 'Dawnlight Shrine', x: 9.5, z: 8.5, blocks: true, radius: 1.2 },
      { id: 'gw_forge', kind: 'forge', name: 'Highland Field Forge', x: 9.5, z: 22.0, blocks: true, radius: 1.5 },
      { id: 'gw_t1', kind: 'watchtower', name: 'North Bastion Tower', x: 20.5, z: 7.0, blocks: true, radius: 1.4 },
      { id: 'gw_t2', kind: 'watchtower', name: 'South Bastion Tower', x: 20.5, z: 23.0, blocks: true, radius: 1.4 },
      { id: 'gw_b1', kind: 'brazier', name: 'Bone Brazier', x: 26.5, z: 11.5, blocks: true, radius: 0.9 },
      { id: 'gw_b2', kind: 'brazier', name: 'Bone Brazier', x: 26.5, z: 18.5, blocks: true, radius: 0.9 },
      { id: 'gw_bar1', kind: 'barricade', name: 'Ossuary Stakes', x: 19.5, z: 11.8, blocks: false },
      { id: 'gw_pike1', kind: 'skull_pike', name: 'Lich Skull Spike', x: 29.8, z: 12.2, blocks: false },
      { id: 'gw_keep', kind: 'gate', name: 'Necropolis Doors', x: 37.5, z: 15.0, blocks: true, radius: 2.0 },
    ],
    npcs: [
      {
        id: 'gw_watchman',
        name: 'Chaplain Thorne',
        role: 'One-Time Solar Triage',
        spriteKey: 'healer',
        x: 9.5,
        z: 10.5,
        questMark: '?',
        service: 'triage',
        talkLine: 'Skeletons rise again from fallen Bone Piles! Bring Light or Fire skills—or Fire Flasks—to purify them forever.',
      },
      {
        id: 'gw_smith',
        name: 'Royal Armorer',
        role: 'Highland Forge',
        spriteKey: 'smith',
        x: 9.5,
        z: 20.0,
        service: 'forge',
        talkLine: 'Rank 4 opens after shattering Archlich Morvath’s Citadel! Temper slots to +10 and brew Fire Flasks.',
      },
      {
        id: 'gw_vanguard',
        name: 'Marshal Kael',
        role: 'Siege Lead',
        spriteKey: 'vanguard',
        x: 22.0,
        z: 11.2,
        questMark: '!',
        service: 'choice',
        talkLine: 'Archlich Morvath commands the raised Skeleton Legion behind the North Soul Lock!',
        choicePrompt: 'Bombard the Bone Dais with Solar oil or deploy a Siege Catapult?',
        linearRp: 0,
        choices: [
          {
            label: 'Launch Solar Pitch Salvo',
            hint: 'Weakens Archlich Morvath (-25% HP) · -25 Gold',
            reqGold: 25,
            gold: -25,
            nerfBoss: true,
            flag: { key: 'gwPlan', value: 'salvo' },
            outcome: 'Blazing pitch barrels scatter Morvath’s Skeleton Phalanx! (-25 Gold)',
          },
          {
            label: 'Deploy Siege Catapult',
            hint: 'Gain +1 Siege Catapult (or +30 Gold) & +2 Potions',
            pot: 2,
            troop: { key: 'cat', label: 'Siege Catapult', fallbackGold: 30 },
            flag: { key: 'gwPlan', value: 'catapult' },
            outcome: 'Engineers wheel a primed catapult onto the frost courtyard!',
          },
        ],
      },
    ],
    chests: [
      { id: 'gw_c1', kind: 'gild', x: 22.0, z: 26.0, gold: 32, sup: 11, timber: 7, ore: 5, seals: 1, gearRarity: 4, tier: 1, rp: 0 },
      { id: 'gw_c2', kind: 'iron', x: 31.0, z: 6.5, gold: 24, sup: 10, timber: 6, ore: 4, pot: 1, seals: 1, tier: 1, rp: 0 },
      { id: 'gw_c3', kind: 'crate', x: 4.5, z: 6.0, gold: 18, sup: 10, timber: 5, ore: 3, randomSupply: true, tier: 1, rp: 0 },
      { id: 'gw_c4', kind: 'iron', x: 11.0, z: 26.5, gold: 22, sup: 9, timber: 5, ore: 3, seals: 1, gearRarity: 3, tier: 1, rp: 0 },
      { id: 'gw_c5', kind: 'crate', x: 35.5, z: 23.0, gold: 23, sup: 10, timber: 6, ore: 4, pot: 1, randomSupply: true, tier: 1, rp: 0 },
    ],
    enemies: [
      { id: 'gw_e1', foeKey: 'skel_warrior', name: 'Bridgehead Bone Legion', lv: 10, recPwr: 225, faction: 'demon', count: 3, x: 16.0, z: 15.0, patrolRadius: 1.4, skirmish: true, rp: 0, pool: ['skel_warrior', 'skel_archer'] },
      { id: 'gw_e2', foeKey: 'skel_phalanx', name: 'Courtyard Dread Phalanx', lv: 11, recPwr: 240, faction: 'demon', count: 3, x: 25.0, z: 15.0, patrolRadius: 2.0, rp: 0, pool: ['skel_phalanx', 'skel_archer', 'skel_warrior'] },
      { id: 'gw_e3', foeKey: 'skel_mage', name: 'South Ramp Bonecallers', lv: 11, recPwr: 248, faction: 'demon', count: 3, x: 28.0, z: 22.5, patrolRadius: 1.5, skirmish: true, rp: 0, pool: ['skel_mage', 'skel_warrior', 'skel_archer'] },
      { id: 'gw_e4', foeKey: 'skel_reaper', name: 'Frost Ossuary Reapers', lv: 11, recPwr: 244, faction: 'demon', count: 3, x: 6.5, z: 24.5, patrolRadius: 1.6, skirmish: true, rp: 0, pool: ['skel_reaper', 'skel_warrior'] },
      { id: 'gw_e5', foeKey: 'skel_phalanx', name: 'North Bastion Undead', lv: 11, recPwr: 252, faction: 'demon', count: 3, x: 24.5, z: 7.5, patrolRadius: 1.7, rp: 0, pool: ['skel_phalanx', 'skel_mage', 'skel_archer'] },
      { id: 'gw_e6', foeKey: 'skel_reaper', name: 'Gatehouse Deathguard', lv: 12, recPwr: 262, faction: 'demon', count: 3, x: 31.5, z: 19.0, patrolRadius: 1.2, rp: 0, pool: ['skel_reaper', 'skel_phalanx', 'skel_mage'] },
      { id: 'gw_boss', foeKey: 'archlich_morvath', name: 'Archlich Morvath (Ch.2 Boss)', lv: 12, recPwr: 275, faction: 'demon', count: 1, x: 34.5, z: 15.0, patrolRadius: 0.8, boss: true, rp: 35, reqPois: ['gw_sw1'], pool: ['skel_phalanx', 'skel_mage', 'skel_reaper'] },
    ],
    interactables: [
      { id: 'gw_tot1', kind: 'totem', name: 'Courtyard Bone Totem', x: 22.5, z: 19.0, hp: 105, foeSpawn: 'skel_warrior' },
      { id: 'gw_tot2', kind: 'totem', name: 'Ossuary Soul Obelisk', x: 28.5, z: 10.5, hp: 105, foeSpawn: 'skel_archer' },
      { id: 'gw_brl1', kind: 'barrel', name: 'Alchemical Fire Cask', x: 26.5, z: 15.0, hp: 25 },
      { id: 'gw_brl2', kind: 'barrel', name: 'Dais Oil Barrel', x: 31.8, z: 14.5, hp: 25 },
    ],
    ambushes: [
      { id: 'gw_amb1', title: 'Risen Snowdrift Ambush', x: 12.0, z: 15.0, radius: 1.9, foeKey: 'skel_warrior', lv: 10, recPwr: 228, count: 3, faction: 'demon', pool: ['skel_warrior', 'skel_reaper', 'skel_archer'], ambushText: 'Skeletons claw straight up out of the frozen snowdrifts!' },
      { id: 'gw_amb2', title: 'Necropolis Dais Ambush', x: 29.5, z: 15.0, radius: 1.8, foeKey: 'skel_mage', lv: 11, recPwr: 256, count: 3, faction: 'demon', pool: ['skel_mage', 'skel_phalanx', 'skel_reaper'], ambushText: 'Necro Bonecallers raise an undead shieldwall!' },
    ],
    mapPois: [
      { id: 'gw_poi_lookout', kind: 'lookout', name: 'West Ridge Watchpost', x: 6.5, z: 6.5, radius: 1.6 },
      { id: 'gw_poi_cache', kind: 'cache', name: 'Siege Timber Stockpile', x: 20.5, z: 24.0, radius: 1.6 },
      { id: 'gw_poi_rift', kind: 'rift', name: 'Soulglass Necro Conduit', x: 26.5, z: 6.5, radius: 1.6 },
      { id: 'gw_sw1', kind: 'switch', name: 'North Ward Soul Lock', x: 23.0, z: 7.5, radius: 1.8 },
    ],
    clashes: [
      { x: 21.0, z: 18.0, allyKey: 'knight', foeKey: 'skel_warrior' },
      { x: 29.0, z: 11.0, allyKey: 'halberd', foeKey: 'skel_phalanx' },
    ],
    gates: [
      { id: 'gw_world', label: 'Kingdom Map', x: 2.2, z: 15.0, target: 'world' },
    ],
    trees,
    rocks: [
      { x: 6.5, z: 6.0, scale: 1.5 },
      { x: 11.5, z: 26.0, scale: 1.4 },
      { x: 34.5, z: 24.5, scale: 1.6 },
    ],
  };
}

// 7. Sunken Tidepool Depths (Chapter 1 Optional Sub-Map linked from Aqualis South-East Ward)
function buildSunkenTidepool(): LevelMapDef {
  const w = 44;
  const h = 32;
  const g = makeGrid<TileKind>(w, h, 'W');
  const elev = makeGrid(w, h, 0);
  paintBorder(g, 'K');
  // West Entry Dock + Mid Crypt Chamber + East Warden Sanctum
  paintRect(g, 2, 10, 11, 12, 'C');
  paintRect(g, 13, 14, 6, 4, 'B');
  paintRect(g, 19, 6, 11, 20, 'C');
  paintRect(g, 21, 13, 7, 6, 'M');
  paintRect(g, 30, 14, 4, 4, 'B');
  paintRect(g, 34, 8, 8, 16, 'C');
  // Raised East Boss Dais
  paintRect(elev, 34, 8, 8, 16, 1);
  paintRect(g, 34, 15, 2, 2, 'A');
  // North Shrine Alcove
  paintRect(elev, 20, 6, 9, 5, 1);
  paintRect(g, 23, 11, 3, 1, 'A');

  return {
    id: 'sm_tidepool',
    order: 7,
    chapterLabel: 'Chapter 1 · Tidepool Depths',
    name: 'Sunken Tidepool Depths',
    subtitle: 'Flooded Sea-Crypts & Abyssal Warden Krell',
    provinceStyle: 'aqualis',
    tier: 1,
    lvRange: 'Lv 8–10',
    recPwr: 172,
    dungeonId: 'dng_tidepool',
    biome: 'harbor',
    w,
    h,
    spawn: { x: 5.5, z: 16.0 },
    tiles: g,
    elevations: elev,
    structures: [
      { id: 'sm_shrine', kind: 'shrine', name: 'Drowned Sea-Shrine', x: 24.5, z: 8.5, blocks: true, radius: 1.3 },
      { id: 'sm_gate', kind: 'gate', name: 'Abyssal Floodgate', x: 36.0, z: 16.0, blocks: true, radius: 1.6 },
      { id: 'sm_b1', kind: 'brazier', name: 'Crypt Brazier', x: 10.5, z: 13.0, blocks: false },
      { id: 'sm_b2', kind: 'brazier', name: 'Sanctum Brazier', x: 32.5, z: 13.0, blocks: false },
      { id: 'sm_pil1', kind: 'ruin_pillar', name: 'Tideworn Column', x: 21.0, z: 22.0, blocks: false },
      { id: 'sm_bar1', kind: 'barricade', name: 'Harbor Barricade', x: 27.5, z: 22.0, blocks: false },
    ],
    npcs: [
      {
        id: 'sm_scout',
        name: 'Diver Corvus',
        role: 'Harbor Sapper',
        spriteKey: 'ranger',
        x: 7.5,
        z: 13.5,
        questMark: '?',
        service: 'talk',
        talkLine: 'Abyssal Warden Krell sealed the inner floodgate with a brine-ward! Throw the Sunken Sluice Valve in the south gallery before challenging him.',
      },
    ],
    chests: [
      { id: 'sm_c1', kind: 'iron', x: 21.5, z: 8.0, gold: 18, sup: 8, timber: 4, ore: 4, seals: 1, gearRarity: 2, tier: 1, rp: 0 },
      { id: 'sm_c2', kind: 'gild', x: 39.5, z: 21.0, gold: 26, sup: 9, timber: 5, ore: 5, seals: 1, gearRarity: 3, tier: 1, rp: 0 },
    ],
    enemies: [
      { id: 'sm_e1', foeKey: 'regency_shield', name: 'Drowned Gate Guard', lv: 8, recPwr: 155, faction: 'regency', count: 3, x: 15.5, z: 16.0, patrolRadius: 1.4, rp: 0, pool: ['regency_shield', 'toxic', 'regency_xbow'] },
      { id: 'sm_e2', foeKey: 'void_slime', name: 'Brine Void Oozes', lv: 9, recPwr: 168, faction: 'demon', count: 3, x: 24.5, z: 16.5, patrolRadius: 1.8, rp: 0, pool: ['void_slime', 'split_slime', 'bone'] },
      { id: 'sm_e3', foeKey: 'sknight', name: 'South Crypt Wardens', lv: 9, recPwr: 174, faction: 'demon', count: 3, x: 24.5, z: 23.0, patrolRadius: 1.6, rp: 0, pool: ['sknight', 'archer', 'void_slime'] },
      { id: 'sm_boss', foeKey: 'tide_warden', name: 'Abyssal Warden Krell', lv: 9, recPwr: 186, faction: 'demon', count: 1, x: 39.0, z: 16.0, patrolRadius: 0.8, boss: true, rp: 6, reqPois: ['sm_sw1'], pool: ['void_slime', 'regency_shield', 'sknight'] },
    ],
    ambushes: [
      { id: 'sm_amb1', title: 'Sluice Chamber Surge', x: 27.5, z: 20.0, radius: 1.8, foeKey: 'void_slime', lv: 9, recPwr: 170, count: 3, faction: 'demon', pool: ['void_slime', 'toxic', 'archer'], ambushText: 'Sea-slimes boil up from the flooded drainage grates!' },
    ],
    mapPois: [
      { id: 'sm_sw1', kind: 'switch', name: 'Sunken Sluice Valve', x: 24.5, z: 24.5, radius: 1.8 },
      { id: 'sm_camp1', kind: 'camp', name: 'Dry Pier Field Camp', x: 6.0, z: 20.0, radius: 1.6 },
      { id: 'sm_cache', kind: 'cache', name: 'Smuggler Salvage Crate', x: 21.0, z: 18.0, radius: 1.6 },
    ],
    clashes: [
      { x: 20.5, z: 13.5, allyKey: 'halberd', foeKey: 'toxic' },
    ],
    gates: [
      { id: 'sm_to_aq', label: 'Aqualis Saltwind Shore', x: 3.5, z: 16.0, target: 'aq' },
      { id: 'sm_world', label: 'Kingdom Map', x: 5.5, z: 21.0, target: 'world' },
    ],
    trees: [],
    rocks: [
      { x: 9.5, z: 20.5, scale: 1.2 },
      { x: 36.5, z: 10.5, scale: 1.3 },
    ],
  };
}

export const LEVEL_MAPS: Record<MapId, LevelMapDef> = {
  vg: buildBrindleHollow(),
  hv: buildReedwater(),
  tw_out: buildKarrowgateOutskirts(),
  tw_keep: buildKarrowgateKeep(),
  aq: buildAqualis(),
  gw: buildGreywatch(),
  sm_tidepool: buildSunkenTidepool(),
};

export const MAP_ORDER: MapId[] = ['vg', 'hv', 'tw_out', 'tw_keep', 'aq', 'sm_tidepool', 'gw'];

export function provinceOfMap(mapId: MapId): ProvinceStyle {
  return LEVEL_MAPS[mapId]?.provinceStyle || 'brindle';
}
