"use client";

import { useRef } from "react";
import { motion, useInView } from "framer-motion";
import Gallery from "@/components/Gallery";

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
    <section id="about" className="py-32 px-6">
      <div ref={ref} className="relative mx-auto max-w-2xl text-center">
        <motion.h2
          className="text-4xl font-bold text-slate-800"
          initial={{ opacity: 0, y: 30 }}
          animate={isInView ? { opacity: 1, y: 0 } : {}}
          transition={{ duration: 0.7, ease: "easeOut" }}
        >
          About Me
        </motion.h2>

        <motion.p
          className="mt-8 text-lg leading-relaxed text-slate-600"
          initial={{ opacity: 0, y: 20 }}
          animate={isInView ? { opacity: 1, y: 0 } : {}}
          transition={{ duration: 0.7, delay: 0.2, ease: "easeOut" }}
        >
          I&apos;m a passionate Computer Science student at Birzeit University,
          graduating in January 2027. I enjoy
          creating and designing digital experiences. With a keen eye for detail
          and a love for clean code, I strive to create projects that are both
          visually appealing and technically sound. When I&apos;m not coding,
          you&apos;ll find me photographing nature. I speak Arabic, Spanish and
          English.
        </motion.p>

        <motion.div
          className="mt-10 flex flex-wrap justify-center gap-3"
          initial={{ opacity: 0, y: 20 }}
          animate={isInView ? { opacity: 1, y: 0 } : {}}
          transition={{ duration: 0.7, delay: 0.4, ease: "easeOut" }}
        >
          {skills.map((skill) => (
            <span
              key={skill}
              className="rounded-full border border-slate-200 bg-white/50 px-4 py-1.5 text-sm text-slate-600 backdrop-blur-sm"
            >
              {skill}
            </span>
          ))}
        </motion.div>
      </div>

      {/* Gallery embedded below About content */}
      <Gallery />
    </section>
  );
}
