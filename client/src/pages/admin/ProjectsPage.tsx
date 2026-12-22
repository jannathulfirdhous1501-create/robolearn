import { useCallback, useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { api, errorText, post } from '../../lib/api';
import type { ProjectSummary } from '../../lib/types';
import { btn, btnDanger, btnPrimary, card } from '../../components/ui';
 
export default function ProjectsPage() {
  const nav = useNavigate();
  const [items, setItems] = useState<ProjectSummary[]>([]);
  const [filter, setFilter] = useState<'all' | 'draft' | 'published'>('all');
  const [error, setError] = useState('');
 
  const load = useCallback(async () => {
    try {
      const q = filter === 'all' ? '' : `?status=${filter}`;
      setItems((await api<{ practicals: ProjectSummary[] }>(`/practicals${q}`)).practicals);
    } catch (e) {
      setError(errorText(e));
    }
  }, [filter]);
  useEffect(() => {
    void load();
  }, [load]);
 
  async function addNew() {
    try {
      const r = await post<{ practical: { _id: string } }>('/practicals', {
        title: 'Untitled project',
      });
      nav(`/admin/projects/${r.practical._id}`);
    } catch (e) {
      setError(errorText(e));
    }
  }
  async function remove(p: ProjectSummary) {
    if (!confirm(`Delete "${p.title}" and all student progress for it?`)) return;
    try {
      await api(`/practicals/${p._id}`, { method: 'DELETE' });
      await load();
    } catch (e) {
      setError(errorText(e));
    }
  }
 
  return (
    <div className="mx-auto max-w-5xl space-y-4 p-6">
      <div className="flex items-center gap-3">
        <h1 className="text-2xl font-bold">Projects</h1>
        <span className="flex-1" />
        <select
          className="rounded border px-2 py-1.5 text-sm"
          value={filter}
          onChange={(e) => setFilter(e.target.value as typeof filter)}
          aria-label="Filter by status"
        >
          <option value="all">All</option>
          <option value="draft">Drafts</option>
          <option value="published">Published</option>
        </select>
        <button className={btnPrimary} onClick={addNew}>
          Add New Project
        </button>
      </div>
      {error && (
        <p role="alert" className="text-sm text-red-600">
          {error}
        </p>
      )}
      {items.length === 0 && (
        <p className={`${card} text-slate-600`}>
          No projects yet. Click "Add New Project" to create one.
        </p>
      )}
      <ul className="space-y-2">
        {items.map((p) => (
          <li key={p._id} className={`${card} flex items-center gap-3`}>
            <div className="min-w-0 flex-1">
              <Link
                to={`/admin/projects/${p._id}`}
                className="font-medium text-blue-700 hover:underline"
              >
                {p.title}
              </Link>
              <p className="truncate text-sm text-slate-500">{p.description || 'No description'}</p>
            </div>
            <span
              className={`rounded-full px-2 py-0.5 text-xs ${p.status === 'published' ? 'bg-green-100 text-green-800' : 'bg-amber-100 text-amber-800'}`}
            >
              {p.status}
            </span>
            <Link className={btn} to={`/admin/projects/${p._id}/results`}>
              Results
            </Link>
            <Link className={btn} to={`/admin/projects/${p._id}`}>
              Edit
            </Link>
            <button className={btnDanger} onClick={() => remove(p)}>
              Delete
            </button>
          </li>
        ))}
      </ul>
    </div>
  );
}

