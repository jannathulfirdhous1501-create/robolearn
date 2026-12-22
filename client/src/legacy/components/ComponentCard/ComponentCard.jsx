import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { Eye, ArrowUpRight, Zap } from 'lucide-react';
import GlassCard from '../ui/GlassCard';
import Badge from '../ui/Badge';
import ComponentModal from './ComponentModal';
import Component3DViewer from './Component3DViewer';

export default function ComponentCard({ component }) {
  const [isModalOpen, setIsModalOpen] = useState(false);

  // Extract concise main function without verbose essay text
  const mainFunction = component.description
    ? component.description.split('.')[0] + '.'
    : 'Hardware component for robotics circuits.';

  return (
    <>
      <motion.div
        whileHover={{ y: -5, scale: 1.01 }}
        transition={{ duration: 0.2 }}
        className="h-full"
      >
        <GlassCard className="h-full flex flex-col justify-between overflow-hidden group hover:border-cyan-400/50 hover:shadow-neon-cyan transition-all duration-300">
          <div>
            {/* Interactive 3D Model Header */}
            <div className="relative mb-3">
              <Component3DViewer
                componentId={component.id}
                className="h-44 w-full"
                autoRotate={true}
              />
              <div className="absolute top-2 right-2 pointer-events-none">
                <Badge variant="cyan">{component.category}</Badge>
              </div>
            </div>

            {/* Component Name */}
            <h3 className="font-display font-bold text-base sm:text-lg text-white mb-1.5 group-hover:text-electric-cyan transition-colors">
              {component.name}
            </h3>

            {/* Main Function: Clean & Concise */}
            <p className="text-gray-300 text-xs leading-relaxed mb-3 line-clamp-2">
              {mainFunction}
            </p>
          </div>

          {/* Quick Action */}
          <div className="pt-2 border-t border-white/5 flex items-center justify-between">
            <button
              onClick={() => setIsModalOpen(true)}
              className="w-full py-2 px-3 rounded-lg bg-cyan-500/10 hover:bg-cyan-500/20 text-electric-cyan text-xs font-semibold flex items-center justify-center gap-1.5 transition-colors border border-cyan-500/30 group-hover:shadow-neon-cyan"
            >
              <Eye size={14} />
              <span>Inspect 3D & Specs</span>
              <ArrowUpRight size={14} />
            </button>
          </div>
        </GlassCard>
      </motion.div>

      {/* Modal with Large 3D Model & Essential Specs Only */}
      <ComponentModal
        component={component}
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
      />
    </>
  );
}
