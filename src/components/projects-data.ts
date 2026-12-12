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
  /** One line under each screenshot, in the same order as `images` */
  captions?: string[];
  technologies: string[];
  github?: string;
  live?: string;
  /** One sentence that sells it, shown on the featured cards and in the window */
  tagline?: string;
  /** Who built it, and which part was mine */
  role?: string;
  /** Two or three numbers worth knowing */
  facts?: { value: string; label: string }[];
  /** How it is built: the technical decisions worth reading about */
  highlights?: { title: string; text: string }[];
  /** Shown large above the folders. The first featured one gets the widest spot */
  featured?: boolean;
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
    featured: true,
    tagline: "One bilingual app for finding a home in Palestine, on a map we built ourselves.",
    role: "My graduation project at Birzeit University, built with a team. I wrote about nine in ten of the commits.",
    description: [
      "In Palestine, homes are found through scattered Facebook groups and word of mouth. AQAR brings them into one app for iPhone and Android: buying, long and short renting, student housing and chalets, in Arabic and English.",
      "Owners list a place, an admin reviews it before anyone sees it, and people search by map, save what they like and message the owner without leaving the app.",
    ].join("\n\n"),
    facts: [
      { value: "24k", label: "lines of TypeScript" },
      { value: "31", label: "screens, each in two languages" },
      { value: "37", label: "database rules deciding who can read or change what" },
    ],
    highlights: [
      {
        title: "Our own map",
        text: "The map is built from OpenStreetMap, municipality and ministry data, packed into PMTiles and drawn with MapLibre. Streets carry their official names, and no outside map company is involved.",
      },
      {
        title: "Search the way people describe a place",
        text: "Draw a circle around a point, or tap the real outlines of neighborhoods and pick several at once.",
      },
      {
        title: "Arabic search that forgives",
        text: "Postgres ranks the results using trigram indexes. Loose spellings still match, a leading “ال” is ignored, and a match in the title counts for more than one in the description.",
      },
      {
        title: "Privacy enforced by the database",
        text: "Everyone else sees a home’s position rounded to about a kilometer. The exact pin and the owner’s number are locked in Postgres itself, so even a modified app can’t read them.",
      },
      {
        title: "Admins need a second step",
        text: "Admin powers are checked inside the database and only count after two-step sign-in. A stolen password alone isn’t enough.",
      },
      {
        title: "Notifications through a queue",
        text: "Messages wait in a Postgres queue, and each worker locks the ones it takes, so two workers never pick up the same one.",
      },
    ],
    images: ["/projects/aqar-search.jpg", "/projects/aqar-app.jpg"],
    captions: [
      "Home, search by neighborhood, and a listing. Sample listings.",
      "The same home screen in Arabic, search by distance, and chat with an owner.",
    ],
    technologies: ["React Native", "Expo", "TypeScript", "Supabase", "PostgreSQL", "MapLibre"],
  },
  {
    id: 11,
    title: "This Portfolio — A Live Sky",
    short: "This Portfolio",
    featured: true,
    tagline: "The sky behind this page is the one above me right now, drawn on your graphics card.",
    role: "Solo: design, code and handwriting.",
    description: [
      "The background here isn’t a video or a picture. It’s a small sky engine that knows where the sun and moon are over me, checks the weather, and paints the result live. Scroll, and you’re moving the camera through it.",
      "Everything on top adapts to it: when the sky behind the text gets dark enough, the whole site switches to its night colors.",
    ].join("\n\n"),
    facts: [
      { value: "1,750", label: "lines of sky engine, no 3D library" },
      { value: "5", label: "forecast models that vote when radar is missing" },
      { value: "4 ms", label: "of graphics time allowed per frame" },
    ],
    highlights: [
      {
        title: "Real weather",
        text: "Clouds and rain are read from the pixels of live radar tiles. If radar isn’t available, five forecast models vote on what the sky looks like.",
      },
      {
        title: "Written as a shader",
        text: "Clouds, stars, sunlight and storms are computed per pixel in GLSL, straight on WebGL.",
      },
      {
        title: "Light on weak laptops",
        text: "The engine times its own work on the graphics card and lowers its resolution until it fits the budget. Rain is drawn in a separate worker so the page stays smooth.",
      },
      {
        title: "My handwriting, as a font",
        text: "The notes around the site are live text in a font made from my own writing.",
      },
    ],
    images: [
      "/projects/portfolio-sky.jpg",
      "/projects/portfolio-storm.jpg",
      "/projects/portfolio-dusk.jpg",
    ],
    captions: [
      "One page under four skies: morning, rain, dusk and night.",
      "A thunderstorm at one in the afternoon.",
      "Dusk, with the moon where it really was.",
    ],
    technologies: ["Next.js", "React", "TypeScript", "WebGL", "GLSL", "Web Workers"],
    github: "https://github.com/talakherawish/portfolio",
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
    id: 10,
    title: "Sit — Seats and Rooms for Technopark",
    featured: true,
    tagline: "A renter’s phone and the reception desk, always showing the same building.",
    role: "Solo, from wireframes to working prototype, for a product management internship brief.",
    description: [
      "People renting at Technopark Palestine don’t know if there’s a free seat until they arrive. Sit shows them from their phone, lets them book rooms ahead, and gives reception one screen to run the day.",
      "It’s a clickable prototype with made-up data, so there is no server behind it. The logic is real, and you can try both sides in the demo.",
    ].join("\n\n"),
    facts: [
      { value: "6", label: "days from first commit to last" },
      { value: "2", label: "linked apps: renter and reception" },
      { value: "750", label: "phrases, in Arabic and in English" },
    ],
    highlights: [
      {
        title: "Bookings that never skip a day",
        text: "Ask for the same room every week and some dates will be taken. The planner fills those with another room, or splits the hours between rooms, and shows the full schedule before you confirm.",
      },
      {
        title: "Two screens in step, with no server",
        text: "The phone and the dashboard talk to each other directly in the browser. Change something on one and the other follows.",
      },
      {
        title: "A clock you can move",
        text: "A time simulator lets anyone reviewing it fast-forward through the day instead of waiting for it.",
      },
      {
        title: "Arabic from the start",
        text: "Both apps run fully in Arabic, with the layout turned right to left.",
      },
    ],
    images: ["/projects/sit-demo.jpg", "/projects/sit-phone.jpg", "/projects/sit-arabic.jpg"],
    captions: [
      "The demo: a renter’s phone beside the reception dashboard.",
      "Today, booking ahead on the floor plan, and upcoming bookings.",
      "The reception dashboard in Arabic.",
    ],
    technologies: ["React", "Vite", "Tailwind CSS", "Zustand", "i18next"],
    github: "https://github.com/talakherawish/sit",
    live: "https://talakherawish.github.io/sit/demo",
  },
  {
    id: 2,
    title: "Momentum — AI Contract Processing",
    featured: true,
    tagline: "Upload a contract, and get back a clear record you can check and correct.",
    role: "Built at Momentum Labs in July 2026. I wrote nearly all of it.",
    description:
      "Contracts arrive as long PDFs, and somebody has to read every one to find the dates, the money and the catches. Momentum reads them with the Claude API, fills in a structured record, and flags anything risky. Adding, editing and deleting are behind a manager password.",
    facts: [
      { value: "11", label: "details read from every contract" },
      { value: "2", label: "ways to read a PDF: as text, or as images if it’s a scan" },
    ],
    highlights: [
      {
        title: "Text first, vision second",
        text: "The server pulls the text out of the PDF itself, so long contracts don’t hit the API’s page limits. Scanned ones, which have no text, are sent as pages for the model to look at.",
      },
      {
        title: "The AI suggests, a person saves",
        text: "Regenerating a contract only fills the form. Nothing is stored until someone has looked at it and pressed save.",
      },
      {
        title: "No guessed numbers",
        text: "Values are converted to dollars at live rates. If the amount or currency isn’t clear, it shows nothing instead of something wrong.",
      },
      {
        title: "Careful with files",
        text: "A contract that’s already there is caught before it’s added twice, and replacing a PDF keeps the earlier version.",
      },
    ],
    images: [
      "/projects/momentum-detail.jpg",
      "/projects/momentum-list.jpg",
      "/projects/momentum-edit.jpg",
    ],
    captions: [
      "A contract after it’s been read, with the risk called out. Sample data.",
      "All contracts. The status is worked out from the dates. Sample data.",
      "Regenerating with AI fills the form for review.",
    ],
    technologies: ["React", "Node.js", "Express", "Claude API", "InstantDB"],
  },
  {
    id: 5,
    title: "Flight Delay Analysis & Classifier",
    short: "Flight Delays",
    featured: true,
    tagline: "Eight years of European air traffic, cleaned, mapped and classified.",
    role: "Team of three.",
    description: [
      "We merged Eurocontrol’s yearly delay files (2019 to 2026) with airport data from OurAirports, made eight slightly different files agree with each other, and looked at where and when flights arrive late.",
      "On top of that, a logistic regression sorts airports into low, medium and high delay. It reaches 88.4% accuracy. Since most airports are low, always guessing “low” would already get 83.6%, so we also report how it does on each class. It sees each airport’s yearly totals, so it sorts years that already happened and doesn’t forecast new ones.",
    ].join("\n\n"),
    facts: [
      { value: "231", label: "airports in 30 countries" },
      { value: "1,264", label: "clean records from 8 yearly files" },
      { value: "88.4%", label: "accuracy, against an 83.6% baseline" },
    ],
    images: ["/projects/flight-map.jpg", "/projects/flight-model.jpg"],
    captions: [
      "Average delay per arrival at each airport, and how it changed over the years.",
      "What the classifier gets right and wrong on records it hadn’t seen.",
    ],
    technologies: ["Python", "Pandas", "scikit-learn", "Matplotlib", "Jupyter"],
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
    tagline: "One app for a car wash, seen by the owner, the workers and the customers.",
    role: "Team of four. I built the worker side, the booking workflow and the customer redesign.",
    description:
      "Customers pick a car, a package and a spot on the map. The owner assigns the job, and a worker follows it from the road to done. All three use the same app and the same MySQL database, through an API written in PHP.",
    facts: [
      { value: "3", label: "roles in one app" },
      { value: "18", label: "related database tables" },
      { value: "7", label: "stages a booking can be in" },
    ],
    highlights: [
      {
        title: "A booking with a memory",
        text: "Each booking moves through set stages, from pending and assigned to on the way, in progress and done, and every change is recorded.",
      },
      {
        title: "Built for the person holding the phone",
        text: "Workers get their next job, directions and damage reports. Customers get their cars, a wallet and their bookings. The owner gets the numbers.",
      },
    ],
    images: ["/projects/carwash-roles.jpg", "/projects/carwash-jobs.jpg"],
    captions: [
      "Booking a wash as a customer, the owner’s home screen, and a worker’s day. Sample data.",
      "Choosing a car, assigning bookings, and a job as the worker sees it. Sample data.",
    ],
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
    tagline: "207 coffees, and which part of the taste decides the score.",
    role: "Solo.",
    description:
      "An independent exploratory analysis of 207 arabica coffee samples across 41 variables. Looks at how the different cupping scores correlate, compares quality across countries and continents, and measures how defects pull quality down.",
    facts: [
      { value: "22", label: "countries of origin" },
      { value: "0.94", label: "correlation between flavor and the final score" },
      { value: "−0.32", label: "between underdeveloped beans and the final score" },
    ],
    images: ["/projects/coffee-flavor.jpg", "/projects/coffee-scores.jpg"],
    captions: [
      "Each dot is one coffee.",
      "How strongly each pair of scores moves together.",
    ],
    technologies: ["Python", "Pandas", "Matplotlib"],
    github: "https://github.com/talakherawish/Coffee-Quality-Data-Analysis",
  },
];

export const projects: Project[] = list.map((p) => ({
  ...p,
  images: p.images.map(asset),
}));
