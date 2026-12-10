"use client";

import { useEffect, useRef } from "react";

const texture = "/portfolio/achievement-curtain.webp";

export function MuseumCurtain({ reducedMotion }: { reducedMotion: boolean }) {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = ref.current;
    const curtain = canvas?.parentElement;
    const room = canvas?.closest<HTMLElement>(".ov-museum-scene");
    const ctx = canvas?.getContext("2d", { alpha: false });
    if (!canvas || !curtain || !room || !ctx || reducedMotion) return;

    const image = new Image();
    image.src = texture;
    let visible = false;
    let frame = 0;
    let gust = 0;
    let targetX = 0.5;
    let targetY = 0.5;
    let windX = targetX;
    let windY = targetY;
    let lastMove = 0;
    let previousX = 0;
    let drop: Animation | undefined;

    const draw = (now: number) => {
      frame = 0;
      if (!visible || document.hidden || !image.naturalWidth) return;
      const { width, height } = canvas;
      const scale = Math.max(width / image.width, height / image.height) * 1.10;
      const sourceWidth = width / scale;
      const sourceHeight = height / scale;
      const left = (image.width - sourceWidth) / 2;
      const top = (image.height - sourceHeight) / 2;
      windX += (targetX - windX) * 0.07;
      windY += (targetY - windY) * 0.07;
      gust *= 0.94;
      const time = now / 1000;
      const rows = 36;
      const columns = 16;

      for (let row = 0; row < rows; row++) {
        const y = row / rows;
        const py = Math.floor(y * height);
        const h = Math.floor((row + 1) * height / rows) - py;
        const sway = Math.sin(y * 4 - time * 0.9) * y * 0.003;
        const dy = y - windY;
        const ripple = Math.sin(dy * 9 - time * 4) * gust * Math.exp(-7 * dy * dy) * y;
        for (let col = 0; col < columns; col++) {
          const x = col / columns;
          const px = Math.floor(x * width);
          const w = Math.floor((col + 1) * width / columns) - px;
          const near = x - windX;
          const far = near + 1 / columns;
          const start = ripple * Math.exp(-20 * near * near);
          const end = ripple * Math.exp(-20 * far * far);
          ctx.drawImage(
            image, left + px / scale + (sway + start) * sourceWidth, top + py / scale,
            w / scale + (end - start) * sourceWidth, h / scale, px, py, w, h,
          );
        }
      }
      canvas.dataset.clothReady = "true";
      frame = requestAnimationFrame(draw);
    };
    const sync = () => {
      cancelAnimationFrame(frame);
      frame = 0;
      if (visible && !document.hidden) frame = requestAnimationFrame(draw);
    };
    const resize = new ResizeObserver(() => {
      const scale = Math.min(1, 1080 / canvas.clientWidth);
      canvas.width = Math.max(1, Math.round(canvas.clientWidth * scale));
      canvas.height = Math.max(1, Math.round(canvas.clientHeight * scale));
    });
    const observer = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      if (visible && !drop) {
        drop = curtain.animate(
          [
            { transform: "translateY(-100%)", offset: 0, easing: "cubic-bezier(.55,.03,.92,.61)" },
            { transform: "translateY(0) scaleY(1.025)", offset: 0.58, easing: "cubic-bezier(.16,.65,.35,1)" },
            { transform: "translateY(-2.6%) scaleY(1.028)", offset: 0.72, easing: "ease-in" },
            { transform: "translateY(0) scaleY(1.009)", offset: 0.85, easing: "ease-out" },
            { transform: "translateY(-0.6%) scaleY(1.007)", offset: 0.92, easing: "ease-in" },
            { transform: "none", offset: 1 },
          ],
          { duration: 1080 },
        );
      }
      sync();
    });
    const move = (event: PointerEvent) => {
      if (event.pointerType !== "mouse") return;
      const box = room.getBoundingClientRect();
      const now = performance.now();
      targetX = (event.clientX - box.x) / box.width;
      targetY = (event.clientY - box.y) / box.height;
      if (now - lastMove < 110) {
        const impulse = Math.max(-0.035, Math.min(0.035, (targetX - previousX) * 1.3));
        gust = Math.max(-0.044, Math.min(0.044, gust + impulse));
      }
      previousX = targetX;
      lastMove = now;
    };

    image.addEventListener("load", sync);
    resize.observe(canvas);
    observer.observe(room);
    room.addEventListener("pointermove", move, { passive: true });
    document.addEventListener("visibilitychange", sync);
    return () => {
      cancelAnimationFrame(frame);
      drop?.cancel();
      delete canvas.dataset.clothReady;
      image.removeEventListener("load", sync);
      room.removeEventListener("pointermove", move);
      document.removeEventListener("visibilitychange", sync);
      resize.disconnect();
      observer.disconnect();
    };
  }, [reducedMotion]);

  return (
    <div className="ov-museum-curtain" aria-hidden="true">
      <canvas ref={ref} />
    </div>
  );
}
