import React, { useState, useEffect } from 'react';
import { Search, Filter, Sparkles, RefreshCw } from 'lucide-react';
import ProjectCard from '../components/ProjectCard/ProjectCard';
import SectionHeading from '../components/ui/SectionHeading';
import LoadingSpinner from '../components/ui/LoadingSpinner';
import { useProject } from '../contexts/ProjectContext';

export default function Projects() {
  const { projects, loading, refreshProjects } = useProject();
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedDifficulty, setSelectedDifficulty] = useState('All');

  useEffect(() => {
    refreshProjects?.();
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  const difficulties = ['All', 'Beginner', 'Intermediate', 'Advanced'];

  const filteredProjects = (projects || []).filter((project) => {
    const title = project.title || '';
    const desc = project.description || '';
    const matchesSearch =
      title.toLowerCase().includes(searchTerm.toLowerCase()) ||
      desc.toLowerCase().includes(searchTerm.toLowerCase()) ||
      project.tags?.some((t) => t.toLowerCase().includes(searchTerm.toLowerCase()));

    const matchesDifficulty =
      selectedDifficulty === 'All' || project.difficulty === selectedDifficulty;

    return matchesSearch && matchesDifficulty;
  });

  return (
    <div className="min-h-screen bg-electric-dark py-12 px-4 max-w-7xl mx-auto">
      <div className="flex items-center justify-between">
        <SectionHeading
          title="EXPLORE ROBOTICS PROJECTS"
          subtitle="Hardware and circuit projects engineered for STEM students. Fully interactive and synced with your lab."
        />
        <button
          onClick={() => refreshProjects?.()}
          className="p-2 rounded-xl bg-cyan-500/10 hover:bg-cyan-500/20 text-cyan-400 border border-cyan-500/30 transition-all flex items-center gap-1.5 text-xs font-mono"
          title="Refresh projects list from server"
        >
          <RefreshCw size={14} className={loading ? 'animate-spin' : ''} />
          <span className="hidden sm:inline">Sync</span>
        </button>
      </div>

      {/* Filter and Search Bar */}
      <div className="flex flex-col md:flex-row items-center justify-between gap-4 mt-8 mb-12 bg-electric-navy/60 p-4 rounded-2xl border border-white/10 backdrop-blur-md">
        {/* Search */}
        <div className="relative w-full md:w-80">
          <Search size={16} className="absolute left-3.5 top-3 text-gray-400" />
          <input
            type="text"
            placeholder="Search projects, sensors, motors..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full bg-black/40 border border-white/10 rounded-xl pl-10 pr-4 py-2 text-sm text-white placeholder-gray-500 focus:outline-none focus:border-cyan-400"
          />
        </div>

        {/* Difficulty Tabs */}
        <div className="flex items-center gap-1.5 w-full md:w-auto overflow-x-auto pb-1 sm:pb-0">
          <Filter size={16} className="text-gray-400 hidden sm:inline mr-1" />
          {difficulties.map((diff) => (
            <button
              key={diff}
              onClick={() => setSelectedDifficulty(diff)}
              className={`px-4 py-1.5 rounded-xl text-xs font-medium transition-all whitespace-nowrap ${
                selectedDifficulty === diff
                  ? 'bg-gradient-to-r from-blue-500 to-cyan-400 text-white shadow-neon-blue'
                  : 'text-gray-400 hover:text-white hover:bg-white/5'
              }`}
            >
              {diff}
            </button>
          ))}
        </div>
      </div>

      {/* Projects Grid */}
      {loading && (!projects || projects.length === 0) ? (
        <div className="py-20 flex justify-center">
          <LoadingSpinner size="lg" label="Loading circuits..." />
        </div>
      ) : filteredProjects.length === 0 ? (
        <div className="text-center py-20 bg-electric-navy/30 rounded-3xl border border-white/5">
          <Sparkles size={40} className="mx-auto text-gray-600 mb-3" />
          <p className="text-gray-400 text-lg">No projects match your search criteria.</p>
          <button
            onClick={() => {
              setSearchTerm('');
              setSelectedDifficulty('All');
            }}
            className="mt-4 text-cyan-400 text-sm hover:underline"
          >
            Clear filters
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          {filteredProjects.map((project, idx) => (
            <ProjectCard key={project.id || project._id || project.slug} project={project} index={idx} />
          ))}
        </div>
      )}
    </div>
  );
}
