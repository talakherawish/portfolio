"use client";

import { MotionConfig } from "framer-motion";

/**
 * Every framer-motion animation on the site follows the visitor's
 * reduced-motion setting: with it on, things appear without moving.
 */
export default function MotionProvider({ children }: { children: React.ReactNode }) {
  return <MotionConfig reducedMotion="user">{children}</MotionConfig>;
}
