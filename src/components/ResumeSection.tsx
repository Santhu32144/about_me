import { motion } from "framer-motion";
import { Download, FileText } from "lucide-react";

const ResumeSection = () => {
  return (
    <section className="section-padding max-w-3xl mx-auto" id="resume">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true }}
        transition={{ duration: 0.5 }}
        className="glass-card p-8 md:p-12 text-center"
      >
        <div className="inline-flex items-center justify-center w-16 h-16 rounded-2xl gradient-cobalt mb-6">
          <FileText className="w-8 h-8 text-primary-foreground" />
        </div>

        <p className="terminal-text mb-2 text-xs tracking-widest uppercase">
          &gt; resume.download()
        </p>
        <h2 className="text-3xl md:text-4xl font-bold font-display mb-4">
          My Resume<span className="text-primary">.</span>
        </h2>
        <p className="text-muted-foreground mb-8 max-w-md mx-auto">
          Interested in working together? Download my resume for a detailed look at my skills, experience, and projects.
        </p>

        <motion.a
          href="/Santo_Resume.pdf"
          download="Santo_Resume.pdf"
          className="inline-flex items-center gap-3 gradient-cobalt px-8 py-4 rounded-lg font-medium text-primary-foreground transition-all animate-glow-pulse"
          whileHover={{ scale: 1.05 }}
          whileTap={{ scale: 0.97 }}
        >
          <Download className="w-5 h-5" />
          Download Resume (PDF)
        </motion.a>

        <p className="mt-4 text-xs text-muted-foreground font-mono">
          Last updated: March 2026
        </p>
      </motion.div>
    </section>
  );
};

export default ResumeSection;
