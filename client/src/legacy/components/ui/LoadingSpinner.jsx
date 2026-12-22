import React from 'react';
import { motion } from 'framer-motion';

/**
 * LoadingSpinner — futuristic circuit-style rotating spinner.
 *
 * Props:
 *  - size   : "sm" | "md" | "lg" (default "md")
 *  - label  : optional text below spinner
 *  - className : extra wrapper classes
 */

const sizePx = { sm: 32, md: 56, lg: 88 };

export default function LoadingSpinner({ size = 'md', label, className = '' }) {
  const px = sizePx[size] || sizePx.md;
  const r = px / 2 - 4;
  const circumference = 2 * Math.PI * r;

  return (
    <div className={`flex flex-col items-center gap-3 ${className}`}>
      <div className="relative" style={{ width: px, height: px }}>
        {/* Outer rotating ring */}
        <motion.svg
          width={px}
          height={px}
          viewBox={`0 0 ${px} ${px}`}
          className="absolute inset-0"
          animate={{ rotate: 360 }}
          transition={{ duration: 2.2, repeat: Infinity, ease: 'linear' }}
        >
          {/* Track */}
          <circle
            cx={px / 2}
            cy={px / 2}
            r={r}
            fill="none"
            stroke="rgba(0,212,255,0.1)"
            strokeWidth={3}
          />
          {/* Animated arc */}
          <circle
            cx={px / 2}
            cy={px / 2}
            r={r}
            fill="none"
            stroke="url(#spinnerGrad)"
            strokeWidth={3}
            strokeLinecap="round"
            strokeDasharray={`${circumference * 0.3} ${circumference * 0.7}`}
          />
          <defs>
            <linearGradient id="spinnerGrad" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#0066FF" />
              <stop offset="50%" stopColor="#00D4FF" />
              <stop offset="100%" stopColor="#7B2FFF" />
            </linearGradient>
          </defs>
        </motion.svg>

        {/* Inner counter-rotating ring */}
        <motion.svg
          width={px}
          height={px}
          viewBox={`0 0 ${px} ${px}`}
          className="absolute inset-0"
          animate={{ rotate: -360 }}
          transition={{ duration: 3.5, repeat: Infinity, ease: 'linear' }}
        >
          <circle
            cx={px / 2}
            cy={px / 2}
            r={r - 7}
            fill="none"
            stroke="rgba(123,47,255,0.35)"
            strokeWidth={2}
            strokeDasharray="6 10"
          />
        </motion.svg>

        {/* Center dot pulse */}
        <motion.div
          className="absolute rounded-full bg-cyan-400"
          style={{
            width: 6,
            height: 6,
            top: '50%',
            left: '50%',
            marginTop: -3,
            marginLeft: -3,
          }}
          animate={{ scale: [1, 1.6, 1], opacity: [0.7, 1, 0.7] }}
          transition={{ duration: 1.5, repeat: Infinity, ease: 'easeInOut' }}
        />
      </div>

      {label && (
        <p className="text-xs text-gray-400 tracking-wide animate-pulse">{label}</p>
      )}
    </div>
  );
}
