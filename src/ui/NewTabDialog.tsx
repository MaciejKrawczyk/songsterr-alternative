import { useState } from 'react';
import { INSTRUMENT_PRESETS, tuningLabel } from '../music/instruments';
import { blankTabTex, scoreFromTex } from '../music/scoreFactory';
import { tabStore } from '../storage/tabs';

interface Props {
  onClose: () => void;
  onCreated: (id: string) => void;
}

export function NewTabDialog({ onClose, onCreated }: Props) {
  const [title, setTitle] = useState('');
  const [artist, setArtist] = useState('');
  const [instrumentId, setInstrumentId] = useState(INSTRUMENT_PRESETS[1].id);
  const [tempo, setTempo] = useState(120);
  const [num, setNum] = useState(4);
  const [den, setDen] = useState(4);
  const [bars, setBars] = useState(16);
  const [error, setError] = useState<string | null>(null);
  const instrument = INSTRUMENT_PRESETS.find((p) => p.id === instrumentId)!;

  async function create(e: React.FormEvent) {
    e.preventDefault();
    try {
      const score = scoreFromTex(
        blankTabTex({ title: title.trim() || 'Untitled', artist: artist.trim(), tempo, timeSignature: [num, den], bars, instrument }),
      );
      onCreated(await tabStore.addScore(score));
    } catch (err) {
      setError(err instanceof Error ? err.message : String(err));
    }
  }

  return (
    <div className="dialog-backdrop" onMouseDown={(e) => e.target === e.currentTarget && onClose()}>
      <form className="dialog" onSubmit={create} onKeyDown={(e) => e.key === 'Escape' && onClose()}>
        <h2>New tab</h2>
        <label>
          Title
          <input autoFocus value={title} onChange={(e) => setTitle(e.target.value)} placeholder="Untitled" />
        </label>
        <label>
          Artist
          <input value={artist} onChange={(e) => setArtist(e.target.value)} />
        </label>
        <label>
          Instrument
          <select value={instrumentId} onChange={(e) => setInstrumentId(e.target.value)}>
            {INSTRUMENT_PRESETS.map((p) => (
              <option key={p.id} value={p.id}>{p.label}</option>
            ))}
          </select>
          <small>Tuning: {tuningLabel(instrument.tuning)}</small>
        </label>
        <div className="row">
          <label>
            Tempo (BPM)
            <input type="number" min={20} max={400} value={tempo} onChange={(e) => setTempo(+e.target.value || 120)} />
          </label>
          <label>
            Time signature
            <span className="ts">
              <input type="number" min={1} max={32} value={num} onChange={(e) => setNum(+e.target.value || 4)} aria-label="Beats per bar" />
              /
              <select value={den} onChange={(e) => setDen(+e.target.value)} aria-label="Beat unit">
                {[1, 2, 4, 8, 16, 32].map((d) => <option key={d}>{d}</option>)}
              </select>
            </span>
          </label>
          <label>
            Bars
            <input type="number" min={1} max={999} value={bars} onChange={(e) => setBars(+e.target.value || 1)} />
          </label>
        </div>
        {error && <p className="notice error">{error}</p>}
        <div className="dialog-actions">
          <button type="button" className="btn" onClick={onClose}>Cancel</button>
          <button type="submit" className="btn primary">Create</button>
        </div>
      </form>
    </div>
  );
}
