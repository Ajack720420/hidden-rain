import * as THREE from 'three';

export interface HuecoMundoTextureBundle {
  alabasterPanelMap: THREE.CanvasTexture;
  alabasterBump: THREE.CanvasTexture;
  huecoSandMap: THREE.CanvasTexture;
  huecoSandBump: THREE.CanvasTexture;
  espadaBannerMap: THREE.CanvasTexture;
  gargantaRiftMap: THREE.CanvasTexture;
  hollowMaskMap: THREE.CanvasTexture;
  reishiTileMap: THREE.CanvasTexture;
  dispose: () => void;
}

function makeSeededRand(seedInit: number): () => number {
  let s = seedInit >>> 0;
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 4294967296;
  };
}

function configureTex(
  canvas: HTMLCanvasElement,
  repeatX: number,
  repeatY: number,
  isColor: boolean,
  anisotropy: number,
): THREE.CanvasTexture {
  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(repeatX, repeatY);
  tex.colorSpace = isColor ? THREE.SRGBColorSpace : THREE.NoColorSpace;
  tex.anisotropy = anisotropy;
  tex.needsUpdate = true;
  return tex;
}

/**
 * Stark sun-bleached Las Noches alabaster stone monolith blocks with crisp
 * inked architectural seam lines, recessed shadow notches, and subtle desert stipple.
 */
function buildAlabasterPanelTextures(anisotropy: number) {
  const size = 512;
  const c = document.createElement('canvas');
  c.width = size;
  c.height = size;
  const ctx = c.getContext('2d')!;

  const b = document.createElement('canvas');
  b.width = size;
  b.height = size;
  const bctx = b.getContext('2d')!;

  ctx.fillStyle = '#f3f1eb';
  ctx.fillRect(0, 0, size, size);
  bctx.fillStyle = '#d4d4d4';
  bctx.fillRect(0, 0, size, size);

  const rand = makeSeededRand(7071);

  // Large geometric Las Noches brutalist ashlar slab blocks
  const rows = 4;
  const rowH = size / rows;
  for (let r = 0; r < rows; r++) {
    const cols = 2;
    const colW = size / cols;
    const offset = (r % 2) * (colW * 0.5);
    for (let k = -1; k <= cols; k++) {
      const x = k * colW + offset;
      const y = r * rowH;
      const shade = 236 + Math.floor(rand() * 14);
      ctx.fillStyle = `rgb(${shade}, ${shade - 2}, ${shade - 6})`;
      ctx.fillRect(x + 3, y + 3, colW - 6, rowH - 6);

      // Crisp sun-bleached top-left bevel highlight on alabaster ashlar slab
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.72)';
      ctx.lineWidth = 2.0;
      ctx.beginPath();
      ctx.moveTo(x + 4, y + rowH - 5);
      ctx.lineTo(x + 4, y + 4);
      ctx.lineTo(x + colW - 5, y + 4);
      ctx.stroke();

      // Crisp indigo-obsidian architectural seam edge
      ctx.strokeStyle = 'rgba(22, 26, 44, 0.76)';
      ctx.lineWidth = 2.8;
      ctx.strokeRect(x + 1.5, y + 1.5, colW - 3, rowH - 3);

      // Fine manga pen-hatch in bottom-right corner of slabs
      ctx.strokeStyle = 'rgba(24, 28, 46, 0.20)';
      ctx.lineWidth = 1.2;
      for (let h = 0; h < 6; h++) {
        ctx.beginPath();
        ctx.moveTo(x + colW - 44 + h * 7, y + rowH - 4);
        ctx.lineTo(x + colW - 4, y + rowH - 44 + h * 7);
        ctx.stroke();
      }

      bctx.strokeStyle = '#242424';
      bctx.lineWidth = 4;
      bctx.strokeRect(x + 1.5, y + 1.5, colW - 3, rowH - 3);
      bctx.strokeStyle = '#f0f0f0';
      bctx.lineWidth = 2;
      bctx.strokeRect(x + 4, y + 4, colW - 8, rowH - 8);
    }
  }

  // Fine mineral quartz speckles
  for (let i = 0; i < 480; i++) {
    const x = rand() * size;
    const y = rand() * size;
    ctx.fillStyle = rand() > 0.5 ? 'rgba(30, 36, 58, 0.08)' : 'rgba(255, 255, 255, 0.45)';
    ctx.fillRect(x, y, 2, 2);
  }

  return {
    map: configureTex(c, 1.5, 1.5, true, anisotropy),
    bump: configureTex(b, 1.5, 1.5, false, anisotropy),
  };
}

/**
 * Hueco Mundo wind-rippled white quartz desert sand with pale lavender-blue troughs,
 * tactile wind-dune bump relief, and hand-inked manga sand-drift contour strokes.
 */
function buildHuecoSandTextures(anisotropy: number): {
  map: THREE.CanvasTexture;
  bump: THREE.CanvasTexture;
} {
  const size = 512;
  const c = document.createElement('canvas');
  c.width = size;
  c.height = size;
  const ctx = c.getContext('2d')!;

  const b = document.createElement('canvas');
  b.width = size;
  b.height = size;
  const bctx = b.getContext('2d')!;

  ctx.fillStyle = '#eaebf3';
  ctx.fillRect(0, 0, size, size);
  bctx.fillStyle = '#7c7c7c';
  bctx.fillRect(0, 0, size, size);

  const rand = makeSeededRand(9904);

  // Sculpted wind-dune ripple bands (pale indigo-lavender troughs + bright quartz crests)
  for (let y = 0; y < size; y += 32) {
    ctx.fillStyle = 'rgba(116, 134, 182, 0.22)';
    ctx.beginPath();
    ctx.moveTo(0, y);
    for (let x = 0; x <= size; x += 32) {
      const wave = Math.sin((x / size) * Math.PI * 2 + y * 0.04) * 7;
      ctx.lineTo(x, y + wave);
    }
    ctx.lineTo(size, y + 17);
    ctx.lineTo(0, y + 17);
    ctx.closePath();
    ctx.fill();

    // Dune trough & bright crest in bump map for crisp grazing moonlight
    bctx.fillStyle = '#484848';
    bctx.beginPath();
    bctx.moveTo(0, y);
    for (let x = 0; x <= size; x += 32) {
      const wave = Math.sin((x / size) * Math.PI * 2 + y * 0.04) * 7;
      bctx.lineTo(x, y + wave);
    }
    bctx.lineTo(size, y + 15);
    bctx.lineTo(0, y + 15);
    bctx.closePath();
    bctx.fill();

    bctx.strokeStyle = '#ececec';
    bctx.lineWidth = 4;
    bctx.beginPath();
    for (let x = 0; x <= size; x += 16) {
      const wave = Math.sin((x / size) * Math.PI * 2 + y * 0.04) * 7;
      if (x === 0) bctx.moveTo(x, y + wave);
      else bctx.lineTo(x, y + wave);
    }
    bctx.stroke();

    // Crisp manga-inked wind ridge stroke
    ctx.strokeStyle = 'rgba(26, 34, 62, 0.36)';
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    for (let x = 0; x <= size; x += 16) {
      const wave = Math.sin((x / size) * Math.PI * 2 + y * 0.04) * 7;
      if (x === 0) ctx.moveTo(x, y + wave);
      else ctx.lineTo(x, y + wave);
    }
    ctx.stroke();
  }

  // Sparkling quartz sand grains
  for (let i = 0; i < 820; i++) {
    const x = rand() * size;
    const y = rand() * size;
    ctx.fillStyle = rand() > 0.35 ? 'rgba(255, 255, 255, 0.78)' : 'rgba(58, 72, 114, 0.2)';
    ctx.fillRect(x, y, 2, 2);
  }

  return {
    map: configureTex(c, 8, 8, true, anisotropy),
    bump: configureTex(b, 8, 8, false, anisotropy),
  };
}

/**
 * Royal Espada vertical fortress banner: deep indigo-violet cloth, gold/silver border,
 * crimson diamond core, and stark white crowned-hollow emblem.
 */
function buildEspadaBannerTexture(anisotropy: number): THREE.CanvasTexture {
  const c = document.createElement('canvas');
  c.width = 256;
  c.height = 512;
  const ctx = c.getContext('2d')!;

  ctx.fillStyle = '#251c42';
  ctx.fillRect(0, 0, 256, 512);

  // Outer crimson & gold trim borders
  ctx.strokeStyle = '#d92b4b';
  ctx.lineWidth = 12;
  ctx.strokeRect(14, 14, 228, 484);

  ctx.strokeStyle = '#e5c158';
  ctx.lineWidth = 4;
  ctx.strokeRect(26, 26, 204, 460);

  // Stylized geometric Arrancar / Espada diamond & crescent crown motif
  ctx.strokeStyle = '#f8f6f0';
  ctx.fillStyle = '#f8f6f0';
  ctx.lineWidth = 7;

  // Crescent Moon above crest
  ctx.beginPath();
  ctx.arc(128, 128, 44, 0.35 * Math.PI, 1.65 * Math.PI, false);
  ctx.arc(144, 128, 34, 1.55 * Math.PI, 0.45 * Math.PI, true);
  ctx.closePath();
  ctx.fill();

  // Central crimson-core diamond seal
  ctx.beginPath();
  ctx.moveTo(128, 195);
  ctx.lineTo(188, 285);
  ctx.lineTo(128, 375);
  ctx.lineTo(68, 285);
  ctx.closePath();
  ctx.fillStyle = '#d92b4b';
  ctx.fill();
  ctx.strokeStyle = '#0f111c';
  ctx.lineWidth = 6;
  ctx.stroke();

  // Inner white hollow-eye cross bars
  ctx.strokeStyle = '#ffffff';
  ctx.lineWidth = 7;
  ctx.beginPath();
  ctx.moveTo(128, 220);
  ctx.lineTo(128, 350);
  ctx.moveTo(92, 285);
  ctx.lineTo(164, 285);
  ctx.stroke();

  // Lower cyan spiritual chevron bars
  ctx.fillStyle = '#38d9f0';
  for (let i = 0; i < 3; i++) {
    ctx.fillRect(62 + i * 16, 404 + i * 20, 132 - i * 32, 9);
  }

  // Subtle vertical woven cloth drapery folds for tactile fabric depth
  const foldGrad = ctx.createLinearGradient(0, 0, 256, 0);
  foldGrad.addColorStop(0, 'rgba(10, 12, 24, 0.22)');
  foldGrad.addColorStop(0.28, 'rgba(255, 255, 255, 0.06)');
  foldGrad.addColorStop(0.5, 'rgba(10, 12, 24, 0.12)');
  foldGrad.addColorStop(0.74, 'rgba(255, 255, 255, 0.08)');
  foldGrad.addColorStop(1, 'rgba(10, 12, 24, 0.24)');
  ctx.fillStyle = foldGrad;
  ctx.fillRect(0, 0, 256, 512);

  return configureTex(c, 1, 1, true, anisotropy);
}

/**
 * Garganta Rift dimensional tear texture: pitch-black void core framed by jagged
 * electric violet, magenta, and cyan manga-speedline energy cracks!
 */
function buildGargantaRiftTexture(anisotropy: number): THREE.CanvasTexture {
  const size = 512;
  const c = document.createElement('canvas');
  c.width = size;
  c.height = size;
  const ctx = c.getContext('2d')!;

  // Deep abyssal void background
  const grad = ctx.createRadialGradient(256, 256, 24, 256, 256, 250);
  grad.addColorStop(0, '#04050c');
  grad.addColorStop(0.55, '#120a26');
  grad.addColorStop(0.8, '#6a24b5');
  grad.addColorStop(0.92, '#2be2ff');
  grad.addColorStop(1, '#ffffff');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, size, size);

  const rand = makeSeededRand(4411);

  // Jagged dimensional lightning teeth tearing inward around perimeter
  for (let i = 0; i < 36; i++) {
    const ang = (i / 36) * Math.PI * 2;
    const outerR = 250;
    const innerR = 115 + rand() * 68;
    ctx.strokeStyle = i % 3 === 0 ? '#35ecff' : i % 3 === 1 ? '#e84dff' : '#ffffff';
    ctx.lineWidth = 3 + rand() * 5;
    ctx.beginPath();
    ctx.moveTo(256 + Math.cos(ang) * outerR, 256 + Math.sin(ang) * outerR);
    ctx.lineTo(
      256 + Math.cos(ang + 0.06) * ((outerR + innerR) * 0.52),
      256 + Math.sin(ang + 0.06) * ((outerR + innerR) * 0.52),
    );
    ctx.lineTo(256 + Math.cos(ang) * innerR, 256 + Math.sin(ang) * innerR);
    ctx.stroke();
  }

  // Pitch-black jagged central abyss core
  ctx.fillStyle = '#05060d';
  ctx.beginPath();
  for (let i = 0; i < 24; i++) {
    const ang = (i / 24) * Math.PI * 2;
    const r = 105 + (i % 2 === 0 ? 30 : -15) + rand() * 14;
    const x = 256 + Math.cos(ang) * r;
    const y = 256 + Math.sin(ang) * r;
    if (i === 0) ctx.moveTo(x, y);
    else ctx.lineTo(x, y);
  }
  ctx.closePath();
  ctx.fill();

  return configureTex(c, 1, 1, true, anisotropy);
}

/**
 * Stylized inked Hollow Mask relief emblem for Hueco Mundo obelisks and waystones.
 */
function buildHollowMaskTexture(anisotropy: number): THREE.CanvasTexture {
  const size = 256;
  const c = document.createElement('canvas');
  c.width = size;
  c.height = size;
  const ctx = c.getContext('2d')!;

  ctx.fillStyle = '#f4f2ec';
  ctx.fillRect(0, 0, size, size);

  ctx.strokeStyle = '#0d0f18';
  ctx.lineWidth = 8;
  ctx.strokeRect(10, 10, 236, 236);

  // Crimson tribal slash marks on left cheek
  ctx.fillStyle = '#d42638';
  for (let i = 0; i < 3; i++) {
    ctx.beginPath();
    ctx.moveTo(28, 52 + i * 38);
    ctx.lineTo(94, 72 + i * 34);
    ctx.lineTo(86, 86 + i * 34);
    ctx.lineTo(24, 68 + i * 38);
    ctx.closePath();
    ctx.fill();
  }

  // Twin fierce angled black eye-slits with glowing cyan pupils
  ctx.fillStyle = '#0c0d14';
  ctx.beginPath();
  ctx.moveTo(46, 108);
  ctx.lineTo(110, 128);
  ctx.lineTo(96, 148);
  ctx.lineTo(42, 130);
  ctx.closePath();
  ctx.fill();

  ctx.beginPath();
  ctx.moveTo(210, 108);
  ctx.lineTo(146, 128);
  ctx.lineTo(160, 148);
  ctx.lineTo(214, 130);
  ctx.closePath();
  ctx.fill();

  ctx.fillStyle = '#38e4ff';
  ctx.fillRect(72, 124, 14, 10);
  ctx.fillRect(170, 124, 14, 10);

  // Grinning skeletal teeth bars along lower jaw
  ctx.strokeStyle = '#0c0d14';
  ctx.lineWidth = 6;
  ctx.strokeRect(54, 178, 148, 42);
  for (let x = 78; x < 200; x += 24) {
    ctx.beginPath();
    ctx.moveTo(x, 178);
    ctx.lineTo(x, 220);
    ctx.stroke();
  }

  return configureTex(c, 1, 1, true, anisotropy);
}

/**
 * Las Noches interior alabaster floor tile with glowing turquoise Reishi geometric inlays.
 */
function buildReishiTileTexture(anisotropy: number): THREE.CanvasTexture {
  const size = 256;
  const c = document.createElement('canvas');
  c.width = size;
  c.height = size;
  const ctx = c.getContext('2d')!;

  ctx.fillStyle = '#ebe8e0';
  ctx.fillRect(0, 0, size, size);

  ctx.strokeStyle = '#141828';
  ctx.lineWidth = 4;
  ctx.strokeRect(4, 4, 248, 248);

  // Subtle pale alabaster bevel frame
  ctx.strokeStyle = 'rgba(255, 255, 255, 0.78)';
  ctx.lineWidth = 2;
  ctx.strokeRect(8, 8, 240, 240);

  // Glowing cyan-teal geometric diamond inlay with fine core highlight
  ctx.strokeStyle = '#25bdd6';
  ctx.lineWidth = 6;
  ctx.beginPath();
  ctx.moveTo(128, 22);
  ctx.lineTo(234, 128);
  ctx.lineTo(128, 234);
  ctx.lineTo(22, 128);
  ctx.closePath();
  ctx.stroke();

  ctx.strokeStyle = '#8ef5ff';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(128, 26);
  ctx.lineTo(230, 128);
  ctx.lineTo(128, 230);
  ctx.lineTo(26, 128);
  ctx.closePath();
  ctx.stroke();

  ctx.strokeStyle = '#181d2e';
  ctx.lineWidth = 2.5;
  ctx.strokeRect(64, 64, 128, 128);

  return configureTex(c, 2, 2, true, anisotropy);
}

export function createHuecoMundoTextureBundle(anisotropy = 4): HuecoMundoTextureBundle {
  const alabaster = buildAlabasterPanelTextures(anisotropy);
  const sand = buildHuecoSandTextures(anisotropy);
  const espadaBannerMap = buildEspadaBannerTexture(anisotropy);
  const gargantaRiftMap = buildGargantaRiftTexture(anisotropy);
  const hollowMaskMap = buildHollowMaskTexture(anisotropy);
  const reishiTileMap = buildReishiTileTexture(anisotropy);

  const all: THREE.Texture[] = [
    alabaster.map,
    alabaster.bump,
    sand.map,
    sand.bump,
    espadaBannerMap,
    gargantaRiftMap,
    hollowMaskMap,
    reishiTileMap,
  ];

  return {
    alabasterPanelMap: alabaster.map,
    alabasterBump: alabaster.bump,
    huecoSandMap: sand.map,
    huecoSandBump: sand.bump,
    espadaBannerMap,
    gargantaRiftMap,
    hollowMaskMap,
    reishiTileMap,
    dispose: () => {
      for (const t of all) t.dispose();
    },
  };
}
