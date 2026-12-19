import type { TrackSummary } from '../storage/db';
import { tuningLabel } from '../music/instruments';

export interface TrackMix {
  mute: boolean;
  solo: boolean;
  /** 1 = as written in the file, 0 = silent, 2 = twice as loud. */
  volume: number;
}

interface Props {
  tracks: TrackSummary[];
  mix: TrackMix[];
  selected: number[];
  onSelect: (index: number, additive: boolean) => void;
  onSelectAll: () => void;
  onMix: (index: number, patch: Partial<TrackMix>) => void;
}

export function TrackPanel({ tracks, mix, selected, onSelect, onSelectAll, onMix }: Props) {
  const anySolo = mix.some((m) => m.solo);
  return (
    <aside className="track-panel" aria-label="Tracks">
      <div className="track-panel-head">
        <h2>Tracks</h2>
        {tracks.length > 1 && (
          <button className="link" onClick={onSelectAll}>Show all</button>
        )}
      </div>
      <ul>
        {tracks.map((t, i) => {
          const m = mix[i] ?? { mute: false, solo: false, volume: 1 };
          const silent = m.mute || (anySolo && !m.solo);
          return (
            <li key={i} className={`track-item ${selected.includes(i) ? 'selected' : ''} ${silent ? 'silent' : ''}`}>
              <button
                className="track"
                aria-pressed={selected.includes(i)}
                onClick={(e) => onSelect(i, e.ctrlKey || e.metaKey || e.shiftKey)}
                title={i < 9 ? `Alt+Shift+${i + 1}. Ctrl-click to show several tracks.` : 'Ctrl-click to show several tracks.'}
              >
                <span className="track-name">{t.name}</span>
                <span className="track-info">{t.instrument}</span>
                {t.tuning.length > 0 && (
                  <span className="track-info">
                    {t.tuning.length} strings · {tuningLabel(t.tuning)}
                    {t.capo > 0 && ` · capo ${t.capo}`}
                  </span>
                )}
              </button>
              <div className="mixer">
                <button
                  className="btn small mix-btn"
                  aria-pressed={m.mute}
                  aria-label={`Mute ${t.name}`}
                  title="Mute (M on the shown track)"
                  onClick={() => onMix(i, { mute: !m.mute })}
                >
                  M
                </button>
                <button
                  className="btn small mix-btn"
                  aria-pressed={m.solo}
                  aria-label={`Solo ${t.name}`}
                  title="Solo (Alt+M on the shown track)"
                  onClick={() => onMix(i, { solo: !m.solo })}
                >
                  S
                </button>
                <input
                  type="range"
                  min={0}
                  max={200}
                  step={5}
                  value={Math.round(m.volume * 100)}
                  aria-label={`Volume of ${t.name}`}
                  title={`Volume ${Math.round(m.volume * 100)}%`}
                  onChange={(e) => onMix(i, { volume: +e.target.value / 100 })}
                  onDoubleClick={() => onMix(i, { volume: 1 })}
                />
              </div>
            </li>
          );
        })}
      </ul>
    </aside>
  );
}
