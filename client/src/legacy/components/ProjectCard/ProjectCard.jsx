/**
 * ProjectCard.jsx
 * Individual project card with 3D tilt effect, neon border glow,
 * image zoom on hover, difficulty badge, progress bar, and staggered entrance.
 */
import { useRef, useState } from 'react';
import { motion, useMotionValue, useSpring, useTransform } from 'framer-motion';
import { Link } from 'react-router-dom';
import { Clock, Cpu, Play, ArrowRight } from 'lucide-react';

/* Difficulty badge colour map */
const difficultyColors = {
  Beginner: { bg: 'bg-emerald-500/20', text: 'text-emerald-400', border: 'border-emerald-500/40', glow: 'shadow-emerald-500/20' },
  Intermediate: { bg: 'bg-amber-500/20', text: 'text-amber-400', border: 'border-amber-500/40', glow: 'shadow-amber-500/20' },
  Advanced: { bg: 'bg-red-500/20', text: 'text-red-400', border: 'border-red-500/40', glow: 'shadow-red-500/20' },
};

const ProjectCard = ({ project, index = 0 }) => {
  const cardRef = useRef(null);
  const [isHovered, setIsHovered] = useState(false);

  /* ── 3D tilt via Framer Motion spring values ── */
  const x = useMotionValue(0);
  const y = useMotionValue(0);
  const rotateX = useSpring(useTransform(y, [-0.5, 0.5], [8, -8]), { stiffness: 200, damping: 20 });
  const rotateY = useSpring(useTransform(x, [-0.5, 0.5], [-8, 8]), { stiffness: 200, damping: 20 });

  const handleMouseMove = (e) => {
    if (!cardRef.current) return;
    const rect = cardRef.current.getBoundingClientRect();
    x.set((e.clientX - rect.left) / rect.width - 0.5);
    y.set((e.clientY - rect.top) / rect.height - 0.5);
  };
  const handleMouseLeave = () => {
    x.set(0);
    y.set(0);
    setIsHovered(false);
  };

  const diff = difficultyColors[project.difficulty] || difficultyColors.Beginner;

  return (
    <motion.div
      ref={cardRef}
      onMouseMove={handleMouseMove}
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={handleMouseLeave}
      style={{ rotateX, rotateY, transformPerspective: 1000 }}
      /* Staggered entrance */
      initial={{ opacity: 0, y: 50 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: '-40px' }}
      transition={{ duration: 0.6, delay: index * 0.1, ease: 'easeOut' }}
      className="relative group"
    >
      {/* ── Animated neon border glow ── */}
      <div
        className={`absolute -inset-[1px] rounded-2xl opacity-0 group-hover:opacity-100
          bg-gradient-to-r from-cyan-500 via-purple-500 to-cyan-500 blur-sm transition-opacity duration-500`}
        style={{ backgroundSize: '200% 200%', animation: isHovered ? 'gradient-shift 3s linear infinite' : 'none' }}
      />

      {/* Card body */}
      <div className="relative rounded-2xl overflow-hidden bg-[#111535]/90 backdrop-blur-md border border-white/5
        hover:border-transparent transition-colors duration-300">
        {/* ── Image area ── */}
        <div className="relative h-48 overflow-hidden">
          <motion.img
            src={project.image}
            alt={project.title}
            className="w-full h-full object-cover"
            animate={{ scale: isHovered ? 1.1 : 1 }}
            transition={{ duration: 0.5, ease: 'easeOut' }}
          />
          {/* Overlay gradient */}
          <div className="absolute inset-0 bg-gradient-to-t from-[#111535] via-[#111535]/40 to-transparent" />

          {/* Difficulty badge */}
          <div className="absolute top-3 left-3">
            <span
              className={`inline-flex items-center px-3 py-1 rounded-full text-xs font-bold tracking-wide uppercase
                ${diff.bg} ${diff.text} ${diff.border} border backdrop-blur-sm shadow-lg ${diff.glow}`}
            >
              {project.difficulty}
            </span>
          </div>

          {/* Estimated time badge */}
          <div className="absolute top-3 right-3 inline-flex items-center gap-1 px-2.5 py-1 rounded-full
            bg-black/40 text-gray-300 text-xs font-medium backdrop-blur-sm border border-white/10">
            <Clock className="w-3 h-3" />
            {project.estimatedTime}
          </div>
        </div>

        {/* ── Content area ── */}
        <div className="p-5">
          <h3 className="text-lg font-bold text-white mb-2 line-clamp-1 group-hover:text-cyan-300 transition-colors"
            style={{ fontFamily: "'Orbitron', sans-serif" }}
          >
            {project.title}
          </h3>

          <p className="text-sm text-gray-400 mb-4 line-clamp-2 leading-relaxed">
            {project.description}
          </p>

          {/* Component count */}
          <div className="flex items-center gap-2 mb-4 text-xs text-gray-500">
            <Cpu className="w-3.5 h-3.5 text-purple-400" />
            <span>{project.componentCount || project.components?.length || 0} Components</span>
          </div>

          {/* Progress bar (if started) */}
          {project.progress !== undefined && project.progress > 0 && (
            <div className="mb-4">
              <div className="flex justify-between text-xs text-gray-500 mb-1.5">
                <span>Progress</span>
                <span className="text-cyan-400 font-medium">{project.progress}%</span>
              </div>
              <div className="h-1.5 rounded-full bg-gray-800 overflow-hidden">
                <motion.div
                  className="h-full rounded-full bg-gradient-to-r from-cyan-500 to-blue-500"
                  initial={{ width: 0 }}
                  whileInView={{ width: `${project.progress}%` }}
                  viewport={{ once: true }}
                  transition={{ duration: 1, delay: 0.3, ease: 'easeOut' }}
                />
              </div>
            </div>
          )}

          {/* Action buttons */}
          <div className="flex gap-3">
            <Link to={`/project/${project.id}`} className="flex-1">
              <motion.button
                whileHover={{ scale: 1.03 }}
                whileTap={{ scale: 0.97 }}
                className="w-full flex items-center justify-center gap-2 py-2.5 rounded-lg font-semibold text-sm
                  bg-gradient-to-r from-cyan-500 to-blue-600 text-white
                  shadow-lg shadow-cyan-500/20 hover:shadow-cyan-500/40 transition-shadow cursor-pointer"
              >
                <Play className="w-4 h-4" />
                Start Project
              </motion.button>
            </Link>

            <Link to={`/project/${project.id}`}>
              <motion.button
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.97 }}
                className="flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-lg font-semibold text-sm
                  text-purple-400 border border-purple-500/30 hover:bg-purple-500/10 transition-colors cursor-pointer"
              >
                <ArrowRight className="w-4 h-4" />
                Details
              </motion.button>
            </Link>
          </div>
        </div>
      </div>

      {/* ── Inline keyframes for the gradient shift ── */}
      <style>{`
        @keyframes gradient-shift {
          0% { background-position: 0% 50%; }
          50% { background-position: 100% 50%; }
          100% { background-position: 0% 50%; }
        }
      `}</style>
    </motion.div>
  );
};

export default ProjectCard;
