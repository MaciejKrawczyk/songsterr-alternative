import Dexie, { type EntityTable } from 'dexie';

export interface TrackSummary {
  name: string;
  instrument: string;
  /** MIDI note numbers, highest string first. Empty for drums. */
  tuning: number[];
  capo: number;
}

export interface TabRecord {
  id: string;
  title: string;
  artist: string;
  album: string;
  favorite: boolean;
  createdAt: number;
  updatedAt: number;
  /** Guitar Pro 7 file bytes: the format every tab is stored in. */
  data: Uint8Array;
  tracks: TrackSummary[];
  bars: number;
  tempo: number;
  /** Name of the file the tab was imported from, if any. */
  sourceFile?: string;
}

export type TabMeta = Omit<TabRecord, 'data'>;

export class TabDatabase extends Dexie {
  tabs!: EntityTable<TabRecord, 'id'>;

  constructor(name = 'tabforge') {
    super(name);
    this.version(1).stores({
      tabs: 'id, title, artist, favorite, updatedAt',
    });
  }
}

export const db = new TabDatabase();
