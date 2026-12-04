"use client";

import { useRef } from "react";
import { motion, useInView } from "framer-motion";

/**
 * Skills, grouped the way Tala would introduce them rather than listed in a
 * table. Each group keeps its own order; `skills` stays a flat list for the
 * playground.
 */
export const skillGroups = [
  {
    label: "Languages",
    items: ["Python", "Java", "JavaScript", "Dart", "PHP", "SQL", "HTML & CSS"],
  },
  {
    label: "Building",
    items: ["Flutter", "REST APIs", "Database Design", "OOP", "Data Structures", "Software Testing"],
  },
  {
    label: "Data & AI",
    items: ["Pandas", "NumPy", "Scikit-learn", "Prompt Engineering"],
  },
  {
    label: "Craft & tools",
    items: ["UI/UX Design", "Git", "Jira"],
  },
];

export const skills = skillGroups.flatMap((g) => g.items);

export default function About() {
  const ref = useRef(null);
  const isInView = useInView(ref, { once: true, margin: "-100px" });

  return (
    <section id="about" className="on-sky py-[var(--section-gap)]">
      <div
        ref={ref}
        className="container-page grid grid-cols-1 gap-x-[var(--gap-columns)] gap-y-12 lg:grid-cols-12"
      >
        <h2 className="text-section lg:col-span-3">About Me</h2>

        <motion.div
          className="lg:col-span-9"
          initial={{ opacity: 0, y: 20 }}
          animate={isInView ? { opacity: 1, y: 0 } : {}}
          transition={{ duration: 0.8, ease: [0.16, 1, 0.3, 1] }}
        >
          {/* One sentence of Tala’s, set as the statement */}
          <p className="max-w-[22ch] font-display text-display-s font-light leading-[1.08] tracking-[-0.022em] text-ink [font-variation-settings:'SOFT'_100]">
            I enjoy creating and designing digital experiences.
          </p>

          <p className="mt-12 max-w-[64ch] text-[17px] leading-relaxed">
            I&apos;m a passionate Computer Science student at Birzeit
            University, graduating in January 2027. With a keen eye for detail
            and a love for clean code, I strive to create projects that are
            both visually appealing and technically sound.
          </p>
        </motion.div>

        <h3 className="text-title lg:col-span-3 lg:pt-1">Skills</h3>

        {/* Grouped, not tabulated: a quiet label, then the names as hairline tags */}
        <motion.div
          className="lg:col-span-9"
          initial={{ opacity: 0, y: 16 }}
          animate={isInView ? { opacity: 1, y: 0 } : {}}
          transition={{ duration: 0.8, delay: 0.15, ease: [0.16, 1, 0.3, 1] }}
        >
          {skillGroups.map((group) => (
            <div
              key={group.label}
              className="grid grid-cols-1 gap-y-3 py-5 first:pt-0 sm:grid-cols-[9rem_minmax(0,1fr)] sm:gap-x-[var(--gap-columns)]"
            >
              <p className="hand text-xl leading-none text-muted sm:pt-1.5">
                {group.label}
              </p>
              <ul className="flex flex-wrap gap-2">
                {group.items.map((skill) => (
                  <li key={skill} className="tag">
                    {skill}
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </motion.div>
      </div>
    </section>
  );
}
