import { Body, Box, ContactMaterial, Cylinder, Material, Plane, Quaternion, SAPBroadphase, Vec3, World } from "cannon-es";
import { START, WORLD_RADIUS, buildings, hubRadius, lines, props, stopPlaces, trees, type PropKind } from "./layout";

export type VehicleKind = "car" | "auto";

export type Input = { throttle: number; steer: number; handbrake: boolean; boost: boolean };

type Tuning = { top: number; boostTop: number; accel: number; turn: number; grip: number; halfW: number; halfL: number };

export const tuning: Record<VehicleKind, Tuning> = {
  car: { top: 25, boostTop: 36, accel: 17, turn: 2.05, grip: 7.5, halfW: 0.95, halfL: 2.05 },
  // Slower, but it turns on a coin, like the real thing.
  auto: { top: 20, boostTop: 28, accel: 15, turn: 2.7, grip: 9, halfW: 0.8, halfL: 1.45 },
};

const BRAKE = 34;
const STEP = 1 / 60;
const Y_AXIS = new Vec3(0, 1, 0);

export class DrivePhysics {
  readonly world = new World({ gravity: new Vec3(0, -22, 0) });
  readonly props: { kind: PropKind; body: Body; home: Vec3; homeQ: Quaternion }[] = [];
  car!: Body;
  kind: VehicleKind = "car";
  input: Input = { throttle: 0, steer: 0, handbrake: false, boost: false };
  heading = START.heading;
  /** Signed speed along the car, and sideways slip, in units per second. */
  speed = 0;
  slip = 0;
  onHit?: (strength: number) => void;

  private matCar = new Material("car");
  private matGround = new Material("ground");
  private matProp = new Material("prop");

  constructor() {
    const w = this.world;
    w.broadphase = new SAPBroadphase(w);
    w.allowSleep = true;
    w.defaultContactMaterial.friction = 0.3;
    w.addContactMaterial(new ContactMaterial(this.matCar, this.matGround, { friction: 0, restitution: 0 }));
    w.addContactMaterial(new ContactMaterial(this.matCar, this.matProp, { friction: 0.1, restitution: 0.25 }));
    w.addContactMaterial(new ContactMaterial(this.matProp, this.matGround, { friction: 0.5, restitution: 0.25 }));

    const ground = new Body({ mass: 0, material: this.matGround, shape: new Plane() });
    ground.quaternion.setFromEuler(-Math.PI / 2, 0, 0);
    w.addBody(ground);

    for (const b of buildings) this.addStaticBox(b.x, b.z, b.w / 2, b.d / 2, b.h / 2, b.rot);
    for (const t of trees) this.addStaticPost(t.x, t.z, t.r);
    for (const poles of lines) for (const p of poles) this.addStaticPost(p.x, p.z, 0.4);
    for (const s of stopPlaces) this.addStaticBox(s.site.x, s.site.z, 6.5, 4.6, 4, s.facing);
    this.addStaticPost(0, 0, hubRadius);

    for (const p of props) this.addProp(p.kind, p.x, p.y, p.z, p.rot);
    this.setVehicle("car");
    w.addEventListener("preStep", () => this.drive(STEP));
  }

  private addStaticBox(x: number, z: number, hw: number, hd: number, hh: number, rot: number) {
    const b = new Body({ mass: 0, shape: new Box(new Vec3(hw, hh, hd)), position: new Vec3(x, hh, z) });
    b.quaternion.setFromAxisAngle(Y_AXIS, rot);
    this.world.addBody(b);
  }

  private addStaticPost(x: number, z: number, r: number) {
    this.world.addBody(new Body({ mass: 0, shape: new Cylinder(r, r, 6, r > 2 ? 20 : 8), position: new Vec3(x, 3, z) }));
  }

  private addProp(kind: PropKind, x: number, y: number, z: number, rot: number) {
    const shape =
      kind === "crate"
        ? new Box(new Vec3(0.6, 0.6, 0.6))
        : kind === "drum"
          ? new Cylinder(0.48, 0.48, 1.3, 10)
          : kind === "stump"
            ? new Cylinder(0.09, 0.09, 2.1, 6)
            : new Cylinder(0.12, 0.4, 0.95, 8);
    const height = kind === "cone" ? 0.48 : y;
    const mass = { crate: 0.7, drum: 0.9, stump: 0.25, cone: 0.25 }[kind];
    const body = new Body({
      mass,
      shape,
      material: this.matProp,
      position: new Vec3(x, height, z),
      linearDamping: 0.08,
      angularDamping: 0.25,
      allowSleep: true,
      sleepSpeedLimit: 0.35,
      sleepTimeLimit: 0.4,
    });
    body.quaternion.setFromAxisAngle(Y_AXIS, rot);
    this.world.addBody(body);
    body.sleep();
    this.props.push({ kind, body, home: body.position.clone(), homeQ: body.quaternion.clone() });
  }

  setVehicle(kind: VehicleKind) {
    const at = this.car?.position.clone() ?? new Vec3(START.x, 0.62, START.z);
    if (this.car) this.world.removeBody(this.car);
    this.kind = kind;
    const t = tuning[kind];
    const car = new Body({ mass: 9, material: this.matCar, shape: new Box(new Vec3(t.halfW, 0.6, t.halfL)), position: at, allowSleep: false });
    car.angularFactor = new Vec3(0, 1, 0);
    car.linearDamping = 0;
    car.angularDamping = 0;
    car.quaternion.setFromAxisAngle(Y_AXIS, this.heading);
    car.addEventListener("collide", (e: { contact: { getImpactVelocityAlongNormal(): number }; body: Body }) => {
      if (e.body.shapes[0] instanceof Plane) return;
      const hit = Math.abs(e.contact.getImpactVelocityAlongNormal());
      if (hit > 3) this.onHit?.(hit);
    });
    this.world.addBody(car);
    this.car = car;
  }

  place(x: number, z: number, heading: number) {
    this.heading = heading;
    this.speed = this.slip = 0;
    this.car.position.set(x, 0.62, z);
    this.car.previousPosition.copy(this.car.position);
    this.car.interpolatedPosition.copy(this.car.position);
    this.car.velocity.setZero();
    this.car.angularVelocity.setZero();
    this.car.quaternion.setFromAxisAngle(Y_AXIS, heading);
  }

  resetProps() {
    for (const p of this.props) {
      p.body.position.copy(p.home);
      p.body.quaternion.copy(p.homeQ);
      p.body.velocity.setZero();
      p.body.angularVelocity.setZero();
      p.body.sleep();
    }
  }

  /** Arcade handling: full control along the car, limited grip across it. */
  private drive(dt: number) {
    const { car, input } = this;
    const t = tuning[this.kind];
    const q = car.quaternion;
    this.heading = Math.atan2(2 * (q.w * q.y + q.x * q.z), 1 - 2 * (q.y * q.y + q.x * q.x));
    const fx = Math.sin(this.heading);
    const fz = Math.cos(this.heading);
    let along = car.velocity.x * fx + car.velocity.z * fz;
    let across = car.velocity.x * fz - car.velocity.z * fx;

    const top = input.boost && input.throttle > 0 ? t.boostTop : t.top;
    if (input.throttle !== 0) {
      const braking = along * input.throttle < -0.5;
      const limit = input.throttle > 0 ? top : t.top * 0.45;
      const room = Math.max(0, 1 - Math.pow(Math.abs(along) / limit, 2));
      along += input.throttle * (braking ? BRAKE : t.accel * (input.boost ? 1.5 : 1) * room) * dt;
    }
    if (Math.abs(along) > top) along += (Math.sign(along) * top - along) * Math.min(1, 1.6 * dt);
    along *= Math.exp(-(input.handbrake ? 1.5 : input.throttle === 0 ? 0.85 : 0.05) * dt);
    across *= Math.exp(-(input.handbrake ? 1.5 : t.grip) * dt);

    const pace = Math.min(1, Math.abs(along) / 6);
    const calm = 1 / (1 + Math.pow(Math.abs(along) / 30, 2) * 0.9);
    const yaw = input.steer * t.turn * pace * calm * (along < -0.2 ? -1 : 1) * (input.handbrake ? 1.45 : 1);
    car.angularVelocity.y += (yaw - car.angularVelocity.y) * Math.min(1, 11 * dt);

    car.velocity.x = fx * along + fz * across;
    car.velocity.z = fz * along - fx * across;

    // Edge of the map: slide along it instead of stopping dead.
    const r = Math.hypot(car.position.x, car.position.z);
    if (r > WORLD_RADIUS - 2.5) {
      const nx = car.position.x / r;
      const nz = car.position.z / r;
      const out = car.velocity.x * nx + car.velocity.z * nz;
      if (out > 0) {
        car.velocity.x -= nx * out * 1.3;
        car.velocity.z -= nz * out * 1.3;
      }
    }
    this.speed = along;
    this.slip = across;
  }

  step(dt: number) {
    this.world.step(STEP, dt, 4);
  }
}
