import { useState } from 'react';
import {
  ALCHEMY_RECIPES,
  INVENTORY_ITEMS,
  InventoryItemDef,
  TC,
  TN,
} from '../game/data';
import { gameEngine, GameSnapshot } from '../game/engine';
import { DecisionPixelIcon } from './PixelIcon';

interface InventoryBagModalProps {
  snap: GameSnapshot;
}

type BagFilter = 'all' | 'resource' | 'material' | 'consumable';

function getItemCount(snap: GameSnapshot, item: InventoryItemDef): number {
  switch (item.id) {
    case 'gold':
      return snap.player.gold;
    case 'sup':
      return snap.player.sup;
    case 'timber':
      return snap.player.timber;
    case 'ore':
      return snap.player.ore;
    case 'seals':
      return snap.player.callSeals;
    case 'catalysts':
      return snap.player.catalysts;
    case 'pot':
      return snap.player.pot;
    case 'horn':
      return snap.player.horn;
    case 'tonic':
      return snap.player.tonic;
    case 'fireFlask':
      return snap.player.fireFlask;
    case 'hasteDraught':
      return snap.player.hasteDraught;
    default:
      return snap.player.materials[item.id] || 0;
  }
}

function isUsableId(
  id: string
): id is 'pot' | 'horn' | 'tonic' | 'fireFlask' | 'hasteDraught' {
  return (
    id === 'pot' ||
    id === 'horn' ||
    id === 'tonic' ||
    id === 'fireFlask' ||
    id === 'hasteDraught'
  );
}

export function InventoryBagModal({ snap }: InventoryBagModalProps) {
  const [filter, setFilter] = useState<BagFilter>('all');
  const [selectedId, setSelectedId] = useState<string>('slime_core');

  if (!snap.inventoryOpen) return null;

  const visibleItems = INVENTORY_ITEMS.filter(
    (it) => filter === 'all' || it.category === filter
  );
  const selectedItem =
    INVENTORY_ITEMS.find((it) => it.id === selectedId) || visibleItems[0] || INVENTORY_ITEMS[0];
  const selectedCount = selectedItem ? getItemCount(snap, selectedItem) : 0;

  return (
    <div
      className="fixed inset-0 z-50 bg-[#0b080a]/75 flex items-center justify-center p-3 sm:p-4"
      onClick={() => gameEngine.setInventoryOpen(false)}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="max-w-3xl w-full max-h-[88vh] overflow-y-auto bg-[#161114]/98 pixel-frame border-2 border-[var(--accent-gold)] p-4 space-y-4 shadow-2xl"
      >
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[var(--line)] pb-2.5">
          <div className="flex items-center gap-2.5">
            <DecisionPixelIcon icon="bag" size={26} />
            <div>
              <h2 className="font-pixel text-xs sm:text-sm text-[var(--accent-gold)]">
                Campaign Satchel &amp; Alchemy
              </h2>
              <p className="text-[11px] text-[var(--ink-muted)]">
                All Kingdom resources, Slime Cores, Bone Shards, and field consumables.
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={() => gameEngine.setInventoryOpen(false)}
            className="px-3 py-1 text-xs font-semibold bg-[var(--surface-raised)] text-[var(--ink)] border border-[var(--line)] hover:border-[var(--accent-gold)] cursor-pointer"
          >
            Close (I / Esc)
          </button>
        </div>

        {/* Category Filter Bar */}
        <div className="flex flex-wrap items-center gap-1.5">
          {(
            [
              ['all', 'All Items'],
              ['resource', 'Kingdom Resources'],
              ['material', 'Slime & Bone Materials'],
              ['consumable', 'Combat Flasks & Potions'],
            ] as [BagFilter, string][]
          ).map(([key, label]) => (
            <button
              key={key}
              type="button"
              onClick={() => setFilter(key)}
              className={`px-2.5 py-1 text-[11px] font-semibold border cursor-pointer ${
                filter === key
                  ? 'bg-[var(--accent-gold)] text-[#16110e] border-[var(--line)]'
                  : 'bg-[var(--surface-raised)] text-[var(--ink-muted)] border-[var(--line)] hover:text-[var(--ink)]'
              }`}
            >
              {label}
            </button>
          ))}
        </div>

        {/* Visual Grid of Items with Logos */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
          {visibleItems.map((item) => {
            const qty = getItemCount(snap, item);
            const active = selectedItem?.id === item.id;
            const rarColor = TC[item.rarity] || TC[0];
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setSelectedId(item.id)}
                style={{ borderColor: active ? '#f2c14e' : qty > 0 ? rarColor : undefined }}
                className={`text-left p-2 border bg-[#120e11] hover:bg-[#1e171b] cursor-pointer transition-colors flex items-center gap-2 ${
                  qty === 0 ? 'opacity-55' : ''
                } ${active ? 'ring-1 ring-[var(--accent-gold)] bg-[#1f181c]' : ''}`}
              >
                <DecisionPixelIcon icon={item.icon} size={32} />
                <div className="min-w-0 flex-1">
                  <div
                    className="text-[11px] font-semibold truncate"
                    style={{ color: qty > 0 ? rarColor : 'var(--ink-muted)' }}
                  >
                    {item.name}
                  </div>
                  <div className="flex items-center justify-between text-[10px] font-mono-num text-[var(--ink-muted)] mt-0.5">
                    <span className="uppercase">{item.category.slice(0, 4)}</span>
                    <span className="text-[var(--ink)] font-bold">×{qty}</span>
                  </div>
                </div>
              </button>
            );
          })}
        </div>

        {/* Selected Item Inspector + Quick Use */}
        {selectedItem && (
          <div className="bg-[#110d10] border border-[var(--line)] p-3 flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-start gap-3 min-w-0 flex-1">
              <DecisionPixelIcon icon={selectedItem.icon} size={38} />
              <div className="min-w-0">
                <div className="flex flex-wrap items-center gap-2">
                  <span
                    className="text-xs font-bold"
                    style={{ color: TC[selectedItem.rarity] || TC[0] }}
                  >
                    {selectedItem.name}
                  </span>
                  <span className="text-[10px] font-mono-num text-[var(--ink-muted)] border border-[var(--line)] px-1.5 py-0.5 bg-[var(--surface-raised)]">
                    {TN[selectedItem.rarity]} · Owned ×{selectedCount}
                  </span>
                </div>
                <p className="text-xs text-[var(--ink)] mt-1 leading-snug">{selectedItem.desc}</p>
              </div>
            </div>
            {selectedItem.usableInCombat && isUsableId(selectedItem.id) && (
              <button
                type="button"
                disabled={selectedCount <= 0 || (snap.mode !== 'map' && snap.mode !== 'battle')}
                onClick={() => gameEngine.useInventoryConsumable(selectedItem.id as 'pot' | 'horn' | 'tonic' | 'fireFlask' | 'hasteDraught')}
                className="px-3.5 py-1.5 text-xs font-semibold bg-[var(--accent-gold)] text-[#16110e] border border-[var(--line)] hover:brightness-110 disabled:opacity-40 cursor-pointer shrink-0"
              >
                Use Now
              </button>
            )}
          </div>
        )}

        {/* Slime-Core & Bone-Shard Alchemy Workshop */}
        <div className="space-y-2 pt-1 border-t border-[var(--line)]">
          <div className="flex items-baseline justify-between gap-2">
            <h3 className="font-pixel text-[10px] text-[var(--accent-gold)]">
              Field Alchemy Workshop
            </h3>
            <span className="text-[10px] text-[var(--ink-muted)]">
              Distill Veyl-Mire Gel, Tide Essence &amp; Bone Shards into tactical tools
            </span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
            {ALCHEMY_RECIPES.map((rec) => {
              const canCraft = rec.ingredients.every(
                (ing) => (snap.player.materials[ing.key] || 0) >= ing.amount
              );
              return (
                <div
                  key={rec.id}
                  className="bg-[#120e12] border border-[var(--line)] p-2.5 flex flex-col justify-between gap-2"
                >
                  <div className="flex items-start gap-2.5">
                    <DecisionPixelIcon icon={rec.outIcon} size={30} />
                    <div className="min-w-0 flex-1">
                      <div className="text-xs font-semibold text-[var(--ink)]">{rec.name}</div>
                      <div className="text-[10px] text-[var(--ink-muted)] mt-0.5">{rec.desc}</div>
                      <div className="flex flex-wrap gap-1.5 mt-1.5">
                        {rec.ingredients.map((ing) => {
                          const owned = snap.player.materials[ing.key] || 0;
                          const enough = owned >= ing.amount;
                          return (
                            <span
                              key={ing.key}
                              className={`inline-flex items-center gap-1 px-1.5 py-0.5 border text-[10px] font-mono-num ${
                                enough
                                  ? 'bg-[#171d18] border-emerald-600/70 text-emerald-300'
                                  : 'bg-[#1c1315] border-red-500/60 text-red-300'
                              }`}
                            >
                              <DecisionPixelIcon icon={ing.icon} size={13} bare />
                              {ing.label} {owned}/{ing.amount}
                            </span>
                          );
                        })}
                      </div>
                    </div>
                  </div>
                  <button
                    type="button"
                    disabled={!canCraft}
                    onClick={() => gameEngine.craftAlchemyRecipe(rec.id)}
                    className="w-full py-1 text-[11px] font-semibold bg-[var(--accent)] text-[#16110e] border border-[var(--line)] hover:brightness-110 disabled:opacity-40 cursor-pointer"
                  >
                    {canCraft ? 'Brew Recipe' : 'Missing Reagents'}
                  </button>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}
