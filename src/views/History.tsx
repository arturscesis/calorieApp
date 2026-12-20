import { scale, sum, type Targets } from '../nutrition';
import { dateKey, shiftDate, type Entry } from '../store';

export function History({ entries, target, onOpen }: { entries: Entry[]; target: Targets | null; onOpen: (d: string) => void }) {
  const today = dateKey(new Date());
  const days = Array.from({ length: 14 }, (_, i) => shiftDate(today, -i));
  const totals = days.map((d) => sum(entries.filter((e) => e.date === d).map((e) => scale(e.per100, e.grams))));
  const logged = totals.slice(0, 7).filter((t) => t.kcal > 0);
  const avg = logged.length ? sum(logged) : null;
  const max = Math.max(target?.kcal ?? 0, ...totals.map((t) => t.kcal), 1);

  return (
    <section class="page">
      <h1>History</h1>
      {avg && (
        <div class="card">
          <p class="muted small">7-day average ({logged.length} logged days)</p>
          <p class="big-num">
            {Math.round(avg.kcal / logged.length)} kcal
            {target && <span class="muted small"> / {target.kcal}</span>}
          </p>
          <p class="muted small">Protein {Math.round(avg.protein / logged.length)} g a day</p>
        </div>
      )}
      <ul class="list">
        {days.map((d, i) => {
          const t = totals[i];
          const [y, m, dd] = d.split('-').map(Number);
          const over = target && t.kcal > target.kcal;
          return (
            <li>
              <button class="list-item hist" onClick={() => onOpen(d)}>
                <span class="hist-day">{new Date(y, m - 1, dd).toLocaleDateString(undefined, { weekday: 'short', day: 'numeric' })}</span>
                <span class="hist-track">
                  <span class={over ? 'fill over' : 'fill'} style={{ width: `${(t.kcal / max) * 100}%` }} />
                  {target && <span class="goal-mark" style={{ left: `${(target.kcal / max) * 100}%` }} />}
                </span>
                <span class="kcal">{t.kcal ? Math.round(t.kcal) : '–'}</span>
              </button>
            </li>
          );
        })}
      </ul>
    </section>
  );
}
