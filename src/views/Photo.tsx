import { useState } from 'preact/hooks';
import { estimate, photoToBase64, type AiItem } from '../api';
import { per100From, scale, sum } from '../nutrition';
import type { Pick } from './Add';
import { MacroLine } from './MacroLine';

type Row = { item: AiItem; grams: string; on: boolean };

export function Photo({ onAdd }: { onAdd: (items: Pick[]) => void }) {
  const [kind, setKind] = useState<'plate' | 'label'>('plate');
  const [image, setImage] = useState<string | null>(null);
  const [note, setNote] = useState('');
  const [rows, setRows] = useState<Row[]>([]);
  const [aiNote, setAiNote] = useState('');
  const [status, setStatus] = useState('');
  const [loading, setLoading] = useState(false);

  const pickFile = async (file: File | undefined) => {
    if (!file) return;
    setStatus('');
    setRows([]);
    try {
      setImage(await photoToBase64(file));
    } catch {
      setStatus('Could not read that photo.');
    }
  };

  const run = async () => {
    setLoading(true);
    setStatus('');
    try {
      const res = await estimate(image ? kind : 'text', image, note);
      setRows(res.items.map((item) => ({ item, grams: String(Math.round(item.grams)), on: true })));
      setAiNote(res.note);
      if (!res.items.length) setStatus('No food recognised.');
    } catch (e) {
      setStatus((e as Error).message);
    } finally {
      setLoading(false);
    }
  };

  const toPick = (r: Row): Pick => {
    const g = parseFloat(r.grams.replace(',', '.')) || 0;
    const baseGrams = r.item.grams > 0 ? r.item.grams : 100;
    return {
      food: { name: r.item.name, per100: per100From(r.item, baseGrams), source: 'photo' },
      grams: g,
    };
  };
  const chosen = rows.filter((r) => r.on).map(toPick).filter((p) => p.grams > 0);
  const total = sum(chosen.map((p) => scale(p.food.per100, p.grams)));
  const update = (i: number, patch: Partial<Row>) => setRows(rows.map((r, j) => (j === i ? { ...r, ...patch } : r)));

  return (
    <div>
      <div class="segmented small">
        <button class={kind === 'plate' ? 'on' : ''} onClick={() => setKind('plate')}>
          Meal
        </button>
        <button class={kind === 'label' ? 'on' : ''} onClick={() => setKind('label')}>
          Nutrition label
        </button>
      </div>

      <label class="photo-drop">
        {image ? <img src={`data:image/jpeg;base64,${image}`} alt="Your photo" /> : <span>Tap to take a photo</span>}
        <input type="file" accept="image/*" capture="environment" hidden onChange={(e) => pickFile(e.currentTarget.files?.[0])} />
      </label>
      {image && (
        <button class="btn ghost small-btn" onClick={() => setImage(null)}>
          Remove photo
        </button>
      )}

      <textarea
        rows={2}
        placeholder={image ? 'Optional: "about 200g rice, cooked in oil"' : 'Or just describe it: "200g mashed potatoes and a chicken breast"'}
        value={note}
        onInput={(e) => setNote(e.currentTarget.value)}
      />
      <button class="btn primary block" disabled={loading || (!image && !note.trim())} onClick={run}>
        {loading ? 'Estimating…' : 'Estimate'}
      </button>
      {status && <p class="muted small pad">{status}</p>}

      {rows.length > 0 && (
        <div class="card">
          <p class="muted small">AI estimate, check the grams before adding.{aiNote ? ` ${aiNote}` : ''}</p>
          <ul class="list">
            {rows.map((r, i) => {
              const p = toPick(r);
              return (
                <li class="ai-row">
                  <input type="checkbox" checked={r.on} onChange={(e) => update(i, { on: e.currentTarget.checked })} />
                  <span class="grow name">{r.item.name}</span>
                  <input
                    class="grams"
                    type="text"
                    inputMode="decimal"
                    value={r.grams}
                    onInput={(e) => update(i, { grams: e.currentTarget.value })}
                  />
                  <span class="muted small">g</span>
                  <span class="kcal">{Math.round(scale(p.food.per100, p.grams).kcal)}</span>
                </li>
              );
            })}
          </ul>
          <MacroLine m={total} />
          <button
            class="btn primary block"
            disabled={!chosen.length}
            onClick={() => {
              onAdd(chosen);
              setRows([]);
              setImage(null);
              setNote('');
            }}
          >
            Add {chosen.length} item{chosen.length === 1 ? '' : 's'}
          </button>
        </div>
      )}
    </div>
  );
}
