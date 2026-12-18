import 'fake-indexeddb/auto';
import { beforeEach, describe, expect, it } from 'vitest';
import { TabDatabase } from '../storage/db';
import { TabStore, scoreToBytes, bytesToScore } from '../storage/tabs';
import { DEMO_TABS } from '../demo/demos';
import { scoreFromTex } from '../music/scoreFactory';

function memoryStorage() {
  const m = new Map<string, string>();
  return { getItem: (k: string) => m.get(k) ?? null, setItem: (k: string, v: string) => void m.set(k, v) };
}

let store: TabStore;
beforeEach(() => {
  store = new TabStore(new TabDatabase(`test-${Math.random()}`));
});

describe('TabStore', () => {
  it('seeds the demo tabs only once', async () => {
    const storage = memoryStorage();
    await store.seedDemos(storage);
    await store.seedDemos(storage);
    const list = await store.list();
    expect(list.map((t) => t.title).sort()).toEqual(DEMO_TABS.map((d) => d.title).sort());
  });

  it('stores track summaries and round-trips the score', async () => {
    const id = await store.addScore(scoreFromTex(DEMO_TABS[2].tex));
    const rec = (await store.get(id))!;
    expect(rec.tracks.map((t) => t.name)).toEqual(['Rhythm Guitar', 'Bass']);
    expect(rec.tracks[1].tuning).toEqual([43, 38, 33, 28]);
    expect(rec.tracks[1].instrument).toBe('Finger bass');
    const score = bytesToScore(rec.data);
    expect(score.masterBars.length).toBe(rec.bars);
  });

  it('imports a Guitar Pro file and names it after the file when it has no title', async () => {
    const score = scoreFromTex(DEMO_TABS[0].tex);
    score.title = '';
    const id = await store.importFile('my riff.gp', scoreToBytes(score));
    const rec = (await store.get(id))!;
    expect(rec.title).toBe('my riff');
    expect(rec.sourceFile).toBe('my riff.gp');
  });

  it('imports alphaTex text files', async () => {
    const id = await store.importFile('ex.tex', new TextEncoder().encode(DEMO_TABS[1].tex));
    expect((await store.get(id))!.title).toBe(DEMO_TABS[1].title);
  });

  it('saves edits and favorites, and removes tabs', async () => {
    const id = await store.addScore(scoreFromTex(DEMO_TABS[0].tex));
    const score = bytesToScore((await store.get(id))!.data);
    score.title = 'Renamed';
    await store.saveScore(id, score);
    await store.setFavorite(id, true);
    const rec = (await store.get(id))!;
    expect(rec.title).toBe('Renamed');
    expect(rec.favorite).toBe(true);
    await store.remove(id);
    expect(await store.get(id)).toBeUndefined();
  });
});
