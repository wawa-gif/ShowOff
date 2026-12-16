import { describe, expect, it } from 'vitest';
import coreQuestionsRaw from '@/data/questions/coreQuestions.json';
import {
  getAllBosses,
  pickDisabledScholarId,
  selectBossForAnte,
} from '@/engine/bossEngine';
import { ALL_SUITS, createLetterCard } from '@/engine/cardEngine';
import { applyConsumableEffect } from '@/engine/consumableEngine';
import { createStartingDeck } from '@/engine/deckEngine';
import {
  canConstructAnyValidAnswer,
  selectCompatibleQuestion,
} from '@/engine/drawEngine';
import { SeededRNG } from '@/engine/randomEngine';
import { evaluateAnswerScore } from '@/engine/scoringEngine';
import type { ConsumableCard, ScholarCard, TriviaQuestion } from '@/types/game';

const QUESTIONS = coreQuestionsRaw as TriviaQuestion[];

describe('4-suit deck coverage & bossEngine', () => {
  it('gives every letter A-Z and every digit 0-9 all 4 suits in starting decks', () => {
    const rng = new SeededRNG('FOUR_SUIT_DECK');
    for (const deckId of ['standard', 'alphabet', 'numerical']) {
      const deck = createStartingDeck(deckId, rng);
      const suitsByChar = new Map<string, Set<string>>();

      for (const card of deck) {
        if (!suitsByChar.has(card.value)) {
          suitsByChar.set(card.value, new Set());
        }
        suitsByChar.get(card.value)!.add(card.suit);
      }

      for (let code = 65; code <= 90; code++) {
        const ch = String.fromCharCode(code);
        expect(suitsByChar.get(ch)?.size).toBe(ALL_SUITS.length);
      }
      for (let d = 0; d <= 9; d++) {
        expect(suitsByChar.get(String(d))?.size).toBe(ALL_SUITS.length);
      }
    }
  });

  it('selects unique bosses per Ante and saves The Final Exam for Ante 8', () => {
    expect(getAllBosses()).toHaveLength(8);
    const rng = new SeededRNG('BOSS_SEQUENCE');
    const encountered: string[] = [];

    for (let ante = 1; ante <= 7; ante++) {
      const boss = selectBossForAnte(ante, encountered, rng);
      expect(boss.id).not.toBe('the_final_exam');
      expect(boss.anteMin).toBeLessThanOrEqual(ante);
      expect(encountered).not.toContain(boss.id);
      encountered.push(boss.id);
    }

    const ante8Boss = selectBossForAnte(8, encountered, rng);
    expect(ante8Boss.id).toBe('the_final_exam');
  });

  it('enforces The Linguist (0-pt vowels) and The Principal (disabled Scholar)', () => {
    const q: TriviaQuestion = {
      id: 'q_inca',
      question: 'Inca?',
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

    const cards = [
      createLetterCard('1', 'I', 'hearts'), // vowel -> 0 under Linguist
      createLetterCard('2', 'N', 'clubs'), // 3
      createLetterCard('3', 'C', 'diamonds'), // 4
      createLetterCard('4', 'A', 'spades'), // vowel -> 0 under Linguist
    ];

    const scholar: ScholarCard = {
      id: 'the_scholar',
      name: 'The Scholar',
      description: '+4 Mult',
      rarity: 'common',
      price: 4,
      sellValue: 2,
      timing: 'on_final_score',
      condition: 'always',
      effectType: 'add_mult',
      effectValue: 4,
    };

    const disabledId = pickDisabledScholarId(
      'the_principal',
      [scholar],
      new SeededRNG('PR')
    );
    expect(disabledId).toBe('the_scholar');

    // Test The Linguist: only N(3) + C(4) = 7 card pts (+100 Q = 107 KP)
    const linguistRes = evaluateAnswerScore({
      selectedCards: cards,
      question: q,
      handSize: 10,
      bossId: 'the_linguist',
    });
    expect(linguistRes.cardPointsTotal).toBe(7);
    expect(linguistRes.knowledgePoints).toBe(107);

    // Test The Principal: disabled scholar adds +0 mult
    const principalRes = evaluateAnswerScore({
      selectedCards: cards,
      question: q,
      handSize: 10,
      scholars: [scholar],
      bossId: 'the_principal',
      disabledScholarId: disabledId,
    });
    expect(principalRes.finalMultiplier).toBe(6); // Rainbow 6x without Scholar +4
  });

  it('enforces The Examiner, The Mathematician, The Librarian, and The Final Exam restrictions', () => {
    const rng = new SeededRNG('BOSS_RULES');
    const deck = createStartingDeck('standard', rng);

    // The Mathematician: numerical/math only
    for (let i = 0; i < 6; i++) {
      const q = selectCompatibleQuestion(
        QUESTIONS,
        deck,
        [],
        { easy: 34, medium: 33, hard: 33 },
        10,
        rng,
        { numericalOnly: true }
      );
      expect(q).not.toBeNull();
      expect(['numerical', 'math']).toContain(q!.type);
    }

    // The Final Exam: excludes prior category
    const nextQ = selectCompatibleQuestion(
      QUESTIONS,
      deck,
      [],
      { easy: 34, medium: 33, hard: 33 },
      10,
      rng,
      { excludeCategory: 'Science' }
    );
    expect(nextQ?.category).not.toBe('Science');

    // The Examiner: blocks Encyclopedia & Cheat Sheet
    const encyclopedia: ConsumableCard = {
      id: 'encyclopedia',
      name: 'Encyclopedia',
      description: 'Reveal hint',
      price: 3,
      effectType: 'reveal_hint',
    };
    const blocked = applyConsumableEffect({
      consumable: encyclopedia,
      hand: deck.slice(0, 10),
      permanentDeck: deck,
      drawPile: deck.slice(10),
      discardPile: [],
      selectedCardIds: [],
      currentQuestion: QUESTIONS[0]!,
      combinationLevels: {},
      bossId: 'the_examiner',
      rng,
    });
    expect(blocked.ok).toBe(false);

    // The Librarian: wildcards cannot be counted toward constructibility
    const wildOnly = [
      createLetterCard('1', 'M', 'hearts'),
      createLetterCard('2', 'A', 'clubs'),
      createLetterCard('3', 'R', 'diamonds'),
      {
        id: 'wild_1',
        kind: 'wildcard' as const,
        value: '*',
        points: 1,
        suit: 'spades' as const,
        enhancement: 'none' as const,
      },
    ];
    const qMars: TriviaQuestion = {
      id: 'q_mars',
      question: 'Mars?',
      category: 'Science',
      difficulty: 'easy',
      type: 'identification',
      answer: 'MARS',
      acceptedAnswers: ['MARS'],
      hint: 'Red planet.',
      explanation: 'Fourth planet.',
      source: 'NASA',
      basePoints: 50,
    };
    expect(canConstructAnyValidAnswer(wildOnly, qMars, false)).toBe(true);
    expect(canConstructAnyValidAnswer(wildOnly, qMars, true)).toBe(false);
  });
});
