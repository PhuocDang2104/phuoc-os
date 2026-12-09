// Certificate images migrated from the owner's previous portfolio.
// Native image dimensions control the wall frame and inspector; no crop or aspect ratio is imposed.
export type AwardItem = {
  id: string;
  label: string;
  category: string;
  src: string | null;
  place?: string;
  evidence?: string;
  pdf?: string;
  photo?: boolean;
};
const labAnnouncements = "https://vn.linkedin.com/company/mliotlab";
export const awards: AwardItem[] = [
  {
    id: "olympiad-2026",
    label: "Vietnam Olympiad in Artificial Intelligence 2026",
    category: "2026 / 1st at HCMUT · 3rd in Southern Region",
    place: "3rd",
    src: "/portfolio/awards/olympiad-ai-2026.jpg",
    evidence: labAnnouncements,
  },
  {
    id: "fpt-2026",
    label: "FPT IoT Challenge 2026",
    category: "2026 / 2nd of 687 teams · Global",
    src: "/portfolio/awards/fpt-iot-challenge-2026.webp",
    pdf: "/portfolio/awards/fpt-iot-challenge-2026.pdf",
    place: "2nd",
    evidence: "https://github.com/baotrq/pillars-showcase",
  },
  {
    id: "codex-2026",
    label: "OpenAI Codex Hackathon 2026",
    category: "2026 / 2nd of 400 teams · Vietnam edition",
    place: "2nd",
    src: "/portfolio/awards/codex-1st-runnerup.png",
    evidence: "https://github.com/PhuocDang2104/MLIoT_Estagent_Codex",
  },
  {
    id: "vnpt-2025",
    label: "VNPT AI Hackathon",
    category: "2025 / Top 3 of 200+ · Nationwide",
    src: "/portfolio/awards/vnpt-cert.png",
  },
  {
    id: "fpt-2025",
    label: "FPT IoT Challenge",
    category: "2025 / Top 2 of 140 · Nationwide",
    src: "/portfolio/awards/fsoft-certi.jpg",
  },
  {
    id: "intel-2025",
    label: "Intel AI Global Impact Festival",
    category: "2025 / Innovation & AI Impact Recognition",
    src: "/portfolio/awards/intel-certi.png",
    pdf: "/portfolio/awards/intel-certi.pdf",
  },
  {
    id: "humanlog-2025",
    label: "HumanLog Hackathon",
    category: "2025 / 3rd of 165 teams · National",
    src: "/portfolio/awards/klu-certi.jpg",
  },
];

// Prioritize original certificates and include the two global competition results on Home.
const exhibitOrder = [
  "vnpt-2025",
  "fpt-2025",
  "olympiad-2026",
  "humanlog-2025",
  "fpt-2026",
  "codex-2026",
];
export const achievementExhibits = exhibitOrder.map((id) =>
  awards.find((award) => award.id === id)!,
);
