import { Check, Lock, Sparkles } from 'lucide-react';
import { useMemo, useState } from 'react';
import { AnswerCardView } from '@/components/cards/AnswerCardView';
import { Modal } from '@/components/common/Modal';
import { createLetterCard, createNumberCard } from '@/engine/cardEngine';
import {
  CARD_SET_DEFINITIONS,
  type CosmeticCategory,
  getCosmeticProgress,
  PLAYMAT_DEFINITIONS,
} from '@/theme/cosmetics';
import type {
  CardSetId,
  GameSettings,
  PlaymatId,
  RunStatistics,
} from '@/types/game';
import { audioEngine } from '@/utilities/audioEngine';

interface WardrobeModalProps {
  open: boolean;
  settings: GameSettings;
  stats: RunStatistics;
  onSelectPlaymat: (id: PlaymatId) => void;
  onSelectCardSet: (id: CardSetId) => void;
  onClose: () => void;
}

const SAMPLE_CARDS = [
  createLetterCard('wardrobe_a', 'A', 'hearts'),
  createLetterCard('wardrobe_k', 'K', 'diamonds'),
  createLetterCard('wardrobe_q', 'Q', 'clubs'),
  createNumberCard('wardrobe_7', '7', 'spades'),
] as const;

type WardrobeTab = 'playmats' | 'card_sets';
type CategoryFilter = 'all' | CosmeticCategory;

const FILTER_OPTIONS: Array<{ id: CategoryFilter; label: string }> = [
  { id: 'all', label: 'All' },
  { id: 'seasonal', label: 'Seasonal' },
  { id: 'novelty', label: 'Novelty & Pink' },
  { id: 'effects', label: 'Special FX' },
  { id: 'classic', label: 'Classic' },
];

export function WardrobeModal({
  open,
  settings,
  stats,
  onSelectPlaymat,
  onSelectCardSet,
  onClose,
}: WardrobeModalProps) {
  const [tab, setTab] = useState<WardrobeTab>('card_sets');
  const [filter, setFilter] = useState<CategoryFilter>('all');

  const unlockedPlaymatsCount = PLAYMAT_DEFINITIONS.filter(
    (p) => getCosmeticProgress(p, stats).unlocked
  ).length;
  const unlockedSetsCount = CARD_SET_DEFINITIONS.filter(
    (c) => getCosmeticProgress(c, stats).unlocked
  ).length;

  const filteredPlaymats = useMemo(
    () =>
      filter === 'all'
        ? PLAYMAT_DEFINITIONS
        : PLAYMAT_DEFINITIONS.filter((p) => p.category === filter),
    [filter]
  );

  const filteredCardSets = useMemo(
    () =>
      filter === 'all'
        ? CARD_SET_DEFINITIONS
        : CARD_SET_DEFINITIONS.filter((c) => c.category === filter),
    [filter]
  );

  return (
    <Modal
      open={open}
      onClose={onClose}
      title="Playmats & Card Sets"
      subtitle="Collect pink ribbon sets, seasonal botanical cards, special FX finishes, and non-traditional deck artifacts"
      maxWidthClass="max-w-5xl"
    >
      <div className="space-y-4">
        {/* Tabs & Category Filters */}
        <div className="flex flex-wrap items-center justify-between gap-2.5">
          <div className="flex gap-2">
            <button
              type="button"
              onClick={() => setTab('card_sets')}
              className={`rounded-[3px] border px-3.5 py-1.5 font-pixel text-xs font-bold uppercase cursor-pointer ${
                tab === 'card_sets'
                  ? 'border-[#F5C451] bg-[#F5C451] text-[#171326]'
                  : 'border-[#413363] bg-[#101521] text-[#D8CEE8] hover:border-[#9B6DFF]'
              }`}
            >
              Card Sets ({unlockedSetsCount}/{CARD_SET_DEFINITIONS.length})
            </button>
            <button
              type="button"
              onClick={() => setTab('playmats')}
              className={`rounded-[3px] border px-3.5 py-1.5 font-pixel text-xs font-bold uppercase cursor-pointer ${
                tab === 'playmats'
                  ? 'border-[#F5C451] bg-[#F5C451] text-[#171326]'
                  : 'border-[#413363] bg-[#101521] text-[#D8CEE8] hover:border-[#9B6DFF]'
              }`}
            >
              Playmats ({unlockedPlaymatsCount}/{PLAYMAT_DEFINITIONS.length})
            </button>
          </div>

          <div className="flex flex-wrap items-center gap-1">
            {FILTER_OPTIONS.map((opt) => (
              <button
                key={opt.id}
                type="button"
                onClick={() => setFilter(opt.id)}
                className={`rounded-[3px] border px-2.5 py-1 font-mono-num text-[10px] font-bold uppercase transition-colors cursor-pointer ${
                  filter === opt.id
                    ? 'border-[#55DDE0] bg-[#55DDE0] text-[#101521]'
                    : 'border-[#413363] bg-[#101521] text-[#B8AED1] hover:border-[#55DDE0]'
                }`}
              >
                {opt.label}
              </button>
            ))}
          </div>
        </div>

        {/* Playmats Grid */}
        {tab === 'playmats' && (
          <div className="grid max-h-[64vh] grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 overflow-y-auto pr-1">
            {filteredPlaymats.map((pm) => {
              const prog = getCosmeticProgress(pm, stats);
              const equipped = settings.equippedPlaymat === pm.id;

              return (
                <div
                  key={pm.id}
                  className={`broadcast-screen flex flex-col justify-between rounded-[6px] p-3.5 transition-all ${
                    equipped
                      ? 'border-[#F5C451] ring-2 ring-[#F5C451]/40'
                      : !prog.unlocked
                        ? 'opacity-80'
                        : ''
                  }`}
                >
                  <div>
                    {/* Mini Live Playmat Preview */}
                    <div
                      className={`${pm.railClass} mb-3 rounded-[6px] p-1.5`}
                    >
                      <div
                        className={`${pm.feltClass} flex h-16 items-center justify-center rounded-[4px]`}
                      >
                        <span
                          className="font-mono-num text-[9px] font-bold tracking-widest uppercase"
                          style={{ color: pm.accentHex }}
                        >
                          {pm.name}
                        </span>
                      </div>
                    </div>

                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <h3 className="font-pixel text-sm font-bold text-[#F2E8D5]">
                          {pm.name}
                        </h3>
                        <p className="font-mono-num text-[10px] uppercase text-[#55DDE0]">
                          {pm.tagline}
                        </p>
                      </div>
                      {equipped && (
                        <span className="inline-flex items-center gap-1 rounded-[2px] bg-[#65D6A6] px-1.5 py-0.5 font-mono-num text-[9px] font-bold uppercase text-[#0E291F]">
                          <Check className="h-2.5 w-2.5" />
                          Equipped
                        </span>
                      )}
                    </div>

                    <p className="mt-1.5 text-xs leading-snug text-[#D8CEE8]">
                      {pm.description}
                    </p>
                  </div>

                  {/* Challenge Progress & Action */}
                  <div className="mt-3 border-t border-[#413363]/80 pt-2.5 space-y-2">
                    <div className="flex items-center justify-between font-mono-num text-[10px]">
                      <span className="text-[#B8AED1]">{pm.challengeLabel}</span>
                      {pm.requirementTarget > 0 && (
                        <span
                          className={
                            prog.unlocked ? 'text-[#65D6A6]' : 'text-[#F5C451]'
                          }
                        >
                          {prog.current}/{prog.target}
                        </span>
                      )}
                    </div>

                    {pm.requirementTarget > 0 && (
                      <div className="h-1.5 w-full overflow-hidden rounded-[2px] bg-[#292039]">
                        <div
                          className={`h-full transition-all ${
                            prog.unlocked ? 'bg-[#65D6A6]' : 'bg-[#F5C451]'
                          }`}
                          style={{ width: `${prog.pct}%` }}
                        />
                      </div>
                    )}

                    <button
                      type="button"
                      disabled={!prog.unlocked || equipped}
                      onClick={() => {
                        audioEngine.playButtonClick();
                        onSelectPlaymat(pm.id);
                      }}
                      className={`arcade-btn flex w-full items-center justify-center gap-1.5 rounded-[4px] border px-3 py-1.5 font-pixel text-xs font-bold uppercase cursor-pointer disabled:cursor-not-allowed ${
                        equipped
                          ? 'border-[#65D6A6] bg-[#65D6A6]/15 text-[#65D6A6]'
                          : prog.unlocked
                            ? 'border-[#F5C451] bg-[#F5C451] text-[#171326] hover:brightness-105'
                            : 'border-[#413363] bg-[#171326] text-[#8D82AB]'
                      }`}
                    >
                      {equipped ? (
                        <>
                          <Check className="h-3.5 w-3.5" />
                          Equipped
                        </>
                      ) : prog.unlocked ? (
                        <>
                          <Sparkles className="h-3.5 w-3.5" />
                          Equip Playmat
                        </>
                      ) : (
                        <>
                          <Lock className="h-3.5 w-3.5" />
                          Locked
                        </>
                      )}
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )}

        {/* Card Sets Grid */}
        {tab === 'card_sets' && (
          <div className="grid max-h-[64vh] grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 overflow-y-auto pr-1">
            {filteredCardSets.map((cs) => {
              const prog = getCosmeticProgress(cs, stats);
              const equipped = settings.equippedCardSet === cs.id;

              return (
                <div
                  key={cs.id}
                  className={`broadcast-screen flex flex-col justify-between rounded-[6px] p-3.5 transition-all ${
                    equipped
                      ? 'border-[#F5C451] ring-2 ring-[#F5C451]/40'
                      : !prog.unlocked
                        ? 'opacity-80'
                        : ''
                  }`}
                >
                  <div>
                    {/* Multi-Suit Fanned Card Set Preview (showcases per-suit colors & artwork) */}
                    <div className="mb-3 flex items-center justify-center overflow-hidden rounded-[4px] border border-[#413363]/80 bg-[#171326]/70 py-3 px-1">
                      {SAMPLE_CARDS.map((card, i) => {
                        const fanAngles = [-9, -3, 3, 9];
                        return (
                          <AnswerCardView
                            key={`${cs.id}_${card.id}`}
                            card={card}
                            cardSetId={cs.id}
                            compact
                            fanRotate={fanAngles[i] ?? 0}
                            zIndex={i + 1}
                            reducedMotion={settings.reducedMotion}
                            className="first:ml-0 -ml-5 sm:-ml-6"
                          />
                        );
                      })}
                    </div>

                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <h3 className="font-pixel text-sm font-bold text-[#F2E8D5]">
                          {cs.name}
                        </h3>
                        <p className="font-mono-num text-[10px] uppercase text-[#55DDE0]">
                          {cs.tagline}
                        </p>
                      </div>
                      {equipped && (
                        <span className="inline-flex items-center gap-1 rounded-[2px] bg-[#65D6A6] px-1.5 py-0.5 font-mono-num text-[9px] font-bold uppercase text-[#0E291F]">
                          <Check className="h-2.5 w-2.5" />
                          Equipped
                        </span>
                      )}
                    </div>

                    <p className="mt-1.5 text-xs leading-snug text-[#D8CEE8]">
                      {cs.description}
                    </p>
                  </div>

                  <div className="mt-3 border-t border-[#413363]/80 pt-2.5 space-y-2">
                    <div className="flex items-center justify-between font-mono-num text-[10px]">
                      <span className="text-[#B8AED1]">{cs.challengeLabel}</span>
                      {cs.requirementTarget > 0 && (
                        <span
                          className={
                            prog.unlocked ? 'text-[#65D6A6]' : 'text-[#F5C451]'
                          }
                        >
                          {prog.current}/{prog.target}
                        </span>
                      )}
                    </div>

                    {cs.requirementTarget > 0 && (
                      <div className="h-1.5 w-full overflow-hidden rounded-[2px] bg-[#292039]">
                        <div
                          className={`h-full transition-all ${
                            prog.unlocked ? 'bg-[#65D6A6]' : 'bg-[#F5C451]'
                          }`}
                          style={{ width: `${prog.pct}%` }}
                        />
                      </div>
                    )}

                    <button
                      type="button"
                      disabled={!prog.unlocked || equipped}
                      onClick={() => {
                        audioEngine.playButtonClick();
                        onSelectCardSet(cs.id);
                      }}
                      className={`arcade-btn flex w-full items-center justify-center gap-1.5 rounded-[4px] border px-3 py-1.5 font-pixel text-xs font-bold uppercase cursor-pointer disabled:cursor-not-allowed ${
                        equipped
                          ? 'border-[#65D6A6] bg-[#65D6A6]/15 text-[#65D6A6]'
                          : prog.unlocked
                            ? 'border-[#F5C451] bg-[#F5C451] text-[#171326] hover:brightness-105'
                            : 'border-[#413363] bg-[#171326] text-[#8D82AB]'
                      }`}
                    >
                      {equipped ? (
                        <>
                          <Check className="h-3.5 w-3.5" />
                          Equipped
                        </>
                      ) : prog.unlocked ? (
                        <>
                          <Sparkles className="h-3.5 w-3.5" />
                          Equip Set
                        </>
                      ) : (
                        <>
                          <Lock className="h-3.5 w-3.5" />
                          Locked
                        </>
                      )}
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </Modal>
  );
}
