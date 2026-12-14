import type { ArticleFigure, WorkId } from "./editorial";

export type ProjectChart = {
  title: string;
  scale?: number;
  suffix?: string;
  note: string;
  points: { label: string; value: number; highlight?: boolean }[];
};

type CaseStudy = {
  achievement: string;
  video?: { src: string; poster: string; width: number; height: number; caption: string };
  problem: string;
  approach: string;
  method: [heading: string, text: string, figure?: ArticleFigure][];
  pipeline?: string[];
  figure: ArticleFigure;
  methodFigure?: ArticleFigure;
  secondaryFigure?: ArticleFigure;
  eventPhotos?: ArticleFigure[];
  results: string[];
  chart?: ProjectChart;
  links: { label: string; href: string }[];
};

const evidence = "/portfolio/projects/evidence";
const git = "https://github.com/PhuocDang2104";
const estagent = `${git}/MLIoT_Estagent_Codex`;
const minute = `${git}/minute-lpbank-vnpt`;
const portfolio = `${git}/Phuoc_Portfolio_Official/blob/main`;
const stock = `${git}/hcmut-vn-stock-prediction`;
const stockReport = `${stock}/blob/main/outputs/reports/final_top5_model_suite/top5_model_suite_report.md`;
const pillars = "https://github.com/baotrq/pillars-showcase";
const greenflow = `${git}/green-flow-agentic-building-energy-control`;

export const caseStudies: Record<WorkId, CaseStudy> = {
  estagent: {
    video: {
      src: "/portfolio/projects/estagent/estagent-demo.mp4", poster: "/portfolio/projects/estagent/estagent-demo.jpg",
      width: 1920, height: 1080,
      caption: "Estagent Studio turns property photos into a floor plan, a guided 3D tour and a space visitors can explore by voice.",
    },
    achievement: "First runner-up · 2nd of 400 teams at the OpenAI Codex Hackathon, Vietnam edition",
    problem: "Listing photos leave visitors to infer how rooms connect, where the camera stood and what is visible from each viewpoint. Reconstructing and narrating a tour by hand takes another editing pass for every room.",
    approach: "Turn panoramas and an optional floor plan into a draft layout. Let the creator review the geometry and narration before publishing the tour.",
    method: [
      ["Panoramas to a spatial plan", "An OpenAI vision-language model identifies walls, openings and fixtures in up to 12 panoramas. The spatial planner uses those observations, available camera poses and an optional reference floor plan to propose room outlines and camera headings for review."],
      ["Checkpointed review and 3D export", "LangGraph saves its state in SQLite. Approving the layout triggers Blender and textured GLB export. A separate narration review gates speech synthesis. A script-only edit can reuse the approved geometry, image analysis and unchanged audio."],
      ["Tour delivery and voice navigation", "Three.js presents the model and links the viewpoints to the original panoramas. Voice Q&A in English and Vietnamese uses approved room descriptions, and room-change requests are checked against published checkpoints. Private MinIO stores and deduplicates the media assets."],
    ],
    pipeline: ["Panoramas", "Scene plan", "Layout review", "Blender GLB", "Narration review", "Published tour"],
    figure: {
      src: `${evidence}/estagent-seoul.webp`,
      width: 1078, height: 691,
      alt: "Estagent demo landing page showing the Seoul apartment as a 3D dollhouse",
      caption: "The Seoul apartment demo, captured from the deployed viewer’s landing page.",
      source: `${estagent}/blob/main/deploy/evidence/seoul-media/landing.png`,
    },
    methodFigure: {
      src: `${evidence}/estagent-graph.webp`, width: 1740, height: 979,
      alt: "Tour-generation LangGraph workflow showing spatial planning, layout approval and publication stages",
      caption: "The Studio separates spatial planning, 3D generation and narration review into resumable stages.",
      source: `${estagent}/blob/main/web/assets/architecture/tour-generation.png`,
    },
    secondaryFigure: {
      src: `${evidence}/estagent-tour.webp`,
      width: 390, height: 844,
      alt: "Seoul apartment panorama and viewpoint controls on mobile",
      caption: "The mobile viewer can switch among the panorama, dollhouse, floor plan and video.",
      source: `${estagent}/blob/main/deploy/evidence/seoul-media/mobile-panorama.png`,
    },
    results: [
      "A separate end-to-end Studio run used three real ZInD panoramas and a reference floor plan. It preserved three camera poses, recorded 18 observed fixtures and generated four clips totaling 50.85 seconds.",
      "The Seoul demo GLB shrank by 73.3%, from 115.27 MB to 30.73 MB. The optimized file kept 111 meshes, 27 embedded images and 1,686,672 triangles.",
    ],
    chart: {
      title: "Seoul demo GLB size",
      suffix: " MB",
      note: "The same Seoul scene before and after web optimization.",
      points: [{ label: "Original GLB", value: 115.27 }, { label: "Web GLB", value: 30.73, highlight: true }],
    },
    links: [
      { label: "Seoul tour", href: "https://estagent.duckdns.org/demos/seoul-apartment" },
      { label: "Vision demo", href: "https://estagent.duckdns.org/vision/?camera=2" },
      { label: "GitHub", href: estagent },
      { label: "RT-MonoDepth-S indoor weights", href: "https://github.com/whothemann/cyclops-vision-depth" },
      { label: "SegFormer-B0", href: "https://huggingface.co/Xenova/segformer-b0-finetuned-ade-512-512" },
      { label: "Seoul demo release notes", href: `${estagent}/blob/main/docs/STUDIO-SEOUL-RELEASE.md` },
      { label: "Studio evaluation", href: `${estagent}/blob/main/tests/ai/evidence/local-live/RESULTS.md` },
    ],
  },
  "vnpt-meetmate": {
    video: {
      src: "/portfolio/projects/minute/stanford-study.mp4", poster: "/portfolio/projects/minute/stanford-study.jpg",
      width: 1440, height: 900,
      caption: "A live Minute study session. Follow the Stanford CS231n transcript, then ask the tutor how AlexNet’s first convolution produces a 55 × 55 × 96 output.",
    },
    achievement: "Second runner-up · Top 3 of 200+ teams at the VNPT AI Hackathon",
    problem: "Meeting conversations, transcripts and company documents live in different places. A useful assistant needs to answer during a call while keeping material scoped to the right meeting and people.",
    approach: "Use a shared workflow before, during and after the meeting. Stream the transcript from VNPT GoMeet and retrieve only sources the participant is allowed to see.",
    method: [
      ["Live transcript transport", "The GoMeet integration starts a meeting session through REST and streams 16 kHz mono PCM over WebSockets. Interim transcript events update the live view. Final segments carry the text into the meeting timeline and Q&A context."],
      ["Scoped retrieval and citations", "LangGraph separates pre-meeting ingestion, live Q&A and post-meeting drafting. PostgreSQL and pgvector hold embeddings and scope metadata. Retrieval checks the meeting and document permissions, and cited answers draw on the returned evidence."],
      ["Post-meeting review and cloud deployment", "The post-meeting workflow versions the draft minutes before review and export. Batch ASR handles uploaded recordings in a separate Docker service. FastAPI, PostgreSQL and the service containers run on a private VNPT Cloud VM."],
    ],
    pipeline: ["GoMeet audio", "Streaming ASR", "Scoped retrieval", "Live Q&A", "Reviewed minutes"],
    figure: {
      src: `${evidence}/minute-architecture.webp`,
      width: 1700, height: 956,
      alt: "Minute system layers for the app, stream transport, data, AI services and cloud deployment",
      caption: "System architecture from the LPBank prototype repository.",
      source: `${minute}/blob/main/docs/architecture/assets/system-architecture-4-layers.png`,
    },
    methodFigure: {
      src: `${evidence}/minute-saar.webp`, width: 911, height: 1059,
      alt: "Minute diagram of stage-aware routing, compliance checks and corrective retrieval",
      caption: "Minute’s retrieval design routes by meeting phase and applies document scope and review rules.",
      source: `${minute}/blob/main/docs/architecture/assets/saar-architecture.png`,
    },
    results: [
      "The batch ASR service was tuned from four CPU cores to one for constrained cloud instances. In the project benchmark, that reduced CPU allocation by 75% with about three additional seconds of processing latency.",
      "The team delivered the prototype on a private VNPT Cloud VM with FastAPI, PostgreSQL/pgvector and Docker.",
    ],
    chart: {
      title: "Batch transcription CPU allocation",
      suffix: " cores",
      note: "Same service before and after tuning. The one-core setting adds about three seconds in the reported benchmark.",
      points: [{ label: "Original", value: 4 }, { label: "Tuned", value: 1, highlight: true }],
    },
    links: [
      { label: "GitHub", href: minute },
      { label: "Open Stanford CS231N study workspace", href: "https://minute-lpbank-vnpt.vercel.app/#/app/study" },
      { label: "Retrieval design", href: `${minute}/blob/main/docs/architecture/RAG_SYSTEM.md` },
    ],
  },
  "fpt-iot": {
    achievement: "First runner-up · 2nd of 140 teams at the FPT Software and Silicon Labs IoT Challenge",
    problem: "With dozens of fragrances on a shelf, shoppers need a way to narrow the selection. Store staff also need to distinguish a routine pickup from a bottle drop.",
    approach: "Run recommendation and acoustic event detection locally. Keep the customer interface and sensor network on a Raspberry Pi 4 gateway.",
    method: [
      ["Preference extraction and ranking", "The team labeled 5,000+ interactions across 50+ SKUs. A spaCy named-entity model extracts eight preference types, including scent notes and budget. A contrastive MLP maps 260 input features to a 64-dimensional embedding. The INT8 model on EFR32xG24 ranks fragrances by cosine similarity."],
      ["Acoustic detection", "About 4,500 bottle-drop recordings and background sounds train a spectrogram CNN. The separate detector runs with TensorFlow Lite Micro on EFR32xG26 under Micrium OS."],
      ["Linux gateway and shelf events", "A Raspberry Pi runs Flask and Redis. An EFR32MG21 radio provides the Thread link to shelf nodes. UART carries preference vectors and the gateway matches suggestions to physical product pickups."],
    ],
    pipeline: ["Shopper request", "Preference entities", "Embedding", "Cosine rank", "Shelf pickup event"],
    figure: {
      src: `${evidence}/scent-finals.webp`,
      width: 1700, height: 1133,
      alt: "S.C.E.N.T. team presenting the shelf and system diagrams to IoT Challenge judges",
      caption: "Presenting the system at the FPT IoT Challenge final.",
      source: `${portfolio}/public/images/iot_challenge/3.png`,
    },
    methodFigure: {
      src: `${evidence}/scent-rank.webp`, width: 1080, height: 1080,
      alt: "Silicon Labs EFR32xG24 board used for on-device perfume ranking",
      caption: "The EFR32xG24 hosts the ranking model. The acoustic detector runs on its own MCU.",
      source: `${portfolio}/public/images/iot_challenge/suggestion_AI.png`,
    },
    secondaryFigure: {
      src: `${evidence}/scent-gateway.webp`,
      width: 1080, height: 1080,
      alt: "Raspberry Pi and Silicon Labs radio stick used by the shelf gateway",
      caption: "The Raspberry Pi 4 and EFR32MG21 radio form the local Thread border router.",
      source: `${portfolio}/public/images/iot_challenge/rp4_mg21.png`,
    },
    results: [
      "The preference extractor reached 92.38% entity F1 in the project evaluation. The end-to-end prototype ran recommendation and acoustic inference on separate Silicon Labs devices and connected to the shelf via the Linux gateway.",
    ],
    chart: {
      title: "Recommendation representation",
      note: "Input features and embedding dimensions in the contrastive ranking model.",
      points: [{ label: "Preference features", value: 260 }, { label: "Embedding dimensions", value: 64, highlight: true }],
    },
    links: [
      { label: "Raspberry Pi gateway", href: `${git}/raspi4-edgelectronix` },
      { label: "Original project materials", href: `${portfolio}/app/iot_challenge_product/page.js` },
    ],
  },
  pillars: {
    video: {
      src: "/portfolio/projects/pillars/iot-challenge-2026.mp4", poster: "/portfolio/projects/pillars/iot-challenge-2026.jpg",
      width: 1226, height: 720,
      caption: "The Edgelectronix team demonstrates the ankle and wrist wearables, medication station and caregiver dashboard for the 2026 IoT Challenge.",
    },
    achievement: "First runner-up · 2nd of 687 teams at the 2026 FPT Software and Silicon Labs IoT Challenge",
    problem: "Brief motion events between appointments can be hard to reconstruct from memory. A home monitoring prototype needs to capture motion on constrained hardware and make event history available to patients and authorized caregivers.",
    approach: "Combine wrist and ankle IMUs, run compact detectors on the wearable, and route event summaries through a Raspberry Pi station to the caregiver app.",
    method: [
      ["Multi-sensor windows and feature selection", "The dataset includes 2.18 million fall and daily-activity time steps. Wrist and ankle IMUs synchronize at 25 Hz. Every 2.56-second window advances by 0.64 seconds and yields 1,122 features. LightGBM and TreeSHAP select 256 features in a fixed order shared by training and firmware."],
      ["Temporal model and wrist firmware", "The DS-TCN receives ten windows and uses depthwise temporal blocks with dilations of 1, 2 and 4. Separate heads score freezing of gait and four-class fall direction. TensorFlow Lite Micro dispatches supported INT8 kernels to the EFR32xG26 Matrix Vector Processor. The wrist can issue an alert when disconnected.", {
        src: `${evidence}/pillars-ds-tcn.webp`, width: 1600, height: 900,
        alt: "DS-TCN processes ten Shared-256 windows through three dilated temporal blocks, then splits into fall-direction and freezing-of-gait heads",
        caption: "Motion model on wrist MCU A. The softmax head distinguishes no fall, forward, backward and lateral falls. A separate sigmoid scores freezing of gait.",
        source: `${pillars}/blob/465c6d9f866e5ede32b39f0648963f99e4f204e8/assets/slide-dstcn.jpg`,
      }],
      ["Keyword and cough recognition", "A separate INT8 TENet12 runs on the microphone MCU. Its convolutional stem and three residual stages classify a spectrogram as help, good, cough or unknown. A spoken help triggers an SOS event.", {
        src: `${evidence}/pillars-tenet12.webp`, width: 1600, height: 841,
        alt: "TENet12 audio classifier with spectrogram input, residual depthwise convolutions and four output classes",
        caption: "Audio model on wrist MCU B. The keyword and cough classifier runs independently of the motion model.",
        source: `${pillars}/blob/465c6d9f866e5ede32b39f0648963f99e4f204e8/assets/slide-tenet.jpg`,
      }],
      ["Events and caregiver access", "A second wrist MCU relays compact events over BLE to the Raspberry Pi station. The station records events locally before cloud sync. The caregiver app and LangGraph assistant query patient reports and histories according to the viewer’s access permissions."],
    ],
    pipeline: ["Wrist and ankle IMUs", "Feature extraction", "INT8 detectors", "Pi station", "Patient and caregiver views"],
    figure: {
      src: `${evidence}/pillars-training.webp`,
      width: 1600, height: 900,
      alt: "Training diagram from wrist and ankle inputs through Shared-256 features to the DS-TCN detection heads",
      caption: "Training and firmware share the same ordering of the 256 selected features.",
      source: `${pillars}/blob/main/assets/slide-training.jpg`,
    },
    secondaryFigure: {
      src: `${evidence}/pillars-station.webp`,
      width: 1280, height: 960,
      alt: "PILLARS home station at the Grand Final, showing the blue two-layer dispenser and kiosk",
      caption: "P-Station hardware at the competition final.",
      source: `${pillars}/blob/main/assets/hero.jpg`,
    },
    eventPhotos: [
      {
        src: `${evidence}/pillars-presenters.webp`, width: 1080, height: 1080,
        alt: "Two PILLARS team members speaking at the 2026 IoT Challenge",
        caption: "PILLARS presenters at the Grand Final.",
      },
      {
        src: `${evidence}/pillars-presentation.webp`, width: 1600, height: 1066,
        alt: "Audience watching the PILLARS presentation",
        caption: "Presenting the wearable sensing system to the judges.",
      },
      {
        src: `${evidence}/pillars-award-team.webp`, width: 1600, height: 1056,
        alt: "PILLARS team with their first runner-up award certificates",
        caption: "The team receiving first runner-up at the 2026 IoT Challenge.",
      },
      {
        src: `${evidence}/pillars-award-stage.webp`, width: 1600, height: 1066,
        alt: "Wide view of the first runner-up ceremony on stage",
        caption: "Award ceremony at the Grand Final.",
      },
    ],
    results: [
      "On subject-disjoint test data, freezing-of-gait recognition reached 97.15% PR-AUC and 90.49% F1. Four-class fall recognition reached 87.46% macro-F1.",
      "INT8 weights used 58.63% less storage than FP32. In a 100-run on-device check with the same INT8 model, partial accelerator offload reduced inference latency by 18.89%.",
    ],
    chart: {
      title: "EFR32xG26 inference latency",
      suffix: " ms",
      note: "100 runs of the same INT8 model. Supported kernels are offloaded to the Matrix Vector Processor.",
      points: [
        { label: "CPU only", value: 236.3 },
        { label: "Partial offload", value: 191.6, highlight: true },
      ],
    },
    links: [
      { label: "Project showcase", href: pillars },
      { label: "Caregiver app", href: "https://icc26-pillars.vercel.app/" },
    ],
  },
  greenflow: {
    achievement: "Top 30 of 500 teams at the Asian Hackathon for Green Future 2026",
    problem: "Building operators must balance energy and peak load against occupant comfort. The effect of changing one zone’s schedule or setpoint depends on weather, occupancy and how that zone connects to the rest of the building.",
    approach: "Connect an IFC-based digital twin to forecasting and simulation. Compare actions with a baseline, show the trade-offs by zone and send decisions that require review to an operator.",
    method: [
      ["Building context and telemetry", "IFC geometry is extracted into a browser-viewable 3D model. Stable entity keys link each space and device to zone telemetry and equipment relationships in PostgreSQL. The geometry stays static as measurements and control proposals update."],
      ["Forecasting and candidate scoring", "The EnergyPlus dataset contains 901,824 zone-level records from 308 zones at 30-minute intervals. LightGBM models estimate cooling demand and temperature for candidate actions. The forecast brings together occupancy and weather profiles, while EnergyPlus is used for validation of dynamic effects such as pre-cooling."],
      ["Policy-aware control and approval", "LangGraph reads the building state, estimates near-term demand, proposes bounded actions and compares them against the baseline. The policy stage decides whether a proposal can proceed or requires approval. The system records each decision, reason and simulation output for review."],
    ],
    pipeline: ["Building model and telemetry", "Demand forecast", "Candidate controls", "Simulation", "Approval"],
    figure: {
      src: `${evidence}/greenflow-3d.webp`, width: 1024, height: 768,
      alt: "GreenFlow digital twin with a cutaway view of building zones and HVAC infrastructure",
      caption: "The 3D viewer connects building geometry with operational data at zone level.",
      source: `${greenflow}/blob/main/web/public/assets/charts/digital_3d.png`,
    },
    methodFigure: {
      src: `${evidence}/greenflow-langgraph.webp`, width: 1740, height: 999,
      alt: "GreenFlow LangGraph diagram with building context, simulation and the control approval workflow",
      caption: "The orchestration separates candidate generation, simulation and approval.",
      source: `${greenflow}/blob/main/web/public/assets/charts/LangGraph%20Diagram.png`,
    },
    results: [
      "In the project’s 61-day replay, GreenFlow used 30,913 kWh less energy (8.82%) and reduced peak demand by 8.88% against the simulated baseline. The replay reported zero comfort or policy violations.",
      "The replay covers March and April 2024. Its results describe the modeled building under that period’s inputs and constraints.",
    ],
    chart: {
      title: "Change against the simulated baseline", suffix: "%",
      note: "Percentage reductions in the 61-day control replay.",
      points: [{ label: "Energy use", value: 8.82, highlight: true }, { label: "Peak demand", value: 8.88 }],
    },
    secondaryFigure: {
      src: `${evidence}/greenflow-ctrl.webp`, width: 1700, height: 850,
      alt: "GreenFlow control view plotting a baseline, proposed setpoints and comfort conditions over time",
      caption: "A prototype control view compares baseline conditions with a candidate schedule and comfort band.",
      source: `${greenflow}/blob/main/web/public/assets/charts/Control%20diagram.png`,
    },
    links: [
      { label: "GitHub", href: greenflow },
      { label: "Forecasting and surrogate models", href: `${greenflow}/blob/main/docs/ML_FORECAST.md` },
      { label: "Simulation data validation", href: `${greenflow}/blob/main/data/final_elnino/validation/final_validation_report.json` },
    ],
  },
  aiming: {
    achievement: "Innovation and AI Impact Recognition · Intel AI Global Impact Festival",
    problem: "Fruit can look acceptable on the outside while internal defects or sugar levels vary. Inspection needs visible appearance and a complementary signal for quality.",
    approach: "Combine a camera with near-infrared sensing. Share visual features across four tasks and run the inspection pipeline on an Intel embedded computer.",
    method: [
      ["Multi-task RGB inspection", "A MobileNetV3 backbone feeds separate heads for fruit type, count, ripeness and external defects. Shared visual features let the inspection system report these four outputs from the same input."],
      ["Spectral measurements", "An ESP32 reads six spectral channels from the GY-7263 over I²C and publishes the readings through MQTT. A separate MLP uses the spectra to estimate quality indicators such as °Brix and moisture."],
      ["Intel edge deployment", "The vision model is exported from Keras through ONNX to OpenVINO IR for the Intel BOXNUC. A Flask interface presents the grading outputs and measurement history."],
    ],
    pipeline: ["RGB and NIR", "Separate visual and spectral models", "OpenVINO inference", "Inspection results"],
    figure: {
      src: `${evidence}/aiming-model.webp`,
      width: 1700, height: 956,
      alt: "AIMING diagram showing separate vision and spectral paths meeting at the interface",
      caption: "Original architecture slide from the Intel AI Global Impact project.",
      source: `${portfolio}/public/images/intel_ai_global/intel_ai_1.png`,
    },
    secondaryFigure: {
      src: `${evidence}/aiming-spectral-study.webp`,
      width: 1700, height: 956,
      alt: "Project slide with NIR data collection, sweet and moisture targets, and training curves",
      caption: "The spectral study tracked fruit grades and regression targets separately from the vision accuracy results.",
      source: `${portfolio}/public/images/intel_ai_global/intel_ai_2.png`,
    },
    results: [
      "The project evaluation reported 91% fruit recognition, 88% ripeness classification and 85% external defect accuracy. The OpenVINO deployment reported up to 3× inference speedup over the unoptimized pipeline on Intel hardware.",
    ],
    chart: {
      title: "Reported vision accuracy by task",
      scale: 100,
      suffix: "%",
      note: "Project evaluation for the three classification heads. The fourth head estimates fruit counts.",
      points: [
        { label: "Fruit recognition", value: 91, highlight: true },
        { label: "Ripeness", value: 88 },
        { label: "External defects", value: 85 },
      ],
    },
    links: [
      { label: "GitHub", href: `${git}/Intel-2025-AI-` },
      { label: "Intel certificate", href: "/portfolio/awards/intel-certi.pdf" },
    ],
  },
  savina: {
    achievement: "Second runner-up · 3rd of 165 teams at HumanLog 2025",
    problem: "During humanitarian aid distribution, teams need visibility into what is in the warehouse, where it goes and when someone enters a restricted area.",
    approach: "Use RFID for inventory events and lightweight vision for zone monitoring. Send both to a shared logistics dashboard.",
    method: [
      ["Inventory and warehouse sensing", "RFID readers and ESP32/ESP8266 nodes report inbound, inventory and outbound events. Temperature and humidity readings provide context for stored supplies. The gateway aggregates events over MQTT."],
      ["Vision and alerts", "A lightweight YOLO module uses ESP32-CAM and drone video for person detection. Detections in restricted zones are forwarded as alerts to the warehouse dashboard."],
      ["Distribution planning", "Flask, Redis and PostgreSQL serve citizen and administrator views. A Ho Chi Minh City pilot scenario explored using K-means to group demand locations for relief planning."],
    ],
    pipeline: ["RFID and camera streams", "Inventory and detection events", "Dashboard and alerts"],
    figure: {
      src: `${evidence}/savina-architecture.webp`,
      width: 1700, height: 973,
      alt: "SAVINA architecture connects logistics management, edge computer vision and a dashboard",
      caption: "SAVINA system diagram from the original project portfolio.",
      source: `${portfolio}/public/images/klu_hackathon/SAVINA_System.png`,
    },
    results: [
      "The team demonstrated warehouse monitoring and distribution in the HumanLog 2025 prototype and placed third among 165 teams.",
    ],
    secondaryFigure: {
      src: "/portfolio/projects/humanlog2025_banner.png",
      width: 2835, height: 945,
      alt: "SAVINA project and team at HumanLog 2025",
      caption: "SAVINA at HumanLog 2025.",
    },
    links: [
      { label: "Original project materials", href: `${portfolio}/app/klu_hackathon_project/page.js` },
      { label: "Team photos", href: "/social" },
    ],
  },
  "xlstm-ranking": {
    achievement: "Highest mean daily IC among the models with full test coverage · 0.0904",
    problem: "A model can predict the direction of many stocks correctly while failing to rank the strongest candidates. The study asks which signals improve a five-stock, five-session selection rule.",
    approach: "Blend ranking, direction and excess-return signals. Evaluate on a later time period and compare models with shared test coverage.",
    method: [
      ["Chronological evaluation", "The dataset contains 190,657 stock-date samples across 95 symbols. Models use 64-session K-line sequences to score a five-session horizon. The later held-out set runs from January 2025 to April 2026."],
      ["Ranking score", "The final score blends normalized return, direction and market-relative excess signals with weights of 0.6, 0.2 and 0.2. It ranks the universe each session and selects its top five names."],
      ["Common-coverage benchmark", "CNN-LSTM, histogram gradient boosting, TCN and PatchTST use the same held-out rows as the hybrid model. Evaluation reports mean daily cross-sectional Pearson and Spearman correlations alongside realized five-session returns."],
    ],
    figure: {
      src: `${evidence}/xlstm-splits.webp`,
      width: 1700, height: 534,
      alt: "Chronological train, validation and test intervals of the xLSTM ranking evaluation",
      caption: "Calendar splits used for model development and out-of-time evaluation.",
      source: `${stock}/blob/main/outputs/figures/report_charts/01_data_split_timeline.png`,
    },
    methodFigure: {
      src: `${evidence}/xlstm-comparison.webp`, width: 1700, height: 711,
      alt: "Original model-comparison plot across six models showing IC, rank IC and historical return diagnostics",
      caption: "The repository’s broader comparison includes Kronos, whose test coverage is smaller.",
      source: `${stock}/blob/main/outputs/figures/report_charts/02_model_comparison_metrics.png`,
    },
    secondaryFigure: {
      src: `${evidence}/xlstm-stability.webp`,
      width: 1700, height: 671,
      alt: "Original monthly chart of Top-5 returns and information coefficients",
      caption: "Monthly stability of the hybrid model in the historical evaluation.",
      source: `${stock}/blob/main/outputs/figures/report_charts/07_monthly_top5_stability.png`,
    },
    results: [
      "On 29,535 held-out stock-date rows, the hybrid achieved 0.0904 mean daily Pearson IC, 0.0852 rank IC and a 1.7120% mean realized five-session Top-5 return. Kronos evaluated a smaller subset and is reported separately in the model suite.",
    ],
    chart: {
      title: "Mean daily information coefficient",
      note: "Pearson correlation of score and realized return, averaged over test sessions. All plotted models cover the same 29,535 rows.",
      points: [
        { label: "Hybrid xLSTM", value: 0.0904, highlight: true },
        { label: "HGBR", value: 0.0545 },
        { label: "CNN-LSTM", value: 0.0522 },
        { label: "TCN", value: 0.0212 },
        { label: "PatchTST", value: 0.0185 },
      ],
    },
    links: [
      { label: "GitHub", href: stock },
      { label: "Evaluation report", href: stockReport },
    ],
  },
};
