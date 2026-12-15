import { describe, expect, it } from 'vitest';
import {
  ALL_SEASON_THEME_LIST,
  detectSeasonThemeForDate,
  resolveSeasonTheme,
} from '@/theme/seasonalThemes';

describe('seasonalThemes', () => {
  it('detects holidays with priority over meteorological seasons', () => {
    expect(detectSeasonThemeForDate(new Date(2026, 11, 15))).toBe(
      'winter_holidays'
    );
    expect(detectSeasonThemeForDate(new Date(2026, 0, 1))).toBe('new_year');
    expect(detectSeasonThemeForDate(new Date(2026, 1, 14))).toBe('valentines');
    expect(detectSeasonThemeForDate(new Date(2026, 9, 31))).toBe('halloween');
  });

  it('detects all four meteorological seasons outside holiday windows', () => {
    expect(detectSeasonThemeForDate(new Date(2026, 3, 20))).toBe('spring');
    expect(detectSeasonThemeForDate(new Date(2026, 6, 15))).toBe('summer');
    expect(detectSeasonThemeForDate(new Date(2026, 8, 22))).toBe('autumn');
    expect(detectSeasonThemeForDate(new Date(2026, 0, 20))).toBe('winter');
  });

  it('resolves auto mode and explicit theme overrides cleanly', () => {
    const autoDec = resolveSeasonTheme('auto', new Date(2026, 11, 15));
    expect(autoDec.id).toBe('winter_holidays');
    expect(autoDec.particleType).toBe('snow');

    const forcedHalloween = resolveSeasonTheme(
      'halloween',
      new Date(2026, 6, 15)
    );
    expect(forcedHalloween.id).toBe('halloween');
    expect(forcedHalloween.particleType).toBe('embers');
  });

  it('defines panel ribbon labels, three garland light dots, and empty slot glyphs for every theme', () => {
    expect(ALL_SEASON_THEME_LIST.length).toBe(9);
    for (const theme of ALL_SEASON_THEME_LIST) {
      expect(theme.panelRibbonLabel.trim().length).toBeGreaterThan(0);
      expect(theme.lightDots).toHaveLength(3);
      for (const dot of theme.lightDots) {
        expect(dot.trim().length).toBeGreaterThan(0);
      }
      expect(theme.slotEmptyGlyph.trim().length).toBeGreaterThan(0);
    }
  });
});
