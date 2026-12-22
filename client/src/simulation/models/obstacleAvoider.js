// Behavioural model of a typical obstacle-avoiding sketch (NOT compiled Arduino code):
// drive forward, ping every 100 ms, stop at <= 25 cm, back up, look left and right
// with the servo, then pivot toward the clearer side.
import { readUltrasonic, slewServo, driveChannel } from '../firmware.js';

const PINS = { trig: 'D12', echo: 'D13', servo: 'D3' };
const RIGHT = { in1: 'D8', in2: 'D9', en: 'D5' }; // motor M1 on OUT1/OUT2
const LEFT = { in1: 'D10', in2: 'D11', en: 'D6' }; // motor M2 on OUT3/OUT4
const STOP_CM = 25;

export default {
  id: 'obstacle-avoider',
  world: 'avoider',
  matches: (cfg) => /obstacle/i.test(cfg.title || ''),
  ids: { mcu: 'comp-1', ultra: 'comp-2', servo: 'comp-3', driver: 'comp-4', motorR: 'comp-5', motorL: 'comp-6', switches: [] },
  summary:
    'Behavioural model of a typical obstacle-avoiding sketch. It stops at 25 cm, backs up, scans left and right with the servo and turns toward the clearer side.',
  controls: [],
  init: () => ({ state: 'FORWARD', timer: 0, ping: 0, head: 90, headTarget: 90, dL: 0, dR: 0, turn: 1, lastCm: null }),

  step(sim, fw, dt) {
    const ids = this.ids;
    const sensor = { ultra: ids.ultra, mcu: ids.mcu, ...PINS };
    const servoCfg = { servo: ids.servo, mcu: ids.mcu, pin: PINS.servo };
    slewServo(sim, fw, servoCfg, fw.headTarget, dt);
    const offset = ((fw.head - 90) * Math.PI) / 180;
    const measure = () => readUltrasonic(sim, sensor, offset);
    const both = (l, r) => {
      driveChannel(sim, LEFT, l);
      driveChannel(sim, RIGHT, r);
    };
    fw.timer -= dt;
    fw.ping -= dt;

    switch (fw.state) {
      case 'FORWARD': {
        if (fw.ping <= 0) {
          fw.ping = 0.1;
          const r = measure();
          fw.lastRead = r;
          fw.lastCm = r.valid ? r.cm : null;
          if (!r.valid) {
            sim.log(`No distance reading: ${r.why}. Motors held stopped.`, 'warn');
          } else if (r.cm <= STOP_CM) {
            fw.state = 'STOP';
            fw.timer = 0.3;
            sim.log(`Obstacle at ${r.cm.toFixed(0)} cm: stopping.`);
          }
        }
        if (fw.state === 'FORWARD') {
          if (fw.lastRead && fw.lastRead.valid) both(0.8, 0.8);
          else both(0, 0);
        } else both(0, 0);
        break;
      }
      case 'STOP':
        both(0, 0);
        if (fw.timer <= 0) {
          fw.state = 'BACK';
          fw.timer = 0.6;
        }
        break;
      case 'BACK':
        both(-0.7, -0.7);
        if (fw.timer <= 0) {
          fw.state = 'SCAN_LEFT';
          fw.headTarget = 150;
          fw.timer = 0.7;
          sim.log('Scanning left.');
        }
        break;
      case 'SCAN_LEFT':
        both(0, 0);
        if (fw.timer <= 0) {
          const r = measure();
          fw.dL = r.valid ? r.cm : 0;
          fw.state = 'SCAN_RIGHT';
          fw.headTarget = 30;
          fw.timer = 0.9;
          sim.log(`Left clear distance: ${fw.dL.toFixed(0)} cm.`);
          if (!fw.servoWorks) sim.log('Servo is not responding: it cannot look sideways.', 'warn');
        }
        break;
      case 'SCAN_RIGHT':
        both(0, 0);
        if (fw.timer <= 0) {
          const r = measure();
          fw.dR = r.valid ? r.cm : 0;
          fw.headTarget = 90;
          fw.turn = fw.dL >= fw.dR ? 1 : -1; // 1 = turn left
          fw.state = 'TURN';
          fw.timer = 0.42;
          sim.log(`Right clear distance: ${fw.dR.toFixed(0)} cm. Turning ${fw.turn > 0 ? 'left' : 'right'}.`);
        }
        break;
      case 'TURN':
        if (fw.turn > 0) both(-0.7, 0.7);
        else both(0.7, -0.7);
        if (fw.timer <= 0) {
          fw.state = 'FORWARD';
          fw.ping = 0;
          fw.lastRead = null;
        }
        break;
      default:
        break;
    }

    sim.readings.push(
      { label: 'Distance ahead', value: fw.lastCm == null ? 'no echo' : `${fw.lastCm.toFixed(0)} cm`, bad: fw.lastCm == null },
      { label: 'Servo angle', value: `${Math.round(fw.head)}\u00b0` },
      { label: 'Robot state', value: fw.state }
    );
    sim.beam = { offset };
  },
};
