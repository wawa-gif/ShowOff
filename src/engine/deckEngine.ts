import type { AnswerCard, HandSortMode, Suit } from '@/types/game';
import {
  ALL_SUITS,
  compareCards,
  createLetterCard,
  createNumberCard,
} from './cardEngine';
import { SeededRNG } from './randomEngine';

const ALL_LETTERS = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ'.split('');
const ALPHABET_BONUS_LETTERS = new Set([
  'A',
  'E',
  'I',
  'O',
  'U',
  'R',
  'S',
  'T',
  'N',
]);

/**
 * Creates a starting deck where EVERY letter (A-Z) and EVERY digit (0-9)
 * exists in ALL FOUR SUITS (Hearts, Diamonds, Clubs, Spades) so Suit/Poker
 * combinations can be built intentionally without locking any character to one suit.
 */
export function createStartingDeck(deckId: string, rng: SeededRNG): AnswerCard[] {
  const cards: AnswerCard[] = [];
  let seq = 0;

  // Add full 4-suit coverage for every letter A-Z
  for (const letter of ALL_LETTERS) {
    const sets =
      deckId === 'alphabet' && ALPHABET_BONUS_LETTERS.has(letter) ? 2 : 1;

    for (let s = 0; s < sets; s++) {
      for (const suit of ALL_SUITS) {
        seq += 1;
        cards.push(createLetterCard(`card_${deckId}_${seq}`, letter, suit));
      }
    }
  }

  // Add full 4-suit coverage for every digit 0-9
  const digitSets = deckId === 'numerical' ? 2 : 1;
  const digitBonus = deckId === 'numerical' ? 2 : 0;

  for (let d = 0; d <= 9; d++) {
    const digit = String(d);
    for (let s = 0; s < digitSets; s++) {
      for (const suit of ALL_SUITS) {
        seq += 1;
        cards.push(
          createNumberCard(
            `card_${deckId}_${seq}`,
            digit,
            suit,
            'none',
            digitBonus
          )
        );
      }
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
