import * as THREE from 'three';

export interface MangaTextureBundle {
  plasterMap: THREE.CanvasTexture;
  plasterBump: THREE.CanvasTexture;
  roofTileMap: THREE.CanvasTexture;
  roofTileBump: THREE.CanvasTexture;
  stoneMap: THREE.CanvasTexture;
  stoneBump: THREE.CanvasTexture;
  woodMap: THREE.CanvasTexture;
  woodBump: THREE.CanvasTexture;
  shojiMap: THREE.CanvasTexture;
  flagstoneMap: THREE.CanvasTexture;
  flagstoneBump: THREE.CanvasTexture;
  bannerMap: THREE.CanvasTexture;
  waterMap: THREE.CanvasTexture;
  waterBump: THREE.CanvasTexture;
  thatchMap: THREE.CanvasTexture;
  thatchBump: THREE.CanvasTexture;
  dirtMap: THREE.CanvasTexture;
  dirtBump: THREE.CanvasTexture;
  dispose: () => void;
}

function mulberry32(seed: number): () => number {
  let t = seed >>> 0;
  return () => {
    t += 0x6d2b79f5;
    let r = Math.imul(t ^ (t >>> 15), 1 | t);
    r ^= r + Math.imul(r ^ (r >>> 7), 61 | r);
    return ((r ^ (r >>> 14)) >>> 0) / 4294967296;
  };
}

function makeCanvas(size = 512): { canvas: HTMLCanvasElement; ctx: CanvasRenderingContext2D } {
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d')!;
  return { canvas, ctx };
}

function finalizeTexture(
  canvas: HTMLCanvasElement,
  isColor: boolean,
  anisotropy: number,
  repeatX = 1,
  repeatY = 1,
): THREE.CanvasTexture {
  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(repeatX, repeatY);
  tex.anisotropy = anisotropy;
  if (isColor) {
    tex.colorSpace = THREE.SRGBColorSpace;
  }
  tex.needsUpdate = true;
  return tex;
}

/**
 * Generates hand-inked Shikkui white lime plaster with subtle washi paper grain,
 * fine manga weathering lines, and top/bottom ink-wash shading.
 */
function buildPlasterTextures(anisotropy: number) {
  const size = 512;
  const rand = mulberry32(1041);
  const { canvas: cCol, ctx: g } = makeCanvas(size);
  const { canvas: cBump, ctx: b } = makeCanvas(size);

  // Clean luminous white paper base
  g.fillStyle = '#f8f6f0';
  g.fillRect(0, 0, size, size);
  b.fillStyle = '#808080';
  b.fillRect(0, 0, size, size);

  // Subtle stucco / washi paper stipple
  for (let i = 0; i < 4200; i++) {
    const x = rand() * size;
    const y = rand() * size;
    const r = 0.6 + rand() * 1.8;
    const shade = Math.floor(225 + rand() * 26);
    g.fillStyle = `rgb(${shade},${shade - 2},${shade - 5})`;
    g.fillRect(x, y, r, r);

    const bv = Math.floor(116 + rand() * 24);
    b.fillStyle = `rgb(${bv},${bv},${bv})`;
    b.fillRect(x, y, r + 0.8, r + 0.8);
  }

  // Subtle artisan limewash trowel bands so broad plaster walls catch tonal depth
  for (let i = 0; i < 48; i++) {
    const tx = rand() * size;
    const ty = rand() * size;
    const tw = 38 + rand() * 72;
    const th = 14 + rand() * 28;
    const alpha = 0.028 + rand() * 0.032;
    g.fillStyle = i % 2 === 0 ? `rgba(218, 212, 198, ${alpha})` : `rgba(255, 255, 255, ${alpha * 1.4})`;
    g.fillRect(tx, ty, tw, th);
  }

  // Subtle horizontal ink wash band near top eave shadow & bottom damp line
  const topGrad = g.createLinearGradient(0, 0, 0, 62);
  topGrad.addColorStop(0, 'rgba(20, 22, 28, 0.24)');
  topGrad.addColorStop(1, 'rgba(20, 22, 28, 0)');
  g.fillStyle = topGrad;
  g.fillRect(0, 0, size, 62);

  const botGrad = g.createLinearGradient(0, size - 52, 0, size);
  botGrad.addColorStop(0, 'rgba(20, 22, 28, 0)');
  botGrad.addColorStop(1, 'rgba(20, 22, 28, 0.18)');
  g.fillStyle = botGrad;
  g.fillRect(0, size - 52, size, 52);

  // Crisp manga pen-drawn plaster micro-hatch marks
  g.strokeStyle = 'rgba(24, 26, 32, 0.28)';
  g.lineWidth = 1.1;
  b.strokeStyle = 'rgb(70,70,70)';
  b.lineWidth = 1.4;
  for (let i = 0; i < 16; i++) {
    const sx = rand() * size;
    const sy = 50 + rand() * (size - 100);
    g.beginPath();
    b.beginPath();
    g.moveTo(sx, sy);
    b.moveTo(sx, sy);
    let cx = sx;
    let cy = sy;
    const segs = 3 + Math.floor(rand() * 4);
    for (let s = 0; s < segs; s++) {
      cx += (rand() - 0.5) * 28;
      cy += 6 + rand() * 16;
      g.lineTo(cx, cy);
      b.lineTo(cx, cy);
    }
    g.stroke();
    b.stroke();
  }

  // Fine vertical ink-pen shadow ticks near top edge (classic manga wall shading)
  g.strokeStyle = 'rgba(18, 20, 26, 0.34)';
  g.lineWidth = 1.2;
  for (let x = 6; x < size; x += 9) {
    const h = 10 + rand() * 20;
    g.beginPath();
    g.moveTo(x, 0);
    g.lineTo(x + (rand() - 0.5) * 1.5, h);
    g.stroke();
  }

  return {
    map: finalizeTexture(cCol, true, anisotropy, 1, 1),
    bump: finalizeTexture(cBump, false, anisotropy, 1, 1),
  };
}

/**
 * Traditional Japanese Kawara overlapping clay roof tiles drawn in bold manga ink.
 */
function buildRoofTileTextures(anisotropy: number) {
  const size = 512;
  const { canvas: cCol, ctx: g } = makeCanvas(size);
  const { canvas: cBump, ctx: b } = makeCanvas(size);

  const cols = 8;
  const rows = 8;
  const tileW = size / cols;
  const tileH = size / rows;

  g.fillStyle = '#2d323c';
  g.fillRect(0, 0, size, size);
  b.fillStyle = '#505050';
  b.fillRect(0, 0, size, size);

  for (let r = 0; r < rows; r++) {
    const y = r * tileH;
    for (let c = 0; c < cols; c++) {
      const x = c * tileW;

      // Concave curved tile body gradient (lit ridge to inked valley)
      const grad = g.createLinearGradient(x, y, x + tileW, y);
      grad.addColorStop(0.0, '#171a21');
      grad.addColorStop(0.18, '#5c6473');
      grad.addColorStop(0.45, '#8c94a3');
      grad.addColorStop(0.75, '#464d5b');
      grad.addColorStop(1.0, '#14171d');
      g.fillStyle = grad;
      g.fillRect(x, y, tileW, tileH);

      // Bump profile: raised rib on left edge, concave trough across tile
      const bGrad = b.createLinearGradient(x, y, x + tileW, y);
      bGrad.addColorStop(0.0, '#ffffff');
      bGrad.addColorStop(0.18, '#c8c8c8');
      bGrad.addColorStop(0.5, '#686868');
      bGrad.addColorStop(0.85, '#b8b8b8');
      bGrad.addColorStop(1.0, '#f5f5f5');
      b.fillStyle = bGrad;
      b.fillRect(x, y, tileW, tileH);

      // Horizontal overlap step shadow
      const stepGrad = g.createLinearGradient(x, y + tileH - 14, x, y + tileH);
      stepGrad.addColorStop(0, 'rgba(10,12,16,0)');
      stepGrad.addColorStop(1, 'rgba(10,12,16,0.72)');
      g.fillStyle = stepGrad;
      g.fillRect(x, y + tileH - 14, tileW, 14);

      // Crisp manga white highlight line along the barrel rib & upper tile crown
      g.fillStyle = 'rgba(248, 250, 255, 0.48)';
      g.fillRect(x + tileW * 0.14, y + 3, 4.0, tileH - 6);
      g.fillStyle = 'rgba(232, 238, 248, 0.22)';
      g.fillRect(x + 4, y + 2, tileW - 8, 3);

      // Bold India ink tile outlines
      g.strokeStyle = '#0c0e14';
      g.lineWidth = 2.6;
      g.strokeRect(x + 1, y + 1, tileW - 2, tileH - 2);

      // Manga ink cross-stroke inside lower shadow
      g.strokeStyle = 'rgba(10, 12, 18, 0.58)';
      g.lineWidth = 1.5;
      g.beginPath();
      g.moveTo(x + 6, y + tileH - 6);
      g.lineTo(x + tileW - 6, y + tileH - 6);
      g.stroke();

      // Bump horizontal course seam
      b.fillStyle = '#141414';
      b.fillRect(x, y + tileH - 4, tileW, 4);
    }
  }

  return {
    map: finalizeTexture(cCol, true, anisotropy, 2, 2),
    bump: finalizeTexture(cBump, false, anisotropy, 2, 2),
  };
}

/**
 * Interlocking Japanese castle Ishigaki stone masonry with thick manga ink seams
 * and diagonal ink hatching inside recessed stones.
 */
function buildStoneTextures(anisotropy: number) {
  const size = 512;
  const rand = mulberry32(2087);
  const { canvas: cCol, ctx: g } = makeCanvas(size);
  const { canvas: cBump, ctx: b } = makeCanvas(size);

  g.fillStyle = '#12141a';
  g.fillRect(0, 0, size, size);
  b.fillStyle = '#181818';
  b.fillRect(0, 0, size, size);

  const rowCount = 6;
  const rowH = size / rowCount;

  for (let r = 0; r < rowCount; r++) {
    const y0 = r * rowH;
    const blocks = 4 + (r % 2);
    let xCursor = (r % 2 === 0 ? 0 : -size / (blocks * 2));
    while (xCursor < size) {
      const w = (size / blocks) * (0.78 + rand() * 0.42);
      const pad = 4;
      const tone = Math.floor(172 + rand() * 54);
      const bx = xCursor + pad;
      const by = y0 + pad;
      const bw = w - pad * 2;
      const bh = rowH - pad * 2;

      // Slightly faceted polygonal stone
      const jx1 = (rand() - 0.5) * 6;
      const jx2 = (rand() - 0.5) * 6;
      const poly = [
        [bx + jx1, by],
        [bx + bw + jx2, by],
        [bx + bw - jx1, by + bh],
        [bx - jx2, by + bh],
      ];

      g.beginPath();
      b.beginPath();
      poly.forEach(([px, py], idx) => {
        if (idx === 0) {
          g.moveTo(px, py);
          b.moveTo(px, py);
        } else {
          g.lineTo(px, py);
          b.lineTo(px, py);
        }
      });
      g.closePath();
      b.closePath();

      g.fillStyle = `rgb(${tone},${tone - 1},${tone - 4})`;
      g.fill();

      const bVal = Math.floor(165 + rand() * 65);
      b.fillStyle = `rgb(${bVal},${bVal},${bVal})`;
      b.fill();

      // Top bevel highlight
      g.strokeStyle = 'rgba(255,255,255,0.5)';
      g.lineWidth = 2;
      g.beginPath();
      g.moveTo(poly[0][0] + 3, poly[0][1] + 3);
      g.lineTo(poly[1][0] - 3, poly[1][1] + 3);
      g.stroke();

      // Manga ink diagonal hatching on lower corner of selected stones
      if (rand() > 0.35) {
        g.save();
        g.beginPath();
        poly.forEach(([px, py], idx) => (idx === 0 ? g.moveTo(px, py) : g.lineTo(px, py)));
        g.closePath();
        g.clip();
        g.strokeStyle = 'rgba(18, 20, 26, 0.32)';
        g.lineWidth = 1.25;
        for (let hx = bx - bh; hx < bx + bw; hx += 7) {
          g.beginPath();
          g.moveTo(hx, by + bh * 0.52);
          g.lineTo(hx + bh * 0.5, by + bh);
          g.stroke();
        }
        g.restore();
      }

      // Bold India ink masonry outline
      g.strokeStyle = '#0e1015';
      g.lineWidth = 4.2;
      g.beginPath();
      poly.forEach(([px, py], idx) => (idx === 0 ? g.moveTo(px, py) : g.lineTo(px, py)));
      g.closePath();
      g.stroke();

      xCursor += w;
    }
  }

  return {
    map: finalizeTexture(cCol, true, anisotropy, 1, 1),
    bump: finalizeTexture(cBump, false, anisotropy, 1, 1),
  };
}

/**
 * Architectural Japanese Hinoki / dark cedar wood planks with expressive manga ink grain lines.
 */
function buildWoodTextures(anisotropy: number) {
  const size = 512;
  const rand = mulberry32(3191);
  const { canvas: cCol, ctx: g } = makeCanvas(size);
  const { canvas: cBump, ctx: b } = makeCanvas(size);

  g.fillStyle = '#9c8672';
  g.fillRect(0, 0, size, size);
  b.fillStyle = '#888888';
  b.fillRect(0, 0, size, size);

  const planks = 6;
  const plankW = size / planks;

  for (let p = 0; p < planks; p++) {
    const x = p * plankW;
    const base = 132 + Math.floor((rand() - 0.5) * 32);
    g.fillStyle = `rgb(${base + 18}, ${base}, ${base - 18})`;
    g.fillRect(x, 0, plankW, size);

    // Expressive ink grain strokes along plank
    for (let s = 0; s < 16; s++) {
      const gx = x + 4 + rand() * (plankW - 8);
      g.strokeStyle = s % 3 === 0 ? 'rgba(18, 16, 16, 0.42)' : 'rgba(40, 32, 26, 0.22)';
      g.lineWidth = s % 4 === 0 ? 1.8 : 1.0;
      g.beginPath();
      g.moveTo(gx, 0);
      for (let y = 0; y <= size; y += 32) {
        g.lineTo(gx + Math.sin(y * 0.025 + s) * 2.5, y);
      }
      g.stroke();

      b.strokeStyle = s % 2 === 0 ? 'rgb(100,100,100)' : 'rgb(155,155,155)';
      b.lineWidth = 1.4;
      b.beginPath();
      b.moveTo(gx, 0);
      b.lineTo(gx, size);
      b.stroke();
    }

    // Crisp plank seam line + warm bevel highlight strip
    g.fillStyle = '#121318';
    g.fillRect(x, 0, 3, size);
    g.fillStyle = 'rgba(255, 244, 224, 0.24)';
    g.fillRect(x + 3.5, 0, 2.5, size);
    b.fillStyle = '#1c1c1c';
    b.fillRect(x, 0, 4, size);
    b.fillStyle = '#bcbcbc';
    b.fillRect(x + 4, 0, 3, size);
  }

  return {
    map: finalizeTexture(cCol, true, anisotropy, 1, 1),
    bump: finalizeTexture(cBump, false, anisotropy, 1, 1),
  };
}

/**
 * Traditional Japanese Shoji kumiko lattice screen over translucent rice paper.
 */
function buildShojiTexture(anisotropy: number) {
  const size = 512;
  const { canvas, ctx: g } = makeCanvas(size);

  // Warm luminous washi paper center
  const rad = g.createRadialGradient(size * 0.5, size * 0.45, 30, size * 0.5, size * 0.5, size * 0.7);
  rad.addColorStop(0, '#fffdf7');
  rad.addColorStop(0.75, '#f2ecdf');
  rad.addColorStop(1, '#ded6c5');
  g.fillStyle = rad;
  g.fillRect(0, 0, size, size);

  // Lower solid wooden kick panel (koshita)
  const kickY = Math.floor(size * 0.74);
  g.fillStyle = '#3b332d';
  g.fillRect(0, kickY, size, size - kickY);
  g.strokeStyle = '#101217';
  g.lineWidth = 5;
  g.strokeRect(12, kickY + 12, size - 24, size - kickY - 24);

  // Kumiko lattice grid
  const cols = 4;
  const rows = 6;
  const cellW = size / cols;
  const cellH = kickY / rows;

  g.fillStyle = '#1b1918';
  for (let c = 1; c < cols; c++) {
    g.fillRect(c * cellW - 4, 0, 8, kickY);
  }
  for (let r = 1; r < rows; r++) {
    g.fillRect(0, r * cellH - 4, size, 8);
  }

  // Outer frame border
  g.strokeStyle = '#111216';
  g.lineWidth = 22;
  g.strokeRect(0, 0, size, size);
  g.fillRect(0, kickY - 7, size, 14);

  return finalizeTexture(canvas, true, anisotropy, 1, 1);
}

/**
 * Cut Seireitei flagstone courtyard pavers with bold manga ink joints and fine stone stipple.
 */
function buildFlagstoneTextures(anisotropy: number) {
  const size = 512;
  const rand = mulberry32(4993);
  const { canvas: cCol, ctx: g } = makeCanvas(size);
  const { canvas: cBump, ctx: b } = makeCanvas(size);

  g.fillStyle = '#171920';
  g.fillRect(0, 0, size, size);
  b.fillStyle = '#242424';
  b.fillRect(0, 0, size, size);

  const cols = 4;
  const rows = 4;
  const cw = size / cols;
  const ch = size / rows;

  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      const offset = r % 2 === 1 ? cw * 0.5 : 0;
      const x = (c * cw + offset) % size;
      const y = r * ch;
      const shade = Math.floor(214 + rand() * 26);

      const drawSlab = (sx: number) => {
        g.fillStyle = `rgb(${shade},${shade - 2},${shade - 6})`;
        g.fillRect(sx + 3, y + 3, cw - 6, ch - 6);

        const bv = Math.floor(170 + rand() * 45);
        b.fillStyle = `rgb(${bv},${bv},${bv})`;
        b.fillRect(sx + 4, y + 4, cw - 8, ch - 8);

        // Ink corner hatch accent on alternate pavers
        if ((r + c) % 3 === 0) {
          g.strokeStyle = 'rgba(20, 22, 28, 0.16)';
          g.lineWidth = 1.2;
          for (let h = 0; h < 26; h += 6) {
            g.beginPath();
            g.moveTo(sx + 6, y + ch - 6 - h);
            g.lineTo(sx + 6 + h, y + ch - 6);
            g.stroke();
          }
        }
      };

      drawSlab(x);
      if (x + cw > size) {
        drawSlab(x - size);
      }
    }
  }

  // Subtle ink dust specks across courtyard stone
  for (let i = 0; i < 1600; i++) {
    const px = rand() * size;
    const py = rand() * size;
    g.fillStyle = rand() > 0.5 ? 'rgba(20,22,28,0.12)' : 'rgba(255,255,255,0.22)';
    g.fillRect(px, py, 1.5, 1.5);
  }

  return {
    map: finalizeTexture(cCol, true, anisotropy, 10, 10),
    bump: finalizeTexture(cBump, false, anisotropy, 10, 10),
  };
}

/**
 * Calligraphic geometric Soul Society division banner texture (linen + sumi-e ink emblem).
 */
function buildBannerTexture(anisotropy: number) {
  const size = 512;
  const { canvas, ctx: g } = makeCanvas(size);

  // Off-white woven linen banner
  g.fillStyle = '#f5f1e6';
  g.fillRect(0, 0, size, size);

  // Bold ink vertical side framing stripes
  g.fillStyle = '#121318';
  g.fillRect(24, 0, 18, size);
  g.fillRect(size - 42, 0, 18, size);
  g.fillRect(0, 20, size, 16);
  g.fillRect(0, size - 36, size, 16);

  // Stylized geometric diamond & brush-circle insignia
  g.strokeStyle = '#121318';
  g.lineWidth = 18;
  g.beginPath();
  g.arc(size / 2, size * 0.44, 118, 0, Math.PI * 2);
  g.stroke();

  g.fillStyle = '#121318';
  g.beginPath();
  g.moveTo(size / 2, size * 0.22);
  g.lineTo(size * 0.68, size * 0.44);
  g.lineTo(size / 2, size * 0.66);
  g.lineTo(size * 0.32, size * 0.44);
  g.closePath();
  g.fill();

  // Inner white cross-star Negative Space (classic Shonen manga contrast)
  g.fillStyle = '#f5f1e6';
  g.beginPath();
  g.moveTo(size / 2, size * 0.31);
  g.lineTo(size * 0.59, size * 0.44);
  g.lineTo(size / 2, size * 0.57);
  g.lineTo(size * 0.41, size * 0.44);
  g.closePath();
  g.fill();

  // Vermilion hanko seal stamp at bottom center
  g.fillStyle = '#c82828';
  g.fillRect(size / 2 - 28, size * 0.74, 56, 56);
  g.strokeStyle = '#f5f1e6';
  g.lineWidth = 4;
  g.strokeRect(size / 2 - 21, size * 0.74 + 7, 42, 42);
  g.beginPath();
  g.moveTo(size / 2, size * 0.74 + 12);
  g.lineTo(size / 2, size * 0.74 + 44);
  g.moveTo(size / 2 - 14, size * 0.74 + 28);
  g.lineTo(size / 2 + 14, size * 0.74 + 28);
  g.stroke();

  return finalizeTexture(canvas, true, anisotropy, 1, 1);
}

/**
 * Flowing stylized Seireitei canal & koi-pond water surface with crisp manga ripple glints.
 */
function buildWaterTextures(anisotropy: number) {
  const size = 512;
  const rand = mulberry32(6143);
  const { canvas: cCol, ctx: g } = makeCanvas(size);
  const { canvas: cBump, ctx: b } = makeCanvas(size);

  const bg = g.createLinearGradient(0, 0, size, size);
  bg.addColorStop(0, '#8fb8d6');
  bg.addColorStop(0.5, '#a4cce8');
  bg.addColorStop(1, '#7ea8c7');
  g.fillStyle = bg;
  g.fillRect(0, 0, size, size);

  b.fillStyle = '#808080';
  b.fillRect(0, 0, size, size);

  // Flowing anime water wave streaks & crisp highlights
  for (let row = 0; row < 20; row++) {
    const y = (row + 0.5) * (size / 20);
    g.strokeStyle = row % 2 === 0 ? 'rgba(255, 255, 255, 0.42)' : 'rgba(22, 46, 74, 0.26)';
    g.lineWidth = row % 3 === 0 ? 2.6 : 1.6;
    b.strokeStyle = row % 2 === 0 ? 'rgb(215,215,215)' : 'rgb(60,60,60)';
    b.lineWidth = 2.4;

    g.beginPath();
    b.beginPath();
    for (let x = 0; x <= size; x += 16) {
      const wave = Math.sin((x / size) * Math.PI * 4 + row * 0.9) * 5.5;
      if (x === 0) {
        g.moveTo(x, y + wave);
        b.moveTo(x, y + wave);
      } else {
        g.lineTo(x, y + wave);
        b.lineTo(x, y + wave);
      }
    }
    g.stroke();
    b.stroke();
  }

  // Short crisp manga specular glints
  g.strokeStyle = 'rgba(255, 255, 255, 0.65)';
  g.lineWidth = 2.2;
  for (let i = 0; i < 36; i++) {
    const x = rand() * (size - 48);
    const y = rand() * size;
    const len = 14 + rand() * 34;
    g.beginPath();
    g.moveTo(x, y);
    g.lineTo(x + len, y + Math.sin(x * 0.05) * 2);
    g.stroke();
  }

  return {
    map: finalizeTexture(cCol, true, anisotropy, 2, 2),
    bump: finalizeTexture(cBump, false, anisotropy, 2, 2),
  };
}

/**
 * Traditional Japanese Kayabuki layered straw-thatch roof texture (warm golden-amber reed
 * courses, weathered mossy-olive shadow pockets, crisp manga ink reed strokes & deep bump).
 */
function buildThatchTextures(anisotropy: number) {
  const size = 512;
  const rand = mulberry32(7321);
  const { canvas: cCol, ctx: g } = makeCanvas(size);
  const { canvas: cBump, ctx: b } = makeCanvas(size);

  // Rich weathered roasted-straw base
  g.fillStyle = '#8f703f';
  g.fillRect(0, 0, size, size);
  b.fillStyle = '#747474';
  b.fillRect(0, 0, size, size);

  const courses = 9;
  const courseH = size / courses;

  // Horizontal overlapping thatch courses from ridge to eaves
  for (let c = 0; c < courses; c++) {
    const y0 = c * courseH;
    const grad = g.createLinearGradient(0, y0, 0, y0 + courseH);
    grad.addColorStop(0.0, '#cfa963');
    grad.addColorStop(0.42, '#ac8649');
    grad.addColorStop(0.78, '#7a5c2f');
    grad.addColorStop(1.0, '#3e2c15');
    g.fillStyle = grad;
    g.fillRect(0, y0, size, courseH);

    const bGrad = b.createLinearGradient(0, y0, 0, y0 + courseH);
    bGrad.addColorStop(0.0, '#e2e2e2');
    bGrad.addColorStop(0.72, '#888888');
    bGrad.addColorStop(1.0, '#222222');
    b.fillStyle = bGrad;
    b.fillRect(0, y0, size, courseH);

    // Subtle weathered olive-moss dappling along damp mid-course pockets
    for (let m = 0; m < 10; m++) {
      const mx = rand() * size;
      const my = y0 + courseH * (0.25 + rand() * 0.55);
      const mr = 7 + rand() * 16;
      g.fillStyle = `rgba(92, 108, 62, ${0.08 + rand() * 0.1})`;
      g.beginPath();
      g.ellipse(mx, my, mr * 1.4, mr * 0.65, 0, 0, Math.PI * 2);
      g.fill();
    }

    // Dense vertical straw reed bundles within each course
    for (let i = 0; i < 230; i++) {
      const rx = rand() * size;
      const rw = 1.0 + rand() * 2.3;
      const overhang = (rand() - 0.3) * 10;
      const tone = rand();
      g.strokeStyle =
        tone > 0.74
          ? 'rgba(242, 214, 148, 0.68)'
          : tone > 0.3
            ? 'rgba(134, 100, 52, 0.58)'
            : 'rgba(28, 19, 10, 0.62)';
      g.lineWidth = rw;
      g.beginPath();
      g.moveTo(rx, y0 - 2);
      g.lineTo(rx + (rand() - 0.5) * 3.8, y0 + courseH + overhang);
      g.stroke();

      const bv = Math.floor(78 + tone * 158);
      b.strokeStyle = `rgb(${bv},${bv},${bv})`;
      b.lineWidth = rw + 0.6;
      b.beginPath();
      b.moveTo(rx, y0);
      b.lineTo(rx + (rand() - 0.5) * 2.8, y0 + courseH + overhang * 0.7);
      b.stroke();
    }

    // Crisp manga-ink ruffled thatch course overlap shadow line + undercut ticks
    g.strokeStyle = 'rgba(20, 14, 9, 0.74)';
    g.lineWidth = 2.2;
    g.beginPath();
    for (let x = 0; x <= size; x += 8) {
      const jitter = Math.sin(x * 0.19 + c * 2.3) * 3.4 + (rand() - 0.5) * 3.0;
      if (x === 0) g.moveTo(x, y0 + courseH - 2 + jitter);
      else g.lineTo(x, y0 + courseH - 2 + jitter);
    }
    g.stroke();
  }

  return {
    map: finalizeTexture(cCol, true, anisotropy, 2, 2),
    bump: finalizeTexture(cBump, false, anisotropy, 2, 2),
  };
}

/**
 * Compacted Rukongai ochre-earth dirt road & yard ground texture with raked soil grain,
 * sun-baked hairline cracks, embedded river pebbles, and patchy moss flecks.
 */
function buildDirtTextures(anisotropy: number) {
  const size = 512;
  const rand = mulberry32(8447);
  const { canvas: cCol, ctx: g } = makeCanvas(size);
  const { canvas: cBump, ctx: b } = makeCanvas(size);

  // Rich sun-baked Rukongai ochre clay base (reads cleanly against pale courtyard flagstone)
  g.fillStyle = '#b99c70';
  g.fillRect(0, 0, size, size);
  b.fillStyle = '#808080';
  b.fillRect(0, 0, size, size);

  // Organic earth mottling patches & subtle dry-soil streaks
  for (let i = 0; i < 82; i++) {
    const px = rand() * size;
    const py = rand() * size;
    const rw = 28 + rand() * 84;
    const rh = 16 + rand() * 42;
    const warm = rand() > 0.45;
    g.fillStyle = warm
      ? `rgba(148, 114, 72, ${0.11 + rand() * 0.12})`
      : `rgba(214, 190, 148, ${0.1 + rand() * 0.12})`;
    g.beginPath();
    g.ellipse(px, py, rw * 0.5, rh * 0.5, rand() * Math.PI, 0, Math.PI * 2);
    g.fill();
  }

  // Subtle patchy moss/weed flecks along earth edges
  for (let i = 0; i < 48; i++) {
    const mx = rand() * size;
    const my = rand() * size;
    const mr = 4 + rand() * 14;
    g.fillStyle = `rgba(98, 118, 72, ${0.09 + rand() * 0.13})`;
    g.beginPath();
    g.arc(mx, my, mr, 0, Math.PI * 2);
    g.fill();
  }

  // Fine compacted grit, small pebbles & bump relief
  for (let i = 0; i < 4200; i++) {
    const x = rand() * size;
    const y = rand() * size;
    const r = 0.9 + rand() * 2.3;
    const v = rand();
    g.fillStyle =
      v > 0.68
        ? 'rgba(236, 218, 184, 0.36)'
        : v > 0.25
          ? 'rgba(116, 88, 54, 0.36)'
          : 'rgba(36, 28, 18, 0.32)';
    g.fillRect(x, y, r, r);

    const bv = Math.floor(90 + v * 76);
    b.fillStyle = `rgb(${bv},${bv},${bv})`;
    b.fillRect(x, y, r + 0.8, r + 0.8);
  }

  // Hand-drawn small river pebbles embedded in packed dirt
  for (let i = 0; i < 115; i++) {
    const px = rand() * size;
    const py = rand() * size;
    const rx = 2.4 + rand() * 5.2;
    const ry = 1.8 + rand() * 3.6;
    const shade = Math.floor(126 + rand() * 58);
    g.fillStyle = `rgb(${shade},${shade - 6},${shade - 16})`;
    g.beginPath();
    g.ellipse(px, py, rx, ry, rand() * Math.PI, 0, Math.PI * 2);
    g.fill();
    g.strokeStyle = 'rgba(26, 20, 14, 0.46)';
    g.lineWidth = 1.1;
    g.stroke();

    b.fillStyle = 'rgb(218,218,218)';
    b.beginPath();
    b.ellipse(px, py, rx, ry, 0, 0, Math.PI * 2);
    b.fill();
  }

  // Subtle sun-baked earth hairline cracks & footstep ink strokes
  g.strokeStyle = 'rgba(34, 24, 15, 0.22)';
  g.lineWidth = 1.3;
  for (let i = 0; i < 36; i++) {
    const sx = rand() * (size - 60);
    const sy = rand() * size;
    const len = 18 + rand() * 56;
    g.beginPath();
    g.moveTo(sx, sy);
    g.lineTo(sx + len * 0.5, sy + (rand() - 0.5) * 6);
    g.lineTo(sx + len, sy + (rand() - 0.5) * 5);
    g.stroke();
  }

  return {
    map: finalizeTexture(cCol, true, anisotropy, 2, 2),
    bump: finalizeTexture(cBump, false, anisotropy, 2, 2),
  };
}

export function createMangaTextureBundle(anisotropy: number): MangaTextureBundle {
  const plaster = buildPlasterTextures(anisotropy);
  const roof = buildRoofTileTextures(anisotropy);
  const stone = buildStoneTextures(anisotropy);
  const wood = buildWoodTextures(anisotropy);
  const shojiMap = buildShojiTexture(anisotropy);
  const flagstone = buildFlagstoneTextures(anisotropy);
  const bannerMap = buildBannerTexture(anisotropy);
  const water = buildWaterTextures(anisotropy);
  const thatch = buildThatchTextures(anisotropy);
  const dirt = buildDirtTextures(anisotropy);

  const allTextures = [
    plaster.map,
    plaster.bump,
    roof.map,
    roof.bump,
    stone.map,
    stone.bump,
    wood.map,
    wood.bump,
    shojiMap,
    flagstone.map,
    flagstone.bump,
    bannerMap,
    water.map,
    water.bump,
    thatch.map,
    thatch.bump,
    dirt.map,
    dirt.bump,
  ];

  return {
    plasterMap: plaster.map,
    plasterBump: plaster.bump,
    roofTileMap: roof.map,
    roofTileBump: roof.bump,
    stoneMap: stone.map,
    stoneBump: stone.bump,
    woodMap: wood.map,
    woodBump: wood.bump,
    shojiMap,
    flagstoneMap: flagstone.map,
    flagstoneBump: flagstone.bump,
    bannerMap,
    waterMap: water.map,
    waterBump: water.bump,
    thatchMap: thatch.map,
    thatchBump: thatch.bump,
    dirtMap: dirt.map,
    dirtBump: dirt.bump,
    dispose: () => {
      for (const t of allTextures) {
        t.dispose();
      }
    },
  };
}
