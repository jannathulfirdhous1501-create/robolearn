// ============================================================
// RoboLearn - Pin roles
// Classifies the pin IDs that exist in src/data/circuitData.js
// so the validator can reason about power, ground and signals.
// Only IDs that exist in the component library are listed.
// ============================================================

/** Ground / return pins */
const GROUND = /^(GND\d*|GND_PWR|EXT_PWR_GND|NEGATIVE|BLACK|IN_NEG|OUT_NEG|B_NEG|USB_GND)$/;

/** Power rail pins (sources and supply inputs) */
const POWER = /^(5V|3V3|VIN|12V|VCC|POSITIVE|EXT_PWR_POS|5V_OUT|RED|IN_POS|OUT_POS|B_POS|USB_5V)$/;

/** General purpose I/O pins on the supported microcontrollers */
const MCU_IO = /^(D\d{1,2}|A\d|GPIO\d{1,2}|SDA|SCL)$/;

/** Nominal voltage groups, used only to catch rail-to-rail mistakes */
const RAIL_3V3 = /^3V3$/;
const RAIL_5V = /^(5V|5V_OUT|USB_5V)$/;
const RAIL_BATTERY = /^(VIN|12V|POSITIVE|EXT_PWR_POS|B_POS|IN_POS)$/;

export function pinRole(pinId) {
  if (GROUND.test(pinId)) return 'ground';
  if (POWER.test(pinId)) return 'power';
  return 'signal';
}

export const isGround = (pinId) => GROUND.test(pinId);
export const isPower = (pinId) => POWER.test(pinId);
export const isMcuIO = (componentType, pinId) =>
  /^(arduino-uno|esp32|nodemcu-esp8266)$/.test(componentType) && MCU_IO.test(pinId);

export function railOf(pinId) {
  if (RAIL_3V3.test(pinId)) return '3.3V';
  if (RAIL_5V.test(pinId)) return '5V';
  if (RAIL_BATTERY.test(pinId)) return 'battery';
  return null;
}
