import { ArrowUpRight } from "lucide-react";
import SectionTitle from "@/components/SectionTitle";
import { education, extras, posts, profile } from "@/data/portfolio";

const WritingEducationSection = () => (
  <section id="writing" className="section">
    <div className="grid gap-20 lg:grid-cols-[1.1fr_0.9fr] lg:gap-16">
      <div>
        <SectionTitle>Writing</SectionTitle>
        <p className="section-lede">Beginner-friendly notes on React Native, published on Hashnode.</p>

        <ul className="mt-10 divide-y divide-line/70 border-y border-line/70">
          {posts.map((p) => (
            <li key={p.title}>
              <a
                href={p.url}
                target="_blank"
                rel="noreferrer"
                className="group grid gap-1 py-5 transition-colors sm:grid-cols-[1fr_auto] sm:gap-6"
              >
                <span>
                  <span className="text-lg font-semibold leading-snug transition-colors group-hover:text-amber">{p.title}</span>
                  <span className="mt-1 block text-[0.9375rem] text-muted-foreground">{p.excerpt}</span>
                </span>
                <span className="flex items-start gap-1 whitespace-nowrap pt-1 text-[0.875rem] text-muted-foreground">
                  {p.date}
                  <ArrowUpRight className="h-4 w-4 transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5" aria-hidden="true" />
                </span>
              </a>
            </li>
          ))}
        </ul>
        <a href={profile.hashnode} target="_blank" rel="noreferrer" className="text-link mt-6 inline-block">
          All posts on Hashnode
        </a>
      </div>

      <div id="education" className="scroll-mt-24">
        <SectionTitle>Education</SectionTitle>
        <ol className="mt-10 space-y-7">
          {education.map((e, i) => (
            <li key={e.school} className="grid grid-cols-[1fr_auto] gap-4">
              <div>
                <p className={`font-semibold leading-snug ${i === 0 ? "text-lg" : ""}`}>{e.school}</p>
                <p className="mt-0.5 text-[0.9375rem] text-muted-foreground">{e.detail}</p>
              </div>
              <p className="pt-0.5 text-[0.875rem] tabular-nums text-muted-foreground">{e.period}</p>
            </li>
          ))}
        </ol>

        <h3 className="mt-14 font-semi-expanded text-xl font-bold">Outside the classroom</h3>
        <ul className="mt-5 space-y-5">
          {extras.map((x) => (
            <li key={x.title}>
              <p className="font-semibold">{x.title}</p>
              <p className="mt-0.5 text-[0.9375rem] leading-relaxed text-muted-foreground">{x.detail}</p>
            </li>
          ))}
        </ul>
      </div>
    </div>
  </section>
);

export default WritingEducationSection;
