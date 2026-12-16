import { ArrowLeft, Dices, Lock, Play } from 'lucide-react';
import { useState } from 'react';
import { DeckBackArt } from '@/components/cards/DeckBackArt';
import decksRaw from '@/data/decks.json';
import type { DeckDefinition } from '@/types/game';

interface DeckSelectionScreenProps {
  onBack: () => void;
  onStartRun: (deckId: string, customSeed?: string) => void;
}

const DECKS = decksRaw as DeckDefinition[];

export function DeckSelectionScreen({
  onBack,
  onStartRun,
}: DeckSelectionScreenProps) {
  const [selectedDeckId, setSelectedDeckId] = useState<string>('standard');
  const [customSeed, setCustomSeed] = useState<string>('');

  const selectedDeck =
    DECKS.find((d) => d.id === selectedDeckId) ?? DECKS[0];

  return (
    <div className="relative z-10 mx-auto flex min-h-[100dvh] max-w-5xl flex-col justify-center px-3 sm:px-4 py-5 sm:py-8 safe-pb">
      <div className="mb-4 sm:mb-6 flex flex-wrap items-center justify-between gap-2 sm:gap-3">
        <button
          type="button"
          onClick={onBack}
          className="arcade-btn touch-manipulation-safe flex items-center gap-2 rounded-[4px] border border-[#413363] bg-[#211A33] px-3.5 py-2 font-pixel text-xs font-bold uppercase tracking-wider text-[#F2E8D5] hover:border-[#F5C451] cursor-pointer"
        >
          <ArrowLeft className="h-4 w-4" />
          Back
        </button>

        <h1 className="font-marquee text-2xl sm:text-4xl uppercase tracking-wide text-[#F5C451]">
          Select Contestant Deck
        </h1>

        <div className="w-20 hidden sm:block" />
      </div>

      {/* Physical Deck Showcase Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5">
        {DECKS.map((deck) => {
          const isUnlocked = deck.unlockedByDefault;
          const isSelected = selectedDeckId === deck.id;

          return (
            <button
              key={deck.id}
              type="button"
              disabled={!isUnlocked}
              onClick={() => setSelectedDeckId(deck.id)}
              className={`group broadcast-panel flex flex-col justify-between rounded-[6px] p-4 text-left transition-all ${
                !isUnlocked
                  ? 'opacity-55 cursor-not-allowed'
                  : isSelected
                    ? 'border-[#F5C451] ring-2 ring-[#F5C451]/50 cursor-pointer'
                    : 'hover:border-[#9B6DFF] cursor-pointer'
              }`}
            >
              <div>
                <div className="mb-2 flex items-center justify-between gap-2">
                  <span
                    className="rounded-[2px] px-1.5 py-0.5 font-mono-num text-[9px] font-bold uppercase text-[#101521]"
                    style={{ backgroundColor: deck.badgeColor }}
                  >
                    {isSelected ? 'ACTIVE' : 'DECK'}
                  </span>
                  {!isUnlocked && (
                    <span className="flex items-center gap-1 rounded-[2px] bg-[#101521] px-1.5 py-0.5 font-mono-num text-[10px] font-bold uppercase text-[#B8AED1]">
                      <Lock className="h-3 w-3" />
                      Locked
                    </span>
                  )}
                </div>

                {/* Unique 3D Stacked Deck of Cards */}
                <DeckBackArt
                  deckId={deck.id}
                  locked={!isUnlocked}
                  selected={isSelected}
                />

                <h2 className="mt-3 text-center font-pixel text-base font-bold text-[#F2E8D5]">
                  {deck.name}
                </h2>
                <p className="text-center font-mono-num text-[11px] font-semibold uppercase tracking-wider text-[#55DDE0]">
                  {deck.tagline}
                </p>
                <p className="mt-2 text-xs leading-relaxed text-[#D8CEE8]">
                  {deck.description}
                </p>
              </div>

              {!isUnlocked && deck.unlockHint && (
                <p className="mt-3 border-t border-[#413363] pt-2 font-mono-num text-[10px] text-[#B8AED1]">
                  {deck.unlockHint}
                </p>
              )}
            </button>
          );
        })}
      </div>

      {/* Run Launch Bar */}
      <div className="broadcast-panel mt-5 sm:mt-6 flex flex-col sm:flex-row sm:flex-wrap sm:items-center sm:justify-between gap-3.5 sm:gap-4 rounded-[6px] p-3.5 sm:p-4">
        <div className="flex items-center gap-3">
          <DeckBackArt deckId={selectedDeck.id} size="sm" />
          <div>
            <div className="font-mono-num text-[10px] uppercase tracking-wider text-[#B8AED1]">
              Selected Deck
            </div>
            <div className="font-pixel text-lg sm:text-xl font-bold text-[#F5C451]">
              {selectedDeck.name}
            </div>
          </div>
        </div>

        <div className="flex flex-col sm:flex-row sm:flex-wrap sm:items-center gap-2.5 sm:gap-3 w-full sm:w-auto">
          <label className="flex items-center gap-2 rounded-[4px] border border-[#413363] bg-[#101521] px-3 py-2 text-xs">
            <Dices className="h-4 w-4 text-[#55DDE0] shrink-0" />
            <span className="font-mono-num text-[#B8AED1] uppercase">Seed:</span>
            <input
              type="text"
              maxLength={12}
              placeholder="RANDOM"
              value={customSeed}
              onChange={(e) => setCustomSeed(e.target.value.toUpperCase())}
              className="font-mono-num w-full sm:w-24 bg-transparent text-base sm:text-xs font-bold uppercase text-[#F2E8D5] placeholder:text-[#6E658C] focus:outline-none"
            />
          </label>

          <button
            type="button"
            onClick={() => onStartRun(selectedDeck.id, customSeed)}
            className="arcade-btn touch-manipulation-safe flex w-full sm:w-auto items-center justify-center gap-2 rounded-[4px] border-2 border-[#65D6A6] bg-[#65D6A6] px-6 py-3 sm:py-2.5 font-pixel text-base font-bold tracking-wider uppercase text-[#0E291F] shadow-[0_4px_0_#246B4F] hover:brightness-105 cursor-pointer"
          >
            <Play className="h-4 w-4 fill-current" />
            Start Show
          </button>
        </div>
      </div>
    </div>
  );
}
