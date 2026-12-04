// The projects shown on the site. Images live in /public/projects.

import { asset } from "@/lib/site";

export interface Project {
  id: number;
  title: string;
  description: string;
  /** Short name for the folder label; falls back to the part before the em dash */
  short?: string;
  /** Screenshots; leave empty until there are some and the card shows its title instead */
  images: string[];
  technologies: string[];
  github?: string;
  live?: string;
}

/*
 * Newest first: this array is the order they appear, left to right.
 * To move a project, move its entry. The ids stay put — they key the
 * animation that carries a folder open into its window.
 */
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
    id: 9,
    title: "Muwatin Conference — Solidarity",
    description: [
      "I’m really proud to be part of Muwatin Institute for Democracy and Human Rights / BZU’s 31st Annual Conference, Solidarity: From Sympathy with the Victim to Unification of Global Struggle, on 15–16 December at Birzeit University. I’m proud not just for what it presents, but for the conversations it brings together. My part was building the conference website, with all the details in one place, and honestly that’s the least interesting thing about it.",
      "Over the past three years the world has seen one of the largest solidarity movements in recent memory, with millions of people standing with Palestine. This conference asks what that solidarity actually is, and what it could become. Is it a moment of sympathy, or the start of a shared global struggle against domination and colonialism? What are its limits? And what responsibility do Palestinians have toward the people who stand with them?",
      "The participants are academics, lawyers, organisers and people of faith, from Palestine to Germany, Spain, India, the UK and beyond. Some study solidarity, some build it, and some have lived it from inside prison walls.",
      "If you can’t be there in person, you can register to join on Zoom, or watch live on YouTube and Facebook. The programme and links are all on the site.",
    ].join("\n\n"),
    images: [
      "/projects/muwatin-1.jpg",
      "/projects/muwatin-2.jpg",
      "/projects/muwatin-3.jpg",
    ],
    technologies: ["Bilingual (AR/EN)", "Responsive Web", "Birzeit University"],
    live: "https://conf-muwatin.birzeit.edu/",
  },
  {
    id: 3,
    title: "Dignity Hub — Academic Initiative",
    description:
      "The official website of the Dignity Academic Initiative (Karama) at Birzeit University — a fully integrated, fully bilingual Arabic/English platform for research projects, publications, activities and participants. Every page, menu and record exists in both languages, with the layout flipping between right-to-left and left-to-right, and a CMS behind all of it so non-technical staff add and edit content themselves after handoff. Hosted on university servers, with a structured backend and full handoff documentation.",
    images: ["/projects/dignity-1.jpg", "/projects/dignity-2.jpg"],
    technologies: ["TypeScript", "React", "Payload CMS", "Bilingual (AR/EN)"],
    github: "https://github.com/talakherawish/Dignity",
    live: "https://84-13-77-162.sslip.io/",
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
    id: 5,
    title: "Flight Delay Analysis & Classifier",
    short: "Flight Delays",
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
    id: 4,
    title: "Car Wash Manager",
    description:
      "A role-based management app for a car-wash business. Admins run workers, teams, services, packages, bookings, and a live revenue dashboard; customers book washes for their cars; workers track assigned jobs — all backed by a MySQL database through a PHP REST API.",
    images: ["/projects/carwash.png"],
    technologies: ["Flutter", "Dart", "PHP", "MySQL"],
  },
  {
    id: 8,
    title: "Freelance Marketplace Platform",
    short: "Freelance Market",
    description:
      "A full-stack university project connecting clients with freelancers, with authentication, orders, pricing, file delivery, and a revision system for requesting changes on delivered work.",
    images: [],
    technologies: ["Full-Stack", "University Project"],
  },
  {
    id: 7,
    title: "Coffee Quality Data Analysis",
    short: "Coffee Quality",
    description:
      "An independent exploratory analysis of 207 arabica coffee samples across 41 variables. Looks at how the different cupping scores correlate, compares quality across countries and continents, and measures how defects pull quality down.",
    images: [],
    technologies: ["Python", "Pandas", "Matplotlib"],
  },
];

export const projects: Project[] = list.map((p) => ({
  ...p,
  images: p.images.map(asset),
}));
