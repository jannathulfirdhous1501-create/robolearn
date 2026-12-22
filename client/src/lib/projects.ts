import { useEffect, useState } from 'react';
import { api, errorText } from './api';
 
export interface ProjectCard {
  _id: string; title: string; slug: string; description: string; image: string;
  difficulty: 'Beginner' | 'Intermediate' | 'Advanced'; estimatedTime: string; order: number;
}
export interface ProjectDetail extends ProjectCard {
  objective: string; workingPrinciple: string; learningOutcomes: string[];
  requiredComponentsText: string[]; hardwareInfo: string;
  referenceImage: { url: string } | null;
  components: { instanceKey: string; label?: string; component: { name: string; category: string; image: string } }[];
}
 
/** Loads one project by slug OR id from the public API. Pages then use project._id for protected calls. */
export function useProject(slugOrId: string | undefined) {
  const [project, setProject] = useState<ProjectDetail | null>(null);
  const [error, setError] = useState('');
  useEffect(() => {
    if (!slugOrId) return;
    setProject(null);
    api<{ project: ProjectDetail }>(`/projects/${slugOrId}`)
      .then((r) => setProject(r.project))
      .catch((e) => setError(errorText(e)));
  }, [slugOrId]);
  return { project, error };
}
 
export const fetchProjects = () => api<{ projects: ProjectCard[] }>('/projects').then((r) => r.projects);
