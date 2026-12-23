import { Router } from 'express';
import { z } from 'zod';
import { Feedback } from '../models/Feedback.js';
import { Certificate } from '../models/Certificate.js';
import { Practical } from '../models/Practical.js';
import { authenticate } from '../middleware/auth.js';
import { ApiError } from '../middleware/errors.js';

const router = Router();
router.use(authenticate);

const r = z.number().int().min(1).max(5);
const schema = z.object({
  overallRating: r,
  learningRating: r,
  simulatorRating: r,
  difficultyRating: r,
  suggestions: z.string().trim().max(2000).default(''),
  comments: z.string().trim().max(2000).default(''),
});

const clampRating = (val: unknown, fallback = 3): number => {
  const n = Number(val);
  if (!Number.isFinite(n)) return fallback;
  return Math.min(5, Math.max(1, Math.round(n)));
};

const generalFeedbackSchema = z.object({
  projectSlug: z.string().trim().min(1).max(120),
  projectTitle: z.string().trim().max(200).default(''),
  ratings: z.record(z.string(), z.number().min(1).max(5)),
  comments: z.record(z.string(), z.string().max(1000)).optional().default({}),
  suggestions: z.string().trim().max(2000).optional().default(''),
  responses: z
    .array(
      z.object({
        questionId: z.number().int(),
        question: z.string().max(500).default(''),
        rating: z.number().int().min(1).max(5),
        comment: z.string().max(1000).default(''),
      }),
    )
    .optional()
    .default([]),
});

/** Save student feedback from the Feedback page directly to MongoDB associated with the student ID. */
router.post('/', async (req, res) => {
  const body = generalFeedbackSchema.parse(req.body);
  const studentId = req.user!.id;

  const practical = await Practical.findOne({ slug: body.projectSlug.toLowerCase() })
    .select('_id title slug')
    .lean();

  const ratingValues = Object.values(body.ratings).filter((n) => Number.isFinite(n));
  const avg = ratingValues.length
    ? ratingValues.reduce((sum, n) => sum + n, 0) / ratingValues.length
    : 3;

  const overallRating = clampRating(body.ratings['1'] ?? body.ratings['9'] ?? avg);
  const learningRating = clampRating(body.ratings['2'] ?? body.ratings['3'] ?? avg);
  const simulatorRating = clampRating(body.ratings['4'] ?? body.ratings['5'] ?? avg);
  const difficultyRating = clampRating(body.ratings['6'] ?? body.ratings['7'] ?? avg);
  const averageRating = Math.round(avg * 10) / 10;

  const commentParts = Object.entries(body.comments)
    .map(([k, v]) => ({ k, text: v.trim() }))
    .filter((x) => x.text.length > 0)
    .map((x) => {
      const matched = body.responses.find((item) => String(item.questionId) === x.k);
      return matched?.question ? `${matched.question}: ${x.text}` : x.text;
    });

  const combinedComments = commentParts.join(' | ').slice(0, 4000);

  const filter = practical
    ? { studentId, $or: [{ practicalId: practical._id }, { projectSlug: body.projectSlug }] }
    : { studentId, projectSlug: body.projectSlug };

  const updateData = {
    studentId,
    ...(practical ? { practicalId: practical._id } : {}),
    projectSlug: body.projectSlug,
    projectTitle: body.projectTitle || practical?.title || body.projectSlug,
    overallRating,
    learningRating,
    simulatorRating,
    difficultyRating,
    averageRating,
    suggestions: body.suggestions,
    comments: combinedComments,
    responses: body.responses,
  };

  const existing = await Feedback.findOne(filter);
  const fb = existing
    ? await Feedback.findByIdAndUpdate(existing._id, updateData, { new: true })
    : await Feedback.create(updateData);

  res.status(existing ? 200 : 201).json({ success: true, feedback: fb });
});

router.post('/practical/:practicalId', async (req, res) => {
  const body = schema.parse(req.body);
  const { practicalId } = req.params;
  // Feedback comes after the certificate in the learning flow.
  if (!(await Certificate.exists({ studentId: req.user!.id, practicalId })))
    throw new ApiError(403, 'Generate your certificate first, then share your feedback.');
  const practical = await Practical.findById(practicalId).select('slug title').lean();
  const fb = await Feedback.findOneAndUpdate(
    { studentId: req.user!.id, practicalId },
    {
      ...body,
      studentId: req.user!.id,
      practicalId,
      projectSlug: practical?.slug ?? '',
      projectTitle: practical?.title ?? '',
      averageRating:
        Math.round(
          ((body.overallRating +
            body.learningRating +
            body.simulatorRating +
            body.difficultyRating) /
            4) *
            10,
        ) / 10,
    },
    { upsert: true, new: true, setDefaultsOnInsert: true },
  );
  res.status(201).json({ feedback: fb });
});

router.get('/practical/:practicalId/mine', async (req, res) => {
  res.json({
    feedback: await Feedback.findOne({
      studentId: req.user!.id,
      practicalId: req.params.practicalId,
    }).lean(),
  });
});

export default router;
