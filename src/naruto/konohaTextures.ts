import * as THREE from 'three';

export interface KonohaTextureBundle {
  plasterWallColor: THREE.CanvasTexture;
  plasterWallBump: THREE.CanvasTexture;
  vermilionWallColor: THREE.CanvasTexture;
  vermilionRoofColor: THREE.CanvasTexture;
  vermilionRoofBump: THREE.CanvasTexture;
  blueRoofColor: THREE.CanvasTexture;
  greenRoofColor: THREE.CanvasTexture;
  slateRoofColor: THREE.CanvasTexture;
  hokageRockColor: THREE.CanvasTexture;
  hokageRockBump: THREE.CanvasTexture;
  cobbleStreetColor: THREE.CanvasTexture;
  cobbleStreetBump: THREE.CanvasTexture;
  woodTimberColor: THREE.CanvasTexture;
  shojiWindowColor: THREE.CanvasTexture;
  fireCrestColor: THREE.CanvasTexture;
  konohaGatePlaqueColor: THREE.CanvasTexture;
  gateDoorLeftColor: THREE.CanvasTexture;
  gateDoorRightColor: THREE.CanvasTexture;
  konohaBannerColor: THREE.CanvasTexture;
  signIchirakuColor: THREE.CanvasTexture;
  signDangoColor: THREE.CanvasTexture;
  signYakinikuColor: THREE.CanvasTexture;
  signToolShopColor: THREE.CanvasTexture;
  signFlowerShopColor: THREE.CanvasTexture;
  signSentoColor: THREE.CanvasTexture;
  signIzakayaColor: THREE.CanvasTexture;
  signBookstoreColor: THREE.CanvasTexture;
  signGeneralStoreColor: THREE.CanvasTexture;
  signMerchantArcadeColor: THREE.CanvasTexture;
  dispose: () => void;
}

function makeCanvas(w: number, h: number): [HTMLCanvasElement, CanvasRenderingContext2D | null] {
  if (typeof document === 'undefined') {
    return [{} as HTMLCanvasElement, null];
  }
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  return [c, c.getContext('2d')];
}

function seededNoise(seed: number): () => number {
  let s = seed >>> 0;
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 0xffffffff;
  };
}

function toTex(
  canvas: HTMLCanvasElement,
  aniso: number,
  isColor = true,
  repeatX = 1,
  repeatY = 1,
): THREE.CanvasTexture {
  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(repeatX, repeatY);
  tex.anisotropy = Math.max(1, aniso);
  tex.colorSpace = isColor ? THREE.SRGBColorSpace : THREE.NoColorSpace;
  tex.needsUpdate = true;
  return tex;
}

function drawKonohaLeafSpiral(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  r: number,
  strokeStyle: string,
  lineWidth: number,
): void {
  ctx.save();
  ctx.strokeStyle = strokeStyle;
  ctx.lineWidth = lineWidth;
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';

  ctx.beginPath();
  const turns = 2.15;
  const steps = 64;
  for (let i = 0; i <= steps; i++) {
    const t = i / steps;
    const ang = t * Math.PI * 2 * turns - Math.PI * 0.25;
    const rad = t * r * 0.78;
    const x = cx + Math.cos(ang) * rad;
    const y = cy + Math.sin(ang) * rad;
    if (i === 0) ctx.moveTo(x, y);
    else ctx.lineTo(x, y);
  }
  ctx.lineTo(cx + r * 0.98, cy - r * 0.56);
  ctx.stroke();

  ctx.beginPath();
  ctx.moveTo(cx - r * 0.52, cy + r * 0.54);
  ctx.lineTo(cx - r * 1.02, cy + r * 0.78);
  ctx.lineTo(cx + r * 0.14, cy + r * 0.78);
  ctx.stroke();
  ctx.restore();
}

export function createKonohaTextureBundle(maxAnisotropy = 4): KonohaTextureBundle {
  const all: THREE.CanvasTexture[] = [];
  const register = (
    c: HTMLCanvasElement,
    isColor = true,
    rx = 1,
    ry = 1,
  ): THREE.CanvasTexture => {
    const t = toTex(c, maxAnisotropy, isColor, rx, ry);
    all.push(t);
    return t;
  };

  // 1. Weathered Japanese Stucco & Lime-Plaster Wall (512x512 hand-painted anime background patina)
  const [plasterC, plasterCtx] = makeCanvas(512, 512);
  const [plasterBC, plasterBCtx] = makeCanvas(512, 512);
  if (plasterCtx && plasterBCtx) {
    const rand = seededNoise(4101);
    plasterCtx.fillStyle = '#cfc3af';
    plasterCtx.fillRect(0, 0, 512, 512);
    plasterBCtx.fillStyle = '#808080';
    plasterBCtx.fillRect(0, 0, 512, 512);

    const bandTones = ['#d4c8b4', '#c8bba6', '#d8ccb9', '#c3b6a0', '#cec2ae'];
    let y = 0;
    while (y < 512) {
      const h = 28 + Math.floor(rand() * 24);
      plasterCtx.fillStyle = bandTones[Math.floor(rand() * bandTones.length)];
      plasterCtx.fillRect(0, y, 512, h);

      // Horizontal lath mortar groove + sunlit lime edge
      plasterCtx.fillStyle = 'rgba(54, 45, 36, 0.34)';
      plasterCtx.fillRect(0, y + h - 3, 512, 3);
      plasterCtx.fillStyle = 'rgba(245, 238, 224, 0.22)';
      plasterCtx.fillRect(0, y, 512, 2);

      plasterBCtx.fillStyle = '#4e4e4e';
      plasterBCtx.fillRect(0, y + h - 3, 512, 3);
      plasterBCtx.fillStyle = '#a8a8a8';
      plasterBCtx.fillRect(0, y, 512, 2);
      y += h;
    }

    // Hand-painted weathered mineral grain, rain-drip streaks & subtle lower moss patina
    for (let i = 0; i < 680; i++) {
      const px = rand() * 512;
      const py = rand() * 512;
      const w = 8 + rand() * 28;
      const h = 3 + rand() * 8;
      const r = rand();
      plasterCtx.fillStyle =
        r < 0.45
          ? 'rgba(68, 58, 46, 0.14)'
          : r < 0.85
            ? 'rgba(238, 230, 214, 0.13)'
            : 'rgba(78, 92, 64, 0.11)';
      plasterCtx.fillRect(px, py, w, h);

      plasterBCtx.fillStyle = r < 0.5 ? '#6c6c6c' : '#949494';
      plasterBCtx.fillRect(px, py, w * 0.7, h);
    }
  }
  const plasterWallColor = register(plasterC, true, 2, 2);
  const plasterWallBump = register(plasterBC, false, 2, 2);

  // 2. Weathered Earthen Terracotta-Crimson Mansion Masonry (Hokage Palace grounded brick-crimson)
  const [vermWallC, vermWallCtx] = makeCanvas(512, 512);
  if (vermWallCtx) {
    const rand = seededNoise(4207);
    vermWallCtx.fillStyle = '#8f3f31';
    vermWallCtx.fillRect(0, 0, 512, 512);

    const crimsonCourses = ['#944334', '#86392b', '#9c4a3b', '#7e3427', '#8d3e30'];
    let y = 0;
    let row = 0;
    while (y < 512) {
      const h = 24 + (row % 2) * 8;
      vermWallCtx.fillStyle = crimsonCourses[row % crimsonCourses.length];
      vermWallCtx.fillRect(0, y, 512, h);

      vermWallCtx.fillStyle = 'rgba(38, 14, 10, 0.48)';
      vermWallCtx.fillRect(0, y + h - 3, 512, 3);
      vermWallCtx.fillStyle = 'rgba(218, 148, 124, 0.18)';
      vermWallCtx.fillRect(0, y, 512, 2);

      // Staggered ashlar masonry vertical joints
      for (let x = (row % 2) * 32; x < 512; x += 64) {
        vermWallCtx.fillStyle = 'rgba(42, 16, 12, 0.34)';
        vermWallCtx.fillRect(x, y, 2, h);
      }
      y += h;
      row++;
    }

    for (let i = 0; i < 480; i++) {
      const px = rand() * 512;
      const py = rand() * 512;
      vermWallCtx.fillStyle =
        rand() > 0.5 ? 'rgba(44, 18, 14, 0.15)' : 'rgba(210, 142, 118, 0.11)';
      vermWallCtx.fillRect(px, py, 10 + rand() * 24, 3 + rand() * 6);
    }
  }
  const vermilionWallColor = register(vermWallC, true, 2, 2);

  // 3. 512x512 Sculpted Ceramic Kawara Roof Tiles (Terracotta-Rust, Slate-Indigo, Moss-Jade, Charcoal-Iron)
  const makeRoofTileCanvas = (
    c0: string,
    cMid1: string,
    cMid2: string,
    c1: string,
    seed: number,
  ): HTMLCanvasElement => {
    const [c, ctx] = makeCanvas(512, 512);
    if (ctx) {
      const rand = seededNoise(seed);
      ctx.fillStyle = cMid2;
      ctx.fillRect(0, 0, 512, 512);

      // Sculpted cylindrical kawara tile ribs + dark mortar channels (exact match to Iwa/Kiri quality)
      for (let x = 0; x < 512; x += 32) {
        const grad = ctx.createLinearGradient(x, 0, x + 32, 0);
        grad.addColorStop(0, c0);
        grad.addColorStop(0.34, cMid1);
        grad.addColorStop(0.74, cMid2);
        grad.addColorStop(1, c1);
        ctx.fillStyle = grad;
        ctx.fillRect(x, 0, 32, 512);
      }

      // Horizontal overlapping tile lip shadows & highlights
      for (let y = 0; y < 512; y += 42) {
        ctx.fillStyle = 'rgba(20, 16, 14, 0.52)';
        ctx.fillRect(0, y, 512, 5);
        ctx.fillStyle = 'rgba(235, 224, 210, 0.16)';
        ctx.fillRect(0, y + 5, 512, 2);
      }

      // Hand-painted weathered mineral soot & lichen patina
      for (let i = 0; i < 320; i++) {
        ctx.fillStyle = rand() > 0.52 ? 'rgba(215, 198, 180, 0.1)' : 'rgba(24, 20, 18, 0.16)';
        ctx.fillRect(rand() * 512, rand() * 512, 10 + rand() * 26, 3 + rand() * 6);
      }
    }
    return c;
  };

  const makeRoofBumpCanvas = (): HTMLCanvasElement => {
    const [bc, bctx] = makeCanvas(512, 512);
    if (bctx) {
      bctx.fillStyle = '#808080';
      bctx.fillRect(0, 0, 512, 512);
      for (let x = 0; x < 512; x += 32) {
        bctx.fillStyle = '#bcbcbc';
        bctx.fillRect(x + 8, 0, 16, 512);
        bctx.fillStyle = '#3c3c3c';
        bctx.fillRect(x, 0, 6, 512);
      }
      for (let y = 0; y < 512; y += 42) {
        bctx.fillStyle = '#343434';
        bctx.fillRect(0, y, 512, 5);
      }
    }
    return bc;
  };

  const vermilionRoofColor = register(
    makeRoofTileCanvas('#562318', '#984835', '#823b2b', '#4a1d14', 4301),
    true,
    3,
    3,
  );
  const vermilionRoofBump = register(makeRoofBumpCanvas(), false, 3, 3);

  const blueRoofColor = register(
    makeRoofTileCanvas('#213040', '#4a657d', '#3a5166', '#1b2736', 4309),
    true,
    3,
    3,
  );
  const greenRoofColor = register(
    makeRoofTileCanvas('#223628', '#4f6e56', '#3f5b46', '#1c2d21', 4317),
    true,
    3,
    3,
  );
  const slateRoofColor = register(
    makeRoofTileCanvas('#23262c', '#525761', '#41454e', '#1c1f24', 4325),
    true,
    3,
    3,
  );

  // 4. Hokage Monument & Wilderness Stylized Limestone/Sandstone Rock + Faceted Mineral Bump (512x512)
  const [rockC, rockCtx] = makeCanvas(512, 512);
  const [rockBC, rockBCtx] = makeCanvas(512, 512);
  if (rockCtx && rockBCtx) {
    const rand = seededNoise(4409);
    rockCtx.fillStyle = '#c4ab89';
    rockCtx.fillRect(0, 0, 512, 512);
    rockBCtx.fillStyle = '#808080';
    rockBCtx.fillRect(0, 0, 512, 512);

    // Broad warm mineral color planes (angled polygonal slabs, no harsh horizontal stripes)
    const facetTones = ['#cdb694', '#bca27f', '#d5be9d', '#b39875', '#c8b08e', '#a98e6b'];
    for (let i = 0; i < 64; i++) {
      const cx = rand() * 512;
      const cy = rand() * 512;
      const w = 55 + rand() * 115;
      const h = 38 + rand() * 88;
      rockCtx.save();
      rockCtx.translate(cx, cy);
      rockCtx.rotate((rand() - 0.5) * 0.55);
      rockCtx.fillStyle = facetTones[Math.floor(rand() * facetTones.length)];
      rockCtx.globalAlpha = 0.28 + rand() * 0.24;
      rockCtx.beginPath();
      rockCtx.moveTo(-w * 0.5, -h * 0.35);
      rockCtx.lineTo(w * 0.35, -h * 0.5);
      rockCtx.lineTo(w * 0.5, h * 0.3);
      rockCtx.lineTo(-w * 0.25, h * 0.5);
      rockCtx.closePath();
      rockCtx.fill();
      rockCtx.restore();

      rockBCtx.save();
      rockBCtx.translate(cx, cy);
      rockBCtx.rotate((rand() - 0.5) * 0.55);
      rockBCtx.fillStyle = i % 2 === 0 ? '#9c9c9c' : '#646464';
      rockBCtx.globalAlpha = 0.26;
      rockBCtx.fillRect(-w * 0.4, -h * 0.4, w * 0.8, h * 0.8);
      rockBCtx.restore();
    }
    rockCtx.globalAlpha = 1;
    rockBCtx.globalAlpha = 1;

    // Subtle organic angled rock fracture veins & weathering creases
    for (let k = 0; k < 28; k++) {
      const sx = rand() * 512;
      const sy = rand() * 512;
      const len = 36 + rand() * 96;
      const ang = (rand() > 0.4 ? Math.PI * 0.5 : 0) + (rand() - 0.5) * 0.75;
      const mx = sx + Math.cos(ang) * len * 0.5 + (rand() - 0.5) * 14;
      const my = sy + Math.sin(ang) * len * 0.5 + (rand() - 0.5) * 14;
      const ex = sx + Math.cos(ang) * len;
      const ey = sy + Math.sin(ang) * len;

      rockCtx.strokeStyle = 'rgba(72, 56, 40, 0.26)';
      rockCtx.lineWidth = 1.2 + rand() * 1.4;
      rockCtx.beginPath();
      rockCtx.moveTo(sx, sy);
      rockCtx.lineTo(mx, my);
      rockCtx.lineTo(ex, ey);
      rockCtx.stroke();

      rockCtx.strokeStyle = 'rgba(242, 228, 206, 0.22)';
      rockCtx.lineWidth = 1;
      rockCtx.beginPath();
      rockCtx.moveTo(sx + 1.5, sy + 1.5);
      rockCtx.lineTo(mx + 1.5, my + 1.5);
      rockCtx.lineTo(ex + 1.5, ey + 1.5);
      rockCtx.stroke();

      rockBCtx.strokeStyle = '#484848';
      rockBCtx.lineWidth = 2;
      rockBCtx.beginPath();
      rockBCtx.moveTo(sx, sy);
      rockBCtx.lineTo(mx, my);
      rockBCtx.lineTo(ex, ey);
      rockBCtx.stroke();
    }

    // Fine mineral grit & subtle lichen speckles
    for (let i = 0; i < 380; i++) {
      const px = rand() * 512;
      const py = rand() * 512;
      const r = rand();
      rockCtx.fillStyle =
        r < 0.45
          ? 'rgba(78, 60, 44, 0.14)'
          : r < 0.85
            ? 'rgba(238, 222, 198, 0.14)'
            : 'rgba(84, 102, 66, 0.11)';
      rockCtx.beginPath();
      rockCtx.ellipse(px, py, 4 + rand() * 14, 3 + rand() * 9, rand() * Math.PI, 0, Math.PI * 2);
      rockCtx.fill();
    }
  }
  const hokageRockColor = register(rockC, true, 2, 2);
  const hokageRockBump = register(rockBC, false, 2, 2);

  // 5. Weathered Stone Cobble & Flagstone Village Plaza Floor (512x512, grounded grey-taupe stone)
  const [streetC, streetCtx] = makeCanvas(512, 512);
  const [streetBC, streetBCtx] = makeCanvas(512, 512);
  if (streetCtx && streetBCtx) {
    const rand = seededNoise(4513);
    streetCtx.fillStyle = '#8c8377';
    streetCtx.fillRect(0, 0, 512, 512);
    streetBCtx.fillStyle = '#4a4a4a';
    streetBCtx.fillRect(0, 0, 512, 512);

    const stoneTones = ['#988f82', '#8a8175', '#a1988a', '#837a6e', '#92897c'];
    const rowH = 32;
    for (let y = 0; y < 512; y += rowH) {
      const shift = ((y / rowH) % 2) * 32;
      for (let x = 0; x < 512; x += 64) {
        const bx = (x + shift) % 512;
        streetCtx.fillStyle = stoneTones[Math.floor(rand() * stoneTones.length)];
        streetCtx.fillRect(bx + 2, y + 2, 60, rowH - 4);
        streetCtx.fillStyle = 'rgba(226, 218, 204, 0.18)';
        streetCtx.fillRect(bx + 2, y + 2, 60, 2);
        streetCtx.fillStyle = 'rgba(34, 29, 25, 0.44)';
        streetCtx.fillRect(bx + 2, y + rowH - 4, 60, 2);

        streetBCtx.fillStyle = '#a4a4a4';
        streetBCtx.fillRect(bx + 3, y + 3, 58, rowH - 6);
      }
    }

    // Subtle moss & earth in flagstone joints
    for (let i = 0; i < 420; i++) {
      streetCtx.fillStyle =
        rand() > 0.55 ? 'rgba(68, 84, 54, 0.14)' : 'rgba(42, 36, 31, 0.15)';
      streetCtx.fillRect(rand() * 512, rand() * 512, 8 + rand() * 22, 3 + rand() * 6);
    }
  }
  const cobbleStreetColor = register(streetC, true, 3, 3);
  const cobbleStreetBump = register(streetBC, false, 3, 3);

  // 6. Aged Cedar & Hinoki Structural Timber (512x512 rich dark walnut/cedar planks)
  const [woodC, woodCtx] = makeCanvas(512, 512);
  if (woodCtx) {
    const rand = seededNoise(4621);
    woodCtx.fillStyle = '#5c412c';
    woodCtx.fillRect(0, 0, 512, 512);
    for (let y = 0; y < 512; y += 32) {
      woodCtx.fillStyle = y % 64 === 0 ? '#654832' : '#543b27';
      woodCtx.fillRect(0, y, 512, 30);
      woodCtx.fillStyle = 'rgba(24, 14, 8, 0.52)';
      woodCtx.fillRect(0, y + 30, 512, 2);
      woodCtx.fillStyle = 'rgba(186, 146, 108, 0.14)';
      woodCtx.fillRect(0, y, 512, 2);
    }
    for (let i = 0; i < 380; i++) {
      woodCtx.fillStyle = rand() > 0.5 ? 'rgba(28, 16, 9, 0.18)' : 'rgba(175, 132, 92, 0.1)';
      woodCtx.fillRect(rand() * 512, rand() * 512, 18 + rand() * 44, 2 + rand() * 3);
    }
  }
  const woodTimberColor = register(woodC, true, 2, 2);

  // 7. Glowing Japanese Shoji & Kumiko Timber-Lattice Window Band (512x512)
  const [winC, winCtx] = makeCanvas(512, 512);
  if (winCtx) {
    const g = winCtx.createLinearGradient(0, 0, 0, 512);
    g.addColorStop(0, '#ead8b4');
    g.addColorStop(0.5, '#dfb874');
    g.addColorStop(1, '#e6cfa2');
    winCtx.fillStyle = g;
    winCtx.fillRect(0, 0, 512, 512);

    for (let y = 0; y < 512; y += 64) {
      for (let x = 0; x < 512; x += 64) {
        winCtx.fillStyle =
          (x + y) % 128 === 0 ? 'rgba(255, 246, 224, 0.28)' : 'rgba(182, 114, 42, 0.16)';
        winCtx.fillRect(x + 6, y + 6, 52, 52);
      }
    }

    // Dark aged cedar shoji mullions
    winCtx.fillStyle = '#382314';
    for (let x = 0; x < 512; x += 64) {
      winCtx.fillRect(x, 0, 7, 512);
    }
    for (let y = 0; y < 512; y += 64) {
      winCtx.fillRect(0, y, 512, 7);
    }
  }
  const shojiWindowColor = register(winC, true, 3, 3);

  // 8. Hokage Mansion '火' (Fire) Crest Medallion
  const [fireC, fireCtx] = makeCanvas(256, 256);
  if (fireCtx) {
    fireCtx.fillStyle = '#e8dfd0';
    fireCtx.fillRect(0, 0, 256, 256);
    fireCtx.strokeStyle = '#962c20';
    fireCtx.lineWidth = 16;
    fireCtx.beginPath();
    fireCtx.arc(128, 128, 110, 0, Math.PI * 2);
    fireCtx.stroke();

    fireCtx.fillStyle = '#8e2418';
    fireCtx.font = 'bold 148px serif';
    fireCtx.textAlign = 'center';
    fireCtx.textBaseline = 'middle';
    fireCtx.fillText('火', 128, 134);
  }
  const fireCrestColor = register(fireC, true, 1, 1);

  // 9. Konoha Main Gate Lintel Plaque: "忍  [Leaf Spiral]  忍"
  const [plaqueC, plaqueCtx] = makeCanvas(512, 128);
  if (plaqueCtx) {
    plaqueCtx.fillStyle = '#cdc3b2';
    plaqueCtx.fillRect(0, 0, 512, 128);
    plaqueCtx.strokeStyle = '#4c443b';
    plaqueCtx.lineWidth = 8;
    plaqueCtx.strokeRect(6, 6, 500, 116);

    drawKonohaLeafSpiral(plaqueCtx, 256, 64, 38, '#231f1c', 7);

    plaqueCtx.fillStyle = '#231f1c';
    plaqueCtx.font = 'bold 74px serif';
    plaqueCtx.textAlign = 'center';
    plaqueCtx.textBaseline = 'middle';
    plaqueCtx.fillText('忍', 112, 68);
    plaqueCtx.fillText('忍', 400, 68);
  }
  const konohaGatePlaqueColor = register(plaqueC, true, 1, 1);

  // 10 & 11. Iconic Konoha Main Gate Green Doors with Crimson 'あ' (Left) and 'ん' (Right)
  const makeGateDoorTex = (hiragana: string): HTMLCanvasElement => {
    const [c, ctx] = makeCanvas(256, 512);
    if (ctx) {
      ctx.fillStyle = '#466647';
      ctx.fillRect(0, 0, 256, 512);
      for (let x = 0; x < 256; x += 24) {
        ctx.fillStyle = x % 48 === 0 ? 'rgba(255,255,255,0.06)' : 'rgba(15,32,16,0.18)';
        ctx.fillRect(x, 0, 12, 512);
        ctx.fillStyle = 'rgba(16,32,18,0.42)';
        ctx.fillRect(x, 0, 2, 512);
      }
      for (const y of [16, 172, 336, 488]) {
        ctx.fillStyle = '#385439';
        ctx.fillRect(0, y, 256, 18);
        ctx.fillStyle = 'rgba(14,28,15,0.48)';
        ctx.fillRect(0, y + 16, 256, 3);
      }
      ctx.fillStyle = '#98241a';
      ctx.font = 'bold 250px serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(hiragana, 128, 266);
    }
    return c;
  };
  const gateDoorLeftColor = register(makeGateDoorTex('あ'), true, 1, 1);
  const gateDoorRightColor = register(makeGateDoorTex('ん'), true, 1, 1);

  // 12. Konoha Vertical Ceremonial Banner
  const [bannerC, bannerCtx] = makeCanvas(128, 256);
  if (bannerCtx) {
    bannerCtx.fillStyle = '#942e22';
    bannerCtx.fillRect(0, 0, 128, 256);
    bannerCtx.fillStyle = '#e8dfd0';
    bannerCtx.fillRect(14, 14, 100, 228);
    bannerCtx.strokeStyle = '#942e22';
    bannerCtx.lineWidth = 4;
    bannerCtx.strokeRect(20, 20, 88, 216);
    drawKonohaLeafSpiral(bannerCtx, 64, 96, 32, '#942e22', 6);
    bannerCtx.fillStyle = '#241e1a';
    bannerCtx.font = 'bold 48px serif';
    bannerCtx.textAlign = 'center';
    bannerCtx.textBaseline = 'middle';
    bannerCtx.fillText('火', 64, 182);
  }
  const konohaBannerColor = register(bannerC, true, 1, 1);

  // 13–22. Commercial District Shop Signboards
  const makeSignTex = (
    bgHex: string,
    borderHex: string,
    textHex: string,
    mainText: string,
    subText: string,
  ): HTMLCanvasElement => {
    const [c, ctx] = makeCanvas(256, 96);
    if (ctx) {
      ctx.fillStyle = bgHex;
      ctx.fillRect(0, 0, 256, 96);
      ctx.strokeStyle = borderHex;
      ctx.lineWidth = 8;
      ctx.strokeRect(8, 8, 240, 80);
      ctx.fillStyle = textHex;
      ctx.font = 'bold 38px serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(mainText, 128, 41, 212);
      ctx.font = 'bold 17px sans-serif';
      ctx.fillText(subText, 128, 72, 212);
    }
    return c;
  };

  const signIchirakuColor = register(
    makeSignTex('#ebe2d0', '#962e22', '#221c18', '一楽ラーメン', 'ICHIRAKU RAMEN'),
  );
  const signDangoColor = register(
    makeSignTex('#e8dcc6', '#466842', '#7d261c', '甘味処・だんご', 'KONOHA DANGO TEA'),
  );
  const signYakinikuColor = register(
    makeSignTex('#321c14', '#c48432', '#f2dcb0', '焼肉 Q', 'YAKINIKU Q BBQ'),
  );
  const signToolShopColor = register(
    makeSignTex('#233242', '#b8903c', '#eae2d2', '忍具・テンテン', 'SHINOBI WEAPONS'),
  );
  const signFlowerShopColor = register(
    makeSignTex('#e8e0d2', '#3f6e4c', '#8e2d48', '山中花店', 'YAMANAKA FLOWERS'),
  );
  const signSentoColor = register(
    makeSignTex('#e2e8ec', '#2b4f73', '#98281e', '木ノ葉湯・ゆ', 'KONOHA HOT BATH'),
  );
  const signIzakayaColor = register(
    makeSignTex('#281712', '#a83a28', '#eed6a4', '居酒屋・木ノ葉', 'SHINOBI IZAKAYA'),
  );
  const signBookstoreColor = register(
    makeSignTex('#e6dfd0', '#2b4c73', '#222634', '木ノ葉書房', 'BOOKS & SCROLLS'),
  );
  const signGeneralStoreColor = register(
    makeSignTex('#e8e0cc', '#366442', '#8e2c1e', '木ノ葉青果・雑貨', 'KONOHA MARKET'),
  );
  const signMerchantArcadeColor = register(
    makeSignTex('#742018', '#c89a3e', '#f2e8d0', '木ノ葉商業組合', 'MERCHANT GUILD'),
  );

  return {
    plasterWallColor,
    plasterWallBump,
    vermilionWallColor,
    vermilionRoofColor,
    vermilionRoofBump,
    blueRoofColor,
    greenRoofColor,
    slateRoofColor,
    hokageRockColor,
    hokageRockBump,
    cobbleStreetColor,
    cobbleStreetBump,
    woodTimberColor,
    shojiWindowColor,
    fireCrestColor,
    konohaGatePlaqueColor,
    gateDoorLeftColor,
    gateDoorRightColor,
    konohaBannerColor,
    signIchirakuColor,
    signDangoColor,
    signYakinikuColor,
    signToolShopColor,
    signFlowerShopColor,
    signSentoColor,
    signIzakayaColor,
    signBookstoreColor,
    signGeneralStoreColor,
    signMerchantArcadeColor,
    dispose() {
      for (const t of all) t.dispose();
    },
  };
}
