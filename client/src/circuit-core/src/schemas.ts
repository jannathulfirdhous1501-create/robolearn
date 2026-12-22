import { z } from 'zod';
import { PIN_TYPES } from './types.js';

export const PIN_ID_RE = /^[A-Za-z0-9_+-]{1,40}$/;
export const INSTANCE_KEY_RE = /^[a-z][A-Za-z0-9_]{0,29}$/;
export const PIN_REF_RE = /^[a-z][A-Za-z0-9_]{0,29}\.[A-Za-z0-9_+-]{1,40}$/;

export const pinTypeSchema = z.enum(PIN_TYPES);

export const pinSchema = z.object({
  id: z.string().regex(PIN_ID_RE, 'Pin id may only contain letters, digits, _, + and - (no dots).'),
  name: z.string().trim().min(1).max(60),
  type: pinTypeSchema,
  x: z.number().min(0),
  y: z.number().min(0),
  side: z.enum(['top', 'right', 'bottom', 'left']).optional(),
  electrical: z
    .object({ voltage: z.number().optional(), maxCurrentMa: z.number().positive().optional() })
    .optional(),
});

export const componentInputSchema = z
  .object({
    name: z.string().trim().min(1).max(80),
    category: z.string().trim().min(1).max(40),
    image: z.string().max(500).default(''),
    imageWidth: z.number().positive().max(5000).default(100),
    imageHeight: z.number().positive().max(5000).default(100),
    pins: z.array(pinSchema).min(1).max(300),
    electrical: z
      .object({
        nominalVoltage: z.number().optional(),
        maxCurrentMa: z.number().positive().optional(),
        polarized: z.boolean().optional(),
        internalNets: z.array(z.array(z.string().regex(PIN_ID_RE)).min(2)).default([]),
      })
      .default({ internalNets: [] }),
  })
  .superRefine((c, ctx) => {
    const ids = new Set<string>();
    c.pins.forEach((p, i) => {
      if (ids.has(p.id))
        ctx.addIssue({
          code: 'custom',
          path: ['pins', i, 'id'],
          message: `Duplicate pin id "${p.id}".`,
        });
      ids.add(p.id);
      if (p.x > c.imageWidth || p.y > c.imageHeight) {
        ctx.addIssue({
          code: 'custom',
          path: ['pins', i],
          message: `Pin "${p.id}" lies outside the component image.`,
        });
      }
    });
    c.electrical.internalNets.forEach((group, gi) =>
      group.forEach((id) => {
        if (!ids.has(id)) {
          ctx.addIssue({
            code: 'custom',
            path: ['electrical', 'internalNets', gi],
            message: `Unknown pin "${id}".`,
          });
        }
      }),
    );
  });
export type ComponentInput = z.infer<typeof componentInputSchema>;

export const expectedConnectionSchema = z.object({
  id: z
    .string()
    .regex(/^[A-Za-z0-9_-]{1,40}$/)
    .optional(),
  from: z.string().regex(PIN_REF_RE, 'Use "<instance>.<pin>", e.g. uno.D13'),
  to: z.string().regex(PIN_REF_RE, 'Use "<instance>.<pin>", e.g. led.Anode'),
  hint: z.string().max(500).default(''),
  net: z.string().max(60).default(''),
  allowBranches: z.boolean().default(true),
});

export const practicalComponentRefSchema = z.object({
  instanceKey: z
    .string()
    .regex(INSTANCE_KEY_RE, 'Start with a lowercase letter; letters, digits and _ only.'),
  componentId: z.string().regex(/^[a-f0-9]{24}$/i, 'Invalid component id'),
  label: z.string().max(60).optional(),
});

export const referenceImageSchema = z.object({
  url: z.string().max(500),
  mimeType: z.enum(['image/png', 'image/jpeg', 'image/svg+xml', 'application/pdf']),
  originalName: z.string().max(200).default(''),
});

export const expectedOutputSchema = z.object({
  description: z.string().max(2000).default(''),
  behaviours: z
    .array(z.object({ componentKey: z.string().max(30), description: z.string().max(500) }))
    .default([]),
  serialOutput: z.string().max(2000).default(''),
  completionConditions: z
    .array(
      z.object({
        type: z.enum(['all-connections', 'code-compiles']),
        description: z.string().max(300).default(''),
      }),
    )
    .default([{ type: 'all-connections', description: 'All connections are correct' }]),
});

export const practicalInputSchema = z.object({
  title: z.string().trim().min(1).max(120),
  description: z.string().max(5000).default(''),
  referenceImage: referenceImageSchema.nullable().default(null),
  components: z.array(practicalComponentRefSchema).max(60).default([]),
  expectedConnections: z.array(expectedConnectionSchema).max(500).default([]),
  rules: z.object({ allowBranching: z.boolean().default(true) }).default({ allowBranching: true }),
  programmingLanguage: z.enum(['arduino-cpp', 'micropython']).default('arduino-cpp'),
  starterCode: z.string().max(100_000).default(''),
  solutionCode: z.string().max(100_000).default(''),
  requiredLibraries: z.array(z.string().max(100)).max(50).default([]),
  compilationSettings: z
    .object({
      fqbn: z.string().max(100).default(''),
      extraFlags: z.array(z.string().max(100)).max(30).default([]),
      /** Instance key of the board component in this practical (no separate board field). */
      boardInstanceKey: z.string().max(30).default(''),
    })
    .default({ fqbn: '', extraFlags: [], boardInstanceKey: '' }),
  expectedOutput: expectedOutputSchema.default({
    description: '',
    behaviours: [],
    serialOutput: '',
    completionConditions: [{ type: 'all-connections', description: 'All connections are correct' }],
  }),
  simulationConfiguration: z
    .object({
      engine: z.enum(['none', 'basic', 'avr8js']).default('none'),
      options: z.record(z.string(), z.unknown()).default({}),
    })
    .default({ engine: 'none', options: {} }),
});
export type PracticalInput = z.infer<typeof practicalInputSchema>;

export const connectionAttemptSchema = z.object({
  from: z.string().regex(PIN_REF_RE),
  to: z.string().regex(PIN_REF_RE),
  /** Admin preview only: nothing is stored. */
  dryRun: z.boolean().optional(),
  existingWires: z
    .array(z.object({ from: z.string(), to: z.string() }))
    .max(1000)
    .optional(),
  placedComponents: z.array(z.string()).max(100).optional(),
});
