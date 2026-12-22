import { useState } from 'react';
import { useProjectEditor } from '../../store/projectEditorStore';
import CodeEditor from '../CodeEditor';
import Field from '../Field';
import { btn, input } from '../ui';
 
export default function CodeSection() {
  const p = useProjectEditor((s) => s.project)!;
  const patch = useProjectEditor((s) => s.patch);
  const [tab, setTab] = useState<'starter' | 'solution'>('starter');
  const boards = p.components.filter((c) => c.component.category.toLowerCase() === 'board');
  const set = (partial: Partial<typeof p.compilationSettings>) =>
    patch({ compilationSettings: { ...p.compilationSettings, ...partial } });
 
  return (
    <div className="grid gap-6 lg:grid-cols-[1fr_20rem]">
      <div>
        <div className="mb-2 flex gap-2">
          <button
            className={`${btn} ${tab === 'starter' ? 'border-blue-600 bg-blue-50' : ''}`}
            onClick={() => setTab('starter')}
          >
            Starter code
          </button>
          <button
            className={`${btn} ${tab === 'solution' ? 'border-blue-600 bg-blue-50' : ''}`}
            onClick={() => setTab('solution')}
          >
            Solution code
          </button>
        </div>
        <p className="mb-2 text-xs text-slate-500">
          {tab === 'starter'
            ? 'Loaded automatically when a student opens the project.'
            : 'Reference answer. Never sent to students.'}
        </p>
        <div className="h-96 overflow-hidden rounded border">
          <CodeEditor
            key={tab}
            language={p.programmingLanguage}
            value={tab === 'starter' ? p.starterCode : p.solutionCode}
            onChange={(v) => patch(tab === 'starter' ? { starterCode: v } : { solutionCode: v })}
          />
        </div>
      </div>
      <div className="space-y-4">
        <Field label="Programming language">
          <select
            className={input}
            value={p.programmingLanguage}
            onChange={(e) =>
              patch({ programmingLanguage: e.target.value as typeof p.programmingLanguage })
            }
          >
            <option value="arduino-cpp">Arduino C/C++</option>
            <option value="micropython">MicroPython (editor only, no compile yet)</option>
          </select>
        </Field>
        <Field
          label="Board component"
          hint="Which component in this project is the board. Taken from the components you added."
        >
          <select
            className={input}
            value={p.compilationSettings.boardInstanceKey}
            onChange={(e) => set({ boardInstanceKey: e.target.value })}
          >
            <option value="">(none)</option>
            {boards.map((b) => (
              <option key={b.instanceKey} value={b.instanceKey}>
                {b.component.name} ({b.instanceKey})
              </option>
            ))}
          </select>
        </Field>
        <Field
          label="Board identifier (FQBN)"
          hint="For example arduino:avr:uno, arduino:avr:nano, esp32:esp32:esp32"
        >
          <input
            className={input}
            value={p.compilationSettings.fqbn}
            onChange={(e) => set({ fqbn: e.target.value })}
            placeholder="arduino:avr:uno"
          />
        </Field>
        <Field label="Required libraries" hint="One per line">
          <textarea
            className={input}
            rows={3}
            value={p.requiredLibraries.join('\n')}
            onChange={(e) =>
              patch({
                requiredLibraries: e.target.value
                  .split('\n')
                  .map((l) => l.trim())
                  .filter(Boolean),
              })
            }
          />
        </Field>
        <Field label="Extra compile flags" hint="One per line. Reserved for the compile service.">
          <textarea
            className={input}
            rows={2}
            value={p.compilationSettings.extraFlags.join('\n')}
            onChange={(e) =>
              set({
                extraFlags: e.target.value
                  .split('\n')
                  .map((l) => l.trim())
                  .filter(Boolean),
              })
            }
          />
        </Field>
        <Field label="Simulation engine">
          <select
            className={input}
            value={p.simulationConfiguration.engine}
            onChange={(e) =>
              patch({
                simulationConfiguration: {
                  ...p.simulationConfiguration,
                  engine: e.target.value as typeof p.simulationConfiguration.engine,
                },
              })
            }
          >
            <option value="none">None</option>
            <option value="basic">Basic (built in)</option>
          </select>
        </Field>
      </div>
    </div>
  );
}
