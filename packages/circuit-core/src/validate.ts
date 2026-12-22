import type {
  CircuitConfig,
  ConnectionResult,
  PracticalComponent,
  HintResult,
  ProgressSummary,
  Wire,
} from './types.js';
import { UnionFind, applyInternalNets, buildExpectedNets, splitPin } from './nets.js';
 
const samePair = (a: Wire, b: Wire) =>
  (a.from === b.from && a.to === b.to) || (a.from === b.to && a.to === b.from);
 
/** Student connectivity: wires already accepted plus shorts inside components. */
function studentGraph(config: CircuitConfig, wires: Wire[]): UnionFind {
  const uf = new UnionFind();
  applyInternalNets(config, uf);
  for (const w of wires) uf.union(w.from, w.to);
  return uf;
}
 
const reject = (
  code: Extract<ConnectionResult, { ok: false }>['code'],
  message: string,
): ConnectionResult => ({
  ok: false,
  code,
  message,
});
 
/**
 * Checks that need no answer data: unknown pins, unplaced parts, same pin, same component, duplicates.
 * Safe to run in the student's browser because it never sees the expected connections.
 * Returns a rejection, or null when the wire still has to be checked by the server.
 */
export function precheckWire(
  components: PracticalComponent[],
  existing: Wire[],
  attempt: Wire,
  placed?: string[],
): Extract<ConnectionResult, { ok: false }> | null {
  const known = new Set<string>();
  for (const c of components)
    for (const p of c.component.pins) known.add(`${c.instanceKey}.${p.id}`);
  const a = splitPin(attempt.from);
  const b = splitPin(attempt.to);
  if (!a || !b || !known.has(attempt.from) || !known.has(attempt.to)) {
    return reject('UNKNOWN_PIN', 'That pin does not exist in this practical.') as Extract<
      ConnectionResult,
      { ok: false }
    >;
  }
  if (placed) {
    for (const key of [a.instanceKey, b.instanceKey]) {
      if (!placed.includes(key)) {
        return reject(
          'COMPONENT_NOT_PLACED',
          `Place "${key}" in the workspace before connecting it.`,
        ) as Extract<ConnectionResult, { ok: false }>;
      }
    }
  }
  if (attempt.from === attempt.to)
    return reject('SAME_PIN', 'Pick two different pins.') as Extract<
      ConnectionResult,
      { ok: false }
    >;
  if (a.instanceKey === b.instanceKey) {
    return reject(
      'SAME_COMPONENT',
      'Both pins are on the same component. Connect to a different component.',
    ) as Extract<ConnectionResult, { ok: false }>;
  }
  if (existing.some((w) => samePair(w, attempt)))
    return reject('DUPLICATE', 'That wire already exists.') as Extract<
      ConnectionResult,
      { ok: false }
    >;
  return null;
}
 
/**
 * Authoritative connection check. Used by the server (source of truth) and the client (instant feedback).
 * A wire is accepted only if it matches an admin-defined connection, or (when branching is allowed)
 * joins two pins of the same expected net without forming a redundant loop.
 * `placed` is the list of placed instance keys; omit to skip the placement check.
 */
export function validateConnection(
  config: CircuitConfig,
  existing: Wire[],
  attempt: Wire,
  placed?: string[],
): ConnectionResult {
  const early = precheckWire(config.components, existing, attempt, placed);
  if (early) return early;
 
  const exact = config.connections.find((c) => samePair({ from: c.from, to: c.to }, attempt));
  if (exact) {
    return {
      ok: true,
      kind: 'exact',
      connectionId: exact.id,
      message: exact.hint || 'Correct connection.',
    };
  }
 
  if (config.rules.allowBranching) {
    const nets = buildExpectedNets(config);
    if (nets.isInExpectedNet(attempt.from) && nets.sameExpectedNet(attempt.from, attempt.to)) {
      if (studentGraph(config, existing).connected(attempt.from, attempt.to)) {
        return reject('ALREADY_CONNECTED', 'These pins are already connected through other wires.');
      }
      return {
        ok: true,
        kind: 'net-equivalent',
        message: 'Correct. This wire joins the same connection point.',
      };
    }
  }
 
  return reject(
    'WRONG_CONNECTION',
    `${attempt.from} and ${attempt.to} should not be connected in this circuit. Try a different pair, or ask for a hint.`,
  );
}
 
/** An expected connection counts as done when its two pins are electrically connected by the student's wires. */
export function connectionProgress(config: CircuitConfig, wires: Wire[]): ProgressSummary {
  const graph = studentGraph(config, wires);
  const satisfied = config.connections
    .filter((c) => graph.connected(c.from, c.to))
    .map((c) => c.id);
  return {
    satisfied,
    total: config.connections.length,
    complete: config.connections.length > 0 && satisfied.length === config.connections.length,
  };
}
 
/** Next hint: the first unfinished connection whose components are both placed. Never creates the wire. */
export function nextHint(config: CircuitConfig, wires: Wire[], placed: string[]): HintResult {
  const progress = connectionProgress(config, wires);
  if (progress.complete) return { kind: 'complete' };
  const done = new Set(progress.satisfied);
  const pending = config.connections.filter((c) => !done.has(c.id));
  for (const c of pending) {
    const fa = splitPin(c.from)!.instanceKey;
    const fb = splitPin(c.to)!.instanceKey;
    if (placed.includes(fa) && placed.includes(fb)) {
      return { kind: 'connection', connectionId: c.id, from: c.from, to: c.to, hint: c.hint };
    }
  }
  const missing = new Set<string>();
  for (const c of pending) {
    for (const key of [splitPin(c.from)!.instanceKey, splitPin(c.to)!.instanceKey]) {
      if (!placed.includes(key)) missing.add(key);
    }
  }
  return { kind: 'place-components', missing: [...missing] };
}
