import bossesRaw from '@/data/bosses.json';
import type { BossDefinition, ScholarCard } from '@/types/game';
import { SeededRNG } from './randomEngine';

const BOSSES = bossesRaw as BossDefinition[];

export const BOSS_CLOCK_TIMER_SECONDS = 20;

export interface BossVisualTheme {
  accentHex: string;
  badgeText: string;
  subtitle: string;
  flavorLabel: string;
}

const BOSS_THEMES: Record<string, BossVisualTheme> = {
  the_professor: {
    accentHex: '#EF6461',
    badgeText: 'DOUBLE PENALTY',
    subtitle: 'Department Chair of Harsh Grading',
    flavorLabel: 'CHALKBOARD EXAM · 2× HAND LOSS ON MISS',
  },
  the_librarian: {
    accentHex: '#A78BFA',
    badgeText: 'NO WILDCARDS',
    subtitle: 'Keeper of the Closed Stacks',
    flavorLabel: 'SILENT ARCHIVE · WILDCARDS LOCKED',
  },
  the_examiner: {
    accentHex: '#55DDE0',
    badgeText: 'NO HINTS',
    subtitle: 'Chief Proctor of Isolation',
    flavorLabel: 'EXAM HALL · ENCYCLOPEDIA & CLUES BLOCKED',
  },
  the_mathematician: {
    accentHex: '#F5C451',
    badgeText: 'NUMBERS ONLY',
    subtitle: 'Grand Arbitrator of Digits',
    flavorLabel: 'CALCULUS BROADCAST · NUMERICAL FEED ONLY',
  },
  the_linguist: {
    accentHex: '#65D6A6',
    badgeText: '0-PT VOWELS',
    subtitle: 'Censor of A · E · I · O · U',
    flavorLabel: 'CONSONANT SHIFT · VOWELS SCORE 0 KP',
  },
  the_clock: {
    accentHex: '#FB923C',
    badgeText: '20s CLOCK',
    subtitle: 'Chronometer of the Midnight Studio',
    flavorLabel: 'SPEED TRIAL · 20s LIMIT PER QUESTION',
  },
  the_principal: {
    accentHex: '#EF4444',
    badgeText: 'SCHOLAR SUSPENDED',
    subtitle: 'Warden of Academic Discipline',
    flavorLabel: 'DISCIPLINARY SEAL · 1 SCHOLAR DISABLED',
  },
  the_final_exam: {
    accentHex: '#F472B6',
    badgeText: 'SHIFTING SIGNAL',
    subtitle: 'The Ultimate Broadcast Anomaly',
    flavorLabel: 'ANTE 8 FINALE · CATEGORY SHIFTS EVERY ANSWER',
  },
};

export function getAllBosses(): BossDefinition[] {
  return BOSSES;
}

export function getBossById(
  bossId: string | null | undefined
): BossDefinition | null {
  if (!bossId) return null;
  return BOSSES.find((b) => b.id === bossId) ?? null;
}

export function selectBossForAnte(
  ante: number,
  encounteredBossIds: readonly string[],
  rng: SeededRNG
): BossDefinition {
  if (ante === 8) {
    const finale = BOSSES.find((b) => b.id === 'the_final_exam');
    if (finale) return finale;
  }

  const eligible = BOSSES.filter(
    (b) => b.anteMin <= ante && (ante >= 8 || b.id !== 'the_final_exam')
  );
  const encounteredSet = new Set(encounteredBossIds);
  const fresh = eligible.filter((b) => !encounteredSet.has(b.id));
  const pool =
    fresh.length > 0 ? fresh : eligible.length > 0 ? eligible : BOSSES;

  return rng.pick(pool);
}

export function pickDisabledScholarId(
  bossId: string | null | undefined,
  scholars: readonly ScholarCard[],
  rng: SeededRNG
): string | null {
  if (bossId !== 'the_principal' || scholars.length === 0) {
    return null;
  }
  return rng.pick(scholars).id;
}

export function getBossVisualTheme(
  bossId: string | null | undefined
): BossVisualTheme {
  return (
    (bossId && BOSS_THEMES[bossId]) || {
      accentHex: '#EF6461',
      badgeText: 'BOSS EXAM',
      subtitle: 'Special Broadcast Restriction',
      flavorLabel: 'FINAL EXAM BROADCAST',
    }
  );
}
