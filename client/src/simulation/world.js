// ============================================================
// RoboLearn simulation - top-down world (units are centimetres)
// ============================================================

export const ARENA = { w: 240, h: 160 };
export const ROBOT_RADIUS = 9;
export const WHEEL_BASE = 12;
const SENSOR_AHEAD = 8;
const IR_SPACING = 2.8;
const LINE_HALF_WIDTH = 1.6;

function roundedLoop(left, top, right, bottom, r, step = 3) {
  const pts = [];
  const arc = (cx, cy, a0, a1) => {
    const n = Math.max(4, Math.round((Math.abs(a1 - a0) * r) / step));
    for (let i = 0; i <= n; i += 1) {
      const a = a0 + ((a1 - a0) * i) / n;
      pts.push({ x: cx + r * Math.cos(a), y: cy + r * Math.sin(a) });
    }
  };
  const line = (x0, y0, x1, y1) => {
    const n = Math.max(1, Math.round(Math.hypot(x1 - x0, y1 - y0) / step));
    for (let i = 0; i < n; i += 1) pts.push({ x: x0 + ((x1 - x0) * i) / n, y: y0 + ((y1 - y0) * i) / n });
  };
  line(left + r, top, right - r, top);
  arc(right - r, top + r, -Math.PI / 2, 0);
  line(right, top + r, right, bottom - r);
  arc(right - r, bottom - r, 0, Math.PI / 2);
  line(right - r, bottom, left + r, bottom);
  arc(left + r, bottom - r, Math.PI / 2, Math.PI);
  line(left, bottom - r, left, top + r);
  arc(left + r, top + r, Math.PI, Math.PI * 1.5);
  return pts;
}

export function createWorld(kind) {
  const world = {
    kind,
    arena: ARENA,
    robot: { x: 40, y: 80, th: 0 },
    obstacles: [],
    track: null,
  };
  if (kind === 'avoider') {
    world.obstacles = [{ x: 175, y: 55, w: 18, h: 50 }];
  } else if (kind === 'line') {
    world.track = roundedLoop(40, 40, 200, 120, 28);
    world.robot = { x: 120, y: 40, th: 0 };
  } else if (kind === 'open') {
    world.obstacles = [
      { x: 150, y: 30, w: 26, h: 26 },
      { x: 90, y: 105, w: 34, h: 20 },
    ];
  }
  return world;
}

const clamp = (v, lo, hi) => Math.max(lo, Math.min(hi, v));

function hitsRect(x, y, r, o) {
  const cx = clamp(x, o.x, o.x + o.w);
  const cy = clamp(y, o.y, o.y + o.h);
  return Math.hypot(x - cx, y - cy) < r;
}

function collides(world, x, y) {
  const r = ROBOT_RADIUS;
  if (x - r < 0 || y - r < 0 || x + r > world.arena.w || y + r > world.arena.h) return true;
  return world.obstacles.some((o) => hitsRect(x, y, r, o));
}

/** vl, vr in cm/s, positive = forward. */
export function stepRobot(world, vl, vr, dt) {
  const rb = world.robot;
  rb.th += ((vl - vr) / WHEEL_BASE) * dt;
  const v = (vl + vr) / 2;
  const nx = rb.x + Math.cos(rb.th) * v * dt;
  const ny = rb.y + Math.sin(rb.th) * v * dt;
  if (!collides(world, nx, ny)) {
    rb.x = nx;
    rb.y = ny;
    return false;
  }
  return Math.abs(v) > 0.5; // blocked
}

function rayRect(ox, oy, dx, dy, rect) {
  let tmin = -Infinity;
  let tmax = Infinity;
  const slab = (o, d, lo, hi) => {
    if (Math.abs(d) < 1e-9) return o >= lo && o <= hi;
    let t1 = (lo - o) / d;
    let t2 = (hi - o) / d;
    if (t1 > t2) [t1, t2] = [t2, t1];
    tmin = Math.max(tmin, t1);
    tmax = Math.min(tmax, t2);
    return tmin <= tmax;
  };
  if (!slab(ox, dx, rect.x, rect.x + rect.w)) return Infinity;
  if (!slab(oy, dy, rect.y, rect.y + rect.h)) return Infinity;
  if (tmax < 0) return Infinity;
  return tmin >= 0 ? tmin : Infinity;
}

function rayWalls(ox, oy, dx, dy, a) {
  let t = Infinity;
  if (dx > 1e-9) t = Math.min(t, (a.w - ox) / dx);
  if (dx < -1e-9) t = Math.min(t, (0 - ox) / dx);
  if (dy > 1e-9) t = Math.min(t, (a.h - oy) / dy);
  if (dy < -1e-9) t = Math.min(t, (0 - oy) / dy);
  return t;
}

export function sensorOrigin(world) {
  const { x, y, th } = world.robot;
  return { x: x + Math.cos(th) * ROBOT_RADIUS, y: y + Math.sin(th) * ROBOT_RADIUS };
}

/**
 * HC-SR04 style distance. offsetRad > 0 looks to the robot's left.
 * Three rays (-8, 0, +8 degrees) approximate the beam; the nearest echo wins.
 */
export function ultrasonic(world, offsetRad = 0) {
  const o = sensorOrigin(world);
  let best = Infinity;
  [-0.14, 0, 0.14].forEach((spread) => {
    const ang = world.robot.th - offsetRad + spread;
    const dx = Math.cos(ang);
    const dy = Math.sin(ang);
    let t = rayWalls(o.x, o.y, dx, dy, world.arena);
    world.obstacles.forEach((ob) => {
      t = Math.min(t, rayRect(o.x, o.y, dx, dy, ob));
    });
    best = Math.min(best, t);
  });
  return clamp(best, 2, 400);
}

export function beamEnd(world, offsetRad = 0) {
  const o = sensorOrigin(world);
  const d = ultrasonic(world, offsetRad);
  const ang = world.robot.th - offsetRad;
  return { x1: o.x, y1: o.y, x2: o.x + Math.cos(ang) * d, y2: o.y + Math.sin(ang) * d };
}

function distToTrack(track, x, y) {
  let best = Infinity;
  for (let i = 0; i < track.length; i += 1) {
    const a = track[i];
    const b = track[(i + 1) % track.length];
    const abx = b.x - a.x;
    const aby = b.y - a.y;
    const len2 = abx * abx + aby * aby || 1;
    const t = clamp(((x - a.x) * abx + (y - a.y) * aby) / len2, 0, 1);
    best = Math.min(best, Math.hypot(x - (a.x + abx * t), y - (a.y + aby * t)));
  }
  return best;
}

/** side +1 = left sensor, -1 = right sensor. */
export function irPosition(world, side) {
  const { x, y, th } = world.robot;
  return {
    x: x + Math.cos(th) * SENSOR_AHEAD + Math.sin(th) * IR_SPACING * side,
    y: y + Math.sin(th) * SENSOR_AHEAD - Math.cos(th) * IR_SPACING * side,
  };
}

export function irOnLine(world, side) {
  if (!world.track) return false;
  const p = irPosition(world, side);
  return distToTrack(world.track, p.x, p.y) <= LINE_HALF_WIDTH;
}

/** How far around the loop the robot is, 0..1, for tests and progress. */
export function distanceToLine(world) {
  return world.track ? distToTrack(world.track, world.robot.x, world.robot.y) : null;
}
