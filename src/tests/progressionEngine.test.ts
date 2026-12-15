import { describe, expect, it } from 'vitest';
import {
  calculateRoundReward,
  getNextRoundPosition,
  getRoundConfig,
} from '@/engine/progressionEngine';

describe('progressionEngine', () => {
  it('progresses through Pop Quiz, Midterm, and Final Exam across Antes', () => {
    const r1 = getRoundConfig(1, 0);
    expect(r1.title).toBe('Pop Quiz');
    expect(r1.targetScore).toBe(450);

    const next1 = getNextRoundPosition(1, 0);
    expect(next1).toEqual({ ante: 1, roundIndex: 1, isRunComplete: false });

    const next2 = getNextRoundPosition(1, 2);
    expect(next2).toEqual({ ante: 2, roundIndex: 0, isRunComplete: false });

    const victory = getNextRoundPosition(8, 2);
    expect(victory.isRunComplete).toBe(true);
  });

  it('scales Endless Mode targets beyond Ante 8 and calculates round rewards', () => {
    const ante8Pop = getRoundConfig(8, 0);
    const ante8Final = getRoundConfig(8, 2);
    const ante9Pop = getRoundConfig(9, 0);
    const ante9Final = getRoundConfig(9, 2);
    expect(ante9Pop.targetScore).toBeGreaterThan(ante8Pop.targetScore);
    expect(ante9Final.targetScore).toBeGreaterThan(ante8Final.targetScore);

    const reward = calculateRoundReward(getRoundConfig(1, 0), 2, 3);
    expect(reward.baseReward).toBe(4);
    expect(reward.handsBonus).toBe(4);
    expect(reward.streakBonus).toBe(3);
    expect(reward.total).toBe(11);
  });
});
