"use client";

import { useRef, useState } from "react";
import { motion, AnimatePresence, useInView } from "framer-motion";
import DetailModal, { DetailItem } from "@/components/DetailModal";

export const experiences: (DetailItem & { year: string })[] = [
  {
    year: "2026",
    date: "2026",
    title: "Web Developer",
    organization: "Dignity Academic Initiative",
    location: "Birzeit University",
    description:
      "Developed the official website for a university humanities department as client work — a bilingual Arabic/English platform hosted on university servers. Integrated a CMS so non-technical staff can manage content independently post-handoff, with a structured backend and full handoff documentation.",
  },
  {
    year: "2024",
    date: "2024 – Present",
    title: "Social Media Manager",
    organization: "Local Businesses",
    description:
      "Managing social media presence and content strategy for multiple local businesses, driving engagement and brand awareness.",
  },
  {
    year: "2024",
    date: "2024",
    title: "Sales Representative",
    organization: "REFLECT",
    description:
      "Handled client interactions, product presentations, and sales operations to support business growth and customer satisfaction.",
  },
  {
    year: "2023",
    date: "2023 – 2025",
    title: "Cafeteria Manager",
    organization: "ROYAL GYM",
    description:
      "Oversaw daily cafeteria operations, managed inventory, and ensured quality service for gym members and staff.",
  },
];

export default function WorkExperience() {
  const ref = useRef(null);
  const isInView = useInView(ref, { once: true, margin: "-100px" });
  const [selected, setSelected] = useState<number | null>(null);

  return (
    <section id="experience" className="on-sky py-[var(--section-gap-l)]">
      <div
        ref={ref}
        className="container-page grid grid-cols-1 gap-x-[var(--gap-columns)] gap-y-10 lg:grid-cols-12"
      >
        <div className="lg:col-span-4">
          <h2 className="text-section">Work Experience</h2>
          <p className="hand mt-5 text-xl text-muted">tap a role for details</p>
        </div>

        {/* A ruled list: the date, the role, where */}
        <ol className="border-t border-ink lg:col-span-8">
          {experiences.map((item, i) => (
            <motion.li
              key={i}
              className="border-b border-rule"
              initial={{ opacity: 0, y: 16 }}
              animate={isInView ? { opacity: 1, y: 0 } : {}}
              transition={{ duration: 0.6, delay: 0.1 + i * 0.08, ease: [0.16, 1, 0.3, 1] }}
            >
              <div className="group relative grid grid-cols-1 gap-x-[var(--gap-columns)] gap-y-1 py-6 sm:grid-cols-[9rem_minmax(0,1fr)_auto] sm:items-baseline">
                <span className="text-sm tabular-nums text-muted">{item.date}</span>
                <div>
                  <h3 className="text-title leading-snug underline decoration-transparent decoration-1 underline-offset-[0.2em] transition-colors group-hover:decoration-accent">
                    {item.title}
                  </h3>
                  <p className="mt-1 text-[15px] text-ink-2">
                    {item.organization}
                    {item.location ? `, ${item.location}` : ""}
                  </p>
                </div>
                <span aria-hidden="true" className="hidden text-2xl leading-none text-muted transition-transform group-hover:translate-x-1 sm:block">
                  +
                </span>
                {/* The whole row opens the details */}
                <motion.button
                  layoutId={`work-${i}`}
                  onClick={() => setSelected(i)}
                  aria-label={`${item.title}, details`}
                  className="absolute inset-0 cursor-pointer"
                />
              </div>
            </motion.li>
          ))}
        </ol>
      </div>

      <AnimatePresence>
        {selected !== null && (
          <DetailModal
            item={experiences[selected]}
            layoutId={`work-${selected}`}
            onClose={() => setSelected(null)}
          />
        )}
      </AnimatePresence>
    </section>
  );
}
