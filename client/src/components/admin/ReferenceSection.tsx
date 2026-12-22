import { useProjectEditor } from '../../store/projectEditorStore';
import ImageUploader from '../ImageUploader';
 
export default function ReferenceSection() {
  const p = useProjectEditor((s) => s.project)!;
  const patch = useProjectEditor((s) => s.patch);
  return (
    <div className="max-w-3xl space-y-3">
      <p className="text-sm text-slate-600">
        This diagram is shown at the top of the student's workspace as a guide. It is only a
        picture: the connections students must make are set in section E.
      </p>
      <ImageUploader
        kind="reference-image"
        accept=".png,.jpg,.jpeg,.svg,.pdf"
        value={p.referenceImage}
        onChange={(v) => patch({ referenceImage: v })}
      />
    </div>
  );
}

