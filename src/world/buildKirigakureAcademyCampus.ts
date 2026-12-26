import * as THREE from 'three';
import { KiriMaterialPalette } from '../naruto/kiriMaterials';
import {
  buildAAANiwakiPine,
  buildMergedLeafCardsGeo,
  createFoliageCloudGeo,
  createHangingMossDrapeGeo,
  getFoliageMaterials,
  LeafCardPlacement,
  scatterCardsOnPuff,
} from '../naruto/narutoFoliageEngine';
import { OpenWorldTerrain, sampleTerrainHeight } from './openWorldModel';
import { KIRI_ACADEMY_CAMPUS_BOUNDS } from './hiddenMistWorld';

export interface AcademyCampusPointSpec {
  id: string;
  x: number;
  y: number;
  z: number;
  rotY?: number;
}

export interface AcademyFenceSegmentSpec {
  id: string;
  x1: number;
  z1: number;
  x2: number;
  z2: number;
  y: number;
}

export interface AcademyWalkwaySpec {
  id: string;
  cx: number;
  cz: number;
  widthM: number;
  depthM: number;
  y: number;
}

export interface KirigakureAcademyCampusData {
  bounds: typeof KIRI_ACADEMY_CAMPUS_BOUNDS;
  mainGate: AcademyCampusPointSpec;
  westSideGate: AcademyCampusPointSpec;
  swingTree: AcademyCampusPointSpec;
  swingSeat: AcademyCampusPointSpec;
  lecturePavilion: AcademyCampusPointSpec;
  waterWalkingPool: {
    cx: number;
    cz: number;
    y: number;
    widthM: number;
    depthM: number;
    pilingCount: number;
  };
  sparringRing: {
    cx: number;
    cz: number;
    y: number;
    radiusM: number;
  };
  kunaiTargets: AcademyCampusPointSpec[];
  studentBenches: AcademyCampusPointSpec[];
  picnicTables: AcademyCampusPointSpec[];
  agilityStumps: AcademyCampusPointSpec[];
  weaponRack: AcademyCampusPointSpec;
  noticeboard: AcademyCampusPointSpec;
  schoolBell: AcademyCampusPointSpec;
  drinkingFountain: AcademyCampusPointSpec;
  perimeterPines: AcademyCampusPointSpec[];
  walkways: AcademyWalkwaySpec[];
  fenceSegments: AcademyFenceSegmentSpec[];
}

export interface KirigakureAcademyCampusMeshes {
  group: THREE.Group;
  materials: THREE.Material[];
  emissiveMaterials: THREE.MeshStandardMaterial[];
  data: KirigakureAcademyCampusData;
  dispose: () => void;
}

/**
 * Pure geometric layout specification for the spacious Kirigakure Ninja Academy Campus.
 * Decoupled from WebGL so Node unit tests can verify grounding, campus bounds, and clearances.
 */
export function buildKirigakureAcademyCampusData(
  terrain: OpenWorldTerrain,
): KirigakureAcademyCampusData {
  const b = KIRI_ACADEMY_CAMPUS_BOUNDS;
  const g = (x: number, z: number) => Number(sampleTerrainHeight(terrain, x, z).toFixed(2));

  const mainGate: AcademyCampusPointSpec = {
    id: 'academy-main-gate',
    x: 138,
    y: g(138, b.maxZ),
    z: b.maxZ,
    rotY: 0,
  };

  const westSideGate: AcademyCampusPointSpec = {
    id: 'academy-west-gate',
    x: b.minX,
    y: g(b.minX, -72),
    z: -72,
    rotY: -Math.PI * 0.5,
  };

  // Hero Ancient Kirigakure Mist-Pine Swing Tree overlooking the west student meadow
  const swingTree: AcademyCampusPointSpec = {
    id: 'academy-swing-tree',
    x: 112.5,
    y: g(112.5, -61.5),
    z: -61.5,
    rotY: 0.22,
  };
  const swingSeat: AcademyCampusPointSpec = {
    id: 'academy-swing-seat',
    x: 116.4,
    y: g(116.4, -60.5),
    z: -60.5,
    rotY: 0.22,
  };

  // Outdoor Sensei Lecture Pavilion & Semicircular Learning Circle (Northwest lawn)
  const lecturePavilion: AcademyCampusPointSpec = {
    id: 'academy-lecture-pavilion',
    x: 111.5,
    y: g(111.5, -96),
    z: -96,
    rotY: 0,
  };

  // Kirigakure Teal Chakra Water-Walking Practice Pool (Northeast training wing)
  const waterWalkingPool = {
    cx: 164.5,
    cz: -96,
    y: g(164.5, -96),
    widthM: 15.6,
    depthM: 12.6,
    pilingCount: 9,
  };

  // Circular Taijutsu Sparring Ring / Dohyo (Southeast training ground)
  const sparringRing = {
    cx: 154.5,
    cz: -57.5,
    y: g(154.5, -57.5),
    radiusM: 6.4,
  };

  // 5 Straw-Wrapped Wooden Kunai & Shuriken Target Posts along East Backstop
  const kunaiTargets: AcademyCampusPointSpec[] = [-66.5, -62.5, -58.5, -54.5, -50.5].map((tz, i) => ({
    id: `academy-kunai-target-${i + 1}`,
    x: 167.4,
    y: g(167.4, tz),
    z: tz,
    rotY: -Math.PI * 0.5,
  }));

  // Cozy student hang-out benches around the swing lawn, courtyard & lecture terrace
  const studentBenches: AcademyCampusPointSpec[] = [
    { id: 'bench-swing-south', x: 118.5, y: g(118.5, -54.5), z: -54.5, rotY: -2.45 },
    { id: 'bench-swing-west', x: 106.5, y: g(106.5, -55.0), z: -55.0, rotY: 2.35 },
    { id: 'bench-quad-west', x: 132.2, y: g(132.2, -62.0), z: -62.0, rotY: Math.PI * 0.5 },
    { id: 'bench-quad-east', x: 143.8, y: g(143.8, -62.0), z: -62.0, rotY: -Math.PI * 0.5 },
    { id: 'bench-class-1', x: 108.4, y: g(108.4, -88.2), z: -88.2, rotY: Math.PI + 0.22 },
    { id: 'bench-class-2', x: 111.5, y: g(111.5, -87.4), z: -87.4, rotY: Math.PI },
    { id: 'bench-class-3', x: 114.6, y: g(114.6, -88.2), z: -88.2, rotY: Math.PI - 0.22 },
    { id: 'bench-class-4', x: 107.6, y: g(107.6, -84.6), z: -84.6, rotY: Math.PI + 0.24 },
    { id: 'bench-class-5', x: 111.5, y: g(111.5, -83.8), z: -83.8, rotY: Math.PI },
    { id: 'bench-class-6', x: 115.4, y: g(115.4, -84.6), z: -84.6, rotY: Math.PI - 0.24 },
  ];

  // Student outdoor lunch & study tables
  const picnicTables: AcademyCampusPointSpec[] = [
    { id: 'table-sw-1', x: 126.5, y: g(126.5, -64.5), z: -64.5, rotY: 0 },
    { id: 'table-sw-2', x: 106.2, y: g(106.2, -67.8), z: -67.8, rotY: Math.PI * 0.5 },
  ];

  // Playful cedar hop-stump agility steps for recess games
  const agilityStumps: AcademyCampusPointSpec[] = [
    [122.4, -50.2],
    [124.2, -51.4],
    [126.0, -50.1],
    [127.8, -51.5],
    [129.6, -50.3],
    [124.8, -53.8],
    [127.2, -53.8],
  ].map(([ax, az], idx) => ({
    id: `agility-stump-${idx + 1}`,
    x: ax,
    y: g(ax, az),
    z: az,
    rotY: idx * 0.4,
  }));

  const weaponRack: AcademyCampusPointSpec = {
    id: 'academy-bokken-rack',
    x: 164.0,
    y: g(164.0, -48.0),
    z: -48.0,
    rotY: Math.PI,
  };

  const noticeboard: AcademyCampusPointSpec = {
    id: 'academy-noticeboard',
    x: 130.4,
    y: g(130.4, -47.2),
    z: -47.2,
    rotY: 0.25,
  };

  const schoolBell: AcademyCampusPointSpec = {
    id: 'academy-school-bell',
    x: 145.8,
    y: g(145.8, -47.4),
    z: -47.4,
    rotY: -0.22,
  };

  const drinkingFountain: AcademyCampusPointSpec = {
    id: 'academy-tsukubai-fountain',
    x: 130.6,
    y: g(130.6, -68.4),
    z: -68.4,
    rotY: 0,
  };

  // Coastal Mist-Pines framing the campus corners and outer green breathing buffer
  const rawPines: Array<[number, number]> = [
    [104, -48],
    [104, -110],
    [117, -112],
    [159, -112],
    [172, -110],
    [172, -48],
    // Outer green buffer trees visually separating the Academy from nearby wards
    [95, -52],
    [95, -94],
    [116, -124],
    [140, -124],
    [164, -124],
    [184, -104],
    [184, -76],
    [184, -48],
  ];
  const perimeterPines: AcademyCampusPointSpec[] = rawPines.map(([px, pz], i) => ({
    id: `academy-pine-${i + 1}`,
    x: px,
    y: g(px, pz),
    z: pz,
    rotY: (i * 1.17) % (Math.PI * 2),
  }));

  // Crisp Wet-Slate Campus Walking Paths linking every Academy zone
  const walkways: AcademyWalkwaySpec[] = [
    // Central Ceremonial Promenade from South Main Gate straight to Academy Hall entrance
    { id: 'walk-central-promenade', cx: 138, cz: -64, widthM: 6.2, depthM: 41.0, y: g(138, -64) },
    // East-West Campus Cross-Walk linking West Side-Gate -> Swing Lawn -> Quad -> East Training Grounds
    { id: 'walk-cross-east-west', cx: 137, cz: -72.5, widthM: 72.0, depthM: 3.4, y: g(137, -72.5) },
    // Northwest Path up to Outdoor Sensei Lecture Circle
    { id: 'walk-nw-study', cx: 111.5, cz: -79.5, widthM: 2.8, depthM: 12.0, y: g(111.5, -79.5) },
    // Northeast Path up to Teal Chakra Water-Walking Pool Deck
    { id: 'walk-ne-pool', cx: 160.0, cz: -81.0, widthM: 3.0, depthM: 15.0, y: g(160.0, -81.0) },
    // Short stepping path from Central Promenade to Sparring Ring
    { id: 'walk-se-sparring', cx: 145.0, cz: -57.5, widthM: 7.8, depthM: 2.8, y: g(145.0, -57.5) },
  ];

  // Low Kirigakure stone-and-iron perimeter campus walls (open at South Main Gate & West Stream Gate)
  const wallY = g(138, b.maxZ);
  const fenceSegments: AcademyFenceSegmentSpec[] = [
    // South Perimeter Wall (West & East of 9.2m Main Gate at x = 138)
    { id: 'fence-south-w', x1: b.minX, z1: b.maxZ, x2: 133.4, z2: b.maxZ, y: wallY },
    { id: 'fence-south-e', x1: 142.6, z1: b.maxZ, x2: b.maxX, z2: b.maxZ, y: wallY },
    // West Perimeter Wall (South & North of 5.0m West Stream Gate at z = -72.5)
    { id: 'fence-west-s', x1: b.minX, z1: b.maxZ, x2: b.minX, z2: -70.0, y: wallY },
    { id: 'fence-west-n', x1: b.minX, z1: -75.0, x2: b.minX, z2: b.minZ, y: wallY },
    // North Perimeter Wall
    { id: 'fence-north', x1: b.minX, z1: b.minZ, x2: b.maxX, z2: b.minZ, y: wallY },
    // East Perimeter Wall
    { id: 'fence-east', x1: b.maxX, z1: b.minZ, x2: b.maxX, z2: b.maxZ, y: wallY },
  ];

  return {
    bounds: b,
    mainGate,
    westSideGate,
    swingTree,
    swingSeat,
    lecturePavilion,
    waterWalkingPool,
    sparringRing,
    kunaiTargets,
    studentBenches,
    picnicTables,
    agilityStumps,
    weaponRack,
    noticeboard,
    schoolBell,
    drinkingFountain,
    perimeterPines,
    walkways,
    fenceSegments,
  };
}

// ============================================================================
// Procedural Canvas Textures (Zero External 404s, Crisp sRGB Color Space)
// ============================================================================

function createAcademySignTexture(maxAnisotropy: number): THREE.CanvasTexture | null {
  if (typeof document === 'undefined') return null;
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 160;
  const ctx = canvas.getContext('2d');
  if (!ctx) return null;

  // Deep Kirigakure slate-indigo lacquered wood plaque
  ctx.fillStyle = '#182433';
  ctx.fillRect(0, 0, 512, 160);
  ctx.strokeStyle = '#9bb8c9';
  ctx.lineWidth = 8;
  ctx.strokeRect(10, 10, 492, 140);
  ctx.strokeStyle = '#3c6d88';
  ctx.lineWidth = 3;
  ctx.strokeRect(20, 20, 472, 120);

  // Subtle Kirigakure 4-wave emblem on left & right flanks
  ctx.strokeStyle = '#7dd3fc';
  ctx.lineWidth = 4;
  for (const cx of [66, 446]) {
    for (let w = -1; w <= 1; w++) {
      ctx.beginPath();
      ctx.moveTo(cx - 24, 80 + w * 14);
      ctx.quadraticCurveTo(cx - 8, 68 + w * 14, cx, 80 + w * 14);
      ctx.quadraticCurveTo(cx + 8, 92 + w * 14, cx + 24, 80 + w * 14);
      ctx.stroke();
    }
  }

  ctx.fillStyle = '#f2f7fa';
  ctx.font = 'bold 54px "Hiragino Mincho ProN", "Yu Mincho", Georgia, serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('霧隠れ 忍者学校', 256, 76);

  ctx.fillStyle = '#a5d8e8';
  ctx.font = 'bold 17px sans-serif';
  ctx.fillText('KIRIGAKURE SHINOBI ACADEMY', 256, 124);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = maxAnisotropy;
  return tex;
}

function createChalkboardTexture(maxAnisotropy: number): THREE.CanvasTexture | null {
  if (typeof document === 'undefined') return null;
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 256;
  const ctx = canvas.getContext('2d');
  if (!ctx) return null;

  // Classic dusty dark-teal classroom chalkboard
  ctx.fillStyle = '#1b3532';
  ctx.fillRect(0, 0, 512, 256);

  // Subtle chalk dust smudge
  const grad = ctx.createRadialGradient(256, 128, 20, 256, 128, 240);
  grad.addColorStop(0, 'rgba(235, 248, 245, 0.08)');
  grad.addColorStop(1, 'rgba(10, 20, 18, 0.22)');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 512, 256);

  // Chalk lessons: Water Chakra Control ('水'), hand-sign flow, kunai arc
  ctx.fillStyle = '#eef7f4';
  ctx.font = 'bold 42px Georgia, serif';
  ctx.fillText('水遁・基礎修練', 28, 56);

  ctx.strokeStyle = 'rgba(238, 247, 244, 0.85)';
  ctx.lineWidth = 3;
  // Water-walking waves diagram
  for (let row = 0; row < 3; row++) {
    ctx.beginPath();
    const y = 112 + row * 24;
    for (let x = 32; x <= 230; x += 22) {
      ctx.moveTo(x, y);
      ctx.quadraticCurveTo(x + 11, y - 10, x + 22, y);
    }
    ctx.stroke();
  }

  // Kunai bullseye target sketch on right side
  ctx.strokeStyle = '#fca5a5';
  ctx.lineWidth = 3.5;
  for (const r of [56, 36, 16]) {
    ctx.beginPath();
    ctx.arc(392, 138, r, 0, Math.PI * 2);
    ctx.stroke();
  }
  // Trajectory curve arrow
  ctx.strokeStyle = '#bae6fd';
  ctx.setLineDash([7, 6]);
  ctx.beginPath();
  ctx.moveTo(255, 184);
  ctx.quadraticCurveTo(322, 114, 386, 138);
  ctx.stroke();
  ctx.setLineDash([]);

  ctx.fillStyle = '#dbeafe';
  ctx.font = 'bold 20px monospace';
  ctx.fillText('CHAKRA BALANCE', 32, 224);
  ctx.fillText('SHURIKEN ARC', 318, 224);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = maxAnisotropy;
  return tex;
}

function createBullseyeTexture(maxAnisotropy: number): THREE.CanvasTexture | null {
  if (typeof document === 'undefined') return null;
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext('2d');
  if (!ctx) return null;

  ctx.fillStyle = '#e7dec8';
  ctx.fillRect(0, 0, 256, 256);

  const rings: Array<[number, string]> = [
    [114, '#c0392b'],
    [88, '#f4efe1'],
    [62, '#c0392b'],
    [36, '#f4efe1'],
    [16, '#b91c1c'],
  ];
  for (const [r, color] of rings) {
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.arc(128, 128, r, 0, Math.PI * 2);
    ctx.fill();
  }

  // Subtle wood-board plank lines
  ctx.strokeStyle = 'rgba(40, 28, 18, 0.16)';
  ctx.lineWidth = 2;
  for (const y of [64, 128, 192]) {
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(256, y);
    ctx.stroke();
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = maxAnisotropy;
  return tex;
}

// ============================================================================
// Reusable Composite Sub-Builders (3–12+ Parts Each, Varied Roughness/Metal)
// ============================================================================

function addStoneLantern(
  parent: THREE.Group,
  x: number,
  y: number,
  z: number,
  stoneMat: THREE.Material,
  darkRoofMat: THREE.Material,
  glowMat: THREE.Material,
  geometries: THREE.BufferGeometry[],
  scale = 1,
): void {
  const g = new THREE.Group();
  g.position.set(x, y, z);
  g.scale.setScalar(scale);

  const baseGeo = new THREE.CylinderGeometry(0.32, 0.42, 0.34, 6);
  const postGeo = new THREE.CylinderGeometry(0.14, 0.18, 1.15, 6);
  const trayGeo = new THREE.CylinderGeometry(0.36, 0.24, 0.18, 6);
  const boxGeo = new THREE.BoxGeometry(0.32, 0.38, 0.32);
  const roofGeo = new THREE.ConeGeometry(0.56, 0.34, 6);
  geometries.push(baseGeo, postGeo, trayGeo, boxGeo, roofGeo);

  const base = new THREE.Mesh(baseGeo, stoneMat);
  base.position.y = 0.17;
  const post = new THREE.Mesh(postGeo, stoneMat);
  post.position.y = 0.88;
  const tray = new THREE.Mesh(trayGeo, stoneMat);
  tray.position.y = 1.5;
  const glow = new THREE.Mesh(boxGeo, glowMat);
  glow.position.y = 1.76;
  const roof = new THREE.Mesh(roofGeo, darkRoofMat);
  roof.position.y = 2.12;

  base.castShadow = post.castShadow = roof.castShadow = true;
  base.receiveShadow = post.receiveShadow = true;
  g.add(base, post, tray, glow, roof);
  parent.add(g);
}

function addKirigakurePineTree(
  parent: THREE.Group,
  x: number,
  y: number,
  z: number,
  rotY: number,
  scale: number,
  _barkMat: THREE.Material,
  _foliageMats: THREE.Material[],
  _geometries: THREE.BufferGeometry[],
): void {
  const seed = Math.abs(Math.round(x * 13 + z * 29 + rotY * 17)) + 11;
  const pine = buildAAANiwakiPine({
    species: seed % 3 === 0 ? 'kumoPine' : 'kiriPine',
    scale: scale * 1.38,
    darkVariant: seed % 2 === 0,
    windswept: true,
    seed,
    highDetail: false,
  });
  pine.position.set(x, y, z);
  pine.rotation.y = rotY;
  parent.add(pine);
}

function addStudentBench(
  parent: THREE.Group,
  x: number,
  y: number,
  z: number,
  rotY: number,
  cedarMat: THREE.Material,
  stoneMat: THREE.Material,
  ironMat: THREE.Material,
  geometries: THREE.BufferGeometry[],
  withBackrest = true,
): void {
  const bench = new THREE.Group();
  bench.position.set(x, y, z);
  bench.rotation.y = rotY;

  const seatGeo = new THREE.BoxGeometry(2.35, 0.1, 0.58);
  const legGeo = new THREE.BoxGeometry(0.24, 0.46, 0.48);
  geometries.push(seatGeo, legGeo);

  const seat = new THREE.Mesh(seatGeo, cedarMat);
  seat.position.y = 0.48;
  seat.castShadow = seat.receiveShadow = true;
  bench.add(seat);

  for (const sx of [-0.88, 0.88]) {
    const leg = new THREE.Mesh(legGeo, stoneMat);
    leg.position.set(sx, 0.23, 0);
    leg.castShadow = leg.receiveShadow = true;
    bench.add(leg);
  }

  if (withBackrest) {
    const backGeo = new THREE.BoxGeometry(2.35, 0.34, 0.08);
    const postGeo = new THREE.BoxGeometry(0.07, 0.54, 0.07);
    geometries.push(backGeo, postGeo);
    const back = new THREE.Mesh(backGeo, cedarMat);
    back.position.set(0, 0.86, -0.26);
    back.rotation.x = -0.14;
    back.castShadow = true;
    bench.add(back);

    for (const sx of [-0.88, 0.88]) {
      const post = new THREE.Mesh(postGeo, ironMat);
      post.position.set(sx, 0.72, -0.23);
      post.rotation.x = -0.14;
      bench.add(post);
    }
  }

  parent.add(bench);
}

// ============================================================================
// Main 3D Builder for Kirigakure Ninja Academy Campus
// ============================================================================

export function buildKirigakureAcademyCampusMeshes(
  terrain: OpenWorldTerrain,
  palette: KiriMaterialPalette,
  maxAnisotropy = 8,
): KirigakureAcademyCampusMeshes {
  const data = buildKirigakureAcademyCampusData(terrain);
  const group = new THREE.Group();
  group.name = 'Kirigakure_Ninja_Academy_Campus';

  const geometries: THREE.BufferGeometry[] = [];
  const materials: THREE.Material[] = [];
  const textures: THREE.Texture[] = [];
  const emissiveMaterials: THREE.MeshStandardMaterial[] = [];

  // Dedicated calibrated PBR materials matching Kirigakure's misty palette with strong roughness contrast
  const stoneWallMat = new THREE.MeshStandardMaterial({
    color: 0xb7b9b6,
    roughness: 0.86,
    metalness: 0.04,
  });
  const darkSlateMat = new THREE.MeshStandardMaterial({
    color: 0x525d69,
    roughness: 0.72,
    metalness: 0.08,
  });
  const walkwayMat = new THREE.MeshStandardMaterial({
    color: 0x677480,
    roughness: 0.66,
    metalness: 0.06,
  });
  const curbStoneMat = new THREE.MeshStandardMaterial({
    color: 0x99a4ad,
    roughness: 0.82,
    metalness: 0.05,
  });
  const indigoRoofMat = new THREE.MeshStandardMaterial({
    color: 0x2d4f7c,
    roughness: 0.44,
    metalness: 0.16,
  });
  const plumRoofMat = new THREE.MeshStandardMaterial({
    color: 0x55354f,
    roughness: 0.48,
    metalness: 0.14,
  });
  const cedarWoodMat = new THREE.MeshStandardMaterial({
    color: 0x8e6440,
    roughness: 0.78,
    metalness: 0.03,
  });
  const darkTimberMat = new THREE.MeshStandardMaterial({
    color: 0x4b3626,
    roughness: 0.84,
    metalness: 0.04,
  });
  const barkMat = new THREE.MeshStandardMaterial({
    color: 0x463930,
    roughness: 0.92,
    metalness: 0.02,
  });
  const ropeMat = new THREE.MeshStandardMaterial({
    color: 0xc8a974,
    roughness: 0.9,
    metalness: 0.0,
  });
  const ironMat = new THREE.MeshStandardMaterial({
    color: 0x27303a,
    roughness: 0.34,
    metalness: 0.72,
  });
  const bronzeMat = new THREE.MeshStandardMaterial({
    color: 0x9c7b43,
    roughness: 0.32,
    metalness: 0.78,
  });
  const dirtEarthMat = new THREE.MeshStandardMaterial({
    color: 0x9b876b,
    roughness: 0.94,
    metalness: 0.0,
  });
  const chalkLineMat = new THREE.MeshStandardMaterial({
    color: 0xe6e9ea,
    roughness: 0.92,
    metalness: 0.0,
  });
  const waterPoolMat = new THREE.MeshStandardMaterial({
    color: 0x2a8894,
    roughness: 0.14,
    metalness: 0.22,
    transparent: true,
    opacity: 0.86,
  });
  const waterFoamMat = new THREE.MeshStandardMaterial({
    color: 0xbceef2,
    roughness: 0.28,
    metalness: 0.08,
    transparent: true,
    opacity: 0.84,
  });
  const pineDeepMat = new THREE.MeshStandardMaterial({
    color: 0x264b38,
    roughness: 0.88,
    metalness: 0.02,
    flatShading: true,
  });
  const pineMidMat = new THREE.MeshStandardMaterial({
    color: 0x336348,
    roughness: 0.85,
    metalness: 0.02,
    flatShading: true,
  });
  const pineBrightMat = new THREE.MeshStandardMaterial({
    color: 0x457c58,
    roughness: 0.82,
    metalness: 0.02,
    flatShading: true,
  });
  const mossRockMat = new THREE.MeshStandardMaterial({
    color: 0x5c6d63,
    roughness: 0.9,
    metalness: 0.03,
    flatShading: true,
  });
  const bannerFabricMat = new THREE.MeshStandardMaterial({
    color: 0x2a5684,
    roughness: 0.74,
    metalness: 0.04,
  });
  const lanternGlowMat = new THREE.MeshStandardMaterial({
    color: 0xfff0c4,
    emissive: 0xffb84d,
    emissiveIntensity: 1.3,
    roughness: 0.3,
    metalness: 0.0,
  });
  emissiveMaterials.push(lanternGlowMat);

  materials.push(
    stoneWallMat,
    darkSlateMat,
    walkwayMat,
    curbStoneMat,
    indigoRoofMat,
    plumRoofMat,
    cedarWoodMat,
    darkTimberMat,
    barkMat,
    ropeMat,
    ironMat,
    bronzeMat,
    dirtEarthMat,
    chalkLineMat,
    waterPoolMat,
    waterFoamMat,
    pineDeepMat,
    pineMidMat,
    pineBrightMat,
    mossRockMat,
    bannerFabricMat,
    lanternGlowMat,
  );

  // Canvas-textured hero plaques & boards
  const signTex = createAcademySignTexture(maxAnisotropy);
  if (signTex) textures.push(signTex);
  const signMat = new THREE.MeshStandardMaterial({
    color: 0xffffff,
    map: signTex ?? undefined,
    roughness: 0.45,
    metalness: 0.12,
  });

  const chalkTex = createChalkboardTexture(maxAnisotropy);
  if (chalkTex) textures.push(chalkTex);
  const chalkMat = new THREE.MeshStandardMaterial({
    color: 0xffffff,
    map: chalkTex ?? undefined,
    roughness: 0.82,
    metalness: 0.02,
  });

  const bullseyeTex = createBullseyeTexture(maxAnisotropy);
  if (bullseyeTex) textures.push(bullseyeTex);
  const bullseyeMat = new THREE.MeshStandardMaterial({
    color: 0xffffff,
    map: bullseyeTex ?? undefined,
    roughness: 0.78,
    metalness: 0.02,
  });
  materials.push(signMat, chalkMat, bullseyeMat);

  const foliageMats = [pineDeepMat, pineMidMat, pineBrightMat];

  // =========================================================================
  // 1. CRISP WET-SLATE CAMPUS WALKWAYS & CENTRAL ASSEMBLY QUAD
  // =========================================================================
  for (const w of data.walkways) {
    const deckGeo = new THREE.BoxGeometry(w.widthM, 0.14, w.depthM);
    const curbGeo = new THREE.BoxGeometry(w.widthM + 0.44, 0.1, w.depthM + 0.44);
    geometries.push(deckGeo, curbGeo);

    const curb = new THREE.Mesh(curbGeo, curbStoneMat);
    curb.position.set(w.cx, w.y + 0.02, w.cz);
    curb.receiveShadow = true;

    const deck = new THREE.Mesh(deckGeo, walkwayMat);
    deck.position.set(w.cx, w.y + 0.06, w.cz);
    deck.receiveShadow = true;
    group.add(curb, deck);
  }

  // Central Ceremonial Crossroads Medallion where Promenade meets East-West Walkway (138, -72.5)
  {
    const my = sampleTerrainHeight(terrain, 138, -72.5);
    const outerMedGeo = new THREE.CylinderGeometry(4.4, 4.6, 0.16, 24);
    const innerMedGeo = new THREE.CylinderGeometry(3.2, 3.2, 0.18, 24);
    geometries.push(outerMedGeo, innerMedGeo);
    const outerMed = new THREE.Mesh(outerMedGeo, curbStoneMat);
    outerMed.position.set(138, my + 0.06, -72.5);
    outerMed.receiveShadow = true;
    const innerMed = new THREE.Mesh(innerMedGeo, darkSlateMat);
    innerMed.position.set(138, my + 0.075, -72.5);
    innerMed.receiveShadow = true;
    const crestRingGeo = new THREE.TorusGeometry(2.1, 0.14, 8, 28);
    const crestDotGeo = new THREE.CylinderGeometry(0.85, 0.9, 0.19, 18);
    geometries.push(crestRingGeo, crestDotGeo);
    const crestRing = new THREE.Mesh(crestRingGeo, indigoRoofMat);
    crestRing.rotation.x = Math.PI * 0.5;
    crestRing.position.set(138, my + 0.16, -72.5);
    const crestDot = new THREE.Mesh(crestDotGeo, curbStoneMat);
    crestDot.position.set(138, my + 0.09, -72.5);
    group.add(outerMed, innerMed, crestRing, crestDot);
  }

  // Stepping stones leading from the East-West walkway onto the Swing Tree Lawn
  for (const [sx, sz] of [
    [120.0, -70.0],
    [118.8, -68.2],
    [117.6, -66.2],
    [116.8, -64.0],
  ] as const) {
    const sy = sampleTerrainHeight(terrain, sx, sz);
    const stepGeo = new THREE.CylinderGeometry(0.62, 0.72, 0.12, 7);
    geometries.push(stepGeo);
    const step = new THREE.Mesh(stepGeo, curbStoneMat);
    step.position.set(sx, sy + 0.04, sz);
    step.receiveShadow = true;
    group.add(step);
  }

  // =========================================================================
  // 2. WALLED STONE-AND-IRON CAMPUS PERIMETER FENCE + GRAND MAIN GATEHOUSE
  // =========================================================================
  for (const seg of data.fenceSegments) {
    const dx = seg.x2 - seg.x1;
    const dz = seg.z2 - seg.z1;
    const len = Math.hypot(dx, dz);
    if (len < 1) continue;
    const cx = (seg.x1 + seg.x2) * 0.5;
    const cz = (seg.z1 + seg.z2) * 0.5;
    const angle = Math.atan2(dx, dz); // aligns local Z with segment vector

    const segGroup = new THREE.Group();
    segGroup.position.set(cx, seg.y, cz);
    segGroup.rotation.y = angle;

    // Battered stone dwarf wall + coping ledge
    const wallGeo = new THREE.BoxGeometry(0.62, 1.18, len);
    const copingGeo = new THREE.BoxGeometry(0.78, 0.16, len + 0.1);
    const topRailGeo = new THREE.BoxGeometry(0.12, 0.09, len);
    const midRailGeo = new THREE.BoxGeometry(0.09, 0.07, len);
    geometries.push(wallGeo, copingGeo, topRailGeo, midRailGeo);

    const wall = new THREE.Mesh(wallGeo, stoneWallMat);
    wall.position.y = 0.59;
    wall.castShadow = wall.receiveShadow = true;
    const coping = new THREE.Mesh(copingGeo, curbStoneMat);
    coping.position.y = 1.24;
    coping.castShadow = coping.receiveShadow = true;
    const topRail = new THREE.Mesh(topRailGeo, ironMat);
    topRail.position.y = 2.26;
    const midRail = new THREE.Mesh(midRailGeo, ironMat);
    midRail.position.y = 1.62;
    segGroup.add(wall, coping, topRail, midRail);

    // Iron vertical picket bars (spaced cleanly every 1.4m for open campus sightlines)
    const picketCount = Math.max(2, Math.floor(len / 1.4));
    const picketGeo = new THREE.BoxGeometry(0.06, 0.96, 0.06);
    geometries.push(picketGeo);
    for (let i = 1; i < picketCount; i++) {
      const zOff = -len * 0.5 + (i / picketCount) * len;
      const picket = new THREE.Mesh(picketGeo, ironMat);
      picket.position.set(0, 1.78, zOff);
      segGroup.add(picket);
    }

    // Chamfered stone perimeter piers with indigo tile caps every ~12m
    const pierCount = Math.max(2, Math.round(len / 12) + 1);
    const pierGeo = new THREE.BoxGeometry(0.95, 2.55, 0.95);
    const capGeo = new THREE.ConeGeometry(0.76, 0.42, 4);
    geometries.push(pierGeo, capGeo);
    for (let i = 0; i < pierCount; i++) {
      const t = i / (pierCount - 1);
      const zOff = -len * 0.5 + t * len;
      const pier = new THREE.Mesh(pierGeo, stoneWallMat);
      pier.position.set(0, 1.275, zOff);
      pier.castShadow = pier.receiveShadow = true;
      const cap = new THREE.Mesh(capGeo, indigoRoofMat);
      cap.position.set(0, 2.74, zOff);
      cap.rotation.y = Math.PI * 0.25;
      cap.castShadow = true;
      segGroup.add(pier, cap);
    }

    group.add(segGroup);
  }

  // Grand Kirigakure Curved-Eave Academy Main Gatehouse (South Entrance at 138, -44)
  {
    const gate = new THREE.Group();
    gate.position.set(data.mainGate.x, data.mainGate.y, data.mainGate.z);

    // Twin massive stone & cedar gate piers
    const pierBaseGeo = new THREE.BoxGeometry(1.65, 2.6, 1.75);
    const colGeo = new THREE.CylinderGeometry(0.38, 0.44, 4.8, 12);
    const beamMainGeo = new THREE.BoxGeometry(11.4, 0.62, 0.95);
    const beamSubGeo = new THREE.BoxGeometry(10.6, 0.34, 0.65);
    const roofLowerGeo = new THREE.BoxGeometry(13.2, 0.46, 3.6);
    const roofUpperGeo = new THREE.BoxGeometry(11.4, 0.95, 2.55);
    const ridgeGeo = new THREE.BoxGeometry(12.0, 0.36, 0.56);
    const signBoardGeo = new THREE.BoxGeometry(5.6, 1.65, 0.2);
    geometries.push(
      pierBaseGeo,
      colGeo,
      beamMainGeo,
      beamSubGeo,
      roofLowerGeo,
      roofUpperGeo,
      ridgeGeo,
      signBoardGeo,
    );

    for (const sx of [-1, 1]) {
      const pBase = new THREE.Mesh(pierBaseGeo, stoneWallMat);
      pBase.position.set(sx * 4.55, 1.3, 0);
      pBase.castShadow = pBase.receiveShadow = true;
      const col = new THREE.Mesh(colGeo, darkTimberMat);
      col.position.set(sx * 4.55, 4.1, 0);
      col.castShadow = true;
      gate.add(pBase, col);

      // Flanking Kirigakure wave banners on the gate posts
      const poleGeo = new THREE.CylinderGeometry(0.06, 0.08, 4.4, 8);
      const clothGeo = new THREE.BoxGeometry(0.08, 2.2, 0.72);
      geometries.push(poleGeo, clothGeo);
      const pole = new THREE.Mesh(poleGeo, ironMat);
      pole.position.set(sx * 5.65, 2.2, 0.85);
      const cloth = new THREE.Mesh(clothGeo, bannerFabricMat);
      cloth.position.set(sx * 5.65, 3.05, 1.24);
      gate.add(pole, cloth);

      // Warm gate lanterns hanging under the outer eaves
      const lGlowGeo = new THREE.CylinderGeometry(0.24, 0.22, 0.52, 8);
      geometries.push(lGlowGeo);
      const lGlow = new THREE.Mesh(lGlowGeo, lanternGlowMat);
      lGlow.position.set(sx * 3.45, 4.82, 0.8);
      gate.add(lGlow);
    }

    const beamMain = new THREE.Mesh(beamMainGeo, darkTimberMat);
    beamMain.position.set(0, 5.55, 0);
    beamMain.castShadow = true;
    const beamSub = new THREE.Mesh(beamSubGeo, cedarWoodMat);
    beamSub.position.set(0, 6.18, 0);
    const roofLower = new THREE.Mesh(roofLowerGeo, plumRoofMat);
    roofLower.position.set(0, 6.56, 0);
    roofLower.castShadow = true;
    const roofUpper = new THREE.Mesh(roofUpperGeo, indigoRoofMat);
    roofUpper.position.set(0, 7.22, 0);
    roofUpper.castShadow = true;
    const ridge = new THREE.Mesh(ridgeGeo, ironMat);
    ridge.position.set(0, 7.82, 0);

    // Upturned Kirigakure corner roof tips on the gatehouse
    const eaveTipGeo = new THREE.BoxGeometry(1.5, 0.24, 3.45);
    geometries.push(eaveTipGeo);
    for (const sx of [-1, 1]) {
      const tip = new THREE.Mesh(eaveTipGeo, indigoRoofMat);
      tip.position.set(sx * 6.75, 6.82, 0);
      tip.rotation.z = sx * 0.28;
      tip.castShadow = true;
      gate.add(tip);
    }

    // Front Kirigakure Academy nameplate plaque ('霧隠れ 忍者学校') suspended cleanly beneath the main beam!
    const signBracketGeo = new THREE.BoxGeometry(0.12, 0.52, 0.12);
    geometries.push(signBracketGeo);
    for (const sx of [-1.95, 1.95]) {
      const br = new THREE.Mesh(signBracketGeo, ironMat);
      br.position.set(sx, 5.28, 0.56);
      gate.add(br);
    }
    const signFront = new THREE.Mesh(signBoardGeo, signMat);
    signFront.position.set(0, 4.55, 0.62);
    gate.add(beamMain, beamSub, roofLower, roofUpper, ridge, signFront);
    group.add(gate);
  }

  // West Stream Pedestrian Gate Posts
  {
    const wg = new THREE.Group();
    wg.position.set(data.westSideGate.x, data.westSideGate.y, data.westSideGate.z);
    for (const sz of [-2.4, 2.4]) {
      addStoneLantern(wg, 0, 0, sz, stoneWallMat, indigoRoofMat, lanternGlowMat, geometries, 1.25);
    }
    group.add(wg);
  }

  // =========================================================================
  // 3. THE ICONIC ANCIENT MIST-PINE SWING TREE & STUDENT HANG-OUT MEADOW
  //    (Direct loving homage to Naruto's Academy swing — 100% Hidden Mist!)
  // =========================================================================
  {
    const st = data.swingTree;
    const swingGroup = new THREE.Group();
    swingGroup.position.set(st.x, st.y, st.z);

    // Soft worn sandy-earth ground patch beneath the overhanging swing seat
    const dirtGeo = new THREE.CylinderGeometry(3.4, 3.6, 0.08, 24);
    geometries.push(dirtGeo);
    const dirtPatch = new THREE.Mesh(dirtGeo, dirtEarthMat);
    dirtPatch.position.set(3.2, 0.02, 0.8);
    dirtPatch.receiveShadow = true;
    swingGroup.add(dirtPatch);

    // Flared mossy coastal boulders cradling the ancient tree roots
    const rootRockSpecs: Array<[number, number, number, number]> = [
      [-1.1, 0.45, 0.8, 0.92],
      [1.05, 0.38, -0.95, 0.82],
      [-0.75, 0.35, -1.1, 0.74],
      [1.25, 0.32, 0.72, 0.68],
      [-1.4, 0.28, -0.25, 0.62],
    ];
    for (const [rx, ry, rz, rr] of rootRockSpecs) {
      const rockGeo = new THREE.DodecahedronGeometry(rr, 1);
      geometries.push(rockGeo);
      const rock = new THREE.Mesh(rockGeo, mossRockMat);
      rock.position.set(rx, ry, rz);
      rock.scale.set(1.25, 0.68, 1.05);
      rock.castShadow = rock.receiveShadow = true;
      swingGroup.add(rock);
    }

    // Thick flared root buttresses anchoring the tree solidly into the earth
    for (let i = 0; i < 5; i++) {
      const ang = (i / 5) * Math.PI * 2 + 0.3;
      const rootCurve = new THREE.CatmullRomCurve3([
        new THREE.Vector3(Math.cos(ang) * 0.45, 1.5, Math.sin(ang) * 0.45),
        new THREE.Vector3(Math.cos(ang) * 1.15, 0.55, Math.sin(ang) * 1.15),
        new THREE.Vector3(Math.cos(ang) * 1.75, -0.1, Math.sin(ang) * 1.75),
      ]);
      const rootGeo = new THREE.TubeGeometry(rootCurve, 8, 0.26, 7, false);
      geometries.push(rootGeo);
      const rootMesh = new THREE.Mesh(rootGeo, barkMat);
      rootMesh.castShadow = rootMesh.receiveShadow = true;
      swingGroup.add(rootMesh);
    }

    // Sweeping gnarled main trunk rising ~9.4m with natural graceful coastal lean
    const trunkCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(0, -0.1, 0),
      new THREE.Vector3(0.25, 2.3, 0.12),
      new THREE.Vector3(0.68, 4.9, 0.28),
      new THREE.Vector3(0.32, 7.2, -0.18),
      new THREE.Vector3(-0.22, 9.1, -0.35),
    ]);
    const trunkGeo = new THREE.TubeGeometry(trunkCurve, 18, 0.62, 10, false);
    geometries.push(trunkGeo);
    const trunkMesh = new THREE.Mesh(trunkGeo, barkMat);
    trunkMesh.castShadow = trunkMesh.receiveShadow = true;
    swingGroup.add(trunkMesh);

    // HERO OVERHANGING SWING BOUGH reaching out over the student lawn (+X toward quad!)
    const swingBoughCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(0.58, 4.75, 0.24),
      new THREE.Vector3(2.35, 5.18, 0.62),
      new THREE.Vector3(4.15, 5.05, 0.92),
      new THREE.Vector3(5.65, 5.38, 1.18),
    ]);
    const swingBoughGeo = new THREE.TubeGeometry(swingBoughCurve, 14, 0.27, 8, false);
    geometries.push(swingBoughGeo);
    const swingBough = new THREE.Mesh(swingBoughGeo, barkMat);
    swingBough.castShadow = swingBough.receiveShadow = true;
    swingGroup.add(swingBough);

    // Secondary counter-balancing upper Mist-Pine limbs for a wide, iconic anime tree silhouette
    const secondaryBranches: THREE.Vector3[][] = [
      [
        new THREE.Vector3(0.55, 5.8, 0.1),
        new THREE.Vector3(-1.8, 6.6, 1.25),
        new THREE.Vector3(-3.8, 7.1, 2.05),
      ],
      [
        new THREE.Vector3(0.42, 6.4, -0.08),
        new THREE.Vector3(-1.4, 7.4, -1.9),
        new THREE.Vector3(-3.1, 8.1, -3.2),
      ],
      [
        new THREE.Vector3(0.36, 7.1, -0.12),
        new THREE.Vector3(2.2, 8.0, -1.55),
        new THREE.Vector3(4.0, 8.5, -2.2),
      ],
      [
        new THREE.Vector3(0.18, 7.8, -0.2),
        new THREE.Vector3(1.8, 9.2, 1.4),
        new THREE.Vector3(3.1, 9.8, 2.1),
      ],
    ];
    for (const pts of secondaryBranches) {
      const brGeo = new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 10, 0.2, 7, false);
      geometries.push(brGeo);
      const br = new THREE.Mesh(brGeo, barkMat);
      br.castShadow = true;
      swingGroup.add(br);
    }

    // Lush layered Kirigakure bonsai-like coastal pine foliage clouds with outward-normal alpha-cutout leaf cards!
    const fMats = getFoliageMaterials();
    const kiriPine = fMats.species.kiriPine;
    const jadePine = fMats.species.kumoPine;
    const canopyCenter = new THREE.Vector3(0.4, 8.2, 0.1);
    const midCards: LeafCardPlacement[] = [];
    const lightCards: LeafCardPlacement[] = [];
    let rngState = 88421 >>> 0;
    const swingRng = () => {
      rngState = (Math.imul(1664525, rngState) + 1013904223) >>> 0;
      return rngState / 0x100000000;
    };

    const canopyClouds: Array<[number, number, number, number, number, number]> = [
      [5.55, 5.88, 1.18, 2.15, 0.95, 1],
      [4.2, 6.22, 0.92, 1.98, 0.92, 0],
      [5.05, 6.45, 1.48, 1.52, 0.78, 2],
      [-3.65, 7.5, 2.05, 2.25, 1.0, 0],
      [-2.05, 7.9, 1.35, 2.12, 1.02, 2],
      [-3.05, 8.45, -3.0, 2.22, 1.04, 1],
      [3.75, 8.8, -2.05, 2.18, 1.0, 1],
      [2.75, 9.95, 1.85, 2.28, 1.08, 2],
      [0.1, 9.75, -0.35, 2.85, 1.36, 0],
      [-1.25, 10.55, 0.45, 2.05, 1.06, 2],
      [1.35, 10.45, -0.85, 2.02, 1.02, 1],
      [-0.05, 11.35, -0.2, 1.82, 0.92, 2],
      [0.75, 9.15, 0.65, 1.72, 0.86, 1],
    ];
    for (let idx = 0; idx < canopyClouds.length; idx++) {
      const [cx, cy, cz, rx, ry, mi] = canopyClouds[idx];
      const rz = rx * 0.94;
      const cloudGeo = createFoliageCloudGeo(rx * 1.04, ry, rz, 17 + idx * 7.3, 2, 0.48);
      geometries.push(cloudGeo);
      const padMat = mi === 0 ? kiriPine.shadow : mi === 1 ? kiriPine.mid : jadePine.highlight;
      const cloud = new THREE.Mesh(cloudGeo, padMat);
      cloud.position.set(cx, cy, cz);
      cloud.rotation.y = idx * 0.85;
      cloud.castShadow = true;
      cloud.receiveShadow = true;
      swingGroup.add(cloud);

      scatterCardsOnPuff(
        mi === 2 ? lightCards : midCards,
        new THREE.Vector3(cx, cy, cz),
        rx * 1.04,
        ry,
        rz,
        canopyCenter,
        10,
        rx * 1.25,
        swingRng,
        lightCards,
      );
    }

    // Merged outward-normal alpha-cutout botanical leaf-card shells wrapping the entire hero tree crown
    if (midCards.length > 0) {
      const midGeo = buildMergedLeafCardsGeo(midCards);
      geometries.push(midGeo);
      const midMesh = new THREE.Mesh(midGeo, kiriPine.leafCardMid);
      midMesh.castShadow = true;
      midMesh.receiveShadow = true;
      swingGroup.add(midMesh);
    }
    if (lightCards.length > 0) {
      const hiGeo = buildMergedLeafCardsGeo(lightCards);
      geometries.push(hiGeo);
      const hiMesh = new THREE.Mesh(hiGeo, jadePine.leafCardLight);
      hiMesh.castShadow = true;
      hiMesh.receiveShadow = true;
      swingGroup.add(hiMesh);
    }

    // Delicate swaying mist-moss garlands draping from the ancient overarching boughs
    const mossDrops: Array<[number, number, number, number]> = [
      [2.15, 4.95, 0.58, 1.25],
      [5.15, 5.25, 1.12, 1.45],
      [-2.65, 6.7, 1.55, 1.55],
      [-2.15, 7.4, -2.25, 1.35],
      [2.9, 8.0, -1.65, 1.45],
    ];
    for (let mi = 0; mi < mossDrops.length; mi++) {
      const [mx, my, mz, mLen] = mossDrops[mi];
      const dGeo = createHangingMossDrapeGeo(mLen, 0.34, 601 + mi * 17);
      geometries.push(dGeo);
      const drape = new THREE.Mesh(dGeo, fMats.hangingMoss);
      drape.position.set(mx, my, mz);
      swingGroup.add(drape);
    }

    // THE ICONIC ROPE-AND-CEDAR SWING suspended cleanly from the overhanging bough!
    const swingAssembly = new THREE.Group();
    swingAssembly.position.set(3.85, 5.05, 0.88);
    swingAssembly.rotation.y = 0.22;
    // Slight natural forward tilt as if gently swaying in the mist breeze
    swingAssembly.rotation.x = 0.08;

    const ropeLen = 3.85;
    const ropeGeo = new THREE.CylinderGeometry(0.035, 0.035, ropeLen, 8);
    const knotGeo = new THREE.TorusGeometry(0.3, 0.065, 8, 14);
    const seatGeo = new THREE.BoxGeometry(1.32, 0.11, 0.46);
    const underKnotGeo = new THREE.SphereGeometry(0.075, 8, 8);
    geometries.push(ropeGeo, knotGeo, seatGeo, underKnotGeo);

    for (const sx of [-0.52, 0.52]) {
      const knot = new THREE.Mesh(knotGeo, ropeMat);
      knot.position.set(sx, 0.02, 0);
      knot.rotation.y = Math.PI * 0.5;
      swingAssembly.add(knot);

      const rope = new THREE.Mesh(ropeGeo, ropeMat);
      rope.position.set(sx, -ropeLen * 0.5, 0);
      rope.castShadow = true;
      swingAssembly.add(rope);

      const bottomKnot = new THREE.Mesh(underKnotGeo, ropeMat);
      bottomKnot.position.set(sx, -ropeLen - 0.08, 0);
      swingAssembly.add(bottomKnot);
    }

    const seatPlank = new THREE.Mesh(seatGeo, cedarWoodMat);
    seatPlank.position.set(0, -ropeLen, 0);
    seatPlank.castShadow = seatPlank.receiveShadow = true;
    swingAssembly.add(seatPlank);

    swingGroup.add(swingAssembly);

    // Warm stone lantern nestled beside the swing tree roots
    addStoneLantern(swingGroup, -2.5, 0, 2.4, stoneWallMat, indigoRoofMat, lanternGlowMat, geometries, 1.05);

    group.add(swingGroup);
  }

  // =========================================================================
  // 4. OUTDOOR SENSEI LECTURE PAVILION & OPEN-AIR LEARNING CIRCLE (NW Lawn)
  // =========================================================================
  {
    const lp = data.lecturePavilion;
    const pav = new THREE.Group();
    pav.position.set(lp.x, lp.y, lp.z);

    // Raised cedar teaching deck + front step
    const deckGeo = new THREE.BoxGeometry(8.0, 0.46, 4.8);
    const stepGeo = new THREE.BoxGeometry(4.4, 0.22, 0.72);
    const postGeo = new THREE.CylinderGeometry(0.16, 0.19, 3.35, 10);
    const eavesGeo = new THREE.BoxGeometry(9.2, 0.28, 6.0);
    const gableRoofGeo = new THREE.ConeGeometry(5.6, 1.65, 4);
    geometries.push(deckGeo, stepGeo, postGeo, eavesGeo, gableRoofGeo);

    const deck = new THREE.Mesh(deckGeo, cedarWoodMat);
    deck.position.y = 0.23;
    deck.castShadow = deck.receiveShadow = true;
    const step = new THREE.Mesh(stepGeo, curbStoneMat);
    step.position.set(0, 0.11, 2.72);
    step.receiveShadow = true;
    pav.add(deck, step);

    for (const sx of [-3.4, 3.4]) {
      for (const sz of [-1.85, 1.85]) {
        const post = new THREE.Mesh(postGeo, darkTimberMat);
        post.position.set(sx, 2.1, sz);
        post.castShadow = true;
        pav.add(post);
      }
    }

    const eaves = new THREE.Mesh(eavesGeo, plumRoofMat);
    eaves.position.y = 3.85;
    eaves.castShadow = true;
    const roof = new THREE.Mesh(gableRoofGeo, indigoRoofMat);
    roof.position.y = 4.78;
    roof.rotation.y = Math.PI * 0.25;
    roof.scale.set(1.18, 1.0, 0.78);
    roof.castShadow = true;
    pav.add(eaves, roof);

    // Outdoor Sensei Chalkboard with Water-Jutsu & Shuriken Lessons!
    const boardFrameGeo = new THREE.BoxGeometry(4.5, 2.25, 0.18);
    const boardFaceGeo = new THREE.BoxGeometry(4.2, 1.98, 0.06);
    const chalkTrayGeo = new THREE.BoxGeometry(4.3, 0.12, 0.28);
    const standPostGeo = new THREE.BoxGeometry(0.16, 2.65, 0.16);
    geometries.push(boardFrameGeo, boardFaceGeo, chalkTrayGeo, standPostGeo);

    const frame = new THREE.Mesh(boardFrameGeo, darkTimberMat);
    frame.position.set(0, 2.15, -1.25);
    const face = new THREE.Mesh(boardFaceGeo, chalkMat);
    face.position.set(0, 2.15, -1.14);
    const tray = new THREE.Mesh(chalkTrayGeo, cedarWoodMat);
    tray.position.set(0, 1.02, -1.1);
    pav.add(frame, face, tray);

    for (const sx of [-2.0, 2.0]) {
      const sp = new THREE.Mesh(standPostGeo, darkTimberMat);
      sp.position.set(sx, 1.75, -1.25);
      pav.add(sp);
    }

    // Wooden Sensei Lectern Desk with rolled scroll
    const lecternGeo = new THREE.BoxGeometry(1.15, 1.05, 0.68);
    const scrollGeo = new THREE.CylinderGeometry(0.08, 0.08, 0.56, 10);
    geometries.push(lecternGeo, scrollGeo);
    const lectern = new THREE.Mesh(lecternGeo, cedarWoodMat);
    lectern.position.set(1.85, 0.98, 0.65);
    lectern.castShadow = true;
    const scroll = new THREE.Mesh(scrollGeo, ropeMat);
    scroll.position.set(1.85, 1.56, 0.65);
    scroll.rotation.z = Math.PI * 0.5;
    pav.add(lectern, scroll);

    // Under-eave hanging study lanterns
    const studyGlowGeo = new THREE.SphereGeometry(0.18, 8, 8);
    geometries.push(studyGlowGeo);
    for (const sx of [-2.2, 2.2]) {
      const lg = new THREE.Mesh(studyGlowGeo, lanternGlowMat);
      lg.position.set(sx, 3.45, 1.6);
      pav.add(lg);
    }

    // Packed stone-and-earth learning semicircle terrace under the outdoor student benches
    const classPadGeo = new THREE.CylinderGeometry(6.8, 7.0, 0.08, 24, 1, false, -Math.PI * 0.5, Math.PI);
    geometries.push(classPadGeo);
    const classPad = new THREE.Mesh(classPadGeo, walkwayMat);
    classPad.position.set(0, 0.04, 7.6);
    classPad.rotation.y = Math.PI * 0.5;
    classPad.receiveShadow = true;
    pav.add(classPad);

    group.add(pav);
  }

  // =========================================================================
  // 5. STUDENT BENCHES, LUNCH PICNIC TABLES, AGILITY STUMPS & DRINKING FOUNTAIN
  // =========================================================================
  for (const bench of data.studentBenches) {
    const isClassBench = bench.id.startsWith('bench-class');
    addStudentBench(
      group,
      bench.x,
      bench.y,
      bench.z,
      bench.rotY ?? 0,
      cedarWoodMat,
      curbStoneMat,
      ironMat,
      geometries,
      !isClassBench,
    );
  }

  // Outdoor Student Lunch & Study Picnic Tables
  for (const tbl of data.picnicTables) {
    const tg = new THREE.Group();
    tg.position.set(tbl.x, tbl.y, tbl.z);
    tg.rotation.y = tbl.rotY ?? 0;

    const topGeo = new THREE.BoxGeometry(2.8, 0.1, 1.1);
    const benchGeo = new THREE.BoxGeometry(2.8, 0.08, 0.36);
    const legGeo = new THREE.BoxGeometry(0.14, 0.72, 1.85);
    geometries.push(topGeo, benchGeo, legGeo);

    const top = new THREE.Mesh(topGeo, cedarWoodMat);
    top.position.y = 0.78;
    top.castShadow = top.receiveShadow = true;
    tg.add(top);

    for (const sz of [-0.82, 0.82]) {
      const b = new THREE.Mesh(benchGeo, cedarWoodMat);
      b.position.set(0, 0.45, sz);
      b.castShadow = b.receiveShadow = true;
      tg.add(b);
    }
    for (const sx of [-1.05, 1.05]) {
      const l = new THREE.Mesh(legGeo, darkTimberMat);
      l.position.set(sx, 0.36, 0);
      l.castShadow = true;
      tg.add(l);
    }
    group.add(tg);
  }

  // Playful Timber Hop-Stumps & Low Agility Balance Beam (Recess Play Area!)
  for (let i = 0; i < data.agilityStumps.length; i++) {
    const st = data.agilityStumps[i];
    const h = 0.38 + (i % 4) * 0.14;
    const stumpGeo = new THREE.CylinderGeometry(0.32, 0.36, h, 10);
    const topCapGeo = new THREE.CylinderGeometry(0.28, 0.28, 0.03, 10);
    geometries.push(stumpGeo, topCapGeo);

    const stump = new THREE.Mesh(stumpGeo, barkMat);
    stump.position.set(st.x, st.y + h * 0.5, st.z);
    stump.castShadow = stump.receiveShadow = true;
    const topCap = new THREE.Mesh(topCapGeo, cedarWoodMat);
    topCap.position.set(st.x, st.y + h + 0.015, st.z);
    group.add(stump, topCap);
  }

  // Low Cedar Balance Beam right beside the hop-stumps
  {
    const bx = 126.0;
    const bz = -56.4;
    const by = sampleTerrainHeight(terrain, bx, bz);
    const beamGeo = new THREE.CylinderGeometry(0.15, 0.15, 6.2, 10);
    const cradleGeo = new THREE.BoxGeometry(0.24, 0.52, 0.62);
    geometries.push(beamGeo, cradleGeo);
    const beam = new THREE.Mesh(beamGeo, cedarWoodMat);
    beam.position.set(bx, by + 0.54, bz);
    beam.rotation.z = Math.PI * 0.5;
    beam.castShadow = beam.receiveShadow = true;
    group.add(beam);
    for (const sx of [-2.3, 2.3]) {
      const cradle = new THREE.Mesh(cradleGeo, darkTimberMat);
      cradle.position.set(bx + sx, by + 0.26, bz);
      cradle.castShadow = true;
      group.add(cradle);
    }
  }

  // Kirigakure Stone & Bamboo Drinking Fountain (Tsukubai)
  {
    const df = data.drinkingFountain;
    const fg = new THREE.Group();
    fg.position.set(df.x, df.y, df.z);

    const troughGeo = new THREE.BoxGeometry(2.1, 0.68, 1.1);
    const waterGeo = new THREE.BoxGeometry(1.72, 0.12, 0.74);
    const spoutPostGeo = new THREE.CylinderGeometry(0.08, 0.1, 1.18, 8);
    const spoutPipeGeo = new THREE.CylinderGeometry(0.05, 0.05, 0.62, 8);
    geometries.push(troughGeo, waterGeo, spoutPostGeo, spoutPipeGeo);

    const trough = new THREE.Mesh(troughGeo, stoneWallMat);
    trough.position.y = 0.34;
    trough.castShadow = trough.receiveShadow = true;
    const water = new THREE.Mesh(waterGeo, waterPoolMat);
    water.position.y = 0.66;
    const post = new THREE.Mesh(spoutPostGeo, pineMidMat);
    post.position.set(0, 0.59, -0.52);
    const pipe = new THREE.Mesh(spoutPipeGeo, pineBrightMat);
    pipe.position.set(0, 1.02, -0.24);
    pipe.rotation.x = Math.PI * 0.5 + 0.18;
    fg.add(trough, water, post, pipe);
    group.add(fg);
  }

  // Covered Campus Noticeboard & Student Dismissal Bell Frame flanking Main Gate
  {
    const nb = data.noticeboard;
    const ng = new THREE.Group();
    ng.position.set(nb.x, nb.y, nb.z);
    ng.rotation.y = nb.rotY ?? 0;
    const postGeo = new THREE.BoxGeometry(0.14, 2.45, 0.14);
    const boardGeo = new THREE.BoxGeometry(2.55, 1.35, 0.12);
    const roofGeo = new THREE.BoxGeometry(2.95, 0.18, 0.95);
    const flyerGeo = new THREE.BoxGeometry(0.42, 0.54, 0.03);
    geometries.push(postGeo, boardGeo, roofGeo, flyerGeo);

    for (const sx of [-1.22, 1.22]) {
      const p = new THREE.Mesh(postGeo, darkTimberMat);
      p.position.set(sx, 1.22, 0);
      p.castShadow = true;
      ng.add(p);
    }
    const board = new THREE.Mesh(boardGeo, cedarWoodMat);
    board.position.set(0, 1.58, 0);
    board.castShadow = true;
    const roof = new THREE.Mesh(roofGeo, plumRoofMat);
    roof.position.set(0, 2.48, 0);
    roof.rotation.x = 0.16;
    roof.castShadow = true;
    ng.add(board, roof);

    for (const [fx, fy, mat] of [
      [-0.78, 1.66, chalkLineMat],
      [-0.18, 1.56, ropeMat],
      [0.44, 1.68, chalkLineMat],
      [0.86, 1.44, bannerFabricMat],
    ] as const) {
      const flyer = new THREE.Mesh(flyerGeo, mat);
      flyer.position.set(fx, fy, 0.08);
      ng.add(flyer);
    }
    group.add(ng);
  }

  {
    const sb = data.schoolBell;
    const bg = new THREE.Group();
    bg.position.set(sb.x, sb.y, sb.z);
    bg.rotation.y = sb.rotY ?? 0;

    const plinthGeo = new THREE.BoxGeometry(2.3, 0.36, 2.3);
    const pillarGeo = new THREE.BoxGeometry(0.18, 2.95, 0.18);
    const hoodGeo = new THREE.ConeGeometry(1.95, 0.95, 4);
    const bellGeo = new THREE.CylinderGeometry(0.28, 0.44, 0.88, 14);
    geometries.push(plinthGeo, pillarGeo, hoodGeo, bellGeo);

    const plinth = new THREE.Mesh(plinthGeo, stoneWallMat);
    plinth.position.y = 0.18;
    plinth.receiveShadow = true;
    bg.add(plinth);
    for (const sx of [-0.82, 0.82]) {
      for (const sz of [-0.82, 0.82]) {
        const pil = new THREE.Mesh(pillarGeo, darkTimberMat);
        pil.position.set(sx, 1.82, sz);
        pil.castShadow = true;
        bg.add(pil);
      }
    }
    const hood = new THREE.Mesh(hoodGeo, indigoRoofMat);
    hood.position.y = 3.68;
    hood.rotation.y = Math.PI * 0.25;
    hood.castShadow = true;
    const bell = new THREE.Mesh(bellGeo, bronzeMat);
    bell.position.y = 2.25;
    bell.castShadow = true;
    bg.add(hood, bell);
    group.add(bg);
  }

  // =========================================================================
  // 6. KIRIGAKURE TEAL CHAKRA WATER-WALKING TRAINING POOL (Northeast Wing)
  // =========================================================================
  {
    const wp = data.waterWalkingPool;
    const poolGroup = new THREE.Group();
    poolGroup.position.set(wp.cx, wp.y, wp.cz);

    const outerW = wp.widthM;
    const outerD = wp.depthM;
    const rimT = 0.78;

    // Raised dark-basalt stone pool coping perimeter (4 crisp rims)
    const rimNSGeo = new THREE.BoxGeometry(outerW, 0.66, rimT);
    const rimEWGeo = new THREE.BoxGeometry(rimT, 0.66, outerD - rimT * 2);
    const floorGeo = new THREE.BoxGeometry(outerW - rimT * 2, 0.18, outerD - rimT * 2);
    const waterGeo = new THREE.BoxGeometry(outerW - rimT * 2, 0.14, outerD - rimT * 2);
    geometries.push(rimNSGeo, rimEWGeo, floorGeo, waterGeo);

    for (const sz of [-1, 1]) {
      const r = new THREE.Mesh(rimNSGeo, darkSlateMat);
      r.position.set(0, 0.33, sz * (outerD * 0.5 - rimT * 0.5));
      r.castShadow = r.receiveShadow = true;
      poolGroup.add(r);
    }
    for (const sx of [-1, 1]) {
      const r = new THREE.Mesh(rimEWGeo, darkSlateMat);
      r.position.set(sx * (outerW * 0.5 - rimT * 0.5), 0.33, 0);
      r.castShadow = r.receiveShadow = true;
      poolGroup.add(r);
    }

    const poolFloor = new THREE.Mesh(floorGeo, curbStoneMat);
    poolFloor.position.y = 0.12;
    const poolWater = new THREE.Mesh(waterGeo, waterPoolMat);
    poolWater.position.y = 0.52;
    poolGroup.add(poolFloor, poolWater);

    // Carved Kirigakure stone water-spout fountain wall on the north rim feeding the training pool!
    const spoutWallGeo = new THREE.BoxGeometry(3.6, 2.2, 0.92);
    const spoutCapGeo = new THREE.BoxGeometry(4.1, 0.28, 1.25);
    const fallSheetGeo = new THREE.BoxGeometry(1.15, 1.35, 0.12);
    const splashGeo = new THREE.CylinderGeometry(0.95, 1.25, 0.08, 14);
    geometries.push(spoutWallGeo, spoutCapGeo, fallSheetGeo, splashGeo);

    const sWall = new THREE.Mesh(spoutWallGeo, stoneWallMat);
    sWall.position.set(0, 1.1, -outerD * 0.5 + 0.15);
    sWall.castShadow = true;
    const sCap = new THREE.Mesh(spoutCapGeo, indigoRoofMat);
    sCap.position.set(0, 2.3, -outerD * 0.5 + 0.15);
    const fallSheet = new THREE.Mesh(fallSheetGeo, waterFoamMat);
    fallSheet.position.set(0, 1.12, -outerD * 0.5 + 0.76);
    const splash = new THREE.Mesh(splashGeo, waterFoamMat);
    splash.position.set(0, 0.59, -outerD * 0.5 + 1.05);
    poolGroup.add(sWall, sCap, fallSheet, splash);

    // 9 Staggered Cedar Chakra-Balance Training Pilings rising from the teal water!
    const pilingCoords: Array<[number, number, number]> = [
      [-4.6, -2.4, 0.92],
      [-2.2, -3.1, 1.18],
      [0.2, -2.1, 1.32],
      [2.6, -2.9, 1.08],
      [4.8, -1.9, 0.96],
      [-3.5, 1.8, 0.85],
      [-0.8, 2.4, 1.05],
      [1.9, 1.6, 1.12],
      [4.4, 2.3, 0.88],
    ];
    for (const [px, pz, ph] of pilingCoords) {
      const pGeo = new THREE.CylinderGeometry(0.26, 0.3, ph, 10);
      geometries.push(pGeo);
      const piling = new THREE.Mesh(pGeo, cedarWoodMat);
      piling.position.set(px, 0.38 + ph * 0.5, pz);
      piling.castShadow = piling.receiveShadow = true;
      poolGroup.add(piling);
    }

    // Cedar Sensei & Student Viewing Deck along the south rim of the water-walking pool
    const deckGeo = new THREE.BoxGeometry(11.6, 0.38, 2.8);
    geometries.push(deckGeo);
    const deck = new THREE.Mesh(deckGeo, cedarWoodMat);
    deck.position.set(0, 0.24, outerD * 0.5 + 1.45);
    deck.castShadow = deck.receiveShadow = true;
    poolGroup.add(deck);

    // Corner pool lanterns
    addStoneLantern(
      poolGroup,
      -outerW * 0.5 - 0.8,
      0,
      outerD * 0.5 + 0.6,
      stoneWallMat,
      indigoRoofMat,
      lanternGlowMat,
      geometries,
      0.95,
    );
    addStoneLantern(
      poolGroup,
      outerW * 0.5 + 0.8,
      0,
      outerD * 0.5 + 0.6,
      stoneWallMat,
      indigoRoofMat,
      lanternGlowMat,
      geometries,
      0.95,
    );

    group.add(poolGroup);
  }

  // =========================================================================
  // 7. CIRCULAR TAIJUTSU SPARRING RING, SPECTATOR SHELTER, KUNAI TARGETS & BOKKEN RACK
  // =========================================================================
  {
    const sr = data.sparringRing;
    const ringGroup = new THREE.Group();
    ringGroup.position.set(sr.cx, sr.y, sr.cz);

    const earthGeo = new THREE.CylinderGeometry(sr.radiusM, sr.radiusM + 0.35, 0.14, 32);
    const chalkRingGeo = new THREE.TorusGeometry(sr.radiusM - 0.65, 0.1, 6, 36);
    const centerLineGeo = new THREE.BoxGeometry(2.6, 0.04, 0.14);
    const curbRingGeo = new THREE.TorusGeometry(sr.radiusM + 0.1, 0.2, 8, 32);
    geometries.push(earthGeo, chalkRingGeo, centerLineGeo, curbRingGeo);

    const earth = new THREE.Mesh(earthGeo, dirtEarthMat);
    earth.position.y = 0.05;
    earth.receiveShadow = true;

    const chalkRing = new THREE.Mesh(chalkRingGeo, chalkLineMat);
    chalkRing.rotation.x = Math.PI * 0.5;
    chalkRing.position.y = 0.13;

    const curbRing = new THREE.Mesh(curbRingGeo, darkTimberMat);
    curbRing.rotation.x = Math.PI * 0.5;
    curbRing.position.y = 0.14;
    curbRing.castShadow = true;

    // Twin starting-stance chalk marks facing each other inside the ring
    for (const sx of [-2.4, 2.4]) {
      const mark = new THREE.Mesh(centerLineGeo, chalkLineMat);
      mark.position.set(sx, 0.13, 0);
      mark.rotation.y = Math.PI * 0.5;
      ringGroup.add(mark);
    }

    ringGroup.add(earth, chalkRing, curbRing);

    // 4 Corner Lantern Posts framing the Taijutsu Sparring Ring
    for (const [cx, cz] of [
      [-sr.radiusM * 0.78, -sr.radiusM * 0.78],
      [sr.radiusM * 0.78, -sr.radiusM * 0.78],
      [-sr.radiusM * 0.78, sr.radiusM * 0.78],
      [sr.radiusM * 0.78, sr.radiusM * 0.78],
    ] as const) {
      addStoneLantern(ringGroup, cx, 0, cz, stoneWallMat, plumRoofMat, lanternGlowMat, geometries, 0.85);
    }

    // Covered Student Spectator Rain-Shelter Bench on north side of sparring ring
    const shelter = new THREE.Group();
    shelter.position.set(0, 0, -sr.radiusM - 2.35);
    const sDeckGeo = new THREE.BoxGeometry(6.8, 0.22, 2.4);
    const sPostGeo = new THREE.BoxGeometry(0.16, 2.55, 0.16);
    const sRoofGeo = new THREE.BoxGeometry(7.6, 0.26, 3.0);
    geometries.push(sDeckGeo, sPostGeo, sRoofGeo);
    const sDeck = new THREE.Mesh(sDeckGeo, curbStoneMat);
    sDeck.position.y = 0.11;
    sDeck.receiveShadow = true;
    shelter.add(sDeck);
    for (const sx of [-3.0, 3.0]) {
      for (const sz of [-0.9, 0.9]) {
        const sp = new THREE.Mesh(sPostGeo, darkTimberMat);
        sp.position.set(sx, 1.38, sz);
        sp.castShadow = true;
        shelter.add(sp);
      }
    }
    const sRoof = new THREE.Mesh(sRoofGeo, plumRoofMat);
    sRoof.position.set(0, 2.72, 0);
    sRoof.rotation.x = 0.14;
    sRoof.castShadow = true;
    shelter.add(sRoof);
    addStudentBench(shelter, -1.5, 0.22, 0.15, 0, cedarWoodMat, curbStoneMat, ironMat, geometries, false);
    addStudentBench(shelter, 1.5, 0.22, 0.15, 0, cedarWoodMat, curbStoneMat, ironMat, geometries, false);
    ringGroup.add(shelter);

    group.add(ringGroup);
  }

  // Kunai & Shuriken Target Range Backstop Wall + 5 Iconic Straw-Wrapped Training Posts (East Edge)
  {
    const backX = 171.0;
    const backZ = -58.5;
    const backY = sampleTerrainHeight(terrain, backX, backZ);

    const wallGeo = new THREE.BoxGeometry(0.45, 3.15, 20.5);
    const capGeo = new THREE.BoxGeometry(1.15, 0.24, 21.2);
    const braceGeo = new THREE.BoxGeometry(0.22, 3.25, 0.22);
    geometries.push(wallGeo, capGeo, braceGeo);

    const wall = new THREE.Mesh(wallGeo, darkTimberMat);
    wall.position.set(backX, backY + 1.575, backZ);
    wall.castShadow = wall.receiveShadow = true;
    const cap = new THREE.Mesh(capGeo, indigoRoofMat);
    cap.position.set(backX - 0.15, backY + 3.22, backZ);
    cap.rotation.z = 0.18;
    cap.castShadow = true;
    group.add(wall, cap);

    for (let z = -68; z <= -49; z += 3.8) {
      const brace = new THREE.Mesh(braceGeo, cedarWoodMat);
      brace.position.set(backX - 0.25, backY + 1.62, z);
      group.add(brace);
    }

    // 5 Naruto-Style Straw-Wrapped Triple-Log Makiwara Posts + Painted Bullseye Target Boards!
    const logGeo = new THREE.CylinderGeometry(0.24, 0.28, 2.05, 10);
    const coilGeo = new THREE.TorusGeometry(0.29, 0.055, 6, 12);
    const targetBoardGeo = new THREE.CylinderGeometry(0.58, 0.58, 0.12, 18);
    const kunaiHiltGeo = new THREE.CylinderGeometry(0.03, 0.03, 0.28, 6);
    geometries.push(logGeo, coilGeo, targetBoardGeo, kunaiHiltGeo);

    for (const kt of data.kunaiTargets) {
      const postGroup = new THREE.Group();
      postGroup.position.set(kt.x, kt.y, kt.z);
      postGroup.rotation.y = kt.rotY ?? -Math.PI * 0.5;

      // Center tall training stump + twin flanking lower logs (iconic Team 7 / Shinobi triple-log shape!)
      const centerLog = new THREE.Mesh(logGeo, barkMat);
      centerLog.position.set(0, 1.02, 0);
      centerLog.castShadow = centerLog.receiveShadow = true;
      postGroup.add(centerLog);

      for (const sx of [-0.42, 0.42]) {
        const sideLog = new THREE.Mesh(logGeo, barkMat);
        sideLog.position.set(sx, 0.78, -0.08);
        sideLog.scale.set(0.82, 0.76, 0.82);
        sideLog.castShadow = true;
        postGroup.add(sideLog);
      }

      // Straw rope wraps around training trunk
      for (const ry of [0.68, 0.84, 1.0]) {
        const coil = new THREE.Mesh(coilGeo, ropeMat);
        coil.rotation.x = Math.PI * 0.5;
        coil.position.set(0, ry, 0);
        postGroup.add(coil);
      }

      // Red-and-white painted circular bullseye board facing the students (+Z in local rotated frame)
      const board = new THREE.Mesh(targetBoardGeo, bullseyeMat);
      board.rotation.x = Math.PI * 0.5;
      board.position.set(0, 1.48, 0.26);
      board.castShadow = true;
      postGroup.add(board);

      // Tiny steel kunai hilt stuck in the target!
      const kunai = new THREE.Mesh(kunaiHiltGeo, ironMat);
      kunai.rotation.x = Math.PI * 0.5 + 0.12;
      kunai.position.set(0.08, 1.52, 0.42);
      postGroup.add(kunai);

      group.add(postGroup);
    }
  }

  // Kirigakure Wooden Bokken & Practice-Staff Weapon Rack (Seven Swordsmen Youth Heritage!)
  {
    const wr = data.weaponRack;
    const rg = new THREE.Group();
    rg.position.set(wr.x, wr.y, wr.z);
    rg.rotation.y = wr.rotY ?? Math.PI;

    const framePostGeo = new THREE.BoxGeometry(0.14, 1.65, 0.14);
    const barGeo = new THREE.BoxGeometry(2.8, 0.1, 0.12);
    const bokkenGeo = new THREE.BoxGeometry(0.08, 1.32, 0.04);
    geometries.push(framePostGeo, barGeo, bokkenGeo);

    for (const sx of [-1.25, 1.25]) {
      const p = new THREE.Mesh(framePostGeo, darkTimberMat);
      p.position.set(sx, 0.82, 0);
      p.castShadow = true;
      rg.add(p);
    }
    for (const by of [0.32, 1.15, 1.58]) {
      const bar = new THREE.Mesh(barGeo, darkTimberMat);
      bar.position.set(0, by, 0);
      rg.add(bar);
    }
    for (let i = 0; i < 7; i++) {
      const bx = -0.96 + i * 0.32;
      const sword = new THREE.Mesh(bokkenGeo, i % 2 === 0 ? cedarWoodMat : ropeMat);
      sword.position.set(bx, 0.96, 0.08);
      sword.rotation.x = -0.1;
      rg.add(sword);
    }
    group.add(rg);
  }

  // =========================================================================
  // 8. LUSH COASTAL MIST-PINES & PROMENADE LANTERNS FRAMING THE CAMPUS
  // =========================================================================
  for (let i = 0; i < data.perimeterPines.length; i++) {
    const p = data.perimeterPines[i];
    const sc = 0.92 + ((i * 37) % 10) * 0.04;
    addKirigakurePineTree(group, p.x, p.y, p.z, p.rotY ?? 0, sc, barkMat, foliageMats, geometries);
  }

  // Warm Kirigakure promenade stone lanterns lining the Central Assembly Walkway
  for (const lz of [-52, -62, -79]) {
    for (const sx of [-4.2, 4.2]) {
      const lx = 138 + sx;
      const ly = sampleTerrainHeight(terrain, lx, lz);
      addStoneLantern(group, lx, ly, lz, stoneWallMat, indigoRoofMat, lanternGlowMat, geometries, 0.95);
    }
  }

  // Landscaped stone garden planter beds with mossy rocks & layered evergreen shrubs framing the Academy Quad
  const planterSpecs: Array<[number, number, number, number]> = [
    [131.2, -50.2, 3.6, 1.8],
    [144.8, -50.2, 3.6, 1.8],
    [125.6, -82.4, 4.2, 2.0],
    [150.4, -82.4, 4.2, 2.0],
  ];
  for (let pi = 0; pi < planterSpecs.length; pi++) {
    const [px, pz, pw, pd] = planterSpecs[pi];
    const py = sampleTerrainHeight(terrain, px, pz);
    const planter = new THREE.Group();
    planter.position.set(px, py, pz);

    const frameGeo = new THREE.BoxGeometry(pw, 0.34, pd);
    const soilGeo = new THREE.BoxGeometry(pw - 0.32, 0.28, pd - 0.32);
    geometries.push(frameGeo, soilGeo);
    const frame = new THREE.Mesh(frameGeo, curbStoneMat);
    frame.position.y = 0.17;
    frame.castShadow = frame.receiveShadow = true;
    const soil = new THREE.Mesh(soilGeo, darkTimberMat);
    soil.position.y = 0.24;
    planter.add(frame, soil);

    for (const sx of [-pw * 0.26, 0, pw * 0.26]) {
      const shrubGeo = createFoliageCloudGeo(0.72, 0.56, 0.68, pi * 13 + sx * 5 + 3, 1, 0.5);
      geometries.push(shrubGeo);
      const shrub = new THREE.Mesh(shrubGeo, sx === 0 ? pineBrightMat : pineMidMat);
      shrub.position.set(sx, 0.62, 0);
      shrub.castShadow = shrub.receiveShadow = true;
      planter.add(shrub);
    }
    const rockGeo = new THREE.DodecahedronGeometry(0.42, 0);
    geometries.push(rockGeo);
    const accentRock = new THREE.Mesh(rockGeo, mossRockMat);
    accentRock.position.set(pw * 0.32, 0.42, pd * 0.24);
    accentRock.scale.set(1.2, 0.72, 0.9);
    planter.add(accentRock);

    group.add(planter);
  }

  // Taijutsu striking makiwara posts & training equipment crates near the Sparring Ring & Bokken Rack
  for (const [mx, mz, rot] of [
    [147.6, -49.6, 0.4],
    [149.8, -48.6, 0.15],
  ] as const) {
    const my = sampleTerrainHeight(terrain, mx, mz);
    const postGeo = new THREE.BoxGeometry(0.18, 1.52, 0.12);
    const padGeo = new THREE.BoxGeometry(0.24, 0.46, 0.18);
    geometries.push(postGeo, padGeo);
    const mg = new THREE.Group();
    mg.position.set(mx, my, mz);
    mg.rotation.y = rot;
    const post = new THREE.Mesh(postGeo, cedarWoodMat);
    post.position.y = 0.76;
    post.castShadow = true;
    const pad = new THREE.Mesh(padGeo, ropeMat);
    pad.position.set(0, 1.24, 0.06);
    pad.castShadow = true;
    mg.add(post, pad);
    group.add(mg);
  }

  {
    const cx = 166.8;
    const cz = -47.4;
    const cy = sampleTerrainHeight(terrain, cx, cz);
    const crateGeo = new THREE.BoxGeometry(0.92, 0.68, 0.92);
    const barrelGeo = new THREE.CylinderGeometry(0.34, 0.38, 0.88, 10);
    geometries.push(crateGeo, barrelGeo);
    const crate = new THREE.Mesh(crateGeo, cedarWoodMat);
    crate.position.set(cx, cy + 0.34, cz);
    crate.rotation.y = 0.28;
    crate.castShadow = crate.receiveShadow = true;
    const barrel = new THREE.Mesh(barrelGeo, darkTimberMat);
    barrel.position.set(cx - 1.05, cy + 0.44, cz + 0.32);
    barrel.castShadow = barrel.receiveShadow = true;
    group.add(crate, barrel);
  }

  // Suppress unused-param lint if palette is reserved for future theme sync
  void palette;

  const dispose = () => {
    for (const g of geometries) g.dispose();
    for (const m of materials) m.dispose();
    for (const t of textures) t.dispose();
  };

  return {
    group,
    materials,
    emissiveMaterials,
    data,
    dispose,
  };
}
