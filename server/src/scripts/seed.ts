/**
 * Seeds the first admin and a starter component library.
 * Safe to run repeatedly: it upserts by email / component name.
 */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import bcrypt from 'bcryptjs';
import {
  hasErrors,
  validateCircuitConfig,
  type ComponentDef,
  type PinType,
} from '@robolearn/circuit-core';
import { env, uploadRoot } from '../config/env.js';
import { connectDb, disconnectDb } from '../config/db.js';
import { User } from '../models/User.js';
import { Component } from '../models/Component.js';
import { Practical } from '../models/Practical.js';
import { seedLegacyContent } from './seed-legacy.js';
import mongoose from 'mongoose';
 
interface SeedPin {
  id: string;
  type: PinType;
  x: number;
  y: number;
}
interface SeedComponent {
  name: string;
  category: string;
  w: number;
  h: number;
  color: string;
  pins: SeedPin[];
  internalNets?: string[][];
  polarized?: boolean;
}
 
const row = (ids: string[], type: PinType, y: number, startX: number, step: number): SeedPin[] =>
  ids.map((id, i) => ({ id, type, x: startX + i * step, y }));
 
const breadboardPins: SeedPin[] = [];
const breadboardNets: string[][] = [];
for (let c = 1; c <= 10; c++) {
  const top = ['a', 'b', 'c', 'd', 'e'].map((r, i) => ({
    id: `c${c}${r}`,
    type: 'passive' as PinType,
    x: 30 + (c - 1) * 30,
    y: 40 + i * 10,
  }));
  breadboardPins.push(...top);
  breadboardNets.push(top.map((p) => p.id));
}
const vrail = row(['V1', 'V2', 'V3', 'V4', 'V5'], 'power', 10, 40, 60);
const grail = row(['G1', 'G2', 'G3', 'G4', 'G5'], 'ground', 110, 40, 60);
breadboardPins.push(...vrail, ...grail);
breadboardNets.push(
  vrail.map((p) => p.id),
  grail.map((p) => p.id),
);
 
const LIBRARY: SeedComponent[] = [
  {
    name: 'Arduino UNO',
    category: 'Board',
    w: 320,
    h: 200,
    color: '#0f7f8c',
    pins: [
      ...row(
        ['D2', 'D3', 'D4', 'D5', 'D6', 'D7', 'D8', 'D9', 'D10', 'D11', 'D12', 'D13'],
        'digital',
        10,
        30,
        22,
      ),
      ...row(['5V', '3V3'], 'power', 190, 30, 25),
      ...row(['GND'], 'ground', 190, 90, 25),
      ...row(['A0', 'A1', 'A2', 'A3', 'A4', 'A5'], 'analog', 190, 140, 22),
    ],
  },
  {
    name: 'ESP32 DevKit',
    category: 'Board',
    w: 240,
    h: 160,
    color: '#222a35',
    pins: [
      ...row(['GPIO2', 'GPIO4', 'GPIO5', 'GPIO18', 'GPIO19'], 'digital', 10, 30, 40),
      ...row(['3V3'], 'power', 150, 30, 40),
      ...row(['GND'], 'ground', 150, 70, 40),
      ...row(['GPIO34'], 'analog', 150, 110, 40),
    ],
  },
  {
    name: 'LED',
    category: 'Output',
    w: 60,
    h: 100,
    color: '#e04b4b',
    polarized: true,
    pins: [
      { id: 'Anode', type: 'passive', x: 20, y: 95 },
      { id: 'Cathode', type: 'passive', x: 40, y: 95 },
    ],
  },
  {
    name: 'Resistor',
    category: 'Passive',
    w: 120,
    h: 30,
    color: '#d9b887',
    pins: [
      { id: '1', type: 'passive', x: 5, y: 15 },
      { id: '2', type: 'passive', x: 115, y: 15 },
    ],
  },
  {
    name: 'Push Button',
    category: 'Input',
    w: 80,
    h: 60,
    color: '#444444',
    pins: [
      { id: '1', type: 'passive', x: 10, y: 30 },
      { id: '2', type: 'passive', x: 70, y: 30 },
    ],
  },
  {
    name: 'Buzzer',
    category: 'Output',
    w: 70,
    h: 80,
    color: '#2b2b2b',
    polarized: true,
    pins: [
      { id: 'Positive', type: 'passive', x: 20, y: 75 },
      { id: 'Negative', type: 'passive', x: 50, y: 75 },
    ],
  },
  {
    name: 'Ultrasonic Sensor HC-SR04',
    category: 'Sensor',
    w: 160,
    h: 80,
    color: '#2563b0',
    pins: [
      { id: 'VCC', type: 'power', x: 30, y: 75 },
      { id: 'Trig', type: 'input', x: 60, y: 75 },
      { id: 'Echo', type: 'output', x: 90, y: 75 },
      { id: 'GND', type: 'ground', x: 120, y: 75 },
    ],
  },
  {
    name: 'Breadboard',
    category: 'Prototyping',
    w: 340,
    h: 120,
    color: '#f0eadf',
    pins: breadboardPins,
    internalNets: breadboardNets,
  },
];
 
const svgFor = (c: SeedComponent) => {
  const pins = c.pins
    .map((p) => `<circle cx="${p.x}" cy="${p.y}" r="3" fill="#ffd23f" stroke="#333"/>`)
    .join('');
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${c.w}" height="${c.h}" viewBox="0 0 ${c.w} ${c.h}"><rect width="${c.w}" height="${c.h}" rx="6" fill="${c.color}"/><text x="${c.w / 2}" y="${c.h / 2}" font-family="sans-serif" font-size="12" fill="#888" text-anchor="middle">${c.name}</text>${pins}</svg>`;
};
 
async function seedDemoProject() {
  const title = 'Blink an LED (demo)';
  if (await Practical.exists({ title })) return console.log('Demo project already exists.');
  const find = async (name: string) => (await Component.findOne({ name }).lean())!;
  const [uno, res, led, btn] = await Promise.all(
    ['Arduino UNO', 'Resistor', 'LED', 'Push Button'].map(find),
  );
  const refDir = path.join(uploadRoot, 'reference');
  fs.mkdirSync(refDir, { recursive: true });
  fs.writeFileSync(
    path.join(refDir, 'demo-blink.svg'),
    `<svg xmlns="http://www.w3.org/2000/svg" width="480" height="200" viewBox="0 0 480 200"><rect width="480" height="200" fill="#fff"/><g stroke="#111" stroke-width="2" fill="none"><rect x="20" y="40" width="90" height="110"/><path d="M110 60h60"/><rect x="170" y="52" width="60" height="16"/><path d="M230 60h70v30"/><path d="M290 90h20l-10 18z"/><path d="M290 108h20"/><path d="M300 108v42H110"/></g><g font-family="sans-serif" font-size="12" fill="#111"><text x="40" y="100">UNO</text><text x="114" y="55">D13</text><text x="114" y="165">GND</text><text x="178" y="86">220 ohm</text><text x="316" y="104">LED</text></g></svg>`,
  );
  const components = [
    { instanceKey: 'uno', component: uno._id },
    { instanceKey: 'resistor', component: res._id },
    { instanceKey: 'led', component: led._id },
    { instanceKey: 'button', component: btn._id },
  ];
  const expectedConnections = [
    {
      id: 'c1',
      from: 'uno.D13',
      to: 'resistor.1',
      hint: 'Pin 13 sends the signal into the resistor.',
      net: 'SIGNAL',
      allowBranches: true,
    },
    {
      id: 'c2',
      from: 'resistor.2',
      to: 'led.Anode',
      hint: 'The resistor protects the LED. Join it to the long leg (anode).',
      net: 'LED_ANODE',
      allowBranches: true,
    },
    {
      id: 'c3',
      from: 'led.Cathode',
      to: 'uno.GND',
      hint: 'The short leg (cathode) goes back to ground.',
      net: 'GND',
      allowBranches: true,
    },
  ];
  const defs = [uno, res, led, btn] as unknown as ComponentDef[];
  const issues = validateCircuitConfig({
    rules: { allowBranching: true },
    components: components.map((c, i) => ({ instanceKey: c.instanceKey, component: defs[i] })),
    connections: expectedConnections,
  });
  if (hasErrors(issues)) throw new Error('Demo project is invalid: ' + JSON.stringify(issues));
  await Practical.create({
    title,
    description:
      'Wire an Arduino, a resistor and an LED, then write code that blinks the LED once per second.',
    referenceImage: {
      url: '/uploads/reference/demo-blink.svg',
      mimeType: 'image/svg+xml',
      originalName: 'demo-blink.svg',
    },
    components,
    expectedConnections,
    programmingLanguage: 'arduino-cpp',
    starterCode:
      'void setup() {\n  pinMode(13, OUTPUT);\n}\n\nvoid loop() {\n  // Turn the LED on, wait, turn it off, wait\n}\n',
    solutionCode:
      'void setup() {\n  pinMode(13, OUTPUT);\n}\n\nvoid loop() {\n  digitalWrite(13, HIGH);\n  delay(500);\n  digitalWrite(13, LOW);\n  delay(500);\n}\n',
    compilationSettings: { fqbn: 'arduino:avr:uno', boardInstanceKey: 'uno' },
    expectedOutput: {
      description: 'The LED blinks once per second.',
      behaviours: [
        { componentKey: 'led', description: 'Blinks: on for half a second, off for half a second' },
      ],
      completionConditions: [{ type: 'all-connections' }, { type: 'code-compiles' }],
    },
    simulationConfiguration: { engine: 'basic', options: {} },
    status: 'published',
    publishedAt: new Date(),
  });
  console.log('Seeded demo project.');
}
 
export async function seedAll() {
  if (mongoose.connection.readyState === 0) {
    await connectDb(env.MONGODB_URI);
  }

  if (!env.ADMIN_PASSWORD) {
    console.log('ADMIN_PASSWORD is empty in .env: skipping admin creation.');
  } else if (await User.exists({ email: env.ADMIN_EMAIL.toLowerCase() })) {
    console.log(`Admin ${env.ADMIN_EMAIL} already exists.`);
  } else {
    await User.create({
      name: env.ADMIN_NAME,
      email: env.ADMIN_EMAIL.toLowerCase(),
      passwordHash: await bcrypt.hash(env.ADMIN_PASSWORD, env.BCRYPT_ROUNDS),
      role: 'admin',
    });
    console.log(`Created admin ${env.ADMIN_EMAIL}`);
  }

  const dir = path.join(uploadRoot, 'components');
  fs.mkdirSync(dir, { recursive: true });
  for (const c of LIBRARY) {
    const slug = c.name.toLowerCase().replace(/[^a-z0-9]+/g, '-');
    fs.writeFileSync(path.join(dir, `builtin-${slug}.svg`), svgFor(c));
    await Component.updateOne(
      { name: c.name },
      {
        $set: {
          name: c.name,
          category: c.category,
          image: `/uploads/components/builtin-${slug}.svg`,
          imageWidth: c.w,
          imageHeight: c.h,
          pins: c.pins.map((p) => ({ ...p, name: p.id })),
          electrical: { polarized: c.polarized, internalNets: c.internalNets ?? [] },
        },
      },
      { upsert: true },
    );
  }
  console.log(`Seeded ${LIBRARY.length} components.`);
  await seedDemoProject();
  console.log('Seeding official robotics projects & quizzes...');
  await seedLegacyContent();
  console.log('All robotics projects, circuits, and quizzes seeded successfully.');
}

async function main() {
  await connectDb(env.MONGODB_URI);
  await seedAll();
  await disconnectDb();
}

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const isDirectRun =
  process.argv[1] &&
  (path.resolve(process.argv[1]) === __filename ||
    path.resolve(process.argv[1]) === path.resolve(__dirname, 'seed.ts'));

if (isDirectRun) {
  main().catch((e) => {
    console.error(e);
    process.exit(1);
  });
}
