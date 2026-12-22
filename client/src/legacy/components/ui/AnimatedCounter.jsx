import React, { useEffect, useRef, useState } from 'react';
import { useInView, motion } from 'framer-motion';

/**
 * AnimatedCounter — animates a number from 0 to `value` when scrolled into view.
 *
 * Props:
 *  - value      : target number
 *  - duration   : animation duration in seconds (default 2)
 *  - prefix     : text before the number (e.g. "$")
 *  - suffix     : text after the number (e.g. "+")
 *  - decimals   : decimal places (default 0)
 *  - className  : extra classes on the number span
 */
export default function AnimatedCounter({
  value = 0,
  duration = 2,
  prefix = '',
  suffix = '',
  decimals = 0,
  className = '',
}) {
  const ref = useRef(null);
  const isInView = useInView(ref, { once: true, margin: '-40px' });
  const [display, setDisplay] = useState(0);

  useEffect(() => {
    if (!isInView) return;

    let start = 0;
    const startTime = performance.now();
    const target = Number(value);

    function step(currentTime) {
      const elapsed = (currentTime - startTime) / 1000;
      const progress = Math.min(elapsed / duration, 1);
      /* Ease-out cubic */
      const eased = 1 - Math.pow(1 - progress, 3);
      const current = eased * target;
      setDisplay(current);
      if (progress < 1) {
        requestAnimationFrame(step);
      } else {
        setDisplay(target);
      }
    }

    requestAnimationFrame(step);
  }, [isInView, value, duration]);

  return (
    <motion.span
      ref={ref}
      className={`tabular-nums ${className}`}
      initial={{ opacity: 0, y: 10 }}
      animate={isInView ? { opacity: 1, y: 0 } : {}}
      transition={{ duration: 0.5 }}
    >
      {prefix}
      {display.toFixed(decimals).replace(/\B(?=(\d{3})+(?!\d))/g, ',')}
      {suffix}
    </motion.span>
  );
}
