import type { AppId } from "./portfolio";

// One gallery item per CV project or selected research direction; SVGs are temporary illustrations.
export type GalleryItem = {
  id: string;
  title: string;
  category: string;
  art: "digit" | "field" | "chip" | "vision" | "notes" | "core" | "workspace";
  src?: string;
  action: { app: AppId } | { scene: true } | { href: string };
};
export const galleryItems: GalleryItem[] = [
  {
    id: "estagent",
    title: "Estagent · 3D Property Tours",
    category: "PROJECT / 2026",
    art: "vision",
    src: "/portfolio/projects/estagent.png",
    action: { href: "/work/estagent" },
  },
  {
    id: "vnpt-meetmate",
    title: "Minute · Agentic AI",
    category: "PROJECT / 2025",
    art: "chip",
    src: "/portfolio/projects/vnpt-ai-banner.png",
    action: {
      href: "/work/vnpt-meetmate",
    },
  },
  {
    id: "fpt-iot",
    title: "S.C.E.N.T · Edge AIoT",
    category: "PROJECT / 2025",
    art: "chip",
    src: "/portfolio/projects/iot_challenge_banner.png",
    action: {
      href: "/work/fpt-iot",
    },
  },
  {
    id: "pillars",
    title: "PILLARS · Remote Supervision",
    category: "PROJECT / 2026",
    art: "chip",
    src: "/portfolio/projects/pillars.svg",
    action: {
      href: "/work/pillars",
    },
  },
  {
    id: "greenflow",
    title: "GreenFlow · Digital Twin",
    category: "PROJECT / 2026",
    art: "chip",
    src: "/portfolio/projects/evidence/greenflow-3d.webp",
    action: {
      href: "/work/greenflow",
    },
  },
  {
    id: "aiming",
    title: "AIMING · Agricultural Vision",
    category: "PROJECT / 2025",
    art: "chip",
    src: "/portfolio/projects/intel_ai_banner.png",
    action: {
      href: "/work/aiming",
    },
  },
  {
    id: "savina",
    title: "SAVINA · HumanLog",
    category: "PROJECT / 2025",
    art: "chip",
    src: "/portfolio/projects/humanlog2025_banner.png",
    action: {
      href: "/work/savina",
    },
  },
  {
    id: "xlstm-ranking",
    title: "xLSTM · Stock Selection",
    category: "COURSE PROJECT",
    art: "chip",
    src: "/portfolio/projects/evidence/xlstm-stability.webp",
    action: {
      href: "/work/xlstm-ranking",
    },
  },
  {
    id: "wrist-fall",
    title: "Wrist Fall Detection",
    category: "ACCEPTED PAPER / CSoNet 2026",
    art: "vision",
    src: "/portfolio/research/wrist-fall-overview.png",
    action: {
      href: "/research/wrist-fall",
    },
  },
  {
    id: "depth-completion",
    title: "Depth Completion · JetODE",
    category: "RESEARCH MANUSCRIPT",
    art: "vision",
    src: "/portfolio/research/jetode/preview.webp",
    action: {
      href: "/research/depth-completion",
    },
  },
  {
    id: "mri-segmentation-diffusion",
    title: "MRI Segmentation & Diffusion",
    category: "RESEARCH DIRECTION",
    art: "vision",
    src: "/portfolio/research/mri-segmentation.svg",
    action: {
      href: "/research/mri-segmentation-diffusion",
    },
  },
];
