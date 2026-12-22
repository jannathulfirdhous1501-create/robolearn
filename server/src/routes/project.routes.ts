import { Router } from 'express';
import mongoose from 'mongoose';
import { z } from 'zod';
import { Practical } from '../models/Practical.js';
import { Progress } from '../models/Progress.js';
import { authenticate, requireRole, optionalAuth } from '../middleware/auth.js';
import { ApiError } from '../middleware/errors.js';

const router = Router();

const CARD_FIELDS = 'title slug description image difficulty estimatedTime order status';

/** PUBLIC: the home page and Explore Projects list. Only published projects, never answers. */
router.get('/', async (_req, res) => {
  const projects = await Practical.find({ status: 'published' }).select(CARD_FIELDS).sort({ order: 1 }).lean();
  res.json({ projects });
});

/** PUBLIC: project details (objective, principle, outcomes, reference diagram). No expectedConnections. */
router.get('/:idOrSlug', optionalAuth, async (req, res) => {
  const key = req.params.idOrSlug as string;
  const query = mongoose.isValidObjectId(key) ? { _id: key } : { slug: key.toLowerCase() };
  const published = req.user?.role === 'admin' ? {} : { status: 'published' };
  const p = await Practical.findOne({ ...query, ...published })
    .select('-expectedConnections -solutionCode')
    .populate('components.component', 'name category image')
    .lean();
  if (!p) throw new ApiError(404, 'Project not found');
  res.json({ project: p });
});

/** Student: my progress on every project (for cards + dashboard). */
router.get('/me/progress', authenticate, async (req, res) => {
  const rows = await Progress.find({ studentId: req.user!.id })
    .select('practicalId completionStatus compilationStatus updatedAt completedAt')
    .lean();
  res.json({ progress: rows });
});

const metaSchema = z.object({
  slug: z.string().trim().toLowerCase().regex(/^[a-z0-9-]+$/).optional(),
  order: z.number().int().optional(),
  image: z.string().max(500).optional(),
  difficulty: z.enum(['Beginner', 'Intermediate', 'Advanced']).optional(),
  estimatedTime: z.string().max(40).optional(),
  objective: z.string().max(2000).optional(),
  workingPrinciple: z.string().max(4000).optional(),
  learningOutcomes: z.array(z.string().max(300)).max(20).optional(),
  requiredComponentsText: z.array(z.string().max(120)).max(40).optional(),
  hardwareInfo: z.string().max(4000).optional(),
});

/** Admin: edit the student-facing page content of a project. */
router.put('/:id/meta', authenticate, requireRole('admin'), async (req, res) => {
  const body = metaSchema.parse(req.body);
  const p = await Practical.findByIdAndUpdate(req.params.id, body, { new: true });
  if (!p) throw new ApiError(404, 'Project not found');
  res.json({ project: p });
});

export default router;
