import { AlertTriangle, Check, Sparkles } from 'lucide-react';
import { useEffect, useMemo, useState } from 'react';
import { AnswerCardView } from '@/components/cards/AnswerCardView';
import { Modal } from '@/components/common/Modal';
import type { AnswerCard, CardSetId, ConsumableCard } from '@/types/game';

interface UseConsumableModalProps {
  open: boolean;
  consumable: ConsumableCard | null;
  candidateCards: AnswerCard[];
  initialSelectedCardIds?: string[];
  cardSetId: CardSetId;
  reducedMotion: boolean;
  onConfirm: (targetCardId: string, replacementLetter?: string) => void;
  onClose: () => void;
}

const ALPHABET = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ'.split('');

export function UseConsumableModal({
  open,
  consumable,
  candidateCards,
  initialSelectedCardIds = [],
  cardSetId,
  reducedMotion,
  onConfirm,
  onClose,
}: UseConsumableModalProps) {
  const [targetId, setTargetId] = useState<string>('');
  const [replacementLetter, setReplacementLetter] = useState<string>('E');

  const isLetterTransform = consumable?.effectType === 'transform_letter';

  const eligibleCards = useMemo(() => {
    return candidateCards.filter((c) => {
      if (c.isTemporary) return false;
      if (isLetterTransform && c.kind !== 'letter') return false;
      return true;
    });
  }, [candidateCards, isLetterTransform]);

  useEffect(() => {
    if (!open || !consumable) return;
    if (initialSelectedCardIds.length === 1) {
      const pre = eligibleCards.find((c) => c.id === initialSelectedCardIds[0]);
      if (pre) {
        setTargetId(pre.id);
        return;
      }
    }
    setTargetId(eligibleCards[0]?.id ?? '');
    setReplacementLetter('E');
  }, [open, consumable, initialSelectedCardIds, eligibleCards]);

  if (!consumable) return null;

  const selectedCard = eligibleCards.find((c) => c.id === targetId) ?? null;
  const isPermanentChange =
    consumable.effectType === 'transform_letter' ||
    consumable.effectType === 'remove_card' ||
    consumable.effectType === 'duplicate_card' ||
    consumable.effectType === 'enhance_foil' ||
    consumable.effectType === 'enhance_holo';

  return (
    <Modal
      open={open}
      onClose={onClose}
      title={`Use ${consumable.name}`}
      subtitle={consumable.description}
      maxWidthClass="max-w-3xl"
    >
      <div className="space-y-4">
        {isPermanentChange && (
          <div className="flex items-start gap-2 rounded-[5px] border border-[#F5C451]/60 bg-[#F5C451]/10 px-3 py-2 text-xs text-[#F2E8D5]">
            <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-[#F5C451]" />
            <span>
              <strong>Permanent Deck Modification:</strong> This consumes{' '}
              {consumable.name} and updates your deck for the remainder of the run.
            </span>
          </div>
        )}

        <div>
          <div className="mb-2 flex items-center justify-between font-mono-num text-xs font-bold uppercase tracking-wider text-[#B8AED1]">
            <span>
              {isLetterTransform
                ? 'Choose a Permanent Letter Card'
                : 'Choose a Target Card'}
            </span>
            <span className="text-[#55DDE0]">
              {eligibleCards.length} eligible
            </span>
          </div>

          {eligibleCards.length === 0 ? (
            <div className="broadcast-screen rounded-[5px] p-4 text-center text-sm text-[#EF6461]">
              No eligible cards available right now.
            </div>
          ) : (
            <div className="broadcast-screen grid max-h-[270px] grid-cols-4 sm:grid-cols-6 md:grid-cols-8 gap-2 overflow-y-auto rounded-[6px] p-3">
              {eligibleCards.map((card) => {
                const isSelected = card.id === targetId;
                return (
                  <div key={card.id} className="flex justify-center">
                    <AnswerCardView
                      card={card}
                      cardSetId={cardSetId}
                      compact
                      selected={isSelected}
                      reducedMotion={reducedMotion}
                      onClick={() => setTargetId(card.id)}
                    />
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {isLetterTransform && (
          <div>
            <div className="mb-2 flex items-center justify-between font-mono-num text-xs font-bold uppercase tracking-wider text-[#B8AED1]">
              <span>Choose Replacement Letter</span>
              <span className="text-[#F5C451]">
                {selectedCard
                  ? `${selectedCard.value} → ${replacementLetter}`
                  : replacementLetter}
              </span>
            </div>
            <div className="grid grid-cols-9 sm:grid-cols-13 gap-1">
              {ALPHABET.map((letter) => (
                <button
                  key={letter}
                  type="button"
                  onClick={() => setReplacementLetter(letter)}
                  className={`rounded-[3px] border py-1 font-mono-num text-xs font-bold transition-colors cursor-pointer ${
                    replacementLetter === letter
                      ? 'border-[#F5C451] bg-[#F5C451] text-[#171326]'
                      : 'seasonal-well-cell text-[#F2E8D5] hover:border-[#F5C451]'
                  }`}
                >
                  {letter}
                </button>
              ))}
            </div>
          </div>
        )}

        <div className="flex flex-wrap items-center justify-end gap-2.5 border-t border-[var(--season-panel-border)] pt-3">
          <button
            type="button"
            onClick={onClose}
            className="seasonal-well-cell rounded-[4px] px-4 py-2 font-mono-num text-xs font-bold uppercase text-[#D8CEE8] hover:border-[#F5C451] cursor-pointer"
          >
            Cancel
          </button>
          <button
            type="button"
            disabled={!selectedCard}
            onClick={() => {
              if (!selectedCard) return;
              onConfirm(
                selectedCard.id,
                isLetterTransform ? replacementLetter : undefined
              );
            }}
            className="arcade-btn flex items-center gap-1.5 rounded-[4px] border-2 border-[#65D6A6] bg-[#65D6A6] px-5 py-2 font-pixel text-xs sm:text-sm font-bold uppercase tracking-wider text-[#0E291F] shadow-[0_3px_0_#246B4F] hover:brightness-105 disabled:opacity-40 cursor-pointer disabled:cursor-not-allowed"
          >
            {isPermanentChange ? (
              <Check className="h-4 w-4" />
            ) : (
              <Sparkles className="h-4 w-4" />
            )}
            Confirm {consumable.name}
          </button>
        </div>
      </div>
    </Modal>
  );
}
