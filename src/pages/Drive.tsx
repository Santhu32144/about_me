import { useCallback, useEffect, useRef, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { ArrowUpRight, LogOut, RotateCcw, Volume2, VolumeX, X, Zap } from "lucide-react";
import { Link } from "react-router-dom";
import { toast } from "sonner";
import { profile } from "@/data/portfolio";
import { DriveGame } from "@/drive/engine";
import Joystick from "@/drive/Joystick";
import type { VehicleKind } from "@/drive/physics";
import { stopContent } from "@/drive/stops";

const BEST = "santhu-drive-best";
const TOTAL = stopContent.length;

const clock = (s: number) => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, "0")}`;

const readBest = () => {
  try {
    return Number(localStorage.getItem(BEST)) || 0;
  } catch {
    return 0;
  }
};

const vehicles: { kind: VehicleKind; label: string; note: string }[] = [
  { kind: "car", label: "Car", note: "Quicker, slides more" },
  { kind: "auto", label: "Auto-rickshaw", note: "Slower, turns on a coin" },
];

const keys: [string, string][] = [
  ["Arrow keys or WASD", "Drive"],
  ["Shift", "Boost"],
  ["Space", "Handbrake"],
  ["R", "Back to the road"],
];

const isTouch = () => typeof window !== "undefined" && window.matchMedia("(pointer: coarse)").matches;

const Drive = () => {
  const calm = useReducedMotion() ?? false;
  const canvas = useRef<HTMLCanvasElement>(null);
  const map = useRef<HTMLCanvasElement>(null);
  const game = useRef<DriveGame>();
  const timeEl = useRef<HTMLSpanElement>(null);
  const speedEl = useRef<HTMLSpanElement>(null);

  const [status, setStatus] = useState<"loading" | "ready" | "failed">("loading");
  const [phase, setPhase] = useState<"intro" | "drive">("intro");
  const [vehicle, setVehicle] = useState<VehicleKind>("car");
  const [sound, setSound] = useState(false);
  const [count, setCount] = useState(0);
  const [stopId, setStopId] = useState<string | null>(null);
  const [closed, setClosed] = useState(false);
  const [finish, setFinish] = useState<{ time: number; best: number; isBest: boolean } | null>(null);
  const [said, setSaid] = useState("");
  const [touch] = useState(isTouch);

  useEffect(() => {
    document.title = "Drive | Santhosh";
    let live = true;
    // The signs in the city are drawn with the site's font, so wait for it (but not for long)
    const fonts = Promise.race([
      Promise.all([document.fonts.load("expanded 800 60px Archivo"), document.fonts.load("800 60px Archivo")]),
      new Promise((r) => setTimeout(r, 2500)),
    ]);
    fonts.then(() => {
      if (!live || !canvas.current || !map.current) return;
      try {
        game.current = new DriveGame(
          canvas.current,
          map.current,
          {
            onPower: (id, n) => {
              setCount(n);
              setSaid(`${stopContent.find((s) => s.id === id)?.sign} has power. ${n} of ${TOTAL}.`);
            },
            onStop: (id) => {
              setStopId(id);
              setClosed(false);
            },
            onTick: (t, v) => {
              if (timeEl.current) timeEl.current.textContent = clock(t);
              if (speedEl.current) speedEl.current.textContent = String(Math.round(v * 3.6));
            },
            onFinish: (time) => {
              const old = readBest();
              const isBest = !old || time < old;
              if (isBest)
                try {
                  localStorage.setItem(BEST, String(time));
                } catch {
                  // private mode: the time just isn't kept
                }
              setFinish({ time, best: isBest ? time : old, isBest });
            },
            onBowled: () => toast.success("Bowled! All three stumps down."),
          },
          calm,
        );
        if (import.meta.env.DEV) (window as unknown as { drive: DriveGame }).drive = game.current;
        setStatus("ready");
      } catch (e) {
        console.error(e);
        setStatus("failed");
      }
    });
    return () => {
      live = false;
      game.current?.dispose();
      game.current = undefined;
    };
  }, [calm]);

  const pick = (k: VehicleKind) => {
    setVehicle(k);
    game.current?.setVehicle(k);
  };
  const start = () => {
    setPhase("drive");
    game.current?.start();
  };
  const toggleSound = () => {
    game.current?.sound.set(!sound);
    setSound(!sound);
    canvas.current?.focus();
  };
  const restart = () => {
    game.current?.restart();
    setCount(0);
    setFinish(null);
    canvas.current?.focus();
  };
  const onStick = useCallback((x: number, y: number) => game.current?.setTouch(x, y), []);

  const stop = stopId && !closed && !finish ? stopContent.find((s) => s.id === stopId) : undefined;
  const iconButton =
    "grid h-11 w-11 place-items-center rounded-full border border-line bg-ink/70 text-foreground/80 backdrop-blur transition-colors hover:border-foreground/40 hover:text-foreground";

  if (status === "failed")
    return (
      <main className="grid min-h-[100svh] place-items-center bg-ink px-6 text-center">
        <div>
          <h1 className="font-expanded text-3xl font-bold">The game can’t start here</h1>
          <p className="mx-auto mt-4 max-w-[46ch] text-muted-foreground">
            It needs WebGL, which this browser has turned off or doesn’t support. Everything in the game is on the main site too.
          </p>
          <Link to="/" className="mt-8 inline-flex rounded-full bg-amber px-6 py-3 font-semibold text-ink">
            Open the main site
          </Link>
        </div>
      </main>
    );

  return (
    <main className="fixed inset-0 overflow-hidden bg-ink">
      <canvas ref={canvas} tabIndex={-1} className="absolute inset-0 h-full w-full touch-none outline-none" aria-label="A small city at night that you can drive around" />
      <p className="sr-only" aria-live="polite">
        {said}
      </p>

      <Link to="/" className="absolute left-5 top-5 z-20 rounded-md font-expanded text-xl font-extrabold tracking-tight sm:left-7 sm:top-6" aria-label="Santhosh, back to the main site">
        {profile.name}
        <span className="text-amber">.</span>
      </Link>

      <AnimatePresence>
        {status === "loading" && (
          <motion.p exit={{ opacity: 0 }} className="absolute inset-0 z-10 grid place-items-center bg-ink text-muted-foreground">
            Building the city
          </motion.p>
        )}
      </AnimatePresence>

      {/* Start screen */}
      <AnimatePresence>
        {status === "ready" && phase === "intro" && (
          <motion.div
            className="absolute inset-0 z-10 flex items-end overflow-y-auto bg-gradient-to-t from-ink via-ink/70 to-transparent lg:items-center lg:bg-gradient-to-r lg:from-ink/95 lg:via-ink/45 lg:to-65%"
            exit={{ opacity: 0 }}
            transition={{ duration: 0.4 }}
          >
            <motion.div
              className="w-full max-w-[35rem] px-5 pb-8 pt-24 sm:px-7 lg:pl-16"
              initial={calm ? false : { opacity: 0, y: 18 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
            >
              <h1 className="font-expanded text-[2.1rem] font-extrabold leading-[1.02] tracking-[-0.03em] sm:text-5xl">The city has no power</h1>
              <p className="mt-4 max-w-[44ch] text-lg text-foreground/85">
                Drive to all {TOTAL} stops to switch it back on. Each one is a piece of my work.
              </p>

              <fieldset className="mt-7">
                <legend className="mb-2.5 text-[0.9375rem] text-muted-foreground">Pick a ride</legend>
                <div className="grid grid-cols-2 gap-2.5">
                  {vehicles.map((v) => (
                    <label
                      key={v.kind}
                      className={`cursor-pointer rounded-xl border px-4 py-3 transition-colors has-[:focus-visible]:outline has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-offset-2 has-[:focus-visible]:outline-amber ${
                        vehicle === v.kind ? "border-amber bg-amber/10" : "border-line bg-ink/60 hover:border-foreground/30"
                      }`}
                    >
                      <input type="radio" name="vehicle" value={v.kind} checked={vehicle === v.kind} onChange={() => pick(v.kind)} className="sr-only" />
                      <span className="block font-semibold">{v.label}</span>
                      <span className="block text-[0.875rem] text-muted-foreground">{v.note}</span>
                    </label>
                  ))}
                </div>
              </fieldset>

              <div className="mt-6 flex flex-wrap items-center gap-3">
                <button type="button" onClick={start} className="rounded-full bg-amber px-7 py-3 text-lg font-semibold text-ink transition-transform hover:-translate-y-0.5">
                  Start driving
                </button>
                <button type="button" onClick={toggleSound} aria-pressed={sound} className="inline-flex items-center gap-2 rounded-full border border-line bg-ink/60 px-5 py-3 font-semibold hover:border-foreground/30">
                  {sound ? <Volume2 className="h-4 w-4" aria-hidden="true" /> : <VolumeX className="h-4 w-4" aria-hidden="true" />}
                  {sound ? "Sound on" : "Sound off"}
                </button>
              </div>

              {touch ? (
                <p className="mt-7 text-[0.9375rem] text-muted-foreground">Push the stick up to drive, sideways to steer.</p>
              ) : (
                <dl className="mt-7 grid max-w-md grid-cols-[auto_1fr] gap-x-5 gap-y-1.5 text-[0.9375rem]">
                  {keys.map(([k, what]) => (
                    <div key={k} className="contents">
                      <dt className="text-foreground/90">{k}</dt>
                      <dd className="text-muted-foreground">{what}</dd>
                    </div>
                  ))}
                </dl>
              )}
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Driving */}
      <div className={`transition-opacity duration-500 ${phase === "drive" ? "opacity-100" : "pointer-events-none invisible opacity-0"}`}>
        <div className="absolute right-4 top-4 z-20 flex gap-2 sm:right-6 sm:top-5">
          <button type="button" onClick={toggleSound} aria-pressed={sound} aria-label={sound ? "Turn sound off" : "Turn sound on"} className={iconButton}>
            {sound ? <Volume2 className="h-5 w-5" /> : <VolumeX className="h-5 w-5" />}
          </button>
          <button type="button" onClick={restart} aria-label="Start again" className={iconButton}>
            <RotateCcw className="h-5 w-5" />
          </button>
          <Link to="/" aria-label="Leave the game" className={iconButton}>
            <LogOut className="h-5 w-5" />
          </Link>
        </div>

        <canvas
          ref={map}
          aria-hidden="true"
          className={`absolute left-4 z-10 rounded-full border border-line bg-ink/75 sm:left-6 ${touch ? "top-16 h-24 w-24" : "bottom-5 h-[10.5rem] w-[10.5rem] sm:bottom-6"}`}
        />
        <div
          className={`absolute z-10 flex items-baseline gap-4 rounded-full border border-line bg-ink/70 px-5 py-2 tabular-nums backdrop-blur ${
            touch ? "left-32 top-[5.5rem] sm:left-36" : "left-1/2 top-5 -translate-x-1/2"
          }`}
        >
          <p className="font-semibold">
            {count} of {TOTAL} powered
          </p>
          <p className="text-[0.9375rem] text-foreground/75">
            <span ref={timeEl}>0:00</span>
            <span className={`ml-3 ${touch ? "hidden" : ""}`}>
              <span ref={speedEl} className="inline-block w-7 text-right">
                0
              </span>{" "}
              km/h
            </span>
          </p>
        </div>

        {touch && phase === "drive" && !finish && (
          <>
            <div className="absolute bottom-6 left-5 z-20">
              <Joystick onMove={onStick} />
            </div>
            <button
              type="button"
              aria-label="Boost"
              className="absolute bottom-10 right-6 z-20 grid h-20 w-20 touch-none select-none place-items-center rounded-full border border-amber/60 bg-amber/20 text-amber backdrop-blur-sm active:bg-amber active:text-ink"
              onPointerDown={() => game.current?.setBoost(true)}
              onPointerUp={() => game.current?.setBoost(false)}
              onPointerCancel={() => game.current?.setBoost(false)}
              onPointerLeave={() => game.current?.setBoost(false)}
            >
              <Zap className="h-8 w-8" />
            </button>
          </>
        )}
      </div>

      {/* What this stop is */}
      <AnimatePresence>
        {phase === "drive" && stop && (
          <motion.aside
            key={stop.id}
            aria-label={stop.title}
            className={`panel absolute z-20 overflow-y-auto rounded-[20px] bg-ink/85 p-5 sm:p-7 ${
              touch ? "inset-x-3 bottom-44 max-h-[34svh]" : "bottom-6 right-6 max-h-[calc(100svh-7rem)] w-[min(25rem,calc(100vw-3rem))]"
            }`}
            initial={calm ? { opacity: 0 } : { opacity: 0, y: 26 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: calm ? 0 : 14, transition: { duration: 0.18 } }}
            transition={{ duration: 0.45, delay: 0.25, ease: [0.22, 1, 0.36, 1] }}
          >
            <button type="button" onClick={() => setClosed(true)} aria-label="Close" className="absolute right-4 top-4 grid h-8 w-8 place-items-center rounded-full text-muted-foreground hover:bg-foreground/10 hover:text-foreground">
              <X className="h-4 w-4" />
            </button>
            <h2 className="pr-9 font-semi-expanded text-2xl font-bold leading-tight">{stop.title}</h2>
            <p className="mt-1 text-[0.9375rem] text-muted-foreground">{stop.subtitle}</p>
            <p className="mt-4 leading-relaxed text-foreground/90">{stop.body}</p>
            {stop.points.length > 0 && !touch && (
              <ul className="mt-4 space-y-2.5 text-[0.9375rem] leading-relaxed text-foreground/80">
                {stop.points.map((p) => (
                  <li key={p} className="relative pl-4">
                    <span className="absolute left-0 top-[0.68em] h-1.5 w-1.5 rounded-full bg-amber" aria-hidden="true" />
                    {p}
                  </li>
                ))}
              </ul>
            )}
            {stop.chips.length > 0 && (
              <ul className="mt-5 flex flex-wrap gap-1.5">
                {stop.chips.map((c) => (
                  <li key={c} className="chip">
                    {c}
                  </li>
                ))}
              </ul>
            )}
            <div className="mt-5 flex flex-col items-start gap-1.5">
              {stop.links.map((l) =>
                l.href.startsWith("/") ? (
                  <Link key={l.href} to={l.href} className="font-semibold text-amber underline-offset-4 hover:underline">
                    {l.label}
                  </Link>
                ) : (
                  <a
                    key={l.href}
                    href={l.href}
                    target={l.href.startsWith("http") ? "_blank" : undefined}
                    rel="noreferrer"
                    className="inline-flex items-center gap-1 break-all font-semibold text-amber underline-offset-4 hover:underline"
                  >
                    {l.label}
                    {l.href.startsWith("http") && <ArrowUpRight className="h-4 w-4 shrink-0" aria-hidden="true" />}
                  </a>
                ),
              )}
            </div>
          </motion.aside>
        )}
      </AnimatePresence>

      {/* All stops done */}
      <AnimatePresence>
        {finish && (
          <motion.section
            aria-label="Finished"
            className="panel absolute inset-x-4 bottom-6 z-30 mx-auto max-w-xl rounded-[24px] bg-ink/85 p-6 text-center sm:p-9"
            initial={calm ? { opacity: 0 } : { opacity: 0, y: 40 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
          >
            <h2 className="font-expanded text-3xl font-extrabold tracking-tight sm:text-4xl">The lights are back on</h2>
            <p className="mt-3 text-lg text-foreground/85">
              You did it in {clock(finish.time)}.{" "}
              {finish.isBest ? "That’s your best time." : `Your best is ${clock(finish.best)}.`}
            </p>
            <div className="mt-6 flex flex-wrap justify-center gap-3">
              <a href={`mailto:${profile.email}`} className="rounded-full bg-amber px-6 py-3 font-semibold text-ink">
                Email me
              </a>
              <button
                type="button"
                onClick={() => {
                  setFinish(null);
                  game.current?.carryOn();
                  canvas.current?.focus();
                }}
                className="rounded-full border border-line px-6 py-3 font-semibold hover:border-foreground/30"
              >
                Keep driving
              </button>
              <button type="button" onClick={restart} className="rounded-full border border-line px-6 py-3 font-semibold hover:border-foreground/30">
                Go again
              </button>
            </div>
          </motion.section>
        )}
      </AnimatePresence>
    </main>
  );
};

export default Drive;
