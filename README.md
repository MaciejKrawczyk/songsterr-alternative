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

## What works now (Phase 1)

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
- **Basic playback:** play/pause and back to start. Speed, loop, metronome and the rest come in Phase 2.
- **Download** a tab as `.gp`, and delete tabs.

### Keyboard shortcuts

| Key | Action |
|---|---|
| Space | Play / pause |
| Backspace | Back to start |
| T | Show or hide tracks |
| + / − | Zoom in / out |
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
