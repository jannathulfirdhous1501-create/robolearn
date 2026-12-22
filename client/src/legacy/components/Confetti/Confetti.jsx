import React, { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';

const COLORS = ['#0066FF', '#00D4FF', '#7B2FFF', '#00FF87', '#FF006E', '#FFB800', '#FFFFFF'];

export default function Confetti({ active = false, duration = 4000, particleCount = 60 }) {
  const [particles, setParticles] = useState([]);

  useEffect(() => {
    if (!active) {
      setParticles([]);
      return;
    }

    const newParticles = Array.from({ length: particleCount }).map((_, i) => ({
      id: i,
      x: Math.random() * 100, // percentage vw
      delay: Math.random() * 0.8,
      size: Math.random() * 8 + 6,
      color: COLORS[Math.floor(Math.random() * COLORS.length)],
      rotate: Math.random() * 360,
      shape: Math.random() > 0.5 ? 'circle' : 'rect',
      drift: (Math.random() - 0.5) * 150,
    }));

    setParticles(newParticles);

    const timer = setTimeout(() => {
      setParticles([]);
    }, duration);

    return () => clearTimeout(timer);
  }, [active, duration, particleCount]);

  return (
    <div className="fixed inset-0 pointer-events-none z-50 overflow-hidden">
      <AnimatePresence>
        {particles.map((p) => (
          <motion.div
            key={p.id}
            initial={{
              top: '-5%',
              left: `${p.x}%`,
              opacity: 1,
              rotate: 0,
              scale: 0.8,
            }}
            animate={{
              top: '105%',
              left: `calc(${p.x}% + ${p.drift}px)`,
              opacity: [1, 1, 0.8, 0],
              rotate: p.rotate + 720,
              scale: [0.8, 1.2, 0.9],
            }}
            transition={{
              duration: 3 + Math.random() * 2,
              delay: p.delay,
              ease: 'easeOut',
            }}
            style={{
              position: 'absolute',
              width: p.size,
              height: p.shape === 'rect' ? p.size * 1.5 : p.size,
              backgroundColor: p.color,
              borderRadius: p.shape === 'circle' ? '50%' : '2px',
              boxShadow: `0 0 10px ${p.color}`,
            }}
          />
        ))}
      </AnimatePresence>
    </div>
  );
}
