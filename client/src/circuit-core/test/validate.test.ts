import { describe, expect, it } from 'vitest';
import {
  connectionProgress,
  nextHint,
  validateCircuitConfig,
  validateConnection,
  type CircuitConfig,
} from '../src/index.js';

const uno = {
  name: 'Arduino UNO',
  category: 'Board',
  pins: [
    { id: 'D13', name: 'D13', type: 'digital' as const, x: 1, y: 1 },
    { id: 'GND', name: 'GND', type: 'ground' as const, x: 2, y: 2 },
    { id: '5V', name: '5V', type: 'power' as const, x: 3, y: 3 },
  ],
};
const led = {
  name: 'LED',
  category: 'Output',
  pins: [
    { id: 'Anode', name: 'Anode', type: 'passive' as const, x: 1, y: 1 },
    { id: 'Cathode', name: 'Cathode', type: 'passive' as const, x: 2, y: 2 },
  ],
};
const resistor = {
  name: 'Resistor',
  category: 'Passive',
  pins: [
    { id: '1', name: '1', type: 'passive' as const, x: 1, y: 1 },
    { id: '2', name: '2', type: 'passive' as const, x: 2, y: 2 },
  ],
};
const breadboard = {
  name: 'Breadboard',
  category: 'Prototyping',
  pins: ['A1', 'A2', 'A3'].map((id, i) => ({ id, name: id, type: 'passive' as const, x: i, y: 0 })),
  electrical: { internalNets: [['A1', 'A2', 'A3']] },
};

const base = (): CircuitConfig => ({
  rules: { allowBranching: true },
  components: [
    { instanceKey: 'uno', component: uno },
    { instanceKey: 'led', component: led },
    { instanceKey: 'resistor', component: resistor },
  ],
  connections: [
    { id: 'c1', from: 'uno.D13', to: 'led.Anode', hint: 'Signal to LED', net: 'SIG' },
    { id: 'c2', from: 'led.Cathode', to: 'resistor.1', hint: 'LED to resistor', net: 'N2' },
    { id: 'c3', from: 'resistor.2', to: 'uno.GND', hint: 'Resistor to ground', net: 'GND' },
  ],
});
const placed = ['uno', 'led', 'resistor'];

describe('validateConnection', () => {
  it('accepts an expected connection in either direction', () => {
    expect(validateConnection(base(), [], { from: 'uno.D13', to: 'led.Anode' }, placed).ok).toBe(
      true,
    );
    expect(validateConnection(base(), [], { from: 'led.Anode', to: 'uno.D13' }, placed).ok).toBe(
      true,
    );
  });
  it('rejects a wrong pair', () => {
    const r = validateConnection(base(), [], { from: 'uno.D13', to: 'led.Cathode' }, placed);
    expect(r).toMatchObject({ ok: false, code: 'WRONG_CONNECTION' });
  });
  it('rejects duplicates, same pin, same component, unknown pins and unplaced parts', () => {
    const wires = [{ from: 'uno.D13', to: 'led.Anode' }];
    expect(
      validateConnection(base(), wires, { from: 'led.Anode', to: 'uno.D13' }, placed),
    ).toMatchObject({ code: 'DUPLICATE' });
    expect(
      validateConnection(base(), [], { from: 'uno.D13', to: 'uno.D13' }, placed),
    ).toMatchObject({ code: 'SAME_PIN' });
    expect(
      validateConnection(base(), [], { from: 'uno.D13', to: 'uno.GND' }, placed),
    ).toMatchObject({ code: 'SAME_COMPONENT' });
    expect(
      validateConnection(base(), [], { from: 'uno.D99', to: 'led.Anode' }, placed),
    ).toMatchObject({ code: 'UNKNOWN_PIN' });
    expect(
      validateConnection(base(), [], { from: 'uno.D13', to: 'led.Anode' }, ['uno']),
    ).toMatchObject({ code: 'COMPONENT_NOT_PLACED' });
  });
  it('does not accept net-equivalent wires when branching is off', () => {
    const cfg = base();
    cfg.rules.allowBranching = false;
    cfg.connections.push({ id: 'c4', from: 'uno.GND', to: 'led.Cathode', hint: '', net: 'GND' });
    const r = validateConnection(cfg, [], { from: 'resistor.2', to: 'led.Cathode' }, placed);
    expect(r.ok).toBe(false);
  });
});

describe('branching and breadboard nets', () => {
  const cfg = (): CircuitConfig => ({
    rules: { allowBranching: true },
    components: [
      { instanceKey: 'uno', component: uno },
      { instanceKey: 'bb', component: breadboard },
      { instanceKey: 'resistor', component: resistor },
    ],
    connections: [
      { id: 'c1', from: 'uno.D13', to: 'bb.A1', hint: '', net: 'SIG' },
      { id: 'c2', from: 'bb.A2', to: 'resistor.1', hint: '', net: 'SIG' },
    ],
  });
  const all = ['uno', 'bb', 'resistor'];
  it('accepts a wire to another hole in the same breadboard strip', () => {
    const r = validateConnection(
      cfg(),
      [{ from: 'uno.D13', to: 'bb.A1' }],
      { from: 'resistor.1', to: 'bb.A3' },
      all,
    );
    expect(r).toMatchObject({ ok: true, kind: 'net-equivalent' });
  });
  it('counts an expected connection as done through the strip', () => {
    const wires = [
      { from: 'uno.D13', to: 'bb.A1' },
      { from: 'resistor.1', to: 'bb.A3' },
    ];
    expect(connectionProgress(cfg(), wires).complete).toBe(true);
  });
  it('rejects a redundant wire that is already connected', () => {
    const wires = [
      { from: 'uno.D13', to: 'bb.A1' },
      { from: 'resistor.1', to: 'bb.A3' },
    ];
    expect(
      validateConnection(cfg(), wires, { from: 'uno.D13', to: 'resistor.1' }, all),
    ).toMatchObject({ code: 'ALREADY_CONNECTED' });
  });
  it('rejects a wire from the net to an unrelated pin', () => {
    expect(validateConnection(cfg(), [], { from: 'uno.D13', to: 'resistor.2' }, all)).toMatchObject(
      { code: 'WRONG_CONNECTION' },
    );
  });
});

describe('progress and hints', () => {
  it('tracks progress and finishes', () => {
    const w = [{ from: 'uno.D13', to: 'led.Anode' }];
    expect(connectionProgress(base(), w)).toMatchObject({
      total: 3,
      complete: false,
      satisfied: ['c1'],
    });
  });
  it('hints the first unfinished connection', () => {
    const h = nextHint(base(), [{ from: 'uno.D13', to: 'led.Anode' }], placed);
    expect(h).toMatchObject({ kind: 'connection', connectionId: 'c2' });
  });
  it('asks for missing components first', () => {
    expect(nextHint(base(), [], ['uno'])).toMatchObject({ kind: 'place-components' });
  });
  it('reports complete', () => {
    const w = base().connections.map((c) => ({ from: c.from, to: c.to }));
    expect(nextHint(base(), w, placed)).toEqual({ kind: 'complete' });
  });
});

describe('validateCircuitConfig', () => {
  it('passes a good config', () => {
    expect(validateCircuitConfig(base()).filter((i) => i.level === 'error')).toEqual([]);
  });
  it('flags unknown pins, duplicates and missing connections', () => {
    const cfg = base();
    cfg.connections.push({ id: 'c9', from: 'uno.NOPE', to: 'led.Anode', hint: '', net: '' });
    expect(validateCircuitConfig(cfg).some((i) => i.code === 'UNKNOWN_PIN')).toBe(true);
    expect(
      validateCircuitConfig({ ...base(), connections: [] }).some(
        (i) => i.code === 'NO_CONNECTIONS',
      ),
    ).toBe(true);
  });
  it('detects a power to ground short', () => {
    const cfg = base();
    cfg.connections = [
      { id: 'c1', from: 'uno.5V', to: 'led.Anode', hint: 'x', net: 'N' },
      { id: 'c2', from: 'led.Anode', to: 'uno.GND', hint: 'x', net: 'N' },
    ];
    expect(validateCircuitConfig(cfg).some((i) => i.code === 'SHORT_CIRCUIT')).toBe(true);
  });
  it('warns when no board is present', () => {
    const cfg = base();
    cfg.components[0] = { instanceKey: 'uno', component: { ...uno, category: 'Other' } };
    expect(validateCircuitConfig(cfg).some((i) => i.code === 'NO_BOARD')).toBe(true);
  });
});
