import { useEffect, useMemo, useRef, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import type * as alphaTab from '@coderline/alphatab';
import { applyView, useAlphaTab, type DisplayMode, type Layout, type ViewOptions } from '../player/useAlphaTab';
import { downloadBytes, fileNameFor, summarizeTracks, tabStore } from '../storage/tabs';
import type { TabRecord } from '../storage/db';
import { TrackPanel, type TrackMix } from './TrackPanel';
import { SpeedControl } from './SpeedControl';
import { usePractice } from '../player/usePractice';
import { formatTime, stepSpeed } from '../player/practice';
import { Logo } from './Logo';

const ZOOMS = [0.5, 0.6, 0.75, 0.9, 1, 1.1, 1.25, 1.5, 1.75, 2];
const VIEW_KEY = 'tabforge.view';

function loadView(): ViewOptions {
  try {
    const v = JSON.parse(localStorage.getItem(VIEW_KEY) ?? '');
    if (v && ['tab', 'notation', 'both'].includes(v.display) && ['page', 'horizontal'].includes(v.layout) && ZOOMS.includes(v.zoom)) return v;
  } catch {
    /* use defaults */
  }
  return { display: 'both', layout: 'page', zoom: 1 };
}

export function TabPage() {
  const { id = '' } = useParams();
  const navigate = useNavigate();
  const host = useRef<HTMLDivElement>(null);
  const scroller = useRef<HTMLDivElement>(null);
  const [view, setView] = useState<ViewOptions>(loadView);
  const { api, score, status } = useAlphaTab(host, scroller, view);
  const [record, setRecord] = useState<TabRecord | null | undefined>(undefined);
  const [selected, setSelected] = useState<number[]>([0]);
  const [showTracks, setShowTracks] = useState(true);
  const [mix, setMix] = useState<TrackMix[]>([]);
  const practice = usePractice(api);

  useEffect(() => {
    let cancelled = false;
    setRecord(undefined);
    tabStore.get(id).then((r) => !cancelled && setRecord(r ?? null));
    return () => {
      cancelled = true;
    };
  }, [id]);

  useEffect(() => {
    if (api && record) {
      setSelected([0]);
      api.load(record.data, [0]);
    }
  }, [api, record]);

  useEffect(() => {
    localStorage.setItem(VIEW_KEY, JSON.stringify(view));
    if (api?.score) applyView(api, view);
  }, [api, view]);

  useEffect(() => {
    if (!score) return;
    setMix(score.tracks.map((t) => ({ mute: t.playbackInfo.isMute, solo: t.playbackInfo.isSolo, volume: 1 })));
  }, [score]);

  function changeMix(index: number, patch: Partial<TrackMix>) {
    const track = api?.score?.tracks[index];
    if (!api || !track) return;
    setMix((all) => all.map((m, i) => (i === index ? { ...m, ...patch } : m)));
    if (patch.mute !== undefined) api.changeTrackMute([track], patch.mute);
    if (patch.solo !== undefined) api.changeTrackSolo([track], patch.solo);
    if (patch.volume !== undefined) api.changeTrackVolume([track], patch.volume);
  }

  const tracks = useMemo(() => (score ? summarizeTracks(score) : record?.tracks ?? []), [score, record]);

  function showTracksByIndex(indexes: number[]) {
    if (!api?.score || indexes.length === 0) return;
    const sorted = [...indexes].sort((a, b) => a - b);
    setSelected(sorted);
    api.renderTracks(sorted.map((i) => api.score!.tracks[i]));
  }

  function selectTrack(index: number, additive: boolean) {
    if (!additive) return showTracksByIndex([index]);
    const next = selected.includes(index) ? selected.filter((i) => i !== index) : [...selected, index];
    showTracksByIndex(next.length ? next : [index]);
  }

  function changeZoom(dir: 1 | -1) {
    const i = ZOOMS.indexOf(view.zoom);
    const next = ZOOMS[Math.min(ZOOMS.length - 1, Math.max(0, i + dir))];
    setView({ ...view, zoom: next });
  }

  // Keyboard shortcuts for the viewer.
  useEffect(() => {
    function onKey(e: KeyboardEvent) {
      const target = e.target as HTMLElement;
      if (target.closest('input, select, textarea, [contenteditable]')) return;
      const key = e.key.toLowerCase();
      const plain = !e.ctrlKey && !e.metaKey && !e.altKey;
      const current = selected[0] ?? 0;
      const count = api?.score?.tracks.length ?? 0;
      if (e.key === ' ') {
        e.preventDefault();
        api?.playPause();
      } else if (e.key === 'Backspace') {
        e.preventDefault();
        api?.stop();
        if (practice.range && api) api.tickPosition = practice.range.startTick;
      } else if (e.key === 'Escape' && practice.range) {
        practice.clearRange();
      } else if (plain && key === 't') {
        setShowTracks((s) => !s);
      } else if (plain && key === 'l') {
        practice.toggleLoop();
      } else if (plain && key === 'c') {
        practice.toggleCountIn();
      } else if (plain && key === 'n') {
        practice.toggleMetronome();
      } else if (plain && key === 'm' && count) {
        changeMix(current, { mute: !mix[current]?.mute });
      } else if (e.altKey && !e.shiftKey && e.code === 'KeyM' && count) {
        e.preventDefault();
        changeMix(current, { solo: !mix[current]?.solo });
      } else if (plain && e.key === '[') {
        practice.setSpeed(stepSpeed(practice.speed, -1));
      } else if (plain && e.key === ']') {
        practice.setSpeed(stepSpeed(practice.speed, 1));
      } else if (plain && (e.key === '+' || e.key === '=')) {
        changeZoom(1);
      } else if (plain && e.key === '-') {
        changeZoom(-1);
      } else if ((e.ctrlKey || e.metaKey) && e.shiftKey && (e.key === 'ArrowUp' || e.key === 'ArrowDown') && count) {
        e.preventDefault();
        const next = (current + (e.key === 'ArrowDown' ? 1 : -1) + count) % count;
        showTracksByIndex([next]);
      } else if (e.altKey && e.shiftKey && /^Digit[1-9]$/.test(e.code)) {
        e.preventDefault();
        const i = Number(e.code.slice(5)) - 1;
        if (i < count) showTracksByIndex([i]);
      }
    }
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  });

  async function toggleFavorite() {
    if (!record) return;
    await tabStore.setFavorite(record.id, !record.favorite);
    setRecord({ ...record, favorite: !record.favorite });
  }

  async function remove() {
    if (!record || !confirm(`Delete "${record.title}"? This can't be undone.`)) return;
    await tabStore.remove(record.id);
    navigate('/');
  }

  if (record === null) {
    return (
      <div className="library">
        <header className="topbar"><Logo /></header>
        <main className="library-main empty">
          <p>This tab doesn't exist. It may have been deleted.</p>
          <a className="btn" href="#/">Back to library</a>
        </main>
      </div>
    );
  }

  const loadingSound = !status.playerReady;
  return (
    <div className="tab-page">
      <header className="topbar">
        <Logo />
        <div className="song-heading">
          <strong>{score?.title ?? record?.title ?? 'Loading…'}</strong>
          {(score?.artist ?? record?.artist) && <span>{score?.artist ?? record?.artist}</span>}
        </div>
        <button
          className={`star ${record?.favorite ? 'on' : ''}`}
          aria-label={record?.favorite ? 'Remove from favorites' : 'Add to favorites'}
          aria-pressed={!!record?.favorite}
          onClick={toggleFavorite}
        >
          ★
        </button>
        <div className="topbar-actions">
          <button
            className="btn"
            disabled={!record}
            onClick={() => record && downloadBytes(record.data, fileNameFor(record, 'gp'))}
            title="Download as a Guitar Pro 7 file"
          >
            Download .gp
          </button>
          <button className="btn danger" disabled={!record} onClick={remove}>Delete</button>
        </div>
      </header>

      <div className="toolbar" role="toolbar" aria-label="Playback and view">
        <button
          className="btn icon primary"
          onClick={() => api?.playPause()}
          disabled={loadingSound}
          aria-label={status.playing ? 'Pause (Space)' : 'Play (Space)'}
          title={status.playing ? 'Pause (Space)' : 'Play (Space)'}
        >
          {status.playing ? '❚❚' : '▶'}
        </button>
        <button
          className="btn icon"
          onClick={() => {
            api?.stop();
            if (practice.range && api) api.tickPosition = practice.range.startTick;
          }}
          disabled={loadingSound} aria-label="Back to start (Backspace)" title="Back to start (Backspace)">
          ⏮
        </button>
        {loadingSound && (
          <span className="progress" title="Loading instrument sounds">
            Loading sounds {Math.round(status.soundFontProgress * 100)}%
          </span>
        )}
        <span className="time" aria-label="Position">
          {formatTime(practice.position.time)} / {formatTime(practice.position.endTime)}
          <span className="muted"> · bar {practice.position.bar}/{practice.position.bars || score?.masterBars.length || 0}</span>
        </span>
        <span className="sep" />
        <SpeedControl practice={practice} />
        <button
          className="btn"
          aria-pressed={practice.looping}
          onClick={practice.toggleLoop}
          title="Loop (L). Drag across bars in the tab to choose what to loop."
        >
          ⟳ Loop
        </button>
        {practice.range && (
          <span className="loop-range">
            Bars {practice.range.firstBar}
            {practice.range.lastBar !== practice.range.firstBar && `–${practice.range.lastBar}`}
            <button className="link" onClick={practice.clearRange} aria-label="Clear selection (Esc)" title="Clear selection (Esc)">
              ✕
            </button>
          </span>
        )}
        <button className="btn" aria-pressed={practice.countIn} onClick={practice.toggleCountIn} title="Count in one bar before playing (C)">
          Count-in
        </button>
        <button className="btn" aria-pressed={practice.metronome} onClick={practice.toggleMetronome} title="Metronome (N)">
          Metronome
        </button>
        <span className="sep" />
        <button className="btn" aria-pressed={showTracks} onClick={() => setShowTracks((s) => !s)} title="Show tracks (T)">
          Tracks
        </button>
        <Segmented<DisplayMode>
          label="Display"
          value={view.display}
          options={[['tab', 'Tab'], ['both', 'Tab + notation'], ['notation', 'Notation']]}
          onChange={(display) => setView({ ...view, display })}
        />
        <Segmented<Layout>
          label="Layout"
          value={view.layout}
          options={[['page', 'Page'], ['horizontal', 'Horizontal']]}
          onChange={(layout) => setView({ ...view, layout })}
        />
        <span className="zoom" role="group" aria-label="Zoom">
          <button className="btn icon" onClick={() => changeZoom(-1)} aria-label="Zoom out (-)">−</button>
          <span>{Math.round(view.zoom * 100)}%</span>
          <button className="btn icon" onClick={() => changeZoom(1)} aria-label="Zoom in (+)">+</button>
        </span>
      </div>

      <div className="workspace">
        {showTracks && (
          <TrackPanel
            tracks={tracks}
            mix={mix}
            selected={selected}
            onSelect={selectTrack}
            onSelectAll={() => showTracksByIndex(tracks.map((_, i) => i))}
            onMix={changeMix}
          />
        )}
        <div className="score-scroller" ref={scroller}>
          {status.error && <div className="notice error">Couldn't show this tab: {status.error}</div>}
          {status.rendering && !status.error && <div className="rendering">Drawing tab…</div>}
          <div className="score-host" ref={host} />
        </div>
      </div>
    </div>
  );
}

function Segmented<T extends string>(props: {
  label: string;
  value: T;
  options: [T, string][];
  onChange: (v: T) => void;
}) {
  return (
    <div className="segmented" role="group" aria-label={props.label}>
      {props.options.map(([v, text]) => (
        <button key={v} aria-pressed={props.value === v} onClick={() => props.onChange(v)}>
          {text}
        </button>
      ))}
    </div>
  );
}

export type { alphaTab };
