import React from 'react';
import { Undo2, Redo2, Trash2, RotateCcw, RotateCw, Eraser, ZoomIn, ZoomOut, Maximize2, Save, FolderOpen, Palette, BookOpen } from 'lucide-react';

const WIRE_COLORS = [
  { id: 'red', name: 'Red wire', color: '#EF4444' },
  { id: 'black', name: 'Black wire', color: '#1F2937' },
  { id: 'blue', name: 'Blue wire', color: '#3B82F6' },
  { id: 'green', name: 'Green wire', color: '#10B981' },
  { id: 'yellow', name: 'Yellow wire', color: '#F59E0B' },
  { id: 'purple', name: 'Purple wire', color: '#8B5CF6' },
  { id: 'orange', name: 'Orange wire', color: '#F97316' },
  { id: 'white', name: 'White wire', color: '#F3F4F6' },
];

const iconBtn = 'p-2 rounded-lg bg-white/5 hover:bg-white/10 disabled:opacity-30 disabled:cursor-not-allowed transition-colors text-gray-300';

export default function CircuitToolbar({
  onUndo, onRedo, canUndo, canRedo,
  onDeleteSelected, hasSelection, onRotate, onReset, onClear,
  onZoomIn, onZoomOut, onZoomReset,
  onSave, onLoad, canLoad = false,
  onReference, canReference = false,
  wireColor, setWireColor,
}) {
  return (
    <div className="bg-electric-navy/90 backdrop-blur-md border border-white/10 rounded-xl px-3 py-2 flex flex-wrap items-center justify-between gap-2 text-white shadow-glass">
      <div className="flex items-center gap-1">
        <button onClick={onUndo} disabled={!canUndo} title="Undo (Ctrl+Z)" aria-label="Undo" className={iconBtn}><Undo2 size={16} /></button>
        <button onClick={onRedo} disabled={!canRedo} title="Redo (Ctrl+Y)" aria-label="Redo" className={iconBtn}><Redo2 size={16} /></button>
        <div className="w-px h-6 bg-white/10 mx-1" />
        <button onClick={onRotate} disabled={!hasSelection} title="Rotate selected part (R)" aria-label="Rotate" className={iconBtn}><RotateCw size={16} /></button>
        <button onClick={onDeleteSelected} disabled={!hasSelection} title="Remove selected wire or part (Delete)" aria-label="Remove selected" className="p-2 rounded-lg bg-red-500/10 hover:bg-red-500/20 text-red-400 disabled:opacity-30 disabled:cursor-not-allowed transition-colors"><Trash2 size={16} /></button>
        <button onClick={onReset} title="Start over: remove all wires" aria-label="Reset circuit" className={iconBtn}><RotateCcw size={16} /></button>
        <button onClick={onClear} title="Clear workspace" aria-label="Clear workspace" className={iconBtn}><Eraser size={16} /></button>
      </div>

      <div className="flex items-center gap-2 bg-black/40 px-3 py-1.5 rounded-lg border border-white/5">
        <Palette size={14} className="text-gray-400" />
        <div className="flex items-center gap-1.5">
          {WIRE_COLORS.map((c) => (
            <button
              key={c.id}
              onClick={() => setWireColor(c.id)}
              title={c.name}
              aria-label={c.name}
              aria-pressed={wireColor === c.id}
              className={`w-5 h-5 rounded-full border border-white/30 transition-transform ${wireColor === c.id ? 'scale-125 ring-2 ring-cyan-400 ring-offset-2 ring-offset-black' : 'hover:scale-110 opacity-75 hover:opacity-100'}`}
              style={{ backgroundColor: c.color }}
            />
          ))}
        </div>
      </div>

      <div className="flex items-center gap-1">
        <button onClick={onZoomOut} title="Zoom out" aria-label="Zoom out" className={iconBtn}><ZoomOut size={16} /></button>
        <button onClick={onZoomReset} title="Reset view" aria-label="Reset view" className={iconBtn}><Maximize2 size={16} /></button>
        <button onClick={onZoomIn} title="Zoom in" aria-label="Zoom in" className={iconBtn}><ZoomIn size={16} /></button>
        <div className="w-px h-6 bg-white/10 mx-1" />
        <button onClick={onSave} title="Save circuit" aria-label="Save circuit" className={iconBtn}><Save size={16} /></button>
        <button onClick={onLoad} disabled={!canLoad} title="Load saved circuit" aria-label="Load saved circuit" className={iconBtn}><FolderOpen size={16} /></button>
        {canReference && (
          <button onClick={onReference} title="Compare with the reference circuit" className="ml-1 px-2.5 py-1.5 rounded-lg bg-cyan-500/15 border border-cyan-400/40 text-cyan-200 text-xs font-semibold flex items-center gap-1.5 hover:bg-cyan-500/25">
            <BookOpen size={14} /> Reference
          </button>
        )}
      </div>
    </div>
  );
}
