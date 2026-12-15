import balance from '@/data/balance.json';
import type {
  AnswerCard,
  CardEnhancement,
  HandSortMode,
  Suit,
} from '@/types/game';

export const ALL_SUITS: readonly Suit[] = ['hearts', 'diamonds', 'clubs', 'spades'];

const SUIT_ORDER: Record<Suit, number> = {
  hearts: 0,
  diamonds: 1,
  clubs: 2,
  spades: 3,
};

const VOWELS = new Set(['A', 'E', 'I', 'O', 'U']);

let tempCounter = 0;

export function getLetterBasePoints(letter: string): number {
  const upper = letter.toUpperCase();
  const table = balance.letterPoints as Record<string, number>;
  return table[upper] ?? 3;
}

export function getNumberBasePoints(digit: string): number {
  const table = balance.numberPoints as Record<string, number>;
  return table[digit] ?? 4;
}

export function createLetterCard(
  id: string,
  letter: string,
  suit: Suit,
  enhancement: CardEnhancement = 'none',
  bonusPoints = 0
): AnswerCard {
  const normalized = letter.toUpperCase();
  return {
    id,
    kind: 'letter',
    value: normalized,
    points: getLetterBasePoints(normalized) + bonusPoints,
    suit,
    enhancement,
  };
}

export function createNumberCard(
  id: string,
  digit: string,
  suit: Suit,
  enhancement: CardEnhancement = 'none',
  bonusPoints = 0
): AnswerCard {
  return {
    id,
    kind: 'number',
    value: digit,
    points: getNumberBasePoints(digit) + bonusPoints,
    suit,
    enhancement,
  };
}

export function createTemporaryFallbackCard(
  char: string,
  suit: Suit,
  idSuffix?: string
): AnswerCard {
  const upper = char.toUpperCase();
  const isDigit = /^[0-9]$/.test(upper);
  tempCounter += 1;
  return {
    id: `temp_${upper}_${tempCounter}_${idSuffix ?? 'fb'}`,
    kind: isDigit ? 'number' : 'letter',
    value: upper,
    points: balance.temporaryFallbackPoints,
    suit,
    enhancement: 'none',
    isTemporary: true,
  };
}

export function getCardEffectiveValue(card: AnswerCard): string {
  if (card.kind === 'wildcard') {
    return (card.assignedValue ?? '').toUpperCase();
  }
  return card.value.toUpperCase();
}

export function isVowelCard(card: AnswerCard): boolean {
  const val = getCardEffectiveValue(card);
  return val.length === 1 && VOWELS.has(val);
}

export function compareCards(
  a: AnswerCard,
  b: AnswerCard,
  mode: HandSortMode
): number {
  if (mode === 'dealt') return 0;

  if (mode === 'points') {
    if (b.points !== a.points) return b.points - a.points;
    return getCardEffectiveValue(a).localeCompare(getCardEffectiveValue(b));
  }

  if (mode === 'suit') {
    if (SUIT_ORDER[a.suit] !== SUIT_ORDER[b.suit]) {
      return SUIT_ORDER[a.suit] - SUIT_ORDER[b.suit];
    }
    return getCardEffectiveValue(a).localeCompare(getCardEffectiveValue(b));
  }

  // 'alpha': letters A-Z then numbers 0-9, then suit
  const valA = getCardEffectiveValue(a);
  const valB = getCardEffectiveValue(b);
  const cmp = valA.localeCompare(valB);
  if (cmp !== 0) return cmp;
  return SUIT_ORDER[a.suit] - SUIT_ORDER[b.suit];
}
