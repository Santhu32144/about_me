import { lazy, Suspense, useEffect, useState } from "react";
import { useBackground } from "@/lib/background";

/**
 * Vertical position of the threads (0 = bottom, 1 = top), chosen so they run behind
 * the hero name rather than through the paragraph. On narrow screens the name sits mid-page.
 */
const threadLine = () => {
  if (typeof window === "undefined") return 0.17;
  if (window.innerWidth < 1024) return 0.52;
  return 0.17;
};

function useThreadLine() {
  const [line, setLine] = useState(threadLine);
  useEffect(() => {
    const onResize = () => setLine(threadLine());
    window.addEventListener("resize", onResize);
    return () => window.removeEventListener("resize", onResize);
  }, []);
  return line;
}

// React Bits backgrounds (reactbits.dev), loaded only when selected.
const WebThreads = lazy(() => import("@/components/reactbits/WebThreads"));
const PlasmaWave = lazy(() => import("@/components/reactbits/PlasmaWave"));
const GhostFibers = lazy(() => import("@/components/reactbits/GhostFibers"));

// Rendering below native resolution keeps the shaders cheap; these effects are soft, so it doesn't show.
const dpr = typeof window !== "undefined" ? Math.min(window.devicePixelRatio || 1, 1) : 1;

function Scene() {
  const bg = useBackground();
  const line = useThreadLine();
  const narrow = line > 0.3;

  switch (bg) {
    case "threads":
      return (
        <WebThreads
          colors={["#FFB547", "#3DDBD9"]}
          coreColor="#FFF4E0"
          threadCount={6}
          speed={0.22}
          brightness={narrow ? 0.26 : 0.55}
          spread={narrow ? 0.07 : 0.13}
          position={line}
          pulses={2}
          dpr={dpr}
        />
      );
    case "plasma":
      return <PlasmaWave colors={["#FFB547", "#3DDBD9"]} brightness={0.9} quality={0.6} dpr={dpr} yOffset={0.15} />;
    case "fibers":
      return <GhostFibers glowColor="#FFB547" secondaryColor="#3DDBD9" brightness={narrow ? 0.75 : 1.1} dpr={dpr} />;
    default:
      return null;
  }
}

const SiteBackground = () => (
  <div aria-hidden="true" className="pointer-events-none fixed inset-0 z-0 bg-ink">
    <Suspense fallback={null}>
      <Scene />
    </Suspense>
    {/* Keeps text readable over the animation: darker toward the edges. */}
    <div
      className="absolute inset-0"
      style={{
        background:
          "radial-gradient(130% 95% at 50% 30%, transparent 0%, hsl(var(--ink) / 0.22) 55%, hsl(var(--ink) / 0.7) 100%)",
      }}
    />
  </div>
);

export default SiteBackground;
