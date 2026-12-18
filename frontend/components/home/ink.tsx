"use client";

import { useEffect, useRef } from "react";
import { useWorkstation } from "../shell";

const clamp = (x: number) => Math.max(0, Math.min(1, x));
const ease = (x: number) => x * x * (3 - 2 * x);

// The sticky banner stays at the same viewport position during its reveal.
// Read its native scroll timeline. Other sections travel through the viewport.
function flowPosition(field: HTMLElement, track: HTMLElement | null) {
  if (track?.dataset.scrollReady === "true") {
    return ease(clamp((Number(track.dataset.progress ?? 0) - 0.44) / 0.48));
  }
  const box = field.getBoundingClientRect();
  return ease(clamp((innerHeight - box.top) / (innerHeight + box.height)));
}

// Reading sections only need compositor translations. Move the two banks in the
// same direction and let their separate travel distances give a sense of depth.
export function InkMist() {
  const root = useRef<HTMLDivElement>(null);
  const { reducedMotion } = useWorkstation();

  useEffect(() => {
    if (reducedMotion) return;
    const field = root.current!;
    const drift = () => {
      const progress = flowPosition(field, null);
      field.style.setProperty("--ink-y", `${(progress - 0.5) * Math.min(innerHeight * 0.18, 145)}px`);
    };
    const observer = new IntersectionObserver(([entry]) => {
      field.toggleAttribute("data-active", entry.isIntersecting);
      if (entry.isIntersecting) {
        drift();
        window.addEventListener("scroll", drift, { passive: true });
        window.addEventListener("resize", drift);
      } else {
        window.removeEventListener("scroll", drift);
        window.removeEventListener("resize", drift);
      }
    }, { rootMargin: "60px 0px" });
    observer.observe(field);
    return () => {
      window.removeEventListener("scroll", drift);
      window.removeEventListener("resize", drift);
      observer.disconnect();
      field.removeAttribute("data-active");
      field.style.removeProperty("--ink-y");
    };
  }, [reducedMotion]);

  return (
    <div className="ink-mist" ref={root} aria-hidden="true">
      <span />
      <span />
    </div>
  );
}

export function InkStream({ banner = false }: { banner?: boolean }) {
  const { reducedMotion } = useWorkstation();
  const surface = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    if (reducedMotion) return;
    const canvas = surface.current!;
    const area = canvas.closest<HTMLElement>(banner ? ".home-portal" : ".ov-contact")!;
    const track = banner ? area.closest<HTMLElement>(".home-hero-track") : null;
    const controller = new AbortController();
    const { signal } = controller;
    let renderer: Awaited<ReturnType<typeof import("./ink-renderer").createInk>> | undefined;
    let inViewport = false;
    let loading = false;
    let frame = 0;
    let previous = 0;
    let time = 0;
    let position = flowPosition(area, track);
    let velocity = 0;
    let target = position;
    let dirty = true;
    const invalidate = () => {
      dirty = true;
    };
    const visible = () => inViewport && !document.hidden && !(
      track?.dataset.scrollReady === "true" && document.documentElement.dataset.heroActive === "true"
    );

    function draw(now: number) {
      frame = 0;
      if (!visible() || !renderer) return;
      const delta = Math.min((now - previous) / 1000, 0.064);
      // Critical damping has no overshoot. Stopping the wheel leaves the water
      // downstream instead of reversing the displacement as the velocity fades.
      if (delta >= (Math.abs(target - position) > 0.001 || dirty ? 1 / 65 : 1 / 32)) {
        previous = now;
        if (dirty || track?.dataset.scrollReady === "true") {
          dirty = false;
          target = flowPosition(area, track);
        }
        const speed = banner ? 9 : 7;
        const distance = position - target;
        const impulse = velocity + speed * distance;
        const decay = Math.exp(-speed * delta);
        position = target + (distance + impulse * delta) * decay;
        velocity = (velocity - speed * impulse * delta) * decay;
        time += delta;
        renderer.draw(time, delta, position, banner);
        if (!canvas.hasAttribute("data-ready")) canvas.dataset.ready = "";
      }
      frame = requestAnimationFrame(draw);
    }

    async function sync() {
      cancelAnimationFrame(frame);
      if (!visible()) return;
      // Keep the city as the only active WebGL scene before the opening.
      if (!loading) {
        position = track?.dataset.scrollReady === "true" ? 0 : flowPosition(area, track);
        loading = true;
        try {
          const { createInk } = await import("./ink-renderer");
          if (signal.aborted) return;
          const ink = await createInk(canvas);
          if (signal.aborted) return ink.dispose();
          renderer = ink;
          renderer.resize();
          area.addEventListener("pointermove", ink.stir, { passive: true, signal });
        } catch {
          // Keep the CSS pigment layer on devices without a working WebGL context.
          return;
        }
      }
      if (visible() && renderer) {
        previous = performance.now();
        invalidate();
        frame = requestAnimationFrame(draw);
      }
    }
    const observer = new IntersectionObserver(([entry]) => {
      inViewport = entry.isIntersecting;
      sync();
    });
    const size = new ResizeObserver(() => {
      renderer?.resize();
      invalidate();
      if (banner) sync();
    });
    window.addEventListener("scroll", invalidate, { passive: true, signal });
    if (banner) window.addEventListener("phuoc:hero-visibility", sync, { signal });
    observer.observe(area);
    size.observe(canvas);
    document.addEventListener("visibilitychange", sync, { signal });
    canvas.addEventListener("webglcontextlost", () => {
      inViewport = false;
      observer.disconnect();
      cancelAnimationFrame(frame);
      delete canvas.dataset.ready;
    }, { signal });

    return () => {
      controller.abort();
      observer.disconnect();
      size.disconnect();
      cancelAnimationFrame(frame);
      renderer?.dispose();
      delete canvas.dataset.ready;
    };
  }, [banner, reducedMotion]);

  return (
    <div className={banner ? "ov-banner-stream" : "ov-contact-atmosphere"} aria-hidden="true">
      <canvas ref={surface} />
    </div>
  );
}
