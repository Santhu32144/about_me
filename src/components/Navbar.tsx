import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { CarFront, Download, Menu, X } from "lucide-react";
import { Link } from "react-router-dom";
import { profile } from "@/data/portfolio";
import { useActiveSection } from "@/hooks/useActiveSection";

const navLinks = [
  { label: "Work", href: "#work" },
  { label: "Projects", href: "#projects" },
  { label: "Skills", href: "#skills" },
  { label: "Certificates", href: "#certificates" },
  { label: "Writing", href: "#writing" },
  { label: "Contact", href: "#contact" },
];

const sectionIds = ["top", "about", ...navLinks.map((l) => l.href.slice(1))];

const Navbar = () => {
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const active = useActiveSection(sectionIds);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return (
    <header
      className={`fixed inset-x-0 top-0 z-50 transition-colors duration-300 ${
        scrolled || open ? "border-b border-line/60 bg-ink/70 backdrop-blur-xl" : "border-b border-transparent"
      }`}
    >
      <nav className="mx-auto flex h-16 max-w-6xl items-center justify-between px-5 sm:px-8" aria-label="Main">
        <a
          href="#top"
          className="rounded-md font-expanded text-xl font-extrabold tracking-tight"
          onClick={() => setOpen(false)}
          aria-label={`${profile.name}, back to top`}
        >
          {profile.name}
          <span className="text-amber">.</span>
        </a>

        <div className="hidden items-center gap-1 lg:flex">
          {navLinks.map((l) => {
            const isActive = active === l.href.slice(1);
            return (
              <a
                key={l.href}
                href={l.href}
                aria-current={isActive ? "true" : undefined}
                className={`relative rounded-full px-3.5 py-1.5 text-[0.9375rem] transition-colors ${
                  isActive ? "text-foreground" : "text-muted-foreground hover:text-foreground"
                }`}
              >
                {isActive && (
                  <motion.span
                    layoutId="nav-active"
                    className="absolute inset-0 rounded-full bg-foreground/[0.08]"
                    transition={{ type: "spring", stiffness: 380, damping: 32 }}
                  />
                )}
                <span className="relative">{l.label}</span>
              </a>
            );
          })}
          <a
            href={profile.resume}
            download
            className="ml-3 inline-flex items-center gap-2 rounded-full border border-line px-4 py-1.5 text-[0.9375rem] font-semibold transition-colors hover:border-foreground/40"
          >
            <Download className="h-4 w-4" aria-hidden="true" />
            Résumé
          </a>
          <Link
            to="/drive"
            className="ml-1.5 inline-flex items-center gap-2 rounded-full bg-amber px-4 py-1.5 text-[0.9375rem] font-semibold text-ink transition-transform hover:-translate-y-px"
          >
            <CarFront className="h-4 w-4" aria-hidden="true" />
            Drive
          </Link>
        </div>

        <button
          className="grid h-10 w-10 place-items-center rounded-lg text-foreground lg:hidden"
          onClick={() => setOpen((v) => !v)}
          aria-expanded={open}
          aria-controls="mobile-menu"
          aria-label={open ? "Close menu" : "Open menu"}
        >
          {open ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
        </button>
      </nav>

      <AnimatePresence>
        {open && (
          <motion.div
            id="mobile-menu"
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: "auto" }}
            exit={{ opacity: 0, height: 0 }}
            className="overflow-hidden lg:hidden"
          >
            <div className="flex flex-col gap-1 px-5 pb-5">
              {navLinks.map((l) => (
                <a
                  key={l.href}
                  href={l.href}
                  onClick={() => setOpen(false)}
                  className="rounded-lg px-3 py-2.5 text-lg text-foreground/90 hover:bg-foreground/5"
                >
                  {l.label}
                </a>
              ))}
              <a
                href={profile.resume}
                download
                className="mt-2 inline-flex items-center justify-center gap-2 rounded-full border border-line px-4 py-2.5 font-semibold"
              >
                <Download className="h-4 w-4" aria-hidden="true" />
                Download résumé
              </a>
              <Link to="/drive" className="mt-1 inline-flex items-center justify-center gap-2 rounded-full bg-amber px-4 py-2.5 font-semibold text-ink">
                <CarFront className="h-4 w-4" aria-hidden="true" />
                Play the car game
              </Link>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
};

export default Navbar;
