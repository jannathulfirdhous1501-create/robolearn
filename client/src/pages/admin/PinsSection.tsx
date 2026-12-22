import { Link, useParams } from 'react-router-dom';
import { useProjectEditor } from '../../store/projectEditorStore';
import { btn } from '../../components/ui';
 
/** Section D: shows every pin of every project component. Pins are edited in the component editor. */
export default function PinsSection() {
  const { id } = useParams();
  const project = useProjectEditor((s) => s.project)!;
  if (project.components.length === 0)
    return <p className="text-sm text-slate-500">Add components in section C first.</p>;
  return (
    <div className="space-y-5">
      <p className="text-sm text-slate-600">
        Pin IDs below are what you use in section E, written as <code>instanceKey.pinId</code> (for
        example{' '}
        <code>
          {project.components[0].instanceKey}.{project.components[0].component.pins[0]?.id}
        </code>
        ).
      </p>
      {project.components.map((c) => (
        <div key={c.instanceKey} className="rounded border bg-white p-3">
          <div className="mb-2 flex items-center gap-2">
            <b>{c.component.name}</b>{' '}
            <code className="rounded bg-slate-100 px-1">{c.instanceKey}</code>
            <span className="flex-1" />
            <Link
              className={btn}
              to={`/admin/components/${c.component._id}?returnTo=/admin/projects/${id}`}
            >
              Edit pins
            </Link>
          </div>
          <table className="w-full text-left text-sm">
            <thead>
              <tr className="border-b text-slate-500">
                <th className="py-1">Pin ID</th>
                <th>Name</th>
                <th>Type</th>
                <th>X</th>
                <th>Y</th>
                <th>Side</th>
              </tr>
            </thead>
            <tbody>
              {c.component.pins.map((p) => (
                <tr key={p.id} className="border-b last:border-0">
                  <td className="py-1 font-mono">
                    {c.instanceKey}.{p.id}
                  </td>
                  <td>{p.name}</td>
                  <td>{p.type}</td>
                  <td>{p.x}</td>
                  <td>{p.y}</td>
                  <td>{p.side ?? '-'}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ))}
    </div>
  );
}

