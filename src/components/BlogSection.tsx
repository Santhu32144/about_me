import { motion } from "framer-motion";
import { Clock, ArrowUpRight } from "lucide-react";
import GradientMesh from "@/components/GradientMesh";

const posts = [
  {
    title: "How to Install and Set Up React Native for Beginners",
    excerpt: "A detailed, step-by-step guide to installing and running React Native on your local machine, perfect for beginners starting their mobile development journey.",
    date: "Sep 14, 2025",
    readTime: "3 min",
    tags: ["React Native", "Android", "Setup"],
    url: "https://hashnode.com/@Santhu639",
    code: `npm install -g react-native-cli

npx @react-native-community/cli init MyApp

cd MyApp
npx react-native run-android`,
  },
  {
    title: "Best Advice on React Native for Beginners",
    excerpt: "A structured approach to kickstart your React Native journey with key steps covering installation, running on emulators, managing libraries, and troubleshooting common errors.",
    date: "Sep 14, 2025",
    readTime: "4 min",
    tags: ["React Native", "Beginners", "Guide"],
    url: "https://hashnode.com/@Santhu639",
    code: `npx @react-native-community/cli init MyFirstApp

npx react-native start

npx react-native run-android

./gradlew clean  // Clean build when issues occur`,
  },
  {
    title: "Best Steps to Use React Native Vector Icons for Android",
    excerpt: "A comprehensive guide to correctly installing and using React Native Vector Icons in Android, solving common font linking issues and icon rendering problems.",
    date: "Sep 2, 2025",
    readTime: "2 min",
    tags: ["React Native", "Icons", "Android"],
    url: "https://hashnode.com/@Santhu639",
    code: `npm install --save react-native-vector-icons
npm install --save @types/react-native-vector-icons

import Icon from 'react-native-vector-icons/FontAwesome';
const myIcon = <Icon name="rocket" size={30} color="#900" />;`,
  },
];

const containerVariants = {
  hidden: {},
  visible: { transition: { staggerChildren: 0.12 } },
};

const cardVariants = {
  hidden: { opacity: 0, y: 30 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.5 } },
};

const BlogSection = () => {
  return (
    <section className="section-padding max-w-7xl mx-auto relative overflow-hidden" id="blog">
      <GradientMesh variant="warm" />
      <div className="section-divider mb-28 -mt-28" />

      <motion.div
        initial={{ opacity: 0, y: 20 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true }}
        transition={{ duration: 0.5 }}
        className="relative z-10"
      >
        <p className="terminal-text mb-2 text-xs tracking-widest uppercase">
          &gt; blog.latest()
        </p>
        <h2 className="text-3xl md:text-5xl font-bold font-display mb-4 tracking-tight">
          Articles<span className="text-primary">.</span>
        </h2>
        <p className="text-muted-foreground mb-14 max-w-lg">
          Writing about the things I learn — performance, architecture, and the craft of building software.
        </p>
      </motion.div>

      <motion.div
        className="grid gap-6 md:grid-cols-2 lg:grid-cols-3"
        variants={containerVariants}
        initial="hidden"
        whileInView="visible"
        viewport={{ once: true, margin: "-80px" }}
      >
        {posts.map((post) => (
          <motion.a
            key={post.title}
            href={post.url}
            target="_blank"
            rel="noopener noreferrer"
            variants={cardVariants}
            className="glass-card group flex flex-col overflow-hidden cursor-pointer hover:border-primary/50 border border-border/30 transition-all"
            whileHover={{
              scale: 1.02,
              boxShadow: "0 0 40px hsl(220 90% 56% / 0.1)",
            }}
          >
            {/* Code preview */}
            <div className="relative bg-secondary/40 p-4 border-b border-border overflow-hidden">
              <div className="flex items-center gap-1.5 mb-3">
                <div className="w-2.5 h-2.5 rounded-full bg-destructive/50" />
                <div className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: "hsl(45, 80%, 50%, 0.5)" }} />
                <div className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: "hsl(140, 60%, 45%, 0.5)" }} />
              </div>
              <pre className="font-mono text-xs leading-relaxed text-muted-foreground overflow-hidden max-h-32">
                <code>{post.code}</code>
              </pre>
              <div className="absolute bottom-0 left-0 right-0 h-10 bg-gradient-to-t from-secondary/60 to-transparent" />
            </div>

            {/* Content */}
            <div className="p-6 flex flex-col flex-1">
              <div className="flex items-center gap-3 text-xs text-muted-foreground mb-3 font-mono">
                <span>{post.date}</span>
                <span className="flex items-center gap-1">
                  <Clock className="w-3 h-3" />
                  {post.readTime}
                </span>
              </div>

              <h3 className="text-lg font-semibold font-display mb-2 group-hover:text-primary transition-colors leading-snug tracking-tight">
                {post.title}
              </h3>

              <p className="text-sm text-muted-foreground leading-relaxed mb-5 flex-1">
                {post.excerpt}
              </p>

              <div className="flex items-center justify-between">
                <div className="flex flex-wrap gap-1.5">
                  {post.tags.map((tag) => (
                    <span key={tag} className="tech-tag text-[11px]">{tag}</span>
                  ))}
                </div>
                <ArrowUpRight className="w-4 h-4 text-muted-foreground group-hover:text-primary group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-all" />
              </div>
            </div>
          </motion.a>
        ))}
      </motion.div>
    </section>
  );
};

export default BlogSection;
