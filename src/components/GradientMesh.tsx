import { motion } from "framer-motion";

interface GradientMeshProps {
  variant?: "hero" | "cool" | "warm";
  className?: string;
}

const GradientMesh = ({ variant = "hero", className = "" }: GradientMeshProps) => {
  const configs = {
    hero: [
      { color: "hsl(var(--cobalt) / 0.08)", x: "20%", y: "30%", size: 500 },
      { color: "hsl(240 80% 60% / 0.06)", x: "70%", y: "60%", size: 400 },
      { color: "hsl(var(--cobalt) / 0.04)", x: "50%", y: "80%", size: 600 },
    ],
    cool: [
      { color: "hsl(var(--cobalt) / 0.06)", x: "80%", y: "20%", size: 450 },
      { color: "hsl(200 70% 50% / 0.04)", x: "20%", y: "70%", size: 350 },
    ],
    warm: [
      { color: "hsl(var(--cobalt) / 0.05)", x: "30%", y: "40%", size: 400 },
      { color: "hsl(260 60% 50% / 0.04)", x: "70%", y: "20%", size: 500 },
    ],
  };

  const blobs = configs[variant];

  return (
    <div className={`absolute inset-0 overflow-hidden pointer-events-none ${className}`}>
      {/* Noise texture overlay */}
      <div
        className="absolute inset-0 opacity-[0.03]"
        style={{
          backgroundImage: `url("data:image/svg+xml,%3Csvg viewBox='0 0 256 256' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='noise'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.9' numOctaves='4' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23noise)'/%3E%3C/svg%3E")`,
          backgroundRepeat: "repeat",
          backgroundSize: "256px 256px",
        }}
      />
      {blobs.map((blob, i) => (
        <motion.div
          key={i}
          className="absolute rounded-full"
          style={{
            width: blob.size,
            height: blob.size,
            background: `radial-gradient(circle, ${blob.color} 0%, transparent 70%)`,
            left: blob.x,
            top: blob.y,
            transform: "translate(-50%, -50%)",
          }}
          animate={{
            x: [0, 30, -20, 0],
            y: [0, -20, 30, 0],
          }}
          transition={{
            duration: 15 + i * 5,
            repeat: Infinity,
            ease: "easeInOut",
          }}
        />
      ))}
    </div>
  );
};

export default GradientMesh;
