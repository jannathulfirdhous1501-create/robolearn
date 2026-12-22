/**
 * FloatingComponents.jsx
 * Floating electronic component SVG icons that drift around the hero area
 * with independent speeds, rotation, and neon glow effects.
 */
import { motion } from 'framer-motion';

/* ── SVG icon definitions for electronic components ── */
const Resistor = ({ color = '#00d4ff' }) => (
  <svg width="48" height="48" viewBox="0 0 48 48" fill="none" xmlns="http://www.w3.org/2000/svg">
    <line x1="4" y1="24" x2="12" y2="24" stroke={color} strokeWidth="2" />
    <polyline points="12,24 15,14 19,34 23,14 27,34 31,14 35,24 36,24" fill="none" stroke={color} strokeWidth="2" strokeLinejoin="round" />
    <line x1="36" y1="24" x2="44" y2="24" stroke={color} strokeWidth="2" />
  </svg>
);

const Capacitor = ({ color = '#a78bfa' }) => (
  <svg width="48" height="48" viewBox="0 0 48 48" fill="none" xmlns="http://www.w3.org/2000/svg">
    <line x1="24" y1="4" x2="24" y2="18" stroke={color} strokeWidth="2" />
    <line x1="14" y1="18" x2="34" y2="18" stroke={color} strokeWidth="3" />
    <line x1="14" y1="28" x2="34" y2="28" stroke={color} strokeWidth="3" />
    <line x1="24" y1="28" x2="24" y2="44" stroke={color} strokeWidth="2" />
  </svg>
);

const LED = ({ color = '#22d3ee' }) => (
  <svg width="48" height="48" viewBox="0 0 48 48" fill="none" xmlns="http://www.w3.org/2000/svg">
    <polygon points="24,10 12,34 36,34" fill="none" stroke={color} strokeWidth="2" />
    <line x1="12" y1="34" x2="36" y2="34" stroke={color} strokeWidth="2" />
    <line x1="24" y1="34" x2="24" y2="44" stroke={color} strokeWidth="2" />
    <line x1="30" y1="14" x2="38" y2="6" stroke={color} strokeWidth="1.5" />
    <polyline points="35,6 38,6 38,9" fill="none" stroke={color} strokeWidth="1.5" />
    <line x1="34" y1="18" x2="42" y2="10" stroke={color} strokeWidth="1.5" />
    <polyline points="39,10 42,10 42,13" fill="none" stroke={color} strokeWidth="1.5" />
  </svg>
);

const Chip = ({ color = '#7c3aed' }) => (
  <svg width="48" height="48" viewBox="0 0 48 48" fill="none" xmlns="http://www.w3.org/2000/svg">
    <rect x="12" y="12" width="24" height="24" rx="2" stroke={color} strokeWidth="2" />
    <rect x="18" y="18" width="12" height="12" rx="1" fill={color} fillOpacity="0.3" stroke={color} strokeWidth="1" />
    {/* Pins */}
    {[18, 24, 30].map((x) => (
      <g key={`top-${x}`}>
        <line x1={x} y1="4" x2={x} y2="12" stroke={color} strokeWidth="1.5" />
        <line x1={x} y1="36" x2={x} y2="44" stroke={color} strokeWidth="1.5" />
      </g>
    ))}
    {[18, 24, 30].map((y) => (
      <g key={`left-${y}`}>
        <line x1="4" y1={y} x2="12" y2={y} stroke={color} strokeWidth="1.5" />
        <line x1="36" y1={y} x2="44" y2={y} stroke={color} strokeWidth="1.5" />
      </g>
    ))}
  </svg>
);

const Gear = ({ color = '#06b6d4' }) => (
  <svg width="48" height="48" viewBox="0 0 48 48" fill="none" xmlns="http://www.w3.org/2000/svg">
    <path
      d="M24,8 L27,12 L32,10 L32,15 L37,16 L34,20 L38,24 L34,28 L37,32 L32,33 L32,38 L27,36 L24,40 L21,36 L16,38 L16,33 L11,32 L14,28 L10,24 L14,20 L11,16 L16,15 L16,10 L21,12 Z"
      stroke={color}
      strokeWidth="2"
      fill="none"
    />
    <circle cx="24" cy="24" r="6" stroke={color} strokeWidth="2" fill="none" />
  </svg>
);

const CircuitBoard = ({ color = '#00d4ff' }) => (
  <svg width="48" height="48" viewBox="0 0 48 48" fill="none" xmlns="http://www.w3.org/2000/svg">
    <rect x="6" y="6" width="36" height="36" rx="3" stroke={color} strokeWidth="2" />
    <line x1="12" y1="14" x2="24" y2="14" stroke={color} strokeWidth="1.5" />
    <line x1="24" y1="14" x2="24" y2="24" stroke={color} strokeWidth="1.5" />
    <line x1="24" y1="24" x2="36" y2="24" stroke={color} strokeWidth="1.5" />
    <line x1="12" y1="34" x2="20" y2="34" stroke={color} strokeWidth="1.5" />
    <line x1="20" y1="34" x2="20" y2="24" stroke={color} strokeWidth="1.5" />
    <circle cx="24" cy="14" r="2" fill={color} />
    <circle cx="24" cy="24" r="2" fill={color} />
    <circle cx="20" cy="34" r="2" fill={color} />
    <rect x="30" y="30" width="6" height="6" rx="1" fill={color} fillOpacity="0.4" stroke={color} strokeWidth="1" />
  </svg>
);

/* ── Floating component config — each gets a unique animation path ── */
const components = [
  { Icon: Resistor, x: '8%', y: '15%', size: 44, delay: 0, duration: 14, color: '#00d4ff' },
  { Icon: Capacitor, x: '85%', y: '20%', size: 40, delay: 1.2, duration: 16, color: '#a78bfa' },
  { Icon: LED, x: '12%', y: '70%', size: 42, delay: 2.5, duration: 12, color: '#22d3ee' },
  { Icon: Chip, x: '78%', y: '65%', size: 46, delay: 0.8, duration: 18, color: '#7c3aed' },
  { Icon: Gear, x: '92%', y: '45%', size: 38, delay: 3, duration: 15, color: '#06b6d4' },
  { Icon: CircuitBoard, x: '5%', y: '42%', size: 40, delay: 1.8, duration: 13, color: '#00d4ff' },
  { Icon: Resistor, x: '70%', y: '10%', size: 36, delay: 4, duration: 17, color: '#a78bfa' },
  { Icon: LED, x: '55%', y: '78%', size: 38, delay: 2, duration: 14, color: '#06b6d4' },
  { Icon: Gear, x: '30%', y: '85%', size: 34, delay: 3.5, duration: 16, color: '#7c3aed' },
  { Icon: Chip, x: '45%', y: '8%', size: 36, delay: 0.5, duration: 15, color: '#22d3ee' },
];

const FloatingComponents = () => {
  return (
    <div className="absolute inset-0 overflow-hidden pointer-events-none z-[2]">
      {components.map((comp, i) => {
        const { Icon, x, y, size, delay, duration, color } = comp;
        /* Each element floats in a gentle looping path */
        const yDrift = i % 2 === 0 ? [-12, 12, -12] : [10, -10, 10];
        const xDrift = i % 3 === 0 ? [-8, 8, -8] : [6, -6, 6];

        return (
          <motion.div
            key={i}
            className="absolute"
            style={{
              left: x,
              top: y,
              width: size,
              height: size,
              filter: `drop-shadow(0 0 8px ${color}80)`,
            }}
            initial={{ opacity: 0, scale: 0.5 }}
            animate={{ opacity: [0.35, 0.7, 0.35], scale: [0.9, 1.05, 0.9] }}
            transition={{
              duration: duration * 0.6,
              repeat: Infinity,
              ease: 'easeInOut',
              delay,
            }}
          >
            {/* Floating Y movement */}
            <motion.div
              animate={{ y: yDrift, x: xDrift }}
              transition={{
                duration,
                repeat: Infinity,
                ease: 'easeInOut',
                delay,
              }}
            >
              {/* Rotation */}
              <motion.div
                animate={{ rotate: [0, 360] }}
                transition={{
                  duration: duration * 2.5,
                  repeat: Infinity,
                  ease: 'linear',
                  delay,
                }}
              >
                <Icon color={color} />
              </motion.div>
            </motion.div>
          </motion.div>
        );
      })}
    </div>
  );
};

export default FloatingComponents;
