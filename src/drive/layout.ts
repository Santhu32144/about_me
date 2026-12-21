import { CatmullRomCurve3, Vector3 } from "three";

/**
 * The map, as plain data: roads, stops, buildings, trees, poles and things to knock over.
 * No rendering here, so tests can check that every stop is reachable.
 */

export const ROAD_HALF = 5.5;
export const PAD_RADIUS = 5.5;
export const WORLD_RADIUS = 124;
export const HUB_RING = 15;
export const START = { x: 0, z: 46, heading: Math.PI };

const v = (x: number, z: number) => new Vector3(x, 0, z);

/** The main loop. */
export const loop = new CatmullRomCurve3(
  [v(0, 60), v(38, 62), v(70, 46), v(82, 8), v(62, -24), v(66, -58), v(30, -74), v(-8, -56), v(-44, -72), v(-78, -46), v(-68, -6), v(-84, 30), v(-50, 58)],
  true,
  "catmullrom",
  0.5,
);

/** Streets from the roundabout out to the loop. */
export const streets = [
  new CatmullRomCurve3([v(0, HUB_RING), v(0, 36), v(0, 60)]),
  new CatmullRomCurve3([v(HUB_RING * 0.95, -4), v(38, -14), v(62, -24)]),
  new CatmullRomCurve3([v(-HUB_RING * 0.98, -3), v(-42, -2), v(-68, -6)]),
];

export type Vec2 = { x: number; z: number };

const sampleCurve = (c: CatmullRomCurve3, n: number): Vec2[] =>
  c.getSpacedPoints(n).map((p) => ({ x: p.x, z: p.z }));

export const loopSamples = sampleCurve(loop, 360);
export const streetSamples = streets.map((s) => sampleCurve(s, 60));
const hubSamples: Vec2[] = Array.from({ length: 48 }, (_, i) => {
  const a = (i / 48) * Math.PI * 2;
  return { x: Math.cos(a) * HUB_RING, z: Math.sin(a) * HUB_RING };
});
const roadSamples: Vec2[] = [...loopSamples, ...streetSamples.flat(), ...hubSamples];

export const dist = (a: Vec2, b: Vec2) => Math.hypot(a.x - b.x, a.z - b.z);

export const distToRoad = (p: Vec2) => {
  let best = Infinity;
  for (const s of roadSamples) best = Math.min(best, dist(p, s));
  return best;
};

export type StopPlace = {
  id: string;
  /** Centre of the parking pad. */
  pad: Vec2;
  /** Centre of the landmark behind it. */
  site: Vec2;
  /** Rotation that turns the landmark's +z towards the road. */
  facing: number;
  /** Where the driveway meets the loop. */
  gate: Vec2;
};

/** Stop order around the loop, as a fraction of its length. */
const STOP_AT: [string, number][] = [
  ["work", 0.055],
  ["jourvia", 0.165],
  ["localclaude", 0.275],
  ["habex", 0.4],
  ["fraudshield", 0.505],
  ["timetracker", 0.605],
  ["skills", 0.715],
  ["certificates", 0.835],
  ["contact", 0.94],
];

export const stopPlaces: StopPlace[] = STOP_AT.map(([id, t]) => {
  const p = loop.getPointAt(t);
  const tan = loop.getTangentAt(t);
  let nx = tan.z;
  let nz = -tan.x;
  // Always build on the outside of the loop.
  if (nx * p.x + nz * p.z < 0) {
    nx = -nx;
    nz = -nz;
  }
  const padAt = ROAD_HALF + PAD_RADIUS + 1.5;
  const siteAt = padAt + PAD_RADIUS + 8;
  return {
    id,
    gate: { x: p.x, z: p.z },
    pad: { x: p.x + nx * padAt, z: p.z + nz * padAt },
    site: { x: p.x + nx * siteAt, z: p.z + nz * siteAt },
    facing: Math.atan2(-nx, -nz),
  };
});

/** Small seeded generator, so the city is the same on every visit. */
export const seeded = (seed: number) => () => {
  seed = (seed + 0x6d2b79f5) | 0;
  let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
  t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
};

export type Building = Vec2 & { w: number; d: number; h: number; rot: number; district: number };
export type Circle = Vec2 & { r: number };

const clearOfStops = (p: Vec2, pad: number, site: number) =>
  stopPlaces.every((s) => dist(p, s.pad) > pad && dist(p, s.site) > site);

const nearestStop = (p: Vec2) => {
  let best = 0;
  stopPlaces.forEach((s, i) => {
    if (dist(p, s.site) < dist(p, stopPlaces[best].site)) best = i;
  });
  return best;
};

/**
 * Poles carrying the line from the tower to each stop, kept off the roads.
 * Placed before the buildings, which then leave room for them.
 */
export const lines: Vec2[][] = stopPlaces.map((s) => {
  const len = Math.hypot(s.site.x, s.site.z);
  const ux = s.site.x / len;
  const uz = s.site.z / len;
  const end = len - 9;
  const count = Math.max(2, Math.round(end / 25));
  const poles: Vec2[] = [];
  for (let i = 1; i < count; i++) {
    const want = (end * i) / count;
    // Try the straight line first, then nudge along it, then to either side.
    search: for (const side of [0, 4, -4, 8, -8])
      for (const shift of [0, 2, -2, 4, -4, 6, -6, 8, -8, 10, -10]) {
        const at = Math.min(want + shift, end + 4);
        const p = { x: ux * at - uz * side, z: uz * at + ux * side };
        if (distToRoad(p) > ROAD_HALF + 1.4 && stopPlaces.every((q) => dist(p, q.pad) > PAD_RADIUS + 2.4 && dist(p, q.gate) > 7.5)) {
          poles.push(p);
          break search;
        }
      }
  }
  // The last pole stands beside the landmark so it never blocks the view of it.
  const beside = [10, -10, 11.5, -11.5].map((o) => ({ x: s.site.x - Math.cos(s.facing) * o, z: s.site.z + Math.sin(s.facing) * o }));
  poles.push(beside.find((p) => distToRoad(p) > ROAD_HALF + 1.4) ?? beside[0]);
  return poles;
});

/** Shortest distance from a point to any of the overhead lines. */
const distToLines = (p: Vec2) => {
  let best = Infinity;
  lines.forEach((poles, i) => {
    let from: Vec2 = { x: 0, z: 0 };
    for (const to of [...poles, stopPlaces[i].site]) {
      const dx = to.x - from.x;
      const dz = to.z - from.z;
      const k = Math.max(0, Math.min(1, ((p.x - from.x) * dx + (p.z - from.z) * dz) / (dx * dx + dz * dz || 1)));
      best = Math.min(best, Math.hypot(p.x - from.x - dx * k, p.z - from.z - dz * k));
      from = to;
    }
  });
  return best;
};

export const buildings: Building[] = (() => {
  const rnd = seeded(6704);
  const out: Building[] = [];
  for (let tries = 0; tries < 2600 && out.length < 125; tries++) {
    const a = rnd() * Math.PI * 2;
    const r = Math.sqrt(rnd()) * (WORLD_RADIUS - 10);
    const p = { x: Math.cos(a) * r, z: Math.sin(a) * r };
    const w = 6 + rnd() * 6;
    const d = 6 + rnd() * 6;
    const reach = Math.hypot(w, d) / 2;
    if (distToRoad(p) < ROAD_HALF + reach + 2.2) continue;
    if (!clearOfStops(p, PAD_RADIUS + reach + 5, 13 + reach)) continue;
    // Leave the view from the start line to the tower open.
    if (Math.abs(p.x) < 18 + reach && p.z > 0 && p.z < 62) continue;
    if (Math.hypot(p.x, p.z) < HUB_RING + ROAD_HALF + reach + 3) continue;
    if (out.some((b) => dist(b, p) < reach + Math.hypot(b.w, b.d) / 2 + 1)) continue;
    if (lines.some((l) => l.some((q) => dist(q, p) < reach + 0.8))) continue;
    // Low in the middle so the overhead lines stay visible, taller towards the edge.
    const tall = Math.min(1, r / WORLD_RADIUS);
    let h = 4 + rnd() * 4 + tall * tall * rnd() * 20;
    if (distToLines(p) < reach + 1.5) h = Math.min(h, 8.5);
    out.push({ ...p, w, d, h, rot: Math.round(rnd() * 3) * (Math.PI / 2) + (rnd() - 0.5) * 0.2, district: nearestStop(p) });
  }
  return out;
})();

const clearOfBuildings = (p: Vec2, gap: number) =>
  buildings.every((b) => dist(p, b) > Math.hypot(b.w, b.d) / 2 + gap);

export const trees: (Circle & { s: number })[] = (() => {
  const rnd = seeded(32144);
  const out: (Circle & { s: number })[] = [];
  for (let tries = 0; tries < 2400 && out.length < 120; tries++) {
    const a = rnd() * Math.PI * 2;
    const r = Math.sqrt(rnd()) * (WORLD_RADIUS - 5);
    const p = { x: Math.cos(a) * r, z: Math.sin(a) * r };
    if (distToRoad(p) < ROAD_HALF + 2.6 || !clearOfStops(p, PAD_RADIUS + 3, 11.5) || !clearOfBuildings(p, 0.8)) continue;
    if (lines.some((l) => l.some((q) => dist(q, p) < 1.6))) continue;
    if (Math.hypot(p.x, p.z) < HUB_RING + ROAD_HALF + 3) continue;
    if (Math.abs(p.x) < 9 && p.z > 0 && p.z < 60) continue;
    if (out.some((t) => dist(t, p) < 3.4)) continue;
    out.push({ ...p, r: 0.4, s: 0.8 + rnd() * 0.7 });
  }
  return out;
})();

export type PropKind = "cone" | "crate" | "drum" | "stump";
export type PropSpec = Vec2 & { kind: PropKind; y: number; rot: number };

/** Loose objects the car can send flying. */
export const props: PropSpec[] = (() => {
  const out: PropSpec[] = [];
  const at = (t: number, off: number) => {
    const p = loop.getPointAt(t);
    const n = loop.getTangentAt(t);
    return { x: p.x + n.z * off, z: p.z - n.x * off };
  };
  // Slalom of cones after the first stop
  for (let i = 0; i < 9; i++) out.push({ kind: "cone", ...at(0.095 + i * 0.0065, i % 2 ? 2 : -2), y: 0, rot: 0 });
  // Crate wall blocking one lane
  const c = at(0.34, -2.6);
  const face = loop.getTangentAt(0.34);
  const yaw = Math.atan2(face.x, face.z);
  for (let row = 0; row < 3; row++)
    for (let i = 0; i < 4 - row; i++) {
      const k = (i - (3 - row) / 2) * 1.32;
      out.push({ kind: "crate", x: c.x + Math.cos(yaw) * k, z: c.z - Math.sin(yaw) * k, y: 0.61 + row * 1.22, rot: yaw });
    }
  // Drums near the bend
  for (let i = 0; i < 6; i++) out.push({ kind: "drum", ...at(0.555 + (i % 3) * 0.0045, 2.4 + Math.floor(i / 3) * 1.7), y: 0.7, rot: 0 });
  // Cones around the roundabout exit
  for (let i = 0; i < 6; i++) out.push({ kind: "cone", x: -24 - i * 2.6, z: 1.2 + (i % 2 ? 1.6 : -4.2), y: 0, rot: 0 });
  // Cricket stumps, set up in the middle of a side street
  for (let i = 0; i < 3; i++) out.push({ kind: "stump", x: 36 + i * 0.24, z: -13.4 + i * 0.62, y: 1.05, rot: 0 });
  // A few strays
  for (const t of [0.22, 0.455, 0.66, 0.78, 0.89]) out.push({ kind: "cone", ...at(t, 4.4), y: 0, rot: 0 });
  return out;
})();

export const hubRadius = HUB_RING - ROAD_HALF + 0.4;
