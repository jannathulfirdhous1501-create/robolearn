import React from 'react';
import { motion } from 'framer-motion';

/**
 * PageTransition — wraps page content in a Framer Motion container
 * to orchestrate smooth enter / exit animations within AnimatePresence.
 *
 * Props:
 *  - children  : page content
 *  - className : extra wrapper classes
 */

const variants = {
  initial: {
    opacity: 0,
    y: 18,
    filter: 'blur(6px)',
  },
  animate: {
    opacity: 1,
    y: 0,
    filter: 'blur(0px)',
  },
  exit: {
    opacity: 0,
    y: -12,
    filter: 'blur(4px)',
  },
};

export default function PageTransition({ children, className = '' }) {
  return (
    <motion.div
      variants={variants}
      initial="initial"
      animate="animate"
      exit="exit"
      transition={{ duration: 0.35, ease: 'easeInOut' }}
      className={className}
    >
      {children}
    </motion.div>
  );
}
