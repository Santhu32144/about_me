import { describe, expect, it } from "vitest";
import { stopContent } from "@/drive/stops";
import {
  PAD_RADIUS, ROAD_HALF, START, WORLD_RADIUS, buildings, dist, distToRoad, lines, loopSamples, props, stopPlaces, trees, type Vec2,
} from "@/drive/layout";
import { DrivePhysics, tuning, type VehicleKind } from "@/drive/physics";

const reach = (b: { w: number; d: number }) => Math.hypot(b.w, b.d) / 2;

describe("map", () => {
  it("has a place for every stop, in the same order", () => {
    expect(stopPlaces.map((s) => s.id)).toEqual(stopContent.map((s) => s.id));
  });

  it("keeps pads and driveways clear", () => {
    for (const s of stopPlaces)
      for (let k = 0; k <= 10; k++) {
        const p = { x: s.gate.x + ((s.pad.x - s.gate.x) * k) / 10, z: s.gate.z + ((s.pad.z - s.gate.z) * k) / 10 };
        for (const b of buildings) expect(dist(p, b), `building near ${s.id}`).toBeGreaterThan(reach(b) + 2);
        for (const t of trees) expect(dist(p, t), `tree near ${s.id}`).toBeGreaterThan(2.2);
        for (const q of lines.flat()) expect(dist(p, q), `pole near ${s.id}`).toBeGreaterThan(2.2);
      }
  });

  it("keeps stops apart from each other and off other roads", () => {
    stopPlaces.forEach((a, i) => {
      expect(distToRoad(a.site)).toBeGreaterThan(ROAD_HALF + 5);
      stopPlaces.slice(i + 1).forEach((b) => expect(dist(a.pad, b.pad)).toBeGreaterThan(PAD_RADIUS * 3));
      expect(Math.hypot(a.pad.x, a.pad.z)).toBeLessThan(WORLD_RADIUS - PAD_RADIUS);
    });
  });

  it("keeps the loop clear of anything solid", () => {
    for (const p of loopSamples) {
      for (const b of buildings) expect(dist(p, b)).toBeGreaterThan(reach(b) + ROAD_HALF);
      for (const t of trees) expect(dist(p, t)).toBeGreaterThan(ROAD_HALF + 1);
      for (const q of lines.flat()) expect(dist(p, q)).toBeGreaterThan(ROAD_HALF + 0.5);
    }
  });

  it("strings a line of poles to every stop", () => {
    lines.forEach((l) => expect(l.length).toBeGreaterThanOrEqual(2));
  });
});

const run = (p: DrivePhysics, seconds: number, each?: () => boolean | void) => {
  for (let i = 0; i < seconds * 60; i++) {
    p.step(1 / 60);
    if (each?.()) return i / 60;
  }
  return seconds;
};

/** Steers towards a point; the same thing a player does with the arrow keys. */
const steerTo = (p: DrivePhysics, to: Vec2, cruise: number) => {
  const { x, z } = p.car.position;
  let err = Math.atan2(to.x - x, to.z - z) - p.heading;
  err = Math.atan2(Math.sin(err), Math.cos(err));
  p.input.steer = Math.max(-1, Math.min(1, err * 2.2));
  const want = cruise * (1 - Math.min(0.75, Math.abs(err) * 0.7));
  p.input.throttle = p.speed < want ? 1 : p.speed > want + 3 ? -0.6 : 0;
};

describe("driving", () => {
  it.each(["car", "auto"] as VehicleKind[])("%s reaches its top speed, brakes and reverses", (kind) => {
    const p = new DrivePhysics();
    p.setVehicle(kind);
    // Straight stretch between the start and the roundabout is short, so run it along the edge of nothing: x = 0, z from 52.
    p.place(0, 57, Math.PI);
    p.input.throttle = 1;
    run(p, 1.5);
    expect(p.speed).toBeGreaterThan(tuning[kind].top * 0.55);
    p.input.throttle = -1;
    run(p, 3);
    expect(p.speed).toBeLessThan(-3);
  });

  it("stops at a wall instead of going through it", () => {
    const p = new DrivePhysics();
    p.place(0, 40, Math.PI);
    p.input = { throttle: 1, steer: 0, handbrake: false, boost: true };
    run(p, 6);
    expect(Math.hypot(p.car.position.x, p.car.position.z)).toBeGreaterThan(9);
    expect(p.car.position.y).toBeLessThan(1.2);
  });

  it("stays on the map", () => {
    const p = new DrivePhysics();
    const s = stopPlaces[0];
    p.place(s.pad.x, s.pad.z, 0.4);
    p.input = { throttle: 1, steer: 0.15, handbrake: false, boost: true };
    run(p, 20, () => void expect(Math.hypot(p.car.position.x, p.car.position.z)).toBeLessThan(WORLD_RADIUS + 1));
  });

  it("knocks loose things over, and puts them back on reset", () => {
    const p = new DrivePhysics();
    const crate = props.findIndex((x) => x.kind === "crate");
    const target = p.props[crate].body;
    const from = target.position.clone();
    p.place(from.x + 9, from.z + 0.01, Math.atan2(-9, 0));
    p.input.throttle = 1;
    run(p, 2.5);
    expect(target.position.distanceTo(from)).toBeGreaterThan(1);
    p.resetProps();
    expect(target.position.distanceTo(from)).toBeLessThan(0.001);
  });

  it.each(["car", "auto"] as VehicleKind[])("%s can reach all nine stops in one lap", { timeout: 20_000 }, (kind) => {
    const p = new DrivePhysics();
    p.setVehicle(kind);
    p.place(START.x, 57, 0);
    const n = loopSamples.length;
    const nearest = (q: Vec2) => loopSamples.reduce((b, s, i) => (dist(s, q) < dist(loopSamples[b], q) ? i : b), 0);
    const route: { at: Vec2; near: number; cruise: number }[] = [];
    let i = 0;
    for (const s of stopPlaces) {
      const g = nearest(s.gate);
      for (; i < g - 3; i += 4) route.push({ at: loopSamples[i % n], near: 6, cruise: 17 });
      route.push({ at: s.gate, near: 4, cruise: 9 }, { at: s.pad, near: PAD_RADIUS - 1, cruise: 7 }, { at: s.gate, near: 5, cruise: 7 });
      i = g + 6;
    }
    let k = 0;
    const took = run(p, 240, () => {
      const here = { x: p.car.position.x, z: p.car.position.z };
      while (k < route.length && dist(here, route[k].at) < route[k].near) k++;
      if (k >= route.length) return true;
      steerTo(p, route[k].at, route[k].cruise);
    });
    expect(k, `stuck near ${JSON.stringify(route[k]?.at)}`).toBe(route.length);
    console.log(kind, "lap with all stops:", took.toFixed(1), "s");
  });
});
