import { AscensionKey, ClassKey, DecisionIconKey } from './sprites';

export const T = 16;
export const W = 20;
export const H = 14;
export const WW = 240;
export const WH = 160;
export const RY = 80;
export const WX0 = 18;
export const WX1 = 222;
export const WY0 = 14;
export const WY1 = 146;

export type ElementKey = 'fire' | 'water' | 'earth' | 'wind' | 'light' | 'dark';
export type CoreElementKey = 'fire' | 'water' | 'earth' | 'wind';

export interface ElementMetaDef {
  key: ElementKey;
  name: string;
  color: string;
  badgeBg: string;
  counters?: CoreElementKey;
  effectShort: string;
  desc: string;
}

export const CORE_ELEMENTS: CoreElementKey[] = ['fire', 'water', 'earth', 'wind'];

export const ELEMENTS_META: Record<ElementKey, ElementMetaDef> = {
  fire: {
    key: 'fire',
    name: 'Fire',
    color: '#ff7847',
    badgeBg: '#381812',
    counters: 'wind',
    effectShort: 'Scorch & Armor Melt',
    desc: 'Burns targets over time and melts heavy armor (+20% vs Wind).',
  },
  water: {
    key: 'water',
    name: 'Water',
    color: '#52b8ff',
    badgeBg: '#122638',
    counters: 'fire',
    effectShort: 'Chill & Tempo Slow',
    desc: 'Chills foes, slowing their movement & attack speed (+20% vs Fire).',
  },
  earth: {
    key: 'earth',
    name: 'Earth',
    color: '#d4a359',
    badgeBg: '#2c2214',
    counters: 'water',
    effectShort: 'Stagger & Bastion Guard',
    desc: 'Staggers attackers and reinforces squad armor (+20% vs Water).',
  },
  wind: {
    key: 'wind',
    name: 'Wind',
    color: '#72e3a4',
    badgeBg: '#122b1e',
    counters: 'earth',
    effectShort: 'Gale Knockback & Haste',
    desc: 'Pushes rushing enemies back and sharpens tempo (+20% vs Earth).',
  },
  light: {
    key: 'light',
    name: 'Light',
    color: '#ffe680',
    badgeBg: '#2e2612',
    effectShort: 'Lightning & Purification (No Counters)',
    desc: 'Sovereign radiance encompassing Lightning. Interrupts enemy telegraphs & cleanses corruption. Has no counters.',
  },
  dark: {
    key: 'dark',
    name: 'Dark',
    color: '#c77dff',
    badgeBg: '#231333',
    effectShort: 'Void & Chaos Corruption (No Counters)',
    desc: 'Power of the Unmaking Trinity. Ignores the 4-element counter wheel completely.',
  },
};

export function getElementAdvantage(atkEl?: ElementKey, defEl?: ElementKey): number {
  if (!atkEl || !defEl) return 1;
  if (atkEl === 'light' || atkEl === 'dark' || defEl === 'light' || defEl === 'dark') return 1;
  return ELEMENTS_META[atkEl]?.counters === defEl ? 1.2 : 1;
}

export type EquipSlot = 'w' | 'h' | 'a' | 'c';
export type EquipSlotKey = EquipSlot | 'c2';
export type TroopKey =
  | 'soldier'
  | 'barcher'
  | 'knight'
  | 'cleric'
  | 'halberd'
  | 'apprentice'
  | 'cav'
  | 'cat'
  | 'paladin';
export type FoeFaction = 'warlords' | 'regency' | 'crusade' | 'demon';
export type ProvinceStyle = 'brindle' | 'aqualis' | 'heartland' | 'greywatch' | 'eldoria' | 'sandhar' | 'maren';

export interface ProvinceMetaDef {
  key: ProvinceStyle;
  name: string;
  element: ElementKey;
  archLabel: string;
  gearPrefixes: Record<'w' | 'h' | 'a', string>;
  gearAccentName: string;
}

export const PROVINCE_META: Record<ProvinceStyle, ProvinceMetaDef> = {
  brindle: {
    key: 'brindle',
    name: 'Brindle March',
    element: 'earth',
    archLabel: 'Timber Cottages & Turf Palisades',
    gearPrefixes: { w: 'Brindle Marsh', h: 'Mire-Guard', a: 'Exile Thatch' },
    gearAccentName: 'Earth · Marsh Salvage',
  },
  aqualis: {
    key: 'aqualis',
    name: 'Aqualis Coast',
    element: 'water',
    archLabel: 'Sea-Stone Docks, Lighthouses & Galleys',
    gearPrefixes: { w: 'Tidewall', h: 'Brine-Steel', a: 'Mariner Scale' },
    gearAccentName: 'Water · Harbor Forged',
  },
  heartland: {
    key: 'heartland',
    name: 'Crownhold Heartland',
    element: 'light',
    archLabel: 'Limestone Keeps, Windmills & Royal Flags',
    gearPrefixes: { w: 'Crownhold', h: 'Senate Silver', a: 'Royal Plate' },
    gearAccentName: 'Light · Royal Forged',
  },
  greywatch: {
    key: 'greywatch',
    name: 'Greywatch Highlands',
    element: 'dark',
    archLabel: 'Basalt Citadels, Slate Peaks & Braziers',
    gearPrefixes: { w: 'Greywatch', h: 'Basalt Horned', a: 'Frostpeak' },
    gearAccentName: 'Dark · Highland Basalt',
  },
  eldoria: {
    key: 'eldoria',
    name: 'Eldoria Deepwood',
    element: 'wind',
    archLabel: 'Dark-Oak Halls & Canopy Shrines',
    gearPrefixes: { w: 'Thornwood', h: 'Stag-Crest', a: 'Glade-Leaf' },
    gearAccentName: 'Wind · Deepwood Craft',
  },
  sandhar: {
    key: 'sandhar',
    name: 'Sandhar Dunes',
    element: 'fire',
    archLabel: 'Sandstone Domes & Palm Oases',
    gearPrefixes: { w: 'Sun-Forged', h: 'Dune-Turban', a: 'Gilded Silk' },
    gearAccentName: 'Fire · Sandhar Brass',
  },
  maren: {
    key: 'maren',
    name: 'Maren Isles',
    element: 'light',
    archLabel: 'Sapphire Beacons & Cliff Naval Forts',
    gearPrefixes: { w: 'Corsair', h: 'Storm-Crest', a: 'Abyssal Mail' },
    gearAccentName: 'Light · Storm Beacons',
  },
};

export const KEYS: ClassKey[] = ['sword', 'ranger', 'mage'];

// ---- Hardcore Progression: Steep Level XP & Strictly Linear Rank Gates ----
export const HERO_LV_XP = (lv: number): number => Math.round(38 * Math.pow(Math.max(1, lv), 1.65));

// Rank Points (RP) are scarce and earned strictly from major Story Bosses, first-time Dungeon clears, and 10th-floor Tower bosses.
export const HERO_LV_MILESTONE_RP: Record<number, number> = {};

export const RNM = [
  'Exiled Officer',
  'Bastion Warden',
  'Field Captain',
  'Frontier Marshal',
  'Vanguard Knight',
  'Abyssal Scourge',
  'Realm Commander',
];
// Hard Ranking: Rank 1 = 2 troops, Rank 3 = 3 troops (25 RP / end of Prologue), Rank 4 = 80 RP (Ch.2), Rank 7 = 4 troops (260 RP)
export const RN = [0, 10, 25, 80, 130, 190, 260];

export const RANK_TROOP_CAP: Record<number, number> = {
  1: 2,
  2: 2,
  3: 3,
  4: 3,
  5: 3,
  6: 3,
  7: 4,
};

export interface ClassDef {
  n: string;
  hp: number;
  atk: number;
  sk: string;
  skDesc: string;
  skRange: number;
  skCooldown: number;
  d: string;
}

export const CL: Record<ClassKey, ClassDef> = {
  sword: {
    n: 'Swordsman',
    hp: 34,
    atk: 4,
    sk: 'Vorpal Cleave',
    skDesc: 'SAO twin-arc shockwave slash dealing 2.1x ATK damage & knockback.',
    skRange: 64,
    skCooldown: 10,
    d: 'Swordsman: disciplined frontline officer. Guard stance, Sword Skills & Starburst Eclipse OA.',
  },
  ranger: {
    n: 'Ranger',
    hp: 27,
    atk: 4,
    sk: 'Meteor Volley',
    skDesc: 'Rains high-velocity arrows across a target zone for 1.95x ATK AoE damage.',
    skRange: 138,
    skCooldown: 10,
    d: 'Ranger: keen-eyed marksman. Long range, Crit/SPD, and Phantom Tempest OA.',
  },
  mage: {
    n: 'Mage',
    hp: 24,
    atk: 3,
    sk: 'Crimson Meteor',
    skDesc: 'Summons an arcane impact seal & flame pillars across a target zone.',
    skRange: 148,
    skCooldown: 10,
    d: 'Mage: war-caster of the exiled vanguard. Elemental rings & Astral Judgment OA.',
  },
};

export interface UltimateSkillDef {
  name: string;
  subtitle: string;
  color: string;
  shieldBreak: number;
  dmgMult: number;
  desc: string;
}

export const ULTIMATE_SKILLS: Record<ClassKey, UltimateSkillDef> = {
  sword: {
    name: 'Starburst Eclipse',
    subtitle: '7-Hit Twin-Blade OA Barrage · Breaks 3 Shields',
    color: '#ffe066',
    shieldBreak: 3,
    dmgMult: 3.1,
    desc: 'Unleashes 7 crossing crescent slashes across the frontline, breaking 3 Shields of any Element and hurling foes back.',
  },
  ranger: {
    name: 'Phantom Tempest',
    subtitle: 'Guaranteed-Crit Arrow Storm · Breaks 3 Shields + Chill',
    color: '#72e3a4',
    shieldBreak: 3,
    dmgMult: 2.85,
    desc: 'Vaults through wind trails and rains 6 guaranteed-crit piercing bolts across the battlefield, breaking 3 Shields.',
  },
  mage: {
    name: 'Astral Judgment',
    subtitle: 'Celestial Orbital Beam · Breaks 3 Shields + 14% Squad Heal',
    color: '#72d6ff',
    shieldBreak: 3,
    dmgMult: 2.95,
    desc: 'Calls down twin celestial rings and an orbital beam that hits all enemies, breaks 3 Shields, purifies Bones, and heals allies 14%.',
  },
};

export interface TacticalSkillDef {
  name: string;
  desc: string;
  cd: number;
}

export const TACTICAL_SKILLS: Record<ClassKey, TacticalSkillDef> = {
  sword: {
    name: 'Sonic Leap',
    desc: 'Lunging SAO dash toward enemies, bracing for -45% incoming DMG + Guard aura.',
    cd: 6.5,
  },
  ranger: {
    name: 'Phantom Step',
    desc: 'Acrobatic retreat out of melee danger, gaining +25% Crit & +30% ATK speed.',
    cd: 6.0,
  },
  mage: {
    name: 'Flash Blink',
    desc: 'Warps clear of melee threats while launching an arcane spark at the nearest foe.',
    cd: 6.5,
  },
};

export interface AscensionDef {
  key: AscensionKey;
  baseClass: ClassKey;
  element: CoreElementKey;
  name: string;
  title: string;
  bonusHp: number;
  bonusAtk: number;
  bonusDef: number;
  bonusCrit: number;
  bonusSpd: number;
  bonusSkl: number;
  range: number;
  sk: string;
  skDesc: string;
  skRange: number;
  skCooldown: number;
  passiveDesc: string;
}

export const ASCENSIONS: Record<ClassKey, AscensionDef[]> = {
  sword: [
    {
      key: 'vanguard',
      baseClass: 'sword',
      element: 'earth',
      name: 'Shieldbearer',
      title: 'Tier 1 · Earth Bastion',
      bonusHp: 10,
      bonusAtk: 1,
      bonusDef: 2,
      bonusCrit: 1,
      bonusSpd: 1,
      bonusSkl: 6,
      range: 22,
      sk: 'Shield Bash',
      skDesc: 'Slams earth & shield for 2.3x ATK AoE shockwave, staggers foes, and grants nearby allies +15% armor for 5s.',
      skRange: 72,
      skCooldown: 10.5,
      passiveDesc: '+10 Max HP · +2 DEF · Earth attunement · Nearby squad takes 10% less damage.',
    },
    {
      key: 'marshal',
      baseClass: 'sword',
      element: 'fire',
      name: 'Bladedancer',
      title: 'Tier 1 · Fire Duelist',
      bonusHp: 5,
      bonusAtk: 2,
      bonusDef: 0,
      bonusCrit: 5,
      bonusSpd: 4,
      bonusSkl: 10,
      range: 24,
      sk: 'Ember Slash',
      skDesc: 'Twin heated arcs dealing 2.6x ATK to primary target & nearby foes while scorching armor.',
      skRange: 74,
      skCooldown: 10.0,
      passiveDesc: '+2 ATK · +5% Crit · +4 SPD · Fire attunement · Cleaves scorch enemy DEF.',
    },
  ],
  ranger: [
    {
      key: 'sharpshooter',
      baseClass: 'ranger',
      element: 'wind',
      name: 'Marksman',
      title: 'Tier 1 · Wind Bowman',
      bonusHp: 4,
      bonusAtk: 2,
      bonusDef: 0,
      bonusCrit: 7,
      bonusSpd: 3,
      bonusSkl: 10,
      range: 102,
      sk: 'Gale Volley',
      skDesc: 'Fires wind-guided arrows dealing 2.3x ATK in target zone and knocking rushing foes back.',
      skRange: 154,
      skCooldown: 10.5,
      passiveDesc: '+7% Crit · 102 Range · Wind attunement · Cuts through half of enemy Shieldwall DR.',
    },
    {
      key: 'stalker',
      baseClass: 'ranger',
      element: 'water',
      name: 'Pathfinder',
      title: 'Tier 1 · Water Skirmisher',
      bonusHp: 6,
      bonusAtk: 2,
      bonusDef: 0,
      bonusCrit: 8,
      bonusSpd: 6,
      bonusSkl: 12,
      range: 46,
      sk: 'Tide Ambush',
      skDesc: 'Strikes target in a chilling mist burst for 2.5x ATK, applying Chill (-25% SPD) + bleed.',
      skRange: 96,
      skCooldown: 10.0,
      passiveDesc: '+8% Crit · +6 SPD · Water attunement · Strikes inflict light bleed & Chill.',
    },
  ],
  mage: [
    {
      key: 'pyromancer',
      baseClass: 'mage',
      element: 'fire',
      name: 'Ember Adept',
      title: 'Tier 1 · Fire Scholar',
      bonusHp: 4,
      bonusAtk: 2,
      bonusDef: 0,
      bonusCrit: 3,
      bonusSpd: 2,
      bonusSkl: 16,
      range: 92,
      sk: 'Cinder Burst',
      skDesc: 'Hurls an expanding ember sphere (52px radius) dealing AoE Fire blast damage + Scorch.',
      skRange: 158,
      skCooldown: 10.5,
      passiveDesc: '+16% Skill Dmg · Fire attunement · Widened flame blast & armor scorch.',
    },
    {
      key: 'arcanist',
      baseClass: 'mage',
      element: 'water',
      name: 'Tide Weaver',
      title: 'Tier 1 · Water Channeler',
      bonusHp: 8,
      bonusAtk: 1,
      bonusDef: 1,
      bonusCrit: 2,
      bonusSpd: 4,
      bonusSkl: 12,
      range: 90,
      sk: 'Surging Pulse',
      skDesc: 'Sends tidal bolts across up to 3 enemies (chilling them) and restores 7% HP to your hero & allies.',
      skRange: 155,
      skCooldown: 10.0,
      passiveDesc: '+8 HP · +1 DEF · Water attunement · Chills targets & lightly mends squad.',
    },
  ],
};

export const ASCENSION_MAP: Record<AscensionKey, AscensionDef> = Object.values(ASCENSIONS)
  .flat()
  .reduce((acc, def) => {
    acc[def.key] = def;
    return acc;
  }, {} as Record<AscensionKey, AscensionDef>);

// ---- 18 Elemental Skills (Element is baked into each Skill — no manual element switching!) ----
export interface ElementalSkillDef {
  id: string;
  baseClass: ClassKey;
  element: ElementKey;
  name: string;
  range: number;
  radius: number;
  cooldown: number;
  dmgMult: number;
  unlockType: 'starter' | 'lv' | 'ascension' | 'tome';
  unlockVal: string | number;
  unlockLabel: string;
  interruptsTelegraph?: boolean;
  stopsSlimeSplit?: boolean;
  purifiesBones?: boolean;
  shattersGuard?: boolean;
  knockback?: number;
  healPct?: number;
  comboTag: string;
  shortDesc: string;
  desc: string;
}

export const ELEMENTAL_SKILLS: ElementalSkillDef[] = [
  // SWORDSMAN (6 Elements — SAO Sword Arts)
  {
    id: 'sw_earth_cleave',
    baseClass: 'sword',
    element: 'earth',
    name: 'Horizontal Square',
    range: 72,
    radius: 34,
    cooldown: 6.0,
    dmgMult: 1.62,
    unlockType: 'starter',
    unlockVal: 1,
    unlockLabel: 'Starter Sword Art',
    shattersGuard: true,
    knockback: 18,
    comboTag: 'Earth 4-Hit · Triggers Shrapnel w/ Wind',
    shortDesc: '1.62× Earth 4-hit + shatters Guard',
    desc: 'Executes a blinding 4-point square slash imbued with Earth force for 1.62× ATK, shattering Boss Guard and staggering foes.',
  },
  {
    id: 'sw_fire_brand',
    baseClass: 'sword',
    element: 'fire',
    name: 'Flame Fang',
    range: 74,
    radius: 38,
    cooldown: 6.5,
    dmgMult: 1.72,
    unlockType: 'lv',
    unlockVal: 3,
    unlockLabel: 'Hero Lv 3 (or Bladedancer)',
    stopsSlimeSplit: true,
    purifiesBones: true,
    comboTag: 'Fire Scorch · Stops Slime Split',
    shortDesc: '1.72× Fire thrust · Stops Slime Split',
    desc: 'Lunges with a blazing crimson sword arc for 1.72× ATK Fire AoE, cauterizing Splitter Slimes and burning bone piles.',
  },
  {
    id: 'sw_wind_tempest',
    baseClass: 'sword',
    element: 'wind',
    name: 'Cyclone Burst',
    range: 66,
    radius: 46,
    cooldown: 7.0,
    dmgMult: 1.52,
    unlockType: 'lv',
    unlockVal: 5,
    unlockLabel: 'Hero Lv 5',
    knockback: 32,
    comboTag: 'Wind Vortex · Triggers Shrapnel w/ Earth',
    shortDesc: '1.52× Wind 360° spin + knockback',
    desc: 'Unleashes a roaring 360° Wind sword vortex for 1.52× ATK, throwing flanking slimes and undead away.',
  },
  {
    id: 'sw_water_rip',
    baseClass: 'sword',
    element: 'water',
    name: 'Aqua Torrent',
    range: 78,
    radius: 36,
    cooldown: 6.5,
    dmgMult: 1.55,
    unlockType: 'tome',
    unlockVal: 'aq_tome',
    unlockLabel: 'Karrowgate / Aqualis Tome',
    healPct: 5,
    comboTag: 'Water Soak · Sets up Light Galvanic Shock',
    shortDesc: '1.55× Water rush + Chill & 5% heal',
    desc: 'Carves a surging tidal crescent for 1.55× ATK, Chilling enemies (-25% SPD) and restoring 5% HP.',
  },
  {
    id: 'sw_light_judg',
    baseClass: 'sword',
    element: 'light',
    name: 'Nova Ascension',
    range: 86,
    radius: 40,
    cooldown: 7.5,
    dmgMult: 1.82,
    unlockType: 'lv',
    unlockVal: 7,
    unlockLabel: 'Hero Lv 7',
    interruptsTelegraph: true,
    purifiesBones: true,
    shattersGuard: true,
    comboTag: 'Light Lightning · Interrupts & Purifies',
    shortDesc: '1.82× Light 10-hit · Interrupts Bosses',
    desc: 'Ascends in a radiant multi-slash Light burst for 1.82× ATK, interrupting red Boss telegraphs and shattering Bone Piles.',
  },
  {
    id: 'sw_dark_reave',
    baseClass: 'sword',
    element: 'dark',
    name: 'Deadly Sins',
    range: 78,
    radius: 38,
    cooldown: 7.5,
    dmgMult: 1.9,
    unlockType: 'tome',
    unlockVal: 'vex_tome',
    unlockLabel: 'Clear Aqualis Blockade',
    healPct: 6,
    comboTag: 'Dark Void · Ignores Element Resist',
    shortDesc: '1.90× Dark 7-hit + 6% siphon',
    desc: 'Strikes seven vitals with unresisted Dark swordplay for 1.90× ATK, siphoning 6% max HP back into your hero.',
  },

  // RANGER (6 Elements — SAO Marksmanship Arts)
  {
    id: 'rg_wind_gale',
    baseClass: 'ranger',
    element: 'wind',
    name: 'Zephyr Hail',
    range: 148,
    radius: 46,
    cooldown: 6.0,
    dmgMult: 1.56,
    unlockType: 'starter',
    unlockVal: 1,
    unlockLabel: 'Starter Ranger Art',
    knockback: 22,
    comboTag: 'Wind Hail · Triggers Shrapnel w/ Earth',
    shortDesc: '1.56× Wind arrow storm + pushback',
    desc: 'Looses a rapid storm of Wind-laced arrows for 1.56× ATK, staggering charging oozes and skeletons.',
  },
  {
    id: 'rg_fire_blast',
    baseClass: 'ranger',
    element: 'fire',
    name: 'Blaze Barrage',
    range: 146,
    radius: 44,
    cooldown: 6.5,
    dmgMult: 1.68,
    unlockType: 'lv',
    unlockVal: 3,
    unlockLabel: 'Hero Lv 3',
    stopsSlimeSplit: true,
    purifiesBones: true,
    comboTag: 'Fire Igniter · Stops Slime Split',
    shortDesc: '1.68× Fire burst · Cauterizes Slimes',
    desc: 'Fires explosive ember arrows detonating for 1.68× ATK Fire, halting Splitter Slime division.',
  },
  {
    id: 'rg_water_mist',
    baseClass: 'ranger',
    element: 'water',
    name: 'Frostbite Snare',
    range: 148,
    radius: 44,
    cooldown: 6.5,
    dmgMult: 1.48,
    unlockType: 'lv',
    unlockVal: 5,
    unlockLabel: 'Hero Lv 5 (or Pathfinder)',
    comboTag: 'Water Soak · Sets up Light Galvanic Shock',
    shortDesc: '1.48× Water volley · Heavy Chill slow',
    desc: 'Rains crystalline ice bolts dealing 1.48× ATK Water damage and slowing enemy tempo by 35%.',
  },
  {
    id: 'rg_earth_spike',
    baseClass: 'ranger',
    element: 'earth',
    name: 'Meteor Break',
    range: 154,
    radius: 26,
    cooldown: 6.5,
    dmgMult: 1.88,
    unlockType: 'tome',
    unlockVal: 'aq_tome',
    unlockLabel: 'Karrowgate / Aqualis Tome',
    shattersGuard: true,
    comboTag: 'Earth Lance · Shatters Shields & Barrels',
    shortDesc: '1.88× Earth rail-shot · Shatters Guard',
    desc: 'Drives a heavy iron-core bolt for 1.88× ATK Earth damage, shredding Boss Guard and triggering Shrapnel.',
  },
  {
    id: 'rg_light_bolt',
    baseClass: 'ranger',
    element: 'light',
    name: 'Lightning Snipe',
    range: 156,
    radius: 38,
    cooldown: 7.5,
    dmgMult: 1.78,
    unlockType: 'lv',
    unlockVal: 7,
    unlockLabel: 'Hero Lv 7',
    interruptsTelegraph: true,
    purifiesBones: true,
    comboTag: 'Light Lightning · Chains Wet Targets',
    shortDesc: '1.78× Light rail-bolt · Interrupts & Chains',
    desc: 'Pierces telegraphs with a blinding arc of lightning for 1.78× ATK, shattering Bone Piles and shocking Soaked enemies.',
  },
  {
    id: 'rg_dark_snare',
    baseClass: 'ranger',
    element: 'dark',
    name: 'Phantom Snipe',
    range: 152,
    radius: 42,
    cooldown: 7.5,
    dmgMult: 1.85,
    unlockType: 'tome',
    unlockVal: 'vex_tome',
    unlockLabel: 'Clear Aqualis Blockade',
    comboTag: 'Dark Thorn · Ignores Armor & Resists',
    shortDesc: '1.85× Dark barrage · True pierce',
    desc: 'Sends phantom barbs across the field ignoring resistance for 1.85× ATK.',
  },

  // MAGE (6 Elements — SAO Sacred/Incarnation Arts)
  {
    id: 'mg_fire_meteor',
    baseClass: 'mage',
    element: 'fire',
    name: 'Crimson Burst',
    range: 152,
    radius: 52,
    cooldown: 6.5,
    dmgMult: 1.78,
    unlockType: 'starter',
    unlockVal: 1,
    unlockLabel: 'Starter Mage Art',
    stopsSlimeSplit: true,
    purifiesBones: true,
    comboTag: 'Fire Burst · Stops Slime Split & Detonates',
    shortDesc: '1.78× Fire eruption · Wide blast + Scorch',
    desc: 'Calls down an incarnate pillar of flame for 1.78× ATK Fire AoE, preventing Slime splits and melting shields.',
  },
  {
    id: 'mg_water_pulse',
    baseClass: 'mage',
    element: 'water',
    name: 'Tidal Invocation',
    range: 150,
    radius: 50,
    cooldown: 6.5,
    dmgMult: 1.52,
    unlockType: 'lv',
    unlockVal: 3,
    unlockLabel: 'Hero Lv 3 (or Tide Weaver)',
    healPct: 7,
    comboTag: 'Water Flood · Heals Squad + Soaks Foes',
    shortDesc: '1.52× Water flood + 7% Squad Heal',
    desc: 'Unleashes a sacred surging wave for 1.52× ATK while soothing your vanguard for 7% Max HP.',
  },
  {
    id: 'mg_earth_quake',
    baseClass: 'mage',
    element: 'earth',
    name: 'Tectonic Rupture',
    range: 142,
    radius: 48,
    cooldown: 7.0,
    dmgMult: 1.66,
    unlockType: 'lv',
    unlockVal: 5,
    unlockLabel: 'Hero Lv 5',
    shattersGuard: true,
    knockback: 20,
    comboTag: 'Earth Quake · Heavy Stagger & Guard Break',
    shortDesc: '1.66× Earth spires · Massive Guard Break',
    desc: 'Shatters the earth in jagged granite spires for 1.66× ATK Earth damage, crumbling Boss Guard.',
  },
  {
    id: 'mg_wind_cyclone',
    baseClass: 'mage',
    element: 'wind',
    name: 'Gale Vesper',
    range: 148,
    radius: 50,
    cooldown: 6.5,
    dmgMult: 1.6,
    unlockType: 'tome',
    unlockVal: 'aq_tome',
    unlockLabel: 'Karrowgate / Aqualis Tome',
    knockback: 30,
    comboTag: 'Wind Cyclone · Shrapnel w/ Earth',
    shortDesc: '1.60× Wind vortex + crowd knockback',
    desc: 'Summons a screeching tempest tossing slimes and skeleton archers away while shredding armor.',
  },
  {
    id: 'mg_light_nova',
    baseClass: 'mage',
    element: 'light',
    name: 'Luminous Ray',
    range: 156,
    radius: 48,
    cooldown: 7.5,
    dmgMult: 1.86,
    unlockType: 'lv',
    unlockVal: 7,
    unlockLabel: 'Hero Lv 7',
    interruptsTelegraph: true,
    purifiesBones: true,
    shattersGuard: true,
    comboTag: 'Light Beam · Detonates Soak + Interrupts',
    shortDesc: '1.86× Light beam · Interrupts Bosses',
    desc: 'Drops celestial judgment rays for 1.86× ATK, interrupting red danger telegraphs and turning Bone Piles to dust.',
  },
  {
    id: 'mg_dark_rift',
    baseClass: 'mage',
    element: 'dark',
    name: 'Void Collapse',
    range: 152,
    radius: 52,
    cooldown: 8.0,
    dmgMult: 1.95,
    unlockType: 'tome',
    unlockVal: 'vex_tome',
    unlockLabel: 'Clear Aqualis Blockade',
    comboTag: 'Dark Void · Massive Pure Blast',
    shortDesc: '1.95× Dark singularity · Pure AoE devastation',
    desc: 'Collapses a void star onto the battlefield for 1.95× ATK unresisted Dark damage.',
  },
];

export const ELEMENTAL_SKILL_MAP: Record<string, ElementalSkillDef> = ELEMENTAL_SKILLS.reduce((acc, sk) => {
  acc[sk.id] = sk;
  return acc;
}, {} as Record<string, ElementalSkillDef>);

export interface ElementalComboDef {
  id: string;
  name: string;
  primer: ElementKey;
  trigger: ElementKey;
  color: string;
  effect: string;
}

export const ELEMENTAL_COMBOS: ElementalComboDef[] = [
  {
    id: 'galvanic_shock',
    name: 'Galvanic Overload',
    primer: 'water',
    trigger: 'light',
    color: '#ffe680',
    effect: '+45% AoE Lightning Surge + Instant Telegraph Interrupt & Stagger',
  },
  {
    id: 'mire_detonation',
    name: 'Mire Detonation',
    primer: 'fire',
    trigger: 'fire',
    color: '#ff7847',
    effect: 'Scorches Toxic/Mire oozes & prevents Splitter Slimes from splitting + Oil Barrel blast',
  },
  {
    id: 'shrapnel_gale',
    name: 'Shrapnel Tempest',
    primer: 'earth',
    trigger: 'wind',
    color: '#72e3a4',
    effect: '+35% Razor Stone AoE + Heavy Knockback against swarms',
  },
  {
    id: 'bone_purge',
    name: 'Solar Purification',
    primer: 'light',
    trigger: 'fire',
    color: '#ffca66',
    effect: 'Destroys Skeleton Bone Piles permanently so Undead cannot reassemble',
  },
];

// ---- Visual Inventory Materials, Alchemy Crafting & Consumables ----
export type InventoryItemId =
  | 'slime_core'
  | 'volatile_core'
  | 'tide_essence'
  | 'bone_shard'
  | 'necro_dust'
  | 'fire_flask'
  | 'haste_draught';

export interface InventoryItemDef {
  id: string;
  name: string;
  category: 'resource' | 'material' | 'consumable';
  icon: DecisionIconKey;
  rarity: number; // 0..4 matches TC
  desc: string;
  usableInCombat?: boolean;
}

export const INVENTORY_ITEMS: InventoryItemDef[] = [
  { id: 'gold', name: 'Gold Marks', category: 'resource', icon: 'gold', rarity: 2, desc: 'Kingdom currency spent on arms, fortifications, and mercenaries.' },
  { id: 'sup', name: 'War Rations', category: 'resource', icon: 'ration', rarity: 0, desc: 'Daily provisions maintaining marching troops and garrison upkeep.' },
  { id: 'timber', name: 'Timber & Stone', category: 'resource', icon: 'timber', rarity: 1, desc: 'Lumber and dressed masonry for Bastion structures and barricades.' },
  { id: 'ore', name: 'Ember Ore', category: 'resource', icon: 'ore', rarity: 2, desc: 'Heat-forged ore used at the Blacksmith to upgrade Equipment Slots.' },
  { id: 'seals', name: 'War Seals', category: 'resource', icon: 'seal', rarity: 3, desc: 'Royal recruitment charters used to summon elite troops at the Barracks.' },
  { id: 'catalysts', name: 'Chaos Catalyst', category: 'resource', icon: 'catalyst', rarity: 4, desc: 'Condensed abyssal spark required to Awaken Named Relics.' },
  { id: 'slime_core', name: 'Veyl-Mire Gel', category: 'material', icon: 'slime_core', rarity: 1, desc: 'Condensed green ooze dropped by Demon Slimes. Brews Potions & Fire Flasks.' },
  { id: 'volatile_core', name: 'Volatile Flame Core', category: 'material', icon: 'volatile_core', rarity: 2, desc: 'Molten nucleus from Splitter & Ember Slimes. Crafts Fire Flasks & Ember Ore.' },
  { id: 'tide_essence', name: 'Aqualis Tide Essence', category: 'material', icon: 'tide_essence', rarity: 2, desc: 'Briny coastal pearl harvested from Tidepools & Harbor Slimes. Crafts Haste Draughts.' },
  { id: 'bone_shard', name: 'Dread Bone Shard', category: 'material', icon: 'bone_shard', rarity: 2, desc: 'Reinforced skeletal splinter from Chapter 2 Skeleton Legions.' },
  { id: 'necro_dust', name: 'Soulglass Dust', category: 'material', icon: 'necro_dust', rarity: 3, desc: 'Phosphorescent ash left when Skeleton Mage or Lich Bone Piles are purified.' },
  { id: 'pot', name: 'Field Potion', category: 'consumable', icon: 'potion', rarity: 1, usableInCombat: true, desc: 'Heals Hero & Squad rapidly during Live Skirmishes or Battles (P).' },
  { id: 'horn', name: 'War Horn', category: 'consumable', icon: 'banner', rarity: 2, usableInCombat: true, desc: 'Blows a battle charge granting +25% Army ATK for 10s (O).' },
  { id: 'tonic', name: 'Purify Tonic', category: 'consumable', icon: 'tonic', rarity: 2, usableInCombat: true, desc: 'Reduces all active Skill Cooldowns by 4s & clears toxic mire (T).' },
  { id: 'fireFlask', name: 'Fire Flask', category: 'consumable', icon: 'fire_flask', rarity: 2, usableInCombat: true, desc: 'Hurls an alchemical Fire bomb halting Slime Splits & incinerating Bone Piles (B).' },
  { id: 'hasteDraught', name: 'Haste Draught', category: 'consumable', icon: 'haste_draught', rarity: 3, usableInCombat: true, desc: 'Instant Skill reset + +40% Attack & Move Speed for 8s (R).' },
];

export interface AlchemyRecipeDef {
  id: string;
  name: string;
  outKind: 'pot' | 'tonic' | 'fireFlask' | 'hasteDraught' | 'ore' | 'seals' | 'catalysts';
  outAmount: number;
  outIcon: DecisionIconKey;
  ingredients: { key: string; label: string; icon: DecisionIconKey; amount: number }[];
  desc: string;
}

export const ALCHEMY_RECIPES: AlchemyRecipeDef[] = [
  {
    id: 'brew_pot',
    name: 'Distill Field Potion (×2)',
    outKind: 'pot',
    outAmount: 2,
    outIcon: 'potion',
    ingredients: [{ key: 'slime_core', label: 'Mire Gel', icon: 'slime_core', amount: 3 }],
    desc: 'Refine filtered Veyl-Mire Gel into 2 healing potions.',
  },
  {
    id: 'brew_fire_flask',
    name: 'Craft Fire Flask (×2)',
    outKind: 'fireFlask',
    outAmount: 2,
    outIcon: 'fire_flask',
    ingredients: [
      { key: 'slime_core', label: 'Mire Gel', icon: 'slime_core', amount: 2 },
      { key: 'volatile_core', label: 'Volatile Core', icon: 'volatile_core', amount: 2 },
    ],
    desc: 'Stop Splitter Slimes from splitting and scorch Skeleton Bone Piles.',
  },
  {
    id: 'brew_tonic',
    name: 'Distill Purify Tonic',
    outKind: 'tonic',
    outAmount: 1,
    outIcon: 'tonic',
    ingredients: [
      { key: 'tide_essence', label: 'Tide Essence', icon: 'tide_essence', amount: 2 },
      { key: 'slime_core', label: 'Mire Gel', icon: 'slime_core', amount: 2 },
    ],
    desc: 'Cleanses toxic mire and slashes skill cooldowns in heat of combat.',
  },
  {
    id: 'brew_haste',
    name: 'Mix Haste Draught',
    outKind: 'hasteDraught',
    outAmount: 1,
    outIcon: 'haste_draught',
    ingredients: [
      { key: 'tide_essence', label: 'Tide Essence', icon: 'tide_essence', amount: 2 },
      { key: 'volatile_core', label: 'Volatile Core', icon: 'volatile_core', amount: 1 },
    ],
    desc: 'Resets all 3 skill slots immediately and boosts tempo +40%.',
  },
  {
    id: 'smelt_ore',
    name: 'Smelt Ember Ore (×3)',
    outKind: 'ore',
    outAmount: 3,
    outIcon: 'ore',
    ingredients: [
      { key: 'volatile_core', label: 'Volatile Core', icon: 'volatile_core', amount: 2 },
      { key: 'bone_shard', label: 'Bone Shard', icon: 'bone_shard', amount: 2 },
    ],
    desc: 'Fuse slime cores and bone iron into 3 Ember Ore for slot tempering.',
  },
  {
    id: 'forge_catalyst',
    name: 'Condense Chaos Catalyst',
    outKind: 'catalysts',
    outAmount: 1,
    outIcon: 'catalyst',
    ingredients: [
      { key: 'necro_dust', label: 'Soulglass Dust', icon: 'necro_dust', amount: 4 },
      { key: 'volatile_core', label: 'Volatile Core', icon: 'volatile_core', amount: 3 },
    ],
    desc: 'Distill abyssal reagents into a Catalyst for Awakening Named Relics.',
  },
];

export interface FoeDef {
  n: string;
  faction: FoeFaction;
  element: ElementKey;
  weaknesses: ElementKey[];
  maxShield: number;
  hp: number;
  atk: number;
  def?: number;
  xp: number;
  boss?: number;
  tag?: string;
  sp?: 'heal' | 'tox' | 'shield' | 'empower' | 'frenzy' | 'split' | 'chaos' | 'reassemble' | 'summon_bones';
  lv?: number;
  rng?: number;
  dropTable?: string;
  matDrop?: 'slime_core' | 'volatile_core' | 'tide_essence' | 'bone_shard' | 'necro_dust';
}

// Rebalanced for Solo Hero + 2..4 Troops Turn-Based Weakness-Break Combat (Harder Prologue & Chapter 1!)
export const FOES: Record<string, FoeDef> = {
  // ---- Fractured Warlords (Rare Discord Envoys) ----
  warlord_raider: {
    n: 'Discord Marauder',
    faction: 'warlords',
    element: 'fire',
    weaknesses: ['water', 'earth'],
    maxShield: 3,
    hp: 62,
    atk: 12,
    def: 2,
    xp: 14,
    lv: 2,
    dropTable: 'warlord_patrol',
    matDrop: 'volatile_core',
  },
  warlord_archer: {
    n: 'Discord Crossbow',
    faction: 'warlords',
    element: 'wind',
    weaknesses: ['fire', 'earth'],
    maxShield: 2,
    hp: 50,
    atk: 14,
    def: 1,
    xp: 15,
    lv: 3,
    rng: 88,
    dropTable: 'warlord_patrol',
    matDrop: 'slime_core',
  },
  warlord_capt: {
    n: 'Warchief Dren',
    faction: 'warlords',
    element: 'fire',
    weaknesses: ['water', 'light', 'wind'],
    maxShield: 6,
    hp: 295,
    atk: 19,
    def: 4,
    xp: 85,
    boss: 1,
    tag: 'Discord Pawn',
    lv: 4,
    sp: 'frenzy',
    dropTable: 'boss_dren',
    matDrop: 'volatile_core',
  },

  // ---- Iron Regency (Harbor Guard / Aqualis Climax) ----
  regency_shield: {
    n: 'Regency Shieldbearer',
    faction: 'regency',
    element: 'earth',
    weaknesses: ['earth', 'light'],
    maxShield: 5,
    hp: 155,
    atk: 20,
    def: 5,
    xp: 28,
    lv: 8,
    sp: 'shield',
    dropTable: 'regency_patrol',
    matDrop: 'tide_essence',
  },
  regency_xbow: {
    n: 'Regency Arbalest',
    faction: 'regency',
    element: 'wind',
    weaknesses: ['wind', 'fire'],
    maxShield: 4,
    hp: 108,
    atk: 25,
    def: 2,
    xp: 30,
    lv: 8,
    rng: 102,
    dropTable: 'regency_patrol',
    matDrop: 'tide_essence',
  },
  vex: {
    n: 'Commander Vex',
    faction: 'regency',
    element: 'water',
    weaknesses: ['earth', 'light', 'dark'],
    maxShield: 9,
    hp: 1150,
    atk: 31,
    def: 6,
    xp: 240,
    boss: 1,
    tag: 'Aqualis Blockade Chief',
    lv: 10,
    sp: 'shield',
    dropTable: 'boss_vex',
    matDrop: 'tide_essence',
  },

  // ---- Crimson Crusade ----
  crusade_zealot: {
    n: 'Crimson Zealot',
    faction: 'crusade',
    element: 'fire',
    weaknesses: ['water', 'dark'],
    maxShield: 5,
    hp: 145,
    atk: 23,
    def: 4,
    xp: 30,
    lv: 9,
    sp: 'frenzy',
    dropTable: 'crusade_patrol',
    matDrop: 'volatile_core',
  },
  crusade_priest: {
    n: 'Inquisitor Priest',
    faction: 'crusade',
    element: 'dark',
    weaknesses: ['earth', 'light'],
    maxShield: 5,
    hp: 124,
    atk: 22,
    def: 3,
    xp: 34,
    lv: 9,
    rng: 88,
    sp: 'empower',
    dropTable: 'crusade_patrol',
    matDrop: 'necro_dust',
  },
  bound_hound: {
    n: 'Bound Hellhound',
    faction: 'crusade',
    element: 'fire',
    weaknesses: ['water', 'light'],
    maxShield: 4,
    hp: 132,
    atk: 26,
    def: 3,
    xp: 28,
    lv: 9,
    sp: 'frenzy',
    dropTable: 'crusade_patrol',
    matDrop: 'volatile_core',
  },

  // ---- Veyl-Mire's Demon Slime Army (Prologue & Chapter 1) ----
  slime: { n: 'Sea Slime', faction: 'demon', element: 'water', weaknesses: ['fire', 'wind'], maxShield: 2, hp: 36, atk: 9, def: 1, xp: 10, lv: 1, dropTable: 'slime_pack', matDrop: 'slime_core' },
  bat: { n: 'Mire Bat', faction: 'demon', element: 'wind', weaknesses: ['light', 'wind'], maxShield: 2, hp: 34, atk: 11, def: 0, xp: 11, lv: 2, dropTable: 'slime_pack', matDrop: 'slime_core' },
  goblin: { n: 'Mire Thrall', faction: 'demon', element: 'earth', weaknesses: ['fire', 'light'], maxShield: 3, hp: 68, atk: 14, def: 2, xp: 15, lv: 3, dropTable: 'slime_pack', matDrop: 'slime_core' },
  moss: { n: 'Moss Slime', faction: 'demon', element: 'earth', weaknesses: ['fire', 'earth'], maxShield: 3, hp: 56, atk: 10, def: 2, xp: 12, lv: 2, sp: 'heal', dropTable: 'slime_pack', matDrop: 'slime_core' },
  mud: { n: 'Mud Slime', faction: 'demon', element: 'earth', weaknesses: ['water', 'wind'], maxShield: 3, hp: 82, atk: 13, def: 3, xp: 15, lv: 3, dropTable: 'slime_pack', matDrop: 'slime_core' },
  toxic: { n: 'Toxic Slime', faction: 'demon', element: 'water', weaknesses: ['fire', 'light'], maxShield: 4, hp: 78, atk: 16, def: 3, xp: 18, lv: 4, sp: 'tox', dropTable: 'slime_pack', matDrop: 'tide_essence' },
  split_slime: {
    n: 'Splitter Slime',
    faction: 'demon',
    element: 'water',
    weaknesses: ['fire', 'light'],
    maxShield: 4,
    hp: 116,
    atk: 17,
    def: 3,
    xp: 23,
    lv: 5,
    sp: 'split',
    dropTable: 'demon_vanguard',
    matDrop: 'volatile_core',
  },
  ember: { n: 'Ember Slime', faction: 'demon', element: 'fire', weaknesses: ['water', 'earth'], maxShield: 4, hp: 104, atk: 19, def: 3, xp: 21, lv: 5, dropTable: 'demon_vanguard', matDrop: 'volatile_core' },
  sknight: { n: 'Slime Knight', faction: 'demon', element: 'earth', weaknesses: ['earth', 'light'], maxShield: 5, hp: 165, atk: 21, def: 5, xp: 30, lv: 6, sp: 'shield', dropTable: 'demon_vanguard', matDrop: 'slime_core' },
  bone: { n: 'Bone-Eater Slime', faction: 'demon', element: 'earth', weaknesses: ['fire', 'light'], maxShield: 4, hp: 138, atk: 21, def: 4, xp: 26, lv: 8, dropTable: 'demon_vanguard', matDrop: 'bone_shard' },
  archer: { n: 'Spitter Slime', faction: 'demon', element: 'wind', weaknesses: ['wind', 'earth'], maxShield: 4, hp: 96, atk: 22, def: 2, xp: 25, lv: 8, rng: 95, dropTable: 'demon_vanguard', matDrop: 'tide_essence' },
  void_slime: {
    n: 'Chaos Void Slime',
    faction: 'demon',
    element: 'dark',
    weaknesses: ['light', 'fire'],
    maxShield: 6,
    hp: 175,
    atk: 24,
    def: 4,
    xp: 36,
    lv: 9,
    sp: 'chaos',
    dropTable: 'demon_vanguard',
    matDrop: 'volatile_core',
  },
  king: {
    n: 'Captain Gloomgel',
    faction: 'demon',
    element: 'water',
    weaknesses: ['fire', 'light', 'earth'],
    maxShield: 7,
    hp: 580,
    atk: 23,
    def: 5,
    xp: 160,
    boss: 1,
    tag: 'Vessel of Veyl-Mire',
    lv: 7,
    sp: 'split',
    dropTable: 'boss_gloomgel',
    matDrop: 'volatile_core',
  },

  // ---- Chapter 2: Raised Skeleton Legion ----
  skel_warrior: {
    n: 'Skeletal Legionnaire',
    faction: 'demon',
    element: 'earth',
    weaknesses: ['fire', 'light'],
    maxShield: 5,
    hp: 168,
    atk: 25,
    def: 5,
    xp: 34,
    lv: 10,
    sp: 'reassemble',
    dropTable: 'skeleton_legion',
    matDrop: 'bone_shard',
  },
  skel_archer: {
    n: 'Bone Marksman',
    faction: 'demon',
    element: 'wind',
    weaknesses: ['fire', 'earth'],
    maxShield: 4,
    hp: 118,
    atk: 29,
    def: 3,
    xp: 32,
    lv: 10,
    rng: 104,
    sp: 'reassemble',
    dropTable: 'skeleton_legion',
    matDrop: 'bone_shard',
  },
  skel_phalanx: {
    n: 'Dread Phalanx',
    faction: 'demon',
    element: 'earth',
    weaknesses: ['earth', 'light'],
    maxShield: 6,
    hp: 220,
    atk: 26,
    def: 7,
    xp: 40,
    lv: 11,
    sp: 'shield',
    dropTable: 'skeleton_legion',
    matDrop: 'bone_shard',
  },
  skel_mage: {
    n: 'Necro Bonecaller',
    faction: 'demon',
    element: 'dark',
    weaknesses: ['light', 'wind'],
    maxShield: 5,
    hp: 148,
    atk: 28,
    def: 4,
    xp: 40,
    lv: 11,
    rng: 92,
    sp: 'summon_bones',
    dropTable: 'skeleton_legion',
    matDrop: 'necro_dust',
  },
  skel_reaper: {
    n: 'Graveyard Reaper',
    faction: 'demon',
    element: 'fire',
    weaknesses: ['fire', 'light'],
    maxShield: 5,
    hp: 192,
    atk: 32,
    def: 4,
    xp: 45,
    lv: 12,
    sp: 'frenzy',
    dropTable: 'skeleton_legion',
    matDrop: 'necro_dust',
  },
  archlich_morvath: {
    n: 'Archlich Morvath',
    faction: 'demon',
    element: 'dark',
    weaknesses: ['fire', 'light'],
    maxShield: 10,
    hp: 1380,
    atk: 35,
    def: 6,
    xp: 340,
    boss: 1,
    tag: 'Ch.2 Bone Sovereign',
    lv: 12,
    rng: 90,
    sp: 'summon_bones',
    dropTable: 'boss_gelthrax',
    matDrop: 'necro_dust',
  },
  gel: {
    n: 'General Gelthrax',
    faction: 'demon',
    element: 'dark',
    weaknesses: ['light', 'water', 'earth'],
    maxShield: 11,
    hp: 1580,
    atk: 38,
    def: 7,
    xp: 380,
    boss: 1,
    tag: 'General #1 · Bone & Chaos',
    lv: 13,
    sp: 'shield',
    dropTable: 'boss_gelthrax',
    matDrop: 'necro_dust',
  },
  mire_amalgam: {
    n: 'Mire-Crown Amalgam',
    faction: 'demon',
    element: 'water',
    weaknesses: ['fire', 'wind'],
    maxShield: 8,
    hp: 560,
    atk: 24,
    def: 5,
    xp: 165,
    boss: 1,
    tag: 'Prologue Daily Boss',
    lv: 6,
    sp: 'split',
    dropTable: 'daily_prologue',
    matDrop: 'tide_essence',
  },
  malcor: {
    n: 'Envoy Malcor',
    faction: 'crusade',
    element: 'dark',
    weaknesses: ['light', 'earth'],
    maxShield: 9,
    hp: 1280,
    atk: 34,
    def: 6,
    xp: 320,
    boss: 1,
    tag: 'Ch.1 Daily Boss · Chaos Voice',
    lv: 10,
    rng: 84,
    sp: 'chaos',
    dropTable: 'daily_ch1',
    matDrop: 'necro_dust',
  },
  tide_warden: {
    n: 'Abyssal Warden Krell',
    faction: 'demon',
    element: 'water',
    weaknesses: ['earth', 'light'],
    maxShield: 8,
    hp: 820,
    atk: 29,
    def: 6,
    xp: 200,
    boss: 1,
    tag: 'Sunken Tidepool Warden',
    lv: 9,
    sp: 'shield',
    dropTable: 'boss_tide_warden',
    matDrop: 'tide_essence',
  },
};

export const KOFF: Record<string, number> = {
  toxic: 1,
  bone: 1,
  archer: 1,
  sknight: 2,
  goblin: 1,
  split_slime: 2,
  void_slime: 2,
  skel_warrior: 1,
  skel_archer: 1,
  skel_phalanx: 2,
  skel_mage: 2,
  skel_reaper: 2,
};

// ---- 9-Unit Roster (6 Early Starter Troops Strictly, Elites Rank-Gated) ----
export const TROOP_WEIGHT: Record<TroopKey, number> = {
  soldier: 1,
  barcher: 1,
  knight: 1,
  cleric: 1,
  halberd: 1,
  apprentice: 1,
  cav: 1,
  cat: 1,
  paladin: 1,
};

export const TROOP_ELEMENT: Record<TroopKey, ElementKey> = {
  soldier: 'earth',
  barcher: 'wind',
  knight: 'earth',
  cleric: 'light',
  halberd: 'fire',
  apprentice: 'water',
  cav: 'wind',
  cat: 'fire',
  paladin: 'light',
};

export const RW: Record<number, Partial<Record<TroopKey, number>>> = {
  2: { soldier: 1 },
  3: { knight: 1 },
  4: { halberd: 1 },
  7: { paladin: 1 },
};

export interface RecruitDef {
  key: TroopKey;
  name: string;
  count: number;
  weight: number;
  supCost: number;
  goldCost: number;
  minRank: number;
  defaultRow: 'front' | 'back';
  role: string;
  stats: string;
  antiChaos?: boolean;
}

export const RECRUIT_DEFS: RecruitDef[] = [
  { key: 'soldier', name: 'Spearman', count: 1, weight: 1, supCost: 3, goldCost: 8, minRank: 1, defaultRow: 'front', role: 'Frontline Infantry', stats: '1 Slot · HP 10 · ATK 2 · DEF 1' },
  { key: 'halberd', name: 'Pikeman', count: 1, weight: 1, supCost: 5, goldCost: 13, minRank: 1, defaultRow: 'front', role: 'Anti-Armor / Boss Breaker', stats: '1 Slot · HP 12 · ATK 3 · +35% vs Bosses' },
  { key: 'barcher', name: 'Border Archer', count: 1, weight: 1, supCost: 4, goldCost: 10, minRank: 1, defaultRow: 'back', role: 'Ranged Marksman', stats: '1 Slot · HP 8 · ATK 2 · Rng 92' },
  { key: 'knight', name: 'Shieldman', count: 1, weight: 1, supCost: 6, goldCost: 16, minRank: 1, defaultRow: 'front', role: 'Armored Heavy Guard', stats: '1 Slot · HP 15 · ATK 2 · DEF 2' },
  { key: 'cleric', name: 'Cleric', count: 1, weight: 1, supCost: 6, goldCost: 16, minRank: 1, defaultRow: 'back', role: 'Medic & Chaos Purifier', stats: '1 Slot · HP 9 · ATK 2 · Heals & Anti-Chaos', antiChaos: true },
  { key: 'apprentice', name: 'Apprentice', count: 1, weight: 1, supCost: 6, goldCost: 15, minRank: 1, defaultRow: 'back', role: 'Arcane Water Caster', stats: '1 Slot · HP 9 · ATK 3 · Water Bolts' },
  { key: 'cav', name: 'Lancer Cavalry', count: 1, weight: 1, supCost: 11, goldCost: 30, minRank: 3, defaultRow: 'front', role: 'Fast Shock Charger', stats: '1 Slot · HP 15 · ATK 5 · Fast (Rank 3)' },
  { key: 'cat', name: 'Siege Catapult', count: 1, weight: 1, supCost: 15, goldCost: 42, minRank: 4, defaultRow: 'back', role: 'Long-Range Splash', stats: '1 Slot · HP 11 · ATK 8 · AoE (Rank 4)' },
  { key: 'paladin', name: 'Royal Paladin', count: 1, weight: 1, supCost: 20, goldCost: 58, minRank: 5, defaultRow: 'front', role: 'Elite Aegis & Anti-Chaos', stats: '1 Slot · HP 28 · ATK 7 · DEF 4 · Chaos Ward (Rank 5)', antiChaos: true },
];

export const RECRUIT_MAP: Record<TroopKey, RecruitDef> = RECRUIT_DEFS.reduce((acc, r) => {
  acc[r.key] = r;
  return acc;
}, {} as Record<TroopKey, RecruitDef>);

export const TROOP_STAR_MAX = 5;
export const TROOP_STAR_HP_PCT = 8;
export const TROOP_STAR_ATK_PCT = 7;
export const TROOP_STAR_COSTS: Record<TroopKey, number[]> = {
  soldier: [6, 11, 17, 25, 34],
  barcher: [7, 12, 18, 26, 36],
  knight: [9, 15, 22, 31, 42],
  cleric: [9, 15, 22, 31, 42],
  halberd: [10, 17, 25, 34, 46],
  apprentice: [9, 16, 23, 32, 44],
  cav: [12, 19, 28, 38, 50],
  cat: [15, 24, 34, 46, 60],
  paladin: [18, 28, 40, 54, 70],
};

// Troop Call / Summon Banner Weights (Rank-gated inside rollWeightedTroop!)
export const TROOP_SUMMON_WEIGHTS: { key: TroopKey; weight: number }[] = [
  { key: 'soldier', weight: 22 },
  { key: 'halberd', weight: 16 },
  { key: 'barcher', weight: 20 },
  { key: 'knight', weight: 15 },
  { key: 'cleric', weight: 13 },
  { key: 'apprentice', weight: 14 },
  { key: 'cav', weight: 8 },
  { key: 'cat', weight: 5 },
  { key: 'paladin', weight: 4 },
];

// [key, name, hp, atk, range, spd, radius, def]
export const TS_: [TroopKey, string, number, number, number, number, number, number][] = [
  ['soldier', 'Spearman', 10, 2, 20, 52, 1.0, 1],
  ['halberd', 'Pikeman', 12, 3, 26, 46, 1.15, 1],
  ['barcher', 'Border Archer', 8, 2, 92, 50, 0.9, 0],
  ['knight', 'Shieldman', 15, 2, 20, 44, 1.15, 2],
  ['cleric', 'Cleric', 9, 2, 80, 46, 0.95, 1],
  ['apprentice', 'Apprentice', 9, 3, 86, 48, 0.95, 0],
  ['cav', 'Lancer Cavalry', 15, 5, 22, 92, 1.05, 1],
  ['cat', 'Siege Catapult', 11, 8, 118, 26, 3.0, 1],
  ['paladin', 'Royal Paladin', 28, 7, 22, 46, 1.25, 4],
];

export const CGR: Record<string, number> = {
  sword: 22,
  vanguard: 22,
  marshal: 24,
  ranger: 90,
  sharpshooter: 114,
  stalker: 44,
  mage: 88,
  pyromancer: 96,
  arcanist: 94,
  hero: 22,
};

export const NCAP: [string, string][] = [
  ['Year 0, Day 1. Stripped of rank by', 'Crownhold’s Iron Regency, you were'],
  ['exiled to dusty Brindle Hollow with', 'little more than old steel and an oath.'],
  ['Slimes creep from the marshes and', 'Warlords raid — puppets of the'],
  ['Unmaking Trinity: Gods of Chaos who', 'pull the strings behind Crown and Crusade.'],
  ['Hold the border, build your bastion,', 'and uncover the hidden hand.'],
];

export const RAR = ['Common', 'Uncommon', 'Rare'];
export const RC = ['#9a9a9a', '#4caf50', '#3a8ae0'];
export const CTN: Record<string, string> = {
  wood: 'Wooden Chest',
  crate: 'Supply Crate',
  iron: 'Iron Strongbox',
  gild: 'Gilded Chest',
};

export const TN = [
  'Common',
  'Uncommon',
  'Rare',
  'Epic',
  'Legendary',
  'Mythic',
  'Ancient',
  'Divine',
  '???',
];

export const TC: string[] = [
  '#9a9a9a',
  '#4caf50',
  '#3a8ae0',
  '#b060e0',
  '#f08a2a',
  '#f2d030',
  '#d02a2a',
  '#eaf6ff',
  '#f060f0',
];

export type GearTier = 0 | 1 | 2;

export const GN: Record<'w' | 'h' | 'a', Record<ClassKey, string[]>> = {
  w: {
    sword: ['Exile’s Blade', 'Iron Broadsword', 'Bastion Saber', 'Regency Longblade', 'Gelthrax Cleaver'],
    ranger: ['Ash Shortbow', 'Border Longbow', 'Windrunner Bow', 'Arbalest Recurve', 'Piercer of Dawn'],
    mage: ['Charred Staff', 'Runed Rod', 'Scribe’s Staff', 'Crimson Censer-Rod', 'Astral Ember Scepter'],
  },
  h: {
    sword: ['Levy Cap', 'Steel Barbute', 'Vanguard Greathelm', 'Regency Sallet', 'Bastion Crownhelm'],
    ranger: ['Cloth Hood', 'Tracker Cowl', 'Outrider Hood', 'Hawk-Eye Hood', 'Shadowstalker Veil'],
    mage: ['Frayed Hat', 'Scholar Circlet', 'War-Mage Mitre', 'Inquisitor Hood', 'Starfire Crown'],
  },
  a: {
    sword: ['Exile Coat', 'Chain Hauberk', 'Bastion Cuirass', 'Regency Plate', 'Obsidian Bulwark'],
    ranger: ['Padded Brigandine', 'Ranger Brigandine', 'Wolfhide Cloak', 'Galeforce Coat', 'Nightstalker Shroud'],
    mage: ['Traveller Robe', 'Runed Mantle', 'Arcane Vestments', 'Crimson Cassock', 'Starweave Vestments'],
  },
};

export const UNIVERSAL_GN: Record<Exclude<EquipSlot, 'c'>, { t0: string; t1: string; t2: string }> = {
  w: { t0: 'Militia Armament', t1: 'Aqualis Guard Armament', t2: 'Vanguard Master Armament' },
  h: { t0: 'Militia Iron Cap', t1: 'Aqualis Steel Helm', t2: 'Citadel Warhelm' },
  a: { t0: 'Exile Field Coat', t1: 'Aqualis Guard Mail', t2: 'Realmwarden Armor' },
};

export const WA = [1, 2, 3, 5, 8, 11];
export const WX: Record<ClassKey, [string, number[]]> = {
  sword: ['def', [0, 0, 1, 1, 2, 3]],
  ranger: ['crit', [0, 2, 4, 6, 9, 13]],
  mage: ['skl', [0, 6, 12, 20, 30, 42]],
};

export const HH_HP: Record<ClassKey, number[]> = {
  sword: [2, 4, 6, 10, 14, 19],
  ranger: [1, 3, 5, 8, 11, 15],
  mage: [1, 2, 4, 6, 9, 12],
};
export const HX: Record<ClassKey, [string, number[]]> = {
  sword: ['def', [0, 0, 1, 1, 2, 3]],
  ranger: ['crit', [0, 1, 3, 4, 6, 9]],
  mage: ['skl', [3, 6, 10, 15, 22, 30]],
};

export const AH: Record<ClassKey, number[]> = {
  sword: [4, 8, 13, 19, 26, 36],
  ranger: [3, 6, 9, 14, 19, 26],
  mage: [3, 5, 8, 11, 16, 22],
};
export const AX: Record<ClassKey, [string, number[]]> = {
  sword: ['def', [0, 0, 1, 2, 3, 4]],
  ranger: ['spd', [1, 2, 4, 7, 10, 13]],
  mage: ['pot', [0, 1, 3, 5, 7, 10]],
};

export interface CharmDef {
  n: string;
  tier: GearTier;
  t: number;
  atk?: number;
  hp?: number;
  def?: number;
  crit?: number;
  pot?: number;
  skl?: number;
  spd?: number;
  source?: string;
}

export const CC: CharmDef[] = [
  { n: 'Exile Signet', tier: 0, t: 0, atk: 1, spd: 1, source: 'Prologue Starter' },
  { n: 'Warlord Bone Fang', tier: 0, t: 1, atk: 1, crit: 3, source: 'Warchief Dren / Border Ruins' },
  { n: 'Bastion Iron Seal', tier: 0, t: 1, hp: 6, def: 1, source: 'Brindle Hollow / Forge' },
  { n: 'Hawk Eye Pendant', tier: 0, t: 2, crit: 5, spd: 2, source: 'Mire-Crown Amalgam / Karrowgate' },
  { n: 'Gloomgel Core', tier: 0, t: 2, hp: 8, pot: 3, skl: 6, source: 'Captain Gloomgel' },
  { n: 'Regency Marshal Crest', tier: 1, t: 2, atk: 2, def: 1, spd: 3, source: 'Aqualis / Commander Vex' },
  { n: 'Crimson Purifier Seal', tier: 1, t: 3, atk: 2, skl: 14, crit: 3, source: 'Envoy Malcor / Crusade Conclave' },
  { n: 'Vex’s Harbor Medallion', tier: 1, t: 3, hp: 11, atk: 2, def: 2, source: 'Commander Vex (Aqualis)' },
  { n: 'Gelthrax Demon Heart', tier: 1, t: 4, atk: 4, hp: 14, crit: 5, skl: 14, source: 'General Gelthrax (Greywatch)' },
];

export interface NamedGearDef {
  id: string;
  name: string;
  s: Exclude<EquipSlot, 'c'>;
  tier: GearTier;
  rarity: number;
  k?: ClassKey;
  bonus: Partial<Record<'atk' | 'hp' | 'def' | 'crit' | 'skl' | 'spd' | 'pot', number>>;
  source: string;
}

export const NAMED_GEAR: Record<string, NamedGearDef> = {
  dren_cleaver: {
    id: 'dren_cleaver',
    name: 'Dren’s Raider Arm',
    s: 'w',
    tier: 0,
    rarity: 2,
    bonus: { atk: 1, crit: 2 },
    source: 'Brindle March · Warchief Dren',
  },
  gloomgel_edge: {
    id: 'gloomgel_edge',
    name: 'Gloomgel Vanguard Armament',
    s: 'w',
    tier: 0,
    rarity: 2,
    bonus: { atk: 2, hp: 4 },
    source: 'Brindle March · Captain Gloomgel',
  },
  regency_bulwark: {
    id: 'regency_bulwark',
    name: 'Regency Bastion Plate',
    s: 'a',
    tier: 1,
    rarity: 3,
    bonus: { hp: 7, def: 1 },
    source: 'Heartland / Aqualis · Vex',
  },
  crusade_miter: {
    id: 'crusade_miter',
    name: 'Inquisitor’s Ward Helm',
    s: 'h',
    tier: 1,
    rarity: 3,
    bonus: { skl: 9, crit: 3, hp: 5 },
    source: 'Greywatch · Envoy Malcor',
  },
  gelthrax_relic: {
    id: 'gelthrax_relic',
    name: 'Obsidian Marshal Weapon',
    s: 'w',
    tier: 1,
    rarity: 4,
    bonus: { atk: 2, crit: 4, skl: 9 },
    source: 'Greywatch · General Gelthrax',
  },
  gelthrax_plate: {
    id: 'gelthrax_plate',
    name: 'General’s Demonforged Mail',
    s: 'a',
    tier: 1,
    rarity: 4,
    bonus: { hp: 10, def: 2, spd: 2 },
    source: 'Greywatch · Gelthrax / Malcor',
  },
  tide_trident: {
    id: 'tide_trident',
    name: 'Tidewarden Trident',
    s: 'w',
    tier: 1,
    rarity: 3,
    bonus: { atk: 2, skl: 8, spd: 2 },
    source: 'Sunken Tidepool · Warden Krell',
  },
};

export const SN: Record<string, string> = {
  atk: 'ATK',
  hp: 'HP',
  def: 'DEF',
  crit: 'crit',
  skl: 'skill dmg',
  pot: 'potion HP',
  spd: 'SPD',
};

export const PR = [26, 58, 125, 250, 420, 650];

export interface GearItem {
  s: EquipSlot;
  k?: ClassKey;
  t?: number;
  id?: number;
  tier?: GearTier;
  province?: ProvinceStyle;
  upgrade?: number; // legacy field migrated into persistent slotLevels
  namedId?: string;
  awakened?: boolean; // Named Relic Awakening (+18% base stats & Chaos Ward)
}

export const SLOT_UPGRADE_MAX = 10;
export const FORGE_SLOT_CAP_BY_LV = [3, 6, 10];
export const GEAR_TEMPER_MAX = SLOT_UPGRADE_MAX;
export const FORGE_TEMPER_CAP_BY_LV = FORGE_SLOT_CAP_BY_LV;

export const SLOT_LABELS: Record<EquipSlotKey, string> = {
  w: 'Weapon Slot',
  h: 'Helmet Slot',
  a: 'Armor Slot',
  c: 'Charm I Slot',
  c2: 'Charm II Slot',
};

export function getSlotStatBonus(slot: EquipSlotKey, level: number): Partial<Record<'atk' | 'hp' | 'def' | 'crit' | 'skl' | 'spd', number>> {
  const lv = Math.max(0, Math.min(SLOT_UPGRADE_MAX, Math.floor(level || 0)));
  if (lv <= 0) return {};
  if (slot === 'w') return { atk: Math.ceil(lv * 0.5), crit: Math.floor(lv * 0.5), skl: lv * 2 };
  if (slot === 'h') return { hp: lv * 2, def: Math.floor(lv / 3) };
  if (slot === 'a') return { hp: Math.round(lv * 2.5), def: Math.ceil(lv * 0.5) };
  return { hp: lv, spd: Math.ceil(lv * 0.5), atk: Math.floor(lv / 3) };
}

export function getGearTier(it: GearItem): GearTier {
  if (it.s === 'c' && it.id !== undefined && CC[it.id]) {
    return CC[it.id].tier;
  }
  if (it.namedId && NAMED_GEAR[it.namedId]) {
    return NAMED_GEAR[it.namedId].tier;
  }
  if (it.tier === 0 || it.tier === 1 || it.tier === 2) return it.tier;
  return (it.t || 0) >= 3 ? 1 : 0;
}

export function isClassBranchedGear(t: number, tier: GearTier): boolean {
  if (tier === 0) return t >= 1;
  if (tier === 1) return t >= 3;
  return t >= 4;
}

export const SH: Record<string, [EquipSlot, number, GearTier?][]> = {
  base_1_t0: [['w', 0, 0], ['h', 0, 0], ['a', 0, 0], ['c', 0, 0]],
  base_2_t0: [['w', 1, 0], ['h', 1, 0], ['a', 1, 0], ['c', 1, 0], ['c', 2, 0]],
  base_3_t0: [['w', 2, 0], ['h', 2, 0], ['a', 2, 0], ['c', 3, 0]],
  base_1_t1: [['w', 2, 1], ['h', 2, 1], ['a', 2, 1], ['c', 5, 1]],
  base_2_t1: [['w', 3, 1], ['h', 3, 1], ['a', 2, 1], ['c', 5, 1], ['c', 6, 1]],
  base_3_t1: [['w', 4, 1], ['h', 3, 1], ['a', 3, 1], ['c', 6, 1], ['c', 7, 1]],
};

// ---- Scarce Gear Drop Tables + Disciplined Resources ----
export interface LootDropEntry {
  label: string;
  chancePct: number;
  kind: 'gear' | 'charm' | 'named' | 'ore' | 'tonic' | 'horn' | 'seal' | 'catalyst' | 'timber' | 'ration';
  rarity?: number;
  tier?: GearTier;
  slot?: EquipSlot;
  charmId?: number;
  namedId?: string;
  amount?: [number, number];
}

export const LOOT_TABLES: Record<string, LootDropEntry[]> = {
  slime_pack: [
    { label: 'Ember Ore (1)', chancePct: 24, kind: 'ore', amount: [1, 1] },
    { label: 'War Rations (1)', chancePct: 24, kind: 'ration', amount: [1, 1] },
    { label: 'War Seal', chancePct: 3, kind: 'seal', amount: [1, 1] },
    { label: 'Brindle T0 Gear', chancePct: 1.5, kind: 'gear', rarity: 0, tier: 0 },
  ],
  warlord_patrol: [
    { label: 'Ember Ore (1)', chancePct: 28, kind: 'ore', amount: [1, 1] },
    { label: 'Timber & Stone (1)', chancePct: 24, kind: 'timber', amount: [1, 1] },
    { label: 'War Seal', chancePct: 4, kind: 'seal', amount: [1, 1] },
    { label: 'War Horn', chancePct: 4, kind: 'horn', amount: [1, 1] },
    { label: 'Brindle T0 Uncommon Gear', chancePct: 2, kind: 'gear', rarity: 1, tier: 0 },
  ],
  boss_dren: [
    { label: 'Dren’s Raider Arm [T0 Rare]', chancePct: 35, kind: 'named', namedId: 'dren_cleaver' },
    { label: 'Warlord Bone Fang [T0 Charm]', chancePct: 28, kind: 'charm', charmId: 1 },
    { label: 'War Seal', chancePct: 80, kind: 'seal', amount: [1, 1] },
    { label: 'Timber & Stone (2–4)', chancePct: 100, kind: 'timber', amount: [2, 4] },
    { label: 'Ember Ore (1–2)', chancePct: 100, kind: 'ore', amount: [1, 2] },
  ],
  demon_vanguard: [
    { label: 'Ember Ore (1)', chancePct: 28, kind: 'ore', amount: [1, 1] },
    { label: 'Purify Tonic', chancePct: 5, kind: 'tonic', amount: [1, 1] },
    { label: 'War Seal', chancePct: 4, kind: 'seal', amount: [1, 1] },
    { label: 'T0 Rare Gear', chancePct: 2, kind: 'gear', rarity: 2, tier: 0 },
  ],
  boss_gloomgel: [
    { label: 'Gloomgel Vanguard Armament [T0 Rare]', chancePct: 55, kind: 'named', namedId: 'gloomgel_edge' },
    { label: 'Gloomgel Core [T0 Rare Charm]', chancePct: 40, kind: 'charm', charmId: 4 },
    { label: 'War Seal (1)', chancePct: 100, kind: 'seal', amount: [1, 1] },
    { label: 'Ember Ore (2–3)', chancePct: 100, kind: 'ore', amount: [2, 3] },
  ],
  regency_patrol: [
    { label: 'Ember Ore (1–2)', chancePct: 32, kind: 'ore', amount: [1, 2] },
    { label: 'Timber & Stone (1–2)', chancePct: 24, kind: 'timber', amount: [1, 2] },
    { label: 'War Horn', chancePct: 5, kind: 'horn', amount: [1, 1] },
    { label: 'War Seal', chancePct: 5, kind: 'seal', amount: [1, 1] },
    { label: 'Aqualis T1 Rare Gear', chancePct: 2.2, kind: 'gear', rarity: 2, tier: 1 },
    { label: 'Aqualis T1 Epic Gear', chancePct: 0.8, kind: 'gear', rarity: 3, tier: 1 },
  ],
  boss_vex: [
    { label: 'Regency Bastion Plate [T1 Epic]', chancePct: 55, kind: 'named', namedId: 'regency_bulwark' },
    { label: 'Vex’s Harbor Medallion [T1 Epic Charm]', chancePct: 40, kind: 'charm', charmId: 7 },
    { label: 'Regency Marshal Crest [T1 Charm]', chancePct: 22, kind: 'charm', charmId: 5 },
    { label: 'War Seal (1)', chancePct: 100, kind: 'seal', amount: [1, 1] },
    { label: 'Ember Ore (3–4)', chancePct: 100, kind: 'ore', amount: [3, 4] },
  ],
  boss_tide_warden: [
    { label: 'Tidewarden Trident [T1 Epic]', chancePct: 45, kind: 'named', namedId: 'tide_trident' },
    { label: 'Regency Marshal Crest [T1 Charm]', chancePct: 28, kind: 'charm', charmId: 5 },
    { label: 'War Seal (1)', chancePct: 100, kind: 'seal', amount: [1, 1] },
    { label: 'Ember Ore (2–4)', chancePct: 100, kind: 'ore', amount: [2, 4] },
  ],
  crusade_patrol: [
    { label: 'Ember Ore (1–2)', chancePct: 34, kind: 'ore', amount: [1, 2] },
    { label: 'Purify Tonic', chancePct: 6, kind: 'tonic', amount: [1, 1] },
    { label: 'War Seal', chancePct: 5, kind: 'seal', amount: [1, 1] },
    { label: 'Greywatch T1 Rare Gear', chancePct: 2.5, kind: 'gear', rarity: 2, tier: 1 },
    { label: 'Inquisitor’s Ward Helm [T1 Epic]', chancePct: 1.5, kind: 'named', namedId: 'crusade_miter' },
  ],
  skeleton_legion: [
    { label: 'Ember Ore (1–2)', chancePct: 38, kind: 'ore', amount: [1, 2] },
    { label: 'Purify Tonic', chancePct: 8, kind: 'tonic', amount: [1, 1] },
    { label: 'War Seal', chancePct: 6, kind: 'seal', amount: [1, 1] },
    { label: 'Greywatch T1 Rare Gear', chancePct: 2.8, kind: 'gear', rarity: 2, tier: 1 },
  ],
  boss_gelthrax: [
    { label: 'Obsidian Marshal Weapon [T1 Legendary]', chancePct: 60, kind: 'named', namedId: 'gelthrax_relic' },
    { label: 'Gelthrax Demon Heart [T1 Legendary Charm]', chancePct: 45, kind: 'charm', charmId: 8 },
    { label: 'General’s Demonforged Mail [T1 Legendary]', chancePct: 30, kind: 'named', namedId: 'gelthrax_plate' },
    { label: 'Chaos Catalyst', chancePct: 100, kind: 'catalyst', amount: [1, 1] },
    { label: 'Ember Ore (4–6)', chancePct: 100, kind: 'ore', amount: [4, 6] },
  ],
  daily_prologue: [
    { label: 'Ember Ore (2–4)', chancePct: 100, kind: 'ore', amount: [2, 4] },
    { label: 'War Seal (1)', chancePct: 100, kind: 'seal', amount: [1, 1] },
    { label: 'Hawk Eye Pendant [T0 Rare Charm]', chancePct: 20, kind: 'charm', charmId: 3 },
    { label: 'T0 Rare Gear', chancePct: 12, kind: 'gear', rarity: 2, tier: 0 },
  ],
  daily_ch1: [
    { label: 'Chaos Catalyst', chancePct: 100, kind: 'catalyst', amount: [1, 1] },
    { label: 'Ember Ore (4–6)', chancePct: 100, kind: 'ore', amount: [4, 6] },
    { label: 'War Seal (1–2)', chancePct: 100, kind: 'seal', amount: [1, 2] },
    { label: 'Inquisitor’s Ward Helm [T1 Epic]', chancePct: 30, kind: 'named', namedId: 'crusade_miter' },
    { label: 'Crimson Purifier Seal [T1 Epic Charm]', chancePct: 30, kind: 'charm', charmId: 6 },
    { label: 'General’s Demonforged Mail [T1 Legendary]', chancePct: 15, kind: 'named', namedId: 'gelthrax_plate' },
  ],
};

// ---- Repeatable Dungeons (Prologue & Chapter 1) + 100-Floor Abyssal Tower ----
export interface DungeonDef {
  id: string;
  name: string;
  chapter: 'Prologue' | 'Chapter 1';
  tier: GearTier;
  unlockRequirement: string;
  recPwrNormal: number;
  recPwrHard: number;
  biome: 'outskirts' | 'river' | 'harbor';
  faction: FoeFaction;
  bossKey: string;
  waves: { foeKey: string; count: number; pool: string[]; lvOffset: number }[];
  dropTableNormal: LootDropEntry[];
  dropTableHard: LootDropEntry[];
  lore: string;
}

export const DUNGEONS: DungeonDef[] = [
  {
    id: 'dng_watchtower',
    name: 'Border Watchtower Ruins',
    chapter: 'Prologue',
    tier: 0,
    unlockRequirement: 'Liberate Brindle Hollow',
    recPwrNormal: 78,
    recPwrHard: 118,
    biome: 'outskirts',
    faction: 'demon',
    bossKey: 'sknight',
    waves: [
      { foeKey: 'slime', count: 3, pool: ['slime', 'moss', 'mud'], lvOffset: 0 },
      { foeKey: 'split_slime', count: 3, pool: ['split_slime', 'toxic', 'ember'], lvOffset: 1 },
      { foeKey: 'sknight', count: 1, pool: ['moss', 'mud', 'slime'], lvOffset: 2 },
    ],
    dropTableNormal: [
      { label: 'Ember Ore (2–4)', chancePct: 100, kind: 'ore', amount: [2, 4] },
      { label: 'War Seal', chancePct: 55, kind: 'seal', amount: [1, 1] },
      { label: 'Dren’s Raider Arm [T0 Rare]', chancePct: 16, kind: 'named', namedId: 'dren_cleaver' },
      { label: 'Warlord Bone Fang [T0 Charm]', chancePct: 14, kind: 'charm', charmId: 1 },
    ],
    dropTableHard: [
      { label: 'Ember Ore (4–6)', chancePct: 100, kind: 'ore', amount: [4, 6] },
      { label: 'War Seal (1–2)', chancePct: 80, kind: 'seal', amount: [1, 2] },
      { label: 'Dren’s Raider Arm [T0 Rare]', chancePct: 34, kind: 'named', namedId: 'dren_cleaver' },
      { label: 'Brindle T0 Rare Gear', chancePct: 20, kind: 'gear', rarity: 2, tier: 0 },
      { label: 'Hawk Eye Pendant [T0 Rare Charm]', chancePct: 20, kind: 'charm', charmId: 3 },
    ],
    lore: 'Shattered stone watchpost on the Brindle road, swallowed by Veyl-Mire Slimes and guarded by an armored Slime Knight.',
  },
  {
    id: 'dng_gloomfen',
    name: 'Gloomfen Mire Vault',
    chapter: 'Chapter 1',
    tier: 1,
    unlockRequirement: 'Clear Karrowgate Keep (Prologue)',
    recPwrNormal: 135,
    recPwrHard: 185,
    biome: 'river',
    faction: 'demon',
    bossKey: 'sknight',
    waves: [
      { foeKey: 'split_slime', count: 3, pool: ['split_slime', 'toxic', 'mud'], lvOffset: 0 },
      { foeKey: 'ember', count: 3, pool: ['ember', 'bone', 'archer'], lvOffset: 1 },
      { foeKey: 'sknight', count: 1, pool: ['sknight', 'void_slime', 'archer'], lvOffset: 2 },
    ],
    dropTableNormal: [
      { label: 'Ember Ore (3–5)', chancePct: 100, kind: 'ore', amount: [3, 5] },
      { label: 'Timber & Stone (3–5)', chancePct: 75, kind: 'timber', amount: [3, 5] },
      { label: 'War Seal', chancePct: 60, kind: 'seal', amount: [1, 1] },
      { label: 'Aqualis T1 Rare Gear', chancePct: 18, kind: 'gear', rarity: 2, tier: 1 },
    ],
    dropTableHard: [
      { label: 'Ember Ore (5–8)', chancePct: 100, kind: 'ore', amount: [5, 8] },
      { label: 'War Seal (1–2)', chancePct: 90, kind: 'seal', amount: [1, 2] },
      { label: 'Aqualis T1 Epic Gear', chancePct: 16, kind: 'gear', rarity: 3, tier: 1 },
      { label: 'Regency Marshal Crest [T1 Charm]', chancePct: 22, kind: 'charm', charmId: 5 },
    ],
    lore: 'A drowned marsh vault between Reedwater and Aqualis where armored Slime Knights guard sunken supply stores.',
  },
  {
    id: 'dng_tidepool',
    name: 'Sunken Tidepool Crypt',
    chapter: 'Chapter 1',
    tier: 1,
    unlockRequirement: 'Clear Karrowgate Keep & Reach Rank 3',
    recPwrNormal: 180,
    recPwrHard: 240,
    biome: 'harbor',
    faction: 'demon',
    bossKey: 'tide_warden',
    waves: [
      { foeKey: 'split_slime', count: 3, pool: ['split_slime', 'toxic', 'archer'], lvOffset: 0 },
      { foeKey: 'void_slime', count: 3, pool: ['void_slime', 'bone', 'sknight'], lvOffset: 1 },
      { foeKey: 'tide_warden', count: 1, pool: ['void_slime', 'toxic', 'archer'], lvOffset: 2 },
    ],
    dropTableNormal: [
      { label: 'Ember Ore (4–6)', chancePct: 100, kind: 'ore', amount: [4, 6] },
      { label: 'War Seal (1–2)', chancePct: 75, kind: 'seal', amount: [1, 2] },
      { label: 'Tidewarden Trident [T1 Epic]', chancePct: 22, kind: 'named', namedId: 'tide_trident' },
      { label: 'Aqualis T1 Rare Gear', chancePct: 24, kind: 'gear', rarity: 2, tier: 1 },
    ],
    dropTableHard: [
      { label: 'Ember Ore (6–9)', chancePct: 100, kind: 'ore', amount: [6, 9] },
      { label: 'Chaos Catalyst', chancePct: 35, kind: 'catalyst', amount: [1, 1] },
      { label: 'Tidewarden Trident [T1 Epic]', chancePct: 48, kind: 'named', namedId: 'tide_trident' },
      { label: 'Regency Bastion Plate [T1 Epic]', chancePct: 20, kind: 'named', namedId: 'regency_bulwark' },
    ],
    lore: 'Flooded sea-catacombs beneath Aqualis Harbor where Abyssal Warden Krell commands Veyl-Mire Void Slimes.',
  },
];

// ---- Chapter 1: 100-Floor Abyssal Tower & Well (Resources Only — NO Gear Drops) ----
export interface TowerFloorConfig {
  floor: number;
  isBoss: boolean;
  title: string;
  lv: number;
  recPwr: number;
  faction: FoeFaction;
  bossKey: string;
  pool: string[];
  count: number;
  rewards: {
    gold: number;
    sup: number;
    timber: number;
    ore: number;
    seals: number;
    pot: number;
    horn: number;
    tonic: number;
    catalyst: number;
  };
  whisperEcho?: { title: string; line: string };
}

export const TOWER_WHISPERS: Record<number, { title: string; line: string }> = {
  10: { title: 'Echo I · The Dissolution', line: '“Veyl-Mire, the First Unmaker, does not breed armies—it melts walls, oaths, and bones into one hungry tide.”' },
  20: { title: 'Echo II · The Ledger of Discord', line: '“Why did Regency judges cast you into exile? Kael-Zorath whispers in Senate ink so every border ward falls alone.”' },
  30: { title: 'Echo III · The False Halo', line: '“Aurelia-Nox wears gilded sun-banners. Her Crimson Crusade calls corruption ‘purification’ while collaring hounds in brass.”' },
  40: { title: 'Echo IV · Slime Vessels', line: '“Captain Gloomgel was once a harbor captain. Veyl-Mire’s brine filled his lungs until his ribs held an oozing crown.”' },
  50: { title: 'Echo V · Mid-Spire Seal', line: '“Fifty stones below Aqualis lies the first Trinity anchor. Every battle fought between Regency and Warlord feeds it.”' },
  60: { title: 'Echo VI · Broken Alliance', line: '“When Karrowgate burned, Kael-Zorath forged the dispatch that delayed Crownhold’s cavalry by three days.”' },
  70: { title: 'Echo VII · Crimson Tithe', line: '“Inquisitor Malcor collects iron taxes from terrified hamlets—feeding Demon Generals in the north behind gilded sermons.”' },
  80: { title: 'Echo VIII · The Void Strain', line: '“Purple Void Slimes were not born in marshes. They fell from cracks where Aurelia-Nox bruised the sky.”' },
  90: { title: 'Echo IX · Gelthrax’s Bargain', line: '“General Gelthrax took the First Throne to guard the Outer Kingdom Gates so the Trinity could finish hatching below.”' },
  100: { title: 'Echo X · Crown of Three Shadows', line: '“You reached the Hundredth Stone. Beyond Greywatch, four Outer Kingdoms burn under the Trinity’s gaze.”' },
};

export const TOWER_RESOURCE_PREVIEW: LootDropEntry[] = [
  { label: 'War Rations (Manual Only)', chancePct: 100, kind: 'ration', amount: [2, 16] },
  { label: 'Timber & Stone', chancePct: 100, kind: 'timber', amount: [2, 12] },
  { label: 'Ember Ore (Slot Upgrades)', chancePct: 100, kind: 'ore', amount: [1, 10] },
  { label: 'War Seals (Boss Floors)', chancePct: 100, kind: 'seal', amount: [1, 2] },
  { label: 'Chaos Catalyst (Boss Floors)', chancePct: 100, kind: 'catalyst', amount: [1, 1] },
];

export function getTowerFloorConfig(floor: number): TowerFloorConfig {
  const f = Math.max(1, Math.min(100, Math.floor(floor)));
  const bracket = Math.floor((f - 1) / 10); // 0..9
  const isBoss = f % 10 === 0;
  const lv = 8 + Math.floor(f * 0.14);
  const recPwr = 160 + f * 4;
  const bossCycle: { key: string; faction: FoeFaction; name: string }[] = [
    { key: 'king', faction: 'demon', name: 'Echo of Captain Gloomgel' },
    { key: 'vex', faction: 'regency', name: 'Phantom Commander Vex' },
    { key: 'crusade_priest', faction: 'crusade', name: 'High Inquisitor Shard' },
    { key: 'malcor', faction: 'crusade', name: 'Shadow Envoy Malcor' },
    { key: 'gel', faction: 'demon', name: 'Avatar of Gelthrax' },
  ];
  const bossInfo = bossCycle[bracket % bossCycle.length];
  const pool =
    bracket < 3
      ? ['slime', 'split_slime', 'toxic', 'archer']
      : bracket < 6
      ? ['split_slime', 'ember', 'sknight', 'regency_shield', 'archer']
      : ['void_slime', 'sknight', 'bone', 'crusade_zealot', 'crusade_priest'];

  return {
    floor: f,
    isBoss,
    title: isBoss ? `Floor ${f} · ${bossInfo.name}` : `Abyssal Tower · Floor ${f}`,
    lv,
    recPwr,
    faction: isBoss ? bossInfo.faction : 'demon',
    bossKey: isBoss ? bossInfo.key : pool[f % pool.length],
    pool,
    count: isBoss ? 1 : 3 + Math.min(3, Math.floor(f / 28)),
    rewards: {
      gold: 8 + f + (isBoss ? 20 : 0),
      sup: 2 + Math.floor(f * 0.25) + (isBoss ? 4 : 0),
      timber: 2 + Math.floor(f * 0.12) + (isBoss ? 4 : 0),
      ore: 1 + Math.floor(f * 0.1) + (isBoss ? 2 : 0),
      seals: isBoss ? 1 : 0,
      pot: isBoss ? 1 : 0,
      horn: isBoss && bracket % 2 === 0 ? 1 : 0,
      tonic: isBoss && bracket % 2 === 1 ? 1 : 0,
      catalyst: isBoss ? 1 : 0,
    },
    whisperEcho: isBoss ? TOWER_WHISPERS[f] : undefined,
  };
}

// ---- Daily Province Bosses (1 Victory per Real Calendar Day per Chapter) ----
export interface DailyBossDef {
  id: 'daily_prologue' | 'daily_ch1';
  chapter: 'Prologue' | 'Chapter 1';
  name: string;
  subtitle: string;
  foeKey: string;
  lv: number;
  recPwr: number;
  minRank: number;
  wx: number;
  wy: number;
  biome: 'river' | 'fortress';
  pool: string[];
  dropTableKey: 'daily_prologue' | 'daily_ch1';
  lore: string;
}

export const DAILY_BOSSES: DailyBossDef[] = [
  {
    id: 'daily_prologue',
    chapter: 'Prologue',
    name: 'Mire-Crown Amalgam',
    subtitle: 'Prologue Province Boss · Once per Real Day',
    foeKey: 'mire_amalgam',
    lv: 7,
    recPwr: 148,
    minRank: 2,
    wx: 166,
    wy: 66,
    biome: 'river',
    pool: ['split_slime', 'moss', 'toxic', 'slime'],
    dropTableKey: 'daily_prologue',
    lore: 'Congealed out of Veyl-Mire’s sunken river-ooze east of Reedwater. Unlocks after liberating Reedwater & reaching Rank 2.',
  },
  {
    id: 'daily_ch1',
    chapter: 'Chapter 1',
    name: 'Envoy Malcor',
    subtitle: 'Ch. 1 Province Boss · Once per Real Day',
    foeKey: 'malcor',
    lv: 11,
    recPwr: 255,
    minRank: 3,
    wx: 184,
    wy: 68,
    biome: 'fortress',
    pool: ['void_slime', 'crusade_priest', 'bound_hound', 'crusade_zealot'],
    dropTableKey: 'daily_ch1',
    lore: 'Secret herald uniting Aurelia-Nox’s Crusade and Kael-Zorath’s agents along the Aqualis frontier. Enrages at 50% HP.',
  },
];

// ---- Named Relic Awakening ----
export const AWAKEN_COSTS = { ore: 14, gold: 85, catalysts: 1 };

// ---- Gods of Chaos Story Chronicle ----
export interface ChaosChronicleEntry {
  id: string;
  title: string;
  aspect: string;
  unlockHint: string;
  summary: string;
}

export const CHAOS_CHRONICLE: ChaosChronicleEntry[] = [
  {
    id: 'chaos_trinity',
    title: 'I. The Unmaking Trinity',
    aspect: 'Overarching Threat',
    unlockHint: 'Unlocked from Start',
    summary:
      'Long before Crownhold fractured, three Gods of Chaos bound beneath the realm’s pillars began waking: Veyl-Mire (Lord of Dissolution), Kael-Zorath (Weaver of Discord), and Aurelia-Nox (False Light).',
  },
  {
    id: 'chaos_veyl',
    title: 'II. Veyl-Mire & The Ooze Tide',
    aspect: 'Dissolution · Slimes & Gloomgel',
    unlockHint: 'Defeat Warchief Dren in Brindle Hollow',
    summary:
      'Every marsh slime and splitting ooze in the Province of Aqualis is a droplet of Veyl-Mire testing mortal resolve—digesting fallen banners until even officers like Captain Gloomgel turn hollow.',
  },
  {
    id: 'chaos_kael',
    title: 'III. Kael-Zorath & The Exile Decree',
    aspect: 'Discord · Warlords & Regency',
    unlockHint: 'Defeat Captain Gloomgel at Karrowgate',
    summary:
      'Your exile by Commander Vex was no mere political purge: Kael-Zorath planted forged treason seals inside Crownhold so Regency phalanxes and Fractured Warlords bleed each other dry.',
  },
  {
    id: 'chaos_aurelia',
    title: 'IV. Aurelia-Nox & The Crimson Pact',
    aspect: 'False Light · Crusade & Void',
    unlockHint: 'Break Aqualis Blockade (Commander Vex)',
    summary:
      'Cloaked in radiant gold, Aurelia-Nox whispered to the Crimson Crusade that only Demon-forged fire could cleanse Aqualis—collaring Hellhounds and warping Void Slimes in her chapels.',
  },
  {
    id: 'chaos_beacons',
    title: 'V. Four Outer Beacons Lit',
    aspect: 'Chapter 1 Finale',
    unlockHint: 'Slay General Gelthrax at Greywatch',
    summary:
      'With Gelthrax shattered at Greywatch, the four outer kingdoms—Eldoria, Frostmark, Sandhar, and Maren—reveal Trinity altars burning across their capitals. The war leaves the frontier.',
  },
];

// ---- 10 Demon Generals War Ledger ----
export interface DemonGeneralEntry {
  rank: number;
  name: string;
  title: string;
  theater: string;
  status: 'Active Ch. 1 Boss' | 'Vanguard Defeated' | 'Future Expansion';
  note: string;
}

export const DEMON_GENERALS: DemonGeneralEntry[] = [
  { rank: 1, name: 'General Gelthrax', title: 'Horned Slime Marshal', theater: 'Greywatch Pass (Province of Aqualis)', status: 'Active Ch. 1 Boss', note: 'First of the Ten Generals; serves the Unmaking Trinity at the northern gate.' },
  { rank: 2, name: 'General Vaelith', title: 'Ash-Wing Sovereign', theater: 'Eldoria Timberlands', status: 'Future Expansion', note: 'Commands cinder-harpy swarms under Kael-Zorath’s banner in Eldoria.' },
  { rank: 3, name: 'General Kragmire', title: 'Frost-Maw Colossus', theater: 'Frostmark Peaks', status: 'Future Expansion', note: 'Besieges the northern ice citadels of Frostmark.' },
  { rank: 4, name: 'General Solairex', title: 'Dune-Glass Tyrant', theater: 'Sandhar Caliphate', status: 'Future Expansion', note: 'Worships Aurelia-Nox’s false sun beneath obsidian dunes.' },
  { rank: 5, name: 'General Thalassa', title: 'Abyssal Tide-Weaver', theater: 'Maren Isles', status: 'Future Expansion', note: 'Brews Veyl-Mire brine reefs around the Maren fleet.' },
  { rank: 6, name: 'General Malakor', title: 'Plague Alchemist', theater: 'Blighted Marches', status: 'Future Expansion', note: 'Distills Void Slime catalysts for the Crimson Crusade.' },
  { rank: 7, name: 'General Ignis-Vorn', title: 'Foundry Archfiend', theater: 'Cinder Caldera', status: 'Future Expansion', note: 'Forges T2 & T3 Chaos-tempered armor.' },
  { rank: 8, name: 'General Nyxara', title: 'Veilblade Matron', theater: 'Moonfall Spire', status: 'Future Expansion', note: 'Shadow duelist general stalking Eldoria’s sanctuaries.' },
  { rank: 9, name: 'General Torvok', title: 'Ironclad Dreadlord', theater: 'Shattered Bastion', status: 'Future Expansion', note: 'Holds the Obsidian Bridge linking all four outer kingdoms.' },
  { rank: 10, name: 'General Azazel', title: 'Crown-Breaker Archon', theater: 'Chaos Sanctum', status: 'Future Expansion', note: 'Final mortal vessel before the Gods of Chaos themselves.' },
];

// ---- Kingdom Cities & World Strategic Settlements ----
export type CityKind = 'capital' | 'port' | 'fortress' | 'city' | 'town' | 'village' | 'hamlet' | 'camp' | 'fort';

export interface CityDef {
  n: string;
  x: number;
  y: number;
  w: number;
  h: number;
  ex: number;
  ey: number;
  kind?: CityKind;
  provinceStyle?: ProvinceStyle;
  isProvince?: boolean;
  burning?: number;
  lv?: number;
  minRank?: number;
  req?: string;
  cap?: number;
  port?: number;
  siege?: number;
  lock?: number;
  area?: string;
  home?: number;
  foreign?: number;
  col?: string;
  bs?: string;
}

export interface KingdomSite {
  n: string;
  x: number;
  y: number;
  w: number;
  h: number;
  kind: 'village' | 'hamlet' | 'estate' | 'camp' | 'fort';
  provinceStyle: ProvinceStyle;
  lv: number;
  minRank: number;
  recPwr: number;
  faction: FoeFaction;
  status: 'allied' | 'threat' | 'enemy';
  outerBurning?: boolean;
  dailyGold: number;
  dailySup: number;
  desc: string;
}

// Expanded 240x160 Kingdom Map: Prologue & Ch.1 (Aqualis) have level badges; all outer provinces are burning with skull badges.
export const CITIES: CityDef[] = [
  { n: 'Crownhold', x: 96, y: 72, w: 14, h: 12, ex: 103, ey: 84, kind: 'capital', provinceStyle: 'heartland', isProvince: true, minRank: 1, req: 'Royal Capital · Safe', cap: 1 },
  { n: 'Aqualis', x: 194, y: 70, w: 18, h: 14, ex: 196, ey: 78, kind: 'port', provinceStyle: 'aqualis', isProvince: true, lv: 9, minRank: 3, req: 'Ch. 1 · Rank 3 ONLY · Lv 8–10', port: 1, siege: 1, area: 'aq', bs: 'vex' },
  { n: 'Highmere', x: 40, y: 30, w: 13, h: 10, ex: 46, ey: 40, kind: 'city', provinceStyle: 'eldoria', isProvince: true, burning: 1, minRank: 5, req: 'Beyond Ch. 2 · Burning Siege', lock: 1, siege: 1 },
  { n: 'Thornwick', x: 112, y: 24, w: 13, h: 10, ex: 118, ey: 34, kind: 'city', provinceStyle: 'greywatch', isProvince: true, burning: 1, minRank: 5, req: 'Beyond Ch. 2 · Burning Siege', lock: 1, siege: 1 },
  { n: 'Greywatch', x: 184, y: 24, w: 15, h: 11, ex: 190, ey: 35, kind: 'fortress', provinceStyle: 'greywatch', isProvince: true, burning: 1, lv: 12, minRank: 4, req: 'Ch. 2 · Rank 4 · Skeleton Citadel', area: 'gw', bs: 'archlich_morvath', lock: 1, siege: 1 },
  { n: 'Ironhold', x: 38, y: 112, w: 13, h: 10, ex: 44, ey: 112, kind: 'city', provinceStyle: 'eldoria', isProvince: true, burning: 1, minRank: 5, req: 'Beyond Ch. 2 · Burning Siege', lock: 1, siege: 1 },
  { n: 'Embervale', x: 108, y: 118, w: 13, h: 10, ex: 114, ey: 118, kind: 'city', provinceStyle: 'sandhar', isProvince: true, burning: 1, minRank: 5, req: 'Beyond Ch. 2 · Burning Siege', lock: 1, siege: 1 },
  { n: 'Duskport', x: 186, y: 120, w: 15, h: 11, ex: 192, ey: 120, kind: 'port', provinceStyle: 'sandhar', isProvince: true, burning: 1, minRank: 5, req: 'Beyond Ch. 2 · Burning Siege', port: 1, lock: 1, siege: 1 },
  { n: 'Brindle Hollow', x: 156, y: 100, w: 6, h: 5, ex: 159, ey: 100, kind: 'village', provinceStyle: 'brindle', lv: 2, minRank: 1, req: 'Prologue I · Lv 1–2', area: 'vg', home: 1 },
  { n: 'Reedwater', x: 144, y: 75, w: 6, h: 5, ex: 147, ey: 80, kind: 'hamlet', provinceStyle: 'brindle', lv: 4, minRank: 1, req: 'Prologue II · Lv 3–5', area: 'hv', home: 1, lock: 1 },
  { n: 'Karrowgate Outskirts', x: 156, y: 58, w: 7, h: 5, ex: 159, ey: 63, kind: 'fort', provinceStyle: 'brindle', lv: 6, minRank: 2, req: 'Prologue III · Lv 5–7', area: 'tw_out', lock: 1 },
  { n: 'Karrowgate Keep', x: 170, y: 44, w: 9, h: 7, ex: 174, ey: 51, kind: 'town', provinceStyle: 'brindle', lv: 7, minRank: 2, req: 'Prologue Finale · Lv 7–8', area: 'tw_keep', lock: 1, siege: 1, bs: 'king' },
];

export const FOREIGN: CityDef[] = [
  { n: 'Eldoria', x: 10, y: 76, w: 8, h: 6, ex: 14, ey: 82, provinceStyle: 'eldoria', col: '#7a3ab0', foreign: 1, burning: 1 },
  { n: 'Frostmark', x: 104, y: 6, w: 9, h: 6, ex: 108, ey: 12, provinceStyle: 'greywatch', col: '#2a8aa0', foreign: 1, burning: 1 },
  { n: 'Sandhar', x: 104, y: 148, w: 9, h: 6, ex: 108, ey: 148, provinceStyle: 'sandhar', col: '#c08a20', foreign: 1, burning: 1 },
  { n: 'Maren', x: 224, y: 30, w: 7, h: 6, ex: 227, ey: 36, provinceStyle: 'maren', col: '#2a60c0', foreign: 1, burning: 1 },
];

export const KINGDOM_SITES: KingdomSite[] = [
  { n: 'Ashwood Hamlet', x: 68, y: 44, w: 4, h: 3, kind: 'hamlet', provinceStyle: 'eldoria', lv: 14, minRank: 5, recPwr: 400, faction: 'warlords', status: 'enemy', outerBurning: true, dailyGold: 6, dailySup: 3, desc: 'Outer Eldoria border hamlet under Chaos siege (Future Chapter).' },
  { n: 'Silvercreek Village', x: 84, y: 28, w: 4, h: 3, kind: 'village', provinceStyle: 'heartland', lv: 14, minRank: 5, recPwr: 400, faction: 'warlords', status: 'enemy', outerBurning: true, dailyGold: 8, dailySup: 4, desc: 'Northern highland village near Thornwick Pass (Future Chapter).' },
  { n: 'Stoneford Crossing', x: 66, y: 74, w: 4, h: 3, kind: 'fort', provinceStyle: 'heartland', lv: 14, minRank: 5, recPwr: 400, faction: 'regency', status: 'enemy', outerBurning: true, dailyGold: 9, dailySup: 3, desc: 'River fort guarding the central Silver River bridge (Future Chapter).' },
  { n: 'Oakhaven Village', x: 56, y: 102, w: 4, h: 3, kind: 'village', provinceStyle: 'eldoria', lv: 14, minRank: 5, recPwr: 400, faction: 'warlords', status: 'enemy', outerBurning: true, dailyGold: 8, dailySup: 4, desc: 'Deepwood timber village harassed by Fractured Warlords (Future Chapter).' },
  { n: 'Millbrook Estate', x: 86, y: 98, w: 4, h: 3, kind: 'estate', provinceStyle: 'heartland', lv: 14, minRank: 5, recPwr: 400, faction: 'warlords', status: 'enemy', outerBurning: true, dailyGold: 7, dailySup: 5, desc: 'Heartland windmill manor under siege (Future Chapter).' },
  { n: 'Deepmire Outpost', x: 136, y: 56, w: 4, h: 3, kind: 'fort', provinceStyle: 'aqualis', lv: 8, minRank: 3, recPwr: 175, faction: 'regency', status: 'threat', dailyGold: 10, dailySup: 4, desc: 'Regency bridgehead west of Aqualis guarding the canal toll road.' },
  { n: 'Gloomfen Camp', x: 136, y: 102, w: 4, h: 3, kind: 'camp', provinceStyle: 'brindle', lv: 6, minRank: 2, recPwr: 140, faction: 'demon', status: 'enemy', dailyGold: 8, dailySup: 4, desc: 'Marsh slime spawning nest between Brindle and Aqualis. Purge Veyl-Mire’s pools.' },
  { n: 'Redcliff Estate', x: 144, y: 32, w: 4, h: 3, kind: 'estate', provinceStyle: 'greywatch', lv: 14, minRank: 5, recPwr: 400, faction: 'crusade', status: 'enemy', outerBurning: true, dailyGold: 14, dailySup: 6, desc: 'Basalt hillside estate overrun by Crimson Crusade (Future Chapter).' },
  { n: 'Scorchvale Watch', x: 148, y: 124, w: 4, h: 3, kind: 'fort', provinceStyle: 'sandhar', lv: 14, minRank: 5, recPwr: 400, faction: 'regency', status: 'enemy', outerBurning: true, dailyGold: 12, dailySup: 5, desc: 'Sandhar frontier post burning south of Aqualis (Future Chapter).' },
  { n: 'Harborwatch Camp', x: 184, y: 100, w: 4, h: 3, kind: 'camp', provinceStyle: 'aqualis', lv: 7, minRank: 2, recPwr: 155, faction: 'warlords', status: 'enemy', dailyGold: 8, dailySup: 4, desc: 'Warlord & Slime staging camp inside southern Aqualis Province.' },
];

export interface WorldSpecialBuildingDef {
  id: string;
  name: string;
  kind: 'dungeon' | 'tower';
  targetId: string;
  wx: number;
  wy: number;
  minRank: number;
}

export const WORLD_SPECIAL_BUILDINGS: WorldSpecialBuildingDef[] = [
  { id: 'dng_watchtower', name: 'Border Watchtower', kind: 'dungeon', targetId: 'dng_watchtower', wx: 164, wy: 93, minRank: 1 },
  { id: 'dng_gloomfen', name: 'Gloomfen Mire Vault', kind: 'dungeon', targetId: 'dng_gloomfen', wx: 141, wy: 91, minRank: 2 },
  { id: 'dng_tidepool', name: 'Sunken Tidepool Crypt', kind: 'dungeon', targetId: 'dng_tidepool', wx: 204, wy: 96, minRank: 3 },
  { id: 'abyssal_tower', name: 'Abyssal Tower & Well (100F)', kind: 'tower', targetId: 'tower_ch1', wx: 184, wy: 56, minRank: 3 },
];

export interface WorldLandmarkDef {
  kind: 'bridge' | 'windmill' | 'wheat' | 'galley' | 'lighthouse' | 'gatehouse' | 'lumber' | 'oasis' | 'cairn';
  wx: number;
  wy: number;
  rotY?: number;
  minRank?: number;
  label?: string;
}

// Natural Medieval Landmarks & Road Border Gatehouses across 240x160 map
export const WORLD_LANDMARKS: WorldLandmarkDef[] = [
  // Arched stone bridges spanning rivers
  { kind: 'bridge', wx: 66, wy: 80, rotY: 0 },
  { kind: 'bridge', wx: 152, wy: 80, rotY: 0 },
  { kind: 'bridge', wx: 150, wy: 56, rotY: 0.15 },
  { kind: 'bridge', wx: 70, wy: 44, rotY: -0.1 },
  // Heartland Crownhold farmland, windmills & wheat patches
  { kind: 'windmill', wx: 88, wy: 74, rotY: 0.4 },
  { kind: 'windmill', wx: 80, wy: 94, rotY: -0.3 },
  { kind: 'windmill', wx: 118, wy: 84, rotY: 0.2 },
  { kind: 'wheat', wx: 90, wy: 86 },
  { kind: 'wheat', wx: 86, wy: 96 },
  { kind: 'wheat', wx: 116, wy: 68 },
  { kind: 'wheat', wx: 78, wy: 36 },
  // Aqualis & Maren Maritime Harbors, Lighthouses & Anchored Galleys
  { kind: 'lighthouse', wx: 215, wy: 70, label: 'Aqualis Lighthouse' },
  { kind: 'galley', wx: 222, wy: 76, rotY: 0.45 },
  { kind: 'galley', wx: 220, wy: 84, rotY: -0.3 },
  { kind: 'lighthouse', wx: 218, wy: 36, label: 'Maren Beacon' },
  { kind: 'galley', wx: 228, wy: 40, rotY: 0.8 },
  // Eldoria Deepwood Timber Camps
  { kind: 'lumber', wx: 58, wy: 96 },
  { kind: 'lumber', wx: 48, wy: 38 },
  // Sandhar Desert Oases & Sandstone Posts
  { kind: 'oasis', wx: 126, wy: 130 },
  { kind: 'oasis', wx: 162, wy: 128 },
  // Medieval Stone Border Gatehouses along real province passes
  { kind: 'gatehouse', wx: 188, wy: 78, rotY: Math.PI / 2, minRank: 3, label: 'Aqualis Sea Gate' },
  { kind: 'gatehouse', wx: 184, wy: 40, rotY: 0, minRank: 5, label: 'Greywatch Pass' },
  { kind: 'gatehouse', wx: 84, wy: 80, rotY: Math.PI / 2, minRank: 2, label: 'Heartland Toll Arch' },
  { kind: 'cairn', wx: 152, wy: 66 },
  { kind: 'cairn', wx: 154, wy: 94 },
  { kind: 'cairn', wx: 176, wy: 108 },
  { kind: 'cairn', wx: 130, wy: 40 },
];

export interface ProvinceBorderDef {
  id: string;
  label: string;
  chapterLabel: string;
  minRank: number;
  color: string;
  tint: string;
  blightFaction: string;
  labelPos: [number, number];
  points: [number, number][];
  alwaysGold?: boolean;
}

export const PROVINCE_BORDERS: ProvinceBorderDef[] = [
  {
    id: 'brindle_march',
    label: 'Brindle March',
    chapterLabel: 'Prologue · Lv 1–8',
    minRank: 1,
    color: '#d4a359',
    tint: 'rgba(180, 130, 62, 0.14)',
    blightFaction: 'Veyl-Mire Ooze Swarms',
    labelPos: [152, 87],
    alwaysGold: true,
    points: [
      [128, 66],
      [148, 46],
      [178, 38],
      [176, 114],
      [130, 112],
      [128, 66],
    ],
  },
  {
    id: 'aqualis_province',
    label: 'Aqualis Coast',
    chapterLabel: 'Chapter 1 · Rank 3',
    minRank: 3,
    color: '#52b8ff',
    tint: 'rgba(42, 146, 224, 0.15)',
    blightFaction: 'Demon Slimes & Fleet Blockade',
    labelPos: [198, 86],
    alwaysGold: true,
    points: [
      [178, 38],
      [214, 48],
      [226, 74],
      [222, 102],
      [176, 114],
      [178, 38],
    ],
  },
  {
    id: 'greywatch_highlands',
    label: 'Greywatch Highlands',
    chapterLabel: 'Chapter 2 · Rank 4',
    minRank: 4,
    color: '#5eead4',
    tint: 'rgba(45, 190, 168, 0.13)',
    blightFaction: 'Raised Skeleton Legion',
    labelPos: [176, 28],
    points: [
      [132, 12],
      [208, 12],
      [214, 48],
      [178, 38],
      [148, 46],
      [128, 66],
      [126, 40],
      [132, 12],
    ],
  },
  {
    id: 'crownhold_heartland',
    label: 'Crownhold Heartland',
    chapterLabel: 'Royal Bastion · Safe',
    minRank: 1,
    color: '#ffe680',
    tint: 'rgba(235, 195, 76, 0.12)',
    blightFaction: 'Regency Loyalist Guard',
    labelPos: [98, 70],
    points: [
      [74, 44],
      [126, 40],
      [130, 108],
      [76, 108],
      [74, 44],
    ],
  },
  {
    id: 'eldoria_deepwood',
    label: 'Eldoria Deepwood',
    chapterLabel: 'Outer West · Siege',
    minRank: 5,
    color: '#72e3a4',
    tint: 'rgba(62, 180, 108, 0.13)',
    blightFaction: 'Warlords & Blighted Forest',
    labelPos: [44, 72],
    points: [
      [10, 26],
      [74, 24],
      [76, 126],
      [14, 124],
      [10, 26],
    ],
  },
  {
    id: 'frostmark_peaks',
    label: 'Frostmark Peaks',
    chapterLabel: 'Outer North · Siege',
    minRank: 5,
    color: '#9ee0ff',
    tint: 'rgba(130, 200, 240, 0.13)',
    blightFaction: 'Icebound Chaos Spire',
    labelPos: [102, 18],
    points: [
      [68, 6],
      [132, 6],
      [126, 40],
      [74, 44],
      [68, 6],
    ],
  },
  {
    id: 'sandhar_dunes',
    label: 'Sandhar Dunes',
    chapterLabel: 'Outer South · Siege',
    minRank: 5,
    color: '#ff9642',
    tint: 'rgba(235, 125, 48, 0.14)',
    blightFaction: 'Crimson Sun Cult',
    labelPos: [132, 134],
    points: [
      [76, 108],
      [176, 114],
      [204, 138],
      [104, 152],
      [68, 136],
      [76, 108],
    ],
  },
  {
    id: 'maren_isles',
    label: 'Maren Isles',
    chapterLabel: 'Outer Sea · Siege',
    minRank: 5,
    color: '#88b4ff',
    tint: 'rgba(72, 128, 235, 0.14)',
    blightFaction: 'Abyssal Armada',
    labelPos: [223, 24],
    points: [
      [208, 12],
      [236, 14],
      [236, 56],
      [214, 48],
      [208, 12],
    ],
  },
];

export function pointInPolygon(px: number, py: number, pts: [number, number][]): boolean {
  let inside = false;
  for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
    const xi = pts[i][0];
    const yi = pts[i][1];
    const xj = pts[j][0];
    const yj = pts[j][1];
    const intersect = yi > py !== yj > py && px < ((xj - xi) * (py - yi)) / (yj - yi + 1e-6) + xi;
    if (intersect) inside = !inside;
  }
  return inside;
}

export function getRegionAtWorld(wx: number, wy: number): ProvinceBorderDef {
  for (const reg of PROVINCE_BORDERS) {
    if (pointInPolygon(wx, wy, reg.points)) return reg;
  }
  return PROVINCE_BORDERS[0];
}

// ---- Visual Interactive Tutorial Definitions ----
export interface TutorialTopicDef {
  id: 'skirmish' | 'telegraph' | 'elements' | 'inventory';
  title: string;
  subtitle: string;
  diagramKind: 'skirmish' | 'telegraph' | 'elements' | 'inventory';
  highlights: { label: string; text: string; keyHint?: string }[];
}

export const TUTORIAL_TOPICS: TutorialTopicDef[] = [
  {
    id: 'skirmish',
    title: 'SAO Switch, Turn Grid & Squad Caps',
    subtitle: 'Lead your Solo Commander + 6 Early Starter Troops with Crossing Switch & Overdrive Arts.',
    diagramKind: 'skirmish',
    highlights: [
      { label: 'Crossing SWITCH! (Q)', text: 'Swap positions mid-attack between Hero & Troops to pull allies off danger tiles, break Shields, and trigger SKILL CONNECT (+20% DMG).' },
      { label: 'Full Map Combat Arts', text: 'Use [1][2][3] Sword/Magic Arts, [E] Sonic Leap / Phantom Step, [F] Signature Art, [Y] War Cry, [Q] Switch, and [U] Ultimate directly on Maps!' },
      { label: 'Rank Troop Caps', text: 'Only your Hero + 6 early starter troops deploy at first. Rank 1 = 2 troops, Rank 3 = 3 troops, Rank 7 = 4 troops.' },
    ],
  },
  {
    id: 'telegraph',
    title: 'Shields, Boss Enrage & Ultimate OA',
    subtitle: 'Crack enemy Shields to trigger Weakness Break—and survive 50% HP Boss Enrage Overloads!',
    diagramKind: 'telegraph',
    highlights: [
      { label: 'Ultimate Overdrive (U)', text: 'Fill the 0–100% Ultimate Gauge via attacks, skills, Switch & Guard to unleash your Class OA Finisher (breaks 3 Shields!).' },
      { label: 'Boss 50% HP Enrage', text: 'Province & Story Bosses trigger Shield Overload at 50% HP—restoring armor and queuing red area slams. Use Switch (Q) or Move (M) to escape!' },
      { label: 'Guard & Rally (G)', text: 'Guarding cuts damage by 40%, builds +12% Ultimate Charge, and stacks Rally Pips for empowered Strikes.' },
    ],
  },
  {
    id: 'elements',
    title: 'Elemental Arts & Foe Counters',
    subtitle: 'Chain Elemental Sword/Arcane Arts + Skill Connect combos across 6 Elements.',
    diagramKind: 'elements',
    highlights: [
      { label: 'Stop Slime Splitting', text: 'Hit Splitter Slimes with Fire skills or Fire Flasks (B) to cauterize them before 50% HP!' },
      { label: 'Purify Skeletons (Ch.2)', text: 'Slain Skeletons drop Bone Piles that reassemble unless destroyed by Light or Fire.' },
      { label: 'Starter Troop Elements', text: 'Spearmen & Shieldmen deal Earth, Pikemen Fire, Border Archers Wind, Clerics Light, and Apprentices Water.' },
    ],
  },
  {
    id: 'inventory',
    title: 'Scarce Loot, Alchemy & Rank Gates',
    subtitle: 'Loot drops are fierce and rare—salvage Ore, craft Tonics, and earn RP through bosses.',
    diagramKind: 'inventory',
    highlights: [
      { label: 'Province Boss Unlocks', text: 'Mire-Crown Amalgam unlocks only after liberating Reedwater & reaching Rank 2. Aqualis opens at Rank 3; Greywatch at Rank 4.' },
      { label: 'Slime-Core Alchemy', text: 'Brew extra Potions, Fire Flasks (B), and Haste Draughts (R) inside the Inventory Forge (I).' },
      { label: 'Harsh Progression', text: 'Gear drops are scarce and modest—victory relies on Weakness Breaks, Switch positioning, and Skill Connect chains.' },
    ],
  },
];

// ---- Player Settlement Plot Builder (Brindle Hollow Bastion Plots) ----
export type BastionPlotKey = 'wall_east' | 'tower_north' | 'tower_south' | 'spikes_gate' | 'brazier_ward' | 'econ_yard';

export interface BastionPlotDef {
  key: BastionPlotKey;
  name: string;
  category: 'defense' | 'economy';
  x: number;
  z: number;
  maxLv: number;
  costs: { gold: number; timber: number }[];
  desc: string;
  effectByLv: [string, string, string];
}

export const BASTION_PLOTS: BastionPlotDef[] = [
  {
    key: 'wall_east',
    name: 'East Palisade Wall',
    category: 'defense',
    x: 22.8,
    z: 13.0,
    maxLv: 3,
    costs: [{ gold: 22, timber: 8 }, { gold: 48, timber: 16 }, { gold: 90, timber: 28 }],
    desc: 'Fortified timber & stone wall guarding Brindle’s east road.',
    effectByLv: ['Lv 1: +12% Bastion Defense in settlement sieges', 'Lv 2: +24% Bastion Defense & stone gatehouse', 'Lv 3: +38% Bastion Defense & armored battlements'],
  },
  {
    key: 'tower_north',
    name: 'North Archer Watchtower',
    category: 'defense',
    x: 21.5,
    z: 10.2,
    maxLv: 3,
    costs: [{ gold: 26, timber: 10 }, { gold: 56, timber: 18 }, { gold: 98, timber: 30 }],
    desc: 'Elevated watchtower firing automated volleys during settlement defense.',
    effectByLv: ['Lv 1: Fires 8 DMG arrows every 2.4s in Bastion battles', 'Lv 2: Fires 15 DMG double bolts every 2.0s', 'Lv 3: Fires 24 DMG piercing bolts every 1.6s'],
  },
  {
    key: 'tower_south',
    name: 'South Ballista Tower',
    category: 'defense',
    x: 21.5,
    z: 15.8,
    maxLv: 3,
    costs: [{ gold: 28, timber: 10 }, { gold: 60, timber: 20 }, { gold: 105, timber: 32 }],
    desc: 'Heavy siege tower overlooking the southern orchard fence.',
    effectByLv: ['Lv 1: Fires heavy 10 DMG bolts at bosses/slimes', 'Lv 2: Splash ballista bolts (18 DMG)', 'Lv 3: Masterwork siege bolts (28 DMG + stun)'],
  },
  {
    key: 'spikes_gate',
    name: 'Iron Spike Barricades',
    category: 'defense',
    x: 24.4,
    z: 13.0,
    maxLv: 3,
    costs: [{ gold: 18, timber: 6 }, { gold: 40, timber: 14 }, { gold: 72, timber: 24 }],
    desc: 'Spiked trench stakes damaging & slowing charging slimes and raiders.',
    effectByLv: ['Lv 1: Slows attackers 20% & deals 4 bleed', 'Lv 2: Slows 30% & deals 8 bleed', 'Lv 3: Slows 40% & deals 14 bleed'],
  },
  {
    key: 'brazier_ward',
    name: 'Dawn Ward Brazier',
    category: 'defense',
    x: 18.8,
    z: 11.4,
    maxLv: 3,
    costs: [{ gold: 20, timber: 7 }, { gold: 46, timber: 15 }, { gold: 84, timber: 26 }],
    desc: 'Consecrated brazier dampening Veyl-Mire Chaos Slimes and healing defenders.',
    effectByLv: ['Lv 1: -12% Chaos/Slime enemy ATK in Bastion', 'Lv 2: -20% enemy ATK & +2 HP/s defender aura', 'Lv 3: -28% enemy ATK & +4 HP/s aura'],
  },
  {
    key: 'econ_yard',
    name: 'Steward Economy Yard',
    category: 'economy',
    x: 14.5,
    z: 19.6,
    maxLv: 3,
    costs: [{ gold: 24, timber: 8 }, { gold: 52, timber: 16 }, { gold: 96, timber: 28 }],
    desc: 'Tax house, lumber yard & ore smelter generating daily Gold, Rations, Timber & Ore.',
    effectByLv: ['Lv 1: +5g, +3 Rations, +2 Timber, +1 Ore daily', 'Lv 2: +9g, +5 Rations, +4 Timber, +1 Ore daily', 'Lv 3: +15g, +8 Rations, +6 Timber, +2 Ore & Seal/4d'],
  },
];

export const hh = (x: number, y: number) => (((x * 73856093) ^ (y * 19349663)) >>> 0) % 100;

const nearSettlement = (x: number, y: number, d: number) =>
  CITIES.some((c) => x >= c.x - d && x < c.x + c.w + d && y >= c.y - d && y < c.y + c.h + d) ||
  KINGDOM_SITES.some((s) => x >= s.x - d && x < s.x + s.w + d && y >= s.y - d && y < s.y + s.h + d);

// Organic non-rectangular continent shape mask (true = inside kingdom landmass)
export function isKingdomLand(x: number, y: number): boolean {
  const nx = (x - WW * 0.5) / (WW * 0.46);
  const ny = (y - WH * 0.5) / (WH * 0.45);
  const angle = Math.atan2(ny, nx);
  // Multi-lobe organic peninsula + western headland + eastern harbor bay
  const wobble =
    0.11 * Math.sin(angle * 3 + 0.5) +
    0.07 * Math.cos(angle * 5 - 1.1) +
    0.05 * Math.sin(angle * 7 + 2.0);
  const eastBay = Math.max(0, 0.14 * Math.exp(-Math.pow((y - WH * 0.5) / 18, 2)) * (nx > 0 ? 1 : 0));
  const southCove = Math.max(0, 0.12 * Math.exp(-Math.pow((x - 150) / 22, 2)) * (ny > 0.35 ? 1 : 0));
  const dist = Math.hypot(nx * 0.96, ny * 1.04) + eastBay + southCove;
  return dist <= 0.92 + wobble;
}

export function buildWorldMap(): string[][] {
  const WM: string[][] = [];
  for (let y = 0; y < WH; y++) {
    WM[y] = [];
    for (let x = 0; x < WW; x++) {
      const land = isKingdomLand(x, y);
      const nearSea =
        !land ||
        !isKingdomLand(x + 2, y) ||
        !isKingdomLand(x - 2, y) ||
        !isKingdomLand(x, y + 2) ||
        !isKingdomLand(x, y - 2);

      let c = '.';
      if (!land) {
        c = '~';
      } else if (nearSea && !nearSettlement(x, y, 2)) {
        c = 's';
      } else if (
        [
          [52, 42, 10],
          [26, 56, 7],
          [74, 22, 8],
          [98, 38, 7],
          [156, 22, 9],
          [202, 42, 8],
          [26, 104, 9],
          [58, 128, 8],
          [92, 130, 7],
          [172, 120, 8],
          [138, 134, 8],
        ].some(([mx, my, r]) => (x - mx) ** 2 + (y - my) ** 2 <= r * r)
      ) {
        c = 'm';
      } else if ((x - 138) ** 2 + (y - 102) ** 2 <= 90 || (x - 150) ** 2 + (y - 90) ** 2 <= 38) {
        c = 'w';
      } else if ((y >= 120 && x >= 52 && x <= 174 && hh(x * 2, y) < 62) || (x - 156) ** 2 + (y - 126) ** 2 <= 52) {
        c = 'd';
      } else if ((y <= 38 && hh(x, y * 3) < 28) || (x <= 48 && hh(x * 3, y) < 22)) {
        c = 'h';
      } else if (
        ((x - 62) ** 2 + (y - 100) ** 2 <= 125 && hh(x, y) < 55) ||
        ((x - 132) ** 2 + (y - 56) ** 2 <= 110 && hh(x, y) < 48) ||
        ((x - 94) ** 2 + (y - 54) ** 2 <= 72 && hh(x, y) < 45) ||
        hh(x, y) < 14
      ) {
        c = 't';
      }
      if (nearSettlement(x, y, 3) && c !== '~' && c !== 's') c = '.';
      WM[y][x] = c;
    }
  }

  const road = (x: number, y: number) => {
    if (WM[y] && WM[y][x] !== undefined && WM[y][x] !== '~' && WM[y][x] !== 'C') WM[y][x] = 'r';
  };
  const connectRoad = (x1: number, y1: number, x2: number, y2: number) => {
    let cx = x1;
    let cy = y1;
    const sx = cx <= x2 ? 1 : -1;
    while (cx !== x2) {
      road(cx, cy);
      cx += sx;
    }
    const sy = cy <= y2 ? 1 : -1;
    while (cy !== y2) {
      road(cx, cy);
      cy += sy;
    }
    road(x2, y2);
  };

  for (let x = 22; x <= 205; x++) road(x, RY);
  for (let y = 14; y <= 144; y++) road(103, y);

  CITIES.forEach((c) => {
    const a = Math.min(c.ey, RY);
    const b = Math.max(c.ey, RY);
    for (let y = a; y <= b; y++) road(c.ex, y);
  });
  connectRoad(46, 40, 68, 45);
  connectRoad(68, 45, 103, 45);
  connectRoad(44, 112, 56, 103);
  connectRoad(56, 103, 86, 99);
  connectRoad(86, 99, 103, 99);
  connectRoad(118, 34, 144, 33);
  connectRoad(144, 33, 174, 51);
  connectRoad(174, 51, 190, 35);
  connectRoad(147, 80, 159, 63);
  connectRoad(159, 63, 174, 51);
  connectRoad(147, 80, 196, 78);
  connectRoad(159, 100, 196, 78);
  connectRoad(159, 100, 192, 120);
  connectRoad(114, 118, 148, 125);
  connectRoad(148, 125, 192, 120);

  CITIES.forEach((c) => {
    for (let y = c.y; y < c.y + c.h; y++) {
      for (let x = c.x; x < c.x + c.w; x++) {
        if (WM[y] && WM[y][x] !== undefined) WM[y][x] = 'C';
      }
    }
  });
  KINGDOM_SITES.forEach((s) => {
    for (let y = s.y; y < s.y + s.h; y++) {
      for (let x = s.x; x < s.x + s.w; x++) {
        if (WM[y] && WM[y][x] !== undefined && WM[y][x] !== '~') WM[y][x] = 'f';
      }
    }
  });

  for (let y = 20; y <= 136; y++) {
    const rx1 = Math.round(66 + 8 * Math.sin(y / 11));
    [rx1, rx1 + 1].forEach((x) => {
      if (WM[y][x] === 'r') WM[y][x] = 'b';
      else if (WM[y][x] !== 'C' && WM[y][x] !== '~' && !nearSettlement(x, y, 2)) WM[y][x] = '~';
    });
    if (y >= 26 && y <= 130) {
      const rx2 = Math.round(151 + 6 * Math.cos(y / 10));
      [rx2, rx2 + 1].forEach((x) => {
        if (WM[y][x] === 'r') WM[y][x] = 'b';
        else if (WM[y][x] !== 'C' && WM[y][x] !== '~' && !nearSettlement(x, y, 2)) WM[y][x] = '~';
      });
    }
  }

  for (let y = 56; y <= 70; y++) {
    for (let x = 86; x <= 98; x++) {
      if ((x - 92) ** 2 + (y - 63) ** 2 <= 18 && WM[y][x] !== 'C' && WM[y][x] !== 'r') WM[y][x] = '~';
    }
  }
  for (let y = 90; y <= 104; y++) {
    for (let x = 168; x <= 182; x++) {
      if ((x - 176) ** 2 + (y - 98) ** 2 <= 15 && WM[y][x] !== 'C' && WM[y][x] !== 'r') WM[y][x] = '~';
    }
  }
  // Maren Beacon Isle offshore
  for (let y = 26; y <= 44; y++) {
    for (let x = 216; x <= 232; x++) {
      if ((x - 224) ** 2 + (y - 35) ** 2 <= 28) WM[y][x] = 's';
    }
  }
  for (let y = 0; y < WH; y++) {
    for (let x = 0; x < WW; x++) {
      if (WM[y][x] === '.' && nearSettlement(x, y, 8) && !nearSettlement(x, y, 3) && hh(x * 3, y * 5) < 58) {
        WM[y][x] = 'f';
      }
    }
  }
  // Organic Kingdom Perimeter Ridge / Border Wall along inland frontiers (no rectangular wall box!)
  for (let y = 4; y < WH - 4; y++) {
    for (let x = 4; x < WW - 4; x++) {
      if (WM[y][x] === '~' || WM[y][x] === 'C') continue;
      const nearCoast = !isKingdomLand(x + 4, y) || !isKingdomLand(x - 4, y) || !isKingdomLand(x, y + 4) || !isKingdomLand(x, y - 4);
      const justInside = !isKingdomLand(x + 7, y) || !isKingdomLand(x - 7, y) || !isKingdomLand(x, y + 7) || !isKingdomLand(x, y - 7);
      // Place fortified stone frontier along North, West, and South inland borders (leaving East harbor coast open)
      if (!nearCoast && justInside && x < 200) {
        if (WM[y][x] === 'r') WM[y][x] = 'G';
        else WM[y][x] = (x + y) % 13 === 0 ? 'U' : 'W';
      }
    }
  }
  return WM;
}

export type BaseBuildingKey = 'keep' | 'forge' | 'barracks' | 'tavern';

export interface BaseBuildingDef {
  key: BaseBuildingKey;
  name: string;
  npcName: string;
  npcRole: string;
  maxLv: number;
  costs: { gold: number; timber: number }[];
  levels: [string, string, string];
}

export const BASE_BUILDINGS: Record<BaseBuildingKey, BaseBuildingDef> = {
  keep: {
    key: 'keep',
    name: 'Bastion Keep',
    npcName: 'Elder Aldric',
    npcRole: 'Steward & Defenses',
    maxLv: 3,
    costs: [
      { gold: 36, timber: 10 },
      { gold: 85, timber: 24 },
    ],
    levels: [
      'Lv 1: Timber watchtower. Unlocks Keep tributes & Defense Plot building.',
      'Lv 2: Stone keep. Allows Forge/Barracks/Sanctuary Lv 2 & richer tribute (+26g, +12 Rations, +6 Timber).',
      'Lv 3: Fortified citadel. Allows Lv 3 buildings, Defense Plots Lv 3 & royal tribute (+45g, +20 Rations, +12 Timber).',
    ],
  },
  forge: {
    key: 'forge',
    name: 'Blacksmith Forge',
    npcName: 'Master Smith Torin',
    npcRole: 'Arms, Temper & Awakening',
    maxLv: 3,
    costs: [
      { gold: 40, timber: 9 },
      { gold: 92, timber: 20 },
    ],
    levels: [
      'Lv 1: Field anvil. Stocks T0 arms, Quick-Sell & Salvage, +3 Slot Upgrades.',
      'Lv 2: Brick furnace. Unlocks Rare/Epic stock, +6 Slot Upgrades & Relic Awakening.',
      'Lv 3: Masterwork hearth. Unlocks Legendary stock, +10 Slot Upgrades & 20% forge discount.',
    ],
  },
  barracks: {
    key: 'barracks',
    name: 'War Barracks',
    npcName: 'Captain Mara',
    npcRole: 'Troop Calls, Drills & Sparring',
    maxLv: 3,
    costs: [
      { gold: 38, timber: 12 },
      { gold: 86, timber: 26 },
    ],
    levels: [
      'Lv 1: Muster grounds. Call Troops with Seals, Front/Back rows & 15s Sparring Dummy.',
      'Lv 2: Stone drill yard. Grants all recruited troops +18% HP & +18% ATK in battle.',
      'Lv 3: War academy. Grants all recruited troops +22% HP & +20% ATK in battle.',
    ],
  },
  tavern: {
    key: 'tavern',
    name: 'Sanctuary & Tavern',
    npcName: 'Sister Lyra & Companions',
    npcRole: 'Triage Clinic, Blessings & Tonics',
    maxLv: 3,
    costs: [
      { gold: 34, timber: 10 },
      { gold: 76, timber: 22 },
    ],
    levels: [
      'Lv 1: Field clinic. Paid Sanctuary Triage (once per victory) & companion Chronicle tales.',
      'Lv 2: Blessed shrine. +6 potion heal bonus & +15% Hero ATK blessing for next battle.',
      'Lv 3: Grand hearth. +14 potion heal bonus & +22% Hero HP/ATK blessing for next battle.',
    ],
  },
};

export interface FoeCodexMeta {
  region: string;
  lore: string;
  ability: string;
}

export const FOE_CODEX: Record<string, FoeCodexMeta> = {
  warlord_raider: {
    region: 'Brindle Hollow · Kingdom Roads',
    lore: 'Outlaw bands stirred into greedy infighting by Kael-Zorath, Lord of Discord.',
    ability: 'Fractured Warlords · Axe Rush',
  },
  warlord_archer: {
    region: 'Reedwater · Watchtower Ruins',
    lore: 'Outlaw crossbowmen firing heavy bolts from behind hedgerows and ruined walls.',
    ability: 'Fractured Warlords · Ranged Crossbow',
  },
  warlord_capt: {
    region: 'Brindle Hollow · Watchtower Ruins',
    lore: 'Warchief Dren, spurred by whispered promises of gold from Kael-Zorath’s envoys.',
    ability: 'Discord Boss · Greatsword Frenzy',
  },
  regency_shield: {
    region: 'Aqualis · Kingdom Roads',
    lore: 'Crownhold’s heavy Regency phalanx unwittingly used by Discord agents to choke off the frontier.',
    ability: 'Iron Regency · Shieldwall (-25% Frontline Dmg)',
  },
  regency_xbow: {
    region: 'Aqualis · Kingdom Roads',
    lore: 'Disciplined Iron Regency arbalests trained to snipe officers behind shield lines.',
    ability: 'Iron Regency · Heavy Arbalest (102 rng)',
  },
  vex: {
    region: 'Aqualis Harbor Gate (Regency Boss)',
    lore: 'Commander Vex signed your exile decree under forged Regency seal—unaware he serves Chaos.',
    ability: 'Regency Commander · Halberd & Shieldwall',
  },
  crusade_zealot: {
    region: 'Aqualis · Greywatch · Redcliff',
    lore: 'Fanatics of Aurelia-Nox, the False Light, marching headlong into steel without flinching.',
    ability: 'Crimson Crusade · Blood Frenzy',
  },
  crusade_priest: {
    region: 'Aqualis · Greywatch',
    lore: 'Zealot prelates channeling Aurelia-Nox’s false radiance to bind Hellhounds & Void Slimes.',
    ability: 'Crimson Crusade · Empowers Bound Beasts (+30% ATK)',
  },
  bound_hound: {
    region: 'Greywatch · Redcliff Estate',
    lore: 'Lesser demon hounds collared in gilded crimson brass by Crusade priests.',
    ability: 'Bound Demon · Fast Pack Striker',
  },
  slime: {
    region: 'Prologue · Aqualis Marshes',
    lore: 'Droplets of Veyl-Mire, God of Dissolution. Simple alone, relentless in tides.',
    ability: 'Veyl-Mire Ooze · Swarm',
  },
  bat: {
    region: 'Brindle Hollow · Karrowgate',
    lore: 'Cinder-winged flyer drawn to smoke over burning settlements.',
    ability: 'Demon Horde · Fast Flanker',
  },
  goblin: {
    region: 'Brindle Hollow · Reedwater',
    lore: 'Scavenging lesser demonoid armed with rusted siege iron.',
    ability: 'Demon Horde · Heavy Melee',
  },
  moss: {
    region: 'Brindle Hollow · Reedwater',
    lore: 'Forest ooze saturated with marsh vitality that mends neighboring slimes.',
    ability: 'Veyl-Mire Ooze · Regenerating Spores',
  },
  mud: {
    region: 'Reedwater Riverbank',
    lore: 'Dense river-clay slime built to soak frontline spear charges.',
    ability: 'Veyl-Mire Ooze · Armored Tank',
  },
  toxic: {
    region: 'Reedwater · Gloomfen Camp',
    lore: 'Caustic marsh ooze dissolving wood and iron alike.',
    ability: 'Veyl-Mire Ooze · Toxic Poison',
  },
  split_slime: {
    region: 'Watchtower Ruins · Aqualis Roads',
    lore: 'Unstable Veyl-Mire core that ruptures into two Sea Slimes when battered below half HP.',
    ability: 'Veyl-Mire Ooze · Splits into 2 Slimes at 50% HP',
  },
  sknight: {
    region: 'Reedwater · Karrowgate · Greywatch',
    lore: 'A towering slime encased in swallowed royal plate—even fallen knights become Veyl-Mire shells.',
    ability: 'Veyl-Mire Ooze · Armored Shieldwall',
  },
  ember: {
    region: 'Karrowgate · Aqualis',
    lore: 'Scorching magma-core slime born in torched keeps.',
    ability: 'Veyl-Mire Ooze · Burn Strikes',
  },
  bone: {
    region: 'Aqualis · Greywatch',
    lore: 'Reinforced by ancient battlefield bones suspended inside its gel.',
    ability: 'Veyl-Mire Ooze · Jagged Bone Melee',
  },
  archer: {
    region: 'Aqualis · Greywatch · Tower',
    lore: 'Disciplined ranged slime firing caustic bolts behind vanguard guards.',
    ability: 'Veyl-Mire Ooze · Ranged Caustic Volley',
  },
  void_slime: {
    region: 'Ch. 1 Frontier · Abyssal Tower · Daily Boss',
    lore: 'Violet slime warped by the Trinity’s full power. Field Clerics & Royal Paladins pierce its Chaos veil.',
    ability: 'Chaos Strain · Void Aura (Countered by Cleric/Paladin)',
  },
  king: {
    region: 'Karrowgate Keep (Prologue Finale Boss)',
    lore: 'Captain Gloomgel, a loyal officer swallowed whole by Veyl-Mire to bar Karrowgate North.',
    ability: 'Vessel of Veyl-Mire · Splits Summoned Ooze & Heavy Charge',
  },
  gel: {
    region: 'Greywatch Keep (Chapter 1 Finale Boss)',
    lore: 'General Gelthrax, #1 of the Demon Ten Generals—serving the Unmaking Trinity atop Greywatch.',
    ability: 'Demon General #1 · Obsidian Cleave & Chaos Guard',
  },
  mire_amalgam: {
    region: 'Aqualis Countryside (Prologue Daily Boss)',
    lore: 'Colossal crown of river slimes coalescing once per day east of Reedwater.',
    ability: 'Daily Province Boss · Mass Slime Split & Smash',
  },
  malcor: {
    region: 'Greywatch Pass (Ch. 1 Daily Boss)',
    lore: 'Envoy Malcor, masked herald linking Aurelia-Nox’s Crusade with Kael-Zorath’s Regency agents.',
    ability: 'Daily Province Boss · Chaos Volley & Void Summon',
  },
  tide_warden: {
    region: 'Aqualis · Sunken Tidepool Depths & Crypt',
    lore: 'Abyssal Warden Krell, drowned harbor marshal fused with Veyl-Mire brine beneath the seawalls.',
    ability: 'Harbor Boss · Tidewall Shield & Trident Sweep',
  },
  skel_warrior: {
    region: 'Chapter 2 · Greywatch Highlands',
    lore: 'Risen frontier knights whose iron-clad ribs knit back together unless purified by Light or Fire.',
    ability: 'Skeleton Legion · Bone Pile Reassembly (revives in 6s unless purged)',
  },
  skel_archer: {
    region: 'Chapter 2 · Greywatch Ramparts',
    lore: 'Hollow-socketed bowmen firing bone-fletched shafts from basalt battlements.',
    ability: 'Skeleton Legion · Piercing Bone Volley + Reassembly',
  },
  skel_phalanx: {
    region: 'Chapter 2 · Greywatch Keep Gate',
    lore: 'Tower-shielded undead veterans guarding necromantic totems against frontal charges.',
    ability: 'Skeleton Legion · Heavy Phalanx Guard (Broken by Earth / Light)',
  },
  skel_mage: {
    region: 'Chapter 2 · Greywatch Crypts',
    lore: 'Rotting necromancers binding soulglass wisps to raise shattered Bone Piles mid-fight.',
    ability: 'Skeleton Legion · Soul Bolt & Summons Skeletons',
  },
  skel_reaper: {
    region: 'Chapter 2 · Greywatch Ossuary',
    lore: 'Dual-scythe undead executioners that carve swiftly through isolated backlines.',
    ability: 'Skeleton Legion · Twin Scythe Frenzy',
  },
  archlich_morvath: {
    region: 'Chapter 2 Finale · Greywatch Citadel',
    lore: 'Sovereign necromancer bound to the First Demon General; commands Greywatch’s Skeleton Legion.',
    ability: 'Ch.2 Boss · Telegraphed Soul Nova & Summons Bone Phalanxes',
  },
};

export function gearCodexKey(it: GearItem): string {
  if (it.s === 'c') return `c:${it.id ?? 0}`;
  if (it.namedId) return `named:${it.namedId}`;
  const tier = getGearTier(it);
  const t = it.t || 0;
  if (!isClassBranchedGear(t, tier)) {
    return `t${tier}:${it.s}:all:${t}`;
  }
  return `t${tier}:${it.s}:${it.k || 'sword'}:${t}`;
}

export const ALL_CODEX_GEAR: GearItem[] = (() => {
  const list: GearItem[] = [];
  const slots: Exclude<EquipSlot, 'c'>[] = ['w', 'h', 'a'];
  for (const s of slots) {
    list.push({ s, t: 0, tier: 0 });
    for (const k of KEYS) {
      list.push({ s, k, t: 1, tier: 0 });
      list.push({ s, k, t: 2, tier: 0 });
    }
  }
  for (const s of slots) {
    list.push({ s, t: 2, tier: 1 });
    for (const k of KEYS) {
      list.push({ s, k, t: 3, tier: 1 });
      list.push({ s, k, t: 4, tier: 1 });
    }
  }
  for (const def of Object.values(NAMED_GEAR)) {
    list.push({ s: def.s, t: def.rarity, tier: def.tier, namedId: def.id, k: def.k });
  }
  for (let id = 0; id < CC.length; id++) {
    list.push({ s: 'c', id, tier: CC[id].tier });
  }
  return list;
})();
