"use client";

import { useState } from "react";
import type { CSSProperties } from "react";
import Image from "next/image";
import { ChevronsLeftRight } from "lucide-react";

const source = "/portfolio/research/jetode";

export function DepthComparison() {
  const [split, setSplit] = useState(47);

  return (
    <figure className="paper-figure">
      <div className="depth-comparison" style={{ "--split": `${split}%` } as CSSProperties}>
        <Image
          src={`${source}/kitti-depth.webp`}
          width={1064}
          height={224}
          alt="JetODE's dense depth prediction of a street lined with parked cars"
          unoptimized
          loading="eager"
        />
        <Image
          className="depth-comparison-rgb"
          src={`${source}/kitti-rgb.webp`}
          width={1064}
          height={224}
          alt="RGB input of the same street"
          unoptimized
          loading="eager"
        />
        <div className="depth-comparison-labels" aria-hidden="true">
          <span>RGB input</span>
          <span>Predicted depth</span>
        </div>
        <span className="depth-comparison-divider" aria-hidden="true">
          <span><ChevronsLeftRight size={16} /></span>
        </span>
        <input
          type="range"
          min={0}
          max={100}
          value={split}
          onChange={(event) => setSplit(event.currentTarget.valueAsNumber)}
          aria-label="Compare RGB input and predicted depth"
          aria-valuetext={`${split}% RGB input, ${100 - split}% predicted depth`}
        />
      </div>
      <figcaption>
        <span>Fig. 4</span>
        A KITTI validation frame and JetODE-Medium’s prediction. The box marks the crop used for error analysis in the paper. Drag the divider to compare.
      </figcaption>
    </figure>
  );
}
