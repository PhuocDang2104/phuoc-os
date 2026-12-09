"use client";

import { useEffect, useRef } from "react";
import { useWorkstation } from "../shell";

type Star = {
  x: number;
  y: number;
  size: number;
  phase: number;
  speed: number;
  tint: string;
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
    let stars: Star[] = [];

    function draw(now: number) {
      frame = 0;
      ctx.clearRect(0, 0, width, height);
      const time = reducedMotion ? 0 : now / 1000;
      for (const star of stars) {
        const pulse = (1 + Math.sin(star.phase + time * star.speed)) / 2;
        const x = star.x * width + Math.sin(time * 0.15 + star.phase) * 7;
        const y = star.y * height + Math.cos(time * 0.12 + star.phase) * 5;
        ctx.globalAlpha = 0.12 + pulse * 0.72;
        ctx.fillStyle = star.tint;
        ctx.beginPath();
        ctx.arc(x, y, star.size, 0, Math.PI * 2);
        ctx.fill();
        if (star.size > 1.15 && pulse > 0.65) {
          const ray = star.size * 3.3;
          ctx.globalAlpha = (pulse - 0.65) * 1.4;
          ctx.fillRect(x - ray, y - 0.35, ray * 2, 0.7);
          ctx.fillRect(x - 0.35, y - ray, 0.7, ray * 2);
        }
      }
      ctx.globalAlpha = 1;
      if (visible && !document.hidden && !reducedMotion) frame = requestAnimationFrame(draw);
    }

    function sync() {
      cancelAnimationFrame(frame);
      frame = 0;
      if (visible && !document.hidden) draw(performance.now());
    }

    function resize() {
      const bounds = surface.getBoundingClientRect();
      width = bounds.width;
      height = bounds.height;
      const dpr = Math.min(devicePixelRatio || 1, 1.6);
      surface.width = Math.round(width * dpr);
      surface.height = Math.round(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      const quantity = Math.min(134, Math.round(40 + width / 15));
      stars = Array.from({ length: quantity }, () => ({
        x: Math.random(),
        y: Math.random(),
        size: 0.42 + Math.random() ** 2.6 * 1.12,
        phase: Math.random() * Math.PI * 2,
        speed: 0.38 + Math.random() * 1.35,
        tint: Math.random() > 0.3 ? "#fff" : "#c9a7ff",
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
