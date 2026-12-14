"use client";

import { useEffect, useRef, useState } from "react";
import { ArrowUpRight, ChevronLeft, ChevronRight, Minus, Plus, RotateCcw, Scan } from "lucide-react";
import { ArticleSection } from "./article-parts";
import type { TourAction } from "./seoul-renderer";
import styles from "./seoul-tour.module.css";

// Approximate capture anchors from the original Seoul release manifest, in GLB coordinates.
const anchors = [
  [0, "Entrance", "3.1752,1,-0.1688"],
  [1, "Kitchen", "2.9384,1,1.1108"],
  [2, "Living room", "0.8566,1,1.6453"],
  [3, "Balcony", "-1.4204,1,1.6856"],
  [4, "Hallway", "0.6157,1,-0.7831"],
  [5, "Bathroom", "0.5149,1,-1.5908"],
  [6, "Alcove", "-1.1465,1,-0.5748"],
  [7, "Bedroom", "-1.1984,1,-1.7587"],
] as const;
const controls = [
  ["left", "Rotate left", ChevronLeft], ["right", "Rotate right", ChevronRight],
  ["farther", "Zoom out", Minus], ["closer", "Zoom in", Plus],
  ["plan", "View from above", Scan], ["reset", "Reset view", RotateCcw],
] as const;

export function SeoulTour() {
  const canvas = useRef<HTMLCanvasElement>(null);
  const frame = useRef<HTMLIFrameElement>(null);
  const action = useRef<((command: TourAction) => void) | null>(null);
  const [phase, setPhase] = useState<"loading" | "ready" | "fallback">("loading");
  const [camera, setCamera] = useState(2);

  useEffect(() => {
    const element = canvas.current!;
    const controller = new AbortController();
    const { signal } = controller;
    const observer = new IntersectionObserver(async ([entry]) => {
      if (!entry.isIntersecting || signal.aborted) return;
      observer.disconnect();
      try {
        const { openApartment } = await import("./seoul-renderer");
        if (signal.aborted) return;
        const act = await openApartment(element, signal);
        if (signal.aborted) return;
        action.current = act;
        setPhase("ready");
      } catch {
        if (!signal.aborted) setPhase("fallback");
      }
    }, { rootMargin: "160px" });
    observer.observe(element);
    return () => {
      action.current = null;
      observer.disconnect();
      controller.abort();
    };
  }, []);

  useEffect(() => {
    const viewer = frame.current!;
    function receive(event: MessageEvent) {
      if (event.source !== viewer.contentWindow || event.origin !== location.origin) return;
      const { height, type } = event.data ?? {};
      if (type === "estagent:height" && Number.isFinite(height)) {
        viewer.style.height = Math.max(200, Math.min(1240, height)) + "px";
      }
    }
    window.addEventListener("message", receive);
    return () => window.removeEventListener("message", receive);
  }, []);

  function lookInside(id: number) {
    const viewer = frame.current!;
    setCamera(id);
    // The visitor may already have switched rooms from inside the embedded viewer.
    viewer.contentWindow?.postMessage({ type: "estagent:select", id }, location.origin);
    const destination = window.innerWidth < 720 ? viewer : document.getElementById("vision");
    destination?.scrollIntoView({ block: "start" });
    viewer.focus({ preventScroll: true });
  }

  return (
    <>
      <ArticleSection id="seoul" title="Inside the Seoul apartment">
        <div className={styles.toolbar}>
          <span>{phase === "ready" ? "Drag to orbit · Select a camera to see its view" :
            phase === "loading" ? "Loading the 3D model…" : "Static preview · 3D requires WebGL 2"}</span>
          <a href="https://estagent.duckdns.org/demos/seoul-apartment" target="_blank" rel="noreferrer">
            Full tour <ArrowUpRight size={15} />
          </a>
        </div>
        <div className={styles.model} data-phase={phase}>
          <canvas ref={canvas} aria-label="Seoul apartment in 3D. Arrow keys rotate and zoom. Home resets the view." tabIndex={phase === "ready" ? 0 : -1} />
          {anchors.map(([id, name, position]) => (
            <button key={id} data-anchor={position} aria-label={"See " + name + " predictions"}
              className={styles.pin} onClick={() => lookInside(id)}>
              {String(id + 1).padStart(2, "0")}<span>{name}</span>
            </button>
          ))}
        </div>
        <div className={styles.controls} role="group" aria-label="Apartment controls">
          {phase === "ready" ? controls.map(([id, title, Icon]) => (
            <button key={id} type="button" title={title} aria-label={title} onClick={() => action.current?.(id)}>
              <Icon size={17} />
            </button>
          )) : <a href="#vision">Explore the eight panorama views ↓</a>}
        </div>
      </ArticleSection>
      <ArticleSection id="vision" title="Depth and scene segmentation">
        <p>
          Drag any image to turn the camera. RT-MonoDepth-S estimates relative depth from a single view.
          Brighter areas are closer. SegFormer-B0 labels surfaces and furniture in the same image.
        </p>
        <iframe className={styles.vision} ref={frame} loading="lazy" title="Seoul depth and semantic segmentation"
          src={"/portfolio/projects/estagent/vision/index.html?camera=" + camera}
          onLoad={e => {
            const view = e.currentTarget.contentDocument?.querySelector("main");
            if (view) e.currentTarget.style.height = view.offsetHeight + "px";
          }} />
        <p className={styles.caption}>
          The first view in each room is saved. Moving the camera runs both models on the server.
          Glass and reflections can confuse the predictions. This experiment leaves the original 3D geometry unchanged.
        </p>
      </ArticleSection>
    </>
  );
}
