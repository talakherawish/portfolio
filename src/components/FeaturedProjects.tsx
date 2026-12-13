"use client";

import { motion } from "framer-motion";
import Image from "next/image";
import { projects, type Project } from "@/components/projects-data";
import { Arrow, Facts } from "@/components/ProjectModal";

/*
 * The work worth seeing first, shown large so nobody has to open a folder to
 * find it. The first featured project gets a full-width spread, the rest sit
 * two by two. Opening one grows its picture into the project window.
 */

/** Prefix of the shared layout ids here. The folders use "shot" and the Work
    Experience entries "work", so this has to stay different from both */
export const FEATURED_FROM = "featured";

const featured = projects.filter((p) => p.featured);

const rise = {
  initial: { opacity: 0, y: 30 },
  whileInView: { opacity: 1, y: 0 },
  viewport: { once: true, margin: "-80px" },
  transition: { duration: 0.7, ease: "easeOut" },
} as const;

function Shot({ p, sizes }: { p: Project; sizes: string }) {
  // A cutout floats on the page with no card behind it. The phones run off the
  // bottom of the picture, so they fade out there instead of ending on a cut.
  const floating = Boolean(p.cutout);
  return (
    <motion.div
      layoutId={`${FEATURED_FROM}-${p.id}`}
      className={`relative aspect-[16/10] ${floating ? "" : "stock overflow-hidden"}`}
    >
      <Image
        src={p.cutout ?? p.images[0]}
        alt={p.captions?.[0] ?? p.title}
        fill
        quality={90}
        sizes={sizes}
        className={`transition-transform duration-700 ease-out group-hover:scale-[1.015] ${
          floating
            ? "object-contain [mask-image:linear-gradient(to_bottom,black_78%,transparent)]"
            : "object-cover"
        }`}
      />
    </motion.div>
  );
}

// The button's label covers the whole card, so the picture opens it too
function OpenButton({ p, onOpen }: { p: Project; onOpen: (p: Project) => void }) {
  return (
    <button
      onClick={() => onOpen(p)}
      className="cta cursor-pointer before:absolute before:inset-0 before:z-10"
      aria-label={`See how ${p.title} works`}
    >
      <span className="cta-label">See how it works</span>
      <Arrow />
    </button>
  );
}

export function FeaturedProjects({ onOpen }: { onOpen: (p: Project) => void }) {
  const [lead, ...rest] = featured;
  if (!lead) return null;

  return (
    <div>
      <motion.article {...rise} className="group relative grid items-end gap-x-[var(--gap-columns)] gap-y-6 lg:grid-cols-12">
        <div className="lg:col-span-8">
          <Shot p={lead} sizes="(max-width: 1024px) 100vw, 880px" />
        </div>
        <div className="lg:col-span-4 lg:pl-4">
          <h3 className="text-[length:var(--text-section)] font-light leading-[1.05]">{lead.title}</h3>
          <p className="mt-4 text-[length:var(--text-lead)] leading-snug text-ink-2">{lead.tagline}</p>
          {lead.facts && (
            <div className="mt-7">
              <Facts facts={lead.facts} />
            </div>
          )}
          <p className="mt-6 text-[15px] text-ink-2">{lead.technologies.join(", ")}</p>
          <div className="mt-4">
            <OpenButton p={lead} onOpen={onOpen} />
          </div>
        </div>
      </motion.article>

      <div className="mt-20 grid gap-x-[var(--gap-columns)] gap-y-16 md:grid-cols-2">
        {rest.map((p) => (
          <motion.article key={p.id} {...rise} className="group relative flex flex-col">
            <Shot p={p} sizes="(max-width: 768px) 100vw, 650px" />
            <h3 className="mt-6 text-title">{p.title}</h3>
            <p className="mt-2 max-w-[52ch] text-[17px] leading-snug text-ink-2">{p.tagline}</p>
            <p className="mt-3 text-[15px] text-ink-2">{p.technologies.join(", ")}</p>
            <div className="mt-2">
              <OpenButton p={p} onOpen={onOpen} />
            </div>
          </motion.article>
        ))}
      </div>
    </div>
  );
}
