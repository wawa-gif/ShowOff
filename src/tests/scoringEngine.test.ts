import { describe, expect, it } from 'vitest';
import { createLetterCard } from '@/engine/cardEngine';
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
    // All Hearts (4 cards) => Flush = 5x => 111 * 5 = 555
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
    expect(res.finalMultiplier).toBe(5);
    expect(res.finalScore).toBe(555);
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
    // Base Mult: 2 (Standard), +4 (Holo) = 6, * 2 (Historian) = 12
    expect(res.knowledgePoints).toBe(141);
    expect(res.finalMultiplier).toBe(12);
    expect(res.finalScore).toBe(1692);
  });
});
