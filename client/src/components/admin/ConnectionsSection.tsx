import { useEffect, useMemo, useState } from 'react';
import { nextHint, validateCircuitConfig, type Wire } from '@robolearn/circuit-core';
import { useProjectEditor } from '../../store/projectEditorStore';
import { post, errorText } from '../../lib/api';
import { autoLayout, toConfig } from '../../lib/circuit';
import PinCanvas, { type CanvasPart } from '../PinCanvas';
import { btn, btnDanger, input } from '../ui';
 
type Mode = 'build' | 'test';
 
/** Section E: pick two pins to define an expected connection, then switch to Test mode to try it like a student. */
export default function ConnectionsSection() {
  const { project, patch, addConnection, updateConnection, removeConnection } = useProjectEditor();
  const [mode, setMode] = useState<Mode>('build');
  const [selected, setSelected] = useState<string | null>(null);
  const [message, setMessage] = useState<{ ok: boolean; text: string } | null>(null);
  const [testWires, setTestWires] = useState<Wire[]>([]);
  const [hintPins, setHintPins] = useState<string[]>([]);
  const [positions, setPositions] = useState<Record<string, { x: number; y: number }>>({});
 
  const comps = useMemo(() => project?.components ?? [], [project?.components]);
  useEffect(() => {
    setPositions((old) => {
      const fresh = autoLayout(comps);
      const next: typeof old = {};
      for (const c of comps) next[c.instanceKey] = old[c.instanceKey] ?? fresh[c.instanceKey];
      return next;
    });
  }, [comps.map((c) => c.instanceKey).join(',')]); // eslint-disable-line react-hooks/exhaustive-deps
 
  const parts: CanvasPart[] = useMemo(
    () =>
      comps.map((c) => ({
        instanceKey: c.instanceKey,
        component: c.component,
        x: positions[c.instanceKey]?.x ?? 0,
        y: positions[c.instanceKey]?.y ?? 0,
      })),
    [comps, positions],
  );
  const issues = useMemo(
    () => (project ? validateCircuitConfig(toConfig(project)) : []),
    [project],
  );
  if (!project) return null;
 
  const buildWires: Wire[] = project.expectedConnections.map((c) => ({ from: c.from, to: c.to }));
 
  async function onPin(ref: string) {
    setMessage(null);
    if (!selected) return setSelected(ref);
    if (selected === ref) return setSelected(null);
    const from = selected;
    setSelected(null);
    if (mode === 'build') {
      const err = addConnection(from, ref);
      setMessage(
        err
          ? { ok: false, text: err }
          : { ok: true, text: `Added ${from} to ${ref}. Write a hint for it below.` },
      );
      return;
    }
    try {
      const r = await post<{ accepted: boolean; message: string }>(
        `/practicals/${project!._id}/validate-connection`,
        {
          from,
          to: ref,
          dryRun: true,
          existingWires: testWires,
          placedComponents: comps.map((c) => c.instanceKey),
        },
      );
      if (r.accepted) setTestWires([...testWires, { from, to: ref }]);
      setHintPins([]);
      setMessage({
        ok: r.accepted,
        text: r.accepted ? `Accepted. ${r.message}` : `Rejected: ${r.message}`,
      });
    } catch (e) {
      setMessage({
        ok: false,
        text: `${errorText(e)} (save the project first so the server has the latest connections)`,
      });
    }
  }
 
  function testHint() {
    const h = nextHint(
      toConfig(project!),
      testWires,
      comps.map((c) => c.instanceKey),
    );
    if (h.kind === 'connection') {
      setHintPins([h.from, h.to]);
      setMessage({
        ok: true,
        text: `Hint shows ${h.from} to ${h.to}: ${h.hint || '(no hint text yet)'}`,
      });
    } else
      setMessage({
        ok: true,
        text:
          h.kind === 'complete'
            ? 'All expected connections are complete.'
            : `Place first: ${h.missing.join(', ')}`,
      });
  }
 
  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center gap-2">
        <div role="tablist" className="inline-flex overflow-hidden rounded border">
          {(['build', 'test'] as Mode[]).map((m) => (
            <button
              key={m}
              role="tab"
              aria-selected={mode === m}
              className={`px-3 py-1.5 text-sm ${mode === m ? 'bg-blue-600 text-white' : 'bg-white'}`}
              onClick={() => {
                setMode(m);
                setSelected(null);
                setMessage(null);
                setHintPins([]);
              }}
            >
              {m === 'build' ? 'Build expected circuit' : 'Test as a student'}
            </button>
          ))}
        </div>
        {mode === 'test' && (
          <>
            <button className={btn} onClick={testHint}>
              Test hint
            </button>
            <button
              className={btn}
              onClick={() => {
                setTestWires([]);
                setHintPins([]);
                setMessage(null);
              }}
            >
              Reset test
            </button>
          </>
        )}
        <label className="ml-auto flex items-center gap-2 text-sm">
          <input
            type="checkbox"
            checked={project.rules.allowBranching}
            onChange={(e) => patch({ rules: { allowBranching: e.target.checked } })}
          />
          Accept extra wires in the same net (branches, breadboard)
        </label>
      </div>
      <p className="text-sm text-slate-600">
        {mode === 'build'
          ? 'Click a source pin, then a destination pin to add an expected connection. Drag parts to arrange them.'
          : 'Click two pins as a student would. The server validates each attempt without saving anything. Save the project first.'}
      </p>
      {message && (
        <p
          role="status"
          className={`rounded px-3 py-2 text-sm ${message.ok ? 'bg-green-50 text-green-800' : 'bg-red-50 text-red-800'}`}
        >
          {message.text}
        </p>
      )}
 
      <div className="h-[26rem] overflow-hidden rounded border bg-white">
        <PinCanvas
          parts={parts}
          wires={mode === 'build' ? buildWires : testWires}
          selectedPin={selected}
          hintPins={hintPins}
          onPinClick={onPin}
          onMovePart={(k, x, y) => setPositions((p) => ({ ...p, [k]: { x, y } }))}
        />
      </div>
 
      <table className="w-full text-left text-sm">
        <thead>
          <tr className="border-b text-slate-500">
            <th className="py-1">#</th>
            <th>From</th>
            <th>To</th>
            <th>Net</th>
            <th className="w-1/3">Hint for students</th>
            <th>Branches</th>
            <th />
          </tr>
        </thead>
        <tbody>
          {project.expectedConnections.map((c) => (
            <tr key={c.id} className="border-b align-top">
              <td className="py-1">{c.id}</td>
              <td className="font-mono">{c.from}</td>
              <td className="font-mono">{c.to}</td>
              <td>
                <input
                  className={`${input} w-28`}
                  value={c.net}
                  aria-label={`Net for ${c.id}`}
                  onChange={(e) => updateConnection(c.id, { net: e.target.value })}
                />
              </td>
              <td>
                <input
                  className={input}
                  value={c.hint}
                  aria-label={`Hint for ${c.id}`}
                  onChange={(e) => updateConnection(c.id, { hint: e.target.value })}
                />
              </td>
              <td>
                <input
                  type="checkbox"
                  checked={c.allowBranches ?? true}
                  aria-label={`Allow branches for ${c.id}`}
                  onChange={(e) => updateConnection(c.id, { allowBranches: e.target.checked })}
                />
              </td>
              <td>
                <button className={btnDanger} onClick={() => removeConnection(c.id)}>
                  Delete
                </button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
      {issues.length > 0 && (
        <ul className="space-y-1 text-sm">
          {issues.map((i, n) => (
            <li key={n} className={i.level === 'error' ? 'text-red-700' : 'text-amber-700'}>
              {i.level === 'error' ? 'Error' : 'Warning'}: {i.message}
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
