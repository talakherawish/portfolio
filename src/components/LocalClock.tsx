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
    // On narrow screens the note drops to its own line, so the centred clock
    // never reaches the menu button in the corner
    <p className="hand text-center leading-tight text-ink-2">
      <span className="text-xl text-ink sm:text-2xl">{time.toLowerCase()}</span>
      <span className="block text-[15px] sm:ml-1.5 sm:inline sm:text-lg">
        my time, in Ramallah
      </span>
    </p>
  );
}
