import { useEffect, useRef, useState } from 'react';
import { sfx } from './audio/sfx';
import { ArmyPanel } from './components/ArmyPanel';
import { BaseModal } from './components/BaseModal';
import { CodexPanel } from './components/CodexPanel';
import { GearPanel } from './components/GearPanel';
import { InventoryBagModal } from './components/InventoryBagModal';
import { LevelShieldBadge, ShieldTone } from './components/LevelShieldBadge';
import { LootDropIcon } from './components/LootDropIcon';
import { ClassSkillPixelIcon, DecisionPixelIcon } from './components/PixelIcon';
import { QuestPanel } from './components/QuestPanel';
import { TutorialModal } from './components/TutorialModal';
import { WorldDirectoryDrawer } from './components/WorldDirectoryDrawer';
import {
  ASCENSION_MAP,
  CL,
  DUNGEONS,
  ELEMENTAL_SKILL_MAP,
  ElementKey,
  ELEMENTS_META,
  getTowerFloorConfig,
  KEYS,
  TACTICAL_SKILLS,
  TC,
  TOWER_RESOURCE_PREVIEW,
  TOWER_WHISPERS,
} from './game/data';
import { gameEngine, GameSnapshot, MapSquadStance } from './game/engine';
import { DecisionIconKey } from './game/sprites';

type DrawerTab = 'quests' | 'gear' | 'army' | 'codex';

const LOG_TOKEN_RE = /(\[(?:Common|Uncommon|Rare|Epic|Legendary|T0|T1)\])/g;
const RARITY_COLOR_BY_TOKEN: Record<string, string> = {
  '[Common]': TC[0],
  '[Uncommon]': TC[1],
  '[Rare]': TC[2],
  '[Epic]': TC[3],
  '[Legendary]': TC[4],
};

const DRAWER_META: Record<DrawerTab, { title: string; hotkey: string; icon: DecisionIconKey }> = {
  quests: { title: 'Quests & Trials', hotkey: 'T', icon: 'quests' },
  gear: { title: 'Armory & Slots', hotkey: 'E', icon: 'gear' },
  army: { title: 'Army Camp & Call', hotkey: 'B', icon: 'army' },
  codex: { title: 'Realm Codex', hotkey: 'C', icon: 'codex' },
};

function renderLogLine(line: string, lineIdx: number) {
  const parts = line.split(LOG_TOKEN_RE);
  return (
    <div key={lineIdx} className="leading-snug">
      {parts.map((part, i) => {
        const rarColor = RARITY_COLOR_BY_TOKEN[part];
        if (rarColor) {
          return (
            <span key={i} className="font-semibold" style={{ color: rarColor }}>
              {part}
            </span>
          );
        }
        if (part === '[T1]') {
          return (
            <span key={i} className="font-mono-num text-[var(--accent-gold)]">
              {part}
            </span>
          );
        }
        if (part === '[T0]') {
          return (
            <span key={i} className="font-mono-num text-[var(--ink-muted)]">
              {part}
            </span>
          );
        }
        return <span key={i}>{part}</span>;
      })}
    </div>
  );
}

export default function App() {
  const mount3dRef = useRef<HTMLDivElement | null>(null);
  const minimapRef = useRef<HTMLCanvasElement | null>(null);
  const pointersRef = useRef<Map<number, { x: number; y: number }>>(new Map());
  const pinchDistRef = useRef<number>(0);
  const tapCandidateRef = useRef<{ id: number; x: number; y: number; cancelled: boolean } | null>(null);
  const lastDragRef = useRef<{ x: number; y: number } | null>(null);
  const [snap, setSnap] = useState<GameSnapshot>(() => gameEngine.getSnapshot());
  const [activeDrawer, setActiveDrawer] = useState<DrawerTab | null>(null);
  const activeDrawerRef = useRef<DrawerTab | null>(null);
  const [hudHidden, setHudHidden] = useState(false);
  const [logExpanded, setLogExpanded] = useState(false);
  const [muted, setMuted] = useState<boolean>(() => sfx.isMuted());
  const [confirmReset, setConfirmReset] = useState(false);
  const [towerFloorPick, setTowerFloorPick] = useState<number>(1);
  const [isPanning, setIsPanning] = useState(false);
  const [battleItemsOpen, setBattleItemsOpen] = useState(false);
  const [battleSkillsOpen, setBattleSkillsOpen] = useState(false);
  const [moreMenuOpen, setMoreMenuOpen] = useState(false);

  useEffect(() => {
    activeDrawerRef.current = activeDrawer;
  }, [activeDrawer]);

  useEffect(() => {
    if (snap.mode !== 'battle') {
      setBattleItemsOpen(false);
      setBattleSkillsOpen(false);
    }
  }, [snap.mode]);

  useEffect(() => {
    const unsub = gameEngine.subscribe(() => {
      const next = gameEngine.getSnapshot();
      setSnap(next);
      if (next.shopKey) setActiveDrawer('gear');
    });
    return unsub;
  }, []);

  useEffect(() => {
    if (snap.towerModalOpen) {
      setTowerFloorPick(Math.min(100, Math.max(1, snap.towerClearedMax + 1)));
    }
  }, [snap.towerModalOpen, snap.towerClearedMax]);

  useEffect(() => {
    gameEngine.attach3DContainer(mount3dRef.current);
    return () => gameEngine.attach3DContainer(null);
  }, []);

  useEffect(() => {
    if (minimapRef.current && (snap.mode === 'map' || snap.mode === 'world')) {
      gameEngine.drawMinimap(minimapRef.current);
    }
  }, [snap, hudHidden]);

  const toggleDrawer = (tab: DrawerTab) => {
    setMoreMenuOpen(false);
    setActiveDrawer((prev) => (prev === tab ? null : tab));
  };

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      if (target && (target.tagName === 'INPUT' || target.tagName === 'TEXTAREA')) return;

      const s = gameEngine.getSnapshot();
      if (e.key === 'm' || e.key === 'M') {
        setMuted(sfx.toggleMute());
        return;
      }
      if (e.key === '\\') {
        e.preventDefault();
        setHudHidden((prev) => !prev);
        return;
      }
      if (e.key === 'u' || e.key === 'U') {
        if (s.mode === 'battle') {
          e.preventDefault();
          gameEngine.battleAction('ultimate');
          return;
        }
        const mapOpenModal =
          s.inventoryOpen || s.directoryOpen || s.activeTutorialId || s.baseModalOpen || s.activeDialog || activeDrawerRef.current;
        if (s.mode === 'map' && !mapOpenModal) {
          e.preventDefault();
          gameEngine.castLiveMapUltimate();
          return;
        }
      }
      if (e.key === 'i' || e.key === 'I') {
        if (s.mode !== 'intro' && s.mode !== 'menu') {
          e.preventDefault();
          gameEngine.setInventoryOpen(!s.inventoryOpen);
        }
        return;
      }
      if (e.key === 'Tab') {
        if (s.mode !== 'intro' && s.mode !== 'menu') {
          e.preventDefault();
          gameEngine.setDirectoryOpen(!s.directoryOpen);
        }
        return;
      }
      if (e.key === '?') {
        e.preventDefault();
        if (s.activeTutorialId) gameEngine.dismissTutorial();
        else gameEngine.openTutorial('skirmish');
        return;
      }
      if ((e.key === 't' || e.key === 'T') && s.mode !== 'battle') {
        setActiveDrawer((prev) => (prev === 'quests' ? null : 'quests'));
        return;
      }
      if (e.key === 'q' || e.key === 'Q') {
        if (s.mode === 'battle') {
          e.preventDefault();
          gameEngine.battleAction('switch');
          return;
        }
        const mapOpenModal =
          s.inventoryOpen || s.directoryOpen || s.activeTutorialId || s.baseModalOpen || s.activeDialog || activeDrawerRef.current;
        if (s.mode === 'map' && !mapOpenModal) {
          e.preventDefault();
          gameEngine.heroLiveSwitch();
          return;
        }
      }
      if (e.key === 'e' || e.key === 'E') {
        if (s.mode === 'battle') {
          e.preventDefault();
          gameEngine.battleAction('tactical');
          return;
        }
        if (
          s.mode === 'map' &&
          !s.activeDialog &&
          !s.baseModalOpen &&
          !s.inventoryOpen &&
          !s.directoryOpen &&
          !s.activeTutorialId &&
          !activeDrawerRef.current
        ) {
          if (s.mapHud?.nearbyPrompt) {
            e.preventDefault();
            gameEngine.interactNearest();
            return;
          }
          if (s.liveCombat?.nearbyProp) {
            e.preventDefault();
            gameEngine.triggerNearbyMapProp();
            return;
          }
          if (s.liveCombat && s.liveCombat.enemiesAlive > 0) {
            e.preventDefault();
            gameEngine.castLiveMapTactical();
            return;
          }
        }
        setActiveDrawer((prev) => (prev === 'gear' ? null : 'gear'));
        return;
      }
      if (e.key === 'b' || e.key === 'B') {
        if (s.mode === 'battle') {
          e.preventDefault();
          gameEngine.battleAction('fire_flask');
          return;
        }
        setActiveDrawer((prev) => (prev === 'army' ? null : 'army'));
        return;
      }
      if ((e.key === 'c' || e.key === 'C') && s.mode !== 'battle') {
        setActiveDrawer((prev) => (prev === 'codex' ? null : 'codex'));
        return;
      }
      if ((e.key === 'h' || e.key === 'H') && s.mode !== 'battle' && s.base.unlocked) {
        if (s.baseModalOpen) {
          gameEngine.closeBaseModal();
        } else {
          setActiveDrawer(null);
          gameEngine.openBaseModal();
        }
        return;
      }
      if (e.key === 'Escape') {
        if (s.activeTutorialId) {
          gameEngine.dismissTutorial();
          return;
        }
        if (s.inventoryOpen) {
          gameEngine.setInventoryOpen(false);
          return;
        }
        if (s.directoryOpen) {
          gameEngine.setDirectoryOpen(false);
          return;
        }
        if (s.preBattlePreview) {
          gameEngine.cancelPreBattle();
          return;
        }
        if (s.siteModalIdx !== null) {
          gameEngine.closeSiteModal();
          return;
        }
        if (s.dungeonModalId) {
          gameEngine.closeDungeonModal();
          return;
        }
        if (s.towerModalOpen) {
          gameEngine.closeTowerModal();
          return;
        }
        if (s.activeDialog) {
          gameEngine.closeDialog();
          return;
        }
        if (s.baseModalOpen) {
          gameEngine.closeBaseModal();
          return;
        }
        if (s.shopKey) {
          gameEngine.closeShop();
          setActiveDrawer(null);
          return;
        }
        if (activeDrawerRef.current) {
          setActiveDrawer(null);
          return;
        }
      }

      if (s.mode === 'intro') {
        e.preventDefault();
        gameEngine.endIntro();
        return;
      }

      if (s.mode === 'menu') {
        const n = '123'.indexOf(e.key);
        if (n >= 0 || e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          gameEngine.pickClass(n >= 0 ? n : gameEngine.MS);
          return;
        }
      }

      if (s.mode === 'battle_load' && (e.key === ' ' || e.key === 'Enter')) {
        e.preventDefault();
        gameEngine.skipBattleLoad();
        return;
      }

      if (s.mode === 'map') {
        if (s.activeDialog && !s.activeDialog.resolved && s.activeDialog.choices?.length) return;
        const mapOpenModal =
          s.inventoryOpen || s.directoryOpen || s.activeTutorialId || s.baseModalOpen || s.activeDialog || activeDrawerRef.current;
        if (!mapOpenModal) {
          if (e.key === '1' || e.key === '2' || e.key === '3') {
            e.preventDefault();
            gameEngine.castLiveMapSkill((Number(e.key) - 1) as 0 | 1 | 2);
            return;
          }
          if (e.key === 'j' || e.key === 'J') {
            e.preventDefault();
            gameEngine.heroLiveAttack();
            return;
          }
          if (e.key === 'k' || e.key === 'K' || e.key === 'Shift') {
            e.preventDefault();
            gameEngine.heroLiveDodge();
            return;
          }
          if (e.key === 'f' || e.key === 'F') {
            e.preventDefault();
            gameEngine.castLiveMapSignature();
            return;
          }
          if (e.key === 'y' || e.key === 'Y') {
            e.preventDefault();
            gameEngine.castLiveMapWarCry();
            return;
          }
          if (e.key === ' ' || e.key === 'Enter') {
            e.preventDefault();
            if (s.mapHud?.nearbyPrompt || s.liveCombat?.nearbyProp) {
              gameEngine.interactNearest();
            } else {
              gameEngine.heroLiveAttack();
            }
            return;
          }
        }
      }

      if (s.mode === 'battle') {
        const K = e.key.toLowerCase();
        if (K === ' ') {
          e.preventDefault();
          gameEngine.battleAction('end_turn');
          return;
        }
        if (K === 'enter') {
          e.preventDefault();
          gameEngine.battleAction('pause');
          return;
        }
        if (K === 'k') {
          e.preventDefault();
          setBattleSkillsOpen((prev) => !prev);
          return;
        }
        if (K === '1' || K === '2' || K === '3') {
          e.preventDefault();
          gameEngine.battleAction(`skill_${Number(K) - 1}` as 'skill_0' | 'skill_1' | 'skill_2');
          return;
        }
        const od: Record<
          string,
          | 'auto'
          | 'attack'
          | 'mode_move'
          | 'mode_attack'
          | 'mode_command'
          | 'guard'
          | 'switch'
          | 'ultimate'
          | 'speed'
          | 'retreat'
          | 'tactical'
          | 'warcry'
          | 'pot'
          | 'horn'
          | 'tonic'
          | 'fire_flask'
          | 'haste_draught'
        > = {
          a: 'attack',
          m: 'mode_move',
          f: 'mode_attack',
          g: 'guard',
          q: 'switch',
          u: 'ultimate',
          e: 'tactical',
          y: 'warcry',
          c: 'warcry',
          b: 'fire_flask',
          p: 'pot',
          o: 'horn',
          t: 'tonic',
          r: 'haste_draught',
          z: 'auto',
          x: 'speed',
          backspace: 'retreat',
        };
        if (od[K]) {
          e.preventDefault();
          gameEngine.battleAction(od[K]);
          return;
        }
      }

      if (s.mode === 'world' && (e.key === 'Enter' || e.key === ' ')) {
        e.preventDefault();
        gameEngine.ride();
        return;
      }

      const dirMap: Record<string, [number, number]> = {
        ArrowUp: [0, -1],
        w: [0, -1],
        ArrowDown: [0, 1],
        s: [0, 1],
        ArrowLeft: [-1, 0],
        a: [-1, 0],
        ArrowRight: [1, 0],
        d: [1, 0],
      };
      const keyNorm = e.key.length === 1 ? e.key.toLowerCase() : e.key;
      const dir = dirMap[keyNorm];
      if (dir) {
        e.preventDefault();
        if (!e.repeat) gameEngine.setHeldDir(dir[0], dir[1]);
      }
    };

    const onKeyUp = (e: KeyboardEvent) => {
      const dirMap: Record<string, [number, number]> = {
        ArrowUp: [0, -1],
        w: [0, -1],
        ArrowDown: [0, 1],
        s: [0, 1],
        ArrowLeft: [-1, 0],
        a: [-1, 0],
        ArrowRight: [1, 0],
        d: [1, 0],
      };
      const keyNorm = e.key.length === 1 ? e.key.toLowerCase() : e.key;
      const dir = dirMap[keyNorm];
      if (dir) gameEngine.clearHeldDir(dir[0], dir[1]);
    };

    const onBlur = () => gameEngine.clearHeldDir();

    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('keyup', onKeyUp);
    window.addEventListener('blur', onBlur);
    return () => {
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('keyup', onKeyUp);
      window.removeEventListener('blur', onBlur);
    };
  }, []);

  const handleReset = () => {
    if (!confirmReset) {
      setConfirmReset(true);
      setTimeout(() => setConfirmReset(false), 3500);
      return;
    }
    setConfirmReset(false);
    setActiveDrawer(null);
    gameEngine.resetGame();
  };

  const rankSpan = Math.max(1, snap.nextRankXp - snap.prevRankXp);
  const rankPct = Math.min(100, Math.max(0, ((snap.player.rp - snap.prevRankXp) / rankSpan) * 100));
  const hpPct = Math.min(100, Math.max(0, (snap.player.hp / Math.max(1, snap.player.max)) * 100));
  const nextLvXp = Math.max(1, snap.nextLvXp);
  const xpPct = Math.min(100, Math.max(0, (snap.player.xp / nextLvXp) * 100));

  const visibleLogs = logExpanded ? snap.log : snap.log.slice(-1);
  const readyDailyBosses = snap.dailyBosses.filter((b) => b.unlocked && !b.defeatedToday);
  const selectedSiteModal = snap.siteModalIdx !== null ? snap.allSites[snap.siteModalIdx] : null;
  const maxTowerEnterable = Math.min(100, snap.towerClearedMax + 1);
  const towerCfg = getTowerFloorConfig(Math.min(maxTowerEnterable, Math.max(1, towerFloorPick)));

  return (
    <div className="relative w-screen h-screen overflow-hidden bg-[#0e0b0a] text-[var(--ink)] select-none">
      {/* 100% Full-Screen 3D HD-2D Viewport (Drag-to-Pan, Pinch/Wheel Zoom & A* Tap Movement) */}
      <div
        ref={mount3dRef}
        onPointerDown={(e) => {
          setMoreMenuOpen(false);
          setBattleItemsOpen(false);
          pointersRef.current.set(e.pointerId, { x: e.clientX, y: e.clientY });
          if (pointersRef.current.size === 1) {
            tapCandidateRef.current = { id: e.pointerId, x: e.clientX, y: e.clientY, cancelled: false };
            lastDragRef.current = { x: e.clientX, y: e.clientY };
          } else if (pointersRef.current.size === 2) {
            if (tapCandidateRef.current) tapCandidateRef.current.cancelled = true;
            lastDragRef.current = null;
            setIsPanning(false);
            const pts = Array.from(pointersRef.current.values());
            pinchDistRef.current = Math.hypot(pts[1].x - pts[0].x, pts[1].y - pts[0].y);
          }
        }}
        onPointerMove={(e) => {
          const cur = gameEngine.getSnapshot();
          if ((cur.mode === 'map' || cur.mode === 'world') && pointersRef.current.size <= 1) {
            gameEngine.updateViewportHover(e.clientX, e.clientY);
          }
          if (!pointersRef.current.has(e.pointerId)) return;
          pointersRef.current.set(e.pointerId, { x: e.clientX, y: e.clientY });
          if (pointersRef.current.size === 2) {
            const pts = Array.from(pointersRef.current.values());
            const d = Math.hypot(pts[1].x - pts[0].x, pts[1].y - pts[0].y);
            if (pinchDistRef.current > 6 && d > 6) {
              gameEngine.adjustCameraZoom(pinchDistRef.current / d);
            }
            pinchDistRef.current = d;
          } else if (tapCandidateRef.current && tapCandidateRef.current.id === e.pointerId) {
            const movedDist = Math.hypot(e.clientX - tapCandidateRef.current.x, e.clientY - tapCandidateRef.current.y);
            if (!tapCandidateRef.current.cancelled && movedDist > 8) {
              tapCandidateRef.current.cancelled = true;
              if (cur.mode === 'map' || cur.mode === 'world') {
                setIsPanning(true);
              }
            }
            if (
              tapCandidateRef.current.cancelled &&
              lastDragRef.current &&
              (cur.mode === 'map' || cur.mode === 'world')
            ) {
              gameEngine.panCameraBy(e.clientX - lastDragRef.current.x, e.clientY - lastDragRef.current.y);
            }
            lastDragRef.current = { x: e.clientX, y: e.clientY };
          }
        }}
        onPointerUp={(e) => {
          const isTap =
            tapCandidateRef.current?.id === e.pointerId &&
            !tapCandidateRef.current.cancelled &&
            pointersRef.current.size <= 1;
          pointersRef.current.delete(e.pointerId);
          if (pointersRef.current.size < 2) pinchDistRef.current = 0;
          if (tapCandidateRef.current?.id === e.pointerId) tapCandidateRef.current = null;
          lastDragRef.current = null;
          setIsPanning(false);
          if (isTap) gameEngine.handleViewportPointer(e.clientX, e.clientY);
        }}
        onPointerCancel={(e) => {
          pointersRef.current.delete(e.pointerId);
          if (pointersRef.current.size < 2) pinchDistRef.current = 0;
          if (tapCandidateRef.current?.id === e.pointerId) tapCandidateRef.current = null;
          lastDragRef.current = null;
          setIsPanning(false);
        }}
        onWheel={(e) => {
          if (e.deltaY !== 0) {
            gameEngine.adjustCameraZoom(e.deltaY > 0 ? 1.1 : 0.91);
          }
        }}
        style={{ touchAction: 'none' }}
        className={`absolute inset-0 w-full h-full touch-none ${isPanning ? 'cursor-grabbing' : 'cursor-pointer'}`}
        aria-label="Pixel Ruins 3D game screen"
      />

      {/* Subtle HD-2D Edge Vignette */}
      <div
        className="pointer-events-none absolute inset-0 z-[5] bg-[radial-gradient(circle_at_center,transparent_58%,rgba(8,5,10,0.62)_100%)]"
        aria-hidden="true"
      />

      {/* Overacting Combat Edge Flash Overlay */}
      {snap.edgeFlash && (
        <div
          className="pointer-events-none fixed inset-0 z-[15] transition-opacity duration-75"
          style={{
            opacity: Math.min(0.85, snap.edgeFlash.alpha),
            boxShadow: `inset 0 0 96px 28px ${snap.edgeFlash.color}`,
          }}
          aria-hidden="true"
        />
      )}

      {/* Top-Center Loot Drop Flash Banner with Item Logos */}
      {!hudHidden && snap.lootFlashes.length > 0 && (
        <div className="pointer-events-none fixed top-3 inset-x-0 z-40 flex flex-col items-center gap-1.5 px-4">
          {snap.lootFlashes.map((lf) => {
            const borderCol = TC[lf.rarity] || TC[1];
            return (
              <div
                key={lf.id}
                style={{ borderColor: borderCol }}
                className="flex items-center gap-2.5 bg-[#151014]/96 border-2 px-3.5 py-1.5 shadow-2xl"
              >
                <DecisionPixelIcon icon={lf.icon} size={28} />
                <div className="min-w-0">
                  <div className="flex items-center gap-1.5">
                    <span className="font-pixel text-[11px]" style={{ color: borderCol }}>
                      LOOT: {lf.label}
                    </span>
                    {lf.amount !== undefined && lf.amount > 1 && (
                      <span className="font-mono-num text-xs font-bold text-[var(--accent-gold)]">
                        ×{lf.amount}
                      </span>
                    )}
                  </div>
                  {lf.sub && <div className="text-[10px] text-[var(--ink-muted)]">{lf.sub}</div>}
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Dramatic Overacting SAO-Style Cut-In Banner */}
      {!hudHidden && snap.skillCallout && (() => {
        const co = snap.skillCallout;
        const styleTag =
          co.style === 'switch'
            ? 'CROSSING SWITCH!'
            : co.style === 'connect'
            ? 'SKILL CONNECT · +20%'
            : co.style === 'ultimate'
            ? 'ULTIMATE OVERDRIVE'
            : co.style === 'break'
            ? 'WEAKNESS SHATTERED'
            : co.style === 'boss'
            ? 'OVERLORD ENRAGE'
            : 'SWORD SKILL';
        const isBigOa = co.style === 'switch' || co.style === 'ultimate' || co.style === 'boss' || co.style === 'connect';
        return (
          <div className="pointer-events-none fixed top-16 sm:top-20 inset-x-0 z-30 flex flex-col items-center">
            {isBigOa && (
              <div
                className="w-full h-1 mb-1 opacity-90"
                style={{ backgroundColor: co.color }}
                aria-hidden="true"
              />
            )}
            <div
              className={`relative px-7 sm:px-12 py-2.5 text-center shadow-2xl border-y-2 border-x-4 -skew-x-12 ${
                co.style === 'boss'
                  ? 'bg-[#2a090d]/96'
                  : co.style === 'ultimate'
                  ? 'bg-[#1a1126]/96'
                  : co.style === 'switch'
                  ? 'bg-[#0b1f2b]/96'
                  : 'bg-[#120d14]/95'
              }`}
              style={{ borderColor: co.color }}
            >
              <div className="skew-x-12">
                <div className="flex items-center justify-center gap-2 mb-0.5">
                  <span className="w-2 h-2 rotate-45" style={{ backgroundColor: co.color }} />
                  <span
                    className="font-mono-num text-[10px] font-bold uppercase tracking-[0.22em]"
                    style={{ color: co.color }}
                  >
                    {styleTag}
                  </span>
                  <span className="w-2 h-2 rotate-45" style={{ backgroundColor: co.color }} />
                </div>
                <div
                  className="font-pixel text-sm sm:text-lg tracking-wider drop-shadow-[0_3px_2px_#000]"
                  style={{ color: co.color }}
                >
                  {co.title}
                </div>
                {co.sub && (
                  <div className="text-[11px] sm:text-xs font-semibold text-[var(--ink)] mt-0.5 drop-shadow-[0_1px_1px_#000]">
                    {co.sub}
                  </div>
                )}
              </div>
            </div>
            {isBigOa && (
              <div
                className="w-full h-1 mt-1 opacity-90"
                style={{ backgroundColor: co.color }}
                aria-hidden="true"
              />
            )}
          </div>
        );
      })()}

      {/* Projected 3D HUD Badges & Pins */}
      <div className="pointer-events-none absolute inset-0 overflow-hidden z-10">
        {snap.projectedMarkers.map((mk) => {
          if (mk.kind === 'pop') {
            return (
              <div
                key={mk.id}
                style={{ left: mk.px, top: mk.py, color: mk.color }}
                className="absolute -translate-x-1/2 -translate-y-1/2 font-pixel text-[10px] drop-shadow-[0_1px_1px_#000]"
              >
                {mk.label}
              </div>
            );
          }
          if (mk.kind === 'menuClass') {
            return (
              <div
                key={mk.id}
                style={{ left: mk.px, top: mk.py }}
                className={`absolute -translate-x-1/2 -translate-y-1/2 px-2 py-0.5 text-[10px] font-pixel border ${
                  mk.active
                    ? 'bg-[#2a1f16] border-[var(--accent-gold)] text-[var(--accent-gold)]'
                    : 'bg-[#14100e]/90 border-[var(--line)] text-[var(--ink)]'
                }`}
              >
                {mk.label}
              </div>
            );
          }
          if (mk.kind === 'npc') {
            return (
              <div
                key={mk.id}
                style={{ left: mk.px, top: mk.py }}
                className="absolute -translate-x-1/2 -translate-y-full flex flex-col items-center gap-0.5"
              >
                {mk.mark && (
                  <span
                    className={`font-pixel text-[11px] px-1.5 py-0.5 bg-[#120e12] border ${
                      mk.mark === '!' ? 'text-red-400 border-red-400' : 'text-amber-300 border-amber-300'
                    }`}
                  >
                    {mk.mark}
                  </span>
                )}
                <span
                  className={`px-1.5 py-0.5 text-[10px] font-semibold border whitespace-nowrap ${
                    mk.active
                      ? 'bg-[#241b12] border-[var(--accent-gold)] text-[var(--accent-gold)]'
                      : 'bg-[#120e12]/90 border-[var(--line)] text-[var(--ink)]'
                  }`}
                >
                  {mk.label}
                </span>
              </div>
            );
          }
          if (mk.kind === 'enemy') {
            const diff = (mk.lv || 1) - snap.player.lv;
            const tone: ShieldTone =
              mk.tone === 'boss' || diff >= 5 ? 'skull' : diff >= 2 ? 'high' : diff < -2 ? 'low' : 'even';
            const danger = !!(mk.recPwr && snap.companyPwr < Math.round(mk.recPwr * 0.9));
            return (
              <div
                key={mk.id}
                style={{ left: mk.px, top: mk.py }}
                className={`absolute -translate-x-1/2 -translate-y-full flex items-center gap-1.5 bg-[#140e12]/92 px-2 py-0.5 whitespace-nowrap border ${
                  danger ? 'border-red-500' : 'border-[#5a2420]'
                }`}
              >
                <LevelShieldBadge level={mk.lv || 1} tone={tone} size="sm" />
                <span className="text-[10px] font-semibold text-red-200">{mk.label}</span>
                {danger && <DecisionPixelIcon icon="warning" size={12} bare />}
              </div>
            );
          }
          if (mk.kind === 'mapPoi') {
            const poiIcon: DecisionIconKey =
              mk.sub === 'shrine'
                ? 'shrine'
                : mk.sub === 'lookout'
                ? 'quests'
                : mk.sub === 'rift'
                ? 'chaos'
                : mk.sub === 'switch'
                ? 'fire'
                : 'ration';
            return (
              <div
                key={mk.id}
                style={{ left: mk.px, top: mk.py }}
                className={`absolute -translate-x-1/2 -translate-y-full flex items-center gap-1 px-1.5 py-0.5 text-[10px] font-semibold bg-[#131118]/92 border whitespace-nowrap ${
                  mk.active
                    ? 'border-[var(--accent-gold)] text-[var(--accent-gold)]'
                    : 'border-sky-500/70 text-sky-200'
                }`}
              >
                <DecisionPixelIcon icon={poiIcon} size={13} bare />
                <span>{mk.label}</span>
              </div>
            );
          }
          if (mk.kind === 'ambush') {
            return (
              <div
                key={mk.id}
                style={{ left: mk.px, top: mk.py }}
                className="absolute -translate-x-1/2 -translate-y-full flex items-center gap-1 px-1.5 py-0.5 text-[10px] font-semibold bg-[#241016]/94 border border-rose-400 text-rose-200 whitespace-nowrap"
              >
                <DecisionPixelIcon icon="ambush" size={13} bare />
                <span>{mk.label}</span>
              </div>
            );
          }
          if (mk.kind === 'chest' || mk.kind === 'gate') {
            return (
              <div
                key={mk.id}
                style={{ left: mk.px, top: mk.py }}
                className="absolute -translate-x-1/2 -translate-y-full px-1.5 py-0.5 text-[10px] font-semibold bg-[#141016]/90 border border-[var(--accent-gold)] text-[var(--accent-gold)] whitespace-nowrap"
              >
                {mk.label}
              </div>
            );
          }
          if (mk.kind === 'city' || mk.kind === 'site') {
            return (
              <div
                key={mk.id}
                style={{ left: mk.px, top: mk.py }}
                className="absolute -translate-x-1/2 -translate-y-full flex items-center gap-1 bg-[#120e12]/90 border border-[var(--line)] px-1.5 py-0.5 whitespace-nowrap"
              >
                {mk.mark && <span className="font-pixel text-[9px] text-red-400">!</span>}
                {mk.tone === 'skull' ? (
                  <LevelShieldBadge level={0} tone="skull" size="sm" label={`${mk.label} · Burning Siege`} />
                ) : mk.lv !== undefined ? (
                  <LevelShieldBadge level={mk.lv} tone={mk.tone === 'boss' ? 'skull' : mk.tone ?? 'even'} size="sm" />
                ) : null}
                <span style={{ color: mk.color }} className="text-[10px] font-semibold">
                  {mk.label}
                </span>
              </div>
            );
          }
          if (mk.kind === 'dailyBoss' || mk.kind === 'worldEvent') {
            return (
              <div
                key={mk.id}
                style={{ left: mk.px, top: mk.py, borderColor: mk.color || 'var(--accent-gold)' }}
                className="absolute -translate-x-1/2 -translate-y-full flex items-center gap-1 bg-[#140f16]/94 border px-1.5 py-0.5 whitespace-nowrap"
              >
                {mk.lv ? <LevelShieldBadge level={mk.lv} tone={mk.kind === 'dailyBoss' ? 'skull' : 'high'} size="sm" /> : null}
                <span style={{ color: mk.color || 'var(--accent-gold)' }} className="text-[10px] font-semibold">
                  {mk.label}
                </span>
              </div>
            );
          }
          if (mk.kind === 'worldFeature') {
            return (
              <div
                key={mk.id}
                style={{ left: mk.px, top: mk.py, borderColor: mk.color || '#64d2ff' }}
                className="absolute -translate-x-1/2 -translate-y-full flex items-center gap-1 bg-[#120f18]/94 border px-1.5 py-0.5 whitespace-nowrap"
              >
                <DecisionPixelIcon icon={mk.sub?.includes('Spire') ? 'tower' : 'chaos'} size={13} bare />
                <span style={{ color: mk.color || '#64d2ff' }} className="text-[10px] font-semibold">
                  {mk.label}
                </span>
              </div>
            );
          }
          if (mk.kind === 'poi') {
            return (
              <div
                key={mk.id}
                style={{ left: mk.px, top: mk.py }}
                className="absolute -translate-x-1/2 -translate-y-full flex flex-col items-center bg-[#121016]/92 border border-[var(--line)] px-1.5 py-0.5 whitespace-nowrap"
              >
                <span style={{ color: mk.color }} className="text-[10px] font-semibold">
                  {mk.label}
                </span>
                <span className="text-[9px] text-[var(--ink-muted)]">{mk.sub}</span>
                {!mk.sub?.includes('Claimed') && (mk.progress || 0) > 0 && (mk.progress || 0) < 100 && (
                  <div className="w-12 h-1 bg-[#222] mt-0.5">
                    <div className="h-full bg-emerald-400" style={{ width: `${mk.progress}%` }} />
                  </div>
                )}
              </div>
            );
          }
          if (mk.kind === 'liveEnemy') {
            const hpPct = Math.max(0, Math.min(100, ((mk.hp || 0) / Math.max(1, mk.maxHp || 1)) * 100));
            return (
              <div
                key={mk.id}
                style={{ left: mk.px, top: mk.py }}
                className="absolute -translate-x-1/2 -translate-y-full flex flex-col items-center gap-0.5"
              >
                <div
                  className={`flex items-center gap-1 bg-[#140e12]/92 px-1.5 py-0.5 whitespace-nowrap border ${
                    mk.bonePile
                      ? 'border-purple-400 text-purple-200'
                      : (mk.windup || 0) > 0
                      ? 'border-red-400 text-red-200'
                      : 'border-[#5a2420] text-red-200'
                  }`}
                >
                  <LevelShieldBadge level={mk.lv || 1} tone={mk.tone === 'high' ? 'high' : 'even'} size="sm" />
                  <span className="text-[10px] font-semibold">
                    {mk.bonePile ? `${mk.label} · BONE PILE` : mk.label}
                  </span>
                </div>
                <div className="w-14 h-1.5 bg-[#1a1414] border border-[#3a2828]">
                  <div
                    className={`h-full ${mk.bonePile ? 'bg-purple-400' : 'bg-red-500'}`}
                    style={{ width: `${mk.bonePile ? 100 : hpPct}%` }}
                  />
                </div>
                {(mk.windup || 0) > 0 && (
                  <div className="w-14 h-1 bg-amber-950 border border-red-400">
                    <div className="h-full bg-amber-300" style={{ width: `${Math.round((mk.windup || 0) * 100)}%` }} />
                  </div>
                )}
              </div>
            );
          }
          if (mk.kind === 'interactable') {
            const hpPct = Math.max(0, Math.min(100, ((mk.hp || 0) / Math.max(1, mk.maxHp || 1)) * 100));
            return (
              <div
                key={mk.id}
                style={{ left: mk.px, top: mk.py }}
                className="absolute -translate-x-1/2 -translate-y-full flex flex-col items-center gap-0.5"
              >
                <span className="px-1.5 py-0.5 text-[10px] font-semibold bg-[#181214]/94 border border-amber-400 text-amber-200 whitespace-nowrap">
                  {mk.label}
                </span>
                {mk.maxHp ? (
                  <div className="w-12 h-1 bg-[#1a1414] border border-amber-500/70">
                    <div className="h-full bg-amber-400" style={{ width: `${hpPct}%` }} />
                  </div>
                ) : null}
              </div>
            );
          }
          if (mk.kind === 'battleObject') {
            return (
              <div
                key={mk.id}
                style={{ left: mk.px, top: mk.py }}
                className="absolute -translate-x-1/2 -translate-y-full px-1.5 py-0.5 text-[10px] font-semibold bg-[#221410]/94 border border-[#ff7847] text-amber-200 whitespace-nowrap"
              >
                {mk.label}
              </div>
            );
          }
          if (mk.kind === 'squad') {
            const pct = Math.max(0, Math.min(100, ((mk.hp || 0) / Math.max(1, mk.maxHp || 1)) * 100));
            const maxShield = mk.maxShield || 0;
            const shield = mk.shield || 0;
            const weaknesses = mk.weaknesses || [];
            return (
              <div
                key={mk.id}
                style={{ left: mk.px, top: mk.py }}
                className="absolute -translate-x-1/2 -translate-y-full flex flex-col items-center gap-0.5"
              >
                {mk.staggered ? (
                  <span className="px-1.5 py-0.5 text-[9px] font-bold bg-[#38220d]/95 border border-amber-400 text-amber-200 whitespace-nowrap">
                    WEAKNESS BROKEN!
                  </span>
                ) : mk.guarding ? (
                  <span className="px-1.5 py-0.5 text-[9px] font-semibold bg-[#102235]/95 border border-sky-400 text-sky-200 whitespace-nowrap">
                    GUARDING
                  </span>
                ) : mk.intent ? (
                  <span
                    className={`px-1.5 py-0.5 text-[9px] font-semibold border whitespace-nowrap ${
                      mk.telegraphing
                        ? 'bg-[#3b1015]/96 border-red-400 text-red-100'
                        : 'bg-[#201214]/92 border-red-700/70 text-red-300'
                    }`}
                  >
                    {mk.telegraphing ? `! ${mk.intent}` : mk.intent}
                  </span>
                ) : null}

                <div
                  className={`flex items-center gap-1.5 bg-[#0e0a0e]/92 px-1.5 py-0.5 border whitespace-nowrap ${
                    mk.active ? 'border-[var(--accent-gold)]' : 'border-[var(--line)]/80'
                  }`}
                >
                  <span className={`text-[9px] font-semibold ${mk.team === 'p' ? 'text-amber-200' : 'text-red-300'}`}>
                    {mk.label}
                    {mk.mem && mk.mem > 1 ? ` ×${mk.mem}` : ''}
                  </span>
                  {weaknesses.length > 0 && (
                    <span className="inline-flex items-center gap-0.5">
                      {weaknesses.map((wk) => {
                        const meta = ELEMENTS_META[wk as ElementKey];
                        if (!meta) return null;
                        return (
                          <span
                            key={wk}
                            title={`Weak to ${meta.name}`}
                            style={{ backgroundColor: meta.color, color: '#110c0e' }}
                            className="w-3 h-3 inline-flex items-center justify-center text-[8px] font-bold leading-none"
                          >
                            {meta.name[0]}
                          </span>
                        );
                      })}
                    </span>
                  )}
                </div>

                <div className={`w-16 h-1.5 bg-[#120d10] border ${mk.active ? 'border-[var(--accent-gold)]' : 'border-[#3a282c]'}`}>
                  <div className={`h-full ${mk.team === 'p' ? 'bg-emerald-400' : 'bg-red-500'}`} style={{ width: `${pct}%` }} />
                </div>

                {maxShield > 0 && (
                  <div className="flex items-center gap-0.5">
                    {Array.from({ length: Math.min(8, maxShield) }).map((_, idx) => (
                      <span
                        key={idx}
                        className={`w-2 h-1 border ${
                          idx < shield
                            ? 'bg-amber-300 border-amber-500'
                            : 'bg-[#171115] border-[#453238]'
                        }`}
                      />
                    ))}
                  </div>
                )}
              </div>
            );
          }
          return null;
        })}
      </div>

      {/* Top-Left Clean Hero HUD Strip + Interactive Minimap + Zoom Controls */}
      {!hudHidden && (
        <div className="pointer-events-none absolute top-14 sm:top-3 left-3 z-20 flex flex-col gap-2.5 items-start max-w-[min(365px,calc(100vw-1.5rem))]">
          <div className="pointer-events-auto w-full bg-[#141012]/92 border-2 border-[var(--line)] p-3 shadow-lg space-y-2">
            <div className="flex items-center justify-between gap-3">
              <div className="flex items-center gap-2.5 min-w-0">
                <LevelShieldBadge
                  level={snap.player.lv}
                  tone="hero"
                  size="sm"
                  label={`Hero Level ${snap.player.lv}`}
                />
                <div className="min-w-0">
                  <div className="font-pixel text-[10px] text-[var(--accent-gold)] truncate">
                    {snap.rankName} · {snap.player.cls}
                  </div>
                  <div className="text-[11px] text-[var(--ink-muted)] truncate mt-0.5">
                    {snap.areaName}
                  </div>
                </div>
              </div>
              <div className="text-right shrink-0">
                <div className="font-mono-num text-[11px] text-[var(--accent-gold)]">{snap.calLabel}</div>
                <div className="font-mono-num text-[10px] text-[var(--ink-muted)]" title={`Rank Progress ${Math.round(rankPct)}%`}>
                  Rank {snap.player.rk} · {Math.round(rankPct)}%
                </div>
              </div>
            </div>

            {/* Clean HP & XP Bars */}
            <div className="grid grid-cols-2 gap-3">
              <div>
                <div className="flex justify-between text-[10px] font-mono-num leading-none mb-1">
                  <span className="text-[var(--ink-muted)]">HP</span>
                  <span>
                    {snap.player.hp}/{snap.player.max}
                  </span>
                </div>
                <div className="h-2 bg-[#0d0a0c] border border-[var(--line)]">
                  <div className="h-full bg-[#d9503f] transition-all duration-200" style={{ width: `${hpPct}%` }} />
                </div>
              </div>
              <div>
                <div className="flex justify-between text-[10px] font-mono-num leading-none mb-1">
                  <span className="text-[var(--ink-muted)]">XP</span>
                  <span>
                    {snap.player.xp}/{nextLvXp}
                  </span>
                </div>
                <div className="h-2 bg-[#0d0a0c] border border-[var(--line)]">
                  <div className="h-full bg-[#4a9ae0] transition-all duration-200" style={{ width: `${xpPct}%` }} />
                </div>
              </div>
            </div>

            {/* Power Summary + Spacious Resource Strip */}
            <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] font-mono-num pt-1.5 border-t border-[var(--line)]/60">
              <div className="flex items-center gap-2">
                <span className="inline-flex items-center gap-1.5 text-[var(--accent-gold)] font-semibold">
                  <DecisionPixelIcon icon="attack" size={16} bare />
                  PWR {snap.companyPwr}
                </span>
                {snap.mapHud && (
                  <span
                    className={`inline-flex items-center gap-1 text-[10px] ${
                      snap.companyPwr < Math.round(snap.mapHud.recPwr * 0.9)
                        ? 'text-red-300'
                        : snap.companyPwr >= snap.mapHud.recPwr
                        ? 'text-emerald-300'
                        : 'text-amber-300'
                    }`}
                  >
                    · Rec {snap.mapHud.recPwr}
                  </span>
                )}
              </div>
              <span className="text-[var(--ink-muted)]">
                Troops {snap.troopWeightUsed}/{snap.troopCapacity}
              </span>
            </div>

            <div className="flex flex-wrap items-center gap-x-3.5 gap-y-1.5 text-[11px] font-mono-num text-[var(--ink)]">
              <span title="Gold" className="inline-flex items-center gap-1.5">
                <DecisionPixelIcon icon="gold" size={16} bare />
                {snap.player.gold}
              </span>
              <span title="War Rations" className="inline-flex items-center gap-1.5">
                <DecisionPixelIcon icon="ration" size={16} bare />
                {snap.player.sup}
              </span>
              <span title="Timber & Stone" className="inline-flex items-center gap-1.5 text-amber-200">
                <DecisionPixelIcon icon="timber" size={16} bare />
                {snap.player.timber}
              </span>
              <span title="Ember Ore" className="inline-flex items-center gap-1.5 text-amber-300">
                <DecisionPixelIcon icon="ore" size={16} bare />
                {snap.player.ore}
              </span>
              <span title="Troop Call Seals" className="inline-flex items-center gap-1.5 text-sky-300">
                <DecisionPixelIcon icon="seal" size={16} bare />
                {snap.player.callSeals}
              </span>
              {snap.player.catalysts > 0 && (
                <span title="Chaos Catalysts" className="inline-flex items-center gap-1.5 text-purple-300">
                  <DecisionPixelIcon icon="catalyst" size={16} bare />
                  {snap.player.catalysts}
                </span>
              )}
            </div>
          </div>

          {/* Interactive Corner Minimap + Spacious Zoom & Recenter Controls */}
          {(snap.mode === 'map' || snap.mode === 'world' || snap.mode === 'battle') && (
            <div className="flex items-start gap-2">
              {(snap.mode === 'map' || snap.mode === 'world') && (
                <div className="pointer-events-auto bg-[#141012]/92 border-2 border-[var(--line)] p-1.5 shadow-lg">
                  <canvas
                    ref={minimapRef}
                    width={136}
                    height={92}
                    onPointerDown={(e) => {
                      e.stopPropagation();
                      const r = e.currentTarget.getBoundingClientRect();
                      gameEngine.handleMinimapClick((e.clientX - r.left) / r.width, (e.clientY - r.top) / r.height);
                    }}
                    className="block w-[112px] h-[76px] sm:w-[136px] sm:h-[92px] pixelated cursor-crosshair"
                    aria-label="Interactive tactical minimap"
                  />
                  <div className="flex items-center justify-between text-[9px] font-mono-num text-[var(--ink-muted)] pt-1 px-0.5 gap-2">
                    <span>{snap.mode === 'map' ? (snap.mapHud?.revealedMinimap ? 'Lookout ✓' : 'Tactical') : 'Kingdom'}</span>
                    {snap.mapHud && (
                      <span className="hidden sm:inline">
                        {snap.mapHud.enemiesRemaining}⚔ · {snap.mapHud.chestsRemaining}📦 · {snap.mapHud.poisRemaining}★
                      </span>
                    )}
                  </div>
                </div>
              )}

              <div className="pointer-events-auto flex flex-col gap-1.5 bg-[#141012]/92 border-2 border-[var(--line)] p-1.5 shadow-lg">
                <button
                  type="button"
                  onClick={() => gameEngine.adjustCameraZoom(0.84)}
                  title="Zoom In"
                  className="w-8 h-8 text-sm font-bold bg-[var(--surface-raised)] text-[var(--ink)] border border-[var(--line)] hover:border-[var(--accent-gold)] cursor-pointer"
                >
                  +
                </button>
                <button
                  type="button"
                  onClick={() => gameEngine.setCameraZoom(1.0)}
                  title="Reset Zoom"
                  className="w-8 h-7 text-[10px] font-mono-num bg-[var(--surface-raised)] text-[var(--ink-muted)] border border-[var(--line)] hover:text-[var(--ink)] cursor-pointer"
                >
                  1:1
                </button>
                <button
                  type="button"
                  onClick={() => gameEngine.adjustCameraZoom(1.18)}
                  title="Zoom Out"
                  className="w-8 h-8 text-sm font-bold bg-[var(--surface-raised)] text-[var(--ink)] border border-[var(--line)] hover:border-[var(--accent-gold)] cursor-pointer"
                >
                  −
                </button>
                {(snap.mode === 'map' || snap.mode === 'world') && gameEngine.hasCameraPan() && (
                  <button
                    type="button"
                    onClick={() => gameEngine.centerCamera()}
                    title="Re-center Camera on Hero"
                    className="w-8 h-7 text-[10px] font-semibold bg-[#241b14] text-[var(--accent-gold)] border border-[var(--accent-gold)] hover:brightness-110 cursor-pointer"
                  >
                    Ctr
                  </button>
                )}
              </div>
            </div>
          )}
        </div>
      )}

      {/* Top-Right Clean Navigation Dock */}
      {hudHidden ? (
        <div className="absolute top-3 right-3 z-30">
          <button
            type="button"
            onClick={() => setHudHidden(false)}
            className="px-3 py-1.5 text-xs font-semibold bg-[#141012]/92 text-[var(--accent-gold)] border-2 border-[var(--line)] hover:border-[var(--accent-gold)] cursor-pointer whitespace-nowrap shadow-lg"
          >
            Show HUD (\)
          </button>
        </div>
      ) : (
        <header className="pointer-events-none absolute top-3 right-3 z-30 flex flex-wrap items-center justify-end gap-2 max-w-[calc(100vw-1.5rem)]">
          <div className="pointer-events-auto relative flex flex-wrap items-center gap-2 bg-[#141012]/92 border-2 border-[var(--line)] p-1.5 shadow-lg">
            {snap.hasSave && (snap.mode === 'intro' || snap.mode === 'menu') && (
              <button
                type="button"
                onClick={() => gameEngine.load()}
                className="px-3 py-1.5 text-xs font-semibold bg-[var(--accent-gold)] text-[#16110e] border border-[var(--line)] hover:brightness-110 cursor-pointer whitespace-nowrap shrink-0"
              >
                Continue
              </button>
            )}
            {snap.mode === 'intro' && (
              <button
                type="button"
                onClick={() => gameEngine.endIntro()}
                className="px-3 py-1.5 text-xs font-medium bg-[var(--surface-raised)] text-[var(--ink)] border border-[var(--line)] hover:border-[var(--accent-gold)] cursor-pointer whitespace-nowrap shrink-0"
              >
                Skip Intro
              </button>
            )}

            {(['quests', 'gear', 'army'] as DrawerTab[]).map((key) => {
              const meta = DRAWER_META[key];
              const isActive = activeDrawer === key;
              return (
                <button
                  key={key}
                  type="button"
                  onClick={() => toggleDrawer(key)}
                  title={`${meta.title} (${meta.hotkey})`}
                  className={`flex items-center gap-1.5 px-2.5 py-1.5 border text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                    isActive
                      ? 'bg-[#2a1f16] border-[var(--accent-gold)] text-[var(--accent-gold)]'
                      : 'bg-[var(--surface-raised)] border-[var(--line)] text-[var(--ink)] hover:border-[var(--accent-gold)]'
                  }`}
                >
                  <DecisionPixelIcon icon={meta.icon} size={18} bare />
                  <span className="hidden sm:inline capitalize">{key}</span>
                  <span className="text-[10px] font-mono-num text-[var(--ink-muted)]">{meta.hotkey}</span>
                </button>
              );
            })}

            {snap.mode !== 'intro' && snap.mode !== 'menu' && (
              <button
                type="button"
                onClick={() => {
                  setMoreMenuOpen(false);
                  gameEngine.setInventoryOpen(!snap.inventoryOpen);
                }}
                title="Campaign Satchel & Alchemy (I)"
                className={`flex items-center gap-1.5 px-2.5 py-1.5 border text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                  snap.inventoryOpen
                    ? 'bg-[#2a1f16] border-[var(--accent-gold)] text-[var(--accent-gold)]'
                    : 'bg-[var(--surface-raised)] border-[var(--line)] text-[var(--ink)] hover:border-[var(--accent-gold)]'
                }`}
              >
                <DecisionPixelIcon icon="bag" size={18} bare />
                <span className="hidden sm:inline">Bag</span>
                <span className="text-[10px] font-mono-num text-[var(--ink-muted)]">I</span>
              </button>
            )}

            {snap.base.unlocked && (
              <button
                type="button"
                onClick={() => {
                  setMoreMenuOpen(false);
                  if (snap.baseModalOpen) {
                    gameEngine.closeBaseModal();
                  } else {
                    setActiveDrawer(null);
                    gameEngine.openBaseModal();
                  }
                }}
                title="Brindle Bastion Upgrades & Plots (H)"
                className={`flex items-center gap-1.5 px-2.5 py-1.5 border text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                  snap.baseModalOpen
                    ? 'bg-[#2a1f16] border-[var(--accent-gold)] text-[var(--accent-gold)]'
                    : 'bg-[var(--surface-raised)] border-[var(--line)] text-[var(--ink)] hover:border-[var(--accent-gold)]'
                }`}
              >
                <DecisionPixelIcon icon="bastion" size={18} bare />
                <span className="hidden sm:inline">Bastion</span>
                <span className="text-[10px] font-mono-num text-[var(--ink-muted)]">H</span>
              </button>
            )}

            <button
              type="button"
              onClick={() => gameEngine.manualSave()}
              title="Save Game"
              className="flex items-center gap-1.5 px-2.5 py-1.5 text-xs font-semibold bg-[var(--accent)] text-[#16110e] border border-[var(--line)] hover:brightness-110 cursor-pointer whitespace-nowrap shrink-0"
            >
              <DecisionPixelIcon icon="save" size={16} bare />
              <span className="hidden md:inline">Save</span>
            </button>

            <button
              type="button"
              onClick={() => setMoreMenuOpen((prev) => !prev)}
              title="More Panels & Options"
              className={`flex items-center gap-1.5 px-2.5 py-1.5 text-xs font-semibold border cursor-pointer whitespace-nowrap shrink-0 ${
                moreMenuOpen
                  ? 'bg-[#2a1f16] border-[var(--accent-gold)] text-[var(--accent-gold)]'
                  : 'bg-[var(--surface-raised)] border-[var(--line)] text-[var(--ink)] hover:border-[var(--accent-gold)]'
              }`}
            >
              <span>Menu</span>
              <span className="text-[10px]">{moreMenuOpen ? '▴' : '▾'}</span>
            </button>

            {moreMenuOpen && (
              <div className="absolute top-full right-0 mt-2 w-48 bg-[#141012]/96 border-2 border-[var(--accent-gold)] p-2 shadow-2xl space-y-1.5 z-40">
                <button
                  type="button"
                  onClick={() => toggleDrawer('codex')}
                  className="w-full flex items-center justify-between gap-2 px-2.5 py-1.5 text-xs font-semibold bg-[var(--surface-raised)] text-[var(--ink)] border border-[var(--line)] hover:border-[var(--accent-gold)] cursor-pointer"
                >
                  <span className="inline-flex items-center gap-2">
                    <DecisionPixelIcon icon="codex" size={16} bare />
                    <span>Codex</span>
                  </span>
                  <span className="text-[10px] font-mono-num text-[var(--ink-muted)]">C</span>
                </button>
                {snap.mode !== 'intro' && snap.mode !== 'menu' && (
                  <button
                    type="button"
                    onClick={() => {
                      setMoreMenuOpen(false);
                      gameEngine.setDirectoryOpen(!snap.directoryOpen);
                    }}
                    className="w-full flex items-center justify-between gap-2 px-2.5 py-1.5 text-xs font-semibold bg-[var(--surface-raised)] text-[var(--ink)] border border-[var(--line)] hover:border-[var(--accent-gold)] cursor-pointer"
                  >
                    <span className="inline-flex items-center gap-2">
                      <DecisionPixelIcon icon="banner" size={16} bare />
                      <span>Directory</span>
                    </span>
                    <span className="text-[10px] font-mono-num text-[var(--ink-muted)]">Tab</span>
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => {
                    setMoreMenuOpen(false);
                    gameEngine.openTutorial('skirmish');
                  }}
                  className="w-full flex items-center justify-between gap-2 px-2.5 py-1.5 text-xs font-semibold bg-[var(--surface-raised)] text-[var(--ink)] border border-[var(--line)] hover:border-[var(--accent-gold)] cursor-pointer"
                >
                  <span>Field Guide</span>
                  <span className="text-[10px] font-mono-num text-[var(--accent-gold)]">?</span>
                </button>
                <button
                  type="button"
                  onClick={() => setMuted(sfx.toggleMute())}
                  className="w-full flex items-center justify-between gap-2 px-2.5 py-1.5 text-xs font-semibold bg-[var(--surface-raised)] text-[var(--ink)] border border-[var(--line)] hover:border-[var(--accent-gold)] cursor-pointer"
                >
                  <span className="inline-flex items-center gap-2">
                    <DecisionPixelIcon icon="sound" size={16} bare />
                    <span>{muted ? 'Audio Muted' : 'Audio On'}</span>
                  </span>
                  <span className="text-[10px] font-mono-num text-[var(--ink-muted)]">M</span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setMoreMenuOpen(false);
                    setHudHidden(true);
                  }}
                  className="w-full flex items-center justify-between gap-2 px-2.5 py-1.5 text-xs font-semibold bg-[var(--surface-raised)] text-[var(--ink-muted)] border border-[var(--line)] hover:text-[var(--ink)] cursor-pointer"
                >
                  <span>Hide HUD</span>
                  <span className="text-[10px] font-mono-num">\</span>
                </button>
                <button
                  type="button"
                  onClick={handleReset}
                  className="w-full flex items-center justify-between gap-2 px-2.5 py-1.5 text-xs font-semibold bg-[var(--surface-raised)] text-red-300 border border-[var(--line)] hover:border-red-400 cursor-pointer"
                >
                  <span>{confirmReset ? 'Click Again to Reset' : 'New Campaign'}</span>
                </button>
              </div>
            )}
          </div>
        </header>
      )}

      {/* Event & Loot Notification Toasts */}
      {!hudHidden && snap.toasts.length > 0 && (
        <div className="pointer-events-none absolute top-16 right-2.5 z-20 flex flex-col gap-1.5 max-w-[245px]">
          {snap.toasts.map((t) => (
            <div
              key={t.id}
              className={`flex items-center gap-2 px-2.5 py-1.5 border-2 bg-[#161114]/95 shadow-md ${
                t.tone === 'gold'
                  ? 'border-[var(--accent-gold)]'
                  : t.tone === 'good'
                  ? 'border-emerald-500'
                  : t.tone === 'warn'
                  ? 'border-red-400'
                  : 'border-[var(--line)]'
              }`}
            >
              <DecisionPixelIcon icon={t.icon} size={22} />
              <div className="min-w-0">
                <div className="text-[11px] font-semibold text-[var(--ink)] truncate">{t.title}</div>
                {t.detail && <div className="text-[10px] text-[var(--ink-muted)] truncate">{t.detail}</div>}
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Bottom-Left Compact Floating Chronicle Log */}
      {!hudHidden &&
        !snap.activeDialog &&
        !snap.baseModalOpen &&
        snap.mode !== 'battle' &&
        snap.mode !== 'intro' &&
        snap.mode !== 'menu' &&
        snap.mode !== 'victory' && (
          <div
            onClick={() => setLogExpanded((prev) => !prev)}
            role="button"
            tabIndex={0}
            onKeyDown={(e) => {
              if (e.key === 'Enter') setLogExpanded((prev) => !prev);
            }}
            aria-live="polite"
            title="Click to expand or collapse chronicle log"
            className="hidden sm:block absolute bottom-4 left-4 z-20 max-w-[min(390px,34vw)] bg-[#141012]/90 border-2 border-[var(--line)] hover:border-[var(--accent-gold)]/70 px-3.5 py-2 text-[11px] text-[var(--ink)] space-y-1 cursor-pointer shadow-lg"
          >
            <div className="flex items-center justify-between gap-2 text-[9px] uppercase tracking-wider text-[var(--ink-muted)] pb-0.5">
              <span>Chronicle · {snap.calLabel}</span>
              <span>{logExpanded ? 'Collapse' : 'History'}</span>
            </div>
            {visibleLogs.map((entry, idx) => renderLogLine(entry, idx))}
          </div>
        )}

      {/* Map Live Skirmish Action Bar + Contextual Prompts */}
      {!hudHidden && snap.mode === 'map' && snap.mapHud && !snap.activeDialog && !snap.baseModalOpen && (
        <div className="pointer-events-none absolute bottom-4 right-4 left-4 sm:left-auto lg:left-[430px] z-20 flex flex-col items-end gap-2.5">
          {/* Quick Context Triggers */}
          <div className="pointer-events-auto flex flex-wrap items-center justify-end gap-2.5">
            {snap.mapHud.nearbyPrompt && (
              <button
                type="button"
                onClick={() => gameEngine.interactNearest()}
                className="px-4 py-2 text-xs font-semibold bg-[var(--accent-gold)] text-[#16110e] border-2 border-[#14100e] hover:brightness-110 cursor-pointer shadow-md whitespace-nowrap"
              >
                {snap.mapHud.nearbyPrompt.label} (Space / E)
              </button>
            )}
            {snap.liveCombat?.nearbyProp && (
              <button
                type="button"
                onClick={() => gameEngine.triggerNearbyMapProp()}
                className="px-3.5 py-2 text-xs font-semibold bg-[#7c2918] text-amber-100 border-2 border-amber-400 hover:brightness-110 cursor-pointer shadow-md whitespace-nowrap"
              >
                Hit {snap.liveCombat.nearbyProp.name} (E)
              </button>
            )}
            {snap.mapHud.isHomeBase && (
              <button
                type="button"
                onClick={() => {
                  setActiveDrawer(null);
                  gameEngine.openBaseModal();
                }}
                className="px-3.5 py-2 text-xs font-semibold bg-[var(--accent-gold)] text-[#16110e] border-2 border-[#14100e] hover:brightness-110 cursor-pointer shadow-md whitespace-nowrap"
              >
                Bastion & Plots (Keep Lv {snap.base.keep})
              </button>
            )}
            {snap.towerUnlocked && (
              <button
                type="button"
                onClick={() => gameEngine.openTowerModal()}
                className="px-3.5 py-2 text-xs font-semibold bg-[#221728] text-purple-200 border-2 border-purple-500/70 hover:border-purple-300 cursor-pointer shadow-md whitespace-nowrap"
              >
                Abyssal Tower ({snap.towerClearedMax}/100)
              </button>
            )}
            <button
              type="button"
              onClick={() => gameEngine.returnToWorldMap()}
              className="px-3.5 py-2 text-xs font-semibold bg-[#181316]/95 text-[var(--ink)] border-2 border-[var(--line)] hover:border-[var(--accent-gold)] cursor-pointer shadow-md whitespace-nowrap"
            >
              Kingdom Map
            </button>
          </div>

          {/* Spacious Live Skirmish Combat & SAO Skill Deck */}
          {snap.liveCombat && (() => {
            const lc = snap.liveCombat;
            const baseCk = snap.baseClass || 'sword';
            const tactDef = TACTICAL_SKILLS[baseCk];
            const sigName = snap.ascension ? ASCENSION_MAP[snap.ascension].sk : CL[baseCk].sk;
            const ultPct = Math.min(100, Math.max(0, Math.round(lc.ultCharge)));
            const ultReady = ultPct >= 100;
            return (
              <div className="pointer-events-auto w-full bg-[#161114]/94 border-2 border-[var(--line)] p-3 shadow-xl space-y-2.5">
                {/* Row 1: Primary Strike, Dodge, Crossing Switch, Class Arts & Ultimate */}
                <div className="flex flex-wrap items-center gap-2">
                  <button
                    type="button"
                    onClick={() => gameEngine.heroLiveAttack()}
                    title="Live Strike (J / Space)"
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold bg-[#7a281d] text-amber-100 border border-amber-400/80 hover:brightness-110 cursor-pointer whitespace-nowrap"
                  >
                    <DecisionPixelIcon icon="sword" size={16} bare />
                    <span>Strike</span>
                    <span className="text-[10px] font-mono-num opacity-80">J</span>
                  </button>

                  <button
                    type="button"
                    disabled={lc.heroDodgeCd > 0}
                    onClick={() => gameEngine.heroLiveDodge()}
                    title="Dodge Roll (Shift / K)"
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold bg-[#1b2e3d] text-sky-200 border border-sky-400/80 hover:brightness-110 disabled:opacity-50 cursor-pointer whitespace-nowrap font-mono-num"
                  >
                    <span>
                      {lc.heroDodgeCd > 0 ? `Roll ${lc.heroDodgeCd.toFixed(1)}s` : 'Dodge · K'}
                    </span>
                  </button>

                  <button
                    type="button"
                    disabled={lc.switchCd > 0}
                    onClick={() => gameEngine.heroLiveSwitch()}
                    title="Crossing Switch! (Q) — Swap vanguard position with your squad, slash the gap, and trigger Skill Connect"
                    className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-bold border-2 cursor-pointer whitespace-nowrap font-mono-num disabled:opacity-50 ${
                      lc.switchCd <= 0
                        ? 'bg-[#0f2f3c] text-cyan-200 border-cyan-400 hover:brightness-115'
                        : 'bg-[#151013] text-[var(--ink-muted)] border-[var(--line)]'
                    }`}
                  >
                    <span>{lc.switchCd > 0 ? `Switch ${Math.ceil(lc.switchCd)}s` : 'SWITCH! · Q'}</span>
                  </button>

                  {([0, 1, 2] as const).map((slotIdx) => {
                    const sid = snap.equippedSkills[slotIdx];
                    const sk = sid ? ELEMENTAL_SKILL_MAP[sid] : undefined;
                    if (!sk) return null;
                    const cd = lc.skillCds[slotIdx] || 0;
                    const elMeta = ELEMENTS_META[sk.element];
                    return (
                      <button
                        key={slotIdx}
                        type="button"
                        disabled={cd > 0}
                        onClick={() => gameEngine.castLiveMapSkill(slotIdx)}
                        title={`${sk.name} (${elMeta.name}): ${sk.shortDesc}`}
                        style={{ borderColor: cd <= 0 ? elMeta.color : undefined }}
                        className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold border cursor-pointer whitespace-nowrap font-mono-num ${
                          cd <= 0
                            ? 'bg-[#221a1d] text-[var(--ink)] hover:brightness-110'
                            : 'bg-[#151013] text-[var(--ink-muted)] border-[var(--line)] opacity-60'
                        }`}
                      >
                        <ClassSkillPixelIcon classKey={sk.id} size={18} bare />
                        <span className="hidden sm:inline">{sk.name.split(' ')[0]}</span>
                        <span className="text-[10px]" style={{ color: elMeta.color }}>
                          {cd > 0 ? `${Math.ceil(cd)}s` : `${slotIdx + 1}`}
                        </span>
                      </button>
                    );
                  })}

                  <button
                    type="button"
                    disabled={lc.tacticalCd > 0}
                    onClick={() => gameEngine.castLiveMapTactical()}
                    title={`${tactDef.name} (E when fighting): ${tactDef.desc}`}
                    className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold border cursor-pointer whitespace-nowrap font-mono-num disabled:opacity-50 ${
                      lc.tacticalCd <= 0
                        ? 'bg-[#18293b] text-sky-100 border-sky-400 hover:brightness-110'
                        : 'bg-[#151013] text-[var(--ink-muted)] border-[var(--line)]'
                    }`}
                  >
                    <span>{lc.tacticalCd > 0 ? `${Math.ceil(lc.tacticalCd)}s` : `${tactDef.name.split(' ')[0]} · E`}</span>
                  </button>

                  <button
                    type="button"
                    disabled={lc.sigCd > 0}
                    onClick={() => gameEngine.castLiveMapSignature()}
                    title={`${sigName} (F): Signature Sword Skill burst`}
                    className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold border cursor-pointer whitespace-nowrap font-mono-num disabled:opacity-50 ${
                      lc.sigCd <= 0
                        ? 'bg-[#331a22] text-amber-200 border-amber-400 hover:brightness-110'
                        : 'bg-[#151013] text-[var(--ink-muted)] border-[var(--line)]'
                    }`}
                  >
                    <ClassSkillPixelIcon classKey={snap.ascension ?? baseCk} size={16} bare />
                    <span>{lc.sigCd > 0 ? `${Math.ceil(lc.sigCd)}s` : `${sigName.split(' ')[0]} · F`}</span>
                  </button>

                  <button
                    type="button"
                    disabled={lc.warCryCd > 0}
                    onClick={() => gameEngine.castLiveMapWarCry()}
                    title="Commander War Cry (Y): Rally troops & heal squad"
                    className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold border cursor-pointer whitespace-nowrap font-mono-num disabled:opacity-50 ${
                      lc.warCryCd <= 0
                        ? 'bg-[#5c1a25] text-amber-100 border-rose-400 hover:brightness-110'
                        : 'bg-[#151013] text-[var(--ink-muted)] border-[var(--line)]'
                    }`}
                  >
                    <DecisionPixelIcon icon="warcry" size={16} bare />
                    <span>{lc.warCryCd > 0 ? `${Math.ceil(lc.warCryCd)}s` : 'Cry · Y'}</span>
                  </button>
                </div>

                {/* Row 2: Ultimate Overdrive Bar + Troop Stance & Consumables */}
                <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-[var(--line)]/60">
                  <button
                    type="button"
                    disabled={!ultReady}
                    onClick={() => gameEngine.castLiveMapUltimate()}
                    title={`${snap.ultimateDef.name} (U): ${snap.ultimateDef.desc}`}
                    style={{ borderColor: ultReady ? snap.ultimateDef.color : undefined }}
                    className={`flex items-center gap-2.5 px-3 py-1.5 text-xs font-mono-num border-2 cursor-pointer whitespace-nowrap ${
                      ultReady
                        ? 'bg-[#2a1530] text-white font-bold hover:brightness-115'
                        : 'bg-[#120e14] text-[var(--ink-muted)] border-[var(--line)] opacity-85 cursor-not-allowed'
                    }`}
                  >
                    <span className="font-semibold" style={{ color: ultReady ? snap.ultimateDef.color : undefined }}>
                      {ultReady ? `${snap.ultimateDef.name} · U` : `OVERDRIVE · ${ultPct}%`}
                    </span>
                    <div className="w-24 h-2 bg-[#0b080c] border border-[var(--line)]">
                      <div
                        className="h-full transition-all duration-150"
                        style={{ width: `${ultPct}%`, backgroundColor: snap.ultimateDef.color }}
                      />
                    </div>
                  </button>

                  <div className="flex flex-wrap items-center gap-2">
                    {(['follow', 'charge', 'guard', 'volley'] as MapSquadStance[]).map((st) => (
                      <button
                        key={st}
                        type="button"
                        onClick={() => gameEngine.setMapStance(st)}
                        className={`px-2.5 py-1.5 text-[11px] font-semibold uppercase border cursor-pointer ${
                          snap.mapStance === st
                            ? 'bg-[var(--accent-gold)] text-[#16110e] border-[var(--line)]'
                            : 'bg-[var(--surface-raised)] text-[var(--ink-muted)] border-[var(--line)] hover:text-[var(--ink)]'
                        }`}
                      >
                        {st}
                      </button>
                    ))}
                    <button
                      type="button"
                      disabled={snap.player.pot <= 0}
                      onClick={() => gameEngine.useInventoryConsumable('pot')}
                      title="Use Field Potion"
                      className="inline-flex items-center gap-1.5 px-2.5 py-1.5 text-[11px] font-mono-num bg-emerald-800 text-white border border-[var(--line)] disabled:opacity-40 cursor-pointer"
                    >
                      <DecisionPixelIcon icon="potion" size={16} bare />
                      {snap.player.pot}
                    </button>
                    <button
                      type="button"
                      disabled={snap.player.fireFlask <= 0}
                      onClick={() => gameEngine.useInventoryConsumable('fireFlask')}
                      title="Throw Fire Flask (Stops Slime Splits)"
                      className="inline-flex items-center gap-1.5 px-2.5 py-1.5 text-[11px] font-mono-num bg-[#7c2918] text-amber-100 border border-[var(--line)] disabled:opacity-40 cursor-pointer"
                    >
                      <DecisionPixelIcon icon="fire_flask" size={16} bare />
                      {snap.player.fireFlask}
                    </button>
                  </div>
                </div>
              </div>
            );
          })()}
        </div>
      )}

      {/* Intro Overlay Banner */}
      {snap.mode === 'intro' && (
        <div className="absolute inset-x-4 bottom-4 max-w-3xl mx-auto z-20 bg-[#141014]/95 border-2 border-[var(--accent-gold)] p-4 flex flex-wrap items-center justify-between gap-3 shadow-2xl">
          <div>
            <h2 className="font-pixel text-xs sm:text-sm text-[var(--accent-gold)]">
              {snap.calLabel} · Exile at Brindle Hollow
            </h2>
            <p className="text-xs text-[var(--ink)] mt-1">
              Cast out by Crownhold’s Iron Regency, you defend the border marshes against Fractured Warlords, oozing Slimes, and the hidden Trinity of Chaos.
            </p>
          </div>
          <button
            type="button"
            onClick={() => gameEngine.endIntro()}
            className="px-4 py-2 text-xs font-semibold bg-[var(--accent-gold)] text-[#16110e] border border-[var(--line)] hover:brightness-110 cursor-pointer whitespace-nowrap"
          >
            Choose Hero Class →
          </button>
        </div>
      )}

      {/* Class Selection Footer Bar */}
      {snap.mode === 'menu' && (
        <div className="absolute inset-x-4 bottom-4 max-w-4xl mx-auto z-20 bg-[#141014]/95 border-2 border-[var(--line)] p-3.5 flex flex-wrap items-center justify-between gap-3 shadow-2xl">
          <div className="min-w-0">
            <div className="font-pixel text-[11px] text-[var(--accent-gold)]">
              {CL[KEYS[snap.menuSelected]].n}
            </div>
            <div className="text-xs text-[var(--ink-muted)] mt-0.5">
              {CL[KEYS[snap.menuSelected]].d}
            </div>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            {KEYS.map((ck, idx) => (
              <button
                key={ck}
                type="button"
                onClick={() => gameEngine.pickClass(idx)}
                className={`px-3 py-1.5 text-xs font-semibold border cursor-pointer whitespace-nowrap ${
                  idx === snap.menuSelected
                    ? 'bg-[var(--accent-gold)] text-[#16110e] border-[var(--line)]'
                    : 'bg-[var(--surface-raised)] text-[var(--ink)] border-[var(--line)] hover:border-[var(--accent-gold)]'
                }`}
              >
                {idx + 1}. {CL[ck].n}
              </button>
            ))}
          </div>
        </div>
      )}

      {/* 3D Battle Loading Screen Overlay */}
      {snap.mode === 'battle_load' && snap.battleLoad && (
        <div className="absolute inset-x-4 bottom-4 max-w-3xl mx-auto z-20 bg-[#141016]/95 border-2 border-[var(--accent-gold)] p-4 space-y-3 shadow-2xl">
          <div className="flex flex-wrap items-baseline justify-between gap-2">
            <div>
              <div className="font-pixel text-xs text-[var(--accent-gold)]">
                {snap.battleLoad.playerPowerLabel} vs {snap.battleLoad.enemyLabel} (Lv {snap.battleLoad.enemyLv})
              </div>
              <div className="text-xs text-[var(--ink-muted)] mt-0.5">{snap.battleLoad.subtitle}</div>
            </div>
            <button
              type="button"
              onClick={() => gameEngine.skipBattleLoad()}
              className="px-3.5 py-1.5 text-xs font-semibold bg-[var(--accent-gold)] text-[#16110e] border border-[var(--line)] hover:brightness-110 cursor-pointer whitespace-nowrap"
            >
              Deploy Now (Space)
            </button>
          </div>

          <div className={`grid gap-2 text-[11px] ${snap.battleLoad.pois.length === 1 ? 'grid-cols-1' : 'grid-cols-2'}`}>
            {snap.battleLoad.pois.map((poi) => (
              <div key={poi.name} className="bg-[#1e171b] border border-[var(--line)] px-2.5 py-1.5">
                <div className="font-semibold text-[var(--accent-gold)] truncate">{poi.name}</div>
                <div className="text-[10px] text-[var(--ink-muted)] truncate">{poi.buffText}</div>
              </div>
            ))}
          </div>

          <div className="h-2 bg-[#0d0a0c] border border-[var(--line)]">
            <div
              className="h-full bg-[var(--accent-gold)] transition-all duration-100"
              style={{ width: `${snap.battleLoad.progress}%` }}
            />
          </div>
        </div>
      )}

      {/* Kingdom Map Clean Action Bar & Unlocked World Triggers */}
      {!hudHidden && snap.world && !snap.baseModalOpen && (
        <div className="absolute bottom-4 right-4 left-4 sm:left-auto sm:max-w-xl z-20 flex flex-col items-end gap-2.5">
          {(snap.towerUnlocked || readyDailyBosses.length > 0 || snap.worldEvents.length > 0) && (
            <div className="flex flex-wrap justify-end gap-2">
              {snap.towerUnlocked && (
                <button
                  type="button"
                  onClick={() => gameEngine.openTowerModal()}
                  className="px-3 py-1.5 text-xs font-semibold bg-[#201628]/95 text-purple-200 border border-purple-400/70 hover:border-purple-200 cursor-pointer shadow-md"
                >
                  Abyssal Tower ({snap.towerClearedMax}/100)
                </button>
              )}
              {readyDailyBosses.map((db) => (
                <button
                  key={db.id}
                  type="button"
                  onClick={() => gameEngine.challengeDailyBoss(db.id)}
                  className="px-3 py-1.5 text-xs font-semibold bg-[#28131d]/95 text-rose-200 border border-rose-400/80 hover:border-rose-200 cursor-pointer shadow-md"
                >
                  Daily Boss: {db.name}
                </button>
              ))}
              {snap.worldEvents.map((ev) => (
                <button
                  key={ev.id}
                  type="button"
                  onClick={() => gameEngine.interactWorldEvent(ev.id)}
                  className="px-3 py-1.5 text-xs font-semibold bg-[#181622]/95 text-amber-200 border border-amber-400/80 hover:border-amber-200 cursor-pointer shadow-md"
                >
                  {ev.title}
                </button>
              ))}
            </div>
          )}

          <div
            style={{ borderColor: snap.world.currentRegion.color }}
            className="w-full flex flex-wrap items-center justify-between gap-2 bg-[#130f12]/94 border px-4 py-2 text-xs"
          >
            <div className="flex items-center gap-2">
              <span
                className="w-2.5 h-2.5 shrink-0"
                style={{ backgroundColor: snap.world.currentRegion.color }}
              />
              <span className="font-semibold" style={{ color: snap.world.currentRegion.color }}>
                {snap.world.currentRegion.label}
              </span>
              <span className="text-[var(--ink-muted)] font-mono-num">
                · {snap.world.currentRegion.chapterLabel}
              </span>
            </div>
            <div className="flex items-center gap-2.5 text-[11px] font-mono-num">
              <span className="text-[var(--ink-muted)]">{snap.world.currentRegion.blightFaction}</span>
              <span className="text-[var(--accent-gold)] font-semibold">
                {snap.world.currentRegion.liberationPct}% Liberated
              </span>
            </div>
          </div>

          <div className="w-full flex flex-wrap items-center justify-between gap-4 bg-[#161114]/95 border-2 border-[var(--line)] px-4 py-3 shadow-xl">
            {snap.world.selectedSite ? (
              <>
                <div className="min-w-0 flex-1 space-y-1">
                  <div className="flex flex-wrap items-center gap-2 text-xs">
                    {snap.world.selectedSite.outerBurning ? (
                      <LevelShieldBadge level={0} tone="skull" size="sm" label="Burning Chaos Siege" />
                    ) : (
                      <LevelShieldBadge
                        level={snap.world.selectedSite.lv}
                        tone={
                          snap.world.selectedSite.lv - snap.player.lv >= 5
                            ? 'skull'
                            : snap.world.selectedSite.lv - snap.player.lv >= 2
                            ? 'high'
                            : snap.world.selectedSite.lv - snap.player.lv < -2
                            ? 'low'
                            : ('even' as ShieldTone)
                        }
                        size="sm"
                      />
                    )}
                    <span className="font-semibold text-[var(--accent-gold)]">
                      {snap.world.selectedSite.name}
                    </span>
                    {snap.world.selectedSite.outerBurning ? (
                      <span className="text-[11px] uppercase text-red-300">
                        · Burning Siege (Beyond Ch. 1)
                      </span>
                    ) : (
                      <>
                        <span
                          className={`font-mono-num text-[11px] ${
                            snap.companyPwr >= snap.world.selectedSite.recPwr
                              ? 'text-emerald-400'
                              : 'text-amber-400'
                          }`}
                        >
                          Rec PWR {snap.world.selectedSite.recPwr}
                        </span>
                        <span className="text-[11px] uppercase text-[var(--ink-muted)]">
                          · {snap.world.selectedSite.status}
                        </span>
                      </>
                    )}
                  </div>
                  <p className="text-xs text-[var(--ink-muted)] leading-snug">
                    {snap.world.selectedSite.desc}
                  </p>
                </div>
                {!snap.world.selectedSite.outerBurning && (
                  <div className="flex items-center gap-2.5 shrink-0">
                    <button
                      type="button"
                      onClick={() => gameEngine.openSiteModal(snap.world!.selectedSite!.idx)}
                      className="px-4 py-2 text-xs font-semibold bg-[var(--surface-raised)] text-[var(--accent-gold)] border-2 border-[var(--line)] hover:border-[var(--accent-gold)] cursor-pointer whitespace-nowrap"
                    >
                      Command
                    </button>
                    {snap.world.selectedSite.status !== 'allied' && (
                      <button
                        type="button"
                        disabled={snap.world.traveling}
                        onClick={() => gameEngine.raidSelectedWorldSite()}
                        className="px-4 py-2 text-xs font-semibold bg-[var(--accent)] text-[#16110e] border-2 border-[var(--line)] hover:brightness-110 disabled:opacity-40 cursor-pointer whitespace-nowrap"
                      >
                        {snap.world.selectedSite.status === 'enemy' ? '3D Battle' : 'Defend'}
                      </button>
                    )}
                  </div>
                )}
              </>
            ) : (
              <>
                <div className="text-xs text-[var(--ink)]">
                  <span className="font-semibold text-[var(--accent-gold)]">{snap.world.selectedCity}</span>
                  <span className="text-[var(--ink-muted)] ml-2">{snap.world.selectedStatus}</span>
                </div>
                <div className="flex flex-wrap items-center gap-2.5">
                  {snap.world.canFastTravel && (
                    <button
                      type="button"
                      onClick={() => gameEngine.fastTravel()}
                      className="px-4 py-2 text-xs font-semibold bg-[var(--surface-raised)] text-[var(--accent-gold)] border-2 border-[var(--line)] hover:border-[var(--accent-gold)] cursor-pointer whitespace-nowrap"
                    >
                      Fast Travel
                    </button>
                  )}
                  <button
                    type="button"
                    disabled={!snap.world.canRide}
                    onClick={() => gameEngine.ride()}
                    className="px-4 py-2 text-xs font-semibold bg-[var(--accent)] text-[#16110e] border-2 border-[var(--line)] hover:brightness-110 disabled:opacity-40 cursor-pointer whitespace-nowrap"
                  >
                    Enter {snap.world.selectedCity}
                  </button>
                </div>
              </>
            )}
          </div>
        </div>
      )}

      {/* Clean, Spaced-Out Turn-Based Battle HUD */}
      {!hudHidden && snap.battle && (() => {
        const b = snap.battle;
        const skillKey = snap.ascension ?? snap.baseClass ?? 'sword';
        const skillName = snap.ascension
          ? ASCENSION_MAP[snap.ascension].sk
          : snap.baseClass
          ? CL[snap.baseClass].sk
          : 'Skill';
        const isPlayerTurn = b.turnPhase === 'player_select' && b.activeUnitTeam === 'p';
        const hasShield = (b.bossMaxShield || 0) > 0;
        const bossWeaknesses = b.bossWeaknesses || [];
        const secondaryItemsCount =
          snap.player.horn + snap.player.tonic + snap.player.fireFlask + snap.player.hasteDraught;
        const readySkillCount = ([0, 1, 2] as const).filter(
          (i) => snap.equippedSkills[i] && (b.skillTurnCds[i] || 0) <= 0
        ).length;
        const showSkillsTray = battleSkillsOpen || b.playerSubMode === 'skill';

        return (
          <>
            {/* Island 1: Top-Center Turn Order Queue & Target Weakness Strip */}
            <div className="pointer-events-none fixed top-14 sm:top-3 left-1/2 -translate-x-1/2 z-20 flex flex-col items-center gap-2 max-w-[min(640px,calc(100vw-2rem))]">
              <div className="bg-[#110c10]/94 border-2 border-[var(--line)] px-4 py-2 shadow-xl flex flex-wrap items-center justify-center gap-x-4 gap-y-1 text-xs font-mono-num">
                <span className="font-semibold text-[var(--accent-gold)]">
                  Round {b.turnRound} ·{' '}
                  {b.isSparring
                    ? `Sparring (${Math.ceil(b.sparringTimer || 0)}s)`
                    : b.towerFloor
                    ? `Abyssal Tower F${b.towerFloor}`
                    : b.isBastionDefense
                    ? 'Bastion Siege'
                    : b.dungeonWaveInfo
                    ? `${b.dungeonWaveInfo.name} W${b.dungeonWaveInfo.wave}/${b.dungeonWaveInfo.total}`
                    : b.bossName}
                </span>

                <span
                  className={`font-semibold ${
                    b.turnPhase === 'enemy_turn' ? 'text-rose-300' : 'text-amber-200'
                  }`}
                >
                  {b.turnPhase === 'enemy_turn'
                    ? 'Enemy Turn'
                    : b.turnPhase === 'animating'
                    ? 'Resolving...'
                    : `${b.activeUnitName}'s Turn`}
                </span>

                {hasShield && (
                  <div className="flex items-center gap-2">
                    <span className={`text-[11px] font-semibold ${b.bossStaggered ? 'text-amber-300' : 'text-[var(--ink-muted)]'}`}>
                      {b.bossStaggered ? 'BROKEN!' : `Shield ${b.bossShield ?? 0}/${b.bossMaxShield}`}
                    </span>
                    <div className="flex items-center gap-0.5">
                      {Array.from({ length: Math.min(8, b.bossMaxShield || 0) }).map((_, idx) => (
                        <span
                          key={idx}
                          className={`w-2.5 h-2 border ${
                            idx < (b.bossShield || 0)
                              ? 'bg-amber-300 border-amber-500'
                              : 'bg-[#191216] border-[#422f35]'
                          }`}
                        />
                      ))}
                    </div>
                  </div>
                )}

                {bossWeaknesses.length > 0 && (
                  <div className="flex items-center gap-1">
                    <span className="text-[10px] text-[var(--ink-muted)]">Weak</span>
                    {bossWeaknesses.map((w) => {
                      const el = ELEMENTS_META[w];
                      if (!el) return null;
                      return (
                        <span
                          key={w}
                          title={el.name}
                          style={{ backgroundColor: el.color, color: '#110c0e' }}
                          className="px-1 py-0.5 text-[9px] font-bold leading-none"
                        >
                          {el.name.slice(0, 3).toUpperCase()}
                        </span>
                      );
                    })}
                  </div>
                )}

                {b.targetIntent && !b.bossStaggered && (
                  <span className="text-[11px] text-rose-300 font-semibold">
                    Intent: {b.targetIntent}
                  </span>
                )}

                {b.bossEnraged && (
                  <span className="px-1.5 py-0.5 text-[10px] font-bold bg-[#3c0f15] text-rose-200 border border-rose-400">
                    ENRAGED!
                  </span>
                )}
                {b.skillConnectReady && (
                  <span className="px-1.5 py-0.5 text-[10px] font-bold bg-[#0c2d3a] text-cyan-200 border border-cyan-400">
                    CONNECT +20%
                  </span>
                )}

                {b.wavePendingCount > 0 && (
                  <span className="text-[11px] text-amber-300 font-semibold">+{b.wavePendingCount} Wave</span>
                )}
                {b.warCryTimer > 0 && (
                  <span className="text-[11px] text-rose-300">Cry {b.warCryTimer}t</span>
                )}
                {b.hornTimer > 0 && (
                  <span className="text-[11px] text-amber-300">Horn {b.hornTimer}t</span>
                )}
              </div>

              {/* Turn Order Bar */}
              {b.turnQueue.length > 0 && (
                <div className="flex items-center justify-center gap-1.5 flex-wrap">
                  {b.turnQueue.slice(0, 7).map((q, idx) => {
                    const isFirst = idx === 0;
                    const shortName = q.name.split(' ')[0].slice(0, 8);
                    return (
                      <div
                        key={`${q.id}-${idx}`}
                        className={`px-2.5 py-1 border-2 text-[10px] font-mono-num flex items-center gap-1.5 shadow-md ${
                          isFirst
                            ? 'bg-[#2a1c15] border-[var(--accent-gold)] text-[var(--accent-gold)] font-bold'
                            : q.team === 'p'
                            ? 'bg-[#121614]/94 border-emerald-700/80 text-emerald-200'
                            : 'bg-[#1a1013]/94 border-rose-800/80 text-rose-200'
                        }`}
                      >
                        <span className="truncate">{shortName}</span>
                        {q.staggered ? (
                          <span className="text-[9px] text-amber-300">BRK</span>
                        ) : q.intent ? (
                          <span className="text-[9px] text-rose-300">!</span>
                        ) : null}
                      </div>
                    );
                  })}
                </div>
              )}
            </div>

            {/* Island 2: Bottom-Left Spacious Turn-Based Command Deck */}
            <div className="absolute bottom-4 left-4 z-20 max-w-[min(590px,calc(100vw-2rem))] bg-[#110c10]/95 border-2 border-[var(--line)] p-3.5 space-y-3 shadow-2xl">
              {/* Active Unit & Rally Status Header */}
              <div className="flex flex-wrap items-center justify-between gap-3 text-xs font-mono-num">
                <div className="flex items-center gap-2.5">
                  <span className="font-semibold text-[var(--accent-gold)]">{b.activeUnitName}</span>
                  <span className="text-[11px] text-[var(--ink-muted)]">
                    {!isPlayerTurn
                      ? b.turnPhase === 'enemy_turn'
                        ? 'Enemy acting...'
                        : 'Resolving...'
                      : b.playerSubMode === 'move'
                      ? 'Pick a blue tile to Move'
                      : b.playerSubMode === 'attack'
                      ? 'Pick a foe in range'
                      : b.playerSubMode === 'skill'
                      ? 'Pick target for skill'
                      : b.turnMoved
                      ? 'Moved · Pick action'
                      : 'Ready to Move & Act'}
                  </span>
                  {isPlayerTurn && b.playerSubMode !== 'command' && (
                    <button
                      type="button"
                      onClick={() => gameEngine.battleAction('mode_command')}
                      className="px-2 py-0.5 text-[10px] font-semibold bg-[#24181a] text-amber-200 border border-[var(--line)] hover:border-[var(--accent-gold)] cursor-pointer"
                    >
                      Cancel
                    </button>
                  )}
                </div>

                {/* Rally Pips (0-4) & Class Ultimate Overdrive */}
                <div className="flex flex-wrap items-center gap-3">
                  <div
                    className="flex items-center gap-1.5"
                    title="Rally Pips: Guard or War Cry to build. 2+ empowers Strike (+35% DMG & +1 Shield break)."
                  >
                    <span className={`text-[11px] font-semibold ${b.rallyPips >= 2 ? 'text-amber-300' : 'text-[var(--ink-muted)]'}`}>
                      Rally {b.rallyPips}/4
                    </span>
                    <div className="flex items-center gap-1">
                      {[0, 1, 2, 3].map((pipIdx) => (
                        <span
                          key={pipIdx}
                          className={`w-2.5 h-2.5 border ${
                            pipIdx < b.rallyPips
                              ? 'bg-[var(--accent-gold)] border-amber-200'
                              : 'bg-[#191216] border-[#422f35]'
                          }`}
                        />
                      ))}
                    </div>
                  </div>

                  {(() => {
                    const ultPct = Math.min(100, Math.max(0, Math.round(b.ultCharge ?? snap.ultCharge)));
                    const ultReady = ultPct >= 100;
                    return (
                      <button
                        type="button"
                        disabled={!isPlayerTurn || !ultReady}
                        onClick={() => gameEngine.battleAction('ultimate')}
                        title={`${snap.ultimateDef.name} (U) — ${snap.ultimateDef.subtitle}`}
                        style={{ borderColor: ultReady ? snap.ultimateDef.color : undefined }}
                        className={`flex items-center gap-2 px-2.5 py-1 text-[11px] font-mono-num border cursor-pointer disabled:opacity-65 ${
                          ultReady
                            ? 'bg-[#2a1530] text-white font-bold hover:brightness-115'
                            : 'bg-[#151015] text-[var(--ink-muted)] border-[var(--line)]'
                        }`}
                      >
                        <span style={{ color: ultReady ? snap.ultimateDef.color : undefined }}>
                          {ultReady ? `${snap.ultimateDef.name.split(' ')[0]} · U` : `ULT ${ultPct}%`}
                        </span>
                        <div className="w-16 h-1.5 bg-[#0b080c] border border-[var(--line)]">
                          <div
                            className="h-full transition-all duration-150"
                            style={{ width: `${ultPct}%`, backgroundColor: snap.ultimateDef.color }}
                          />
                        </div>
                      </button>
                    );
                  })()}
                </div>
              </div>

              {/* Expandable Elemental & Commander Skills Tray */}
              {showSkillsTray && (
                <div className="flex flex-wrap items-center gap-2.5 pt-2 border-t border-[var(--line)]/60">
                  {([0, 1, 2] as const).map((slotIdx) => {
                    const sid = snap.equippedSkills[slotIdx];
                    const sk = sid ? ELEMENTAL_SKILL_MAP[sid] : undefined;
                    if (!sk) return null;
                    const turnCd = b.skillTurnCds[slotIdx] || 0;
                    const elMeta = ELEMENTS_META[sk.element];
                    const isTargeting = b.playerSubMode === 'skill' && b.pendingSkillSlot === slotIdx;
                    return (
                      <button
                        key={slotIdx}
                        type="button"
                        disabled={!isPlayerTurn || turnCd > 0}
                        onClick={() => gameEngine.battleAction(`skill_${slotIdx}` as 'skill_0' | 'skill_1' | 'skill_2')}
                        title={`${sk.name} [${slotIdx + 1}] (${elMeta.name}): ${sk.shortDesc}`}
                        style={{ borderColor: isTargeting ? '#ffffff' : turnCd <= 0 ? elMeta.color : undefined }}
                        className={`inline-flex items-center gap-2 px-3 py-2 text-xs font-semibold border cursor-pointer whitespace-nowrap font-mono-num disabled:opacity-50 ${
                          isTargeting ? 'bg-[#362419] text-white' : 'bg-[#1d1414] text-[var(--ink)] hover:brightness-110'
                        }`}
                      >
                        <ClassSkillPixelIcon classKey={sk.id} size={18} bare />
                        <span>
                          {turnCd > 0 ? `${turnCd}t` : `${sk.name.split(' ')[0]} · ${slotIdx + 1}`}
                        </span>
                      </button>
                    );
                  })}

                  <button
                    type="button"
                    disabled={!isPlayerTurn || b.tacticalTurnCd > 0}
                    onClick={() => gameEngine.battleAction('tactical')}
                    title={`${skillName} Tactical: ${b.tacticalName} (E) — ${b.tacticalDesc}`}
                    className={`inline-flex items-center gap-1.5 px-3 py-2 text-xs font-semibold border cursor-pointer whitespace-nowrap font-mono-num disabled:opacity-50 ${
                      b.tacticalTurnCd <= 0
                        ? 'bg-[#18293b] text-sky-100 border-sky-400 hover:brightness-110'
                        : 'bg-[#171115] text-[var(--ink-muted)] border-[var(--line)]'
                    }`}
                  >
                    <ClassSkillPixelIcon classKey={skillKey} size={16} bare />
                    <span>{b.tacticalTurnCd > 0 ? `${b.tacticalTurnCd}t` : `${b.tacticalName.split(' ')[0]} · E`}</span>
                  </button>

                  <button
                    type="button"
                    disabled={!isPlayerTurn || b.warCryTurnCd > 0}
                    onClick={() => gameEngine.battleAction('warcry')}
                    title="Commander War Cry (Y): +22% ATK, +8% HP & +1 Rally Pip"
                    className={`inline-flex items-center gap-1.5 px-3 py-2 text-xs font-semibold border cursor-pointer whitespace-nowrap font-mono-num disabled:opacity-50 ${
                      b.warCryTurnCd <= 0
                        ? 'bg-[#631c27] text-amber-100 border-rose-400 hover:brightness-110'
                        : 'bg-[#171115] text-[var(--ink-muted)] border-[var(--line)]'
                    }`}
                  >
                    <DecisionPixelIcon icon="warcry" size={16} bare />
                    <span>{b.warCryTurnCd > 0 ? `${b.warCryTurnCd}t` : 'War Cry · Y'}</span>
                  </button>
                </div>
              )}

              {/* Primary 5-Command Row (Generous Spacing) */}
              <div className="relative flex flex-wrap items-center gap-2.5 pt-2 border-t border-[var(--line)]/60">
                <button
                  type="button"
                  disabled={!isPlayerTurn}
                  onClick={() => gameEngine.battleAction('attack')}
                  title="Basic Strike (A) — Moves into range if needed; uses 2 Rally Pips for Empowered Strike"
                  className="inline-flex items-center gap-2 px-3.5 py-2 text-xs font-semibold bg-[#7a251d] text-amber-100 border-2 border-[#c95343] hover:brightness-110 disabled:opacity-45 cursor-pointer whitespace-nowrap font-mono-num"
                >
                  <DecisionPixelIcon icon="attack" size={16} bare />
                  <span>Attack · A</span>
                </button>

                <button
                  type="button"
                  onClick={() => {
                    setBattleItemsOpen(false);
                    setBattleSkillsOpen((prev) => !prev);
                  }}
                  title="Elemental & Commander Skills (K or 1 / 2 / 3)"
                  className={`inline-flex items-center gap-2 px-3.5 py-2 text-xs font-semibold border-2 cursor-pointer whitespace-nowrap font-mono-num ${
                    showSkillsTray
                      ? 'bg-[#2a1f16] border-[var(--accent-gold)] text-[var(--accent-gold)]'
                      : 'bg-[var(--surface-raised)] border-[var(--line)] text-[var(--ink)] hover:border-[var(--accent-gold)]'
                  }`}
                >
                  <ClassSkillPixelIcon classKey={skillKey} size={16} bare />
                  <span>Skills ({readySkillCount})</span>
                </button>

                <button
                  type="button"
                  disabled={!isPlayerTurn || b.turnMoved}
                  onClick={() => gameEngine.battleAction('mode_move')}
                  title="Move Squad to a highlighted blue tile (M)"
                  className={`inline-flex items-center gap-2 px-3.5 py-2 text-xs font-semibold border-2 cursor-pointer whitespace-nowrap font-mono-num disabled:opacity-45 ${
                    b.playerSubMode === 'move'
                      ? 'bg-[#1a3e5e] border-sky-300 text-white'
                      : 'bg-[var(--surface-raised)] border-[var(--line)] text-[var(--ink)] hover:border-sky-400'
                  }`}
                >
                  <span>{b.turnMoved ? 'Moved' : 'Move · M'}</span>
                </button>

                <button
                  type="button"
                  disabled={!isPlayerTurn}
                  onClick={() => gameEngine.battleAction('guard')}
                  title="Guard Stance (G): +40% DEF until next turn & +1 Rally Pip"
                  className="inline-flex items-center gap-2 px-3.5 py-2 text-xs font-semibold bg-[#182c42] text-sky-100 border-2 border-sky-500/70 hover:brightness-110 disabled:opacity-45 cursor-pointer whitespace-nowrap font-mono-num"
                >
                  <DecisionPixelIcon icon="defense" size={16} bare />
                  <span>Guard · G</span>
                </button>

                <button
                  type="button"
                  disabled={!isPlayerTurn || b.switchTurnCd > 0}
                  onClick={() => gameEngine.battleAction('switch')}
                  title="Crossing Switch! (Q) — Swap position with an ally, strike across the crossing line, and empower your next Skill (+20% DMG)"
                  className={`inline-flex items-center gap-2 px-3.5 py-2 text-xs font-bold border-2 cursor-pointer whitespace-nowrap font-mono-num disabled:opacity-45 ${
                    b.switchTurnCd <= 0
                      ? 'bg-[#0f2f3c] text-cyan-100 border-cyan-400 hover:brightness-115'
                      : 'bg-[#171115] text-[var(--ink-muted)] border-[var(--line)]'
                  }`}
                >
                  <span>{b.switchTurnCd > 0 ? `Switch ${b.switchTurnCd}t` : 'SWITCH! · Q'}</span>
                </button>

                <button
                  type="button"
                  onClick={() => setBattleItemsOpen((prev) => !prev)}
                  title="Field Potions, Flasks & Tonics"
                  className={`inline-flex items-center gap-2 px-3.5 py-2 text-xs font-semibold border-2 cursor-pointer whitespace-nowrap font-mono-num ${
                    battleItemsOpen
                      ? 'bg-[#2a1f16] border-[var(--accent-gold)] text-[var(--accent-gold)]'
                      : 'bg-[var(--surface-raised)] border-[var(--line)] text-[var(--ink)] hover:border-[var(--accent-gold)]'
                  }`}
                >
                  <DecisionPixelIcon icon="bag" size={16} bare />
                  <span>Item ({snap.player.pot + secondaryItemsCount})</span>
                </button>

                {battleItemsOpen && (
                  <div className="absolute bottom-full left-0 mb-2.5 bg-[#120d11]/98 border-2 border-[var(--accent-gold)] p-3 shadow-2xl flex flex-wrap items-center gap-2.5 z-30">
                    <button
                      type="button"
                      disabled={!isPlayerTurn || snap.player.pot <= 0}
                      onClick={() => {
                        gameEngine.battleAction('pot');
                        setBattleItemsOpen(false);
                      }}
                      title="Drink Field Potion (P)"
                      className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-semibold bg-emerald-800 text-white border border-[var(--line)] hover:brightness-110 disabled:opacity-40 cursor-pointer whitespace-nowrap font-mono-num"
                    >
                      <DecisionPixelIcon icon="potion" size={16} bare />
                      <span>Potion {snap.player.pot} · P</span>
                    </button>
                    <button
                      type="button"
                      disabled={!isPlayerTurn || snap.player.fireFlask <= 0}
                      onClick={() => {
                        gameEngine.battleAction('fire_flask');
                        setBattleItemsOpen(false);
                      }}
                      title="Throw Fire Flask (B) — Breaks Fire Shields & Purifies Bones"
                      className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-semibold bg-[#7c2918] text-amber-100 border border-[#ff7847]/80 hover:brightness-110 disabled:opacity-40 cursor-pointer whitespace-nowrap font-mono-num"
                    >
                      <DecisionPixelIcon icon="fire_flask" size={16} bare />
                      <span>Fire {snap.player.fireFlask} · B</span>
                    </button>
                    <button
                      type="button"
                      disabled={!isPlayerTurn || snap.player.horn <= 0}
                      onClick={() => {
                        gameEngine.battleAction('horn');
                        setBattleItemsOpen(false);
                      }}
                      title="Sound War Horn +25% ATK & +1 Rally (O)"
                      className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-semibold bg-amber-800 text-white border border-[var(--line)] hover:brightness-110 disabled:opacity-40 cursor-pointer whitespace-nowrap font-mono-num"
                    >
                      <DecisionPixelIcon icon="banner" size={16} bare />
                      <span>Horn {snap.player.horn} · O</span>
                    </button>
                    <button
                      type="button"
                      disabled={!isPlayerTurn || snap.player.tonic <= 0}
                      onClick={() => {
                        gameEngine.battleAction('tonic');
                        setBattleItemsOpen(false);
                      }}
                      title="Drink Purify Tonic +24 HP & -1t Skill CD (T)"
                      className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-semibold bg-sky-800 text-white border border-[var(--line)] hover:brightness-110 disabled:opacity-40 cursor-pointer whitespace-nowrap font-mono-num"
                    >
                      <DecisionPixelIcon icon="tonic" size={16} bare />
                      <span>Tonic {snap.player.tonic} · T</span>
                    </button>
                    <button
                      type="button"
                      disabled={!isPlayerTurn || snap.player.hasteDraught <= 0}
                      onClick={() => {
                        gameEngine.battleAction('haste_draught');
                        setBattleItemsOpen(false);
                      }}
                      title="Drink Haste Draught (R) — Resets Skill Cooldowns + 1 Rally"
                      className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-semibold bg-amber-700 text-amber-100 border border-amber-300/80 hover:brightness-110 disabled:opacity-40 cursor-pointer whitespace-nowrap font-mono-num"
                    >
                      <DecisionPixelIcon icon="haste_draught" size={16} bare />
                      <span>Haste {snap.player.hasteDraught} · R</span>
                    </button>
                  </div>
                )}
              </div>
            </div>

            {/* Island 3: Bottom-Right Turn & Speed Utility Controls */}
            <div className="absolute bottom-4 right-4 z-20 bg-[#110c10]/95 border-2 border-[var(--line)] p-3 shadow-2xl flex flex-wrap items-center justify-end gap-2.5">
              <button
                type="button"
                onClick={() => gameEngine.battleAction('auto')}
                title={`Auto-Battle (Z) — ${b.autoBattle ? 'ON' : 'OFF'}`}
                className={`inline-flex items-center gap-1.5 px-3 py-2 text-xs font-semibold border cursor-pointer whitespace-nowrap transition-colors ${
                  b.autoBattle
                    ? 'bg-emerald-700 text-white border-emerald-300'
                    : 'bg-[var(--surface-raised)] text-[var(--ink)] border-[var(--line)] hover:border-[var(--accent-gold)]'
                }`}
              >
                <DecisionPixelIcon icon="auto" size={16} bare />
                <span>Auto · Z</span>
              </button>

              {b.autoBattle && (
                <button
                  type="button"
                  onClick={() => gameEngine.battleAction('hold_skill')}
                  title="Hold Hero Skills for manual cast"
                  className={`inline-flex items-center gap-1.5 px-3 py-2 text-xs font-semibold border cursor-pointer whitespace-nowrap ${
                    b.holdSkill
                      ? 'bg-amber-700 text-white border-amber-300'
                      : 'bg-[var(--surface-raised)] text-[var(--ink-muted)] border-[var(--line)] hover:text-[var(--ink)]'
                  }`}
                >
                  <DecisionPixelIcon icon="hold" size={16} bare />
                  <span className="hidden sm:inline">{b.holdSkill ? 'Held' : 'Hold'}</span>
                </button>
              )}

              <button
                type="button"
                onClick={() => gameEngine.battleAction('speed')}
                title="Battle Speed 1x / 2x / 3x (X)"
                className={`inline-flex items-center gap-1.5 px-3 py-2 text-xs font-bold font-mono-num border cursor-pointer whitespace-nowrap ${
                  b.speed > 1
                    ? 'bg-[var(--accent-gold)] text-[#16110e] border-[var(--line)]'
                    : 'bg-[var(--surface-raised)] text-[var(--ink)] border-[var(--line)] hover:border-[var(--accent-gold)]'
                }`}
              >
                <DecisionPixelIcon icon="speed" size={16} bare />
                <span>{b.speed}×</span>
              </button>

              <button
                type="button"
                disabled={!isPlayerTurn}
                onClick={() => gameEngine.battleAction('end_turn')}
                title="Pass remaining action to the next unit in Turn Order (Space)"
                className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-bold bg-[var(--accent-gold)] text-[#16110e] border-2 border-amber-200 hover:brightness-110 disabled:opacity-40 cursor-pointer whitespace-nowrap font-mono-num"
              >
                <span>End Turn · Spc</span>
              </button>

              <button
                type="button"
                onClick={() => gameEngine.battleAction('pause')}
                title="Pause / Resume (Enter)"
                className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-semibold bg-[var(--surface-raised)] text-[var(--ink)] border border-[var(--line)] hover:border-[var(--accent-gold)] cursor-pointer whitespace-nowrap"
              >
                <DecisionPixelIcon icon="pause" size={16} bare />
                <span className="hidden md:inline">{b.paused ? 'Resume' : 'Pause'}</span>
              </button>

              <button
                type="button"
                onClick={() => gameEngine.battleAction('retreat')}
                title={b.isSparring ? 'End Sparring Drill (Backspace)' : 'Retreat from Battle (Backspace)'}
                className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium bg-[var(--surface-raised)] text-red-300 border border-[var(--line)] hover:border-red-400 cursor-pointer whitespace-nowrap"
              >
                <DecisionPixelIcon icon="retreat" size={16} bare />
                <span className="hidden md:inline">{b.isSparring ? 'End' : 'Flee'}</span>
              </button>
            </div>
          </>
        );
      })()}

      {/* Framed Right Drawer Overlay (Quests / Gear / Army / Codex) */}
      {activeDrawer && (
        <aside className="fixed top-16 right-3 bottom-3 w-[min(470px,calc(100vw-1.5rem))] z-40 bg-[#181316]/96 border-2 border-[var(--accent-gold)] shadow-2xl flex flex-col">
          <div className="flex items-center justify-between gap-2 px-4 py-2.5 border-b border-[var(--line)] bg-[#141012] shrink-0">
            <div className="flex items-center gap-2 min-w-0">
              <DecisionPixelIcon icon={DRAWER_META[activeDrawer].icon} size={22} />
              <h2 className="font-pixel text-[11px] text-[var(--accent-gold)] truncate">
                {DRAWER_META[activeDrawer].title}
              </h2>
            </div>
            <div className="flex items-center gap-1.5 shrink-0">
              {(['quests', 'gear', 'army', 'codex'] as DrawerTab[]).map((k) => (
                <button
                  key={k}
                  type="button"
                  onClick={() => setActiveDrawer(k)}
                  className={`px-2 py-0.5 text-[10px] font-semibold border cursor-pointer capitalize ${
                    activeDrawer === k
                      ? 'bg-[var(--accent-gold)] text-[#16110e] border-[var(--line)]'
                      : 'bg-[var(--surface-raised)] text-[var(--ink-muted)] border-[var(--line)] hover:text-[var(--ink)]'
                  }`}
                >
                  {k}
                </button>
              ))}
              <button
                type="button"
                onClick={() => {
                  if (snap.shopKey) gameEngine.closeShop();
                  setActiveDrawer(null);
                }}
                className="ml-1 px-2.5 py-0.5 text-[11px] font-semibold bg-[var(--surface-raised)] text-[var(--ink)] border border-[var(--line)] hover:border-[var(--accent-gold)] cursor-pointer"
              >
                Close (Esc)
              </button>
            </div>
          </div>
          <div className="flex-1 overflow-y-auto p-4">
            {activeDrawer === 'quests' && <QuestPanel snap={snap} />}
            {activeDrawer === 'gear' && <GearPanel snap={snap} />}
            {activeDrawer === 'army' && <ArmyPanel snap={snap} />}
            {activeDrawer === 'codex' && <CodexPanel snap={snap} />}
          </div>
        </aside>
      )}

      {/* Strategic Kingdom Settlement Modal (Hamlets, Villages & Estates) */}
      {selectedSiteModal && (
        <div
          className="fixed inset-0 z-40 bg-[#0b080a]/65 flex items-center justify-center p-4"
          onClick={() => gameEngine.closeSiteModal()}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="max-w-lg w-full bg-[#181316]/98 pixel-frame p-4 border-2 border-[var(--accent-gold)] space-y-3 shadow-2xl"
          >
            <div className="flex items-center justify-between gap-2 border-b border-[var(--line)] pb-2">
              <div className="flex items-center gap-2 min-w-0">
                {selectedSiteModal.outerBurning ? (
                  <LevelShieldBadge level={0} tone="skull" size="sm" label="Burning Chaos Siege" />
                ) : (
                  <LevelShieldBadge level={selectedSiteModal.lv} tone="even" size="sm" />
                )}
                <div>
                  <h2 className="font-pixel text-xs text-[var(--accent-gold)]">{selectedSiteModal.name}</h2>
                  <div className="text-[11px] text-[var(--ink-muted)] capitalize">
                    {selectedSiteModal.kind} · {selectedSiteModal.faction} ·{' '}
                    {selectedSiteModal.outerBurning ? 'Burning Siege (Future Chapter)' : `Status: ${selectedSiteModal.status}`}
                  </div>
                </div>
              </div>
              <button
                type="button"
                onClick={() => gameEngine.closeSiteModal()}
                className="px-2.5 py-1 text-[11px] bg-[var(--surface-raised)] border border-[var(--line)] text-[var(--ink)] cursor-pointer"
              >
                Close (Esc)
              </button>
            </div>

            <p className="text-xs text-[var(--ink)] leading-relaxed">{selectedSiteModal.desc}</p>

            {selectedSiteModal.outerBurning ? (
              <div className="p-2.5 text-xs text-red-200 bg-red-950/60 border border-red-500/70">
                Burning under Chaos Trinity siege beyond Chapter 1. Liberate the Prologue &amp; Aqualis Harbor first!
              </div>
            ) : (
              <>
                <div className="grid grid-cols-2 gap-2 text-xs bg-[#130f12] border border-[var(--line)] p-2.5 font-mono-num">
                  <div>
                    <div className="text-[10px] text-[var(--ink-muted)]">Company vs Recommended</div>
                    <div className={snap.companyPwr >= selectedSiteModal.recPwr ? 'text-emerald-400 font-semibold' : 'text-amber-300 font-semibold'}>
                      {snap.companyPwr} / {selectedSiteModal.recPwr} PWR
                    </div>
                  </div>
                  <div>
                    <div className="text-[10px] text-[var(--ink-muted)]">Allied Daily Tribute</div>
                    <div className="flex items-center gap-2 text-[var(--accent-gold)] font-semibold">
                      <span className="inline-flex items-center gap-1">
                        <DecisionPixelIcon icon="gold" size={13} bare />+{selectedSiteModal.dailyGold}
                      </span>
                      <span className="inline-flex items-center gap-1">
                        <DecisionPixelIcon icon="ration" size={13} bare />+{selectedSiteModal.dailySup}
                      </span>
                    </div>
                  </div>
                </div>

                {selectedSiteModal.status === 'allied' ? (
                  <div className="p-2.5 text-xs text-emerald-300 bg-[#141f18] border border-emerald-700/70">
                    Allied Settlement — yielding daily Gold &amp; War Rations. Enemy factions may counter-attack as days pass.
                  </div>
                ) : (
                  <div className="flex flex-wrap justify-end gap-2 pt-1">
                    <button
                      type="button"
                      onClick={() => gameEngine.commandStrategicSite(selectedSiteModal.idx, 'assault')}
                      className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold bg-[var(--surface-raised)] text-[var(--accent-gold)] border border-[var(--accent-gold)] hover:brightness-110 cursor-pointer"
                    >
                      <span>Dispatch Troops</span>
                      <DecisionPixelIcon icon="ration" size={13} bare />
                      <span>{Math.max(3, Math.round(selectedSiteModal.lv * 0.6))}</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => gameEngine.commandStrategicSite(selectedSiteModal.idx, 'battle')}
                      className="px-4 py-2 text-xs font-semibold bg-[var(--accent)] text-[#16110e] border border-[var(--line)] hover:brightness-110 cursor-pointer"
                    >
                      Lead 3D Battle
                    </button>
                  </div>
                )}
              </>
            )}
          </div>
        </div>
      )}

      {/* Chapter 1 100-Floor Abyssal Tower Modal */}
      {snap.towerModalOpen && (
        <div
          className="fixed inset-0 z-40 bg-[#0b080a]/70 flex items-center justify-center p-4"
          onClick={() => gameEngine.closeTowerModal()}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="max-w-2xl w-full max-h-[88vh] overflow-y-auto bg-[#161218]/98 pixel-frame p-4 border-2 border-purple-400 space-y-3 shadow-2xl"
          >
            <div className="flex items-center justify-between gap-2 border-b border-[var(--line)] pb-2">
              <div>
                <h2 className="font-pixel text-xs sm:text-sm text-purple-300">
                  Abyssal Tower · Chapter 1 Endless Trial
                </h2>
                <p className="text-[11px] text-[var(--ink-muted)] mt-0.5">
                  Cleared {snap.towerClearedMax}/100 Floors · Resources, Seals & Catalysts Only (Zero Gear Drops)
                </p>
              </div>
              <button
                type="button"
                onClick={() => gameEngine.closeTowerModal()}
                className="px-2.5 py-1 text-[11px] bg-[var(--surface-raised)] border border-[var(--line)] text-[var(--ink)] cursor-pointer"
              >
                Close (Esc)
              </button>
            </div>

            {/* Floor Selector */}
            <div className="bg-[#110e14] border border-[var(--line)] p-3 space-y-2.5">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => setTowerFloorPick((f) => Math.max(1, f - 10))}
                    className="px-2 py-1 text-xs font-mono-num bg-[var(--surface-raised)] border border-[var(--line)] cursor-pointer"
                  >
                    −10
                  </button>
                  <button
                    type="button"
                    onClick={() => setTowerFloorPick((f) => Math.max(1, f - 1))}
                    className="px-2 py-1 text-xs font-mono-num bg-[var(--surface-raised)] border border-[var(--line)] cursor-pointer"
                  >
                    −1
                  </button>
                  <span className="px-3 py-1 text-xs font-pixel text-purple-200 bg-[#1e1726] border border-purple-500/60">
                    Floor {towerCfg.floor}
                  </span>
                  <button
                    type="button"
                    onClick={() => setTowerFloorPick((f) => Math.min(maxTowerEnterable, f + 1))}
                    className="px-2 py-1 text-xs font-mono-num bg-[var(--surface-raised)] border border-[var(--line)] cursor-pointer"
                  >
                    +1
                  </button>
                  <button
                    type="button"
                    onClick={() => setTowerFloorPick((f) => Math.min(maxTowerEnterable, f + 10))}
                    className="px-2 py-1 text-xs font-mono-num bg-[var(--surface-raised)] border border-[var(--line)] cursor-pointer"
                  >
                    +10
                  </button>
                </div>

                <label className="flex items-center gap-2 text-xs text-[var(--ink)] cursor-pointer">
                  <input
                    type="checkbox"
                    checked={snap.towerAutoClimb}
                    onChange={() => gameEngine.toggleTowerAutoClimb()}
                  />
                  <span>Auto-Climb Next Floor</span>
                </label>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-2 text-xs pt-1 border-t border-[var(--line)]/60">
                <div>
                  <span className="font-semibold text-[var(--accent-gold)]">{towerCfg.title}</span>
                  {towerCfg.isBoss && (
                    <span className="ml-2 px-1.5 py-0.5 text-[10px] bg-rose-900/70 text-rose-200 border border-rose-500/70">
                      10th Floor Boss + Echo
                    </span>
                  )}
                </div>
                <span className="font-mono-num text-[11px] text-[var(--ink-muted)]">
                  Lv {towerCfg.lv} · Rec PWR {towerCfg.recPwr}
                </span>
              </div>

              <div className="flex flex-wrap items-center gap-2.5 text-[11px] font-mono-num text-emerald-300">
                <span>Rewards:</span>
                <span className="inline-flex items-center gap-1">
                  <DecisionPixelIcon icon="gold" size={13} bare />+{towerCfg.rewards.gold}
                </span>
                <span className="inline-flex items-center gap-1">
                  <DecisionPixelIcon icon="ration" size={13} bare />+{towerCfg.rewards.sup}
                </span>
                <span className="inline-flex items-center gap-1">
                  <DecisionPixelIcon icon="timber" size={13} bare />+{towerCfg.rewards.timber}
                </span>
                <span className="inline-flex items-center gap-1">
                  <DecisionPixelIcon icon="ore" size={13} bare />+{towerCfg.rewards.ore}
                </span>
                <span className="inline-flex items-center gap-1">
                  <DecisionPixelIcon icon="seal" size={13} bare />+{towerCfg.rewards.seals}
                </span>
                {towerCfg.rewards.catalyst > 0 && (
                  <span className="inline-flex items-center gap-1 text-purple-300">
                    <DecisionPixelIcon icon="catalyst" size={13} bare />+1 Catalyst
                  </span>
                )}
              </div>

              <div className="flex flex-wrap items-center gap-2 pt-1">
                <button
                  type="button"
                  onClick={() => gameEngine.enterTowerFloor(towerCfg.floor)}
                  className="px-4 py-1.5 text-xs font-semibold bg-purple-600 text-white border border-purple-300 hover:brightness-110 cursor-pointer"
                >
                  Challenge Floor {towerCfg.floor}
                </button>
                {snap.towerClearedMax > 0 && (
                  <button
                    type="button"
                    disabled={snap.player.sup < 5}
                    onClick={() => gameEngine.fastClearTower(Math.min(snap.towerClearedMax, towerCfg.floor))}
                    className="inline-flex items-center gap-1.5 px-3.5 py-1.5 text-xs font-semibold bg-[var(--surface-raised)] text-[var(--accent-gold)] border border-[var(--accent-gold)] hover:brightness-110 disabled:opacity-45 cursor-pointer font-mono-num"
                  >
                    <span>Fast Clear F{Math.min(snap.towerClearedMax, towerCfg.floor)}</span>
                    <DecisionPixelIcon icon="ration" size={13} bare />
                    <span>5</span>
                  </button>
                )}
              </div>
            </div>

            {/* Always-Visible Resource Drop Preview with Pixel Icons */}
            <div className="space-y-1.5">
              <div className="text-[10px] uppercase tracking-wider text-[var(--ink-muted)]">
                Tower Resource Pool (All Icons Visible)
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-1.5">
                {TOWER_RESOURCE_PREVIEW.map((entry) => (
                  <div
                    key={entry.label}
                    className="flex items-center gap-2 bg-[#120f14] border border-[var(--line)] px-2 py-1.5 text-[11px]"
                  >
                    <LootDropIcon entry={entry} size={22} />
                    <div className="min-w-0 flex-1 truncate text-[var(--ink)]">{entry.label}</div>
                    <span className="font-mono-num text-[10px] text-emerald-400">{entry.chancePct}%</span>
                  </div>
                ))}
              </div>
            </div>

            {/* Unlocked Chaos Trinity Lore Echoes */}
            <div className="space-y-1.5">
              <div className="text-[10px] uppercase tracking-wider text-[var(--ink-muted)]">
                Trinity Whispers ({snap.towerUnlockedEchoes.length}/10 Boss Floors)
              </div>
              <div className="space-y-1 max-h-36 overflow-y-auto pr-1">
                {Object.entries(TOWER_WHISPERS).map(([floorStr, echo]) => {
                  const fl = Number(floorStr);
                  const unlocked = snap.towerUnlockedEchoes.includes(fl);
                  return (
                    <div
                      key={fl}
                      className={`p-2 border text-[11px] ${
                        unlocked ? 'bg-[#19131d] border-purple-500/50 text-[var(--ink)]' : 'bg-[#110e12] border-[var(--line)]/50 text-[var(--ink-muted)]'
                      }`}
                    >
                      <div className="font-semibold text-purple-300">
                        Floor {fl} · {unlocked ? echo.title : 'Sealed Whisper'}
                      </div>
                      <div className="text-[10px] mt-0.5">
                        {unlocked ? echo.line : `Clear Floor ${fl} to uncover this fragment of the Chaos Trinity.`}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* World Landmark Dungeon Entrance Modal */}
      {snap.dungeonModalId && (() => {
        const dng = DUNGEONS.find((d) => d.id === snap.dungeonModalId);
        if (!dng) return null;
        const unlocked = gameEngine.isDungeonUnlocked(dng.id);
        const clears = snap.dungeonClears[dng.id] || 0;
        return (
          <div
            className="fixed inset-0 z-40 bg-[#0b080a]/70 flex items-center justify-center p-4"
            onClick={() => gameEngine.closeDungeonModal()}
          >
            <div
              onClick={(e) => e.stopPropagation()}
              className="max-w-xl w-full max-h-[86vh] overflow-y-auto bg-[#161218]/98 pixel-frame p-4 border-2 border-sky-400 space-y-3 shadow-2xl"
            >
              <div className="flex items-center justify-between gap-2 border-b border-[var(--line)] pb-2">
                <div>
                  <h2 className="font-pixel text-xs sm:text-sm text-sky-300">
                    {dng.name} · {dng.chapter} (T{dng.tier})
                  </h2>
                  <p className="text-[11px] text-[var(--ink-muted)] mt-0.5">
                    3 Waves · Cleared {clears}× · First clear awards Rank XP
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => gameEngine.closeDungeonModal()}
                  className="px-2.5 py-1 text-[11px] bg-[var(--surface-raised)] border border-[var(--line)] text-[var(--ink)] cursor-pointer"
                >
                  Close (Esc)
                </button>
              </div>

              <p className="text-xs text-[var(--ink)] leading-relaxed">{dng.lore}</p>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-[10px] font-mono-num">
                <div className="bg-[#110e14] border border-[var(--line)] p-2 space-y-1.5">
                  <div className="text-[var(--ink)] font-semibold">Normal Drops (Rec {dng.recPwrNormal})</div>
                  <div className="flex flex-wrap gap-1">
                    {dng.dropTableNormal.map((entry) => (
                      <div key={entry.label} className="flex items-center gap-1 px-1.5 py-0.5 bg-[var(--surface-raised)] border border-[var(--line)]">
                        <LootDropIcon entry={entry} size={16} />
                        <span>{entry.label} ({entry.chancePct}%)</span>
                      </div>
                    ))}
                  </div>
                </div>
                <div className="bg-[#110e14] border border-[var(--line)] p-2 space-y-1.5">
                  <div className="text-[var(--accent-gold)] font-semibold">Hard Drops (Rec {dng.recPwrHard})</div>
                  <div className="flex flex-wrap gap-1">
                    {dng.dropTableHard.map((entry) => (
                      <div key={entry.label} className="flex items-center gap-1 px-1.5 py-0.5 bg-[var(--surface-raised)] border border-[var(--line)]">
                        <LootDropIcon entry={entry} size={16} />
                        <span>{entry.label} ({entry.chancePct}%)</span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>

              {unlocked ? (
                <div className="flex flex-wrap items-center justify-end gap-2 pt-1">
                  <button
                    type="button"
                    onClick={() => gameEngine.enterDungeon(dng.id, 'normal')}
                    className="px-3.5 py-1.5 text-xs font-semibold bg-[var(--accent)] text-[#16110e] border border-[var(--line)] hover:brightness-110 cursor-pointer font-mono-num"
                  >
                    Enter Normal (Rec {dng.recPwrNormal})
                  </button>
                  <button
                    type="button"
                    onClick={() => gameEngine.enterDungeon(dng.id, 'hard')}
                    className="px-3.5 py-1.5 text-xs font-semibold bg-[var(--accent-gold)] text-[#16110e] border border-[var(--line)] hover:brightness-110 cursor-pointer font-mono-num"
                  >
                    Enter Hard (Rec {dng.recPwrHard})
                  </button>
                </div>
              ) : (
                <div className="text-xs text-amber-400 pt-1">
                  Locked · {dng.unlockRequirement}
                </div>
              )}
            </div>
          </div>
        );
      })()}

      {/* Pre-Battle Tactical Preview & Danger Warning Modal */}
      {snap.preBattlePreview && (
        <div
          className="fixed inset-0 z-40 bg-[#0b080a]/65 flex items-center justify-center p-4"
          onClick={() => gameEngine.cancelPreBattle()}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className={`max-w-md w-full bg-[#181316]/98 pixel-frame p-4 border-2 space-y-3 shadow-2xl ${
              snap.preBattlePreview.isDanger ? 'border-red-500' : 'border-[var(--accent-gold)]'
            }`}
          >
            {snap.preBattlePreview.isDanger && (
              <div className="flex items-center gap-2.5 bg-red-950/85 border border-red-500/80 px-3 py-2">
                <DecisionPixelIcon icon="warning" size={26} />
                <div className="min-w-0">
                  <div className="font-pixel text-[10px] text-red-300">DANGER · UNDERPOWERED</div>
                  <div className="text-[11px] text-red-100 leading-snug mt-0.5">
                    {snap.preBattlePreview.advice || 'Enemy squad exceeds your current company power.'}
                  </div>
                </div>
              </div>
            )}

            <div>
              <h2
                className={`font-pixel text-xs ${
                  snap.preBattlePreview.isDanger ? 'text-red-300' : 'text-[var(--accent-gold)]'
                }`}
              >
                {snap.preBattlePreview.title}
              </h2>
              <p className="text-xs text-[var(--ink-muted)] mt-0.5">{snap.preBattlePreview.subtitle}</p>
            </div>

            <div className="grid grid-cols-3 gap-2 text-xs font-mono-num bg-[#120e12] border border-[var(--line)] px-3 py-2">
              <div>
                <div className="text-[9px] text-[var(--ink-muted)]">Enemy Lv</div>
                <div className="font-semibold text-[var(--ink)]">{snap.preBattlePreview.enemyLv}</div>
              </div>
              <div>
                <div className="text-[9px] text-[var(--ink-muted)]">Your PWR</div>
                <div
                  className={`font-semibold ${
                    snap.preBattlePreview.isDanger ? 'text-red-400' : 'text-emerald-400'
                  }`}
                >
                  {snap.preBattlePreview.yourPwr ?? snap.companyPwr}
                </div>
              </div>
              <div>
                <div className="text-[9px] text-[var(--ink-muted)]">Rec PWR</div>
                <div className="font-semibold text-[var(--accent-gold)]">{snap.preBattlePreview.recPwr}</div>
              </div>
            </div>

            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={() => gameEngine.cancelPreBattle()}
                className="px-3 py-1.5 text-xs bg-[var(--surface-raised)] border border-[var(--line)] text-[var(--ink)] hover:border-[var(--accent-gold)] cursor-pointer"
              >
                {snap.preBattlePreview.isDanger ? 'Prepare First' : 'Cancel'}
              </button>
              <button
                type="button"
                onClick={() => gameEngine.confirmPreBattle()}
                className={`px-4 py-1.5 text-xs font-semibold border cursor-pointer ${
                  snap.preBattlePreview.isDanger
                    ? 'bg-red-700 text-white border-red-300 hover:brightness-110'
                    : 'bg-[var(--accent-gold)] text-[#16110e] border-[var(--line)] hover:brightness-110'
                }`}
              >
                {snap.preBattlePreview.isDanger ? 'Charge Anyway' : 'Deploy Now'}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Active NPC / Landmark Decision Overlay */}
      {snap.activeDialog && (
        <div
          className="fixed inset-0 z-40 bg-[#0b080a]/55 flex items-end sm:items-center justify-center p-4"
          onClick={() => gameEngine.closeDialog()}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="max-w-2xl w-full max-h-[85vh] overflow-y-auto bg-[#181316]/98 pixel-frame p-4 space-y-3 border-2 border-[var(--accent-gold)] shadow-2xl"
          >
            <div className="flex items-baseline justify-between gap-2 border-b border-[var(--line)] pb-2">
              <div>
                <span className="font-pixel text-[11px] text-[var(--accent-gold)]">
                  {snap.activeDialog.name}
                </span>
                <span className="text-xs text-[var(--ink-muted)] ml-2">
                  {snap.activeDialog.role}
                </span>
              </div>
              <button
                type="button"
                onClick={() => gameEngine.closeDialog()}
                className="text-xs text-[var(--ink-muted)] hover:text-[var(--ink)] underline cursor-pointer"
              >
                Close (Esc)
              </button>
            </div>

            <p className="text-xs sm:text-sm text-[var(--ink)]">{snap.activeDialog.line}</p>

            {snap.activeDialog.choices && !snap.activeDialog.resolved && (
              <div className="space-y-2 pt-1">
                {snap.activeDialog.choicePrompt && (
                  <div className="text-xs font-semibold text-[var(--accent-gold)]">
                    {snap.activeDialog.choicePrompt}{' '}
                    {snap.activeDialog.linearRp ? (
                      <span className="text-emerald-400 font-mono-num">
                        (+{snap.activeDialog.linearRp} Linear Rank XP)
                      </span>
                    ) : null}
                  </div>
                )}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                  {snap.activeDialog.choices.map((ch) => (
                    <button
                      key={ch.index}
                      type="button"
                      disabled={ch.disabled}
                      onClick={() => gameEngine.pickDialogChoice(ch.index)}
                      className="flex items-start gap-2.5 text-left p-2.5 bg-[var(--surface-raised)] border border-[var(--line)] hover:border-[var(--accent-gold)] disabled:opacity-45 cursor-pointer"
                    >
                      <DecisionPixelIcon icon={ch.icon} size={28} />
                      <div className="min-w-0 flex-1">
                        <div className="text-xs font-semibold text-[var(--ink)]">{ch.label}</div>
                        <div className="text-[11px] text-[var(--ink-muted)] mt-0.5">{ch.hint}</div>
                        {ch.disabledReason && (
                          <div className="text-[10px] text-red-400 mt-0.5">{ch.disabledReason}</div>
                        )}
                      </div>
                    </button>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>
      )}

      {/* Brindle Bastion Home Base Modal Overlay */}
      {snap.baseModalOpen && snap.base.unlocked && (
        <div
          className="fixed inset-0 z-40 bg-[#0b080a]/65 flex items-center justify-center p-4"
          onClick={() => gameEngine.closeBaseModal()}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="max-w-2xl w-full max-h-[88vh] overflow-y-auto shadow-2xl"
          >
            <BaseModal
              snap={snap}
              onOpenArmy={() => setActiveDrawer('army')}
              onOpenGear={() => setActiveDrawer('gear')}
            />
          </div>
        </div>
      )}

      {/* Visual Inventory Bag & Alchemy, Realm Directory, and Visual Tutorial Modals */}
      <InventoryBagModal snap={snap} />
      <WorldDirectoryDrawer snap={snap} />
      <TutorialModal snap={snap} />

      {/* Victory Screen Overlay */}
      {snap.mode === 'victory' && (
        <div className="fixed inset-0 z-50 bg-[#0d0a0c]/85 flex items-center justify-center p-6">
          <div className="max-w-md w-full bg-[var(--surface)] border-2 border-[var(--accent-gold)] p-6 text-center space-y-4 shadow-2xl">
            <h2 className="font-pixel text-sm text-[var(--accent-gold)]">
              {snap.flags.gw
                ? 'Chapter 2 Complete · Greywatch Citadel Liberated'
                : 'Chapter 1 Complete · Aqualis Liberated'}
            </h2>
            <p className="text-xs sm:text-sm leading-relaxed text-[var(--ink)]">
              {snap.flags.gw
                ? 'Archlich Morvath and First Demon General Gelthrax have fallen atop Greywatch! The Skeleton Legion crumbles across the northern frontier while the outer kingdoms await future campaigns.'
                : 'Commander Vex has fallen and Aqualis Harbor flies your banner! Rank 4 and Chapter 2 Greywatch Highlands (Skeleton Legion) await north of the bay.'}
            </p>
            <div className="flex flex-wrap justify-center gap-3 pt-2">
              <button
                type="button"
                onClick={() => gameEngine.continueExploringAfterVictory()}
                className="px-4 py-2 text-xs font-semibold bg-[var(--accent-gold)] text-[#16110e] border border-[var(--line)] hover:brightness-110 cursor-pointer whitespace-nowrap"
              >
                Keep Exploring
              </button>
              <button
                type="button"
                onClick={() => gameEngine.resetGame()}
                className="px-4 py-2 text-xs font-semibold bg-[var(--surface-raised)] text-[var(--ink)] border border-[var(--line)] hover:border-[var(--accent)] cursor-pointer whitespace-nowrap"
              >
                Play Again
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
