"use client";

import { useEffect, useRef } from "react";

export default function CustomCursor() {
  const dotRef = useRef<HTMLDivElement>(null);
  const mouse = useRef({ x: 0, y: 0 });

  useEffect(() => {
    const onMouseMove = (e: MouseEvent) => {
      mouse.current.x = e.clientX;
      mouse.current.y = e.clientY;
      if (dotRef.current) {
        dotRef.current.style.transform = `translate(${e.clientX - 5}px, ${e.clientY - 5}px)`;
      }
    };

    // Only swap in the dot when there is a real mouse. Decided by the
    // pointer, not the window width, so a narrow desktop window never ends
    // up with the system cursor hidden and no dot to replace it.
    if (!window.matchMedia("(pointer: fine)").matches) return;
    if (dotRef.current) dotRef.current.style.display = "block";

    document.documentElement.style.cursor = "none";

    const style = document.createElement("style");
    style.textContent = "*, *::before, *::after { cursor: none !important; }";
    document.head.appendChild(style);

    window.addEventListener("mousemove", onMouseMove);

    return () => {
      window.removeEventListener("mousemove", onMouseMove);
      document.documentElement.style.cursor = "";
      style.remove();
    };
  }, []);

  return (
    <div
      ref={dotRef}
      // colour lives in globals.css: a slate dot by day, a firefly at night
      className="cursor-dot pointer-events-none fixed top-0 left-0 z-[999] hidden"
      style={{
        width: 10,
        height: 10,
        borderRadius: "50%",
      }}
    />
  );
}
