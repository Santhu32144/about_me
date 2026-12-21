import { useEffect, useState } from "react";
import { backgrounds, setBackground, useBackground } from "@/lib/background";
import { profile } from "@/data/portfolio";

const formatIST = () =>
  new Date().toLocaleTimeString("en-IN", {
    timeZone: "Asia/Kolkata",
    hour: "numeric",
    minute: "2-digit",
    hour12: true,
  });

const Footer = () => {
  const [time, setTime] = useState(formatIST);
  const bg = useBackground();

  useEffect(() => {
    const id = setInterval(() => setTime(formatIST()), 15_000);
    return () => clearInterval(id);
  }, []);

  return (
    <footer className="relative mx-auto w-full max-w-6xl px-5 pb-10 pt-6 sm:px-8">
      <div className="flex flex-col gap-8 border-t border-line/70 pt-8 md:flex-row md:items-center md:justify-between">
        <div className="text-[0.9375rem] text-muted-foreground">
          <p>
            © {new Date().getFullYear()} {profile.name}
          </p>
          <p className="mt-1">
            It’s <span className="tabular-nums text-foreground/90">{time}</span> in Bengaluru
          </p>
        </div>

        <div>
          <p id="bg-label" className="mb-2 text-[0.875rem] text-muted-foreground">
            Background, from{" "}
            <a href="https://reactbits.dev" target="_blank" rel="noreferrer" className="text-link">
              React Bits
            </a>
          </p>
          <div role="radiogroup" aria-labelledby="bg-label" className="flex flex-wrap gap-1 rounded-full border border-line bg-panel/60 p-1 backdrop-blur">
            {backgrounds.map((b) => {
              const active = bg === b.id;
              return (
                <button
                  key={b.id}
                  type="button"
                  role="radio"
                  aria-checked={active}
                  onClick={() => setBackground(b.id)}
                  className={`rounded-full px-3 py-1 text-[0.875rem] transition-colors ${
                    active ? "bg-amber font-semibold text-ink" : "text-muted-foreground hover:text-foreground"
                  }`}
                >
                  {b.label}
                </button>
              );
            })}
          </div>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
