import { ArrowLeft, ArrowRight, Sparkles, X } from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import { memo, useState } from 'react';
import { AnswerCardView } from '@/components/cards/AnswerCardView';
import {
  BossDealerBackdrop,
  BossDealerBanner,
  BossPlaymatWrap,
} from '@/components/gameplay/BossPlaymatDealer';
import {
  DealerEntity,
  ProctorDealerBackdrop,
  SymbiotePlaymatWrap,
} from '@/components/gameplay/DealerEntity';
import { constructAnswerString } from '@/engine/answerValidator';
import { getBossVisualTheme } from '@/engine/bossEngine';
import { ENTITY_TIMER_SECONDS } from '@/engine/entityEngine';
import { getPlaymat } from '@/theme/cosmetics';
import type {
  AnswerCard,
  BossDefinition,
  CardSetId,
  DetectedCombination,
  PlaymatId,
} from '@/types/game';

interface AnswerTrayProps {
  selectedCards: AnswerCard[];
  bestCombination: DetectedCombination | null;
  bestPoker?: DetectedCombination | null;
  bestTrivia?: DetectedCombination | null;
  isSynergy?: boolean;
  combinedMultiplier?: number;
  allCombinations: DetectedCombination[];
  playmatId: PlaymatId;
  cardSetId: CardSetId;
  reducedMotion: boolean;
  entityAwakened?: boolean;
  entitySecondsLeft?: number;
  tabSwitchCount?: number;
  corruptionLevel?: number;
  activeBoss?: BossDefinition | null;
  handsRemaining?: number;
  onRemoveCard: (cardId: string) => void;
  onMoveCard: (fromIndex: number, toIndex: number) => void;
}

export const AnswerTray = memo(function AnswerTray({
  selectedCards,
  bestCombination,
  bestPoker = null,
  bestTrivia = null,
  isSynergy = false,
  combinedMultiplier = 0,
  allCombinations,
  playmatId,
  cardSetId,
  reducedMotion,
  entityAwakened = false,
  entitySecondsLeft = ENTITY_TIMER_SECONDS,
  tabSwitchCount = 0,
  corruptionLevel = 0,
  activeBoss = null,
  handsRemaining = 4,
  onRemoveCard,
  onMoveCard,
}: AnswerTrayProps) {
  const [dragIndex, setDragIndex] = useState<number | null>(null);
  const constructedText = constructAnswerString(selectedCards);
  const playmat = getPlaymat(playmatId);
  const bossTheme = activeBoss ? getBossVisualTheme(activeBoss.id) : null;

  const hasEntityOrBoss = Boolean(entityAwakened || activeBoss);

  return (
    <div
      className={`relative flex flex-1 flex-col ${
        reducedMotion ? '' : 'transition-[margin] duration-300 ease-out'
      } ${hasEntityOrBoss ? 'mt-[128px] sm:mt-[164px] lg:mt-[182px]' : ''}`}
    >
      {/* Layer 0: Dealer(s) looming behind the casino playmat rail */}
      {entityAwakened && (
        <ProctorDealerBackdrop
          isUrgent={entitySecondsLeft <= 10}
          corruptionLevel={corruptionLevel}
          reducedMotion={reducedMotion}
        />
      )}
      {activeBoss && (
        <BossDealerBackdrop
          bossId={activeBoss.id}
          corrupted={Boolean(entityAwakened)}
          corruptionLevel={corruptionLevel}
          reducedMotion={reducedMotion}
        />
      )}

      {/* Layer 10: Casino Playmat sitting in front of the dealer */}
      <div
        data-tour="answer-mat"
        className={`${playmat.railClass} relative z-10 flex flex-1 flex-col rounded-[10px] ${
          hasEntityOrBoss ? 'p-2 sm:p-2.5' : 'p-2.5 sm:p-3'
        } ${
          entityAwakened
            ? reducedMotion
              ? 'ring-2 ring-[#EF4444]/85 shadow-[0_0_28px_rgba(220,38,38,0.55)]'
              : 'symbiote-mat-ring ring-2 ring-[#EF4444]/85'
            : ''
        }`}
      >
        {entityAwakened ? (
          <SymbiotePlaymatWrap
            isUrgent={entitySecondsLeft <= 10}
            corruptionLevel={corruptionLevel}
            reducedMotion={reducedMotion}
          />
        ) : (
          activeBoss && <BossPlaymatWrap bossId={activeBoss.id} />
        )}
      {/* Brass corner rivets */}
      <span
        aria-hidden="true"
        className="pointer-events-none absolute top-1.5 left-1.5 h-1.5 w-1.5 rounded-full bg-[#F5C451]/75"
      />
      <span
        aria-hidden="true"
        className="pointer-events-none absolute top-1.5 right-1.5 h-1.5 w-1.5 rounded-full bg-[#F5C451]/75"
      />
      <span
        aria-hidden="true"
        className="pointer-events-none absolute bottom-1.5 left-1.5 h-1.5 w-1.5 rounded-full bg-[#F5C451]/75"
      />
      <span
        aria-hidden="true"
        className="pointer-events-none absolute bottom-1.5 right-1.5 h-1.5 w-1.5 rounded-full bg-[#F5C451]/75"
      />

      {/* Inlaid Gold Marquee Staging Strip */}
      <div
        className={`flex flex-wrap items-center justify-between gap-2 px-1 ${
          hasEntityOrBoss ? 'mb-1.5' : 'mb-2'
        }`}
      >
        <div className="flex items-center gap-2.5">
          <span
            className={`font-mono-num font-bold tracking-wider uppercase text-[#F5C451] ${
              hasEntityOrBoss ? 'text-[11px]' : 'text-xs'
            }`}
          >
            Table Playmat:
          </span>
          <span
            className={`font-card-serif rounded-[4px] border-2 border-[#C89B3C]/70 bg-[#120A08] text-center font-bold tracking-[0.2em] text-[#F2E8D5] ${
              hasEntityOrBoss
                ? 'min-w-[100px] px-3 py-0.5 text-base sm:text-lg'
                : 'min-w-[130px] px-4 py-1 text-lg sm:text-xl'
            }`}
          >
            {constructedText || '—'}
          </span>
        </div>

        <div className="flex flex-wrap items-center gap-1.5">
          {isSynergy && bestTrivia && bestPoker ? (
            <>
              <motion.div
                key={`syn_${bestTrivia.id}_${bestPoker.id}`}
                initial={reducedMotion ? false : { scale: 0.85, opacity: 0.7 }}
                animate={{ scale: 1, opacity: 1 }}
                transition={{ type: 'spring', stiffness: 460, damping: 20 }}
                title={`${bestTrivia.description} × ${bestPoker.description}`}
                className="flex flex-wrap items-center gap-1 rounded-[4px] border border-[#F5C451] bg-[#120A08] px-2 py-0.5 text-xs font-bold text-[#F5C451] shadow-[0_0_12px_rgba(245,196,81,0.22)]"
              >
                <Sparkles className="h-3.5 w-3.5 text-[#55DDE0]" />
                <span className="font-pixel uppercase text-[#55DDE0]">
                  {bestTrivia.name}
                </span>
                <span className="font-marquee rounded-[2px] bg-[#1D3B52] px-1 py-0.5 text-xs leading-none text-[#55DDE0]">
                  {bestTrivia.multiplier}×
                </span>
                <span className="font-marquee text-xs text-[#F5C451]">×</span>
                <span className="font-pixel uppercase text-[#F5C451]">
                  {bestPoker.name}
                </span>
                <span className="font-marquee rounded-[2px] bg-[#4C1D42] px-1 py-0.5 text-xs leading-none text-[#FBCFE8]">
                  {bestPoker.multiplier}×
                </span>
                <span className="font-marquee text-xs text-[#F5C451]">=</span>
                <span className="font-marquee rounded-[2px] bg-[#EF6461] px-1.5 py-0.5 text-sm leading-none text-white">
                  {combinedMultiplier}×
                </span>
              </motion.div>
              {allCombinations.length > 2 && (
                <span className="hidden sm:inline font-mono-num text-[11px] text-[#F2E8D5]/80">
                  (+{allCombinations.length - 2} more)
                </span>
              )}
            </>
          ) : bestCombination ? (
            <>
              <motion.div
                key={bestCombination.id}
                initial={reducedMotion ? false : { scale: 0.85, opacity: 0.7 }}
                animate={{ scale: 1, opacity: 1 }}
                transition={{ type: 'spring', stiffness: 460, damping: 20 }}
                title={bestCombination.description}
                className="flex items-center gap-1.5 rounded-[4px] border border-[#F5C451]/80 bg-[#120A08] px-2.5 py-0.5 text-xs font-bold text-[#F5C451]"
              >
                <Sparkles className="h-3.5 w-3.5 text-[#55DDE0]" />
                <span className="font-pixel uppercase">
                  {bestCombination.name}
                </span>
                <span className="font-marquee rounded-[2px] bg-[#EF6461] px-1.5 py-0.5 text-sm leading-none text-[#F2E8D5]">
                  {bestCombination.multiplier}×
                </span>
              </motion.div>
              {allCombinations.length > 1 && (
                <span className="hidden sm:inline font-mono-num text-[11px] text-[#F2E8D5]/80">
                  (+{allCombinations.length - 1} more)
                </span>
              )}
            </>
          ) : (
            <span className="font-mono-num text-[11px] uppercase tracking-wider text-[#F5C451]/80">
              Pair Suit + Trivia Combos to Multiply!
            </span>
          )}
        </div>
      </div>

      {/* Equipped Casino Baize Felt */}
      <div
        className={`${playmat.feltClass} relative flex flex-1 flex-col items-center justify-center overflow-hidden rounded-[6px] ${
          hasEntityOrBoss
            ? 'min-h-[96px] sm:min-h-[108px] gap-1.5 px-3 pt-3 pb-2.5'
            : 'min-h-[148px] lg:min-h-[176px] gap-2 px-4 py-3'
        }`}
      >
        {/* Subtle Gold-Leaf Casino Arc & Markings */}
        <svg
          aria-hidden="true"
          viewBox="0 0 600 120"
          preserveAspectRatio="none"
          className="pointer-events-none absolute inset-0 h-full w-full opacity-35"
        >
          <path
            d="M 45 108 Q 300 8 555 108"
            fill="none"
            stroke={
              entityAwakened
                ? '#EF4444'
                : bossTheme
                  ? bossTheme.accentHex
                  : '#F5C451'
            }
            strokeWidth="1.5"
            strokeDasharray="6 4"
          />
          <path
            d="M 85 112 Q 300 28 515 112"
            fill="none"
            stroke={
              entityAwakened
                ? '#EF4444'
                : bossTheme
                  ? bossTheme.accentHex
                  : '#F5C451'
            }
            strokeWidth="0.9"
          />
          <text
            x="300"
            y="24"
            textAnchor="middle"
            fill={
              entityAwakened
                ? '#FCA5A5'
                : bossTheme
                  ? bossTheme.accentHex
                  : '#F5C451'
            }
            fontFamily="monospace"
            fontSize="10"
            fontWeight="bold"
            letterSpacing="3"
          >
            {entityAwakened
              ? 'THE PROCTOR IS WATCHING · LAY CARDS BEFORE ZERO'
              : activeBoss && bossTheme
                ? `${activeBoss.name.toUpperCase()} PRESIDES · ${bossTheme.badgeText}`
                : 'SHOWOFF CASINO TABLE · LAY ANSWER LEFT TO RIGHT'}
          </text>
        </svg>

        {entityAwakened && (
          <DealerEntity
            secondsLeft={entitySecondsLeft}
            tabSwitchCount={tabSwitchCount}
            hasSelection={selectedCards.length > 0}
            corruptionLevel={corruptionLevel}
            reducedMotion={reducedMotion}
          />
        )}

        {activeBoss && (
          <BossDealerBanner
            boss={activeBoss}
            handsRemaining={handsRemaining}
            hasSelection={selectedCards.length > 0}
            secondsLeft={entitySecondsLeft}
            corrupted={Boolean(entityAwakened)}
          />
        )}

        {selectedCards.length === 0 ? (
          <div className="relative z-10 flex flex-col items-center gap-1.5 py-0.5">
            <div
              className={`hidden sm:flex items-center ${
                hasEntityOrBoss ? 'gap-1.5' : 'gap-2'
              }`}
              aria-hidden="true"
            >
              {Array.from({ length: 5 }).map((_, idx) => (
                <div
                  key={idx}
                  className={`casino-card-slot flex items-center justify-center font-mono-num font-bold text-[#F5C451]/45 ${
                    hasEntityOrBoss
                      ? 'h-[48px] w-[36px] sm:h-[54px] sm:w-[40px] rounded-[4px] text-[10px]'
                      : 'h-[68px] w-[50px] sm:h-[82px] sm:w-[60px] rounded-[5px] text-xs'
                  }`}
                >
                  {idx + 1}
                </div>
              ))}
            </div>
            <p
              className={`text-center font-medium text-[#E4F5EC]/90 ${
                hasEntityOrBoss ? 'text-xs' : 'text-sm'
              }`}
            >
              Deal cards from your hand onto the baize felt (or type letters/digits) to build your answer.
            </p>
          </div>
        ) : (
          <div className="relative z-10 flex flex-wrap items-center justify-center gap-2 sm:gap-2.5">
            <AnimatePresence mode="popLayout">
              {selectedCards.map((card, index) => {
                const mid = (selectedCards.length - 1) / 2;
                const tilt = Number(((index - mid) * 2.2).toFixed(2));
                return (
                  <motion.div
                    key={card.id}
                    layout={!reducedMotion}
                    initial={
                      reducedMotion ? false : { opacity: 0, y: 18, scale: 0.85 }
                    }
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    exit={
                      reducedMotion
                        ? { opacity: 0 }
                        : { opacity: 0, y: 14, scale: 0.8 }
                    }
                    transition={{ type: 'spring', stiffness: 420, damping: 24 }}
                    className="flex flex-col items-center gap-1.5"
                  >
                    <AnswerCardView
                      card={card}
                      cardSetId={cardSetId}
                      compact
                      spacious={!hasEntityOrBoss}
                      selected
                      fanRotate={tilt}
                      zIndex={index + 1}
                      hoverIndex={index}
                      idleSway={!reducedMotion}
                      reducedMotion={reducedMotion}
                      draggable
                      onDragStart={() => setDragIndex(index)}
                      onDragOver={(e) => e.preventDefault()}
                      onDrop={() => {
                        if (dragIndex !== null && dragIndex !== index) {
                          onMoveCard(dragIndex, index);
                        }
                        setDragIndex(null);
                      }}
                      onSelectCard={onRemoveCard}
                    />
                    {/* Tactile reorder & remove controls */}
                    <div className="flex items-center gap-1">
                      <button
                        type="button"
                        disabled={index === 0}
                        onClick={() => onMoveCard(index, index - 1)}
                        aria-label="Move card left"
                        className="rounded-[3px] border border-[#C89B3C]/60 bg-[#120A08] p-0.5 text-[#F2E8D5] hover:border-[#F5C451] disabled:opacity-30 cursor-pointer disabled:cursor-not-allowed"
                      >
                        <ArrowLeft className="h-3 w-3" />
                      </button>
                      <button
                        type="button"
                        onClick={() => onRemoveCard(card.id)}
                        aria-label="Remove card"
                        className="rounded-[3px] border border-[#C89B3C]/60 bg-[#120A08] p-0.5 text-[#EF6461] hover:border-[#EF6461] cursor-pointer"
                      >
                        <X className="h-3 w-3" />
                      </button>
                      <button
                        type="button"
                        disabled={index === selectedCards.length - 1}
                        onClick={() => onMoveCard(index, index + 1)}
                        aria-label="Move card right"
                        className="rounded-[3px] border border-[#C89B3C]/60 bg-[#120A08] p-0.5 text-[#F2E8D5] hover:border-[#F5C451] disabled:opacity-30 cursor-pointer disabled:cursor-not-allowed"
                      >
                        <ArrowRight className="h-3 w-3" />
                      </button>
                    </div>
                  </motion.div>
                );
              })}
            </AnimatePresence>
          </div>
        )}
      </div>
      </div>
    </div>
  );
});
