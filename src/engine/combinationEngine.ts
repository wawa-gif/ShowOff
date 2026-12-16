import balance from '@/data/balance.json';
import type {
  AnswerCard,
  CombinationCategory,
  CombinationDefinition,
  CombinationType,
  DetectedCombination,
  Suit,
} from '@/types/game';
import { getCardEffectiveValue } from './cardEngine';

const COMBINATIONS = balance.combinations as CombinationDefinition[];

export interface CombinationCheckOptions {
  handSize: number;
  hintsUsed?: boolean;
  combinationLevels?: Partial<Record<CombinationType, number>>;
}

export interface CombinationEvaluation {
  best: DetectedCombination | null;
  bestPoker: DetectedCombination | null;
  bestTrivia: DetectedCombination | null;
  isSynergy: boolean;
  combinedMultiplier: number;
  displayName: string;
  all: DetectedCombination[];
}

export interface CombinationGuideEntry extends DetectedCombination {
  minCards: number;
  baseMultiplier: number;
  upgradeIncrement: number;
}

function getMaxRepeatedCharacterCount(cards: readonly AnswerCard[]): number {
  const counts = new Map<string, number>();
  for (const card of cards) {
    const val = getCardEffectiveValue(card);
    for (const ch of val) {
      counts.set(ch, (counts.get(ch) ?? 0) + 1);
    }
  }
  let max = 0;
  for (const count of counts.values()) {
    if (count > max) max = count;
  }
  return max;
}

function getSuitCounts(cards: readonly AnswerCard[]): number[] {
  const counts = new Map<Suit, number>();
  for (const card of cards) {
    counts.set(card.suit, (counts.get(card.suit) ?? 0) + 1);
  }
  return Array.from(counts.values()).sort((a, b) => b - a);
}

function hasAscendingRun(cards: readonly AnswerCard[], minRun = 3): boolean {
  if (cards.length < minRun) return false;
  let currentRun = 1;
  let maxRun = 1;
  let prevCode: number | null = null;

  for (const card of cards) {
    const val = getCardEffectiveValue(card).toUpperCase();
    const firstChar = val[0];
    if (!firstChar || !/[A-Z0-9]/.test(firstChar)) {
      currentRun = 1;
      prevCode = null;
      continue;
    }
    const code = firstChar.charCodeAt(0);
    if (prevCode !== null && code > prevCode) {
      currentRun += 1;
      if (currentRun > maxRun) maxRun = currentRun;
    } else {
      currentRun = 1;
    }
    prevCode = code;
  }

  return maxRun >= minRun;
}

const SUIT_ORDER_CW: readonly Suit[] = ['hearts', 'diamonds', 'clubs', 'spades'];

function hasSuitCycle(cards: readonly AnswerCard[]): boolean {
  if (cards.length < 4) return false;
  for (let i = 0; i <= cards.length - 4; i++) {
    const slice = cards.slice(i, i + 4).map((c) => c.suit);
    if (new Set(slice).size !== 4) continue;
    const startIdx = SUIT_ORDER_CW.indexOf(slice[0]);
    const isCw = slice.every(
      (s, offset) => s === SUIT_ORDER_CW[(startIdx + offset) % 4]
    );
    const isCcw = slice.every(
      (s, offset) => s === SUIT_ORDER_CW[(startIdx - offset + 4) % 4]
    );
    if (isCw || isCcw) return true;
  }
  return false;
}

function meetsRequirement(
  def: CombinationDefinition,
  cards: readonly AnswerCard[],
  options: CombinationCheckOptions
): boolean {
  if (cards.length === 0 || cards.length < def.minCards) {
    return false;
  }

  const suitCounts = getSuitCounts(cards);
  const maxSuit = suitCounts[0] ?? 0;

  switch (def.id) {
    case 'standard':
      return true;
    case 'suit_pair':
      return maxSuit >= 2;
    case 'two_pair':
      return suitCounts.length >= 2 && suitCounts[0] >= 2 && suitCounts[1] >= 2;
    case 'double_letter':
      return getMaxRepeatedCharacterCount(cards) >= 2;
    case 'three_of_a_kind':
      return maxSuit >= 3;
    case 'triple_letter':
      return getMaxRepeatedCharacterCount(cards) >= 3;
    case 'straight':
      return hasAscendingRun(cards, 3) || hasSuitCycle(cards);
    case 'flush': {
      const firstSuit = cards[0].suit;
      return cards.every((c) => c.suit === firstSuit);
    }
    case 'rainbow':
      return suitCounts.length === 4;
    case 'full_house':
      return suitCounts.length >= 2 && suitCounts[0] >= 3 && suitCounts[1] >= 2;
    case 'pure_knowledge':
      return (
        !options.hintsUsed &&
        cards.every((c) => c.kind !== 'wildcard' && !c.isTemporary)
      );
    case 'four_of_a_kind':
      return maxSuit >= 4;
    case 'five_of_a_kind':
      return maxSuit >= 5;
    case 'perfect_answer':
      return (
        cards.length === options.handSize ||
        (cards.length >= 8 &&
          !options.hintsUsed &&
          cards.every((c) => c.kind !== 'wildcard' && !c.isTemporary))
      );
    case 'straight_flush': {
      const firstSuit = cards[0].suit;
      return (
        cards.every((c) => c.suit === firstSuit) && hasAscendingRun(cards, 3)
      );
    }
    case 'flush_five': {
      const firstSuit = cards[0].suit;
      return cards.every(
        (c) => c.suit === firstSuit && c.enhancement !== 'none'
      );
    }
    case 'royal_answer':
      return cards.every((c) => c.enhancement !== 'none');
    default:
      return false;
  }
}

export function getCombinationDefinition(
  id: CombinationType
): CombinationDefinition | undefined {
  return COMBINATIONS.find((c) => c.id === id);
}

export function getAllCombinationsWithLevels(
  combinationLevels?: Partial<Record<CombinationType, number>>,
  categoryFilter?: CombinationCategory
): CombinationGuideEntry[] {
  return COMBINATIONS.filter(
    (def) => !categoryFilter || def.category === categoryFilter
  )
    .map((def) => {
      const level = combinationLevels?.[def.id] ?? 1;
      const multiplier =
        def.baseMultiplier + Math.max(0, level - 1) * def.upgradeIncrement;
      return {
        id: def.id,
        category: def.category,
        name: def.name,
        description: def.description,
        level,
        multiplier,
        minCards: def.minCards,
        baseMultiplier: def.baseMultiplier,
        upgradeIncrement: def.upgradeIncrement,
      };
    })
    .sort(
      (a, b) =>
        b.multiplier - a.multiplier || b.baseMultiplier - a.baseMultiplier
    );
}

export function detectCombinations(
  selectedCards: readonly AnswerCard[],
  options: CombinationCheckOptions
): CombinationEvaluation {
  if (selectedCards.length === 0) {
    return {
      best: null,
      bestPoker: null,
      bestTrivia: null,
      isSynergy: false,
      combinedMultiplier: 0,
      displayName: '',
      all: [],
    };
  }

  const matched: DetectedCombination[] = [];

  for (const def of COMBINATIONS) {
    if (meetsRequirement(def, selectedCards, options)) {
      const level = options.combinationLevels?.[def.id] ?? 1;
      const multiplier =
        def.baseMultiplier + Math.max(0, level - 1) * def.upgradeIncrement;

      matched.push({
        id: def.id,
        category: def.category,
        name: def.name,
        description: def.description,
        level,
        multiplier,
      });
    }
  }

  matched.sort(
    (a, b) =>
      b.multiplier - a.multiplier ||
      (a.id === 'standard' ? 1 : b.id === 'standard' ? -1 : 0)
  );

  const best = matched[0] ?? null;
  const bestPoker = matched.find((c) => c.category === 'poker') ?? null;
  const bestSpecialTrivia =
    matched.find((c) => c.category === 'trivia' && c.id !== 'standard') ?? null;
  const standardCombo = matched.find((c) => c.id === 'standard') ?? null;

  const isSynergy = Boolean(bestPoker && bestSpecialTrivia);
  const bestTrivia = isSynergy
    ? bestSpecialTrivia
    : bestSpecialTrivia ?? (!bestPoker ? standardCombo : null);
  const combinedMultiplier = isSynergy
    ? bestSpecialTrivia!.multiplier * bestPoker!.multiplier
    : best?.multiplier ?? 0;
  const displayName = isSynergy
    ? `${bestSpecialTrivia!.name} × ${bestPoker!.name}`
    : best?.name ?? '';

  return {
    best,
    bestPoker,
    bestTrivia,
    isSynergy,
    combinedMultiplier,
    displayName,
    all: matched,
  };
}
