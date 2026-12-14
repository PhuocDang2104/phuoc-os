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

const previews = "/portfolio/projects/previews";

export const overviewProjects = [
  { title: "JetODE", image: `${previews}/jetode.jpg`, video: `${previews}/jetode.mp4`, href: "/research/depth-completion" },
  { title: "Estagent", image: `${previews}/estagent.jpg`, video: `${previews}/estagent.mp4`, href: "/work/estagent" },
  { title: "PILLARS", image: `${previews}/pillars-challenge-2026.jpg`, video: `${previews}/pillars-challenge-2026.mp4`, href: "/work/pillars" },
  { title: "Minute", image: `${previews}/minute-study.jpg`, video: `${previews}/minute-study.mp4`, href: "/work/vnpt-meetmate" },
  { title: "S.C.E.N.T", image: `${previews}/scent.jpg`, video: `${previews}/scent.mp4`, href: "/work/fpt-iot" },
  {
    title: "Wrist-Based Fall Detection",
    image: "/portfolio/research/wrist/pipeline.webp",
    href: "/research/wrist-fall",
  },
];

export const overviewJourney = [
  {
    year: "2023",
    until: "2027",
    label: "FOUNDATION",
    organization: "HCMUT",
    role: "Electrical & Electronic Engineering",
    logo: "hcmut",
    text: "Learning how signals, circuits and computation become systems. A foundation that connects the physical world to the models I build.",
    image: "/portfolio/journey/hcmut.webp",
    imageAlt: "Entrance to Ho Chi Minh City University of Technology",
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
    image: "/portfolio/journey/silicon-labs-2025.webp",
    imageAlt: "S.C.E.N.T. team in front of the Silicon Labs logo",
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
    text: "Researching efficient models for wrist-based sensing and dense depth completion.",
    image: "/portfolio/journey/mliot.webp",
    imageAlt: "MLIoT Lab group photo on campus",
    highlights: [
      "Evaluated wrist-based fall recognition on BITS and WEDA",
      "Studied subject-independent evaluation and feature pruning",
      "Studied dense depth completion from RGB and sparse LiDAR",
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
    image: "/portfolio/projects/evidence/pillars-presentation.webp",
    imageAlt: "PILLARS team presenting their project at the 2026 IoT Challenge",
    highlights: [
      "Led development of the PILLARS sensing pipeline",
      "Trained compact DS-TCN models for wearable signals",
      "Deployed INT8 inference on Silicon Labs hardware",
    ],
    href: "/work/pillars",
  },
] as const;
