"use client";

import { useEffect, useRef } from "react";
import type { Texture } from "three";

const texture = "/portfolio/achievement-curtain.webp";

async function createCloth(canvas: HTMLCanvasElement) {
  const THREE = await import("three");
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: false });
  const scene = new THREE.Scene();
  const camera = new THREE.OrthographicCamera(-1, 1, 1, -1, 0.1, 10);
  camera.position.z = 3;
  const geometry = new THREE.PlaneGeometry(2.12, 2.08, 96, 72);
  const uniforms = {
    fabric: { value: null as Texture | null },
    crop: { value: new THREE.Vector2(1, 1) },
    wind: { value: new THREE.Vector2(0.5, 0.5) },
    gust: { value: 0 },
    time: { value: 0 },
  };
  const material = new THREE.ShaderMaterial({
    uniforms,
    vertexShader: `
      uniform vec2 wind;
      uniform float gust, time;
      varying vec2 clothUv;
      varying float sheen;
      void main() {
        clothUv = uv;
        float freeCloth = pow(1.0 - uv.y, 0.9);
        vec2 delta = uv - wind;
        float falloff = exp(-dot(delta * vec2(4.7, 3.2), delta * vec2(4.7, 3.2)));
        float wave = delta.y * 17.0 + delta.x * 10.0 - time * 6.0;
        float ripple = gust * falloff * freeCloth;
        vec3 p = position;
        p.x += freeCloth * (sin(uv.y * 5.0 + time * 0.9) * 0.009 + sin(wave) * ripple);
        p.y += cos(wave) * ripple * 0.18 * sin(uv.y * 3.14159);
        sheen = 1.0 + cos(wave) * abs(ripple) * 2.6;
        gl_Position = projectionMatrix * modelViewMatrix * vec4(p, 1.0);
      }
    `,
    fragmentShader: `
      uniform sampler2D fabric;
      uniform vec2 crop;
      varying vec2 clothUv;
      varying float sheen;
      void main() {
        vec3 cloth = texture2D(fabric, (clothUv - 0.5) * crop + 0.5).rgb;
        gl_FragColor = vec4(cloth * sheen, 1.0);
        #include <colorspace_fragment>
      }
    `,
  });
  scene.add(new THREE.Mesh(geometry, material));
  const dispose = () => {
    uniforms.fabric.value?.dispose();
    geometry.dispose();
    material.dispose();
    renderer.dispose();
  };
  try {
    const image = await new THREE.TextureLoader().loadAsync(texture);
    image.colorSpace = THREE.SRGBColorSpace;
    uniforms.fabric.value = image;
    renderer.setPixelRatio(Math.min(devicePixelRatio, 1.5));
    return { renderer, scene, camera, uniforms, aspect: image.image.width / image.image.height, dispose };
  } catch (error) {
    dispose();
    throw error;
  }
}

export function MuseumCurtain({ reducedMotion }: { reducedMotion: boolean }) {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = ref.current;
    const curtain = canvas?.parentElement;
    const room = canvas?.closest<HTMLElement>(".ov-museum-scene");
    if (!canvas || !curtain || !room || reducedMotion) return;

    let cloth: Awaited<ReturnType<typeof createCloth>> | undefined;
    let initialized = false;
    let disposed = false;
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
    let lastFrame = 0;

    const draw = (now: number) => {
      frame = 0;
      if (!visible || document.hidden || !cloth) return;
      const step = Math.min(50, lastFrame ? now - lastFrame : 16.7);
      lastFrame = now;
      const follow = 1 - Math.exp(-step / 105);
      windX += (targetX - windX) * follow;
      windY += (targetY - windY) * follow;
      gust *= Math.exp(-step / 360);
      cloth.uniforms.wind.value.set(windX, 1 - windY);
      cloth.uniforms.gust.value = gust;
      cloth.uniforms.time.value = now / 1000;
      cloth.renderer.render(cloth.scene, cloth.camera);
      canvas.dataset.clothReady = "true";
      frame = requestAnimationFrame(draw);
    };
    const sync = () => {
      cancelAnimationFrame(frame);
      frame = 0;
      lastFrame = 0;
      if (visible && !document.hidden) frame = requestAnimationFrame(draw);
    };
    const fit = () => {
      if (!cloth) return;
      const width = Math.max(1, canvas.clientWidth);
      const height = Math.max(1, canvas.clientHeight);
      const ratio = width / height / cloth.aspect;
      cloth.uniforms.crop.value.set(Math.min(1, ratio), Math.min(1, 1 / ratio));
      cloth.renderer.setSize(width, height, false);
    };
    const resize = new ResizeObserver(fit);
    const observer = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      if (visible && !initialized) {
        initialized = true;
        void createCloth(canvas).then((result) => {
          if (disposed) {
            result.dispose();
            return;
          }
          cloth = result;
          fit();
          sync();
        }).catch(() => {
          // The CSS fabric image stays visible when WebGL is unavailable.
        });
      }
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
        const impulse = Math.max(-0.085, Math.min(0.085, (targetX - previousX) * 2.8));
        gust = Math.max(-0.20, Math.min(0.20, gust + impulse));
      }
      previousX = targetX;
      lastMove = now;
    };

    const loseContext = () => {
      cancelAnimationFrame(frame);
      delete canvas.dataset.clothReady;
      cloth?.dispose();
      cloth = undefined;
    };
    canvas.addEventListener("webglcontextlost", loseContext);
    resize.observe(canvas);
    observer.observe(room);
    room.addEventListener("pointermove", move, { passive: true });
    document.addEventListener("visibilitychange", sync);
    return () => {
      disposed = true;
      cancelAnimationFrame(frame);
      drop?.cancel();
      delete canvas.dataset.clothReady;
      canvas.removeEventListener("webglcontextlost", loseContext);
      cloth?.dispose();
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
