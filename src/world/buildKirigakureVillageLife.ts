import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { KiriMaterialPalette } from '../naruto/kiriMaterials';
import {
  buildMergedLeafCardsGeo,
  createFoliageCloudGeo,
  createHangingMossDrapeGeo,
  createTaperedSplineGeo,
  getFoliageMaterials,
  LeafCardPlacement,
  scatterCardsOnPuff,
} from '../naruto/narutoFoliageEngine';
import { OpenWorldTerrain, sampleTerrainHeight, WorldPlacedAsset } from './openWorldModel';
import {
  distanceToCanonRoadM,
  harborShorelineZ,
  HIDDEN_MIST_WATER_LEVEL,
  isInsideAcademyCampus,
  KIRI_ACADEMY_CAMPUS_BOUNDS,
  KIRI_ORTHOGONAL_CANALS,
} from './hiddenMistWorld';
import { buildKirigakureSkylineTowersData } from './buildKirigakureSkylineTowers';

// ============================================================================
// Pure Data Structures for Kirigakure Village Life, Flora & Maritime Landmarks
// ============================================================================

export interface KiriHarborShipSpec {
  id: string;
  x: number;
  y: number;
  z: number;
  rotY: number;
  scale: number;
  variant: 'tradingJunk' | 'patrolGalley';
  sailRaised: boolean;
  phase: number;
}

export interface KiriUrbanTreeSpec {
  id: string;
  x: number;
  y: number;
  z: number;
  scale: number;
  rotY: number;
  kind: 'weepingWillow' | 'coastalPine';
}

export interface KiriCanalWaterwheelSpec {
  id: string;
  x: number;
  y: number;
  z: number;
  rotY: number;
  radius: number;
  speed: number;
}

export interface KiriToriiGatewaySpec {
  id: string;
  x: number;
  y: number;
  z: number;
  rotY: number;
  widthM: number;
  heightM: number;
}

export interface KiriMistShrineSpec {
  id: string;
  x: number;
  y: number;
  z: number;
  rotY: number;
}

export interface KiriMistWispSpec {
  id: string;
  x: number;
  y: number;
  z: number;
  widthM: number;
  depthM: number;
  driftSpeed: number;
  driftRadius: number;
  phase: number;
  opacity: number;
}

export interface KiriSoaringBirdSpec {
  id: string;
  centerX: number;
  centerZ: number;
  altitudeY: number;
  orbitRadius: number;
  angularSpeed: number;
  phase: number;
  scale: number;
}

export interface KirigakureVillageLifeData {
  harborShips: KiriHarborShipSpec[];
  urbanTrees: KiriUrbanTreeSpec[];
  waterwheels: KiriCanalWaterwheelSpec[];
  toriiGateways: KiriToriiGatewaySpec[];
  mistShrines: KiriMistShrineSpec[];
  mistWisps: KiriMistWispSpec[];
  soaringBirds: KiriSoaringBirdSpec[];
}

export interface KirigakureVillageLifeMeshes {
  group: THREE.Group;
  materials: THREE.Material[];
  emissiveMaterials: THREE.MeshStandardMaterial[];
  data: KirigakureVillageLifeData;
  update: (elapsedSec: number) => void;
  dispose: () => void;
}

function createRng(seed: number): () => number {
  let s = seed >>> 0;
  return () => {
    s = (Math.imul(1664525, s) + 1013904223) >>> 0;
    return s / 0x100000000;
  };
}

/**
 * Computes collision-free, terrain-grounded Kirigakure village life & cultural landmarks:
 * - Traditional Japanese coastal trading junks & shinobi patrol galleys in Harbor Bay
 * - Weeping canal-bank willows & coastal wind-sculpted black pines softening urban wards
 * - Spinning timber canal waterwheels mounted against canal quay walls
 * - Monumental slate-and-indigo Kirigakure water-shrine Torii gateways
 * - Mossy Suijin (Water Spirit) neighborhood shrines with glowing lanterns
 * - Gently drifting valley mist ribbons & circling coastal mist-herons
 */
export function buildKirigakureVillageLifeData(
  terrain: OpenWorldTerrain,
  worldAssets: WorldPlacedAsset[],
): KirigakureVillageLifeData {
  const rng = createRng(519207);

  // Build spatial collision pads for existing buildings so trees & shrines never clip into structures
  const assetPads = worldAssets
    .filter(
      (a) =>
        a.pieceId !== 'kiriDenseMistBank' &&
        a.pieceId !== 'kiriCanalBoat' &&
        a.pieceId !== 'kiriCanalQuayWall',
    )
    .map((a) => ({
      x: a.x,
      z: a.z,
      r:
        a.pieceId === 'kiriMizukagePalace'
          ? 24
          : a.pieceId === 'kiriAcademyCompound'
            ? 16
            : a.pieceId === 'kiriHozukiYukiClanHQ' || a.pieceId === 'kiriHarborGuildhall'
              ? 10.5
              : a.pieceId === 'kiriCanalBridge' || a.pieceId === 'kiriMistSkybridge'
                ? 11
                : 6.4 * (a.scale ?? 1),
    }));

  const isClearOfBuildings = (x: number, z: number, pad: number): boolean => {
    for (let i = 0; i < assetPads.length; i++) {
      const p = assetPads[i];
      const d = pad + p.r;
      const dx = x - p.x;
      const dz = z - p.z;
      if (dx * dx + dz * dz < d * d) return false;
    }
    return true;
  };

  // 1. Kirigakure Maritime Harbor Fleet (Trading Junks & Shinobi Patrol Galleys in deep bay & Sea-Gate channel water!)
  const rawShips: Array<Omit<KiriHarborShipSpec, 'id' | 'y'>> = [
    { x: -16, z: 256, rotY: 0.24, scale: 0.96, variant: 'patrolGalley', sailRaised: true, phase: 0.2 },
    { x: 16, z: 284, rotY: -0.22, scale: 1.06, variant: 'tradingJunk', sailRaised: true, phase: 1.4 },
    { x: -8, z: 326, rotY: 0.14, scale: 1.24, variant: 'tradingJunk', sailRaised: true, phase: 2.5 },
    { x: -94, z: 356, rotY: 0.48, scale: 1.22, variant: 'tradingJunk', sailRaised: true, phase: 3.7 },
    { x: 86, z: 354, rotY: -0.44, scale: 1.12, variant: 'patrolGalley', sailRaised: true, phase: 4.9 },
    { x: 26, z: 378, rotY: -0.18, scale: 1.18, variant: 'tradingJunk', sailRaised: false, phase: 5.8 },
  ];
  const harborShips: KiriHarborShipSpec[] = [];
  for (const s of rawShips) {
    const h = sampleTerrainHeight(terrain, s.x, s.z);
    if (h <= -0.9) {
      harborShips.push({
        id: `kiri_ship_${harborShips.length + 1}`,
        ...s,
        y: Number((HIDDEN_MIST_WATER_LEVEL - 0.12).toFixed(2)),
      });
    }
  }

  // 2. Spinning Kirigakure Hydraulic Canal Waterwheels mounted cleanly on stone canal banks (verified bank-land + canal-water alignment!)
  const rawWheels: Array<[number, number, number, number]> = [
    [-13.8, -76, 0, 2.35],
    [13.8, -46, Math.PI, 2.45],
    [-13.8, 38, 0, 2.35],
    [13.8, 72, Math.PI, 2.5],
    [-13.8, 154, 0, 2.3],
    [13.8, 184, Math.PI, 2.4],
    [-58, KIRI_ORTHOGONAL_CANALS.northCrossZ + 11.4, Math.PI * 0.5, 2.25], // North Cross-Canal south bank (wheel faces North into water!)
    [60, KIRI_ORTHOGONAL_CANALS.southCrossZ + 13.6, Math.PI * 0.5, 2.25], // South Cross-Canal south bank (wheel faces North into water!)
  ];
  const waterwheels: KiriCanalWaterwheelSpec[] = rawWheels.map(([wx, wz, rotY, r], idx) => ({
    id: `kiri_wheel_${idx + 1}`,
    x: wx,
    y: Number((HIDDEN_MIST_WATER_LEVEL + r * 0.62).toFixed(2)),
    z: wz,
    rotY,
    radius: r,
    speed: (idx % 2 === 0 ? 1 : -1) * (0.48 + (idx % 3) * 0.08),
  }));

  // 3. Monumental Kirigakure Slate-and-Indigo Water-Shrine Torii Gateways at Open District Thresholds (strict lintel-bar clearance against BOTH buildings & skyline towers!)
  const skylineTowerPads = buildKirigakureSkylineTowersData(terrain, worldAssets).towers.map((t) => ({
    x: t.x,
    z: t.z,
    r: t.radius + 1.6,
  }));
  const toriiBldgPads = [
    ...worldAssets
      .filter(
        (a) =>
          a.pieceId !== 'kiriDenseMistBank' &&
          a.pieceId !== 'kiriCanalBoat' &&
          a.pieceId !== 'kiriCanalQuayWall' &&
          a.pieceId !== 'kiriMossStoneLanterns' &&
          a.pieceId !== 'kiriMistShrineBrazier',
      )
      .map((a) => ({
        x: a.x,
        z: a.z,
        r:
          a.pieceId === 'kiriMizukagePalace'
            ? 24
            : a.pieceId === 'kiriAcademyCompound'
              ? 16
              : a.pieceId === 'kiriHozukiYukiClanHQ' || a.pieceId === 'kiriHarborGuildhall'
                ? 10.5
                : a.pieceId === 'kiriCanalBridge' || a.pieceId === 'kiriMistSkybridge'
                  ? 11
                  : 6.0 * (a.scale ?? 1),
      })),
    ...skylineTowerPads,
  ];

  const isToriiBarClear = (tx: number, tz: number, rotY: number, widthM: number): boolean => {
    const rx = Math.cos(rotY);
    const rz = -Math.sin(rotY);
    const half = widthM * 0.65;
    const ax = tx - rx * half;
    const az = tz - rz * half;
    const bx = tx + rx * half;
    const bz = tz + rz * half;
    const dx = bx - ax;
    const dz = bz - az;
    const lenSq = dx * dx + dz * dz || 1;
    for (let i = 0; i < toriiBldgPads.length; i++) {
      const p = toriiBldgPads[i];
      const u = Math.max(0, Math.min(1, ((p.x - ax) * dx + (p.z - az) * dz) / lenSq));
      const d = Math.hypot(p.x - (ax + u * dx), p.z - (az + u * dz));
      if (d < p.r + 1.5) return false;
    }
    return true;
  };

  const rawToriis: Array<[number, number, number, number, number]> = [
    [0, -136, 0, 12.2, 10.6], // Grand Mizukage Esplanade (cleanly framing ascent to Mizukage Citadel!)
    [-136, -68, 0, 8.8, 8.0], // West Bazaar Quarter Open Courtyard (clear of skyline-cyl-05 & market shops!)
    [-62, 212, 0, 9.4, 8.6], // West Harbor Quay Promenade Approach
    [62, 212, 0, 9.4, 8.6], // East Harbor Quay Promenade Approach
    [-172, -160, 0, 8.8, 7.8], // NW Hōzuki Clan Courtyard Approach
    [172, -172, 0, 8.8, 7.8], // NE Yuki Clan Courtyard Approach
  ];
  const toriiGateways: KiriToriiGatewaySpec[] = [];
  for (const [tx, tz, rotY, widthM, heightM] of rawToriis) {
    const ty = sampleTerrainHeight(terrain, tx, tz);
    if (ty < 1.3) continue;
    const rx = Math.cos(rotY);
    const rz = -Math.sin(rotY);
    const halfSpan = widthM * 0.42;
    const hL = sampleTerrainHeight(terrain, tx - rx * halfSpan, tz - rz * halfSpan);
    const hR = sampleTerrainHeight(terrain, tx + rx * halfSpan, tz + rz * halfSpan);
    if (hL < 1.2 || hR < 1.2 || Math.abs(hL - ty) > 0.7 || Math.abs(hR - ty) > 0.7) continue;
    if (!isToriiBarClear(tx, tz, rotY, widthM)) continue;
    toriiGateways.push({
      id: `kiri_torii_${toriiGateways.length + 1}`,
      x: tx,
      y: Number(ty.toFixed(2)),
      z: tz,
      rotY,
      widthM,
      heightM,
    });
  }

  // 4. Mossy Suijin (Water Spirit) Neighborhood Shrines in Plaza Nooks & Overlooks
  const rawShrines: Array<[number, number, number]> = [
    [-20, -104, Math.PI * 0.25],
    [20, -104, -Math.PI * 0.25],
    [-92, -74, Math.PI * 0.5],
    [-78, 42, -Math.PI * 0.3],
    [78, 46, Math.PI * 0.3],
    [-162, 104, 0.2],
    [156, 102, -0.2],
    [-46, 214, 0],
    [46, 214, 0],
    [-196, -24, 0.4],
  ];
  const mistShrines: KiriMistShrineSpec[] = [];
  for (const [sx, sz, rotY] of rawShrines) {
    if (isInsideAcademyCampus(sx, sz, KIRI_ACADEMY_CAMPUS_BOUNDS.bufferM - 4)) continue;
    if (sx > -60 && sx < 60 && sz < -144) continue;
    // Nudge slightly if needed to find a crisp dry clear spot
    let placedX: number | null = null;
    let placedZ: number | null = null;
    let placedY = 3.2;
    for (const [ox, oz] of [
      [0, 0],
      [4, 0],
      [-4, 0],
      [0, 4],
      [0, -4],
      [6, 6],
      [-6, 6],
      [6, -6],
      [-6, -6],
    ]) {
      const cx = sx + ox;
      const cz = sz + oz;
      const h = sampleTerrainHeight(terrain, cx, cz);
      if (h < 1.6 || h > 8.6) continue;
      if (distanceToCanonRoadM(cx, cz) < 4.5) continue;
      if (isInsideAcademyCampus(cx, cz, KIRI_ACADEMY_CAMPUS_BOUNDS.bufferM - 2)) continue;
      if (!isClearOfBuildings(cx, cz, 2.8)) continue;
      placedX = cx;
      placedZ = cz;
      placedY = h;
      break;
    }
    if (placedX !== null && placedZ !== null) {
      mistShrines.push({
        id: `kiri_shrine_${mistShrines.length + 1}`,
        x: Number(placedX.toFixed(2)),
        y: Number(placedY.toFixed(2)),
        z: Number(placedZ.toFixed(2)),
        rotY,
      });
    }
  }

  // 5. Lush Kirigakure Urban Flora: Weeping Canal Willows & Coastal Wind-Pines
  //    Strictly collision-free against buildings, paved road centerlines, water, Citadel & Academy!
  const urbanTrees: KiriUrbanTreeSpec[] = [];
  const tryAddTree = (x: number, z: number, kind: 'weepingWillow' | 'coastalPine'): boolean => {
    if (Math.abs(x) > 268 || z < -226 || z > harborShorelineZ(x) - 3.5) return false;
    // Exclude Mizukage Citadel Sanctuary, Mountain Feeder Stream gorges & Ninja Academy Campus
    if (z < -144 && Math.abs(x) < 62) return false;
    if (
      z < -20 &&
      (Math.abs(x - KIRI_ORTHOGONAL_CANALS.westFeederX) < 12.5 ||
        Math.abs(x - KIRI_ORTHOGONAL_CANALS.eastFeederX) < 12.5)
    ) {
      return false;
    }
    if (isInsideAcademyCampus(x, z, KIRI_ACADEMY_CAMPUS_BOUNDS.bufferM - 2)) return false;

    const h = sampleTerrainHeight(terrain, x, z);
    const maxElev = kind === 'coastalPine' ? 20.5 : 11.2;
    if (h < 1.55 || h > maxElev) return false;
    if (distanceToCanonRoadM(x, z) < 5.0) return false;
    if (!isClearOfBuildings(x, z, 2.8)) return false;
    if (urbanTrees.some((t) => Math.hypot(t.x - x, t.z - z) < 7.8)) return false;
    if (mistShrines.some((s) => Math.hypot(s.x - x, s.z - z) < 5.0)) return false;

    urbanTrees.push({
      id: `kiri_tree_${urbanTrees.length + 1}`,
      x: Number(x.toFixed(2)),
      y: Number(h.toFixed(2)),
      z: Number(z.toFixed(2)),
      scale: Number((0.88 + rng() * 0.34).toFixed(2)),
      rotY: Number((rng() * Math.PI * 2).toFixed(2)),
      kind,
    });
    return true;
  };

  // 5A. Weeping Willows softening the Grand Canal & Cross Canal embankments!
  for (const wz of [-98, -84, -44, -20, 26, 48, 82, 108, 146, 174, 206]) {
    tryAddTree(-17.8, wz, 'weepingWillow');
    tryAddTree(17.8, wz, 'weepingWillow');
  }
  for (const wx of [-228, -196, -158, -104, -68, -36, 36, 68, 104, 158, 196, 228]) {
    tryAddTree(wx, KIRI_ORTHOGONAL_CANALS.northCrossZ - 14.5, 'weepingWillow');
    tryAddTree(wx, KIRI_ORTHOGONAL_CANALS.northCrossZ + 14.5, 'weepingWillow');
    tryAddTree(wx, KIRI_ORTHOGONAL_CANALS.southCrossZ - 14.8, 'weepingWillow');
    tryAddTree(wx, KIRI_ORTHOGONAL_CANALS.southCrossZ + 14.8, 'weepingWillow');
  }

  // 5B. Northern Foothill Coastal Black Pine Groves framing the Citadel flanks, Bazaar hillside & North Academy slopes
  for (let attempt = 0; attempt < 260 && urbanTrees.length < 72; attempt++) {
    const side = attempt % 2 === 0 ? -1 : 1;
    const fx = side * (66 + rng() * 184);
    const fz = -216 + rng() * 82;
    tryAddTree(fx, fz, 'coastalPine');
  }

  // 5C. Coastal Japanese Black Pines in residential pocket parks, harbor waterfront & terraced slopes!
  for (let attempt = 0; attempt < 440 && urbanTrees.length < 118; attempt++) {
    const rx = (rng() * 2 - 1) * 256;
    const rz = -195 + rng() * 420;
    const nearWater =
      Math.abs(rx) < 26 ||
      Math.abs(rz - KIRI_ORTHOGONAL_CANALS.northCrossZ) < 22 ||
      Math.abs(rz - KIRI_ORTHOGONAL_CANALS.southCrossZ) < 22 ||
      rz > 212;
    tryAddTree(rx, rz, nearWater ? 'weepingWillow' : 'coastalPine');
  }

  // 6. Soft Drifting Valley Mist Wisps gliding lazily over waterways, Harbor Cove & Citadel foothills
  const rawWisps: Array<[number, number, number, number, number, number]> = [
    [0, 5.5, -138, 64, 28, 0.22],
    [-68, 6.2, -152, 74, 34, 0.24],
    [66, 6.2, -148, 72, 32, 0.24],
    [0, 3.8, -12, 82, 24, 0.18],
    [-118, 4.0, -12, 68, 22, 0.19],
    [118, 4.0, -12, 68, 22, 0.19],
    [0, 3.6, 116, 78, 24, 0.18],
    [-124, 3.8, 116, 66, 22, 0.19],
    [124, 3.8, 116, 66, 22, 0.19],
    [0, 3.4, 256, 110, 42, 0.22],
    [-96, 4.2, 294, 88, 38, 0.24],
    [96, 4.2, 294, 88, 38, 0.24],
    [-196, 8.5, -96, 84, 36, 0.21],
    [198, 8.5, -156, 84, 36, 0.21],
  ];
  const mistWisps: KiriMistWispSpec[] = rawWisps.map(([x, y, z, w, d, op], i) => ({
    id: `kiri_wisp_${i + 1}`,
    x,
    y,
    z,
    widthM: w,
    depthM: d,
    driftSpeed: 0.12 + (i % 4) * 0.035,
    driftRadius: 7 + (i % 3) * 4,
    phase: i * 1.15,
    opacity: op,
  }));

  // 7. Soaring White-Winged Coastal Mist-Herons circling high over Harbor Bay, Canal & Citadel peaks
  const soaringBirds: KiriSoaringBirdSpec[] = [
    { id: 'kiri_bird_1', centerX: -18, centerZ: 274, altitudeY: 34, orbitRadius: 42, angularSpeed: 0.18, phase: 0.1, scale: 1.15 },
    { id: 'kiri_bird_2', centerX: 24, centerZ: 286, altitudeY: 39, orbitRadius: 48, angularSpeed: -0.15, phase: 1.4, scale: 1.05 },
    { id: 'kiri_bird_3', centerX: -62, centerZ: 256, altitudeY: 31, orbitRadius: 34, angularSpeed: 0.21, phase: 2.3, scale: 1.0 },
    { id: 'kiri_bird_4', centerX: 68, centerZ: 250, altitudeY: 36, orbitRadius: 38, angularSpeed: -0.17, phase: 3.1, scale: 1.1 },
    { id: 'kiri_bird_5', centerX: 0, centerZ: 44, altitudeY: 42, orbitRadius: 56, angularSpeed: 0.14, phase: 0.8, scale: 1.1 },
    { id: 'kiri_bird_6', centerX: -48, centerZ: 62, altitudeY: 37, orbitRadius: 44, angularSpeed: -0.16, phase: 2.1, scale: 1.0 },
    { id: 'kiri_bird_7', centerX: 52, centerZ: 24, altitudeY: 45, orbitRadius: 52, angularSpeed: 0.13, phase: 4.2, scale: 1.12 },
    { id: 'kiri_bird_8', centerX: -116, centerZ: 54, altitudeY: 38, orbitRadius: 46, angularSpeed: 0.16, phase: 1.9, scale: 1.05 },
    { id: 'kiri_bird_9', centerX: 118, centerZ: -64, altitudeY: 44, orbitRadius: 48, angularSpeed: -0.14, phase: 5.0, scale: 1.08 },
    { id: 'kiri_bird_10', centerX: 0, centerZ: -172, altitudeY: 56, orbitRadius: 62, angularSpeed: 0.12, phase: 2.9, scale: 1.2 },
    { id: 'kiri_bird_11', centerX: -34, centerZ: -162, altitudeY: 52, orbitRadius: 54, angularSpeed: -0.13, phase: 0.5, scale: 1.15 },
    { id: 'kiri_bird_12', centerX: 38, centerZ: -168, altitudeY: 58, orbitRadius: 58, angularSpeed: 0.11, phase: 3.8, scale: 1.18 },
  ];

  return {
    harborShips,
    urbanTrees,
    waterwheels,
    toriiGateways,
    mistShrines,
    mistWisps,
    soaringBirds,
  };
}

// ============================================================================
// Batched 3D Builder + Lightweight Live Village Animation
// ============================================================================

type StaticBucket =
  | 'darkSlate'
  | 'weatheredStone'
  | 'cedarWood'
  | 'darkTimber'
  | 'indigoCloth'
  | 'pineFoliage'
  | 'willowFoliage'
  | 'foliageHighlight'
  | 'willowDrape'
  | 'warmLantern';

function normalizeForMerge(src: THREE.BufferGeometry): THREE.BufferGeometry {
  const g = src.index ? src.toNonIndexed() : src.clone();
  if (!g.getAttribute('normal')) g.computeVertexNormals();
  const count = g.getAttribute('position').count;
  if (!g.getAttribute('uv')) {
    g.setAttribute('uv', new THREE.BufferAttribute(new Float32Array(count * 2), 2));
  }
  for (const attr of Object.keys(g.attributes)) {
    if (attr !== 'position' && attr !== 'normal' && attr !== 'uv') {
      g.deleteAttribute(attr);
    }
  }
  g.clearGroups();
  return g;
}

/** Procedural soft radial mist cloud canvas texture for drifting valley mist ribbons */
function createMistWispTexture(): THREE.CanvasTexture {
  const size = 128;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    ctx.clearRect(0, 0, size, size);
    const drawPuff = (cx: number, cy: number, r: number, a: number) => {
      const grad = ctx.createRadialGradient(cx, cy, 0, cx, cy, r);
      grad.addColorStop(0, `rgba(218, 232, 238, ${a})`);
      grad.addColorStop(0.55, `rgba(202, 222, 230, ${a * 0.45})`);
      grad.addColorStop(1, 'rgba(192, 214, 224, 0)');
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, size, size);
    };
    drawPuff(64, 64, 58, 0.82);
    drawPuff(42, 58, 38, 0.55);
    drawPuff(86, 68, 40, 0.52);
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  return tex;
}

export function buildKirigakureVillageLifeMeshes(
  terrain: OpenWorldTerrain,
  worldAssets: WorldPlacedAsset[],
  _palette: KiriMaterialPalette,
  maxAnisotropy = 8,
): KirigakureVillageLifeMeshes {
  void maxAnisotropy;
  const data = buildKirigakureVillageLifeData(terrain, worldAssets);
  const group = new THREE.Group();
  group.name = 'Kirigakure_VillageLife_Layer';

  const buckets: Record<StaticBucket, THREE.BufferGeometry[]> = {
    darkSlate: [],
    weatheredStone: [],
    cedarWood: [],
    darkTimber: [],
    indigoCloth: [],
    pineFoliage: [],
    willowFoliage: [],
    foliageHighlight: [],
    willowDrape: [],
    warmLantern: [],
  };

  const _m = new THREE.Matrix4();
  const _pos = new THREE.Vector3();
  const _quat = new THREE.Quaternion();
  const _scale = new THREE.Vector3(1, 1, 1);
  const _euler = new THREE.Euler();

  const pushGeo = (
    bucket: StaticBucket,
    geo: THREE.BufferGeometry,
    x: number,
    y: number,
    z: number,
    rotY = 0,
    rotX = 0,
    rotZ = 0,
    sx = 1,
    sy = 1,
    sz = 1,
  ) => {
    _euler.set(rotX, rotY, rotZ, 'YXZ');
    _quat.setFromEuler(_euler);
    _pos.set(x, y, z);
    _scale.set(sx, sy, sz);
    _m.compose(_pos, _quat, _scale);
    geo.applyMatrix4(_m);
    buckets[bucket].push(normalizeForMerge(geo));
    geo.dispose();
  };

  // =========================================================================
  // 1. MONUMENTAL KIRIGAKURE WATER-SHRINE TORII GATEWAYS
  // =========================================================================
  for (const t of data.toriiGateways) {
    const cosR = Math.cos(t.rotY);
    const sinR = Math.sin(t.rotY);
    const rx = cosR;
    const rz = -sinR;
    const halfSpan = t.widthM * 0.42;

    // Twin slightly battered stone/slate columns + pedestal bases
    for (const side of [-1, 1]) {
      const px = t.x + rx * halfSpan * side;
      const pz = t.z + rz * halfSpan * side;
      pushGeo('weatheredStone', new THREE.CylinderGeometry(0.68, 0.86, 1.5, 8), px, t.y + 0.65, pz, t.rotY);
      pushGeo(
        'darkSlate',
        new THREE.CylinderGeometry(0.42, 0.56, t.heightM, 8),
        px,
        t.y + t.heightM * 0.5,
        pz,
        t.rotY,
        0,
        side * 0.04,
      );
      // Indigo collar ring near top of column
      pushGeo('indigoCloth', new THREE.CylinderGeometry(0.48, 0.48, 0.42, 8), px, t.y + t.heightM - 1.3, pz, t.rotY);
    }

    // Lower tie beam (Nuki) & upper curved main lintel (Kasagi) with upturned eaves
    pushGeo('darkSlate', new THREE.BoxGeometry(t.widthM * 1.08, 0.62, 0.54), t.x, t.y + t.heightM - 1.85, t.z, t.rotY);
    pushGeo('darkSlate', new THREE.BoxGeometry(t.widthM * 1.24, 0.78, 0.88), t.x, t.y + t.heightM, t.z, t.rotY);
    pushGeo('indigoCloth', new THREE.BoxGeometry(t.widthM * 1.28, 0.28, 0.96), t.x, t.y + t.heightM + 0.44, t.z, t.rotY);
    for (const side of [-1, 1]) {
      const tipX = t.x + rx * t.widthM * 0.64 * side;
      const tipZ = t.z + rz * t.widthM * 0.64 * side;
      pushGeo('indigoCloth', new THREE.BoxGeometry(1.15, 0.34, 0.96), tipX, t.y + t.heightM + 0.64, tipZ, t.rotY, 0, side * 0.28);
    }

    // Center Kirigakure plaque (Gakuzuka) & twin hanging warm paper lanterns
    pushGeo('darkTimber', new THREE.BoxGeometry(1.15, 1.45, 0.24), t.x, t.y + t.heightM - 0.92, t.z, t.rotY);
    pushGeo('indigoCloth', new THREE.BoxGeometry(0.86, 1.12, 0.28), t.x, t.y + t.heightM - 0.92, t.z, t.rotY);
    for (const side of [-halfSpan * 0.56, halfSpan * 0.56]) {
      const lx = t.x + rx * side;
      const lz = t.z + rz * side;
      pushGeo('warmLantern', new THREE.CylinderGeometry(0.28, 0.28, 0.64, 7), lx, t.y + t.heightM - 2.65, lz, t.rotY);
    }
  }

  // =========================================================================
  // 2. MOSSY SUIJIN (WATER SPIRIT) NEIGHBORHOOD SHRINES
  // =========================================================================
  for (const s of data.mistShrines) {
    const rx = Math.cos(s.rotY);
    const rz = -Math.sin(s.rotY);
    // Stepped mossy stone plinth
    pushGeo('weatheredStone', new THREE.BoxGeometry(3.4, 0.48, 2.8), s.x, s.y + 0.24, s.z, s.rotY);
    pushGeo('weatheredStone', new THREE.BoxGeometry(2.5, 0.38, 2.1), s.x, s.y + 0.64, s.z, s.rotY);
    // Timber shrine sanctum & curved indigo-slate gable roof
    pushGeo('cedarWood', new THREE.BoxGeometry(1.75, 1.75, 1.45), s.x, s.y + 1.65, s.z, s.rotY);
    pushGeo('darkSlate', new THREE.ConeGeometry(1.82, 1.05, 4), s.x, s.y + 2.95, s.z, s.rotY + Math.PI * 0.25);
    pushGeo('indigoCloth', new THREE.BoxGeometry(0.68, 0.92, 0.08), s.x + Math.sin(s.rotY) * 0.76, s.y + 1.82, s.z + Math.cos(s.rotY) * 0.76, s.rotY);
    // Flanking stone lanterns with warm glowing fireboxes
    for (const side of [-1.45, 1.45]) {
      const lx = s.x + rx * side + Math.sin(s.rotY) * 0.65;
      const lz = s.z + rz * side + Math.cos(s.rotY) * 0.65;
      pushGeo('weatheredStone', new THREE.CylinderGeometry(0.2, 0.28, 1.35, 6), lx, s.y + 0.68, lz, s.rotY);
      pushGeo('warmLantern', new THREE.BoxGeometry(0.32, 0.36, 0.32), lx, s.y + 1.52, lz, s.rotY);
      pushGeo('darkSlate', new THREE.ConeGeometry(0.46, 0.34, 4), lx, s.y + 1.85, lz, s.rotY + Math.PI * 0.25);
    }
  }

  // Helper: deterministic organic vertex-perturbed foliage cluster (eliminates smooth lollipop spheres!)
  const makeOrganicCluster = (rad: number, seedVal: number, flatBottom = true): THREE.BufferGeometry => {
    const g = new THREE.IcosahedronGeometry(rad, 1);
    const pos = g.getAttribute('position') as THREE.BufferAttribute;
    for (let i = 0; i < pos.count; i++) {
      const vx = pos.getX(i);
      const vy = pos.getY(i);
      const vz = pos.getZ(i);
      const n1 = Math.sin(vx * 3.1 + seedVal * 1.7) * Math.cos(vz * 2.9 - seedVal * 1.3);
      const n2 = Math.cos(vy * 3.7 + vx * 2.2 + seedVal * 0.9);
      const jitter = 1.0 + n1 * 0.22 + n2 * 0.14;
      let ny = vy * jitter;
      if (flatBottom && ny < -rad * 0.28) {
        ny = -rad * 0.28 + (ny + rad * 0.28) * 0.32;
      }
      pos.setXYZ(i, vx * jitter, ny, vz * jitter);
    }
    g.computeVertexNormals();
    return g;
  };

  // =========================================================================
  // 3. LUSH KIRIGAKURE URBAN FLORA (AAA Sculpted Weeping Willows & Black Pines + Alpha-Cutout Leaf Cards!)
  // =========================================================================
  const treeMidCards: LeafCardPlacement[] = [];
  const treeLightCards: LeafCardPlacement[] = [];
  let treeSeed = 1;
  for (const tr of data.urbanTrees) {
    const sc = tr.scale;
    const cosR = Math.cos(tr.rotY);
    const sinR = Math.sin(tr.rotY);
    treeSeed += 1;
    let rngS = (treeSeed * 48271 + 1013904223) >>> 0;
    const tRng = () => {
      rngS = (Math.imul(1664525, rngS) + 1013904223) >>> 0;
      return rngS / 0x100000000;
    };

    const toWorld = (ox: number, oy: number, oz: number): THREE.Vector3 =>
      new THREE.Vector3(
        tr.x + (ox * cosR - oz * sinR) * sc,
        tr.y + oy * sc,
        tr.z + (ox * sinR + oz * cosR) * sc,
      );

    if (tr.kind === 'weepingWillow') {
      // Weathered stone tree-well curb + gnarled curved trunk splitting into sweeping twin boughs
      pushGeo('weatheredStone', new THREE.CylinderGeometry(0.84 * sc, 1.02 * sc, 0.42, 8), tr.x, tr.y + 0.18, tr.z, tr.rotY);
      const trunkGeo = createTaperedSplineGeo(
        new THREE.CatmullRomCurve3([
          new THREE.Vector3(0, 0.0, 0),
          new THREE.Vector3(0.18 * sc, 1.15 * sc, 0.08 * sc),
          new THREE.Vector3(0.42 * sc, 2.35 * sc, -0.05 * sc),
          new THREE.Vector3(0.24 * sc, 3.35 * sc, 0.12 * sc),
        ]),
        0.38 * sc,
        0.16 * sc,
        7,
        6,
      );
      pushGeo('darkTimber', trunkGeo, tr.x, tr.y, tr.z, tr.rotY);

      const boughA = createTaperedSplineGeo(
        new THREE.CatmullRomCurve3([
          new THREE.Vector3(0.32 * sc, 2.25 * sc, 0),
          new THREE.Vector3(0.92 * sc, 3.05 * sc, -0.25 * sc),
          new THREE.Vector3(1.38 * sc, 3.55 * sc, -0.35 * sc),
        ]),
        0.19 * sc,
        0.07 * sc,
        5,
        5,
      );
      pushGeo('darkTimber', boughA, tr.x, tr.y, tr.z, tr.rotY);

      const boughB = createTaperedSplineGeo(
        new THREE.CatmullRomCurve3([
          new THREE.Vector3(0.28 * sc, 2.4 * sc, 0.05 * sc),
          new THREE.Vector3(-0.62 * sc, 3.15 * sc, 0.35 * sc),
          new THREE.Vector3(-1.12 * sc, 3.5 * sc, 0.52 * sc),
        ]),
        0.18 * sc,
        0.06 * sc,
        5,
        5,
      );
      pushGeo('darkTimber', boughB, tr.x, tr.y, tr.z, tr.rotY);

      const canopyCenter = toWorld(0.15, 3.85, 0.05);
      // Multi-tone organic billowing willow crown + outward-normal botanical leaf cards
      const crownClusters: Array<[number, number, number, number, number, number, StaticBucket, boolean]> = [
        [0.18, 4.1, 0.12, 1.55, 0.92, 1.48, 'willowFoliage', false],
        [1.25, 3.65, -0.35, 1.24, 0.86, 1.18, 'willowFoliage', false],
        [-1.08, 3.55, 0.48, 1.22, 0.84, 1.2, 'pineFoliage', false],
        [0.08, 3.72, 1.08, 1.14, 0.8, 1.08, 'willowFoliage', false],
        [-0.18, 4.78, -0.32, 1.16, 0.78, 1.14, 'foliageHighlight', true],
        [0.65, 4.52, 0.42, 0.96, 0.68, 0.96, 'foliageHighlight', true],
      ];
      for (let c = 0; c < crownClusters.length; c++) {
        const [ox, cy, oz, sx, sy, sz, bucket, isLight] = crownClusters[c];
        const wp = toWorld(ox, cy, oz);
        pushGeo(
          bucket,
          createFoliageCloudGeo(sx * sc, sy * sc, sz * sc, treeSeed * 7 + c * 3.1, 1, 0.42),
          wp.x,
          wp.y,
          wp.z,
          tr.rotY + c * 0.7,
        );
        scatterCardsOnPuff(
          isLight ? treeLightCards : treeMidCards,
          wp,
          sx * sc,
          sy * sc,
          sz * sc,
          canopyCenter,
          5,
          Math.max(sx, sz) * sc * 1.24,
          tRng,
          treeLightCards,
        );
      }

      // Graceful swaying crossed weeping-willow frond ribbons draping around canopy rim (ZERO upside-down cones!)
      for (let f = 0; f < 9; f++) {
        const ang = tr.rotY + (f / 9) * Math.PI * 2 + (treeSeed % 3) * 0.18;
        const dist = (1.28 + (f % 3) * 0.3) * sc;
        const frondLen = (1.85 + ((f + treeSeed) % 3) * 0.52) * sc;
        const fx = tr.x + Math.cos(ang) * dist;
        const fz = tr.z + Math.sin(ang) * dist;
        pushGeo(
          'willowDrape',
          createHangingMossDrapeGeo(frondLen, 0.44 * sc, treeSeed * 37 + f * 11),
          fx,
          tr.y + 3.62 * sc,
          fz,
          ang,
        );
      }
    } else {
      // Sculpted Japanese coastal black pine (gnarled curved trunk + wind-swept cloud-pruned pads + needle cards)
      pushGeo('weatheredStone', new THREE.CylinderGeometry(0.76 * sc, 0.94 * sc, 0.36, 8), tr.x, tr.y + 0.16, tr.z, tr.rotY);
      const trunkGeo = createTaperedSplineGeo(
        new THREE.CatmullRomCurve3([
          new THREE.Vector3(0, 0, 0),
          new THREE.Vector3(0.22 * sc, 1.45 * sc, -0.08 * sc),
          new THREE.Vector3(-0.14 * sc, 2.95 * sc, 0.12 * sc),
          new THREE.Vector3(0.18 * sc, 4.45 * sc, -0.05 * sc),
          new THREE.Vector3(0.02 * sc, 5.45 * sc, 0.1 * sc),
        ]),
        0.36 * sc,
        0.13 * sc,
        8,
        6,
      );
      pushGeo('darkTimber', trunkGeo, tr.x, tr.y, tr.z, tr.rotY);

      // Exposed sculptural pine boughs reaching out to cloud pads
      const br1 = createTaperedSplineGeo(
        new THREE.CatmullRomCurve3([
          new THREE.Vector3(0.05 * sc, 2.75 * sc, 0.04 * sc),
          new THREE.Vector3(0.68 * sc, 3.05 * sc, 0.18 * sc),
          new THREE.Vector3(1.18 * sc, 3.28 * sc, 0.3 * sc),
        ]),
        0.15 * sc,
        0.05 * sc,
        5,
        5,
      );
      pushGeo('darkTimber', br1, tr.x, tr.y, tr.z, tr.rotY);

      const br2 = createTaperedSplineGeo(
        new THREE.CatmullRomCurve3([
          new THREE.Vector3(-0.08 * sc, 3.7 * sc, 0.02 * sc),
          new THREE.Vector3(-0.55 * sc, 4.15 * sc, -0.22 * sc),
          new THREE.Vector3(-0.98 * sc, 4.38 * sc, -0.36 * sc),
        ]),
        0.13 * sc,
        0.05 * sc,
        5,
        5,
      );
      pushGeo('darkTimber', br2, tr.x, tr.y, tr.z, tr.rotY);

      const canopyCenter = toWorld(0.08, 4.55, 0.0);
      // 5 layered flat-bottomed wind-swept Japanese Niwaki pine cloud pads + feathered needle cards
      const tiers: Array<[number, number, number, number, number, StaticBucket, boolean]> = [
        [1.08, 3.35, 0.28, 1.72, 0.62, 'pineFoliage', false],
        [-0.86, 4.42, -0.34, 1.54, 0.58, 'pineFoliage', false],
        [0.42, 4.98, -0.62, 1.34, 0.54, 'willowFoliage', false],
        [-0.22, 5.45, 0.44, 1.18, 0.52, 'willowFoliage', true],
        [0.04, 5.88, 0.08, 1.12, 0.48, 'foliageHighlight', true],
      ];
      for (let c = 0; c < tiers.length; c++) {
        const [ox, ty, oz, rad, ry, bucket, isLight] = tiers[c];
        const wp = toWorld(ox, ty, oz);
        const rx = rad * 1.16 * sc;
        const rya = ry * sc;
        const rz = rad * 1.04 * sc;
        pushGeo(
          bucket,
          createFoliageCloudGeo(rx, rya, rz, treeSeed * 11 + c * 4.3, 1, 0.56),
          wp.x,
          wp.y,
          wp.z,
          tr.rotY + c * 0.9,
        );
        scatterCardsOnPuff(
          isLight ? treeLightCards : treeMidCards,
          wp,
          rx,
          rya,
          rz,
          canopyCenter,
          6,
          rad * sc * 1.18,
          tRng,
          treeLightCards,
        );
      }
    }
  }
  void makeOrganicCluster;

  // Static stone piers, timber mill brackets & elevated wooden water-sluice troughs for canal waterwheels
  for (const w of data.waterwheels) {
    const inwardX = Math.cos(w.rotY) * 0.85;
    const inwardZ = -Math.sin(w.rotY) * 0.85;
    pushGeo('weatheredStone', new THREE.BoxGeometry(1.45, 4.4, 2.3), w.x - inwardX * 1.45, w.y - 0.85, w.z - inwardZ * 1.45, w.rotY);
    pushGeo('darkTimber', new THREE.BoxGeometry(0.45, 4.0, 1.6), w.x - inwardX * 0.75, w.y - 0.5, w.z - inwardZ * 0.75, w.rotY);
    pushGeo('cedarWood', new THREE.BoxGeometry(2.15, 0.34, 0.92), w.x - inwardX * 0.65, w.y + w.radius * 0.92, w.z - inwardZ * 0.65, w.rotY);
    pushGeo('darkTimber', new THREE.BoxGeometry(2.15, 0.42, 0.12), w.x - inwardX * 0.65, w.y + w.radius * 0.92 + 0.22, w.z - inwardZ * 0.65 + 0.42, w.rotY);
    pushGeo('darkTimber', new THREE.BoxGeometry(2.15, 0.42, 0.12), w.x - inwardX * 0.65, w.y + w.radius * 0.92 + 0.22, w.z - inwardZ * 0.65 - 0.42, w.rotY);
  }

  // =========================================================================
  // 4. MERGE STATIC VILLAGE LIFE GEOMETRIES BY MATERIAL
  // =========================================================================
  const materials: THREE.Material[] = [];
  const emissiveMaterials: THREE.MeshStandardMaterial[] = [];
  const geometries: THREE.BufferGeometry[] = [];
  const textures: THREE.Texture[] = [];

  const fMats = getFoliageMaterials();
  const darkSlateMat = new THREE.MeshStandardMaterial({ color: 0x3b444f, roughness: 0.84, metalness: 0.12 });
  const weatheredStoneMat = new THREE.MeshStandardMaterial({ color: 0x8b9296, roughness: 0.9, metalness: 0.04 });
  const cedarWoodMat = new THREE.MeshStandardMaterial({ color: 0x826348, roughness: 0.84, metalness: 0.04 });
  const darkTimberMat = new THREE.MeshStandardMaterial({ color: 0x3d342e, roughness: 0.88, metalness: 0.06 });
  const indigoClothMat = new THREE.MeshStandardMaterial({ color: 0x2a4f82, roughness: 0.84, metalness: 0.02, side: THREE.DoubleSide });
  const sailCreamMat = new THREE.MeshStandardMaterial({ color: 0xe2e4df, roughness: 0.86, metalness: 0.02, side: THREE.DoubleSide });
  const warmLanternMat = new THREE.MeshStandardMaterial({
    color: 0xfff1cf,
    emissive: new THREE.Color(0xffa438),
    emissiveIntensity: 1.3,
    roughness: 0.45,
    metalness: 0.0,
  });
  const birdFeatherMat = new THREE.MeshStandardMaterial({
    color: 0xf1f5f7,
    roughness: 0.72,
    metalness: 0.02,
    side: THREE.DoubleSide,
  });

  materials.push(
    darkSlateMat,
    weatheredStoneMat,
    cedarWoodMat,
    darkTimberMat,
    indigoClothMat,
    sailCreamMat,
    warmLanternMat,
    birdFeatherMat,
  );
  emissiveMaterials.push(warmLanternMat);

  const staticMatMap: Record<StaticBucket, { mat: THREE.Material; castShadow: boolean }> = {
    darkSlate: { mat: darkSlateMat, castShadow: true },
    weatheredStone: { mat: weatheredStoneMat, castShadow: true },
    cedarWood: { mat: cedarWoodMat, castShadow: true },
    darkTimber: { mat: darkTimberMat, castShadow: true },
    indigoCloth: { mat: indigoClothMat, castShadow: true },
    pineFoliage: { mat: fMats.species.kiriPine.shadow, castShadow: true },
    willowFoliage: { mat: fMats.species.kiriPine.mid, castShadow: true },
    foliageHighlight: { mat: fMats.species.kumoPine.highlight, castShadow: true },
    willowDrape: { mat: fMats.hangingMoss, castShadow: false },
    warmLantern: { mat: warmLanternMat, castShadow: false },
  };

  for (const key of Object.keys(buckets) as StaticBucket[]) {
    const geos = buckets[key];
    if (geos.length === 0) continue;
    const merged = geos.length === 1 ? geos[0] : mergeGeometries(geos, false);
    if (geos.length > 1) {
      for (const g of geos) g.dispose();
    }
    if (!merged) continue;
    merged.computeBoundingSphere();
    geometries.push(merged);
    const spec = staticMatMap[key];
    const mesh = new THREE.Mesh(merged, spec.mat);
    mesh.name = `KiriVillageLife_${key}`;
    mesh.castShadow = spec.castShadow;
    mesh.receiveShadow = true;
    group.add(mesh);
  }

  // Emit 2 single-draw-call merged outward-normal alpha-cutout leaf-card meshes for ALL 90+ urban trees!
  if (treeMidCards.length > 0) {
    const midLeafGeo = buildMergedLeafCardsGeo(treeMidCards);
    midLeafGeo.computeBoundingSphere();
    geometries.push(midLeafGeo);
    const midLeafMesh = new THREE.Mesh(midLeafGeo, fMats.species.kiriPine.leafCardMid);
    midLeafMesh.name = 'KiriVillageLife_TreeLeafCards_Mid';
    midLeafMesh.castShadow = true;
    midLeafMesh.receiveShadow = true;
    group.add(midLeafMesh);
  }
  if (treeLightCards.length > 0) {
    const hiLeafGeo = buildMergedLeafCardsGeo(treeLightCards);
    hiLeafGeo.computeBoundingSphere();
    geometries.push(hiLeafGeo);
    const hiLeafMesh = new THREE.Mesh(hiLeafGeo, fMats.species.kumoPine.leafCardLight);
    hiLeafMesh.name = 'KiriVillageLife_TreeLeafCards_Light';
    hiLeafMesh.castShadow = true;
    hiLeafMesh.receiveShadow = true;
    group.add(hiLeafMesh);
  }

  // =========================================================================
  // 5. ANIMATED SPINNING CANAL WATERWHEELS
  // =========================================================================
  const animatedWheels: Array<{ pivot: THREE.Group; speed: number }> = [];
  const wheelRimGeo = new THREE.TorusGeometry(1, 0.08, 6, 18);
  const wheelHubGeo = new THREE.CylinderGeometry(0.18, 0.18, 0.72, 8);
  wheelHubGeo.rotateX(Math.PI * 0.5);
  const wheelSpokeGeo = new THREE.BoxGeometry(0.09, 1.98, 0.1);
  const wheelPaddleGeo = new THREE.BoxGeometry(0.42, 0.08, 0.64);
  geometries.push(wheelRimGeo, wheelHubGeo, wheelSpokeGeo, wheelPaddleGeo);

  for (const w of data.waterwheels) {
    const holder = new THREE.Group();
    holder.position.set(w.x, w.y, w.z);
    holder.rotation.y = w.rotY + Math.PI * 0.5;

    const pivot = new THREE.Group();
    pivot.scale.setScalar(w.radius);

    const rimFront = new THREE.Mesh(wheelRimGeo, darkTimberMat);
    rimFront.position.z = 0.24;
    const rimBack = new THREE.Mesh(wheelRimGeo, darkTimberMat);
    rimBack.position.z = -0.24;
    const hub = new THREE.Mesh(wheelHubGeo, darkTimberMat);
    pivot.add(rimFront, rimBack, hub);

    for (let s = 0; s < 4; s++) {
      const spoke = new THREE.Mesh(wheelSpokeGeo, cedarWoodMat);
      spoke.rotation.z = (s / 4) * Math.PI;
      pivot.add(spoke);
    }
    for (let p = 0; p < 10; p++) {
      const ang = (p / 10) * Math.PI * 2;
      const paddle = new THREE.Mesh(wheelPaddleGeo, cedarWoodMat);
      paddle.position.set(Math.cos(ang), Math.sin(ang), 0);
      paddle.rotation.z = ang;
      paddle.castShadow = true;
      pivot.add(paddle);
    }

    holder.add(pivot);
    group.add(holder);
    animatedWheels.push({ pivot, speed: w.speed });
  }

  // =========================================================================
  // 6. ANIMATED KIRIGAKURE HARBOR WASEN TRADING JUNKS & SHINOBI PATROL GALLEYS
  // =========================================================================
  const animatedShips: Array<{ root: THREE.Group; baseY: number; phase: number }> = [];

  // Sculpted curved-sheer Japanese Wasen / Kirigakure Mist Junk hull (extruded flared hull profile)
  const hullProfile = new THREE.Shape();
  hullProfile.moveTo(-6.2, 0.0);
  hullProfile.lineTo(5.2, 0.0);
  hullProfile.quadraticCurveTo(7.4, 0.5, 8.6, 2.35); // Graceful upswept Japanese bow sheer
  hullProfile.lineTo(7.7, 2.55);
  hullProfile.quadraticCurveTo(5.6, 1.55, 0.0, 1.38); // Curved low midship gunwale
  hullProfile.quadraticCurveTo(-4.8, 1.45, -6.9, 2.18); // Raised Japanese stern poop sheer
  hullProfile.lineTo(-7.15, 1.65);
  hullProfile.quadraticCurveTo(-6.75, 0.4, -6.2, 0.0);

  const hullMainGeo = new THREE.ExtrudeGeometry(hullProfile, {
    depth: 3.6,
    bevelEnabled: true,
    bevelThickness: 0.28,
    bevelSize: 0.22,
    bevelSegments: 2,
    curveSegments: 10,
  });
  // Center along Z, then rotate so hull length runs along +Z (bow = +Z, stern = -Z)
  hullMainGeo.translate(0, 0, -1.8);
  hullMainGeo.rotateY(-Math.PI * 0.5);
  hullMainGeo.computeVertexNormals();

  // Flared cedar planking deck & gunwale rails
  const deckGeo = new THREE.BoxGeometry(3.6, 0.26, 12.2);
  const gunwaleRailGeo = new THREE.BoxGeometry(0.18, 0.48, 11.4);
  const bowStemPostGeo = new THREE.BoxGeometry(0.34, 2.35, 0.42);
  const sternCabinGeo = new THREE.BoxGeometry(3.2, 1.85, 3.8);
  // Curved Japanese pitched Kawara roof for stern Yakata cabin
  const cabinRoofLeftGeo = new THREE.BoxGeometry(2.15, 0.22, 4.45);
  cabinRoofLeftGeo.rotateZ(0.32);
  const cabinRoofRightGeo = new THREE.BoxGeometry(2.15, 0.22, 4.45);
  cabinRoofRightGeo.rotateZ(-0.32);
  const cabinRidgeGeo = new THREE.BoxGeometry(0.28, 0.26, 4.65);

  // Curved wind-billowed bamboo-battened junk sail
  const sailPanelGeo = new THREE.PlaneGeometry(5.2, 6.6, 6, 8);
  {
    const sp = sailPanelGeo.getAttribute('position') as THREE.BufferAttribute;
    for (let i = 0; i < sp.count; i++) {
      const sx = sp.getX(i);
      const sy = sp.getY(i);
      const nx = sx / 2.6;
      const ny = sy / 3.3;
      // Graceful forward wind billow strongest in the belly of the sail
      const billow = (1 - ny * ny * 0.78) * (1 - nx * nx * 0.28) * 0.82;
      sp.setZ(i, billow);
    }
    sailPanelGeo.computeVertexNormals();
  }
  const sailStripeGeo = new THREE.PlaneGeometry(5.22, 1.25, 6, 2);
  {
    const sp = sailStripeGeo.getAttribute('position') as THREE.BufferAttribute;
    for (let i = 0; i < sp.count; i++) {
      const sx = sp.getX(i);
      const nx = sx / 2.61;
      sp.setZ(i, (1 - nx * nx * 0.28) * 0.85);
    }
    sailStripeGeo.computeVertexNormals();
  }

  const mastGeo = new THREE.CylinderGeometry(0.14, 0.23, 11.6, 7);
  const sailYardGeo = new THREE.CylinderGeometry(0.075, 0.075, 5.5, 6);
  sailYardGeo.rotateZ(Math.PI * 0.5);
  const stayRopeGeo = new THREE.CylinderGeometry(0.025, 0.025, 10.6, 4);
  const cargoCrateGeo = new THREE.BoxGeometry(1.15, 0.82, 1.15);
  const shipLanternGeo = new THREE.CylinderGeometry(0.22, 0.22, 0.52, 6);
  const lanternPostGeo = new THREE.CylinderGeometry(0.05, 0.06, 1.45, 5);

  geometries.push(
    hullMainGeo,
    deckGeo,
    gunwaleRailGeo,
    bowStemPostGeo,
    sternCabinGeo,
    cabinRoofLeftGeo,
    cabinRoofRightGeo,
    cabinRidgeGeo,
    sailPanelGeo,
    sailStripeGeo,
    mastGeo,
    sailYardGeo,
    stayRopeGeo,
    cargoCrateGeo,
    shipLanternGeo,
    lanternPostGeo,
  );

  for (const s of data.harborShips) {
    const shipRoot = new THREE.Group();
    shipRoot.position.set(s.x, s.y, s.z);
    shipRoot.rotation.y = s.rotY;
    shipRoot.scale.setScalar(s.scale);

    const hull = new THREE.Mesh(hullMainGeo, darkTimberMat);
    hull.position.set(0, -0.15, 0);
    hull.castShadow = true;
    hull.receiveShadow = true;

    const deck = new THREE.Mesh(deckGeo, cedarWoodMat);
    deck.position.set(0, 1.24, -0.3);
    deck.receiveShadow = true;

    // Port & starboard raised wooden gunwale rails
    const railL = new THREE.Mesh(gunwaleRailGeo, cedarWoodMat);
    railL.position.set(-1.76, 1.56, -0.2);
    const railR = new THREE.Mesh(gunwaleRailGeo, cedarWoodMat);
    railR.position.set(1.76, 1.56, -0.2);

    // Upswept traditional Japanese bow stem timber (Miyo)
    const bowStem = new THREE.Mesh(bowStemPostGeo, cedarWoodMat);
    bowStem.position.set(0, 2.38, 8.25);
    bowStem.rotation.x = 0.56;

    // Stern Yakata cabin + pitched dark-indigo Kawara roof & ridge beam
    const cabin = new THREE.Mesh(sternCabinGeo, cedarWoodMat);
    cabin.position.set(0, 2.35, -4.1);
    cabin.castShadow = true;
    const roofMat = s.variant === 'tradingJunk' ? indigoClothMat : darkSlateMat;
    const roofL = new THREE.Mesh(cabinRoofLeftGeo, roofMat);
    roofL.position.set(-0.92, 3.55, -4.1);
    roofL.castShadow = true;
    const roofR = new THREE.Mesh(cabinRoofRightGeo, roofMat);
    roofR.position.set(0.92, 3.55, -4.1);
    roofR.castShadow = true;
    const roofRidge = new THREE.Mesh(cabinRidgeGeo, darkTimberMat);
    roofRidge.position.set(0, 3.92, -4.1);

    // Cargo crates neatly stacked forward of mast
    const crateA = new THREE.Mesh(cargoCrateGeo, cedarWoodMat);
    crateA.position.set(-0.75, 1.76, 3.0);
    const crateB = new THREE.Mesh(cargoCrateGeo, darkTimberMat);
    crateB.position.set(0.68, 1.76, 3.4);
    crateB.rotation.y = 0.35;

    // Tall tapered cedar mast & twin port/starboard rigging stays
    const mast = new THREE.Mesh(mastGeo, darkTimberMat);
    mast.position.set(0, 6.75, 0.7);
    mast.castShadow = true;
    const stayL = new THREE.Mesh(stayRopeGeo, darkTimberMat);
    stayL.position.set(-0.92, 6.45, 0.45);
    stayL.rotation.z = -0.17;
    const stayR = new THREE.Mesh(stayRopeGeo, darkTimberMat);
    stayR.position.set(0.92, 6.45, 0.45);
    stayR.rotation.z = 0.17;

    shipRoot.add(hull, deck, railL, railR, bowStem, cabin, roofL, roofR, roofRidge, crateA, crateB, mast, stayL, stayR);

    if (s.sailRaised) {
      const sail = new THREE.Mesh(sailPanelGeo, sailCreamMat);
      sail.position.set(0, 7.35, 1.02);
      sail.castShadow = true;
      const stripe = new THREE.Mesh(sailStripeGeo, indigoClothMat);
      stripe.position.set(0, 7.35, 1.05);
      shipRoot.add(sail, stripe);

      for (const [ribY, ribZ] of [
        [4.1, 1.16],
        [5.9, 1.66],
        [7.7, 1.74],
        [9.5, 1.56],
        [10.75, 1.12],
      ]) {
        const yard = new THREE.Mesh(sailYardGeo, darkTimberMat);
        yard.position.set(0, ribY, ribZ);
        shipRoot.add(yard);
      }
    } else {
      const furledYard = new THREE.Mesh(sailYardGeo, darkTimberMat);
      furledYard.position.set(0, 4.1, 1.12);
      shipRoot.add(furledYard);
    }

    // Warm glowing stern & bow paper lanterns mounted on wooden posts
    const sternPost = new THREE.Mesh(lanternPostGeo, darkTimberMat);
    sternPost.position.set(0, 3.95, -6.2);
    const sternLamp = new THREE.Mesh(shipLanternGeo, warmLanternMat);
    sternLamp.position.set(0, 4.65, -6.2);
    const bowLamp = new THREE.Mesh(shipLanternGeo, warmLanternMat);
    bowLamp.position.set(0, 3.35, 8.65);
    shipRoot.add(sternPost, sternLamp, bowLamp);

    group.add(shipRoot);
    animatedShips.push({ root: shipRoot, baseY: s.y, phase: s.phase });
  }

  // =========================================================================
  // 7. SOFT DRIFTING VALLEY MIST WISPS (Unmistakable Hidden Mist Atmosphere!)
  // =========================================================================
  const wispTex = createMistWispTexture();
  textures.push(wispTex);
  const wispPlaneGeo = new THREE.PlaneGeometry(1, 1);
  wispPlaneGeo.rotateX(-Math.PI * 0.5);
  geometries.push(wispPlaneGeo);

  const animatedWisps: Array<{
    mesh: THREE.Mesh;
    baseX: number;
    baseZ: number;
    speed: number;
    radius: number;
    phase: number;
  }> = [];

  for (const w of data.mistWisps) {
    const wispMat = new THREE.MeshBasicMaterial({
      map: wispTex,
      color: 0xd4e4ec,
      transparent: true,
      opacity: w.opacity,
      depthWrite: false,
      side: THREE.DoubleSide,
    });
    materials.push(wispMat);
    const mesh = new THREE.Mesh(wispPlaneGeo, wispMat);
    mesh.position.set(w.x, w.y, w.z);
    mesh.scale.set(w.widthM, 1, w.depthM);
    mesh.userData.isStageProp = true;
    group.add(mesh);
    animatedWisps.push({
      mesh,
      baseX: w.x,
      baseZ: w.z,
      speed: w.driftSpeed,
      radius: w.driftRadius,
      phase: w.phase,
    });
  }

  // =========================================================================
  // 8. SOARING COASTAL MIST-HERONS CIRCLING OVER HARBOR & PEAKS
  // =========================================================================
  const birdBodyGeo = new THREE.ConeGeometry(0.18, 1.35, 5);
  birdBodyGeo.rotateX(Math.PI * 0.5);
  const birdWingGeo = new THREE.BoxGeometry(1.45, 0.05, 0.42);
  birdWingGeo.translate(0.72, 0, 0);
  geometries.push(birdBodyGeo, birdWingGeo);

  const animatedBirds: Array<{
    root: THREE.Group;
    leftWing: THREE.Mesh;
    rightWing: THREE.Mesh;
    spec: KiriSoaringBirdSpec;
  }> = [];

  for (const b of data.soaringBirds) {
    const birdRoot = new THREE.Group();
    birdRoot.scale.setScalar(b.scale);
    const body = new THREE.Mesh(birdBodyGeo, birdFeatherMat);
    const rightWing = new THREE.Mesh(birdWingGeo, birdFeatherMat);
    const leftWing = new THREE.Mesh(birdWingGeo, birdFeatherMat);
    leftWing.scale.x = -1;
    birdRoot.add(body, leftWing, rightWing);
    birdRoot.userData.isStageProp = true;
    group.add(birdRoot);
    animatedBirds.push({ root: birdRoot, leftWing, rightWing, spec: b });
  }

  // Initial pose at t = 0 so static first-frame screenshots immediately show birds & ships cleanly!
  const update = (elapsedSec: number): void => {
    for (let i = 0; i < animatedWheels.length; i++) {
      const w = animatedWheels[i];
      w.pivot.rotation.z = elapsedSec * w.speed;
    }
    for (let i = 0; i < animatedShips.length; i++) {
      const s = animatedShips[i];
      s.root.position.y = s.baseY + Math.sin(elapsedSec * 1.15 + s.phase) * 0.14;
      s.root.rotation.z = Math.sin(elapsedSec * 0.85 + s.phase) * 0.025;
      s.root.rotation.x = Math.cos(elapsedSec * 0.72 + s.phase * 1.3) * 0.014;
    }
    for (let i = 0; i < animatedWisps.length; i++) {
      const w = animatedWisps[i];
      w.mesh.position.x = w.baseX + Math.sin(elapsedSec * w.speed + w.phase) * w.radius;
      w.mesh.position.z = w.baseZ + Math.cos(elapsedSec * w.speed * 0.8 + w.phase) * (w.radius * 0.45);
    }
    for (let i = 0; i < animatedBirds.length; i++) {
      const b = animatedBirds[i];
      const ang = b.spec.phase + elapsedSec * b.spec.angularSpeed;
      const x = b.spec.centerX + Math.cos(ang) * b.spec.orbitRadius;
      const z = b.spec.centerZ + Math.sin(ang) * b.spec.orbitRadius;
      const y = b.spec.altitudeY + Math.sin(elapsedSec * 0.9 + b.spec.phase) * 1.4;
      b.root.position.set(x, y, z);
      // Tangent heading along circular orbit
      const dirSign = b.spec.angularSpeed >= 0 ? 1 : -1;
      b.root.rotation.y = Math.atan2(-Math.sin(ang) * dirSign, Math.cos(ang) * dirSign);
      const flap = Math.sin(elapsedSec * 3.8 + b.spec.phase * 3) * 0.34;
      b.rightWing.rotation.z = flap;
      b.leftWing.rotation.z = -flap;
    }
  };
  update(0);

  return {
    group,
    materials,
    emissiveMaterials,
    data,
    update,
    dispose() {
      for (const g of geometries) g.dispose();
      for (const m of materials) m.dispose();
      for (const t of textures) t.dispose();
    },
  };
}
