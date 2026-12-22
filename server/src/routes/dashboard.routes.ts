import { Router } from 'express';
import { Practical } from '../models/Practical.js';
import { Progress } from '../models/Progress.js';
import { QuizAttempt } from '../models/QuizAttempt.js';
import { Certificate } from '../models/Certificate.js';
import { authenticate } from '../middleware/auth.js';
 
const router = Router();
router.use(authenticate);
 
/** Everything the student dashboard shows, all from MongoDB and scoped to the logged-in student. */
router.get('/', async (req, res) => {
  const studentId = req.user!.id;
  const [totalProjects, progress, attempts, certs, titles] = await Promise.all([
    Practical.countDocuments({ status: 'published' }),
    Progress.find({ studentId }).sort({ updatedAt: -1 }).lean(),
    QuizAttempt.find({ studentId }).sort({ attemptedAt: -1 }).lean(),
    Certificate.find({ studentId }).sort({ createdAt: -1 }).lean(),
    Practical.find().select('title slug').lean(),
  ]);
  const title = new Map(titles.map((t) => [String(t._id), t]));
  const started = progress.filter((p) => p.completionStatus !== 'not-started').length;
  const circuitDone = progress.filter((p) => p.completionStatus === 'completed').length;
  const completed = certs.length; // a project is fully complete once its certificate exists
  const recent = [
    ...attempts.slice(0, 5).map((a) => ({ type: 'quiz', at: a.attemptedAt, text: `Quiz on ${title.get(String(a.practicalId))?.title}: ${a.score}/${a.totalMarks} (${a.passed ? 'passed' : 'failed'})` })),
    ...certs.slice(0, 5).map((c) => ({ type: 'certificate', at: c.createdAt, text: `Certificate issued for ${c.projectTitle}` })),
    ...progress.slice(0, 5).map((p) => ({ type: 'progress', at: p.updatedAt, text: `Worked on ${title.get(String(p.practicalId))?.title} (${p.completionStatus})` })),
  ].sort((a, b) => +new Date(b.at as Date) - +new Date(a.at as Date)).slice(0, 8);
  res.json({
    totalProjects, started, circuitCompleted: circuitDone, completed,
    percentComplete: totalProjects ? Math.round((completed / totalProjects) * 100) : 0,
    quizScores: attempts.map((a) => ({ practicalId: a.practicalId, project: title.get(String(a.practicalId))?.title, score: a.score, totalMarks: a.totalMarks, passed: a.passed, at: a.attemptedAt })),
    certificates: certs.length, recent,
  });
});
 
export default router;
