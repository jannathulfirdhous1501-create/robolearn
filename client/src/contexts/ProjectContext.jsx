import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { projects as fallbackProjects } from '../data/projects';
import { fetchProjects } from '../lib/projects';

const ProjectContext = createContext(null);

const STAGES = [
  'overview',
  'components',
  'circuit-diagram',
  'circuit-builder',
  'quiz',
  'certificate',
  'feedback',
];

export function ProjectProvider({ children }) {
  const [projectProgress, setProjectProgress] = useState(() => {
    try {
      const saved = localStorage.getItem('robolearn_projects_progress');
      return saved ? JSON.parse(saved) : {};
    } catch {
      return {};
    }
  });

  const [projectList, setProjectList] = useState(fallbackProjects);
  const [loading, setLoading] = useState(false);

  const refreshProjects = useCallback(async () => {
    setLoading(true);
    try {
      const live = await fetchProjects();
      if (live && live.length > 0) {
        // Start with all fallback projects mapped by slug
        const projectMap = new Map();
        fallbackProjects.forEach((f) => {
          projectMap.set(f.slug, { ...f });
        });

        // Overlay or append live projects from backend
        live.forEach((p) => {
          const key = p.slug || p._id;
          const fallback = fallbackProjects.find(
            (f) => f.slug === p.slug || f.id === p.slug || f.slug === p._id || f.id === p._id
          );
          projectMap.set(key, {
            ...fallback,
            ...p,
            id: p.slug || p._id || fallback?.id,
            slug: p.slug || p._id || fallback?.slug,
            image:
              p.image ||
              p.referenceImage?.url ||
              fallback?.image ||
              '/assets/diagrams/obstacle-avoiding-robot.png',
            tags: p.tags || fallback?.tags || [p.category || 'Robotics', p.difficulty || 'Beginner'],
            learningObjectives: p.learningOutcomes || fallback?.learningObjectives || [],
          });
        });

        setProjectList(Array.from(projectMap.values()));
      } else {
        setProjectList(fallbackProjects);
      }
    } catch (e) {
      console.warn('Could not fetch live projects, using fallback data:', e);
      setProjectList(fallbackProjects);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    refreshProjects();
  }, [refreshProjects]);

  useEffect(() => {
    try {
      localStorage.setItem('robolearn_projects_progress', JSON.stringify(projectProgress));
    } catch (e) {
      console.error(e);
    }
  }, [projectProgress]);

  const markStageComplete = (slug, stage) => {
    setProjectProgress((prev) => {
      const current = prev[slug] || { completedStages: [], currentStage: 'overview' };
      const completed = new Set(current.completedStages);
      completed.add(stage);

      return {
        ...prev,
        [slug]: {
          completedStages: Array.from(completed),
          currentStage: stage,
          lastUpdated: new Date().toISOString(),
        },
      };
    });
  };

  const getProgressPercentage = (slug) => {
    const proj = projectProgress[slug];
    if (!proj || !proj.completedStages) return 0;
    const done = proj.completedStages.filter((s) => STAGES.includes(s)).length;
    const pct = Math.round((done / STAGES.length) * 100);
    return Math.min(100, pct);
  };

  const isStageCompleted = (slug, stage) => {
    const proj = projectProgress[slug];
    return !!proj?.completedStages?.includes(stage);
  };

  return (
    <ProjectContext.Provider
      value={{
        projects: projectList,
        loading,
        refreshProjects,
        projectProgress,
        markStageComplete,
        getProgressPercentage,
        isStageCompleted,
      }}
    >
      {children}
    </ProjectContext.Provider>
  );
}

export function useProject() {
  const context = useContext(ProjectContext);
  if (!context) {
    throw new Error('useProject must be used within a ProjectProvider');
  }
  return context;
}
