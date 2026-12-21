import { useRef, useState } from "react";

const REACH = 46;

/** Thumb stick for touch screens: up is throttle, sideways steers. */
const Joystick = ({ onMove }: { onMove: (x: number, y: number) => void }) => {
  const base = useRef<HTMLDivElement>(null);
  const [knob, setKnob] = useState({ x: 0, y: 0 });

  const move = (e: React.PointerEvent) => {
    const r = base.current!.getBoundingClientRect();
    let x = e.clientX - r.left - r.width / 2;
    let y = e.clientY - r.top - r.height / 2;
    const len = Math.hypot(x, y);
    if (len > REACH) {
      x *= REACH / len;
      y *= REACH / len;
    }
    setKnob({ x, y });
    const dead = (n: number) => (Math.abs(n) < 0.16 ? 0 : n);
    onMove(dead(x / REACH), dead(-y / REACH));
  };
  const release = () => {
    setKnob({ x: 0, y: 0 });
    onMove(0, 0);
  };

  return (
    <div
      ref={base}
      aria-hidden="true"
      className="grid h-32 w-32 touch-none select-none place-items-center rounded-full border border-foreground/20 bg-ink/50 backdrop-blur-sm"
      onPointerDown={(e) => {
        e.currentTarget.setPointerCapture(e.pointerId);
        move(e);
      }}
      onPointerMove={(e) => e.currentTarget.hasPointerCapture(e.pointerId) && move(e)}
      onPointerUp={release}
      onPointerCancel={release}
    >
      <span className="h-14 w-14 rounded-full bg-amber shadow-lg" style={{ transform: `translate(${knob.x}px, ${knob.y}px)` }} />
    </div>
  );
};

export default Joystick;
