import { useEffect } from "react";
import { useActiveSection } from "@/hooks/useActiveSection";

const BASE = "Santhosh | Full Stack Engineer";

const titles: Record<string, string> = {
  top: BASE,
  about: "About | Santhosh",
  work: "Work | Santhosh",
  projects: "Projects | Santhosh",
  skills: "Skills | Santhosh",
  certificates: "Certificates | Santhosh",
  writing: "Writing | Santhosh",
  contact: "Contact | Santhosh",
};

const ids = Object.keys(titles);

export function useDynamicTitle() {
  const active = useActiveSection(ids);
  useEffect(() => {
    document.title = titles[active] ?? BASE;
  }, [active]);
}
