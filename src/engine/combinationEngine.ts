import balance from '@/data/balance.json';
import type {
  AnswerCard,
  CombinationDefinition,
  CombinationType,
  DetectedCombination,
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

function meetsRequirement(
  def: CombinationDefinition,
  cards: readonly AnswerCard[],
  options: CombinationCheckOptions
): boolean {
  if (cards.length === 0 || cards.length < def.minCards) {
    return false;
  }

  switch (def.id) {
    case 'standard':
      return true;
    case 'double_letter':
      return getMaxRepeatedCharacterCount(cards) >= 2;
    case 'triple_letter':
      return getMaxRepeatedCharacterCount(cards) >= 3;
    case 'flush': {
      const firstSuit = cards[0].suit;
      return cards.every((c) => c.suit === firstSuit);
    }
    case 'rainbow': {
      const suits = new Set(cards.map((c) => c.suit));
      return suits.size === 4;
    }
    case 'pure_knowledge':
      return (
        !options.hintsUsed &&
        cards.every((c) => c.kind !== 'wildcard' && !c.isTemporary)
      );
    case 'perfect_answer':
      return cards.length === options.handSize;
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
  combinationLevels?: Partial<Record<CombinationType, number>>
): CombinationGuideEntry[] {
  return COMBINATIONS.map((def) => {
    const level = combinationLevels?.[def.id] ?? 1;
    const multiplier =
      def.baseMultiplier + Math.max(0, level - 1) * def.upgradeIncrement;
    return {
      id: def.id,
      name: def.name,
      description: def.description,
      level,
      multiplier,
      minCards: def.minCards,
      baseMultiplier: def.baseMultiplier,
      upgradeIncrement: def.upgradeIncrement,
    };
  }).sort(
    (a, b) =>
      b.multiplier - a.multiplier || b.baseMultiplier - a.baseMultiplier
  );
}

export function detectCombinations(
  selectedCards: readonly AnswerCard[],
  options: CombinationCheckOptions
): CombinationEvaluation {
  if (selectedCards.length === 0) {
    return { best: null, all: [] };
  }

  const matched: DetectedCombination[] = [];

  for (const def of COMBINATIONS) {
    if (meetsRequirement(def, selectedCards, options)) {
      const level = options.combinationLevels?.[def.id] ?? 1;
      const multiplier =
        def.baseMultiplier + Math.max(0, level - 1) * def.upgradeIncrement;

      matched.push({
        id: def.id,
        name: def.name,
        description: def.description,
        level,
        multiplier,
      });
    }
  }

  matched.sort((a, b) => b.multiplier - a.multiplier);

  return {
    best: matched[0] ?? null,
    all: matched,
  };
}
