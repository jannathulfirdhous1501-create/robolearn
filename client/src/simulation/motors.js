// ============================================================
// RoboLearn simulation - L298N H-bridge and DC motor model
// Voltages come from the supply analysis, signal levels from the
// student's wiring, so wrong or missing wires change the result.
//
// L298N facts used: ENx must be high for a channel to drive; IN1/IN2
// (IN3/IN4) set polarity (H/L forward, L/H reverse, equal = stop);
// roughly 2 V is lost across the bridge. PWM on ENx scales the average
// motor voltage. TT gear motors are treated as 6 V motors.
// ============================================================

export const BRIDGE_DROP = 2;
export const MOTOR_RATED_VOLTS = 6;
export const MAX_SPEED = 28; // cm/s at rated voltage in the preview arena

/** Average voltage on each OUT pin of one driver. {} when the driver is dead. */
export function driverOutputs(sim, driverId) {
  if (!sim.power.isPowered(driverId)) return {};
  const vs = sim.power.voltageAt(driverId, '12V') ?? 0;
  const high = Math.max(vs - BRIDGE_DROP, 0);
  const level = (pin) => ((sim.signalAt(driverId, pin) ?? 0) >= 0.5 ? 1 : 0);
  const out = {};
  [
    ['ENA', 'IN1', 'IN2', 'OUT1', 'OUT2'],
    ['ENB', 'IN3', 'IN4', 'OUT3', 'OUT4'],
  ].forEach(([en, i1, i2, o1, o2]) => {
    const duty = sim.signalAt(driverId, en) ?? 0;
    if (duty <= 0) return; // channel disabled: outputs off
    out[o1] = duty * level(i1) * high;
    out[o2] = duty * level(i2) * high;
  });
  return out;
}

/** Speed ratio (-1..1) and notes for one motor wired to a driver. */
export function motorState(sim, motorId, driverId, outputs) {
  const avg = (members) => {
    const outs = members.filter((m) => m.componentId === driverId && /^OUT\d$/.test(m.pinId));
    if (!outs.length) return null;
    return outs.reduce((s, m) => s + (outputs[m.pinId] ?? 0), 0) / outs.length;
  };
  const vp = avg(sim.nl.membersOf(motorId, 'POS'));
  const vn = avg(sim.nl.membersOf(motorId, 'NEG'));
  if (vp === null || vn === null) {
    return { ratio: 0, volts: 0, connected: false };
  }
  const volts = vp - vn;
  const ratio = Math.max(-1, Math.min(1, volts / MOTOR_RATED_VOLTS));
  return { ratio, volts, connected: true };
}
