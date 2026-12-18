import type { TrackSummary } from '../storage/db';
import { tuningLabel } from '../music/instruments';

interface Props {
  tracks: TrackSummary[];
  selected: number[];
  onSelect: (index: number, additive: boolean) => void;
  onSelectAll: () => void;
}

export function TrackPanel({ tracks, selected, onSelect, onSelectAll }: Props) {
  return (
    <aside className="track-panel" aria-label="Tracks">
      <div className="track-panel-head">
        <h2>Tracks</h2>
        {tracks.length > 1 && (
          <button className="link" onClick={onSelectAll}>Show all</button>
        )}
      </div>
      <ul>
        {tracks.map((t, i) => (
          <li key={i}>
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
          </li>
        ))}
      </ul>
    </aside>
  );
}
