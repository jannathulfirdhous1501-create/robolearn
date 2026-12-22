/**
 * CircuitBackground.jsx
 * Animated SVG circuit pattern background with signal flow effects,
 * pulsing junction nodes, and semi-transparent overlay.
 */
import { motion } from 'framer-motion';

/* Each trace is an SVG path + its total length (for dash animation) */
const circuitTraces = [
  { d: 'M0,120 L80,120 L80,60 L200,60 L200,120 L320,120', len: 440 },
  { d: 'M400,40 L400,160 L500,160 L500,80 L600,80', len: 360 },
  { d: 'M50,250 L150,250 L150,180 L300,180 L300,250 L450,250', len: 520 },
  { d: 'M550,200 L650,200 L650,300 L750,300', len: 400 },
  { d: 'M100,350 L200,350 L200,280 L350,280', len: 320 },
  { d: 'M700,50 L700,150 L800,150 L800,50 L900,50', len: 400 },
  { d: 'M0,400 L120,400 L120,320 L260,320 L260,400 L380,400', len: 520 },
  { d: 'M450,350 L550,350 L550,420 L700,420', len: 320 },
  { d: 'M800,250 L900,250 L900,350 L1000,350', len: 360 },
  { d: 'M150,450 L250,450 L250,500 L400,500 L400,450 L520,450', len: 470 },
  { d: 'M600,450 L700,450 L700,520 L850,520', len: 300 },
  { d: 'M0,550 L100,550 L100,480 L230,480', len: 300 },
];

/* Junction nodes — the dots where traces meet or terminate */
const junctionNodes = [
  { cx: 80, cy: 120 },
  { cx: 200, cy: 60 },
  { cx: 200, cy: 120 },
  { cx: 400, cy: 160 },
  { cx: 500, cy: 80 },
  { cx: 150, cy: 250 },
  { cx: 300, cy: 180 },
  { cx: 300, cy: 250 },
  { cx: 650, cy: 200 },
  { cx: 650, cy: 300 },
  { cx: 200, cy: 350 },
  { cx: 700, cy: 150 },
  { cx: 800, cy: 50 },
  { cx: 120, cy: 400 },
  { cx: 260, cy: 320 },
  { cx: 550, cy: 350 },
  { cx: 700, cy: 420 },
  { cx: 900, cy: 250 },
  { cx: 250, cy: 500 },
  { cx: 400, cy: 450 },
  { cx: 700, cy: 520 },
  { cx: 100, cy: 480 },
];

const CircuitBackground = () => {
  return (
    <div className="absolute inset-0 overflow-hidden pointer-events-none select-none">
      {/* Semi-transparent gradient overlay */}
      <div className="absolute inset-0 bg-gradient-to-br from-[#0a0e27]/80 via-[#0d1333]/70 to-[#0a0e27]/80 z-[1]" />

      <svg
        className="absolute inset-0 w-full h-full z-0"
        viewBox="0 0 1000 600"
        preserveAspectRatio="xMidYMid slice"
        xmlns="http://www.w3.org/2000/svg"
      >
        <defs>
          {/* Glow filter for the traces */}
          <filter id="traceGlow" x="-50%" y="-50%" width="200%" height="200%">
            <feGaussianBlur stdDeviation="3" result="blur" />
            <feMerge>
              <feMergeNode in="blur" />
              <feMergeNode in="SourceGraphic" />
            </feMerge>
          </filter>

          {/* Stronger glow for junction nodes */}
          <filter id="nodeGlow" x="-100%" y="-100%" width="300%" height="300%">
            <feGaussianBlur stdDeviation="5" result="blur" />
            <feMerge>
              <feMergeNode in="blur" />
              <feMergeNode in="blur" />
              <feMergeNode in="SourceGraphic" />
            </feMerge>
          </filter>
        </defs>

        {/* ── Circuit traces with animated dash offset ── */}
        {circuitTraces.map((trace, i) => (
          <g key={`trace-${i}`}>
            {/* Faint static base line */}
            <path
              d={trace.d}
              fill="none"
              stroke="rgba(0,200,255,0.08)"
              strokeWidth="1.5"
            />

            {/* Animated signal flow line */}
            <motion.path
              d={trace.d}
              fill="none"
              stroke={i % 3 === 0 ? '#00d4ff' : i % 3 === 1 ? '#7c3aed' : '#06b6d4'}
              strokeWidth="1.5"
              strokeLinecap="round"
              filter="url(#traceGlow)"
              strokeDasharray={`${trace.len * 0.15} ${trace.len * 0.85}`}
              initial={{ strokeDashoffset: trace.len }}
              animate={{ strokeDashoffset: -trace.len }}
              transition={{
                duration: 4 + (i % 4) * 1.5,
                repeat: Infinity,
                ease: 'linear',
                delay: i * 0.6,
              }}
              style={{ opacity: 0.6 }}
            />
          </g>
        ))}

        {/* ── Junction nodes that pulse ── */}
        {junctionNodes.map((node, i) => (
          <g key={`node-${i}`}>
            {/* Outer pulse ring */}
            <motion.circle
              cx={node.cx}
              cy={node.cy}
              r={3}
              fill="none"
              stroke={i % 2 === 0 ? '#00d4ff' : '#a78bfa'}
              strokeWidth="1"
              filter="url(#nodeGlow)"
              initial={{ r: 2, opacity: 0.8 }}
              animate={{ r: 8, opacity: 0 }}
              transition={{
                duration: 2,
                repeat: Infinity,
                ease: 'easeOut',
                delay: i * 0.3,
              }}
            />

            {/* Core dot */}
            <motion.circle
              cx={node.cx}
              cy={node.cy}
              fill={i % 2 === 0 ? '#00d4ff' : '#a78bfa'}
              filter="url(#nodeGlow)"
              initial={{ r: 2 }}
              animate={{ r: [2, 3.5, 2] }}
              transition={{
                duration: 2,
                repeat: Infinity,
                ease: 'easeInOut',
                delay: i * 0.3,
              }}
              style={{ opacity: 0.9 }}
            />
          </g>
        ))}
      </svg>
    </div>
  );
};

export default CircuitBackground;
