import balance from '@/data/balance.json';
import type { ScoringResult, TriviaQuestion } from '@/types/game';

export const ENTITY_TAB_SWITCH_THRESHOLD =
  balance.entity?.tabSwitchThreshold ?? 5;
export const ENTITY_TIMER_SECONDS =
  balance.entity?.questionTimerSeconds ?? 30;

export interface TabSwitchOutcome {
  nextCount: number;
  awakened: boolean;
  justAwakened: boolean;
}

export function processTabSwitch(
  currentCount: number,
  alreadyAwakened: boolean
): TabSwitchOutcome {
  const nextCount = Math.max(0, currentCount) + 1;
  const awakened =
    alreadyAwakened || nextCount >= ENTITY_TAB_SWITCH_THRESHOLD;
  const justAwakened = !alreadyAwakened && awakened;

  return {
    nextCount,
    awakened,
    justAwakened,
  };
}

export function createTimeoutScoringResult(
  question: TriviaQuestion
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
        detail: `${ENTITY_TIMER_SECONDS}s countdown reached zero (Expected ${question.answer})`,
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
  hasSelection: boolean
): string {
  if (secondsRemaining <= 5) {
    return 'Our tendrils tighten around the felt. Play before zero.';
  }
  if (secondsRemaining <= 10) {
    return 'Twelve eyes locked on your trembling hand... hurry.';
  }
  if (tabSwitchCount > ENTITY_TAB_SWITCH_THRESHOLD + 2) {
    return `${tabSwitchCount} tab switches... every screen you flee to only feeds the swarm.`;
  }
  if (tabSwitchCount > ENTITY_TAB_SWITCH_THRESHOLD) {
    return 'You looked away again. Do you feel the ooze creeping closer?';
  }
  if (hasSelection) {
    return 'Our tendrils taste those letters on the felt... commit if you dare.';
  }
  return 'Every eye on this table is watching your fingers. Play only what you know.';
}
