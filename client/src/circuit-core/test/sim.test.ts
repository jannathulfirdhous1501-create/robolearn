import { describe, expect, it } from 'vitest';
import {
  boardPinNumber,
  compileSketch,
  evaluateCircuit,
  precheckWire,
  runSketch,
  runVirtual,
  type PinOutput,
  type PracticalComponent,
} from '../src/index.js';
 
const compile = (src: string) => {
  const r = compileSketch(src);
  if (!r.program) throw new Error(JSON.stringify(r.diagnostics));
  return r.program;
};
const pin = (id: string, type: 'digital' | 'ground' | 'passive' | 'power') => ({
  id,
  name: id,
  type,
  x: 0,
  y: 0,
});
 
describe('compileSketch diagnostics', () => {
  it('accepts a valid blink sketch', () => {
    const r = compileSketch(
      'void setup() { pinMode(13, OUTPUT); }\nvoid loop() { digitalWrite(13, HIGH); delay(500); }',
    );
    expect(r.ok).toBe(true);
  });
  it('reports a missing semicolon on the line where the statement ended', () => {
    const r = compileSketch('void setup() {\n  pinMode(13, OUTPUT)\n}\nvoid loop() {}');
    expect(r.ok).toBe(false);
    expect(r.diagnostics[0]).toMatchObject({ line: 2, severity: 'error' });
    expect(r.diagnostics[0].message).toContain(';');
  });
  it('reports a missing closing brace', () => {
    const r = compileSketch('void setup() {\n  pinMode(13, OUTPUT);\nvoid loop() {}');
    expect(r.ok).toBe(false);
  });
  it('reports a misspelled function and an undeclared variable', () => {
    const f = compileSketch('void setup() { pinmode(13, OUTPUT); }\nvoid loop() {}');
    expect(f.diagnostics[0].message).toContain('pinmode');
    const v = compileSketch('void setup() {}\nvoid loop() { digitalWrite(led, HIGH); }');
    expect(v.diagnostics[0].message).toContain('led');
  });
  it('requires setup and loop', () => {
    const r = compileSketch('int x = 1;');
    expect(r.diagnostics.map((d) => d.message).join(' ')).toMatch(/setup[\s\S]*loop/);
  });
  it('reports an unclosed string', () => {
    expect(compileSketch('void setup() { Serial.println("hi); }\nvoid loop() {}').ok).toBe(false);
  });
});
 
describe('runtime', () => {
  /** Runs a sketch on a virtual clock and records writes (time, pin, value) and serial text. */
  const drive = (src: string, ms: number, reads: (pin: number, t: number) => number = () => 0) => {
    const events: [number, number, number][] = [];
    const serial: string[] = [];
    let now = 0;
    const gen = runSketch(compile(src), {
      pinMode: () => {},
      digitalWrite: (p, v) => events.push([now, p, v]),
      digitalRead: (p) => reads(p, now),
      analogRead: () => 512,
      analogWrite: () => {},
      millis: () => now,
      serial: (t) => serial.push(t),
    });
    while (now <= ms) {
      const r = gen.next();
      if (r.done) break;
      now += r.value;
    }
    return { events, serial };
  };
 
  it('blinks pin 13 every 500 ms of virtual time', () => {
    const { events } = drive(
      'void setup(){pinMode(13,OUTPUT);}\nvoid loop(){digitalWrite(13,HIGH);delay(500);digitalWrite(13,LOW);delay(500);}',
      2000,
    );
    expect(events.slice(0, 5)).toEqual([
      [0, 13, 1],
      [500, 13, 0],
      [1000, 13, 1],
      [1500, 13, 0],
      [2000, 13, 1],
    ]);
  });
 
  it('supports variables, if/else, for, and Serial output', () => {
    const { serial } = drive(
      `int count = 0;
       void setup() { Serial.begin(9600); }
       void loop() {
         for (int i = 0; i < 3; i++) { count += i; }
         if (count > 5) { Serial.println("big"); } else { Serial.println("small"); }
         delay(1000);
       }`,
      1500,
    );
    // count grows by 0+1+2 = 3 per pass: 3 (small), then 6 (big)
    expect(serial.slice(0, 2)).toEqual(['small\n', 'big\n']);
  });
 
  it('reads inputs: copy the button to the LED', () => {
    const { events } = drive(
      `void setup(){pinMode(2,INPUT_PULLUP);pinMode(13,OUTPUT);}
       void loop(){ if (digitalRead(2) == LOW) { digitalWrite(13,HIGH); } else { digitalWrite(13,LOW); } delay(100); }`,
      350,
      (_p, t) => (t >= 200 ? 0 : 1),
    );
    expect(events.map((e) => e[2])).toEqual([0, 0, 1, 1]);
  });
 
  it('stops a statement that can never finish (while(true) with no delay)', () => {
    const program = compile('void setup(){}\nvoid loop(){ while(true){} }');
    const io = {
      pinMode() {},
      digitalWrite() {},
      digitalRead: () => 0,
      analogRead: () => 0,
      analogWrite() {},
      serial() {},
    };
    expect(() => runVirtual(program, io, 1000)).toThrow(/too long/);
  });
 
  it('does not hang on an empty loop (the starter code) and keeps advancing time', () => {
    const program = compile(
      'void setup() {\n  pinMode(13, OUTPUT);\n}\n\nvoid loop() {\n  // TODO\n}\n',
    );
    const io = {
      pinMode() {},
      digitalWrite() {},
      digitalRead: () => 0,
      analogRead: () => 0,
      analogWrite() {},
      serial() {},
    };
    expect(runVirtual(program, io, 50)).toBeGreaterThan(50);
  });
 
  it('lets a loop without delay() run on, one pass per millisecond of virtual time', () => {
    const { serial } = drive('void setup(){}\nvoid loop(){ Serial.println("x"); }', 3);
    expect(serial.length).toBeGreaterThanOrEqual(3);
  });
 
  it('supports user functions, #define and integer division', () => {
    const { serial, events } = drive(
      `#define LED 13
       void blinkOnce(int ms) { digitalWrite(LED, HIGH); delay(ms); digitalWrite(LED, LOW); }
       void setup() { Serial.println(7 / 2); blinkOnce(10); }
       void loop() { delay(1000); }`,
      100,
    );
    expect(serial[0]).toBe('3\n');
    expect(events).toEqual([
      [0, 13, 1],
      [10, 13, 0],
    ]);
  });
});
 
describe('evaluateCircuit', () => {
  const uno: PracticalComponent = {
    instanceKey: 'uno',
    component: {
      name: 'Arduino UNO',
      category: 'Board',
      pins: [pin('D13', 'digital'), pin('D2', 'digital'), pin('GND', 'ground'), pin('5V', 'power')],
    },
  };
  const led: PracticalComponent = {
    instanceKey: 'led',
    component: {
      name: 'LED',
      category: 'Output',
      pins: [pin('Anode', 'passive'), pin('Cathode', 'passive')],
    },
  };
  const res: PracticalComponent = {
    instanceKey: 'r',
    component: {
      name: 'Resistor',
      category: 'Passive',
      pins: [pin('1', 'passive'), pin('2', 'passive')],
    },
  };
  const btn: PracticalComponent = {
    instanceKey: 'b',
    component: {
      name: 'Push Button',
      category: 'Input',
      pins: [pin('1', 'passive'), pin('2', 'passive')],
    },
  };
  const wires = [
    { from: 'uno.D13', to: 'r.1' },
    { from: 'r.2', to: 'led.Anode' },
    { from: 'led.Cathode', to: 'uno.GND' },
    { from: 'uno.D2', to: 'b.1' },
    { from: 'b.2', to: 'uno.GND' },
  ];
  const comps = [uno, led, res, btn];
  const out = (v: 0 | 1): Record<number, PinOutput> => ({ 13: { mode: 'output', value: v } });
 
  it('lights the LED only when pin 13 is HIGH', () => {
    expect(evaluateCircuit(comps, wires, out(1), new Set()).active.led).toBe(true);
    expect(evaluateCircuit(comps, wires, out(0), new Set()).active.led).toBe(false);
  });
  it('keeps the LED dark when the circuit is incomplete', () => {
    expect(evaluateCircuit(comps, wires.slice(0, 2), out(1), new Set()).active.led).toBe(false);
  });
  it('reads a pull-up button: HIGH released, LOW pressed', () => {
    const o = { 2: { mode: 'pullup' as const, value: 0 as const } };
    expect(evaluateCircuit(comps, wires, o, new Set()).readPin(2)).toBe(1);
    expect(evaluateCircuit(comps, wires, o, new Set(['b'])).readPin(2)).toBe(0);
  });
  it('maps board pin names to numbers', () => {
    expect(boardPinNumber('D13')).toBe(13);
    expect(boardPinNumber('A0')).toBe(14);
    expect(boardPinNumber('GPIO4')).toBe(4);
    expect(boardPinNumber('GND')).toBeNull();
  });
});
 
describe('precheckWire', () => {
  const comps: PracticalComponent[] = [
    {
      instanceKey: 'a',
      component: { name: 'A', category: 'Board', pins: [pin('P', 'digital'), pin('Q', 'digital')] },
    },
    { instanceKey: 'b', component: { name: 'B', category: 'Output', pins: [pin('P', 'passive')] } },
  ];
  it('rejects without knowing any answers', () => {
    expect(precheckWire(comps, [], { from: 'a.P', to: 'a.P' })?.code).toBe('SAME_PIN');
    expect(precheckWire(comps, [], { from: 'a.P', to: 'a.Q' })?.code).toBe('SAME_COMPONENT');
    expect(precheckWire(comps, [], { from: 'a.P', to: 'b.Z' })?.code).toBe('UNKNOWN_PIN');
    expect(precheckWire(comps, [], { from: 'a.P', to: 'b.P' }, ['a'])?.code).toBe(
      'COMPONENT_NOT_PLACED',
    );
    expect(
      precheckWire(comps, [{ from: 'b.P', to: 'a.P' }], { from: 'a.P', to: 'b.P' })?.code,
    ).toBe('DUPLICATE');
    expect(precheckWire(comps, [], { from: 'a.P', to: 'b.P' }, ['a', 'b'])).toBeNull();
  });
});
