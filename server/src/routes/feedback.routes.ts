import { Router } from 'express';
import { z } from 'zod';
import { Feedback } from '../models/Feedback.js';
import { Certificate } from '../models/Certificate.js';
import { authenticate } from '../middleware/auth.js';
import { ApiError } from '../middleware/errors.js';
 
const router = Router();
router.use(authenticate);
 
const r = z.number().int().min(1).max(5);
const schema = z.object({
  overallRating: r, learningRating: r, simulatorRating: r, difficultyRating: r,
  suggestions: z.string().trim().max(2000).default(''),
  comments: z.string().trim().max(2000).default(''),
});
 
router.post('/practical/:practicalId', async (req, res) => {
  const body = schema.parse(req.body);
  const { practicalId } = req.params;
  // Feedback comes after the certificate in the learning flow.
  if (!(await Certificate.exists({ studentId: req.user!.id, practicalId })))
    throw new ApiError(403, 'Generate your certificate first, then share your feedback.');
  const fb = await Feedback.findOneAndUpdate({ studentId: req.user!.id, practicalId }, { ...body, studentId: req.user!.id, practicalId }, { upsert: true, new: true, setDefaultsOnInsert: true });
  res.status(201).json({ feedback: fb });
});
 
router.get('/practical/:practicalId/mine', async (req, res) => {
  res.json({ feedback: await Feedback.findOne({ studentId: req.user!.id, practicalId: req.params.practicalId }).lean() });
});
 
export default router;
