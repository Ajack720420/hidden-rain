import * as THREE from 'three';

export interface IwaTextureBundle {
  strataRockColor: THREE.CanvasTexture;
  strataRockBump: THREE.CanvasTexture;
  beehiveStoneColor: THREE.CanvasTexture;
  beehiveStoneBump: THREE.CanvasTexture;
  terracottaRoofColor: THREE.CanvasTexture;
  terracottaRoofBump: THREE.CanvasTexture;
  slitWindowColor: THREE.CanvasTexture;
  canyonCragColor: THREE.CanvasTexture;
  canyonCragBump: THREE.CanvasTexture;
  cobblePlazaColor: THREE.CanvasTexture;
  cobblePlazaBump: THREE.CanvasTexture;
  timberPlankColor: THREE.CanvasTexture;
  waterfallColor: THREE.CanvasTexture;
  earthCrestColor: THREE.CanvasTexture;
  iwaBannerColor: THREE.CanvasTexture;
  signKilnColor: THREE.CanvasTexture;
  signBazaarColor: THREE.CanvasTexture;
  signInnColor: THREE.CanvasTexture;
  signGuildColor: THREE.CanvasTexture;
  signNoodleColor: THREE.CanvasTexture;
  signForgeColor: THREE.CanvasTexture;
  signApothecaryColor: THREE.CanvasTexture;
  signScrollColor: THREE.CanvasTexture;
  all: THREE.Texture[];
  dispose: () => void;
}

function makeCanvas(w: number, h: number): {
  canvas: HTMLCanvasElement | null;
  ctx: CanvasRenderingContext2D | null;
} {
  if (typeof document === 'undefined') return { canvas: null, ctx: null };
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  return { canvas, ctx: canvas.getContext('2d') };
}

function makeFallbackTexture(hex: string): THREE.CanvasTexture {
  const tex = new THREE.CanvasTexture(
    typeof document !== 'undefined' ? document.createElement('canvas') : (undefined as unknown as HTMLCanvasElement),
  );
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.userData.fallbackHex = hex;
  return tex;
}

function finalizeTexture(
  canvas: HTMLCanvasElement | null,
  opts: {
    srgb?: boolean;
    repeatX?: number;
    repeatY?: number;
    maxAniso?: number;
    clamp?: boolean;
  },
): THREE.CanvasTexture {
  if (!canvas) return makeFallbackTexture('#8d857b');
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = opts.srgb ? THREE.SRGBColorSpace : THREE.NoColorSpace;
  tex.wrapS = opts.clamp ? THREE.ClampToEdgeWrapping : THREE.RepeatWrapping;
  tex.wrapT = opts.clamp ? THREE.ClampToEdgeWrapping : THREE.RepeatWrapping;
  if (opts.repeatX || opts.repeatY) {
    tex.repeat.set(opts.repeatX ?? 1, opts.repeatY ?? 1);
  }
  tex.anisotropy = Math.max(1, opts.maxAniso ?? 4);
  tex.needsUpdate = true;
  return tex;
}

function seededNoise(seed: number): () => number {
  let s = seed >>> 0;
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 0xffffffff;
  };
}

/**
 * Horizontal stratified warm-grey/ochre sedimentary rock used on Iwagakure walls,
 * fortress bases, and carved stone towers.
 */
function buildStrataRockTexture(maxAniso: number): {
  color: THREE.CanvasTexture;
  bump: THREE.CanvasTexture;
} {
  const { canvas: c, ctx } = makeCanvas(512, 512);
  const { canvas: bc, ctx: bctx } = makeCanvas(512, 512);
  if (!c || !ctx || !bc || !bctx) {
    return { color: makeFallbackTexture('#8f877d'), bump: makeFallbackTexture('#808080') };
  }

  const rand = seededNoise(1041);
  ctx.fillStyle = '#857d74';
  ctx.fillRect(0, 0, 512, 512);
  bctx.fillStyle = '#808080';
  bctx.fillRect(0, 0, 512, 512);

  // Horizontal sedimentary rock strata bands with authentic anime taupe-slate shifts
  const bandPalette = ['#7d756c', '#8c847a', '#726a63', '#948b80', '#797169', '#877f75'];
  let y = 0;
  while (y < 512) {
    const h = 18 + Math.floor(rand() * 26);
    ctx.fillStyle = bandPalette[Math.floor(rand() * bandPalette.length)];
    ctx.fillRect(0, y, 512, h);

    // Deeper carved stone course seam & crisp sunlit top lip
    ctx.fillStyle = 'rgba(34, 30, 27, 0.52)';
    ctx.fillRect(0, y + h - 4, 512, 4);
    ctx.fillStyle = 'rgba(222, 214, 200, 0.24)';
    ctx.fillRect(0, y, 512, 2);

    bctx.fillStyle = '#424242';
    bctx.fillRect(0, y + h - 4, 512, 4);
    bctx.fillStyle = '#b4b4b4';
    bctx.fillRect(0, y, 512, 3);

    // Vertical masonry fissures staggered per stratum
    const joints = 3 + Math.floor(rand() * 5);
    for (let j = 0; j < joints; j++) {
      const x = Math.floor(rand() * 512);
      ctx.fillStyle = 'rgba(38, 33, 30, 0.4)';
      ctx.fillRect(x, y, 2, h);
      bctx.fillStyle = '#505050';
      bctx.fillRect(x, y, 3, h);
    }

    y += h;
  }

  // Hand-painted weathered mineral grain, ochre patina & faint canyon moss smudges
  for (let i = 0; i < 720; i++) {
    const px = rand() * 512;
    const py = rand() * 512;
    const w = 6 + rand() * 26;
    const h = 2 + rand() * 6;
    const r = rand();
    ctx.fillStyle =
      r < 0.45
        ? 'rgba(48, 42, 37, 0.16)'
        : r < 0.85
          ? 'rgba(212, 202, 186, 0.14)'
          : 'rgba(84, 96, 68, 0.12)';
    ctx.fillRect(px, py, w, h);
  }

  return {
    color: finalizeTexture(c, { srgb: true, repeatX: 2, repeatY: 2, maxAniso }),
    bump: finalizeTexture(bc, { srgb: false, repeatX: 2, repeatY: 2, maxAniso }),
  };
}

/**
 * Stepped concentric ribbed stone masonry for Iwagakure's iconic beehive/conical domes.
 */
function buildBeehiveStoneTexture(maxAniso: number): {
  color: THREE.CanvasTexture;
  bump: THREE.CanvasTexture;
} {
  const { canvas: c, ctx } = makeCanvas(512, 512);
  const { canvas: bc, ctx: bctx } = makeCanvas(512, 512);
  if (!c || !ctx || !bc || !bctx) {
    return { color: makeFallbackTexture('#8d857b'), bump: makeFallbackTexture('#808080') };
  }

  const rand = seededNoise(2083);
  ctx.fillStyle = '#8d857b';
  ctx.fillRect(0, 0, 512, 512);
  bctx.fillStyle = '#848484';
  bctx.fillRect(0, 0, 512, 512);

  // Tight stepped horizontal stone rings characteristic of Iwagakure domes
  const rows = 16;
  const rowH = 512 / rows;
  for (let r = 0; r < rows; r++) {
    const ry = r * rowH;
    const tone = r % 2 === 0 ? '#938b80' : '#837b71';
    ctx.fillStyle = tone;
    ctx.fillRect(0, ry, 512, rowH);

    // Highlight upper rim + deep cast shadow groove underneath each stepped terrace ring
    ctx.fillStyle = 'rgba(226, 218, 204, 0.34)';
    ctx.fillRect(0, ry, 512, 4);
    ctx.fillStyle = 'rgba(34, 29, 26, 0.62)';
    ctx.fillRect(0, ry + rowH - 6, 512, 6);

    bctx.fillStyle = '#d2d2d2';
    bctx.fillRect(0, ry, 512, 6);
    bctx.fillStyle = '#2e2e2e';
    bctx.fillRect(0, ry + rowH - 7, 512, 7);

    // Subtle chiseled stone block divisions along each ring
    for (let b = 0; b < 8; b++) {
      const bx = ((b * 64 + (r % 2) * 32) % 512) + Math.floor(rand() * 6);
      ctx.fillStyle = 'rgba(38, 33, 30, 0.34)';
      ctx.fillRect(bx, ry + 2, 2, rowH - 6);
    }
  }

  // Subtle reddish-ochre canyon dust & crevice weathering
  for (let i = 0; i < 320; i++) {
    ctx.fillStyle = rand() > 0.58 ? 'rgba(128, 76, 54, 0.11)' : 'rgba(42, 37, 34, 0.13)';
    ctx.fillRect(rand() * 512, rand() * 512, 12 + rand() * 28, 3 + rand() * 4);
  }

  return {
    color: finalizeTexture(c, { srgb: true, repeatX: 2, repeatY: 1, maxAniso }),
    bump: finalizeTexture(bc, { srgb: false, repeatX: 2, repeatY: 1, maxAniso }),
  };
}

/**
 * Weathered burnt-terracotta / rust-umber clay cap & awning tiles seen crowning Iwagakure spires.
 */
function buildTerracottaRoofTexture(maxAniso: number): {
  color: THREE.CanvasTexture;
  bump: THREE.CanvasTexture;
} {
  const { canvas: c, ctx } = makeCanvas(512, 512);
  const { canvas: bc, ctx: bctx } = makeCanvas(512, 512);
  if (!c || !ctx || !bc || !bctx) {
    return { color: makeFallbackTexture('#843e2d'), bump: makeFallbackTexture('#808080') };
  }

  const rand = seededNoise(3117);
  ctx.fillStyle = '#823d2c';
  ctx.fillRect(0, 0, 512, 512);
  bctx.fillStyle = '#808080';
  bctx.fillRect(0, 0, 512, 512);

  // Sculpted terracotta tile ribs + dark mortar channels
  for (let x = 0; x < 512; x += 32) {
    const grad = ctx.createLinearGradient(x, 0, x + 32, 0);
    grad.addColorStop(0, '#5c261a');
    grad.addColorStop(0.32, '#9d4d38');
    grad.addColorStop(0.75, '#863f2d');
    grad.addColorStop(1, '#4f2016');
    ctx.fillStyle = grad;
    ctx.fillRect(x, 0, 32, 512);

    bctx.fillStyle = '#bcbbbb';
    bctx.fillRect(x + 8, 0, 16, 512);
    bctx.fillStyle = '#3c3c3c';
    bctx.fillRect(x, 0, 6, 512);
  }

  for (let y = 0; y < 512; y += 44) {
    ctx.fillStyle = 'rgba(42, 16, 10, 0.5)';
    ctx.fillRect(0, y, 512, 5);
    ctx.fillStyle = 'rgba(202, 128, 96, 0.16)';
    ctx.fillRect(0, y + 5, 512, 2);
    bctx.fillStyle = '#363636';
    bctx.fillRect(0, y, 512, 5);
  }

  for (let i = 0; i < 280; i++) {
    ctx.fillStyle = rand() > 0.5 ? 'rgba(196, 126, 94, 0.11)' : 'rgba(42, 18, 12, 0.16)';
    ctx.fillRect(rand() * 512, rand() * 512, 8 + rand() * 14, 4 + rand() * 10);
  }

  return {
    color: finalizeTexture(c, { srgb: true, repeatX: 2, repeatY: 1, maxAniso }),
    bump: finalizeTexture(bc, { srgb: false, repeatX: 2, repeatY: 1, maxAniso }),
  };
}

/**
 * Recessed deep-set arched & rectangular canyon cliff windows with stone sills & warm hearth glow.
 */
function buildSlitWindowTexture(maxAniso: number): THREE.CanvasTexture {
  const { canvas: c, ctx } = makeCanvas(512, 256);
  if (!c || !ctx) return makeFallbackTexture('#433e3a');

  const rand = seededNoise(4129);
  ctx.fillStyle = '#7d756c';
  ctx.fillRect(0, 0, 512, 256);

  // Horizontal carved masonry cornice & sill shadow lines
  ctx.fillStyle = 'rgba(32, 27, 24, 0.56)';
  ctx.fillRect(0, 0, 512, 14);
  ctx.fillRect(0, 242, 512, 14);
  ctx.fillRect(0, 122, 512, 10);
  ctx.fillStyle = 'rgba(218, 210, 198, 0.22)';
  ctx.fillRect(0, 14, 512, 3);
  ctx.fillRect(0, 132, 512, 3);

  const cols = 10;
  const cellW = 512 / cols;
  for (let row = 0; row < 2; row++) {
    const wy = row === 0 ? 30 : 148;
    const wh = 74;
    for (let col = 0; col < cols; col++) {
      const wx = col * cellW + 9;
      const ww = cellW - 18;

      // Carved stone embrasure shadow border with subtle arched top crown
      ctx.fillStyle = '#48413c';
      ctx.fillRect(wx - 4, wy - 4, ww + 8, wh + 8);
      ctx.beginPath();
      ctx.arc(wx + ww * 0.5, wy + 8, ww * 0.5 + 4, Math.PI, 0);
      ctx.fill();

      // Warm lantern-lit room vs cool canyon shadow recess
      const lit = rand() < 0.36;
      if (lit) {
        const g = ctx.createLinearGradient(wx, wy, wx, wy + wh);
        g.addColorStop(0, '#f4ca7c');
        g.addColorStop(1, '#cf823a');
        ctx.fillStyle = g;
      } else {
        const g = ctx.createLinearGradient(wx, wy, wx, wy + wh);
        g.addColorStop(0, '#1c1a1d');
        g.addColorStop(1, '#2d2b30');
        ctx.fillStyle = g;
      }
      ctx.fillRect(wx, wy + 8, ww, wh - 8);
      ctx.beginPath();
      ctx.arc(wx + ww * 0.5, wy + 8, ww * 0.5, Math.PI, 0);
      ctx.fill();

      // Center vertical timber mullion + transom crossbar
      ctx.fillStyle = '#3b332f';
      ctx.fillRect(wx + ww * 0.5 - 2, wy, 4, wh);
      ctx.fillRect(wx, wy + wh * 0.45, ww, 3);
      // Carved stone sill highlight
      ctx.fillStyle = '#a39a8e';
      ctx.fillRect(wx - 5, wy + wh + 2, ww + 10, 6);
    }
  }

  return finalizeTexture(c, { srgb: true, repeatX: 2, repeatY: 1, maxAniso });
}

/**
 * Sheer jagged canyon cliff rock with vertical fracture planes & warm ochre mineral staining.
 */
function buildCanyonCragTexture(maxAniso: number): {
  color: THREE.CanvasTexture;
  bump: THREE.CanvasTexture;
} {
  const { canvas: c, ctx } = makeCanvas(512, 512);
  const { canvas: bc, ctx: bctx } = makeCanvas(512, 512);
  if (!c || !ctx || !bc || !bctx) {
    return { color: makeFallbackTexture('#746c65'), bump: makeFallbackTexture('#808080') };
  }

  const rand = seededNoise(5197);
  const grad = ctx.createLinearGradient(0, 0, 0, 512);
  grad.addColorStop(0, '#78716b');
  grad.addColorStop(0.45, '#645d58');
  grad.addColorStop(1, '#4c4642');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 512, 512);

  bctx.fillStyle = '#808080';
  bctx.fillRect(0, 0, 512, 512);

  // Broad vertical & slightly tapered anime cliff facets (shadowed vs sunlit faces)
  for (let i = 0; i < 42; i++) {
    const x = rand() * 512;
    const w = 14 + rand() * 44;
    const skew = (rand() - 0.5) * 28;
    const shade = rand();
    ctx.fillStyle =
      shade < 0.38
        ? 'rgba(38, 34, 32, 0.28)'
        : shade < 0.72
          ? 'rgba(116, 102, 90, 0.22)'
          : 'rgba(154, 144, 134, 0.18)';
    ctx.beginPath();
    ctx.moveTo(x, 0);
    ctx.lineTo(x + w, 0);
    ctx.lineTo(x + w + skew, 512);
    ctx.lineTo(x + skew, 512);
    ctx.closePath();
    ctx.fill();

    bctx.fillStyle = shade < 0.5 ? '#585858' : '#a8a8a8';
    bctx.beginPath();
    bctx.moveTo(x, 0);
    bctx.lineTo(x + w * 0.6, 0);
    bctx.lineTo(x + w * 0.6 + skew, 512);
    bctx.lineTo(x + skew, 512);
    bctx.closePath();
    bctx.fill();
  }

  // Organic broken sedimentary rock clefts & angled shadow seams (no repeating grid lines!)
  for (let i = 0; i < 36; i++) {
    const sx = rand() * 512;
    const sy = rand() * 512;
    const len = 48 + rand() * 140;
    const dy = (rand() - 0.5) * 22;
    ctx.strokeStyle = 'rgba(34, 30, 28, 0.34)';
    ctx.lineWidth = 2 + rand() * 3.5;
    ctx.beginPath();
    ctx.moveTo(sx, sy);
    ctx.lineTo(sx + len * 0.5, sy + dy * 0.4 + (rand() - 0.5) * 6);
    ctx.lineTo(sx + len, sy + dy);
    ctx.stroke();

    ctx.strokeStyle = 'rgba(178, 166, 152, 0.16)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(sx, sy - 3);
    ctx.lineTo(sx + len, sy + dy - 3);
    ctx.stroke();

    bctx.strokeStyle = '#383838';
    bctx.lineWidth = 4;
    bctx.beginPath();
    bctx.moveTo(sx, sy);
    bctx.lineTo(sx + len, sy + dy);
    bctx.stroke();
  }

  return {
    color: finalizeTexture(c, { srgb: true, repeatX: 1, repeatY: 1, maxAniso }),
    bump: finalizeTexture(bc, { srgb: false, repeatX: 1, repeatY: 1, maxAniso }),
  };
}

/**
 * Carved canyon flagstone plaza paving.
 */
function buildCobblePlazaTexture(maxAniso: number): {
  color: THREE.CanvasTexture;
  bump: THREE.CanvasTexture;
} {
  const { canvas: c, ctx } = makeCanvas(512, 512);
  const { canvas: bc, ctx: bctx } = makeCanvas(512, 512);
  if (!c || !ctx || !bc || !bctx) {
    return { color: makeFallbackTexture('#8a8177'), bump: makeFallbackTexture('#808080') };
  }

  const rand = seededNoise(6211);
  ctx.fillStyle = '#635b54';
  ctx.fillRect(0, 0, 512, 512);
  bctx.fillStyle = '#404040';
  bctx.fillRect(0, 0, 512, 512);

  const tiles = 8;
  const step = 512 / tiles;
  const tones = ['#90877c', '#877e74', '#9a9084', '#817970', '#968a7c'];
  for (let r = 0; r < tiles; r++) {
    const offset = (r % 2) * (step * 0.5);
    for (let col = -1; col <= tiles; col++) {
      const x = col * step + offset;
      const y = r * step;
      ctx.fillStyle = tones[Math.floor(rand() * tones.length)];
      ctx.fillRect(x + 3, y + 3, step - 6, step - 6);
      bctx.fillStyle = '#b4b4b4';
      bctx.fillRect(x + 4, y + 4, step - 8, step - 8);
    }
  }

  return {
    color: finalizeTexture(c, { srgb: true, repeatX: 4, repeatY: 4, maxAniso }),
    bump: finalizeTexture(bc, { srgb: false, repeatX: 4, repeatY: 4, maxAniso }),
  };
}

/**
 * Weathered mountain pine & canyon timber planks for suspension bridges & market counters.
 */
function buildTimberPlankTexture(maxAniso: number): THREE.CanvasTexture {
  const { canvas: c, ctx } = makeCanvas(256, 256);
  if (!c || !ctx) return makeFallbackTexture('#6f533c');

  const rand = seededNoise(7309);
  ctx.fillStyle = '#6b4f3a';
  ctx.fillRect(0, 0, 256, 256);
  for (let y = 0; y < 256; y += 32) {
    ctx.fillStyle = rand() > 0.5 ? '#755640' : '#634734';
    ctx.fillRect(0, y, 256, 30);
    ctx.fillStyle = '#3d2a1e';
    ctx.fillRect(0, y + 30, 256, 2);
  }
  return finalizeTexture(c, { srgb: true, repeatX: 2, repeatY: 2, maxAniso });
}

/**
 * Shimmering silver-blue vertical cliff waterfall streaks seen on Iwagakure's surrounding walls.
 */
function buildWaterfallTexture(maxAniso: number): THREE.CanvasTexture {
  const { canvas: c, ctx } = makeCanvas(256, 512);
  if (!c || !ctx) return makeFallbackTexture('#8ecae0');

  const rand = seededNoise(8111);
  const grad = ctx.createLinearGradient(0, 0, 256, 0);
  grad.addColorStop(0, 'rgba(130, 188, 212, 0.35)');
  grad.addColorStop(0.25, '#a2d4e8');
  grad.addColorStop(0.5, '#e8f7fc');
  grad.addColorStop(0.75, '#99cfe6');
  grad.addColorStop(1, 'rgba(130, 188, 212, 0.35)');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 256, 512);

  for (let i = 0; i < 65; i++) {
    const x = 18 + rand() * 220;
    const y = rand() * 512;
    const h = 36 + rand() * 120;
    ctx.fillStyle = rand() > 0.45 ? 'rgba(255, 255, 255, 0.65)' : 'rgba(92, 152, 184, 0.45)';
    ctx.fillRect(x, y, 3 + rand() * 8, h);
  }

  return finalizeTexture(c, { srgb: true, repeatX: 1, repeatY: 2, maxAniso });
}

/**
 * Iconic Crimson '土' (Earth / Tsuchi) Medallion Crest on Tsuchikage Spire & Main Gate.
 * Drawn purely with bold vector brushwork so it never relies on OS CJK fonts!
 */
function buildEarthCrestTexture(maxAniso: number): THREE.CanvasTexture {
  const { canvas: c, ctx } = makeCanvas(512, 512);
  if (!c || !ctx) return makeFallbackTexture('#a83428');

  // Weathered sandstone medallion face with crimson-red outer ring
  ctx.fillStyle = '#dcd4c6';
  ctx.fillRect(0, 0, 512, 512);

  ctx.beginPath();
  ctx.arc(256, 256, 236, 0, Math.PI * 2);
  ctx.fillStyle = '#9c3429';
  ctx.fill();

  ctx.beginPath();
  ctx.arc(256, 256, 206, 0, Math.PI * 2);
  ctx.fillStyle = '#e7dfd1';
  ctx.fill();

  ctx.beginPath();
  ctx.arc(256, 256, 190, 0, Math.PI * 2);
  ctx.strokeStyle = '#5c241d';
  ctx.lineWidth = 8;
  ctx.stroke();

  // Bold calligraphic '土' (Earth) kanji constructed cleanly via vector strokes
  ctx.fillStyle = '#8f2820';
  ctx.strokeStyle = '#8f2820';
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';

  // Center vertical pillar of '土'
  ctx.lineWidth = 42;
  ctx.beginPath();
  ctx.moveTo(256, 118);
  ctx.lineTo(256, 362);
  ctx.stroke();

  // Upper shorter horizontal crossbar of '土'
  ctx.lineWidth = 36;
  ctx.beginPath();
  ctx.moveTo(156, 236);
  ctx.lineTo(356, 236);
  ctx.stroke();

  // Lower wide grounded base stroke of '土'
  ctx.lineWidth = 42;
  ctx.beginPath();
  ctx.moveTo(114, 364);
  ctx.lineTo(398, 364);
  ctx.stroke();

  return finalizeTexture(c, { srgb: true, maxAniso, clamp: true });
}

/**
 * Red-ochre Iwagakure ceremonial banner displaying the twin-boulder Hidden Stone emblem.
 */
function buildIwaBannerTexture(maxAniso: number): THREE.CanvasTexture {
  const { canvas: c, ctx } = makeCanvas(256, 512);
  if (!c || !ctx) return makeFallbackTexture('#9e3a2d');

  ctx.fillStyle = '#9a3629';
  ctx.fillRect(0, 0, 256, 512);

  // Cream-sandstone border trims
  ctx.fillStyle = '#e2d7c4';
  ctx.fillRect(14, 16, 228, 12);
  ctx.fillRect(14, 484, 228, 12);
  ctx.strokeStyle = '#e2d7c4';
  ctx.lineWidth = 8;
  ctx.strokeRect(22, 36, 212, 440);

  // Hidden Stone twin stacked rock emblem (Iwagakure headband symbol!)
  ctx.fillStyle = '#efe7d8';
  ctx.strokeStyle = '#3b1c17';
  ctx.lineWidth = 7;

  // Lower larger boulder
  ctx.beginPath();
  ctx.moveTo(64, 326);
  ctx.lineTo(86, 244);
  ctx.lineTo(152, 234);
  ctx.lineTo(192, 326);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Upper smaller boulder tucked beside/above
  ctx.beginPath();
  ctx.moveTo(108, 226);
  ctx.lineTo(132, 166);
  ctx.lineTo(186, 184);
  ctx.lineTo(176, 236);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  return finalizeTexture(c, { srgb: true, maxAniso, clamp: true });
}

/**
 * Crisp vector-drawn Iwagakure commercial shop signboards (zero OS font dependency!).
 */
function buildIwaSignTexture(
  kind: 'kiln' | 'bazaar' | 'inn' | 'guild' | 'noodle' | 'forge' | 'apothecary' | 'scroll',
  maxAniso: number,
): THREE.CanvasTexture {
  const { canvas: c, ctx } = makeCanvas(512, 256);
  if (!c || !ctx) return makeFallbackTexture('#7e3a2b');

  const bgMap: Record<typeof kind, string> = {
    kiln: '#7b3224',
    bazaar: '#584437',
    inn: '#88432a',
    guild: '#6b2820',
    noodle: '#8f3526',
    forge: '#3b3533',
    apothecary: '#3f533c',
    scroll: '#454852',
  };
  const borderMap: Record<typeof kind, string> = {
    kiln: '#e5b884',
    bazaar: '#d9c6a3',
    inn: '#f0cf88',
    guild: '#e8c474',
    noodle: '#f2d394',
    forge: '#e08e4a',
    apothecary: '#d6d0a8',
    scroll: '#dfcca2',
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

  // Center cream medallion
  ctx.fillStyle = '#efe6d6';
  ctx.beginPath();
  ctx.arc(256, 128, 72, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = border;
  ctx.lineWidth = 6;
  ctx.stroke();

  if (kind === 'kiln') {
    // Clay amphora vase + twin stylized flame plumes
    ctx.fillStyle = '#9a432d';
    ctx.beginPath();
    ctx.ellipse(256, 144, 34, 36, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillRect(238, 88, 36, 26);
    ctx.fillRect(228, 82, 56, 10);
    ctx.fillStyle = '#f2b857';
    for (const cx of [104, 408]) {
      ctx.beginPath();
      ctx.moveTo(cx, 82);
      ctx.quadraticCurveTo(cx + 30, 126, cx, 174);
      ctx.quadraticCurveTo(cx - 30, 126, cx, 82);
      ctx.fill();
    }
  } else if (kind === 'bazaar') {
    // Faceted earth crystal & scale bars
    ctx.fillStyle = '#7e3b2b';
    ctx.beginPath();
    ctx.moveTo(256, 76);
    ctx.lineTo(298, 128);
    ctx.lineTo(256, 180);
    ctx.lineTo(214, 128);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = '#efe6d6';
    ctx.lineWidth = 6;
    ctx.beginPath();
    ctx.moveTo(256, 76);
    ctx.lineTo(256, 180);
    ctx.stroke();

    ctx.fillStyle = '#d9c6a3';
    for (const cx of [104, 408]) {
      ctx.fillRect(cx - 26, 106, 52, 44);
      ctx.fillStyle = '#584437';
      ctx.fillRect(cx - 26, 124, 52, 8);
      ctx.fillStyle = '#d9c6a3';
    }
  } else if (kind === 'guild') {
    // Golden trade balance scale + twin stacked earth ingots
    ctx.strokeStyle = '#7e3322';
    ctx.lineWidth = 9;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(256, 80);
    ctx.lineTo(256, 174);
    ctx.moveTo(210, 102);
    ctx.lineTo(302, 102);
    ctx.moveTo(226, 174);
    ctx.lineTo(286, 174);
    ctx.stroke();
    ctx.fillStyle = '#c88c34';
    for (const px of [214, 298]) {
      ctx.beginPath();
      ctx.arc(px, 140, 20, 0, Math.PI);
      ctx.fill();
    }
    ctx.fillStyle = '#e8c474';
    for (const cx of [104, 408]) {
      ctx.fillRect(cx - 28, 134, 56, 22);
      ctx.fillRect(cx - 20, 106, 40, 22);
    }
  } else if (kind === 'noodle') {
    // Steaming canyon soba bowl + diagonal chopsticks
    ctx.fillStyle = '#8e2d20';
    ctx.beginPath();
    ctx.arc(256, 134, 42, 0, Math.PI);
    ctx.fill();
    ctx.fillRect(214, 128, 84, 10);
    ctx.fillRect(236, 174, 40, 10);
    ctx.strokeStyle = '#3a241c';
    ctx.lineWidth = 7;
    ctx.beginPath();
    ctx.moveTo(222, 118);
    ctx.lineTo(298, 92);
    ctx.moveTo(224, 126);
    ctx.lineTo(302, 104);
    ctx.stroke();
    ctx.fillStyle = '#f2d394';
    for (const cx of [104, 408]) {
      ctx.beginPath();
      ctx.arc(cx, 128, 28, 0, Math.PI * 2);
      ctx.fill();
    }
  } else if (kind === 'forge') {
    // Blacksmith iron anvil + glowing forge embers
    ctx.fillStyle = '#2d292a';
    ctx.fillRect(214, 114, 84, 22);
    ctx.beginPath();
    ctx.moveTo(196, 114);
    ctx.lineTo(214, 114);
    ctx.lineTo(214, 134);
    ctx.closePath();
    ctx.fill();
    ctx.fillRect(236, 136, 40, 24);
    ctx.fillRect(218, 160, 76, 14);
    ctx.fillStyle = '#e5883a';
    for (const cx of [104, 408]) {
      ctx.beginPath();
      ctx.moveTo(cx, 84);
      ctx.lineTo(cx + 22, 128);
      ctx.lineTo(cx, 172);
      ctx.lineTo(cx - 22, 128);
      ctx.closePath();
      ctx.fill();
    }
  } else if (kind === 'apothecary') {
    // Stone mortar, pestle & mountain herb leaves
    ctx.fillStyle = '#48663e';
    ctx.beginPath();
    ctx.arc(256, 138, 36, 0, Math.PI);
    ctx.fill();
    ctx.fillRect(220, 132, 72, 10);
    ctx.strokeStyle = '#6c5642';
    ctx.lineWidth = 10;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(252, 128);
    ctx.lineTo(286, 86);
    ctx.stroke();
    ctx.fillStyle = '#8ab270';
    for (const cx of [104, 408]) {
      ctx.beginPath();
      ctx.ellipse(cx, 128, 18, 38, cx < 256 ? -0.3 : 0.3, 0, Math.PI * 2);
      ctx.fill();
    }
  } else if (kind === 'scroll') {
    // Rolled ninja earth-release scroll with red seal ribbon
    ctx.fillStyle = '#8b432c';
    ctx.fillRect(214, 92, 84, 72);
    ctx.fillStyle = '#2d292c';
    ctx.fillRect(204, 86, 104, 14);
    ctx.fillRect(204, 156, 104, 14);
    ctx.fillStyle = '#f2e6cf';
    ctx.fillRect(222, 102, 68, 52);
    ctx.fillStyle = '#9a3629';
    ctx.fillRect(248, 102, 16, 52);
    ctx.strokeStyle = '#dfcca2';
    ctx.lineWidth = 6;
    for (const cx of [104, 408]) {
      ctx.beginPath();
      ctx.arc(cx, 128, 24, 0, Math.PI * 2);
      ctx.stroke();
    }
  } else {
    // Steaming hearth bowl & crescent lantern motifs (inn)
    ctx.fillStyle = '#473026';
    ctx.beginPath();
    ctx.arc(256, 140, 38, 0, Math.PI);
    ctx.fill();
    ctx.fillRect(218, 134, 76, 10);
    ctx.strokeStyle = '#9a3629';
    ctx.lineWidth = 7;
    ctx.lineCap = 'round';
    for (const sx of [-18, 0, 18]) {
      ctx.beginPath();
      ctx.moveTo(256 + sx, 122);
      ctx.quadraticCurveTo(256 + sx - 8, 102, 256 + sx + 6, 86);
      ctx.stroke();
    }
    ctx.fillStyle = '#f2cc7e';
    for (const cx of [104, 408]) {
      ctx.beginPath();
      ctx.ellipse(cx, 128, 22, 32, 0, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  return finalizeTexture(c, { srgb: true, maxAniso, clamp: true });
}

export function createIwaTextureBundle(maxAniso = 4): IwaTextureBundle {
  const strata = buildStrataRockTexture(maxAniso);
  const beehive = buildBeehiveStoneTexture(maxAniso);
  const terracotta = buildTerracottaRoofTexture(maxAniso);
  const slitWindowColor = buildSlitWindowTexture(maxAniso);
  const crag = buildCanyonCragTexture(maxAniso);
  const cobble = buildCobblePlazaTexture(maxAniso);
  const timberPlankColor = buildTimberPlankTexture(maxAniso);
  const waterfallColor = buildWaterfallTexture(maxAniso);
  const earthCrestColor = buildEarthCrestTexture(maxAniso);
  const iwaBannerColor = buildIwaBannerTexture(maxAniso);
  const signKilnColor = buildIwaSignTexture('kiln', maxAniso);
  const signBazaarColor = buildIwaSignTexture('bazaar', maxAniso);
  const signInnColor = buildIwaSignTexture('inn', maxAniso);
  const signGuildColor = buildIwaSignTexture('guild', maxAniso);
  const signNoodleColor = buildIwaSignTexture('noodle', maxAniso);
  const signForgeColor = buildIwaSignTexture('forge', maxAniso);
  const signApothecaryColor = buildIwaSignTexture('apothecary', maxAniso);
  const signScrollColor = buildIwaSignTexture('scroll', maxAniso);

  const all = [
    strata.color,
    strata.bump,
    beehive.color,
    beehive.bump,
    terracotta.color,
    terracotta.bump,
    slitWindowColor,
    crag.color,
    crag.bump,
    cobble.color,
    cobble.bump,
    timberPlankColor,
    waterfallColor,
    earthCrestColor,
    iwaBannerColor,
    signKilnColor,
    signBazaarColor,
    signInnColor,
    signGuildColor,
    signNoodleColor,
    signForgeColor,
    signApothecaryColor,
    signScrollColor,
  ];

  return {
    strataRockColor: strata.color,
    strataRockBump: strata.bump,
    beehiveStoneColor: beehive.color,
    beehiveStoneBump: beehive.bump,
    terracottaRoofColor: terracotta.color,
    terracottaRoofBump: terracotta.bump,
    slitWindowColor,
    canyonCragColor: crag.color,
    canyonCragBump: crag.bump,
    cobblePlazaColor: cobble.color,
    cobblePlazaBump: cobble.bump,
    timberPlankColor,
    waterfallColor,
    earthCrestColor,
    iwaBannerColor,
    signKilnColor,
    signBazaarColor,
    signInnColor,
    signGuildColor,
    signNoodleColor,
    signForgeColor,
    signApothecaryColor,
    signScrollColor,
    all,
    dispose() {
      for (const tex of all) tex.dispose();
    },
  };
}
