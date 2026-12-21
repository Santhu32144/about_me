import * as THREE from "three";

const MAX = 700;

/** One small particle pool for tyre smoke, sparks and the fireworks at the end. */
export class Sparks {
  readonly points: THREE.Points;
  private pos = new Float32Array(MAX * 3);
  private vel = new Float32Array(MAX * 3);
  private col = new Float32Array(MAX * 3);
  private data = new Float32Array(MAX * 2); // size, alpha
  private life = new Float32Array(MAX);
  private span = new Float32Array(MAX);
  private fall = new Float32Array(MAX);
  private next = 0;
  private tint = new THREE.Color();

  constructor() {
    const g = new THREE.BufferGeometry();
    g.setAttribute("position", new THREE.BufferAttribute(this.pos, 3).setUsage(THREE.DynamicDrawUsage));
    g.setAttribute("aColor", new THREE.BufferAttribute(this.col, 3).setUsage(THREE.DynamicDrawUsage));
    g.setAttribute("aData", new THREE.BufferAttribute(this.data, 2).setUsage(THREE.DynamicDrawUsage));
    const m = new THREE.ShaderMaterial({
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
      vertexShader: `attribute vec3 aColor; attribute vec2 aData; varying vec4 vC;
        void main(){ vC = vec4(aColor, aData.y); vec4 p = modelViewMatrix * vec4(position, 1.); gl_PointSize = aData.x * 420. / max(1., -p.z); gl_Position = projectionMatrix * p; }`,
      fragmentShader: `varying vec4 vC; void main(){ float d = length(gl_PointCoord - .5); if (d > .5 || vC.a < .003) discard; gl_FragColor = vec4(vC.rgb, vC.a * smoothstep(.5, .05, d)); }`,
    });
    this.points = new THREE.Points(g, m);
    this.points.frustumCulled = false;
  }

  emit(x: number, y: number, z: number, v: [number, number, number], color: string, size: number, span: number, fall: number) {
    const i = this.next;
    this.next = (i + 1) % MAX;
    this.pos.set([x, y, z], i * 3);
    this.vel.set(v, i * 3);
    this.tint.set(color);
    this.col.set([this.tint.r, this.tint.g, this.tint.b], i * 3);
    this.data[i * 2] = size;
    this.life[i] = this.span[i] = span;
    this.fall[i] = fall;
  }

  burst(x: number, y: number, z: number, n: number, speed: number, colors: string[], size = 0.35, span = 1.3) {
    for (let i = 0; i < n; i++) {
      const a = Math.random() * Math.PI * 2;
      const b = Math.acos(2 * Math.random() - 1);
      const s = speed * (0.55 + Math.random() * 0.45);
      this.emit(x, y, z, [Math.sin(b) * Math.cos(a) * s, Math.cos(b) * s, Math.sin(b) * Math.sin(a) * s], colors[i % colors.length], size, span * (0.7 + Math.random() * 0.5), 7);
    }
  }

  update(dt: number) {
    for (let i = 0; i < MAX; i++) {
      if (this.life[i] <= 0) {
        this.data[i * 2 + 1] = 0;
        continue;
      }
      this.life[i] -= dt;
      const k = i * 3;
      const drag = Math.exp(-1.4 * dt);
      this.vel[k] *= drag;
      this.vel[k + 1] = this.vel[k + 1] * drag - this.fall[i] * dt;
      this.vel[k + 2] *= drag;
      this.pos[k] += this.vel[k] * dt;
      this.pos[k + 1] = Math.max(0.1, this.pos[k + 1] + this.vel[k + 1] * dt);
      this.pos[k + 2] += this.vel[k + 2] * dt;
      const f = Math.max(0, this.life[i] / this.span[i]);
      this.data[i * 2 + 1] = this.fall[i] > 0 ? Math.min(1, f * 1.6) : f * 0.13;
      if (this.fall[i] <= 0) this.data[i * 2] += dt * 1.6;
    }
    const a = this.points.geometry.attributes;
    a.position.needsUpdate = a.aColor.needsUpdate = a.aData.needsUpdate = true;
  }
}
