import type { VehicleKind } from "./physics";

/** Engine note, knocks and chimes, all generated. Silent until the visitor turns sound on. */
export class DriveSound {
  private ctx?: AudioContext;
  private out?: GainNode;
  private low?: OscillatorNode;
  private high?: OscillatorNode;
  private engine?: GainNode;
  private tone?: BiquadFilterNode;
  on = false;

  set(on: boolean) {
    this.on = on;
    if (on && !this.ctx) this.build();
    if (on) void this.ctx?.resume();
    this.out?.gain.setTargetAtTime(on ? 0.5 : 0, this.ctx!.currentTime, 0.08);
  }

  private build() {
    const ctx = (this.ctx = new AudioContext());
    this.out = ctx.createGain();
    this.out.gain.value = 0;
    this.out.connect(ctx.destination);
    this.tone = ctx.createBiquadFilter();
    this.tone.type = "lowpass";
    this.engine = ctx.createGain();
    this.engine.gain.value = 0;
    this.low = ctx.createOscillator();
    this.low.type = "sawtooth";
    this.high = ctx.createOscillator();
    this.high.type = "square";
    const soft = ctx.createGain();
    soft.gain.value = 0.25;
    this.low.connect(this.tone);
    this.high.connect(soft).connect(this.tone);
    this.tone.connect(this.engine).connect(this.out);
    this.low.start();
    this.high.start();
  }

  update(speed: number, throttle: number, kind: VehicleKind) {
    if (!this.on || !this.ctx) return;
    const t = this.ctx.currentTime;
    const v = Math.abs(speed);
    // Notes rise and drop back as if changing gear
    const gear = (v % 9) / 9;
    const base = (kind === "auto" ? 62 : 44) + gear * 40 + v * 1.5;
    this.low!.frequency.setTargetAtTime(base, t, 0.05);
    this.high!.frequency.setTargetAtTime(base * (kind === "auto" ? 1.5 : 0.5), t, 0.05);
    this.tone!.frequency.setTargetAtTime(260 + v * 34 + Math.abs(throttle) * 260, t, 0.06);
    this.engine!.gain.setTargetAtTime(0.09 + Math.abs(throttle) * 0.06, t, 0.08);
  }

  private blip(freq: number, at: number, len: number, type: OscillatorType, vol: number, to = freq) {
    if (!this.on || !this.ctx) return;
    const t = this.ctx.currentTime + at;
    const o = this.ctx.createOscillator();
    const g = this.ctx.createGain();
    o.type = type;
    o.frequency.setValueAtTime(freq, t);
    o.frequency.exponentialRampToValueAtTime(to, t + len);
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(vol, t + 0.012);
    g.gain.exponentialRampToValueAtTime(0.0001, t + len);
    o.connect(g).connect(this.out!);
    o.start(t);
    o.stop(t + len + 0.02);
  }

  hit(strength: number) {
    this.blip(150, 0, 0.14, "triangle", Math.min(0.5, strength * 0.03), 48);
  }

  power() {
    this.blip(70, 0, 0.9, "sawtooth", 0.09, 220);
    [523, 659, 784].forEach((f, i) => this.blip(f, 0.85 + i * 0.09, 0.5, "sine", 0.2));
  }

  finish() {
    [523, 659, 784, 1047, 1319].forEach((f, i) => this.blip(f, i * 0.12, 0.8, "triangle", 0.22));
  }

  dispose() {
    void this.ctx?.close();
  }
}
