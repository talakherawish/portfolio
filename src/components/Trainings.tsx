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
    <section id="trainings" className="on-sky py-[var(--section-gap)]">
      <div ref={ref}>
        <div className="container-page grid grid-cols-1 items-end gap-x-[var(--gap-columns)] gap-y-4 lg:grid-cols-12">
          <h2 className="text-section lg:col-span-6">Trainings &amp; Workshops</h2>
          <p className="hand text-xl text-muted lg:col-span-5 lg:col-start-8 lg:text-right">
            Scroll for more, tap a card for details
          </p>
        </div>

        {/* A run of index cards, newest first, past the container edge */}
        <motion.ol
          className="mt-14 flex snap-x snap-mandatory gap-[var(--gap-columns)] overflow-x-auto pt-2 pb-10 pl-[max(var(--gutter),calc((100vw-var(--container))/2+var(--gutter)))] pr-[var(--gutter)] scroll-pl-[max(var(--gutter),calc((100vw-var(--container))/2+var(--gutter)))] [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
          initial={{ opacity: 0, y: 24 }}
          animate={isInView ? { opacity: 1, y: 0 } : {}}
          transition={{ duration: 0.8, delay: 0.1, ease: [0.16, 1, 0.3, 1] }}
        >
          {trainings.map((item, i) => (
            <li key={i} className="flex w-72 shrink-0 snap-start sm:w-80">
              {/* While its window is open the card steps aside, so there is
                  never a faded copy of it sitting behind the window */}
              <div
                className={`stock stock-frame group relative flex w-full flex-col p-8 transition-[transform,opacity] duration-300 ease-out hover:-translate-y-1 ${
                  selected === i ? "opacity-0" : "opacity-100"
                }`}
              >
                <h3 className="text-title leading-snug">{item.title}</h3>
                <p className="mt-auto pt-10 text-[15px] text-ink-2">
                  {item.organization}
                  {item.location ? `, ${item.location}` : ""}
                </p>
                <p className="mt-1 text-sm tabular-nums text-muted">{item.date}</p>
                {/* The whole card opens the details */}
                <motion.button
                  layoutId={`training-${i}`}
                  onClick={() => setSelected(i)}
                  aria-label={`${item.title}, details`}
                  className="absolute inset-0 z-10 cursor-pointer"
                />
              </div>
            </li>
          ))}
        </motion.ol>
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
