import React from 'react';

const WIRE_COLORS = {
  red: '#EF4444',
  black: '#1F2937',
  blue: '#3B82F6',
  green: '#10B981',
  yellow: '#F59E0B',
  purple: '#8B5CF6',
  white: '#F3F4F6',
  orange: '#F97316',
};

/**
 * status: 'ok' | 'wrong' | 'warn'. Wrong wires get a red halo and a dashed
 * overlay so a mistake is visible even when the wire colour is red or black.
 */
export default function Wire({
  wire,
  startPos,
  endPos,
  isSelected,
  onClick,
  isAnimated = false,
  status = 'ok',
  label = null,
}) {
  if (!startPos || !endPos) return null;

  const { x: x1, y: y1 } = startPos;
  const { x: x2, y: y2 } = endPos;

  const dx = Math.abs(x2 - x1);
  const dy = Math.abs(y2 - y1);
  const distance = Math.sqrt(dx * dx + dy * dy);
  const curvature = Math.min(distance * 0.4, 80);

  const cx1 = x1 + (x2 > x1 ? curvature : -curvature) * 0.2;
  const cy1 = y1 + curvature * 0.8;
  const cx2 = x2 - (x2 > x1 ? curvature : -curvature) * 0.2;
  const cy2 = y2 + curvature * 0.8;

  const pathData = `M ${x1} ${y1} C ${cx1} ${cy1}, ${cx2} ${cy2}, ${x2} ${y2}`;
  const strokeColor = WIRE_COLORS[wire.wireColor || wire.color] || WIRE_COLORS.blue;
  const haloColor = status === 'wrong' ? '#EF4444' : status === 'warn' ? '#F59E0B' : null;

  return (
    <g
      onClick={(e) => {
        e.stopPropagation();
        onClick && onClick(wire);
      }}
      className={onClick ? 'cursor-pointer group' : 'group'}
    >
      <path d={pathData} fill="none" stroke="transparent" strokeWidth="16" strokeLinecap="round" />

      {(haloColor || isSelected || isAnimated) && (
        <path
          d={pathData}
          fill="none"
          stroke={isSelected ? '#00FFFF' : haloColor || strokeColor}
          strokeWidth="7"
          strokeOpacity={isSelected ? 0.7 : haloColor ? 0.55 : 0.4}
          strokeLinecap="round"
          className={isAnimated ? 'animate-pulse' : ''}
        />
      )}

      <path d={pathData} fill="none" stroke="#000000" strokeWidth="4" strokeOpacity="0.4" strokeLinecap="round" transform="translate(1, 2)" />

      <path
        d={pathData}
        fill="none"
        stroke={strokeColor}
        strokeWidth={isSelected ? '3.5' : '2.5'}
        strokeLinecap="round"
        className="transition-all duration-200 group-hover:stroke-cyan-300"
      />

      {status === 'wrong' && (
        <path d={pathData} fill="none" stroke="#FFFFFF" strokeWidth="1.5" strokeDasharray="4 6" strokeLinecap="round" />
      )}

      {isAnimated && (
        <path d={pathData} fill="none" stroke="#FFFFFF" strokeWidth="2" strokeDasharray="6 14" strokeLinecap="round" className="animate-circuit-flow" />
      )}

      <circle cx={x1} cy={y1} r="3" fill="#D1D5DB" stroke={strokeColor} strokeWidth="1.5" />
      <circle cx={x2} cy={y2} r="3" fill="#D1D5DB" stroke={strokeColor} strokeWidth="1.5" />

      {label && (
        <text x={(x1 + x2) / 2} y={(y1 + y2) / 2 - 4} fill="#E2E8F0" fontSize="8" fontFamily="monospace" textAnchor="middle" className="pointer-events-none" style={{ paintOrder: 'stroke' }} stroke="#020617" strokeWidth="2.5">
          {label}
        </text>
      )}
    </g>
  );
}
