import {
  splitPin,
  validateConnection,
  type CircuitConfig,
  type Wire,
} from '@robolearn/circuit-core';
 
export interface PlannedWire extends Wire {
  connectionId?: string;
  kind: 'exact' | 'net-equivalent';
}
 
export type AutoConnectPlan =
  | { status: 'missing-components'; missing: string[] }
  | { status: 'ok'; wires: PlannedWire[]; skipped: number; rejected: { from: string; to: string; message: string }[] };
 
const samePair = (a: Wire, b: Wire) =>
  (a.from === b.from && a.to === b.to) || (a.from === b.to && a.to === b.from);
 
/**
 * Builds the list of wires Auto Connect must add.
 * Every wire still goes through validateConnection() (the unchanged circuit-core rules),
 * so Auto Connect can never create something manual wiring would have rejected.
 */
export function planAutoConnect(
  config: CircuitConfig,
  existing: Wire[],
  placed: string[],
): AutoConnectPlan {
  const needed = new Set<string>();
  for (const c of config.connections) {
    needed.add(splitPin(c.from)!.instanceKey);
    needed.add(splitPin(c.to)!.instanceKey);
  }
  const missing = [...needed].filter((k) => !placed.includes(k));
  if (missing.length) return { status: 'missing-components', missing };
 
  const current: Wire[] = [...existing];
  const wires: PlannedWire[] = [];
  const rejected: { from: string; to: string; message: string }[] = [];
  let skipped = 0;
 
  for (const c of config.connections) {
    const attempt: Wire = { from: c.from, to: c.to };
    if (current.some((w) => samePair(w, attempt))) {
      skipped++; // no duplicate wires
      continue;
    }
    const r = validateConnection(config, current, attempt, placed);
    if (r.ok) {
      current.push(attempt);
      wires.push({ ...attempt, connectionId: r.connectionId, kind: r.kind });
    } else {
      rejected.push({ ...attempt, message: r.message });
    }
  }
  return { status: 'ok', wires, skipped, rejected };
}
