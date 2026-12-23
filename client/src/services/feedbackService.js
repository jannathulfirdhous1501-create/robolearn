import api from './api';

export const feedbackService = {
  async submitFeedback(feedbackData) {
    const res = await api.post('/feedback', feedbackData);
    try {
      const allFeedback = JSON.parse(localStorage.getItem('robolearn_feedback') || '[]');
      allFeedback.push({ ...feedbackData, submittedAt: new Date().toISOString() });
      localStorage.setItem('robolearn_feedback', JSON.stringify(allFeedback));
    } catch {
      // ignore local storage quota errors
    }
    return res;
  },
};

export default feedbackService;
