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
    return 'Zero approaches. Drop the cards now, contestant.';
  }
  if (secondsRemaining <= 10) {
    return 'The second hand is bleeding out. Play what you know.';
  }
  if (tabSwitchCount > ENTITY_TAB_SWITCH_THRESHOLD + 2) {
    return `You keep glancing away (${tabSwitchCount} switches). Nothing outside will save you.`;
  }
  if (tabSwitchCount > ENTITY_TAB_SWITCH_THRESHOLD) {
    return 'Another tab switch? I am already seated across the felt.';
  }
  if (hasSelection) {
    return 'You lay letters on my felt... are you truly certain of that spelling?';
  }
  return 'No outside screens now. Look me in the eyes and play your hand.';
}
