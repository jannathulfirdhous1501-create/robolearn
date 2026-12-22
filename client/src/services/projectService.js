import api from './api';
import { projects } from '../data/projects';
import { circuitData } from '../data/circuitData';

export const projectService = {
  async getProjects() {
    try {
      return await api.get('/projects');
    } catch {
      return projects;
    }
  },

  async getProjectBySlug(slug) {
    try {
      return await api.get(`/projects/${slug}`);
    } catch {
      return projects.find((p) => p.slug === slug || p.id === slug) || null;
    }
  },

  async getCircuitData(slug) {
    try {
      return await api.get(`/projects/${slug}/circuit`);
    } catch {
      return circuitData[slug] || null;
    }
  },

  async saveCircuitProgress(slug, state) {
    try {
      return await api.post(`/projects/${slug}/progress`, state);
    } catch {
      const key = `robolearn_progress_${slug}`;
      localStorage.setItem(key, JSON.stringify(state));
      return { success: true };
    }
  },
};

export default projectService;
