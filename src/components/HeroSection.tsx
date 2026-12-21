import { useRef } from "react";
import { motion, useMotionValue, useReducedMotion, useScroll, useSpring, useTransform } from "framer-motion";
import { ArrowDown, CarFront, Github, Linkedin, Mail } from "lucide-react";
import { Link } from "react-router-dom";
import VariableProximity from "@/components/reactbits/VariableProximity";
import { profile } from "@/data/portfolio";

const EASE: [number, number, number, number] = [0.22, 1, 0.36, 1];

const HeroSection = () => {
  const reduce = useReducedMotion();
  const section = useRef<HTMLElement>(null);

  // The photo and the block behind it drift apart a little with the pointer and on scroll.
  const px = useSpring(useMotionValue(0), { stiffness: 60, damping: 16 });
  const { scrollYProgress } = useScroll({ target: section, offset: ["start start", "end start"] });
  const figureX = useTransform(px, [-1, 1], [-10, 10]);
  const blockX = useTransform(px, [-1, 1], [8, -8]);
  const figureY = useTransform(scrollYProgress, [0, 1], [0, reduce ? 0 : 70]);
  const nameY = useTransform(scrollYProgress, [0, 1], [0, reduce ? 0 : -46]);

  // One entrance: the block rises, the portrait steps up in front of it, the name and its full stop land last.
  const rise = (delay: number) =>
    reduce
      ? {}
      : {
          initial: { opacity: 0, y: 22 },
          animate: { opacity: 1, y: 0 },
          transition: { duration: 0.8, delay, ease: EASE },
        };

  return (
    <section
      id="top"
      ref={section}
      onPointerMove={(e) => !reduce && e.pointerType === "mouse" && px.set((e.clientX / window.innerWidth) * 2 - 1)}
      className="relative mx-auto flex min-h-[100svh] w-full max-w-6xl flex-col justify-center px-5 pb-10 pt-20 sm:px-8 lg:justify-end lg:pb-12"
    >
      <div className="grid [container-type:inline-size] lg:grid-cols-[minmax(0,1fr)_auto]">
        <motion.p {...rise(0.5)} className="col-span-full flex items-center gap-2 text-[0.9375rem] text-muted-foreground lg:hidden">
          <span className="h-2 w-2 shrink-0 rounded-full bg-signal animate-signal-pulse" aria-hidden="true" />
          {profile.currentTitle}, {profile.location.split(",")[0]}
        </motion.p>

        {/* Portrait. It shares its last row with the name, so the name crosses in front of it. */}
        <div className="relative z-10 col-start-1 row-start-2 row-end-4 mx-auto mt-9 w-[min(74cqi,20rem)] self-end lg:col-start-2 lg:row-start-1 lg:row-end-3 lg:mr-[8.5cqi] lg:mt-0 lg:w-[min(36cqi,calc(66svh*0.76))]">
          <motion.div style={{ x: blockX }} className="absolute inset-x-[7%] bottom-0 top-[9%]">
            <motion.div
              className="h-full w-full origin-bottom bg-amber"
              {...(reduce ? {} : { initial: { scaleY: 0 }, animate: { scaleY: 1 }, transition: { duration: 0.75, ease: EASE } })}
            />
          </motion.div>
          {/* Clipped along the waist only, so the head can rise above the block */}
          <motion.div style={{ x: figureX }} className="relative [clip-path:inset(-30%_-20%_0_-20%)]">
            <motion.div style={{ y: figureY }}>
            <motion.img
              src="/me/hero.webp"
              srcSet="/me/hero-small.webp 560w, /me/hero.webp 1000w"
              sizes="(min-width: 1024px) 420px, 320px"
              width={1000}
              height={1329}
              alt="Santhosh, smiling, in a navy sweatshirt over a white shirt"
              {...{ fetchpriority: "high" }}
              className="relative block w-full select-none"
              draggable={false}
              {...(reduce
                ? {}
                : { initial: { opacity: 0, y: "14%" }, animate: { opacity: 1, y: 0 }, transition: { duration: 0.95, delay: 0.3, ease: EASE } })}
            />
            </motion.div>
          </motion.div>
        </div>

        {/* Copy */}
        <div className="relative z-20 col-start-1 row-start-4 mt-8 lg:row-start-1 lg:mt-0 lg:self-end lg:pb-10">
          <motion.p {...rise(0.6)} className="hidden items-center gap-2 text-base text-muted-foreground lg:flex">
            <span className="h-2 w-2 shrink-0 rounded-full bg-signal animate-signal-pulse" aria-hidden="true" />
            {profile.currentTitle}, {profile.location.split(",")[0]}
          </motion.p>
          <motion.p {...rise(0.7)} className="max-w-[36ch] text-xl leading-relaxed text-foreground/90 lg:mt-5 lg:text-[1.375rem]">
            {profile.intro}
          </motion.p>
          <motion.div {...rise(0.8)} className="mt-7 flex flex-wrap items-center gap-3">
            <Link
              to="/drive"
              className="inline-flex items-center gap-2.5 rounded-full bg-amber px-6 py-3 font-semibold text-ink transition-transform hover:-translate-y-0.5"
            >
              <CarFront className="h-5 w-5" aria-hidden="true" />
              Play the car game
            </Link>
            <a
              href="#work"
              className="inline-flex items-center gap-2 rounded-full border border-line bg-panel/60 px-6 py-3 font-semibold text-foreground backdrop-blur transition-colors hover:border-foreground/30"
            >
              See my work
              <ArrowDown className="h-4 w-4" aria-hidden="true" />
            </a>
            <span className="flex items-center">
              {[
                { href: profile.github, label: "GitHub", Icon: Github },
                { href: profile.linkedin, label: "LinkedIn", Icon: Linkedin },
                { href: `mailto:${profile.email}`, label: "Email", Icon: Mail },
              ].map(({ href, label, Icon }) => (
                <a
                  key={label}
                  href={href}
                  target={href.startsWith("http") ? "_blank" : undefined}
                  rel="noreferrer"
                  aria-label={label}
                  className="grid h-11 w-11 place-items-center rounded-full text-muted-foreground transition-colors hover:bg-foreground/5 hover:text-foreground"
                >
                  <Icon className="h-5 w-5" />
                </a>
              ))}
            </span>
          </motion.div>
        </div>

        {/* Name: letters widen towards the cursor, along the typeface's own width axis */}
        <motion.div style={{ y: nameY }} className="relative z-20 col-span-full row-start-3 self-end lg:row-start-2">
          <h1 className="-ml-[0.04em] whitespace-nowrap text-[min(13rem,18cqi)] leading-[0.82] tracking-[-0.045em]">
            <span className="inline-block overflow-hidden pb-[0.06em] pr-[0.02em] align-bottom">
              <motion.span
                className="inline-block"
                {...(reduce ? {} : { initial: { y: "105%" }, animate: { y: 0 }, transition: { duration: 0.95, delay: 0.55, ease: EASE } })}
              >
                <VariableProximity
                  label="Santhosh"
                  containerRef={section}
                  fromFontVariationSettings="'wght' 800, 'wdth' 116"
                  toFontVariationSettings="'wght' 900, 'wdth' 125"
                  radius={240}
                  falloff="gaussian"
                  style={{ fontFamily: "inherit" }}
                />
              </motion.span>
            </span>
            <motion.span
              aria-hidden="true"
              className="inline-block pb-[0.06em] font-extrabold text-amber"
              {...(reduce
                ? {}
                : { initial: { opacity: 0, y: "-1.2em" }, animate: { opacity: 1, y: 0 }, transition: { type: "spring", stiffness: 260, damping: 15, delay: 1.25 } })}
            >
              .
            </motion.span>
          </h1>
        </motion.div>
      </div>
    </section>
  );
};

export default HeroSection;
