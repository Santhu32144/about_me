import { useEffect, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";

const KONAMI = [
  "ArrowUp", "ArrowUp", "ArrowDown", "ArrowDown",
  "ArrowLeft", "ArrowRight", "ArrowLeft", "ArrowRight",
  "b", "a",
];

const emojis = ["🚀", "⚡", "💻", "🏍️", "🔥", "✨", "🎯", "🌟", "💎", "🎮"];

const KonamiEasterEgg = () => {
  const [keys, setKeys] = useState<string[]>([]);
  const [activated, setActivated] = useState(false);
  const [particles, setParticles] = useState<Array<{ id: number; emoji: string; x: number; y: number }>>([]);

  useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      setKeys((prev) => {
        const next = [...prev, e.key].slice(-10);
        if (next.join(",") === KONAMI.join(",")) {
          triggerEasterEgg();
          return [];
        }
        return next;
      });
    };
    window.addEventListener("keydown", handler);
    return () => window.removeEventListener("keydown", handler);
  }, []);

  const triggerEasterEgg = () => {
    setActivated(true);
    const newParticles = Array.from({ length: 30 }, (_, i) => ({
      id: i,
      emoji: emojis[Math.floor(Math.random() * emojis.length)],
      x: Math.random() * window.innerWidth,
      y: Math.random() * window.innerHeight,
    }));
    setParticles(newParticles);
    setTimeout(() => {
      setActivated(false);
      setParticles([]);
    }, 4000);
  };

  return (
    <AnimatePresence>
      {activated && (
        <>
          <motion.div
            className="fixed inset-0 z-[200] pointer-events-none"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
          >
            {particles.map((p) => (
              <motion.div
                key={p.id}
                className="absolute text-3xl"
                style={{ left: p.x, top: p.y }}
                initial={{ opacity: 0, scale: 0, y: 0 }}
                animate={{
                  opacity: [0, 1, 1, 0],
                  scale: [0, 1.5, 1, 0],
                  y: [0, -200 - Math.random() * 300],
                  rotate: [0, 360 * (Math.random() > 0.5 ? 1 : -1)],
                }}
                transition={{ duration: 2.5 + Math.random(), ease: "easeOut" }}
              >
                {p.emoji}
              </motion.div>
            ))}
          </motion.div>
          <motion.div
            className="fixed top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 z-[201] pointer-events-none"
            initial={{ opacity: 0, scale: 0 }}
            animate={{ opacity: [0, 1, 1, 0], scale: [0.5, 1.2, 1, 0.8] }}
            transition={{ duration: 3 }}
          >
            <div className="text-center">
              <p className="text-4xl md:text-6xl font-extrabold font-expanded text-primary drop-shadow-[0_0_24px_hsl(var(--amber)/0.5)]">
                🎮 Achievement Unlocked!
              </p>
              <p className="text-lg md:text-xl text-muted-foreground mt-4">
                You found the secret Konami Code!
              </p>
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
};

export default KonamiEasterEgg;
