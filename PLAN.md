# Plan: a local tab player and editor

Working name: **TabForge** (rename it if you like). This is an original app with its own name, look and demo
content. It has the same kinds of features as Songsterr. It does not copy Songsterr's branding, layout or tabs.

## What I looked at on Songsterr (December 2026)

On a tab page, the toolbar has these controls:

- **Navigation:** Play (Space), go to start (Backspace), Loop (L), Speed 100%.
- **Tracks:** track list (T), switch track (Ctrl+Shift+Up/Down, Alt+Shift+1–9), solo (Alt+M), mute (M).
- **Practice aids:** count-in (C), metronome (N), tuner, transpose (K), pitch shift (R), chord detection.
- **Output:** Download, Print (P), display mode, settings.
- **Song info:** revision history (D), beat text, chords, lyrics, bar menu.

In editor mode (E), it adds undo, redo and reset, reflowing bars after a time-signature change, a fretboard,
importing Guitar Pro or MusicXML files, "add a beat", and per-bar selection.

The Plus (paid) list has: playback speed, loop, solo/mute/track volume, pitch shift, print, download, sync with
the original audio, and AI transcription.

## Technology

| Concern | Choice | Why |
|---|---|---|
| App | Vite + React + TypeScript | fast, no server needed |
| Score rendering and playback | [alphaTab](https://alphatab.net) (MPL-2.0) | Draws tab and standard notation, reads Guitar Pro 3–7 and MusicXML files, and plays them with a SoundFont synth. It has built-in speed, looping, metronome, count-in, solo/mute/volume and a playback cursor. |
| Editing | our own editor layer that changes alphaTab's `Score` model, then re-renders | alphaTab is a viewer, not an editor |
| Storage | IndexedDB (via Dexie), plus import/export of files | works offline and stays local |
| State | Zustand | small, simple |
| Tests | Vitest for editor operations, Playwright for smoke tests | |

## Features by phase

### Phase 1: Viewer and library
- Create a tab, import a `.gp/.gp5/.gpx/.musicxml` file, and open saved tabs.
- Show tab only, notation only, or both. Choose page or horizontal layout. Zoom.
- Track sidebar with instrument, tuning and capo for each track.
- Library page with search, favorites, and sorting by artist or title.
- Ship only original demo exercises. No copyrighted songs are bundled.

### Phase 2: Player (the "Plus" practice features)
- Play/pause, go to start, and click a beat to move the playhead. The cursor follows the music and the view scrolls with it.
- **Speed** from 25% to 200% in 5% steps, plus "speed trainer": raise the tempo each time a loop repeats.
- **Loop**: drag across bars to select a range, then loop it.
- **Count-in**, **metronome**, and **solo / mute / volume** for each track.
- Keyboard shortcuts for all of the above.

### Phase 3: Tuning, pitch and other tools
- **Change tuning** for a track, with presets (Standard, Drop D, D standard, DADGAD, Open G, 7- and 8-string, bass 4- and 5-string) or a custom tuning. Two modes:
  - *Retune and refinger*: keep the pitches and recompute frets for the new tuning.
  - *Retune only*: keep the frets and change the pitches.
- **Capo**: set or change it, with fret numbers shown relative to the capo.
- **Transpose** the whole song by ± semitones. This rewrites the notes and keeps them playable.
- **Pitch shift** for playback only, for playing along with a detuned guitar.
- **Tempo editing**: base BPM plus tempo changes partway through the song. This is separate from playback speed.
- **Fretboard view** that shows the current notes during playback.
- **Tuner** that listens through the microphone (Web Audio plus pitch detection).
- **Chord detection**: name the chords from the notes in each beat.
- **Print / PDF** export and **download** as `.gp` or MusicXML.

### Phase 4: Editor
- Turn editing on and off with `E`. Move the cursor by beat and string with the arrow keys. Type fret numbers to enter notes.
- Note lengths (1/1 to 1/64), dots, triplets and other tuplets, rests, ties.
- Techniques: hammer-on/pull-off, slides, bends with a bend editor, vibrato, palm mute, let ring, harmonics, dead notes, ghost notes, accents, tapping, and tremolo picking.
- Bars: insert, delete, copy, paste, repeats with endings, time signature, key, section markers.
- Beat text, chord names and diagrams, lyrics.
- Reflow notes when the time signature changes. Flag bars that are too short or too long.
- Add, remove and reorder tracks. Choose the instrument (General MIDI), string count, tuning and capo.
- Undo and redo. Autosave.

### Phase 5: Revisions and extras
- **Revision history**: every save creates a snapshot. You can compare or restore an earlier one.
- **Sync with your own audio**: load a local MP3 or WAV and mark where each bar starts, so the tab follows the recording. This replaces "sync with the original audio" and uses only local files.
- Back up or restore the whole library as one file.

### Not planned
- AI transcription (needs a cloud model).
- Accounts and a public tab catalogue.

## Project layout

```
src/
  app/          routes and layout (Library, TabView)
  player/       alphaTab wrapper, transport, loop, speed trainer
  editor/       cursor, commands (each with undo), keyboard map
  music/        tuning, transpose, chord detection, fret solver
  tools/        tuner, fretboard, print/export
  storage/      Dexie database, revisions, import/export
  ui/           toolbar, track panel, dialogs
```

## Order of work

I will commit and push each phase on its own, so you can try each one in the browser before the next begins.
