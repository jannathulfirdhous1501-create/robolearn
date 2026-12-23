import { Router } from 'express';
import { z } from 'zod';
import { User } from '../models/User.js';
import { Practical } from '../models/Practical.js';
import { Component } from '../models/Component.js';
import { QuizAttempt } from '../models/QuizAttempt.js';
import { Certificate } from '../models/Certificate.js';
import { CertificateEmailLog } from '../models/CertificateEmailLog.js';
import { Feedback } from '../models/Feedback.js';
import { authenticate, requireRole } from '../middleware/auth.js';
import { buildResultRows, toCsv } from '../services/results.js';

const router = Router();
router.use(authenticate, requireRole('admin')); // EVERY admin endpoint is role-protected here

const esc = (s: string) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

const filterSchema = z.object({
  q: z.string().max(60).optional(), institution: z.string().max(120).optional(), course: z.string().max(80).optional(),
  practicalId: z.string().regex(/^[a-f0-9]{24}$/i).optional(), status: z.enum(['completed', 'in-progress', 'not-started']).optional(),
});

router.get('/stats', async (_req, res) => {
  const [students, projects, components, certs, avg, byInstitution, byCourse, perProject] = await Promise.all([
    User.countDocuments({ role: 'student' }), Practical.countDocuments(), Component.countDocuments(), Certificate.countDocuments(),
    QuizAttempt.aggregate([{ $group: { _id: null, avgPercent: { $avg: '$percent' } } }]),
    User.aggregate([{ $match: { role: 'student' } }, { $group: { _id: '$institution', count: { $sum: 1 } } }, { $sort: { count: -1 } }]),
    User.aggregate([{ $match: { role: 'student' } }, { $group: { _id: '$course', count: { $sum: 1 } } }, { $sort: { count: -1 } }]),
    Certificate.aggregate([{ $group: { _id: '$practicalId', completed: { $sum: 1 } } }]),
  ]);
  const titles = new Map((await Practical.find().select('title').lean()).map((p) => [String(p._id), p.title]));
  res.json({
    totalStudents: students, totalProjects: projects, totalComponents: components,
    completedProjects: certs, certificatesIssued: certs,
    averageQuizPercent: Math.round(avg[0]?.avgPercent ?? 0),
    institutionWise: byInstitution.map((x) => ({ institution: x._id || '(none)', count: x.count })),
    courseWise: byCourse.map((x) => ({ course: x._id || '(none)', count: x.count })),
    projectWise: perProject.map((x) => ({ project: titles.get(String(x._id)) ?? '(deleted)', completed: x.completed })),
  });
});

/** List all registered students (passwordHash is never returned). */
router.get('/students', async (req, res) => {
  const q = typeof req.query.q === 'string' ? req.query.q.trim().slice(0, 80) : '';
  const query: Record<string, unknown> = { role: 'student' };
  if (q) {
    const rx = new RegExp(esc(q), 'i');
    query.$or = [
      { name: rx },
      { email: rx },
      { phone: rx },
      { institution: rx },
      { yearOfStudy: rx },
    ];
  }
  const users = await User.find(query)
    .select('name email phone institution yearOfStudy department course createdAt')
    .sort({ createdAt: -1 })
    .limit(500)
    .lean();

  res.json({
    students: users.map((u) => ({
      _id: String(u._id),
      name: u.name,
      email: u.email,
      phone: u.phone ?? '',
      institution: u.institution ?? '',
      yearOfStudy: u.yearOfStudy ?? '',
      department: u.department ?? '',
      course: u.course ?? '',
      passwordStatus: 'Encrypted (bcrypt)',
      createdAt: u.createdAt,
    })),
  });
});

router.get('/results', async (req, res) => res.json({ rows: await buildResultRows(filterSchema.parse(req.query)) }));

router.get('/results/export.csv', async (req, res) => {
  const rows = await buildResultRows(filterSchema.parse(req.query));
  res.setHeader('Content-Type', 'text/csv; charset=utf-8');
  res.setHeader('Content-Disposition', 'attachment; filename="robolearn-student-results.csv"');
  res.send(toCsv(rows));
});

router.get('/students/:id', async (req, res) => {
  const [student, attempts, certs] = await Promise.all([
    User.findById(req.params.id).select('-passwordHash').lean(),
    QuizAttempt.find({ studentId: req.params.id }).sort({ attemptedAt: -1 }).lean(),
    Certificate.find({ studentId: req.params.id }).lean(),
  ]);
  const logs = await CertificateEmailLog.find({ certificate: { $in: certs.map((c) => c._id) } }).sort({ attemptedAt: -1 }).lean();
  res.json({ student, rows: await buildResultRows({ q: student?.email }), attempts, certificates: certs, emailLogs: logs });
});

router.get('/certificates', async (req, res) => {
  const q = typeof req.query.q === 'string' ? req.query.q.trim().slice(0, 80) : '';
  const query: Record<string, unknown> = {};
  if (q) {
    const rx = new RegExp(esc(q), 'i');
    query.$or = [
      { studentName: rx },
      { email: rx },
      { certificateId: rx },
      { projectTitle: rx },
      { institution: rx },
    ];
  }
  const certificates = await Certificate.find(query)
    .populate('studentId', 'name email phone institution yearOfStudy')
    .sort({ createdAt: -1 })
    .limit(500)
    .lean();
  res.json({ certificates });
});

router.get('/feedback', async (req, res) => {
  const q = typeof req.query.q === 'string' ? req.query.q.trim().slice(0, 80) : '';
  const [items, stats] = await Promise.all([
    Feedback.find()
      .sort({ createdAt: -1 })
      .limit(500)
      .populate('studentId', 'name email phone institution yearOfStudy')
      .populate('practicalId', 'title slug')
      .lean(),
    Feedback.aggregate([{ $group: { _id: null, count: { $sum: 1 }, overall: { $avg: '$overallRating' }, learning: { $avg: '$learningRating' }, simulator: { $avg: '$simulatorRating' }, difficulty: { $avg: '$difficultyRating' } } }]),
  ]);

  const filtered = q
    ? items.filter((item) => {
        const s = item.studentId as unknown as { name?: string; email?: string } | null;
        const p = item.practicalId as unknown as { title?: string } | null;
        const hay = `${s?.name ?? ''} ${s?.email ?? ''} ${p?.title ?? ''} ${item.projectTitle ?? ''} ${item.comments ?? ''} ${item.suggestions ?? ''}`.toLowerCase();
        return hay.includes(q.toLowerCase());
      })
    : items;

  res.json({ feedback: filtered, stats: stats[0] ?? null });
});

export default router;

