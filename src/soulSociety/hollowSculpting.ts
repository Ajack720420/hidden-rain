import * as THREE from 'three';

/**
 * Procedural AAAA Organic Sculpting & Stylized Anime PBR Texture Engine for Hollow Maker.
 *
 * Builds genuinely sculpted creature anatomy rather than sphere/cylinder primitives:
 * - Planar-faceted anime musculature (pectorals, serratus ribs, sternocleidomastoid neck cords,
 *   latissimus dorsi V-taper, deep dorsal spine trough, scapulae, split calves, quad teardrops).
 * - Multi-architecture anatomical Hollow bone skull masks with real profile modes
 *   (humanoid, elongated, predator, avian, insect, brute), deep orbital cavities, zygomatic arches,
 *   piriform nasal apertures, physical 3D bone fractures, and fleshy cranial integration.
 * - Sculpted anatomical transition parts (condyle joints, beveled armor plates, arched metacarpal
 *   palms/feet, muscular scapular back-sockets so wings & back features root firmly into the torso).
 * - Procedural Canvas2D Albedo + Sobel Tangent Normal + Roughness PBR maps for unmistakable
 *   material separation between organic flesh, weathered porous ivory bone, and hardened chitin.
 */

export interface HollowProceduralTextureSet {
  skinMap: THREE.CanvasTexture | null;
  skinNormal: THREE.CanvasTexture | null;
  skinRough: THREE.CanvasTexture | null;
  skinBump: THREE.CanvasTexture | null;
  boneMap: THREE.CanvasTexture | null;
  boneNormal: THREE.CanvasTexture | null;
  boneRough: THREE.CanvasTexture | null;
  boneBump: THREE.CanvasTexture | null;
  carapaceMap: THREE.CanvasTexture | null;
  carapaceNormal: THREE.CanvasTexture | null;
  carapaceRough: THREE.CanvasTexture | null;
  carapaceBump: THREE.CanvasTexture | null;
  wingMap: THREE.CanvasTexture | null;
  wingNormal: THREE.CanvasTexture | null;
  wingRough: THREE.CanvasTexture | null;
  clothMap: THREE.CanvasTexture | null;
  clothNormal: THREE.CanvasTexture | null;
  clothRough: THREE.CanvasTexture | null;
  dispose: () => void;
}

let cachedTextureSet: HollowProceduralTextureSet | null = null;

function createSeededRand(seed: number): () => number {
  let s = seed >>> 0;
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 4294967296;
  };
}

function makeCanvas(size: number): [HTMLCanvasElement, CanvasRenderingContext2D] | null {
  if (typeof document === 'undefined') return null;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');
  if (!ctx) return null;
  return [canvas, ctx];
}

/**
 * Converts a grayscale height canvas into a seamless tileable tangent-space normal map
 * using a 3x3 Sobel filter so stylized anime surfaces catch crisp directional key & rim light.
 */
function heightCanvasToNormalCanvas(
  heightCanvas: HTMLCanvasElement,
  strength = 2.4,
): HTMLCanvasElement | null {
  const size = heightCanvas.width;
  const srcCtx = heightCanvas.getContext('2d');
  const dstPair = makeCanvas(size);
  if (!srcCtx || !dstPair) return null;
  const [dstCanvas, dstCtx] = dstPair;

  const srcData = srcCtx.getImageData(0, 0, size, size).data;
  const outImg = dstCtx.createImageData(size, size);
  const dstData = outImg.data;

  const sample = (x: number, y: number): number => {
    const wx = ((x % size) + size) % size;
    const wy = ((y % size) + size) % size;
    return srcData[(wy * size + wx) * 4] / 255;
  };

  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      const tl = sample(x - 1, y - 1);
      const t = sample(x, y - 1);
      const tr = sample(x + 1, y - 1);
      const l = sample(x - 1, y);
      const r = sample(x + 1, y);
      const bl = sample(x - 1, y + 1);
      const b = sample(x, y + 1);
      const br = sample(x + 1, y + 1);

      const dx = (tr + 2 * r + br - (tl + 2 * l + bl)) * strength;
      const dy = (bl + 2 * b + br - (tl + 2 * t + tr)) * strength;
      const dz = 1.0;
      const invLen = 1 / Math.hypot(dx, dy, dz);

      const idx = (y * size + x) * 4;
      dstData[idx] = Math.round((-dx * invLen * 0.5 + 0.5) * 255);
      dstData[idx + 1] = Math.round((-dy * invLen * 0.5 + 0.5) * 255);
      dstData[idx + 2] = Math.round((dz * invLen * 0.5 + 0.5) * 255);
      dstData[idx + 3] = 255;
    }
  }

  dstCtx.putImageData(outImg, 0, 0);
  return dstCanvas;
}

function finalizeTexture(
  canvas: HTMLCanvasElement,
  isColor: boolean,
  repeatX = 1,
  repeatY = 1,
): THREE.CanvasTexture {
  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(repeatX, repeatY);
  tex.colorSpace = isColor ? THREE.SRGBColorSpace : THREE.NoColorSpace;
  tex.anisotropy = 4;
  tex.needsUpdate = true;
  return tex;
}

/**
 * Generates and caches a shared procedural PBR texture suite (albedo + Sobel tangent normal +
 * roughness maps) tuned for stylized Bleach anime material separation while exporting cleanly
 * into glTF 2.0 (.glb) assets.
 */
export function getHollowProceduralTextures(): HollowProceduralTextureSet {
  if (cachedTextureSet) return cachedTextureSet;

  const size = 512;
  const owned: THREE.Texture[] = [];

  // 1. Organic Hollow Skin: subtle dermal mottling, sinew/muscle striations, skin folds, matte-to-satin roughness
  let skinMap: THREE.CanvasTexture | null = null;
  let skinNormal: THREE.CanvasTexture | null = null;
  let skinRough: THREE.CanvasTexture | null = null;
  let skinBump: THREE.CanvasTexture | null = null;
  const skinCol = makeCanvas(size);
  const skinHgt = makeCanvas(size);
  const skinRgh = makeCanvas(size);
  if (skinCol && skinHgt && skinRgh) {
    const [cCan, cCtx] = skinCol;
    const [hCan, hCtx] = skinHgt;
    const [rCan, rCtx] = skinRgh;
    const rand = createSeededRand(41827);

    // Bright neutral base so palette skinPrimary/skinSecondary tint richly
    cCtx.fillStyle = '#edf0f6';
    cCtx.fillRect(0, 0, size, size);
    hCtx.fillStyle = '#808080';
    hCtx.fillRect(0, 0, size, size);
    // Base organic skin roughness (~0.75 = 192) with taut satin highlight variation
    rCtx.fillStyle = '#c0c0c0';
    rCtx.fillRect(0, 0, size, size);

    // Subtle dermal anatomical tonal mottling (keeps anime palette clean while breaking plastic sheen)
    for (let i = 0; i < 105; i++) {
      const x = rand() * size;
      const y = rand() * size;
      const r = 26 + rand() * 70;
      const isLight = rand() > 0.46;
      const shade = isLight ? 'rgba(255,254,252,0.048)' : 'rgba(20,24,46,0.044)';
      const hShade = isLight ? 'rgba(162,162,162,0.16)' : 'rgba(94,94,94,0.16)';
      const rShade = isLight ? 'rgba(148,148,148,0.24)' : 'rgba(232,232,232,0.24)';
      for (const ox of [-size, 0, size]) {
        for (const oy of [-size, 0, size]) {
          if (x + ox + r < 0 || x + ox - r > size || y + oy + r < 0 || y + oy - r > size) continue;
          const grad = cCtx.createRadialGradient(x + ox, y + oy, 2, x + ox, y + oy, r);
          grad.addColorStop(0, shade);
          grad.addColorStop(1, 'rgba(128,128,128,0)');
          cCtx.fillStyle = grad;
          cCtx.fillRect(x + ox - r, y + oy - r, r * 2, r * 2);

          const hGrad = hCtx.createRadialGradient(x + ox, y + oy, 2, x + ox, y + oy, r);
          hGrad.addColorStop(0, hShade);
          hGrad.addColorStop(1, 'rgba(128,128,128,0)');
          hCtx.fillStyle = hGrad;
          hCtx.fillRect(x + ox - r, y + oy - r, r * 2, r * 2);

          const rGrad = rCtx.createRadialGradient(x + ox, y + oy, 2, x + ox, y + oy, r);
          rGrad.addColorStop(0, rShade);
          rGrad.addColorStop(1, 'rgba(192,192,192,0)');
          rCtx.fillStyle = rGrad;
          rCtx.fillRect(x + ox - r, y + oy - r, r * 2, r * 2);
        }
      }
    }

    // Crisp directional anatomical sinew & muscle striations + subtle Bleach manga hatch micro-grain
    for (let i = 0; i < 420; i++) {
      const x0 = rand() * size;
      const y0 = rand() * size;
      const len = 54 + rand() * 124;
      const sway = (rand() - 0.5) * 9;
      const isHighlight = rand() > 0.45;
      cCtx.strokeStyle = isHighlight ? 'rgba(255,255,255,0.072)' : 'rgba(18,22,44,0.068)';
      cCtx.lineWidth = 0.72 + rand() * 0.9;
      hCtx.strokeStyle = isHighlight ? 'rgba(194,194,194,0.36)' : 'rgba(66,66,66,0.34)';
      hCtx.lineWidth = 0.95 + rand() * 1.15;
      rCtx.strokeStyle = isHighlight ? 'rgba(132,132,132,0.32)' : 'rgba(236,236,236,0.28)';
      rCtx.lineWidth = 1.05;

      for (const oy of [0, -size]) {
        cCtx.beginPath();
        cCtx.moveTo(x0, y0 + oy);
        cCtx.quadraticCurveTo(x0 + sway, y0 + oy + len * 0.5, x0 + sway * 0.35, y0 + oy + len);
        cCtx.stroke();

        hCtx.beginPath();
        hCtx.moveTo(x0, y0 + oy);
        hCtx.quadraticCurveTo(x0 + sway, y0 + oy + len * 0.5, x0 + sway * 0.35, y0 + oy + len);
        hCtx.stroke();

        rCtx.beginPath();
        rCtx.moveTo(x0, y0 + oy);
        rCtx.quadraticCurveTo(x0 + sway, y0 + oy + len * 0.5, x0 + sway * 0.35, y0 + oy + len);
        rCtx.stroke();
      }
    }

    // Taut branching subcutaneous veins & dark corrupted Hollow sinew cords
    for (let i = 0; i < 56; i++) {
      let x = rand() * size;
      let y = rand() * size;
      hCtx.strokeStyle = 'rgba(212,212,212,0.32)';
      hCtx.lineWidth = 1.35;
      cCtx.strokeStyle = 'rgba(20,14,40,0.088)';
      cCtx.lineWidth = 1.0;
      rCtx.strokeStyle = 'rgba(128,128,128,0.26)';
      rCtx.lineWidth = 1.25;
      hCtx.beginPath();
      cCtx.beginPath();
      rCtx.beginPath();
      hCtx.moveTo(x, y);
      cCtx.moveTo(x, y);
      rCtx.moveTo(x, y);
      for (let s = 0; s < 7; s++) {
        x += (rand() - 0.5) * 24;
        y += 14 + rand() * 22;
        hCtx.lineTo(x, y);
        cCtx.lineTo(x, y);
        rCtx.lineTo(x, y);
      }
      hCtx.stroke();
      cCtx.stroke();
      rCtx.stroke();
    }

    const nCan = heightCanvasToNormalCanvas(hCan, 2.95);
    skinMap = finalizeTexture(cCan, true, 2, 2);
    skinBump = finalizeTexture(hCan, false, 2, 2);
    skinRough = finalizeTexture(rCan, false, 2, 2);
    if (nCan) {
      skinNormal = finalizeTexture(nCan, false, 2, 2);
      owned.push(skinNormal);
    }
    owned.push(skinMap, skinBump, skinRough);
  }

  // 2. Weathered Hollow Bone: aged ivory variation, micro-porous bone pitting, hairline fractures, chipped edge wear
  let boneMap: THREE.CanvasTexture | null = null;
  let boneNormal: THREE.CanvasTexture | null = null;
  let boneRough: THREE.CanvasTexture | null = null;
  let boneBump: THREE.CanvasTexture | null = null;
  const boneCol = makeCanvas(size);
  const boneHgt = makeCanvas(size);
  const boneRgh = makeCanvas(size);
  if (boneCol && boneHgt && boneRgh) {
    const [cCan, cCtx] = boneCol;
    const [hCan, hCtx] = boneHgt;
    const [rCan, rCtx] = boneRgh;
    const rand = createSeededRand(90311);

    // Rich weathered warm-ivory base (catches sharp rim highlights without washing out to flat white)
    cCtx.fillStyle = '#ece5d7';
    cCtx.fillRect(0, 0, size, size);
    hCtx.fillStyle = '#848484';
    hCtx.fillRect(0, 0, size, size);
    // Satin-bone base roughness (~0.48 = 122) with crisp matte crevice variation
    rCtx.fillStyle = '#7a7a7a';
    rCtx.fillRect(0, 0, size, size);

    // Sleek weathered Bleach anime ivory-bone: warm mineral patina & aged crevice toning
    for (let i = 0; i < 125; i++) {
      const x = rand() * size;
      const y = rand() * size;
      const r = 26 + rand() * 86;
      const warmPatch = rand() > 0.4;
      const col = warmPatch ? 'rgba(170,156,132,0.16)' : 'rgba(255,253,248,0.16)';
      const grad = cCtx.createRadialGradient(x, y, 2, x, y, r);
      grad.addColorStop(0, col);
      grad.addColorStop(1, 'rgba(236,229,215,0)');
      cCtx.fillStyle = grad;
      cCtx.fillRect(x - r, y - r, r * 2, r * 2);

      const rGrad = rCtx.createRadialGradient(x, y, 2, x, y, r);
      rGrad.addColorStop(0, warmPatch ? 'rgba(182,182,182,0.34)' : 'rgba(92,92,92,0.28)');
      rGrad.addColorStop(1, 'rgba(122,122,122,0)');
      rCtx.fillStyle = rGrad;
      rCtx.fillRect(x - r, y - r, r * 2, r * 2);
    }

    // Carved lamellar cortical ivory-bone striations & weathered osteoderm grain
    for (let i = 0; i < 380; i++) {
      const x = rand() * size;
      const y = rand() * size;
      const len = 54 + rand() * 140;
      const dx = (rand() - 0.5) * 4.5;
      cCtx.strokeStyle = rand() > 0.34 ? 'rgba(64,54,44,0.145)' : 'rgba(255,254,250,0.18)';
      cCtx.lineWidth = 0.8 + rand() * 0.9;
      cCtx.beginPath();
      cCtx.moveTo(x, y);
      cCtx.lineTo(x + dx, y + len);
      cCtx.stroke();

      hCtx.strokeStyle = rand() > 0.5 ? 'rgba(188,188,188,0.34)' : 'rgba(76,76,76,0.34)';
      hCtx.lineWidth = 1.1;
      hCtx.beginPath();
      hCtx.moveTo(x, y);
      hCtx.lineTo(x + dx, y + len);
      hCtx.stroke();
    }

    // Crisp battle-weathered hairline bone fractures with bright chipped bevel rims
    for (let i = 0; i < 32; i++) {
      let x = rand() * size;
      let y = rand() * size;
      const pts: Array<[number, number]> = [[x, y]];
      for (let s = 0; s < 6; s++) {
        x += (rand() - 0.5) * 26;
        y += (rand() - 0.5) * 26;
        pts.push([x, y]);
      }
      cCtx.strokeStyle = 'rgba(255,255,252,0.46)';
      cCtx.lineWidth = 1.8;
      cCtx.beginPath();
      cCtx.moveTo(pts[0][0] + 1.1, pts[0][1] + 0.9);
      for (let s = 1; s < pts.length; s++) cCtx.lineTo(pts[s][0] + 1.1, pts[s][1] + 0.9);
      cCtx.stroke();

      cCtx.strokeStyle = 'rgba(28,24,38,0.36)';
      cCtx.lineWidth = 1.05;
      hCtx.strokeStyle = 'rgba(34,34,34,0.62)';
      hCtx.lineWidth = 1.35;
      rCtx.strokeStyle = 'rgba(218,218,218,0.52)';
      rCtx.lineWidth = 1.4;
      cCtx.beginPath();
      hCtx.beginPath();
      rCtx.beginPath();
      cCtx.moveTo(pts[0][0], pts[0][1]);
      hCtx.moveTo(pts[0][0], pts[0][1]);
      rCtx.moveTo(pts[0][0], pts[0][1]);
      for (let s = 1; s < pts.length; s++) {
        cCtx.lineTo(pts[s][0], pts[s][1]);
        hCtx.lineTo(pts[s][0], pts[s][1]);
        rCtx.lineTo(pts[s][0], pts[s][1]);
      }
      cCtx.stroke();
      hCtx.stroke();
      rCtx.stroke();
    }

    const nCan = heightCanvasToNormalCanvas(hCan, 2.75);
    boneMap = finalizeTexture(cCan, true, 1.5, 1.5);
    boneBump = finalizeTexture(hCan, false, 1.5, 1.5);
    boneRough = finalizeTexture(rCan, false, 1.5, 1.5);
    if (nCan) {
      boneNormal = finalizeTexture(nCan, false, 1.5, 1.5);
      owned.push(boneNormal);
    }
    owned.push(boneMap, boneBump, boneRough);
  }

  // 3. Hardened Keratin / Chitin Armor & Claws: dense ridged keratin grain, glossy crests, matte seams, worn edge scuffs
  let carapaceMap: THREE.CanvasTexture | null = null;
  let carapaceNormal: THREE.CanvasTexture | null = null;
  let carapaceRough: THREE.CanvasTexture | null = null;
  let carapaceBump: THREE.CanvasTexture | null = null;
  const carCol = makeCanvas(size);
  const carHgt = makeCanvas(size);
  const carRgh = makeCanvas(size);
  if (carCol && carHgt && carRgh) {
    const [cCan, cCtx] = carCol;
    const [hCan, hCtx] = carHgt;
    const [rCan, rCtx] = carRgh;
    const rand = createSeededRand(77219);

    cCtx.fillStyle = '#dde3f0';
    cCtx.fillRect(0, 0, size, size);
    hCtx.fillStyle = '#808080';
    hCtx.fillRect(0, 0, size, size);
    // Sleek satin hardened obsidian-keratin armor base (~0.36 = 92) with steel-chitin mineral contrast
    rCtx.fillStyle = '#5c5c5c';
    rCtx.fillRect(0, 0, size, size);

    // Organic mottled chitin mineral sheen patches
    for (let i = 0; i < 95; i++) {
      const x = rand() * size;
      const y = rand() * size;
      const r = 24 + rand() * 72;
      const isHighlight = rand() > 0.44;
      const cg = cCtx.createRadialGradient(x, y, 2, x, y, r);
      cg.addColorStop(0, isHighlight ? 'rgba(255,255,255,0.11)' : 'rgba(10,12,26,0.14)');
      cg.addColorStop(1, 'rgba(128,128,128,0)');
      cCtx.fillStyle = cg;
      cCtx.fillRect(x - r, y - r, r * 2, r * 2);

      const rg = rCtx.createRadialGradient(x, y, 2, x, y, r);
      rg.addColorStop(0, isHighlight ? 'rgba(62,62,62,0.32)' : 'rgba(164,164,164,0.30)');
      rg.addColorStop(1, 'rgba(92,92,92,0)');
      rCtx.fillStyle = rg;
      rCtx.fillRect(x - r, y - r, r * 2, r * 2);
    }

    // Layered beveled obsidian mineral-plate striations + metallic edge wear
    for (let i = 0; i < 360; i++) {
      const x = rand() * size;
      const y = rand() * size;
      const len = 48 + rand() * 124;
      cCtx.strokeStyle = rand() > 0.46 ? 'rgba(255,255,255,0.14)' : 'rgba(8,10,22,0.19)';
      cCtx.lineWidth = 0.85 + rand() * 1.05;
      cCtx.beginPath();
      cCtx.moveTo(x, y);
      cCtx.lineTo(x + (rand() - 0.5) * 3.5, y + len);
      cCtx.stroke();

      hCtx.strokeStyle = rand() > 0.5 ? 'rgba(196,196,196,0.38)' : 'rgba(62,62,62,0.38)';
      hCtx.lineWidth = 1.15;
      hCtx.beginPath();
      hCtx.moveTo(x, y);
      hCtx.lineTo(x + (rand() - 0.5) * 3.5, y + len);
      hCtx.stroke();
    }

    // Crisp battle-wear micro-scratches & bright metallic edge-gouges on hardened obsidian armor
    for (let i = 0; i < 72; i++) {
      const x = rand() * size;
      const y = rand() * size;
      const dx = (rand() - 0.5) * 42;
      const dy = (rand() - 0.5) * 28;
      cCtx.strokeStyle = rand() > 0.32 ? 'rgba(255,255,255,0.26)' : 'rgba(8,10,20,0.26)';
      cCtx.lineWidth = 0.85 + rand() * 0.7;
      cCtx.beginPath();
      cCtx.moveTo(x, y);
      cCtx.lineTo(x + dx, y + dy);
      cCtx.stroke();

      hCtx.strokeStyle = 'rgba(32,32,32,0.54)';
      hCtx.lineWidth = 1.25;
      hCtx.beginPath();
      hCtx.moveTo(x, y);
      hCtx.lineTo(x + dx, y + dy);
      hCtx.stroke();

      rCtx.strokeStyle = 'rgba(212,212,212,0.56)';
      rCtx.lineWidth = 1.35;
      rCtx.beginPath();
      rCtx.moveTo(x, y);
      rCtx.lineTo(x + dx, y + dy);
      rCtx.stroke();
    }

    const nCan = heightCanvasToNormalCanvas(hCan, 3.05);
    carapaceMap = finalizeTexture(cCan, true, 1.2, 1.2);
    carapaceBump = finalizeTexture(hCan, false, 1.2, 1.2);
    carapaceRough = finalizeTexture(rCan, false, 1.2, 1.2);
    if (nCan) {
      carapaceNormal = finalizeTexture(nCan, false, 1.2, 1.2);
      owned.push(carapaceNormal);
    }
    owned.push(carapaceMap, carapaceBump, carapaceRough);
  }

  // 4. Bat Wing Membrane: leathery taut tendons, translucent center warmth, normal veins
  let wingMap: THREE.CanvasTexture | null = null;
  let wingNormal: THREE.CanvasTexture | null = null;
  let wingRough: THREE.CanvasTexture | null = null;
  const wingCol = makeCanvas(size);
  const wingHgt = makeCanvas(size);
  const wingRgh = makeCanvas(size);
  if (wingCol && wingHgt && wingRgh) {
    const [cCan, cCtx] = wingCol;
    const [hCan, hCtx] = wingHgt;
    const [rCan, rCtx] = wingRgh;
    const rand = createSeededRand(55103);

    cCtx.fillStyle = '#dde0ea';
    cCtx.fillRect(0, 0, size, size);
    hCtx.fillStyle = '#808080';
    hCtx.fillRect(0, 0, size, size);
    rCtx.fillStyle = '#a4a4a4';
    rCtx.fillRect(0, 0, size, size);

    const grad = cCtx.createRadialGradient(size * 0.5, size * 0.45, 20, size * 0.5, size * 0.5, size * 0.58);
    grad.addColorStop(0, 'rgba(255,244,248,0.22)');
    grad.addColorStop(0.72, 'rgba(60,55,75,0.10)');
    grad.addColorStop(1, 'rgba(18,20,32,0.34)');
    cCtx.fillStyle = grad;
    cCtx.fillRect(0, 0, size, size);

    for (let i = 0; i < 82; i++) {
      let x = rand() * size;
      let y = rand() * size;
      cCtx.strokeStyle = 'rgba(22,20,36,0.22)';
      cCtx.lineWidth = 0.9 + rand() * 1.4;
      hCtx.strokeStyle = 'rgba(210,210,210,0.42)';
      hCtx.lineWidth = 1.6;
      rCtx.strokeStyle = 'rgba(128,128,128,0.35)';
      rCtx.lineWidth = 1.6;
      cCtx.beginPath();
      hCtx.beginPath();
      rCtx.beginPath();
      cCtx.moveTo(x, y);
      hCtx.moveTo(x, y);
      rCtx.moveTo(x, y);
      for (let s = 0; s < 5; s++) {
        x += (rand() - 0.5) * 48;
        y += 12 + rand() * 28;
        cCtx.lineTo(x, y);
        hCtx.lineTo(x, y);
        rCtx.lineTo(x, y);
      }
      cCtx.stroke();
      hCtx.stroke();
      rCtx.stroke();
    }

    const nCan = heightCanvasToNormalCanvas(hCan, 2.2);
    wingMap = finalizeTexture(cCan, true, 1, 1);
    wingRough = finalizeTexture(rCan, false, 1, 1);
    if (nCan) {
      wingNormal = finalizeTexture(nCan, false, 1, 1);
      owned.push(wingNormal);
    }
    owned.push(wingMap, wingRough);
  }

  // 5. Matte Woven Tattered Shroud Cloth: soft vertical fabric weave, ragged wear, zero metallic sheen
  let clothMap: THREE.CanvasTexture | null = null;
  let clothNormal: THREE.CanvasTexture | null = null;
  let clothRough: THREE.CanvasTexture | null = null;
  const clothCol = makeCanvas(size);
  const clothHgt = makeCanvas(size);
  const clothRgh = makeCanvas(size);
  if (clothCol && clothHgt && clothRgh) {
    const [cCan, cCtx] = clothCol;
    const [hCan, hCtx] = clothHgt;
    const [rCan, rCtx] = clothRgh;
    const rand = createSeededRand(88421);

    cCtx.fillStyle = '#dcdce6';
    cCtx.fillRect(0, 0, size, size);
    hCtx.fillStyle = '#808080';
    hCtx.fillRect(0, 0, size, size);
    // Very matte cloth roughness (~0.92 = 235)
    rCtx.fillStyle = '#eaeaea';
    rCtx.fillRect(0, 0, size, size);

    // Subtle organic weathered dark gradient toward lower tattered hem
    const hemGrad = cCtx.createLinearGradient(0, 0, 0, size);
    hemGrad.addColorStop(0, 'rgba(255,255,255,0.06)');
    hemGrad.addColorStop(0.68, 'rgba(30,28,44,0.04)');
    hemGrad.addColorStop(1, 'rgba(12,12,20,0.34)');
    cCtx.fillStyle = hemGrad;
    cCtx.fillRect(0, 0, size, size);

    // Fine vertical linen/shroud warp fibers (never horizontal metallic beetle bands!)
    for (let i = 0; i < 340; i++) {
      const x = rand() * size;
      const y = rand() * size;
      const len = 32 + rand() * 110;
      cCtx.strokeStyle = rand() > 0.5 ? 'rgba(255,255,255,0.055)' : 'rgba(14,14,24,0.085)';
      cCtx.lineWidth = 0.8 + rand() * 0.9;
      cCtx.beginPath();
      cCtx.moveTo(x, y);
      cCtx.lineTo(x + (rand() - 0.5) * 2.5, y + len);
      cCtx.stroke();

      hCtx.strokeStyle = rand() > 0.5 ? 'rgba(154,154,154,0.22)' : 'rgba(102,102,102,0.22)';
      hCtx.lineWidth = 0.9;
      hCtx.beginPath();
      hCtx.moveTo(x, y);
      hCtx.lineTo(x + (rand() - 0.5) * 2.5, y + len);
      hCtx.stroke();
    }

    // Subtle woven weft cross-threads + frayed cloth wear patches
    for (let i = 0; i < 160; i++) {
      const x = rand() * size;
      const y = rand() * size;
      const w = 16 + rand() * 48;
      hCtx.strokeStyle = rand() > 0.5 ? 'rgba(144,144,144,0.16)' : 'rgba(112,112,112,0.16)';
      hCtx.lineWidth = 0.7;
      hCtx.beginPath();
      hCtx.moveTo(x, y);
      hCtx.lineTo(x + w, y + (rand() - 0.5) * 1.5);
      hCtx.stroke();
    }

    const nCan = heightCanvasToNormalCanvas(hCan, 1.6);
    clothMap = finalizeTexture(cCan, true, 1.5, 1.5);
    clothRough = finalizeTexture(rCan, false, 1.5, 1.5);
    if (nCan) {
      clothNormal = finalizeTexture(nCan, false, 1.5, 1.5);
      owned.push(clothNormal);
    }
    owned.push(clothMap, clothRough);
  }

  cachedTextureSet = {
    skinMap,
    skinNormal,
    skinRough,
    skinBump,
    boneMap,
    boneNormal,
    boneRough,
    boneBump,
    carapaceMap,
    carapaceNormal,
    carapaceRough,
    carapaceBump,
    wingMap,
    wingNormal,
    wingRough,
    clothMap,
    clothNormal,
    clothRough,
    dispose: () => {
      for (const t of owned) t.dispose();
      cachedTextureSet = null;
    },
  };
  return cachedTextureSet;
}

// ============================================================================
// CORE LOFT & ANATOMICAL SURFACE SCULPTING ENGINE
// ============================================================================

export interface SculptRingSample {
  center: THREE.Vector3;
  right: THREE.Vector3;
  forward: THREE.Vector3;
  /** Returns local (rx, rz) offset, optional AO brightness (0.45..1.05), & optional RGB tint multiplier */
  profile: (theta: number) => { rx: number; rz: number; ao?: number; tint?: [number, number, number] };
}

/**
 * Generates a watertight, UV-mapped, vertex-AO-shaded high-resolution lofted BufferGeometry
 * from an arbitrary sequence of anatomical cross-section rings, capped smoothly at both poles.
 */
export function createSculptedLoftGeometry(
  rings: SculptRingSample[],
  radialSegments = 28,
  capBottom = true,
  capTop = true,
): THREE.BufferGeometry {
  const nRings = rings.length;
  const cols = radialSegments + 1;
  const positions: number[] = [];
  const uvs: number[] = [];
  const colors: number[] = [];
  const indices: number[] = [];

  for (let i = 0; i < nRings; i++) {
    const ring = rings[i];
    const v = nRings > 1 ? i / (nRings - 1) : 0;
    for (let j = 0; j <= radialSegments; j++) {
      const u = j / radialSegments;
      const theta = u * Math.PI * 2;
      const { rx, rz, ao = 1.0, tint } = ring.profile(theta);
      const px = ring.center.x + ring.right.x * rx + ring.forward.x * rz;
      const py = ring.center.y + ring.right.y * rx + ring.forward.y * rz;
      const pz = ring.center.z + ring.right.z * rx + ring.forward.z * rz;
      positions.push(px, py, pz);
      uvs.push(u, v);
      const c = THREE.MathUtils.clamp(ao, 0.42, 1.08);
      if (tint) {
        colors.push(
          THREE.MathUtils.clamp(c * tint[0], 0.32, 1.16),
          THREE.MathUtils.clamp(c * tint[1], 0.32, 1.16),
          THREE.MathUtils.clamp(c * tint[2], 0.32, 1.16),
        );
      } else {
        // Automatic warm-crest / cool-crevice anime sculptural color-zoning across all lofted anatomy & armor
        const crestWarmth = Math.max(0, c - 0.90) * 0.32;
        const furrowCool = Math.max(0, 0.88 - c) * 0.24;
        colors.push(
          THREE.MathUtils.clamp(c * (1.0 + crestWarmth - furrowCool * 0.55), 0.32, 1.14),
          THREE.MathUtils.clamp(c * (1.0 + crestWarmth * 0.45 - furrowCool * 0.32), 0.32, 1.12),
          THREE.MathUtils.clamp(c * (1.0 - crestWarmth * 0.55 + furrowCool * 0.48), 0.32, 1.14),
        );
      }
    }
  }

  // Automatically guarantee outward-facing winding on sides & caps
  let flipWinding = false;
  if (nRings >= 2) {
    const progress = new THREE.Vector3();
    for (let k = 1; k < nRings; k++) {
      progress.subVectors(rings[k].center, rings[0].center);
      if (progress.lengthSq() > 1e-8) {
        const cross = new THREE.Vector3().crossVectors(rings[0].right, rings[0].forward);
        flipWinding = cross.dot(progress) < 0;
        break;
      }
    }
  }

  for (let i = 0; i < nRings - 1; i++) {
    for (let j = 0; j < radialSegments; j++) {
      const a = i * cols + j;
      const b = (i + 1) * cols + j;
      const c = (i + 1) * cols + j + 1;
      const d = i * cols + j + 1;
      if (flipWinding) {
        indices.push(a, b, c);
        indices.push(a, c, d);
      } else {
        indices.push(a, c, b);
        indices.push(a, d, c);
      }
    }
  }

  if (capBottom && nRings > 0) {
    const first = rings[0];
    const centerIdx = positions.length / 3;
    positions.push(first.center.x, first.center.y, first.center.z);
    uvs.push(0.5, 0);
    colors.push(0.74, 0.74, 0.74);
    for (let j = 0; j < radialSegments; j++) {
      if (flipWinding) {
        indices.push(centerIdx, j, j + 1);
      } else {
        indices.push(centerIdx, j + 1, j);
      }
    }
  }

  if (capTop && nRings > 0) {
    const last = rings[nRings - 1];
    const baseRingStart = (nRings - 1) * cols;
    const centerIdx = positions.length / 3;
    positions.push(last.center.x, last.center.y, last.center.z);
    uvs.push(0.5, 1);
    colors.push(0.92, 0.92, 0.92);
    for (let j = 0; j < radialSegments; j++) {
      if (flipWinding) {
        indices.push(centerIdx, baseRingStart + j + 1, baseRingStart + j);
      } else {
        indices.push(centerIdx, baseRingStart + j, baseRingStart + j + 1);
      }
    }
  }

  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  geo.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
  geo.setAttribute('color', new THREE.Float32BufferAttribute(colors, 3));
  geo.setIndex(indices);
  geo.computeVertexNormals();
  return geo;
}

export type SculptedTorsoVariant =
  | 'muscular'
  | 'gorilla'
  | 'lean'
  | 'emaciated'
  | 'juggernaut'
  | 'titan'
  | 'serpent'
  | 'quadruped'
  | 'insectoid';

export interface SculptedTorsoOptions {
  physique?: 'male' | 'female';
  bustScale?: number;
}

/**
 * Computes exact spine center Z and dorsal surface Z for a given torso height fraction `t`
 * so shoulders, neck, wings, and back features ALWAYS root physically inside the torso!
 */
export function sampleTorsoSpineMetrics(
  variant: SculptedTorsoVariant,
  bulk: number,
  hunch: number,
  t: number,
  options?: SculptedTorsoOptions,
): { spineZ: number; halfWidth: number; halfDepth: number } {
  const isFemale = options?.physique === 'female';
  const widthMult =
    variant === 'juggernaut'
      ? 1.24
      : variant === 'gorilla'
        ? 1.22
        : variant === 'titan'
          ? 1.18
          : variant === 'emaciated'
            ? 0.72
            : variant === 'insectoid'
              ? 0.76
              : variant === 'lean'
                ? 0.84
                : variant === 'serpent'
                  ? 0.92
                  : 1.04;
  const depthMult =
    variant === 'gorilla' || variant === 'juggernaut'
      ? 1.18
      : variant === 'emaciated'
        ? 0.76
        : variant === 'insectoid'
          ? 0.82
          : variant === 'lean'
            ? 0.86
            : 1.0;

  const spineZ =
    Math.sin(t * Math.PI * 1.15) * 0.14 * bulk +
    Math.pow(t, 1.75) * hunch * 0.96 -
    (t < 0.28 ? (0.28 - t) * 0.18 : 0);

  // Smooth C1/C2 anatomical torso silhouette splines (eliminates sharp diamond/shelf chest kinks!)
  const ss = (edge0: number, edge1: number, x: number) => THREE.MathUtils.smoothstep(x, edge0, edge1);
  let w: number;
  let d: number;
  if (variant === 'insectoid') {
    const hipW = 0.25 + ss(0.0, 0.22, t) * 0.08;
    const thoraxFlare = ss(0.24, 0.72, t) * 0.56 + Math.exp(-Math.pow((t - 0.68) / 0.16, 2)) * 0.10;
    const neckTaper = ss(0.76, 1.0, t);
    w = THREE.MathUtils.lerp(hipW + thoraxFlare, 0.26, neckTaper);
    d = THREE.MathUtils.lerp(0.23 + ss(0.22, 0.70, t) * 0.34 + Math.exp(-Math.pow((t - 0.64) / 0.18, 2)) * 0.06, 0.25, neckTaper);
  } else if (variant === 'emaciated') {
    const baseW = 0.28 + ss(0.0, 0.16, t) * 0.15;
    const waistHollow = -Math.exp(-Math.pow((t - 0.33) / 0.13, 2)) * 0.10;
    const ribFlare = ss(0.38, 0.76, t) * 0.48 + Math.exp(-Math.pow((t - 0.72) / 0.15, 2)) * 0.07;
    const trapTaper = ss(0.77, 0.99, t);
    w = THREE.MathUtils.lerp(baseW + waistHollow + ribFlare, 0.25, trapTaper);
    d = THREE.MathUtils.lerp(
      0.24 + ss(0.0, 0.18, t) * 0.09 - Math.exp(-Math.pow((t - 0.33) / 0.13, 2)) * 0.06 + ss(0.40, 0.76, t) * 0.23,
      0.24,
      trapTaper,
    );
  } else {
    // Heroic Bleach V-taper or Feminine Hourglass anatomy:
    const isHeavy = variant === 'gorilla' || variant === 'juggernaut';
    const hipW = 0.35 + ss(0.0, 0.16, t) * 0.10;
    const waistCinch = -Math.exp(-Math.pow((t - 0.28) / 0.13, 2)) * (isHeavy ? 0.055 : 0.115);
    const latAndChest =
      ss(0.32, 0.72, t) * (variant === 'titan' ? 0.56 : 0.58) +
      Math.exp(-Math.pow((t - 0.68) / 0.16, 2)) * (variant === 'titan' ? 0.08 : 0.11) +
      (variant === 'titan' ? Math.exp(-Math.pow((t - 0.49) / 0.14, 2)) * 0.075 : 0);
    // Smooth climbing trapezius yoke (eliminates flat tabletop shoulder shelf step!)
    const trapSlope = ss(0.73, 0.99, t);
    const trapHood = Math.exp(-Math.pow((t - 0.85) / 0.09, 2)) * (isHeavy ? 0.11 : 0.065);
    w = THREE.MathUtils.lerp(hipW + waistCinch + latAndChest, isHeavy ? 0.34 : 0.28, trapSlope) + trapHood * 0.45;

    const hipD = 0.24 + ss(0.0, 0.16, t) * 0.06;
    const waistD = -Math.exp(-Math.pow((t - 0.28) / 0.13, 2)) * (isHeavy ? 0.02 : 0.042);
    const chestD =
      ss(0.34, 0.74, t) * 0.13 +
      Math.exp(-Math.pow((t - 0.68) / 0.20, 2)) * (isHeavy ? 0.055 : 0.032) +
      trapHood * (isHeavy ? 0.45 : 0.20);
    d = THREE.MathUtils.lerp(hipD + waistD + chestD, isHeavy ? 0.29 : 0.25, ss(0.78, 1.0, t));
  }

  if (isFemale) {
    // Sleek feminine hourglass: wider curvy iliac hips, tighter narrow waist cinch, and graceful upper shoulders
    const femHipFlare = Math.exp(-Math.pow((t - 0.08) / 0.12, 2)) * 0.085;
    const femWaistCinch = -Math.exp(-Math.pow((t - 0.31) / 0.12, 2)) * 0.095;
    const femShoulderSlim = -ss(0.66, 0.96, t) * 0.045;
    w = Math.max(0.18, w + femHipFlare + femWaistCinch + femShoulderSlim);
    d = Math.max(
      0.16,
      d + Math.exp(-Math.pow((t - 0.08) / 0.13, 2)) * 0.038 - Math.exp(-Math.pow((t - 0.31) / 0.12, 2)) * 0.032,
    );
  }

  return {
    spineZ,
    halfWidth: w * bulk * widthMult,
    halfDepth: d * bulk * depthMult,
  };
}

/**
 * Sculpts ONE continuous, watertight, AAA anime-sculpted anatomical Hollow torso mesh with
 * chiseled pectoral planes (or sculpted feminine hourglass bust with cleavage & under-bust contour),
 * deep sternum & spinal valleys, prominent clavicles, serratus rib fingers,
 * external obliques, scapular shoulder blades, and variant-specific skeletal silhouettes.
 */
export function createSculptedTorsoGeometry(
  variant: SculptedTorsoVariant,
  bulk: number,
  hunch: number,
  height = 1.95,
  options?: SculptedTorsoOptions,
): THREE.BufferGeometry {
  const isFemale = options?.physique === 'female';
  const bustScale = THREE.MathUtils.clamp(options?.bustScale ?? 1.2, 0.65, 1.65);
  const ringCount = 42;
  const rings: SculptRingSample[] = [];
  const right = new THREE.Vector3(1, 0, 0);
  const forward = new THREE.Vector3(0, 0, 1);

  for (let i = 0; i < ringCount; i++) {
    const t = i / (ringCount - 1);
    const y = t * height;
    const { spineZ, halfWidth: w, halfDepth: d } = sampleTorsoSpineMetrics(variant, bulk, hunch, t, options);

    rings.push({
      center: new THREE.Vector3(0, y, spineZ),
      right,
      forward,
      profile: (theta: number) => {
        const cosT = Math.cos(theta);
        const sinT = Math.sin(theta);
        const absX = Math.abs(cosT);
        const frontMask = Math.max(0, sinT);
        const backMask = Math.max(0, -sinT);

        // Sleek anatomical cross-section: softer organic hourglass curves for female, chiseled planes for male
        const pExp = isFemale ? 2.22 : variant === 'insectoid' || variant === 'emaciated' ? 2.92 : 2.74;
        const sq = Math.pow(Math.pow(Math.abs(cosT), pExp) + Math.pow(Math.abs(sinT), pExp), -1 / pExp);
        let rx = cosT * sq * w;
        let rz = sinT * sq * d;
        let ao = 1.0;
        let breastHighlight = 0.0;
        let breastShadow = 0.0;

        // 1. Chest Anatomy: Sculpted Feminine Bust (physique === 'female') OR Broad Male Pectoral Plates
        if (isFemale) {
          if (t > 0.40 && t < 0.85 && frontMask > 0.01) {
            const uB = THREE.MathUtils.clamp((t - 0.43) / 0.38, 0, 1);
            // Natural teardrop breast profile: full lower hemisphere peaking at t ~ 0.565, smooth upper slope to collarbone
            const lowerPole = uB > 0 && uB < 1 ? Math.sin(Math.pow(uB, 0.64) * Math.PI) : 0;
            const teardropFullness = 1.0 + 0.48 * Math.exp(-Math.pow((uB - 0.30) / 0.19, 2));
            const breastVert = lowerPole * teardropFullness;

            // Twin breast mounds centered at absX = 0.375 with generous lateral swell and wide concave-safe cleavage valley
            const breastMoundX = Math.exp(-Math.pow((absX - 0.375) / 0.275, 2));
            const cleavageValley = Math.exp(-Math.pow(absX / 0.14, 2));
            const mound = breastVert * breastMoundX * (1.0 - 0.92 * cleavageValley) * Math.pow(frontMask, 0.76);

            // Sculpted breast apex roundness at forward bust projection (t ~ 0.57, absX ~ 0.385)
            const apexContour =
              Math.exp(-Math.pow((t - 0.57) / 0.068, 2)) *
              Math.exp(-Math.pow((absX - 0.385) / 0.135, 2)) *
              Math.pow(frontMask, 1.08);

            const baseBustAmp =
              (variant === 'emaciated' ? 0.27 : variant === 'insectoid' ? 0.29 : 0.345) * bustScale * bulk;
            rz +=
              mound * baseBustAmp +
              apexContour * 0.062 * bustScale * bulk -
              breastVert * cleavageValley * frontMask * 0.032 * bulk;

            // Lateral breast curve swelling visibly outside the narrow female ribcage from front & 3/4 views
            const lateralSwell =
              lowerPole *
              Math.exp(-Math.pow((absX - 0.56) / 0.24, 2)) *
              Math.pow(frontMask, 0.50) *
              0.125 *
              bustScale *
              bulk;
            rx += Math.sign(cosT) * lateralSwell;

            // Crisp under-bust inframammary crease & cleavage shadow for bold anime cel-shading definition
            const underBust =
              Math.exp(-Math.pow((t - 0.45) / 0.028, 2)) *
              breastMoundX *
              (1.0 - cleavageValley * 0.65) *
              frontMask;
            rz -= underBust * 0.028 * bustScale * bulk;
            const cleavageShadow = cleavageValley * lowerPole * frontMask * Math.exp(-Math.pow((t - 0.575) / 0.135, 2));
            ao -= underBust * 0.72 + cleavageShadow * 0.68;
            breastHighlight = (mound * 0.92 + apexContour * 0.62) * THREE.MathUtils.smoothstep(t, 0.49, 0.72);
            breastShadow = underBust * 1.0 + cleavageShadow * 0.92;
          }
        } else if (t > 0.48 && t < 0.86 && frontMask > 0.08) {
          const pecV = Math.sin(((t - 0.48) / 0.38) * Math.PI);
          const pecLobe = Math.exp(-Math.pow((absX - 0.38) / 0.35, 2));
          const sternumCleft = Math.exp(-Math.pow(absX / 0.088, 2));
          const deltoPecGroove =
            Math.exp(-Math.pow((absX - 0.78) / 0.10, 2)) *
            Math.exp(-Math.pow((t - 0.71) / 0.10, 2));
          const pecScale = variant === 'emaciated' ? 0.072 : variant === 'insectoid' ? 0.082 : 0.104;
          rz += (pecV * pecLobe * pecScale - pecV * sternumCleft * 0.092 - deltoPecGroove * 0.052) * frontMask * bulk;
          ao -= (sternumCleft * pecV * 0.50 + deltoPecGroove * 0.32) * frontMask;
          // Crisp carved under-pec shelf defining athletic chest separation
          const underPec = Math.exp(-Math.pow((t - 0.535) / 0.024, 2)) * pecLobe * frontMask;
          rz -= underPec * 0.050 * bulk;
          ao -= underPec * 0.48;
        }

        // 2. Sculpted Abdominis / Toned Feminine Midriff + Costal Rib Arch + External Oblique V-Cut (t = 0.12..0.55)
        if (t > 0.12 && t < 0.55 && frontMask > 0.14) {
          const abEnv = Math.sin(((t - 0.12) / 0.43) * Math.PI);
          if (isFemale) {
            // Sleek toned anime female midriff: soft linea alba center groove, smooth flat stomach & curvy iliac V-taper
            const bellyCurve = Math.exp(-Math.pow((t - 0.25) / 0.13, 2)) * Math.exp(-Math.pow(absX / 0.42, 2));
            const midLine = Math.exp(-Math.pow(absX / 0.052, 2)) * THREE.MathUtils.smoothstep(t, 0.18, 0.44);
            const navelDimple =
              Math.exp(-Math.pow((t - 0.27) / 0.022, 2)) * Math.exp(-Math.pow(absX / 0.048, 2));
            const iliacV =
              t < 0.28
                ? Math.exp(-Math.pow((absX - (0.34 + (t - 0.12) * 1.55)) / 0.062, 2)) * frontMask
                : 0;
            rz += (bellyCurve * 0.046 - midLine * 0.026 - navelDimple * 0.024 - iliacV * 0.032) * frontMask * bulk;
            ao -= (abEnv * midLine * 0.32 + navelDimple * 0.48 + iliacV * 0.30) * frontMask;
          } else if (variant === 'emaciated') {
            const gutHollow = Math.exp(-Math.pow((t - 0.33) / 0.12, 2)) * Math.exp(-Math.pow(absX / 0.48, 2));
            const costalArch = Math.exp(-Math.pow((t - 0.49 + absX * 0.14) / 0.032, 2)) * Math.max(0, 1 - absX * 0.8);
            rz += (costalArch * 0.112 - gutHollow * 0.162) * frontMask * bulk;
            ao -= gutHollow * frontMask * 0.50;
          } else {
            const abCols = Math.exp(-Math.pow((absX - 0.21) / 0.125, 2));
            const abWave = 0.5 + 0.5 * Math.sin(((t - 0.14) / 0.38) * Math.PI * 6.0);
            const midLine = Math.exp(-Math.pow(absX / 0.054, 2));
            const semilunaris = Math.exp(-Math.pow((absX - 0.41) / 0.058, 2));
            const obliquePad =
              Math.exp(-Math.pow((absX - 0.62) / 0.14, 2)) *
              Math.exp(-Math.pow((t - 0.27) / 0.11, 2)) *
              0.062 *
              bulk;
            const iliacV =
              t < 0.29
                ? Math.exp(-Math.pow((absX - (0.32 + (t - 0.13) * 1.45)) / 0.058, 2)) * frontMask
                : 0;
            rz +=
              abEnv * abCols * abWave * frontMask * 0.122 * bulk +
              obliquePad * frontMask -
              abEnv * (midLine * 0.076 + semilunaris * 0.064) * frontMask * bulk -
              iliacV * 0.054 * bulk;
            ao -=
              abEnv * (midLine * 0.42 + semilunaris * 0.38 + abCols * (1 - abWave) * 0.32) * frontMask +
              iliacV * 0.36;
          }
        }

        // 2b. Feminine Curvy Iliac Hip Swell & Upper Glute Contour (t = 0.0..0.24)
        if (isFemale && t < 0.26) {
          const hipEnv = Math.sin((t / 0.26) * Math.PI);
          const hipSwell = Math.pow(absX, 1.5) * hipEnv * 0.082 * bulk;
          const gluteRise = backMask * Math.exp(-Math.pow((absX - 0.42) / 0.28, 2)) * hipEnv * 0.074 * bulk;
          rx += Math.sign(cosT) * hipSwell;
          rz -= gluteRise;
        }

        // 3. Sculpted Serratus Anterior Rib-Digits & Smooth Latissimus Taper (NO jagged sideways shelf!)
        if (t > 0.28 && t < 0.70 && absX > 0.46) {
          const ribEnv = Math.sin(((t - 0.28) / 0.42) * Math.PI);
          const ribWave = Math.sin(t * 52 + sinT * 2.8);
          const ribAmp = (isFemale ? 0.042 : variant === 'emaciated' ? 0.155 : 0.102) * bulk;
          const latSweep = Math.exp(-Math.pow((t - 0.60) / 0.14, 2)) * Math.max(0, absX - 0.62) * (isFemale ? 0.032 : 0.062) * bulk;
          rx += Math.sign(cosT) * (ribWave * ribEnv * (absX - 0.46) * ribAmp + latSweep);
          ao -= Math.max(0, -ribWave) * ribEnv * (isFemale ? 0.20 : variant === 'emaciated' ? 0.44 : 0.34);
        }

        // 4. Sculpted Clavicle Collarbones + Suprasternal Hollow + Corded Neck Tendons (t = 0.74..0.98)
        if (t > 0.74 && t < 0.98 && frontMask > 0.1) {
          const clavY = 0.81 + absX * 0.022;
          const clav = Math.exp(-Math.pow((t - clavY) / 0.024, 2)) * Math.exp(-Math.pow((absX - 0.44) / 0.34, 2));
          const supraPit = Math.exp(-Math.pow((t - 0.85) / 0.030, 2)) * Math.exp(-Math.pow(absX / 0.16, 2));
          const scmCord =
            t > 0.84
              ? Math.exp(-Math.pow((absX - 0.25 * (1 - (t - 0.84) * 2.3)) / 0.1, 2)) * frontMask * 0.066 * bulk
              : 0;
          rz += clav * 0.128 * bulk + scmCord - supraPit * 0.078 * bulk;
          ao -= supraPit * frontMask * 0.46;
        }

        // 5. Deep Dorsal Spine Channel, Articulated Vertebral Knobs & Sculpted Scapular Plates
        if (t > 0.14 && t < 0.93 && backMask > 0.12) {
          const backEnv = Math.sin(((t - 0.14) / 0.79) * Math.PI);
          const spineChannel = Math.exp(-Math.pow(absX / 0.105, 2));
          const vertebrae = Math.exp(-Math.pow(absX / 0.045, 2)) * Math.max(0, Math.sin(t * 62)) * 0.048 * bulk;
          const scapulaRidge =
            t > 0.48 && t < 0.84
              ? Math.sin(((t - 0.48) / 0.36) * Math.PI) * Math.exp(-Math.pow((absX - 0.46) / 0.24, 2))
              : 0;
          const trapBack =
            t > 0.72
              ? Math.sin(((t - 0.72) / 0.25) * Math.PI) * Math.exp(-Math.pow((absX - 0.24) / 0.24, 2)) * 0.072
              : 0;
          const erectorRidge = Math.exp(-Math.pow((absX - 0.23) / 0.15, 2)) * backEnv;
          rz += spineChannel * backEnv * backMask * 0.114 * bulk; // deep valley inward
          rz -= (scapulaRidge * 0.106 + trapBack + erectorRidge * 0.062 + vertebrae) * backMask * bulk;
          ao -= spineChannel * backEnv * backMask * 0.52;
        }

        // 6. Insectoid sharp chitin thorax carapace plates & sternal keel (suppressed on female front chest so breasts stay smooth!)
        if (variant === 'insectoid') {
          const segWave = Math.sin(t * Math.PI * 8);
          const frontKeelScale = isFemale && t > 0.40 && t < 0.84 ? 0.0 : 0.14;
          const keel = Math.pow(frontMask, 4) * frontKeelScale * bulk + Math.pow(backMask, 4) * 0.16 * bulk;
          rx *= 1 + segWave * (isFemale && t > 0.40 && t < 0.84 && frontMask > 0.2 ? 0.02 : 0.082);
          rz += Math.sign(sinT) * keel;
          ao -= Math.max(0, -segWave) * (isFemale && frontMask > 0.2 ? 0.12 : 0.34);
        }

        // 7. Rising Trapezius Yoke Hood & Anatomical RGB Color Zoning (breaks uniform clay skin!)
        const trapYoke =
          t > 0.72 && t < 0.98
            ? Math.sin(((t - 0.72) / 0.26) * Math.PI) *
              Math.exp(-Math.pow((absX - 0.34) / 0.28, 2)) *
              (0.35 + backMask * 0.65)
            : 0;
        if (trapYoke > 0.01) {
          const yokeAmt = (variant === 'gorilla' || variant === 'juggernaut' ? 0.12 : 0.072) * (isFemale ? 0.65 : 1.0) * bulk;
          rz -= trapYoke * backMask * yokeAmt;
          rx += Math.sign(cosT) * trapYoke * 0.038 * (isFemale ? 0.65 : 1.0) * bulk;
        }

        if (t < 0.14) {
          ao *= 0.78 + (t / 0.14) * 0.22;
        }

        // Bleach anime anatomical color-zoning: brighter warm pectoral/breast/clavicle/abs highlights,
        // darker cool-corrupted dorsal spine, cleavage, under-bust, oblique flanks & pelvic transition!
        const chestHi =
          frontMask *
          Math.exp(-Math.pow((t - (isFemale ? 0.60 : 0.68)) / 0.20, 2)) *
          Math.exp(-Math.pow((absX - 0.38) / 0.44, 2));
        const absHi =
          frontMask *
          Math.exp(-Math.pow((t - 0.34) / 0.18, 2)) *
          Math.exp(-Math.pow(absX / 0.42, 2));
        const flankShadow = Math.pow(absX, 2.2) * (0.45 + 0.55 * (1 - t));
        const dorsalDark = backMask * (0.28 + 0.42 * Math.exp(-Math.pow(absX / 0.45, 2)));
        const waistDark = Math.exp(-Math.pow((t - 0.12) / 0.15, 2));
        const hi = Math.min(1.22, chestHi * 1.05 + absHi * 0.62 + breastHighlight * 0.64);
        const shade = Math.min(1.18, flankShadow * 0.58 + dorsalDark * 0.76 + waistDark * 0.58 + breastShadow * 0.72);
        const tint: [number, number, number] = [
          1.0 + hi * 0.10 - shade * 0.18,
          1.0 + hi * 0.07 - shade * 0.14,
          1.0 + hi * 0.03 - shade * 0.06,
        ];

        return { rx, rz, ao, tint };
      },
    });
  }

  return createSculptedLoftGeometry(rings, 40, true, true);
}

export type SculptedLimbKind =
  | 'upperArm'
  | 'forearm'
  | 'thigh'
  | 'calf'
  | 'femUpperArm'
  | 'femForearm'
  | 'femThigh'
  | 'femCalf'
  | 'genericMuscle'
  | 'bonePlate'
  | 'raptorial'
  | 'tendonNeck';

/**
 * Sculpts a taut, angular, sinewy anime muscle limb between `from` and `to`.
 * Avoids inflated sausage spheres by sculpting planar muscle facets, longitudinal tendon
 * grooves, sharp bone crests (tibia, ulna, raptorial keel), and flared joint insertions!
 */
export function createSculptedLimbGeometry(
  from: THREE.Vector3,
  to: THREE.Vector3,
  rStart: number,
  rEnd: number,
  kind: SculptedLimbKind,
  bendDir?: THREE.Vector3,
  bendAmount = 0.04,
  radialSegments = 20,
  lengthSegments = 14,
): THREE.BufferGeometry {
  const axis = new THREE.Vector3().subVectors(to, from);
  const len = Math.max(0.01, axis.length());
  const tangent = axis.clone().divideScalar(len);

  const ref = Math.abs(tangent.y) < 0.92 ? new THREE.Vector3(0, 1, 0) : new THREE.Vector3(0, 0, 1);
  const right = new THREE.Vector3().crossVectors(ref, tangent).normalize();
  const forward = new THREE.Vector3().crossVectors(tangent, right).normalize();
  const bend = bendDir ? bendDir.clone().normalize() : forward;

  const isFemLimb =
    kind === 'femUpperArm' || kind === 'femForearm' || kind === 'femThigh' || kind === 'femCalf';

  const rings: SculptRingSample[] = [];
  for (let i = 0; i <= lengthSegments; i++) {
    const t = i / lengthSegments;
    const center = new THREE.Vector3().lerpVectors(from, to, t);
    center.addScaledVector(bend, Math.sin(t * Math.PI) * bendAmount * len);

    const baseR = THREE.MathUtils.lerp(rStart, rEnd, t);

    rings.push({
      center,
      right,
      forward,
      profile: (theta: number) => {
        const c = Math.cos(theta);
        const s = Math.sin(theta);
        // Crisp angular anime muscular faceting (softer organic curve for feminine huntress limbs!)
        const facetExp = isFemLimb ? 2.28 : 2.68;
        const facetSq = Math.pow(Math.pow(Math.abs(c), facetExp) + Math.pow(Math.abs(s), facetExp), -1 / facetExp);
        let rxScale = 1.0;
        let rzScale = 1.0;
        let r = baseR * THREE.MathUtils.lerp(1.0, facetSq, isFemLimb ? 0.46 : 0.76);
        let ao = 0.99;

        if (kind === 'upperArm') {
          // Tapered deltoid insertion -> chiseled peaked bicep + sculpted horseshoe tricep + deep intermuscular groove
          const deltoidInsert = Math.exp(-Math.pow((t - 0.14) / 0.16, 2)) * Math.max(0, Math.abs(c) + 0.22) * 0.24;
          const bicep = Math.exp(-Math.pow((t - 0.5) / 0.22, 2)) * Math.pow(Math.max(0, s), 1.35) * 0.29;
          const tricep = Math.exp(-Math.pow((t - 0.4) / 0.2, 2)) * Math.pow(Math.max(0, -s), 1.35) * 0.27;
          const bicipitalGroove = Math.exp(-Math.pow(s / 0.15, 2)) * Math.sin(t * Math.PI) * 0.142;
          const elbowTendon = Math.exp(-Math.pow((t - 0.9) / 0.11, 2)) * 0.15;
          r *= 1 + deltoidInsert + bicep + tricep - bicipitalGroove - elbowTendon;
          rxScale = 0.87;
          rzScale = 1.13;
          ao -= bicipitalGroove * 2.8 + elbowTendon * 0.75;
        } else if (kind === 'femUpperArm') {
          // Sleek toned feminine upper arm: graceful deltoid taper, slender bicep curve, and slim elbow contour
          const deltoidInsert = Math.exp(-Math.pow((t - 0.14) / 0.16, 2)) * Math.max(0, Math.abs(c) + 0.18) * 0.15;
          const bicep = Math.exp(-Math.pow((t - 0.48) / 0.24, 2)) * Math.pow(Math.max(0, s), 1.25) * 0.16;
          const tricep = Math.exp(-Math.pow((t - 0.38) / 0.22, 2)) * Math.pow(Math.max(0, -s), 1.25) * 0.15;
          const elbowTaper = Math.exp(-Math.pow((t - 0.88) / 0.13, 2)) * 0.14;
          r *= 1 + deltoidInsert + bicep + tricep - elbowTaper;
          rxScale = 0.86;
          rzScale = 1.06;
          ao -= elbowTaper * 0.65;
        } else if (kind === 'forearm') {
          // Sharp brachioradialis crest near elbow tapering to flattened sinewy carpal wrist
          const brachio = Math.exp(-Math.pow((t - 0.24) / 0.2, 2)) * (0.26 + Math.max(0, s) * 0.16);
          const ulnaCrest = Math.pow(Math.max(0, -s), 3) * Math.sin(t * Math.PI) * 0.26;
          const wristFlatten = THREE.MathUtils.smoothstep(t, 0.52, 1.0);
          const tendonGroove = Math.exp(-Math.pow((Math.abs(c) - 0.44) / 0.15, 2)) * wristFlatten * 0.115;
          r *= 1 + brachio + ulnaCrest - tendonGroove;
          rxScale = THREE.MathUtils.lerp(0.91, 1.17, wristFlatten);
          rzScale = THREE.MathUtils.lerp(1.09, 0.75, wristFlatten);
          ao -= tendonGroove * 2.5 + wristFlatten * 0.15;
        } else if (kind === 'femForearm') {
          // Graceful feminine forearm tapering smoothly to a slender oval carpal wrist
          const brachio = Math.exp(-Math.pow((t - 0.22) / 0.22, 2)) * (0.18 + Math.max(0, s) * 0.10);
          const ulnaCrest = Math.pow(Math.max(0, -s), 3) * Math.sin(t * Math.PI) * 0.16;
          const wristFlatten = THREE.MathUtils.smoothstep(t, 0.46, 1.0);
          r *= 1 + brachio + ulnaCrest - wristFlatten * 0.06;
          rxScale = THREE.MathUtils.lerp(0.90, 1.10, wristFlatten);
          rzScale = THREE.MathUtils.lerp(1.04, 0.78, wristFlatten);
          ao -= wristFlatten * 0.12;
        } else if (kind === 'thigh') {
          // Chiseled quadriceps teardrop sweep, planar outer IT-band facet, lean athletic knee taper
          const quad = Math.exp(-Math.pow((t - 0.44) / 0.26, 2)) * Math.pow(Math.max(0, s), 1.28) * 0.32;
          const vastus = Math.exp(-Math.pow((t - 0.58) / 0.22, 2)) * Math.abs(c) * 0.16;
          const ham = Math.exp(-Math.pow((t - 0.36) / 0.24, 2)) * Math.max(0, -s) * 0.22;
          const itGroove = Math.exp(-Math.pow((Math.abs(c) - 0.82) / 0.14, 2)) * Math.sin(t * Math.PI) * 0.115;
          const kneeTaper = Math.exp(-Math.pow((t - 0.92) / 0.11, 2)) * 0.15;
          r *= 1 + quad + vastus + ham - itGroove - kneeTaper;
          rxScale = 0.87;
          rzScale = 1.15;
          ao -= itGroove * 2.7 + kneeTaper * 1.15;
        } else if (kind === 'femThigh') {
          // Curvy, voluptuous anime huntress thigh: lush upper outer-hip & glute-to-thigh curve tapering to a sleek knee
          const upperHipSwell = Math.exp(-Math.pow((t - 0.28) / 0.26, 2)) * Math.pow(Math.abs(c), 1.15) * 0.28;
          const quadCurve = Math.exp(-Math.pow((t - 0.42) / 0.28, 2)) * Math.pow(Math.max(0, s), 1.15) * 0.26;
          const gluteHam = Math.exp(-Math.pow((t - 0.30) / 0.26, 2)) * Math.pow(Math.max(0, -s), 1.15) * 0.26;
          const kneeTaper = THREE.MathUtils.smoothstep(t, 0.58, 0.98) * 0.18;
          r *= 1 + upperHipSwell + quadCurve + gluteHam - kneeTaper;
          rxScale = THREE.MathUtils.lerp(1.04, 0.86, t);
          rzScale = THREE.MathUtils.lerp(1.14, 1.04, t);
          ao -= kneeTaper * 0.45;
        } else if (kind === 'calf') {
          // High split gastrocnemius calf diamond + razor anterior tibia bone crest + taut lean Achilles
          const gastroc =
            Math.exp(-Math.pow((t - 0.28) / 0.19, 2)) *
            Math.max(0, -s) *
            (0.38 + Math.exp(-Math.pow((Math.abs(c) - 0.42) / 0.24, 2)) * 0.18);
          const calfSplit = Math.exp(-Math.pow(c / 0.125, 2)) * Math.max(0, -s) * Math.exp(-Math.pow((t - 0.28) / 0.17, 2)) * 0.128;
          const shinCrest = Math.pow(Math.max(0, s), 4) * 0.30;
          const achilles = Math.exp(-Math.pow((t - 0.82) / 0.18, 2)) * 0.26;
          r *= 1 + gastroc - calfSplit + shinCrest - achilles;
          rxScale = 0.83;
          rzScale = 1.17;
          ao -= calfSplit * 3.1 + achilles * 0.76;
        } else if (kind === 'femCalf') {
          // High graceful gastrocnemius curve + sleek shin line + long slender Achilles ankle taper
          const gastroc =
            Math.exp(-Math.pow((t - 0.27) / 0.19, 2)) *
            Math.max(0, -s) *
            (0.32 + Math.exp(-Math.pow((Math.abs(c) - 0.38) / 0.26, 2)) * 0.12);
          const shinCrest = Math.pow(Math.max(0, s), 3.5) * 0.22;
          const achilles = THREE.MathUtils.smoothstep(t, 0.48, 0.96) * 0.24;
          r *= 1 + gastroc + shinCrest - achilles;
          rxScale = 0.81;
          rzScale = 1.12;
          ao -= achilles * 0.55;
        } else if (kind === 'raptorial') {
          // Razor-edged mantis / arachnid chitin limb: blade-like dorsal keel + deep lateral armor bevel
          const dorsalKeel = Math.pow(Math.max(0, s), 3) * 0.4;
          const ventralRidge = Math.pow(Math.max(0, -s), 3) * 0.22;
          const armorTaper = Math.sin(t * Math.PI) * 0.16;
          const flute = Math.cos(theta * 4) * 0.06;
          r *= 1 + dorsalKeel + ventralRidge + armorTaper + flute;
          rxScale = 0.7;
          rzScale = 1.26;
          ao -= Math.max(0, -Math.cos(theta * 4)) * 0.2;
        } else if (kind === 'tendonNeck') {
          // Corded muscular neck with sharp sternocleidomastoid V-cords & dorsal trapezius column
          const frontCords =
            Math.max(0, s) * Math.exp(-Math.pow((Math.abs(c) - 0.42) / 0.2, 2)) * 0.2;
          const throatHollow = Math.max(0, s) * Math.exp(-Math.pow(c / 0.17, 2)) * 0.115;
          const napeColumn = Math.max(0, -s) * 0.16;
          r *= 1 + frontCords - throatHollow + napeColumn;
          ao -= throatHollow * 2.6;
        } else if (kind === 'bonePlate') {
          // Sharp chiseled ossified bone/carapace segment
          const ridge = Math.pow(Math.max(0, s), 3) * 0.34;
          const sideBevel = Math.cos(theta * 4) * 0.065;
          const bulge = Math.sin(t * Math.PI) * 0.14;
          r *= 1 + ridge + sideBevel + bulge;
          rxScale = 0.86;
          rzScale = 1.14;
        } else {
          r *= 1 + Math.sin(t * Math.PI) * 0.1;
        }

        // Smooth anatomical insertion bevel at limb ends so muscles merge cleanly into joints without abrupt caps!
        if (i === 0 || i === lengthSegments) {
          r *= 0.80;
          ao *= 0.86;
        } else if (i === 1 || i === lengthSegments - 1) {
          r *= 0.94;
        }

        // Authentic Bleach Hollow corrupted extremity darkening & anatomical muscle highlight tinting
        let tint: [number, number, number] = [1.0, 1.0, 1.0];
        if (kind === 'forearm' || kind === 'calf' || kind === 'femForearm' || kind === 'femCalf') {
          const corrupt = THREE.MathUtils.smoothstep(t, 0.28, 0.96);
          const ridgeHi = Math.pow(Math.max(0, kind === 'calf' || kind === 'femCalf' ? s : -s), 3) * 0.08;
          tint = [
            1.0 - corrupt * 0.26 + ridgeHi,
            1.0 - corrupt * 0.22 + ridgeHi * 0.9,
            1.0 - corrupt * 0.12 + ridgeHi * 0.5,
          ];
          ao *= 1.0 - corrupt * 0.10;
        } else if (kind === 'upperArm' || kind === 'thigh' || kind === 'femUpperArm' || kind === 'femThigh') {
          const bellyHi = Math.sin(t * Math.PI) * Math.max(0, s) * 0.08;
          const jointDark = Math.pow(Math.abs(t - 0.5) * 2, 2.4) * 0.12;
          const outerCool = Math.abs(c) * 0.05;
          tint = [
            1.0 + bellyHi - jointDark - outerCool,
            1.0 + bellyHi * 0.8 - jointDark * 0.85 - outerCool * 0.7,
            1.0 + bellyHi * 0.3 - jointDark * 0.45,
          ];
        } else if (kind === 'raptorial') {
          const keelHi = Math.pow(Math.max(0, s), 2.5) * 0.10;
          const distalDark = THREE.MathUtils.smoothstep(t, 0.45, 1.0) * 0.16;
          tint = [0.95 + keelHi - distalDark, 0.96 + keelHi - distalDark * 0.85, 1.02 + keelHi - distalDark * 0.5];
        }

        return { rx: c * r * rxScale, rz: s * r * rzScale, ao, tint };
      },
    });
  }

  return createSculptedLoftGeometry(rings, radialSegments, true, true);
}

/**
 * Sculpts an angular anatomical joint condyle (patella kneecap, olecranon elbow, carpal cuff,
 * or tarsal ankle boss) with crisp bone planes instead of generic smooth spheres.
 */
export function createSculptedJointGeometry(
  radius: number,
  kind: 'knee' | 'elbow' | 'wrist' | 'ankle' = 'elbow',
): THREE.BufferGeometry {
  const geo = new THREE.SphereGeometry(radius, 14, 10);
  const pos = geo.attributes.position;
  const colors = new Float32Array(pos.count * 3);

  for (let i = 0; i < pos.count; i++) {
    const ux = pos.getX(i) / radius;
    const uy = pos.getY(i) / radius;
    const uz = pos.getZ(i) / radius;
    let x = ux * radius;
    let y = uy * radius;
    let z = uz * radius;
    let ao = 0.96;

    if (kind === 'knee') {
      // Angular shield-like bone patella projecting forward & tapering down toward tibia
      x *= 0.84;
      y *= 1.18;
      z *= 0.78;
      const frontRidge = Math.pow(Math.max(0, uz), 2) * (1 - Math.abs(ux) * 0.45);
      z += frontRidge * radius * 0.34;
      if (uy < 0) x *= THREE.MathUtils.lerp(1.0, 0.68, -uy);
      ao -= Math.max(0, -uz) * 0.22;
    } else if (kind === 'elbow') {
      // Bony olecranon crest jutting cleanly back with flattened condyle flanks
      x *= 0.9;
      y *= 1.05;
      z *= 0.96;
      const backCrest = Math.pow(Math.max(0, -uz), 2.5) * radius * 0.32;
      z -= backCrest;
      ao -= Math.max(0, uz) * 0.16;
    } else if (kind === 'wrist') {
      // Flared angular bone cuff / carpal bridge
      x *= 1.15;
      y *= 0.72;
      z *= 0.86;
      const dorsalRidge = Math.pow(Math.max(0, uz), 2) * radius * 0.18;
      z += dorsalRidge;
    } else {
      // Tarsal ankle with medial/lateral malleolus bone knobs
      x *= 1.08;
      y *= 0.86;
      z *= 1.14;
      const malleolus = Math.pow(Math.abs(ux), 3) * radius * 0.16;
      x += Math.sign(ux) * malleolus;
    }

    pos.setXYZ(i, x, y, z);
    const c = THREE.MathUtils.clamp(ao, 0.58, 1.02);
    colors[i * 3] = c;
    colors[i * 3 + 1] = c;
    colors[i * 3 + 2] = c;
  }

  geo.setAttribute('color', new THREE.BufferAttribute(colors, 3));
  pos.needsUpdate = true;
  geo.computeVertexNormals();
  return geo;
}

/**
 * Sculpts a curved, beveled, angular bone/chitin armor plate (for shoulder pauldrons,
 * fortress cuirass, armored gauntlets) replacing balloon spheres.
 */
export function createSculptedArmorPlateGeometry(
  width: number,
  height: number,
  depth: number,
  arch = 0.22,
): THREE.BufferGeometry {
  const rings: SculptRingSample[] = [];
  const right = new THREE.Vector3(1, 0, 0);
  const forward = new THREE.Vector3(0, 0, 1);
  const segs = 10;

  for (let i = 0; i <= segs; i++) {
    const t = i / segs;
    const env = Math.sin(t * Math.PI);
    const y = (t - 0.5) * height;
    const zCurve = Math.sin(t * Math.PI) * arch;
    const w = width * (0.28 + 0.72 * Math.pow(env, 0.65));
    const d = depth * (0.26 + 0.74 * Math.pow(env, 0.7));

    rings.push({
      center: new THREE.Vector3(0, y, zCurve),
      right,
      forward,
      profile: (theta: number) => {
        const c = Math.cos(theta);
        const s = Math.sin(theta);
        // Faceted shield-like bevel with prominent outer spine ridge
        const sq = Math.pow(Math.pow(Math.abs(c), 2.8) + Math.pow(Math.abs(s), 2.8), -1 / 2.8);
        const ridge = Math.pow(Math.max(0, s), 3) * depth * 0.36 * env;
        const innerFlat = s < 0 ? 0.55 : 1.0;
        const ao = 0.94 - Math.max(0, -s) * 0.2 + Math.pow(Math.max(0, s), 2) * 0.08;
        return {
          rx: c * sq * w * 0.5,
          rz: s * sq * d * 0.5 * innerFlat + ridge,
          ao,
        };
      },
    });
  }

  return createSculptedLoftGeometry(rings, 18, true, true);
}

/**
 * Sculpts a crescent Bleach Vasto-Lorde / Arrancar under-bust bone demi-cup (`side = -1 | 1`)
 * that hugs the lower inframammary fold and outer contour of each breast while leaving
 * the 3D cleavage valley and upper/front breast domes prominent and unoccluded.
 */
export function createSculptedUnderBustCupGeometry(
  width: number,
  height: number,
  depth: number,
  side: -1 | 1,
): THREE.BufferGeometry {
  const segs = 18;
  const rings: SculptRingSample[] = [];
  const right = new THREE.Vector3(1, 0, 0);
  const forward = new THREE.Vector3(0, 0, 1);

  for (let i = 0; i <= segs; i++) {
    const t = i / segs; // 0 = inner sternum clasp point, 0.38 = deep lower-breast cradle, 1 = swept outer rib wing tip
    const env = Math.sin(Math.pow(t, 0.72) * Math.PI);
    const y = (t - 0.45) * height;

    // Crescent sweep from medial sternum clasp outward around the bottom hemisphere of the breast to the lateral ribcage
    const xSweep =
      side *
      (THREE.MathUtils.lerp(-width * 0.36, width * 0.46, Math.pow(t, 0.86)) +
        Math.sin(t * Math.PI) * width * 0.14);
    const zCurve =
      Math.sin(Math.pow(t, 0.78) * Math.PI) * depth * 0.62 - Math.pow(t, 1.85) * depth * 0.54;

    // 3 overlapping carved bone lames along the crescent cup
    const lamePhase = (t * 3.0) % 1;
    const isSeam = lamePhase < 0.18 && t > 0.12 && t < 0.88;
    const lameStep = (1 - lamePhase) * 0.18 * env - (isSeam ? 0.10 * env : 0);

    const cupWidthProfile =
      0.16 + 0.84 * env * (1.0 + 0.28 * Math.exp(-Math.pow((t - 0.36) / 0.24, 2)));
    const w = width * 0.46 * cupWidthProfile * (1 + lameStep * 0.35);
    const d = depth * (0.26 + 0.68 * Math.pow(env, 0.55)) * (1 + lameStep * 0.65);

    rings.push({
      center: new THREE.Vector3(xSweep, y, zCurve),
      right,
      forward,
      profile: (theta: number) => {
        const c = Math.cos(theta);
        const s = Math.sin(theta);
        const frontMask = Math.max(0, s);
        const lateralSide = Math.max(0, c * side);
        const sq = Math.pow(Math.pow(Math.abs(c), 3.2) + Math.pow(Math.abs(s), 3.2), -1 / 3.2);

        // Fluted bone keel on the front-lower edge + upward-cupping lip that cradles the breast hemisphere
        const cupCrest =
          Math.exp(-Math.pow((c * side - 0.12) / 0.32, 2)) * frontMask * depth * 0.34 * env;
        const fluteGroove =
          Math.exp(-Math.pow((c * side + 0.18) / 0.14, 2)) * frontMask * depth * 0.11 * env;
        const ribWrap = -Math.pow(lateralSide, 2.1) * depth * 0.36 * env;
        const innerFlat = s < 0 ? 0.42 : 1.0;

        const ao =
          0.98 -
          Math.max(0, -s) * 0.28 -
          (isSeam ? 0.42 : 0) -
          (fluteGroove > 0.005 ? 0.22 : 0) +
          Math.pow(frontMask, 2) * 0.08;

        return {
          rx: c * sq * w * 0.5,
          rz: s * sq * d * 0.5 * innerFlat + cupCrest - fluteGroove + ribWrap,
          ao: THREE.MathUtils.clamp(ao, 0.34, 1.05),
        };
      },
    });
  }

  return createSculptedLoftGeometry(rings, 20, true, true);
}


/**
 * Sculpts an arched anatomical metacarpal palm or tarsal beast foot pad with dorsal
 * extensor tendons, angular knuckle/metatarsal shelf, and concave sole/palm arch.
 */
export function createSculptedPalmGeometry(
  width: number,
  length: number,
  thickness: number,
): THREE.BufferGeometry {
  const rings: SculptRingSample[] = [];
  const right = new THREE.Vector3(1, 0, 0);
  const forward = new THREE.Vector3(0, 0, 1);
  const segs = 8;

  for (let i = 0; i <= segs; i++) {
    const t = i / segs; // 0 = wrist/heel, 1 = knuckle/toe bridge
    const y = -t * length;
    const w = THREE.MathUtils.lerp(width * 0.72, width * 1.12, Math.pow(t, 0.7));
    const d = thickness * (0.72 + Math.sin(t * Math.PI) * 0.35);
    const archZ = Math.sin(t * Math.PI) * thickness * 0.28;

    rings.push({
      center: new THREE.Vector3(0, y, archZ),
      right,
      forward,
      profile: (theta: number) => {
        const c = Math.cos(theta);
        const s = Math.sin(theta);
        const sq = Math.pow(Math.pow(Math.abs(c), 2.6) + Math.pow(Math.abs(s), 2.6), -1 / 2.6);
        // 4 subtle dorsal metacarpal tendon ridges along back of hand/foot
        const tendons = Math.max(0, s) * Math.pow(Math.abs(Math.cos(c * Math.PI * 2.2)), 2) * thickness * 0.14;
        // Concave inner palm/sole hollow
        const palmHollow = Math.max(0, -s) * (1 - Math.abs(c) * 0.7) * Math.sin(t * Math.PI) * thickness * 0.24;
        const ao = 0.96 - Math.max(0, -s) * 0.22 - (tendons < 0.01 ? 0.04 : 0);
        return {
          rx: c * sq * w * 0.5,
          rz: s * sq * d * 0.5 + tendons + palmHollow,
          ao,
        };
      },
    });
  }

  return createSculptedLoftGeometry(rings, 18, true, true);
}

/**
 * Sculpts a muscular dorsal scapular socket & ossified bone collar so bat wings,
 * back spikes, shells, and tattered manes erupt organically from the creature's back!
 */
export function createScapularSocketGeometry(radius: number, depth: number): THREE.BufferGeometry {
  const rings: SculptRingSample[] = [];
  const right = new THREE.Vector3(1, 0, 0);
  const forward = new THREE.Vector3(0, 1, 0);
  const segs = 7;

  for (let i = 0; i <= segs; i++) {
    const t = i / segs; // 0 = embedded deep inside torso, 1 = protruding dorsal rim
    const z = -t * depth;
    const flare = t < 0.3 ? THREE.MathUtils.lerp(1.22, 1.0, t / 0.3) : THREE.MathUtils.lerp(1.0, 0.78, (t - 0.3) / 0.7);
    const rimLip = Math.exp(-Math.pow((t - 0.85) / 0.12, 2)) * 0.16;

    rings.push({
      center: new THREE.Vector3(0, 0, z),
      right,
      forward,
      profile: (theta: number) => {
        const c = Math.cos(theta);
        const s = Math.sin(theta);
        const r = radius * (flare + rimLip);
        const ridge = Math.cos(theta * 3) * 0.06 * radius;
        const ao = 0.78 + t * 0.2;
        return {
          rx: c * (r * 0.88 + ridge),
          rz: s * (r * 1.18 + ridge),
          ao,
        };
      },
    });
  }

  return createSculptedLoftGeometry(rings, 16, true, true);
}

/**
 * Sculpts the fleshy occipital cranium, corded masseter jaw-flesh, and neck-collar hood
 * that physically wraps around and grips the back/rim of a Hollow's bone mask!
 */
export function createSculptedCraniumFleshGeometry(scale = 1.0): THREE.BufferGeometry {
  const geo = new THREE.SphereGeometry(0.32 * scale, 22, 18);
  const pos = geo.attributes.position;
  const colors = new Float32Array(pos.count * 3);

  for (let i = 0; i < pos.count; i++) {
    const ux = pos.getX(i) / (0.32 * scale);
    const uy = pos.getY(i) / (0.32 * scale);
    const uz = pos.getZ(i) / (0.32 * scale);

    // Sleek anatomical cranium hugging the bone mask tightly instead of bulging like an egg behind it!
    let x = ux * 0.3 * scale;
    let y = uy * 0.34 * scale;
    let z = uz * 0.3 * scale;
    let ao = 0.92;

    // Taper smoothly downward into a muscular occipital nape & jaw-hinge collar
    if (uy < -0.05) {
      const k = Math.min(1, (-uy - 0.05) / 0.95);
      x *= THREE.MathUtils.lerp(1.0, 0.72, k);
      y -= k * 0.16 * scale;
      z -= k * 0.08 * scale;
      ao -= k * 0.2;
    }

    // Swept parietal muscle ridge + temporal hollowing so side profile reads sharp & predatory
    if (uz < 0) {
      const backK = -uz;
      y -= Math.max(0, uy) * backK * 0.065 * scale;
      x *= 1 - backK * 0.14;
    }

    const temporalRidge = Math.exp(-Math.pow((Math.abs(ux) - 0.68) / 0.24, 2)) * Math.max(0, uy + 0.15);
    x += Math.sign(ux) * temporalRidge * 0.024 * scale;

    // Dorsal occipital spine crest sweeping cleanly into the neck tendons
    const occCrest = Math.max(0, -uz) * Math.exp(-Math.pow(ux / 0.24, 2)) * (1 - Math.abs(uy) * 0.45);
    z -= occCrest * 0.055 * scale;
    ao -= Math.max(0, uz) * 0.16;

    pos.setXYZ(i, x, y, z);
    const c = THREE.MathUtils.clamp(ao, 0.52, 1.0);
    colors[i * 3] = c;
    colors[i * 3 + 1] = c;
    colors[i * 3 + 2] = c;
  }

  geo.setAttribute('color', new THREE.BufferAttribute(colors, 3));
  pos.needsUpdate = true;
  geo.computeVertexNormals();
  return geo;
}

/**
 * Creates a sculpted fluted keratin/bone horn along a smooth 3D CatmullRom path,
 * featuring organic circumferential growth rings, longitudinal flutes, flared root boss,
 * and a razor-sharp tapered tip (watertight with zero open-tube holes!).
 */
export function createFlutedHornGeometry(
  points: THREE.Vector3[],
  baseRadius: number,
  options: {
    tubularSegments?: number;
    radialSegments?: number;
    flutes?: number;
    ringCount?: number;
    ringDepth?: number;
    tipScale?: number;
  } = {},
): THREE.BufferGeometry {
  const curve = new THREE.CatmullRomCurve3(points);
  const tSegs = options.tubularSegments ?? 22;
  const rSegs = options.radialSegments ?? 14;
  const flutes = options.flutes ?? 5;
  const ringCount = options.ringCount ?? 9;
  const ringDepth = options.ringDepth ?? 0.095;
  const tipScale = options.tipScale ?? 0.045;

  const frames = curve.computeFrenetFrames(tSegs, false);
  const rings: SculptRingSample[] = [];

  for (let i = 0; i <= tSegs; i++) {
    const t = i / tSegs;
    const center = curve.getPointAt(t);
    const right = frames.normals[i];
    const forward = frames.binormals[i];
    const rootFlare = Math.exp(-Math.pow(t / 0.14, 2)) * 0.3;
    const taper = THREE.MathUtils.lerp(1.0 + rootFlare, tipScale, Math.pow(t, 1.15));
    const growthRing = Math.sin(t * Math.PI * 2 * ringCount) * ringDepth * (1 - t * 0.72);

    rings.push({
      center,
      right,
      forward,
      profile: (theta: number) => {
        const flute = Math.cos(theta * flutes) * 0.08 * (1 - t * 0.45);
        const r = Math.max(0.004, baseRadius * taper * (1 + growthRing + flute));
        const ao = 0.86 + 0.14 * (0.5 + 0.5 * Math.sin(t * Math.PI * 2 * ringCount)) + t * 0.08;
        return {
          rx: Math.cos(theta) * r,
          rz: Math.sin(theta) * r,
          ao: Math.min(1.02, ao - (1 - t) * 0.12),
        };
      },
    });
  }

  return createSculptedLoftGeometry(rings, rSegs, true, true);
}

export type SkullProfileMode = 'humanoid' | 'elongated' | 'predator' | 'avian' | 'insect' | 'brute';

export interface SkullSculptConfig {
  width: number;
  height: number;
  depth: number;
  profileMode?: SkullProfileMode;
  browOverhang?: number;
  cheekFlare?: number;
  snoutLength?: number;
  jawWidth?: number;
  crownCrest?: number;
  eyeY?: number;
  eyeSpacing?: number;
  eyeDepth?: number;
  verticalElongation?: number;
  flatFace?: number;
  crackSeed?: number;
}

/**
 * Sculpts a genuinely distinct, anatomically structured Bleach Hollow Bone Skull Mask
 * with profile-specific architecture (elongated ceremonial slab, predatory feline/canine muzzle,
 * hooked avian raptor cranium, angular insectoid shield, heavy brute skull, or classic humanoid),
 * deep concave eye sockets, sharp zygomatic arches, piriform nasal cavity, bone rim lip,
 * and physical 3D bone fracture fissures!
 */
const maskFaceTexCache = new Map<string, THREE.CanvasTexture>();

/**
 * Generates a crisp 512x512 Bleach-anime UV-mapped Hollow mask face texture with sleek
 * weathered ivory bone, subtle anatomical cranial sutures, and razor-sharp painted warpaint
 * that conforms 100% to every 3D sculpted skull contour with ZERO floating tubes or wires!
 */
export function createHollowMaskFaceTexture(
  marking: string,
  boneHex: number,
  markingHex: number,
): THREE.CanvasTexture | null {
  const key = `${marking}_${boneHex.toString(16)}_${markingHex.toString(16)}`;
  const cached = maskFaceTexCache.get(key);
  if (cached) return cached;

  const size = 512;
  const pair = makeCanvas(size);
  if (!pair) return null;
  const [canvas, ctx] = pair;

  const boneCol = new THREE.Color(boneHex);
  const markCol = new THREE.Color(markingHex);
  const boneCss = `#${boneCol.getHexString()}`;
  const markCss = `#${markCol.getHexString()}`;

  // 1. Clean ivory-porcelain Hollow bone base
  ctx.fillStyle = boneCss;
  ctx.fillRect(0, 0, size, size);

  // Subtle warm mineral ivory patina & delicate longitudinal bone grain
  const rand = createSeededRand(boneHex ^ 0x51a7);
  for (let i = 0; i < 65; i++) {
    const x = rand() * size;
    const y = rand() * size;
    const r = 24 + rand() * 76;
    const g = ctx.createRadialGradient(x, y, 2, x, y, r);
    g.addColorStop(0, rand() > 0.45 ? 'rgba(165,152,132,0.08)' : 'rgba(255,254,250,0.09)');
    g.addColorStop(1, 'rgba(240,235,225,0)');
    ctx.fillStyle = g;
    ctx.fillRect(x - r, y - r, r * 2, r * 2);
  }
  ctx.strokeStyle = 'rgba(85,78,70,0.055)';
  ctx.lineWidth = 0.8;
  for (let i = 0; i < 140; i++) {
    const x = rand() * size;
    const y = rand() * size;
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.lineTo(x + (rand() - 0.5) * 4, y + 40 + rand() * 90);
    ctx.stroke();
  }

  const cx = size * 0.5; // u = 0.50 -> dead-center front (+Z)

  // 2. Subtle anatomical bone shading: gentle cool-ivory temple shadow, orbital crevice depth, piriform nasal pit & alveolar gumline patina
  for (const side of [-1, 1]) {
    const orbG = ctx.createRadialGradient(cx + side * 32, 234, 4, cx + side * 32, 234, 34);
    orbG.addColorStop(0, 'rgba(14,14,24,0.28)');
    orbG.addColorStop(0.55, 'rgba(38,34,48,0.11)');
    orbG.addColorStop(1, 'rgba(42,38,52,0)');
    ctx.fillStyle = orbG;
    ctx.fillRect(cx + side * 32 - 36, 198, 72, 72);
  }
  const nasalG = ctx.createRadialGradient(cx, 272, 2, cx, 272, 22);
  nasalG.addColorStop(0, 'rgba(16,14,24,0.24)');
  nasalG.addColorStop(1, 'rgba(16,14,24,0)');
  ctx.fillStyle = nasalG;
  ctx.fillRect(cx - 24, 248, 48, 48);

  // Subtle hairline cranial & zygomatic sutures across forehead crown & malar bone plates (authentic Bleach skeletal craft)
  ctx.save();
  ctx.strokeStyle = 'rgba(32,28,40,0.22)';
  ctx.lineWidth = 1.3;
  ctx.beginPath();
  ctx.moveTo(cx, 114);
  ctx.lineTo(cx - 2, 144);
  ctx.lineTo(cx + 3, 168);
  ctx.lineTo(cx - 1, 196);
  ctx.stroke();
  for (const side of [-1, 1]) {
    ctx.beginPath();
    ctx.moveTo(cx + side * 42, 242);
    ctx.lineTo(cx + side * 56, 254);
    ctx.lineTo(cx + side * 66, 272);
    ctx.stroke();
  }
  ctx.restore();

  // Helper to draw razor-tapered anime calligraphic warpaint ribbon polygon
  const drawTaperedRibbon = (
    pts: Array<[number, number, number]>,
    fill: string,
    outline?: string,
  ) => {
    if (pts.length < 2) return;
    const left: Array<[number, number]> = [];
    const right: Array<[number, number]> = [];
    for (let i = 0; i < pts.length; i++) {
      const [x, y, hw] = pts[i];
      const prev = pts[Math.max(0, i - 1)];
      const next = pts[Math.min(pts.length - 1, i + 1)];
      const dx = next[0] - prev[0];
      const dy = next[1] - prev[1];
      const len = Math.hypot(dx, dy) || 1;
      const nx = -dy / len;
      const ny = dx / len;
      left.push([x + nx * hw, y + ny * hw]);
      right.push([x - nx * hw, y - ny * hw]);
    }
    ctx.beginPath();
    ctx.moveTo(left[0][0], left[0][1]);
    for (let i = 1; i < left.length; i++) ctx.lineTo(left[i][0], left[i][1]);
    for (let i = right.length - 1; i >= 0; i--) ctx.lineTo(right[i][0], right[i][1]);
    ctx.closePath();
    ctx.fillStyle = fill;
    ctx.fill();
    if (outline) {
      ctx.strokeStyle = outline;
      ctx.lineWidth = 1.15;
      ctx.stroke();
    }
  };

  // 3. Razor-sharp Bleach anime Hollow mask warpaint (conforms 100% to 3D sculpted mask!)
  ctx.save();
  if (marking === 'crimsonWarStripes') {
    // Iconic Ichigo Hollowfication / Vasto Lorde sweeping multi-branch war-stripes from crown through eyes to jaw
    for (const side of [-1, 1]) {
      for (let i = 0; i < 4; i++) {
        const spread = i * 8.2;
        const w = 4.6 - i * 0.55;
        drawTaperedRibbon(
          [
            [cx + side * (12 + spread * 0.62), 140 + i * 9, 0.5],
            [cx + side * (30 + spread * 0.85), 178 + i * 7, w],
            [cx + side * (52 + spread * 0.72), 216 + i * 6, w * 0.94],
            [cx + side * (60 + spread * 0.52), 258 + i * 5, w * 0.84],
            [cx + side * (42 + spread * 0.35), 298 + i * 4, w * 0.52],
            [cx + side * (28 + spread * 0.24), 320 + i * 3, 0.4],
          ],
          markCss,
          'rgba(18,10,16,0.36)',
        );
      }
      // Sharp inner glabella war-dagger stroke
      drawTaperedRibbon(
        [
          [cx + side * 6, 152, 0.4],
          [cx + side * 12, 184, 2.8],
          [cx + side * 8, 214, 0.4],
        ],
        markCss,
      );
    }
  } else if (marking === 'twinBrowSwirls') {
    // Iconic Bleach Hollow sweeping symmetrical forehead flame-curls + malar fang slash + nasal spear
    drawTaperedRibbon(
      [
        [cx, 134, 0.5],
        [cx, 172, 3.2],
        [cx, 212, 0.5],
      ],
      markCss,
    );
    for (const side of [-1, 1]) {
      drawTaperedRibbon(
        [
          [cx + side * 7, 212, 1.2],
          [cx + side * 18, 198, 5.4],
          [cx + side * 34, 174, 6.0],
          [cx + side * 44, 152, 4.0],
          [cx + side * 32, 138, 1.8],
          [cx + side * 20, 144, 0.4],
        ],
        markCss,
        'rgba(16,12,24,0.34)',
      );
      drawTaperedRibbon(
        [
          [cx + side * 58, 254, 0.6],
          [cx + side * 46, 268, 4.4],
          [cx + side * 30, 282, 3.0],
          [cx + side * 18, 290, 0.4],
        ],
        markCss,
        'rgba(16,12,24,0.3)',
      );
    }
  } else if (marking === 'tearStreaks') {
    // Iconic Ulquiorra / Espada tapering twin tear tracks flowing beneath both eye sockets + upper supraorbital dagger ticks
    for (const side of [-1, 1]) {
      drawTaperedRibbon(
        [
          [cx + side * 30, 192, 0.4],
          [cx + side * 32, 210, 3.6],
          [cx + side * 32, 224, 1.2],
        ],
        markCss,
        'rgba(14,14,22,0.28)',
      );
      drawTaperedRibbon(
        [
          [cx + side * 32, 242, 6.0],
          [cx + side * 34, 266, 5.0],
          [cx + side * 33, 296, 3.6],
          [cx + side * 29, 324, 1.8],
          [cx + side * 25, 342, 0.3],
        ],
        markCss,
        'rgba(14,14,22,0.34)',
      );
    }
  } else if (marking === 'fractureCracks') {
    // Dramatic jagged branching battle-scar fracture cracks with delicate bone-chip edge highlights
    const drawCrack = (pts: Array<[number, number]>, width: number) => {
      ctx.strokeStyle = 'rgba(255,254,250,0.62)';
      ctx.lineWidth = width + 1.2;
      ctx.lineCap = 'round';
      ctx.lineJoin = 'miter';
      ctx.beginPath();
      ctx.moveTo(pts[0][0] + 1.2, pts[0][1] + 0.8);
      for (let i = 1; i < pts.length; i++) ctx.lineTo(pts[i][0] + 1.2, pts[i][1] + 0.8);
      ctx.stroke();

      ctx.strokeStyle = '#10111a';
      ctx.lineWidth = width;
      ctx.beginPath();
      ctx.moveTo(pts[0][0], pts[0][1]);
      for (let i = 1; i < pts.length; i++) ctx.lineTo(pts[i][0], pts[i][1]);
      ctx.stroke();
    };
    drawCrack(
      [
        [cx - 24, 130],
        [cx - 10, 164],
        [cx + 6, 184],
        [cx - 4, 210],
        [cx + 5, 232],
        [cx - 2, 260],
      ],
      3.6,
    );
    drawCrack(
      [
        [cx + 6, 184],
        [cx + 26, 198],
        [cx + 42, 216],
        [cx + 56, 226],
      ],
      2.4,
    );
    drawCrack(
      [
        [cx - 4, 210],
        [cx - 24, 220],
        [cx - 44, 244],
        [cx - 58, 268],
      ],
      2.2,
    );
    drawCrack(
      [
        [cx + 26, 198],
        [cx + 34, 174],
        [cx + 46, 160],
      ],
      1.4,
    );
    drawCrack(
      [
        [cx - 24, 220],
        [cx - 32, 202],
        [cx - 46, 190],
      ],
      1.3,
    );
  } else if (marking === 'eyeRings') {
    // Fierce sweeping angular tribal eye-wing warpaint framing outer orbital corners + lower cheek talons
    for (const side of [-1, 1]) {
      drawTaperedRibbon(
        [
          [cx + side * 14, 226, 0.8],
          [cx + side * 34, 214, 4.8],
          [cx + side * 56, 204, 4.0],
          [cx + side * 72, 192, 0.4],
        ],
        markCss,
        'rgba(16,12,24,0.34)',
      );
      drawTaperedRibbon(
        [
          [cx + side * 20, 248, 0.7],
          [cx + side * 42, 252, 4.0],
          [cx + side * 62, 244, 2.6],
          [cx + side * 76, 234, 0.3],
        ],
        markCss,
        'rgba(16,12,24,0.3)',
      );
      drawTaperedRibbon(
        [
          [cx + side * 36, 254, 2.8],
          [cx + side * 40, 278, 1.8],
          [cx + side * 36, 298, 0.3],
        ],
        markCss,
      );
    }
  } else if (marking === 'foreheadSigil') {
    // Razor-crisp Espada geometric diamond forehead crest + nasal ridge war-line + brow wings
    ctx.beginPath();
    ctx.moveTo(cx, 138);
    ctx.lineTo(cx + 16, 174);
    ctx.lineTo(cx, 208);
    ctx.lineTo(cx - 16, 174);
    ctx.closePath();
    ctx.fillStyle = markCss;
    ctx.fill();
    ctx.strokeStyle = 'rgba(16,12,24,0.36)';
    ctx.lineWidth = 1.5;
    ctx.stroke();

    ctx.beginPath();
    ctx.moveTo(cx, 154);
    ctx.lineTo(cx + 6.5, 174);
    ctx.lineTo(cx, 193);
    ctx.lineTo(cx - 6.5, 174);
    ctx.closePath();
    ctx.fillStyle = boneCss;
    ctx.fill();

    drawTaperedRibbon(
      [
        [cx, 208, 3.0],
        [cx, 240, 2.0],
        [cx, 264, 0.4],
      ],
      markCss,
    );
    for (const side of [-1, 1]) {
      drawTaperedRibbon(
        [
          [cx + side * 14, 184, 1.5],
          [cx + side * 36, 192, 3.6],
          [cx + side * 56, 182, 0.4],
        ],
        markCss,
      );
      drawTaperedRibbon(
        [
          [cx + side * 22, 162, 1.2],
          [cx + side * 38, 154, 2.4],
          [cx + side * 50, 142, 0.3],
        ],
        markCss,
      );
    }
  } else if (marking === 'cheekTattoos') {
    // Triple razor-curved tribal warrior blade-slashes hugging both malar cheekbones
    for (const side of [-1, 1]) {
      for (let i = 0; i < 3; i++) {
        const yOff = i * 14;
        drawTaperedRibbon(
          [
            [cx + side * 20, 258 + yOff, 0.5],
            [cx + side * 42, 266 + yOff, 4.5 - i * 0.75],
            [cx + side * 62, 262 + yOff, 3.1 - i * 0.5],
            [cx + side * 76, 252 + yOff, 0.4],
          ],
          markCss,
          'rgba(16,12,24,0.3)',
        );
      }
    }
  }
  ctx.restore();

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.ClampToEdgeWrapping;
  tex.anisotropy = 4;
  tex.needsUpdate = true;

  if (maskFaceTexCache.size > 32) {
    const oldestKey = maskFaceTexCache.keys().next().value;
    if (oldestKey) {
      maskFaceTexCache.get(oldestKey)?.dispose();
      maskFaceTexCache.delete(oldestKey);
    }
  }
  maskFaceTexCache.set(key, tex);
  return tex;
}

export function createSculptedSkullGeometry(cfg: SkullSculptConfig): THREE.BufferGeometry {
  // phiStart = -PI/2 hides the UV seam dead-center at back (-Z) and places dead-center front (+Z) at u = 0.50!
  const geo = new THREE.SphereGeometry(0.42, 42, 34, -Math.PI / 2);
  const pos = geo.attributes.position;
  const colors = new Float32Array(pos.count * 3);

  const mode: SkullProfileMode = cfg.profileMode ?? 'humanoid';
  const browOverhang = cfg.browOverhang ?? 0.12;
  const cheekFlare = cfg.cheekFlare ?? 0.14;
  const snoutLength = cfg.snoutLength ?? 0.14;
  const jawWidth = cfg.jawWidth ?? 0.68;
  const crownCrest = cfg.crownCrest ?? 0.085;
  const eyeY = cfg.eyeY ?? 0.14;
  const eyeSpacing = cfg.eyeSpacing ?? 0.35;
  const eyeDepth = cfg.eyeDepth ?? 0.165;
  const flatFace = cfg.flatFace ?? 0.0;
  const crackSeed = cfg.crackSeed ?? 1.7;

  for (let i = 0; i < pos.count; i++) {
    const ux = pos.getX(i) / 0.42;
    const uy = pos.getY(i) / 0.42;
    const uz = pos.getZ(i) / 0.42;

    // Planar anime bone-mask chamfer (breaks bland spherical egg curvature into dramatic front/side light planes!)
    const frontMask = Math.max(0, uz);
    const absUx = Math.abs(ux);
    const sidePlaneK = Math.pow(Math.max(0, absUx - 0.42) / 0.58, 1.5);

    let x = ux * cfg.width * (1 - sidePlaneK * 0.082);
    let y = uy * cfg.height;
    let z = uz * cfg.depth;
    let ao = 0.99;

    // Crisp vertical plane break between front facial shield & lateral temple walls
    if (frontMask > 0.08) {
      const planeEdge = Math.exp(-Math.pow((absUx - 0.56) / 0.125, 2)) * frontMask;
      z += planeEdge * 0.030;
      ao -= Math.max(0, absUx - 0.56) * 0.18;
    }

    // Profile-specific fundamental skull architecture (6 radically distinct anime bone silhouettes!)
    if (mode === 'elongated') {
      // Ceremonial monolithic Menos/Hollow totem mask: chiseled bevels, tall swept crown, dramatic central keel
      const bevel = Math.pow(absUx, 1.85) * 0.18;
      z -= bevel * frontMask * cfg.depth;
      if (uy > 0) {
        x *= THREE.MathUtils.lerp(1.0, 0.66, Math.pow(uy, 1.2));
        y += Math.pow(uy, 1.35) * 0.14 * cfg.height;
      }
      // Sharp central forehead & nasal bone keel with flanking recessed temple flutes
      const keel = Math.exp(-Math.pow(absUx / 0.10, 2)) * frontMask;
      const flute = Math.exp(-Math.pow((absUx - 0.27) / 0.105, 2)) * Math.max(0, uy + 0.1) * frontMask;
      z += keel * 0.076 - flute * 0.042;
      ao -= flute * 0.38;
    } else if (mode === 'predator') {
      // Grimmjow-Adjuchas / viper-feline predator skull: broad angular canine muzzle, sleek low-slung swept cranium
      const muzzleMask =
        Math.pow(Math.max(0, uz - 0.14), 1.05) *
        Math.exp(-Math.pow((uy + 0.15) / 0.35, 2)) *
        Math.exp(-Math.pow(absUx / 0.56, 2));
      z += muzzleMask * snoutLength * 0.68;
      // Sleek planar dorsal muzzle bridge + slight predatory crown sweep
      if (uy > 0.16) {
        z -= (uy - 0.16) * 0.16;
        y -= Math.max(0, -uz) * 0.105;
      }
      // Crisp lateral canine maxilla ridge running under the eyes
      const maxRidge =
        Math.exp(-Math.pow((absUx - 0.34) / 0.14, 2)) *
        Math.exp(-Math.pow((uy + 0.12) / 0.17, 2)) *
        frontMask;
      z += maxRidge * 0.042;
    } else if (mode === 'avian') {
      // Narrow aerodynamic raptor cranium with razor dorsal keel & sleek forward brow visor
      x *= 0.85 - Math.max(0, uz) * 0.25;
      const keel = Math.exp(-Math.pow(absUx / 0.15, 2)) * Math.max(0, uy + 0.2);
      y += keel * 0.135;
      z += Math.max(0, uz) * (0.26 - Math.abs(uy + 0.08) * 0.2) * snoutLength;
    } else if (mode === 'insect') {
      // Faceted hexagonal mantis/kabuto carapace mask with razor angular brow visor & pointed chin
      const hexFacet = Math.cos(Math.atan2(uy, ux) * 6) * 0.058;
      x *= 1 + hexFacet;
      y *= 1 + hexFacet * 0.76;
      if (uy < 0) {
        x *= THREE.MathUtils.lerp(1.0, 0.38, Math.pow(-uy, 0.92));
      }
      if (uy > 0.08 && frontMask > 0.18) {
        const visor = Math.exp(-Math.pow((uy - 0.34) / 0.13, 2)) * frontMask;
        z += visor * 0.135;
        ao -= Math.exp(-Math.pow((uy - 0.22) / 0.075, 2)) * frontMask * 0.36;
      }
    } else if (mode === 'brute') {
      // Heavy sloped primate/oni/minotaur war-skull with protruding armored brow shelf & tall sagittal bone keel
      const browShelf = Math.exp(-Math.pow((uy - 0.32) / 0.125, 2)) * frontMask;
      z += browShelf * 0.168;
      x *= 1 + browShelf * 0.14;
      ao -= Math.exp(-Math.pow((uy - 0.21) / 0.075, 2)) * frontMask * 0.40;
      if (uy > 0.22) {
        const sag = Math.exp(-Math.pow(absUx / 0.14, 2)) * (uy - 0.22);
        y += sag * 0.26;
      }
    } else {
      // 'humanoid': Chiseled Bleach Hollowfication / Espada death-mask with sharp cheekbone planes & swept crown
      const foreheadCrest =
        Math.exp(-Math.pow(absUx / 0.15, 2)) *
        Math.exp(-Math.pow((uy - 0.46) / 0.26, 2)) *
        frontMask;
      z += foreheadCrest * 0.052;
      if (uy > 0.38) {
        y -= Math.pow((uy - 0.38) / 0.62, 1.35) * 0.135 * cfg.height;
        x *= 1 + Math.exp(-Math.pow((uy - 0.3) / 0.18, 2)) * 0.105;
      }
    }

    // Lower jawbone taper, forward maxilla dental arch projection & carved alveolar tooth-socket flutes
    if (uy < 0) {
      const lowerK = Math.min(1, -uy);
      x *= THREE.MathUtils.lerp(1.0, jawWidth, Math.pow(lowerK, 1.08));
      z += frontMask * snoutLength * 0.74 * Math.sin(lowerK * Math.PI * 0.85);
      // Carved alveolar tooth-root flutes along the upper maxilla dental arch
      if (uy > -0.52 && uy < -0.14 && frontMask > 0.28 && absUx < 0.66) {
        const alvEnv = Math.sin(((uy + 0.52) / 0.38) * Math.PI) * Math.pow(frontMask, 1.4);
        const fluteWave = Math.cos(ux * 28.0);
        z += fluteWave * alvEnv * 0.011;
        ao -= Math.max(0, -fluteWave) * alvEnv * 0.22;
      }
    }

    // Sagittal cranial bone crest along top midline
    if (uy > 0.2) {
      const crest = Math.exp(-Math.pow(absUx / 0.18, 2)) * Math.pow((uy - 0.2) / 0.8, 1.15);
      y += crest * crownCrest * 0.94;
      z += crest * crownCrest * 0.50 * frontMask;
    }

    // Dramatic angry V-angled monolithic Bleach supraorbital brow overhang + deep glabella rage crease
    let browHi = 0;
    if (frontMask > 0.1) {
      const browCenterY = eyeY + 0.235 - absUx * 0.145;
      const browBand =
        Math.exp(-Math.pow((uy - browCenterY) / 0.095, 2)) *
        Math.exp(-Math.pow((absUx - 0.35) / 0.43, 2)) *
        frontMask;
      z += browBand * browOverhang * 1.56;
      y += browBand * 0.028;
      browHi = browBand;
      // Crisp shadowed under-brow shelf casting menacing anime overhang straight over the eye sockets!
      const underBrow =
        Math.exp(-Math.pow((uy - (browCenterY - 0.105)) / 0.072, 2)) *
        Math.exp(-Math.pow((absUx - 0.34) / 0.43, 2)) *
        frontMask;
      ao -= underBrow * 0.60;
      // Deep vertical glabella rage furrow between the brows
      const glabella =
        Math.exp(-Math.pow(absUx / 0.088, 2)) *
        Math.exp(-Math.pow((uy - (eyeY + 0.15)) / 0.12, 2));
      z -= glabella * frontMask * 0.054;
      ao -= glabella * frontMask * 0.52;
    }

    // Deeply carved angular tilted orbital eye cavities sized to house the +45% larger sculpted eye sockets cleanly!
    if (frontMask > 0.16) {
      // Tilt orbital coordinates inward toward nasal bridge for menacing predatory scowl!
      const tilt = eyeSpacing > 0.05 ? 0.31 : 0.0;
      const lx = ux + eyeSpacing;
      const rx = ux - eyeSpacing;
      const dyBase = uy - eyeY;
      const dxL = (lx + dyBase * tilt) / (eyeSpacing > 0.05 ? 0.34 : 0.62);
      const dyL = (dyBase - lx * tilt * 0.65) / 0.22;
      const dxR = (rx - dyBase * tilt) / (eyeSpacing > 0.05 ? 0.34 : 0.62);
      const dyR = (dyBase + rx * tilt * 0.65) / 0.22;

      const rL = Math.hypot(dxL, dyL);
      const rR = Math.hypot(dxR, dyR);
      const minR = Math.min(rL, rR);
      const pit = Math.exp(-Math.pow(minR, 2.2)) * frontMask;
      // Subtle outer orbital ridge outside the enlarged eye socket footprint
      const rim = Math.exp(-Math.pow((minR - 1.32) / 0.24, 2)) * frontMask;
      z += rim * 0.018 - pit * eyeDepth * 1.45;
      ao -= pit * 0.78;
      ao += rim * 0.04;
    }

    // Sculpted anatomical zygomatic cheek arches + deep gaunt sub-malar cheek hollows (crisp planes, zero spiky fins!)
    const cheekFront = Math.min(0.9, Math.max(0, uz + 0.18));
    const cheekBand =
      Math.exp(-Math.pow((uy - (eyeY - 0.21)) / 0.17, 2)) *
      Math.exp(-Math.pow((absUx - 0.65) / 0.28, 2)) *
      cheekFront;
    x += Math.sign(ux) * cheekBand * cheekFlare * 0.48;
    z += cheekBand * cheekFlare * 0.30;
    ao += cheekBand * 0.04;

    const subCheek =
      Math.exp(-Math.pow((uy - (eyeY - 0.42)) / 0.17, 2)) *
      Math.exp(-Math.pow((absUx - 0.55) / 0.25, 2)) *
      Math.min(0.85, Math.max(0, uz + 0.18));
    x -= Math.sign(ux) * subCheek * cheekFlare * 0.35;
    z -= subCheek * cheekFlare * 0.14;
    ao -= subCheek * 0.52;

    // Temporal fossa depression behind the brow arch
    const temple =
      Math.exp(-Math.pow((uy - (eyeY + 0.22)) / 0.20, 2)) *
      Math.exp(-Math.pow((absUx - 0.78) / 0.16, 2));
    x -= Math.sign(ux) * temple * 0.058;
    ao -= temple * 0.40;

    // Sculpted angular nasal bridge, carved inverted-heart piriform nasal aperture & oral fang trench
    let bridgeHi = 0;
    if (frontMask > 0.28) {
      const bridge =
        Math.exp(-Math.pow(absUx / 0.088, 2)) *
        Math.exp(-Math.pow((uy - (eyeY - 0.07)) / 0.155, 2)) *
        frontMask;
      z += bridge * 0.078;
      bridgeHi = bridge;
      // Sharp flanking nasal bridge shadow grooves
      const bridgeShadow =
        Math.exp(-Math.pow((absUx - 0.142) / 0.056, 2)) *
        Math.exp(-Math.pow((uy - (eyeY - 0.09)) / 0.15, 2)) *
        frontMask;
      ao -= bridgeShadow * 0.32;

      const nostrilY = eyeY - 0.3;
      const nostril =
        Math.exp(-Math.pow((absUx - 0.068) / 0.060, 2)) *
        Math.exp(-Math.pow((uy - nostrilY) / 0.088, 2)) *
        frontMask;
      const septum =
        Math.exp(-Math.pow(absUx / 0.022, 2)) *
        Math.exp(-Math.pow((uy - nostrilY) / 0.075, 2)) *
        frontMask;
      z -= nostril * 0.112 - septum * 0.036;
      ao -= nostril * 0.72 - septum * 0.16;

      const mouthTrench =
        Math.exp(-Math.pow((uy + 0.44) / 0.2, 2)) *
        Math.exp(-Math.pow(absUx / 0.6, 2)) *
        Math.pow(frontMask, 1.2);
      z -= mouthTrench * 0.132;
      ao -= mouthTrench * 0.52;
    }

    // Physical 3D asymmetric bone fracture fissures & cranial suture lines across brow/cheek!
    if (frontMask > 0.22) {
      const crackLine1 = (ux - 0.14 * Math.sin(uy * 5.6 + crackSeed)) - (uy - 0.26) * 0.42;
      const crack1 =
        Math.exp(-Math.pow(crackLine1 / 0.024, 2)) *
        Math.exp(-Math.pow((uy - 0.25) / 0.34, 2)) *
        frontMask;
      const crackLine2 = (ux + 0.28 + 0.1 * Math.cos(uy * 6.4 - crackSeed)) + (uy + 0.08) * 0.55;
      const crack2 =
        Math.exp(-Math.pow(crackLine2 / 0.022, 2)) *
        Math.exp(-Math.pow((uy + 0.12) / 0.24, 2)) *
        frontMask;
      const crackTotal = Math.min(1, crack1 + crack2 * 0.75);
      z -= crackTotal * 0.030;
      ao -= crackTotal * 0.52;
    }

    // Sculpted bone-armor edge lip with subtle scalloped notches where the mask fuses into cranium flesh!
    const edgeLip = Math.exp(-Math.pow((uz + 0.06) / 0.11, 2));
    const edgeScallop = 1 + 0.32 * Math.sin(uy * 11 + crackSeed);
    x += Math.sign(ux) * edgeLip * 0.022 * edgeScallop;
    y += Math.sign(uy) * edgeLip * 0.015;
    if (uz < -0.14) {
      ao *= 0.70;
    }

    // Optional front mask flattening for slab/shield mask archetypes
    if (flatFace > 0 && uz > 0.26) {
      const flatAmt = (uz - 0.26) * flatFace;
      z -= flatAmt * cfg.depth * 0.46;
    }

    pos.setXYZ(i, x, y, z);
    const c = THREE.MathUtils.clamp(ao, 0.24, 1.05);
    // Warm-to-cool anime bone color-temperature modeling: warm ivory on brow/cheek/bridge crests, cool slate in cavities
    const ridgeWarmth = Math.min(1, (browHi + cheekBand + bridgeHi) * 0.75);
    const cavityCool = Math.max(0, 0.88 - c);
    colors[i * 3] = THREE.MathUtils.clamp(c * (1.0 + ridgeWarmth * 0.03 - cavityCool * 0.08), 0.20, 1.06);
    colors[i * 3 + 1] = THREE.MathUtils.clamp(c * (1.0 + ridgeWarmth * 0.02 - cavityCool * 0.04), 0.20, 1.05);
    colors[i * 3 + 2] = THREE.MathUtils.clamp(c * (1.0 - ridgeWarmth * 0.01 + cavityCool * 0.09), 0.22, 1.06);
  }

  geo.setAttribute('color', new THREE.BufferAttribute(colors, 3));
  pos.needsUpdate = true;
  geo.computeVertexNormals();
  return geo;
}

/**
 * Sculpts a razor-chiseled, blade-faceted Hollow predator fang tooth tapering cleanly from
 * a dark obsidian-tinted alveolar root collar through a diamond-edged enamel crown with
 * twin longitudinal blood-flutes to a recurved needle-sharp tip.
 */
export function createSculptedToothGeometry(
  baseRadius: number,
  height: number,
  curveBack = 0.014,
): THREE.BufferGeometry {
  const segs = 8;
  const rings: SculptRingSample[] = [];
  const right = new THREE.Vector3(1, 0, 0);
  const forward = new THREE.Vector3(0, 0, 1);

  for (let i = 0; i <= segs; i++) {
    const t = i / segs; // 0 = recessed alveolar gum root, 1 = razor enamel fang tip
    const y = -t * height;
    // Authentic predatory saber-recurve: swells slightly forward out of the gum then hooks back!
    const zCurve = Math.sin(t * Math.PI * 0.72) * curveBack * 1.15 - Math.pow(t, 2.15) * curveBack * 1.85;
    const rootCollar = t < 0.2 ? Math.sin((t / 0.2) * Math.PI) * 0.16 : 0;
    const crownProfile = Math.pow(1 - t, 0.92);
    const wScale = THREE.MathUtils.lerp(0.055, 1.12, crownProfile) + rootCollar;
    const dScale = THREE.MathUtils.lerp(0.045, 0.78, Math.pow(1 - t, 0.88)) + rootCollar * 0.65;

    rings.push({
      center: new THREE.Vector3(0, y, zCurve),
      right,
      forward,
      profile: (theta: number) => {
        const c = Math.cos(theta);
        const s = Math.sin(theta);
        // Razor knife-edged mesial/distal carinae (sharp lateral cutting blades!) + prominent front labial crest + lingual flutes
        const lateralCarina = Math.pow(Math.abs(c), 3.4) * 0.22 * (1 - t * 0.25);
        const labialCrest = Math.pow(Math.max(0, s), 2.4) * 0.34;
        const bloodFlute = Math.exp(-Math.pow((Math.abs(c) - 0.58) / 0.20, 2)) * 0.11 * (1 - t * 0.45);
        const rx = c * baseRadius * (wScale + lateralCarina - bloodFlute);
        const rz = s * baseRadius * (dScale + labialCrest * dScale - bloodFlute * 0.5);
        // High-contrast alveolar gum-root shadow transitioning cleanly to gleaming bone-ivory enamel tip!
        const rootZone = Math.exp(-Math.pow(t / 0.22, 2));
        const edgeBright = Math.pow(Math.abs(c), 2) * 0.08 + Math.max(0, s) * 0.06;
        const ao = THREE.MathUtils.clamp(
          THREE.MathUtils.lerp(0.46, 1.09, Math.pow(t, 0.58)) - bloodFlute * 1.4 + edgeBright,
          0.38,
          1.12,
        );
        const tint: [number, number, number] = [
          THREE.MathUtils.lerp(1.05, 0.78, rootZone),
          THREE.MathUtils.lerp(1.04, 0.76, rootZone),
          THREE.MathUtils.lerp(0.99, 0.86, rootZone),
        ];
        return { rx, rz, ao, tint };
      },
    });
  }

  return createSculptedLoftGeometry(rings, 10, true, true);
}

/**
 * Sculpts an anatomical, faceted Bleach Hollow lower bone mandible jawbone with angular
 * jaw corners (gonion), sculpted chin ridge, and dark inner-mouth shading (replaces round tube!).
 */
export function createSculptedMandibleGeometry(
  width: number,
  height: number,
  zFront: number,
  yCenter: number,
  arcDepth: number,
  jawOpen = 0.03,
  splitChin = false,
): THREE.BufferGeometry {
  const segs = 18;
  const rings: SculptRingSample[] = [];
  const curvePts: THREE.Vector3[] = [];
  const chinY = yCenter - height * 0.58 - jawOpen;

  for (let i = 0; i <= segs; i++) {
    const u = i / segs;
    const t = u - 0.5; // -0.5..0.5
    const absT = Math.abs(t) * 2; // 0 = center chin, 1 = jaw hinge corner
    const x = t * width * 1.2;
    // Angular jaw hinge rises cleanly toward zygomatic temples!
    const y = THREE.MathUtils.lerp(chinY, yCenter + 0.06, Math.pow(absT, 1.75));
    const z = THREE.MathUtils.lerp(zFront + 0.038, zFront - arcDepth - 0.11, Math.pow(absT, 1.45));
    curvePts.push(new THREE.Vector3(x, y, z));
  }

  const curve = new THREE.CatmullRomCurve3(curvePts);
  const upRef = new THREE.Vector3(0, 1, 0);

  for (let i = 0; i <= segs; i++) {
    const u = i / segs;
    const absT = Math.abs(u - 0.5) * 2;
    const center = curve.getPointAt(u);
    const tan = curve.getTangentAt(u);
    // Right-handed frame where (right x forward) === +tan for strictly outward normals:
    // outward points forward (+Z) away from skull; localUp points upward (+Y); localUp x outward = +tan!
    const outward = new THREE.Vector3().crossVectors(tan, upRef).normalize();
    if (outward.z < 0 && absT < 0.75) outward.negate();
    const localUp = new THREE.Vector3().crossVectors(outward, tan).normalize();

    // Sculpted thicker chin & angular gonion corners; subtle notch at center if splitChin!
    const chinPinch = splitChin
      ? 1 - Math.exp(-Math.pow(absT / 0.16, 2)) * 0.55
      : 1 + Math.exp(-Math.pow(absT / 0.26, 2)) * 0.24;
    const cornerFlare = Math.exp(-Math.pow((absT - 0.74) / 0.19, 2)) * 0.26;
    const alvWave = absT < 0.82 ? Math.cos(u * Math.PI * 18) * 0.08 : 0;
    const halfThick = (0.046 + cornerFlare * 0.044) * chinPinch;
    const halfTall = (0.075 + cornerFlare * 0.060) * chinPinch * (1 - absT * 0.16);

    rings.push({
      center,
      right: localUp,
      forward: outward,
      profile: (theta: number) => {
        const c = Math.cos(theta); // +1 = upper gumline, -1 = lower chin edge
        const s = Math.sin(theta); // +1 = outer front chin plane, -1 = inner mouth wall
        // Chiseled bone jaw cross-section: flat front chin plane, crisp bottom jaw edge, alveolar flutes & recessed inner wall
        const sq = Math.pow(Math.pow(Math.abs(c), 2.7) + Math.pow(Math.abs(s), 2.7), -1 / 2.7);
        const chinKeel = Math.max(0, s) * Math.max(0, -c) * 0.30;
        const gumFlute = c > 0.25 && s > 0 ? alvWave * 0.12 : 0;
        const rx = c * sq * halfTall;
        const rz = s * sq * halfThick * (1 + chinKeel + gumFlute);
        const ao =
          s < 0
            ? 0.52
            : 0.86 + Math.max(0, c) * 0.14 - Math.max(0, -c) * 0.20 - Math.max(0, -gumFlute) * 0.8;
        return { rx, rz, ao };
      },
    });
  }

  return createSculptedLoftGeometry(rings, 10, true, true);
}

/**
 * Sculpts a fierce, angular 3D beveled bone orbital brow-hood framing a recessed Hollow eye socket
 * so glowing eyes burn deep inside chiseled skeletal bone rather than sitting on the surface.
 */
export function createSculptedEyeFrameGeometry(
  sx: number,
  sy: number,
  _mirrorX = false,
): THREE.BufferGeometry {
  const segs = 14;
  const rings: SculptRingSample[] = [];
  const rxSpan = 0.092 * sx;
  const rySpan = 0.072 * sy;
  const curvePts: THREE.Vector3[] = [];

  for (let i = 0; i <= segs; i++) {
    const u = i / segs; // Always sweeps left (-rxSpan) to right (+rxSpan) so winding stays strictly outward!
    const a = u * Math.PI;
    const edgeK = Math.abs(u - 0.5) * 2;
    const x = -Math.cos(a) * rxSpan;
    const y = Math.sin(a) * rySpan;
    const z = Math.sin(a) * 0.022 - Math.pow(edgeK, 1.8) * 0.032;
    curvePts.push(new THREE.Vector3(x, y, z));
  }

  const curve = new THREE.CatmullRomCurve3(curvePts);
  const zFwd = new THREE.Vector3(0, 0, 1);

  for (let i = 0; i <= segs; i++) {
    const u = i / segs;
    const center = curve.getPointAt(u);
    const tan = curve.getTangentAt(u);
    // Right-handed frame: radialOut = zFwd x tan points outward/upward away from eye void; radialOut x zFwd = +tan!
    const radialOut = new THREE.Vector3().crossVectors(zFwd, tan).normalize();
    const thickness = THREE.MathUtils.lerp(0.005, 0.022, Math.sin(u * Math.PI));

    rings.push({
      center,
      right: radialOut,
      forward: zFwd,
      profile: (theta: number) => {
        const c = Math.cos(theta);
        const s = Math.sin(theta);
        const rx = c * thickness * 0.88;
        const rz = s * thickness * 1.28;
        // Dark shadowed underside overhanging the eye void, bright beveled upper bone edge!
        const ao = c < 0 ? 0.48 : 0.94 + Math.max(0, s) * 0.08;
        return { rx, rz, ao };
      },
    });
  }

  return createSculptedLoftGeometry(rings, 8, true, true);
}

/**
 * Shared angular Bleach predator eye aperture contour evaluated at angle `ang` in [0, 2*PI].
 * Produces a sharp inner medial tear-duct pinch, angry hooded upper brow cut, and swept outer
 * temporal wing for paired eyes, plus symmetric cyclops visor and tall vertical obelisk slit profiles.
 */
function evalHollowEyeContour(
  ang: number,
  rx: number,
  ry: number,
  side: -1 | 0 | 1,
): { x: number; y: number } {
  const ca = Math.cos(ang);
  const sa = Math.sin(ang);
  const isVerticalSlit = ry > rx * 1.4;

  if (isVerticalSlit) {
    // Tall monolithic Menos/obelisk vertical diamond-cathedral eye slit with razor top/bottom points
    const pinch = Math.pow(Math.max(0, 1 - sa * sa), 0.72);
    const x = ca * rx * (0.36 + 0.64 * pinch);
    const y = sa * ry * (1.04 + 0.08 * Math.pow(Math.abs(sa), 2.0));
    return { x, y };
  }

  if (side === 0) {
    // Menacing symmetric cyclops visor: razor left/right points with heavy central brow dip
    const cornerPinch = Math.pow(Math.max(0, 1 - ca * ca), 0.68);
    const browScowl = sa > 0 ? Math.exp(-Math.pow(ca / 0.42, 2)) * 0.22 * sa : 0;
    const x = ca * rx * (1.05 + 0.06 * Math.abs(ca));
    const y = sa * ry * (0.34 + 0.66 * cornerPinch) - browScowl * ry;
    return { x, y };
  }

  // Paired predator Hollow eye:
  // `outCoord > 0` points laterally toward the outer temple; `outCoord < 0` points medially toward the nose bridge.
  const outCoord = ca * side;
  const isUpper = sa >= 0;
  // Bold angular almond envelope pinching crisply at both inner tear-duct & outer wing tips
  const tipEnvelope = Math.pow(Math.max(0, 1 - ca * ca), 0.60);
  const upperFlat = isUpper ? 0.94 - 0.12 * Math.max(0, -outCoord) : 1.08;
  // Fierce medial tear-duct downward hook + swept outer temporal wing lift!
  const medialHook = Math.pow(Math.max(0, -outCoord), 1.65) * -0.20 * ry;
  const outerWing = Math.pow(Math.max(0, outCoord), 1.75) * 0.16 * ry;
  // Subtle straight angry brow cut along the top margin
  const angryBrowCut = isUpper ? -Math.exp(-Math.pow((outCoord + 0.15) / 0.55, 2)) * 0.10 * sa * ry : 0;

  const x = ca * rx * (1.0 + Math.pow(Math.abs(ca), 2.4) * 0.08);
  const y = sa * ry * (0.32 + 0.68 * tipEnvelope) * upperFlat + medialHook + outerWing + angryBrowCut;
  return { x, y };
}

/**
 * Sculpts a watertight, deeply carved angular Bleach bone orbital socket bezel framing each Hollow eye.
 * Features an overhanging angry supraorbital upper brow lip, dark sunken inner orbital throat AO,
 * sharp tear-duct & temporal corners, and skull-hugging rear curvature.
 */
export function createSculptedHollowEyeSocketGeometry(
  rx: number,
  ry: number,
  side: -1 | 0 | 1,
): THREE.BufferGeometry {
  const uSegs = 36;
  const vSegs = 14;
  const isVerticalSlit = ry > rx * 1.4;
  const baseSpan = Math.max(rx, ry, 0.04);
  const curveX = isVerticalSlit ? 0.12 : side === 0 ? 0.24 : 0.24;
  const curveY = isVerticalSlit ? 0.14 : 0.11;

  const positions: number[] = [];
  const uvs: number[] = [];
  const colors: number[] = [];
  const indices: number[] = [];

  for (let v = 0; v <= vSegs; v++) {
    const vf = v / vSegs;
    const phi = vf * Math.PI * 2;
    const cPhi = Math.cos(phi); // +1 = outer feathered bone margin, -1 = deep inner shadowed orbital throat
    const sPhi = Math.sin(phi); // +1 = chiseled forward bone rim crest, -1 = recessed skull-anchoring back skirt

    for (let u = 0; u <= uSegs; u++) {
      const uf = u / uSegs;
      const ang = uf * Math.PI * 2;
      const ca = Math.cos(ang);
      const sa = Math.sin(ang);
      const base = evalHollowEyeContour(ang, rx, ry, side);

      // Smooth cusp-free outward normal: preserves full vertical rim thickness near the tips & extends cleanly past the corners
      const nxRaw = ca * (isVerticalSlit ? 1.35 : 0.72);
      const nyRaw = sa * (isVerticalSlit ? 0.72 : 1.35);
      const nLen = Math.hypot(nxRaw, nyRaw) || 1e-4;
      const dirX = nxRaw / nLen;
      const dirY = nyRaw / nLen;

      // Upper brow gets a heavier, fiercer overhanging orbital ridge; lower rim stays taut & sleek
      const upperWeight = isVerticalSlit ? 0.32 : Math.max(0, sa);
      const cornerTaper = isVerticalSlit
        ? 0.62 + 0.38 * Math.abs(ca)
        : 0.64 + 0.36 * Math.sqrt(Math.max(0, 1 - ca * ca * 0.72));

      const rimOuter = (0.017 + upperWeight * 0.012) * cornerTaper;
      const rimInner = 0.010 * cornerTaper;
      const radialShift = cPhi >= 0 ? cPhi * rimOuter : cPhi * rimInner;

      const x = base.x + dirX * radialShift;
      const y = base.y + dirY * radialShift;

      // Sculpted forward bevel with dramatic upper-brow overhang & deep skull-anchoring rear skirt
      const frontPeak = (0.018 + upperWeight * 0.016) * (0.72 + 0.28 * cornerTaper);
      const frontLift = sPhi >= 0 ? Math.pow(sPhi, 0.84) * frontPeak : sPhi * 0.032;
      const outerFeather = Math.pow(Math.max(0, cPhi), 1.35) * 0.020;
      const innerPlunge = Math.pow(Math.max(0, -cPhi), 1.1) * 0.017;

      const nx = x / baseSpan;
      const ny = y / baseSpan;
      const skullCurve = (curveX * nx * nx + curveY * ny * ny) * baseSpan * 0.62;
      const z = 0.012 + frontLift - outerFeather - innerPlunge - skullCurve;

      // Deep velvety pitch-black inner orbital socket throat -> smoothly blended bone rim crest!
      const innerShadow = Math.pow(Math.max(0, -cPhi), 0.72);
      const underBrowShadow = upperWeight * Math.max(0, -cPhi) * 0.28;
      const outerBlend = Math.pow(Math.max(0, cPhi), 0.85);
      const crestHighlight = Math.max(0, sPhi) * (1.0 - Math.abs(cPhi) * 0.55);
      const ao = THREE.MathUtils.clamp(
        0.78 + crestHighlight * 0.22 + outerBlend * 0.14 - innerShadow * 0.78 - underBrowShadow - Math.max(0, -sPhi) * 0.34,
        0.04,
        1.04,
      );

      // Pitch-cool obsidian shadow inside the socket, clean ivory bone on the outer feathered edge
      const rCol = THREE.MathUtils.clamp(ao * (0.99 - innerShadow * 0.28 + crestHighlight * 0.03), 0.03, 1.0);
      const gCol = THREE.MathUtils.clamp(ao * (0.98 - innerShadow * 0.28 + crestHighlight * 0.03), 0.03, 1.0);
      const bCol = THREE.MathUtils.clamp(ao * (0.98 - innerShadow * 0.14 + crestHighlight * 0.02), 0.05, 1.0);

      positions.push(x, y, z);
      uvs.push(uf, vf);
      colors.push(rCol, gCol, bCol);
    }
  }

  const stride = uSegs + 1;
  for (let v = 0; v < vSegs; v++) {
    for (let u = 0; u < uSegs; u++) {
      const a = v * stride + u;
      const b = v * stride + (u + 1);
      const c = (v + 1) * stride + (u + 1);
      const d = (v + 1) * stride + u;
      indices.push(a, b, d, b, c, d);
    }
  }

  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  geo.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
  geo.setAttribute('color', new THREE.Float32BufferAttribute(colors, 3));
  geo.setIndex(indices);
  geo.computeVertexNormals();
  return geo;
}

/**
 * Sculpts a watertight, glossy convex domed almond cornea lens seated recessed inside the carved
 * Bleach bone orbital socket. Encodes normalized aperture coordinates, aspect ratio, and L/R side
 * in `aEyeCoord` (`vec4`) to drive the 3D parallax Hollow iris & catchlight shader.
 */
export function createSculptedHollowEyeballGeometry(
  rx: number,
  ry: number,
  side: -1 | 0 | 1,
): THREE.BufferGeometry {
  const uSegs = 36;
  const rSegs = 7;
  const isVerticalSlit = ry > rx * 1.4;
  const aspect = rx / Math.max(ry, 1e-4);
  const baseSpan = Math.max(rx, ry, 0.04);
  const curveX = isVerticalSlit ? 0.12 : side === 0 ? 0.24 : 0.24;
  const curveY = isVerticalSlit ? 0.14 : 0.11;
  const domeHeight = Math.min(0.030, Math.min(rx, ry) * 0.36);
  const backThickness = 0.030;

  const positions: number[] = [];
  const uvs: number[] = [];
  const colors: number[] = [];
  const eyeCoords: number[] = [];
  const indices: number[] = [];

  const pushVertex = (x: number, y: number, z: number, nx: number, ny: number, shade: number) => {
    positions.push(x, y, z);
    uvs.push(nx * 0.5 + 0.5, ny * 0.5 + 0.5);
    colors.push(shade, shade, shade);
    eyeCoords.push(nx, ny, aspect, side);
  };

  const evalFrontZ = (x: number, y: number, rNorm: number) => {
    const sx = x / baseSpan;
    const sy = y / baseSpan;
    const skullCurve = (curveX * sx * sx + curveY * sy * sy) * baseSpan * 0.60;
    // Smooth glossy convex corneal dome seated snugly inside the orbital socket overhang
    const dome = domeHeight * Math.pow(Math.max(0, 1.0 - rNorm * rNorm), 0.72);
    return 0.009 + dome - skullCurve;
  };

  // Front center vertex (index 0)
  pushVertex(0, 0, evalFrontZ(0, 0, 0), 0, 0, 1.0);

  const frontRingStart = (rIdx: number) => 1 + (rIdx - 1) * uSegs;
  for (let r = 1; r <= rSegs; r++) {
    const rNorm = r / rSegs;
    for (let u = 0; u < uSegs; u++) {
      const ang = (u / uSegs) * Math.PI * 2;
      const contour = evalHollowEyeContour(ang, rx * 1.01, ry * 1.01, side);
      const x = contour.x * rNorm;
      const y = contour.y * rNorm;
      const z = evalFrontZ(x, y, rNorm);
      const nx = x / Math.max(rx, 1e-4);
      const ny = y / Math.max(ry, 1e-4);
      pushVertex(x, y, z, nx, ny, 1.0 - rNorm * 0.25);
    }
  }

  // Front center fan (strictly +Z outward winding)
  const r1Start = frontRingStart(1);
  for (let u = 0; u < uSegs; u++) {
    const next = (u + 1) % uSegs;
    indices.push(0, r1Start + u, r1Start + next);
  }

  // Front concentric quads
  for (let r = 1; r < rSegs; r++) {
    const inner = frontRingStart(r);
    const outer = frontRingStart(r + 1);
    for (let u = 0; u < uSegs; u++) {
      const next = (u + 1) % uSegs;
      indices.push(inner + u, outer + u, outer + next, inner + u, outer + next, inner + next);
    }
  }

  // Closed back cap ring + center for watertight strictly positive signed volume
  const backRingStart = 1 + rSegs * uSegs;
  for (let u = 0; u < uSegs; u++) {
    const ang = (u / uSegs) * Math.PI * 2;
    const contour = evalHollowEyeContour(ang, rx * 0.96, ry * 0.96, side);
    const x = contour.x;
    const y = contour.y;
    const z = evalFrontZ(x, y, 1.0) - backThickness;
    pushVertex(x, y, z, x / Math.max(rx, 1e-4), y / Math.max(ry, 1e-4), 0.12);
  }

  const backCenterIdx = backRingStart + uSegs;
  pushVertex(0, 0, evalFrontZ(0, 0, 0) - backThickness - 0.008, 0, 0, 0.08);

  // Stitch outer front rim to outer back rim (outward radial winding)
  const outerFront = frontRingStart(rSegs);
  for (let u = 0; u < uSegs; u++) {
    const next = (u + 1) % uSegs;
    indices.push(
      outerFront + u,
      backRingStart + u,
      backRingStart + next,
      outerFront + u,
      backRingStart + next,
      outerFront + next,
    );
  }

  // Back center fan (strictly -Z outward winding)
  for (let u = 0; u < uSegs; u++) {
    const next = (u + 1) % uSegs;
    indices.push(backCenterIdx, backRingStart + next, backRingStart + u);
  }

  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  geo.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
  geo.setAttribute('color', new THREE.Float32BufferAttribute(colors, 3));
  geo.setAttribute('aEyeCoord', new THREE.Float32BufferAttribute(eyeCoords, 4));
  geo.setIndex(indices);
  geo.computeVertexNormals();
  return geo;
}


/**
 * Sculpts a razor-sharp, laterally compressed Bleach predatory sickle-claw / raptor talon
 * featuring a flared dark keratin cuticle hood, broad beveled dorsal ridge, deep twin lateral
 * blood-fullers, and a pinched razor-thin concave inner cutting edge (replaces round cone claws!).
 */
export function createSculptedClawGeometry(
  length: number,
  baseRadius: number,
  curl = 0.42,
): THREE.BufferGeometry {
  // True hooked predatory sickle-claw arc: drives out from the finger knuckle, arches forward, then hooks sharply inward!
  const pts = [
    new THREE.Vector3(0, 0, 0),
    new THREE.Vector3(0, -length * 0.34, length * curl * 0.48),
    new THREE.Vector3(0, -length * 0.72, length * curl * 0.54),
    new THREE.Vector3(0, -length * 0.98, length * curl * 0.08),
  ];
  const curve = new THREE.CatmullRomCurve3(pts);
  const tSegs = 12;
  const rSegs = 10;
  const rings: SculptRingSample[] = [];
  const sideAxis = new THREE.Vector3(1, 0, 0);

  for (let i = 0; i <= tSegs; i++) {
    const t = i / tSegs;
    const center = curve.getPointAt(t);
    const tan = curve.getTangentAt(t).normalize();
    // Construct twist-free anatomical blade frame:
    // right = +X (claw width), forward = dorsal-ventral chord (forward = dorsal +Z, -forward = inner razor edge)
    const forward = new THREE.Vector3().crossVectors(tan, sideAxis).normalize();
    // Ensure right x forward = +tan for strictly outward winding!
    const right = new THREE.Vector3().crossVectors(forward, tan).normalize();

    const cuticleHood = Math.exp(-Math.pow((t - 0.08) / 0.11, 2)) * 0.34;
    const growthBand = Math.sin(t * Math.PI * 6) * 0.045 * (1 - t * 0.7);
    const depthProfile = THREE.MathUtils.lerp(1.52 + cuticleHood, 0.055, Math.pow(t, 1.04));
    const widthProfile = THREE.MathUtils.lerp(0.68 + cuticleHood * 0.55, 0.032, Math.pow(t, 1.12));

    rings.push({
      center,
      right,
      forward,
      profile: (theta: number) => {
        const c = Math.cos(theta); // left/right flank
        const s = Math.sin(theta); // +1 = thick dorsal spine, -1 = razor inner sickle cutting edge
        const isInnerEdge = s < 0;
        // Asymmetric teardrop/blade cross-section: thick flat-beveled dorsal spine, pinched razor inner edge!
        const edgePinch = isInnerEdge ? THREE.MathUtils.lerp(1.0, 0.16, Math.pow(-s, 1.15)) : 1.0;
        const dorsalKeel = !isInnerEdge ? Math.pow(s, 3.0) * 0.24 : 0;
        const innerRazor = isInnerEdge ? Math.pow(-s, 2.2) * 0.28 : 0;
        // Carved longitudinal blood-fuller groove running down both sides of the claw
        const fuller = Math.exp(-Math.pow((s + 0.18) / 0.24, 2)) * Math.abs(c) * 0.22 * (1 - t * 0.45);
        const rx = c * baseRadius * widthProfile * edgePinch * (1 + growthBand - fuller);
        const rz = s * baseRadius * depthProfile * (1 + dorsalKeel + innerRazor + growthBand * 0.5);
        // Dark chitinous cuticle root + shadowed fuller grooves -> gleaming razor ivory edge & needle tip!
        const rootDark = Math.exp(-Math.pow(t / 0.24, 2));
        const edgeGleam = isInnerEdge ? Math.pow(-s, 1.8) * 0.14 : Math.pow(s, 2.4) * 0.06;
        const ao = THREE.MathUtils.clamp(
          0.88 + t * 0.18 - rootDark * 0.34 - fuller * 1.15 + edgeGleam,
          0.36,
          1.12,
        );
        const tint: [number, number, number] = [
          THREE.MathUtils.clamp(1.03 - rootDark * 0.22 - fuller * 0.25 + edgeGleam * 0.35, 0.65, 1.12),
          THREE.MathUtils.clamp(1.02 - rootDark * 0.24 - fuller * 0.22 + edgeGleam * 0.28, 0.64, 1.10),
          THREE.MathUtils.clamp(0.98 - rootDark * 0.08 + fuller * 0.18 - edgeGleam * 0.22, 0.72, 1.12),
        ];
        return { rx, rz, ao, tint };
      },
    });
  }

  return createSculptedLoftGeometry(rings, rSegs, true, true);
}

/**
 * Sculpts a flat-forged, diamond-beveled, fuller-grooved Bleach Hollow bone weapon blade
 * along any 3D spline (for mantis bone scythes, serrated katar swords, mandible pincers,
 * guillotine tail blades, mace axe-flanges, and barbed harpoons — replaces round horn tubes!).
 */
export function createSculptedWeaponBladeGeometry(
  points: THREE.Vector3[],
  bladeWidth: number,
  bladeThickness: number,
  options: {
    tubularSegments?: number;
    radialSegments?: number;
    doubleEdged?: boolean;
    serrations?: number;
    serrationDepth?: number;
    bellyBoost?: number;
    tipScale?: number;
    edgeAxisHint?: THREE.Vector3;
  } = {},
): THREE.BufferGeometry {
  const curve = new THREE.CatmullRomCurve3(points);
  const tSegs = options.tubularSegments ?? 18;
  const rSegs = options.radialSegments ?? 12;
  const doubleEdged = options.doubleEdged ?? false;
  const serrations = options.serrations ?? 0;
  const serrationDepth = options.serrationDepth ?? 0.24;
  const bellyBoost = options.bellyBoost ?? 0.26;
  const tipScale = options.tipScale ?? 0.035;

  // Build twist-free parallel-transport frame aligned cleanly to the blade chord plane!
  const chordDir = points[points.length - 1].clone().sub(points[0]).normalize();
  const edgeHint = (options.edgeAxisHint ?? new THREE.Vector3(0, 0, 1)).clone().normalize();
  // Choose a stable flat-normal perpendicular to both chordDir and edgeHint
  let flatNormal = new THREE.Vector3().crossVectors(chordDir, edgeHint);
  if (flatNormal.lengthSq() < 1e-4) {
    flatNormal = new THREE.Vector3().crossVectors(chordDir, new THREE.Vector3(1, 0, 0));
  }
  if (flatNormal.lengthSq() < 1e-4) {
    flatNormal = new THREE.Vector3(1, 0, 0);
  }
  flatNormal.normalize();

  const rings: SculptRingSample[] = [];
  for (let i = 0; i <= tSegs; i++) {
    const t = i / tSegs;
    const center = curve.getPointAt(t);
    const tan = curve.getTangentAt(t).normalize();

    // Project flatNormal orthogonal to current tangent so the blade never twists unpredictably
    let right = flatNormal.clone().addScaledVector(tan, -flatNormal.dot(tan));
    if (right.lengthSq() < 1e-4) {
      right = new THREE.Vector3(1, 0, 0).cross(tan);
      if (right.lengthSq() < 1e-4) right.set(0, 1, 0).cross(tan);
    }
    right.normalize();
    // Ensure right x forward = +tan for strictly outward signed volume!
    const forward = new THREE.Vector3().crossVectors(tan, right).normalize();
    // Re-orient forward to align consistently with edgeHint
    if (i === 0 && forward.dot(edgeHint) < 0) {
      flatNormal.negate();
      right.negate();
      forward.negate();
    }

    // Sweeping anime weapon silhouette: flared reinforced heel -> broad lethal mid-belly -> needle-sharp tip
    const heelFlare = Math.exp(-Math.pow(t / 0.14, 2)) * 0.22;
    const belly = Math.sin(Math.pow(t, 0.78) * Math.PI) * bellyBoost;
    const taperW = THREE.MathUtils.lerp(1.0 + heelFlare, tipScale, Math.pow(t, 1.38)) + belly * (1 - t * 0.55);
    const taperT = THREE.MathUtils.lerp(1.0 + heelFlare * 0.7, tipScale * 0.75, Math.pow(t, 1.24));

    // Optional vicious sawtooth serrations along the cutting edge (t in 0.16..0.88)
    let serrateWave = 0;
    if (serrations > 0 && t > 0.14 && t < 0.90) {
      const localU = (t - 0.14) / 0.76;
      const sawPhase = (localU * serrations) % 1;
      // Asymmetric shark-tooth serration profile (steep forward ramp, sharp rear notch!)
      serrateWave = (sawPhase < 0.72 ? sawPhase / 0.72 : (1 - sawPhase) / 0.28) * serrationDepth * Math.sin(localU * Math.PI);
    }

    const halfW = Math.max(0.003, bladeWidth * 0.5 * taperW);
    const halfT = Math.max(0.0025, bladeThickness * 0.5 * taperT);

    rings.push({
      center,
      right,
      forward,
      profile: (theta: number) => {
        const c = Math.cos(theta); // blade thickness axis (left/right broad flats)
        const s = Math.sin(theta); // blade width axis (+1 = razor cutting edge, -1 = armored spine or 2nd edge)
        const cuttingMask = doubleEdged ? Math.abs(s) : Math.max(0, s);
        const spineMask = doubleEdged ? 0 : Math.max(0, -s);

        // Razor-pinched hollow-ground bevel on cutting edge(s) + carved twin blood-fullers on the flats!
        const edgePinch = THREE.MathUtils.lerp(1.0, 0.08, Math.pow(cuttingMask, 1.15));
        const spineBulge = doubleEdged ? 1.0 : 1.0 + Math.pow(spineMask, 1.6) * 0.34;
        const fullerPos = doubleEdged ? 0.0 : -0.18;
        const fuller = Math.exp(-Math.pow((s - fullerPos) / 0.24, 2)) * Math.abs(c) * 0.36 * (1 - t * 0.4);
        const serrateBoost = (doubleEdged ? Math.pow(Math.abs(s), 2.5) : Math.pow(Math.max(0, s), 2.5)) * serrateWave;

        // Diamond central bevel rib catching dramatic metallic/ivory studio highlights
        const bevelRib = Math.exp(-Math.pow((s - (doubleEdged ? 0.32 : 0.24)) / 0.18, 2)) * 0.14;
        const rx = c * halfT * edgePinch * spineBulge * (1 + bevelRib - fuller);
        const rz = s * halfW * (1 + serrateBoost);

        // Dual-tone RGB shading: dark shadowed fuller & obsidian-tinted armored spine vs. gleaming ivory cutting edge!
        const rootDark = Math.exp(-Math.pow(t / 0.18, 2));
        const edgeGleam = Math.pow(cuttingMask, 1.6) * 0.20 + bevelRib * 0.65;
        const ao = THREE.MathUtils.clamp(
          0.90 + edgeGleam - fuller * 1.15 - spineMask * 0.28 - rootDark * 0.24 + t * 0.08,
          0.34,
          1.12,
        );
        const spineCool = spineMask * 0.22 + fuller * 0.55 + rootDark * 0.18;
        const tint: [number, number, number] = [
          THREE.MathUtils.clamp(1.04 - spineCool * 0.58 + edgeGleam * 0.35, 0.58, 1.14),
          THREE.MathUtils.clamp(1.03 - spineCool * 0.52 + edgeGleam * 0.28, 0.58, 1.12),
          THREE.MathUtils.clamp(0.99 + spineCool * 0.22 - edgeGleam * 0.20, 0.72, 1.14),
        ];
        return { rx, rz, ao, tint };
      },
    });
  }

  return createSculptedLoftGeometry(rings, rSegs, true, true);
}

/**
 * Builds a true parabolic curved obsidian oral-cavity ribbon seated strictly at `zFront`
 * along the dental arch so every Hollow mask's grinning fangs have razor-sharp black contrast.
 */
export function createCurvedOralCavityGeometry(
  width: number,
  height: number,
  zFront: number,
  yCenter: number,
  arcDepth: number,
  grinLift = 0.072,
): THREE.BufferGeometry {
  const segs = 20;
  const rings: SculptRingSample[] = [];
  const curvePts: THREE.Vector3[] = [];
  for (let i = 0; i <= segs; i++) {
    const u = i / segs;
    const t = u - 0.5;
    const uSq = 4 * t * t;
    const x = t * width * 1.12;
    const y = yCenter + uSq * grinLift;
    const z = zFront - uSq * arcDepth;
    curvePts.push(new THREE.Vector3(x, y, z));
  }
  const curve = new THREE.CatmullRomCurve3(curvePts);
  const upRef = new THREE.Vector3(0, 1, 0);

  for (let i = 0; i <= segs; i++) {
    const u = i / segs;
    const t = u - 0.5;
    const center = curve.getPointAt(u);
    const tan = curve.getTangentAt(u);
    const outward = new THREE.Vector3().crossVectors(upRef, tan).normalize();
    if (outward.z < 0) outward.negate();
    const localUp = new THREE.Vector3().crossVectors(tan, outward).normalize();
    if (localUp.y < 0) localUp.negate();

    const cornerTaper = Math.max(0.14, Math.sin(u * Math.PI));
    const halfH = height * 0.56 * Math.pow(cornerTaper, 0.58);
    const halfThick = 0.022 * Math.pow(cornerTaper, 0.5);
    const midLift = Math.abs(t) < 0.15 ? 1.04 : 1.0;

    rings.push({
      center,
      right: outward,
      forward: localUp,
      profile: (theta: number) => ({
        rx: Math.cos(theta) * halfThick,
        rz: Math.sin(theta) * halfH * midLift,
        ao: 1.0,
      }),
    });
  }

  return createSculptedLoftGeometry(rings, 10, true, true);
}

/**
 * Sculpts a genuine 3-head anatomical deltoid shoulder cap + medial trapezius/clavicle
 * bridge wing that flows continuously from the torso into the upper arm humerus.
 */
export function createSculptedDeltoidGeometry(radius: number, side: number): THREE.BufferGeometry {
  const geo = new THREE.SphereGeometry(radius, 22, 18);
  const pos = geo.attributes.position;
  const colors = new Float32Array(pos.count * 3);

  for (let i = 0; i < pos.count; i++) {
    const ux = pos.getX(i) / radius;
    const uy = pos.getY(i) / radius;
    const uz = pos.getZ(i) / radius;

    // Sleeker angular anime shoulder planes (breaks inflated round water-balloon silhouette!)
    let x = ux * radius * 0.84;
    let y = uy * radius * 0.9;
    let z = uz * radius * 0.86;
    let ao = 0.99;

    // Extend medial upper side smoothly inward & upward into clavicle & trapezius yoke (seamless torso merge!)
    if (ux * side < 0 && uy > -0.28) {
      const innerK = Math.min(1, (-ux * side) * (uy + 0.52));
      x -= side * innerK * radius * 0.54;
      y += innerK * radius * 0.22;
    }

    // Steep chiseled teardrop deltoid insertion flowing down onto the lateral humerus
    if (uy < 0) {
      const k = -uy;
      const taper = THREE.MathUtils.lerp(1.0, 0.42, Math.pow(k, 1.02));
      x *= taper;
      z *= taper;
      y -= k * radius * 0.48;
    }

    // Crisp 3-head anime deltoid planes & deep inter-head striation grooves
    const outMask = Math.max(0, ux * side + 0.24);
    const latHead = Math.exp(-Math.pow(uz / 0.3, 2)) * outMask;
    const antHead = Math.exp(-Math.pow((uz - 0.64) / 0.25, 2)) * outMask;
    const postHead = Math.exp(-Math.pow((uz + 0.64) / 0.25, 2)) * outMask;
    const headFurrow =
      (Math.exp(-Math.pow((uz - 0.34) / 0.095, 2)) + Math.exp(-Math.pow((uz + 0.34) / 0.095, 2))) *
      outMask *
      (1 - Math.abs(uy) * 0.45);

    x += side * (latHead * 0.175 + (antHead + postHead) * 0.082 - headFurrow * 0.11) * radius;
    z += (antHead * 0.125 - postHead * 0.105) * radius;
    ao -= headFurrow * 0.44 + Math.max(0, -uy) * 0.26;

    // Sharp angular acromion bone cap shelf at top-outer crest
    if (uy > 0.22) {
      const shelf = Math.exp(-Math.pow(uz / 0.34, 2)) * (uy - 0.22);
      y += shelf * 0.24 * radius;
      x += side * shelf * 0.08 * radius;
      ao += shelf * 0.08;
    }

    pos.setXYZ(i, x, y, z);
    const c = THREE.MathUtils.clamp(ao, 0.48, 1.04);
    colors[i * 3] = c;
    colors[i * 3 + 1] = c;
    colors[i * 3 + 2] = c;
  }

  geo.setAttribute('color', new THREE.BufferAttribute(colors, 3));
  pos.needsUpdate = true;
  geo.computeVertexNormals();
  return geo;
}

/**
 * Sculpts a lean, athletic, angular pelvic hip girdle & iliac bridge that seamlessly connects
 * the tapered lower waist into both thighs (eliminates bulky protruding diaper/butt bubble!).
 */
export function createSculptedPelvisGeometry(
  bulk: number,
  options?: SculptedTorsoOptions,
): THREE.BufferGeometry {
  const isFemale = options?.physique === 'female';
  const rings: SculptRingSample[] = [];
  const right = new THREE.Vector3(1, 0, 0);
  const forward = new THREE.Vector3(0, 0, 1);
  const segs = 12;

  for (let i = 0; i <= segs; i++) {
    const t = i / segs;
    const y = (t - 0.42) * 0.56 * bulk;
    // Narrow V-tapered groin at bottom widening smoothly into iliac crests at top (flared feminine hips for female!)
    const w = THREE.MathUtils.lerp(0.22, isFemale ? 0.51 : 0.44, Math.sin(t * Math.PI * 0.78)) * bulk;
    const d = THREE.MathUtils.lerp(0.18, isFemale ? 0.34 : 0.31, Math.sin(t * Math.PI * 0.78)) * bulk;

    rings.push({
      center: new THREE.Vector3(0, y, 0.02 * bulk),
      right,
      forward,
      profile: (theta: number) => {
        const c = Math.cos(theta);
        const s = Math.sin(theta);
        const absX = Math.abs(c);
        const backMask = Math.max(0, -s);
        const frontMask = Math.max(0, s);
        const pExp = isFemale ? 2.3 : 2.75;
        const sq = Math.pow(Math.pow(Math.abs(c), pExp) + Math.pow(Math.abs(s), pExp), -1 / pExp);
        // Sculpted athletic glutes (fuller, curvier glute contour for female Hollows)
        const gluteAmp = isFemale ? 0.088 : 0.048;
        const glute = backMask * Math.exp(-Math.pow((absX - 0.44) / 0.30, 2)) * Math.sin(t * Math.PI) * gluteAmp * bulk;
        const cleft = backMask * Math.exp(-Math.pow(absX / 0.085, 2)) * (isFemale ? 0.062 : 0.046) * bulk;
        const iliacCrest = Math.exp(-Math.pow((t - 0.72) / 0.18, 2)) * Math.pow(absX, 1.8) * (isFemale ? 0.095 : 0.062) * bulk;
        const groinV = frontMask * Math.exp(-Math.pow((absX - 0.32) / 0.13, 2)) * (1 - t) * 0.048 * bulk;
        const ao = 0.80 + t * 0.16 - (cleft > 0.008 ? 0.25 : 0) - groinV * 2.7;
        const pelvicDark = (1 - t) * 0.16 + backMask * 0.09;
        const tint: [number, number, number] = [
          0.95 - pelvicDark,
          0.96 - pelvicDark * 0.85,
          1.01 - pelvicDark * 0.45,
        ];
        return {
          rx: c * sq * (w + iliacCrest),
          rz: s * sq * d - glute + cleft - groinV,
          ao,
          tint,
        };
      },
    });
  }

  return createSculptedLoftGeometry(rings, 24, true, true);
}

/**
 * Sculpts a fierce, segmented, swept-back Bleach Hollow osteoderm dorsal carapace
 * (overlapping chiseled chevron bone armor plates hugging the scapulae & spine — replaces lumpy turtle bulb!).
 */
export function createSculptedBackCarapaceGeometry(scale = 1.0): THREE.BufferGeometry {
  const rings: SculptRingSample[] = [];
  const right = new THREE.Vector3(1, 0, 0);
  const forward = new THREE.Vector3(0, 0, 1);
  const segs = 20;

  for (let i = 0; i <= segs; i++) {
    const t = i / segs; // 0 = sharp lower sacral V-tip, 1 = contoured upper scapular spine collar
    const env = Math.sin(Math.pow(t, 0.74) * Math.PI);
    const y = (t - 0.5) * 1.24 * scale;
    // Follows the natural thoracic spine curve tightly (never juts upright behind the head!)
    const zCurve = Math.sin(t * Math.PI) * -0.1 * scale + (t > 0.65 ? (t - 0.65) * 0.28 * scale : 0);
    // Sleek armored vertebral chevron crest (narrow sacral dagger -> broad contoured shoulder-blade armor -> tapered nape)
    const w = (0.09 + Math.pow(t, 0.45) * env * 0.46) * scale;
    const d = (0.07 + env * 0.15) * scale;
    // 5 crisp overlapping osteoderm bone lames
    const lamePhase = (t * 5) % 1;
    const lameStep = (1 - lamePhase) * 0.044 * scale * env;

    rings.push({
      center: new THREE.Vector3(0, y, zCurve),
      right,
      forward,
      profile: (theta: number) => {
        const c = Math.cos(theta);
        const s = Math.sin(theta);
        const absX = Math.abs(c);
        const backMask = Math.max(0, -s);
        const sq = Math.pow(Math.pow(Math.abs(c), 2.8) + Math.pow(Math.abs(s), 2.8), -1 / 2.8);
        const dorsalKeel = Math.pow(backMask, 3.2) * (0.14 + lameStep * 1.35) * scale * env;
        const flankWing = Math.exp(-Math.pow((absX - 0.76) / 0.22, 2)) * backMask * 0.06 * scale * env;
        const innerFlat = s > 0 ? 0.55 : 1.0;
        const ao =
          0.92 -
          Math.max(0, s) * 0.22 -
          (lamePhase < 0.16 ? 0.26 : 0) +
          Math.pow(backMask, 2) * 0.06;
        return {
          rx: c * sq * (w + lameStep * 0.7 + flankWing),
          rz: s * sq * d * innerFlat - dorsalKeel - backMask * lameStep,
          ao,
        };
      },
    });
  }

  return createSculptedLoftGeometry(rings, 22, true, true);
}

/**
 * Sculpts a continuous muscular Bleach cobra-wyrm serpent lower body along a 3D CatmullRom coil
 * with flattened overlapping armored ventral belly scales (gastrosteges), lateral rib musculature,
 * and a crisp dorsal spine keel (eliminates smooth garden-hose look!).
 */
export function createSculptedSerpentCoilGeometry(
  points: THREE.Vector3[],
  baseRadius: number,
  tubularSegments = 48,
  radialSegments = 18,
  tRange: [number, number] = [0, 1],
  pivotOffset?: THREE.Vector3,
): THREE.BufferGeometry {
  const curve = new THREE.CatmullRomCurve3(points);
  const worldUp = new THREE.Vector3(0, 1, 0);
  const rings: SculptRingSample[] = [];
  const tStart = Math.max(0, Math.min(1, tRange[0]));
  const tEnd = Math.max(tStart + 1e-4, Math.min(1, tRange[1]));

  for (let i = 0; i <= tubularSegments; i++) {
    const localU = i / tubularSegments;
    const t = THREE.MathUtils.lerp(tStart, tEnd, localU);
    const center = curve.getPointAt(t);
    if (pivotOffset) center.sub(pivotOffset);
    const tan = curve.getTangentAt(t).normalize();
    // Keep dorsal ridge upright along world +Y wherever coil isn't purely vertical
    const sideVec = new THREE.Vector3().crossVectors(worldUp, tan);
    if (sideVec.lengthSq() < 1e-4) sideVec.set(1, 0, 0);
    sideVec.normalize();
    const dorsalUp = new THREE.Vector3().crossVectors(tan, sideVec).normalize();

    // Smooth muscular taper from thick torso-waist transition to razor whip-tail tip
    const r = baseRadius * THREE.MathUtils.lerp(1.08, 0.09, Math.pow(t, 1.26));
    // Crisp overlapping sawtooth ventral belly scutes (gastrosteges) + dorsal chevron ridge rhythm
    const scutePhase = (t * 28) % 1;
    const scuteStep = 1.0 - scutePhase; // sharp overlapping step edge!
    const dorsalNotch = Math.sin(t * Math.PI * 36);

    rings.push({
      center,
      right: sideVec,
      forward: dorsalUp,
      profile: (theta: number) => {
        const c = Math.cos(theta);
        const s = Math.sin(theta); // +1 = dorsal spine, -1 = ventral belly scales
        const sq = Math.pow(Math.pow(Math.abs(c), 2.55) + Math.pow(Math.abs(s), 2.55), -1 / 2.55);
        // Prominent notched dorsal vertebral spine keel
        const dorsalKeel = Math.pow(Math.max(0, s), 3.0) * (0.28 + Math.max(0, dorsalNotch) * 0.08) * r;
        // Flattened overlapping armored ventral belly plates
        const ventralFlat = s < -0.12 ? 0.72 + scuteStep * 0.11 : 1.0;
        // Muscular lateral rib-flank ridge separating dorsal hide from armored ventral belly
        const latRidge = Math.exp(-Math.pow((s + 0.14) / 0.20, 2)) * Math.abs(c) * 0.16 * r;
        const flankScale = Math.max(0, s + 0.12) * Math.sin(theta * 6 + t * 24) * 0.024 * r;
        const scuteSeamAo = s < -0.12 && scutePhase < 0.22 ? 0.30 : 0;
        const ao =
          0.97 -
          Math.max(0, -s) * 0.16 -
          scuteSeamAo +
          Math.pow(Math.max(0, s), 2) * 0.07;
        // Dramatic cobra/wyrm dorsal-to-ventral countershading:
        // dark cool armored dorsal hide + obsidian lateral racing stripe + contrasting pale ivory ventral belly scutes!
        const ventralMask = THREE.MathUtils.smoothstep(-s, 0.08, 0.42);
        const stripeMask = Math.exp(-Math.pow((s + 0.08) / 0.16, 2)) * Math.abs(c);
        const keelHi = Math.pow(Math.max(0, s), 3.0) * 0.14;
        const tailDark = THREE.MathUtils.smoothstep(t, 0.55, 1.0) * 0.18;
        const tint: [number, number, number] = [
          THREE.MathUtils.lerp(0.84, 1.12, ventralMask) - stripeMask * 0.22 + keelHi - tailDark,
          THREE.MathUtils.lerp(0.87, 1.09, ventralMask) - stripeMask * 0.19 + keelHi * 0.9 - tailDark * 0.85,
          THREE.MathUtils.lerp(0.95, 1.02, ventralMask) - stripeMask * 0.12 + keelHi * 0.6 - tailDark * 0.5,
        ];
        return {
          rx: c * sq * (r * 1.08 + latRidge + flankScale),
          rz: s * sq * r * ventralFlat + dorsalKeel,
          ao,
          tint,
        };
      },
    });
  }

  return createSculptedLoftGeometry(rings, radialSegments, true, true);
}

export interface TatteredCapeConfig {
  shoulderY: number;
  shoulderZ: number;
  shoulderHalfW: number;
  hemMinY: number;
  bulk: number;
  windBias?: number;
}

/**
 * Sculpts a watertight, double-walled, open-front tattered anime wraith cloak draping
 * naturally from the nape and shoulders down the back — with sweeping backward billow,
 * deep vertical drapery pleats, dark inner lining AO, and an asymmetrically shredded hem.
 * Strictly sweeps behind the shoulders, torso, and legs so body limbs NEVER clip through it.
 */
export function createSculptedTatteredCapeGeometry(cfg: TatteredCapeConfig): THREE.BufferGeometry {
  const uSegs = 28;
  const vSegs = 16;
  const { shoulderY, shoulderZ, shoulderHalfW, hemMinY, bulk, windBias = 0.22 } = cfg;

  const rowStride = uSegs + 1;
  const sideVertCount = rowStride * (vSegs + 1);
  const totalVerts = sideVertCount * 2;
  const positions = new Float32Array(totalVerts * 3);
  const uvs = new Float32Array(totalVerts * 2);
  const colors = new Float32Array(totalVerts * 3);

  const dropH = Math.max(0.45 * bulk, shoulderY - hemMinY);
  const dropScale = THREE.MathUtils.clamp(dropH / (2.35 * bulk), 0.32, 1.12);

  for (let iv = 0; iv <= vSegs; iv++) {
    const v = iv / vSegs; // 0 = shoulder collar top, 1 = jagged tattered hem
    // Open horseshoe sweep strictly around the BACK & SIDES (never closes across front chest or knees!)
    const arcHalfAngle = THREE.MathUtils.lerp(0.55 * Math.PI, 0.42 * Math.PI, Math.pow(v, 0.85));
    // Radii widen gently with natural bell drape proportional to cloak length
    const radX = THREE.MathUtils.lerp(shoulderHalfW * 0.96, shoulderHalfW * (1.08 + 0.46 * dropScale), Math.pow(v, 0.86));
    const radZ = THREE.MathUtils.lerp(0.36 * bulk, (0.38 + 0.18 * dropScale) * bulk, Math.pow(v, 0.9));
    // Organic S-curved gravity + wind-billow cloth path scaled to dropH so short capelets never jut horizontally!
    const upperBackWrap = Math.sin(Math.min(1, v * 2.0) * Math.PI * 0.5) * 0.34 * bulk * dropScale;
    const gravityHang = Math.sin(v * Math.PI) * 0.08 * bulk * dropScale;
    const hemBillow = Math.pow(Math.max(0, v - 0.52) / 0.48, 1.85) * 0.38 * bulk * dropScale;
    const centerZ = shoulderZ - 0.06 * bulk - upperBackWrap + gravityHang - hemBillow;
    const windX = Math.pow(v, 1.55) * windBias * bulk * dropScale;
    const thickness = THREE.MathUtils.lerp(0.052, 0.028, v) * bulk;

    for (let iu = 0; iu <= uSegs; iu++) {
      const u = iu / uSegs; // 0 = left shoulder edge, 0.5 = center spine, 1 = right shoulder edge
      const a = (u - 0.5) * 2; // -1..1
      const absA = Math.abs(a);
      const theta = -Math.PI * 0.5 + a * arcHalfAngle;
      const cosT = Math.cos(theta);
      const sinT = Math.sin(theta);

      // Shoulder top contours anatomically: high nape behind neck, sloping smoothly over deltoids
      const yTop = shoulderY + (0.2 - absA * absA * 0.13) * bulk;
      // Dramatic shredded anime hem scaled strictly to dropH so flanks NEVER invert above yTop!
      const flankRise = Math.pow(absA, 1.65) * dropH * 0.22;
      const tatterNotches =
        Math.abs(Math.sin(u * Math.PI * 5.2 + 0.55)) * dropH * 0.16 +
        Math.pow(Math.max(0, Math.sin(u * Math.PI * 10.6 - 0.35)), 2) * dropH * 0.11 +
        (a > 0 ? 0.04 : -0.025) * dropH * absA;
      const yBot = Math.min(yTop - dropH * 0.34, Math.max(hemMinY, hemMinY + flankRise + tatterNotches));
      const y = THREE.MathUtils.lerp(yTop, yBot, Math.pow(v, 0.94));

      // Smooth sculpted vertical anime drapery pleats (amplitude bounded so inner/outer walls never self-intersect!)
      const edgeTaper = 1 - Math.pow(absA, 3) * 0.55;
      const foldWave =
        (Math.sin(a * Math.PI * 3.2 + 0.4) * 0.115 + Math.sin(a * Math.PI * 6.8 - 0.7) * 0.045) *
        Math.pow(v, 0.82) *
        edgeTaper *
        dropScale;
      const foldDisp = foldWave * bulk;

      // Slight lateral wing-billow along the bottom tattered edges
      const sideBillow = Math.pow(v, 1.35) * absA * 0.12 * bulk * dropScale;
      const rx = cosT * (radX + foldDisp + sideBillow);
      const rz = sinT * (radZ + foldDisp);

      const ox = windX + rx;
      const oy = y;
      const oz = centerZ + rz;

      // Radial outward normal approximation for solid inner cloth wall offset
      const nLen = Math.hypot(cosT, sinT) || 1;
      const nx = cosT / nLen;
      const nz = sinT / nLen;

      const ix = ox - nx * thickness;
      const iy = oy;
      const iz = oz - nz * thickness;

      const outIdx = iv * rowStride + iu;
      const inIdx = sideVertCount + outIdx;

      positions[outIdx * 3] = ox;
      positions[outIdx * 3 + 1] = oy;
      positions[outIdx * 3 + 2] = oz;
      uvs[outIdx * 2] = u;
      uvs[outIdx * 2 + 1] = 1 - v;

      // Outer AO: crisp bright ridges, deep cool shadow troughs, slightly weathered dark hem
      const outAo = THREE.MathUtils.clamp(0.88 + foldWave * 1.15 - v * 0.12, 0.52, 1.04);
      colors[outIdx * 3] = outAo;
      colors[outIdx * 3 + 1] = outAo;
      colors[outIdx * 3 + 2] = outAo;

      positions[inIdx * 3] = ix;
      positions[inIdx * 3 + 1] = iy;
      positions[inIdx * 3 + 2] = iz;
      uvs[inIdx * 2] = u;
      uvs[inIdx * 2 + 1] = 1 - v;

      // Inner lining is deliberately darker to frame the gaunt torso & legs in silhouette!
      const inAo = THREE.MathUtils.clamp(0.48 + v * 0.16 - foldWave * 0.65, 0.34, 0.72);
      colors[inIdx * 3] = inAo;
      colors[inIdx * 3 + 1] = inAo;
      colors[inIdx * 3 + 2] = inAo;
    }
  }

  const indices: number[] = [];

  // 1. Outer & Inner cloth surfaces
  for (let iv = 0; iv < vSegs; iv++) {
    for (let iu = 0; iu < uSegs; iu++) {
      const o00 = iv * rowStride + iu;
      const o10 = o00 + 1;
      const o01 = (iv + 1) * rowStride + iu;
      const o11 = o01 + 1;
      // Outer surface (outward normal = (dP/du) x (dP/dv) pointing away from body)
      indices.push(o00, o10, o11, o00, o11, o01);

      const i00 = sideVertCount + o00;
      const i10 = sideVertCount + o10;
      const i01 = sideVertCount + o01;
      const i11 = sideVertCount + o11;
      // Inner surface (reversed winding so normals face inward toward body)
      indices.push(i00, i11, i10, i00, i01, i11);
    }
  }

  // 2. Top collar seam (v = 0, outward normal +Y) & Bottom tattered hem seam (v = vSegs, outward normal -Y)
  for (let iu = 0; iu < uSegs; iu++) {
    const ot0 = iu;
    const ot1 = iu + 1;
    const it0 = sideVertCount + ot0;
    const it1 = sideVertCount + ot1;
    indices.push(ot0, it0, it1, ot0, it1, ot1);

    const ob0 = vSegs * rowStride + iu;
    const ob1 = ob0 + 1;
    const ib0 = sideVertCount + ob0;
    const ib1 = sideVertCount + ob1;
    indices.push(ob0, ob1, ib1, ob0, ib1, ib0);
  }

  // 3. Left front edge (u = 0) & Right front edge (u = uSegs)
  for (let iv = 0; iv < vSegs; iv++) {
    const ol0 = iv * rowStride;
    const ol1 = (iv + 1) * rowStride;
    const il0 = sideVertCount + ol0;
    const il1 = sideVertCount + ol1;
    indices.push(ol0, ol1, il1, ol0, il1, il0);

    const or0 = iv * rowStride + uSegs;
    const or1 = (iv + 1) * rowStride + uSegs;
    const ir0 = sideVertCount + or0;
    const ir1 = sideVertCount + or1;
    indices.push(or0, ir0, ir1, or0, ir1, or1);
  }

  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
  geo.setAttribute('uv', new THREE.BufferAttribute(uvs, 2));
  geo.setAttribute('color', new THREE.BufferAttribute(colors, 3));
  geo.setIndex(indices);
  geo.computeVertexNormals();
  return geo;
}

/**
 * Sculpts a multi-tiered, sweeping Espada/Adjuchas-grade laminar bone shoulder pauldron
 * with 3 overlapping beveled bone plates, recessed shadow seams, bold central dorsal keel,
 * and a flared battle-notched lower rim (replaces smooth marshmallow shoulder balls!).
 */
export function createSculptedBonePauldronGeometry(
  width: number,
  height: number,
  depth: number,
  side: -1 | 1 = 1,
): THREE.BufferGeometry {
  const rings: SculptRingSample[] = [];
  const right = new THREE.Vector3(1, 0, 0);
  const forward = new THREE.Vector3(0, 0, 1);
  const segs = 20;

  for (let i = 0; i <= segs; i++) {
    const t = i / segs; // 0 = lower outer skirt flare, 1 = high swept acromion peak
    const env = Math.sin(Math.pow(t, 0.72) * Math.PI);
    const y = (t - 0.48) * height;
    // Sweeps organically over the outer deltoid curve & angles upward toward the neck
    const xSweep = side * (Math.pow(1 - t, 1.32) * width * 0.32 - Math.pow(t, 1.48) * width * 0.16);
    const zCurve = Math.sin(t * Math.PI) * depth * 0.20;

    // 3 razor-stepped overlapping laminar bone tiers with deep undercut shadow grooves
    const lamePhase = (t * 3.0) % 1;
    const isSeam = lamePhase < 0.22 && t > 0.08 && t < 0.92;
    const lameStep = Math.pow(1 - lamePhase, 0.72) * 0.34 * env - (isSeam ? 0.21 * env : 0);
    const w = width * (0.22 + 0.78 * Math.pow(env, 0.50)) * (1 + lameStep);
    const d = depth * (0.25 + 0.75 * Math.pow(env, 0.54)) * (1 + lameStep * 0.90);

    rings.push({
      center: new THREE.Vector3(xSweep, y, zCurve),
      right,
      forward,
      profile: (theta: number) => {
        const c = Math.cos(theta);
        const s = Math.sin(theta);
        const outerSide = Math.max(0, c * side);
        // Crisper angular chamfered superellipse (sharp anime battle-pauldron planes!)
        const sq = Math.pow(Math.pow(Math.abs(c), 3.75) + Math.pow(Math.abs(s), 3.75), -1 / 3.75);
        // Sweeping razor outer bone dorsal keel + carved flanking armor flutes
        const keel = Math.pow(outerSide, 3.6) * width * (0.42 + lameStep * 0.96) * env;
        const fluteGroove = Math.exp(-Math.pow((Math.abs(s) - 0.42) / 0.12, 2)) * outerSide * width * 0.13 * env;
        const flange = Math.exp(-Math.pow((Math.abs(s) - 0.78) / 0.15, 2)) * outerSide * depth * 0.20 * env;
        const innerFlat = c * side < 0 ? 0.48 : 1.0;
        const seamAo = isSeam ? 0.58 : 0;
        const fluteAo = Math.exp(-Math.pow((Math.abs(s) - 0.42) / 0.12, 2)) * outerSide * 0.32;
        const ao = THREE.MathUtils.clamp(
          1.00 -
            Math.max(0, -c * side) * 0.28 -
            seamAo -
            fluteAo +
            Math.pow(outerSide, 2) * 0.10,
          0.28,
          1.06,
        );
        const seamCool = isSeam ? 1.0 : Math.min(1, fluteAo * 2.2);
        const crestWarm = Math.pow(outerSide, 2) * (isSeam ? 0 : 1);
        const tint: [number, number, number] = [
          1.0 + crestWarm * 0.06 - seamCool * 0.18,
          1.0 + crestWarm * 0.03 - seamCool * 0.14,
          1.0 - crestWarm * 0.05 + seamCool * 0.12,
        ];
        return {
          rx: c * sq * w * 0.5 * innerFlat + side * (keel - fluteGroove),
          rz: s * sq * d * 0.5 + Math.sign(s) * flange,
          ao,
          tint,
        };
      },
    });
  }

  return createSculptedLoftGeometry(rings, 22, true, true);
}

export interface HollowHoleRimOptions {
  /** Torso horizontal surface curvature drop (in units of radius at x = ±radius). */
  curveX?: number;
  /** Torso vertical surface curvature drop (in units of radius at y = ±radius). */
  curveY?: number;
  /** 'outerFlesh' = flush-feathered rolled necrotic flesh collar; 'innerBoneCollar' = recessed fractured sternum bone bevel. */
  layer?: 'outerFlesh' | 'innerBoneCollar';
}

/**
 * Sculpts a body-conforming, anatomical Bleach Hollow aperture crater rim.
 * - 'outerFlesh': wide, thin-feathered outer skin skirt melting organically into the torso with subtle
 *   radiating muscular tension folds, a taut rolled lip crest, and a deep shadowed inner throat bevel.
 * - 'innerBoneCollar': sleek, recessed fractured sternum-bone lip tucked cleanly inside the flesh
 *   aperture with subtle lateral rib-end bevel facets and carved ivory highlight AO.
 */
export function createSculptedHollowHoleRimGeometry(
  radius: number,
  options: HollowHoleRimOptions = {},
): THREE.BufferGeometry {
  const curveX = options.curveX ?? 0.12;
  const curveY = options.curveY ?? 0.06;
  const layer = options.layer ?? 'outerFlesh';
  const isBone = layer === 'innerBoneCollar';

  const uSegs = 44;
  const vSegs = 18;
  const rxScale = 0.88;
  const ryScale = 1.12;

  const positions: number[] = [];
  const colors: number[] = [];
  const uvs: number[] = [];
  const indices: number[] = [];

  for (let v = 0; v <= vSegs; v++) {
    const vf = v / vSegs;
    const phi = vf * Math.PI * 2;
    const cPhi = Math.cos(phi); // +1 = outer feathered skin edge, -1 = inner void throat edge
    const sPhi = Math.sin(phi); // +1 = subtle front rolled lip, -1 = deep anchoring underside

    for (let u = 0; u <= uSegs; u++) {
      const uf = u / uSegs;
      const ang = uf * Math.PI * 2;
      const ca = Math.cos(ang);
      const sa = Math.sin(ang);

      // Subtle hand-sculpted organic aperture shape (natural anatomical sternum oval)
      const organicShape =
        1.0 +
        0.024 * Math.cos(ang * 2.0) +
        0.018 * Math.sin(ang * 3.0 + 0.55) -
        0.012 * Math.cos(ang * 5.0 - 0.7);
      const lateralWeight = Math.pow(Math.abs(ca), 1.6);

      let localR: number;
      let localZ: number;
      let ao: number;
      let tintR = 1.0;
      let tintG = 1.0;
      let tintB = 1.0;

      if (!isBone) {
        // Sleek, low-profile charred flesh-lip rolling INWARD into the Hollow aperture (never a fat protruding donut!)
        const outerTension =
          Math.max(0, cPhi) *
          (0.45 + 0.55 * Math.pow(0.5 + 0.5 * Math.cos(ang * 7.0 + Math.sin(ang * 2.0) * 0.8), 2.0));
        const rCenter = radius * 1.02 * organicShape;
        const rHalfOuter = radius * (0.20 + outerTension * 0.055);
        const rHalfInner = radius * 0.145;
        const dr = cPhi >= 0 ? cPhi * rHalfOuter : cPhi * rHalfInner;
        localR = rCenter + dr;

        // Low-profile rolled rim crest (+0.088*r) with deep anchoring back-skirt (-0.17*r) that bridges concave sternum valleys!
        const frontLift =
          sPhi >= 0 ? Math.pow(sPhi, 0.85) * radius * (0.088 + outerTension * 0.014) : sPhi * radius * 0.175;
        const outerFeather = Math.pow(Math.max(0, cPhi), 1.5) * radius * 0.068;
        const innerPlunge = Math.pow(Math.max(0, -cPhi), 1.25) * radius * 0.048;
        localZ = frontLift - outerFeather - innerPlunge + radius * 0.018;

        // Visceral charred-flesh darkening as skin rolls down into the empty Hollow bore
        const innerShadow = Math.pow(Math.max(0, -cPhi), 0.95);
        const crestEdge = Math.max(0, sPhi) * (1.0 - Math.abs(cPhi) * 0.7);
        ao = THREE.MathUtils.clamp(
          0.90 - innerShadow * 0.72 - Math.max(0, -sPhi) * 0.28 - outerTension * 0.08 + crestEdge * 0.06,
          0.14,
          0.96,
        );
        tintR = 0.96 - innerShadow * 0.18;
        tintG = 0.94 - innerShadow * 0.20;
        tintB = 0.98 + innerShadow * 0.05;
      } else {
        // Razor-subtle recessed fractured sternum-bone bevel tucked deep inside the dark mouth rim
        const fractureWave =
          Math.pow(0.5 + 0.5 * Math.cos(ang * 8.0 + Math.sin(ang * 3.0) * 0.65), 2.0) * (0.32 + 0.68 * lateralWeight);
        const innerNotch = Math.max(0, -cPhi) * fractureWave * radius * 0.036;
        const rCenter = radius * 0.925 * organicShape;
        const rHalf = radius * (0.056 + lateralWeight * 0.015);
        localR = rCenter + cPhi * rHalf - innerNotch;

        const zFront = sPhi >= 0 ? Math.pow(sPhi, 0.85) * radius * (0.062 + fractureWave * 0.016) : sPhi * radius * 0.11;
        const innerDrop = Math.pow(Math.max(0, -cPhi), 1.15) * radius * 0.028;
        localZ = zFront - innerDrop + radius * 0.018;

        // Weathered bone rim: darkened at throat, muted carved ivory edge catchlight (never blinding white!)
        const innerEdge = Math.max(0, sPhi) * (0.5 + 0.5 * Math.max(0, -cPhi));
        const deepThroat = Math.pow(Math.max(0, -cPhi), 1.35) * (1.0 - Math.max(0, sPhi) * 0.45);
        ao = THREE.MathUtils.clamp(
          0.66 + innerEdge * 0.20 + fractureWave * 0.06 - deepThroat * 0.46 - Math.max(0, -sPhi) * 0.26,
          0.18,
          0.92,
        );
        tintR = 0.96 + innerEdge * 0.04 - deepThroat * 0.12;
        tintG = 0.94 + innerEdge * 0.02 - deepThroat * 0.14;
        tintB = 0.92 - innerEdge * 0.02 + deepThroat * 0.08;
      }

      const x = ca * localR * rxScale;
      const y = sa * localR * ryScale;
      const nx = x / Math.max(1e-4, radius);
      const ny = y / Math.max(1e-4, radius);
      const z = localZ - (curveX * nx * nx + curveY * ny * ny) * radius;

      positions.push(x, y, z);
      uvs.push(uf, vf);
      colors.push(
        THREE.MathUtils.clamp(ao * tintR, 0.12, 1.0),
        THREE.MathUtils.clamp(ao * tintG, 0.12, 1.0),
        THREE.MathUtils.clamp(ao * tintB, 0.12, 1.0),
      );
    }
  }

  const stride = uSegs + 1;
  for (let v = 0; v < vSegs; v++) {
    for (let u = 0; u < uSegs; u++) {
      const a = v * stride + u;
      const b = v * stride + (u + 1);
      const c = (v + 1) * stride + (u + 1);
      const d = (v + 1) * stride + u;
      indices.push(a, b, d, b, c, d);
    }
  }

  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  geo.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
  geo.setAttribute('color', new THREE.Float32BufferAttribute(colors, 3));
  geo.setIndex(indices);
  geo.computeVertexNormals();
  return geo;
}

/**
 * Sculpts a watertight, slightly concave, torso-conformed elliptical aperture disk seated cleanly
 * inside the Hollow crater rim to drive the 3D ray-cylinder parallax through-body void portal shader.
 */
export function createSculptedHollowVoidApertureGeometry(
  radius: number,
  options: { curveX?: number; curveY?: number } = {},
): THREE.BufferGeometry {
  const curveX = options.curveX ?? 0.12;
  const curveY = options.curveY ?? 0.06;
  const rx = radius * 0.89;
  const ry = radius * 1.11;
  const uSegs = 40;
  const rSegs = 6;
  const thickness = radius * 0.048;

  const positions: number[] = [];
  const uvs: number[] = [];
  const colors: number[] = [];
  const indices: number[] = [];

  const evalFrontZ = (x: number, y: number, rNorm: number) => {
    const nx = x / Math.max(1e-4, radius);
    const ny = y / Math.max(1e-4, radius);
    // Cleanly proud of torso skin surface (z > 0) yet tucked just inside the sleek raised flesh lip
    const dish = (0.044 - 0.018 * (1.0 - rNorm * rNorm)) * radius;
    return dish - (curveX * nx * nx + curveY * ny * ny) * radius;
  };

  // Front center vertex (index 0)
  const zFrontCenter = evalFrontZ(0, 0, 0);
  positions.push(0, 0, zFrontCenter);
  uvs.push(0.5, 0.5);
  colors.push(0.04, 0.04, 0.06);

  // Front concentric rings: indices 1 .. rSegs * uSegs
  const frontRingStart = (rIdx: number) => 1 + (rIdx - 1) * uSegs;
  for (let r = 1; r <= rSegs; r++) {
    const rNorm = r / rSegs;
    for (let u = 0; u < uSegs; u++) {
      const ang = (u / uSegs) * Math.PI * 2;
      const ca = Math.cos(ang);
      const sa = Math.sin(ang);
      const x = ca * rNorm * rx;
      const y = sa * rNorm * ry;
      const z = evalFrontZ(x, y, rNorm);
      positions.push(x, y, z);
      uvs.push(0.5 + 0.5 * ca * rNorm, 0.5 + 0.5 * sa * rNorm);
      const shade = THREE.MathUtils.lerp(0.03, 0.10, rNorm * rNorm);
      colors.push(shade, shade, shade * 1.2);
    }
  }

  // Front triangles (CCW from +Z)
  const firstFrontRing = frontRingStart(1);
  for (let u = 0; u < uSegs; u++) {
    const nextU = (u + 1) % uSegs;
    indices.push(0, firstFrontRing + u, firstFrontRing + nextU);
  }
  for (let r = 1; r < rSegs; r++) {
    const cur = frontRingStart(r);
    const nxt = frontRingStart(r + 1);
    for (let u = 0; u < uSegs; u++) {
      const nextU = (u + 1) % uSegs;
      indices.push(cur + u, nxt + u, nxt + nextU, cur + u, nxt + nextU, cur + nextU);
    }
  }

  // Back center vertex
  const backCenterIdx = positions.length / 3;
  positions.push(0, 0, zFrontCenter - thickness);
  uvs.push(0.5, 0.5);
  colors.push(0.03, 0.03, 0.05);

  // Back outer ring (watertight closure strictly behind front surface)
  const backRingIdx = positions.length / 3;
  for (let u = 0; u < uSegs; u++) {
    const ang = (u / uSegs) * Math.PI * 2;
    const ca = Math.cos(ang);
    const sa = Math.sin(ang);
    const x = ca * rx;
    const y = sa * ry;
    const z = evalFrontZ(x, y, 1.0) - thickness;
    positions.push(x, y, z);
    uvs.push(0.5 + 0.5 * ca, 0.5 + 0.5 * sa);
    colors.push(0.03, 0.03, 0.05);
  }

  // Back cap triangles (CCW from -Z) + cylindrical perimeter skirt
  const frontOuter = frontRingStart(rSegs);
  for (let u = 0; u < uSegs; u++) {
    const nextU = (u + 1) % uSegs;
    indices.push(backCenterIdx, backRingIdx + nextU, backRingIdx + u);
    indices.push(
      frontOuter + u,
      backRingIdx + u,
      backRingIdx + nextU,
      frontOuter + u,
      backRingIdx + nextU,
      frontOuter + nextU,
    );
  }

  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  geo.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
  geo.setAttribute('color', new THREE.Float32BufferAttribute(colors, 3));
  geo.setIndex(indices);
  geo.computeVertexNormals();
  return geo;
}

export type SculptedBoneGuardKind = 'kneecap' | 'greave' | 'gauntlet' | 'chestPlate';

/**
 * Sculpts faceted, angular Bleach-style ossified bone armor guards (chevron kneecaps,
 * overlapping tibial shin greaves, sweeping ulnar forearm gauntlets, and sternum rib-plates)
 * replacing simple oval spheres & rods!
 */
export function createSculptedBoneGuardGeometry(
  length: number,
  width: number,
  thickness: number,
  kind: SculptedBoneGuardKind,
): THREE.BufferGeometry {
  const rings: SculptRingSample[] = [];
  const right = new THREE.Vector3(1, 0, 0);
  const forward = new THREE.Vector3(0, 0, 1);
  const segs = kind === 'kneecap' ? 12 : 16;

  for (let i = 0; i <= segs; i++) {
    const t = i / segs; // 0 = bottom point, 1 = top crest
    const env = Math.sin(Math.pow(t, 0.78) * Math.PI);
    const y = (t - 0.5) * length;

    let w = width;
    let d = thickness;
    let zOff = 0;
    let lameSeam = 0;

    if (kind === 'kneecap') {
      // Pointed hexagonal-diamond patella shield: narrow lower tibial point, broad angular upper crest
      const shapeW = t < 0.62 ? THREE.MathUtils.lerp(0.18, 1.05, Math.pow(t / 0.62, 0.78)) : THREE.MathUtils.lerp(1.05, 0.24, Math.pow((t - 0.62) / 0.38, 1.1));
      w = width * shapeW;
      d = thickness * (0.32 + 0.68 * Math.pow(env, 0.65));
      zOff = Math.sin(t * Math.PI) * thickness * 0.42;
    } else if (kind === 'greave') {
      // Contoured shin armor with 3 overlapping chevron lames tapering cleanly down to ankle
      const lamePhase = (t * 3.0) % 1;
      lameSeam = lamePhase < 0.16 && t > 0.1 && t < 0.9 ? 1 : 0;
      const lameStep = (1 - lamePhase) * 0.13 * env;
      w = width * THREE.MathUtils.lerp(0.42, 1.08, Math.pow(t, 0.62)) * (0.28 + 0.72 * Math.pow(env, 0.45)) * (1 + lameStep);
      d = thickness * (0.32 + 0.68 * Math.pow(env, 0.55)) * (1 + lameStep);
      zOff = Math.sin(t * Math.PI) * thickness * 0.32;
    } else if (kind === 'gauntlet') {
      // Swept ulnar forearm vambrace with flared elbow hood & razor central fin
      const lamePhase = (t * 2.5) % 1;
      lameSeam = lamePhase < 0.15 && t > 0.12 && t < 0.88 ? 1 : 0;
      const lameStep = (1 - lamePhase) * 0.12 * env;
      w = width * THREE.MathUtils.lerp(0.55, 1.12, Math.pow(t, 0.68)) * (0.30 + 0.70 * Math.pow(env, 0.48)) * (1 + lameStep);
      d = thickness * (0.35 + 0.65 * Math.pow(env, 0.52)) * (1 + lameStep * 1.15);
      zOff = Math.sin(t * Math.PI) * thickness * 0.28 + Math.pow(t, 2.2) * thickness * 0.24;
    } else {
      // 'chestPlate': sculpted angular winged pectoral cuirass plate with recessed laminar sternum step
      const lamePhase = (t * 2.0) % 1;
      lameSeam = lamePhase < 0.18 && t > 0.16 && t < 0.86 ? 1 : 0;
      const lameStep = (1 - lamePhase) * 0.14 * env;
      w = width * (0.36 + 0.64 * Math.pow(env, 0.54)) * (1 + lameStep * 0.45);
      d = thickness * (0.34 + 0.66 * Math.pow(env, 0.58)) * (1 + lameStep);
      zOff = Math.sin(t * Math.PI) * thickness * 0.50;
    }

    rings.push({
      center: new THREE.Vector3(0, y, zOff),
      right,
      forward,
      profile: (theta: number) => {
        const c = Math.cos(theta);
        const s = Math.sin(theta);
        const frontMask = Math.max(0, s);
        const absC = Math.abs(c);
        const sq = Math.pow(Math.pow(absC, 3.05) + Math.pow(Math.abs(s), 3.05), -1 / 3.05);

        let ridge = Math.pow(frontMask, 3.4) * thickness * (kind === 'gauntlet' ? 0.64 : 0.48) * env;
        let sternumDip = 0;
        if (kind === 'chestPlate') {
          sternumDip = Math.exp(-Math.pow(absC / 0.15, 2)) * frontMask * thickness * 0.44 * env;
          ridge = Math.exp(-Math.pow((absC - 0.48) / 0.24, 2)) * frontMask * thickness * 0.36 * env;
        }
        // Winged lateral wrap hugging the underlying limb/torso curvature
        const sideWrap = -Math.pow(absC, 2.2) * thickness * (kind === 'kneecap' ? 0.38 : 0.46) * env;
        const innerFlat = s < 0 ? 0.46 : 1.0;
        const ao =
          0.99 -
          Math.max(0, -s) * 0.26 -
          lameSeam * 0.38 -
          (sternumDip > 0.01 ? 0.32 : 0) +
          Math.pow(frontMask, 2) * 0.07;

        return {
          rx: c * sq * w * 0.5,
          rz: s * sq * d * 0.5 * innerFlat + ridge - sternumDip + sideWrap,
          ao: THREE.MathUtils.clamp(ao, 0.36, 1.04),
        };
      },
    });
  }

  return createSculptedLoftGeometry(rings, 20, true, true);
}

/**
 * Sculpts an AAA armored exoskeleton limb segment (for Arachnid Stalker legs & Mantis arms)
 * featuring flared trochanter/patella socket collars, beveled hexagonal chitin plates,
 * and serrated dorsal/ventral spines (replaces smooth tapered cylinders!).
 */
export function createSculptedChitinSegmentGeometry(
  from: THREE.Vector3,
  to: THREE.Vector3,
  rStart: number,
  rEnd: number,
  options: {
    spiked?: boolean;
    bendDir?: THREE.Vector3;
    bendAmount?: number;
    radialSegments?: number;
    lengthSegments?: number;
  } = {},
): THREE.BufferGeometry {
  const axis = new THREE.Vector3().subVectors(to, from);
  const len = Math.max(0.01, axis.length());
  const tangent = axis.clone().divideScalar(len);

  const ref = Math.abs(tangent.y) < 0.92 ? new THREE.Vector3(0, 1, 0) : new THREE.Vector3(0, 0, 1);
  const right = new THREE.Vector3().crossVectors(ref, tangent).normalize();
  const forward = new THREE.Vector3().crossVectors(tangent, right).normalize();
  const bend = options.bendDir ? options.bendDir.clone().normalize() : forward;
  const bendAmount = options.bendAmount ?? 0.05;
  const radialSegments = options.radialSegments ?? 14;
  const lengthSegments = options.lengthSegments ?? 14;
  const spiked = options.spiked ?? true;

  const rings: SculptRingSample[] = [];
  for (let i = 0; i <= lengthSegments; i++) {
    const t = i / lengthSegments;
    const center = new THREE.Vector3().lerpVectors(from, to, t);
    center.addScaledVector(bend, Math.sin(t * Math.PI) * bendAmount * len);

    const baseR = THREE.MathUtils.lerp(rStart, rEnd, t);
    // Flared chitin socket collars near ends + central armored carapace swell + crisp segmented plate bands
    const rootCollar = Math.exp(-Math.pow((t - 0.14) / 0.08, 2)) * 0.22;
    const tipCollar = Math.exp(-Math.pow((t - 0.86) / 0.08, 2)) * 0.18;
    const midSwell = Math.sin(t * Math.PI) * 0.16;
    const segBand = Math.sin(t * Math.PI * 6) * 0.055 * Math.sin(t * Math.PI);
    const dorsalSerra =
      spiked && t > 0.18 && t < 0.82 ? Math.pow(Math.max(0, Math.sin(t * Math.PI * 7)), 4) * 0.34 : 0;

    rings.push({
      center,
      right,
      forward,
      profile: (theta: number) => {
        const c = Math.cos(theta);
        const s = Math.sin(theta);
        // Faceted hexagonal-diamond chitin armor cross-section
        const hex = 1 + Math.cos(theta * 6) * 0.065;
        const dorsalKeel = Math.pow(Math.max(0, s), 3.0) * (0.36 + dorsalSerra);
        const ventralRidge = Math.pow(Math.max(0, -s), 3.2) * 0.22;
        let r = baseR * hex * (1 + rootCollar + tipCollar + midSwell + segBand + dorsalKeel + ventralRidge);
        let ao = 0.96 - Math.max(0, -segBand) * 2.8 - Math.max(0, -Math.cos(theta * 6)) * 0.16;

        if (i === 0 || i === lengthSegments) {
          r *= 0.78;
          ao *= 0.78;
        }
        return { rx: c * r * 0.78, rz: s * r * 1.24, ao };
      },
    });
  }

  return createSculptedLoftGeometry(rings, radialSegments, true, true);
}

/**
 * Sculpts a curved overlapping chevron obsidian carapace tergite armor plate
 * for Arachnid Stalker abdomens, cephalothoraxes, and armored beasts.
 */
export function createSculptedArachnidCarapacePlateGeometry(
  width: number,
  length: number,
  thickness: number,
): THREE.BufferGeometry {
  const rings: SculptRingSample[] = [];
  const right = new THREE.Vector3(1, 0, 0);
  const forward = new THREE.Vector3(0, 1, 0);
  const segs = 12;

  for (let i = 0; i <= segs; i++) {
    const t = i / segs; // 0 = front tucked under preceding plate, 1 = rear sharp chevron flange
    const env = Math.sin(Math.pow(t, 0.75) * Math.PI);
    const z = (t - 0.5) * length;
    const yArch = Math.sin(t * Math.PI) * thickness * 0.45 + Math.pow(t, 1.8) * thickness * 0.22;
    const w = width * (0.34 + 0.66 * Math.pow(env, 0.55));
    const h = thickness * (0.28 + 0.72 * Math.pow(env, 0.6));

    rings.push({
      center: new THREE.Vector3(0, yArch, z),
      right,
      forward,
      profile: (theta: number) => {
        const c = Math.cos(theta);
        const s = Math.sin(theta);
        const topMask = Math.max(0, s);
        const absC = Math.abs(c);
        const sq = Math.pow(Math.pow(absC, 2.8) + Math.pow(Math.abs(s), 2.8), -1 / 2.8);
        const dorsalKeel = Math.pow(topMask, 3.2) * thickness * 0.48 * env;
        const sideWingDrop = -Math.pow(absC, 2.2) * thickness * 0.62 * env;
        const innerFlat = s < 0 ? 0.45 : 1.0;
        const ao = 0.98 - Math.max(0, -s) * 0.26 - (t < 0.18 ? 0.22 : 0) + Math.pow(topMask, 2) * 0.06;
        return {
          rx: c * sq * w * 0.5,
          rz: s * sq * h * 0.5 * innerFlat + dorsalKeel + sideWingDrop,
          ao,
        };
      },
    });
  }

  return createSculptedLoftGeometry(rings, 18, true, true);
}

/**
 * Sculpts curved, overlapping 3-tier Bleach-style skeletal waist hip-tassets / pelvic armor faulds
 * (`side = 0` for a pointed frontal chevron groin/pelvic plate, `-1 | 1` for sweeping lateral hip-flank plates).
 */
export function createSculptedWaistTassetGeometry(
  width: number,
  height: number,
  depth: number,
  side: -1 | 0 | 1 = 0,
): THREE.BufferGeometry {
  const rings: SculptRingSample[] = [];
  const right = new THREE.Vector3(1, 0, 0);
  const forward = new THREE.Vector3(0, 0, 1);
  const segs = 16;

  for (let i = 0; i <= segs; i++) {
    const t = i / segs; // 0 = razor-pointed lower chevron tip, 1 = anchored iliac belt rim
    const y = (t - 0.5) * height;
    // Sleek Arrancar/samurai armor fauld taper — razor lower dagger point, crisp angular waist anchor
    const taper =
      side === 0
        ? t < 0.28
          ? THREE.MathUtils.lerp(0.11, 0.68, Math.pow(t / 0.28, 0.86))
          : THREE.MathUtils.lerp(0.68, 0.98, (t - 0.28) / 0.72)
        : t < 0.32
          ? THREE.MathUtils.lerp(0.14, 0.72, Math.pow(t / 0.32, 0.88))
          : THREE.MathUtils.lerp(0.72, 0.86, (t - 0.32) / 0.68);
    const lamePhase = (t * 3.0) % 1;
    const isSeam = lamePhase < 0.2 && t > 0.12 && t < 0.9;
    const lameStep = (1 - lamePhase) * 0.21 * Math.sin(t * Math.PI) - (isSeam ? 0.12 : 0);

    // Tight-hugging sleek downward cant (never puffy side hip cushions!)
    const flareOut = Math.pow(1 - t, 1.75) * depth * 0.34;
    const xOff = side !== 0 ? side * flareOut : 0;
    const zOff = side === 0 ? flareOut * 0.65 : Math.sin(t * Math.PI) * depth * 0.06;

    const w = width * (side === 0 ? 0.96 : 0.78) * taper * (1 + lameStep * 0.55);
    const d = depth * (side === 0 ? 0.86 : 0.72) * (0.3 + 0.7 * Math.sin(Math.pow(t, 0.72) * Math.PI)) * (1 + lameStep);

    rings.push({
      center: new THREE.Vector3(xOff, y, zOff),
      right,
      forward,
      profile: (theta: number) => {
        const c = Math.cos(theta);
        const s = Math.sin(theta);
        // Razor-beveled angular armor facet
        const sq = Math.pow(Math.pow(Math.abs(c), 3.65) + Math.pow(Math.abs(s), 3.65), -1 / 3.65);
        const outMask = side === 0 ? Math.max(0, s) : Math.max(0, c * side);
        const keel = Math.pow(outMask, 3.8) * depth * 0.42 * Math.sin(t * Math.PI);
        const innerFlat = (side === 0 ? s < 0 : c * side < 0) ? 0.36 : 1.0;
        const ao =
          0.99 -
          (side === 0 ? Math.max(0, -s) : Math.max(0, -c * side)) * 0.32 -
          (isSeam ? 0.48 : 0) +
          Math.pow(outMask, 2) * 0.08;
        return {
          rx: c * sq * w * 0.5 * (side !== 0 ? innerFlat : 1.0) + (side !== 0 ? side * keel : 0),
          rz: s * sq * d * 0.5 * (side === 0 ? innerFlat : 1.0) + (side === 0 ? keel : 0),
          ao: THREE.MathUtils.clamp(ao, 0.32, 1.05),
        };
      },
    });
  }

  return createSculptedLoftGeometry(rings, 18, true, true);
}

/**
 * Sculpts an iconic high-backed Bleach Adjuchas/Espada ossified bone cervical gorget collar
 * framing the clavicle-to-neck transition with fluted osteo-ribs and recessed throat shadow AO.
 */
export function createSculptedBoneGorgetGeometry(
  radius: number,
  height: number,
  thickness: number,
): THREE.BufferGeometry {
  const segs = 12;
  const rings: SculptRingSample[] = [];
  const right = new THREE.Vector3(1, 0, 0);
  const forward = new THREE.Vector3(0, 0, 1);

  for (let i = 0; i <= segs; i++) {
    const t = i / segs; // 0 = lower clavicle base embedded into chest, 1 = high swept nape/collar rim
    const y = (t - 0.35) * height;
    const radScale = THREE.MathUtils.lerp(1.16, 0.92, t) + Math.sin(t * Math.PI) * 0.08;
    const zShift = -t * radius * 0.14;

    rings.push({
      center: new THREE.Vector3(0, y, zShift),
      right,
      forward,
      profile: (theta: number) => {
        const c = Math.cos(theta);
        const s = Math.sin(theta);
        // High dramatic swept nape collar in back (-s), dipped U-cut throat notch in front (+s)
        const backLift = Math.max(0, -s);
        const frontDip = Math.max(0, s);
        const ribFlute = Math.cos(theta * 10) * thickness * 0.16 * Math.sin(t * Math.PI);
        const collarR = radius * radScale * (1 + backLift * t * 0.18 - frontDip * t * 0.12) + ribFlute;
        const sideW = collarR * 1.16;
        const depthD = collarR * 0.92;
        const ao =
          0.96 -
          (1 - t) * 0.24 -
          Math.max(0, -Math.cos(theta * 10)) * 0.18 -
          frontDip * 0.12;
        return {
          rx: c * sideW,
          rz: s * depthD,
          ao: THREE.MathUtils.clamp(ao, 0.42, 1.02),
        };
      },
    });
  }

  return createSculptedLoftGeometry(rings, 24, true, true);
}

/**
 * Sculpts a segmented obsidian-chitin iliac waist girdle belt that physically wraps the torso waist,
 * anchoring the frontal pelvic bone chevron and lateral hip-tassets into one cohesive AAA armor set.
 */
export function createSculptedWaistBeltGeometry(
  radiusX: number,
  radiusZ: number,
  height: number,
  thickness: number,
): THREE.BufferGeometry {
  const segs = 12;
  const rings: SculptRingSample[] = [];
  const right = new THREE.Vector3(1, 0, 0);
  const forward = new THREE.Vector3(0, 0, 1);

  for (let i = 0; i <= segs; i++) {
    const t = i / segs; // 0 = lower pelvic edge, 1 = upper waist rim
    const y = (t - 0.5) * height;
    const edgeBevel = Math.sin(t * Math.PI);
    // Slight heroic downward V-dip at the front center buckle
    const rimFlange = (Math.exp(-Math.pow((t - 0.14) / 0.08, 2)) + Math.exp(-Math.pow((t - 0.86) / 0.08, 2))) * 0.28;

    rings.push({
      center: new THREE.Vector3(0, y, 0),
      right,
      forward,
      profile: (theta: number) => {
        const c = Math.cos(theta);
        const s = Math.sin(theta);
        const frontMask = Math.max(0, s);
        const sq = Math.pow(Math.pow(Math.abs(c), 2.55) + Math.pow(Math.abs(s), 2.55), -1 / 2.55);
        // 8 segmented armored belt plates with deep recessed obsidian seams + prominent frontal buckle clasp
        const plateSeg = Math.cos(theta * 8);
        const seamCut = Math.max(0, -plateSeg) * 0.34;
        const frontBuckle = Math.pow(frontMask, 5) * 0.55 * edgeBevel;
        const radialBoost = thickness * (0.45 + 0.55 * edgeBevel + rimFlange + frontBuckle - seamCut * 0.42);
        const ao =
          0.95 -
          seamCut * 0.48 -
          (1 - edgeBevel) * 0.26 +
          frontBuckle * 0.12 +
          rimFlange * 0.1;
        return {
          rx: c * sq * (radiusX + radialBoost),
          rz: s * sq * (radiusZ + radialBoost),
          ao: THREE.MathUtils.clamp(ao, 0.36, 1.04),
        };
      },
    });
  }

  return createSculptedLoftGeometry(rings, 28, true, true);
}

/**
 * Sculpts a sweeping, multi-lame half-cuirass pectoral breastplate (`side = -1 | 1`)
 * that curves around the ribcage and cleanly frames the central Hollow Hole without pillowy spheres.
 */
export function createSculptedBreastplateHalfGeometry(
  width: number,
  height: number,
  depth: number,
  side: -1 | 1,
): THREE.BufferGeometry {
  const segs = 18;
  const rings: SculptRingSample[] = [];
  const right = new THREE.Vector3(1, 0, 0);
  const forward = new THREE.Vector3(0, 0, 1);

  for (let i = 0; i <= segs; i++) {
    const t = i / segs; // 0 = razor lower costal rib dagger point, 1 = high angular clavicle wing crest
    const env = Math.sin(Math.pow(t, 0.68) * Math.PI);
    const y = (t - 0.5) * height;

    // 3 deep overlapping carved anime siege-plate lames with crisp recessed shadow seams
    const lamePhase = (t * 3.0) % 1;
    const isSeam = lamePhase < 0.2 && t > 0.1 && t < 0.9;
    const lameStep = (1 - lamePhase) * 0.23 * env - (isSeam ? 0.14 * env : 0);

    // Sharp V-cut siege cuirass silhouette: razor costal dagger bottom widening sharply to angular shoulder wing
    const vProfile =
      t < 0.22
        ? THREE.MathUtils.lerp(0.2, 0.78, Math.pow(t / 0.22, 0.82))
        : t < 0.78
          ? THREE.MathUtils.lerp(0.78, 1.16, (t - 0.22) / 0.56)
          : THREE.MathUtils.lerp(1.16, 0.52, Math.pow((t - 0.78) / 0.22, 1.15));

    // Sweeps aggressively outward laterally toward the deltoid & curves crisply around the ribcage
    const xSweep = side * (THREE.MathUtils.lerp(-width * 0.08, width * 0.2, t) + Math.sin(t * Math.PI) * width * 0.06);
    const zCurve = Math.sin(t * Math.PI) * depth * 0.36 - Math.pow(t, 1.55) * depth * 0.14;

    const w = width * vProfile * (1 + lameStep * 0.45);
    const d = depth * (0.3 + 0.7 * Math.pow(env, 0.52)) * (1 + lameStep);

    rings.push({
      center: new THREE.Vector3(xSweep, y, zCurve),
      right,
      forward,
      profile: (theta: number) => {
        const c = Math.cos(theta);
        const s = Math.sin(theta);
        const frontMask = Math.max(0, s);
        const lateralSide = Math.max(0, c * side);
        const medialSide = Math.max(0, -c * side);
        // Razor-chamfered hexagonal/octagonal anime cuirass bevel (ZERO round egg-pad softness!)
        const sq = Math.pow(Math.pow(Math.abs(c), 3.85) + Math.pow(Math.abs(s), 3.85), -1 / 3.85);
        // Sweeping lateral rib wrap + sharp diagonal pectoral battle-keel + bold raised medial bezel framing Hollow Hole
        const ribWrap = -Math.pow(lateralSide, 2.2) * depth * 0.62 * env;
        const diagCenter = 0.08 + (t - 0.45) * 0.36;
        const pecCrest = Math.exp(-Math.pow((c * side - diagCenter) / 0.24, 2)) * frontMask * depth * 0.54 * env;
        const bevelGroove = Math.exp(-Math.pow((c * side - diagCenter + 0.34) / 0.12, 2)) * frontMask * depth * 0.14 * env;
        const medialRim = Math.pow(medialSide, 2.6) * frontMask * depth * 0.24 * env;
        const innerFlat = s < 0 ? 0.4 : 1.0;
        const ao =
          0.99 -
          Math.max(0, -s) * 0.3 -
          (isSeam ? 0.48 : 0) -
          (bevelGroove > 0.008 ? 0.24 : 0) -
          medialSide * 0.14 +
          Math.pow(frontMask, 2) * 0.09;
        return {
          rx: c * sq * w * 0.5,
          rz: s * sq * d * 0.5 * innerFlat + pecCrest - bevelGroove + medialRim + ribWrap,
          ao: THREE.MathUtils.clamp(ao, 0.3, 1.05),
        };
      },
    });
  }

  return createSculptedLoftGeometry(rings, 22, true, true);
}

/**
 * Sculpts a ribbed obsidian-chitin / tendon joint armor sleeve wrapping elbows, knees, wrists,
 * and ankles for true AAA 3-material separation (flesh -> dark chitin sleeve -> carved bone guard).
 */
export function createSculptedJointSleeveGeometry(
  radius: number,
  height: number,
  flareTop = 1.18,
  flareBot = 1.14,
): THREE.BufferGeometry {
  const segs = 12;
  const rings: SculptRingSample[] = [];
  const right = new THREE.Vector3(1, 0, 0);
  const forward = new THREE.Vector3(0, 0, 1);

  for (let i = 0; i <= segs; i++) {
    const t = i / segs;
    const y = (t - 0.5) * height;
    const topRim = Math.exp(-Math.pow((t - 0.86) / 0.12, 2)) * (flareTop - 1.0);
    const botRim = Math.exp(-Math.pow((t - 0.14) / 0.12, 2)) * (flareBot - 1.0);
    // 3 crisp corrugated chitin flexion ribs in the middle (clean outward relief, zero skin z-fighting!)
    const ribWave = Math.sin(t * Math.PI * 6) * 0.045 * Math.sin(t * Math.PI);
    const endTaper = i === 0 || i === segs ? 0.88 : 1.0;
    const ringR = radius * (1.0 + topRim + botRim + ribWave) * endTaper;

    rings.push({
      center: new THREE.Vector3(0, y, 0),
      right,
      forward,
      profile: (theta: number) => {
        const c = Math.cos(theta);
        const s = Math.sin(theta);
        // Faceted octagonal chitin strapping cross-section
        const facet = 1.0 + Math.cos(theta * 8) * 0.038;
        const frontCrest = Math.pow(Math.max(0, s), 3) * 0.12 * Math.sin(t * Math.PI);
        const r = ringR * (facet + frontCrest);
        const ao =
          0.92 -
          Math.max(0, -ribWave) * 3.2 -
          (i === 0 || i === segs ? 0.22 : 0) +
          (topRim + botRim) * 0.35;
        return {
          rx: c * r * 0.94,
          rz: s * r * 1.06,
          ao: THREE.MathUtils.clamp(ao, 0.42, 1.02),
        };
      },
    });
  }

  return createSculptedLoftGeometry(rings, 18, true, true);
}

/**
 * Sculpts a crescent Bleach Vasto-Lorde / Arrancar under-bust bone demi-cup (`side = -1 | 1`)
 * that hugs the lower inframammary fold and outer contour of each breast while leaving
 * the 3D cleavage valley and upper/front breast domes prominent and unoccluded.
 */
export function createSculptedUnderBustCupGeometry(
  width: number,
  height: number,
  depth: number,
  side: -1 | 1,
): THREE.BufferGeometry {
  const segs = 18;
  const rings: SculptRingSample[] = [];
  const right = new THREE.Vector3(1, 0, 0);
  const forward = new THREE.Vector3(0, 0, 1);

  for (let i = 0; i <= segs; i++) {
    const t = i / segs; // 0 = inner sternum clasp point, 0.38 = deep lower-breast cradle, 1 = swept outer rib wing tip
    const env = Math.sin(Math.pow(t, 0.72) * Math.PI);
    const y = (t - 0.45) * height;

    // Crescent sweep from medial sternum clasp outward around the bottom hemisphere of the breast to the lateral ribcage
    const xSweep =
      side *
      (THREE.MathUtils.lerp(-width * 0.36, width * 0.46, Math.pow(t, 0.86)) +
        Math.sin(t * Math.PI) * width * 0.14);
    const zCurve =
      Math.sin(Math.pow(t, 0.78) * Math.PI) * depth * 0.62 - Math.pow(t, 1.85) * depth * 0.54;

    // 3 overlapping carved bone lames along the crescent cup
    const lamePhase = (t * 3.0) % 1;
    const isSeam = lamePhase < 0.18 && t > 0.12 && t < 0.88;
    const lameStep = (1 - lamePhase) * 0.18 * env - (isSeam ? 0.10 * env : 0);

    const cupWidthProfile =
      0.16 + 0.84 * env * (1.0 + 0.28 * Math.exp(-Math.pow((t - 0.36) / 0.24, 2)));
    const w = width * 0.46 * cupWidthProfile * (1 + lameStep * 0.35);
    const d = depth * (0.26 + 0.68 * Math.pow(env, 0.55)) * (1 + lameStep * 0.65);

    rings.push({
      center: new THREE.Vector3(xSweep, y, zCurve),
      right,
      forward,
      profile: (theta: number) => {
        const c = Math.cos(theta);
        const s = Math.sin(theta);
        const frontMask = Math.max(0, s);
        const lateralSide = Math.max(0, c * side);
        const sq = Math.pow(Math.pow(Math.abs(c), 3.2) + Math.pow(Math.abs(s), 3.2), -1 / 3.2);

        // Fluted bone keel on the front-lower edge + upward-cupping lip that cradles the breast hemisphere
        const cupCrest =
          Math.exp(-Math.pow((c * side - 0.12) / 0.32, 2)) * frontMask * depth * 0.34 * env;
        const fluteGroove =
          Math.exp(-Math.pow((c * side + 0.18) / 0.14, 2)) * frontMask * depth * 0.11 * env;
        const ribWrap = -Math.pow(lateralSide, 2.1) * depth * 0.36 * env;
        const innerFlat = s < 0 ? 0.42 : 1.0;

        const ao =
          0.98 -
          Math.max(0, -s) * 0.28 -
          (isSeam ? 0.42 : 0) -
          (fluteGroove > 0.005 ? 0.22 : 0) +
          Math.pow(frontMask, 2) * 0.08;

        return {
          rx: c * sq * w * 0.5,
          rz: s * sq * d * 0.5 * innerFlat + cupCrest - fluteGroove + ribWrap,
          ao: THREE.MathUtils.clamp(ao, 0.34, 1.05),
        };
      },
    });
  }

  return createSculptedLoftGeometry(rings, 20, true, true);
}


