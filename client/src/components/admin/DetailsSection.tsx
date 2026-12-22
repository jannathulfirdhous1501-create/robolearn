import { useProjectEditor } from '../../store/projectEditorStore';
import Field from '../Field';
import { input } from '../ui';
 
export default function DetailsSection() {
  const p = useProjectEditor((s) => s.project)!;
  const patch = useProjectEditor((s) => s.patch);
  return (
    <div className="max-w-2xl space-y-4">
      <Field label="Project name">
        <input
          className={input}
          value={p.title}
          maxLength={120}
          onChange={(e) => patch({ title: e.target.value })}
        />
      </Field>
      <Field
        label="Project description"
        hint="Shown to students. Say what they will build and learn."
      >
        <textarea
          className={input}
          rows={6}
          value={p.description}
          maxLength={5000}
          onChange={(e) => patch({ description: e.target.value })}
        />
      </Field>
    </div>
  );
}
