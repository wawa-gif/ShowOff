import { describe, expect, it } from 'vitest';
import {
  createTimeoutScoringResult,
  ENTITY_TAB_SWITCH_THRESHOLD,
  ENTITY_TIMER_SECONDS,
  getEntityWhisper,
  processTabSwitch,
} from '@/engine/entityEngine';
import type { TriviaQuestion } from '@/types/game';

const SAMPLE_QUESTION: TriviaQuestion = {
  id: 'ent_test_1',
  question: 'What is the capital city of Japan?',
  category: 'Geography',
  difficulty: 'easy',
  type: 'identification',
  answer: 'TOKYO',
  acceptedAnswers: ['TOKYO'],
  hint: 'Five letters.',
  explanation: '',
  source: '',
  basePoints: 50,
};

describe('entityEngine (The Proctor)', () => {
  it('stays dormant for switches 1–4 and awakens exactly on switch 5', () => {
    expect(ENTITY_TAB_SWITCH_THRESHOLD).toBe(5);
    expect(ENTITY_TIMER_SECONDS).toBe(30);

    let count = 0;
    let awakened = false;

    for (let i = 1; i <= 4; i++) {
      const outcome = processTabSwitch(count, awakened);
      expect(outcome.nextCount).toBe(i);
      expect(outcome.awakened).toBe(false);
      expect(outcome.justAwakened).toBe(false);
      count = outcome.nextCount;
      awakened = outcome.awakened;
    }

    const fifth = processTabSwitch(count, awakened);
    expect(fifth.nextCount).toBe(5);
    expect(fifth.awakened).toBe(true);
    expect(fifth.justAwakened).toBe(true);

    const sixth = processTabSwitch(fifth.nextCount, fifth.awakened);
    expect(sixth.nextCount).toBe(6);
    expect(sixth.awakened).toBe(true);
    expect(sixth.justAwakened).toBe(false);
  });

  it('produces a zero-point timeout result exposing canonical answer', () => {
    const res = createTimeoutScoringResult(SAMPLE_QUESTION);
    expect(res.isCorrect).toBe(false);
    expect(res.finalScore).toBe(0);
    expect(res.canonicalAnswer).toBe('TOKYO');
    expect(res.steps).toHaveLength(1);
    expect(res.steps[0]?.detail).toContain('TOKYO');
  });

  it('delivers atmospheric whispers across urgency and repeat switch thresholds', () => {
    const calm = getEntityWhisper(25, 5, false);
    const placing = getEntityWhisper(22, 5, true);
    const tense = getEntityWhisper(8, 5, false);
    const critical = getEntityWhisper(3, 5, false);
    const repeat = getEntityWhisper(20, 8, false);

    for (const msg of [calm, placing, tense, critical, repeat]) {
      expect(msg.trim().length).toBeGreaterThan(10);
    }
    expect(repeat).toContain('8');
    expect(calm).not.toBe(critical);
  });
});
