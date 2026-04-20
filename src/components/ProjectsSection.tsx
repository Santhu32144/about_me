import { motion } from "framer-motion";
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, ResponsiveContainer } from "recharts";
import GradientMesh from "@/components/GradientMesh";

const chartData = [
  { month: "Jan", income: 4200, expense: 2800 },
  { month: "Feb", income: 4800, expense: 3100 },
  { month: "Mar", income: 5100, expense: 2900 },
  { month: "Apr", income: 4600, expense: 3400 },
  { month: "May", income: 5800, expense: 3000 },
  { month: "Jun", income: 6200, expense: 3200 },
];

const otherProjects = [
  {
    title: "E-Commerce API",
    tech: ["Node.js", "PostgreSQL", "Redis"],
    description: "Scalable backend with auth, payments & inventory management",
  },
  {
    title: "Task Flow",
    tech: ["React", "TypeScript", "Zustand"],
    description: "Kanban-style project manager with real-time collaboration",
  },
  {
    title: "Dev Blog",
    tech: ["React", "MDX", "Tailwind"],
    description: "Personal blog with code syntax highlighting & dark mode",
  },
  {
    title: "CLI Toolkit",
    tech: ["Node.js", "Commander", "Chalk"],
    description: "Developer productivity tools for scaffolding & automation",
  },
];

const ProjectsSection = () => {
  return (
    <section className="section-padding max-w-7xl mx-auto relative overflow-hidden" id="projects">
      <GradientMesh variant="cool" />
      <div className="section-divider mb-28 -mt-28" />

      <motion.div
        initial={{ opacity: 0, y: 20 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true }}
        transition={{ duration: 0.5 }}
        className="relative z-10"
      >
        <p className="terminal-text mb-2 text-xs tracking-widest uppercase">
          &gt; projects.showcase()
        </p>
        <h2 className="text-3xl md:text-5xl font-bold font-display mb-4 tracking-tight">
          Projects<span className="text-primary">.</span>
        </h2>
        <p className="text-muted-foreground mb-14 max-w-lg">
          A selection of things I've built — from full-stack apps to developer tools.
        </p>
      </motion.div>

      {/* Featured Project */}
      <motion.div
        className="glass-card p-8 md:p-10 mb-8 relative overflow-hidden group"
        initial={{ opacity: 0, y: 30 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true }}
        transition={{ duration: 0.6 }}
        whileHover={{ boxShadow: "0 0 50px hsl(220 90% 56% / 0.12)" }}
      >
        <div className="absolute top-0 right-0 w-80 h-80 gradient-cobalt opacity-[0.03] rounded-full blur-3xl -translate-y-1/2 translate-x-1/2" />

        <div className="flex items-center gap-2 mb-3">
          <span className="text-xs font-mono px-2.5 py-1 rounded gradient-cobalt text-primary-foreground">
            Featured
          </span>
          <span className="text-xs font-mono text-muted-foreground">
            Full-Stack Application
          </span>
        </div>

        <h3 className="text-2xl md:text-3xl font-bold font-display mb-3 group-hover:text-primary transition-colors tracking-tight">
          Financial Tracking App
        </h3>
        <p className="text-muted-foreground mb-6 max-w-xl leading-relaxed">
          A comprehensive financial dashboard to track income, expenses, and savings goals with interactive charts and real-time data visualization.
        </p>

        <div className="flex flex-wrap gap-2 mb-8">
          {["React", "Node.js", "PostgreSQL", "Chart.js", "JWT Auth"].map(
            (tech) => (
              <span key={tech} className="tech-tag">{tech}</span>
            )
          )}
        </div>

        {/* Mini Dashboard Preview */}
        <div className="glass-card p-5 rounded-xl">
          <div className="flex items-center justify-between mb-4">
            <div>
              <p className="text-xs text-muted-foreground">Total Balance</p>
              <p className="text-2xl font-bold font-display text-primary">
                $24,580
              </p>
            </div>
            <div className="flex gap-6">
              <div>
                <p className="text-xs text-muted-foreground">Income</p>
                <p className="text-sm font-semibold" style={{ color: "hsl(140, 60%, 50%)" }}>+$6,200</p>
              </div>
              <div>
                <p className="text-xs text-muted-foreground">Expenses</p>
                <p className="text-sm font-semibold" style={{ color: "hsl(0, 60%, 55%)" }}>-$3,200</p>
              </div>
            </div>
          </div>
          <div className="h-48">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={chartData}>
                <defs>
                  <linearGradient id="incomeGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="hsl(220, 90%, 56%)" stopOpacity={0.3} />
                    <stop offset="95%" stopColor="hsl(220, 90%, 56%)" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="hsl(220, 10%, 20%)" />
                <XAxis dataKey="month" stroke="hsl(220, 10%, 40%)" fontSize={12} />
                <YAxis stroke="hsl(220, 10%, 40%)" fontSize={12} />
                <Area
                  type="monotone"
                  dataKey="income"
                  stroke="hsl(220, 90%, 56%)"
                  fill="url(#incomeGrad)"
                  strokeWidth={2}
                />
                <Area
                  type="monotone"
                  dataKey="expense"
                  stroke="hsl(0, 60%, 50%)"
                  fill="transparent"
                  strokeWidth={1.5}
                  strokeDasharray="4 4"
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>
      </motion.div>

      {/* Other Projects Grid */}
      <div className="grid md:grid-cols-2 gap-5">
        {otherProjects.map((project, i) => (
          <motion.div
            key={project.title}
            className="glass-card p-7 group cursor-default"
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ delay: i * 0.1, duration: 0.4 }}
            whileHover={{
              scale: 1.01,
              boxShadow: "0 0 30px hsl(220 90% 56% / 0.08)",
            }}
          >
            <h3 className="text-lg font-semibold font-display mb-2 group-hover:text-primary transition-colors">
              {project.title}
            </h3>
            <p className="text-sm text-muted-foreground mb-5 leading-relaxed">
              {project.description}
            </p>
            <div className="flex flex-wrap gap-2">
              {project.tech.map((t) => (
                <span key={t} className="tech-tag">{t}</span>
              ))}
            </div>
          </motion.div>
        ))}
      </div>
    </section>
  );
};

export default ProjectsSection;
