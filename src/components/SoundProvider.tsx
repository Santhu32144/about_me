import { useEffect } from "react";
import { useSoundEffects } from "@/hooks/useSoundEffects";

const SoundProvider = () => {
  const { playHover, playClick } = useSoundEffects();

  useEffect(() => {
    const handleClick = (e: MouseEvent) => {
      const target = e.target as HTMLElement;
      if (target.closest("a, button")) {
        playClick();
      }
    };

    const handleMouseEnter = (e: MouseEvent) => {
      const target = e.target as HTMLElement;
      if (target.matches("a, button") || target.closest("a, button")) {
        playHover();
      }
    };

    document.addEventListener("click", handleClick);
    document.addEventListener("mouseover", handleMouseEnter);
    return () => {
      document.removeEventListener("click", handleClick);
      document.removeEventListener("mouseover", handleMouseEnter);
    };
  }, [playHover, playClick]);

  return null;
};

export default SoundProvider;
