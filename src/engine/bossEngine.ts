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

export interface BossTauntParams {
  handsRemaining: number;
  hasSelection: boolean;
  secondsLeft?: number;
}

export function getBossTaunt(
  bossId: string,
  { handsRemaining, hasSelection, secondsLeft = 20 }: BossTauntParams
): string {
  const lowHands = handsRemaining <= 1;

  switch (bossId) {
    case 'the_professor':
      if (handsRemaining <= 2) {
        return 'One wrong card costs two hands — tread carefully.';
      }
      return hasSelection
        ? 'Check your spelling twice before turning in that paper.'
        : 'Red ink is uncapped. Do not disappoint the department.';

    case 'the_librarian':
      if (lowHands) {
        return 'No wildcards to rescue you on your final hand...';
      }
      return hasSelection
        ? 'Only exact letters belong in the closed archives.'
        : 'Shhh... every wildcard has been locked in the vault.';

    case 'the_examiner':
      if (lowHands) {
        return 'Final hand, isolated desk, zero clues remaining.';
      }
      return hasSelection
        ? 'Trust your own recall — no encyclopedias here.'
        : 'Hints are sealed. Prove you studied the material.';

    case 'the_mathematician':
      if (lowHands) {
        return 'Final equation on the board. Make the digits count.';
      }
      return hasSelection
        ? 'Sum the digits cleanly — precision is everything.'
        : 'Only pure numbers and equations survive this broadcast.';

    case 'the_linguist':
      if (lowHands) {
        return 'Last hand — lean on high-value consonants!';
      }
      return hasSelection
        ? 'Notice how A, E, I, O, U contribute nothing today...'
        : 'Vowels have been stripped of points. Consonants rule.';

    case 'the_clock':
      if (secondsLeft <= 5) {
        return 'Tick-tock! Play your hand before the chime strikes!';
      }
      if (secondsLeft <= 10) {
        return 'Ten seconds slipping away on the studio chronometer...';
      }
      return hasSelection
        ? 'Hurry — lock that spelling in before zero.'
        : 'Twenty seconds per prompt. Do not blink.';

    case 'the_principal':
      if (lowHands) {
        return 'Your Scholar stays suspended. Finish this exam anyway.';
      }
      return hasSelection
        ? 'Even with one Scholar sealed, show me discipline.'
        : 'A Scholar has been placed on academic suspension.';

    case 'the_final_exam':
    default:
      if (lowHands) {
        return 'Last hand of Ante 8! Survive the shifting signal!';
      }
      return hasSelection
        ? 'Spell cleanly — the next channel shifts immediately.'
        : 'Every answer scrambles the broadcast into a new category.';
  }
}
