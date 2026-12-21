import { ArrowUpRight } from "lucide-react";
import SectionTitle from "@/components/SectionTitle";
import ScrollStack, { ScrollStackItem } from "@/components/reactbits/ScrollStack";
import { projects, type Project } from "@/data/portfolio";
import { useMediaQuery } from "@/hooks/useMediaQuery";

/** Each picture is the project's landmark in the car game. */
const pictures: Record<string, { src: string; alt: string }> = {
  Jourvia: { src: "/game/jourvia.webp", alt: "Two hills with map pins and a tent, from the car game" },
  LocalClaude: { src: "/game/localclaude.webp", alt: "Design frames on easels, from the car game" },
  Habex: { src: "/game/habex.webp", alt: "Stacks of coins, each taller than the last, from the car game" },
  FraudShield: { src: "/game/fraudshield.webp", alt: "A shield with a scanning ring, from the car game" },
  "Time Tracker": { src: "/game/timetracker.webp", alt: "A clock tower, from the car game" },
};

const Card = ({ p }: { p: Project }) => {
  const live = p.status === "Live";
  const pic = pictures[p.name];
  return (
    <article className="grid h-full lg:grid-cols-[1.2fr_0.8fr]">
      <div className="flex flex-col p-6 sm:p-9 lg:p-10">
        <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
          <h3 className="font-expanded text-3xl font-extrabold tracking-tight sm:text-[2.6rem] sm:leading-none">{p.name}</h3>
          {p.status && (
            <span className={`inline-flex items-center gap-1.5 text-[0.9375rem] ${live ? "text-signal" : "text-muted-foreground"}`}>
              {live && <span className="h-1.5 w-1.5 rounded-full bg-signal animate-signal-pulse" aria-hidden="true" />}
              {p.status}
            </span>
          )}
        </div>
        <p className="mt-2 text-muted-foreground">{p.kind}</p>
        <p className="mt-4 max-w-[60ch] leading-relaxed text-foreground/95">{p.summary}</p>
        <ul className="mt-4 max-w-[62ch] space-y-2 text-[0.9375rem] leading-relaxed text-foreground/75">
          {p.points.map((x) => (
            <li key={x} className="relative pl-4">
              <span className="absolute left-0 top-[0.65em] h-1.5 w-1.5 bg-amber" aria-hidden="true" />
              {x}
            </li>
          ))}
        </ul>
        {p.specs && (
          <dl className="mt-5 space-y-1.5 text-[0.9375rem] leading-snug lg:hidden">
            {p.specs.map((s) => (
              <div key={s.label} className="grid grid-cols-[6rem_1fr] gap-3">
                <dt className="text-muted-foreground">{s.label}</dt>
                <dd>{s.value}</dd>
              </div>
            ))}
          </dl>
        )}
        <div className="mt-auto flex flex-wrap items-center gap-x-6 gap-y-4 pt-6">
          <ul className="flex flex-wrap gap-1.5" aria-label="Built with">
            {p.stack.map((s) => (
              <li key={s} className="chip">
                {s}
              </li>
            ))}
          </ul>
          {p.links?.map((l) => (
            <a
              key={l.href}
              href={l.href}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-1 font-semibold text-amber underline-offset-4 hover:underline"
            >
              {l.label}
              <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
            </a>
          ))}
        </div>
      </div>

      <div className="relative order-first min-h-[13rem] overflow-hidden rounded-t-[27px] lg:order-none lg:rounded-r-[27px] lg:rounded-tl-none">
        <img src={pic.src} alt={pic.alt} width={960} height={720} loading="lazy" className="absolute inset-0 h-full w-full object-cover" />
        {p.specs && (
          <dl className="absolute inset-x-0 bottom-0 hidden space-y-1.5 bg-gradient-to-t from-ink via-ink/95 via-75% to-transparent p-6 pt-14 text-[0.875rem] leading-snug lg:block">
            {p.specs.map((s) => (
              <div key={s.label} className="grid grid-cols-[5.5rem_1fr] gap-3">
                <dt className="text-foreground/65">{s.label}</dt>
                <dd>{s.value}</dd>
              </div>
            ))}
          </dl>
        )}
      </div>
    </article>
  );
};

const ProjectsSection = () => {
  // Pinned cards need room; on smaller screens they'd hide their own text, so they become a plain list
  const roomy = useMediaQuery("(min-width: 1024px) and (min-height: 660px)");

  return (
    <section id="projects" className="section">
      <SectionTitle>Projects</SectionTitle>
      <p className="section-lede">Things I’ve built outside the day job, from a 36k-line mobile app to small tools that save me time.</p>

      {roomy ? (
        <ScrollStack
          useWindowScroll
          smoothScroll={false}
          itemDistance={120}
          itemStackDistance={16}
          stackPosition="88px"
          baseScale={0.88}
          itemScale={0.03}
          dimAmount={0.45}
          holdDistance={120}
          className="mt-14"
        >
          {projects.map((p) => (
            <ScrollStackItem key={p.name} itemClassName="!h-[min(34rem,calc(100svh-11rem))] !p-0 ![background:#0d1323] ![color:inherit]">
              <Card p={p} />
            </ScrollStackItem>
          ))}
        </ScrollStack>
      ) : (
        <div className="mt-12 grid gap-6">
          {projects.map((p) => (
            <div key={p.name} className="rounded-[28px] border border-line/80 bg-[#0d1323]">
              <Card p={p} />
            </div>
          ))}
        </div>
      )}
    </section>
  );
};

export default ProjectsSection;
