import * as THREE from 'three';

export interface SunaTextureBundle {
  adobePlasterColor: THREE.CanvasTexture;
  adobePlasterBump: THREE.CanvasTexture;
  sandstoneMesaColor: THREE.CanvasTexture;
  sandstoneMesaBump: THREE.CanvasTexture;
  sandPlazaColor: THREE.CanvasTexture;
  sandPlazaBump: THREE.CanvasTexture;
  desertWindowColor: THREE.CanvasTexture;
  awningStripeColor: THREE.CanvasTexture;
  cedarWoodColor: THREE.CanvasTexture;
  windCrestColor: THREE.CanvasTexture;
  hospitalCrestColor: THREE.CanvasTexture;
  portholeBandColor: THREE.CanvasTexture;
  sunaBannerColor: THREE.CanvasTexture;
  signPuppetColor: THREE.CanvasTexture;
  signSoukColor: THREE.CanvasTexture;
  signInnColor: THREE.CanvasTexture;
  signApothecaryColor: THREE.CanvasTexture;
  signDinerColor: THREE.CanvasTexture;
  dispose: () => void;
}

function makeCanvas(w: number, h: number): [HTMLCanvasElement | null, CanvasRenderingContext2D | null] {
  if (typeof document === 'undefined') return [null, null];
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  return [c, c.getContext('2d')];
}

function finalizeTexture(
  canvas: HTMLCanvasElement | null,
  opts: {
    srgb?: boolean;
    repeatX?: number;
    repeatY?: number;
    anisotropy?: number;
    clamp?: boolean;
  } = {},
): THREE.CanvasTexture {
  const tex = canvas ? new THREE.CanvasTexture(canvas) : new THREE.CanvasTexture(new Uint8Array(4) as unknown as HTMLCanvasElement);
  tex.colorSpace = opts.srgb === false ? THREE.NoColorSpace : THREE.SRGBColorSpace;
  tex.wrapS = opts.clamp ? THREE.ClampToEdgeWrapping : THREE.RepeatWrapping;
  tex.wrapT = opts.clamp ? THREE.ClampToEdgeWrapping : THREE.RepeatWrapping;
  if (opts.repeatX !== undefined || opts.repeatY !== undefined) {
    tex.repeat.set(opts.repeatX ?? 1, opts.repeatY ?? 1);
  }
  tex.anisotropy = opts.anisotropy ?? 4;
  tex.needsUpdate = true;
  return tex;
}

function seededRand(seed: number): () => number {
  let s = seed % 2147483647;
  if (s <= 0) s += 2147483646;
  return () => {
    s = (s * 16807) % 2147483647;
    return (s - 1) / 2147483646;
  };
}

/** Sun-baked Sunagakure clay-adobe stucco plaster with layered trowel relief, subtle brick courses & desert grit */
function buildAdobePlasterTextures(aniso: number): [THREE.CanvasTexture, THREE.CanvasTexture] {
  const size = 512;
  const [cCol, ctxCol] = makeCanvas(size, size);
  const [cBmp, ctxBmp] = makeCanvas(size, size);
  const rnd = seededRand(411);

  if (ctxCol && ctxBmp) {
    const grad = ctxCol.createLinearGradient(0, 0, 0, size);
    grad.addColorStop(0, '#e2c496');
    grad.addColorStop(0.5, '#d5ae7a');
    grad.addColorStop(0.88, '#c59762');
    grad.addColorStop(1, '#b58450');
    ctxCol.fillStyle = grad;
    ctxCol.fillRect(0, 0, size, size);

    ctxBmp.fillStyle = '#808080';
    ctxBmp.fillRect(0, 0, size, size);

    // Subtle underlying mudbrick masonry hints peeking softly beneath sun-baked stucco
    const brickH = 32;
    const brickW = 64;
    for (let r = 0; r < size / brickH; r++) {
      const off = (r % 2) * (brickW * 0.5);
      for (let c = -1; c <= size / brickW; c++) {
        if (rnd() > 0.66) {
          const x = c * brickW + off;
          const y = r * brickH;
          ctxCol.fillStyle = 'rgba(154, 102, 56, 0.08)';
          ctxCol.fillRect(x + 2, y + 2, brickW - 4, brickH - 4);
          ctxBmp.fillStyle = 'rgba(148, 148, 148, 0.16)';
          ctxBmp.fillRect(x + 3, y + 3, brickW - 6, brickH - 6);
        }
      }
    }

    // Soft hand-plastered adobe trowel sweeps
    for (let i = 0; i < 240; i++) {
      const x = rnd() * size;
      const y = rnd() * size;
      const rx = 20 + rnd() * 54;
      const ry = 10 + rnd() * 26;
      const v = rnd();
      ctxCol.fillStyle = v > 0.5 ? 'rgba(248, 229, 194, 0.14)' : 'rgba(132, 88, 48, 0.11)';
      ctxCol.beginPath();
      ctxCol.ellipse(x, y, rx, ry, (rnd() - 0.5) * 0.36, 0, Math.PI * 2);
      ctxCol.fill();

      const b = Math.round(110 + v * 36);
      ctxBmp.fillStyle = `rgba(${b},${b},${b},0.22)`;
      ctxBmp.beginPath();
      ctxBmp.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2);
      ctxBmp.fill();
    }

    // Subtle horizontal desert-wind erosion seams & warm cornice shadow lines
    for (let y = 32; y < size; y += 64) {
      ctxCol.strokeStyle = 'rgba(116, 76, 40, 0.16)';
      ctxCol.lineWidth = 2.2;
      ctxCol.beginPath();
      ctxCol.moveTo(0, y);
      for (let x = 0; x <= size; x += 48) {
        ctxCol.lineTo(x, y + (rnd() - 0.5) * 5);
      }
      ctxCol.stroke();

      ctxBmp.strokeStyle = 'rgba(66, 66, 66, 0.34)';
      ctxBmp.lineWidth = 2.2;
      ctxBmp.beginPath();
      ctxBmp.moveTo(0, y);
      ctxBmp.lineTo(size, y);
      ctxBmp.stroke();
    }

    // Delicate vertical desert dust & rain-weathering streaks
    for (let i = 0; i < 40; i++) {
      const x = rnd() * size;
      const y0 = rnd() * size * 0.5;
      const h = 45 + rnd() * 110;
      const sg = ctxCol.createLinearGradient(x, y0, x, y0 + h);
      sg.addColorStop(0, 'rgba(104, 66, 34, 0.12)');
      sg.addColorStop(1, 'rgba(104, 66, 34, 0)');
      ctxCol.fillStyle = sg;
      ctxCol.fillRect(x, y0, 3 + rnd() * 5, h);
    }

    // Fine wind-blown sand grit speckling
    for (let i = 0; i < 1200; i++) {
      const x = rnd() * size;
      const y = rnd() * size;
      ctxCol.fillStyle = rnd() > 0.5 ? 'rgba(255, 242, 214, 0.18)' : 'rgba(98, 62, 34, 0.16)';
      ctxCol.fillRect(x, y, 2, 2);
      const bv = rnd() > 0.5 ? 172 : 90;
      ctxBmp.fillStyle = `rgb(${bv},${bv},${bv})`;
      ctxBmp.fillRect(x, y, 2, 2);
    }
  }

  return [
    finalizeTexture(cCol, { srgb: true, repeatX: 2, repeatY: 2, anisotropy: aniso }),
    finalizeTexture(cBmp, { srgb: false, repeatX: 2, repeatY: 2, anisotropy: aniso }),
  ];
}

/** Wind-carved red-ochre desert sandstone canyon mesa strata */
function buildSandstoneMesaTextures(aniso: number): [THREE.CanvasTexture, THREE.CanvasTexture] {
  const size = 256;
  const [cCol, ctxCol] = makeCanvas(size, size);
  const [cBmp, ctxBmp] = makeCanvas(size, size);
  const rnd = seededRand(523);

  if (ctxCol && ctxBmp) {
    ctxCol.fillStyle = '#b47b4a';
    ctxCol.fillRect(0, 0, size, size);
    ctxBmp.fillStyle = '#7e7e7e';
    ctxBmp.fillRect(0, 0, size, size);

    const bands = ['#c8935f', '#a76d40', '#ba8250', '#965c34', '#d09f6c', '#89522e'];
    let y = 0;
    while (y < size) {
      const h = 10 + Math.floor(rnd() * 18);
      ctxCol.fillStyle = bands[Math.floor(rnd() * bands.length)];
      ctxCol.fillRect(0, y, size, h);

      const bv = 90 + Math.floor(rnd() * 75);
      ctxBmp.fillStyle = `rgb(${bv},${bv},${bv})`;
      ctxBmp.fillRect(0, y, size, h);

      // Deep eroded stratum cleft
      ctxCol.fillStyle = 'rgba(66, 36, 18, 0.42)';
      ctxCol.fillRect(0, y + h - 2, size, 2);
      ctxBmp.fillStyle = '#383838';
      ctxBmp.fillRect(0, y + h - 2, size, 2);

      y += h;
    }

    // Vertical wind-cut rock fractures
    for (let i = 0; i < 26; i++) {
      const x = rnd() * size;
      const y0 = rnd() * size;
      const len = 18 + rnd() * 54;
      ctxCol.strokeStyle = 'rgba(58, 32, 16, 0.34)';
      ctxCol.lineWidth = 1.6;
      ctxCol.beginPath();
      ctxCol.moveTo(x, y0);
      ctxCol.lineTo(x + (rnd() - 0.5) * 8, y0 + len);
      ctxCol.stroke();

      ctxBmp.strokeStyle = '#303030';
      ctxBmp.lineWidth = 2;
      ctxBmp.beginPath();
      ctxBmp.moveTo(x, y0);
      ctxBmp.lineTo(x + (rnd() - 0.5) * 8, y0 + len);
      ctxBmp.stroke();
    }
  }

  return [
    finalizeTexture(cCol, { srgb: true, repeatX: 2, repeatY: 2, anisotropy: aniso }),
    finalizeTexture(cBmp, { srgb: false, repeatX: 2, repeatY: 2, anisotropy: aniso }),
  ];
}

/** Sun-baked desert sandstone plaza tiles dusted with wind-blown golden sand */
function buildSandPlazaTextures(aniso: number): [THREE.CanvasTexture, THREE.CanvasTexture] {
  const size = 256;
  const [cCol, ctxCol] = makeCanvas(size, size);
  const [cBmp, ctxBmp] = makeCanvas(size, size);
  const rnd = seededRand(619);

  if (ctxCol && ctxBmp) {
    ctxCol.fillStyle = '#d6b280';
    ctxCol.fillRect(0, 0, size, size);
    ctxBmp.fillStyle = '#909090';
    ctxBmp.fillRect(0, 0, size, size);

    const tile = 32;
    for (let r = 0; r < size / tile; r++) {
      const offset = (r % 2) * (tile * 0.5);
      for (let c = -1; c <= size / tile; c++) {
        const x = c * tile + offset;
        const y = r * tile;
        const shade = Math.floor((rnd() - 0.5) * 18);
        ctxCol.fillStyle = `rgb(${214 + shade}, ${176 + shade}, ${126 + shade})`;
        ctxCol.fillRect(x + 1, y + 1, tile - 2, tile - 2);
        ctxCol.strokeStyle = 'rgba(130, 88, 48, 0.34)';
        ctxCol.lineWidth = 1.4;
        ctxCol.strokeRect(x + 1, y + 1, tile - 2, tile - 2);

        const bv = 135 + shade;
        ctxBmp.fillStyle = `rgb(${bv},${bv},${bv})`;
        ctxBmp.fillRect(x + 2, y + 2, tile - 4, tile - 4);
      }
    }

    // Drifting wind-rippled golden sand dust streaks across the tiles
    for (let i = 0; i < 42; i++) {
      const y = rnd() * size;
      ctxCol.strokeStyle = 'rgba(238, 206, 152, 0.32)';
      ctxCol.lineWidth = 2 + rnd() * 3;
      ctxCol.beginPath();
      ctxCol.moveTo(0, y);
      ctxCol.bezierCurveTo(size * 0.33, y - 5, size * 0.66, y + 5, size, y);
      ctxCol.stroke();
    }
  }

  return [
    finalizeTexture(cCol, { srgb: true, repeatX: 7, repeatY: 7, anisotropy: aniso }),
    finalizeTexture(cBmp, { srgb: false, repeatX: 7, repeatY: 7, anisotropy: aniso }),
  ];
}

/** Recessed desert arched wind-slot windows with deep jamb shadows & carved latticework */
function buildDesertWindowTexture(aniso: number): THREE.CanvasTexture {
  const [c, ctx] = makeCanvas(512, 256);
  const rnd = seededRand(733);
  if (ctx) {
    const bg = ctx.createLinearGradient(0, 0, 0, 256);
    bg.addColorStop(0, '#c69a68');
    bg.addColorStop(1, '#b68755');
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, 512, 256);

    // Sculpted plaster trim rails & soft shadow recesses
    ctx.fillStyle = '#e0bc88';
    ctx.fillRect(0, 0, 512, 16);
    ctx.fillRect(0, 240, 512, 16);
    ctx.fillStyle = '#8b5e36';
    ctx.fillRect(0, 16, 512, 8);
    ctx.fillRect(0, 232, 512, 8);

    const cols = 8;
    const cellW = 512 / cols;
    for (let row = 0; row < 2; row++) {
      const y0 = row === 0 ? 34 : 138;
      const winH = 84;
      for (let col = 0; col < cols; col++) {
        const cx = col * cellW + cellW * 0.5;
        const winW = cellW * 0.56;
        const lit = rnd() > 0.42;

        // Sunlit lower sill highlight
        ctx.fillStyle = '#e6c794';
        ctx.fillRect(cx - winW * 0.62, y0 + winH - 2, winW * 1.24, 6);

        // Deep arched sandstone reveal shadow
        ctx.fillStyle = '#53351e';
        ctx.beginPath();
        ctx.arc(cx, y0 + winW * 0.5, winW * 0.58, Math.PI, 0, false);
        ctx.lineTo(cx + winW * 0.58, y0 + winH);
        ctx.lineTo(cx - winW * 0.58, y0 + winH);
        ctx.closePath();
        ctx.fill();

        // Inner glazed aperture with warm gradient or cool desert interior shade
        const paneGrad = ctx.createLinearGradient(cx, y0, cx, y0 + winH);
        if (lit) {
          paneGrad.addColorStop(0, '#a66b2d');
          paneGrad.addColorStop(0.45, '#f2c472');
          paneGrad.addColorStop(1, '#ffe4a8');
        } else {
          paneGrad.addColorStop(0, '#1c1510');
          paneGrad.addColorStop(1, '#34271e');
        }
        ctx.fillStyle = paneGrad;
        ctx.beginPath();
        ctx.arc(cx, y0 + winW * 0.54, winW * 0.44, Math.PI, 0, false);
        ctx.lineTo(cx + winW * 0.44, y0 + winH - 5);
        ctx.lineTo(cx - winW * 0.44, y0 + winH - 5);
        ctx.closePath();
        ctx.fill();

        // Carved cedar mashrabiya lattice mullion cross
        ctx.strokeStyle = '#5a3a22';
        ctx.lineWidth = 3.5;
        ctx.beginPath();
        ctx.moveTo(cx, y0 + 10);
        ctx.lineTo(cx, y0 + winH - 5);
        ctx.moveTo(cx - winW * 0.44, y0 + winH * 0.58);
        ctx.lineTo(cx + winW * 0.44, y0 + winH * 0.58);
        ctx.stroke();
      }
    }
  }
  return finalizeTexture(c, { srgb: true, repeatX: 3, repeatY: 1, anisotropy: aniso });
}

/** Sunagakure woven saffron, cream, and terracotta-red desert bazaar shade cloth */
function buildAwningStripeTexture(aniso: number): THREE.CanvasTexture {
  const [c, ctx] = makeCanvas(256, 256);
  if (ctx) {
    const stripes = ['#b8492e', '#ecd4a4', '#d48d2d', '#ecd4a4', '#2e7a6b', '#ecd4a4'];
    const sw = 256 / stripes.length;
    stripes.forEach((col, i) => {
      ctx.fillStyle = col;
      ctx.fillRect(i * sw, 0, sw + 1, 256);
    });

    // Subtle woven textile weft lines
    ctx.strokeStyle = 'rgba(72, 46, 24, 0.14)';
    ctx.lineWidth = 1;
    for (let y = 0; y < 256; y += 6) {
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(256, y);
      ctx.stroke();
    }
  }
  return finalizeTexture(c, { srgb: true, repeatX: 2, repeatY: 1, anisotropy: aniso });
}

/** Weathered dry desert cedar timber planks */
function buildCedarWoodTexture(aniso: number): THREE.CanvasTexture {
  const [c, ctx] = makeCanvas(256, 256);
  const rnd = seededRand(811);
  if (ctx) {
    ctx.fillStyle = '#7c5538';
    ctx.fillRect(0, 0, 256, 256);
    const planks = 8;
    const ph = 256 / planks;
    for (let i = 0; i < planks; i++) {
      const y = i * ph;
      const d = Math.floor((rnd() - 0.5) * 18);
      ctx.fillStyle = `rgb(${124 + d}, ${85 + Math.floor(d * 0.7)}, ${56 + Math.floor(d * 0.5)})`;
      ctx.fillRect(0, y + 1, 256, ph - 2);
      ctx.fillStyle = 'rgba(42, 24, 12, 0.45)';
      ctx.fillRect(0, y, 256, 2);

      // Grain streaks
      for (let g = 0; g < 6; g++) {
        ctx.strokeStyle = 'rgba(54, 34, 18, 0.22)';
        ctx.lineWidth = 1;
        const gy = y + 4 + rnd() * (ph - 8);
        ctx.beginPath();
        ctx.moveTo(0, gy);
        ctx.lineTo(256, gy + (rnd() - 0.5) * 3);
        ctx.stroke();
      }
    }
  }
  return finalizeTexture(c, { srgb: true, repeatX: 1, repeatY: 1, anisotropy: aniso });
}

/**
 * Bold vector-drawn circular '風' (Wind / Kaze) medallion crest for Kazekage Residence & Main Gate!
 * Pure geometric brush strokes — zero OS font dependency so it stays razor-sharp in every container.
 */
function buildWindCrestTexture(aniso: number): THREE.CanvasTexture {
  const size = 256;
  const [c, ctx] = makeCanvas(size, size);
  if (ctx) {
    // Deep emerald-teal Kazekage ground
    ctx.fillStyle = '#236658';
    ctx.fillRect(0, 0, size, size);

    // Outer warm sand-gold double border ring
    ctx.strokeStyle = '#ead4a2';
    ctx.lineWidth = 14;
    ctx.beginPath();
    ctx.arc(128, 128, 114, 0, Math.PI * 2);
    ctx.stroke();

    ctx.strokeStyle = '#17473d';
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.arc(128, 128, 98, 0, Math.PI * 2);
    ctx.stroke();

    // Stylized geometric '風' (Wind) kanji drawn with crisp thick brush strokes
    ctx.strokeStyle = '#f8ecd0';
    ctx.fillStyle = '#f8ecd0';
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';

    // Left sweeping outer stroke (几 left)
    ctx.lineWidth = 15;
    ctx.beginPath();
    ctx.moveTo(76, 66);
    ctx.quadraticCurveTo(74, 142, 54, 186);
    ctx.stroke();

    // Top horizontal + right sweeping hook (几 top & right)
    ctx.beginPath();
    ctx.moveTo(74, 68);
    ctx.lineTo(176, 68);
    ctx.quadraticCurveTo(174, 150, 198, 186);
    ctx.lineTo(206, 174);
    ctx.stroke();

    // Inner top sweeping bar (丿 inside 風)
    ctx.lineWidth = 11;
    ctx.beginPath();
    ctx.moveTo(152, 86);
    ctx.quadraticCurveTo(126, 94, 98, 96);
    ctx.stroke();

    // Inner box (口 of 虫)
    ctx.lineWidth = 10;
    ctx.strokeRect(102, 114, 52, 26);

    // Central vertical spine
    ctx.lineWidth = 11;
    ctx.beginPath();
    ctx.moveTo(128, 94);
    ctx.lineTo(128, 170);
    ctx.stroke();

    // Bottom angled cross stroke + flick dot
    ctx.beginPath();
    ctx.moveTo(96, 174);
    ctx.lineTo(156, 162);
    ctx.stroke();

    ctx.lineWidth = 10;
    ctx.beginPath();
    ctx.moveTo(148, 150);
    ctx.lineTo(164, 174);
    ctx.stroke();
  }
  return finalizeTexture(c, { srgb: true, clamp: true, anisotropy: aniso });
}

/**
 * Bold vector-drawn circular '医' (Medicine / Hospital) medallion for Sunagakure General Hospital!
 * Cream-white circular plaque framed in desert adobe with vivid crimson calligraphy strokes.
 */
function buildHospitalCrestTexture(aniso: number): THREE.CanvasTexture {
  const size = 256;
  const [c, ctx] = makeCanvas(size, size);
  if (ctx) {
    // Clean off-white porcelain plaque ground
    ctx.fillStyle = '#f5eee0';
    ctx.fillRect(0, 0, size, size);

    // Outer warm clay-ochre rim + subtle crimson inner hairline
    ctx.strokeStyle = '#9c6e40';
    ctx.lineWidth = 18;
    ctx.beginPath();
    ctx.arc(128, 128, 118, 0, Math.PI * 2);
    ctx.stroke();

    ctx.strokeStyle = '#c89b66';
    ctx.lineWidth = 6;
    ctx.beginPath();
    ctx.arc(128, 128, 105, 0, Math.PI * 2);
    ctx.stroke();

    // Bold crimson '医' (Medicine) kanji drawn with pure vector strokes
    ctx.strokeStyle = '#9d2428';
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';

    // Outer open box '匚' (top horizontal, left vertical, bottom horizontal)
    ctx.lineWidth = 16;
    ctx.beginPath();
    ctx.moveTo(64, 68);
    ctx.lineTo(192, 68);
    ctx.stroke();

    ctx.beginPath();
    ctx.moveTo(72, 68);
    ctx.lineTo(72, 188);
    ctx.lineTo(196, 188);
    ctx.stroke();

    // Inner '矢' (arrow) radical inside 医
    // Upper-left diagonal flick
    ctx.lineWidth = 12;
    ctx.beginPath();
    ctx.moveTo(116, 86);
    ctx.lineTo(96, 120);
    ctx.stroke();

    // Upper horizontal bar of 矢
    ctx.beginPath();
    ctx.moveTo(106, 104);
    ctx.lineTo(176, 104);
    ctx.stroke();

    // Middle longer horizontal bar of 矢
    ctx.beginPath();
    ctx.moveTo(92, 134);
    ctx.lineTo(184, 134);
    ctx.stroke();

    // Central spine curving down-left
    ctx.beginPath();
    ctx.moveTo(136, 104);
    ctx.quadraticCurveTo(132, 152, 96, 174);
    ctx.stroke();

    // Lower-right diagonal sweep
    ctx.beginPath();
    ctx.moveTo(136, 140);
    ctx.quadraticCurveTo(156, 160, 182, 174);
    ctx.stroke();
  }
  return finalizeTexture(c, { srgb: true, clamp: true, anisotropy: aniso });
}

/**
 * Canonical Sunagakure horizontal recessed clay band dotted with dark circular porthole vents & windows
 * (seen on Sunagakure General Hospital and tall desert clay silo towers).
 */
function buildPortholeBandTexture(aniso: number): THREE.CanvasTexture {
  const [c, ctx] = makeCanvas(512, 256);
  const rnd = seededRand(919);
  if (ctx) {
    const grad = ctx.createLinearGradient(0, 0, 0, 256);
    grad.addColorStop(0, '#c89e69');
    grad.addColorStop(0.5, '#d2aa74');
    grad.addColorStop(1, '#ba8e5a');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 512, 256);

    // Raised beveled plaster trim rails top & bottom with crisp shadow lip
    ctx.fillStyle = '#e8c694';
    ctx.fillRect(0, 0, 512, 22);
    ctx.fillRect(0, 234, 512, 22);

    ctx.fillStyle = '#8b6036';
    ctx.fillRect(0, 22, 512, 14);
    ctx.fillRect(0, 220, 512, 14);

    // Two rows of sculpted recessed desert porthole apertures with sunlit lower rim highlights
    const cols = 8;
    const step = 512 / cols;
    for (let row = 0; row < 2; row++) {
      const cy = row === 0 ? 84 : 172;
      for (let col = 0; col < cols; col++) {
        const cx = col * step + step * 0.5;
        const lit = rnd() > 0.82;

        // Sunlit plaster lower lip rim
        ctx.fillStyle = '#ebd0a2';
        ctx.beginPath();
        ctx.ellipse(cx, cy + 4, 20, 21, 0, 0, Math.PI * 2);
        ctx.fill();

        // Deep upper bevel shadow ring
        ctx.fillStyle = '#4e311a';
        ctx.beginPath();
        ctx.ellipse(cx, cy, 18.5, 20, 0, 0, Math.PI * 2);
        ctx.fill();

        // Inner dark desert aperture or rich recessed amber lantern interior glow
        if (lit) {
          const glow = ctx.createRadialGradient(cx, cy + 5, 2, cx, cy + 2, 15);
          glow.addColorStop(0, '#dfa046');
          glow.addColorStop(0.55, '#9e6224');
          glow.addColorStop(1, '#3b2412');
          ctx.fillStyle = glow;
        } else {
          ctx.fillStyle = '#1f150f';
        }
        ctx.beginPath();
        ctx.ellipse(cx, cy + 2, 13.5, 14.8, 0, 0, Math.PI * 2);
        ctx.fill();
      }
    }
  }
  return finalizeTexture(c, { srgb: true, repeatX: 3, repeatY: 1, anisotropy: aniso });
}

/** Sunagakure hanging vertical emerald & gold hourglass-emblem banner */
function buildSunaBannerTexture(aniso: number): THREE.CanvasTexture {
  const [c, ctx] = makeCanvas(128, 256);
  if (ctx) {
    ctx.fillStyle = '#25695b';
    ctx.fillRect(0, 0, 128, 256);

    // Golden-sand border trim
    ctx.strokeStyle = '#e7cb92';
    ctx.lineWidth = 8;
    ctx.strokeRect(10, 10, 108, 236);

    // Stylized Sunagakure hourglass emblem (vector)
    ctx.fillStyle = '#f6e7c4';
    ctx.beginPath();
    ctx.arc(64, 126, 36, 0, Math.PI * 2);
    ctx.fill();

    ctx.strokeStyle = '#25695b';
    ctx.fillStyle = '#25695b';
    ctx.lineWidth = 6;
    ctx.beginPath();
    ctx.moveTo(44, 102);
    ctx.lineTo(84, 102);
    ctx.lineTo(64, 126);
    ctx.closePath();
    ctx.fill();

    ctx.beginPath();
    ctx.moveTo(44, 150);
    ctx.lineTo(84, 150);
    ctx.lineTo(64, 126);
    ctx.closePath();
    ctx.fill();

    // Decorative corner bars
    ctx.fillStyle = '#e7cb92';
    ctx.fillRect(32, 34, 64, 6);
    ctx.fillRect(32, 214, 64, 6);
  }
  return finalizeTexture(c, { srgb: true, clamp: true, anisotropy: aniso });
}

/** Procedural vector-drawn Sunagakure commercial signboards (zero font dependency) */
function buildSunaSignTexture(
  kind: 'puppet' | 'souk' | 'inn' | 'apothecary' | 'diner',
  aniso: number,
): THREE.CanvasTexture {
  const [c, ctx] = makeCanvas(256, 128);
  if (ctx) {
    const bg =
      kind === 'puppet'
        ? '#4a2c44'
        : kind === 'souk'
          ? '#b3462c'
          : kind === 'inn'
            ? '#256659'
            : kind === 'apothecary'
              ? '#3b5c4d'
              : '#9a4326';
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, 256, 128);

    ctx.strokeStyle = '#edd29c';
    ctx.lineWidth = 8;
    ctx.strokeRect(10, 10, 236, 108);

    ctx.strokeStyle = 'rgba(255,244,216,0.4)';
    ctx.lineWidth = 2;
    ctx.strokeRect(18, 18, 220, 92);

    // Center cream badge disc
    ctx.fillStyle = '#f7ebd1';
    ctx.beginPath();
    ctx.arc(128, 64, 34, 0, Math.PI * 2);
    ctx.fill();

    ctx.strokeStyle = bg;
    ctx.fillStyle = bg;
    ctx.lineWidth = 4;

    if (kind === 'puppet') {
      // Marionette crossbar + strings + puppet mask silhouette
      ctx.beginPath();
      ctx.moveTo(106, 44);
      ctx.lineTo(150, 44);
      ctx.moveTo(128, 36);
      ctx.lineTo(128, 52);
      ctx.stroke();
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.moveTo(114, 44);
      ctx.lineTo(118, 66);
      ctx.moveTo(142, 44);
      ctx.lineTo(138, 66);
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(128, 66, 11, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillRect(118, 78, 20, 12);
    } else if (kind === 'souk') {
      // Desert spice amphora & caravan tent roof icon
      ctx.beginPath();
      ctx.moveTo(102, 54);
      ctx.lineTo(128, 38);
      ctx.lineTo(154, 54);
      ctx.closePath();
      ctx.fill();
      ctx.beginPath();
      ctx.ellipse(128, 74, 14, 16, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillRect(122, 55, 12, 8);
    } else if (kind === 'apothecary') {
      // Desert apothecary mortar & pestle + medicinal leaf
      ctx.beginPath();
      ctx.arc(128, 70, 18, 0, Math.PI, false);
      ctx.closePath();
      ctx.fill();
      ctx.fillRect(114, 86, 28, 5);
      ctx.lineWidth = 5;
      ctx.beginPath();
      ctx.moveTo(132, 64);
      ctx.lineTo(148, 42);
      ctx.stroke();
      ctx.beginPath();
      ctx.ellipse(116, 54, 9, 5, -0.5, 0, Math.PI * 2);
      ctx.fill();
    } else if (kind === 'diner') {
      // Steaming desert spice noodle bowl & chopsticks
      ctx.beginPath();
      ctx.arc(128, 68, 19, 0, Math.PI, false);
      ctx.closePath();
      ctx.fill();
      ctx.fillRect(116, 86, 24, 5);
      ctx.lineWidth = 3.5;
      ctx.beginPath();
      ctx.moveTo(106, 58);
      ctx.lineTo(152, 46);
      ctx.moveTo(108, 63);
      ctx.lineTo(154, 54);
      ctx.stroke();
    } else {
      // Crescent desert moon & steaming oasis tea cup
      ctx.beginPath();
      ctx.arc(128, 68, 17, 0, Math.PI, false);
      ctx.closePath();
      ctx.fill();
      ctx.fillRect(111, 62, 34, 7);
      ctx.lineWidth = 3.5;
      ctx.beginPath();
      ctx.moveTo(118, 54);
      ctx.quadraticCurveTo(114, 46, 120, 40);
      ctx.moveTo(128, 54);
      ctx.quadraticCurveTo(124, 44, 130, 38);
      ctx.moveTo(138, 54);
      ctx.quadraticCurveTo(134, 46, 140, 40);
      ctx.stroke();
    }

    // Flanking desert diamond ornaments
    ctx.fillStyle = '#edd29c';
    for (const dx of [54, 202]) {
      ctx.beginPath();
      ctx.moveTo(dx, 46);
      ctx.lineTo(dx + 14, 64);
      ctx.lineTo(dx, 82);
      ctx.lineTo(dx - 14, 64);
      ctx.closePath();
      ctx.fill();
    }
  }
  return finalizeTexture(c, { srgb: true, clamp: true, anisotropy: aniso });
}

export function createSunaTextureBundle(maxAnisotropy = 4): SunaTextureBundle {
  const [adobePlasterColor, adobePlasterBump] = buildAdobePlasterTextures(maxAnisotropy);
  const [sandstoneMesaColor, sandstoneMesaBump] = buildSandstoneMesaTextures(maxAnisotropy);
  const [sandPlazaColor, sandPlazaBump] = buildSandPlazaTextures(maxAnisotropy);
  const desertWindowColor = buildDesertWindowTexture(maxAnisotropy);
  const awningStripeColor = buildAwningStripeTexture(maxAnisotropy);
  const cedarWoodColor = buildCedarWoodTexture(maxAnisotropy);
  const windCrestColor = buildWindCrestTexture(maxAnisotropy);
  const hospitalCrestColor = buildHospitalCrestTexture(maxAnisotropy);
  const portholeBandColor = buildPortholeBandTexture(maxAnisotropy);
  const sunaBannerColor = buildSunaBannerTexture(maxAnisotropy);
  const signPuppetColor = buildSunaSignTexture('puppet', maxAnisotropy);
  const signSoukColor = buildSunaSignTexture('souk', maxAnisotropy);
  const signInnColor = buildSunaSignTexture('inn', maxAnisotropy);
  const signApothecaryColor = buildSunaSignTexture('apothecary', maxAnisotropy);
  const signDinerColor = buildSunaSignTexture('diner', maxAnisotropy);

  const all = [
    adobePlasterColor,
    adobePlasterBump,
    sandstoneMesaColor,
    sandstoneMesaBump,
    sandPlazaColor,
    sandPlazaBump,
    desertWindowColor,
    awningStripeColor,
    cedarWoodColor,
    windCrestColor,
    hospitalCrestColor,
    portholeBandColor,
    sunaBannerColor,
    signPuppetColor,
    signSoukColor,
    signInnColor,
    signApothecaryColor,
    signDinerColor,
  ];

  return {
    adobePlasterColor,
    adobePlasterBump,
    sandstoneMesaColor,
    sandstoneMesaBump,
    sandPlazaColor,
    sandPlazaBump,
    desertWindowColor,
    awningStripeColor,
    cedarWoodColor,
    windCrestColor,
    hospitalCrestColor,
    portholeBandColor,
    sunaBannerColor,
    signPuppetColor,
    signSoukColor,
    signInnColor,
    signApothecaryColor,
    signDinerColor,
    dispose() {
      for (const t of all) t.dispose();
    },
  };
}
