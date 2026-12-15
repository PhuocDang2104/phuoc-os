"""Research excerpts and original illustrations from the two portfolio articles."""

import re
import unicodedata
from dataclasses import dataclass

from app.core.portfolio_context import SOURCES


@dataclass(frozen=True)
class Figure:
    source: str
    label: str
    caption: str
    src: str


def jet(number: str, caption: str, filename: str = "") -> Figure:
    filename = filename or f"figure-{number.lower()}"
    return Figure(
        "depth",
        f"JetODE · Fig. {number}",
        caption,
        f"/portfolio/research/jetode/{filename}.webp",
    )


def wrist(number: int, caption: str, filename: str) -> Figure:
    return Figure(
        "wrist-fall",
        f"Wrist IMU · Fig. {number}",
        caption,
        f"/portfolio/research/wrist/{filename}.webp",
    )


def project(source: str, caption: str, filename: str) -> Figure:
    return Figure(
        source, SOURCES[source].label, caption, f"/portfolio/projects/evidence/{filename}.webp"
    )


# The model only returns IDs, never a URL or HTML.
FIGURES = {
    "jet_overview": jet("2", "RGB and LiDAR encoders, surface evolution and reconstruction"),
    "jet_arch": jet("S1", "JetODE-Small architecture", "architecture-s1"),
    "jet_transport": jet("3", "Origin shifts and subcell readout", "transport-readout"),
    "jet_stages": jet("S2", "From RGB and LiDAR to final depth", "reconstruction-stages"),
    "jet_scene": jet("4", "KITTI depth estimates and errors near vehicle boundaries"),
    "jet_ablation": jet("5", "Stage-wise RMSE before and after refinement", "stage-rmse"),
    "jet_runtime": jet("6", "PyTorch and TensorRT latency on Jetson Orin NX"),
    "jet_baselines": jet("1", "Device latency and accuracy across methods"),
    "jet_disagreement": jet("S3", "Disagreement and absolute error near a window"),
    "jet_order": jet("S4", "Scalar, linear and quadratic readouts"),
    "jet_crop1": jet("S5", "KITTI comparison scenes 1 and 2"),
    "jet_crop2": jet("S6", "KITTI comparison scenes 3 and 4"),
    "jet_crop3": jet("S7", "KITTI comparison scenes 5 and 6"),
    "jet_3d": jet("S8", "Pixel depth projected into 3D"),
    "jet_sizes": jet("S9", "Four model sizes on the same crops"),
    "jet_resolution": jet("S10", "Latency at 256 and 352 rows"),
    "jet_scaling": jet("S11", "Parameters, resolution and latency"),
    "jet_profile": jet("S12", "PyTorch stage timings"),
    "jet_engine": jet("S13", "PyTorch and TensorRT stages at FP32"),
    "jet_graphs": jet("S14", "CUDA Graphs and kernel launch gaps"),
    "wrist_pipeline": wrist(1, "Wrist signals to fall direction", "pipeline"),
    "wrist_xai": wrist(2, "Fold-local feature ranking", "feature-ranking"),
    "wrist_mlp": wrist(3, "Fall and direction heads", "classifier"),
    "wrist_features": wrist(4, "Top ten motion descriptors", "feature-importance"),
    "pillars_motion": project("pillars", "DS-TCN motion model", "pillars-ds-tcn"),
    "pillars_audio": project("pillars", "TENet12 audio model", "pillars-tenet12"),
    "pillars_training": project("pillars", "Shared-256 training pipeline", "pillars-training"),
    "tour_graph": project("estagent", "Tour generation graph", "estagent-graph"),
    "tour_vision": Figure(
        "estagent",
        "Estagent · Seoul",
        "RGB, relative depth and semantic segmentation",
        "/portfolio/projects/estagent/vision/2.jpg",
    ),
    "minute_graph": project("minute", "Meeting workflow", "minute-architecture"),
    "greenflow_graph": project("greenflow", "Forecast and control workflow", "greenflow-langgraph"),
    "aiming_model": project("aiming", "RGB and spectral models", "aiming-model"),
    "savina_system": project("savina", "Warehouse monitoring", "savina-architecture"),
    "scent_ranking": project("scent", "On-device perfume ranking", "scent-rank"),
    "xlstm_results": project("xlstm", "Ranking model comparison", "xlstm-comparison"),
}

# Reproduce the notation in the articles verbatim. No need to ask a model to
# transcribe backslashes, subscripts and line breaks into JSON on every request.
EQUATIONS = {
    "depth": {
        "projection": r"\mathbf P=d\,K^{-1}\begin{bmatrix}u\\v\\1\end{bmatrix}",
        "surface": r"q_i(\xi)=d_i+\mathbf g_i^\top\xi+\tfrac12\xi^\top\mathbf H_i\xi",
        "shift": r"\begin{aligned}"
        r"d'&=d+\mathbf g^\top\delta+\tfrac12\delta^\top\mathbf H\delta\\"
        r"\mathbf g'&=\mathbf g+\mathbf H\delta\\\mathbf H'&=\mathbf H\end{aligned}",
        "transport": r"T_i=\sum_{q\in\mathcal N(i)}a_{iq}"
        r"(\mathcal T_{\delta}\mathbf j_q-\mathbf j_i)",
        "midpoint": r"\begin{aligned}k_1&=f_\theta(t_n,z_n)\\"
        r"k_2&=f_\theta(t_n+h/2,z_n+hk_1/2)\\z_{n+1}&=z_n+h k_2\end{aligned}",
        "fusion": r"D_{\mathrm{full}}=D_1+g_S(S-D_1)",
        "loss": r"\mathcal L=\frac1{|V|}\sum_{k=1}^{4}\omega_k"
        r"\sum_{p\in V}(\widehat D_{k,p}-Y_p)^2",
        "rmse": r"\begin{aligned}R_b&=\sqrt{\frac{1}{|V_b|}\sum_{p\in V_b}"
        r"(\widehat D_{bp}-Y_{bp})^2}\\R&=\frac1{1000}\sum_{b=1}^{1000}R_b\end{aligned}",
    },
    "wrist-fall": {
        "jerk": r"\begin{aligned}b(t)&=\tilde a(t)-g(t)\\"
        r"j_b(t)&=f_s[b(t)-b(t-1)]\end{aligned}",
        "permutation": r"P_i^t=\max(0,L_t(x_{\mathrm{perm}(i)})-L_t(x))",
        "ranking": r"\mathbf w^{(f)}=\operatorname{Norm}\!\left("
        r"0.45\,\mathbf w_{\mathrm{fall}}^{(f)}+0.55\,\mathbf w_{\mathrm{dir}}^{(f)}"
        r"\right)",
        "multitask": r"\mathcal L=\mathcal L_{\mathrm{fall}}+1.25\,\mathcal L_{\mathrm{dir}}",
        "gate": r"\hat y=\begin{cases}\text{non-fall}&\hat p_{\mathrm{fall}}<0.65\\"
        r"\text{fall-}c^*&\hat p_{\mathrm{fall}}\ge 0.65\end{cases}",
    },
}

DETAILS = {
    "depth": """
JetODE asks how to fill holes between sparse LiDAR returns while preserving geometry
with predictable edge latency. EfficientViT encodes multiscale RGB. The sparse branch
uses masked averages, density, spread and camera rays. PixelUnshuffle preserves the
position of returns in each 4x4 cell. Gated fusion and a coarse-to-fine decoder seed depth.
Eq 2 (surface): local quadratic in offset xi, metric center depth d, two slopes g,
symmetric 2x2 Hessian H. Six coefficients. Center depth is an estimate, not a raw return.
Slope-limited finite differences initialize derivatives.
Eq 6 (shift): delta = receiver minus source location. Translate the polynomial to the
receiver before differencing, preserving the surface. Eq 7 (transport): four neighbors,
weights from learned conductance, barrier and depth compatibility to avoid blurring edges.
A shared neural field combines learned updates, LiDAR forcing of center depth and
transport. Transport is just one term of f_theta, not the whole field. Two explicit
midpoint steps of h=0.5, two evaluations per step, four in total. Each subcell
queries five jets, disagreement weakens the correction at edges. Half-resolution
refinement uses RGB detail, LiDAR residuals and disagreement, then PixelShuffle.
Eq 13 (fusion): S is measured depth, D1 refined depth. gS vanishes at missing returns
and decreases with disagreement. A quadratic can still blur a silhouette.
Eq 14 (loss): weighted MSE for base, corrected readout, refined, fused, with weights
0.512, 0.64, 0.8, 1 over valid ground truth pixels V. Upsample before supervision.
JetODE-Small: 85,898 KITTI training frames, bottom 256x1216 crops, PCA color jitter,
horizontal flip p=0.5, rotations ±5°, no depth rescaling. AdamW batch 60, CNN BF16,
jet evolution and loss FP32. Validation averages RMSE per image over 1,000 frames at
352x1216. In a separate FP32 analysis that gives 778.125 mm vs 794.676 mm pooled.
KITTI validation RMSE mm / median device ms (optimized TensorRT mixed precision + CUDA
Graphs on Jetson Orin NX 16 GB, batch 1, GPU to GPU, no host copies or preprocessing):
Mini 0.68M params 800.99/34.16, Tiny 1.90M 788.84/37.87, Small 6.01M 776.60/46.45
(p95 46.70 ms), Medium 26.1M 763.67/64.89. KITTI test Medium 733.18 mm RMSE,
206.49 mm MAE, 2.01 inverse km iRMSE. No test metric for Small in this evidence.
Small held weights fixed: pre-fusion RMSE 926.6 to 799.4 to 780.2 mm from zero through
two midpoint steps (15.8% reduction). Scalar/linear/quadratic readouts in the FP32
supplement: 778.492/778.201/778.125 mm. Small gain, no retraining in this ablation.
Separate Small FP32 deployment 71.6 ms, separate mixed timing Table S14 50.55 ms.
""",
    "wrist-fall": """
Question: distinguish impact-like daily activities from falls and infer forward,
backward or lateral direction. Four-second wrist accelerometer + gyroscope (6 axes).
BITS 41 subjects, 20 Hz, 80 samples/window, 325 falls (244 with direction), 3031 daily.
WEDA 25 subjects, 50 Hz, 200 samples/window, 350 labeled falls, 1302 daily.
Use native sampling rates, 3-sample median filter, 2nd-order Butterworth 0.3 Hz gravity
estimate, body acceleration and jerk. Extract 561 descriptors incl. axis correlations,
energy, gravity angles, impact and stillness. Split subjects within each dataset.
WEDA's 11 activity-only participants are reserved for training/validation.
Train scaler and selector MLP on training subjects. On validation subjects combine
Integrated Gradients (16 steps from standardized training mean), Gradient × Input and
Permutation Loss Delta (Eq 18, clamp negative increase to zero), normalized and weighted
0.45/0.35/0.20. Eq 22 mixes fall/direction rankings 0.45/0.55. Freeze top 256 before
testing. Signed y-axis rotation ranked first in post-hoc pooled analysis only.
Shared 24/16 ReLU layers. Eq 31: weighted binary cross-entropy on all windows + 1.25
times weighted direction cross-entropy on annotated falls. Four logits include none
only in training denominator. At inference Eq 30: fall probability >= 0.65 then
argmax among three physical directions. Adam batch 64 dropout 0.1 validation stopping.
Ten-fold mean: recall 95.89%, precision 72.50%, 29.3 false alarms and 2.7 misses/fold.
Fall F1 / conditional direction macro-F1 / gated direction macro-F1:
all 561 = 0.8162 / 0.7706 / 0.7669, random 256 = 0.8112 / 0.7627 / 0.7316,
XAI 256 = 0.8147 / 0.8145 / 0.8179. Gated counts missed falls as false negatives.
594 of 675 falls labeled. Gate rejected 8 forward, 6 backward, 9 lateral.
52.4% fewer parameters than full features. Approx. 6.50 KiB INT8 weights only.
No measured device latency, energy or clinical validation. Only 41 labeled backward
falls in BITS vs 126 WEDA. New wearers tested within dataset, no cross-device claim.
""",
}


def normalize(text: str) -> str:
    text = text.casefold().replace("đ", "d")
    return "".join(c for c in unicodedata.normalize("NFD", text) if not unicodedata.combining(c))


TOPICS = {
    "estagent": r"estagent|panoramas?|blender|3dgs|gaussian splatting|codex|segformer",
    "pillars": (
        r"pillars|ds[- ]?tcn|tenet\w*|fog|freezing of gait|parkinson|icc26|"
        r"iot(?:c| challenge)? 2026"
    ),
    "minute": r"minute|vnpt|meeting|cuoc hop|agentic rag",
    "greenflow": r"greenflow|hvac|energyplus",
    "aiming": r"aiming|fruit|ripeness",
    "savina": r"savina|humanlog|logistics",
    "scent": r"scent\w*|perfume|nuoc hoa|iot challenge 2025",
    "xlstm": r"xlstm|stock|chung khoan",
    "awards": r"awards?|achievements?|prizes?|giai thuong|thanh tich|olympiad",
    "workspace": r"nav\.?ai|workspace|draw to navigate|phuoc\.os",
    "resume": (
        r"cv|resume|school|university|internship\w*|experience|gpa|ielts|truong|"
        r"thuc tap|kinh nghiem|hcmut|mliot"
    ),
    "profile": r"contact|email|lien he|linkedin|github|reach phuoc",
}
PAPERS = {
    "depth": r"jet\s*ode|kitti|lidar|cvpr|surface jet|jetson|rmse|efficientvit|s\d{1,2}",
    "wrist-fall": r"cs[o0]net|bits|weda|xai|wrist (study|paper)|fall (paper|study)|bai .*nga",
}
RESEARCH = r"\b(research|nghien cuu|papers?|publications?|bai bao|cong bo)\b"


def research_topics(questions: list[str], page_source: str | None) -> list[str]:
    """Prefer named projects over generic terms like depth or fall."""
    for index, question in enumerate(reversed(questions[-4:])):
        tokens = normalize(question)
        hits = [k for k, p in (PAPERS | TOPICS).items() if re.search(rf"\b({p})\b", tokens)]
        if hits:
            return hits
        if not index and page_source in DETAILS and re.search(
            r"\b(this (paper|article|study)|bai nay|bai bao nay|nghien cuu nay)\b", tokens
        ):
            return [page_source]
        if re.search(r"\b(first|second|dau tien|thu hai)\b", tokens) and len(questions) > 1:
            if orientation(questions[-2]):
                return ["depth" if re.search(r"\b(first|dau tien)\b", tokens) else "wrist-fall"]
        if page_source == "estagent" and re.search(r"\b(depth|do sau|segments?)\b", tokens):
            return [page_source]
        if page_source == "pillars" and re.search(r"\b(falls?|imu|nga)\b", tokens):
            return [page_source]
        if re.search(r"\b(depth|do sau|surface|be mat|ode|midpoint)\b", tokens):
            return ["depth"]
        if re.search(r"\b(wrist|co tay|fall\w*|nga|imu|attribution|jerk)\b", tokens):
            return ["wrist-fall"]
        if re.search(RESEARCH, tokens):
            if re.search(r"both|two|2|huong|orientation|interests|hai bai|hai nghien cuu", tokens):
                return list(DETAILS)
            if re.search(r"\b(papers|publications|published|cong bo|research)\b", tokens):
                return list(DETAILS)
            break
        if re.search(r"\b(projects?|du an|langgraph|agents?)\b", tokens):
            return ["estagent", "pillars", "minute", "greenflow"]
    if page_source and page_source != "profile":
        return [page_source]
    return ["depth", "wrist-fall", "resume", "awards"]


def figure_options(topics: list[str], question: str) -> list[str]:
    """Limit retrieval to relevant illustrations. Honor a specific figure number."""
    keys = [k for k, f in FIGURES.items() if f.source in topics]
    numbers = re.findall(r"\b(?:fig(?:ure)?|hinh)\.?\s*(s?\d+)", normalize(question))
    requested = [k for k in keys if FIGURES[k].label.lower().split()[-1] in numbers]
    if numbers:
        return requested
    if len(topics) > 2:
        return [k for k in keys if k in {"jet_overview", "wrist_pipeline"}]
    if "depth" in topics:
        tokens = normalize(question)
        if re.search(r"latency|deploy|runtime|orin nx|tensorrt|speed|do tre|toc do", tokens):
            return [
                k
                for k in keys
                if k
                in {
                    "jet_runtime",
                    "jet_resolution",
                    "jet_graphs",
                    "jet_scaling",
                    "jet_profile",
                    "jet_engine",
                    "jet_baselines",
                }
                or FIGURES[k].source != "depth"
            ]
        if re.search(r"solver|surface|jet field|transport|be mat|midpoint|neural ode", tokens):
            return [
                k
                for k in keys
                if k
                in {
                    "jet_overview",
                    "jet_arch",
                    "jet_transport",
                    "jet_stages",
                    "jet_ablation",
                }
                or FIGURES[k].source != "depth"
            ]
    return keys


def context(topics: list[str], page: str | None, section: str, figures: list[str]) -> str:
    parts = [f"[{key}] {SOURCES[key].facts}" for key in dict.fromkeys(["profile", *topics])]
    if page in topics:
        location = section if section in {"abstract", "method", "evaluation", "results"} else ""
        parts.append(f"Current article: [{page}] {location}. Use for ambiguous references only.")
    for key in topics:
        if key in DETAILS and len(topics) <= 2:
            if figures == ["jet_3d"]:
                parts.append(
                    "Fig S8 is about back-projection only. Each pixel moves along its "
                    "camera ray to predicted depth d. K is the camera intrinsic matrix "
                    "(ma trận nội tại của camera). K inverse maps the homogeneous image "
                    "coordinates (u,v,1) to a camera ray. Use [[projection]] for the equation. "
                    f"[[projection]] {EQUATIONS['depth']['projection']}\n"
                    "All four reconstructions use 41,472 points. At pixel (391,62) the "
                    "green star is at measured depth 11.23 m. Medium misses by 1.13 m."
                )
                continue
            parts.append(f"[{key}] Paper details:\n{DETAILS[key]}")
            parts.extend(f"[[{name}]] {tex}" for name, tex in EQUATIONS[key].items())
    if figures:
        parts.append("Available figure IDs:")
        parts.extend(f"{k}: {FIGURES[k].label}, {FIGURES[k].caption}" for k in figures)
    return "\n".join(parts)


def is_vietnamese(question: str) -> bool:
    text = normalize(question)
    if "in english" in text or "tieng anh" in text:
        return False
    return bool(
        re.search(
            r"\b(gi|cua|cho|huong|nghien cuu|nao|nhung|la|giai thich|bai|hinh|minh|ve|"
            r"cong thuc|khong|nhu the|phuong trinh|viet|vietnamese|nay|bao nhieu|dung)\b",
            text,
        )
        or re.search(r"[à-öø-ÿăđơưạ-ỹ]", re.sub(r"phước|đặng|như", "", question.casefold()))
    )


def orientation(question: str) -> bool:
    return bool(
        re.fullmatch(
            r"(?:what (?:is|are) (?:phuoc(?:'s|s)?|his|your) research "
            r"(?:orientation|directions?|interests?|focus)|what does phuoc research|"
            r"(?:dinh )?huong nghien cuu (?:cua )?phuoc(?: la gi)?|phuoc nghien cuu gi)",
            normalize(question).replace("’", "'").strip(" .?!"),
        )
    )


def projection_note(vietnamese: bool) -> str:
    """Keep the forward and inverse mappings explicit in the Fig. S8 explanation."""
    if vietnamese:
        return (
            "**Fig. S8 · Từ pixel đến điểm 3D**\n\n"
            "Phép chiếu ngược đặt mỗi pixel $(u,v)$ lên một tia xuất phát từ camera. "
            "Độ sâu dự đoán $d$ xác định vị trí của điểm trên tia đó.\n\n[[projection]]\n\n"
            "- $K$ là **ma trận nội tại của camera**. Phép chiếu từ hệ tọa độ camera "
            "lên ảnh dùng $K$.\n"
            "- $K^{-1}$ biến tọa độ ảnh thuần nhất thành hướng tia có thành phần $z=1$. "
            "Nhân với $d$ cho điểm $\\mathbf P$ trong hệ tọa độ camera.\n\n"
            "Cả bốn mô hình đều tái dựng **41.472 điểm**. Tại pixel $(391,62)$, "
            "độ sâu đo được là **11,23 m**. Điểm do JetODE-Medium dự đoán cách "
            "điểm tham chiếu **1,13 m**."
        )
    return (
        "**Fig. S8 · From a pixel to a 3D point**\n\n"
        "Back-projection places pixel $(u,v)$ on a ray from the camera. The predicted "
        "depth $d$ determines where the point lies along that ray.\n\n[[projection]]\n\n"
        "- $K$ is the **camera intrinsic matrix**, used to project camera coordinates "
        "onto the image.\n"
        "- $K^{-1}$ maps the homogeneous pixel coordinates to a ray with $z=1$. "
        "Multiplying by $d$ gives the point $\\mathbf P$ in camera coordinates.\n\n"
        "All four reconstructions contain **41,472 points**. At pixel $(391,62)$ the "
        "measured depth is **11.23 m**. JetODE-Medium’s prediction is **1.13 m** from "
        "the reference point."
    )


def research_summary(vietnamese: bool) -> str:
    if vietnamese:
        return (
            "Phước nghiên cứu cách **suy ra thông tin từ dữ liệu cảm biến thưa hoặc nhiễu** "
            "với mô hình đủ nhẹ cho thiết bị biên.\n\n"
            "- **JetODE · Thị giác 3D** — Từ ảnh RGB và các điểm LiDAR rời rạc, "
            "mô hình ước lượng độ sâu cho từng pixel bằng cách cập nhật các bề mặt cục bộ "
            "với Neural ODE.\n"
            "- **CSoNet 2026 · Cảm biến đeo tay** — Phước dùng các phương pháp giải thích "
            "mô hình để chọn **256 trong 561 đặc trưng** chuyển động. Mạng nơ-ron nhỏ "
            "dùng chúng để phát hiện cú ngã và xác định hướng ngã."
        )
    return (
        "Phước works on **efficient perception for edge devices**. His two studies focus "
        "on what compact models can infer from limited sensor data.\n\n"
        "- **JetODE · 3D vision** — A neural ODE refines local surfaces to estimate depth "
        "at every pixel from RGB images and sparse LiDAR readings.\n"
        "- **CSoNet 2026 · Wearable sensing** — An explainable feature selection method "
        "keeps **256 of 561 features**. A small network then detects falls and their "
        "direction from wrist motion."
    )
