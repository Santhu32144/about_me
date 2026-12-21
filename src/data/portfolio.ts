// All portfolio content lives here. Edit this file to update the site.

export const profile = {
  name: "Santhosh",
  role: "Full Stack Engineer",
  currentTitle: "Senior Software Engineer at Delta Electronics",
  location: "Bengaluru, Karnataka",
  email: "santhosh.dev.6704@gmail.com",
  github: "https://github.com/Santhu32144",
  linkedin: "https://www.linkedin.com/in/santhosh-r-64259b3b0",
  hashnode: "https://hashnode.com/@Santhu639",
  site: "https://santhu.site",
  resume: "/Santhosh_R_Resume.pdf",
  intro:
    "I build full stack software for industrial power hardware: React and TypeScript interfaces, the Node.js services behind them, and the real-time data that connects the two.",
};

export const roles = [
  {
    title: "Software Engineer Intern",
    period: "Jan 2024 – Jul 2024",
    summary:
      "Worked with CAN, Modbus and I2C on industrial hardware, used GitLab day to day, and reworked PDU UI mockups in Figma.",
  },
  {
    title: "Graduate Engineer Trainee, Frontend",
    period: "Aug 2024 – May 2025",
    summary:
      "Rebuilt a customer-facing PDU touch panel in React and TypeScript: Redux state, a component library from Figma designs, and a custom on-screen keyboard for a fixed-resolution, touch-only screen.",
  },
  {
    title: "Senior Software Engineer, Full Stack",
    period: "Jun 2025 – present",
    summary:
      "Sole developer of the PDU Gen-3 platform, shipped on customer-facing Power Distribution Units.",
  },
];

/** The PDU Gen-3 platform, described layer by layer. */
export const stackLayers = [
  {
    name: "Interface",
    tech: ["React", "TypeScript", "Vite", "Tailwind"],
    points: [
      "The React touch-panel UI that runs on the unit, and a Vite + React + Tailwind admin configurator.",
      "Replaced per-page config fetching with a boot-time bootstrap and API self-test.",
      "A live “backend disconnected” indicator that reuses the existing Socket.IO signal, so no extra heartbeat endpoint was needed.",
    ],
  },
  {
    name: "Service",
    tech: ["Node.js", "Express", "Socket.IO", "Swagger"],
    points: [
      "Designed the backend from scratch in TypeScript: 17 route modules for measurement, alarms, calibration, event and data logs, configuration, users and system control.",
      "JWT auth with short-lived access tokens and httpOnly refresh cookies. Role permissions are re-resolved on every refresh, so revoking access applies to live sessions at once.",
      "A real-time energy sampler that runs independently of the UI: it samples power every 5 s into a rolling one-hour window and mirrors it to disk, so collection survives navigation and backend restarts.",
    ],
  },
  {
    name: "Deployment",
    tech: ["Bash", "systemd", "nginx", "udev"],
    points: [
      "A self-extracting Bash installer that ships the packaged ARM64 binary and both web builds, sets up systemd units and an nginx reverse proxy, and configures USB automount through udev.",
      "Versioned OTA updates with rollback backups.",
      "Structured journald logging, USB import and export, and database backup and restore for field servicing.",
    ],
  },
];

export type Project = {
  name: string;
  kind: string;
  status?: string;
  stack: string[];
  summary: string;
  points: string[];
  specs?: { label: string; value: string }[];
  links?: { label: string; href: string }[];
};

export const projects: Project[] = [
  {
    name: "Jourvia",
    kind: "Group travel companion app",
    status: "Android, v1.0.2",
    stack: ["React Native 0.85", "TypeScript", "Zustand", "Firebase", "Kotlin"],
    summary:
      "A trip planner for groups, built on the bare React Native CLI with the New Architecture and no Expo. Paste a Google Maps link and it builds the route, with real road distance from OSRM and the weather at every stop.",
    points: [
      "Live trip mode: GPS auto check-in at each stop (300 m radius, 2 min dwell, auto-skip, ETAs) running in an Android foreground service, with live location sharing and arrival alerts for companions.",
      "Friends, 1-to-1 chat with voice notes, packing lists, expense splitting that settles up in the fewest payments, and a hold-to-trigger SOS.",
      "Owner, editor and member access in deny-by-default Firestore rules; stale-while-revalidate caching so trips load instantly and stay readable offline.",
    ],
    specs: [
      { label: "Codebase", value: "~36k lines of TypeScript" },
      { label: "Native code", value: "5 home-screen widgets and a voice recorder in Kotlin" },
      { label: "Languages", value: "English and 9 Indian languages, type-safe i18n" },
      { label: "Quality", value: "65 Jest tests, CI builds a signed APK on each tag" },
    ],
  },
  {
    name: "LocalClaude",
    kind: "Design board for an open-source Claude desktop app",
    status: "Open source, 2 merged PRs",
    stack: ["Electron", "React", "TypeScript", "Claude Agent SDK"],
    summary:
      "Describe a prototype, slide deck or wireframe and Claude lays it out as frames on an infinite canvas beside the chat, with pan, pinch-zoom, present mode and click-to-comment revisions.",
    points: [
      "Frames render while Claude is still writing them, through a streaming partial-JSON parser that reads tool-call input mid-stream.",
      "Multi-screen designs get a design system first, then fan out to up to 8 parallel subagents, one per screen.",
      "PNG, PDF and HTML export rendered in a hidden, sandboxed window.",
    ],
  },
  {
    name: "Habex",
    kind: "Expense, habit and investment tracker",
    status: "Live",
    stack: ["React", "TypeScript", "Supabase", "Postgres", "shadcn/ui"],
    summary:
      "A personal-finance app on my own domain: recurring expenses with monthly views, habit tracking with a 21-day challenge, shared investment groups and an admin dashboard.",
    points: [
      "Runs on Supabase Postgres, with 12 versioned SQL migrations.",
      "Three edge functions (PIN login, admin user management, activity audit) keep privileged operations off the client.",
    ],
    links: [
      { label: "Open Habex", href: "https://habex.santhu.site" },
      { label: "Source on GitHub", href: "https://github.com/Santhu32144/habex" },
    ],
  },
  {
    name: "FraudShield",
    kind: "Accounts-payable fraud detection API",
    stack: ["Python", "FastAPI", "SQLAlchemy", "Pydantic", "scikit-learn"],
    summary:
      "A REST service that scores supplier invoices for fraud risk, with reviewer and admin workflows and generated OpenAPI docs.",
    points: [
      "A configurable rules engine: amount thresholds, per-vendor invoice velocity over a rolling window, and repeated round amounts.",
      "Rules feed a scoring service paired with a gradient-boosted model trained on a labelled fraud dataset.",
    ],
  },
  {
    name: "Time Tracker",
    kind: "Desktop work-hour automation",
    stack: ["Python", "Tkinter", "Selenium", "PyInstaller"],
    summary:
      "Fills in weekly timesheets by driving an attendance portal with Selenium, waiting on the rendered date before reading each day instead of relying on fixed sleeps.",
    points: [
      "Scraping runs off the UI thread and hands results back to Tk’s main loop; keystrokes are coalesced into one debounced save.",
      "Ships as a standalone Windows executable.",
    ],
  },
];

export const skills = [
  { group: "Languages", items: ["TypeScript", "JavaScript (ES6+)", "Python", "Kotlin", "C", "C++", "SQL"] },
  {
    group: "Frontend and mobile",
    items: ["React 18/19", "Redux Toolkit", "Zustand", "React Router", "Tailwind CSS", "Recharts", "Vite", "React Native CLI"],
  },
  {
    group: "Backend",
    items: ["Node.js", "Express 5", "REST API design", "Socket.IO", "WebSockets", "JWT (access + refresh)", "RBAC", "Swagger / OpenAPI", "Winston"],
  },
  {
    group: "Linux and DevOps",
    items: ["Ubuntu", "Bash", "systemd", "nginx", "udev", "journald", "Git", "GitLab", "Jest", "pkg (ARM64)", "Vercel", "Postman"],
  },
  {
    group: "Databases",
    items: ["PostgreSQL (Supabase, RLS)", "SQLite", "Firebase / Firestore rules", "MySQL", "MongoDB"],
  },
  {
    group: "Security",
    items: ["OWASP Top 10", "XSS / CSRF / SQLi mitigation", "httpOnly secure cookies", "Input validation", "bcrypt"],
  },
  {
    group: "Networking",
    items: ["TCP/IP", "HTTP/HTTPS", "DNS", "OSI model", "VLANs", "Firewalls", "NAT", "VPN", "Subnetting", "Load balancing"],
  },
  {
    group: "Python",
    items: ["FastAPI", "Flask", "SQLAlchemy", "Pydantic", "Selenium", "Tkinter", "pandas", "scikit-learn", "Docker", "PyInstaller"],
  },
  {
    group: "Field protocols",
    items: ["CAN", "Modbus", "I2C", "Real-time device telemetry", "Edge-to-cloud data flow", "HMI and touch panels"],
  },
];

export type CertCategory = "DevOps" | "Engineering" | "Design and media" | "AI tools" | "Communication";

export type Certificate = {
  id: string;
  title: string;
  issuer: string;
  instructors?: string;
  date: string;
  /** ISO date used for sorting */
  sortDate: string;
  length?: string;
  credentialId: string;
  verifyUrl?: string;
  verifyNote?: string;
  image: string;
  category: CertCategory;
  topics?: string[];
  description?: string;
};

export const featuredCertificate: Certificate = {
  id: "argo-cd",
  title: "Introduction to Continuous Delivery and GitOps using Argo CD",
  issuer: "Akuity",
  instructors: "From the creators of the Argo project",
  date: "Oct 19, 2026",
  sortDate: "2026-10-19",
  credentialId: "197613001",
  verifyUrl: "https://www.credential.net/70e41774-b4b7-4a79-834d-141fb3a4e22d",
  image: "/certificates/argo-cd-gitops-akuity.webp",
  category: "DevOps",
  topics: ["Argo CD", "GitOps", "DevOps", "Helm"],
  description:
    "An online course from the creators of Argo, with hands-on challenges deploying Helm charts and Argo CD Applications.",
};

const udemy = (
  id: string,
  title: string,
  instructors: string,
  date: string,
  sortDate: string,
  length: string,
  uc: string,
  category: CertCategory,
): Certificate => ({
  id,
  title,
  issuer: "Udemy",
  instructors,
  date,
  sortDate,
  length,
  credentialId: uc,
  verifyUrl: `https://www.udemy.com/certificate/${uc}/`,
  image: `/certificates/${id}.webp`,
  category,
});

export const certificates: Certificate[] = [
  featuredCertificate,
  {
    id: "sql",
    title: "Learn SQL",
    issuer: "CodeChef",
    date: "Aug 28, 2023",
    sortDate: "2023-08-28",
    credentialId: "ce4e9b0",
    verifyUrl: "https://www.codechef.com/certificates/verify",
    verifyNote: "Enter certificate ID ce4e9b0 (user santhosh_32144) on CodeChef to verify.",
    image: "/certificates/sql.webp",
    category: "Engineering",
  },
  udemy("figma", "Figma Essential for User Interface and User Experience UI UX", "Learnify IT", "Aug 16, 2024", "2024-08-16", "4 hours", "UC-34d91485-fe7c-4957-b6de-42ee758cd824", "Design and media"),
  udemy("adobe-premiere-pro-for-beginners", "Adobe Premiere Pro CC Video Editing Course for Beginners", "Ben Kemp, Zechariah Tech", "Jul 28, 2024", "2024-07-28", "2.5 hours", "UC-069c7c49-ef4d-46d2-a51c-7810b075e232", "Design and media"),
  udemy("complete-javascript-course", "The Complete JavaScript Course: From Zero to Expert", "Sara Academy", "May 3, 2024", "2024-05-03", "3.5 hours", "UC-bee32ce5-e842-456d-9843-028872b61376", "Engineering"),
  udemy("javascript-practical-crash-course", "JavaScript Practicals Crash Course", "Proper Dot Institute", "May 3, 2024", "2024-05-03", "38 minutes", "UC-6788385b-6d1b-49e8-9efe-11b610e2ede3", "Engineering"),
  udemy("canva", "Be a Master of Canva with New Tricks, Basics to Advanced", "Shahtaj Ahmed Bhutto", "Mar 6, 2024", "2024-03-06", "1 hour", "UC-44da09ac-2dbb-4e05-b294-423bfc789183", "Design and media"),
  udemy("learn-content-writing-using-ai", "Learn Content Writing using AI & Make Money Online", "Khadin Akbar, Hustlix Academy", "Mar 2, 2024", "2024-03-02", "3 hours", "UC-44d90fe6-2854-4682-9076-f47e441b6bbd", "AI tools"),
  udemy("master-chatgpt", "Master ChatGPT: Transform Your Life with AI Chatbots", "Neha Neha", "Feb 28, 2024", "2024-02-28", "3 hours", "UC-57ac3d80-3740-406c-875f-051826d25242", "AI tools"),
  udemy("public-speaking", "Public Speaking: C-Level Executive Public Speaking Skills", "TJ Walker, Media Training Worldwide", "Feb 23, 2024", "2024-02-23", "3 hours", "UC-dab94f9b-2d45-4eb7-8241-6e8d14bbc6c4", "Communication"),
  udemy("learn-chatgpt-midjourney-ai-and-using-it-for-passive-income", "Learn ChatGPT, Midjourney, AI and Use It for Passive Income", "Marcus Menti, Zechariah Tech", "Feb 13, 2024", "2024-02-13", "2 hours", "UC-35e81fad-6184-49ad-8a0f-9649f8f1cf12", "AI tools"),
  udemy("networking-mastery-for-ethical-hackers", "Network Mastery for Ethical Hackers", "Twinkle Sharma", "Feb 11, 2024", "2024-02-11", "43 minutes", "UC-d07e95e4-8376-4cbe-ab61-8314bae1e161", "Engineering"),
  udemy("mastering-ai-prompt", "Mastering AI-Powered Prompt Engineering with AI Models", "Ayush Kumar", "Feb 6, 2024", "2024-02-06", "3 hours", "UC-e0b48ab5-1987-4b66-a35c-d111fccf0805", "AI tools"),
  udemy("windows-command-mastery-for-ethical-hackers", "Windows Command Mastery for Ethical Hackers", "Twinkle Sharma", "Feb 4, 2024", "2024-02-04", "30 minutes", "UC-f0dd6932-cbc0-43ff-a4cf-a9dc1ccdd910", "Engineering"),
];

export const otherCertifications = ["Digital Skills, HackerRank"];

export const posts = [
  {
    title: "How to install and set up React Native for beginners",
    excerpt: "Installing and running React Native on your own machine, step by step.",
    date: "Sep 14, 2025",
    readTime: "3 min read",
    url: "https://hashnode.com/@Santhu639",
  },
  {
    title: "Best advice on React Native for beginners",
    excerpt: "Installation, emulators, managing libraries and fixing the errors everyone hits first.",
    date: "Sep 14, 2025",
    readTime: "4 min read",
    url: "https://hashnode.com/@Santhu639",
  },
  {
    title: "Using React Native Vector Icons on Android",
    excerpt: "Getting the fonts linked so icons actually render, and fixing the usual failures.",
    date: "Sep 2, 2025",
    readTime: "2 min read",
    url: "https://hashnode.com/@Santhu639",
  },
];

export const education = [
  {
    school: "Siddaganga Institute of Technology",
    detail: "B.E. Electronics and Instrumentation, CGPA 8.94",
    period: "2020 – 2024",
  },
  {
    school: "Vidyavahini PU College",
    detail: "Pre-University (PCMB), 88.56%",
    period: "2018 – 2020",
  },
  {
    school: "Vivekananda Vidya Mandira School",
    detail: "SSLC, 78.64%",
    period: "2017 – 2018",
  },
];

export const extras = [
  {
    title: "Hack-o-Smart",
    detail:
      "24-hour Tumkur Smart City hackathon. Built a district-level education platform showing seat availability and fees.",
  },
  {
    title: "NCC rank holder",
    detail: "4 Kar Tumkur Battalion.",
  },
];
