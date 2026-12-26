import * as THREE from 'three';

export interface NarutoTextureBundle {
  kumoBlueRibbedMap: THREE.CanvasTexture;
  kumoBlueRibbedBump: THREE.CanvasTexture;
  kumoGoldWindowMap: THREE.CanvasTexture;
  kumoOliveFlaredMap: THREE.CanvasTexture;
  kumoRockCragMap: THREE.CanvasTexture;
  kumoRockCragBump: THREE.CanvasTexture;
  kumoOchrePanelMap: THREE.CanvasTexture;
  kumoBoardwalkMap: THREE.CanvasTexture;
  kumoRaikageKanjiMap: THREE.CanvasTexture;
  kumoOfficeCarpetMap: THREE.CanvasTexture;
  kumoCanyonGroundMap: THREE.CanvasTexture;
  kumoRoofRibMap: THREE.CanvasTexture;
  // Starter textures for Leaf / Sand / Mist
  leafRoofMap: THREE.CanvasTexture;
  leafKanjiMap: THREE.CanvasTexture;
  sunaClayMap: THREE.CanvasTexture;
  sunaKanjiMap: THREE.CanvasTexture;
  mistSlateMap: THREE.CanvasTexture;
  mistKanjiMap: THREE.CanvasTexture;
  dispose: () => void;
}

function makeCanvas(w: number, h: number): [HTMLCanvasElement | null, CanvasRenderingContext2D | null] {
  if (typeof document === 'undefined') return [null, null];
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  return [c, c.getContext('2d')];
}

function finishTexture(
  canvas: HTMLCanvasElement | null,
  opts: { repeatX?: number; repeatY?: number; isColor?: boolean; maxAniso?: number } = {},
): THREE.CanvasTexture {
  const tex = canvas
    ? new THREE.CanvasTexture(canvas)
    : new THREE.CanvasTexture(
        (() => {
          // Headless Node fallback for geometry tests
          return { width: 4, height: 4 } as unknown as HTMLCanvasElement;
        })(),
      );
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  if (opts.repeatX || opts.repeatY) {
    tex.repeat.set(opts.repeatX ?? 1, opts.repeatY ?? 1);
  }
  tex.colorSpace = opts.isColor === false ? THREE.NoColorSpace : THREE.SRGBColorSpace;
  tex.anisotropy = opts.maxAniso ?? 4;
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
 * Generates crisp anime-painted procedural textures for Kumogakure (Hidden Cloud)
 * and the Leaf, Sand, and Mist starter foundations — zero external URLs or 404s.
 */
export function createNarutoTextureBundle(maxAniso = 4): NarutoTextureBundle {
  const all: THREE.CanvasTexture[] = [];
  const reg = (t: THREE.CanvasTexture) => {
    all.push(t);
    return t;
  };

  // 1. Kumo Steel-Blue Vertically-Ribbed Tower Hull (Matches Raikage Tower reference!)
  const [blueC, blueCtx] = makeCanvas(512, 512);
  const [blueBC, blueBCtx] = makeCanvas(512, 512);
  if (blueCtx && blueBCtx) {
    const grad = blueCtx.createLinearGradient(0, 0, 0, 512);
    grad.addColorStop(0, '#5a8ab4');
    grad.addColorStop(0.5, '#4776a0');
    grad.addColorStop(1, '#365d82');
    blueCtx.fillStyle = grad;
    blueCtx.fillRect(0, 0, 512, 512);

    blueBCtx.fillStyle = '#808080';
    blueBCtx.fillRect(0, 0, 512, 512);

    const rand = seededRand(401);
    // Vertical metallic ribbed paneling with subtle anime paint brush strokes
    const panels = 24;
    const pw = 512 / panels;
    for (let i = 0; i < panels; i++) {
      const x = i * pw;
      const shade = (rand() - 0.5) * 18;
      blueCtx.fillStyle = `rgba(${78 + shade}, ${126 + shade}, ${168 + shade}, 0.52)`;
      blueCtx.fillRect(x + 2, 0, pw - 4, 512);
      // Specular vertical highlight on left of rib
      blueCtx.fillStyle = 'rgba(186, 224, 248, 0.28)';
      blueCtx.fillRect(x + 3, 0, 3, 512);
      // Crisp anime ink seam
      blueCtx.fillStyle = '#1b2d42';
      blueCtx.fillRect(x, 0, 2.2, 512);

      // Matching bump map
      blueBCtx.fillStyle = '#c8c8c8';
      blueBCtx.fillRect(x + 2, 0, pw - 4, 512);
      blueBCtx.fillStyle = '#202020';
      blueBCtx.fillRect(x, 0, 2.5, 512);
    }
    // Horizontal rivet seams every 128px
    for (let y = 0; y < 512; y += 128) {
      blueCtx.fillStyle = 'rgba(20, 35, 52, 0.72)';
      blueCtx.fillRect(0, y, 512, 3);
      blueCtx.fillStyle = 'rgba(175, 214, 242, 0.35)';
      blueCtx.fillRect(0, y + 3, 512, 2);
      blueBCtx.fillStyle = '#282828';
      blueBCtx.fillRect(0, y, 512, 3);
    }
  }
  const kumoBlueRibbedMap = reg(
    finishTexture(blueC, { repeatX: 3, repeatY: 2, isColor: true, maxAniso }),
  );
  const kumoBlueRibbedBump = reg(
    finishTexture(blueBC, { repeatX: 3, repeatY: 2, isColor: false, maxAniso }),
  );

  // 2. Kumo Golden-Yellow Framed Multi-Pane Grid Windows (Matches Tower Bands & Office Glass)
  const [winC, winCtx] = makeCanvas(512, 256);
  if (winCtx) {
    // Deep teal-blue panoramic glass background
    const g = winCtx.createLinearGradient(0, 0, 0, 256);
    g.addColorStop(0, '#1d3646');
    g.addColorStop(0.45, '#2b5368');
    g.addColorStop(0.75, '#3b738c');
    g.addColorStop(1, '#1b3140');
    winCtx.fillStyle = g;
    winCtx.fillRect(0, 0, 512, 256);

    // Subtle diagonal glass sky reflections
    winCtx.fillStyle = 'rgba(180, 232, 250, 0.16)';
    for (let x = -120; x < 640; x += 96) {
      winCtx.beginPath();
      winCtx.moveTo(x, 256);
      winCtx.lineTo(x + 28, 256);
      winCtx.lineTo(x + 110, 0);
      winCtx.lineTo(x + 82, 0);
      winCtx.closePath();
      winCtx.fill();
    }

    // Crisp gold-ochre framing bands top & bottom
    winCtx.fillStyle = '#d3b22f';
    winCtx.fillRect(0, 0, 512, 18);
    winCtx.fillRect(0, 238, 512, 18);
    // Horizontal golden mullion bars
    winCtx.fillRect(0, 82, 512, 10);
    winCtx.fillRect(0, 164, 512, 10);
    // Vertical golden mullions
    for (let x = 0; x < 512; x += 32) {
      winCtx.fillStyle = '#d8b734';
      winCtx.fillRect(x, 0, 7, 256);
      winCtx.fillStyle = '#18242e';
      winCtx.fillRect(x + 7, 0, 2, 256);
    }
    // Ink outline borders
    winCtx.fillStyle = '#16202a';
    winCtx.fillRect(0, 18, 512, 2.5);
    winCtx.fillRect(0, 236, 512, 2.5);
  }
  const kumoGoldWindowMap = reg(
    finishTexture(winC, { repeatX: 4, repeatY: 1, isColor: true, maxAniso }),
  );

  // 3. Kumo Olive-Sage Ribbed Cliff Ring Platform Hull (Matches Foreground Ring Terraces)
  const [olC, olCtx] = makeCanvas(512, 512);
  if (olCtx) {
    const grad = olCtx.createLinearGradient(0, 0, 0, 512);
    grad.addColorStop(0, '#788464');
    grad.addColorStop(0.55, '#5a6648');
    grad.addColorStop(1, '#3f4a33');
    olCtx.fillStyle = grad;
    olCtx.fillRect(0, 0, 512, 512);

    const panels = 20;
    const pw = 512 / panels;
    for (let i = 0; i < panels; i++) {
      const x = i * pw;
      olCtx.fillStyle = i % 2 === 0 ? 'rgba(130, 144, 106, 0.25)' : 'rgba(40, 48, 30, 0.18)';
      olCtx.fillRect(x + 2, 0, pw - 3, 512);
      olCtx.fillStyle = '#252d1e';
      olCtx.fillRect(x, 0, 2.5, 512);
    }
    // Horizontal structural rings + recessed dark windows along mid-band
    for (const y of [0, 140, 290, 420]) {
      olCtx.fillStyle = '#8b9575';
      olCtx.fillRect(0, y, 512, 12);
      olCtx.fillStyle = '#22291c';
      olCtx.fillRect(0, y + 12, 512, 3);
    }
    // Small lit terrace gallery windows
    for (let i = 0; i < panels; i++) {
      const x = i * pw + 5;
      olCtx.fillStyle = '#223338';
      olCtx.fillRect(x, 168, pw - 10, 42);
      olCtx.fillStyle = 'rgba(218, 206, 134, 0.35)';
      olCtx.fillRect(x + 2, 170, pw - 14, 12);
    }
  }
  const kumoOliveFlaredMap = reg(
    finishTexture(olC, { repeatX: 3, repeatY: 1, isColor: true, maxAniso }),
  );

  // 4. Kumo Tan-Ochre Craggy Mountain Rock (Matches Karst Peaks in Panorama & Lake)
  const [rkC, rkCtx] = makeCanvas(512, 512);
  const [rkBC, rkBCtx] = makeCanvas(512, 512);
  if (rkCtx && rkBCtx) {
    rkCtx.fillStyle = '#a48a66';
    rkCtx.fillRect(0, 0, 512, 512);
    rkBCtx.fillStyle = '#808080';
    rkBCtx.fillRect(0, 0, 512, 512);

    const rand = seededRand(882);
    // Vertical cliff striations & jagged shadow facets (classic Naruto anime rock painting)
    for (let i = 0; i < 160; i++) {
      const x = rand() * 512;
      const y = rand() * 512;
      const w = 14 + rand() * 44;
      const h = 42 + rand() * 140;
      const tone = rand();
      rkCtx.fillStyle =
        tone < 0.34
          ? 'rgba(72, 56, 40, 0.42)'
          : tone < 0.72
            ? 'rgba(182, 156, 118, 0.38)'
            : 'rgba(128, 108, 82, 0.34)';
      rkCtx.beginPath();
      rkCtx.moveTo(x, y);
      rkCtx.lineTo(x + w, y + h * 0.15);
      rkCtx.lineTo(x + w * 0.72, y + h);
      rkCtx.lineTo(x - w * 0.25, y + h * 0.85);
      rkCtx.closePath();
      rkCtx.fill();

      rkBCtx.fillStyle = tone < 0.45 ? 'rgba(42,42,42,0.5)' : 'rgba(218,218,218,0.45)';
      rkBCtx.fillRect(x, y, w * 0.7, h * 0.7);
    }
    // Crisp dark ink cliff crack lines
    rkCtx.strokeStyle = 'rgba(40, 30, 20, 0.65)';
    rkCtx.lineWidth = 2.2;
    for (let i = 0; i < 42; i++) {
      let cx = rand() * 512;
      let cy = rand() * 512;
      rkCtx.beginPath();
      rkCtx.moveTo(cx, cy);
      for (let s = 0; s < 4; s++) {
        cx += (rand() - 0.5) * 26;
        cy += 18 + rand() * 34;
        rkCtx.lineTo(cx, cy);
      }
      rkCtx.stroke();
    }
    // Scattered alpine moss tufts
    for (let i = 0; i < 18; i++) {
      rkCtx.fillStyle = 'rgba(76, 108, 66, 0.55)';
      rkCtx.beginPath();
      rkCtx.ellipse(rand() * 512, rand() * 512, 10 + rand() * 18, 6 + rand() * 10, 0, 0, Math.PI * 2);
      rkCtx.fill();
    }
  }
  const kumoRockCragMap = reg(
    finishTexture(rkC, { repeatX: 2, repeatY: 2, isColor: true, maxAniso }),
  );
  const kumoRockCragBump = reg(
    finishTexture(rkBC, { repeatX: 2, repeatY: 2, isColor: false, maxAniso }),
  );

  // 5. Kumo Mustard-Ochre Panels Framed in Slate-Blue Steel (Matches Karui/Omoi/Samui Corridor Ref!)
  const [ocC, ocCtx] = makeCanvas(512, 512);
  if (ocCtx) {
    ocCtx.fillStyle = '#b99f3c';
    ocCtx.fillRect(0, 0, 512, 512);
    const rand = seededRand(515);
    // Subtle plaster mottling & weathered scuff spots
    for (let i = 0; i < 90; i++) {
      ocCtx.fillStyle =
        rand() > 0.5 ? 'rgba(214, 192, 92, 0.25)' : 'rgba(130, 108, 36, 0.22)';
      ocCtx.beginPath();
      ocCtx.arc(rand() * 512, rand() * 512, 6 + rand() * 24, 0, Math.PI * 2);
      ocCtx.fill();
    }
    // Dark slate-blue steel structural mullion grid
    const drawSteelBeam = (x: number, y: number, w: number, h: number) => {
      ocCtx.fillStyle = '#2d4759';
      ocCtx.fillRect(x, y, w, h);
      ocCtx.fillStyle = '#4e738c';
      if (w < h) ocCtx.fillRect(x + 3, y, 4, h);
      else ocCtx.fillRect(x, y + 3, w, 4);
      ocCtx.strokeStyle = '#14222c';
      ocCtx.lineWidth = 2;
      ocCtx.strokeRect(x, y, w, h);
    };
    drawSteelBeam(0, 0, 22, 512);
    drawSteelBeam(245, 0, 22, 512);
    drawSteelBeam(490, 0, 22, 512);
    drawSteelBeam(0, 0, 512, 20);
    drawSteelBeam(0, 246, 512, 18);
    drawSteelBeam(0, 492, 512, 20);
  }
  const kumoOchrePanelMap = reg(
    finishTexture(ocC, { repeatX: 1, repeatY: 1, isColor: true, maxAniso }),
  );

  // 6. Kumo Tan Boardwalk Planking (Ring Terrace Top Deck)
  const [bwC, bwCtx] = makeCanvas(512, 512);
  if (bwCtx) {
    bwCtx.fillStyle = '#c8aa86';
    bwCtx.fillRect(0, 0, 512, 512);
    const rand = seededRand(602);
    for (let y = 0; y < 512; y += 32) {
      const d = (rand() - 0.5) * 18;
      bwCtx.fillStyle = `rgb(${202 + d}, ${172 + d}, ${136 + d})`;
      bwCtx.fillRect(0, y, 512, 30);
      bwCtx.fillStyle = '#6f5940';
      bwCtx.fillRect(0, y + 30, 512, 2);
      // Plank end-joint
      const jx = ((y * 7) % 380) + 64;
      bwCtx.fillRect(jx, y, 2, 32);
    }
  }
  const kumoBoardwalkMap = reg(
    finishTexture(bwC, { repeatX: 3, repeatY: 3, isColor: true, maxAniso }),
  );

  // 7. Raikage Emblem Medallion 「雷」 (Matches Raikage_s_office_outside_2ede5a95.jpg!)
  const makeKanjiEmblem = (kanji: string, rimBg: string, ringColor: string, textColor: string) => {
    const [kc, kctx] = makeCanvas(512, 512);
    if (kctx) {
      kctx.fillStyle = rimBg;
      kctx.fillRect(0, 0, 512, 512);
      // Outer emblem ring
      kctx.fillStyle = ringColor;
      kctx.beginPath();
      kctx.arc(256, 256, 232, 0, Math.PI * 2);
      kctx.fill();
      kctx.lineWidth = 10;
      kctx.strokeStyle = '#182432';
      kctx.stroke();

      // Inner white circular plaque
      kctx.fillStyle = '#f4f6f8';
      kctx.beginPath();
      kctx.arc(256, 256, 190, 0, Math.PI * 2);
      kctx.fill();
      kctx.lineWidth = 8;
      kctx.strokeStyle = '#1a2736';
      kctx.stroke();

      // Bold brush Kanji
      kctx.fillStyle = textColor;
      kctx.font = '900 248px "Noto Sans JP", "Hiragino Kaku Gothic Pro", sans-serif';
      kctx.textAlign = 'center';
      kctx.textBaseline = 'middle';
      kctx.fillText(kanji, 256, 268);
    }
    return reg(finishTexture(kc, { repeatX: 1, repeatY: 1, isColor: true, maxAniso }));
  };

  const kumoRaikageKanjiMap = makeKanjiEmblem('雷', '#34639a', '#2e5d94', '#141920');
  const leafKanjiMap = makeKanjiEmblem('火', '#b8322a', '#9c2620', '#161616');
  const sunaKanjiMap = makeKanjiEmblem('風', '#c89b52', '#a87d38', '#1f1810');
  const mistKanjiMap = makeKanjiEmblem('水', '#2c6472', '#23535f', '#121c20');

  // 8. Raikage Office Cerulean-Teal Carpet Texture (Matches Raikage_s_office_inside_e8c0dc89.jpg!)
  const [cpC, cpCtx] = makeCanvas(512, 512);
  if (cpCtx) {
    cpCtx.fillStyle = '#4e9cb6';
    cpCtx.fillRect(0, 0, 512, 512);
    const rand = seededRand(777);
    for (let i = 0; i < 1200; i++) {
      cpCtx.fillStyle =
        rand() > 0.5 ? 'rgba(116, 192, 214, 0.24)' : 'rgba(42, 112, 136, 0.22)';
      cpCtx.fillRect(rand() * 512, rand() * 512, 4, 4);
    }
  }
  const kumoOfficeCarpetMap = reg(
    finishTexture(cpC, { repeatX: 4, repeatY: 4, isColor: true, maxAniso }),
  );

  // 9. Canyon Staging Ground (Warm compacted ochre-sand earth)
  const [grC, grCtx] = makeCanvas(512, 512);
  if (grCtx) {
    grCtx.fillStyle = '#c5a474';
    grCtx.fillRect(0, 0, 512, 512);
    const rand = seededRand(901);
    for (let i = 0; i < 240; i++) {
      grCtx.fillStyle =
        rand() > 0.5 ? 'rgba(164, 130, 86, 0.28)' : 'rgba(222, 196, 152, 0.28)';
      grCtx.beginPath();
      grCtx.ellipse(rand() * 512, rand() * 512, 12 + rand() * 34, 6 + rand() * 14, rand() * Math.PI, 0, Math.PI * 2);
      grCtx.fill();
    }
  }
  const kumoCanyonGroundMap = reg(
    finishTexture(grC, { repeatX: 6, repeatY: 6, isColor: true, maxAniso }),
  );

  // 10. Kumo Corrugated Blue Barracks Roof (Matches Staging Camp background barracks)
  const [rfC, rfCtx] = makeCanvas(512, 512);
  if (rfCtx) {
    rfCtx.fillStyle = '#2d6386';
    rfCtx.fillRect(0, 0, 512, 512);
    for (let x = 0; x < 512; x += 16) {
      rfCtx.fillStyle = '#4082aa';
      rfCtx.fillRect(x + 2, 0, 6, 512);
      rfCtx.fillStyle = '#1b3d54';
      rfCtx.fillRect(x, 0, 2, 512);
    }
  }
  const kumoRoofRibMap = reg(
    finishTexture(rfC, { repeatX: 3, repeatY: 2, isColor: true, maxAniso }),
  );

  // 11. Leaf Tile Roof
  const [lfC, lfCtx] = makeCanvas(256, 256);
  if (lfCtx) {
    lfCtx.fillStyle = '#445a54';
    lfCtx.fillRect(0, 0, 256, 256);
    for (let y = 0; y < 256; y += 32) {
      lfCtx.fillStyle = '#2c3d38';
      lfCtx.fillRect(0, y, 256, 3);
      for (let x = 0; x < 256; x += 24) {
        lfCtx.fillStyle = '#56726a';
        lfCtx.fillRect(x + 3, y + 4, 14, 24);
      }
    }
  }
  const leafRoofMap = reg(finishTexture(lfC, { repeatX: 3, repeatY: 3, isColor: true, maxAniso }));

  // 12. Suna Desert Adobe Clay
  const [snC, snCtx] = makeCanvas(256, 256);
  if (snCtx) {
    snCtx.fillStyle = '#d7b482';
    snCtx.fillRect(0, 0, 256, 256);
    const rand = seededRand(312);
    for (let i = 0; i < 140; i++) {
      snCtx.fillStyle = rand() > 0.5 ? 'rgba(182, 142, 92, 0.25)' : 'rgba(238, 214, 174, 0.28)';
      snCtx.fillRect(rand() * 256, rand() * 256, 18 + rand() * 34, 8 + rand() * 14);
    }
  }
  const sunaClayMap = reg(finishTexture(snC, { repeatX: 2, repeatY: 2, isColor: true, maxAniso }));

  // 13. Mist Coastal Slate Roof
  const [msC, msCtx] = makeCanvas(256, 256);
  if (msCtx) {
    msCtx.fillStyle = '#384c56';
    msCtx.fillRect(0, 0, 256, 256);
    for (let y = 0; y < 256; y += 24) {
      msCtx.fillStyle = '#223139';
      msCtx.fillRect(0, y, 256, 3);
      for (let x = 0; x < 256; x += 32) {
        msCtx.fillStyle = '#4c6572';
        msCtx.fillRect(x + 2, y + 3, 24, 18);
      }
    }
  }
  const mistSlateMap = reg(finishTexture(msC, { repeatX: 3, repeatY: 3, isColor: true, maxAniso }));

  return {
    kumoBlueRibbedMap,
    kumoBlueRibbedBump,
    kumoGoldWindowMap,
    kumoOliveFlaredMap,
    kumoRockCragMap,
    kumoRockCragBump,
    kumoOchrePanelMap,
    kumoBoardwalkMap,
    kumoRaikageKanjiMap,
    kumoOfficeCarpetMap,
    kumoCanyonGroundMap,
    kumoRoofRibMap,
    leafRoofMap,
    leafKanjiMap,
    sunaClayMap,
    sunaKanjiMap,
    mistSlateMap,
    mistKanjiMap,
    dispose: () => {
      for (const t of all) t.dispose();
    },
  };
}
