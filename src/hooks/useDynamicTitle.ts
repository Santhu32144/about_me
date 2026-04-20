import { useEffect } from "react";

const sectionTitles: Record<string, string> = {
  skills: "Skills — Santo",
  projects: "Projects — Santo",
  blog: "Blog — Santo",
  experience: "Experience — Santo",
  resume: "Resume — Santo",
  contact: "Contact — Santo",
};

export function useDynamicTitle() {
  useEffect(() => {
    const sections = Object.keys(sectionTitles);
    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries.filter((e) => e.isIntersecting);
        if (visible.length > 0) {
          const best = visible.reduce((a, b) =>
            a.intersectionRatio > b.intersectionRatio ? a : b
          );
          const title = sectionTitles[best.target.id];
          if (title) document.title = title;
        } else {
          document.title = "Santo | Full-Stack Developer";
        }
      },
      { rootMargin: "-30% 0px -50% 0px", threshold: [0, 0.3] }
    );

    sections.forEach((id) => {
      const el = document.getElementById(id);
      if (el) observer.observe(el);
    });

    return () => observer.disconnect();
  }, []);
}
