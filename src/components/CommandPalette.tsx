import { useEffect, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Search, ArrowRight, Command } from "lucide-react";

const commands = [
  { label: "Skills", href: "#skills", icon: "⚡" },
  { label: "Projects", href: "#projects", icon: "📁" },
  { label: "Blog", href: "#blog", icon: "📝" },
  { label: "Experience", href: "#experience", icon: "🛤️" },
  { label: "Resume", href: "#resume", icon: "📄" },
  { label: "Contact", href: "#contact", icon: "✉️" },
  { label: "Back to Top", href: "#", icon: "⬆️" },
];

const CommandPalette = () => {
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");
  const [selected, setSelected] = useState(0);

  const filtered = commands.filter((c) =>
    c.label.toLowerCase().includes(query.toLowerCase())
  );

  useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key === "k") {
        e.preventDefault();
        setOpen((v) => !v);
        setQuery("");
        setSelected(0);
      }
      if (e.key === "Escape") setOpen(false);
    };
    window.addEventListener("keydown", handler);
    return () => window.removeEventListener("keydown", handler);
  }, []);

  useEffect(() => {
    if (!open) return;
    const handler = (e: KeyboardEvent) => {
      if (e.key === "ArrowDown") {
        e.preventDefault();
        setSelected((s) => (s + 1) % filtered.length);
      } else if (e.key === "ArrowUp") {
        e.preventDefault();
        setSelected((s) => (s - 1 + filtered.length) % filtered.length);
      } else if (e.key === "Enter" && filtered[selected]) {
        e.preventDefault();
        navigate(filtered[selected].href);
      }
    };
    window.addEventListener("keydown", handler);
    return () => window.removeEventListener("keydown", handler);
  }, [open, filtered, selected]);

  const navigate = (href: string) => {
    setOpen(false);
    if (href === "#") {
      window.scrollTo({ top: 0, behavior: "smooth" });
    } else {
      document.querySelector(href)?.scrollIntoView({ behavior: "smooth" });
    }
  };

  return (
    <AnimatePresence>
      {open && (
        <>
          <motion.div
            className="fixed inset-0 z-[100] bg-background/60 backdrop-blur-sm"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setOpen(false)}
          />
          <motion.div
            className="fixed top-[20%] left-1/2 z-[101] w-full max-w-lg -translate-x-1/2"
            initial={{ opacity: 0, y: -20, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -20, scale: 0.95 }}
            transition={{ duration: 0.15 }}
          >
            <div className="glass-card overflow-hidden shadow-2xl" style={{ boxShadow: "0 0 60px hsl(var(--cobalt) / 0.15)" }}>
              <div className="flex items-center gap-3 px-4 py-3 border-b border-border">
                <Search className="w-4 h-4 text-muted-foreground" />
                <input
                  autoFocus
                  value={query}
                  onChange={(e) => {
                    setQuery(e.target.value);
                    setSelected(0);
                  }}
                  placeholder="Jump to section..."
                  className="flex-1 bg-transparent text-sm text-foreground outline-none placeholder:text-muted-foreground font-mono"
                />
                <kbd className="text-[10px] font-mono text-muted-foreground px-1.5 py-0.5 rounded border border-border bg-secondary">
                  ESC
                </kbd>
              </div>
              <div className="max-h-64 overflow-y-auto p-2">
                {filtered.length === 0 ? (
                  <p className="text-sm text-muted-foreground text-center py-6 font-mono">
                    No results found.
                  </p>
                ) : (
                  filtered.map((cmd, i) => (
                    <button
                      key={cmd.label}
                      onClick={() => navigate(cmd.href)}
                      onMouseEnter={() => setSelected(i)}
                      className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-mono transition-colors ${
                        i === selected
                          ? "bg-primary/10 text-primary"
                          : "text-muted-foreground hover:text-foreground"
                      }`}
                    >
                      <span className="text-base">{cmd.icon}</span>
                      <span className="flex-1 text-left">{cmd.label}</span>
                      {i === selected && (
                        <ArrowRight className="w-3 h-3 text-primary" />
                      )}
                    </button>
                  ))
                )}
              </div>
              <div className="px-4 py-2 border-t border-border flex items-center gap-1 text-[10px] text-muted-foreground font-mono">
                <Command className="w-3 h-3" /> + K to toggle
              </div>
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
};

export default CommandPalette;
