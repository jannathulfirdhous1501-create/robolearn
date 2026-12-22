import React, { useEffect, useMemo, useRef, useState, useCallback } from 'react';
import { Play, Square, RotateCcw, Power, ChevronUp, ChevronDown, ChevronLeft, ChevronRight, Lock, AlertTriangle } from 'lucide-react';
import { createSimulator } from '../../simulation/simulator';
import { componentLibrary } from '../../data/circuitData';

const STATE_DOT = { ok: 'bg-emerald-400', off: 'bg-red-400', info: 'bg-slate-500' };

/**
 * Live simulation of the student's circuit. Everything shown here is computed
 * from the wires the student placed: power, signals, motors and sensors.
 */
export default function SimulationPanel({ circuitConfig, components, wires, report }) {
  const sim = useMemo(
    () => createSimulator({ config: circuitConfig, library: componentLibrary, components, wires }),
    // a new simulator only when the project changes; wiring changes go through setCircuit
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [circuitConfig]
  );
  const [snap, setSnap] = useState(() => sim.snapshot());
  const svgRef = useRef(null);
  const logRef = useRef(null);
  const [dragIdx, setDragIdx] = useState(null);
  const [showParts, setShowParts] = useState(true);
  const [hasRun, setHasRun] = useState(false);

  const refresh = useCallback(() => setSnap(sim.snapshot()), [sim]);

  // the simulation always follows the student's current wiring
  useEffect(() => {
    sim.setCircuit(components, wires);
    refresh();
  }, [sim, components, wires, refresh]);

  useEffect(() => {
    if (!snap.running) return undefined;
    let raf;
    let last = performance.now();
    const loop = (now) => {
      const dt = Math.min((now - last) / 1000, 0.05);
      last = now;
      sim.tick(dt);
      refresh();
      raf = requestAnimationFrame(loop);
    };
    raf = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(raf);
  }, [snap.running, sim, refresh]);

  useEffect(() => {
    if (logRef.current) logRef.current.scrollTop = logRef.current.scrollHeight;
  }, [snap.logs.length]);

  const unlocked = report.isComplete;
  const canStart = snap.supported && unlocked && !snap.running;

  const status = !snap.supported
    ? { text: 'Electrical status only', cls: 'bg-slate-500/20 text-slate-300' }
    : snap.running
    ? { text: 'Running', cls: 'bg-emerald-500/20 text-emerald-300' }
    : !unlocked
    ? { text: 'Locked: finish wiring', cls: 'bg-amber-500/20 text-amber-300' }
    : hasRun
    ? { text: 'Stopped', cls: 'bg-sky-500/20 text-sky-300' }
    : { text: 'Ready', cls: 'bg-emerald-500/20 text-emerald-300' };

  const toArena = (e) => {
    const r = svgRef.current.getBoundingClientRect();
    const a = snap.world.arena;
    return { x: ((e.clientX - r.left) / r.width) * a.w, y: ((e.clientY - r.top) / r.height) * a.h };
  };

  const onObstacleDown = (e, i) => {
    e.preventDefault();
    svgRef.current.setPointerCapture?.(e.pointerId);
    const p = toArena(e);
    const o = snap.world.obstacles[i];
    setDragIdx({ i, dx: p.x - o.x, dy: p.y - o.y });
  };
  const onSvgMove = (e) => {
    if (!dragIdx) return;
    const p = toArena(e);
    sim.moveObstacle(dragIdx.i, p.x - dragIdx.dx, p.y - dragIdx.dy);
    refresh();
  };

  const wheelColor = (r) => (r > 0.02 ? '#22C55E' : r < -0.02 ? '#EF4444' : '#94A3B8');
  const world = snap.world;
  const rb = world?.robot;

  const remote = (cmd) => {
    sim.setControl('command', cmd);
  };

  return (
    <aside className="flex flex-col gap-3 bg-electric-navy/80 border border-white/10 rounded-2xl p-3 shadow-glass text-white" aria-label="Simulation">
      <div className="flex items-center justify-between">
        <h3 className="font-display font-bold text-sm tracking-wide">SIMULATION</h3>
        <span className={`px-2.5 py-1 rounded-full text-[11px] font-semibold ${status.cls}`} data-testid="sim-status">{status.text}</span>
      </div>

      {/* Preview */}
      <div className="rounded-xl overflow-hidden border border-white/10 bg-slate-100 relative">
        {world ? (
          <svg
            ref={svgRef}
            viewBox={`0 0 ${world.arena.w} ${world.arena.h}`}
            className="w-full h-auto block touch-none select-none"
            onPointerMove={onSvgMove}
            onPointerUp={() => setDragIdx(null)}
            role="img"
            aria-label="Simulation preview"
          >
            <defs>
              <pattern id="sim-grid" width="20" height="20" patternUnits="userSpaceOnUse">
                <path d="M 20 0 L 0 0 0 20" fill="none" stroke="#E2E8F0" strokeWidth="0.5" />
              </pattern>
            </defs>
            <rect width={world.arena.w} height={world.arena.h} fill="#F8FAFC" />
            <rect width={world.arena.w} height={world.arena.h} fill="url(#sim-grid)" />
            <rect x="0.75" y="0.75" width={world.arena.w - 1.5} height={world.arena.h - 1.5} fill="none" stroke="#475569" strokeWidth="1.5" />

            {world.track && (
              <polyline
                points={[...world.track, world.track[0]].map((p) => `${p.x},${p.y}`).join(' ')}
                fill="none"
                stroke="#0F172A"
                strokeWidth="3.2"
                strokeLinejoin="round"
              />
            )}

            {world.obstacles.map((o, i) => (
              <g key={i} onPointerDown={(e) => onObstacleDown(e, i)} className="cursor-grab active:cursor-grabbing">
                <rect x={o.x} y={o.y} width={o.w} height={o.h} rx="2" fill="#94A3B8" stroke="#475569" strokeWidth="1" />
                <text x={o.x + o.w / 2} y={o.y + o.h / 2 + 2} fontSize="6" textAnchor="middle" fill="#1E293B" className="pointer-events-none">drag</text>
              </g>
            ))}

            {snap.beam && snap.supported && (
              <line x1={snap.beam.x1} y1={snap.beam.y1} x2={snap.beam.x2} y2={snap.beam.y2} stroke="#F59E0B" strokeWidth="1" strokeDasharray="3 2" opacity="0.9" />
            )}

            <g transform={`translate(${rb.x} ${rb.y}) rotate(${(rb.th * 180) / Math.PI})`}>
              <rect x="-9" y="-6.5" width="18" height="13" rx="3" fill="#0EA5E9" stroke="#0369A1" strokeWidth="1" />
              <rect x="-5" y="-9.5" width="10" height="3.2" rx="1" fill={wheelColor(snap.wheels.left)} />
              <rect x="-5" y="6.3" width="10" height="3.2" rx="1" fill={wheelColor(snap.wheels.right)} />
              <polygon points="9,0 4,-3.5 4,3.5" fill="#F8FAFC" />
            </g>

            {snap.irDots.map((d, i) => (
              <circle key={i} cx={d.x} cy={d.y} r="1.6" fill={!d.valid ? '#EF4444' : d.on ? '#22C55E' : '#F8FAFC'} stroke="#0F172A" strokeWidth="0.6" />
            ))}
          </svg>
        ) : (
          <div className="p-6 text-center text-slate-600 text-xs leading-relaxed">
            A behaviour preview for this project is not built yet. Power and wiring status below still come from your circuit.
          </div>
        )}
      </div>

      {/* Controls */}
      <div className="grid grid-cols-3 gap-2">
        <button
          onClick={() => { sim.start(); setHasRun(true); refresh(); }}
          disabled={!canStart}
          title={!snap.supported ? 'Behaviour simulation is not available for this project yet' : !unlocked ? 'Complete every connection first' : 'Start simulation'}
          className="px-2 py-2 rounded-lg bg-emerald-500/25 border border-emerald-400/50 text-emerald-200 text-xs font-bold flex items-center justify-center gap-1.5 hover:bg-emerald-500/35 disabled:opacity-35 disabled:cursor-not-allowed"
        >
          {unlocked || !snap.supported ? <Play size={13} fill="currentColor" /> : <Lock size={13} />} Start
        </button>
        <button
          onClick={() => { sim.stop(); refresh(); }}
          disabled={!snap.running}
          className="px-2 py-2 rounded-lg bg-red-500/20 border border-red-400/40 text-red-200 text-xs font-bold flex items-center justify-center gap-1.5 hover:bg-red-500/30 disabled:opacity-35 disabled:cursor-not-allowed"
        >
          <Square size={12} fill="currentColor" /> Stop
        </button>
        <button
          onClick={() => { sim.reset(); setHasRun(false); refresh(); }}
          className="px-2 py-2 rounded-lg bg-white/5 border border-white/15 text-gray-200 text-xs font-bold flex items-center justify-center gap-1.5 hover:bg-white/10"
        >
          <RotateCcw size={13} /> Reset
        </button>
      </div>

      {snap.supported && !unlocked && (
        <p className="text-[11px] text-amber-200/90 leading-snug flex gap-1.5">
          <Lock size={12} className="mt-0.5 flex-shrink-0" />
          Finish all {report.summary.total} connections to unlock the simulation ({report.summary.correct}/{report.summary.total} done).
        </p>
      )}
      {!snap.supported && (
        <p className="text-[11px] text-slate-300 leading-snug flex gap-1.5">
          <AlertTriangle size={12} className="mt-0.5 flex-shrink-0 text-amber-300" />
          Behaviour simulation is not available for this project yet. The part status below is still calculated from your wiring.
        </p>
      )}
      {snap.supported && snap.summary && <p className="text-[10px] text-slate-400 leading-snug">{snap.summary}</p>}

      {/* Interactive controls */}
      {snap.switches.length > 0 && (
        <div className="flex flex-wrap gap-2">
          {snap.switches.map((s) => (
            <button
              key={s.id}
              onClick={() => { sim.setSwitch(s.id, !s.on); refresh(); }}
              aria-pressed={s.on}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold flex items-center gap-1.5 border ${s.on ? 'bg-emerald-500/20 border-emerald-400/50 text-emerald-200' : 'bg-red-500/15 border-red-400/40 text-red-200'}`}
            >
              <Power size={13} /> Battery switch: {s.on ? 'ON' : 'OFF'}
            </button>
          ))}
        </div>
      )}

      {snap.controls.some((c) => c.type === 'dpad') && (
        <div className="p-2 rounded-lg bg-black/30 border border-white/10">
          <div className="text-[10px] uppercase tracking-wider text-gray-400 mb-1.5">Phone remote (hold a button)</div>
          <div className="grid grid-cols-3 gap-1.5 w-40 mx-auto">
            {[
              [null], ['F', ChevronUp, 'Forward'], [null],
              ['L', ChevronLeft, 'Left'], ['S', Square, 'Stop'], ['R', ChevronRight, 'Right'],
              [null], ['B', ChevronDown, 'Back'], [null],
            ].map(([cmd, Icon, label], i) =>
              cmd ? (
                <button
                  key={i}
                  aria-label={label}
                  onPointerDown={() => remote(cmd)}
                  onPointerUp={() => cmd !== 'S' && remote('S')}
                  onPointerLeave={() => cmd !== 'S' && remote('S')}
                  className="h-9 rounded-md bg-white/10 hover:bg-white/20 active:bg-cyan-500/40 flex items-center justify-center"
                >
                  <Icon size={16} />
                </button>
              ) : (
                <span key={i} />
              )
            )}
          </div>
        </div>
      )}

      {/* Live output */}
      <div>
        <div className="text-[10px] uppercase tracking-wider text-gray-400 mb-1">Live output</div>
        {snap.readings.length > 0 ? (
          <div className="grid grid-cols-2 gap-1.5">
            {snap.readings.map((r) => (
              <div key={r.label} className={`rounded-lg px-2 py-1.5 border text-[11px] ${r.bad ? 'bg-red-500/10 border-red-500/30 text-red-200' : 'bg-white/5 border-white/10 text-gray-200'}`}>
                <div className="text-[9px] uppercase tracking-wide opacity-70">{r.label}</div>
                <div className="font-mono font-bold">{r.value}</div>
              </div>
            ))}
          </div>
        ) : (
          <p className="text-[11px] text-gray-500">Readings appear here when the simulation runs.</p>
        )}
        {snap.supported && (
          <div className="grid grid-cols-2 gap-1.5 mt-1.5">
            {[['Left motor', snap.wheels.left], ['Right motor', snap.wheels.right]].map(([name, v]) => (
              <div key={name} className="rounded-lg px-2 py-1.5 border border-white/10 bg-white/5 text-[11px]">
                <div className="text-[9px] uppercase tracking-wide opacity-70">{name}</div>
                <div className="font-mono font-bold">
                  {Math.abs(v) < 0.02 ? 'stopped' : `${v > 0 ? 'forward' : 'reverse'} ${Math.round(Math.abs(v) * 100)}%`}
                </div>
              </div>
            ))}
          </div>
        )}
        {snap.pins.length > 0 && (
          <div className="mt-1.5 flex flex-wrap gap-1">
            {snap.pins.map((p) => (
              <span key={p.pin} className="px-1.5 py-0.5 rounded bg-black/40 border border-white/10 text-[10px] font-mono text-cyan-200">
                {p.pin}: {p.value}
              </span>
            ))}
          </div>
        )}
      </div>

      <div ref={logRef} className="h-28 overflow-y-auto rounded-lg bg-black/60 border border-white/10 p-2 font-mono text-[10px] leading-relaxed" aria-label="Console output">
        {snap.logs.length === 0 && <span className="text-gray-600">Console output</span>}
        {snap.logs.map((l, i) => (
          <div key={i} className={l.tone === 'warn' ? 'text-amber-300' : 'text-emerald-200'}>
            <span className="text-gray-500">[{l.t.toFixed(1)}s]</span> {l.text}
          </div>
        ))}
      </div>

      {/* Part status */}
      <div>
        <button onClick={() => setShowParts((v) => !v)} className="w-full flex items-center justify-between text-[10px] uppercase tracking-wider text-gray-400 mb-1">
          <span>Part status ({snap.components.length})</span>
          {showParts ? <ChevronUp size={12} /> : <ChevronDown size={12} />}
        </button>
        {showParts && (
          <ul className="space-y-1 max-h-48 overflow-y-auto pr-1">
            {snap.components.map((c) => (
              <li key={c.id} className="flex items-start gap-2 text-[11px] bg-white/5 rounded px-2 py-1">
                <span className={`mt-1 w-2 h-2 rounded-full flex-shrink-0 ${STATE_DOT[c.state]}`} />
                <span className="leading-snug"><b className="text-gray-100">{c.label}</b> <span className="text-gray-400">{c.note}</span></span>
              </li>
            ))}
          </ul>
        )}
      </div>
    </aside>
  );
}
