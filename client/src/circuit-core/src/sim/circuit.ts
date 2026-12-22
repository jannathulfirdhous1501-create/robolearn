import type { PracticalComponent, Wire } from '../types.js';
import { UnionFind, applyInternalNets, pinRef } from '../nets.js';
 
export type PinMode = 'input' | 'output' | 'pullup';
export interface PinOutput {
  mode: PinMode;
  value: 0 | 1;
}
export type Level = 'high' | 'low' | 'floating';
 
/** "D13" -> 13, "A0" -> 14, "GPIO4" -> 4. Returns null for pins that are not numbered I/O pins. */
export function boardPinNumber(pinId: string): number | null {
  let m = pinId.match(/^D(\d+)$/i) ?? pinId.match(/^GPIO(\d+)$/i);
  if (m) return Number(m[1]);
  m = pinId.match(/^A(\d+)$/i);
  return m ? 14 + Number(m[1]) : null;
}
 
const isResistor = (c: PracticalComponent) =>
  /resistor/i.test(c.component.name) && c.component.pins.length === 2;
const isButton = (c: PracticalComponent) =>
  /button|switch/i.test(c.component.name) && c.component.pins.length === 2;
/** Two-pin outputs (LED, buzzer): the first pin is positive, the second negative. */
const isActiveOutput = (c: PracticalComponent) =>
  c.component.category.toLowerCase() === 'output' && c.component.pins.length === 2;
export const isPressable = isButton;
 
export interface CircuitEvaluation {
  levelOf(ref: string): Level;
  /** instanceKey -> true when current flows through an LED or buzzer. */
  active: Record<string, boolean>;
  /** Value an input pin would read right now. */
  readPin(pin: number): 0 | 1;
}
 
/**
 * Simple digital model: wires, breadboard strips, resistors and pressed buttons conduct.
 * A net is HIGH if it holds a power pin or an output driven HIGH, LOW if it holds ground or an output driven LOW.
 */
export function evaluateCircuit(
  components: PracticalComponent[],
  wires: Wire[],
  outputs: Record<number, PinOutput>,
  pressed: ReadonlySet<string>,
): CircuitEvaluation {
  const uf = new UnionFind();
  applyInternalNets({ components, connections: [], rules: { allowBranching: true } }, uf);
  for (const w of wires) uf.union(w.from, w.to);
  for (const c of components) {
    if (isResistor(c) || (isButton(c) && pressed.has(c.instanceKey))) {
      const [a, b] = c.component.pins;
      uf.union(pinRef(c.instanceKey, a.id), pinRef(c.instanceKey, b.id));
    }
  }
  const high = new Set<string>();
  const low = new Set<string>();
  const pinByNumber = new Map<number, string>();
  for (const c of components) {
    const isBoard = c.component.category.toLowerCase() === 'board';
    for (const p of c.component.pins) {
      const ref = pinRef(c.instanceKey, p.id);
      if (p.type === 'ground') low.add(uf.find(ref));
      if (p.type === 'power' && isBoard) high.add(uf.find(ref));
      if (isBoard) {
        const n = boardPinNumber(p.id);
        if (n !== null) {
          pinByNumber.set(n, ref);
          const out = outputs[n];
          if (out?.mode === 'output') (out.value ? high : low).add(uf.find(ref));
        }
      }
    }
  }
  const levelOf = (ref: string): Level => {
    const r = uf.find(ref);
    if (low.has(r)) return 'low';
    return high.has(r) ? 'high' : 'floating';
  };
  const active: Record<string, boolean> = {};
  for (const c of components) {
    if (!isActiveOutput(c)) continue;
    const [pos, neg] = c.component.pins;
    active[c.instanceKey] =
      levelOf(pinRef(c.instanceKey, pos.id)) === 'high' &&
      levelOf(pinRef(c.instanceKey, neg.id)) === 'low';
  }
    const readPin = (pin: number): 0 | 1 => {
    const ref = pinByNumber.get(pin);
    if (!ref) return 0;
    const lvl = levelOf(ref);
    if (lvl === 'low') return 0;
    if (lvl === 'high') return 1;
    return outputs[pin]?.mode === 'pullup' ? 1 : 0;
  };

  return { levelOf, active, readPin };
}