import { useState } from 'preact/hooks';
import type { Food } from '../store';
import { FoodEditor } from './FoodEditor';
import { Photo } from './Photo';
import { Scan } from './Scan';
import { Search } from './Search';

type Mode = 'search' | 'scan' | 'photo';
export type Pick = { food: Food; grams: number };

export function Add({ recents, onAdd }: { recents: Food[]; onAdd: (items: Pick[]) => void }) {
  const [mode, setMode] = useState<Mode>('search');
  const [picked, setPicked] = useState<Food | null>(null);

  return (
    <section class="page">
      <div class="segmented" role="tablist">
        {(['search', 'scan', 'photo'] as const).map((m) => (
          <button role="tab" aria-selected={mode === m} class={mode === m ? 'on' : ''} onClick={() => setMode(m)}>
            {m === 'search' ? 'Search' : m === 'scan' ? 'Barcode' : 'Photo / AI'}
          </button>
        ))}
      </div>

      {mode === 'search' && <Search recents={recents} onPick={setPicked} />}
      {mode === 'scan' && <Scan onPick={setPicked} />}
      {mode === 'photo' && <Photo onAdd={onAdd} />}

      {picked && (
        <FoodEditor
          food={picked}
          grams={picked.servingGrams ?? 100}
          saveLabel="Add"
          onSave={(grams) => {
            onAdd([{ food: picked, grams }]);
            setPicked(null);
          }}
          onCancel={() => setPicked(null)}
        />
      )}
    </section>
  );
}
