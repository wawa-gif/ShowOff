import { describe, expect, it } from 'vitest';
import {
  createTimeoutScoringResult,
  ENTITY_MAX_CORRUPTION,
  ENTITY_TAB_SWITCH_THRESHOLD,
  ENTITY_TIMER_SECONDS,
  getEntityTimerSeconds,
  getEntityWhisper,
  getProctorScoreMultiplier,
  getWordCorruptionEffects,
  glitchWordDisplay,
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
  it('stays dormant for switches 1–4, awakens on 5, and escalates corruption up to 5', () => {
    expect(ENTITY_TAB_SWITCH_THRESHOLD).toBe(5);
    expect(ENTITY_TIMER_SECONDS).toBe(30);
    expect(ENTITY_MAX_CORRUPTION).toBe(5);

    let count = 0;
    let awakened = false;
    let corruption = 0;

    for (let i = 1; i <= 4; i++) {
      const outcome = processTabSwitch(count, awakened, corruption);
      expect(outcome.nextCount).toBe(i);
      expect(outcome.awakened).toBe(false);
      expect(outcome.justAwakened).toBe(false);
      expect(outcome.nextCorruption).toBe(0);
      expect(outcome.corruptionIncreased).toBe(false);
      count = outcome.nextCount;
      awakened = outcome.awakened;
      corruption = outcome.nextCorruption;
    }

    const fifth = processTabSwitch(count, awakened, corruption);
    expect(fifth.nextCount).toBe(5);
    expect(fifth.awakened).toBe(true);
    expect(fifth.justAwakened).toBe(true);
    expect(fifth.nextCorruption).toBe(0);

    count = fifth.nextCount;
    awakened = fifth.awakened;
    corruption = fifth.nextCorruption;

    for (let lvl = 1; lvl <= 5; lvl++) {
      const escalated = processTabSwitch(count, awakened, corruption);
      expect(escalated.nextCorruption).toBe(lvl);
      expect(escalated.corruptionIncreased).toBe(true);
      expect(escalated.justAwakened).toBe(false);
      count = escalated.nextCount;
      corruption = escalated.nextCorruption;
    }

    // Caps at max corruption 5
    const capped = processTabSwitch(count, awakened, corruption);
    expect(capped.nextCorruption).toBe(5);
    expect(capped.corruptionIncreased).toBe(false);
  });

  it('speeds up the timer down to 12s and raises the Proctor score multiplier with corruption', () => {
    expect(getEntityTimerSeconds(0)).toBe(30);
    expect(getEntityTimerSeconds(1)).toBe(26);
    expect(getEntityTimerSeconds(2)).toBe(23);
    expect(getEntityTimerSeconds(3)).toBe(19);
    expect(getEntityTimerSeconds(4)).toBe(16);
    expect(getEntityTimerSeconds(5)).toBe(12);
    expect(getEntityTimerSeconds(9)).toBe(12);

    expect(getProctorScoreMultiplier(false, 5)).toBe(1);
    expect(getProctorScoreMultiplier(true, 0)).toBe(1.25);
    expect(getProctorScoreMultiplier(true, 1)).toBe(1.5);
    expect(getProctorScoreMultiplier(true, 3)).toBe(2);
    expect(getProctorScoreMultiplier(true, 5)).toBe(2.5);
  });

  it('produces a zero-point timeout result exposing canonical answer and active clock', () => {
    const res = createTimeoutScoringResult(SAMPLE_QUESTION, 12);
    expect(res.isCorrect).toBe(false);
    expect(res.finalScore).toBe(0);
    expect(res.canonicalAnswer).toBe('TOKYO');
    expect(res.steps).toHaveLength(1);
    expect(res.steps[0]?.detail).toContain('TOKYO');
    expect(res.steps[0]?.detail).toContain('12s');
  });

  it('applies deterministic progressive word corruption and static glyphs at higher levels', () => {
    const words = SAMPLE_QUESTION.question.split(/\s+/);
    const lvl0 = getWordCorruptionEffects(words, SAMPLE_QUESTION.id, 0);
    expect(lvl0.every((m) => m === 'clean')).toBe(true);

    const lvl5A = getWordCorruptionEffects(words, SAMPLE_QUESTION.id, 5);
    const lvl5B = getWordCorruptionEffects(words, SAMPLE_QUESTION.id, 5);
    expect(lvl5A).toEqual(lvl5B);
    expect(lvl5A.some((m) => m !== 'clean' && m !== 'chromatic')).toBe(true);

    const glitched = glitchWordDisplay('CORRUPTION', 2);
    expect(glitched).toHaveLength('CORRUPTION'.length);
    expect(glitched).not.toBe('CORRUPTION');
  });

  it('delivers atmospheric whispers across urgency and repeat switch thresholds', () => {
    const calm = getEntityWhisper(25, 5, false, 0);
    const placing = getEntityWhisper(22, 5, true, 1);
    const highCorrupt = getEntityWhisper(20, 6, false, 4);
    const tense = getEntityWhisper(8, 5, false, 2);
    const critical = getEntityWhisper(3, 5, false, 5);
    const repeat = getEntityWhisper(20, 8, false, 3);

    for (const msg of [calm, placing, highCorrupt, tense, critical, repeat]) {
      expect(msg.trim().length).toBeGreaterThan(10);
    }
    expect(repeat).toContain('8');
    expect(highCorrupt).toContain('2.25');
    expect(calm).not.toBe(critical);
  });
});
