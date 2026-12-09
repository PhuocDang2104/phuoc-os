"use client";

import { useEffect, useRef } from "react";
import type { ScanMode } from "./config";
import { Icon } from "../ui/icon";
import { useWorkstation } from "../shell";

const areas: { mode: ScanMode; label: string; icon: string }[] = [
  { mode: "segments", label: "Segmentation", icon: "shapes" },
  { mode: "normal", label: "3D & Object", icon: "box" },
  { mode: "depth", label: "Depth", icon: "layers" },
  { mode: "lidar", label: "Sensor Fusion", icon: "radar" },
  { mode: "control", label: "Control & SLAM", icon: "route" },
];

export function ResearchArea({
  mode,
  onChange,
}: {
  mode: ScanMode;
  onChange: (mode: ScanMode) => void;
}) {
  const video = useRef<HTMLVideoElement>(null);
  const { reducedMotion } = useWorkstation();
  const area = areas.find((item) => item.mode === mode)!;
  const base = `/portfolio/research/previews/${mode}`;

  useEffect(() => {
    const player = video.current;
    if (!player) return;
    player.muted = true;
    const update = () => {
      if (
        !reducedMotion &&
        document.documentElement.dataset.heroActive !== "false" &&
        !document.hidden
      ) {
        void player.play().catch(() => {});
      } else player.pause();
    };
    window.addEventListener("phuoc:hero-visibility", update);
    document.addEventListener("visibilitychange", update);
    update();
    return () => {
      window.removeEventListener("phuoc:hero-visibility", update);
      document.removeEventListener("visibilitychange", update);
      player.pause();
    };
  }, [mode, reducedMotion]);

  return (
    <div className="spatial-controls spatial-mode-controls research-area">
      <header>
        <span className="research-area-mark" aria-hidden="true">
          <Icon name="scan" size={16} />
        </span>
        <h2>My Research Area</h2>
      </header>
      <div className="research-area-body">
        <div className="research-area-options" role="group" aria-label="Research areas">
          {areas.map((area) => (
            <button
              key={area.mode}
              aria-pressed={mode === area.mode}
              onClick={() => onChange(area.mode)}
            >
              <Icon name={area.icon} size={13} />
              {area.label}
            </button>
          ))}
        </div>
        <figure className="research-preview">
          <video
            key={mode}
            ref={video}
            src={`${base}.mp4`}
            poster={`${base}.jpg`}
            aria-label={`${area.label} video preview`}
            autoPlay={!reducedMotion}
            muted
            loop
            playsInline
            preload="none"
            disablePictureInPicture
          />
        </figure>
      </div>
    </div>
  );
}
