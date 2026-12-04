import type { Metadata } from "next";
import { Fraunces, Hanken_Grotesk, Inter } from "next/font/google";
import localFont from "next/font/local";
import MotionProvider from "@/components/MotionProvider";
import "./globals.css";

const inter = Inter({
  variable: "--font-inter",
  subsets: ["latin"],
});

// Titles: a soft, light serif
const fraunces = Fraunces({
  variable: "--font-fraunces",
  subsets: ["latin"],
  axes: ["SOFT", "opsz"],
  display: "swap",
});

// Facts and running text
const hanken = Hanken_Grotesk({
  variable: "--font-hanken",
  subsets: ["latin"],
  display: "swap",
});

// Tala’s own handwriting
const tala = localFont({
  variable: "--font-tala",
  src: [
    { path: "./fonts/Tala-Regular.woff2", weight: "400", style: "normal" },
    { path: "./fonts/Tala-Regular.ttf", weight: "400", style: "normal" },
  ],
  display: "swap",
});

export const metadata: Metadata = {
  title: "Tala Kherawish — Portfolio",
  description: "Personal portfolio of Tala Kherawish",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={`${inter.variable} ${fraunces.variable} ${hanken.variable} ${tala.variable}`}
    >
      <head>
        {/* With scripting off, framer-motion never runs its entrance
            animations, so show everything it rendered hidden. */}
        <noscript>
          <style>{`[style*="opacity:0"]{opacity:1!important;transform:none!important}`}</style>
        </noscript>
      </head>
      <body
        className="antialiased"
      >
        <MotionProvider>{children}</MotionProvider>
      </body>
    </html>
  );
}
