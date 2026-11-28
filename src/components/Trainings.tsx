"use client";

import { useRef, useState } from "react";
import { motion, AnimatePresence, useInView } from "framer-motion";
import DetailModal, { DetailItem } from "@/components/DetailModal";

export const trainings: (DetailItem & { year: string })[] = [
  {
    year: "2026",
    date: "2026 – Present",
    title: "Research Member, Idea Factory Club",
    organization: "Birzeit University Law Institute",
    description:
      "Research member of a group of about 12 students. This year we're researching how everyday AI tools handle Palestinian law, including their algorithms and limitations, even though the relevant legal sources are available online.",
  },
  {
    year: "2026",
    date: "Sep – Oct 2026",
    title: "Product Management Training Program",
    organization: "Foothill Technology Solutions",
    description:
      "Completed Foothill Technology Solutions' Product Management Training Program and earned a certificate of completion.",
  },
  {
    year: "2026",
    date: "2026",
    title: "Contract Processing Module",
    organization: "Momentum Labs",
    description:
      "Built a contract reading and processing module powered by an AI API, with cross-platform accessibility. Implemented role-based authentication, admin controls, and full edit history.",
  },
  {
    year: "2026",
    date: "Summer 2026",
    title: "IT Support Intern",
    organization: "AICOR Consultants",
    location: "Córdoba, Spain",
    description:
      "Provided IT support by diagnosing and resolving hardware and software issues on company machines — system troubleshooting, maintenance, component replacement, and day-to-day technical operations.",
  },
  {
    year: "2026",
    date: "Summer 2026",
    title: "Web Development Intern",
    organization: "Al-Andalusia University",
    location: "Seville, Spain · Remote",
    description:
      "Contributed to the university's software codebase as part of an ongoing system development project, practicing Git workflows including pull requests and code reviews.",
  },
  {
    year: "2024",
    date: "Dec 26–27, 2024",
    title: "Excellence Essentials for Professional Growth",
    organization: "Dr. Dana Qaimari",
    description:
      "Selected for a competitive overnight training led by Dr. Dana Qaimari, Ph.D. in Marketing & Advertising — focused on prompt engineering, professional communication, and strategic planning.",
  },
  {
    year: "2022",
    date: "Nov 15–16, 2022",
    title: "Negotiation Training Workshop",
    organization: "Raf Gangat",
    location: "Jericho",
    description:
      "Selected to attend a workshop led by Raf Gangat, former South African ambassador, exploring negotiation strategies and conflict resolution techniques.",
  },
  {
    year: "2020",
    date: "February 2020",
    title: "Civic Education Workshop",
    organization: "YES Program",
    location: "Washington D.C.",
    description:
      "Selected as one of 100 YES exchange students worldwide for a week-long leadership and civic engagement program in Washington D.C.",
  },
  {
    year: "2019",
    date: "Aug 2019 – Jun 2020",
    title: "YES Exchange Year",
    organization: "Kennedy-Lugar YES Program, U.S. Department of State",
    location: "United States",
    description:
      "Won a merit-based scholarship and was competitively selected to represent Palestine in the United States for a full academic year, taking part in civic leadership, volunteer work and cross-cultural community events.",
  },
];

export default function Trainings() {
  const ref = useRef(null);
  const isInView = useInView(ref, { once: true, margin: "-100px" });
  const [selected, setSelected] = useState<number | null>(null);

  return (
    <section id="trainings" className="py-32">
      <div ref={ref} className="mx-auto max-w-6xl">
        <motion.h2
          className="px-6 text-center text-4xl font-bold text-slate-800"
          initial={{ opacity: 0, y: 30 }}
          animate={isInView ? { opacity: 1, y: 0 } : {}}
          transition={{ duration: 0.7, ease: "easeOut" }}
        >
          Trainings &amp; Workshops
        </motion.h2>

        {/* Horizontal timeline scroll, newest first */}
        <motion.div
          className="mt-16 snap-x snap-mandatory overflow-x-auto pb-4 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
          initial={{ opacity: 0, y: 30 }}
          animate={isInView ? { opacity: 1, y: 0 } : {}}
          transition={{ duration: 0.7, delay: 0.2, ease: "easeOut" }}
        >
          <div className="relative flex min-w-max gap-14 px-6">
            {/* Timeline line through the dots */}
            <div className="absolute top-[31px] left-0 right-0 h-px bg-slate-300" />

            {trainings.map((item, i) => (
              <div
                key={i}
                className="flex w-64 shrink-0 snap-start flex-col items-center"
              >
                <span className="text-sm font-semibold text-slate-500">
                  {item.year}
                </span>
                <div className="relative z-10 mt-1.5 mb-4 h-3 w-3 rounded-full border-2 border-slate-400 bg-white" />
                <motion.button
                  layoutId={`training-${i}`}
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
              </div>
            ))}
          </div>
        </motion.div>

        <motion.p
          className="mt-2 px-6 text-center text-xs text-slate-400"
          initial={{ opacity: 0 }}
          animate={isInView ? { opacity: 1 } : {}}
          transition={{ duration: 0.7, delay: 0.5 }}
        >
          Scroll for more — tap a card for details
        </motion.p>
      </div>

      <AnimatePresence>
        {selected !== null && (
          <DetailModal
            item={trainings[selected]}
            layoutId={`training-${selected}`}
            onClose={() => setSelected(null)}
          />
        )}
      </AnimatePresence>
    </section>
  );
}
