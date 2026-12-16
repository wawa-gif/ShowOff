import { useState } from 'react';
import { Modal } from '@/components/common/Modal';
import { SUIT_META, SuitIcon } from '@/components/common/SuitIcon';
import { summarizeDeck } from '@/engine/deckEngine';
import { ENHANCEMENT_META } from '@/theme/tokens';
import type { ActiveRunState, AnswerCard } from '@/types/game';

interface DeckInspectorModalProps {
  open: boolean;
  run: ActiveRunState;
  onClose: () => void;
}

type TabKey = 'draw' | 'hand' | 'discard' | 'full';

function CardMiniGrid({ cards }: { cards: readonly AnswerCard[] }) {
  if (cards.length === 0) {
    return (
      <div className="rounded border border-dashed border-[#334155] p-6 text-center text-sm text-[#64748b]">
        No cards in this pile.
      </div>
    );
  }

  const sorted = [...cards].sort((a, b) => a.value.localeCompare(b.value));

  return (
    <div className="grid grid-cols-4 sm:grid-cols-6 md:grid-cols-8 gap-2">
      {sorted.map((card) => {
        const enhMeta = ENHANCEMENT_META[card.enhancement];
        const hasEnh = card.enhancement !== 'none';
        return (
          <div
            key={card.id}
            title={
              hasEnh ? `${enhMeta.label}: ${enhMeta.summary}` : undefined
            }
            className={`relative flex items-center justify-between overflow-hidden rounded-[3px] border border-[#35291E] bg-[#F2E8D5] px-2 py-1.5 text-[#171326] ${enhMeta.cssClass}`}
          >
            <div className="flex items-center gap-1">
              <SuitIcon suit={card.suit} surface="light" className="h-3.5 w-3.5" />
              <span className="font-card-serif text-sm font-bold">{card.value}</span>
            </div>
            <div className="flex flex-col items-end leading-none">
              <span className="font-mono-num text-[10px] font-bold text-[#101521]">
                +{card.points}
              </span>
              {hasEnh && (
                <span
                  className={`font-mono-num mt-0.5 rounded-[2px] px-1 py-[1px] text-[7px] font-bold uppercase ${enhMeta.badgeClass}`}
                >
                  {enhMeta.shortTag}
                </span>
              )}
            </div>
          </div>
        );
      })}
    </div>
  );
}

export function DeckInspectorModal({
  open,
  run,
  onClose,
}: DeckInspectorModalProps) {
  const [tab, setTab] = useState<TabKey>('draw');

  const piles: Record<TabKey, { label: string; cards: AnswerCard[] }> = {
    draw: { label: `Draw Pile (${run.drawPile.length})`, cards: run.drawPile },
    hand: { label: `In Hand (${run.hand.length})`, cards: run.hand },
    discard: {
      label: `Discard (${run.discardPile.length})`,
      cards: run.discardPile,
    },
    full: {
      label: `Full Deck (${run.permanentDeck.length})`,
      cards: run.permanentDeck,
    },
  };

  const activeCards = piles[tab].cards;
  const summary = summarizeDeck(activeCards);

  return (
    <Modal
      open={open}
      onClose={onClose}
      title="Deck Inspector"
      subtitle="Inspect remaining draw pile, hand, discard pile, and suit balance"
      maxWidthClass="max-w-3xl"
    >
      <div className="space-y-4">
        {/* Pile Tabs */}
        <div className="flex flex-wrap gap-2">
          {(Object.keys(piles) as TabKey[]).map((key) => (
            <button
              key={key}
              type="button"
              onClick={() => setTab(key)}
              className={`rounded-[3px] border px-3 py-1.5 font-pixel text-xs font-bold uppercase cursor-pointer ${
                tab === key
                  ? 'border-[#F5C451] bg-[#F5C451] text-[#171326]'
                  : 'border-[#413363] bg-[#101521] text-[#D8CEE8] hover:border-[#F5C451]'
              }`}
            >
              {piles[key].label}
            </button>
          ))}
        </div>

        {/* Summary Strip */}
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-[4px] border border-[#413363] bg-[#101521] px-3.5 py-2.5 text-xs">
          <div className="flex items-center gap-4">
            <span>
              Letters:{' '}
              <strong className="font-mono-num text-[#55DDE0]">
                {summary.letterCount}
              </strong>
            </span>
            <span>
              Numbers:{' '}
              <strong className="font-mono-num text-[#F5C451]">
                {summary.numberCount}
              </strong>
            </span>
          </div>

          <div className="flex items-center gap-3">
            {(['hearts', 'diamonds', 'clubs', 'spades'] as const).map((s) => (
              <span key={s} className="flex items-center gap-1">
                <SuitIcon suit={s} surface="dark" className="h-3.5 w-3.5" />
                <span className="font-mono-num text-[#F2E8D5]">
                  {summary.suitCounts[s]}
                </span>
                <span className="sr-only">{SUIT_META[s].label}</span>
              </span>
            ))}
          </div>
        </div>

        <CardMiniGrid cards={activeCards} />
      </div>
    </Modal>
  );
}
