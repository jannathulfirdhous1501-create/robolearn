import React from 'react';
import { motion } from 'framer-motion';
import { Loader2 } from 'lucide-react';

/**
 * Button — reusable, animated button component.
 *
 * Variants : primary | secondary | danger | ghost
 * Sizes    : sm | md | lg
 *
 * Props:
 *  - variant   : visual style (default "primary")
 *  - size      : sizing preset (default "md")
 *  - loading   : show spinner & disable (default false)
 *  - disabled  : disable the button
 *  - icon      : optional leading icon element
 *  - children  : button label
 *  - className : extra Tailwind classes
 *  - type      : HTML type attribute
 *  - ...rest   : forwarded to <motion.button>
 */

const variantStyles = {
  primary:
    'bg-gradient-to-r from-blue-600 via-cyan-500 to-blue-600 bg-[length:200%_100%] text-white shadow-lg shadow-blue-600/25 hover:shadow-cyan-500/30',
  secondary:
    'bg-transparent border border-cyan-400/40 text-cyan-400 hover:bg-cyan-400/10 hover:border-cyan-400/70',
  danger:
    'bg-gradient-to-r from-red-600 to-rose-500 text-white shadow-lg shadow-red-600/25',
  ghost:
    'bg-transparent text-gray-300 hover:text-white hover:bg-white/5',
};

const sizeStyles = {
  sm: 'px-3 py-1.5 text-xs rounded-lg gap-1.5',
  md: 'px-5 py-2.5 text-sm rounded-xl gap-2',
  lg: 'px-7 py-3.5 text-base rounded-xl gap-2.5',
};

export default function Button({
  variant = 'primary',
  size = 'md',
  loading = false,
  disabled = false,
  icon,
  children,
  className = '',
  type = 'button',
  ...rest
}) {
  const isDisabled = disabled || loading;

  return (
    <motion.button
      type={type}
      disabled={isDisabled}
      className={[
        'inline-flex items-center justify-center font-medium transition-all duration-300 select-none',
        variantStyles[variant],
        sizeStyles[size],
        isDisabled && 'opacity-50 cursor-not-allowed',
        className,
      ]
        .filter(Boolean)
        .join(' ')}
      whileHover={isDisabled ? {} : { scale: 1.04, backgroundPosition: '100% 0' }}
      whileTap={isDisabled ? {} : { scale: 0.96 }}
      transition={{ type: 'spring', stiffness: 400, damping: 20 }}
      {...rest}
    >
      {loading ? (
        <Loader2 className="animate-spin" size={size === 'sm' ? 14 : size === 'lg' ? 20 : 16} />
      ) : icon ? (
        <span className="shrink-0">{icon}</span>
      ) : null}
      {children}
    </motion.button>
  );
}
