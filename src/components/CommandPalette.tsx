import { useEffect, useMemo, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { CornerDownLeft, Search } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { backgrounds, setBackground, useBackground } from "@/lib/background";
import { profile } from "@/data/portfolio";

type Command = { label: string; group: string; run: () => void; hint?: string };

const scrollTo = (id: string) => {
  if (id === "top") window.scrollTo({ top: 0, behavior: "smooth" });
  else document.getElementById(id)?.scrollIntoView({ behavior: "smooth" });
};

const CommandPalette = () => {
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");
  const [selected, setSelected] = useState(0);
  const bg = useBackground();
  const navigate = useNavigate();

  const commands = useMemo<Command[]>(
    () => [
      ...[
        ["Top", "top"],
        ["About", "about"],
        ["Work", "work"],
        ["Projects", "projects"],
        ["Skills", "skills"],
        ["Certificates", "certificates"],
        ["Writing", "writing"],
        ["Education", "education"],
        ["Contact", "contact"],
      ].map(([label, id]) => ({ label, group: "Go to", run: () => scrollTo(id) })),
      { label: "Play the car game", group: "Actions", run: () => navigate("/drive") },
      { label: "Download résumé", group: "Actions", run: () => window.open(profile.resume, "_blank") },
      { label: "Send an email", group: "Actions", run: () => (window.location.href = `mailto:${profile.email}`) },
      { label: "Open GitHub", group: "Actions", run: () => window.open(profile.github, "_blank", "noreferrer") },
      { label: "Open LinkedIn", group: "Actions", run: () => window.open(profile.linkedin, "_blank", "noreferrer") },
      ...backgrounds.map((b) => ({
        label: `Background: ${b.label}`,
        group: "Background",
        hint: bg === b.id ? "Current" : undefined,
        run: () => setBackground(b.id),
      })),
    ],
    [bg, navigate],
  );

  const filtered = commands.filter((c) => c.label.toLowerCase().includes(query.toLowerCase()));

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setOpen((v) => !v);
        setQuery("");
        setSelected(0);
      }
      if (e.key === "Escape") setOpen(false);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  const run = (c: Command) => {
    setOpen(false);
    c.run();
  };

  const onInputKey = (e: React.KeyboardEvent) => {
    if (!filtered.length) return;
    if (e.key === "ArrowDown") {
      e.preventDefault();
      setSelected((s) => (s + 1) % filtered.length);
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      setSelected((s) => (s - 1 + filtered.length) % filtered.length);
    } else if (e.key === "Enter" && filtered[selected]) {
      e.preventDefault();
      run(filtered[selected]);
    }
  };

  return (
    <AnimatePresence>
      {open && (
        <>
          <motion.div
            className="fixed inset-0 z-[100] bg-ink/70 backdrop-blur-sm"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setOpen(false)}
          />
          <motion.div
            role="dialog"
            aria-modal="true"
            aria-label="Command menu"
            className="fixed left-1/2 top-[18%] z-[101] w-[calc(100%-2rem)] max-w-lg -translate-x-1/2"
            initial={{ opacity: 0, y: -12, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -12, scale: 0.98 }}
            transition={{ duration: 0.15 }}
          >
            <div className="panel overflow-hidden rounded-2xl bg-panel/95 shadow-2xl">
              <div className="flex items-center gap-3 border-b border-line px-4 py-3">
                <Search className="h-4 w-4 text-muted-foreground" aria-hidden="true" />
                <input
                  autoFocus
                  value={query}
                  onChange={(e) => {
                    setQuery(e.target.value);
                    setSelected(0);
                  }}
                  onKeyDown={onInputKey}
                  placeholder="Jump to a section or run an action"
                  aria-label="Search commands"
                  className="flex-1 bg-transparent text-[0.9375rem] text-foreground outline-none placeholder:text-muted-foreground focus-visible:outline-none"
                />
                <kbd className="rounded border border-line px-1.5 py-0.5 text-[0.6875rem] text-muted-foreground">Esc</kbd>
              </div>
              <div className="max-h-80 overflow-y-auto p-2">
                {filtered.length === 0 ? (
                  <p className="py-6 text-center text-[0.9375rem] text-muted-foreground">No matches. Try “projects” or “résumé”.</p>
                ) : (
                  filtered.map((c, i) => (
                    <div key={c.label}>
                      {(i === 0 || filtered[i - 1].group !== c.group) && (
                        <p className="px-3 pb-1 pt-3 text-[0.75rem] text-muted-foreground first:pt-1">{c.group}</p>
                      )}
                      <button
                        type="button"
                        onClick={() => run(c)}
                        onMouseEnter={() => setSelected(i)}
                        className={`flex w-full items-center gap-3 rounded-lg px-3 py-2 text-left text-[0.9375rem] transition-colors ${
                          i === selected ? "bg-foreground/[0.07] text-foreground" : "text-foreground/75"
                        }`}
                      >
                        <span className="flex-1">{c.label}</span>
                        {c.hint && <span className="text-[0.75rem] text-amber">{c.hint}</span>}
                        {i === selected && <CornerDownLeft className="h-3.5 w-3.5 text-muted-foreground" aria-hidden="true" />}
                      </button>
                    </div>
                  ))
                )}
              </div>
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
};

export default CommandPalette;
