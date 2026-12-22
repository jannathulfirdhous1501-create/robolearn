import api from './api';
import { quizData } from '../data/quizData';

export const quizService = {
  async getQuizForProject(slug) {
    try {
      return await api.get(`/quiz/${slug}`);
    } catch {
      return quizData[slug] || [];
    }
  },

  async submitQuizScore(slug, scoreData) {
    try {
      return await api.post(`/quiz/${slug}/submit`, scoreData);
    } catch {
      const existing = JSON.parse(localStorage.getItem('robolearn_quiz_scores') || '{}');
      existing[slug] = scoreData;
      localStorage.setItem('robolearn_quiz_scores', JSON.stringify(existing));
      return { success: true };
    }
  },
};

export default quizService;
