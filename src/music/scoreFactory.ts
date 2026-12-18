import * as alphaTab from '@coderline/alphatab';
import type { InstrumentPreset } from './instruments';
import { midiToName } from './instruments';

export interface NewTabOptions {
  title: string;
  artist: string;
  tempo: number;
  timeSignature: [number, number];
  bars: number;
  instrument: InstrumentPreset;
}

function quote(s: string): string {
  return `"${s.replace(/\\/g, '\\\\').replace(/"/g, '\\"')}"`;
}

/** Builds alphaTex source for an empty tab: one track, all bars rests. */
export function blankTabTex(o: NewTabOptions): string {
  const tuning = o.instrument.tuning.map((m) => midiToName(m)).join(' ');
  const bars = Array.from({ length: Math.max(1, o.bars) }, () => 'r.1').join(' | ');
  return [
    `\\title ${quote(o.title || 'Untitled')}`,
    o.artist ? `\\artist ${quote(o.artist)}` : '',
    `\\tempo ${o.tempo}`,
    '.',
    `\\track ${quote(o.instrument.label)}`,
    `\\staff {${o.instrument.notation ? 'score tabs' : 'tabs'}}`,
    `\\tuning (${tuning})`,
    `\\instrument ${o.instrument.program}`,
    `\\ts (${o.timeSignature[0]} ${o.timeSignature[1]})`,
    bars,
  ]
    .filter(Boolean)
    .join('\n');
}

export function scoreFromTex(tex: string): alphaTab.model.Score {
  const importer = new alphaTab.importer.AlphaTexImporter();
  importer.initFromString(tex, new alphaTab.Settings());
  return importer.readScore();
}
