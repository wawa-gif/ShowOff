import balance from '@/data/balance.json';
import type {
  Difficulty,
  RoundConfig,
  RoundRewardBreakdown,
  RoundType,
} from '@/types/game';

interface BalanceAnteEntry {
  ante: number;
  rounds: Array<{
    roundIndex: number;
    roundType: RoundType;
    title: string;
    targetScore: number;
    baseReward: number;
    difficultyWeights: Record<Difficulty, number>;
  }>;
}

const ANTES = balance.antes as BalanceAnteEntry[];
export const MAX_STANDARD_ANTE = ANTES.length;

export function getRoundConfig(
  ante: number,
  roundIndex: number,
  bossId: string | null = null
): RoundConfig {
  const clampedIdx = Math.max(0, Math.min(2, roundIndex));
  const entry = ANTES.find((a) => a.ante === ante);

  if (entry) {
    const r = entry.rounds[clampedIdx];
    return {
      ante,
      roundIndex: clampedIdx,
      roundType: r.roundType,
      title: r.title,
      targetScore: r.targetScore,
      baseReward: r.baseReward,
      difficultyWeights: { ...r.difficultyWeights },
      bossId: r.roundType === 'final_exam' ? bossId : null,
    };
  }

  // Endless mode scaling for Ante 9+
  const lastAnte = ANTES[ANTES.length - 1];
  const baseRound = lastAnte.rounds[clampedIdx];
  const extraAntes = Math.max(1, ante - MAX_STANDARD_ANTE);
  const scaleFactor = Math.pow(1.65, extraAntes);

  return {
    ante,
    roundIndex: clampedIdx,
    roundType: baseRound.roundType,
    title: `${baseRound.title} (Endless)`,
    targetScore: Math.round((baseRound.targetScore * scaleFactor) / 100) * 100,
    baseReward: baseRound.baseReward + extraAntes * 2,
    difficultyWeights: { ...baseRound.difficultyWeights },
    bossId: baseRound.roundType === 'final_exam' ? bossId : null,
  };
}

export interface NextRoundPosition {
  ante: number;
  roundIndex: number;
  isRunComplete: boolean;
}

export function getNextRoundPosition(
  ante: number,
  roundIndex: number
): NextRoundPosition {
  if (roundIndex < 2) {
    return {
      ante,
      roundIndex: roundIndex + 1,
      isRunComplete: false,
    };
  }

  if (ante >= MAX_STANDARD_ANTE) {
    return {
      ante: ante + 1,
      roundIndex: 0,
      isRunComplete: true,
    };
  }

  return {
    ante: ante + 1,
    roundIndex: 0,
    isRunComplete: false,
  };
}

export function calculateRoundReward(
  roundConfig: RoundConfig,
  handsRemaining: number,
  streak: number
): RoundRewardBreakdown {
  const baseReward = roundConfig.baseReward;
  const handsBonus = Math.max(0, handsRemaining) * balance.rewards.perRemainingHand;
  const streakBonus = Math.min(
    balance.rewards.maxStreakBonus,
    Math.max(0, streak) * balance.rewards.perStreakStep
  );

  return {
    baseReward,
    handsBonus,
    streakBonus,
    total: baseReward + handsBonus + streakBonus,
  };
}
