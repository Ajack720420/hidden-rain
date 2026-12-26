import { AmePieceId, GRID_UNIT, NARUTO_PIECE_MAP } from '../naruto/narutoKitSpecs';
import {
  createDefaultShadowConfig,
  DEFAULT_CHUNK_SIZE_M,
  OPEN_WORLD_SCHEMA_VERSION,
  OpenWorldProject,
  OpenWorldTerrain,
  sampleTerrainHeight,
  WorldDistrictMarker,
  WorldPlacedAsset,
} from './openWorldModel';
import { isInsideKonanPaperChasm, KONAN_PAPER_CHASM } from './buildKonanPaperBombChasm';

export const HIDDEN_RAIN_WORLD_SIZE_M = 1040;
export const HIDDEN_RAIN_TERRAIN_RES = 160;
export const HIDDEN_RAIN_WATER_LEVEL = 0.0;

export interface AmegakureCameraViewpoint {
  id: string;
  label: string;
  japaneseTag: string;
  cameraPos: [number, number, number];
  cameraTarget: [number, number, number];
  description: string;
}

/**
 * 9 iconic viewpoints across Amegakure (Hidden Rain Village), composed directly
 * against the 9 saved anime reference images in `/public/references/amegakure/`.
 */
export const HIDDEN_RAIN_VIEWPOINTS: readonly AmegakureCameraViewpoint[] = [
  {
    id: 'pain-citadel',
    label: 'Citadel',
    japaneseTag: 'ペイン中枢塔',
    cameraPos: [0, 38, -28],
    cameraTarget: [0, 50, -138],
    description:
      "Hero upward vista of Pain's gargoyle-crowned citadel spire framed by dense towering pipe-organ skyscrapers, catenary cables, and skybridges.",
  },
  {
    id: 'rain-lake-skyline',
    label: 'Lake Skyline',
    japaneseTag: '雨湖遠景',
    cameraPos: [10, 12.5, 368],
    cameraTarget: [0, 31, 44],
    description:
      'Jiraiya-style lake approach across dark rain-rippled water facing the dense jagged skyscraper forest and crimson floodgate.',
  },
  {
    id: 'spire-canyon',
    label: 'Spire Canyon',
    japaneseTag: '摩天楼峡谷',
    cameraPos: [64, 22, 174],
    cameraTarget: [64, 34, 16],
    description:
      'Ultra-dense vertical skyscraper canyon packed shoulder-to-shoulder with pipe-organ megatowers, aerial skybridges, kanji signs, and verdigris pipe viaducts.',
  },
  {
    id: 'akatsuki-perch',
    label: 'Akatsuki Perch',
    japaneseTag: '暁の展望',
    cameraPos: [64, 48, 42],
    cameraTarget: [-12, 34, -86],
    description:
      'Elevated rooftop panorama over crisscrossing catenary cables, vertical kanji signs, multi-level skybridges, and towering rain-slicked skyscraper canyons.',
  },
  {
    id: 'neon-alley-market',
    label: 'Neon Market',
    japaneseTag: '霓虹雨傘市場',
    cameraPos: [-64, 18, 172],
    cameraTarget: [-64, 14, 72],
    description:
      'Steaming canal-side umbrella market, crimson neon ramen & izakaya towers, yatai stalls, and looming megatowers flanking the wet boulevard.',
  },
  {
    id: 'floodgate-lock',
    label: 'Floodgate',
    japaneseTag: '水門・運河閘門',
    cameraPos: [-52, 24, 226],
    cameraTarget: [0, 18, 140],
    description:
      'Monumental southern canal floodgate, hydro-turbine sluice dams, infiltration lock, and soaring waterfront spires.',
  },
  {
    id: 'konan-sanctum',
    label: 'Konan Shrine',
    japaneseTag: '小南の紙祈念塔',
    cameraPos: [-164, 36, -12],
    cameraTarget: [-110, 24, -104],
    description:
      "Western Sacred Spire Ward featuring Konan's Angel Paper Shrine, giant aqueduct pillars, Frog Cottage, Memorial Obelisk, and West Megatower Belt.",
  },
  {
    id: 'flooded-outskirts',
    label: 'Outskirts',
    japaneseTag: '水没外縁',
    cameraPos: [-130, 13, 346],
    cameraTarget: [-36, 20, 168],
    description:
      'Storm-lashed outer lake ruins with corroded steel dome and rebar-rimmed ruptured pipe piers facing the jagged skyscraper horizon.',
  },
  {
    id: 'paper-bomb-sea',
    label: 'Paper Bomb Sea',
    japaneseTag: '神の紙者',
    cameraPos: [64, 28, 358],
    cameraTarget: [138, -5, 294],
    description:
      "Konan's 600 Billion Paper Bombs (Kami no Shisha no Jutsu) splitting the dark Rain Lake open into a blazing abyss of explosive tags.",
  },
] as const;

export const HIDDEN_RAIN_DISTRICTS: WorldDistrictMarker[] = [
  { id: 'ame-citadel', name: "Pain's Citadel Spire Core", x: 0, z: -138, color: '#ef4444' },
  { id: 'ame-konan-ward', name: 'Konan & West Megatower Ward', x: -116, z: -102, color: '#a855f7' },
  { id: 'ame-sixpaths-ward', name: 'Six Paths & North Spire Belt', x: 116, z: -102, color: '#f97316' },
  { id: 'ame-neon-market', name: 'Neon Alley & Umbrella Market', x: -64, z: 106, color: '#f59e0b' },
  { id: 'ame-tenement-ward', name: 'East Spire Canyon Core', x: 64, z: 108, color: '#38bdf8' },
  { id: 'ame-waterworks', name: 'West Megatower Pipeworks', x: -178, z: 106, color: '#22c55e' },
  { id: 'ame-floodgate', name: 'South Floodgate & Lock', x: 0, z: 176, color: '#06b6d4' },
  { id: 'ame-lake-outskirts', name: 'Flooded Lake Outskirts', x: -84, z: 292, color: '#64748b' },
  { id: 'ame-paper-bomb-sea', name: "Konan's 600B Paper Bomb Sea", x: 142, z: 294, color: '#f43f5e' },
];

/**
 * Canal & lake geometry checks used both by terrain sculpting and by procedural
 * seawall embankments in `buildAmegakureAtmosphere.ts`.
 */
export const AME_CITY_BOUNDS = {
  minX: -236,
  maxX: 236,
  minZ: -222,
  maxZ: 198,
  grandCanalHalfW: 15,
  grandCanalStartZ: -16,
  crossCanalMinZ: 6,
  crossCanalMaxZ: 28,
  sideCanalCenterX: 112,
  sideCanalHalfW: 10,
  sideCanalStartZ: 28,
} as const;

/**
 * Single source of truth for Amegakure's 1:1 orthogonal road corridors.
 * Shared directly with `buildAmegakureRoadsAndGround.ts` so buildings never overlap
 * roads, raised sidewalks, or crosswalk intersections.
 */
export const AME_NS_ROAD_CORRIDORS = [
  { x: 0, roadW: 11.2, walkW: 3.0, kind: 'boulevard' as const },
  { x: -24.5, roadW: 7.4, walkW: 2.2, kind: 'promenade' as const },
  { x: 24.5, roadW: 7.4, walkW: 2.2, kind: 'promenade' as const },
  { x: -64, roadW: 9.2, walkW: 2.5, kind: 'avenue' as const },
  { x: 64, roadW: 9.2, walkW: 2.5, kind: 'avenue' as const },
  { x: -134, roadW: 7.6, walkW: 2.1, kind: 'avenue' as const },
  { x: 134, roadW: 7.6, walkW: 2.1, kind: 'avenue' as const },
  { x: -186, roadW: 7.2, walkW: 2.0, kind: 'crossStreet' as const },
  { x: 186, roadW: 7.2, walkW: 2.0, kind: 'crossStreet' as const },
] as const;

export const AME_EW_ROAD_CORRIDORS = [
  { z: -186, roadW: 7.6, walkW: 2.1, kind: 'crossStreet' as const },
  { z: -134, roadW: 8.2, walkW: 2.2, kind: 'avenue' as const },
  { z: -64, roadW: 9.4, walkW: 2.6, kind: 'boulevard' as const },
  { z: -6, roadW: 8.4, walkW: 2.4, kind: 'promenade' as const },
  { z: 38, roadW: 8.4, walkW: 2.4, kind: 'promenade' as const },
  { z: 76, roadW: 8.2, walkW: 2.2, kind: 'avenue' as const },
  { z: 114, roadW: 8.8, walkW: 2.4, kind: 'boulevard' as const },
  { z: 152, roadW: 8.0, walkW: 2.2, kind: 'avenue' as const },
  { z: 186, roadW: 7.6, walkW: 2.4, kind: 'promenade' as const },
] as const;

export function isAmeWaterAt(x: number, z: number): boolean {
  const b = AME_CITY_BOUNDS;
  // Surrounding endless Rain Lake
  if (x < b.minX || x > b.maxX || z < b.minZ || z > b.maxZ) return true;
  // Cross-city East-West Sluice Canal
  if (z >= b.crossCanalMinZ && z <= b.crossCanalMaxZ) return true;
  // Grand Central North-South Canal (from below Citadel Terrace out to the South Lake)
  if (Math.abs(x) <= b.grandCanalHalfW && z >= b.grandCanalStartZ) return true;
  // Twin Southern Side Canals (East & West)
  if (
    z >= b.sideCanalStartZ &&
    (Math.abs(x + b.sideCanalCenterX) <= b.sideCanalHalfW ||
      Math.abs(x - b.sideCanalCenterX) <= b.sideCanalHalfW)
  ) {
    return true;
  }
  return false;
}

export function isAmeCitadelTerrace(x: number, z: number): boolean {
  return x >= -56 && x <= 56 && z >= -184 && z <= -74;
}

/**
 * Deterministic sculpted elevation & splat map for 1:1 Amegakure:
 * - Deep dark Rain Lake surrounding the entire fortified steel island (`y = -4.8m`)
 * - Strictly orthogonal deep rainwater canals (`y = -3.6m`)
 * - Raised concrete decks (`y = 2.4m` south wards, `y = 3.2m` north spire wards)
 * - Elevated Central Citadel Crown Terrace (`y = 5.8m`) beneath Pain's Spire
 */
export function createHiddenRainTerrain(): OpenWorldTerrain {
  const res = HIDDEN_RAIN_TERRAIN_RES;
  const sizeM = HIDDEN_RAIN_WORLD_SIZE_M;
  const half = sizeM * 0.5;
  const heights = new Float32Array(res * res);
  const splats = new Uint8Array(res * res);

  for (let iz = 0; iz < res; iz++) {
    const wz = (iz / (res - 1)) * sizeM - half;
    for (let ix = 0; ix < res; ix++) {
      const wx = (ix / (res - 1)) * sizeM - half;
      const idx = iz * res + ix;

      if (isAmeWaterAt(wx, wz)) {
        if (isInsideKonanPaperChasm(wx, wz, 2)) {
          // Deep abyss carved straight down inside Konan's parted 600 Billion Paper Bomb Sea
          heights[idx] = -KONAN_PAPER_CHASM.depthM;
          splats[idx] = 5;
          continue;
        }
        const outsideCity =
          wx < AME_CITY_BOUNDS.minX ||
          wx > AME_CITY_BOUNDS.maxX ||
          wz < AME_CITY_BOUNDS.minZ ||
          wz > AME_CITY_BOUNDS.maxZ;
        heights[idx] = outsideCity ? -4.8 : -3.6;
        splats[idx] = 5; // wet riverbed / dark submerged stone
        continue;
      }

      if (isAmeCitadelTerrace(wx, wz)) {
        // Gentle crisp ramp on southern edge (-74..-82)
        const rampT = Math.min(1, Math.max(0, (-74 - wz) / 8));
        heights[idx] = 3.2 + rampT * 2.6;
        splats[idx] = 2; // paved stone/concrete
        continue;
      }

      // Northern Spire Plateau vs Southern Canal Wards
      const baseH = wz < AME_CITY_BOUNDS.crossCanalMinZ ? 3.2 : 2.4;
      heights[idx] = baseH;

      // Wet cobble boulevards along main avenues, industrial rock/slate inside blocks
      const onMainAvenue =
        Math.abs(wx) < 26 ||
        Math.abs(wx - 64) < 8 ||
        Math.abs(wx + 64) < 8 ||
        Math.abs(wz + 52) < 9 ||
        Math.abs(wz - 106) < 9;
      splats[idx] = onMainAvenue ? 2 : 1;
    }
  }

  return {
    sizeM,
    resolution: res,
    waterLevel: HIDDEN_RAIN_WATER_LEVEL,
    heights,
    splats,
  };
}

interface PlacementDraft {
  pieceId: AmePieceId;
  x: number;
  z: number;
  rotDeg?: number;
  scale?: number;
  /** Optional vertical height scale for soaring slender anime skyscrapers (defaults to scale) */
  scaleY?: number;
  yOffset?: number;
  districtId: string;
  /** Optional explicit Y override (e.g. bridges over water, moored boats at waterLevel) */
  fixedY?: number;
  /** Skip collision/road/water guards ONLY for intentional canal bridges, boats, gantries & outskirts */
  allowRoadOrWater?: boolean;
  /** Optional custom doorway clearance box to reserve in front of enterable venues */
  reserveDoorway?: { x: number; z: number; hw: number; hd: number };
}

interface PlacedFootprint {
  x: number;
  z: number;
  hw: number;
  hd: number;
}

/**
 * Checks whether an axis-aligned building footprint `(x ± hw, z ± hd)` encroaches on any
 * orthogonal Amegakure road/sidewalk corridor, canal, seawall edge, or reserved landmark plaza.
 */
export function isOnAmeRoadOrCanalCorridor(
  x: number,
  z: number,
  hw = 4.5,
  hd = hw,
  skipCitadelTerraceRoads = false,
): boolean {
  const b = AME_CITY_BOUNDS;
  const seawallMargin = 2.0;
  if (
    x - hw < b.minX + seawallMargin ||
    x + hw > b.maxX - seawallMargin ||
    z - hd < b.minZ + seawallMargin ||
    z + hd > b.maxZ - seawallMargin
  ) {
    return true;
  }

  // Water check on center + 4 corners + edge midpoints
  const pts: Array<[number, number]> = [
    [x, z],
    [x - hw, z - hd],
    [x + hw, z - hd],
    [x - hw, z + hd],
    [x + hw, z + hd],
    [x, z - hd],
    [x, z + hd],
    [x - hw, z],
    [x + hw, z],
  ];
  for (const [px, pz] of pts) {
    if (isAmeWaterAt(px, pz)) return true;
  }

  // Keep Frog Cottage & mega-pillar plaza clear (x ∈ [-127, -97], z ∈ [-78, -56])
  if (x + hw > -127 && x - hw < -97 && z + hd > -78 && z - hd < -56) return true;

  // Keep only Pain's immediate Citadel doorway apron clear (x ∈ [-9.5, 9.5], z ∈ [-122, -106])
  // so encroaching low buildings and market annexes can break up the Citadel plaza naturally.
  if (x + hw > -9.5 && x - hw < 9.5 && z + hd > -122 && z - hd < -106) return true;

  const inCitadelTerrace =
    skipCitadelTerraceRoads &&
    isAmeCitadelTerrace(x - hw, z - hd) &&
    isAmeCitadelTerrace(x + hw, z + hd);

  if (!inCitadelTerrace) {
    // Orthogonal NS avenues (matching buildAmegakureRoadsAndGround.ts exact road + sidewalk widths)
    for (const c of AME_NS_ROAD_CORRIDORS) {
      // Road at x = 0 does not cross inside the raised Citadel Terrace (z ∈ [-184, -74])
      if (c.x === 0 && z + hd > -184 && z - hd < -74) continue;
      // Road at x = 0 does not exist south of z = -16 (Grand Central Canal)
      if (c.x === 0 && z - hd > -16) continue;
      const roadHalf = c.roadW * 0.5 + c.walkW * 0.65;
      if (Math.abs(x - c.x) < roadHalf + hw) return true;
    }

    // Orthogonal EW avenues (matching buildAmegakureRoadsAndGround.ts exact road + sidewalk widths)
    for (const c of AME_EW_ROAD_CORRIDORS) {
      // Road at z = -134 does not cross through the raised Citadel Terrace (x ∈ [-56, 56])
      if (c.z === -134 && x + hw > -56 && x - hw < 56) continue;
      const roadHalf = c.roadW * 0.5 + c.walkW * 0.65;
      if (Math.abs(z - c.z) < roadHalf + hd) return true;
    }
  }

  return false;
}

function getRealFootprintHalfExtents(
  pieceId: AmePieceId,
  rotDeg: number,
  scale: number,
  factor = 0.46,
): { hw: number; hd: number } {
  const spec = NARUTO_PIECE_MAP[pieceId];
  const rawW = (spec?.gridW ?? 1) * GRID_UNIT * scale;
  const rawD = (spec?.gridD ?? 1) * GRID_UNIT * scale;
  const normalizedRot = ((rotDeg % 180) + 180) % 180;
  const swapped = normalizedRot >= 45 && normalizedRot <= 135;
  return {
    hw: (swapped ? rawD : rawW) * factor,
    hd: (swapped ? rawW : rawD) * factor,
  };
}

/**
 * Generates the full 1:1 Hidden Rain Village (Amegakure) open-world map using only
 * Hidden Rain modular assets from the asset bank — with strict zero-overlap, zero-road-intrusion,
 * zero-water-overhang, zero-cliff-straddle, and zero-blocked-portal guarantees.
 */
export function buildHiddenRainOpenWorld(): OpenWorldProject {
  const terrain = createHiddenRainTerrain();
  const assets: WorldPlacedAsset[] = [];
  const footprints: PlacedFootprint[] = [];
  const reservedBoxes: PlacedFootprint[] = [];
  let seq = 1;

  const isTerrainFlatUnder = (x: number, z: number, hw: number, hd: number): boolean => {
    const hC = sampleTerrainHeight(terrain, x, z);
    const h1 = sampleTerrainHeight(terrain, x - hw, z - hd);
    const h2 = sampleTerrainHeight(terrain, x + hw, z - hd);
    const h3 = sampleTerrainHeight(terrain, x - hw, z + hd);
    const h4 = sampleTerrainHeight(terrain, x + hw, z + hd);
    const minH = Math.min(hC, h1, h2, h3, h4);
    const maxH = Math.max(hC, h1, h2, h3, h4);
    return maxH - minH <= 0.58;
  };

  const place = (d: PlacementDraft): boolean => {
    const rotDeg = ((d.rotDeg ?? 0) % 360 + 360) % 360;
    const scale = d.scale ?? 1.0;
    const ext = getRealFootprintHalfExtents(d.pieceId, rotDeg, scale, 0.46);

    if (!d.allowRoadOrWater) {
      // 1. Strict road, sidewalk, canal & seawall clearance
      const onTerrace = isAmeCitadelTerrace(d.x, d.z);
      if (isOnAmeRoadOrCanalCorridor(d.x, d.z, ext.hw, ext.hd, onTerrace)) {
        return false;
      }

      // 2. Strict flat-ground check (prevents floating/sunken foundations across Citadel cliffs & seawalls)
      if (!isTerrainFlatUnder(d.x, d.z, ext.hw, ext.hd)) {
        return false;
      }

      // 3. Strict non-overlapping AABB check against every placed building & reserved venue doorway
      for (const fp of footprints) {
        if (Math.abs(d.x - fp.x) < ext.hw + fp.hw && Math.abs(d.z - fp.z) < ext.hd + fp.hd) {
          return false;
        }
      }
      for (const rb of reservedBoxes) {
        if (Math.abs(d.x - rb.x) < ext.hw + rb.hw && Math.abs(d.z - rb.z) < ext.hd + rb.hd) {
          return false;
        }
      }

      footprints.push({ x: d.x, z: d.z, hw: ext.hw, hd: ext.hd });
      if (d.reserveDoorway) {
        reservedBoxes.push(d.reserveDoorway);
      }
    }

    const groundY =
      typeof d.fixedY === 'number'
        ? d.fixedY
        : Math.max(terrain.waterLevel + 0.1, sampleTerrainHeight(terrain, d.x, d.z));

    const placed: WorldPlacedAsset = {
      uid: `ame-w-${String(seq++).padStart(4, '0')}`,
      pieceId: d.pieceId,
      x: Number(d.x.toFixed(2)),
      y: Number((groundY + (d.yOffset ?? 0)).toFixed(2)),
      z: Number(d.z.toFixed(2)),
      rotDeg,
      scale: Number(scale.toFixed(2)),
      yOffset: d.yOffset ?? 0,
      districtId: d.districtId,
    };
    if (typeof d.scaleY === 'number' && Math.abs(d.scaleY - scale) > 0.01) {
      placed.scaleY = Number(d.scaleY.toFixed(2));
    }
    assets.push(placed);
    return true;
  };

  // =========================================================================
  // 1. PAIN'S CITADEL CROWN TERRACE (x ∈ [-52, 52], z ∈ [-180, -84], flat y = 5.8m)
  // =========================================================================
  // Venue 1: Pain's Citadel Command Sanctum (unobstructed heroic centerpiece — Refs 1, 3, 4)
  place({
    pieceId: 'amePainCitadelSpire',
    x: 0,
    z: -138,
    rotDeg: 0,
    scale: 1.42,
    scaleY: 2.02,
    districtId: 'ame-citadel',
    reserveDoorway: { x: 0, z: -116, hw: 10, hd: 8 },
  });

  // Flanking asymmetric anime Pipe-Organ Crown, Stepped Spires & Twin-Bridge Citadels (broken symmetry!)
  place({ pieceId: 'amePipeOrganCrownTower', x: -36, z: -156, rotDeg: 90, scale: 1.16, scaleY: 2.34, districtId: 'ame-citadel' });
  place({ pieceId: 'ameTwinBridgePipeCitadel', x: 31, z: -144, rotDeg: 270, scale: 1.04, scaleY: 1.82, districtId: 'ame-citadel' });
  place({ pieceId: 'ameTwinBridgePipeCitadel', x: -33, z: -115, rotDeg: 0, scale: 1.08, scaleY: 1.94, districtId: 'ame-citadel' });
  place({ pieceId: 'amePipeOrganCrownTower', x: 37, z: -126, rotDeg: 180, scale: 1.06, scaleY: 2.08, districtId: 'ame-citadel' });

  // Surveillance clock tower, stepped needle spires & asymmetrical perimeter towers framing the Citadel Crown
  place({ pieceId: 'ameSurveillanceClockTower', x: -24, z: -173, rotDeg: 0, scale: 1.04, scaleY: 1.88, districtId: 'ame-citadel' });
  place({ pieceId: 'ameNarrowPipeTenementTower', x: 25, z: -165, rotDeg: 180, scale: 0.98, scaleY: 2.18, districtId: 'ame-citadel' });
  place({ pieceId: 'ameSteppedPipeNeedleSpire', x: -46, z: -172, rotDeg: 90, scale: 1.1, scaleY: 2.52, districtId: 'ame-citadel' });
  place({ pieceId: 'amePagodaSkirtPipeSpire', x: 46, z: -171, rotDeg: 270, scale: 1.04, scaleY: 2.16, districtId: 'ame-citadel' });
  place({ pieceId: 'amePagodaSkirtPipeSpire', x: -45, z: -96, rotDeg: 0, scale: 1.06, scaleY: 2.08, districtId: 'ame-citadel' });
  place({ pieceId: 'ameSteppedPipeNeedleSpire', x: 43, z: -92, rotDeg: 180, scale: 1.02, scaleY: 2.26, districtId: 'ame-citadel' });
  place({ pieceId: 'ameCantileverGantryTurbineSpire', x: -25, z: -95, rotDeg: 0, scale: 1.0, scaleY: 1.24, districtId: 'ame-citadel' });
  place({ pieceId: 'ameSurveillanceClockTower', x: 24, z: -101, rotDeg: 270, scale: 0.96, scaleY: 1.62, districtId: 'ame-citadel' });
  place({ pieceId: 'ameNarrowPipeTenementTower', x: -48, z: -135, rotDeg: 90, scale: 1.04, scaleY: 2.28, districtId: 'ame-citadel' });
  place({ pieceId: 'ameCantileverLoftTower', x: 48, z: -142, rotDeg: 270, scale: 1.0, scaleY: 1.96, districtId: 'ame-citadel' });
  place({ pieceId: 'ameTwinPipeTowerApartment', x: 4, z: -173, rotDeg: 0, scale: 1.02, scaleY: 1.84, districtId: 'ame-citadel' });

  // Encroaching asymmetric shophouses & utility annexes inside Citadel Plaza breaking its empty central expanse!
  place({ pieceId: 'ameCorrugatedCanalRowhouse', x: -13.5, z: -96, rotDeg: 90, scale: 0.84, scaleY: 0.72, districtId: 'ame-citadel' });
  place({ pieceId: 'ameSteppedBunkerTownhouse', x: 14.5, z: -88, rotDeg: 270, scale: 0.88, scaleY: 0.85, districtId: 'ame-citadel' });
  place({ pieceId: 'ameSwitchyardControlPost', x: -15.5, z: -109, rotDeg: 84, scale: 0.86, scaleY: 0.78, districtId: 'ame-citadel' });
  place({ pieceId: 'amePumpworksSmithyShop', x: 14.2, z: -103, rotDeg: 180, scale: 0.82, scaleY: 0.74, districtId: 'ame-citadel' });
  place({ pieceId: 'ameNarrowAlleyTenement', x: -14.8, z: -83, rotDeg: 0, scale: 0.82, scaleY: 0.92, districtId: 'ame-citadel' });

  // Off-axis plaza archway & wet-stone pathways (broken bilateral mirror symmetry!)
  place({ pieceId: 'ameStonePathwayCrossroadHub', x: -1.8, z: -101, rotDeg: 0, scale: 1.05, districtId: 'ame-citadel', allowRoadOrWater: true });
  place({ pieceId: 'ameWetStonePathwayStraight', x: -1.8, z: -112, rotDeg: 90, scale: 1.0, fixedY: 5.8, districtId: 'ame-citadel', allowRoadOrWater: true });
  place({ pieceId: 'ameAkatsukiPerchArch', x: 2.6, z: -85, rotDeg: 8, scale: 1.18, fixedY: 5.8, districtId: 'ame-citadel', allowRoadOrWater: true });
  place({ pieceId: 'ameGargoyleShrineBasinProps', x: -16.2, z: -120, rotDeg: 90, districtId: 'ame-citadel' });
  place({ pieceId: 'ameStormFloodlightTowers', x: 17.5, z: -96, rotDeg: 205, districtId: 'ame-citadel' });
  place({ pieceId: 'ameCheckpointBarrierProps', x: -6.2, z: -80, rotDeg: 22, districtId: 'ame-citadel' });

  // Dense asymmetric Citadel Forecourt (tight encroaching shophouses hugging x = ±13.6 between avenues + irregular flanking blocks!)
  place({ pieceId: 'ameTieredSteelHighrise', x: -45, z: -46, rotDeg: 90, scale: 1.08, scaleY: 2.18, districtId: 'ame-citadel' });
  place({ pieceId: 'ameCantileverLoftTower', x: 42, z: -36, rotDeg: 270, scale: 1.02, scaleY: 1.62, districtId: 'ame-citadel' });
  place({ pieceId: 'ameCylindricalApartmentTower', x: -43, z: -20, rotDeg: 180, scale: 1.02, scaleY: 1.72, districtId: 'ame-citadel' });
  place({ pieceId: 'ameTieredSteelHighrise', x: 46, z: -22, rotDeg: 270, scale: 1.06, scaleY: 2.08, districtId: 'ame-citadel' });
  // Tight mid-forecourt encroaching structures along the strips between x=0 and x=±24.5 (z ∈ [-54, -17])
  place({ pieceId: 'ameCorrugatedCanalRowhouse', x: -13.6, z: -23, rotDeg: 90, scale: 0.8, scaleY: 0.72, districtId: 'ame-citadel' });
  place({ pieceId: 'ameNarrowAlleyTenement', x: -13.6, z: -38, rotDeg: 90, scale: 0.84, scaleY: 1.14, districtId: 'ame-citadel' });
  place({ pieceId: 'ameSteppedBunkerTownhouse', x: -13.8, z: -50, rotDeg: 0, scale: 0.86, scaleY: 0.86, districtId: 'ame-citadel' });
  place({ pieceId: 'ameSwitchyardControlPost', x: 13.7, z: -21, rotDeg: 270, scale: 0.85, scaleY: 0.78, districtId: 'ame-citadel' });
  place({ pieceId: 'ameCanalUmbrellaMarket', x: 13.6, z: -33, rotDeg: 270, scale: 0.8, scaleY: 0.68, districtId: 'ame-citadel' });
  place({ pieceId: 'ameMemorialMausoleumTower', x: 14.0, z: -48, rotDeg: 180, scale: 0.92, scaleY: 1.44, districtId: 'ame-citadel' });
  // Extra corner & alley infill in x ∈ [-52, -34] and [34, 52]
  place({ pieceId: 'amePumpworksSmithyShop', x: -37, z: -34, rotDeg: 90, scale: 0.88, scaleY: 0.82, districtId: 'ame-citadel' });
  place({ pieceId: 'ameCorrugatedCanalRowhouse', x: 36, z: -51, rotDeg: 270, scale: 0.88, scaleY: 0.76, districtId: 'ame-citadel' });

  // =========================================================================
  // 2. ALL REMAINING 7 ENTERABLE VENUES & CURATED DISTRICT HERO LANDMARKS
  // Placed cleanly inside dry, road-free blocks with reserved open doorways!
  // =========================================================================
  // Venue 2: Konan's Origami Paper Sanctum (West Sacred Spire Ward: block x∈[-127,-72], z∈[-126,-73])
  place({
    pieceId: 'ameKonanPaperShrineTower',
    x: -108,
    z: -108,
    rotDeg: 0,
    scale: 1.18,
    scaleY: 1.72,
    districtId: 'ame-konan-ward',
    reserveDoorway: { x: -108, z: -94, hw: 7, hd: 7 },
  });
  place({ pieceId: 'ameFumaRainClanHQ', x: -158, z: -106, rotDeg: 90, scale: 1.1, scaleY: 1.48, districtId: 'ame-konan-ward' });
  place({ pieceId: 'ameMemorialMausoleumTower', x: -84, z: -96, rotDeg: 0, scale: 1.05, scaleY: 1.62, districtId: 'ame-konan-ward' });
  place({ pieceId: 'ameFloodedCourtyardBasin', x: -112, z: -46, rotDeg: 0, scale: 1.05, districtId: 'ame-konan-ward' });
  place({ pieceId: 'ameOverheadCableStation', x: -158, z: -42, rotDeg: 90, scale: 1.05, districtId: 'ame-konan-ward' });
  place({ pieceId: 'ameGargoyleShrineBasinProps', x: -94, z: -84, rotDeg: 0, districtId: 'ame-konan-ward' });

  // Venue 3: Amegakure Rain-Tactics Academy (East Ward: block x∈[72,127], z∈[-55,-14])
  place({
    pieceId: 'ameBatteredBastionAdminHall',
    x: 106,
    z: -42,
    rotDeg: 0,
    scale: 1.08,
    districtId: 'ame-sixpaths-ward',
    reserveDoorway: { x: 106, z: -30, hw: 7, hd: 6 },
  });
  // Venue 4: Hanzo Bastion Combat Dojo (East Ward: block x∈[141,179], z∈[-126,-73])
  place({
    pieceId: 'ameHanzoSalamanderBastion',
    x: 160,
    z: -106,
    rotDeg: 270,
    scale: 1.12,
    scaleY: 1.45,
    districtId: 'ame-sixpaths-ward',
    reserveDoorway: { x: 147, z: -106, hw: 6, hd: 7 },
  });
  // Venue 5: Rain-Corps Garrison Barracks (East Ward: block x∈[72,127], z∈[-55,-14])
  place({
    pieceId: 'ameRainBarracksBlock',
    x: 108,
    z: -24,
    rotDeg: 0,
    scale: 1.06,
    districtId: 'ame-sixpaths-ward',
    reserveDoorway: { x: 108, z: -16, hw: 6, hd: 4.5 },
  });
  // Six Paths Stasis Tower + ANBU Complex + Cable Station (cleanly inside East blocks!)
  place({ pieceId: 'ameSixPathsStasisTower', x: 104, z: -106, rotDeg: 0, scale: 1.16, scaleY: 1.92, districtId: 'ame-sixpaths-ward' });
  place({ pieceId: 'ameAnbuTowerComplex', x: 158, z: -42, rotDeg: 0, scale: 1.06, scaleY: 1.56, districtId: 'ame-sixpaths-ward' });
  place({ pieceId: 'ameRainBarracksBlock', x: 158, z: -22, rotDeg: 0, scale: 1.04, districtId: 'ame-sixpaths-ward' });
  place({ pieceId: 'ameOverheadCableStation', x: 208, z: -42, rotDeg: 270, scale: 1.06, districtId: 'ame-sixpaths-ward' });

  // Venue 6: Highrise Pipe-Tower Quarters (East Spire Canyon: block x∈[31.5,56], z∈[45.5,68.5])
  place({
    pieceId: 'ameTieredSteelHighrise',
    x: 44,
    z: 57,
    rotDeg: 90,
    scale: 1.05,
    scaleY: 1.98,
    districtId: 'ame-tenement-ward',
    reserveDoorway: { x: 55, z: 57, hw: 5, hd: 6 },
  });
  // Venue 7: Canal-Side Tenement Apartment (East Spire Canyon: block x∈[31.5,56], z∈[83.5,106])
  place({
    pieceId: 'ameExternalStairTenementBlock',
    x: 44,
    z: 95,
    rotDeg: 90,
    scale: 1.06,
    scaleY: 1.54,
    districtId: 'ame-tenement-ward',
    reserveDoorway: { x: 53, z: 95, hw: 5, hd: 6 },
  });

  // Venue 8: Steam Boiler Bathhouse (Neon Alley & Umbrella Market: block x∈[-56,-31.5], z∈[122,144.5])
  place({
    pieceId: 'ameTeaSteamParlor',
    x: -44,
    z: 133,
    rotDeg: 270,
    scale: 1.08,
    districtId: 'ame-neon-market',
    reserveDoorway: { x: -53, z: 133, hw: 5, hd: 6 },
  });

  // =========================================================================
  // 3. SOUTHWEST NEON ALLEY & UMBRELLA MARKET (staggered setbacks & irregular infill — NO 38m grid!)
  // =========================================================================
  place({ pieceId: 'ameConduitGantryProps', x: -64, z: 65, rotDeg: 0, scale: 1.12, districtId: 'ame-neon-market', allowRoadOrWater: true });
  place({ pieceId: 'ameConduitGantryProps', x: -64, z: 129, rotDeg: 0, scale: 1.14, districtId: 'ame-neon-market', allowRoadOrWater: true });

  const neonMarketStorefronts: Array<[number, number, AmePieceId, number, number, number?]> = [
    // West flank of x = -64 boulevard — varied setbacks (x = -77..-87) & staggered Z!
    [-81.5, 53.0, 'ameNeonRamenNoodleTower', 90, 1.02, 1.38],
    [-86.0, 64.5, 'ameNarrowAlleyTenement', 90, 0.94, 0.88],
    [-82.0, 91.0, 'ameCanalUmbrellaMarket', 90, 1.04, 1.08],
    [-77.5, 102.0, 'ameSteppedBunkerTownhouse', 90, 0.88, 0.76],
    [-84.5, 130.5, 'ameIzakayaLanternAlleyBar', 90, 1.04, 1.24],
    [-78.0, 141.5, 'ameCorrugatedCanalRowhouse', 90, 0.9, 0.72],
    [-83.5, 165.5, 'ameRaincoatArmorOutfitter', 90, 1.0, 1.18],
    [-77.5, 175.0, 'ameSwitchyardControlPost', 90, 0.86, 0.74],
    // East flank of x = -64 boulevard — irregular staggered setbacks & low/mid infill around Venue 8 (-44, 133)!
    [-46.5, 54.0, 'ameIzakayaLanternAlleyBar', 270, 1.02, 1.26],
    [-41.0, 65.5, 'ameCorrugatedCanalRowhouse', 270, 0.9, 0.74],
    [-44.5, 92.5, 'ameNeonRamenNoodleTower', 270, 1.04, 1.42],
    [-51.0, 103.5, 'ameNarrowAlleyTenement', 270, 0.86, 0.82],
    [-49.5, 123.5, 'ameSteppedBunkerTownhouse', 270, 0.82, 0.68],
    [-49.5, 143.0, 'ameCanalUmbrellaMarket', 270, 0.86, 0.78],
    [-45.0, 166.0, 'ameScrollCyberArchive', 270, 1.02, 1.4],
    [-50.5, 175.2, 'ameTeaSteamParlor', 270, 0.86, 0.76],
    // Secondary commercial & craft buildings tucked cleanly into rear market lots
    [-93.0, 133.0, 'amePumpworksSmithyShop', 90, 0.96, 1.18],
    [-92.5, 92.0, 'ameCorrugatedCanalRowhouse', 90, 0.92, 0.85],
  ];
  for (const [x, z, pieceId, rotDeg, scale, scaleY] of neonMarketStorefronts) {
    place({ pieceId, x, z, rotDeg, scale, scaleY, districtId: 'ame-neon-market' });
  }
  // Asymmetric street-edge market stalls, kiosks & alley condensers (clustered & non-uniform!)
  place({ pieceId: 'ameRainyCanalFoodStallProps', x: -74.8, z: 61.5, rotDeg: 95, districtId: 'ame-neon-market' });
  place({ pieceId: 'ameRainyCanalFoodStallProps', x: -53.2, z: 100.5, rotDeg: 264, districtId: 'ame-neon-market' });
  place({ pieceId: 'ameRainyCanalFoodStallProps', x: -74.6, z: 109.5, rotDeg: 86, districtId: 'ame-neon-market' });
  place({ pieceId: 'ameRainyCanalFoodStallProps', x: -53.4, z: 162.5, rotDeg: 276, districtId: 'ame-neon-market' });
  place({ pieceId: 'ameNeonBillboardsAndKiosks', x: -75.0, z: 147.0, rotDeg: 88, districtId: 'ame-neon-market' });
  place({ pieceId: 'ameNeonBillboardsAndKiosks', x: -52.8, z: 62.0, rotDeg: 274, districtId: 'ame-neon-market' });
  place({ pieceId: 'ameNeonBillboardsAndKiosks', x: -53.6, z: 151.0, rotDeg: 266, districtId: 'ame-neon-market' });
  place({ pieceId: 'ameGargoyleShrineBasinProps', x: -75.2, z: 161.0, rotDeg: 94, districtId: 'ame-neon-market' });
  place({ pieceId: 'ameAlleyVentAndCondenserProps', x: -35.5, z: 124.0, rotDeg: 270, districtId: 'ame-neon-market' });
  place({ pieceId: 'ameAlleyVentAndCondenserProps', x: -75.0, z: 48.5, rotDeg: 90, districtId: 'ame-neon-market' });
  place({ pieceId: 'ameAlleyVentAndCondenserProps', x: -34.5, z: 89.0, rotDeg: 270, districtId: 'ame-neon-market' });
  place({ pieceId: 'ameAlleyVentAndCondenserProps', x: -74.5, z: 124.5, rotDeg: 90, districtId: 'ame-neon-market' });
  place({ pieceId: 'ameRainBarrelAndSluiceProps', x: -53.4, z: 86.2, rotDeg: 255, districtId: 'ame-neon-market' });
  place({ pieceId: 'ameRainBarrelAndSluiceProps', x: -74.6, z: 85.8, rotDeg: 102, districtId: 'ame-neon-market' });

  // =========================================================================
  // 4. SOUTHEAST CANYON ANCHORS, STAGGERED INFILL TENEMENTS, FAR-WEST PIPEWORKS & FAR-EAST HARBOR
  // =========================================================================
  const curatedWardAnchors: Array<[number, number, AmePieceId, number, number, number, string]> = [
    // East Spire Canyon Core anchors (flanking x = 64 boulevard with varied setbacks & heights around Venues 6 & 7!)
    [82.0, 53.5, 'ameCylindricalApartmentTower', 270, 1.02, 2.08, 'ame-tenement-ward'],
    [77.5, 65.5, 'ameSteppedBunkerTownhouse', 270, 0.88, 0.84, 'ame-tenement-ward'],
    [50.5, 48.5, 'ameNarrowAlleyTenement', 90, 0.86, 0.92, 'ame-tenement-ward'],
    [50.0, 66.5, 'ameCorrugatedCanalRowhouse', 90, 0.86, 0.72, 'ame-tenement-ward'],

    [84.5, 92.5, 'ameTwinPipeTowerApartment', 270, 1.04, 2.26, 'ame-tenement-ward'],
    [77.8, 103.5, 'ameCorrugatedCanalRowhouse', 270, 0.9, 0.76, 'ame-tenement-ward'],
    [50.5, 86.5, 'ameSwitchyardControlPost', 90, 0.84, 0.78, 'ame-tenement-ward'],
    [49.5, 104.0, 'ameSteppedBunkerTownhouse', 90, 0.84, 0.86, 'ame-tenement-ward'],

    [43.0, 130.5, 'ameCorrugatedCanalRowhouse', 90, 1.0, 1.48, 'ame-tenement-ward'],
    [50.2, 141.5, 'ameNarrowAlleyTenement', 90, 0.88, 0.88, 'ame-tenement-ward'],
    [81.5, 130.5, 'ameCantileverLoftTower', 270, 1.04, 2.15, 'ame-tenement-ward'],
    [77.5, 140.5, 'ameTeaSteamParlor', 270, 0.88, 0.76, 'ame-tenement-ward'],

    [43.5, 166.5, 'ameSteppedBunkerTownhouse', 90, 0.98, 1.42, 'ame-tenement-ward'],
    [50.5, 175.0, 'ameCorrugatedCanalRowhouse', 90, 0.86, 0.7, 'ame-tenement-ward'],
    [83.5, 166.0, 'ameNarrowAlleyTenement', 270, 1.04, 1.88, 'ame-tenement-ward'],
    [77.5, 175.5, 'ameSteppedBunkerTownhouse', 270, 0.88, 0.82, 'ame-tenement-ward'],

    [35.5, 170.5, 'ameFloodwallSluiceTower', 0, 0.96, 1.42, 'ame-floodgate'],
    [-35.5, 167.5, 'ameFloodwallSluiceTower', 0, 0.96, 1.42, 'ame-floodgate'],

    // Far-West Industrial Pipeworks & Waterworks (blocks x∈[-232,-193] & [-179,-141])
    [-160, 57, 'ameIndustrialWaterSiloTower', 0, 1.06, 1.92, 'ame-waterworks'],
    [-210, 57, 'ameFloodwallSluiceTower', 0, 1.06, 1.64, 'ame-waterworks'],
    [-160, 95, 'ameWaterProcessingFactory', 90, 1.06, 1.38, 'ame-waterworks'],
    [-210, 95, 'amePipelineDepotHall', 90, 1.06, 1.38, 'ame-waterworks'],
    [-160, 133, 'ameWaterProcessingFactory', 90, 1.04, 1.36, 'ame-waterworks'],
    [-210, 133, 'ameIndustrialWaterSiloTower', 90, 1.06, 2.04, 'ame-waterworks'],
    [-160, 169, 'amePipeViaductTerrace', 0, 1.06, 1.32, 'ame-waterworks'],
    [-210, 169, 'ameFloodwallSluiceTower', 0, 1.04, 1.56, 'ame-waterworks'],
    [-146, 169, 'ameSewerTunnelPortal', 0, 0.98, 1.05, 'ame-waterworks'],
    [-174, 169, 'ameSwitchyardControlPost', 0, 0.98, 1.15, 'ame-waterworks'],

    // Far-East Harbor Wharves & Cableway Wing (blocks x∈[141,179] & [193,232])
    [160, 57, 'ameOverheadCableStation', 270, 1.06, 1.45, 'ame-tenement-ward'],
    [210, 57, 'amePipeOrganCrownTower', 270, 1.08, 2.28, 'ame-tenement-ward'],
    [160, 95, 'ameCanalPylonTerrace', 0, 1.05, 1.25, 'ame-tenement-ward'],
    [210, 95, 'ameTieredSteelHighrise', 270, 1.06, 2.12, 'ame-tenement-ward'],
    [160, 133, 'amePipelineDepotHall', 270, 1.05, 1.36, 'ame-tenement-ward'],
    [210, 133, 'ameCylindricalApartmentTower', 270, 1.06, 2.02, 'ame-tenement-ward'],
    [160, 169, 'ameCanalPylonTerrace', 0, 1.05, 1.25, 'ame-tenement-ward'],
    [210, 169, 'ameHanzoSalamanderBastion', 0, 1.04, 1.46, 'ame-tenement-ward'],
    [146, 169, 'ameSewerTunnelPortal', 0, 0.98, 1.05, 'ame-tenement-ward'],
    [174, 169, 'ameSwitchyardControlPost', 0, 0.98, 1.15, 'ame-tenement-ward'],
  ];
  for (const [x, z, pieceId, rotDeg, scale, scaleY, districtId] of curatedWardAnchors) {
    place({ pieceId, x, z, rotDeg, scale, scaleY, districtId });
  }

  // Clean industrial utility, external stair catwalks, utility poles & courtyard props tucked safely inside block interiors
  place({ pieceId: 'ameModularPipeJunctionPack', x: -172, z: 65, rotDeg: 0, districtId: 'ame-waterworks' });
  place({ pieceId: 'amePipeManifoldCluster', x: -172, z: 103, rotDeg: 90, districtId: 'ame-waterworks' });
  place({ pieceId: 'ameRainBarrelAndSluiceProps', x: -172, z: 141, rotDeg: 0, districtId: 'ame-waterworks' });
  place({ pieceId: 'ameDrainageCulvertYardProps', x: -146, z: 65, rotDeg: 90, districtId: 'ame-waterworks' });
  place({ pieceId: 'ameRooftopWaterTankMachineryPack', x: -224, z: 102, rotDeg: 0, districtId: 'ame-waterworks' });
  place({ pieceId: 'ameRooftopWaterTankMachineryPack', x: -172, z: 162, rotDeg: 90, districtId: 'ame-waterworks' });
  place({ pieceId: 'ameRooftopWaterTankMachineryPack', x: 172, z: 162, rotDeg: 270, districtId: 'ame-tenement-ward' });
  place({ pieceId: 'ameRooftopWaterTankMachineryPack', x: 224, z: 102, rotDeg: 180, districtId: 'ame-tenement-ward' });

  // External steel staircases & catwalk packs tucked into courtyard alleys (100% kit coverage!)
  place({ pieceId: 'ameExternalStairCatwalkPack', x: 51, z: 125, rotDeg: 0, scale: 0.92, districtId: 'ame-tenement-ward' });
  place({ pieceId: 'ameExternalStairCatwalkPack', x: 77, z: 65, rotDeg: 0, scale: 0.92, districtId: 'ame-tenement-ward' });
  place({ pieceId: 'ameExternalStairCatwalkPack', x: 77, z: 125, rotDeg: 0, scale: 0.92, districtId: 'ame-tenement-ward' });
  place({ pieceId: 'ameExternalStairCatwalkPack', x: -148, z: 88, rotDeg: 0, scale: 0.92, districtId: 'ame-waterworks' });
  place({ pieceId: 'ameExternalStairCatwalkPack', x: 148, z: 88, rotDeg: 0, scale: 0.92, districtId: 'ame-tenement-ward' });

  // Authentic rain-soaked Japanese industrial utility poles with transformers & glowing streetlamps (100% kit coverage!)
  const utilityPoleSpots: Array<[number, number, number, string]> = [
    // Neon Market boulevard sidewalk-edge corners (x = -64)
    [-75, 48.5, 90, 'ame-neon-market'],
    [-53, 48.5, 270, 'ame-neon-market'],
    [-75, 86.5, 90, 'ame-neon-market'],
    [-53, 86.5, 270, 'ame-neon-market'],
    [-75, 124.5, 90, 'ame-neon-market'],
    [-53, 124.5, 270, 'ame-neon-market'],
    [-75, 162.5, 90, 'ame-neon-market'],
    [-53, 162.5, 270, 'ame-neon-market'],
    // East Spire Canyon boulevard sidewalk-edge corners (x = 64)
    [53, 48.5, 90, 'ame-tenement-ward'],
    [75, 48.5, 270, 'ame-tenement-ward'],
    [53, 86.5, 90, 'ame-tenement-ward'],
    [75, 86.5, 270, 'ame-tenement-ward'],
    [53, 124.5, 90, 'ame-tenement-ward'],
    [75, 124.5, 270, 'ame-tenement-ward'],
    [53, 162.5, 90, 'ame-tenement-ward'],
    [75, 162.5, 270, 'ame-tenement-ward'],
    // Citadel Processional Forecourt & North Wards
    [-34, -52, 90, 'ame-citadel'],
    [34, -52, 270, 'ame-citadel'],
    [-34, -16, 90, 'ame-citadel'],
    [34, -16, 270, 'ame-citadel'],
    [-144, 48.5, 90, 'ame-waterworks'],
    [144, 48.5, 270, 'ame-tenement-ward'],
  ];
  for (const [ux, uz, uRot, uDist] of utilityPoleSpots) {
    place({ pieceId: 'ameUtilityPoleAndStreetlampProps', x: ux, z: uz, rotDeg: uRot, scale: 0.96, districtId: uDist });
  }

  place({ pieceId: 'ameAlleyVentAndCondenserProps', x: 53, z: 141, rotDeg: 90, districtId: 'ame-tenement-ward' });
  place({ pieceId: 'ameAlleyVentAndCondenserProps', x: 75, z: 103, rotDeg: 270, districtId: 'ame-tenement-ward' });
  place({ pieceId: 'ameDrainageCulvertYardProps', x: 52, z: 141, rotDeg: 0, districtId: 'ame-tenement-ward' });
  place({ pieceId: 'ameRainBarrelAndSluiceProps', x: 75, z: 141, rotDeg: 180, districtId: 'ame-tenement-ward' });
  place({ pieceId: 'ameCheckpointBarrierProps', x: 172, z: 65, rotDeg: 0, districtId: 'ame-tenement-ward' });
  place({ pieceId: 'ameCheckpointBarrierProps', x: -172, z: 49, rotDeg: 0, districtId: 'ame-waterworks' });
  place({ pieceId: 'ameCheckpointBarrierProps', x: 82, z: -50, rotDeg: 0, districtId: 'ame-sixpaths-ward' });
  place({ pieceId: 'amePipeManifoldCluster', x: 172, z: 103, rotDeg: 0, districtId: 'ame-tenement-ward' });
  place({ pieceId: 'ameModularPipeJunctionPack', x: 172, z: 141, rotDeg: 90, districtId: 'ame-tenement-ward' });
  place({ pieceId: 'ameStormFloodlightTowers', x: -48, z: 175, rotDeg: 0, districtId: 'ame-floodgate' });
  place({ pieceId: 'ameStormFloodlightTowers', x: 48, z: 175, rotDeg: 180, districtId: 'ame-floodgate' });

  // =========================================================================
  // 5. GRAND CANAL BRIDGES, LOCKS, FLOODGATES, GROUNDED SKYBRIDGES & MOORED BOATS
  // (Zero floating legs — every bridge & skybridge tower rests solidly on deck/water!)
  // =========================================================================
  // Monumental Amegakure Main Floodgate guarding the southern lake entrance
  place({
    pieceId: 'ameMainFloodGate',
    x: 0,
    z: 192,
    rotDeg: 0,
    scale: 1.48,
    fixedY: 1.8,
    districtId: 'ame-floodgate',
    allowRoadOrWater: true,
  });

  // Jiraiya-Infiltration Canal Sluice Lock mid-canal
  place({
    pieceId: 'ameInfiltrationCanalLock',
    x: 0,
    z: 134,
    rotDeg: 0,
    scale: 1.4,
    fixedY: 1.4,
    districtId: 'ame-floodgate',
    allowRoadOrWater: true,
  });

  // Grand Central Canal crossings (Arch Bridges, Akatsuki Perch Arch, Grounded Skybridge)
  place({ pieceId: 'ameSteelArchCanalBridge', x: 0, z: 102, rotDeg: 0, scale: 1.45, fixedY: 2.2, districtId: 'ame-floodgate', allowRoadOrWater: true });
  place({ pieceId: 'ameAkatsukiPerchArch', x: 0, z: 66, rotDeg: 0, scale: 1.45, fixedY: 2.2, districtId: 'ame-floodgate', allowRoadOrWater: true });
  place({ pieceId: 'ameElevatedTowerSkybridge', x: 0, z: 42, rotDeg: 0, scale: 1.42, fixedY: 2.4, districtId: 'ame-floodgate', allowRoadOrWater: true });
  place({ pieceId: 'ameSkybridgePipelineSpan', x: 0, z: 84, rotDeg: 0, scale: 1.44, fixedY: 2.4, districtId: 'ame-floodgate', allowRoadOrWater: true });
  place({ pieceId: 'ameElevatedTowerSkybridge', x: 0, z: 162, rotDeg: 0, scale: 1.44, fixedY: 2.4, districtId: 'ame-floodgate', allowRoadOrWater: true });

  // Grounded Avenue Overpasses (support pillars stand cleanly on concrete sidewalks — ZERO floating legs!)
  const groundedAvenueSkybridges: Array<[number, number, AmePieceId, number, number, number, string]> = [
    [-64, 58, 'ameElevatedTowerSkybridge', 0, 1.18, 2.4, 'ame-neon-market'],
    [-64, 134, 'ameSkybridgePipelineSpan', 0, 1.18, 2.4, 'ame-neon-market'],
    [64, 58, 'ameElevatedTowerSkybridge', 0, 1.18, 2.4, 'ame-tenement-ward'],
    [64, 96, 'ameSkybridgePipelineSpan', 0, 1.18, 2.4, 'ame-tenement-ward'],
    [64, 134, 'ameElevatedTowerSkybridge', 0, 1.18, 2.4, 'ame-tenement-ward'],
    [186, 94, 'ameSkybridgePipelineSpan', 0, 1.14, 2.4, 'ame-tenement-ward'],
    [-186, 94, 'ameSkybridgePipelineSpan', 0, 1.14, 2.4, 'ame-waterworks'],
    [-64, -104, 'ameElevatedTowerSkybridge', 0, 1.18, 3.2, 'ame-konan-ward'],
    [64, -104, 'ameElevatedTowerSkybridge', 0, 1.18, 3.2, 'ame-sixpaths-ward'],
    [-64, -40, 'ameSkybridgePipelineSpan', 0, 1.18, 3.2, 'ame-konan-ward'],
    [64, -40, 'ameSkybridgePipelineSpan', 0, 1.18, 3.2, 'ame-sixpaths-ward'],
  ];
  for (const [x, z, pieceId, rotDeg, scale, fixedY, districtId] of groundedAvenueSkybridges) {
    place({ pieceId, x, z, rotDeg, scale, fixedY, districtId, allowRoadOrWater: true });
  }

  // Cross-City E-W Sluice Canal bridges (aligned directly with NS avenues x = ±186, ±134, ±64!)
  const crossCanalXs = [-186, -134, -64, 64, 134, 186];
  crossCanalXs.forEach((cx, idx) => {
    const bridgeId: AmePieceId =
      idx % 3 === 0
        ? 'ameSteelArchCanalBridge'
        : idx % 3 === 1
          ? 'ameCoveredTimberPipeWalkwayBridge'
          : 'ameWeatheredTimberCanalFootbridge';
    place({
      pieceId: bridgeId,
      x: cx,
      z: 17,
      rotDeg: 90,
      scale: 1.42,
      fixedY: 2.2,
      districtId: cx < 0 ? 'ame-neon-market' : 'ame-tenement-ward',
      allowRoadOrWater: true,
    });
  });

  // Side Canal footbridges (aligned cleanly with EW avenues z = 76, 114, 152 across x = ±112!)
  for (const sx of [-112, 112]) {
    place({ pieceId: 'ameSteelArchCanalBridge', x: sx, z: 76, rotDeg: 0, scale: 1.25, fixedY: 2.2, districtId: sx < 0 ? 'ame-waterworks' : 'ame-tenement-ward', allowRoadOrWater: true });
    place({ pieceId: 'ameWeatheredTimberCanalFootbridge', x: sx, z: 114, rotDeg: 0, scale: 1.25, fixedY: 2.2, districtId: sx < 0 ? 'ame-waterworks' : 'ame-tenement-ward', allowRoadOrWater: true });
    place({ pieceId: 'ameCoveredTimberPipeWalkwayBridge', x: sx, z: 152, rotDeg: 0, scale: 1.25, fixedY: 2.2, districtId: sx < 0 ? 'ame-waterworks' : 'ame-tenement-ward', allowRoadOrWater: true });
  }

  // Moored Canal Gondola Skiffs floating along the canals & harbor apron
  const boatSpots: Array<[number, number, number]> = [
    [-10, 162, 90],
    [10, 162, 270],
    [-10, 82, 90],
    [10, 82, 270],
    [-92, 18, 0],
    [92, 18, 180],
    [-68, 206, 0],
    [68, 206, 180],
    [-146, 206, 0],
    [146, 206, 180],
  ];
  for (const [bx, bz, brot] of boatSpots) {
    place({
      pieceId: 'ameCanalMooringBoatProps',
      x: bx,
      z: bz,
      rotDeg: brot,
      scale: 1.1,
      fixedY: terrain.waterLevel + 0.08,
      districtId: 'ame-floodgate',
      allowRoadOrWater: true,
    });
  }

  // =========================================================================
  // 6. FLOODED RAIN LAKE OUTSKIRTS PYLONS (safely clear of Konan's Paper Bomb Chasm!)
  // =========================================================================
  place({ pieceId: 'ameCanalPylonTerrace', x: -78, z: 248, rotDeg: 18, scale: 1.0, fixedY: -0.6, districtId: 'ame-lake-outskirts', allowRoadOrWater: true });
  place({ pieceId: 'ameCanalPylonTerrace', x: 74, z: 252, rotDeg: -12, scale: 1.0, fixedY: -0.6, districtId: 'ame-lake-outskirts', allowRoadOrWater: true });
  place({ pieceId: 'amePipeManifoldCluster', x: -102, z: 288, rotDeg: 35, scale: 1.35, fixedY: -0.4, districtId: 'ame-lake-outskirts', allowRoadOrWater: true });
  place({ pieceId: 'amePipeManifoldCluster', x: 64, z: 294, rotDeg: 140, scale: 1.3, fixedY: -0.4, districtId: 'ame-lake-outskirts', allowRoadOrWater: true });
  place({ pieceId: 'ameStormFloodlightTowers', x: -42, z: 234, rotDeg: 12, scale: 1.1, fixedY: -0.2, districtId: 'ame-lake-outskirts', allowRoadOrWater: true });
  place({ pieceId: 'ameStormFloodlightTowers', x: 42, z: 234, rotDeg: 168, scale: 1.1, fixedY: -0.2, districtId: 'ame-lake-outskirts', allowRoadOrWater: true });
  place({ pieceId: 'ameSwitchyardControlPost', x: -162, z: 242, rotDeg: 24, scale: 1.05, fixedY: -0.5, districtId: 'ame-lake-outskirts', allowRoadOrWater: true });
  place({ pieceId: 'ameSwitchyardControlPost', x: 184, z: 234, rotDeg: -20, scale: 1.05, fixedY: -0.5, districtId: 'ame-lake-outskirts', allowRoadOrWater: true });

  // =========================================================================
  // 7. ZERO-OVERLAP HIGH-DENSITY ANIME SKYSCRAPER PACKING ACROSS ALL DRY CITY BLOCKS
  // Packs 3 unmistakable skyscraper megaclusters + Northern & Waterfront Skyline Walls
  // using strict real-AABB collision, road clearance & flat-ground verification!
  // =========================================================================
  const wideTowerKit: AmePieceId[] = [
    'amePipeOrganCrownTower',
    'ameTwinBridgePipeCitadel',
    'ameTieredSteelHighrise',
    'ameCylindricalApartmentTower',
    'ameSurveillanceClockTower',
    'ameIndustrialWaterSiloTower',
  ];

  const slenderSpireKit: AmePieceId[] = [
    'ameSteppedPipeNeedleSpire',
    'amePagodaSkirtPipeSpire',
    'ameNarrowPipeTenementTower',
    'ameCantileverGantryTurbineSpire',
    'ameCantileverLoftTower',
  ];

  let skySeed = 204917;
  const nextSkyRand = (): number => {
    skySeed = (skySeed * 1664525 + 1013904223) >>> 0;
    return skySeed / 4294967296;
  };

  interface CitySkyscraperBlock {
    districtId: string;
    xMin: number;
    xMax: number;
    zMin: number;
    zMax: number;
    minScaleY: number;
    maxScaleY: number;
    includeWidePass: boolean;
  }

  // Exact road-free, canal-free, flat-ground city blocks across all 10 X-bands × 8 Z-bands
  const cityBlocks: CitySkyscraperBlock[] = [
    // --- NORTHERN SKYLINE CURTAIN STRIP (z ∈ [-216, -196], safely north of ew_-186!) ---
    { districtId: 'ame-konan-ward', xMin: -228, xMax: -197, zMin: -214, zMax: -198, minScaleY: 1.65, maxScaleY: 2.65, includeWidePass: true },
    { districtId: 'ame-konan-ward', xMin: -175, xMax: -145, zMin: -214, zMax: -198, minScaleY: 1.72, maxScaleY: 2.7, includeWidePass: true },
    { districtId: 'ame-konan-ward', xMin: -123, xMax: -76, zMin: -214, zMax: -198, minScaleY: 1.78, maxScaleY: 2.75, includeWidePass: true },
    { districtId: 'ame-citadel', xMin: -52, xMax: -34, zMin: -214, zMax: -198, minScaleY: 1.85, maxScaleY: 2.72, includeWidePass: true },
    { districtId: 'ame-citadel', xMin: 34, xMax: 52, zMin: -214, zMax: -198, minScaleY: 1.85, maxScaleY: 2.72, includeWidePass: true },
    { districtId: 'ame-sixpaths-ward', xMin: 76, xMax: 123, zMin: -214, zMax: -198, minScaleY: 1.78, maxScaleY: 2.75, includeWidePass: true },
    { districtId: 'ame-sixpaths-ward', xMin: 145, xMax: 175, zMin: -214, zMax: -198, minScaleY: 1.72, maxScaleY: 2.7, includeWidePass: true },
    { districtId: 'ame-sixpaths-ward', xMin: 197, xMax: 228, zMin: -214, zMax: -198, minScaleY: 1.65, maxScaleY: 2.65, includeWidePass: true },

    // --- CLUSTER A: EAST SPIRE CANYON CORE (Downtown Manhattan-in-the-Rain around x = 64 & 186!) ---
    // West flank of x=64 Boulevard (x ∈ [35, 53])
    { districtId: 'ame-tenement-ward', xMin: 35, xMax: 52, zMin: 49, zMax: 65, minScaleY: 1.65, maxScaleY: 2.55, includeWidePass: false },
    { districtId: 'ame-tenement-ward', xMin: 35, xMax: 52, zMin: 87, zMax: 102, minScaleY: 1.75, maxScaleY: 2.65, includeWidePass: false },
    { districtId: 'ame-tenement-ward', xMin: 35, xMax: 52, zMin: 126, zMax: 141, minScaleY: 1.62, maxScaleY: 2.48, includeWidePass: false },
    { districtId: 'ame-tenement-ward', xMin: 35, xMax: 52, zMin: 163, zMax: 175, minScaleY: 1.58, maxScaleY: 2.42, includeWidePass: false },
    // East flank of x=64 Boulevard (x ∈ [76, 97])
    { districtId: 'ame-tenement-ward', xMin: 76, xMax: 97, zMin: 49, zMax: 65, minScaleY: 1.72, maxScaleY: 2.68, includeWidePass: true },
    { districtId: 'ame-tenement-ward', xMin: 76, xMax: 97, zMin: 87, zMax: 102, minScaleY: 1.82, maxScaleY: 2.75, includeWidePass: true },
    { districtId: 'ame-tenement-ward', xMin: 76, xMax: 97, zMin: 126, zMax: 141, minScaleY: 1.68, maxScaleY: 2.55, includeWidePass: true },
    { districtId: 'ame-tenement-ward', xMin: 76, xMax: 97, zMin: 163, zMax: 175, minScaleY: 1.62, maxScaleY: 2.46, includeWidePass: true },
    // Mid-East & Far-East Megatower Wing (x ∈ [145, 175] & [197, 228])
    { districtId: 'ame-tenement-ward', xMin: 145, xMax: 175, zMin: 49, zMax: 65, minScaleY: 1.55, maxScaleY: 2.45, includeWidePass: true },
    { districtId: 'ame-tenement-ward', xMin: 145, xMax: 175, zMin: 87, zMax: 102, minScaleY: 1.6, maxScaleY: 2.5, includeWidePass: true },
    { districtId: 'ame-tenement-ward', xMin: 145, xMax: 175, zMin: 126, zMax: 141, minScaleY: 1.55, maxScaleY: 2.42, includeWidePass: true },
    { districtId: 'ame-tenement-ward', xMin: 145, xMax: 175, zMin: 163, zMax: 175, minScaleY: 1.58, maxScaleY: 2.38, includeWidePass: false },
    { districtId: 'ame-tenement-ward', xMin: 197, xMax: 228, zMin: 49, zMax: 65, minScaleY: 1.68, maxScaleY: 2.62, includeWidePass: true },
    { districtId: 'ame-tenement-ward', xMin: 197, xMax: 228, zMin: 87, zMax: 102, minScaleY: 1.72, maxScaleY: 2.65, includeWidePass: true },
    { districtId: 'ame-tenement-ward', xMin: 197, xMax: 228, zMin: 126, zMax: 141, minScaleY: 1.64, maxScaleY: 2.55, includeWidePass: true },
    { districtId: 'ame-tenement-ward', xMin: 197, xMax: 228, zMin: 163, zMax: 175, minScaleY: 1.62, maxScaleY: 2.48, includeWidePass: false },

    // --- CLUSTER B: CENTRAL CITADEL & NORTH-EAST SPIRE BELT ---
    // Forecourt flanking skyscraper blocks (z ∈ [-52, -18])
    { districtId: 'ame-citadel', xMin: -52, xMax: -35, zMin: -52, zMax: -18, minScaleY: 1.65, maxScaleY: 2.45, includeWidePass: false },
    { districtId: 'ame-citadel', xMin: 35, xMax: 52, zMin: -52, zMax: -18, minScaleY: 1.65, maxScaleY: 2.45, includeWidePass: false },
    // Six Paths North-East High-Density Spire Forest (x ∈ [76, 123], [145, 175], [197, 228])
    { districtId: 'ame-sixpaths-ward', xMin: 76, xMax: 123, zMin: -175, zMax: -145, minScaleY: 1.78, maxScaleY: 2.68, includeWidePass: true },
    { districtId: 'ame-sixpaths-ward', xMin: 76, xMax: 123, zMin: -123, zMax: -76, minScaleY: 1.68, maxScaleY: 2.52, includeWidePass: true },
    { districtId: 'ame-sixpaths-ward', xMin: 76, xMax: 123, zMin: -52, zMax: -18, minScaleY: 1.58, maxScaleY: 2.4, includeWidePass: false },
    { districtId: 'ame-sixpaths-ward', xMin: 145, xMax: 175, zMin: -175, zMax: -145, minScaleY: 1.72, maxScaleY: 2.62, includeWidePass: true },
    { districtId: 'ame-sixpaths-ward', xMin: 145, xMax: 175, zMin: -123, zMax: -76, minScaleY: 1.64, maxScaleY: 2.48, includeWidePass: true },
    { districtId: 'ame-sixpaths-ward', xMin: 145, xMax: 175, zMin: -52, zMax: -18, minScaleY: 1.56, maxScaleY: 2.38, includeWidePass: false },
    { districtId: 'ame-sixpaths-ward', xMin: 197, xMax: 228, zMin: -175, zMax: -145, minScaleY: 1.75, maxScaleY: 2.65, includeWidePass: true },
    { districtId: 'ame-sixpaths-ward', xMin: 197, xMax: 228, zMin: -123, zMax: -76, minScaleY: 1.68, maxScaleY: 2.58, includeWidePass: true },
    { districtId: 'ame-sixpaths-ward', xMin: 197, xMax: 228, zMin: -52, zMax: -18, minScaleY: 1.6, maxScaleY: 2.44, includeWidePass: true },

    // --- CLUSTER C: WEST MEGATOWER SKYLINE BELT (Konan Ward, West Pipeworks & Neon Market Backdrop) ---
    { districtId: 'ame-konan-ward', xMin: -123, xMax: -76, zMin: -175, zMax: -145, minScaleY: 1.78, maxScaleY: 2.68, includeWidePass: true },
    { districtId: 'ame-konan-ward', xMin: -123, xMax: -76, zMin: -123, zMax: -84, minScaleY: 1.66, maxScaleY: 2.48, includeWidePass: true },
    { districtId: 'ame-konan-ward', xMin: -123, xMax: -76, zMin: -52, zMax: -18, minScaleY: 1.58, maxScaleY: 2.38, includeWidePass: true },
    { districtId: 'ame-konan-ward', xMin: -175, xMax: -145, zMin: -175, zMax: -145, minScaleY: 1.72, maxScaleY: 2.62, includeWidePass: true },
    { districtId: 'ame-konan-ward', xMin: -175, xMax: -145, zMin: -123, zMax: -76, minScaleY: 1.64, maxScaleY: 2.5, includeWidePass: true },
    { districtId: 'ame-konan-ward', xMin: -175, xMax: -145, zMin: -52, zMax: -18, minScaleY: 1.56, maxScaleY: 2.38, includeWidePass: false },
    { districtId: 'ame-konan-ward', xMin: -228, xMax: -197, zMin: -175, zMax: -145, minScaleY: 1.75, maxScaleY: 2.65, includeWidePass: true },
    { districtId: 'ame-konan-ward', xMin: -228, xMax: -197, zMin: -123, zMax: -76, minScaleY: 1.68, maxScaleY: 2.58, includeWidePass: true },
    { districtId: 'ame-konan-ward', xMin: -228, xMax: -197, zMin: -52, zMax: -18, minScaleY: 1.6, maxScaleY: 2.44, includeWidePass: true },
    // Far-West Pipeworks Megatowers (z ∈ [49, 175])
    { districtId: 'ame-waterworks', xMin: -228, xMax: -197, zMin: 49, zMax: 65, minScaleY: 1.65, maxScaleY: 2.58, includeWidePass: true },
    { districtId: 'ame-waterworks', xMin: -228, xMax: -197, zMin: 87, zMax: 102, minScaleY: 1.68, maxScaleY: 2.6, includeWidePass: true },
    { districtId: 'ame-waterworks', xMin: -228, xMax: -197, zMin: 126, zMax: 141, minScaleY: 1.6, maxScaleY: 2.5, includeWidePass: true },
    { districtId: 'ame-waterworks', xMin: -228, xMax: -197, zMin: 163, zMax: 175, minScaleY: 1.58, maxScaleY: 2.42, includeWidePass: false },
    { districtId: 'ame-waterworks', xMin: -175, xMax: -145, zMin: 49, zMax: 65, minScaleY: 1.55, maxScaleY: 2.44, includeWidePass: true },
    { districtId: 'ame-waterworks', xMin: -175, xMax: -145, zMin: 87, zMax: 102, minScaleY: 1.58, maxScaleY: 2.46, includeWidePass: true },
    { districtId: 'ame-waterworks', xMin: -175, xMax: -145, zMin: 126, zMax: 141, minScaleY: 1.55, maxScaleY: 2.4, includeWidePass: true },
    { districtId: 'ame-waterworks', xMin: -175, xMax: -145, zMin: 163, zMax: 175, minScaleY: 1.56, maxScaleY: 2.36, includeWidePass: false },
    // Tall skyline wall backing the Neon Market blocks (x ∈ [-97, -76] & [-52, -35])
    { districtId: 'ame-neon-market', xMin: -97, xMax: -76, zMin: 49, zMax: 65, minScaleY: 1.55, maxScaleY: 2.38, includeWidePass: false },
    { districtId: 'ame-neon-market', xMin: -97, xMax: -76, zMin: 87, zMax: 102, minScaleY: 1.58, maxScaleY: 2.42, includeWidePass: false },
    { districtId: 'ame-neon-market', xMin: -97, xMax: -76, zMin: 126, zMax: 141, minScaleY: 1.55, maxScaleY: 2.35, includeWidePass: false },
    { districtId: 'ame-neon-market', xMin: -97, xMax: -76, zMin: 163, zMax: 175, minScaleY: 1.58, maxScaleY: 2.44, includeWidePass: false },
    { districtId: 'ame-neon-market', xMin: -52, xMax: -35, zMin: 49, zMax: 65, minScaleY: 1.52, maxScaleY: 2.28, includeWidePass: false },
    { districtId: 'ame-neon-market', xMin: -52, xMax: -35, zMin: 87, zMax: 102, minScaleY: 1.52, maxScaleY: 2.28, includeWidePass: false },
    { districtId: 'ame-neon-market', xMin: -52, xMax: -35, zMin: 126, zMax: 141, minScaleY: 1.52, maxScaleY: 2.26, includeWidePass: false },
    { districtId: 'ame-neon-market', xMin: -52, xMax: -35, zMin: 163, zMax: 175, minScaleY: 1.58, maxScaleY: 2.4, includeWidePass: false },
  ];

  // Pass 1: Place broad hero pipe-organ / highrise monoliths cleanly in wider blocks
  for (const blk of cityBlocks) {
    if (!blk.includeWidePass) continue;
    for (let x = blk.xMin + 4; x <= blk.xMax - 4; x += 18) {
      for (let z = blk.zMin + 4; z <= blk.zMax - 4; z += 18) {
        const pieceId = wideTowerKit[Math.floor(nextSkyRand() * wideTowerKit.length)];
        const rotDeg = Math.floor(nextSkyRand() * 4) * 90;
        const scale = 0.94 + nextSkyRand() * 0.14;
        const spike = nextSkyRand() > 0.72 ? 0.28 : 0;
        const scaleY = blk.minScaleY + nextSkyRand() * (blk.maxScaleY - blk.minScaleY) + spike;
        place({
          pieceId,
          x: x + (nextSkyRand() - 0.5) * 1.4,
          z: z + (nextSkyRand() - 0.5) * 1.4,
          rotDeg,
          scale,
          scaleY,
          districtId: blk.districtId,
        });
      }
    }
  }

  // Pass 2: Pack slender needle skyscrapers tightly into every remaining clean block slot!
  for (const blk of cityBlocks) {
    for (let x = blk.xMin; x <= blk.xMax; x += 9.5) {
      for (let z = blk.zMin; z <= blk.zMax; z += 9.5) {
        const pieceId = slenderSpireKit[Math.floor(nextSkyRand() * slenderSpireKit.length)];
        const rotDeg = Math.floor(nextSkyRand() * 4) * 90;
        const scale = 0.94 + nextSkyRand() * 0.14;
        const spike = nextSkyRand() > 0.76 ? 0.34 : 0;
        const scaleY = blk.minScaleY + nextSkyRand() * (blk.maxScaleY - blk.minScaleY) + spike;
        place({
          pieceId,
          x: x + (nextSkyRand() - 0.5) * 1.2,
          z: z + (nextSkyRand() - 0.5) * 1.2,
          rotDeg,
          scale,
          scaleY,
          districtId: blk.districtId,
        });
      }
    }
  }

  return {
    schemaVersion: OPEN_WORLD_SCHEMA_VERSION,
    name: 'Amegakure — Hidden Rain Village (1:1 Open World)',
    chunkSizeM: DEFAULT_CHUNK_SIZE_M,
    terrain,
    assets,
    districts: HIDDEN_RAIN_DISTRICTS.map((d) => ({ ...d })),
    shadowConfig: {
      ...createDefaultShadowConfig(),
      cascades: 3,
      shadowDistanceM: 320,
      landmarkCullDistanceM: 320,
      buildingCullDistanceM: 195,
      propCullDistanceM: 90,
    },
  };
}
