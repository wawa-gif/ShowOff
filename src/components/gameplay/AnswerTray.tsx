import { ArrowLeft, ArrowRight, Sparkles, X } from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import { useState } from 'react';
import { AnswerCardView } from '@/components/cards/AnswerCardView';
import { constructAnswerString } from '@/engine/answerValidator';
import type { AnswerCard, DetectedCombination } from '@/types/game';

interface AnswerTrayProps {
  selectedCards: AnswerCard[];
  bestCombination: DetectedCombination | null;
  allCombinations: DetectedCombination[];
  reducedMotion: boolean;
  onRemoveCard: (cardId: string) => void;
  onMoveCard: (fromIndex: number, toIndex: number) => void;
}

export function AnswerTray({
  selectedCards,
  bestCombination,
  allCombinations,
  reducedMotion,
  onRemoveCard,
  onMoveCard,
}: AnswerTrayProps) {
  const [dragIndex, setDragIndex] = useState<number | null>(null);
  const constructedText = constructAnswerString(selectedCards);

  return (
    <div className="broadcast-panel rounded-[6px] p-2.5 sm:p-3">
      {/* Prominent Constructed Answer Marquee & Combination Plaque */}
      <div className="mb-2 flex flex-wrap items-center justify-between gap-2 border-b border-[#413363] pb-2">
        <div className="flex items-center gap-2.5">
          <span className="font-mono-num text-[11px] font-bold tracking-wider uppercase text-[#B8AED1]">
            Answer Staging:
          </span>
          <span className="font-card-serif min-w-[100px] rounded-[4px] border-2 border-[#413363] bg-[#101521] px-3 py-0.5 text-center text-base sm:text-lg font-bold tracking-[0.2em] text-[#F2E8D5]">
            {constructedText || '—'}
          </span>
        </div>

        <div className="flex flex-wrap items-center gap-1.5">
          {bestCombination ? (
            <>
              <motion.div
                key={bestCombination.id}
                initial={reducedMotion ? false : { scale: 0.85, opacity: 0.7 }}
                animate={{ scale: 1, opacity: 1 }}
                transition={{ type: 'spring', stiffness: 460, damping: 20 }}
                title={bestCombination.description}
                className="flex items-center gap-1.5 rounded-[4px] border border-[#F5C451]/70 bg-[#292039] px-2.5 py-0.5 text-xs font-bold text-[#F5C451]"
              >
                <Sparkles className="h-3.5 w-3.5 text-[#9B6DFF]" />
                <span className="font-pixel uppercase">{bestCombination.name}</span>
                <span className="font-marquee rounded-[2px] bg-[#EF6461] px-1.5 py-0.5 text-sm leading-none text-[#F2E8D5]">
                  {bestCombination.multiplier}×
                </span>
              </motion.div>
              {allCombinations.length > 1 && (
                <span className="hidden sm:inline font-mono-num text-[11px] text-[#B8AED1]">
                  (+{allCombinations.length - 1} more)
                </span>
              )}
            </>
          ) : (
            <span className="font-mono-num text-xs text-[#8D82AB]">
              Place cards onto the staging felt
            </span>
          )}
        </div>
      </div>

      {/* Recessed Felt Tabletop Card Staging Mat */}
      <div className="tabletop-mat flex min-h-[108px] flex-wrap items-center justify-center gap-2 sm:gap-2.5 rounded-[4px] px-3 py-2.5">
        {selectedCards.length === 0 ? (
          <p className="text-center text-xs sm:text-sm text-[#8D82AB]">
            Select cards from your hand (or type letters/digits) to lay down your answer. Drag or use arrows to reorder.
          </p>
        ) : (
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
                    compact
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
                    onClick={() => onRemoveCard(card.id)}
                  />
                  {/* Tactile reorder & remove controls */}
                  <div className="flex items-center gap-1">
                    <button
                      type="button"
                      disabled={index === 0}
                      onClick={() => onMoveCard(index, index - 1)}
                      aria-label="Move card left"
                      className="rounded-[3px] border border-[#413363] bg-[#171326] p-0.5 text-[#D8CEE8] hover:border-[#F5C451] disabled:opacity-30 cursor-pointer disabled:cursor-not-allowed"
                    >
                      <ArrowLeft className="h-3 w-3" />
                    </button>
                    <button
                      type="button"
                      onClick={() => onRemoveCard(card.id)}
                      aria-label="Remove card"
                      className="rounded-[3px] border border-[#413363] bg-[#171326] p-0.5 text-[#EF6461] hover:border-[#EF6461] cursor-pointer"
                    >
                      <X className="h-3 w-3" />
                    </button>
                    <button
                      type="button"
                      disabled={index === selectedCards.length - 1}
                      onClick={() => onMoveCard(index, index + 1)}
                      aria-label="Move card right"
                      className="rounded-[3px] border border-[#413363] bg-[#171326] p-0.5 text-[#D8CEE8] hover:border-[#F5C451] disabled:opacity-30 cursor-pointer disabled:cursor-not-allowed"
                    >
                      <ArrowRight className="h-3 w-3" />
                    </button>
                  </div>
                </motion.div>
              );
            })}
          </AnimatePresence>
        )}
      </div>
    </div>
  );
}
