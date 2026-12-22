// ============================================================
// RoboLearn simulation - supply analysis
// Works out which parts really receive power from the student's
// wiring: a supply pin must be on a net that carries voltage AND the
// part's ground must be on the same return net as that supply.
//
// Voltage ranges are the commonly published module/datasheet values:
//   Arduino Uno   VIN 7-12 V (recommended), 5V pin 4.5-5.5 V
//   L298N module  Vs 5-35 V, onboard 5 V regulator needs Vs >= 7 V
//   HC-SR04       4.5-5.5 V        IR module (LM393)  3.3-5.5 V
//   SG90 servo    4.8-6.0 V        HC-05 module       3.6-6 V
// Not modelled: battery sag, internal resistance, current limits.
// ============================================================

export const SOURCES = {
  '9v-battery': { pos: 'POSITIVE', neg: 'NEGATIVE', volts: 9 },
  'battery-18650-pack': { pos: 'POSITIVE', neg: 'NEGATIVE', volts: 11.1 },
};

export const LOADS = {
  'arduino-uno': {
    gnd: ['GND', 'GND2'],
    supplies: [
      { pin: 'VIN', min: 7, max: 12, out: { pin: '5V', v: 5 } },
      { pin: '5V', min: 4.5, max: 5.5 },
    ],
  },
  'l298n-motor-driver': {
    gnd: ['GND_PWR'],
    supplies: [{ pin: '12V', min: 5, max: 35, out: { pin: '5V_OUT', v: 5, minIn: 7 } }],
  },
  'ultrasonic-hcsr04': { gnd: ['GND'], supplies: [{ pin: 'VCC', min: 4.5, max: 5.5 }] },
  'ir-sensor': { gnd: ['GND'], supplies: [{ pin: 'VCC', min: 3.3, max: 5.5 }] },
  'servo-sg90': { gnd: ['GND'], supplies: [{ pin: 'VCC', min: 4.8, max: 6.0 }] },
  'bluetooth-hc05': { gnd: ['GND'], supplies: [{ pin: 'VCC', min: 3.6, max: 6.0 }] },
};

export function solvePower(nl, components) {
  const volts = new Map(); // net -> { v, ref }
  const status = {};

  components.forEach((c) => {
    const s = SOURCES[c.type];
    if (s) volts.set(nl.net(c.id, s.pos), { v: s.volts, ref: nl.net(c.id, s.neg) });
  });

  const loads = components.filter((c) => LOADS[c.type]);
  for (let pass = 0; pass < 6; pass += 1) {
    let changed = false;
    loads.forEach((c) => {
      const spec = LOADS[c.type];
      const gndNets = spec.gnd.map((g) => nl.net(c.id, g));
      let result = { powered: false, volts: 0, reason: 'No supply voltage reaches this part.' };

      for (const s of spec.supplies) {
        const rec = volts.get(nl.net(c.id, s.pin));
        if (!rec) continue;
        if (!gndNets.includes(rec.ref)) {
          result = { powered: false, volts: 0, reason: `${s.pin} has voltage, but this part's GND is not connected to the supply's ground.` };
          continue;
        }
        if (rec.v < s.min) {
          result = { powered: false, volts: rec.v, reason: `Only ${rec.v} V reaches ${s.pin}; it needs at least ${s.min} V.` };
          continue;
        }
        if (rec.v > s.max) {
          result = { powered: false, volts: rec.v, reason: `${rec.v} V on ${s.pin} is too high (maximum ${s.max} V). The part would be damaged.` };
          continue;
        }
        result = { powered: true, volts: rec.v, reason: '' };
        if (s.out && rec.v >= (s.out.minIn ?? 0)) {
          const outNet = nl.net(c.id, s.out.pin);
          if (!volts.has(outNet)) {
            volts.set(outNet, { v: s.out.v, ref: gndNets[0] });
            changed = true;
          }
        }
        break;
      }

      if (!status[c.id] || status[c.id].powered !== result.powered) changed = true;
      status[c.id] = result;
    });
    if (!changed) break;
  }

  return {
    status,
    modelled: (c) => !!LOADS[c.type] || !!SOURCES[c.type],
    isPowered: (id) => !!status[id]?.powered,
    /** voltage on a net relative to its own return, or null */
    voltageAt: (componentId, pinId) => volts.get(nl.net(componentId, pinId))?.v ?? null,
  };
}
