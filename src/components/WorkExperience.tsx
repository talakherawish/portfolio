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
    <section id="experience" className="py-32 px-6">
      <div ref={ref} className="mx-auto max-w-5xl">
        <motion.h2
          className="text-center text-4xl font-bold text-slate-800"
          initial={{ opacity: 0, y: 30 }}
          animate={isInView ? { opacity: 1, y: 0 } : {}}
          transition={{ duration: 0.7, ease: "easeOut" }}
        >
          Work Experience
        </motion.h2>

        <div className="relative mt-16">
          {/* Timeline line through the dots (desktop rows) */}
          <div className="absolute top-[31px] left-0 right-0 hidden h-px bg-slate-300 sm:block" />

          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {experiences.map((item, i) => (
              <motion.div
                key={i}
                className="flex flex-col items-center"
                initial={{ opacity: 0, y: 30 }}
                animate={isInView ? { opacity: 1, y: 0 } : {}}
                transition={{
                  duration: 0.6,
                  delay: 0.2 + i * 0.15,
                  ease: "easeOut",
                }}
              >
                <span className="text-sm font-semibold text-slate-500">
                  {item.year}
                </span>
                <div className="relative z-10 mt-1.5 mb-4 h-3 w-3 rounded-full border-2 border-slate-400 bg-white" />
                <motion.button
                  layoutId={`work-${i}`}
                  onClick={() => setSelected(i)}
                  className="w-full flex-1 cursor-pointer rounded-xl border border-slate-200 bg-white/50 p-5 text-left backdrop-blur-sm transition-shadow hover:shadow-lg"
                  whileHover={{ scale: 1.03 }}
                  transition={{ duration: 0.2, ease: "easeOut" }}
                >
                  <p className="text-sm font-medium text-slate-500">{item.date}</p>
                  <h3 className="mt-1 text-base font-semibold leading-snug text-slate-800">
                    {item.title}
                  </h3>
                  <p className="mt-0.5 text-sm font-medium text-slate-500">
                    {item.organization}
                    {item.location ? ` — ${item.location}` : ""}
                  </p>
                </motion.button>
              </motion.div>
            ))}
          </div>
        </div>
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
