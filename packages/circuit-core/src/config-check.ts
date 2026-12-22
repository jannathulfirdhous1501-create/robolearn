import type { CircuitConfig, ConfigIssue } from './types.js';
import { buildExpectedNets, knownPins, pinRef, splitPin } from './nets.js';

/** Admin-side check run before publishing. Errors block publishing; warnings do not. */
export function validateCircuitConfig(config: CircuitConfig): ConfigIssue[] {
  const issues: ConfigIssue[] = [];
  const err = (code: string, message: string, connectionId?: string) =>
    issues.push({ level: 'error', code, message, connectionId });
  const warn = (code: string, message: string, connectionId?: string) =>
    issues.push({ level: 'warning', code, message, connectionId });

  const keys = new Set<string>();
  for (const c of config.components) {
    if (keys.has(c.instanceKey))
      err('DUPLICATE_INSTANCE_KEY', `Instance key "${c.instanceKey}" is used twice.`);
    keys.add(c.instanceKey);
    const pinIds = new Set<string>();
    for (const p of c.component.pins) {
      if (pinIds.has(p.id))
        err('DUPLICATE_PIN_ID', `${c.instanceKey} has two pins with id "${p.id}".`);
      pinIds.add(p.id);
    }
    for (const group of c.component.electrical?.internalNets ?? []) {
      for (const id of group) {
        if (!pinIds.has(id))
          err('UNKNOWN_INTERNAL_PIN', `${c.instanceKey} internal net uses unknown pin "${id}".`);
      }
    }
  }

  if (config.components.length === 0)
    err('NO_COMPONENTS', 'Add at least one component (including the board).');
  if (!config.components.some((c) => c.component.category.toLowerCase() === 'board')) {
    warn(
      'NO_BOARD',
      'No component in the "Board" category was added. Add the board as a component.',
    );
  }
  if (config.connections.length === 0)
    err('NO_CONNECTIONS', 'Define at least one expected connection.');

  const known = knownPins(config);
  const ids = new Set<string>();
  const pairs = new Set<string>();
  const used = new Set<string>();
  for (const c of config.connections) {
    if (ids.has(c.id))
      err('DUPLICATE_CONNECTION_ID', `Connection id "${c.id}" is used twice.`, c.id);
    ids.add(c.id);
    for (const ref of [c.from, c.to]) {
      if (!known.has(ref))
        err('UNKNOWN_PIN', `Connection ${c.id} uses unknown pin "${ref}".`, c.id);
    }
    const a = splitPin(c.from);
    const b = splitPin(c.to);
    if (c.from === c.to)
      err('SELF_CONNECTION', `Connection ${c.id} connects a pin to itself.`, c.id);
    else if (a && b && a.instanceKey === b.instanceKey) {
      err('SAME_COMPONENT', `Connection ${c.id} joins two pins of ${a.instanceKey}.`, c.id);
    }
    const pair = [c.from, c.to].sort().join('|');
    if (pairs.has(pair))
      err('DUPLICATE_CONNECTION', `Connection ${c.id} repeats ${c.from} to ${c.to}.`, c.id);
    pairs.add(pair);
    if (!c.hint.trim()) warn('MISSING_HINT', `Connection ${c.id} has no hint text.`, c.id);
    if (!c.net.trim()) warn('MISSING_NET', `Connection ${c.id} has no net label.`, c.id);
    if (a) used.add(a.instanceKey);
    if (b) used.add(b.instanceKey);
  }

  for (const c of config.components) {
    if (!used.has(c.instanceKey) && config.connections.length > 0) {
      warn(
        'UNUSED_COMPONENT',
        `${c.instanceKey} is in the project but has no expected connection.`,
      );
    }
  }

  // Electrical sanity: a net must not join a power pin to a ground pin.
  const nets = buildExpectedNets(config);
  const byNet = new Map<string, { power: string[]; ground: string[]; labels: Set<string> }>();
  for (const c of config.components) {
    for (const p of c.component.pins) {
      const ref = pinRef(c.instanceKey, p.id);
      if (!nets.isInExpectedNet(ref)) continue;
      const root = nets.uf.find(ref);
      const entry = byNet.get(root) ?? { power: [], ground: [], labels: new Set() };
      if (p.type === 'power') entry.power.push(ref);
      if (p.type === 'ground') entry.ground.push(ref);
      byNet.set(root, entry);
    }
  }
  for (const conn of config.connections) {
    if (conn.net) byNet.get(nets.uf.find(conn.from))?.labels.add(conn.net);
  }
  for (const entry of byNet.values()) {
    if (entry.power.length && entry.ground.length) {
      err(
        'SHORT_CIRCUIT',
        `Power pin ${entry.power[0]} is in the same net as ground pin ${entry.ground[0]}.`,
      );
    }
    if (entry.labels.size > 1) {
      warn(
        'NET_LABEL_CONFLICT',
        `One net carries several labels: ${[...entry.labels].join(', ')}.`,
      );
    }
  }
  return issues;
}

export const hasErrors = (issues: ConfigIssue[]) => issues.some((i) => i.level === 'error');
