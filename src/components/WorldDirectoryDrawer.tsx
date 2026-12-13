import { useState } from 'react';
import {
  DUNGEONS,
  KINGDOM_SITES,
  PROVINCE_BORDERS,
  RN,
} from '../game/data';
import { gameEngine, GameSnapshot } from '../game/engine';
import { LEVEL_MAPS, MapId } from '../game/levels';
import { LevelShieldBadge } from './LevelShieldBadge';
import { DecisionPixelIcon } from './PixelIcon';

interface WorldDirectoryDrawerProps {
  snap: GameSnapshot;
}

type DirectoryTab = 'regions' | 'campaign' | 'dungeons' | 'settlements';

const CAMPAIGN_ORDER: {
  id: MapId;
  unlockCheck: (s: GameSnapshot) => boolean;
  clearCheck: (s: GameSnapshot) => boolean;
  lockNote: string;
}[] = [
  {
    id: 'vg',
    unlockCheck: () => true,
    clearCheck: (s) => Boolean(s.flags.vg),
    lockNote: 'Starter Frontier',
  },
  {
    id: 'hv',
    unlockCheck: (s) => Boolean(s.flags.vg),
    clearCheck: (s) => Boolean(s.flags.hv),
    lockNote: 'Liberate Brindle Hollow first',
  },
  {
    id: 'tw_out',
    unlockCheck: (s) => Boolean(s.flags.hv) && s.player.rk >= 2,
    clearCheck: (s) => Boolean(s.flags.twOutDone),
    lockNote: 'Clear Reedwater & reach Rank 2',
  },
  {
    id: 'tw_keep',
    unlockCheck: (s) => Boolean(s.flags.twOutDone) && s.player.rk >= 2,
    clearCheck: (s) => Boolean(s.flags.pro),
    lockNote: 'Breach Karrowgate Outskirts first',
  },
  {
    id: 'aq',
    unlockCheck: (s) => Boolean(s.flags.pro) && s.player.rk >= 3,
    clearCheck: (s) => Boolean(s.flags.aq),
    lockNote: 'Clear Prologue & reach Rank 3',
  },
  {
    id: 'gw',
    unlockCheck: (s) => Boolean(s.flags.aq) && s.player.rk >= 4,
    clearCheck: (s) => Boolean(s.flags.gw),
    lockNote: 'Liberate Aqualis & reach Rank 4 (80 RP)',
  },
];

export function WorldDirectoryDrawer({ snap }: WorldDirectoryDrawerProps) {
  const [tab, setTab] = useState<DirectoryTab>('campaign');

  if (!snap.directoryOpen) return null;

  const canTravel =
    snap.mode !== 'battle' &&
    snap.mode !== 'battle_load' &&
    snap.mode !== 'intro' &&
    snap.mode !== 'menu';

  const enterStoryMap = (mapId: MapId) => {
    if (!canTravel) return;
    gameEngine.setDirectoryOpen(false);
    gameEngine.enterMap(mapId);
  };

  return (
    <div
      className="fixed inset-0 z-50 bg-[#0b080a]/75 flex items-center justify-center p-3 sm:p-4"
      onClick={() => gameEngine.setDirectoryOpen(false)}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="max-w-3xl w-full max-h-[88vh] overflow-y-auto bg-[#161114]/98 pixel-frame border-2 border-[var(--accent-gold)] p-4 space-y-4 shadow-2xl"
      >
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[var(--line)] pb-2.5">
          <div className="flex items-center gap-2.5">
            <DecisionPixelIcon icon="banner" size={26} />
            <div>
              <h2 className="font-pixel text-xs sm:text-sm text-[var(--accent-gold)]">
                Realm Content Directory
              </h2>
              <p className="text-[11px] text-[var(--ink-muted)]">
                Jump straight to Regions, Story Maps, Dungeons, Daily Bosses, or the Abyssal Tower.
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={() => gameEngine.setDirectoryOpen(false)}
            className="px-3 py-1 text-xs font-semibold bg-[var(--surface-raised)] text-[var(--ink)] border border-[var(--line)] hover:border-[var(--accent-gold)] cursor-pointer"
          >
            Close (Esc)
          </button>
        </div>

        {/* Navigation Tabs */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-1.5">
          {(
            [
              ['campaign', 'Story Campaign'],
              ['dungeons', 'Dungeons & Tower'],
              ['regions', 'Kingdom Regions'],
              ['settlements', 'Bastion & Sites'],
            ] as [DirectoryTab, string][]
          ).map(([key, label]) => (
            <button
              key={key}
              type="button"
              onClick={() => setTab(key)}
              className={`px-2.5 py-1.5 text-[11px] font-semibold border cursor-pointer ${
                tab === key
                  ? 'bg-[var(--accent-gold)] text-[#16110e] border-[var(--line)]'
                  : 'bg-[var(--surface-raised)] text-[var(--ink-muted)] border-[var(--line)] hover:text-[var(--ink)]'
              }`}
            >
              {label}
            </button>
          ))}
        </div>

        {!canTravel && (
          <div className="p-2 text-xs bg-amber-950/70 border border-amber-500/70 text-amber-200">
            Finish your current 3D battle before traveling to another region or dungeon.
          </div>
        )}

        {/* TAB 1: STORY CAMPAIGN */}
        {tab === 'campaign' && (
          <div className="space-y-2">
            <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] bg-[#120e12] border border-[var(--line)] px-3 py-2 font-mono-num">
              <span>
                Current Rank: <strong className="text-[var(--accent-gold)]">Rank {snap.player.rk} ({snap.rankName})</strong>
              </span>
              <span className="text-[var(--ink-muted)]">
                Rank 3 = Aqualis · Rank 4 = {RN[3]} RP (Ch.2 Skeleton Citadel)
              </span>
            </div>

            {CAMPAIGN_ORDER.map((entry) => {
              const def = LEVEL_MAPS[entry.id];
              const unlocked = entry.unlockCheck(snap);
              const cleared = entry.clearCheck(snap);
              const isHere = snap.mode === 'map' && snap.areaId === entry.id;
              return (
                <div
                  key={entry.id}
                  className={`p-3 border flex flex-wrap items-center justify-between gap-3 ${
                    isHere
                      ? 'bg-[#201914] border-[var(--accent-gold)]'
                      : unlocked
                      ? 'bg-[#120e12] border-[var(--line)]'
                      : 'bg-[#100d0f] border-[var(--line)]/50 opacity-70'
                  }`}
                >
                  <div className="min-w-0 flex-1 space-y-0.5">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="text-[10px] font-mono-num uppercase px-1.5 py-0.5 bg-[var(--surface-raised)] border border-[var(--line)] text-[var(--ink-muted)]">
                        {def.chapterLabel}
                      </span>
                      <span className="text-xs font-bold text-[var(--accent-gold)]">{def.name}</span>
                      {cleared && (
                        <span className="text-[10px] font-semibold text-emerald-400">✓ Liberated</span>
                      )}
                    </div>
                    <p className="text-[11px] text-[var(--ink-muted)]">{def.subtitle}</p>
                    <div className="text-[10px] font-mono-num text-[var(--ink)]">
                      Lv {def.lvRange} · Rec PWR {def.recPwr} · Biome: {def.biome}
                      {!unlocked && <span className="text-amber-400 ml-2">Locked · {entry.lockNote}</span>}
                    </div>
                  </div>
                  <button
                    type="button"
                    disabled={!unlocked || !canTravel}
                    onClick={() => enterStoryMap(entry.id)}
                    className="px-3.5 py-1.5 text-xs font-semibold bg-[var(--accent)] text-[#16110e] border border-[var(--line)] hover:brightness-110 disabled:opacity-40 cursor-pointer shrink-0"
                  >
                    {isHere ? 'Current Map' : unlocked ? 'Enter Region' : 'Locked'}
                  </button>
                </div>
              );
            })}
          </div>
        )}

        {/* TAB 2: DUNGEONS, TOWER & DAILY BOSSES */}
        {tab === 'dungeons' && (
          <div className="space-y-3">
            {/* Abyssal Tower */}
            <div className="p-3 bg-[#17121d] border border-purple-400/70 flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-start gap-2.5 min-w-0 flex-1">
                <DecisionPixelIcon icon="tower" size={32} />
                <div>
                  <div className="text-xs font-bold text-purple-300">
                    Abyssal Tower &amp; Well (100 Floors)
                  </div>
                  <div className="text-[11px] text-[var(--ink-muted)] mt-0.5">
                    Cleared {snap.towerClearedMax}/100 Floors · Endless Slime &amp; Trinity trial for Ore, Seals &amp; Catalysts.
                  </div>
                  {!snap.towerUnlocked && (
                    <div className="text-[10px] text-amber-400 mt-0.5">
                      Unlocks after clearing Karrowgate Keep (Prologue Finale).
                    </div>
                  )}
                </div>
              </div>
              <button
                type="button"
                disabled={!snap.towerUnlocked || !canTravel}
                onClick={() => {
                  gameEngine.setDirectoryOpen(false);
                  gameEngine.openTowerModal();
                }}
                className="px-3.5 py-1.5 text-xs font-semibold bg-purple-600 text-white border border-purple-300 hover:brightness-110 disabled:opacity-40 cursor-pointer shrink-0"
              >
                {snap.towerUnlocked ? 'Open Tower' : 'Locked'}
              </button>
            </div>

            {/* Landmarks Dungeons */}
            <div className="space-y-2">
              <div className="font-pixel text-[10px] text-sky-300">Instanced Dungeons (3 Waves)</div>
              {DUNGEONS.map((dng) => {
                const unlocked = gameEngine.isDungeonUnlocked(dng.id);
                const clears = snap.dungeonClears[dng.id] || 0;
                return (
                  <div
                    key={dng.id}
                    className="p-3 bg-[#120e12] border border-[var(--line)] flex flex-wrap items-center justify-between gap-3"
                  >
                    <div className="min-w-0 flex-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="text-xs font-bold text-sky-300">{dng.name}</span>
                        <span className="text-[10px] font-mono-num text-[var(--ink-muted)]">
                          {dng.chapter} · T{dng.tier} · Cleared {clears}×
                        </span>
                      </div>
                      <p className="text-[11px] text-[var(--ink-muted)] mt-0.5">{dng.lore}</p>
                      <div className="text-[10px] font-mono-num text-[var(--ink)] mt-0.5">
                        Normal Rec {dng.recPwrNormal} · Hard Rec {dng.recPwrHard}
                        {!unlocked && <span className="text-amber-400 ml-2">({dng.unlockRequirement})</span>}
                      </div>
                    </div>
                    <button
                      type="button"
                      disabled={!unlocked || !canTravel}
                      onClick={() => {
                        gameEngine.setDirectoryOpen(false);
                        gameEngine.openDungeonModal(dng.id);
                      }}
                      className="px-3.5 py-1.5 text-xs font-semibold bg-sky-700 text-white border border-sky-300 hover:brightness-110 disabled:opacity-40 cursor-pointer shrink-0"
                    >
                      {unlocked ? 'Inspect & Enter' : 'Locked'}
                    </button>
                  </div>
                );
              })}
            </div>

            {/* Daily Province Bosses */}
            <div className="space-y-2 pt-1 border-t border-[var(--line)]">
              <div className="font-pixel text-[10px] text-rose-300">Daily Province Bosses</div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                {snap.dailyBosses.map((db) => (
                  <div
                    key={db.id}
                    className="p-2.5 bg-[#161015] border border-rose-500/50 flex flex-col justify-between gap-2"
                  >
                    <div>
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-xs font-bold text-rose-300">{db.name}</span>
                        <LevelShieldBadge level={db.lv} tone="skull" size="sm" />
                      </div>
                      <div className="text-[10px] text-[var(--ink-muted)] mt-0.5">
                        {db.chapter} · Rec PWR {db.recPwr} · {db.defeatedToday ? 'Slain Today ✓' : 'Available Today'}
                      </div>
                      <p className="text-[11px] text-[var(--ink)] mt-1 leading-snug">{db.lore}</p>
                    </div>
                    <button
                      type="button"
                      disabled={!db.unlocked || db.defeatedToday || !canTravel}
                      onClick={() => {
                        gameEngine.setDirectoryOpen(false);
                        gameEngine.challengeDailyBoss(db.id);
                      }}
                      className="w-full py-1 text-xs font-semibold bg-rose-700 text-white border border-rose-300 hover:brightness-110 disabled:opacity-40 cursor-pointer"
                    >
                      {!db.unlocked ? `Requires Rank ${db.minRank}` : db.defeatedToday ? 'Defeated Today' : 'Challenge Boss'}
                    </button>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* TAB 3: KINGDOM REGIONS (8 BORDER PROVINCES) */}
        {tab === 'regions' && (
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
            {PROVINCE_BORDERS.map((reg) => {
              const stat = snap.world?.regionStats[reg.id];
              const isCurrent = snap.world?.currentRegion.id === reg.id;
              const unlocked = snap.player.rk >= reg.minRank;
              return (
                <div
                  key={reg.id}
                  style={{ borderColor: isCurrent ? reg.color : undefined }}
                  className="p-2.5 bg-[#120e12] border border-[var(--line)] space-y-1"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span style={{ color: reg.color }} className="text-xs font-bold">
                      {reg.label}
                    </span>
                    <span className="text-[10px] font-mono-num text-[var(--ink-muted)]">
                      {reg.chapterLabel}
                    </span>
                  </div>
                  <div className="text-[11px] text-[var(--ink)]">{reg.blightFaction}</div>
                  <div className="flex items-center justify-between text-[10px] font-mono-num pt-1">
                    <span className={unlocked ? 'text-emerald-400' : 'text-amber-400'}>
                      {unlocked ? `Rank ${reg.minRank}+ Accessible` : `Requires Rank ${reg.minRank}`}
                    </span>
                    {stat && (
                      <span className="text-[var(--accent-gold)]">
                        Liberation {stat.pct}% ({stat.liberated}/{stat.total})
                      </span>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        )}

        {/* TAB 4: BASTION & STRATEGIC SETTLEMENTS */}
        {tab === 'settlements' && (
          <div className="space-y-3">
            <div className="p-3 bg-[#181316] border border-[var(--accent-gold)] flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2.5">
                <DecisionPixelIcon icon="bastion" size={28} />
                <div>
                  <div className="text-xs font-bold text-[var(--accent-gold)]">
                    Brindle Bastion (Home Keep Lv {snap.base.keep})
                  </div>
                  <div className="text-[11px] text-[var(--ink-muted)]">
                    Upgrade Forge, Barracks, Sanctuary &amp; Defense Plots, collect daily tribute, or Spar.
                  </div>
                </div>
              </div>
              <button
                type="button"
                disabled={!snap.base.unlocked || !canTravel}
                onClick={() => {
                  gameEngine.setDirectoryOpen(false);
                  gameEngine.openBaseModal();
                }}
                className="px-3.5 py-1.5 text-xs font-semibold bg-[var(--accent-gold)] text-[#16110e] border border-[var(--line)] hover:brightness-110 disabled:opacity-40 cursor-pointer"
              >
                {snap.base.unlocked ? 'Open Bastion' : 'Clear Brindle First'}
              </button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
              {snap.allSites.map((site, idx) => {
                const rawSite = KINGDOM_SITES[idx];
                return (
                  <div
                    key={site.name}
                    className="p-2.5 bg-[#120e12] border border-[var(--line)] flex flex-col justify-between gap-2"
                  >
                    <div>
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-xs font-bold text-[var(--ink)]">{site.name}</span>
                        <span
                          className={`text-[10px] uppercase font-mono-num ${
                            site.outerBurning
                              ? 'text-red-400'
                              : site.status === 'allied'
                              ? 'text-emerald-400'
                              : 'text-amber-300'
                          }`}
                        >
                          {site.outerBurning ? 'Outer Siege' : site.status}
                        </span>
                      </div>
                      <div className="text-[10px] text-[var(--ink-muted)] mt-0.5">
                        Lv {site.lv} · Rec {site.recPwr} · {rawSite?.provinceStyle}
                      </div>
                    </div>
                    <button
                      type="button"
                      disabled={!canTravel}
                      onClick={() => {
                        gameEngine.setDirectoryOpen(false);
                        gameEngine.openSiteModal(site.idx);
                      }}
                      className="w-full py-1 text-[11px] font-semibold bg-[var(--surface-raised)] text-[var(--accent-gold)] border border-[var(--line)] hover:border-[var(--accent-gold)] disabled:opacity-40 cursor-pointer"
                    >
                      {site.outerBurning ? 'Inspect Siege' : 'Manage Settlement'}
                    </button>
                  </div>
                );
              })}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
