import { useProjectEditor } from '../../store/projectEditorStore';
import Field from '../Field';
import { btn, btnDanger, input } from '../ui';
 
export default function OutputSection() {
  const p = useProjectEditor((s) => s.project)!;
  const patch = useProjectEditor((s) => s.patch);
  const out = p.expectedOutput;
  const set = (partial: Partial<typeof out>) => patch({ expectedOutput: { ...out, ...partial } });
  const has = (t: 'all-connections' | 'code-compiles') =>
    out.completionConditions.some((c) => c.type === t);
  const toggle = (t: 'all-connections' | 'code-compiles', on: boolean) =>
    set({
      completionConditions: on
        ? [...out.completionConditions, { type: t, description: '' }]
        : out.completionConditions.filter((c) => c.type !== t),
    });
 
  return (
    <div className="max-w-2xl space-y-4">
      <Field label="Expected circuit behaviour">
        <textarea
          className={input}
          rows={3}
          value={out.description}
          onChange={(e) => set({ description: e.target.value })}
          placeholder="The LED blinks once per second."
        />
      </Field>
      <div>
        <div className="mb-1 flex items-center">
          <span className="text-sm font-medium">
            Expected output per component (LED, motor, sensor)
          </span>
          <span className="flex-1" />
          <button
            className={btn}
            onClick={() =>
              set({
                behaviours: [
                  ...out.behaviours,
                  { componentKey: p.components[0]?.instanceKey ?? '', description: '' },
                ],
              })
            }
          >
            Add
          </button>
        </div>
        {out.behaviours.map((b, i) => (
          <div key={i} className="mb-2 flex gap-2">
            <select
              className={`${input} w-40`}
              value={b.componentKey}
              aria-label="Component"
              onChange={(e) =>
                set({
                  behaviours: out.behaviours.map((x, j) =>
                    j === i ? { ...x, componentKey: e.target.value } : x,
                  ),
                })
              }
            >
              {p.components.map((c) => (
                <option key={c.instanceKey} value={c.instanceKey}>
                  {c.instanceKey}
                </option>
              ))}
            </select>
            <input
              className={input}
              value={b.description}
              aria-label="Behaviour"
              placeholder="Turns on while the button is pressed"
              onChange={(e) =>
                set({
                  behaviours: out.behaviours.map((x, j) =>
                    j === i ? { ...x, description: e.target.value } : x,
                  ),
                })
              }
            />
            <button
              className={btnDanger}
              onClick={() => set({ behaviours: out.behaviours.filter((_, j) => j !== i) })}
            >
              Remove
            </button>
          </div>
        ))}
      </div>
      <Field label="Expected serial monitor output">
        <textarea
          className={`${input} font-mono`}
          rows={3}
          value={out.serialOutput}
          onChange={(e) => set({ serialOutput: e.target.value })}
        />
      </Field>
      <fieldset className="space-y-1">
        <legend className="text-sm font-medium">Practical is complete when</legend>
        <label className="flex items-center gap-2 text-sm">
          <input
            type="checkbox"
            checked={has('all-connections')}
            onChange={(e) => toggle('all-connections', e.target.checked)}
          />{' '}
          All connections are correct
        </label>
        <label className="flex items-center gap-2 text-sm">
          <input
            type="checkbox"
            checked={has('code-compiles')}
            onChange={(e) => toggle('code-compiles', e.target.checked)}
          />{' '}
          The code compiles successfully
        </label>
        <p className="text-xs text-slate-500">
          If neither box is ticked, "all connections correct" is used.
        </p>
      </fieldset>
    </div>
  );
}
