
import { create } from 'zustand';
import {
  compileSketch,
  evaluateCircuit,
  precheckWire,
  runSketch,
  RuntimeError,
  type Diagnostic,
  type HintResult,
  type PinOutput,
  type Program,
  type Wire,
} from '@robolearn/circuit-core';
import { api, errorText, post, put } from '../lib/api';
import { toPracticalComponents } from '../lib/circuit';
import type { ProgressRecord, StudentProject } from '../lib/types';
import type { PartState } from '../components/PinCanvas';

export interface PlacedPart {
  instanceKey: string;
  x: number;
  y: number;
}

export interface ChatMessage {
  role: 'user' | 'assistant';
  content: string;
}

type Msg = { kind: 'info' | 'ok' | 'bad'; text: string };

interface Summary {
  satisfied: string[];
  total: number;
  complete: boolean;
}

interface SimState {
  project: StudentProject | null;
  loading: boolean;
  error: string;
  placed: PlacedPart[];
  wires: Wire[];
  selectedPin: string | null;
  hintPins: string[];
  message: Msg;
  satisfiedCount: number;
  wrongAttempts: number;
  hintsUsed: number;
  complete: boolean;
  code: string;
  diagnostics: Diagnostic[];
  compileStatus: 'idle' | 'compiling' | 'ok' | 'failed';
  running: boolean;
  serial: string;
  partState: PartState;
  chat: ChatMessage[];
  asking: boolean;

  // Auto Connect and circuit management
  autoBusy: boolean;
  autoConnect: () => Promise<void>;
  clearConnections: () => Promise<void>;
  resetCircuit: () => Promise<void>;

  load: (id: string, fallbackMeta?: any) => Promise<void>;
  placePart: (key: string, x: number, y: number) => void;
  movePart: (key: string, x: number, y: number) => void;
  removePart: (key: string) => void;
  clickPin: (ref: string) => Promise<void>;
  requestHint: () => Promise<void>;
  setCode: (code: string) => void;
  compile: () => Promise<void>;
  run: () => void;
  stop: () => void;
  resetCode: () => void;
  pressPart: (key: string, down: boolean) => void;
  ask: (question: string) => Promise<void>;
}

// Simulation internals live outside React state.
let outputs: Record<number, PinOutput> = {};
let runId = 0;
let saveTimer: ReturnType<typeof setTimeout> | undefined;

export const useSimulator = create<SimState>((set, get) => {
  const components = () =>
    toPracticalComponents(get().project?.components ?? []);

  const pressedSet = () =>
    new Set(
      Object.entries(get().partState)
        .filter(([, v]) => v.pressed)
        .map(([k]) => k),
    );

  /** Recomputes which LEDs/buzzers are on from wires and pin outputs. */
  const refresh = () => {
    const ev = evaluateCircuit(
      components(),
      get().wires,
      outputs,
      pressedSet(),
    );

    const next: PartState = {};

    for (const key of new Set([
      ...Object.keys(get().partState),
      ...Object.keys(ev.active),
    ])) {
      next[key] = {
        pressed: get().partState[key]?.pressed,
        lit: ev.active[key],
      };
    }

    set({ partState: next });
  };

  /**
   * Saves placed parts + code to the server immediately.
   * The server validates wires against the saved placed list.
   */
  const saveNow = async () => {
    clearTimeout(saveTimer);

    const { project, placed, code } = get();

    if (!project) return;

    try {
      await put(`/practicals/${project._id}/progress`, {
        placedComponents: placed,
        code,
      });
    } catch {
      // The server will report any validation problem.
    }
  };

  const scheduleSave = () => {
    clearTimeout(saveTimer);
    saveTimer = setTimeout(() => void saveNow(), 800);
  };

  const applySummary = (s: Summary) =>
    set({
      satisfiedCount: s.satisfied.length,
      complete: s.complete,
    });

  return {
    project: null,
    loading: false,
    error: '',
    placed: [],
    wires: [],
    selectedPin: null,
    hintPins: [],

    message: {
      kind: 'info',
      text: 'Drag parts from the left onto the workspace, then click one pin and another to join them.',
    },

    satisfiedCount: 0,
    wrongAttempts: 0,
    hintsUsed: 0,
    complete: false,
    code: '',
    diagnostics: [],
    compileStatus: 'idle',
    running: false,
    serial: '',
    partState: {},

    chat: [
      {
        role: 'assistant',
        content:
          'Hi! Ask me about the parts, a rejected wire or a compiler message. I give hints, but you build the circuit.',
      },
    ],

    asking: false,

    // Prevent repeated Auto Connect requests.
    autoBusy: false,

    load: async (id, fallbackMeta?: any) => {
      get().stop();
      outputs = {};

      set({
        loading: true,
        error: '',
        project: null,
        autoBusy: false,
      });

      try {
        const [
          { practical },
          { progress, summary },
        ] = await Promise.all([
          api<{ practical: StudentProject }>(`/practicals/${id}`),
          api<{
            progress: ProgressRecord;
            summary: { satisfiedCount: number; total: number };
          }>(`/practicals/${id}/progress`),
        ]);

        set({
          project: practical,
          loading: false,
          placed: progress.placedComponents.map((p) => ({ ...p })),
          wires: progress.correctConnections.map((w) => ({
            from: w.from,
            to: w.to,
          })),
          code: progress.code || practical.starterCode,
          wrongAttempts: progress.wrongAttempts,
          hintsUsed: progress.hintsUsed,
          satisfiedCount: summary.satisfiedCount,
          complete: progress.completionStatus === 'completed',
          diagnostics: [],
          compileStatus:
            progress.compilationStatus === 'success' ? 'ok' : 'idle',
          serial: '',
          partState: {},
          selectedPin: null,
          hintPins: [],
        });

        void summary.total;
      } catch (e) {
        set({
          loading: false,
          error: errorText(e),
        });
      }
    },

    placePart: (key, x, y) => {
      const { project, placed } = get();

      if (!project?.components.some((c) => c.instanceKey === key)) return;

      const next = placed.some((p) => p.instanceKey === key)
        ? placed.map((p) =>
            p.instanceKey === key ? { ...p, x, y } : p,
          )
        : [...placed, { instanceKey: key, x, y }];

      set({ placed: next });
      scheduleSave();
    },

    movePart: (key, x, y) => {
      set({
        placed: get().placed.map((p) =>
          p.instanceKey === key ? { ...p, x, y } : p,
        ),
      });

      scheduleSave();
    },

    removePart: (key) => {
      const touches = (ref: string) => ref.startsWith(key + '.');

      set({
        placed: get().placed.filter((p) => p.instanceKey !== key),
        wires: get().wires.filter(
          (w) => !touches(w.from) && !touches(w.to),
        ),
        selectedPin: null,
        hintPins: [],
      });

      if (get().running) refresh();

      scheduleSave();
    },

    clickPin: async (ref) => {
      const { selectedPin, project } = get();

      if (!project) return;

      if (!selectedPin) {
        set({
          selectedPin: ref,
          message: {
            kind: 'info',
            text: `Selected ${ref}. Now click the pin to connect it to.`,
          },
        });
        return;
      }

      if (selectedPin === ref) {
        set({
          selectedPin: null,
          message: {
            kind: 'info',
            text: 'Selection cleared.',
          },
        });
        return;
      }

      const attempt = {
        from: selectedPin,
        to: ref,
      };

      set({ selectedPin: null });

      // Instant checks that need no server response.
      const early = precheckWire(
        components(),
        get().wires,
        attempt,
        get().placed.map((p) => p.instanceKey),
      );

      if (early) {
        set({
          message: {
            kind: 'bad',
            text: early.message,
          },
        });
        return;
      }

      set({
        message: {
          kind: 'info',
          text: 'Checking the connection...',
        },
      });

      await saveNow();

      try {
        const r = await post<{
          accepted: boolean;
          message: string;
          wrongAttempts?: number;
          summary: Summary;
        }>(
          `/practicals/${project._id}/validate-connection`,
          attempt,
        );

        if (r.accepted) {
          set({
            wires: [...get().wires, attempt],
            hintPins: [],
            message: {
              kind: 'ok',
              text: r.message || 'Correct connection!',
            },
          });

          if (get().running) refresh();
        } else {
          set({
            wrongAttempts: r.wrongAttempts ?? get().wrongAttempts,
            message: {
              kind: 'bad',
              text: r.message,
            },
          });
        }

        applySummary(r.summary);

        if (r.summary.complete) {
          set({
            message: {
              kind: 'ok',
              text: 'All connections are correct. Now write the code and press Run.',
            },
          });
        }
      } catch (e) {
        set({
          message: {
            kind: 'bad',
            text: errorText(e),
          },
        });
      }
    },

    requestHint: async () => {
      const { project } = get();

      if (!project) return;

      await saveNow();

      try {
        const { hint } = await post<{ hint: HintResult }>(
          `/practicals/${project._id}/hint`,
        );

        if (hint.kind === 'connection') {
          set({
            hintPins: [hint.from, hint.to],
            hintsUsed: get().hintsUsed + 1,
            message: {
              kind: 'info',
              text: `Hint: join ${hint.from} (from) to ${hint.to} (to). ${hint.hint}`,
            },
          });
        } else if (hint.kind === 'place-components') {
          set({
            hintPins: [],
            message: {
              kind: 'info',
              text: `Place these parts first: ${hint.missing.join(', ')}.`,
            },
          });
        } else {
          set({
            hintPins: [],
            message: {
              kind: 'ok',
              text: 'The circuit is complete. No hint needed.',
            },
          });
        }
      } catch (e) {
        set({
          message: {
            kind: 'bad',
            text: errorText(e),
          },
        });
      }
    },

    setCode: (code) => {
      set({ code });
      scheduleSave();
    },

    compile: async () => {
      const { project, code } = get();

      if (!project) return;

      set({ compileStatus: 'compiling' });

      try {
        const r = await post<{
          ok: boolean;
          diagnostics: Diagnostic[];
        }>(
          `/practicals/${project._id}/compile`,
          { code },
        );

        set({
          diagnostics: r.diagnostics,
          compileStatus: r.ok ? 'ok' : 'failed',
        });
      } catch (e) {
        set({
          compileStatus: 'failed',
          diagnostics: [
            {
              line: 1,
              column: 1,
              severity: 'error',
              message: errorText(e),
            },
          ],
        });
      }
    },

    run: () => {
      get().stop();

      const result = compileSketch(get().code);

      if (!result.ok || !result.program) {
        set({
          diagnostics: result.diagnostics,
          compileStatus: 'failed',
        });
        return;
      }

      const program: Program = result.program;
      const id = ++runId;
      const started = Date.now();

      outputs = {};

      set({
        running: true,
        serial: '',
        diagnostics: [],
        compileStatus: 'ok',
      });

      const io = {
        pinMode: (p: number, m: number) => {
          outputs[p] = {
            mode: m === 2 ? 'pullup' : m === 1 ? 'output' : 'input',
            value: outputs[p]?.value ?? 0,
          };

          refresh();
        },

        digitalWrite: (p: number, v: number) => {
          outputs[p] = {
            mode: outputs[p]?.mode ?? 'output',
            value: v ? 1 : 0,
          };

          refresh();
        },

        digitalRead: (p: number) =>
          evaluateCircuit(
            components(),
            get().wires,
            outputs,
            pressedSet(),
          ).readPin(p),

        analogRead: () => 0,

        analogWrite: (p: number, v: number) => {
          outputs[p] = {
            mode: 'output',
            value: v > 127 ? 1 : 0,
          };

          refresh();
        },

        millis: () => Date.now() - started,

        serial: (t: string) =>
          set({
            serial: (get().serial + t).slice(-4000),
          }),
      };

      void (async () => {
        const gen = runSketch(program, io);

        try {
          while (runId === id) {
            const r = gen.next();

            if (r.done) break;

            await new Promise((res) =>
              setTimeout(res, Math.max(1, r.value)),
            );
          }
        } catch (e) {
          if (runId === id) {
            const line =
              e instanceof RuntimeError ? e.line : 0;

            set({
              diagnostics: [
                {
                  line: line || 1,
                  column: 1,
                  severity: 'error',
                  message: (e as Error).message,
                },
              ],
            });
          }
        } finally {
          if (runId === id) {
            set({ running: false });
          }
        }
      })();
    },

    stop: () => {
      runId++;
      outputs = {};

      if (
        get().running ||
        Object.values(get().partState).some((s) => s.lit)
      ) {
        set({ running: false });
        refresh();
      }
    },

    resetCode: () => {
      get().stop();

      set({
        code: get().project?.starterCode ?? '',
        diagnostics: [],
        compileStatus: 'idle',
      });

      scheduleSave();
    },

    pressPart: (key, down) => {
      set({
        partState: {
          ...get().partState,
          [key]: {
            ...get().partState[key],
            pressed: down,
          },
        },
      });

      refresh();
    },

    // AUTO CONNECT:
    // The server adds the project's correct connections through
    // the normal circuit validation rules.
    autoConnect: async () => {
      const { project } = get();

      if (!project || get().autoBusy) return;

      set({
        autoBusy: true,
        message: {
          kind: 'info',
          text: 'Auto Connect is wiring the circuit...',
        },
      });

      await saveNow();

      try {
        const r = await post<{
          added: Wire[];
          message: string;
          summary: Summary;
        }>(
          `/practicals/${project._id}/auto-connect`,
        );

        const have = get().wires;

        const same = (a: Wire, b: Wire) =>
          (a.from === b.from && a.to === b.to) ||
          (a.from === b.to && a.to === b.from);

        const merged = [
          ...have,
          ...r.added.filter(
            (w) => !have.some((h) => same(h, w)),
          ),
        ];

        set({
          wires: merged,
          selectedPin: null,
          hintPins: [],
        });

        applySummary(r.summary);

        set({
          message: {
            kind: 'ok',
            text: r.summary.complete
              ? `${r.message} All connections are correct. Now compile and run.`
              : r.message,
          },
        });

        if (get().running) refresh();
      } catch (e) {
        set({
          message: {
            kind: 'bad',
            text: errorText(e),
          },
        });
      } finally {
        set({ autoBusy: false });
      }
    },

    // CLEAR CONNECTIONS:
    // Removes wires but keeps placed components and code.
    clearConnections: async () => {
      const { project } = get();

      if (!project) return;

      try {
        await post(
          `/practicals/${project._id}/clear-connections`,
        );

        set({
          wires: [],
          satisfiedCount: 0,
          complete: false,
          selectedPin: null,
          hintPins: [],
          message: {
            kind: 'info',
            text: 'All wires removed. Placed parts and code were kept.',
          },
        });

        if (get().running) refresh();
      } catch (e) {
        set({
          message: {
            kind: 'bad',
            text: errorText(e),
          },
        });
      }
    },

    // RESET CIRCUIT:
    // Removes all placed parts and wires.
    resetCircuit: async () => {
      const { project } = get();

      if (!project) return;

      get().stop();
      clearTimeout(saveTimer);

      try {
        await post(
          `/practicals/${project._id}/reset-circuit`,
        );

        set({
          placed: [],
          wires: [],
          satisfiedCount: 0,
          complete: false,
          selectedPin: null,
          hintPins: [],
          partState: {},
          compileStatus: 'idle',
          message: {
            kind: 'info',
            text: 'Circuit reset. Drag parts from the left to start again.',
          },
        });
      } catch (e) {
        set({
          message: {
            kind: 'bad',
            text: errorText(e),
          },
        });
      }
    },

    ask: async (question) => {
      const { project, diagnostics, chat } = get();

      if (!project || get().asking) return;

      const history = chat.slice(1).slice(-6);

      set({
        chat: [...chat, { role: 'user', content: question }],
        asking: true,
      });

      try {
        const r = await post<{ reply: string }>(
          `/practicals/${project._id}/assistant`,
          {
            question,
            diagnostics,
            history,
          },
        );

        set({
          chat: [
            ...get().chat,
            { role: 'assistant', content: r.reply },
          ],
          asking: false,
        });
      } catch (e) {
        set({
          chat: [
            ...get().chat,
            {
              role: 'assistant',
              content: `Sorry, I could not answer: ${errorText(e)}`,
            },
          ],
          asking: false,
        });
      }
    },
  };
});

