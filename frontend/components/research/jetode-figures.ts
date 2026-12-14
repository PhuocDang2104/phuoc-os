import type { ArticleFigure } from "@/lib/editorial";

function figure(
  id: string,
  title: string,
  width: number,
  height: number,
  alt: string,
  caption: string,
): ArticleFigure & { title: string } {
  return {
    src: `/portfolio/research/jetode/figure-${id.toLowerCase()}.webp`,
    label: `Fig. ${id}`,
    title, width, height, alt, caption,
  };
}

export const architecture = [
  {
    title: "Detailed architecture",
    label: "Fig. S1",
    src: "/portfolio/research/jetode/architecture-s1.webp",
    width: 2480, height: 1405,
    alt: "JetODE-Small with separate RGB and LiDAR branches, a geometric solver and a depth reconstruction path",
    caption: "Follow one frame through JetODE-Small. Both sensor streams meet on a quarter-resolution grid before the model reconstructs depth at each pixel.",
  },
  figure("2", "Overview", 2172, 788,
    "RGB and sparse depth encoders feeding the surface evolution and reconstruction stages",
    "The encoder predicts a depth seed and image features. The middle panels trace how the surface changes over two integration steps."),
];

export const sceneComparisons = [
  figure("4", "Main scenes", 1088, 1434,
    "Two street scenes with depth, zoomed regions and absolute errors for four methods",
    "Read across each row from full prediction to crop to absolute error. The numbers refer to crop RMSE in millimeters. Gray pixels have no ground truth."),
  figure("S5", "Scenes 1–2", 2261, 766,
    "Two additional KITTI scenes comparing JetODE, MSG-CHN, LRRU-Mini and GuideNet",
    "For these two frames, Medium’s full-image RMSE is 470.1 and 433.1 mm. The crop scores isolate the selected boundaries."),
  figure("S6", "Scenes 3–4", 2261, 751,
    "Vehicle silhouettes in two side-by-side KITTI comparisons",
    "The shared zooms expose small shifts in vehicle silhouettes. Absolute errors use a common 0–2 m range."),
  figure("S7", "Scenes 5–6", 2262, 751,
    "Comparisons at a curved roof and a narrow foreground pillar",
    "The roof and pillar test how well the reconstruction preserves thin structures against a distant background."),
  figure("S9", "Model sizes", 2262, 949,
    "The same two regions reconstructed by Mini, Tiny, Small and Medium",
    "The four variants use the same zoom boxes as Figure 4. Both scenes use native FP32 predictions."),
];

export const diagnostics = [
  figure("S3", "Disagreement", 1087, 305,
    "Vehicle window with final depth, disagreement and measured absolute error",
    "The model uses disagreement between surface proposals to limit corrections. This signal has no calibrated probability scale."),
  figure("S8", "3D projection", 1024, 858,
    "Four reconstructions of the same vehicle with ground truth and predicted positions for one pixel",
    "At pixel (391, 62), the green star marks the measured depth of 11.23 m. Medium’s prediction is 1.13 m away. All four views retain the same 41,472 points."),
  figure("S4", "Readout order", 1070, 589,
    "Scalar and linear RMSE minus quadratic RMSE with 95 percent confidence intervals",
    "Positive differences favor quadratic readout. The intervals use 5,000 paired bootstrap resamples of 13 KITTI drives. Only Tiny’s linear comparison excludes zero."),
];

export const runtimeFigures = [
  figure("6", "Backends", 1071, 934,
    "Four sets of latency bars comparing PyTorch and TensorRT with and without graph replay",
    "On the Orin NX, the optimized Small model takes about 46 ms per frame, down from 132 ms in eager PyTorch."),
  figure("1", "Baselines", 998, 744,
    "Device latency for the four JetODE variants alongside six other methods",
    "The fastest measured configurations use mixed precision for JetODE and FP32 for the baselines. All use TensorRT with CUDA Graphs."),
  figure("S10", "Resolution", 1820, 826,
    "Latency at 256 and 352 rows for each execution mode",
    "This separate timing study reports the fastest median of six 100-call blocks. The full-height input adds 96 rows per frame."),
  figure("S11", "Scaling", 1816, 791,
    "Device latency versus parameter count and the ratio between input heights",
    "The left plot fixes input height at 352. The right plot isolates the impact of resizing within each execution mode."),
  figure("S12", "PyTorch", 1410, 672,
    "Eager PyTorch runtime split into eight stages across the four model sizes",
    "Each segment measures a stage at batch one, FP32 and 352 × 1216 pixels. The encoder accounts for more time as capacity increases."),
  figure("S13", "Stage times", 1412, 596,
    "Stage-by-stage comparison of eager PyTorch and native TensorRT in FP32",
    "The paired bars show which stages benefit from TensorRT at the same precision. Both profiles use full-resolution inputs."),
  figure("S14", "CUDA Graphs", 1679, 605,
    "Kernel counts, idle time and savings from CUDA Graphs on the Orin NX",
    "Replaying a captured graph reduces work between kernel launches. The gain varies by model size and backend."),
];
