import { describe, expect, it } from 'vitest';
import { createLetterCard } from '@/engine/cardEngine';
import {
  detectCombinations,
  getAllCombinationsWithLevels,
} from '@/engine/combinationEngine';
import type { AnswerCard } from '@/types/game';

describe('combinationEngine', () => {
  it('selects Standard, Double Letter, Triple Letter, and Poker combos appropriately', () => {
    const rainbow = [
      createLetterCard('1', 'M', 'hearts'),
      createLetterCard('2', 'A', 'clubs'),
      createLetterCard('3', 'R', 'diamonds'),
      createLetterCard('4', 'S', 'spades'),
    ];
    expect(detectCombinations(rainbow, { handSize: 10 }).best?.id).toBe(
      'rainbow'
    );

    // R-O-M-E (descending R>O>M>E so no straight) with ♥ ♣ ♥ ♣ triggers Two Pair (3x)
    const twoPair = [
      createLetterCard('1', 'R', 'hearts'),
      createLetterCard('2', 'O', 'clubs'),
      createLetterCard('3', 'M', 'hearts'),
      createLetterCard('4', 'E', 'clubs'),
    ];
    expect(detectCombinations(twoPair, { handSize: 10 }).best?.id).toBe(
      'two_pair'
    );

    // TOKYO with ♥ ♣ ♥ ♣ ♦ has Double Letter (3x) AND Two Pair (3x) -> 9x Synergy!
    const tokyoSynergy = [
      createLetterCard('1', 'T', 'hearts'),
      createLetterCard('2', 'O', 'clubs'),
      createLetterCard('3', 'K', 'hearts'),
      createLetterCard('4', 'Y', 'clubs'),
      createLetterCard('5', 'O', 'diamonds'),
    ];
    const tokyoEval = detectCombinations(tokyoSynergy, { handSize: 10 });
    expect(tokyoEval.isSynergy).toBe(true);
    expect(tokyoEval.bestTrivia?.id).toBe('double_letter');
    expect(tokyoEval.bestPoker?.id).toBe('two_pair');
    expect(tokyoEval.combinedMultiplier).toBe(9);

    // TOKYO all in Hearts triggers Double Letter (3x) x Five of a Kind (9x) = 27x!
    const tokyoFlushFive = [
      createLetterCard('1', 'T', 'hearts'),
      createLetterCard('2', 'O', 'hearts'),
      createLetterCard('3', 'K', 'hearts'),
      createLetterCard('4', 'Y', 'hearts'),
      createLetterCard('5', 'O', 'hearts'),
    ];
    const fiveEval = detectCombinations(tokyoFlushFive, { handSize: 10 });
    expect(fiveEval.isSynergy).toBe(true);
    expect(fiveEval.bestTrivia?.id).toBe('double_letter');
    expect(fiveEval.bestPoker?.id).toBe('five_of_a_kind');
    expect(fiveEval.combinedMultiplier).toBe(27);
  });

  it('detects Straight, Straight Flush, Full House, Flush, and Flush Five', () => {
    const twoHearts = [
      createLetterCard('1', 'A', 'hearts'),
      createLetterCard('2', 'U', 'hearts'),
    ];
    expect(detectCombinations(twoHearts, { handSize: 10 }).best?.id).toBe(
      'suit_pair'
    );

    const threeHearts = [
      createLetterCard('1', 'S', 'hearts'),
      createLetterCard('2', 'O', 'hearts'),
      createLetterCard('3', 'S', 'hearts'),
    ];
    const sosEval = detectCombinations(threeHearts, { handSize: 10 });
    expect(sosEval.all.some((c) => c.id === 'flush')).toBe(true);
    expect(sosEval.bestTrivia?.id).toBe('double_letter');
    expect(sosEval.bestPoker?.id).toBe('flush');
    expect(sosEval.combinedMultiplier).toBe(15); // 3 * 5

    // CHILE in all Hearts has C -> H -> I ascending run => Straight Flush (12x)
    const straightFlush = [
      createLetterCard('1', 'C', 'hearts'),
      createLetterCard('2', 'H', 'hearts'),
      createLetterCard('3', 'I', 'hearts'),
      createLetterCard('4', 'L', 'hearts'),
      createLetterCard('5', 'E', 'hearts'),
    ];
    const sfEval = detectCombinations(straightFlush, { handSize: 10 });
    expect(sfEval.bestPoker?.id).toBe('straight_flush');
    expect(sfEval.combinedMultiplier).toBe(12);

    // Full House (3 clubs + 2 diamonds)
    const fullHouse = [
      createLetterCard('1', 'P', 'clubs'),
      createLetterCard('2', 'L', 'clubs'),
      createLetterCard('3', 'U', 'clubs'),
      createLetterCard('4', 'T', 'diamonds'),
      createLetterCard('5', 'O', 'diamonds'),
    ];
    expect(detectCombinations(fullHouse, { handSize: 10 }).bestPoker?.id).toBe(
      'full_house'
    );

    // Flush Five (5 same suit + all enhanced) synergizes with Royal Answer (15x) => 210x
    const flushFive = [
      createLetterCard('1', 'A', 'spades', 'foil'),
      createLetterCard('2', 'B', 'spades', 'holographic'),
      createLetterCard('3', 'C', 'spades', 'golden'),
      createLetterCard('4', 'D', 'spades', 'glass'),
      createLetterCard('5', 'E', 'spades', 'lucky'),
    ];
    const ffEval = detectCombinations(flushFive, { handSize: 10 });
    expect(ffEval.bestPoker?.id).toBe('flush_five');
    expect(ffEval.bestTrivia?.id).toBe('royal_answer');
    expect(ffEval.combinedMultiplier).toBe(210);
  });

  it('triggers Perfect Answer on 8+ pure cards as well as full 10-card hands', () => {
    const eightPure = Array.from({ length: 8 }, (_, idx) =>
      createLetterCard(String(idx), String.fromCharCode(65 + idx), 'hearts')
    );
    const eightEval = detectCombinations(eightPure, {
      handSize: 10,
      hintsUsed: false,
    });
    expect(eightEval.all.some((c) => c.id === 'perfect_answer')).toBe(true);
    expect(eightEval.bestTrivia?.id).toBe('perfect_answer');

    // Using hints prevents the 8-card pure Perfect Answer shortcut
    const eightWithHint = detectCombinations(eightPure, {
      handSize: 10,
      hintsUsed: true,
    });
    expect(eightWithHint.all.some((c) => c.id === 'perfect_answer')).toBe(false);

    // Royal Answer & upgrades
    const royalCards: AnswerCard[] = [
      createLetterCard('1', 'I', 'hearts', 'foil'),
      createLetterCard('2', 'N', 'clubs', 'holographic'),
      createLetterCard('3', 'C', 'diamonds', 'glass'),
      createLetterCard('4', 'A', 'spades', 'golden'),
    ];
    const royalEval = detectCombinations(royalCards, { handSize: 10 });
    expect(royalEval.bestTrivia?.id).toBe('royal_answer');
    expect(royalEval.bestPoker?.id).toBe('rainbow');
    expect(royalEval.combinedMultiplier).toBe(90); // 15 * 6

    const upgraded = detectCombinations(
      [
        createLetterCard('1', 'R', 'hearts'),
        createLetterCard('2', 'O', 'diamonds'),
        createLetterCard('3', 'M', 'hearts'),
        createLetterCard('4', 'E', 'clubs'),
      ],
      {
        handSize: 10,
        combinationLevels: { suit_pair: 3 },
      }
    );
    expect(upgraded.bestPoker?.id).toBe('suit_pair');
    expect(upgraded.combinedMultiplier).toBe(4);
  });

  it('lists all 17 combinations sorted by effective multiplier and filters by category', () => {
    const defaults = getAllCombinationsWithLevels();
    expect(defaults).toHaveLength(17);
    expect(defaults[0]?.id).toBe('royal_answer');
    expect(defaults[0]?.multiplier).toBe(15);

    const pokerOnly = getAllCombinationsWithLevels(undefined, 'poker');
    const triviaOnly = getAllCombinationsWithLevels(undefined, 'trivia');
    expect(pokerOnly.every((c) => c.category === 'poker')).toBe(true);
    expect(triviaOnly.every((c) => c.category === 'trivia')).toBe(true);
    expect(pokerOnly.length + triviaOnly.length).toBe(17);

    const upgraded = getAllCombinationsWithLevels({
      double_letter: 4,
      flush: 2,
    });
    const doubleLetter = upgraded.find((c) => c.id === 'double_letter');
    const flush = upgraded.find((c) => c.id === 'flush');
    expect(doubleLetter?.level).toBe(4);
    expect(doubleLetter?.multiplier).toBe(6);
    expect(flush?.level).toBe(2);
    expect(flush?.multiplier).toBe(7);

    for (let i = 1; i < upgraded.length; i++) {
      expect(upgraded[i - 1]!.multiplier).toBeGreaterThanOrEqual(
        upgraded[i]!.multiplier
      );
    }
  });
});
