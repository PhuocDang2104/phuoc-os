import * as THREE from "three";
import { GLTFLoader } from "three/addons/loaders/GLTFLoader.js";
import { MeshoptDecoder } from "three/addons/libs/meshopt_decoder.module.js";

export type TourAction = "left" | "right" | "closer" | "farther" | "plan" | "reset";

function release(root: THREE.Object3D) {
  const materials = new Set<THREE.Material>();
  const textures = new Set<THREE.Texture>();
  root.traverse((node) => {
    if (!(node instanceof THREE.Mesh)) return;
    node.geometry.dispose();
    for (const material of [node.material].flat()) materials.add(material);
  });
  for (const material of materials) {
    for (const value of Object.values(material)) if (value instanceof THREE.Texture) textures.add(value);
    material.dispose();
  }
  for (const texture of textures) {
    if (texture.source.data instanceof ImageBitmap) texture.source.data.close();
    texture.dispose();
  }
}

// The Seoul release stores meshopt-compressed geometry and embedded textures.
export async function openApartment(canvas: HTMLCanvasElement, signal: AbortSignal) {
  if (!canvas.getContext("webgl2", { antialias: true, alpha: true })) throw Error("WebGL 2 required");
  const url = "/portfolio/projects/estagent/seoul.glb";
  const response = await fetch(url, { signal });
  if (!response.ok) throw Error("Could not fetch the apartment");
  const loader = new GLTFLoader().setMeshoptDecoder(MeshoptDecoder);
  const { scene: house } = await loader.parseAsync(await response.arrayBuffer(), "");
  if (signal.aborted) {
    release(house);
    signal.throwIfAborted();
  }

  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true });
  renderer.setPixelRatio(Math.min(devicePixelRatio, 1.5));
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFShadowMap;
  // The lights and the apartment are static. Only the camera moves.
  renderer.shadowMap.autoUpdate = false;
  renderer.shadowMap.needsUpdate = true;
  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(40, 1, 0.05, 200);
  const box = new THREE.Box3().setFromObject(house);
  const center = box.getCenter(new THREE.Vector3());
  const span = box.getSize(new THREE.Vector3()).length();
  // Aim slightly below the bounds' midpoint to frame the open roof and near floor.
  center.y -= span * 0.055;
  const sun = new THREE.DirectionalLight(0xfff7e8, 3.2);
  sun.position.copy(center).addScaledVector(new THREE.Vector3(1, 1.5, 1), span);
  sun.target.position.copy(center);
  sun.castShadow = true;
  sun.shadow.mapSize.set(1536, 1536);
  sun.shadow.normalBias = 0.025;
  Object.assign(sun.shadow.camera, { left: -span, right: span, top: span, bottom: -span, near: 0.1, far: span * 5 });
  sun.shadow.camera.updateProjectionMatrix();
  const fill = new THREE.DirectionalLight(0xddeaff, 1.2);
  fill.position.set(-10, 8, -10);
  scene.add(house, new THREE.HemisphereLight(0xffffff, 0x9b9589, 2.3), sun, sun.target, fill);
  house.traverse((node) => {
    if (node instanceof THREE.Mesh) node.castShadow = node.receiveShadow = true;
  });
  const pins = Array.from(canvas.parentElement!.querySelectorAll<HTMLButtonElement>("[data-anchor]"), button => ({
    button, position: new THREE.Vector3().fromArray(button.dataset.anchor!.split(",").map(Number)),
  }));
  const point = new THREE.Vector3();
  const visible: THREE.Vector3[] = [];
  const home = new THREE.Spherical().setFromVector3(new THREE.Vector3(-0.8, 1.1, 1));
  let azimuth = home.theta;
  let polar = home.phi;
  let scale = 1;
  let distance = 0;
  let frame = 0;
  function render() {
    frame = 0;
    camera.position.setFromSphericalCoords(distance * scale, polar, azimuth).add(center);
    camera.lookAt(center);
    renderer.render(scene, camera);
    visible.length = 0;
    for (const { button, position } of pins) {
      point.copy(position).project(camera);
      button.hidden = Math.abs(point.z) > 1 || Math.max(Math.abs(point.x), Math.abs(point.y)) > 0.95;
      if (button.hidden) continue;
      const crowded = visible.some(p => Math.hypot((point.x - p.x) * canvas.clientWidth, (point.y - p.y) * canvas.clientHeight) < 56);
      if (crowded) {
        button.hidden = true;
        continue;
      }
      visible.push(point.clone());
      button.style.left = (50 + point.x * 50) + "%";
      button.style.top = (50 - point.y * 50) + "%";
    }
  }
  function queue() {
    if (!frame) frame = requestAnimationFrame(render);
  }
  function resize() {
    const { clientWidth: w, clientHeight: h } = canvas;
    if (!w || !h) return;
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    const halfAngle = Math.atan(Math.tan(THREE.MathUtils.degToRad(camera.fov / 2)) * Math.min(1, camera.aspect));
    distance = span * (camera.aspect < 1.28 ? 0.482 : 0.47) / Math.sin(halfAngle);
    camera.updateProjectionMatrix();
    queue();
  }
  function act(action: TourAction) {
    switch (action) {
      case "reset": azimuth = home.theta; polar = home.phi; scale = 1; break;
      case "plan": azimuth = 0; polar = 0.001; scale = 1; break;
      case "left": azimuth -= Math.PI / 10; break;
      case "right": azimuth += Math.PI / 10; break;
      case "closer": scale = Math.max(0.36, scale * 0.82); break;
      case "farther": scale = Math.min(1.75, scale / 0.82); break;
    }
    queue();
  }
  let drag: { id: number; x: number; y: number } | undefined;
  canvas.addEventListener("pointerdown", e => {
    if (!e.isPrimary || e.button !== 0) return;
    drag = { id: e.pointerId, x: e.clientX, y: e.clientY };
    canvas.setPointerCapture(e.pointerId);
  }, { signal });
  canvas.addEventListener("pointermove", e => {
    if (e.pointerId !== drag?.id) return;
    azimuth -= (e.clientX - drag.x) * Math.PI * 1.5 / canvas.clientWidth;
    polar = THREE.MathUtils.clamp(polar - (e.clientY - drag.y) * 3 / canvas.clientHeight, 0.001, 1.47);
    drag.x = e.clientX;
    drag.y = e.clientY;
    queue();
  }, { signal });
  canvas.addEventListener("lostpointercapture", () => { drag = undefined; }, { signal });
  const keys: Record<string, TourAction> = { ArrowLeft: "left", ArrowRight: "right", ArrowUp: "closer", ArrowDown: "farther", Home: "reset" };
  canvas.addEventListener("keydown", e => {
    if (keys[e.key]) {
      e.preventDefault();
      act(keys[e.key]);
    }
  }, { signal });
  const observer = new ResizeObserver(resize);
  observer.observe(canvas);
  signal.addEventListener("abort", () => {
    cancelAnimationFrame(frame);
    observer.disconnect();
    sun.shadow.dispose();
    release(house);
    renderer.dispose();
  }, { once: true });
  resize();
  return act;
}
