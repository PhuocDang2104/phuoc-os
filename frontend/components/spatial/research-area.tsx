"use client";

import { useEffect, useRef, useState } from "react";
import type { ScanMode } from "./config";
import { Icon } from "../ui/icon";
import { useWorkstation } from "../shell";

type PreviewOption<Mode extends string> = { mode: Mode; label: string; icon: string };

const areas: PreviewOption<ScanMode>[] = [
  { mode: "segments", label: "Segmentation", icon: "shapes" },
  { mode: "normal", label: "3D & Object", icon: "box" },
  { mode: "depth", label: "Depth", icon: "layers" },
  { mode: "lidar", label: "Sensor Fusion", icon: "radar" },
  { mode: "control", label: "Control & SLAM", icon: "route" },
];

const expertise = [
  { mode: "vision", label: "Computer Vision", icon: "scan" },
  { mode: "agents", label: "Agents, LLM, GenAI", icon: "network" },
  { mode: "machine-learning", label: "Machine Learning", icon: "layers" },
  { mode: "deep-learning", label: "Deep Learning", icon: "cpu" },
] as const;

export function ResearchArea({
  mode,
  onChange,
}: {
  mode: ScanMode;
  onChange: (mode: ScanMode) => void;
}) {
  const [topic, setTopic] = useState<(typeof expertise)[number]["mode"]>("vision");
  return (
    <div className="spatial-controls spatial-mode-controls">
      <PreviewPanel
        title="My Research Area"
        groupLabel="Research areas"
        icon="scan"
        folder="/portfolio/research/previews"
        options={areas}
        mode={mode}
        onChange={onChange}
      />
      <PreviewPanel
        title="My Expertise"
        groupLabel="Expertise topics"
        icon="layers"
        folder="/portfolio/expertise"
        options={expertise}
        mode={topic}
        onChange={setTopic}
      />
    </div>
  );
}

function PreviewPanel<Mode extends string>({
  title,
  groupLabel,
  icon,
  folder,
  options,
  mode,
  onChange,
}: {
  title: string;
  groupLabel: string;
  icon: string;
  folder: string;
  options: readonly PreviewOption<Mode>[];
  mode: Mode;
  onChange: (mode: Mode) => void;
}) {
  const video = useRef<HTMLVideoElement>(null);
  const { reducedMotion } = useWorkstation();
  const area = options.find((item) => item.mode === mode)!;
  const base = `${folder}/${mode}`;

  useEffect(() => {
    const player = video.current;
    if (!player) return;
    player.muted = true;
    let visible = true;
    const update = () => {
      if (
        !reducedMotion &&
        visible &&
        document.documentElement.dataset.heroActive !== "false" &&
        !document.hidden
      ) {
        void player.play().catch(() => {});
      } else player.pause();
    };
    window.addEventListener("phuoc:hero-visibility", update);
    document.addEventListener("visibilitychange", update);
    const observer = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      update();
    });
    observer.observe(player);
    update();
    return () => {
      window.removeEventListener("phuoc:hero-visibility", update);
      document.removeEventListener("visibilitychange", update);
      observer.disconnect();
      player.pause();
    };
  }, [mode, reducedMotion]);

  return (
    <section className="research-area" aria-label={title}>
      <header>
        <span className="research-area-mark" aria-hidden="true">
          <Icon name={icon} size={16} />
        </span>
        <h2>{title}</h2>
      </header>
      <div className="research-area-body">
        <div className="research-area-options" role="group" aria-label={groupLabel}>
          {options.map((area) => (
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
    </section>
  );
}
