// The projects shown on the site. Images live in /public/projects.

import { asset } from "@/lib/site";

export interface Project {
  id: number;
  title: string;
  description: string;
  /** Screenshots; leave empty until there are some and the card shows its title instead */
  images: string[];
  technologies: string[];
  github?: string;
  live?: string;
}

const list: Project[] = [
  {
    id: 1,
    title: "AQAR — Real Estate Platform",
    description:
      "My graduation project at Birzeit University: a unified real-estate platform for Palestine, replacing fragmented Facebook groups and word-of-mouth with one trusted app. AQAR covers buying, selling, long-term and short-term renting, student housing, and chalet bookings — with map-based smart search and personal preferences, building-history transparency, in-app chat and payments, reviews, and a property-auction section for renovation investments.",
    images: ["/projects/aqar-1.png", "/projects/aqar-2.png"],
    technologies: ["Mobile App", "UI/UX Design", "Graduation Project"],
  },
  {
    id: 2,
    title: "Momentum — AI Contract Processing",
    description:
      "A contract reading and processing module built at Momentum Labs, powered by an AI API with cross-platform accessibility. Upload a contract and the system reads, extracts, and structures it — with role-based authentication, admin controls, and a full edit history keeping every change auditable.",
    images: ["/projects/momentum.png"],
    technologies: ["React", "Node.js", "Express", "Claude API"],
  },
  {
    id: 3,
    title: "Dignity Hub — Academic Initiative",
    description:
      "The official website of the Dignity Academic Initiative at Birzeit University — a bilingual Arabic/English platform for research projects, publications, activities, and participants. Built with a CMS so non-technical staff manage content independently post-handoff, hosted on university servers with structured backend and full handoff documentation.",
    images: ["/projects/dignity.png"],
    technologies: ["TypeScript", "React", "Payload CMS"],
    github: "https://github.com/talakherawish/Dignity",
    live: "https://dignity-six.vercel.app/",
  },
  {
    id: 4,
    title: "Car Wash Manager",
    description:
      "A role-based management app for a car-wash business. Admins run workers, teams, services, packages, bookings, and a live revenue dashboard; customers book washes for their cars; workers track assigned jobs — all backed by a MySQL database through a PHP REST API.",
    images: ["/projects/carwash.png"],
    technologies: ["Flutter", "Dart", "PHP", "MySQL"],
  },
  {
    id: 5,
    title: "Flight Delay Analysis & Classifier",
    description:
      "A data-science pipeline analyzing flight delays across European airports. Merged Eurocontrol delay data (2019–2026) with OurAirports metadata, standardized eight yearly datasets, and engineered features like a COVID indicator and delays per 1,000 arrivals — producing a 1,264-record dataset spanning 30 countries. On top of it, a scikit-learn pipeline with one-hot encoding, scaling and logistic regression classifies delays at 88.4% accuracy, against an 83.6% majority-class baseline.",
    images: ["/projects/flightdelay-1.png", "/projects/flightdelay-2.png"],
    technologies: ["Python", "Pandas", "Matplotlib", "scikit-learn", "Jupyter"],
    github: "https://github.com/talakherawish/FlightDelayProject",
  },
  {
    id: 6,
    title: "NeuroNews — AI News Classifier",
    description:
      "A web-based AI dashboard that classifies news articles into World, Sports, Business, and Sci/Tech using the AG News dataset. Trains Logistic Regression and Decision Tree models with live terminal-style training logs, per-class precision/recall/F1 metrics, and a decision-tree visualization.",
    images: ["/projects/ai1.jpg"],
    technologies: ["React", "FastAPI", "scikit-learn", "Python"],
    github: "https://github.com/talakherawish/AiProject2",
    live: "https://ai-project-tala.onrender.com/",
  },
  {
    id: 7,
    title: "Coffee Quality Data Analysis",
    description:
      "An independent exploratory analysis of 207 arabica coffee samples across 41 variables. Looks at how the different cupping scores correlate, compares quality across countries and continents, and measures how defects pull quality down.",
    images: [],
    technologies: ["Python", "Pandas", "Matplotlib"],
  },
  {
    id: 8,
    title: "Freelance Marketplace Platform",
    description:
      "A full-stack university project connecting clients with freelancers, with authentication, orders, pricing, file delivery, and a revision system for requesting changes on delivered work.",
    images: [],
    technologies: ["Full-Stack", "University Project"],
  },
];

export const projects: Project[] = list.map((p) => ({
  ...p,
  images: p.images.map(asset),
}));
