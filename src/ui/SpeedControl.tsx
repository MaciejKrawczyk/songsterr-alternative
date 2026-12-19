import { useEffect, useRef, useState } from 'react';
import { SPEED_MAX, SPEED_MIN, SPEED_PRESETS, SPEED_STEP, percent, stepSpeed } from '../player/practice';
import type { Practice } from '../player/usePractice';

/** Speed button with a menu: slider, presets and the speed trainer. */
export function SpeedControl({ practice }: { practice: Practice }) {
  const [open, setOpen] = useState(false);
  const root = useRef<HTMLDivElement>(null);
  const { speed, setSpeed, trainer, setTrainer } = practice;

  useEffect(() => {
    if (!open) return;
    const close = (e: MouseEvent) => {
      if (!root.current?.contains(e.target as Node)) setOpen(false);
    };
    const esc = (e: KeyboardEvent) => e.key === 'Escape' && setOpen(false);
    document.addEventListener('mousedown', close);
    document.addEventListener('keydown', esc);
    return () => {
      document.removeEventListener('mousedown', close);
      document.removeEventListener('keydown', esc);
    };
  }, [open]);

  const pct = (v: number) => Math.round(v * 100);
  return (
    <div className="popover-root" ref={root}>
      <span className="speed">
        <button className="btn icon" onClick={() => setSpeed(stepSpeed(speed, -1))} aria-label="Slower ([)" title="Slower ([)">−</button>
        <button
          className="btn speed-value"
          aria-expanded={open}
          aria-pressed={speed !== 1 || trainer.enabled}
          onClick={() => setOpen((o) => !o)}
          title="Playback speed"
        >
          {trainer.enabled && <span aria-hidden="true">↗ </span>}
          Speed {percent(speed)}
        </button>
        <button className="btn icon" onClick={() => setSpeed(stepSpeed(speed, 1))} aria-label="Faster (])" title="Faster (])">+</button>
      </span>
      {open && (
        <div className="popover" role="dialog" aria-label="Playback speed">
          <label className="field">
            <span>Speed: {percent(speed)}</span>
            <input
              type="range"
              min={pct(SPEED_MIN)}
              max={pct(SPEED_MAX)}
              step={pct(SPEED_STEP)}
              value={pct(speed)}
              onChange={(e) => setSpeed(+e.target.value / 100)}
            />
          </label>
          <div className="chips">
            {SPEED_PRESETS.map((p) => (
              <button key={p} className="btn small" aria-pressed={speed === p} onClick={() => setSpeed(p)}>
                {percent(p)}
              </button>
            ))}
          </div>
          <hr />
          <label className="check">
            <input type="checkbox" checked={trainer.enabled} onChange={(e) => setTrainer({ enabled: e.target.checked })} />
            Speed trainer
          </label>
          <p className="muted small">
            Loops the selection and gets faster as you go. Select bars in the tab first, or it loops the whole song.
          </p>
          <div className="trainer-grid">
            <label>
              From
              <PercentInput value={trainer.from} onChange={(from) => setTrainer({ from })} />
            </label>
            <label>
              To
              <PercentInput value={trainer.to} onChange={(to) => setTrainer({ to })} />
            </label>
            <label>
              Step
              <select value={pct(trainer.step)} onChange={(e) => setTrainer({ step: +e.target.value / 100 })}>
                {[1, 2, 5, 10, 15, 20].map((s) => (
                  <option key={s} value={s}>+{s}%</option>
                ))}
              </select>
            </label>
            <label>
              Every
              <select value={trainer.every} onChange={(e) => setTrainer({ every: +e.target.value })}>
                {[1, 2, 3, 4, 5, 8].map((n) => (
                  <option key={n} value={n}>{n} {n === 1 ? 'loop' : 'loops'}</option>
                ))}
              </select>
            </label>
          </div>
          {trainer.enabled && (
            <p className="muted small" role="status">
              Loop {practice.passes + 1} at {percent(speed)}
              {speed >= Math.max(trainer.from, trainer.to) ? ' (target reached)' : ''}
            </p>
          )}
        </div>
      )}
    </div>
  );
}

function PercentInput({ value, onChange }: { value: number; onChange: (v: number) => void }) {
  return (
    <span className="percent-input">
      <input
        type="number"
        min={25}
        max={200}
        step={5}
        value={Math.round(value * 100)}
        onChange={(e) => {
          const v = +e.target.value;
          if (v >= 25 && v <= 200) onChange(v / 100);
        }}
      />
      %
    </span>
  );
}
