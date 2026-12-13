import { TUTORIAL_TOPICS, TutorialTopicDef } from '../game/data';
import { gameEngine, GameSnapshot } from '../game/engine';
import { DecisionPixelIcon } from './PixelIcon';

interface TutorialModalProps {
  snap: GameSnapshot;
}

function renderDiagram(kind: TutorialTopicDef['diagramKind']) {
  if (kind === 'skirmish') {
    return (
      <div className="relative bg-[#101613] border-2 border-[var(--line)] p-3 overflow-hidden">
        <div className="text-[10px] font-pixel text-emerald-300 mb-2">
          TURN-BASED 7×5 GRID TACTICS · SOLO HERO &amp; TROOPS
        </div>
        <div className="grid grid-cols-3 gap-2 items-center text-center">
          <div className="bg-[#18221c] border border-emerald-500/70 p-2 space-y-1">
            <div className="text-[10px] font-bold text-[var(--accent-gold)]">HERO + TROOPS</div>
            <div className="flex justify-center gap-1">
              <DecisionPixelIcon icon="sword" size={20} />
              <DecisionPixelIcon icon="army" size={20} />
            </div>
            <div className="text-[9px] text-emerald-300 font-mono-num">
              R1: 2 · R3: 3 · R7: 4 Troops
            </div>
          </div>

          <div className="flex flex-col items-center gap-1">
            <div className="px-2 py-0.5 bg-[var(--accent-gold)] text-[#16110e] text-[10px] font-bold">
              MOVE (M) + STRIKE (A)
            </div>
            <div className="px-2 py-0.5 bg-sky-700 text-white text-[10px] font-semibold">
              SKILLS [1] [2] [3]
            </div>
            <div className="text-[9px] text-[var(--ink-muted)]">Break Shields for +45% DMG!</div>
          </div>

          <div className="bg-[#231517] border border-red-500/70 p-2 space-y-1">
            <div className="text-[10px] font-bold text-red-300">SHIELDED FOES</div>
            <div className="flex justify-center gap-1">
              <DecisionPixelIcon icon="slime_core" size={20} />
              <DecisionPixelIcon icon="fire" size={20} />
            </div>
            <div className="text-[9px] text-amber-300 font-mono-num">
              Match Weakness Colors!
            </div>
          </div>
        </div>
        <div className="mt-2 pt-2 border-t border-[var(--line)]/60 flex flex-wrap items-center justify-between text-[10px] text-[var(--ink-muted)]">
          <span>Blue Tiles: Valid Move Range</span>
          <span className="text-rose-300 font-semibold">Red Tiles: Enemy Telegraph Zone</span>
        </div>
      </div>
    );
  }

  if (kind === 'telegraph') {
    return (
      <div className="relative bg-[#191114] border-2 border-[var(--line)] p-3 overflow-hidden">
        <div className="text-[10px] font-pixel text-rose-300 mb-2">
          RED DANGER TILES · WEAKNESS BREAK &amp; OIL BARRELS
        </div>
        <div className="grid grid-cols-3 gap-2 items-center text-center">
          <div className="bg-[#2b1217] border-2 border-red-500 p-2 space-y-1">
            <div className="w-8 h-8 mx-auto border-2 border-dashed border-red-400 bg-red-600/25 flex items-center justify-center text-[10px] font-bold text-red-200">
              ! AoE
            </div>
            <div className="text-[10px] font-semibold text-red-200">Red Danger Tiles</div>
            <div className="text-[9px] text-[var(--ink-muted)]">
              Move (M) off tile OR Shatter Enemy Shield!
            </div>
          </div>

          <div className="bg-[#241812] border border-amber-500/80 p-2 space-y-1">
            <div className="flex justify-center">
              <DecisionPixelIcon icon="fire_flask" size={24} />
            </div>
            <div className="text-[10px] font-semibold text-amber-300">Oil Barrels &amp; Cannons</div>
            <div className="text-[9px] text-[var(--ink-muted)]">
              Click Barrels on the grid to blast Fire Weakness!
            </div>
          </div>

          <div className="bg-[#141b24] border border-sky-400/80 p-2 space-y-1">
            <div className="flex justify-center">
              <DecisionPixelIcon icon="defense" size={24} />
            </div>
            <div className="text-[10px] font-semibold text-sky-300">Guard &amp; End Turn (Spc)</div>
            <div className="text-[9px] text-[var(--ink-muted)]">
              Guard grants +40% DEF &amp; +1 Rally Pip for Empowered Strikes.
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (kind === 'elements') {
    return (
      <div className="relative bg-[#131118] border-2 border-[var(--line)] p-3 overflow-hidden">
        <div className="text-[10px] font-pixel text-[var(--accent-gold)] mb-2">
          SKILL-BASED ELEMENTS &amp; MONSTER COUNTERS
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-[10px]">
          <div className="bg-[#1b1414] border border-[#ff7847] p-2 space-y-1">
            <div className="flex items-center justify-between font-bold text-[#ff7847]">
              <span>FIRE SKILL / FIRE FLASK</span>
              <span>Counter</span>
            </div>
            <div className="text-[var(--ink)]">
              Cauterizes <strong>Splitter Slimes</strong> so they CANNOT divide at 50% HP, and burns Bone Piles!
            </div>
          </div>

          <div className="bg-[#1b1912] border border-[#ffe680] p-2 space-y-1">
            <div className="flex items-center justify-between font-bold text-[#ffe680]">
              <span>LIGHT SKILL (RADIANCE)</span>
              <span>Counter</span>
            </div>
            <div className="text-[var(--ink)]">
              <strong>Interrupts</strong> enemy red Boss telegraphs &amp; permanently shatters <strong>Skeleton Bone Piles</strong>!
            </div>
          </div>

          <div className="bg-[#121a24] border border-[#52b8ff] p-2 space-y-1">
            <div className="font-bold text-[#52b8ff]">WATER + LIGHT = GALVANIC SHOCK</div>
            <div className="text-[var(--ink-muted)]">
              Soak foes with Water first, then strike with Light for +45% chain lightning burst.
            </div>
          </div>

          <div className="bg-[#161a14] border border-[#72e3a4] p-2 space-y-1">
            <div className="font-bold text-[#72e3a4]">EARTH + WIND = SHRAPNEL GALE</div>
            <div className="text-[var(--ink-muted)]">
              Break Guard with Earth skills, then sweep with Wind for +35% AoE razor blast.
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="relative bg-[#161213] border-2 border-[var(--line)] p-3 overflow-hidden">
      <div className="text-[10px] font-pixel text-[var(--accent-gold)] mb-2">
        LOOT FLASH → VISUAL BAG → ALCHEMY → HARD RANK 3 GATE
      </div>
      <div className="grid grid-cols-3 gap-2 items-center text-center text-[10px]">
        <div className="bg-[#1e1714] border border-[var(--accent-gold)] p-2 space-y-1">
          <div className="flex justify-center gap-1">
            <DecisionPixelIcon icon="slime_core" size={20} />
            <DecisionPixelIcon icon="bone_shard" size={20} />
          </div>
          <div className="font-bold text-[var(--accent-gold)]">1. Harvest Cores</div>
          <div className="text-[9px] text-[var(--ink-muted)]">Flashes top-center on drop</div>
        </div>
        <div className="bg-[#141c18] border border-emerald-500 p-2 space-y-1">
          <div className="flex justify-center gap-1">
            <DecisionPixelIcon icon="fire_flask" size={20} />
            <DecisionPixelIcon icon="haste_draught" size={20} />
          </div>
          <div className="font-bold text-emerald-300">2. Brew Alchemy</div>
          <div className="text-[9px] text-[var(--ink-muted)]">Craft Flasks &amp; Ore in Bag (I)</div>
        </div>
        <div className="bg-[#1a131b] border border-purple-400 p-2 space-y-1">
          <div className="flex justify-center">
            <DecisionPixelIcon icon="crown" size={20} />
          </div>
          <div className="font-bold text-purple-300">3. Rank 3 Gate</div>
          <div className="text-[9px] text-[var(--ink-muted)]">Aqualis strictly caps at Rank 3 (79 RP) until liberated!</div>
        </div>
      </div>
    </div>
  );
}

export function TutorialModal({ snap }: TutorialModalProps) {
  if (!snap.activeTutorialId) return null;

  const activeTopic =
    TUTORIAL_TOPICS.find((t) => t.id === snap.activeTutorialId) || TUTORIAL_TOPICS[0];

  return (
    <div
      className="fixed inset-0 z-50 bg-[#0b080a]/78 flex items-center justify-center p-3 sm:p-4"
      onClick={() => gameEngine.dismissTutorial()}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="max-w-2xl w-full max-h-[88vh] overflow-y-auto bg-[#171215]/98 pixel-frame border-2 border-[var(--accent-gold)] p-4 space-y-3.5 shadow-2xl"
      >
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[var(--line)] pb-2">
          <div>
            <h2 className="font-pixel text-xs sm:text-sm text-[var(--accent-gold)]">
              {activeTopic.title}
            </h2>
            <p className="text-[11px] text-[var(--ink-muted)] mt-0.5">{activeTopic.subtitle}</p>
          </div>
          <button
            type="button"
            onClick={() => gameEngine.dismissTutorial()}
            className="px-3 py-1 text-xs font-semibold bg-[var(--accent-gold)] text-[#16110e] border border-[var(--line)] hover:brightness-110 cursor-pointer"
          >
            Got It
          </button>
        </div>

        {/* Topic Switcher */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-1">
          {TUTORIAL_TOPICS.map((topic, idx) => (
            <button
              key={topic.id}
              type="button"
              onClick={() => gameEngine.openTutorial(topic.id)}
              className={`px-2 py-1 text-[10px] font-semibold border cursor-pointer truncate ${
                topic.id === activeTopic.id
                  ? 'bg-[var(--accent)] text-[#16110e] border-[var(--line)]'
                  : 'bg-[var(--surface-raised)] text-[var(--ink-muted)] border-[var(--line)] hover:text-[var(--ink)]'
              }`}
            >
              {idx + 1}. {topic.title.split('&')[0].trim()}
            </button>
          ))}
        </div>

        {/* Interactive Visual Diagram */}
        {renderDiagram(activeTopic.diagramKind)}

        {/* Key Highlights */}
        <div className="space-y-1.5">
          {activeTopic.highlights.map((hl) => (
            <div
              key={hl.label}
              className="flex items-start justify-between gap-3 bg-[#120e11] border border-[var(--line)] px-3 py-2 text-xs"
            >
              <div>
                <span className="font-semibold text-[var(--accent-gold)]">{hl.label}: </span>
                <span className="text-[var(--ink)]">{hl.text}</span>
              </div>
              {hl.keyHint && (
                <span className="px-1.5 py-0.5 text-[10px] font-mono-num bg-[var(--surface-raised)] border border-[var(--line)] text-sky-300 shrink-0">
                  {hl.keyHint}
                </span>
              )}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
