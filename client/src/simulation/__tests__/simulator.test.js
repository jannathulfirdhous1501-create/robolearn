import test from 'node:test';
import assert from 'node:assert/strict';
import { circuitConfigurations as C, componentLibrary as L } from '../../data/circuitData.js';
import { createSimulator } from '../simulator.js';
import { distanceToLine } from '../world.js';

const wiresOf = (cfg, drop = () => false) =>
  cfg.requiredConnections.map((r, i) => ({ id: `w${i}`, from: r.from, to: r.to, r })).filter((w) => !drop(w.r));

const make = (slug, { drop, swap, switches } = {}) => {
  const cfg = C[slug];
  let wires = wiresOf(cfg, drop);
  if (swap) wires = swap(wires);
  return createSimulator({ config: cfg, library: L, components: cfg.initialComponents, wires, switches });
};
const run = (sim, seconds, dt = 1 / 60) => {
  for (let i = 0; i < Math.round(seconds / dt); i += 1) sim.tick(dt);
  return sim.snapshot();
};
const pinIs = (id, pin) => (r) => (r.from.componentId === id && r.from.pinId === pin) || (r.to.componentId === id && r.to.pinId === pin);

test('only projects with a behaviour model claim to simulate', () => {
  const supported = ['obstacle-avoiding-robot', 'line-following-robot', 'bluetooth-connected-vacuum-cleaner-car'];
  supported.forEach((s) => assert.equal(make(s).supported, true, s));
  ['human-following-robot', 'roboguard-rescue-rover', 'rc-car', 'diy-power-bank', 'rovix-otto-diy-humanoid-robot'].forEach((s) =>
    assert.equal(make(s).supported, false, s)
  );
});

test('correct wiring powers every modelled part', () => {
  const snap = make('obstacle-avoiding-robot').snapshot();
  const off = snap.components.filter((c) => c.state === 'off');
  assert.deepEqual(off.map((c) => c.label), []);
});

test('obstacle robot: drives forward, never enters the obstacle, avoids walls', () => {
  const sim = make('obstacle-avoiding-robot');
  sim.start();
  const start = sim.snapshot().world.robot.x;
  let moved = false;
  let turned = false;
  for (let i = 0; i < 60 * 40; i += 1) {
    sim.tick(1 / 60);
    const w = sim._sim.world;
    if (w.robot.x > start + 20) moved = true;
    if (Math.abs(w.robot.th) > 1) turned = true;
    const ob = w.obstacles[0];
    const inside = w.robot.x > ob.x - 9 && w.robot.x < ob.x + ob.w + 9 && w.robot.y > ob.y - 9 && w.robot.y < ob.y + ob.h + 9;
    assert.equal(inside, false, `robot entered obstacle at t=${i / 60}`);
    assert.ok(w.robot.x > 0 && w.robot.x < 240 && w.robot.y > 0 && w.robot.y < 160, 'left the arena');
  }
  assert.ok(moved, 'robot should drive forward');
  assert.ok(turned, 'robot should turn away from the obstacle');
});

test('obstacle robot: ultrasonic reading matches the geometry', () => {
  const sim = make('obstacle-avoiding-robot');
  sim.start();
  sim.tick(1 / 60);
  const reading = sim.snapshot().readings.find((r) => r.label === 'Distance ahead').value;
  // robot front is at x = 49, obstacle face at x = 175 -> 126 cm
  assert.equal(reading, '126 cm');
});

test('obstacle robot: missing ECHO wire keeps it stopped and says why', () => {
  const sim = make('obstacle-avoiding-robot', { drop: pinIs('comp-2', 'ECHO') });
  sim.start();
  const snap = run(sim, 5);
  assert.equal(snap.world.robot.x, 40);
  assert.ok(snap.logs.some((l) => /ECHO is not wired to D13/.test(l.text)));
});

test('obstacle robot: ECHO wired to the wrong Arduino pin is not accepted as a reading', () => {
  const sim = make('obstacle-avoiding-robot', {
    swap: (w) => w.map((x) => (x.r.from.pinId === 'ECHO' ? { ...x, to: { componentId: 'comp-1', pinId: 'D2' } } : x)),
  });
  sim.start();
  const snap = run(sim, 3);
  assert.equal(snap.world.robot.x, 40);
});

test('obstacle robot: without a common ground the motors do not move', () => {
  const sim = make('obstacle-avoiding-robot', { drop: (r) => r.description.startsWith('L298N GND to Arduino GND') });
  sim.start();
  const snap = run(sim, 3);
  assert.equal(snap.world.robot.x, 40);
  assert.ok(snap.logs.some((l) => /not connected to the controller GND/.test(l.text)));
});

test('obstacle robot: swapped OUT1/OUT2 reverses the right wheel', () => {
  const sim = make('obstacle-avoiding-robot', {
    swap: (w) =>
      w.map((x) => {
        if (x.r.from.componentId === 'comp-5' && x.r.from.pinId === 'POS') return { ...x, to: { componentId: 'comp-4', pinId: 'OUT2' } };
        if (x.r.from.componentId === 'comp-5' && x.r.from.pinId === 'NEG') return { ...x, to: { componentId: 'comp-4', pinId: 'OUT1' } };
        return x;
      }),
  });
  sim.start();
  const snap = run(sim, 0.5);
  assert.ok(snap.wheels.left > 0.3, 'left should go forward');
  assert.ok(snap.wheels.right < -0.3, 'right should go backward');
});

test('obstacle robot: dead Arduino supply is reported', () => {
  const sim = make('obstacle-avoiding-robot', { drop: (r) => r.description.startsWith('Arduino 9V (+)') });
  const snap = sim.snapshot();
  assert.ok(snap.faults.some((f) => /Arduino Uno/.test(f)));
  sim.start();
  const after = run(sim, 2);
  assert.equal(after.world.robot.x, 40);
});

test('9 V on the Arduino 5V pin is flagged as overvoltage', () => {
  const sim = make('obstacle-avoiding-robot', {
    swap: (w) => w.map((x) => (x.r.description.startsWith('Arduino 9V (+)') ? { ...x, to: { componentId: 'comp-1', pinId: '5V' } } : x)),
  });
  assert.ok(sim.snapshot().faults.some((f) => /too high/.test(f)));
});

test('servo that is not wired cannot look sideways', () => {
  const sim = make('obstacle-avoiding-robot', { drop: pinIs('comp-3', 'SIG') });
  sim.start();
  const snap = run(sim, 12);
  assert.ok(snap.logs.some((l) => /Servo is not responding/.test(l.text)));
  assert.equal(Math.round(sim._fw().head), 90);
});

test('line follower stays on the track for a full minute and keeps moving', () => {
  const sim = make('line-following-robot');
  sim.start();
  let worst = 0;
  let swept = 0;
  let prev = null;
  for (let i = 0; i < 60 * 60; i += 1) {
    sim.tick(1 / 60);
    worst = Math.max(worst, distanceToLine(sim._sim.world));
    const r = sim._sim.world.robot;
    const a = Math.atan2(r.y - 80, r.x - 120);
    if (prev !== null) {
      let d = a - prev;
      if (d > Math.PI) d -= 2 * Math.PI;
      if (d < -Math.PI) d += 2 * Math.PI;
      swept += d;
    }
    prev = a;
  }
  assert.ok(worst < 8, `drifted ${worst.toFixed(1)} cm from the line`);
  assert.ok(Math.abs(swept) > Math.PI * 2, 'should complete at least one lap');
});

test('line follower: unwired sensor holds the robot still', () => {
  const sim = make('line-following-robot', { drop: pinIs('comp-3', 'OUT') });
  sim.start();
  const snap = run(sim, 3);
  assert.equal(Math.round(snap.world.robot.x), 120);
  assert.ok(snap.logs.some((l) => /Right IR/.test(l.text)));
});

test('line follower: Arduino is powered through the L298N 5V output', () => {
  const sim = make('line-following-robot', { drop: (r) => r.description.startsWith('L298N 5V output') });
  assert.ok(sim.snapshot().faults.some((f) => /Arduino Uno/.test(f)));
});

test('bluetooth car: commands move it, stop command halts it', () => {
  const sim = make('bluetooth-connected-vacuum-cleaner-car');
  sim.start();
  sim.setControl('command', 'F');
  const snap = run(sim, 1.5);
  assert.ok(snap.world.robot.x > 60);
  sim.setControl('command', 'S');
  run(sim, 0.5);
  const x = sim.snapshot().world.robot.x;
  run(sim, 1);
  assert.equal(sim.snapshot().world.robot.x, x);
});

test('bluetooth car: no TXD wire means commands are ignored', () => {
  const sim = make('bluetooth-connected-vacuum-cleaner-car', { drop: pinIs('comp-2', 'TXD') });
  sim.start();
  sim.setControl('command', 'F');
  assert.equal(run(sim, 2).world.robot.x, 40);
});

test('bluetooth car: switch OFF removes all power', () => {
  const sim = make('bluetooth-connected-vacuum-cleaner-car', { switches: [] });
  const snap = sim.snapshot();
  assert.ok(snap.faults.length >= 3);
  sim.start();
  sim.setControl('command', 'F');
  assert.equal(run(sim, 2).world.robot.x, 40);
  sim.setSwitch('comp-7', true);
  sim.setControl('command', 'S');
  sim.setControl('command', 'F');
  assert.ok(run(sim, 2).world.robot.x > 50);
});

test('reset restores the starting pose and clears the log', () => {
  const sim = make('obstacle-avoiding-robot');
  sim.start();
  run(sim, 3);
  sim.reset();
  const snap = sim.snapshot();
  assert.equal(snap.world.robot.x, 40);
  assert.equal(snap.logs.length, 0);
  assert.equal(snap.running, false);
});
