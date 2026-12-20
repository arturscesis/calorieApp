import { useState } from 'preact/hooks';
import { scale } from '../nutrition';
import type { Food } from '../store';
import { MacroLine } from './MacroLine';

type Props = {
  food: Food;
  grams: number;
  saveLabel: string;
  onSave: (grams: number) => void;
  onCancel: () => void;
  onDelete?: () => void;
};

export function FoodEditor({ food, grams: initial, saveLabel, onSave, onCancel, onDelete }: Props) {
  const [grams, setGrams] = useState(String(Math.round(initial)));
  const g = parseFloat(grams.replace(',', '.')) || 0;
  const chips = [food.servingGrams, 50, 100, 150, 200, 300].filter((v, i, a): v is number => !!v && a.indexOf(v) === i);

  return (
    <div class="backdrop" onClick={onCancel}>
      <div class="sheet" onClick={(e) => e.stopPropagation()}>
        <h2>{food.name}</h2>
        <label class="field">
          Amount (g)
          <input
            type="text"
            inputMode="decimal"
            enterKeyHint="done"
            value={grams}
            onInput={(e) => setGrams(e.currentTarget.value)}
            onFocus={(e) => e.currentTarget.select()}
          />
        </label>
        <div class="chips">
          {chips.map((c) => (
            <button class="chip" onClick={() => setGrams(String(c))}>
              {c === food.servingGrams ? `1 serving · ${c} g` : `${c} g`}
            </button>
          ))}
        </div>
        <MacroLine m={scale(food.per100, g)} big />
        <p class="muted small">
          Per 100 g: {Math.round(food.per100.kcal)} kcal · P {food.per100.protein} · C {food.per100.carbs} · F {food.per100.fat}
        </p>
        <div class="row">
          {onDelete && (
            <button class="btn danger" onClick={onDelete}>
              Delete
            </button>
          )}
          <button class="btn ghost" onClick={onCancel}>
            Cancel
          </button>
          <button class="btn primary" disabled={g <= 0} onClick={() => onSave(g)}>
            {saveLabel}
          </button>
        </div>
      </div>
    </div>
  );
}
