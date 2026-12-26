import * as THREE from 'three';

export interface InteriorTextureBundle {
  tatamiMap: THREE.CanvasTexture;
  tatamiBump: THREE.CanvasTexture;
  hinokiFloorMap: THREE.CanvasTexture;
  hinokiFloorBump: THREE.CanvasTexture;
  fusumaArtMap: THREE.CanvasTexture;
  kakejikuScrollMap: THREE.CanvasTexture;
  labConsoleMap: THREE.CanvasTexture;
  labTileMap: THREE.CanvasTexture;
  labTileBump: THREE.CanvasTexture;
  schoolGreenTileMap: THREE.CanvasTexture;
  schoolGreenTileBump: THREE.CanvasTexture;
  schoolRooftopMap: THREE.CanvasTexture;
  schoolRooftopBump: THREE.CanvasTexture;
  schoolChalkboardMap: THREE.CanvasTexture;
  schoolBulletinMap: THREE.CanvasTexture;
  schoolSign13Map: THREE.CanvasTexture;
  schoolEyeChartMap: THREE.CanvasTexture;
  schoolGymCourtMap: THREE.CanvasTexture;
  schoolGymCourtBump: THREE.CanvasTexture;
  dispose: () => void;
}

function makeCanvas(w = 512, h = 512): { canvas: HTMLCanvasElement; ctx: CanvasRenderingContext2D } {
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  return { canvas, ctx: canvas.getContext('2d')! };
}

function finishTex(
  canvas: HTMLCanvasElement,
  anisotropy: number,
  isColor: boolean,
  repeatX = 1,
  repeatY = 1,
): THREE.CanvasTexture {
  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(repeatX, repeatY);
  tex.anisotropy = anisotropy;
  tex.colorSpace = isColor ? THREE.SRGBColorSpace : THREE.NoColorSpace;
  tex.needsUpdate = true;
  return tex;
}

function seededRand(seed: number): () => number {
  let s = seed >>> 0;
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 4294967296;
  };
}

/**
 * Authentic woven Japanese Igusa Tatami mat grid (traditional 2:1 layout with dark indigo/forest
 * brocade Heri cloth borders, subtle inner sun-aged tonal warmth, and fine tactile reed bump).
 */
function buildTatamiTextures(anisotropy: number): {
  map: THREE.CanvasTexture;
  bump: THREE.CanvasTexture;
} {
  const { canvas: c, ctx: g } = makeCanvas(512, 512);
  const { canvas: bc, ctx: bg } = makeCanvas(512, 512);
  const rand = seededRand(4101);

  g.fillStyle = '#d3ca98';
  g.fillRect(0, 0, 512, 512);
  bg.fillStyle = '#808080';
  bg.fillRect(0, 0, 512, 512);

  // Classic 2x1 Tatami mat tiles arranged in authentic staggered Chidori-shiki orientation
  const mats: Array<{ x: number; y: number; w: number; h: number; verticalWeave: boolean; tint: number }> = [
    { x: 0, y: 0, w: 256, h: 128, verticalWeave: false, tint: 0 },
    { x: 0, y: 128, w: 256, h: 128, verticalWeave: false, tint: -5 },
    { x: 256, y: 0, w: 128, h: 256, verticalWeave: true, tint: 4 },
    { x: 384, y: 0, w: 128, h: 256, verticalWeave: true, tint: -3 },
    { x: 0, y: 256, w: 128, h: 256, verticalWeave: true, tint: 3 },
    { x: 128, y: 256, w: 128, h: 256, verticalWeave: true, tint: -4 },
    { x: 256, y: 256, w: 256, h: 128, verticalWeave: false, tint: 5 },
    { x: 256, y: 384, w: 256, h: 128, verticalWeave: false, tint: -2 },
  ];

  for (const m of mats) {
    // Base woven rush tone with subtle center warmth
    const baseR = 207 + m.tint;
    const baseG = 199 + m.tint;
    const baseB = 148 + m.tint;
    g.fillStyle = `rgb(${baseR},${baseG},${baseB})`;
    g.fillRect(m.x, m.y, m.w, m.h);

    // Subtle soft edge shading inside each mat to convey woven cushion bevel
    const edgeGrad = m.verticalWeave
      ? g.createLinearGradient(m.x, m.y, m.x + m.w, m.y)
      : g.createLinearGradient(m.x, m.y, m.x, m.y + m.h);
    edgeGrad.addColorStop(0, 'rgba(92,84,54,0.16)');
    edgeGrad.addColorStop(0.12, 'rgba(255,250,224,0.06)');
    edgeGrad.addColorStop(0.5, 'rgba(255,248,214,0.1)');
    edgeGrad.addColorStop(0.88, 'rgba(255,250,224,0.06)');
    edgeGrad.addColorStop(1, 'rgba(92,84,54,0.16)');
    g.fillStyle = edgeGrad;
    g.fillRect(m.x, m.y, m.w, m.h);

    // Fine Igusa straw reed weave lines + bump ridges
    if (m.verticalWeave) {
      for (let x = m.x + 2; x < m.x + m.w - 2; x += 2) {
        const delta = Math.round((rand() - 0.5) * 16);
        g.fillStyle = `rgb(${baseR + delta},${baseG + delta},${baseB + delta - 4})`;
        g.fillRect(x, m.y + 4, 1, m.h - 8);
        bg.fillStyle = x % 4 === 0 ? '#a8a8a8' : '#666666';
        bg.fillRect(x, m.y + 4, 1, m.h - 8);
      }
      // Subtle transverse cotton weft threads
      g.fillStyle = 'rgba(116,108,74,0.11)';
      for (let y = m.y + 12; y < m.y + m.h - 12; y += 16) {
        g.fillRect(m.x + 6, y, m.w - 12, 1);
      }
    } else {
      for (let y = m.y + 2; y < m.y + m.h - 2; y += 2) {
        const delta = Math.round((rand() - 0.5) * 16);
        g.fillStyle = `rgb(${baseR + delta},${baseG + delta},${baseB + delta - 4})`;
        g.fillRect(m.x + 4, y, m.w - 8, 1);
        bg.fillStyle = y % 4 === 0 ? '#a8a8a8' : '#666666';
        bg.fillRect(m.x + 4, y, m.w - 8, 1);
      }
      g.fillStyle = 'rgba(116,108,74,0.11)';
      for (let x = m.x + 12; x < m.x + m.w - 12; x += 16) {
        g.fillRect(x, m.y + 6, 1, m.h - 12);
      }
    }

    // Authentic Seireitei deep indigo-slate brocade Heri fabric border along long edges
    const heriW = 10;
    g.fillStyle = '#202b36';
    if (m.verticalWeave) {
      g.fillRect(m.x, m.y, heriW, m.h);
      g.fillRect(m.x + m.w - heriW, m.y, heriW, m.h);
      // Woven gold-ochre Hishi diamond brocade ticks along Heri border
      g.fillStyle = 'rgba(218, 186, 108, 0.42)';
      for (let y = m.y + 6; y < m.y + m.h - 4; y += 10) {
        g.fillRect(m.x + 3, y, 4, 4);
        g.fillRect(m.x + m.w - 7, y, 4, 4);
      }
      // Subtle dark inner trim line on Heri
      g.fillStyle = 'rgba(14,18,26,0.45)';
      g.fillRect(m.x + heriW, m.y, 1, m.h);
      g.fillRect(m.x + m.w - heriW - 1, m.y, 1, m.h);
    } else {
      g.fillRect(m.x, m.y, m.w, heriW);
      g.fillRect(m.x, m.y + m.h - heriW, m.w, heriW);
      g.fillStyle = 'rgba(218, 186, 108, 0.42)';
      for (let x = m.x + 6; x < m.x + m.w - 4; x += 10) {
        g.fillRect(x, m.y + 3, 4, 4);
        g.fillRect(x, m.y + m.h - 7, 4, 4);
      }
      g.fillStyle = 'rgba(14,18,26,0.45)';
      g.fillRect(m.x, m.y + heriW, m.w, 1);
      g.fillRect(m.x, m.y + m.h - heriW - 1, m.w, 1);
    }

    // Crisp manga ink seam outline around each mat + recessed seam in bump map
    g.strokeStyle = '#151922';
    g.lineWidth = 2.5;
    g.strokeRect(m.x + 1, m.y + 1, m.w - 2, m.h - 2);
    bg.strokeStyle = '#222222';
    bg.lineWidth = 4;
    bg.strokeRect(m.x + 1, m.y + 1, m.w - 2, m.h - 2);
  }

  return {
    map: finishTex(c, anisotropy, true, 1.5, 1.5),
    bump: finishTex(bc, anisotropy, false, 1.5, 1.5),
  };
}

/**
 * Polished warm Japanese Hinoki cypress / honey oak corridor & dojo floorboards
 * with subtle wood knots, chamfered plank bevel highlights, and rich staggered joints.
 */
function buildHinokiFloorTextures(anisotropy: number): {
  map: THREE.CanvasTexture;
  bump: THREE.CanvasTexture;
} {
  const { canvas: c, ctx: g } = makeCanvas(512, 512);
  const { canvas: bc, ctx: bg } = makeCanvas(512, 512);
  const rand = seededRand(4202);

  g.fillStyle = '#cc9863';
  g.fillRect(0, 0, 512, 512);
  bg.fillStyle = '#808080';
  bg.fillRect(0, 0, 512, 512);

  const plankCount = 8;
  const plankH = 512 / plankCount;

  for (let i = 0; i < plankCount; i++) {
    const y0 = i * plankH;
    const tone = Math.round((rand() - 0.5) * 20);
    g.fillStyle = `rgb(${204 + tone}, ${152 + Math.round(tone * 0.82)}, ${100 + Math.round(tone * 0.65)})`;
    g.fillRect(0, y0, 512, plankH);

    // Subtle longitudinal specular wood sheen variation across plank width
    const sheen = g.createLinearGradient(0, y0, 0, y0 + plankH);
    sheen.addColorStop(0, 'rgba(255,236,204,0.16)');
    sheen.addColorStop(0.15, 'rgba(255,255,255,0.0)');
    sheen.addColorStop(0.85, 'rgba(72,44,22,0.04)');
    sheen.addColorStop(1, 'rgba(54,32,16,0.16)');
    g.fillStyle = sheen;
    g.fillRect(0, y0, 512, plankH);

    // Flowing cedar grain lines
    for (let s = 0; s < 16; s++) {
      const sy = y0 + 3 + rand() * (plankH - 6);
      g.strokeStyle = rand() > 0.5 ? 'rgba(92, 56, 30, 0.22)' : 'rgba(246, 218, 174, 0.19)';
      g.lineWidth = 1 + rand() * 1.4;
      g.beginPath();
      g.moveTo(0, sy);
      g.bezierCurveTo(
        170,
        sy + (rand() - 0.5) * 6,
        340,
        sy + (rand() - 0.5) * 6,
        512,
        sy,
      );
      g.stroke();

      bg.strokeStyle = rand() > 0.5 ? '#9c9c9c' : '#646464';
      bg.lineWidth = 1;
      bg.beginPath();
      bg.moveTo(0, sy);
      bg.lineTo(512, sy);
      bg.stroke();
    }

    // Occasional delicate hinoki knot ring
    if (i % 2 === 0) {
      const kx = 80 + rand() * 350;
      const ky = y0 + 16 + rand() * (plankH - 32);
      g.strokeStyle = 'rgba(84, 50, 26, 0.28)';
      g.lineWidth = 1.6;
      g.beginPath();
      g.ellipse(kx, ky, 14, 5, 0.08, 0, Math.PI * 2);
      g.stroke();
      g.fillStyle = 'rgba(78, 46, 24, 0.26)';
      g.beginPath();
      g.ellipse(kx, ky, 5, 2.2, 0.08, 0, Math.PI * 2);
      g.fill();
    }

    // Staggered vertical plank butt-joint + tiny wooden peg dowels
    const jointX = ((i * 179 + 96) % 420) + 46;
    g.strokeStyle = '#362216';
    g.lineWidth = 2.2;
    g.beginPath();
    g.moveTo(jointX, y0);
    g.lineTo(jointX, y0 + plankH);
    g.stroke();

    // Subtle dowel pins beside butt joint
    g.fillStyle = 'rgba(54,34,20,0.42)';
    for (const dx of [-8, 8]) {
      g.beginPath();
      g.arc(jointX + dx, y0 + plankH * 0.3, 2, 0, Math.PI * 2);
      g.arc(jointX + dx, y0 + plankH * 0.7, 2, 0, Math.PI * 2);
      g.fill();
    }

    // Chamfered plank horizontal seam
    g.fillStyle = '#352216';
    g.fillRect(0, y0, 512, 2.5);
    bg.fillStyle = '#1e1e1e';
    bg.fillRect(0, y0, 512, 3.5);
    bg.fillStyle = '#a4a4a4';
    bg.fillRect(0, y0 + 3.5, 512, 2);
    bg.fillStyle = '#242424';
    bg.fillRect(jointX - 1, y0, 3, plankH);
  }

  return {
    map: finishTex(c, anisotropy, true, 1.5, 1.5),
    bump: finishTex(bc, anisotropy, false, 1.5, 1.5),
  };
}

/**
 * Painted Sumi-e & Kano-school gold-leaf Fusuma sliding door panel artwork
 * (misty mountains, gilded kumogata clouds, ink pine boughs, and recessed brass hikite pull).
 */
function buildFusumaArtTexture(anisotropy: number): THREE.CanvasTexture {
  const { canvas: c, ctx: g } = makeCanvas(512, 512);

  // Warm handmade mulberry washi paper background with soft antique gold vignette
  const bgGrad = g.createLinearGradient(0, 0, 0, 512);
  bgGrad.addColorStop(0, '#f4ebd4');
  bgGrad.addColorStop(0.45, '#faf3e1');
  bgGrad.addColorStop(1, '#ede1c4');
  g.fillStyle = bgGrad;
  g.fillRect(0, 0, 512, 512);

  // Kano-school gilded gold-leaf kumogata cloud bands across upper & lower panel
  const goldGrad = g.createLinearGradient(0, 36, 512, 160);
  goldGrad.addColorStop(0, 'rgba(218, 178, 76, 0.42)');
  goldGrad.addColorStop(0.5, 'rgba(236, 200, 102, 0.52)');
  goldGrad.addColorStop(1, 'rgba(208, 168, 70, 0.36)');
  g.fillStyle = goldGrad;
  g.beginPath();
  g.moveTo(22, 40);
  g.lineTo(490, 40);
  g.lineTo(490, 126);
  g.bezierCurveTo(380, 150, 320, 96, 218, 134);
  g.bezierCurveTo(132, 164, 84, 114, 22, 140);
  g.closePath();
  g.fill();

  g.fillStyle = 'rgba(214, 176, 82, 0.32)';
  g.beginPath();
  g.moveTo(22, 412);
  g.bezierCurveTo(150, 378, 250, 428, 375, 388);
  g.bezierCurveTo(430, 372, 466, 394, 490, 384);
  g.lineTo(490, 488);
  g.lineTo(22, 488);
  g.closePath();
  g.fill();

  // Layered misty Sumi-e distant mountain ranges
  g.fillStyle = 'rgba(42, 50, 66, 0.16)';
  g.beginPath();
  g.moveTo(20, 360);
  g.quadraticCurveTo(136, 215, 252, 312);
  g.quadraticCurveTo(378, 198, 492, 338);
  g.lineTo(492, 490);
  g.lineTo(20, 490);
  g.closePath();
  g.fill();

  g.fillStyle = 'rgba(26, 32, 44, 0.30)';
  g.beginPath();
  g.moveTo(20, 434);
  g.quadraticCurveTo(158, 304, 294, 382);
  g.quadraticCurveTo(408, 322, 492, 408);
  g.lineTo(492, 490);
  g.lineTo(20, 490);
  g.closePath();
  g.fill();

  // Expressive curved Sumi-e ink pine trunk & needles sweeping from right edge
  g.strokeStyle = '#1b2029';
  g.lineCap = 'round';
  g.lineWidth = 11;
  g.beginPath();
  g.moveTo(492, 232);
  g.bezierCurveTo(395, 206, 320, 266, 224, 240);
  g.stroke();

  g.lineWidth = 6.5;
  g.beginPath();
  g.moveTo(356, 232);
  g.quadraticCurveTo(290, 184, 222, 180);
  g.stroke();

  g.lineWidth = 4.5;
  g.beginPath();
  g.moveTo(312, 246);
  g.quadraticCurveTo(246, 292, 168, 286);
  g.stroke();

  // Layered pine needle fans + soft ink wash shadows
  const needleClusters: Array<[number, number, number]> = [
    [224, 240, 28],
    [268, 222, 24],
    [222, 180, 24],
    [168, 286, 22],
    [324, 206, 26],
    [388, 212, 26],
  ];
  for (const [cx, cy, r] of needleClusters) {
    g.fillStyle = 'rgba(34, 46, 48, 0.16)';
    g.beginPath();
    g.ellipse(cx, cy - 2, r * 1.1, r * 0.52, 0, 0, Math.PI * 2);
    g.fill();

    g.strokeStyle = 'rgba(20, 28, 34, 0.82)';
    g.lineWidth = 2.4;
    for (let a = -2.4; a <= -0.7; a += 0.24) {
      g.beginPath();
      g.moveTo(cx, cy);
      g.lineTo(cx + Math.cos(a) * r, cy + Math.sin(a) * r);
      g.stroke();
    }
  }

  // Dark lacquered cedar outer border frame + fine inner gold pin-line
  g.strokeStyle = '#291c15';
  g.lineWidth = 26;
  g.strokeRect(13, 13, 486, 486);

  g.strokeStyle = '#c89b44';
  g.lineWidth = 3;
  g.strokeRect(29, 29, 454, 454);

  // Recessed oval cast-bronze & dark-lacquer Hikite sliding door finger pull
  g.fillStyle = '#1b1d24';
  g.beginPath();
  g.ellipse(76, 282, 17, 26, 0, 0, Math.PI * 2);
  g.fill();
  g.strokeStyle = '#d4a64a';
  g.lineWidth = 4;
  g.stroke();
  g.fillStyle = '#382a20';
  g.beginPath();
  g.ellipse(76, 282, 9, 16, 0, 0, Math.PI * 2);
  g.fill();

  return finishTex(c, anisotropy, true, 1, 1);
}

/**
 * Traditional Tokonoma Kakejiku hanging calligraphy scroll with brocade silk damask border,
 * gold inner mounting fillets, bold dry-brush calligraphy, and vermilion Hanko seal.
 */
function buildKakejikuScrollTexture(anisotropy: number): THREE.CanvasTexture {
  const { canvas: c, ctx: g } = makeCanvas(256, 512);

  // Woven indigo-olive silk brocade mounting border with delicate damask weave
  g.fillStyle = '#404c45';
  g.fillRect(0, 0, 256, 512);

  g.strokeStyle = 'rgba(218, 188, 114, 0.14)';
  g.lineWidth = 1;
  for (let y = 0; y < 512; y += 14) {
    for (let x = 0; x < 256; x += 14) {
      g.strokeRect(x + 2, y + 2, 10, 10);
    }
  }

  // Gold-silk inner mounting mat (Chumawashi)
  g.fillStyle = '#caa354';
  g.fillRect(22, 62, 212, 388);

  // Cream calligraphy rice paper center with subtle fiber texture
  const paperGrad = g.createLinearGradient(0, 74, 0, 438);
  paperGrad.addColorStop(0, '#fbf5e4');
  paperGrad.addColorStop(1, '#f2e8cf');
  g.fillStyle = paperGrad;
  g.fillRect(30, 72, 196, 368);

  // Subtle decorative hanging silk strips (Futai) at top
  g.fillStyle = '#b99449';
  g.fillRect(62, 16, 18, 46);
  g.fillRect(176, 16, 18, 46);

  g.strokeStyle = '#181a20';
  g.lineWidth = 3;
  g.strokeRect(30, 72, 196, 368);

  // Bold expressive Sumi-e vertical calligraphy strokes ("Soul / Spirit / Guard")
  g.strokeStyle = '#12141a';
  g.lineCap = 'round';
  g.lineJoin = 'round';

  // Top sweeping Kanji character ("護" / Guard motif)
  g.lineWidth = 14;
  g.beginPath();
  g.moveTo(74, 122);
  g.lineTo(182, 116);
  g.stroke();

  g.lineWidth = 12;
  g.beginPath();
  g.moveTo(128, 100);
  g.quadraticCurveTo(124, 152, 128, 212);
  g.stroke();

  g.lineWidth = 10;
  g.beginPath();
  g.moveTo(82, 162);
  g.quadraticCurveTo(128, 152, 174, 164);
  g.stroke();

  g.beginPath();
  g.moveTo(96, 194);
  g.quadraticCurveTo(132, 188, 168, 206);
  g.stroke();

  // Lower dramatic brush character ("魂" / Soul motif)
  g.lineWidth = 12;
  g.beginPath();
  g.moveTo(76, 258);
  g.quadraticCurveTo(130, 246, 180, 260);
  g.stroke();

  g.lineWidth = 11;
  g.beginPath();
  g.moveTo(128, 248);
  g.bezierCurveTo(96, 294, 166, 326, 94, 374);
  g.stroke();

  g.lineWidth = 10;
  g.beginPath();
  g.moveTo(134, 314);
  g.quadraticCurveTo(156, 344, 184, 368);
  g.stroke();

  // Crisp vermilion Hanko seal stamp with carved inner character lines
  g.fillStyle = '#c82b24';
  g.fillRect(54, 378, 32, 32);
  g.strokeStyle = '#fbf5e4';
  g.lineWidth = 2.2;
  g.strokeRect(59, 383, 22, 22);
  g.beginPath();
  g.moveTo(70, 383);
  g.lineTo(70, 405);
  g.moveTo(59, 394);
  g.lineTo(81, 394);
  g.stroke();

  return finishTex(c, anisotropy, true, 1, 1);
}

/**
 * Squad 12 SRDI (Shinigami Research & Development Institute) glowing Reishi spiritual-pressure
 * radar & telemetry monitor display with crisp scanlines, Seireitei sector rings, and waveform readouts.
 */
function buildLabConsoleTexture(anisotropy: number): THREE.CanvasTexture {
  const { canvas: c, ctx: g } = makeCanvas(512, 256);

  // Deep console CRT backdrop with radial glow behind radar
  g.fillStyle = '#07141f';
  g.fillRect(0, 0, 512, 256);

  const radarGlow = g.createRadialGradient(132, 132, 12, 132, 132, 108);
  radarGlow.addColorStop(0, 'rgba(32, 232, 218, 0.24)');
  radarGlow.addColorStop(1, 'rgba(7, 20, 31, 0)');
  g.fillStyle = radarGlow;
  g.fillRect(16, 18, 232, 224);

  // Subtle CRT scanlines + telemetry grid
  g.strokeStyle = 'rgba(42, 220, 212, 0.14)';
  g.lineWidth = 1;
  for (let x = 0; x <= 512; x += 24) {
    g.beginPath();
    g.moveTo(x, 0);
    g.lineTo(x, 256);
    g.stroke();
  }
  for (let y = 0; y <= 256; y += 24) {
    g.beginPath();
    g.moveTo(0, y);
    g.lineTo(512, y);
    g.stroke();
  }

  // Left Seireitei Circular Reishi Radar Ring with sector sweeps
  g.strokeStyle = '#32f2e8';
  g.lineWidth = 2.6;
  for (const r of [30, 58, 86]) {
    g.beginPath();
    g.arc(132, 132, r, 0, Math.PI * 2);
    g.stroke();
  }
  g.strokeStyle = 'rgba(50, 242, 232, 0.55)';
  g.lineWidth = 1.5;
  g.beginPath();
  g.moveTo(42, 132);
  g.lineTo(222, 132);
  g.moveTo(132, 42);
  g.lineTo(132, 222);
  g.stroke();

  // Radar sweep wedge
  g.fillStyle = 'rgba(50, 242, 232, 0.18)';
  g.beginPath();
  g.moveTo(132, 132);
  g.arc(132, 132, 86, -0.95, -0.2);
  g.closePath();
  g.fill();

  // Glowing hollow/reiatsu alert blips on radar
  for (const [bx, by, col] of [
    [164, 96, '#ff4d63'],
    [104, 158, '#4bf5b8'],
    [174, 148, '#ffd24c'],
    [122, 86, '#3ef4ec'],
  ] as const) {
    g.fillStyle = col;
    g.beginPath();
    g.arc(bx, by, 5.5, 0, Math.PI * 2);
    g.fill();
    g.strokeStyle = col;
    g.lineWidth = 1.5;
    g.beginPath();
    g.arc(bx, by, 10, 0, Math.PI * 2);
    g.stroke();
  }

  // Top-right spiritual pressure bar telemetry + header strip
  g.fillStyle = 'rgba(50, 242, 232, 0.2)';
  g.fillRect(256, 20, 234, 24);
  g.fillStyle = '#7bfef6';
  g.fillRect(262, 28, 72, 8);
  g.fillStyle = '#ff5468';
  g.fillRect(438, 28, 44, 8);

  // Right Reishi Waveform Oscilloscope + secondary harmonic wave
  g.strokeStyle = '#3ef4ec';
  g.lineWidth = 3.2;
  g.beginPath();
  for (let x = 258; x <= 488; x += 6) {
    const t = (x - 258) * 0.085;
    const y = 94 + Math.sin(t) * 24 + Math.cos(t * 2.3) * 11;
    if (x === 258) g.moveTo(x, y);
    else g.lineTo(x, y);
  }
  g.stroke();

  g.strokeStyle = 'rgba(255, 198, 74, 0.72)';
  g.lineWidth = 2;
  g.beginPath();
  for (let x = 258; x <= 488; x += 6) {
    const t = (x - 258) * 0.07;
    const y = 94 + Math.cos(t * 1.4) * 15;
    if (x === 258) g.moveTo(x, y);
    else g.lineTo(x, y);
  }
  g.stroke();

  // Bottom-right vertical spectrum readout bars
  const bars = [44, 62, 34, 72, 54, 80, 48, 66, 38, 58, 70, 42];
  for (let i = 0; i < bars.length; i++) {
    const bh = bars[i] * 0.78;
    g.fillStyle = i % 4 === 1 ? '#ff5468' : i % 3 === 0 ? '#ffd24c' : '#2ee8de';
    g.fillRect(260 + i * 19, 224 - bh, 12, bh);
  }

  // Crisp metallic bezel border
  g.strokeStyle = '#2ee8de';
  g.lineWidth = 4;
  g.strokeRect(8, 8, 496, 240);

  return finishTex(c, anisotropy, true, 1, 1);
}

/**
 * Clean riveted brushed-alloy / ceramic floor tile used in Squad 12 SRDI Lab,
 * Szayelaporro's Lab, Kurosaki Clinic, and Karakura Konbini.
 */
function buildLabTileTextures(anisotropy: number): {
  map: THREE.CanvasTexture;
  bump: THREE.CanvasTexture;
} {
  const { canvas: c, ctx: g } = makeCanvas(512, 512);
  const { canvas: bc, ctx: bg } = makeCanvas(512, 512);
  const rand = seededRand(4303);

  g.fillStyle = '#d4dce6';
  g.fillRect(0, 0, 512, 512);
  bg.fillStyle = '#808080';
  bg.fillRect(0, 0, 512, 512);

  const cells = 4;
  const step = 512 / cells;
  for (let r = 0; r < cells; r++) {
    for (let col = 0; col < cells; col++) {
      const x = col * step;
      const y = r * step;
      const shade = (r + col) % 2 === 0 ? 4 : -4;
      g.fillStyle = `rgb(${212 + shade},${220 + shade},${230 + shade})`;
      g.fillRect(x + 2, y + 2, step - 4, step - 4);

      // Subtle tile top-left bevel highlight & bottom-right shadow
      g.fillStyle = 'rgba(255,255,255,0.28)';
      g.fillRect(x + 3, y + 3, step - 6, 3);
      g.fillRect(x + 3, y + 3, 3, step - 6);
      g.fillStyle = 'rgba(42,56,76,0.12)';
      g.fillRect(x + 3, y + step - 6, step - 6, 3);
      g.fillRect(x + step - 6, y + 3, 3, step - 6);

      // Fine brushed surface micro-speckle
      for (let k = 0; k < 18; k++) {
        g.fillStyle = rand() > 0.5 ? 'rgba(255,255,255,0.12)' : 'rgba(40,52,70,0.08)';
        g.fillRect(x + 8 + rand() * (step - 16), y + 8 + rand() * (step - 16), 12, 1);
      }

      // Seam grout
      g.strokeStyle = '#334052';
      g.lineWidth = 3;
      g.strokeRect(x + 1.5, y + 1.5, step - 3, step - 3);

      bg.strokeStyle = '#242424';
      bg.lineWidth = 4;
      bg.strokeRect(x + 1.5, y + 1.5, step - 3, step - 3);

      // Subtle corner rivets
      g.fillStyle = '#5c6b7e';
      bg.fillStyle = '#bcbcbc';
      for (const rx of [x + 12, x + step - 12]) {
        for (const ry of [y + 12, y + step - 12]) {
          g.beginPath();
          g.arc(rx, ry, 2.5, 0, Math.PI * 2);
          g.fill();
          bg.beginPath();
          bg.arc(rx, ry, 2.5, 0, Math.PI * 2);
          bg.fill();
        }
      }
    }
  }

  return {
    map: finishTex(c, anisotropy, true, 2, 2),
    bump: finishTex(bc, anisotropy, false, 2, 2),
  };
}

/**
 * Authentic Bleach Ep. 11 Karakura High School muted sage-green square linoleum hallway
 * tiles with soft anime watercolor mottling and crisp dark charcoal-olive grout seams.
 */
function buildSchoolGreenTileTextures(anisotropy: number): {
  map: THREE.CanvasTexture;
  bump: THREE.CanvasTexture;
} {
  const { canvas: c, ctx: g } = makeCanvas(512, 512);
  const { canvas: bc, ctx: bg } = makeCanvas(512, 512);
  const rand = seededRand(4404);

  g.fillStyle = '#7b9c72';
  g.fillRect(0, 0, 512, 512);
  bg.fillStyle = '#808080';
  bg.fillRect(0, 0, 512, 512);

  const cells = 4;
  const step = 512 / cells;
  for (let r = 0; r < cells; r++) {
    for (let col = 0; col < cells; col++) {
      const x = col * step;
      const y = r * step;
      const delta = Math.round((rand() - 0.5) * 14);
      const baseR = 123 + delta;
      const baseG = 156 + delta;
      const baseB = 114 + Math.round(delta * 0.8);
      g.fillStyle = `rgb(${baseR},${baseG},${baseB})`;
      g.fillRect(x + 2, y + 2, step - 4, step - 4);

      // Subtle painted anime gloss gradient across each linoleum square
      const gloss = g.createLinearGradient(x, y, x + step, y + step);
      gloss.addColorStop(0, 'rgba(220, 240, 206, 0.16)');
      gloss.addColorStop(0.5, 'rgba(120, 152, 110, 0.0)');
      gloss.addColorStop(1, 'rgba(40, 58, 38, 0.14)');
      g.fillStyle = gloss;
      g.fillRect(x + 2, y + 2, step - 4, step - 4);

      // Delicate anime linoleum speckle & classroom shoe scuffs
      for (let k = 0; k < 24; k++) {
        g.fillStyle = rand() > 0.5 ? 'rgba(225, 242, 214, 0.11)' : 'rgba(34, 52, 32, 0.11)';
        g.fillRect(x + 6 + rand() * (step - 14), y + 6 + rand() * (step - 14), 6 + rand() * 8, 2);
      }

      // Crisp dark-olive grout seam (matches Ep 11 hallway floor grid)
      g.strokeStyle = '#253424';
      g.lineWidth = 3.5;
      g.strokeRect(x + 1.5, y + 1.5, step - 3, step - 3);

      bg.strokeStyle = '#222222';
      bg.lineWidth = 4;
      bg.strokeRect(x + 1.5, y + 1.5, step - 3, step - 3);
    }
  }

  return {
    map: finishTex(c, anisotropy, true, 1.5, 1.5),
    bump: finishTex(bc, anisotropy, false, 1.5, 1.5),
  };
}

/**
 * Weathered Karakura High School concrete rooftop deck with subtle rain-patina mottling
 * and crisp poured-concrete expansion-joint grid seams.
 */
function buildSchoolRooftopTextures(anisotropy: number): {
  map: THREE.CanvasTexture;
  bump: THREE.CanvasTexture;
} {
  const { canvas: c, ctx: g } = makeCanvas(512, 512);
  const { canvas: bc, ctx: bg } = makeCanvas(512, 512);
  const rand = seededRand(4505);

  g.fillStyle = '#bcc1b6';
  g.fillRect(0, 0, 512, 512);
  bg.fillStyle = '#808080';
  bg.fillRect(0, 0, 512, 512);

  // Soft weathered concrete cloud patches (matches Ichigo & Keigo rooftop slab)
  for (let i = 0; i < 64; i++) {
    const px = rand() * 512;
    const py = rand() * 512;
    const rx = 20 + rand() * 72;
    const ry = 16 + rand() * 56;
    g.fillStyle = rand() > 0.45 ? 'rgba(130, 138, 126, 0.16)' : 'rgba(232, 236, 226, 0.15)';
    g.beginPath();
    g.ellipse(px, py, rx, ry, rand() * Math.PI, 0, Math.PI * 2);
    g.fill();
  }

  // Subtle rainwater runoff streaks & weathered corner moss patina along expansion seams
  g.strokeStyle = 'rgba(72, 86, 66, 0.14)';
  g.lineWidth = 8;
  for (const sy of [4, 256]) {
    g.beginPath();
    g.moveTo(0, sy);
    g.lineTo(512, sy);
    g.stroke();
  }

  // Fine mineral concrete grain & bump speckle
  for (let i = 0; i < 1800; i++) {
    const sx = rand() * 512;
    const sy = rand() * 512;
    g.fillStyle = rand() > 0.5 ? 'rgba(60, 68, 60, 0.14)' : 'rgba(244, 246, 240, 0.13)';
    g.fillRect(sx, sy, 2, 2);
    bg.fillStyle = rand() > 0.5 ? '#9c9c9c' : '#646464';
    bg.fillRect(sx, sy, 2, 2);
  }

  // Crisp concrete rooftop expansion-joint grid with tar sealant & beveled slab highlights
  const step = 256;
  for (let r = 0; r < 2; r++) {
    for (let col = 0; col < 2; col++) {
      const x = col * step;
      const y = r * step;
      g.strokeStyle = 'rgba(245,248,240,0.28)';
      g.lineWidth = 2;
      g.strokeRect(x + 4, y + 4, step - 8, step - 8);
      g.strokeStyle = '#485046';
      g.lineWidth = 4;
      g.strokeRect(x + 1.5, y + 1.5, step - 3, step - 3);
      bg.strokeStyle = '#242424';
      bg.lineWidth = 5;
      bg.strokeRect(x + 1.5, y + 1.5, step - 3, step - 3);
    }
  }

  return {
    map: finishTex(c, anisotropy, true, 2, 1.5),
    bump: finishTex(bc, anisotropy, false, 2, 1.5),
  };
}

/**
 * AAAA Karakura High Class 1-3 dark-emerald slate chalkboard with powdery chalk clouds,
 * date/class duty header ("10/14 1-3 日直: 黒崎・井上"), parabola & triangle math diagram!
 */
function buildSchoolChalkboardTexture(anisotropy: number): THREE.CanvasTexture {
  const { canvas: c, ctx: g } = makeCanvas(1024, 512);
  const rand = seededRand(4606);

  // Rich matte slate-emerald board gradient
  const grad = g.createLinearGradient(0, 0, 1024, 512);
  grad.addColorStop(0, '#1e4a3d');
  grad.addColorStop(0.5, '#1b4438');
  grad.addColorStop(1, '#16392f');
  g.fillStyle = grad;
  g.fillRect(0, 0, 1024, 512);

  // Powdery wiped chalk eraser dust clouds for lived-in anime authenticity
  for (let i = 0; i < 42; i++) {
    const px = 40 + rand() * 940;
    const py = 40 + rand() * 430;
    const rx = 38 + rand() * 110;
    const ry = 22 + rand() * 68;
    g.fillStyle = `rgba(232, 244, 238, ${0.025 + rand() * 0.045})`;
    g.beginPath();
    g.ellipse(px, py, rx, ry, (rand() - 0.5) * 0.4, 0, Math.PI * 2);
    g.fill();
  }

  // Subtle vertical chalkboard panel join seams & faint grid guide
  g.strokeStyle = 'rgba(10, 24, 18, 0.35)';
  g.lineWidth = 2;
  for (const sx of [342, 684]) {
    g.beginPath();
    g.moveTo(sx, 0);
    g.lineTo(sx, 512);
    g.stroke();
  }

  // Right vertical date & class duty box (Japanese high school convention!)
  g.strokeStyle = 'rgba(244, 248, 242, 0.62)';
  g.lineWidth = 3;
  g.strokeRect(868, 28, 124, 432);
  g.beginPath();
  g.moveTo(868, 126);
  g.lineTo(992, 126);
  g.stroke();

  g.fillStyle = 'rgba(246, 250, 244, 0.88)';
  g.font = 'bold 28px sans-serif';
  g.textAlign = 'center';
  g.fillText('10 / 14', 930, 74);
  g.font = 'bold 22px sans-serif';
  g.fillStyle = 'rgba(255, 224, 130, 0.9)';
  g.fillText('1-3 日直', 930, 112);

  g.fillStyle = 'rgba(242, 248, 244, 0.85)';
  g.font = 'bold 28px sans-serif';
  g.fillText('黒崎', 930, 198);
  g.fillText('井上', 930, 290);
  g.font = '20px sans-serif';
  g.fillStyle = 'rgba(246, 250, 244, 0.72)';
  g.fillText('数学 I', 930, 396);
  g.fillText('P.112', 930, 432);

  // Left section: Quadratic parabola graph & coordinate axes
  g.strokeStyle = 'rgba(244, 250, 244, 0.85)';
  g.lineWidth = 3.5;
  g.beginPath();
  g.moveTo(64, 342);
  g.lineTo(324, 342);
  g.moveTo(194, 432);
  g.lineTo(194, 148);
  g.stroke();

  // Yellow chalk parabola curve y = ax^2 + bx + c
  g.strokeStyle = 'rgba(255, 232, 128, 0.92)';
  g.lineWidth = 4;
  g.beginPath();
  for (let x = -96; x <= 96; x += 6) {
    const px = 194 + x;
    const py = 330 - (x * x) / 56;
    if (x === -96) g.moveTo(px, py);
    else g.lineTo(px, py);
  }
  g.stroke();

  // Left chalk title & equations
  g.textAlign = 'left';
  g.fillStyle = 'rgba(248, 252, 248, 0.92)';
  g.font = 'bold 34px sans-serif';
  g.fillText('§3. 二次関数  y = ax² + bx + c', 52, 82);
  g.fillStyle = 'rgba(255, 212, 198, 0.9)';
  g.font = 'bold 26px sans-serif';
  g.fillText('D = b² - 4ac > 0', 390, 152);
  g.fillStyle = 'rgba(242, 248, 244, 0.86)';
  g.font = '24px sans-serif';
  g.fillText('(1)  x² - 5x + 6 = 0', 390, 212);
  g.fillText('     (x - 2)(x - 3) = 0', 390, 254);
  g.fillStyle = 'rgba(182, 236, 255, 0.88)';
  g.fillText('→  x = 2,  3', 428, 298);

  // Geometric right-triangle diagram in center-right
  g.strokeStyle = 'rgba(244, 250, 244, 0.86)';
  g.lineWidth = 3.5;
  g.beginPath();
  g.moveTo(646, 398);
  g.lineTo(816, 398);
  g.lineTo(816, 254);
  g.closePath();
  g.stroke();
  g.strokeRect(796, 378, 20, 20);
  g.fillStyle = 'rgba(255, 224, 130, 0.9)';
  g.font = '24px sans-serif';
  g.fillText('a² + b² = c²', 660, 444);

  // Chalkboard top/bottom subtle shadow vignette
  g.strokeStyle = 'rgba(12, 26, 20, 0.55)';
  g.lineWidth = 10;
  g.strokeRect(5, 5, 1014, 502);

  const tex = finishTex(c, anisotropy, true, 1, 1);
  tex.wrapS = THREE.ClampToEdgeWrapping;
  tex.wrapT = THREE.ClampToEdgeWrapping;
  return tex;
}

/**
 * AAAA Karakura High cork bulletin board packed with pinned timetable, cleaning duty wheel,
 * club recruitment flyer, and red-accent school notices!
 */
function buildSchoolBulletinTexture(anisotropy: number): THREE.CanvasTexture {
  const { canvas: c, ctx: g } = makeCanvas(512, 512);
  const rand = seededRand(4707);

  // Warm mottled corkboard base
  g.fillStyle = '#b98856';
  g.fillRect(0, 0, 512, 512);
  for (let i = 0; i < 1600; i++) {
    g.fillStyle = rand() > 0.5 ? 'rgba(92, 56, 28, 0.16)' : 'rgba(244, 214, 174, 0.16)';
    g.fillRect(rand() * 512, rand() * 512, 3 + rand() * 4, 2 + rand() * 3);
  }

  // Dark wooden frame border
  g.strokeStyle = '#4e3322';
  g.lineWidth = 24;
  g.strokeRect(12, 12, 488, 488);

  // Notice 1 (Top-left): Weekly class schedule grid ("時間割")
  g.fillStyle = 'rgba(30, 20, 12, 0.2)';
  g.fillRect(46, 52, 198, 208);
  g.fillStyle = '#faf6ea';
  g.fillRect(42, 46, 198, 208);
  g.fillStyle = '#2d6ea8';
  g.fillRect(42, 46, 198, 34);
  g.fillStyle = '#ffffff';
  g.font = 'bold 20px sans-serif';
  g.textAlign = 'center';
  g.fillText('1-3 時間割', 141, 70);
  g.strokeStyle = '#5e6b78';
  g.lineWidth = 1.5;
  for (let r = 0; r <= 5; r++) {
    g.beginPath();
    g.moveTo(52, 92 + r * 28);
    g.lineTo(230, 92 + r * 28);
    g.stroke();
  }
  for (let col = 0; col <= 4; col++) {
    g.beginPath();
    g.moveTo(52 + col * 44.5, 92);
    g.lineTo(52 + col * 44.5, 232);
    g.stroke();
  }

  // Notice 2 (Top-right): Red-banner School Festival / Club Flyer
  g.fillStyle = 'rgba(30, 20, 12, 0.2)';
  g.fillRect(274, 58, 192, 192);
  g.fillStyle = '#fff5d8';
  g.fillRect(270, 52, 192, 192);
  g.fillStyle = '#cc342b';
  g.fillRect(270, 52, 192, 42);
  g.fillStyle = '#ffffff';
  g.font = 'bold 20px sans-serif';
  g.fillText('空座高校 連絡', 366, 80);
  g.fillStyle = '#242b34';
  for (let l = 0; l < 5; l++) {
    g.fillRect(288, 114 + l * 22, l === 4 ? 98 : 156, 7);
  }

  // Notice 3 (Bottom-left): Cleaning Duty Wheel ("掃除当番")
  g.fillStyle = 'rgba(30, 20, 12, 0.2)';
  g.fillRect(58, 286, 174, 176);
  g.fillStyle = '#eef8ee';
  g.fillRect(54, 280, 174, 176);
  g.fillStyle = '#387a52';
  g.font = 'bold 18px sans-serif';
  g.fillText('掃除当番', 141, 306);
  g.strokeStyle = '#387a52';
  g.lineWidth = 3;
  g.beginPath();
  g.arc(141, 378, 56, 0, Math.PI * 2);
  g.stroke();
  g.beginPath();
  g.moveTo(85, 378);
  g.lineTo(197, 378);
  g.moveTo(141, 322);
  g.lineTo(141, 434);
  g.stroke();

  // Notice 4 (Bottom-right): Sports & Emergency Map flyer
  g.fillStyle = 'rgba(30, 20, 12, 0.2)';
  g.fillRect(262, 276, 204, 184);
  g.fillStyle = '#f8f8f6';
  g.fillRect(258, 270, 204, 184);
  g.fillStyle = '#eb7f2c';
  g.fillRect(272, 286, 176, 28);
  g.fillStyle = '#4e5d6c';
  g.fillRect(272, 328, 76, 108);
  g.fillStyle = '#73bce8';
  g.fillRect(360, 328, 88, 52);
  g.fillStyle = '#5ca851';
  g.fillRect(360, 390, 88, 46);

  // Colored push-pins on all notices
  for (const [px, py, col] of [
    [141, 56, '#e0362a'],
    [366, 62, '#2d7be0'],
    [141, 290, '#f2b82e'],
    [360, 280, '#e0362a'],
  ] as const) {
    g.fillStyle = col;
    g.beginPath();
    g.arc(px, py, 7, 0, Math.PI * 2);
    g.fill();
    g.strokeStyle = '#181c22';
    g.lineWidth = 2;
    g.stroke();
  }

  const tex = finishTex(c, anisotropy, true, 1, 1);
  tex.wrapS = THREE.ClampToEdgeWrapping;
  tex.wrapT = THREE.ClampToEdgeWrapping;
  return tex;
}

/**
 * Crisp Japanese hallway room plaque ("1-3 / 空座第一高校") hanging above classroom doors!
 */
function buildSchoolSign13Texture(anisotropy: number): THREE.CanvasTexture {
  const { canvas: c, ctx: g } = makeCanvas(256, 128);
  g.fillStyle = '#efe9d2';
  g.fillRect(0, 0, 256, 128);

  // Rich olive-green top title header bar + bold dark perimeter frame
  g.fillStyle = '#335232';
  g.fillRect(0, 0, 256, 36);
  g.strokeStyle = '#243a24';
  g.lineWidth = 10;
  g.strokeRect(5, 5, 246, 118);

  g.fillStyle = '#f8f5e8';
  g.font = 'bold 18px sans-serif';
  g.textAlign = 'center';
  g.fillText('空座第一高校', 128, 25);

  g.fillStyle = '#121c15';
  g.font = 'bold 68px sans-serif';
  g.fillText('1 - 3', 128, 102);

  const tex = finishTex(c, anisotropy, true, 1, 1);
  tex.wrapS = THREE.ClampToEdgeWrapping;
  tex.wrapT = THREE.ClampToEdgeWrapping;
  return tex;
}

/**
 * Authentic Japanese school infirmary Landolt-C vision test chart ("視力検査表")!
 */
function buildSchoolEyeChartTexture(anisotropy: number): THREE.CanvasTexture {
  const { canvas: c, ctx: g } = makeCanvas(256, 512);
  g.fillStyle = '#f8f9f4';
  g.fillRect(0, 0, 256, 512);
  g.strokeStyle = '#33463c';
  g.lineWidth = 8;
  g.strokeRect(4, 4, 248, 504);

  g.fillStyle = '#1d2722';
  g.font = 'bold 22px sans-serif';
  g.textAlign = 'center';
  g.fillText('視力検査表', 128, 42);
  g.fillRect(32, 54, 192, 2);

  // Graduated rows of Landolt-C optotype rings
  const rows: Array<{ y: number; r: number; lw: number; xs: number[] }> = [
    { y: 108, r: 30, lw: 11, xs: [128] },
    { y: 184, r: 22, lw: 8, xs: [84, 172] },
    { y: 248, r: 16, lw: 6, xs: [66, 128, 190] },
    { y: 300, r: 12, lw: 4.5, xs: [56, 104, 152, 200] },
    { y: 344, r: 9, lw: 3.5, xs: [52, 90, 128, 166, 204] },
    { y: 382, r: 7, lw: 2.8, xs: [52, 82, 112, 144, 174, 204] },
    { y: 414, r: 5.5, lw: 2.2, xs: [52, 78, 104, 128, 152, 178, 204] },
  ];
  const gapAngles = [0, Math.PI / 2, Math.PI, -Math.PI / 2];
  let idx = 0;
  for (const row of rows) {
    g.strokeStyle = '#14181c';
    g.lineWidth = row.lw;
    for (const cx of row.xs) {
      const gap = gapAngles[idx++ % gapAngles.length];
      g.beginPath();
      g.arc(cx, row.y, row.r, gap + 0.36, gap + Math.PI * 2 - 0.36);
      g.stroke();
    }
  }

  // Red & green bottom acuity calibration strip
  g.fillStyle = '#cf362d';
  g.fillRect(42, 450, 74, 22);
  g.fillStyle = '#2d8a52';
  g.fillRect(140, 450, 74, 22);

  const tex = finishTex(c, anisotropy, true, 1, 1);
  tex.wrapS = THREE.ClampToEdgeWrapping;
  tex.wrapT = THREE.ClampToEdgeWrapping;
  return tex;
}

/**
 * AAAA Varnished maple gymnasium hardwood strip-parquet court with painted white basketball
 * key/3-point/center-circle lines and crisp secondary teal volleyball court markings!
 */
function buildSchoolGymCourtTextures(anisotropy: number): {
  map: THREE.CanvasTexture;
  bump: THREE.CanvasTexture;
} {
  const { canvas: c, ctx: g } = makeCanvas(1024, 512);
  const { canvas: bc, ctx: bg } = makeCanvas(1024, 512);
  const rand = seededRand(4808);

  g.fillStyle = '#c48d4e';
  g.fillRect(0, 0, 1024, 512);
  bg.fillStyle = '#808080';
  bg.fillRect(0, 0, 1024, 512);

  // Fine varnished maple gymnasium parquet strips
  const stripCount = 32;
  const stripH = 512 / stripCount;
  for (let i = 0; i < stripCount; i++) {
    const y0 = i * stripH;
    const tone = Math.round((rand() - 0.5) * 24);
    g.fillStyle = `rgb(${198 + tone},${145 + Math.round(tone * 0.85)},${84 + Math.round(tone * 0.65)})`;
    g.fillRect(0, y0, 1024, stripH);

    // Subtle gym polish sheen & staggered maple strip joints
    g.fillStyle = 'rgba(255, 242, 212, 0.14)';
    g.fillRect(0, y0 + 1, 1024, 3);
    g.fillStyle = 'rgba(78, 48, 22, 0.25)';
    g.fillRect(0, y0, 1024, 1.5);
    bg.fillStyle = '#404040';
    bg.fillRect(0, y0, 1024, 1.5);

    for (let j = 0; j < 4; j++) {
      const jx = ((i * 113 + j * 260 + 40) % 980) + 22;
      g.fillStyle = 'rgba(66, 40, 18, 0.34)';
      g.fillRect(jx, y0, 1.5, stripH);
      bg.fillStyle = '#383838';
      bg.fillRect(jx, y0, 1.5, stripH);
    }
  }

  // Painted court sidelines & endlines (white basketball boundary)
  g.strokeStyle = 'rgba(250, 250, 246, 0.92)';
  g.lineWidth = 6;
  g.strokeRect(256, 36, 728, 440);

  // Half-court line & center jump circle (left of basketball half)
  g.beginPath();
  g.moveTo(420, 36);
  g.lineTo(420, 476);
  g.stroke();
  g.beginPath();
  g.arc(420, 256, 68, 0, Math.PI * 2);
  g.stroke();

  // Painted teal basketball key / free-throw lane on East (+X) hoop end
  g.fillStyle = 'rgba(38, 134, 122, 0.52)';
  g.fillRect(796, 170, 188, 172);
  g.strokeStyle = 'rgba(250, 250, 246, 0.94)';
  g.lineWidth = 6;
  g.strokeRect(796, 170, 188, 172);

  // Free-throw circle & 3-point arc
  g.beginPath();
  g.arc(796, 256, 64, 0, Math.PI * 2);
  g.stroke();

  g.beginPath();
  g.arc(926, 256, 198, Math.PI * 0.56, Math.PI * 1.44);
  g.stroke();

  // Secondary teal volleyball court markings
  g.strokeStyle = 'rgba(32, 132, 118, 0.78)';
  g.lineWidth = 4;
  g.strokeRect(330, 82, 570, 348);

  const map = finishTex(c, anisotropy, true, 1, 1);
  map.wrapS = THREE.ClampToEdgeWrapping;
  map.wrapT = THREE.ClampToEdgeWrapping;
  const bump = finishTex(bc, anisotropy, false, 1, 1);
  bump.wrapS = THREE.ClampToEdgeWrapping;
  bump.wrapT = THREE.ClampToEdgeWrapping;
  return { map, bump };
}

export function createInteriorTextureBundle(anisotropy: number): InteriorTextureBundle {
  const tatami = buildTatamiTextures(anisotropy);
  const hinoki = buildHinokiFloorTextures(anisotropy);
  const fusumaArtMap = buildFusumaArtTexture(anisotropy);
  const kakejikuScrollMap = buildKakejikuScrollTexture(anisotropy);
  const labConsoleMap = buildLabConsoleTexture(anisotropy);
  const labTile = buildLabTileTextures(anisotropy);
  const schoolGreenTile = buildSchoolGreenTileTextures(anisotropy);
  const schoolRooftop = buildSchoolRooftopTextures(anisotropy);
  const schoolChalkboardMap = buildSchoolChalkboardTexture(anisotropy);
  const schoolBulletinMap = buildSchoolBulletinTexture(anisotropy);
  const schoolSign13Map = buildSchoolSign13Texture(anisotropy);
  const schoolEyeChartMap = buildSchoolEyeChartTexture(anisotropy);
  const schoolGymCourt = buildSchoolGymCourtTextures(anisotropy);

  const all = [
    tatami.map,
    tatami.bump,
    hinoki.map,
    hinoki.bump,
    fusumaArtMap,
    kakejikuScrollMap,
    labConsoleMap,
    labTile.map,
    labTile.bump,
    schoolGreenTile.map,
    schoolGreenTile.bump,
    schoolRooftop.map,
    schoolRooftop.bump,
    schoolChalkboardMap,
    schoolBulletinMap,
    schoolSign13Map,
    schoolEyeChartMap,
    schoolGymCourt.map,
    schoolGymCourt.bump,
  ];

  return {
    tatamiMap: tatami.map,
    tatamiBump: tatami.bump,
    hinokiFloorMap: hinoki.map,
    hinokiFloorBump: hinoki.bump,
    fusumaArtMap,
    kakejikuScrollMap,
    labConsoleMap,
    labTileMap: labTile.map,
    labTileBump: labTile.bump,
    schoolGreenTileMap: schoolGreenTile.map,
    schoolGreenTileBump: schoolGreenTile.bump,
    schoolRooftopMap: schoolRooftop.map,
    schoolRooftopBump: schoolRooftop.bump,
    schoolChalkboardMap,
    schoolBulletinMap,
    schoolSign13Map,
    schoolEyeChartMap,
    schoolGymCourtMap: schoolGymCourt.map,
    schoolGymCourtBump: schoolGymCourt.bump,
    dispose: () => {
      for (const t of all) t.dispose();
    },
  };
}
