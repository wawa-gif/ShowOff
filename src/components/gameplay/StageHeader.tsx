import { BookOpen, Sparkles } from 'lucide-react';
import { memo } from 'react';
import { ConsumableCardView } from '@/components/cards/ConsumableCardView';
import { DeckBackArt } from '@/components/cards/DeckBackArt';
import { ScholarCardView } from '@/components/cards/ScholarCardView';
import { SeasonalEmblem } from '@/components/common/SeasonalDecor';
import balance from '@/data/balance.json';
import type { SeasonThemeConfig } from '@/theme/seasonalThemes';
import type { ActiveRunState } from '@/types/game';

interface StageHeaderProps {
  run: ActiveRunState;
  seasonTheme: SeasonThemeConfig;
  reducedMotion?: boolean;
  onInspectDeck: () => void;
  onClickScholar?: (index: number) => void;
  onUseConsumable?: (index: number) => void;
}

export const StageHeader = memo(function StageHeader({
  run,
  seasonTheme,
  reducedMotion = false,
  onInspectDeck,
  onClickScholar,
  onUseConsumable,
}: StageHeaderProps) {
  const maxScholars = balance.roundDefaults.maxScholarSlots;
  const maxConsumables = balance.roundDefaults.maxConsumableSlots;
  const consumables = run.consumables ?? [];

  return (
    <div
      data-tour="deck-pile"
      className="flex flex-wrap items-stretch justify-between gap-2 sm:gap-3"
    >
      {/* Holiday-Themed Scholar Rack */}
      <div className="broadcast-panel relative flex flex-1 min-w-0 sm:min-w-[240px] flex-col overflow-hidden rounded-[8px]">
        <div className="seasonal-trim-bar h-1 sm:h-1.5 w-full" aria-hidden="true" />
        <div className="flex flex-1 flex-wrap items-center justify-between gap-2 sm:gap-3 px-2.5 py-2 sm:px-4 sm:py-2.5">
          <div className="flex items-center gap-1.5 sm:gap-2">
            <SeasonalEmblem
              seasonId={seasonTheme.id}
              className="h-3.5 w-3.5 sm:h-4 sm:w-4 shrink-0"
            />
            <Sparkles
              className="h-3.5 w-3.5 sm:h-4 sm:w-4 shrink-0"
              style={{ color: seasonTheme.accentPrimary }}
            />
            <span className="font-pixel text-xs sm:text-base font-bold tracking-wider uppercase text-[#F2E8D5]">
              Scholars ({run.scholars.length}/{maxScholars})
            </span>
          </div>
          <div className="flex items-center gap-1.5 sm:gap-2">
            {Array.from({ length: maxScholars }).map((_, idx) => {
              const scholar = run.scholars[idx];
              if (scholar) {
                const isDisabled = run.disabledScholarId === scholar.id;
                return (
                  <div
                    key={scholar.id}
                    className={`relative ${isDisabled ? 'opacity-45 grayscale' : ''}`}
                    title={
                      isDisabled
                        ? 'Disabled for this question by The Principal'
                        : undefined
                    }
                  >
                    <ScholarCardView
                      scholar={scholar}
                      compact
                      reducedMotion={reducedMotion}
                      onClick={
                        onClickScholar ? () => onClickScholar(idx) : undefined
                      }
                    />
                    {isDisabled && (
                      <span className="pointer-events-none absolute inset-x-0.5 bottom-1 z-20 rounded-[2px] border border-[#EF4444] bg-[#450A0A]/95 px-1 py-0.5 text-center font-mono-num text-[7px] font-extrabold uppercase text-[#FCA5A5]">
                        SEALED
                      </span>
                    )}
                  </div>
                );
              }
              return (
                <div
                  key={idx}
                  title="Empty Scholar Slot — Hire Scholars in the Broadcast Store after clearing rounds"
                  className="seasonal-slot-well flex h-11 w-9 sm:h-16 sm:w-12 xl:h-[72px] xl:w-[54px] flex-col items-center justify-center rounded-[5px] font-mono-num text-[10px] sm:text-xs font-semibold leading-tight"
                >
                  <span className="opacity-70">{idx + 1}</span>
                  <span className="text-[10px] sm:text-[11px] opacity-65">
                    {seasonTheme.slotEmptyGlyph}
                  </span>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* Holiday-Themed Items & Tactile Deck Stack */}
      <div className="flex w-full sm:w-auto flex-wrap items-stretch gap-2 sm:gap-3">
        <div className="broadcast-panel relative flex flex-1 sm:flex-initial flex-col overflow-hidden rounded-[8px]">
          <div className="seasonal-trim-bar h-1 sm:h-1.5 w-full" aria-hidden="true" />
          <div className="flex flex-1 items-center justify-between sm:justify-start gap-2 sm:gap-3 px-2.5 py-2 sm:px-4 sm:py-2.5">
            <div className="flex items-center gap-1.5 sm:gap-2">
              <SeasonalEmblem
                seasonId={seasonTheme.id}
                className="h-3.5 w-3.5 sm:h-4 sm:w-4 shrink-0"
              />
              <BookOpen
                className="h-3.5 w-3.5 sm:h-4 sm:w-4 shrink-0"
                style={{ color: seasonTheme.accentSecondary }}
              />
              <span className="font-pixel text-xs sm:text-base font-bold tracking-wider uppercase text-[#F2E8D5]">
                Items ({consumables.length}/{maxConsumables})
              </span>
            </div>
            <div className="flex items-center gap-1.5 sm:gap-2">
              {Array.from({ length: maxConsumables }).map((_, idx) => {
                const item = consumables[idx];
                if (item) {
                  return (
                    <ConsumableCardView
                      key={item.instanceId ?? `${item.id}_${idx}`}
                      consumable={item}
                      compact
                      reducedMotion={reducedMotion}
                      onClick={
                        onUseConsumable ? () => onUseConsumable(idx) : undefined
                      }
                    />
                  );
                }
                return (
                  <div
                    key={idx}
                    title="Empty Item Slot — Buy single-use Items in the Broadcast Store"
                    className="seasonal-slot-well flex h-11 w-9 sm:h-16 sm:w-12 xl:h-[72px] xl:w-[54px] flex-col items-center justify-center rounded-[5px] font-mono-num text-xs font-semibold"
                  >
                    <span className="text-xs sm:text-sm opacity-75">
                      {seasonTheme.slotEmptyGlyph}
                    </span>
                  </div>
                );
              })}
            </div>
          </div>
        </div>

        <button
          type="button"
          onClick={onInspectDeck}
          className="broadcast-panel arcade-btn touch-manipulation-safe relative flex flex-col overflow-hidden rounded-[8px] text-left hover:border-[#F5C451] cursor-pointer"
        >
          <div className="seasonal-trim-bar h-1 sm:h-1.5 w-full" aria-hidden="true" />
          <div className="flex flex-1 items-center gap-2 sm:gap-3 px-2.5 py-2 sm:px-4 sm:py-2.5">
            <DeckBackArt deckId={run.deckId} size="sm" />
            <div>
              <div
                className="font-mono-num text-[10px] sm:text-[11px] font-semibold tracking-wider uppercase"
                style={{ color: seasonTheme.badgeColor }}
              >
                Deck
              </div>
              <div className="font-mono-num text-sm sm:text-lg font-bold text-[#F2E8D5]">
                {run.drawPile.length}/{run.permanentDeck.length}
              </div>
            </div>
          </div>
        </button>
      </div>
    </div>
  );
});
