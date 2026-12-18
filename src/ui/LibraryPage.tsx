import { useMemo, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useLibrary } from '../storage/useLibrary';
import { IMPORT_EXTENSIONS, tabStore } from '../storage/tabs';
import { tuningLabel } from '../music/instruments';
import { NewTabDialog } from './NewTabDialog';
import { Logo } from './Logo';

type Sort = 'recent' | 'title' | 'artist';

export function LibraryPage() {
  const { tabs, error, refresh } = useLibrary();
  const navigate = useNavigate();
  const [query, setQuery] = useState('');
  const [sort, setSort] = useState<Sort>('recent');
  const [favoritesOnly, setFavoritesOnly] = useState(false);
  const [showNew, setShowNew] = useState(false);
  const [importMessage, setImportMessage] = useState<string | null>(null);
  const fileInput = useRef<HTMLInputElement>(null);

  const visible = useMemo(() => {
    if (!tabs) return [];
    const q = query.trim().toLowerCase();
    const filtered = tabs.filter(
      (t) =>
        (!favoritesOnly || t.favorite) &&
        (!q || t.title.toLowerCase().includes(q) || t.artist.toLowerCase().includes(q)),
    );
    const by = {
      recent: (a: typeof filtered[0], b: typeof filtered[0]) => b.updatedAt - a.updatedAt,
      title: (a: typeof filtered[0], b: typeof filtered[0]) => a.title.localeCompare(b.title),
      artist: (a: typeof filtered[0], b: typeof filtered[0]) =>
        a.artist.localeCompare(b.artist) || a.title.localeCompare(b.title),
    }[sort];
    return [...filtered].sort(by);
  }, [tabs, query, sort, favoritesOnly]);

  async function importFiles(files: FileList | File[]) {
    const list = [...files];
    const failed: string[] = [];
    let lastId: string | null = null;
    for (const file of list) {
      try {
        lastId = await tabStore.importFile(file.name, new Uint8Array(await file.arrayBuffer()));
      } catch (e) {
        failed.push(`${file.name}: ${e instanceof Error ? e.message : String(e)}`);
      }
    }
    await refresh();
    if (failed.length) setImportMessage(`Couldn't import ${failed.length} file(s). ${failed.join('; ')}`);
    else if (list.length === 1 && lastId) navigate(`/tab/${lastId}`);
    else setImportMessage(`Imported ${list.length} tabs.`);
  }

  async function toggleFavorite(id: string, value: boolean) {
    await tabStore.setFavorite(id, value);
    refresh();
  }

  return (
    <div
      className="library"
      onDragOver={(e) => e.preventDefault()}
      onDrop={(e) => {
        e.preventDefault();
        if (e.dataTransfer.files.length) importFiles(e.dataTransfer.files);
      }}
    >
      <header className="topbar">
        <Logo />
        <input
          className="search"
          type="search"
          placeholder="Search title or artist"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          aria-label="Search tabs"
        />
        <div className="topbar-actions">
          <button className="btn" onClick={() => fileInput.current?.click()}>
            Import file
          </button>
          <button className="btn primary" onClick={() => setShowNew(true)}>
            New tab
          </button>
        </div>
        <input
          ref={fileInput}
          type="file"
          hidden
          multiple
          accept={IMPORT_EXTENSIONS.join(',')}
          onChange={(e) => {
            if (e.target.files?.length) importFiles(e.target.files);
            e.target.value = '';
          }}
        />
      </header>

      <main className="library-main">
        <div className="library-filters">
          <h1>My tabs</h1>
          <div className="segmented" role="group" aria-label="Show">
            <button aria-pressed={!favoritesOnly} onClick={() => setFavoritesOnly(false)}>All</button>
            <button aria-pressed={favoritesOnly} onClick={() => setFavoritesOnly(true)}>Favorites</button>
          </div>
          <label className="sort">
            Sort by
            <select value={sort} onChange={(e) => setSort(e.target.value as Sort)}>
              <option value="recent">Last changed</option>
              <option value="title">Title</option>
              <option value="artist">Artist</option>
            </select>
          </label>
        </div>

        {importMessage && (
          <div className="notice" role="status">
            {importMessage}
            <button className="link" onClick={() => setImportMessage(null)}>Dismiss</button>
          </div>
        )}
        {error && <div className="notice error">Couldn't open the library: {error}</div>}

        {tabs && visible.length === 0 && (
          <div className="empty">
            {tabs.length === 0 ? (
              <>
                <p>No tabs yet.</p>
                <p>Create one, or drop a Guitar Pro or MusicXML file here.</p>
              </>
            ) : (
              <p>No tabs match.</p>
            )}
          </div>
        )}

        <ul className="tab-list">
          {visible.map((t) => (
            <li key={t.id}>
              <button
                className={`star ${t.favorite ? 'on' : ''}`}
                aria-label={t.favorite ? 'Remove from favorites' : 'Add to favorites'}
                aria-pressed={t.favorite}
                onClick={() => toggleFavorite(t.id, !t.favorite)}
              >
                ★
              </button>
              <a className="tab-row" href={`#/tab/${t.id}`}>
                <span className="tab-title">{t.title}</span>
                <span className="tab-artist">{t.artist || 'Unknown artist'}</span>
                <span className="tab-tracks">
                  {t.tracks.map((tr, i) => (
                    <span key={i} className="chip" title={tr.tuning.length ? tuningLabel(tr.tuning) : undefined}>
                      {tr.instrument}
                    </span>
                  ))}
                </span>
                <span className="tab-meta">
                  {t.bars} bars · {t.tempo} BPM
                </span>
              </a>
            </li>
          ))}
        </ul>
        <p className="hint">Tip: drag Guitar Pro (.gp, .gp3–.gp5, .gpx), MusicXML or alphaTex files anywhere on this page.</p>
      </main>

      {showNew && (
        <NewTabDialog
          onClose={() => setShowNew(false)}
          onCreated={(id) => navigate(`/tab/${id}`)}
        />
      )}
    </div>
  );
}
