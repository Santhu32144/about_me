import { useCallback, useEffect, useMemo, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { ArrowUpRight, ChevronLeft, ChevronRight, Expand } from "lucide-react";
import { Dialog, DialogContent, DialogDescription, DialogTitle } from "@/components/ui/dialog";
import SectionTitle from "@/components/SectionTitle";
import {
  certificates,
  featuredCertificate,
  otherCertifications,
  type CertCategory,
  type Certificate,
} from "@/data/portfolio";

type Filter = "All" | CertCategory;

const gallery = certificates
  .filter((c) => c.id !== featuredCertificate.id)
  .sort((a, b) => b.sortDate.localeCompare(a.sortDate));

const categories: Filter[] = [
  "All",
  ...(["Engineering", "Design and media", "AI tools", "Communication"] as CertCategory[]).filter((c) =>
    gallery.some((g) => g.category === c),
  ),
];

const verifyLabel = (c: Certificate) => `Verify on ${c.issuer === "Akuity" ? "Credential.net" : c.issuer}`;

const CertificationsSection = () => {
  const reduce = useReducedMotion();
  const [filter, setFilter] = useState<Filter>("All");
  const [viewer, setViewer] = useState<{ list: Certificate[]; index: number } | null>(null);

  const visible = useMemo(
    () => (filter === "All" ? gallery : gallery.filter((c) => c.category === filter)),
    [filter],
  );

  const open = (list: Certificate[], index: number) => setViewer({ list, index });
  const step = useCallback(
    (dir: 1 | -1) =>
      setViewer((v) => (v ? { ...v, index: (v.index + dir + v.list.length) % v.list.length } : v)),
    [],
  );

  useEffect(() => {
    if (!viewer || viewer.list.length < 2) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "ArrowRight") step(1);
      if (e.key === "ArrowLeft") step(-1);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [viewer, step]);

  const current = viewer ? viewer.list[viewer.index] : null;
  const f = featuredCertificate;

  return (
    <section id="certificates" className="section">
      <SectionTitle>Certificates</SectionTitle>
      <p className="section-lede">
        {certificates.length} courses finished, newest first. Select any certificate to see it full size and verify it.
      </p>

      {/* Featured: the most recent and most relevant */}
      <article className="panel mt-14 grid items-center gap-8 rounded-[24px] p-5 sm:p-8 lg:grid-cols-[1.05fr_0.95fr] lg:gap-12">
        <button
          type="button"
          onClick={() => open([f], 0)}
          className="group relative overflow-hidden rounded-[14px] border border-line/70 bg-white"
          aria-label={`View certificate: ${f.title}`}
        >
          <img
            src={f.image}
            alt={`${f.title} certificate from ${f.issuer}`}
            width={600}
            height={424}
            loading="lazy"
            className="block w-full transition-transform duration-500 group-hover:scale-[1.02]"
          />
          <span className="absolute bottom-3 right-3 inline-flex items-center gap-1.5 rounded-full bg-ink/80 px-3 py-1.5 text-[0.8125rem] text-foreground opacity-0 backdrop-blur transition-opacity group-hover:opacity-100 group-focus-visible:opacity-100">
            <Expand className="h-3.5 w-3.5" aria-hidden="true" />
            View full size
          </span>
        </button>

        <div className="px-1 pb-2 lg:px-0">
          <div className="flex items-center gap-4">
            <img src="/certificates/argo-cd-badge.webp" alt="" width={56} height={56} className="h-14 w-14" />
            <div>
              <p className="font-semibold">{f.issuer}</p>
              <p className="text-[0.9375rem] text-muted-foreground">Issued {f.date}</p>
            </div>
          </div>
          <h3 className="mt-6 font-semi-expanded text-2xl font-bold leading-tight sm:text-[1.75rem]">{f.title}</h3>
          <p className="mt-4 leading-relaxed text-foreground/85">{f.description}</p>
          {f.topics && (
            <ul className="mt-5 flex flex-wrap gap-1.5" aria-label="Topics">
              {f.topics.map((t) => (
                <li key={t} className="chip">
                  {t}
                </li>
              ))}
            </ul>
          )}
          <a
            href={f.verifyUrl}
            target="_blank"
            rel="noreferrer"
            className="mt-7 inline-flex items-center gap-2 rounded-full bg-amber px-5 py-2.5 font-semibold text-ink transition-transform hover:-translate-y-0.5"
          >
            {verifyLabel(f)}
            <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
          </a>
        </div>
      </article>

      {/* Filters */}
      <div className="mt-14 flex flex-wrap gap-2" role="group" aria-label="Filter certificates by topic">
        {categories.map((c) => {
          const count = c === "All" ? gallery.length : gallery.filter((g) => g.category === c).length;
          const active = filter === c;
          return (
            <button
              key={c}
              type="button"
              onClick={() => setFilter(c)}
              aria-pressed={active}
              className={`rounded-full border px-4 py-1.5 text-[0.9375rem] transition-colors ${
                active
                  ? "border-amber bg-amber text-ink font-semibold"
                  : "border-line bg-panel/50 text-muted-foreground hover:border-foreground/30 hover:text-foreground"
              }`}
            >
              {c}
              {c !== "All" && <span className={active ? "text-ink/70" : "text-muted-foreground/70"}> {count}</span>}
            </button>
          );
        })}
      </div>

      {/* Gallery */}
      <motion.ul layout={!reduce} className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        <AnimatePresence mode="popLayout" initial={false}>
          {visible.map((c, i) => (
            <motion.li
              key={c.id}
              layout={!reduce}
              initial={reduce ? false : { opacity: 0, scale: 0.97 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={reduce ? undefined : { opacity: 0, scale: 0.97 }}
              transition={{ duration: 0.25 }}
            >
              <button
                type="button"
                onClick={() => open(visible, i)}
                className="panel group flex h-full w-full flex-col overflow-hidden rounded-[16px] text-left transition-colors hover:border-foreground/25"
              >
                <span className="block overflow-hidden border-b border-line/70 bg-white">
                  <img
                    src={c.image}
                    alt=""
                    loading="lazy"
                    width={1400}
                    height={1041}
                    className="block aspect-[16/9] w-full object-cover object-top brightness-[0.82] transition duration-500 group-hover:scale-[1.03] group-hover:brightness-100"
                  />
                </span>
                <span className="flex flex-1 flex-col p-4">
                  <span className="line-clamp-2 font-semibold leading-snug">{c.title}</span>
                  <span className="mt-auto pt-3 text-[0.875rem] text-muted-foreground">
                    {c.issuer}, {c.date}
                  </span>
                </span>
              </button>
            </motion.li>
          ))}
        </AnimatePresence>
      </motion.ul>

      {otherCertifications.length > 0 && (
        <p className="mt-6 text-[0.9375rem] text-muted-foreground">Also certified: {otherCertifications.join(", ")}.</p>
      )}

      {/* Lightbox */}
      <Dialog open={!!viewer} onOpenChange={(o) => !o && setViewer(null)}>
        <DialogContent className="max-h-[92svh] max-w-4xl gap-0 overflow-y-auto border-line bg-panel/95 p-0 backdrop-blur-xl sm:rounded-[20px] [&>button:last-child]:right-3 [&>button:last-child]:top-3 [&>button:last-child]:rounded-full [&>button:last-child]:bg-ink/85 [&>button:last-child]:p-2 [&>button:last-child]:text-foreground [&>button:last-child]:opacity-100">
          {current && viewer && (
            <>
              <div className="relative bg-white">
                <img
                  src={current.image}
                  alt={`${current.title} certificate from ${current.issuer}`}
                  className="block max-h-[62svh] w-full object-contain"
                />
              </div>
              <div className="grid gap-6 p-6 sm:grid-cols-[1fr_auto] sm:items-end sm:p-8">
                <div>
                  <DialogTitle className="text-xl font-bold leading-snug sm:text-2xl">{current.title}</DialogTitle>
                  <DialogDescription asChild>
                    <dl className="mt-4 grid grid-cols-[auto_1fr] gap-x-5 gap-y-1.5 text-[0.9375rem]">
                      <dt className="text-muted-foreground">Issuer</dt>
                      <dd className="text-foreground/90">{current.issuer}</dd>
                      {current.instructors && (
                        <>
                          <dt className="text-muted-foreground">{current.issuer === "Udemy" ? "Instructors" : "Course"}</dt>
                          <dd className="text-foreground/90">{current.instructors}</dd>
                        </>
                      )}
                      <dt className="text-muted-foreground">Completed</dt>
                      <dd className="text-foreground/90">
                        {current.date}
                        {current.length ? `, ${current.length}` : ""}
                      </dd>
                      <dt className="text-muted-foreground">Credential</dt>
                      <dd className="break-all font-mono text-[0.8125rem] leading-6 text-foreground/80">{current.credentialId}</dd>
                    </dl>
                  </DialogDescription>
                  {current.verifyNote && <p className="mt-3 text-[0.875rem] text-muted-foreground">{current.verifyNote}</p>}
                </div>

                <div className="flex flex-wrap items-center gap-2 sm:justify-end">
                  {viewer.list.length > 1 && (
                    <>
                      <button
                        type="button"
                        onClick={() => step(-1)}
                        aria-label="Previous certificate"
                        className="grid h-11 w-11 place-items-center rounded-full border border-line hover:border-foreground/30"
                      >
                        <ChevronLeft className="h-5 w-5" />
                      </button>
                      <span className="px-1 text-[0.875rem] tabular-nums text-muted-foreground">
                        {viewer.index + 1} of {viewer.list.length}
                      </span>
                      <button
                        type="button"
                        onClick={() => step(1)}
                        aria-label="Next certificate"
                        className="grid h-11 w-11 place-items-center rounded-full border border-line hover:border-foreground/30"
                      >
                        <ChevronRight className="h-5 w-5" />
                      </button>
                    </>
                  )}
                  {current.verifyUrl && (
                    <a
                      href={current.verifyUrl}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex items-center gap-2 rounded-full bg-amber px-5 py-2.5 font-semibold text-ink"
                    >
                      {verifyLabel(current)}
                      <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
                    </a>
                  )}
                </div>
              </div>
            </>
          )}
        </DialogContent>
      </Dialog>
    </section>
  );
};

export default CertificationsSection;
