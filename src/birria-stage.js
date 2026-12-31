// Interactive 3D Birria & Quesabirria Taco Stage.
// Procedural Three.js scene matching src/stage.js lighting & interaction craft:
// 1-10 tacos, toggled crispy melted cheese skirt, fresh cilantro, diced onions,
// clickable 3D lime wedge with juice-droplet squeeze animation, and clickable 3D
// steaming consommé bowl with real taco-dip arc, splash droplets, and ripple rings.
import * as THREE from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { loopInView } from './ui.js';

const { PI } = Math;
const lerp = THREE.MathUtils.lerp;
const clamp01 = (x) => Math.min(1, Math.max(0, x));
const smooth = (x) => { x = clamp01(x); return x * x * (3 - 2 * x); };
const damp = (a, b, k, dt) => a + (b - a) * (1 - Math.exp(-k * dt));

function rng(seed) {
  return () => {
    seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function canvasTexture(w, h, draw) {
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  draw(c.getContext('2d'), w, h);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  return t;
}

/* ---------- procedural food textures ---------- */
function tortillaTexture() {
  return canvasTexture(512, 512, (x, w, h) => {
    const rand = rng(101);
    const g = x.createRadialGradient(w * 0.5, h * 0.5, 40, w * 0.5, h * 0.5, w * 0.55);
    g.addColorStop(0, '#C7471C');
    g.addColorStop(0.55, '#CF5F1F');
    g.addColorStop(0.86, '#D9862A');
    g.addColorStop(1, '#A63A14');
    x.fillStyle = g;
    x.fillRect(0, 0, w, h);

    // Rich guajillo birria oil blotches
    for (let i = 0; i < 65; i++) {
      const cx = rand() * w;
      const cy = rand() * h;
      const r = 18 + rand() * 58;
      const rg = x.createRadialGradient(cx, cy, 0, cx, cy, r);
      const deep = rand() > 0.45;
      rg.addColorStop(0, deep ? 'rgba(138,24,9,0.42)' : 'rgba(226,120,28,0.28)');
      rg.addColorStop(1, 'rgba(138,24,9,0)');
      x.fillStyle = rg;
      x.beginPath();
      x.arc(cx, cy, r, 0, PI * 2);
      x.fill();
    }

    // Fine corn-masa speckles
    for (let i = 0; i < 1400; i++) {
      const px = rand() * w;
      const py = rand() * h;
      x.fillStyle = rand() > 0.5 ? 'rgba(255,222,150,0.22)' : 'rgba(92,34,12,0.22)';
      x.fillRect(px, py, 2 + rand() * 2, 2 + rand() * 2);
    }

    // Toasted griddle blisters & char spots
    for (let i = 0; i < 95; i++) {
      const cx = rand() * w;
      const cy = rand() * h;
      const rx = 3 + rand() * 14;
      const ry = 2 + rand() * 9;
      x.fillStyle = rand() > 0.35 ? 'rgba(62,19,8,0.48)' : 'rgba(28,8,4,0.62)';
      x.beginPath();
      x.ellipse(cx, cy, rx, ry, rand() * PI, 0, PI * 2);
      x.fill();
    }
  });
}

function beefTexture() {
  return canvasTexture(512, 512, (x, w, h) => {
    const rand = rng(202);
    x.fillStyle = '#4A1A0E';
    x.fillRect(0, 0, w, h);
    for (let i = 0; i < 420; i++) {
      const y = rand() * h;
      const tone = rand();
      x.strokeStyle = tone > 0.65 ? '#7A2E17' : tone > 0.3 ? '#5E2212' : '#2C0D07';
      x.lineWidth = 1.5 + rand() * 5.5;
      x.globalAlpha = 0.65;
      x.beginPath();
      x.moveTo(-10, y);
      x.bezierCurveTo(w * 0.3, y + (rand() - 0.5) * 44, w * 0.7, y + (rand() - 0.5) * 44, w + 10, y + (rand() - 0.5) * 20);
      x.stroke();
    }
    // Glossy birria jus streaks
    x.globalAlpha = 0.28;
    for (let i = 0; i < 80; i++) {
      x.fillStyle = '#D9541C';
      x.beginPath();
      x.ellipse(rand() * w, rand() * h, 6 + rand() * 20, 2 + rand() * 5, rand() * 0.4, 0, PI * 2);
      x.fill();
    }
    x.globalAlpha = 1;
  });
}

function cheeseCrustTexture() {
  return canvasTexture(512, 256, (x, w, h) => {
    const rand = rng(303);
    x.clearRect(0, 0, w, h);
    // Solid golden base near bottom edge fading to lacy caramelized top edge
    const g = x.createLinearGradient(0, h, 0, 0);
    g.addColorStop(0, '#FFE074');
    g.addColorStop(0.45, '#F5A61C');
    g.addColorStop(0.85, '#C45E0F');
    g.addColorStop(1, 'rgba(138,52,6,0.0)');
    x.fillStyle = g;
    x.fillRect(0, 0, w, h);

    // Punched lacy crisp bubbles near upper half
    x.globalCompositeOperation = 'destination-out';
    for (let i = 0; i < 160; i++) {
      const cx = rand() * w;
      const cy = rand() * h * 0.72;
      const r = 3 + rand() * 14 * (1 - cy / h);
      x.beginPath();
      x.arc(cx, cy, r, 0, PI * 2);
      x.fill();
    }
    x.globalCompositeOperation = 'source-over';
    // Dark crispy caramelized rings around upper skirt
    for (let i = 0; i < 90; i++) {
      const cx = rand() * w;
      const cy = rand() * h * 0.65;
      x.fillStyle = 'rgba(125,42,8,0.45)';
      x.beginPath();
      x.ellipse(cx, cy, 4 + rand() * 11, 2 + rand() * 6, rand() * PI, 0, PI * 2);
      x.fill();
    }
  });
}

function paperTexture() {
  const t = canvasTexture(512, 512, (x, w, h) => {
    x.fillStyle = '#F3E3BF';
    x.fillRect(0, 0, w, h);
    const step = 64;
    x.fillStyle = 'rgba(214,31,58,0.14)';
    for (let r = 0; r < h / step; r++) {
      for (let c = 0; c < w / step; c++) {
        if ((r + c) % 2 === 0) x.fillRect(c * step, r * step, step, step);
      }
    }
    const rand = rng(404);
    for (let i = 0; i < 36; i++) {
      const cx = rand() * w;
      const cy = rand() * h;
      const rad = 24 + rand() * 60;
      const rg = x.createRadialGradient(cx, cy, 0, cx, cy, rad);
      rg.addColorStop(0, 'rgba(176,94,28,0.09)');
      rg.addColorStop(1, 'rgba(176,94,28,0)');
      x.fillStyle = rg;
      x.beginPath();
      x.arc(cx, cy, rad, 0, PI * 2);
      x.fill();
    }
  });
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  return t;
}

function limePulpTexture() {
  return canvasTexture(256, 256, (x, w, h) => {
    const cx = w / 2;
    const cy = h / 2;
    x.fillStyle = '#2E7D22';
    x.fillRect(0, 0, w, h);
    x.fillStyle = '#EFF6C8';
    x.beginPath();
    x.arc(cx, cy, 122, 0, PI * 2);
    x.fill();
    const g = x.createRadialGradient(cx, cy, 8, cx, cy, 108);
    g.addColorStop(0, '#E1F77E');
    g.addColorStop(0.45, '#A9E02F');
    g.addColorStop(1, '#79BD1F');
    x.fillStyle = g;
    x.beginPath();
    x.arc(cx, cy, 108, 0, PI * 2);
    x.fill();
    // Citrus segments
    x.strokeStyle = '#EFF6C8';
    x.lineWidth = 6;
    for (let i = 0; i < 8; i++) {
      const a = (i / 8) * PI * 2;
      x.beginPath();
      x.moveTo(cx, cy);
      x.lineTo(cx + Math.cos(a) * 112, cy + Math.sin(a) * 112);
      x.stroke();
    }
    x.fillStyle = '#EFF6C8';
    x.beginPath();
    x.arc(cx, cy, 10, 0, PI * 2);
    x.fill();
  });
}

function consommeTexture() {
  return canvasTexture(512, 512, (x, w, h) => {
    const rand = rng(505);
    const cx = w / 2;
    const cy = h / 2;
    const g = x.createRadialGradient(cx, cy, 16, cx, cy, w * 0.5);
    g.addColorStop(0, '#8A1506');
    g.addColorStop(0.55, '#5E0C04');
    g.addColorStop(1, '#260301');
    x.fillStyle = g;
    x.fillRect(0, 0, w, h);

    // Glossy golden-amber chili oil pools floating on dark crimson broth
    for (let i = 0; i < 60; i++) {
      const a = rand() * PI * 2;
      const d = Math.sqrt(rand()) * 215;
      const r = 4 + rand() * 16;
      const ox = cx + Math.cos(a) * d;
      const oy = cy + Math.sin(a) * d;
      x.fillStyle = 'rgba(214,76,12,0.52)';
      x.beginPath();
      x.arc(ox, oy, r, 0, PI * 2);
      x.fill();
      x.fillStyle = 'rgba(255,168,54,0.34)';
      x.beginPath();
      x.arc(ox - r * 0.28, oy - r * 0.28, r * 0.34, 0, PI * 2);
      x.fill();
    }

    // Floating chopped cilantro & onion flecks
    for (let i = 0; i < 24; i++) {
      const a = rand() * PI * 2;
      const d = Math.sqrt(rand()) * 170;
      x.fillStyle = rand() > 0.45 ? '#2D9A3A' : '#EFE2C0';
      x.beginPath();
      x.ellipse(cx + Math.cos(a) * d, cy + Math.sin(a) * d, 4 + rand() * 5, 2 + rand() * 3, rand() * PI, 0, PI * 2);
      x.fill();
    }
  });
}

function puffTexture() {
  return canvasTexture(128, 128, (x) => {
    const g = x.createRadialGradient(64, 64, 0, 64, 64, 64);
    g.addColorStop(0, 'rgba(255,246,230,0.6)');
    g.addColorStop(0.5, 'rgba(255,240,220,0.2)');
    g.addColorStop(1, 'rgba(255,240,220,0)');
    x.fillStyle = g;
    x.fillRect(0, 0, 128, 128);
  });
}

/* ---------- procedural geometries ---------- */
function tortillaGeometry(seed) {
  const segU = 38;
  const segV = 28;
  const pos = [];
  const uv = [];
  const index = [];
  const rand = rng(Math.round(seed * 97));
  const phase = rand() * PI * 2;

  for (let iv = 0; iv <= segV; iv++) {
    const v = iv / segV; // -1..1 across fold
    const t = v * 2 - 1;
    // Open U-profile: wide enough at top so beef, cheese & toppings shine!
    const angle = t * (PI * 0.56);
    const halfSpread = 0.46;
    const zBase = Math.sin(angle) * halfSpread;
    const yBase = (1 - Math.cos(angle)) * 0.96;

    for (let iu = 0; iu <= segU; iu++) {
      const u = iu / segU; // 0..1 along taco length
      const s = u * 2 - 1; // -1..1
      // Circular tortilla silhouette tapering nicely toward front & back ends
      const env = Math.sqrt(Math.max(0.08, 1 - s * s * 0.88));
      const x = s * 1.08;
      // Subtle organic crispy wave along the griddled edge
      const rimWave = Math.abs(t) > 0.6 ? Math.sin(s * 9 + phase) * 0.032 * Math.abs(t) : 0;
      const y = yBase * env + Math.abs(rimWave) * 0.6;
      const z = zBase * (0.94 + 0.06 * env) + rimWave;
      pos.push(x, y, z);
      uv.push(0.5 + s * 0.48, 0.5 + t * 0.48);

      if (iv < segV && iu < segU) {
        const a = iv * (segU + 1) + iu;
        const b = a + segU + 1;
        index.push(a, b, a + 1, a + 1, b, b + 1);
      }
    }
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
  g.setIndex(index);
  g.computeVertexNormals();
  return g;
}

function cheeseSkirtGeometry(side, seed) {
  const g = new THREE.PlaneGeometry(1.75, 0.34, 24, 6);
  const p = g.attributes.position;
  for (let i = 0; i < p.count; i++) {
    const x = p.getX(i);
    const y = p.getY(i);
    const flare = (y + 0.17) / 0.34;
    const wave = Math.sin(x * 7.5 + seed * 3 + side) * 0.055 * flare;
    p.setZ(i, side * (0.04 + flare * 0.22) + wave);
    p.setY(i, y * (1 - 0.22 * (x * x) / 1.2) + Math.sin(x * 11 + seed) * 0.02);
  }
  g.computeVertexNormals();
  return g;
}

function buildLimeWedge(limePulpMat) {
  const group = new THREE.Group();
  const rindMat = new THREE.MeshPhysicalMaterial({ color: '#2F8A22', roughness: 0.46, clearcoat: 0.24 });
  const pithMat = new THREE.MeshStandardMaterial({ color: '#EEF5C8', roughness: 0.72 });

  // Clean mathematical lime wedge: extrude a smooth semicircle with rounded rind cap!
  // Create a 3D spherical wedge by scaling a clean half-cylinder + pulp end caps.
  const radius = 0.52;
  const angleSpan = 0.92; // juicy thick wedge opening (~53°)
  const segR = 20;
  const segA = 10;

  // Build watertight curved outer green rind mesh spanning theta in [0..PI], phi in [-span/2..span/2]
  const pos = [];
  const idx = [];
  for (let i = 0; i <= segR; i++) {
    const theta = (i / segR) * PI; // 0..PI along semicircle edge
    const cosT = Math.cos(theta);
    const sinT = Math.sin(theta);
    for (let j = 0; j <= segA; j++) {
      const phi = ((j / segA) - 0.5) * angleSpan;
      // Rotate radius vector (cosT, -sinT, 0) around the X-axis by phi
      const x = cosT * radius;
      const y = -sinT * Math.cos(phi) * radius;
      const z = -sinT * Math.sin(phi) * radius;
      pos.push(x, y, z);
      if (i < segR && j < segA) {
        const a = i * (segA + 1) + j;
        const b = a + segA + 1;
        idx.push(a, b, a + 1, a + 1, b, b + 1);
      }
    }
  }
  const rindGeo = new THREE.BufferGeometry();
  rindGeo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  rindGeo.setIndex(idx);
  rindGeo.computeVertexNormals();
  const rind = new THREE.Mesh(rindGeo, rindMat);
  rind.material.side = THREE.DoubleSide;
  rind.castShadow = rind.receiveShadow = true;

  // Two matching flat juicy citrus faces rotated around X by ±angleSpan/2
  const makeFace = (sign) => {
    const face = new THREE.Mesh(new THREE.CircleGeometry(radius - 0.015, 24, PI, PI), limePulpMat);
    face.rotation.x = sign * (angleSpan * 0.5);
    return face;
  };
  const faceA = makeFace(1);
  const faceB = makeFace(-1);

  // Subtle cream pith ridge along the flat top seam
  const ridge = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.025, radius * 1.94, 8), pithMat);
  ridge.rotation.z = PI / 2;

  group.add(rind, faceA, faceB, ridge);
  group.position.y = 0.2;
  group.userData.isLime = true;
  group.traverse((o) => { if (o.isMesh) o.userData.isLime = true; });
  return group;
}

export function createBirriaStage(canvas, {
  reduced = false,
  state,
  onInteract = () => {},
  onSqueeze = () => {},
  onDip = () => {},
}) {
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true });
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFShadowMap;
  renderer.toneMapping = THREE.NeutralToneMapping;
  renderer.toneMappingExposure = 1.1;

  const scene = new THREE.Scene();
  const pmrem = new THREE.PMREMGenerator(renderer);
  scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
  scene.environmentIntensity = 0.56;
  pmrem.dispose();

  const camera = new THREE.PerspectiveCamera(31, 1, 0.1, 120);
  const key = new THREE.DirectionalLight('#FFD8A2', 2.85);
  key.position.set(-5.5, 11.5, 7);
  key.castShadow = true;
  key.shadow.mapSize.set(2048, 2048);
  Object.assign(key.shadow.camera, { left: -10, right: 10, top: 10, bottom: -10, near: 1, far: 30 });
  key.shadow.radius = 5;
  key.shadow.normalBias = 0.03;

  const rim = new THREE.DirectionalLight('#FFE4B8', 2.0);
  rim.position.set(8, 6, -8);

  const fill = new THREE.DirectionalLight('#FFC690', 0.85);
  fill.position.set(4, 3, 9);
  scene.add(key, rim, fill);

  const turn = new THREE.Group();
  scene.add(turn);

  const floor = new THREE.Mesh(new THREE.PlaneGeometry(80, 80), new THREE.ShadowMaterial({ opacity: 0.48 }));
  floor.rotation.x = -PI / 2;
  floor.position.y = -0.01;
  floor.receiveShadow = true;
  scene.add(floor);

  /* shared textures & materials */
  const tortTex = tortillaTexture();
  const beefTex = beefTexture();
  const cheeseTex = cheeseCrustTexture();
  const paperTex = paperTexture();
  const limePulpTex = limePulpTexture();
  const soupTex = consommeTexture();
  const puffTex = puffTexture();

  const tortillaMat = new THREE.MeshPhysicalMaterial({
    map: tortTex,
    roughness: 0.5,
    clearcoat: 0.36,
    clearcoatRoughness: 0.3,
    side: THREE.DoubleSide,
  });
  const tortillaWetMat = new THREE.MeshPhysicalMaterial({
    map: tortTex,
    color: '#A33012',
    roughness: 0.18,
    clearcoat: 0.9,
    clearcoatRoughness: 0.12,
    side: THREE.DoubleSide,
  });
  const beefMat = new THREE.MeshPhysicalMaterial({
    map: beefTex,
    roughness: 0.38,
    clearcoat: 0.48,
    clearcoatRoughness: 0.28,
  });
  const cheeseSkirtMat = new THREE.MeshPhysicalMaterial({
    map: cheeseTex,
    transparent: true,
    alphaTest: 0.08,
    roughness: 0.32,
    clearcoat: 0.55,
    side: THREE.DoubleSide,
  });
  const meltedCheeseMat = new THREE.MeshPhysicalMaterial({
    color: '#FFE06E',
    roughness: 0.2,
    clearcoat: 0.8,
    clearcoatRoughness: 0.16,
  });
  const cilantroMats = [
    new THREE.MeshStandardMaterial({ color: '#2E8F3F', roughness: 0.6, side: THREE.DoubleSide }),
    new THREE.MeshStandardMaterial({ color: '#47B24F', roughness: 0.55, side: THREE.DoubleSide }),
  ];
  const onionMat = new THREE.MeshPhysicalMaterial({ color: '#FAF5EA', roughness: 0.22, clearcoat: 0.45 });
  const limePulpMat = new THREE.MeshPhysicalMaterial({ map: limePulpTex, roughness: 0.22, clearcoat: 0.65, side: THREE.DoubleSide });

  const trayMat = new THREE.MeshStandardMaterial({ color: '#231D1E', roughness: 0.52, metalness: 0.18 });
  const paperMat = new THREE.MeshStandardMaterial({ map: paperTex, roughness: 0.86, side: THREE.DoubleSide });
  const bowlMat = new THREE.MeshPhysicalMaterial({ color: '#261D1C', roughness: 0.28, clearcoat: 0.55, side: THREE.DoubleSide });
  const brothMat = new THREE.MeshPhysicalMaterial({ map: soupTex, roughness: 0.24, clearcoat: 0.42, clearcoatRoughness: 0.22, envMapIntensity: 0.26 });

  /* serving tray (resizes dynamically for 1-10 tacos) */
  const trayGroup = new THREE.Group();
  const trayBase = new THREE.Mesh(new THREE.BoxGeometry(1, 0.12, 1), trayMat);
  trayBase.position.y = 0.06;
  trayBase.castShadow = trayBase.receiveShadow = true;
  const paper = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), paperMat);
  paper.rotation.x = -PI / 2;
  paper.position.y = 0.132;
  paper.receiveShadow = true;
  trayGroup.add(trayBase, paper);
  turn.add(trayGroup);

  /* shared mini geometries */
  const strandGeo = new THREE.SphereGeometry(0.14, 10, 8).scale(1.65, 0.56, 0.82);
  const cheeseRibGeo = new THREE.SphereGeometry(0.13, 10, 8).scale(1.55, 0.48, 0.9);
  const leafGeo = new THREE.CircleGeometry(0.095, 6);
  const onionGeo = new THREE.BoxGeometry(0.085, 0.072, 0.085);
  const beefCoreGeo = new THREE.SphereGeometry(0.58, 18, 12).scale(1.62, 0.72, 0.58);

  /* taco factory */
  function createTaco(seed, idx) {
    const rand = rng(seed * 41 + idx * 17 + 7);
    const g = new THREE.Group();
    const shell = new THREE.Mesh(tortillaGeometry(seed), tortillaMat);
    shell.castShadow = shell.receiveShadow = true;
    shell.userData.tacoIndex = idx;
    g.add(shell);

    // Pulled braised beef filling core + soft organic chunks peeking along the fold
    const beefGroup = new THREE.Group();
    const core = new THREE.Mesh(beefCoreGeo, beefMat);
    core.position.set(0, 0.54, 0);
    core.castShadow = core.receiveShadow = true;
    beefGroup.add(core);
    for (let i = 0; i < 18; i++) {
      const s = new THREE.Mesh(strandGeo, beefMat);
      const u = (i / 17) * 2 - 1;
      s.position.set(u * 0.74 + (rand() - 0.5) * 0.1, 0.69 + rand() * 0.16, (rand() - 0.5) * 0.34);
      s.rotation.set((rand() - 0.5) * 0.7, (rand() - 0.5) * 1.4, (rand() - 0.5) * 0.45);
      s.scale.set(0.8 + rand() * 0.55, 0.8 + rand() * 0.5, 0.8 + rand() * 0.4);
      s.castShadow = true;
      beefGroup.add(s);
    }
    g.add(beefGroup);

    // Melted cheese skirt + gooey pull ribbons (clearly differentiates Quesabirria!)
    const cheeseGroup = new THREE.Group();
    for (const side of [-1, 1]) {
      const skirt = new THREE.Mesh(cheeseSkirtGeometry(side, seed), cheeseSkirtMat);
      skirt.position.set(0, 0.84, side * 0.47);
      skirt.rotation.x = side * 0.42;
      skirt.scale.set(1.06, 1.32, 1.15);
      cheeseGroup.add(skirt);
    }
    for (let i = 0; i < 9; i++) {
      const rib = new THREE.Mesh(cheeseRibGeo, meltedCheeseMat);
      const u = (i / 8) * 2 - 1;
      rib.position.set(u * 0.68 + (rand() - 0.5) * 0.08, 0.82 + rand() * 0.1, (rand() - 0.5) * 0.36);
      rib.rotation.set(0.25 + rand() * 0.4, (rand() - 0.5) * 1.2, (rand() - 0.5) * 0.4);
      rib.scale.set(0.95 + rand() * 0.45, 0.9 + rand() * 0.35, 0.9 + rand() * 0.4);
      cheeseGroup.add(rib);
    }
    g.add(cheeseGroup);

    // Fresh chopped cilantro leaves
    const cilantroGroup = new THREE.Group();
    for (let i = 0; i < 18; i++) {
      const lf = new THREE.Mesh(leafGeo, cilantroMats[i % 2]);
      lf.position.set((rand() - 0.5) * 1.55, 0.92 + rand() * 0.12, (rand() - 0.5) * 0.38);
      lf.rotation.set(-PI * 0.5 + (rand() - 0.5) * 1.0, rand() * PI * 2, (rand() - 0.5) * 0.8);
      lf.scale.set(0.85 + rand() * 0.55, 0.6 + rand() * 0.45, 1);
      cilantroGroup.add(lf);
    }
    g.add(cilantroGroup);

    // Diced crisp white onions
    const onionsGroup = new THREE.Group();
    for (let i = 0; i < 20; i++) {
      const on = new THREE.Mesh(onionGeo, onionMat);
      on.position.set((rand() - 0.5) * 1.5, 0.93 + rand() * 0.13, (rand() - 0.5) * 0.36);
      on.rotation.set(rand() * PI, rand() * PI, rand() * PI);
      on.scale.setScalar(0.75 + rand() * 0.5);
      on.castShadow = true;
      onionsGroup.add(on);
    }
    g.add(onionsGroup);

    g.traverse((o) => {
      if (o.isMesh) o.userData.tacoIndex = idx;
    });

    return {
      g,
      shell,
      cheeseGroup,
      cilantroGroup,
      onionsGroup,
      homePos: new THREE.Vector3(),
      homeRot: new THREE.Euler(),
      drop: reduced ? 1 : -idx * 0.08,
      wetT: 0,
    };
  }

  /* steaming consommé bowl (clickable to trigger taco dip) */
  const bowlGroup = new THREE.Group();
  const bowlLathe = new THREE.LatheGeometry([
    new THREE.Vector2(0, 0),
    new THREE.Vector2(0.72, 0),
    new THREE.Vector2(0.88, 0.25),
    new THREE.Vector2(1.06, 0.86),
    new THREE.Vector2(1.12, 0.96),
    new THREE.Vector2(1.0, 0.96),
    new THREE.Vector2(0.85, 0.26),
    new THREE.Vector2(0, 0.16),
  ], 40);
  const bowlMesh = new THREE.Mesh(bowlLathe, bowlMat);
  bowlMesh.castShadow = bowlMesh.receiveShadow = true;
  const brothMesh = new THREE.Mesh(new THREE.CircleGeometry(0.99, 40), brothMat);
  brothMesh.rotation.x = -PI / 2;
  brothMesh.position.y = 0.83;

  // Expanding broth ripple rings
  const ripples = [0, 1].map(() => {
    const rm = new THREE.Mesh(
      new THREE.RingGeometry(0.14, 0.2, 36),
      new THREE.MeshBasicMaterial({ color: '#FF9E44', transparent: true, opacity: 0, side: THREE.DoubleSide, depthWrite: false }),
    );
    rm.rotation.x = -PI / 2;
    rm.position.y = 0.842;
    bowlGroup.add(rm);
    return { mesh: rm, age: 99 };
  });
  bowlGroup.add(bowlMesh, brothMesh);
  bowlGroup.traverse((o) => { if (o.isMesh) o.userData.isBowl = true; });
  turn.add(bowlGroup);

  // Continuous rising steam puffs over the consommé
  const steam = Array.from({ length: 10 }, (_, i) => {
    const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: puffTex, transparent: true, depthWrite: false, opacity: 0 }));
    s.userData = { phase: i / 10, rx: ((i * 37) % 100) / 100 - 0.5, rz: ((i * 61) % 100) / 100 - 0.5 };
    bowlGroup.add(s);
    return s;
  });

  /* interactive 3D lime wedge */
  const limeGroup = buildLimeWedge(limePulpMat);
  const limeHomePos = new THREE.Vector3();
  const limeHomeRot = new THREE.Euler(0.38, -0.45, -0.08);
  turn.add(limeGroup);

  /* particle droplets for lime squeeze & consommé dip splash */
  const dropGeo = new THREE.SphereGeometry(0.055, 8, 8);
  const limeDrops = Array.from({ length: 24 }, () => {
    const m = new THREE.Mesh(dropGeo, new THREE.MeshPhysicalMaterial({ color: '#DCFA4A', roughness: 0.1, clearcoat: 1 }));
    m.visible = false;
    turn.add(m);
    return { m, vel: new THREE.Vector3(), life: 0 };
  });
  const soupDrops = Array.from({ length: 14 }, () => {
    const m = new THREE.Mesh(dropGeo, new THREE.MeshPhysicalMaterial({ color: '#C92B12', roughness: 0.1, clearcoat: 1 }));
    m.visible = false;
    turn.add(m);
    return { m, vel: new THREE.Vector3(), life: 0 };
  });

  /* dynamic scene state */
  let tacos = [];
  let trayBounds = { w: 4.5, d: 2.8 };
  let current = null;
  let cheeseT = 0;
  let cilantroT = 1;
  let onionsT = 1;
  let limeAnim = -1; // >=0 while squeezing
  let dipAnim = -1; // >=0 while dipping
  let dipTacoIdx = 0;
  let dipSplashed = false;
  let limeSplashed = false;
  let rippleIdx = 0;

  const triggerRipple = () => {
    const r = ripples[rippleIdx % ripples.length];
    r.age = 0;
    rippleIdx++;
  };

  function layoutTacos(count) {
    const oldCount = tacos.length;
    tacos.forEach((t) => turn.remove(t.g));
    tacos = [];

    const twoRows = count > 5;
    const frontN = twoRows ? Math.ceil(count / 2) : count;
    const backN = twoRows ? Math.floor(count / 2) : 0;
    const spacingZ = 0.88;
    const rowX = 1.95;

    // Orient tacos nicely facing 3/4 camera along X-axis depth
    const trayW = twoRows ? 4.4 : 2.85;
    const trayD = Math.max(2.35, frontN * spacingZ + 1.05);
    trayBounds = { w: trayW, d: trayD };
    trayBase.scale.set(trayW + 0.45, 1, trayD + 0.45);
    paper.scale.set(trayW + 0.08, trayD + 0.08, 1);
    paperTex.repeat.set(Math.max(1, (trayW + 0.1) / 2.2), Math.max(1, (trayD + 0.1) / 2.2));
    trayGroup.position.set(-0.65, 0, 0);

    let idx = 0;
    const placeRow = (n, xPos) => {
      for (let i = 0; i < n; i++) {
        const rand = rng(count * 13 + idx * 29 + 3);
        const taco = createTaco(1 + idx * 0.7, idx);
        const zPos = (i - (n - 1) / 2) * spacingZ;
        taco.homePos.set(trayGroup.position.x + xPos + (rand() - 0.5) * 0.08, 0.15, zPos);
        taco.homeRot.set((rand() - 0.5) * 0.05, 0.12 + (rand() - 0.5) * 0.12, (rand() - 0.5) * 0.08);
        taco.g.position.copy(taco.homePos);
        taco.g.rotation.copy(taco.homeRot);
        taco.drop = reduced || idx < oldCount ? 1 : -(i * 0.12);
        turn.add(taco.g);
        tacos.push(taco);
        idx++;
      }
    };
    if (twoRows) {
      placeRow(backN, -rowX * 0.55);
      placeRow(frontN, rowX * 0.52);
    } else {
      placeRow(frontN, 0);
    }

    // Position consommé bowl neatly beside the tray
    bowlGroup.position.set(trayGroup.position.x + trayW * 0.5 + 1.55, 0, -trayD * 0.14);
    limeHomePos.set(bowlGroup.position.x - 0.16, 0.56, bowlGroup.position.z + 1.48);
    limeGroup.position.copy(limeHomePos);
    limeGroup.rotation.copy(limeHomeRot);

    dipTacoIdx = tacos.length - 1;
  }

  /* camera framing */
  let W = 1;
  let H = 1;
  let yaw = -0.34;
  let yawTo = -0.34;
  let pitch = 0.62;
  let pitchTo = 0.62;
  let dist = 0;

  function fit() {
    const tan = Math.tan((camera.fov * PI) / 360);
    const aspect = W / H;
    const totalHalfW = (trayBounds.w + 2.9) * 0.56;
    const totalHalfD = trayBounds.d * 0.54 + 0.55;
    return Math.max(totalHalfW / (tan * aspect), (totalHalfD + 1.0) / tan) + totalHalfD * 0.65 + 0.9;
  }
  function resetView() {
    yawTo = -0.34 + Math.round((yawTo + 0.34) / (PI * 2)) * PI * 2;
    pitchTo = 0.62;
  }

  new ResizeObserver(() => {
    const w = canvas.clientWidth;
    const h = canvas.clientHeight;
    if (!w || !h) return;
    W = w;
    H = h;
    renderer.setPixelRatio(Math.min(devicePixelRatio || 1, W < 700 ? 1.6 : 2));
    renderer.setSize(W, H, false);
    camera.aspect = W / H;
    camera.updateProjectionMatrix();
    dist = 0;
  }).observe(canvas);

  /* interaction: drag to spin, tap lime to squeeze, tap taco/bowl to dip */
  const ray = new THREE.Raycaster();
  let drag = null;
  let lastTap = 0;

  const squeezeLime = () => {
    limeAnim = 0;
    limeSplashed = false;
    onSqueeze();
  };
  const dipTaco = (index) => {
    dipTacoIdx = typeof index === 'number' && tacos[index] ? index : tacos.length - 1;
    dipAnim = 0;
    dipSplashed = false;
    onDip();
  };

  canvas.addEventListener('keydown', (e) => {
    if (e.key === 'ArrowLeft') yawTo -= 0.35;
    else if (e.key === 'ArrowRight') yawTo += 0.35;
    else if (e.key === 'Home') resetView();
    else return;
    e.preventDefault();
    onInteract();
  });
  canvas.addEventListener('pointerdown', (e) => {
    drag = { x: e.clientX, y: e.clientY, moved: 0 };
    canvas.setPointerCapture(e.pointerId);
  });
  canvas.addEventListener('pointermove', (e) => {
    if (!drag) return;
    const dx = e.clientX - drag.x;
    const dy = e.clientY - drag.y;
    drag.moved += Math.abs(dx) + Math.abs(dy);
    if (drag.moved > 10) onInteract();
    drag.x = e.clientX;
    drag.y = e.clientY;
    yawTo += dx * 0.008;
    pitchTo = Math.min(1.22, Math.max(0.28, pitchTo + dy * 0.005));
  });
  canvas.addEventListener('pointercancel', () => { drag = null; });
  canvas.addEventListener('pointerup', (e) => {
    const tapped = drag && drag.moved < 8;
    const doubled = tapped && e.timeStamp - lastTap < 320;
    if (tapped) { lastTap = doubled ? 0 : e.timeStamp; onInteract(); }
    if (doubled) { resetView(); drag = null; return; }
    if (tapped && !reduced) {
      const box = canvas.getBoundingClientRect();
      ray.setFromCamera(
        new THREE.Vector2(((e.clientX - box.left) / box.width) * 2 - 1, 1 - ((e.clientY - box.top) / box.height) * 2),
        camera,
      );
      const hits = ray.intersectObjects(turn.children, true);
      if (hits.length) {
        const obj = hits[0].object;
        if (obj.userData.isLime) squeezeLime();
        else if (obj.userData.isBowl) dipTaco();
        else if (typeof obj.userData.tacoIndex === 'number') dipTaco(obj.userData.tacoIndex);
      }
    }
    drag = null;
  });

  const bounce = (t) => {
    const n = 7.5625;
    const d = 2.75;
    if (t < 1 / d) return n * t * t;
    if (t < 2 / d) return n * (t -= 1.5 / d) * t + 0.75;
    if (t < 2.5 / d) return n * (t -= 2.25 / d) * t + 0.9375;
    return n * (t -= 2.625 / d) * t + 0.984375;
  };

  const launchDroplets = (pool, origin, spread, speedUp, speedOut) => {
    pool.forEach((d, i) => {
      const a = (i / pool.length) * PI * 2 + Math.random() * 0.6;
      const r = Math.random() * spread;
      d.m.position.set(origin.x + Math.cos(a) * r, origin.y, origin.z + Math.sin(a) * r);
      d.vel.set(Math.cos(a) * (0.4 + Math.random() * speedOut), speedUp + Math.random() * 1.6, Math.sin(a) * (0.4 + Math.random() * speedOut));
      d.life = 0.85 + Math.random() * 0.45;
      d.m.visible = true;
    });
  };

  function frame(dt, time) {
    if (!current) return;
    if (reduced) { dt = 1; time = 2; }
    yaw = damp(yaw, yawTo + (reduced ? 0 : Math.sin(time * 0.34) * 0.06), 7, dt);
    pitch = damp(pitch, pitchTo, 7, dt);
    turn.rotation.y = yaw;

    cheeseT = damp(cheeseT, current.cheese ? 1 : 0, 9, dt);
    cilantroT = damp(cilantroT, current.cilantro ? 1 : 0, 10, dt);
    onionsT = damp(onionsT, current.onions ? 1 : 0, 10, dt);

    // Update tacos
    tacos.forEach((t, i) => {
      if (t.drop < 1) t.drop = Math.min(1, t.drop + dt * 1.85);
      const baseDropY = (1 - bounce(clamp01(t.drop))) * 4.2;

      t.cheeseGroup.visible = cheeseT > 0.02;
      t.cheeseGroup.scale.setScalar(smooth(cheeseT));
      t.cilantroGroup.visible = cilantroT > 0.02;
      t.cilantroGroup.scale.set(1, Math.max(0.05, smooth(cilantroT)), 1);
      t.onionsGroup.visible = onionsT > 0.02;
      t.onionsGroup.scale.set(1, Math.max(0.05, smooth(onionsT)), 1);

      // Dip animation for the chosen taco
      if (dipAnim >= 0 && i === dipTacoIdx && !reduced) {
        const p = dipAnim / 1.85;
        const arc = p < 0.35 ? smooth(p / 0.35)
          : p < 0.58 ? 1.0
            : p < 0.72 ? 1.0
              : 1 - smooth((p - 0.72) / 0.28);
        const dunk = p >= 0.34 && p <= 0.68 ? Math.sin(((p - 0.34) / 0.34) * PI) : 0;
        const target = new THREE.Vector3(bowlGroup.position.x, 2.48 - dunk * 1.15, bowlGroup.position.z);
        t.g.position.lerpVectors(t.homePos, target, arc);
        t.g.position.y += Math.sin(arc * PI) * 0.45;
        t.g.rotation.set(
          lerp(t.homeRot.x, 0.22, arc),
          lerp(t.homeRot.y, -0.35, arc),
          lerp(t.homeRot.z, -1.25 * (0.4 + 0.6 * dunk), arc),
        );
        if (dunk > 0.55 && !dipSplashed) {
          dipSplashed = true;
          t.wetT = 1;
          triggerRipple();
          launchDroplets(soupDrops, new THREE.Vector3(bowlGroup.position.x, 0.96, bowlGroup.position.z), 0.35, 2.2, 1.5);
        }
      } else {
        t.g.position.set(t.homePos.x, t.homePos.y + baseDropY, t.homePos.z);
        t.g.rotation.copy(t.homeRot);
      }
      t.g.visible = t.drop > 0;
      t.wetT = Math.max(0, t.wetT - dt * 0.08);
      t.shell.material = t.wetT > 0.35 ? tortillaWetMat : tortillaMat;
    });

    if (dipAnim >= 0) {
      dipAnim += dt;
      if (dipAnim >= 1.85) dipAnim = -1;
    }

    // Lime wedge squeeze animation
    limeGroup.visible = current.lime || limeAnim >= 0;
    if (limeAnim >= 0 && !reduced) {
      limeAnim += dt;
      const p = limeAnim / 1.45;
      const rise = p < 0.35 ? smooth(p / 0.35) : p > 0.68 ? 1 - smooth((p - 0.68) / 0.32) : 1;
      const sq = p >= 0.32 && p <= 0.66 ? Math.sin(((p - 0.32) / 0.34) * PI) : 0;
      const overTray = new THREE.Vector3(trayGroup.position.x + 0.1, 2.75, 0);
      limeGroup.position.lerpVectors(limeHomePos, overTray, rise);
      limeGroup.rotation.set(
        lerp(limeHomeRot.x, 0.6, rise),
        lerp(limeHomeRot.y, 0.15, rise),
        lerp(limeHomeRot.z, PI * 0.72, rise),
      );
      limeGroup.scale.set(1 - sq * 0.18, 1 + sq * 0.16, 1 - sq * 0.14);
      if (sq > 0.6 && !limeSplashed) {
        limeSplashed = true;
        launchDroplets(limeDrops, new THREE.Vector3(overTray.x, overTray.y - 0.25, overTray.z), 0.32, 0.3, 1.35);
      }
      if (limeAnim >= 1.45) {
        limeAnim = -1;
        limeGroup.scale.setScalar(1);
      }
    } else {
      limeGroup.position.copy(limeHomePos);
      limeGroup.rotation.copy(limeHomeRot);
      limeGroup.scale.setScalar(1);
    }

    // Animate droplets
    for (const pool of [limeDrops, soupDrops]) {
      for (const d of pool) {
        if (d.life <= 0) { d.m.visible = false; continue; }
        d.life -= dt;
        d.vel.y -= 8.8 * dt;
        d.m.position.addScaledVector(d.vel, dt);
        if (d.m.position.y < 0.16) { d.m.position.y = 0.16; d.life = 0; d.m.visible = false; }
      }
    }

    // Animate consommé bowl visibility & ripples & steam
    bowlGroup.visible = current.consomme || dipAnim >= 0;
    for (const r of ripples) {
      if (r.age > 1.8) { r.mesh.material.opacity = 0; continue; }
      r.age += dt;
      const p = r.age / 1.8;
      r.mesh.scale.setScalar(1 + p * 4.4);
      r.mesh.material.opacity = (1 - p) * 0.65;
    }
    if (bowlGroup.visible) {
      steam.forEach((s) => {
        const { phase, rx, rz } = s.userData;
        const t = (phase + time * 0.16) % 1;
        s.position.set(rx * 1.1 + Math.sin(time * 0.9 + phase * 9) * 0.18, 0.95 + t * 2.1, rz * 1.1);
        s.scale.setScalar(0.65 + t * 1.35);
        s.material.opacity = Math.sin(t * PI) * 0.24;
      });
    }

    const want = fit();
    dist = dist ? damp(dist, want, 5, dt) : want;
    camera.position.set(0, 0.85 + Math.sin(pitch) * dist, Math.cos(pitch) * dist);
    camera.lookAt(0, 0.52, 0);
    renderer.render(scene, camera);
  }

  function set(s) {
    const old = current;
    current = structuredClone(s);
    if (!old || old.qty !== s.qty) layoutTacos(s.qty);
    if (old && !old.lime && s.lime && !reduced) {
      limeAnim = 0;
      limeSplashed = false;
    }
    if (old && !old.consomme && s.consomme && !reduced) {
      triggerRipple();
    }
  }

  set(state);
  loopInView(canvas, frame);
  return { set, squeezeLime, dipTaco };
}
