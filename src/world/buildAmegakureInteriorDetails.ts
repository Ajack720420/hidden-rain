import * as THREE from 'three';
import type { AmeInteriorThemeId } from './buildAmegakureInteriorStage';

export interface InteriorDetailsBuildResult {
  group: THREE.Group;
  update: (elapsedSec: number) => void;
  dispose: () => void;
}

/** Crisp vertical Japanese kakejiku hanging calligraphy scroll texture */
function makeCalligraphyScrollTexture(
  kanji: string[],
  subLabel: string,
  paperBg: string,
  inkColor: string,
  borderColor: string,
): THREE.CanvasTexture {
  const c = document.createElement('canvas');
  c.width = 160;
  c.height = 384;
  const ctx = c.getContext('2d')!;

  // Brocade border
  ctx.fillStyle = borderColor;
  ctx.fillRect(0, 0, 160, 384);
  // Inner parchment
  ctx.fillStyle = paperBg;
  ctx.fillRect(14, 28, 132, 328);
  ctx.strokeStyle = 'rgba(30, 36, 46, 0.35)';
  ctx.lineWidth = 2;
  ctx.strokeRect(18, 32, 124, 320);

  // Vertical bold kanji characters
  ctx.fillStyle = inkColor;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  const fontSize = kanji.length >= 4 ? 52 : 66;
  ctx.font = `bold ${fontSize}px serif`;
  const step = 250 / Math.max(1, kanji.length);
  const startY = 74 + step * 0.35;
  for (let i = 0; i < kanji.length; i++) {
    ctx.fillText(kanji[i], 80, startY + i * step);
  }

  // Red hanko artist seal stamp in bottom left
  ctx.fillStyle = '#c82838';
  ctx.fillRect(28, 306, 22, 22);
  ctx.fillStyle = '#f8e9dc';
  ctx.font = 'bold 12px serif';
  ctx.fillText('雨', 39, 318);

  // Subtle subtitle in bottom right
  ctx.fillStyle = 'rgba(35, 42, 54, 0.72)';
  ctx.font = 'bold 11px monospace';
  ctx.textAlign = 'right';
  ctx.fillText(subLabel, 134, 340);

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

/** Six Paths vital-link telemetry monitor texture for Pain's Sanctum left wall */
function makeSixPathsMonitorTexture(): THREE.CanvasTexture {
  const c = document.createElement('canvas');
  c.width = 384;
  c.height = 192;
  const ctx = c.getContext('2d')!;

  ctx.fillStyle = '#0c1624';
  ctx.fillRect(0, 0, 384, 192);
  ctx.strokeStyle = '#38d8f0';
  ctx.lineWidth = 3;
  ctx.strokeRect(4, 4, 376, 184);

  ctx.fillStyle = '#7ceeff';
  ctx.font = 'bold 15px monospace';
  ctx.fillText('六道監視網 · SIX PATHS CHAKRA SYNC', 16, 26);

  const paths = ['DEVA', 'ASURA', 'HUMAN', 'ANIMAL', 'PRETA', 'NARAKA'];
  for (let i = 0; i < 6; i++) {
    const col = i % 3;
    const row = Math.floor(i / 3);
    const bx = 16 + col * 120;
    const by = 40 + row * 72;
    ctx.fillStyle = 'rgba(32, 68, 96, 0.45)';
    ctx.fillRect(bx, by, 110, 62);
    ctx.strokeStyle = 'rgba(90, 220, 250, 0.5)';
    ctx.lineWidth = 1.5;
    ctx.strokeRect(bx, by, 110, 62);

    // Rinnegan concentric icon
    ctx.strokeStyle = '#b48cff';
    ctx.beginPath();
    ctx.arc(bx + 20, by + 22, 11, 0, Math.PI * 2);
    ctx.arc(bx + 20, by + 22, 6, 0, Math.PI * 2);
    ctx.stroke();

    ctx.fillStyle = '#e2f7ff';
    ctx.font = 'bold 11px monospace';
    ctx.fillText(paths[i], bx + 38, by + 20);
    ctx.fillStyle = '#5eead4';
    ctx.font = '10px monospace';
    ctx.fillText('SYNC 99%', bx + 38, by + 35);

    // Waveform
    ctx.strokeStyle = i === 0 ? '#ff5c7a' : '#4ce8ff';
    ctx.beginPath();
    for (let x = 0; x <= 96; x += 6) {
      const y = by + 51 + Math.sin(x * 0.25 + i * 1.3) * 5;
      if (x === 0) ctx.moveTo(bx + 7 + x, y);
      else ctx.lineTo(bx + 7 + x, y);
    }
    ctx.stroke();
  }

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

/** Framed bathhouse ceramic mural depicting Amegakure spires over hot spring waves */
function makeBathhouseMuralTexture(): THREE.CanvasTexture {
  const c = document.createElement('canvas');
  c.width = 384;
  c.height = 192;
  const ctx = c.getContext('2d')!;

  const grad = ctx.createLinearGradient(0, 0, 0, 192);
  grad.addColorStop(0, '#1e3a52');
  grad.addColorStop(0.55, '#3b6d88');
  grad.addColorStop(1, '#266b7a');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 384, 192);

  // Full moon behind misty Rain Village silhouette
  ctx.fillStyle = '#f8ebc8';
  ctx.beginPath();
  ctx.arc(298, 52, 24, 0, Math.PI * 2);
  ctx.fill();

  // Silhouette Amegakure needle spires
  ctx.fillStyle = '#182838';
  const spires = [
    [32, 86, 26],
    [68, 62, 30],
    [112, 42, 34],
    [164, 28, 42],
    [218, 54, 32],
    [262, 74, 28],
    [332, 64, 30],
  ];
  for (const [sx, sy, sw] of spires) {
    ctx.fillRect(sx, sy, sw, 140 - sy);
    ctx.fillRect(sx + sw * 0.44, sy - 20, 4, 22);
  }

  // Stylized teal hot-spring waves across bottom
  for (let row = 0; row < 3; row++) {
    ctx.strokeStyle = row % 2 === 0 ? '#8ef0f5' : '#58c7d4';
    ctx.lineWidth = 3;
    ctx.beginPath();
    const y0 = 136 + row * 18;
    for (let x = 0; x <= 384; x += 12) {
      const y = y0 + Math.sin(x * 0.08 + row * 1.4) * 5;
      if (x === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    }
    ctx.stroke();
  }

  // Subtle tile grout lines & kanji badge
  ctx.strokeStyle = 'rgba(255,255,255,0.12)';
  ctx.lineWidth = 1;
  for (let x = 32; x < 384; x += 32) {
    ctx.beginPath();
    ctx.moveTo(x, 0);
    ctx.lineTo(x, 192);
    ctx.stroke();
  }
  ctx.fillStyle = '#ffe9be';
  ctx.font = 'bold 18px serif';
  ctx.fillText('雨隠れの湯', 16, 30);

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

/** Framed Ramen Menu slats texture for the Canal Tenement left noodle-bar wall */
function makeRamenMenuTexture(): THREE.CanvasTexture {
  const c = document.createElement('canvas');
  c.width = 256;
  c.height = 160;
  const ctx = c.getContext('2d')!;

  ctx.fillStyle = '#251a14';
  ctx.fillRect(0, 0, 256, 160);

  const items = ['味噌', '豚骨', '雨茶', '餃子', '叉焼'];
  for (let i = 0; i < items.length; i++) {
    const x = 10 + i * 48;
    ctx.fillStyle = '#e7cfa0';
    ctx.fillRect(x, 12, 40, 136);
    ctx.strokeStyle = '#6c492c';
    ctx.lineWidth = 2;
    ctx.strokeRect(x, 12, 40, 136);
    ctx.fillStyle = '#221712';
    ctx.font = 'bold 24px serif';
    ctx.textAlign = 'center';
    ctx.fillText(items[i][0], x + 20, 62);
    ctx.fillText(items[i][1], x + 20, 102);
    ctx.fillStyle = '#b9313d';
    ctx.font = 'bold 11px monospace';
    ctx.fillText(`${(i + 4) * 10}両`, x + 20, 134);
  }

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

/** Framed Shinobi Bingo-Book & Patrol Roster pinboard for Barracks left wall */
function makeBingoPinboardTexture(): THREE.CanvasTexture {
  const c = document.createElement('canvas');
  c.width = 320;
  c.height = 192;
  const ctx = c.getContext('2d')!;

  ctx.fillStyle = '#473628';
  ctx.fillRect(0, 0, 320, 192);
  ctx.strokeStyle = '#8b6442';
  ctx.lineWidth = 8;
  ctx.strokeRect(4, 4, 312, 184);

  // Pinned intelligence sheets & bounty cards
  const notes: Array<[number, number, number, number, string]> = [
    [22, 22, 74, 88, '#f0e2c4'],
    [110, 26, 86, 68, '#e3edf2'],
    [212, 20, 82, 92, '#f4dfc2'],
    [32, 120, 92, 52, '#d8eef2'],
    [146, 108, 76, 64, '#f2e4c8'],
  ];
  for (const [nx, ny, nw, nh, col] of notes) {
    ctx.fillStyle = col;
    ctx.fillRect(nx, ny, nw, nh);
    // Text lines
    ctx.fillStyle = 'rgba(36, 44, 54, 0.55)';
    for (let ly = ny + 18; ly < ny + nh - 10; ly += 10) {
      ctx.fillRect(nx + 8, ly, nw - 18, 3);
    }
    // Red pushpin
    ctx.fillStyle = '#dc2626';
    ctx.beginPath();
    ctx.arc(nx + nw * 0.5, ny + 7, 4, 0, Math.PI * 2);
    ctx.fill();
  }

  // Red yarn connecting intelligence leads
  ctx.strokeStyle = '#ef4444';
  ctx.lineWidth = 1.6;
  ctx.beginPath();
  ctx.moveTo(59, 29);
  ctx.lineTo(153, 33);
  ctx.lineTo(253, 27);
  ctx.moveTo(153, 33);
  ctx.lineTo(184, 115);
  ctx.stroke();

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

/** Framed Shinobi Hand-Sign & Suiton Rank Chart for Academy left wall */
function makeAcademyChartTexture(title: string, accent: string, symbol: string): THREE.CanvasTexture {
  const c = document.createElement('canvas');
  c.width = 160;
  c.height = 224;
  const ctx = c.getContext('2d')!;

  ctx.fillStyle = '#1b2634';
  ctx.fillRect(0, 0, 160, 224);
  ctx.strokeStyle = accent;
  ctx.lineWidth = 5;
  ctx.strokeRect(6, 6, 148, 212);

  ctx.fillStyle = accent;
  ctx.font = 'bold 16px monospace';
  ctx.textAlign = 'center';
  ctx.fillText(title, 80, 32);

  // Central geometric chakra diagram
  ctx.strokeStyle = accent;
  ctx.lineWidth = 2.5;
  ctx.beginPath();
  ctx.arc(80, 108, 44, 0, Math.PI * 2);
  ctx.stroke();
  ctx.fillStyle = '#eef8ff';
  ctx.font = 'bold 46px serif';
  ctx.textBaseline = 'middle';
  ctx.fillText(symbol, 80, 110);

  // Caption bars
  ctx.fillStyle = 'rgba(210, 232, 248, 0.6)';
  ctx.fillRect(28, 174, 104, 5);
  ctx.fillRect(40, 188, 80, 4);

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

/** Industrial Amegakure brass wall clock face texture */
function makeWallClockTexture(): THREE.CanvasTexture {
  const c = document.createElement('canvas');
  c.width = 128;
  c.height = 128;
  const ctx = c.getContext('2d')!;

  ctx.fillStyle = '#f2e8d2';
  ctx.beginPath();
  ctx.arc(64, 64, 58, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#3c4a5c';
  ctx.lineWidth = 6;
  ctx.stroke();

  // Hour ticks
  ctx.strokeStyle = '#243040';
  ctx.lineWidth = 3;
  for (let i = 0; i < 12; i++) {
    const a = (i / 12) * Math.PI * 2;
    ctx.beginPath();
    ctx.moveTo(64 + Math.cos(a) * 44, 64 + Math.sin(a) * 44);
    ctx.lineTo(64 + Math.cos(a) * 52, 64 + Math.sin(a) * 52);
    ctx.stroke();
  }
  // Hands pointing to 4:15 (eternal twilight)
  ctx.strokeStyle = '#182230';
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.moveTo(64, 64);
  ctx.lineTo(86, 78);
  ctx.stroke();
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(64, 64);
  ctx.lineTo(104, 64);
  ctx.stroke();
  ctx.fillStyle = '#c82838';
  ctx.beginPath();
  ctx.arc(64, 64, 5, 0, Math.PI * 2);
  ctx.fill();

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

/** Crisp traditional Japanese noren fabric curtain panel texture */
function makeNorenPanelTexture(
  kanji: string,
  bgHex: string,
  borderHex: string,
  fgHex: string,
): THREE.CanvasTexture {
  const c = document.createElement('canvas');
  c.width = 256;
  c.height = 384;
  const ctx = c.getContext('2d')!;
  ctx.fillStyle = bgHex;
  ctx.fillRect(0, 0, 256, 384);
  ctx.strokeStyle = borderHex;
  ctx.lineWidth = 12;
  ctx.strokeRect(16, 16, 224, 352);

  // Subtle circular crest ring around kanji
  ctx.strokeStyle = fgHex;
  ctx.lineWidth = 6;
  ctx.beginPath();
  ctx.arc(128, 200, 76, 0, Math.PI * 2);
  ctx.stroke();

  ctx.fillStyle = fgHex;
  ctx.font = 'bold 108px serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(kanji, 128, 204);

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

/**
 * Builds rich, venue-specific left-wall storytelling art, lived-in tabletop/floor props,
 * lanterns, hanging calligraphy scrolls, galley cookware, ramen bowls, bathhouse hinoki stools,
 * architectural threshold connectors, noren doorway curtains, and floating soaking trays tailored
 * for every one of the 8 Amegakure interiors.
 */
export function buildAmegakureInteriorDetails(
  themeId: AmeInteriorThemeId,
): InteriorDetailsBuildResult {
  const group = new THREE.Group();
  group.name = `Amegakure_Interior_Details_${themeId}`;
  group.userData.isStageProp = true;

  const disposableGeos: THREE.BufferGeometry[] = [];
  const disposableMats: THREE.Material[] = [];
  const disposableTexs: THREE.Texture[] = [];
  const animHooks: Array<(t: number) => void> = [];

  const trackGeo = <T extends THREE.BufferGeometry>(g: T): T => {
    disposableGeos.push(g);
    return g;
  };
  const trackMat = <T extends THREE.Material>(m: T): T => {
    disposableMats.push(m);
    return m;
  };
  const trackTex = <T extends THREE.Texture>(t: T): T => {
    disposableTexs.push(t);
    return t;
  };

  // Shared tactile interior materials
  const darkWoodMat = trackMat(
    new THREE.MeshStandardMaterial({ color: 0x3b2c22, roughness: 0.68, metalness: 0.08 }),
  );
  const hinokiWoodMat = trackMat(
    new THREE.MeshStandardMaterial({ color: 0xc99c62, roughness: 0.62, metalness: 0.05 }),
  );
  const steelDarkMat = trackMat(
    new THREE.MeshStandardMaterial({ color: 0x263140, roughness: 0.48, metalness: 0.7 }),
  );
  const brassMat = trackMat(
    new THREE.MeshStandardMaterial({ color: 0xb78448, roughness: 0.36, metalness: 0.72 }),
  );
  const ceramicWhiteMat = trackMat(
    new THREE.MeshStandardMaterial({ color: 0xebe6dc, roughness: 0.32, metalness: 0.06 }),
  );
  const ceramicDarkMat = trackMat(
    new THREE.MeshStandardMaterial({ color: 0x222a36, roughness: 0.35, metalness: 0.12 }),
  );
  const crimsonClothMat = trackMat(
    new THREE.MeshStandardMaterial({ color: 0x992232, roughness: 0.8, metalness: 0.05 }),
  );
  const warmPaperLampMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: 0xfff0cc,
      emissive: 0xffb95c,
      emissiveIntensity: 1.75,
      roughness: 0.42,
    }),
  );
  const chochinRedMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: 0xff5447,
      emissive: 0xe63528,
      emissiveIntensity: 1.55,
      roughness: 0.4,
    }),
  );

  // Helper: mount a framed graphic plaque cleanly on a wall (default facing +X on left wall)
  const addWallPanel = (
    tex: THREE.CanvasTexture,
    w: number,
    h: number,
    x: number,
    y: number,
    z: number,
    rotY = Math.PI * 0.5,
    frameMat: THREE.Material = darkWoodMat,
    isEmissive = false,
  ) => {
    const holder = new THREE.Group();
    holder.position.set(x, y, z);
    holder.rotation.y = rotY;
    const frame = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(w + 0.14, h + 0.14, 0.08)), frameMat);
    const faceMat = trackMat(
      isEmissive
        ? new THREE.MeshBasicMaterial({ map: tex })
        : new THREE.MeshStandardMaterial({ map: tex, roughness: 0.55, metalness: 0.05 }),
    );
    const face = new THREE.Mesh(trackGeo(new THREE.PlaneGeometry(w, h)), faceMat);
    face.position.z = 0.046;
    holder.add(frame, face);
    holder.traverse((c) => {
      c.userData.isStageProp = true;
    });
    group.add(holder);
    return holder;
  };

  // Helper: mount a hanging Japanese kakejiku scroll with top/bottom brass roller rods
  const addKakejikuScroll = (
    kanji: string[],
    subLabel: string,
    paperBg: string,
    inkColor: string,
    borderColor: string,
    x: number,
    y: number,
    z: number,
    rotY = Math.PI * 0.5,
    w = 0.88,
    h = 2.05,
  ) => {
    const tex = trackTex(makeCalligraphyScrollTexture(kanji, subLabel, paperBg, inkColor, borderColor));
    const holder = new THREE.Group();
    holder.position.set(x, y, z);
    holder.rotation.y = rotY;
    const cloth = new THREE.Mesh(
      trackGeo(new THREE.PlaneGeometry(w, h)),
      trackMat(new THREE.MeshStandardMaterial({ map: tex, roughness: 0.72, side: THREE.DoubleSide })),
    );
    const rodGeo = trackGeo(new THREE.CylinderGeometry(0.032, 0.032, w + 0.18, 10));
    rodGeo.rotateZ(Math.PI * 0.5);
    const topRod = new THREE.Mesh(rodGeo, brassMat);
    topRod.position.y = h * 0.5 + 0.02;
    const botRod = new THREE.Mesh(rodGeo, brassMat);
    botRod.position.y = -h * 0.5 - 0.02;
    holder.add(cloth, topRod, botRod);
    holder.traverse((c) => {
      c.userData.isStageProp = true;
    });
    group.add(holder);
    return holder;
  };

  // Helper: warm glowing Japanese Andon wooden floor lamp
  const addAndonFloorLamp = (x: number, y: number, z: number, scale = 1) => {
    const lamp = new THREE.Group();
    lamp.position.set(x, y, z);
    lamp.scale.setScalar(scale);
    const base = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.46, 0.08, 0.46)), darkWoodMat);
    base.position.y = 0.04;
    const shade = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.32, 0.62, 0.32)), warmPaperLampMat);
    shade.position.y = 0.42;
    const cap = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.44, 0.06, 0.44)), darkWoodMat);
    cap.position.y = 0.76;
    const postGeo = trackGeo(new THREE.BoxGeometry(0.04, 0.72, 0.04));
    for (const sx of [-0.18, 0.18]) {
      for (const sz of [-0.18, 0.18]) {
        const post = new THREE.Mesh(postGeo, darkWoodMat);
        post.position.set(sx, 0.4, sz);
        lamp.add(post);
      }
    }
    lamp.add(base, shade, cap);
    lamp.traverse((c) => {
      c.userData.isStageProp = true;
    });
    group.add(lamp);
    return lamp;
  };

  // Helper: ceramic ramen bowl + chopsticks on counter/table
  const addRamenBowl = (x: number, y: number, z: number, scale = 1) => {
    const bowl = new THREE.Group();
    bowl.position.set(x, y, z);
    bowl.scale.setScalar(scale);
    const cup = new THREE.Mesh(
      trackGeo(new THREE.CylinderGeometry(0.18, 0.1, 0.14, 14)),
      ceramicDarkMat,
    );
    cup.position.y = 0.07;
    const broth = new THREE.Mesh(
      trackGeo(new THREE.CircleGeometry(0.16, 14)),
      trackMat(new THREE.MeshStandardMaterial({ color: 0xd49246, roughness: 0.25 })),
    );
    broth.rotation.x = -Math.PI * 0.5;
    broth.position.y = 0.132;
    const naruto = new THREE.Mesh(
      trackGeo(new THREE.CylinderGeometry(0.042, 0.042, 0.015, 10)),
      ceramicWhiteMat,
    );
    naruto.position.set(0.04, 0.142, -0.02);
    const stick = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.32, 0.012, 0.012)), hinokiWoodMat);
    stick.position.set(0.03, 0.15, 0.07);
    stick.rotation.y = 0.22;
    bowl.add(cup, broth, naruto, stick);
    bowl.traverse((c) => {
      c.userData.isStageProp = true;
    });
    group.add(bowl);
  };

  // Helper: brass pressure-gauge dial on concrete pipe walls
  const addPressureGauge = (x: number, y: number, z: number, rotY = Math.PI * 0.5) => {
    const g = new THREE.Group();
    g.position.set(x, y, z);
    g.rotation.y = rotY;
    const rim = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.24, 0.24, 0.1, 16)), brassMat);
    rim.rotation.x = Math.PI * 0.5;
    const face = new THREE.Mesh(
      trackGeo(new THREE.CircleGeometry(0.19, 16)),
      trackMat(
        new THREE.MeshBasicMaterial({ color: 0xcff8ff }),
      ),
    );
    face.position.z = 0.056;
    const needle = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.14, 0.022, 0.015)), crimsonClothMat);
    needle.position.set(0.04, 0.02, 0.064);
    needle.rotation.z = 0.55;
    g.add(rim, face, needle);
    g.traverse((c) => {
      c.userData.isStageProp = true;
    });
    group.add(g);
    return needle;
  };

  // =========================================================================
  // BESPOKE ROOM SET-DRESSING FOR ALL 8 AMEGAKURE INTERIORS
  // =========================================================================
  if (themeId === 'pain-citadel-sanctum') {
    // Left wall: Six Paths Chakra Sync Telemetry Monitor + twin Akatsuki calligraphy scrolls ('痛', '雨')
    const monitorTex = trackTex(makeSixPathsMonitorTexture());
    addWallPanel(monitorTex, 2.55, 1.32, -5.18, 2.65, 2.15, Math.PI * 0.5, steelDarkMat, true);
    addKakejikuScroll(['痛', 'み'], 'PAIN', '#f0e6d8', '#1a1e26', '#7a1c28', -5.18, 2.75, -4.65, Math.PI * 0.5, 0.72, 1.75);

    // Stylized Akatsuki High-Collar Cloak Display Stand in front-left corner (-4.15, 0.435, 3.75)
    const cloakStand = new THREE.Group();
    cloakStand.position.set(-4.15, 0.435, 3.75);
    cloakStand.rotation.y = 0.65;
    const standBase = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.32, 0.38, 0.1, 12)), steelDarkMat);
    standBase.position.y = 0.05;
    const standPole = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.045, 0.045, 1.75, 8)), brassMat);
    standPole.position.y = 0.92;
    const cloakBody = new THREE.Mesh(
      trackGeo(new THREE.CylinderGeometry(0.28, 0.52, 1.35, 12)),
      trackMat(new THREE.MeshStandardMaterial({ color: 0x171b24, roughness: 0.76 })),
    );
    cloakBody.position.y = 1.05;
    const redCollar = new THREE.Mesh(
      trackGeo(new THREE.CylinderGeometry(0.3, 0.28, 0.24, 12, 1, true)),
      crimsonClothMat,
    );
    redCollar.position.y = 1.74;
    const redCloud = new THREE.Mesh(
      trackGeo(new THREE.BoxGeometry(0.26, 0.14, 0.04)),
      crimsonClothMat,
    );
    redCloud.position.set(0.14, 1.15, 0.37);
    cloakStand.add(standBase, standPole, cloakBody, redCollar, redCloud);
    cloakStand.traverse((c) => {
      c.userData.isStageProp = true;
    });
    group.add(cloakStand);

    // Ornate gold-and-charcoal Akatsuki bordered carpet trim framing the central crimson rug
    const trimMat = trackMat(
      new THREE.MeshStandardMaterial({
        color: 0xd4a456,
        roughness: 0.45,
        metalness: 0.58,
        polygonOffset: true,
        polygonOffsetFactor: -2,
        polygonOffsetUnits: -2,
      }),
    );
    const borderLongGeo = trackGeo(new THREE.BoxGeometry(6.26, 0.02, 0.1));
    const borderSideGeo = trackGeo(new THREE.BoxGeometry(0.1, 0.02, 7.62));
    for (const bz of [-4.11, 3.41]) {
      const strip = new THREE.Mesh(borderLongGeo, trimMat);
      strip.position.set(0.0, 0.468, bz);
      strip.userData.isStageProp = true;
      group.add(strip);
    }
    for (const bx of [-3.09, 3.09]) {
      const strip = new THREE.Mesh(borderSideGeo, trimMat);
      strip.position.set(bx, 0.468, -0.35);
      strip.userData.isStageProp = true;
      group.add(strip);
    }
  } else if (themeId === 'konan-origami-sanctum') {
    // Left wall: Origami Paper-Angel Calligraphy Scroll ('紙', '天', '使') + twin framed origami emblems
    addKakejikuScroll(['紙', '天', '使'], 'KONAN', '#f6f8fc', '#24354c', '#3c5472', -5.18, 2.7, -3.1);
    addKakejikuScroll(['折', 'り', '紙'], 'ORIGAMI', '#f6f8fc', '#24354c', '#6a4b5c', -5.18, 2.7, 2.45);

    // Warm Andon floor lamp beside Konan's platform bed (-1.2, 0.435, -1.75)
    addAndonFloorLamp(-1.2, 0.435, -1.75, 0.92);

    // Ceramic tea set on Konan's chabudai tea table (2.35, 0.89, 1.25) flanking her paper lotus
    const pot = new THREE.Mesh(trackGeo(new THREE.SphereGeometry(0.13, 12, 10)), ceramicDarkMat);
    pot.scale.set(1, 0.78, 1);
    pot.position.set(1.9, 0.98, 1.38);
    pot.userData.isStageProp = true;
    const cup1 = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.055, 0.045, 0.075, 10)), ceramicWhiteMat);
    cup1.position.set(2.74, 0.93, 1.08);
    cup1.userData.isStageProp = true;
    const cup2 = cup1.clone();
    cup2.position.set(2.68, 0.93, 1.46);
    group.add(pot, cup1, cup2);

    // White origami paper bouquet in tall slate vase beside altar (-2.25, 0.42, -4.3)
    const vase = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.15, 0.22, 0.62, 12)), ceramicDarkMat);
    vase.position.set(-2.35, 0.73, -4.25);
    vase.userData.isStageProp = true;
    group.add(vase);
    const bloomMat = trackMat(
      new THREE.MeshStandardMaterial({ color: 0xf7fbff, emissive: 0xcbe6ff, emissiveIntensity: 0.35 }),
    );
    for (let b = 0; b < 5; b++) {
      const a = (b / 5) * Math.PI * 2;
      const flower = new THREE.Mesh(trackGeo(new THREE.OctahedronGeometry(0.12, 0)), bloomMat);
      flower.position.set(-2.35 + Math.cos(a) * 0.14, 1.15 + (b % 2) * 0.1, -4.25 + Math.sin(a) * 0.14);
      flower.userData.isStageProp = true;
      group.add(flower);
    }
  } else if (themeId === 'rain-academy') {
    // Left wall: 3 framed Shinobi Instructional Charts & Wall Clock aligned cleanly inside wall bays (clear of pillars & pipes)
    const c1 = trackTex(makeAcademyChartTexture('SUITON', '#5be8ff', '水'));
    const c2 = trackTex(makeAcademyChartTexture('SENBON', '#ffb86c', '針'));
    const c3 = trackTex(makeAcademyChartTexture('SHINOBI', '#a78bfa', '忍'));
    addWallPanel(c1, 0.92, 1.32, -5.18, 2.72, -2.85, Math.PI * 0.5, steelDarkMat, true);
    addWallPanel(c2, 0.92, 1.32, -5.18, 2.72, -1.35, Math.PI * 0.5, steelDarkMat, true);
    addWallPanel(c3, 0.92, 1.32, -5.18, 2.72, 1.45, Math.PI * 0.5, steelDarkMat, true);

    const clockTex = trackTex(makeWallClockTexture());
    const clockBody = new THREE.Mesh(
      trackGeo(new THREE.CylinderGeometry(0.36, 0.36, 0.08, 20)),
      brassMat,
    );
    clockBody.rotation.z = Math.PI * 0.5;
    clockBody.position.set(-5.18, 2.85, 4.48);
    clockBody.userData.isStageProp = true;
    const clockFace = new THREE.Mesh(
      trackGeo(new THREE.CircleGeometry(0.32, 20)),
      trackMat(new THREE.MeshBasicMaterial({ map: clockTex })),
    );
    clockFace.rotation.y = Math.PI * 0.5;
    clockFace.position.set(-5.13, 2.85, 4.48);
    clockFace.userData.isStageProp = true;
    group.add(clockBody, clockFace);

    // Warm instructor desk lamp seated cleanly atop front podium
    const lampBase = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.14, 0.18, 0.06, 10)), brassMat);
    lampBase.position.set(0.86, 1.83, -3.56);
    const lampGlow = new THREE.Mesh(trackGeo(new THREE.SphereGeometry(0.11, 10, 8)), warmPaperLampMat);
    lampGlow.position.set(0.86, 1.99, -3.56);
    lampBase.userData.isStageProp = true;
    lampGlow.userData.isStageProp = true;
    group.add(lampBase, lampGlow);
  } else if (themeId === 'rain-combat-dojo') {
    // Left wall: Bold Dojo Motto Scroll ('雨', '中', '不', '敗') + Crossed Naginata Weapon Rack + Twin Brass Pressure Gauges
    addKakejikuScroll(['雨', '中', '不', '敗'], 'DOJO', '#f2ead8', '#1a1f28', '#8a3529', -5.18, 2.72, -1.6, Math.PI * 0.5, 1.05, 2.35);

    // Wall-mounted steel spear / naginata rack on left wall (z = 1.65)
    const rackGroup = new THREE.Group();
    rackGroup.position.set(-5.16, 2.35, 1.85);
    rackGroup.rotation.y = Math.PI * 0.5;
    const rackBack = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(2.6, 0.92, 0.08)), darkWoodMat);
    rackGroup.add(rackBack);
    for (const wy of [-0.22, 0.22]) {
      const shaft = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.025, 0.025, 2.45, 8)), brassMat);
      shaft.rotation.z = Math.PI * 0.5;
      shaft.position.set(0, wy, 0.09);
      const blade = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.55, 0.08, 0.02)), ceramicWhiteMat);
      blade.position.set(1.15, wy, 0.09);
      rackGroup.add(shaft, blade);
    }
    rackGroup.traverse((c) => {
      c.userData.isStageProp = true;
    });
    group.add(rackGroup);

    const n1 = addPressureGauge(-5.16, 2.95, -3.45);
    const n2 = addPressureGauge(-5.16, 2.25, -3.45);
    animHooks.push((t) => {
      n1.rotation.z = 0.5 + Math.sin(t * 1.8) * 0.45;
      n2.rotation.z = -0.3 + Math.cos(t * 2.3) * 0.35;
    });

    // Warm pressure-gauge desk lamp on right-wing annex briefing desk (world x = 9.0 + (-1.15) = 7.85, y = 1.32, z = -1.65)
    addAndonFloorLamp(7.85, 1.32, -1.65, 0.52);

    // Riveted steel threshold bridge plate & doorway frame linking Dojo main hall to right-wing armory annex (x = 6.0)
    const dojoBridge = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(1.55, 0.1, 2.65)), steelDarkMat);
    dojoBridge.position.set(6.0, 0.42, 0.15);
    const dojoRunner = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(1.35, 0.03, 2.15)), crimsonClothMat);
    dojoRunner.position.set(6.0, 0.48, 0.15);
    const dojoArchTop = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.32, 0.22, 2.95)), steelDarkMat);
    dojoArchTop.position.set(6.0, 3.65, 0.15);
    const dojoPostGeo = trackGeo(new THREE.BoxGeometry(0.24, 3.3, 0.24));
    const dojoPostN = new THREE.Mesh(dojoPostGeo, steelDarkMat);
    dojoPostN.position.set(6.0, 2.05, -1.2);
    const dojoPostS = new THREE.Mesh(dojoPostGeo, steelDarkMat);
    dojoPostS.position.set(6.0, 2.05, 1.5);
    for (const part of [dojoBridge, dojoRunner, dojoArchTop, dojoPostN, dojoPostS]) {
      part.userData.isStageProp = true;
      group.add(part);
    }
  } else if (themeId === 'rain-garrison-barracks') {
    // Left wall: Squad Duty Roster & Wanted Bingo-Book Pinboard + Industrial Radio Console + Pressure Gauge
    const bingoTex = trackTex(makeBingoPinboardTexture());
    addWallPanel(bingoTex, 2.45, 1.48, -5.18, 2.75, -0.45, Math.PI * 0.5, darkWoodMat, false);

    // Wall-mounted Rain-Corps Radio Transceiver box next to pinboard (z = 2.65)
    const radio = new THREE.Group();
    radio.position.set(-5.1, 2.35, 2.65);
    radio.rotation.y = Math.PI * 0.5;
    const radioBox = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(1.15, 0.78, 0.28)), steelDarkMat);
    const screen = new THREE.Mesh(
      trackGeo(new THREE.PlaneGeometry(0.62, 0.32)),
      trackMat(new THREE.MeshBasicMaterial({ color: 0x38e0b8 })),
    );
    screen.position.set(-0.18, 0.1, 0.145);
    const ledMat = trackMat(new THREE.MeshBasicMaterial({ color: 0xff5252 }));
    const led = new THREE.Mesh(trackGeo(new THREE.SphereGeometry(0.045, 8, 6)), ledMat);
    led.position.set(0.34, 0.16, 0.15);
    const ant = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.015, 0.02, 0.72, 6)), brassMat);
    ant.position.set(0.42, 0.72, 0);
    radio.add(radioBox, screen, led, ant);
    radio.traverse((c) => {
      c.userData.isStageProp = true;
    });
    group.add(radio);

    // Warm Andon desk lamp on right-wing locker annex briefing desk (world x = 7.85, y = 1.32, z = -1.65)
    addAndonFloorLamp(7.85, 1.32, -1.65, 0.52);

    // Riveted steel threshold bridge plate & doorway portal linking Barracks hall to squad locker annex (x = 6.0)
    const brkBridge = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(1.55, 0.1, 2.65)), steelDarkMat);
    brkBridge.position.set(6.0, 0.42, 0.15);
    const brkTrim = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(1.38, 0.03, 2.15)), brassMat);
    brkTrim.position.set(6.0, 0.48, 0.15);
    const brkArchTop = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.32, 0.22, 2.95)), steelDarkMat);
    brkArchTop.position.set(6.0, 3.65, 0.15);
    const brkPostGeo = trackGeo(new THREE.BoxGeometry(0.24, 3.3, 0.24));
    const brkPostN = new THREE.Mesh(brkPostGeo, steelDarkMat);
    brkPostN.position.set(6.0, 2.05, -1.2);
    const brkPostS = new THREE.Mesh(brkPostGeo, steelDarkMat);
    brkPostS.position.set(6.0, 2.05, 1.5);
    for (const part of [brkBridge, brkTrim, brkArchTop, brkPostN, brkPostS]) {
      part.userData.isStageProp = true;
      group.add(part);
    }

    animHooks.push((t) => {
      ledMat.color.setHex(Math.sin(t * 4.2) > 0 ? 0xff4d5e : 0x551822);
    });
  } else if (themeId === 'pipe-tower-quarters') {
    // Left wall: Hanging '雨' calligraphy scroll + warm Shoji wall sconce + wooden tea shelf with jars
    addKakejikuScroll(['雨', '夜', '茶'], 'HOME', '#f3ebda', '#222b38', '#465d6b', -5.18, 2.75, -1.55);

    // Wooden wall shelf & ceramic tea canisters on left wall (z = 1.45)
    const shelf = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.36, 0.08, 2.1)), darkWoodMat);
    shelf.position.set(-5.0, 2.25, 1.45);
    shelf.userData.isStageProp = true;
    group.add(shelf);
    for (let j = 0; j < 4; j++) {
      const jar = new THREE.Mesh(
        trackGeo(new THREE.CylinderGeometry(0.11, 0.12, 0.24 + (j % 2) * 0.08, 10)),
        j % 2 === 0 ? ceramicWhiteMat : crimsonClothMat,
      );
      jar.position.set(-4.98, 2.42 + (j % 2) * 0.04, 0.72 + j * 0.48);
      jar.userData.isStageProp = true;
      group.add(jar);
    }

    // Dress the bare right-side galley kitchen counter (3.55, 1.48, -2.55): iron stockpot, bamboo steamer, ramen bowls!
    const pot = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.28, 0.26, 0.32, 14)), steelDarkMat);
    pot.position.set(3.55, 1.64, -3.55);
    pot.userData.isStageProp = true;
    const steamer = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.24, 0.24, 0.28, 14)), hinokiWoodMat);
    steamer.position.set(3.55, 1.62, -2.65);
    steamer.userData.isStageProp = true;
    group.add(pot, steamer);
    addRamenBowl(3.55, 1.48, -1.78, 1.15);
    addRamenBowl(3.55, 1.48, -1.25, 1.05);

    // Dress the cozy kotatsu table (-1.35, 1.08, -0.65) with teacups & a bright orange mikan tangerine bowl!
    const mikanBowl = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.19, 0.12, 0.09, 12)), darkWoodMat);
    mikanBowl.position.set(-0.82, 1.12, -0.25);
    mikanBowl.userData.isStageProp = true;
    group.add(mikanBowl);
    const mikanMat = trackMat(new THREE.MeshStandardMaterial({ color: 0xf58220, roughness: 0.48 }));
    for (const [mx, my, mz] of [
      [-0.86, 1.18, -0.28],
      [-0.76, 1.18, -0.24],
      [-0.82, 1.24, -0.24],
    ] as const) {
      const mikan = new THREE.Mesh(trackGeo(new THREE.SphereGeometry(0.055, 8, 8)), mikanMat);
      mikan.position.set(mx, my, mz);
      mikan.userData.isStageProp = true;
      group.add(mikan);
    }
    for (const [cx, cz] of [
      [-1.78, -0.24],
      [-1.78, -1.04],
      [-0.92, -1.04],
    ] as const) {
      const cup = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.052, 0.042, 0.075, 10)), ceramicWhiteMat);
      cup.position.set(cx, 1.12, cz);
      cup.userData.isStageProp = true;
      group.add(cup);
    }
    addAndonFloorLamp(1.15, 0.58, -3.1, 0.88);
  } else if (themeId === 'canal-tenement-flat') {
    // Left noodle-bar wall (world x = -11.18): Cedar Ramen Menu Slats!
    const menuTex = trackTex(makeRamenMenuTexture());
    addWallPanel(menuTex, 2.05, 1.28, -11.18, 2.38, -0.1, Math.PI * 0.5, darkWoodMat, false);

    // 3 Glowing Red Paper Chochin Lanterns hanging along the noodle bar overhang
    const lanternGeo = trackGeo(new THREE.SphereGeometry(0.2, 12, 10));
    const lanternCapGeo = trackGeo(new THREE.CylinderGeometry(0.11, 0.11, 0.06, 10));
    const lanterns: THREE.Group[] = [];
    for (let i = 0; i < 3; i++) {
      const l = new THREE.Group();
      l.position.set(-10.1 + i * 1.45, 3.05, 0.95);
      const body = new THREE.Mesh(lanternGeo, chochinRedMat);
      body.scale.set(0.85, 1.25, 0.85);
      const capTop = new THREE.Mesh(lanternCapGeo, darkWoodMat);
      capTop.position.y = 0.25;
      const capBot = new THREE.Mesh(lanternCapGeo, darkWoodMat);
      capBot.position.y = -0.25;
      l.add(body, capTop, capBot);
      l.traverse((c) => {
        c.userData.isStageProp = true;
      });
      group.add(l);
      lanterns.push(l);
    }

    // 3 Steaming Ramen Bowls lined up cleanly on the noodle bar counter (world x = -8.45, y = 1.49, z = 0.22)
    addRamenBowl(-9.15, 1.49, 0.35, 1.05);
    addRamenBowl(-8.35, 1.49, 0.38, 1.05);
    addRamenBowl(-6.85, 1.49, 0.32, 1.0);

    // Right-wing bunk annex: cozy glowing bedside Andon floor lamp beside bunk + wall scroll clear of pipe riser
    addAndonFloorLamp(4.45, 0.38, 0.95, 0.82);
    addKakejikuScroll(['雨', '宿'], 'FLAT', '#f2e8d4', '#1d2633', '#526576', 4.18, 2.55, -1.94, 0, 0.4, 1.28);

    // Horizontal copper header linking the concrete pipe-wall vertical risers cleanly without bridging empty void
    const annexPipeHeader = new THREE.Mesh(
      trackGeo(new THREE.CylinderGeometry(0.08, 0.08, 3.65, 10)),
      brassMat,
    );
    annexPipeHeader.rotation.z = Math.PI * 0.5;
    annexPipeHeader.position.set(2.85, 3.68, -1.92);
    annexPipeHeader.userData.isStageProp = true;
    group.add(annexPipeHeader);

    // Riveted doorway archway + gently swaying crimson '雨' split noren curtain spanning the duplex threshold (x = 0)
    const archPostGeo = trackGeo(new THREE.BoxGeometry(0.2, 3.18, 0.2));
    const archPostN = new THREE.Mesh(archPostGeo, steelDarkMat);
    archPostN.position.set(0, 1.98, -0.78);
    const archPostS = new THREE.Mesh(archPostGeo, steelDarkMat);
    archPostS.position.set(0, 1.98, 1.48);
    const archBeam = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.24, 0.2, 2.48)), darkWoodMat);
    archBeam.position.set(0, 3.55, 0.35);
    const norenRod = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.025, 0.025, 2.25, 8)), hinokiWoodMat);
    norenRod.rotation.x = Math.PI * 0.5;
    norenRod.position.set(0, 3.22, 0.35);
    for (const part of [archPostN, archPostS, archBeam, norenRod]) {
      part.userData.isStageProp = true;
      group.add(part);
    }

    const ramenNorenTex = trackTex(makeNorenPanelTexture('雨', '#7c1f2c', '#d8a55b', '#f8ebd2'));
    const ramenNorenMat = trackMat(
      new THREE.MeshStandardMaterial({ map: ramenNorenTex, roughness: 0.78, side: THREE.DoubleSide }),
    );
    const tenementNorenFlaps: THREE.Mesh[] = [];
    for (let f = 0; f < 3; f++) {
      const flap = new THREE.Mesh(trackGeo(new THREE.PlaneGeometry(0.62, 0.92)), ramenNorenMat);
      flap.rotation.y = Math.PI * 0.5;
      flap.position.set(0, 2.74, -0.35 + f * 0.7);
      flap.userData.isStageProp = true;
      group.add(flap);
      tenementNorenFlaps.push(flap);
    }

    animHooks.push((t) => {
      for (let i = 0; i < lanterns.length; i++) {
        lanterns[i].rotation.z = Math.sin(t * 1.6 + i * 1.1) * 0.05;
      }
      for (let f = 0; f < tenementNorenFlaps.length; f++) {
        tenementNorenFlaps[f].rotation.z = Math.sin(t * 1.85 + f * 0.9) * 0.06;
      }
    });
  } else if (themeId === 'steam-boiler-bathhouse') {
    // Left wall (x = -5.18): Painted Amegakure Hot-Spring Ceramic Mural + Brass Towel Bar with Folded Towels + Pressure Gauge
    const muralTex = trackTex(makeBathhouseMuralTexture());
    addWallPanel(muralTex, 2.75, 1.38, -5.18, 2.52, 0.25, Math.PI * 0.5, hinokiWoodMat, false);

    // Brass towel bar & folded white bath towels on rear wall next to boiler (x = 0.6, y = 1.85, z = -2.28)
    const bar = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.025, 0.025, 1.15, 8)), brassMat);
    bar.rotation.z = Math.PI * 0.5;
    bar.position.set(0.75, 2.05, -2.26);
    bar.userData.isStageProp = true;
    group.add(bar);
    for (let tw = 0; tw < 3; tw++) {
      const towel = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.24, 0.44, 0.08)), ceramicWhiteMat);
      towel.position.set(0.45 + tw * 0.3, 1.84, -2.24);
      towel.userData.isStageProp = true;
      group.add(towel);
    }

    // Twin Hinoki wooden bath stools (koshikake) & cedar wash buckets (oke) beside the soaking tub!
    for (const [sx, sz] of [
      [-3.55, 1.15],
      [-2.35, 1.55],
    ] as const) {
      const stool = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.42, 0.28, 0.28)), hinokiWoodMat);
      stool.position.set(sx, 0.56, sz);
      stool.userData.isStageProp = true;
      const bucket = new THREE.Mesh(
        trackGeo(new THREE.CylinderGeometry(0.16, 0.13, 0.16, 12)),
        hinokiWoodMat,
      );
      bucket.position.set(sx + 0.42, 0.5, sz - 0.08);
      bucket.userData.isStageProp = true;
      group.add(stool, bucket);
    }

    // Floating Hinoki Cedar Tea/Sake Tray gently bobbing on top of the glowing turquoise soaking pool (y = 1.458)!
    const floatTray = new THREE.Group();
    floatTray.position.set(-0.95, 1.462, -0.15);
    const trayWood = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.56, 0.05, 0.38)), hinokiWoodMat);
    const flask = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.05, 0.075, 0.22, 10)), ceramicWhiteMat);
    flask.position.set(-0.1, 0.13, 0);
    const ochoko = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.045, 0.032, 0.06, 10)), ceramicWhiteMat);
    ochoko.position.set(0.12, 0.055, 0.04);
    floatTray.add(trayWood, flask, ochoko);
    floatTray.traverse((c) => {
      c.userData.isStageProp = true;
    });
    group.add(floatTray);

    const gNeedle = addPressureGauge(-5.16, 2.45, -1.48);

    // Iconic navy-indigo 'ゆ' (Hot Spring) split noren entrance curtain spanning bathhouse entry archway
    const bathPostGeo = trackGeo(new THREE.BoxGeometry(0.18, 2.75, 0.18));
    const bathPostL = new THREE.Mesh(bathPostGeo, darkWoodMat);
    bathPostL.position.set(0.35, 1.78, 2.66);
    const bathPostR = new THREE.Mesh(bathPostGeo, darkWoodMat);
    bathPostR.position.set(2.95, 1.78, 2.66);
    const bathLint = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(2.85, 0.18, 0.22)), darkWoodMat);
    bathLint.position.set(1.65, 3.12, 2.66);
    const bathPole = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.028, 0.028, 2.55, 8)), hinokiWoodMat);
    bathPole.rotation.z = Math.PI * 0.5;
    bathPole.position.set(1.65, 2.86, 2.66);
    for (const part of [bathPostL, bathPostR, bathLint, bathPole]) {
      part.userData.isStageProp = true;
      group.add(part);
    }
    const yuNorenTex = trackTex(makeNorenPanelTexture('ゆ', '#1c3554', '#5ca6bf', '#f5f2e8'));
    const yuNorenMat = trackMat(
      new THREE.MeshStandardMaterial({ map: yuNorenTex, roughness: 0.78, side: THREE.DoubleSide }),
    );
    const bathNorenFlaps: THREE.Mesh[] = [];
    for (let f = 0; f < 3; f++) {
      const flap = new THREE.Mesh(trackGeo(new THREE.PlaneGeometry(0.72, 0.96)), yuNorenMat);
      flap.position.set(0.87 + f * 0.78, 2.36, 2.66);
      flap.userData.isStageProp = true;
      group.add(flap);
      bathNorenFlaps.push(flap);
    }

    animHooks.push((t) => {
      floatTray.position.y = 1.462 + Math.sin(t * 2.0) * 0.014;
      floatTray.rotation.z = Math.sin(t * 1.4) * 0.04;
      floatTray.rotation.y = 0.25 + Math.sin(t * 0.7) * 0.09;
      gNeedle.rotation.z = 0.45 + Math.sin(t * 1.9) * 0.35;
      for (let f = 0; f < bathNorenFlaps.length; f++) {
        bathNorenFlaps[f].rotation.x = Math.sin(t * 1.65 + f * 0.85) * 0.07;
      }
    });
  }

  const update = (elapsedSec: number) => {
    for (const h of animHooks) h(elapsedSec);
  };

  const dispose = () => {
    for (const g of disposableGeos) g.dispose();
    for (const m of disposableMats) m.dispose();
    for (const t of disposableTexs) t.dispose();
  };

  return { group, update, dispose };
}
