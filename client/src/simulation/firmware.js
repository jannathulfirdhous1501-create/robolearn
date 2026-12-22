// ============================================================
// RoboLearn simulation - firmware helpers
// What an Arduino/ESP sketch would see through the student's wiring.
// A reading is only valid when the sensor is powered AND its signal
// pin is really wired to the pin the sketch uses.
// ============================================================
import { ultrasonic, irOnLine } from './world.js';

const ref = (componentId, pinId) => ({ componentId, pinId });

export function readUltrasonic(sim, { ultra, mcu, trig, echo }, offsetRad = 0) {
  if (!sim.power.isPowered(ultra)) return { valid: false, why: 'HC-SR04 has no power' };
  if (!sim.nl.connected(ref(ultra, 'TRIG'), ref(mcu, trig))) return { valid: false, why: `TRIG is not wired to ${trig}` };
  if (!sim.nl.connected(ref(ultra, 'ECHO'), ref(mcu, echo))) return { valid: false, why: `ECHO is not wired to ${echo}` };
  return { valid: true, cm: ultrasonic(sim.world, offsetRad) };
}

/** IR module output: HIGH over the black line, LOW over white. */
export function readIR(sim, { sensor, mcu, pin, side }) {
  if (!sim.power.isPowered(sensor)) return { valid: false, why: 'IR sensor has no power' };
  if (!sim.nl.connected(ref(sensor, 'OUT'), ref(mcu, pin))) return { valid: false, why: `OUT is not wired to ${pin}` };
  return { valid: true, high: irOnLine(sim.world, side) };
}

/** Servo only moves when powered and its signal wire reaches the sketch pin. */
export function slewServo(sim, fw, { servo, mcu, pin }, target, dt, speed = 300) {
  const works = sim.power.isPowered(servo) && sim.nl.connected(ref(servo, 'SIG'), ref(mcu, pin));
  fw.servoWorks = works;
  if (!works) return fw.head;
  const step = speed * dt;
  if (Math.abs(target - fw.head) <= step) fw.head = target;
  else fw.head += Math.sign(target - fw.head) * step;
  return fw.head;
}

/** Sets IN pins and the enable duty for one H-bridge channel. v in -1..1. */
export function driveChannel(sim, { in1, in2, en }, v) {
  sim.drive[in1] = v > 0 ? 1 : 0;
  sim.drive[in2] = v < 0 ? 1 : 0;
  sim.drive[en] = Math.min(1, Math.abs(v));
}
