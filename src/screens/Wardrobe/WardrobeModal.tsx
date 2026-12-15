import { Check, Lock, Sparkles } from 'lucide-react';
import { useState } from 'react';
import { AnswerCardView } from '@/components/cards/AnswerCardView';
import { Modal } from '@/components/common/Modal';
import { createLetterCard, createNumberCard } from '@/engine/cardEngine';
import {
  CARD_SET_DEFINITIONS,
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

const SAMPLE_LETTER = createLetterCard('wardrobe_a', 'A', 'hearts');
const SAMPLE_DIGIT = createNumberCard('wardrobe_7', '7', 'spades');

type WardrobeTab = 'playmats' | 'card_sets';

export function WardrobeModal({
  open,
  settings,
  stats,
  onSelectPlaymat,
  onSelectCardSet,
  onClose,
}: WardrobeModalProps) {
  const [tab, setTab] = useState<WardrobeTab>('playmats');

  const unlockedPlaymatsCount = PLAYMAT_DEFINITIONS.filter(
    (p) => getCosmeticProgress(p, stats).unlocked
  ).length;
  const unlockedSetsCount = CARD_SET_DEFINITIONS.filter(
    (c) => getCosmeticProgress(c, stats).unlocked
  ).length;

  return (
    <Modal
      open={open}
      onClose={onClose}
      title="Playmats & Card Sets"
      subtitle="Complete trivia challenges to unlock new casino playmats and collectible card styles"
      maxWidthClass="max-w-4xl"
    >
      <div className="space-y-4">
        {/* Tabs */}
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex gap-2">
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
          </div>

          <span className="font-mono-num text-[11px] text-[#55DDE0]">
            Progress saves automatically across runs
          </span>
        </div>

        {/* Playmats Grid */}
        {tab === 'playmats' && (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
            {PLAYMAT_DEFINITIONS.map((pm) => {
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
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
            {CARD_SET_DEFINITIONS.map((cs) => {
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
                    {/* Live Interactive Card Set Sample */}
                    <div className="mb-3 flex items-center justify-center gap-2 rounded-[4px] border border-[#413363]/80 bg-[#171326]/70 py-2.5">
                      <AnswerCardView
                        card={SAMPLE_LETTER}
                        cardSetId={cs.id}
                        compact
                        fanRotate={-5}
                        reducedMotion={settings.reducedMotion}
                      />
                      <AnswerCardView
                        card={SAMPLE_DIGIT}
                        cardSetId={cs.id}
                        compact
                        fanRotate={5}
                        reducedMotion={settings.reducedMotion}
                      />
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
