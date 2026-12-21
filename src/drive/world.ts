import * as THREE from "three";
import { mergeGeometries } from "three/examples/jsm/utils/BufferGeometryUtils.js";
import { AMBER, FOG, SIGNAL, bake, canvasTexture, kit, std, strip, wordMesh } from "./kit";
import { makeLandmarks, signHeight, type Lamps, type Landmark } from "./landmarks";
import {
  HUB_RING, PAD_RADIUS, ROAD_HALF, WORLD_RADIUS, buildings, lines, loop, seeded, stopPlaces, streets, trees, type Vec2,
} from "./layout";
import { stopContent } from "./stops";

/* ---------- textures ---------- */

const COLS = 8;
const ROWS = 16;

const repeat = (t: THREE.Texture) => {
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  return t;
};

/** Which windows are lit. One tile is 8 windows wide and 16 floors tall. */
const windowTexture = () => {
  const rnd = seeded(11);
  const warm = ["#ffca7a", "#ffb547", "#ffe2ae", "#ff9f45", "#9fe9e6"];
  return repeat(
    canvasTexture(256, 512, (c) => {
      c.fillStyle = "#000";
      c.fillRect(0, 0, 256, 512);
      for (let y = 0; y < ROWS; y++)
        for (let x = 0; x < COLS; x++) {
          if (rnd() > 0.55) continue;
          c.globalAlpha = 0.45 + rnd() * 0.55;
          c.fillStyle = warm[Math.floor(rnd() * warm.length)];
          c.fillRect(x * 32 + 7, y * 32 + 8, 18, 15);
        }
    }),
  );
};

const facadeTexture = () =>
  repeat(
    canvasTexture(256, 512, (c) => {
      c.fillStyle = "#8b93a8";
      c.fillRect(0, 0, 256, 512);
      for (let y = 0; y < ROWS; y++) {
        c.fillStyle = "#79819a";
        c.fillRect(0, y * 32, 256, 3);
        c.fillStyle = "#3a435c";
        for (let x = 0; x < COLS; x++) c.fillRect(x * 32 + 7, y * 32 + 8, 18, 15);
      }
    }),
  );

const glowTexture = () =>
  canvasTexture(128, 128, (c) => {
    const g = c.createRadialGradient(64, 64, 0, 64, 64, 64);
    g.addColorStop(0, "rgba(255,255,255,1)");
    g.addColorStop(0.35, "rgba(255,255,255,.35)");
    g.addColorStop(1, "rgba(255,255,255,0)");
    c.fillStyle = g;
    c.fillRect(0, 0, 128, 128);
  });

/* ---------- shaders ---------- */

/** Overhead line: dark until power runs along it from the tower, then carrying pulses. */
const wireMaterial = (length: number) =>
  new THREE.ShaderMaterial({
    uniforms: { uPower: { value: 0 }, uTime: { value: 0 }, uLen: { value: length }, uFog: { value: new THREE.Color(FOG) } },
    vertexShader: `varying vec2 vUv; varying float vDist;
      void main(){ vUv = uv; vec4 p = modelViewMatrix * vec4(position, 1.); vDist = -p.z; gl_Position = projectionMatrix * p; }`,
    fragmentShader: `uniform float uPower, uTime, uLen; uniform vec3 uFog; varying vec2 vUv; varying float vDist;
      void main(){
        float on = 1. - smoothstep(uPower - .01, uPower + .002, vUv.x);
        float run = fract(vUv.x * uLen / 26. - uTime * .75);
        float pulse = smoothstep(.8, 1., run) * on;
        float tip = smoothstep(.05, 0., abs(vUv.x - uPower)) * step(.001, uPower) * step(uPower, .999);
        vec3 c = mix(vec3(.04, .06, .12), vec3(1., .38, .07), on);
        c += vec3(1., .75, .4) * (pulse + tip * 2.);
        gl_FragColor = vec4(mix(c, uFog, smoothstep(60., 210., vDist) * (1. - on * .6)), 1.);
        #include <colorspace_fragment>
      }`,
  });

const skyMaterial = () =>
  new THREE.ShaderMaterial({
    side: THREE.BackSide,
    depthWrite: false,
    uniforms: { uGlow: { value: 0 } },
    vertexShader: `varying vec3 vP; void main(){ vP = normalize(position); gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }`,
    fragmentShader: `varying vec3 vP; uniform float uGlow;
      float h(vec2 p){ return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
      void main(){
        float y = max(vP.y, 0.);
        vec3 c = mix(vec3(.0033, .006, .0177), vec3(.0009, .0013, .0036), smoothstep(0., .5, y));
        c += vec3(.12, .045, .01) * (.16 + uGlow) * pow(1. - y, 9.);
        vec2 g = vec2(atan(vP.z, vP.x) * 60., vP.y * 90.);
        vec2 id = floor(g); float r = h(id);
        float star = step(.985, r) * smoothstep(.22, .0, length(fract(g) - .5)) * smoothstep(.08, .4, y);
        gl_FragColor = vec4(c + star * vec3(.6, .7, 1.) * (r - .985) * 50., 1.);
        #include <colorspace_fragment>
      }`,
  });

/** Soft glow around a live wire: brightest where the tube faces the camera, gone at its edge. */
const haloMaterial = () =>
  new THREE.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
    uniforms: { uA: { value: 0 } },
    vertexShader: `varying vec3 vN; varying vec3 vV;
      void main(){ vec4 p = modelViewMatrix * vec4(position, 1.); vN = normalize(normalMatrix * normal); vV = normalize(-p.xyz); gl_Position = projectionMatrix * p; }`,
    fragmentShader: `varying vec3 vN; varying vec3 vV; uniform float uA;
      void main(){ gl_FragColor = vec4(1., .42, .08, uA * pow(max(dot(normalize(vN), normalize(vV)), 0.), 3.)); }`,
  });

const beamMaterial = () =>
  new THREE.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    side: THREE.DoubleSide,
    blending: THREE.AdditiveBlending,
    uniforms: { uA: { value: 0.34 }, uC: { value: new THREE.Color(SIGNAL) } },
    vertexShader: "varying float vY; void main(){ vY = uv.y; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }",
    fragmentShader: "varying float vY; uniform float uA; uniform vec3 uC; void main(){ gl_FragColor = vec4(uC, uA * pow(1. - vY, 2.2)); }",
  });

/* ---------- the whole city ---------- */

export type World = {
  root: THREE.Group;
  /** `line` runs power along the wire and `city` lights the stop, both 0 to 1. */
  setPower(i: number, line: number, city: number): void;
  /** Share of the city that is lit, 0 to 1. */
  setCity(total: number): void;
  tick(t: number): void;
};

export function buildWorld(renderer: THREE.WebGLRenderer): World {
  const root = new THREE.Group();
  const glow = glowTexture();
  const rnd = seeded(99);
  const steel = std("#7b8398", { roughness: 0.5, metalness: 0.4 });
  const slate = std("#454d63", { roughness: 0.7 });
  const pale = std("#aab4cb", { roughness: 0.6 });
  const coal = std("#151b2c", { roughness: 0.8 });

  const flat = (g: THREE.BufferGeometry, m: THREE.Material) => {
    const x = new THREE.Mesh(g, m);
    x.receiveShadow = true;
    root.add(x);
    return x;
  };

  /* ground */
  const paving = repeat(
    canvasTexture(256, 256, (c) => {
      c.fillStyle = "#fff";
      c.fillRect(0, 0, 256, 256);
      for (let i = 0; i < 900; i++) {
        c.fillStyle = `rgba(0,0,0,${rnd() * 0.07})`;
        c.fillRect(rnd() * 256, rnd() * 256, 3 + rnd() * 9, 3 + rnd() * 9);
      }
      c.strokeStyle = "rgba(0,0,0,.28)";
      c.lineWidth = 2;
      c.strokeRect(0, 0, 256, 256);
      c.strokeRect(0, 0, 128, 256);
    }),
  );
  paving.repeat.set(58, 58);
  paving.anisotropy = Math.min(8, renderer.capabilities.getMaxAnisotropy());
  flat(new THREE.CircleGeometry(WORLD_RADIUS + 90, 72).rotateX(-Math.PI / 2), std("#3b4358", { map: paving, roughness: 0.95 }));

  /* roads */
  const asphalt = std("#1d202a", { roughness: 0.62, metalness: 0.12 });
  const kerb = std("#7d859a", { roughness: 0.8 });
  const ringRoad = (inner: number, outer: number, y: number) => new THREE.RingGeometry(inner, outer, 72).rotateX(-Math.PI / 2).translate(0, y, 0);
  flat(strip(loop, ROAD_HALF * 2 + 0.9, 0.02, 420), kerb);
  streets.forEach((s) => flat(strip(s, ROAD_HALF * 2 + 0.9, 0.016, 50), kerb));
  flat(ringRoad(HUB_RING - ROAD_HALF - 0.45, HUB_RING + ROAD_HALF + 0.45, 0.024), kerb);
  flat(strip(loop, ROAD_HALF * 2, 0.05, 420), asphalt);
  streets.forEach((s, i) => flat(strip(s, ROAD_HALF * 2, 0.056 + i * 0.004, 50), asphalt));
  flat(ringRoad(HUB_RING - ROAD_HALF, HUB_RING + ROAD_HALF, 0.072), asphalt);

  const dashAt: THREE.Matrix4[] = [];
  const dash = (curve: THREE.Curve<THREE.Vector3>, from: number, to: number) => {
    const n = Math.floor((curve.getLength() * (to - from)) / 5.4);
    for (let i = 0; i < n; i++) {
      const u = from + ((i + 0.5) / n) * (to - from);
      const p = curve.getPointAt(u);
      const t = curve.getTangentAt(u);
      dashAt.push(new THREE.Matrix4().makeRotationY(Math.atan2(t.x, t.z)).setPosition(p.x, 0.085, p.z));
    }
  };
  dash(loop, 0, 1);
  dash(streets[0], 0.18, 0.84);
  dash(streets[1], 0.12, 0.88);
  dash(streets[2], 0.1, 0.9);
  const dashes = new THREE.InstancedMesh(new THREE.PlaneGeometry(0.2, 2.3).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ color: "#a08a5e" }), dashAt.length);
  dashAt.forEach((m, i) => dashes.setMatrixAt(i, m));
  root.add(dashes);

  /* street lamps: the pool of light is painted on the ground, which costs far less than a real light */
  const lampSpots: (Vec2 & { rot: number })[] = [];
  const lampAlong = (curve: THREE.Curve<THREE.Vector3>, every: number, from = 0, to = 1) => {
    const n = Math.round((curve.getLength() * (to - from)) / every);
    for (let i = 0; i < n; i++) {
      const u = from + ((i + 0.5) / n) * (to - from);
      const p = curve.getPointAt(u);
      const t = curve.getTangentAt(u);
      const s = i % 2 ? 1 : -1;
      const o = s * (ROAD_HALF + 1);
      const at = { x: p.x + t.z * o, z: p.z - t.x * o };
      if (stopPlaces.some((q) => Math.hypot(q.pad.x - at.x, q.pad.z - at.z) < PAD_RADIUS + 2.5 || Math.hypot(q.gate.x - at.x, q.gate.z - at.z) < 8)) continue;
      if (Math.hypot(at.x, at.z) < HUB_RING + ROAD_HALF + 1) continue;
      // The arm reaches back over the road
      lampSpots.push({ ...at, rot: Math.atan2(-t.z * s, t.x * s) });
    }
  };
  lampAlong(loop, 19);
  lampAlong(streets[0], 15, 0.25, 0.85);
  lampAlong(streets[1], 17, 0.2, 0.85);
  lampAlong(streets[2], 17, 0.2, 0.85);
  const postGeo = mergeGeometries([
    new THREE.CylinderGeometry(0.07, 0.11, 6, 6).translate(0, 3, 0),
    new THREE.CylinderGeometry(0.05, 0.05, 2.4, 5).rotateX(Math.PI / 2).translate(0, 5.95, 1.1),
  ]);
  const posts = new THREE.InstancedMesh(postGeo, slate, lampSpots.length);
  const heads = new THREE.InstancedMesh(new THREE.BoxGeometry(0.34, 0.1, 0.8).translate(0, 5.88, 2.1), new THREE.MeshBasicMaterial({ color: "#ffd9a0" }), lampSpots.length);
  const poolMat = new THREE.MeshBasicMaterial({ map: glow, color: "#ff9f40", transparent: true, opacity: 0.3, depthWrite: false, blending: THREE.AdditiveBlending });
  const pools = new THREE.InstancedMesh(new THREE.PlaneGeometry(16, 16).rotateX(-Math.PI / 2).translate(0, 0.1, 3), poolMat, lampSpots.length);
  lampSpots.forEach((l, i) => {
    const m = new THREE.Matrix4().makeRotationY(l.rot).setPosition(l.x, 0, l.z);
    posts.setMatrixAt(i, m);
    heads.setMatrixAt(i, m);
    pools.setMatrixAt(i, m);
  });
  root.add(posts, heads, pools);

  /* buildings: one merged mesh per district, so each can light up on its own */
  const windows = windowTexture();
  const facade = facadeTexture();
  const cityMats = stopPlaces.map(
    () => new THREE.MeshStandardMaterial({ map: facade, color: "#8a8fa6", roughness: 0.8, emissive: "#ffffff", emissiveMap: windows, emissiveIntensity: 0.03 }),
  );
  const facadeUv = (g: THREE.BufferGeometry, w: number, h: number, d: number) => {
    const u0 = Math.floor(rnd() * COLS) / COLS;
    const v0 = Math.floor(rnd() * ROWS) / ROWS;
    const uv = g.getAttribute("uv");
    const n = g.getAttribute("normal");
    for (let i = 0; i < uv.count; i++) {
      if (Math.abs(n.getY(i)) > 0.5) uv.setXY(i, 0.01, 0.012);
      else {
        const wide = Math.max(2, Math.round((Math.abs(n.getX(i)) > 0.5 ? d : w) / 1.7)) / COLS;
        uv.setXY(i, u0 + uv.getX(i) * wide, v0 + (uv.getY(i) * Math.max(2, Math.round(h / 1.75))) / ROWS);
      }
    }
    return g;
  };
  const tanks: THREE.BufferGeometry[] = [];
  stopPlaces.forEach((_, d) => {
    const geos = buildings
      .filter((b) => b.district === d)
      .map((b) => {
        const turn = new THREE.Matrix4().makeRotationY(b.rot);
        // Black rooftop water tanks, like on most houses in the city
        for (let i = 0, n = 1 + Math.floor(rnd() * 2); i < n; i++) {
          const on = new THREE.Vector3((rnd() - 0.5) * b.w * 0.55, b.h + 0.65, (rnd() - 0.5) * b.d * 0.55).applyMatrix4(turn);
          tanks.push(new THREE.CylinderGeometry(0.62, 0.7, 1.3, 10).translate(on.x + b.x, on.y, on.z + b.z));
        }
        return facadeUv(new THREE.BoxGeometry(b.w, b.h, b.d), b.w, b.h, b.d).applyMatrix4(turn.setPosition(b.x, b.h / 2, b.z));
      });
    if (!geos.length) return;
    const m = new THREE.Mesh(mergeGeometries(geos), cityMats[d]);
    m.castShadow = m.receiveShadow = true;
    root.add(m);
  });
  const tankMesh = new THREE.Mesh(mergeGeometries(tanks), coal);
  tankMesh.castShadow = true;
  root.add(tankMesh);

  /* skyline beyond the fence */
  const farMat = new THREE.MeshStandardMaterial({ color: "#262b3d", roughness: 1, emissive: "#ffffff", emissiveMap: windows, emissiveIntensity: 0.05 });
  const far: THREE.BufferGeometry[] = [];
  for (let i = 0; i < 90; i++) {
    const a = (i / 90) * Math.PI * 2 + rnd() * 0.05;
    const r = WORLD_RADIUS + 16 + rnd() * 40;
    const w = 9 + rnd() * 9;
    const h = 12 + rnd() * rnd() * 46;
    far.push(facadeUv(new THREE.BoxGeometry(w, h, w), w, h, w).applyMatrix4(new THREE.Matrix4().makeRotationY(-a).setPosition(Math.cos(a) * r, h / 2, Math.sin(a) * r)));
  }
  root.add(new THREE.Mesh(mergeGeometries(far), farMat));

  /* fence */
  const fence = new THREE.Mesh(new THREE.CylinderGeometry(WORLD_RADIUS, WORLD_RADIUS, 0.9, 96, 1, true), std("#39445f", { side: THREE.DoubleSide }));
  fence.position.y = 0.45;
  root.add(fence, new THREE.Mesh(new THREE.TorusGeometry(WORLD_RADIUS, 0.06, 5, 160).rotateX(Math.PI / 2).translate(0, 1.1, 0), new THREE.MeshBasicMaterial({ color: "#2b8f8e" })));

  /* trees */
  const trunk = new THREE.InstancedMesh(new THREE.CylinderGeometry(0.16, 0.26, 2.4, 6).translate(0, 1.2, 0), std("#3a2c26"), trees.length);
  const leafGeo = mergeGeometries([
    new THREE.IcosahedronGeometry(1.5, 0).translate(0, 3, 0),
    new THREE.IcosahedronGeometry(1.15, 0).translate(0.9, 3.7, 0.3),
    new THREE.IcosahedronGeometry(1.05, 0).translate(-0.7, 3.9, -0.4),
  ]);
  const leaves = new THREE.InstancedMesh(leafGeo, std("#ffffff", { flatShading: true }), trees.length);
  trees.forEach((t, i) => {
    const m = new THREE.Matrix4().makeRotationY(i * 1.9).scale(new THREE.Vector3(t.s, t.s, t.s)).setPosition(t.x, 0, t.z);
    trunk.setMatrixAt(i, m);
    leaves.setMatrixAt(i, m);
    leaves.setColorAt(i, new THREE.Color().setHSL(0.34 + rnd() * 0.08, 0.34, 0.26 + rnd() * 0.1));
  });
  trunk.castShadow = leaves.castShadow = true;
  root.add(trunk, leaves);

  /* hub: the tower every line starts from, and the name */
  const TOP = 19;
  const hub = new THREE.Group();
  const hk = kit(hub);
  const island = HUB_RING - ROAD_HALF;
  hk.tube(island + 0.1, island + 0.3, 0.5, kerb, 0, 0.25, 0, 48);
  hk.tube(island - 0.4, island - 0.4, 0.52, std("#2b4438"), 0, 0.27, 0, 48);
  for (const [x, z] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) {
    const a = new THREE.Vector3(x * 2.7, 0.5, z * 2.7);
    const b = new THREE.Vector3(x * 0.5, TOP, z * 0.5);
    const leg = hk.tube(0.13, 0.2, a.distanceTo(b), steel, 0, 0, 0, 6);
    leg.position.copy(a).add(b).multiplyScalar(0.5);
    leg.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), b.clone().sub(a).normalize());
  }
  for (let i = 0; i < 6; i++) {
    const f = i / 6;
    hk.add(new THREE.TorusGeometry((2.7 - 2.2 * f) * Math.SQRT2, 0.08, 5, 4), steel, 0, 0.8 + f * (TOP - 1), 0, [Math.PI / 2, 0, Math.PI / 4]);
  }
  for (const y of [13.4, 16.2]) {
    const w = 7.4 - (y - 13.4) * 0.8;
    hk.box(w, 0.22, 0.4, steel, 0, y, 0);
    hk.box(0.4, 0.22, w, steel, 0, y, 0);
  }
  hk.add(new THREE.SphereGeometry(0.55, 16, 12), std("#ffcf86", { emissive: AMBER, emissiveIntensity: 1.5 }), 0, TOP + 0.4, 0);
  for (const facing of [0, Math.PI]) {
    const sign = new THREE.Group();
    sign.userData.live = true;
    const word = wordMesh("Santhosh", 3, (t) => new THREE.MeshBasicMaterial({ map: t, transparent: true, color: "#f0f3fa", toneMapped: false }));
    const w = (word.geometry as THREE.PlaneGeometry).parameters.width;
    const dot = new THREE.Mesh(new THREE.BoxGeometry(0.6, 0.6, 0.3), new THREE.MeshBasicMaterial({ color: AMBER, toneMapped: false }));
    word.position.set(-0.3, 2, 0);
    dot.position.set(w / 2 - 0.1, 1.27, 0);
    sign.add(word, dot);
    sign.position.set(Math.sin(facing) * 6.6, 0.3, Math.cos(facing) * 6.6);
    sign.rotation.y = facing;
    hub.add(sign);
  }
  bake(hub);
  root.add(hub);

  /* stops */
  const build = makeLandmarks();
  const parts = stopPlaces.map((s, i) => {
    const g = new THREE.Group();
    const lamps: Lamps = {
      amber: std("#8a6330", { emissive: AMBER, emissiveIntensity: 0 }),
      teal: std("#2a6a72", { emissive: SIGNAL, emissiveIntensity: 0 }),
      white: std("#aeb6c8", { emissive: "#ffffff", emissiveIntensity: 0 }),
    };
    const mark: Landmark = build[s.id](g, lamps) || {};
    const lit = new Set<THREE.MeshStandardMaterial>();
    g.traverse((o) => {
      const m = (o as THREE.Mesh).material as THREE.MeshStandardMaterial | undefined;
      if (m?.userData?.lit) lit.add(m);
    });
    bake(g);
    g.position.set(s.site.x, 0, s.site.z);
    g.rotation.y = s.facing;
    root.add(g);

    // Driveway, pad, and the light that marks a stop with no power yet
    flat(strip(new THREE.LineCurve3(new THREE.Vector3(s.gate.x, 0, s.gate.z), new THREE.Vector3(s.pad.x, 0, s.pad.z)), 6.4, 0.046, 2), asphalt);
    flat(new THREE.CircleGeometry(PAD_RADIUS + 0.5, 48).rotateX(-Math.PI / 2).translate(s.pad.x, 0.062, s.pad.z), asphalt);
    const ringMat = new THREE.MeshBasicMaterial({ color: SIGNAL });
    const ring = new THREE.Mesh(new THREE.RingGeometry(PAD_RADIUS - 0.35, PAD_RADIUS, 64).rotateX(-Math.PI / 2), ringMat);
    ring.position.set(s.pad.x, 0.1, s.pad.z);
    const beamMat = beamMaterial();
    const beam = new THREE.Mesh(new THREE.CylinderGeometry(PAD_RADIUS - 0.2, PAD_RADIUS - 0.2, 26, 40, 1, true), beamMat);
    beam.position.set(s.pad.x, 13, s.pad.z);
    const pool = new THREE.Mesh(
      new THREE.PlaneGeometry(36, 36).rotateX(-Math.PI / 2),
      new THREE.MeshBasicMaterial({ map: glow, color: AMBER, transparent: true, opacity: 0, depthWrite: false, blending: THREE.AdditiveBlending }),
    );
    pool.position.set((s.pad.x + s.site.x) / 2, 0.12, (s.pad.z + s.site.z) / 2);
    root.add(ring, beam, pool);

    // Name sign, high enough to read from the road
    let signMat!: THREE.MeshBasicMaterial;
    const word = wordMesh(stopContent[i].sign, 2, (t) => (signMat = new THREE.MeshBasicMaterial({ map: t, transparent: true, side: THREE.DoubleSide, toneMapped: false })));
    word.position.set(s.site.x, signHeight[s.id] + 0.6, s.site.z);
    word.rotation.y = s.facing;
    root.add(word);

    // Overhead line, sagging between its poles
    const from = Math.atan2(s.site.x, s.site.z);
    const hang: THREE.Vector3[] = [new THREE.Vector3(Math.sin(from) * 2.6, 13.3, Math.cos(from) * 2.6)];
    for (const p of lines[i]) {
      hang.push(new THREE.Vector3(p.x, 11.6, p.z));
      const pole = new THREE.Group();
      const q = kit(pole);
      q.tube(0.13, 0.2, 11.6, steel, 0, 5.8, 0, 7);
      q.box(2.2, 0.16, 0.16, steel, 0, 11.1, 0);
      q.tube(0.09, 0.14, 0.44, pale, 0, 11.4, 0, 8);
      pole.position.set(p.x, 0, p.z);
      pole.rotation.y = from;
      bake(pole);
      root.add(pole);
    }
    // Drop from the last pole to the near side of the landmark
    const last = lines[i][lines[i].length - 1];
    const gap = Math.hypot(last.x - s.site.x, last.z - s.site.z);
    hang.push(new THREE.Vector3(s.site.x + ((last.x - s.site.x) / gap) * 4.6, 4.4, s.site.z + ((last.z - s.site.z) / gap) * 4.6));
    const pts: THREE.Vector3[] = [];
    for (let a = 0; a < hang.length - 1; a++)
      for (let k = 0; k < 10; k++) {
        const p = hang[a].clone().lerp(hang[a + 1], k / 10);
        p.y -= Math.sin((k / 10) * Math.PI) * hang[a].distanceTo(hang[a + 1]) * 0.06;
        pts.push(p);
      }
    pts.push(hang[hang.length - 1]);
    const path = new THREE.CatmullRomCurve3(pts, false, "catmullrom", 0.2);
    const wire = wireMaterial(path.getLength());
    const halo = haloMaterial();
    const haloMesh = new THREE.Mesh(new THREE.TubeGeometry(path, pts.length * 2, 0.75, 8), halo);
    haloMesh.visible = false;
    root.add(new THREE.Mesh(new THREE.TubeGeometry(path, pts.length * 2, 0.12, 5), wire), haloMesh);

    return { lamps, mark, lit: [...lit], ringMat, ring, beam, beamMat, pool, signMat, wire, halo, haloMesh, power: 0 };
  });

  /* sky */
  const skyMat = skyMaterial();
  const sky = new THREE.Mesh(new THREE.SphereGeometry(420, 32, 20), skyMat);
  sky.renderOrder = -1;
  root.add(sky);

  const teal = new THREE.Color(SIGNAL);
  const amber = new THREE.Color(AMBER);
  const signOff = new THREE.Color("#a3adc6");
  const signOn = new THREE.Color("#ffd796");

  const world: World = {
    root,
    setPower(i, line, city) {
      const p = parts[i];
      p.power = city;
      p.lamps.amber.emissiveIntensity = city * 1.25;
      p.lamps.teal.emissiveIntensity = city * 0.95;
      p.lamps.white.emissiveIntensity = city * 0.75;
      for (const m of p.lit) m.emissiveIntensity = m.userData.lit[0] + (m.userData.lit[1] - m.userData.lit[0]) * city;
      cityMats[i].emissiveIntensity = 0.03 + city * 0.95;
      p.ringMat.color.copy(teal).lerp(amber, city);
      p.beamMat.uniforms.uC.value.copy(teal).lerp(amber, city);
      p.beamMat.uniforms.uA.value = 0.34 * (1 - city);
      p.beam.visible = city < 0.99;
      p.pool.material.opacity = city * 0.4;
      p.signMat.color.copy(signOff).lerp(signOn, city);
      p.wire.uniforms.uPower.value = line;
      p.halo.uniforms.uA.value = city * 0.42;
      p.haloMesh.visible = city > 0.01;
    },
    setCity(total) {
      farMat.emissiveIntensity = 0.05 + total * 0.6;
      skyMat.uniforms.uGlow.value = total * 0.75;
      poolMat.opacity = 0.3 + total * 0.12;
    },
    tick(t) {
      parts.forEach((p, i) => {
        p.mark.tick?.(t, p.power);
        const s = p.power > 0.5 ? 1 : 1 + Math.sin(t * 2.4 + i) * 0.035;
        p.ring.scale.set(s, 1, s);
        p.wire.uniforms.uTime.value = t;
      });
    },
  };
  parts.forEach((_, i) => world.setPower(i, 0, 0));
  world.setCity(0);
  return world;
}
