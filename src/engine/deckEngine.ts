import type { AnswerCard, HandSortMode, Suit } from '@/types/game';
import {
  ALL_SUITS,
  compareCards,
  createLetterCard,
  createNumberCard,
} from './cardEngine';
import { SeededRNG } from './randomEngine';

// Balanced English distribution (~64 letters + 20 digits = 84 cards in Standard)
const STANDARD_LETTER_COUNTS: Record<string, number> = {
  A: 5,
  B: 2,
  C: 3,
  D: 3,
  E: 6,
  F: 2,
  G: 2,
  H: 3,
  I: 5,
  J: 1,
  K: 2,
  L: 3,
  M: 2,
  N: 4,
  O: 5,
  P: 2,
  Q: 1,
  R: 4,
  S: 4,
  T: 4,
  U: 3,
  V: 1,
  W: 2,
  X: 1,
  Y: 2,
  Z: 1,
};

const ALPHABET_EXTRA_LETTERS: Record<string, number> = {
  A: 2,
  E: 2,
  I: 2,
  O: 2,
  R: 1,
  S: 1,
  T: 1,
  N: 1,
  L: 1,
  K: 1,
  Y: 1,
};

export function createStartingDeck(deckId: string, rng: SeededRNG): AnswerCard[] {
  const cards: AnswerCard[] = [];
  let seq = 0;

  const pickSuitOffset = (index: number, offset: number): Suit =>
    ALL_SUITS[(index + offset) % ALL_SUITS.length];

  const suitOffset = rng.nextInt(0, 3);

  // Add letter cards
  const letterEntries = Object.entries(STANDARD_LETTER_COUNTS);
  for (const [letter, baseCount] of letterEntries) {
    let count = baseCount;
    if (deckId === 'alphabet') {
      count += ALPHABET_EXTRA_LETTERS[letter] ?? 0;
    } else if (deckId === 'numerical' && count > 2) {
      count -= 1;
    }

    for (let i = 0; i < count; i++) {
      seq += 1;
      cards.push(
        createLetterCard(
          `card_${deckId}_${seq}`,
          letter,
          pickSuitOffset(i + seq, suitOffset)
        )
      );
    }
  }

  // Add number cards (0-9)
  const digitCopies = deckId === 'numerical' ? 4 : deckId === 'alphabet' ? 1 : 2;
  const digitBonus = deckId === 'numerical' ? 2 : 0;

  for (let d = 0; d <= 9; d++) {
    const digit = String(d);
    for (let i = 0; i < digitCopies; i++) {
      seq += 1;
      cards.push(
        createNumberCard(
          `card_${deckId}_${seq}`,
          digit,
          pickSuitOffset(d + i, suitOffset),
          'none',
          digitBonus
        )
      );
    }
  }

  return rng.shuffle(cards);
}

export function sortCards(
  cards: readonly AnswerCard[],
  mode: HandSortMode
): AnswerCard[] {
  if (mode === 'dealt') return [...cards];
  return [...cards].sort((a, b) => compareCards(a, b, mode));
}

export interface DeckSummary {
  total: number;
  letterCount: number;
  numberCount: number;
  suitCounts: Record<Suit, number>;
}

export function summarizeDeck(cards: readonly AnswerCard[]): DeckSummary {
  const suitCounts: Record<Suit, number> = {
    hearts: 0,
    diamonds: 0,
    clubs: 0,
    spades: 0,
  };
  let letterCount = 0;
  let numberCount = 0;

  for (const card of cards) {
    suitCounts[card.suit] += 1;
    if (card.kind === 'number') {
      numberCount += 1;
    } else {
      letterCount += 1;
    }
  }

  return {
    total: cards.length,
    letterCount,
    numberCount,
    suitCounts,
  };
}
