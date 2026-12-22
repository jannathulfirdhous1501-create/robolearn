import { Router } from 'express';
import { connectionProgress } from '@robolearn/circuit-core';
import { Practical } from '../models/Practical.js';
import { Progress } from '../models/Progress.js';
import { authenticate } from '../middleware/auth.js';
import { ApiError } from '../middleware/errors.js';
import { toCircuitConfig, type PopulatedPractical } from '../services/circuit.js';
import { getOrCreateProgress, isComplete, statusFor } from '../services/progress.js';
import { planAutoConnect } from '../services/autoconnect.js';
 
const router = Router();
router.use(authenticate);
 
/**
 * POST /api/practicals/:id/auto-connect
 * Wires every required connection of THIS project using its stored configuration.
 * Components must already be placed (the saved placed list is the source of truth).
 */
router.post('/:id/auto-connect', async (req, res) => {
  const practical = await Practical.findById(req.params.id)
    .populate('components.component')
    .lean<PopulatedPractical & Record<string, any>>(); // eslint-disable-line @typescript-eslint/no-explicit-any
  if (!practical || (req.user!.role !== 'admin' && practical.status !== 'published'))
    throw new ApiError(404, 'Project not found');
 
  const progress = await getOrCreateProgress(req.user!.id, practical._id, practical.starterCode);
  const config = toCircuitConfig(practical);
  const placed = progress.placedComponents.map((c) => c.instanceKey!);
  const existing = progress.correctConnections as unknown as { from: string; to: string }[];
 
  const plan = planAutoConnect(config, existing, placed);
  if (plan.status === 'missing-components') {
    const names = plan.missing.map((k) => {
      const c = practical.components.find((x) => x.instanceKey === k);
      return c?.component?.name ? `${c.component.name} (${k})` : k;
    });
    return res.status(409).json({
      error: `Place these components before Auto Connect can continue: ${names.join(', ')}.`,
      missing: plan.missing,
    });
  }
 
  const allWires = [...existing, ...plan.wires];
  const summary = connectionProgress(config, allWires);
  const complete = isComplete(practical.expectedOutput?.completionConditions, summary, progress.compilationStatus);
 
  if (plan.wires.length) {
    await Progress.updateOne(
      { _id: progress._id },
      {
        $push: { correctConnections: { $each: plan.wires.map((w) => ({ from: w.from, to: w.to, connectionId: w.connectionId, kind: w.kind })) } },
        $inc: { autoConnectCount: 1 },
        $set: {
          completionStatus: statusFor(complete, placed.length, allWires.length),
          ...(complete && !progress.completedAt ? { completedAt: new Date() } : {}),
        },
      },
    );
  }
  res.json({
    added: plan.wires.map((w) => ({ from: w.from, to: w.to })),
    skippedExisting: plan.skipped,
    rejected: plan.rejected,
    summary: { ...summary, complete },
    message: plan.wires.length
      ? `Auto Connect added ${plan.wires.length} wire(s).`
      : 'Every required wire is already in place.',
  });
});
 
/** POST /api/practicals/:id/clear-connections : removes all wires, keeps placed parts and code. */
router.post('/:id/clear-connections', async (req, res) => {
  const progress = await Progress.findOneAndUpdate(
    { studentId: req.user!.id, practicalId: req.params.id },
    { $set: { correctConnections: [], completionStatus: 'in-progress' }, $unset: { completedAt: '' } },
    { new: true },
  );
  if (!progress) throw new ApiError(404, 'No progress to clear yet');
  res.json({ cleared: true });
});
 
/** POST /api/practicals/:id/reset-circuit : removes wires AND placed parts (code is kept). */
router.post('/:id/reset-circuit', async (req, res) => {
  const progress = await Progress.findOneAndUpdate(
    { studentId: req.user!.id, practicalId: req.params.id },
    {
      $set: { correctConnections: [], placedComponents: [], completionStatus: 'not-started', compilationStatus: 'not-compiled' },
      $unset: { completedAt: '' },
    },
    { new: true },
  );
  if (!progress) throw new ApiError(404, 'No progress to reset yet');
  res.json({ reset: true });
});
 
export default router;

