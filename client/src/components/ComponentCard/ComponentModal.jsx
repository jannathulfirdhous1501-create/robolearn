import React from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, Cpu, Zap, Activity, Layers, RotateCw } from 'lucide-react';
import Badge from '../ui/Badge';
import Button from '../ui/Button';
import Component3DViewer from './Component3DViewer';

export default function ComponentModal({ component, isOpen, onClose }) {
  if (!isOpen || !component) return null;

  // Extract clean, essential main function (single crisp statement)
  const mainFunction = component.description
    ? component.description.split('.')[0] + '.'
    : 'Essential electronic module for robotic control and sensing.';

  return (
    <AnimatePresence>
      <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4">
        {/* Backdrop */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={onClose}
          className="absolute inset-0 bg-black/85 backdrop-blur-md"
        />

        {/* Modal Dialog */}
        <motion.div
          initial={{ opacity: 0, scale: 0.95, y: 15 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.95, y: 15 }}
          transition={{ type: 'spring', damping: 25, stiffness: 300 }}
          className="relative w-full max-w-2xl max-h-[92vh] overflow-y-auto bg-electric-navy/95 border border-cyan-500/30 rounded-2xl p-5 sm:p-7 shadow-neon-cyan text-white z-10"
        >
          {/* 1. Header: Component Name & Category */}
          <div className="flex items-start justify-between border-b border-white/10 pb-4 mb-5">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-cyan-500/10 border border-cyan-500/30 flex items-center justify-center text-electric-cyan">
                <Cpu size={22} />
              </div>
              <div>
                <div className="flex items-center gap-2">
                  <h2 className="font-display font-bold text-xl sm:text-2xl text-white">
                    {component.name}
                  </h2>
                  <Badge variant="cyan">{component.category}</Badge>
                </div>
                <p className="text-[11px] text-gray-400 font-mono">Module ID: {component.id}</p>
              </div>
            </div>

            <button
              onClick={onClose}
              className="p-1.5 rounded-lg bg-white/5 hover:bg-white/10 text-gray-400 hover:text-white transition-colors"
            >
              <X size={18} />
            </button>
          </div>

          <div className="space-y-5">
            {/* 2. Interactive 3D Model with 360 Rotation & Zoom */}
            <div>
              <div className="flex items-center justify-between text-xs text-gray-400 font-mono mb-1.5">
                <span className="flex items-center gap-1.5 text-cyan-300">
                  <RotateCw size={13} className="animate-spin-slow" />
                  <span>Interactive 3D Hardware Inspection</span>
                </span>
                <span className="text-[10px] text-gray-500">Rotate • Zoom • Inspect</span>
              </div>
              <Component3DViewer
                componentId={component.id}
                className="h-64 sm:h-72 w-full border border-cyan-500/20"
                autoRotate={false}
              />
            </div>

            {/* 3. Main Function (Clean & Concise) */}
            <div className="p-3.5 rounded-xl bg-white/5 border border-white/5">
              <span className="text-[10px] font-mono uppercase tracking-wider text-electric-cyan block mb-1">
                Main Function
              </span>
              <p className="text-gray-200 text-xs sm:text-sm leading-relaxed">
                {mainFunction}
              </p>
            </div>

            {/* 4. Important Technical Specifications */}
            {component.specifications && Object.keys(component.specifications).length > 0 && (
              <div>
                <span className="text-[10px] font-mono uppercase tracking-wider text-yellow-400 block mb-2 flex items-center gap-1">
                  <Layers size={13} />
                  <span>Important Technical Specifications</span>
                </span>
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                  {Object.entries(component.specifications).slice(0, 6).map(([key, val]) => (
                    <div
                      key={key}
                      className="p-2.5 rounded-lg bg-black/40 border border-white/5 flex flex-col justify-center"
                    >
                      <span className="text-[10px] text-gray-400 font-mono truncate">
                        {key.replace(/([A-Z])/g, ' $1').toUpperCase()}
                      </span>
                      <span className="text-xs font-semibold text-white truncate mt-0.5">
                        {String(val)}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* 5. Pin Details */}
            {component.pinInfo && component.pinInfo.length > 0 && (
              <div>
                <span className="text-[10px] font-mono uppercase tracking-wider text-neon-green block mb-2 flex items-center gap-1">
                  <Zap size={13} />
                  <span>Pin Details & Wiring Mapping</span>
                </span>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 max-h-48 overflow-y-auto pr-1 custom-scrollbar">
                  {component.pinInfo.map((pin, i) => (
                    <div
                      key={i}
                      className="p-2 rounded-lg bg-black/30 border border-white/5 flex items-start gap-2"
                    >
                      <span className="px-1.5 py-0.5 rounded bg-cyan-500/15 border border-cyan-500/30 font-mono text-[10px] font-bold text-cyan-300 shrink-0">
                        {pin.name}
                      </span>
                      <span className="text-[11px] text-gray-300 leading-tight">
                        {pin.description}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* Footer Action */}
          <div className="mt-6 pt-4 border-t border-white/10 flex justify-end">
            <Button variant="primary" size="sm" onClick={onClose}>
              Done Inspecting
            </Button>
          </div>
        </motion.div>
      </div>
    </AnimatePresence>
  );
}
