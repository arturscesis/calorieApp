import { useState } from 'preact/hooks';
import {
  ACTIVITY,
  BODY_FAT,
  BODY_FAT_LABELS,
  GOAL,
  targets,
  type Activity,
  type BodyFat,
  type Goal,
  type Profile,
  type Sex,
} from '../nutrition';
import { dateKey, getPasscode, isData, setPasscode, type Data } from '../store';

const DEFAULT: Profile = { sex: 'male', age: 30, heightCm: 180, weightKg: 80, bodyFat: 'athletic', activity: 'moderate', goal: 'lose' };

type Props = { data: Data; onProfile: (p: Profile) => void; onImport: (d: Data) => void };

export function Settings({ data, onProfile, onImport }: Props) {
  const [p, setP] = useState<Profile>(data.profile ?? DEFAULT);
  const [pass, setPass] = useState(getPasscode());
  const [msg, setMsg] = useState('');
  const t = targets(p);
  const set = <K extends keyof Profile>(k: K, v: Profile[K]) => setP({ ...p, [k]: v });
  const num = (v: string) => parseFloat(v.replace(',', '.')) || 0;
  const valid = p.weightKg > 0 && p.heightCm > 0 && p.age > 0;

  const exportData = async () => {
    const file = new File([JSON.stringify(data, null, 1)], `kcal-backup-${dateKey(new Date())}.json`, { type: 'application/json' });
    if (navigator.canShare?.({ files: [file] })) {
      await navigator.share({ files: [file] }).catch(() => {});
      return;
    }
    const a = document.createElement('a');
    a.href = URL.createObjectURL(file);
    a.download = file.name;
    a.click();
    URL.revokeObjectURL(a.href);
  };

  const importData = async (file: File | undefined) => {
    if (!file) return;
    try {
      const parsed = JSON.parse(await file.text());
      if (!isData(parsed)) throw new Error();
      if (confirm(`Replace current data with ${parsed.entries.length} entries from the backup?`)) {
        onImport(parsed);
        if (parsed.profile) setP(parsed.profile);
        setMsg('Backup restored.');
      }
    } catch {
      setMsg('That file is not a Kcal backup.');
    }
  };

  return (
    <section class="page">
      <h1>{data.profile ? 'Settings' : 'Set up'}</h1>

      <div class="card form">
        <div class="segmented small">
          {(['male', 'female'] as Sex[]).map((s) => (
            <button class={p.sex === s ? 'on' : ''} onClick={() => set('sex', s)}>
              {s === 'male' ? 'Male' : 'Female'}
            </button>
          ))}
        </div>
        <div class="grid3">
          <label class="field">
            Age
            <input type="text" inputMode="numeric" value={p.age || ''} onInput={(e) => set('age', num(e.currentTarget.value))} />
          </label>
          <label class="field">
            Height cm
            <input type="text" inputMode="decimal" value={p.heightCm || ''} onInput={(e) => set('heightCm', num(e.currentTarget.value))} />
          </label>
          <label class="field">
            Weight kg
            <input type="text" inputMode="decimal" value={p.weightKg || ''} onInput={(e) => set('weightKg', num(e.currentTarget.value))} />
          </label>
        </div>

        <h3 class="section">Body fat</h3>
        <div class="options">
          {(Object.keys(BODY_FAT_LABELS) as BodyFat[]).map((b) => (
            <button class={p.bodyFat === b ? 'option on' : 'option'} onClick={() => set('bodyFat', b)}>
              <strong>
                {BODY_FAT_LABELS[b].title} <span class="muted">~{Math.round(BODY_FAT[p.sex][b] * 100)}%</span>
              </strong>
              <span class="muted small">{BODY_FAT_LABELS[b].hint}</span>
            </button>
          ))}
        </div>

        <label class="field">
          Activity
          <select value={p.activity} onChange={(e) => set('activity', e.currentTarget.value as Activity)}>
            {(Object.keys(ACTIVITY) as Activity[]).map((a) => (
              <option value={a}>{ACTIVITY[a].label}</option>
            ))}
          </select>
        </label>
        <label class="field">
          Goal
          <select value={p.goal} onChange={(e) => set('goal', e.currentTarget.value as Goal)}>
            {(Object.keys(GOAL) as Goal[]).map((g) => (
              <option value={g}>{GOAL[g].label}</option>
            ))}
          </select>
        </label>

        {valid && (
          <div class="targets">
            <p class="big-num">{t.kcal} kcal / day</p>
            <p class="muted small">
              Protein {t.protein} g · Carbs {t.carbs} g · Fat {t.fat} g
            </p>
            <p class="muted small">
              Lean mass {Math.round(t.leanMassKg)} kg · resting {t.bmr} kcal · maintenance {t.tdee} kcal
            </p>
          </div>
        )}
        <button
          class="btn primary block"
          disabled={!valid}
          onClick={() => {
            onProfile(p);
            setMsg('Saved.');
          }}
        >
          Save
        </button>
      </div>

      <div class="card form">
        <label class="field">
          App passcode
          <input
            type="password"
            autoCapitalize="none"
            autoCorrect="off"
            value={pass}
            onInput={(e) => {
              setPass(e.currentTarget.value);
              setPasscode(e.currentTarget.value);
            }}
          />
        </label>
        <p class="muted small">Needed for search, barcode and photo. Same value as APP_PASSCODE on Cloudflare.</p>
      </div>

      <div class="card form">
        <div class="row">
          <button class="btn ghost grow" onClick={exportData}>
            Export backup
          </button>
          <label class="btn ghost grow">
            Import backup
            <input type="file" accept="application/json,.json" hidden onChange={(e) => importData(e.currentTarget.files?.[0])} />
          </label>
        </div>
      </div>
      {msg && <p class="muted small pad">{msg}</p>}
    </section>
  );
}
