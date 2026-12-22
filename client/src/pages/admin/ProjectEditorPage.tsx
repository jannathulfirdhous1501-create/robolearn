
import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { useProjectEditor } from '../../store/projectEditorStore';
import { btnPrimary } from '../../components/ui';

import DetailsSection from '../../components/admin/DetailsSection';
import ReferenceSection from '../../components/admin/ReferenceSection';
import ComponentsSection from '../../components/admin/ComponentsSection';
import PinsSection from '../../components/admin/PinsSection';
import ConnectionsSection from '../../components/admin/ConnectionsSection';
import CodeSection from '../../components/admin/CodeSection';
import OutputSection from '../../components/admin/OutputSection';
import PublishSection from '../../components/admin/PublishSection';

const SECTIONS = [
  { id: 'A', label: 'Project details', view: DetailsSection },
  { id: 'B', label: 'Reference diagram', view: ReferenceSection },
  { id: 'C', label: 'Components', view: ComponentsSection },
  { id: 'D', label: 'Pin configuration', view: PinsSection },
  { id: 'E', label: 'Expected connections', view: ConnectionsSection },
  { id: 'F', label: 'Code', view: CodeSection },
  { id: 'G', label: 'Expected output', view: OutputSection },
  { id: 'H', label: 'Preview and publish', view: PublishSection },
] as const;

export default function ProjectEditorPage() {
  const { id } = useParams();

  const {
    project,
    dirty,
    saving,
    error,
    load,
    save,
  } = useProjectEditor();

  const [tab, setTab] = useState<(typeof SECTIONS)[number]['id']>('A');

  useEffect(() => {
    if (id) void load(id);
  }, [id, load]);

  // Autosave as a draft 2 seconds after the last change.
  useEffect(() => {
    if (!dirty || saving) return;

    const t = setTimeout(() => void save(), 2000);

    return () => clearTimeout(t);
  }, [dirty, saving, project, save]);

  if (error && !project) {
    return (
      <p role="alert" className="p-6 text-red-600">
        {error}
      </p>
    );
  }

  if (!project) {
    return <p className="p-6">Loading...</p>;
  }

  const View = SECTIONS.find((s) => s.id === tab)!.view;

  return (
    <div className="mx-auto max-w-6xl p-6">
      <div className="mb-4 flex items-center gap-3">
        <Link
          to="/admin"
          className="text-sm text-blue-700 hover:underline"
        >
          All projects
        </Link>

        <h1 className="truncate text-2xl font-bold">
          {project.title || 'Untitled project'}
        </h1>

        <span
          className={`rounded-full px-2 py-0.5 text-xs ${
            project.status === 'published'
              ? 'bg-green-100 text-green-800'
              : 'bg-amber-100 text-amber-800'
          }`}
        >
          {project.status}
        </span>

        <span className="flex-1" />

        <span className="text-sm text-slate-500" aria-live="polite">
          {saving
            ? 'Saving...'
            : dirty
              ? 'Unsaved changes'
              : 'All changes saved'}
        </span>

        <button
          className={btnPrimary}
          disabled={!dirty || saving}
          onClick={save}
        >
          Save draft
        </button>
      </div>

      {error && (
        <p
          role="alert"
          className="mb-3 rounded bg-red-50 px-3 py-2 text-sm text-red-800"
        >
          {error}
        </p>
      )}

      <div className="mb-4 flex flex-wrap gap-1 border-b" role="tablist">
        {SECTIONS.map((s) => (
          <button
            key={s.id}
            role="tab"
            aria-selected={tab === s.id}
            onClick={() => setTab(s.id)}
            className={`rounded-t px-3 py-2 text-sm ${
              tab === s.id
                ? 'border-x border-t border-slate-300 bg-white font-semibold text-blue-700'
                : 'text-slate-600 hover:bg-slate-100'
            }`}
          >
            {s.id}. {s.label}
          </button>
        ))}
      </div>

      <div className="rounded-lg border border-slate-200 bg-white p-5">
        <View />
      </div>
    </div>
  );
}
