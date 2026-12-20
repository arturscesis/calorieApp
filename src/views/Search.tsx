import { useEffect, useState } from 'preact/hooks';
import { searchFoods } from '../api';
import type { Food } from '../store';

export function Search({ recents, onPick }: { recents: Food[]; onPick: (f: Food) => void }) {
  const [q, setQ] = useState('');
  const [results, setResults] = useState<Food[]>([]);
  const [status, setStatus] = useState('');

  useEffect(() => {
    const term = q.trim();
    if (term.length < 2) {
      setResults([]);
      setStatus('');
      return;
    }
    let live = true;
    const t = setTimeout(async () => {
      setStatus('Searching…');
      try {
        const found = await searchFoods(term);
        if (!live) return;
        setResults(found.map((f) => ({ ...f, source: 'search' as const })));
        setStatus(found.length ? '' : 'No matches. Try a simpler word, or use Photo / AI and describe it.');
      } catch (e) {
        if (live) setStatus((e as Error).message);
      }
    }, 400);
    return () => {
      live = false;
      clearTimeout(t);
    };
  }, [q]);

  const term = q.trim().toLowerCase();
  const mine = term ? recents.filter((r) => r.name.toLowerCase().includes(term)) : recents;

  const row = (f: Food) => (
    <li>
      <button class="list-item" onClick={() => onPick(f)}>
        <span class="grow name">{f.name}</span>
        <span class="muted small">{Math.round(f.per100.kcal)} kcal/100g</span>
      </button>
    </li>
  );

  return (
    <div>
      <input
        class="search"
        type="search"
        placeholder="e.g. mashed potatoes, chicken breast"
        enterKeyHint="search"
        autoCapitalize="none"
        value={q}
        onInput={(e) => setQ(e.currentTarget.value)}
      />
      {mine.length > 0 && (
        <>
          <h3 class="section">{term ? 'From your foods' : 'Recent'}</h3>
          <ul class="list">{mine.slice(0, term ? 5 : 20).map(row)}</ul>
        </>
      )}
      {status && <p class="muted small pad">{status}</p>}
      {results.length > 0 && (
        <>
          <h3 class="section">Food database (USDA)</h3>
          <ul class="list">{results.map(row)}</ul>
        </>
      )}
    </div>
  );
}
