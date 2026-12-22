import React from 'react';

/**
 * Badge — small label for difficulty levels, categories, tags.
 *
 * Props:
 *  - children  : badge text
 *  - variant   : "cyan" | "purple" | "green" | "yellow" | "red" | "blue" | "gray" (default "cyan")
 *  - size      : "sm" | "md" (default "sm")
 *  - dot       : show coloured dot before text (default false)
 *  - className : extra classes
 */

const variantMap = {
  cyan: 'bg-cyan-500/15 text-cyan-400 border-cyan-500/25',
  purple: 'bg-purple-500/15 text-purple-400 border-purple-500/25',
  green: 'bg-emerald-500/15 text-emerald-400 border-emerald-500/25',
  yellow: 'bg-yellow-500/15 text-yellow-400 border-yellow-500/25',
  red: 'bg-red-500/15 text-red-400 border-red-500/25',
  blue: 'bg-blue-500/15 text-blue-400 border-blue-500/25',
  gray: 'bg-gray-500/15 text-gray-400 border-gray-500/25',
};

const dotColorMap = {
  cyan: 'bg-cyan-400',
  purple: 'bg-purple-400',
  green: 'bg-emerald-400',
  yellow: 'bg-yellow-400',
  red: 'bg-red-400',
  blue: 'bg-blue-400',
  gray: 'bg-gray-400',
};

const sizeMap = {
  sm: 'px-2.5 py-0.5 text-[10px]',
  md: 'px-3 py-1 text-xs',
};

export default function Badge({
  children,
  variant = 'cyan',
  size = 'sm',
  dot = false,
  className = '',
}) {
  return (
    <span
      className={[
        'inline-flex items-center gap-1.5 font-semibold uppercase tracking-wider rounded-full border',
        variantMap[variant] || variantMap.cyan,
        sizeMap[size] || sizeMap.sm,
        className,
      ].join(' ')}
    >
      {dot && (
        <span
          className={`w-1.5 h-1.5 rounded-full ${dotColorMap[variant] || dotColorMap.cyan}`}
        />
      )}
      {children}
    </span>
  );
}
