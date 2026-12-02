import * as THREE from "./vendor/three.module.js";
import { activeEvent, biomeIndex, ghostOpacity, koiStage, litConstellations, milesOf, revealedSet } from "./logic.js";
import { weatherKind } from "./content.js";

const STAGE_SCALE = { fry: 0.5, fingerling: 0.64, young: 0.78, adult: 0.94, elder: 1.08, dragon: 1.28 };
const BIOME_LEAF = [0x8dce73, 0xdfe8cf, 0x1f4d32, 0x2a5a38, 0x1f8f55, 0x3d8f78, 0xa6d36a, 0xd5e4d4, 0x7fbfa0, 0x143024];

function mat(color, extra = {}) {
  return new THREE.MeshStandardMaterial({ color, roughness: 0.62, metalness: 0.06, ...extra });
}


function empty(group) {
  const doomed = group.children.slice();
  group.clear();
  doomed.forEach((child) => {
    child.traverse((obj) => {
      if (obj.geometry) obj.geometry.dispose();
      if (obj.material) {
        const list = Array.isArray(obj.material) ? obj.material : [obj.material];
        list.forEach((item) => item.dispose());
      }
    });
  });
}

function keyed(read, fn) {
  let prev = "\0";
  return (state, world) => {
    const key = read(state, world);
    if (key === prev) return;
    prev = key;
    fn(state, world);
  };
}

function mesh(geo, material, x = 0, y = 0, z = 0) {
  const object = new THREE.Mesh(geo, material);
  object.position.set(x, y, z);
  object.castShadow = true;
  object.receiveShadow = true;
  return object;
}

function makeKoi() {
  const group = new THREE.Group();
  const bodyMat = mat(0xfff7f2, { roughness: 0.42 });
  const spotMat = mat(0xe23d2b, { roughness: 0.48 });
  const finMat = new THREE.MeshStandardMaterial({ color: 0xffd0c4, roughness: 0.35, side: THREE.DoubleSide, emissive: 0x000000 });
  const body = mesh(new THREE.SphereGeometry(0.28, 22, 14), bodyMat);
  body.scale.set(2.2, 0.72, 1.02);
  group.add(body);
  const head = mesh(new THREE.SphereGeometry(0.16, 16, 12), bodyMat, 0.46, 0.02, 0);
  group.add(head);
  const tail = mesh(new THREE.SphereGeometry(0.18, 12, 8), finMat, -0.62, 0, 0);
  tail.scale.set(1.15, 1.55, 0.22);
  group.add(tail);
  const dorsal = mesh(new THREE.ConeGeometry(0.09, 0.32, 7), finMat, -0.02, 0.24, 0);
  dorsal.rotation.z = 0.35;
  group.add(dorsal);
  const pecL = mesh(new THREE.CircleGeometry(0.13, 10), finMat, 0.2, -0.05, 0.18);
  pecL.rotation.y = 0.9;
  const pecR = mesh(new THREE.CircleGeometry(0.13, 10), finMat, 0.2, -0.05, -0.18);
  pecR.rotation.y = -0.9;
  group.add(pecL, pecR);
  const eyeMat = mat(0x1a120c, { roughness: 0.3 });
  group.add(mesh(new THREE.SphereGeometry(0.035, 10, 8), eyeMat, 0.56, 0.06, 0.09));
  group.add(mesh(new THREE.SphereGeometry(0.035, 10, 8), eyeMat, 0.56, 0.06, -0.09));
  const spots = [
    [0.02, 0.1, 0.18, 0.09],
    [-0.18, 0.04, 0.2, 0.07],
    [0.22, 0.08, -0.16, 0.06],
  ].map(([x, y, z, r]) => {
    const spot = mesh(new THREE.SphereGeometry(r, 8, 6), spotMat, x, y, z);
    spot.scale.z = 0.4;
    group.add(spot);
    return spot;
  });
  const whiskers = new THREE.Group();
  for (const side of [1, -1]) {
    const whisker = mesh(new THREE.CylinderGeometry(0.008, 0.003, 0.32, 5), mat(0xf3e6d4), 0.62, -0.02, side * 0.07);
    whisker.rotation.z = Math.PI / 2.5;
    whisker.rotation.y = side * 0.45;
    whiskers.add(whisker);
  }
  const horns = new THREE.Group();
  const hornMat = mat(0xf0b429, { emissive: 0x8a3a10, emissiveIntensity: 0.35 });
  for (const side of [1, -1]) {
    const horn = mesh(new THREE.ConeGeometry(0.035, 0.26, 6), hornMat, 0.34, 0.24, side * 0.07);
    horn.rotation.z = -0.6;
    horns.add(horn);
  }
  const flame = mesh(new THREE.ConeGeometry(0.1, 0.38, 7), mat(0xff6a32, { emissive: 0xff4a12, emissiveIntensity: 0.85 }), -0.86, 0.04, 0);
  flame.rotation.z = Math.PI / 2;
  group.add(whiskers, horns, flame);
  group.userData.parts = { bodyMat, spotMat, finMat, spots, whiskers, horns, flame, tail, pecL, pecR, dorsal };
  return group;
}

function paintKoi(koi, state) {
  const stage = koiStage(state.stats.totalSteps);
  const parts = koi.userData.parts;
  const pattern = state.koi.pattern;
  const palette = {
    kohaku: [0xfff7f2, 0xe23d2b, 0xffd0c4],
    sanke: [0xfff7f2, 0xe23d2b, 0xf4f4f4],
    ogon: [0xffd56a, 0xfff1b8, 0xffe08a],
    showa: [0x2a2a2a, 0xe23d2b, 0xf4efe6],
  }[pattern] || [0xfff7f2, 0xe23d2b, 0xffd0c4];
  parts.bodyMat.color.setHex(palette[0]);
  parts.spotMat.color.setHex(palette[1]);
  parts.finMat.color.setHex(palette[2]);
  const rank = ["fry", "fingerling", "young", "adult", "elder", "dragon"].indexOf(stage.id);
  parts.whiskers.visible = rank >= 2;
  parts.horns.visible = rank >= 4;
  parts.flame.visible = rank >= 5;
  parts.finMat.emissive.setHex(rank >= 5 ? 0xff5a1c : 0x000000);
  parts.finMat.emissiveIntensity = rank >= 5 ? 0.65 : 0;
  const equipped = state.cosmetics.equipped;
  koi.userData.crown = equipped && equipped !== "plain";
  koi.scale.setScalar(STAGE_SCALE[stage.id] || 0.5);
}

function pondScene(group, state) {
  const waterGeo = new THREE.PlaneGeometry(4.4, 4.4, 48, 48);
  const waterMat = new THREE.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    glslVersion: THREE.GLSL3,
    uniforms: {
      uTime: { value: 0 },
      uDeep: { value: new THREE.Color(0x083848) },
      uShallow: { value: new THREE.Color(0x67f0e0) },
      uAccent: { value: new THREE.Color(0xff5a3c) },
    },
    vertexShader: `
      uniform float uTime;
      out vec2 vUv;
      out float vWave;
      void main() {
        vUv = uv;
        vec3 p = position;
        float w = sin(p.x * 2.4 + uTime * 1.3) * 0.045 + cos(p.y * 2.8 + uTime * 1.1) * 0.035;
        w += sin((p.x + p.y) * 5.5 + uTime * 2.1) * 0.012;
        p.z += w;
        vWave = w;
        gl_Position = projectionMatrix * modelViewMatrix * vec4(p, 1.0);
      }
    `,
    fragmentShader: `
      precision highp float;
      uniform vec3 uDeep;
      uniform vec3 uShallow;
      uniform vec3 uAccent;
      uniform float uTime;
      in vec2 vUv;
      in float vWave;
      out vec4 fragColor;
      void main() {
        float rip = sin(vUv.x * 26.0 + uTime * 1.8) * sin(vUv.y * 22.0 - uTime * 1.4);
        float edge = smoothstep(0.0, 0.12, vUv.x) * smoothstep(1.0, 0.88, vUv.x) * smoothstep(0.0, 0.12, vUv.y) * smoothstep(1.0, 0.88, vUv.y);
        vec3 col = mix(uDeep, uShallow, 0.28 + rip * 0.16 + vWave * 3.5);
        col += uAccent * smoothstep(0.75, 1.0, rip) * 0.18;
        fragColor = vec4(col, 0.78 + edge * 0.12);
      }
    `,
  });
  const water = new THREE.Mesh(waterGeo, waterMat);
  water.rotation.x = -Math.PI / 2;
  water.renderOrder = 2;
  group.add(water);

  const rim = mesh(new THREE.CylinderGeometry(2.35, 2.55, 0.38, 28, 1, true), mat(0x6b4a32, { roughness: 0.85 }), 0, -0.16, 0);
  rim.castShadow = false;
  group.add(rim);
  const bed = mesh(new THREE.CircleGeometry(2.3, 28), mat(0x1a3a34), 0, -0.22, 0);
  bed.rotation.x = -Math.PI / 2;
  group.add(bed);

  const pads = new THREE.Group();
  [[ -1.15, 0.7, 0.42 ], [ 1.05, -0.85, 0.32 ], [ 0.35, 1.2, 0.28 ], [ -0.4, -1.25, 0.36 ]].forEach(([x, z, s], i) => {
    const pad = mesh(new THREE.CircleGeometry(s, 14), mat(i % 2 ? 0x3f9a52 : 0x2f7a45, { side: THREE.DoubleSide }), x, 0.03, z);
    pad.rotation.x = -Math.PI / 2;
    const notch = mesh(new THREE.BoxGeometry(s * 0.45, 0.02, s * 0.2), mat(0x08343c), s * 0.55, 0.04, 0);
    pad.add(notch);
    pads.add(pad);
  });
  group.add(pads);

  for (let i = 0; i < 7; i++) {
    const angle = (i / 7) * Math.PI * 2;
    const rock = mesh(new THREE.DodecahedronGeometry(0.16 + (i % 3) * 0.05, 0), mat(i % 2 ? 0x8a8178 : 0x5c6b66), Math.cos(angle) * 2.15, -0.05, Math.sin(angle) * 2.15);
    rock.rotation.set(i, i * 0.4, 0);
    group.add(rock);
  }

  const koi = makeKoi();
  paintKoi(koi, state);
  group.add(koi);

  const bubbles = [];
  for (let i = 0; i < 8; i++) {
    const bubble = mesh(new THREE.SphereGeometry(0.035, 8, 6), mat(0xd8fff8, { transparent: true, opacity: 0.45, roughness: 0.1 }), 0, -0.2, 0);
    bubbles.push(bubble);
    group.add(bubble);
  }

  const lights = new THREE.Group();
  for (let i = 0; i < 10; i++) {
    const bulb = mesh(new THREE.SphereGeometry(0.05, 8, 6), mat([0xff5a3c, 0xffd56a, 0x7dffb3, 0x8ec5ff, 0xff8ad4][i % 5], { emissive: 0xffffff, emissiveIntensity: 0.4 }), -1.6 + i * 0.36, 1.15, -0.2);
    lights.add(bulb);
  }
  group.add(lights);
  const pumpkins = new THREE.Group();
  for (const x of [-1.6, 1.55]) {
    const pumpkin = mesh(new THREE.SphereGeometry(0.22, 12, 10), mat(0xe85d04), x, 0.05, 1.5);
    pumpkin.scale.y = 0.8;
    const stem = mesh(new THREE.CylinderGeometry(0.03, 0.04, 0.16, 5), mat(0x2f6a32), x, 0.24, 1.5);
    pumpkins.add(pumpkin, stem);
  }
  group.add(pumpkins);

  group.userData.pond = { waterMat, koi, pads, bubbles, lights, pumpkins, steps: state.stats.totalSteps, splash: 0 };
  return {
    sync(next) {
      const pond = group.userData.pond;
      paintKoi(pond.koi, next);
      if (next.stats.totalSteps !== pond.steps) {
        pond.splash = 1;
        pond.steps = next.stats.totalSteps;
      }
      const eventName = activeEvent(next);
      pond.lights.visible = eventName === "christmas";
      pond.pumpkins.visible = eventName === "halloween";
    },
    tick(time, next, world) {
      const pond = group.userData.pond;
      pond.waterMat.uniforms.uTime.value = time;
      pond.waterMat.uniforms.uDeep.value.copy(world.deep);
      pond.waterMat.uniforms.uShallow.value.copy(world.shallow);
      pond.waterMat.uniforms.uAccent.value.copy(world.accent);
      const swim = time * 0.55;
      const x = Math.sin(swim) * 1.35;
      const z = Math.sin(swim * 2) * 0.72;
      pond.koi.position.set(x, 0.12 + Math.sin(time * 2.2) * 0.03 + pond.splash * 0.05, z);
      pond.koi.rotation.y = Math.atan2(Math.cos(swim) * 1.35, Math.cos(swim * 2) * 1.44);
      pond.koi.rotation.z = Math.sin(time * 3) * 0.08;
      const parts = pond.koi.userData.parts;
      parts.tail.rotation.y = Math.sin(time * 7) * 0.55;
      parts.pecL.rotation.z = Math.sin(time * 5) * 0.4;
      parts.pecR.rotation.z = Math.sin(time * 5 + 1) * 0.4;
      if (parts.flame.visible) parts.flame.scale.y = 0.85 + Math.sin(time * 12) * 0.25;
      pond.pads.children.forEach((pad, i) => {
        pad.position.y = 0.035 + Math.sin(time * 1.4 + i) * 0.015;
      });
      pond.bubbles.forEach((bubble, i) => {
        const cycle = (time * 0.25 + i * 0.17) % 1;
        const angle = i * 1.3;
        bubble.position.set(Math.cos(angle) * (0.4 + i * 0.08), -0.15 + cycle * 0.7, Math.sin(angle) * (0.4 + (i % 3) * 0.1));
        bubble.scale.setScalar(0.4 + cycle);
      });
      pond.splash = Math.max(0, pond.splash - 0.02);
      if (world.low) pond.waterMat.uniforms.uTime.value = time * 0.65;
    },
  };
}

function bonsaiScene(group, state) {
  const pot = mesh(new THREE.CylinderGeometry(0.55, 0.42, 0.38, 16), mat(0x8a5a32), 0, 0.2, 0);
  const soil = mesh(new THREE.CylinderGeometry(0.48, 0.48, 0.08, 16), mat(0x4a3424), 0, 0.4, 0);
  group.add(pot, soil);
  const trunk = new THREE.Group();
  group.add(trunk);
  const leaves = new THREE.Group();
  group.add(leaves);
  const rebuild = (next) => {
    empty(trunk);
    empty(leaves);
    const style = next.bonsai.style;
    const level = Math.max(1, Math.min(8, 1 + Math.floor(next.stats.totalSteps / 800)));
    const lean = { informal: 0.25, cascade: 0.9, windswept: -0.7, slanting: 0.55, literati: 0.08, broom: 0 }[style] || 0.2;
    let y = 0.45;
    for (let i = 0; i < 5; i++) {
      const seg = mesh(new THREE.CylinderGeometry(0.09 - i * 0.012, 0.11 - i * 0.01, 0.28, 7), mat(0x6a442c), Math.sin(lean) * i * 0.12, y, 0);
      seg.rotation.z = lean * (0.15 + i * 0.05);
      trunk.add(seg);
      y += 0.24;
    }
    for (let i = 0; i < level; i++) {
      const puff = mesh(new THREE.SphereGeometry(0.16 + (i % 3) * 0.04, 10, 8), mat(0x3f8f55), (i - level / 2) * 0.18 + lean, 0.85 + (i % 4) * 0.16, (i % 2 ? 0.12 : -0.1));
      puff.scale.y = 0.65;
      leaves.add(puff);
    }
  };
  rebuild(state);
  return { sync: keyed((s) => `${s.bonsai.style}:${Math.floor(s.stats.totalSteps / 800)}`, rebuild), tick(time) { leaves.rotation.y = Math.sin(time * 0.4) * 0.05; } };
}

function gardenScene(group, state) {
  group.add(mesh(new THREE.BoxGeometry(3.2, 0.25, 2.2), mat(0x6b4226), 0, 0, 0));
  const plants = new THREE.Group();
  group.add(plants);
  const rebuild = (next) => {
    empty(plants);
    const seeds = next.garden.seeds.slice(-12);
    seeds.forEach((seed, i) => {
      const col = i % 4;
      const row = Math.floor(i / 4);
      const x = -1.1 + col * 0.72;
      const z = -0.6 + row * 0.6;
      const age = next.stats.totalSteps - (seed.i + 1) * 1000;
      const h = 0.15 + Math.min(0.7, Math.max(0, age) / 1200);
      const stem = mesh(new THREE.CylinderGeometry(0.03, 0.04, h, 5), mat(0x2f7a45), x, 0.15 + h / 2, z);
      const bloom = age > 800;
      const head = mesh(new THREE.SphereGeometry(bloom ? 0.12 : 0.08, 8, 6), mat(bloom ? 0xff8fab : 0x8dce73), x, 0.2 + h, z);
      plants.add(stem, head);
    });
  };
  rebuild(state);
  return { sync: keyed((s) => `${s.garden.seeds.length}:${Math.floor(s.stats.totalSteps / 200)}:${s.garden.seeds.at?.(-1)?.season || ''}`, rebuild), tick(time) { plants.children.forEach((child, i) => { if (i % 2) child.rotation.z = Math.sin(time + i) * 0.08; }); } };
}

function forestScene(group, state) {
  group.add(mesh(new THREE.CircleGeometry(3.2, 20), mat(0x2f6a3a), 0, 0, 0).rotateX(-Math.PI / 2));
  const woods = new THREE.Group();
  group.add(woods);
  const rebuild = (next) => {
    empty(woods);
    const index = biomeIndex(next);
    const leaf = BIOME_LEAF[index] || 0x3f8f55;
    const count = 4 + Math.min(8, index + Math.floor(milesOf(next)));
    for (let i = 0; i < count; i++) {
      const angle = (i / count) * Math.PI * 2;
      const radius = 0.8 + (i % 3) * 0.55;
      const h = 0.7 + (i % 4) * 0.25;
      const trunk = mesh(new THREE.CylinderGeometry(0.07, 0.1, h, 6), mat(0x6a442c), Math.cos(angle) * radius, h / 2, Math.sin(angle) * radius);
      const crown = mesh(new THREE.ConeGeometry(0.28 + (i % 2) * 0.08, 0.7, 7), mat(leaf), trunk.position.x, h + 0.2, trunk.position.z);
      woods.add(trunk, crown);
    }
  };
  rebuild(state);
  return { sync: keyed((s) => `${Math.floor(s.stats.totalMeters / 1609)}`, rebuild), tick(time) { woods.rotation.y = Math.sin(time * 0.15) * 0.08; } };
}

function planetScene(group, state) {
  const pivot = new THREE.Group();
  group.add(pivot);
  const sea = mesh(new THREE.SphereGeometry(1, 28, 18), mat(0x1a78a8, { roughness: 0.25, metalness: 0.2 }));
  pivot.add(sea);
  const land = new THREE.Group();
  pivot.add(land);
  const clouds = mesh(new THREE.SphereGeometry(1.08, 18, 12), mat(0xffffff, { transparent: true, opacity: 0.35, depthWrite: false }));
  pivot.add(clouds);
  const rebuild = (next) => {
    empty(land);
    const life = next.planet.life / 100;
    const blobs = 3 + Math.round(life * 5);
    for (let i = 0; i < blobs; i++) {
      const phi = Math.acos(1 - 2 * ((i + 0.5) / blobs));
      const theta = Math.PI * (1 + Math.sqrt(5)) * i;
      const blob = mesh(new THREE.SphereGeometry(0.18 + life * 0.2, 8, 6), mat(0x7dbe6a));
      blob.position.set(Math.sin(phi) * Math.cos(theta), Math.cos(phi), Math.sin(phi) * Math.sin(theta)).multiplyScalar(0.92);
      land.add(blob);
    }
    sea.scale.y = 0.86 + next.planet.water / 400;
    clouds.material.opacity = 0.15 + next.planet.air / 250;
  };
  rebuild(state);
  return { sync: keyed((s) => `${Math.round(s.planet.water)}:${Math.round(s.planet.life)}:${Math.round(s.planet.air)}`, rebuild), tick(time) { pivot.rotation.y = time * 0.25; clouds.rotation.y = time * 0.35; } };
}

function cityScene(group, state) {
  group.add(mesh(new THREE.BoxGeometry(4, 0.12, 2.2), mat(0x2c3338), 0, 0, 0));
  const skyline = new THREE.Group();
  group.add(skyline);
  const rebuild = (next) => {
    empty(skyline);
    const n = Math.max(1, next.city.buildings.length);
    next.city.buildings.forEach((building, i) => {
      const h = 0.35 + (i % 5) * 0.28;
      const block = mesh(new THREE.BoxGeometry(0.28, h, 0.28), mat(i % 2 ? 0xf0b429 : 0xff7a59), -1.6 + (i % 12) * 0.3, h / 2 + 0.06, i < 12 ? 0.35 : -0.35);
      skyline.add(block);
    });
    if (!next.city.buildings.length) skyline.add(mesh(new THREE.BoxGeometry(0.3, 0.2, 0.3), mat(0x888888), 0, 0.2, 0));
  };
  rebuild(state);
  return { sync: keyed((s) => String(s.city.buildings.length), rebuild), tick(time) { skyline.position.y = Math.sin(time) * 0.01; } };
}

function reefScene(group, state) {
  group.add(mesh(new THREE.CircleGeometry(2.4, 18), mat(0x0e4a55), 0, 0, 0).rotateX(-Math.PI / 2));
  const corals = new THREE.Group();
  const fish = mesh(new THREE.SphereGeometry(0.12, 10, 8), mat(0xffb15a), 0, 0.35, 0);
  fish.scale.set(1.8, 0.7, 0.5);
  group.add(corals, fish);
  const rebuild = (next) => {
    empty(corals);
    const days = Math.max(1, Math.min(12, next.reef.days.length));
    for (let i = 0; i < (next.reef.days.length ? days : 0); i++) {
      const coral = mesh(new THREE.ConeGeometry(0.1 + (i % 3) * 0.04, 0.35 + (i % 4) * 0.12, 6), mat([0xff6b9a, 0xffd56a, 0x7dfff0, 0xc47ad4][i % 4]), -1.2 + (i % 6) * 0.45, 0.2, i < 6 ? 0.3 : -0.45);
      corals.add(coral);
    }
  };
  rebuild(state);
  return { sync: keyed((s) => String(s.reef.days.length), rebuild), tick(time) { fish.position.set(Math.sin(time) * 1.1, 0.4 + Math.sin(time * 2) * 0.05, Math.cos(time * 0.8) * 0.6); fish.rotation.y = -time; } };
}

function eggsScene(group, state) {
  const eggs = new THREE.Group();
  group.add(mesh(new THREE.CircleGeometry(1.8, 16), mat(0xc4a574), 0, 0, 0).rotateX(-Math.PI / 2));
  group.add(eggs);
  const rebuild = (next) => {
    empty(eggs);
    next.eggs.forEach((egg, i) => {
      const shell = mesh(new THREE.SphereGeometry(0.32, 16, 12), mat(egg.id === "moss" ? 0xb7d7a8 : egg.id === "cinder" ? 0x666666 : 0xffd56a, { emissive: next.eggFocus === egg.id ? 0xffb15a : 0x000000, emissiveIntensity: 0.25 }));
      shell.position.set((i - 1) * 0.85, 0.28, 0);
      shell.scale.set(0.85, 1.15, 0.85);
      if (egg.hatched) shell.scale.y = 0.4;
      eggs.add(shell);
    });
  };
  rebuild(state);
  return { sync: keyed((s) => s.eggs.map((e) => `${e.hatched}:${e.id === s.eggFocus}:${Math.floor(e.progress / 250)}`).join('|'), rebuild), tick(time) { eggs.rotation.y = Math.sin(time * 0.6) * 0.15; } };
}

function blobScene(group, state) {
  const body = mesh(new THREE.IcosahedronGeometry(0.7, 2), mat(0xff8a5a, { roughness: 0.35 }));
  const spikes = new THREE.Group();
  const eyes = new THREE.Group();
  eyes.add(mesh(new THREE.SphereGeometry(0.08, 8, 6), mat(0x1a120c), 0.2, 0.15, 0.55));
  eyes.add(mesh(new THREE.SphereGeometry(0.08, 8, 6), mat(0x1a120c), -0.2, 0.15, 0.55));
  for (let i = 0; i < 5; i++) spikes.add(mesh(new THREE.ConeGeometry(0.08, 0.28, 5), mat(0xd45a32), Math.cos(i) * 0.4, 0.7, Math.sin(i) * 0.4));
  group.add(body, spikes, eyes);
  const sync = (next) => {
    const pace = next.sensors.pace || 0;
    body.scale.set(pace >= 130 ? 1.4 : pace > 0 && pace < 90 ? 1.25 : 1, pace >= 130 ? 0.65 : 0.9, 1);
    const kind = weatherKind(next.sensors.weather?.code);
    const hue = kind === "rain" ? 0x6ec8ff : kind === "snow" ? 0xf4f7fb : kind === "fog" ? 0xc9d0d4 : 0xff8a5a;
    body.material.color.setHex(hue);
    spikes.visible = next.sensors.hilliness > 0.45;
  };
  sync(state);
  return { sync, tick(time) { body.position.y = 0.15 + Math.sin(time * 2) * 0.08; eyes.position.y = body.position.y; spikes.position.y = body.position.y; } };
}

function familyScene(group, state) {
  const nodes = new THREE.Group();
  group.add(nodes);
  const rebuild = (next) => {
    empty(nodes);
    next.family.nodes.forEach((node, i) => {
      const fish = mesh(new THREE.SphereGeometry(0.16, 10, 8), mat(new THREE.Color(`hsl(${node.hue}, 70%, 55%)`)));
      fish.scale.set(1.7, 0.7, 0.8);
      const col = i % 3;
      const row = Math.floor(i / 3);
      fish.position.set((col - 1) * 0.7, 0.2 + row * 0.45, 0);
      fish.userData.baseY = fish.position.y;
      nodes.add(fish);
    });
  };
  rebuild(state);
  return { sync: keyed((s) => s.family.nodes.map((n) => n.id + n.pattern).join(','), rebuild), tick(time) { nodes.children.forEach((child, i) => { child.position.y = child.userData.baseY + Math.sin(time * 2 + i) * 0.04; }); } };
}

function petScene(kind) {
  return (group, state) => {
    const body = new THREE.Group();
    group.add(body);
    if (kind === "dog") {
      body.add(mesh(new THREE.BoxGeometry(0.7, 0.38, 0.32), mat(0xc4b5a5), 0, 0.45, 0));
      body.add(mesh(new THREE.BoxGeometry(0.32, 0.28, 0.3), mat(0xc4b5a5), 0.42, 0.72, 0));
      body.add(mesh(new THREE.BoxGeometry(0.08, 0.28, 0.08), mat(0x8d7968), -0.28, 0.62, 0));
      body.add(mesh(new THREE.SphereGeometry(0.06, 8, 6), mat(0x1a120c), 0.52, 0.78, 0.08));
      body.add(mesh(new THREE.SphereGeometry(0.06, 8, 6), mat(0x1a120c), 0.52, 0.78, -0.08));
    } else if (kind === "ghost") {
      const ghost = mesh(new THREE.SphereGeometry(0.45, 16, 12), mat(0xf7f4ef, { transparent: true, opacity: 0.35 }));
      ghost.scale.y = 1.3;
      body.add(ghost);
      body.userData.ghost = ghost;
    } else if (kind === "robot") {
      const parts = {
        bolt: mesh(new THREE.BoxGeometry(0.12, 0.5, 0.12), mat(0x9aa7b2), -0.45, 0.4, 0),
        gear: mesh(new THREE.TorusGeometry(0.16, 0.05, 6, 10), mat(0xc0c8d0), 0.5, 0.45, 0),
        eye: mesh(new THREE.SphereGeometry(0.08, 8, 6), mat(0xff5a3c, { emissive: 0xff5a3c, emissiveIntensity: 0.6 }), 0.1, 0.85, 0.16),
        arm: mesh(new THREE.BoxGeometry(0.1, 0.4, 0.1), mat(0x9aa7b2), 0.42, 0.55, 0),
        core: mesh(new THREE.BoxGeometry(0.4, 0.4, 0.28), mat(0xb7c2cc), 0, 0.5, 0),
        leg: mesh(new THREE.BoxGeometry(0.12, 0.35, 0.12), mat(0x9aa7b2), 0.1, 0.18, 0),
        antenna: mesh(new THREE.CylinderGeometry(0.02, 0.02, 0.28, 5), mat(0xf0b429), 0, 1.05, 0),
        plate: mesh(new THREE.BoxGeometry(0.36, 0.22, 0.05), mat(0xd0d6dc), 0, 0.72, 0.16),
      };
      Object.entries(parts).forEach(([id, object]) => {
        object.userData.part = id;
        body.add(object);
      });
      body.userData.parts = parts;
    } else if (kind === "story") {
      body.add(mesh(new THREE.CapsuleGeometry(0.22, 0.5, 6, 10), mat(0x6ec8ff), 0, 0.55, 0));
      body.add(mesh(new THREE.BoxGeometry(0.35, 0.45, 0.05), mat(0xf4efe6), 0.45, 0.7, 0));
    } else if (kind === "tone") {
      body.add(mesh(new THREE.SphereGeometry(0.45, 18, 12), mat(0xffb15a), 0, 0.55, 0));
      body.userData.head = body.children[0];
    } else if (kind === "shelter") {
      ["miso", "pebble", "nori"].forEach((id, i) => {
        const pet = mesh(new THREE.SphereGeometry(0.28, 12, 10), mat(id === "miso" ? 0xe08a3c : id === "pebble" ? 0x9aa0a6 : 0x2a2a2a), (i - 1) * 0.8, 0.3, 0);
        pet.userData.id = id;
        body.add(pet);
      });
    } else if (kind === "duo") {
      body.add(mesh(new THREE.CapsuleGeometry(0.18, 0.4, 4, 8), mat(0xff5a3c), -0.45, 0.45, 0));
      body.add(mesh(new THREE.CapsuleGeometry(0.18, 0.4, 4, 8), mat(0x3dcec4), 0.45, 0.45, 0));
      body.add(mesh(new THREE.SphereGeometry(0.12, 10, 8), mat(0xff8ad4, { emissive: 0xff5a8a, emissiveIntensity: 0.3 }), 0, 0.9, 0));
    }
    const sync = (next) => {
      if (kind === "dog") body.rotation.x = next.dog.happiness < 40 ? 0.35 : 0;
      if (kind === "ghost" && body.userData.ghost) body.userData.ghost.material.opacity = 0.12 + ghostOpacity(next) * 0.75;
      if (kind === "robot" && body.userData.parts) {
        Object.entries(body.userData.parts).forEach(([id, object]) => {
          object.visible = next.robot.parts.includes(id);
        });
      }
      if (kind === "tone" && body.userData.head) {
        const tone = next.personality.tone;
        body.userData.head.material.color.setHex(tone === "roast" ? 0xff6b6b : tone === "comic" ? 0xf0b429 : 0x8fd0a4);
      }
      if (kind === "shelter") {
        body.children.forEach((child) => {
          child.scale.setScalar(next.shelter.pet === child.userData.id ? 1.25 : 0.9);
        });
      }
    };
    sync(state);
    return { sync, tick(time) { body.position.y = Math.sin(time * 2) * 0.04; if (kind === "dog") body.rotation.y = Math.sin(time * 3) * 0.2; } };
  };
}

function storyProps(group, state) {
  const pages = new THREE.Group();
  group.add(mesh(new THREE.BoxGeometry(1.4, 0.12, 1), mat(0x6b4226), 0, 0, 0));
  group.add(pages);
  const rebuild = (next) => {
    empty(pages);
    const open = Math.max(1, Math.min(8, Math.floor(milesOf(next)) + 1));
    for (let i = 0; i < open; i++) {
      const page = mesh(new THREE.BoxGeometry(0.7, 0.02, 0.9), mat(0xf7f1e5), -0.2 + i * 0.05, 0.12 + i * 0.03, 0);
      page.rotation.y = i * 0.15;
      pages.add(page);
    }
  };
  rebuild(state);
  return { sync: keyed((s) => String(Math.floor(s.stats.totalMeters / 800)), rebuild), tick(time) { pages.rotation.y = Math.sin(time * 0.4) * 0.1; } };
}

function routeScene(group, state) {
  const road = mesh(new THREE.BoxGeometry(3.2, 0.08, 0.45), mat(0x3a3f44), 0, 0, 0);
  group.add(road);
  const pins = new THREE.Group();
  group.add(pins);
  const rebuild = (next) => {
    empty(pins);
    const miles = milesOf(next);
    [0.5, 21, 55, 100, 175].forEach((mark, i) => {
      const x = -1.3 + i * 0.6;
      const reached = miles >= mark;
      pins.add(mesh(new THREE.ConeGeometry(0.08, 0.28, 6), mat(reached ? 0xff5a3c : 0x888888), x, 0.2, 0));
    });
  };
  rebuild(state);
  return { sync: keyed((s) => String(Math.floor(s.stats.totalMeters / 400)), rebuild), tick(time) { pins.position.y = Math.sin(time * 2) * 0.02; } };
}

function fantasyScene(group) {
  group.add(mesh(new THREE.CylinderGeometry(0.22, 0.28, 0.35, 12), mat(0x8a8f96), 0, 0.2, 0));
  group.add(mesh(new THREE.TorusGeometry(0.18, 0.04, 8, 16), mat(0xf0b429, { emissive: 0xf0b429, emissiveIntensity: 0.4 }), 0, 0.55, 0));
  const lid = mesh(new THREE.SphereGeometry(0.2, 12, 8), mat(0xd0d4da), 0, 0.42, 0);
  lid.scale.y = 0.45;
  group.add(lid);
  return { tick(time) { group.rotation.y = time * 0.3; } };
}

function fogScene(group, state) {
  const tiles = new THREE.Group();
  group.add(tiles);
  const rebuild = (next) => {
    empty(tiles);
    const open = revealedSet(next);
    for (let r = 0; r < 8; r++) {
      for (let c = 0; c < 8; c++) {
        const seen = open.has(`${r},${c}`);
        const tile = mesh(new THREE.BoxGeometry(0.28, seen ? 0.12 : 0.04, 0.28), mat(seen ? ((r + c) % 3 === 0 ? 0x3aa0b8 : 0x8fb56a) : 0x1a2228), (c - 3.5) * 0.32, 0, (r - 3.5) * 0.32);
        tiles.add(tile);
      }
    }
  };
  rebuild(state);
  return { sync: keyed((s) => String(s.stats.totalMeters / 400 | 0), rebuild) };
}

function lanternScene(group, state) {
  const glow = mat(0xffb15a, { emissive: 0xff8a2a, emissiveIntensity: 0.7 });
  const lamp = mesh(new THREE.CylinderGeometry(0.16, 0.2, 0.38, 8), glow, 0, 0.55, 0);
  group.add(mesh(new THREE.CylinderGeometry(0.04, 0.04, 0.7, 6), mat(0x4a3428), 0, 0.25, 0));
  group.add(lamp);
  return { sync(next) { lamp.material.emissiveIntensity = next.detective.solved ? 1.2 : 0.45; }, tick(time) { lamp.position.y = 0.55 + Math.sin(time * 2) * 0.04; } };
}

function shipScene(group, state) {
  const hull = mesh(new THREE.ConeGeometry(0.35, 1.3, 8), mat(0xd7dee6, { metalness: 0.45, roughness: 0.3 }), 0, 0.4, 0);
  hull.rotation.z = Math.PI / 2;
  const engine = mesh(new THREE.SphereGeometry(0.16, 10, 8), mat(0x7dfff0, { emissive: 0x2ec4b6, emissiveIntensity: 0.4 }), -0.7, 0.4, 0);
  group.add(hull, engine);
  group.add(mesh(new THREE.BoxGeometry(0.5, 0.08, 0.9), mat(0x9aa7b2, { metalness: 0.4 }), 0.1, 0.55, 0));
  return {
    sync(next) { engine.material.emissiveIntensity = 0.2 + Math.min(1, next.stats.totalSteps / 8000); },
    tick(time) { group.position.y = Math.sin(time) * 0.08; group.rotation.z = Math.sin(time * 0.7) * 0.08; },
  };
}

function twistScene(group, state) {
  const hero = mesh(new THREE.CapsuleGeometry(0.2, 0.45, 4, 8), mat(0xf0b429), -0.4, 0.5, 0);
  const you = mesh(new THREE.CapsuleGeometry(0.2, 0.45, 4, 8), mat(0xff5a3c), 0.45, 0.5, 0);
  group.add(hero, you);
  return { sync(next) { hero.visible = !next.twist.revealed; you.scale.setScalar(next.twist.revealed ? 1.2 : 0.85); }, tick(time) { you.position.y = 0.5 + Math.sin(time * 2) * 0.04; } };
}

function dungeonScene(group, state) {
  const stairs = new THREE.Group();
  group.add(stairs);
  const rebuild = (next) => {
    empty(stairs);
    const floors = Math.max(1, Math.min(8, next.dungeon.floors.length || 1));
    for (let i = 0; i < floors; i++) {
      stairs.add(mesh(new THREE.BoxGeometry(1.1, 0.12, 0.45), mat(0x4a4038), 0, i * -0.18, i * 0.35));
      stairs.add(mesh(new THREE.SphereGeometry(0.06, 8, 6), mat(0xffb15a, { emissive: 0xff8a2a, emissiveIntensity: 0.7 }), 0.4, i * -0.18 + 0.2, i * 0.35));
    }
  };
  rebuild(state);
  return { sync: keyed((s) => String(s.dungeon.floors.length), rebuild), tick(time) { stairs.rotation.y = Math.sin(time * 0.3) * 0.1; } };
}

function dexScene(group, state) {
  const herd = new THREE.Group();
  group.add(mesh(new THREE.CircleGeometry(2, 16), mat(0x2f6a3a), 0, 0, 0).rotateX(-Math.PI / 2));
  group.add(herd);
  const rebuild = (next) => {
    empty(herd);
    const found = Object.keys(next.dex.found);
    const count = Math.max(1, Math.min(12, found.length || 1));
    for (let i = 0; i < count; i++) {
      const critter = mesh(new THREE.SphereGeometry(0.12, 8, 6), mat(found.length ? 0xf0b429 : 0x666666), Math.cos(i) * 0.9, 0.14, Math.sin(i) * 0.9);
      critter.scale.set(1.3, 0.7, 0.8);
      herd.add(critter);
    }
  };
  rebuild(state);
  return { sync: keyed((s) => String(Object.keys(s.dex.found).length), rebuild), tick(time) { herd.children.forEach((child, i) => { child.position.y = 0.14 + Math.abs(Math.sin(time * 3 + i)) * 0.08; }); } };
}

function stampScene(group, state) {
  group.add(mesh(new THREE.BoxGeometry(1.3, 0.08, 0.9), mat(0x6b2a32), 0, 0.1, 0));
  const marks = new THREE.Group();
  group.add(marks);
  const rebuild = (next) => {
    empty(marks);
    next.stamps.got.forEach((id, i) => {
      marks.add(mesh(new THREE.CylinderGeometry(0.08, 0.08, 0.04, 8), mat(0xf0b429), -0.4 + (i % 4) * 0.26, 0.16, -0.15 + Math.floor(i / 4) * 0.28));
    });
  };
  rebuild(state);
  return { sync: keyed((s) => s.stamps.got.join(','), rebuild) };
}

function gachaScene(group, state) {
  const globe = mesh(new THREE.SphereGeometry(0.45, 18, 14), mat(0x9ad7ff, { transparent: true, opacity: 0.45, roughness: 0.1 }));
  globe.position.y = 0.7;
  const capsule = mesh(new THREE.CapsuleGeometry(0.1, 0.16, 4, 8), mat(0xff5a3c), 0, 0.7, 0);
  group.add(mesh(new THREE.CylinderGeometry(0.4, 0.48, 0.5, 12), mat(0xf0b429), 0, 0.25, 0), globe, capsule);
  return { sync(next) { capsule.material.color.setHex(next.gacha.bank >= 400 ? 0xffd56a : 0xff5a3c); }, tick(time) { capsule.rotation.y = time; capsule.position.y = 0.7 + Math.sin(time * 2) * 0.05; } };
}

function starScene(group, state) {
  const dome = mesh(new THREE.SphereGeometry(6, 20, 14), mat(0x070b16, { side: THREE.BackSide }));
  const stars = new THREE.Group();
  group.add(dome, stars);
  const rebuild = (next) => {
    empty(stars);
    const lit = new Set(litConstellations(next));
    const count = lit.size || 1;
    for (let i = 0; i < 12; i++) {
      const star = mesh(new THREE.SphereGeometry(0.06, 6, 6), mat(i < count * 2 ? 0xfff1c9 : 0x667, { emissive: i < count * 2 ? 0xfff1c9 : 0x000000, emissiveIntensity: 0.8 }), Math.sin(i) * 2.2, 1.2 + (i % 4) * 0.35, Math.cos(i * 1.3) * 2.2);
      stars.add(star);
    }
  };
  rebuild(state);
  return { sync: keyed((s) => `${s.stars.nightSteps}:${s.stars.desk}`, rebuild), tick(time) { stars.rotation.y = time * 0.08; } };
}

function soundScene(group, state) {
  const rings = [];
  for (let i = 0; i < 4; i++) {
    const ring = mesh(new THREE.TorusGeometry(0.3 + i * 0.22, 0.03, 8, 18), mat(0x7dfff0, { emissive: 0x2ec4b6, emissiveIntensity: 0.2 }));
    ring.rotation.x = Math.PI / 2;
    rings.push(ring);
    group.add(ring);
  }
  return { sync(next) { rings.forEach((ring, i) => { ring.visible = next.sounds.unlocked.length > i; }); }, tick(time) { rings.forEach((ring, i) => { ring.scale.setScalar(1 + Math.sin(time * 2 + i) * 0.06); }); } };
}

function bookScene(group) {
  const left = mesh(new THREE.BoxGeometry(0.7, 0.08, 1), mat(0xf4efe4), -0.36, 0.2, 0);
  const right = mesh(new THREE.BoxGeometry(0.7, 0.08, 1), mat(0xf7f1e5), 0.36, 0.2, 0);
  left.rotation.z = 0.08;
  right.rotation.z = -0.08;
  group.add(left, right, mesh(new THREE.BoxGeometry(0.08, 0.12, 1), mat(0x8a5a32), 0, 0.2, 0));
  return { tick(time) { left.rotation.y = Math.sin(time) * 0.05; } };
}

function treeScene(group, state) {
  const crown = mesh(new THREE.SphereGeometry(0.5, 12, 10), mat(0x3f8f55), 0, 1.3, 0);
  const trunk = mesh(new THREE.CylinderGeometry(0.1, 0.14, 1, 7), mat(0x6a442c), 0, 0.5, 0);
  group.add(trunk, crown);
  return { sync(next) { const care = next.tree.care + next.tree.friendCare; crown.scale.setScalar(0.6 + Math.min(1.4, care / 30)); trunk.scale.y = 0.6 + Math.min(1, care / 40); }, tick(time) { crown.position.y = 1.3 + Math.sin(time) * 0.03; } };
}

function guildScene(group, state) {
  const boss = mesh(new THREE.SphereGeometry(0.7, 16, 12), mat(0x6a3a6a, { emissive: 0x401030, emissiveIntensity: 0.3 }));
  boss.position.y = 0.8;
  group.add(boss);
  return { sync(next) { const worn = Math.min(1, (next.guild.damage + next.guild.ally) / 20000); boss.scale.setScalar(1.15 - worn * 0.45); }, tick(time) { boss.rotation.y = time * 0.4; boss.position.y = 0.8 + Math.sin(time) * 0.06; } };
}

function couplesScene(group, state) {
  const you = mesh(new THREE.CapsuleGeometry(0.16, 0.35, 4, 8), mat(0xff5a3c), -1.1, 0.4, 0);
  const them = mesh(new THREE.CapsuleGeometry(0.16, 0.35, 4, 8), mat(0x3dcec4), 1.1, 0.4, 0);
  group.add(mesh(new THREE.BoxGeometry(2.8, 0.08, 0.6), mat(0xc8e6c9), 0, 0, 0), you, them);
  return { sync(next) { const gap = next.couples.targetMi || 3; you.position.x = -1.2 + Math.min(1.1, milesOf(next) / gap); them.position.x = 1.2 - Math.min(1.1, next.couples.partnerMi / gap); } };
}

function boardScene(group, state) {
  const stands = new THREE.Group();
  group.add(stands);
  const rebuild = (next) => {
    empty(stands);
    const rows = [{ steps: next.stats.totalSteps }, ...next.familyBoard].sort((a, b) => b.steps - a.steps).slice(0, 3);
    rows.forEach((row, i) => {
      const h = 0.3 + (3 - i) * 0.22;
      stands.add(mesh(new THREE.BoxGeometry(0.45, h, 0.45), mat(i === 0 ? 0xf0b429 : 0x9aa7b2), (i - 1) * 0.7, h / 2, 0));
      stands.add(mesh(new THREE.SphereGeometry(0.12, 8, 6), mat(0xfff1d6), (i - 1) * 0.7, h + 0.16, 0));
    });
  };
  rebuild(state);
  return { sync: keyed((s) => [s.stats.totalSteps, ...s.familyBoard.map((r) => r.steps)].join(','), rebuild) };
}

function raceScene(group) {
  const a = mesh(new THREE.CapsuleGeometry(0.14, 0.3, 4, 8), mat(0xf0b429), -0.4, 0.35, 0);
  const b = mesh(new THREE.CapsuleGeometry(0.14, 0.3, 4, 8), mat(0x3dcec4, { transparent: true, opacity: 0.55 }), 0.2, 0.35, 0);
  group.add(mesh(new THREE.BoxGeometry(2.6, 0.06, 0.8), mat(0x3a3f44), 0, 0, 0), a, b);
  return { tick(time) { a.position.x = -0.6 + Math.sin(time * 1.4) * 0.4; b.position.x = 0.4 + Math.sin(time * 1.1 + 1) * 0.35; } };
}

function territoryScene(group, state) {
  const blocks = new THREE.Group();
  group.add(blocks);
  const rebuild = (next) => {
    empty(blocks);
    for (let i = 0; i < 36; i++) {
      const owned = i < next.territory.sim;
      blocks.add(mesh(new THREE.BoxGeometry(0.28, owned ? 0.16 : 0.05, 0.28), mat(owned ? 0xf0b429 : 0x2a3338), (i % 6) * 0.32 - 0.8, 0, Math.floor(i / 6) * 0.32 - 0.8));
    }
  };
  rebuild(state);
  return { sync: keyed((s) => String(s.territory.sim), rebuild) };
}

function shopScene(group, state) {
  const coin = mesh(new THREE.CylinderGeometry(0.28, 0.28, 0.06, 20), mat(0xf0b429, { metalness: 0.6, roughness: 0.3 }), 0, 0.4, 0);
  group.add(coin);
  return { sync(next) { coin.scale.setScalar(0.7 + Math.min(0.8, next.stats.coins / 80)); }, tick(time) { coin.rotation.y = time; coin.rotation.z = 0.4; } };
}

function charityScene(group, state) {
  const fill = mesh(new THREE.CylinderGeometry(0.28, 0.28, 0.2, 16), mat(0x7dbe6a, { transparent: true, opacity: 0.85 }), 0, 0.2, 0);
  group.add(mesh(new THREE.CylinderGeometry(0.34, 0.34, 1, 16, 1, true), mat(0xd7e6ee, { transparent: true, opacity: 0.28, side: THREE.DoubleSide }), 0, 0.5, 0), fill);
  return { sync(next) { const h = 0.15 + Math.min(0.8, next.stats.charitySteps / 5000); fill.scale.y = h / 0.2; fill.position.y = h / 2; } };
}

function merchScene(group, state) {
  const pin = mesh(new THREE.CylinderGeometry(0.12, 0.12, 0.04, 12), mat(0xff5a3c), -0.6, 0.2, 0);
  const tee = mesh(new THREE.BoxGeometry(0.45, 0.5, 0.12), mat(0xf4efe6), 0, 0.4, 0);
  const poster = mesh(new THREE.BoxGeometry(0.4, 0.55, 0.04), mat(0x1a3a4a), 0.7, 0.45, 0);
  group.add(pin, tee, poster);
  return { sync(next) { const days = Math.max(next.stats.streak, next.stats.longestStreak); pin.visible = days >= 3; tee.visible = days >= 7; poster.visible = days >= 14; } };
}

function closetScene(group, state) {
  const koi = makeKoi();
  group.add(koi);
  return { sync(next) { paintKoi(koi, next); koi.scale.setScalar(0.9); }, tick(time) { koi.rotation.y = Math.sin(time * 0.6) * 0.6; } };
}

function betScene(group, state) {
  const a = mesh(new THREE.CylinderGeometry(0.22, 0.22, 0.05, 16), mat(0xf0b429, { metalness: 0.5 }), -0.3, 0.3, 0);
  const b = mesh(new THREE.CylinderGeometry(0.22, 0.22, 0.05, 16), mat(0xff5a3c, { metalness: 0.4 }), 0.3, 0.3, 0);
  group.add(a, b);
  return { sync(next) { b.visible = Boolean(next.bet.active); }, tick(time) { a.rotation.x = time; b.rotation.z = time * 1.3; } };
}

function moodScene(group, state) {
  const bars = new THREE.Group();
  group.add(bars);
  const rebuild = (next) => {
    empty(bars);
    const rows = next.mood.slice(0, 8).reverse();
    rows.forEach((row, i) => {
      bars.add(mesh(new THREE.BoxGeometry(0.16, 0.15 + (row.before || 1) * 0.12, 0.16), mat(0xf0b429), -1 + i * 0.28, 0.2, 0.1));
      bars.add(mesh(new THREE.BoxGeometry(0.16, 0.15 + (row.after || 1) * 0.12, 0.16), mat(0x3dcec4), -1 + i * 0.28, 0.2, -0.15));
    });
    if (!rows.length) bars.add(mesh(new THREE.BoxGeometry(0.2, 0.2, 0.2), mat(0x888888), 0, 0.2, 0));
  };
  rebuild(state);
  return { sync: keyed((s) => s.mood.slice(0, 8).map((m) => `${m.before}:${m.after}`).join(','), rebuild) };
}

function breathScene(group, state) {
  const orb = mesh(new THREE.SphereGeometry(0.45, 20, 14), mat(0x7dfff0, { emissive: 0x2ec4b6, emissiveIntensity: 0.35, transparent: true, opacity: 0.85 }));
  const flowers = new THREE.Group();
  group.add(orb, flowers);
  const sync = (next) => {
    empty(flowers);
    const n = Math.min(8, next.breath.blooms);
    for (let i = 0; i < n; i++) flowers.add(mesh(new THREE.SphereGeometry(0.08, 8, 6), mat(0xff8fab), Math.cos(i) * 0.9, 0.08, Math.sin(i) * 0.9));
  };
  sync(state);
  return { sync: keyed((s) => String(s.breath.blooms), sync), tick(time) { const s = 0.75 + Math.sin(time * 0.8) * 0.25; orb.scale.setScalar(s); } };
}

function gentleScene(group) {
  group.add(mesh(new THREE.BoxGeometry(1.6, 0.16, 0.4), mat(0xc4a574), 0, 0.3, 0));
  group.add(mesh(new THREE.BoxGeometry(2.4, 0.08, 1.4), mat(0x8dce73), 0, 0, 0));
  return { tick(time) { group.rotation.y = Math.sin(time * 0.3) * 0.15; } };
}

function recoveryScene(group, state) {
  const sprouts = new THREE.Group();
  group.add(mesh(new THREE.CircleGeometry(1.6, 14), mat(0x6b4226), 0, 0, 0).rotateX(-Math.PI / 2), sprouts);
  const rebuild = (next) => {
    empty(sprouts);
    const n = Math.max(1, Math.min(9, next.recovery.sprouts || 1));
    for (let i = 0; i < n; i++) sprouts.add(mesh(new THREE.ConeGeometry(0.06, 0.28, 5), mat(0x8dce73), (i % 3) * 0.4 - 0.4, 0.16, Math.floor(i / 3) * 0.4 - 0.3));
  };
  rebuild(state);
  return { sync: keyed((s) => String(s.recovery.sprouts), rebuild) };
}

function musicScene(group, state) {
  const bars = [];
  for (let i = 0; i < 7; i++) {
    const bar = mesh(new THREE.BoxGeometry(0.16, 0.4, 0.16), mat(0xff5a3c, { emissive: 0xff5a3c, emissiveIntensity: 0.2 }), (i - 3) * 0.28, 0.3, 0);
    bars.push(bar);
    group.add(bar);
  }
  return { tick(time, next) { const pace = next?.sensors.pace || 0; bars.forEach((bar, i) => { bar.scale.y = 0.4 + Math.abs(Math.sin(time * (1.5 + pace / 80) + i)) * (0.6 + pace / 200); }); } };
}

function walkScene(group) {
  group.add(mesh(new THREE.BoxGeometry(3.4, 0.08, 1.1), mat(0x8d8478), 0, 0, 0));
  const walker = mesh(new THREE.CapsuleGeometry(0.16, 0.36, 4, 8), mat(0xff5a3c), 0, 0.4, 0);
  group.add(walker);
  for (let i = 0; i < 4; i++) group.add(mesh(new THREE.BoxGeometry(0.12, 0.08, 0.35), mat(0xd7d0c4), -1 + i * 0.7, 0.08, 0));
  return { tick(time) { walker.position.x = Math.sin(time * 0.8) * 1.1; walker.position.y = 0.4 + Math.abs(Math.sin(time * 6)) * 0.06; walker.rotation.y = Math.cos(time * 0.8) > 0 ? 0 : Math.PI; } };
}

function hubScene(group) {
  const ring = new THREE.Group();
  const colors = [0xff5a3c, 0xf0b429, 0x2ec4b6, 0x9b8cff, 0xff6b9a, 0x8dce73, 0x6ec8ff, 0xff9f43];
  colors.forEach((color, i) => {
    const stone = mesh(new THREE.DodecahedronGeometry(0.16, 0), mat(color, { emissive: color, emissiveIntensity: 0.15 }), Math.cos((i / 8) * Math.PI * 2) * 1.1, 0.3, Math.sin((i / 8) * Math.PI * 2) * 1.1);
    ring.add(stone);
  });
  group.add(ring);
  return { tick(time) { ring.rotation.y = time * 0.35; } };
}

function eventScene(group, state) {
  const prop = new THREE.Group();
  group.add(prop);
  const rebuild = (next) => {
    empty(prop);
    const eventName = activeEvent(next);
    if (eventName === "halloween") {
      const pumpkin = mesh(new THREE.SphereGeometry(0.45, 16, 12), mat(0xe85d04), 0, 0.4, 0);
      pumpkin.scale.y = 0.8;
      prop.add(pumpkin, mesh(new THREE.CylinderGeometry(0.05, 0.06, 0.2, 5), mat(0x2f6a32), 0, 0.85, 0));
    } else if (eventName === "christmas") {
      prop.add(mesh(new THREE.ConeGeometry(0.5, 1.1, 8), mat(0x1f6a3a), 0, 0.7, 0));
      for (let i = 0; i < 8; i++) prop.add(mesh(new THREE.SphereGeometry(0.06, 6, 6), mat([0xff5a3c, 0xffd56a, 0x7dfff0][i % 3], { emissive: 0xffffff, emissiveIntensity: 0.3 }), Math.cos(i) * 0.28, 0.4 + (i % 4) * 0.18, Math.sin(i) * 0.28));
    } else {
      prop.add(mesh(new THREE.SphereGeometry(0.4, 14, 10), mat(0x8fd0c8), 0, 0.5, 0));
    }
  };
  rebuild(state);
  return { sync: keyed((s) => `${s.settings.eventPreview}:${s.stats.totalSteps > 0}`, rebuild), tick(time) { prop.rotation.y = time * 0.25; } };
}

const BUILDERS = {
  pond: pondScene,
  welcome: pondScene,
  koi: pondScene,
  walk: walkScene,
  modes: hubScene,
  journal: bookScene,
  settings: hubScene,
  bonsai: bonsaiScene,
  garden: gardenScene,
  forest: forestScene,
  planet: planetScene,
  city: cityScene,
  reef: reefScene,
  eggs: eggsScene,
  blob: blobScene,
  family: familyScene,
  dog: petScene("dog"),
  storybuddy: petScene("story"),
  ghost: petScene("ghost"),
  robot: petScene("robot"),
  personality: petScene("tone"),
  shelter: petScene("shelter"),
  duo: petScene("duo"),
  pages: storyProps,
  routes: routeScene,
  fantasy: fantasyScene,
  fog: fogScene,
  detective: lanternScene,
  ship: shipScene,
  twist: twistScene,
  dungeon: dungeonScene,
  dex: dexScene,
  stamps: stampScene,
  gacha: gachaScene,
  stars: starScene,
  sounds: soundScene,
  tree: treeScene,
  guild: guildScene,
  couples: couplesScene,
  board: boardScene,
  race: raceScene,
  territory: territoryScene,
  shop: shopScene,
  charity: charityScene,
  merch: merchScene,
  cosmetics: closetScene,
  bet: betScene,
  mood: moodScene,
  breath: breathScene,
  gentle: gentleScene,
  recovery: recoveryScene,
  memories: bookScene,
  music: musicScene,
  ar: closetScene,
  events: eventScene,
};

export function buildScene(id, parent, state, world) {
  const builder = BUILDERS[id] || hubScene;
  const group = new THREE.Group();
  group.name = id;
  let api = { tick() {}, sync() {} };
  try {
    api = builder(group, state, world) || api;
  } catch (error) {
    empty(group);
    group.add(mesh(new THREE.OctahedronGeometry(0.4, 0), mat(0xf0b429), 0, 0.5, 0));
  }
  parent.add(group);
  return {
    group,
    tick(time, next, look) { api.tick?.(time, next, look); },
    sync(next, look) { api.sync?.(next, look); },
  };
}
