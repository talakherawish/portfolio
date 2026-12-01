"use client";

import Navigation from "@/components/Navigation";
import Hero from "@/components/Hero";
import About from "@/components/About";
import Projects from "@/components/Projects";
import Trainings from "@/components/Trainings";
import WorkExperience from "@/components/WorkExperience";
import Volunteering from "@/components/Volunteering";
import Footer from "@/components/Footer";
import CustomCursor from "@/components/CustomCursor";
import ContextMenu from "@/components/ContextMenu";
import LiveSky from "@/components/sky/LiveSky";

export default function Home() {
  return (
    <div className="relative min-h-screen">
      {/* Ramallah's real sky: sun, moon, stars and live weather */}
      <LiveSky />

      <Navigation />

      <CustomCursor />

      <ContextMenu />

      <main>
        <Hero />
        <About />
        <Trainings />
        <Projects />
        <WorkExperience />
        <Volunteering />
      </main>

      <Footer />
    </div>
  );
}
