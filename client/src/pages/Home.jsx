import React from 'react';
import { motion } from 'framer-motion';
import { Link } from 'react-router-dom';
import { ArrowRight, Sparkles, Compass } from 'lucide-react';
import HeroBanner from '../components/HeroBanner/HeroBanner';
import Stats from '../components/Stats/Stats';
import HowItWorks from '../components/HowItWorks/HowItWorks';
import ProjectCard from '../components/ProjectCard/ProjectCard';
import SectionHeading from '../components/ui/SectionHeading';
import Button from '../components/ui/Button';
import { useProject } from '../contexts/ProjectContext';

export default function Home() {
  const { projects } = useProject();
  return (
    <div className="min-h-screen bg-electric-dark text-white selection:bg-electric-cyan selection:text-black">
      {/* 3D Robot Hero Section */}
      <HeroBanner />

      {/* Real-time Platform Statistics */}
      <Stats />

      {/* Seven Robotics Projects Section */}
      <section className="py-20 px-4 max-w-7xl mx-auto relative" id="projects-section">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between mb-12 gap-4">
          <div>
            <div className="flex items-center gap-2 text-electric-cyan text-xs font-mono uppercase tracking-widest mb-2">
              <Sparkles size={14} />
              <span>Comprehensive STEM Curriculum</span>
            </div>
            <h2 className="font-display font-black text-3xl sm:text-4xl text-white">
              Explore Our <span className="text-transparent bg-clip-text bg-gradient-to-r from-electric-cyan via-electric-blue to-neon-purple">Robotics Projects</span>
            </h2>
          </div>

          <Link to="/projects">
            <Button variant="secondary" className="group">
              <span>View All {projects.length || 8} Courses</span>
              <ArrowRight size={16} className="group-hover:translate-x-1 transition-transform" />
            </Button>
          </Link>
        </div>

        {/* 7 Project Cards Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          {projects.map((project, idx) => (
            <ProjectCard key={project.id} project={project} index={idx} />
          ))}
        </div>
      </section>

      {/* How It Works Section */}
      <HowItWorks />

      {/* Call to Action Banner */}
      <section className="py-24 px-4 max-w-6xl mx-auto relative">
        <div className="relative rounded-3xl p-8 sm:p-14 overflow-hidden border border-cyan-500/30 bg-gradient-to-r from-electric-navy via-[#11183E] to-electric-navy shadow-neon-blue text-center">
          {/* Decorative glowing background orbs */}
          <div className="absolute -top-24 -left-24 w-72 h-72 rounded-full bg-cyan-500/10 blur-3xl pointer-events-none" />
          <div className="absolute -bottom-24 -right-24 w-72 h-72 rounded-full bg-purple-500/10 blur-3xl pointer-events-none" />

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="max-w-2xl mx-auto relative z-10"
          >
            <span className="px-3.5 py-1 rounded-full text-xs font-mono font-bold bg-cyan-400/10 text-electric-cyan border border-cyan-400/30 uppercase tracking-widest inline-block mb-4">
              Begin Your STEM Adventure
            </span>

            <h2 className="font-display font-black text-3xl sm:text-5xl text-white mb-6 leading-tight">
              Ready to Build Your First <span className="text-electric-cyan">Autonomous Robot?</span>
            </h2>

            <p className="text-gray-300 text-sm sm:text-base leading-relaxed mb-8">
              Join thousands of students constructing real-world circuits, mastering Arduino code, and gaining verified STEM completion certificates.
            </p>

            <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
              <Link to="/project/smart-obstacle-avoiding-robot">
                <Button variant="primary" size="lg" className="w-full sm:w-auto shadow-neon-cyan">
                  Start Project 01: Obstacle Robot &rarr;
                </Button>
              </Link>
              <Link to="/components">
                <Button variant="secondary" size="lg" className="w-full sm:w-auto">
                  <Compass size={16} />
                  <span>Browse Components Library</span>
                </Button>
              </Link>
            </div>
          </motion.div>
        </div>
      </section>
    </div>
  );
}

