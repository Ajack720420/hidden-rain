import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';

/**
 * Canon coordinates of Konan's 600 Billion Paper Bomb Chasm (Kami no Shisha no Jutsu / 神の紙者の術)
 * splitting the southeastern open Rain Lake outside Amegakure.
 */
export const KONAN_PAPER_CHASM = {
  cx: 142,
  cz: 294,
  halfLen: 50,
  halfWid: 19,
  rotRad: -0.24,
  depthM: 36,
} as const;

/**
 * Pure deterministic test for whether a world (x, z) point lies inside Konan's parted Paper Bomb Sea.
 * Used both by terrain sculpting (carving the abyss floor) and unit tests.
 */
export function isInsideKonanPaperChasm(x: number, z: number, marginM = 0): boolean {
  const dx = x - KONAN_PAPER_CHASM.cx;
  const dz = z - KONAN_PAPER_CHASM.cz;
  const c = Math.cos(-KONAN_PAPER_CHASM.rotRad);
  const s = Math.sin(-KONAN_PAPER_CHASM.rotRad);
  const lx = dx * c - dz * s;
  const lz = dx * s + dz * c;
  const a = Math.max(1, KONAN_PAPER_CHASM.halfLen + marginM);
  const b = Math.max(1, KONAN_PAPER_CHASM.halfWid + marginM);
  return (lx * lx) / (a * a) + (lz * lz) / (b * b) <= 1.0;
}

export interface KonanPaperBombChasmHandle {
  group: THREE.Group;
  emissiveMaterials: THREE.MeshStandardMaterial[];
  update: (elapsedSec: number) => void;
  dispose: () => void;
}

// Pre-allocated animation helpers (zero GC in render loop)
const _instMat = new THREE.Matrix4();
const _instPos = new THREE.Vector3();
const _instQuat = new THREE.Quaternion();
const _instEuler = new THREE.Euler();
const _instScale = new THREE.Vector3();

/**
 * Procedural 512x512 stacked explosive paper-bomb wall texture (600 billion layered origami tags!).
 * Top of UV (v=1) = cool rain-lit white paper tags; Bottom of UV (v=0) = blazing ignited amber-orange tags!
 */
function createPaperBombWallTextures(): {
  albedoMap: THREE.CanvasTexture;
  emissiveMap: THREE.CanvasTexture;
} {
  const size = 512;
  const colCanvas = document.createElement('canvas');
  colCanvas.width = size;
  colCanvas.height = size;
  const ctx = colCanvas.getContext('2d');

  const emCanvas = document.createElement('canvas');
  emCanvas.width = size;
  emCanvas.height = size;
  const ectx = emCanvas.getContext('2d');

  if (ctx && ectx) {
    // Base stacked paper cream-white to warm scorched ivory gradient
    const baseGrad = ctx.createLinearGradient(0, 0, 0, size);
    baseGrad.addColorStop(0, '#eef1f6');
    baseGrad.addColorStop(0.38, '#dce1ea');
    baseGrad.addColorStop(0.68, '#d4b898');
    baseGrad.addColorStop(0.88, '#e87928');
    baseGrad.addColorStop(1.0, '#ff4510');
    ctx.fillStyle = baseGrad;
    ctx.fillRect(0, 0, size, size);

    // Emissive base: dark cool upper wall -> glowing chain-reaction detonation glow near abyss floor
    const emGrad = ectx.createLinearGradient(0, 0, 0, size);
    emGrad.addColorStop(0, '#000000');
    emGrad.addColorStop(0.42, '#090300');
    emGrad.addColorStop(0.68, '#4a1804');
    emGrad.addColorStop(0.86, '#d9530f');
    emGrad.addColorStop(1.0, '#ffb43b');
    ectx.fillStyle = emGrad;
    ectx.fillRect(0, 0, size, size);

    // Hundreds of tiled rectangular explosive paper tags (起爆札) with talisman borders & "爆" kanji seals
    const cols = 16;
    const rows = 12;
    const cw = size / cols;
    const ch = size / rows;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';

    for (let r = 0; r < rows; r++) {
      const y0 = r * ch;
      const rowOffset = (r % 2) * (cw * 0.45);
      const depthFrac = r / (rows - 1); // 0 = top rim, 1 = fiery abyss floor

      for (let c = -1; c <= cols; c++) {
        const x0 = c * cw + rowOffset;
        const hash = Math.abs(Math.sin(r * 71.3 + c * 39.7) * 43758.5453) % 1;

        // Slightly varied off-white paper tag rectangle
        const lum = Math.round(218 + hash * 28 - depthFrac * 24);
        const warmR = Math.min(255, Math.round(lum + depthFrac * 36));
        const warmG = Math.max(120, Math.round(lum - depthFrac * 18));
        const warmB = Math.max(80, Math.round(lum - depthFrac * 52));
        ctx.fillStyle = `rgb(${warmR},${warmG},${warmB})`;
        ctx.fillRect(x0 + 1.5, y0 + 1.5, cw - 3, ch - 3);

        // Layered paper edge shadow
        ctx.strokeStyle = 'rgba(26, 30, 38, 0.58)';
        ctx.lineWidth = 1.4;
        ctx.strokeRect(x0 + 1.5, y0 + 1.5, cw - 3, ch - 3);

        // Inner talisman frame + red/black seal stroke
        ctx.strokeStyle = depthFrac > 0.55 ? 'rgba(180, 32, 12, 0.72)' : 'rgba(42, 46, 56, 0.55)';
        ctx.lineWidth = 1;
        ctx.strokeRect(x0 + 4.5, y0 + 4.5, cw - 9, ch - 9);

        // Iconic "爆" (Explosion) calligraphy seal in the center of each paper bomb!
        ctx.font = 'bold 14px serif';
        ctx.fillStyle = hash > 0.62 ? '#9c1c1c' : '#1b1d24';
        ctx.fillText('爆', x0 + cw * 0.5, y0 + ch * 0.52);

        // Randomly igniting paper bombs scattered across the wall (glowing orange-gold emissive tags!)
        const ignitionProb = depthFrac * 0.55 + (hash > 0.87 ? 0.45 : 0);
        if (ignitionProb > 0.46) {
          ectx.fillStyle = depthFrac > 0.72 ? '#ffae38' : '#ff6818';
          ectx.fillRect(x0 + 3, y0 + 3, cw - 6, ch - 6);
          // Bright ember center spark
          ectx.fillStyle = '#fff0a8';
          ectx.fillRect(x0 + cw * 0.34, y0 + ch * 0.34, cw * 0.32, ch * 0.32);
        }
      }
    }
  }

  const albedoMap = new THREE.CanvasTexture(colCanvas);
  albedoMap.colorSpace = THREE.SRGBColorSpace;
  albedoMap.wrapS = THREE.RepeatWrapping;
  albedoMap.wrapT = THREE.ClampToEdgeWrapping;
  albedoMap.repeat.set(9, 1);
  albedoMap.anisotropy = 8;
  albedoMap.needsUpdate = true;

  const emissiveMap = new THREE.CanvasTexture(emCanvas);
  emissiveMap.colorSpace = THREE.SRGBColorSpace;
  emissiveMap.wrapS = THREE.RepeatWrapping;
  emissiveMap.wrapT = THREE.ClampToEdgeWrapping;
  emissiveMap.repeat.set(9, 1);
  emissiveMap.anisotropy = 8;
  emissiveMap.needsUpdate = true;

  return { albedoMap, emissiveMap };
}

/**
 * Crisp single explosive paper-bomb tag texture (`起爆札` with `爆` kanji & red seal border)
 * used on the 520 swirling animated origami paper bombs!
 */
function createSinglePaperBombTexture(): THREE.CanvasTexture {
  const w = 128;
  const h = 192;
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    ctx.fillStyle = '#f4f2eb';
    ctx.fillRect(0, 0, w, h);

    // Outer & inner Japanese talisman ink border
    ctx.strokeStyle = '#1b1d24';
    ctx.lineWidth = 6;
    ctx.strokeRect(8, 8, w - 16, h - 16);
    ctx.strokeStyle = '#b91c1c';
    ctx.lineWidth = 3;
    ctx.strokeRect(18, 18, w - 36, h - 36);

    // Top & bottom seal bars
    ctx.fillStyle = '#1b1d24';
    ctx.fillRect(28, 30, w - 56, 6);
    ctx.fillRect(28, h - 36, w - 56, 6);

    // Bold center "爆" kanji
    ctx.fillStyle = '#16181f';
    ctx.font = 'bold 62px serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('爆', w * 0.5, h * 0.52);

    // Glowing red-orange ignition corner embers
    const ember = ctx.createRadialGradient(w * 0.8, h * 0.85, 2, w * 0.8, h * 0.85, 36);
    ember.addColorStop(0, 'rgba(255, 195, 70, 0.92)');
    ember.addColorStop(0.5, 'rgba(245, 82, 20, 0.55)');
    ember.addColorStop(1, 'rgba(245, 82, 20, 0)');
    ctx.fillStyle = ember;
    ctx.fillRect(0, 0, w, h);
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  tex.needsUpdate = true;
  return tex;
}

/**
 * Procedural radial inferno glow texture for the blazing chain-detonation floor of the 600-billion-bomb abyss.
 */
function createAbyssBlastTexture(): THREE.CanvasTexture {
  const size = 512;
  const c = document.createElement('canvas');
  c.width = size;
  c.height = size;
  const ctx = c.getContext('2d');
  if (ctx) {
    const g = ctx.createRadialGradient(size * 0.5, size * 0.5, 18, size * 0.5, size * 0.5, size * 0.5);
    g.addColorStop(0, '#fff7cc');
    g.addColorStop(0.24, '#ffae2b');
    g.addColorStop(0.55, '#e84910');
    g.addColorStop(0.82, '#7c1808');
    g.addColorStop(1, '#1a0704');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, size, size);

    // Bright concentric explosion blast rings & paper ash streaks
    for (let i = 0; i < 18; i++) {
      const r = 30 + i * 12;
      ctx.strokeStyle = i % 2 === 0 ? 'rgba(255, 232, 150, 0.32)' : 'rgba(255, 110, 28, 0.25)';
      ctx.lineWidth = 2.5 + (i % 3);
      ctx.beginPath();
      ctx.arc(size * 0.5, size * 0.5, r, 0, Math.PI * 2);
      ctx.stroke();
    }
  }
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  return tex;
}

/**
 * Builds sheer, inward-facing split-ocean canyon walls plunging 36m straight down into the
 * blazing abyss of 600 billion explosive paper bombs (FrontSide inward winding so zero outer
 * shell ever shows through translucent lake water!).
 */
function buildPartedPaperChasmWallGeometry(): THREE.BufferGeometry {
  const segsU = 88;
  // Sheer vertical parted-sea strata plunging straight down from the water split rim (y = 1.4m -> -34m)
  const rows: Array<{ y: number; scale: number; v: number }> = [
    { y: 1.6, scale: 1.01, v: 1.0 },   // Crisp parted-water foam & fluttering paper crest at lake edge
    { y: 0.2, scale: 0.99, v: 0.94 },  // Waterline split rim (aligned tightly with water discard cutout!)
    { y: -4.0, scale: 0.96, v: 0.82 }, // Upper sheer vertical paper-bomb cliff
    { y: -10.5, scale: 0.92, v: 0.64 },// Mid-upper stacked paper wall
    { y: -17.5, scale: 0.87, v: 0.44 },// Mid glowing ignition strata
    { y: -24.5, scale: 0.81, v: 0.22 },// Lower blazing paper wall
    { y: -33.0, scale: 0.74, v: 0.0 }, // Deep inferno abyss floor junction
  ];

  const a = KONAN_PAPER_CHASM.halfLen;
  const b = KONAN_PAPER_CHASM.halfWid;
  const positions: number[] = [];
  const uvs: number[] = [];
  const indices: number[] = [];

  for (let r = 0; r < rows.length; r++) {
    const row = rows[r];
    for (let i = 0; i <= segsU; i++) {
      const u = i / segsU;
      const theta = u * Math.PI * 2;
      // Match the exact organic edge undulation of the water shader's chasm cutout
      const ripple =
        1.0 +
        0.042 * Math.sin(theta * 7.0) +
        0.022 * Math.cos(theta * 13.0);
      const crestWaveY =
        r === 0
          ? Math.sin(theta * 6.0) * 0.55 + Math.cos(theta * 11.0) * 0.35
          : 0;

      const x = Math.cos(theta) * a * row.scale * ripple;
      const z = Math.sin(theta) * b * row.scale * ripple;
      const y = row.y + crestWaveY;

      positions.push(x, y, z);
      // From inside the chasm looking outward, +theta goes left-to-right so upright kanji ("爆") reads forward
      uvs.push(u, row.v);
    }
  }

  const stride = segsU + 1;
  // Inward-facing counter-clockwise winding ((-cos, 0, -sin) normal) so only interior abyss cliffs render
  for (let r = 0; r < rows.length - 1; r++) {
    for (let i = 0; i < segsU; i++) {
      const i0 = r * stride + i;
      const i1 = i0 + 1;
      const i2 = (r + 1) * stride + i;
      const i3 = i2 + 1;
      indices.push(i0, i2, i1);
      indices.push(i1, i2, i3);
    }
  }

  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  geo.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
  geo.setIndex(indices);
  geo.computeVertexNormals();
  return geo;
}

/**
 * Procedural fiery vertical flame/explosion plume texture (smooth radial fade, zero hard disc edges).
 */
function createExplosionPlumeTexture(): THREE.CanvasTexture {
  const w = 128;
  const h = 256;
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  const ctx = c.getContext('2d');
  if (ctx) {
    ctx.clearRect(0, 0, w, h);
    const g = ctx.createRadialGradient(w * 0.5, h * 0.72, 6, w * 0.5, h * 0.55, w * 0.55);
    g.addColorStop(0, 'rgba(255, 245, 190, 0.92)');
    g.addColorStop(0.32, 'rgba(255, 152, 38, 0.72)');
    g.addColorStop(0.68, 'rgba(220, 56, 12, 0.34)');
    g.addColorStop(1, 'rgba(120, 18, 4, 0)');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, w, h);
  }
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  return tex;
}

/**
 * Builds Konan's 600 Billion Paper Bomb Chasm (Kami no Shisha no Jutsu) on the southeastern Rain Lake.
 */
export function buildKonanPaperBombChasm(): KonanPaperBombChasmHandle {
  const group = new THREE.Group();
  group.name = 'Amegakure_Konan_Paper_Bomb_Chasm';

  const disposableGeos: THREE.BufferGeometry[] = [];
  const disposableMats: THREE.Material[] = [];
  const disposableTexs: THREE.Texture[] = [];
  const emissiveMaterials: THREE.MeshStandardMaterial[] = [];

  // Local root centered & rotated to match the split-lake opening
  const chasmRoot = new THREE.Group();
  chasmRoot.position.set(KONAN_PAPER_CHASM.cx, 0, KONAN_PAPER_CHASM.cz);
  chasmRoot.rotation.y = KONAN_PAPER_CHASM.rotRad;
  group.add(chasmRoot);

  // 1. Colossal 36m-Deep Sheer Parted Paper-Bomb Abyss Walls (inward FrontSide only — clean split water!)
  const wallTex = createPaperBombWallTextures();
  disposableTexs.push(wallTex.albedoMap, wallTex.emissiveMap);

  const wallGeo = buildPartedPaperChasmWallGeometry();
  const wallMat = new THREE.MeshStandardMaterial({
    color: 0xffffff,
    map: wallTex.albedoMap,
    emissive: 0xff6b1a,
    emissiveMap: wallTex.emissiveMap,
    emissiveIntensity: 1.75,
    roughness: 0.74,
    metalness: 0.04,
    side: THREE.FrontSide,
  });
  disposableGeos.push(wallGeo);
  disposableMats.push(wallMat);
  emissiveMaterials.push(wallMat);

  const wallMesh = new THREE.Mesh(wallGeo, wallMat);
  wallMesh.name = 'Konan_Paper_Bomb_Abyss_Walls';
  wallMesh.userData.isStageProp = true;
  chasmRoot.add(wallMesh);

  // 2. Blazing Chain-Detonation Floor Bed Deep Inside the Split Sea (y = -30.5m)
  const blastTex = createAbyssBlastTexture();
  disposableTexs.push(blastTex);
  const floorGeo = new THREE.CircleGeometry(1, 48);
  floorGeo.rotateX(-Math.PI / 2);
  floorGeo.scale(KONAN_PAPER_CHASM.halfLen * 0.78, 1, KONAN_PAPER_CHASM.halfWid * 0.78);
  const floorMat = new THREE.MeshStandardMaterial({
    color: 0xff8a24,
    map: blastTex,
    emissive: 0xff5a12,
    emissiveMap: blastTex,
    emissiveIntensity: 2.6,
    roughness: 0.32,
    metalness: 0.0,
  });
  disposableGeos.push(floorGeo);
  disposableMats.push(floorMat);
  emissiveMaterials.push(floorMat);

  const floorMesh = new THREE.Mesh(floorGeo, floorMat);
  floorMesh.position.y = -30.5;
  floorMesh.userData.isStageProp = true;
  chasmRoot.add(floorMesh);

  // 3. Erupting Fiery Chain-Reaction Detonation Plumes Deep Inside the Abyss (crossed glowing blast curtains)
  const plumeTex = createExplosionPlumeTexture();
  disposableTexs.push(plumeTex);
  const plumeMat = new THREE.MeshBasicMaterial({
    map: plumeTex,
    color: 0xffa038,
    transparent: true,
    opacity: 0.82,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
    side: THREE.DoubleSide,
  });
  disposableMats.push(plumeMat);

  const blastPlumes: THREE.Group[] = [];
  const plumeSpecs: Array<[number, number, number, number, number]> = [
    [-26, -18, 2.0, 14, 24],
    [-12, -16, -2.8, 18, 28],
    [2, -15, 1.5, 20, 30],
    [16, -17, -2.0, 17, 26],
    [28, -19, 1.8, 14, 23],
  ];
  for (const [px, py, pz, pw, ph] of plumeSpecs) {
    const pGroup = new THREE.Group();
    pGroup.position.set(px, py, pz);
    pGroup.userData.baseY = py;
    const g1 = new THREE.PlaneGeometry(pw, ph);
    const g2 = new THREE.PlaneGeometry(pw, ph);
    g2.rotateY(Math.PI * 0.5);
    disposableGeos.push(g1, g2);
    const m1 = new THREE.Mesh(g1, plumeMat);
    const m2 = new THREE.Mesh(g2, plumeMat);
    m1.userData.isStageProp = true;
    m2.userData.isStageProp = true;
    pGroup.add(m1, m2);
    chasmRoot.add(pGroup);
    blastPlumes.push(pGroup);
  }

  // 4. Sweeping Cascading Paper-Bomb Ribbons Peeling Off Both Interior Canyon Walls Into the Abyss
  const ribbonMat = wallMat.clone();
  ribbonMat.side = THREE.DoubleSide;
  disposableMats.push(ribbonMat);
  emissiveMaterials.push(ribbonMat);

  const ribbonGeos: THREE.BufferGeometry[] = [];
  for (let i = 0; i < 14; i++) {
    const theta = (i / 14) * Math.PI * 2 + 0.12;
    const ribW = 3.8 + (i % 3) * 1.2;
    const ribH = 19 + (i % 4) * 3.2;
    const g = new THREE.PlaneGeometry(ribW, ribH, 2, 10);
    const pos = g.getAttribute('position');
    for (let vi = 0; vi < pos.count; vi++) {
      const py = pos.getY(vi);
      const t = 1 - (py + ribH * 0.5) / ribH;
      const curlZ = Math.sin(t * Math.PI * 1.2) * 2.8 + t * t * 4.2;
      const swayX = Math.sin(t * Math.PI * 2.0 + i) * 0.9;
      pos.setX(vi, pos.getX(vi) + swayX);
      pos.setZ(vi, curlZ);
    }
    g.computeVertexNormals();
    const rx = Math.cos(theta) * KONAN_PAPER_CHASM.halfLen * 0.90;
    const rz = Math.sin(theta) * KONAN_PAPER_CHASM.halfWid * 0.90;
    const m = new THREE.Matrix4()
      .makeTranslation(rx, 0.8 - ribH * 0.48, rz)
      .multiply(new THREE.Matrix4().makeRotationY(-theta - Math.PI * 0.5));
    g.applyMatrix4(m);
    ribbonGeos.push(g);
  }
  const mergedRibbons = mergeGeometries(ribbonGeos, false);
  ribbonGeos.forEach((g) => g.dispose());
  if (mergedRibbons) {
    disposableGeos.push(mergedRibbons);
    const ribbonMesh = new THREE.Mesh(mergedRibbons, ribbonMat);
    ribbonMesh.name = 'Konan_Cascading_Paper_Ribbons';
    ribbonMesh.userData.isStageProp = true;
    chasmRoot.add(ribbonMesh);
  }

  // 5. 520 Animated Swirling Origami Paper Bomb Tags (`爆`) Rising From the Split Ocean!
  const tagTex = createSinglePaperBombTexture();
  disposableTexs.push(tagTex);
  const tagGeo = new THREE.PlaneGeometry(0.95, 1.48);
  const tagMat = new THREE.MeshStandardMaterial({
    color: 0xffffff,
    map: tagTex,
    emissive: 0xff7722,
    emissiveIntensity: 0.38,
    roughness: 0.62,
    metalness: 0.04,
    side: THREE.DoubleSide,
  });
  disposableGeos.push(tagGeo);
  disposableMats.push(tagMat);
  emissiveMaterials.push(tagMat);

  const tagCount = 520;
  const tagInst = new THREE.InstancedMesh(tagGeo, tagMat, tagCount);
  tagInst.name = 'Konan_Swirling_Paper_Bombs';
  tagInst.frustumCulled = false;
  tagInst.userData.isStageProp = true;
  chasmRoot.add(tagInst);

  interface SwirlingParticle {
    angle0: number;
    radFrac: number;
    y0: number;
    riseSpeed: number;
    orbitSpeed: number;
    tumbleA: number;
    tumbleB: number;
    scale: number;
  }

  let rng = 253600;
  const nextRand = () => {
    rng = (rng * 1664525 + 1013904223) >>> 0;
    return rng / 4294967296;
  };

  const tagParticles: SwirlingParticle[] = [];
  for (let i = 0; i < tagCount; i++) {
    tagParticles.push({
      angle0: nextRand() * Math.PI * 2,
      radFrac: 0.22 + nextRand() * 0.88,
      y0: -22 + nextRand() * 44,
      riseSpeed: 1.4 + nextRand() * 2.8,
      orbitSpeed: (0.14 + nextRand() * 0.28) * (i % 2 === 0 ? 1 : -1),
      tumbleA: 1.2 + nextRand() * 2.4,
      tumbleB: 0.8 + nextRand() * 2.1,
      scale: 0.72 + nextRand() * 0.92,
    });
  }

  // 6. 200 Glowing Orange-Gold Detonation Ember Sparks Rising From the Chasm
  const emberGeo = new THREE.OctahedronGeometry(0.28, 0);
  const emberMat = new THREE.MeshStandardMaterial({
    color: 0xffd166,
    emissive: 0xff6210,
    emissiveIntensity: 2.6,
    roughness: 0.2,
    metalness: 0.0,
  });
  disposableGeos.push(emberGeo);
  disposableMats.push(emberMat);
  emissiveMaterials.push(emberMat);

  const emberCount = 200;
  const emberInst = new THREE.InstancedMesh(emberGeo, emberMat, emberCount);
  emberInst.name = 'Konan_Detonation_Embers';
  emberInst.frustumCulled = false;
  emberInst.userData.isStageProp = true;
  chasmRoot.add(emberInst);

  const emberParticles: SwirlingParticle[] = [];
  for (let i = 0; i < emberCount; i++) {
    emberParticles.push({
      angle0: nextRand() * Math.PI * 2,
      radFrac: 0.12 + nextRand() * 0.75,
      y0: -26 + nextRand() * 42,
      riseSpeed: 2.2 + nextRand() * 3.8,
      orbitSpeed: (0.2 + nextRand() * 0.35) * (i % 2 === 0 ? 1 : -1),
      tumbleA: 2.0 + nextRand() * 3.0,
      tumbleB: 1.5 + nextRand() * 2.5,
      scale: 0.55 + nextRand() * 1.15,
    });
  }

  // 7. Confrontation Ruins Pier & Konan's Origami Paper-Angel Wing Monument at the Western Chasm Rim!
  const pierConcreteGeos: THREE.BufferGeometry[] = [];
  const pierPipeGeos: THREE.BufferGeometry[] = [];
  const wingGeos: THREE.BufferGeometry[] = [];

  const addBox = (
    arr: THREE.BufferGeometry[],
    w: number,
    h: number,
    d: number,
    x: number,
    y: number,
    z: number,
    rotY = 0,
    rotZ = 0,
  ) => {
    const g = new THREE.BoxGeometry(w, h, d);
    if (rotZ !== 0) g.rotateZ(rotZ);
    if (rotY !== 0) g.rotateY(rotY);
    g.translate(x, y, z);
    arr.push(g);
  };

  // Western weathered concrete confrontation abutment right on the rim (local x = -48, z = 14)
  addBox(pierConcreteGeos, 11, 4.2, 8.5, -49, 0.2, 14, 0.16);
  addBox(pierConcreteGeos, 6.5, 3.4, 5.5, -44, -0.3, 11, -0.14);
  const stub1 = new THREE.CylinderGeometry(1.0, 1.1, 6.8, 10);
  stub1.rotateZ(Math.PI * 0.38);
  stub1.translate(-46, 1.6, 17.5);
  pierPipeGeos.push(stub1);

  // Far eastern shattered battle pier remnant (local x = +54, z = -2)
  addBox(pierConcreteGeos, 9.5, 4.0, 8.0, 54, 0.0, -2, -0.18);
  addBox(pierConcreteGeos, 4.6, 5.2, 4.6, 57, 1.4, -5.5, 0.22);

  // Sculpted Luminous Origami Paper-Angel Wings hovering dramatically over Konan's Rim Perch!
  const perchX = -46.5;
  const perchY = 6.6;
  const perchZ = 13.5;
  for (const side of [-1, 1]) {
    for (let f = 0; f < 10; f++) {
      const featherLen = 5.8 - f * 0.34;
      const spreadZ = side * (1.1 + f * 0.92);
      const liftY = perchY + 2.2 - f * 0.42 + Math.sin(f * 0.45) * 0.9;
      const tiltX = side * (0.24 + f * 0.09);
      const g = new THREE.BoxGeometry(0.16, 0.78, featherLen);
      g.rotateY(side * (0.35 - f * 0.05));
      g.rotateX(tiltX);
      g.translate(perchX + 0.5, liftY, perchZ + spreadZ);
      wingGeos.push(g);
    }
  }
  // Slender cloaked paper silhouette column beneath the wings
  const figureCol = new THREE.CylinderGeometry(0.45, 0.95, 3.6, 8);
  figureCol.translate(perchX, perchY - 1.4, perchZ);
  wingGeos.push(figureCol);

  const mergedPier = mergeGeometries(pierConcreteGeos, false);
  pierConcreteGeos.forEach((g) => g.dispose());
  if (mergedPier) {
    const pierMat = new THREE.MeshStandardMaterial({
      color: 0x3b4452,
      roughness: 0.82,
      metalness: 0.16,
    });
    disposableGeos.push(mergedPier);
    disposableMats.push(pierMat);
    const pierMesh = new THREE.Mesh(mergedPier, pierMat);
    pierMesh.receiveShadow = true;
    pierMesh.userData.isStageProp = true;
    chasmRoot.add(pierMesh);
  }

  const mergedPipes = mergeGeometries(pierPipeGeos, false);
  pierPipeGeos.forEach((g) => g.dispose());
  if (mergedPipes) {
    const pipeMat = new THREE.MeshStandardMaterial({
      color: 0x5c7574,
      roughness: 0.52,
      metalness: 0.46,
    });
    disposableGeos.push(mergedPipes);
    disposableMats.push(pipeMat);
    const pipeMesh = new THREE.Mesh(mergedPipes, pipeMat);
    pipeMesh.userData.isStageProp = true;
    chasmRoot.add(pipeMesh);
  }

  const mergedWings = mergeGeometries(wingGeos, false);
  wingGeos.forEach((g) => g.dispose());
  if (mergedWings) {
    const wingMat = new THREE.MeshStandardMaterial({
      color: 0xf4f7ff,
      emissive: 0xdbe4ff,
      emissiveIntensity: 0.75,
      roughness: 0.42,
      metalness: 0.08,
    });
    disposableGeos.push(mergedWings);
    disposableMats.push(wingMat);
    emissiveMaterials.push(wingMat);
    const wingMesh = new THREE.Mesh(mergedWings, wingMat);
    wingMesh.name = 'Konan_Origami_Angel_Perch';
    wingMesh.userData.isStageProp = true;
    chasmRoot.add(wingMesh);
  }

  // Initial pose evaluation at t = 0 so static first-frame screenshots immediately show the full paper storm!
  const update = (elapsedSec: number) => {
    const a = KONAN_PAPER_CHASM.halfLen;
    const b = KONAN_PAPER_CHASM.halfWid;

    // 1. Swirl 520 explosive paper tags upward & outward in a hypnotic origami vortex
    for (let i = 0; i < tagCount; i++) {
      const p = tagParticles[i];
      const ang = p.angle0 + elapsedSec * p.orbitSpeed;
      const ySpan = 48;
      const y = ((p.y0 + elapsedSec * p.riseSpeed + 22) % ySpan + ySpan) % ySpan - 22;
      const flare = y > 0 ? 1.0 + (y / 26) * 0.34 : 0.72 + ((y + 22) / 22) * 0.28;
      const rx = Math.cos(ang) * a * p.radFrac * flare;
      const rz = Math.sin(ang) * b * p.radFrac * flare;

      _instPos.set(rx, y, rz);
      _instEuler.set(
        elapsedSec * p.tumbleA + p.angle0,
        ang + Math.PI * 0.5,
        Math.sin(elapsedSec * p.tumbleB + i) * 0.85,
      );
      _instQuat.setFromEuler(_instEuler);
      _instScale.setScalar(p.scale);
      _instMat.compose(_instPos, _instQuat, _instScale);
      tagInst.setMatrixAt(i, _instMat);
    }
    tagInst.instanceMatrix.needsUpdate = true;

    // 2. Swirl 200 glowing detonation embers out of the fiery chasm core
    for (let i = 0; i < emberCount; i++) {
      const p = emberParticles[i];
      const ang = p.angle0 + elapsedSec * p.orbitSpeed;
      const ySpan = 44;
      const y = ((p.y0 + elapsedSec * p.riseSpeed + 26) % ySpan + ySpan) % ySpan - 26;
      const flare = y > 0 ? 1.0 + (y / 20) * 0.25 : 0.65 + ((y + 26) / 26) * 0.35;
      _instPos.set(Math.cos(ang) * a * p.radFrac * flare, y, Math.sin(ang) * b * p.radFrac * flare);
      _instEuler.set(elapsedSec * p.tumbleA, elapsedSec * p.tumbleB, 0);
      _instQuat.setFromEuler(_instEuler);
      _instScale.setScalar(p.scale * (0.75 + 0.35 * Math.sin(elapsedSec * 4.5 + i)));
      _instMat.compose(_instPos, _instQuat, _instScale);
      emberInst.setMatrixAt(i, _instMat);
    }
    emberInst.instanceMatrix.needsUpdate = true;

    // 3. Organic chain-reaction explosion pulse on the chasm floor & rising detonation plumes
    const pulse = 1.0 + 0.18 * Math.sin(elapsedSec * 3.8) + 0.1 * Math.cos(elapsedSec * 7.1);
    floorMat.emissiveIntensity = 2.4 * pulse;
    for (let i = 0; i < blastPlumes.length; i++) {
      const plume = blastPlumes[i];
      const wave = 0.5 + 0.5 * Math.sin(elapsedSec * 2.6 + i * 1.4);
      plume.position.y = (plume.userData.baseY as number) + wave * 3.8;
      plume.rotation.y = elapsedSec * 0.18 * (i % 2 === 0 ? 1 : -1);
      const sc = 0.88 + wave * 0.26;
      plume.scale.set(sc, 0.9 + wave * 0.32, sc);
    }
  };

  update(0);

  return {
    group,
    emissiveMaterials,
    update,
    dispose: () => {
      disposableGeos.forEach((g) => g.dispose());
      disposableMats.forEach((m) => m.dispose());
      disposableTexs.forEach((t) => t.dispose());
    },
  };
}
