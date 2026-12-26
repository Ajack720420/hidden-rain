import * as THREE from 'three';
import { KiriPieceId, NARUTO_PIECE_MAP } from '../naruto/narutoKitSpecs';
import { OpenWorldTerrain, sampleTerrainHeight, WorldPlacedAsset } from './openWorldModel';
import {
  distanceToCanonRoadM,
  fromKiriRadialCoords,
  harborShorelineZ,
  isInsideAcademyCampus,
  KIRI_CONCENTRIC_RINGS,
  KIRI_HARBOR_ORTHO_STREETS_Z,
  KIRI_ORTHOGONAL_CANALS,
  KIRI_RADIAL_ORIGIN,
  KIRI_RADIAL_SPOKE_ANGLES_DEG,
} from './hiddenMistWorld';

export interface RoadPolylineRibbon {
  id: string;
  kind: 'boulevard' | 'spoke' | 'alley' | 'promenade' | 'harbor';
  points: Array<{ x: number; z: number }>;
  roadWidthM: number;
  sidewalkWidthM: number;
}

export interface IntersectionHub {
  id: string;
  x: number;
  z: number;
  outerRadiusM: number;
  innerRadiusM: number;
}

export interface BridgeApproach {
  id: string;
  x: number;
  z: number;
  rotDeg: number;
  widthM: number;
  depthM: number;
}

export interface PavedPlazaRect {
  id: string;
  cx: number;
  cz: number;
  widthM: number;
  depthM: number;
  rotDeg: number;
  hasMedallion?: boolean;
}

export interface BuildingWalkwaySpec {
  uid: string;
  x: number;
  z: number;
  rotDeg: number;
  apronWidthM: number;
  apronDepthM: number;
  walkwayLengthM: number;
  walkwayWidthM: number;
}

export interface StreetLanternPoint {
  x: number;
  y: number;
  z: number;
  rotRad: number;
}

export interface CanalRailingSegment {
  x: number;
  y: number;
  z: number;
  rotRad: number;
  lengthM: number;
}

export interface StreetBollardPoint {
  x: number;
  y: number;
  z: number;
  isBridgePillar?: boolean;
}

export interface StreetPlanterPoint {
  x: number;
  y: number;
  z: number;
  rotRad: number;
}

export interface KirigakureRoadNetworkData {
  ribbons: RoadPolylineRibbon[];
  intersections: IntersectionHub[];
  bridgeApproaches: BridgeApproach[];
  plazas: PavedPlazaRect[];
  buildingWalkways: BuildingWalkwaySpec[];
  lanterns: StreetLanternPoint[];
  canalRailings: CanalRailingSegment[];
  bollards: StreetBollardPoint[];
  planters: StreetPlanterPoint[];
}

export interface KirigakureRoadMeshes {
  group: THREE.Group;
  materials: THREE.Material[];
  wetStoneMaterials: Array<{ mat: THREE.MeshStandardMaterial; puddleStrength: number }>;
  emissiveMaterials: THREE.MeshStandardMaterial[];
  stats: {
    ribbonCount: number;
    intersectionCount: number;
    bridgeApproachCount: number;
    plazaCount: number;
    buildingApronCount: number;
    lanternCount: number;
    railingCount: number;
    bollardCount: number;
    planterCount: number;
  };
  dispose: () => void;
}

/** Pieces that represent urban buildings deserving chamfered stone courtyard aprons & front-door walking paths */
const PAVED_BUILDING_PIECES = new Set<KiriPieceId>([
  'kiriLowMossHouse',
  'kiriPlumDomeHouse',
  'kiriCanalRowhouse',
  'kiriTerraceDuplex',
  'kiriCourtyardVilla',
  'kiriTallMossTower',
  'kiriPlumDomeTower',
  'kiriBlueDomeTower',
  'kiriMerchantArcade',
  'kiriTeaIzakaya',
  'kiriScrollBookshop',
  'kiriApothecaryShop',
  'kiriHarborMarket',
  'kiriHarborGuildhall',
  'kiriMistBathhouse',
  'kiriSwordsmenArmory',
  'kiriAnbuBarracks',
  'kiriAcademyCompound',
  'kiriHozukiYukiClanHQ',
]);

/** Returns true if a point sits over dry urban terrain (cleanly clipped at every orthogonal canal edge) */
function isPointOnDryUrbanLand(terrain: OpenWorldTerrain, x: number, z: number, minH = 1.05): boolean {
  const half = terrain.sizeM * 0.48;
  if (Math.abs(x) > half || Math.abs(z) > half) return false;
  const h = sampleTerrainHeight(terrain, x, z);
  if (h < minH || h > 11.2) return false;

  if (Math.abs(x - KIRI_ORTHOGONAL_CANALS.grandX) < 12.2 && z > -103 && z < 248) return false;
  if (Math.abs(z - KIRI_ORTHOGONAL_CANALS.northCrossZ) < 10.6 && Math.abs(x) < 284) return false;
  if (Math.abs(z - KIRI_ORTHOGONAL_CANALS.southCrossZ) < 11.0 && Math.abs(x) < 284) return false;
  if (
    z > -224 &&
    z < KIRI_ORTHOGONAL_CANALS.northCrossZ + 4 &&
    (Math.abs(x - KIRI_ORTHOGONAL_CANALS.westFeederX) < 7.2 ||
      Math.abs(x - KIRI_ORTHOGONAL_CANALS.eastFeederX) < 7.2)
  ) {
    return false;
  }

  return true;
}

/** Splits a sampled curve into contiguous dry-land segments so roads never float over canals or cut through the Academy campus */
function splitIntoDrySegments(
  terrain: OpenWorldTerrain,
  samples: Array<{ x: number; z: number }>,
  minH = 1.05,
  avoidAcademyCampus = true,
): Array<Array<{ x: number; z: number }>> {
  const segments: Array<Array<{ x: number; z: number }>> = [];
  let current: Array<{ x: number; z: number }> = [];

  for (let i = 0; i < samples.length; i++) {
    const pt = samples[i];
    const blockedByCampus = avoidAcademyCampus && isInsideAcademyCampus(pt.x, pt.z, 1.5);
    if (isPointOnDryUrbanLand(terrain, pt.x, pt.z, minH) && !blockedByCampus) {
      current.push(pt);
    } else {
      if (current.length >= 2) segments.push(current);
      current = [];
    }
  }
  if (current.length >= 2) segments.push(current);
  return segments;
}

function getBuildingFootprintSize(pieceId: KiriPieceId, scale: number): { w: number; d: number } {
  const spec = NARUTO_PIECE_MAP[pieceId];
  const baseW = (spec?.gridW ?? 1.4) * 6.8;
  const baseD = (spec?.gridD ?? 1.4) * 6.8;
  return {
    w: Math.max(7.6, Math.min(26, baseW * scale)),
    d: Math.max(7.6, Math.min(26, baseD * scale)),
  };
}

function isNearAnyAsset(assets: WorldPlacedAsset[], x: number, z: number, minDist: number): boolean {
  const dSq = minDist * minDist;
  for (let i = 0; i < assets.length; i++) {
    const a = assets[i];
    const dx = x - a.x;
    const dz = z - a.z;
    if (dx * dx + dz * dz < dSq) return true;
  }
  return false;
}

/**
 * Pure geometric generator for Kirigakure's AAA 3D paved street, circular intersection hub,
 * bridge approach landing, chamfered stone building apron, canal balustrade, pagoda lantern,
 * bollard, and framed moss planter network.
 */
export function buildKirigakureRoadNetworkData(
  terrain: OpenWorldTerrain,
  assets: WorldPlacedAsset[],
): KirigakureRoadNetworkData {
  const ribbons: RoadPolylineRibbon[] = [];
  const intersections: IntersectionHub[] = [];
  const bridgeApproaches: BridgeApproach[] = [];
  const lanterns: StreetLanternPoint[] = [];
  const canalRailings: CanalRailingSegment[] = [];
  const bollards: StreetBollardPoint[] = [];
  const planters: StreetPlanterPoint[] = [];

  // 1. 4 Concentric Radial Ring Boulevards (R = 132, 212, 286, 362m) with wide dressed-stone sidewalks!
  for (let ri = 0; ri < KIRI_CONCENTRIC_RINGS.length; ri++) {
    const ringR = KIRI_CONCENTRIC_RINGS[ri];
    const maxAngleDeg = ri === 0 ? 64 : ri === 1 ? 66 : ri === 2 ? 62 : 52;
    const stepDeg = Math.max(1.4, (5.2 / ringR) * (180 / Math.PI));
    const samples: Array<{ x: number; z: number }> = [];
    for (let a = -maxAngleDeg; a <= maxAngleDeg + 0.01; a += stepDeg) {
      const pt = fromKiriRadialCoords(ringR, a);
      if (pt.z < harborShorelineZ(pt.x) - 8) {
        samples.push(pt);
      }
    }
    const segs = splitIntoDrySegments(terrain, samples, 1.05);
    segs.forEach((pts, si) => {
      ribbons.push({
        id: `ring-${ringR}-${si}`,
        kind: 'boulevard',
        points: pts,
        roadWidthM: 7.4,
        sidewalkWidthM: 2.1,
      });
    });
  }

  // 2. Mid-Block Concentric Pedestrian Alleyways (R = 172, 249, 324m)
  const midAlleyRings = [172, 249, 324] as const;
  for (const alleyR of midAlleyRings) {
    const maxAngleDeg = alleyR < 200 ? 58 : alleyR < 280 ? 56 : 44;
    const stepDeg = Math.max(1.5, (5.8 / alleyR) * (180 / Math.PI));
    const samples: Array<{ x: number; z: number }> = [];
    for (let a = -maxAngleDeg; a <= maxAngleDeg + 0.01; a += stepDeg) {
      const pt = fromKiriRadialCoords(alleyR, a);
      if (pt.z < harborShorelineZ(pt.x) - 10) {
        samples.push(pt);
      }
    }
    const segs = splitIntoDrySegments(terrain, samples, 1.15);
    segs.forEach((pts, si) => {
      ribbons.push({
        id: `alley-${alleyR}-${si}`,
        kind: 'alley',
        points: pts,
        roadWidthM: 3.3,
        sidewalkWidthM: 0.6,
      });
    });
  }

  // 3. 6 Radial Spoke Avenues (±17°, ±34°, ±56°)
  for (const spokeDeg of KIRI_RADIAL_SPOKE_ANGLES_DEG) {
    const maxR = Math.abs(spokeDeg) > 45 ? 320 : 395;
    const samples: Array<{ x: number; z: number }> = [];
    for (let r = 114; r <= maxR; r += 5.5) {
      const pt = fromKiriRadialCoords(r, spokeDeg);
      if (pt.z > harborShorelineZ(pt.x) - 7) break;
      samples.push(pt);
    }
    const segs = splitIntoDrySegments(terrain, samples, 1.05);
    segs.forEach((pts, si) => {
      ribbons.push({
        id: `spoke-${spokeDeg}-${si}`,
        kind: 'spoke',
        points: pts,
        roadWidthM: 6.4,
        sidewalkWidthM: 1.85,
      });
    });
  }

  // 4. Circular Stone Crossroads Hubs unifying EVERY Ring × Spoke intersection cleanly!
  for (const ringR of KIRI_CONCENTRIC_RINGS) {
    for (const spokeDeg of KIRI_RADIAL_SPOKE_ANGLES_DEG) {
      const pt = fromKiriRadialCoords(ringR, spokeDeg);
      if (pt.z >= harborShorelineZ(pt.x) - 12) continue;
      if (!isPointOnDryUrbanLand(terrain, pt.x, pt.z, 1.25)) continue;
      // Skip if right inside Bazaar square or the walled Ninja Academy campus
      if (Math.hypot(pt.x + 126, pt.z + 74) < 34 || isInsideAcademyCampus(pt.x, pt.z, 8)) continue;

      intersections.push({
        id: `hub-${ringR}-${spokeDeg}`,
        x: pt.x,
        z: pt.z,
        outerRadiusM: 8.6,
        innerRadiusM: 5.8,
      });

      // Place 4 corner bollards framing the roundabout curb (skipping any blocked spots)
      for (const cornerDeg of [45, 135, 225, 315]) {
        const rad = ((spokeDeg + cornerDeg) * Math.PI) / 180;
        const bx = pt.x + Math.sin(rad) * 7.6;
        const bz = pt.z + Math.cos(rad) * 7.6;
        if (isPointOnDryUrbanLand(terrain, bx, bz, 1.15) && !isNearAnyAsset(assets, bx, bz, 6.2)) {
          bollards.push({
            x: bx,
            y: sampleTerrainHeight(terrain, bx, bz) + 0.24,
            z: bz,
            isBridgePillar: false,
          });
        }
      }
    }
  }

  // 5. Orthogonal Canal-Side Stone Walking Promenades + Continuous Waterfront Balustrades!
  const bridgesAndPiers = assets.filter(
    (a) =>
      a.pieceId === 'kiriCanalBridge' ||
      a.pieceId === 'kiriMistSkybridge' ||
      a.pieceId === 'kiriMistHarborPier' ||
      a.pieceId === 'kiriStiltCanalHouse',
  );

  // 5a. Grand Central Canal West & East Quays (x = ±16.8m)
  for (const side of [-1, 1] as const) {
    const qx = side * 16.8;
    const samples: Array<{ x: number; z: number }> = [];
    for (let z = -102; z <= 226; z += 5.5) {
      samples.push({ x: qx, z });
    }
    const segs = splitIntoDrySegments(terrain, samples, 0.85);
    segs.forEach((pts, si) => {
      ribbons.push({
        id: `grand-quay-${side < 0 ? 'w' : 'e'}-${si}`,
        kind: 'promenade',
        points: pts,
        roadWidthM: 4.4,
        sidewalkWidthM: 0.9,
      });
    });

    // Waterfront Stone-Post & Dark-Cedar Balustrades along Grand Canal water edge (x = ±14.6)
    const railX = side * 14.6;
    for (let z = -96; z <= 224; z += 6.0) {
      const blockedByBridge = bridgesAndPiers.some(
        (b) => Math.abs(b.z - z) < 10.5 && Math.abs(b.x) < 22,
      );
      const nearCrossCanal =
        Math.abs(z - KIRI_ORTHOGONAL_CANALS.northCrossZ) < 14.5 ||
        Math.abs(z - KIRI_ORTHOGONAL_CANALS.southCrossZ) < 14.5;
      if (blockedByBridge || nearCrossCanal) continue;
      if (!isPointOnDryUrbanLand(terrain, qx, z, 0.85)) continue;
      const ry = sampleTerrainHeight(terrain, qx, z) + 0.24;
      canalRailings.push({
        x: railX,
        y: ry,
        z,
        rotRad: 0, // spans along Z
        lengthM: 6.0,
      });
    }
  }

  // 5b. North & South Cross-Canal Riverside Walking Promenades + Waterfront Balustrades
  for (const [label, cz] of [
    ['north-cross', KIRI_ORTHOGONAL_CANALS.northCrossZ],
    ['south-cross', KIRI_ORTHOGONAL_CANALS.southCrossZ],
  ] as const) {
    for (const side of [-1, 1] as const) {
      const pz = cz + side * 14.2;
      const samples: Array<{ x: number; z: number }> = [];
      for (let x = -266; x <= 266; x += 6.0) {
        samples.push({ x, z: pz });
      }
      const segs = splitIntoDrySegments(terrain, samples, 0.95);
      segs.forEach((pts, si) => {
        ribbons.push({
          id: `${label}-walk-${side < 0 ? 'n' : 's'}-${si}`,
          kind: 'promenade',
          points: pts,
          roadWidthM: 3.8,
          sidewalkWidthM: 0.8,
        });
      });

      const railZ = cz + side * 12.1;
      for (let x = -258; x <= 258; x += 6.0) {
        if (Math.abs(x) < 18.5) continue; // Grand Canal junction
        const nearFeeder =
          cz === KIRI_ORTHOGONAL_CANALS.northCrossZ &&
          side === -1 &&
          (Math.abs(x - KIRI_ORTHOGONAL_CANALS.westFeederX) < 13 ||
            Math.abs(x - KIRI_ORTHOGONAL_CANALS.eastFeederX) < 13);
        const blockedByBridge = bridgesAndPiers.some(
          (b) => Math.abs(b.x - x) < 11.5 && Math.abs(b.z - cz) < 13,
        );
        if (nearFeeder || blockedByBridge) continue;
        if (!isPointOnDryUrbanLand(terrain, x, pz, 0.95)) continue;
        const ry = sampleTerrainHeight(terrain, x, pz) + 0.24;
        canalRailings.push({
          x,
          y: ry,
          z: railZ,
          rotRad: Math.PI / 2, // spans along X
          lengthM: 6.0,
        });
      }
    }
  }

  // 5c. Mountain Feeder Stream Stone Creek Paths (x = ±86 ± 10.6)
  for (const fx of [KIRI_ORTHOGONAL_CANALS.westFeederX, KIRI_ORTHOGONAL_CANALS.eastFeederX]) {
    for (const side of [-1, 1] as const) {
      const px = fx + side * 10.6;
      const samples: Array<{ x: number; z: number }> = [];
      for (let z = -194; z <= KIRI_ORTHOGONAL_CANALS.northCrossZ - 14; z += 5.5) {
        samples.push({ x: px, z });
      }
      const segs = splitIntoDrySegments(terrain, samples, 1.05);
      segs.forEach((pts, si) => {
        ribbons.push({
          id: `feeder-walk-${fx}-${side}-${si}`,
          kind: 'alley',
          points: pts,
          roadWidthM: 2.9,
          sidewalkWidthM: 0.55,
        });
      });
    }
  }

  // 6. Bridge Approach Threshold Plazas & Twin Bronze-Capped Bridge Entry Pillars (`Giboshi`)
  for (const b of assets) {
    if (b.pieceId !== 'kiriCanalBridge') continue;
    const isEW = Math.abs(b.rotDeg % 180) < 30; // rotDeg=0 spans E-W across N-S canal
    const dist = b.scale > 1.5 ? 16.4 : 12.2;
    const w = b.scale > 1.5 ? 11.2 : 8.2;
    const d = 7.4;

    for (const dir of [-1, 1] as const) {
      const ax = isEW ? b.x + dir * dist : b.x;
      const az = isEW ? b.z : b.z + dir * dist;
      if (!isPointOnDryUrbanLand(terrain, ax, az, 0.9)) continue;
      bridgeApproaches.push({
        id: `bridge-app-${b.uid}-${dir}`,
        x: ax,
        z: az,
        rotDeg: isEW ? 90 : 0,
        widthM: w,
        depthM: d,
      });

      // Twin carved stone Giboshi entry pillars flanking the bridge threshold!
      const pillarOffset = w * 0.44;
      for (const pSide of [-1, 1] as const) {
        const px = isEW ? ax - dir * 1.4 : ax + pSide * pillarOffset;
        const pz = isEW ? az + pSide * pillarOffset : az - dir * 1.4;
        if (isPointOnDryUrbanLand(terrain, px, pz, 0.85)) {
          bollards.push({
            x: px,
            y: sampleTerrainHeight(terrain, px, pz) + 0.25,
            z: pz,
            isBridgePillar: true,
          });
        }
      }
    }
  }

  // 7. Orthogonal Harbor Mariner Streets (z = 194, 218) & Waterfront Seawall Esplanade
  for (let hi = 0; hi < KIRI_HARBOR_ORTHO_STREETS_Z.length; hi++) {
    const hz = KIRI_HARBOR_ORTHO_STREETS_Z[hi];
    const samples: Array<{ x: number; z: number }> = [];
    for (let x = -212; x <= 212; x += 6.0) {
      samples.push({ x, z: hz });
    }
    const segs = splitIntoDrySegments(terrain, samples, 0.85);
    segs.forEach((pts, si) => {
      ribbons.push({
        id: `harbor-st-${hi}-${si}`,
        kind: 'harbor',
        points: pts,
        roadWidthM: hi === 1 ? 7.6 : 6.2,
        sidewalkWidthM: hi === 1 ? 2.2 : 1.7,
      });
    });
  }

  {
    const samples: Array<{ x: number; z: number }> = [];
    for (let x = -202; x <= 202; x += 6.0) {
      samples.push({ x, z: harborShorelineZ(x) - 4.2 });
    }
    const segs = splitIntoDrySegments(terrain, samples, 0.8);
    segs.forEach((pts, si) => {
      ribbons.push({
        id: `harbor-seawall-walk-${si}`,
        kind: 'promenade',
        points: pts,
        roadWidthM: 4.8,
        sidewalkWidthM: 1.1,
      });
    });

    // Harbor seawall timber railings (breaking cleanly at every timber pier entrance!)
    for (let x = -196; x <= 196; x += 6.0) {
      if (Math.abs(x) < 19) continue;
      const sz = harborShorelineZ(x) - 2.0;
      const blockedByPier = bridgesAndPiers.some(
        (p) => p.pieceId === 'kiriMistHarborPier' && Math.abs(p.x - x) < 9.5,
      );
      if (blockedByPier || !isPointOnDryUrbanLand(terrain, x, sz - 2.2, 0.8)) continue;
      canalRailings.push({
        x,
        y: sampleTerrainHeight(terrain, x, sz - 2.2) + 0.24,
        z: sz,
        rotRad: Math.PI / 2,
        lengthM: 6.0,
      });
    }
  }

  // 8. Monumental 3D Raised Flagstone Civic Plazas & Courtyard Squares
  const westNode = fromKiriRadialCoords(266, -34);
  const eastNode = fromKiriRadialCoords(266, 34);
  const plazas: PavedPlazaRect[] = [
    { id: 'plaza-citadel-summit', cx: 0, cz: -196, widthM: 30, depthM: 26, rotDeg: 0, hasMedallion: false },
    { id: 'plaza-grand-esplanade', cx: 0, cz: -120, widthM: 64, depthM: 46, rotDeg: 0, hasMedallion: true },
    { id: 'plaza-bazaar-square', cx: -126, cz: -74, widthM: 62, depthM: 52, rotDeg: 0, hasMedallion: true },
    { id: 'plaza-academy-forecourt', cx: 138, cz: -35, widthM: 34, depthM: 14, rotDeg: 0, hasMedallion: true },
    { id: 'plaza-west-bathhouse-node', cx: westNode.x, cz: westNode.z, widthM: 38, depthM: 34, rotDeg: -34, hasMedallion: true },
    { id: 'plaza-east-market-node', cx: eastNode.x, cz: eastNode.z, widthM: 38, depthM: 34, rotDeg: 34, hasMedallion: true },
    { id: 'plaza-hozuki-clan', cx: -180, cz: -172, widthM: 64, depthM: 50, rotDeg: 0, hasMedallion: false },
    { id: 'plaza-yuki-clan', cx: 172, cz: -176, widthM: 64, depthM: 50, rotDeg: 0, hasMedallion: false },
  ];

  // Framed stone street-side moss planters accenting civic plazas & Grand Esplanade!
  const planterCoords: Array<[number, number, number]> = [
    [-22, -132, 0],
    [22, -132, 0],
    [-22, -108, 0],
    [22, -108, 0],
    [-112, -85, 0],
    [-140, -85, 0],
    [-112, -63, 0],
    [-140, -63, 0],
    [124, -35, 0],
    [152, -35, 0],
    [-19, -86, Math.PI / 2],
    [19, -86, Math.PI / 2],
    [-19, 34, Math.PI / 2],
    [19, 34, Math.PI / 2],
    [-19, 114, Math.PI / 2],
    [19, 114, Math.PI / 2],
    [-64, 214, 0],
    [64, 214, 0],
    [-144, 214, 0],
    [144, 214, 0],
  ];
  for (const [px, pz, rot] of planterCoords) {
    if (isPointOnDryUrbanLand(terrain, px, pz, 0.9) && !isNearAnyAsset(assets, px, pz, 5.2)) {
      planters.push({
        x: px,
        y: sampleTerrainHeight(terrain, px, pz) + 0.25,
        z: pz,
        rotRad: rot,
      });
    }
  }

  // 9. Chamfered Stone Courtyard Foundation Aprons & Front-Door Footpaths for EVERY Urban Building!
  const buildingWalkways: BuildingWalkwaySpec[] = [];
  for (let i = 0; i < assets.length; i++) {
    const a = assets[i];
    if (!PAVED_BUILDING_PIECES.has(a.pieceId as KiriPieceId)) continue;
    if (a.pieceId === 'kiriAcademyCompound') continue;
    if (a.z < -152 && Math.abs(a.x) < 58) continue;
    const h = sampleTerrainHeight(terrain, a.x, a.z);
    if (h < 1.15 || h > 10.6) continue;

    const { w, d } = getBuildingFootprintSize(a.pieceId as KiriPieceId, a.scale || 1);
    const rotRad = (a.rotDeg * Math.PI) / 180;
    const fwdX = Math.sin(rotRad);
    const fwdZ = Math.cos(rotRad);

    // Extend front-door cobblestone path straight to the nearest sidewalk curb (never crossing road decks!)
    const startOffset = d * 0.5 + 1.0;
    let walkLen = 0;
    for (let step = 1.0; step <= 11.0; step += 1.0) {
      const px = a.x + fwdX * (startOffset + step);
      const pz = a.z + fwdZ * (startOffset + step);
      if (!isPointOnDryUrbanLand(terrain, px, pz, 0.95)) break;
      walkLen = step;
      if (distanceToCanonRoadM(px, pz) <= 5.5) {
        walkLen = Math.min(step + 0.5, 11.0);
        break;
      }
    }

    buildingWalkways.push({
      uid: a.uid,
      x: a.x,
      z: a.z,
      rotDeg: a.rotDeg,
      apronWidthM: w + 2.6,
      apronDepthM: d + 2.6,
      walkwayLengthM: Math.max(2.5, walkLen),
      walkwayWidthM: Math.min(2.8, Math.max(2.0, w * 0.2)),
    });
  }

  // 10. Traditional 5-Part Carved Stone Pagoda Lanterns (Tōrō) alternating along BOTH sides of boulevards, spokes & quays!
  let lanternParity = 0;
  for (const r of ribbons) {
    if (r.kind !== 'boulevard' && r.kind !== 'spoke' && r.kind !== 'promenade' && r.kind !== 'harbor') continue;
    const spacing = r.kind === 'boulevard' ? 24 : r.kind === 'spoke' ? 26 : 26;
    let accum = spacing * 0.4;
    for (let i = 1; i < r.points.length; i++) {
      const p0 = r.points[i - 1];
      const p1 = r.points[i];
      const dx = p1.x - p0.x;
      const dz = p1.z - p0.z;
      const segLen = Math.hypot(dx, dz);
      if (segLen < 0.01) continue;
      accum += segLen;
      if (accum >= spacing) {
        accum = 0;
        const tx = dx / segLen;
        const tz = dz / segLen;
        const nx = -tz;
        const nz = tx;
        const sideSign = lanternParity % 2 === 0 ? 1 : -1;
        lanternParity++;
        const offset = (r.roadWidthM * 0.5 + r.sidewalkWidthM * 0.52) * sideSign;
        const lx = p1.x + nx * offset;
        const lz = p1.z + nz * offset;
        if (isPointOnDryUrbanLand(terrain, lx, lz, 1.0) && !isNearAnyAsset(assets, lx, lz, 7.2)) {
          const ly = sampleTerrainHeight(terrain, lx, lz);
          lanterns.push({
            x: lx,
            y: ly + 0.23,
            z: lz,
            rotRad: Math.atan2(tx, tz),
          });
        }
      }
    }
  }

  return {
    ribbons,
    intersections,
    bridgeApproaches,
    plazas,
    buildingWalkways,
    lanterns,
    canalRailings,
    bollards,
    planters,
  };
}

// ============================================================================
// AAA Procedural PBR Stone Albedo, Sobel Tangent Normal & Roughness Textures
// ============================================================================

/** Computes a crisp tangent-space RGB normal map directly from a grayscale height canvas via Sobel gradients */
function buildSobelNormalTextureFromCanvas(
  heightCanvas: HTMLCanvasElement,
  strength: number,
  maxAnisotropy: number,
): THREE.CanvasTexture {
  const size = heightCanvas.width;
  const srcCtx = heightCanvas.getContext('2d')!;
  const src = srcCtx.getImageData(0, 0, size, size).data;

  const nCanvas = document.createElement('canvas');
  nCanvas.width = size;
  nCanvas.height = size;
  const nCtx = nCanvas.getContext('2d')!;
  const out = nCtx.createImageData(size, size);
  const dst = out.data;

  const sampleH = (x: number, y: number) => {
    const wx = ((x % size) + size) % size;
    const wy = ((y % size) + size) % size;
    return src[(wy * size + wx) * 4] / 255;
  };

  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      const tl = sampleH(x - 1, y - 1);
      const t = sampleH(x, y - 1);
      const tr = sampleH(x + 1, y - 1);
      const l = sampleH(x - 1, y);
      const r = sampleH(x + 1, y);
      const bl = sampleH(x - 1, y + 1);
      const b = sampleH(x, y + 1);
      const br = sampleH(x + 1, y + 1);

      const dX = (tr + 2 * r + br - (tl + 2 * l + bl)) * strength;
      const dY = (bl + 2 * b + br - (tl + 2 * t + tr)) * strength;
      const dZ = 1.0;
      const invLen = 1 / Math.hypot(dX, dY, dZ);

      const idx = (y * size + x) * 4;
      dst[idx] = Math.round((-dX * invLen * 0.5 + 0.5) * 255);
      dst[idx + 1] = Math.round((-dY * invLen * 0.5 + 0.5) * 255);
      dst[idx + 2] = Math.round((dZ * invLen * 0.5 + 0.5) * 255);
      dst[idx + 3] = 255;
    }
  }
  nCtx.putImageData(out, 0, 0);

  const tex = new THREE.CanvasTexture(nCanvas);
  // Data texture: leave in linear color space (NoColorSpace)
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.anisotropy = maxAnisotropy;
  return tex;
}

function createPbrRoadTextures(maxAnisotropy: number): {
  colorMap: THREE.CanvasTexture;
  normalMap: THREE.CanvasTexture;
  roughnessMap: THREE.CanvasTexture;
} {
  const size = 512;
  const cCanvas = document.createElement('canvas');
  cCanvas.width = size;
  cCanvas.height = size;
  const ctx = cCanvas.getContext('2d')!;

  const hCanvas = document.createElement('canvas');
  hCanvas.width = size;
  hCanvas.height = size;
  const hCtx = hCanvas.getContext('2d')!;

  const rCanvas = document.createElement('canvas');
  rCanvas.width = size;
  rCanvas.height = size;
  const rCtx = rCanvas.getContext('2d')!;

  // Deep damp Kirigakure basalt-moss mortar base
  ctx.fillStyle = '#1f292e';
  ctx.fillRect(0, 0, size, size);
  hCtx.fillStyle = '#202020';
  hCtx.fillRect(0, 0, size, size);
  rCtx.fillStyle = '#e0e0e0'; // rough dark mortar joints
  rCtx.fillRect(0, 0, size, size);

  // Rich weathered charcoal-slate paving blocks across roadway width
  const rows = 14;
  const rowH = size / rows;
  for (let r = 0; r < rows; r++) {
    const y = r * rowH;
    const offset = (r % 2) * 32;
    let x = -offset;
    let col = 0;
    while (x < size) {
      const w = 46 + (((r * 17 + col * 29) % 3) * 18);
      const shade = 64 + (((r * 31 + col * 19) % 24));
      const warmShift = ((r * 7 + col * 11) % 5) - 2;
      const rCol = shade - 4 + warmShift;
      const gCol = shade + 5;
      const bCol = shade + 12;

      // Outer chiseled stone edge
      ctx.fillStyle = `rgb(${rCol - 8},${gCol - 7},${bCol - 6})`;
      ctx.fillRect(x + 1.5, y + 1.5, w - 3, rowH - 3);
      // Inner rain-worn crown
      ctx.fillStyle = `rgb(${rCol},${gCol},${bCol})`;
      ctx.fillRect(x + 3.5, y + 3.5, w - 7, rowH - 7);
      // Subtle top highlight bevel
      ctx.fillStyle = 'rgba(176, 198, 212, 0.16)';
      ctx.fillRect(x + 4, y + 3.5, w - 8, 2.5);

      const hv = 178 + (((r * 13 + col * 37) % 44));
      hCtx.fillStyle = `rgb(${hv - 35},${hv - 35},${hv - 35})`;
      hCtx.fillRect(x + 2, y + 2, w - 4, rowH - 4);
      hCtx.fillStyle = `rgb(${hv},${hv},${hv})`;
      hCtx.fillRect(x + 5, y + 5, w - 10, rowH - 10);

      // Rain-slicked stone tops have lower roughness (82..132)
      const rv = 84 + (((r * 23 + col * 13) % 48));
      rCtx.fillStyle = `rgb(${rv},${rv},${rv})`;
      rCtx.fillRect(x + 3, y + 3, w - 6, rowH - 6);

      x += w;
      col++;
    }
  }

  // Carved basalt central rainwater drainage gutter spine + periodic iron-slotted stone drain grates!
  const gutterX = size * 0.455;
  const gutterW = size * 0.09;
  ctx.fillStyle = '#253139';
  ctx.fillRect(gutterX, 0, gutterW, size);
  ctx.fillStyle = 'rgba(138, 156, 168, 0.48)';
  ctx.fillRect(gutterX - 6, 0, 6, size);
  ctx.fillRect(gutterX + gutterW, 0, 6, size);
  hCtx.fillStyle = '#525252';
  hCtx.fillRect(gutterX, 0, gutterW, size);
  rCtx.fillStyle = '#383838'; // very wet glossy gutter channel!
  rCtx.fillRect(gutterX + 4, 0, gutterW - 8, size);

  // Slotted stone rainwater grates every 128px along center drain
  for (let gy = 28; gy < size; gy += 128) {
    ctx.fillStyle = '#182026';
    ctx.fillRect(gutterX + 6, gy, gutterW - 12, 34);
    for (let s = 4; s < 30; s += 6) {
      ctx.fillStyle = '#485660';
      ctx.fillRect(gutterX + 8, gy + s, gutterW - 16, 2.5);
      hCtx.fillStyle = '#d0d0d0';
      hCtx.fillRect(gutterX + 8, gy + s, gutterW - 16, 2.5);
    }
  }

  // Darker curb-gutter contact shadow along road outer edges (U = 0 and U = 1)
  const leftGrad = ctx.createLinearGradient(0, 0, 36, 0);
  leftGrad.addColorStop(0, 'rgba(12, 18, 22, 0.56)');
  leftGrad.addColorStop(1, 'rgba(12, 18, 22, 0.0)');
  ctx.fillStyle = leftGrad;
  ctx.fillRect(0, 0, 36, size);

  const rightGrad = ctx.createLinearGradient(size - 36, 0, size, 0);
  rightGrad.addColorStop(0, 'rgba(12, 18, 22, 0.0)');
  rightGrad.addColorStop(1, 'rgba(12, 18, 22, 0.56)');
  ctx.fillStyle = rightGrad;
  ctx.fillRect(size - 36, 0, 36, size);

  // Subtle damp moss speckles near curb gutters
  for (let i = 0; i < 1800; i++) {
    const nearEdge = i % 3 === 0 ? (i * 17) % 34 : i % 3 === 1 ? size - 34 + ((i * 19) % 34) : (i * 97) % size;
    const py = (i * 139 + Math.floor(i / size) * 23) % size;
    ctx.fillStyle = i % 3 !== 2 ? 'rgba(38, 66, 48, 0.24)' : 'rgba(20, 28, 34, 0.14)';
    ctx.fillRect(nearEdge, py, 3, 2);
  }

  const colorMap = new THREE.CanvasTexture(cCanvas);
  colorMap.colorSpace = THREE.SRGBColorSpace;
  colorMap.wrapS = THREE.RepeatWrapping;
  colorMap.wrapT = THREE.RepeatWrapping;
  colorMap.anisotropy = maxAnisotropy;

  const normalMap = buildSobelNormalTextureFromCanvas(hCanvas, 2.2, maxAnisotropy);

  const roughnessMap = new THREE.CanvasTexture(rCanvas);
  roughnessMap.wrapS = THREE.RepeatWrapping;
  roughnessMap.wrapT = THREE.RepeatWrapping;
  roughnessMap.anisotropy = maxAnisotropy;

  return { colorMap, normalMap, roughnessMap };
}

function createPbrSidewalkTextures(maxAnisotropy: number): {
  colorMap: THREE.CanvasTexture;
  normalMap: THREE.CanvasTexture;
  roughnessMap: THREE.CanvasTexture;
} {
  const size = 512;
  const cCanvas = document.createElement('canvas');
  cCanvas.width = size;
  cCanvas.height = size;
  const ctx = cCanvas.getContext('2d')!;

  const hCanvas = document.createElement('canvas');
  hCanvas.width = size;
  hCanvas.height = size;
  const hCtx = hCanvas.getContext('2d')!;

  const rCanvas = document.createElement('canvas');
  rCanvas.width = size;
  rCanvas.height = size;
  const rCtx = rCanvas.getContext('2d')!;

  // Grounded weathered Japanese granite-slate (NO chalky white!)
  ctx.fillStyle = '#333e45';
  ctx.fillRect(0, 0, size, size);
  hCtx.fillStyle = '#2c2c2c';
  hCtx.fillRect(0, 0, size, size);
  rCtx.fillStyle = '#ececec';
  rCtx.fillRect(0, 0, size, size);

  const grid = 8;
  const cell = size / grid;
  for (let r = 0; r < grid; r++) {
    for (let c = 0; c < grid; c++) {
      const shade = 114 + (((r * 23 + c * 37) % 24));
      const warm = ((r * 11 + c * 7) % 5) - 2;
      // Beveled darker outer rim
      ctx.fillStyle = `rgb(${shade - 12 + warm},${shade - 9},${shade - 6})`;
      ctx.fillRect(c * cell + 2, r * cell + 2, cell - 4, cell - 4);
      // Dressed ashlar slab interior
      ctx.fillStyle = `rgb(${shade + warm},${shade + 4},${shade + 7})`;
      ctx.fillRect(c * cell + 4.5, r * cell + 4.5, cell - 9, cell - 9);

      // Subtle light chamfer top-left
      ctx.strokeStyle = 'rgba(205, 218, 226, 0.24)';
      ctx.lineWidth = 1.5;
      ctx.strokeRect(c * cell + 5, r * cell + 5, cell - 10, cell - 10);

      const hv = 188 + (((r * 19 + c * 29) % 34));
      hCtx.fillStyle = `rgb(${hv - 40},${hv - 40},${hv - 40})`;
      hCtx.fillRect(c * cell + 2, r * cell + 2, cell - 4, cell - 4);
      hCtx.fillStyle = `rgb(${hv},${hv},${hv})`;
      hCtx.fillRect(c * cell + 5, r * cell + 5, cell - 10, cell - 10);

      const rv = 144 + (((r * 17 + c * 31) % 44));
      rCtx.fillStyle = `rgb(${rv},${rv},${rv})`;
      rCtx.fillRect(c * cell + 3, r * cell + 3, cell - 6, cell - 6);
    }
  }

  // Subtle granite mineral grain & damp moss micro-speckles in crevices
  for (let i = 0; i < 3200; i++) {
    const px = (i * 97) % size;
    const py = (i * 151 + Math.floor(i / size) * 19) % size;
    ctx.fillStyle =
      i % 5 === 0
        ? 'rgba(44, 72, 52, 0.16)'
        : i % 2 === 0
          ? 'rgba(40, 50, 58, 0.14)'
          : 'rgba(215, 224, 230, 0.12)';
    ctx.fillRect(px, py, 2 + (i % 2), 2);
  }

  const colorMap = new THREE.CanvasTexture(cCanvas);
  colorMap.colorSpace = THREE.SRGBColorSpace;
  colorMap.wrapS = THREE.RepeatWrapping;
  colorMap.wrapT = THREE.RepeatWrapping;
  colorMap.anisotropy = maxAnisotropy;

  const normalMap = buildSobelNormalTextureFromCanvas(hCanvas, 1.85, maxAnisotropy);

  const roughnessMap = new THREE.CanvasTexture(rCanvas);
  roughnessMap.wrapS = THREE.RepeatWrapping;
  roughnessMap.wrapT = THREE.RepeatWrapping;
  roughnessMap.anisotropy = maxAnisotropy;

  return { colorMap, normalMap, roughnessMap };
}

function createPbrCobbleTextures(maxAnisotropy: number): {
  colorMap: THREE.CanvasTexture;
  normalMap: THREE.CanvasTexture;
  roughnessMap: THREE.CanvasTexture;
} {
  const size = 512;
  const cCanvas = document.createElement('canvas');
  cCanvas.width = size;
  cCanvas.height = size;
  const ctx = cCanvas.getContext('2d')!;

  const hCanvas = document.createElement('canvas');
  hCanvas.width = size;
  hCanvas.height = size;
  const hCtx = hCanvas.getContext('2d')!;

  const rCanvas = document.createElement('canvas');
  rCanvas.width = size;
  rCanvas.height = size;
  const rCtx = rCanvas.getContext('2d')!;

  // Rich Kirigakure moss-filled cobblestone joints
  ctx.fillStyle = '#293c31';
  ctx.fillRect(0, 0, size, size);
  hCtx.fillStyle = '#222222';
  hCtx.fillRect(0, 0, size, size);
  rCtx.fillStyle = '#f0f0f0';
  rCtx.fillRect(0, 0, size, size);

  const rows = 16;
  const rowH = size / rows;
  for (let r = 0; r < rows; r++) {
    const y = r * rowH;
    const offset = (r % 2) * 18;
    let x = -offset;
    let col = 0;
    while (x < size) {
      const w = 30 + (((r * 13 + col * 23) % 3) * 11);
      const shade = 92 + (((r * 29 + col * 17) % 26));
      const warm = ((r * 5 + col * 13) % 6) - 2;
      ctx.fillStyle = `rgb(${shade + warm},${shade + 4},${shade + 5})`;
      ctx.fillRect(x + 2.5, y + 2.5, w - 5, rowH - 5);

      ctx.fillStyle = 'rgba(190, 204, 210, 0.14)';
      ctx.fillRect(x + 3.5, y + 3, w - 7, 2);

      const hv = 176 + (((r * 17 + col * 29) % 44));
      hCtx.fillStyle = `rgb(${hv},${hv},${hv})`;
      hCtx.fillRect(x + 3, y + 3, w - 6, rowH - 6);

      const rv = 128 + (((r * 19 + col * 23) % 52));
      rCtx.fillStyle = `rgb(${rv},${rv},${rv})`;
      rCtx.fillRect(x + 3, y + 3, w - 6, rowH - 6);

      x += w;
      col++;
    }
  }

  // Subtle darker dressed stone trim frame on edges
  ctx.fillStyle = 'rgba(42, 52, 58, 0.35)';
  ctx.fillRect(0, 0, 12, size);
  ctx.fillRect(size - 12, 0, 12, size);

  const colorMap = new THREE.CanvasTexture(cCanvas);
  colorMap.colorSpace = THREE.SRGBColorSpace;
  colorMap.wrapS = THREE.RepeatWrapping;
  colorMap.wrapT = THREE.RepeatWrapping;
  colorMap.anisotropy = maxAnisotropy;

  const normalMap = buildSobelNormalTextureFromCanvas(hCanvas, 2.0, maxAnisotropy);

  const roughnessMap = new THREE.CanvasTexture(rCanvas);
  roughnessMap.wrapS = THREE.RepeatWrapping;
  roughnessMap.wrapT = THREE.RepeatWrapping;
  roughnessMap.anisotropy = maxAnisotropy;

  return { colorMap, normalMap, roughnessMap };
}

/**
 * AAA Rain-Slicked Puddle, Macro-Weathering & Curb Contact-AO GLSL Shader Extension!
 * Chains safely with Three.js CSM and Kirigakure's layered atmospheric mist shader.
 */
export function applyKirigakureWetStoneShader(
  mat: THREE.MeshStandardMaterial,
  puddleStrength = 0.78,
): void {
  const prevCompile = mat.onBeforeCompile;
  const prevCacheKey = mat.customProgramCacheKey?.bind(mat);

  mat.onBeforeCompile = (shader, renderer) => {
    if (prevCompile) {
      prevCompile(shader, renderer);
    }
    shader.uniforms.uKiriPuddleStrength = { value: puddleStrength };

    shader.vertexShader =
      `varying vec3 vKiriWetPos;\nvarying float vKiriUpNormal;\n` +
      shader.vertexShader.replace(
        '#include <project_vertex>',
        `#include <project_vertex>
        vec4 kiriWetWp = vec4( transformed, 1.0 );
        #ifdef USE_INSTANCING
          kiriWetWp = instanceMatrix * kiriWetWp;
        #endif
        kiriWetWp = modelMatrix * kiriWetWp;
        vKiriWetPos = kiriWetWp.xyz;
        vKiriUpNormal = abs( normal.y );`,
      );

    shader.fragmentShader =
      `uniform float uKiriPuddleStrength;\nvarying vec3 vKiriWetPos;\nvarying float vKiriUpNormal;\n
      float kiriHash21( vec2 p ) {
        p = fract( p * vec2( 123.34, 456.21 ) );
        p += dot( p, p + 45.32 );
        return fract( p.x * p.y );
      }
      float kiriNoise2D( vec2 p ) {
        vec2 i = floor( p );
        vec2 f = fract( p );
        vec2 u = f * f * ( 3.0 - 2.0 * f );
        float a = kiriHash21( i );
        float b = kiriHash21( i + vec2( 1.0, 0.0 ) );
        float c = kiriHash21( i + vec2( 0.0, 1.0 ) );
        float d = kiriHash21( i + vec2( 1.0, 1.0 ) );
        return mix( mix( a, b, u.x ), mix( c, d, u.x ), u.y );
      }
      float kiriPuddleMask( vec2 xz ) {
        float n1 = kiriNoise2D( xz * 0.048 );
        float n2 = kiriNoise2D( xz * 0.135 + vec2( 14.2, -9.7 ) );
        float combined = n1 * 0.68 + n2 * 0.32;
        return smoothstep( 0.56, 0.74, combined );
      }\n` +
      shader.fragmentShader
        .replace(
          '#include <color_fragment>',
          `#include <color_fragment>
          float kiriMacroWeather = 0.90 + 0.20 * kiriNoise2D( vKiriWetPos.xz * 0.028 + vec2( 3.1, 7.4 ) );
          float kiriPuddle = kiriPuddleMask( vKiriWetPos.xz ) * uKiriPuddleStrength * smoothstep( 0.65, 0.92, vKiriUpNormal );
          // Curb side-face contact AO darkening so raised stone curbs pop dramatically in 3D relief
          float kiriCurbShade = mix( 0.74, 1.0, smoothstep( 0.35, 0.85, vKiriUpNormal ) );
          // Wet stone darkens physically when soaked by rainwater puddles
          diffuseColor.rgb *= kiriMacroWeather * kiriCurbShade * mix( 1.0, 0.72, kiriPuddle );
          // Subtle cool sky-mist reflection tint inside standing rainwater puddles
          diffuseColor.rgb = mix( diffuseColor.rgb, vec3( 0.28, 0.37, 0.43 ), kiriPuddle * 0.26 );`,
        )
        .replace(
          '#include <roughnessmap_fragment>',
          `#include <roughnessmap_fragment>
          float kiriPuddleRough = kiriPuddleMask( vKiriWetPos.xz ) * uKiriPuddleStrength * smoothstep( 0.65, 0.92, vKiriUpNormal );
          roughnessFactor = mix( roughnessFactor, 0.08, kiriPuddleRough );`,
        );
  };

  mat.customProgramCacheKey = () =>
    `${prevCacheKey ? prevCacheKey() : ''}_kiriWetStonePuddle_v2_${puddleStrength.toFixed(2)}`;
  mat.needsUpdate = true;
}

// ============================================================================
// Fast Terrain-Conforming Geometry Builders (Ribbons, Roundabouts, Chamfered Pads)
// ============================================================================

interface RawMeshBuilder {
  positions: number[];
  normals: number[];
  uvs: number[];
}

function createRawMeshBuilder(): RawMeshBuilder {
  return { positions: [], normals: [], uvs: [] };
}

function pushQuad(
  b: RawMeshBuilder,
  ax: number,
  ay: number,
  az: number,
  bx: number,
  by: number,
  bz: number,
  cx: number,
  cy: number,
  cz: number,
  dx: number,
  dy: number,
  dz: number,
  u0: number,
  v0: number,
  u1: number,
  v1: number,
  nx: number,
  ny: number,
  nz: number,
): void {
  b.positions.push(ax, ay, az, bx, by, bz, cx, cy, cz);
  b.normals.push(nx, ny, nz, nx, ny, nz, nx, ny, nz);
  b.uvs.push(u0, v0, u0, v1, u1, v1);

  b.positions.push(ax, ay, az, cx, cy, cz, dx, dy, dz);
  b.normals.push(nx, ny, nz, nx, ny, nz, nx, ny, nz);
  b.uvs.push(u0, v0, u1, v1, u1, v0);
}

function pushTri(
  b: RawMeshBuilder,
  ax: number,
  ay: number,
  az: number,
  bx: number,
  by: number,
  bz: number,
  cx: number,
  cy: number,
  cz: number,
  au: number,
  av: number,
  bu: number,
  bv: number,
  cu: number,
  cv: number,
  nx: number,
  ny: number,
  nz: number,
): void {
  b.positions.push(ax, ay, az, bx, by, bz, cx, cy, cz);
  b.normals.push(nx, ny, nz, nx, ny, nz, nx, ny, nz);
  b.uvs.push(au, av, bu, bv, cu, cv);
}

function appendTerrainStrip(
  b: RawMeshBuilder,
  terrain: OpenWorldTerrain,
  points: Array<{ x: number; z: number }>,
  offsetFromCenterM: number,
  widthM: number,
  liftM: number,
  skirtDepthM: number,
  vRepeatMeters: number,
  uSpan = 1,
): void {
  if (points.length < 2) return;

  const leftPts: Array<{ x: number; y: number; z: number }> = [];
  const rightPts: Array<{ x: number; y: number; z: number }> = [];
  const dists: number[] = [];

  let accumDist = 0;
  for (let i = 0; i < points.length; i++) {
    const p = points[i];
    const prev = points[Math.max(0, i - 1)];
    const next = points[Math.min(points.length - 1, i + 1)];
    if (i > 0) {
      accumDist += Math.hypot(p.x - prev.x, p.z - prev.z);
    }
    dists.push(accumDist);

    const tx = next.x - prev.x;
    const tz = next.z - prev.z;
    const len = Math.hypot(tx, tz) || 1;
    const rx = -tz / len;
    const rz = tx / len;

    const cL = offsetFromCenterM - widthM * 0.5;
    const cR = offsetFromCenterM + widthM * 0.5;

    const lx = p.x + rx * cL;
    const lz = p.z + rz * cL;
    const rpx = p.x + rx * cR;
    const rpz = p.z + rz * cR;

    const hCenter = sampleTerrainHeight(terrain, p.x + rx * offsetFromCenterM, p.z + rz * offsetFromCenterM);
    const hL = sampleTerrainHeight(terrain, lx, lz);
    const hR = sampleTerrainHeight(terrain, rpx, rpz);
    const baseY = Math.max(hCenter, (hL + hR) * 0.5) + liftM;
    leftPts.push({ x: lx, y: Math.max(hL + liftM * 0.85, baseY - 0.14), z: lz });
    rightPts.push({ x: rpx, y: Math.max(hR + liftM * 0.85, baseY - 0.14), z: rpz });
  }

  for (let i = 0; i < points.length - 1; i++) {
    const l0 = leftPts[i];
    const l1 = leftPts[i + 1];
    const r0 = rightPts[i];
    const r1 = rightPts[i + 1];
    const v0 = dists[i] / vRepeatMeters;
    const v1 = dists[i + 1] / vRepeatMeters;

    pushQuad(
      b,
      l0.x, l0.y, l0.z,
      r0.x, r0.y, r0.z,
      r1.x, r1.y, r1.z,
      l1.x, l1.y, l1.z,
      0, v0, uSpan, v1,
      0, 1, 0,
    );

    if (skirtDepthM > 0.01) {
      const dx = r0.x - l0.x;
      const dz = r0.z - l0.z;
      const dLen = Math.hypot(dx, dz) || 1;
      const nxR = dx / dLen;
      const nzR = dz / dLen;

      pushQuad(
        b,
        r0.x, r0.y, r0.z,
        r0.x, r0.y - skirtDepthM, r0.z,
        r1.x, r1.y - skirtDepthM, r1.z,
        r1.x, r1.y, r1.z,
        0, v0, 0.25, v1,
        nxR, 0, nzR,
      );
      pushQuad(
        b,
        l1.x, l1.y, l1.z,
        l1.x, l1.y - skirtDepthM, l1.z,
        l0.x, l0.y - skirtDepthM, l0.z,
        l0.x, l0.y, l0.z,
        0, v1, 0.25, v0,
        -nxR, 0, -nzR,
      );
    }
  }
}

/** Builds a clean terrain-grounded circular dressed-stone roundabout/medallion disc with stone curb skirt */
function appendCircularStoneDisc(
  b: RawMeshBuilder,
  terrain: OpenWorldTerrain,
  cx: number,
  cz: number,
  radiusM: number,
  liftM: number,
  skirtDepthM: number,
  uvTileM: number,
  segments = 16,
): void {
  const centerY = sampleTerrainHeight(terrain, cx, cz) + liftM;
  const ringPts: Array<{ x: number; y: number; z: number; u: number; v: number }> = [];

  for (let i = 0; i < segments; i++) {
    const theta = (i / segments) * Math.PI * 2;
    const x = cx + Math.cos(theta) * radiusM;
    const z = cz + Math.sin(theta) * radiusM;
    const h = sampleTerrainHeight(terrain, x, z);
    ringPts.push({
      x,
      y: Math.max(h + liftM * 0.9, centerY - 0.12),
      z,
      u: (Math.cos(theta) * radiusM) / uvTileM,
      v: (Math.sin(theta) * radiusM) / uvTileM,
    });
  }

  for (let i = 0; i < segments; i++) {
    const p0 = ringPts[i];
    const p1 = ringPts[(i + 1) % segments];
    // Verify CCW upward winding: (p1 - c) x (p0 - c) -> wait:
    // theta goes +X to +Z: p0=(1,0,0), p1=(0,0,1). (p1 - c) x (p0 - c) = (0,0,1) x (1,0,0) = (0, +1, 0) = +Y!
    pushTri(
      b,
      cx, centerY, cz,
      p1.x, p1.y, p1.z,
      p0.x, p0.y, p0.z,
      0, 0,
      p1.u, p1.v,
      p0.u, p0.v,
      0, 1, 0,
    );

    if (skirtDepthM > 0.01) {
      const mx = (p0.x + p1.x) * 0.5 - cx;
      const mz = (p0.z + p1.z) * 0.5 - cz;
      const len = Math.hypot(mx, mz) || 1;
      pushQuad(
        b,
        p0.x, p0.y, p0.z,
        p0.x, p0.y - skirtDepthM, p0.z,
        p1.x, p1.y - skirtDepthM, p1.z,
        p1.x, p1.y, p1.z,
        0, 0, (radiusM * 2 * Math.PI) / (segments * uvTileM), 0.25,
        mx / len, 0, mz / len,
      );
    }
  }
}

/** Builds a chamfered octagonal stone courtyard apron with crisp beveled corners (zero jagged overlapping squares!) */
function appendChamferedStoneApron(
  b: RawMeshBuilder,
  terrain: OpenWorldTerrain,
  cx: number,
  cz: number,
  widthM: number,
  depthM: number,
  rotDeg: number,
  liftM: number,
  skirtDepthM: number,
  uvTileM: number,
): void {
  const rad = (rotDeg * Math.PI) / 180;
  const sinR = Math.sin(rad);
  const cosR = Math.cos(rad);
  const hw = widthM * 0.5;
  const hd = depthM * 0.5;
  const ch = Math.min(hw, hd) * 0.24;

  // 8 local octagon corners in clockwise XZ order so (p1-c) x (p0-c) = +Y
  const localPts: Array<[number, number]> = [
    [hw - ch, -hd],
    [hw, -hd + ch],
    [hw, hd - ch],
    [hw - ch, hd],
    [-hw + ch, hd],
    [-hw, hd - ch],
    [-hw, -hd + ch],
    [-hw + ch, -hd],
  ];

  let maxH = sampleTerrainHeight(terrain, cx, cz);
  const worldPts = localPts.map(([lx, lz]) => {
    const x = cx + lx * cosR + lz * sinR;
    const z = cz - lx * sinR + lz * cosR;
    maxH = Math.max(maxH, sampleTerrainHeight(terrain, x, z));
    return { x, z, u: lx / uvTileM, v: lz / uvTileM };
  });
  const topY = maxH + liftM;

  for (let i = 0; i < worldPts.length; i++) {
    const p0 = worldPts[i];
    const p1 = worldPts[(i + 1) % worldPts.length];
    pushTri(
      b,
      cx, topY, cz,
      p1.x, topY, p1.z,
      p0.x, topY, p0.z,
      0, 0,
      p1.u, p1.v,
      p0.u, p0.v,
      0, 1, 0,
    );

    if (skirtDepthM > 0.01) {
      const dx = p1.x - p0.x;
      const dz = p1.z - p0.z;
      const len = Math.hypot(dx, dz) || 1;
      const nx = -dz / len;
      const nz = dx / len;
      pushQuad(
        b,
        p0.x, topY, p0.z,
        p0.x, topY - skirtDepthM, p0.z,
        p1.x, topY - skirtDepthM, p1.z,
        p1.x, topY, p1.z,
        0, 0, len / uvTileM, 0.25,
        nx, 0, nz,
      );
    }
  }
}

function appendGroundedStonePad(
  b: RawMeshBuilder,
  terrain: OpenWorldTerrain,
  cx: number,
  cz: number,
  widthM: number,
  depthM: number,
  rotDeg: number,
  liftM: number,
  skirtDepthM: number,
  uvTileM: number,
  subdivide = false,
): void {
  const rad = (rotDeg * Math.PI) / 180;
  const sinR = Math.sin(rad);
  const cosR = Math.cos(rad);

  const toWorld = (lx: number, lz: number) => ({
    x: cx + lx * cosR + lz * sinR,
    z: cz - lx * sinR + lz * cosR,
  });

  const nxSegs = subdivide ? Math.max(2, Math.min(8, Math.round(widthM / 9))) : 1;
  const nzSegs = subdivide ? Math.max(2, Math.min(8, Math.round(depthM / 9))) : 1;

  const grid: Array<Array<{ x: number; y: number; z: number }>> = [];
  let maxCornerY = -Infinity;
  if (!subdivide) {
    for (const sx of [-0.5, 0, 0.5]) {
      for (const sz of [-0.5, 0, 0.5]) {
        const wp = toWorld(sx * widthM, sz * depthM);
        maxCornerY = Math.max(maxCornerY, sampleTerrainHeight(terrain, wp.x, wp.z));
      }
    }
  }

  for (let iz = 0; iz <= nzSegs; iz++) {
    const row: Array<{ x: number; y: number; z: number }> = [];
    const lz = (-0.5 + iz / nzSegs) * depthM;
    for (let ix = 0; ix <= nxSegs; ix++) {
      const lx = (-0.5 + ix / nxSegs) * widthM;
      const wp = toWorld(lx, lz);
      const y = subdivide
        ? sampleTerrainHeight(terrain, wp.x, wp.z) + liftM
        : maxCornerY + liftM;
      row.push({ x: wp.x, y, z: wp.z });
    }
    grid.push(row);
  }

  for (let iz = 0; iz < nzSegs; iz++) {
    for (let ix = 0; ix < nxSegs; ix++) {
      const a = grid[iz][ix];
      const bPt = grid[iz + 1][ix];
      const c = grid[iz + 1][ix + 1];
      const d = grid[iz][ix + 1];
      const u0 = (ix / nxSegs) * (widthM / uvTileM);
      const u1 = ((ix + 1) / nxSegs) * (widthM / uvTileM);
      const v0 = (iz / nzSegs) * (depthM / uvTileM);
      const v1 = ((iz + 1) / nzSegs) * (depthM / uvTileM);
      pushQuad(
        b,
        a.x, a.y, a.z,
        bPt.x, bPt.y, bPt.z,
        c.x, c.y, c.z,
        d.x, d.y, d.z,
        u0, v0, u1, v1,
        0, 1, 0,
      );
    }
  }

  if (skirtDepthM > 0.01) {
    const addEdgeSkirt = (p0: { x: number; y: number; z: number }, p1: { x: number; y: number; z: number }) => {
      const dx = p1.x - p0.x;
      const dz = p1.z - p0.z;
      const len = Math.hypot(dx, dz) || 1;
      const nx = dz / len;
      const nz = -dx / len;
      pushQuad(
        b,
        p0.x, p0.y, p0.z,
        p0.x, p0.y - skirtDepthM, p0.z,
        p1.x, p1.y - skirtDepthM, p1.z,
        p1.x, p1.y, p1.z,
        0, 0, len / uvTileM, 0.25,
        nx, 0, nz,
      );
    };

    for (let ix = 0; ix < nxSegs; ix++) {
      addEdgeSkirt(grid[0][ix], grid[0][ix + 1]);
      addEdgeSkirt(grid[nzSegs][ix + 1], grid[nzSegs][ix]);
    }
    for (let iz = 0; iz < nzSegs; iz++) {
      addEdgeSkirt(grid[iz][nxSegs], grid[iz + 1][nxSegs]);
      addEdgeSkirt(grid[iz + 1][0], grid[iz][0]);
    }
  }
}

function finalizeBuilderGeometry(b: RawMeshBuilder): THREE.BufferGeometry {
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(b.positions, 3));
  geo.setAttribute('normal', new THREE.Float32BufferAttribute(b.normals, 3));
  geo.setAttribute('uv', new THREE.Float32BufferAttribute(b.uvs, 2));
  geo.computeBoundingBox();
  geo.computeBoundingSphere();
  return geo;
}

/**
 * Builds the complete AAA Kirigakure 3D paved streetscape:
 * - Rain-slicked normal-mapped basalt boulevards with wet puddle specular shader
 * - Raised weathered ashlar granite sidewalks, circular intersection hubs, bridge threshold landings & civic plazas
 * - Chamfered octagonal stone courtyard aprons & flush entry walkways for every building
 * - Instanced 5-part carved stone pagoda lanterns (Tōrō), canal waterfront balustrades, Giboshi bridge pillars, and framed moss planters!
 */
export function buildKirigakureRoadMeshes(
  terrain: OpenWorldTerrain,
  assets: WorldPlacedAsset[],
  maxAnisotropy = 4,
): KirigakureRoadMeshes {
  const data = buildKirigakureRoadNetworkData(terrain, assets);
  const group = new THREE.Group();
  group.name = 'Kirigakure_AAA_Streets_And_Walkways';

  const roadTex = createPbrRoadTextures(maxAnisotropy);
  const sidewalkTex = createPbrSidewalkTextures(maxAnisotropy);
  const cobbleTex = createPbrCobbleTextures(maxAnisotropy);

  const roadMat = new THREE.MeshStandardMaterial({
    color: 0xffffff,
    map: roadTex.colorMap,
    normalMap: roadTex.normalMap,
    normalScale: new THREE.Vector2(1.15, 1.15),
    roughnessMap: roadTex.roughnessMap,
    roughness: 0.78, // modulated per-pixel by roughnessMap & lowered to 0.08 in rain puddles!
    metalness: 0.08,
    polygonOffset: true,
    polygonOffsetFactor: -1,
    polygonOffsetUnits: -1,
  });

  const sidewalkMat = new THREE.MeshStandardMaterial({
    color: 0xffffff,
    map: sidewalkTex.colorMap,
    normalMap: sidewalkTex.normalMap,
    normalScale: new THREE.Vector2(0.95, 0.95),
    roughnessMap: sidewalkTex.roughnessMap,
    roughness: 0.88,
    metalness: 0.04,
    polygonOffset: true,
    polygonOffsetFactor: -1.5,
    polygonOffsetUnits: -1.5,
  });

  const walkwayMat = new THREE.MeshStandardMaterial({
    color: 0xffffff,
    map: cobbleTex.colorMap,
    normalMap: cobbleTex.normalMap,
    normalScale: new THREE.Vector2(1.05, 1.05),
    roughnessMap: cobbleTex.roughnessMap,
    roughness: 0.92,
    metalness: 0.03,
    polygonOffset: true,
    polygonOffsetFactor: -0.6,
    polygonOffsetUnits: -0.6,
  });

  const roadBuilder = createRawMeshBuilder();
  const sidewalkBuilder = createRawMeshBuilder();
  const walkwayBuilder = createRawMeshBuilder();

  // 1. Build all Road Ribbons & Raised Sidewalks
  for (const r of data.ribbons) {
    if (r.kind === 'alley') {
      appendTerrainStrip(walkwayBuilder, terrain, r.points, 0, r.roadWidthM, 0.125, 0.55, 4.2, 1);
      const curbOff = r.roadWidthM * 0.5 + r.sidewalkWidthM * 0.5;
      appendTerrainStrip(sidewalkBuilder, terrain, r.points, -curbOff, r.sidewalkWidthM, 0.19, 0.55, 3.6, 0.25);
      appendTerrainStrip(sidewalkBuilder, terrain, r.points, curbOff, r.sidewalkWidthM, 0.19, 0.55, 3.6, 0.25);
    } else if (r.kind === 'promenade') {
      appendTerrainStrip(sidewalkBuilder, terrain, r.points, 0, r.roadWidthM, 0.16, 0.65, 5.2, 1);
      const curbOff = r.roadWidthM * 0.5 + r.sidewalkWidthM * 0.45;
      appendTerrainStrip(roadBuilder, terrain, r.points, -curbOff, r.sidewalkWidthM, 0.24, 0.65, 4.0, 0.25);
      appendTerrainStrip(roadBuilder, terrain, r.points, curbOff, r.sidewalkWidthM, 0.24, 0.65, 4.0, 0.25);
    } else {
      appendTerrainStrip(roadBuilder, terrain, r.points, 0, r.roadWidthM, 0.12, 0.65, 6.2, 1);
      const swOff = r.roadWidthM * 0.5 + r.sidewalkWidthM * 0.5;
      appendTerrainStrip(sidewalkBuilder, terrain, r.points, -swOff, r.sidewalkWidthM, 0.24, 0.68, 4.4, 0.5);
      appendTerrainStrip(sidewalkBuilder, terrain, r.points, swOff, r.sidewalkWidthM, 0.24, 0.68, 4.4, 0.5);
    }
  }

  // 2. Build Circular Stone Crossroads Hubs unifying Ring × Spoke intersections!
  for (const hub of data.intersections) {
    // Outer raised ashlar granite curb ring
    appendCircularStoneDisc(sidewalkBuilder, terrain, hub.x, hub.z, hub.outerRadiusM, 0.242, 0.72, 5.4, 16);
    // Inner dark rain-slicked basalt rotary deck
    appendCircularStoneDisc(roadBuilder, terrain, hub.x, hub.z, hub.innerRadiusM, 0.258, 0.1, 4.6, 16);
    // Decorative stone center compass medallion
    appendCircularStoneDisc(sidewalkBuilder, terrain, hub.x, hub.z, 2.2, 0.272, 0.08, 2.4, 12);
  }

  // 3. Build Bridge Approach Threshold Landing Pads!
  for (const ba of data.bridgeApproaches) {
    appendGroundedStonePad(sidewalkBuilder, terrain, ba.x, ba.z, ba.widthM, ba.depthM, ba.rotDeg, 0.248, 0.78, 4.8, false);
    appendGroundedStonePad(roadBuilder, terrain, ba.x, ba.z, ba.widthM * 0.62, ba.depthM * 0.92, ba.rotDeg, 0.26, 0.1, 4.4, false);
  }

  // 4. Build Elevated Flagstone Civic Plazas + Multi-Ring Decorative Stone Medallions
  for (const p of data.plazas) {
    appendGroundedStonePad(sidewalkBuilder, terrain, p.cx, p.cz, p.widthM, p.depthM, p.rotDeg, 0.265, 0.88, 6.2, true);
    if (p.hasMedallion) {
      appendGroundedStonePad(
        roadBuilder,
        terrain,
        p.cx,
        p.cz,
        p.widthM * 0.48,
        p.depthM * 0.48,
        p.rotDeg,
        0.285,
        0.14,
        4.8,
        true,
      );
      appendCircularStoneDisc(
        sidewalkBuilder,
        terrain,
        p.cx,
        p.cz,
        Math.min(p.widthM, p.depthM) * 0.13,
        0.3,
        0.08,
        3.6,
        16,
      );
    }
  }

  // 5. Build Chamfered Stone Courtyard Aprons + Front-Door Stepping-Stone Walkways for EVERY Urban Building!
  for (const bw of data.buildingWalkways) {
    appendChamferedStoneApron(
      walkwayBuilder,
      terrain,
      bw.x,
      bw.z,
      bw.apronWidthM,
      bw.apronDepthM,
      bw.rotDeg,
      0.075,
      0.65,
      4.8,
    );

    const rad = (bw.rotDeg * Math.PI) / 180;
    const fwdX = Math.sin(rad);
    const fwdZ = Math.cos(rad);
    const startDist = bw.apronDepthM * 0.5 - 0.35;
    const midDist = startDist + bw.walkwayLengthM * 0.5;
    appendGroundedStonePad(
      walkwayBuilder,
      terrain,
      bw.x + fwdX * midDist,
      bw.z + fwdZ * midDist,
      bw.walkwayWidthM,
      bw.walkwayLengthM + 0.55,
      bw.rotDeg,
      0.095,
      0.55,
      3.2,
      false,
    );
  }

  const disposableGeos: THREE.BufferGeometry[] = [];
  const disposableTex: THREE.Texture[] = [
    roadTex.colorMap,
    roadTex.normalMap,
    roadTex.roughnessMap,
    sidewalkTex.colorMap,
    sidewalkTex.normalMap,
    sidewalkTex.roughnessMap,
    cobbleTex.colorMap,
    cobbleTex.normalMap,
    cobbleTex.roughnessMap,
  ];
  const materials: THREE.Material[] = [roadMat, sidewalkMat, walkwayMat];
  const wetStoneMaterials: Array<{ mat: THREE.MeshStandardMaterial; puddleStrength: number }> = [
    { mat: roadMat, puddleStrength: 0.92 },
    { mat: sidewalkMat, puddleStrength: 0.58 },
    { mat: walkwayMat, puddleStrength: 0.45 },
  ];
  const emissiveMaterials: THREE.MeshStandardMaterial[] = [];

  if (roadBuilder.positions.length > 0) {
    const geo = finalizeBuilderGeometry(roadBuilder);
    disposableGeos.push(geo);
    const mesh = new THREE.Mesh(geo, roadMat);
    mesh.name = 'Kirigakure_WetSlate_Boulevards';
    mesh.receiveShadow = true;
    mesh.castShadow = false;
    group.add(mesh);
  }

  if (sidewalkBuilder.positions.length > 0) {
    const geo = finalizeBuilderGeometry(sidewalkBuilder);
    disposableGeos.push(geo);
    const mesh = new THREE.Mesh(geo, sidewalkMat);
    mesh.name = 'Kirigakure_Raised_Sidewalks_Hubs_And_Plazas';
    mesh.receiveShadow = true;
    mesh.castShadow = false;
    group.add(mesh);
  }

  if (walkwayBuilder.positions.length > 0) {
    const geo = finalizeBuilderGeometry(walkwayBuilder);
    disposableGeos.push(geo);
    const mesh = new THREE.Mesh(geo, walkwayMat);
    mesh.name = 'Kirigakure_Chamfered_Aprons_And_Alleys';
    mesh.receiveShadow = true;
    mesh.castShadow = false;
    group.add(mesh);
  }

  // Shared AAA Streetscape Trim Materials (carved basalt, weathered dark cedar, oxidized bronze, lush moss)
  const carvedStoneMat = new THREE.MeshStandardMaterial({
    color: 0x5d6971,
    roughness: 0.82,
    metalness: 0.06,
  });
  const darkCedarMat = new THREE.MeshStandardMaterial({
    color: 0x3b3532,
    roughness: 0.78,
    metalness: 0.05,
  });
  const bronzeTrimMat = new THREE.MeshStandardMaterial({
    color: 0x5c726c,
    roughness: 0.34,
    metalness: 0.72,
  });
  const planterMossMat = new THREE.MeshStandardMaterial({
    color: 0x365b42,
    roughness: 0.94,
    metalness: 0.02,
  });
  const lanternGlowMat = new THREE.MeshStandardMaterial({
    color: 0xffe4b0,
    emissive: 0xffb347,
    emissiveIntensity: 0.72,
    roughness: 0.32,
    metalness: 0.0,
  });
  materials.push(carvedStoneMat, darkCedarMat, bronzeTrimMat, planterMossMat, lanternGlowMat);
  emissiveMaterials.push(lanternGlowMat);

  const dummy = new THREE.Object3D();

  // 6. Instanced 5-Part Carved Stone Pagoda Lanterns (Tōrō)
  if (data.lanterns.length > 0) {
    const n = data.lanterns.length;
    const plinthGeo = new THREE.BoxGeometry(0.92, 0.34, 0.92);
    plinthGeo.translate(0, 0.17, 0);
    const shaftGeo = new THREE.CylinderGeometry(0.22, 0.30, 1.56, 8);
    shaftGeo.translate(0, 1.10, 0);
    const trayGeo = new THREE.CylinderGeometry(0.56, 0.34, 0.22, 6);
    trayGeo.translate(0, 1.96, 0);
    const fireboxGeo = new THREE.CylinderGeometry(0.36, 0.36, 0.50, 6);
    fireboxGeo.translate(0, 2.30, 0);
    const roofGeo = new THREE.ConeGeometry(0.76, 0.44, 6);
    roofGeo.translate(0, 2.74, 0);
    const finialGeo = new THREE.SphereGeometry(0.11, 8, 6);
    finialGeo.translate(0, 3.00, 0);

    disposableGeos.push(plinthGeo, shaftGeo, trayGeo, fireboxGeo, roofGeo, finialGeo);

    const plinthInst = new THREE.InstancedMesh(plinthGeo, carvedStoneMat, n);
    const shaftInst = new THREE.InstancedMesh(shaftGeo, carvedStoneMat, n);
    const trayInst = new THREE.InstancedMesh(trayGeo, carvedStoneMat, n);
    const roofInst = new THREE.InstancedMesh(roofGeo, carvedStoneMat, n);
    const fireboxInst = new THREE.InstancedMesh(fireboxGeo, lanternGlowMat, n);
    const finialInst = new THREE.InstancedMesh(finialGeo, bronzeTrimMat, n);

    for (let i = 0; i < n; i++) {
      const l = data.lanterns[i];
      dummy.position.set(l.x, l.y, l.z);
      dummy.rotation.set(0, l.rotRad, 0);
      dummy.scale.setScalar(1);
      dummy.updateMatrix();
      plinthInst.setMatrixAt(i, dummy.matrix);
      shaftInst.setMatrixAt(i, dummy.matrix);
      trayInst.setMatrixAt(i, dummy.matrix);
      roofInst.setMatrixAt(i, dummy.matrix);
      fireboxInst.setMatrixAt(i, dummy.matrix);
      finialInst.setMatrixAt(i, dummy.matrix);
    }
    for (const im of [plinthInst, shaftInst, trayInst, roofInst, fireboxInst, finialInst]) {
      im.instanceMatrix.needsUpdate = true;
      im.computeBoundingSphere();
      im.receiveShadow = true;
      group.add(im);
    }
  }

  // 7. Instanced Kirigakure Canal Waterfront Stone-Post & Dark-Cedar Balustrades!
  if (data.canalRailings.length > 0) {
    const n = data.canalRailings.length;
    const postGeo = new THREE.BoxGeometry(0.32, 1.08, 0.32);
    postGeo.translate(0, 0.54, -2.9);
    const topRailGeo = new THREE.BoxGeometry(0.18, 0.14, 6.0);
    topRailGeo.translate(0, 0.96, 0);
    const midRailGeo = new THREE.BoxGeometry(0.12, 0.10, 6.0);
    midRailGeo.translate(0, 0.52, 0);
    const capGeo = new THREE.BoxGeometry(0.38, 0.08, 0.38);
    capGeo.translate(0, 1.10, -2.9);
    disposableGeos.push(postGeo, topRailGeo, midRailGeo, capGeo);

    const postInst = new THREE.InstancedMesh(postGeo, carvedStoneMat, n);
    const topInst = new THREE.InstancedMesh(topRailGeo, darkCedarMat, n);
    const midInst = new THREE.InstancedMesh(midRailGeo, darkCedarMat, n);
    const capInst = new THREE.InstancedMesh(capGeo, bronzeTrimMat, n);

    for (let i = 0; i < n; i++) {
      const seg = data.canalRailings[i];
      dummy.position.set(seg.x, seg.y, seg.z);
      dummy.rotation.set(0, seg.rotRad, 0);
      dummy.scale.setScalar(1);
      dummy.updateMatrix();
      postInst.setMatrixAt(i, dummy.matrix);
      topInst.setMatrixAt(i, dummy.matrix);
      midInst.setMatrixAt(i, dummy.matrix);
      capInst.setMatrixAt(i, dummy.matrix);
    }
    for (const im of [postInst, topInst, midInst, capInst]) {
      im.instanceMatrix.needsUpdate = true;
      im.computeBoundingSphere();
      im.receiveShadow = true;
      group.add(im);
    }
  }

  // 8. Instanced Carved Basalt Corner Bollards & Bronze-Capped Giboshi Bridge Entry Pillars!
  if (data.bollards.length > 0) {
    const n = data.bollards.length;
    const bodyGeo = new THREE.CylinderGeometry(0.24, 0.30, 1.05, 8);
    bodyGeo.translate(0, 0.525, 0);
    const giboshiGeo = new THREE.SphereGeometry(0.22, 10, 8);
    giboshiGeo.translate(0, 1.15, 0);
    disposableGeos.push(bodyGeo, giboshiGeo);

    const bodyInst = new THREE.InstancedMesh(bodyGeo, carvedStoneMat, n);
    const capInst = new THREE.InstancedMesh(giboshiGeo, bronzeTrimMat, n);

    for (let i = 0; i < n; i++) {
      const bl = data.bollards[i];
      const sc = bl.isBridgePillar ? 1.45 : 0.88;
      dummy.position.set(bl.x, bl.y, bl.z);
      dummy.rotation.set(0, 0, 0);
      dummy.scale.setScalar(sc);
      dummy.updateMatrix();
      bodyInst.setMatrixAt(i, dummy.matrix);
      capInst.setMatrixAt(i, dummy.matrix);
    }
    bodyInst.instanceMatrix.needsUpdate = true;
    capInst.instanceMatrix.needsUpdate = true;
    bodyInst.computeBoundingSphere();
    capInst.computeBoundingSphere();
    bodyInst.receiveShadow = true;
    capInst.receiveShadow = true;
    group.add(bodyInst, capInst);
  }

  // 9. Instanced Framed Stone Street-Side Moss Planter Beds!
  if (data.planters.length > 0) {
    const n = data.planters.length;
    const curbGeo = new THREE.BoxGeometry(4.4, 0.52, 2.2);
    curbGeo.translate(0, 0.26, 0);
    const mossMoundGeo = new THREE.SphereGeometry(1.15, 10, 7);
    mossMoundGeo.scale(1.65, 0.48, 0.72);
    mossMoundGeo.translate(0, 0.54, 0);
    const shrubGeo = new THREE.DodecahedronGeometry(0.68, 1);
    shrubGeo.scale(1.2, 0.88, 0.95);
    shrubGeo.translate(0, 0.96, 0);
    disposableGeos.push(curbGeo, mossMoundGeo, shrubGeo);

    const curbInst = new THREE.InstancedMesh(curbGeo, carvedStoneMat, n);
    const mossInst = new THREE.InstancedMesh(mossMoundGeo, planterMossMat, n);
    const shrubInst = new THREE.InstancedMesh(shrubGeo, planterMossMat, n);

    for (let i = 0; i < n; i++) {
      const pl = data.planters[i];
      dummy.position.set(pl.x, pl.y, pl.z);
      dummy.rotation.set(0, pl.rotRad, 0);
      dummy.scale.setScalar(1);
      dummy.updateMatrix();
      curbInst.setMatrixAt(i, dummy.matrix);
      mossInst.setMatrixAt(i, dummy.matrix);
      shrubInst.setMatrixAt(i, dummy.matrix);
    }
    for (const im of [curbInst, mossInst, shrubInst]) {
      im.instanceMatrix.needsUpdate = true;
      im.computeBoundingSphere();
      im.receiveShadow = true;
      group.add(im);
    }
  }

  return {
    group,
    materials,
    wetStoneMaterials,
    emissiveMaterials,
    stats: {
      ribbonCount: data.ribbons.length,
      intersectionCount: data.intersections.length,
      bridgeApproachCount: data.bridgeApproaches.length,
      plazaCount: data.plazas.length,
      buildingApronCount: data.buildingWalkways.length,
      lanternCount: data.lanterns.length,
      railingCount: data.canalRailings.length,
      bollardCount: data.bollards.length,
      planterCount: data.planters.length,
    },
    dispose() {
      for (const g of disposableGeos) g.dispose();
      for (const m of materials) m.dispose();
      for (const t of disposableTex) t.dispose();
    },
  };
}
