"use client";

import Navigation from "@/components/Navigation";
import Hero from "@/components/Hero";
import About from "@/components/About";
import Projects from "@/components/Projects";
import Trainings from "@/components/Trainings";
import WorkExperience from "@/components/WorkExperience";
import Volunteering from "@/components/Volunteering";
import Gallery from "@/components/Gallery";
import Footer from "@/components/Footer";
import CustomCursor from "@/components/CustomCursor";
import ContextMenu from "@/components/ContextMenu";
import LiveSky from "@/components/sky/LiveSky";

export default function Home() {
  return (
    <div className="relative min-h-svh">
      {/* Ramallah's real sky: sun, moon, stars and live weather */}
      <LiveSky />

      <Navigation />

      <CustomCursor />

      <ContextMenu />

      <main>
        {/* The sky shows through the hero, the projects, the camera roll and
            the close; the sections between sit on paper */}
        <Hero />
        <About />
        <Projects />
        <WorkExperience />
        <Gallery />
        <Trainings />
        <Volunteering />
      </main>

      <Footer />
    </div>
  );
}
