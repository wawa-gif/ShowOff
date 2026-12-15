import { describe, expect, it } from 'vitest';
import balance from '@/data/balance.json';
import coreQuestionsRaw from '@/data/questions/coreQuestions.json';
import { normalizeAnswer } from '@/engine/answerValidator';
import { createLetterCard } from '@/engine/cardEngine';
import { createStartingDeck } from '@/engine/deckEngine';
import {
  canConstructAnyValidAnswer,
  canConstructTarget,
  discardAndRedraw,
  drawAnswerAwareHand,
} from '@/engine/drawEngine';
import { SeededRNG } from '@/engine/randomEngine';
import type { AnswerCard, TriviaQuestion } from '@/types/game';

const CORE_QUESTIONS = coreQuestionsRaw as TriviaQuestion[];

describe('drawEngine', () => {
  it('ensures ALL 150+ core questions have valid metadata and are constructible across Standard, Alphabet, and Numerical decks', () => {
    expect(CORE_QUESTIONS.length).toBeGreaterThanOrEqual(150);

    const seenIds = new Set<string>();
    const expectedPoints = balance.difficultyBasePoints as Record<string, number>;
    for (const q of CORE_QUESTIONS) {
      expect(seenIds.has(q.id)).toBe(false);
      seenIds.add(q.id);
      expect(q.basePoints).toBe(expectedPoints[q.difficulty]);
      expect(q.hint.trim().length).toBeGreaterThan(0);
      expect(q.explanation.trim().length).toBeGreaterThan(0);
      const normLen = normalizeAnswer(q.answer).length;
      expect(normLen).toBeGreaterThanOrEqual(1);
      expect(normLen).toBeLessThanOrEqual(10);
    }

    const deckIds = ['standard', 'alphabet', 'numerical'];
    for (const deckId of deckIds) {
      const rng = new SeededRNG(`TEST_${deckId}`);
      const deck = createStartingDeck(deckId, rng);

      for (const question of CORE_QUESTIONS) {
        const dealt = drawAnswerAwareHand({
          drawPile: deck,
          discardPile: [],
          question,
          handSize: 10,
          rng,
        });

        expect(dealt.hand.length).toBe(10);
        expect(canConstructAnyValidAnswer(dealt.hand, question)).toBe(true);
      }
    }
  });

  it('handles repeated characters and compound/wildcard matching accurately', () => {
    const cards: AnswerCard[] = [
      createLetterCard('1', 'T', 'hearts'),
      createLetterCard('2', 'O', 'clubs'),
      createLetterCard('3', 'K', 'diamonds'),
      createLetterCard('4', 'Y', 'spades'),
    ];
    // Only one 'O', so TOKYO should NOT be constructible
    expect(canConstructTarget(cards, 'TOKYO')).toBe(false);

    // Add second 'O' -> now constructible
    cards.push(createLetterCard('5', 'O', 'hearts'));
    expect(canConstructTarget(cards, 'TOKYO')).toBe(true);

    // Wildcard bridges missing character
    const withWild: AnswerCard[] = [
      ...cards.slice(0, 4),
      {
        id: 'w1',
        kind: 'wildcard',
        value: '*',
        points: 1,
        suit: 'hearts',
        enhancement: 'none',
      },
    ];
    expect(canConstructTarget(withWild, 'TOKYO')).toBe(true);
  });

  it('never silently mutates permanentDeck when temporary fallback cards are needed', () => {
    const rng = new SeededRNG('TINY_DECK');
    const tinyDeck = [
      createLetterCard('1', 'A', 'hearts'),
      createLetterCard('2', 'B', 'clubs'),
    ];
    const snapshot = tinyDeck.map((c) => c.id);

    const q = CORE_QUESTIONS.find((item) => item.answer === 'TOKYO')!;
    const dealt = drawAnswerAwareHand({
      drawPile: tinyDeck,
      discardPile: [],
      question: q,
      handSize: 10,
      rng,
    });

    expect(dealt.usedFallbackCount).toBe(5);
    expect(canConstructAnyValidAnswer(dealt.hand, q)).toBe(true);
    expect(tinyDeck.map((c) => c.id)).toEqual(snapshot);
  });

  it('recovers constructibility when discarding critical answer cards and reshuffles exhausted draw piles', () => {
    const rng = new SeededRNG('DISCARD_RECOVERY');
    const deck = createStartingDeck('standard', rng);
    const q = CORE_QUESTIONS.find((item) => item.answer === 'TOKYO')!;

    const initial = drawAnswerAwareHand({
      drawPile: deck,
      discardPile: [],
      question: q,
      handSize: 10,
      rng,
    });

    // Deliberately discard every card matching letters of TOKYO (up to 5)
    const tokyoLetters = new Set(['T', 'O', 'K', 'Y']);
    const criticalIds = initial.hand
      .filter((c) => tokyoLetters.has(c.value))
      .slice(0, 5)
      .map((c) => c.id);

    const afterDiscard = discardAndRedraw({
      currentHand: initial.hand,
      selectedCardIds: criticalIds,
      drawPile: initial.drawPile,
      discardPile: initial.discardPile,
      question: q,
      handSize: 10,
      rng,
    });

    expect(afterDiscard.hand.length).toBe(10);
    expect(canConstructAnyValidAnswer(afterDiscard.hand, q)).toBe(true);

    // Also verify exhausted drawPile triggers discardPile reshuffle cleanly
    const exhausted = drawAnswerAwareHand({
      drawPile: [],
      discardPile: deck,
      question: q,
      handSize: 10,
      rng,
    });
    expect(exhausted.hand.length).toBe(10);
    expect(canConstructAnyValidAnswer(exhausted.hand, q)).toBe(true);
  });
});
