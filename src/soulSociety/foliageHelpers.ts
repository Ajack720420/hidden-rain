import * as THREE from 'three';
import { SoulSocietyMaterialPalette } from './mangaMaterials';
import { makeInkedMesh } from './geometryHelpers';

export interface AnimeFoliageTextureBundle {
  zelkovaMap: THREE.CanvasTexture;
  sakuraMap: THREE.CanvasTexture;
  bambooMap: THREE.CanvasTexture;
  cedarMap: THREE.CanvasTexture;
  fernMap: THREE.CanvasTexture;
  huecoCrystalMap: THREE.CanvasTexture;
  dispose: () => void;
}

/** Deterministic PRNG so every procedural botanical texture and canopy layout is 100% repeatable. */
export function mulberry32(seed: number): () => number {
  let a = seed >>> 0;
  return () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function finalizeAlphaTexture(canvas: HTMLCanvasElement): THREE.CanvasTexture {
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.ClampToEdgeWrapping;
  tex.wrapT = THREE.ClampToEdgeWrapping;
  tex.anisotropy = 4;
  tex.needsUpdate = true;
  return tex;
}

/**
 * Draws a single hand-painted anime leaf (pointed teardrop with crisp ink outline & center vein).
 */
function drawAnimeLeaf(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  len: number,
  wid: number,
  angle: number,
  fill: string,
  highlight: string,
  inkColor: string,
) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(angle);

  ctx.beginPath();
  ctx.moveTo(0, len * 0.45);
  ctx.bezierCurveTo(-wid, len * 0.16, -wid * 0.85, -len * 0.25, 0, -len * 0.58);
  ctx.bezierCurveTo(wid * 0.85, -len * 0.25, wid, len * 0.16, 0, len * 0.45);
  ctx.closePath();

  ctx.fillStyle = fill;
  ctx.fill();

  // Soft sunlit anime brush highlight on upper half of leaf
  ctx.beginPath();
  ctx.moveTo(-wid * 0.12, len * 0.14);
  ctx.bezierCurveTo(-wid * 0.54, -len * 0.08, -wid * 0.32, -len * 0.36, 0, -len * 0.52);
  ctx.bezierCurveTo(wid * 0.14, -len * 0.22, wid * 0.08, 0, -wid * 0.12, len * 0.14);
  ctx.closePath();
  ctx.fillStyle = highlight;
  ctx.fill();

  // Hand-inked manga botanical silhouette & delicate center midrib
  ctx.strokeStyle = inkColor;
  ctx.lineWidth = Math.max(1.8, wid * 0.085);
  ctx.lineJoin = 'round';
  ctx.beginPath();
  ctx.moveTo(0, len * 0.45);
  ctx.bezierCurveTo(-wid, len * 0.16, -wid * 0.85, -len * 0.25, 0, -len * 0.58);
  ctx.bezierCurveTo(wid * 0.85, -len * 0.25, wid, len * 0.16, 0, len * 0.45);
  ctx.stroke();

  ctx.strokeStyle = inkColor;
  ctx.globalAlpha = 0.44;
  ctx.lineWidth = Math.max(1.2, wid * 0.05);
  ctx.beginPath();
  ctx.moveTo(0, len * 0.36);
  ctx.lineTo(0, -len * 0.36);
  ctx.stroke();
  ctx.restore();
}

/**
 * Draws a single 5-petal Japanese Sakura cherry blossom with notched petals,
 * soft watercolor gradient, warm rose stamens, and refined anime ink linework.
 */
function drawSakuraBlossom(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  radius: number,
  rot: number,
  baseFill: string,
  tipFill: string,
  inkColor: string,
  inkAlpha = 0.72,
) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(rot);

  for (let p = 0; p < 5; p++) {
    ctx.save();
    ctx.rotate((p / 5) * Math.PI * 2);

    const grad = ctx.createLinearGradient(0, 0, 0, -radius);
    grad.addColorStop(0, baseFill);
    grad.addColorStop(0.58, tipFill);
    grad.addColorStop(1, '#fffafc');

    ctx.beginPath();
    ctx.moveTo(0, -radius * 0.05);
    ctx.bezierCurveTo(-radius * 0.54, -radius * 0.26, -radius * 0.6, -radius * 0.84, -radius * 0.16, -radius);
    // Authentic sakura petal notch
    ctx.lineTo(0, -radius * 0.82);
    ctx.lineTo(radius * 0.16, -radius);
    ctx.bezierCurveTo(radius * 0.6, -radius * 0.84, radius * 0.54, -radius * 0.26, 0, -radius * 0.05);
    ctx.closePath();

    ctx.fillStyle = grad;
    ctx.fill();

    ctx.save();
    ctx.globalAlpha = inkAlpha;
    ctx.strokeStyle = inkColor;
    ctx.lineWidth = Math.max(1.3, radius * 0.048);
    ctx.lineJoin = 'round';
    ctx.stroke();
    ctx.restore();
    ctx.restore();
  }

  // Deep rose-carmine floral cup & delicate golden-cream anthers
  ctx.beginPath();
  ctx.arc(0, 0, radius * 0.17, 0, Math.PI * 2);
  ctx.fillStyle = '#d44c7a';
  ctx.fill();

  ctx.strokeStyle = '#ffdf9e';
  ctx.lineWidth = Math.max(1.0, radius * 0.032);
  ctx.fillStyle = '#fff0b3';
  for (let s = 0; s < 6; s++) {
    const a = (s / 6) * Math.PI * 2 + 0.25;
    const sx = Math.cos(a) * radius * 0.26;
    const sy = Math.sin(a) * radius * 0.26;
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(sx, sy);
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(sx, sy, radius * 0.052, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
}

/**
 * Draws an authentic Japanese Sugi Cedar / Kuromatsu Black Pine needle-fan rosette
 * (dozens of fine radiating curved conifer needles instead of flat broad leaves!).
 */
function drawJapanesePineNeedleFan(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  radius: number,
  baseAngle: number,
  fanSpread: number,
  needleCount: number,
  darkFill: string,
  midFill: string,
  tipFill: string,
  inkColor: string,
  rng: () => number,
) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(baseAngle);

  // Subtle soft woody sheath bud at base of needle fan
  ctx.fillStyle = '#3d281f';
  ctx.beginPath();
  ctx.arc(0, 0, Math.max(3.5, radius * 0.09), 0, Math.PI * 2);
  ctx.fill();

  for (let i = 0; i < needleCount; i++) {
    const t = needleCount === 1 ? 0 : i / (needleCount - 1) - 0.5;
    const ang = t * fanSpread + (rng() - 0.5) * 0.1;
    const len = radius * (0.76 + (1 - Math.abs(t) * 0.55) * 0.28 + (rng() - 0.5) * 0.14);
    const w = Math.max(2.6, radius * 0.052);
    const bend = (t * 0.22 + (rng() - 0.5) * 0.14) * len;

    ctx.save();
    ctx.rotate(ang);

    const grad = ctx.createLinearGradient(0, 0, len, 0);
    grad.addColorStop(0, darkFill);
    grad.addColorStop(0.56, midFill);
    grad.addColorStop(1, tipFill);

    ctx.beginPath();
    ctx.moveTo(0, -w * 0.45);
    ctx.quadraticCurveTo(len * 0.52, bend - w * 0.55, len, bend);
    ctx.quadraticCurveTo(len * 0.52, bend + w * 0.55, 0, w * 0.45);
    ctx.closePath();

    ctx.fillStyle = grad;
    ctx.fill();

    ctx.strokeStyle = inkColor;
    ctx.globalAlpha = 0.58;
    ctx.lineWidth = 1.15;
    ctx.stroke();
    ctx.restore();
  }
  ctx.restore();
}

/**
 * Generates 6 high-resolution (512x512) hand-painted AAA anime gouache alpha-cutout foliage textures:
 * 1. zelkovaMap: lush Japanese broadleaf cluster
 * 2. sakuraMap: rich 4-value-tier billowing 5-petal cherry blossom clusters & buds
 * 3. bambooMap: arching feathery lanceolate bamboo frond sprays with sunlit jade-gold tips
 * 4. cedarMap: authentic Japanese Sugi Cedar & Kuromatsu Pine radiating needle-fan rosettes
 * 5. fernMap: arching pinnate Japanese woodland fern fronds (*shida*) for mossy ground cover
 * 6. huecoCrystalMap: moonlit Hueco Mundo petrified quartz frost-thorns & glowing cyan crystal shards
 */
export function createAnimeFoliageTextures(): AnimeFoliageTextureBundle {
  const size = 512;

  // --- 1. ZELKOVA BROADLEAF CLUSTER ---
  const zCanvas = document.createElement('canvas');
  zCanvas.width = size;
  zCanvas.height = size;
  const zCtx = zCanvas.getContext('2d')!;
  const zRng = mulberry32(4109);

  for (let i = 0; i < 18; i++) {
    const a = (i / 18) * Math.PI * 2 + zRng() * 0.35;
    const d = 24 + zRng() * 102;
    drawAnimeLeaf(
      zCtx,
      size * 0.5 + Math.cos(a) * d,
      size * 0.5 + Math.sin(a) * d,
      118 + zRng() * 42,
      46 + zRng() * 18,
      a + Math.PI * 0.5 + (zRng() - 0.5) * 0.65,
      '#246434',
      '#388645',
      '#102618',
    );
  }
  for (let i = 0; i < 26; i++) {
    const a = (i / 26) * Math.PI * 2 + zRng() * 0.28;
    const d = 50 + zRng() * 120;
    drawAnimeLeaf(
      zCtx,
      size * 0.5 + Math.cos(a) * d,
      size * 0.5 + Math.sin(a) * d,
      100 + zRng() * 36,
      38 + zRng() * 14,
      a + Math.PI * 0.5 + (zRng() - 0.5) * 0.55,
      i % 3 === 0 ? '#2b823c' : '#3a9b46',
      '#68c758',
      '#112919',
    );
  }
  for (let i = 0; i < 20; i++) {
    const a = (i / 20) * Math.PI * 2 + zRng() * 0.35;
    const d = 28 + zRng() * 138;
    drawAnimeLeaf(
      zCtx,
      size * 0.5 + Math.cos(a) * d,
      size * 0.46 + Math.sin(a) * d,
      84 + zRng() * 32,
      31 + zRng() * 12,
      a + Math.PI * 0.5 + (zRng() - 0.5) * 0.6,
      '#51b84d',
      '#94e66a',
      '#14301d',
    );
  }

  // --- 2. AAA SAKURA CHERRY BLOSSOM CLUSTER ---
  const sCanvas = document.createElement('canvas');
  sCanvas.width = size;
  sCanvas.height = size;
  const sCtx = sCanvas.getContext('2d')!;
  const sRng = mulberry32(9923);

  // Lush soft watercolor pink-rose inner backing petals (eliminates harsh alpha gaps)
  for (let b = 0; b < 14; b++) {
    const a = (b / 14) * Math.PI * 2 + sRng() * 0.4;
    const d = 20 + sRng() * 78;
    const bx = size * 0.5 + Math.cos(a) * d;
    const by = size * 0.52 + Math.sin(a) * d;
    const br = 54 + sRng() * 28;
    const bgGrad = sCtx.createRadialGradient(bx, by, 6, bx, by, br);
    bgGrad.addColorStop(0, '#c85382');
    bgGrad.addColorStop(0.7, '#e27ca6');
    bgGrad.addColorStop(1, 'rgba(242,148,186,0)');
    sCtx.fillStyle = bgGrad;
    sCtx.beginPath();
    sCtx.arc(bx, by, br, 0, Math.PI * 2);
    sCtx.fill();
  }

  // Fine dark cherry branchlets weaving through the blossom cloud
  sCtx.strokeStyle = '#3d202b';
  sCtx.lineWidth = 6.5;
  sCtx.lineCap = 'round';
  for (let t = 0; t < 5; t++) {
    const ang = (t / 5) * Math.PI * 2 + 0.35;
    sCtx.beginPath();
    sCtx.moveTo(size * 0.5, size * 0.56);
    sCtx.quadraticCurveTo(
      size * 0.5 + Math.cos(ang + 0.25) * 68,
      size * 0.5 + Math.sin(ang + 0.25) * 68,
      size * 0.5 + Math.cos(ang) * 138,
      size * 0.5 + Math.sin(ang) * 138,
    );
    sCtx.stroke();
  }

  // Tier 1: Deep carmine-rose back blossoms for rich Makoto Shinkai / Bleach color depth
  for (let i = 0; i < 20; i++) {
    const a = (i / 20) * Math.PI * 2 + sRng() * 0.35;
    const d = 28 + sRng() * 124;
    drawSakuraBlossom(
      sCtx,
      size * 0.5 + Math.cos(a) * d,
      size * 0.53 + Math.sin(a) * d,
      52 + sRng() * 20,
      sRng() * Math.PI * 2,
      '#a83568',
      '#db6496',
      '#521530',
      0.72,
    );
  }
  // Tier 2: Vibrant sakura-pink mid blossoms
  for (let i = 0; i < 24; i++) {
    const a = (i / 24) * Math.PI * 2 + sRng() * 0.3;
    const d = 18 + sRng() * 144;
    drawSakuraBlossom(
      sCtx,
      size * 0.5 + Math.cos(a) * d,
      size * 0.49 + Math.sin(a) * d,
      44 + sRng() * 17,
      sRng() * Math.PI * 2,
      '#d9558b',
      '#ffa2c8',
      '#611e3c',
      0.66,
    );
  }
  // Tier 3: Luminous sunlit blush-pink foreground blossoms (crisp definition without white washout)
  for (let i = 0; i < 16; i++) {
    const a = (i / 16) * Math.PI * 2 + sRng() * 0.38;
    const d = 10 + sRng() * 116;
    drawSakuraBlossom(
      sCtx,
      size * 0.5 + Math.cos(a) * d,
      size * 0.44 + Math.sin(a) * d,
      36 + sRng() * 14,
      sRng() * Math.PI * 2,
      '#f082b0',
      '#ffd6e8',
      '#732849',
      0.6,
    );
  }
  // Delicate rosy unopened cherry buds + fluttering outer rim petals
  for (let p = 0; p < 16; p++) {
    const a = (p / 16) * Math.PI * 2 + sRng() * 0.32;
    const d = 160 + sRng() * 48;
    sCtx.save();
    sCtx.translate(size * 0.5 + Math.cos(a) * d, size * 0.5 + Math.sin(a) * d);
    sCtx.rotate(sRng() * Math.PI * 2);
    if (p % 3 === 0) {
      // Unopened deep-rose sakura bud
      sCtx.beginPath();
      sCtx.ellipse(0, 0, 12, 7.5, 0, 0, Math.PI * 2);
      sCtx.fillStyle = '#cf4c80';
      sCtx.fill();
      sCtx.strokeStyle = '#5c1f3a';
      sCtx.lineWidth = 1.6;
      sCtx.stroke();
    } else {
      // Notched delicate outer petal
      sCtx.beginPath();
      sCtx.moveTo(-12, 0);
      sCtx.quadraticCurveTo(0, -11, 13, -3);
      sCtx.lineTo(8, 0);
      sCtx.lineTo(13, 3);
      sCtx.quadraticCurveTo(0, 11, -12, 0);
      sCtx.closePath();
      sCtx.fillStyle = '#ffeaf3';
      sCtx.fill();
      sCtx.strokeStyle = '#75334f';
      sCtx.lineWidth = 1.5;
      sCtx.stroke();
    }
    sCtx.restore();
  }

  // --- 3. AAA BAMBOO FROND SPRAY ---
  const bCanvas = document.createElement('canvas');
  bCanvas.width = size;
  bCanvas.height = size;
  const bCtx = bCanvas.getContext('2d')!;
  const bRng = mulberry32(7331);

  const drawBambooBlade = (
    bx: number,
    by: number,
    length: number,
    width: number,
    angle: number,
    fill: string,
    mid: string,
    tip: string,
    curveBend: number,
  ) => {
    bCtx.save();
    bCtx.translate(bx, by);
    bCtx.rotate(angle);
    const grad = bCtx.createLinearGradient(0, 0, length, 0);
    grad.addColorStop(0, fill);
    grad.addColorStop(0.55, mid);
    grad.addColorStop(1, tip);

    bCtx.beginPath();
    bCtx.moveTo(0, 0);
    bCtx.quadraticCurveTo(length * 0.36, curveBend - width, length, curveBend * 1.4);
    bCtx.quadraticCurveTo(length * 0.36, curveBend + width, 0, 0);
    bCtx.closePath();
    bCtx.fillStyle = grad;
    bCtx.fill();

    bCtx.strokeStyle = '#0e2817';
    bCtx.lineWidth = 2.0;
    bCtx.stroke();

    // Fine sunlit central bamboo blade vein
    bCtx.strokeStyle = '#b9f08a';
    bCtx.globalAlpha = 0.42;
    bCtx.lineWidth = 1.25;
    bCtx.beginPath();
    bCtx.moveTo(8, 0);
    bCtx.quadraticCurveTo(length * 0.42, curveBend, length * 0.88, curveBend * 1.25);
    bCtx.stroke();
    bCtx.restore();
  };

  // Delicate arching jade bamboo branchlets radiating from bottom-left node origin
  bCtx.strokeStyle = '#214d28';
  bCtx.lineWidth = 5.0;
  bCtx.lineCap = 'round';
  const stems: Array<{ sx: number; sy: number; ex: number; ey: number; spread: number }> = [
    { sx: 68, sy: 386, ex: 342, ey: 118, spread: -0.62 },
    { sx: 84, sy: 378, ex: 418, ey: 224, spread: -0.22 },
    { sx: 82, sy: 392, ex: 396, ey: 344, spread: 0.18 },
    { sx: 102, sy: 348, ex: 242, ey: 78, spread: -1.04 },
    { sx: 96, sy: 406, ex: 318, ey: 444, spread: 0.46 },
  ];
  for (const st of stems) {
    bCtx.beginPath();
    bCtx.moveTo(st.sx, st.sy);
    bCtx.quadraticCurveTo((st.sx + st.ex) * 0.48, (st.sy + st.ey) * 0.44, st.ex, st.ey);
    bCtx.stroke();

    const leafNodes = [0.36, 0.62, 0.84, 0.98];
    for (const t of leafNodes) {
      const nx = THREE.MathUtils.lerp(st.sx, st.ex, t);
      const ny = THREE.MathUtils.lerp(st.sy, st.ey, t);
      const fanCount = t > 0.75 ? 6 : 5;
      for (let f = 0; f < fanCount; f++) {
        const offset = (f - (fanCount - 1) * 0.5) * 0.3;
        const bladeAng = st.spread + offset + (bRng() - 0.5) * 0.14;
        const len = 98 + bRng() * 58;
        const wid = 11.5 + bRng() * 5.0;
        const bend = 8 + bRng() * 14;
        const tone = (f + Math.floor(t * 10)) % 3;
        drawBambooBlade(
          nx,
          ny,
          len,
          wid,
          bladeAng,
          tone === 0 ? '#1d5e31' : tone === 1 ? '#2e843f' : '#4aa84d',
          tone === 0 ? '#2e7e40' : tone === 1 ? '#4eb34f' : '#78cf5e',
          tone === 0 ? '#57b85a' : tone === 1 ? '#92df6d' : '#c7f589',
          bend,
        );
      }
    }
  }

  // --- 4. AAA JAPANESE SHRINE CEDAR (SUGI) & BLACK PINE NEEDLE BOUGH ---
  const cCanvas = document.createElement('canvas');
  cCanvas.width = size;
  cCanvas.height = size;
  const cCtx = cCanvas.getContext('2d')!;
  const cRng = mulberry32(5507);

  // Lush deep forest-pine inner shadow core (pure conifer green — ZERO blotchy brown center!)
  const coreGrad = cCtx.createRadialGradient(size * 0.5, size * 0.52, 16, size * 0.5, size * 0.5, 164);
  coreGrad.addColorStop(0, '#0d2e1e');
  coreGrad.addColorStop(0.6, '#154229');
  coreGrad.addColorStop(1, 'rgba(21,66,41,0)');
  cCtx.fillStyle = coreGrad;
  cCtx.beginPath();
  cCtx.arc(size * 0.5, size * 0.5, 164, 0, Math.PI * 2);
  cCtx.fill();

  // 4 Concentric dense tiers of authentic radiating Japanese pine/cedar needle-fan rosettes covering center to edge!
  const pineFanTiers = [
    {
      count: 14,
      rMin: 6,
      rMax: 72,
      rad: 98,
      needles: 13,
      dark: '#0c2b1c',
      mid: '#17482c',
      tip: '#296c3e',
    },
    {
      count: 18,
      rMin: 56,
      rMax: 126,
      rad: 90,
      needles: 13,
      dark: '#144229',
      mid: '#266b3c',
      tip: '#48994f',
    },
    {
      count: 18,
      rMin: 82,
      rMax: 148,
      rad: 76,
      needles: 11,
      dark: '#1d5934',
      mid: '#388747',
      tip: '#69bd5c',
    },
    {
      count: 12,
      rMin: 12,
      rMax: 92,
      rad: 68,
      needles: 10,
      dark: '#266c3d',
      mid: '#4aa152',
      tip: '#8cd96e',
    },
  ];
  for (const tier of pineFanTiers) {
    for (let i = 0; i < tier.count; i++) {
      const a = (i / tier.count) * Math.PI * 2 + cRng() * 0.34;
      const d = tier.rMin + cRng() * (tier.rMax - tier.rMin);
      const fx = size * 0.5 + Math.cos(a) * d;
      const fy = size * 0.5 + Math.sin(a) * d;
      drawJapanesePineNeedleFan(
        cCtx,
        fx,
        fy,
        tier.rad + cRng() * 18,
        a + (cRng() - 0.5) * 0.55,
        1.68,
        tier.needles,
        tier.dark,
        tier.mid,
        tier.tip,
        '#081c12',
        cRng,
      );
    }
  }

  // --- 5. JAPANESE WOODLAND FERN FROND (SHIDA) ---
  const fCanvas = document.createElement('canvas');
  fCanvas.width = size;
  fCanvas.height = size;
  const fCtx = fCanvas.getContext('2d')!;
  const fRng = mulberry32(8219);

  // Arching deep emerald central rachis stem
  fCtx.strokeStyle = '#12381c';
  fCtx.lineWidth = 8.5;
  fCtx.lineCap = 'round';
  fCtx.beginPath();
  fCtx.moveTo(size * 0.5, size * 0.94);
  fCtx.quadraticCurveTo(size * 0.48, size * 0.48, size * 0.52, size * 0.06);
  fCtx.stroke();

  // 14 paired lush deep-emerald pinnate fern leaflets popping crisply against sunlit moss
  const pinnaePairs = 14;
  for (let i = 0; i < pinnaePairs; i++) {
    const t = i / (pinnaePairs - 1);
    const py = THREE.MathUtils.lerp(size * 0.86, size * 0.12, t);
    const px = size * 0.5 + Math.sin(t * Math.PI) * -6;
    const envelope = Math.sin(Math.pow(t, 0.72) * Math.PI * 0.94) * 0.88 + 0.12;
    const leafletLen = (54 + envelope * 144) * (0.94 + fRng() * 0.12);
    const leafletWid = 14 + envelope * 17;

    for (const side of [-1, 1]) {
      const ang = side * (Math.PI * 0.44 - t * 0.24) + (fRng() - 0.5) * 0.08;
      fCtx.save();
      fCtx.translate(px, py);
      fCtx.rotate(ang - Math.PI * 0.5);

      const grad = fCtx.createLinearGradient(0, 0, leafletLen, 0);
      grad.addColorStop(0, '#124523');
      grad.addColorStop(0.55, '#256e35');
      grad.addColorStop(1, '#58b34e');

      fCtx.beginPath();
      fCtx.moveTo(0, -leafletWid * 0.44);
      fCtx.quadraticCurveTo(leafletLen * 0.46, -leafletWid * 0.8, leafletLen, 0);
      fCtx.quadraticCurveTo(leafletLen * 0.46, leafletWid * 0.8, 0, leafletWid * 0.44);
      fCtx.closePath();
      fCtx.fillStyle = grad;
      fCtx.fill();

      fCtx.strokeStyle = '#092112';
      fCtx.lineWidth = 2.4;
      fCtx.stroke();
      fCtx.restore();
    }
  }

  // --- 6. HUECO MUNDO MOONLIT QUARTZ FROST-THORNS & CRYSTALLINE SHARDS ---
  const hCanvas = document.createElement('canvas');
  hCanvas.width = size;
  hCanvas.height = size;
  const hCtx = hCanvas.getContext('2d')!;
  const hRng = mulberry32(6061);

  const drawQuartzThornShard = (
    qx: number,
    qy: number,
    len: number,
    wid: number,
    angle: number,
    isCyan: boolean,
  ) => {
    hCtx.save();
    hCtx.translate(qx, qy);
    hCtx.rotate(angle);

    // Split faceted hexagonal crystal blade: sunlit ivory/cyan left facet + cool lunar-slate right facet
    const leftGrad = hCtx.createLinearGradient(0, 0, len, 0);
    leftGrad.addColorStop(0, isCyan ? '#58c7dc' : '#cbd4e8');
    leftGrad.addColorStop(0.6, isCyan ? '#9ef2ff' : '#f4f7ff');
    leftGrad.addColorStop(1, '#ffffff');

    const rightGrad = hCtx.createLinearGradient(0, 0, len, 0);
    rightGrad.addColorStop(0, isCyan ? '#246c8a' : '#7b87a8');
    rightGrad.addColorStop(0.65, isCyan ? '#4ea6c4' : '#b7c2dc');
    rightGrad.addColorStop(1, isCyan ? '#c9f8ff' : '#eef2ff');

    // Left sunlit facet
    hCtx.beginPath();
    hCtx.moveTo(0, 0);
    hCtx.lineTo(len * 0.24, -wid);
    hCtx.lineTo(len, 0);
    hCtx.closePath();
    hCtx.fillStyle = leftGrad;
    hCtx.fill();

    // Right moon-shadow facet
    hCtx.beginPath();
    hCtx.moveTo(0, 0);
    hCtx.lineTo(len * 0.24, wid);
    hCtx.lineTo(len, 0);
    hCtx.closePath();
    hCtx.fillStyle = rightGrad;
    hCtx.fill();

    // Crisp manga-ink crystalline facet outline + central ridge specular line
    hCtx.strokeStyle = '#181e30';
    hCtx.lineWidth = 2.1;
    hCtx.lineJoin = 'miter';
    hCtx.beginPath();
    hCtx.moveTo(0, 0);
    hCtx.lineTo(len * 0.24, -wid);
    hCtx.lineTo(len, 0);
    hCtx.lineTo(len * 0.24, wid);
    hCtx.closePath();
    hCtx.stroke();

    hCtx.strokeStyle = '#ffffff';
    hCtx.globalAlpha = 0.72;
    hCtx.lineWidth = 1.4;
    hCtx.beginPath();
    hCtx.moveTo(len * 0.08, 0);
    hCtx.lineTo(len * 0.94, 0);
    hCtx.stroke();
    hCtx.restore();
  };

  // Asymmetric sweeping gnarled white-bone quartz twig fork fanning from bottom-left to top-right
  // (Eliminates round "dandelion puff" look — reads as razor-sharp Bleach Hueco Mundo crystal bough sprays!)
  hCtx.strokeStyle = '#232e4a';
  hCtx.lineWidth = 8.5;
  hCtx.lineCap = 'round';
  const crystalStems: Array<{ sx: number; sy: number; mx: number; my: number; ex: number; ey: number; dir: number }> = [
    { sx: 76, sy: 422, mx: 205, my: 274, ex: 382, ey: 108, dir: -0.78 },
    { sx: 112, sy: 388, mx: 256, my: 320, ex: 438, ey: 222, dir: -0.42 },
    { sx: 138, sy: 344, mx: 168, my: 212, ex: 244, ey: 74, dir: -1.24 },
    { sx: 162, sy: 368, mx: 298, my: 368, ex: 432, ey: 332, dir: -0.14 },
  ];
  for (const st of crystalStems) {
    // Dark ink edge under bone-white crystal spine
    hCtx.strokeStyle = '#1b243b';
    hCtx.lineWidth = 10;
    hCtx.beginPath();
    hCtx.moveTo(st.sx, st.sy);
    hCtx.quadraticCurveTo(st.mx, st.my, st.ex, st.ey);
    hCtx.stroke();

    hCtx.strokeStyle = '#dfe8f7';
    hCtx.lineWidth = 5.5;
    hCtx.beginPath();
    hCtx.moveTo(st.sx, st.sy);
    hCtx.quadraticCurveTo(st.mx, st.my, st.ex, st.ey);
    hCtx.stroke();

    // Sweeping angular faceted quartz crystal blades sprouting along each branch node
    const nodes = [0.28, 0.52, 0.74, 0.94];
    for (const t of nodes) {
      const omt = 1 - t;
      const nx = omt * omt * st.sx + 2 * omt * t * st.mx + t * t * st.ex;
      const ny = omt * omt * st.sy + 2 * omt * t * st.my + t * t * st.ey;
      const bladeCount = t > 0.7 ? 4 : 3;
      for (let b = 0; b < bladeCount; b++) {
        const fan = (b - (bladeCount - 1) * 0.5) * 0.46;
        const ang = st.dir + fan + (hRng() - 0.5) * 0.18;
        const len = (76 + hRng() * 68) * (1.12 - t * 0.28);
        const wid = (11 + hRng() * 7.5) * (1.06 - t * 0.22);
        drawQuartzThornShard(nx, ny, len, wid, ang, (b + Math.round(t * 10)) % 3 === 0);
      }
    }
  }

  const zelkovaMap = finalizeAlphaTexture(zCanvas);
  const sakuraMap = finalizeAlphaTexture(sCanvas);
  const bambooMap = finalizeAlphaTexture(bCanvas);
  const cedarMap = finalizeAlphaTexture(cCanvas);
  const fernMap = finalizeAlphaTexture(fCanvas);
  const huecoCrystalMap = finalizeAlphaTexture(hCanvas);

  return {
    zelkovaMap,
    sakuraMap,
    bambooMap,
    cedarMap,
    fernMap,
    huecoCrystalMap,
    dispose: () => {
      zelkovaMap.dispose();
      sakuraMap.dispose();
      bambooMap.dispose();
      cedarMap.dispose();
      fernMap.dispose();
      huecoCrystalMap.dispose();
    },
  };
}

export interface TaperedBranchOptions {
  fluteAmp?: number;
  fluteCount?: number;
  twist?: number;
  rootFlare?: number;
  capped?: boolean;
}

/**
 * Builds a tapered organic curved branch/trunk geometry along a 3D CatmullRomCurve3
 * with optional longitudinal bark fluting, helical gnarl twist, root flare, and
 * watertight outward-facing end caps.
 */
export function createTaperedBranchGeometry(
  points: THREE.Vector3[],
  rStart: number,
  rEnd: number,
  tubularSegments = 10,
  radialSegments = 8,
  opts: TaperedBranchOptions = {},
): THREE.BufferGeometry {
  const curve = new THREE.CatmullRomCurve3(points);
  const frames = curve.computeFrenetFrames(tubularSegments, false);
  const fluteAmp = opts.fluteAmp ?? 0.06;
  const fluteCount = opts.fluteCount ?? 5;
  const twist = opts.twist ?? 0.65;
  const rootFlare = opts.rootFlare ?? 1.26;
  const capped = opts.capped ?? true;

  const positions: number[] = [];
  const uvs: number[] = [];
  const indices: number[] = [];
  const v = new THREE.Vector3();

  for (let i = 0; i <= tubularSegments; i++) {
    const t = i / tubularSegments;
    const center = curve.getPointAt(t);
    const N = frames.normals[i];
    const B = frames.binormals[i];
    const flare = i === 0 ? rootFlare : i === 1 ? 1 + (rootFlare - 1) * 0.34 : 1.0;
    const baseR = THREE.MathUtils.lerp(rStart, rEnd, Math.pow(t, 0.85)) * flare;

    for (let j = 0; j <= radialSegments; j++) {
      const u = j / radialSegments;
      const theta = u * Math.PI * 2;
      const fluteWave =
        fluteAmp > 0
          ? 1 + fluteAmp * Math.sin(theta * fluteCount + t * twist * Math.PI * 2) * (1 - t * 0.45)
          : 1;
      const radius = baseR * fluteWave;
      const cos = Math.cos(theta);
      const sin = Math.sin(theta);

      const nx = cos * N.x + sin * B.x;
      const ny = cos * N.y + sin * B.y;
      const nz = cos * N.z + sin * B.z;

      v.set(center.x + radius * nx, center.y + radius * ny, center.z + radius * nz);
      positions.push(v.x, v.y, v.z);
      uvs.push(u * 2, t * 3);
    }
  }

  const stride = radialSegments + 1;
  for (let i = 0; i < tubularSegments; i++) {
    for (let j = 0; j < radialSegments; j++) {
      const a = i * stride + j;
      const b = a + stride;
      const c = b + 1;
      const d = a + 1;
      indices.push(a, d, b, b, d, c);
    }
  }

  if (capped) {
    // Watertight bottom cap (outward normal pointing -tangent)
    const startCenter = curve.getPointAt(0);
    const botCenterIdx = positions.length / 3;
    positions.push(startCenter.x, startCenter.y, startCenter.z);
    uvs.push(0.5, 0.5);
    for (let j = 0; j < radialSegments; j++) {
      indices.push(botCenterIdx, j, j + 1);
    }

    // Watertight top cap (outward normal pointing +tangent)
    const endCenter = curve.getPointAt(1);
    const topCenterIdx = positions.length / 3;
    positions.push(endCenter.x, endCenter.y, endCenter.z);
    uvs.push(0.5, 0.5);
    const topRow = tubularSegments * stride;
    for (let j = 0; j < radialSegments; j++) {
      indices.push(topCenterIdx, topRow + j + 1, topRow + j);
    }
  }

  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  geo.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
  geo.setIndex(indices);

  // Verify outward-facing winding via signed volume and flip if Frenet frame inverted handedness
  let signedVol = 0;
  const pA = new THREE.Vector3();
  const pB = new THREE.Vector3();
  const pC = new THREE.Vector3();
  const cross = new THREE.Vector3();
  const posAttr = geo.getAttribute('position');
  for (let t = 0; t < indices.length; t += 3) {
    pA.fromBufferAttribute(posAttr, indices[t]);
    pB.fromBufferAttribute(posAttr, indices[t + 1]);
    pC.fromBufferAttribute(posAttr, indices[t + 2]);
    cross.crossVectors(pB, pC);
    signedVol += pA.dot(cross) / 6;
  }
  if (signedVol < 0) {
    for (let t = 0; t < indices.length; t += 3) {
      const tmp = indices[t + 1];
      indices[t + 1] = indices[t + 2];
      indices[t + 2] = tmp;
    }
    geo.setIndex(indices);
  }

  geo.computeVertexNormals();
  return geo;
}

export interface CanopyLobeSpec {
  pos: [number, number, number];
  scale: [number, number, number];
  cards?: number;
  cardSize?: number;
  highlight?: boolean;
}

export interface LeafCloudStyleOptions {
  defaultCardScale?: number;
  shadowTint?: number;
  midTint?: number;
  sunTint?: number;
  cupBulge?: number;
  skyBias?: number;
}

/**
 * Builds a single merged BufferGeometry of **5-vertex cupped** painterly anime leaf-cluster cards
 * wrapping all canopy lobes, with:
 * 1. **Spherical Normal Transfer** pointing smoothly outward from the crown center for creamy cel-shading
 * 2. **Per-Vertex Spherical AO & Sun-to-Shadow Color Gradient** (`color` attribute) so undersides
 *    glow with rich painterly shadow tones and crown crests pop with sunlit luminance!
 */
export function createNormalTransferredLeafCloudGeometry(
  lobes: CanopyLobeSpec[],
  crownCenter: THREE.Vector3,
  seed: number,
  options: number | LeafCloudStyleOptions = 1.05,
): THREE.BufferGeometry {
  const opts: LeafCloudStyleOptions =
    typeof options === 'number' ? { defaultCardScale: options } : options;
  const defaultCardScale = opts.defaultCardScale ?? 1.05;
  const cupBulge = opts.cupBulge ?? 0.22;
  const skyBias = opts.skyBias ?? 0.45;

  const shadowCol = new THREE.Color(opts.shadowTint ?? 0x6f8f7c);
  const midCol = new THREE.Color(opts.midTint ?? 0xddebe0);
  const sunCol = new THREE.Color(opts.sunTint ?? 0xffffff);
  const tmpCol = new THREE.Color();

  const rng = mulberry32(seed);
  const positions: number[] = [];
  const normals: number[] = [];
  const uvs: number[] = [];
  const colors: number[] = [];
  const indices: number[] = [];

  const up = new THREE.Vector3(0, 1, 0);
  const fallbackUp = new THREE.Vector3(1, 0, 0);
  const dir = new THREE.Vector3();
  const right = new THREE.Vector3();
  const localUp = new THREE.Vector3();
  const rotRight = new THREE.Vector3();
  const rotUp = new THREE.Vector3();
  const cardCenter = new THREE.Vector3();
  const vert = new THREE.Vector3();
  const transferredNormal = new THREE.Vector3();

  // Compute overall vertical & radial crown extent for smooth global AO gradient
  let minY = Infinity;
  let maxY = -Infinity;
  for (const l of lobes) {
    minY = Math.min(minY, l.pos[1] - l.scale[1]);
    maxY = Math.max(maxY, l.pos[1] + l.scale[1]);
  }
  const heightSpan = Math.max(0.5, maxY - minY);

  const goldenAngle = Math.PI * (3 - Math.sqrt(5));
  let vertexOffset = 0;

  for (const lobe of lobes) {
    const [cx, cy, cz] = lobe.pos;
    const [rx, ry, rz] = lobe.scale;
    const cardCount = lobe.cards ?? 20;
    const baseSize = (lobe.cardSize ?? Math.max(rx, rz) * defaultCardScale) * 0.96;

    for (let i = 0; i < cardCount; i++) {
      const t = (i + 0.5) / cardCount;
      const yUnit = THREE.MathUtils.lerp(0.95, -0.62, t);
      const radiusAtY = Math.sqrt(Math.max(0.02, 1 - yUnit * yUnit));
      const theta = goldenAngle * i + rng() * 0.45;

      const ux = Math.cos(theta) * radiusAtY;
      const uz = Math.sin(theta) * radiusAtY;

      const shellFactor = 0.72 + rng() * 0.26;
      cardCenter.set(
        cx + ux * rx * shellFactor,
        cy + yUnit * ry * shellFactor,
        cz + uz * rz * shellFactor,
      );

      dir.set(ux / Math.max(rx, 0.2), yUnit / Math.max(ry, 0.2), uz / Math.max(rz, 0.2)).normalize();
      const refUp = Math.abs(dir.y) > 0.92 ? fallbackUp : up;
      right.crossVectors(refUp, dir).normalize();
      localUp.crossVectors(dir, right).normalize();

      const spin = rng() * Math.PI * 2;
      const cosS = Math.cos(spin);
      const sinS = Math.sin(spin);
      rotRight.copy(right).multiplyScalar(cosS).addScaledVector(localUp, sinS);
      rotUp.copy(localUp).multiplyScalar(cosS).addScaledVector(right, -sinS);

      const pitch = (rng() - 0.5) * 0.44;
      rotUp.addScaledVector(dir, pitch).normalize();

      const halfW = baseSize * (0.44 + rng() * 0.14);
      const halfH = halfW * (0.9 + rng() * 0.18);
      const bulge = halfW * cupBulge;

      // 5 vertices: 4 cupped corners pulled backward + 1 center vertex puffed outward!
      const cardVerts: Array<[number, number, number, number, number]> = [
        [-1, -1, -bulge * 0.65, 0, 0],
        [1, -1, -bulge * 0.65, 1, 0],
        [1, 1, -bulge * 0.65, 1, 1],
        [-1, 1, -bulge * 0.65, 0, 1],
        [0, 0, bulge * 0.85, 0.5, 0.5],
      ];

      const cardJitter = (rng() - 0.5) * 0.08;

      for (let vIdx = 0; vIdx < 5; vIdx++) {
        const [sx, sy, dz, u, vCoord] = cardVerts[vIdx];
        vert
          .copy(cardCenter)
          .addScaledVector(rotRight, sx * halfW)
          .addScaledVector(rotUp, sy * halfH)
          .addScaledVector(dir, dz);

        positions.push(vert.x, vert.y, vert.z);

        transferredNormal
          .subVectors(vert, crownCenter)
          .add(new THREE.Vector3(0, skyBias, 0))
          .normalize();
        normals.push(transferredNormal.x, transferredNormal.y, transferredNormal.z);
        uvs.push(u, vCoord);

        // Rich spherical AO + height sun gradient (undersides warm/cool shadowed, crests luminous!)
        const heightNorm = THREE.MathUtils.clamp((vert.y - minY) / heightSpan, 0, 1);
        const skyDot = THREE.MathUtils.clamp(transferredNormal.y * 0.5 + 0.5, 0, 1);
        const centerLift = vIdx === 4 ? 0.09 : -0.02;
        const lobeBoost = lobe.highlight ? 0.08 : -0.04;
        const lum = THREE.MathUtils.clamp(
          heightNorm * 0.52 + skyDot * 0.42 + centerLift + lobeBoost + cardJitter,
          0,
          1,
        );

        if (lum < 0.52) {
          tmpCol.copy(shadowCol).lerp(midCol, lum / 0.52);
        } else {
          tmpCol.copy(midCol).lerp(sunCol, (lum - 0.52) / 0.48);
        }
        colors.push(tmpCol.r, tmpCol.g, tmpCol.b);
      }

      // 4 crisp triangles fanning from the cupped center vertex (index +4)
      indices.push(
        vertexOffset + 4,
        vertexOffset + 0,
        vertexOffset + 1,
        vertexOffset + 4,
        vertexOffset + 1,
        vertexOffset + 2,
        vertexOffset + 4,
        vertexOffset + 2,
        vertexOffset + 3,
        vertexOffset + 4,
        vertexOffset + 3,
        vertexOffset + 0,
      );
      vertexOffset += 5;
    }
  }

  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  geo.setAttribute('normal', new THREE.Float32BufferAttribute(normals, 3));
  geo.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
  geo.setAttribute('color', new THREE.Float32BufferAttribute(colors, 3));
  geo.setIndex(indices);
  return geo;
}

/**
 * Adds a sculpted cluster of arched Japanese woodland ferns (*shida*) with vertex-shaded
 * arching fronds (1 single merged draw call per cluster!).
 */
export function addWoodlandFernCluster(
  parent: THREE.Group,
  palette: SoulSocietyMaterialPalette,
  opts: {
    x: number;
    y: number;
    z: number;
    scale?: number;
    fronds?: number;
    seed?: number;
    name?: string;
  },
): void {
  const s = opts.scale ?? 1.0;
  const count = opts.fronds ?? 7;
  const rng = mulberry32(opts.seed ?? 421);

  const positions: number[] = [];
  const normals: number[] = [];
  const uvs: number[] = [];
  const colors: number[] = [];
  const indices: number[] = [];

  const shadowCol = new THREE.Color(0x557d5c);
  const tipCol = new THREE.Color(0xf2ffe8);
  const tmpCol = new THREE.Color();
  let vOff = 0;

  for (let i = 0; i < count; i++) {
    const yaw = (i / count) * Math.PI * 2 + (rng() - 0.5) * 0.4;
    const len = (0.64 + rng() * 0.24) * s;
    const wid = len * 0.44;
    const rise = len * (0.48 + rng() * 0.16);
    const cos = Math.cos(yaw);
    const sin = Math.sin(yaw);
    const sideX = -sin;
    const sideZ = cos;

    // 3 lengthwise rings forming a genuinely graceful arched fern blade!
    const segs = 3;
    for (let k = 0; k <= segs; k++) {
      const t = k / segs;
      const dist = t * len;
      const archY = Math.sin(t * Math.PI * 0.82) * rise;
      const wFactor = Math.sin(Math.pow(t, 0.7) * Math.PI) * 0.5 + 0.5;
      const halfW = wid * 0.5 * wFactor;

      tmpCol.copy(shadowCol).lerp(tipCol, Math.pow(t, 0.85));

      for (const sgn of [-1, 1]) {
        positions.push(
          opts.x + cos * dist + sideX * sgn * halfW,
          opts.y + archY + 0.03,
          opts.z + sin * dist + sideZ * sgn * halfW,
        );
        normals.push(cos * 0.22, 0.94, sin * 0.22);
        uvs.push(sgn < 0 ? 0 : 1, t);
        colors.push(tmpCol.r, tmpCol.g, tmpCol.b);
      }
    }

    for (let k = 0; k < segs; k++) {
      const r0 = vOff + k * 2;
      const r1 = r0 + 2;
      indices.push(r0, r0 + 1, r1 + 1, r0, r1 + 1, r1);
    }
    vOff += (segs + 1) * 2;
  }

  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  geo.setAttribute('normal', new THREE.Float32BufferAttribute(normals, 3));
  geo.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
  geo.setAttribute('color', new THREE.Float32BufferAttribute(colors, 3));
  geo.setIndex(indices);

  const mesh = new THREE.Mesh(geo, palette.animeFernCard);
  mesh.name = opts.name ?? 'Woodland_Fern_Fronds';
  mesh.castShadow = false;
  mesh.receiveShadow = true;
  parent.add(mesh);
}

/**
 * Adds a lush AAA Anime Japanese Broadleaf (Zelkova / Park) Tree into `structure` & `roof`.
 */
export function addAnimeBroadleafTree(
  structure: THREE.Group,
  roof: THREE.Group,
  palette: SoulSocietyMaterialPalette,
  opts: {
    x?: number;
    y?: number;
    z?: number;
    scale?: number;
    seed?: number;
    namePrefix?: string;
  } = {},
): void {
  const ox = opts.x ?? 0;
  const oy = opts.y ?? 0;
  const oz = opts.z ?? 0;
  const s = opts.scale ?? 1.0;
  const seed = opts.seed ?? 101;
  const prefix = opts.namePrefix ?? 'Anime_Zelkova';

  const trunkGroup = new THREE.Group();
  trunkGroup.name = `${prefix}_TrunkGroup`;
  trunkGroup.position.set(ox, oy, oz);
  trunkGroup.scale.setScalar(s);

  const canopyGroup = new THREE.Group();
  canopyGroup.name = `${prefix}_CanopyGroup`;
  canopyGroup.position.set(ox, oy, oz);
  canopyGroup.scale.setScalar(s);

  const mainPts = [
    new THREE.Vector3(0, 0, 0),
    new THREE.Vector3(0.08, 0.95, 0.04),
    new THREE.Vector3(-0.04, 1.95, -0.05),
    new THREE.Vector3(0.02, 2.75, 0.02),
  ];
  const trunkMesh = makeInkedMesh(
    createTaperedBranchGeometry(mainPts, 0.25, 0.14, 10, 8, { fluteAmp: 0.08, fluteCount: 5 }),
    palette.bark,
    palette,
    { name: `${prefix}_Trunk`, edgeAngle: 48, subtleEdges: true },
  );
  trunkGroup.add(trunkMesh);

  for (let r = 0; r < 4; r++) {
    const ang = (r / 4) * Math.PI * 2 + 0.35;
    const rootPts = [
      new THREE.Vector3(Math.cos(ang) * 0.12, 0.44, Math.sin(ang) * 0.12),
      new THREE.Vector3(Math.cos(ang) * 0.36, 0.14, Math.sin(ang) * 0.36),
      new THREE.Vector3(Math.cos(ang) * 0.56, 0.0, Math.sin(ang) * 0.56),
    ];
    const rootMesh = makeInkedMesh(
      createTaperedBranchGeometry(rootPts, 0.11, 0.045, 5, 6),
      palette.bark,
      palette,
      { name: `${prefix}_Root_${r + 1}`, noEdges: true },
    );
    trunkGroup.add(rootMesh);
  }

  const boughs: Array<THREE.Vector3[]> = [
    [new THREE.Vector3(0, 2.15, 0), new THREE.Vector3(-0.62, 2.75, 0.35), new THREE.Vector3(-1.05, 3.25, 0.42)],
    [new THREE.Vector3(0, 2.25, 0), new THREE.Vector3(0.66, 2.82, -0.32), new THREE.Vector3(1.08, 3.3, -0.45)],
    [new THREE.Vector3(0, 2.4, 0), new THREE.Vector3(0.28, 3.05, 0.68), new THREE.Vector3(0.55, 3.52, 0.96)],
    [new THREE.Vector3(0, 2.45, 0), new THREE.Vector3(-0.34, 3.12, -0.62), new THREE.Vector3(-0.56, 3.58, -0.88)],
  ];
  boughs.forEach((pts, bi) => {
    const bMesh = makeInkedMesh(
      createTaperedBranchGeometry(pts, 0.12, 0.052, 6, 6),
      palette.bark,
      palette,
      { name: `${prefix}_Bough_${bi + 1}`, edgeAngle: 50, subtleEdges: true },
    );
    trunkGroup.add(bMesh);
  });

  const lobes: CanopyLobeSpec[] = [
    { pos: [0.0, 3.95, 0.0], scale: [1.38, 0.95, 1.32], cards: 24, cardSize: 1.28, highlight: true },
    { pos: [-0.95, 3.35, 0.42], scale: [1.08, 0.78, 1.02], cards: 18, cardSize: 1.15, highlight: false },
    { pos: [0.98, 3.4, -0.42], scale: [1.1, 0.78, 1.04], cards: 18, cardSize: 1.15, highlight: true },
    { pos: [0.46, 3.58, 0.88], scale: [0.96, 0.72, 0.94], cards: 15, cardSize: 1.08, highlight: false },
    { pos: [-0.48, 3.64, -0.84], scale: [0.98, 0.74, 0.94], cards: 15, cardSize: 1.08, highlight: true },
    { pos: [0.06, 4.62, -0.05], scale: [0.92, 0.66, 0.88], cards: 15, cardSize: 1.04, highlight: true },
  ];

  const coreGeo = new THREE.SphereGeometry(0.54, 12, 9);
  for (let i = 0; i < lobes.length; i++) {
    const l = lobes[i];
    const core = makeInkedMesh(
      coreGeo,
      l.highlight ? palette.karakuraLeafBright : palette.karakuraLeaf,
      palette,
      { name: `${prefix}_Core_${i + 1}`, noEdges: true },
    );
    core.position.set(...l.pos);
    core.scale.set(...l.scale);
    canopyGroup.add(core);
  }

  const crownCenter = new THREE.Vector3(0, 3.65, 0);
  const cardsGeo = createNormalTransferredLeafCloudGeometry(lobes, crownCenter, seed, {
    defaultCardScale: 1.14,
    shadowTint: 0x5c806d,
    midTint: 0xd9ecd8,
    sunTint: 0xffffff,
  });
  const leafCardsMesh = new THREE.Mesh(cardsGeo, palette.animeLeafCard);
  leafCardsMesh.name = `${prefix}_AnimeLeafCards`;
  leafCardsMesh.castShadow = true;
  leafCardsMesh.receiveShadow = true;
  canopyGroup.add(leafCardsMesh);

  structure.add(trunkGroup);
  roof.add(canopyGroup);
}

/**
 * Adds a heroic AAA Anime Soul Society Spirit Sakura Tree:
 * - Gnarled fluted cherry-bark trunk + 6 buttress roots + mossy root cushions
 * - 5 sweeping primary boughs + 8 forked secondary cherry limbs reaching into the blossom clouds
 * - 10 lush multi-tiered cupped blossom lobes (including graceful weeping shidarezakura curtains)
 *   with rich plum-rose-to-blush-cream spherical AO gradient!
 * - Woodland fern accents & fallen sakura petal drifts around the stone planter curb.
 */
export function addAnimeSakuraTree(
  structure: THREE.Group,
  roof: THREE.Group,
  details: THREE.Group,
  palette: SoulSocietyMaterialPalette,
): void {
  // Gnarled sweeping fluted main trunk rising from the raised soil bed (y = 0.36)
  const trunkPts = [
    new THREE.Vector3(0, 0.34, 0),
    new THREE.Vector3(0.26, 1.32, 0.16),
    new THREE.Vector3(-0.16, 2.42, -0.12),
    new THREE.Vector3(0.08, 3.58, 0.04),
  ];
  const trunk = makeInkedMesh(
    createTaperedBranchGeometry(trunkPts, 0.38, 0.2, 14, 10, {
      fluteAmp: 0.1,
      fluteCount: 6,
      twist: 0.72,
      rootFlare: 1.34,
    }),
    palette.bark,
    palette,
    { name: 'Sakura_Main_Trunk', edgeAngle: 46, subtleEdges: true },
  );
  structure.add(trunk);

  // 6 gnarled surface buttress roots gripping the soil bed + mossy root cushions
  for (let r = 0; r < 6; r++) {
    const ang = (r / 6) * Math.PI * 2 + 0.22;
    const lenMul = r % 2 === 0 ? 1.0 : 0.84;
    const rPts = [
      new THREE.Vector3(Math.cos(ang) * 0.16, 0.92, Math.sin(ang) * 0.16),
      new THREE.Vector3(Math.cos(ang) * 0.56 * lenMul, 0.5, Math.sin(ang) * 0.56 * lenMul),
      new THREE.Vector3(Math.cos(ang) * 0.94 * lenMul, 0.34, Math.sin(ang) * 0.94 * lenMul),
    ];
    const rMesh = makeInkedMesh(
      createTaperedBranchGeometry(rPts, 0.15, 0.045, 7, 7, { fluteAmp: 0.08, rootFlare: 1.1 }),
      palette.bark,
      palette,
      { name: `Sakura_Root_${r + 1}`, noEdges: true },
    );
    structure.add(rMesh);

    if (r % 2 === 0) {
      const mossMound = makeInkedMesh(
        new THREE.DodecahedronGeometry(0.28, 1),
        palette.karakuraGrass,
        palette,
        { name: `Sakura_MossCushion_${r + 1}`, noEdges: true, castShadow: false },
      );
      mossMound.scale.set(1.35, 0.45, 1.15);
      mossMound.position.set(Math.cos(ang + 0.32) * 0.62, 0.45, Math.sin(ang + 0.32) * 0.62);
      details.add(mossMound);
    }
  }

  // 5 sweeping primary Japanese niwaki sakura boughs
  const primarySpecs: Array<THREE.Vector3[]> = [
    [new THREE.Vector3(-0.08, 2.38, -0.05), new THREE.Vector3(-0.98, 3.12, 0.46), new THREE.Vector3(-1.78, 3.84, 0.78)],
    [new THREE.Vector3(0.05, 2.62, 0.04), new THREE.Vector3(1.06, 3.38, -0.44), new THREE.Vector3(1.82, 4.14, -0.74)],
    [new THREE.Vector3(0.02, 2.94, 0.06), new THREE.Vector3(0.48, 3.82, 1.08), new THREE.Vector3(0.96, 4.44, 1.56)],
    [new THREE.Vector3(-0.04, 3.02, -0.05), new THREE.Vector3(-0.56, 3.88, -1.04), new THREE.Vector3(-1.02, 4.5, -1.48)],
    [new THREE.Vector3(0.05, 3.32, 0.03), new THREE.Vector3(0.18, 4.24, -0.14), new THREE.Vector3(0.14, 5.02, -0.08)],
  ];
  primarySpecs.forEach((pts, idx) => {
    const bMesh = makeInkedMesh(
      createTaperedBranchGeometry(pts, 0.17, 0.068, 9, 8, { fluteAmp: 0.07, rootFlare: 1.08 }),
      palette.bark,
      palette,
      { name: `Sakura_PrimaryBough_${idx + 1}`, edgeAngle: 48, subtleEdges: true },
    );
    structure.add(bMesh);
  });

  // 8 forked secondary cherry limbs arcing gracefully into the outer & upper blossom clouds!
  const secondarySpecs: Array<THREE.Vector3[]> = [
    [new THREE.Vector3(-0.98, 3.12, 0.46), new THREE.Vector3(-1.38, 3.68, -0.18), new THREE.Vector3(-1.68, 4.18, -0.58)],
    [new THREE.Vector3(-1.12, 3.24, 0.52), new THREE.Vector3(-1.58, 3.55, 1.12), new THREE.Vector3(-1.82, 3.74, 1.44)],
    [new THREE.Vector3(1.06, 3.38, -0.44), new THREE.Vector3(1.48, 4.02, 0.24), new THREE.Vector3(1.74, 4.46, 0.68)],
    [new THREE.Vector3(1.16, 3.48, -0.48), new THREE.Vector3(1.56, 3.72, -1.12), new THREE.Vector3(1.76, 3.92, -1.42)],
    [new THREE.Vector3(0.48, 3.82, 1.08), new THREE.Vector3(-0.22, 4.32, 1.48), new THREE.Vector3(-0.62, 4.64, 1.56)],
    [new THREE.Vector3(-0.56, 3.88, -1.04), new THREE.Vector3(0.24, 4.44, -1.36), new THREE.Vector3(0.68, 4.74, -1.42)],
    [new THREE.Vector3(0.18, 4.24, -0.14), new THREE.Vector3(-0.52, 4.88, 0.28), new THREE.Vector3(-0.88, 5.26, 0.44)],
    [new THREE.Vector3(0.18, 4.24, -0.14), new THREE.Vector3(0.64, 4.92, -0.22), new THREE.Vector3(0.92, 5.38, -0.32)],
  ];
  secondarySpecs.forEach((pts, idx) => {
    const sMesh = makeInkedMesh(
      createTaperedBranchGeometry(pts, 0.088, 0.032, 6, 6, { fluteAmp: 0.04, rootFlare: 1.04 }),
      palette.bark,
      palette,
      { name: `Sakura_SecondaryLimb_${idx + 1}`, noEdges: true },
    );
    structure.add(sMesh);
  });

  // 10 Sweeping, horizontally layered Japanese Sakura blossom cloud shelves (eliminates round pom-pom spheres!)
  // Kept cleanly inside ±2.85m so 1x1 (4m) cell overhang bounds stay spotless!
  const sakuraLobes: CanopyLobeSpec[] = [
    { pos: [0.0, 4.96, 0.0], scale: [1.74, 0.72, 1.62], cards: 30, cardSize: 1.42, highlight: true },
    { pos: [-1.34, 4.18, 0.62], scale: [1.44, 0.62, 1.28], cards: 24, cardSize: 1.28, highlight: false },
    { pos: [1.38, 4.38, -0.56], scale: [1.46, 0.64, 1.32], cards: 24, cardSize: 1.28, highlight: true },
    { pos: [0.74, 4.58, 1.24], scale: [1.32, 0.6, 1.24], cards: 20, cardSize: 1.22, highlight: false },
    { pos: [-0.82, 4.68, -1.2], scale: [1.34, 0.62, 1.26], cards: 20, cardSize: 1.22, highlight: true },
    { pos: [0.14, 5.62, -0.1], scale: [1.26, 0.56, 1.18], cards: 18, cardSize: 1.16, highlight: true },
    { pos: [-1.02, 4.46, -0.58], scale: [1.18, 0.58, 1.12], cards: 16, cardSize: 1.14, highlight: false },
    { pos: [1.04, 4.56, 0.64], scale: [1.16, 0.58, 1.12], cards: 16, cardSize: 1.14, highlight: true },
    // Graceful weeping shidarezakura blossom drapes trailing softly from outer boughs
    { pos: [-1.62, 3.68, 0.94], scale: [0.84, 0.74, 0.78], cards: 14, cardSize: 1.04, highlight: false },
    { pos: [1.58, 3.82, -0.96], scale: [0.84, 0.72, 0.78], cards: 14, cardSize: 1.04, highlight: false },
  ];

  // Soft cel-shaded inner blossom cores tucked strictly inside the 5-vertex card cloud
  const coreGeo = new THREE.SphereGeometry(0.46, 12, 9);
  sakuraLobes.forEach((cl, idx) => {
    const core = makeInkedMesh(
      coreGeo,
      cl.highlight ? palette.sakuraHighlight : palette.sakuraPrimary,
      palette,
      { name: `Sakura_Core_${idx + 1}`, noEdges: true },
    );
    core.position.set(...cl.pos);
    core.scale.set(...cl.scale);
    roof.add(core);
  });

  // Single merged 5-vertex cupped normal-transferred 5-petal blossom cloud with deep cherry-rose-to-blush AO!
  const crownCenter = new THREE.Vector3(0, 4.55, 0);
  const sakuraCardsGeo = createNormalTransferredLeafCloudGeometry(sakuraLobes, crownCenter, 7771, {
    defaultCardScale: 1.12,
    shadowTint: 0x993e69,
    midTint: 0xed9ec1,
    sunTint: 0xfff0f7,
    cupBulge: 0.2,
    skyBias: 0.42,
  });
  const sakuraCards = new THREE.Mesh(sakuraCardsGeo, palette.animeSakuraCard);
  sakuraCards.name = 'Sakura_AnimeBlossomCards';
  sakuraCards.castShadow = true;
  sakuraCards.receiveShadow = true;
  roof.add(sakuraCards);

  // Lush woodland fern tufts nestled at the base of the cherry roots
  addWoodlandFernCluster(details, palette, {
    x: -0.78,
    y: 0.42,
    z: 0.56,
    scale: 0.72,
    fronds: 6,
    seed: 109,
    name: 'Sakura_Fern_SW',
  });
  addWoodlandFernCluster(details, palette, {
    x: 0.76,
    y: 0.42,
    z: -0.62,
    scale: 0.68,
    fronds: 6,
    seed: 211,
    name: 'Sakura_Fern_NE',
  });

  // Rich fallen sakura petal drifts resting around the soil bed & stone curb
  for (let p = 0; p < 18; p++) {
    const ang = (p / 18) * Math.PI * 2 + 0.18;
    const dist = 1.02 + (p % 4) * 0.14;
    const petal = makeInkedMesh(
      new THREE.CircleGeometry(0.095 + (p % 3) * 0.032, 5),
      p % 3 === 0 ? palette.sakuraHighlight : palette.sakuraPrimary,
      palette,
      { noEdges: true, castShadow: false },
    );
    petal.rotation.x = -Math.PI / 2;
    petal.rotation.z = p * 0.7;
    petal.position.set(Math.cos(ang) * dist, 0.445, Math.sin(ang) * dist);
    details.add(petal);
  }
}

/**
 * Adds a lush AAA Anime Japanese Bamboo Grove (Takebayashi):
 * - 15 gracefully curving emerald culms (tall soaring center stalks + slender outer shoots + cut stumps)
 * - Crisp double-ringed authentic bamboo nodes + delicate diagonal twig branchlets
 * - 5-vertex cupped arching bamboo frond sprays with vertical deep-jade-to-sunlit-gold AO gradient!
 * - Woodland fern undergrowth & mossy zen garden rocks around the soil bed.
 */
export function addAnimeBambooGrove(
  structure: THREE.Group,
  roof: THREE.Group,
  palette: SoulSocietyMaterialPalette,
  details?: THREE.Group,
): void {
  const rng = mulberry32(31415);

  const culms: Array<{ x: number; z: number; h: number; r: number; leanX: number; leanZ: number }> = [
    { x: -0.88, z: -0.72, h: 6.15, r: 0.105, leanX: -0.22, leanZ: -0.16 },
    { x: -0.58, z: -0.28, h: 6.95, r: 0.125, leanX: -0.14, leanZ: 0.14 },
    { x: -0.86, z: 0.42, h: 5.35, r: 0.095, leanX: -0.24, leanZ: 0.2 },
    { x: -0.18, z: -0.82, h: 6.55, r: 0.115, leanX: 0.1, leanZ: -0.22 },
    { x: 0.06, z: -0.14, h: 7.45, r: 0.132, leanX: 0.16, leanZ: 0.12 },
    { x: 0.64, z: -0.68, h: 6.05, r: 0.11, leanX: 0.22, leanZ: -0.18 },
    { x: 0.9, z: 0.06, h: 6.65, r: 0.12, leanX: 0.26, leanZ: 0.15 },
    { x: 0.44, z: 0.72, h: 5.45, r: 0.098, leanX: 0.16, leanZ: 0.22 },
    { x: -0.32, z: 0.78, h: 5.85, r: 0.105, leanX: -0.14, leanZ: 0.2 },
    { x: -0.06, z: 0.34, h: 6.25, r: 0.112, leanX: -0.08, leanZ: 0.12 },
    { x: 0.74, z: 0.58, h: 4.85, r: 0.09, leanX: 0.22, leanZ: 0.18 },
    // Slender young outer shoots adding natural multi-age grove rhythm
    { x: -1.12, z: -0.14, h: 4.35, r: 0.072, leanX: -0.28, leanZ: -0.06 },
    { x: 1.08, z: -0.44, h: 4.65, r: 0.076, leanX: 0.26, leanZ: -0.14 },
    { x: 0.16, z: 1.04, h: 4.1, r: 0.068, leanX: 0.08, leanZ: 0.28 },
    { x: -0.42, z: -1.06, h: 4.9, r: 0.082, leanX: -0.16, leanZ: -0.24 },
  ];

  // Collect all 5-vertex cupped bamboo frond cards into ONE merged normal-transferred mesh with AO!
  const positions: number[] = [];
  const normals: number[] = [];
  const uvs: number[] = [];
  const colors: number[] = [];
  const indices: number[] = [];
  let vOffset = 0;

  const shadowCol = new THREE.Color(0x306941);
  const midCol = new THREE.Color(0xbce0b8);
  const sunCol = new THREE.Color(0xf4ffde);
  const tmpCol = new THREE.Color();

  const crownCenter = new THREE.Vector3(0, 4.95, 0);
  const up = new THREE.Vector3(0, 1, 0);
  const cardOrigin = new THREE.Vector3();
  const outDir = new THREE.Vector3();
  const sideDir = new THREE.Vector3();
  const liftDir = new THREE.Vector3();
  const vert = new THREE.Vector3();
  const norm = new THREE.Vector3();

  culms.forEach((c, idx) => {
    const baseY = 0.26;
    const p0 = new THREE.Vector3(c.x, baseY, c.z);
    const p1 = new THREE.Vector3(c.x + c.leanX * 0.24, baseY + c.h * 0.36, c.z + c.leanZ * 0.24);
    const p2 = new THREE.Vector3(c.x + c.leanX * 0.68, baseY + c.h * 0.72, c.z + c.leanZ * 0.68);
    const p3 = new THREE.Vector3(c.x + c.leanX * 1.24, baseY + c.h, c.z + c.leanZ * 1.24);

    const curve = new THREE.CatmullRomCurve3([p0, p1, p2, p3]);
    const culmMesh = makeInkedMesh(
      createTaperedBranchGeometry([p0, p1, p2, p3], c.r, c.r * 0.54, 10, 7, {
        fluteAmp: 0,
        rootFlare: 1.14,
      }),
      idx % 2 === 0 ? palette.karakuraLeafBright : palette.karakuraLeaf,
      palette,
      { name: `Bamboo_Culm_${idx + 1}`, edgeAngle: 46, subtleEdges: true },
    );
    structure.add(culmMesh);

    // Authentic double-rimmed pale/dark bamboo nodal rings along the curving culm
    const ringCount = c.h > 5.5 ? 7 : 5;
    for (let r = 1; r <= ringCount; r++) {
      const t = r / (ringCount + 0.55);
      const pt = curve.getPointAt(t);
      const tan = curve.getTangentAt(t);
      const ringRad = THREE.MathUtils.lerp(c.r, c.r * 0.56, t) * 1.2;
      const ring = makeInkedMesh(
        new THREE.CylinderGeometry(ringRad, ringRad * 1.03, 0.052, 7),
        r % 2 === 0 ? palette.woodWarm : palette.karakuraLeaf,
        palette,
        { noEdges: true, castShadow: false },
      );
      ring.position.copy(pt);
      ring.quaternion.setFromUnitVectors(up, tan);
      structure.add(ring);
    }

    // Lush arching bamboo frond sprays + fine diagonal twig branchlets fanning from upper 50% of culms!
    const tierTs = c.h > 5.2 ? [0.5, 0.66, 0.81, 0.94, 1.0] : [0.58, 0.78, 0.96];
    for (const t of tierTs) {
      const nodePt = curve.getPointAt(t);
      const spraysAtNode = t > 0.8 ? 4 : 3;

      for (let s = 0; s < spraysAtNode; s++) {
        const yaw = (s / spraysAtNode) * Math.PI * 2 + idx * 0.85 + t * 3.1 + (rng() - 0.5) * 0.45;
        const droop = THREE.MathUtils.lerp(-0.22, 0.16, t) + (rng() - 0.5) * 0.18;
        const cardLen = (0.86 + rng() * 0.3) * (t > 0.92 ? 0.88 : 1.04);
        const cardWid = cardLen * 0.92;

        outDir.set(Math.cos(yaw), droop, Math.sin(yaw)).normalize();
        sideDir.crossVectors(up, outDir).normalize();
        liftDir.crossVectors(outDir, sideDir).normalize();

        // Add subtle diagonal bamboo twig stem on primary upper nodes so sprays visibly anchor to culms
        if (s === 0 && t > 0.6 && t < 0.96 && idx < 11) {
          const twigEnd = nodePt.clone().addScaledVector(outDir, 0.42).add(new THREE.Vector3(0, 0.16, 0));
          const twig = makeInkedMesh(
            createTaperedBranchGeometry([nodePt.clone(), twigEnd], 0.022, 0.008, 3, 5, {
              fluteAmp: 0,
              rootFlare: 1.0,
            }),
            palette.karakuraLeaf,
            palette,
            { name: `Bamboo_Twig_${idx + 1}`, noEdges: true, castShadow: false },
          );
          structure.add(twig);
        }

        const roll = (rng() - 0.5) * 0.58;
        const rSide = sideDir.clone().multiplyScalar(Math.cos(roll)).addScaledVector(liftDir, Math.sin(roll));
        const rLift = liftDir.clone().multiplyScalar(Math.cos(roll)).addScaledVector(sideDir, -Math.sin(roll));

        cardOrigin.copy(nodePt).addScaledVector(outDir, 0.03);

        // 5-vertex arched bamboo frond card (center arched upward, tip drooping softly!)
        const corners: Array<[number, number, number, number, number]> = [
          [-0.08, -0.22, 0, 0, 0],
          [0.98, -0.38, -0.06, 1, 0],
          [0.98, 0.68, -0.06, 1, 1],
          [-0.08, 0.62, 0, 0, 1],
          [0.46, 0.24, 0.12, 0.5, 0.5],
        ];

        for (let k = 0; k < 5; k++) {
          const [fOut, fUp, archLift, uCoord, vCoord] = corners[k];
          vert
            .copy(cardOrigin)
            .addScaledVector(outDir, fOut * cardLen)
            .addScaledVector(rLift, (fUp + archLift) * cardWid * 0.78)
            .addScaledVector(rSide, (uCoord - 0.5) * cardWid * 0.56);

          positions.push(vert.x, vert.y, vert.z);
          norm.subVectors(vert, crownCenter).add(new THREE.Vector3(0, 0.95, 0)).normalize();
          normals.push(norm.x, norm.y, norm.z);
          uvs.push(uCoord, vCoord);

          const hNorm = THREE.MathUtils.clamp((vert.y - 2.4) / 5.4, 0, 1);
          const lum = THREE.MathUtils.clamp(hNorm * 0.68 + uCoord * 0.22 + (k === 4 ? 0.1 : 0), 0, 1);
          if (lum < 0.5) {
            tmpCol.copy(shadowCol).lerp(midCol, lum * 2);
          } else {
            tmpCol.copy(midCol).lerp(sunCol, (lum - 0.5) * 2);
          }
          colors.push(tmpCol.r, tmpCol.g, tmpCol.b);
        }

        indices.push(
          vOffset + 4,
          vOffset + 0,
          vOffset + 1,
          vOffset + 4,
          vOffset + 1,
          vOffset + 2,
          vOffset + 4,
          vOffset + 2,
          vOffset + 3,
          vOffset + 4,
          vOffset + 3,
          vOffset + 0,
        );
        vOffset += 5;
      }
    }
  });

  // 2 Freshly diagonal-cut bamboo stumps & mossy zen rock + woodland ferns at base
  const detailHost = details ?? structure;
  for (const [sx, sz, sh] of [
    [0.98, 0.98, 0.68],
    [-0.95, -1.02, 0.52],
  ]) {
    const stump = makeInkedMesh(
      new THREE.CylinderGeometry(0.085, 0.098, sh, 7),
      palette.karakuraLeafBright,
      palette,
      { name: 'Bamboo_CutStump', subtleEdges: true },
    );
    stump.position.set(sx, 0.26 + sh * 0.5, sz);
    stump.rotation.z = sx * 0.08;
    detailHost.add(stump);
  }

  // Sculpted mossy zen meditation rock nestled beside the culms
  const zenRock = makeInkedMesh(
    new THREE.DodecahedronGeometry(0.46, 1),
    palette.stoneDark,
    palette,
    { name: 'Bamboo_ZenRock', subtleEdges: true },
  );
  zenRock.scale.set(1.25, 0.68, 0.95);
  zenRock.position.set(0.82, 0.44, 0.92);
  detailHost.add(zenRock);

  const rockMoss = makeInkedMesh(
    new THREE.DodecahedronGeometry(0.32, 1),
    palette.karakuraGrass,
    palette,
    { noEdges: true, castShadow: false },
  );
  rockMoss.scale.set(1.18, 0.42, 0.92);
  rockMoss.position.set(0.8, 0.68, 0.9);
  detailHost.add(rockMoss);

  // Lush woodland fern clusters softening the bamboo stone border
  addWoodlandFernCluster(detailHost, palette, {
    x: -0.92,
    y: 0.3,
    z: 0.14,
    scale: 0.78,
    fronds: 7,
    seed: 511,
    name: 'Bamboo_Fern_W',
  });
  addWoodlandFernCluster(detailHost, palette, {
    x: 0.88,
    y: 0.3,
    z: -0.82,
    scale: 0.72,
    fronds: 6,
    seed: 523,
    name: 'Bamboo_Fern_NE',
  });
  addWoodlandFernCluster(detailHost, palette, {
    x: 0.12,
    y: 0.3,
    z: 1.02,
    scale: 0.66,
    fronds: 6,
    seed: 541,
    name: 'Bamboo_Fern_S',
  });

  const frondGeo = new THREE.BufferGeometry();
  frondGeo.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  frondGeo.setAttribute('normal', new THREE.Float32BufferAttribute(normals, 3));
  frondGeo.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
  frondGeo.setAttribute('color', new THREE.Float32BufferAttribute(colors, 3));
  frondGeo.setIndex(indices);

  const frondsMesh = new THREE.Mesh(frondGeo, palette.animeBambooCard);
  frondsMesh.name = 'Bamboo_AnimeFrondCanopy';
  frondsMesh.castShadow = true;
  frondsMesh.receiveShadow = true;
  roof.add(frondsMesh);
}

/**
 * Adds a tall AAA Anime Japanese Shrine Cedar (*Sugi*) / Black Pine (*Kuromatsu*) tree:
 * - Fluted reddish-bark tapered trunk + 4 flared buttress roots
 * - 12 visible radiating wooden timber boughs supporting the tiered needle-fan canopy pads
 * - 6 overlapping asymmetrical pine/cedar needle-fan tiers using the authentic radiating conifer
 *   needle texture with deep forest-spruce shadow undersides & sunlit jade crowns!
 */
export function addAnimeCedarTree(
  structure: THREE.Group,
  roof: THREE.Group,
  palette: SoulSocietyMaterialPalette,
  opts: {
    x?: number;
    y?: number;
    z?: number;
    scale?: number;
    seed?: number;
    namePrefix?: string;
  } = {},
): void {
  const ox = opts.x ?? 0;
  const oy = opts.y ?? 0;
  const oz = opts.z ?? 0;
  const s = opts.scale ?? 1.0;
  const seed = opts.seed ?? 505;
  const prefix = opts.namePrefix ?? 'Shrine_Cedar';
  const rng = mulberry32(seed);

  const trunkGroup = new THREE.Group();
  trunkGroup.position.set(ox, oy, oz);
  trunkGroup.scale.setScalar(s);

  const canopyGroup = new THREE.Group();
  canopyGroup.position.set(ox, oy, oz);
  canopyGroup.scale.setScalar(s);

  const trunkPts = [
    new THREE.Vector3(0, 0, 0),
    new THREE.Vector3(0.05, 1.85, -0.03),
    new THREE.Vector3(-0.04, 3.85, 0.04),
    new THREE.Vector3(0.02, 5.55, 0),
  ];
  const trunk = makeInkedMesh(
    createTaperedBranchGeometry(trunkPts, 0.27, 0.062, 10, 8, {
      fluteAmp: 0.09,
      fluteCount: 6,
      rootFlare: 1.32,
    }),
    palette.bark,
    palette,
    { name: `${prefix}_Trunk`, edgeAngle: 48, subtleEdges: true },
  );
  trunkGroup.add(trunk);

  // 4 flared surface roots anchoring the cedar into the forest knoll
  for (let r = 0; r < 4; r++) {
    const ang = (r / 4) * Math.PI * 2 + 0.45;
    const rPts = [
      new THREE.Vector3(Math.cos(ang) * 0.14, 0.48, Math.sin(ang) * 0.14),
      new THREE.Vector3(Math.cos(ang) * 0.42, 0.14, Math.sin(ang) * 0.42),
      new THREE.Vector3(Math.cos(ang) * 0.64, 0.0, Math.sin(ang) * 0.64),
    ];
    const rMesh = makeInkedMesh(
      createTaperedBranchGeometry(rPts, 0.11, 0.04, 5, 6),
      palette.bark,
      palette,
      { name: `${prefix}_Root_${r + 1}`, noEdges: true },
    );
    trunkGroup.add(rMesh);
  }

  // Visible radiating drooping conifer boughs protruding organically under each foliage tier
  const boughTiers: Array<{ y: number; reach: number; count: number; rad: number }> = [
    { y: 2.18, reach: 1.18, count: 4, rad: 0.085 },
    { y: 3.12, reach: 0.98, count: 4, rad: 0.072 },
    { y: 4.02, reach: 0.78, count: 4, rad: 0.058 },
  ];
  boughTiers.forEach((tier, ti) => {
    for (let b = 0; b < tier.count; b++) {
      const ang = (b / tier.count) * Math.PI * 2 + ti * 0.78 + (rng() - 0.5) * 0.25;
      const bPts = [
        new THREE.Vector3(0, tier.y, 0),
        new THREE.Vector3(Math.cos(ang) * tier.reach * 0.55, tier.y - 0.14, Math.sin(ang) * tier.reach * 0.55),
        new THREE.Vector3(Math.cos(ang) * tier.reach, tier.y + 0.08, Math.sin(ang) * tier.reach),
      ];
      const bough = makeInkedMesh(
        createTaperedBranchGeometry(bPts, tier.rad, tier.rad * 0.36, 5, 5, { fluteAmp: 0 }),
        palette.bark,
        palette,
        { name: `${prefix}_Bough_${ti}_${b}`, noEdges: true },
      );
      trunkGroup.add(bough);
    }
  });

  // Sweeping wide horizontal Japanese shrine-cedar (Sugi) & black-pine (Kuromatsu) tiered bough pads!
  const cedarLobes: CanopyLobeSpec[] = [
    { pos: [0.08, 2.28, -0.05], scale: [1.66, 0.44, 1.62], cards: 26, cardSize: 1.2, highlight: false },
    { pos: [-0.1, 3.06, 0.06], scale: [1.46, 0.42, 1.42], cards: 22, cardSize: 1.12, highlight: false },
    { pos: [0.1, 3.84, -0.06], scale: [1.26, 0.42, 1.22], cards: 18, cardSize: 1.04, highlight: true },
    { pos: [-0.07, 4.58, 0.05], scale: [1.02, 0.38, 0.98], cards: 16, cardSize: 0.94, highlight: true },
    { pos: [0.04, 5.24, -0.02], scale: [0.76, 0.38, 0.74], cards: 14, cardSize: 0.82, highlight: true },
    { pos: [0.0, 5.76, 0.0], scale: [0.46, 0.38, 0.46], cards: 10, cardSize: 0.66, highlight: true },
  ];

  // Deep forest-spruce inner bough cores tucked neatly inside the wide horizontal needle-fan tiers
  const coreGeo = new THREE.SphereGeometry(0.5, 10, 8);
  cedarLobes.forEach((l, idx) => {
    const core = makeInkedMesh(coreGeo, palette.karakuraLeaf, palette, {
      name: `${prefix}_Core_${idx + 1}`,
      noEdges: true,
    });
    core.position.set(...l.pos);
    core.scale.set(...l.scale);
    canopyGroup.add(core);
  });

  const crownCenter = new THREE.Vector3(0, 3.55, 0);
  const cardsGeo = createNormalTransferredLeafCloudGeometry(cedarLobes, crownCenter, seed, {
    defaultCardScale: 1.04,
    shadowTint: 0x26523f,
    midTint: 0xa4d4ad,
    sunTint: 0xecffe0,
    cupBulge: 0.16,
    skyBias: 0.46,
  });
  const cedarCards = new THREE.Mesh(cardsGeo, palette.animeCedarCard);
  cedarCards.name = `${prefix}_AnimeCedarCards`;
  cedarCards.castShadow = true;
  cedarCards.receiveShadow = true;
  canopyGroup.add(cedarCards);

  structure.add(trunkGroup);
  roof.add(canopyGroup);
}
