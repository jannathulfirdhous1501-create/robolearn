import React from 'react';
import { motion } from 'framer-motion';
import { Cpu, Eye, Network, Play, Wrench, Award, ArrowRight } from 'lucide-react';
import SectionHeading from '../ui/SectionHeading';
import GlassCard from '../ui/GlassCard';

const steps = [
  {
    number: '01',
    title: 'Choose a Project',
    desc: 'Select from 7 carefully engineered robotics courses suited for your STEM grade and skill level.',
    icon: Cpu,
    color: '#00D4FF',
  },
  {
    number: '02',
    title: 'Explore Components',
    desc: 'Inspect real hardware components, pinouts, working principles, and datasheet specifications.',
    icon: Eye,
    color: '#0066FF',
  },
  {
    number: '03',
    title: 'Build Virtual Circuit',
    desc: 'Connect microcontrollers, sensors, and actuators on our Tinkercad-inspired interactive breadboard canvas.',
    icon: Network,
    color: '#7B2FFF',
  },
  {
    number: '04',
    title: 'Run Simulation',
    desc: 'Simulate live signal flow, pulse-width modulation, sensor triggers, and actuator motions in real-time.',
    icon: Play,
    color: '#00FF87',
  },
  {
    number: '05',
    title: 'Physical Construction',
    desc: 'Follow step-by-step verified wiring blueprints with safety warnings to construct physical hardware.',
    icon: Wrench,
    color: '#FFB800',
  },
  {
    number: '06',
    title: 'Quiz & Certificate',
    desc: 'Pass project mastery assessments, get instant visual feedback, and download your accredited certificate.',
    icon: Award,
    color: '#FF006E',
  },
];

export default function HowItWorks() {
  return (
    <section className="py-20 px-4 max-w-7xl mx-auto relative overflow-hidden">
      <SectionHeading
        title="HOW IT WORKS"
        subtitle="Your journey from beginner electronics enthusiast to certified robotics maker."
      />

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 relative mt-12">
        {steps.map((step, idx) => {
          const IconComponent = step.icon;
          return (
            <motion.div
              key={step.number}
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: idx * 0.1, duration: 0.5 }}
            >
              <GlassCard className="h-full relative group hover:border-cyan-400/50 transition-all duration-300">
                {/* Glow pill behind icon */}
                <div
                  className="w-14 h-14 rounded-2xl flex items-center justify-center mb-6 transition-transform duration-300 group-hover:scale-110"
                  style={{
                    backgroundColor: `${step.color}15`,
                    border: `1px solid ${step.color}40`,
                    boxShadow: `0 0 20px ${step.color}30`,
                  }}
                >
                  <IconComponent size={28} style={{ color: step.color }} />
                </div>

                <div className="absolute top-6 right-6 font-display font-black text-3xl text-white/10 group-hover:text-white/20 transition-colors">
                  {step.number}
                </div>

                <h3 className="font-display font-bold text-xl text-white mb-2 group-hover:text-electric-cyan transition-colors">
                  {step.title}
                </h3>

                <p className="text-gray-400 text-sm leading-relaxed mb-4">
                  {step.desc}
                </p>

                <div className="flex items-center text-xs font-semibold gap-1 text-electric-cyan opacity-0 group-hover:opacity-100 transition-opacity">
                  <span>Explore step</span>
                  <ArrowRight size={14} />
                </div>
              </GlassCard>
            </motion.div>
          );
        })}
      </div>
    </section>
  );
}
