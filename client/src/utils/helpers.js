export function cn(...inputs) {
  return inputs.filter(Boolean).join(' ');
}

export function formatDate(date = new Date()) {
  const d = new Date(date);
  return d.toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  });
}

export function generateCertificateId(prefix = 'RL') {
  const year = new Date().getFullYear();
  const random = Math.floor(10000 + Math.random() * 90000);
  return `${prefix}-${year}-${random}`;
}

export function calculateScore(answers = {}, totalQuestions = 10) {
  const correctCount = Object.values(answers).filter(val => val === true).length;
  const percentage = Math.round((correctCount / totalQuestions) * 100);
  return {
    correct: correctCount,
    total: totalQuestions,
    percentage,
  };
}

export function validateEmail(email) {
  const re = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return re.test(String(email).toLowerCase());
}
