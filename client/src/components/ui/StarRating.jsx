import React, { useState } from 'react';
import { Star } from 'lucide-react';

/**
 * StarRating — interactive 5-star rating with hover preview.
 * Uses smooth CSS transitions instead of spring scaling to prevent layout jitter.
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
          <button
            key={star}
            type="button"
            disabled={readOnly}
            aria-label={`Rate ${star} out of 5 stars`}
            className={`p-0.5 focus:outline-none transition-transform duration-150 ${
              readOnly ? 'cursor-default' : 'cursor-pointer hover:scale-110 active:scale-95'
            }`}
            onMouseEnter={() => !readOnly && setHovered(star)}
            onClick={() => !readOnly && onChange && onChange(star)}
          >
            <Star
              size={size}
              className={`transition-colors duration-150 ${
                filled
                  ? 'fill-yellow-400 text-yellow-400 drop-shadow-[0_0_6px_rgba(250,204,21,0.5)]'
                  : 'fill-transparent text-gray-600'
              }`}
            />
          </button>
        );
      })}
    </div>
  );
}
