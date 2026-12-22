import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
 
vi.mock('../src/lib/api', () => ({
  api: vi.fn(),
  post: vi.fn(),
  put: vi.fn(() => Promise.resolve({})),
  errorText: (e: unknown) => (e instanceof Error ? e.message : String(e)),
}));
 
import { api, post } from '../src/lib/api';
import { useSimulator } from '../src/store/simulatorStore';
import type { StudentProject } from '../src/lib/types';
 
const pin = (id: string, type: string, x = 5, y = 5) => ({ id, name: id, type, x, y });
const comp = (name: string, category: string, pins: ReturnType<typeof pin>[]) =>
  ({ _id: name, name, category, image: '', imageWidth: 100, imageHeight: 80, pins }) as never;
 
const project: StudentProject = {
  _id: 'p1',
  title: 'Blink',
  description: '',
  referenceImage: null,
  components: [
    {
      instanceKey: 'uno',
      component: comp('Arduino UNO', 'Board', [
        pin('D13', 'digital'),
        pin('D2', 'digital'),
        pin('GND', 'ground'),
      ]),
    },
    {
      instanceKey: 'res',
      component: comp('Resistor', 'Passive', [pin('1', 'passive'), pin('2', 'passive')]),
    },
    {
      instanceKey: 'led',
      component: comp('LED', 'Output', [pin('Anode', 'passive'), pin('Cathode', 'passive')]),
    },
    {
      instanceKey: 'btn',
      component: comp('Push Button', 'Input', [pin('1', 'passive'), pin('2', 'passive')]),
    },
  ],
  programmingLanguage: 'arduino-cpp',
  starterCode: 'void setup() {}\nvoid loop() {}',
  requiredLibraries: [],
  compilationSettings: { fqbn: '', extraFlags: [], boardInstanceKey: 'uno' },
  expectedOutput: { description: '', behaviours: [], serialOutput: '', completionConditions: [] },
  simulationConfiguration: { engine: 'basic', options: {} },
  connectionCount: 3,
  status: 'published',
};
const allPlaced = project.components.map((c, i) => ({
  instanceKey: c.instanceKey,
  x: i * 150,
  y: 0,
}));
const blinkWires = [
  { from: 'uno.D13', to: 'res.1' },
  { from: 'res.2', to: 'led.Anode' },
  { from: 'led.Cathode', to: 'uno.GND' },
];
const BLINK =
  'void setup(){pinMode(13,OUTPUT);}\nvoid loop(){digitalWrite(13,HIGH);delay(500);digitalWrite(13,LOW);delay(500);}';
 
beforeEach(() => {
  vi.mocked(api).mockReset();
  vi.mocked(post).mockReset();
  useSimulator.getState().stop();
  useSimulator.setState({
    project: null,
    placed: [],
    wires: [],
    selectedPin: null,
    hintPins: [],
    wrongAttempts: 0,
    hintsUsed: 0,
    complete: false,
    satisfiedCount: 0,
    diagnostics: [],
    serial: '',
    partState: {},
    running: false,
  });
});
 
describe('loading', () => {
  it('loads the project, saved progress and falls back to the starter code', async () => {
    vi.mocked(api)
      .mockResolvedValueOnce({ practical: project })
      .mockResolvedValueOnce({
        progress: {
          placedComponents: [{ instanceKey: 'uno', x: 1, y: 2 }],
          correctConnections: [{ from: 'uno.D13', to: 'res.1' }],
          wrongAttempts: 2,
          hintsUsed: 1,
          code: '',
          compilationStatus: 'not-compiled',
          completionStatus: 'in-progress',
        },
        summary: { satisfiedCount: 1, total: 3 },
      });
    await useSimulator.getState().load('p1');
    const s = useSimulator.getState();
    expect(s.project?.title).toBe('Blink');
    expect(s.placed).toEqual([{ instanceKey: 'uno', x: 1, y: 2 }]);
    expect(s.wires).toHaveLength(1);
    expect(s.code).toBe(project.starterCode);
    expect(s.wrongAttempts).toBe(2);
  });
});
 
describe('wiring flow', () => {
  beforeEach(() => useSimulator.setState({ project, placed: allPlaced }));
 
  it('selects a pin, then deselects on a second click of the same pin', async () => {
    await useSimulator.getState().clickPin('uno.D13');
    expect(useSimulator.getState().selectedPin).toBe('uno.D13');
    await useSimulator.getState().clickPin('uno.D13');
    expect(useSimulator.getState().selectedPin).toBeNull();
  });
 
  it('rejects instantly, without calling the server, when a part is not placed', async () => {
    useSimulator.setState({ placed: allPlaced.filter((p) => p.instanceKey !== 'led') });
    await useSimulator.getState().clickPin('uno.D13');
    await useSimulator.getState().clickPin('led.Anode');
    expect(post).not.toHaveBeenCalled();
    expect(useSimulator.getState().message.kind).toBe('bad');
    expect(useSimulator.getState().wires).toEqual([]);
  });
 
  it('rejects two pins on the same part without calling the server', async () => {
    await useSimulator.getState().clickPin('uno.D13');
    await useSimulator.getState().clickPin('uno.GND');
    expect(post).not.toHaveBeenCalled();
    expect(useSimulator.getState().wires).toEqual([]);
  });
 
  it('adds the wire only after the server accepts it', async () => {
    vi.mocked(post).mockResolvedValueOnce({
      accepted: true,
      message: 'Signal to the resistor',
      summary: { satisfied: ['c1'], total: 3, complete: false },
    });
    await useSimulator.getState().clickPin('uno.D13');
    await useSimulator.getState().clickPin('res.1');
    const s = useSimulator.getState();
    expect(post).toHaveBeenCalledWith('/practicals/p1/validate-connection', {
      from: 'uno.D13',
      to: 'res.1',
    });
    expect(s.wires).toEqual([{ from: 'uno.D13', to: 'res.1' }]);
    expect(s.satisfiedCount).toBe(1);
    expect(s.message).toEqual({ kind: 'ok', text: 'Signal to the resistor' });
  });
 
  it('never draws a wire the server rejects, and keeps earlier wires', async () => {
    useSimulator.setState({ wires: [{ from: 'uno.D13', to: 'res.1' }] });
    vi.mocked(post).mockResolvedValueOnce({
      accepted: false,
      message: 'That pair is not connected in this circuit.',
      wrongAttempts: 3,
      summary: { satisfied: ['c1'], total: 3, complete: false },
    });
    await useSimulator.getState().clickPin('uno.D2');
    await useSimulator.getState().clickPin('led.Anode');
    const s = useSimulator.getState();
    expect(s.wires).toEqual([{ from: 'uno.D13', to: 'res.1' }]);
    expect(s.wrongAttempts).toBe(3);
    expect(s.message.kind).toBe('bad');
  });
 
  it('shows the hint pins and never creates the wire', async () => {
    vi.mocked(post).mockResolvedValueOnce({
      hint: {
        kind: 'connection',
        connectionId: 'c2',
        from: 'res.2',
        to: 'led.Anode',
        hint: 'Resistor to LED',
      },
    });
    await useSimulator.getState().requestHint();
    const s = useSimulator.getState();
    expect(s.hintPins).toEqual(['res.2', 'led.Anode']);
    expect(s.wires).toEqual([]);
    expect(s.hintsUsed).toBe(1);
  });
 
  it('removes wires attached to a removed part', () => {
    useSimulator.setState({ wires: blinkWires });
    useSimulator.getState().removePart('res');
    expect(useSimulator.getState().wires).toEqual([{ from: 'led.Cathode', to: 'uno.GND' }]);
  });
});
 
describe('simulation', () => {
  beforeEach(() => {
    vi.useFakeTimers();
    useSimulator.setState({
      project,
      placed: allPlaced,
      wires: [...blinkWires, { from: 'uno.D2', to: 'btn.1' }, { from: 'btn.2', to: 'uno.GND' }],
    });
  });
  afterEach(() => {
    useSimulator.getState().stop();
    vi.useRealTimers();
  });
 
  it('blinks the LED on the circuit every 500 ms', async () => {
    useSimulator.setState({ code: BLINK });
    useSimulator.getState().run();
    await vi.advanceTimersByTimeAsync(10);
    expect(useSimulator.getState().running).toBe(true);
    expect(useSimulator.getState().partState.led?.lit).toBe(true);
    await vi.advanceTimersByTimeAsync(500);
    expect(useSimulator.getState().partState.led?.lit).toBe(false);
    await vi.advanceTimersByTimeAsync(500);
    expect(useSimulator.getState().partState.led?.lit).toBe(true);
  });
 
  it('keeps the LED off when the circuit is not wired', async () => {
    useSimulator.setState({ code: BLINK, wires: [] });
    useSimulator.getState().run();
    await vi.advanceTimersByTimeAsync(600);
    expect(useSimulator.getState().partState.led?.lit).toBeFalsy();
  });
 
  it('lights the LED only while the button is held', async () => {
    useSimulator.setState({
      code: 'void setup(){pinMode(2,INPUT_PULLUP);pinMode(13,OUTPUT);}\nvoid loop(){ if(digitalRead(2)==LOW){digitalWrite(13,HIGH);}else{digitalWrite(13,LOW);} delay(50); }',
    });
    useSimulator.getState().run();
    await vi.advanceTimersByTimeAsync(120);
    expect(useSimulator.getState().partState.led?.lit).toBeFalsy();
    useSimulator.getState().pressPart('btn', true);
    await vi.advanceTimersByTimeAsync(120);
    expect(useSimulator.getState().partState.led?.lit).toBe(true);
    useSimulator.getState().pressPart('btn', false);
    await vi.advanceTimersByTimeAsync(120);
    expect(useSimulator.getState().partState.led?.lit).toBe(false);
  });
 
  it('does not freeze on the starter code (empty loop)', async () => {
    useSimulator.setState({ code: project.starterCode });
    useSimulator.getState().run();
    await vi.advanceTimersByTimeAsync(50);
    expect(useSimulator.getState().running).toBe(true);
    expect(useSimulator.getState().partState.led?.lit).toBeFalsy();
  });
 
  it('prints Serial output', async () => {
    useSimulator.setState({
      code: 'void setup(){Serial.begin(9600);Serial.println("hello");}\nvoid loop(){delay(1000);}',
    });
    useSimulator.getState().run();
    await vi.advanceTimersByTimeAsync(10);
    expect(useSimulator.getState().serial).toBe('hello\n');
  });
 
  it('does not start when the code has an error, and reports the line', () => {
    useSimulator.setState({ code: 'void setup() {\n  pinMode(13, OUTPUT)\n}\nvoid loop() {}' });
    useSimulator.getState().run();
    const s = useSimulator.getState();
    expect(s.running).toBe(false);
    expect(s.diagnostics[0].line).toBe(2);
  });
 
  it('turns everything off on Stop', async () => {
    useSimulator.setState({ code: BLINK });
    useSimulator.getState().run();
    await vi.advanceTimersByTimeAsync(10);
    useSimulator.getState().stop();
    expect(useSimulator.getState().running).toBe(false);
    expect(useSimulator.getState().partState.led?.lit).toBeFalsy();
  });
});
