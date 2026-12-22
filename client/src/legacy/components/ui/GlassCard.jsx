import React from 'react';
import { motion } from 'framer-motion';

/**
 * GlassCard — reusable glassmorphism container.
 *
 * Props:
 *  - children      : React children
 *  - className     : additional Tailwind classes
 *  - hover         : enable neon border glow on hover (default true)
 *  - padding       : Tailwind padding class (default "p-6")
 *  - rounded       : border-radius class (default "rounded-2xl")
 *  - borderColor   : tailwind border-color override
 *  - glowColor     : CSS color for hover glow (default cyan)
 *  - as            : underlying HTML element (default "div")
 *  - animate       : enable Framer Motion mount animation (default false)
 *  - onClick       : click handler
 */
export default function GlassCard({
  children,
  className = '',
  hover = true,
  padding = 'p-6',
  rounded = 'rounded-2xl',
  borderColor = 'border-cyan-500/10',
  glowColor = 'rgba(0, 212, 255, 0.25)',
  as = 'div',
  animate = false,
  onClick,
  ...rest
}) {
  const baseClasses = [
    'bg-[rgba(10,14,39,0.6)]',
    'backdrop-blur-xl',
    'border',
    borderColor,
    rounded,
    padding,
    'shadow-lg shadow-black/30',
    'transition-all duration-300',
    hover && 'hover:border-cyan-400/30',
    onClick && 'cursor-pointer',
    className,
  ]
    .filter(Boolean)
    .join(' ');

  const hoverStyle = hover
    ? {
        boxShadow: `0 8px 32px rgba(0,0,0,0.4), 0 0 40px ${glowColor}`,
      }
    : {};

  /* If animate is true, wrap in motion.div for mount transition */
  if (animate) {
    return (
      <motion.div
        className={baseClasses}
        initial={{ opacity: 0, y: 24 }}
        animate={{ opacity: 1, y: 0 }}
        exit={{ opacity: 0, y: 24 }}
        transition={{ duration: 0.4, ease: 'easeOut' }}
        whileHover={hover ? { scale: 1.01, ...hoverStyle } : {}}
        onClick={onClick}
        {...rest}
      >
        {children}
      </motion.div>
    );
  }

  /* Static render — uses the native HTML tag specified by `as` */
  const Tag = as;
  return (
    <Tag className={baseClasses} onClick={onClick} {...rest}>
      {children}
    </Tag>
  );
}
