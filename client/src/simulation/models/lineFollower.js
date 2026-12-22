// Behavioural model of a typical two-sensor line-following sketch (NOT compiled code).
// IR modules read HIGH over the black line. Both low: forward. One high: turn toward it.
import { readIR, driveChannel } from '../firmware.js';

const LEFT = { in1: 'D6', in2: 'D7', en: 'D5' };
const RIGHT = { in1: 'D8', in2: 'D9', en: 'D10' };

export default {
  id: 'line-follower',
  world: 'line',
  matches: (cfg) => /line follow/i.test(cfg.title || ''),
  ids: { mcu: 'comp-1', irL: 'comp-2', irR: 'comp-3', driver: 'comp-4', motorL: 'comp-5', motorR: 'comp-6', switches: [] },
  summary:
    'Behavioural model of a typical two-sensor line follower. Both sensors off the line: forward. A sensor on the line: steer toward it. Both on the line: stop.',
  controls: [],
  init: () => ({ lastNote: '' }),

  step(sim, fw) {
    const ids = this.ids;
    const L = readIR(sim, { sensor: ids.irL, mcu: ids.mcu, pin: 'D2', side: 1 });
    const R = readIR(sim, { sensor: ids.irR, mcu: ids.mcu, pin: 'D4', side: -1 });
    const both = (l, r) => {
      driveChannel(sim, LEFT, l);
      driveChannel(sim, RIGHT, r);
    };

    if (!L.valid || !R.valid) {
      both(0, 0);
      const why = !L.valid ? `Left IR: ${L.why}` : `Right IR: ${R.why}`;
      if (fw.lastNote !== why) sim.log(`${why}. Motors held stopped.`, 'warn');
      fw.lastNote = why;
    } else {
      fw.lastNote = '';
      if (!L.high && !R.high) both(0.6, 0.6);
      else if (L.high && !R.high) both(0, 0.7);
      else if (!L.high && R.high) both(0.7, 0);
      else both(0, 0);
    }

    sim.readings.push(
      { label: 'Left IR sensor', value: L.valid ? (L.high ? 'on line' : 'off line') : 'no signal', bad: !L.valid },
      { label: 'Right IR sensor', value: R.valid ? (R.high ? 'on line' : 'off line') : 'no signal', bad: !R.valid }
    );
    sim.ir = [
      { side: 1, on: L.valid && L.high, valid: L.valid },
      { side: -1, on: R.valid && R.high, valid: R.valid },
    ];
  },
};
