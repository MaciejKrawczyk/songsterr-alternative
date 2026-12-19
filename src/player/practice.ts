/** Pure helpers for practice features (speed, speed trainer, time display). */

export const SPEED_MIN = 0.25;
export const SPEED_MAX = 2;
export const SPEED_STEP = 0.05;
export const SPEED_PRESETS = [0.25, 0.5, 0.75, 0.9, 1, 1.25, 1.5];

/** Clamps to the allowed range and rounds to whole percent, avoiding float drift. */
export function clampSpeed(speed: number): number {
  const rounded = Math.round(speed * 100) / 100;
  return Math.min(SPEED_MAX, Math.max(SPEED_MIN, rounded));
}

export function stepSpeed(speed: number, direction: 1 | -1, step = SPEED_STEP): number {
  return clampSpeed(speed + direction * step);
}

export interface SpeedTrainer {
  enabled: boolean;
  /** Speed the trainer starts from, e.g. 0.6. */
  from: number;
  /** Speed the trainer stops at, e.g. 1. */
  to: number;
  /** How much to add each time, e.g. 0.05. */
  step: number;
  /** Raise the speed after this many times through the loop. */
  every: number;
}

export const DEFAULT_TRAINER: SpeedTrainer = { enabled: false, from: 0.6, to: 1, step: 0.05, every: 2 };

/**
 * Speed for the next pass through the loop, given how many passes are complete.
 * Passes 0..every-1 play at `from`, the next `every` passes one step higher, and so on up to `to`.
 */
export function trainerSpeed(trainer: SpeedTrainer, passesDone: number): number {
  const every = Math.max(1, Math.round(trainer.every));
  const steps = Math.floor(Math.max(0, passesDone) / every);
  const lo = Math.min(trainer.from, trainer.to);
  const hi = Math.max(trainer.from, trainer.to);
  const dir = trainer.to >= trainer.from ? 1 : -1;
  const value = trainer.from + dir * steps * Math.abs(trainer.step);
  return clampSpeed(Math.min(hi, Math.max(lo, value)));
}

/** How far from the loop edges (in MIDI ticks) a jump may start or land and still count as a pass. */
export const LOOP_EDGE_TOLERANCE = 1920;

/**
 * True when the playhead jumped from the end of the loop back to its start, i.e. one pass finished.
 * alphaTab reports that jump as a seek, so it is recognised by where it starts and lands;
 * a click elsewhere in the tab is not a pass.
 */
export function isLoopWrap(prevTick: number, tick: number, rangeStart: number, rangeEnd: number): boolean {
  return (
    tick < prevTick &&
    tick <= rangeStart + LOOP_EDGE_TOLERANCE &&
    prevTick >= rangeEnd - LOOP_EDGE_TOLERANCE
  );
}

export function formatTime(ms: number): string {
  const total = Math.max(0, Math.floor(ms / 1000));
  const m = Math.floor(total / 60);
  const s = total % 60;
  return `${m}:${String(s).padStart(2, '0')}`;
}

export function percent(speed: number): string {
  return `${Math.round(speed * 100)}%`;
}
