// This viewer runs inside Estagent and the portfolio. Every response contains
// three aligned views to avoid mixing predictions from different camera poses.
const $ = (selector) => document.querySelector(selector);
const stage = $("#stage");
const room = $("#room");
const status = $("#status");
const contexts = [...document.querySelectorAll("canvas")].map(canvas => canvas.getContext("2d"));
const query = new URLSearchParams(location.search);
const endpoint = location.pathname.startsWith("/vision/") ? "/vision/frame/" : "https://estagent.duckdns.org/vision/frame/";
let camera = Math.min(7, Math.max(0, parseInt(query.get("camera"), 10) || 0));
if (!query.has("camera")) camera = 2;
let scenes, yaw, pitch, drag, currentRequest, pending, lastKey, retryTimer;
let version = 0;
let mode = "all";
let live = false;
if (parent !== self) document.body.classList.add("embedded");

function resize() {
  if (parent !== self) parent.postMessage({ type: "estagent:height", height: $("main").offsetHeight }, location.origin);
}
new ResizeObserver(resize).observe($("main"));

function draw(img, labels, timing) {
  contexts.forEach((context, i) => context.drawImage(img, 0, i * 360, 640, 360, 0, 0, 640, 360));
  $("#classes").replaceChildren(...labels.map(([name, color, percent]) => {
    const li = document.createElement("li");
    const dot = document.createElement("i");
    dot.style.backgroundColor = "#" + color;
    li.append(dot, name === "television receiver" ? "TV" : name);
    li.title = percent + "% of pixels";
    return li;
  }));
  status.dataset.live = String(!!timing);
  status.textContent = timing || "Saved inference";
}

async function saved(id, stamp) {
  const img = new Image();
  img.src = id + ".jpg";
  await img.decode();
  if (version === stamp && !live) draw(img, scenes[id].legend);
}

// Backpressure: run at most one request, then jump straight to the newest pose.
async function pump() {
  if (currentRequest || !pending || document.hidden) return;
  const pose = pending;
  pending = null;
  const controller = new AbortController();
  currentRequest = controller;
  const timeout = setTimeout(() => controller.abort(), 5000);
  try {
    const url = endpoint + pose.id + "?" + new URLSearchParams({
      yaw: pose.yaw, pitch: pose.pitch, detail: pose.detail
    });
    const response = await fetch(url, { signal: controller.signal, credentials: "omit" });
    if (response.status === 429 && pose.attempt < 2) {
      if (!pending && pose.version === version) {
        pending = { ...pose, attempt: pose.attempt + 1 };
        retryTimer = setTimeout(() => { retryTimer = null; pump(); }, 650);
      }
      return;
    }
    if (!response.ok) throw new Error("Vision service unavailable");
    const labels = JSON.parse(response.headers.get("X-Classes"));
    const blob = await response.blob();
    const address = URL.createObjectURL(blob);
    try {
      const img = new Image();
      img.src = address;
      await img.decode();
      if (pose.version === version && img.naturalHeight === 1080) {
        const timing = response.headers.get("X-Inference-Ms");
        const origin = response.headers.get("X-Cache") === "hit" ? "Cached" : "Inference";
        live = true;
        draw(img, labels, origin + " · " + timing + " ms");
      }
    } finally {
      URL.revokeObjectURL(address);
    }
  } catch {
    if (pose.version === version && !pending) {
      status.dataset.live = "false";
      status.textContent = "Offline · last view";
    }
  } finally {
    clearTimeout(timeout);
    if (currentRequest === controller) currentRequest = null;
    if (!retryTimer) pump();
  }
}
function request(detail = true) {
  if (!scenes) return;
  const key = [camera, yaw, pitch, detail].join(",");
  if (lastKey === key && !detail) return;
  lastKey = key;
  pending = { id: camera, yaw, pitch, detail, version, attempt: 0 };
  pump();
}
function select(id) {
  if (!scenes) return;
  version++;
  live = false;
  drag = null;
  pending = null;
  lastKey = null;
  currentRequest?.abort();
  clearTimeout(retryTimer);
  retryTimer = null;
  camera = (id + scenes.length) % scenes.length;
  if (parent !== self) parent.postMessage({ type: "estagent:camera", id: camera }, location.origin);
  room.value = String(camera);
  ({ yaw, pitch } = scenes[camera]);
  status.textContent = "Opening…";
  status.dataset.live = "false";
  $("#classes").replaceChildren();
  for (const context of contexts) context.clearRect(0, 0, 640, 360);
  const stamp = version;
  saved(camera, stamp).catch(() => { if (stamp === version) request(); });
}
window.addEventListener("message", event => {
  if (event.source !== parent || event.origin !== location.origin || event.data?.type !== "estagent:select") return;
  const id = event.data.id;
  if (Number.isInteger(id) && scenes?.[id]) select(id);
});
function move(nextYaw, nextPitch, detail = true) {
  yaw = ((Math.round(nextYaw) + 540) % 360 + 360) % 360 - 180;
  pitch = Math.min(55, Math.max(-55, Math.round(nextPitch)));
  request(detail);
}
room.onchange = () => select(Number(room.value));
$("#previous").onclick = () => select(camera - 1);
$("#next").onclick = () => select(camera + 1);
$("#reset").onclick = () => select(camera);
$("#left").onclick = () => move(yaw - 18, pitch);
$("#right").onclick = () => move(yaw + 18, pitch);
document.querySelectorAll(".modes button").forEach(button => {
  button.onclick = () => {
    mode = button.dataset.mode;
    stage.dataset.mode = mode;
    document.querySelectorAll(".modes button").forEach(item => item.setAttribute("aria-pressed", String(item === button)));
  };
});
stage.onkeydown = e => {
  if (!scenes || !["ArrowLeft", "ArrowRight", "ArrowUp", "ArrowDown"].includes(e.key)) return;
  e.preventDefault();
  move(yaw + (e.key === "ArrowLeft" ? -12 : e.key === "ArrowRight" ? 12 : 0),
    pitch + (e.key === "ArrowUp" ? 8 : e.key === "ArrowDown" ? -8 : 0));
};
stage.onpointerdown = e => {
  if (e.button !== 0 || !e.isPrimary || !scenes) return;
  stage.setPointerCapture(e.pointerId);
  drag = { id: e.pointerId, x: e.clientX, y: e.clientY, yaw, pitch,
    scale: 100 / Math.max(180, e.target.closest("figure")?.clientWidth || stage.clientWidth) };
};
stage.onpointermove = e => {
  if (e.pointerId !== drag?.id) return;
  move(drag.yaw - (e.clientX - drag.x) * drag.scale, drag.pitch + (e.clientY - drag.y) * drag.scale, false);
};
stage.onlostpointercapture = e => {
  if (e.pointerId !== drag?.id) return;
  drag = null;
  request();
};
document.addEventListener("visibilitychange", () => {
  if (document.hidden) {
    pending = null;
    currentRequest?.abort();
  } else pump();
});
try {
  scenes = await (await fetch("cameras.json")).json();
  scenes.forEach(({name}, index) => room.add(new Option(name, String(index))));
  select(camera);
} catch {
  status.textContent = "Could not load views";
}
