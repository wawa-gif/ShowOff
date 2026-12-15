import { describe, expect, it } from 'vitest';
import { SeededRNG } from '@/engine/randomEngine';

describe('randomEngine', () => {
  it('produces identical sequences from the same string seed', () => {
    const rngA = new SeededRNG('SHOWOFF-123');
    const rngB = new SeededRNG('SHOWOFF-123');

    const seqA = Array.from({ length: 15 }, () => rngA.nextInt(1, 100));
    const seqB = Array.from({ length: 15 }, () => rngB.nextInt(1, 100));

    expect(seqA).toEqual(seqB);
  });

  it('resumes identically from serialized state', () => {
    const rng = new SeededRNG('RESUME-TEST');
    rng.next();
    rng.next();
    const savedState = rng.getState();

    const restored = SeededRNG.fromState(savedState);
    expect(restored.next()).toBe(rng.next());
    expect(restored.nextInt(0, 50)).toBe(rng.nextInt(0, 50));
  });

  it('shuffles without mutating original array', () => {
    const rng = new SeededRNG('SHUFFLE');
    const original = [1, 2, 3, 4, 5, 6, 7, 8];
    const shuffled = rng.shuffle(original);

    expect(original).toEqual([1, 2, 3, 4, 5, 6, 7, 8]);
    expect(shuffled.sort((a, b) => a - b)).toEqual(original);
  });
});
