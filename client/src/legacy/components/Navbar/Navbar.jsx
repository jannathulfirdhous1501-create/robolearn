
import React from 'react';
import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Sparkles, ArrowRight } from 'lucide-react';

import HeroBanner from '../HeroBanner/HeroBanner';
import Stats from '../Stats/Stats';
import HowItWorks from '../HowItWorks/HowItWorks';
import ProjectCard from '../ProjectCard/ProjectCard';
import Button from '../ui/Button';
import { fetchProjects } from '../../../lib/projects';

export default function Home() {
  const [projects, setProjects] = useState([]);

  useEffect(() => {
    fetchProjects().then(setProjects).catch(console.error);
  }, []);

  return (
    <div className="min-h-screen bg-electric-dark text-white selection:bg-electric-cyan selection:text-black">

      {/* Hero Section */}
      <HeroBanner />

      {/* Platform Statistics */}
      <Stats />

      {/* Robotics Projects Section */}
      <section
        className="py-20 px-4 max-w-7xl mx-auto relative"
        id="projects"
      >
        <div className="flex flex-col sm:flex-row sm:items-end justify-between mb-12 gap-4">
          <div>
            <div className="flex items-center gap-2 text-electric-cyan text-xs font-mono uppercase tracking-widest mb-2">
              <Sparkles size={14} />
              <span>Comprehensive STEM Curriculum</span>
            </div>

            <h2 className="font-display font-black text-3xl sm:text-4xl text-white">
              Explore Our{' '}
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-electric-cyan via-electric-blue to-neon-purple">
                Robotics Projects
              </span>
            </h2>
          </div>

          <Link to="/projects">
            <Button variant="secondary" className="group">
              <span>View All 7 Courses</span>
              <ArrowRight
                size={16}
                className="group-hover:translate-x-1 transition-transform"
              />
            </Button>
          </Link>
        </div>

        {/* Project Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          {projects.map((project, idx) => (
            <ProjectCard
              key={project.id}
              project={project}
              index={idx}
            />
          ))}
        </div>
      </section>

      {/* How It Works Section */}
      <HowItWorks />

    </div>
  );
}
