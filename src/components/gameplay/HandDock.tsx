import {
  ArrowDownAZ,
  Eraser,
  Layers,
  Play,
  RotateCcw,
  Trash2,
} from 'lucide-react';
import { useEffect, useState } from 'react';
import { AnswerCardView } from '@/components/cards/AnswerCardView';
import balance from '@/data/balance.json';
import type { AnswerCard, HandSortMode } from '@/types/game';

interface HandDockProps {
  hand: AnswerCard[];
  selectedCardIds: string[];
  handsRemaining: number;
  discardsRemaining: number;
  skipsRemaining: number;
  sortMode: HandSortMode;
  disabled: boolean;
  reducedMotion: boolean;
  onToggleCard: (cardId: string) => void;
  onSubmitAnswer: () => void;
  onDiscard: () => void;
  onClear: () => void;
  onSkipQuestion: () => void;
  onChangeSort: (mode: HandSortMode) => void;
  onInspectDeck: () => void;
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

export function HandDock({
  hand,
  selectedCardIds,
  handsRemaining,
  discardsRemaining,
  skipsRemaining,
  sortMode,
  disabled,
  reducedMotion,
  onToggleCard,
  onSubmitAnswer,
  onDiscard,
  onClear,
  onSkipQuestion,
  onChangeSort,
  onInspectDeck,
}: HandDockProps) {
  const isMobile = useIsMobile();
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
              inHandFan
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
              className={
                mobileRow ? '' : 'first:ml-0 sm:-ml-[15px] lg:-ml-[11px]'
              }
              onClick={() => onToggleCard(card.id)}
            />
          );
        })}
      </div>
    );
  };

  return (
    <div className="broadcast-panel rounded-[6px] p-2.5 sm:p-3">
      {/* Sort & Deck Controls */}
      <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-1.5">
          <ArrowDownAZ className="h-4 w-4 text-[#B8AED1]" />
          <span className="font-mono-num text-xs font-semibold uppercase tracking-wider text-[#B8AED1]">
            Sort:
          </span>
          {SORT_OPTIONS.map((opt) => (
            <button
              key={opt.mode}
              type="button"
              onClick={() => onChangeSort(opt.mode)}
              className={`rounded-[3px] border px-2 py-0.5 font-mono-num text-xs font-semibold transition-colors cursor-pointer ${
                sortMode === opt.mode
                  ? 'border-[#F5C451] bg-[#F5C451]/20 text-[#F5C451]'
                  : 'border-[#413363] bg-[#101521] text-[#D8CEE8] hover:border-[#9B6DFF]'
              }`}
            >
              {opt.label}
            </button>
          ))}
        </div>

        <div className="flex items-center gap-2">
          <span className="hidden md:inline font-mono-num text-[11px] text-[#8D82AB]">
            Keys: A–Z / 0–9 select • Backspace undo • Enter play • Esc clear
          </span>
          <button
            type="button"
            onClick={onInspectDeck}
            className="flex items-center gap-1.5 rounded-[3px] border border-[#413363] bg-[#101521] px-2.5 py-1 font-mono-num text-xs font-semibold text-[#D8CEE8] hover:border-[#55DDE0] hover:text-[#F2E8D5] cursor-pointer"
          >
            <Layers className="h-3.5 w-3.5 text-[#55DDE0]" />
            View Deck
          </button>
        </div>
      </div>

      {/* Held-in-Hand Curved Card Fan */}
      <div
        data-tour="hand-fan"
        className="held-hand-felt relative flex min-h-[138px] sm:min-h-[138px] items-end justify-center overflow-x-clip overflow-y-visible rounded-[4px] px-1 pt-4 pb-5 sm:px-3 sm:pt-4 sm:pb-4"
      >
        {isMobile ? (
          <div className="flex w-full flex-col items-center gap-5">
            {renderFanRow(hand.slice(0, 5), 0, true)}
            {hand.length > 5 && renderFanRow(hand.slice(5), 5, true)}
          </div>
        ) : (
          renderFanRow(hand, 0, false)
        )}
      </div>

      {/* Action Buttons Row */}
      <div
        data-tour="action-buttons"
        className="mt-2 flex flex-wrap items-center justify-between gap-2 border-t border-[#413363] pt-2.5"
      >
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            disabled={!canSubmit}
            onClick={onSubmitAnswer}
            className="arcade-btn flex items-center gap-2 rounded-[4px] border-2 border-[#65D6A6] bg-[#65D6A6] px-5 sm:px-6 py-2.5 font-pixel text-sm sm:text-base font-bold tracking-wider uppercase text-[#0E291F] shadow-[0_4px_0_#246B4F] hover:brightness-105 disabled:opacity-40 disabled:shadow-none cursor-pointer disabled:cursor-not-allowed"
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
            className="arcade-btn flex items-center gap-1.5 rounded-[4px] border-2 border-[#EF6461] bg-[#EF6461]/18 px-3.5 py-2 font-pixel text-xs sm:text-sm font-bold tracking-wider uppercase text-[#F2E8D5] hover:bg-[#EF6461]/30 disabled:opacity-35 cursor-pointer disabled:cursor-not-allowed"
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
            className="arcade-btn flex items-center gap-1.5 rounded-[4px] border border-[#413363] bg-[#101521] px-3 py-2 font-mono-num text-xs sm:text-sm font-semibold text-[#D8CEE8] hover:border-[#F5C451] hover:text-[#F2E8D5] disabled:opacity-35 cursor-pointer disabled:cursor-not-allowed"
          >
            <Eraser className="h-4 w-4" />
            Clear
          </button>
        </div>

        <button
          type="button"
          disabled={disabled || skipsRemaining <= 0}
          onClick={onSkipQuestion}
          className="arcade-btn flex items-center gap-1.5 rounded-[4px] border border-[#F5C451]/60 bg-[#292039] px-3.5 py-2 font-pixel text-xs sm:text-sm font-bold tracking-wider uppercase text-[#F5C451] hover:border-[#F5C451] disabled:opacity-35 cursor-pointer disabled:cursor-not-allowed"
        >
          <RotateCcw className="h-4 w-4" />
          Skip Question ({skipsRemaining})
        </button>
      </div>
    </div>
  );
}
