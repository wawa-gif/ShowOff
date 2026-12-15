import { describe, expect, it } from 'vitest';
import {
  CARD_SET_DEFINITIONS,
  getCosmeticProgress,
  getNewlyUnlockedCosmetics,
  isCosmeticUnlocked,
  PLAYMAT_DEFINITIONS,
} from '@/theme/cosmetics';
import { DEFAULT_STATS } from '@/utilities/storage';

describe('cosmetics unlock system', () => {
  it('unlocks Classic Casino Baize and Vintage Flashcard by default', () => {
    const baize = PLAYMAT_DEFINITIONS.find((p) => p.id === 'emerald_baize')!;
    const vintage = CARD_SET_DEFINITIONS.find((c) => c.id === 'vintage_ivory')!;

    expect(isCosmeticUnlocked(baize, DEFAULT_STATS)).toBe(true);
    expect(isCosmeticUnlocked(vintage, DEFAULT_STATS)).toBe(true);

    const lockedVelvet = PLAYMAT_DEFINITIONS.find(
      (p) => p.id === 'velvet_crimson'
    )!;
    expect(isCosmeticUnlocked(lockedVelvet, DEFAULT_STATS)).toBe(false);
    expect(getCosmeticProgress(lockedVelvet, DEFAULT_STATS)).toEqual({
      current: 0,
      target: 3,
      pct: 0,
      unlocked: false,
    });
  });

  it('detects newly unlocked card sets and playmats accurately when stats advance', () => {
    const afterTwoCorrect = {
      ...DEFAULT_STATS,
      totalCorrect: 2,
      longestStreak: 2,
      highestSingleAnswer: 420,
      categoryCorrect: { Science: 1, Geography: 1 },
    };

    const firstUnlocks = getNewlyUnlockedCosmetics(
      DEFAULT_STATS,
      afterTwoCorrect
    );
    expect(firstUnlocks.map((u) => u.id)).toEqual(
      expect.arrayContaining(['vegas_noir', 'royal_gilded'])
    );

    const afterThreeCorrect = {
      ...afterTwoCorrect,
      totalCorrect: 3,
      longestStreak: 3,
      categoryCorrect: { Science: 1, Geography: 1, History: 1 },
    };
    const secondUnlocks = getNewlyUnlockedCosmetics(
      afterTwoCorrect,
      afterThreeCorrect
    );
    expect(secondUnlocks.map((u) => u.id)).toEqual(
      expect.arrayContaining([
        'velvet_crimson',
        'royal_sapphire',
        'blueprint_study',
      ])
    );
    expect(secondUnlocks.some((u) => u.id === 'vegas_noir')).toBe(false);
  });

  it('provides 14 playmats and 16 unique card sets including pink ribbon, non-card formats, FX, and multi-color seasonal sets', () => {
    expect(PLAYMAT_DEFINITIONS).toHaveLength(14);
    expect(CARD_SET_DEFINITIONS).toHaveLength(16);

    expect(new Set(PLAYMAT_DEFINITIONS.map((p) => p.id)).size).toBe(14);
    expect(new Set(CARD_SET_DEFINITIONS.map((c) => c.id)).size).toBe(16);

    const ribbon = CARD_SET_DEFINITIONS.find((c) => c.id === 'ribbon_blush')!;
    const spring = CARD_SET_DEFINITIONS.find((c) => c.id === 'season_spring')!;
    const ribbonMat = PLAYMAT_DEFINITIONS.find((p) => p.id === 'velvet_ribbon')!;
    expect(isCosmeticUnlocked(ribbon, DEFAULT_STATS)).toBe(true);
    expect(isCosmeticUnlocked(spring, DEFAULT_STATS)).toBe(true);
    expect(isCosmeticUnlocked(ribbonMat, DEFAULT_STATS)).toBe(true);

    for (const id of [
      'season_spring',
      'season_summer',
      'season_autumn',
      'season_winter',
    ] as const) {
      const set = CARD_SET_DEFINITIONS.find((c) => c.id === id)!;
      const surfaces = Object.values(set.suitSurfaceClasses ?? {});
      expect(surfaces).toHaveLength(4);
      expect(new Set(surfaces).size).toBe(4);
    }
  });
});
