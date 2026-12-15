import balance from '@/data/balance.json';
import type { ScoringResult, TriviaQuestion } from '@/types/game';

export const ENTITY_TAB_SWITCH_THRESHOLD =
  balance.entity?.tabSwitchThreshold ?? 5;
export const ENTITY_TIMER_SECONDS =
  balance.entity?.questionTimerSeconds ?? 30;
export const ENTITY_MAX_CORRUPTION = balance.entity?.maxCorruption ?? 5;
export const ENTITY_MIN_TIMER_SECONDS = balance.entity?.minTimerSeconds ?? 12;
export const ENTITY_BASE_SCORE_MULT =
  balance.entity?.baseScoreMultiplier ?? 1.25;
export const ENTITY_CORRUPTION_MULT_STEP =
  balance.entity?.corruptionMultiplierStep ?? 0.25;

export interface TabSwitchOutcome {
  nextCount: number;
  awakened: boolean;
  justAwakened: boolean;
  nextCorruption: number;
  corruptionIncreased: boolean;
}

export function clampCorruptionLevel(level: number): number {
  return Math.max(0, Math.min(ENTITY_MAX_CORRUPTION, Math.floor(level)));
}

export function getEntityTimerSeconds(corruptionLevel = 0): number {
  const lvl = clampCorruptionLevel(corruptionLevel);
  const span = ENTITY_TIMER_SECONDS - ENTITY_MIN_TIMER_SECONDS;
  return Math.max(
    ENTITY_MIN_TIMER_SECONDS,
    Math.round(ENTITY_TIMER_SECONDS - (lvl / ENTITY_MAX_CORRUPTION) * span)
  );
}

export function getProctorScoreMultiplier(
  entityAwakened: boolean,
  corruptionLevel = 0
): number {
  if (!entityAwakened) return 1;
  const lvl = clampCorruptionLevel(corruptionLevel);
  return Number(
    (ENTITY_BASE_SCORE_MULT + lvl * ENTITY_CORRUPTION_MULT_STEP).toFixed(2)
  );
}

export function processTabSwitch(
  currentCount: number,
  alreadyAwakened: boolean,
  currentCorruption = 0
): TabSwitchOutcome {
  const nextCount = Math.max(0, currentCount) + 1;
  const awakened =
    alreadyAwakened || nextCount >= ENTITY_TAB_SWITCH_THRESHOLD;
  const justAwakened = !alreadyAwakened && awakened;

  let nextCorruption = clampCorruptionLevel(currentCorruption);
  let corruptionIncreased = false;

  if (alreadyAwakened) {
    const bumped = clampCorruptionLevel(nextCorruption + 1);
    corruptionIncreased = bumped > nextCorruption;
    nextCorruption = bumped;
  }

  return {
    nextCount,
    awakened,
    justAwakened,
    nextCorruption,
    corruptionIncreased,
  };
}

export function createTimeoutScoringResult(
  question: TriviaQuestion,
  timerSeconds = ENTITY_TIMER_SECONDS
): ScoringResult {
  return {
    isCorrect: false,
    submittedAnswer: 'TIME UP',
    canonicalAnswer: question.answer,
    baseQuestionPoints: 0,
    cardPointsTotal: 0,
    knowledgePoints: 0,
    baseMultiplier: 0,
    finalMultiplier: 0,
    finalScore: 0,
    bestCombination: null,
    allCombinations: [],
    steps: [
      {
        id: 'step_timeout',
        kind: 'validation',
        label: 'Time Expired — The Proctor Claims Your Hand',
        detail: `${timerSeconds}s countdown reached zero (Expected ${question.answer})`,
        knowledgeTotal: 0,
        multiplierTotal: 0,
      },
    ],
    brokenCardIds: [],
    currencyEarned: 0,
  };
}

export function getEntityWhisper(
  secondsRemaining: number,
  tabSwitchCount: number,
  hasSelection: boolean,
  corruptionLevel = 0
): string {
  const lvl = clampCorruptionLevel(corruptionLevel);
  if (secondsRemaining <= 5) {
    return 'Our tendrils tighten around the felt. Play before zero.';
  }
  if (secondsRemaining <= 10) {
    return 'Twelve eyes locked on your trembling hand... hurry.';
  }
  if (tabSwitchCount > ENTITY_TAB_SWITCH_THRESHOLD + 2) {
    return `${tabSwitchCount} tab switches... every screen you flee to only feeds Corruption Lv.${lvl}.`;
  }
  if (lvl >= 4) {
    return `Corruption Lv.${lvl} clouds the board—trust memory and seize ×${getProctorScoreMultiplier(true, lvl)} pts.`;
  }
  if (tabSwitchCount > ENTITY_TAB_SWITCH_THRESHOLD) {
    return 'You looked away again. Do you feel the ooze creeping over the question?';
  }
  if (hasSelection) {
    return 'Our tendrils taste those letters on the felt... commit if you dare.';
  }
  return 'Every eye on this table is watching your fingers. Play only what you know.';
}

export type QuestionWordCorruptionMode =
  | 'clean'
  | 'chromatic'
  | 'jitter'
  | 'redact'
  | 'blur'
  | 'glitch';

function hashWordSeed(questionId: string, idx: number): number {
  let h = 2166136261 ^ idx;
  for (let i = 0; i < questionId.length; i++) {
    h ^= questionId.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return (h >>> 0) % 100;
}

export function getWordCorruptionEffects(
  words: readonly string[],
  questionId: string,
  corruptionLevel: number
): QuestionWordCorruptionMode[] {
  const lvl = clampCorruptionLevel(corruptionLevel);
  if (lvl === 0) {
    return words.map(() => 'clean');
  }

  return words.map((word, idx) => {
    const cleanLen = word.replace(/[^a-zA-Z0-9]/g, '').length;
    if (cleanLen <= 1) {
      return lvl >= 1 ? 'chromatic' : 'clean';
    }

    const roll = hashWordSeed(questionId, idx);
    if (lvl === 1) {
      return 'chromatic';
    }
    if (lvl === 2) {
      return roll < 18 ? 'redact' : 'chromatic';
    }
    if (lvl === 3) {
      if (roll < 15) return 'redact';
      if (roll < 30) return 'jitter';
      return 'chromatic';
    }
    if (lvl === 4) {
      if (roll < 14) return 'redact';
      if (roll < 28) return 'blur';
      if (roll < 42) return 'jitter';
      return 'chromatic';
    }
    // lvl === 5
    if (roll < 18) return 'glitch';
    if (roll < 32) return 'redact';
    if (roll < 46) return 'blur';
    if (roll < 58) return 'jitter';
    return 'chromatic';
  });
}

const STATIC_GLYPHS = ['▓', '░', '█', '▒'] as const;

export function glitchWordDisplay(word: string, tick: number): string {
  if (word.length <= 2) return word;
  const chars = word.split('');
  const midStart = 1;
  const midEnd = chars.length - 1;
  const span = Math.max(1, midEnd - midStart);
  const targetA = midStart + (Math.abs(tick) % span);
  const glyphA = STATIC_GLYPHS[Math.abs(tick) % STATIC_GLYPHS.length]!;
  if (/[a-zA-Z0-9]/.test(chars[targetA] ?? '')) {
    chars[targetA] = glyphA;
  }
  if (word.length >= 6) {
    const targetB = midStart + ((Math.abs(tick) + 2) % span);
    if (targetB !== targetA && /[a-zA-Z0-9]/.test(chars[targetB] ?? '')) {
      chars[targetB] =
        STATIC_GLYPHS[Math.abs(tick + 1) % STATIC_GLYPHS.length]!;
    }
  }
  return chars.join('');
}
