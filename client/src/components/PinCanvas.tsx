import { useRef, useState } from 'react';
import type { Wire } from '@robolearn/circuit-core';
import type { ComponentRecord } from '../lib/types';
 
export interface CanvasPart {
  instanceKey: string;
  component: ComponentRecord;
  x: number;
  y: number;
}
export type PartState = Record<string, { lit?: boolean; pressed?: boolean }>;
 
interface Props {
  parts: CanvasPart[];
  wires: Wire[];
  selectedPin?: string | null;
  hintPins?: string[];
  partState?: PartState;
  /** When true, push buttons are pressed instead of dragged (simulation running). */
  interactive?: boolean;
  pressable?: (part: CanvasPart) => boolean;
  onPinClick?: (ref: string) => void;
  onMovePart?: (key: string, x: number, y: number) => void;
  onDropPart?: (key: string, x: number, y: number) => void;
  onPressPart?: (key: string, down: boolean) => void;
  onRemovePart?: (key: string) => void;
}
 
export const pinPosition = (part: CanvasPart, pinId: string): [number, number] => {
  const p = part.component.pins.find((x) => x.id === pinId);
  return p ? [part.x + p.x, part.y + p.y] : [part.x, part.y];
};
 
export default function PinCanvas(props: Props) {
  const {
    parts,
    wires,
    selectedPin,
    hintPins = [],
    partState = {},
    interactive,
    pressable,
  } = props;
  const svgRef = useRef<SVGSVGElement>(null);
  const drag = useRef<{ key: string; dx: number; dy: number } | null>(null);
  const [hover, setHover] = useState<string | null>(null);
  const byKey = new Map(parts.map((p) => [p.instanceKey, p]));
 
  const point = (e: { clientX: number; clientY: number }) => {
    const r = svgRef.current!.getBoundingClientRect();
    return { x: e.clientX - r.left, y: e.clientY - r.top };
  };
 
  const wirePath = (w: Wire) => {
    const [a, b] = [w.from, w.to].map((ref) => {
      const [k, pid] = ref.split('.');
      const part = byKey.get(k);
      return part ? pinPosition(part, pid) : null;
    });
    if (!a || !b) return null;
    const dx = Math.max(30, Math.abs(b[0] - a[0]) / 2);
    return `M${a[0]} ${a[1]} C${a[0] + dx} ${a[1]},${b[0] - dx} ${b[1]},${b[0]} ${b[1]}`;
  };
 
  return (
    <svg
      ref={svgRef}
      className="h-full w-full touch-none select-none"
      role="img"
      aria-label="Circuit workspace"
      onDragOver={(e) => e.preventDefault()}
      onDrop={(e) => {
        e.preventDefault();
        const key = e.dataTransfer.getData('text/plain');
        if (!key || !props.onDropPart) return;
        const { x, y } = point(e);
        props.onDropPart(key, x, y); // raw cursor position; the page centres the part using its own size
      }}
      onPointerMove={(e) => {
        if (!drag.current) return;
        const { x, y } = point(e);
        props.onMovePart?.(
          drag.current.key,
          Math.max(0, x - drag.current.dx),
          Math.max(0, y - drag.current.dy),
        );
      }}
      onPointerUp={() => (drag.current = null)}
      onPointerLeave={() => (drag.current = null)}
    >
      <defs>
        <pattern id="grid" width="20" height="20" patternUnits="userSpaceOnUse">
          <path d="M20 0H0V20" fill="none" stroke="#e2e8f0" />
        </pattern>
      </defs>
      <rect width="100%" height="100%" fill="url(#grid)" />
 
      {parts.map((part) => {
        const c = part.component;
        const canPress = interactive && pressable?.(part);
        const st = partState[part.instanceKey];
        return (
          <g key={part.instanceKey} transform={`translate(${part.x},${part.y})`}>
            <g
              className={canPress ? 'cursor-pointer' : 'cursor-move'}
              onPointerDown={(e) => {
                if (canPress) {
                  props.onPressPart?.(part.instanceKey, true);
                  (e.currentTarget as Element).setPointerCapture(e.pointerId);
                  return;
                }
                const p = point(e);
                drag.current = { key: part.instanceKey, dx: p.x - part.x, dy: p.y - part.y };
              }}
              onPointerUp={() => canPress && props.onPressPart?.(part.instanceKey, false)}
              onDoubleClick={() => props.onRemovePart?.(part.instanceKey)}
              onDragStart={(e) => e.preventDefault()}
            >
              {c.image ? (
                <image href={c.image} width={c.imageWidth} height={c.imageHeight} />
              ) : (
                <rect width={c.imageWidth} height={c.imageHeight} rx="6" fill="#cbd5e1" />
              )}
              {st?.pressed && (
                <rect width={c.imageWidth} height={c.imageHeight} fill="#000" opacity="0.25" />
              )}
              {st?.lit && (
                <circle
                  cx={c.imageWidth / 2}
                  cy={c.imageHeight * 0.3}
                  r={Math.min(c.imageWidth, c.imageHeight) * 0.45}
                  fill="#ffd23f"
                  opacity="0.7"
                >
                  <animate
                    attributeName="opacity"
                    values="0.55;0.9;0.55"
                    dur="1.2s"
                    repeatCount="indefinite"
                  />
                </circle>
              )}
              <text x={c.imageWidth / 2} y={-4} textAnchor="middle" fontSize="11" fill="#334155">
                {part.instanceKey}
              </text>
            </g>
          </g>
        );
      })}
 
      {wires.map((w) => {
        const d = wirePath(w);
        return d ? (
          <path
            key={`${w.from}|${w.to}`}
            d={d}
            stroke="#16a34a"
            strokeWidth="3"
            fill="none"
            strokeLinecap="round"
          />
        ) : null;
      })}
 
      {parts.flatMap((part) =>
        part.component.pins.map((p) => {
          const ref = `${part.instanceKey}.${p.id}`;
          const cx = part.x + p.x;
          const cy = part.y + p.y;
          const hinted = hintPins.includes(ref);
          const selected = selectedPin === ref;
          const showLabel = hinted || selected || hover === ref;
          return (
            <g key={ref}>
              {hinted && (
                <circle cx={cx} cy={cy} r="8" fill="none" stroke="#f59e0b" strokeWidth="3">
                  <animate attributeName="r" values="8;18;8" dur="1s" repeatCount="indefinite" />
                  <animate
                    attributeName="opacity"
                    values="1;0.2;1"
                    dur="1s"
                    repeatCount="indefinite"
                  />
                </circle>
              )}
              <circle
                data-pin={ref}
                cx={cx}
                cy={cy}
                r="6"
                className="cursor-crosshair"
                fill={selected ? '#2563eb' : hinted ? '#f59e0b' : '#fff'}
                stroke="#0f172a"
                strokeWidth="2"
                onPointerDown={(e) => e.stopPropagation()}
                onClick={() => props.onPinClick?.(ref)}
                onMouseEnter={() => setHover(ref)}
                onMouseLeave={() => setHover(null)}
              >
                <title>{`${ref} (${p.name}, ${p.type})`}</title>
              </circle>
              {showLabel && (
                <g pointerEvents="none">
                  <rect
                    x={cx + 10}
                    y={cy - 22}
                    width={Math.max(60, ref.length * 7 + 12)}
                    height="20"
                    rx="4"
                    fill="#0f172a"
                  />
                  <text x={cx + 16} y={cy - 8} fontSize="11" fill="#fff">
                    {hinted ? `${ref} ${ref === hintPins[0] ? '(from)' : '(to)'}` : ref}
                  </text>
                </g>
              )}
            </g>
          );
        }),
      )}
    </svg>
  );
}

