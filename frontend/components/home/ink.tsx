"use client";

import { useEffect, useRef } from "react";
import { useWorkstation } from "../shell";

// Use the same pigment field at the edges of each chapter. No canvas or
// render loop is needed while the visitor reads an article or uses the city.
export function InkMist() {
  const root = useRef<HTMLDivElement>(null);
  const { reducedMotion } = useWorkstation();

  useEffect(() => {
    if (reducedMotion) return;
    const field = root.current!;
    const follow = (event: PointerEvent) => {
      if (event.pointerType === "mouse") {
        field.style.setProperty("--ink-x", `${(event.clientX / innerWidth - 0.5) * 30}px`);
      }
    };
    const drift = () => {
      const bounds = field.getBoundingClientRect();
      const progress = (innerHeight - bounds.top) / (innerHeight + bounds.height);
      field.style.setProperty("--ink-y", `${(progress - 0.5) * 115}px`);
    };
    const observer = new IntersectionObserver(([entry]) => {
      field.toggleAttribute("data-active", entry.isIntersecting);
      if (entry.isIntersecting) {
        drift();
        window.addEventListener("scroll", drift, { passive: true });
        window.addEventListener("pointermove", follow, { passive: true });
      } else {
        window.removeEventListener("scroll", drift);
        window.removeEventListener("pointermove", follow);
      }
    }, { rootMargin: "60px 0px" });
    observer.observe(field);
    return () => {
      window.removeEventListener("scroll", drift);
      window.removeEventListener("pointermove", follow);
      field.style.removeProperty("--ink-x");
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

export function ContactInk() {
  const { reducedMotion } = useWorkstation();
  const surface = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    if (reducedMotion) return;
    const canvas = surface.current!;
    const area = canvas.closest("section")!;
    const controller = new AbortController();
    const { signal } = controller;
    let renderer: Awaited<ReturnType<typeof import("./ink-renderer").createInk>> | undefined;
    let visible = false;
    let loading = false;
    let frame = 0;
    let previous = 0;
    let time = 0;
    let previousScroll = scrollY;
    let scroll = 0;

    function draw(now: number) {
      frame = 0;
      if (document.hidden || !visible || !renderer) return;
      const delta = Math.min((now - previous) / 1000, 0.05);
      if (delta >= 1 / 32) {
        previous = now;
        time += delta;
        scroll *= Math.exp(-3 * delta);
        const movement = (scrollY - previousScroll) / innerHeight;
        previousScroll = scrollY;
        scroll = Math.min(0.6, Math.max(-0.6, scroll + movement));
        renderer.draw(time, delta, scroll);
        if (!canvas.hasAttribute("data-ready")) canvas.dataset.ready = "";
      }
      frame = requestAnimationFrame(draw);
    }

    function sync() {
      cancelAnimationFrame(frame);
      if (visible && !document.hidden && renderer) frame = requestAnimationFrame(draw);
    }

    const observer = new IntersectionObserver(async ([entry]) => {
      visible = entry.isIntersecting;
      previousScroll = scrollY;
      if (visible && !loading) {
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
      sync();
    });
    const size = new ResizeObserver(() => renderer?.resize());
    observer.observe(area);
    size.observe(canvas);
    document.addEventListener("visibilitychange", sync, { signal });
    canvas.addEventListener("webglcontextlost", () => {
      visible = false;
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
  }, [reducedMotion]);

  return (
    <div className="ov-contact-atmosphere" aria-hidden="true">
      <canvas ref={surface} />
    </div>
  );
}
