import * as THREE from "three";
import { certificates, skills } from "@/data/portfolio";
import { FONT, SIGNAL, kit, photo, std } from "./kit";

/** The nine things you drive to. Each is built around its own origin, facing +z, inside about 13 x 9 units. */

export type Lamps = { amber: THREE.MeshStandardMaterial; teal: THREE.MeshStandardMaterial; white: THREE.MeshStandardMaterial };
export type Landmark = { tick?: (t: number, power: number) => void };
type Build = (g: THREE.Group, l: Lamps) => Landmark | void;

/** Height of the name sign above each landmark. */
export const signHeight: Record<string, number> = {
  work: 7.2,
  jourvia: 8.8,
  localclaude: 6.8,
  habex: 8.8,
  fraudshield: 9.4,
  timetracker: 13.8,
  skills: 8.8,
  certificates: 7.8,
  contact: 6.4,
};

export const makeLandmarks = (): Record<string, Build> => {
  const steel = std("#7b8398", { roughness: 0.5, metalness: 0.4 });
  const slate = std("#4a5370", { roughness: 0.7 });
  const pale = std("#aab4cb", { roughness: 0.6 });
  const coal = std("#151b2c", { roughness: 0.8 });

  return {
    // Two distribution cabinets and a transformer
    work: (g, l) => {
      const k = kit(g);
      for (const x of [-3.6, 0]) {
        k.box(3, 5.4, 2.4, slate, x, 2.7, 0);
        k.box(2.5, 1.5, 0.08, l.teal, x, 4.1, 1.24);
        for (let i = 0; i < 4; i++) k.box(0.36, 0.5, 0.1, i % 3 ? l.amber : l.teal, x - 0.93 + i * 0.62, 2.5, 1.23);
        k.box(2.5, 1.3, 0.06, coal, x, 1.1, 1.23);
      }
      k.box(3.4, 2.6, 2.6, steel, 4.1, 1.7, 0);
      for (let i = 0; i < 6; i++) k.box(0.16, 2.2, 3.1, slate, 2.75 + i * 0.54, 1.7, 0);
      for (const i of [-1, 0, 1]) {
        k.tube(0.16, 0.24, 1.5, pale, 4.1 + i, 3.7, 0, 10);
        k.add(new THREE.SphereGeometry(0.26, 12, 10), l.amber, 4.1 + i, 4.6, 0);
      }
    },

    // Hills, a tent and map pins
    jourvia: (g, l) => {
      const k = kit(g);
      const rock = std("#5b6478", { flatShading: true });
      const snow = std("#dfe7f5", { flatShading: true });
      k.add(new THREE.ConeGeometry(4.6, 7.4, 7), rock, -2.4, 3.7, -1.2);
      k.add(new THREE.ConeGeometry(1.5, 2.45, 7), snow, -2.4, 6.24, -1.2);
      k.add(new THREE.ConeGeometry(3.4, 5, 6), rock, 2.8, 2.5, -1.4);
      k.add(new THREE.ConeGeometry(0.97, 1.44, 6), snow, 2.8, 4.32, -1.4);
      k.add(new THREE.ConeGeometry(1.5, 1.7, 4), l.amber, 3.2, 0.85, 2.6, [0, Math.PI / 4, 0]);
      const pins = [-4.8, 0.2].map((x, i) => {
        const pin = new THREE.Group();
        pin.userData.live = true;
        const q = kit(pin);
        const m = i ? l.amber : l.teal;
        q.add(new THREE.ConeGeometry(0.62, 1.7, 16), m, 0, 0.85, 0, [Math.PI, 0, 0]);
        q.add(new THREE.SphereGeometry(0.74, 20, 16), m, 0, 2, 0);
        q.add(new THREE.SphereGeometry(0.3, 12, 10), l.white, 0, 2, 0.56);
        pin.position.set(x, 0.2, i ? 3.2 : 2.8);
        g.add(pin);
        return pin;
      });
      return { tick: (t, p) => pins.forEach((x, i) => (x.position.y = 0.2 + p * (0.35 + Math.sin(t * 2.2 + i * 1.7) * 0.28))) };
    },

    // Design frames on easels
    localclaude: (g, l) => {
      const k = kit(g);
      const paper = std("#e9ecf4", { emissive: "#e9ecf4", emissiveIntensity: 0.05 });
      paper.userData.lit = [0.05, 0.32];
      const frames = [
        [-4.3, 2.7, 3, 3.6, 0.28],
        [-0.5, 3.6, 3.6, 2.4, 0],
        [3.9, 2.8, 2.7, 4, -0.26],
        [-0.4, 1.1, 3.2, 1.4, 0.06],
      ];
      frames.forEach(([x, y, w, h, r], i) => {
        const f = new THREE.Group();
        f.position.set(x, y, i === 3 ? 1.6 : 0);
        f.rotation.y = r;
        g.add(f);
        const q = kit(f);
        q.box(w + 0.24, h + 0.24, 0.16, coal, 0, 0, 0);
        q.box(w, h, 0.05, paper, 0, 0, 0.1);
        q.box(w * 0.84, h * 0.3, 0.05, i % 2 ? l.teal : l.amber, 0, h * 0.26, 0.14);
        q.box(w * 0.5, h * 0.07, 0.05, slate, -w * 0.17, -h * 0.03, 0.14);
        q.box(w * 0.38, h * 0.2, 0.05, i % 2 ? l.amber : l.teal, -w * 0.23, -h * 0.28, 0.14);
        q.box(w * 0.38, h * 0.2, 0.05, steel, w * 0.23, -h * 0.28, 0.14);
        if (i !== 3) for (const s of [-1, 1]) q.tube(0.07, 0.07, y - h / 2 + 0.1, steel, s * w * 0.36, -h / 2 - (y - h / 2) / 2, -0.1, 6);
      });
    },

    // Stacks of coins, each taller than the last
    habex: (g, l) => {
      const k = kit(g);
      const gold = std("#c98a24", { metalness: 0.55, roughness: 0.35 });
      [3, 5, 8, 12].forEach((n, c) => {
        for (let i = 0; i < n; i++)
          k.tube(1.15, 1.15, 0.36, i % 2 ? gold : l.amber, -4.3 + c * 2.85 + Math.sin(i * 7 + c) * 0.06, 0.22 + i * 0.42, Math.cos(i * 5 + c) * 0.06, 26);
      });
      const coin = new THREE.Group();
      coin.userData.live = true;
      const q = kit(coin);
      q.tube(1, 1, 0.24, l.amber, 0, 0, 0, 28, [Math.PI / 2, 0, 0]);
      q.box(0.24, 0.9, 0.32, gold, 0, 0, 0);
      coin.position.set(4.25, 6.7, 0);
      g.add(coin);
      return {
        tick: (t, p) => {
          coin.rotation.y = t * (0.4 + p * 1.6);
          coin.position.y = 6.7 + Math.sin(t * 2) * 0.16 * p;
        },
      };
    },

    // A shield with a scanning ring
    fraudshield: (g, l) => {
      const k = kit(g);
      const s = new THREE.Shape();
      s.moveTo(0, 3.5);
      s.quadraticCurveTo(1.7, 2.9, 2.9, 2.7);
      s.lineTo(2.9, 0.1);
      s.quadraticCurveTo(2.6, -2.4, 0, -3.7);
      s.quadraticCurveTo(-2.6, -2.4, -2.9, 0.1);
      s.lineTo(-2.9, 2.7);
      s.quadraticCurveTo(-1.7, 2.9, 0, 3.5);
      const cut = (depth: number) => new THREE.ExtrudeGeometry(s, { depth, bevelEnabled: true, bevelSize: 0.12, bevelThickness: 0.12, bevelSegments: 2 });
      k.add(cut(0.6), steel, 0, 4.4, -0.4);
      k.add(cut(0.1), l.teal, 0, 4.4, 0.35).scale.set(0.8, 0.8, 1);
      k.box(0.52, 1.5, 0.2, l.white, -0.72, 4.05, 0.66, [0, 0, 0.78]);
      k.box(0.52, 2.9, 0.2, l.white, 0.6, 4.55, 0.66, [0, 0, -0.72]);
      k.box(4.4, 0.7, 2.4, coal, 0, 0.35, 0);
      const ring = k.add(new THREE.TorusGeometry(3.9, 0.09, 8, 64), l.amber, 0, 4.4, 0, [Math.PI / 2, 0, 0], true);
      return { tick: (t, p) => void (ring.position.y = 4.4 + Math.sin(t * 1.5) * 3 * p) };
    },

    // A clock tower showing the real time in Bengaluru
    timetracker: (g, l) => {
      const k = kit(g);
      k.box(3.6, 9.4, 3.6, slate, 0, 4.7, 0);
      k.box(4.2, 0.5, 4.2, pale, 0, 9.5, 0);
      k.box(4.2, 0.4, 4.2, pale, 0, 5.4, 0);
      k.add(new THREE.ConeGeometry(3, 2.8, 4), steel, 0, 11.1, 0, [0, Math.PI / 4, 0]);
      k.box(4.8, 0.8, 4.8, coal, 0, 0.4, 0);
      k.box(1.3, 2.4, 0.1, l.amber, 0, 2, 1.82);
      k.tube(1.6, 1.6, 0.14, l.white, 0, 7.5, 1.86, 36, [Math.PI / 2, 0, 0]);
      for (let i = 0; i < 12; i++) {
        const a = (i / 12) * Math.PI * 2;
        k.box(0.09, 0.3, 0.05, coal, Math.sin(a) * 1.36, 7.5 + Math.cos(a) * 1.36, 1.96, [0, 0, -a]);
      }
      const hand = (len: number, w: number) => {
        const h = new THREE.Group();
        h.userData.live = true;
        kit(h).box(w, len, 0.05, coal, 0, len / 2 - 0.12, 0);
        h.position.set(0, 7.5, 2);
        g.add(h);
        return h;
      };
      const hour = hand(0.95, 0.17);
      const minute = hand(1.35, 0.11);
      let shown = -1;
      return {
        tick: () => {
          const s = Math.floor(Date.now() / 1000);
          if (s === shown) return;
          shown = s;
          const m = (s / 60 + 330) % 720; // IST is UTC+5:30
          hour.rotation.z = -(m / 720) * Math.PI * 2;
          minute.rotation.z = -((m % 60) / 60) * Math.PI * 2;
        },
      };
    },

    // A container yard: one container for each skill group
    skills: (g) => {
      const colors = ["#c4672b", "#2a6f8f", "#8a3546", "#3f7d5a", "#b8892b", "#4a5590", "#2f7f7c", "#a04f2e", "#56657f"];
      const spots = [
        [-3.15, 0, 1.4], [3.15, 0, 1.4], [-3.15, 1, 1.4], [3.15, 1, 1.4], [0.1, 2, 1.3],
        [-3.15, 0, -1.4], [3.15, 0, -1.4], [-3.15, 1, -1.4], [3.15, 1, -1.4],
      ];
      const k = kit(g);
      skills.slice(0, spots.length).forEach((s, i) => {
        const [x, level, z] = spots[i];
        const y = 1.2 + level * 2.42;
        const c = document.createElement("canvas");
        c.width = 768;
        c.height = 300;
        const q = c.getContext("2d")!;
        q.fillStyle = colors[i];
        q.fillRect(0, 0, 768, 300);
        q.fillStyle = "rgba(0,0,0,.16)";
        for (let r = 0; r < 768; r += 24) q.fillRect(r, 0, 9, 300);
        q.fillStyle = "#fff";
        q.textAlign = "center";
        q.textBaseline = "middle";
        let size = 104;
        do q.font = `800 ${(size -= 4)}px ${FONT}`;
        while (q.measureText(s.group).width > 690);
        q.fillText(s.group, 384, 156);
        const t = new THREE.CanvasTexture(c);
        t.colorSpace = THREE.SRGBColorSpace;
        t.anisotropy = 4;
        const front = std("#ffffff", { map: t, emissive: "#ffffff", emissiveMap: t, emissiveIntensity: 0.1, roughness: 0.7 });
        front.userData.lit = [0.1, 0.5];
        k.box(6.1, 2.4, 2.5, std(colors[i], { roughness: 0.7 }), x, y, z);
        // Labels face the road in front, and the back row faces the other way
        const back = z < 0;
        k.add(new THREE.PlaneGeometry(6.1, 2.4), front, x, y, z + (back ? -1.262 : 1.262), [0, back ? Math.PI : 0, 0]);
      });
    },

    // Framed certificates, using the real images
    certificates: (g, l) => {
      const k = kit(g);
      const pick = [certificates[0], certificates.find((c) => c.id === "sql"), certificates.find((c) => c.id === "complete-javascript-course")];
      pick.forEach((c, i) => {
        if (!c) return;
        const w = i === 0 ? 5 : 3.4;
        const h = w * 0.71;
        const y = i === 0 ? 4.3 : 3.2;
        const f = new THREE.Group();
        f.position.set([0, -4.7, 4.7][i], y, i ? 0.5 : 0);
        f.rotation.y = [0, 0.3, -0.3][i];
        g.add(f);
        const q = kit(f);
        q.box(w + 0.4, h + 0.4, 0.2, l.amber, 0, 0, -0.06);
        const map = photo(c.image);
        const m = std("#ffffff", { map, emissive: "#ffffff", emissiveMap: map, emissiveIntensity: 0.08, roughness: 0.6 });
        m.userData.lit = [0.08, 0.42];
        q.add(new THREE.PlaneGeometry(w, h), m, 0, 0, 0.06);
        for (const s of [-1, 1]) q.tube(0.09, 0.09, y - h / 2, steel, s * w * 0.34, -h / 2 - (y - h / 2) / 2, -0.08, 6);
      });
      k.box(12.4, 0.3, 3.4, coal, 0, 0.15, 0.2);
    },

    // A radio mast and an envelope
    contact: (g, l) => {
      const k = kit(g);
      for (const [x, z] of [[-1, -0.7], [1, -0.7], [0, 0.9]]) {
        const leg = k.tube(0.08, 0.12, 10.4, steel, 3.9 + x * 0.55, 5.1, -0.6 + z * 0.55, 6);
        leg.rotation.set(-z * 0.1, 0, x * 0.1);
      }
      for (let i = 0; i < 6; i++) k.add(new THREE.TorusGeometry(1.05 - i * 0.15, 0.05, 6, 3), steel, 3.9, 1.4 + i * 1.5, -0.6, [Math.PI / 2, 0, Math.PI / 2]);
      k.add(new THREE.SphereGeometry(0.36, 16, 12), l.amber, 3.9, 10.6, -0.6);
      const rings = [0, 1, 2].map(() => {
        const m = new THREE.Mesh(new THREE.TorusGeometry(1, 0.045, 6, 48), new THREE.MeshBasicMaterial({ color: SIGNAL, transparent: true, depthWrite: false }));
        m.position.set(3.9, 10.6, -0.6);
        m.userData.live = true;
        g.add(m);
        return m;
      });
      k.box(5.2, 3.4, 0.5, pale, -2, 2.4, 0.6);
      for (const s of [-1, 1]) {
        k.box(3.0, 0.14, 0.12, l.amber, -2 + s * 1.22, 3.14, 0.9, [0, 0, s * 0.62]);
        k.box(0.18, 0.8, 0.3, steel, -2 + s * 1.7, 0.4, 0.5);
      }
      return {
        tick: (t, p) =>
          rings.forEach((r, i) => {
            const q = (t * 0.45 + i / 3) % 1;
            r.scale.setScalar(0.4 + q * 4.2);
            r.material.opacity = p * (1 - q) * 0.8;
          }),
      };
    },
  };
};
