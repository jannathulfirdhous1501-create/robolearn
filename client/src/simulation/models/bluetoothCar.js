// Behavioural model of a typical HC-05 remote-control car sketch (NOT compiled code).
// Single-character commands arrive over Bluetooth: F, B, L, R, S.
import { driveChannel } from '../firmware.js';

const LEFT = { in1: 'D7', in2: 'D8', en: 'D5' };
const RIGHT = { in1: 'D9', in2: 'D10', en: 'D6' };
const ref = (componentId, pinId) => ({ componentId, pinId });

export default {
  id: 'bluetooth-car',
  world: 'open',
  matches: (cfg) => /bluetooth/i.test(cfg.title || ''),
  ids: { mcu: 'comp-1', bt: 'comp-2', driver: 'comp-3', motorL: 'comp-4', motorR: 'comp-5', battery: 'comp-6', switches: ['comp-7'] },
  summary:
    'Behavioural model of a typical HC-05 car sketch. Commands from the on-screen phone remote only arrive if the HC-05 is powered and its TXD wire reaches pin D2.',
  controls: [{ id: 'remote', type: 'dpad' }],
  init: () => ({ cmd: 'S', seen: null }),

  step(sim, fw) {
    const ids = this.ids;
    const powered = sim.power.isPowered(ids.bt);
    const linked = powered && sim.nl.connected(ref(ids.bt, 'TXD'), ref(ids.mcu, 'D2'));
    const pressed = sim.controls.command || 'S';

    if (pressed !== fw.seen) {
      fw.seen = pressed;
      if (linked) {
        fw.cmd = pressed;
        sim.log(`Bluetooth command received: ${pressed}`);
      } else {
        sim.log(
          `Command ${pressed} not received: ${powered ? 'HC-05 TXD is not wired to D2' : 'HC-05 has no power'}.`,
          'warn'
        );
      }
    }
    if (!linked) fw.cmd = 'S';

    const both = (l, r) => {
      driveChannel(sim, LEFT, l);
      driveChannel(sim, RIGHT, r);
    };
    switch (fw.cmd) {
      case 'F': both(0.8, 0.8); break;
      case 'B': both(-0.8, -0.8); break;
      case 'L': both(-0.6, 0.6); break;
      case 'R': both(0.6, -0.6); break;
      default: both(0, 0);
    }

    sim.readings.push(
      { label: 'Bluetooth link', value: linked ? 'connected' : powered ? 'no data (TXD)' : 'HC-05 off', bad: !linked },
      { label: 'Last command', value: fw.cmd }
    );
  },
};
