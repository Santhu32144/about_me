import * as THREE from "three";
import { AMBER, FOG, SIGNAL, disposeTree, std } from "./kit";
import { HUB_RING, PAD_RADIUS, START, WORLD_RADIUS, dist, loopSamples, props, stopPlaces, streetSamples, type PropKind } from "./layout";
import { DrivePhysics, tuning, type VehicleKind } from "./physics";
import { DriveSound } from "./sound";
import { Sparks } from "./sparks";
import { makeVehicle, type VehicleModel } from "./vehicles";
import { buildWorld, type World } from "./world";

export type DriveEvents = {
  /** Fires when a stop gets its power. */
  onPower(id: string, count: number): void;
  /** The stop the vehicle is parked at, or null. */
  onStop(id: string | null): void;
  onTick(seconds: number, speed: number): void;
  onFinish(seconds: number): void;
  onBowled(): void;
};

type Power = { from: number; line: number; city: number; on: boolean };

const damp = (rate: number, dt: number) => 1 - Math.exp(-rate * dt);
const smooth = (x: number) => x * x * (3 - 2 * x);

export class DriveGame {
  readonly physics = new DrivePhysics();
  readonly sound = new DriveSound();
  running = false;

  private renderer: THREE.WebGLRenderer;
  private scene = new THREE.Scene();
  private camera = new THREE.PerspectiveCamera(56, 1, 0.3, 700);
  private world: World;
  private sparks = new Sparks();
  private vehicle!: VehicleModel;
  private moon = new THREE.DirectionalLight("#d3dcff", 2.3);
  private sky = new THREE.HemisphereLight("#9aa9d6", "#4a3f45", 1.55);
  private head = new THREE.SpotLight("#ffe6bd", 420, 50, 0.6, 0.75, 1.45);
  private propMeshes = new Map<PropKind, { mesh: THREE.InstancedMesh; ids: number[] }>();

  private keys = new Set<string>();
  private touch = { x: 0, y: 0, boost: false };
  private power: Power[] = stopPlaces.map(() => ({ from: -1, line: 0, city: 0, on: false }));
  private at: string | null = null;
  private clock = 0;
  private elapsed = 0;
  private timing = false;
  private finished = false;
  private bowled = false;
  private sinceTick = 0;
  private raf = 0;
  private last = 0;
  private look = new THREE.Vector3(0, 3, 0);
  private lean = { roll: 0, pitch: 0, steer: 0, shake: 0 };
  private parked = 0;
  private shift = 0;
  private lift = 0;
  private slow = 0;
  private ratio = 1;
  private mapBase?: HTMLCanvasElement;
  private resizer: ResizeObserver;
  private off: (() => void)[] = [];
  private fireworks = 0;
  /** After the last stop: a high look over the lit city until the visitor carries on. */
  private showing = false;

  constructor(
    private canvas: HTMLCanvasElement,
    private map: HTMLCanvasElement,
    private events: DriveEvents,
    private calm = false,
  ) {
    const r = (this.renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: "high-performance" }));
    this.ratio = Math.min(window.devicePixelRatio || 1, 1.75);
    r.setPixelRatio(this.ratio);
    r.toneMapping = THREE.ACESFilmicToneMapping;
    r.toneMappingExposure = 1.2;
    r.shadowMap.enabled = true;
    r.shadowMap.type = THREE.PCFSoftShadowMap;

    this.scene.background = new THREE.Color(FOG);
    this.scene.fog = new THREE.Fog(FOG, 55, 235);
    this.world = buildWorld(r);
    this.scene.add(this.world.root, this.sparks.points, this.sky, this.moon, this.moon.target, this.head, this.head.target);

    this.moon.castShadow = true;
    this.moon.shadow.mapSize.set(1536, 1536);
    this.moon.shadow.bias = -0.0006;
    this.moon.shadow.normalBias = 0.04;
    const c = this.moon.shadow.camera;
    c.left = c.bottom = -46;
    c.right = c.top = 46;
    c.near = 1;
    c.far = 150;

    this.addProps();
    this.setVehicle("car");
    this.physics.onHit = (s) => {
      this.sound.hit(s);
      if (!this.calm) this.lean.shake = Math.min(0.35, s * 0.016);
    };
    this.placeCamera(0);

    const down = (e: KeyboardEvent) => {
      if (e.ctrlKey || e.metaKey || e.altKey) return;
      const typing = e.target instanceof HTMLElement && e.target.closest("a, button, input, textarea");
      if (this.running && !typing && ["ArrowUp", "ArrowDown", "ArrowLeft", "ArrowRight", "Space"].includes(e.code)) e.preventDefault();
      if (typing && e.code === "Space") return;
      this.keys.add(e.code);
      if (e.code === "KeyR" && this.running) this.unstick();
    };
    const up = (e: KeyboardEvent) => this.keys.delete(e.code);
    const blur = () => this.keys.clear();
    window.addEventListener("keydown", down);
    window.addEventListener("keyup", up);
    window.addEventListener("blur", blur);
    this.off.push(() => {
      window.removeEventListener("keydown", down);
      window.removeEventListener("keyup", up);
      window.removeEventListener("blur", blur);
    });
    this.resizer = new ResizeObserver(() => this.resize());
    this.resizer.observe(canvas.parentElement ?? canvas);
    this.resize();
    this.raf = requestAnimationFrame(this.frame);
  }

  /* ---------- controls used by the page ---------- */

  start() {
    this.running = true;
    this.canvas.focus({ preventScroll: true });
  }

  /** Leaves the closing view and hands the wheel back. */
  carryOn() {
    this.showing = false;
  }

  setVehicle(kind: VehicleKind) {
    if (this.vehicle) {
      this.vehicle.group.removeFromParent();
      disposeTree(this.vehicle.group);
    }
    this.vehicle = makeVehicle(kind);
    this.scene.add(this.vehicle.group);
    this.physics.setVehicle(kind);
  }

  setTouch(x: number, y: number) {
    this.touch.x = x;
    this.touch.y = y;
  }

  setBoost(on: boolean) {
    this.touch.boost = on;
  }

  /** Back to the road at the nearest point, facing along it. */
  unstick() {
    const p = this.physics.car.position;
    let best = 0;
    loopSamples.forEach((s, i) => {
      if (dist(s, p) < dist(loopSamples[best], p)) best = i;
    });
    const a = loopSamples[best];
    const b = loopSamples[(best + 1) % loopSamples.length];
    this.physics.place(a.x, a.z, Math.atan2(b.x - a.x, b.z - a.z));
  }

  restart() {
    this.power.forEach((p) => Object.assign(p, { from: -1, line: 0, city: 0, on: false }));
    this.power.forEach((_, i) => this.world.setPower(i, 0, 0));
    this.world.setCity(0);
    this.physics.resetProps();
    this.physics.place(START.x, START.z, START.heading);
    this.elapsed = 0;
    this.timing = this.finished = this.bowled = this.showing = false;
    this.fireworks = 0;
    this.setAt(null);
    this.events.onTick(0, 0);
  }

  dispose() {
    cancelAnimationFrame(this.raf);
    this.resizer.disconnect();
    this.off.forEach((f) => f());
    this.sound.dispose();
    disposeTree(this.scene);
    this.renderer.dispose();
  }

  /* ---------- setup ---------- */

  private addProps() {
    const paint = (g: THREE.BufferGeometry, color: (y: number) => string) => {
      const p = g.getAttribute("position");
      const c = new Float32Array(p.count * 3);
      const k = new THREE.Color();
      for (let i = 0; i < p.count; i++) k.set(color(p.getY(i))).toArray(c, i * 3);
      g.setAttribute("color", new THREE.BufferAttribute(c, 3));
      return g;
    };
    const geo: Record<PropKind, THREE.BufferGeometry> = {
      cone: paint(new THREE.CylinderGeometry(0.06, 0.38, 0.95, 14, 6), (y) => (y > 0.0 && y < 0.25 ? "#ffffff" : y < -0.4 ? "#20232e" : "#ff5a1f")),
      crate: paint(new THREE.BoxGeometry(1.2, 1.2, 1.2), () => "#b07a45"),
      drum: paint(new THREE.CylinderGeometry(0.48, 0.48, 1.3, 18, 4), (y) => (Math.abs(y) < 0.05 ? "#f2f4fa" : "#2f7fb0")),
      stump: paint(new THREE.CylinderGeometry(0.09, 0.09, 2.1, 10), () => "#f1dfb4"),
    };
    for (const kind of Object.keys(geo) as PropKind[]) {
      const ids = props.flatMap((p, i) => (p.kind === kind ? [i] : []));
      const mesh = new THREE.InstancedMesh(geo[kind], std("#ffffff", { vertexColors: true, roughness: 0.7 }), ids.length);
      mesh.castShadow = mesh.receiveShadow = true;
      mesh.frustumCulled = false;
      this.scene.add(mesh);
      this.propMeshes.set(kind, { mesh, ids });
    }
  }

  private resize() {
    const box = this.canvas.parentElement ?? this.canvas;
    const w = Math.max(1, box.clientWidth);
    const h = Math.max(1, box.clientHeight);
    this.renderer.setPixelRatio(this.ratio);
    this.renderer.setSize(w, h, false);
    this.camera.aspect = w / h;
    this.camera.updateProjectionMatrix();
  }

  /* ---------- each frame ---------- */

  private frame = (now: number) => {
    this.raf = requestAnimationFrame(this.frame);
    const raw = this.last ? (now - this.last) / 1000 : 1 / 60;
    this.last = now;
    this.keepPace(raw);
    this.update(Math.min(raw, 1 / 15));
    this.renderer.render(this.scene, this.camera);
  };

  /** Drops resolution, then shadows, on machines that can't hold a smooth rate. */
  private keepPace(raw: number) {
    if (raw > 0.25) return;
    this.slow += raw > 1 / 42 ? 1 : -0.6;
    this.slow = Math.max(0, this.slow);
    if (this.slow < 70) return;
    this.slow = 0;
    if (this.ratio > 1) this.ratio = 1;
    else if (this.renderer.shadowMap.enabled) {
      this.renderer.shadowMap.enabled = this.moon.castShadow = false;
      this.scene.traverse((o) => {
        const m = (o as THREE.Mesh).material;
        (Array.isArray(m) ? m : m ? [m] : []).forEach((x) => (x.needsUpdate = true));
      });
    } else if (this.ratio > 0.7) this.ratio = 0.7;
    this.resize();
  }

  private readInput() {
    const k = this.keys;
    const has = (...c: string[]) => c.some((x) => k.has(x));
    const i = this.physics.input;
    if (!this.running || this.showing) {
      i.throttle = i.steer = 0;
      i.boost = i.handbrake = false;
      return;
    }
    const y = (has("ArrowUp", "KeyW") ? 1 : 0) - (has("ArrowDown", "KeyS") ? 1 : 0);
    const x = (has("ArrowLeft", "KeyA") ? 1 : 0) - (has("ArrowRight", "KeyD") ? 1 : 0);
    i.throttle = y || this.touch.y;
    i.steer = x || -this.touch.x;
    i.handbrake = has("Space");
    i.boost = has("ShiftLeft", "ShiftRight") || this.touch.boost;
    if (i.throttle !== 0 && !this.finished) this.timing = true;
  }

  private update(dt: number) {
    this.clock += dt;
    this.readInput();
    this.physics.step(dt);
    const { car, input, speed, slip } = this.physics;
    const pos = car.interpolatedPosition;

    this.drawVehicle(dt, pos, input);
    this.drawProps();
    this.checkStops(pos);
    this.runPower(dt);
    this.world.tick(this.clock);

    if (Math.abs(slip) > 3.2 && !this.calm)
      for (const s of [-0.75, 0.75]) {
        const h = this.physics.heading;
        this.sparks.emit(pos.x - Math.sin(h) * 1.3 + Math.cos(h) * s, 0.25, pos.z - Math.cos(h) * 1.3 - Math.sin(h) * s, [0, 0.8, 0], "#9fb0d8", 0.7, 0.7, -0.4);
      }
    if (this.fireworks > 0) {
      this.fireworks -= dt;
      if (Math.random() < dt * 3.2) {
        const a = Math.random() * Math.PI * 2;
        this.sparks.burst(Math.cos(a) * 34, 30 + Math.random() * 16, Math.sin(a) * 34, 70, 17, [AMBER, SIGNAL, "#ffffff"], 1, 1.8);
      }
    }
    this.sparks.update(dt);
    this.placeCamera(dt);
    this.sound.update(speed, input.throttle, this.physics.kind);

    if (this.timing && !this.finished) this.elapsed += dt;
    this.sinceTick += dt;
    if (this.sinceTick > 0.1) {
      this.sinceTick = 0;
      if (this.running) this.events.onTick(this.elapsed, Math.abs(speed));
      this.drawMap(pos);
    }
  }

  private drawVehicle(dt: number, pos: { x: number; y: number; z: number }, input: { throttle: number; steer: number; handbrake: boolean }) {
    const v = this.vehicle;
    const { speed, car } = this.physics;
    v.group.position.set(pos.x, pos.y - 0.6, pos.z);
    v.group.quaternion.copy(car.interpolatedQuaternion as unknown as THREE.Quaternion);
    const yaw = car.angularVelocity.y;
    const l = this.lean;
    l.roll += (THREE.MathUtils.clamp(yaw * speed * 0.0042, -0.13, 0.13) - l.roll) * damp(7, dt);
    l.pitch += (THREE.MathUtils.clamp(-input.throttle * 0.028 * (speed * input.throttle < 0 ? 2.4 : 1), -0.08, 0.08) - l.pitch) * damp(6, dt);
    l.steer += (input.steer * 0.5 - l.steer) * damp(10, dt);
    v.shell.rotation.set(l.pitch, 0, l.roll);
    v.shell.position.y = Math.abs(speed) > 1 ? Math.sin(this.clock * 21) * 0.008 : 0;
    for (const w of v.wheels) {
      w.spin.rotation.x += (speed * dt) / w.radius;
      if (w.steer) w.steer.rotation.y = l.steer;
    }
    const braking = input.handbrake || speed * input.throttle < -0.4;
    v.brake.emissiveIntensity += ((braking ? 3.2 : 0.7) - v.brake.emissiveIntensity) * damp(16, dt);

    this.head.position.copy(v.headlight).applyMatrix4(v.group.matrixWorld);
    this.head.target.position.set(0, -0.6, 17).applyMatrix4(v.group.matrixWorld);
    this.moon.target.position.set(pos.x, 0, pos.z);
    this.moon.position.set(pos.x - 34, 62, pos.z + 26);
  }

  private drawProps() {
    const m = new THREE.Matrix4();
    const p = new THREE.Vector3();
    const q = new THREE.Quaternion();
    const one = new THREE.Vector3(1, 1, 1);
    let fallen = 0;
    this.propMeshes.forEach(({ mesh, ids }, kind) => {
      ids.forEach((id, i) => {
        const b = this.physics.props[id].body;
        p.set(b.interpolatedPosition.x, b.interpolatedPosition.y, b.interpolatedPosition.z);
        q.copy(b.interpolatedQuaternion as unknown as THREE.Quaternion);
        mesh.setMatrixAt(i, m.compose(p, q, one));
        if (kind === "stump" && b.position.y < 0.6) fallen++;
      });
      mesh.instanceMatrix.needsUpdate = true;
    });
    if (fallen === 3 && !this.bowled) {
      this.bowled = true;
      this.events.onBowled();
    }
  }

  private setAt(id: string | null) {
    if (id === this.at) return;
    this.at = id;
    this.parked = 0;
    this.events.onStop(id);
  }

  private checkStops(pos: { x: number; z: number }) {
    if (!this.running) return;
    const i = stopPlaces.findIndex((s) => dist(s.pad, pos) < PAD_RADIUS + (this.at === s.id ? 1.6 : 0));
    if (i < 0) return this.setAt(null);
    this.setAt(stopPlaces[i].id);
    const p = this.power[i];
    if (p.on) return;
    p.on = true;
    p.from = this.clock;
    this.sound.power();
    this.events.onPower(stopPlaces[i].id, this.power.filter((x) => x.on).length);
    if (this.power.every((x) => x.on) && !this.finished) {
      this.finished = true;
      const took = this.elapsed;
      setTimeout(() => {
        this.showing = true;
        this.fireworks = this.calm ? 0 : 14;
        this.sound.finish();
        this.events.onFinish(took);
      }, 2600);
    }
  }

  private runPower(dt: number) {
    let total = 0;
    let moving = false;
    this.power.forEach((p, i) => {
      if (p.on && p.city < 1) {
        moving = true;
        const before = p.line;
        p.line = Math.min(1, p.line + dt / 1.05);
        if (p.line >= 1) {
          if (before < 1) {
            const s = stopPlaces[i].site;
            this.sparks.burst(s.x, 5, s.z, 90, 11, [AMBER, "#fff3d6", SIGNAL], 0.45);
          }
          p.city = Math.min(1, p.city + dt / 1.2);
        }
        // A quick flicker as the lights come on
        const lit = p.city < 0.35 ? p.city * (Math.sin(this.clock * 60) > 0 ? 1.7 : 0.4) : p.city;
        this.world.setPower(i, smooth(p.line), Math.min(1, lit));
      }
      total += p.city;
    });
    if (moving) this.world.setCity(total / this.power.length);
  }

  private placeCamera(dt: number) {
    const cam = this.camera;
    const { car, speed, heading } = this.physics;
    const p = car.interpolatedPosition;
    const want = new THREE.Vector3();
    const aim = new THREE.Vector3();
    const wide = this.canvas.clientWidth > 900;
    let rate = 5.5;
    let shift = 0;
    let lift = 0;

    if (!this.running) {
      // Start screen: the chosen vehicle up close, with the dark city and the tower behind it
      const sway = this.calm ? 0 : Math.sin(this.clock * 0.22);
      if (wide) {
        want.set(p.x + 4.6 + sway * 1.3, 2.7 + sway * 0.25, p.z + 8.2 - sway * 0.5);
        aim.set(p.x + 0.2, 3.1, p.z - 9);
      } else {
        want.set(p.x + 5.4 + sway, 3, p.z + 9.6);
        aim.set(p.x - 0.4, -0.7, p.z - 4);
      }
      rate = 1.6;
      shift = wide ? -0.23 : 0;
      lift = wide ? 0 : 0.17;
    } else if (this.showing) {
      const a = this.clock * (this.calm ? 0 : 0.09);
      want.set(Math.sin(a) * 92, 46, Math.cos(a) * 92);
      aim.set(0, 2, 0);
      rate = 1.3;
    } else {
      const stop = this.at ? stopPlaces.find((s) => s.id === this.at) : undefined;
      const resting = stop && Math.abs(speed) < 4 && this.physics.input.throttle === 0;
      this.parked = resting ? this.parked + dt : 0;
      if (stop && this.parked > 0.35) {
        // Parked: step back so the landmark and the vehicle are both in frame
        const f = stop.facing;
        want.set(stop.pad.x + Math.sin(f) * 13 + Math.cos(f) * 5, 7.2, stop.pad.z + Math.cos(f) * 13 - Math.sin(f) * 5);
        aim.set(stop.site.x, 4.6, stop.site.z);
        rate = 2.6;
        shift = wide ? 0.17 : 0;
        lift = wide ? 0 : 0.19;
      } else {
        const fx = Math.sin(heading);
        const fz = Math.cos(heading);
        const back = 8.6 + Math.min(2.6, Math.abs(speed) * 0.07);
        const flip = speed < -4 ? -1 : 1;
        want.set(p.x - fx * back * flip, 4.5 + Math.abs(speed) * 0.012, p.z - fz * back * flip);
        aim.set(p.x + fx * 7 * flip, 1.7, p.z + fz * 7 * flip);
      }
    }
    if (!dt) {
      cam.position.copy(want);
      this.look.copy(aim);
    } else {
      cam.position.lerp(want, damp(rate, dt));
      this.look.lerp(aim, damp(rate * 1.7, dt));
    }
    // Stay inside the fence
    const r = Math.hypot(cam.position.x, cam.position.z);
    if (r > WORLD_RADIUS + 8) cam.position.multiplyScalar((WORLD_RADIUS + 8) / r);
    const s = (this.lean.shake *= Math.exp(-7 * dt));
    cam.lookAt(this.look.x + (Math.random() - 0.5) * s, this.look.y + (Math.random() - 0.5) * s, this.look.z);

    const boost = this.physics.input.boost && !this.calm ? 6 : 0;
    const top = tuning[this.physics.kind].top;
    const fov = (this.canvas.clientWidth < this.canvas.clientHeight ? 70 : 54) + (this.running ? Math.min(1, Math.abs(speed) / top) * 8 + boost : 0);
    cam.fov += (fov - cam.fov) * damp(4, dt || 1);
    // Slide the picture aside (or up, on phones) so the text never covers what it describes
    this.shift += (shift - this.shift) * damp(3, dt || 1);
    this.lift += (lift - this.lift) * damp(3, dt || 1);
    const w = this.canvas.clientWidth || 1;
    const h = this.canvas.clientHeight || 1;
    if (Math.abs(this.shift) + this.lift > 0.002) cam.setViewOffset(w, h, this.shift * w, this.lift * h, w, h);
    else cam.clearViewOffset();
    cam.updateProjectionMatrix();
  }

  /* ---------- minimap ---------- */

  private drawMap(pos: { x: number; z: number }) {
    const size = 168;
    const ratio = 2;
    const c = this.map.getContext("2d");
    if (!c) return;
    if (this.map.width !== size * ratio) this.map.width = this.map.height = size * ratio;
    const k = (size * ratio) / 2 / 121;
    const X = (x: number) => (size * ratio) / 2 + x * k;
    if (!this.mapBase) {
      const b = (this.mapBase = document.createElement("canvas"));
      b.width = b.height = size * ratio;
      const g = b.getContext("2d")!;
      const line = (pts: { x: number; z: number }[], close: boolean) => {
        g.beginPath();
        pts.forEach((p, i) => (i ? g.lineTo(X(p.x), X(p.z)) : g.moveTo(X(p.x), X(p.z))));
        if (close) g.closePath();
        g.stroke();
      };
      g.lineJoin = g.lineCap = "round";
      for (const [w, col] of [[11, "#2c3a5c"], [8, "#55658c"]] as const) {
        g.lineWidth = w * k * 1.25;
        g.strokeStyle = col;
        line(loopSamples, true);
        streetSamples.forEach((s) => line(s, false));
        g.beginPath();
        g.arc(X(0), X(0), HUB_RING * k, 0, Math.PI * 2);
        g.stroke();
      }
    }
    c.clearRect(0, 0, size * ratio, size * ratio);
    c.drawImage(this.mapBase, 0, 0);
    stopPlaces.forEach((s, i) => {
      const on = this.power[i].on;
      const beat = on ? 0 : (Math.sin(this.clock * 3.2 + i) + 1) * 1.6;
      c.fillStyle = on ? AMBER : SIGNAL;
      c.globalAlpha = 0.22;
      c.beginPath();
      c.arc(X(s.pad.x), X(s.pad.z), 13 + beat, 0, Math.PI * 2);
      c.fill();
      c.globalAlpha = 1;
      c.beginPath();
      c.arc(X(s.pad.x), X(s.pad.z), 7.5, 0, Math.PI * 2);
      c.fill();
    });
    c.save();
    c.translate(X(pos.x), X(pos.z));
    c.rotate(-this.physics.heading);
    c.fillStyle = "#fff";
    c.strokeStyle = "#070b16";
    c.lineWidth = 3;
    c.beginPath();
    c.moveTo(0, 15);
    c.lineTo(9.5, -10);
    c.lineTo(0, -5);
    c.lineTo(-9.5, -10);
    c.closePath();
    c.fill();
    c.stroke();
    c.restore();
  }
}
