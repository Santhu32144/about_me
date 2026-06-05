import { motion } from "framer-motion";
import riderImage from "@/assets/rider-silhouette.jpg";
import MagneticButton from "@/components/MagneticButton";
import GradientMesh from "@/components/GradientMesh";

const codeLines = [
  "const santo = {",
  '  role: "Full-Stack Developer",',
  '  passion: "Building & Riding",',
  '  stack: ["React", "Node.js", "SQL"],',
  "};",
  "",
  "// Let's build something great.",
];

const HeroSection = () => {
  return (
    <section className="relative min-h-screen flex items-center overflow-hidden">
      <GradientMesh variant="hero" />

      {/* Floating emoji animations */}
      {[
        { emoji: "😎", x: "5%", y: "15%", delay: 0, dur: 18 },
        { emoji: "🔥", x: "90%", y: "25%", delay: 2, dur: 15 },
        { emoji: "💻", x: "82%", y: "80%", delay: 4, dur: 20 },
        { emoji: "🚀", x: "8%", y: "78%", delay: 1, dur: 16 },
        { emoji: "✨", x: "93%", y: "10%", delay: 3, dur: 17 },
        { emoji: "🔥", x: "3%", y: "48%", delay: 5, dur: 19 },
        { emoji: "😎", x: "92%", y: "58%", delay: 2.5, dur: 21 },
        { emoji: "🚀", x: "55%", y: "5%", delay: 6, dur: 14 },
        { emoji: "✨", x: "30%", y: "92%", delay: 3.5, dur: 18 },
      ].map((e, i) => (
        <motion.span
          key={i}
          className="absolute text-2xl md:text-3xl pointer-events-none select-none"
          style={{ left: e.x, top: e.y, opacity: 0.15 }}
          animate={{
            y: [0, -25, 10, -15, 0],
            x: [0, 12, -8, 15, 0],
            rotate: [0, 10, -8, 5, 0],
            scale: [1, 1.1, 0.95, 1.05, 1],
          }}
          transition={{
            duration: e.dur,
            repeat: Infinity,
            ease: "easeInOut",
            delay: e.delay,
          }}
        >
          {e.emoji}
        </motion.span>
      ))}

      {/* Background grid pattern */}
      <div
        className="absolute inset-0 opacity-[0.02]"
        style={{
          backgroundImage:
            "linear-gradient(hsl(var(--cobalt)) 1px, transparent 1px), linear-gradient(90deg, hsl(var(--cobalt)) 1px, transparent 1px)",
          backgroundSize: "60px 60px",
        }}
      />

      <div className="relative z-10 w-full max-w-7xl mx-auto px-6 md:px-12 lg:px-24">
        <div className="grid lg:grid-cols-2 gap-16 items-center min-h-screen py-24">
          {/* The Coder Side */}
          <motion.div
            initial={{ opacity: 0, x: -40 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.8, ease: "easeOut" }}
          >
            <motion.p
              className="terminal-text mb-4 tracking-widest uppercase text-xs"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.3 }}
            >
              &gt; initializing portfolio...
            </motion.p>

            <h1 className="text-5xl md:text-7xl lg:text-[5.5rem] font-bold font-display tracking-tighter mb-6 leading-[0.95]">
              <span className="text-foreground">Santo</span>
              <span className="text-primary">.</span>
            </h1>

            <p className="text-lg md:text-xl text-muted-foreground mb-4 max-w-md leading-relaxed">
              Full-Stack Developer crafting performant, scalable applications with modern tech. Building Habex and more.
            </p>

            {/* Cmd+K hint */}
            <p className="text-xs text-muted-foreground/60 font-mono mb-10 flex items-center gap-1.5">
              Press{" "}
              <kbd className="px-1.5 py-0.5 rounded border border-border bg-secondary text-[10px]">⌘K</kbd>{" "}
              to navigate
            </p>

            {/* Terminal code block */}
            <div className="glass-card p-5 max-w-md">
              <div className="flex items-center gap-2 mb-3">
                <div className="w-2.5 h-2.5 rounded-full bg-destructive/60" />
                <div className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: "hsl(45, 80%, 50%, 0.6)" }} />
                <div className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: "hsl(140, 60%, 45%, 0.6)" }} />
                <span className="ml-2 text-xs text-muted-foreground font-mono">santo.ts</span>
              </div>
              <pre className="font-mono text-sm leading-relaxed">
                {codeLines.map((line, i) => (
                  <motion.div
                    key={i}
                    initial={{ opacity: 0, x: -10 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: 0.6 + i * 0.1 }}
                    className="flex"
                  >
                    <span className="text-muted-foreground/40 mr-4 select-none w-4 text-right text-xs">
                      {i + 1}
                    </span>
                    <span className="text-secondary-foreground">
                      {line.includes("santo") || line.includes("const") ? (
                        <>{line.replace("const", "").length > 0 && <span className="text-primary">{line.includes("const") ? "const " : ""}</span>}{line.replace("const ", "")}</>
                      ) : line.includes("//") ? (
                        <span className="text-muted-foreground italic">{line}</span>
                      ) : (
                        line
                      )}
                    </span>
                  </motion.div>
                ))}
              </pre>
            </div>

            <motion.div
              className="flex gap-4 mt-10"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 1.2 }}
            >
              <MagneticButton
                href="#projects"
                className="gradient-cobalt px-7 py-3.5 rounded-lg font-medium text-primary-foreground transition-all hover:scale-105 glow-cobalt inline-block text-sm"
              >
                View Projects
              </MagneticButton>
              <MagneticButton
                href="#contact"
                className="glass-card px-7 py-3.5 rounded-lg font-medium text-foreground transition-all hover:scale-105 inline-block text-sm"
              >
                Get in Touch
              </MagneticButton>
            </motion.div>
          </motion.div>

          {/* The Rider Side */}
          <motion.div
            className="relative hidden lg:flex items-center justify-center"
            initial={{ opacity: 0, x: 40 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.8, delay: 0.2 }}
          >
            <div className="relative w-full max-w-lg">
              <div className="absolute inset-0 gradient-cobalt rounded-2xl opacity-20 blur-3xl scale-110" />
              <img
                src={riderImage}
                alt="The Rider - Santo's motorcycle passion"
                className="relative rounded-2xl w-full h-auto object-cover shadow-2xl"
                style={{ maxHeight: "600px" }}
                loading="lazy"
              />
              <motion.div
                className="absolute bottom-6 left-6 glass-card px-4 py-2"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 1.5 }}
              >
                <p className="terminal-text text-xs tracking-widest">
                  &gt; status: on_the_road
                </p>
              </motion.div>
            </div>
          </motion.div>
        </div>
      </div>

      {/* Scroll indicator */}
      <motion.div
        className="absolute bottom-10 left-1/2 -translate-x-1/2"
        animate={{ y: [0, 8, 0] }}
        transition={{ repeat: Infinity, duration: 2 }}
      >
        <div className="w-5 h-8 rounded-full border-2 border-muted-foreground/20 flex justify-center pt-1.5">
          <div className="w-1 h-2 rounded-full bg-primary/60" />
        </div>
      </motion.div>
    </section>
  );
};

export default HeroSection;
