import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { KiriPieceId } from '../naruto/narutoKitSpecs';
import { KiriMaterialPalette } from '../naruto/kiriMaterials';
import { OpenWorldTerrain, sampleTerrainHeight, WorldPlacedAsset } from './openWorldModel';
import {
  distanceToCanonRoadM,
  isInsideAcademyCampus,
  KIRI_ACADEMY_CAMPUS_BOUNDS,
  KIRI_ORTHOGONAL_CANALS,
} from './hiddenMistWorld';

// ============================================================================
// Pure Geometric Roof Profiles & Parkour Network Data Structures
// ============================================================================

export interface KiriRoofProfile {
  /** Local X half-extent (along frontage width) at scale = 1 */
  halfW: number;
  /** Local Z half-extent (along depth) at scale = 1 */
  halfD: number;
  /** World-relative roof eave / deck landing height (m) at scale = 1 */
  eaveY: number;
  /** World-relative ridge / peak height (m) at scale = 1 */
  ridgeY: number;
  /** Safe straight-ridge walkway length (m) at scale = 1 (0 for pointed/pyramidal roofs -> zero overhang!) */
  ridgeWalkLen: number;
}

/**
 * Measured roof-eave & footprint profiles for jumpable Kirigakure buildings
 * (calibrated directly from buildHiddenMistPieces.ts at 1.5x Unity scale).
 */
export const KIRI_PARKOUR_ROOF_PROFILES: Partial<Record<KiriPieceId, KiriRoofProfile>> = {
  kiriHarborMarket: { halfW: 5.4, halfD: 3.05, eaveY: 5.5, ridgeY: 7.45, ridgeWalkLen: 5.8 },
  kiriLowMossHouse: { halfW: 4.25, halfD: 3.15, eaveY: 6.1, ridgeY: 7.95, ridgeWalkLen: 4.6 },
  kiriTeaIzakaya: { halfW: 3.05, halfD: 3.15, eaveY: 6.9, ridgeY: 8.8, ridgeWalkLen: 0 },
  kiriMerchantArcade: { halfW: 5.75, halfD: 3.05, eaveY: 7.6, ridgeY: 9.75, ridgeWalkLen: 6.2 },
  kiriApothecaryShop: { halfW: 2.9, halfD: 3.0, eaveY: 7.6, ridgeY: 9.6, ridgeWalkLen: 0 },
  kiriCourtyardVilla: { halfW: 5.55, halfD: 5.55, eaveY: 7.5, ridgeY: 9.7, ridgeWalkLen: 0 },
  kiriPlumDomeHouse: { halfW: 4.1, halfD: 3.45, eaveY: 8.3, ridgeY: 12.1, ridgeWalkLen: 4.4 },
  kiriScrollBookshop: { halfW: 5.7, halfD: 3.05, eaveY: 8.8, ridgeY: 11.6, ridgeWalkLen: 0 },
  kiriCanalRowhouse: { halfW: 6.1, halfD: 3.1, eaveY: 9.2, ridgeY: 12.4, ridgeWalkLen: 5.0 },
  kiriTerraceDuplex: { halfW: 5.8, halfD: 3.1, eaveY: 9.8, ridgeY: 13.1, ridgeWalkLen: 5.2 },
  kiriHarborGuildhall: { halfW: 5.45, halfD: 5.45, eaveY: 10.6, ridgeY: 14.3, ridgeWalkLen: 0 },
  kiriMistBathhouse: { halfW: 5.5, halfD: 5.1, eaveY: 9.2, ridgeY: 12.2, ridgeWalkLen: 0 },
  kiriAnbuBarracks: { halfW: 5.5, halfD: 4.8, eaveY: 9.4, ridgeY: 12.0, ridgeWalkLen: 0 },
};

export interface ParkourBuildingNode {
  uid: string;
  pieceId: KiriPieceId;
  districtId: string;
  x: number;
  y: number;
  z: number;
  rotRad: number;
  scale: number;
  halfW: number;
  halfD: number;
  roofY: number;
  ridgeY: number;
  ridgeWalkLen: number;
}

export type ParkourLinkKind = 'jumpRamp' | 'catwalkBridge' | 'shinobiRope';

export interface ParkourRoofLink {
  id: string;
  kind: ParkourLinkKind;
  /** True when a tight jumpRamp uses a direct twin-beam interconnecting wooden plank spanning roof-to-roof */
  isDirectPlank?: boolean;
  fromUid: string;
  toUid: string;
  /** World point on takeoff roof eave */
  ax: number;
  ay: number;
  az: number;
  /** World point on landing roof eave */
  bx: number;
  by: number;
  bz: number;
  /** Clear horizontal gap between roof eaves (meters) */
  edgeGapM: number;
  /** Absolute height difference between connected roof decks (meters) */
  heightDeltaM: number;
  /** Yaw angle from A -> B in radians (atan2(dx, dz)) */
  yawRad: number;
  /** Whether overhead pennant & lantern sightline cables drape across this jump */
  hasSightlineBanner: boolean;
}

export interface StreetToRoofClimb {
  id: string;
  buildingUid: string;
  /** Ground base position at street level */
  baseX: number;
  baseY: number;
  baseZ: number;
  /** Roof eave arrival point */
  topX: number;
  topY: number;
  topZ: number;
  /** Outward facing direction from wall toward street (radians) */
  facingRad: number;
  climbHeightM: number;
}

export interface RooftopJunctionDeck {
  id: string;
  buildingUid: string;
  x: number;
  y: number;
  z: number;
  rotRad: number;
  deckLengthM: number;
  deckWidthM: number;
  hasGuideFlag: boolean;
  degree: number;
}

export interface KirigakureRooftopParkourData {
  nodes: ParkourBuildingNode[];
  links: ParkourRoofLink[];
  /** Interconnecting wooden planks & launch springboards (tight eaves <= 5.0m) */
  jumpRamps: ParkourRoofLink[];
  /** Narrow Kirigakure slatted wooden rooftop bridges (4.2m .. 9.6m, gentle slope) */
  catwalkBridges: ParkourRoofLink[];
  /** Taut braided hemp shinobi tightropes & roof-to-roof balance ropes (4.5m .. 13.5m) */
  shinobiRopes: ParkourRoofLink[];
  streetClimbs: StreetToRoofClimb[];
  junctionDecks: RooftopJunctionDeck[];
  longestChainBuildings: number;
  connectedComponentCount: number;
}

export interface KirigakureRooftopParkourMeshes {
  group: THREE.Group;
  materials: THREE.Material[];
  emissiveMaterials: THREE.MeshStandardMaterial[];
  data: KirigakureRooftopParkourData;
  dispose: () => void;
}

/** Compute outward support distance from building center to its oriented roof eave along unit direction (ux, uz) */
function computeOrientedRoofExtent(node: ParkourBuildingNode, ux: number, uz: number): number {
  const cosR = Math.cos(node.rotRad);
  const sinR = Math.sin(node.rotRad);
  // Local +X (right) = (cosR, -sinR), Local +Z (forward) = (sinR, cosR)
  const localX = ux * cosR - uz * sinR;
  const localZ = ux * sinR + uz * cosR;
  // Support distance of rectangle [-halfW, halfW] x [-halfD, halfD] along unit vector (localX, localZ)
  const ax = Math.abs(localX);
  const az = Math.abs(localZ);
  const tX = ax > 1e-4 ? node.halfW / ax : 1e6;
  const tZ = az > 1e-4 ? node.halfD / az : 1e6;
  return Math.min(tX, tZ);
}

/** Reject spans crossing any open Kirigakure canal or deep waterway */
function crossesCanalWater(
  terrain: OpenWorldTerrain,
  ax: number,
  az: number,
  bx: number,
  bz: number,
): boolean {
  // Never bridge across the wide Grand Central Canal (x = 0) or Cross Canals (z = -12, +116)
  if ((ax < -12 && bx > 12) || (bx < -12 && ax > 12)) return true;
  if (
    (az < KIRI_ORTHOGONAL_CANALS.northCrossZ - 10 && bz > KIRI_ORTHOGONAL_CANALS.northCrossZ + 10) ||
    (bz < KIRI_ORTHOGONAL_CANALS.northCrossZ - 10 && az > KIRI_ORTHOGONAL_CANALS.northCrossZ + 10)
  ) {
    return true;
  }
  if (
    (az < KIRI_ORTHOGONAL_CANALS.southCrossZ - 10 && bz > KIRI_ORTHOGONAL_CANALS.southCrossZ + 10) ||
    (bz < KIRI_ORTHOGONAL_CANALS.southCrossZ - 10 && az > KIRI_ORTHOGONAL_CANALS.southCrossZ + 10)
  ) {
    return true;
  }

  for (const t of [0.25, 0.5, 0.75]) {
    const mx = ax + (bx - ax) * t;
    const mz = az + (bz - az) * t;
    if (sampleTerrainHeight(terrain, mx, mz) < 1.1) return true;
  }
  return false;
}

/** Deterministic string hash in [0, 1) */
function hashUnit(seed: string): number {
  let h = 2166136261;
  for (let i = 0; i < seed.length; i++) {
    h = Math.imul(h ^ seed.charCodeAt(i), 16777619);
  }
  return ((h >>> 0) % 10000) / 10000;
}

/**
 * Pure geometric analyzer that discovers Kirigakure's connected rooftop parkour network:
 * jumpable roof-to-roof leaps, angled launch ramps, elevated alley catwalk bridges,
 * stepped street-to-roof climbs, and junction boardwalks.
 */
export function buildKirigakureRooftopParkourData(
  terrain: OpenWorldTerrain,
  worldAssets: WorldPlacedAsset[],
): KirigakureRooftopParkourData {
  // 1. Collect all eligible low/mid-rise parkour buildings outside Citadel & Academy sanctuaries
  const nodes: ParkourBuildingNode[] = [];
  for (const a of worldAssets) {
    const profile = KIRI_PARKOUR_ROOF_PROFILES[a.pieceId as KiriPieceId];
    if (!profile) continue;

    // Exclude Mizukage Citadel Sanctuary & Ninja Academy Campus
    if (a.z < -144 && Math.abs(a.x) < 62) continue;
    if (isInsideAcademyCampus(a.x, a.z, KIRI_ACADEMY_CAMPUS_BOUNDS.bufferM - 4)) continue;

    const sc = a.scale || 1;
    nodes.push({
      uid: a.uid,
      pieceId: a.pieceId as KiriPieceId,
      districtId: a.districtId || 'mist-residential',
      x: a.x,
      y: a.y,
      z: a.z,
      rotRad: ((a.rotDeg || 0) * Math.PI) / 180,
      scale: sc,
      halfW: profile.halfW * sc,
      halfD: profile.halfD * sc,
      roofY: Number((a.y + profile.eaveY * sc).toFixed(2)),
      ridgeY: Number((a.y + profile.ridgeY * sc).toFixed(2)),
      ridgeWalkLen: Number((profile.ridgeWalkLen * sc).toFixed(2)),
    });
  }

  // 2. Discover candidate jumpable neighbor pairs across ALL Kirigakure residential wards
  interface CandidateEdge {
    i: number;
    j: number;
    edgeGapM: number;
    heightDeltaM: number;
    ax: number;
    ay: number;
    az: number;
    bx: number;
    by: number;
    bz: number;
    yawRad: number;
    preferredKind: ParkourLinkKind;
    priority: number;
  }

  const candidates: CandidateEdge[] = [];
  for (let i = 0; i < nodes.length; i++) {
    const na = nodes[i];
    for (let j = i + 1; j < nodes.length; j++) {
      const nb = nodes[j];
      const dx = nb.x - na.x;
      const dz = nb.z - na.z;
      const centerDistSq = dx * dx + dz * dz;
      if (centerDistSq < 36 || centerDistSq > 740) continue; // up to ~27.2m center-to-center for alley tightropes

      const heightDeltaM = Math.abs(nb.roofY - na.roofY);
      if (heightDeltaM > 4.6) continue;

      const centerDist = Math.sqrt(centerDistSq);
      const ux = dx / centerDist;
      const uz = dz / centerDist;

      const extA = computeOrientedRoofExtent(na, ux, uz);
      const extB = computeOrientedRoofExtent(nb, -ux, -uz);
      const edgeGapM = centerDist - extA - extB;

      // Clean navigable gaps: 0.65m .. 13.4m (planks <= 4.9m, narrow bridges 4.4..9.4m, shinobi ropes up to 13.4m)
      if (edgeGapM < 0.65 || edgeGapM > 13.4) continue;

      // Determine best natural Kirigakure parkour connector for this gap & elevation delta:
      // - Tight gaps (<= 4.9m): Interconnecting wooden planks / launch springboards
      // - Mid-alley gaps (4.9m .. 9.4m, gentle slope <= 2.5m): alternate curated narrow bridges & shinobi ropes
      // - Wider side-street gaps (9.4m .. 13.4m) OR steeper vertical drops (2.5m .. 4.6m): Taut shinobi tightropes!
      let preferredKind: ParkourLinkKind;
      if (edgeGapM <= 4.9 && heightDeltaM <= 4.1) {
        preferredKind = 'jumpRamp';
      } else if (edgeGapM <= 9.4 && heightDeltaM <= 2.5) {
        preferredKind =
          hashUnit(`kind:${na.uid}:${nb.uid}`) < 0.64 ? 'catwalkBridge' : 'shinobiRope';
      } else {
        preferredKind = 'shinobiRope';
      }

      // Anchor cleanly near outer roof eaves so planks, bridges & rope bollards stay clear of pitched ridge tiles
      const insetA = Math.min(0.55, extA * 0.16);
      const insetB = Math.min(0.55, extB * 0.16);
      const ax = na.x + ux * Math.max(0.6, extA - insetA);
      const az = na.z + uz * Math.max(0.6, extA - insetA);
      const bx = nb.x - ux * Math.max(0.6, extB - insetB);
      const bz = nb.z - uz * Math.max(0.6, extB - insetB);

      if (crossesCanalWater(terrain, ax, az, bx, bz)) continue;

      // Never intrude into the Ninja Academy Campus
      const midX = (ax + bx) * 0.5;
      const midZ = (az + bz) * 0.5;
      if (isInsideAcademyCampus(midX, midZ, KIRI_ACADEMY_CAMPUS_BOUNDS.bufferM - 6)) continue;

      // Prioritize signature Grand Canal Spine & West/East Residential Parkour Wards
      const inHeroParkourCorridor =
        (Math.abs(midX) >= 18 && Math.abs(midX) <= 68 && midZ >= -60 && midZ <= 212) ||
        (Math.abs(midX) >= 98 && Math.abs(midX) <= 164 && midZ >= 20 && midZ <= 92);
      const priority =
        (inHeroParkourCorridor ? -5.5 : 0) +
        (preferredKind === 'jumpRamp' ? -1.2 : preferredKind === 'catwalkBridge' ? 0 : 1.6) +
        edgeGapM * 0.72 +
        heightDeltaM * 0.75;

      candidates.push({
        i,
        j,
        edgeGapM: Number(edgeGapM.toFixed(2)),
        heightDeltaM: Number(heightDeltaM.toFixed(2)),
        ax: Number(ax.toFixed(2)),
        ay: na.roofY,
        az: Number(az.toFixed(2)),
        bx: Number(bx.toFixed(2)),
        by: nb.roofY,
        bz: Number(bz.toFixed(2)),
        yawRad: Math.atan2(bx - ax, bz - az),
        preferredKind,
        priority,
      });
    }
  }

  candidates.sort((a, b) => a.priority - b.priority);

  // 3. Greedily accept clean non-overlapping rooftop links (max 3 links/building, angular separation >= 42°)
  const nodeLinkAngles: number[][] = nodes.map(() => []);
  const adjacency: number[][] = nodes.map(() => []);
  const links: ParkourRoofLink[] = [];
  const jumpRamps: ParkourRoofLink[] = [];
  const catwalkBridges: ParkourRoofLink[] = [];
  const shinobiRopes: ParkourRoofLink[] = [];

  const angleDiffRad = (a: number, b: number): number => {
    let d = Math.abs(a - b) % (Math.PI * 2);
    if (d > Math.PI) d = Math.PI * 2 - d;
    return d;
  };

  for (const c of candidates) {
    if (nodeLinkAngles[c.i].length >= 3 || nodeLinkAngles[c.j].length >= 3) continue;
    const yawAB = c.yawRad;
    const yawBA = Math.atan2(c.ax - c.bx, c.az - c.bz);

    const tooCloseA = nodeLinkAngles[c.i].some((ang) => angleDiffRad(ang, yawAB) < 0.74);
    const tooCloseB = nodeLinkAngles[c.j].some((ang) => angleDiffRad(ang, yawBA) < 0.74);
    if (tooCloseA || tooCloseB) continue;

    let kind = c.preferredKind;
    if (kind === 'catwalkBridge' && catwalkBridges.length >= 78) {
      kind = 'shinobiRope';
    }
    if (kind === 'shinobiRope' && shinobiRopes.length >= 96) continue;
    if (kind === 'jumpRamp' && jumpRamps.length >= 180) continue;

    nodeLinkAngles[c.i].push(yawAB);
    nodeLinkAngles[c.j].push(yawBA);
    adjacency[c.i].push(c.j);
    adjacency[c.j].push(c.i);

    const na = nodes[c.i];
    const nb = nodes[c.j];
    const midX = (c.ax + c.bx) * 0.5;
    const midZ = (c.az + c.bz) * 0.5;
    const inHero =
      (Math.abs(midX) >= 18 && Math.abs(midX) <= 68 && midZ >= -60 && midZ <= 212) ||
      (Math.abs(midX) >= 98 && Math.abs(midX) <= 164 && midZ >= 20 && midZ <= 92);
    const isDirectPlank =
      kind === 'jumpRamp' && c.edgeGapM <= 3.55 && c.heightDeltaM <= 2.15;
    const hasSightlineBanner =
      kind === 'jumpRamp'
        ? inHero || hashUnit(`${na.uid}:${nb.uid}`) < 0.42
        : kind === 'catwalkBridge'
          ? inHero && hashUnit(`${nb.uid}:${na.uid}`) < 0.55
          : inHero || hashUnit(`rope:${na.uid}:${nb.uid}`) < 0.55;

    const link: ParkourRoofLink = {
      id: `pk_link_${links.length + 1}`,
      kind,
      isDirectPlank,
      fromUid: na.uid,
      toUid: nb.uid,
      ax: c.ax,
      ay: c.ay,
      az: c.az,
      bx: c.bx,
      by: c.by,
      bz: c.bz,
      edgeGapM: c.edgeGapM,
      heightDeltaM: c.heightDeltaM,
      yawRad: yawAB,
      hasSightlineBanner,
    };
    links.push(link);
    if (kind === 'jumpRamp') jumpRamps.push(link);
    else if (kind === 'catwalkBridge') catwalkBridges.push(link);
    else shinobiRopes.push(link);
  }

  // 4. Connected components & longest unbroken rooftop parkour chain
  const visited = new Uint8Array(nodes.length);
  let longestChainBuildings = 0;
  let connectedComponentCount = 0;
  for (let i = 0; i < nodes.length; i++) {
    if (visited[i] || adjacency[i].length === 0) continue;
    connectedComponentCount += 1;
    const queue = [i];
    visited[i] = 1;
    let size = 0;
    while (queue.length > 0) {
      const curr = queue.shift()!;
      size += 1;
      for (const nxt of adjacency[curr]) {
        if (!visited[nxt]) {
          visited[nxt] = 1;
          queue.push(nxt);
        }
      }
    }
    if (size > longestChainBuildings) longestChainBuildings = size;
  }

  // 5. Flush, Zero-Overhang Rooftop Ridge Runners & Wind-Pennant Guide Poles
  //    ONLY placed on buildings with a genuine straight roof ridge (ridgeWalkLen > 0)!
  const junctionDecks: RooftopJunctionDeck[] = [];
  for (let i = 0; i < nodes.length; i++) {
    const deg = adjacency[i].length;
    if (deg < 2) continue;
    const n = nodes[i];
    if (n.ridgeWalkLen <= 0.5) continue;
    const inHero =
      (Math.abs(n.x) >= 18 && Math.abs(n.x) <= 68 && n.z >= -60 && n.z <= 212) ||
      (Math.abs(n.x) >= 98 && Math.abs(n.x) <= 164 && n.z >= 20 && n.z <= 92);
    const deckLengthM = Number(Math.min(n.ridgeWalkLen, 5.8).toFixed(2));
    const deckWidthM = 0.86;
    const deckY = n.ridgeY - 0.08;
    junctionDecks.push({
      id: `pk_deck_${junctionDecks.length + 1}`,
      buildingUid: n.uid,
      x: n.x,
      y: Number(deckY.toFixed(2)),
      z: n.z,
      rotRad: n.rotRad,
      deckLengthM,
      deckWidthM,
      hasGuideFlag: deg >= 3 || (inHero && hashUnit(n.uid) < 0.55) || hashUnit(n.uid) < 0.22,
      degree: deg,
    });
  }

  // 6. Stepped Street-to-Roof Access Climbs (crates -> shop awning -> roof ladder)
  //    Placed on well-spaced connected parkour buildings facing dry street pavement!
  const streetClimbs: StreetToRoofClimb[] = [];
  const climbCandidates = nodes
    .map((n, idx) => ({ n, deg: adjacency[idx].length }))
    .filter((item) => item.deg >= 1 && item.n.roofY - item.n.y <= 10.6)
    .sort((a, b) => {
      const heroA = Math.abs(a.n.x) <= 65 && a.n.z >= 10 && a.n.z <= 210 ? 0 : 1;
      const heroB = Math.abs(b.n.x) <= 65 && b.n.z >= 10 && b.n.z <= 210 ? 0 : 1;
      if (heroA !== heroB) return heroA - heroB;
      return b.deg - a.deg;
    });

  for (const { n } of climbCandidates) {
    if (streetClimbs.length >= 28) break;
    // Keep well-spaced street access entries (~24m min spacing, tighter 17m in Hero Parkour Ward)
    const inHero = Math.abs(n.x) <= 65 && n.z >= 10 && n.z <= 210;
    const minSpace = inHero ? 16.5 : 26.0;
    if (streetClimbs.some((sc) => Math.hypot(sc.baseX - n.x, sc.baseZ - n.z) < minSpace)) {
      continue;
    }

    // Try front (+Z local) and side (+X/-X local) facades for a dry, unobstructed street landing
    const candidateDirs = [
      { rad: n.rotRad, ext: n.halfD }, // front facade
      { rad: n.rotRad + Math.PI * 0.5, ext: n.halfW }, // right gable
      { rad: n.rotRad - Math.PI * 0.5, ext: n.halfW }, // left gable
    ];

    for (const dir of candidateDirs) {
      const fx = Math.sin(dir.rad);
      const fz = Math.cos(dir.rad);
      const wallX = n.x + fx * (dir.ext + 0.15);
      const wallZ = n.z + fz * (dir.ext + 0.15);
      const baseX = n.x + fx * (dir.ext + 1.85);
      const baseZ = n.z + fz * (dir.ext + 1.85);

      const baseY = sampleTerrainHeight(terrain, baseX, baseZ);
      if (baseY < 1.35 || Math.abs(baseY - n.y) > 1.2) continue;
      if (distanceToCanonRoadM(baseX, baseZ) < 2.9) continue;
      if (isInsideAcademyCampus(baseX, baseZ, KIRI_ACADEMY_CAMPUS_BOUNDS.bufferM - 4)) continue;

      const climbHeightM = n.roofY - baseY;
      if (climbHeightM < 4.5 || climbHeightM > 11.2) continue;

      streetClimbs.push({
        id: `pk_climb_${streetClimbs.length + 1}`,
        buildingUid: n.uid,
        baseX: Number(baseX.toFixed(2)),
        baseY: Number(baseY.toFixed(2)),
        baseZ: Number(baseZ.toFixed(2)),
        topX: Number(wallX.toFixed(2)),
        topY: n.roofY,
        topZ: Number(wallZ.toFixed(2)),
        facingRad: dir.rad,
        climbHeightM: Number(climbHeightM.toFixed(2)),
      });
      break;
    }
  }

  return {
    nodes,
    links,
    jumpRamps,
    catwalkBridges,
    shinobiRopes,
    streetClimbs,
    junctionDecks,
    longestChainBuildings,
    connectedComponentCount,
  };
}

// ============================================================================
// Batched 3D Geometry Builder (Zero Floating Geometry, Minimal Draw Calls!)
// ============================================================================

type BucketKey =
  | 'cedarPlank'
  | 'darkTimber'
  | 'ironRope'
  | 'indigoCloth'
  | 'mistCream'
  | 'terracottaTrim'
  | 'lanternGlow';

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

/**
 * Builds the entire Kirigakure Rooftop Parkour architectural layer in ~7 merged draw calls:
 * - Grounded weathered-cedar launch ramps & landing decks with knee-braced roof posts
 * - Elevated Kirigakure rooftop timber catwalk bridges with twin stringers & rope handrails
 * - Overhead hemp sightline cables draped with Kirigakure indigo/cream pennants & glowing lanterns
 * - Stepped street-to-roof access climbs (crates -> timber awning ledge -> angled roof ladder)
 * - Rooftop ridge running boardwalks & bamboo wind-pennant junction poles
 */
export function buildKirigakureRooftopParkourMeshes(
  terrain: OpenWorldTerrain,
  worldAssets: WorldPlacedAsset[],
  _palette: KiriMaterialPalette,
  maxAnisotropy = 8,
): KirigakureRooftopParkourMeshes {
  const data = buildKirigakureRooftopParkourData(terrain, worldAssets);
  const group = new THREE.Group();
  group.name = 'Kirigakure_RooftopParkour_Network';

  const buckets: Record<BucketKey, THREE.BufferGeometry[]> = {
    cedarPlank: [],
    darkTimber: [],
    ironRope: [],
    indigoCloth: [],
    mistCream: [],
    terracottaTrim: [],
    lanternGlow: [],
  };

  const _m = new THREE.Matrix4();
  const _pos = new THREE.Vector3();
  const _quat = new THREE.Quaternion();
  const _scale = new THREE.Vector3(1, 1, 1);
  const _euler = new THREE.Euler();
  const _up = new THREE.Vector3(0, 1, 0);
  const _vA = new THREE.Vector3();
  const _vB = new THREE.Vector3();
  const _dir = new THREE.Vector3();

  const pushBox = (
    bucket: BucketKey,
    w: number,
    h: number,
    d: number,
    x: number,
    y: number,
    z: number,
    rotY = 0,
    rotX = 0,
    rotZ = 0,
  ) => {
    const g = new THREE.BoxGeometry(w, h, d);
    _euler.set(rotX, rotY, rotZ, 'YXZ');
    _quat.setFromEuler(_euler);
    _pos.set(x, y, z);
    _m.compose(_pos, _quat, _scale);
    g.applyMatrix4(_m);
    buckets[bucket].push(normalizeForMerge(g));
    g.dispose();
  };

  const pushSegment = (
    bucket: BucketKey,
    ax: number,
    ay: number,
    az: number,
    bx: number,
    by: number,
    bz: number,
    width: number,
    thickness: number,
  ) => {
    _vA.set(ax, ay, az);
    _vB.set(bx, by, bz);
    _dir.subVectors(_vB, _vA);
    const len = _dir.length();
    if (len < 0.05) return;

    const g = new THREE.BoxGeometry(width, thickness, len);
    const midX = (ax + bx) * 0.5;
    const midY = (ay + by) * 0.5;
    const midZ = (az + bz) * 0.5;
    const lookMat = new THREE.Matrix4().lookAt(_vA, _vB, _up);
    _quat.setFromRotationMatrix(lookMat);
    _pos.set(midX, midY, midZ);
    _m.compose(_pos, _quat, _scale);
    g.applyMatrix4(_m);
    buckets[bucket].push(normalizeForMerge(g));
    g.dispose();
  };

  const pushCylinder = (
    bucket: BucketKey,
    rTop: number,
    rBot: number,
    h: number,
    x: number,
    y: number,
    z: number,
    segs = 6,
  ) => {
    const g = new THREE.CylinderGeometry(rTop, rBot, h, segs);
    g.translate(x, y, z);
    buckets[bucket].push(normalizeForMerge(g));
    g.dispose();
  };

  // Helper: adds a glowing hanging Kirigakure paper guide lantern (cap + warm globe + dark bottom ring)
  const addGuideLantern = (x: number, y: number, z: number) => {
    pushCylinder('darkTimber', 0.24, 0.28, 0.08, x, y + 0.28, z, 6);
    pushCylinder('lanternGlow', 0.21, 0.21, 0.44, x, y, z, 6);
    pushCylinder('darkTimber', 0.22, 0.18, 0.07, x, y - 0.25, z, 6);
  };

  // Helper: adds overhead sightline rope strung with fluttering Kirigakure indigo/cream/gold pennants & lantern
  const addSightlineCable = (
    ax: number,
    ay: number,
    az: number,
    bx: number,
    by: number,
    bz: number,
    yawRad: number,
  ) => {
    const postH = 2.6;
    const postBaseDrop = 1.4;
    // End bamboo stanchion posts anchored solidly into both roof eaves
    pushCylinder('darkTimber', 0.07, 0.09, postH + postBaseDrop, ax, ay + (postH - postBaseDrop) * 0.5, az, 6);
    pushCylinder('darkTimber', 0.07, 0.09, postH + postBaseDrop, bx, by + (postH - postBaseDrop) * 0.5, bz, 6);

    const topAy = ay + postH - 0.15;
    const topBy = by + postH - 0.15;
    const span = Math.hypot(bx - ax, bz - az);
    const sag = Math.min(0.85, span * 0.09);

    const segCount = 5;
    let prevX = ax;
    let prevY = topAy;
    let prevZ = az;
    for (let s = 1; s <= segCount; s++) {
      const t = s / segCount;
      const nx = ax + (bx - ax) * t;
      const ny = topAy + (topBy - topAy) * t - Math.sin(t * Math.PI) * sag;
      const nz = az + (bz - az) * t;
      pushSegment('ironRope', prevX, prevY, prevZ, nx, ny, nz, 0.055, 0.055);

      // Alternating Kirigakure triangular/swallowtail cloth pennants along the cable
      if (s < segCount) {
        const clothBucket: BucketKey =
          s % 3 === 0 ? 'mistCream' : s % 2 === 0 ? 'terracottaTrim' : 'indigoCloth';
        pushBox(clothBucket, 0.04, 0.56, 0.42, nx, ny - 0.3, nz, yawRad, 0, 0.12);
      }
      prevX = nx;
      prevY = ny;
      prevZ = nz;
    }

    // Center glowing paper guide lantern marking the leap sightline at dusk!
    const midX = (ax + bx) * 0.5;
    const midY = (topAy + topBy) * 0.5 - sag - 0.42;
    const midZ = (az + bz) * 0.5;
    addGuideLantern(midX, midY, midZ);
  };

  // =========================================================================
  // 1. DIRECT JUMP RAMPS & LANDING DECKS (Tight Roof-to-Roof Gaps <= 4.75m)
  // =========================================================================
  // 1. INTERCONNECTING WOODEN PLANKS & LAUNCH SPRINGBOARDS (Tight Eaves <= 4.9m)
  // =========================================================================
  for (const link of data.jumpRamps) {
    const fx = Math.sin(link.yawRad);
    const fz = Math.cos(link.yawRad);
    const rx = Math.cos(link.yawRad);
    const rz = -Math.sin(link.yawRad);

    if (link.isDirectPlank) {
      // Twin-beam interconnecting cedar running planks spanning directly eave-to-eave clear of pitched tiles!
      const ay = link.ay + 0.74;
      const by = link.by + 0.74;
      for (const side of [-0.26, 0.26]) {
        pushSegment(
          'cedarPlank',
          link.ax + rx * side,
          ay,
          link.az + rz * side,
          link.bx + rx * side,
          by,
          link.bz + rz * side,
          0.42,
          0.11,
        );
      }
      // Cross-cleat lashings & subtle terracotta grip bands along the interconnecting planks
      const spanLen = Math.hypot(link.bx - link.ax, link.bz - link.az);
      const cleatSteps = Math.max(2, Math.round(spanLen / 1.25));
      for (let c = 1; c < cleatSteps; c++) {
        const t = c / cleatSteps;
        const cx = link.ax + (link.bx - link.ax) * t;
        const cy = ay + (by - ay) * t;
        const cz = link.az + (link.bz - link.az) * t;
        pushBox('darkTimber', 0.96, 0.08, 0.16, cx, cy - 0.08, cz, link.yawRad);
      }
      // End roof-saddle cleats seated cleanly onto both eaves (deep bracket legs down into roof fascia)
      for (const end of [
        { x: link.ax, y: ay, z: link.az },
        { x: link.bx, y: by, z: link.bz },
      ]) {
        pushBox('terracottaTrim', 1.0, 0.12, 0.22, end.x, end.y + 0.02, end.z, link.yawRad);
        pushBox('darkTimber', 0.94, 1.18, 0.24, end.x, end.y - 0.62, end.z, link.yawRad);
      }
    } else {
      // Stepped cedar launch plank / jump springboard pointing across the gap toward opposite landing pad
      const flip = link.ay > link.by + 0.6;
      const takeoffX = flip ? link.bx : link.ax;
      const takeoffY = (flip ? link.by : link.ay) + 0.38;
      const takeoffZ = flip ? link.bz : link.az;
      const landX = flip ? link.ax : link.bx;
      const landY = (flip ? link.ay : link.by) + 0.28;
      const landZ = flip ? link.az : link.bz;
      const dirSign = flip ? -1 : 1;
      const launchYaw = flip ? link.yawRad + Math.PI : link.yawRad;

      const rampTailX = takeoffX - fx * dirSign * 1.55;
      const rampTailZ = takeoffZ - fz * dirSign * 1.55;
      const rampTipX = takeoffX + fx * dirSign * 0.72;
      const rampTipZ = takeoffZ + fz * dirSign * 0.72;
      const rampTailY = takeoffY - 0.08;
      const rampTipY = takeoffY + 0.56;

      pushSegment('cedarPlank', rampTailX, rampTailY, rampTailZ, rampTipX, rampTipY, rampTipZ, 1.44, 0.13);
      pushBox('terracottaTrim', 1.48, 0.15, 0.24, rampTipX, rampTipY + 0.02, rampTipZ, launchYaw, -0.26, 0);
      for (const side of [-0.55, 0.55]) {
        pushSegment(
          'darkTimber',
          rampTailX + rx * side,
          rampTailY - 0.72,
          rampTailZ + rz * side,
          rampTipX - fx * dirSign * 0.2 + rx * side,
          rampTipY - 0.1,
          rampTipZ - fz * dirSign * 0.2 + rz * side,
          0.14,
          0.14,
        );
        pushBox('darkTimber', 0.16, 1.1, 0.16, rampTailX + rx * side, rampTailY - 0.54, rampTailZ + rz * side, launchYaw);
      }

      const padX = landX - fx * dirSign * 0.55;
      const padZ = landZ - fz * dirSign * 0.55;
      pushBox('cedarPlank', 1.64, 0.14, 1.58, padX, landY, padZ, launchYaw);
      pushBox('darkTimber', 1.68, 0.15, 0.18, padX + fx * dirSign * 0.66, landY - 0.12, padZ + fz * dirSign * 0.66, launchYaw);
      for (const side of [-0.62, 0.62]) {
        pushBox(
          'darkTimber',
          0.16,
          1.05,
          0.16,
          padX + rx * side,
          landY - 0.52,
          padZ + rz * side,
          launchYaw,
        );
      }
    }

    if (link.hasSightlineBanner) {
      addSightlineCable(
        link.ax,
        link.ay + 0.25,
        link.az,
        link.bx,
        link.by + 0.25,
        link.bz,
        link.yawRad,
      );
    }
  }

  // =========================================================================
  // 2. NARROW KIRIGAKURE ROOFTOP BRIDGES (Alley Gaps 4.4m .. 9.4m, Gentle Slope)
  // =========================================================================
  for (const bridge of data.catwalkBridges) {
    const fx = Math.sin(bridge.yawRad);
    const fz = Math.cos(bridge.yawRad);
    const rx = Math.cos(bridge.yawRad);
    const rz = -Math.sin(bridge.yawRad);
    const deckW = 1.18;
    const ay = bridge.ay + 0.72;
    const by = bridge.by + 0.72;

    // Twin heavy dark-timber longitudinal stringer beams spanning roof-to-roof
    for (const side of [-0.44, 0.44]) {
      pushSegment(
        'darkTimber',
        bridge.ax + rx * side,
        ay - 0.16,
        bridge.az + rz * side,
        bridge.bx + rx * side,
        by - 0.16,
        bridge.bz + rz * side,
        0.16,
        0.22,
      );
    }

    // Sleek narrow cedar deck + individual slatted cross-planks for crisp shinobi footbridge texture
    pushSegment('cedarPlank', bridge.ax, ay, bridge.az, bridge.bx, by, bridge.bz, deckW, 0.11);
    const spanLen = Math.hypot(bridge.bx - bridge.ax, bridge.bz - bridge.az);
    const slatCount = Math.max(4, Math.round(spanLen / 0.62));
    for (let s = 1; s < slatCount; s++) {
      const t = s / slatCount;
      const sx = bridge.ax + (bridge.bx - bridge.ax) * t;
      const sy = ay + (by - ay) * t;
      const sz = bridge.az + (bridge.bz - bridge.az) * t;
      pushBox('cedarPlank', deckW + 0.08, 0.06, 0.26, sx, sy + 0.06, sz, bridge.yawRad);
    }

    // Traditional Japanese angled diagonal knee-braces angling INWARD from bridge underside into BOTH building eaves!
    for (const end of [
      { x: bridge.ax, y: ay, z: bridge.az, inwardSign: -1 },
      { x: bridge.bx, y: by, z: bridge.bz, inwardSign: 1 },
    ]) {
      pushBox('darkTimber', deckW + 0.18, 0.2, 0.26, end.x, end.y - 0.22, end.z, bridge.yawRad);
      for (const side of [-0.46, 0.46]) {
        pushBox(
          'darkTimber',
          0.16,
          1.1,
          0.16,
          end.x + fx * end.inwardSign * 0.25 + rx * side,
          end.y - 0.6,
          end.z + fz * end.inwardSign * 0.25 + rz * side,
          bridge.yawRad,
        );
        pushSegment(
          'darkTimber',
          end.x + fx * end.inwardSign * 0.2 + rx * side,
          end.y - 1.48,
          end.z + fz * end.inwardSign * 0.2 + rz * side,
          end.x - fx * end.inwardSign * 1.4 + rx * side,
          end.y - 0.2,
          end.z - fz * end.inwardSign * 1.4 + rz * side,
          0.14,
          0.14,
        );
      }
    }

    // Slim shinobi handrail stanchions & dual taut hemp rope handrails
    const postSteps = Math.max(2, Math.round(spanLen / 2.5));
    for (const side of [-0.56, 0.56]) {
      for (let p = 0; p <= postSteps; p++) {
        const t = p / postSteps;
        const px = bridge.ax + (bridge.bx - bridge.ax) * t + rx * side;
        const py = ay + (by - ay) * t;
        const pz = bridge.az + (bridge.bz - bridge.az) * t + rz * side;
        pushBox('darkTimber', 0.09, 0.96, 0.09, px, py + 0.48, pz, bridge.yawRad);
      }
      pushSegment(
        'ironRope',
        bridge.ax + rx * side,
        ay + 0.88,
        bridge.az + rz * side,
        bridge.bx + rx * side,
        by + 0.88,
        bridge.bz + rz * side,
        0.055,
        0.055,
      );
      pushSegment(
        'ironRope',
        bridge.ax + rx * side,
        ay + 0.46,
        bridge.az + rz * side,
        bridge.bx + rx * side,
        by + 0.46,
        bridge.bz + rz * side,
        0.04,
        0.04,
      );
    }

    // Center arched bamboo lamp bracket + warm dusk guide lantern on every narrow bridge
    const midX = (bridge.ax + bridge.bx) * 0.5;
    const midY = (ay + by) * 0.5;
    const midZ = (bridge.az + bridge.bz) * 0.5;
    pushCylinder('darkTimber', 0.055, 0.065, 2.2, midX + rx * 0.62, midY + 1.1, midZ + rz * 0.62, 6);
    pushBox('darkTimber', 0.72, 0.07, 0.07, midX + rx * 0.32, midY + 2.15, midZ + rz * 0.32, bridge.yawRad);
    addGuideLantern(midX + rx * 0.08, midY + 1.8, midZ + rz * 0.08);

    if (bridge.hasSightlineBanner) {
      pushBox('indigoCloth', 0.05, 0.88, 0.48, midX - rx * 0.64, midY - 0.52, midZ - rz * 0.64, bridge.yawRad);
      pushBox('mistCream', 0.06, 0.2, 0.48, midX - rx * 0.64, midY - 0.8, midZ - rz * 0.64, bridge.yawRad);
    }
  }

  // =========================================================================
  // 2B. TAUT SHINOBI ROOFTOP TIGHTROPES & BALANCE CABLES (Alleys & Side-Lanes)
  // =========================================================================
  for (const rope of data.shinobiRopes) {
    const fx = Math.sin(rope.yawRad);
    const fz = Math.cos(rope.yawRad);
    const ay = rope.ay + 1.18;
    const by = rope.by + 1.18;

    // Twin iron-banded timber rooftop anchor bollards seated solidly into BOTH roofs!
    for (const end of [
      { x: rope.ax, y: rope.ay, z: rope.az, backSign: -1 },
      { x: rope.bx, y: rope.by, z: rope.bz, backSign: 1 },
    ]) {
      pushCylinder('darkTimber', 0.13, 0.16, 2.35, end.x, end.y + 0.18, end.z, 7);
      pushCylinder('terracottaTrim', 0.155, 0.155, 0.16, end.x, end.y + 1.14, end.z, 7);
      // Angled timber back-stay strut bracing bollard against tightrope tension
      pushSegment(
        'darkTimber',
        end.x + fx * end.backSign * 0.95,
        end.y - 0.15,
        end.z + fz * end.backSign * 0.95,
        end.x,
        end.y + 1.02,
        end.z,
        0.11,
        0.11,
      );
    }

    // Thick primary braided shinobi balance rope (slight crisp catenary sag <= 0.34m) + lower guy-cord
    const span = Math.hypot(rope.bx - rope.ax, rope.bz - rope.az);
    const sag = Math.min(0.34, span * 0.032);
    const segs = 6;
    let px = rope.ax;
    let py = ay;
    let pz = rope.az;
    for (let s = 1; s <= segs; s++) {
      const t = s / segs;
      const nx = rope.ax + (rope.bx - rope.ax) * t;
      const ny = ay + (by - ay) * t - Math.sin(t * Math.PI) * sag;
      const nz = rope.az + (rope.bz - rope.az) * t;
      pushSegment('ironRope', px, py, pz, nx, ny, nz, 0.105, 0.105);
      // Secondary lighter stabilizer cord 0.42m below the main balance rope
      pushSegment('ironRope', px, py - 0.42, pz, nx, ny - 0.42, nz, 0.04, 0.04);

      // Wrapped grip knot + fluttering Kirigakure cloth sightline ribbon markers along the rope
      if (s < segs) {
        pushBox('terracottaTrim', 0.14, 0.14, 0.16, nx, ny, nz, rope.yawRad);
        if (rope.hasSightlineBanner && s % 2 === 1) {
          const tagBucket: BucketKey = s === 3 ? 'mistCream' : 'indigoCloth';
          pushBox(tagBucket, 0.04, 0.48, 0.28, nx, ny - 0.28, nz, rope.yawRad, 0, 0.14);
        }
      }
      px = nx;
      py = ny;
      pz = nz;
    }

    // Warm paper guide lantern suspended near takeoff anchor bollard so ropes glow clearly at dusk
    addGuideLantern(rope.ax + fx * 0.45, ay - 0.36, rope.az + fz * 0.45);
  }

  // =========================================================================
  // 3. STEPPED STREET-TO-ROOF ACCESS CLIMBS (Crates -> Awning -> Roof Ladder)
  // =========================================================================
  for (const climb of data.streetClimbs) {
    const fx = Math.sin(climb.facingRad);
    const fz = Math.cos(climb.facingRad);
    const rx = Math.cos(climb.facingRad);
    const rz = -Math.sin(climb.facingRad);

    // Step 1: Stacked wooden Kirigakure supply crates resting solidly on street pavement
    const crate1X = climb.baseX - rx * 0.45;
    const crate1Z = climb.baseZ - rz * 0.45;
    pushBox('cedarPlank', 1.15, 1.05, 1.05, crate1X, climb.baseY + 0.52, crate1Z, climb.facingRad);
    pushBox('darkTimber', 1.2, 0.12, 1.1, crate1X, climb.baseY + 1.05, crate1Z, climb.facingRad);

    const crate2X = climb.baseX + rx * 0.42 - fx * 0.22;
    const crate2Z = climb.baseZ + rz * 0.42 - fz * 0.22;
    pushBox('cedarPlank', 1.05, 1.85, 1.0, crate2X, climb.baseY + 0.92, crate2Z, climb.facingRad);
    pushBox('terracottaTrim', 1.1, 0.12, 1.04, crate2X, climb.baseY + 1.86, crate2Z, climb.facingRad);

    // Step 2: Intermediate cantilevered wooden balcony/awning landing shelf (~3.6m up)
    const shelfY = Math.min(climb.topY - 2.3, climb.baseY + 3.65);
    const shelfX = climb.topX + fx * 0.85;
    const shelfZ = climb.topZ + fz * 0.85;
    pushBox('cedarPlank', 2.45, 0.16, 1.55, shelfX, shelfY, shelfZ, climb.facingRad);
    // Diagonal wall knee-braces anchoring the shelf solidly back into the building facade
    for (const side of [-0.95, 0.95]) {
      pushSegment(
        'darkTimber',
        climb.topX + rx * side,
        shelfY - 1.15,
        climb.topZ + rz * side,
        shelfX + fx * 0.55 + rx * side,
        shelfY - 0.08,
        shelfZ + fz * 0.55 + rz * side,
        0.14,
        0.14,
      );
    }

    // Step 3: Slanted shinobi timber roof-ladder from intermediate shelf straight up to roof eave!
    const ladBotX = shelfX + fx * 0.42;
    const ladBotY = shelfY + 0.06;
    const ladBotZ = shelfZ + fz * 0.42;
    const ladTopX = climb.topX - fx * 0.25;
    const ladTopY = climb.topY + 0.65;
    const ladTopZ = climb.topZ - fz * 0.25;

    for (const railSide of [-0.34, 0.34]) {
      pushSegment(
        'darkTimber',
        ladBotX + rx * railSide,
        ladBotY,
        ladBotZ + rz * railSide,
        ladTopX + rx * railSide,
        ladTopY,
        ladTopZ + rz * railSide,
        0.11,
        0.11,
      );
    }
    const ladLen = Math.hypot(ladTopX - ladBotX, ladTopY - ladBotY, ladTopZ - ladBotZ);
    const rungCount = Math.max(4, Math.round(ladLen / 0.48));
    for (let r = 1; r < rungCount; r++) {
      const t = r / rungCount;
      const gx = ladBotX + (ladTopX - ladBotX) * t;
      const gy = ladBotY + (ladTopY - ladBotY) * t;
      const gz = ladBotZ + (ladTopZ - ladBotZ) * t;
      pushBox('cedarPlank', 0.68, 0.07, 0.09, gx, gy, gz, climb.facingRad);
    }

    // Small indigo entrance streamer banner beside the ladder top so players spot street-to-roof entries!
    pushCylinder('darkTimber', 0.05, 0.06, 1.7, ladTopX + rx * 0.72, climb.topY + 0.75, ladTopZ + rz * 0.72, 6);
    pushBox(
      'indigoCloth',
      0.04,
      0.78,
      0.38,
      ladTopX + rx * 0.72 + fx * 0.2,
      climb.topY + 1.12,
      ladTopZ + rz * 0.72 + fz * 0.2,
      climb.facingRad,
    );
  }

  // =========================================================================
  // 4. ROOFTOP RIDGE RUNNING BOARDWALKS & JUNCTION WIND-PENNANT POLES
  // =========================================================================
  for (const deck of data.junctionDecks) {
    const rx = Math.cos(deck.rotRad);
    const rz = -Math.sin(deck.rotRad);

    // Sleek weathered-cedar ridge-crest boardwalk resting cleanly on roof saddle cleats
    pushBox('cedarPlank', deck.deckLengthM, 0.12, deck.deckWidthM, deck.x, deck.y, deck.z, deck.rotRad);
    pushBox('terracottaTrim', deck.deckLengthM + 0.04, 0.08, 0.14, deck.x, deck.y + 0.04, deck.z, deck.rotRad);
    for (const lx of [-deck.deckLengthM * 0.35, 0, deck.deckLengthM * 0.35]) {
      pushBox(
        'darkTimber',
        0.16,
        0.65,
        deck.deckWidthM - 0.12,
        deck.x + rx * lx,
        deck.y - 0.34,
        deck.z + rz * lx,
        deck.rotRad,
      );
    }

    // Tall bamboo Kirigakure Wind-Pennant Guide Pole at major rooftop junctions
    if (deck.hasGuideFlag) {
      const poleX = deck.x + rx * (deck.deckLengthM * 0.42);
      const poleZ = deck.z + rz * (deck.deckLengthM * 0.42);
      const poleH = 3.8;
      pushCylinder('darkTimber', 0.065, 0.09, poleH + 1.2, poleX, deck.y + (poleH - 1.2) * 0.5, poleZ, 6);
      // Crossbar & vertical Kirigakure indigo-and-white nobori flag
      pushBox('darkTimber', 0.92, 0.07, 0.07, poleX + rx * 0.42, deck.y + poleH - 0.18, poleZ + rz * 0.42, deck.rotRad);
      pushBox('indigoCloth', 0.78, 1.55, 0.05, poleX + rx * 0.44, deck.y + poleH - 1.0, poleZ + rz * 0.44, deck.rotRad);
      pushBox('mistCream', 0.78, 0.26, 0.06, poleX + rx * 0.44, deck.y + poleH - 1.52, poleZ + rz * 0.44, deck.rotRad);
      if (deck.degree >= 3) {
        addGuideLantern(poleX - rx * 0.25, deck.y + poleH - 0.75, poleZ - rz * 0.25);
      }
    }
  }

  // =========================================================================
  // 5. MERGE BY MATERIAL INTO LEAN HIGH-CRAFT MESHES
  // =========================================================================
  const materials: THREE.Material[] = [];
  const emissiveMaterials: THREE.MeshStandardMaterial[] = [];
  const geometries: THREE.BufferGeometry[] = [];

  const cedarMat = new THREE.MeshStandardMaterial({
    color: 0x8b6e52,
    roughness: 0.84,
    metalness: 0.04,
  });
  const darkTimberMat = new THREE.MeshStandardMaterial({
    color: 0x3b3532,
    roughness: 0.88,
    metalness: 0.08,
  });
  const ironRopeMat = new THREE.MeshStandardMaterial({
    color: 0x2a2f36,
    roughness: 0.72,
    metalness: 0.35,
  });
  const indigoClothMat = new THREE.MeshStandardMaterial({
    color: 0x294c7a,
    roughness: 0.86,
    metalness: 0.02,
    side: THREE.DoubleSide,
  });
  const mistCreamMat = new THREE.MeshStandardMaterial({
    color: 0xd9dee3,
    roughness: 0.85,
    metalness: 0.02,
    side: THREE.DoubleSide,
  });
  const terracottaTrimMat = new THREE.MeshStandardMaterial({
    color: 0x9c4e38,
    roughness: 0.8,
    metalness: 0.04,
  });
  const lanternGlowMat = new THREE.MeshStandardMaterial({
    color: 0xffefc9,
    emissive: new THREE.Color(0xffa43b),
    emissiveIntensity: 1.25,
    roughness: 0.45,
    metalness: 0.0,
  });

  // Ensure crisp anisotropy if textures are attached later
  void maxAnisotropy;

  const matMap: Record<BucketKey, { mat: THREE.MeshStandardMaterial; castShadow: boolean }> = {
    cedarPlank: { mat: cedarMat, castShadow: true },
    darkTimber: { mat: darkTimberMat, castShadow: true },
    ironRope: { mat: ironRopeMat, castShadow: false },
    indigoCloth: { mat: indigoClothMat, castShadow: true },
    mistCream: { mat: mistCreamMat, castShadow: false },
    terracottaTrim: { mat: terracottaTrimMat, castShadow: true },
    lanternGlow: { mat: lanternGlowMat, castShadow: false },
  };

  materials.push(
    cedarMat,
    darkTimberMat,
    ironRopeMat,
    indigoClothMat,
    mistCreamMat,
    terracottaTrimMat,
    lanternGlowMat,
  );
  emissiveMaterials.push(lanternGlowMat);

  for (const key of Object.keys(buckets) as BucketKey[]) {
    const geos = buckets[key];
    if (geos.length === 0) continue;
    const merged = geos.length === 1 ? geos[0] : mergeGeometries(geos, false);
    if (geos.length > 1) {
      for (const g of geos) g.dispose();
    }
    if (!merged) continue;
    merged.computeBoundingSphere();
    geometries.push(merged);

    const spec = matMap[key];
    const mesh = new THREE.Mesh(merged, spec.mat);
    mesh.name = `KiriParkour_${key}`;
    mesh.castShadow = spec.castShadow;
    mesh.receiveShadow = true;
    group.add(mesh);
  }

  return {
    group,
    materials,
    emissiveMaterials,
    data,
    dispose() {
      for (const g of geometries) g.dispose();
      for (const m of materials) m.dispose();
    },
  };
}
