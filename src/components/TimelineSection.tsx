import { motion } from "framer-motion";
import { useParallax } from "@/hooks/useParallax";

const milestones = [
  {
    year: "2020",
    title: "The Spark",
    description: "Started exploring backend development with Node.js & Express. Built first REST API.",
    tag: "Backend Beginnings",
  },
  {
    year: "2021",
    title: "Database Deep Dive",
    description: "Mastered SQL, PostgreSQL schema design, and query optimization. Built data-intensive apps.",
    tag: "Data & SQL",
  },
  {
    year: "2022",
    title: "Frontend Frontier",
    description: "Learned React, component architecture, state management. Started building full UIs.",
    tag: "React & UI",
  },
  {
    year: "2023",
    title: "Full-Stack Fusion",
    description: "Combined backend & frontend skills. Deployed production apps with CI/CD pipelines.",
    tag: "Full-Stack Dev",
  },
  {
    year: "2024",
    title: "The Road Ahead",
    description: "Building scalable SaaS products, exploring cloud architecture & DevOps practices.",
    tag: "Scaling Up",
  },
];

const TimelineSection = () => {
  const { ref, y } = useParallax(0.3);

  return (
    <section className="section-padding max-w-5xl mx-auto relative overflow-hidden" id="experience" ref={ref}>
      <div className="section-divider mb-28 -mt-28" />
      <motion.div
        className="absolute -bottom-40 -left-40 w-80 h-80 rounded-full opacity-[0.05] blur-3xl pointer-events-none"
        style={{ y, background: "hsl(var(--cobalt))" }}
      />
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true }}
        transition={{ duration: 0.5 }}
      >
        <p className="terminal-text mb-2 text-xs tracking-widest uppercase">
          &gt; journey.trace()
        </p>
        <h2 className="text-3xl md:text-5xl font-bold font-display mb-4 tracking-tight">
          The Road<span className="text-primary">.</span>
        </h2>
        <p className="text-muted-foreground mb-16 max-w-lg">
          From first <code className="text-primary text-xs">console.log</code> to production deploys — the milestones that shaped my journey.
        </p>
      </motion.div>

      <div className="relative">
        {/* Central line */}
        <div className="absolute left-6 md:left-1/2 top-0 bottom-0 w-px bg-gradient-to-b from-primary/60 via-primary/20 to-transparent" />

        {milestones.map((milestone, i) => {
          const isLeft = i % 2 === 0;
          return (
            <motion.div
              key={milestone.year}
              className={`relative flex items-start mb-20 last:mb-0 ${
                isLeft ? "md:flex-row" : "md:flex-row-reverse"
              }`}
              initial={{ opacity: 0, y: 40 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: "-50px" }}
              transition={{ duration: 0.5, delay: i * 0.1 }}
            >
              {/* Dot */}
              <motion.div
                className="absolute left-6 md:left-1/2 -translate-x-1/2 w-3 h-3 rounded-full gradient-cobalt z-10 mt-2"
                whileInView={{ boxShadow: "0 0 20px hsl(220 90% 56% / 0.4)" }}
                viewport={{ once: true }}
              />

              {/* Content */}
              <div
                className={`ml-14 md:ml-0 md:w-[calc(50%-2.5rem)] ${
                  isLeft ? "md:pr-10 md:text-right" : "md:pl-10"
                }`}
              >
                <span className="text-xs font-mono text-primary/80 tracking-widest">
                  {milestone.year}
                </span>
                <h3 className="text-xl font-bold font-display mt-1 mb-1.5 tracking-tight">
                  {milestone.title}
                </h3>
                <span className="tech-tag inline-block mb-3">
                  {milestone.tag}
                </span>
                <p className="text-sm text-muted-foreground leading-relaxed">
                  {milestone.description}
                </p>
              </div>
            </motion.div>
          );
        })}
      </div>
    </section>
  );
};

export default TimelineSection;
