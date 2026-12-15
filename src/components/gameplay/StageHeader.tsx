import { BookOpen, Sparkles } from 'lucide-react';
import { DeckBackArt } from '@/components/cards/DeckBackArt';
import { ScholarCardView } from '@/components/cards/ScholarCardView';
import balance from '@/data/balance.json';
import type { ActiveRunState } from '@/types/game';

interface StageHeaderProps {
  run: ActiveRunState;
  reducedMotion?: boolean;
  onInspectDeck: () => void;
}

export function StageHeader({
  run,
  reducedMotion = false,
  onInspectDeck,
}: StageHeaderProps) {
  const maxScholars = balance.roundDefaults.maxScholarSlots;
  const maxConsumables = balance.roundDefaults.maxConsumableSlots;

  return (
    <div
      data-tour="deck-pile"
      className="flex flex-wrap items-center justify-between gap-3"
    >
      {/* Vintage Scholar Rack */}
      <div className="broadcast-panel flex flex-1 min-w-[240px] items-center justify-between gap-3 rounded-[6px] px-3 py-2">
        <div className="flex items-center gap-2">
          <Sparkles className="h-4 w-4 text-[#9B6DFF]" />
          <span className="font-pixel text-xs sm:text-sm font-bold tracking-wider uppercase text-[#F2E8D5]">
            Scholars ({run.scholars.length}/{maxScholars})
          </span>
        </div>
        <div className="flex items-center gap-1.5">
          {Array.from({ length: maxScholars }).map((_, idx) => {
            const scholar = run.scholars[idx];
            if (scholar) {
              return (
                <ScholarCardView
                  key={scholar.id}
                  scholar={scholar}
                  compact
                  reducedMotion={reducedMotion}
                />
              );
            }
            return (
              <div
                key={idx}
                title="Empty Scholar Slot — Collect passive Scholars in Phases 3–4"
                className="flex h-10 w-8 sm:h-11 sm:w-9 items-center justify-center rounded-[4px] border border-dashed border-[#49386E] bg-[#101521]/80 font-mono-num text-[10px] text-[#6E658C]"
              >
                {idx + 1}
              </div>
            );
          })}
        </div>
      </div>

      {/* Consumables & Tactile Deck Stack */}
      <div className="flex items-center gap-2.5">
        <div className="broadcast-panel hidden sm:flex items-center gap-2 rounded-[6px] px-3 py-2">
          <BookOpen className="h-4 w-4 text-[#55DDE0]" />
          <span className="font-pixel text-xs font-bold tracking-wider uppercase text-[#F2E8D5]">
            Items
          </span>
          <div className="flex items-center gap-1.5">
            {Array.from({ length: maxConsumables }).map((_, idx) => (
              <div
                key={idx}
                title="Empty Consumable Slot (Unlocks in Phase 3)"
                className="flex h-10 w-8 items-center justify-center rounded-[4px] border border-dashed border-[#49386E] bg-[#101521]/80 font-mono-num text-[10px] text-[#6E658C]"
              >
                —
              </div>
            ))}
          </div>
        </div>

        <button
          type="button"
          onClick={onInspectDeck}
          className="broadcast-panel arcade-btn flex items-center gap-2.5 rounded-[6px] px-3 py-1.5 text-left hover:border-[#F5C451] cursor-pointer"
        >
          <DeckBackArt deckId={run.deckId} size="sm" />
          <div>
            <div className="font-mono-num text-[10px] font-semibold tracking-wider uppercase text-[#B8AED1]">
              Deck Pile
            </div>
            <div className="font-mono-num text-sm font-bold text-[#F2E8D5]">
              {run.drawPile.length} / {run.permanentDeck.length}
            </div>
          </div>
        </button>
      </div>
    </div>
  );
}
