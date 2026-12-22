import { useEffect, useMemo } from 'react';
import { Link, Navigate, useLocation, useParams } from 'react-router-dom';
import { Panel, PanelGroup, PanelResizeHandle } from 'react-resizable-panels';
import { isPressable } from '@robolearn/circuit-core';
import { useSimulator } from '../store/simulatorStore';
import { useAuthStore } from '../store/authStore';
import PinCanvas, { type CanvasPart } from '../components/PinCanvas';
import ImagePreview from '../components/ImagePreview';
import CodeEditor from '../components/CodeEditor';
import AssistantPanel from '../components/AssistantPanel';
import CircuitToolbar from '../components/CircuitToolbar';
import { useProject } from '../lib/projects';
import { btn, btnPrimary } from '../components/ui';

const HandleV = () => (
  <PanelResizeHandle className="w-1.5 bg-slate-200 hover:bg-blue-400" />
);

const HandleH = () => (
  <PanelResizeHandle className="h-1.5 bg-slate-200 hover:bg-blue-400" />
);

function Library() {
  const project = useSimulator((s) => s.project)!;
  const placed = useSimulator((s) => s.placed);

  return (
    <div className="h-full overflow-auto bg-white p-2 text-slate-900">
      <h2 className="mb-2 text-sm font-semibold">Components</h2>

      <ul className="space-y-2">
        {project.components.map((c) => {
          const isPlaced = placed.some(
            (p) => p.instanceKey === c.instanceKey,
          );

          return (
            <li
              key={c.instanceKey}
              draggable
              onDragStart={(e) =>
                e.dataTransfer.setData('text/plain', c.instanceKey)
              }
              className={`flex cursor-grab items-center gap-2 rounded border bg-slate-50 p-2 ${
                isPlaced ? 'opacity-60' : ''
              }`}
              title={
                isPlaced
                  ? 'Already on the workspace. Drag to place again.'
                  : 'Drag onto the workspace'
              }
            >
              {c.component.image ? (
                <img
                  src={c.component.image}
                  alt=""
                  className="h-10 w-12 object-contain"
                  draggable={false}
                />
              ) : (
                <div className="h-10 w-12 rounded bg-slate-200" />
              )}

              <div className="min-w-0 text-sm">
                <div className="truncate font-medium">
                  {c.component.name}
                </div>

                <div className="text-xs text-slate-500">
                  {c.component.category} • {c.instanceKey}
                  {isPlaced ? ' • placed' : ''}
                </div>
              </div>
            </li>
          );
        })}
      </ul>
    </div>
  );
}

function Workspace() {
  const s = useSimulator();

  const parts: CanvasPart[] = useMemo(
    () =>
      s.placed.flatMap((p) => {
        const c = s.project!.components.find(
          (x) => x.instanceKey === p.instanceKey,
        );

        return c
          ? [
              {
                instanceKey: p.instanceKey,
                component: c.component,
                x: p.x,
                y: p.y,
              },
            ]
          : [];
      }),
    [s.placed, s.project],
  );

  const colour =
    s.message.kind === 'bad'
      ? 'bg-red-50 text-red-800'
      : s.message.kind === 'ok'
        ? 'bg-green-50 text-green-800'
        : 'bg-slate-50 text-slate-700';

  return (
    <div className="flex h-full flex-col bg-white text-slate-900">
      <div className="min-h-0 flex-1">
        <PinCanvas
          parts={parts}
          wires={s.wires}
          selectedPin={s.selectedPin}
          hintPins={s.hintPins}
          partState={s.partState}
          interactive={s.running}
          pressable={(p) =>
            isPressable({
              instanceKey: p.instanceKey,
              component: p.component,
            })
          }
          onPinClick={(ref) => void s.clickPin(ref)}
          onMovePart={s.movePart}
          onDropPart={(key, x, y) => {
            const c = s.project!.components.find(
              (k) => k.instanceKey === key,
            )?.component;

            s.placePart(
              key,
              Math.max(0, x - (c?.imageWidth ?? 0) / 2),
              Math.max(0, y - (c?.imageHeight ?? 0) / 2),
            );
          }}
          onPressPart={s.pressPart}
          onRemovePart={s.removePart}
        />
      </div>

      <div
        role="status"
        aria-live="polite"
        className={`border-t px-3 py-2 text-sm ${colour}`}
      >
        {s.message.text}{' '}
        <span className="text-xs text-slate-400">
          (Double-click a part to remove it.)
        </span>
      </div>
    </div>
  );
}

function CodePanel() {
  const s = useSimulator();
  const project = s.project!;

  return (
    <div className="flex h-full min-h-0 flex-col bg-white text-slate-900">
      <div className="flex flex-wrap items-center gap-2 border-b px-2 py-1.5">
        <select
          className="rounded border px-1 py-1 text-sm"
          value={project.programmingLanguage}
          disabled
          aria-label="Language (set by your teacher)"
        >
          <option value="arduino-cpp">Arduino C/C++</option>
          <option value="micropython">MicroPython</option>
        </select>

        <span className="flex-1" />

        <button
          className={btn}
          onClick={() => void s.compile()}
          disabled={s.compileStatus === 'compiling'}
        >
          {s.compileStatus === 'compiling' ? 'Compiling...' : 'Compile'}
        </button>

        {s.running ? (
          <button className={btn} onClick={s.stop}>
            Stop
          </button>
        ) : (
          <button
            className={btnPrimary}
            onClick={s.run}
            disabled={project.programmingLanguage !== 'arduino-cpp'}
          >
            Run
          </button>
        )}

        <button className={btn} onClick={s.resetCode}>
          Reset
        </button>
      </div>

      <div className="min-h-0 flex-1">
        <CodeEditor
          value={s.code}
          onChange={s.setCode}
          language={project.programmingLanguage}
          diagnostics={s.diagnostics}
        />
      </div>

      <div className="max-h-40 overflow-auto border-t bg-slate-50 p-2 text-sm">
        {s.compileStatus === 'ok' && s.diagnostics.length === 0 && (
          <p className="text-green-700">
            Compiled with no errors.
          </p>
        )}

        {s.diagnostics.map((d, i) => (
          <div
            key={i}
            className="flex items-start gap-2 text-red-700"
          >
            <span className="flex-1">
              Line {d.line}: {d.message}
            </span>

            <button
              className="shrink-0 text-xs text-blue-700 underline"
              onClick={() =>
                void s.ask(
                  `Explain this error on line ${d.line}: ${d.message}`,
                )
              }
            >
              Explain
            </button>
          </div>
        ))}

        {s.compileStatus === 'idle' && s.diagnostics.length === 0 && (
          <p className="text-slate-500">
            Press Compile to check your code, or Run to try it on the circuit.
          </p>
        )}

        {(s.running || s.serial) && (
          <pre
            className="mt-1 whitespace-pre-wrap rounded bg-slate-900 p-2 font-mono text-xs text-green-300"
            aria-label="Serial monitor"
          >
            {s.serial || '(serial monitor is empty)'}
          </pre>
        )}
      </div>
    </div>
  );
}

export default function SimulatorPage() {
  const { projectId, slug } = useParams();
  const location = useLocation();
  const idOrSlug = projectId || slug;

  const s = useSimulator();

  const {
    project: meta,
    error: metaError,
  } = useProject(idOrSlug);

  useEffect(() => {
    if (meta?._id) {
      void s.load(meta._id, meta);
    }

    return () => s.stop();
  }, [meta?._id]); // eslint-disable-line react-hooks/exhaustive-deps

  const combinedError = metaError || s.error;
  const isAuthErr =
    !!combinedError &&
    (combinedError.toLowerCase().includes('auth') ||
      combinedError.toLowerCase().includes('token') ||
      combinedError.toLowerCase().includes('sign in') ||
      combinedError.toLowerCase().includes('401'));

  useEffect(() => {
    if (isAuthErr) {
      useAuthStore.getState().logout();
    }
  }, [isAuthErr]);

  if (isAuthErr) {
    return <Navigate to="/login" state={{ from: location.pathname }} replace />;
  }

  if (combinedError) {
    return (
      <div className="flex min-h-[75vh] items-center justify-center bg-electric-dark p-6">
        <div className="w-full max-w-md rounded-2xl border border-cyan-500/30 bg-electric-navy/90 p-8 text-center text-white shadow-2xl">
          <h2 className="mb-2 text-2xl font-bold">Could Not Load Simulator</h2>
          <p role="alert" className="mb-6 text-sm text-gray-300">
            {combinedError}
          </p>
          <div className="flex flex-col gap-3">
            <button
              onClick={() => meta?._id && void s.load(meta._id, meta)}
              className="rounded-xl bg-blue-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-blue-500"
            >
              Retry
            </button>
            <Link
              to={slug ? `/project/${slug}` : '/projects'}
              className="mt-2 text-xs text-gray-400 hover:underline"
            >
              Back to project details
            </Link>
          </div>
        </div>
      </div>
    );
  }

  if (s.loading || !s.project) {
    return (
      <div className="flex min-h-[75vh] items-center justify-center bg-electric-dark text-sm text-gray-300">
        Loading circuit builder &amp; code simulator...
      </div>
    );
  }

  const p = s.project;

  return (
    <div className="flex h-[calc(100vh-4.5rem)] flex-col bg-slate-50 text-slate-900">
      <div className="flex flex-wrap items-center gap-3 border-b bg-white px-3 py-2">
        <Link
          to={slug ? `/project/${slug}` : `/projects/${projectId}`}
          className="text-sm text-blue-700 hover:underline"
        >
          Back to project
        </Link>

        <h1 className="font-semibold">{p.title}</h1>

        {p.status === 'draft' && (
          <span className="rounded bg-amber-100 px-2 text-xs text-amber-800">
            Draft preview
          </span>
        )}

        <span className="flex-1" />

        <span className="text-sm" aria-label="Connection progress">
          Connections {s.satisfiedCount}/{p.connectionCount}
        </span>

        <span className="text-xs text-slate-500">
          Wrong attempts {s.wrongAttempts} • Hints {s.hintsUsed}
        </span>

        {s.complete && (
          <span className="rounded-full bg-green-100 px-2 py-0.5 text-xs text-green-800">
            Completed
          </span>
        )}

        <button
          className={btnPrimary}
          onClick={() => void s.requestHint()}
        >
          Hint
        </button>

        {s.complete && (
          <Link
            to={slug ? `/project/${slug}/quiz` : `/projects/${projectId}/quiz`}
            className={btnPrimary}
          >
            Take the quiz
          </Link>
        )}
      </div>

      <div className="border-b bg-slate-50 px-3 py-2">
        <CircuitToolbar />
      </div>

      <PanelGroup
        direction="horizontal"
        className="min-h-0 flex-1"
      >
        <Panel defaultSize={18} minSize={12}>
          <Library />
        </Panel>

        <HandleV />

        <Panel defaultSize={50} minSize={30}>
          <PanelGroup direction="vertical">
            <Panel defaultSize={30} minSize={10}>
              <div className="h-full bg-slate-50 p-2">
                {p.referenceImage ? (
                  <ImagePreview
                    image={p.referenceImage}
                    className="h-full"
                  />
                ) : (
                  <p className="text-sm text-slate-500">
                    No reference diagram for this practical.
                  </p>
                )}
              </div>
            </Panel>

            <HandleH />

            <Panel defaultSize={70} minSize={30}>
              <Workspace />
            </Panel>
          </PanelGroup>
        </Panel>

        <HandleV />

        <Panel defaultSize={32} minSize={20}>
          <PanelGroup direction="vertical">
            <Panel defaultSize={62} minSize={25}>
              <CodePanel />
            </Panel>

            <HandleH />

            <Panel defaultSize={38} minSize={15}>
              <AssistantPanel />
            </Panel>
          </PanelGroup>
        </Panel>
      </PanelGroup>
    </div>
  );
}
