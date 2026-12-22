import { Router } from 'express';
import { componentInputSchema } from '@robolearn/circuit-core';
import { Component } from '../models/Component.js';
import { Practical } from '../models/Practical.js';
import { authenticate, requireRole } from '../middleware/auth.js';
import { ApiError } from '../middleware/errors.js';

const router = Router();
router.use(authenticate);

const escapeRe = (s: string) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

router.get('/', async (req, res) => {
  const filter: Record<string, unknown> = {};
  if (typeof req.query.category === 'string') filter.category = req.query.category;
  if (typeof req.query.q === 'string' && req.query.q)
    filter.name = new RegExp(escapeRe(req.query.q), 'i');
  res.json({ components: await Component.find(filter).sort({ category: 1, name: 1 }).lean() });
});

router.get('/:id', async (req, res) => {
  const component = await Component.findById(req.params.id).lean();
  if (!component) throw new ApiError(404, 'Component not found');
  res.json({ component });
});

router.post('/', requireRole('admin'), async (req, res) => {
  const body = componentInputSchema.parse(req.body);
  const component = await Component.create({ ...body, createdBy: req.user!.id });
  res.status(201).json({ component });
});

router.put('/:id', requireRole('admin'), async (req, res) => {
  const body = componentInputSchema.parse(req.body);
  const component = await Component.findByIdAndUpdate(req.params.id, body, {
    new: true,
    runValidators: true,
  }).lean();
  if (!component) throw new ApiError(404, 'Component not found');
  res.json({ component });
});

router.delete('/:id', requireRole('admin'), async (req, res) => {
  if (await Practical.exists({ 'components.component': req.params.id })) {
    throw new ApiError(
      409,
      'This component is used by a project. Remove it from the project first.',
    );
  }
  const deleted = await Component.findByIdAndDelete(req.params.id).lean();
  if (!deleted) throw new ApiError(404, 'Component not found');
  res.status(204).end();
});

export default router;
