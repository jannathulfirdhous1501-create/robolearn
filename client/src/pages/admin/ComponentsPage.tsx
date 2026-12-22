import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { api, errorText } from '../../lib/api';
import type { ComponentRecord } from '../../lib/types';
import { btn, btnDanger, btnPrimary, card, input } from '../../components/ui';
 
export default function ComponentsPage() {
  const [items, setItems] = useState<ComponentRecord[]>([]);
  const [q, setQ] = useState('');
  const [error, setError] = useState('');
  const load = useCallback(async () => {
    try {
      setItems((await api<{ components: ComponentRecord[] }>('/components')).components);
    } catch (e) {
      setError(errorText(e));
    }
  }, []);
  useEffect(() => {
    void load();
  }, [load]);
 
  async function remove(c: ComponentRecord) {
    if (!confirm(`Delete "${c.name}"?`)) return;
    setError('');
    try {
      await api(`/components/${c._id}`, { method: 'DELETE' });
      await load();
    } catch (e) {
      setError(errorText(e));
    }
  }
  const shown = items.filter((c) =>
    `${c.name} ${c.category}`.toLowerCase().includes(q.toLowerCase()),
  );
 
  return (
    <div className="mx-auto max-w-5xl space-y-4 p-6">
      <div className="flex items-center gap-3">
        <h1 className="text-2xl font-bold">Component library</h1>
        <span className="flex-1" />
        <input
          className={`${input} w-56`}
          placeholder="Search"
          value={q}
          onChange={(e) => setQ(e.target.value)}
          aria-label="Search components"
        />
        <Link to="/admin/components/new" className={btnPrimary}>
          New component
        </Link>
      </div>
      {error && (
        <p role="alert" className="text-sm text-red-600">
          {error}
        </p>
      )}
      <ul className="space-y-2">
        {shown.map((c) => (
          <li key={c._id} className={`${card} flex items-center gap-3`}>
            {c.image ? (
              <img src={c.image} alt="" className="h-12 w-16 rounded border object-contain" />
            ) : (
              <div className="h-12 w-16 rounded border bg-slate-100" />
            )}
            <div className="flex-1">
              <b>{c.name}</b>
              <div className="text-sm text-slate-500">
                {c.category} • {c.pins.length} pins
              </div>
            </div>
            <Link to={`/admin/components/${c._id}`} className={btn}>
              Edit
            </Link>
            <button className={btnDanger} onClick={() => remove(c)}>
              Delete
            </button>
          </li>
        ))}
      </ul>
    </div>
  );
}
