import { notFound } from "next/navigation";
import {
  Caveat,
  Cormorant_Garamond,
  DM_Sans,
  DM_Serif_Display,
  Fraunces,
  IBM_Plex_Mono,
  Instrument_Serif,
  Lora,
  Manrope,
  Nunito,
  Patrick_Hand,
  Playfair_Display,
  Space_Grotesk,
  Space_Mono,
} from "next/font/google";
import Playground from "./Playground";

/*
 * A private design playground: the real site content with a panel for trying
 * fonts, sizes and layouts. It only exists while running `npm run dev`; the
 * deployed site returns 404 for /playground.
 */

const caveat = Caveat({ subsets: ["latin"], preload: false, display: "swap", variable: "--pg-caveat" });
const patrick = Patrick_Hand({ subsets: ["latin"], preload: false, display: "swap", weight: "400", variable: "--pg-patrick" });
const fraunces = Fraunces({ subsets: ["latin"], preload: false, display: "swap", variable: "--pg-fraunces" });
const playfair = Playfair_Display({ subsets: ["latin"], preload: false, display: "swap", variable: "--pg-playfair" });
const instrument = Instrument_Serif({ subsets: ["latin"], preload: false, display: "swap", weight: "400", style: ["normal", "italic"], variable: "--pg-instrument" });
const dmSerif = DM_Serif_Display({ subsets: ["latin"], preload: false, display: "swap", weight: "400", variable: "--pg-dmserif" });
const cormorant = Cormorant_Garamond({ subsets: ["latin"], preload: false, display: "swap", weight: ["400", "500", "600", "700"], variable: "--pg-cormorant" });
const lora = Lora({ subsets: ["latin"], preload: false, display: "swap", variable: "--pg-lora" });
const spaceGrotesk = Space_Grotesk({ subsets: ["latin"], preload: false, display: "swap", variable: "--pg-spacegrotesk" });
const manrope = Manrope({ subsets: ["latin"], preload: false, display: "swap", variable: "--pg-manrope" });
const dmSans = DM_Sans({ subsets: ["latin"], preload: false, display: "swap", variable: "--pg-dmsans" });
const nunito = Nunito({ subsets: ["latin"], preload: false, display: "swap", variable: "--pg-nunito" });
const plexMono = IBM_Plex_Mono({ subsets: ["latin"], preload: false, display: "swap", weight: ["400", "500", "600", "700"], variable: "--pg-plexmono" });
const spaceMono = Space_Mono({ subsets: ["latin"], preload: false, display: "swap", weight: ["400", "700"], variable: "--pg-spacemono" });

const fontVars = [
  caveat, patrick, fraunces, playfair, instrument, dmSerif, cormorant, lora,
  spaceGrotesk, manrope, dmSans, nunito, plexMono, spaceMono,
]
  .map((f) => f.variable)
  .join(" ");

export const metadata = { title: "Playground — Tala Kherawish" };

export default function PlaygroundPage() {
  if (process.env.NODE_ENV === "production") notFound();
  return <Playground fontClasses={fontVars} />;
}
