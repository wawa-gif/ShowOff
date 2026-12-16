import {
  ArrowDownAZ,
  Eraser,
  Layers,
  Palette,
  Play,
  RotateCcw,
  Trash2,
} from 'lucide-react';
import { memo, useEffect, useState } from 'react';
import { AnswerCardView } from '@/components/cards/AnswerCardView';
import { SymbioteHandTendrils } from '@/components/gameplay/DealerEntity';
import balance from '@/data/balance.json';
import { getPlaymat } from '@/theme/cosmetics';
import type {
  AnswerCard,
  CardSetId,
  HandSortMode,
  PlaymatId,
} from '@/types/game';

interface HandDockProps {
  hand: AnswerCard[];
  selectedCardIds: string[];
  handsRemaining: number;
  discardsRemaining: number;
  skipsRemaining: number;
  sortMode: HandSortMode;
  playmatId: PlaymatId;
  cardSetId: CardSetId;
  disabled: boolean;
  compactLayout?: boolean;
  reducedMotion: boolean;
  entityAwakened?: boolean;
  corruptionLevel?: number;
  onToggleCard: (cardId: string) => void;
  onSubmitAnswer: () => void;
  onDiscard: () => void;
  onClear: () => void;
  onSkipQuestion: () => void;
  onChangeSort: (mode: HandSortMode) => void;
  onInspectDeck: () => void;
  onOpenWardrobe: () => void;
}

const SORT_OPTIONS: Array<{ mode: HandSortMode; label: string }> = [
  { mode: 'dealt', label: 'Dealt' },
  { mode: 'alpha', label: 'A–Z' },
  { mode: 'suit', label: 'Suit' },
  { mode: 'points', label: 'Pts' },
];

function useIsMobile(): boolean {
  const [isMobile, setIsMobile] = useState(() => {
    if (typeof window === 'undefined' || !window.matchMedia) return false;
    return window.matchMedia('(max-width: 639px)').matches;
  });

  useEffect(() => {
    if (typeof window === 'undefined' || !window.matchMedia) return;
    const mq = window.matchMedia('(max-width: 639px)');
    const onChange = () => setIsMobile(mq.matches);
    onChange();
    mq.addEventListener('change', onChange);
    return () => mq.removeEventListener('change', onChange);
  }, []);

  return isMobile;
}

export const HandDock = memo(function HandDock({
  hand,
  selectedCardIds,
  handsRemaining,
  discardsRemaining,
  skipsRemaining,
  sortMode,
  playmatId,
  cardSetId,
  disabled,
  compactLayout = false,
  reducedMotion,
  entityAwakened = false,
  corruptionLevel = 0,
  onToggleCard,
  onSubmitAnswer,
  onDiscard,
  onClear,
  onSkipQuestion,
  onChangeSort,
  onInspectDeck,
  onOpenWardrobe,
}: HandDockProps) {
  const isMobile = useIsMobile();
  const playmat = getPlaymat(playmatId);
  const maxDiscard = balance.roundDefaults.maxDiscardSelection;
  const canSubmit =
    !disabled && selectedCardIds.length > 0 && handsRemaining > 0;
  const canDiscard =
    !disabled &&
    selectedCardIds.length > 0 &&
    selectedCardIds.length <= maxDiscard &&
    discardsRemaining > 0;

  const renderFanRow = (
    cards: AnswerCard[],
    indexOffset: number,
    mobileRow: boolean
  ) => {
    const mid = (cards.length - 1) / 2;
    const maxRot = mobileRow ? 7.5 : 13;
    const maxDrop = mobileRow ? 8 : 20;

    return (
      <div
        className={
          mobileRow
            ? 'flex items-end justify-center gap-1.5'
            : 'flex items-end justify-center'
        }
      >
        {cards.map((card, localIdx) => {
          const globalIdx = indexOffset + localIdx;
          const orderIdx = selectedCardIds.indexOf(card.id);
          const isSelected = orderIdx !== -1;
          const norm = mid > 0 ? (localIdx - mid) / mid : 0;
          const fanRotate = Number((norm * maxRot).toFixed(2));
          const fanY = Math.round(norm * norm * maxDrop);

          return (
            <AnswerCardView
              key={card.id}
              card={card}
              cardSetId={cardSetId}
              inHandFan
              spacious={!compactLayout}
              fanRotate={fanRotate}
              fanY={fanY}
              zIndex={isSelected ? 22 + localIdx : localIdx + 1}
              dealIndex={globalIdx}
              hoverIndex={globalIdx}
              idleSway={!disabled && !reducedMotion}
              selected={isSelected}
              selectionOrder={isSelected ? orderIdx + 1 : undefined}
              disabled={disabled}
              reducedMotion={reducedMotion}
              className={`${
                mobileRow
                  ? ''
                  : compactLayout
                    ? 'first:ml-0 sm:-ml-[15px] lg:-ml-[11px]'
                    : 'first:ml-0 sm:-ml-[16px] lg:-ml-[22px] xl:-ml-[14px] 2xl:-ml-[8px]'
              } ${
                entityAwakened && corruptionLevel >= 4 && globalIdx % 3 === 0
                  ? 'corrupt-card-taint'
                  : ''
              }`}
              onSelectCard={onToggleCard}
            />
          );
        })}
      </div>
    );
  };

  return (
    <div
      className={`${playmat.railClass} relative rounded-[10px] ${
        compactLayout
          ? 'p-2 sm:p-2.5'
          : 'flex flex-1 flex-col p-2.5 sm:p-3.5'
      }`}
    >
      {entityAwakened && corruptionLevel >= 2 && (
        <SymbioteHandTendrils
          corruptionLevel={corruptionLevel}
          reducedMotion={reducedMotion}
        />
      )}
      {/* Sort, Customize Playmat/Cards & Deck Controls */}
      <div
        className={`flex flex-wrap items-center justify-between gap-2 px-0.5 ${
          compactLayout ? 'mb-1.5' : 'mb-2'
        }`}
      >
        <div className="flex items-center gap-1.5">
          <ArrowDownAZ className="h-4 w-4 text-[#F5C451]" />
          <span
            className={`font-mono-num font-semibold uppercase tracking-wider text-[#F2E8D5] ${
              compactLayout ? 'text-xs' : 'text-xs sm:text-sm'
            }`}
          >
            Sort:
          </span>
          {SORT_OPTIONS.map((opt) => (
            <button
              key={opt.mode}
              type="button"
              onClick={() => onChangeSort(opt.mode)}
              className={`rounded-[3px] border font-mono-num font-semibold transition-colors cursor-pointer ${
                compactLayout ? 'px-2 py-0.5 text-xs' : 'px-2.5 py-1 text-xs sm:text-sm'
              } ${
                sortMode === opt.mode
                  ? 'border-[#F5C451] bg-[#F5C451] text-[#171326]'
                  : 'border-[#C89B3C]/45 bg-[#120A08]/85 text-[#F2E8D5] hover:border-[#F5C451]'
              }`}
            >
              {opt.label}
            </button>
          ))}
        </div>

        <div className={`flex items-center ${compactLayout ? 'gap-1.5' : 'gap-2'}`}>
          <span
            className={`hidden xl:inline font-mono-num text-[#F2E8D5]/70 mr-1 ${
              compactLayout ? 'text-[11px]' : 'text-xs'
            }`}
          >
            Keys: A–Z / 0–9 • Backspace • Enter • Esc
          </span>
          <button
            type="button"
            onClick={onOpenWardrobe}
            title={`Customize Playmat & Card Set (${playmat.name})`}
            className={`flex items-center gap-1.5 rounded-[3px] border border-[#C89B3C]/65 bg-[#120A08]/90 font-mono-num font-semibold text-[#F5C451] hover:border-[#F5C451] cursor-pointer ${
              compactLayout ? 'px-2.5 py-1 text-xs' : 'px-3 py-1 text-xs sm:text-sm'
            }`}
          >
            <Palette className={compactLayout ? 'h-3.5 w-3.5' : 'h-4 w-4'} />
            <span>Style</span>
          </button>
          <button
            type="button"
            onClick={onInspectDeck}
            className={`flex items-center gap-1.5 rounded-[3px] border border-[#C89B3C]/65 bg-[#120A08]/90 font-mono-num font-semibold text-[#55DDE0] hover:border-[#55DDE0] cursor-pointer ${
              compactLayout ? 'px-2.5 py-1 text-xs' : 'px-3 py-1 text-xs sm:text-sm'
            }`}
          >
            <Layers className={compactLayout ? 'h-3.5 w-3.5' : 'h-4 w-4'} />
            View Deck
          </button>
        </div>
      </div>

      {/* Customizable Held-Hand Casino Playmat */}
      <div
        data-tour="hand-fan"
        className={`${playmat.feltClass} relative flex justify-center overflow-x-clip overflow-y-visible rounded-[6px] ${
          compactLayout
            ? 'min-h-[132px] sm:min-h-[140px] items-end px-1 pt-4 pb-4 sm:px-3 sm:pt-4 sm:pb-4'
            : 'flex-1 min-h-[164px] sm:min-h-[184px] xl:min-h-[208px] items-center px-1 pt-5 pb-6 sm:px-4 sm:pt-6 sm:pb-7'
        }`}
      >
        {/* Subtle Gold-Leaf Hand Zone Arc */}
        <svg
          aria-hidden="true"
          viewBox="0 0 600 120"
          preserveAspectRatio="none"
          className="pointer-events-none absolute inset-0 h-full w-full opacity-25"
        >
          <path
            d="M 40 16 Q 300 92 560 16"
            fill="none"
            stroke={playmat.accentHex}
            strokeWidth="1.2"
            strokeDasharray="5 4"
          />
          <text
            x="300"
            y="18"
            textAnchor="middle"
            fill={playmat.accentHex}
            fontFamily="monospace"
            fontSize="9"
            fontWeight="bold"
            letterSpacing="3"
          >
            {playmat.name.toUpperCase()} · PLAYER HAND
          </text>
        </svg>

        {isMobile ? (
          <div className="relative z-10 flex w-full flex-col items-center gap-5">
            {renderFanRow(hand.slice(0, 5), 0, true)}
            {hand.length > 5 && renderFanRow(hand.slice(5), 5, true)}
          </div>
        ) : (
          <div className="relative z-10">{renderFanRow(hand, 0, false)}</div>
        )}
      </div>

      {/* Action Buttons Row */}
      <div
        data-tour="action-buttons"
        className={`flex flex-wrap items-center justify-between gap-2 pt-0.5 ${
          compactLayout ? 'mt-2' : 'mt-2.5'
        }`}
      >
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            disabled={!canSubmit}
            onClick={onSubmitAnswer}
            className={`arcade-btn flex items-center gap-2 rounded-[4px] border-2 border-[#65D6A6] bg-[#65D6A6] font-pixel text-sm sm:text-base font-bold tracking-wider uppercase text-[#0E291F] shadow-[0_4px_0_#246B4F] hover:brightness-105 disabled:opacity-40 disabled:shadow-none cursor-pointer disabled:cursor-not-allowed ${
              compactLayout ? 'px-5 sm:px-6 py-2' : 'px-6 sm:px-7 py-2.5'
            }`}
          >
            <Play className="h-4 w-4 fill-current" />
            Play Answer ({selectedCardIds.length})
          </button>

          <button
            type="button"
            disabled={!canDiscard}
            onClick={onDiscard}
            title={
              selectedCardIds.length > maxDiscard
                ? `Select at most ${maxDiscard} cards to discard`
                : 'Discard selected cards and draw replacements'
            }
            className={`arcade-btn flex items-center gap-1.5 rounded-[4px] border-2 border-[#EF6461] bg-[#2D1016] font-pixel text-xs sm:text-sm font-bold tracking-wider uppercase text-[#F2E8D5] hover:bg-[#4A1721] disabled:opacity-35 cursor-pointer disabled:cursor-not-allowed ${
              compactLayout ? 'px-3.5 py-2' : 'px-4 py-2.5'
            }`}
          >
            <Trash2 className="h-4 w-4 text-[#EF6461]" />
            Discard
            {selectedCardIds.length > maxDiscard
              ? ` (Max ${maxDiscard})`
              : ` (${discardsRemaining})`}
          </button>

          <button
            type="button"
            disabled={disabled || selectedCardIds.length === 0}
            onClick={onClear}
            className={`arcade-btn flex items-center gap-1.5 rounded-[4px] border border-[#C89B3C]/60 bg-[#120A08] font-mono-num text-xs sm:text-sm font-semibold text-[#F2E8D5] hover:border-[#F5C451] disabled:opacity-35 cursor-pointer disabled:cursor-not-allowed ${
              compactLayout ? 'px-3 py-2' : 'px-4 py-2.5'
            }`}
          >
            <Eraser className="h-4 w-4" />
            Clear
          </button>
        </div>

        <button
          type="button"
          disabled={disabled || skipsRemaining <= 0}
          onClick={onSkipQuestion}
          className={`arcade-btn flex items-center gap-1.5 rounded-[4px] border border-[#F5C451]/70 bg-[#1F120E] font-pixel text-xs sm:text-sm font-bold tracking-wider uppercase text-[#F5C451] hover:border-[#F5C451] disabled:opacity-35 cursor-pointer disabled:cursor-not-allowed ${
            compactLayout ? 'px-3.5 py-2' : 'px-4 py-2.5'
          }`}
        >
          <RotateCcw className="h-4 w-4" />
          Skip Question ({skipsRemaining})
        </button>
      </div>
    </div>
  );
});
