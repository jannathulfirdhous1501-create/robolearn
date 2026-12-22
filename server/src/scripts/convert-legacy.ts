/**
 * Converts the ORIGINAL frontend's circuitData.js (componentLibrary + circuitConfigurations)
 * into documents the simulator backend understands (Component + Practical).
 * Pure functions: no database access, so they can be unit-tested and validated first.
 */
import type { PinType, ComponentDef, CircuitConfig } from '@robolearn/circuit-core';
 
export interface LegacyPin { id: string; name: string; x: number; y: number; side?: 'top' | 'right' | 'bottom' | 'left' }
export interface LegacyComponent {
  image: string; type: string; name: string; category: string; description?: string;
  width: number; height: number; pins: LegacyPin[];
}
export interface LegacyConnection {
  from: { componentId: string; pinId: string };
  to: { componentId: string; pinId: string };
  wireColor?: string; description?: string;
}
export interface LegacyCircuit {
  referenceDiagram: string; projectId: string; title: string; description: string;
  initialComponents: { id: string; type: string; x: number; y: number }[];
  requiredConnections: LegacyConnection[];
}
 
/** Original pins have no electrical type, so infer it from the pin id. */
export function inferPinType(pinId: string): PinType {
  const id = pinId.toUpperCase();
  if (/^(GND|GROUND|NEG|NEGATIVE|BLACK|M-|EXT_PWR_GND)/.test(id) || id.startsWith('GND')) return 'ground';
  if (/^(VCC|VIN|5V|3V3|3\.3V|POS|POSITIVE|RED|EXT_PWR_POS|V\+)/.test(id)) return 'power';
  if (/^A\d/.test(id)) return 'analog';
  if (/^(ECHO|OUT|DOUT|TX)/.test(id)) return 'output';
  if (/^(TRIG|SIG|IN\d?|RX)/.test(id)) return 'input';
  if (/^(D\d|GPIO|PWM)/.test(id)) return 'digital';
  return 'passive';
}
 
/** Original ids like "comp-1" are illegal instance keys (no hyphen allowed): "comp-1" -> "comp1". */
export const toInstanceKey = (legacyId: string) => legacyId.replace(/[^A-Za-z0-9_]/g, '');
 
/** Pin ids may only contain letters, digits, _ + - . */
const toPinId = (id: string) => id.replace(/[^A-Za-z0-9_+-]/g, '_');
 
export function toComponentDef(slug: string, c: LegacyComponent): ComponentDef & { slug: string } {
  return {
    slug,
    name: c.name,
    category: c.category === 'Microcontrollers' ? 'Board' : c.category,
    image: c.image,
    imageWidth: c.width,
    imageHeight: c.height,
    pins: c.pins.map((p) => ({
      id: toPinId(p.id),
      name: p.name,
      type: inferPinType(p.id),
      x: Math.min(Math.max(p.x, 0), c.width),
      y: Math.min(Math.max(p.y, 0), c.height),
      side: p.side,
    })),
    electrical: {},
  };
}
 
/** Gives every connection a net label by grouping wires that share a pin (union-find). */
export function labelNets(conns: { from: string; to: string }[]): string[] {
  const parent = new Map<string, string>();
  const find = (x: string): string => {
    if (!parent.has(x)) parent.set(x, x);
    let r = x;
    while (parent.get(r) !== r) r = parent.get(r)!;
    return r;
  };
  for (const c of conns) parent.set(find(c.from), find(c.to));
  const names = new Map<string, string>();
  return conns.map((c) => {
    const root = find(c.from);
    if (!names.has(root)) names.set(root, `NET${names.size + 1}`);
    return names.get(root)!;
  });
}
 
export function toPracticalParts(circuit: LegacyCircuit) {
  const comps = circuit.initialComponents.map((c) => ({
    instanceKey: toInstanceKey(c.id),
    type: c.type,
    x: c.x,
    y: c.y,
  }));
  const refs = circuit.requiredConnections.map((c) => ({
    from: `${toInstanceKey(c.from.componentId)}.${toPinId(c.from.pinId)}`,
    to: `${toInstanceKey(c.to.componentId)}.${toPinId(c.to.pinId)}`,
    hint: c.description ?? '',
  }));
  const nets = labelNets(refs);
  const expectedConnections = refs.map((r, i) => ({
    id: `c${i + 1}`,
    ...r,
    net: nets[i],
    allowBranches: true,
  }));
  return { comps, expectedConnections };
}
 
export type { CircuitConfig };
