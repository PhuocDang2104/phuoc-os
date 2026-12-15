// The paper is already marbled. Sample it at different scales to move its
// tendrils, then bend the sampling coordinates around recent pointer strokes.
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
uniform float time, scroll, aspect;
uniform vec4 strokes[6];
void main() {
  vec2 p = uv;
  vec2 metric = vec2(aspect, 1.0);
  float light = 0.0;
  for (int i = 0; i < 6; i++) {
    vec2 r = (p - strokes[i].xy) * metric;
    vec2 flow = strokes[i].zw;
    float d = dot(r, r);
    float strength = exp(-18.0 * d);
    // The return flow either side of a moving finger forms two opposing curls.
    vec2 tangent = vec2(-r.y, r.x);
    p -= strength * (flow - 36.0 * tangent * dot(tangent, flow)) / metric;
    light += strength * length(flow);
  }
  float t = time * 0.27;
  vec2 drift = vec2(sin(t + p.y * 4.5), cos(t * 0.87 + p.x * 5.0));
  vec2 grain = texture2D(pigment, p.yx * 0.69 + 0.15 + drift * 0.086).br;
  p += 0.034 * drift + (grain - 0.25) * 0.097;
  p.y += scroll * (0.12 + 0.1 * sin(p.x * 6.0 + t));
  vec3 color = texture2D(pigment, 0.08 + 0.84 * p).rgb;
  float rim = smoothstep(0.03, 0.52, abs(uv.x - 0.5));
  color *= 0.24 + rim * 0.42 + min(0.32, light * 3.3);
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
    const time = uniform("time"), scroll = uniform("scroll"), aspect = uniform("aspect");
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
      draw(seconds: number, dt: number, velocity: number) {
        const fade = Math.exp(-3.3 * dt);
        for (let i = 0; i < trail.length; i += 4) {
          trail[i + 2] *= fade;
          trail[i + 3] *= fade;
          trail[i] += trail[i + 2] * dt / ratio;
          trail[i + 1] += (trail[i + 3] + 0.024) * dt;
        }
        const speed = Math.hypot(dx, dy);
        if (speed > 0.001) {
          trail.copyWithin(4, 0, -4);
          const strength = Math.min(0.36, 0.038 / speed);
          trail.set([x, y, dx * strength, dy * strength]);
          dx = dy = 0;
        }
        gl.uniform4fv(strokes, trail);
        gl.uniform1f(time, seconds);
        gl.uniform1f(scroll, velocity);
        gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
      },
    };
  } catch (error) {
    dispose();
    throw error;
  }
}
