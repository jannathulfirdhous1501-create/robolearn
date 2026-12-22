import { Router } from 'express';
import { z } from 'zod';
import { Quiz } from '../models/Quiz.js';
import { QuizAttempt } from '../models/QuizAttempt.js';
import { Progress } from '../models/Progress.js';
import { Practical } from '../models/Practical.js';
import { authenticate, requireRole } from '../middleware/auth.js';
import { ApiError } from '../middleware/errors.js';
 
export const studentRouter = Router();
studentRouter.use(authenticate);
 
/** Questions WITHOUT correct answers. */
studentRouter.get('/practical/:practicalId', async (req, res) => {
  const quiz = await Quiz.findOne({ practical: req.params.practicalId }).lean();
  if (!quiz || !quiz.questions.length) throw new ApiError(404, 'This project has no quiz yet');
  res.json({
    quizId: quiz._id,
    passMarkPercent: quiz.passMarkPercent,
    marksPerQuestion: quiz.marksPerQuestion,
    totalMarks: quiz.questions.length * quiz.marksPerQuestion,
    questions: quiz.questions.map((q) => ({ id: q._id, text: q.text, options: q.options })),
  });
});
 
const submitSchema = z.object({ answers: z.array(z.number().int().min(-1).max(3)).max(100) });
 
studentRouter.post('/practical/:practicalId/submit', async (req, res) => {
  const { answers } = submitSchema.parse(req.body);
  const { practicalId } = req.params;
  const progress = await Progress.findOne({ studentId: req.user!.id, practicalId }).lean();
  if (progress?.completionStatus !== 'completed')
    throw new ApiError(403, 'Complete the circuit first. The quiz unlocks after all connections are correct.');
  const quiz = await Quiz.findOne({ practical: practicalId }).lean();
  if (!quiz) throw new ApiError(404, 'This project has no quiz yet');
  if (answers.length !== quiz.questions.length) throw new ApiError(400, 'Answer every question (use -1 to skip)');
 
  // The server recomputes everything from the stored answer key. The client's score is never trusted.
  const correctAnswers = quiz.questions.map((q) => q.correctIndex);
  const correctCount = answers.filter((a, i) => a === correctAnswers[i]).length;
  const totalMarks = quiz.questions.length * quiz.marksPerQuestion;
  const score = correctCount * quiz.marksPerQuestion;
  const percent = Math.round((score / totalMarks) * 100);
  const passed = percent >= quiz.passMarkPercent;
 
  const attempt = await QuizAttempt.create({
    studentId: req.user!.id, practicalId, quizId: quiz._id,
    answers, correctAnswers, score, totalMarks, percent, passed,
    completionStatus: passed ? 'passed' : 'failed',
  });
  res.status(201).json({
    attemptId: attempt._id, score, totalMarks, percent, passed,
    passMarkPercent: quiz.passMarkPercent,
    review: quiz.questions.map((q, i) => ({
      questionId: q._id, chosen: answers[i], correct: q.correctIndex,
      isCorrect: answers[i] === q.correctIndex, explanation: q.explanation,
    })),
  });
});
 
studentRouter.get('/practical/:practicalId/attempts', async (req, res) => {
  const attempts = await QuizAttempt.find({ studentId: req.user!.id, practicalId: req.params.practicalId })
    .sort({ attemptedAt: -1 }).select('-answers -correctAnswers').lean();
  res.json({ attempts });
});
 
// ---------- Admin ----------
export const adminRouter = Router();
adminRouter.use(authenticate, requireRole('admin'));
 
const quizInput = z.object({
  marksPerQuestion: z.number().int().min(1).max(10).default(1),
  passMarkPercent: z.number().int().min(1).max(100).default(60),
  questions: z.array(z.object({
    text: z.string().trim().min(3).max(500),
    options: z.array(z.string().trim().min(1).max(200)).length(4),
    correctIndex: z.number().int().min(0).max(3),
    explanation: z.string().max(1000).default(''),
  })).min(1).max(50),
});
 
adminRouter.get('/:practicalId', async (req, res) => {
  res.json({ quiz: await Quiz.findOne({ practical: req.params.practicalId }).lean() });
});
adminRouter.put('/:practicalId', async (req, res) => {
  const body = quizInput.parse(req.body);
  if (!(await Practical.exists({ _id: req.params.practicalId }))) throw new ApiError(404, 'Project not found');
  const quiz = await Quiz.findOneAndUpdate({ practical: req.params.practicalId }, { ...body, practical: req.params.practicalId }, { upsert: true, new: true, setDefaultsOnInsert: true });
  res.json({ quiz });
});
adminRouter.delete('/:practicalId', async (req, res) => {
  await Quiz.deleteOne({ practical: req.params.practicalId });
  res.status(204).end();
});
