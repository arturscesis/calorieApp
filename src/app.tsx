import { useEffect, useState } from 'preact/hooks';
import { targets } from './nutrition';
import { addRecent, dateKey, load, save, uid, type Data } from './store';
import { Add, type Pick } from './views/Add';
import { History } from './views/History';
import { Settings } from './views/Settings';
import { Today } from './views/Today';

type Tab = 'today' | 'add' | 'history' | 'settings';

const TABS: { id: Tab; label: string; icon: string }[] = [
  { id: 'today', label: 'Today', icon: '◐' },
  { id: 'add', label: 'Add', icon: '+' },
  { id: 'history', label: 'History', icon: '≡' },
  { id: 'settings', label: 'Settings', icon: '⚙' },
];

export function App() {
  const [data, setData] = useState<Data>(load);
  const [tab, setTab] = useState<Tab>(data.profile ? 'today' : 'settings');
  const [date, setDate] = useState(dateKey(new Date()));
  const target = data.profile ? targets(data.profile) : null;

  useEffect(() => save(data), [data]);

  const add = (items: Pick[]) => {
    const now = Date.now();
    setData((d) => ({
      ...d,
      entries: [...d.entries, ...items.map(({ food, grams }, i) => ({ ...food, id: uid(), date, grams, createdAt: now + i }))],
      recents: items.reduce((r, { food }) => addRecent(r, food), d.recents),
    }));
    setTab('today');
  };

  return (
    <div class="app">
      <main>
        {tab === 'today' && (
          <Today
            date={date}
            setDate={setDate}
            entries={data.entries}
            target={target}
            onUpdate={(id, grams) => setData((d) => ({ ...d, entries: d.entries.map((e) => (e.id === id ? { ...e, grams } : e)) }))}
            onDelete={(id) => setData((d) => ({ ...d, entries: d.entries.filter((e) => e.id !== id) }))}
          />
        )}
        {tab === 'add' && <Add recents={data.recents} onAdd={add} />}
        {tab === 'history' && (
          <History
            entries={data.entries}
            target={target}
            onOpen={(d) => {
              setDate(d);
              setTab('today');
            }}
          />
        )}
        {tab === 'settings' && (
          <Settings
            data={data}
            onProfile={(profile) => {
              setData((d) => ({ ...d, profile }));
              setTab('today');
            }}
            onImport={setData}
          />
        )}
      </main>
      <nav class="tabbar">
        {TABS.map((t) => (
          <button class={tab === t.id ? 'on' : ''} disabled={!data.profile && t.id !== 'settings'} onClick={() => setTab(t.id)}>
            <span class="tab-icon">{t.icon}</span>
            <span>{t.id === 'add' && date !== dateKey(new Date()) ? `Add to ${date.slice(5)}` : t.label}</span>
          </button>
        ))}
      </nav>
    </div>
  );
}
