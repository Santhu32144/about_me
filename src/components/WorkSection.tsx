import { motion } from "framer-motion";
import SectionTitle from "@/components/SectionTitle";
import { roles, stackLayers } from "@/data/portfolio";

const WorkSection = () => (
  <section id="work" className="section">
    <SectionTitle>Work</SectionTitle>
    <p className="section-lede">
      Two and a half years at Delta Electronics India in Bengaluru, from intern to sole developer of the PDU Gen-3 platform.
    </p>

    {/* Role progression: a real sequence, so it reads left to right */}
    <ol className="mt-14 grid gap-8 md:grid-cols-3 md:gap-6">
      {roles.map((r, i) => {
        const current = i === roles.length - 1;
        return (
          <li key={r.title} className="relative">
            <div className="flex items-center gap-3">
              <span
                className={`grid h-3.5 w-3.5 shrink-0 place-items-center rounded-full border ${
                  current ? "border-amber bg-amber/20" : "border-line bg-ink"
                }`}
                aria-hidden="true"
              >
                {current && <span className="h-1.5 w-1.5 rounded-full bg-amber" />}
              </span>
              {!current && (
                <motion.span
                  aria-hidden="true"
                  className="hidden h-0.5 flex-1 origin-left bg-gradient-to-r from-line to-amber/70 md:block"
                  initial={{ scaleX: 0 }}
                  whileInView={{ scaleX: 1 }}
                  viewport={{ once: true, margin: "0px 0px -25% 0px" }}
                  transition={{ duration: 0.7, delay: i * 0.6, ease: "easeInOut" }}
                />
              )}
            </div>
            <p className={`mt-4 text-[0.9375rem] tabular-nums ${current ? "text-amber" : "text-muted-foreground"}`}>{r.period}</p>
            <h3 className="mt-1 text-xl font-semibold leading-snug">{r.title}</h3>
            <p className="mt-2 text-[0.9375rem] leading-relaxed text-muted-foreground">{r.summary}</p>
          </li>
        );
      })}
    </ol>

    {/* What I built on the platform, by layer */}
    <div className="mt-24">
      <h3 className="font-semi-expanded text-2xl font-bold sm:text-3xl">PDU Gen-3, layer by layer</h3>
      <p className="mt-3 max-w-[60ch] text-muted-foreground">
        The platform I build and own end to end, shipped on customer-facing Power Distribution Units.
      </p>

      <div className="panel mt-10 overflow-hidden rounded-[20px]">
        {stackLayers.map((layer, i) => (
          <div
            key={layer.name}
            className={`grid gap-5 p-6 sm:p-8 lg:grid-cols-[15rem_1fr] lg:gap-10 ${i ? "border-t border-line/70" : ""}`}
          >
            <div>
              <h4 className="font-semi-expanded text-xl font-bold">{layer.name}</h4>
              <ul className="mt-3 flex flex-wrap gap-1.5" aria-label={`${layer.name} technologies`}>
                {layer.tech.map((t) => (
                  <li key={t} className="chip">
                    {t}
                  </li>
                ))}
              </ul>
            </div>
            <ul className="space-y-3 text-[1rem] leading-relaxed text-foreground/85">
              {layer.points.map((p) => (
                <li key={p} className="relative pl-5">
                  <span className="absolute left-0 top-[0.7em] h-1.5 w-1.5 rounded-full bg-amber/70" aria-hidden="true" />
                  {p}
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>
    </div>
  </section>
);

export default WorkSection;
