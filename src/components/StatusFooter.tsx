import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Github, Linkedin, Twitter } from "lucide-react";

const statusMessages = [
  "Exploring the Backend",
  "Debugging in Production",
  "Shipping Features",
  "On the Road",
  "Writing Clean Code",
  "Optimizing Queries",
];

const StatusFooter = () => {
  const [indiaTime, setIndiaTime] = useState("");
  const [status, setStatus] = useState(statusMessages[0]);

  useEffect(() => {
    const update = () => {
      setIndiaTime(
        new Date().toLocaleTimeString("en-IN", {
          timeZone: "Asia/Kolkata",
          hour: "2-digit",
          minute: "2-digit",
          second: "2-digit",
          hour12: true,
        })
      );
    };
    update();
    const interval = setInterval(update, 1000);
    return () => clearInterval(interval);
  }, []);

  useEffect(() => {
    const interval = setInterval(() => {
      setStatus((prev) => {
        const idx = statusMessages.indexOf(prev);
        return statusMessages[(idx + 1) % statusMessages.length];
      });
    }, 5000);
    return () => clearInterval(interval);
  }, []);

  return (
    <footer className="border-t border-border/50 px-6 md:px-12 lg:px-24 py-8">
      <div className="max-w-7xl mx-auto flex flex-col md:flex-row items-center justify-between gap-4 text-sm font-mono">
        <div className="flex items-center gap-2 text-muted-foreground">
          <span className="text-xs">🇮🇳 IST</span>
          <span className="text-foreground tabular-nums">{indiaTime}</span>
        </div>

        <div className="flex items-center gap-2">
          <span className="w-2 h-2 rounded-full bg-green-400 animate-pulse" />
          <AnimatePresence mode="wait">
            <motion.span
              key={status}
              className="text-muted-foreground text-xs"
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.3 }}
            >
              {status}
            </motion.span>
          </AnimatePresence>
        </div>

        <div className="flex items-center gap-5 text-muted-foreground">
          {[
            { href: "https://github.com/Santhu32144", icon: Github, label: "GitHub" },
            { href: "https://linkedin.com/in/santhosh-r", icon: Linkedin, label: "LinkedIn" },
            { href: "https://twitter.com/santhu_dev", icon: Twitter, label: "Twitter" },
          ].map(({ href, icon: Icon, label }) => (
            <a
              key={label}
              href={href}
              target="_blank"
              rel="noopener noreferrer"
              className="hover:text-primary transition-colors"
              aria-label={label}
            >
              <Icon className="w-4 h-4" />
            </a>
          ))}
        </div>
      </div>
    </footer>
  );
};

export default StatusFooter;
