import { describe, expect, it } from 'vitest';
import { createLetterCard, createNumberCard } from '@/engine/cardEngine';
import { evaluateAnswerScore } from '@/engine/scoringEngine';
import type { ScholarCard, TriviaQuestion } from '@/types/game';

const Q_MEDIUM: TriviaQuestion = {
  id: 'q_test',
  question: 'Test question?',
  category: 'History',
  difficulty: 'medium',
  type: 'identification',
  answer: 'INCA',
  acceptedAnswers: ['INCA'],
  hint: '',
  explanation: '',
  source: '',
  basePoints: 100,
};

describe('scoringEngine', () => {
  it('awards 0 points and skips scoring steps on incorrect answers', () => {
    const cards = [
      createLetterCard('1', 'M', 'hearts'),
      createLetterCard('2', 'A', 'hearts'),
      createLetterCard('3', 'R', 'hearts'),
      createLetterCard('4', 'S', 'hearts'),
    ];

    const res = evaluateAnswerScore({
      selectedCards: cards,
      question: Q_MEDIUM,
      handSize: 10,
    });

    expect(res.isCorrect).toBe(false);
    expect(res.finalScore).toBe(0);
    expect(res.steps.length).toBe(1);
  });

  it('calculates Knowledge Points x Multiplier deterministically in exact order', () => {
    // INCA: I(2) + N(3) + C(4) + A(2) = 11 card pts + 100 question pts = 111
    // All Hearts (4 cards) => Four of a Kind = 7x => 111 * 7 = 777
    const cards = [
      createLetterCard('1', 'I', 'hearts'),
      createLetterCard('2', 'N', 'hearts'),
      createLetterCard('3', 'C', 'hearts'),
      createLetterCard('4', 'A', 'hearts'),
    ];

    const res = evaluateAnswerScore({
      selectedCards: cards,
      question: Q_MEDIUM,
      handSize: 10,
    });

    expect(res.isCorrect).toBe(true);
    expect(res.knowledgePoints).toBe(111);
    expect(res.finalMultiplier).toBe(7);
    expect(res.finalScore).toBe(777);
    expect(res.steps.map((s) => s.kind)).toEqual([
      'validation',
      'base_question',
      'card_points',
      'card_points',
      'card_points',
      'card_points',
      'combination',
      'final',
    ]);
  });

  it('multiplies Poker/Suit and Trivia combinations together in Synergy answers', () => {
    const qTokyo: TriviaQuestion = {
      ...Q_MEDIUM,
      answer: 'TOKYO',
      acceptedAnswers: ['TOKYO'],
    };
    // T(3)+O(2)+K(7)+Y(6)+O(2) = 20 card pts + 100 base = 120 KP
    // Double Letter (3x) * Five of a Kind (9x) = 27x => 120 * 27 = 3240
    const cards = [
      createLetterCard('1', 'T', 'hearts'),
      createLetterCard('2', 'O', 'hearts'),
      createLetterCard('3', 'K', 'hearts'),
      createLetterCard('4', 'Y', 'hearts'),
      createLetterCard('5', 'O', 'hearts'),
    ];

    const res = evaluateAnswerScore({
      selectedCards: cards,
      question: qTokyo,
      handSize: 10,
    });

    expect(res.isCorrect).toBe(true);
    expect(res.isSynergyCombo).toBe(true);
    expect(res.baseMultiplier).toBe(27);
    expect(res.finalScore).toBe(3240);
  });

  it('applies card enhancements and Scholar modifiers in deterministic order', () => {
    const cards = [
      createLetterCard('1', 'I', 'hearts', 'foil'), // +30 knowledge
      createLetterCard('2', 'N', 'clubs', 'holographic'), // +4 mult
      createLetterCard('3', 'C', 'hearts'),
      createLetterCard('4', 'A', 'clubs'),
    ];
    const historian: ScholarCard = {
      id: 'the_historian',
      name: 'The Historian',
      description: 'x2 Mult on History',
      rarity: 'uncommon',
      price: 6,
      sellValue: 3,
      timing: 'on_final_score',
      condition: 'category:History',
      effectType: 'multiply_mult',
      effectValue: 2,
    };

    const res = evaluateAnswerScore({
      selectedCards: cards,
      question: Q_MEDIUM,
      handSize: 10,
      scholars: [historian],
    });

    // Knowledge: 100 + 11 + 30 = 141
    // Base Mult: 3 (Two Pair from 2 Hearts + 2 Clubs), +4 (Holo) = 7, * 2 (Historian) = 14
    expect(res.knowledgePoints).toBe(141);
    expect(res.finalMultiplier).toBe(14);
    expect(res.finalScore).toBe(1974);
  });

  it('activates newly added Scholars (Minimalist, Librarian, Procrastinator, Collector, Mathematician, Perfectionist)', () => {
    const cards = [
      createLetterCard('1', 'I', 'hearts'),
      createLetterCard('2', 'C', 'clubs'),
      createNumberCard('3', '9', 'diamonds'),
    ];
    const q3: TriviaQuestion = {
      ...Q_MEDIUM,
      answer: 'IC9',
      acceptedAnswers: ['IC9'],
    };

    const scholars: ScholarCard[] = [
      {
        id: 'the_mathematician',
        name: 'The Mathematician',
        description: '+4 Mult per number',
        rarity: 'uncommon',
        price: 6,
        sellValue: 3,
        timing: 'on_card_scored',
        condition: 'is_number',
        effectType: 'add_mult',
        effectValue: 4,
      },
      {
        id: 'the_librarian',
        name: 'The Librarian',
        description: '+45 KP no hints',
        rarity: 'common',
        price: 4,
        sellValue: 2,
        timing: 'on_final_score',
        condition: 'no_hints',
        effectType: 'add_knowledge',
        effectValue: 45,
      },
      {
        id: 'the_minimalist',
        name: 'The Minimalist',
        description: '+10 Mult <=3 cards',
        rarity: 'rare',
        price: 7,
        sellValue: 3,
        timing: 'on_final_score',
        condition: 'max_cards:3',
        effectType: 'add_mult',
        effectValue: 10,
      },
      {
        id: 'the_procrastinator',
        name: 'The Procrastinator',
        description: '+3 Mult per discard',
        rarity: 'uncommon',
        price: 5,
        sellValue: 2,
        timing: 'on_final_score',
        condition: 'per_remaining_discard',
        effectType: 'add_mult',
        effectValue: 3,
      },
      {
        id: 'the_collector',
        name: 'The Collector',
        description: '+2 Mult per enhanced card in deck',
        rarity: 'rare',
        price: 8,
        sellValue: 4,
        timing: 'on_final_score',
        condition: 'per_enhanced_in_deck',
        effectType: 'add_mult',
        effectValue: 2,
      },
      {
        id: 'the_perfectionist',
        name: 'The Perfectionist',
        description: 'Stored mult',
        rarity: 'legendary',
        price: 12,
        sellValue: 6,
        timing: 'on_final_score',
        condition: 'streak_scaling',
        effectType: 'multiply_mult_stored',
        effectValue: 0.5,
        storedValue: 2,
      },
    ];

    const res = evaluateAnswerScore({
      selectedCards: cards,
      question: q3,
      handSize: 10,
      hintsUsed: false,
      discardsRemaining: 2,
      enhancedCardsInDeck: 3,
      scholars,
    });

    // KP: 100 + (2 + 4 + 5) + 45 (Librarian) = 156
    // Base Mult: 2 (Standard) + 4 (Mathematician) + 10 (Minimalist) + 6 (Procrastinator: 2*3) + 6 (Collector: 3*2) = 28
    // Multiplied by Perfectionist storedValue 2 => 56
    expect(res.knowledgePoints).toBe(156);
    expect(res.finalMultiplier).toBe(56);
    expect(res.finalScore).toBe(8736);
  });

  it('applies The Proctor risk-reward score multiplier scaled with corruption', () => {
    const cards = [
      createLetterCard('1', 'I', 'hearts'),
      createLetterCard('2', 'N', 'hearts'),
      createLetterCard('3', 'C', 'hearts'),
      createLetterCard('4', 'A', 'hearts'),
    ];

    const res = evaluateAnswerScore({
      selectedCards: cards,
      question: Q_MEDIUM,
      handSize: 10,
      proctorMultiplier: 2.5,
      proctorCorruptionLevel: 5,
    });

    // KP: 111, Four of a Kind 7x * 2.5 (Proctor Lv.5) = 17.5 => round(111 * 17.5) = 1943
    expect(res.finalMultiplier).toBe(17.5);
    expect(res.finalScore).toBe(1943);
    expect(res.steps.some((s) => s.kind === 'proctor')).toBe(true);
  });
});
