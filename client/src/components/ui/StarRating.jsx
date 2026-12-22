import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { Star } from 'lucide-react';

/**
 * StarRating — interactive 5-star rating with hover preview.
 *
 * Props:
 *  - value       : currently selected rating (0–5)
 *  - onChange     : callback(newValue)
 *  - readOnly     : disable interaction (default false)
 *  - size         : icon pixel size (default 24)
 *  - className    : extra wrapper classes
 */
export default function StarRating({
  value = 0,
  onChange,
  readOnly = false,
  size = 24,
  className = '',
}) {
  const [hovered, setHovered] = useState(0);

  const displayValue = hovered || value;

  return (
    <div
      className={`inline-flex items-center gap-1 ${className}`}
      onMouseLeave={() => !readOnly && setHovered(0)}
    >
      {[1, 2, 3, 4, 5].map((star) => {
        const filled = star <= displayValue;
        return (
          <motion.button
            key={star}
            type="button"
            disabled={readOnly}
            className={`focus:outline-none ${readOnly ? 'cursor-default' : 'cursor-pointer'}`}
            onMouseEnter={() => !readOnly && setHovered(star)}
            onClick={() => !readOnly && onChange && onChange(star)}
            whileHover={readOnly ? {} : { scale: 1.3 }}
            whileTap={readOnly ? {} : { scale: 0.9 }}
            transition={{ type: 'spring', stiffness: 400, damping: 15 }}
          >
            <Star
              size={size}
              className={`transition-colors duration-200 ${
                filled
                  ? 'fill-yellow-400 text-yellow-400 drop-shadow-[0_0_6px_rgba(250,204,21,0.6)]'
                  : 'fill-transparent text-gray-600'
              }`}
            />
          </motion.button>
        );
      })}
    </div>
  );
}
