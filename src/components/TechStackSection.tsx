import { motion } from "framer-motion";
import { useParallax } from "@/hooks/useParallax";
import GradientMesh from "@/components/GradientMesh";

const skills = [
  {
    name: "React",
    icon: "⚛️",
    description: "Component-driven UIs with hooks, context, Framer Motion & performance optimization",
    level: 92,
    span: "col-span-2",
  },
  {
    name: "Node.js / Express",
    icon: "🟢",
    description: "RESTful APIs, middleware, real-time services & authentication",
    level: 88,
    span: "col-span-1",
  },
  {
    name: "PostgreSQL",
    icon: "🗄️",
    description: "Query optimization, schema design, migrations & indexing",
    level: 85,
    span: "col-span-1",
  },
  {
    name: "TypeScript",
    icon: "🔷",
    description: "Type-safe full-stack development with strict mode enabled",
    level: 90,
    span: "col-span-1",
  },
  {
    name: "Tailwind CSS",
    icon: "🎨",
    description: "Modern styling, animations, responsive design & dark mode",
    level: 90,
    span: "col-span-1",
  },
  {
    name: "Full-Stack",
    icon: "🚀",
    description: "End-to-end architecture: database → backend → frontend → deployment",
    level: 88,
    span: "col-span-2 lg:col-span-1",
  },
];

const containerVariants = {
  hidden: {},
  visible: {
    transition: { staggerChildren: 0.1 },
  },
};

const itemVariants = {
  hidden: { opacity: 0, y: 30 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.5 } },
};

const TechStackSection = () => {
  const { ref, y } = useParallax(0.4);

  return (
    <section className="section-padding max-w-7xl mx-auto relative overflow-hidden" id="skills" ref={ref}>
      <GradientMesh variant="cool" />
      <div className="section-divider mb-28 -mt-28" />

      {/* Parallax background orb */}
      <motion.div
        className="absolute -top-32 -right-32 w-96 h-96 rounded-full opacity-[0.04] blur-3xl pointer-events-none"
        style={{ y, background: "hsl(var(--cobalt))" }}
      />
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true }}
        transition={{ duration: 0.5 }}
        className="relative z-10"
      >
        <p className="terminal-text mb-2 text-xs tracking-widest uppercase">
          &gt; skills.map()
        </p>
        <h2 className="text-3xl md:text-5xl font-bold font-display mb-4 tracking-tight">
          Tech Stack<span className="text-primary">.</span>
        </h2>
        <p className="text-muted-foreground mb-14 max-w-lg">
          The tools and technologies I use daily to build scalable, performant applications.
        </p>
      </motion.div>

      <motion.div
        className="grid grid-cols-2 lg:grid-cols-3 gap-5"
        variants={containerVariants}
        initial="hidden"
        whileInView="visible"
        viewport={{ once: true, margin: "-100px" }}
      >
        {skills.map((skill) => (
          <motion.div
            key={skill.name}
            className={`glass-card p-7 group cursor-default ${skill.span}`}
            variants={itemVariants}
            whileHover={{
              scale: 1.02,
              boxShadow: "0 0 30px hsl(220 90% 56% / 0.1)",
            }}
          >
            <div className="flex items-start justify-between mb-4">
              <span className="text-3xl">{skill.icon}</span>
              <span className="text-xs font-mono text-muted-foreground/60">
                {skill.level}%
              </span>
            </div>
            <h3 className="text-xl font-semibold font-display mb-2 group-hover:text-primary transition-colors tracking-tight">
              {skill.name}
            </h3>
            <p className="text-sm text-muted-foreground leading-relaxed">
              {skill.description}
            </p>
            {/* Skill bar */}
            <div className="mt-5 h-1 rounded-full bg-secondary overflow-hidden">
              <motion.div
                className="h-full rounded-full"
                style={{ background: "linear-gradient(90deg, hsl(220 90% 56%), hsl(240 80% 60%))" }}
                initial={{ width: 0 }}
                whileInView={{ width: `${skill.level}%` }}
                viewport={{ once: true }}
                transition={{ duration: 1, delay: 0.3 }}
              />
            </div>
          </motion.div>
        ))}
      </motion.div>
    </section>
  );
};

export default TechStackSection;
