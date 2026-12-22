import React from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { ArrowRight, ArrowLeft, Cpu } from 'lucide-react';
import ProgressTracker from '../components/ProgressTracker/ProgressTracker';
import SectionHeading from '../components/ui/SectionHeading';
import ComponentCard from '../components/ComponentCard/ComponentCard';
import Button from '../components/ui/Button';
import { projects } from '../data/projects';
import { useProject as useLiveProject } from '../lib/projects';
import { components as allComponents, getComponentsByIds } from '../data/components';

export default function ComponentsPage() {
  const { slug } = useParams();
  const navigate = useNavigate();

  const { project: liveProject } = useLiveProject(slug);
  const fallbackProject = projects.find((p) => p.slug === slug || p.id === slug);
  const project = liveProject ? { ...fallbackProject, ...liveProject } : fallbackProject;

  if (!project && !liveProject) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center p-4">
        <p className="text-white">Project not found.</p>
        <Link to="/projects" className="text-cyan-400 mt-2">Back to Projects</Link>
      </div>
    );
  }

  // Derive components from live project or fallback
  const liveComponentList = liveProject?.components && liveProject.components.length > 0
    ? liveProject.components.map((c, i) => {
        const found = allComponents.find(
          (ac) => ac.name.toLowerCase() === (c.component?.name || '').toLowerCase()
        );
        return {
          id: c.instanceKey || `comp-${i}`,
          name: c.component?.name || c.label || c.instanceKey,
          category: c.component?.category || found?.category || 'Hardware Module',
          image: c.component?.image || found?.image || '/assets/components/arduino-uno.png',
          description: found?.description || `Essential hardware component configured for ${project.title}.`,
          pins: found?.pins || [],
          specs: found?.specs || {},
          features: found?.features || [],
        };
      })
    : getComponentsByIds(project?.components || []);

  return (
    <div className="min-h-screen bg-electric-dark py-8 px-4 max-w-7xl mx-auto">
      {/* Progress Tracker (Stage 2) */}
      <ProgressTracker currentStep={2} projectSlug={project.slug} />

      <div className="mt-8">
        <SectionHeading
          title="KNOW YOUR ELECTRONIC COMPONENTS"
          subtitle={`Hardware components utilized in ${project.title}. Click any component to inspect its pinout, electrical limits, and physics principle.`}
        />
      </div>

      {/* Components Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mt-10">
        {liveComponentList.map((comp) => (
          <ComponentCard key={comp.id || comp.name} component={comp} />
        ))}
      </div>

      {/* Navigation Footer */}
      <div className="mt-12 flex justify-between items-center">
        <Link to={`/project/${project.slug}`}>
          <Button variant="secondary" size="md" className="flex items-center gap-2">
            <ArrowLeft size={16} />
            <span>Project Overview</span>
          </Button>
        </Link>

        <Button
          variant="primary"
          size="md"
          onClick={() => navigate(`/project/${project.slug}/circuit-diagram`)}
          className="flex items-center gap-2 shadow-neon-blue"
        >
          <span>Continue to Circuit Diagram</span>
          <ArrowRight size={16} />
        </Button>
      </div>
    </div>
  );
}
