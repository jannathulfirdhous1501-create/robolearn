import React from 'react';
import { Link, useParams } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  Eye,
  Cpu,
  CircuitBoard,
  HelpCircle,
  Award,
  MessageSquare,
  Check,
} from 'lucide-react';

/**
 * Project learning-flow stages.
 * `key` matches the URL segment after /project/:slug/
 */
const stages = [
  { key: '',                label: 'Overview',        icon: Eye,          path: '' },
  { key: 'components',      label: 'Components',      icon: Cpu,          path: '/components' },
  { key: 'circuit-builder', label: 'Circuit & Simulation', icon: CircuitBoard, path: '/circuit-builder' },
  { key: 'quiz',            label: 'Quiz',             icon: HelpCircle,   path: '/quiz' },
  { key: 'certificate',     label: 'Certificate',     icon: Award,        path: '/certificate' },
  { key: 'feedback',        label: 'Feedback',        icon: MessageSquare, path: '/feedback' },
];

/**
 * ProgressTracker — horizontal stepper for the project learning flow.
 *
 * Props:
 *  - currentStage   : the key of the active stage (derived from URL if omitted)
 *  - completedStages : string[] of completed stage keys
 *  - className       : extra wrapper classes
 */
export default function ProgressTracker({
  currentStage,
  completedStages = [],
  className = '',
}) {
  const { slug } = useParams();

  /* Determine current stage from the URL if not explicitly provided */
  const pathSuffix = typeof window !== 'undefined'
    ? window.location.pathname.split(`/project/${slug}`)[1] || ''
    : '';
  const activeKey =
    currentStage !== undefined
      ? currentStage
      : stages.find((s) => s.path === pathSuffix)?.key ?? '';

  const activeIndex = stages.findIndex((s) => s.key === activeKey);

  return (
    <div className={`w-full overflow-x-auto overflow-y-hidden py-4 ${className}`}>
      <div className="flex items-center min-w-[720px] px-2">
        {stages.map((stage, idx) => {
          const isCompleted = completedStages.includes(stage.key);
          const isCurrent = idx === activeIndex;
          const isPast = idx < activeIndex;
          const Icon = stage.icon;

          return (
            <React.Fragment key={stage.key}>
              {/* Connector line (before each stage except the first) */}
              {idx > 0 && (
                <div className="flex-1 h-0.5 mx-1 rounded-full relative overflow-hidden bg-white/10">
                  {(isPast || isCompleted) && (
                    <motion.div
                      className="absolute inset-y-0 left-0 bg-gradient-to-r from-cyan-500 to-blue-500"
                      initial={{ width: 0 }}
                      animate={{ width: '100%' }}
                      transition={{ duration: 0.5, delay: idx * 0.08 }}
                    />
                  )}
                </div>
              )}

              {/* Stage node */}
              <Link
                to={`/project/${slug}${stage.path}`}
                className="flex flex-col items-center gap-1.5 group shrink-0"
              >
                <motion.div
                  className={[
                    'relative w-10 h-10 rounded-full flex items-center justify-center border-2 transition-all duration-300',
                    isCurrent
                      ? 'border-cyan-400 bg-cyan-500/20 shadow-[0_0_16px_rgba(0,212,255,0.4)]'
                      : isCompleted || isPast
                      ? 'border-cyan-500/50 bg-cyan-500/10'
                      : 'border-white/15 bg-white/5 group-hover:border-white/30',
                  ].join(' ')}
                  whileHover={{ scale: 1.12 }}
                  whileTap={{ scale: 0.95 }}
                >
                  {isCompleted || isPast ? (
                    <Check size={16} className="text-cyan-400" />
                  ) : (
                    <Icon
                      size={16}
                      className={isCurrent ? 'text-cyan-400' : 'text-gray-500 group-hover:text-gray-300'}
                    />
                  )}

                  {/* Subtle static glow ring on current (avoids scrollbar jitter inside overflow-x-auto) */}
                  {isCurrent && (
                    <span className="absolute -inset-1 rounded-full border border-cyan-400/35 pointer-events-none" />
                  )}
                </motion.div>

                <span
                  className={`text-[10px] font-medium text-center leading-tight max-w-[72px] transition-colors ${
                    isCurrent
                      ? 'text-cyan-400'
                      : isCompleted || isPast
                      ? 'text-gray-400'
                      : 'text-gray-600 group-hover:text-gray-400'
                  }`}
                >
                  {stage.label}
                </span>
              </Link>
            </React.Fragment>
          );
        })}
      </div>
    </div>
  );
}
