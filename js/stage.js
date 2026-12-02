import * as THREE from "./vendor/three.module.js";
import { buildScene } from "./scenes.js";

const BG = {
  pond: { sky: 0x123e4c, fog: 0x0c3340, ground: 0x14362e, deep: 0x083848, shallow: 0x67f0e0 },
  aurora: { sky: 0x241044, fog: 0x1a2048, ground: 0x243048, deep: 0x1a2040, shallow: 0x7d8cff },
  starry: { sky: 0x070b16, fog: 0x10182c, ground: 0x1a2030, deep: 0x0a1020, shallow: 0x88a0c8 },
  water: { sky: 0x06323a, fog: 0x0a5560, ground: 0x0e4a44, deep: 0x064048, shallow: 0x9ffff0 },
  forest: { sky: 0x163526, fog: 0x1d4030, ground: 0x234428, deep: 0x10281c, shallow: 0x8dce73 },
  sunset: { sky: 0xc2416a, fog: 0xe07a4a, ground: 0x6a3a28, deep: 0x8a3048, shallow: 0xffc48a },
  neon: { sky: 0x140018, fog: 0x220830, ground: 0x101820, deep: 0x1a0830, shallow: 0x67f0ff },
  paper: { sky: 0xf3ead7, fog: 0xe6dcc6, ground: 0xc4a574, deep: 0x8a6848, shallow: 0xf7e7c4 },
  mist: { sky: 0xc9d5d2, fog: 0xd5e2df, ground: 0x8aa4a0, deep: 0x6a8884, shallow: 0xe8f4f2 },
  autumn: { sky: 0xa24a22, fog: 0xc46a32, ground: 0x6a3a18, deep: 0x6a3018, shallow: 0xf0b429 },
  deepsea: { sky: 0x031820, fog: 0x042838, ground: 0x063040, deep: 0x021820, shallow: 0x1a8a98 },
  sakura: { sky: 0xf4b7c8, fog: 0xe8a0b4, ground: 0x6a3040, deep: 0x8a4060, shallow: 0xffd0dc },
  campfire: { sky: 0x1a0d0a, fog: 0x3a1810, ground: 0x2a140e, deep: 0x2a100c, shallow: 0xff9a4a },
  snow: { sky: 0xd7e6f2, fog: 0xe8f2f8, ground: 0xc5d4e0, deep: 0x8aa4b8, shallow: 0xffffff },
};

const POSE = {
  pond: { yaw: 0.5, pitch: 0.62, dist: 4.6 },
  welcome: { yaw: 0.2, pitch: 0.7, dist: 5.2 },
  planet: { yaw: 0.4, pitch: 0.35, dist: 3.4 },
  stars: { yaw: 0.2, pitch: 0.4, dist: 4.2 },
  ship: { yaw: 0.8, pitch: 0.4, dist: 3.6 },
  fog: { yaw: 0.4, pitch: 0.95, dist: 4.4 },
  territory: { yaw: 0.3, pitch: 1.05, dist: 4.2 },
  city: { yaw: 0.55, pitch: 0.45, dist: 4.2 },
};

let renderer = null;
let scene = null;
let camera = null;
let canvas = null;
let content = null;
let current = null;
let handle = 0;
let running = false;
let hidden = false;
let lowPower = false;
let yaw = 0.5;
let pitch = 0.62;
let dist = 4.6;
let targetYaw = yaw;
let targetPitch = pitch;
let targetDist = dist;
let ease = 0;
const pointers = new Map();
let look = null;
let observer = null;
const clock = { start: performance.now() };

function detectLowPower(settings) {
  const cores = navigator.hardwareConcurrency || 8;
  const save = navigator.connection && navigator.connection.saveData;
  const memory = navigator.deviceMemory || 8;
  return Boolean(save) || cores <= 2 || memory <= 2;
}

function ensure(settings) {
  if (renderer) return true;
  lowPower = detectLowPower(settings);
  canvas = document.createElement("canvas");
  canvas.className = "stage-canvas";
  canvas.setAttribute("aria-label", "3D scene. Drag to look around. Pinch to zoom.");
  try {
    renderer = new THREE.WebGLRenderer({
      canvas,
      antialias: !lowPower,
      alpha: false,
      powerPreference: lowPower ? "low-power" : "high-performance",
      stencil: false,
    });
  } catch {
    renderer = null;
    return false;
  }
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, lowPower ? 1 : 1.5));
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.shadowMap.enabled = false;
  scene = new THREE.Scene();
  scene.fog = new THREE.Fog(0x0c3340, 5, 18);
  camera = new THREE.PerspectiveCamera(42, 1, 0.08, 60);
  const hemi = new THREE.HemisphereLight(0xd8fff6, 0x1a3a30, 1.05);
  hemi.name = "hemi";
  const sun = new THREE.DirectionalLight(0xfff1d6, 1.35);
  sun.position.set(3.5, 6, 2.5);
  sun.name = "sun";
  const fill = new THREE.DirectionalLight(0x88c8ff, 0.35);
  fill.position.set(-3, 2, -2);
  scene.add(hemi, sun, fill);
  const stars = new THREE.Points(
    new THREE.BufferGeometry(),
    new THREE.PointsMaterial({ color: 0xffffff, size: lowPower ? 0.04 : 0.03, sizeAttenuation: true })
  );
  const count = lowPower ? 80 : 180;
  const positions = new Float32Array(count * 3);
  for (let i = 0; i < count; i++) {
    const r = 8 + Math.random() * 6;
    const theta = Math.random() * Math.PI * 2;
    const phi = Math.random() * Math.PI * 0.55;
    positions[i * 3] = Math.cos(theta) * Math.cos(phi) * r;
    positions[i * 3 + 1] = Math.sin(phi) * r * 0.6 + 1;
    positions[i * 3 + 2] = Math.sin(theta) * Math.cos(phi) * r;
  }
  stars.geometry.setAttribute("position", new THREE.BufferAttribute(positions, 3));
  stars.name = "stars";
  const sunOrb = new THREE.Mesh(
    new THREE.SphereGeometry(0.45, 16, 12),
    new THREE.MeshBasicMaterial({ color: 0xffd7a1 })
  );
  sunOrb.position.set(-3.2, 3.4, -4);
  sunOrb.name = "sunOrb";
  scene.add(stars, sunOrb);
  content = new THREE.Group();
  scene.add(content);
  bindPointers();
  document.addEventListener("visibilitychange", () => {
    hidden = document.hidden;
  });
  start();
  return true;
}

function bindPointers() {
  canvas.addEventListener("pointerdown", (event) => {
    canvas.setPointerCapture(event.pointerId);
    pointers.set(event.pointerId, { x: event.clientX, y: event.clientY });
    ease = 0;
  });
  canvas.addEventListener("pointermove", (event) => {
    const prev = pointers.get(event.pointerId);
    if (!prev) return;
    if (pointers.size === 1) {
      yaw -= (event.clientX - prev.x) * 0.007;
      pitch += (event.clientY - prev.y) * 0.006;
      pitch = Math.max(0.18, Math.min(1.25, pitch));
    } else {
      const before = span();
      pointers.set(event.pointerId, { x: event.clientX, y: event.clientY });
      const after = span();
      if (before > 0 && after > 0) dist = Math.max(2.1, Math.min(9, dist * (before / after)));
    }
    pointers.set(event.pointerId, { x: event.clientX, y: event.clientY });
  });
  const end = (event) => pointers.delete(event.pointerId);
  canvas.addEventListener("pointerup", end);
  canvas.addEventListener("pointercancel", end);
  canvas.addEventListener("wheel", (event) => {
    event.preventDefault();
    dist = Math.max(2.1, Math.min(9, dist * Math.exp(event.deltaY * 0.001)));
  }, { passive: false });
}

function span() {
  const pts = [...pointers.values()];
  if (pts.length < 2) return 0;
  return Math.hypot(pts[0].x - pts[1].x, pts[0].y - pts[1].y);
}

function applyCamera() {
  const y = yaw;
  const p = pitch;
  const d = dist;
  camera.position.set(Math.sin(y) * Math.cos(p) * d, Math.sin(p) * d * 0.85 + 0.35, Math.cos(y) * Math.cos(p) * d);
  camera.lookAt(0, 0.35, 0);
}

function resize() {
  if (!renderer || !canvas.parentElement) return;
  const slot = canvas.parentElement;
  const width = Math.max(1, slot.clientWidth);
  const height = Math.max(1, slot.clientHeight);
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, lowPower ? 1 : 1.5));
  renderer.setSize(width, height, false);
  camera.aspect = width / height;
  camera.updateProjectionMatrix();
}

function lookFrom(settings) {
  const bg = BG[settings?.bg] || BG.pond;
  const accent = readAccent();
  return {
    low: lowPower,
    accent,
    deep: new THREE.Color(bg.deep).lerp(accent, 0.12),
    shallow: new THREE.Color(bg.shallow).lerp(accent, 0.08),
    sky: new THREE.Color(bg.sky),
    fog: new THREE.Color(bg.fog),
    ground: new THREE.Color(bg.ground),
    bg: settings?.bg || "pond",
  };
}

function readAccent() {
  const raw = getComputedStyle(document.documentElement).getPropertyValue("--accent").trim();
  try {
    return new THREE.Color(raw || "#ff5a3c");
  } catch {
    return new THREE.Color("#ff5a3c");
  }
}

function applyLook(settings) {
  look = lookFrom(settings);
  const bg = BG[settings?.bg] || BG.pond;
  scene.background = look.sky.clone().lerp(look.accent, 0.06);
  scene.fog.color.copy(look.fog);
  const far = settings?.bg === "starry" || settings?.bg === "deepsea" ? 28 : 16;
  scene.fog.near = 4.5;
  scene.fog.far = far;
  const hemi = scene.getObjectByName("hemi");
  const sun = scene.getObjectByName("sun");
  hemi.color.copy(look.sky).lerp(new THREE.Color("#ffffff"), 0.4);
  hemi.groundColor.copy(look.ground);
  sun.color.copy(look.accent).lerp(new THREE.Color("#fff4e0"), 0.65);
  const stars = scene.getObjectByName("stars");
  const sunOrb = scene.getObjectByName("sunOrb");
  stars.visible = settings?.bg === "starry" || settings?.bg === "deepsea" || settings?.bg === "neon" || settings?.bg === "aurora";
  sunOrb.visible = settings?.bg === "sunset" || settings?.bg === "campfire";
  sunOrb.material.color.copy(look.accent).lerp(new THREE.Color("#ffe0b0"), 0.4);
  if (lowPower) {
    hemi.intensity = 1.15;
    sun.intensity = 0.9;
  }
}

function clearContent() {
  if (!current) return;
  const group = current.group;
  content.remove(group);
  group.traverse((obj) => {
    if (obj.geometry) obj.geometry.dispose();
    if (obj.material) {
      const list = Array.isArray(obj.material) ? obj.material : [obj.material];
      list.forEach((item) => item.dispose());
    }
  });
  current = null;
}

function poseFor(id) {
  return POSE[id] || { yaw: 0.45, pitch: 0.58, dist: 4.1 };
}

export function mountViewStage(state) {
  const slot = document.querySelector(".stage-slot");
  if (!slot) {
    hidden = true;
    return;
  }
  hidden = document.hidden;
  if (!ensure(state.settings)) {
    slot.dataset.webgl = "off";
    return;
  }
  slot.dataset.webgl = "on";
  slot.dataset.power = lowPower ? "low" : "full";
  if (canvas.parentElement !== slot) slot.appendChild(canvas);
  const id = slot.dataset.scene || "pond";
  lowPower = detectLowPower(state.settings);
  applyLook(state.settings);
  if (!current || current.id !== id) {
    clearContent();
    const built = buildScene(id, content, state, look);
    current = { id, ...built, state };
    const pose = poseFor(id);
    targetYaw = pose.yaw;
    targetPitch = pose.pitch;
    targetDist = pose.dist;
    ease = 1;
  }
  current.state = state;
  current.sync(state, look);
  if (!observer) observer = new ResizeObserver(() => resize());
  observer.disconnect();
  observer.observe(slot);
  resize();
}

export function syncStage(state) {
  if (!renderer || !current || !state) return;
  const nextLow = detectLowPower(state.settings);
  if (nextLow !== lowPower) {
    lowPower = nextLow;
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, lowPower ? 1 : 1.5));
  }
  applyLook(state.settings);
  current.sync(state, look);
}

function start() {
  if (running) return;
  running = true;
  const loop = (now) => {
    handle = requestAnimationFrame(loop);
    if (hidden || !renderer || !current) return;
    if (lowPower && loop.last && now - loop.last < 32) return;
    loop.last = now;
    if (ease > 0) {
      const t = 0.08;
      yaw += (targetYaw - yaw) * t;
      pitch += (targetPitch - pitch) * t;
      dist += (targetDist - dist) * t;
      ease -= 0.016;
    }
    applyCamera();
    const reduced = current.state?.settings?.reducedMotion;
    const time = (now - clock.start) / (reduced ? 4000 : 1000);
    current.tick(time, current.state, look);
    renderer.render(scene, camera);
  };
  handle = requestAnimationFrame(loop);
}

const stateHolder = { current: null };

export function rememberState(state) {
  stateHolder.current = state;
  if (current) current.state = state;
}

window.addEventListener("resize", () => resize());

export function bindChrome(root) {
  root.addEventListener("pointerdown", (event) => {
    if (event.target.closest("button, a, input, textarea, select, .stage-slot")) return;
    const card = event.target.closest(".card, .mode-card, .postcard");
    if (!card) return;
    card.style.transform = "perspective(800px) rotateX(6deg) rotateY(-5deg) translateZ(10px)";
  });
  const reset = (event) => {
    const card = event.target.closest?.(".card, .mode-card, .postcard");
    if (card) card.style.transform = "";
  };
  root.addEventListener("pointerup", reset);
  root.addEventListener("pointercancel", reset);
  root.addEventListener("pointermove", (event) => {
    if (event.pointerType === "touch") return;
    const card = event.target.closest(".card, .mode-card, .postcard");
    root.querySelectorAll(".card, .mode-card, .postcard").forEach((item) => {
      if (item !== card) item.style.transform = "";
    });
    if (!card || card.closest(".stage-slot")) return;
    const rect = card.getBoundingClientRect();
    const px = (event.clientX - rect.left) / rect.width - 0.5;
    const py = (event.clientY - rect.top) / rect.height - 0.5;
    card.style.transform = `perspective(800px) rotateX(${(-py * 7).toFixed(2)}deg) rotateY(${(px * 9).toFixed(2)}deg) translateZ(6px)`;
  });
}

export function stageHandle() {
  return handle;
}
