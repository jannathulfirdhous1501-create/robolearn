import React, { useEffect, useMemo, useRef, useState } from 'react';
import { ZoomIn, ZoomOut, Maximize, Minimize, RotateCcw, Download, ListOrdered, Image as ImageIcon, Cpu } from 'lucide-react';
import CircuitComponent from './CircuitComponent';
import Wire from './Wire';
import { componentLibrary } from '../../data/circuitData';
import { makeLabeler } from '../../engine/circuitEngine';
import { getPinPosition } from '../../engine/geometry';

const SWATCH = {
  red: '#EF4444', black: '#1F2937', blue: '#3B82F6', green: '#10B981',
  yellow: '#F59E0B', purple: '#8B5CF6', white: '#F3F4F6', orange: '#F97316',
};

/** Fit all components with some padding. */
function fitBox(components) {
  if (!components.length) return { x: 0, y: 0, w: 900, h: 600 };
  let minX = Infinity, minY = Infinity, maxX = -Infinity, maxY = -Infinity;
  components.forEach((c) => {
    const def = componentLibrary[c.type];
    const w = def?.width || 100;
    const h = def?.height || 80;
    minX = Math.min(minX, c.x);
    minY = Math.min(minY, c.y);
    maxX = Math.max(maxX, c.x + w);
    maxY = Math.max(maxY, c.y + h);
  });
  const pad = 50;
  return { x: minX - pad, y: minY - pad, w: maxX - minX + pad * 2, h: maxY - minY + pad * 2 + 20 };
}

/**
 * Reference circuit for one project.
 * "Wiring schematic" is generated from the same verified connection data the
 * builder, validator and Help assistant use, so it can never disagree with them.
 * "Project image" is the static picture, shown only when one exists.
 */
export default function ReferenceDiagram({ circuitConfig, compact = false }) {
  const components = circuitConfig?.initialComponents || [];
  const connections = circuitConfig?.requiredConnections || [];
  const imageSrc = circuitConfig?.referenceDiagram || null;

  const home = useMemo(() => fitBox(components), [components]);
  const [mode, setMode] = useState('schematic');
  const [box, setBox] = useState(home);
  const [showList, setShowList] = useState(!compact);
  const [fullscreen, setFullscreen] = useState(false);
  const [imgScale, setImgScale] = useState(1);
  const [pan, setPan] = useState(null);

  const wrapRef = useRef(null);
  const svgRef = useRef(null);
  const labeler = useMemo(() => makeLabeler(components, componentLibrary), [components]);
  const byId = useMemo(() => Object.fromEntries(components.map((c) => [c.id, c])), [components]);

  useEffect(() => setBox(home), [home]);
  useEffect(() => {
    const onFs = () => setFullscreen(document.fullscreenElement === wrapRef.current);
    document.addEventListener('fullscreenchange', onFs);
    return () => document.removeEventListener('fullscreenchange', onFs);
  }, []);

  // wheel zoom (needs a non-passive listener to stop the page scrolling)
  useEffect(() => {
    const el = svgRef.current;
    if (!el || mode !== 'schematic') return undefined;
    const onWheel = (e) => {
      e.preventDefault();
      zoom(e.deltaY > 0 ? 1.1 : 0.9);
    };
    el.addEventListener('wheel', onWheel, { passive: false });
    return () => el.removeEventListener('wheel', onWheel);
  });

  const zoom = (factor) => {
    if (mode === 'image') {
      setImgScale((s) => Math.min(4, Math.max(0.4, s / factor)));
      return;
    }
    setBox((b) => {
      const w = b.w * factor;
      const h = b.h * factor;
      return { x: b.x + (b.w - w) / 2, y: b.y + (b.h - h) / 2, w, h };
    });
  };

  const reset = () => {
    setBox(home);
    setImgScale(1);
  };

  const toggleFullscreen = () => {
    if (document.fullscreenElement) document.exitFullscreen?.();
    else wrapRef.current?.requestFullscreen?.();
  };

  const download = () => {
    if (mode === 'image' && imageSrc) {
      const a = document.createElement('a');
      a.href = imageSrc;
      a.download = `${circuitConfig.title || 'reference'}.png`.replace(/\s+/g, '-');
      a.click();
      return;
    }
    const svg = svgRef.current?.cloneNode(true);
    if (!svg) return;
    svg.setAttribute('xmlns', 'http://www.w3.org/2000/svg');
    svg.setAttribute('xmlns:xlink', 'http://www.w3.org/1999/xlink');
    svg.setAttribute('viewBox', `${home.x} ${home.y} ${home.w} ${home.h}`);
    svg.setAttribute('width', String(Math.round(home.w * 1.5)));
    svg.setAttribute('height', String(Math.round(home.h * 1.5)));
    svg.querySelectorAll('image').forEach((img) => {
      const href = img.getAttribute('href');
      if (href && href.startsWith('/')) img.setAttribute('href', `${window.location.origin}${href}`);
    });
    const bg = document.createElementNS('http://www.w3.org/2000/svg', 'rect');
    ['x', 'y'].forEach((k, i) => bg.setAttribute(k, String(i ? home.y : home.x)));
    bg.setAttribute('width', String(home.w));
    bg.setAttribute('height', String(home.h));
    bg.setAttribute('fill', '#F8FAFC');
    svg.insertBefore(bg, svg.firstChild);
    const blob = new Blob([new XMLSerializer().serializeToString(svg)], { type: 'image/svg+xml' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${(circuitConfig.title || 'reference-circuit').replace(/\s+/g, '-')}.svg`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const onPointerDown = (e) => {
    setPan({ x: e.clientX, y: e.clientY });
    e.currentTarget.setPointerCapture?.(e.pointerId);
  };
  const onPointerMove = (e) => {
    if (!pan || !svgRef.current) return;
    const r = svgRef.current.getBoundingClientRect();
    const dx = ((e.clientX - pan.x) * box.w) / r.width;
    const dy = ((e.clientY - pan.y) * box.h) / r.height;
    setBox((b) => ({ ...b, x: b.x - dx, y: b.y - dy }));
    setPan({ x: e.clientX, y: e.clientY });
  };

  const btn = 'p-1.5 rounded-md bg-white/5 hover:bg-white/10 text-gray-300 transition-colors';

  return (
    <div ref={wrapRef} className={`flex flex-col gap-2 w-full h-full min-h-0 ${fullscreen ? 'bg-electric-dark p-4' : ''}`}>
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-1 p-1 rounded-lg bg-black/40 border border-white/10">
          <button
            onClick={() => setMode('schematic')}
            className={`px-2.5 py-1 rounded-md text-[11px] font-semibold flex items-center gap-1 ${mode === 'schematic' ? 'bg-cyan-500/30 text-cyan-200' : 'text-gray-400 hover:text-white'}`}
          >
            <Cpu size={12} /> Wiring schematic
          </button>
          {imageSrc && (
            <button
              onClick={() => setMode('image')}
              className={`px-2.5 py-1 rounded-md text-[11px] font-semibold flex items-center gap-1 ${mode === 'image' ? 'bg-cyan-500/30 text-cyan-200' : 'text-gray-400 hover:text-white'}`}
            >
              <ImageIcon size={12} /> Project image
            </button>
          )}
        </div>

        <div className="flex items-center gap-1">
          <button onClick={() => zoom(1.2)} title="Zoom out" className={btn}><ZoomOut size={14} /></button>
          <button onClick={() => zoom(0.83)} title="Zoom in" className={btn}><ZoomIn size={14} /></button>
          <button onClick={reset} title="Reset zoom" className={btn}><RotateCcw size={14} /></button>
          <button onClick={toggleFullscreen} title={fullscreen ? 'Exit full screen' : 'Full screen'} className={btn}>
            {fullscreen ? <Minimize size={14} /> : <Maximize size={14} />}
          </button>
          <button onClick={download} title="Download diagram" className={btn}><Download size={14} /></button>
          <button onClick={() => setShowList((v) => !v)} title="Show wiring list" className={`${btn} ${showList ? 'text-cyan-300' : ''}`}>
            <ListOrdered size={14} />
          </button>
        </div>
      </div>

      <div className={`flex-1 min-h-0 flex gap-2 ${compact || fullscreen ? 'flex-col' : 'flex-col lg:flex-row'}`}>
        <div className="flex-1 min-h-[240px] rounded-lg bg-slate-50 border border-slate-300 overflow-hidden relative">
          {mode === 'image' && imageSrc ? (
            <div className="w-full h-full overflow-auto flex items-center justify-center p-3">
              <img
                src={imageSrc}
                alt={`${circuitConfig?.title || 'Project'} reference circuit`}
                style={{ transform: `scale(${imgScale})`, transformOrigin: 'center' }}
                className="max-w-full max-h-full object-contain bg-white rounded"
              />
            </div>
          ) : (
            <svg
              ref={svgRef}
              viewBox={`${box.x} ${box.y} ${box.w} ${box.h}`}
              className="w-full h-full cursor-grab active:cursor-grabbing select-none"
              style={{ touchAction: 'none' }}
              onPointerDown={onPointerDown}
              onPointerMove={onPointerMove}
              onPointerUp={() => setPan(null)}
              onPointerLeave={() => setPan(null)}
              role="img"
              aria-label={`${circuitConfig?.title || 'Project'} wiring schematic`}
            >
              {connections.map((r, i) => {
                const a = byId[r.from.componentId];
                const b = byId[r.to.componentId];
                const start = getPinPosition(a, componentLibrary[a?.type], r.from.pinId);
                const end = getPinPosition(b, componentLibrary[b?.type], r.to.pinId);
                return <Wire key={i} wire={{ wireColor: r.wireColor }} startPos={start} endPos={end} />;
              })}
              {components.map((c) => (
                <CircuitComponent key={c.id} component={c} def={componentLibrary[c.type]} label={labeler.component(c.id)} readOnly theme="light" />
              ))}
            </svg>
          )}
        </div>

        {showList && (
          <div className={`${compact || fullscreen ? 'max-h-48' : 'lg:w-72 max-h-[60vh]'} overflow-y-auto rounded-lg bg-black/40 border border-white/10 p-2 space-y-1`}>
            <div className="text-[10px] uppercase tracking-wider text-gray-400 px-1 pb-1">
              Exact connections ({connections.length})
            </div>
            {connections.map((r, i) => (
              <div key={i} className="flex items-start gap-2 text-[11px] px-1.5 py-1 rounded bg-white/5">
                <span className="mt-0.5 w-3 h-3 rounded-full flex-shrink-0 border border-white/30" style={{ background: SWATCH[r.wireColor] || '#3B82F6' }} title={`${r.wireColor} wire`} />
                <span className="text-gray-200 leading-snug">
                  <span className="font-mono text-cyan-300">{labeler.component(r.from.componentId)} {r.from.pinId}</span>
                  {' \u2192 '}
                  <span className="font-mono text-emerald-300">{labeler.component(r.to.componentId)} {r.to.pinId}</span>
                </span>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
