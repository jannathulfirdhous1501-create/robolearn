/**
 * Imports the ORIGINAL RoboLearn content (8 projects, components, circuits, quizzes) into MongoDB.
 * Run once after `npm run seed`: npm run seed:legacy -w server
 * Safe to re-run: everything is upserted by slug / name.
 */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import mongoose from 'mongoose';
import {
  hasErrors,
  validateCircuitConfig,
  type CircuitConfig,
} from '@robolearn/circuit-core';
import { env } from '../config/env.js';
import { connectDb, disconnectDb } from '../config/db.js';
import { Component } from '../models/Component.js';
import { Practical } from '../models/Practical.js';
import { Quiz } from '../models/Quiz.js';
import {
  toComponentDef,
  toPracticalParts,
  type LegacyCircuit,
  type LegacyComponent,
} from './convert-legacy.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

/** The old quizData.js keys do not match the 8 project slugs. */
export const QUIZ_KEY_TO_SLUG: Record<string, string> = {
  'smart-obstacle-avoiding-robot': 'obstacle-avoiding-robot',
  'line-following-robot': 'line-following-robot',
  'bluetooth-controlled-car': 'bluetooth-connected-vacuum-cleaner-car',
};

const load = async (file: string) => {
  const candidates = [
    path.resolve(__dirname, '../../seed-data', file),
    path.resolve(process.cwd(), 'seed-data', file),
    path.resolve(process.cwd(), 'server', 'seed-data', file),
  ];
  const found = candidates.find((p) => fs.existsSync(p));
  if (!found) {
    throw new Error(`Could not find seed-data file: ${file}. Checked: ${candidates.join(', ')}`);
  }
  return (await import(pathToFileURL(found).href)) as any;
};

export async function seedLegacyContent() {
  if (mongoose.connection.readyState === 0) {
    await connectDb(env.MONGODB_URI);
  }

  const { componentLibrary, circuitConfigurations } =
    await load('circuitData.js');

  const { projects } = await load('projects.js');

  const quizData = (await load('quizData.js')).quizData as Record<
    string,
    any[]
  >; // eslint-disable-line @typescript-eslint/no-explicit-any

  const lib = componentLibrary as Record<string, LegacyComponent>;

  let order = 0;

  for (const p of projects as any[]) {
    // eslint-disable-line @typescript-eslint/no-explicit-any
    order++;

    const circuit: LegacyCircuit | undefined = circuitConfigurations[p.slug];

    if (!circuit) {
      console.warn(`! ${p.slug}: no circuit configuration, skipped`);
      continue;
    }

    const { comps, expectedConnections } = toPracticalParts(circuit);

    // 1. Components (upsert by name)
    const defs = new Map<string, ReturnType<typeof toComponentDef>>();
    const docIds = new Map<string, string>();

    for (const c of comps) {
      if (!defs.has(c.type)) {
        const def = toComponentDef(c.type, lib[c.type]);
        const { slug: _slug, ...fields } = def;

        const doc = await Component.findOneAndUpdate(
          { name: def.name },
          fields,
          {
            upsert: true,
            new: true,
            setDefaultsOnInsert: true,
          },
        );

        defs.set(c.type, def);
        docIds.set(c.type, String(doc._id));
      }
    }

    // 2. Validate using circuit-core rules
    const config: CircuitConfig = {
      rules: { allowBranching: true },
      components: comps.map((c) => ({
        instanceKey: c.instanceKey,
        component: defs.get(c.type)!,
      })),
      connections: expectedConnections,
    };

    const issues = validateCircuitConfig(config);
    const ok = !hasErrors(issues);

    if (!ok) {
      console.error(
        `! ${p.slug}: ${issues
          .filter((i) => i.level === 'error')
          .map((i) => i.message)
          .join(' | ')}`,
      );
    }

    const board = comps.find(
      (c) => defs.get(c.type)!.category === 'Board',
    );

    // Safely handle missing or null reference diagrams
    const referenceDiagram =
      typeof circuit.referenceDiagram === 'string'
        ? circuit.referenceDiagram
        : '';

    const doc = {
      title: p.title,
      slug: p.slug,
      order,
      image: p.image,
      description: p.description,

      difficulty: p.difficulty,
      estimatedTime: p.estimatedTime,
      objective: p.description,
      workingPrinciple: p.longDescription,
      learningOutcomes: p.learningObjectives,
      requiredComponentsText: comps.map(
        (c) => defs.get(c.type)!.name,
      ),

      referenceImage: {
        url: referenceDiagram,
        mimeType: referenceDiagram ? 'image/png' : '',
        originalName: referenceDiagram
          ? path.basename(referenceDiagram)
          : '',
      },

      components: comps.map((c) => ({
        instanceKey: c.instanceKey,
        component: docIds.get(c.type),
        label: defs.get(c.type)!.name,
      })),

      expectedConnections,
      rules: { allowBranching: true },

      starterCode:
        '// TODO: add the starter sketch for this project in Admin > Project Editor\n' +
        'void setup() {\n' +
        '}\n\n' +
        'void loop() {\n' +
        '}\n',

      compilationSettings: {
        fqbn: 'arduino:avr:uno',
        boardInstanceKey: board?.instanceKey ?? '',
      },

      expectedOutput: {
        description: circuit.description,
        completionConditions: [
          {
            type: 'all-connections',
            description: 'All connections are correct',
          },
        ],
      },

      status: ok ? 'published' : 'draft',
      ...(ok ? { publishedAt: new Date() } : {}),
    };

    const saved = await Practical.findOneAndUpdate(
      { slug: p.slug },
      doc,
      {
        upsert: true,
        new: true,
        setDefaultsOnInsert: true,
      },
    );

    console.log(
      `✓ ${p.title}: ${comps.length} parts, ${
        expectedConnections.length
      } connections, ${ok ? 'published' : 'DRAFT (fix errors)'}`,
    );

    // 3. Import quiz only when the old quiz clearly belongs to this project
    const quizKey = Object.keys(QUIZ_KEY_TO_SLUG).find(
      (k) => QUIZ_KEY_TO_SLUG[k] === p.slug,
    );

    const qs = quizKey ? quizData[quizKey] : undefined;

    if (qs?.length) {
      await Quiz.findOneAndUpdate(
        { practical: saved._id },
        {
          practical: saved._id,
          marksPerQuestion: 1,
          passMarkPercent: 60,
          questions: qs.map((q) => ({
            text: q.question,
            options: q.options.map((o: string) =>
              o.replace(/^[A-D]\.\s*/, ''),
            ),
            correctIndex: q.correctAnswer,
            explanation: q.explanation ?? '',
          })),
        },
        { upsert: true },
      );

      console.log(
        `  quiz imported (${qs.length} questions) from "${quizKey}"`,
      );
    } else {
      console.log(
        '  no matching quiz in quizData.js: create one in Admin > Quiz Management',
      );
    }
  }
}

const isDirectRun =
  process.argv[1] &&
  (path.resolve(process.argv[1]) === __filename ||
    path.resolve(process.argv[1]) === path.resolve(__dirname, 'seed-legacy.ts'));

if (isDirectRun) {
  connectDb(env.MONGODB_URI)
    .then(() => seedLegacyContent())
    .then(() => disconnectDb())
    .catch((e) => {
      console.error(e);
      process.exit(1);
    });
}
