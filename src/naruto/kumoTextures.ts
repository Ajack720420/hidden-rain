import * as THREE from 'three';

export interface KumoTextureSet {
  steelHullColor: THREE.Texture;
  steelHullBump: THREE.Texture;
  terraceHullColor: THREE.Texture;
  windowGridColor: THREE.Texture;
  windowGridEmissive: THREE.Texture;
  alpineRockColor: THREE.Texture;
  alpineRockBump: THREE.Texture;
  ochrePanelColor: THREE.Texture;
  plazaStoneColor: THREE.Texture;
  canyonDirtColor: THREE.Texture;
  ceruleanCarpetColor: THREE.Texture;
  corrugatedRoofColor: THREE.Texture;
  raikageCrestColor: THREE.Texture;
  woodCrateColor: THREE.Texture;
  canvasOliveColor: THREE.Texture;
  signMarketColor: THREE.Texture;
  signNoodleColor: THREE.Texture;
  signWeaponColor: THREE.Texture;
  dispose: () => void;
}

function makeCanvas(w: number, h: number): { canvas: HTMLCanvasElement; ctx: CanvasRenderingContext2D } | null {
  if (typeof document === 'undefined') return null;
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d');
  if (!ctx) return null;
  return { canvas, ctx };
}

function fallbackTexture(hex: number, isColor: boolean): THREE.DataTexture {
  const c = new THREE.Color(hex);
  const data = new Uint8Array([
    Math.round(c.r * 255),
    Math.round(c.g * 255),
    Math.round(c.b * 255),
    255,
  ]);
  const tex = new THREE.DataTexture(data, 1, 1, THREE.RGBAFormat);
  tex.colorSpace = isColor ? THREE.SRGBColorSpace : THREE.NoColorSpace;
  tex.needsUpdate = true;
  return tex;
}

function finalizeTexture(
  canvas: HTMLCanvasElement,
  isColor: boolean,
  repeatX = 1,
  repeatY = 1,
  maxAniso = 4,
): THREE.CanvasTexture {
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = isColor ? THREE.SRGBColorSpace : THREE.NoColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(repeatX, repeatY);
  tex.anisotropy = Math.max(1, maxAniso);
  tex.needsUpdate = true;
  return tex;
}

/** Deterministic pseudo-random for consistent procedural textures */
function seededRand(seed: number): () => number {
  let s = seed >>> 0;
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 4294967296;
  };
}

function buildFlutedSteelTexture(
  baseHex: string,
  ribLightHex: string,
  seamDarkHex: string,
  maxAniso: number,
  isBump = false,
): THREE.Texture {
  const created = makeCanvas(512, 512);
  if (!created) return fallbackTexture(isBump ? 0x808080 : 0x5c83a6, !isBump);
  const { canvas, ctx } = created;
  const rand = seededRand(101);

  ctx.fillStyle = isBump ? '#808080' : baseHex;
  ctx.fillRect(0, 0, 512, 512);

  const ribs = 16;
  const ribW = 512 / ribs;
  for (let i = 0; i < ribs; i++) {
    const x = i * ribW;
    const grad = ctx.createLinearGradient(x, 0, x + ribW, 0);
    if (isBump) {
      grad.addColorStop(0, '#2a2a2a');
      grad.addColorStop(0.18, '#dcdcdc');
      grad.addColorStop(0.48, '#9c9c9c');
      grad.addColorStop(0.84, '#5a5a5a');
      grad.addColorStop(1, '#262626');
    } else {
      grad.addColorStop(0, seamDarkHex);
      grad.addColorStop(0.15, ribLightHex);
      grad.addColorStop(0.48, baseHex);
      grad.addColorStop(0.86, seamDarkHex);
      grad.addColorStop(1, '#192634');
    }
    ctx.fillStyle = grad;
    ctx.fillRect(x, 0, ribW, 512);

    // Crisp specular edge highlight along each flute crest
    ctx.fillStyle = isBump ? 'rgba(255,255,255,0.12)' : 'rgba(225,244,255,0.14)';
    ctx.fillRect(x + ribW * 0.2, 0, 2.5, 512);
  }

  // Horizontal armored plate courses with subtle vertical AO shadow + twin rivets
  for (let row = 0; row < 4; row++) {
    const y = row * 128;
    if (!isBump) {
      const courseShade = ctx.createLinearGradient(0, y, 0, y + 128);
      courseShade.addColorStop(0, 'rgba(16, 26, 38, 0.22)');
      courseShade.addColorStop(0.16, 'rgba(16, 26, 38, 0.0)');
      courseShade.addColorStop(0.85, 'rgba(16, 26, 38, 0.0)');
      courseShade.addColorStop(1, 'rgba(14, 22, 32, 0.18)');
      ctx.fillStyle = courseShade;
      ctx.fillRect(0, y, 512, 128);
    }

    ctx.fillStyle = isBump ? '#1a1a1a' : 'rgba(14, 24, 34, 0.82)';
    ctx.fillRect(0, y, 512, 5);
    ctx.fillStyle = isBump ? '#e2e2e2' : 'rgba(225, 242, 255, 0.28)';
    ctx.fillRect(0, y + 5, 512, 2);

    for (let i = 0; i < ribs; i++) {
      const bx = i * ribW + ribW * 0.5;
      ctx.fillStyle = isBump ? '#efefef' : 'rgba(20, 32, 44, 0.65)';
      ctx.beginPath();
      ctx.arc(bx - 4, y + 13, 2.1, 0, Math.PI * 2);
      ctx.arc(bx + 4, y + 13, 2.1, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  // Subtle brushed-steel weathering grain
  if (!isBump) {
    for (let i = 0; i < 420; i++) {
      const gx = rand() * 512;
      const gy = rand() * 512;
      ctx.fillStyle = rand() > 0.5 ? 'rgba(255,255,255,0.045)' : 'rgba(12,20,30,0.055)';
      ctx.fillRect(gx, gy, 2, 10);
    }
  }

  return finalizeTexture(canvas, !isBump, 2, 1, maxAniso);
}

function buildWindowGridTexture(maxAniso: number, emissiveMode = false): THREE.Texture {
  const created = makeCanvas(512, 256);
  if (!created) return fallbackTexture(emissiveMode ? 0xffd260 : 0x2f4d5e, true);
  const { canvas, ctx } = created;
  const rand = seededRand(202);

  // Outer golden-ochre structural frame (Image 6 & 7)
  ctx.fillStyle = emissiveMode ? '#000000' : '#d8ba46';
  ctx.fillRect(0, 0, 512, 256);

  // Top & bottom dark metallic molding lines
  ctx.fillStyle = emissiveMode ? '#000000' : '#263645';
  ctx.fillRect(0, 0, 512, 16);
  ctx.fillRect(0, 240, 512, 16);

  const cols = 12;
  const rows = 4;
  const padX = 6;
  const padY = 22;
  const cellW = (512 - padX * 2) / cols;
  const cellH = (256 - padY * 2) / rows;

  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      const x = padX + c * cellW + 4;
      const y = padY + r * cellH + 4;
      const w = cellW - 8;
      const h = cellH - 8;
      const roll = rand();
      const warmLit = roll > 0.66;
      const skyReflect = roll > 0.26 && !warmLit;

      if (emissiveMode) {
        ctx.fillStyle = warmLit ? '#ffe078' : skyReflect ? '#525f4d' : '#1c2420';
        ctx.fillRect(x, y, w, h);
      } else {
        const g = ctx.createLinearGradient(x, y, x, y + h);
        if (warmLit) {
          g.addColorStop(0, '#4f6d6a');
          g.addColorStop(0.5, '#c8b468');
          g.addColorStop(1, '#7a6e42');
        } else if (skyReflect) {
          g.addColorStop(0, '#2a4d63');
          g.addColorStop(0.45, '#4c7c96');
          g.addColorStop(1, '#203b4d');
        } else {
          g.addColorStop(0, '#162734');
          g.addColorStop(1, '#233c4d');
        }
        ctx.fillStyle = g;
        ctx.fillRect(x, y, w, h);

        // Crisp recessed shadow line along top of each pane
        ctx.fillStyle = 'rgba(12, 20, 28, 0.45)';
        ctx.fillRect(x, y, w, 4);

        // Diagonal anime glass reflection glint
        ctx.fillStyle = 'rgba(232, 248, 255, 0.32)';
        ctx.beginPath();
        ctx.moveTo(x + 2, y + h * 0.72);
        ctx.lineTo(x + w * 0.62, y + 2);
        ctx.lineTo(x + w * 0.84, y + 2);
        ctx.lineTo(x + 2, y + h * 0.92);
        ctx.closePath();
        ctx.fill();
      }
    }
  }

  return finalizeTexture(canvas, true, 3, 1, maxAniso);
}

function buildAlpineRockTexture(maxAniso: number, isBump = false): THREE.Texture {
  const created = makeCanvas(512, 512);
  if (!created) return fallbackTexture(isBump ? 0x808080 : 0xa68352, !isBump);
  const { canvas, ctx } = created;
  const rand = seededRand(303);

  // Base warm sunlit golden-ochre alpine cliff stone (Images 2, 4, 6)
  ctx.fillStyle = isBump ? '#828282' : '#ab8756';
  ctx.fillRect(0, 0, 512, 512);

  // Bold faceted anime cel-painted limestone rock blocks
  for (let i = 0; i < 82; i++) {
    const x = rand() * 512;
    const y = rand() * 512;
    const w = 32 + rand() * 88;
    const h = 44 + rand() * 135;
    const shade = rand();
    if (isBump) {
      ctx.fillStyle = shade > 0.5 ? 'rgba(225,225,225,0.42)' : 'rgba(36,36,36,0.44)';
    } else if (shade > 0.68) {
      ctx.fillStyle = 'rgba(220, 188, 138, 0.68)'; // sunlit golden ochre facet
    } else if (shade > 0.34) {
      ctx.fillStyle = 'rgba(138, 104, 62, 0.66)'; // warm mid-cliff crag
    } else {
      ctx.fillStyle = 'rgba(72, 52, 32, 0.72)'; // deep anime shadow fissure
    }
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.lineTo(x + w * 0.62, y + h * 0.1);
    ctx.lineTo(x + w, y + h * 0.78);
    ctx.lineTo(x + w * 0.18, y + h);
    ctx.closePath();
    ctx.fill();
  }

  // Clinging dark alpine moss & cliff scrub ledges (matching Image 2!)
  if (!isBump) {
    for (let i = 0; i < 20; i++) {
      const mx = rand() * 512;
      const my = rand() * 512;
      const mw = 18 + rand() * 38;
      const mh = 10 + rand() * 20;
      ctx.fillStyle = rand() > 0.45 ? 'rgba(56, 86, 52, 0.72)' : 'rgba(38, 62, 38, 0.68)';
      ctx.beginPath();
      ctx.ellipse(mx, my, mw * 0.5, mh * 0.5, (rand() - 0.5) * 0.4, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  // Crisp vertical anime cliff fracture & strata crevice lines (Image 2 & 6 signature style!)
  ctx.strokeStyle = isBump ? '#181818' : 'rgba(46, 33, 19, 0.82)';
  for (let i = 0; i < 42; i++) {
    ctx.lineWidth = 1.8 + rand() * 2.8;
    let cx = rand() * 512;
    let cy = rand() * 110;
    ctx.beginPath();
    ctx.moveTo(cx, cy);
    for (let s = 0; s < 6; s++) {
      cx += (rand() - 0.5) * 26;
      cy += 52 + rand() * 42;
      ctx.lineTo(cx, cy);
    }
    ctx.stroke();
  }

  return finalizeTexture(canvas, !isBump, 2, 2, maxAniso);
}

/**
 * Iconic Kumogakure ochre-gold wall panels framed by bold steel-blue H-beams (Image 1!)
 */
function buildOchrePanelTexture(maxAniso: number): THREE.Texture {
  const created = makeCanvas(512, 512);
  if (!created) return fallbackTexture(0xb79f4e, true);
  const { canvas, ctx } = created;
  const rand = seededRand(404);

  // Warm ochre plaster fill
  const bg = ctx.createLinearGradient(0, 0, 0, 512);
  bg.addColorStop(0, '#c3aa54');
  bg.addColorStop(0.5, '#b29743');
  bg.addColorStop(1, '#997f36');
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, 512, 512);

  // Subtle weathered plaster marks & chips (matching Image 1 wall!)
  for (let i = 0; i < 90; i++) {
    const x = rand() * 512;
    const y = rand() * 512;
    const r = 2 + rand() * 6;
    ctx.fillStyle = rand() > 0.5 ? 'rgba(235,220,165,0.22)' : 'rgba(92,74,28,0.22)';
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.fill();
  }

  // Bold vertical & horizontal steel-blue H-beams
  const beamBlue = '#3c617a';
  const beamHi = '#638ca8';
  const beamDark = '#233a4a';

  // Vertical columns at 0, 256, 512
  for (const bx of [0, 240, 480]) {
    ctx.fillStyle = beamBlue;
    ctx.fillRect(bx, 0, 32, 512);
    ctx.fillStyle = beamHi;
    ctx.fillRect(bx + 4, 0, 6, 512);
    ctx.fillStyle = beamDark;
    ctx.fillRect(bx + 26, 0, 6, 512);
  }
  // Horizontal mid-rail & top/bottom beams + bolted corner gusset plates
  for (const by of [0, 248, 484]) {
    ctx.fillStyle = beamBlue;
    ctx.fillRect(0, by, 512, 28);
    ctx.fillStyle = beamHi;
    ctx.fillRect(0, by + 3, 512, 5);
    ctx.fillStyle = beamDark;
    ctx.fillRect(0, by + 22, 512, 6);
    // Subtle downward rain shadow beneath horizontal steel beams
    const under = ctx.createLinearGradient(0, by + 28, 0, by + 54);
    under.addColorStop(0, 'rgba(62, 48, 16, 0.28)');
    under.addColorStop(1, 'rgba(62, 48, 16, 0)');
    ctx.fillStyle = under;
    ctx.fillRect(0, by + 28, 512, 26);
  }

  // Industrial corner rivets at H-beam intersections
  ctx.fillStyle = '#182834';
  for (const bx of [16, 256, 496]) {
    for (const by of [14, 262, 496]) {
      ctx.beginPath();
      ctx.arc(bx - 7, by, 2.8, 0, Math.PI * 2);
      ctx.arc(bx + 7, by, 2.8, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  return finalizeTexture(canvas, true, 1, 1, maxAniso);
}

/**
 * Crisp calligraphic Raikage Crest Medallion (Image 5!):
 * Cobalt-blue rounded shield housing a white circular seal with bold black kanji '雷' (Lightning).
 * Drawn with exact vector brush strokes so it renders 100% faithfully on every OS without CJK font reliance!
 */
function buildRaikageCrestTexture(maxAniso: number): THREE.Texture {
  const created = makeCanvas(512, 512);
  if (!created) return fallbackTexture(0xf2f4f7, true);
  const { canvas, ctx } = created;

  // Cobalt-blue outer shield background
  ctx.fillStyle = '#386ea4';
  ctx.fillRect(0, 0, 512, 512);

  // Subtle metallic bevel ring
  ctx.strokeStyle = '#224569';
  ctx.lineWidth = 14;
  ctx.beginPath();
  ctx.arc(256, 256, 232, 0, Math.PI * 2);
  ctx.stroke();

  // Crisp white circular medallion face
  const grad = ctx.createRadialGradient(236, 224, 24, 256, 256, 212);
  grad.addColorStop(0, '#ffffff');
  grad.addColorStop(0.85, '#f0f3f7');
  grad.addColorStop(1, '#d8e0ea');
  ctx.fillStyle = grad;
  ctx.beginPath();
  ctx.arc(256, 256, 210, 0, Math.PI * 2);
  ctx.fill();

  // Dark sumi outline around white disc
  ctx.strokeStyle = '#18222c';
  ctx.lineWidth = 10;
  ctx.beginPath();
  ctx.arc(256, 256, 210, 0, Math.PI * 2);
  ctx.stroke();

  // Vector-drawn bold Japanese kanji '雷' (Kaminari / Lightning):
  // Top radical 雨 (rain): horizontal bar, wide roof eaves with center spine, 4 rain drops
  // Bottom radical 田 (field): bold square box with internal cross
  ctx.fillStyle = '#161a20';
  ctx.strokeStyle = '#161a20';
  ctx.lineCap = 'square';
  ctx.lineJoin = 'miter';

  // 1. Top horizontal bar of 雨
  ctx.fillRect(148, 108, 216, 22);
  // 2. Central vertical stem of 雨
  ctx.fillRect(244, 122, 24, 134);
  // 3. Lower wide roof crossbar of 雨
  ctx.fillRect(114, 158, 284, 22);
  // 4. Left & right vertical roof eaves of 雨
  ctx.fillRect(114, 158, 22, 92);
  ctx.fillRect(376, 158, 22, 92);
  // 5. Four bold diagonal raindrop strokes inside 雨
  const drops: Array<[number, number]> = [
    [160, 194],
    [160, 228],
    [304, 194],
    [304, 228],
  ];
  for (const [dx, dy] of drops) {
    ctx.fillRect(dx, dy, 48, 18);
  }

  // 6. Bottom radical 田 (field): thick outer rectangle
  ctx.lineWidth = 24;
  ctx.strokeRect(156, 278, 200, 124);
  // 7. Inner cross of 田
  ctx.fillRect(245, 278, 22, 124);
  ctx.fillRect(156, 330, 200, 22);

  const tex = finalizeTexture(canvas, true, 1, 1, maxAniso);
  tex.wrapS = THREE.ClampToEdgeWrapping;
  tex.wrapT = THREE.ClampToEdgeWrapping;
  return tex;
}

function buildPlazaStoneTexture(maxAniso: number): THREE.Texture {
  const created = makeCanvas(512, 512);
  if (!created) return fallbackTexture(0xc2a988, true);
  const { canvas, ctx } = created;
  const rand = seededRand(505);

  ctx.fillStyle = '#c4ab89';
  ctx.fillRect(0, 0, 512, 512);

  const tiles = 8;
  const s = 512 / tiles;
  for (let r = 0; r < tiles; r++) {
    for (let c = 0; c < tiles; c++) {
      const tint = (rand() - 0.5) * 18;
      ctx.fillStyle = `rgb(${Math.round(196 + tint)}, ${Math.round(171 + tint)}, ${Math.round(137 + tint)})`;
      ctx.fillRect(c * s + 2, r * s + 2, s - 4, s - 4);
    }
  }
  ctx.strokeStyle = 'rgba(72, 58, 42, 0.35)';
  ctx.lineWidth = 2;
  for (let i = 0; i <= tiles; i++) {
    ctx.beginPath();
    ctx.moveTo(i * s, 0);
    ctx.lineTo(i * s, 512);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(0, i * s);
    ctx.lineTo(512, i * s);
    ctx.stroke();
  }

  return finalizeTexture(canvas, true, 2, 2, maxAniso);
}

function buildCanyonDirtTexture(maxAniso: number): THREE.Texture {
  const created = makeCanvas(512, 512);
  if (!created) return fallbackTexture(0xb79465, true);
  const { canvas, ctx } = created;
  const rand = seededRand(606);

  ctx.fillStyle = '#b99768';
  ctx.fillRect(0, 0, 512, 512);

  for (let i = 0; i < 400; i++) {
    const x = rand() * 512;
    const y = rand() * 512;
    const r = 3 + rand() * 14;
    ctx.fillStyle = rand() > 0.5 ? 'rgba(214, 184, 138, 0.25)' : 'rgba(130, 99, 60, 0.22)';
    ctx.beginPath();
    ctx.ellipse(x, y, r, r * 0.6, rand() * Math.PI, 0, Math.PI * 2);
    ctx.fill();
  }

  return finalizeTexture(canvas, true, 2, 2, maxAniso);
}

function buildCeruleanCarpetTexture(maxAniso: number): THREE.Texture {
  const created = makeCanvas(256, 256);
  if (!created) return fallbackTexture(0x4f91ab, true);
  const { canvas, ctx } = created;
  const rand = seededRand(707);

  ctx.fillStyle = '#4e91ac';
  ctx.fillRect(0, 0, 256, 256);

  for (let i = 0; i < 1800; i++) {
    const x = rand() * 256;
    const y = rand() * 256;
    ctx.fillStyle = rand() > 0.5 ? 'rgba(138, 206, 230, 0.22)' : 'rgba(35, 82, 102, 0.2)';
    ctx.fillRect(x, y, 2, 2);
  }

  return finalizeTexture(canvas, true, 3, 3, maxAniso);
}

function buildCorrugatedRoofTexture(maxAniso: number): THREE.Texture {
  const created = makeCanvas(512, 512);
  if (!created) return fallbackTexture(0x3e7394, true);
  const { canvas, ctx } = created;

  const stripes = 20;
  const sw = 512 / stripes;
  for (let i = 0; i < stripes; i++) {
    const x = i * sw;
    const g = ctx.createLinearGradient(x, 0, x + sw, 0);
    g.addColorStop(0, '#1d3c52');
    g.addColorStop(0.24, '#639fc2');
    g.addColorStop(0.42, '#43799b');
    g.addColorStop(0.78, '#2d5773');
    g.addColorStop(1, '#162f42');
    ctx.fillStyle = g;
    ctx.fillRect(x, 0, sw, 512);

    // Crisp metallic crest glint
    ctx.fillStyle = 'rgba(218, 242, 255, 0.22)';
    ctx.fillRect(x + sw * 0.22, 0, 2.2, 512);
  }

  // Horizontal overlapping metal sheet lap seams with subtle shadow lip
  for (const sy of [128, 256, 384]) {
    ctx.fillStyle = 'rgba(14, 28, 40, 0.55)';
    ctx.fillRect(0, sy, 512, 4);
    ctx.fillStyle = 'rgba(210, 238, 255, 0.24)';
    ctx.fillRect(0, sy + 4, 512, 2);
  }
  return finalizeTexture(canvas, true, 2, 1, maxAniso);
}

function buildWoodCrateTexture(maxAniso: number): THREE.Texture {
  const created = makeCanvas(256, 256);
  if (!created) return fallbackTexture(0x8e7448, true);
  const { canvas, ctx } = created;

  ctx.fillStyle = '#92794d';
  ctx.fillRect(0, 0, 256, 256);

  // Horizontal planks
  ctx.strokeStyle = '#4d3d22';
  ctx.lineWidth = 3;
  for (let y = 32; y < 256; y += 32) {
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(256, y);
    ctx.stroke();
  }

  // Outer perimeter frame & diagonal brace (Image 4 wooden supply crates)
  ctx.strokeStyle = '#755f39';
  ctx.lineWidth = 26;
  ctx.strokeRect(13, 13, 230, 230);
  ctx.beginPath();
  ctx.moveTo(22, 22);
  ctx.lineTo(234, 234);
  ctx.stroke();

  ctx.strokeStyle = '#3b2e19';
  ctx.lineWidth = 4;
  ctx.strokeRect(2, 2, 252, 252);
  ctx.strokeRect(26, 26, 204, 204);

  return finalizeTexture(canvas, true, 1, 1, maxAniso);
}

function buildCanvasTentTexture(maxAniso: number): THREE.Texture {
  const created = makeCanvas(256, 256);
  if (!created) return fallbackTexture(0x87825a, true);
  const { canvas, ctx } = created;

  ctx.fillStyle = '#8b855c';
  ctx.fillRect(0, 0, 256, 256);
  // Subtle fabric fold seams
  ctx.fillStyle = 'rgba(42, 40, 24, 0.16)';
  ctx.fillRect(62, 0, 4, 256);
  ctx.fillRect(190, 0, 4, 256);
  ctx.fillStyle = 'rgba(255, 252, 230, 0.12)';
  ctx.fillRect(66, 0, 4, 256);
  ctx.fillRect(194, 0, 4, 256);

  return finalizeTexture(canvas, true, 1, 1, maxAniso);
}

/**
 * Vector-drawn Kumogakure commercial signboards (zero OS font dependency!)
 * 'market': Cobalt banner with stylized Cloud (雲) seal + golden cloud-scroll wings
 * 'noodle': Cobalt banner with bold Lightning (雷) seal + ramen bowl & steam curls
 * 'weapon': Deep navy banner with crossed shinobi kunai + Kumogakure lightning diamond
 */
function buildCommercialSignTexture(
  kind: 'market' | 'noodle' | 'weapon',
  maxAniso: number,
): THREE.Texture {
  const created = makeCanvas(512, 256);
  if (!created) return fallbackTexture(0x2f6499, true);
  const { canvas, ctx } = created;

  // Gold outer border + rich cobalt/navy backdrop
  ctx.fillStyle = '#dab826';
  ctx.fillRect(0, 0, 512, 256);
  ctx.fillStyle = kind === 'weapon' ? '#1f3b58' : '#2f659c';
  ctx.fillRect(14, 14, 484, 228);

  // Inner thin gold pinstripe
  ctx.strokeStyle = '#f2d96b';
  ctx.lineWidth = 4;
  ctx.strokeRect(24, 24, 464, 208);

  // Corner brass rivets
  ctx.fillStyle = '#f5dd73';
  for (const [rx, ry] of [
    [36, 36],
    [476, 36],
    [36, 220],
    [476, 220],
  ]) {
    ctx.beginPath();
    ctx.arc(rx, ry, 5, 0, Math.PI * 2);
    ctx.fill();
  }

  // Center white circular seal disc
  ctx.fillStyle = '#f8fafc';
  ctx.beginPath();
  ctx.arc(256, 128, 76, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#162230';
  ctx.lineWidth = 6;
  ctx.stroke();

  if (kind === 'market') {
    // Stylized bold kanji '雲' (Cloud) inside white medallion
    ctx.fillStyle = '#161b22';
    ctx.fillRect(216, 76, 80, 11); // top rain bar
    ctx.fillRect(251, 82, 10, 44); // center stem
    ctx.fillRect(202, 98, 108, 10); // roof bar
    ctx.fillRect(202, 98, 10, 32); // left eave
    ctx.fillRect(300, 98, 10, 32); // right eave
    ctx.fillRect(220, 114, 20, 8);
    ctx.fillRect(272, 114, 20, 8);
    // Lower 云 cloud curl strokes
    ctx.fillRect(216, 138, 80, 10);
    ctx.fillRect(200, 156, 112, 11);
    ctx.beginPath();
    ctx.moveTo(246, 164);
    ctx.lineTo(224, 184);
    ctx.lineTo(286, 180);
    ctx.lineWidth = 10;
    ctx.strokeStyle = '#161b22';
    ctx.stroke();

    // Flanking Kumogakure stylized spiral clouds in gold
    for (const sx of [-1, 1]) {
      const cx = 256 + sx * 150;
      ctx.strokeStyle = '#f2d96b';
      ctx.lineWidth = 8;
      ctx.beginPath();
      ctx.arc(cx - 24, 132, 20, Math.PI * 0.5, Math.PI * 1.9);
      ctx.arc(cx + 8, 122, 24, Math.PI, Math.PI * 2.1);
      ctx.stroke();
      ctx.fillStyle = '#f2d96b';
      ctx.fillRect(cx - 46, 150, 92, 7);
    }
  } else if (kind === 'noodle') {
    // Bold kanji '雷' (Lightning) inside center white disc
    ctx.fillStyle = '#161b22';
    ctx.fillRect(216, 74, 80, 11);
    ctx.fillRect(251, 82, 10, 46);
    ctx.fillRect(204, 96, 104, 10);
    ctx.fillRect(204, 96, 10, 32);
    ctx.fillRect(298, 96, 10, 32);
    ctx.fillRect(222, 112, 18, 8);
    ctx.fillRect(272, 112, 18, 8);
    ctx.strokeStyle = '#161b22';
    ctx.lineWidth = 10;
    ctx.strokeRect(220, 138, 72, 44);
    ctx.fillRect(251, 138, 10, 44);
    ctx.fillRect(220, 156, 72, 9);

    // Flanking golden steaming ramen bowl & wave scroll icons
    for (const sx of [-1, 1]) {
      const cx = 256 + sx * 152;
      ctx.fillStyle = '#f2d96b';
      ctx.beginPath();
      ctx.arc(cx, 136, 36, 0, Math.PI);
      ctx.closePath();
      ctx.fill();
      ctx.fillRect(cx - 20, 170, 40, 9);
      // 3 rising steam waves
      ctx.strokeStyle = '#fff3b8';
      ctx.lineWidth = 5;
      for (const ox of [-16, 0, 16]) {
        ctx.beginPath();
        ctx.moveTo(cx + ox, 124);
        ctx.quadraticCurveTo(cx + ox - 8, 108, cx + ox, 92);
        ctx.stroke();
      }
    }
  } else {
    // Weapon Outfitter: Crossed kunai emblem inside medallion + flanking golden shuriken stars
    ctx.strokeStyle = '#161b22';
    ctx.fillStyle = '#161b22';
    for (const rot of [-0.72, 0.72]) {
      ctx.save();
      ctx.translate(256, 128);
      ctx.rotate(rot);
      // Kunai diamond blade
      ctx.beginPath();
      ctx.moveTo(0, -56);
      ctx.lineTo(15, -16);
      ctx.lineTo(0, 6);
      ctx.lineTo(-15, -16);
      ctx.closePath();
      ctx.fill();
      // Handle & pommel ring
      ctx.fillRect(-4, 6, 8, 34);
      ctx.lineWidth = 6;
      ctx.beginPath();
      ctx.arc(0, 46, 9, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();
    }

    // Flanking 4-point golden shuriken icons
    for (const sx of [-1, 1]) {
      const cx = 256 + sx * 152;
      ctx.fillStyle = '#f2d96b';
      ctx.beginPath();
      for (let i = 0; i < 8; i++) {
        const ang = (i * Math.PI) / 4;
        const r = i % 2 === 0 ? 34 : 11;
        const px = cx + Math.cos(ang) * r;
        const py = 128 + Math.sin(ang) * r;
        if (i === 0) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
      }
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = '#1f3b58';
      ctx.beginPath();
      ctx.arc(cx, 128, 7, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  const tex = finalizeTexture(canvas, true, 1, 1, maxAniso);
  tex.wrapS = THREE.ClampToEdgeWrapping;
  tex.wrapT = THREE.ClampToEdgeWrapping;
  return tex;
}

export function createKumoTextureSet(maxAniso = 4): KumoTextureSet {
  const steelHullColor = buildFlutedSteelTexture('#4d789f', '#80aad0', '#2b4761', maxAniso, false);
  const steelHullBump = buildFlutedSteelTexture('#808080', '#d0d0d0', '#383838', maxAniso, true);
  const terraceHullColor = buildFlutedSteelTexture('#55654c', '#748567', '#35402f', maxAniso, false);
  const windowGridColor = buildWindowGridTexture(maxAniso, false);
  const windowGridEmissive = buildWindowGridTexture(maxAniso, true);
  const alpineRockColor = buildAlpineRockTexture(maxAniso, false);
  const alpineRockBump = buildAlpineRockTexture(maxAniso, true);
  const ochrePanelColor = buildOchrePanelTexture(maxAniso);
  const plazaStoneColor = buildPlazaStoneTexture(maxAniso);
  const canyonDirtColor = buildCanyonDirtTexture(maxAniso);
  const ceruleanCarpetColor = buildCeruleanCarpetTexture(maxAniso);
  const corrugatedRoofColor = buildCorrugatedRoofTexture(maxAniso);
  const raikageCrestColor = buildRaikageCrestTexture(maxAniso);
  const woodCrateColor = buildWoodCrateTexture(maxAniso);
  const canvasOliveColor = buildCanvasTentTexture(maxAniso);
  const signMarketColor = buildCommercialSignTexture('market', maxAniso);
  const signNoodleColor = buildCommercialSignTexture('noodle', maxAniso);
  const signWeaponColor = buildCommercialSignTexture('weapon', maxAniso);

  const all: THREE.Texture[] = [
    steelHullColor,
    steelHullBump,
    terraceHullColor,
    windowGridColor,
    windowGridEmissive,
    alpineRockColor,
    alpineRockBump,
    ochrePanelColor,
    plazaStoneColor,
    canyonDirtColor,
    ceruleanCarpetColor,
    corrugatedRoofColor,
    raikageCrestColor,
    woodCrateColor,
    canvasOliveColor,
    signMarketColor,
    signNoodleColor,
    signWeaponColor,
  ];

  return {
    steelHullColor,
    steelHullBump,
    terraceHullColor,
    windowGridColor,
    windowGridEmissive,
    alpineRockColor,
    alpineRockBump,
    ochrePanelColor,
    plazaStoneColor,
    canyonDirtColor,
    ceruleanCarpetColor,
    corrugatedRoofColor,
    raikageCrestColor,
    woodCrateColor,
    canvasOliveColor,
    signMarketColor,
    signNoodleColor,
    signWeaponColor,
    dispose: () => {
      for (const tex of all) tex.dispose();
    },
  };
}
