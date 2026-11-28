"use client";

import {
  createContext,
  useContext,
  useEffect,
  useState,
  type CSSProperties,
  type MouseEvent as ReactMouseEvent,
  type ReactNode,
} from "react";
import { AnimatePresence, motion } from "framer-motion";
import Image from "next/image";
import LiveSky from "@/components/sky/LiveSky";
import CustomCursor from "@/components/CustomCursor";
import Gallery from "@/components/Gallery";
import DetailModal, { DetailItem } from "@/components/DetailModal";
import { projects, ProjectModal, Project } from "@/components/Projects";
import { experiences } from "@/components/WorkExperience";
import { trainings } from "@/components/Trainings";
import { skills } from "@/components/About";
import { ContextMenu, ProjectDesktop, projectAt, useLongPress, type MenuState } from "@/components/ProjectDesktop";

/* ------------------------------------------------------------------ */
/* Options                                                             */
/* ------------------------------------------------------------------ */

const FONTS = {
  tala: { label: "Tala (your handwriting)", group: "Handwritten", css: "var(--font-tala), var(--font-inter)" },
  caveat: { label: "Caveat", group: "Handwritten", css: "var(--pg-caveat)" },
  patrick: { label: "Patrick Hand", group: "Handwritten", css: "var(--pg-patrick)" },
  fraunces: { label: "Fraunces (soft)", group: "Serif", css: "var(--pg-fraunces)" },
  playfair: { label: "Playfair Display (elegant)", group: "Serif", css: "var(--pg-playfair)" },
  instrument: { label: "Instrument Serif (editorial)", group: "Serif", css: "var(--pg-instrument)" },
  dmserif: { label: "DM Serif Display (bold)", group: "Serif", css: "var(--pg-dmserif)" },
  cormorant: { label: "Cormorant Garamond (classic)", group: "Serif", css: "var(--pg-cormorant)" },
  lora: { label: "Lora (bookish)", group: "Serif", css: "var(--pg-lora)" },
  georgia: { label: "Georgia", group: "Serif", css: "Georgia, serif" },
  inter: { label: "Inter (clean)", group: "Sans", css: "var(--font-inter)" },
  manrope: { label: "Manrope (modern)", group: "Sans", css: "var(--pg-manrope)" },
  dmsans: { label: "DM Sans (geometric)", group: "Sans", css: "var(--pg-dmsans)" },
  spacegrotesk: { label: "Space Grotesk (techy)", group: "Sans", css: "var(--pg-spacegrotesk)" },
  nunito: { label: "Nunito (rounded)", group: "Sans", css: "var(--pg-nunito)" },
  plexmono: { label: "IBM Plex Mono", group: "Mono", css: "var(--pg-plexmono)" },
  spacemono: { label: "Space Mono (retro)", group: "Mono", css: "var(--pg-spacemono)" },
} as const;
type FontKey = keyof typeof FONTS;

const ACCENTS = {
  slate: { label: "Slate", color: "var(--color-slate-400)" },
  sky: { label: "Sky", color: "#5b9bd5" },
  lavender: { label: "Lavender", color: "#9b8ec4" },
  rose: { label: "Rose", color: "#e07a8a" },
  amber: { label: "Amber", color: "#d99a2b" },
  sage: { label: "Sage", color: "#7fa37a" },
} as const;
type AccentKey = keyof typeof ACCENTS;

const PROJECT_LAYOUTS = {
  desktop: "Desktop folders",
  grid2: "Two-column cards (current)",
  grid3: "Three-column cards",
  featured: "Big featured + grid",
  rows: "Alternating image/text rows",
  carousel: "Sideways scroll",
  list: "Text list (no images)",
} as const;
type ProjectLayout = keyof typeof PROJECT_LAYOUTS;

const EXP_LAYOUTS = {
  scroll: "Sideways timeline",
  row: "Timeline row",
  vertical: "Vertical timeline",
  zigzag: "Zigzag timeline",
  cards: "Cards with details",
  list: "Compact list",
} as const;
type ExpLayout = keyof typeof EXP_LAYOUTS;

const HERO = { centered: "Centered", left: "Left", split: "Split" } as const;
const ALIGN = { center: "Center", left: "Left" } as const;
const CASES = { none: "As written", uppercase: "UPPER", lowercase: "lower" } as const;
const CARDS = { glass: "Glass", solid: "Solid", outline: "Outline", none: "None" } as const;
const CORNERS = { round: "Round", soft: "Soft", square: "Square" } as const;
const WEIGHTS = { 400: "Regular", 500: "Medium", 600: "Semibold", 700: "Bold" } as const;

type Settings = {
  headingFont: FontKey;
  bodyFont: FontKey;
  letterFont: FontKey;
  headingWeight: keyof typeof WEIGHTS;
  headingCase: keyof typeof CASES;
  nameCase: keyof typeof CASES;
  headingSize: number;
  bodySize: number;
  heroSize: number;
  lineHeight: number;
  letterSpacing: number;
  hero: keyof typeof HERO;
  align: keyof typeof ALIGN;
  projects: ProjectLayout;
  trainings: ExpLayout;
  work: ExpLayout;
  cards: keyof typeof CARDS;
  corners: keyof typeof CORNERS;
  accent: AccentKey;
};

// Matches the live site as it is today.
const DEFAULTS: Settings = {
  headingFont: "tala",
  bodyFont: "tala",
  letterFont: "tala",
  headingWeight: 700,
  headingCase: "none",
  nameCase: "uppercase",
  headingSize: 100,
  bodySize: 100,
  heroSize: 100,
  lineHeight: 1.6,
  letterSpacing: -0.015,
  hero: "centered",
  align: "center",
  projects: "grid2",
  trainings: "scroll",
  work: "row",
  cards: "glass",
  corners: "round",
  accent: "slate",
};

const STORAGE_KEY = "pg-settings";

/* ------------------------------------------------------------------ */
/* Shared look helpers                                                 */
/* ------------------------------------------------------------------ */

const CARD_CLASS: Record<Settings["cards"], string> = {
  glass: "border border-slate-200/60 bg-white/50 backdrop-blur-sm",
  solid: "border border-slate-100 bg-white shadow-md",
  outline: "border border-slate-300 bg-transparent",
  none: "border border-transparent bg-transparent",
};
const RADIUS: Record<Settings["corners"], number> = { round: 16, soft: 8, square: 0 };

function makeLook(s: Settings) {
  const accent = ACCENTS[s.accent].color;
  return {
    s,
    accent,
    line: `color-mix(in srgb, ${accent} 60%, transparent)`,
    card: CARD_CLASS[s.cards],
    radius: RADIUS[s.corners],
    /** heading size in px, scaled */
    h: (px: number) => `${(px * s.headingSize) / 100}px`,
    /** body size in px, scaled */
    b: (px: number) => `${(px * s.bodySize) / 100}px`,
  };
}
type Look = ReturnType<typeof makeLook>;
const LookContext = createContext<Look>(makeLook(DEFAULTS));
const useLook = () => useContext(LookContext);

/* ------------------------------------------------------------------ */
/* Page                                                                */
/* ------------------------------------------------------------------ */

export default function Playground({ fontClasses }: { fontClasses: string }) {
  const [s, setS] = useState<Settings>(DEFAULTS);
  const [panelOpen, setPanelOpen] = useState(true);

  // Restore the last choices after a refresh
  useEffect(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      // eslint-disable-next-line react-hooks/set-state-in-effect
      if (saved) setS({ ...DEFAULTS, ...JSON.parse(saved) });
    } catch {}
  }, []);
  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(s));
  }, [s]);

  const look = makeLook(s);

  const rootStyle = {
    fontFamily: FONTS[s.bodyFont].css,
    letterSpacing: `${s.letterSpacing}em`,
    "--pg-head": FONTS[s.headingFont].css,
    "--pg-hw": s.headingWeight,
    "--pg-case": s.headingCase,
    "--pg-lh": s.lineHeight,
  } as CSSProperties;

  return (
    <LookContext.Provider value={look}>
      <div className={`${fontClasses} relative min-h-screen`} style={rootStyle}>
        <style>{`
          .pg-main :is(h2, h3) {
            font-family: var(--pg-head);
            font-weight: var(--pg-hw);
            text-transform: var(--pg-case);
          }
          .pg-main p { line-height: var(--pg-lh); }
        `}</style>

        <LiveSky />
        <CustomCursor />

        <main className="pg-main">
          <HeroSection />
          <AboutSection />
          <Section id="pg-trainings" title="Trainings & Workshops">
            <Experience items={trainings} layout={s.trainings} prefix="pg-training" />
          </Section>
          <Section id="pg-projects" title="Projects" raised>
            <ProjectsBlock layout={s.projects} onLayout={(v) => setS((p) => ({ ...p, projects: v }))} />
          </Section>
          <Section id="pg-work" title="Work Experience">
            <Experience items={experiences} layout={s.work} prefix="pg-work" />
          </Section>
          <GivingBack />
        </main>

        <Panel s={s} setS={setS} open={panelOpen} setOpen={setPanelOpen} />
      </div>
    </LookContext.Provider>
  );
}

/* ------------------------------------------------------------------ */
/* Sections                                                            */
/* ------------------------------------------------------------------ */

function Section({ id, title, children, narrow, raised }: { id: string; title: string; children: ReactNode; narrow?: boolean; raised?: boolean }) {
  const { s, h } = useLook();
  return (
    <section id={id} className={`px-6 py-28 ${raised ? "relative z-10" : ""}`}>
      <div className={`mx-auto ${narrow ? "max-w-2xl" : "max-w-6xl"}`}>
        <h2
          className={`text-slate-800 ${s.align === "center" ? "text-center" : "text-left"}`}
          style={{ fontSize: h(36), lineHeight: 1.15 }}
        >
          {title}
        </h2>
        <div className="mt-14">{children}</div>
      </div>
    </section>
  );
}

function HeroSection() {
  const { s } = useLook();
  const k = s.heroSize / 100;
  const nameStyle: CSSProperties = {
    fontFamily: "var(--pg-head)",
    fontWeight: "var(--pg-hw)" as unknown as number,
    textTransform: s.nameCase,
    fontSize: `clamp(${40 * k}px, 8vw, ${72 * k}px)`,
    lineHeight: 1.05,
  };
  const letterStyle: CSSProperties = {
    fontFamily: FONTS[s.letterFont].css,
    letterSpacing: "-0.03em",
    lineHeight: 1.35,
  };
  const hello = (
    <p className="text-slate-700" style={{ ...letterStyle, fontSize: `${34 * k}px` }}>
      Hello, stranger.
    </p>
  );
  const letter = (
    <p className="text-slate-700" style={{ ...letterStyle, fontSize: `${28 * k}px` }}>
      <span className="sm:block">It’s a shame we couldn’t meet in person.</span>{" "}
      <span className="sm:block">
        But you’re looking at my sky right now, and reading this in my own handwriting,
      </span>{" "}
      <span className="sm:block">so maybe we’re closer than you think.</span>
    </p>
  );

  return (
    <section id="pg-home" className="relative flex min-h-screen items-center justify-center px-6">
      {s.hero === "split" ? (
        <div className="grid w-full max-w-6xl items-center gap-12 md:grid-cols-2">
          <h1 className="text-slate-800" style={nameStyle}>Tala Kherawish</h1>
          <div className="text-left">
            {hello}
            {letter}
          </div>
        </div>
      ) : (
        <div className={`flex w-full max-w-6xl flex-col ${s.hero === "left" ? "items-start text-left" : "items-center text-center"}`}>
          <h1 className="text-slate-800" style={nameStyle}>Tala Kherawish</h1>
          <div className="mt-8 max-w-5xl">
            {hello}
            {letter}
          </div>
        </div>
      )}
    </section>
  );
}

function AboutSection() {
  const { s, b, card, accent } = useLook();
  return (
    <section id="pg-about" className="py-28">
      <div className="px-6">
        <div className={`mx-auto max-w-2xl ${s.align === "center" ? "text-center" : "text-left"}`}>
          <AboutHeading />
          <p className="mt-8 text-slate-600" style={{ fontSize: b(18) }}>
            I&apos;m a passionate Computer Science student at Birzeit University, graduating in January
            2027. I enjoy creating and designing digital experiences. With a keen eye for detail and a
            love for clean code, I strive to create projects that are both visually appealing and
            technically sound. When I&apos;m not coding, you&apos;ll find me photographing nature. I speak
            Arabic, Spanish and English.
          </p>
          <div className={`mt-10 flex flex-wrap gap-3 ${s.align === "center" ? "justify-center" : ""}`}>
            {skills.map((skill) => (
              <span
                key={skill}
                className={`${card} rounded-full px-4 py-1.5 text-slate-600`}
                style={{ fontSize: b(14), borderColor: s.accent === "slate" ? undefined : accent }}
              >
                {skill}
              </span>
            ))}
          </div>
        </div>
      </div>
      <Gallery />
    </section>
  );
}

function AboutHeading() {
  const { h } = useLook();
  return (
    <h2 className="text-slate-800" style={{ fontSize: h(36), lineHeight: 1.15 }}>
      About Me
    </h2>
  );
}

function GivingBack() {
  const { b, h, card, radius } = useLook();
  return (
    <Section id="pg-giving" title="Giving Back">
      <div className={`${card} mx-auto max-w-3xl p-8 sm:p-10`} style={{ borderRadius: radius }}>
        <h3 className="text-slate-800" style={{ fontSize: h(24) }}>
          Community and Voluntary Work
        </h3>
        <p className="mt-2 text-slate-500" style={{ fontSize: b(14) }}>
          2021 – Present — Ramallah, West Bank
        </p>
        <p className="mt-1 text-slate-700" style={{ fontSize: b(18) }}>
          YES Alumni Steering Committee Member — AMIDEAST
        </p>
        <p className="mt-4 text-slate-600" style={{ fontSize: b(16) }}>
          Organize community volunteer initiatives and fundraising events for families in need across
          Palestine, lead national cultural and education-focused projects, and represent the alumni
          network in public communications and outreach.
        </p>
      </div>
    </Section>
  );
}

/* ------------------------------------------------------------------ */
/* Projects                                                            */
/* ------------------------------------------------------------------ */

function ProjectImage({ p, className = "" }: { p: Project; className?: string }) {
  return (
    <div className={`relative overflow-hidden ${className}`}>
      {p.images.length > 0 ? (
        <Image
          src={p.images[0]}
          alt={p.title}
          fill
          quality={85}
          className="object-cover transition-transform duration-300 ease-out group-hover:scale-105"
          sizes="(max-width: 768px) 100vw, 50vw"
        />
      ) : (
        <div className="absolute inset-0 flex flex-col items-center justify-center gap-2 bg-slate-100/40 px-6 text-center">
          <span className="text-2xl leading-tight text-slate-600">{p.title}</span>
          <span className="text-sm text-slate-400">screenshots coming soon</span>
        </div>
      )}
    </div>
  );
}

function Tags({ p }: { p: Project }) {
  const { b, s, accent } = useLook();
  return (
    <div className="flex flex-wrap gap-2">
      {p.technologies.map((t) => (
        <span
          key={t}
          className="rounded-full border border-slate-200 px-3 py-1 text-slate-600"
          style={{ fontSize: b(12), borderColor: s.accent === "slate" ? undefined : accent }}
        >
          {t}
        </span>
      ))}
    </div>
  );
}

function Links({ p }: { p: Project }) {
  const { b, accent } = useLook();
  if (!p.live && !p.github) return null;
  return (
    <div className="flex gap-4" style={{ fontSize: b(14) }}>
      {p.live && (
        <a href={p.live} target="_blank" rel="noopener noreferrer" onClick={(e) => e.stopPropagation()} style={{ color: accent }} className="underline-offset-4 hover:underline">
          Live ↗
        </a>
      )}
      {p.github && (
        <a href={p.github} target="_blank" rel="noopener noreferrer" onClick={(e) => e.stopPropagation()} style={{ color: accent }} className="underline-offset-4 hover:underline">
          GitHub ↗
        </a>
      )}
    </div>
  );
}

function ProjectCard({ p, onOpen, small }: { p: Project; onOpen: () => void; small?: boolean }) {
  const { card, radius, h, b } = useLook();
  return (
    <motion.div
      layoutId={`card-${p.id}`}
      onClick={onOpen}
      className={`${card} group cursor-pointer overflow-hidden transition-shadow hover:shadow-lg`}
      style={{ borderRadius: radius }}
      whileHover={{ scale: 1.02 }}
      transition={{ duration: 0.2 }}
    >
      <ProjectImage p={p} className="aspect-[4/3]" />
      <div className={small ? "px-5 py-4" : "px-6 py-5"}>
        <h3 className="text-slate-800" style={{ fontSize: h(small ? 18 : 20), lineHeight: 1.25 }}>
          {p.title}
        </h3>
        <p className="mt-2 line-clamp-3 text-slate-600" style={{ fontSize: b(14) }}>
          {p.description}
        </p>
      </div>
    </motion.div>
  );
}

function ProjectsBlock({ layout, onLayout }: { layout: ProjectLayout; onLayout: (v: ProjectLayout) => void }) {
  const [open, setOpen] = useState<Project | null>(null);
  const [menu, setMenu] = useState<MenuState>(null);
  const [refreshKey, setRefreshKey] = useState(0);
  const { s, card, radius, h, b, accent } = useLook();

  const openMenu = (x: number, y: number, project?: Project) => setMenu({ x, y, project });
  const longPress = useLongPress((x, y, target) => openMenu(x, y, projectAt(target)));
  const onContextMenu = (e: ReactMouseEvent) => {
    // Leave the browser's own menu on real links
    if ((e.target as HTMLElement).closest("a")) return;
    e.preventDefault();
    openMenu(e.clientX, e.clientY);
  };

  let body: ReactNode;
  switch (layout) {
    case "desktop":
      body = (
        <ProjectDesktop
          onOpen={setOpen}
          onMenu={openMenu}
          folderColor={s.accent === "slate" ? "#8fb4e0" : accent}
          labelSize={b(14)}
        />
      );
      break;

    case "grid3":
      body = (
        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {projects.map((p) => <ProjectCard key={p.id} p={p} small onOpen={() => setOpen(p)} />)}
        </div>
      );
      break;

    case "featured": {
      const [first, ...rest] = projects;
      body = (
        <div className="flex flex-col gap-8">
          <motion.div
            layoutId={`card-${first.id}`}
            onClick={() => setOpen(first)}
            className={`${card} group grid cursor-pointer overflow-hidden transition-shadow hover:shadow-lg md:grid-cols-5`}
            style={{ borderRadius: radius }}
          >
            <ProjectImage p={first} className="aspect-[4/3] md:col-span-3 md:aspect-auto md:min-h-[22rem]" />
            <div className="flex flex-col justify-center gap-4 p-8 md:col-span-2">
              <span className="text-sm text-slate-500">Featured project</span>
              <h3 className="text-slate-800" style={{ fontSize: h(28), lineHeight: 1.2 }}>{first.title}</h3>
              <p className="line-clamp-6 text-slate-600" style={{ fontSize: b(15) }}>{first.description}</p>
              <Tags p={first} />
            </div>
          </motion.div>
          <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {rest.map((p) => <ProjectCard key={p.id} p={p} small onOpen={() => setOpen(p)} />)}
          </div>
        </div>
      );
      break;
    }

    case "rows":
      body = (
        <div className="flex flex-col gap-12">
          {projects.map((p, i) => (
            <motion.div
              key={p.id}
              layoutId={`card-${p.id}`}
              onClick={() => setOpen(p)}
              className={`${card} group grid cursor-pointer items-center overflow-hidden transition-shadow hover:shadow-lg md:grid-cols-2`}
              style={{ borderRadius: radius }}
            >
              <ProjectImage p={p} className={`aspect-[4/3] ${i % 2 ? "md:order-2" : ""}`} />
              <div className="flex flex-col gap-4 p-6 md:p-10">
                <h3 className="text-slate-800" style={{ fontSize: h(26), lineHeight: 1.2 }}>{p.title}</h3>
                <p className="text-slate-600" style={{ fontSize: b(15) }}>{p.description}</p>
                <Tags p={p} />
                <Links p={p} />
              </div>
            </motion.div>
          ))}
        </div>
      );
      break;

    case "carousel":
      body = (
        <>
          <div className="-mx-6 flex snap-x snap-mandatory gap-6 overflow-x-auto px-6 pb-4 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
            {projects.map((p) => (
              <div key={p.id} className="w-[20rem] shrink-0 snap-start sm:w-[24rem]">
                <ProjectCard p={p} small onOpen={() => setOpen(p)} />
              </div>
            ))}
          </div>
          <p className="mt-2 text-center text-xs text-slate-400">Scroll sideways for more</p>
        </>
      );
      break;

    case "list":
      body = (
        <div className="divide-y divide-slate-200 border-y border-slate-200">
          {projects.map((p, i) => (
            <motion.div
              key={p.id}
              layoutId={`card-${p.id}`}
              onClick={() => setOpen(p)}
              className="group flex cursor-pointer items-baseline gap-6 px-2 py-7 transition-colors hover:bg-white/30"
            >
              <span className="w-8 shrink-0 text-sm" style={{ color: accent }}>
                {String(i + 1).padStart(2, "0")}
              </span>
              <div className="flex-1">
                <h3 className="text-slate-800 transition-transform group-hover:translate-x-1" style={{ fontSize: h(24), lineHeight: 1.2 }}>
                  {p.title}
                </h3>
                <p className="mt-2 line-clamp-2 max-w-2xl text-slate-600" style={{ fontSize: b(14) }}>{p.description}</p>
              </div>
              <div className="hidden max-w-xs justify-end md:flex">
                <Tags p={p} />
              </div>
              <span className="text-slate-400 transition-transform group-hover:translate-x-1">→</span>
            </motion.div>
          ))}
        </div>
      );
      break;

    default:
      body = (
        <div className="grid gap-10 md:grid-cols-2">
          {projects.map((p) => <ProjectCard key={p.id} p={p} onOpen={() => setOpen(p)} />)}
        </div>
      );
  }

  return (
    <>
      {/* Refresh remounts this, which also puts dragged folders back */}
      <motion.div
        key={refreshKey}
        onContextMenu={onContextMenu}
        {...longPress}
        initial={{ opacity: refreshKey ? 0 : 1 }}
        animate={{ opacity: 1 }}
        transition={{ duration: 0.3 }}
      >
        {body}
        <p className="mt-4 text-center text-xs text-slate-400">
          {layout === "desktop"
            ? "Drag the folders anywhere · double-click to open · right-click for more"
            : "Right-click to change the view"}
        </p>
      </motion.div>

      {menu && (
        <ContextMenu
          menu={menu}
          views={VIEW_LABELS}
          current={layout}
          onClose={() => setMenu(null)}
          onOpen={setOpen}
          onRefresh={() => setRefreshKey((k) => k + 1)}
          onView={onLayout}
        />
      )}

      <AnimatePresence>
        {open && <ProjectModal project={open} onClose={() => setOpen(null)} />}
      </AnimatePresence>
    </>
  );
}

const VIEW_LABELS: Record<ProjectLayout, string> = {
  desktop: "Desktop",
  grid2: "Two-column cards",
  grid3: "Three-column cards",
  featured: "Featured + grid",
  rows: "Image & text rows",
  carousel: "Sideways scroll",
  list: "Text list",
};

/* ------------------------------------------------------------------ */
/* Experience (trainings + work)                                       */
/* ------------------------------------------------------------------ */

type ExpItem = DetailItem & { year: string };

function ExpCard({ item, id, onOpen, full }: { item: ExpItem; id: string; onOpen: () => void; full?: boolean }) {
  const { card, radius, h, b } = useLook();
  return (
    <motion.button
      layoutId={id}
      onClick={onOpen}
      className={`${card} w-full cursor-pointer p-5 text-left transition-shadow hover:shadow-lg`}
      style={{ borderRadius: Math.min(radius, 12) }}
      whileHover={{ scale: 1.03 }}
      transition={{ duration: 0.2 }}
    >
      <p className="text-slate-500" style={{ fontSize: b(14) }}>{item.date}</p>
      <h3 className="mt-1 text-slate-800" style={{ fontSize: h(16), lineHeight: 1.3 }}>{item.title}</h3>
      <p className="mt-0.5 text-slate-500" style={{ fontSize: b(14) }}>
        {item.organization}
        {item.location ? ` — ${item.location}` : ""}
      </p>
      {full && (
        <p className="mt-3 line-clamp-4 text-slate-600" style={{ fontSize: b(14) }}>{item.description}</p>
      )}
    </motion.button>
  );
}

function Dot({ className = "" }: { className?: string }) {
  const { accent } = useLook();
  return (
    <div
      className={`relative z-10 h-3 w-3 shrink-0 rounded-full border-2 bg-white ${className}`}
      style={{ borderColor: accent }}
    />
  );
}

function Experience({ items, layout, prefix }: { items: ExpItem[]; layout: ExpLayout; prefix: string }) {
  const [sel, setSel] = useState<number | null>(null);
  const { line, b, h } = useLook();
  const cardFor = (it: ExpItem, i: number, full?: boolean) => (
    <ExpCard item={it} id={`${prefix}-${i}`} onOpen={() => setSel(i)} full={full} />
  );
  const year = (it: ExpItem) => (
    <span className="font-semibold text-slate-500" style={{ fontSize: b(14) }}>{it.year}</span>
  );

  let body: ReactNode;
  switch (layout) {
    case "scroll":
      body = (
        <>
          <div className="-mx-6 snap-x snap-mandatory overflow-x-auto pb-4 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
            <div className="relative flex min-w-max gap-14 px-6">
              <div className="absolute top-[31px] right-0 left-0 h-px" style={{ background: line }} />
              {items.map((it, i) => (
                <div key={i} className="flex w-64 shrink-0 snap-start flex-col items-center">
                  {year(it)}
                  <Dot className="mt-1.5 mb-4" />
                  {cardFor(it, i)}
                </div>
              ))}
            </div>
          </div>
          <p className="mt-2 text-center text-xs text-slate-400">Scroll for more — tap a card for details</p>
        </>
      );
      break;

    case "vertical":
      body = (
        <div className="mx-auto max-w-3xl">
          {items.map((it, i) => (
            <div key={i} className="flex gap-5">
              <div className="hidden w-24 shrink-0 pt-4 text-right sm:block">{year(it)}</div>
              <div className="flex flex-col items-center">
                <div className="h-5 w-px" style={{ background: i > 0 ? line : "transparent" }} />
                <Dot />
                {i < items.length - 1 && <div className="w-px flex-1" style={{ background: line }} />}
              </div>
              <div className="flex-1 pb-6">{cardFor(it, i, true)}</div>
            </div>
          ))}
        </div>
      );
      break;

    case "zigzag":
      body = (
        <div className="relative mx-auto max-w-4xl">
          <div className="absolute top-0 bottom-0 left-[6px] w-px md:left-1/2 md:-translate-x-1/2" style={{ background: line }} />
          <div className="flex flex-col gap-8">
            {items.map((it, i) => {
              const left = i % 2 === 0;
              return (
                <div key={i} className="grid grid-cols-[12px_1fr] gap-5 md:grid-cols-[1fr_12px_1fr] md:gap-8">
                  <Dot className="col-start-1 row-start-1 mt-5 md:col-start-2" />
                  <div className={`col-start-2 row-start-1 ${left ? "md:col-start-1" : "md:col-start-3"}`}>
                    {cardFor(it, i, true)}
                  </div>
                  <div className={`hidden pt-4 md:row-start-1 md:block ${left ? "md:col-start-3" : "md:col-start-1 md:text-right"}`}>
                    <span className="text-slate-500" style={{ fontSize: h(20) }}>{it.year}</span>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      );
      break;

    case "cards":
      body = (
        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {items.map((it, i) => <div key={i}>{cardFor(it, i, true)}</div>)}
        </div>
      );
      break;

    case "list":
      body = (
        <div className="mx-auto max-w-4xl divide-y divide-slate-200 border-y border-slate-200">
          {items.map((it, i) => (
            <motion.button
              key={i}
              layoutId={`${prefix}-${i}`}
              onClick={() => setSel(i)}
              className="flex w-full cursor-pointer flex-col gap-1 px-2 py-5 text-left transition-colors hover:bg-white/30 sm:flex-row sm:items-baseline sm:gap-8"
            >
              <span className="w-44 shrink-0 text-slate-500" style={{ fontSize: b(14) }}>{it.date}</span>
              <span className="flex-1">
                <h3 className="text-slate-800" style={{ fontSize: h(18), lineHeight: 1.3 }}>{it.title}</h3>
                <span className="text-slate-500" style={{ fontSize: b(14) }}>{it.organization}</span>
              </span>
              {it.location && (
                <span className="text-slate-400" style={{ fontSize: b(13) }}>{it.location}</span>
              )}
            </motion.button>
          ))}
        </div>
      );
      break;

    default: // row
      body = (
        <div className="relative">
          <div className="absolute top-[31px] right-0 left-0 hidden h-px sm:block" style={{ background: line }} />
          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {items.map((it, i) => (
              <div key={i} className="flex flex-col items-center">
                {year(it)}
                <Dot className="mt-1.5 mb-4" />
                <div className="w-full flex-1">{cardFor(it, i)}</div>
              </div>
            ))}
          </div>
        </div>
      );
  }

  return (
    <>
      {body}
      <AnimatePresence>
        {sel !== null && (
          <DetailModal item={items[sel]} layoutId={`${prefix}-${sel}`} onClose={() => setSel(null)} />
        )}
      </AnimatePresence>
    </>
  );
}

/* ------------------------------------------------------------------ */
/* Control panel                                                       */
/* ------------------------------------------------------------------ */

const ink = "#1e293b";
const muted = "#64748b";

function describe(s: Settings) {
  const pct = (n: number) => `${n}%`;
  return [
    "My playground choices:",
    `- Heading font: ${FONTS[s.headingFont].label}, ${WEIGHTS[s.headingWeight]}, ${CASES[s.headingCase]}`,
    `- Body font: ${FONTS[s.bodyFont].label}`,
    `- Hero letter font: ${FONTS[s.letterFont].label}`,
    `- Name case: ${CASES[s.nameCase]}`,
    `- Sizes: headings ${pct(s.headingSize)}, body ${pct(s.bodySize)}, hero ${pct(s.heroSize)}`,
    `- Line spacing ${s.lineHeight}, letter spacing ${s.letterSpacing}em`,
    `- Hero: ${HERO[s.hero]}, headings aligned ${ALIGN[s.align]}`,
    `- Projects: ${PROJECT_LAYOUTS[s.projects]}`,
    `- Trainings: ${EXP_LAYOUTS[s.trainings]}`,
    `- Work: ${EXP_LAYOUTS[s.work]}`,
    `- Cards: ${CARDS[s.cards]}, corners ${CORNERS[s.corners]}, accent ${ACCENTS[s.accent].label}`,
    "",
    JSON.stringify(s),
  ].join("\n");
}

function pick<T>(arr: readonly T[]): T {
  return arr[Math.floor(Math.random() * arr.length)];
}
function shuffle(prev: Settings): Settings {
  const keys = <T extends object>(o: T) => Object.keys(o) as (keyof T)[];
  return {
    ...prev,
    headingFont: pick(keys(FONTS)),
    bodyFont: pick(keys(FONTS)),
    headingWeight: pick([400, 500, 600, 700] as const),
    headingCase: pick(keys(CASES)),
    headingSize: pick([90, 100, 110, 120, 135]),
    bodySize: pick([90, 95, 100, 105, 110]),
    lineHeight: pick([1.4, 1.5, 1.6, 1.75, 1.9]),
    hero: pick(keys(HERO)),
    align: pick(keys(ALIGN)),
    projects: pick(keys(PROJECT_LAYOUTS)),
    trainings: pick(keys(EXP_LAYOUTS)),
    work: pick(keys(EXP_LAYOUTS)),
    cards: pick(keys(CARDS)),
    corners: pick(keys(CORNERS)),
    accent: pick(keys(ACCENTS)),
  };
}

function Panel({
  s,
  setS,
  open,
  setOpen,
}: {
  s: Settings;
  setS: (fn: (p: Settings) => Settings) => void;
  open: boolean;
  setOpen: (v: boolean) => void;
}) {
  const [copied, setCopied] = useState(false);
  const set = <K extends keyof Settings>(k: K, v: Settings[K]) => setS((p) => ({ ...p, [k]: v }));

  const copy = async () => {
    const text = describe(s);
    try {
      await navigator.clipboard.writeText(text);
    } catch {
      window.prompt("Copy this and send it to Claude:", text);
    }
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const setSky = (time: string | null) => {
    const url = new URL(window.location.href);
    if (time) url.searchParams.set("sky-time", time);
    else url.searchParams.delete("sky-time");
    window.location.assign(url.toString());
  };

  const panelStyle: CSSProperties = {
    fontFamily: "var(--font-inter), system-ui, sans-serif",
    letterSpacing: 0,
    color: ink,
    fontSynthesis: "weight",
  };

  if (!open) {
    return (
      <button
        onClick={() => setOpen(true)}
        style={panelStyle}
        className="fixed top-4 right-4 z-[80] rounded-full bg-[#ffffffee] px-4 py-2 text-sm font-medium shadow-lg"
      >
        Design panel
      </button>
    );
  }

  return (
    <aside
      style={panelStyle}
      className="fixed top-4 right-4 bottom-4 z-[80] flex w-80 flex-col overflow-hidden rounded-2xl bg-[#fffffff2] text-[13px] shadow-2xl backdrop-blur-xl"
    >
      <div className="flex items-center justify-between border-b border-[#e2e8f0] px-4 py-3">
        <div>
          <p className="text-sm font-semibold">Playground</p>
          <p className="text-[11px]" style={{ color: muted }}>Only you can see this page</p>
        </div>
        <button onClick={() => setOpen(false)} className="rounded-md px-2 py-1 text-[#64748b] hover:bg-[#f1f5f9]" aria-label="Hide panel">
          Hide
        </button>
      </div>

      <div className="flex-1 space-y-5 overflow-y-auto px-4 py-4">
        <Group title="Jump to">
          <div className="flex flex-wrap gap-1.5">
            {[
              ["pg-home", "Hero"],
              ["pg-about", "About"],
              ["pg-trainings", "Trainings"],
              ["pg-projects", "Projects"],
              ["pg-work", "Work"],
              ["pg-giving", "Giving back"],
            ].map(([id, label]) => (
              <a key={id} href={`#${id}`} className="rounded-full border border-[#e2e8f0] px-2.5 py-1 hover:bg-[#f1f5f9]">
                {label}
              </a>
            ))}
          </div>
        </Group>

        <Group title="Sky">
          <div className="grid grid-cols-3 gap-1 rounded-lg bg-[#f1f5f9] p-1">
            {[
              ["Live", null],
              ["Day", "12:00"],
              ["Night", "22:00"],
            ].map(([label, t]) => (
              <button key={label} onClick={() => setSky(t)} className="rounded-md px-2 py-1 hover:bg-[#fff]">
                {label}
              </button>
            ))}
          </div>
        </Group>

        <Group title="Fonts">
          <FontSelect label="Headings" value={s.headingFont} onChange={(v) => set("headingFont", v)} />
          <FontSelect label="Body text" value={s.bodyFont} onChange={(v) => set("bodyFont", v)} />
          <FontSelect label="Hero letter" value={s.letterFont} onChange={(v) => set("letterFont", v)} />
          <Segmented label="Heading weight" options={WEIGHTS} value={s.headingWeight} onChange={(v) => set("headingWeight", Number(v) as Settings["headingWeight"])} />
          <Segmented label="Heading case" options={CASES} value={s.headingCase} onChange={(v) => set("headingCase", v)} />
          <Segmented label="Your name" options={CASES} value={s.nameCase} onChange={(v) => set("nameCase", v)} />
        </Group>

        <Group title="Sizes & spacing">
          <Slider label="Headings" value={s.headingSize} min={70} max={160} step={5} unit="%" onChange={(v) => set("headingSize", v)} />
          <Slider label="Body text" value={s.bodySize} min={75} max={140} step={5} unit="%" onChange={(v) => set("bodySize", v)} />
          <Slider label="Hero" value={s.heroSize} min={60} max={140} step={5} unit="%" onChange={(v) => set("heroSize", v)} />
          <Slider label="Line spacing" value={s.lineHeight} min={1.1} max={2.2} step={0.05} onChange={(v) => set("lineHeight", v)} />
          <Slider label="Letter spacing" value={s.letterSpacing} min={-0.06} max={0.12} step={0.005} unit="em" onChange={(v) => set("letterSpacing", v)} />
        </Group>

        <Group title="Layout">
          <Segmented label="Hero" options={HERO} value={s.hero} onChange={(v) => set("hero", v)} />
          <Segmented label="Section titles" options={ALIGN} value={s.align} onChange={(v) => set("align", v)} />
          <Select label="Projects" options={PROJECT_LAYOUTS} value={s.projects} onChange={(v) => set("projects", v)} />
          <Select label="Trainings" options={EXP_LAYOUTS} value={s.trainings} onChange={(v) => set("trainings", v)} />
          <Select label="Work experience" options={EXP_LAYOUTS} value={s.work} onChange={(v) => set("work", v)} />
        </Group>

        <Group title="Look">
          <Segmented label="Cards" options={CARDS} value={s.cards} onChange={(v) => set("cards", v)} />
          <Segmented label="Corners" options={CORNERS} value={s.corners} onChange={(v) => set("corners", v)} />
          <div>
            <p className="mb-1.5" style={{ color: muted }}>Accent color</p>
            <div className="flex gap-2">
              {(Object.keys(ACCENTS) as AccentKey[]).map((k) => (
                <button
                  key={k}
                  onClick={() => set("accent", k)}
                  title={ACCENTS[k].label}
                  aria-label={ACCENTS[k].label}
                  className="h-7 w-7 rounded-full"
                  style={{
                    background: k === "slate" ? "#94a3b8" : ACCENTS[k].color,
                    outline: s.accent === k ? `2px solid ${ink}` : "none",
                    outlineOffset: 2,
                  }}
                />
              ))}
            </div>
          </div>
        </Group>
      </div>

      <div className="space-y-2 border-t border-[#e2e8f0] px-4 py-3">
        <button onClick={copy} className="w-full rounded-lg bg-[#1e293b] py-2.5 text-sm font-medium text-[#fff] hover:bg-[#334155]">
          {copied ? "Copied! Paste it to Claude" : "Copy my choices"}
        </button>
        <div className="grid grid-cols-2 gap-2">
          <button onClick={() => setS(shuffle)} className="rounded-lg border border-[#e2e8f0] py-2 hover:bg-[#f1f5f9]">
            Surprise me
          </button>
          <button onClick={() => setS(() => DEFAULTS)} className="rounded-lg border border-[#e2e8f0] py-2 hover:bg-[#f1f5f9]">
            Reset to current
          </button>
        </div>
      </div>
    </aside>
  );
}

function Group({ title, children }: { title: string; children: ReactNode }) {
  return (
    <div>
      <p className="mb-2 text-[11px] font-semibold tracking-wider uppercase" style={{ color: muted }}>{title}</p>
      <div className="space-y-3">{children}</div>
    </div>
  );
}

function FontSelect({ label, value, onChange }: { label: string; value: FontKey; onChange: (v: FontKey) => void }) {
  const groups = ["Handwritten", "Serif", "Sans", "Mono"];
  return (
    <label className="block">
      <span className="mb-1 block" style={{ color: muted }}>{label}</span>
      <select
        value={value}
        onChange={(e) => onChange(e.target.value as FontKey)}
        className="w-full rounded-lg border border-[#e2e8f0] bg-[#fff] px-2 py-1.5"
      >
        {groups.map((g) => (
          <optgroup key={g} label={g}>
            {(Object.keys(FONTS) as FontKey[])
              .filter((k) => FONTS[k].group === g)
              .map((k) => (
                <option key={k} value={k}>{FONTS[k].label}</option>
              ))}
          </optgroup>
        ))}
      </select>
      <span className="mt-1 block truncate text-lg" style={{ fontFamily: FONTS[value].css, color: ink }}>
        Tala Kherawish — Projects
      </span>
    </label>
  );
}

function Select<K extends string>({ label, options, value, onChange }: { label: string; options: Record<K, string>; value: K; onChange: (v: K) => void }) {
  return (
    <label className="block">
      <span className="mb-1 block" style={{ color: muted }}>{label}</span>
      <select value={value} onChange={(e) => onChange(e.target.value as K)} className="w-full rounded-lg border border-[#e2e8f0] bg-[#fff] px-2 py-1.5">
        {(Object.keys(options) as K[]).map((k) => (
          <option key={k} value={k}>{options[k]}</option>
        ))}
      </select>
    </label>
  );
}

function Segmented<K extends string | number>({ label, options, value, onChange }: { label: string; options: Record<K, string>; value: K; onChange: (v: K) => void }) {
  const keys = Object.keys(options) as unknown as K[];
  return (
    <div>
      <p className="mb-1" style={{ color: muted }}>{label}</p>
      <div className="flex gap-1 rounded-lg bg-[#f1f5f9] p-1">
        {keys.map((k) => {
          const active = String(k) === String(value);
          return (
            <button
              key={String(k)}
              onClick={() => onChange(k)}
              className={`flex-1 rounded-md px-1.5 py-1 text-[12px] ${active ? "bg-[#fff] font-medium shadow-sm" : "hover:bg-[#ffffff99]"}`}
              style={{ color: active ? ink : muted }}
            >
              {options[k]}
            </button>
          );
        })}
      </div>
    </div>
  );
}

function Slider({ label, value, min, max, step, unit = "", onChange }: { label: string; value: number; min: number; max: number; step: number; unit?: string; onChange: (v: number) => void }) {
  return (
    <label className="block">
      <span className="mb-1 flex justify-between" style={{ color: muted }}>
        <span>{label}</span>
        <span style={{ color: ink }}>{Number(value.toFixed(3))}{unit}</span>
      </span>
      <input
        type="range"
        min={min}
        max={max}
        step={step}
        value={value}
        onChange={(e) => onChange(Number(e.target.value))}
        className="w-full accent-[#1e293b]"
      />
    </label>
  );
}
