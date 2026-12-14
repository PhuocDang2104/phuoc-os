"use client";

import { useEffect, useRef } from "react";

interface Wake {
  x: number;
  y: number;
  impulse: number;
  force: number;
  age: number;
}

const clamp = (v: number, low: number, high: number) => Math.min(high, Math.max(low, v));

// A pair of counter-rotating vortices bends the ink around each scroll impulse.
// Work in a small, aspect-correct field. The browser interpolates the soft density.
function paint(image: ImageData, wake: Wake[], phase: number, page: boolean) {
  const { width, height, data } = image;
  const aspect = width / height;
  const radius = Math.min(0.34, aspect * 0.48);
  let pixel = 0;
  for (let row = 0; row < height; row++) {
    for (let col = 0; col < width; col++) {
      let x = col / width;
      let y = row / height;
      let glow = 0;
      for (const puff of wake) {
        const dx = (x - puff.x) * aspect / radius;
        const dy = (y - puff.y) / radius;
        const r2 = dx * dx + dy * dy;
        if (r2 > 5) continue;
        const falloff = Math.exp(-1.65 * r2);
        const strength = puff.impulse * falloff;
        x += strength * 3.3 * dx * dy * radius / aspect;
        y += strength * (1 - 3.3 * dx * dx) * radius;
        glow += Math.abs(strength);
      }
      // Domain warping keeps the light in narrow folds with softer edges.
      const edge = (x - 0.5) * 2;
      const curl = Math.sin(4.8 * x + 3.8 * y + phase);
      const line = y - 0.52 + 0.28 * edge + 0.19 * curl + 0.09 * Math.sin(10 * x - 4 * y + 2 * curl);
      const fold = line + 0.12 * Math.sin(7 * x + 5 * line - 0.7 * phase);
      const silk = 0.46 * Math.exp(-19 * line * line) + 0.28 * Math.exp(-172 * fold * fold)
        + 0.26 * Math.exp(-1850 * line * line);
      const density = (page ? 0 : (0.036 + 0.09 * edge * edge) * silk)
        + glow * ((page ? 0.16 : 0.084) + 0.18 * silk + 0.057 * Math.sin(25 * fold + 2.5 * curl));
      data[pixel++] = 171;
      data[pixel++] = 161;
      data[pixel++] = 197;
      data[pixel++] = Math.min(49, Math.max(0, density * 255));
    }
  }
}

export function ScrollFlow({ intro = false, page = false }: { intro?: boolean; page?: boolean }) {
  const canvas = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const surface = canvas.current!;
    const ctx = surface.getContext("2d");
    if (!ctx) return;
    const region = surface.closest<HTMLElement>(page ? ".os-shell" : intro ? ".home-hero-track" : ".portfolio-overview")!;
    const end = region.querySelector(".ov-achievements");
    const wake: Wake[] = [];
    let image: ImageData;
    let frame = 0;
    let previous = 0;
    let lastY = scrollY;
    let point = { x: innerWidth * 0.8, y: innerHeight * 0.48 };

    function locate(event: MouseEvent | TouchEvent) {
      const pos = "touches" in event ? event.touches[0] : event;
      if (pos) point = { x: pos.clientX, y: pos.clientY };
    }

    const draw = (now: number) => {
      frame = 0;
      if (document.hidden || !surface.clientWidth) return;
      const rect = surface.getBoundingClientRect();
      const delta = scrollY - lastY;
      lastY = scrollY;
      if (rect.top > innerHeight || rect.bottom < 0 || (end && end.getBoundingClientRect().top <= 0)) return;
      if (intro && region.dataset.scrollReady === "true") {
        const bounds = region.getBoundingClientRect();
        if (-bounds.top < (bounds.height - rect.height) * 0.4) return;
      }

      const width = clamp(Math.round(rect.width / 7), 84, 224);
      const height = clamp(Math.round(rect.height / 7), 64, 170);
      if (!image || width !== image.width || height !== image.height) {
        surface.width = width;
        surface.height = height;
        image = ctx.createImageData(width, height);
      }
      const dt = Math.min(2, (now - previous) / 1000);
      previous = now;
      for (let i = wake.length - 1; i >= 0; i--) {
        const puff = wake[i];
        puff.age += dt;
        puff.force *= Math.exp(-3.6 * dt);
        puff.impulse += (puff.force - puff.impulse) * (1 - Math.exp(-21 * dt));
        puff.y -= 0.23 * puff.impulse * dt;
        if (Math.abs(puff.impulse) + Math.abs(puff.force) < 0.004) wake.splice(i, 1);
      }
      if (delta) {
        const u = clamp((point.x - rect.left) / rect.width, 0.04, 0.96);
        const x = page ? (u < 0.5 ? 0.055 : 0.945) : u;
        const y = clamp((point.y - rect.top) / rect.height, 0.12, 0.88);
        const last = wake[0];
        if (!last || last.age > 0.26 || Math.abs(x - last.x) + Math.abs(y - last.y) > 0.17) {
          wake.unshift({ x, y, impulse: 0, force: 0, age: 0 });
          if (wake.length > 3) wake.pop();
        }
        const amount = Math.sign(delta) * Math.min(0.32, Math.abs(delta) / 330);
        wake[0].force = clamp(wake[0].force + amount, -0.55, 0.55);
      }
      if (page && !wake.length) {
        ctx.clearRect(0, 0, width, height);
        return;
      }
      paint(image, wake, 0.7 + scrollY / innerHeight * 0.27, page);
      ctx.putImageData(image, 0, 0);
      if (wake.length) schedule();
    };
    function schedule() {
      if (!frame) frame = requestAnimationFrame(draw);
    }
    const observer = new ResizeObserver(schedule);
    observer.observe(surface);
    window.addEventListener("wheel", locate, { passive: true });
    window.addEventListener("touchstart", locate, { passive: true });
    window.addEventListener("scroll", schedule, { passive: true });
    document.addEventListener("visibilitychange", schedule);
    schedule();
    return () => {
      cancelAnimationFrame(frame);
      observer.disconnect();
      window.removeEventListener("wheel", locate);
      window.removeEventListener("touchstart", locate);
      window.removeEventListener("scroll", schedule);
      document.removeEventListener("visibilitychange", schedule);
    };
  }, [intro, page]);

  return <div className={page ? "ov-flow ov-flow-page" : "ov-flow"} aria-hidden="true"><canvas ref={canvas} /></div>;
}
