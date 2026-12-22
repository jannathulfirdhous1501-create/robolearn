import type { Types } from 'mongoose';
import type { ProgressSummary } from '@robolearn/circuit-core';
import { Progress } from '../models/Progress.js';

export async function getOrCreateProgress(
  studentId: string,
  practicalId: string | Types.ObjectId,
  starterCode: string,
) {
  const filter = { studentId, practicalId };
  const found = await Progress.findOne(filter);
  if (found) return found;
  try {
    return await Progress.create({ ...filter, code: starterCode });
  } catch (err) {
    if ((err as { code?: number }).code === 11000) return (await Progress.findOne(filter))!; // created concurrently
    throw err;
  }
}

export function isComplete(
  conditions: { type?: string | null }[] | undefined,
  summary: ProgressSummary,
  compilationStatus: string,
): boolean {
  const list = conditions?.length ? conditions : [{ type: 'all-connections' }];
  return list.every((c) =>
    c.type === 'code-compiles' ? compilationStatus === 'success' : summary.complete,
  );
}

export function statusFor(
  complete: boolean,
  placed: number,
  wires: number,
): 'not-started' | 'in-progress' | 'completed' {
  if (complete) return 'completed';
  return placed + wires > 0 ? 'in-progress' : 'not-started';
}
