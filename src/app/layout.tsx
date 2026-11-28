import type { Metadata } from "next";
import { Inter } from "next/font/google";
import localFont from "next/font/local";
import "./globals.css";

const inter = Inter({
  variable: "--font-inter",
  subsets: ["latin"],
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
    <html lang="en">
      <body
        className={`${inter.variable} ${tala.variable} antialiased`}
      >
        {children}
      </body>
    </html>
  );
}
