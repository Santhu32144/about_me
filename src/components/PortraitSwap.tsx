import { useEffect, useRef, useState } from "react";
import { useReducedMotion } from "framer-motion";

/**
 * The same portrait twice, as a photo and as a cartoon. A round window shows the cartoon
 * wherever the pointer goes; until then it wanders across the face by itself.
 */
const PortraitSwap = () => {
  const reduce = useReducedMotion();
  const box = useRef<HTMLDivElement>(null);
  const top = useRef<HTMLDivElement>(null);
  const rim = useRef<HTMLSpanElement>(null);
  const [cartoon, setCartoon] = useState(false);
  const pointer = useRef<{ x: number; y: number } | null>(null);
  const full = useRef(false);
  full.current = cartoon;

  useEffect(() => {
    const el = box.current;
    if (!el) return;
    let raf = 0;
    let seen = false;
    const at = { x: 0.62, y: 0.36, r: 0.2 };

    const draw = (now: number) => {
      raf = seen ? requestAnimationFrame(draw) : 0;
      const t = now / 1000;
      const p = pointer.current;
      const still = reduce && !p;
      const to = full.current
        ? { x: at.x, y: at.y, r: 1.5 }
        : p
          ? { ...p, r: 0.24 }
          : { x: 0.5 + (still ? 0.13 : Math.sin(t * 0.7) * 0.27), y: 0.36 + (still ? 0 : Math.sin(t * 1.1 + 0.6) * 0.15), r: 0.19 };
      const k = p ? 0.2 : 0.06;
      at.x += (to.x - at.x) * k;
      at.y += (to.y - at.y) * k;
      at.r += (to.r - at.r) * 0.09;
      const w = el.clientWidth;
      const x = at.x * w;
      const y = at.y * el.clientHeight;
      const r = at.r * w;
      if (top.current) top.current.style.clipPath = `circle(${r}px at ${x}px ${y}px)`;
      if (rim.current) {
        rim.current.style.transform = `translate(${x - r}px, ${y - r}px)`;
        rim.current.style.width = rim.current.style.height = `${r * 2}px`;
      }
    };
    const io = new IntersectionObserver(([e]) => {
      seen = e.isIntersecting;
      if (seen && !raf) raf = requestAnimationFrame(draw);
    });
    io.observe(el);
    return () => {
      io.disconnect();
      seen = false;
      cancelAnimationFrame(raf);
    };
  }, [reduce]);

  const track = (e: React.PointerEvent) => {
    const r = e.currentTarget.getBoundingClientRect();
    pointer.current = { x: (e.clientX - r.left) / r.width, y: (e.clientY - r.top) / r.height };
  };
  const image = "absolute inset-0 h-full w-full select-none object-cover object-bottom";

  return (
    <div className="mx-auto w-full max-w-lg lg:max-w-none">
      <div
        ref={box}
        onPointerMove={track}
        onPointerDown={track}
        onPointerLeave={() => (pointer.current = null)}
        onPointerCancel={() => (pointer.current = null)}
        className="relative aspect-[964/948] touch-pan-y overflow-hidden rounded-[28px] bg-[#c9d3e6]"
      >
        <img src="/me/suit.webp" alt="Santhosh in a navy suit and plum tie" width={964} height={948} loading="lazy" draggable={false} className={image} />
        <div ref={top} className="absolute inset-0 bg-amber" style={{ clipPath: "circle(0px at 60% 36%)" }}>
          <img src="/me/cartoon.webp" alt="The same portrait drawn as a cartoon" width={964} height={948} loading="lazy" draggable={false} className={image} />
        </div>
        <span ref={rim} aria-hidden="true" className="pointer-events-none absolute left-0 top-0 rounded-full border-[3px] border-white/90" />
      </div>
      <button type="button" onClick={() => setCartoon((v) => !v)} aria-pressed={cartoon} className="text-link mt-4 text-[0.9375rem]">
        {cartoon ? "Back to the photo" : "Show the whole cartoon"}
      </button>
    </div>
  );
};

export default PortraitSwap;
