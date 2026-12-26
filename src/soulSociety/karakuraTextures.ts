import * as THREE from 'three';

export interface KarakuraTextureBundle {
  clinicSignMap: THREE.CanvasTexture;
  uraharaSignMap: THREE.CanvasTexture;
  konbiniSignMap: THREE.CanvasTexture;
  shopSignMap: THREE.CanvasTexture;
  awningStripeMap: THREE.CanvasTexture;
  schoolWindowMap: THREE.CanvasTexture;
  apartmentTileMap: THREE.CanvasTexture;
  asphaltRoadMap: THREE.CanvasTexture;
  crosswalkMap: THREE.CanvasTexture;
  vendingRedMap: THREE.CanvasTexture;
  vendingBlueMap: THREE.CanvasTexture;
  townSidewalkMap: THREE.CanvasTexture;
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
  repeatX = 1,
  repeatY = 1,
): THREE.CanvasTexture {
  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(repeatX, repeatY);
  tex.anisotropy = anisotropy;
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  return tex;
}

function buildClinicSign(anisotropy: number): THREE.CanvasTexture {
  const { canvas, ctx: g } = makeCanvas(256, 512);
  g.fillStyle = '#faf8f2';
  g.fillRect(0, 0, 256, 512);
  g.strokeStyle = '#12151e';
  g.lineWidth = 14;
  g.strokeRect(7, 7, 242, 498);

  // Emerald medical cross header
  g.fillStyle = '#1e8c68';
  g.fillRect(22, 24, 212, 118);
  g.fillStyle = '#ffffff';
  g.fillRect(108, 42, 40, 82);
  g.fillRect(87, 63, 82, 40);

  // Bold Japanese kanji vertical lettering
  g.fillStyle = '#141720';
  g.font = 'bold 68px sans-serif';
  g.textAlign = 'center';
  g.textBaseline = 'middle';
  const chars = ['黒', '崎', '医', '院'];
  chars.forEach((ch, idx) => {
    g.fillText(ch, 128, 196 + idx * 78);
  });

  return finishTex(canvas, anisotropy);
}

function buildUraharaSign(anisotropy: number): THREE.CanvasTexture {
  const { canvas, ctx: g } = makeCanvas(512, 192);
  // Warm weathered cedar board
  g.fillStyle = '#c89b66';
  g.fillRect(0, 0, 512, 192);
  g.strokeStyle = '#191410';
  g.lineWidth = 14;
  g.strokeRect(7, 7, 498, 178);

  // Subtle woodgrain ink streaks
  g.strokeStyle = 'rgba(40,28,18,0.25)';
  g.lineWidth = 2;
  for (let y = 24; y < 170; y += 16) {
    g.beginPath();
    g.moveTo(16, y);
    g.lineTo(496, y);
    g.stroke();
  }

  // Bold calligraphic ink shop name
  g.fillStyle = '#161311';
  g.font = 'bold 88px serif';
  g.textAlign = 'center';
  g.textBaseline = 'middle';
  g.fillText('浦 原 商 店', 256, 98);

  return finishTex(canvas, anisotropy);
}

function buildKonbiniSign(anisotropy: number): THREE.CanvasTexture {
  const { canvas, ctx: g } = makeCanvas(512, 192);
  g.fillStyle = '#ffffff';
  g.fillRect(0, 0, 512, 192);

  // Iconic tricolor Japanese convenience store fascia stripes
  g.fillStyle = '#1b9e5a';
  g.fillRect(0, 0, 512, 52);
  g.fillStyle = '#f28729';
  g.fillRect(0, 52, 512, 34);
  g.fillStyle = '#2580d4';
  g.fillRect(0, 146, 512, 46);

  // Bold ink dividers
  g.fillStyle = '#12151e';
  g.fillRect(0, 50, 512, 5);
  g.fillRect(0, 84, 512, 5);
  g.fillRect(0, 144, 512, 5);

  g.fillStyle = '#141720';
  g.font = 'bold 42px sans-serif';
  g.textAlign = 'center';
  g.textBaseline = 'middle';
  g.fillText('KARAKURA 24H MART', 256, 116);

  return finishTex(canvas, anisotropy);
}

function buildShopSign(anisotropy: number): THREE.CanvasTexture {
  const { canvas, ctx: g } = makeCanvas(256, 512);
  g.fillStyle = '#d93829';
  g.fillRect(0, 0, 256, 512);
  g.strokeStyle = '#13151d';
  g.lineWidth = 14;
  g.strokeRect(7, 7, 242, 498);

  g.fillStyle = '#ffe96b';
  g.fillRect(24, 24, 208, 464);
  g.strokeStyle = '#13151d';
  g.lineWidth = 6;
  g.strokeRect(24, 24, 208, 464);

  g.fillStyle = '#161820';
  g.font = 'bold 74px sans-serif';
  g.textAlign = 'center';
  g.textBaseline = 'middle';
  ['空', '座', '拉', '麺'].forEach((ch, idx) => {
    g.fillText(ch, 128, 95 + idx * 106);
  });

  return finishTex(canvas, anisotropy);
}

function buildAwningStripe(anisotropy: number): THREE.CanvasTexture {
  const { canvas, ctx: g } = makeCanvas(512, 256);
  const stripes = 8;
  const sw = 512 / stripes;
  for (let i = 0; i < stripes; i++) {
    g.fillStyle = i % 2 === 0 ? '#cc3129' : '#fbf6ea';
    g.fillRect(i * sw, 0, sw, 256);
    g.fillStyle = '#15171e';
    g.fillRect(i * sw, 0, 4, 256);
  }
  // Bottom ink border
  g.fillStyle = '#15171e';
  g.fillRect(0, 244, 512, 12);
  return finishTex(canvas, anisotropy, 1, 1);
}

function buildSchoolWindowBand(anisotropy: number): THREE.CanvasTexture {
  const { canvas, ctx: g } = makeCanvas(512, 256);
  // Crisp anime/manga sky-blue glass reflection gradient
  const grad = g.createLinearGradient(0, 0, 0, 256);
  grad.addColorStop(0, '#4c7fb8');
  grad.addColorStop(0.45, '#8ec2eb');
  grad.addColorStop(0.55, '#d6eefc');
  grad.addColorStop(1, '#4a75a8');
  g.fillStyle = grad;
  g.fillRect(0, 0, 512, 256);

  // Diagonal manga white glass shine streaks
  g.fillStyle = 'rgba(255,255,255,0.45)';
  for (const sx of [60, 210, 380]) {
    g.beginPath();
    g.moveTo(sx, 0);
    g.lineTo(sx + 34, 0);
    g.lineTo(sx - 56, 256);
    g.lineTo(sx - 90, 256);
    g.closePath();
    g.fill();
  }

  // White & dark-ink aluminum classroom window mullions
  const panes = 4;
  const pw = 512 / panes;
  g.fillStyle = '#f2f4f7';
  g.strokeStyle = '#12161f';
  g.lineWidth = 5;
  for (let i = 0; i <= panes; i++) {
    const x = i * pw;
    g.fillRect(x - 6, 0, 12, 256);
    g.strokeRect(x - 6, 0, 12, 256);
  }
  // Horizontal transom bar
  g.fillRect(0, 72, 512, 12);
  g.strokeRect(0, 72, 512, 12);
  g.strokeRect(3, 3, 506, 250);

  return finishTex(canvas, anisotropy, 1, 1);
}

function buildApartmentTile(anisotropy: number): THREE.CanvasTexture {
  const { canvas, ctx: g } = makeCanvas(512, 512);
  g.fillStyle = '#e6d6bd';
  g.fillRect(0, 0, 512, 512);

  const cols = 8;
  const rows = 16;
  const cw = 512 / cols;
  const ch = 512 / rows;

  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      const off = r % 2 === 1 ? cw * 0.5 : 0;
      const x = (c * cw + off) % 512;
      const y = r * ch;
      const shade = ((r * 13 + c * 7) % 3) * 7;
      g.fillStyle = `rgb(${232 - shade}, ${212 - shade}, ${184 - shade})`;
      g.fillRect(x + 2, y + 2, cw - 4, ch - 4);
      g.strokeStyle = 'rgba(24, 22, 20, 0.35)';
      g.lineWidth = 2;
      g.strokeRect(x + 1, y + 1, cw - 2, ch - 2);
    }
  }
  return finishTex(canvas, anisotropy, 2, 2);
}

function buildAsphaltRoad(anisotropy: number): THREE.CanvasTexture {
  const { canvas, ctx: g } = makeCanvas(512, 512);
  // Warm-cool Japanese slate asphalt
  g.fillStyle = '#484f5c';
  g.fillRect(0, 0, 512, 512);

  // Subtle hand-inked asphalt stipple
  let s = 9182;
  const rand = () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 4294967296;
  };
  for (let i = 0; i < 2200; i++) {
    g.fillStyle = rand() > 0.5 ? 'rgba(255,255,255,0.08)' : 'rgba(10,12,18,0.18)';
    g.fillRect(rand() * 512, rand() * 512, 2, 2);
  }

  // Sidewalk edges (top & bottom of tile along local Z, road runs along local X)
  g.fillStyle = '#d9d5cc';
  g.fillRect(0, 0, 512, 68);
  g.fillRect(0, 444, 512, 68);

  // Yellow Japanese tactile paving strip (Tenji block)
  g.fillStyle = '#e5bc2c';
  g.fillRect(0, 44, 512, 14);
  g.fillRect(0, 454, 512, 14);

  // Crisp ink curbs & white edge lines
  g.fillStyle = '#14171f';
  g.fillRect(0, 66, 512, 6);
  g.fillRect(0, 440, 512, 6);

  g.fillStyle = '#f7f5f0';
  g.fillRect(0, 82, 512, 10);
  g.fillRect(0, 420, 512, 10);

  // Center dashed road divider
  g.fillStyle = '#f5ca3d';
  g.fillRect(48, 248, 168, 16);
  g.fillRect(296, 248, 168, 16);

  return finishTex(canvas, anisotropy);
}

function buildCrosswalk(anisotropy: number): THREE.CanvasTexture {
  const { canvas, ctx: g } = makeCanvas(512, 512);
  g.fillStyle = '#484f5c';
  g.fillRect(0, 0, 512, 512);

  // 4 corner sidewalk aprons with yellow tactile pads
  const corner = 74;
  g.fillStyle = '#d9d5cc';
  g.fillRect(0, 0, corner, corner);
  g.fillRect(512 - corner, 0, corner, corner);
  g.fillRect(0, 512 - corner, corner, corner);
  g.fillRect(512 - corner, 512 - corner, corner, corner);

  g.strokeStyle = '#14171f';
  g.lineWidth = 6;
  g.strokeRect(0, 0, corner, corner);
  g.strokeRect(512 - corner, 0, corner, corner);
  g.strokeRect(0, 512 - corner, corner, corner);
  g.strokeRect(512 - corner, 512 - corner, corner, corner);

  // Bold white Japanese zebra crosswalk stripes on all 4 sides
  g.fillStyle = '#f7f6f2';
  for (let i = 0; i < 6; i++) {
    const pos = 104 + i * 54;
    // Top & bottom crosswalks
    g.fillRect(pos, 18, 28, 72);
    g.fillRect(pos, 422, 28, 72);
    // Left & right crosswalks
    g.fillRect(18, pos, 72, 28);
    g.fillRect(422, pos, 72, 28);
  }

  return finishTex(canvas, anisotropy);
}

function buildVendingTexture(anisotropy: number, primaryHex: string): THREE.CanvasTexture {
  const { canvas, ctx: g } = makeCanvas(256, 512);
  g.fillStyle = primaryHex;
  g.fillRect(0, 0, 256, 512);
  g.strokeStyle = '#12151e';
  g.lineWidth = 10;
  g.strokeRect(5, 5, 246, 502);

  // Glowing white drink display window
  g.fillStyle = '#fffef8';
  g.fillRect(22, 28, 212, 260);
  g.strokeStyle = '#12151e';
  g.lineWidth = 6;
  g.strokeRect(22, 28, 212, 260);

  // 3 shelves of colorful Japanese drink cans
  const canColors = ['#e03b2f', '#2684d6', '#2aa86b', '#f2a829', '#e86fa2', '#47b8c9'];
  for (let row = 0; row < 3; row++) {
    const sy = 56 + row * 82;
    for (let col = 0; col < 5; col++) {
      g.fillStyle = canColors[(row * 5 + col) % canColors.length];
      g.fillRect(36 + col * 38, sy, 26, 44);
      g.strokeStyle = '#12151e';
      g.lineWidth = 2.5;
      g.strokeRect(36 + col * 38, sy, 26, 44);
    }
    // Red/blue glowing price buttons strip
    g.fillStyle = '#252936';
    g.fillRect(28, sy + 52, 200, 14);
  }

  // Dispense slot at bottom
  g.fillStyle = '#1b1f29';
  g.fillRect(34, 376, 188, 76);
  g.strokeStyle = '#12151e';
  g.strokeRect(34, 376, 188, 76);

  return finishTex(canvas, anisotropy);
}

function buildTownSidewalk(anisotropy: number): THREE.CanvasTexture {
  const { canvas, ctx: g } = makeCanvas(512, 512);
  g.fillStyle = '#e5e2d9';
  g.fillRect(0, 0, 512, 512);

  const cells = 4;
  const cw = 512 / cells;
  g.strokeStyle = 'rgba(22, 25, 34, 0.28)';
  g.lineWidth = 3;
  for (let r = 0; r < cells; r++) {
    for (let c = 0; c < cells; c++) {
      g.strokeRect(c * cw, r * cw, cw, cw);
    }
  }
  return finishTex(canvas, anisotropy, 12, 12);
}

export function createKarakuraTextureBundle(anisotropy: number): KarakuraTextureBundle {
  const clinicSignMap = buildClinicSign(anisotropy);
  const uraharaSignMap = buildUraharaSign(anisotropy);
  const konbiniSignMap = buildKonbiniSign(anisotropy);
  const shopSignMap = buildShopSign(anisotropy);
  const awningStripeMap = buildAwningStripe(anisotropy);
  const schoolWindowMap = buildSchoolWindowBand(anisotropy);
  const apartmentTileMap = buildApartmentTile(anisotropy);
  const asphaltRoadMap = buildAsphaltRoad(anisotropy);
  const crosswalkMap = buildCrosswalk(anisotropy);
  const vendingRedMap = buildVendingTexture(anisotropy, '#d6332c');
  const vendingBlueMap = buildVendingTexture(anisotropy, '#2976cc');
  const townSidewalkMap = buildTownSidewalk(anisotropy);

  const all = [
    clinicSignMap,
    uraharaSignMap,
    konbiniSignMap,
    shopSignMap,
    awningStripeMap,
    schoolWindowMap,
    apartmentTileMap,
    asphaltRoadMap,
    crosswalkMap,
    vendingRedMap,
    vendingBlueMap,
    townSidewalkMap,
  ];

  return {
    clinicSignMap,
    uraharaSignMap,
    konbiniSignMap,
    shopSignMap,
    awningStripeMap,
    schoolWindowMap,
    apartmentTileMap,
    asphaltRoadMap,
    crosswalkMap,
    vendingRedMap,
    vendingBlueMap,
    townSidewalkMap,
    dispose: () => {
      for (const t of all) t.dispose();
    },
  };
}
