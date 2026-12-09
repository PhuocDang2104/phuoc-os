"""Published portfolio facts, with links resolved by the server for Milo."""

from dataclasses import dataclass


@dataclass(frozen=True)
class Source:
    label: str
    href: str
    facts: str


SOURCES = {
    "profile": Source(
        "Profile & contact",
        "/",
        "Dang Nhu Phuoc is an AI & Embedded Engineer based in Ho Chi Minh City, Vietnam. "
        "Focus: Edge AI, computer vision and embedded systems. Open to opportunities. "
        "Public email: phuoc.dang2104@gmail.com. "
        "GitHub account: PhuocDang2104. LinkedIn profile: dangnhuphuoc.",
    ),
    "resume": Source(
        "Résumé",
        "/resume.pdf",
        "Electrical & Electronic Engineering at Ho Chi Minh City University of Technology "
        "(HCMUT), 2023–2027. Most recent semester GPA: 3.0/4.0. "
        "IELTS Academic overall band 6.5 in April 2023. "
        "2025 embedded engineering internship at FPT Software. 2026 research assistant "
        "at MLIoT Lab and ML/DL AI engineering internship at FPT Software.",
    ),
    "estagent": Source(
        "Estagent",
        "/work/estagent",
        "Phuoc led Estagent, a pipeline for narrated 3D property tours. Checkpointed "
        "LangGraph uses an OpenAI vision-language model, panorama observations, camera "
        "poses and optional floor plans. Layout and narration have separate human "
        "review gates. Blender builds a textured GLB; edited stages reuse approved "
        "artifacts. The recorded run used 3 real panoramas, identified 18 fixtures and "
        "produced 4 narration clips totaling 50.85 seconds. The Seoul GLB shrank from "
        "115.27 MB to 30.73 MB (73.3%) with 1,686,672 triangles preserved. "
        "Second place at the OpenAI/Sea Codex Hackathon Vietnam edition.",
    ),
    "pillars": Source(
        "PILLARS",
        "/work/pillars",
        "PILLARS is a Parkinson’s AIoT project, first runner-up among 687 teams at "
        "FPT Software / Silicon Labs IoT Challenge 2026. The sensing pipeline uses "
        "2.18 million sensor samples with subject-independent evaluation. LightGBM "
        "and TreeSHAP reduce 1,122 features to 256. The freezing-of-gait model "
        "(FoG) is a 30K-parameter DS-TCN with 293K MACs; FoG evaluation achieved "
        "97.15% PR-AUC and 90.49% F1. Fall direction and voice are separate model "
        "paths. INT8 deployment on Silicon Labs MCUs reduced model storage by "
        "58.63% and inference latency by 18.89%. Portfolio results are research "
        "and competition evidence, not clinical claims.",
    ),
    "minute": Source(
        "Minute",
        "/work/vnpt-meetmate",
        "Minute is an agentic RAG workspace for meetings in BFSI. It integrates "
        "VNPT GoMeet ASR, event-driven REST/WebSockets, FastAPI, PostgreSQL with "
        "pgvector, Docker and private VNPT Cloud deployment. Phuoc led the team. "
        "Top 3 among 200+ teams at VNPT AI Hackathon 2025.",
    ),
    "scent": Source(
        "S.C.E.N.T.",
        "/work/fpt-iot",
        "S.C.E.N.T. is an Edge AIoT project for perfume recommendations, inventory "
        "and bottle drop/breakage detection. The team collected over 5,000 interactions "
        "across 50+ SKUs. spaCy NER supports recommendations. The case study describes "
        "embedding-based ranking and a separate audio classifier. The system uses "
        "Silicon Labs devices and a Raspberry Pi Linux gateway. First runner-up "
        "among 140 teams at the 2025 FPT IoT Challenge.",
    ),
    "wrist-fall": Source(
        "Wrist-based fall detection paper",
        "/research/wrist-fall",
        "Explainable wrist-based detection and three-direction recognition on BITS "
        "and WEDA, accepted for CSoNet 2026 / Springer LNCS. Subject-disjoint "
        "evaluation on 10 outer folds. Integrated Gradients, Gradient × Input and "
        "Permutation Loss Delta select 256 from 561 IMU features. The two-head MLP "
        "has 6,653 parameters. The supplied paper PDF is linked on the project page. "
        "The FoG metrics from PILLARS do not describe this paper.",
    ),
    "depth": Source(
        "JetODE · Depth completion",
        "/research/depth-completion",
        "Research manuscript on dense metric depth completion from RGB and sparse LiDAR. "
        "JetODE evolves second-order surface jets on a stride-four grid with four neural field "
        "evaluations. JetODE-Small achieves 776.60 mm RMSE on KITTI validation and 46.45 ms "
        "median GPU-to-GPU latency at batch one on a Jetson Orin NX using mixed-precision "
        "TensorRT with CUDA Graphs.",
    ),
    "mri": Source(
        "MRI segmentation & diffusion",
        "/research/mri-segmentation-diffusion",
        "Ongoing MRI segmentation and diffusion research direction. The portfolio "
        "does not document a final dataset, evaluation or publication yet.",
    ),
    "awards": Source(
        "Awards archive",
        "/awards",
        "2026 FPT IoT Challenge first runner-up (2nd of 687); 2026 OpenAI Codex "
        "Hackathon second place (2nd of 400, Vietnam edition); 2026 Vietnam Olympiad "
        "in AI first at HCMUT and third in the Southern Region; 2025 VNPT AI Hackathon "
        "Top 3 of 200+; 2025 FPT IoT Challenge Top 2 of 140; 2025 Intel AI Global "
        "Impact Festival recognition; 2025 HumanLog third of 165. The Codex award "
        "image lists USD 15,000 worth of OpenAI API credits, not a cash prize.",
    ),
    "workspace": Source(
        "PHUOC.OS workspace",
        "/#overview",
        "PHUOC.OS uses a simulated interactive city to demonstrate perception "
        "concepts. Research Area videos include examples with third-party source "
        "credits. NAV.AI runs a small handwritten-digit ONNX model in the browser "
        "to open portfolio sections. Use the command palette to find Draw to navigate.",
    ),
}

PORTFOLIO_CONTEXT = "\n".join(
    f"[{source_id}] {source.facts}" for source_id, source in SOURCES.items()
)
