"use client";

import { useRef, useEffect, useCallback, useState } from "react";
import { motion, useInView, AnimatePresence } from "framer-motion";
import Image from "next/image";
import { asset } from "@/lib/site";

const photos = [
  {
    src: asset("/gallery.jpeg"),
    alt: "Pink Skies",
  },
  {
    src: asset("/gallery1.jpg"),
    alt: "Mountain top view in Seville",
  },
  {
    src: asset("/gallery2.jpeg"),
    alt: "Malaga",
  },
  {
    src: asset("/gallery3.jpeg"),
    alt: "Cordoba",
  },
  {
    src: asset("/gallery4.jpg"),
    alt: "Barcelona",
  },
  {
    src: asset("/gallery5.jpg"),
    alt: "You really should tell people that",
  },
  {
    src: asset("/gallery6.jpg"),
    alt: "BCN again",
  },
    {
    src: asset("/gallery7.jpeg"),
    alt: "Cordoba",
  },
];

export default function Gallery() {
  const sectionRef = useRef(null);
  const scrollRef = useRef<HTMLDivElement>(null);
  const isInView = useInView(sectionRef, { once: true, margin: "-100px" });
  const [expandedPhoto, setExpandedPhoto] = useState<{ src: string; alt: string } | null>(null);

  const handleScroll = useCallback(() => {
    const el = scrollRef.current;
    if (!el) return;
    const halfWidth = el.scrollWidth / 2;
    if (el.scrollLeft >= halfWidth) {
      el.scrollLeft -= halfWidth;
    } else if (el.scrollLeft <= 0) {
      el.scrollLeft += halfWidth;
    }
  }, []);

  useEffect(() => {
    const el = scrollRef.current;
    if (!el) return;

    // Start at beginning of first set
    el.scrollLeft = 1;

    let isDown = false;
    let startX: number;
    let scrollLeft: number;

    const onMouseDown = (e: MouseEvent) => {
      isDown = true;
      startX = e.pageX - el.offsetLeft;
      scrollLeft = el.scrollLeft;
    };
    const onMouseUp = () => { isDown = false; };
    const onMouseLeave = () => { isDown = false; };
    const onMouseMove = (e: MouseEvent) => {
      if (!isDown) return;
      e.preventDefault();
      const x = e.pageX - el.offsetLeft;
      const walk = (x - startX) * 1.5;
      el.scrollLeft = scrollLeft - walk;
    };

    el.addEventListener("scroll", handleScroll);
    el.addEventListener("mousedown", onMouseDown);
    el.addEventListener("mouseup", onMouseUp);
    el.addEventListener("mouseleave", onMouseLeave);
    el.addEventListener("mousemove", onMouseMove);

    return () => {
      el.removeEventListener("scroll", handleScroll);
      el.removeEventListener("mousedown", onMouseDown);
      el.removeEventListener("mouseup", onMouseUp);
      el.removeEventListener("mouseleave", onMouseLeave);
      el.removeEventListener("mousemove", onMouseMove);
    };
  }, [handleScroll]);

  // Render two sets for seamless looping
  const allPhotos = [...photos, ...photos];

  return (
    <div className="mt-20">
      <div ref={sectionRef}>

        <motion.p
          className="mt-4 text-center text-base text-slate-500"
          initial={{ opacity: 0, y: 15 }}
          animate={isInView ? { opacity: 1, y: 0 } : {}}
          transition={{ duration: 0.7, delay: 0.1, ease: "easeOut" }}
        >
          Sneak peek into my Camera Roll
        </motion.p>

        <motion.div
          ref={scrollRef}
          className="gallery-scroll mt-16 flex gap-14 px-8"
          initial={{ opacity: 0 }}
          animate={isInView ? { opacity: 1 } : {}}
          transition={{ duration: 0.7, delay: 0.2 }}
        >
          {allPhotos.map((photo, i) => (
            <div
              key={i}
              className="flex-shrink-0 cursor-pointer"
              onClick={() => setExpandedPhoto(photo)}
            >
              <div className="w-56 rounded-sm bg-white p-3 pb-14 shadow-md transition-transform hover:scale-105">
                <div className="relative h-72 w-full overflow-hidden">
                  <Image
                    src={photo.src}
                    alt={photo.alt}
                    fill
                    className="object-cover"
                    sizes="224px"
                    draggable={false}
                  />
                </div>
              </div>
            </div>
          ))}
        </motion.div>
      </div>

      {/* Expanded polaroid overlay */}
      <AnimatePresence>
        {expandedPhoto && (
          <motion.div
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setExpandedPhoto(null)}
          >
            <motion.div
              className="rounded-sm bg-white p-4 pb-16 shadow-2xl"
              initial={{ scale: 0.5, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.5, opacity: 0 }}
              transition={{ type: "spring", damping: 25, stiffness: 300 }}
              onClick={(e) => e.stopPropagation()}
            >
              <div className="relative h-[70vh] w-[min(80vw,500px)] overflow-hidden">
                <Image
                  src={expandedPhoto.src}
                  alt={expandedPhoto.alt}
                  fill
                  className="object-cover"
                  sizes="500px"
                />
              </div>
              <p className="mt-3 text-center text-sm text-slate-500">{expandedPhoto.alt}</p>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
