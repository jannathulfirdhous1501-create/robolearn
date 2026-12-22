import React from 'react';

const HIGHLIGHT_COLORS = { from: '#F59E0B', to: '#10B981' };

const THEMES = {
  light: { badgeFill: '#FFFFFF', badgeStroke: '#CBD5E1', badgeText: '#1E293B', pinFill: '#FFFFFF', pinStroke: '#475569', pinDot: '#334155', label: '#0F172A', halo: '#FFFFFF', select: '#0284C7' },
  dark: { badgeFill: '#0F172A', badgeStroke: '#334155', badgeText: '#CBD5E1', pinFill: '#0F172A', pinStroke: '#94A3B8', pinDot: '#E2E8F0', label: '#CBD5E1', halo: '#020617', select: '#00D4FF' },
};

/**
 * One placed component.
 *
 * highlightedPins : { [pinId]: 'from' | 'to' }  pins the Help assistant points at
 * highlighted     : the whole component is part of the current instruction
 * readOnly        : used by the reference diagram (no dragging / clicking)
 */
export default function CircuitComponent({
  component,
  def,
  label,
  isSelected,
  activePin,
  highlighted = false,
  highlightedPins = {},
  readOnly = false,
  theme = 'light',
  onSelect,
  onPointerDown,
  onPinClick,
  onPinPress,
  onPinRelease,
  onPinHover,
}) {
  if (!def) return null;
  const T = THEMES[theme] || THEMES.light;

  const width = def.width || 100;
  const height = def.height || 80;
  const pins = def.pins || [];
  const rotation = ((component.rotation || 0) % 360 + 360) % 360;
  const name = label || component.id;
  const badgeW = Math.max(48, name.length * 4.6 + 12);

  return (
    <g
      transform={`translate(${component.x}, ${component.y}) rotate(${rotation}, ${width / 2}, ${height / 2})`}
      onPointerDown={
        readOnly
          ? undefined
          : (e) => {
              e.stopPropagation();
              onPointerDown && onPointerDown(e, component.id);
            }
      }
      onClick={
        readOnly
          ? undefined
          : (e) => {
              e.stopPropagation();
              onSelect && onSelect(component);
            }
      }
      className={readOnly ? 'select-none' : 'cursor-move select-none'}
      style={{ touchAction: 'none' }}
    >
      {(isSelected || highlighted) && (
        <rect
          x="-4"
          y="-4"
          width={width + 8}
          height={height + 8}
          rx="8"
          fill="none"
          stroke={highlighted && !isSelected ? '#F59E0B' : T.select}
          strokeWidth="2.5"
          strokeDasharray="6 4"
          className="animate-pulse"
        />
      )}

      <image
        href={def.image || `/assets/components/${component.type}.png`}
        x="0"
        y="0"
        width={width}
        height={height}
        preserveAspectRatio="xMidYMid meet"
        className="pointer-events-none select-none"
        style={{ filter: 'drop-shadow(0 3px 4px rgba(15,23,42,0.35))' }}
      />

      {/* Name badge (kept upright) */}
      <g transform={`translate(${width / 2}, ${height + 12}) rotate(${-rotation})`} className="pointer-events-none select-none">
        <rect
          x={-badgeW / 2}
          y="-8"
          width={badgeW}
          height="14"
          rx="3"
          fill={T.badgeFill}
          fillOpacity="0.95"
          stroke={isSelected ? T.select : highlighted ? '#F59E0B' : T.badgeStroke}
          strokeWidth="0.8"
        />
        <text x="0" y="2.5" fill={isSelected ? T.select : T.badgeText} fontSize="7.5" fontWeight="bold" textAnchor="middle" fontFamily="monospace">
          {name}
        </text>
      </g>

      {pins.map((pin) => {
        const isPinActive = activePin?.componentId === component.id && activePin?.pinId === pin.id;
        const hl = highlightedPins[pin.id];
        const hlColor = hl ? HIGHLIGHT_COLORS[hl] : null;

        return (
          <g
            key={pin.id}
            data-pin={`${component.id}:${pin.id}`}
            transform={`translate(${pin.x}, ${pin.y})`}
            onClick={
              readOnly
                ? undefined
                : (e) => {
                    e.stopPropagation();
                    onPinClick && onPinClick(component.id, pin.id);
                  }
            }
            onPointerDown={
              readOnly
                ? undefined
                : (e) => {
                    e.stopPropagation();
                    onPinPress && onPinPress(e, component.id, pin.id);
                  }
            }
            onPointerUp={
              readOnly
                ? undefined
                : (e) => {
                    onPinRelease && onPinRelease(e, component.id, pin.id);
                  }
            }
            onMouseEnter={() => onPinHover && onPinHover({ componentId: component.id, pin })}
            onMouseLeave={() => onPinHover && onPinHover(null)}
            className={readOnly ? '' : 'cursor-crosshair group/pin'}
          >
            {!readOnly && <circle cx="0" cy="0" r="10" fill="transparent" />}

            {hlColor && (
              <>
                <circle cx="0" cy="0" r="9" fill={hlColor} fillOpacity="0.25" stroke={hlColor} strokeWidth="2">
                  <animate attributeName="r" values="8;15;8" dur="1.1s" repeatCount="indefinite" />
                  <animate attributeName="stroke-opacity" values="1;0.2;1" dur="1.1s" repeatCount="indefinite" />
                </circle>
              </>
            )}

            <circle
              cx="0"
              cy="0"
              r="6"
              fill={isPinActive ? '#22D3EE' : hlColor || T.pinFill}
              stroke={isPinActive ? '#0E7490' : hlColor ? '#7C2D12' : T.pinStroke}
              strokeWidth="2"
              className="transition-all"
            />
            <circle cx="0" cy="0" r="2.5" fill={isPinActive ? '#0E7490' : hlColor ? '#7C2D12' : T.pinDot} />

            <g transform={`rotate(${-rotation})`}>
              <text
                x="0"
                y={pin.y > height / 2 ? 16 : -10}
                fill={hlColor ? '#0F172A' : T.label}
                fontSize={hlColor ? '9' : '7.5'}
                fontWeight={hlColor ? '800' : '600'}
                textAnchor="middle"
                fontFamily="monospace"
                className="pointer-events-none"
                style={{ paintOrder: 'stroke' }}
                stroke={T.halo}
                strokeWidth={hlColor ? 3 : 2}
              >
                {pin.id}
              </text>
              {hlColor && (
                <text
                  x="0"
                  y={pin.y > height / 2 ? 28 : -22}
                  fill="#0F172A"
                  fontSize="8"
                  fontWeight="700"
                  textAnchor="middle"
                  fontFamily="monospace"
                  className="pointer-events-none"
                  style={{ paintOrder: 'stroke' }}
                  stroke={T.halo}
                  strokeWidth="3"
                >
                  {hl === 'from' ? 'START' : 'END'}: {name}
                </text>
              )}
            </g>
          </g>
        );
      })}
    </g>
  );
}
