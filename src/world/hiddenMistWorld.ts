import { KiriPieceId, NARUTO_PIECE_MAP } from '../naruto/narutoKitSpecs';
import {
  createDefaultShadowConfig,
  DEFAULT_CHUNK_SIZE_M,
  OPEN_WORLD_SCHEMA_VERSION,
  OpenWorldProject,
  OpenWorldTerrain,
  sampleTerrainHeight,
  TerrainLayerId,
  WorldDistrictMarker,
  WorldPlacedAsset,
} from './openWorldModel';

/** Doubled 1:1 Kirigakure valley caldera (1,100m × 1,100m — ~4× urban surface area) */
export const HIDDEN_MIST_WORLD_SIZE_M = 1100;
export const HIDDEN_MIST_TERRAIN_RES = 161;
export const HIDDEN_MIST_WATER_LEVEL = 0.0;

export interface HiddenMistCameraViewpoint {
  id: string;
  label: string;
  japaneseTag: string;
  description: string;
  x: number;
  z: number;
  cameraPos: [number, number, number];
  cameraTarget: [number, number, number];
  color: string;
}

export const HIDDEN_MIST_VIEWPOINTS: HiddenMistCameraViewpoint[] = [
  {
    id: 'mist-citadel',
    label: 'Mizukage Citadel',
    japaneseTag: '水影執務殿',
    description:
      '1:1 Kirigakure Mizukage Citadel & Fortress Complex: arched stone bastion, plum-domed Water-crest office, sweeping rampart walls, banded moss towers, foreground round cottages, and mist-veiled blue-domed spires.',
    x: 0,
    z: -198,
    cameraPos: [-6.5, 37.5, -56],
    cameraTarget: [1.5, 44.5, -198],
    color: '#a855f7',
  },
  {
    id: 'mist-overview',
    label: 'Village Vista',
    japaneseTag: '霧隠れ全景',
    description:
      'Sweeping panorama of Kirigakure: concentric radial boulevards, spoke avenues, orthogonal canals, Mizukage Citadel, and mist-veiled Land of Water peaks.',
    x: 0,
    z: -16,
    cameraPos: [164, 114, 298],
    cameraTarget: [0, 15, -52],
    color: '#38bdf8',
  },
  {
    id: 'mist-residential',
    label: 'Residential Wards',
    japaneseTag: '霧水居住区',
    description:
      'Concentric radial terraces and spoke avenues lined with curved-roof townhouses, terraced apartments, canal rowhouses, duplexes, and courtyard villas.',
    x: -136,
    z: 52,
    cameraPos: [-184, 34, 114],
    cameraTarget: [-122, 10.5, 48],
    color: '#22c55e',
  },
  {
    id: 'mist-canal',
    label: 'Grand Canal',
    japaneseTag: '霧大運河',
    description:
      'Orthogonal stone-quayed Grand Canal and cross-waterways lined with wooden docks, small fishing boats, waterfront market stalls, ring-road arch bridges, and tower-anchored skybridges.',
    x: 0,
    z: 48,
    cameraPos: [54, 32, 144],
    cameraTarget: [0, 8, 22],
    color: '#06b6d4',
  },
  {
    id: 'mist-harbor',
    label: 'Harbor & Sea-Gate',
    japaneseTag: '霧港・海門',
    description:
      'Fortified maritime sea-gate, continuous full-width coastal fortress seawalls with bastion watchtowers, waterfront promenade, timber harbor piers, and coastal rock stacks.',
    x: 0,
    z: 286,
    cameraPos: [-112, 48, 386],
    cameraTarget: [0, 14, 286],
    color: '#0ea5e9',
  },
  {
    id: 'mist-market',
    label: 'Bazaar Quarter',
    japaneseTag: '霧商店街',
    description:
      'Western Trade Guildhall plaza along the Inner Civic Ring enclosed by inward-facing covered merchant arcades, izakayas, scroll bookshop, and apothecary.',
    x: -124,
    z: -74,
    cameraPos: [-194, 44, -2],
    cameraTarget: [-122, 9, -76],
    color: '#f59e0b',
  },
  {
    id: 'mist-academy',
    label: 'Ninja Academy',
    japaneseTag: '霧隠れ忍者学校',
    description:
      'Spacious walled Kirigakure Shinobi Academy campus separated from surrounding wards, featuring the iconic Mist-Pine rope swing lawn, outdoor sensei lecture pavilion, teal chakra water-walking training pool, sparring ring, and kunai target range.',
    x: 138,
    z: -80,
    cameraPos: [115, 30, -10],
    cameraTarget: [138, 5.2, -78],
    color: '#10b981',
  },
  {
    id: 'mist-parkour',
    label: 'Rooftop Run',
    japaneseTag: '屋根伝い疾走',
    description:
      'Stepped Kirigakure rooftop parkour highway across the Grand Canal & Residential Wards: aligned eaves, interconnecting wooden planks, taut shinobi tightropes, narrow alley bridges, and street-to-roof climbs.',
    x: -34,
    z: 56,
    cameraPos: [-36, 22.5, 104],
    cameraTarget: [-31, 11.8, 28],
    color: '#f97316',
  },
];

// ============================================================================
// Canon Kirigakure Hybrid Radial + Orthogonal Road & Canal Network Constants
// ============================================================================

/** Radial focal center: the Mizukage Citadel Acropolis overlooking the coastal valley */
export const KIRI_RADIAL_ORIGIN = { x: 0, z: -196 } as const;

/** Concentric radial ring boulevards sweeping around the Mizukage Citadel (radii in meters) */
export const KIRI_CONCENTRIC_RINGS = [132, 212, 286, 362] as const;

/**
 * Radial spoke avenues radiating from the Mizukage Citadel (degrees from +Z South toward +X East).
 * 0° is the monumental orthogonal Grand Canal & Stairway axis!
 */
export const KIRI_RADIAL_SPOKE_ANGLES_DEG = [-56, -34, -17, 17, 34, 56] as const;

/** Strict orthogonal Kirigakure canal network (exact 0°/90° N-S and E-W axes!) */
export const KIRI_ORTHOGONAL_CANALS = {
  grandX: 0,
  northCrossZ: -12,
  southCrossZ: 116,
  westFeederX: -86,
  eastFeederX: 86,
} as const;

/** Orthogonal Harbor Waterfront service streets behind the southern stone quays */
export const KIRI_HARBOR_ORTHO_STREETS_Z = [194, 218] as const;

/**
 * Dedicated spacious Kirigakure Ninja Academy Campus sanctuary (76m × 72m walled student grounds
 * plus 16m open breathing buffer separating the schoolyard from neighboring residential blocks).
 */
export const KIRI_ACADEMY_CAMPUS_BOUNDS = {
  centerX: 138,
  centerZ: -80,
  minX: 100,
  maxX: 176,
  minZ: -116,
  maxZ: -44,
  bufferM: 16,
} as const;

/** Returns true if world point (x, z) lies inside the Kirigakure Ninja Academy campus (+ optional margin) */
export function isInsideAcademyCampus(x: number, z: number, padM = 0): boolean {
  return (
    x >= KIRI_ACADEMY_CAMPUS_BOUNDS.minX - padM &&
    x <= KIRI_ACADEMY_CAMPUS_BOUNDS.maxX + padM &&
    z >= KIRI_ACADEMY_CAMPUS_BOUNDS.minZ - padM &&
    z <= KIRI_ACADEMY_CAMPUS_BOUNDS.maxZ + padM
  );
}

function smoothstep(edge0: number, edge1: number, x: number): number {
  const t = Math.max(0, Math.min(1, (x - edge0) / Math.max(1e-6, edge1 - edge0)));
  return t * t * (3 - 2 * t);
}

function lerp(a: number, b: number, t: number): number {
  return a + (b - a) * t;
}

/** Normalize an angle in degrees to [-180, 180) */
export function normalizeAngleDeg(deg: number): number {
  let a = ((deg + 180) % 360 + 360) % 360 - 180;
  if (a === -180) a = 180;
  return a;
}

/** Smallest angular difference (0..180) between two angles in degrees */
export function angularDiffDeg(a: number, b: number): number {
  const d = Math.abs(normalizeAngleDeg(a - b));
  return d > 180 ? 360 - d : d;
}

/** Deterministic PRNG for varied yet coherent urban blocks */
function createSeededRng(seed: number): () => number {
  let s = seed >>> 0;
  return () => {
    s = (Math.imul(1664525, s) + 1013904223) >>> 0;
    return s / 0x100000000;
  };
}

/** Deterministic 2D hash + smooth value noise for irregular Land of Water mountain ridges */
function hash2D(ix: number, iz: number): number {
  let h = Math.imul(ix, 374761393) ^ Math.imul(iz, 668265263);
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) / 0x100000000;
}

function valueNoise2D(x: number, z: number): number {
  const ix = Math.floor(x);
  const iz = Math.floor(z);
  const fx = x - ix;
  const fz = z - iz;
  const ux = fx * fx * (3 - 2 * fx);
  const uz = fz * fz * (3 - 2 * fz);
  const a = hash2D(ix, iz);
  const b = hash2D(ix + 1, iz);
  const c = hash2D(ix, iz + 1);
  const d = hash2D(ix + 1, iz + 1);
  return lerp(lerp(a, b, ux), lerp(c, d, ux), uz);
}

function fbm2D(x: number, z: number, octaves = 4): number {
  let sum = 0;
  let amp = 0.5;
  let freq = 1;
  let norm = 0;
  for (let i = 0; i < octaves; i++) {
    sum += valueNoise2D(x * freq, z * freq) * amp;
    norm += amp;
    freq *= 2.03;
    amp *= 0.5;
  }
  return sum / norm;
}

/** Multi-octave ridged noise producing natural, sharp-crested yet irregular coastal mountain ranges */
function ridgeFbm2D(x: number, z: number, octaves = 4): number {
  let sum = 0;
  let amp = 0.54;
  let freq = 1;
  let norm = 0;
  for (let i = 0; i < octaves; i++) {
    const n = valueNoise2D(x * freq, z * freq) * 2 - 1;
    const ridge = 1 - Math.abs(n);
    sum += ridge * ridge * amp;
    norm += amp;
    freq *= 2.08;
    amp *= 0.48;
  }
  return sum / norm;
}

/** Strict orthogonal Grand Central Canal centerline X (always 0) */
export function grandCanalCenterX(_z: number): number {
  return KIRI_ORTHOGONAL_CANALS.grandX;
}

/** Strict orthogonal Northern Cross Canal centerline Z (always -12) */
export function northCrossCanalZ(_x: number): number {
  return KIRI_ORTHOGONAL_CANALS.northCrossZ;
}

/** Strict orthogonal Southern Cross Canal centerline Z (always +116) */
export function southCrossCanalZ(_x: number): number {
  return KIRI_ORTHOGONAL_CANALS.southCrossZ;
}

/** Orthogonal Southern Harbor Waterfront quay line (cleanly straight along urban front, curving gently only at outer capes) */
export function harborShorelineZ(x: number): number {
  const outerCurve = smoothstep(185, 290, Math.abs(x)) * 12;
  return 236 + outerCurve;
}

/** Polar coordinates relative to the Mizukage Citadel focal center (0, -196), angle 0° = South (+Z) */
export function toKiriRadialCoords(x: number, z: number): { r: number; angleDeg: number } {
  const dx = x - KIRI_RADIAL_ORIGIN.x;
  const dz = z - KIRI_RADIAL_ORIGIN.z;
  return {
    r: Math.hypot(dx, dz),
    angleDeg: (Math.atan2(dx, dz) * 180) / Math.PI,
  };
}

/** Convert radial coordinates (r, angleDeg from +Z South) back to world (x, z) */
export function fromKiriRadialCoords(r: number, angleDeg: number): { x: number; z: number } {
  const rad = (angleDeg * Math.PI) / 180;
  return {
    x: KIRI_RADIAL_ORIGIN.x + Math.sin(rad) * r,
    z: KIRI_RADIAL_ORIGIN.z + Math.cos(rad) * r,
  };
}

/** Returns Three.js Y-rotation (degrees) so a building's +Z front facade faces directly toward (tx, tz) */
export function faceTowardDeg(x: number, z: number, tx: number, tz: number): number {
  return Math.round((Math.atan2(tx - x, tz - z) * 180) / Math.PI);
}

/**
 * Computes minimum perpendicular distance (meters) from (x, z) to any canon Kirigakure
 * concentric ring boulevard, radial spoke avenue, or orthogonal harbor street.
 */
export function distanceToCanonRoadM(x: number, z: number): number {
  const { r, angleDeg } = toKiriRadialCoords(x, z);
  let minD = Infinity;

  // 1. Concentric radial ring boulevards (within the urban semicircle |angle| <= 74°, z <= 216)
  if (Math.abs(angleDeg) <= 74 && z <= 218 && Math.abs(x) <= 278) {
    for (const ringR of KIRI_CONCENTRIC_RINGS) {
      const d = Math.abs(r - ringR);
      if (d < minD) minD = d;
    }
  }

  // 2. Radial spoke avenues radiating from Mizukage Citadel (R = 64..425m, inside urban footprint)
  if (r >= 64 && r <= 435 && z <= 218 && Math.abs(x) <= 278) {
    const dx = x - KIRI_RADIAL_ORIGIN.x;
    const dz = z - KIRI_RADIAL_ORIGIN.z;
    for (const spokeDeg of KIRI_RADIAL_SPOKE_ANGLES_DEG) {
      const rad = (spokeDeg * Math.PI) / 180;
      const sinA = Math.sin(rad);
      const cosA = Math.cos(rad);
      const along = dx * sinA + dz * cosA;
      if (along >= 62 && along <= 435) {
        const perp = Math.abs(dx * cosA - dz * sinA);
        if (perp < minD) minD = perp;
      }
    }
  }

  // 3. Orthogonal Harbor Front Streets (z = 194 and z = 218)
  if (Math.abs(x) <= 265) {
    for (const hz of KIRI_HARBOR_ORTHO_STREETS_Z) {
      const d = Math.abs(z - hz);
      if (d < minD) minD = d;
    }
  }

  return minD;
}

/**
 * Deterministic 2× Expanded 1:1 Kirigakure (Hidden Mist Village) sculpted coastal valley terrain (1,100m × 1,100m):
 * - Asymmetrical, irregular multi-ridge Land of Water coastal mountain massifs (55m–115m)
 * - Strict orthogonal canal network: Grand Central Canal (x = 0), North & South Cross Canals (z = -12, +116),
 *   and Mountain Feeder Streams (x = ±86)
 * - Canon concentric radial ring boulevards (R = 132, 212, 286, 362m) & radial spoke avenues (±17°, ±34°, ±56°)
 *   centered on the Mizukage Citadel Acropolis (0, -196), cleanly painted in wet Kirigakure slate flagstones
 */
export function createHiddenMistTerrain(): OpenWorldTerrain {
  const sizeM = HIDDEN_MIST_WORLD_SIZE_M;
  const resolution = HIDDEN_MIST_TERRAIN_RES;
  const waterLevel = HIDDEN_MIST_WATER_LEVEL;
  const half = sizeM * 0.5;
  const heights = new Float32Array(resolution * resolution);
  const splats = new Uint8Array(resolution * resolution);

  for (let iz = 0; iz < resolution; iz++) {
    const z = -half + (iz / (resolution - 1)) * sizeM;
    for (let ix = 0; ix < resolution; ix++) {
      const x = -half + (ix / (resolution - 1)) * sizeM;
      const idx = iz * resolution + ix;

      const micro =
        (fbm2D(x * 0.018 + 11.3, z * 0.018 - 4.7, 3) - 0.5) * 1.15 +
        Math.sin(x * 0.025 + z * 0.019) * 0.18;
      const urbanPatch = fbm2D(x * 0.016 - 5.1, z * 0.016 + 7.4, 3);

      const { r: radialR } = toKiriRadialCoords(x, z);
      const distGrand = Math.abs(x - KIRI_ORTHOGONAL_CANALS.grandX);
      const distNorthCross = Math.abs(z - KIRI_ORTHOGONAL_CANALS.northCrossZ);
      const distSouthCross = Math.abs(z - KIRI_ORTHOGONAL_CANALS.southCrossZ);
      const shoreZ = harborShorelineZ(x);

      // 1. Base valley urban plain
      let h = 3.2 + micro * 0.24;
      let splat: TerrainLayerId = 0;

      // Orthogonal Lower Canal & Harbor Waterfront Quay Promenade (y = 1.68m)
      const inLowerPromenade =
        (distGrand < 35 && z > -106 && z < shoreZ + 10) ||
        (distNorthCross < 20 && Math.abs(x) < 282) ||
        (distSouthCross < 20 && Math.abs(x) < 282) ||
        (z > shoreZ - 22 && z < shoreZ + 12 && Math.abs(x) < 258);

      if (inLowerPromenade) {
        h = 1.68 + micro * 0.04;
        const nearGrandCanal = distGrand < 30 && z > -104 && z < shoreZ + 8;
        const nearNorthCross = distNorthCross < 17 && Math.abs(x) < 278;
        const nearSouthCross = distSouthCross < 17 && Math.abs(x) < 278;
        const nearHarborFront = z > shoreZ - 20 && z < shoreZ + 10 && Math.abs(x) < 246;
        if (nearGrandCanal || nearNorthCross || nearSouthCross || nearHarborFront) {
          splat = 2; // Damp Kirigakure slate-flagstone quay promenade
        }
      }

      // Expansive Urban Residential & Civic Wards (radial-terraced coastal valley)
      const westLimit = 278 + Math.sin(z * 0.011) * 14;
      const eastLimit = 284 + Math.cos(z * 0.013 + 0.8) * 16;
      const urbanX =
        x < 0
          ? 1 - smoothstep(westLimit - 34, westLimit + 30, -x)
          : 1 - smoothstep(eastLimit - 34, eastLimit + 30, x);
      const urbanZ = (1 - smoothstep(155, 212, -z)) * (1 - smoothstep(shoreZ - 14, shoreZ + 22, z));
      const urbanMask = urbanX * urbanZ;

      if (urbanMask > 0.02 && !inLowerPromenade) {
        // Gentle radial amphitheater rise toward the outer hillsides (canon terraced Kirigakure basin!)
        const gentleRadialRise = smoothstep(235, 395, radialR) * 0.65;
        h = lerp(h, 3.18 + gentleRadialRise + micro * 0.12, urbanMask);

        // Stepped outer hillside residential terraces (|x| > 192)
        const outerRing = smoothstep(184, 220, Math.abs(x)) * (1 - smoothstep(270, 314, Math.abs(x)));
        if (outerRing > 0.01 && z > -145 && z < shoreZ - 18) {
          h = lerp(h, x < 0 ? 4.85 : 5.05, outerRing);
        }

        // Paint EVERY concentric ring boulevard, radial spoke avenue, orthogonal harbor street & civic plaza in wet slate!
        // Inside the populated Kirigakure city basin, set the base to rain-dampened urban slate-earth (splat = 1)
        // with intentional mossy garden pockets (splat = 0) instead of raw open lawn grass under every street!
        const onCanonRoad = distanceToCanonRoadM(x, z) < 6.8;
        const inBazaarSquare = Math.hypot((x + 126) / 36, (z + 74) / 28) < 1;
        const inAcademyCampus = isInsideAcademyCampus(x, z, 0);
        const inAcademyForecourt = x >= 120 && x <= 156 && z > -44 && z <= -24;
        const westNodePt = fromKiriRadialCoords(266, -34);
        const eastNodePt = fromKiriRadialCoords(266, 34);
        const inWestRadialPlaza = Math.hypot((x - westNodePt.x) / 24, (z - westNodePt.z) / 22) < 1;
        const inEastRadialPlaza = Math.hypot((x - eastNodePt.x) / 24, (z - eastNodePt.z) / 22) < 1;
        const inDenseUrbanCore = urbanMask > 0.55 && Math.abs(x) < 236 && z > -136 && z < shoreZ - 6;

        // Smoothly level the spacious Kirigakure Ninja Academy Terrace so the swing lawn,
        // outdoor study circle, water-walking pool & sparring ring sit on serene flat ground!
        const acadBlendX =
          smoothstep(KIRI_ACADEMY_CAMPUS_BOUNDS.minX - 6, KIRI_ACADEMY_CAMPUS_BOUNDS.minX + 2, x) *
          (1 - smoothstep(KIRI_ACADEMY_CAMPUS_BOUNDS.maxX - 2, KIRI_ACADEMY_CAMPUS_BOUNDS.maxX + 6, x));
        const acadBlendZ =
          smoothstep(KIRI_ACADEMY_CAMPUS_BOUNDS.minZ - 6, KIRI_ACADEMY_CAMPUS_BOUNDS.minZ + 2, z) *
          (1 - smoothstep(KIRI_ACADEMY_CAMPUS_BOUNDS.maxZ - 2, KIRI_ACADEMY_CAMPUS_BOUNDS.maxZ + 6, z));
        const acadTerrace = acadBlendX * acadBlendZ;
        if (acadTerrace > 0.01) {
          h = lerp(h, 3.28, acadTerrace);
        }

        if (inAcademyCampus) {
          // Lush mossy green Kirigakure schoolyard turf inside the walled Academy grounds
          splat = 0;
        } else if (
          onCanonRoad ||
          inBazaarSquare ||
          inAcademyForecourt ||
          inWestRadialPlaza ||
          inEastRadialPlaza
        ) {
          splat = 2;
        } else if (inDenseUrbanCore) {
          // Mostly stone-paved urban terrace ground with subtle mossy pocket gardens (only ~22% moss patches)
          splat = urbanPatch > 0.66 ? 0 : 1;
        }
      }

      // Asymmetrical Highland Clan Terraces (NW Hōzuki Terrace at y = 6.5m, NE Yuki Terrace at y = 7.1m)
      const nwClan =
        (1 - smoothstep(52, 86, Math.abs(x + 180))) *
        (1 - smoothstep(32, 54, Math.abs(z + 180)));
      const neClan =
        (1 - smoothstep(50, 84, Math.abs(x - 172))) *
        (1 - smoothstep(32, 54, Math.abs(z + 186)));
      if (nwClan > 0.01) {
        h = lerp(h, 6.5 + micro * 0.1, nwClan);
        if (nwClan > 0.48 && (Math.hypot((x + 180) / 36, (z + 180) / 26) < 1 || urbanPatch > 0.5)) {
          splat = 2;
        }
      }
      if (neClan > 0.01) {
        h = lerp(h, 7.1 + micro * 0.1, neClan);
        if (neClan > 0.48 && (Math.hypot((x - 172) / 34, (z + 186) / 26) < 1 || urbanPatch > 0.5)) {
          splat = 2;
        }
      }

      // Mizukage Citadel Summit Plateau (Radial Focal Bastion centered at (0, -198), y = 9.6m)
      const citDist = Math.hypot(x / 66, (z + 198) / 42);
      const citBlend = 1 - smoothstep(0.72, 1.16, citDist);
      if (citBlend > 0.01) {
        h = lerp(h, 9.6, citBlend);
        // Keep central bastion courtyard stone-paved while letting outer hillside knolls stay lush mossy green
        if (citBlend > 0.62 && Math.abs(x) < 28 && z > -212 && z < -176) splat = 2;
      }

      // Smooth engineered stone ramp beneath Grand Mizukage Approach Stairway
      if (Math.abs(x) < 15 && z >= -156 && z <= -130) {
        const rampT = 1 - smoothstep(-152, -133, z);
        const sideT = 1 - smoothstep(8.5, 14.5, Math.abs(x));
        h = lerp(h, lerp(3.2, 6.2, rampT), sideT);
        if (sideT > 0.35 && z > -148) splat = 2;
      }
      // Grand Civic Esplanade connecting Grand Canal head (z = -102) to Stairway foot (z = -140)
      if (Math.abs(x) < 42 && z >= -144 && z <= -98) {
        const esplanadeT = 1 - smoothstep(28, 42, Math.abs(x));
        h = lerp(h, 3.2, esplanadeT);
        if (esplanadeT > 0.32) splat = 2;
      }

      // 2. NATURAL IRREGULAR LAND OF WATER MOUNTAIN RANGES (Continuous sculpted multi-ridge caldera)
      const domainWarpX = (fbm2D(x * 0.0042 + 4.1, z * 0.0042 - 2.3, 3) - 0.5) * 84;
      const domainWarpZ = (fbm2D(x * 0.0042 - 7.8, z * 0.0042 + 5.6, 3) - 0.5) * 76;
      const wx = x + domainWarpX;
      const wz = z + domainWarpZ;

      const southOpening =
        smoothstep(155, 295, z + Math.sin(x * 0.008) * 18) *
        (1 - smoothstep(145, 305, Math.abs(x + 14)));

      const rxScale = x < 0 ? 334 : 326;
      const rzScale = z < 0 ? 284 : 322;
      const radialDist = Math.hypot(wx / rxScale, (wz + 22) / rzScale);
      const rimFactor = smoothstep(0.82, 1.44, radialDist) * (1 - southOpening * 0.96);

      if (rimFactor > 0.008) {
        const broadMassif = fbm2D(x * 0.0046 + 2.4, z * 0.0046 - 1.9, 4);
        // Sharp ridged multifractal arêtes (squared for crisp mountain spines & deep carved ravines!)
        const primaryRidgeRaw = ridgeFbm2D(x * 0.0066 - 3.1, z * 0.0066 + 6.2, 4);
        const primaryRidge = Math.pow(primaryRidgeRaw, 1.38);
        const crossSpur = Math.pow(
          ridgeFbm2D((x * 0.72 + z * 0.68) * 0.0105 + 5.2, (-x * 0.68 + z * 0.72) * 0.0065 - 3.7, 3),
          1.25,
        );
        const cragDetail = ridgeFbm2D(x * 0.022 + 9.4, z * 0.022 - 4.8, 3);
        const gullyCarve = Math.abs(fbm2D(x * 0.015 - 4.2, z * 0.015 + 3.1, 3) - 0.5) * 14;

        const northBoost = smoothstep(-35, -340, z) * 44;
        const eastMassifBoost = smoothstep(75, 365, x) * smoothstep(120, -180, z) * 32;
        const westRidgeBoost = smoothstep(-95, -390, x) * smoothstep(110, -210, z) * 24;
        const valleyPassCut =
          1 -
          0.38 * Math.exp(-Math.pow((x + 275) / 92, 2) - Math.pow((z + 55) / 78, 2)) -
          0.34 * Math.exp(-Math.pow((x - 295) / 90, 2) - Math.pow((z - 95) / 82, 2)) -
          0.26 * Math.exp(-Math.pow((x - 45) / 110, 2) - Math.pow((z + 360) / 85, 2));

        const rawPeakHeight =
          Math.max(
            8,
            18 +
              broadMassif * 36 +
              primaryRidge * 64 +
              crossSpur * 30 +
              cragDetail * 18 -
              gullyCarve +
              northBoost +
              eastMassifBoost +
              westRidgeBoost,
          ) * valleyPassCut;

        // Subtle stepped geological rock strata ledges along high cliff flanks
        const tiered = rawPeakHeight + Math.sin(rawPeakHeight * 0.26 + crossSpur * 2.8) * 2.8;
        const rimHeight = 5.5 + Math.pow(rimFactor, 1.12) * tiered;

        if (rimHeight > h) {
          h = rimHeight;
          const rockLine = 14.5 + (broadMassif - 0.5) * 8.0 + cragDetail * 4.5;
          splat = h > rockLine ? 3 : 0;
        }
      }

      // Dramatic asymmetrical Northern Mountain Backbone behind Mizukage Citadel (soaring serrated anime peaks!)
      if (z < -224) {
        const northMask = smoothstep(224, 360, -z + Math.sin(x * 0.011) * 18);
        const backRidge = Math.pow(ridgeFbm2D(x * 0.0082 + 5.7, z * 0.0082 - 2.4, 4), 1.35);
        const cragSpine = ridgeFbm2D(x * 0.019 - 1.3, z * 0.019 + 8.1, 3);
        const heroPeaks =
          Math.exp(-Math.pow((x + 128) / 88, 2)) * 38 +
          Math.exp(-Math.pow((x - 102) / 82, 2)) * 44 +
          Math.exp(-Math.pow((x - 12) / 70, 2)) * 32 +
          Math.exp(-Math.pow((x + 255) / 95, 2)) * 28 +
          Math.exp(-Math.pow((x - 245) / 95, 2)) * 34;
        const northElev = 10 + northMask * (42 + backRidge * 68 + cragSpine * 22 + heroPeaks);
        if (northElev > h) {
          h = northElev;
          splat = h > 16.5 ? 3 : 0;
        }
      }

      // 3. Southern Coastal Harbor Bay & Asymmetrical Breakwater Headlands
      if (z > shoreZ - 10) {
        const pinch = Math.exp(-Math.pow((z - 290) / 30, 2));
        const bayCenterShift = Math.sin((z - 260) * 0.018) * 8;
        const bayHalfWidth = lerp(236, 21, pinch * 0.89) + smoothstep(308, 425, z) * 285;
        const bayMask =
          smoothstep(shoreZ - 4, shoreZ + 18, z) *
          (1 - smoothstep(bayHalfWidth - 18, bayHalfWidth + 18, Math.abs(x - bayCenterShift)));

        if (bayMask > 0.01) {
          h = lerp(h, -4.9, bayMask);
          if (bayMask > 0.45) splat = 5;
          else if (bayMask > 0.18) splat = 4;
        }

        const headlandWest =
          Math.exp(-Math.pow((x + 98) / 64, 2)) * Math.exp(-Math.pow((z - 286) / 18, 2));
        const headlandEast =
          Math.exp(-Math.pow((x - 86) / 54, 2)) * Math.exp(-Math.pow((z - 280) / 16, 2));
        const headland = Math.max(headlandWest, headlandEast * 1.14);
        if (headland > 0.11 && Math.abs(x) > 17) {
          const crag = ridgeFbm2D(x * 0.025, z * 0.025, 2) * 3.2;
          const ridgeH = 2.6 + headland * 8.4 + crag * headland;
          if (ridgeH > h) {
            h = ridgeH;
            splat = ridgeH > 8.6 ? 3 : ridgeH > 5.0 ? 0 : 2;
          }
        }
      }

      // 4. STRICT ORTHOGONAL KIRIGAKURE CANAL NETWORK (Exact N-S & E-W Axes!)
      // 4a. Grand Central Canal (x = 0, z = -102..266)
      if (z > -106 && z < 268) {
        const northCap = smoothstep(-106, -92, z);
        const canalMask = (1 - smoothstep(8.4, 13.8, distGrand)) * northCap;
        if (canalMask > 0.01) {
          h = lerp(h, -3.5, canalMask);
          if (canalMask > 0.42) splat = 5;
        }
      }

      // 4b. Orthogonal Northern Cross Canal (z = -12, flowing cleanly beneath West & East Perimeter Water-Gates at x = ±286!)
      if (Math.abs(x) < 304 && distNorthCross < 16) {
        const endCap = 1 - smoothstep(284, 304, Math.abs(x));
        const crossMask = (1 - smoothstep(6.8, 12.0, distNorthCross)) * endCap;
        if (crossMask > 0.01) {
          h = lerp(h, -3.2, crossMask);
          if (crossMask > 0.42) splat = 5;
        }
      }

      // 4c. Orthogonal Southern Cross Canal (z = +116, flowing cleanly beneath West & East Perimeter Water-Gates at x = ±286!)
      if (Math.abs(x) < 304 && distSouthCross < 16) {
        const endCap = 1 - smoothstep(284, 304, Math.abs(x));
        const crossMask = (1 - smoothstep(7.2, 12.4, distSouthCross)) * endCap;
        if (crossMask > 0.01) {
          h = lerp(h, -3.2, crossMask);
          if (crossMask > 0.42) splat = 5;
        }
      }

      // 4d. Orthogonal Mountain Feeder Streams (x = ±86, descending from Northern Waterfalls into North Cross Canal)
      for (const fx of [KIRI_ORTHOGONAL_CANALS.westFeederX, KIRI_ORTHOGONAL_CANALS.eastFeederX]) {
        if (z > -228 && z < KIRI_ORTHOGONAL_CANALS.northCrossZ + 6 && Math.abs(x - fx) < 12) {
          const cap = smoothstep(-228, -212, z);
          const streamMask = (1 - smoothstep(4.2, 8.4, Math.abs(x - fx))) * cap;
          if (streamMask > 0.01) {
            h = lerp(h, -2.6, streamMask);
            if (streamMask > 0.45) splat = 5;
          }
        }
      }

      // Orthogonal stone quay walkways immediately bordering all canals
      const borderingGrand = distGrand > 10 && distGrand < 24 && z > -102 && z < shoreZ + 6;
      const borderingNorthCross = distNorthCross > 9 && distNorthCross < 19 && Math.abs(x) < 276;
      const borderingSouthCross = distSouthCross > 9 && distSouthCross < 19 && Math.abs(x) < 276;
      if (h >= 0.4 && h <= 2.6 && (borderingGrand || borderingNorthCross || borderingSouthCross) && splat === 0) {
        splat = 2;
      }

      heights[idx] = h;
      splats[idx] = splat;
    }
  }

  return {
    sizeM,
    resolution,
    waterLevel,
    heights,
    splats,
  };
}

interface PlacementSpec {
  pieceId: KiriPieceId;
  x: number;
  z: number;
  rotDeg?: number;
  scale?: number;
  districtId: string;
  groundMode?: 'terrain' | 'water' | 'fixed';
  yOffset?: number;
  fixedY?: number;
}

/** Accurate collision radius (meters) tuned to the upgraded Kirigakure footprints */
function getFootprintRadius(pieceId: KiriPieceId, scale = 1): number {
  switch (pieceId) {
    case 'kiriMizukagePalace':
      return 17.5 * scale;
    case 'kiriAcademyCompound':
      return 12.8 * scale;
    case 'kiriHarborGuildhall':
    case 'kiriMistBathhouse':
    case 'kiriSwordsmenArmory':
    case 'kiriHozukiYukiClanHQ':
    case 'kiriMerchantArcade':
      return 7.2 * scale;
    case 'kiriCanalRowhouse':
    case 'kiriCourtyardVilla':
    case 'kiriTerraceDuplex':
    case 'kiriAnbuBarracks':
      return 5.8 * scale;
    case 'kiriTallMossTower':
    case 'kiriPlumDomeTower':
    case 'kiriBlueDomeTower':
      return 5.1 * scale;
    case 'kiriLowMossHouse':
    case 'kiriPlumDomeHouse':
    case 'kiriTeaIzakaya':
    case 'kiriScrollBookshop':
    case 'kiriApothecaryShop':
    case 'kiriHarborMarket':
      return 4.6 * scale;
    default: {
      const spec = NARUTO_PIECE_MAP[pieceId];
      if (!spec) return 5.2 * scale;
      const maxSpan = Math.max(spec.gridW, spec.gridD) * 6;
      return maxSpan * 0.48 * scale;
    }
  }
}

/** Street-frontage width (meters) for tight, coherent Kirigakure radial & orthogonal rows */
function getStreetFrontageWidth(pieceId: KiriPieceId, scale = 1): number {
  switch (pieceId) {
    case 'kiriCanalRowhouse':
    case 'kiriCourtyardVilla':
    case 'kiriTerraceDuplex':
      return 11.4 * scale;
    case 'kiriBlueDomeTower':
    case 'kiriTallMossTower':
    case 'kiriPlumDomeTower':
      return 9.6 * scale;
    case 'kiriLowMossHouse':
    case 'kiriPlumDomeHouse':
    case 'kiriTeaIzakaya':
    case 'kiriApothecaryShop':
    case 'kiriScrollBookshop':
      return 8.8 * scale;
    default:
      return 10.5 * scale;
  }
}

/**
 * Canon Kirigakure Hybrid Radial + Orthogonal Urban Masterplan Generator:
 * - Radial Concentric Ring Boulevards (R = 132, 212, 286, 362m) & Radial Spoke Avenues (±17°, ±34°, ±56°)
 *   radiating from the Mizukage Citadel Focal Apex (0, -196)
 * - Strict Orthogonal Canal Spine (Grand Canal x = 0, Cross Canals z = -12 / +116, Feeder Streams x = ±86)
 *   and Orthogonal Harbor Waterfront Grid
 * - Every building aligns accurately to its radial arc tangent, radial spoke normal, orthogonal canal quay,
 *   or inward-facing civic plaza — ZERO arbitrary rotations or blocked roadways!
 */
export function buildHiddenMistOpenWorld(): OpenWorldProject {
  const terrain = createHiddenMistTerrain();
  const placements: PlacementSpec[] = [];
  const occupied: Array<{ x: number; z: number; r: number }> = [];
  const keepClearZones: Array<{ x: number; z: number; r: number }> = [];

  const add = (spec: PlacementSpec, reserveRadius?: number) => {
    placements.push(spec);
    const r = reserveRadius ?? getFootprintRadius(spec.pieceId, spec.scale ?? 1);
    if (r > 0) {
      occupied.push({ x: spec.x, z: spec.z, r });
    }
  };

  const reserveClear = (x: number, z: number, r: number) => {
    keepClearZones.push({ x, z, r });
  };

  const isInClearCorridor = (x: number, z: number, radius: number): boolean => {
    for (let i = 0; i < keepClearZones.length; i++) {
      const c = keepClearZones[i];
      const d = radius + c.r;
      const dx = x - c.x;
      const dz = z - c.z;
      if (dx * dx + dz * dz < d * d) return true;
    }
    return false;
  };

  /** Verify dry, flat urban ground, road-corridor clearance, and zero building overlap */
  const canPlaceUrbanBuilding = (
    x: number,
    z: number,
    radius: number,
    skipRoadCheck = false,
  ): boolean => {
    const h = sampleTerrainHeight(terrain, x, z);
    if (h < 1.38 || h > 8.8) return false;
    const probe = Math.min(radius * 0.7, 6.0);
    const h1 = sampleTerrainHeight(terrain, x + probe, z);
    const h2 = sampleTerrainHeight(terrain, x - probe, z);
    const h3 = sampleTerrainHeight(terrain, x, z + probe);
    const h4 = sampleTerrainHeight(terrain, x, z - probe);
    if (Math.min(h1, h2, h3, h4) < 1.0) return false;
    if (Math.max(h1, h2, h3, h4) - Math.min(h1, h2, h3, h4) > 2.0) return false;

    // Keep EVERY concentric ring boulevard, radial spoke avenue, and orthogonal harbor street unobstructed!
    if (!skipRoadCheck && distanceToCanonRoadM(x, z) < 3.6 + radius * 0.45) {
      return false;
    }

    // Keep orthogonal canal waterways and immediate quay edge clear of dry-land blocks
    if (Math.abs(x - KIRI_ORTHOGONAL_CANALS.grandX) < 16.5 + radius * 0.5 && z > -104 && z < 246) return false;
    if (Math.abs(z - KIRI_ORTHOGONAL_CANALS.northCrossZ) < 15.5 + radius * 0.5 && Math.abs(x) < 284) return false;
    if (Math.abs(z - KIRI_ORTHOGONAL_CANALS.southCrossZ) < 15.5 + radius * 0.5 && Math.abs(x) < 284) return false;
    if (
      z > -226 &&
      z < KIRI_ORTHOGONAL_CANALS.northCrossZ + 6 &&
      (Math.abs(x - KIRI_ORTHOGONAL_CANALS.westFeederX) < 10.5 + radius * 0.5 ||
        Math.abs(x - KIRI_ORTHOGONAL_CANALS.eastFeederX) < 10.5 + radius * 0.5)
    ) {
      return false;
    }

    // Keep the entire Kirigakure Ninja Academy Campus + outer breathing buffer completely clear of crowding houses!
    if (isInsideAcademyCampus(x, z, KIRI_ACADEMY_CAMPUS_BOUNDS.bufferM + radius * 0.45)) {
      return false;
    }

    if (isInClearCorridor(x, z, radius)) return false;

    for (let i = 0; i < occupied.length; i++) {
      const o = occupied[i];
      const minDist = radius + o.r + 0.45;
      const dx = x - o.x;
      const dz = z - o.z;
      if (dx * dx + dz * dz < minDist * minDist) return false;
    }
    return true;
  };

  const tryAddBuilding = (spec: PlacementSpec, extraPad = 0, skipRoadCheck = false): boolean => {
    const r = getFootprintRadius(spec.pieceId, spec.scale ?? 1) + extraPad;
    if (!canPlaceUrbanBuilding(spec.x, spec.z, r, skipRoadCheck)) return false;
    add(spec, r);
    return true;
  };

  // =========================================================================
  // 1. 1:1 CANON MIZUKAGE CITADEL SUMMIT & GRAND APPROACH ESPLANADE
  //    Locked to KIRI_CITADEL_CANON_ORIGIN (0, 9.6, -198) in buildKirigakureCitadelCanon.ts
  // =========================================================================
  add(
    {
      pieceId: 'kiriMizukagePalace',
      x: 0,
      z: -198,
      rotDeg: 0,
      scale: 1.48,
      districtId: 'mist-citadel',
      groundMode: 'fixed',
      fixedY: 9.6,
    },
    22,
  );

  // Reserve the entire 1:1 Shonen Jump Citadel Sanctuary so procedural village blocks never clip
  // into the sweeping fortress curtain walls, 16 canon towers, foreground cottages, or mossy knolls
  reserveClear(0, -198, 56);
  reserveClear(-30, -172, 26);
  reserveClear(30, -172, 26);
  reserveClear(0, -134, 24);
  reserveClear(0, -112, 24);

  // Southern Approach Stairway connecting Grand Esplanade up toward the Citadel foothills (clear of 1:1 Citadel foreground!)
  add(
    {
      pieceId: 'kiriGrandStairway',
      x: 0,
      z: -124,
      rotDeg: 0,
      scale: 1.12,
      districtId: 'mist-citadel',
      groundMode: 'fixed',
      fixedY: 1.4,
    },
    12,
  );

  // Ceremonial Kirigakure Grand Esplanade Gate seated on dry stone paving at the foot of the Mizukage Esplanade!
  add({ pieceId: 'kiriMainGate', x: 0, z: -108, rotDeg: 0, scale: 1.15, districtId: 'mist-citadel' }, 8);

  // Hunter-Nin ANBU Garrison Barracks flanking the lower Grand Esplanade & facing INWARD (90° / -90°)
  add({ pieceId: 'kiriAnbuBarracks', x: -42, z: -124, rotDeg: 90, scale: 1.08, districtId: 'mist-citadel' });
  add({ pieceId: 'kiriAnbuBarracks', x: 42, z: -124, rotDeg: -90, scale: 1.08, districtId: 'mist-citadel' });
  add({ pieceId: 'kiriMistShrineBrazier', x: -16, z: -124, rotDeg: 0, scale: 1.12, districtId: 'mist-citadel' }, 3.5);
  add({ pieceId: 'kiriMistShrineBrazier', x: 16, z: -124, rotDeg: 0, scale: 1.12, districtId: 'mist-citadel' }, 3.5);
  add({ pieceId: 'kiriMossStoneLanterns', x: -18, z: -134, rotDeg: 0, scale: 1.06, districtId: 'mist-citadel' }, 3.5);
  add({ pieceId: 'kiriMossStoneLanterns', x: 18, z: -134, rotDeg: 0, scale: 1.06, districtId: 'mist-citadel' }, 3.5);
  add({ pieceId: 'kiriMistyPineGrove', x: -32, z: -134, rotDeg: 22, scale: 1.12, districtId: 'mist-citadel' }, 4.5);
  add({ pieceId: 'kiriMistyPineGrove', x: 32, z: -134, rotDeg: -28, scale: 1.12, districtId: 'mist-citadel' }, 4.5);

  // Twin Mountain Cliff Waterfall Aqueducts grounded cleanly at the open mouths of the West & East Feeder Streams
  // (x = ±86, z = -188 — completely clear of the Citadel's flanking karst cliffs & seated directly into the canal stream!)
  add(
    {
      pieceId: 'kiriWaterfallAqueduct',
      x: KIRI_ORTHOGONAL_CANALS.westFeederX,
      z: -188,
      rotDeg: 0,
      scale: 1.24,
      districtId: 'mist-academy',
      groundMode: 'water',
      yOffset: -0.25,
    },
    12,
  );
  add(
    {
      pieceId: 'kiriWaterfallAqueduct',
      x: KIRI_ORTHOGONAL_CANALS.eastFeederX,
      z: -188,
      rotDeg: 0,
      scale: 1.24,
      districtId: 'mist-academy',
      groundMode: 'water',
      yOffset: -0.25,
    },
    12,
  );

  // =========================================================================
  // 2. ORTHOGONAL CANALS, RING/SPOKE-ALIGNED BRIDGES, TOWER SKYBRIDGES & QUAYS
  // =========================================================================
  // Grand Central Canal (x = 0) Bridges placed at the EXACT Z where each Concentric Ring Road crosses x = 0!
  // Ring 132 -> z = -64 | Ring 212 -> z = +16 | Ring 286 -> z = +90 | Ring 362 -> z = +166 | Harbor -> z = +218
  const grandBridgeZs = [
    ...KIRI_CONCENTRIC_RINGS.map((ringR) => KIRI_RADIAL_ORIGIN.z + ringR),
    KIRI_HARBOR_ORTHO_STREETS_Z[1],
  ];
  for (const bz of grandBridgeZs) {
    add(
      {
        pieceId: 'kiriCanalBridge',
        x: 0,
        z: bz,
        rotDeg: 0,
        scale: 1.82,
        districtId: 'mist-canal',
        groundMode: 'water',
        yOffset: 0.75,
      },
      10,
    );
    reserveClear(-20, bz, 10.5);
    reserveClear(20, bz, 10.5);
  }

  // 3 Elevated Covered Mist Skybridges — strictly orthogonal (0°), anchored between matched canal towers!
  const skybridgeSpans: Array<{ z: number; westTower: KiriPieceId; eastTower: KiriPieceId }> = [
    { z: -38, westTower: 'kiriTallMossTower', eastTower: 'kiriPlumDomeTower' },
    { z: 54, westTower: 'kiriPlumDomeTower', eastTower: 'kiriTallMossTower' },
    { z: 138, westTower: 'kiriBlueDomeTower', eastTower: 'kiriTallMossTower' },
  ];
  for (const span of skybridgeSpans) {
    add(
      {
        pieceId: 'kiriMistSkybridge',
        x: 0,
        z: span.z,
        rotDeg: 0,
        scale: 1.34,
        districtId: 'mist-canal',
        groundMode: 'water',
        yOffset: 0.2,
      },
      9,
    );
    // Matched orthogonal anchor towers facing straight across the Grand Canal (90° West, -90° East)!
    add(
      {
        pieceId: span.westTower,
        x: -19.8,
        z: span.z,
        rotDeg: 90,
        scale: 1.24,
        districtId: 'mist-canal',
      },
      9.5,
    );
    reserveClear(-20, span.z, 11.5);
    add(
      {
        pieceId: span.eastTower,
        x: 19.8,
        z: span.z,
        rotDeg: -90,
        scale: 1.24,
        districtId: 'mist-canal',
      },
      9.5,
    );
    reserveClear(20, span.z, 11.5);
  }

  // Northern Cross Canal (z = -12) Orthogonal Bridges placed at the EXACT X where Radial Spokes & Ring 286 cross!
  // dz from radial origin = -12 - (-196) = 184m:
  //   Spoke ±17° -> x = ±56m | Spoke ±34° -> x = ±124m | Ring 286 intersection -> x = ±219m
  const northCrossBridgeXs = [-219, -124, -56, 56, 124, 219] as const;
  for (const bx of northCrossBridgeXs) {
    add(
      {
        pieceId: 'kiriCanalBridge',
        x: bx,
        z: KIRI_ORTHOGONAL_CANALS.northCrossZ,
        rotDeg: 90,
        scale: 1.72,
        districtId: bx < 0 ? 'mist-market' : 'mist-academy',
        groundMode: 'water',
        yOffset: 0.75,
      },
      9,
    );
    reserveClear(bx, KIRI_ORTHOGONAL_CANALS.northCrossZ - 18, 10);
    reserveClear(bx, KIRI_ORTHOGONAL_CANALS.northCrossZ + 18, 10);
  }

  // Southern Cross Canal (z = +116) Orthogonal Bridges placed at the EXACT X where Radial Spokes & Ring 362 cross!
  // dz from radial origin = 116 - (-196) = 312m:
  //   Spoke ±17° -> x = ±95m | Ring 362 intersection -> x = ±184m | Spoke ±34° -> x = ±210m (use ±95, ±184, ±246)
  const southCrossBridgeXs = [-244, -184, -95, 95, 184, 244] as const;
  for (const bx of southCrossBridgeXs) {
    add(
      {
        pieceId: 'kiriCanalBridge',
        x: bx,
        z: KIRI_ORTHOGONAL_CANALS.southCrossZ,
        rotDeg: 90,
        scale: 1.72,
        districtId: 'mist-residential',
        groundMode: 'water',
        yOffset: 0.75,
      },
      9,
    );
    reserveClear(bx, KIRI_ORTHOGONAL_CANALS.southCrossZ - 18, 10);
    reserveClear(bx, KIRI_ORTHOGONAL_CANALS.southCrossZ + 18, 10);
  }

  // Orthogonal Feeder Stream Bridges (x = ±86) where Inner Civic Ring (R=132 -> z = -96) & Spoke ±56° (z = -138) cross!
  for (const fx of [KIRI_ORTHOGONAL_CANALS.westFeederX, KIRI_ORTHOGONAL_CANALS.eastFeederX]) {
    for (const fz of [-138, -96]) {
      add(
        {
          pieceId: 'kiriCanalBridge',
          x: fx,
          z: fz,
          rotDeg: 0,
          scale: 1.32,
          districtId: fx < 0 ? 'mist-market' : 'mist-academy',
          groundMode: 'water',
          yOffset: 0.65,
        },
        7,
      );
      reserveClear(fx - 13, fz, 7.5);
      reserveClear(fx + 13, fz, 7.5);
    }
  }

  // Strict Orthogonal Stone Canal Quay Walls lining BOTH straight banks of the Grand Central Canal (x = ±14.3)
  for (const qz of [-88, -50, -28, 34, 54, 72, 138, 186, 202, 228]) {
    add(
      {
        pieceId: 'kiriCanalQuayWall',
        x: -14.3,
        z: qz,
        rotDeg: 90,
        scale: 1.02,
        districtId: 'mist-canal',
        groundMode: 'water',
        yOffset: -0.75,
      },
      4,
    );
    add(
      {
        pieceId: 'kiriCanalQuayWall',
        x: 14.3,
        z: qz,
        rotDeg: -90,
        scale: 1.02,
        districtId: 'mist-canal',
        groundMode: 'water',
        yOffset: -0.75,
      },
      4,
    );
  }

  // Orthogonal Harbor Waterfront Stone Quay Embankments facing South (0°) into the Harbor Bay
  for (const qx of [-194, -166, -138, -110, -82, -54, -30, 30, 54, 82, 110, 138, 166, 194]) {
    add(
      {
        pieceId: 'kiriCanalQuayWall',
        x: qx,
        z: harborShorelineZ(qx) + 1.5,
        rotDeg: 0,
        scale: 1.12,
        districtId: 'mist-harbor',
        groundMode: 'water',
        yOffset: -0.75,
      },
      4,
    );
  }

  // Small Kirigakure Fishing Boats navigating the central Grand Canal lane & Cross-Waterways!
  // Centered in open channel stretches (x in [-1.6, 1.6]) so moored bank skiffs at x = ±5.35 NEVER collide.
  const boatSpecs: Array<[number, number, number]> = [
    // Grand Central Canal (x = 0) — slender canal boats & fishing skiffs navigating center lane
    [-0.9, -86, 88],
    [1.1, -46, -88],
    [-1.0, -22, 92],
    [0.9, 34, -89],
    [0.8, 58, -90],
    [-1.1, 72, 90],
    [1.0, 102, -87],
    [0.8, 138, -89],
    [-0.9, 150, 91],
    [1.1, 184, -88],
    [-0.8, 204, 89],
    // North & South Cross Canals
    [-174, KIRI_ORTHOGONAL_CANALS.northCrossZ, 6],
    [-90, KIRI_ORTHOGONAL_CANALS.northCrossZ, 0],
    [90, KIRI_ORTHOGONAL_CANALS.northCrossZ, 180],
    [174, KIRI_ORTHOGONAL_CANALS.northCrossZ, 174],
    [-168, KIRI_ORTHOGONAL_CANALS.southCrossZ, 0],
    [-46, KIRI_ORTHOGONAL_CANALS.southCrossZ, 180],
    [46, KIRI_ORTHOGONAL_CANALS.southCrossZ, 0],
    [140, KIRI_ORTHOGONAL_CANALS.southCrossZ, 180],
    // Harbor Bay & Sea-Gate approaches
    [-18, 266, 18],
    [22, 264, 158],
    [-68, 336, 24],
    [64, 332, 156],
    [-5, 326, 94],
  ];
  for (const [bx, bz, rot] of boatSpecs) {
    if (sampleTerrainHeight(terrain, bx, bz) > -0.45) continue;
    add(
      {
        pieceId: 'kiriCanalBoat',
        x: bx,
        z: bz,
        rotDeg: rot,
        scale: Math.abs(bx) < 6 && bz < 220 ? 0.72 : 0.95,
        districtId: bz > 236 ? 'mist-harbor' : 'mist-canal',
        groundMode: 'water',
        yOffset: -0.06,
      },
      2.6,
    );
  }

  // Grand Canal Mooring Pilings, Fish Barrels, Coiled Ropes & Canal Reed Clusters tucked cleanly BETWEEN wooden docks!
  const grandReedDockSpots: Array<[number, number, number]> = [
    [-12.8, -90, 90],
    [12.8, -56, -90],
    [-12.8, -30, 90],
    [-12.8, 35, 90],
    [12.8, 59, -90],
    [-12.8, 85, 90],
    [12.8, 95, -90],
    [-12.8, 144, 90],
    [12.8, 174, -90],
    [-12.8, 192, 90],
  ];
  for (const [rx, rz, rot] of grandReedDockSpots) {
    add(
      {
        pieceId: 'kiriCanalReedDockProps',
        x: rx,
        z: rz,
        rotDeg: rot,
        scale: 0.92,
        districtId: 'mist-canal',
        groundMode: 'water',
        yOffset: -0.14,
      },
      2.0,
    );
  }

  // Orthogonal Canal-Stilt Fisherman Houses perched over the water's edge mid-span between Cross-Canal bridges & roads!
  for (const sx of [-240, -172, -90, 90, 172, 240]) {
    const sz = KIRI_ORTHOGONAL_CANALS.northCrossZ - 8.2;
    if (distanceToCanonRoadM(sx, sz) < 5.0) continue;
    add(
      {
        pieceId: 'kiriStiltCanalHouse',
        x: sx,
        z: sz,
        rotDeg: 0,
        scale: 1.02,
        districtId: 'mist-residential',
        groundMode: 'water',
        yOffset: 0.12,
      },
      4.8,
    );
  }
  for (const sx of [-214, -140, -48, 48, 140, 214]) {
    const szN = KIRI_ORTHOGONAL_CANALS.southCrossZ - 8.2;
    if (distanceToCanonRoadM(sx, szN) >= 5.0) {
      add(
        {
          pieceId: 'kiriStiltCanalHouse',
          x: sx,
          z: szN,
          rotDeg: 0,
          scale: 1.02,
          districtId: 'mist-residential',
          groundMode: 'water',
          yOffset: 0.12,
        },
        4.8,
      );
    }
    const szS = KIRI_ORTHOGONAL_CANALS.southCrossZ + 8.2;
    if (distanceToCanonRoadM(sx, szS) >= 5.0) {
      add(
        {
          pieceId: 'kiriStiltCanalHouse',
          x: sx,
          z: szS,
          rotDeg: 180,
          scale: 1.02,
          districtId: 'mist-residential',
          groundMode: 'water',
          yOffset: 0.12,
        },
        4.8,
      );
    }
  }

  // =========================================================================
  // 3. HARBOR & FORTIFIED MARITIME SEA-GATE (Orthogonal Waterfront & Piers!)
  // =========================================================================
  add(
    {
      pieceId: 'kiriSeaGateLighthouse',
      x: 0,
      z: 290,
      rotDeg: 0,
      scale: 1.56,
      districtId: 'mist-harbor',
      groundMode: 'water',
      yOffset: -0.35,
    },
    14,
  );

  // West Breakwater Inner Garrison (tucked cleanly INSIDE the continuous AAA Perimeter Fortress Seawall!)
  add({ pieceId: 'kiriPlumDomeTower', x: -58, z: 278, rotDeg: 180, scale: 1.2, districtId: 'mist-harbor' });
  add({ pieceId: 'kiriAnbuBarracks', x: -82, z: 280, rotDeg: 180, scale: 1.08, districtId: 'mist-harbor' });
  add({ pieceId: 'kiriTallMossTower', x: -108, z: 281, rotDeg: 180, scale: 1.24, districtId: 'mist-harbor' });
  add({ pieceId: 'kiriLowMossHouse', x: -70, z: 284, rotDeg: 180, scale: 1.0, districtId: 'mist-harbor' });
  add({ pieceId: 'kiriCanalRowhouse', x: -124, z: 283, rotDeg: 180, scale: 1.0, districtId: 'mist-harbor' });
  add({ pieceId: 'kiriMistShrineBrazier', x: -34, z: 281, rotDeg: 0, scale: 1.15, districtId: 'mist-harbor' }, 3.5);
  add({ pieceId: 'kiriMistyPineGrove', x: -94, z: 286, rotDeg: 25, scale: 1.22, districtId: 'mist-harbor' }, 4.5);

  // East Lighthouse Bluff Inner Garrison (tucked cleanly INSIDE the continuous AAA Perimeter Fortress Seawall!)
  add({ pieceId: 'kiriTallMossTower', x: 58, z: 273, rotDeg: 180, scale: 1.26, districtId: 'mist-harbor' });
  add({ pieceId: 'kiriBlueDomeTower', x: 82, z: 272, rotDeg: 180, scale: 1.18, districtId: 'mist-harbor' });
  add({ pieceId: 'kiriPlumDomeHouse', x: 104, z: 275, rotDeg: 180, scale: 1.02, districtId: 'mist-harbor' });
  add({ pieceId: 'kiriTerraceDuplex', x: 124, z: 277, rotDeg: 180, scale: 1.0, districtId: 'mist-harbor' });
  add({ pieceId: 'kiriMossStoneLanterns', x: 46, z: 275, rotDeg: 0, scale: 1.08, districtId: 'mist-harbor' }, 3.5);
  add({ pieceId: 'kiriMistyPineGrove', x: 92, z: 276, rotDeg: -22, scale: 1.2, districtId: 'mist-harbor' }, 4.5);

  // 8 Orthogonal Timber Harbor Piers extending strictly South (rotDeg = 0°) into Harbor Bay!
  for (const px of [-174, -130, -86, -44, 48, 92, 136, 178]) {
    add(
      {
        pieceId: 'kiriMistHarborPier',
        x: px,
        z: harborShorelineZ(px) + 5.6,
        rotDeg: 0,
        scale: 1.12,
        districtId: 'mist-harbor',
        groundMode: 'water',
        yOffset: 0.1,
      },
      5,
    );
  }

  // Orthogonal Harbor Waterfront Promenade (EVERY building faces SOUTH = 0° directly onto the quays & piers!)
  const harborFrontBuildings: Array<[number, KiriPieceId, number]> = [
    [-192, 'kiriTeaIzakaya', 1.04],
    [-174, 'kiriCanalRowhouse', 1.04],
    [-152, 'kiriHarborMarket', 1.06],
    [-112, 'kiriMerchantArcade', 1.04],
    [-90, 'kiriHarborMarket', 1.06],
    [-48, 'kiriHarborGuildhall', 1.12],
    [48, 'kiriTeaIzakaya', 1.08],
    [90, 'kiriHarborGuildhall', 1.1],
    [114, 'kiriHarborMarket', 1.06],
    [154, 'kiriScrollBookshop', 1.06],
    [176, 'kiriCanalRowhouse', 1.04],
    [194, 'kiriPlumDomeHouse', 1.04],
  ];
  for (const [hx, pid, sc] of harborFrontBuildings) {
    add({
      pieceId: pid,
      x: hx,
      z: 226,
      rotDeg: 0,
      scale: sc,
      districtId: 'mist-harbor',
    });
  }

  for (const [rx, rot] of [
    [-66, 15],
    [-26, -18],
    [28, 20],
    [68, -12],
  ] as const) {
    const rz = harborShorelineZ(rx) + 8.5;
    if (sampleTerrainHeight(terrain, rx, rz) > -0.45) continue;
    add(
      {
        pieceId: 'kiriCanalReedDockProps',
        x: rx,
        z: rz,
        rotDeg: rot,
        scale: 1.12,
        districtId: 'mist-harbor',
        groundMode: 'water',
        yOffset: -0.05,
      },
      3,
    );
  }

  // =========================================================================
  // 4. CIVIC PLAZAS ALONG THE INNER RADIAL NETWORK (Inward-Facing Compounds!)
  // =========================================================================
  // 4A. West Bazaar Quarter Courtyard (anchored on West Spoke -34° & Inner Ring, centered at -126, -74)
  reserveClear(-126, -74, 22);
  add({ pieceId: 'kiriHarborGuildhall', x: -126, z: -94, rotDeg: 0, scale: 1.2, districtId: 'mist-market' });
  add({ pieceId: 'kiriMerchantArcade', x: -104, z: -74, rotDeg: -90, scale: 1.08, districtId: 'mist-market' });
  add({ pieceId: 'kiriMerchantArcade', x: -148, z: -74, rotDeg: 90, scale: 1.08, districtId: 'mist-market' });
  add({ pieceId: 'kiriScrollBookshop', x: -110, z: -54, rotDeg: 180, scale: 1.06, districtId: 'mist-market' });
  add({ pieceId: 'kiriTeaIzakaya', x: -142, z: -54, rotDeg: 180, scale: 1.06, districtId: 'mist-market' });
  add({ pieceId: 'kiriApothecaryShop', x: -106, z: -94, rotDeg: 0, scale: 1.04, districtId: 'mist-market' });
  add({ pieceId: 'kiriHarborMarket', x: -146, z: -94, rotDeg: 0, scale: 1.04, districtId: 'mist-market' });
  add({ pieceId: 'kiriMossStoneLanterns', x: -126, z: -74, rotDeg: 0, scale: 1.15, districtId: 'mist-market' }, 3.5);

  // 4B. Spacious East Kirigakure Ninja Academy Sanctuary (centered at +138, -80, 76m × 72m walled campus!)
  //     Main Academy Hall sits proudly at the northern head overlooking the swing lawn, outdoor study pavilion,
  //     water-walking pool, sparring ring & kunai target range (built in buildKirigakureAcademyCampus.ts).
  //     Non-school civic buildings are set cleanly outside the campus breathing buffer!
  reserveClear(138, -80, 44);
  reserveClear(138, -36, 16);
  add({ pieceId: 'kiriAcademyCompound', x: 138, z: -101, rotDeg: 0, scale: 1.24, districtId: 'mist-academy' }, 18);
  add({ pieceId: 'kiriMistShrineBrazier', x: 138, z: -34, rotDeg: 0, scale: 1.12, districtId: 'mist-academy' }, 3.5);
  // Relocated East Ward Civic Landmarks cleanly outside the Academy Campus buffer
  add({ pieceId: 'kiriSwordsmenArmory', x: 206, z: -76, rotDeg: -90, scale: 1.14, districtId: 'mist-academy' });
  add({ pieceId: 'kiriMistBathhouse', x: 206, z: -104, rotDeg: -90, scale: 1.12, districtId: 'mist-academy' });
  add({ pieceId: 'kiriScrollBookshop', x: 112, z: 16, rotDeg: 180, scale: 1.06, districtId: 'mist-academy' });
  add({ pieceId: 'kiriApothecaryShop', x: 170, z: 16, rotDeg: 180, scale: 1.06, districtId: 'mist-academy' });

  // 4C. NW Hōzuki Clan Fortress & Courtyard (inward-facing noble estate)
  reserveClear(-180, -170, 14);
  add({ pieceId: 'kiriHozukiYukiClanHQ', x: -180, z: -188, rotDeg: 0, scale: 1.28, districtId: 'mist-academy' }, 11);
  add({ pieceId: 'kiriCourtyardVilla', x: -208, z: -172, rotDeg: 90, scale: 1.1, districtId: 'mist-academy' });
  add({ pieceId: 'kiriCourtyardVilla', x: -152, z: -172, rotDeg: -90, scale: 1.1, districtId: 'mist-academy' });
  add({ pieceId: 'kiriTerraceDuplex', x: -180, z: -150, rotDeg: 180, scale: 1.06, districtId: 'mist-academy' });
  add({ pieceId: 'kiriTallMossTower', x: -156, z: -206, rotDeg: 0, scale: 1.22, districtId: 'mist-academy' });
  add({ pieceId: 'kiriPlumDomeTower', x: -204, z: -204, rotDeg: 0, scale: 1.22, districtId: 'mist-academy' });

  // 4D. NE Yuki Clan Highland Estate (inward-facing noble estate)
  reserveClear(172, -174, 14);
  add({ pieceId: 'kiriHozukiYukiClanHQ', x: 172, z: -194, rotDeg: 0, scale: 1.26, districtId: 'mist-academy' }, 11);
  add({ pieceId: 'kiriCourtyardVilla', x: 200, z: -176, rotDeg: -90, scale: 1.1, districtId: 'mist-academy' });
  add({ pieceId: 'kiriCourtyardVilla', x: 144, z: -176, rotDeg: 90, scale: 1.1, districtId: 'mist-academy' });
  add({ pieceId: 'kiriCourtyardVilla', x: 172, z: -154, rotDeg: 180, scale: 1.06, districtId: 'mist-academy' });
  add({ pieceId: 'kiriBlueDomeTower', x: 148, z: -212, rotDeg: 0, scale: 1.24, districtId: 'mist-academy' });
  add({ pieceId: 'kiriTallMossTower', x: 196, z: -210, rotDeg: 0, scale: 1.24, districtId: 'mist-academy' });

  // 4E. West & East Mid-City Radial Node Plazas (Bathhouse & Market facing radially onto Ring 286m!)
  const westNode = fromKiriRadialCoords(272, -34);
  reserveClear(westNode.x, westNode.z, 12);
  add({
    pieceId: 'kiriMistBathhouse',
    x: fromKiriRadialCoords(260, -34).x,
    z: fromKiriRadialCoords(260, -34).z,
    rotDeg: -34,
    scale: 1.06,
    districtId: 'mist-residential',
  });
  add(
    {
      pieceId: 'kiriMossStoneLanterns',
      x: westNode.x,
      z: westNode.z,
      rotDeg: -34,
      scale: 1.08,
      districtId: 'mist-residential',
    },
    3.5,
  );

  const eastNode = fromKiriRadialCoords(272, 34);
  reserveClear(eastNode.x, eastNode.z, 12);
  add({
    pieceId: 'kiriHarborMarket',
    x: fromKiriRadialCoords(260, 34).x,
    z: fromKiriRadialCoords(260, 34).z,
    rotDeg: 34,
    scale: 1.06,
    districtId: 'mist-residential',
  });
  add(
    {
      pieceId: 'kiriMossStoneLanterns',
      x: eastNode.x,
      z: eastNode.z,
      rotDeg: 34,
      scale: 1.08,
      districtId: 'mist-residential',
    },
    3.5,
  );

  // =========================================================================
  // 5. STRICT ORTHOGONAL GRAND CANAL & CROSS-CANAL WATERFRONT PROMENADES
  // =========================================================================
  // Grand Central Canal (x = 0) straight waterfront rows: West bank faces 90° East, East bank faces -90° West!
  // Stepped height progression & tight center-to-center spacing create continuous roof-to-roof shinobi parkour runs!
  const canalFrontWest: Array<[number, KiriPieceId, number]> = [
    [-90, 'kiriTallMossTower', 1.16],
    [-78, 'kiriCanalRowhouse', 1.02],
    [-51, 'kiriHarborMarket', 1.02],
    [-25, 'kiriPlumDomeHouse', 1.02],
    [32, 'kiriHarborMarket', 1.02],
    [42, 'kiriTeaIzakaya', 1.02],
    [68, 'kiriPlumDomeHouse', 1.02],
    [78, 'kiriHarborMarket', 1.02],
    [102, 'kiriCanalRowhouse', 1.02],
    [152, 'kiriCanalRowhouse', 1.02],
    [180, 'kiriLowMossHouse', 1.0],
    [190, 'kiriTeaIzakaya', 1.02],
    [201, 'kiriPlumDomeHouse', 1.02],
  ];
  const canalFrontEast: Array<[number, KiriPieceId, number]> = [
    [-88, 'kiriPlumDomeTower', 1.16],
    [-51, 'kiriCanalRowhouse', 1.02],
    [-25, 'kiriLowMossHouse', 1.02],
    [32, 'kiriTeaIzakaya', 1.02],
    [42, 'kiriHarborMarket', 1.02],
    [68, 'kiriBlueDomeTower', 1.14],
    [78, 'kiriPlumDomeHouse', 1.02],
    [102, 'kiriHarborMarket', 1.02],
    [152, 'kiriTerraceDuplex', 1.02],
    [180, 'kiriTeaIzakaya', 1.02],
    [190, 'kiriLowMossHouse', 1.0],
    [201, 'kiriPlumDomeHouse', 1.02],
  ];
  for (const [cz, pid, sc] of canalFrontWest) {
    tryAddBuilding({
      pieceId: pid,
      x: -24.5,
      z: cz,
      rotDeg: 90,
      scale: sc,
      districtId: 'mist-canal',
    });
  }
  for (const [cz, pid, sc] of canalFrontEast) {
    tryAddBuilding({
      pieceId: pid,
      x: 24.5,
      z: cz,
      rotDeg: -90,
      scale: sc,
      districtId: 'mist-canal',
    });
  }

  // =========================================================================
  // 5B. DEDICATED STEPPED ROOFTOP PARKOUR CORRIDORS (Tight Parallel Back-Alley Rows)
  //     Orthogonal twin-row blocks flanking the Grand Canal & Bazaar Quarter so shinobi
  //     can chain effortless roof-to-roof leaps, angled ramps, and elevated alley catwalks!
  // =========================================================================
  const westParkourSpine: Array<[number, number, KiriPieceId, number, number]> = [
    // Inner West back-alley row (x = -38.5) running parallel to Canal Front West (x = -24.5):
    // creates crisp 6–7m overhead alley catwalks & 1.8–3.5m N-S roof jumps!
    [-38.5, 31, 'kiriApothecaryShop', -90, 1.0],
    [-38.5, 42, 'kiriPlumDomeHouse', -90, 1.02],
    [-38.5, 53.5, 'kiriLowMossHouse', -90, 1.0],
    [-38.5, 65, 'kiriTeaIzakaya', -90, 1.02],
    [-38.5, 76.5, 'kiriCanalRowhouse', -90, 1.0],
    [-38.5, 101, 'kiriLowMossHouse', -90, 1.0],
    // Third-tier West terrace row (x = -52.5) stepping smoothly between Spoke -17° and Back-Alley!
    [-52.5, 38, 'kiriLowMossHouse', 90, 1.0],
    [-52.5, 49.5, 'kiriTeaIzakaya', 90, 1.0],
    [-52.5, 61, 'kiriPlumDomeHouse', 90, 1.02],
    [-52.5, 73, 'kiriLowMossHouse', 90, 1.0],
    // South Canal-West parkour block (z = 148..204)
    [-38.5, 150, 'kiriLowMossHouse', -90, 1.0],
    [-38.5, 180, 'kiriPlumDomeHouse', -90, 1.0],
    [-38.5, 191, 'kiriLowMossHouse', -90, 1.0],
    [-38.5, 202, 'kiriTeaIzakaya', -90, 1.0],
  ];
  for (const [px, pz, pid, rot, sc] of westParkourSpine) {
    tryAddBuilding({
      pieceId: pid,
      x: px,
      z: pz,
      rotDeg: rot,
      scale: sc,
      districtId: 'mist-parkour',
    });
  }

  const eastParkourSpine: Array<[number, number, KiriPieceId, number, number]> = [
    // Inner East back-alley row (x = +38.5) mirroring the tight shinobi roof alleys (south of North Cross Canal, clear of Academy!)
    [38.5, 31, 'kiriLowMossHouse', 90, 1.0],
    [38.5, 42, 'kiriTeaIzakaya', 90, 1.02],
    [38.5, 53.5, 'kiriPlumDomeHouse', 90, 1.0],
    [38.5, 65, 'kiriLowMossHouse', 90, 1.0],
    [38.5, 76.5, 'kiriCanalRowhouse', 90, 1.0],
    [38.5, 101, 'kiriTeaIzakaya', 90, 1.0],
    // Third-tier East terrace row (x = +52.5)
    [52.5, 38, 'kiriPlumDomeHouse', -90, 1.0],
    [52.5, 49.5, 'kiriLowMossHouse', -90, 1.0],
    [52.5, 61, 'kiriTeaIzakaya', -90, 1.02],
    [52.5, 73, 'kiriPlumDomeHouse', -90, 1.0],
    // South Canal-East parkour block
    [38.5, 150, 'kiriTeaIzakaya', 90, 1.0],
    [38.5, 180, 'kiriLowMossHouse', 90, 1.0],
    [38.5, 191, 'kiriPlumDomeHouse', 90, 1.0],
    [38.5, 202, 'kiriLowMossHouse', 90, 1.0],
  ];
  for (const [px, pz, pid, rot, sc] of eastParkourSpine) {
    tryAddBuilding({
      pieceId: pid,
      x: px,
      z: pz,
      rotDeg: rot,
      scale: sc,
      districtId: 'mist-canal',
    });
  }

  // Dedicated West & East Residential Ward Mid-Block Rooftop Parkour Clusters:
  // Stepped orthogonal townhouse rows tucked between concentric rings & radial spokes so
  // ninjas can chain uninterrupted plank, rope, and narrow-bridge leaps across entire wards!
  const residentialParkourBlocks: Array<[number, number, KiriPieceId, number, number, string]> = [
    // West Residential Ward (between Ring 212 & Ring 286, framing mist-residential!)
    [-112, 34, 'kiriLowMossHouse', 0, 1.0, 'mist-residential'],
    [-123, 34, 'kiriTeaIzakaya', 0, 1.0, 'mist-residential'],
    [-133.5, 34, 'kiriPlumDomeHouse', 0, 1.0, 'mist-residential'],
    [-145, 34, 'kiriLowMossHouse', 0, 1.0, 'mist-residential'],
    [-112, 47.5, 'kiriTeaIzakaya', 180, 1.0, 'mist-residential'],
    [-123, 47.5, 'kiriPlumDomeHouse', 180, 1.0, 'mist-residential'],
    [-134.5, 47.5, 'kiriCanalRowhouse', 180, 0.98, 'mist-residential'],
    [-146.5, 47.5, 'kiriTeaIzakaya', 180, 1.0, 'mist-residential'],
    [-116, 61, 'kiriPlumDomeHouse', 0, 1.0, 'mist-residential'],
    [-127.5, 61, 'kiriLowMossHouse', 0, 1.0, 'mist-residential'],
    [-138.5, 61, 'kiriTeaIzakaya', 0, 1.0, 'mist-residential'],
    [-149, 61, 'kiriPlumDomeHouse', 0, 1.0, 'mist-residential'],
    [-120, 74.5, 'kiriLowMossHouse', 180, 1.0, 'mist-residential'],
    [-131, 74.5, 'kiriCanalRowhouse', 180, 0.98, 'mist-residential'],
    [-143, 74.5, 'kiriLowMossHouse', 180, 1.0, 'mist-residential'],
    // East Residential Ward mirror cluster (south of North Cross Canal, well clear of Ninja Academy!)
    [112, 34, 'kiriTeaIzakaya', 0, 1.0, 'mist-residential'],
    [123, 34, 'kiriLowMossHouse', 0, 1.0, 'mist-residential'],
    [134, 34, 'kiriPlumDomeHouse', 0, 1.0, 'mist-residential'],
    [145.5, 34, 'kiriTeaIzakaya', 0, 1.0, 'mist-residential'],
    [112, 47.5, 'kiriPlumDomeHouse', 180, 1.0, 'mist-residential'],
    [123.5, 47.5, 'kiriCanalRowhouse', 180, 0.98, 'mist-residential'],
    [135.5, 47.5, 'kiriLowMossHouse', 180, 1.0, 'mist-residential'],
    [146.5, 47.5, 'kiriPlumDomeHouse', 180, 1.0, 'mist-residential'],
    [116, 61, 'kiriLowMossHouse', 0, 1.0, 'mist-residential'],
    [127, 61, 'kiriTeaIzakaya', 0, 1.0, 'mist-residential'],
    [138, 61, 'kiriPlumDomeHouse', 0, 1.0, 'mist-residential'],
    [149, 61, 'kiriLowMossHouse', 0, 1.0, 'mist-residential'],
    [120, 74.5, 'kiriTeaIzakaya', 180, 1.0, 'mist-residential'],
    [131.5, 74.5, 'kiriPlumDomeHouse', 180, 1.0, 'mist-residential'],
    [143, 74.5, 'kiriLowMossHouse', 180, 1.0, 'mist-residential'],
  ];
  for (const [px, pz, pid, rot, sc, did] of residentialParkourBlocks) {
    tryAddBuilding({
      pieceId: pid,
      x: px,
      z: pz,
      rotDeg: rot,
      scale: sc,
      districtId: did,
    });
  }

  // =========================================================================
  // 6. CANON RADIAL RING + SPOKE + ORTHOGONAL RESIDENTIAL BLOCK GENERATOR
  // =========================================================================
  const rng = createSeededRng(73421);

  type BlockZone = 'canalFront' | 'radialRing' | 'spokeAve' | 'gardenRing' | 'harborOrtho' | 'clanTerrace';

  const pickPieceForZone = (zone: BlockZone, isCorner: boolean): { pieceId: KiriPieceId; scale: number } => {
    const r = rng();
    // Canon Kirigakure corner towers anchor intersections between Concentric Ring Boulevards & Radial Spokes!
    if (isCorner && zone !== 'clanTerrace' && r < 0.56) {
      if (r < 0.24) return { pieceId: 'kiriBlueDomeTower', scale: 1.06 + rng() * 0.14 };
      if (r < 0.40) return { pieceId: 'kiriTallMossTower', scale: 1.06 + rng() * 0.14 };
      return { pieceId: 'kiriPlumDomeTower', scale: 1.05 + rng() * 0.14 };
    }
    if (zone === 'clanTerrace') {
      if (r < 0.44) return { pieceId: 'kiriCourtyardVilla', scale: 0.96 + rng() * 0.12 };
      if (r < 0.70) return { pieceId: 'kiriTerraceDuplex', scale: 0.96 + rng() * 0.1 };
      if (r < 0.85) return { pieceId: 'kiriLowMossHouse', scale: 0.98 + rng() * 0.1 };
      return { pieceId: 'kiriPlumDomeHouse', scale: 0.98 + rng() * 0.1 };
    }
    if (zone === 'canalFront') {
      if (r < 0.34) return { pieceId: 'kiriCanalRowhouse', scale: 0.96 + rng() * 0.08 };
      if (r < 0.58) return { pieceId: 'kiriPlumDomeHouse', scale: 0.96 + rng() * 0.1 };
      if (r < 0.78) return { pieceId: 'kiriLowMossHouse', scale: 0.96 + rng() * 0.1 };
      if (r < 0.90) return { pieceId: 'kiriTerraceDuplex', scale: 0.96 + rng() * 0.08 };
      return { pieceId: 'kiriTeaIzakaya', scale: 0.98 + rng() * 0.06 };
    }
    if (zone === 'harborOrtho') {
      if (r < 0.34) return { pieceId: 'kiriCanalRowhouse', scale: 0.95 + rng() * 0.08 };
      if (r < 0.60) return { pieceId: 'kiriLowMossHouse', scale: 0.95 + rng() * 0.1 };
      if (r < 0.80) return { pieceId: 'kiriPlumDomeHouse', scale: 0.95 + rng() * 0.1 };
      if (r < 0.92) return { pieceId: 'kiriTerraceDuplex', scale: 0.95 + rng() * 0.08 };
      return { pieceId: 'kiriTeaIzakaya', scale: 0.98 + rng() * 0.06 };
    }
    if (zone === 'gardenRing') {
      if (r < 0.28) return { pieceId: 'kiriCourtyardVilla', scale: 0.94 + rng() * 0.1 };
      if (r < 0.56) return { pieceId: 'kiriLowMossHouse', scale: 0.95 + rng() * 0.1 };
      if (r < 0.78) return { pieceId: 'kiriPlumDomeHouse', scale: 0.95 + rng() * 0.1 };
      if (r < 0.92) return { pieceId: 'kiriTerraceDuplex', scale: 0.96 + rng() * 0.08 };
      return { pieceId: 'kiriTeaIzakaya', scale: 0.96 + rng() * 0.08 };
    }
    // radialRing & spokeAve: stepped low/mid-rise Kirigakure urban fabric for seamless rooftop parkour runs!
    if (r < 0.30) return { pieceId: 'kiriPlumDomeHouse', scale: 0.95 + rng() * 0.1 };
    if (r < 0.58) return { pieceId: 'kiriLowMossHouse', scale: 0.95 + rng() * 0.1 };
    if (r < 0.78) return { pieceId: 'kiriCanalRowhouse', scale: 0.95 + rng() * 0.08 };
    if (r < 0.90) return { pieceId: 'kiriTerraceDuplex', scale: 0.95 + rng() * 0.08 };
    if (r < 0.96) return { pieceId: 'kiriTeaIzakaya', scale: 0.96 + rng() * 0.06 };
    return { pieceId: 'kiriApothecaryShop', scale: 0.96 + rng() * 0.06 };
  };

  /**
   * Places a Concentric Radial Ring Boulevard row centered on the Mizukage Citadel (0, -196).
   * - side === 'inner' (r = ringR - setback): EVERY building's +Z front faces radially OUTWARD (+angleDeg) onto the ring road!
   * - side === 'outer' (r = ringR + setback): EVERY building's +Z front faces radially INWARD (angleDeg + 180°) onto the ring road!
   */
  const placeConcentricRingRow = (
    ringR: number,
    side: 'inner' | 'outer',
    angleMinDeg: number,
    angleMaxDeg: number,
    zone: BlockZone,
    setback = 10.6,
  ) => {
    const rowR = side === 'inner' ? ringR - setback : ringR + setback;
    if (rowR < 60) return;
    let ang = angleMinDeg;
    while (ang <= angleMaxDeg) {
      // Detect radial spoke intersection corners for tall Kirigakure corner towers
      let nearSpoke = false;
      for (const sp of KIRI_RADIAL_SPOKE_ANGLES_DEG) {
        const arcDist = Math.abs((ang - sp) * (Math.PI / 180) * rowR);
        if (arcDist > 7 && arcDist < 17) {
          nearSpoke = true;
          break;
        }
      }

      const pos = fromKiriRadialCoords(rowR, ang);
      const districtId =
        pos.z > 125 ? 'mist-harbor' : pos.z < -20 ? (pos.x < 0 ? 'mist-market' : 'mist-academy') : 'mist-residential';
      const rotDeg = Math.round(normalizeAngleDeg(side === 'inner' ? ang : ang + 180));

      const gapRoll = rng();
      if (gapRoll < 0.065) {
        const isPine = gapRoll < 0.035;
        tryAddBuilding(
          {
            pieceId: isPine ? 'kiriMistyPineGrove' : 'kiriMossStoneLanterns',
            x: pos.x,
            z: pos.z,
            rotDeg,
            scale: 1.0,
            districtId,
          },
          isPine ? 3.2 : 0.4,
        );
        ang += (10.5 / rowR) * (180 / Math.PI);
        continue;
      }

      const picked = pickPieceForZone(zone, nearSpoke);
      const sc = Number(picked.scale.toFixed(2));
      const w = getStreetFrontageWidth(picked.pieceId, sc);
      tryAddBuilding({
        pieceId: picked.pieceId,
        x: pos.x,
        z: pos.z,
        rotDeg,
        scale: sc,
        districtId,
      });
      ang += ((w + 0.62 + rng() * 0.48) / rowR) * (180 / Math.PI);
    }
  };

  /**
   * Places a Radial Spoke Avenue row radiating cleanly outward from the Mizukage Citadel (0, -196).
   * - side === 'left' (-perp): EVERY building's +Z front faces perpendicularly INWARD (spokeDeg + 90°) onto the spoke!
   * - side === 'right' (+perp): EVERY building's +Z front faces perpendicularly INWARD (spokeDeg - 90°) onto the spoke!
   */
  const placeRadialSpokeRow = (
    spokeDeg: number,
    side: 'left' | 'right',
    rMin: number,
    rMax: number,
    zone: BlockZone,
    setback = 10.6,
  ) => {
    const rad = (spokeDeg * Math.PI) / 180;
    const sinA = Math.sin(rad);
    const cosA = Math.cos(rad);
    // perpPos = (cosA, -sinA) is +90° from ray; left = -perpPos (faces spokeDeg + 90°), right = +perpPos (faces spokeDeg - 90°)
    const sign = side === 'left' ? -1 : 1;
    const rotDeg = Math.round(normalizeAngleDeg(side === 'left' ? spokeDeg + 90 : spokeDeg - 90));

    let dist = rMin;
    while (dist <= rMax) {
      let nearRing = false;
      for (const ringR of KIRI_CONCENTRIC_RINGS) {
        const dRing = Math.abs(dist - ringR);
        if (dRing > 7 && dRing < 17) {
          nearRing = true;
          break;
        }
      }

      const x = KIRI_RADIAL_ORIGIN.x + sinA * dist + sign * cosA * setback;
      const z = KIRI_RADIAL_ORIGIN.z + cosA * dist - sign * sinA * setback;
      const districtId =
        z > 125 ? 'mist-harbor' : z < -20 ? (x < 0 ? 'mist-market' : 'mist-academy') : 'mist-residential';

      const gapRoll = rng();
      if (gapRoll < 0.06) {
        const isPine = gapRoll < 0.03;
        tryAddBuilding(
          {
            pieceId: isPine ? 'kiriMistyPineGrove' : 'kiriMossStoneLanterns',
            x,
            z,
            rotDeg,
            scale: 1.0,
            districtId,
          },
          isPine ? 3.2 : 0.4,
        );
        dist += 10.5;
        continue;
      }

      const picked = pickPieceForZone(zone, nearRing);
      const sc = Number(picked.scale.toFixed(2));
      const w = getStreetFrontageWidth(picked.pieceId, sc);
      tryAddBuilding({
        pieceId: picked.pieceId,
        x,
        z,
        rotDeg,
        scale: sc,
        districtId,
      });
      dist += w + 0.62 + rng() * 0.48;
    }
  };

  /**
   * Places an exact orthogonal East-West waterfront or harbor street row (0° North side, 180° South side)
   */
  const placeOrthogonalEWRow = (
    lineZ: number,
    side: 'north' | 'south',
    xMin: number,
    xMax: number,
    districtId: string,
    zone: BlockZone,
    setback = 10.5,
  ) => {
    const dir = side === 'north' ? -1 : 1;
    const rotDeg = side === 'north' ? 0 : 180;
    let x = xMin;
    while (x <= xMax) {
      const picked = pickPieceForZone(zone, false);
      const sc = Number(picked.scale.toFixed(2));
      const w = getStreetFrontageWidth(picked.pieceId, sc);
      tryAddBuilding({
        pieceId: picked.pieceId,
        x,
        z: lineZ + dir * setback,
        rotDeg,
        scale: sc,
        districtId,
      });
      x += w + 0.68 + rng() * 0.48;
    }
  };

  // --- 6A. Strict Orthogonal Cross-Canal Waterfront Rows (Facing 0° South / 180° North over the Canals!) ---
  placeOrthogonalEWRow(KIRI_ORTHOGONAL_CANALS.northCrossZ, 'north', -266, -34, 'mist-market', 'canalFront', 21.5);
  placeOrthogonalEWRow(KIRI_ORTHOGONAL_CANALS.northCrossZ, 'south', -266, -34, 'mist-residential', 'canalFront', 21.5);
  placeOrthogonalEWRow(KIRI_ORTHOGONAL_CANALS.northCrossZ, 'north', 34, 266, 'mist-academy', 'canalFront', 21.5);
  placeOrthogonalEWRow(KIRI_ORTHOGONAL_CANALS.northCrossZ, 'south', 34, 266, 'mist-residential', 'canalFront', 21.5);

  placeOrthogonalEWRow(KIRI_ORTHOGONAL_CANALS.southCrossZ, 'north', -266, -34, 'mist-residential', 'canalFront', 21.5);
  placeOrthogonalEWRow(KIRI_ORTHOGONAL_CANALS.southCrossZ, 'south', -266, -34, 'mist-harbor', 'canalFront', 21.5);
  placeOrthogonalEWRow(KIRI_ORTHOGONAL_CANALS.southCrossZ, 'north', 34, 266, 'mist-residential', 'canalFront', 21.5);
  placeOrthogonalEWRow(KIRI_ORTHOGONAL_CANALS.southCrossZ, 'south', 34, 266, 'mist-harbor', 'canalFront', 21.5);

  // --- 6B. Concentric Radial Ring Boulevards (Sweeping Arcs Around Mizukage Citadel!) ---
  // Ring 1 (Inner Civic Ring, R = 132m): connects West Bazaar <-> Grand Canal <-> East Academy
  placeConcentricRingRow(132, 'inner', -70, -14, 'radialRing', 10.6);
  placeConcentricRingRow(132, 'outer', -70, -14, 'radialRing', 10.6);
  placeConcentricRingRow(132, 'inner', 14, 70, 'gardenRing', 10.6);
  placeConcentricRingRow(132, 'outer', 14, 70, 'gardenRing', 10.6);

  // Ring 2 (Mid-Inner Residential Ring, R = 212m): dense mixed-use inner neighborhoods
  placeConcentricRingRow(212, 'inner', -70, -10, 'radialRing', 10.6);
  placeConcentricRingRow(212, 'outer', -70, -10, 'radialRing', 10.6);
  placeConcentricRingRow(212, 'inner', 10, 70, 'gardenRing', 10.6);
  placeConcentricRingRow(212, 'outer', 10, 70, 'gardenRing', 10.6);

  // Ring 3 (Mid-Outer Residential Ring, R = 286m): sprawling mid-city terraced wards
  placeConcentricRingRow(286, 'inner', -66, -8, 'radialRing', 10.6);
  placeConcentricRingRow(286, 'outer', -66, -8, 'radialRing', 10.6);
  placeConcentricRingRow(286, 'inner', 8, 66, 'gardenRing', 10.6);
  placeConcentricRingRow(286, 'outer', 8, 66, 'gardenRing', 10.6);

  // Ring 4 (Outer Hillside & Mariner Ring, R = 362m): tiered outer residential slopes
  placeConcentricRingRow(362, 'inner', -54, -6, 'radialRing', 10.6);
  placeConcentricRingRow(362, 'outer', -54, -6, 'harborOrtho', 10.6);
  placeConcentricRingRow(362, 'inner', 6, 54, 'gardenRing', 10.6);
  placeConcentricRingRow(362, 'outer', 6, 54, 'harborOrtho', 10.6);

  // --- 6C. Radial Spoke Avenues (Radiating Straight Outward from Mizukage Citadel!) ---
  for (const spokeDeg of KIRI_RADIAL_SPOKE_ANGLES_DEG) {
    const zone: BlockZone = spokeDeg < 0 ? 'spokeAve' : 'gardenRing';
    const rMax = Math.abs(spokeDeg) >= 50 ? 335 : Math.abs(spokeDeg) >= 30 ? 415 : 405;
    placeRadialSpokeRow(spokeDeg, 'left', 92, rMax, zone, 10.6);
    placeRadialSpokeRow(spokeDeg, 'right', 92, rMax, zone, 10.6);
  }

  // --- 6D. Mid-Block Radial Infill Arcs (Fill wide concentric sectors between Rings 212↔286 & 286↔362) ---
  placeConcentricRingRow(249, 'inner', -66, -10, 'radialRing', 0);
  placeConcentricRingRow(249, 'inner', 10, 66, 'gardenRing', 0);
  placeConcentricRingRow(324, 'outer', -58, -8, 'radialRing', 0);
  placeConcentricRingRow(324, 'outer', 8, 58, 'gardenRing', 0);

  // --- 6E. Orthogonal Southern Harbor Mariner Streets (z = 194, facing 0° South & 180° North!) ---
  placeOrthogonalEWRow(194, 'north', -260, -34, 'mist-harbor', 'harborOrtho', 10.2);
  placeOrthogonalEWRow(194, 'south', -260, -34, 'mist-harbor', 'harborOrtho', 10.2);
  placeOrthogonalEWRow(194, 'north', 34, 260, 'mist-harbor', 'harborOrtho', 10.2);
  placeOrthogonalEWRow(194, 'south', 34, 260, 'mist-harbor', 'harborOrtho', 10.2);

  // --- 6F. Highland Clan Outer Terraces (Orthogonal Terrace Rows Facing South Overlooking the City!) ---
  placeOrthogonalEWRow(-156, 'north', -266, -104, 'mist-academy', 'clanTerrace', 9.2);
  placeOrthogonalEWRow(-188, 'north', -266, -104, 'mist-academy', 'clanTerrace', 9.2);
  placeOrthogonalEWRow(-160, 'north', 100, 264, 'mist-academy', 'clanTerrace', 9.2);
  placeOrthogonalEWRow(-194, 'north', 100, 264, 'mist-academy', 'clanTerrace', 9.2);

  // =========================================================================
  // 7. GROUNDED COASTAL CLIFF HEADLANDS, FOOTHILL FORESTS, SEA-STACKS & MIST
  // =========================================================================
  const cliffEscarpments: Array<[number, number, number, number]> = [
    [-254, 268, 28, 1.48],
    [-296, 224, 52, 1.56],
    [248, 262, 328, 1.52],
    [288, 212, 308, 1.46],
    [-268, 326, 16, 1.62],
    [262, 318, 342, 1.58],
  ];
  for (const [cx, cz, rot, sc] of cliffEscarpments) {
    add(
      {
        pieceId: 'kiriValleyKarstWall',
        x: cx,
        z: cz,
        rotDeg: rot,
        scale: sc,
        districtId: 'mist-harbor',
        groundMode: 'water',
        yOffset: -0.8,
      },
      0,
    );
  }

  // Lush coastal pine forests hugging gentle mossy mountain foothills (strict slope check -> zero floating trees!)
  const foothillRng = createSeededRng(44107);
  for (let i = 0; i < 72; i++) {
    const angle = lerp(Math.PI * 0.88, Math.PI * 2.14, i / 71) + (foothillRng() - 0.5) * 0.05;
    const distX = 282 + foothillRng() * 44;
    const distZ = 248 + foothillRng() * 38;
    const fx = Math.cos(angle) * distX;
    const fz = Math.sin(angle) * distZ - 12;
    const fh = sampleTerrainHeight(terrain, fx, fz);
    const s1 = sampleTerrainHeight(terrain, fx + 5, fz);
    const s2 = sampleTerrainHeight(terrain, fx - 5, fz);
    const s3 = sampleTerrainHeight(terrain, fx, fz + 5);
    const s4 = sampleTerrainHeight(terrain, fx, fz - 5);
    const localSlope = Math.max(s1, s2, s3, s4) - Math.min(s1, s2, s3, s4);
    if (fh >= 3.8 && fh <= 14.5 && localSlope < 3.8) {
      add(
        {
          pieceId: 'kiriMistyPineGrove',
          x: fx,
          z: fz,
          rotDeg: Math.round(foothillRng() * 360),
          scale: Number((1.28 + foothillRng() * 0.58).toFixed(2)),
          districtId: 'mist-overview',
          groundMode: 'terrain',
          yOffset: -0.9,
        },
        10.5,
      );
    }
  }

  // Asymmetrical Coastal Rock Stacks rising cleanly out of the Southern Harbor Bay
  const seaStacks: Array<[number, number, number, number]> = [
    [-168, 348, 24, 1.62],
    [152, 344, -42, 1.54],
    [-226, 362, 68, 1.92],
    [214, 348, -58, 1.78],
    [-106, 396, 16, 1.48],
    [126, 384, -28, 1.62],
  ];
  for (const [sx, sz, rot, sc] of seaStacks) {
    if (sampleTerrainHeight(terrain, sx, sz) > -0.8) continue;
    add(
      {
        pieceId: 'kiriKarstSpire',
        x: sx,
        z: sz,
        rotDeg: rot,
        scale: sc,
        districtId: 'mist-harbor',
        groundMode: 'water',
        yOffset: -3.2,
      },
      0,
    );
  }

  // Subtle localized valley mist wisps drifting near waterfalls, outer gorges & Sea-Gate
  const mistBanks: Array<[number, number, number, number, 'water' | 'terrain']> = [
    [-58, -142, 18, 1.45, 'terrain'],
    [54, -140, -24, 1.45, 'terrain'],
    [-128, -150, 38, 1.55, 'terrain'],
    [122, -152, -36, 1.55, 'terrain'],
    [-264, KIRI_ORTHOGONAL_CANALS.northCrossZ, 0, 1.55, 'water'],
    [264, KIRI_ORTHOGONAL_CANALS.northCrossZ, 180, 1.55, 'water'],
    [-258, KIRI_ORTHOGONAL_CANALS.southCrossZ, 0, 1.6, 'water'],
    [258, KIRI_ORTHOGONAL_CANALS.southCrossZ, 180, 1.6, 'water'],
    [-36, 274, 22, 1.65, 'water'],
    [34, 272, -18, 1.65, 'water'],
    [-128, 336, 32, 1.85, 'water'],
    [122, 330, -34, 1.85, 'water'],
    [0, -248, 0, 1.8, 'terrain'],
    [-294, 48, 82, 1.75, 'terrain'],
    [296, 52, -80, 1.75, 'terrain'],
  ];
  for (const [mx, mz, rot, sc, gm] of mistBanks) {
    add(
      {
        pieceId: 'kiriDenseMistBank',
        x: mx,
        z: mz,
        rotDeg: rot,
        scale: sc,
        districtId: 'mist-overview',
        groundMode: gm,
        yOffset: gm === 'water' ? -0.15 : -0.25,
      },
      0,
    );
  }

  // Convert placement specs into grounded WorldPlacedAsset instances
  const assets: WorldPlacedAsset[] = placements.map((p, i) => {
    const mode = p.groundMode ?? 'terrain';
    const yOffset = p.yOffset ?? 0;
    let y: number;
    if (mode === 'fixed' && p.fixedY !== undefined) {
      y = p.fixedY;
    } else if (mode === 'water') {
      y = terrain.waterLevel + yOffset;
    } else {
      y = sampleTerrainHeight(terrain, p.x, p.z) + yOffset;
    }
    return {
      uid: `kiri_w_${String(i + 1).padStart(4, '0')}`,
      pieceId: p.pieceId,
      x: Number(p.x.toFixed(2)),
      y: Number(y.toFixed(2)),
      z: Number(p.z.toFixed(2)),
      rotDeg: p.rotDeg ?? 0,
      scale: p.scale ?? 1,
      yOffset,
      districtId: p.districtId,
    };
  });

  // Strict Hidden Mist purity guard
  const validAssets = assets.filter((a) => NARUTO_PIECE_MAP[a.pieceId]?.village === 'hiddenMist');

  const districts: WorldDistrictMarker[] = HIDDEN_MIST_VIEWPOINTS.map((v) => ({
    id: v.id,
    name: v.label,
    x: v.x,
    z: v.z,
    color: v.color,
  }));

  return {
    schemaVersion: OPEN_WORLD_SCHEMA_VERSION,
    name: 'Kirigakure — Hidden Mist Village (1:1 Expanded)',
    chunkSizeM: DEFAULT_CHUNK_SIZE_M,
    terrain,
    assets: validAssets,
    districts,
    shadowConfig: createDefaultShadowConfig(),
  };
}
