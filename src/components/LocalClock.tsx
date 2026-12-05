"use client";

import { useEffect, useState } from "react";
import { clockShift, SKY_TIME_ZONE, useSearchParam } from "@/components/sky/LiveSky";

const format = new Intl.DateTimeFormat("en-US", {
  timeZone: SKY_TIME_ZONE,
  hour: "numeric",
  minute: "2-digit",
});

/**
 * Tala's time, ticking live. It follows the same clock as the sky, so a
 * ?sky-time= / ?sky-speed= preview moves the clock along with the sky.
 */
export default function LocalClock() {
  const skyTime = useSearchParam("sky-time");
  const skySpeed = useSearchParam("sky-speed");
  // Empty on the server and first render: the visitor's clock decides the time
  const [time, setTime] = useState<string | null>(null);

  useEffect(() => {
    const shift = clockShift(skyTime ?? "", SKY_TIME_ZONE);
    const speed = Math.max(1, Number(skySpeed) || 1);
    const start = Date.now();
    const tick = () =>
      setTime(format.format(new Date(start + shift + (Date.now() - start) * speed)));
    tick();
    const id = setInterval(tick, speed > 1 ? 250 : 1000);
    return () => clearInterval(id);
  }, [skyTime, skySpeed]);

  if (!time) return null;

  return (
    // The time, and under it whose time it is, on every screen
    <p className="hand text-center leading-tight text-ink-2">
      <span className="block text-xl text-ink sm:text-2xl">{time.toLowerCase()}</span>
      <span className="block text-[15px] sm:text-[17px]">my time, in Ramallah</span>
    </p>
  );
}
