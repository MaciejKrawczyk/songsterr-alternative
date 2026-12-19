import { useCallback, useEffect, useRef, useState } from 'react';
import type * as alphaTab from '@coderline/alphatab';
import { DEFAULT_TRAINER, clampSpeed, isLoopWrap, trainerSpeed, type SpeedTrainer } from './practice';

const KEY = 'tabforge.practice';

interface Saved {
  speed: number;
  countIn: boolean;
  metronome: boolean;
  trainer: SpeedTrainer;
}

function loadSaved(): Saved {
  const fallback: Saved = { speed: 1, countIn: false, metronome: false, trainer: DEFAULT_TRAINER };
  try {
    const v = JSON.parse(localStorage.getItem(KEY) ?? '');
    return {
      speed: typeof v.speed === 'number' ? clampSpeed(v.speed) : 1,
      countIn: !!v.countIn,
      metronome: !!v.metronome,
      trainer: { ...DEFAULT_TRAINER, ...(v.trainer ?? {}), enabled: false },
    };
  } catch {
    return fallback;
  }
}

export interface LoopRange {
  startTick: number;
  endTick: number;
  /** 1-based bar numbers, inclusive. */
  firstBar: number;
  lastBar: number;
}

export interface Position {
  time: number;
  endTime: number;
  bar: number;
  bars: number;
}

function barAtTick(score: alphaTab.model.Score, tick: number): number {
  const bars = score.masterBars;
  let lo = 0;
  let hi = bars.length - 1;
  while (lo < hi) {
    const mid = (lo + hi + 1) >> 1;
    if (bars[mid].start <= tick) lo = mid;
    else hi = mid - 1;
  }
  return lo + 1;
}

/** Owns practice settings and keeps the alphaTab player in step with them. */
export function usePractice(api: alphaTab.AlphaTabApi | null) {
  const [saved, setSaved] = useState<Saved>(loadSaved);
  const [looping, setLooping] = useState(false);
  const [range, setRange] = useState<LoopRange | null>(null);
  const [position, setPosition] = useState<Position>({ time: 0, endTime: 0, bar: 1, bars: 0 });
  const [passes, setPasses] = useState(0);

  const state = useRef({ saved, looping, range, prevTick: 0, passes: 0 });
  state.current.saved = saved;
  state.current.looping = looping;
  state.current.range = range;

  useEffect(() => {
    localStorage.setItem(KEY, JSON.stringify(saved));
  }, [saved]);

  // Push settings into the player.
  useEffect(() => {
    if (api) api.playbackSpeed = saved.speed;
  }, [api, saved.speed]);
  useEffect(() => {
    if (api) api.countInVolume = saved.countIn ? 1 : 0;
  }, [api, saved.countIn]);
  useEffect(() => {
    if (api) api.metronomeVolume = saved.metronome ? 1 : 0;
  }, [api, saved.metronome]);
  useEffect(() => {
    if (api) api.isLooping = looping;
  }, [api, looping]);

  // Listen to the player.
  useEffect(() => {
    if (!api) return;
    const onRange = (e: alphaTab.synth.PlaybackRangeChangedEventArgs) => {
      const r = e.playbackRange;
      if (!r || !api.score) {
        setRange(null);
        return;
      }
      setRange({
        startTick: r.startTick,
        endTick: r.endTick,
        firstBar: barAtTick(api.score, r.startTick),
        lastBar: barAtTick(api.score, Math.max(r.startTick, r.endTick - 1)),
      });
      // Selecting bars is how you set up a loop, so start looping right away.
      setLooping(true);
    };
    const onPosition = (e: alphaTab.synth.PositionChangedEventArgs) => {
      const s = state.current;
      const start = s.range?.startTick ?? 0;
      const end = s.range?.endTick ?? e.endTick;
      if (s.looping && isLoopWrap(s.prevTick, e.currentTick, start, end)) {
        s.passes += 1;
        setPasses(s.passes);
        if (s.saved.trainer.enabled) {
          const next = trainerSpeed(s.saved.trainer, s.passes);
          if (next !== s.saved.speed) setSaved((v) => ({ ...v, speed: next }));
        }
      }
      s.prevTick = e.currentTick;
      const score = api.score;
      setPosition({
        time: e.currentTime,
        endTime: e.endTime,
        bar: score ? barAtTick(score, e.currentTick) : 1,
        bars: score?.masterBars.length ?? 0,
      });
    };
    const onScore = (score: alphaTab.model.Score) => {
      setRange(null);
      setPosition({ time: 0, endTime: 0, bar: 1, bars: score.masterBars.length });
    };
    api.playbackRangeChanged.on(onRange);
    api.playerPositionChanged.on(onPosition);
    api.scoreLoaded.on(onScore);
    return () => {
      api.playbackRangeChanged.off(onRange);
      api.playerPositionChanged.off(onPosition);
      api.scoreLoaded.off(onScore);
    };
  }, [api]);

  const resetPasses = useCallback(() => {
    state.current.passes = 0;
    setPasses(0);
  }, []);

  const setSpeed = useCallback((speed: number) => setSaved((v) => ({ ...v, speed: clampSpeed(speed) })), []);
  const toggleCountIn = useCallback(() => setSaved((v) => ({ ...v, countIn: !v.countIn })), []);
  const toggleMetronome = useCallback(() => setSaved((v) => ({ ...v, metronome: !v.metronome })), []);
  const toggleLoop = useCallback(() => {
    resetPasses();
    setLooping((l) => !l);
  }, [resetPasses]);

  const setTrainer = useCallback(
    (patch: Partial<SpeedTrainer>) => {
      setSaved((v) => {
        const trainer = { ...v.trainer, ...patch };
        const turningOn = patch.enabled === true && !v.trainer.enabled;
        return { ...v, trainer, speed: turningOn || (trainer.enabled && patch.from !== undefined) ? clampSpeed(trainer.from) : v.speed };
      });
      if (patch.enabled) {
        resetPasses();
        setLooping(true);
      }
    },
    [resetPasses],
  );

  const clearRange = useCallback(() => {
    if (!api) return;
    api.clearPlaybackRangeHighlight();
    api.playbackRange = null;
    setRange(null);
    resetPasses();
  }, [api, resetPasses]);

  /** Loops the given bars (1-based, inclusive). */
  const loopBars = useCallback(
    (first: number, last: number) => {
      const score = api?.score;
      if (!api || !score) return;
      const a = Math.max(1, Math.min(first, last));
      const b = Math.min(score.masterBars.length, Math.max(first, last));
      const startBar = score.masterBars[a - 1];
      const endBar = score.masterBars[b - 1];
      const startTick = startBar.start;
      const endTick = endBar.start + endBar.calculateDuration();
      api.playbackRange = { startTick, endTick } as alphaTab.synth.PlaybackRange;
      setRange({ startTick, endTick, firstBar: a, lastBar: b });
      setLooping(true);
      resetPasses();
      api.tickPosition = startTick;
    },
    [api, resetPasses],
  );

  return {
    ...saved,
    looping,
    range,
    position,
    passes,
    setSpeed,
    toggleCountIn,
    toggleMetronome,
    toggleLoop,
    setTrainer,
    clearRange,
    loopBars,
  };
}

export type Practice = ReturnType<typeof usePractice>;
