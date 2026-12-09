export type EditorialArea = "work" | "research";

export type ArticleFigure = {
  src: string;
  width: number;
  height: number;
  alt: string;
  caption: string;
  label?: string;
  source?: string;
};

type EntryFields = {
  id: string;
  navTitle: string;
  category: string;
  kind: string;
  title: string;
  summary: string;
  tags: string[];
  thumbnail: string;
  document?: { label: string; href: string };
};

export type WorkId = "estagent" | "vnpt-meetmate" | "fpt-iot" | "pillars" | "greenflow" | "aiming" | "savina" | "xlstm-ranking";
export type WorkEntry = EntryFields & { area: "work"; id: WorkId };
export type PaperEntry = EntryFields & { area: "research"; paper: "wrist-fall" | "jetode" };
export type ResearchDirectionEntry = EntryFields & { area: "research"; paper?: never };
export type EditorialEntry = WorkEntry | PaperEntry | ResearchDirectionEntry;

export const entries: EditorialEntry[] = [
  {
    id: "estagent",
    navTitle: "Estagent",
    area: "work",
    category: "AI systems",
    kind: "Codex Hackathon 2026",
    title: "Estagent · AI-Powered 3D Property Tours",
    summary: "Turns property panoramas into narrated 3D tours that visitors can navigate and ask about.",
    tags: ["LangGraph", "OpenAI VLM", "Blender", "GLB"],
    thumbnail: "/portfolio/projects/estagent.png",
  },
  {
    id: "vnpt-meetmate",
    navTitle: "Minute",
    area: "work",
    category: "AI systems",
    kind: "VNPT AI Hackathon 2025",
    title: "Minute · Agentic AI Meeting Workspace",
    summary: "A meeting assistant for financial services that transcribes live discussions, answers from scoped sources and drafts minutes.",
    tags: ["Agentic RAG", "FastAPI", "pgvector", "ASR"],
    thumbnail: "/portfolio/projects/vnpt-ai-banner.png",
  },
  {
    id: "fpt-iot",
    navTitle: "S.C.E.N.T.",
    area: "work",
    category: "Embedded & IoT",
    kind: "IoT Challenge 2025",
    title: "S.C.E.N.T. · Smart Perfume Shelf",
    summary: "An edge AIoT shelf that recommends perfumes, tracks product pickups and detects bottle drops.",
    tags: ["Edge AI", "spaCy", "Silicon Labs", "Raspberry Pi"],
    thumbnail: "/portfolio/projects/iot_challenge_banner.png",
  },
  {
    id: "pillars",
    navTitle: "PILLARS",
    area: "work",
    category: "Embedded & IoT",
    kind: "IoT Challenge 2026",
    title: "PILLARS · Wearable Motion Monitoring",
    summary: "Wrist and ankle motion sensing with MCU inference and an app for patient and caregiver review.",
    tags: ["DS-TCN", "TreeSHAP", "INT8", "TFLite Micro"],
    thumbnail: "/portfolio/projects/pillars-wristband.png",
    document: {
      label: "First runner-up award PDF",
      href: "/portfolio/awards/fpt-iot-challenge-2026.pdf",
    },
  },
  {
    id: "greenflow",
    navTitle: "GreenFlow",
    area: "work",
    category: "AI systems",
    kind: "PROJECT / 2026",
    title: "GreenFlow · Agentic Digital Twin",
    summary:
      "Predictive building energy and HVAC control using forecasting, surrogate models and a policy-aware MPC engine. Asian Hackathon for Green Future · Top 30/500.",
    tags: ["LightGBM", "Digital twin", "MPC", "Energy optimization"],
    thumbnail: "/portfolio/projects/evidence/greenflow-3d.webp",
  },
  {
    id: "aiming",
    navTitle: "AIMING",
    area: "work",
    category: "Computer vision",
    kind: "Intel AI Global Impact Festival 2025",
    title: "AIMING · Agricultural Infravision",
    summary: "On-device fruit inspection that combines RGB imaging and near-infrared spectral measurements.",
    tags: ["MobileNetV3", "ONNX", "OpenVINO", "Multi-task learning"],
    thumbnail: "/portfolio/projects/intel_ai_banner.png",
  },
  {
    id: "savina",
    navTitle: "SAVINA",
    area: "work",
    category: "Embedded & IoT",
    kind: "HumanLog 2025",
    title: "SAVINA · Warehouse Distribution AIoT",
    summary: "Inventory tracking and warehouse alerts for humanitarian logistics, using RFID and ESP32-CAM video.",
    tags: ["ESP32-CAM", "RFID", "YOLO", "Monitoring"],
    thumbnail: "/portfolio/projects/humanlog2025_banner.png",
  },
  {
    id: "xlstm-ranking",
    navTitle: "xLSTM Stock Ranking",
    area: "work",
    category: "Machine learning",
    kind: "HCMUT course project",
    title: "xLSTM · Vietnamese Stock Selection",
    summary: "A five-session stock-ranking study that evaluates a hybrid xLSTM on chronological splits of Vietnamese market data.",
    tags: ["xLSTM", "Time series", "Ranking", "Benchmarking"],
    thumbnail: "/portfolio/projects/evidence/xlstm-stability.webp",
  },
  {
    id: "wrist-fall",
    navTitle: "Wrist-Based Fall Detection",
    area: "research",
    category: "Intelligent sensing",
    kind: "Accepted paper · CSoNet 2026",
    title: "Explainable Wrist-Based Fall Detection & Direction Recognition",
    summary: "A 6,653-parameter model that detects falls and classifies their direction from four seconds of wrist motion. Evaluated on unseen BITS and WEDA subjects.",
    tags: ["Fall detection", "Explainable AI", "Wearables", "BITS / WEDA"],
    thumbnail: "/portfolio/research/wrist-fall-overview.png",
    paper: "wrist-fall",
    document: {
      label: "Read paper PDF",
      href: "/portfolio/research/wrist-fall-detection.pdf",
    },
  },
  {
    id: "depth-completion",
    navTitle: "JetODE",
    area: "research",
    category: "Computer vision",
    kind: "Research manuscript",
    title: "Depth Completion · JetODE",
    summary: "Dense depth from RGB and sparse LiDAR. JetODE evolves local quadratic depth surfaces and runs in 46.45 ms on a Jetson Orin NX in its Small configuration.",
    tags: ["Depth completion", "Neural ODE", "KITTI", "TensorRT"],
    thumbnail: "/portfolio/research/jetode/preview.webp",
    paper: "jetode",
  },
  {
    id: "mri-segmentation-diffusion",
    navTitle: "MRI Segmentation & Diffusion",
    area: "research",
    category: "Medical imaging",
    kind: "Research direction",
    title: "MRI Segmentation & Diffusion",
    summary: "Research direction in MRI segmentation and diffusion modeling.",
    tags: ["MRI", "Segmentation", "Diffusion"],
    thumbnail: "/portfolio/research/mri-segmentation.svg",
  },
];

export function editorialHref(entry: EditorialEntry) {
  return `/${entry.area}/${entry.id}`;
}
