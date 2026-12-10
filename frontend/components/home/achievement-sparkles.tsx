"use client";

import { useEffect, useRef } from "react";
import { useWorkstation } from "../shell";

type Star = {
  x: number;
  y: number;
  size: number;
  phase: number;
  speed: number;
  fall: number;
};

export function AchievementSparkles() {
  const canvas = useRef<HTMLCanvasElement>(null);
  const { reducedMotion } = useWorkstation();

  useEffect(() => {
    const element = canvas.current;
    const context = element?.getContext("2d");
    if (!element || !context) return;
    const surface = element;
    const ctx = context;

    let width = 0;
    let height = 0;
    let frame = 0;
    let visible = false;
    let elapsed = 0;
    let previous = 0;
    let stars: Star[] = [];

    function draw(now: number) {
      frame = 0;
      ctx.clearRect(0, 0, width, height);
      if (previous && !reducedMotion) elapsed += Math.min((now - previous) / 1000, 0.05);
      previous = now;
      ctx.fillStyle = "#e2e2ea";
      for (const star of stars) {
        const pulse = ((1 + Math.sin(star.phase + elapsed * star.speed)) / 2) ** 2;
        const x = star.x * width + Math.sin(elapsed * 0.24 + star.phase) * 8;
        const y = (star.y * (height + 80) + elapsed * star.fall) % (height + 80) - 40;
        ctx.globalAlpha = 0.25 + pulse * 0.70;
        ctx.beginPath();
        ctx.arc(x, y, star.size, 0, Math.PI * 2);
        ctx.fill();
        if (star.size > 1.1 && pulse > 0.42) {
          const ray = star.size * (1.4 + pulse * 1.6);
          ctx.globalAlpha = (pulse - 0.42) * 0.86;
          ctx.fillRect(x - ray, y - 0.3, ray * 2, 0.6);
          ctx.fillRect(x - 0.3, y - ray, 0.6, ray * 2);
        }
      }
      ctx.globalAlpha = 1;
      if (visible && !document.hidden && !reducedMotion) frame = requestAnimationFrame(draw);
    }

    function sync() {
      cancelAnimationFrame(frame);
      frame = 0;
      previous = 0;
      if (visible && !document.hidden) draw(performance.now());
    }

    function resize() {
      const bounds = surface.getBoundingClientRect();
      width = bounds.width;
      height = bounds.height;
      const dpr = Math.min(devicePixelRatio || 1, 1.5, Math.sqrt(3_500_000 / Math.max(1, width * height)));
      surface.width = Math.round(width * dpr);
      surface.height = Math.round(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      const quantity = Math.min(88, Math.round(20 + width * height / 26000));
      stars = Array.from({ length: quantity }, () => ({
        x: Math.random(),
        y: Math.random(),
        size: 0.52 + Math.random() ** 2.35 * 0.95,
        phase: Math.random() * Math.PI * 2,
        speed: 0.9 + Math.random() * 2.5,
        fall: 6 + Math.random() ** 2 * 15,
      }));
      sync();
    }

    const intersection = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      sync();
    });
    const dimensions = new ResizeObserver(resize);
    intersection.observe(element);
    dimensions.observe(element);
    document.addEventListener("visibilitychange", sync);
    return () => {
      intersection.disconnect();
      dimensions.disconnect();
      document.removeEventListener("visibilitychange", sync);
      cancelAnimationFrame(frame);
    };
  }, [reducedMotion]);

  return <canvas ref={canvas} className="ov-museum-stars" aria-hidden="true" />;
}
