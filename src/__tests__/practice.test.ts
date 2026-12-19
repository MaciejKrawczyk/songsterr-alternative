import { describe, expect, it } from 'vitest';
import { clampSpeed, formatTime, isLoopWrap, stepSpeed, trainerSpeed, DEFAULT_TRAINER } from '../player/practice';

describe('speed', () => {
  it('clamps to 25%–200% and rounds to whole percent', () => {
    expect(clampSpeed(0.1)).toBe(0.25);
    expect(clampSpeed(3)).toBe(2);
    expect(clampSpeed(0.7000000001)).toBe(0.7);
  });
  it('steps in 5% without float drift', () => {
    let s = 1;
    for (let i = 0; i < 3; i++) s = stepSpeed(s, -1);
    expect(s).toBe(0.85);
    expect(stepSpeed(2, 1)).toBe(2);
  });
});

describe('speed trainer', () => {
  const t = { ...DEFAULT_TRAINER, enabled: true, from: 0.6, to: 0.8, step: 0.05, every: 2 };
  it('raises the speed every N passes and stops at the target', () => {
    expect([0, 1, 2, 3, 4, 6, 8, 20].map((p) => trainerSpeed(t, p))).toEqual([0.6, 0.6, 0.65, 0.65, 0.7, 0.75, 0.8, 0.8]);
  });
  it('can also slow down', () => {
    expect(trainerSpeed({ ...t, from: 1, to: 0.9, every: 1 }, 5)).toBe(0.9);
  });
});

describe('loop wrap detection', () => {
  it('counts a jump from the loop end back to its start as one pass', () => {
    expect(isLoopWrap(7708, 3841, 3840, 7680)).toBe(true);
  });
  it('ignores clicks elsewhere and forward movement', () => {
    expect(isLoopWrap(5000, 3841, 3840, 7680)).toBe(false);
    expect(isLoopWrap(7700, 6000, 3840, 7680)).toBe(false);
    expect(isLoopWrap(3840, 4000, 3840, 7680)).toBe(false);
  });
});

describe('formatTime', () => {
  it('shows minutes and seconds', () => {
    expect(formatTime(0)).toBe('0:00');
    expect(formatTime(65_400)).toBe('1:05');
  });
});
