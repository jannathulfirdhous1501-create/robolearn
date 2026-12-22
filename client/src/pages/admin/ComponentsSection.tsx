import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { useProjectEditor } from '../../store/projectEditorStore';
import { btn, btnDanger, input } from '../../components/ui';
 
function KeyInput({ value, onRename }: { value: string; onRename: (v: string) => string | null }) {
  const [text, setText] = useState(value);
  const [err, setErr] = useState('');
  useEffect(() => setText(value), [value]);
  return (
    <div>
      <input
        className={`${input} w-40 font-mono`}
        value={text}
        aria-label={`Instance key for ${value}`}
        onChange={(e) => setText(e.target.value)}
        onBlur={() => {
          const e = onRename(text);
          setErr(e ?? '');
          if (e) setText(value);
        }}
      />
      {err && <p className="text-xs text-red-600">{err}</p>}
    </div>
  );
}
 
export default function ComponentsSection() {
  const { id } = useParams();
  const { project, library, loadLibrary, addComponent, removeComponent, renameInstance } =
    useProjectEditor();
  const [q, setQ] = useState('');
  useEffect(() => {
    void loadLibrary();
  }, [loadLibrary]);
  if (!project) return null;
  const chosen = new Set(project.components.map((c) => c.component._id));
  const shown = library.filter((c) =>
    `${c.name} ${c.category}`.toLowerCase().includes(q.toLowerCase()),
  );
 
  return (
    <div className="grid gap-6 lg:grid-cols-2">
      <div>
        <h3 className="mb-2 font-semibold">In this project ({project.components.length})</h3>
        <p className="mb-3 text-sm text-slate-600">
          Only these parts appear in the student's left panel. The board is a component like any
          other: add it here.
        </p>
        {project.components.length === 0 && (
          <p className="text-sm text-slate-500">Nothing added yet.</p>
        )}
        <ul className="space-y-2">
          {project.components.map((c) => (
            <li key={c.instanceKey} className="flex items-start gap-3 rounded border bg-white p-2">
              {c.component.image && (
                <img
                  src={c.component.image}
                  alt=""
                  className="h-12 w-16 rounded border object-contain"
                />
              )}
              <div className="min-w-0 flex-1">
                <div className="font-medium">
                  {c.component.name}{' '}
                  <span className="ml-1 rounded bg-slate-100 px-1.5 text-xs">
                    {c.component.category}
                  </span>
                </div>
                <KeyInput
                  value={c.instanceKey}
                  onRename={(k) => renameInstance(c.instanceKey, k)}
                />
              </div>
              <button className={btnDanger} onClick={() => removeComponent(c.instanceKey)}>
                Remove
              </button>
            </li>
          ))}
        </ul>
      </div>
      <div>
        <div className="mb-2 flex items-center gap-2">
          <h3 className="font-semibold">Component library</h3>
          <span className="flex-1" />
          <Link className={btn} to={`/admin/components/new?returnTo=/admin/projects/${id}`}>
            Create new component
          </Link>
        </div>
        <input
          className={`${input} mb-2`}
          placeholder="Search components"
          value={q}
          onChange={(e) => setQ(e.target.value)}
          aria-label="Search components"
        />
        <ul className="max-h-[28rem] space-y-2 overflow-auto">
          {shown.map((c) => (
            <li key={c._id} className="flex items-center gap-3 rounded border bg-white p-2">
              {c.image && (
                <img src={c.image} alt="" className="h-10 w-14 rounded border object-contain" />
              )}
              <div className="flex-1 text-sm">
                <b>{c.name}</b>{' '}
                <span className="text-slate-500">
                  {c.category} • {c.pins.length} pins
                </span>
              </div>
              <button className={btn} onClick={() => addComponent(c)}>
                {chosen.has(c._id) ? 'Add another' : 'Add'}
              </button>
            </li>
          ))}
          {shown.length === 0 && <li className="text-sm text-slate-500">No components match.</li>}
        </ul>
      </div>
    </div>
  );
}

