/** Instrument presets for new tracks. Tunings are MIDI note numbers, highest string first (alphaTab order). */
export interface InstrumentPreset {
  id: string;
  label: string;
  /** General MIDI program number (0-based). */
  program: number;
  tuning: number[];
  /** Show standard notation together with tab by default. */
  notation: boolean;
}

export const INSTRUMENT_PRESETS: InstrumentPreset[] = [
  { id: 'guitar-steel', label: 'Acoustic guitar (6 strings)', program: 25, tuning: [64, 59, 55, 50, 45, 40], notation: true },
  { id: 'guitar-clean', label: 'Electric guitar, clean (6 strings)', program: 27, tuning: [64, 59, 55, 50, 45, 40], notation: true },
  { id: 'guitar-dist', label: 'Electric guitar, distorted (6 strings)', program: 30, tuning: [64, 59, 55, 50, 45, 40], notation: true },
  { id: 'guitar-7', label: 'Electric guitar (7 strings)', program: 30, tuning: [64, 59, 55, 50, 45, 40, 35], notation: true },
  { id: 'bass-4', label: 'Bass (4 strings)', program: 33, tuning: [43, 38, 33, 28], notation: false },
  { id: 'bass-5', label: 'Bass (5 strings)', program: 33, tuning: [43, 38, 33, 28, 23], notation: false },
  { id: 'ukulele', label: 'Ukulele', program: 24, tuning: [69, 64, 60, 67], notation: false },
];

const NOTE_NAMES = ['C', 'C#', 'D', 'D#', 'E', 'F', 'F#', 'G', 'G#', 'A', 'A#', 'B'];

export function midiToName(midi: number, withOctave = true): string {
  const name = NOTE_NAMES[((midi % 12) + 12) % 12];
  return withOctave ? `${name}${Math.floor(midi / 12) - 1}` : name;
}

/** Tuning as written by players: lowest string first, e.g. "E A D G B E". */
export function tuningLabel(tuning: number[]): string {
  return [...tuning].reverse().map((m) => midiToName(m, false)).join(' ');
}

/** Short names for a few common General MIDI programs; falls back to the number. */
const GM_NAMES: Record<number, string> = {
  0: 'Piano', 24: 'Nylon guitar', 25: 'Steel guitar', 26: 'Jazz guitar', 27: 'Clean guitar',
  28: 'Muted guitar', 29: 'Overdrive guitar', 30: 'Distortion guitar', 31: 'Guitar harmonics',
  32: 'Acoustic bass', 33: 'Finger bass', 34: 'Pick bass', 35: 'Fretless bass', 36: 'Slap bass',
  40: 'Violin', 48: 'Strings', 56: 'Trumpet', 65: 'Alto sax', 73: 'Flute', 80: 'Synth lead',
};

export function programName(program: number, isPercussion: boolean): string {
  if (isPercussion) return 'Drums';
  return GM_NAMES[program] ?? `MIDI program ${program + 1}`;
}
