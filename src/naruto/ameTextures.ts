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

export interface AmeTextureBundle {
  slateConcreteColor: THREE.Texture;
  slateConcreteBump: THREE.Texture;
  rivetedSteelColor: THREE.Texture;
  rivetedSteelBump: THREE.Texture;
  pipePatinaColor: THREE.Texture;
  pipePatinaBump: THREE.Texture;
  corrugatedZincColor: THREE.Texture;
  corrugatedZincBump: THREE.Texture;
  wetCobbleColor: THREE.Texture;
  wetCobbleBump: THREE.Texture;
  windowSlitColor: THREE.Texture;
  darkSteelGrateColor: THREE.Texture;
  rainCrestColor: THREE.Texture;
  rainBannerColor: THREE.Texture;
  neonRamenColor: THREE.Texture;
  neonIzakayaColor: THREE.Texture;
  neonArmoryColor: THREE.Texture;
  neonTeaColor: THREE.Texture;
  neonArchiveColor: THREE.Texture;
  neonSmithyColor: THREE.Texture;
  kanjiPlaqueColor: THREE.Texture;
  dispose: () => void;
}

/**
 * Heavy Amegakure poured brutalist slate-concrete panel texture with vertical rain-streak
 * staining, form-tie dimples, and deep recessed horizontal shadow seams.
 */
function buildSlateConcreteTexture(maxAniso: number): { color: THREE.Texture; bump: THREE.Texture } {
  const col = createCanvas(512, 512);
  const bmp = createCanvas(512, 512);
  if (!col || !bmp) {
    return {
      color: makeFallbackTexture(0x637689, true),
      bump: makeFallbackTexture(0x808080, false),
    };
  }
  const ctx = col.getContext('2d')!;
  const btx = bmp.getContext('2d')!;

  ctx.fillStyle = '#627487';
  ctx.fillRect(0, 0, 512, 512);
  btx.fillStyle = '#848484';
  btx.fillRect(0, 0, 512, 512);

  // Subtle vertical steel-ribbed concrete cladding columns + courses
  const courses = 8;
  const ch = 512 / courses;
  for (let i = 0; i < courses; i++) {
    const y = i * ch;
    const toneShift = ((i * 17) % 11) - 5;
    const grad = ctx.createLinearGradient(0, y, 0, y + ch);
    grad.addColorStop(0, `rgb(${78 + toneShift}, ${92 + toneShift}, ${107 + toneShift})`);
    grad.addColorStop(0.22, `rgb(${102 + toneShift}, ${118 + toneShift}, ${134 + toneShift})`);
    grad.addColorStop(0.84, `rgb(${88 + toneShift}, ${104 + toneShift}, ${120 + toneShift})`);
    grad.addColorStop(1, `rgb(${66 + toneShift}, ${79 + toneShift}, ${94 + toneShift})`);
    ctx.fillStyle = grad;
    ctx.fillRect(0, y, 512, ch);

    // Subtle damp mineral weathering blotches
    for (let s = 0; s < 12; s++) {
      const sx = ((i * 89 + s * 41) % 496) + 4;
      const sy = y + 6 + ((s * 23 + i * 11) % Math.max(8, ch - 14));
      const sw = 16 + (s % 4) * 14;
      const sh = 6 + (s % 3) * 5;
      ctx.fillStyle = s % 2 === 0 ? 'rgba(170, 192, 212, 0.08)' : 'rgba(26, 36, 48, 0.12)';
      ctx.fillRect(sx, sy, sw, sh);
    }

    // Fine architectural panel joint
    ctx.fillStyle = 'rgba(20, 28, 38, 0.56)';
    ctx.fillRect(0, y, 512, 3);
    ctx.fillStyle = 'rgba(182, 202, 220, 0.22)';
    ctx.fillRect(0, y + 3, 512, 2);

    btx.fillStyle = '#2e2e2e';
    btx.fillRect(0, y, 512, 4);
    btx.fillStyle = '#c4c4c4';
    btx.fillRect(0, y + 4, 512, 2);

    // Continuous vertical steel-concrete rib joints (strong vertical Amegakure rhythm)
    for (let x = 0; x < 512; x += 64) {
      ctx.fillStyle = 'rgba(22, 30, 40, 0.42)';
      ctx.fillRect(x, y, 3, ch);
      ctx.fillStyle = 'rgba(176, 198, 218, 0.16)';
      ctx.fillRect(x + 3, y, 2, ch);
      btx.fillStyle = '#383838';
      btx.fillRect(x, y, 3, ch);

      // Form-tie sockets
      ctx.fillStyle = 'rgba(18, 26, 34, 0.44)';
      ctx.beginPath();
      ctx.arc(x + 32, y + ch * 0.5, 2.0, 0, Math.PI * 2);
      ctx.fill();
    }
  }

    // Long continuous vertical Amegakure rain-runoff streaks & mineral oxidation trails
  for (let i = 0; i < 165; i++) {
    const x = (i * 53 + 9) % 512;
    const y = (i * 37) % 440;
    const len = 42 + ((i * 31) % 108);
    const w = 1.5 + (i % 3) * 1.1;
    const sg = ctx.createLinearGradient(x, y, x, y + len);
    const isVerdigrisWash = i % 5 === 0;
    sg.addColorStop(0, isVerdigrisWash ? 'rgba(42, 72, 74, 0.28)' : 'rgba(14, 22, 32, 0.36)');
    sg.addColorStop(0.55, isVerdigrisWash ? 'rgba(54, 86, 88, 0.14)' : 'rgba(22, 32, 44, 0.16)');
    sg.addColorStop(1, 'rgba(24, 34, 46, 0.0)');
    ctx.fillStyle = sg;
    ctx.fillRect(x, y, w, len);

    // Matching wet-streak smoothness / relief in bump map
    btx.fillStyle = 'rgba(48, 48, 48, 0.22)';
    btx.fillRect(x, y, w, len * 0.7);
  }

  // Fine micro-aggregate concrete pitting in bump & color
  for (let p = 0; p < 420; p++) {
    const px = (p * 97 + 13) % 510;
    const py = (p * 61 + 7) % 510;
    btx.fillStyle = p % 2 === 0 ? 'rgba(32, 32, 32, 0.28)' : 'rgba(210, 210, 210, 0.22)';
    btx.fillRect(px, py, 2, 2);
  }

  return {
    color: finalizeTexture(col, { repeatX: 2, repeatY: 2, srgb: true, maxAniso }),
    bump: finalizeTexture(bmp, { repeatX: 2, repeatY: 2, srgb: false, maxAniso }),
  };
}

/**
 * Weathered Pain-era Amegakure cylindrical pipe & trim patina texture:
 * brushed metallic grain, vertical rain-streak oxidation, welded ring joints, and micro-pitting bump.
 */
function buildPipePatinaTexture(maxAniso: number): { color: THREE.Texture; bump: THREE.Texture } {
  const col = createCanvas(512, 512);
  const bmp = createCanvas(512, 512);
  if (!col || !bmp) {
    return {
      color: makeFallbackTexture(0xa8b8c0, true),
      bump: makeFallbackTexture(0x808080, false),
    };
  }
  const ctx = col.getContext('2d')!;
  const btx = bmp.getContext('2d')!;

  ctx.fillStyle = '#c4cfd6';
  ctx.fillRect(0, 0, 512, 512);
  btx.fillStyle = '#808080';
  btx.fillRect(0, 0, 512, 512);

  // Vertical brushed metal & rain-patina bands
  for (let x = 0; x < 512; x += 4) {
    const wave = Math.sin(x * 0.09) * 10 + Math.cos(x * 0.27) * 6;
    const v = Math.round(188 + wave);
    ctx.fillStyle = `rgb(${v - 6}, ${v + 2}, ${v + 6})`;
    ctx.fillRect(x, 0, 4, 512);

    const bv = Math.round(128 + wave * 1.4);
    btx.fillStyle = `rgb(${bv}, ${bv}, ${bv})`;
    btx.fillRect(x, 0, 4, 512);
  }

  // Horizontal welded pipe ring seams & rivets every 128px
  for (let y = 64; y < 512; y += 128) {
    ctx.fillStyle = 'rgba(20, 28, 36, 0.52)';
    ctx.fillRect(0, y, 512, 4);
    ctx.fillStyle = 'rgba(235, 245, 255, 0.32)';
    ctx.fillRect(0, y + 4, 512, 2);

    btx.fillStyle = '#242424';
    btx.fillRect(0, y, 512, 4);
    btx.fillStyle = '#e4e4e4';
    btx.fillRect(0, y + 4, 512, 3);

    // Rust & mineral drip streaks weeping down from each pipe weld ring
    for (let k = 0; k < 16; k++) {
      const rx = ((k * 37 + y) % 496) + 6;
      const rLen = 28 + ((k * 19) % 58);
      const rg = ctx.createLinearGradient(rx, y + 4, rx, y + 4 + rLen);
      rg.addColorStop(0, k % 3 === 0 ? 'rgba(98, 62, 52, 0.34)' : 'rgba(22, 34, 42, 0.32)');
      rg.addColorStop(1, 'rgba(0, 0, 0, 0)');
      ctx.fillStyle = rg;
      ctx.fillRect(rx, y + 4, 3 + (k % 2), rLen);
    }
  }

  return {
    color: finalizeTexture(col, { repeatX: 2, repeatY: 3, srgb: true, maxAniso }),
    bump: finalizeTexture(bmp, { repeatX: 2, repeatY: 3, srgb: false, maxAniso }),
  };
}

/**
 * Riveted industrial gunmetal steel armor plating for Pain's citadel, pipe housings,
 * and stepped vertical shafts (weathered slate-blue-grey metal with crisp vertical ribs).
 */
function buildRivetedSteelTexture(maxAniso: number): { color: THREE.Texture; bump: THREE.Texture } {
  const col = createCanvas(512, 512);
  const bmp = createCanvas(512, 512);
  if (!col || !bmp) {
    return {
      color: makeFallbackTexture(0x526373, true),
      bump: makeFallbackTexture(0x808080, false),
    };
  }
  const ctx = col.getContext('2d')!;
  const btx = bmp.getContext('2d')!;

  ctx.fillStyle = '#4e5f70';
  ctx.fillRect(0, 0, 512, 512);
  btx.fillStyle = '#7e7e7e';
  btx.fillRect(0, 0, 512, 512);

  const rows = 4;
  const cols = 4;
  const pw = 512 / cols;
  const ph = 512 / rows;

  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      const x = c * pw;
      const y = r * ph;
      const shift = ((r * 13 + c * 19) % 12) - 6;
      const grad = ctx.createLinearGradient(x, y, x + pw, y);
      grad.addColorStop(0, `rgb(${70 + shift}, ${85 + shift}, ${100 + shift})`);
      grad.addColorStop(0.24, `rgb(${92 + shift}, ${109 + shift}, ${126 + shift})`);
      grad.addColorStop(0.8, `rgb(${78 + shift}, ${94 + shift}, ${110 + shift})`);
      grad.addColorStop(1, `rgb(${58 + shift}, ${71 + shift}, ${85 + shift})`);
      ctx.fillStyle = grad;
      ctx.fillRect(x + 3, y + 3, pw - 6, ph - 6);

      // Steel plate seam
      ctx.strokeStyle = 'rgba(14, 20, 28, 0.78)';
      ctx.lineWidth = 4;
      ctx.strokeRect(x + 1, y + 1, pw - 2, ph - 2);

      // Subtle bevel edge
      ctx.strokeStyle = 'rgba(188, 210, 230, 0.24)';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(x + 4, y + ph - 4);
      ctx.lineTo(x + 4, y + 4);
      ctx.lineTo(x + pw - 4, y + 4);
      ctx.stroke();

      btx.strokeStyle = '#181818';
      btx.lineWidth = 5;
      btx.strokeRect(x + 1, y + 1, pw - 2, ph - 2);

      // Rivet heads along vertical & horizontal seams
      const rivetCount = 5;
      for (let k = 0; k < rivetCount; k++) {
        const t = (k + 0.5) / rivetCount;
        const rxTop = x + t * pw;
        const rySide = y + t * ph;
        for (const [rx, ry] of [
          [rxTop, y + 10],
          [rxTop, y + ph - 10],
          [x + 10, rySide],
          [x + pw - 10, rySide],
        ]) {
          ctx.fillStyle = 'rgba(16, 22, 30, 0.58)';
          ctx.beginPath();
          ctx.arc(rx + 1, ry + 1, 2.5, 0, Math.PI * 2);
          ctx.fill();
          ctx.fillStyle = 'rgba(168, 190, 210, 0.5)';
          ctx.beginPath();
          ctx.arc(rx, ry, 2.0, 0, Math.PI * 2);
          ctx.fill();

          btx.fillStyle = '#efefef';
          btx.beginPath();
          btx.arc(rx, ry, 2.2, 0, Math.PI * 2);
          btx.fill();
        }
      }
    }
  }

  // Wet rain sheen & subtle dark weather streaks near joints
  for (let i = 0; i < 42; i++) {
    const x = (i * 73 + 19) % 512;
    const y = (i % 4) * ph + 2;
    const h = 24 + (i % 5) * 16;
    const rg = ctx.createLinearGradient(x, y, x, y + h);
    rg.addColorStop(0, i % 4 === 0 ? 'rgba(116, 68, 72, 0.24)' : 'rgba(16, 22, 30, 0.30)');
    rg.addColorStop(1, 'rgba(0, 0, 0, 0)');
    ctx.fillStyle = rg;
    ctx.fillRect(x, y, 4, h);
  }

  return {
    color: finalizeTexture(col, { repeatX: 2, repeatY: 2, srgb: true, maxAniso }),
    bump: finalizeTexture(bmp, { repeatX: 2, repeatY: 2, srgb: false, maxAniso }),
  };
}

/**
 * Ribbed corrugated zinc / sheet-metal texture for Amegakure canopies, pitched roofs, and sheds.
 */
function buildCorrugatedZincTexture(maxAniso: number): { color: THREE.Texture; bump: THREE.Texture } {
  const c = createCanvas(512, 512);
  const b = createCanvas(512, 512);
  if (!c || !b) {
    return {
      color: makeFallbackTexture(0x788896, true),
      bump: makeFallbackTexture(0x808080, false),
    };
  }
  const ctx = c.getContext('2d')!;
  const btx = b.getContext('2d')!;

  const ribs = 24;
  const rw = 512 / ribs;
  for (let i = 0; i < ribs; i++) {
    const x = i * rw;
    const grad = ctx.createLinearGradient(x, 0, x + rw, 0);
    grad.addColorStop(0, '#44525e');
    grad.addColorStop(0.28, '#9db0c0');
    grad.addColorStop(0.55, '#728494');
    grad.addColorStop(1, '#44525e');
    ctx.fillStyle = grad;
    ctx.fillRect(x, 0, rw, 512);

    const bgrad = btx.createLinearGradient(x, 0, x + rw, 0);
    bgrad.addColorStop(0, '#202020');
    bgrad.addColorStop(0.32, '#f0f0f0');
    bgrad.addColorStop(0.7, '#787878');
    bgrad.addColorStop(1, '#202020');
    btx.fillStyle = bgrad;
    btx.fillRect(x, 0, rw, 512);
  }

  for (let y = 0; y < 512; y += 128) {
    ctx.fillStyle = 'rgba(18, 24, 30, 0.52)';
    ctx.fillRect(0, y, 512, 4);
    ctx.fillStyle = 'rgba(205, 222, 236, 0.24)';
    ctx.fillRect(0, y + 4, 512, 2);
    btx.fillStyle = '#202020';
    btx.fillRect(0, y, 512, 5);
  }

  return {
    color: finalizeTexture(c, { repeatX: 2, repeatY: 2, srgb: true, maxAniso }),
    bump: finalizeTexture(b, { repeatX: 2, repeatY: 2, srgb: false, maxAniso }),
  };
}

/**
 * Rain-slick dark cobblestone & steel drain-plate plaza flooring.
 */
function buildWetCobbleTexture(maxAniso: number): { color: THREE.Texture; bump: THREE.Texture } {
  const c = createCanvas(256, 256);
  const b = createCanvas(256, 256);
  if (!c || !b) {
    return {
      color: makeFallbackTexture(0x465564, true),
      bump: makeFallbackTexture(0x808080, false),
    };
  }
  const ctx = c.getContext('2d')!;
  const btx = b.getContext('2d')!;

  ctx.fillStyle = '#28333e';
  ctx.fillRect(0, 0, 256, 256);
  btx.fillStyle = '#282828';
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
      const v = ((r * 17 + col * 23) % 14) - 7;
      ctx.fillStyle = `rgb(${64 + v}, ${77 + v}, ${90 + v})`;
      ctx.fillRect(x + 2, y + 2, cw - 4, rh - 4);
      ctx.fillStyle = 'rgba(186, 214, 238, 0.16)';
      ctx.fillRect(x + 3, y + 3, cw - 6, 3);
      btx.fillStyle = '#b8b8b8';
      btx.fillRect(x + 2, y + 2, cw - 4, rh - 4);
    }
  }

  return {
    color: finalizeTexture(c, { repeatX: 3, repeatY: 3, srgb: true, maxAniso }),
    bump: finalizeTexture(b, { repeatX: 3, repeatY: 3, srgb: false, maxAniso }),
  };
}

/**
 * Authentic Pain-era Amegakure industrial concrete wall with recessed steel-framed
 * rectangular windows: weathered concrete piers, dark unlit panes, and warm amber-tungsten
 * illuminated residential/workshop windows (replaces generic cyberpunk office glass bands).
 */
function buildWindowSlitTexture(maxAniso: number): THREE.Texture {
  const c = createCanvas(512, 256);
  if (!c) return makeFallbackTexture(0x3a4754, true);
  const ctx = c.getContext('2d')!;

  // Weathered industrial concrete surround between recessed windows
  ctx.fillStyle = '#4e5d6b';
  ctx.fillRect(0, 0, 512, 256);

  // Concrete staining & seam joints
  for (let i = 0; i < 40; i++) {
    const sx = (i * 47) % 512;
    ctx.fillStyle = i % 2 === 0 ? 'rgba(20, 28, 36, 0.22)' : 'rgba(165, 182, 198, 0.12)';
    ctx.fillRect(sx, 0, 4 + (i % 3) * 2, 256);
  }

  const cols = 6;
  const rows = 2;
  const cw = 512 / cols;
  const ch = 256 / rows;

  for (let r = 0; r < rows; r++) {
    const y = r * ch;
    ctx.fillStyle = '#26313c';
    ctx.fillRect(0, y, 512, 7);
    ctx.fillStyle = 'rgba(156, 174, 190, 0.24)';
    ctx.fillRect(0, y + 7, 512, 3);

    for (let col = 0; col < cols; col++) {
      const wx = col * cw + 14;
      const wy = y + 18;
      const ww = cw - 28;
      const wh = ch - 34;

      // Deep concrete recess + heavy rusted-steel lintel & sill
      ctx.fillStyle = '#182028';
      ctx.fillRect(wx - 4, wy - 5, ww + 8, wh + 10);
      ctx.fillStyle = '#627382';
      ctx.fillRect(wx - 5, wy + wh + 3, ww + 10, 5);
      ctx.fillStyle = '#384654';
      ctx.fillRect(wx - 5, wy - 7, ww + 10, 4);

      const h = (r * 13 + col * 7 + (r % 2) * 5) % 11;
      const warmLit = h === 1 || h === 4 || h === 7 || h === 9;
      const dimWarm = h === 2 || h === 6;

      const grad = ctx.createLinearGradient(wx, wy, wx, wy + wh);
      if (warmLit) {
        grad.addColorStop(0, '#a87d44');
        grad.addColorStop(0.45, '#e2b666');
        grad.addColorStop(1, '#f0cc7e');
      } else if (dimWarm) {
        grad.addColorStop(0, '#4a3d2d');
        grad.addColorStop(0.55, '#7c6240');
        grad.addColorStop(1, '#9c7d52');
      } else {
        grad.addColorStop(0, '#101820');
        grad.addColorStop(0.55, '#1b2936');
        grad.addColorStop(1, '#2a3d4e');
      }
      ctx.fillStyle = grad;
      ctx.fillRect(wx, wy, ww, wh);

      // Industrial steel window mullions (2x2 or 3x2 panes)
      ctx.fillStyle = '#1f2933';
      ctx.fillRect(wx + ww * 0.5 - 2, wy, 4, wh);
      ctx.fillRect(wx, wy + wh * 0.5 - 1.5, ww, 3);
    }
  }

  return finalizeTexture(c, { repeatX: 1, repeatY: 1, srgb: true, maxAniso });
}

/**
 * Weathered matte industrial steel Kanji wall plaque ('関' / Sector Gate) inspired directly
 * by Pain-era Amegakure tower signage in Naruto Shippuden (zero OS font dependency).
 */
function buildKanjiPlaqueTexture(maxAniso: number): THREE.Texture {
  const c = createCanvas(256, 256);
  if (!c) return makeFallbackTexture(0x6e7b86, true);
  const ctx = c.getContext('2d')!;

  // Weathered pale concrete-steel plate with rust patina
  const bg = ctx.createLinearGradient(0, 0, 0, 256);
  bg.addColorStop(0, '#85929e');
  bg.addColorStop(0.5, '#6e7c88');
  bg.addColorStop(1, '#55626e');
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, 256, 256);

  // Vertical rain grime streaks
  for (let i = 0; i < 28; i++) {
    const rx = (i * 23 + 7) % 248;
    ctx.fillStyle = i % 3 === 0 ? 'rgba(92, 58, 48, 0.22)' : 'rgba(20, 28, 36, 0.22)';
    ctx.fillRect(rx, 0, 3 + (i % 3), 80 + (i % 5) * 32);
  }

  // Heavy dark riveted steel border frame
  ctx.strokeStyle = '#252e37';
  ctx.lineWidth = 14;
  ctx.strokeRect(10, 10, 236, 236);
  ctx.strokeStyle = '#9aa8b4';
  ctx.lineWidth = 3;
  ctx.strokeRect(20, 20, 216, 216);

  // Corner bolt rivets
  for (const [bx, by] of [
    [28, 28],
    [228, 28],
    [28, 228],
    [228, 228],
  ]) {
    ctx.fillStyle = '#28313a';
    ctx.beginPath();
    ctx.arc(bx, by, 5, 0, Math.PI * 2);
    ctx.fill();
  }

  // Painted dark charcoal kanji '関' (Gate/Sector) strokes
  ctx.strokeStyle = '#1b222a';
  ctx.lineWidth = 14;
  ctx.lineCap = 'square';
  ctx.lineJoin = 'miter';
  // Left gate pillar & top box
  ctx.beginPath();
  ctx.moveTo(54, 48);
  ctx.lineTo(54, 208);
  ctx.moveTo(54, 48);
  ctx.lineTo(114, 48);
  ctx.lineTo(114, 108);
  ctx.lineTo(54, 108);
  ctx.moveTo(54, 78);
  ctx.lineTo(114, 78);
  // Right gate pillar & top box
  ctx.moveTo(202, 48);
  ctx.lineTo(202, 208);
  ctx.moveTo(142, 48);
  ctx.lineTo(202, 48);
  ctx.moveTo(142, 48);
  ctx.lineTo(142, 108);
  ctx.lineTo(202, 108);
  ctx.moveTo(142, 78);
  ctx.lineTo(202, 78);
  ctx.stroke();

  // Inner '关' strokes inside gate frame
  ctx.lineWidth = 11;
  ctx.beginPath();
  ctx.moveTo(92, 134);
  ctx.lineTo(164, 134);
  ctx.moveTo(82, 160);
  ctx.lineTo(174, 160);
  ctx.moveTo(128, 122);
  ctx.lineTo(128, 166);
  ctx.moveTo(128, 160);
  ctx.lineTo(90, 202);
  ctx.moveTo(128, 160);
  ctx.lineTo(168, 202);
  ctx.stroke();

  return finalizeTexture(c, { srgb: true, maxAniso, clamp: true });
}

/**
 * Industrial perforated steel walkway / catwalk floor grating.
 */
function buildDarkSteelGrateTexture(maxAniso: number): THREE.Texture {
  const c = createCanvas(256, 256);
  if (!c) return makeFallbackTexture(0x28323c, true);
  const ctx = c.getContext('2d')!;

  ctx.fillStyle = '#181f26';
  ctx.fillRect(0, 0, 256, 256);

  ctx.strokeStyle = '#536270';
  ctx.lineWidth = 4;
  for (let i = 0; i <= 256; i += 16) {
    ctx.beginPath();
    ctx.moveTo(i, 0);
    ctx.lineTo(i, 256);
    ctx.stroke();

    ctx.beginPath();
    ctx.moveTo(0, i);
    ctx.lineTo(256, i);
    ctx.stroke();
  }

  ctx.strokeStyle = '#738494';
  ctx.lineWidth = 2;
  ctx.strokeRect(2, 2, 252, 252);

  return finalizeTexture(c, { repeatX: 3, repeatY: 2, srgb: true, maxAniso });
}

/**
 * Iconic Amegakure crest medallion: brushed dark steel disk ringed in crimson,
 * displaying the 4 vertical raindrop slash lines (雨隠れの里 emblem).
 */
function buildRainCrestTexture(maxAniso: number): THREE.Texture {
  const c = createCanvas(512, 512);
  if (!c) return makeFallbackTexture(0x2d3844, true);
  const ctx = c.getContext('2d')!;

  const bg = ctx.createRadialGradient(256, 232, 32, 256, 256, 240);
  bg.addColorStop(0, '#5a6877');
  bg.addColorStop(0.7, '#343f4b');
  bg.addColorStop(1, '#1d242c');
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, 512, 512);

  // Outer gunmetal & crimson accent rings
  ctx.strokeStyle = '#b9362b';
  ctx.lineWidth = 26;
  ctx.beginPath();
  ctx.arc(256, 256, 228, 0, Math.PI * 2);
  ctx.stroke();

  ctx.strokeStyle = '#9aaaba';
  ctx.lineWidth = 10;
  ctx.beginPath();
  ctx.arc(256, 256, 200, 0, Math.PI * 2);
  ctx.stroke();

  // Four vertical Amegakure rain lines (with signature horizontal bar or Akatsuki slash option)
  ctx.strokeStyle = '#eef4fa';
  ctx.lineCap = 'round';
  ctx.lineWidth = 26;
  const xs = [166, 226, 286, 346];
  for (let i = 0; i < xs.length; i++) {
    const topY = i % 2 === 0 ? 128 : 148;
    const botY = i % 2 === 0 ? 384 : 364;
    ctx.beginPath();
    ctx.moveTo(xs[i], topY);
    ctx.lineTo(xs[i], botY);
    ctx.stroke();
  }

  return finalizeTexture(c, { srgb: true, maxAniso, clamp: true });
}

/**
 * Vertical Amegakure slate-steel banner with Akatsuki crimson cloud silhouette & crossed rain lines.
 */
function buildRainBannerTexture(maxAniso: number): THREE.Texture {
  const c = createCanvas(128, 384);
  if (!c) return makeFallbackTexture(0x28323e, true);
  const ctx = c.getContext('2d')!;

  const grad = ctx.createLinearGradient(0, 0, 0, 384);
  grad.addColorStop(0, '#1e252e');
  grad.addColorStop(0.55, '#2b3440');
  grad.addColorStop(1, '#181e26');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 128, 384);

  // Crimson & slate borders
  ctx.fillStyle = '#c43428';
  ctx.fillRect(0, 0, 128, 22);
  ctx.fillRect(0, 344, 128, 22);
  ctx.fillStyle = '#7b8a99';
  ctx.fillRect(8, 28, 4, 310);
  ctx.fillRect(116, 28, 4, 310);

  // Stylized crimson cloud motif top-center
  ctx.fillStyle = '#cf372a';
  ctx.strokeStyle = '#f2eef0';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.arc(50, 114, 18, 0, Math.PI * 2);
  ctx.arc(76, 108, 22, 0, Math.PI * 2);
  ctx.arc(88, 120, 14, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  // Four vertical Amegakure rain lines below
  ctx.strokeStyle = '#d6e1eb';
  ctx.lineWidth = 7;
  ctx.lineCap = 'round';
  for (let i = 0; i < 4; i++) {
    const x = 34 + i * 20;
    ctx.beginPath();
    ctx.moveTo(x, 184);
    ctx.lineTo(x, 294);
    ctx.stroke();
  }

  return finalizeTexture(c, { srgb: true, maxAniso, clamp: true });
}

/**
 * Authentic Amegakure glowing neon box-sign textures matching the anime reference (`赤`, `麺`, `茶`, `鍛`, `書`, `酒`)
 * rendered with crisp vector strokes (zero OS font dependency).
 */
function buildAmeNeonSignTexture(
  kind: 'ramen' | 'izakaya' | 'armory' | 'tea' | 'archive' | 'smithy',
  maxAniso: number,
): THREE.Texture {
  const c = createCanvas(512, 256);
  if (!c) return makeFallbackTexture(0x88241e, true);
  const ctx = c.getContext('2d')!;

  const themes: Record<typeof kind, { bg: string; glow: string; frame: string }> = {
    ramen: { bg: '#260b0a', glow: '#e83e32', frame: '#ffb296' },
    izakaya: { bg: '#280d0b', glow: '#e03630', frame: '#ffcab2' },
    armory: { bg: '#181822', glow: '#c83440', frame: '#e6e4ee' },
    tea: { bg: '#162b26', glow: '#3a7f66', frame: '#cce8dc' },
    archive: { bg: '#14202c', glow: '#4e8ca8', frame: '#cbe4f0' },
    smithy: { bg: '#26140c', glow: '#d87028', frame: '#ffd8ae' },
  };
  const th = themes[kind];

  ctx.fillStyle = th.bg;
  ctx.fillRect(0, 0, 512, 256);

  // Outer industrial steel bezel + neon perimeter tube
  ctx.strokeStyle = th.glow;
  ctx.lineWidth = 14;
  ctx.strokeRect(14, 14, 484, 228);
  ctx.strokeStyle = th.frame;
  ctx.lineWidth = 4;
  ctx.strokeRect(22, 22, 468, 212);

  // Glowing inner round or square neon signboard backdrop
  ctx.fillStyle = th.glow;
  ctx.beginPath();
  ctx.roundRect(148, 34, 216, 188, 18);
  ctx.fill();

  ctx.fillStyle = kind === 'tea' ? '#254e40' : '#180c0d';
  ctx.beginPath();
  ctx.roundRect(160, 46, 192, 164, 12);
  ctx.fill();

  // Vector kanji / iconography inside the neon center panel
  ctx.strokeStyle = th.frame;
  ctx.fillStyle = th.frame;
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  ctx.lineWidth = 11;

  if (kind === 'ramen') {
    // Bold stylized kanji strokes (麺 / noodle bowl + chopsticks)
    ctx.beginPath();
    ctx.arc(256, 138, 44, 0, Math.PI);
    ctx.fill();
    ctx.fillRect(212, 130, 88, 12);
    ctx.fillRect(236, 182, 40, 8);
    ctx.lineWidth = 7;
    ctx.beginPath();
    ctx.moveTo(214, 82);
    ctx.lineTo(298, 108);
    ctx.moveTo(222, 68);
    ctx.lineTo(304, 92);
    ctx.stroke();
    // Rising neon steam wisps
    for (const sx of [232, 256, 280]) {
      ctx.beginPath();
      ctx.moveTo(sx, 122);
      ctx.quadraticCurveTo(sx - 8, 104, sx + 4, 90);
      ctx.stroke();
    }
  } else if (kind === 'izakaya') {
    // Stylized '赤' (Crimson/Red) kanji from the reference image!
    ctx.lineWidth = 12;
    ctx.beginPath();
    ctx.moveTo(208, 86);
    ctx.lineTo(304, 86);
    ctx.moveTo(256, 62);
    ctx.lineTo(256, 114);
    ctx.moveTo(192, 114);
    ctx.lineTo(320, 114);
    ctx.moveTo(240, 114);
    ctx.quadraticCurveTo(234, 166, 206, 190);
    ctx.moveTo(272, 114);
    ctx.lineTo(272, 190);
    ctx.lineTo(256, 178);
    ctx.moveTo(208, 138);
    ctx.lineTo(194, 168);
    ctx.moveTo(300, 138);
    ctx.lineTo(316, 168);
    ctx.stroke();
  } else if (kind === 'armory') {
    // Crossed Amegakure kunai + rain-slash emblem
    for (const dir of [-1, 1]) {
      ctx.save();
      ctx.translate(256, 128);
      ctx.rotate(dir * 0.72);
      ctx.fillStyle = th.frame;
      ctx.beginPath();
      ctx.moveTo(0, -56);
      ctx.lineTo(16, 10);
      ctx.lineTo(-16, 10);
      ctx.closePath();
      ctx.fill();
      ctx.fillRect(-4, 10, 8, 34);
      ctx.beginPath();
      ctx.arc(0, 50, 9, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();
    }
  } else if (kind === 'tea') {
    // Authentic Amegakure rooftop green box sign kanji 'け' from the Shippuden Konan frame
    ctx.lineWidth = 12;
    ctx.beginPath();
    ctx.moveTo(222, 74);
    ctx.quadraticCurveTo(214, 104, 196, 124);
    ctx.moveTo(214, 106);
    ctx.lineTo(308, 106);
    ctx.moveTo(266, 106);
    ctx.quadraticCurveTo(264, 158, 224, 186);
    ctx.stroke();
  } else if (kind === 'archive') {
    // Data scroll & Rinnegan concentric ring motif
    for (const r of [16, 34, 52]) {
      ctx.lineWidth = 6;
      ctx.beginPath();
      ctx.arc(256, 128, r, 0, Math.PI * 2);
      ctx.stroke();
    }
    ctx.beginPath();
    ctx.arc(256, 128, 6, 0, Math.PI * 2);
    ctx.fill();
  } else {
    // Anvil + gear silhouette for Pumpworks & Smithy
    ctx.fillRect(204, 112, 104, 24);
    ctx.fillRect(228, 136, 56, 30);
    ctx.fillRect(200, 166, 112, 16);
    ctx.beginPath();
    ctx.arc(256, 86, 16, 0, Math.PI * 2);
    ctx.stroke();
  }

  // Flanking vertical katakana/bar accent lights
  ctx.fillStyle = th.glow;
  for (const cx of [78, 434]) {
    ctx.fillRect(cx - 10, 54, 20, 44);
    ctx.fillRect(cx - 10, 114, 20, 44);
    ctx.fillRect(cx - 10, 174, 20, 26);
  }

  return finalizeTexture(c, { srgb: true, maxAniso, clamp: true });
}

export function createAmeTextureBundle(maxAniso = 4): AmeTextureBundle {
  const concrete = buildSlateConcreteTexture(maxAniso);
  const steel = buildRivetedSteelTexture(maxAniso);
  const pipePatina = buildPipePatinaTexture(maxAniso);
  const zinc = buildCorrugatedZincTexture(maxAniso);
  const cobble = buildWetCobbleTexture(maxAniso);
  const windowSlitColor = buildWindowSlitTexture(maxAniso);
  const darkSteelGrateColor = buildDarkSteelGrateTexture(maxAniso);
  const rainCrestColor = buildRainCrestTexture(maxAniso);
  const rainBannerColor = buildRainBannerTexture(maxAniso);
  const neonRamenColor = buildAmeNeonSignTexture('ramen', maxAniso);
  const neonIzakayaColor = buildAmeNeonSignTexture('izakaya', maxAniso);
  const neonArmoryColor = buildAmeNeonSignTexture('armory', maxAniso);
  const neonTeaColor = buildAmeNeonSignTexture('tea', maxAniso);
  const neonArchiveColor = buildAmeNeonSignTexture('archive', maxAniso);
  const neonSmithyColor = buildAmeNeonSignTexture('smithy', maxAniso);
  const kanjiPlaqueColor = buildKanjiPlaqueTexture(maxAniso);

  const all = [
    concrete.color,
    concrete.bump,
    steel.color,
    steel.bump,
    pipePatina.color,
    pipePatina.bump,
    zinc.color,
    zinc.bump,
    cobble.color,
    cobble.bump,
    windowSlitColor,
    darkSteelGrateColor,
    rainCrestColor,
    rainBannerColor,
    neonRamenColor,
    neonIzakayaColor,
    neonArmoryColor,
    neonTeaColor,
    neonArchiveColor,
    neonSmithyColor,
    kanjiPlaqueColor,
  ];

  return {
    slateConcreteColor: concrete.color,
    slateConcreteBump: concrete.bump,
    rivetedSteelColor: steel.color,
    rivetedSteelBump: steel.bump,
    pipePatinaColor: pipePatina.color,
    pipePatinaBump: pipePatina.bump,
    corrugatedZincColor: zinc.color,
    corrugatedZincBump: zinc.bump,
    wetCobbleColor: cobble.color,
    wetCobbleBump: cobble.bump,
    windowSlitColor,
    darkSteelGrateColor,
    rainCrestColor,
    rainBannerColor,
    neonRamenColor,
    neonIzakayaColor,
    neonArmoryColor,
    neonTeaColor,
    neonArchiveColor,
    neonSmithyColor,
    kanjiPlaqueColor,
    dispose() {
      for (const t of all) t.dispose();
    },
  };
}
