import type { CircuitConfig, PracticalComponent } from '@robolearn/circuit-core';
import type { AdminProject, ProjectComponent } from './types';
 
export const toPracticalComponents = (components: ProjectComponent[]): PracticalComponent[] =>
  components.map((c) => ({ instanceKey: c.instanceKey, component: c.component }));
 
export const toConfig = (p: AdminProject): CircuitConfig => ({
  components: toPracticalComponents(p.components),
  connections: p.expectedConnections,
  rules: p.rules,
});
 
/** Suggests an instance key such as "led", "led2", "arduino_uno" that is unused in the project. */
export function suggestInstanceKey(name: string, taken: string[]): string {
  let base = name
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '_')
    .replace(/^_+|_+$/g, '')
    .slice(0, 20);
  if (!/^[a-z]/.test(base)) base = `c_${base}`;
  let key = base;
  for (let i = 2; taken.includes(key); i++) key = `${base}${i}`;
  return key;
}
 
/** Row-by-row layout so every component of a project is visible in the builder preview. */
export function autoLayout(
  components: ProjectComponent[],
  width = 900,
): Record<string, { x: number; y: number }> {
  const out: Record<string, { x: number; y: number }> = {};
  let x = 40,
    y = 40,
    rowH = 0;
  for (const c of components) {
    const w = c.component.imageWidth,
      h = c.component.imageHeight;
    if (x + w > width && x > 40) {
      x = 40;
      y += rowH + 50;
      rowH = 0;
    }
    out[c.instanceKey] = { x, y };
    x += w + 60;
    rowH = Math.max(rowH, h);
  }
  return out;
}
