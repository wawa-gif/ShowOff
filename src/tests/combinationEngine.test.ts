import { describe, expect, it } from 'vitest';
import { createLetterCard } from '@/engine/cardEngine';
import {
  detectCombinations,
  getAllCombinationsWithLevels,
} from '@/engine/combinationEngine';
import type { AnswerCard } from '@/types/game';

describe('combinationEngine', () => {
  it('selects Standard, Double Letter, and Triple Letter appropriately', () => {
    const standard = [
      createLetterCard('1', 'M', 'hearts'),
      createLetterCard('2', 'A', 'clubs'),
      createLetterCard('3', 'R', 'diamonds'),
      createLetterCard('4', 'S', 'spades'),
    ];
    expect(
      detectCombinations(standard, { handSize: 10 }).best?.id
    ).toBe('rainbow');

    const standard2Suits = [
      createLetterCard('1', 'M', 'hearts'),
      createLetterCard('2', 'A', 'clubs'),
      createLetterCard('3', 'R', 'hearts'),
      createLetterCard('4', 'S', 'clubs'),
    ];
    expect(
      detectCombinations(standard2Suits, { handSize: 10 }).best?.id
    ).toBe('standard');

    const doubleLetter = [
      createLetterCard('1', 'T', 'hearts'),
      createLetterCard('2', 'O', 'clubs'),
      createLetterCard('3', 'K', 'hearts'),
      createLetterCard('4', 'Y', 'clubs'),
      createLetterCard('5', 'O', 'diamonds'),
    ];
    expect(
      detectCombinations(doubleLetter, { handSize: 10 }).best?.id
    ).toBe('double_letter');

    const tripleLetter = [
      createLetterCard('1', 'B', 'hearts'),
      createLetterCard('2', 'A', 'clubs'),
      createLetterCard('3', 'N', 'hearts'),
      createLetterCard('4', 'A', 'clubs'),
      createLetterCard('5', 'N', 'hearts'),
      createLetterCard('6', 'A', 'diamonds'),
    ];
    // Wait: 6 cards without wildcards also triggers pure_knowledge (7x) over triple_letter (4x)!
    // Let's verify both are detected and pure_knowledge wins highest multiplier!
    const evalTriple = detectCombinations(tripleLetter, { handSize: 10 });
    expect(evalTriple.all.some((c) => c.id === 'triple_letter')).toBe(true);
    expect(evalTriple.best?.id).toBe('pure_knowledge');
  });

  it('requires at least 3 cards for Flush and 6 cards for Pure Knowledge', () => {
    const twoHearts = [
      createLetterCard('1', 'A', 'hearts'),
      createLetterCard('2', 'U', 'hearts'),
    ];
    expect(detectCombinations(twoHearts, { handSize: 10 }).best?.id).toBe(
      'standard'
    );

    const threeHearts = [
      createLetterCard('1', 'S', 'hearts'),
      createLetterCard('2', 'O', 'hearts'),
      createLetterCard('3', 'S', 'hearts'),
    ];
    expect(detectCombinations(threeHearts, { handSize: 10 }).best?.id).toBe(
      'flush'
    );
  });

  it('detects Perfect Answer, Royal Answer, and upgraded combination multipliers', () => {
    const tenCards = Array.from({ length: 10 }, (_, idx) =>
      createLetterCard(String(idx), 'A', idx % 2 === 0 ? 'hearts' : 'clubs')
    );
    expect(detectCombinations(tenCards, { handSize: 10 }).best?.id).toBe(
      'perfect_answer'
    );

    const royalCards: AnswerCard[] = [
      createLetterCard('1', 'I', 'hearts', 'foil'),
      createLetterCard('2', 'N', 'clubs', 'holographic'),
      createLetterCard('3', 'C', 'diamonds', 'glass'),
      createLetterCard('4', 'A', 'spades', 'golden'),
    ];
    expect(detectCombinations(royalCards, { handSize: 10 }).best?.id).toBe(
      'royal_answer'
    );

    const upgraded = detectCombinations(
      [
        createLetterCard('1', 'M', 'hearts'),
        createLetterCard('2', 'A', 'clubs'),
        createLetterCard('3', 'R', 'hearts'),
        createLetterCard('4', 'S', 'clubs'),
      ],
      {
        handSize: 10,
        combinationLevels: { standard: 3 },
      }
    );
    expect(upgraded.best?.multiplier).toBe(4);
  });

  it('lists all combinations sorted by effective multiplier and reflects upgrades', () => {
    const defaults = getAllCombinationsWithLevels();
    expect(defaults).toHaveLength(8);
    expect(defaults[0]?.id).toBe('royal_answer');
    expect(defaults[0]?.multiplier).toBe(15);
    expect(defaults[defaults.length - 1]?.id).toBe('standard');
    expect(defaults[defaults.length - 1]?.multiplier).toBe(2);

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

    // Ensure descending sort by effective multiplier after upgrades
    for (let i = 1; i < upgraded.length; i++) {
      expect(upgraded[i - 1]!.multiplier).toBeGreaterThanOrEqual(
        upgraded[i]!.multiplier
      );
    }
  });
});
