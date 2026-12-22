import React from 'react';
import { motion } from 'framer-motion';

/**
 * ProgressBar — animated gradient progress bar with glow effect.
 *
 * Props:
 *  - value      : current progress (0–100)
 *  - showLabel  : show percentage text (default true)
 *  - height     : Tailwind height class (default "h-3")
 *  - className  : extra classes on wrapper
 *  - animate    : animate on mount (default true)
 *  - color      : "cyan" | "purple" | "green" (default "cyan")
 */

const colorMap = {
  cyan: {
    gradient: 'from-blue-600 via-cyan-400 to-cyan-300',
    glow: 'shadow-[0_0_12px_rgba(0,212,255,0.5)]',
    text: 'text-cyan-400',
  },
  purple: {
    gradient: 'from-purple-600 via-violet-500 to-fuchsia-400',
    glow: 'shadow-[0_0_12px_rgba(123,47,255,0.5)]',
    text: 'text-purple-400',
  },
  green: {
    gradient: 'from-emerald-600 via-green-400 to-lime-400',
    glow: 'shadow-[0_0_12px_rgba(0,255,128,0.4)]',
    text: 'text-green-400',
  },
};

export default function ProgressBar({
  value = 0,
  showLabel = true,
  height = 'h-3',
  className = '',
  animate = true,
  color = 'cyan',
}) {
  const clamped = Math.min(100, Math.max(0, value));
  const { gradient, glow, text } = colorMap[color] || colorMap.cyan;

  return (
    <div className={`w-full ${className}`}>
      {/* Label */}
      {showLabel && (
        <div className="flex justify-between mb-1.5">
          <span className="text-xs text-gray-400">Progress</span>
          <span className={`text-xs font-semibold ${text}`}>{Math.round(clamped)}%</span>
        </div>
      )}

      {/* Track */}
      <div
        className={`w-full ${height} rounded-full bg-white/5 overflow-hidden`}
      >
        {/* Fill */}
        <motion.div
          className={`${height} rounded-full bg-gradient-to-r ${gradient} ${glow}`}
          initial={animate ? { width: 0 } : { width: `${clamped}%` }}
          animate={{ width: `${clamped}%` }}
          transition={{ duration: 1, ease: 'easeOut' }}
        />
      </div>
    </div>
  );
}
