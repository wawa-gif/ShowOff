import { describe, expect, it } from 'vitest';
import { createLetterCard, createNumberCard } from '@/engine/cardEngine';
import {
  applyConsumableEffect,
  MIN_PERMANENT_DECK_SIZE,
} from '@/engine/consumableEngine';
import { SeededRNG } from '@/engine/randomEngine';
import type { ConsumableCard, TriviaQuestion } from '@/types/game';

const QUESTION: TriviaQuestion = {
  id: 'q_con_1',
  question: 'What is the capital of Japan?',
  category: 'Geography',
  difficulty: 'easy',
  type: 'identification',
  answer: 'TOKYO',
  acceptedAnswers: ['TOKYO'],
  hint: 'Located on Honshu island.',
  explanation: '',
  source: '',
  basePoints: 50,
};

function makeDeck(count: number) {
  return Array.from({ length: count }, (_, i) =>
    createLetterCard(`d_${i}`, String.fromCharCode(65 + (i % 26)), 'hearts')
  );
}

function makeItem(
  id: string,
  effectType: string,
  requiresTargetCard = false
): ConsumableCard {
  return {
    id,
    name: id,
    description: id,
    price: 4,
    effectType,
    requiresTargetCard,
  };
}

describe('consumableEngine', () => {
  it('reveals hints, clues, question replacement, and upgrades combinations', () => {
    const rng = new SeededRNG('CONSUMABLE_1');
    const deck = makeDeck(20);
    const hand = deck.slice(0, 6);

    const enc = applyConsumableEffect({
      consumable: makeItem('encyclopedia', 'reveal_hint'),
      hand,
      permanentDeck: deck,
      drawPile: deck.slice(6),
      discardPile: [],
      selectedCardIds: [],
      currentQuestion: QUESTION,
      combinationLevels: {},
      rng,
    });
    expect(enc.ok).toBe(true);
    expect(enc.revealedHint).toBe('Located on Honshu island.');
    expect(enc.hintsUsedThisQuestion).toBe(true);

    const cheat = applyConsumableEffect({
      consumable: makeItem('cheat_sheet', 'reveal_letter'),
      hand,
      permanentDeck: deck,
      drawPile: [],
      discardPile: [],
      selectedCardIds: [],
      currentQuestion: QUESTION,
      combinationLevels: {},
      rng,
    });
    expect(cheat.ok).toBe(true);
    expect(cheat.revealedClue).toContain('T');
    expect(cheat.revealedClue).toContain('5');

    const tm = applyConsumableEffect({
      consumable: makeItem('time_machine', 'replace_question'),
      hand,
      permanentDeck: deck,
      drawPile: [],
      discardPile: [],
      selectedCardIds: [],
      currentQuestion: QUESTION,
      combinationLevels: {},
      rng,
    });
    expect(tm.ok).toBe(true);
    expect(tm.shouldReplaceQuestion).toBe(true);

    const rp = applyConsumableEffect({
      consumable: makeItem('research_paper', 'upgrade_combo'),
      hand,
      permanentDeck: deck,
      drawPile: [],
      discardPile: [],
      selectedCardIds: [],
      currentQuestion: null,
      combinationLevels: {},
      rng,
    });
    expect(rp.ok).toBe(true);
    const upgradedLevels = Object.values(rp.combinationLevels);
    expect(upgradedLevels).toContain(2);
  });

  it('transforms, duplicates, enhances, and safely erases cards across deck piles', () => {
    const rng = new SeededRNG('CONSUMABLE_2');
    const deck = makeDeck(16);
    const target = deck[0]!;
    const hand = [target, deck[1]!, createNumberCard('n_1', '7', 'clubs')];

    const transformed = applyConsumableEffect({
      consumable: makeItem('dictionary', 'transform_letter', true),
      targetCardId: target.id,
      replacementLetter: 'Z',
      hand,
      permanentDeck: deck,
      drawPile: deck.slice(2),
      discardPile: [],
      selectedCardIds: [],
      currentQuestion: null,
      combinationLevels: {},
      rng,
    });
    expect(transformed.ok).toBe(true);
    expect(transformed.permanentDeck[0]?.value).toBe('Z');
    expect(transformed.permanentDeck[0]?.points).toBe(10);
    expect(transformed.hand[0]?.value).toBe('Z');

    const foil = applyConsumableEffect({
      consumable: makeItem('foil_stamp', 'enhance_foil', true),
      targetCardId: target.id,
      hand: transformed.hand,
      permanentDeck: transformed.permanentDeck,
      drawPile: transformed.drawPile,
      discardPile: [],
      selectedCardIds: [],
      currentQuestion: null,
      combinationLevels: {},
      rng,
    });
    expect(foil.ok).toBe(true);
    expect(foil.permanentDeck[0]?.enhancement).toBe('foil');

    const dup = applyConsumableEffect({
      consumable: makeItem('photocopier', 'duplicate_card', true),
      targetCardId: target.id,
      hand: foil.hand,
      permanentDeck: foil.permanentDeck,
      drawPile: foil.drawPile,
      discardPile: [],
      selectedCardIds: [],
      currentQuestion: null,
      combinationLevels: {},
      rng,
    });
    expect(dup.ok).toBe(true);
    expect(dup.permanentDeck).toHaveLength(17);

    const erased = applyConsumableEffect({
      consumable: makeItem('eraser', 'remove_card', true),
      targetCardId: target.id,
      hand: foil.hand,
      permanentDeck: makeDeck(16),
      drawPile: [],
      discardPile: [],
      selectedCardIds: [target.id],
      currentQuestion: null,
      combinationLevels: {},
      rng,
    });
    expect(erased.ok).toBe(true);
    expect(erased.permanentDeck).toHaveLength(15);
    expect(erased.selectedCardIds).not.toContain(target.id);

    // Minimum deck size guard
    const refused = applyConsumableEffect({
      consumable: makeItem('eraser', 'remove_card', true),
      targetCardId: 'd_1',
      hand: erased.hand,
      permanentDeck: makeDeck(MIN_PERMANENT_DECK_SIZE),
      drawPile: [],
      discardPile: [],
      selectedCardIds: [],
      currentQuestion: null,
      combinationLevels: {},
      rng,
    });
    expect(refused.ok).toBe(false);
  });
});
