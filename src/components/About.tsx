"use client";

import { useRef } from "react";
import { motion, useInView } from "framer-motion";

export const skills = [
  "Python",
  "Java",
  "JavaScript",
  "SQL",
  "PHP",
  "Dart",
  "HTML & CSS",
  "Flutter",
  "REST APIs",
  "Database Design",
  "Pandas",
  "NumPy",
  "Scikit-learn",
  "Prompt Engineering",
  "Software Testing",
  "Data Structures",
  "OOP",
  "UI/UX Design",
  "Git",
  "Jira",
];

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

          <div className="mt-12 grid grid-cols-1 gap-x-[var(--gap-columns)] gap-y-6 text-lg leading-relaxed md:grid-cols-2">
            <p className="dropcap">
              I&apos;m a passionate Computer Science student at Birzeit
              University, graduating in January 2027. With a keen eye for
              detail and a love for clean code, I strive to create projects
              that are both visually appealing and technically sound.
            </p>
            <p>
              When I&apos;m not coding, you&apos;ll find me photographing
              nature. I speak Arabic, Spanish and English.
            </p>
          </div>
        </motion.div>

        <h3 className="text-title lg:col-span-3 lg:pt-4">Skills</h3>
        <ul className="grid grid-cols-2 gap-x-[var(--gap-columns)] border-t border-ink sm:grid-cols-3 lg:col-span-9 lg:grid-cols-4">
          {skills.map((skill) => (
            <li key={skill} className="border-b border-rule py-3 text-[15px] text-ink-2">
              {skill}
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
