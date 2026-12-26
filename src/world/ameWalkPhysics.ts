import { OpenWorldTerrain, sampleTerrainHeight } from './openWorldModel';
import {
  AME_CITY_BOUNDS,
  AME_EW_ROAD_CORRIDORS,
  AME_NS_ROAD_CORRIDORS,
  isAmeCitadelTerrace,
  isAmeWaterAt,
} from './hiddenRainWorld';

export const AME_WALK_EYE_HEIGHT_M = 1.75;
export const AME_WALK_SPEED_MPS = 8.5;
export const AME_SPRINT_SPEED_MPS = 17.5;
export const AME_WALK_BOB_AMP_M = 0.048;
export const AME_WALK_BOB_FREQ_WALK = 9.2;
export const AME_WALK_BOB_FREQ_SPRINT = 13.8;

export interface AmeWalkSpotPreset {
  id: string;
  label: string;
  japaneseTag: string;
  x: number;
  z: number;
  /** Initial look target offset relative to eye position (dx, dy, dz) */
  lookDir: [number, number, number];
}

/**
 * Curated ground-level (1.75m human eye-height) walking starting points across Amegakure.
 * Every spawn stands cleanly on dry paved street/promenade facing an iconic upward vista.
 */
export const AME_WALK_SPAWN_PRESETS: readonly AmeWalkSpotPreset[] = [
  {
    id: 'neon-market-street',
    label: 'Neon Market',
    japaneseTag: '雨傘市場通り',
    x: -60.2,
    z: 155.5,
    lookDir: [-0.22, 0.14, -0.96],
  },
  {
    id: 'spire-canyon-street',
    label: 'Spire Canyon',
    japaneseTag: '摩天楼通り',
    x: 61.0,
    z: 155.0,
    lookDir: [0.18, 0.22, -0.96],
  },
  {
    id: 'citadel-street',
    label: 'Citadel Street',
    japaneseTag: '中枢大通り',
    x: -6.8,
    z: -25.5,
    lookDir: [0.16, 0.16, -0.97],
  },
  {
    id: 'canal-promenade',
    label: 'Grand Canal',
    japaneseTag: '中央運河橋',
    x: -3.2,
    z: 102.0,
    lookDir: [0.08, -0.08, -0.99],
  },
] as const;

interface WalkableBridgeSpan {
  axis: 'ew' | 'ns';
  cx: number;
  cz: number;
  halfSpanAlong: number;
  halfWidthAcross: number;
  baseDeckY: number;
  archCrownM: number;
}

/**
 * Exact pedestrian-walkable canal bridge corridors matching `hiddenRainWorld.ts` placements.
 * Lets players walk seamlessly across the Grand Central Canal, Cross-City Sluice Canal,
 * and Twin Side Canals without ever dipping into canal water.
 */
export const AME_WALKABLE_BRIDGES: readonly WalkableBridgeSpan[] = [
  // Grand Central Canal (x ∈ [-18, 18]) E-W crossings
  { axis: 'ew', cx: 0, cz: 42, halfSpanAlong: 18.5, halfWidthAcross: 4.8, baseDeckY: 2.95, archCrownM: 0.75 },
  { axis: 'ew', cx: 0, cz: 66, halfSpanAlong: 18.5, halfWidthAcross: 4.5, baseDeckY: 2.95, archCrownM: 2.85 },
  { axis: 'ew', cx: 0, cz: 84, halfSpanAlong: 18.5, halfWidthAcross: 4.8, baseDeckY: 2.95, archCrownM: 0.72 },
  { axis: 'ew', cx: 0, cz: 102, halfSpanAlong: 18.5, halfWidthAcross: 4.5, baseDeckY: 2.95, archCrownM: 2.90 },
  { axis: 'ew', cx: 0, cz: 134, halfSpanAlong: 18.5, halfWidthAcross: 5.2, baseDeckY: 2.85, archCrownM: 0.45 },
  { axis: 'ew', cx: 0, cz: 162, halfSpanAlong: 18.5, halfWidthAcross: 4.8, baseDeckY: 2.95, archCrownM: 0.75 },
  { axis: 'ew', cx: 0, cz: 192, halfSpanAlong: 19.0, halfWidthAcross: 5.6, baseDeckY: 2.85, archCrownM: 0.35 },

  // Cross-City E-W Sluice Canal (z ∈ [4, 30]) N-S avenue crossings
  { axis: 'ns', cx: -186, cz: 17, halfSpanAlong: 14.5, halfWidthAcross: 4.6, baseDeckY: 3.1, archCrownM: 0.85 },
  { axis: 'ns', cx: -134, cz: 17, halfSpanAlong: 14.5, halfWidthAcross: 4.6, baseDeckY: 3.1, archCrownM: 0.55 },
  { axis: 'ns', cx: -64, cz: 17, halfSpanAlong: 14.5, halfWidthAcross: 5.2, baseDeckY: 3.1, archCrownM: 0.6 },
  { axis: 'ns', cx: 64, cz: 17, halfSpanAlong: 14.5, halfWidthAcross: 5.2, baseDeckY: 3.1, archCrownM: 0.85 },
  { axis: 'ns', cx: 134, cz: 17, halfSpanAlong: 14.5, halfWidthAcross: 4.6, baseDeckY: 3.1, archCrownM: 0.55 },
  { axis: 'ns', cx: 186, cz: 17, halfSpanAlong: 14.5, halfWidthAcross: 4.6, baseDeckY: 3.1, archCrownM: 0.6 },

  // Twin Southern Side Canals (x = ±112) E-W crossings
  { axis: 'ew', cx: -112, cz: 76, halfSpanAlong: 13.5, halfWidthAcross: 4.6, baseDeckY: 2.85, archCrownM: 0.8 },
  { axis: 'ew', cx: -112, cz: 114, halfSpanAlong: 13.5, halfWidthAcross: 4.6, baseDeckY: 2.85, archCrownM: 0.5 },
  { axis: 'ew', cx: -112, cz: 152, halfSpanAlong: 13.5, halfWidthAcross: 4.6, baseDeckY: 2.85, archCrownM: 0.55 },
  { axis: 'ew', cx: 112, cz: 76, halfSpanAlong: 13.5, halfWidthAcross: 4.6, baseDeckY: 2.85, archCrownM: 0.8 },
  { axis: 'ew', cx: 112, cz: 114, halfSpanAlong: 13.5, halfWidthAcross: 4.6, baseDeckY: 2.85, archCrownM: 0.5 },
  { axis: 'ew', cx: 112, cz: 152, halfSpanAlong: 13.5, halfWidthAcross: 4.6, baseDeckY: 2.85, archCrownM: 0.55 },
] as const;

/**
 * Returns the elevated walkable deck height (meters) if `(x, z)` is on one of Amegakure's
 * canal bridges, or `null` otherwise.
 */
export function resolveWalkableBridgeDeckY(x: number, z: number): number | null {
  for (let i = 0; i < AME_WALKABLE_BRIDGES.length; i++) {
    const b = AME_WALKABLE_BRIDGES[i];
    if (b.axis === 'ew') {
      const dx = Math.abs(x - b.cx);
      const dz = Math.abs(z - b.cz);
      if (dx <= b.halfSpanAlong && dz <= b.halfWidthAcross) {
        const t = Math.max(0, 1 - dx / b.halfSpanAlong);
        const arch = Math.sin(t * Math.PI * 0.5) * b.archCrownM;
        return b.baseDeckY + arch;
      }
    } else {
      const dz = Math.abs(z - b.cz);
      const dx = Math.abs(x - b.cx);
      if (dz <= b.halfSpanAlong && dx <= b.halfWidthAcross) {
        const t = Math.max(0, 1 - dz / b.halfSpanAlong);
        const arch = Math.sin(t * Math.PI * 0.5) * b.archCrownM;
        return b.baseDeckY + arch;
      }
    }
  }
  return null;
}

/**
 * True when `(x, z)` is safely walkable on Amegakure's concrete island decks,
 * Citadel terrace, or across any canal bridge span.
 */
export function isAmegakureWalkable(terrain: OpenWorldTerrain, x: number, z: number): boolean {
  const b = AME_CITY_BOUNDS;
  const pad = 2.0;
  if (x < b.minX + pad || x > b.maxX - pad || z < b.minZ + pad || z > b.maxZ - pad) {
    return false;
  }
  if (resolveWalkableBridgeDeckY(x, z) !== null) {
    return true;
  }
  if (isAmeWaterAt(x, z)) {
    return false;
  }
  return sampleTerrainHeight(terrain, x, z) >= terrain.waterLevel + 0.8;
}

/**
 * Computes exact ground-surface Y elevation at `(x, z)` including:
 * - Canal bridge decks & arches
 * - Raised beveled sidewalks (`+0.28m`)
 * - Wet asphalt roadways (`+0.13m`)
 * - Citadel Crown & ward courtyard plazas (`+0.14m`)
 */
export function sampleAmegakureWalkSurfaceY(
  terrain: OpenWorldTerrain,
  x: number,
  z: number,
): number {
  const bridgeY = resolveWalkableBridgeDeckY(x, z);
  const rawTerrainY = sampleTerrainHeight(terrain, x, z);

  if (bridgeY !== null) {
    return Math.max(rawTerrainY + 0.12, bridgeY);
  }

  const baseY = Math.max(terrain.waterLevel + 0.25, rawTerrainY);
  if (isAmeCitadelTerrace(x, z)) {
    return baseY + 0.14;
  }

  // Check if standing on a raised sidewalk vs roadway along any NS or EW corridor
  let onRoad = false;
  let onSidewalk = false;
  const grateW = 0.72;

  for (let i = 0; i < AME_NS_ROAD_CORRIDORS.length; i++) {
    const c = AME_NS_ROAD_CORRIDORS[i];
    const dist = Math.abs(x - c.x);
    const hw = c.roadW * 0.5;
    if (dist <= hw + grateW) {
      onRoad = true;
    } else if (dist <= hw + grateW + c.walkW) {
      onSidewalk = true;
    }
  }

  for (let i = 0; i < AME_EW_ROAD_CORRIDORS.length; i++) {
    const c = AME_EW_ROAD_CORRIDORS[i];
    const dist = Math.abs(z - c.z);
    const hw = c.roadW * 0.5;
    if (dist <= hw + grateW) {
      onRoad = true;
    } else if (dist <= hw + grateW + c.walkW) {
      onSidewalk = true;
    }
  }

  // Intersections stay at asphalt road elevation (sidewalks are clipped there)
  if (onRoad) {
    return baseY + 0.13;
  }
  if (onSidewalk) {
    return baseY + 0.28;
  }
  return baseY + 0.1;
}

/**
 * Picks the best street-level drop point when toggling into Walk Mode from any aerial position.
 * If the player is already over walkable city streets, drops straight down onto the ground
 * directly beneath them; if over the surrounding Rain Lake or a canal, snaps to the nearest
 * curated street spawn preset.
 */
export function resolveBestWalkDropPosition(
  terrain: OpenWorldTerrain,
  currentX: number,
  currentZ: number,
): { x: number; y: number; z: number; lookDir: [number, number, number] | null } {
  if (isAmegakureWalkable(terrain, currentX, currentZ)) {
    const surfaceY = sampleAmegakureWalkSurfaceY(terrain, currentX, currentZ);
    return {
      x: currentX,
      y: surfaceY + AME_WALK_EYE_HEIGHT_M,
      z: currentZ,
      lookDir: null,
    };
  }

  // Find closest curated walkable street preset
  let best = AME_WALK_SPAWN_PRESETS[0];
  let bestDistSq = Infinity;
  for (const preset of AME_WALK_SPAWN_PRESETS) {
    const dx = preset.x - currentX;
    const dz = preset.z - currentZ;
    const d2 = dx * dx + dz * dz;
    if (d2 < bestDistSq) {
      bestDistSq = d2;
      best = preset;
    }
  }
  const surfaceY = sampleAmegakureWalkSurfaceY(terrain, best.x, best.z);
  return {
    x: best.x,
    y: surfaceY + AME_WALK_EYE_HEIGHT_M,
    z: best.z,
    lookDir: best.lookDir,
  };
}

export interface WalkStepInput {
  x: number;
  y: number;
  z: number;
  fwdInput: number;
  strafeInput: number;
  sprint: boolean;
  forwardX: number;
  forwardZ: number;
  dt: number;
  walkPhase: number;
  /** Enable Amegakure canal/seawall edge sliding (disable for non-Amegakure worlds) */
  enforceAmeWaterBounds?: boolean;
}

export interface WalkStepResult {
  x: number;
  y: number;
  z: number;
  surfaceY: number;
  walkPhase: number;
  isMoving: boolean;
  isOnBridge: boolean;
}

/**
 * Pure frame-rate-independent pedestrian walk step:
 * - Comfortable 1:1 human walk (8.5 m/s) & shinobi sprint (17.5 m/s)
 * - Axis-separated smooth sliding along canal embankments & seawalls
 * - Exponential damping onto sidewalk curbs, bridge arches, and Citadel terrace ramp
 * - Subtle vertical stride head-bob when walking
 */
export function stepAmegakureWalkMovement(
  terrain: OpenWorldTerrain,
  input: WalkStepInput,
): WalkStepResult {
  const dt = Math.min(0.05, Math.max(0.001, input.dt));
  const enforceAme = input.enforceAmeWaterBounds ?? true;

  const fLen = Math.hypot(input.forwardX, input.forwardZ);
  const fx = fLen > 1e-6 ? input.forwardX / fLen : 0;
  const fz = fLen > 1e-6 ? input.forwardZ / fLen : -1;
  // Right vector in Three.js XZ plane (forward × up(0,1,0) = (-fz, 0, fx))
  const rx = -fz;
  const rz = fx;

  let moveX = fx * input.fwdInput + rx * input.strafeInput;
  let moveZ = fz * input.fwdInput + rz * input.strafeInput;
  const moveLen = Math.hypot(moveX, moveZ);
  const isMoving = moveLen > 1e-4;

  let nextX = input.x;
  let nextZ = input.z;

  if (isMoving) {
    moveX /= moveLen;
    moveZ /= moveLen;
    const speed = input.sprint ? AME_SPRINT_SPEED_MPS : AME_WALK_SPEED_MPS;
    const candX = input.x + moveX * speed * dt;
    const candZ = input.z + moveZ * speed * dt;

    if (enforceAme) {
      if (isAmegakureWalkable(terrain, candX, candZ)) {
        nextX = candX;
        nextZ = candZ;
      } else if (isAmegakureWalkable(terrain, candX, input.z)) {
        nextX = candX;
      } else if (isAmegakureWalkable(terrain, input.x, candZ)) {
        nextZ = candZ;
      }
    } else {
      const halfBound = terrain.sizeM * 0.48;
      nextX = Math.max(-halfBound, Math.min(halfBound, candX));
      nextZ = Math.max(-halfBound, Math.min(halfBound, candZ));
    }
  }

  const surfaceY = enforceAme
    ? sampleAmegakureWalkSurfaceY(terrain, nextX, nextZ)
    : Math.max(terrain.waterLevel + 0.25, sampleTerrainHeight(terrain, nextX, nextZ));

  const nextPhase = isMoving
    ? input.walkPhase + dt * (input.sprint ? AME_WALK_BOB_FREQ_SPRINT : AME_WALK_BOB_FREQ_WALK)
    : input.walkPhase;
  const bobOffset = isMoving ? Math.sin(nextPhase) * AME_WALK_BOB_AMP_M : 0;

  const targetEyeY = surfaceY + AME_WALK_EYE_HEIGHT_M + bobOffset;
  // Frame-rate-independent exponential height damping so curb steps & bridge arches feel silky smooth
  const dampK = 1 - Math.exp(-14.0 * dt);
  const nextY = input.y + (targetEyeY - input.y) * dampK;

  return {
    x: nextX,
    y: nextY,
    z: nextZ,
    surfaceY,
    walkPhase: nextPhase,
    isMoving,
    isOnBridge: enforceAme && resolveWalkableBridgeDeckY(nextX, nextZ) !== null,
  };
}
