import { useRef } from "react";
import { motion, useReducedMotion, useScroll, useTransform } from "framer-motion";

/** Section heading that opens from condensed to expanded as it scrolls into view. */
const SectionTitle = ({ children, className = "" }: { children: string; className?: string }) => {
  const ref = useRef<HTMLHeadingElement>(null);
  const reduce = useReducedMotion();
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start 1", "start 0.55"] });
  const width = useTransform(scrollYProgress, [0, 1], [62, 125]);
  const settings = useTransform(width, (w) => `"wdth" ${reduce ? 125 : w.toFixed(1)}, "wght" 760`);

  return (
    <motion.h2 ref={ref} className={`section-title ${className}`} style={{ fontVariationSettings: settings }}>
      {children}
    </motion.h2>
  );
};

export default SectionTitle;
