"use client";

import { useRef } from "react";
import { motion, useInView } from "framer-motion";

export default function Volunteering() {
  const ref = useRef(null);
  const isInView = useInView(ref, { once: true, margin: "-100px" });

  return (
    <section id="giving-back" className="on-sky py-[var(--section-gap-l)]">
      <div
        ref={ref}
        className="container-page grid grid-cols-1 gap-x-[var(--gap-columns)] gap-y-12 lg:grid-cols-12 lg:items-center"
      >
        {/* The work, as wall text */}
        <motion.div
          className="lg:col-span-6"
          initial={{ opacity: 0, y: 20 }}
          animate={isInView ? { opacity: 1, y: 0 } : {}}
          transition={{ duration: 0.8, ease: [0.16, 1, 0.3, 1] }}
        >
          <h2 className="text-section">Giving Back</h2>

          <div className="mt-12 border-t border-ink pt-8">
            <h3 className="text-title">Community and Voluntary Work</h3>
            <p className="mt-2 text-sm tabular-nums text-muted">
              2021 – Present, Ramallah, West Bank
            </p>
            <p className="mt-6 text-[17px] text-ink">
              YES Alumni Steering Committee Member, AMIDEAST
            </p>
            <p className="dropcap mt-4 max-w-[60ch] text-lg leading-relaxed text-ink-2">
              Organize community volunteer initiatives and fundraising events
              for families in need across Palestine, lead national cultural and
              education-focused projects, and represent the alumni network in
              public communications and outreach.
            </p>
          </div>
        </motion.div>

        {/* The LinkedIn post, matted like a print */}
        <motion.figure
          className="lg:col-span-5 lg:col-start-8"
          initial={{ opacity: 0, y: 20 }}
          animate={isInView ? { opacity: 1, y: 0 } : {}}
          transition={{ duration: 0.8, delay: 0.15, ease: [0.16, 1, 0.3, 1] }}
        >
          <div className="stock p-3 sm:p-4">
            <iframe
              src="https://www.linkedin.com/embed/feed/update/urn:li:share:7414630795639840769"
              className="block h-full w-full bg-card"
              style={{ minHeight: 540 }}
              frameBorder="0"
              allowFullScreen
              title="LinkedIn post"
            />
          </div>
          <figcaption className="mt-3 text-sm text-muted">
            The post on LinkedIn
          </figcaption>
        </motion.figure>
      </div>
    </section>
  );
}
