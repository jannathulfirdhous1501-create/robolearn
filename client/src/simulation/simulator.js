// ============================================================
// RoboLearn simulation - orchestrator
// Each tick: firmware model reads the world through the student's wires,
// drives pins, the L298N model turns pins + supply into motor voltages,
// and the world moves the robot. Nothing here is scripted or random.
// ============================================================
import { buildNetlist } from './netlist.js';
import { solvePower } from './power.js';
import { makeLabeler } from '../engine/circuitEngine.js';
import { createWorld, stepRobot, beamEnd, irPosition } from './world.js';
import { driverOutputs, motorState, MAX_SPEED } from './motors.js';
import { findModel } from './models/index.js';

const MAX_LOGS = 80;

export function createSimulator({ config, library, components, wires, switches }) {
  const model = findModel(config);
  let comps = components;
  let wireList = wires;
  const closed = new Set(switches ?? comps.filter((c) => c.type === 'toggle-switch').map((c) => c.id));

  const sim = {
    nl: null,
    power: null,
    world: null,
    drive: {},
    readings: [],
    controls: {},
    beam: null,
    ir: null,
    mcuOn: false,
    log: () => {},
    signalAt: () => null,
  };

  let labeler = null;
  let running = false;
  let time = 0;
  let fw = null;
  let logs = [];
  let motors = { left: null, right: null };
  let blocked = false;
  let lastText = '';

  const addLog = (text, tone = 'info') => {
    if (text === lastText) return;
    lastText = text;
    logs.push({ t: time, text, tone });
    if (logs.length > MAX_LOGS) logs.shift();
  };
  sim.log = addLog;

  const rebuild = () => {
    sim.nl = buildNetlist(comps, wireList, library, closed);
    sim.power = solvePower(sim.nl, comps);
    labeler = makeLabeler(comps, library);
    sim.mcuOn = !!model && sim.power.isPowered(model.ids.mcu);
    sim.signalAt = (componentId, pinId) => {
      if (!model || !sim.mcuOn) return null;
      for (const m of sim.nl.membersOf(componentId, pinId)) {
        if (m.componentId === model.ids.mcu && sim.drive[m.pinId] !== undefined) return sim.drive[m.pinId];
      }
      return null;
    };
  };

  const resetState = () => {
    time = 0;
    logs = [];
    lastText = '';
    blocked = false;
    sim.drive = {};
    sim.controls = { ...sim.controls, command: 'S' };
    sim.world = model ? createWorld(model.world) : null;
    fw = model ? model.init() : null;
    motors = { left: null, right: null };
  };

  rebuild();
  resetState();

  const motorsFromWiring = () => {
    if (!model) return { l: 0, r: 0 };
    // The controller's logic signals only mean something to the driver if both share a ground.
    const ref = (componentId, pinId) => ({ componentId, pinId });
    const sharedGround = sim.nl.connected(ref(model.ids.mcu, 'GND'), ref(model.ids.driver, 'GND_PWR'));
    if (!sharedGround && sim.mcuOn) {
      addLog('Motor driver GND is not connected to the controller GND, so the motors cannot read the control signals.', 'warn');
    }
    const out = sharedGround ? driverOutputs(sim, model.ids.driver) : {};
    const left = motorState(sim, model.ids.motorL, model.ids.driver, out);
    const right = motorState(sim, model.ids.motorR, model.ids.driver, out);
    motors = { left, right };
    return { l: left.ratio * MAX_SPEED, r: right.ratio * MAX_SPEED };
  };

  const componentStatus = () =>
    comps.map((c) => {
      const label = labeler.component(c.id);
      const def = library[c.type];
      const p = sim.power.status[c.id];
      let state = 'info';
      let note = 'Passive part';
      if (p) {
        state = p.powered ? 'ok' : 'off';
        note = p.powered ? `Powered (${p.volts} V)` : p.reason;
      } else if (c.type === 'toggle-switch') {
        state = closed.has(c.id) ? 'ok' : 'off';
        note = closed.has(c.id) ? 'Switch ON' : 'Switch OFF: circuit is open';
      } else if (c.type === '9v-battery' || c.type === 'battery-18650-pack') {
        state = 'ok';
        note = c.type === '9v-battery' ? '9 V source' : '11.1 V source';
      } else if (model && (c.id === model.ids.motorL || c.id === model.ids.motorR)) {
        // before the first tick we still know whether the motor is wired to the driver
        const m = (c.id === model.ids.motorL ? motors.left : motors.right) || motorState(sim, c.id, model.ids.driver, {});
        if (!m || !m.connected) {
          state = 'off';
          note = 'Not connected to the motor driver outputs';
        } else if (Math.abs(m.ratio) < 0.02) {
          note = 'Stopped';
        } else {
          state = 'ok';
          note = `${m.ratio > 0 ? 'Forward' : 'Reverse'} ${Math.round(Math.abs(m.ratio) * 100)}%`;
        }
      }
      return { id: c.id, label, state, note, name: def?.name };
    });

  const snapshot = () => {
    const world = sim.world;
    const pins = Object.entries(sim.drive)
      .filter(([, v]) => v !== undefined)
      .map(([pin, v]) => ({ pin, value: v === 0 ? 'LOW' : v === 1 ? 'HIGH' : `PWM ${Math.round(v * 100)}%` }))
      .sort((a, b) => parseInt(a.pin.replace(/\D/g, ''), 10) - parseInt(b.pin.replace(/\D/g, ''), 10));
    const statuses = componentStatus();
    const faults = statuses.filter((s) => s.state === 'off').map((s) => `${s.label}: ${s.note}`);
    return {
      supported: !!model,
      summary: model?.summary || '',
      controls: model?.controls || [],
      running,
      time,
      blocked,
      mcuOn: sim.mcuOn,
      world: world
        ? { arena: world.arena, robot: { ...world.robot }, obstacles: world.obstacles.map((o) => ({ ...o })), track: world.track, kind: world.kind }
        : null,
      beam: world && model?.id === 'obstacle-avoider' ? beamEnd(world, sim.beam?.offset || 0) : null,
      irDots:
        world && sim.ir
          ? sim.ir.map((s) => ({ ...irPosition(world, s.side), on: s.on, valid: s.valid }))
          : [],
      readings: [...sim.readings],
      pins,
      logs: [...logs],
      components: statuses,
      faults,
      wheels: { left: motors.left?.ratio ?? 0, right: motors.right?.ratio ?? 0 },
      switches: comps.filter((c) => c.type === 'toggle-switch').map((c) => ({ id: c.id, on: closed.has(c.id) })),
    };
  };

  return {
    supported: !!model,
    setCircuit(newComps, newWires) {
      comps = newComps;
      wireList = newWires;
      rebuild();
    },
    setSwitch(id, on) {
      if (on) closed.add(id);
      else closed.delete(id);
      rebuild();
      addLog(`Power switch turned ${on ? 'ON' : 'OFF'}.`);
    },
    setControl(key, value) {
      sim.controls[key] = value;
    },
    moveObstacle(i, x, y) {
      const o = sim.world?.obstacles[i];
      if (!o) return;
      o.x = Math.max(0, Math.min(sim.world.arena.w - o.w, x));
      o.y = Math.max(0, Math.min(sim.world.arena.h - o.h, y));
    },
    start() {
      if (!model) return;
      running = true;
      addLog('Simulation started.');
    },
    stop() {
      if (!running) return;
      running = false;
      addLog('Simulation stopped.');
    },
    reset() {
      running = false;
      resetState();
      rebuild();
    },
    tick(dt) {
      if (!running || !model) return;
      time += dt;
      sim.readings = [];
      sim.drive = sim.mcuOn ? sim.drive : {};
      if (!sim.mcuOn) {
        sim.drive = {};
        addLog(`${labeler.component(model.ids.mcu)} is not powered: ${sim.power.status[model.ids.mcu]?.reason || 'no supply'}`, 'warn');
      } else {
        model.step.call(model, sim, fw, dt);
      }
      const { l, r } = motorsFromWiring();
      blocked = stepRobot(sim.world, l, r, dt);
      if (blocked) addLog('Robot is touching an obstacle or wall.', 'warn');
    },
    snapshot,
    // exposed for tests
    _sim: sim,
    _fw: () => fw,
  };
}
