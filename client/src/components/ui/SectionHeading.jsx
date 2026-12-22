import React from 'react';
import { motion } from 'framer-motion';

/**
 * SectionHeading — reusable section title with gradient text,
 * subtitle, and decorative circuit line.
 *
 * Props:
 *  - title      : main heading text
 *  - subtitle   : optional description
 *  - align      : "left" | "center" (default "center")
 *  - className  : extra wrapper classes
 *  - tag        : optional small tag above the title
 */
export default function SectionHeading({
  title,
  subtitle,
  align = 'center',
  className = '',
  tag,
}) {
  const alignment = align === 'center' ? 'text-center items-center' : 'text-left items-start';

  return (
    <motion.div
      className={`flex flex-col gap-3 mb-12 ${alignment} ${className}`}
      initial={{ opacity: 0, y: 20 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: '-60px' }}
      transition={{ duration: 0.5 }}
    >
      {/* Optional tag */}
      {tag && (
        <span className="inline-block px-3 py-1 text-[10px] font-bold uppercase tracking-[0.2em] text-cyan-400 bg-cyan-500/10 border border-cyan-500/20 rounded-full">
          {tag}
        </span>
      )}

      {/* Title */}
      <h2 className="text-3xl md:text-4xl lg:text-5xl font-extrabold leading-tight">
        <span className="bg-gradient-to-r from-blue-400 via-cyan-300 to-purple-400 bg-clip-text text-transparent">
          {title}
        </span>
      </h2>

      {/* Decorative circuit line */}
      <div className={`flex items-center gap-2 ${align === 'center' ? 'justify-center' : ''}`}>
        <span className="block w-8 h-px bg-gradient-to-r from-transparent to-cyan-500" />
        <span className="block w-2 h-2 rounded-full bg-cyan-400 shadow-[0_0_8px_rgba(0,212,255,0.6)]" />
        <span className="block w-16 h-px bg-gradient-to-r from-cyan-500 via-blue-500 to-purple-500" />
        <span className="block w-2 h-2 rounded-full bg-purple-400 shadow-[0_0_8px_rgba(123,47,255,0.6)]" />
        <span className="block w-8 h-px bg-gradient-to-l from-transparent to-purple-500" />
      </div>

      {/* Subtitle */}
      {subtitle && (
        <p className="max-w-2xl text-sm md:text-base text-gray-400 leading-relaxed">
          {subtitle}
        </p>
      )}
    </motion.div>
  );
}
