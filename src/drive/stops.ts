import { certificates, posts, profile, projects, roles, skills, stackLayers } from "@/data/portfolio";

/** What each stop in the game shows. The text all comes from src/data/portfolio.ts. */
export type StopContent = {
  id: string;
  sign: string;
  title: string;
  subtitle: string;
  body: string;
  points: string[];
  chips: string[];
  links: { label: string; href: string }[];
};

const project = (name: string, id: string): StopContent => {
  const p = projects.find((x) => x.name === name);
  if (!p) throw new Error(`Project "${name}" is missing from portfolio.ts`);
  return {
    id,
    sign: p.name,
    title: p.name,
    subtitle: p.status ? `${p.kind}. ${p.status}.` : `${p.kind}.`,
    body: p.summary,
    points: p.points.slice(0, 2),
    chips: p.stack,
    links: [...(p.links ?? []), { label: "More on the main site", href: "/#projects" }],
  };
};

const now = roles[roles.length - 1];

export const stopContent: StopContent[] = [
  {
    id: "work",
    sign: "Work",
    title: now.title,
    subtitle: `Delta Electronics India. ${now.period}.`,
    body: now.summary,
    points: stackLayers.map((l) => l.points[0]),
    chips: ["React", "TypeScript", "Node.js", "Express", "Socket.IO"],
    links: [{ label: "All roles on the main site", href: "/#work" }],
  },
  project("Jourvia", "jourvia"),
  project("LocalClaude", "localclaude"),
  project("Habex", "habex"),
  project("FraudShield", "fraudshield"),
  project("Time Tracker", "timetracker"),
  {
    id: "skills",
    sign: "Skills",
    title: "Skills",
    subtitle: `${skills.length} containers, one per area.`,
    body: "What I use day to day, from the browser down to the server it talks to.",
    points: [],
    chips: skills.slice(0, 4).flatMap((s) => s.items.slice(0, 5)),
    links: [{ label: "Full list on the main site", href: "/#skills" }],
  },
  {
    id: "certificates",
    sign: "Certificates",
    title: "Certificates",
    subtitle: `${certificates.length} courses finished.`,
    body: `The latest is ${certificates[0].title}, from ${certificates[0].issuer}.`,
    points: [],
    chips: certificates[0].topics ?? [],
    links: [
      { label: "Verify the Argo CD certificate", href: certificates[0].verifyUrl ?? "/#certificates" },
      { label: "See all of them", href: "/#certificates" },
    ],
  },
  {
    id: "contact",
    sign: "Say hello",
    title: "Say hello",
    subtitle: profile.location + ".",
    body: "Email is the quickest way to reach me.",
    points: [],
    chips: [],
    links: [
      { label: profile.email, href: `mailto:${profile.email}` },
      { label: "LinkedIn", href: profile.linkedin },
      { label: "GitHub", href: profile.github },
      { label: `${posts.length} posts on Hashnode`, href: profile.hashnode },
    ],
  },
];
