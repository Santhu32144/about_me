import SectionTitle from "@/components/SectionTitle";
import { skills } from "@/data/portfolio";

const SkillsSection = () => (
  <section id="skills" className="section">
    <SectionTitle>Skills</SectionTitle>
    <p className="section-lede">The languages, frameworks and tools I use across the stack.</p>

    <dl className="panel mt-14 overflow-hidden rounded-[20px]">
      {skills.map((s, i) => (
        <div
          key={s.group}
          className={`grid gap-3 px-6 py-5 sm:px-8 md:grid-cols-[13rem_1fr] md:gap-8 ${
            i ? "border-t border-line/70" : ""
          } ${i % 2 ? "bg-ink/20" : ""}`}
        >
          <dt className="pt-0.5 font-semibold text-foreground">{s.group}</dt>
          <dd>
            <ul className="flex flex-wrap gap-1.5">
              {s.items.map((item) => (
                <li key={item} className="chip">
                  {item}
                </li>
              ))}
            </ul>
          </dd>
        </div>
      ))}
    </dl>
  </section>
);

export default SkillsSection;
