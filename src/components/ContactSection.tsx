import { motion } from "framer-motion";
import { useState, type FormEvent } from "react";
import { toast } from "sonner";
import { useParallax } from "@/hooks/useParallax";
import MagneticButton from "@/components/MagneticButton";
import GradientMesh from "@/components/GradientMesh";

const ContactSection = () => {
  const [formState, setFormState] = useState({ name: "", email: "", message: "" });
  const { ref, y } = useParallax(0.35);

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    toast.success("Message sent! I'll get back to you soon.");
    setFormState({ name: "", email: "", message: "" });
  };

  return (
    <section className="section-padding max-w-3xl mx-auto relative overflow-hidden" id="contact" ref={ref}>
      <GradientMesh variant="warm" />
      <div className="section-divider mb-28 -mt-28" />

      <motion.div
        className="absolute top-20 right-0 w-72 h-72 rounded-full opacity-[0.04] blur-3xl pointer-events-none"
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
          &gt; connect()
        </p>
        <h2 className="text-3xl md:text-5xl font-bold font-display mb-4 tracking-tight">
          Get in Touch<span className="text-primary">.</span>
        </h2>
        <p className="text-muted-foreground mb-14 max-w-lg">
          Have a project in mind or just want to chat? Drop a message — I'd love to hear from you.
        </p>
      </motion.div>

      <motion.form
        onSubmit={handleSubmit}
        className="space-y-6 relative z-10"
        initial={{ opacity: 0, y: 30 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true }}
        transition={{ duration: 0.5, delay: 0.2 }}
      >
        <div className="grid md:grid-cols-2 gap-6">
          <div className="floating-label-group">
            <input
              type="text"
              placeholder=" "
              value={formState.name}
              onChange={(e) => setFormState((s) => ({ ...s, name: e.target.value }))}
              required
            />
            <label>Name</label>
          </div>
          <div className="floating-label-group">
            <input
              type="email"
              placeholder=" "
              value={formState.email}
              onChange={(e) => setFormState((s) => ({ ...s, email: e.target.value }))}
              required
            />
            <label>Email</label>
          </div>
        </div>
        <div className="floating-label-group">
          <textarea
            rows={5}
            placeholder=" "
            value={formState.message}
            onChange={(e) => setFormState((s) => ({ ...s, message: e.target.value }))}
            required
          />
          <label>Message</label>
        </div>

        <MagneticButton>
          <button
            type="submit"
            className="gradient-cobalt px-8 py-3.5 rounded-lg font-medium text-primary-foreground text-sm transition-all animate-glow-pulse"
          >
            Send Message →
          </button>
        </MagneticButton>
      </motion.form>
    </section>
  );
};

export default ContactSection;
