import { entries } from "./editorial";

// Curated overview of the owner's portfolio. Figures retain their project/evaluation context.
// Source: editorial.ts, awards.ts and the owner's verified Estagent runtime/evaluation notes.
export const overviewMetrics = [
  {
    value: 1,
    suffix: "y+",
    label: "ML / DL / AI experience",
    note: "Model training, evaluation and deployment",
  },
  { value: 7, suffix: "+", label: "Competition wins", note: "National and international awards" },
  {
    value: 2,
    suffix: "+",
    label: "Research projects",
    note: "Intelligent sensing and computer vision",
  },
  { value: 50, suffix: "+", label: "Problems solved", note: "LeetCode & AI Olympiad" },
] as const;

const featured = [
  { id: "estagent", title: "Estagent" },
  { id: "pillars", title: "PILLARS" },
  { id: "vnpt-meetmate", title: "Minute" },
  { id: "fpt-iot", title: "S.C.E.N.T" },
  { id: "wrist-fall", title: "Wrist-Based Fall Detection" },
];

export const overviewProjects = featured.map(({ id, title }) => {
  const entry = entries.find((item) => item.id === id)!;
  return { id, title, image: entry.thumbnail!, href: `/${entry.area}/${id}` };
});

export const overviewJourney = [
  {
    year: "2023",
    until: "2027",
    label: "FOUNDATION",
    organization: "HCMUT",
    role: "Electrical & Electronic Engineering",
    logo: "hcmut",
    text: "Learning how signals, circuits and computation become systems. A foundation that connects the physical world to the models I build.",
    image: "/portfolio/logos/hcmut.png",
    imageAlt: "Ho Chi Minh City University of Technology logo",
    highlights: [
      "Electrical and electronic engineering",
      "Circuit analysis and signal processing",
      "Embedded programming in C and C++",
    ],
  },
  {
    year: "2025",
    until: "",
    label: "EMBEDDED",
    organization: "FPT Software",
    role: "Embedded engineering internship",
    logo: "fpt-software",
    text: "Taking intelligence onto real devices. From collecting data to building firmware and bringing an edge AIoT system into use.",
    image: "/portfolio/projects/iot_challenge_banner.png",
    imageAlt: "S.C.E.N.T at the FPT IoT Challenge",
    highlights: [
      "Led the S.C.E.N.T edge AIoT project",
      "Collected 5,000+ interactions across 50+ product SKUs",
      "Integrated Silicon Labs MCUs with a Raspberry Pi Linux gateway",
    ],
    href: "/work/fpt-iot",
  },
  {
    year: "2026",
    until: "",
    label: "RESEARCH",
    organization: "MLIoT Lab",
    role: "Research assistant",
    logo: "mliot",
    text: "Investigating efficient and explainable intelligence. Wrist-based sensing, dense depth completion and medical imaging form the research thread.",
    image: "/portfolio/research/wrist-fall-overview.png",
    imageAlt: "Wrist-based fall detection research overview",
    highlights: [
      "Evaluated wrist-based fall recognition on BITS and WEDA",
      "Studied subject-independent evaluation and feature pruning",
      "Exploring depth completion and MRI segmentation",
    ],
    href: "/research/wrist-fall",
  },
  {
    year: "2026",
    until: "",
    label: "AI ENGINEERING",
    organization: "FPT Software",
    role: "ML / DL AI engineering internship",
    logo: "fpt-software",
    text: "Connecting model development with deployment. Building compact learning pipelines and evaluating how they perform beyond the training set.",
    image: "/portfolio/projects/pillars-wristband.png",
    imageAlt: "PILLARS wristband with a Silicon Labs microcontroller",
    highlights: [
      "Led development of the PILLARS sensing pipeline",
      "Trained compact DS-TCN models for wearable signals",
      "Deployed INT8 inference on Silicon Labs hardware",
    ],
    href: "/work/pillars",
  },
] as const;
