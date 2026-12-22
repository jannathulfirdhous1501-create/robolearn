import React from 'react';
import { Info, Trash2, Cpu, Zap, Activity } from 'lucide-react';

export default function ComponentInspector({
  selectedItem,
  selectedType, // 'component' | 'wire' | null
  componentDef,
  wires = [],
  onDelete,
}) {
  if (!selectedItem) {
    return (
      <div className="w-full bg-electric-navy/90 backdrop-blur-md border border-white/10 rounded-xl p-4 flex flex-col items-center justify-center text-center shadow-glass h-full">
        <div className="w-12 h-12 rounded-xl bg-white/5 border border-white/10 flex items-center justify-center text-gray-500 mb-3">
          <Info size={20} />
        </div>
        <h4 className="text-xs font-semibold text-gray-300 mb-1">Inspector Panel</h4>
        <p className="text-[11px] text-gray-500 leading-relaxed">
          Select any component on the canvas or click a wire connection to inspect its pin mapping and properties.
        </p>
      </div>
    );
  }

  if (selectedType === 'wire') {
    return (
      <div className="w-full bg-electric-navy/90 backdrop-blur-md border border-white/10 rounded-xl p-4 flex flex-col justify-between shadow-glass h-full">
        <div>
          <div className="flex items-center gap-2 mb-3 pb-2 border-b border-white/10">
            <Zap size={18} className="text-yellow-400" />
            <h3 className="font-display font-bold text-sm text-white">Wire Connection</h3>
          </div>

          <div className="space-y-3">
            <div className="p-3 rounded-lg bg-black/40 border border-white/5">
              <div className="text-[10px] text-gray-400 uppercase tracking-wider mb-1">Origin</div>
              <div className="font-mono text-xs text-cyan-300">
                {selectedItem.from?.componentId} &rarr; <span className="text-white font-bold">{selectedItem.from?.pinId}</span>
              </div>
            </div>

            <div className="p-3 rounded-lg bg-black/40 border border-white/5">
              <div className="text-[10px] text-gray-400 uppercase tracking-wider mb-1">Destination</div>
              <div className="font-mono text-xs text-cyan-300">
                {selectedItem.to?.componentId} &rarr; <span className="text-white font-bold">{selectedItem.to?.pinId}</span>
              </div>
            </div>

            {selectedItem.label && (
              <div className="text-xs text-gray-400">
                <span className="text-gray-500">Signal:</span> {selectedItem.label}
              </div>
            )}
          </div>
        </div>

        <button
          onClick={onDelete}
          className="w-full mt-4 py-2 px-3 rounded-lg bg-red-500/15 hover:bg-red-500/25 text-red-400 border border-red-500/30 text-xs font-semibold flex items-center justify-center gap-1.5 transition-colors"
        >
          <Trash2 size={14} />
          <span>Remove Wire</span>
        </button>
      </div>
    );
  }

  // Component Selected
  const pins = componentDef?.pins || [];
  const connectedWires = wires.filter(
    (w) =>
      w.from?.componentId === selectedItem.id ||
      w.to?.componentId === selectedItem.id
  );

  return (
    <div className="w-full bg-electric-navy/90 backdrop-blur-md border border-white/10 rounded-xl p-4 flex flex-col justify-between shadow-glass h-full overflow-hidden">
      <div className="overflow-y-auto pr-1 custom-scrollbar">
        <div className="flex items-center gap-3 mb-3 pb-2 border-b border-white/10">
          {componentDef?.image ? (
            <img
              src={componentDef.image}
              alt={componentDef.name}
              className="w-9 h-9 object-contain flex-shrink-0"
              style={{ objectFit: 'contain' }}
            />
          ) : (
            <Cpu size={18} className="text-electric-cyan" />
          )}
          <div className="min-w-0">
            <h3 className="font-display font-bold text-sm text-white truncate">
              {componentDef?.name || selectedItem.id}
            </h3>
            <span className="text-[10px] font-mono text-gray-400">{selectedItem.id}</span>
          </div>
        </div>

        <p className="text-[11px] text-gray-400 leading-relaxed mb-4">
          {componentDef?.description}
        </p>

        {/* Pinout Connection Status */}
        <div className="mb-4">
          <div className="text-[11px] font-semibold text-gray-300 uppercase tracking-wider mb-2 flex items-center gap-1">
            <Activity size={12} className="text-neon-green" />
            <span>Pins ({pins.length})</span>
          </div>

          <div className="space-y-1.5 max-h-48 overflow-y-auto pr-1 custom-scrollbar">
            {pins.map((pin) => {
              const isConnected = connectedWires.some(
                (w) =>
                  (w.from?.componentId === selectedItem.id && w.from?.pinId === pin.id) ||
                  (w.to?.componentId === selectedItem.id && w.to?.pinId === pin.id)
              );

              return (
                <div
                  key={pin.id}
                  className="flex items-center justify-between p-1.5 rounded bg-black/30 border border-white/5 text-[10px]"
                >
                  <span className="font-mono text-gray-300">{pin.id}</span>
                  <span
                    className={`px-1.5 py-0.5 rounded text-[9px] font-bold ${
                      isConnected
                        ? 'bg-emerald-500/20 text-emerald-300'
                        : 'bg-white/5 text-gray-500'
                    }`}
                  >
                    {isConnected ? 'WIRED' : 'OPEN'}
                  </span>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      <button
        onClick={onDelete}
        className="w-full mt-4 py-2 px-3 rounded-lg bg-red-500/15 hover:bg-red-500/25 text-red-400 border border-red-500/30 text-xs font-semibold flex items-center justify-center gap-1.5 transition-colors"
      >
        <Trash2 size={14} />
        <span>Delete Component</span>
      </button>
    </div>
  );
}
