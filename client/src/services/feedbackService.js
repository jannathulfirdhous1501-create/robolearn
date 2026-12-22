import api from './api';

export const feedbackService = {
  async submitFeedback(feedbackData) {
    try {
      return await api.post('/feedback', feedbackData);
    } catch {
      const allFeedback = JSON.parse(localStorage.getItem('robolearn_feedback') || '[]');
      allFeedback.push({ ...feedbackData, submittedAt: new Date().toISOString() });
      localStorage.setItem('robolearn_feedback', JSON.stringify(allFeedback));
      return { success: true };
    }
  },
};

export default feedbackService;
