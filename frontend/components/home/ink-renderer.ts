// Advect pigment along two staggered flow phases. Each phase fades out before
// it wraps, so the current can keep travelling without stretching the texture.
const vertex = `
attribute vec2 position;
varying vec2 uv;
void main() {
  uv = position * 0.5 + 0.5;
  gl_Position = vec4(position, 0.0, 1.0);
}`;

const fragment = `
precision highp float;
varying vec2 uv;
uniform sampler2D pigment;
uniform float time, travel, aspect, banner;
uniform vec4 strokes[6];

vec3 advect(vec2 origin, vec2 velocity, float phase) {
  vec2 a = origin - velocity * (fract(phase) - 0.5);
  vec2 b = origin - velocity * (fract(phase + 0.5) - 0.5);
  float weight = smoothstep(0.0, 0.5, abs(fract(phase) - 0.5));
  return mix(texture2D(pigment, a).rgb, texture2D(pigment, b).rgb, weight);
}

void main() {
  vec2 metric = vec2(aspect, 1.0);
  vec2 current = vec2(0.0);
  float light = 0.0;
  for (int i = 0; i < 6; i++) {
    vec2 r = (uv - strokes[i].xy) * metric;
    float strength = exp(-32.0 * dot(r, r));
    current += strength * strokes[i].zw;
    light += strength * length(strokes[i].zw);
  }
  // The texture is uploaded bottom up. Advancing the sample along +Y moves
  // both banks down the screen. Scroll never shears the image across X.
  float downstream = (travel - 0.5) * mix(0.24, 0.35, banner);
  vec2 p = vec2(0.06 + uv.x * 0.88, 0.19 + uv.y * 0.62 + downstream);
  float side = (uv.x - 0.5) * 2.0;
  vec2 grain = texture2D(pigment, p.yx * 0.72 + vec2(0.03, 0.12)).br;
  vec2 velocity = vec2(-0.052 * side, -0.067) + 0.048 * (grain - vec2(0.36, 0.22));
  float phase = time * 0.104 + 0.27 * grain.x + travel * 0.51;
  vec3 color = advect(p - current / metric, velocity, phase);
  // Give the fine wisps their own speed, with a quiet column behind the copy.
  color = mix(color, advect(p * 0.92 + 0.04, velocity * 1.6, phase + 0.24), 0.19);
  float rim = smoothstep(0.07, 0.99, abs(side));
  float ink = mix(0.21, 0.085, banner) + rim * 0.5;
  color *= ink + min(0.18, light * 3.0);
  gl_FragColor = vec4(color, 1.0);
}`;
export async function createInk(canvas: HTMLCanvasElement) {
  const ink = new Image();
  ink.src = "/portfolio/ink.webp";
  await ink.decode();
  const gl = canvas.getContext("webgl", {
    powerPreference: "low-power", alpha: false, depth: false, antialias: false,
  });
  if (!gl) throw new Error("WebGL unavailable");
  const program = gl.createProgram();
  const buffer = gl.createBuffer();
  const texture = gl.createTexture();
  const dispose = () => {
    gl.deleteTexture(texture);
    gl.deleteBuffer(buffer);
    gl.deleteProgram(program);
  };
  try {
    if (!program || !texture || !buffer) throw new Error("Ink resources unavailable");
    for (const [kind, source] of [[gl.VERTEX_SHADER, vertex], [gl.FRAGMENT_SHADER, fragment]] as const) {
      const shader = gl.createShader(kind);
      if (!shader) throw new Error("Shader unavailable");
      gl.shaderSource(shader, source);
      gl.compileShader(shader);
      gl.attachShader(program, shader);
      gl.deleteShader(shader);
    }
    gl.linkProgram(program);
    if (!gl.getProgramParameter(program, gl.LINK_STATUS)) throw new Error("Shader link failed");
    gl.useProgram(program);
    gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1,-1, 1,-1, -1,1, 1,1]), gl.STATIC_DRAW);
    const position = gl.getAttribLocation(program, "position");
    gl.enableVertexAttribArray(position);
    gl.vertexAttribPointer(position, 2, gl.FLOAT, false, 0, 0);
    gl.bindTexture(gl.TEXTURE_2D, texture);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, true);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB, gl.RGB, gl.UNSIGNED_BYTE, ink);

    const uniform = (key: string) => gl.getUniformLocation(program, key);
    const time = uniform("time"), travel = uniform("travel"), aspect = uniform("aspect");
    const banner = uniform("banner");
    const strokes = uniform("strokes[0]");
    const trail = new Float32Array(6 * 4);
    let x = 0, y = 0, dx = 0, dy = 0, last = -Infinity;
    let ratio = 1;
    return {
      dispose,
      resize() {
        const w = canvas.clientWidth, h = canvas.clientHeight;
        const scale = Math.min(devicePixelRatio, 1440 / w, 960 / h);
        canvas.width = Math.max(1, Math.round(w * scale));
        canvas.height = Math.max(1, Math.round(h * scale));
        ratio = canvas.width / canvas.height;
        gl.viewport(0, 0, canvas.width, canvas.height);
        gl.uniform1f(aspect, ratio);
      },
      stir(event: PointerEvent) {
        const box = canvas.getBoundingClientRect();
        const u = (event.clientX - box.left) / box.width;
        const v = 1 - (event.clientY - box.top) / box.height;
        if (event.timeStamp - last < 170) {
          dx += (u - x) * ratio;
          dy += v - y;
        }
        x = u;
        y = v;
        last = event.timeStamp;
      },
      draw(seconds: number, dt: number, position: number, isBanner: boolean) {
        const fade = Math.exp(-3.3 * dt);
        for (let i = 0; i < trail.length; i += 4) {
          trail[i + 2] *= fade;
          trail[i + 3] *= fade;
          trail[i] += trail[i + 2] * dt / ratio;
          trail[i + 1] += (trail[i + 3] - 0.024) * dt;
        }
        const speed = Math.hypot(dx, dy);
        if (speed > 0.001) {
          trail.copyWithin(4, 0, -4);
          const strength = Math.min(0.085, 0.009 / speed);
          trail.set([x, y, dx * strength, dy * strength]);
          dx = dy = 0;
        }
        gl.uniform4fv(strokes, trail);
        gl.uniform1f(time, seconds);
        gl.uniform1f(travel, position);
        gl.uniform1f(banner, isBanner ? 1 : 0);
        gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
      },
    };
  } catch (error) {
    dispose();
    throw error;
  }
}
