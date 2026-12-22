import { Link } from 'react-router-dom';
import { useProjectEditor } from '../../store/projectEditorStore';
import { btn, btnPrimary } from '../ui';
 
/** Section H: validate, preview as a student, save a draft or publish. */
export default function PublishSection() {
  const { project, issues, notice, error, saving, dirty, save, validate, publish, unpublish } =
    useProjectEditor();
  if (!project) return null;
  const errors = issues.filter((i) => i.level === 'error');
  return (
    <div className="max-w-2xl space-y-4">
      <p className="text-sm text-slate-600">
        Before publishing, check the configuration, then open the preview and try the project as a
        student would: place the parts, test the wires and hints, and compile the starter code.
      </p>
      <div className="flex flex-wrap gap-2">
        <button className={btn} disabled={saving} onClick={validate}>
          Validate configuration
        </button>
        <Link className={btn} to={`/projects/${project._id}/simulator`} target="_blank">
          Preview as student
        </Link>
        <button className={btn} disabled={saving || !dirty} onClick={save}>
          Save as draft
        </button>
        {project.status === 'draft' ? (
          <button className={btnPrimary} disabled={saving} onClick={publish}>
            Publish project
          </button>
        ) : (
          <button className={btn} onClick={unpublish}>
            Unpublish (back to draft)
          </button>
        )}
      </div>
      <p className="text-sm">
        Status: <b>{project.status}</b>
        {dirty ? ' (unsaved changes)' : ''}
      </p>
      {notice && (
        <p role="status" className="rounded bg-green-50 px-3 py-2 text-sm text-green-800">
          {notice}
        </p>
      )}
      {error && (
        <p role="alert" className="rounded bg-red-50 px-3 py-2 text-sm text-red-800">
          {error}
        </p>
      )}
      {issues.length > 0 && (
        <div>
          <h3 className="mb-1 font-semibold">
            {errors.length ? `${errors.length} problem(s) to fix` : 'No blocking problems'}
          </h3>
          <ul className="space-y-1 text-sm">
            {issues.map((i, n) => (
              <li key={n} className={i.level === 'error' ? 'text-red-700' : 'text-amber-700'}>
                {i.level === 'error' ? 'Error' : 'Warning'}: {i.message}
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
}
