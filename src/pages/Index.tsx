import { useEffect } from "react";
import SiteBackground from "@/components/SiteBackground";
import Navbar from "@/components/Navbar";
import HeroSection from "@/components/HeroSection";
import AboutSection from "@/components/AboutSection";
import DriveTeaser from "@/components/DriveTeaser";
import WorkSection from "@/components/WorkSection";
import ProjectsSection from "@/components/ProjectsSection";
import SkillsSection from "@/components/SkillsSection";
import CertificationsSection from "@/components/CertificationsSection";
import WritingEducationSection from "@/components/WritingEducationSection";
import ContactSection from "@/components/ContactSection";
import Footer from "@/components/Footer";
import ScrollToTop from "@/components/ScrollToTop";
import CommandPalette from "@/components/CommandPalette";
import KonamiEasterEgg from "@/components/KonamiEasterEgg";
import ClickSpark from "@/components/reactbits/ClickSpark";
import { useDynamicTitle } from "@/hooks/useDynamicTitle";

const Index = () => {
  useDynamicTitle();

  // Links from the game land on a section, e.g. /#projects
  useEffect(() => {
    const id = window.location.hash.slice(1);
    if (id) requestAnimationFrame(() => document.getElementById(id)?.scrollIntoView({ behavior: "instant" }));
    else window.scrollTo({ top: 0, behavior: "instant" });
  }, []);

  return (
    <ClickSpark sparkColor={["#FFB547", "#3DDBD9", "#FFF3D6"]} sparkCount={9} sparkRadius={26} sparkSize={11} shape="streak">
      <a
        href="#work"
        className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[60] focus:rounded-full focus:bg-amber focus:px-4 focus:py-2 focus:font-semibold focus:text-ink"
      >
        Skip to content
      </a>
      <SiteBackground />
      <CommandPalette />
      <KonamiEasterEgg />
      <Navbar />
      <main className="relative z-10">
        <HeroSection />
        {/* The hero gets the background at full strength; reading-heavy sections get it dimmed. */}
        <div className="relative">
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 bg-[linear-gradient(to_bottom,transparent,hsl(var(--ink)/0.74)_45vh)]"
          />
          <AboutSection />
          <DriveTeaser />
          <WorkSection />
          <ProjectsSection />
          <SkillsSection />
          <CertificationsSection />
          <WritingEducationSection />
          <ContactSection />
          <Footer />
        </div>
      </main>
      <ScrollToTop />
    </ClickSpark>
  );
};

export default Index;
