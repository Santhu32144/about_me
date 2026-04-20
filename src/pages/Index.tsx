import Navbar from "@/components/Navbar";
import HeroSection from "@/components/HeroSection";
import TechStackSection from "@/components/TechStackSection";
import CursorGlow from "@/components/CursorGlow";
import ProjectsSection from "@/components/ProjectsSection";
import BlogSection from "@/components/BlogSection";
import TimelineSection from "@/components/TimelineSection";
import ResumeSection from "@/components/ResumeSection";
import ContactSection from "@/components/ContactSection";
import StatusFooter from "@/components/StatusFooter";
import ScrollToTop from "@/components/ScrollToTop";
import LoadingWrapper from "@/components/LoadingScreen";
import CommandPalette from "@/components/CommandPalette";
import KonamiEasterEgg from "@/components/KonamiEasterEgg";
import SoundProvider from "@/components/SoundProvider";
import { useDynamicTitle } from "@/hooks/useDynamicTitle";

const Index = () => {
  useDynamicTitle();

  return (
    <LoadingWrapper>
      <div className="min-h-screen bg-background text-foreground scroll-smooth">
        <CursorGlow />
        <CommandPalette />
        <KonamiEasterEgg />
        <SoundProvider />
        <Navbar />
        <HeroSection />
        <TechStackSection />
        <ProjectsSection />
        <BlogSection />
        <TimelineSection />
        <ResumeSection />
        <ContactSection />
        <StatusFooter />
        <ScrollToTop />
      </div>
    </LoadingWrapper>
  );
};

export default Index;
