import { useEffect, useRef } from "react";
import { motion, useReducedMotion, useScroll, useTransform } from "framer-motion";
import { CarFront } from "lucide-react";
import { Link } from "react-router-dom";

/** Doorway to the game: a recording of it that opens out to full width as you scroll. */
const DriveTeaser = () => {
  const reduce = useReducedMotion();
  const ref = useRef<HTMLElement>(null);
  const video = useRef<HTMLVideoElement>(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start end", "center center"] });
  const inset = useTransform(scrollYProgress, [0, 1], [reduce ? 0 : 6, 0]);
  const clip = useTransform(inset, (v) => `inset(${v * 0.8}% ${v}% ${v * 0.8}% ${v}% round 32px)`);

  // Nothing downloads until the section is close, and it only plays while visible
  useEffect(() => {
    const v = video.current;
    if (!v || reduce) return;
    const io = new IntersectionObserver(
      ([e]) => {
        if (e.isIntersecting) void v.play().catch(() => undefined);
        else v.pause();
      },
      { rootMargin: "200px" },
    );
    io.observe(v);
    return () => io.disconnect();
  }, [reduce]);

  return (
    <section id="play" ref={ref} className="relative mx-auto w-full max-w-[88rem] px-3 py-10 sm:px-6">
      <motion.div style={{ clipPath: clip }} className="relative overflow-hidden bg-ink">
        <video
          ref={video}
          src="/game/teaser.mp4"
          poster="/game/teaser.webp"
          width={1120}
          height={630}
          muted
          loop
          playsInline
          preload="none"
          aria-label="The game: an auto-rickshaw drives through a city at night and switches its lights back on"
          className="block aspect-[4/5] w-full object-cover sm:aspect-[16/9] lg:aspect-[2/1]"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-ink via-ink/80 to-transparent lg:bg-gradient-to-r lg:from-ink/90 lg:via-ink/30" aria-hidden="true" />
        <div className="absolute inset-x-0 bottom-0 p-7 sm:p-12 lg:inset-y-0 lg:right-auto lg:flex lg:max-w-[34rem] lg:flex-col lg:justify-center lg:p-20">
          <h2 className="section-title">Take it for a drive</h2>
          <p className="mt-4 max-w-[42ch] text-lg text-foreground/90">
            The same projects, as a small 3D city that’s lost its power. Pick a car or an auto-rickshaw, reach nine stops, and get the
            lights back on.
          </p>
          <Link
            to="/drive"
            className="mt-7 inline-flex items-center gap-2.5 self-start rounded-full bg-amber px-7 py-3.5 text-lg font-semibold text-ink transition-transform hover:-translate-y-0.5"
          >
            <CarFront className="h-5 w-5" aria-hidden="true" />
            Play the game
          </Link>
          <p className="mt-4 text-[0.9375rem] text-foreground/70">Works with a keyboard or a touch screen.</p>
        </div>
      </motion.div>
    </section>
  );
};

export default DriveTeaser;
