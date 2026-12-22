import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import request from 'supertest';
import bcrypt from 'bcryptjs';
import mongoose from 'mongoose';
import fs from 'node:fs';
import { createApp } from '../src/app.js';
import { connectDb, disconnectDb } from '../src/config/db.js';
import { env, uploadRoot } from '../src/config/env.js';
import { User } from '../src/models/User.js';

const app = createApp();
let adminToken = '';
let studentToken = '';
const ids: Record<string, string> = {};
let practicalId = '';

const auth = (t: string) => ({ Authorization: `Bearer ${t}` });
const pin = (id: string, type: string, x: number, y: number) => ({ id, name: id, type, x, y });

// 1x1 PNG
const PNG = Buffer.from(
  'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNkYPhfDwAChwGA60e6kgAAAABJRU5ErkJggg==',
  'base64',
);

beforeAll(async () => {
  await connectDb(env.MONGODB_URI);
  await mongoose.connection.dropDatabase();
  await User.create({
    name: 'Admin',
    email: 'admin@test.dev',
    role: 'admin',
    passwordHash: await bcrypt.hash('AdminPass123', 4),
  });
});
afterAll(async () => {
  await mongoose.connection.dropDatabase();
  await disconnectDb();
  fs.rmSync(uploadRoot, { recursive: true, force: true });
});

describe('health and auth', () => {
  it('reports the database as connected', async () => {
    const r = await request(app).get('/api/health');
    expect(r.status).toBe(200);
    expect(r.body).toEqual({ status: 'ok', database: 'connected' });
  });
  it('registers a student and never creates an admin through public signup', async () => {
    const r = await request(app)
      .post('/api/auth/register')
      .send({ name: 'Sam', email: 'Sam@Test.dev', password: 'password123', role: 'admin' });
    expect(r.status).toBe(201);
    expect(r.body.user.role).toBe('student');
    expect(r.body.user.email).toBe('sam@test.dev');
    studentToken = r.body.token;
  });
  it('rejects duplicate email, weak password and bad login', async () => {
    expect(
      (
        await request(app)
          .post('/api/auth/register')
          .send({ name: 'S', email: 'sam@test.dev', password: 'password123' })
      ).status,
    ).toBe(409);
    expect(
      (
        await request(app)
          .post('/api/auth/register')
          .send({ name: 'S', email: 'x@test.dev', password: 'short' })
      ).status,
    ).toBe(400);
    expect(
      (
        await request(app)
          .post('/api/auth/login')
          .send({ email: 'sam@test.dev', password: 'wrongpass1' })
      ).status,
    ).toBe(401);
  });
  it('logs in an admin and returns /me', async () => {
    const r = await request(app)
      .post('/api/auth/login')
      .send({ email: 'admin@test.dev', password: 'AdminPass123', role: 'admin' });
    expect(r.status).toBe(200);
    adminToken = r.body.token;
    const me = await request(app).get('/api/auth/me').set(auth(adminToken));
    expect(me.body.user.role).toBe('admin');
  });
  it('enforces role selection when role is provided at login', async () => {
    const studentAsAdmin = await request(app)
      .post('/api/auth/login')
      .send({ email: 'sam@test.dev', password: 'password123', role: 'admin' });
    expect(studentAsAdmin.status).toBe(403);
    const adminAsStudent = await request(app)
      .post('/api/auth/login')
      .send({ email: 'admin@test.dev', password: 'AdminPass123', role: 'student' });
    expect(adminAsStudent.status).toBe(403);
    const studentOk = await request(app)
      .post('/api/auth/login')
      .send({ email: 'sam@test.dev', password: 'password123', role: 'student' });
    expect(studentOk.status).toBe(200);
    expect(studentOk.body.user.role).toBe('student');
  });
  it('requires a valid token', async () => {
    expect((await request(app).get('/api/components')).status).toBe(401);
    expect((await request(app).get('/api/components').set(auth('garbage'))).status).toBe(401);
  });
});

describe('components', () => {
  const uno = {
    name: 'Arduino UNO',
    category: 'Board',
    imageWidth: 300,
    imageHeight: 200,
    pins: [pin('D13', 'digital', 10, 10), pin('GND', 'ground', 20, 10)],
  };
  const led = {
    name: 'LED',
    category: 'Output',
    pins: [pin('Anode', 'passive', 10, 10), pin('Cathode', 'passive', 20, 10)],
  };
  const res = {
    name: 'Resistor',
    category: 'Passive',
    pins: [pin('1', 'passive', 5, 5), pin('2', 'passive', 15, 5)],
  };

  it('blocks students from creating components', async () => {
    expect(
      (await request(app).post('/api/components').set(auth(studentToken)).send(led)).status,
    ).toBe(403);
  });
  it('lets an admin create components, including the board', async () => {
    for (const [k, body] of [
      ['uno', uno],
      ['led', led],
      ['res', res],
    ] as const) {
      const r = await request(app).post('/api/components').set(auth(adminToken)).send(body);
      expect(r.status).toBe(201);
      ids[k] = r.body.component._id;
    }
  });
  it('validates input with Zod', async () => {
    const dup = await request(app)
      .post('/api/components')
      .set(auth(adminToken))
      .send({ ...led, pins: [pin('A', 'passive', 1, 1), pin('A', 'passive', 2, 2)] });
    expect(dup.status).toBe(400);
    expect(dup.body.error).toBe('Validation failed');
    const dot = await request(app)
      .post('/api/components')
      .set(auth(adminToken))
      .send({ ...led, pins: [pin('a.b', 'passive', 1, 1)] });
    expect(dot.status).toBe(400);
    const out = await request(app)
      .post('/api/components')
      .set(auth(adminToken))
      .send({ ...led, pins: [pin('A', 'passive', 999, 1)] });
    expect(out.status).toBe(400);
  });
  it('lists, filters, updates', async () => {
    const list = await request(app).get('/api/components?category=Board').set(auth(studentToken));
    expect(list.body.components).toHaveLength(1);
    const upd = await request(app)
      .put(`/api/components/${ids.led}`)
      .set(auth(adminToken))
      .send({ ...led, name: 'LED (red)' });
    expect(upd.body.component.name).toBe('LED (red)');
  });
  it('returns 400 for a malformed id and 404 for a missing one', async () => {
    expect((await request(app).get('/api/components/not-an-id').set(auth(adminToken))).status).toBe(
      400,
    );
    expect(
      (await request(app).get('/api/components/aaaaaaaaaaaaaaaaaaaaaaaa').set(auth(adminToken)))
        .status,
    ).toBe(404);
  });
});

describe('uploads', () => {
  it('accepts a real PNG from an admin and serves it', async () => {
    const r = await request(app)
      .post('/api/uploads/reference-image')
      .set(auth(adminToken))
      .attach('file', PNG, { filename: 'ref.png', contentType: 'image/png' });
    expect(r.status).toBe(201);
    expect(r.body.url).toMatch(/^\/uploads\/reference\/.+\.png$/);
    const get = await request(app).get(r.body.url);
    expect(get.status).toBe(200);
    expect(get.headers['content-security-policy']).toContain('sandbox');
  });
  it('rejects students, wrong types, fake content and unsafe SVG', async () => {
    const attach = (
      token: string,
      buf: Buffer,
      name: string,
      type: string,
      path = '/api/uploads/reference-image',
    ) =>
      request(app)
        .post(path)
        .set(auth(token))
        .attach('file', buf, { filename: name, contentType: type });
    expect((await attach(studentToken, PNG, 'a.png', 'image/png')).status).toBe(403);
    expect(
      (await attach(adminToken, Buffer.from('MZ'), 'a.exe', 'application/x-msdownload')).status,
    ).toBe(400);
    expect(
      (await attach(adminToken, Buffer.from('not really a png'), 'a.png', 'image/png')).status,
    ).toBe(400);
    expect(
      (
        await attach(
          adminToken,
          Buffer.from('<svg xmlns="http://www.w3.org/2000/svg"><script>alert(1)</script></svg>'),
          'a.svg',
          'image/svg+xml',
        )
      ).status,
    ).toBe(400);
    expect(
      (
        await attach(
          adminToken,
          Buffer.from('%PDF-1.4 test'),
          'a.pdf',
          'application/pdf',
          '/api/uploads/component-image',
        )
      ).status,
    ).toBe(400);
    expect(
      (
        await attach(
          adminToken,
          Buffer.from('<svg xmlns="http://www.w3.org/2000/svg"><rect/></svg>'),
          'ok.svg',
          'image/svg+xml',
        )
      ).status,
    ).toBe(201);
    expect(
      (await attach(adminToken, Buffer.from('%PDF-1.4 test'), 'ok.pdf', 'application/pdf')).status,
    ).toBe(201);
  });
});

describe('practical lifecycle', () => {
  const body = () => ({
    title: 'Blink an LED',
    description: 'Turn an LED on and off.',
    components: [
      { instanceKey: 'uno', componentId: ids.uno },
      { instanceKey: 'led', componentId: ids.led },
      { instanceKey: 'resistor', componentId: ids.res },
    ],
    expectedConnections: [
      { from: 'uno.D13', to: 'led.Anode', hint: 'Signal to the LED', net: 'SIG' },
      { from: 'led.Cathode', to: 'resistor.1', hint: 'LED to resistor', net: 'N2' },
      { from: 'resistor.2', to: 'uno.GND', hint: 'Resistor to ground', net: 'GND' },
    ],
    starterCode: 'void setup() {}\nvoid loop() {}',
    solutionCode: 'SECRET SOLUTION',
    expectedOutput: { description: 'LED blinks' },
  });

  it('creates a draft (students cannot)', async () => {
    expect(
      (await request(app).post('/api/practicals').set(auth(studentToken)).send(body())).status,
    ).toBe(403);
    const r = await request(app).post('/api/practicals').set(auth(adminToken)).send(body());
    expect(r.status).toBe(201);
    expect(r.body.practical.status).toBe('draft');
    expect(r.body.practical.expectedConnections.map((c: { id: string }) => c.id)).toEqual([
      'c1',
      'c2',
      'c3',
    ]);
    practicalId = r.body.practical._id;
  });
  it('rejects unknown components and duplicate instance keys', async () => {
    const b = body();
    b.components[0].componentId = 'aaaaaaaaaaaaaaaaaaaaaaaa';
    expect((await request(app).post('/api/practicals').set(auth(adminToken)).send(b)).status).toBe(
      400,
    );
    const b2 = body();
    b2.components[1].instanceKey = 'uno';
    expect((await request(app).post('/api/practicals').set(auth(adminToken)).send(b2)).status).toBe(
      400,
    );
  });
  it('hides drafts from students', async () => {
    expect(
      (await request(app).get('/api/practicals').set(auth(studentToken))).body.practicals,
    ).toHaveLength(0);
    expect(
      (await request(app).get(`/api/practicals/${practicalId}`).set(auth(studentToken))).status,
    ).toBe(404);
  });
  it('refuses to publish an invalid configuration', async () => {
    const bad = body();
    bad.expectedConnections.push({ from: 'uno.NOPE', to: 'led.Anode', hint: '', net: '' });
    const draft = await request(app).post('/api/practicals').set(auth(adminToken)).send(bad);
    const r = await request(app)
      .post(`/api/practicals/${draft.body.practical._id}/publish`)
      .set(auth(adminToken));
    expect(r.status).toBe(422);
    expect(r.body.issues.some((i: { code: string }) => i.code === 'UNKNOWN_PIN')).toBe(true);
  });
  it('validates and publishes a good configuration', async () => {
    const v = await request(app)
      .post(`/api/practicals/${practicalId}/validate-config`)
      .set(auth(adminToken));
    expect(v.body.valid).toBe(true);
    const p = await request(app)
      .post(`/api/practicals/${practicalId}/publish`)
      .set(auth(adminToken));
    expect(p.status).toBe(200);
    expect(p.body.status).toBe('published');
  });
  it('shows students the project without the answer', async () => {
    const list = await request(app).get('/api/practicals').set(auth(studentToken));
    expect(list.body.practicals).toHaveLength(1);
    const r = await request(app).get(`/api/practicals/${practicalId}`).set(auth(studentToken));
    expect(r.status).toBe(200);
    expect(r.body.practical.components).toHaveLength(3);
    expect(r.body.practical.components[0].component.pins.length).toBeGreaterThan(0);
    expect(r.body.practical.starterCode).toContain('setup');
    expect(r.body.practical.connectionCount).toBe(3);
    expect(r.body.practical.expectedConnections).toBeUndefined();
    expect(JSON.stringify(r.body)).not.toContain('SECRET SOLUTION');
  });
  it('blocks deleting a component that is in use', async () => {
    expect(
      (await request(app).delete(`/api/components/${ids.led}`).set(auth(adminToken))).status,
    ).toBe(409);
  });
});

describe('student connection validation, hints and progress', () => {
  const url = (s: string) => `/api/practicals/${practicalId}/${s}`;
  const connect = (from: string, to: string) =>
    request(app).post(url('validate-connection')).set(auth(studentToken)).send({ from, to });

  it('rejects connections before the components are placed', async () => {
    const r = await connect('uno.D13', 'led.Anode');
    expect(r.body.accepted).toBe(false);
    expect(r.body.code).toBe('COMPONENT_NOT_PLACED');
  });
  it('saves placed components', async () => {
    const r = await request(app)
      .put(url('progress'))
      .set(auth(studentToken))
      .send({
        placedComponents: [
          { instanceKey: 'uno', x: 10, y: 10 },
          { instanceKey: 'led', x: 200, y: 50 },
          { instanceKey: 'resistor', x: 200, y: 150 },
        ],
        code: 'void setup() {}',
      });
    expect(r.status).toBe(200);
    expect(r.body.progress.completionStatus).toBe('in-progress');
    expect(
      (
        await request(app)
          .put(url('progress'))
          .set(auth(studentToken))
          .send({ placedComponents: [{ instanceKey: 'ghost', x: 0, y: 0 }] })
      ).status,
    ).toBe(400);
  });
  it('accepts a correct wire and stores it', async () => {
    const r = await connect('uno.D13', 'led.Anode');
    expect(r.body).toMatchObject({ accepted: true, kind: 'exact', connectionId: 'c1' });
    expect(r.body.summary.satisfied).toEqual(['c1']);
  });
  it('rejects a wrong wire, never stores it, and counts the attempt', async () => {
    const r = await connect('uno.D13', 'led.Cathode');
    expect(r.body).toMatchObject({ accepted: false, code: 'WRONG_CONNECTION' });
    const p = await request(app).get(url('progress')).set(auth(studentToken));
    expect(p.body.progress.correctConnections).toHaveLength(1);
    expect(p.body.progress.wrongAttempts).toBe(1);
  });
  it('rejects a duplicate wire', async () => {
    expect((await connect('led.Anode', 'uno.D13')).body.code).toBe('DUPLICATE');
  });
  it('gives the next hint and counts it', async () => {
    const r = await request(app).post(url('hint')).set(auth(studentToken));
    expect(r.body.hint).toMatchObject({
      kind: 'connection',
      connectionId: 'c2',
      from: 'led.Cathode',
      to: 'resistor.1',
    });
    const p = await request(app).get(url('progress')).set(auth(studentToken));
    expect(p.body.progress.hintsUsed).toBe(1);
    expect(p.body.progress.correctConnections).toHaveLength(1); // hint never creates the wire
  });
  it('completes the practical', async () => {
    await connect('led.Cathode', 'resistor.1');
    const last = await connect('resistor.2', 'uno.GND');
    expect(last.body.summary.complete).toBe(true);
    const p = await request(app).get(url('progress')).set(auth(studentToken));
    expect(p.body.progress.completionStatus).toBe('completed');
    expect((await request(app).post(url('hint')).set(auth(studentToken))).body.hint).toEqual({
      kind: 'complete',
    });
  });
  it('removes wires when a component is taken off the workspace', async () => {
    const r = await request(app)
      .put(url('progress'))
      .set(auth(studentToken))
      .send({
        placedComponents: [
          { instanceKey: 'uno', x: 0, y: 0 },
          { instanceKey: 'resistor', x: 1, y: 1 },
        ],
      });
    expect(r.body.progress.correctConnections).toHaveLength(1);
    expect(r.body.progress.correctConnections[0].from).toBe('resistor.2');
    expect(r.body.progress.completionStatus).toBe('in-progress');
  });
  it('only lets admins dry-run, without saving anything', async () => {
    const bad = await request(app)
      .post(url('validate-connection'))
      .set(auth(studentToken))
      .send({ from: 'uno.D13', to: 'led.Anode', dryRun: true });
    expect(bad.status).toBe(403);
    const ok = await request(app)
      .post(url('validate-connection'))
      .set(auth(adminToken))
      .send({
        from: 'uno.D13',
        to: 'led.Anode',
        dryRun: true,
        existingWires: [],
        placedComponents: ['uno', 'led'],
      });
    expect(ok.body.accepted).toBe(true);
    const p = await request(app).get(url('progress')).set(auth(studentToken));
    expect(p.body.progress.correctConnections).toHaveLength(1);
  });
});

describe('errors', () => {
  it('returns JSON 404 and 400 for bad JSON', async () => {
    expect((await request(app).get('/api/nope')).status).toBe(404);
    const r = await request(app)
      .post('/api/auth/login')
      .set('Content-Type', 'application/json')
      .send('{bad');
    expect(r.status).toBe(400);
  });
});
