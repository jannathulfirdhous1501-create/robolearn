import { Router } from 'express';
import type { Request } from 'express';
import {
  connectionAttemptSchema,
  connectionProgress,
  hasErrors,
  nextHint,
  practicalInputSchema,
  validateCircuitConfig,
  validateConnection,
  type PracticalInput,
} from '@robolearn/circuit-core';
import { z } from 'zod';
import { Component } from '../models/Component.js';
import { Practical } from '../models/Practical.js';
import { Progress } from '../models/Progress.js';
import { authenticate, requireRole } from '../middleware/auth.js';
import { ApiError } from '../middleware/errors.js';
import { toCircuitConfig, type PopulatedPractical } from '../services/circuit.js';
import { getOrCreateProgress, isComplete, statusFor } from '../services/progress.js';
import { compileCode } from '../services/compiler.js';
import { askAssistant, type AssistantContext } from '../services/assistant.js';
import { env } from '../config/env.js';
import rateLimit from 'express-rate-limit';
 
const router = Router();
router.use(authenticate);
 
const perUser = (limit: number) =>
  env.NODE_ENV === 'test'
    ? (((_req, _res, next) => next()) as import('express').RequestHandler)
    : rateLimit({
        windowMs: 60_000,
        limit,
        keyGenerator: (req) => req.user!.id,
        standardHeaders: true,
        legacyHeaders: false,
      });
 
type Lean = PopulatedPractical & Record<string, any>; // eslint-disable-line @typescript-eslint/no-explicit-any
 
const withIds = (input: PracticalInput) => ({
  ...input,
  expectedConnections: input.expectedConnections.map((c, i) => ({ ...c, id: c.id ?? `c${i + 1}` })),
});
 
async function assertInputConsistent(input: PracticalInput) {
  const keys = new Set<string>();
  for (const c of input.components) {
    if (keys.has(c.instanceKey))
      throw new ApiError(400, `Instance key "${c.instanceKey}" is used twice`);
    keys.add(c.instanceKey);
  }
  const ids = [...new Set(input.components.map((c) => c.componentId))];
  const found = await Component.countDocuments({ _id: { $in: ids } });
  if (found !== ids.length) throw new ApiError(400, 'One or more components do not exist');
  const conIds = new Set<string>();
  for (const [i, c] of input.expectedConnections.entries()) {
    const id = c.id ?? `c${i + 1}`;
    if (conIds.has(id)) throw new ApiError(400, `Connection id "${id}" is used twice`);
    conIds.add(id);
  }
}
 
const toDoc = (input: PracticalInput) => {
  const x = withIds(input);
  return {
    ...x,
    components: x.components.map((c) => ({
      instanceKey: c.instanceKey,
      component: c.componentId,
      label: c.label,
    })),
  };
};
 
const loadPopulated = (id: string) =>
  Practical.findById(id).populate('components.component').lean<Lean>();
 
async function loadForUser(req: Request): Promise<Lean> {
  const p = await loadPopulated(req.params.id as string);
  if (!p || (req.user!.role !== 'admin' && p.status !== 'published'))
    throw new ApiError(404, 'Project not found');
  return p;
}
 
/** Students never receive expectedConnections or solutionCode: the answer stays on the server. */
function studentView(p: Lean) {
  return {
    _id: p._id,
    title: p.title,
    description: p.description,
    referenceImage: p.referenceImage,
    components: p.components.map((c) => ({
      instanceKey: c.instanceKey,
      label: c.label,
      component: c.component,
    })),
    programmingLanguage: p.programmingLanguage,
    starterCode: p.starterCode,
    requiredLibraries: p.requiredLibraries,
    compilationSettings: p.compilationSettings,
    expectedOutput: p.expectedOutput,
    simulationConfiguration: p.simulationConfiguration,
    connectionCount: p.expectedConnections.length,
    status: p.status,
  };
}
 
// ---------- Admin: CRUD ----------
router.get('/', async (req, res) => {
  const isAdmin = req.user!.role === 'admin';
  const filter: Record<string, unknown> = isAdmin ? {} : { status: 'published' };
  if (isAdmin && (req.query.status === 'draft' || req.query.status === 'published'))
    filter.status = req.query.status;
  const list = await Practical.find(filter)
    .select('title description referenceImage status updatedAt publishedAt')
    .sort({ updatedAt: -1 })
    .lean();
  res.json({ practicals: list });
});
 
router.post('/', requireRole('admin'), async (req, res) => {
  const input = practicalInputSchema.parse(req.body);
  await assertInputConsistent(input);
  const created = await Practical.create({
    ...toDoc(input),
    status: 'draft',
    createdBy: req.user!.id,
  });
  res.status(201).json({ practical: await loadPopulated(String(created._id)) });
});
 
router.get('/:id', async (req, res) => {
  const p = await loadForUser(req);
  res.json({ practical: req.user!.role === 'admin' ? p : studentView(p) });
});
 
router.put('/:id', requireRole('admin'), async (req, res) => {
  const input = practicalInputSchema.parse(req.body);
  await assertInputConsistent(input);
  const existing = await Practical.findById(req.params.id).lean();
  if (!existing) throw new ApiError(404, 'Project not found');
  await Practical.updateOne({ _id: existing._id }, { $set: toDoc(input) }, { runValidators: true });
  const updated = await loadPopulated(String(existing._id));
  if (existing.status === 'published') {
    const issues = validateCircuitConfig(toCircuitConfig(updated as Lean));
    if (hasErrors(issues)) {
      await Practical.updateOne({ _id: existing._id }, { $set: { status: 'draft' } });
      return res.json({ practical: { ...updated, status: 'draft' }, issues, unpublished: true });
    }
  }
  res.json({ practical: updated, issues: validateCircuitConfig(toCircuitConfig(updated as Lean)) });
});
 
router.delete('/:id', requireRole('admin'), async (req, res) => {
  const deleted = await Practical.findByIdAndDelete(req.params.id).lean();
  if (!deleted) throw new ApiError(404, 'Project not found');
  await Progress.deleteMany({ practicalId: deleted._id });
  res.status(204).end();
});
 
// ---------- Admin: validate / publish ----------
router.post('/:id/validate-config', requireRole('admin'), async (req, res) => {
  const p = await loadPopulated(req.params.id as string);
  if (!p) throw new ApiError(404, 'Project not found');
  const issues = validateCircuitConfig(toCircuitConfig(p));
  res.json({ valid: !hasErrors(issues), issues });
});
 
router.post('/:id/publish', requireRole('admin'), async (req, res) => {
  const p = await loadPopulated(req.params.id as string);
  if (!p) throw new ApiError(404, 'Project not found');
  const issues = validateCircuitConfig(toCircuitConfig(p));
  const extra: { level: 'error'; code: string; message: string }[] = [];
  if (!p.title?.trim())
    extra.push({ level: 'error', code: 'NO_TITLE', message: 'Project name is required.' });
  if (!p.starterCode?.trim())
    extra.push({
      level: 'error',
      code: 'NO_STARTER_CODE',
      message: 'Add starter code before publishing.',
    });
  const all = [...extra, ...issues];
  if (hasErrors(all))
    return res.status(422).json({ error: 'Project cannot be published yet', issues: all });
  await Practical.updateOne(
    { _id: p._id },
    { $set: { status: 'published', publishedAt: new Date() } },
  );
  res.json({ status: 'published', issues: all });
});
 
router.post('/:id/unpublish', requireRole('admin'), async (req, res) => {
  const r = await Practical.updateOne({ _id: req.params.id }, { $set: { status: 'draft' } });
  if (!r.matchedCount) throw new ApiError(404, 'Project not found');
  res.json({ status: 'draft' });
});
 
// ---------- Student: progress, validation, hints ----------
const summarize = (practical: Lean, wires: { from: string; to: string }[], compilation: string) => {
  const summary = connectionProgress(toCircuitConfig(practical), wires);
  return {
    ...summary,
    complete: isComplete(practical.expectedOutput?.completionConditions, summary, compilation),
  };
};
 
type ProgressDoc = Awaited<ReturnType<typeof getOrCreateProgress>>;
 
/** Recomputes completion from the stored wires and compile status and updates the document (not saved). */
function applyCompletion(progress: ProgressDoc, practical: Lean) {
  const wires = progress.correctConnections as unknown as { from: string; to: string }[];
  const summary = summarize(practical, wires, progress.compilationStatus);
  progress.completionStatus = statusFor(
    summary.complete,
    progress.placedComponents.length,
    wires.length,
  );
  if (summary.complete && !progress.completedAt) progress.completedAt = new Date();
  if (!summary.complete) progress.completedAt = undefined;
  return summary;
}
 
router.get('/:id/progress', async (req, res) => {
  const practical = await loadForUser(req);
  const progress = await getOrCreateProgress(req.user!.id, practical._id, practical.starterCode);
  const summary = connectionProgress(
    toCircuitConfig(practical),
    progress.correctConnections as { from: string; to: string }[],
  );
  res.json({
    progress,
    summary: { satisfiedCount: summary.satisfied.length, total: summary.total },
  });
});
 
const progressUpdateSchema = z.object({
  placedComponents: z
    .array(z.object({ instanceKey: z.string(), x: z.number().finite(), y: z.number().finite() }))
    .max(100)
    .optional(),
  code: z.string().max(100_000).optional(),
  compilationStatus: z.enum(['not-compiled', 'success', 'failed']).optional(),
});
 
router.put('/:id/progress', async (req, res) => {
  const practical = await loadForUser(req);
  const body = progressUpdateSchema.parse(req.body);
  const progress = await getOrCreateProgress(req.user!.id, practical._id, practical.starterCode);
  const keys = new Set(practical.components.map((c) => c.instanceKey));
 
  if (body.placedComponents) {
    const bad = body.placedComponents.find((c) => !keys.has(c.instanceKey));
    if (bad) throw new ApiError(400, `"${bad.instanceKey}" is not part of this project`);
    const placedKeys = new Set(body.placedComponents.map((c) => c.instanceKey));
    progress.set('placedComponents', body.placedComponents);
    // A wire cannot exist without both of its components.
    progress.set(
      'correctConnections',
      progress.correctConnections.filter(
        (w) => placedKeys.has(w.from!.split('.')[0]) && placedKeys.has(w.to!.split('.')[0]),
      ),
    );
  }
  if (body.code !== undefined) progress.code = body.code;
  if (body.compilationStatus) progress.compilationStatus = body.compilationStatus;
 
  const summary = applyCompletion(progress, practical);
  await progress.save();
  res.json({
    progress,
    summary: {
      satisfiedCount: summary.satisfied.length,
      total: summary.total,
      complete: summary.complete,
    },
  });
});
 
router.post('/:id/validate-connection', async (req, res) => {
  const practical = await loadForUser(req);
  const body = connectionAttemptSchema.parse(req.body);
  const config = toCircuitConfig(practical);
  const attempt = { from: body.from, to: body.to };
 
  if (body.dryRun) {
    if (req.user!.role !== 'admin') throw new ApiError(403, 'Only admins can run a dry-run');
    const wires = body.existingWires ?? [];
    const result = validateConnection(config, wires, attempt, body.placedComponents);
    const after = result.ok ? [...wires, attempt] : wires;
    return res.json({ accepted: result.ok, ...result, summary: connectionProgress(config, after) });
  }
 
  const progress = await getOrCreateProgress(req.user!.id, practical._id, practical.starterCode);
  const placed = progress.placedComponents.map((c) => c.instanceKey!);
  const wires = progress.correctConnections as unknown as { from: string; to: string }[];
  const result = validateConnection(config, wires, attempt, placed);
 
  if (!result.ok) {
    // Only genuinely wrong pin pairs count as mistakes. Unplaced parts, duplicates and
    // double-clicks are rejected too, but they are not penalised.
    if (result.code !== 'WRONG_CONNECTION' && result.code !== 'SAME_COMPONENT') {
      const summary = summarize(practical, wires, progress.compilationStatus);
      return res.json({
        accepted: false,
        code: result.code,
        message: result.message,
        wrongAttempts: progress.wrongAttempts,
        summary,
      });
    }
    const updated = await Progress.findByIdAndUpdate(
      progress._id,
      {
        $inc: { wrongAttempts: 1 },
        $push: {
          attemptLog: { $each: [{ ...attempt, code: result.code, at: new Date() }], $slice: -50 },
        },
      },
      { new: true },
    );
    const summary = summarize(practical, wires, progress.compilationStatus);
    return res.json({
      accepted: false,
      code: result.code,
      message: result.message,
      wrongAttempts: updated?.wrongAttempts,
      summary,
    });
  }
 
  const newWires = [...wires, attempt];
  const summary = summarize(practical, newWires, progress.compilationStatus);
  const status = statusFor(summary.complete, placed.length, newWires.length);
  await Progress.findByIdAndUpdate(progress._id, {
    $push: {
      correctConnections: { ...attempt, connectionId: result.connectionId, kind: result.kind },
    },
    $set: { completionStatus: status, ...(summary.complete ? { completedAt: new Date() } : {}) },
  });
  res.json({
    accepted: true,
    kind: result.kind,
    connectionId: result.connectionId,
    message: result.message,
    wire: attempt,
    summary,
  });
});
 
router.post('/:id/hint', async (req, res) => {
  const practical = await loadForUser(req);
  const progress = await getOrCreateProgress(req.user!.id, practical._id, practical.starterCode);
  const hint = nextHint(
    toCircuitConfig(practical),
    progress.correctConnections as unknown as { from: string; to: string }[],
    progress.placedComponents.map((c) => c.instanceKey!),
  );
  if (hint.kind === 'connection')
    await Progress.updateOne({ _id: progress._id }, { $inc: { hintsUsed: 1 } });
  res.json({ hint });
});
 
// ---------- Phase 9: compile and AI assistant ----------
router.post('/:id/compile', perUser(15), async (req, res) => {
  const practical = await loadForUser(req);
  const { code } = z.object({ code: z.string().max(100_000) }).parse(req.body);
  const result = await compileCode(code, {
    language: practical.programmingLanguage,
    fqbn: practical.compilationSettings?.fqbn,
    cliPath: env.ARDUINO_CLI_PATH || undefined,
  });
  const progress = await getOrCreateProgress(req.user!.id, practical._id, practical.starterCode);
  progress.code = code;
  progress.compilationStatus = result.ok ? 'success' : 'failed';
  applyCompletion(progress, practical);
  await progress.save();
  res.json(result);
});
 
const assistantSchema = z.object({
  question: z.string().trim().min(1).max(1000),
  diagnostics: z
    .array(
      z.object({
        line: z.number().int(),
        column: z.number().int().default(0),
        severity: z.enum(['error', 'warning']),
        message: z.string().max(300),
      }),
    )
    .max(20)
    .default([]),
  history: z
    .array(z.object({ role: z.enum(['user', 'assistant']), content: z.string().max(2000) }))
    .max(6)
    .default([]),
});
 
router.post('/:id/assistant', perUser(20), async (req, res) => {
  const practical = await loadForUser(req);
  const body = assistantSchema.parse(req.body);
  const progress = await getOrCreateProgress(req.user!.id, practical._id, practical.starterCode);
  const config = toCircuitConfig(practical);
  const wires = progress.correctConnections as unknown as { from: string; to: string }[];
  const placed = progress.placedComponents.map((c) => c.instanceKey!);
  const last = progress.attemptLog[progress.attemptLog.length - 1];
  const summary = connectionProgress(config, wires);
  // Only facts from the validation engine go into the prompt. The full expected circuit and the solution code never do.
  const ctx: AssistantContext = {
    title: practical.title,
    description: practical.description ?? '',
    expectedOutput: practical.expectedOutput?.description ?? '',
    components: practical.components.map((c) => ({
      instanceKey: c.instanceKey,
      name: c.component?.name ?? c.instanceKey,
      pins: (c.component?.pins ?? []).map((p) => p.id),
    })),
    placed,
    wires,
    connectionsDone: summary.satisfied.length,
    connectionsTotal: summary.total,
    lastRejection: last ? { from: last.from!, to: last.to!, code: last.code! } : undefined,
    nextHint: nextHint(config, wires, placed),
    code: progress.code,
    diagnostics: body.diagnostics,
  };
  const out = await askAssistant(ctx, body.question, body.history, {
    apiKey: env.ANTHROPIC_API_KEY,
    model: env.ANTHROPIC_MODEL,
  });
  res.json(out);
});
 
// ---------- Phase 11: teacher results ----------
router.get('/:id/results', requireRole('admin'), async (req, res) => {
  const practical = await loadPopulated(req.params.id as string);
  if (!practical) throw new ApiError(404, 'Project not found');
  const total = practical.expectedConnections.length;
  const rows = await Progress.find({ practicalId: practical._id })
    .populate<{ studentId: { _id: unknown; name: string; email: string } | null }>(
      'studentId',
      'name email',
    )
    .sort({ updatedAt: -1 })
    .lean();
  const students = rows.map((r) => ({
    studentId: String(r.studentId?._id ?? ''),
    name: r.studentId?.name ?? '(deleted user)',
    email: r.studentId?.email ?? '',
    completionStatus: r.completionStatus,
    connectionsDone: r.correctConnections.length,
    connectionsTotal: total,
    wrongAttempts: r.wrongAttempts,
    hintsUsed: r.hintsUsed,
    compilationStatus: r.compilationStatus,
    completedAt: r.completedAt ?? null,
    updatedAt: r.updatedAt,
  }));
  const count = (s: string) => students.filter((x) => x.completionStatus === s).length;
  res.json({
    practical: { _id: practical._id, title: practical.title },
    totals: {
      students: students.length,
      completed: count('completed'),
      inProgress: count('in-progress'),
    },
    students,
  });
});
 
export default router;
