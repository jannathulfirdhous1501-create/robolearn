import React from 'react';
import { motion } from 'framer-motion';
import { Bot, Layers, Users, Zap } from 'lucide-react';
import AnimatedCounter from '../ui/AnimatedCounter';
import GlassCard from '../ui/GlassCard';

const stats = [
  {
    icon: Bot,
    count: 7,
    suffix: '',
    label: 'Hands-on Projects',
    sub: 'From Obstacle Avoidance to Robotic Arms',
    color: '#00D4FF',
  },
  {
    icon: Layers,
    count: 50,
    suffix: '+',
    label: 'Hardware Components',
    sub: 'Microcontrollers, sensors, drivers & motors',
    color: '#7B2FFF',
  },
  {
    icon: Zap,
    count: 100,
    suffix: '%',
    label: 'Virtual Simulation',
    sub: 'Interactive circuit testing without burnt chips',
    color: '#00FF87',
  },
  {
    icon: Users,
    count: 15000,
    suffix: '+',
    label: 'Future Roboticists',
    sub: 'Students building interactive circuits globally',
    color: '#FF006E',
  },
];

export default function Stats() {
  return (
    <section className="py-16 px-4 max-w-7xl mx-auto">
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        {stats.map((s, idx) => {
          const Icon = s.icon;
          return (
            <motion.div
              key={s.label}
              initial={{ opacity: 0, scale: 0.9 }}
              whileInView={{ opacity: 1, scale: 1 }}
              viewport={{ once: true }}
              transition={{ delay: idx * 0.1, duration: 0.5 }}
            >
              <GlassCard className="p-6 text-center group hover:scale-[1.02] transition-all">
                <div
                  className="w-12 h-12 rounded-xl mx-auto mb-4 flex items-center justify-center transition-transform group-hover:rotate-6"
                  style={{
                    backgroundColor: `${s.color}15`,
                    border: `1px solid ${s.color}40`,
                    boxShadow: `0 0 15px ${s.color}30`,
                  }}
                >
                  <Icon size={24} style={{ color: s.color }} />
                </div>

                <div className="font-display font-black text-3xl sm:text-4xl text-white mb-1 flex items-center justify-center gap-1">
                  <AnimatedCounter to={s.count} duration={2} />
                  <span style={{ color: s.color }}>{s.suffix}</span>
                </div>

                <div className="text-white font-semibold text-base mb-1">
                  {s.label}
                </div>

                <div className="text-gray-400 text-xs leading-relaxed">
                  {s.sub}
                </div>
              </GlassCard>
            </motion.div>
          );
        })}
      </div>
    </section>
  );
}
