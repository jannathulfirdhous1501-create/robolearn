import { describe, expect, it } from 'vitest';
import path from 'node:path';
import { pathToFileURL } from 'node:url';
import { connectionProgress, validateCircuitConfig, validateConnection, type CircuitConfig } from '@robolearn/circuit-core';
import { planAutoConnect } from '../src/services/autoconnect.js';
import { toComponentDef, toPracticalParts, type LegacyCircuit, type LegacyComponent } from '../src/scripts/convert-legacy.js';
 
const load = async (f: string) => await import(pathToFileURL(path.resolve(__dirname, '../seed-data', f)).href);
 
const SLUGS = [
  'human-following-robot', 'roboguard-rescue-rover', 'rc-car', 'diy-power-bank',
  'rovix-otto-diy-humanoid-robot', 'bluetooth-connected-vacuum-cleaner-car', 'obstacle-avoiding-robot', 'line-following-robot',
];
 
async function configFor(slug: string) {
  const { componentLibrary, circuitConfigurations } = await load('circuitData.js');
  const circuit = circuitConfigurations[slug] as LegacyCircuit;
  const { comps, expectedConnections } = toPracticalParts(circuit);
  const config: CircuitConfig = {
    rules: { allowBranching: true },
    components: comps.map((c) => ({ instanceKey: c.instanceKey, component: toComponentDef(c.type, (componentLibrary as Record<string, LegacyComponent>)[c.type]) })),
    connections: expectedConnections,
  };
  return { config, placed: comps.map((c) => c.instanceKey) };
}
 
describe('legacy circuits convert into valid circuit-core configs', () => {
  for (const slug of SLUGS) {
    it(`${slug}: no configuration errors`, async () => {
      const { config } = await configFor(slug);
      expect(validateCircuitConfig(config).filter((i) => i.level === 'error')).toEqual([]);
    });
  }
});
 
describe('Auto Connect works independently for all eight projects', () => {
  for (const slug of SLUGS) {
    it(`${slug}: wires every required connection and completes the circuit`, async () => {
      const { config, placed } = await configFor(slug);
      const plan = planAutoConnect(config, [], placed);
      expect(plan.status).toBe('ok');
      if (plan.status !== 'ok') return;
      expect(plan.rejected).toEqual([]);
      expect(plan.wires).toHaveLength(config.connections.length);
      expect(connectionProgress(config, plan.wires).complete).toBe(true);
      // every wire is one the normal validator accepts
      const accepted: { from: string; to: string }[] = [];
      for (const w of plan.wires) {
        expect(validateConnection(config, accepted, w, placed).ok).toBe(true);
        accepted.push(w);
      }
    });
  }
 
  it('creates no duplicate wires when run twice', async () => {
    const { config, placed } = await configFor('line-following-robot');
    const first = planAutoConnect(config, [], placed);
    if (first.status !== 'ok') throw new Error('plan failed');
    const second = planAutoConnect(config, first.wires, placed);
    expect(second.status === 'ok' && second.wires.length).toBe(0);
  });
 
  it('keeps manual wires and only adds the missing ones', async () => {
    const { config, placed } = await configFor('obstacle-avoiding-robot');
    const manual = [{ from: config.connections[0].from, to: config.connections[0].to }];
    const plan = planAutoConnect(config, manual, placed);
    expect(plan.status === 'ok' && plan.wires.length).toBe(config.connections.length - 1);
  });
 
  it('reports exactly which components are missing', async () => {
    const { config, placed } = await configFor('rc-car');
    const plan = planAutoConnect(config, [], placed.slice(1));
    expect(plan).toEqual({ status: 'missing-components', missing: [placed[0]] });
  });
});

