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
        "Research focus: efficient perception on edge hardware. His two research studies "
        "recover 3D geometry from sparse sensing and infer falls from wrist motion. "
        "He also builds AI agents and embedded systems. Open to opportunities. "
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
        "Second place at the OpenAI/Sea Codex Hackathon Vietnam edition. "
        "A later Vision demo compares RGB, relative RT-MonoDepth-S depth and SegFormer-B0 "
        "semantic masks at eight Seoul camera positions. It leaves the GLB unchanged. "
        "The living room example (tour_vision) labels wall 50.4%, window 12.7%, sofa 11%. "
        "Depth Anything, segmentation and 3D Gaussian Splatting were separate prototypes.",
    ),
    "pillars": Source(
        "PILLARS",
        "/work/pillars",
        "PILLARS is a Parkinson’s AIoT project, first runner-up among 687 teams at "
        "FPT Software / Silicon Labs IoT Challenge 2026. The sensing pipeline uses "
        "2.18 million time steps with subject-independent evaluation. Wrist and ankle "
        "IMUs at 25 Hz use windows of 2.56 s with 0.64 s stride. LightGBM "
        "and TreeSHAP reduce 1,122 features to 256. The freezing-of-gait model "
        "(FoG) is a 30K-parameter DS-TCN with 293K MACs; FoG evaluation achieved "
        "97.15% PR-AUC and 90.49% F1. Ten windows and dilations 1,2,4. Four-class fall "
        "macro-F1 87.46%. Separate TENet12 audio model (help/good/cough/unknown). "
        "INT8 storage down 58.63% vs FP32, accelerator offload on EFR32xG26 reduced "
        "latency by 18.89% vs INT8 CPU. BLE to Raspberry Pi, permission-scoped "
        "LangGraph reports for patients and caregivers. Portfolio results are research "
        "and competition evidence, not clinical claims.",
    ),
    "minute": Source(
        "Minute",
        "/work/vnpt-meetmate",
        "Minute is an agentic RAG workspace for meetings in BFSI. It integrates "
        "VNPT GoMeet ASR, event-driven REST/WebSockets, FastAPI, PostgreSQL with "
        "pgvector, Docker and private VNPT Cloud deployment. LangGraph handles pre-meeting "
        "ingestion, live cited Q&A with document and meeting permissions, then versioned "
        "minutes. GoMeet streams 16 kHz mono PCM. Phuoc led the team. "
        "Top 3 among 200+ teams at VNPT AI Hackathon 2025.",
    ),
    "scent": Source(
        "S.C.E.N.T.",
        "/work/fpt-iot",
        "S.C.E.N.T. is an Edge AIoT project for perfume recommendations, inventory "
        "and bottle drop/breakage detection. The team collected over 5,000 interactions "
        "across 50+ SKUs. spaCy NER (92.38% entity F1), contrastive MLP (260 inputs, "
        "64-dimensional embeddings), cosine ranking on EFR32xG24 in INT8. Separate "
        "spectrogram CNN on xG26, ~4,500 drop clips plus background sounds. Raspberry Pi "
        "Linux gateway runs Flask, Redis and Thread. First runner-up "
        "among 140 teams at the 2025 FPT IoT Challenge.",
    ),
    "wrist-fall": Source(
        "Wrist-based fall detection paper",
        "/research/wrist-fall",
        "Explainable Compact Neural Network for Wrist-Based Fall Detection and Direction "
        "Recognition Using XAI-Guided Feature Pruning. Dang Nhu Phuoc (first author) "
        "and Loi Nguyen Khanh, accepted at CSoNet 2026 / Springer LNCS. BITS and WEDA "
        "wrist IMU, 5,008 four-second windows. Five subject-disjoint folds per dataset. "
        "Integrated Gradients, Gradient × Input and "
        "Permutation Loss Delta select 256 from 561 IMU features. The two-head MLP "
        "has 6,653 parameters. 95.89% mean fall recall. Gated three-direction macro-F1 "
        "rose from 0.7669 to 0.8179. PDF linked on the research page. "
        "The FoG metrics from PILLARS do not describe this paper.",
    ),
    "depth": Source(
        "JetODE · Depth completion",
        "/research/depth-completion",
        "JetODE: Efficient Depth Completion via Surface Jet Evolution. First author Dang "
        "Nhu Phuoc, research manuscript, no confirmed acceptance or publication. PyTorch, "
        "EfficientViT and a neural ODE turn RGB and sparse LiDAR into dense metric depth. "
        "Second-order surface jets evolve on a stride-four grid with four neural field "
        "evaluations. JetODE-Small achieves 776.60 mm RMSE on KITTI validation and 46.45 ms "
        "median GPU-to-GPU latency at batch one on a Jetson Orin NX using mixed-precision "
        "TensorRT with CUDA Graphs. JetODE-Medium: 733.18 mm KITTI test RMSE. "
        "No paper download is linked. The article includes an interactive pipeline link.",
    ),
    "greenflow": Source(
        "GreenFlow",
        "/work/greenflow",
        "Digital twin for HVAC control, LightGBM forecasts, LangGraph approval and "
        "EnergyPlus simulation. Over 61 simulated days, energy use fell 8.82% and peak "
        "demand 8.88%. Top 30 of 500 at the Asian Hackathon for Green Future 2026.",
    ),
    "aiming": Source(
        "AIMING",
        "/work/aiming",
        "Fruit inspection using RGB MobileNetV3 with four heads and separate near-infrared "
        "MLP. Fruit recognition 91%, ripeness 88%, external defect accuracy 85%. "
        "Keras to ONNX to OpenVINO, up to 3x inference speedup on Intel.",
    ),
    "savina": Source(
        "SAVINA",
        "/work/savina",
        "HumanLog 2025 humanitarian logistics. RFID inventory, ESP32-CAM and drone "
        "video with YOLO alerts for restricted zones. MQTT dashboard and K-means pilot.",
    ),
    "xlstm": Source(
        "xLSTM ranking",
        "/work/xlstm-ranking",
        "HCMUT stock ranking course project. Chronological splits for five-session "
        "Vietnamese stock selection. Hybrid xLSTM mean daily Pearson IC 0.0904 and "
        "rank IC 0.0852 across 29,535 held-out stock-date rows.",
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
