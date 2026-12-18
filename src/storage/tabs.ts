import * as alphaTab from '@coderline/alphatab';
import { db as defaultDb, type TabDatabase, type TabMeta, type TabRecord, type TrackSummary } from './db';
import { programName } from '../music/instruments';
import { scoreFromTex } from '../music/scoreFactory';
import { DEMO_TABS } from '../demo/demos';

type Score = alphaTab.model.Score;

export const IMPORT_EXTENSIONS = ['.gp', '.gp3', '.gp4', '.gp5', '.gpx', '.musicxml', '.xml', '.mxl', '.cap', '.tex'];

function newId(): string {
  return crypto.randomUUID();
}

export function summarizeTracks(score: Score): TrackSummary[] {
  return score.tracks.map((t) => {
    const staff = t.staves[0];
    const isPercussion = staff?.isPercussion ?? false;
    return {
      name: t.name || 'Track',
      instrument: programName(t.playbackInfo.program, isPercussion),
      tuning: isPercussion ? [] : [...(staff?.tuning ?? [])],
      capo: staff?.capo ?? 0,
    };
  });
}

export function scoreToBytes(score: Score): Uint8Array {
  return new alphaTab.exporter.Gp7Exporter().export(score, new alphaTab.Settings());
}

export function bytesToScore(data: Uint8Array): Score {
  return alphaTab.importer.ScoreLoader.loadScoreFromBytes(data, new alphaTab.Settings());
}

/** Reads any supported file format. alphaTex (.tex) is parsed as text. */
export function parseFile(name: string, bytes: Uint8Array): Score {
  if (name.toLowerCase().endsWith('.tex')) {
    return scoreFromTex(new TextDecoder().decode(bytes));
  }
  return alphaTab.importer.ScoreLoader.loadScoreFromBytes(bytes, new alphaTab.Settings());
}

function recordFromScore(score: Score, extra: Partial<TabRecord> = {}): TabRecord {
  const now = Date.now();
  return {
    id: newId(),
    title: score.title || 'Untitled',
    artist: score.artist || '',
    album: score.album || '',
    favorite: false,
    createdAt: now,
    updatedAt: now,
    data: scoreToBytes(score),
    tracks: summarizeTracks(score),
    bars: score.masterBars.length,
    tempo: score.tempo,
    ...extra,
  };
}

export class TabStore {
  constructor(private readonly db: TabDatabase = defaultDb) {}

  async list(): Promise<TabMeta[]> {
    const all = await this.db.tabs.toArray();
    return all.map(({ data: _data, ...meta }) => meta);
  }

  get(id: string): Promise<TabRecord | undefined> {
    return this.db.tabs.get(id);
  }

  async addScore(score: Score, extra: Partial<TabRecord> = {}): Promise<string> {
    const record = recordFromScore(score, extra);
    await this.db.tabs.add(record);
    return record.id;
  }

  async importFile(name: string, bytes: Uint8Array): Promise<string> {
    const score = parseFile(name, bytes);
    if (!score.title) score.title = name.replace(/\.[^.]+$/, '');
    return this.addScore(score, { sourceFile: name });
  }

  /** Saves a changed score over an existing tab, keeping its id and favorite flag. */
  async saveScore(id: string, score: Score): Promise<void> {
    await this.db.tabs.update(id, {
      title: score.title || 'Untitled',
      artist: score.artist || '',
      album: score.album || '',
      data: scoreToBytes(score),
      tracks: summarizeTracks(score),
      bars: score.masterBars.length,
      tempo: score.tempo,
      updatedAt: Date.now(),
    });
  }

  async setFavorite(id: string, favorite: boolean): Promise<void> {
    await this.db.tabs.update(id, { favorite });
  }

  async remove(id: string): Promise<void> {
    await this.db.tabs.delete(id);
  }

  /** Adds the bundled exercises the first time the app runs. */
  async seedDemos(storage: Pick<Storage, 'getItem' | 'setItem'> = localStorage): Promise<void> {
    if (storage.getItem('tabforge.seeded')) return;
    storage.setItem('tabforge.seeded', '1');
    if ((await this.db.tabs.count()) > 0) return;
    for (const demo of DEMO_TABS) {
      await this.addScore(scoreFromTex(demo.tex));
    }
  }
}

export const tabStore = new TabStore();

export function fileNameFor(meta: Pick<TabMeta, 'title' | 'artist'>, ext: string): string {
  const base = [meta.artist, meta.title].filter(Boolean).join(' - ') || 'tab';
  return `${base.replace(/[\\/:*?"<>|]+/g, '_')}.${ext}`;
}

export function downloadBytes(bytes: Uint8Array, fileName: string, mime = 'application/octet-stream'): void {
  const url = URL.createObjectURL(new Blob([bytes as BlobPart], { type: mime }));
  const a = document.createElement('a');
  a.href = url;
  a.download = fileName;
  a.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}
