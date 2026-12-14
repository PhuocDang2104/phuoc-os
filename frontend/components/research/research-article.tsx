import katex from "katex";
import "katex/dist/katex.min.css";
import type { PaperEntry } from "@/lib/editorial";
import { ArticleContents, ArticleLinks, ArticleSection, paperOutline } from "./article-parts";
import { FigureViewer } from "./figure-viewer";
import { DirectionResults } from "./direction-results";
import { architecture, diagnostics, runtimeFigures, sceneComparisons } from "./jetode-figures";
import { DepthComparison } from "./depth-comparison";
import { ArticleVideo } from "./article-video";
import styles from "./research-article.module.css";

const wrist = {
  title: "Wrist-Based Fall Detection and Direction Recognition",
  status: "CSoNet 2026 · Accepted paper",
  question: "Can a wrist sensor tell which way someone fell, even when an everyday gesture looks like an impact?",
  authors: "Dang Nhu Phuoc and Loi Nguyen Khanh",
};

const jetode = {
  title: "JetODE: Efficient Depth Completion via Surface Jet Evolution",
  status: "Research manuscript · Computer vision",
  question: "How much of a street’s geometry can we recover from a color image and a sparse set of LiDAR returns?",
};

function Equation({ tex, number }: { tex: string; number?: number }) {
  return (
    <div className={styles.equation}>
      <div
        className={styles.math}
        dangerouslySetInnerHTML={{
          __html: katex.renderToString(tex, { displayMode: true, strict: "error", trust: false }),
        }}
      />
      {number !== undefined && <span className="mono">({number})</span>}
    </div>
  );
}

function WristStudy({ document }: Pick<PaperEntry, "document">) {
  return (
    <>
      <ArticleSection id="abstract" title="Abstract">
        <p>
          Routine wrist movements can produce impact signals that resemble falls.
          This study uses four seconds of accelerometer and gyroscope data to detect falls and
          classify their direction as forward, backward or lateral. Feature attribution keeps
          256 of 561 engineered features, yielding a 6,653-parameter model with a gated
          direction macro-F1 of 0.8179 across ten held-out subject folds.
        </p>
      </ArticleSection>

      <ArticleSection id="method" title="Method">
        <h3>Two sampling rates, one representation</h3>
        <p>
          A four-second segment contains more than twice as many samples in WEDA as in BITS.
          We process each recording at its native sampling rate, then express the motion
          through a common set of descriptors.
        </p>
        <div className={styles.tableWrap}>
          <table>
            <caption>Table 2 · Four-second windows before subject splitting</caption>
            <thead><tr><th scope="col">Dataset</th><th scope="col">Subjects</th><th scope="col">Falls</th>
              <th scope="col">Daily activity</th><th scope="col">Labeled direction</th></tr></thead>
            <tbody>
              <tr><th scope="row">BITS</th><td>41</td><td>325</td><td>3,031</td><td>244</td></tr>
              <tr><th scope="row">WEDA</th><td>25</td><td>350</td><td>1,302</td><td>350</td></tr>
            </tbody>
          </table>
        </div>
        <h3>From wrist motion to 561 features</h3>
        <p>
          Each window contains three accelerometer and three gyroscope channels. BITS provides 80
          samples per window at 20 Hz and WEDA provides 200 at 50 Hz. A three-sample median filter
          smooths each channel. A second-order Butterworth filter with a 0.3 Hz cutoff estimates
          gravity <i>g</i> from smoothed acceleration <i>ã</i>. Subtracting gravity isolates body acceleration
          <i> b</i>, whose first difference gives jerk <i>j</i><sub>b</sub>.
        </p>
        <Equation tex={String.raw`
          \begin{aligned}
            b(t)&=\tilde a(t)-g(t), \\
            j_b(t)&=f_s\,[b(t)-b(t-1)].
          \end{aligned}
        `} />
        <p>
          The same extractor maps both window lengths to 561 features. It includes axis correlations,
          frequency energy, angles to gravity and fall cues such as the impact peak and post-impact stillness.
        </p>
        <h3>Fold-local feature selection</h3>
        <p>
          Training subjects determine the scaler and fit a selector MLP. On validation subjects,
          Integrated Gradients uses 16 steps from the training mean in standardized space.
          Gradient × Input scores local sensitivity, while Permutation Loss Delta measures how much
          loss rises when a feature is shuffled. The gradient methods target the fall logit and,
          for annotated falls, the logit of the true direction.
        </p>
        <FigureViewer name="Fig. 2" figures={[{
          src: "/portfolio/research/wrist/feature-ranking.webp", width: 1639, height: 783,
          label: "Fig. 2",
          alt: "The three attribution methods are normalized, combined by task and used to rank the 561 features",
          caption: "Each fold ranks features using its own validation subjects. The selected indices are fixed before testing.",
        }]} />
        <p>
          To measure how much feature <i>i</i> matters for task <i>t</i>, we shuffle its values
          across validation examples and measure the increase in loss. A decrease contributes zero.
        </p>
        <Equation number={18} tex={String.raw`
          P_i^{t}=\max\left(0, L_t(x_{\mathrm{perm}(i)})-L_t(x)\right).
        `} />
        <p>
          Each method is normalized before combining the three scores with weights of 0.45, 0.35
          and 0.20. The final ranking combines the normalized fall and direction scores for fold
          <i> f</i>. The heavier direction weight helps retain signed motion and orientation cues.
        </p>
        <Equation number={22} tex={String.raw`
          \mathbf{w}^{(f)}=\operatorname{Norm}\!\bigl(
            0.45\,\mathbf{w}_{\mathrm{fall}}^{(f)}+
            0.55\,\mathbf{w}_{\mathrm{dir}}^{(f)}
          \bigr)
        `} />
        <h3>Two-head classifier</h3>
        <p>
          The top 256 features feed shared ReLU layers of 24 and 16 units. The fall head uses
          weighted binary cross-entropy on every window. The direction head uses weighted
          cross-entropy only on annotated falls. Its first logit represents “none” and stays in
          the training softmax denominator. Only the other three logits receive direction labels.
        </p>
        <Equation number={31} tex={String.raw`
          \mathcal{L}=\mathcal{L}_{\mathrm{fall}}+
          \lambda_{\mathrm{dir}}\,\mathcal{L}_{\mathrm{dir}},
          \qquad \lambda_{\mathrm{dir}}=1.25
        `} />
        <div className={styles.compactFigure}>
          <FigureViewer name="Fig. 3" figures={[{
            src: "/portfolio/research/wrist/classifier.webp", width: 868, height: 655,
            label: "Fig. 3",
            alt: "Two shared dense layers connect 256 input features to a sigmoid fall head and a four-logit direction head",
            caption: "The binary head decides whether a fall occurred. The direction head then ranks the three physical directions.",
          }]} />
        </div>
        <p>
          At inference, the fall gate uses a threshold of 0.65. If the gate opens, the model picks
          the highest-scoring physical direction <i>c</i>* among forward, backward and lateral.
        </p>
        <Equation number={30} tex={String.raw`
          \hat y=\begin{cases}
            \text{non-fall}, & \hat p_{\mathrm{fall}} < \tau, \\
            \text{fall-}c^*, & \hat p_{\mathrm{fall}} \ge \tau.
          \end{cases}
        `} />
      </ArticleSection>

      <ArticleSection id="evaluation" title="Evaluation">
        <h3>Testing on unseen wearers</h3>
        <p>
          BITS contributes 3,356 windows from 41 subjects. WEDA contributes 1,652 windows from
          25 subjects, reserving its 11 daily-activity-only subjects for training and validation.
          Each dataset uses five folds with disjoint training, validation and test subjects.
          Fall F1 uses every test window. Direction metrics use annotated falls and the gated
          score counts missed falls as false negatives for their true direction.
        </p>
        <p>
          The training run used Adam, batches of 64 and dropout of 0.1. Validation performance
          determined when to stop. The test subjects played no part in choosing the feature set,
          loss weight or fall threshold.
        </p>
      </ArticleSection>

      <ArticleSection id="results" title="Results">
        <h3>What changes when the fall gate is active?</h3>
        <p>
          Of the 675 fall windows, 594 have a direction label. The direction head can classify
          all 594 in isolation. In a wearable, the direction is only reported if the fall
          score reaches 0.65. Switch between the two evaluations to see which predictions the
          gate removes.
        </p>
        <DirectionResults />
        <p>
          Across the ten test folds, mean fall recall was 95.89% and precision was 72.50%.
          That corresponds to an average of 29.3 false alarms and 2.7 missed falls per fold.
          The matrix above counts annotated falls only, so false alarms from daily activities
          appear in the detection metrics.
        </p>
        <h3>Which features survive pruning?</h3>
        <p>
          Attribution-based selection raises gated direction macro-F1 by 0.0510 over the full
          feature set and cuts the parameter count by 52.4%. The final weights occupy an
          estimated 6.50 KiB in INT8. Preprocessing memory, latency and energy still need to
          be measured on the target wearable.
        </p>
        <div className={styles.tableWrap}>
          <table>
            <caption>Ablation · Mean of 10 outer test folds (paper Table 9)</caption>
            <thead>
              <tr>
                <th scope="col">Features</th><th scope="col">Fall F1</th>
                <th scope="col">Conditional<br />macro-F1</th><th scope="col">Gated<br />macro-F1</th>
              </tr>
            </thead>
            <tbody>
              <tr><th scope="row">All-561</th><td>0.8162</td><td>0.7706</td><td>0.7669</td></tr>
              <tr><th scope="row">Random-256</th><td>0.8112</td><td>0.7627</td><td>0.7316</td></tr>
              <tr className={styles.highlight}><th scope="row">XAI-256</th><td>0.8147</td><td>0.8145</td><td>0.8179</td></tr>
            </tbody>
          </table>
        </div>
        <FigureViewer name="Fig. 4" figures={[{
          src: "/portfolio/research/wrist/feature-importance.webp", width: 996, height: 608,
          label: "Fig. 4",
          alt: "Heatmap of the ten highest-ranked IMU features across three attribution methods",
          caption: "Post-hoc rankings highlight signed rotation, motion relative to gravity and cross-axis gravity correlations.",
        }]} />
        <p>
          Mean signed rotation about the wrist’s y-axis ranked first in the combined analysis.
          Its share of the direction score was 0.776%, compared with 0.228% for detection.
          The ranking in Figure 4 pools the folds after testing. Each test run used its own
          independently selected features.
        </p>
        <h3>Where the estimate is less certain</h3>
        <p>
          BITS contains only 41 labeled backward falls, compared with 126 in WEDA.
          Backward F1 varied more across BITS folds (0.7667 ± 0.1550) than across WEDA
          folds (0.8994 ± 0.0606). Each split tests new wearers within the same dataset.
          Transfer to a different device or recording protocol is a separate question.
        </p>
      </ArticleSection>

      <ArticleSection id="links" title="Links">
        <p className={styles.citation}>
          Dang Nhu Phuoc and Loi Nguyen Khanh. <cite>Explainable Compact Neural Network for
          Wrist-Based Fall Detection and Direction Recognition Using XAI-Guided Feature Pruning.</cite>{" "}
          CSoNet 2026.
        </p>
        <ArticleLinks links={[
          ...(document ? [document] : []),
          { label: "BITS-2 dataset", href: "https://doi.org/10.5281/zenodo.8082667" },
          { label: "WEDA-FALL dataset", href: "https://github.com/joaojtmarques/WEDA-FALL" },
        ]} />
      </ArticleSection>
    </>
  );
}

function JetODEStudy() {
  return (
    <>
      <ArticleSection id="abstract" title="Abstract">
        <p>
          JetODE reconstructs dense metric depth from RGB and sparse LiDAR. It stores local slopes
          and curvature on a coarse grid, updates the surfaces with four neural field evaluations
          and queries them for pixel-level depth. On a Jetson Orin NX, the Small variant reaches
          776.60 mm KITTI validation RMSE at 46.45 ms median GPU-to-GPU latency.
        </p>
      </ArticleSection>

      <ArticleSection id="method" title="Method">
        <h3>RGB–LiDAR initialization</h3>
        <p>
          EfficientViT encodes the RGB image at multiple scales. The sparse branch uses masked
          depth averages, measurement density and spread, and camera rays. PixelUnshuffle preserves
          the position of each LiDAR return within its 4 × 4 cell. Learned gates fuse the two branches,
          and a coarse-to-fine decoder predicts the starting depth on the stride-four grid.
        </p>
        <h3>Surface jets and origin shifts</h3>
        <p>
          Each stride-four cell stores a center depth <i>d</i>, two slopes in <b>g</b> and a symmetric
          Hessian <b>H</b>. The local offset <b>ξ</b> is measured in grid cells. Slope-limited
          finite differences initialize the derivatives from the depth seed. The solver updates
          a six-component latent state that bounds the center depth and scales the derivatives
          relative to it.
        </p>
        <Equation number={2} tex={String.raw`
          q_i(\boldsymbol{\xi}) = d_i + \mathbf{g}_i^{\mathsf T}\boldsymbol{\xi}
          + \tfrac12\boldsymbol{\xi}^{\mathsf T}\mathbf{H}_i\boldsymbol{\xi}.
        `} />
        <p>
          Before exchanging coefficients, the model shifts a source jet <i>q</i> to the receiving
          cell <i>i</i> using <b>δ</b> = <b>x</b><sub>i</sub> − <b>x</b><sub>q</sub>. This preserves the
          represented quadratic surface.
        </p>
        <Equation number={6} tex={String.raw`
          \begin{aligned}
            d_{q\to i} &= d_q + \mathbf{g}_q^{\mathsf T}\boldsymbol{\delta}
              + \tfrac12\boldsymbol{\delta}^{\mathsf T}\mathbf{H}_q\boldsymbol{\delta}, \\
            \mathbf{g}_{q\to i} &= \mathbf{g}_q + \mathbf{H}_q\boldsymbol{\delta}, \\
            \mathbf{H}_{q\to i} &= \mathbf{H}_q.
          \end{aligned}
        `} />
        <p>
          Transport sums the aligned differences from the four adjacent cells. The edge weights
          combine learned conductance, a static barrier and a depth-compatibility factor that
          weakens updates across depth discontinuities.
        </p>
        <Equation number={7} tex={String.raw`
          T_i=\sum_{q\in\mathcal{N}(i)} a_{iq}
          \bigl(\mathcal{T}_{\boldsymbol{\delta}}\mathbf{j}_q-\mathbf{j}_i\bigr)
        `} />
        <div className={styles.compactFigure}>
          <FigureViewer name="Fig. 3" figures={[{
            src: "/portfolio/research/jetode/transport-readout.webp", width: 1046, height: 1286,
            label: "Fig. 3",
            alt: "Four panels showing exact translation of a quadratic, depth proposals from five jets, and subcell query positions in the image",
            caption: "Adjacent jets are aligned at the receiver before exchange. At readout, each subcell phase is queried from the same five source cells.",
          }]} />
        </div>
        <h3>Fixed-step evolution</h3>
        <p>
          A shared neural field combines a learned update, LiDAR forcing and aligned transport.
          Sensor forcing acts on the center-depth term and weakens when measurements within a cell
          disagree. Two explicit midpoint steps with <i>h</i> = 0.5 give four field evaluations
          at fixed tensor shapes.
        </p>
        <Equation tex={String.raw`
          \begin{aligned}
            k_1 &= f_{\theta}(t_n,z_n), \\
            k_2 &= f_{\theta}\!\left(t_n+\tfrac h2,\ z_n+\tfrac h2 k_1\right), \\
            z_{n+1} &= z_n + h k_2.
          \end{aligned}
        `} />
        <h3>Analytic readout and sensor fusion</h3>
        <p>
          At each of four stride-two positions per cell, the center jet and its four neighbors
          propose a depth <i>v</i>. A softmax over the five sources assigns weights <i>w</i> to
          form a consensus. The spread of the proposals gives a disagreement signal. Near object
          boundaries, high disagreement reduces how far the readout moves the scalar depth
          estimate toward that consensus.
        </p>
        <Equation tex={String.raw`
          \begin{aligned}
            \bar d_{i\phi}&=\sum_q w_{iq\phi}\,v_{iq\phi}, \\
            \sum_q w_{iq\phi}&=1.
          \end{aligned}
        `} />
        <p>
          A half-resolution refinement uses RGB detail, LiDAR residuals and disagreement.
          PixelShuffle places the corrections at full resolution. The final gate <i>g</i><sub>S</sub> is
          zero at missing returns and decreases when a LiDAR reading <i>S</i> diverges from the
          refined estimate <i>D</i><sub>1</sub>.
        </p>
        <Equation number={13} tex={String.raw`
          D_{\mathrm{full}} = D_1 + g_S\,(S-D_1).
        `} />
        <FigureViewer name="Fig. S2" figures={[{
          src: "/portfolio/research/jetode/reconstruction-stages.webp", width: 1691, height: 997,
          label: "Fig. S2",
          alt: "A KITTI scene shown as RGB, sparse LiDAR, the initial depth seed, evolved jets, analytic readout, refined depth, fused depth and absolute error",
          caption: "JetODE-Medium on the second KITTI scene in Fig. 4. The depth panels share a 0–40 m scale. The RMSE labels apply to this scene.",
        }]} />
      </ArticleSection>

      <ArticleSection id="evaluation" title="Evaluation">
        <h3>Training data and augmentation</h3>
        <p>
          JetODE-Small trained on 85,898 KITTI images, cropped to the bottom 256 × 1216 pixels.
          The pipeline applied PCA color jitter, a horizontal flip with probability 0.5
          and rotations within ±5°. It kept metric depth at its original scale.
          AdamW used batches of 60. The CNN ran in BF16, while surface evolution and the loss
          calculation used FP32.
        </p>
        <h3>Training objective</h3>
        <p>
          A weighted mean squared error supervises the scalar base, corrected readout,
          refined depth and fused output. Coarse predictions are bilinearly upsampled to the
          ground-truth grid. The set <i>V</i> contains the valid ground-truth pixels in the batch.
        </p>
        <Equation number={14} tex={String.raw`
          \mathcal{L}=\frac{1}{|V|}\sum_{k=1}^{4}\omega_k
          \sum_{p\in V}(\widehat D_{k,p}-Y_p)^2
        `} />
        <p className={styles.note}>
          The loss weights from the scalar base to the fused output are 0.512, 0.64, 0.8 and 1.
        </p>
        <h3>How the benchmark counts errors</h3>
        <p>
          Each validation image contributes equally. First compute RMSE over its valid pixels,
          then average those 1,000 scores. Pooling every pixel before taking the square root gives
          more weight to densely labeled frames. For the same FP32 predictions from Small,
          the two calculations give 778.125 mm and 794.676 mm respectively.
        </p>
        <Equation tex={String.raw`
          \begin{aligned}
            R_b &= \sqrt{\frac{1}{|V_b|}\sum_{p\in V_b}(\widehat D_{bp}-Y_{bp})^2},\\
            R &= \frac{1}{1000}\sum_{b=1}^{1000}R_b.
          \end{aligned}
        `} />
      </ArticleSection>

      <ArticleSection id="results" title="Results">
        <h3>Where does the reconstruction improve?</h3>
        <DepthComparison />
        <p>
          At the edge of a parked car, one grid cell may cover both the vehicle and the
          background. A single smooth surface cannot represent that jump. Inspect the zooms
          below to see where the predictions cross a silhouette.
        </p>
        <FigureViewer name="KITTI scene comparisons" figures={sceneComparisons} />
        <h3>What do the two integration steps contribute?</h3>
        <p>
          On the Small checkpoint, RMSE before sensor fusion falls from 926.6 mm at
          initialization to 799.4 mm after one step and 780.2 mm after two. The 146.4 mm
          reduction has a paired bootstrap 95% interval of 131.1–161.8 mm. All three
          measurements use the same weights.
        </p>
        <p>
          The deployment benchmark uses batch one on a 16 GB Jetson Orin NX with mixed-precision TensorRT and CUDA
          Graphs. The full 352 × 1216 frames are scored over 1,000 KITTI validation images.
        </p>
        <div className={styles.tableWrap}>
          <table>
            <caption>KITTI validation · Paper Tables 1–2</caption>
            <thead>
              <tr>
                <th scope="col">Variant</th><th scope="col">Parameters</th>
                <th scope="col">RMSE (mm)</th><th scope="col">Median (ms)</th>
              </tr>
            </thead>
            <tbody>
              <tr><th scope="row">Mini</th><td>0.68M</td><td>800.99</td><td>34.16</td></tr>
              <tr><th scope="row">Tiny</th><td>1.90M</td><td>788.84</td><td>37.87</td></tr>
              <tr className={styles.highlight}><th scope="row">Small</th><td>6.01M</td><td>776.60</td><td>46.45</td></tr>
              <tr><th scope="row">Medium</th><td>26.1M</td><td>763.67</td><td>64.89</td></tr>
            </tbody>
          </table>
        </div>
        <p>
          On the separate KITTI test set, Medium recorded 733.18 mm RMSE and 206.49 mm
          mean absolute error. Its inverse-depth RMSE was 2.01 km<sup>−1</sup>.
        </p>
        <div className={styles.compactFigure}>
          <FigureViewer name="Fig. 5" figures={[{
            src: "/portfolio/research/jetode/stage-rmse.webp", width: 1117, height: 756,
            label: "Fig. 5",
            alt: "Per-stage RMSE bars highlight the drop from 1.355 m at the stride-four seed to 0.926 m after evolution and 0.778 m at full output",
            caption: "Stage-wise error for one trained checkpoint. The first two bars are truncated to keep the later refinement stages readable.",
          }]} />
        </div>
        <h3>Is curvature worth keeping?</h3>
        <p>
          Holding the evolved states and weights fixed, changing Small’s final readout
          from scalar to linear to quadratic gives 778.492, 778.201 and 778.125 mm RMSE
          in the supplementary experiment. The last improvement is small. The comparison
          isolates the readout of a trained model, leaving the effect of retraining each
          representation open.
        </p>
        <FigureViewer name="Geometry diagnostics" figures={diagnostics} />
        <h3>What changes on the device?</h3>
        <p>
          The main latency table reports batch-one GPU input to GPU output. At 352 × 1216,
          Small’s optimized engine takes 46.45 ms at the median and 46.70 ms at the 95th
          percentile. Host transfers and preprocessing add time outside this measurement.
        </p>
        <FigureViewer name="Runtime profiles" figures={runtimeFigures} />
        <p className={styles.note}>
          In a separate FP32 deployment study, Small runs in 71.6 ms with TensorRT and CUDA
          Graphs. The supplementary timing run (Table S14) reports 50.55 ms for mixed
          precision at 352 rows. Each timing belongs to its own profiling run.
        </p>
      </ArticleSection>

      <ArticleSection id="links" title="Links">
        <ArticleLinks links={[
          { label: "Depth completion pipeline inspector", href: "https://dynamic-jet-dc.vercel.app/" },
          { label: "KITTI depth completion benchmark", href: "https://www.cvlibs.net/datasets/kitti/eval_depth.php?benchmark=depth_completion" },
        ]} />
      </ArticleSection>
      <ArticleSection id="videos" title="Videos">
        <ArticleVideo
          src="/portfolio/research/jetode/depth-comparison.mp4"
          poster="/portfolio/research/jetode/depth-comparison.jpg"
          width={1484} height={1128} autoplay
          caption="JetODE-Small and LRRU-Mini on a 10 Hz camera–LiDAR sequence. The overlays show the source frame, prediction age and skipped frames."
        />
        <ArticleVideo
          src="/portfolio/research/jetode/pixel-lifting.mp4"
          poster="/portfolio/research/jetode/pixel-lifting.jpg"
          width={1440} height={810} autoplay
          caption="From one KITTI image to a 3D point cloud. Each pixel moves along its camera ray to the depth predicted by JetODE-Medium."
        />
      </ArticleSection>
    </>
  );
}

export function ResearchArticle({ entry }: { entry: PaperEntry }) {
  const isWrist = entry.paper === "wrist-fall";
  const paper = isWrist ? wrist : jetode;

  return (
    <article className={`${styles.layout} ${styles.paper}`}>
      <header className={styles.header}>
        <p className={styles.status}>{paper.status}</p>
        <h1>{paper.title}</h1>
        <p className={styles.question}>{paper.question}</p>
        <p className={styles.byline}>
          {isWrist ? `${wrist.authors} · HCMUT, VNU-HCM` : "Dang Nhu Phuoc · First author"}
        </p>
        <dl className={styles.findings}>
          {(isWrist ? [
            ["5,008", "Wrist IMU windows"],
            ["6,653", "Parameters"],
            ["0.8179", "Gated macro-F1"],
          ] : [
            ["776.60 mm", "Small · KITTI validation RMSE"],
            ["46.45 ms", "Small · Orin NX median"],
            ["733.18 mm", "Medium · KITTI test RMSE"],
          ]).map(([value, label]) => (
            <div key={label}><dt>{label}</dt><dd>{value}</dd></div>
          ))}
        </dl>
      </header>
      {isWrist ? (
        <FigureViewer eager name="Fig. 1" figures={[{
          src: "/portfolio/research/wrist/pipeline.webp", width: 1737, height: 765,
          label: "Fig. 1",
          alt: "Four-stage pipeline from wrist-IMU preprocessing and feature extraction to attribution-guided pruning and a two-head MLP",
          caption: "Signal preprocessing, UCI-HAR-style descriptors, fold-local feature pruning and final classification.",
        }]} />
      ) : (
        <FigureViewer eager name="JetODE architecture" figures={architecture} />
      )}
      <ArticleContents sections={isWrist ? paperOutline : [...paperOutline, { id: "videos", title: "Videos" }]} />
      {isWrist ? <WristStudy document={entry.document} /> : <JetODEStudy />}
    </article>
  );
}
