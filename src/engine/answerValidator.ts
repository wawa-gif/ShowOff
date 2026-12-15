import type { AnswerCard, TriviaQuestion } from '@/types/game';
import { getCardEffectiveValue } from './cardEngine';

/**
 * Normalizes strings for trivia answer comparison:
 * uppercases and strips whitespace & punctuation while preserving letters and digits.
 */
export function normalizeAnswer(raw: string): string {
  return raw.toUpperCase().replace(/[^A-Z0-9]/g, '');
}

export function constructAnswerString(cards: readonly AnswerCard[]): string {
  return cards.map((card) => getCardEffectiveValue(card)).join('');
}

export function hasUnassignedWildcard(cards: readonly AnswerCard[]): boolean {
  return cards.some(
    (card) => card.kind === 'wildcard' && !card.assignedValue?.trim()
  );
}

export function getAllValidNormalizedAnswers(question: TriviaQuestion): string[] {
  const set = new Set<string>();
  const primary = normalizeAnswer(question.answer);
  if (primary) set.add(primary);
  for (const alt of question.acceptedAnswers ?? []) {
    const norm = normalizeAnswer(alt);
    if (norm) set.add(norm);
  }
  return Array.from(set);
}

export interface ValidationResult {
  isValid: boolean;
  submittedNormalized: string;
  matchedTarget: string | null;
  reason?: 'empty' | 'unassigned_wildcard' | 'mismatch';
}

export function validateAnswer(
  cards: readonly AnswerCard[],
  question: TriviaQuestion
): ValidationResult {
  if (cards.length === 0) {
    return {
      isValid: false,
      submittedNormalized: '',
      matchedTarget: null,
      reason: 'empty',
    };
  }

  if (hasUnassignedWildcard(cards)) {
    return {
      isValid: false,
      submittedNormalized: normalizeAnswer(constructAnswerString(cards)),
      matchedTarget: null,
      reason: 'unassigned_wildcard',
    };
  }

  const submitted = normalizeAnswer(constructAnswerString(cards));
  if (!submitted) {
    return {
      isValid: false,
      submittedNormalized: '',
      matchedTarget: null,
      reason: 'empty',
    };
  }

  const validTargets = getAllValidNormalizedAnswers(question);
  const matched = validTargets.find((target) => target === submitted) ?? null;

  return {
    isValid: matched !== null,
    submittedNormalized: submitted,
    matchedTarget: matched,
    reason: matched !== null ? undefined : 'mismatch',
  };
}
