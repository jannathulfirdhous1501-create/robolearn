import type { CircuitConfig } from './types.js';

export class UnionFind {
  private parent = new Map<string, string>();

  find(x: string): string {
    if (!this.parent.has(x)) this.parent.set(x, x);
    let root = x;
    while (this.parent.get(root) !== root) root = this.parent.get(root)!;
    let cur = x;
    while (cur !== root) {
      const next = this.parent.get(cur)!;
      this.parent.set(cur, root);
      cur = next;
    }
    return root;
  }

  union(a: string, b: string): void {
    const ra = this.find(a);
    const rb = this.find(b);
    if (ra !== rb) this.parent.set(ra, rb);
  }

  connected(a: string, b: string): boolean {
    return this.find(a) === this.find(b);
  }
}

export const pinRef = (instanceKey: string, pinId: string) => `${instanceKey}.${pinId}`;

export function splitPin(ref: string): { instanceKey: string; pinId: string } | null {
  const i = ref.indexOf('.');
  if (i <= 0 || i === ref.length - 1 || ref.indexOf('.', i + 1) !== -1) return null;
  return { instanceKey: ref.slice(0, i), pinId: ref.slice(i + 1) };
}

export function knownPins(config: CircuitConfig): Set<string> {
  const set = new Set<string>();
  for (const c of config.components) {
    for (const p of c.component.pins) set.add(pinRef(c.instanceKey, p.id));
  }
  return set;
}

/** Union pins that are shorted inside a component (e.g. a breadboard column strip). */
export function applyInternalNets(config: CircuitConfig, uf: UnionFind): void {
  for (const c of config.components) {
    for (const group of c.component.electrical?.internalNets ?? []) {
      for (let i = 1; i < group.length; i++) {
        uf.union(pinRef(c.instanceKey, group[0]), pinRef(c.instanceKey, group[i]));
      }
    }
  }
}

/** Expected nets as designed by the admin: connection endpoints, shared net labels and internal shorts. */
export function buildExpectedNets(config: CircuitConfig) {
  const uf = new UnionFind();
  applyInternalNets(config, uf);
  for (const c of config.connections) {
    uf.union(c.from, c.to);
    if (c.net) uf.union(c.from, `net:${c.net}`);
  }
  const roots = new Set<string>();
  for (const c of config.connections) {
    roots.add(uf.find(c.from));
    roots.add(uf.find(c.to));
  }
  return {
    uf,
    isInExpectedNet: (ref: string) => roots.has(uf.find(ref)),
    sameExpectedNet: (a: string, b: string) => uf.connected(a, b),
  };
}
