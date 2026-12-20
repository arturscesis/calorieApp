import { useState } from 'preact/hooks';
import { scale, sum, type Targets } from '../nutrition';
import { dateKey, shiftDate, type Entry } from '../store';
import { FoodEditor } from './FoodEditor';

type Props = {
  date: string;
  setDate: (d: string) => void;
  entries: Entry[];
  target: Targets | null;
  onUpdate: (id: string, grams: number) => void;
  onDelete: (id: string) => void;
};

function label(date: string) {
  const today = dateKey(new Date());
  if (date === today) return 'Today';
  if (date === shiftDate(today, -1)) return 'Yesterday';
  const [y, m, d] = date.split('-').map(Number);
  return new Date(y, m - 1, d).toLocaleDateString(undefined, { weekday: 'short', day: 'numeric', month: 'short' });
}

function Bar({ name, value, goal }: { name: string; value: number; goal: number }) {
  const pct = goal > 0 ? Math.min(100, (value / goal) * 100) : 0;
  return (
    <div class="bar">
      <div class="bar-head">
        <span>{name}</span>
        <span class="muted">
          {Math.round(value)} / {goal} g
        </span>
      </div>
      <div class="track">
        <div class="fill" style={{ width: `${pct}%` }} />
      </div>
    </div>
  );
}

export function Today({ date, setDate, entries, target, onUpdate, onDelete }: Props) {
  const [editing, setEditing] = useState<Entry | null>(null);
  const day = entries.filter((e) => e.date === date).sort((a, b) => a.createdAt - b.createdAt);
  const total = sum(day.map((e) => scale(e.per100, e.grams)));
  const left = target ? target.kcal - Math.round(total.kcal) : 0;
  const pct = target ? Math.min(1, total.kcal / target.kcal) : 0;
  const isToday = date === dateKey(new Date());

  return (
    <section class="page">
      <header class="day-nav">
        <button class="icon-btn" aria-label="Previous day" onClick={() => setDate(shiftDate(date, -1))}>
          ‹
        </button>
        <h1>{label(date)}</h1>
        <button class="icon-btn" aria-label="Next day" disabled={isToday} onClick={() => setDate(shiftDate(date, 1))}>
          ›
        </button>
      </header>

      {target && (
        <div class="card summary">
          <div class="ring" style={{ '--p': pct } as Record<string, number>} data-over={left < 0}>
            <div>
              <strong>{Math.abs(left)}</strong>
              <span class="muted small">{left < 0 ? 'kcal over' : 'kcal left'}</span>
            </div>
          </div>
          <div class="bars">
            <p class="muted small">
              {Math.round(total.kcal)} eaten · {target.kcal} target
            </p>
            <Bar name="Protein" value={total.protein} goal={target.protein} />
            <Bar name="Carbs" value={total.carbs} goal={target.carbs} />
            <Bar name="Fat" value={total.fat} goal={target.fat} />
          </div>
        </div>
      )}

      {day.length === 0 ? (
        <p class="empty muted">Nothing logged{isToday ? ' yet' : ''}.</p>
      ) : (
        <ul class="list">
          {day.map((e) => (
            <li>
              <button class="list-item" onClick={() => setEditing(e)}>
                <span class="grow">
                  <span class="name">{e.name}</span>
                  <span class="muted small">{Math.round(e.grams)} g</span>
                </span>
                <span class="kcal">{Math.round(scale(e.per100, e.grams).kcal)}</span>
              </button>
            </li>
          ))}
        </ul>
      )}

      {editing && (
        <FoodEditor
          food={editing}
          grams={editing.grams}
          saveLabel="Save"
          onSave={(g) => {
            onUpdate(editing.id, g);
            setEditing(null);
          }}
          onDelete={() => {
            onDelete(editing.id);
            setEditing(null);
          }}
          onCancel={() => setEditing(null)}
        />
      )}
    </section>
  );
}
