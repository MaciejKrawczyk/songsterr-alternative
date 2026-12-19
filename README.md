# TabForge

A tab player and editor that runs locally in your browser. Tabs are stored in the browser (IndexedDB)
and never leave your machine.

See [PLAN.md](PLAN.md) for the full feature plan.

## Run it

```bash
npm install
npm run dev
```

Then open the address Vite prints (usually http://localhost:5173).

## What works now

### Phase 1: library and viewer

- **Library:** search, favorites, sort by last changed, title or artist. Three original practice exercises are
  added the first time the app starts.
- **Import:** Guitar Pro (`.gp`, `.gp3`–`.gp5`, `.gpx`), MusicXML (`.musicxml`, `.xml`, `.mxl`), Capella (`.cap`)
  and alphaTex (`.tex`). Use **Import file** or drop files on the library page. Every tab is saved as Guitar Pro 7.
- **New tab:** title, artist, instrument (6- or 7-string guitar, 4- or 5-string bass, ukulele), tempo, time
  signature and number of bars.
- **Viewer:** tab only, notation only, or both; page or horizontal layout; zoom from 50% to 200%. Your view
  choices are remembered.
- **Tracks panel:** instrument, string count, tuning and capo for each track. Click a track to show it,
  Ctrl-click to show several, or **Show all**.
- **Download** a tab as `.gp`, and delete tabs.

### Phase 2: player and practice tools

- **Playback** with a moving cursor, time and bar counter. Click a note to jump there.
- **Speed** from 25% to 200% in 5% steps, using the −/+ buttons, `[` and `]`, or the speed menu with presets.
- **Loop:** drag across bars in the tab to select them. The selection loops right away, and its bars are shown
  in the toolbar. Press Esc to clear it. With nothing selected, Loop repeats the whole song.
- **Speed trainer** (in the speed menu): set a start speed, a target, a step and how many loops to play before
  each step. It loops the selection and speeds up until it reaches the target.
- **Count-in** (one bar of clicks before playback) and **metronome**.
- **Mixer:** mute, solo and volume (0–200%) for each track in the tracks panel. Double-click a volume slider
  to reset it to 100%.

Speed, count-in, metronome and trainer settings are remembered between tabs and visits.

### Keyboard shortcuts

| Key | Action |
|---|---|
| Space | Play / pause |
| Backspace | Back to start (or to the start of the loop) |
| L | Loop on / off |
| Esc | Clear the loop selection |
| [ / ] | Slower / faster by 5% |
| C | Count-in on / off |
| N | Metronome on / off |
| M | Mute the shown track |
| Alt+M | Solo the shown track |
| T | Show or hide tracks |
| + / − | Zoom in / out |
| Ctrl+Shift+↑ / ↓ | Previous / next track |
| Alt+Shift+1–9 | Show track 1–9 |

## Development

```bash
npm test
```

```bash
npm run build
```

Built on [alphaTab](https://alphatab.net) (MPL-2.0) for drawing and playback. Its Bravura font (OFL) and
Sonivox SoundFont are copied into `public/` by the alphaTab Vite plugin when the dev server or a build starts.
