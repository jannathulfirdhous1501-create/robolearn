import { useRef } from 'react';
import type { PinDef } from '@robolearn/circuit-core';
 
interface Props {
  image: string;
  width: number;
  height: number;
  pins: PinDef[];
  selectedId: string | null;
  onSelect: (id: string | null) => void;
  onChange: (pins: PinDef[]) => void;
}
 
/** Click on the image to add a pin, drag a pin to move it. Coordinates are in image pixels. */
export default function PinPlacer({
  image,
  width,
  height,
  pins,
  selectedId,
  onSelect,
  onChange,
}: Props) {
  const ref = useRef<SVGSVGElement>(null);
  const dragId = useRef<string | null>(null);
  const scale = Math.max(1, Math.min(8, 480 / Math.max(width, height)));
 
  const toImage = (e: { clientX: number; clientY: number }) => {
    const r = ref.current!.getBoundingClientRect();
    return {
      x: Math.min(width, Math.max(0, Math.round((e.clientX - r.left) / scale))),
      y: Math.min(height, Math.max(0, Math.round((e.clientY - r.top) / scale))),
    };
  };
 
  const nextId = () => {
    let n = pins.length + 1;
    while (pins.some((p) => p.id === `P${n}`)) n++;
    return `P${n}`;
  };
 
  return (
    <div className="overflow-auto rounded border border-slate-300 bg-slate-100 p-2">
      <svg
        ref={ref}
        width={width * scale}
        height={height * scale}
        className="cursor-crosshair bg-white"
        role="img"
        aria-label="Component image. Click to add a pin."
        onClick={(e) => {
          if ((e.target as Element).closest('[data-pin]')) return;
          const { x, y } = toImage(e);
          const id = nextId();
          onChange([...pins, { id, name: id, type: 'passive', x, y }]);
          onSelect(id);
        }}
        onPointerMove={(e) => {
          if (!dragId.current) return;
          const { x, y } = toImage(e);
          onChange(pins.map((p) => (p.id === dragId.current ? { ...p, x, y } : p)));
        }}
        onPointerUp={() => (dragId.current = null)}
        onPointerLeave={() => (dragId.current = null)}
      >
        {image ? (
          <image href={image} width={width * scale} height={height * scale} />
        ) : (
          <rect width="100%" height="100%" fill="#e2e8f0" />
        )}
        {pins.map((p) => (
          <g key={p.id} data-pin={p.id}>
            <circle
              cx={p.x * scale}
              cy={p.y * scale}
              r={7}
              fill={p.id === selectedId ? '#2563eb' : '#facc15'}
              stroke="#0f172a"
              strokeWidth="2"
              className="cursor-move"
              onPointerDown={(e) => {
                e.stopPropagation();
                dragId.current = p.id;
                onSelect(p.id);
              }}
            >
              <title>{`${p.id} (${p.x}, ${p.y})`}</title>
            </circle>
            <text
              x={p.x * scale + 10}
              y={p.y * scale - 8}
              fontSize="11"
              fill="#0f172a"
              pointerEvents="none"
            >
              {p.id}
            </text>
          </g>
        ))}
      </svg>
    </div>
  );
}
