// Run with: npm test   (node --test)
import test from 'node:test';
import assert from 'node:assert/strict';
import { circuitConfigurations, componentLibrary } from '../../data/circuitData.js';
import { validateCircuit, buildRequiredNets, nodeKey } from '../circuitEngine.js';
import { orderSteps, getHint, getContextHelp, firstOpenStep } from '../connectionAssistant.js';
import { pinRole } from '../pinRoles.js';
import { getPinPosition } from '../geometry.js';

// unique configs (the file also registers aliases that point at the same object)
const configs = [...new Set(Object.values(circuitConfigurations))];
const wiresFor = (cfg, skip = []) =>
  cfg.requiredConnections
    .map((r, i) => ({ id: `w${i}`, from: r.from, to: r.to, wireColor: r.wireColor }))
    .filter((_, i) => !skip.includes(i));

const validate = (cfg, wires, comps = cfg.initialComponents) =>
  validateCircuit(cfg, comps, wires, componentLibrary);

test('there are eight project circuits', () => assert.equal(configs.length, 8));

test('every pin referenced by a required connection exists in the component library', () => {
  for (const cfg of configs) {
    const byId = Object.fromEntries(cfg.initialComponents.map((c) => [c.id, c]));
    for (const r of cfg.requiredConnections) {
      for (const end of [r.from, r.to]) {
        const comp = byId[end.componentId];
        assert.ok(comp, `${cfg.title}: unknown component ${end.componentId}`);
        const def = componentLibrary[comp.type];
        assert.ok(def, `${cfg.title}: no definition for ${comp.type}`);
        assert.ok(def.pins.some((p) => p.id === end.pinId), `${cfg.title}: ${comp.type} has no pin ${end.pinId}`);
      }
    }
  }
});

test('no verified circuit joins power to ground', () => {
  for (const cfg of configs) {
    const uf = buildRequiredNets(cfg, componentLibrary);
    const nets = new Map();
    cfg.requiredConnections.forEach((r) =>
      [r.from, r.to].forEach((e) => {
        const root = uf.find(nodeKey(e.componentId, e.pinId));
        if (!nets.has(root)) nets.set(root, new Set());
        nets.get(root).add(pinRole(e.pinId));
      })
    );
    for (const roles of nets.values()) {
      assert.ok(!(roles.has('power') && roles.has('ground')), `${cfg.title}: a required net mixes power and ground`);
    }
  }
});

test('building exactly the verified wires completes every project with no errors', () => {
  for (const cfg of configs) {
    const report = validate(cfg, wiresFor(cfg));
    assert.equal(report.summary.errors, 0, `${cfg.title}: ${report.issues.map((i) => i.message).join(' | ')}`);
    assert.equal(report.summary.correct, report.summary.total, cfg.title);
    assert.equal(report.isComplete, true, cfg.title);
  }
});

test('an empty workspace has every connection pending', () => {
  const cfg = circuitConfigurations['obstacle-avoiding-robot'];
  const r = validate(cfg, []);
  assert.equal(r.summary.percent, 0);
  assert.equal(r.summary.pending, r.summary.total);
  assert.equal(r.isComplete, false);
});

test('removing one wire makes exactly that connection pending', () => {
  const cfg = circuitConfigurations['obstacle-avoiding-robot'];
  const r = validate(cfg, wiresFor(cfg, [5]));
  assert.equal(r.summary.pending, 1);
  assert.equal(r.requirements[5].status, 'pending');
  assert.equal(r.isComplete, false);
});

test('missing ground and power are reported by kind', () => {
  const cfg = circuitConfigurations['obstacle-avoiding-robot'];
  const gndIdx = cfg.requiredConnections.findIndex((r) => r.description.startsWith('Ultrasonic GND'));
  const vccIdx = cfg.requiredConnections.findIndex((r) => r.description.startsWith('Ultrasonic VCC'));
  const r = validate(cfg, wiresFor(cfg, [gndIdx, vccIdx]));
  assert.equal(r.summary.missingGround, 1);
  assert.equal(r.summary.missingPower, 1);
});

test('floating input pins are detected', () => {
  const cfg = circuitConfigurations['obstacle-avoiding-robot'];
  const trig = cfg.requiredConnections.findIndex((r) => r.from.pinId === 'TRIG');
  const r = validate(cfg, wiresFor(cfg, [trig]));
  assert.equal(r.requirements[trig].floating, true);
  assert.equal(r.summary.floatingInputs, 1);
});

test('wiring TRIG to the wrong Arduino pin is incorrect and names the right pin', () => {
  const cfg = circuitConfigurations['obstacle-avoiding-robot'];
  const trig = cfg.requiredConnections.findIndex((r) => r.from.pinId === 'TRIG');
  const wires = wiresFor(cfg, [trig]);
  wires.push({ id: 'bad', from: cfg.requiredConnections[trig].from, to: { componentId: 'comp-1', pinId: 'D2' } });
  const r = validate(cfg, wires);
  assert.equal(r.requirements[trig].status, 'incorrect');
  const issue = r.issues.find((i) => i.code === 'wrong-destination');
  assert.ok(issue, 'expected a wrong-destination issue');
  assert.match(issue.message, /D12/);
  assert.equal(r.wireStatus.bad, 'wrong');
  assert.equal(r.isComplete, false);
});

test('power wired to ground is a short circuit', () => {
  const cfg = circuitConfigurations['obstacle-avoiding-robot'];
  const wires = wiresFor(cfg);
  wires.push({ id: 'short', from: { componentId: 'comp-1', pinId: '5V' }, to: { componentId: 'comp-1', pinId: 'GND' } });
  const r = validate(cfg, wires);
  assert.ok(r.issues.some((i) => i.code === 'short-circuit'));
  assert.equal(r.isComplete, false);
});

test('two Arduino signal pins wired together are flagged', () => {
  const cfg = circuitConfigurations['obstacle-avoiding-robot'];
  const wires = wiresFor(cfg);
  wires.push({ id: 'x', from: { componentId: 'comp-1', pinId: 'D8' }, to: { componentId: 'comp-1', pinId: 'D9' } });
  const r = validate(cfg, wires);
  assert.ok(r.issues.some((i) => i.severity === 'error'));
  assert.equal(r.isComplete, false);
});

test('an Arduino signal pin tied to 5V is flagged', () => {
  const cfg = circuitConfigurations['obstacle-avoiding-robot'];
  const wires = [{ id: 'x', from: { componentId: 'comp-1', pinId: 'D9' }, to: { componentId: 'comp-1', pinId: '5V' } }];
  const r = validate(cfg, wires);
  assert.ok(r.issues.some((i) => i.code === 'io-tied-to-rail'));
});

test('a 3.3V pin joined to a 5V pin is a voltage mismatch', () => {
  const cfg = circuitConfigurations['roboguard-rescue-rover'];
  const esp = cfg.initialComponents.find((c) => c.type === 'esp32');
  const sensor = cfg.initialComponents.find((c) => c.type === 'dht22');
  const comps = [...cfg.initialComponents, { id: 'ard', type: 'arduino-uno', x: 0, y: 0 }];
  const wires = [
    { id: 'a', from: { componentId: esp.id, pinId: '3V3' }, to: { componentId: sensor.id, pinId: 'VCC' } },
    { id: 'b', from: { componentId: sensor.id, pinId: 'VCC' }, to: { componentId: 'ard', pinId: '5V' } },
  ];
  const r = validate(cfg, wires, comps);
  assert.ok(r.issues.some((i) => i.code === 'rail-mismatch'));
});

test('duplicate wires produce a warning but do not block completion', () => {
  const cfg = circuitConfigurations['line-following-robot'];
  const wires = wiresFor(cfg);
  wires.push({ ...wires[0], id: 'dup' });
  const r = validate(cfg, wires);
  assert.ok(r.issues.some((i) => i.code === 'duplicate-wire'));
  assert.equal(r.summary.errors, 0);
  assert.equal(r.isComplete, true);
});

test('board-level grounds are the same node (GND and GND2)', () => {
  const cfg = circuitConfigurations['obstacle-avoiding-robot'];
  const idx = cfg.requiredConnections.findIndex((r) => r.description.startsWith('Ultrasonic GND'));
  const wires = wiresFor(cfg, [idx]);
  wires.push({ id: 'g2', from: cfg.requiredConnections[idx].from, to: { componentId: 'comp-1', pinId: 'GND2' } });
  const r = validate(cfg, wires);
  assert.equal(r.requirements[idx].status, 'correct');
});

test('wires to deleted components are ignored', () => {
  const cfg = circuitConfigurations['obstacle-avoiding-robot'];
  const comps = cfg.initialComponents.filter((c) => c.id !== 'comp-2');
  const r = validate(cfg, wiresFor(cfg), comps);
  assert.equal(r.summary.errors, 0);
  assert.ok(r.summary.correct < r.summary.total);
});

test('steps list power first, then ground, then signals', () => {
  const cfg = circuitConfigurations['obstacle-avoiding-robot'];
  const steps = orderSteps(validate(cfg, []).requirements);
  const kinds = steps.map((s) => s.kind);
  assert.equal(kinds.lastIndexOf('power') < kinds.indexOf('ground'), true);
  assert.equal(kinds.lastIndexOf('ground') < kinds.indexOf('signal'), true);
});

test('hints escalate through three levels', () => {
  const cfg = circuitConfigurations['obstacle-avoiding-robot'];
  const report = validate(cfg, []);
  const step = orderSteps(report.requirements)[0];
  const h = [1, 2, 3].map((l) => getHint(step, l, report.labeler));
  assert.equal(h[0].highlight.pins.length, 0);
  assert.equal(h[1].highlight.pins.length, 1);
  assert.equal(h[2].highlight.pins.length, 2);
  assert.equal(h[2].highlight.path, true);
  assert.equal(getHint(step, 9, report.labeler).level, 3);
});

test('context help names the correct destination for a wrong wire', () => {
  const cfg = circuitConfigurations['obstacle-avoiding-robot'];
  const trig = cfg.requiredConnections.findIndex((r) => r.from.pinId === 'TRIG');
  const wires = wiresFor(cfg, [trig]);
  wires.push({ id: 'bad', from: cfg.requiredConnections[trig].from, to: { componentId: 'comp-1', pinId: 'D2' } });
  const report = validate(cfg, wires);
  const step = report.requirements[trig];
  const help = getContextHelp(report, step, report.labeler);
  assert.equal(help.tone, 'error');
  assert.match(help.text, /D12/);
});

test('context help celebrates a finished circuit', () => {
  const cfg = circuitConfigurations['obstacle-avoiding-robot'];
  const report = validate(cfg, wiresFor(cfg));
  const steps = orderSteps(report.requirements);
  const help = getContextHelp(report, steps[firstOpenStep(steps)], report.labeler);
  assert.match(help.text, /All required connections are correct/);
});

test('rotation moves pins around the component centre', () => {
  const def = componentLibrary['arduino-uno'];
  const comp = { id: 'c', type: 'arduino-uno', x: 100, y: 100, rotation: 0 };
  const p0 = getPinPosition(comp, def, 'D0');
  const p180 = getPinPosition({ ...comp, rotation: 180 }, def, 'D0');
  assert.equal(Math.round(p0.x + p180.x), 2 * 100 + def.width);
  assert.equal(Math.round(p0.y + p180.y), 2 * 100 + def.height);
  assert.equal(getPinPosition({ ...comp, rotation: 360 }, def, 'D0').x, p0.x);
});

test('no two parts overlap in any project layout', () => {
  for (const cfg of configs) {
    const b = cfg.initialComponents.map((c) => ({ id: c.id, x: c.x, y: c.y, w: componentLibrary[c.type].width, h: componentLibrary[c.type].height }));
    for (let i = 0; i < b.length; i += 1) {
      for (let j = i + 1; j < b.length; j += 1) {
        const ox = Math.min(b[i].x + b[i].w, b[j].x + b[j].w) - Math.max(b[i].x, b[j].x);
        const oy = Math.min(b[i].y + b[i].h, b[j].y + b[j].h) - Math.max(b[i].y, b[j].y);
        assert.ok(!(ox > 0 && oy > 0), `${cfg.title}: ${b[i].id} overlaps ${b[j].id}`);
      }
    }
  }
});
