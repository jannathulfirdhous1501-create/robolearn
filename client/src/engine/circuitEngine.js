// ============================================================
// RoboLearn - Circuit engine
// Pure functions (no React) that turn "components + wires" into
// an electrical picture and compare it with the verified project
// configuration in src/data/circuitData.js.
//
// Supported checks:
//   - required connections: correct / pending / incorrect
//   - short circuits (power pin joined to a ground pin)
//   - rail mismatch (3.3V net joined to 5V or battery nets, 5V joined to battery)
//   - microcontroller I/O pin tied directly to power or ground
//   - wire to the wrong destination, with the expected destination named
//   - duplicate wires and wires that are not part of the project circuit
//   - missing power, missing ground and unwired (floating) input pins
//
// NOT supported (documented limits): analog behaviour, current limits,
// resistor values, polarity-sensitive part damage, wire length/resistance.
// ============================================================

import { pinRole, isMcuIO, railOf, isGround } from './pinRoles.js';

export const nodeKey = (componentId, pinId) => `${componentId}.${pinId}`;

/** Pins that read an external signal; if nothing touches them they float. */
const INPUT_PINS = /^(IN[1-4]|ENA|ENB|SIG|TRIG|RPWM|LPWM|DIN|CS|CLK|IR_LEFT|IR_RIGHT)$/;

export class UnionFind {
  constructor() {
    this.parent = new Map();
  }
  find(x) {
    if (!this.parent.has(x)) this.parent.set(x, x);
    let root = x;
    while (this.parent.get(root) !== root) root = this.parent.get(root);
    let cur = x;
    while (this.parent.get(cur) !== root) {
      const next = this.parent.get(cur);
      this.parent.set(cur, root);
      cur = next;
    }
    return root;
  }
  union(a, b) {
    const ra = this.find(a);
    const rb = this.find(b);
    if (ra !== rb) this.parent.set(ra, rb);
  }
}

/** Human readable names: "DC Gear Motor 2" when a type appears more than once. */
export function makeLabeler(components, library) {
  const totals = {};
  components.forEach((c) => {
    totals[c.type] = (totals[c.type] || 0) + 1;
  });
  const seen = {};
  const labels = {};
  const types = {};
  components.forEach((c) => {
    seen[c.type] = (seen[c.type] || 0) + 1;
    // "DC Gear Motor (TT Motor)" reads better to students as "DC Gear Motor"
    const base = (library[c.type]?.name || c.type).replace(/\s*\([^)]*\)/g, '').trim();
    labels[c.id] = totals[c.type] > 1 ? `${base} ${seen[c.type]}` : base;
    types[c.id] = c.type;
  });
  return {
    component: (id) => labels[id] || id,
    type: (id) => types[id],
    pin: (componentId, pinId) => `${labels[componentId] || componentId} ${pinId}`,
    all: labels,
  };
}

/** Board-level grounds (GND, GND2 ...) of one component are the same node. */
function joinBoardGrounds(uf, components, library) {
  components.forEach((c) => {
    const grounds = (library[c.type]?.pins || []).filter((p) => /^GND\d*$/.test(p.id));
    grounds.forEach((p) => uf.union(nodeKey(c.id, grounds[0].id), nodeKey(c.id, p.id)));
  });
}

/** Nets that the verified configuration expects. */
export function buildRequiredNets(config, library) {
  const uf = new UnionFind();
  joinBoardGrounds(uf, config.initialComponents || [], library);
  (config.requiredConnections || []).forEach((r) =>
    uf.union(nodeKey(r.from.componentId, r.from.pinId), nodeKey(r.to.componentId, r.to.pinId))
  );
  return uf;
}

/** Partner pin the configuration expects for a given pin (first match). */
function expectedPartner(config, componentId, pinId) {
  for (const r of config.requiredConnections || []) {
    if (r.from.componentId === componentId && r.from.pinId === pinId) return r.to;
    if (r.to.componentId === componentId && r.to.pinId === pinId) return r.from;
  }
  return null;
}

function isInRequiredNets(config, componentId, pinId) {
  return (config.requiredConnections || []).some(
    (r) =>
      (r.from.componentId === componentId && r.from.pinId === pinId) ||
      (r.to.componentId === componentId && r.to.pinId === pinId)
  );
}

function requirementKind(r) {
  const roles = [pinRole(r.from.pinId), pinRole(r.to.pinId)];
  if (roles.includes('ground')) return 'ground';
  if (roles.includes('power')) return 'power';
  return 'signal';
}

/**
 * Validate a student's circuit against a project configuration.
 *
 * @param {object} config     entry from circuitConfigurations
 * @param {Array}  components [{id, type, x, y, rotation?}]
 * @param {Array}  wires      [{id, from:{componentId,pinId}, to:{...}}]
 * @param {object} library    componentLibrary
 */
export function validateCircuit(config, components, wires, library) {
  const labeler = makeLabeler(components, library);
  const byId = Object.fromEntries(components.map((c) => [c.id, c]));
  const pinExists = (end) =>
    !!byId[end.componentId] &&
    !!library[byId[end.componentId].type]?.pins?.some((p) => p.id === end.pinId);

  // Ignore wires that point at removed components or unknown pins.
  const liveWires = wires.filter((w) => pinExists(w.from) && pinExists(w.to));

  // ---------- actual nets ----------
  const actual = new UnionFind();
  joinBoardGrounds(actual, components, library);
  liveWires.forEach((w) =>
    actual.union(nodeKey(w.from.componentId, w.from.pinId), nodeKey(w.to.componentId, w.to.pinId))
  );
  const required = buildRequiredNets(config, library);

  const issues = [];
  const wireStatus = {};
  liveWires.forEach((w) => (wireStatus[w.id] = 'ok'));
  const flagged = new Set(); // wire ids already explained by a net-level issue

  // Group touched pins by net.
  const nets = new Map();
  const touch = (end) => {
    const key = nodeKey(end.componentId, end.pinId);
    const root = actual.find(key);
    if (!nets.has(root)) nets.set(root, { pins: new Map(), wireIds: new Set() });
    nets.get(root).pins.set(key, end);
    return root;
  };
  liveWires.forEach((w) => {
    const root = touch(w.from);
    touch(w.to);
    nets.get(root).wireIds.add(w.id);
  });

  const describeEnd = (end) => labeler.pin(end.componentId, end.pinId);

  nets.forEach((net) => {
    const ends = [...net.pins.values()];
    const grounds = ends.filter((e) => pinRole(e.pinId) === 'ground');
    const powers = ends.filter((e) => pinRole(e.pinId) === 'power');
    const wireIds = [...net.wireIds];
    const mark = (status) => wireIds.forEach((id) => {
      flagged.add(id);
      wireStatus[id] = status;
    });

    // Short circuit: power joined to ground.
    if (grounds.length && powers.length) {
      issues.push({
        id: `short-${issues.length}`,
        severity: 'error',
        code: 'short-circuit',
        message: `Short circuit! ${describeEnd(powers[0])} (power) is connected to ${describeEnd(grounds[0])} (ground). Power must never touch ground — remove one of these wires.`,
        wireIds,
        pins: [powers[0], grounds[0]],
      });
      mark('wrong');
      return;
    }

    // Rail mismatch.
    const rails = new Set(ends.map((e) => railOf(e.pinId)).filter(Boolean));
    if (rails.has('3.3V') && (rails.has('5V') || rails.has('battery'))) {
      const low = ends.find((e) => railOf(e.pinId) === '3.3V');
      const high = ends.find((e) => ['5V', 'battery'].includes(railOf(e.pinId)));
      issues.push({
        id: `rail-${issues.length}`,
        severity: 'error',
        code: 'rail-mismatch',
        message: `Voltage mismatch: ${describeEnd(low)} is a 3.3V pin but it is connected to ${describeEnd(high)}, which carries a higher voltage. This could damage the part.`,
        wireIds,
        pins: [low, high],
      });
      mark('wrong');
      return;
    }
    if (rails.has('5V') && rails.has('battery')) {
      const five = ends.find((e) => railOf(e.pinId) === '5V');
      const bat = ends.find((e) => railOf(e.pinId) === 'battery');
      issues.push({
        id: `rail-${issues.length}`,
        severity: 'error',
        code: 'rail-mismatch',
        message: `Voltage mismatch: the 5V pin ${describeEnd(five)} is connected to the battery/higher-voltage pin ${describeEnd(bat)}. Battery voltage must not be fed into a 5V line.`,
        wireIds,
        pins: [five, bat],
      });
      mark('wrong');
      return;
    }

    // Microcontroller I/O tied straight to a rail.
    const io = ends.find((e) => isMcuIO(labeler.type(e.componentId), e.pinId));
    if (io && (grounds.length || powers.length)) {
      const rail = grounds[0] || powers[0];
      issues.push({
        id: `io-${issues.length}`,
        severity: 'error',
        code: 'io-tied-to-rail',
        message: `${describeEnd(io)} is a signal pin but it is wired directly to ${describeEnd(rail)}. Signal pins must connect to a sensor or driver pin, not to power or ground.`,
        wireIds,
        pins: [io, rail],
      });
      mark('wrong');
    }
  });

  // ---------- duplicate wires ----------
  const seenPairs = new Map();
  liveWires.forEach((w) => {
    const a = nodeKey(w.from.componentId, w.from.pinId);
    const b = nodeKey(w.to.componentId, w.to.pinId);
    const key = [a, b].sort().join('|');
    if (seenPairs.has(key)) {
      issues.push({
        id: `dup-${w.id}`,
        severity: 'warning',
        code: 'duplicate-wire',
        message: `Two wires connect ${describeEnd(w.from)} and ${describeEnd(w.to)}. Remove the extra one.`,
        wireIds: [w.id],
        pins: [w.from, w.to],
      });
      if (wireStatus[w.id] === 'ok') wireStatus[w.id] = 'warn';
    } else {
      seenPairs.set(key, w.id);
    }
  });

  // ---------- wires that do not belong to the project circuit ----------
  const badEndKeys = new Set();
  liveWires.forEach((w) => {
    if (flagged.has(w.id)) {
      badEndKeys.add(nodeKey(w.from.componentId, w.from.pinId));
      badEndKeys.add(nodeKey(w.to.componentId, w.to.pinId));
      return;
    }
    const a = nodeKey(w.from.componentId, w.from.pinId);
    const b = nodeKey(w.to.componentId, w.to.pinId);
    if (required.find(a) === required.find(b) && isInRequiredNets(config, w.from.componentId, w.from.pinId)) {
      return; // expected wire
    }

    const fromIn = isInRequiredNets(config, w.from.componentId, w.from.pinId);
    const toIn = isInRequiredNets(config, w.to.componentId, w.to.pinId);

    if (!fromIn && !toIn) {
      issues.push({
        id: `extra-${w.id}`,
        severity: 'warning',
        code: 'unused-wire',
        message: `${describeEnd(w.from)} to ${describeEnd(w.to)} is not part of this project's circuit. Remove it unless you are experimenting.`,
        wireIds: [w.id],
        pins: [w.from, w.to],
      });
      wireStatus[w.id] = 'warn';
      return;
    }

    // Pick the end the student most likely got wrong (prefer a signal pin).
    const candidates = [
      { self: w.from, other: w.to, inReq: fromIn },
      { self: w.to, other: w.from, inReq: toIn },
    ].filter((c) => c.inReq);
    const chosen = candidates.find((c) => pinRole(c.self.pinId) === 'signal') || candidates[0];
    const want = expectedPartner(config, chosen.self.componentId, chosen.self.pinId);
    issues.push({
      id: `wrong-${w.id}`,
      severity: 'error',
      code: 'wrong-destination',
      message: `${describeEnd(chosen.self)} is connected to ${describeEnd(chosen.other)}, but it should connect to ${describeEnd(want)}.`,
      wireIds: [w.id],
      pins: [chosen.self, chosen.other],
      expected: want,
    });
    wireStatus[w.id] = 'wrong';
    badEndKeys.add(a);
    badEndKeys.add(b);
  });

  // ---------- required connections ----------
  const touchedPins = new Set();
  liveWires.forEach((w) => {
    touchedPins.add(nodeKey(w.from.componentId, w.from.pinId));
    touchedPins.add(nodeKey(w.to.componentId, w.to.pinId));
  });

  const requirements = (config.requiredConnections || []).map((r, index) => {
    const a = nodeKey(r.from.componentId, r.from.pinId);
    const b = nodeKey(r.to.componentId, r.to.pinId);
    const kind = requirementKind(r);
    const satisfied = byId[r.from.componentId] && byId[r.to.componentId] && actual.find(a) === actual.find(b);

    let status = 'pending';
    if (satisfied) {
      status = 'correct';
    } else {
      const signalEnds = [r.from, r.to].filter((e) => pinRole(e.pinId) === 'signal');
      const probe = signalEnds.length ? signalEnds : [r.from, r.to];
      if (probe.some((e) => badEndKeys.has(nodeKey(e.componentId, e.pinId)))) status = 'incorrect';
    }

    const floating =
      status === 'pending' &&
      [r.from, r.to].some(
        (e) => INPUT_PINS.test(e.pinId) && !touchedPins.has(nodeKey(e.componentId, e.pinId))
      );

    return { index, req: r, status, kind, floating };
  });

  const total = requirements.length;
  const correct = requirements.filter((r) => r.status === 'correct').length;
  const incorrect = requirements.filter((r) => r.status === 'incorrect').length;
  const pending = total - correct - incorrect;
  const errors = issues.filter((i) => i.severity === 'error').length;
  const warnings = issues.filter((i) => i.severity === 'warning').length;

  return {
    requirements,
    issues,
    wireStatus,
    labeler,
    summary: {
      total,
      correct,
      pending,
      incorrect,
      percent: total ? Math.round((correct / total) * 100) : 0,
      errors,
      warnings,
      missingPower: requirements.filter((r) => r.kind === 'power' && r.status !== 'correct').length,
      missingGround: requirements.filter((r) => r.kind === 'ground' && r.status !== 'correct').length,
      floatingInputs: requirements.filter((r) => r.floating).length,
    },
    isComplete: total > 0 && correct === total && errors === 0,
  };
}

export { isGround };
