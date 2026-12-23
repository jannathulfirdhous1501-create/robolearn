import { useEffect, useMemo, useState } from 'react';
import { Link, Navigate, useLocation, useParams } from 'react-router-dom';
import { Panel, PanelGroup, PanelResizeHandle } from 'react-resizable-panels';
import { isPressable } from '@robolearn/circuit-core';
import {
  PanelLeftClose,
  PanelLeftOpen,
  PanelRightClose,
  PanelRightOpen,
  Code2,
  Image as ImageIcon,
  MessageSquare,
  Cpu,
  Layers,
} from 'lucide-react';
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

  const [showLibrary, setShowLibrary] = useState(true);
  const [showSidePanel, setShowSidePanel] = useState(true);
  const [sideTab, setSideTab] = useState<'code' | 'reference' | 'assistant'>('code');
  const [mobileTab, setMobileTab] = useState<'board' | 'library' | 'code' | 'reference' | 'assistant'>('board');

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

  const referenceView = (
    <div className="h-full overflow-auto bg-slate-50 p-3 text-slate-900">
      {p.referenceImage ? (
        <ImagePreview image={p.referenceImage} className="h-full" />
      ) : (
        <div className="flex h-full items-center justify-center rounded border border-dashed border-slate-300 bg-white p-6 text-center text-sm text-slate-500">
          No reference diagram for this practical.
        </div>
      )}
    </div>
  );

  const sidePanelContent = (
    <div className="flex h-full min-h-0 flex-col bg-white text-slate-900">
      <div className="flex border-b bg-slate-50 text-xs font-medium">
        <button
          type="button"
          onClick={() => setSideTab('code')}
          className={`flex flex-1 items-center justify-center gap-1.5 px-2 py-2 transition-colors ${
            sideTab === 'code'
              ? 'border-b-2 border-blue-600 bg-white text-blue-700'
              : 'text-slate-600 hover:bg-slate-100'
          }`}
        >
          <Code2 size={14} />
          <span>Code</span>
        </button>
        <button
          type="button"
          onClick={() => setSideTab('reference')}
          className={`flex flex-1 items-center justify-center gap-1.5 px-2 py-2 transition-colors ${
            sideTab === 'reference'
              ? 'border-b-2 border-blue-600 bg-white text-blue-700'
              : 'text-slate-600 hover:bg-slate-100'
          }`}
        >
          <ImageIcon size={14} />
          <span>Diagram</span>
        </button>
        <button
          type="button"
          onClick={() => setSideTab('assistant')}
          className={`flex flex-1 items-center justify-center gap-1.5 px-2 py-2 transition-colors ${
            sideTab === 'assistant'
              ? 'border-b-2 border-blue-600 bg-white text-blue-700'
              : 'text-slate-600 hover:bg-slate-100'
          }`}
        >
          <MessageSquare size={14} />
          <span>Assistant</span>
        </button>
      </div>
      <div className="min-h-0 flex-1">
        {sideTab === 'code' && <CodePanel />}
        {sideTab === 'reference' && referenceView}
        {sideTab === 'assistant' && <AssistantPanel />}
      </div>
    </div>
  );

  return (
    <div className="flex h-[calc(100vh-4rem)] min-h-[600px] w-full flex-col bg-slate-50 text-slate-900">
      {/* Compact Top Bar */}
      <div className="flex flex-wrap items-center gap-2 border-b bg-white px-3 py-1.5">
        <Link
          to={slug ? `/project/${slug}` : `/projects/${projectId}`}
          className="text-sm font-medium text-blue-700 hover:underline whitespace-nowrap"
        >
          &larr; Back to project
        </Link>

        <span className="text-slate-300">|</span>

        <h1 className="truncate font-semibold text-sm sm:text-base">{p.title}</h1>

        {p.status === 'draft' && (
          <span className="rounded bg-amber-100 px-2 py-0.5 text-xs text-amber-800">
            Draft preview
          </span>
        )}

        <span className="flex-1" />

        <span
          className="rounded-full bg-slate-100 px-2.5 py-0.5 text-xs font-medium text-slate-700 whitespace-nowrap"
          aria-label="Connection progress"
        >
          Connections {s.satisfiedCount}/{p.connectionCount}
        </span>

        <span className="hidden sm:inline text-xs text-slate-500 whitespace-nowrap">
          Wrong {s.wrongAttempts} • Hints {s.hintsUsed}
        </span>

        {s.complete && (
          <span className="rounded-full bg-green-100 px-2 py-0.5 text-xs font-medium text-green-800">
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

        {/* Desktop panel toggles for maximum workspace area */}
        <div className="hidden lg:flex items-center gap-1 pl-1 border-l">
          <button
            type="button"
            className={`${btn} !px-2 !py-1 flex items-center gap-1 text-xs`}
            onClick={() => setShowLibrary((v) => !v)}
            title={showLibrary ? 'Hide components library' : 'Show components library'}
          >
            {showLibrary ? <PanelLeftClose size={14} /> : <PanelLeftOpen size={14} />}
            <span className="hidden xl:inline">Parts</span>
          </button>
          <button
            type="button"
            className={`${btn} !px-2 !py-1 flex items-center gap-1 text-xs`}
            onClick={() => setShowSidePanel((v) => !v)}
            title={showSidePanel ? 'Expand circuit board' : 'Show code & tools panel'}
          >
            {showSidePanel ? <PanelRightClose size={14} /> : <PanelRightOpen size={14} />}
            <span className="hidden xl:inline">Panel</span>
          </button>
        </div>
      </div>

      {/* Circuit Toolbar */}
      <div className="border-b bg-slate-50 px-3 py-1.5 overflow-x-auto">
        <CircuitToolbar />
      </div>

      {/* Desktop Spacious Multi-Panel Workspace */}
      <div className="hidden lg:flex min-h-0 flex-1">
        <PanelGroup direction="horizontal" className="min-h-0 flex-1">
          {showLibrary && (
            <>
              <Panel id="parts" defaultSize={16} minSize={11} maxSize={28} order={1}>
                <Library />
              </Panel>
              <HandleV />
            </>
          )}

          <Panel
            id="board"
            defaultSize={showLibrary && showSidePanel ? 56 : showLibrary || showSidePanel ? 74 : 100}
            minSize={35}
            order={2}
          >
            <Workspace />
          </Panel>

          {showSidePanel && (
            <>
              <HandleV />
              <Panel id="side" defaultSize={28} minSize={18} maxSize={45} order={3}>
                {sidePanelContent}
              </Panel>
            </>
          )}
        </PanelGroup>
      </div>

      {/* Tablet / Mobile Full-Width Tabbed Workspace */}
      <div className="flex lg:hidden min-h-0 flex-1 flex-col">
        <div className="flex border-b bg-white text-xs font-medium overflow-x-auto">
          {[
            { id: 'board', label: 'Board', icon: Cpu },
            { id: 'library', label: 'Parts', icon: Layers },
            { id: 'code', label: 'Code', icon: Code2 },
            { id: 'reference', label: 'Diagram', icon: ImageIcon },
            { id: 'assistant', label: 'Assistant', icon: MessageSquare },
          ].map(({ id, label, icon: Icon }) => (
            <button
              key={id}
              type="button"
              onClick={() => setMobileTab(id as typeof mobileTab)}
              className={`flex flex-1 min-w-[72px] items-center justify-center gap-1 px-2 py-2.5 whitespace-nowrap ${
                mobileTab === id
                  ? 'border-b-2 border-blue-600 bg-blue-50/60 text-blue-700'
                  : 'text-slate-600'
              }`}
            >
              <Icon size={14} />
              <span>{label}</span>
            </button>
          ))}
        </div>
        <div className="min-h-0 flex-1">
          {mobileTab === 'board' && <Workspace />}
          {mobileTab === 'library' && <Library />}
          {mobileTab === 'code' && <CodePanel />}
          {mobileTab === 'reference' && referenceView}
          {mobileTab === 'assistant' && <AssistantPanel />}
        </div>
      </div>
    </div>
  );
}
