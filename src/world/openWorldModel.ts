import {
  GRID_UNIT,
  NARUTO_PIECE_MAP,
  NarutoPieceId,
  STARTER_LAYOUTS,
  StarterLayoutId,
  VillageId,
} from '../naruto/narutoKitSpecs';
import {
  getPieceRelativeGlbPath,
  UnityCoordinateMode,
  UnityTransformSpec,
} from '../unity/shinobiUnityBridgeSpec';

export const OPEN_WORLD_SCHEMA_VERSION = '1.0.0';
export const DEFAULT_WORLD_SIZE_M = 600;
export const DEFAULT_TERRAIN_RES = 97; // 96x96 quads — crisp & Unity TerrainData-friendly (2^n + 1 compatible / clean)
export const DEFAULT_CHUNK_SIZE_M = 120;

export type WorldSizePresetId = 'medium' | 'large' | 'massive';

export const WORLD_SIZE_PRESETS: Array<{
  id: WorldSizePresetId;
  label: string;
  sizeM: number;
  subtitle: string;
}> = [
  { id: 'medium', label: '360m × 360m', sizeM: 360, subtitle: 'Compact District' },
  { id: 'large', label: '600m × 600m', sizeM: 600, subtitle: 'Full Village Scale' },
  { id: 'massive', label: '960m × 960m', sizeM: 960, subtitle: 'Grand Open World' },
];

export type TerrainTemplateId = 'flatValley' | 'rimmedBasin' | 'riverValley';

export const TERRAIN_TEMPLATES: Array<{
  id: TerrainTemplateId;
  label: string;
  description: string;
}> = [
  {
    id: 'rimmedBasin',
    label: 'Village Basin',
    description: 'Flat buildable central valley framed by outer hills and a northern cliff ridge.',
  },
  {
    id: 'riverValley',
    label: 'River Valley',
    description: 'Open valley bisected by a winding river channel with terraced riverbanks.',
  },
  {
    id: 'flatValley',
    label: 'Flat Canvas',
    description: 'Level 0m terrain grid for completely custom sculpting and road layout.',
  },
];

export const TERRAIN_LAYERS = [
  { id: 0, key: 'grass', label: 'Meadow Grass', hex: '#5f874c' },
  { id: 1, key: 'dirt', label: 'Dirt Trail', hex: '#9b7b56' },
  { id: 2, key: 'stone', label: 'Stone Plaza', hex: '#9c978d' },
  { id: 3, key: 'rock', label: 'Cliff Rock', hex: '#7c7165' },
  { id: 4, key: 'sand', label: 'Riverbank Sand', hex: '#cbb082' },
  { id: 5, key: 'waterbed', label: 'Riverbed', hex: '#4b666d' },
] as const;

export type TerrainLayerId = 0 | 1 | 2 | 3 | 4 | 5;

export type TerrainBrushTool =
  | 'raise'
  | 'lower'
  | 'flatten'
  | 'smooth'
  | 'road'
  | 'river'
  | 'paint';

export type WorldEditorTool =
  | 'explore'
  | TerrainBrushTool
  | 'place'
  | 'line'
  | 'scatter'
  | 'stamp'
  | 'erase';

export function isTerrainTool(tool: WorldEditorTool): tool is TerrainBrushTool {
  return (
    tool === 'raise' ||
    tool === 'lower' ||
    tool === 'flatten' ||
    tool === 'smooth' ||
    tool === 'road' ||
    tool === 'river' ||
    tool === 'paint'
  );
}

export interface OpenWorldTerrain {
  sizeM: number;
  resolution: number;
  waterLevel: number;
  /** Row-major [iz * resolution + ix], world X in [-sizeM/2, +sizeM/2], Z in [-sizeM/2, +sizeM/2] */
  heights: Float32Array;
  /** Surface material splat layer index per vertex (0..5) */
  splats: Uint8Array;
}

export interface WorldPlacedAsset {
  uid: string;
  pieceId: NarutoPieceId;
  x: number;
  y: number;
  z: number;
  /** Y-axis rotation in degrees (Three.js RH CCW around +Y) */
  rotDeg: number;
  scale: number;
  /** Optional vertical scale override for towering slender anime skyscrapers (defaults to scale) */
  scaleY?: number;
  /** Additional offset above terrain surface (0 = grounded flush) */
  yOffset: number;
  districtId: string;
}

export interface WorldDistrictMarker {
  id: string;
  name: string;
  x: number;
  z: number;
  color: string;
}

export type ShadowTier = 'landmark' | 'building' | 'prop';
export type CascadeSplitMode = 'practical' | 'uniform' | 'logarithmic';

export interface OpenWorldShadowConfig {
  csmEnabled: boolean;
  cascades: 2 | 3 | 4;
  shadowDistanceM: number;
  cascadeSplitMode: CascadeSplitMode;
  cascadeSplits4: [number, number, number];
  shadowResolution: 1024 | 2048 | 4096;
  distanceCullingEnabled: boolean;
  landmarkCullDistanceM: number;
  buildingCullDistanceM: number;
  propCullDistanceM: number;
}

export interface AssetShadowProfile {
  tier: ShadowTier;
  castShadows: boolean;
  maxShadowDistanceM: number;
}

export interface OpenWorldProject {
  schemaVersion: string;
  name: string;
  chunkSizeM: number;
  terrain: OpenWorldTerrain;
  assets: WorldPlacedAsset[];
  districts: WorldDistrictMarker[];
  shadowConfig: OpenWorldShadowConfig;
}

export interface SerializedOpenWorldProject {
  schemaVersion: string;
  name: string;
  chunkSizeM: number;
  terrain: {
    sizeM: number;
    resolution: number;
    waterLevel: number;
    heightsB64: string;
    splatsB64: string;
  };
  assets: WorldPlacedAsset[];
  districts: WorldDistrictMarker[];
  shadowConfig?: OpenWorldShadowConfig;
}

export function createDefaultShadowConfig(): OpenWorldShadowConfig {
  return {
    csmEnabled: true,
    cascades: 3,
    shadowDistanceM: 240,
    cascadeSplitMode: 'practical',
    cascadeSplits4: [0.067, 0.2, 0.467],
    shadowResolution: 2048,
    distanceCullingEnabled: true,
    landmarkCullDistanceM: 240,
    buildingCullDistanceM: 150,
    propCullDistanceM: 75,
  };
}

export function normalizeShadowConfig(
  raw?: Partial<OpenWorldShadowConfig> | null,
): OpenWorldShadowConfig {
  const def = createDefaultShadowConfig();
  if (!raw || typeof raw !== 'object') return def;

  const cascades = raw.cascades === 2 || raw.cascades === 3 || raw.cascades === 4 ? raw.cascades : def.cascades;
  const shadowDistanceM =
    typeof raw.shadowDistanceM === 'number' && Number.isFinite(raw.shadowDistanceM)
      ? Math.max(60, Math.min(600, Math.round(raw.shadowDistanceM)))
      : def.shadowDistanceM;
  const cascadeSplitMode: CascadeSplitMode =
    raw.cascadeSplitMode === 'uniform' ||
    raw.cascadeSplitMode === 'logarithmic' ||
    raw.cascadeSplitMode === 'practical'
      ? raw.cascadeSplitMode
      : def.cascadeSplitMode;
  const shadowResolution =
    raw.shadowResolution === 1024 || raw.shadowResolution === 2048 || raw.shadowResolution === 4096
      ? raw.shadowResolution
      : def.shadowResolution;

  const clampDist = (v: unknown, fallback: number) =>
    typeof v === 'number' && Number.isFinite(v)
      ? Math.max(20, Math.min(shadowDistanceM, Math.round(v)))
      : Math.min(shadowDistanceM, fallback);

  const splits =
    Array.isArray(raw.cascadeSplits4) &&
    raw.cascadeSplits4.length === 3 &&
    raw.cascadeSplits4.every((n) => typeof n === 'number' && Number.isFinite(n) && n > 0 && n < 1)
      ? ([raw.cascadeSplits4[0], raw.cascadeSplits4[1], raw.cascadeSplits4[2]] as [number, number, number])
      : def.cascadeSplits4;

  return {
    csmEnabled: typeof raw.csmEnabled === 'boolean' ? raw.csmEnabled : def.csmEnabled,
    cascades,
    shadowDistanceM,
    cascadeSplitMode,
    cascadeSplits4: splits,
    shadowResolution,
    distanceCullingEnabled:
      typeof raw.distanceCullingEnabled === 'boolean'
        ? raw.distanceCullingEnabled
        : def.distanceCullingEnabled,
    landmarkCullDistanceM: clampDist(raw.landmarkCullDistanceM, shadowDistanceM),
    buildingCullDistanceM: clampDist(raw.buildingCullDistanceM, Math.round(shadowDistanceM * 0.65)),
    propCullDistanceM: clampDist(raw.propCullDistanceM, Math.round(shadowDistanceM * 0.32)),
  };
}

export function classifyPieceShadowTier(pieceId: NarutoPieceId): ShadowTier {
  const spec = NARUTO_PIECE_MAP[pieceId];
  if (!spec) return 'prop';
  if (
    spec.category === 'landmarks' ||
    spec.category === 'explorationLocations' ||
    spec.gridW >= 3 ||
    spec.gridD >= 3 ||
    spec.heightM >= 14
  ) {
    return 'landmark';
  }
  if (
    spec.category === 'props' ||
    spec.category === 'shinobiProps' ||
    spec.category === 'weapons' ||
    spec.category === 'pickups' ||
    spec.category === 'forests' ||
    spec.category === 'rocks' ||
    spec.category === 'roads' ||
    spec.category === 'water'
  ) {
    return 'prop';
  }
  return 'building';
}

export function computeAssetShadowProfile(
  pieceId: NarutoPieceId,
  scale: number,
  shadowConfig: OpenWorldShadowConfig,
): AssetShadowProfile {
  const tier = classifyPieceShadowTier(pieceId);
  const baseMax =
    tier === 'landmark'
      ? shadowConfig.landmarkCullDistanceM
      : tier === 'building'
        ? shadowConfig.buildingCullDistanceM
        : shadowConfig.propCullDistanceM;
  const scaleFactor = Math.max(0.75, Math.min(1.35, scale || 1));
  const clamped = Math.min(
    shadowConfig.shadowDistanceM,
    Math.max(16, Math.round(baseMax * scaleFactor)),
  );
  return {
    tier,
    castShadows: true,
    maxShadowDistanceM: shadowConfig.distanceCullingEnabled
      ? clamped
      : shadowConfig.shadowDistanceM,
  };
}

export interface ShadowCullingSummary {
  totalAssets: number;
  activeCasters: number;
  culledCasters: number;
  activeByTier: Record<ShadowTier, number>;
  culledByTier: Record<ShadowTier, number>;
}

export function evaluateDistanceShadowCulling(
  assets: WorldPlacedAsset[],
  cameraPos: { x: number; y: number; z: number },
  shadowConfig: OpenWorldShadowConfig,
): ShadowCullingSummary {
  const activeByTier: Record<ShadowTier, number> = { landmark: 0, building: 0, prop: 0 };
  const culledByTier: Record<ShadowTier, number> = { landmark: 0, building: 0, prop: 0 };
  let activeCasters = 0;
  let culledCasters = 0;

  for (let i = 0; i < assets.length; i++) {
    const a = assets[i];
    const profile = computeAssetShadowProfile(a.pieceId, a.scale, shadowConfig);
    const dx = a.x - cameraPos.x;
    const dy = a.y - cameraPos.y;
    const dz = a.z - cameraPos.z;
    const distSq = dx * dx + dy * dy + dz * dz;
    const maxDist = profile.maxShadowDistanceM;
    const visible = distSq <= maxDist * maxDist;

    if (visible) {
      activeCasters++;
      activeByTier[profile.tier]++;
    } else {
      culledCasters++;
      culledByTier[profile.tier]++;
    }
  }

  return {
    totalAssets: assets.length,
    activeCasters,
    culledCasters,
    activeByTier,
    culledByTier,
  };
}

export interface TerrainBrushParams {
  tool: TerrainBrushTool;
  x: number;
  z: number;
  radiusM: number;
  strength: number;
  targetHeight?: number;
  paintLayer?: TerrainLayerId;
}

export function createEmptyTerrain(
  sizeM = DEFAULT_WORLD_SIZE_M,
  resolution = DEFAULT_TERRAIN_RES,
  waterLevel = -1.4,
): OpenWorldTerrain {
  const count = resolution * resolution;
  return {
    sizeM,
    resolution,
    waterLevel,
    heights: new Float32Array(count),
    splats: new Uint8Array(count),
  };
}

/**
 * Generates a lightweight sculpted terrain starter canvas (not a pre-built village,
 * just clean playable geography so users can immediately start laying out districts).
 */
export function createTerrainFromTemplate(
  template: TerrainTemplateId,
  sizeM = DEFAULT_WORLD_SIZE_M,
  resolution = DEFAULT_TERRAIN_RES,
): OpenWorldTerrain {
  const terrain = createEmptyTerrain(sizeM, resolution, -1.4);
  const half = sizeM * 0.5;
  const step = sizeM / (resolution - 1);

  if (template === 'flatValley') {
    return terrain;
  }

  for (let iz = 0; iz < resolution; iz++) {
    const wz = -half + iz * step;
    const nz = wz / half; // -1..+1
    for (let ix = 0; ix < resolution; ix++) {
      const wx = -half + ix * step;
      const nx = wx / half; // -1..+1
      const idx = iz * resolution + ix;
      const dist = Math.hypot(nx, nz);

      if (template === 'rimmedBasin') {
        // Keep central ~62% valley flat for easy district building; raise gentle outer hills + north cliff ridge
        let h = 0;
        let layer: TerrainLayerId = 0;
        if (dist > 0.62) {
          const rimT = Math.min(1, (dist - 0.62) / 0.38);
          const ridgeWave =
            0.78 +
            0.22 * Math.sin(nx * 5.2 + nz * 3.1) +
            0.14 * Math.cos(nx * 9.1 - nz * 6.4);
          h += rimT * rimT * 28 * ridgeWave;
        }
        // Sculpted northern mountain wall backdrop (-Z edge)
        if (nz < -0.52) {
          const cliffT = Math.min(1, (-0.52 - nz) / 0.42);
          const plateau = cliffT * cliffT * (3 - 2 * cliffT);
          const crag = 0.88 + 0.12 * Math.sin(nx * 11.0);
          h = Math.max(h, plateau * 44 * crag);
        }
        if (h > 10.5) layer = 3; // cliff rock on steep faces
        terrain.heights[idx] = Number(h.toFixed(3));
        terrain.splats[idx] = layer;
      } else if (template === 'riverValley') {
        // Gentle winding river channel running W->E with a slight curve + flanking outer slopes
        const riverCenterZ = Math.sin(nx * 2.8) * (sizeM * 0.14) + sizeM * 0.06;
        const distToRiver = Math.abs(wz - riverCenterZ);
        let h = 0;
        let layer: TerrainLayerId = 0;

        if (distToRiver < 24) {
          const u = 1 - distToRiver / 24;
          const carve = u * u * (3 - 2 * u);
          h = -4.2 * carve;
          layer = h < terrain.waterLevel + 0.25 ? 5 : 4;
        } else if (dist > 0.72) {
          const rimT = Math.min(1, (dist - 0.72) / 0.28);
          h = rimT * rimT * 22 * (0.85 + 0.15 * Math.sin(nx * 6 + nz * 5));
          if (h > 9.5) layer = 3;
        }
        terrain.heights[idx] = Number(h.toFixed(3));
        terrain.splats[idx] = layer;
      }
    }
  }

  return terrain;
}

export function createStarterOpenWorldProject(
  template: TerrainTemplateId = 'rimmedBasin',
  sizeM = DEFAULT_WORLD_SIZE_M,
  name = 'Shinobi Open World',
): OpenWorldProject {
  const half = sizeM * 0.5;
  return {
    schemaVersion: OPEN_WORLD_SCHEMA_VERSION,
    name,
    chunkSizeM: DEFAULT_CHUNK_SIZE_M,
    terrain: createTerrainFromTemplate(template, sizeM, DEFAULT_TERRAIN_RES),
    assets: [],
    districts: [
      { id: 'center', name: 'Central Plaza', x: 0, z: 0, color: '#f59e0b' },
      { id: 'northRidge', name: 'North Ridge', x: 0, z: Math.round(-half * 0.55), color: '#ef4444' },
      { id: 'southGate', name: 'South Approach', x: 0, z: Math.round(half * 0.48), color: '#10b981' },
    ],
    shadowConfig: createDefaultShadowConfig(),
  };
}

/**
 * Exact bilinear height interpolation at any world coordinate (x, z).
 * Clamps smoothly to terrain edges.
 */
export function sampleTerrainHeight(terrain: OpenWorldTerrain, x: number, z: number): number {
  const { sizeM, resolution, heights } = terrain;
  const half = sizeM * 0.5;
  const maxIdx = resolution - 1;
  const fx = Math.max(0, Math.min(maxIdx, ((x + half) / sizeM) * maxIdx));
  const fz = Math.max(0, Math.min(maxIdx, ((z + half) / sizeM) * maxIdx));

  const x0 = Math.floor(fx);
  const z0 = Math.floor(fz);
  const x1 = Math.min(maxIdx, x0 + 1);
  const z1 = Math.min(maxIdx, z0 + 1);
  const tx = fx - x0;
  const tz = fz - z0;

  const h00 = heights[z0 * resolution + x0];
  const h10 = heights[z0 * resolution + x1];
  const h01 = heights[z1 * resolution + x0];
  const h11 = heights[z1 * resolution + x1];

  const hx0 = h00 + (h10 - h00) * tx;
  const hx1 = h01 + (h11 - h01) * tx;
  return hx0 + (hx1 - hx0) * tz;
}

export function sampleTerrainLayer(terrain: OpenWorldTerrain, x: number, z: number): TerrainLayerId {
  const { sizeM, resolution, splats } = terrain;
  const half = sizeM * 0.5;
  const maxIdx = resolution - 1;
  const ix = Math.max(0, Math.min(maxIdx, Math.round(((x + half) / sizeM) * maxIdx)));
  const iz = Math.max(0, Math.min(maxIdx, Math.round(((z + half) / sizeM) * maxIdx)));
  return (splats[iz * resolution + ix] ?? 0) as TerrainLayerId;
}

/**
 * Applies an interactive terrain sculpting or surface painting brush stroke in-place.
 * Returns the number of modified vertices so renderers can skip unnecessary buffer uploads.
 */
export function applyTerrainBrush(
  terrain: OpenWorldTerrain,
  params: TerrainBrushParams,
): number {
  const { sizeM, resolution, heights, splats, waterLevel } = terrain;
  const half = sizeM * 0.5;
  const step = sizeM / (resolution - 1);
  const radius = Math.max(step * 0.8, params.radiusM);
  const strength = Math.max(0.05, Math.min(20, params.strength));

  const minIx = Math.max(0, Math.floor((params.x - radius + half) / step));
  const maxIx = Math.min(resolution - 1, Math.ceil((params.x + radius + half) / step));
  const minIz = Math.max(0, Math.floor((params.z - radius + half) / step));
  const maxIz = Math.min(resolution - 1, Math.ceil((params.z + radius + half) / step));

  const flattenTarget =
    params.targetHeight !== undefined
      ? params.targetHeight
      : sampleTerrainHeight(terrain, params.x, params.z);

  let smoothSnapshot: Float32Array | null = null;
  if (params.tool === 'smooth') {
    smoothSnapshot = heights.slice();
  }

  let modified = 0;

  for (let iz = minIz; iz <= maxIz; iz++) {
    const wz = -half + iz * step;
    const dz = wz - params.z;
    for (let ix = minIx; ix <= maxIx; ix++) {
      const wx = -half + ix * step;
      const dx = wx - params.x;
      const d = Math.hypot(dx, dz);
      if (d > radius) continue;

      const u = 1 - d / radius;
      const falloff = u * u * (3 - 2 * u); // smooth cubic bell
      const idx = iz * resolution + ix;
      modified += 1;

      if (params.tool === 'raise') {
        const nextH = Math.min(95, heights[idx] + strength * falloff);
        heights[idx] = nextH;
        if (nextH > 11 && falloff > 0.35) splats[idx] = 3; // cliff rock on tall slopes
      } else if (params.tool === 'lower') {
        const nextH = Math.max(-14, heights[idx] - strength * falloff);
        heights[idx] = nextH;
        if (nextH < waterLevel + 0.15) splats[idx] = 5;
      } else if (params.tool === 'flatten') {
        const coreU = Math.min(1, u / 0.65);
        const plateauFalloff = coreU * coreU * (3 - 2 * coreU);
        const blend = Math.min(1, plateauFalloff * Math.min(1, strength * 0.25));
        heights[idx] = heights[idx] + (flattenTarget - heights[idx]) * blend;
      } else if (params.tool === 'smooth' && smoothSnapshot) {
        let sum = 0;
        let cnt = 0;
        for (let oz = -1; oz <= 1; oz++) {
          const nz = iz + oz;
          if (nz < 0 || nz >= resolution) continue;
          for (let ox = -1; ox <= 1; ox++) {
            const nx = ix + ox;
            if (nx < 0 || nx >= resolution) continue;
            sum += smoothSnapshot[nz * resolution + nx];
            cnt += 1;
          }
        }
        const avg = cnt > 0 ? sum / cnt : heights[idx];
        const blend = Math.min(1, falloff * Math.min(0.85, strength * 0.22));
        heights[idx] = heights[idx] + (avg - heights[idx]) * blend;
      } else if (params.tool === 'road') {
        const blend = Math.min(1, falloff * 0.65);
        heights[idx] = heights[idx] + (flattenTarget - heights[idx]) * blend;
        if (u > 0.28) {
          splats[idx] = 2; // stone plaza/road
        } else if (u > 0.12 && splats[idx] === 0) {
          splats[idx] = 1; // dirt shoulder
        }
      } else if (params.tool === 'river') {
        const targetRiverH = waterLevel - 2.6;
        const blend = Math.min(1, falloff * Math.min(0.85, strength * 0.24));
        const nextH = heights[idx] + (targetRiverH - heights[idx]) * blend;
        heights[idx] = Math.max(-14, nextH);
        if (nextH < waterLevel + 0.2) {
          splats[idx] = 5; // riverbed
        } else if (u > 0.18) {
          splats[idx] = 4; // sandy riverbank
        }
      } else if (params.tool === 'paint') {
        if (u > 0.22) {
          splats[idx] = (params.paintLayer ?? 2) as TerrainLayerId;
        }
      }
    }
  }

  return modified;
}

export function snapWorldCoord(value: number, snapStepM: number): number {
  if (snapStepM <= 0) return Number(value.toFixed(3));
  return Number((Math.round(value / snapStepM) * snapStepM).toFixed(3));
}

export function clampWorldCoord(value: number, sizeM: number): number {
  const half = sizeM * 0.5 - 2;
  return Math.max(-half, Math.min(half, value));
}

export function regroundWorldAssetsToTerrain(
  assets: WorldPlacedAsset[],
  terrain: OpenWorldTerrain,
): WorldPlacedAsset[] {
  return assets.map((a) => {
    const h = sampleTerrainHeight(terrain, a.x, a.z);
    return {
      ...a,
      y: Number((h + a.yOffset).toFixed(3)),
    };
  });
}

/**
 * Generates evenly spaced modular placements along a line (ideal for perimeter walls,
 * stone roads, river bridges, lantern rows, or tree avenues).
 */
export function computeLinePlacements(options: {
  pieceId: NarutoPieceId;
  startX: number;
  startZ: number;
  endX: number;
  endZ: number;
  terrain: OpenWorldTerrain;
  scale?: number;
  yOffset?: number;
  districtId?: string;
  spacingOverrideM?: number;
  uidPrefix?: string;
}): WorldPlacedAsset[] {
  const spec = NARUTO_PIECE_MAP[options.pieceId];
  const scale = options.scale ?? 1;
  const yOffset = options.yOffset ?? 0;
  const districtId = options.districtId ?? 'center';
  const baseSpacing = options.spacingOverrideM ?? Math.max(3, (spec?.gridW ?? 1) * GRID_UNIT * scale);
  const dx = options.endX - options.startX;
  const dz = options.endZ - options.startZ;
  const dist = Math.hypot(dx, dz);
  const count = Math.max(1, Math.min(80, Math.floor(dist / baseSpacing) + 1));

  // Align piece +X axis along line direction in Three.js RH coordinates
  const rotDeg =
    dist > 0.05 ? Number((((Math.atan2(-dz, dx) * 180) / Math.PI) % 360 + 360) % 360) : 0;

  const out: WorldPlacedAsset[] = [];
  const prefix = options.uidPrefix ?? 'wline';
  for (let i = 0; i < count; i++) {
    const u = count === 1 ? 0 : i / (count - 1);
    const x = clampWorldCoord(options.startX + dx * u, options.terrain.sizeM);
    const z = clampWorldCoord(options.startZ + dz * u, options.terrain.sizeM);
    const y = sampleTerrainHeight(options.terrain, x, z) + yOffset;
    out.push({
      uid: `${prefix}-${i}-${Math.round(x)}-${Math.round(z)}`,
      pieceId: options.pieceId,
      x: Number(x.toFixed(3)),
      y: Number(y.toFixed(3)),
      z: Number(z.toFixed(3)),
      rotDeg: Number(rotDeg.toFixed(2)),
      scale,
      yOffset,
      districtId,
    });
  }
  return out;
}

/**
 * Stamps any of the 45 modular Starter Layouts onto the open-world terrain at (originX, originZ)
 * with arbitrary rotation, automatically grounding every building to the sculpted elevation.
 */
export function expandLayoutStamp(options: {
  layoutId: StarterLayoutId;
  originX: number;
  originZ: number;
  rotDeg: number;
  terrain: OpenWorldTerrain;
  districtId?: string;
  uidPrefix?: string;
}): WorldPlacedAsset[] {
  const layout = STARTER_LAYOUTS[options.layoutId];
  if (!layout) return [];
  const rad = (options.rotDeg * Math.PI) / 180;
  const cos = Math.cos(rad);
  const sin = Math.sin(rad);
  const districtId = options.districtId ?? 'center';
  const prefix = options.uidPrefix ?? `stamp-${options.layoutId}`;

  return layout.pieces.map((p, idx) => {
    const lx = p.gx * GRID_UNIT;
    const lz = p.gz * GRID_UNIT;
    // Rotate local (lx, lz) by Three.js RH +Y rotation rad
    const rx = lx * cos + lz * sin;
    const rz = -lx * sin + lz * cos;
    const wx = clampWorldCoord(options.originX + rx, options.terrain.sizeM);
    const wz = clampWorldCoord(options.originZ + rz, options.terrain.sizeM);
    const wy = sampleTerrainHeight(options.terrain, wx, wz);
    const totalRot = (((p.rot * 90 + options.rotDeg) % 360) + 360) % 360;

    return {
      uid: `${prefix}-${idx}-${p.uid}`,
      pieceId: p.pieceId,
      x: Number(wx.toFixed(3)),
      y: Number(wy.toFixed(3)),
      z: Number(wz.toFixed(3)),
      rotDeg: Number(totalRot.toFixed(2)),
      scale: 1,
      yOffset: 0,
      districtId,
    };
  });
}

function seededRand(seed: number): () => number {
  let s = (seed >>> 0) || 1;
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 4294967296;
  };
}

/**
 * Deterministic foliage/prop scatter brush with minimum spacing check and gentle scale/yaw variation.
 */
export function generateScatterPlacements(options: {
  pieceId: NarutoPieceId;
  centerX: number;
  centerZ: number;
  radiusM: number;
  count: number;
  minSpacingM: number;
  terrain: OpenWorldTerrain;
  existingAssets: WorldPlacedAsset[];
  districtId?: string;
  seed?: number;
  uidPrefix?: string;
}): WorldPlacedAsset[] {
  const rand = seededRand(options.seed ?? Math.floor(Math.abs(options.centerX * 73 + options.centerZ * 131) + 17));
  const out: WorldPlacedAsset[] = [];
  const prefix = options.uidPrefix ?? 'scatter';
  const districtId = options.districtId ?? 'center';
  const minSpacingSq = options.minSpacingM * options.minSpacingM;
  const maxAttempts = options.count * 6;

  for (let attempt = 0; attempt < maxAttempts && out.length < options.count; attempt++) {
    const ang = rand() * Math.PI * 2;
    const r = Math.sqrt(rand()) * options.radiusM;
    const wx = clampWorldCoord(options.centerX + Math.cos(ang) * r, options.terrain.sizeM);
    const wz = clampWorldCoord(options.centerZ + Math.sin(ang) * r, options.terrain.sizeM);
    const wy = sampleTerrainHeight(options.terrain, wx, wz);

    // Avoid spawning trees underwater
    if (wy < options.terrain.waterLevel + 0.15) continue;

    let tooClose = false;
    for (const other of out) {
      const d2 = (other.x - wx) ** 2 + (other.z - wz) ** 2;
      if (d2 < minSpacingSq) {
        tooClose = true;
        break;
      }
    }
    if (!tooClose) {
      for (const existing of options.existingAssets) {
        const d2 = (existing.x - wx) ** 2 + (existing.z - wz) ** 2;
        if (d2 < minSpacingSq) {
          tooClose = true;
          break;
        }
      }
    }
    if (tooClose) continue;

    const rotDeg = Number((rand() * 360).toFixed(1));
    const scale = Number((0.86 + rand() * 0.28).toFixed(2));
    out.push({
      uid: `${prefix}-${attempt}-${Math.round(wx)}-${Math.round(wz)}`,
      pieceId: options.pieceId,
      x: Number(wx.toFixed(3)),
      y: Number(wy.toFixed(3)),
      z: Number(wz.toFixed(3)),
      rotDeg,
      scale,
      yOffset: 0,
      districtId,
    });
  }

  return out;
}

/**
 * Spatial chunk coordinates for Unity open-world streaming (e.g. 120m x 120m chunks).
 */
export function computeWorldChunkCoords(
  x: number,
  z: number,
  chunkSizeM = DEFAULT_CHUNK_SIZE_M,
): { cx: number; cz: number; key: string } {
  const cx = Math.floor(x / chunkSizeM);
  const cz = Math.floor(z / chunkSizeM);
  return { cx, cz, key: `Chunk_${cx}_${cz}` };
}

export interface WorldChunkGroup<T = WorldPlacedAsset> {
  key: string;
  cx: number;
  cz: number;
  centerX: number;
  centerZ: number;
  items: T[];
}

export function groupWorldIntoChunks(
  assets: WorldPlacedAsset[],
  chunkSizeM = DEFAULT_CHUNK_SIZE_M,
): WorldChunkGroup<WorldPlacedAsset>[] {
  const map = new Map<string, WorldChunkGroup<WorldPlacedAsset>>();
  for (const a of assets) {
    const { cx, cz, key } = computeWorldChunkCoords(a.x, a.z, chunkSizeM);
    let bucket = map.get(key);
    if (!bucket) {
      bucket = {
        key,
        cx,
        cz,
        centerX: (cx + 0.5) * chunkSizeM,
        centerZ: (cz + 0.5) * chunkSizeM,
        items: [],
      };
      map.set(key, bucket);
    }
    bucket.items.push(a);
  }
  return Array.from(map.values()).sort((a, b) => a.cx - b.cx || a.cz - b.cz);
}

/**
 * Exact 1:1 Unity transform conversion for arbitrary Open World coordinates (x, y, z, rotDeg, scale).
 * Matches glTFast X-axis handedness flip (`ux = -x, uy = y, uz = z, rotY = (360 - rotDeg) % 360`).
 */
export function worldAssetToUnityTransform(
  asset: Pick<WorldPlacedAsset, 'x' | 'y' | 'z' | 'rotDeg' | 'scale' | 'scaleY'>,
  coordinateMode: UnityCoordinateMode = 'gltfast',
): UnityTransformSpec {
  const normDeg = (((asset.rotDeg % 360) + 360) % 360);
  const s = Number((asset.scale || 1).toFixed(4));
  const sy = Number((asset.scaleY ?? asset.scale ?? 1).toFixed(4));
  if (coordinateMode === 'unityDirect') {
    return {
      position: {
        x: Number(asset.x.toFixed(4)),
        y: Number(asset.y.toFixed(4)),
        z: Number(asset.z.toFixed(4)),
      },
      rotationEulerDeg: {
        x: 0,
        y: Number(normDeg.toFixed(3)),
        z: 0,
      },
      scale: { x: s, y: sy, z: s },
    };
  }

  const unityRotY = (360 - normDeg) % 360;
  return {
    position: {
      x: Number((-asset.x).toFixed(4)),
      y: Number(asset.y.toFixed(4)),
      z: Number(asset.z.toFixed(4)),
    },
    rotationEulerDeg: {
      x: 0,
      y: Number(unityRotY.toFixed(3)),
      z: 0,
    },
    scale: { x: s, y: sy, z: s },
  };
}

export function computeTerrainHeightBounds(terrain: OpenWorldTerrain): {
  minY: number;
  maxY: number;
  spanY: number;
} {
  let minY = Infinity;
  let maxY = -Infinity;
  for (let i = 0; i < terrain.heights.length; i++) {
    const h = terrain.heights[i];
    if (h < minY) minY = h;
    if (h > maxY) maxY = h;
  }
  if (!Number.isFinite(minY)) minY = 0;
  if (!Number.isFinite(maxY)) maxY = 0;
  return { minY, maxY, spanY: Math.max(1, maxY - minY) };
}

/**
 * Encodes OpenWorldTerrain into Unity-compatible 16-bit little-endian unsigned RAW heightmap bytes.
 * Note: Unity Terrain maps X flipped when matching glTFast, so we mirror X column order for 1:1 alignment!
 */
export function encodeTerrainHeightmapRaw16(
  terrain: OpenWorldTerrain,
  coordinateMode: UnityCoordinateMode = 'gltfast',
): { bytes: Uint8Array; minY: number; maxY: number; spanY: number; resolution: number } {
  const { minY, maxY, spanY } = computeTerrainHeightBounds(terrain);
  const res = terrain.resolution;
  const out = new Uint8Array(res * res * 2);
  const view = new DataView(out.buffer);

  for (let iz = 0; iz < res; iz++) {
    for (let ix = 0; ix < res; ix++) {
      const srcIx = coordinateMode === 'gltfast' ? res - 1 - ix : ix;
      const h = terrain.heights[iz * res + srcIx];
      const norm = Math.max(0, Math.min(1, (h - minY) / spanY));
      const u16 = Math.round(norm * 65535);
      view.setUint16((iz * res + ix) * 2, u16, true);
    }
  }
  return { bytes: out, minY, maxY, spanY, resolution: res };
}

function bytesToBase64(bytes: Uint8Array): string {
  if (typeof Buffer !== 'undefined') {
    return Buffer.from(bytes.buffer, bytes.byteOffset, bytes.byteLength).toString('base64');
  }
  let bin = '';
  const chunkSize = 0x8000;
  for (let i = 0; i < bytes.length; i += chunkSize) {
    bin += String.fromCharCode(...bytes.subarray(i, i + chunkSize));
  }
  return btoa(bin);
}

function base64ToBytes(b64: string): Uint8Array {
  if (typeof Buffer !== 'undefined') {
    const buf = Buffer.from(b64, 'base64');
    return new Uint8Array(buf.buffer, buf.byteOffset, buf.byteLength);
  }
  const bin = atob(b64);
  const out = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i++) {
    out[i] = bin.charCodeAt(i);
  }
  return out;
}

export function serializeOpenWorldProject(project: OpenWorldProject): SerializedOpenWorldProject {
  const heightBytes = new Uint8Array(
    project.terrain.heights.buffer,
    project.terrain.heights.byteOffset,
    project.terrain.heights.byteLength,
  );
  return {
    schemaVersion: project.schemaVersion,
    name: project.name,
    chunkSizeM: project.chunkSizeM,
    terrain: {
      sizeM: project.terrain.sizeM,
      resolution: project.terrain.resolution,
      waterLevel: project.terrain.waterLevel,
      heightsB64: bytesToBase64(heightBytes),
      splatsB64: bytesToBase64(project.terrain.splats),
    },
    assets: project.assets,
    districts: project.districts,
    shadowConfig: project.shadowConfig,
  };
}

export function deserializeOpenWorldProject(raw: SerializedOpenWorldProject): OpenWorldProject {
  const res = raw.terrain?.resolution ?? DEFAULT_TERRAIN_RES;
  const expectedCount = res * res;
  const heightBytes = base64ToBytes(raw.terrain.heightsB64);
  const splatBytes = base64ToBytes(raw.terrain.splatsB64);

  const heights = new Float32Array(expectedCount);
  const copiedFloats = new Float32Array(
    heightBytes.buffer,
    heightBytes.byteOffset,
    Math.min(expectedCount, Math.floor(heightBytes.byteLength / 4)),
  );
  heights.set(copiedFloats);

  const splats = new Uint8Array(expectedCount);
  splats.set(splatBytes.subarray(0, expectedCount));

  return {
    schemaVersion: raw.schemaVersion || OPEN_WORLD_SCHEMA_VERSION,
    name: raw.name || 'Shinobi Open World',
    chunkSizeM: raw.chunkSizeM || DEFAULT_CHUNK_SIZE_M,
    terrain: {
      sizeM: raw.terrain?.sizeM || DEFAULT_WORLD_SIZE_M,
      resolution: res,
      waterLevel: raw.terrain?.waterLevel ?? -1.4,
      heights,
      splats,
    },
    assets: Array.isArray(raw.assets) ? raw.assets : [],
    districts: Array.isArray(raw.districts) ? raw.districts : [],
    shadowConfig: normalizeShadowConfig(raw.shadowConfig),
  };
}

export interface UnityOpenWorldManifest {
  schemaVersion: string;
  generatedAt: string;
  worldName: string;
  coordinateSystem: {
    source: 'Three.js / glTF 2.0 (Right-Handed, Y-up, 1 unit = 1m)';
    unityTarget: 'Unity Left-Handed via glTFast (X-flipped on import, Y-up, 1 unit = 1m)';
    coordinateMode: UnityCoordinateMode;
  };
  worldBounds: {
    sizeM: number;
    halfSizeM: number;
    chunkSizeM: number;
    waterLevelM: number;
  };
  terrain: {
    glbPath: string;
    heightmapRaw16Path: string;
    splatmapJsonPath: string;
    resolution: number;
    minHeightM: number;
    maxHeightM: number;
    spanHeightM: number;
    layers: typeof TERRAIN_LAYERS;
  };
  lighting: {
    timeOfDay: number;
  };
  rendering: {
    shadows: OpenWorldShadowConfig;
  };
  totals: {
    placedAssets: number;
    uniquePrefabs: number;
    chunks: number;
    districts: number;
  };
  uniquePrefabs: Array<{
    pieceId: NarutoPieceId;
    village: VillageId;
    title: string;
    glbPath: string;
    instanceCount: number;
    shadowTier: ShadowTier;
  }>;
  districts: Array<{
    id: string;
    name: string;
    color: string;
    unityPosition: { x: number; y: number; z: number };
  }>;
  chunks: Array<{
    key: string;
    cx: number;
    cz: number;
    unityCenter: { x: number; y: number; z: number };
    assetCount: number;
    assets: Array<{
      uid: string;
      pieceId: NarutoPieceId;
      glbPath: string;
      districtId: string;
      unityTransform: UnityTransformSpec;
      shadowProfile: AssetShadowProfile;
    }>;
  }>;
}

export function buildUnityOpenWorldManifest(
  project: OpenWorldProject,
  options?: {
    timeOfDay?: number;
    coordinateMode?: UnityCoordinateMode;
  },
): UnityOpenWorldManifest {
  const coordinateMode = options?.coordinateMode ?? 'gltfast';
  const shadowConfig = normalizeShadowConfig(project.shadowConfig);
  const bounds = computeTerrainHeightBounds(project.terrain);
  const chunks = groupWorldIntoChunks(project.assets, project.chunkSizeM);

  const prefabCounts = new Map<NarutoPieceId, number>();
  for (const a of project.assets) {
    prefabCounts.set(a.pieceId, (prefabCounts.get(a.pieceId) ?? 0) + 1);
  }

  const uniquePrefabs = Array.from(prefabCounts.entries()).map(([pieceId, instanceCount]) => {
    const spec = NARUTO_PIECE_MAP[pieceId];
    return {
      pieceId,
      village: spec.village,
      title: spec.title,
      glbPath: getPieceRelativeGlbPath(spec.village, spec.fileName),
      instanceCount,
      shadowTier: classifyPieceShadowTier(pieceId),
    };
  });

  const signX = coordinateMode === 'gltfast' ? -1 : 1;

  return {
    schemaVersion: OPEN_WORLD_SCHEMA_VERSION,
    generatedAt: new Date().toISOString(),
    worldName: project.name,
    coordinateSystem: {
      source: 'Three.js / glTF 2.0 (Right-Handed, Y-up, 1 unit = 1m)',
      unityTarget: 'Unity Left-Handed via glTFast (X-flipped on import, Y-up, 1 unit = 1m)',
      coordinateMode,
    },
    worldBounds: {
      sizeM: project.terrain.sizeM,
      halfSizeM: project.terrain.sizeM * 0.5,
      chunkSizeM: project.chunkSizeM,
      waterLevelM: project.terrain.waterLevel,
    },
    terrain: {
      glbPath: 'terrain/world_terrain.glb',
      heightmapRaw16Path: 'terrain/heightmap_16bit.raw',
      splatmapJsonPath: 'terrain/splatmap.json',
      resolution: project.terrain.resolution,
      minHeightM: Number(bounds.minY.toFixed(4)),
      maxHeightM: Number(bounds.maxY.toFixed(4)),
      spanHeightM: Number(bounds.spanY.toFixed(4)),
      layers: TERRAIN_LAYERS,
    },
    lighting: {
      timeOfDay: Number((options?.timeOfDay ?? 0).toFixed(3)),
    },
    rendering: {
      shadows: shadowConfig,
    },
    totals: {
      placedAssets: project.assets.length,
      uniquePrefabs: uniquePrefabs.length,
      chunks: chunks.length,
      districts: project.districts.length,
    },
    uniquePrefabs,
    districts: project.districts.map((d) => {
      const y = sampleTerrainHeight(project.terrain, d.x, d.z);
      return {
        id: d.id,
        name: d.name,
        color: d.color,
        unityPosition: {
          x: Number((d.x * signX).toFixed(3)),
          y: Number(y.toFixed(3)),
          z: Number(d.z.toFixed(3)),
        },
      };
    }),
    chunks: chunks.map((ch) => ({
      key: ch.key,
      cx: ch.cx,
      cz: ch.cz,
      unityCenter: {
        x: Number((ch.centerX * signX).toFixed(3)),
        y: 0,
        z: Number(ch.centerZ.toFixed(3)),
      },
      assetCount: ch.items.length,
      assets: ch.items.map((a) => {
        const spec = NARUTO_PIECE_MAP[a.pieceId];
        return {
          uid: a.uid,
          pieceId: a.pieceId,
          glbPath: getPieceRelativeGlbPath(spec.village, spec.fileName),
          districtId: a.districtId,
          unityTransform: worldAssetToUnityTransform(a, coordinateMode),
          shadowProfile: computeAssetShadowProfile(a.pieceId, a.scale, shadowConfig),
        };
      }),
    })),
  };
}

// ---------------------------------------------------------------------------
// SHAREABLE JSON BLUEPRINT SCHEMATICS (*.shinobi-blueprint.json)
// ---------------------------------------------------------------------------

export const BLUEPRINT_SCHEMA_TYPE = 'shinobi-openworld-blueprint' as const;
export const BLUEPRINT_SCHEMA_VERSION = '1.0.0' as const;

export interface BlueprintAssetItem {
  uid?: string;
  pieceId: NarutoPieceId;
  dx: number;
  dz: number;
  yOffset: number;
  rotDeg: number;
  scale: number;
  districtId?: string;
}

export interface BlueprintDistrictItem {
  id: string;
  name: string;
  dx: number;
  dz: number;
  color: string;
}

export interface OpenWorldBlueprintSchematic {
  schemaType: typeof BLUEPRINT_SCHEMA_TYPE;
  schemaVersion: typeof BLUEPRINT_SCHEMA_VERSION;
  name: string;
  description: string;
  createdAt: string;
  sourceMode: 'openWorld' | 'villageBuilder';
  bounds: {
    widthM: number;
    depthM: number;
    minDx: number;
    maxDx: number;
    minDz: number;
    maxDz: number;
  };
  worldSettings?: {
    suggestedWorldSizeM: number;
    waterLevel: number;
    shadowConfig?: OpenWorldShadowConfig;
  };
  summary: {
    assetCount: number;
    uniquePieceCount: number;
    districtCount: number;
    villagesUsed: VillageId[];
  };
  districts: BlueprintDistrictItem[];
  items: BlueprintAssetItem[];
}

function finalizeBlueprintSchematic(params: {
  name: string;
  description: string;
  sourceMode: 'openWorld' | 'villageBuilder';
  rawItems: BlueprintAssetItem[];
  rawDistricts: BlueprintDistrictItem[];
  centerToBounds: boolean;
  worldSettings?: OpenWorldBlueprintSchematic['worldSettings'];
}): OpenWorldBlueprintSchematic {
  let minX = Infinity;
  let maxX = -Infinity;
  let minZ = Infinity;
  let maxZ = -Infinity;

  for (const item of params.rawItems) {
    if (item.dx < minX) minX = item.dx;
    if (item.dx > maxX) maxX = item.dx;
    if (item.dz < minZ) minZ = item.dz;
    if (item.dz > maxZ) maxZ = item.dz;
  }

  if (!Number.isFinite(minX)) {
    minX = 0;
    maxX = 0;
    minZ = 0;
    maxZ = 0;
  }

  const cx = params.centerToBounds ? (minX + maxX) * 0.5 : 0;
  const cz = params.centerToBounds ? (minZ + maxZ) * 0.5 : 0;

  const items: BlueprintAssetItem[] = params.rawItems.map((it) => ({
    uid: it.uid,
    pieceId: it.pieceId,
    dx: Number((it.dx - cx).toFixed(3)),
    dz: Number((it.dz - cz).toFixed(3)),
    yOffset: Number((it.yOffset || 0).toFixed(3)),
    rotDeg: Number(((((it.rotDeg % 360) + 360) % 360)).toFixed(2)),
    scale: Number((it.scale || 1).toFixed(3)),
    districtId: it.districtId,
  }));

  const districts: BlueprintDistrictItem[] = params.rawDistricts.map((d) => ({
    id: d.id,
    name: d.name,
    dx: Number((d.dx - cx).toFixed(3)),
    dz: Number((d.dz - cz).toFixed(3)),
    color: d.color,
  }));

  const uniquePieces = new Set<NarutoPieceId>();
  const villagesSet = new Set<VillageId>();
  for (const it of items) {
    uniquePieces.add(it.pieceId);
    const spec = NARUTO_PIECE_MAP[it.pieceId];
    if (spec) villagesSet.add(spec.village);
  }

  const minDx = Number((minX - cx).toFixed(3));
  const maxDx = Number((maxX - cx).toFixed(3));
  const minDz = Number((minZ - cz).toFixed(3));
  const maxDz = Number((maxZ - cz).toFixed(3));

  return {
    schemaType: BLUEPRINT_SCHEMA_TYPE,
    schemaVersion: BLUEPRINT_SCHEMA_VERSION,
    name: params.name.trim() || 'Shinobi Layout Blueprint',
    description: params.description.trim(),
    createdAt: new Date().toISOString(),
    sourceMode: params.sourceMode,
    bounds: {
      widthM: Number(Math.max(0, maxDx - minDx).toFixed(2)),
      depthM: Number(Math.max(0, maxDz - minDz).toFixed(2)),
      minDx,
      maxDx,
      minDz,
      maxDz,
    },
    worldSettings: params.worldSettings,
    summary: {
      assetCount: items.length,
      uniquePieceCount: uniquePieces.size,
      districtCount: districts.length,
      villagesUsed: Array.from(villagesSet),
    },
    districts,
    items,
  };
}

export function exportOpenWorldToBlueprint(
  project: OpenWorldProject,
  options?: {
    name?: string;
    description?: string;
    centerToBounds?: boolean;
  },
): OpenWorldBlueprintSchematic {
  const centerToBounds = options?.centerToBounds ?? true;
  const rawItems: BlueprintAssetItem[] = project.assets.map((a) => ({
    uid: a.uid,
    pieceId: a.pieceId,
    dx: a.x,
    dz: a.z,
    yOffset: a.yOffset,
    rotDeg: a.rotDeg,
    scale: a.scale,
    districtId: a.districtId,
  }));
  const rawDistricts: BlueprintDistrictItem[] = project.districts.map((d) => ({
    id: d.id,
    name: d.name,
    dx: d.x,
    dz: d.z,
    color: d.color,
  }));

  return finalizeBlueprintSchematic({
    name: options?.name ?? `${project.name} Blueprint`,
    description:
      options?.description ??
      `Exported ${project.assets.length} modular structures & props across ${project.districts.length} districts.`,
    sourceMode: 'openWorld',
    rawItems,
    rawDistricts,
    centerToBounds,
    worldSettings: {
      suggestedWorldSizeM: project.terrain.sizeM,
      waterLevel: project.terrain.waterLevel,
      shadowConfig: normalizeShadowConfig(project.shadowConfig),
    },
  });
}

export function exportVillagePiecesToBlueprint(
  pieces: Array<{ uid: string; pieceId: NarutoPieceId; gx: number; gz: number; rot: 0 | 1 | 2 | 3 }>,
  options: {
    name: string;
    description?: string;
    centerToBounds?: boolean;
  },
): OpenWorldBlueprintSchematic {
  const rawItems: BlueprintAssetItem[] = pieces.map((p) => ({
    uid: p.uid,
    pieceId: p.pieceId,
    dx: p.gx * GRID_UNIT,
    dz: p.gz * GRID_UNIT,
    yOffset: 0,
    rotDeg: p.rot * 90,
    scale: 1,
    districtId: 'center',
  }));
  return finalizeBlueprintSchematic({
    name: options.name,
    description:
      options.description ??
      `Exported modular village configuration (${pieces.length} pieces on ${GRID_UNIT}m grid).`,
    sourceMode: 'villageBuilder',
    rawItems,
    rawDistricts: [],
    centerToBounds: options.centerToBounds ?? true,
  });
}

export type BlueprintParseResult =
  | { ok: true; blueprint: OpenWorldBlueprintSchematic }
  | { ok: false; error: string };

export function parseBlueprintSchematicJson(jsonText: string): BlueprintParseResult {
  const trimmed = jsonText.trim();
  if (!trimmed) {
    return { ok: false, error: 'Blueprint JSON input is empty.' };
  }

  let parsed: unknown;
  try {
    parsed = JSON.parse(trimmed);
  } catch (err) {
    return {
      ok: false,
      error: `Invalid JSON syntax: ${err instanceof Error ? err.message : 'Unable to parse'}`,
    };
  }

  if (!parsed || typeof parsed !== 'object') {
    return { ok: false, error: 'Blueprint JSON must be a JSON object.' };
  }

  const obj = parsed as Record<string, unknown>;
  if (obj.schemaType !== BLUEPRINT_SCHEMA_TYPE) {
    return {
      ok: false,
      error: `Unsupported schemaType "${String(obj.schemaType ?? 'missing')}". Expected "${BLUEPRINT_SCHEMA_TYPE}".`,
    };
  }

  if (!Array.isArray(obj.items)) {
    return { ok: false, error: 'Blueprint JSON must contain an "items" array.' };
  }

  const validItems: BlueprintAssetItem[] = [];
  for (let i = 0; i < obj.items.length; i++) {
    const raw = obj.items[i] as Record<string, unknown> | null;
    if (!raw || typeof raw !== 'object') {
      return { ok: false, error: `Blueprint item #${i + 1} is not an object.` };
    }
    const pieceId = raw.pieceId as NarutoPieceId;
    if (typeof pieceId !== 'string' || !NARUTO_PIECE_MAP[pieceId]) {
      return {
        ok: false,
        error: `Blueprint item #${i + 1} references unknown pieceId "${String(raw.pieceId)}".`,
      };
    }
    if (
      typeof raw.dx !== 'number' ||
      !Number.isFinite(raw.dx) ||
      typeof raw.dz !== 'number' ||
      !Number.isFinite(raw.dz)
    ) {
      return {
        ok: false,
        error: `Blueprint item #${i + 1} ("${pieceId}") has invalid dx/dz coordinates.`,
      };
    }
    validItems.push({
      uid: typeof raw.uid === 'string' ? raw.uid : undefined,
      pieceId,
      dx: raw.dx,
      dz: raw.dz,
      yOffset: typeof raw.yOffset === 'number' && Number.isFinite(raw.yOffset) ? raw.yOffset : 0,
      rotDeg: typeof raw.rotDeg === 'number' && Number.isFinite(raw.rotDeg) ? raw.rotDeg : 0,
      scale:
        typeof raw.scale === 'number' && Number.isFinite(raw.scale) && raw.scale > 0
          ? raw.scale
          : 1,
      districtId: typeof raw.districtId === 'string' ? raw.districtId : 'center',
    });
  }

  const validDistricts: BlueprintDistrictItem[] = [];
  if (Array.isArray(obj.districts)) {
    for (let i = 0; i < obj.districts.length; i++) {
      const d = obj.districts[i] as Record<string, unknown> | null;
      if (
        d &&
        typeof d === 'object' &&
        typeof d.name === 'string' &&
        typeof d.dx === 'number' &&
        Number.isFinite(d.dx) &&
        typeof d.dz === 'number' &&
        Number.isFinite(d.dz)
      ) {
        validDistricts.push({
          id: typeof d.id === 'string' && d.id ? d.id : `bp-dist-${i}`,
          name: d.name,
          dx: d.dx,
          dz: d.dz,
          color: typeof d.color === 'string' ? d.color : '#f59e0b',
        });
      }
    }
  }

  let worldSettings: OpenWorldBlueprintSchematic['worldSettings'];
  if (obj.worldSettings && typeof obj.worldSettings === 'object') {
    const ws = obj.worldSettings as Record<string, unknown>;
    worldSettings = {
      suggestedWorldSizeM:
        typeof ws.suggestedWorldSizeM === 'number' && Number.isFinite(ws.suggestedWorldSizeM)
          ? ws.suggestedWorldSizeM
          : DEFAULT_WORLD_SIZE_M,
      waterLevel:
        typeof ws.waterLevel === 'number' && Number.isFinite(ws.waterLevel) ? ws.waterLevel : -1.4,
      shadowConfig: ws.shadowConfig
        ? normalizeShadowConfig(ws.shadowConfig as Partial<OpenWorldShadowConfig>)
        : undefined,
    };
  }

  const blueprint = finalizeBlueprintSchematic({
    name: typeof obj.name === 'string' ? obj.name : 'Imported Shinobi Blueprint',
    description: typeof obj.description === 'string' ? obj.description : '',
    sourceMode: obj.sourceMode === 'villageBuilder' ? 'villageBuilder' : 'openWorld',
    rawItems: validItems,
    rawDistricts: validDistricts,
    centerToBounds: false,
    worldSettings,
  });

  if (typeof obj.createdAt === 'string' && obj.createdAt) {
    blueprint.createdAt = obj.createdAt;
  }

  return { ok: true, blueprint };
}

export function instantiateBlueprintOntoWorld(
  blueprint: OpenWorldBlueprintSchematic,
  options: {
    mode: 'replace' | 'stamp';
    originX: number;
    originZ: number;
    rotDeg?: number;
    scaleMultiplier?: number;
    terrain: OpenWorldTerrain;
    existingAssets?: WorldPlacedAsset[];
    existingDistricts?: WorldDistrictMarker[];
    uidPrefix?: string;
  },
): {
  assets: WorldPlacedAsset[];
  districts: WorldDistrictMarker[];
  spawnedCount: number;
} {
  const rotDeg = options.rotDeg ?? 0;
  const scaleMult =
    options.scaleMultiplier && Number.isFinite(options.scaleMultiplier) && options.scaleMultiplier > 0
      ? options.scaleMultiplier
      : 1;
  const rad = (rotDeg * Math.PI) / 180;
  const cos = Math.cos(rad);
  const sin = Math.sin(rad);
  const prefix = options.uidPrefix ?? `bp-${Date.now().toString(36)}`;

  const spawnedAssets: WorldPlacedAsset[] = blueprint.items.map((item, idx) => {
    const lx = item.dx * scaleMult;
    const lz = item.dz * scaleMult;
    const rx = lx * cos + lz * sin;
    const rz = -lx * sin + lz * cos;
    const wx = clampWorldCoord(options.originX + rx, options.terrain.sizeM);
    const wz = clampWorldCoord(options.originZ + rz, options.terrain.sizeM);
    const yOffset = Number(((item.yOffset || 0) * scaleMult).toFixed(3));
    const wy = sampleTerrainHeight(options.terrain, wx, wz) + yOffset;
    const totalRot = (((item.rotDeg + rotDeg) % 360) + 360) % 360;

    return {
      uid: `${prefix}-${idx}`,
      pieceId: item.pieceId,
      x: Number(wx.toFixed(3)),
      y: Number(wy.toFixed(3)),
      z: Number(wz.toFixed(3)),
      rotDeg: Number(totalRot.toFixed(2)),
      scale: Number(((item.scale || 1) * scaleMult).toFixed(3)),
      yOffset,
      districtId: item.districtId || 'center',
    };
  });

  const spawnedDistricts: WorldDistrictMarker[] = blueprint.districts.map((d, idx) => {
    const lx = d.dx * scaleMult;
    const lz = d.dz * scaleMult;
    const rx = lx * cos + lz * sin;
    const rz = -lx * sin + lz * cos;
    const wx = clampWorldCoord(options.originX + rx, options.terrain.sizeM);
    const wz = clampWorldCoord(options.originZ + rz, options.terrain.sizeM);
    return {
      id: options.mode === 'replace' ? d.id : `${prefix}-dist-${idx}`,
      name: d.name,
      x: Number(wx.toFixed(2)),
      z: Number(wz.toFixed(2)),
      color: d.color,
    };
  });

  if (options.mode === 'replace') {
    return {
      assets: spawnedAssets,
      districts:
        spawnedDistricts.length > 0 ? spawnedDistricts : (options.existingDistricts ?? []),
      spawnedCount: spawnedAssets.length,
    };
  }

  const existingAssets = options.existingAssets ?? [];
  const existingDistricts = options.existingDistricts ?? [];
  const existingNames = new Set(existingDistricts.map((d) => d.name.toLowerCase()));
  const mergedDistricts = [
    ...existingDistricts,
    ...spawnedDistricts.filter((d) => !existingNames.has(d.name.toLowerCase())),
  ];

  return {
    assets: [...existingAssets, ...spawnedAssets],
    districts: mergedDistricts,
    spawnedCount: spawnedAssets.length,
  };
}
