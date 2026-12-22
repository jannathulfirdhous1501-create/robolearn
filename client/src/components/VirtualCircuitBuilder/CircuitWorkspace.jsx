import React, { useState, useRef, useEffect, useCallback, useMemo } from 'react';
import { Lightbulb, CheckCircle2, XCircle, AlertTriangle, Target, Trash2, ChevronDown } from 'lucide-react';
import CircuitToolbar from './CircuitToolbar';
import ComponentInspector from './ComponentInspector';
import CircuitComponent from './CircuitComponent';
import Wire from './Wire';
import SimulationPanel from './SimulationPanel';
import ReferenceDiagram from './ReferenceDiagram';
import Modal from '../ui/Modal';
import { componentLibrary } from '../../data/circuitData';
import { validateCircuit } from '../../engine/circuitEngine';
import { getPinPosition } from '../../engine/geometry';
import { orderSteps, firstOpenStep, getHint, describeStep } from '../../engine/connectionAssistant';

const NO_HIGHLIGHT = { components: [], pins: [], path: false };
const DRAG_THRESHOLD = 5;

/** A view that fits every part, padded and kept at 3:2. */
function homeView(components) {
  if (!components.length) return { x: 0, y: 0, w: 900, h: 600 };
  let minX = Infinity, minY = Infinity, maxX = -Infinity, maxY = -Infinity;
  components.forEach((c) => {
    const d = componentLibrary[c.type];
    minX = Math.min(minX, c.x);
    minY = Math.min(minY, c.y);
    maxX = Math.max(maxX, c.x + (d?.width || 100));
    maxY = Math.max(maxY, c.y + (d?.height || 80) + 24);
  });
  let w = maxX - minX + 80;
  let h = maxY - minY + 60;
  if (w / h > 1.5) h = w / 1.5;
  else w = h * 1.5;
  return { x: (minX + maxX) / 2 - w / 2, y: (minY + maxY) / 2 - h / 2 + 10, w, h };
}

const nextComponentId = (components) => {
  const max = components.reduce((m, c) => {
    const n = parseInt(String(c.id).replace(/\D/g, ''), 10);
    return Number.isFinite(n) ? Math.max(m, n) : m;
  }, 0);
  return `comp-${max + 1}`;
};

const usableSnapshot = (s) =>
  s && Array.isArray(s.components) && Array.isArray(s.wires) && s.components.every((c) => componentLibrary[c.type]);

/** Student-facing wording. It says what is wrong without giving away the answer. */
function studentMessage(issue, labeler) {
  if (issue.code === 'wrong-destination') {
    const [self, other] = issue.pins;
    return `${labeler.pin(self.componentId, self.pinId)} should not connect to ${labeler.pin(other.componentId, other.pinId)}. Remove the red wire and try again. Press Hint if you need help.`;
  }
  return issue.message;
}

const TONE = {
  success: { cls: 'bg-emerald-500/15 border-emerald-400/60 text-emerald-100', Icon: CheckCircle2 },
  error: { cls: 'bg-red-500/15 border-red-400/60 text-red-100', Icon: XCircle },
  warn: { cls: 'bg-amber-500/15 border-amber-400/60 text-amber-100', Icon: AlertTriangle },
  info: { cls: 'bg-sky-500/15 border-sky-400/50 text-sky-100', Icon: Target },
};

export default function CircuitWorkspace({ projectSlug, circuitConfig, savedState, onSaveProgress }) {
  const svgRef = useRef(null);
  const initialComponents = circuitConfig?.initialComponents || [];
  const restored = usableSnapshot(savedState) ? savedState : null;
  const HOME = useMemo(() => homeView(initialComponents), [circuitConfig]); // eslint-disable-line react-hooks/exhaustive-deps

  const [components, setComponents] = useState(() => restored?.components || initialComponents);
  const [wires, setWires] = useState(() => restored?.wires || []);
  const [snapshot, setSnapshot] = useState(restored);
  const [history, setHistory] = useState(() => [{ components: restored?.components || initialComponents, wires: restored?.wires || [] }]);
  const [historyIndex, setHistoryIndex] = useState(0);

  const [selectedItem, setSelectedItem] = useState(null);
  const [wireColor, setWireColor] = useState('blue');
  const [activePin, setActivePin] = useState(null);
  const [hoverPin, setHoverPin] = useState(null);
  const [mousePos, setMousePos] = useState({ x: 0, y: 0 });
  const [draggingCompId, setDraggingCompId] = useState(null);
  const [dragOffset, setDragOffset] = useState({ x: 0, y: 0 });
  const [viewBox, setViewBox] = useState(HOME);
  const [isPanning, setIsPanning] = useState(false);
  const [panStart, setPanStart] = useState({ x: 0, y: 0 });
  const pressRef = useRef(null);
  const wiringByDrag = useRef(false);

  const [referenceOpen, setReferenceOpen] = useState(false);
  const [hintLevel, setHintLevel] = useState(0);
  const [hint, setHint] = useState(null);
  const [highlight, setHighlight] = useState(NO_HIGHLIGHT);
  const [feedback, setFeedback] = useState(null);

  // ---------- validation (single source of truth: circuitConfig) ----------
  const emptyConfig = { initialComponents: [], requiredConnections: [] };
  const report = useMemo(
    () => validateCircuit(circuitConfig || emptyConfig, components, wires, componentLibrary),
    [circuitConfig, components, wires] // eslint-disable-line react-hooks/exhaustive-deps
  );
  const steps = useMemo(() => orderSteps(report.requirements), [report.requirements]);
  const currentIndex = steps.length ? firstOpenStep(steps) : 0;
  const currentStep = report.isComplete ? null : steps[currentIndex];
  const desc = currentStep ? describeStep(currentStep, report.labeler) : null;
  const errors = report.issues.filter((i) => i.severity === 'error');

  // new task => hints start again from the beginning
  const taskKey = currentStep?.index ?? 'done';
  useEffect(() => {
    setHintLevel(0);
    setHint(null);
    setHighlight(NO_HIGHLIGHT);
  }, [taskKey]);

  const completedOnce = useRef(false);
  useEffect(() => {
    if (report.isComplete && !completedOnce.current) {
      completedOnce.current = true;
      onSaveProgress && onSaveProgress({ components, wires }, { isComplete: true });
      setSnapshot({ components, wires });
    }
    if (!report.isComplete) completedOnce.current = false;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [report.isComplete]);

  // ---------- history ----------
  const pushHistory = useCallback(
    (c, w) => {
      setHistory((prev) => [...prev.slice(0, historyIndex + 1), { components: c, wires: w }]);
      setHistoryIndex((i) => i + 1);
    },
    [historyIndex]
  );
  const restoreHistory = (i) => {
    const s = history[i];
    if (!s) return;
    setComponents(s.components);
    setWires(s.wires);
    setHistoryIndex(i);
    setSelectedItem(null);
    setActivePin(null);
    setFeedback(null);
  };
  const handleUndo = () => historyIndex > 0 && restoreHistory(historyIndex - 1);
  const handleRedo = () => historyIndex < history.length - 1 && restoreHistory(historyIndex + 1);

  // ---------- geometry ----------
  const compById = useMemo(() => Object.fromEntries(components.map((c) => [c.id, c])), [components]);
  const pinPos = useCallback(
    (componentId, pinId) => {
      const c = compById[componentId];
      return c ? getPinPosition(c, componentLibrary[c.type], pinId) : null;
    },
    [compById]
  );
  const getSvgCoordinates = useCallback(
    (e) => {
      if (!svgRef.current) return { x: 0, y: 0 };
      const r = svgRef.current.getBoundingClientRect();
      return { x: viewBox.x + (e.clientX - r.left) * (viewBox.w / (r.width || 1)), y: viewBox.y + (e.clientY - r.top) * (viewBox.h / (r.height || 1)) };
    },
    [viewBox]
  );

  // ---------- wiring ----------
  const completeWire = (from, to) => {
    const same = (a, b) => a.componentId === b.componentId && a.pinId === b.pinId;
    if (same(from, to)) return;
    if (wires.some((w) => (same(w.from, from) && same(w.to, to)) || (same(w.to, from) && same(w.from, to)))) {
      setFeedback({ tone: 'warn', text: 'Those two pins are already connected.' });
      return;
    }
    const wire = { id: `wire-${Date.now()}-${wires.length}`, from: { ...from }, to: { ...to }, wireColor };
    const next = [...wires, wire];
    setWires(next);
    pushHistory(components, next);

    // immediate feedback for this one wire
    const cfg = circuitConfig || emptyConfig;
    const after = validateCircuit(cfg, components, next, componentLibrary);
    const mine = after.issues.filter((i) => (i.wireIds || []).includes(wire.id));
    const bad = mine.find((i) => i.severity === 'error');
    const warn = mine.find((i) => i.severity === 'warning');
    if (bad) {
      setFeedback({ tone: 'error', text: studentMessage(bad, after.labeler), wireId: wire.id });
    } else if (warn) {
      setFeedback({ tone: 'warn', text: studentMessage(warn, after.labeler), wireId: wire.id });
    } else if (after.summary.correct > report.summary.correct) {
      if (after.isComplete) {
        setFeedback({ tone: 'success', text: 'Correct! That was the last connection. Your circuit is complete. Start the simulation on the right.' });
      } else {
        const nextStep = orderSteps(after.requirements)[firstOpenStep(orderSteps(after.requirements))];
        const nd = describeStep(nextStep, after.labeler);
        setFeedback({ tone: 'success', text: `Correct! ${after.labeler.pin(from.componentId, from.pinId)} is connected. Next task: connect the ${nd.fromName} ${nd.from.pinId} pin.` });
      }
    } else {
      setFeedback({ tone: 'info', text: 'Wire placed.' });
    }
    setHighlight(NO_HIGHLIGHT);
  };

  const handlePinClick = (componentId, pinId) => {
    if (!activePin) {
      setActivePin({ componentId, pinId });
      return;
    }
    if (activePin.componentId === componentId && activePin.pinId === pinId) {
      setActivePin(null);
      return;
    }
    completeWire(activePin, { componentId, pinId });
    setActivePin(null);
  };

  // drag from a pin to another pin
  const handlePinPress = (e, componentId, pinId) => {
    pressRef.current = { componentId, pinId, x: e.clientX, y: e.clientY };
    wiringByDrag.current = false;
  };

  // ---------- pointer handling ----------
  const handleCanvasPointerDown = (e) => {
    if (e.target === svgRef.current || e.target.id === 'canvas-grid-bg') {
      setSelectedItem(null);
      setActivePin(null);
      setIsPanning(true);
      setPanStart({ x: e.clientX, y: e.clientY });
    }
  };

  const handlePointerMove = (e) => {
    const coords = getSvgCoordinates(e);
    setMousePos(coords);
    const press = pressRef.current;
    if (press && !wiringByDrag.current && Math.hypot(e.clientX - press.x, e.clientY - press.y) > DRAG_THRESHOLD) {
      wiringByDrag.current = true;
      setActivePin({ componentId: press.componentId, pinId: press.pinId });
    }
    if (draggingCompId) {
      const nx = Math.round((coords.x - dragOffset.x) / 10) * 10;
      const ny = Math.round((coords.y - dragOffset.y) / 10) * 10;
      setComponents((prev) => prev.map((c) => (c.id === draggingCompId ? { ...c, x: nx, y: ny } : c)));
    } else if (isPanning && svgRef.current) {
      const dx = (e.clientX - panStart.x) * (viewBox.w / svgRef.current.clientWidth);
      const dy = (e.clientY - panStart.y) * (viewBox.h / svgRef.current.clientHeight);
      setViewBox((p) => ({ ...p, x: p.x - dx, y: p.y - dy }));
      setPanStart({ x: e.clientX, y: e.clientY });
    }
  };

  const handlePointerUp = (e) => {
    if (wiringByDrag.current && activePin) {
      const el = typeof document.elementFromPoint === 'function' ? document.elementFromPoint(e.clientX, e.clientY) : null;
      const target = el?.closest?.('[data-pin]')?.getAttribute('data-pin');
      if (target) {
        const [componentId, pinId] = target.split(':');
        completeWire(activePin, { componentId, pinId });
        setActivePin(null);
      }
    }
    pressRef.current = null;
    wiringByDrag.current = false;
    if (draggingCompId) {
      pushHistory(components, wires);
      setDraggingCompId(null);
    }
    if (isPanning) setIsPanning(false);
  };

  const handleComponentDragStart = (e, compId) => {
    const c = compById[compId];
    if (!c) return;
    const coords = getSvgCoordinates(e);
    svgRef.current?.setPointerCapture?.(e.pointerId);
    setDraggingCompId(compId);
    setDragOffset({ x: coords.x - c.x, y: coords.y - c.y });
    setSelectedItem({ type: 'component', data: c });
  };

  // ---------- editing ----------
  const removeWire = (id) => {
    const next = wires.filter((w) => w.id !== id);
    setWires(next);
    pushHistory(components, next);
    setSelectedItem(null);
    setFeedback({ tone: 'info', text: 'Wire removed. Try the connection again.' });
  };

  const handleDeleteSelected = () => {
    if (!selectedItem) return;
    if (selectedItem.type === 'wire') {
      removeWire(selectedItem.data.id);
      return;
    }
    const id = selectedItem.data.id;
    const nc = components.filter((c) => c.id !== id);
    const nw = wires.filter((w) => w.from.componentId !== id && w.to.componentId !== id);
    setComponents(nc);
    setWires(nw);
    pushHistory(nc, nw);
    setSelectedItem(null);
  };

  const handleRotate = () => {
    if (selectedItem?.type !== 'component') return;
    const id = selectedItem.data.id;
    const next = components.map((c) => (c.id === id ? { ...c, rotation: (((c.rotation || 0) + 90) % 360) } : c));
    setComponents(next);
    pushHistory(next, wires);
    setSelectedItem({ type: 'component', data: next.find((c) => c.id === id) });
  };

  const handleReset = () => {
    if (wires.length && !window.confirm('Start over? All your wires will be removed.')) return;
    setComponents(initialComponents);
    setWires([]);
    pushHistory(initialComponents, []);
    setSelectedItem(null);
    setActivePin(null);
    setViewBox(HOME);
    setFeedback(null);
    setHighlight(NO_HIGHLIGHT);
    setHint(null);
    setHintLevel(0);
  };

  const handleClear = () => {
    if ((components.length || wires.length) && !window.confirm('Clear the whole workspace? Every part and wire will be removed.')) return;
    setComponents([]);
    setWires([]);
    pushHistory([], []);
    setSelectedItem(null);
    setActivePin(null);
    setFeedback(null);
  };

  const handleSave = () => {
    onSaveProgress && onSaveProgress({ components, wires }, { isComplete: report.isComplete });
    setSnapshot({ components, wires });
    setFeedback({ tone: 'info', text: 'Circuit saved.' });
  };
  const handleLoad = () => {
    if (!usableSnapshot(snapshot)) return;
    setComponents(snapshot.components);
    setWires(snapshot.wires);
    pushHistory(snapshot.components, snapshot.wires);
    setSelectedItem(null);
    setActivePin(null);
  };

  const handleZoom = (f) =>
    setViewBox((p) => {
      const w = p.w * f;
      const h = p.h * f;
      return { x: p.x + (p.w - w) / 2, y: p.y + (p.h - h) / 2, w, h };
    });

  // ---------- hint and check ----------
  const handleHint = () => {
    if (!currentStep) return;
    const level = Math.min(hintLevel + 1, 3);
    const h = getHint(currentStep, level, report.labeler);
    setHintLevel(level);
    setHint(h);
    setHighlight(h.highlight);
  };

  const handleCheck = () => {
    if (report.isComplete) {
      setFeedback({ tone: 'success', text: 'All connections are correct. You can start the simulation.' });
      return;
    }
    if (errors.length) {
      setFeedback({ tone: 'error', text: studentMessage(errors[0], report.labeler) });
      return;
    }
    if (!currentStep) return;
    setFeedback({
      tone: 'info',
      text: `Not connected yet: the ${desc.fromName} ${desc.from.pinId} pin. ${report.summary.correct} of ${report.summary.total} connections are correct so far. Press Hint if you are stuck.`,
    });
  };

  // ---------- keyboard ----------
  useEffect(() => {
    const onKey = (e) => {
      const tag = (e.target?.tagName || '').toLowerCase();
      if (tag === 'input' || tag === 'textarea' || tag === 'select') return;
      const k = e.key.toLowerCase();
      if ((e.ctrlKey || e.metaKey) && k === 'z') { e.preventDefault(); handleUndo(); }
      else if ((e.ctrlKey || e.metaKey) && k === 'y') { e.preventDefault(); handleRedo(); }
      else if (e.key === 'Delete' || e.key === 'Backspace') { if (selectedItem) { e.preventDefault(); handleDeleteSelected(); } }
      else if (k === 'r' && !e.ctrlKey && !e.metaKey) handleRotate();
      else if (e.key === 'Escape') setActivePin(null);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  });

  // ---------- render helpers ----------
  const hlPins = useMemo(() => {
    const m = {};
    highlight.pins.forEach((p) => { (m[p.componentId] ||= {})[p.pinId] = p.role; });
    return m;
  }, [highlight]);
  const gFrom = highlight.path ? highlight.pins.find((p) => p.role === 'from') : null;
  const gTo = highlight.path ? highlight.pins.find((p) => p.role === 'to') : null;
  const gA = gFrom && pinPos(gFrom.componentId, gFrom.pinId);
  const gB = gTo && pinPos(gTo.componentId, gTo.pinId);

  const hoverInfo = hoverPin
    ? `${report.labeler.component(hoverPin.componentId)} \u00b7 ${hoverPin.pin.id}${hoverPin.pin.name && hoverPin.pin.name !== hoverPin.pin.id ? ` (${hoverPin.pin.name})` : ''}`
    : null;

  const fb = feedback && TONE[feedback.tone];
  const selectedWireWrong = selectedItem?.type === 'wire' && report.wireStatus[selectedItem.data.id] === 'wrong';
  const madeConnections = steps.filter((s) => s.status === 'correct');
  const total = report.summary.total;

  return (
    <div className="grid grid-cols-1 xl:grid-cols-[minmax(0,1fr)_390px] gap-4 w-full items-start">
      {/* ================= LEFT: circuit board ================= */}
      <section className="flex flex-col gap-3 min-w-0" aria-label="Circuit board">
        <CircuitToolbar
          onUndo={handleUndo} onRedo={handleRedo} canUndo={historyIndex > 0} canRedo={historyIndex < history.length - 1}
          onDeleteSelected={handleDeleteSelected} hasSelection={!!selectedItem} onRotate={handleRotate}
          onReset={handleReset} onClear={handleClear}
          onZoomIn={() => handleZoom(0.85)} onZoomOut={() => handleZoom(1.15)} onZoomReset={() => setViewBox(HOME)}
          onSave={handleSave} onLoad={handleLoad} canLoad={usableSnapshot(snapshot)}
          onReference={() => setReferenceOpen(true)} canReference={report.isComplete}
          wireColor={wireColor} setWireColor={setWireColor}
        />

        {/* light electronics-lab canvas */}
        <div className="relative rounded-2xl border border-slate-300 bg-slate-50 shadow-inner overflow-hidden aspect-[3/2] min-h-[320px]">
          {activePin && (
            <div className="absolute top-3 left-1/2 -translate-x-1/2 z-20 px-4 py-1.5 bg-cyan-600 text-white text-xs font-mono rounded-full shadow-lg">
              Wiring from <b>{report.labeler.pin(activePin.componentId, activePin.pinId)}</b>: click or drop on the destination pin (Esc cancels)
            </div>
          )}
          {hoverInfo && !activePin && (
            <div className="absolute bottom-3 left-3 z-20 px-3 py-1 bg-slate-900/85 text-cyan-100 text-[11px] font-mono rounded-lg pointer-events-none">{hoverInfo}</div>
          )}

          <svg
            ref={svgRef}
            viewBox={`${viewBox.x} ${viewBox.y} ${viewBox.w} ${viewBox.h}`}
            onPointerDown={handleCanvasPointerDown}
            onPointerMove={handlePointerMove}
            onPointerUp={handlePointerUp}
            onPointerCancel={handlePointerUp}
            className="absolute inset-0 w-full h-full cursor-default select-none"
            style={{ touchAction: 'none' }}
            role="application"
            aria-label="Circuit workspace"
          >
            <defs>
              <pattern id="circuit-grid" width="20" height="20" patternUnits="userSpaceOnUse">
                <path d="M 20 0 L 0 0 0 20" fill="none" stroke="#E2E8F0" strokeWidth="0.8" />
                <circle cx="0" cy="0" r="1.1" fill="#CBD5E1" />
              </pattern>
            </defs>
            <rect id="canvas-grid-bg" x={viewBox.x - 1000} y={viewBox.y - 1000} width={viewBox.w + 2000} height={viewBox.h + 2000} fill="#F8FAFC" />
            <rect x={viewBox.x - 1000} y={viewBox.y - 1000} width={viewBox.w + 2000} height={viewBox.h + 2000} fill="url(#circuit-grid)" pointerEvents="none" />

            {wires.map((w) => (
              <Wire
                key={w.id}
                wire={w}
                startPos={pinPos(w.from.componentId, w.from.pinId)}
                endPos={pinPos(w.to.componentId, w.to.pinId)}
                isSelected={selectedItem?.type === 'wire' && selectedItem.data.id === w.id}
                status={report.wireStatus[w.id] || 'ok'}
                onClick={(x) => setSelectedItem({ type: 'wire', data: x })}
              />
            ))}

            {activePin && <Wire wire={{ wireColor }} startPos={pinPos(activePin.componentId, activePin.pinId)} endPos={mousePos} isAnimated />}

            {gA && gB && (
              <g className="pointer-events-none">
                <path d={`M ${gA.x} ${gA.y} L ${gB.x} ${gB.y}`} stroke="#F59E0B" strokeWidth="3" strokeDasharray="10 8" strokeLinecap="round" fill="none">
                  <animate attributeName="stroke-dashoffset" from="0" to="-36" dur="0.9s" repeatCount="indefinite" />
                </path>
                <circle r="5" fill="#FDE68A" stroke="#D97706" strokeWidth="2">
                  <animateMotion dur="1.6s" repeatCount="indefinite" path={`M ${gA.x} ${gA.y} L ${gB.x} ${gB.y}`} />
                </circle>
              </g>
            )}

            {components.map((c) => (
              <CircuitComponent
                key={c.id}
                component={c}
                def={componentLibrary[c.type]}
                label={report.labeler.component(c.id)}
                isSelected={selectedItem?.type === 'component' && selectedItem.data.id === c.id}
                activePin={activePin}
                highlighted={highlight.components.includes(c.id)}
                highlightedPins={hlPins[c.id] || {}}
                onSelect={(x) => setSelectedItem({ type: 'component', data: x })}
                onPointerDown={handleComponentDragStart}
                onPinPress={handlePinPress}
                onPinClick={handlePinClick}
                onPinHover={setHoverPin}
              />
            ))}
          </svg>
        </div>

        {/* task bar: progress, current task, hint, check */}
        <div className="rounded-2xl border border-white/10 bg-electric-navy/80 shadow-glass p-4 flex flex-col gap-3 text-white">
          <div className="flex items-center gap-3">
            <div className="font-mono text-sm font-bold whitespace-nowrap" data-testid="progress">
              Progress: {report.summary.correct}/{total}
            </div>
            <div className="flex-1 h-2.5 rounded-full bg-white/10 overflow-hidden" role="progressbar" aria-valuemin={0} aria-valuemax={total} aria-valuenow={report.summary.correct}>
              <div className="h-full bg-gradient-to-r from-cyan-400 to-emerald-400 transition-all duration-500" style={{ width: `${report.summary.percent}%` }} />
            </div>
            <div className="text-xs text-gray-300">{report.summary.percent}%</div>
          </div>

          {currentStep ? (
            <div className="rounded-xl border-2 border-sky-400/50 bg-sky-500/10 p-3">
              <div className="text-[10px] uppercase tracking-wider text-sky-300 mb-0.5">Current task</div>
              <div className="text-sm font-semibold" data-testid="current-task">
                Connect the {desc.fromName} <span className="font-mono text-cyan-300">{desc.from.pinId}</span> pin.
              </div>
              {currentStep.status === 'incorrect' && (
                <div className="text-xs text-red-300 mt-1">A wrong wire is attached to this connection. Remove the red wire, then try again.</div>
              )}
            </div>
          ) : (
            <div className="rounded-xl border-2 border-emerald-400/50 bg-emerald-500/10 p-3 text-sm font-semibold text-emerald-200">
              All connections are complete. Start the simulation on the right.
            </div>
          )}

          {hint && currentStep && (
            <div className="rounded-xl border border-amber-400/50 bg-amber-400/10 p-3 text-sm text-amber-100" role="status">
              <b>Hint {hint.level} of 3:</b> {hint.text}
            </div>
          )}

          {fb && (
            <div className={`rounded-xl border p-3 text-sm flex items-start gap-2 ${fb.cls}`} role="status" aria-live="polite" data-testid="feedback">
              <fb.Icon size={18} className="mt-0.5 flex-shrink-0" />
              <div className="flex-1">
                {feedback.text}
                {feedback.wireId && feedback.tone !== 'success' && wires.some((w) => w.id === feedback.wireId) && (
                  <button onClick={() => removeWire(feedback.wireId)} className="mt-2 flex items-center gap-1.5 px-3 py-1 rounded-lg bg-red-500/30 border border-red-300/50 text-red-50 text-xs font-semibold hover:bg-red-500/40">
                    <Trash2 size={12} /> Remove this wire
                  </button>
                )}
              </div>
            </div>
          )}

          {errors.length > 0 && !feedback?.wireId && (
            <ul className="space-y-1">
              {errors.map((i) => (
                <li key={i.id} className="text-xs text-red-200 bg-red-500/10 border border-red-500/30 rounded-lg px-2.5 py-1.5">{studentMessage(i, report.labeler)}</li>
              ))}
            </ul>
          )}

          <div className="flex flex-wrap gap-2">
            <button
              onClick={handleHint}
              disabled={!currentStep}
              className="px-5 py-2.5 rounded-xl bg-gradient-to-r from-amber-400 to-yellow-300 text-slate-900 font-bold text-sm flex items-center gap-2 shadow-lg hover:brightness-105 disabled:opacity-40 disabled:cursor-not-allowed"
            >
              <Lightbulb size={16} /> Hint{currentStep ? ` (${Math.min(hintLevel + 1, 3)}/3)` : ''}
            </button>
            <button
              onClick={handleCheck}
              className="px-5 py-2.5 rounded-xl bg-emerald-500/25 border border-emerald-400/60 text-emerald-100 font-bold text-sm flex items-center gap-2 hover:bg-emerald-500/35"
            >
              <CheckCircle2 size={16} /> Check Connection
            </button>
            {selectedItem?.type === 'wire' && (
              <button onClick={() => removeWire(selectedItem.data.id)} className={`px-4 py-2.5 rounded-xl border text-sm font-semibold flex items-center gap-2 ${selectedWireWrong ? 'bg-red-500/30 border-red-300/60 text-red-50' : 'bg-white/5 border-white/20 text-gray-200'} hover:bg-red-500/30`}>
                <Trash2 size={15} /> Remove selected wire
              </button>
            )}
          </div>

          <details className="group">
            <summary className="cursor-pointer text-xs text-gray-300 flex items-center gap-1 select-none">
              <ChevronDown size={14} className="transition-transform group-open:rotate-180" />
              Connections made ({madeConnections.length})
            </summary>
            <ul className="mt-2 space-y-1">
              {madeConnections.length === 0 && <li className="text-xs text-gray-500">None yet.</li>}
              {madeConnections.map((s) => (
                <li key={s.index} className="text-xs font-mono text-emerald-200 bg-emerald-500/10 rounded px-2 py-1">
                  {report.labeler.component(s.req.from.componentId)} {s.req.from.pinId} &rarr; {report.labeler.component(s.req.to.componentId)} {s.req.to.pinId}
                </li>
              ))}
            </ul>
          </details>

          <details className="group">
            <summary className="cursor-pointer text-xs text-gray-300 flex items-center gap-1 select-none">
              <ChevronDown size={14} className="transition-transform group-open:rotate-180" />
              Selected part or wire details
            </summary>
            <div className="mt-2">
              <ComponentInspector
                selectedItem={selectedItem?.data}
                selectedType={selectedItem?.type}
                componentDef={selectedItem?.type === 'component' ? componentLibrary[selectedItem.data.type] : null}
                wires={wires}
                onDelete={handleDeleteSelected}
              />
            </div>
          </details>
        </div>
      </section>

      {/* ================= RIGHT: simulation ================= */}
      <SimulationPanel circuitConfig={circuitConfig} components={components} wires={wires} report={report} />

      <Modal isOpen={referenceOpen} onClose={() => setReferenceOpen(false)} title={`Reference circuit: ${circuitConfig?.title || ''}`} size="full">
        <div className="h-[72vh]">
          <ReferenceDiagram circuitConfig={circuitConfig} />
        </div>
      </Modal>
    </div>
  );
}
