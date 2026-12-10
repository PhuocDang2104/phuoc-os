"use client";

import Image from "next/image";
import { useEffect, useRef } from "react";
import { overviewJourney } from "@/lib/overview";

// The burn edge follows the paper-dissolve treatment in the event portfolio.
const vertexSource = `
attribute vec2 position;
varying vec2 uv;
void main() {
  uv = position * .5 + .5;
  gl_Position = vec4(position, 0., 1.);
}`;

const fragmentSource = `
precision highp float;
varying vec2 uv;
uniform sampler2D beforeImage;
uniform sampler2D afterImage;
uniform vec2 frameSize;
uniform vec2 beforeSize;
uniform vec2 afterSize;
uniform float progress;
uniform float seed;

float hash(vec2 p) {
  return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453);
}
float noise(vec2 p) {
  vec2 i = floor(p);
  vec2 f = fract(p);
  vec2 u = f * f * (3. - 2. * f);
  return mix(mix(hash(i), hash(i + vec2(1., 0.)), u.x),
             mix(hash(i + vec2(0., 1.)), hash(i + vec2(1., 1.)), u.x), u.y);
}
float fbm(vec2 p) {
  float value = 0.;
  float weight = .5;
  for (int i = 0; i < 5; i++) {
    value += weight * noise(p);
    p = p * 2.03 + vec2(19.1, 7.7);
    weight *= .5;
  }
  return value;
}
vec4 cover(sampler2D image, vec2 size) {
  float imageAspect = size.x / size.y;
  float frameAspect = frameSize.x / frameSize.y;
  vec2 crop = vec2(min(1., frameAspect / imageAspect), min(1., imageAspect / frameAspect));
  return texture2D(image, (uv - .5) * crop + vec2(.5, .5 + .07 * (1. - crop.y)));
}
void main() {
  vec4 before = cover(beforeImage, beforeSize);
  vec4 after = cover(afterImage, afterSize);
  if (progress <= .001) { gl_FragColor = before; return; }
  if (progress >= .999) { gl_FragColor = after; return; }
  float aspect = frameSize.x / frameSize.y;
  vec2 p = (uv - vec2(.53, .59)) * vec2(aspect, 1.);
  float irregularity = fbm(p * 7.5 + seed * 5.1) - .5;
  float fine = noise(p * 67. + seed) - .5;
  float radius = mix(-.16, length(vec2(aspect * .65, .72)) + .16, progress);
  float edge = length(p) + irregularity * .19 + fine * .012 - radius;
  float reveal = 1. - smoothstep(-.003, .003, edge);
  vec3 color = mix(before.rgb, after.rgb, reveal);
  float ash = (1. - smoothstep(.006, .055, edge)) * step(0., edge);
  color *= 1. - ash * .84;
  float ember = exp(-abs(edge) * 105.);
  float heat = exp(-abs(edge) * 340.);
  float flicker = .78 + .22 * noise(p * 53. + progress * 8.);
  color += vec3(1., .32, .025) * ember * 1.3 * flicker;
  color = mix(color, vec3(1., .94, .73), heat * .95);
  gl_FragColor = vec4(color, 1.);
}`;

function createBurnRenderer(canvas: HTMLCanvasElement, photos: HTMLImageElement[]) {
  const gl = canvas.getContext("webgl", { alpha: false, antialias: false });
  if (!gl) return;

  const program = gl.createProgram();
  const buffer = gl.createBuffer();
  const shaders: WebGLShader[] = [];
  const textures: WebGLTexture[] = [];
  const dispose = () => {
    textures.forEach((texture) => gl.deleteTexture(texture));
    shaders.forEach((shader) => gl.deleteShader(shader));
    gl.deleteBuffer(buffer);
    gl.deleteProgram(program);
  };

  try {
    if (!program || !buffer) throw new Error("Burn renderer unavailable");
    for (const [type, source] of [
      [gl.VERTEX_SHADER, vertexSource],
      [gl.FRAGMENT_SHADER, fragmentSource],
    ] as const) {
      const shader = gl.createShader(type);
      if (!shader) throw new Error("Burn shader unavailable");
      shaders.push(shader);
      gl.shaderSource(shader, source);
      gl.compileShader(shader);
      if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) throw new Error("Burn shader failed");
      gl.attachShader(program, shader);
    }
    gl.linkProgram(program);
    if (!gl.getProgramParameter(program, gl.LINK_STATUS)) throw new Error("Burn program failed");
    gl.useProgram(program);
    gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW);
    const position = gl.getAttribLocation(program, "position");
    gl.enableVertexAttribArray(position);
    gl.vertexAttribPointer(position, 2, gl.FLOAT, false, 0, 0);
    gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, true);

    for (const photo of photos) {
      const texture = gl.createTexture();
      if (!texture) throw new Error("Burn texture unavailable");
      textures.push(texture);
      gl.bindTexture(gl.TEXTURE_2D, texture);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, photo);
    }

    const uniform = (name: string) => gl.getUniformLocation(program, name);
    const frameSize = uniform("frameSize");
    const beforeSize = uniform("beforeSize");
    const afterSize = uniform("afterSize");
    const progressUniform = uniform("progress");
    const seed = uniform("seed");
    gl.uniform1i(uniform("beforeImage"), 0);
    gl.uniform1i(uniform("afterImage"), 1);

    return {
      dispose,
      render(before: number, after: number, progress: number) {
        const beforePhoto = photos[before];
        const afterPhoto = photos[after];
        gl.viewport(0, 0, canvas.width, canvas.height);
        gl.uniform2f(frameSize, canvas.width, canvas.height);
        gl.uniform2f(beforeSize, beforePhoto.naturalWidth, beforePhoto.naturalHeight);
        gl.uniform2f(afterSize, afterPhoto.naturalWidth, afterPhoto.naturalHeight);
        gl.uniform1f(progressUniform, progress);
        gl.uniform1f(seed, before + 1);
        gl.activeTexture(gl.TEXTURE0);
        gl.bindTexture(gl.TEXTURE_2D, textures[before]);
        gl.activeTexture(gl.TEXTURE1);
        gl.bindTexture(gl.TEXTURE_2D, textures[after]);
        gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
      },
    };
  } catch {
    dispose();
  }
}

export function JourneyPhoto({ index, reducedMotion }: { index: number; reducedMotion: boolean }) {
  const chapter = overviewJourney[index];
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const rendererRef = useRef<ReturnType<typeof createBurnRenderer>>(undefined);
  const previous = useRef(index);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas || reducedMotion) return;

    let disposed = false;
    const observer = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting) return;
      observer.disconnect();
      const photos = overviewJourney.map(({ image }) => {
        const photo = new window.Image();
        photo.src = image;
        return photo;
      });
      void Promise.all(photos.map((photo) => photo.decode())).then(() => {
        if (!disposed) rendererRef.current = createBurnRenderer(canvas, photos);
      }).catch(() => {
        // The regular image remains available if texture loading fails.
      });
    }, { rootMargin: "400px" });
    observer.observe(canvas);

    const handleContextLoss = (event: Event) => {
      event.preventDefault();
      rendererRef.current?.dispose();
      rendererRef.current = undefined;
      canvas.removeAttribute("data-burning");
    };
    canvas.addEventListener("webglcontextlost", handleContextLoss);

    return () => {
      disposed = true;
      observer.disconnect();
      canvas.removeEventListener("webglcontextlost", handleContextLoss);
      rendererRef.current?.dispose();
      rendererRef.current = undefined;
    };
  }, [reducedMotion]);

  useEffect(() => {
    const before = previous.current;
    previous.current = index;
    const canvas = canvasRef.current;
    const renderer = rendererRef.current;
    if (reducedMotion || before === index || !canvas || !renderer || !canvas.clientWidth) return;

    const scale = Math.min(window.devicePixelRatio, 1.5);
    canvas.width = Math.round(canvas.clientWidth * scale);
    canvas.height = Math.round(canvas.clientHeight * scale);
    renderer.render(before, index, 0);
    canvas.dataset.burning = "true";
    const start = performance.now();
    let frame = requestAnimationFrame(tick);
    function tick(now: number) {
      if (!rendererRef.current || !canvas?.clientWidth) {
        canvas?.removeAttribute("data-burning");
        return;
      }
      const progress = Math.min(1, (now - start) / 1350);
      renderer?.render(before, index, progress);
      if (progress < 1) frame = requestAnimationFrame(tick);
      else canvas.removeAttribute("data-burning");
    }
    return () => {
      cancelAnimationFrame(frame);
      canvas.removeAttribute("data-burning");
    };
  }, [index, reducedMotion]);

  return (
    <figure className="ov-journey-photo">
      <Image
        src={chapter.image}
        alt={chapter.imageAlt}
        fill
        sizes="(max-width: 720px) 90vw, 540px"
      />
      <canvas ref={canvasRef} className="ov-journey-burn" aria-hidden="true" />
      <figcaption>{chapter.organization} <span>{chapter.year}</span></figcaption>
    </figure>
  );
}
