import React from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  Clock,
  Cpu,
  CheckCircle,
  ArrowRight,
  Eye,
  Network,
  Award,
  Sparkles,
  BookOpen,
} from 'lucide-react';
import ProgressTracker from '../components/ProgressTracker/ProgressTracker';
import GlassCard from '../components/ui/GlassCard';
import Badge from '../components/ui/Badge';
import Button from '../components/ui/Button';
import LoadingSpinner from '../components/ui/LoadingSpinner';
import { useProject } from '../contexts/ProjectContext';
import { useProject as useLiveProject } from '../lib/projects';
import { getComponentsByIds } from '../data/components';

export default function ProjectDetails() {
  const { slug } = useParams();
  const navigate = useNavigate();

  const { projects } = useProject();
  const { project: liveProject, error } = useLiveProject(slug);

  const fallback = projects.find((p) => p.slug === slug || p.id === slug || p._id === slug);

  // If live data from admin is loaded, merge it seamlessly
  const project = liveProject
    ? {
        ...fallback,
        ...liveProject,
        id: liveProject.slug || liveProject._id,
        slug: liveProject.slug || slug,
        title: liveProject.title || fallback?.title,
        description: liveProject.description || fallback?.description,
        longDescription: liveProject.description || fallback?.longDescription || fallback?.description,
        difficulty: liveProject.difficulty || fallback?.difficulty || 'Beginner',
        category: liveProject.category || fallback?.category || 'Robotics',
        estimatedTime: liveProject.estimatedTime || fallback?.estimatedTime || '3-4 hours',
        objective: liveProject.objective || fallback?.objective,
        workingPrinciple: liveProject.workingPrinciple || fallback?.workingPrinciple,
        learningObjectives:
          liveProject.learningOutcomes && liveProject.learningOutcomes.length > 0
            ? liveProject.learningOutcomes
            : fallback?.learningObjectives || [],
        hardwareComponents:
          liveProject.components && liveProject.components.length > 0
            ? liveProject.components.map((c) => ({
                id: c.instanceKey,
                name: c.component?.name || c.label || c.instanceKey,
                category: c.component?.category || 'Hardware',
                image: c.component?.image || '/assets/components/arduino-uno.png',
              }))
            : getComponentsByIds(fallback?.components || []),
      }
    : fallback;

  if (!project && !liveProject) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center p-4 text-center">
        <h2 className="text-3xl font-display font-bold text-white mb-2">Project Not Found</h2>
        <p className="text-gray-400 mb-6">The requested robotics course does not exist.</p>
        <Link to="/projects">
          <Button variant="primary">Return to Projects List</Button>
        </Link>
      </div>
    );
  }

  const projectComponents = project.hardwareComponents || getComponentsByIds(project.components || []);

  const stagesLinks = [
    { name: 'Components', path: `/project/${project.slug}/components`, icon: Eye, desc: 'Inspect electronic hardware & datasheets' },
    { name: 'Circuit Diagram', path: `/project/${project.slug}/circuit-diagram`, icon: Network, desc: 'View schematic symbols & wiring layout' },
    { name: 'Circuit & Simulation', path: `/project/${project.slug}/circuit-builder`, icon: Cpu, desc: 'Wire the circuit yourself, then run a live simulation' },
    { name: 'Quiz', path: `/project/${project.slug}/quiz`, icon: Sparkles, desc: 'Verify knowledge with interactive questions' },
    { name: 'Certificate', path: `/project/${project.slug}/certificate`, icon: Award, desc: 'Generate accredited completion certificate' },
  ];

  return (
    <div className="min-h-screen bg-electric-dark py-8 px-4 max-w-7xl mx-auto">
      {/* Top Project Progress Tracker */}
      <ProgressTracker currentStep={1} projectSlug={project.slug} />

      {/* Hero Section */}
      <div className="relative mt-8 rounded-3xl p-8 sm:p-12 overflow-hidden border border-white/10 bg-electric-navy/60 backdrop-blur-md shadow-glass">
        <div className="max-w-3xl">
          <div className="flex flex-wrap items-center gap-3 mb-4">
            <Badge variant="cyan">{project.difficulty}</Badge>
            <Badge variant="purple">{project.category || 'Robotics'}</Badge>
            <span className="flex items-center gap-1.5 text-xs text-gray-400 font-mono">
              <Clock size={14} className="text-cyan-400" />
              <span>{project.estimatedTime}</span>
            </span>
          </div>

          <h1 className="font-display font-black text-3xl sm:text-5xl text-white mb-4 leading-tight">
            {project.title}
          </h1>

          <p className="text-gray-300 text-sm sm:text-base leading-relaxed mb-8">
            {project.longDescription || project.description}
          </p>

          <div className="flex flex-wrap items-center gap-4">
            <Button
              variant="primary"
              size="lg"
              onClick={() => navigate(`/project/${project.slug}/components`)}
              className="shadow-neon-cyan"
            >
              <span>Start Learning Components</span>
              <ArrowRight size={18} />
            </Button>

            <Link to={`/project/${project.slug}/circuit-builder`}>
              <Button variant="secondary" size="lg">
                <Network size={18} />
                <span>Jump to Virtual Builder</span>
              </Button>
            </Link>
          </div>
        </div>
      </div>

      {/* Grid: Learning Objectives & Hardware Preview */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 mt-12">
        {/* Learning Objectives */}
        <GlassCard className="p-8">
          <h2 className="font-display font-bold text-xl text-white mb-6 flex items-center gap-2">
            <CheckCircle size={20} className="text-neon-green" />
            <span>Learning Objectives</span>
          </h2>

          <div className="space-y-4">
            {project.learningObjectives && project.learningObjectives.length > 0 ? (
              project.learningObjectives.map((obj, i) => (
                <motion.div
                  key={i}
                  initial={{ opacity: 0, x: -10 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: i * 0.1 }}
                  className="flex items-start gap-3 p-3 rounded-xl bg-white/5 border border-white/5"
                >
                  <div className="w-5 h-5 rounded-full bg-emerald-500/20 text-emerald-400 flex items-center justify-center flex-shrink-0 mt-0.5 text-xs font-bold">
                    ✓
                  </div>
                  <p className="text-gray-300 text-xs sm:text-sm leading-relaxed">{obj}</p>
                </motion.div>
              ))
            ) : (
              <p className="text-sm text-gray-400">Master circuit wiring, component interfacing, and embedded robotics programming.</p>
            )}
          </div>

          {project.workingPrinciple && (
            <div className="mt-6 pt-6 border-t border-white/10">
              <h3 className="font-display font-bold text-sm text-cyan-400 mb-2 flex items-center gap-1.5">
                <BookOpen size={16} />
                <span>Working Principle</span>
              </h3>
              <p className="text-xs text-gray-300 leading-relaxed">{project.workingPrinciple}</p>
            </div>
          )}
        </GlassCard>

        {/* Required Hardware Components */}
        <GlassCard className="p-8 flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between mb-6">
              <h2 className="font-display font-bold text-xl text-white flex items-center gap-2">
                <Cpu size={20} className="text-electric-cyan" />
                <span>Required Hardware ({projectComponents.length})</span>
              </h2>
              <Link
                to={`/project/${project.slug}/components`}
                className="text-xs text-electric-cyan hover:underline flex items-center gap-1"
              >
                <span>View Datasheets</span>
                <ArrowRight size={12} />
              </Link>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
              {projectComponents.slice(0, 6).map((comp) => (
                <div
                  key={comp.id || comp.name}
                  className="p-3 rounded-xl bg-white/5 border border-white/5 text-center flex flex-col items-center justify-center group hover:border-cyan-500/30 transition-colors"
                >
                  {comp.image ? (
                    <img
                      src={comp.image}
                      alt={comp.name}
                      className="w-12 h-12 object-contain mb-2 group-hover:scale-110 transition-transform"
                      onError={(e) => { e.currentTarget.style.display = 'none'; }}
                    />
                  ) : (
                    <div className="w-10 h-10 rounded-lg bg-cyan-500/10 flex items-center justify-center text-electric-cyan mb-2 group-hover:scale-110 transition-transform">
                      <Cpu size={20} />
                    </div>
                  )}
                  <span className="text-xs font-medium text-white truncate max-w-full">
                    {comp.name}
                  </span>
                  <span className="text-[10px] text-gray-400 mt-0.5 truncate max-w-full">
                    {comp.category || 'Module'}
                  </span>
                </div>
              ))}
            </div>
          </div>

          <div className="mt-6 pt-6 border-t border-white/10 flex items-center justify-between text-xs text-gray-400">
            <span>All hardware provided in the virtual simulator</span>
            <span className="font-mono text-cyan-400">{projectComponents.length} parts required</span>
          </div>
        </GlassCard>
      </div>

      {/* Learning Journey Stages Grid */}
      <div className="mt-16">
        <h2 className="font-display font-bold text-2xl text-white mb-6">Course Curriculum & Stages</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {stagesLinks.map((stage, idx) => {
            const Icon = stage.icon;
            return (
              <Link key={stage.name} to={stage.path}>
                <GlassCard className="p-5 hover:border-cyan-500/40 group transition-all flex items-start gap-4">
                  <div className="w-10 h-10 rounded-xl bg-cyan-500/10 border border-cyan-500/20 text-electric-cyan flex items-center justify-center shrink-0 group-hover:bg-cyan-500 group-hover:text-black transition-colors">
                    <Icon size={20} />
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2">
                      <span className="text-xs font-mono text-cyan-400">STAGE 0{idx + 1}</span>
                    </div>
                    <h3 className="font-display font-bold text-white text-base mt-0.5 group-hover:text-electric-cyan transition-colors">
                      {stage.name}
                    </h3>
                    <p className="text-gray-400 text-xs mt-1 leading-relaxed">
                      {stage.desc}
                    </p>
                  </div>
                </GlassCard>
              </Link>
            );
          })}
        </div>
      </div>
    </div>
  );
}
