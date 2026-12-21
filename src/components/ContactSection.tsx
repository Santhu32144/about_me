import { Copy, Github, Linkedin, Mail } from "lucide-react";
import { toast } from "sonner";
import SectionTitle from "@/components/SectionTitle";
import { profile } from "@/data/portfolio";

const ContactSection = () => {
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(profile.email);
      toast.success("Email address copied");
    } catch {
      toast.error("Couldn’t copy. Select the address and copy it manually.");
    }
  };

  return (
    <section id="contact" className="section pb-12 md:pb-16">
      <div className="panel relative overflow-hidden rounded-[28px] px-6 py-14 sm:px-12 sm:py-20">
        <div
          className="pointer-events-none absolute -right-24 -top-24 h-72 w-72 rounded-full bg-amber/20 blur-[90px]"
          aria-hidden="true"
        />
        <SectionTitle className="relative">Get in touch</SectionTitle>
        <p className="section-lede relative">
          Email is the quickest way to reach me, whether it’s about a role, a project, or something I’ve built.
        </p>

        <div className="relative mt-10 flex flex-wrap items-center gap-3">
          <a
            href={`mailto:${profile.email}`}
            className="break-all font-semi-expanded text-[clamp(0.95rem,4.3vw,2.25rem)] font-bold text-amber underline decoration-amber/30 underline-offset-[6px] transition-colors hover:decoration-amber"
          >
            {profile.email}
          </a>
          <button
            type="button"
            onClick={copy}
            className="inline-flex items-center gap-1.5 rounded-full border border-line px-3.5 py-1.5 text-[0.9375rem] text-muted-foreground transition-colors hover:border-foreground/30 hover:text-foreground"
          >
            <Copy className="h-4 w-4" aria-hidden="true" />
            Copy
          </button>
        </div>

        <div className="relative mt-10 flex flex-wrap gap-3">
          <a
            href={`mailto:${profile.email}`}
            className="inline-flex items-center gap-2 rounded-full bg-amber px-6 py-3 font-semibold text-ink transition-transform hover:-translate-y-0.5"
          >
            <Mail className="h-4 w-4" aria-hidden="true" />
            Send an email
          </a>
          <a
            href={profile.linkedin}
            target="_blank"
            rel="noreferrer"
            className="inline-flex items-center gap-2 rounded-full border border-line bg-ink/30 px-6 py-3 font-semibold transition-colors hover:border-foreground/30"
          >
            <Linkedin className="h-4 w-4" aria-hidden="true" />
            LinkedIn
          </a>
          <a
            href={profile.github}
            target="_blank"
            rel="noreferrer"
            className="inline-flex items-center gap-2 rounded-full border border-line bg-ink/30 px-6 py-3 font-semibold transition-colors hover:border-foreground/30"
          >
            <Github className="h-4 w-4" aria-hidden="true" />
            GitHub
          </a>
        </div>
      </div>
    </section>
  );
};

export default ContactSection;
