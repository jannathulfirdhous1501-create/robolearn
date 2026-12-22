/**
 * HeroBanner.jsx
 * Large futuristic hero section with gradient heading, animated background,
 * floating electronics, 3D robot, and mouse parallax effects.
 */
import { useRef, useState, useEffect } from 'react';
import { motion, useMotionValue, useTransform } from 'framer-motion';
import { Link } from 'react-router-dom';
import { Rocket, BookOpen } from 'lucide-react';
import FloatingComponents from '../RobotAnimation/FloatingComponents';
import CircuitBackground from '../RobotAnimation/CircuitBackground';

const HeroBanner = () => {
  const containerRef = useRef(null);
  const [mousePos, setMousePos] = useState({ x: 0, y: 0 });

  /* Track mouse for parallax */
  useEffect(() => {
    const handleMouse = (e) => {
      if (!containerRef.current) return;
      const rect = containerRef.current.getBoundingClientRect();
      const x = ((e.clientX - rect.left) / rect.width - 0.5) * 2; // -1 → 1
      const y = ((e.clientY - rect.top) / rect.height - 0.5) * 2;
      setMousePos({ x, y });
    };
    window.addEventListener('mousemove', handleMouse);
    return () => window.removeEventListener('mousemove', handleMouse);
  }, []);

  /* Parallax offsets for background layers */
  const bgShiftX = mousePos.x * -12;
  const bgShiftY = mousePos.y * -8;
  const floatShiftX = mousePos.x * 18;
  const floatShiftY = mousePos.y * 12;

  /* Staggered children animation */
  const containerVariants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: { staggerChildren: 0.15, delayChildren: 0.3 },
    },
  };
  const childVariants = {
    hidden: { opacity: 0, y: 30 },
    visible: { opacity: 1, y: 0, transition: { duration: 0.7, ease: 'easeOut' } },
  };

  return (
    <section
      ref={containerRef}
      className="relative min-h-screen flex items-center overflow-hidden bg-[#0a0e27]"
    >
      {/* ── Animated circuit background with parallax ── */}
      <motion.div
        className="absolute inset-0"
        animate={{ x: bgShiftX, y: bgShiftY }}
        transition={{ type: 'tween', ease: 'linear', duration: 0.1 }}
      >
        <CircuitBackground />
      </motion.div>

      {/* ── Floating electronic icons with parallax ── */}
      <motion.div
        className="absolute inset-0"
        animate={{ x: floatShiftX, y: floatShiftY }}
        transition={{ type: 'tween', ease: 'linear', duration: 0.15 }}
      >
        <FloatingComponents />
      </motion.div>

      {/* ── Glowing grid floor effect ── */}
      <div className="absolute bottom-0 left-0 right-0 h-[40%] pointer-events-none z-[1]">
        <div
          className="w-full h-full opacity-20"
          style={{
            background:
              'linear-gradient(to top, rgba(0,212,255,0.15), transparent)',
            maskImage:
              'linear-gradient(to top, black 0%, transparent 100%)',
            WebkitMaskImage:
              'linear-gradient(to top, black 0%, transparent 100%)',
          }}
        >
          <svg width="100%" height="100%" xmlns="http://www.w3.org/2000/svg">
            <defs>
              <pattern id="heroGrid" width="60" height="60" patternUnits="userSpaceOnUse">
                <path d="M 60 0 L 0 0 0 60" fill="none" stroke="rgba(0,212,255,0.3)" strokeWidth="0.5" />
              </pattern>
            </defs>
            <rect width="100%" height="100%" fill="url(#heroGrid)" />
          </svg>
        </div>
      </div>

      {/* ── Ambient gradient orbs ── */}
      <div className="absolute top-1/4 -left-32 w-96 h-96 bg-blue-600/10 rounded-full blur-[120px] pointer-events-none" />
      <div className="absolute bottom-1/4 -right-32 w-96 h-96 bg-purple-600/10 rounded-full blur-[120px] pointer-events-none" />
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[500px] h-[500px] bg-cyan-600/5 rounded-full blur-[150px] pointer-events-none" />

      {/* ── Main content ── */}
      <div className="relative z-10 w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20 md:py-12">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 lg:gap-12 items-center">
          {/* ─── Left: text content ─── */}
          <motion.div
            variants={containerVariants}
            initial="hidden"
            animate="visible"
            className="text-center lg:text-left"
          >
            {/* Overline badge */}
            <motion.div variants={childVariants} className="inline-flex items-center gap-2 mb-6">
              <span className="px-4 py-1.5 rounded-full text-xs font-semibold tracking-widest uppercase
                bg-cyan-500/10 text-cyan-400 border border-cyan-500/20 backdrop-blur-sm">
                🤖 Interactive Robotics Platform
              </span>
            </motion.div>

            {/* Main heading */}
            <motion.h1
              variants={childVariants}
              className="text-4xl sm:text-5xl md:text-6xl lg:text-7xl font-extrabold leading-tight mb-6"
              style={{ fontFamily: "'Orbitron', sans-serif" }}
            >
              <span className="block bg-gradient-to-r from-cyan-400 via-blue-500 to-purple-600 bg-clip-text text-transparent">
                WELCOME TO
              </span>
              <span className="block bg-gradient-to-r from-blue-400 via-purple-500 to-cyan-400 bg-clip-text text-transparent mt-1">
                ROBOLEARN
              </span>
            </motion.h1>

            {/* Subheading */}
            <motion.p
              variants={childVariants}
              className="text-lg sm:text-xl md:text-2xl font-medium text-cyan-300/90 mb-5"
              style={{ fontFamily: "'Orbitron', sans-serif" }}
            >
              Learn Robotics. Build Circuits. Simulate Ideas. Create the Future.
            </motion.p>

            {/* Description */}
            <motion.p
              variants={childVariants}
              className="text-base sm:text-lg text-gray-400 max-w-xl mx-auto lg:mx-0 mb-8 leading-relaxed"
            >
              Dive into hands-on robotics projects with interactive circuit simulations,
              step-by-step guides, and real-time visualisations. Whether you're a beginner
              or an advanced maker, RoboLearn helps you master electronics and robotics
              one project at a time.
            </motion.p>

            {/* CTA Buttons */}
            <motion.div variants={childVariants} className="flex flex-col sm:flex-row gap-4 justify-center lg:justify-start">
              {/* Primary CTA */}
              <Link to="/projects">
                <motion.button
                  whileHover={{ scale: 1.05, boxShadow: '0 0 30px rgba(0,212,255,0.5)' }}
                  whileTap={{ scale: 0.97 }}
                  className="group relative inline-flex items-center gap-3 px-8 py-4 rounded-xl font-bold text-white
                    bg-gradient-to-r from-cyan-500 to-blue-600 shadow-lg shadow-cyan-500/25
                    hover:shadow-cyan-500/40 transition-shadow cursor-pointer overflow-hidden"
                >
                  {/* Shine sweep */}
                  <span className="absolute inset-0 bg-gradient-to-r from-transparent via-white/20 to-transparent
                    translate-x-[-200%] group-hover:translate-x-[200%] transition-transform duration-700" />
                  <Rocket className="w-5 h-5 relative z-10" />
                  <span className="relative z-10">Explore Projects</span>
                </motion.button>
              </Link>

              {/* Secondary CTA */}
              <Link to="/projects">
                <motion.button
                  whileHover={{ scale: 1.05, boxShadow: '0 0 25px rgba(124,58,237,0.4)' }}
                  whileTap={{ scale: 0.97 }}
                  className="inline-flex items-center gap-3 px-8 py-4 rounded-xl font-bold
                    text-purple-300 border-2 border-purple-500/50 bg-purple-500/10
                    hover:bg-purple-500/20 backdrop-blur-sm transition-colors cursor-pointer"
                >
                  <BookOpen className="w-5 h-5" />
                  Start Learning
                </motion.button>
              </Link>
            </motion.div>

            {/* Quick stats bar */}
            <motion.div
              variants={childVariants}
              className="flex flex-wrap gap-6 mt-10 justify-center lg:justify-start"
            >
              {[
                { value: '7+', label: 'Projects' },
                { value: '50+', label: 'Components' },
                { value: '100%', label: 'Interactive' },
              ].map((stat, i) => (
                <div key={i} className="text-center">
                  <div className="text-xl font-bold text-cyan-400" style={{ fontFamily: "'Orbitron', sans-serif" }}>
                    {stat.value}
                  </div>
                  <div className="text-xs text-gray-500 uppercase tracking-widest">{stat.label}</div>
                </div>
              ))}
            </motion.div>
          </motion.div>

          {/* ─── Right: Robot Animation Video ─── */}
          <motion.div
            initial={{ opacity: 0, scale: 0.8 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 1, delay: 0.6, ease: 'easeOut' }}
            className="relative w-full h-[400px] sm:h-[450px] lg:h-[550px] flex items-center justify-center"
          >
            {/* Glow behind robot */}
            <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
              <div className="w-72 h-72 bg-cyan-500/15 rounded-full blur-[80px]" />
            </div>
            <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
              <div className="w-48 h-48 bg-purple-500/15 rounded-full blur-[60px]" />
            </div>

            {/* Futuristic holographic video container */}
            <div className="relative z-10 w-full h-full flex items-center justify-center p-2 sm:p-4">
              <div className="relative w-full max-w-[540px] aspect-[16/9] sm:aspect-[900/506] rounded-2xl overflow-hidden border border-cyan-500/30 bg-gradient-to-b from-white/10 to-white/5 backdrop-blur-md shadow-2xl shadow-cyan-500/20 group">
                {/* Tech corner accents */}
                <div className="absolute top-2 left-2 w-3 h-3 border-t-2 border-l-2 border-cyan-400 z-20 pointer-events-none" />
                <div className="absolute top-2 right-2 w-3 h-3 border-t-2 border-r-2 border-cyan-400 z-20 pointer-events-none" />
                <div className="absolute bottom-2 left-2 w-3 h-3 border-b-2 border-l-2 border-cyan-400 z-20 pointer-events-none" />
                <div className="absolute bottom-2 right-2 w-3 h-3 border-b-2 border-r-2 border-cyan-400 z-20 pointer-events-none" />

                {/* Subdued live indicator */}
                <div className="absolute top-3 left-3 z-20 flex items-center gap-1.5 px-2 py-0.5 rounded-full bg-black/50 backdrop-blur-md border border-cyan-500/30 text-[10px] font-semibold text-cyan-300 pointer-events-none">
                  <span className="w-1.5 h-1.5 rounded-full bg-cyan-400 animate-pulse" />
                  AI ASSISTANT
                </div>

                {/* Autoplay looping muted video */}
                <video
                  autoPlay
                  loop
                  muted
                  playsInline
                  controls={false}
                  poster="/assets/videos/robot-hero-poster.png"
                  className="w-full h-full object-contain bg-white"
                >
                  <source src="/assets/videos/robot-hero.webm" type="video/webm" />
                  <source src="/assets/videos/robot-hero.mp4" type="video/mp4" />
                  {/* Fallback image */}
                  <img
                    src="/assets/videos/robot-hero-poster.png"
                    alt="RoboLearn Futuristic AI Robot"
                    className="w-full h-full object-contain"
                  />
                </video>
              </div>
            </div>

            {/* Decorative ring */}
            <div className="absolute bottom-4 left-1/2 -translate-x-1/2 w-64 h-8 rounded-full
              bg-gradient-to-r from-transparent via-cyan-500/25 to-transparent blur-sm pointer-events-none" />
          </motion.div>
        </div>
      </div>

      {/* ── Bottom gradient fade ── */}
      <div className="absolute bottom-0 left-0 right-0 h-24 bg-gradient-to-t from-[#0a0e27] to-transparent z-[3] pointer-events-none" />
    </section>
  );
};

export default HeroBanner;
