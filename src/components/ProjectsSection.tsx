import { motion } from "framer-motion";
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, ResponsiveContainer, BarChart, Bar, Legend, Tooltip } from "recharts";
import GradientMesh from "@/components/GradientMesh";
import { ExternalLink, Github } from "lucide-react";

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
    title: "Portfolio Website",
    tech: ["React", "TypeScript", "Tailwind CSS"],
    description: "Modern, animated personal portfolio with Framer Motion, Recharts, and interactive components",
    github: "https://github.com/Santhu32144/about_me",
    live: "https://santo.dev"
  },
  {
    title: "More Projects Coming Soon",
    tech: ["React", "Node.js", "PostgreSQL"],
    description: "Exciting full-stack projects in development — stay tuned!",
    github: "#",
    live: "#"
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
        className="glass-card p-8 md:p-10 mb-8 relative overflow-hidden group border-l-4 border-l-primary"
        initial={{ opacity: 0, y: 30 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true }}
        transition={{ duration: 0.6 }}
        whileHover={{ boxShadow: "0 0 60px hsl(220 90% 56% / 0.15)", scale: 1.01 }}
      >
        <div className="absolute top-0 right-0 w-80 h-80 gradient-cobalt opacity-[0.05] rounded-full blur-3xl -translate-y-1/2 translate-x-1/2" />

        <div className="flex items-center justify-between mb-6">
          <div className="flex items-center gap-3">
            <span className="text-xs font-mono px-3 py-1.5 rounded-full bg-gradient-to-r from-primary/80 to-primary/60 text-primary-foreground font-semibold">
              ⭐ Featured
            </span>
            <span className="text-xs font-mono text-muted-foreground bg-secondary/40 px-3 py-1.5 rounded-full">
              Full-Stack Application
            </span>
          </div>
        </div>

        <h3 className="text-3xl md:text-4xl font-bold font-display mb-3 group-hover:text-primary transition-colors tracking-tight">
          Habex - Financial Tracking App
        </h3>
        <p className="text-muted-foreground mb-6 max-w-xl leading-relaxed text-lg">
          A comprehensive financial dashboard designed to track income, expenses, and savings goals with interactive visualizations, real-time data updates, and intelligent financial insights.
        </p>

        <div className="flex flex-wrap gap-2 mb-8">
          {["React 18", "Node.js", "Express", "PostgreSQL", "Recharts", "JWT Auth", "Tailwind CSS"].map(
            (tech) => (
              <span key={tech} className="tech-tag bg-secondary/50 hover:bg-secondary/70 transition-colors">{tech}</span>
            )
          )}
        </div>

        {/* Project Links */}
        <div className="flex flex-wrap gap-4 mb-8">
          <a
            href="https://habex.santhu.site/"
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg gradient-cobalt text-primary-foreground font-medium hover:scale-105 transition-transform glow-cobalt text-sm"
          >
            <ExternalLink size={16} />
            Live Demo
          </a>
          <a
            href="https://github.com/Santhu32144/habex"
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg glass-card font-medium hover:bg-secondary/50 transition-colors text-sm"
          >
            <Github size={16} />
            Source Code
          </a>
        </div>

        {/* Mini Dashboard Preview */}
        <div className="glass-card p-6 rounded-xl border border-border/50 backdrop-blur">
          <div className="grid md:grid-cols-2 gap-6">
            <div>
              <div className="flex items-center justify-between mb-6">
                <div>
                  <p className="text-xs text-muted-foreground uppercase tracking-wider font-semibold">Total Balance</p>
                  <p className="text-3xl font-bold font-display text-primary mt-2">
                    $24,580
                  </p>
                </div>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div className="p-4 rounded-lg bg-gradient-to-br from-emerald-500/10 to-emerald-500/5 border border-emerald-500/20">
                  <p className="text-xs text-emerald-400 uppercase tracking-wider font-semibold">Income</p>
                  <p className="text-2xl font-bold text-emerald-400 mt-2">+$6,200</p>
                </div>
                <div className="p-4 rounded-lg bg-gradient-to-br from-red-500/10 to-red-500/5 border border-red-500/20">
                  <p className="text-xs text-red-400 uppercase tracking-wider font-semibold">Expenses</p>
                  <p className="text-2xl font-bold text-red-400 mt-2">-$3,200</p>
                </div>
              </div>
            </div>
            <div className="h-64 md:h-auto">
              <ResponsiveContainer width="100%" height={300}>
                <BarChart data={chartData} margin={{ top: 20, right: 20, left: 0, bottom: 0 }}>
                  <defs>
                    <linearGradient id="incomeGradient" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="0%" stopColor="hsl(140, 80%, 50%)" stopOpacity={0.8} />
                      <stop offset="100%" stopColor="hsl(140, 80%, 50%)" stopOpacity={0.2} />
                    </linearGradient>
                    <linearGradient id="expenseGradient" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="0%" stopColor="hsl(0, 80%, 50%)" stopOpacity={0.8} />
                      <stop offset="100%" stopColor="hsl(0, 80%, 50%)" stopOpacity={0.2} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" stroke="hsl(220, 10%, 25%)" />
                  <XAxis dataKey="month" stroke="hsl(220, 10%, 50%)" fontSize={11} />
                  <YAxis stroke="hsl(220, 10%, 50%)" fontSize={11} width={30} />
                  <Tooltip contentStyle={{ backgroundColor: "hsl(220, 20%, 10%)", border: "1px solid hsl(220, 20%, 30%)", borderRadius: "8px" }} />
                  <Bar dataKey="income" fill="url(#incomeGradient)" radius={[8, 8, 0, 0]} />
                  <Bar dataKey="expense" fill="url(#expenseGradient)" radius={[8, 8, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>
        </div>

        {/* Features List */}
        <div className="mt-8 grid md:grid-cols-3 gap-4">
          <div className="p-4 rounded-lg bg-secondary/30 border border-border/30">
            <p className="text-sm font-semibold text-primary mb-1">📊 Analytics Dashboard</p>
            <p className="text-xs text-muted-foreground">Real-time financial insights and trends</p>
          </div>
          <div className="p-4 rounded-lg bg-secondary/30 border border-border/30">
            <p className="text-sm font-semibold text-primary mb-1">💰 Budget Tracking</p>
            <p className="text-xs text-muted-foreground">Monitor income and expenses by category</p>
          </div>
          <div className="p-4 rounded-lg bg-secondary/30 border border-border/30">
            <p className="text-sm font-semibold text-primary mb-1">🎯 Goal Setting</p>
            <p className="text-xs text-muted-foreground">Set and track financial goals</p>
          </div>
        </div>
      </motion.div>

      {/* Other Projects Grid */}
      <div className="mt-16">
        <motion.div
          initial={{ opacity: 0 }}
          whileInView={{ opacity: 1 }}
          viewport={{ once: true }}
          transition={{ duration: 0.5 }}
          className="mb-8"
        >
          <h3 className="text-xl font-semibold text-muted-foreground mb-2">Other Projects</h3>
          <div className="h-1 w-16 bg-gradient-to-r from-primary to-transparent rounded-full" />
        </motion.div>
        <div className="grid md:grid-cols-2 gap-5">
          {otherProjects.map((project, i) => (
            <motion.div
              key={project.title}
              className="glass-card p-7 group hover:border-primary/50 border border-border/30 transition-all"
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: i * 0.1, duration: 0.4 }}
              whileHover={{
                scale: 1.02,
                boxShadow: "0 0 40px hsl(220 90% 56% / 0.1)",
              }}
            >
              <h3 className="text-lg font-semibold font-display mb-2 group-hover:text-primary transition-colors">
                {project.title}
              </h3>
              <p className="text-sm text-muted-foreground mb-5 leading-relaxed">
                {project.description}
              </p>
              <div className="flex flex-wrap gap-2 mb-4">
                {project.tech.map((t) => (
                  <span key={t} className="tech-tag text-xs">{t}</span>
                ))}
              </div>
              <div className="flex gap-2 pt-4 border-t border-border/30">
                <a href={project.github} className="flex items-center gap-1 text-xs text-muted-foreground hover:text-primary transition-colors">
                  <Github size={14} /> Code
                </a>
                <a href={project.live} className="flex items-center gap-1 text-xs text-muted-foreground hover:text-primary transition-colors">
                  <ExternalLink size={14} /> Demo
                </a>
              </div>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
};

export default ProjectsSection;
