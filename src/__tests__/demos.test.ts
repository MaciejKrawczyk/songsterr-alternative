import { describe, expect, it } from 'vitest';
import { DEMO_TABS } from '../demo/demos';
import { scoreFromTex, blankTabTex } from '../music/scoreFactory';
import { INSTRUMENT_PRESETS } from '../music/instruments';

describe('demo tabs', () => {
  for (const demo of DEMO_TABS) {
    it(`parses "${demo.title}" with every bar full`, () => {
      const score = scoreFromTex(demo.tex);
      expect(score.title).toBe(demo.title);
      for (const track of score.tracks) {
        for (const bar of track.staves[0].bars) {
          const mb = bar.masterBar;
          const expected = mb.calculateDuration();
          const actual = bar.voices[0].beats.reduce((sum, b) => sum + b.playbackDuration, 0);
          expect(actual, `${track.name} bar ${bar.index + 1}`).toBe(expected);
        }
      }
    });
  }
});

describe('blank tab', () => {
  it('builds the requested bars, tuning and tempo', () => {
    const preset = INSTRUMENT_PRESETS.find((p) => p.id === 'bass-5')!;
    const score = scoreFromTex(
      blankTabTex({ title: 'My "song"', artist: '', tempo: 95, timeSignature: [3, 4], bars: 8, instrument: preset }),
    );
    expect(score.title).toBe('My "song"');
    expect(score.tempo).toBe(95);
    expect(score.masterBars.length).toBe(8);
    expect(score.masterBars[0].timeSignatureNumerator).toBe(3);
    expect(score.tracks[0].staves[0].tuning).toEqual(preset.tuning);
    expect(score.tracks[0].playbackInfo.program).toBe(preset.program);
  });
});
