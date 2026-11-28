"use client";

import { useRef } from "react";
import { motion, useInView } from "framer-motion";

export default function Volunteering() {
  const ref = useRef(null);
  const isInView = useInView(ref, { once: true, margin: "-100px" });

  return (
    <section id="giving-back" className="py-32 px-6">
      <div ref={ref} className="mx-auto max-w-5xl">
        <motion.h2
          className="text-center text-4xl font-bold text-slate-800"
          initial={{ opacity: 0, y: 30 }}
          animate={isInView ? { opacity: 1, y: 0 } : {}}
          transition={{ duration: 0.7, ease: "easeOut" }}
        >
          Giving Back
        </motion.h2>

        <div className="mt-16 grid grid-cols-1 items-stretch gap-6 md:grid-cols-2">
          {/* Text card */}
          <motion.div
            className="flex flex-col rounded-2xl border border-slate-200 bg-white/50 p-8 backdrop-blur-sm sm:p-10"
            initial={{ opacity: 0, y: 30 }}
            animate={isInView ? { opacity: 1, y: 0 } : {}}
            transition={{ duration: 0.7, delay: 0.2, ease: "easeOut" }}
          >
            <h3 className="text-2xl font-semibold text-slate-800">
              Community and Voluntary Work
            </h3>

            <p className="mt-2 text-sm font-medium text-slate-500">
              2021 – Present &mdash; Ramallah, West Bank
            </p>

            <p className="mt-1 text-lg font-semibold text-slate-700">
              YES Alumni Steering Committee Member &mdash; AMIDEAST
            </p>

            <p className="mt-4 text-slate-600 leading-relaxed">
              Organize community volunteer initiatives and fundraising events for
              families in need across Palestine, lead national cultural and
              education-focused projects, and represent the alumni network in
              public communications and outreach.
            </p>

            {/* Image grid — ready for future images */}
            <div className="mt-8 grid grid-cols-2 gap-4 sm:grid-cols-3">
              {/* Add images here later */}
            </div>
          </motion.div>

          {/* LinkedIn post card */}
          <motion.div
            className="flex items-center justify-center rounded-2xl border border-slate-200 bg-white/50 p-4 backdrop-blur-sm"
            initial={{ opacity: 0, y: 30 }}
            animate={isInView ? { opacity: 1, y: 0 } : {}}
            transition={{ duration: 0.7, delay: 0.35, ease: "easeOut" }}
          >
            <iframe
              src="https://www.linkedin.com/embed/feed/update/urn:li:share:7414630795639840769"
              className="h-full w-full rounded-xl"
              style={{ minHeight: 500 }}
              frameBorder="0"
              allowFullScreen
              title="LinkedIn post"
            />
          </motion.div>
        </div>
      </div>
    </section>
  );
}
