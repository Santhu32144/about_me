import { Download } from "lucide-react";
import PortraitSwap from "@/components/PortraitSwap";
import SectionTitle from "@/components/SectionTitle";
import LogoLoop from "@/components/reactbits/LogoLoop";
import { profile } from "@/data/portfolio";

const tools = [
  "React", "TypeScript", "Node.js", "Express", "Socket.IO", "React Native", "Kotlin", "Python", "FastAPI",
  "PostgreSQL", "Supabase", "Firebase", "Electron", "Tailwind CSS", "nginx", "Argo CD",
].map((name) => ({
  title: name,
  node: (
    <span className="flex items-center gap-12 font-semi-expanded text-2xl font-bold text-foreground/75">
      {name}
      <span className="h-1.5 w-1.5 bg-amber" aria-hidden="true" />
    </span>
  ),
}));

const AboutSection = () => (
  <>
    <div className="relative border-y border-line/60 bg-ink/50 py-6 [mask-image:linear-gradient(to_right,transparent,#000_9%,#000_91%,transparent)]">
      <LogoLoop logos={tools} speed={55} logoHeight={32} gap={48} pauseOnHover ariaLabel="Tools I work with" />
    </div>

    <section id="about" className="section">
      <div className="grid items-center gap-12 lg:grid-cols-[0.92fr_1.08fr] lg:gap-16">
        <PortraitSwap />
        <div>
          <SectionTitle>Hi, I’m Santhosh</SectionTitle>
          <div className="mt-7 max-w-[56ch] space-y-5 text-lg leading-relaxed text-foreground/85">
            <p>
              I studied electronics and instrumentation, joined Delta Electronics as an intern in January 2024, and now build its
              PDU Gen-3 platform on my own: the touch-panel interface, the backend behind it, and the way it all gets installed.
            </p>
            <p>
              In my own time I’ve built a group trip planner that runs to about 36,000 lines of TypeScript, a money and habit
              tracker that’s live on my own domain, and the design board in an open-source Claude desktop app.
            </p>
          </div>
          <a
            href={profile.resume}
            download
            className="mt-8 inline-flex items-center gap-2 rounded-full border border-line bg-panel/60 px-6 py-3 font-semibold transition-colors hover:border-foreground/30"
          >
            <Download className="h-4 w-4" aria-hidden="true" />
            Download résumé
          </a>
        </div>
      </div>
    </section>
  </>
);

export default AboutSection;
