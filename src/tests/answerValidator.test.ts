import { describe, expect, it } from 'vitest';
import { validateAnswer } from '@/engine/answerValidator';
import { createLetterCard, createNumberCard } from '@/engine/cardEngine';
import type { AnswerCard, TriviaQuestion } from '@/types/game';

const TOKYO_Q: TriviaQuestion = {
  id: 'q_tokyo',
  question: 'What is the capital of Japan?',
  category: 'Geography',
  difficulty: 'easy',
  type: 'identification',
  answer: 'TOKYO',
  acceptedAnswers: ['TOKYO'],
  hint: '',
  explanation: '',
  source: '',
  basePoints: 50,
};

const GOLD_Q: TriviaQuestion = {
  id: 'q_gold',
  question: 'Element 79?',
  category: 'Science',
  difficulty: 'easy',
  type: 'identification',
  answer: 'GOLD',
  acceptedAnswers: ['GOLD', 'AU'],
  hint: '',
  explanation: '',
  source: '',
  basePoints: 50,
};

describe('answerValidator', () => {
  it('validates repeated characters in exact card selection order', () => {
    const cards = [
      createLetterCard('1', 'T', 'hearts'),
      createLetterCard('2', 'O', 'clubs'),
      createLetterCard('3', 'K', 'diamonds'),
      createLetterCard('4', 'Y', 'spades'),
      createLetterCard('5', 'O', 'hearts'),
    ];
    expect(validateAnswer(cards, TOKYO_Q).isValid).toBe(true);
  });

  it('rejects out-of-order cards even with identical multiset', () => {
    const cards = [
      createLetterCard('1', 'O', 'hearts'),
      createLetterCard('2', 'T', 'clubs'),
      createLetterCard('3', 'K', 'diamonds'),
      createLetterCard('4', 'Y', 'spades'),
      createLetterCard('5', 'O', 'hearts'),
    ];
    const result = validateAnswer(cards, TOKYO_Q);
    expect(result.isValid).toBe(false);
    expect(result.submittedNormalized).toBe('OTKYO');
  });

  it('accepts alternative answers case-insensitively', () => {
    const cards = [
      createLetterCard('1', 'a', 'hearts'),
      createLetterCard('2', 'u', 'spades'),
    ];
    expect(validateAnswer(cards, GOLD_Q).isValid).toBe(true);
  });

  it('supports number cards, compound cards, and assigned wildcards', () => {
    const moonQ: TriviaQuestion = {
      ...TOKYO_Q,
      id: 'q_moon',
      type: 'numerical',
      answer: '1969',
      acceptedAnswers: ['1969'],
    };

    const numCards = [
      createNumberCard('1', '1', 'hearts'),
      createNumberCard('2', '9', 'clubs'),
      createNumberCard('3', '6', 'diamonds'),
      createNumberCard('4', '9', 'spades'),
    ];
    expect(validateAnswer(numCards, moonQ).isValid).toBe(true);

    const compoundAndWild: AnswerCard[] = [
      {
        id: 'c1',
        kind: 'compound',
        value: 'TOK',
        points: 8,
        suit: 'hearts',
        enhancement: 'none',
      },
      {
        id: 'w1',
        kind: 'wildcard',
        value: '*',
        assignedValue: 'Y',
        points: 1,
        suit: 'clubs',
        enhancement: 'none',
      },
      createLetterCard('l1', 'O', 'spades'),
    ];
    expect(validateAnswer(compoundAndWild, TOKYO_Q).isValid).toBe(true);
  });

  it('rejects empty selection and unassigned wildcards', () => {
    expect(validateAnswer([], TOKYO_Q).reason).toBe('empty');

    const unassigned: AnswerCard[] = [
      {
        id: 'w1',
        kind: 'wildcard',
        value: '*',
        points: 1,
        suit: 'hearts',
        enhancement: 'none',
      },
    ];
    expect(validateAnswer(unassigned, TOKYO_Q).reason).toBe(
      'unassigned_wildcard'
    );
  });
});
