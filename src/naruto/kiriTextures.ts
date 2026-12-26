import * as THREE from 'three';

function createCanvas(w: number, h: number): HTMLCanvasElement | null {
  if (typeof document === 'undefined') return null;
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  return c;
}

function makeFallbackTexture(hex: number, isSrgb: boolean): THREE.DataTexture {
  const c = new THREE.Color(hex);
  const data = new Uint8Array([
    Math.round(c.r * 255),
    Math.round(c.g * 255),
    Math.round(c.b * 255),
    255,
  ]);
  const tex = new THREE.DataTexture(data, 1, 1);
  tex.colorSpace = isSrgb ? THREE.SRGBColorSpace : THREE.NoColorSpace;
  tex.needsUpdate = true;
  return tex;
}

function finalizeTexture(
  canvas: HTMLCanvasElement,
  opts: { repeatX?: number; repeatY?: number; srgb?: boolean; maxAniso?: number; clamp?: boolean },
): THREE.CanvasTexture {
  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = opts.clamp ? THREE.ClampToEdgeWrapping : THREE.RepeatWrapping;
  tex.wrapT = opts.clamp ? THREE.ClampToEdgeWrapping : THREE.RepeatWrapping;
  if (opts.repeatX !== undefined && opts.repeatY !== undefined) {
    tex.repeat.set(opts.repeatX, opts.repeatY);
  }
  tex.colorSpace = opts.srgb === false ? THREE.NoColorSpace : THREE.SRGBColorSpace;
  tex.generateMipmaps = true;
  tex.minFilter = THREE.LinearMipmapLinearFilter;
  tex.magFilter = THREE.LinearFilter;
  tex.anisotropy = Math.min(16, Math.max(4, opts.maxAniso ?? 8));
  tex.needsUpdate = true;
  return tex;
}

export interface KiriTextureBundle {
  bandedConcreteColor: THREE.Texture;
  bandedConcreteBump: THREE.Texture;
  plasterStoneColor: THREE.Texture;
  plasterStoneBump: THREE.Texture;
  windowGridColor: THREE.Texture;
  karstRockColor: THREE.Texture;
  karstRockBump: THREE.Texture;
  plumRoofColor: THREE.Texture;
  indigoRoofColor: THREE.Texture;
  roofRibBump: THREE.Texture;
  mossCanopyColor: THREE.Texture;
  stonePathColor: THREE.Texture;
  stonePathBump: THREE.Texture;
  woodPlankColor: THREE.Texture;
  canalWaterColor: THREE.Texture;
  bannerWaveColor: THREE.Texture;
  waterCrestColor: THREE.Texture;
  signTeaColor: THREE.Texture;
  signArmoryColor: THREE.Texture;
  signMarketColor: THREE.Texture;
  signApothecaryColor: THREE.Texture;
  signScrollColor: THREE.Texture;
  signArcadeColor: THREE.Texture;
  dispose: () => void;
}

/**
 * Iconic Kirigakure banded warm-taupe/cool-stone cylindrical concrete cladding
 * with recessed horizontal ring seams, Japanese cast-concrete tie-rod dimples,
 * rain-streaked weathering & subtle damp mossy footing variation.
 */
function buildBandedConcreteTexture(maxAniso: number): { color: THREE.Texture; bump: THREE.Texture } {
  const col = createCanvas(512, 512);
  const bmp = createCanvas(512, 512);
  if (!col || !bmp) {
    return {
      color: makeFallbackTexture(0xa8a49a, true),
      bump: makeFallbackTexture(0x808080, false),
    };
  }
  const ctx = col.getContext('2d')!;
  const btx = bmp.getContext('2d')!;

  ctx.fillStyle = '#9a968c';
  ctx.fillRect(0, 0, 512, 512);
  btx.fillStyle = '#848484';
  btx.fillRect(0, 0, 512, 512);

  // Horizontal cast-stone architectural courses
  const courses = 8;
  const ch = 512 / courses;
  for (let i = 0; i < courses; i++) {
    const y = i * ch;
    const toneShift = ((i * 23) % 15) - 7;
    const warmShift = i % 2 === 0 ? 4 : -2;
    const grad = ctx.createLinearGradient(0, y, 0, y + ch);
    grad.addColorStop(
      0,
      `rgb(${136 + toneShift + warmShift}, ${135 + toneShift}, ${129 + toneShift - warmShift})`,
    );
    grad.addColorStop(
      0.16,
      `rgb(${164 + toneShift + warmShift}, ${161 + toneShift}, ${152 + toneShift - warmShift})`,
    );
    grad.addColorStop(
      0.82,
      `rgb(${150 + toneShift + warmShift}, ${148 + toneShift}, ${140 + toneShift - warmShift})`,
    );
    grad.addColorStop(1, `rgb(${112 + toneShift}, ${112 + toneShift}, ${106 + toneShift})`);
    ctx.fillStyle = grad;
    ctx.fillRect(0, y, 512, ch);

    // Subtle stone aggregate mottling inside each course
    for (let s = 0; s < 14; s++) {
      const sx = ((i * 97 + s * 43) % 496) + 4;
      const sy = y + 8 + ((s * 19 + i * 7) % Math.max(8, ch - 18));
      const sw = 18 + (s % 4) * 14;
      const sh = 6 + (s % 3) * 5;
      ctx.fillStyle = s % 2 === 0 ? 'rgba(220, 218, 208, 0.08)' : 'rgba(42, 48, 50, 0.08)';
      ctx.fillRect(sx, sy, sw, sh);
    }

    // Crisp recessed dark horizontal shadow seam + upper bevel highlight
    ctx.fillStyle = 'rgba(26, 33, 38, 0.64)';
    ctx.fillRect(0, y, 512, 4);
    ctx.fillStyle = 'rgba(228, 228, 218, 0.30)';
    ctx.fillRect(0, y + 4, 512, 2);

    btx.fillStyle = '#202020';
    btx.fillRect(0, y, 512, 5);
    btx.fillStyle = '#c8c8c8';
    btx.fillRect(0, y + 5, 512, 4);

    // Staggered vertical ashlar/concrete panel joints + cast tie-rod dimples
    const offset = (i % 2) * 32;
    for (let x = offset; x < 512; x += 64) {
      ctx.fillStyle = 'rgba(38, 46, 50, 0.28)';
      ctx.fillRect(x, y + 4, 2, ch - 4);
      btx.fillStyle = '#484848';
      btx.fillRect(x, y + 4, 2, ch - 4);

      // Subtle architectural concrete tie-hole dimples
      ctx.fillStyle = 'rgba(34, 42, 46, 0.34)';
      ctx.beginPath();
      ctx.arc(x + 32, y + ch * 0.52, 2.2, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  // Soft tapered mist/rain streaks weeping down from horizontal seams
  for (let i = 0; i < 84; i++) {
    const x = (i * 61 + 11) % 512;
    const y = Math.floor((i * 13) % 8) * ch + 4;
    const len = 18 + ((i * 29) % 58);
    const w = 2 + (i % 4);
    const streakGrad = ctx.createLinearGradient(x, y, x, y + len);
    const isMossy = i % 4 === 0;
    streakGrad.addColorStop(0, isMossy ? 'rgba(56, 82, 58, 0.26)' : 'rgba(46, 58, 64, 0.24)');
    streakGrad.addColorStop(1, 'rgba(46, 58, 64, 0.0)');
    ctx.fillStyle = streakGrad;
    ctx.fillRect(x, y, w, len);
  }

  return {
    color: finalizeTexture(col, { repeatX: 2, repeatY: 2, srgb: true, maxAniso }),
    bump: finalizeTexture(bmp, { repeatX: 2, repeatY: 2, srgb: false, maxAniso }),
  };
}

/**
 * Weathered pale-limestone / smooth stucco concrete texture for Mizukage drums,
 * cottage walls, parapets & gate lintels so zero large surfaces look flat or untextured!
 */
function buildPlasterStoneTexture(maxAniso: number): { color: THREE.Texture; bump: THREE.Texture } {
  const col = createCanvas(256, 256);
  const bmp = createCanvas(256, 256);
  if (!col || !bmp) {
    return {
      color: makeFallbackTexture(0xc2beb5, true),
      bump: makeFallbackTexture(0x808080, false),
    };
  }
  const ctx = col.getContext('2d')!;
  const btx = bmp.getContext('2d')!;

  const baseGrad = ctx.createLinearGradient(0, 0, 0, 256);
  baseGrad.addColorStop(0, '#c8c5bc');
  baseGrad.addColorStop(0.5, '#bbb8ae');
  baseGrad.addColorStop(1, '#a7a59b');
  ctx.fillStyle = baseGrad;
  ctx.fillRect(0, 0, 256, 256);

  btx.fillStyle = '#808080';
  btx.fillRect(0, 0, 256, 256);

  // Subtle horizontal stucco bands + fine damp grain
  for (let y = 0; y < 256; y += 64) {
    ctx.fillStyle = 'rgba(34, 42, 46, 0.24)';
    ctx.fillRect(0, y, 256, 2);
    ctx.fillStyle = 'rgba(240, 240, 232, 0.22)';
    ctx.fillRect(0, y + 2, 256, 1.5);
    btx.fillStyle = '#4e4e4e';
    btx.fillRect(0, y, 256, 2);
  }

  for (let i = 0; i < 160; i++) {
    const x = (i * 53 + 7) % 256;
    const y = (i * 89 + 13) % 256;
    const r = 4 + (i % 6) * 2;
    ctx.fillStyle = i % 2 === 0 ? 'rgba(235, 234, 226, 0.09)' : 'rgba(48, 60, 62, 0.08)';
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.fill();

    btx.fillStyle = i % 2 === 0 ? 'rgba(155,155,155,0.22)' : 'rgba(105,105,105,0.22)';
    btx.fillRect(x, y, r, 2);
  }

  return {
    color: finalizeTexture(col, { repeatX: 2, repeatY: 2, srgb: true, maxAniso }),
    bump: finalizeTexture(bmp, { repeatX: 2, repeatY: 2, srgb: false, maxAniso }),
  };
}

/**
 * Kirigakure rhythmic recessed square dark tower window grid
 * with deep stone reveals, steel mullions, cool mist sky-glint & occasional warm lantern rooms.
 */
function buildKiriWindowGridTexture(maxAniso: number): THREE.Texture {
  const c = createCanvas(512, 256);
  if (!c) return makeFallbackTexture(0x3a4854, true);
  const ctx = c.getContext('2d')!;

  ctx.fillStyle = '#96938a';
  ctx.fillRect(0, 0, 512, 256);

  // Horizontal structural concrete stringcourses
  for (let row = 0; row < 4; row++) {
    const y = row * 64;
    ctx.fillStyle = 'rgba(32, 39, 44, 0.45)';
    ctx.fillRect(0, y, 512, 4);
    ctx.fillStyle = 'rgba(236, 238, 232, 0.34)';
    ctx.fillRect(0, y + 4, 512, 2);
  }

  const cols = 12;
  const rows = 4;
  const cw = 512 / cols;
  const ch = 256 / rows;

  for (let r = 0; r < rows; r++) {
    for (let col = 0; col < cols; col++) {
      const wx = col * cw + 7;
      const wy = r * ch + 13;
      const ww = cw - 14;
      const wh = ch - 24;

      // Deep dark stone recess & projecting lower sill
      ctx.fillStyle = '#252d34';
      ctx.fillRect(wx - 2.5, wy - 2.5, ww + 5, wh + 5);
      ctx.fillStyle = '#c8c6bd';
      ctx.fillRect(wx - 3, wy + wh + 2, ww + 6, 3);

      const lit = (r * 7 + col * 5) % 8 === 0;
      const grad = ctx.createLinearGradient(wx, wy, wx, wy + wh);
      if (lit) {
        grad.addColorStop(0, '#c7923c');
        grad.addColorStop(0.55, '#ecc76e');
        grad.addColorStop(1, '#fff0b8');
      } else {
        grad.addColorStop(0, '#16232d');
        grad.addColorStop(0.55, '#253947');
        grad.addColorStop(1, '#416170');
      }
      ctx.fillStyle = grad;
      ctx.fillRect(wx, wy, ww, wh);

      // Recessed lintel shadow + diagonal anime glass reflection
      ctx.fillStyle = 'rgba(10, 15, 20, 0.44)';
      ctx.fillRect(wx, wy, ww, 5);
      ctx.fillStyle = lit ? 'rgba(255, 252, 234, 0.35)' : 'rgba(182, 224, 236, 0.28)';
      ctx.beginPath();
      ctx.moveTo(wx + 3, wy + 5);
      ctx.lineTo(wx + 10, wy + 5);
      ctx.lineTo(wx + 6, wy + wh - 2);
      ctx.lineTo(wx + 2, wy + wh - 2);
      ctx.closePath();
      ctx.fill();

      // Crisp dark-iron window muntin cross
      ctx.fillStyle = '#1f2830';
      ctx.fillRect(wx + ww * 0.5 - 1, wy, 2, wh);
      ctx.fillRect(wx, wy + wh * 0.52, ww, 1.5);
    }
  }

  return finalizeTexture(c, { repeatX: 2, repeatY: 1, srgb: true, maxAniso });
}

/**
 * Painterly Naruto Shippuden Guilin karst sea-stack limestone texture:
 * Smooth vertical cel-shaded cliff striations, tapered rock ridges, clinging emerald moss bands,
 * and soft misty atmospheric base blend (zero blocky rectangular pixel artifacts!).
 */
function buildKarstRockTexture(maxAniso: number): { color: THREE.Texture; bump: THREE.Texture } {
  const col = createCanvas(512, 512);
  const bmp = createCanvas(512, 512);
  if (!col || !bmp) {
    return {
      color: makeFallbackTexture(0x526168, true),
      bump: makeFallbackTexture(0x808080, false),
    };
  }
  const ctx = col.getContext('2d')!;
  const btx = bmp.getContext('2d')!;

  // Seamless cool weathered Kirigakure coastal slate-granite base (zero vertical gradient seam!)
  ctx.fillStyle = '#53626a';
  ctx.fillRect(0, 0, 512, 512);
  btx.fillStyle = '#808080';
  btx.fillRect(0, 0, 512, 512);

  // Subtle tileable horizontal/slanted geological rock strata bands (wrapping cleanly across 0..512)
  for (let i = 0; i < 42; i++) {
    const baseY = (i * 29 + 11) % 512;
    const h = 10 + (i % 5) * 9;
    const isLight = i % 2 === 0;
    const shade = isLight ? 'rgba(138, 152, 160, 0.24)' : 'rgba(34, 44, 52, 0.30)';
    const bShade = isLight ? 'rgba(174, 174, 174, 0.34)' : 'rgba(56, 56, 56, 0.36)';
    for (const dy of [-512, 0, 512]) {
      ctx.fillStyle = shade;
      btx.fillStyle = bShade;
      ctx.beginPath();
      btx.beginPath();
      ctx.moveTo(0, baseY + dy);
      btx.moveTo(0, baseY + dy);
      for (let x = 32; x <= 512; x += 32) {
        const yOff = Math.sin((x / 512) * Math.PI * 2 * (1 + (i % 2)) + i * 1.3) * 8;
        ctx.lineTo(x, baseY + dy + yOff);
        btx.lineTo(x, baseY + dy + yOff);
      }
      for (let x = 512; x >= 0; x -= 32) {
        const yOff = Math.sin((x / 512) * Math.PI * 2 * (1 + (i % 2)) + i * 1.3) * 8;
        ctx.lineTo(x, baseY + dy + yOff + h);
        btx.lineTo(x, baseY + dy + yOff + h);
      }
      ctx.closePath();
      btx.closePath();
      ctx.fill();
      btx.fill();
    }
  }

  // Tileable fractured basalt/granite facets & joint cracks
  for (let i = 0; i < 95; i++) {
    const cx = (i * 67 + 23) % 512;
    const cy = (i * 97 + 41) % 512;
    const rx = 18 + (i % 5) * 12;
    const ry = 10 + (i % 4) * 7;
    const isDark = i % 3 === 0;
    const fill = isDark ? 'rgba(30, 39, 46, 0.26)' : 'rgba(130, 145, 152, 0.16)';
    const bFill = isDark ? 'rgba(52, 52, 52, 0.32)' : 'rgba(176, 176, 176, 0.26)';
    for (const ox of [-512, 0, 512]) {
      for (const oy of [-512, 0, 512]) {
        if (cx + ox + rx < 0 || cx + ox - rx > 512 || cy + oy + ry < 0 || cy + oy - ry > 512) continue;
        ctx.fillStyle = fill;
        btx.fillStyle = bFill;
        ctx.beginPath();
        btx.beginPath();
        ctx.ellipse(cx + ox, cy + oy, rx, ry, ((i % 5) - 2) * 0.2, 0, Math.PI * 2);
        btx.ellipse(cx + ox, cy + oy, rx, ry, ((i % 5) - 2) * 0.2, 0, Math.PI * 2);
        ctx.fill();
        btx.fill();
      }
    }
  }

  // Subtle horizontal ledge cracks + sparse coastal lichen/moss accents (no loud green curtains!)
  ctx.lineCap = 'round';
  btx.lineCap = 'round';
  for (let i = 0; i < 34; i++) {
    const sx = (i * 83 + 17) % 512;
    const sy = (i * 61 + 29) % 512;
    const len = 36 + (i % 5) * 26;
    const tilt = ((i % 5) - 2) * 5;
    ctx.strokeStyle = 'rgba(24, 32, 38, 0.42)';
    btx.strokeStyle = 'rgba(28, 28, 28, 0.65)';
    ctx.lineWidth = 1.6 + (i % 2) * 0.9;
    btx.lineWidth = ctx.lineWidth + 1;
    for (const ox of [-512, 0, 512]) {
      ctx.beginPath();
      btx.beginPath();
      ctx.moveTo(sx + ox, sy);
      ctx.lineTo(sx + ox + len * 0.5, sy + tilt * 0.6);
      ctx.lineTo(sx + ox + len, sy + tilt);
      ctx.stroke();
      btx.stroke();
    }
  }

  for (let i = 0; i < 24; i++) {
    const x = (i * 113 + 31) % 512;
    const y = (i * 73 + 19) % 512;
    const rx = 20 + (i % 3) * 12;
    const ry = 8 + (i % 3) * 4;
    const mg = ctx.createRadialGradient(x, y, 2, x, y, rx);
    mg.addColorStop(0, 'rgba(48, 76, 56, 0.34)');
    mg.addColorStop(1, 'rgba(48, 76, 56, 0.0)');
    ctx.fillStyle = mg;
    ctx.beginPath();
    ctx.ellipse(x, y, rx, ry, ((i % 3) - 1) * 0.14, 0, Math.PI * 2);
    ctx.fill();
  }

  return {
    color: finalizeTexture(col, { repeatX: 2, repeatY: 2, srgb: true, maxAniso }),
    bump: finalizeTexture(bmp, { repeatX: 2, repeatY: 2, srgb: false, maxAniso }),
  };
}

/**
 * Rich ribbed dome roofing texture + standing-seam bump map for Kirigakure's iconic
 * deep eggplant-plum and storm-indigo pagoda dome roofs!
 */
function buildTiledDomeRoofTexture(
  baseHex: string,
  highlightHex: string,
  shadowHex: string,
  maxAniso: number,
): THREE.Texture {
  const c = createCanvas(512, 512);
  if (!c) return makeFallbackTexture(0x4b334c, true);
  const ctx = c.getContext('2d')!;

  ctx.fillStyle = baseHex;
  ctx.fillRect(0, 0, 512, 512);

  const ribs = 20;
  const rw = 512 / ribs;
  for (let i = 0; i < ribs; i++) {
    const x = i * rw;
    const grad = ctx.createLinearGradient(x, 0, x + rw, 0);
    grad.addColorStop(0, shadowHex);
    grad.addColorStop(0.2, highlightHex);
    grad.addColorStop(0.55, baseHex);
    grad.addColorStop(0.88, baseHex);
    grad.addColorStop(1, shadowHex);
    ctx.fillStyle = grad;
    ctx.fillRect(x, 0, rw, 512);

    // Crisp specular standing-seam crest line & deep seam groove
    ctx.fillStyle = 'rgba(255, 255, 255, 0.22)';
    ctx.fillRect(x + rw * 0.18, 0, 2, 512);
    ctx.fillStyle = 'rgba(10, 8, 18, 0.42)';
    ctx.fillRect(x, 0, 2.5, 512);
  }

  // Horizontal overlapping ceramic shingle bands + subtle rain sheen
  for (let y = 0; y < 512; y += 64) {
    ctx.fillStyle = 'rgba(14, 12, 22, 0.36)';
    ctx.fillRect(0, y, 512, 5);
    ctx.fillStyle = 'rgba(255, 255, 255, 0.14)';
    ctx.fillRect(0, y + 5, 512, 3);
  }

  // Subtle vertical atmospheric darkening toward eaves
  const eaveShade = ctx.createLinearGradient(0, 0, 0, 512);
  eaveShade.addColorStop(0, 'rgba(18, 14, 26, 0.24)');
  eaveShade.addColorStop(0.45, 'rgba(255, 255, 255, 0.04)');
  eaveShade.addColorStop(1, 'rgba(18, 14, 26, 0.16)');
  ctx.fillStyle = eaveShade;
  ctx.fillRect(0, 0, 512, 512);

  return finalizeTexture(c, { repeatX: 3, repeatY: 2, srgb: true, maxAniso });
}

function buildRoofRibBumpTexture(maxAniso: number): THREE.Texture {
  const c = createCanvas(512, 512);
  if (!c) return makeFallbackTexture(0x808080, false);
  const ctx = c.getContext('2d')!;
  ctx.fillStyle = '#707070';
  ctx.fillRect(0, 0, 512, 512);
  const ribs = 20;
  const rw = 512 / ribs;
  for (let i = 0; i < ribs; i++) {
    const x = i * rw;
    const grad = ctx.createLinearGradient(x, 0, x + rw, 0);
    grad.addColorStop(0, '#282828');
    grad.addColorStop(0.24, '#e8e8e8');
    grad.addColorStop(0.68, '#888888');
    grad.addColorStop(1, '#282828');
    ctx.fillStyle = grad;
    ctx.fillRect(x, 0, rw, 512);
  }
  for (let y = 0; y < 512; y += 64) {
    ctx.fillStyle = '#282828';
    ctx.fillRect(0, y, 512, 5);
    ctx.fillStyle = '#c8c8c8';
    ctx.fillRect(0, y + 5, 512, 3);
  }
  return finalizeTexture(c, { repeatX: 3, repeatY: 2, srgb: false, maxAniso });
}

/**
 * Rich multi-layered damp rainforest moss & fern rooftop canopy texture.
 */
function buildMossCanopyTexture(maxAniso: number): THREE.Texture {
  const c = createCanvas(256, 256);
  if (!c) return makeFallbackTexture(0x345233, true);
  const ctx = c.getContext('2d')!;

  ctx.fillStyle = '#294029';
  ctx.fillRect(0, 0, 256, 256);

  const greens = ['#3b5c37', '#243a25', '#4c7041', '#314f32', '#1d3020', '#5a7f4c'];
  for (let i = 0; i < 180; i++) {
    const x = (i * 53 + 13) % 256;
    const y = (i * 89 + 29) % 256;
    const r = 7 + (i % 5) * 5;
    ctx.fillStyle = greens[i % greens.length];
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.fill();
  }

  // Tiny sunlit fern highlights
  ctx.fillStyle = 'rgba(138, 178, 114, 0.28)';
  for (let i = 0; i < 90; i++) {
    const x = (i * 71 + 19) % 256;
    const y = (i * 47 + 7) % 256;
    ctx.beginPath();
    ctx.arc(x, y, 2.5 + (i % 3), 0, Math.PI * 2);
    ctx.fill();
  }

  return finalizeTexture(c, { repeatX: 2, repeatY: 2, srgb: true, maxAniso });
}

/**
 * Rain-washed damp Kirigakure slate flagstone & mossy cobblestone courtyard texture + bump.
 */
function buildStonePathTexture(maxAniso: number): { color: THREE.Texture; bump: THREE.Texture } {
  const c = createCanvas(256, 256);
  const b = createCanvas(256, 256);
  if (!c || !b) {
    return {
      color: makeFallbackTexture(0x6e7b79, true),
      bump: makeFallbackTexture(0x808080, false),
    };
  }
  const ctx = c.getContext('2d')!;
  const btx = b.getContext('2d')!;

  ctx.fillStyle = '#4c5a57';
  ctx.fillRect(0, 0, 256, 256);
  btx.fillStyle = '#303030';
  btx.fillRect(0, 0, 256, 256);

  const rows = 8;
  const cols = 4;
  const rh = 256 / rows;
  const cw = 256 / cols;
  for (let r = 0; r < rows; r++) {
    const off = (r % 2) * (cw * 0.5);
    for (let col = -1; col <= cols; col++) {
      const x = col * cw + off;
      const y = r * rh;
      const v = ((r * 13 + col * 19) % 22) - 11;
      ctx.fillStyle = `rgb(${102 + v}, ${112 + v}, ${110 + v})`;
      ctx.fillRect(x + 2, y + 2, cw - 4, rh - 4);
      // Subtle top stone highlight & damp moss seam tint
      ctx.fillStyle = 'rgba(210, 224, 222, 0.14)';
      ctx.fillRect(x + 3, y + 3, cw - 6, 3);
      if ((r + col) % 3 === 0) {
        ctx.fillStyle = 'rgba(48, 78, 52, 0.34)';
        ctx.fillRect(x, y, cw, 2.5);
      }

      btx.fillStyle = '#b4b4b4';
      btx.fillRect(x + 2, y + 2, cw - 4, rh - 4);
    }
  }

  return {
    color: finalizeTexture(c, { repeatX: 3, repeatY: 3, srgb: true, maxAniso }),
    bump: finalizeTexture(b, { repeatX: 3, repeatY: 3, srgb: false, maxAniso }),
  };
}

/**
 * Weathered rain-darkened cedar wood plank texture for harbor piers, stalls, boats & eaves.
 */
function buildWoodPlankTexture(maxAniso: number): THREE.Texture {
  const c = createCanvas(256, 256);
  if (!c) return makeFallbackTexture(0x524033, true);
  const ctx = c.getContext('2d')!;

  ctx.fillStyle = '#4e3d30';
  ctx.fillRect(0, 0, 256, 256);

  const planks = 8;
  const ph = 256 / planks;
  for (let i = 0; i < planks; i++) {
    const y = i * ph;
    const shift = ((i * 17) % 16) - 8;
    ctx.fillStyle = `rgb(${84 + shift}, ${66 + shift}, ${52 + shift})`;
    ctx.fillRect(0, y + 2, 256, ph - 3);
    ctx.fillStyle = 'rgba(22, 16, 12, 0.55)';
    ctx.fillRect(0, y, 256, 2);

    // Fine horizontal wood grain streaks
    ctx.fillStyle = 'rgba(30, 22, 16, 0.22)';
    for (let g = 0; g < 3; g++) {
      ctx.fillRect(0, y + 7 + g * 8, 256, 1.5);
    }
  }

  return finalizeTexture(c, { repeatX: 2, repeatY: 2, srgb: true, maxAniso });
}

/**
 * Subtle rippled dark misty teal canal water surface texture.
 */
function buildCanalWaterTexture(maxAniso: number): THREE.Texture {
  const c = createCanvas(256, 256);
  if (!c) return makeFallbackTexture(0x285668, true);
  const ctx = c.getContext('2d')!;

  ctx.fillStyle = '#255264';
  ctx.fillRect(0, 0, 256, 256);

  // Soft anime water sheen ripples
  for (let i = 0; i < 42; i++) {
    const x = (i * 59 + 11) % 256;
    const y = (i * 37 + 7) % 256;
    const len = 24 + (i % 4) * 14;
    ctx.strokeStyle = i % 2 === 0 ? 'rgba(142, 198, 210, 0.26)' : 'rgba(18, 42, 54, 0.30)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.quadraticCurveTo(x + len * 0.5, y - 3, x + len, y);
    ctx.stroke();
  }

  return finalizeTexture(c, { repeatX: 3, repeatY: 3, srgb: true, maxAniso });
}

/**
 * Ceremonial Kirigakure hanging silver-linen banner with vertical slate border & 4-wave mist emblem.
 */
function buildBannerWaveTexture(maxAniso: number): THREE.Texture {
  const c = createCanvas(128, 384);
  if (!c) return makeFallbackTexture(0xdfe9ec, true);
  const ctx = c.getContext('2d')!;

  const grad = ctx.createLinearGradient(0, 0, 0, 384);
  grad.addColorStop(0, '#e8f0f2');
  grad.addColorStop(0.7, '#d5e2e6');
  grad.addColorStop(1, '#b8cbd1');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 128, 384);

  // Deep indigo/plum ceremonial trim bars top, bottom & sides
  ctx.fillStyle = '#335276';
  ctx.fillRect(0, 0, 128, 22);
  ctx.fillRect(0, 344, 128, 20);
  ctx.fillStyle = '#5c3c5a';
  ctx.fillRect(0, 22, 128, 8);
  ctx.fillRect(0, 336, 128, 8);
  ctx.fillStyle = 'rgba(51, 82, 118, 0.35)';
  ctx.fillRect(10, 30, 5, 306);
  ctx.fillRect(113, 30, 5, 306);

  // Iconic Kirigakure 4-wave mist emblem centered vertically
  ctx.strokeStyle = '#25394a';
  ctx.lineWidth = 7;
  ctx.lineCap = 'round';
  for (let i = 0; i < 4; i++) {
    const y = 132 + i * 28;
    ctx.beginPath();
    ctx.moveTo(30, y);
    ctx.quadraticCurveTo(47, y - 11, 64, y);
    ctx.quadraticCurveTo(81, y + 11, 98, y);
    ctx.stroke();
  }

  return finalizeTexture(c, { srgb: true, maxAniso, clamp: true });
}

/**
 * Vector-drawn '水' (Water / Mizukage) Kanji Crest Medallion (zero OS CJK font dependency!).
 */
function buildWaterCrestTexture(maxAniso: number): THREE.Texture {
  const c = createCanvas(512, 512);
  if (!c) return makeFallbackTexture(0xeef5f7, true);
  const ctx = c.getContext('2d')!;

  // Misty ivory-silver porcelain disc with subtle radial vignette
  const bgGrad = ctx.createRadialGradient(256, 230, 40, 256, 256, 240);
  bgGrad.addColorStop(0, '#f4f9fa');
  bgGrad.addColorStop(0.75, '#e2ecef');
  bgGrad.addColorStop(1, '#c8d9df');
  ctx.fillStyle = bgGrad;
  ctx.fillRect(0, 0, 512, 512);

  ctx.strokeStyle = '#2e4d70';
  ctx.lineWidth = 34;
  ctx.beginPath();
  ctx.arc(256, 256, 232, 0, Math.PI * 2);
  ctx.stroke();

  ctx.strokeStyle = '#5c3c5a';
  ctx.lineWidth = 10;
  ctx.beginPath();
  ctx.arc(256, 256, 202, 0, Math.PI * 2);
  ctx.stroke();

  // Crisp calligraphic vector '水' (Water) strokes
  ctx.strokeStyle = '#18242f';
  ctx.fillStyle = '#18242f';
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  ctx.lineWidth = 30;

  ctx.beginPath();
  ctx.moveTo(256, 114);
  ctx.lineTo(256, 388);
  ctx.lineTo(210, 356);
  ctx.stroke();

  ctx.beginPath();
  ctx.moveTo(130, 224);
  ctx.lineTo(208, 224);
  ctx.quadraticCurveTo(188, 294, 120, 354);
  ctx.stroke();

  ctx.beginPath();
  ctx.moveTo(376, 172);
  ctx.lineTo(298, 240);
  ctx.stroke();

  ctx.beginPath();
  ctx.moveTo(268, 224);
  ctx.quadraticCurveTo(324, 304, 394, 358);
  ctx.stroke();

  return finalizeTexture(c, { srgb: true, maxAniso, clamp: true });
}

/**
 * Vector-drawn Kirigakure commercial signboards (zero OS CJK font dependency).
 */
function buildKiriCommercialSignTexture(
  kind: 'tea' | 'armory' | 'market' | 'apothecary' | 'scroll' | 'arcade',
  maxAniso: number,
): THREE.Texture {
  const c = createCanvas(512, 256);
  if (!c) return makeFallbackTexture(0x284159, true);
  const ctx = c.getContext('2d')!;

  const bgMap: Record<typeof kind, string> = {
    armory: '#36223b',
    tea: '#203e52',
    market: '#254457',
    apothecary: '#1f4239',
    scroll: '#223654',
    arcade: '#3d2840',
  };
  const borderMap: Record<typeof kind, string> = {
    armory: '#c2a8cc',
    tea: '#96c6d6',
    market: '#96c6d6',
    apothecary: '#9ed1b4',
    scroll: '#a4c4e4',
    arcade: '#d8b4c8',
  };
  const bg = bgMap[kind];
  const border = borderMap[kind];

  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, 512, 256);

  ctx.strokeStyle = border;
  ctx.lineWidth = 10;
  ctx.strokeRect(14, 14, 484, 228);
  ctx.lineWidth = 4;
  ctx.strokeRect(28, 28, 456, 200);

  ctx.fillStyle = '#eef4f5';
  ctx.beginPath();
  ctx.arc(256, 128, 72, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = border;
  ctx.lineWidth = 6;
  ctx.stroke();

  ctx.strokeStyle = '#1b2833';
  ctx.fillStyle = '#1b2833';
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';

  if (kind === 'tea') {
    ctx.lineWidth = 9;
    for (let i = 0; i < 3; i++) {
      const y = 98 + i * 30;
      ctx.beginPath();
      ctx.moveTo(212, y);
      ctx.quadraticCurveTo(234, y - 14, 256, y);
      ctx.quadraticCurveTo(278, y + 14, 300, y);
      ctx.stroke();
    }
    ctx.fillStyle = '#cde6ee';
    ctx.strokeStyle = '#cde6ee';
    ctx.lineWidth = 5;
    for (const cx of [104, 408]) {
      ctx.beginPath();
      ctx.roundRect(cx - 26, 122, 52, 42, [4, 4, 18, 18]);
      ctx.fill();
      for (const sx of [-12, 0, 12]) {
        ctx.beginPath();
        ctx.moveTo(cx + sx, 112);
        ctx.quadraticCurveTo(cx + sx - 5, 96, cx + sx + 4, 82);
        ctx.stroke();
      }
    }
  } else if (kind === 'armory') {
    for (const dir of [-1, 1]) {
      ctx.save();
      ctx.translate(256, 128);
      ctx.rotate(dir * 0.72);
      ctx.fillStyle = '#252c36';
      ctx.fillRect(-10, -48, 20, 62);
      ctx.fillStyle = '#eef4f5';
      ctx.beginPath();
      ctx.arc(0, -24, 5, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#5c3c5a';
      ctx.fillRect(-4, 14, 8, 30);
      ctx.restore();
    }
    ctx.strokeStyle = '#d9c6e0';
    ctx.lineWidth = 6;
    for (const cx of [104, 408]) {
      for (let i = -1; i <= 1; i++) {
        ctx.beginPath();
        ctx.moveTo(cx - 28, 128 + i * 20);
        ctx.quadraticCurveTo(cx, 116 + i * 20, cx + 28, 128 + i * 20);
        ctx.stroke();
      }
    }
  } else if (kind === 'market') {
    ctx.lineWidth = 9;
    ctx.beginPath();
    ctx.moveTo(212, 128);
    ctx.quadraticCurveTo(256, 86, 294, 128);
    ctx.quadraticCurveTo(256, 170, 212, 128);
    ctx.fill();
    ctx.beginPath();
    ctx.moveTo(286, 128);
    ctx.lineTo(310, 108);
    ctx.lineTo(310, 148);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#eef4f5';
    ctx.beginPath();
    ctx.arc(236, 122, 6, 0, Math.PI * 2);
    ctx.fill();

    ctx.strokeStyle = '#9fd3e3';
    ctx.lineWidth = 6;
    for (const cx of [104, 408]) {
      ctx.beginPath();
      ctx.arc(cx, 128, 24, 0, Math.PI * 1.5);
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(cx, 128, 12, Math.PI * 0.5, Math.PI * 2);
      ctx.stroke();
    }
  } else if (kind === 'apothecary') {
    // Medicinal mortar & glowing emerald herb leaf inside medallion
    ctx.fillStyle = '#254d3c';
    ctx.beginPath();
    ctx.ellipse(256, 148, 36, 22, 0, 0, Math.PI);
    ctx.fill();
    ctx.fillRect(220, 134, 72, 16);
    // Pestle
    ctx.strokeStyle = '#1b2833';
    ctx.lineWidth = 10;
    ctx.beginPath();
    ctx.moveTo(262, 132);
    ctx.lineTo(292, 92);
    ctx.stroke();
    // Sprouting medicinal leaves
    ctx.fillStyle = '#3b7a52';
    ctx.beginPath();
    ctx.ellipse(238, 108, 20, 10, -0.6, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.ellipse(256, 98, 18, 9, -1.2, 0, Math.PI * 2);
    ctx.fill();

    // Flanking apothecary potion flasks
    ctx.fillStyle = '#a8dec0';
    ctx.strokeStyle = '#a8dec0';
    ctx.lineWidth = 5;
    for (const cx of [104, 408]) {
      ctx.beginPath();
      ctx.arc(cx, 142, 22, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillRect(cx - 8, 96, 16, 28);
      ctx.fillRect(cx - 14, 92, 28, 7);
    }
  } else if (kind === 'scroll') {
    // Unrolled shinobi jutsu scroll inside medallion
    ctx.fillStyle = '#2e4d70';
    ctx.fillRect(216, 92, 80, 72);
    ctx.fillStyle = '#f2f6f8';
    ctx.fillRect(226, 100, 60, 56);
    ctx.fillStyle = '#5c3c5a';
    ctx.fillRect(204, 86, 14, 84);
    ctx.fillRect(294, 86, 14, 84);
    ctx.strokeStyle = '#1b2833';
    ctx.lineWidth = 5;
    for (let i = 0; i < 3; i++) {
      ctx.beginPath();
      ctx.moveTo(234, 112 + i * 16);
      ctx.lineTo(278, 112 + i * 16);
      ctx.stroke();
    }
    // Flanking mist-wave seals
    ctx.strokeStyle = '#a4c4e4';
    ctx.lineWidth = 6;
    for (const cx of [104, 408]) {
      ctx.strokeRect(cx - 24, 96, 48, 64);
      ctx.beginPath();
      ctx.moveTo(cx - 14, 128);
      ctx.lineTo(cx + 14, 128);
      ctx.stroke();
    }
  } else {
    // Covered Bazaar Arcade: twin hanging lanterns & arched pagoda motif
    ctx.strokeStyle = '#1b2833';
    ctx.lineWidth = 9;
    ctx.beginPath();
    ctx.moveTo(206, 134);
    ctx.quadraticCurveTo(256, 80, 306, 134);
    ctx.stroke();
    ctx.fillStyle = '#5c3c5a';
    ctx.beginPath();
    ctx.arc(256, 144, 24, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#f2d98c';
    ctx.beginPath();
    ctx.arc(256, 144, 13, 0, Math.PI * 2);
    ctx.fill();

    // Flanking glowing bazaar lantern silhouettes
    for (const cx of [104, 408]) {
      ctx.fillStyle = '#f2d98c';
      ctx.beginPath();
      ctx.ellipse(cx, 132, 20, 28, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#d8b4c8';
      ctx.fillRect(cx - 16, 98, 32, 8);
      ctx.fillRect(cx - 14, 158, 28, 8);
    }
  }

  return finalizeTexture(c, { srgb: true, maxAniso, clamp: true });
}

export function createKiriTextureBundle(maxAniso = 4): KiriTextureBundle {
  const concrete = buildBandedConcreteTexture(maxAniso);
  const plaster = buildPlasterStoneTexture(maxAniso);
  const windowGridColor = buildKiriWindowGridTexture(maxAniso);
  const karst = buildKarstRockTexture(maxAniso);
  const plumRoofColor = buildTiledDomeRoofTexture('#4b324d', '#6b4c6e', '#2e1d30', maxAniso);
  const indigoRoofColor = buildTiledDomeRoofTexture('#32507a', '#4f76a8', '#1e3352', maxAniso);
  const roofRibBump = buildRoofRibBumpTexture(maxAniso);
  const mossCanopyColor = buildMossCanopyTexture(maxAniso);
  const stonePath = buildStonePathTexture(maxAniso);
  const woodPlankColor = buildWoodPlankTexture(maxAniso);
  const canalWaterColor = buildCanalWaterTexture(maxAniso);
  const bannerWaveColor = buildBannerWaveTexture(maxAniso);
  const waterCrestColor = buildWaterCrestTexture(maxAniso);
  const signTeaColor = buildKiriCommercialSignTexture('tea', maxAniso);
  const signArmoryColor = buildKiriCommercialSignTexture('armory', maxAniso);
  const signMarketColor = buildKiriCommercialSignTexture('market', maxAniso);
  const signApothecaryColor = buildKiriCommercialSignTexture('apothecary', maxAniso);
  const signScrollColor = buildKiriCommercialSignTexture('scroll', maxAniso);
  const signArcadeColor = buildKiriCommercialSignTexture('arcade', maxAniso);

  const all = [
    concrete.color,
    concrete.bump,
    plaster.color,
    plaster.bump,
    windowGridColor,
    karst.color,
    karst.bump,
    plumRoofColor,
    indigoRoofColor,
    roofRibBump,
    mossCanopyColor,
    stonePath.color,
    stonePath.bump,
    woodPlankColor,
    canalWaterColor,
    bannerWaveColor,
    waterCrestColor,
    signTeaColor,
    signArmoryColor,
    signMarketColor,
    signApothecaryColor,
    signScrollColor,
    signArcadeColor,
  ];

  return {
    bandedConcreteColor: concrete.color,
    bandedConcreteBump: concrete.bump,
    plasterStoneColor: plaster.color,
    plasterStoneBump: plaster.bump,
    windowGridColor,
    karstRockColor: karst.color,
    karstRockBump: karst.bump,
    plumRoofColor,
    indigoRoofColor,
    roofRibBump,
    mossCanopyColor,
    stonePathColor: stonePath.color,
    stonePathBump: stonePath.bump,
    woodPlankColor,
    canalWaterColor,
    bannerWaveColor,
    waterCrestColor,
    signTeaColor,
    signArmoryColor,
    signMarketColor,
    signApothecaryColor,
    signScrollColor,
    signArcadeColor,
    dispose() {
      for (const t of all) t.dispose();
    },
  };
}
