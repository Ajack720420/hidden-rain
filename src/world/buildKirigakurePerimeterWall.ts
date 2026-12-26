import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { KiriMaterialPalette } from '../naruto/kiriMaterials';
import { createMossRooftopCrown } from '../naruto/kiriGeometryHelpers';
import { OpenWorldTerrain, sampleTerrainHeight } from './openWorldModel';

export type PerimeterBastionCapStyle = 'mossRim' | 'cobaltDome' | 'plumDome';
export type PerimeterBastionTier = 'standard' | 'grand' | 'gateFlank';

export interface PerimeterWallWaypoint {
  id: string;
  x: number;
  z: number;
  /** Minimum absolute world top Y (ensures seamless Sea-Gate docking and commanding height over water) */
  minTopY: number;
  /** Minimum height of wall crest above local sampled terrain */
  heightAboveTerrain: number;
  /** Optional cylindrical fortress watchtower bastion fused seamlessly at this waypoint */
  bastion?: {
    radius: number;
    extraHeight: number;
    capStyle: PerimeterBastionCapStyle;
    seed: number;
    tier?: PerimeterBastionTier;
  };
  /** Optional carved arched canal water-gate sluice centered ON this segment (Cross-Canals) */
  canalWaterGate?: {
    spanWidth: number;
    archHeight: number;
  };
  /** Optional carved stone mountain-stream culvert arch (does not count toward the 4 Cross-Canal water-gates) */
  feederCulvert?: {
    spanWidth: number;
    archHeight: number;
    archOffsetT?: number;
  };
}

export interface PerimeterWallSegmentSpec {
  id: string;
  wing: 'west' | 'east';
  startX: number;
  startZ: number;
  endX: number;
  endZ: number;
  length: number;
  startTopY: number;
  endTopY: number;
  bottomY: number;
  hasCanalArch: boolean;
  hasFeederCulvert: boolean;
  archWidth?: number;
  archHeight?: number;
  archOffsetT?: number;
  isSeawall: boolean;
}

export interface KirigakurePerimeterWallData {
  seaGateJunctionWest: { x: number; z: number; topY: number };
  seaGateJunctionEast: { x: number; z: number; topY: number };
  westWaypoints: PerimeterWallWaypoint[];
  eastWaypoints: PerimeterWallWaypoint[];
  segments: PerimeterWallSegmentSpec[];
  totalLengthM: number;
  bastionCount: number;
  canalWaterGateCount: number;
}

/**
 * Pure deterministic blueprint for the continuous, unbroken 1:1 Kirigakure Village Perimeter Fortress Wall.
 * - Fuses millimeter-tight into BOTH bastions of the Harbor Sea-Gate (`x = ±13.0, z = 290.0`).
 * - Sweeps continuously across the ENTIRE width of the southern maritime entrance (`x = -266 .. +264`),
 *   crowning the seaward rim of the West Breakwater & East Lighthouse Bluff with stepped basalt wave-breakers.
 * - Turns north at the SW & SE Grand Corner Bastions and encircles the ENTIRE Western & Eastern village
 *   borders (`x ≈ ±280`), bridging all four Cross-Canal mouths (`z = +116` & `z = -12`) with
 *   carved iron-grated fortress water-gatehouse pavilions, before curving across the northern mountain
 *   flanks (spanning the Mountain Feeder Streams under stone culvert arches) right up beside the Mizukage Citadel!
 */
export function buildKirigakurePerimeterWallData(
  terrain?: OpenWorldTerrain,
): KirigakurePerimeterWallData {
  const westWaypoints: PerimeterWallWaypoint[] = [
    // Fused directly inside the West Bastion of kiriSeaGateLighthouse (x = -13.73 outer edge, z = 290, deck ~12.6m)
    { id: 'W0-seagate-join', x: -13.0, z: 290.0, minTopY: 12.6, heightAboveTerrain: 9.2 },
    {
      id: 'W0b-seagate-flank',
      x: -25.0,
      z: 293.0,
      minTopY: 13.2,
      heightAboveTerrain: 9.0,
      bastion: { radius: 4.3, extraHeight: 6.4, capStyle: 'mossRim', seed: 7, tier: 'gateFlank' },
    },
    {
      id: 'W1-inner-breakwater',
      x: -52.0,
      z: 302.0,
      minTopY: 14.0,
      heightAboveTerrain: 8.6,
      bastion: { radius: 4.7, extraHeight: 7.0, capStyle: 'plumDome', seed: 11, tier: 'standard' },
    },
    {
      id: 'W2-mid-breakwater',
      x: -90.0,
      z: 310.0,
      minTopY: 15.0,
      heightAboveTerrain: 8.2,
      bastion: { radius: 5.4, extraHeight: 9.2, capStyle: 'mossRim', seed: 23, tier: 'grand' },
    },
    {
      id: 'W3-outer-headland',
      x: -134.0,
      z: 307.0,
      minTopY: 14.6,
      heightAboveTerrain: 8.4,
      bastion: { radius: 4.8, extraHeight: 7.0, capStyle: 'cobaltDome', seed: 31, tier: 'standard' },
    },
    {
      id: 'W4-west-cove-barrier',
      x: -176.0,
      z: 295.0,
      minTopY: 14.0,
      heightAboveTerrain: 8.8,
      bastion: { radius: 4.6, extraHeight: 6.6, capStyle: 'mossRim', seed: 41, tier: 'standard' },
    },
    {
      id: 'W5-sw-spit',
      x: -218.0,
      z: 277.0,
      minTopY: 14.2,
      heightAboveTerrain: 8.8,
      bastion: { radius: 4.8, extraHeight: 7.0, capStyle: 'plumDome', seed: 53, tier: 'standard' },
    },
    {
      id: 'W6-sw-corner-bastion',
      x: -252.0,
      z: 243.0,
      minTopY: 15.2,
      heightAboveTerrain: 9.0,
      bastion: { radius: 5.9, extraHeight: 10.2, capStyle: 'cobaltDome', seed: 67, tier: 'grand' },
    },
    {
      id: 'W7-sw-mariner-border',
      x: -272.0,
      z: 192.0,
      minTopY: 14.8,
      heightAboveTerrain: 8.8,
      bastion: { radius: 4.7, extraHeight: 6.8, capStyle: 'cobaltDome', seed: 79, tier: 'standard' },
    },
    {
      id: 'W8-west-south-canal-approach',
      x: -278.0,
      z: 136.0,
      minTopY: 14.4,
      heightAboveTerrain: 8.8,
      bastion: { radius: 4.6, extraHeight: 6.8, capStyle: 'mossRim', seed: 89, tier: 'gateFlank' },
    },
    {
      id: 'W9-west-south-canal-northbank',
      x: -278.0,
      z: 96.0,
      minTopY: 14.4,
      heightAboveTerrain: 8.8,
      bastion: { radius: 4.6, extraHeight: 6.8, capStyle: 'mossRim', seed: 97, tier: 'gateFlank' },
      canalWaterGate: { spanWidth: 16.0, archHeight: 8.8 },
    },
    {
      id: 'W10-west-mid-valley',
      x: -282.0,
      z: 42.0,
      minTopY: 14.8,
      heightAboveTerrain: 8.8,
      bastion: { radius: 5.4, extraHeight: 9.0, capStyle: 'plumDome', seed: 109, tier: 'grand' },
    },
    {
      id: 'W11-west-north-canal-southbank',
      x: -278.0,
      z: 8.0,
      minTopY: 14.4,
      heightAboveTerrain: 8.8,
      bastion: { radius: 4.6, extraHeight: 6.8, capStyle: 'cobaltDome', seed: 127, tier: 'gateFlank' },
    },
    {
      id: 'W12-west-north-canal-northbank',
      x: -278.0,
      z: -32.0,
      minTopY: 14.4,
      heightAboveTerrain: 8.8,
      bastion: { radius: 4.6, extraHeight: 6.8, capStyle: 'cobaltDome', seed: 137, tier: 'gateFlank' },
      canalWaterGate: { spanWidth: 16.0, archHeight: 8.8 },
    },
    {
      id: 'W13-west-bazaar-border',
      x: -280.0,
      z: -94.0,
      minTopY: 15.2,
      heightAboveTerrain: 8.8,
      bastion: { radius: 4.8, extraHeight: 7.0, capStyle: 'mossRim', seed: 149, tier: 'standard' },
    },
    {
      id: 'W14-nw-foothill',
      x: -274.0,
      z: -156.0,
      minTopY: 16.0,
      heightAboveTerrain: 8.6,
      bastion: { radius: 5.0, extraHeight: 7.4, capStyle: 'plumDome', seed: 163, tier: 'standard' },
    },
    {
      id: 'W15-nw-clan-corner',
      x: -252.0,
      z: -204.0,
      minTopY: 17.2,
      heightAboveTerrain: 8.4,
      bastion: { radius: 5.8, extraHeight: 9.8, capStyle: 'mossRim', seed: 173, tier: 'grand' },
    },
    {
      id: 'W16-nw-ridge-turn',
      x: -222.0,
      z: -224.0,
      minTopY: 18.2,
      heightAboveTerrain: 8.0,
      bastion: { radius: 4.8, extraHeight: 7.0, capStyle: 'cobaltDome', seed: 181, tier: 'standard' },
    },
    {
      id: 'W17-nw-saddle-west',
      x: -168.0,
      z: -242.0,
      minTopY: 18.4,
      heightAboveTerrain: 8.0,
      bastion: { radius: 5.0, extraHeight: 7.6, capStyle: 'plumDome', seed: 191, tier: 'standard' },
    },
    {
      id: 'W18-nw-saddle-stream',
      x: -116.0,
      z: -238.0,
      minTopY: 18.2,
      heightAboveTerrain: 8.2,
      bastion: { radius: 4.8, extraHeight: 7.2, capStyle: 'mossRim', seed: 199, tier: 'gateFlank' },
    },
    {
      id: 'W19-nw-citadel-flank-anchor',
      x: -66.0,
      z: -214.0,
      minTopY: 19.4,
      heightAboveTerrain: 8.4,
      bastion: { radius: 5.4, extraHeight: 8.8, capStyle: 'cobaltDome', seed: 207, tier: 'grand' },
      feederCulvert: { spanWidth: 11.0, archHeight: 6.8, archOffsetT: 0.6 },
    },
  ];

  const eastWaypoints: PerimeterWallWaypoint[] = [
    // Fused directly inside the East Bastion of kiriSeaGateLighthouse (x = +13.73 outer edge, z = 290, deck ~12.6m)
    { id: 'E0-seagate-join', x: 13.0, z: 290.0, minTopY: 12.6, heightAboveTerrain: 9.2 },
    {
      id: 'E0b-seagate-flank',
      x: 25.0,
      z: 291.5,
      minTopY: 13.2,
      heightAboveTerrain: 9.0,
      bastion: { radius: 4.3, extraHeight: 6.4, capStyle: 'mossRim', seed: 209, tier: 'gateFlank' },
    },
    {
      id: 'E1-inner-bluff',
      x: 52.0,
      z: 294.5,
      minTopY: 14.0,
      heightAboveTerrain: 8.6,
      bastion: { radius: 4.7, extraHeight: 7.0, capStyle: 'mossRim', seed: 211, tier: 'standard' },
    },
    {
      id: 'E2-mid-bluff',
      x: 90.0,
      z: 296.5,
      minTopY: 15.2,
      heightAboveTerrain: 8.2,
      bastion: { radius: 5.4, extraHeight: 9.2, capStyle: 'cobaltDome', seed: 223, tier: 'grand' },
    },
    {
      id: 'E3-outer-headland',
      x: 134.0,
      z: 297.0,
      minTopY: 14.6,
      heightAboveTerrain: 8.4,
      bastion: { radius: 4.8, extraHeight: 7.0, capStyle: 'plumDome', seed: 233, tier: 'standard' },
    },
    {
      id: 'E4-east-cove-barrier',
      x: 176.0,
      z: 288.0,
      minTopY: 14.0,
      heightAboveTerrain: 8.8,
      bastion: { radius: 4.6, extraHeight: 6.6, capStyle: 'mossRim', seed: 241, tier: 'standard' },
    },
    {
      id: 'E5-se-spit',
      x: 216.0,
      z: 271.0,
      minTopY: 14.2,
      heightAboveTerrain: 8.8,
      bastion: { radius: 4.8, extraHeight: 7.0, capStyle: 'cobaltDome', seed: 251, tier: 'standard' },
    },
    {
      id: 'E6-se-corner-bastion',
      x: 250.0,
      z: 238.0,
      minTopY: 15.2,
      heightAboveTerrain: 9.0,
      bastion: { radius: 5.9, extraHeight: 10.2, capStyle: 'plumDome', seed: 263, tier: 'grand' },
    },
    {
      id: 'E7-se-mariner-border',
      x: 272.0,
      z: 190.0,
      minTopY: 14.8,
      heightAboveTerrain: 8.8,
      bastion: { radius: 4.7, extraHeight: 6.8, capStyle: 'plumDome', seed: 271, tier: 'standard' },
    },
    {
      id: 'E8-east-south-canal-approach',
      x: 278.0,
      z: 136.0,
      minTopY: 14.4,
      heightAboveTerrain: 8.8,
      bastion: { radius: 4.6, extraHeight: 6.8, capStyle: 'mossRim', seed: 281, tier: 'gateFlank' },
    },
    {
      id: 'E9-east-south-canal-northbank',
      x: 278.0,
      z: 96.0,
      minTopY: 14.4,
      heightAboveTerrain: 8.8,
      bastion: { radius: 4.6, extraHeight: 6.8, capStyle: 'mossRim', seed: 293, tier: 'gateFlank' },
      canalWaterGate: { spanWidth: 16.0, archHeight: 8.8 },
    },
    {
      id: 'E10-east-mid-valley',
      x: 282.0,
      z: 42.0,
      minTopY: 14.8,
      heightAboveTerrain: 8.8,
      bastion: { radius: 5.4, extraHeight: 9.0, capStyle: 'cobaltDome', seed: 307, tier: 'grand' },
    },
    {
      id: 'E11-east-north-canal-southbank',
      x: 278.0,
      z: 8.0,
      minTopY: 14.4,
      heightAboveTerrain: 8.8,
      bastion: { radius: 4.6, extraHeight: 6.8, capStyle: 'plumDome', seed: 317, tier: 'gateFlank' },
    },
    {
      id: 'E12-east-north-canal-northbank',
      x: 278.0,
      z: -32.0,
      minTopY: 14.4,
      heightAboveTerrain: 8.8,
      bastion: { radius: 4.6, extraHeight: 6.8, capStyle: 'plumDome', seed: 331, tier: 'gateFlank' },
      canalWaterGate: { spanWidth: 16.0, archHeight: 8.8 },
    },
    {
      id: 'E13-east-academy-border',
      x: 280.0,
      z: -94.0,
      minTopY: 15.2,
      heightAboveTerrain: 8.8,
      bastion: { radius: 4.8, extraHeight: 7.0, capStyle: 'mossRim', seed: 347, tier: 'standard' },
    },
    {
      id: 'E14-ne-foothill',
      x: 274.0,
      z: -156.0,
      minTopY: 16.0,
      heightAboveTerrain: 8.6,
      bastion: { radius: 5.0, extraHeight: 7.4, capStyle: 'cobaltDome', seed: 359, tier: 'standard' },
    },
    {
      id: 'E15-ne-clan-corner',
      x: 250.0,
      z: -204.0,
      minTopY: 17.6,
      heightAboveTerrain: 8.4,
      bastion: { radius: 5.8, extraHeight: 9.8, capStyle: 'mossRim', seed: 373, tier: 'grand' },
    },
    {
      id: 'E16-ne-ridge-turn',
      x: 220.0,
      z: -224.0,
      minTopY: 19.5,
      heightAboveTerrain: 7.8,
      bastion: { radius: 4.8, extraHeight: 7.0, capStyle: 'plumDome', seed: 383, tier: 'standard' },
    },
    {
      id: 'E17-ne-ridge-east',
      x: 168.0,
      z: -232.0,
      minTopY: 22.0,
      heightAboveTerrain: 7.6,
      bastion: { radius: 5.0, extraHeight: 7.6, capStyle: 'cobaltDome', seed: 389, tier: 'standard' },
    },
    {
      id: 'E18-ne-stream-bank',
      x: 118.0,
      z: -226.0,
      minTopY: 22.2,
      heightAboveTerrain: 7.8,
      bastion: { radius: 4.8, extraHeight: 7.2, capStyle: 'mossRim', seed: 397, tier: 'gateFlank' },
    },
    {
      id: 'E19-ne-citadel-flank-anchor',
      x: 66.0,
      z: -212.0,
      minTopY: 21.6,
      heightAboveTerrain: 8.2,
      bastion: { radius: 5.4, extraHeight: 8.8, capStyle: 'plumDome', seed: 409, tier: 'grand' },
      feederCulvert: { spanWidth: 11.0, archHeight: 6.8, archOffsetT: 0.615 },
    },
  ];

  const computeWaypointTopY = (wp: PerimeterWallWaypoint, isSeaGateJoin: boolean): number => {
    if (isSeaGateJoin) return wp.minTopY;
    if (!terrain) return wp.minTopY;
    const h = sampleTerrainHeight(terrain, wp.x, wp.z);
    // Clamp local terrain contribution smoothly so steep northern ridges step gracefully without jagged 40m spikes
    const clampedH = Math.min(Math.max(0, h), 18.0);
    return Math.min(26.5, Math.max(wp.minTopY, clampedH + wp.heightAboveTerrain));
  };

  const segments: PerimeterWallSegmentSpec[] = [];
  let totalLengthM = 0;
  let bastionCount = 0;
  let canalWaterGateCount = 0;

  const buildWingSegments = (wing: 'west' | 'east', pts: PerimeterWallWaypoint[]) => {
    const rawTops = pts.map((p, idx) => computeWaypointTopY(p, idx === 0));
    // Smooth internal top-crest heights once so the wall sweeps gracefully across hillsides without jagged knees
    const smoothedTops = rawTops.map((v, idx) => {
      if (idx === 0 || idx === rawTops.length - 1) return v;
      return Math.max(rawTops[idx] * 0.68 + (rawTops[idx - 1] + rawTops[idx + 1]) * 0.16, pts[idx].minTopY);
    });

    for (let i = 0; i < pts.length; i++) {
      if (pts[i].bastion) bastionCount += 1;
    }

    for (let i = 0; i < pts.length - 1; i++) {
      const a = pts[i];
      const b = pts[i + 1];
      const length = Math.hypot(b.x - a.x, b.z - a.z);
      totalLengthM += length;

      // Sample minimum ground height along the span so the deep stone foundation skirt ALWAYS plunges underground/underwater
      let minGroundY = 0;
      if (terrain) {
        minGroundY = Math.min(
          sampleTerrainHeight(terrain, a.x, a.z),
          sampleTerrainHeight(terrain, (a.x + b.x) * 0.5, (a.z + b.z) * 0.5),
          sampleTerrainHeight(terrain, b.x, b.z),
        );
      }
      const hasCanalArch = Boolean(b.canalWaterGate);
      const hasFeederCulvert = Boolean(b.feederCulvert);
      if (hasCanalArch) canalWaterGateCount += 1;

      const archSpec = b.canalWaterGate ?? b.feederCulvert;
      const isSeawall = a.z >= 235 && b.z >= 235;

      segments.push({
        id: `${wing}-seg-${String(i + 1).padStart(2, '0')}`,
        wing,
        startX: a.x,
        startZ: a.z,
        endX: b.x,
        endZ: b.z,
        length,
        startTopY: smoothedTops[i],
        endTopY: smoothedTops[i + 1],
        bottomY: Math.min(minGroundY - 7.5, -7.0),
        hasCanalArch,
        hasFeederCulvert,
        archWidth: archSpec?.spanWidth,
        archHeight: archSpec?.archHeight,
        archOffsetT: b.feederCulvert?.archOffsetT ?? 0.5,
        isSeawall,
      });
    }
  };

  buildWingSegments('west', westWaypoints);
  buildWingSegments('east', eastWaypoints);

  return {
    seaGateJunctionWest: { x: -13.0, z: 290.0, topY: 12.6 },
    seaGateJunctionEast: { x: 13.0, z: 290.0, topY: 12.6 },
    westWaypoints,
    eastWaypoints,
    segments,
    totalLengthM,
    bastionCount,
    canalWaterGateCount,
  };
}

// ============================================================================
// AAA Procedural PBR Textures & Batched Geometry Builder (Ultra-Low Draw Calls!)
// ============================================================================

function createCanvas2D(w: number, h: number): HTMLCanvasElement | null {
  if (typeof document === 'undefined') return null;
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  return c;
}

/**
 * Generates weathered Kirigakure ashlar fortress masonry (warm-taupe concrete blocks, horizontal
 * cast courses, damp sea-salt staining, and crisp mortar relief) matching the Sea-Gate & Citadel!
 */
function createPerimeterAshlarTexture(maxAniso: number): { color: THREE.Texture; bump: THREE.Texture } {
  const size = 512;
  const col = createCanvas2D(size, size);
  const bmp = createCanvas2D(size, size);
  if (!col || !bmp) {
    const fb = new THREE.DataTexture(new Uint8Array([186, 178, 168, 255]), 1, 1);
    fb.colorSpace = THREE.SRGBColorSpace;
    fb.needsUpdate = true;
    const bf = new THREE.DataTexture(new Uint8Array([128, 128, 128, 255]), 1, 1);
    bf.needsUpdate = true;
    return { color: fb, bump: bf };
  }

  const ctx = col.getContext('2d')!;
  const btx = bmp.getContext('2d')!;

  const grad = ctx.createLinearGradient(0, 0, 0, size);
  grad.addColorStop(0, '#cfc3b6');
  grad.addColorStop(0.55, '#b8aba0');
  grad.addColorStop(1, '#948b82');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, size, size);

  btx.fillStyle = '#888888';
  btx.fillRect(0, 0, size, size);

  const rows = 10;
  const rh = size / rows;
  for (let r = 0; r < rows; r++) {
    const y = r * rh;
    const offset = (r % 2) * 48;
    // Deep horizontal mortar joint + bevel lip highlight
    ctx.fillStyle = 'rgba(26, 30, 36, 0.56)';
    ctx.fillRect(0, y, size, 3.5);
    ctx.fillStyle = 'rgba(248, 244, 236, 0.34)';
    ctx.fillRect(0, y + 3.5, size, 1.5);
    btx.fillStyle = '#202020';
    btx.fillRect(0, y, size, 4);
    btx.fillStyle = '#b4b4b4';
    btx.fillRect(0, y + 4, size, 1.5);

    for (let x = offset; x < size; x += 96) {
      const shade = ((r * 29 + x * 13) % 24) - 12;
      ctx.fillStyle = `rgba(${186 + shade}, ${176 + shade}, ${166 + shade}, 0.34)`;
      ctx.fillRect(x + 2, y + 4, 92, rh - 6);
      ctx.fillStyle = 'rgba(28, 32, 38, 0.38)';
      ctx.fillRect(x, y + 3, 2.5, rh - 3);
      btx.fillStyle = '#3a3a3a';
      btx.fillRect(x, y + 3, 3, rh - 3);
    }
  }

  // Coastal mist rain-streaks & subtle moss weeping along lower joints
  for (let i = 0; i < 84; i++) {
    const sx = (i * 59 + 19) % size;
    const sy = (i * 37) % (size * 0.78);
    const len = 30 + (i % 6) * 24;
    const sg = ctx.createLinearGradient(sx, sy, sx, sy + len);
    sg.addColorStop(0, i % 3 === 0 ? 'rgba(50, 74, 58, 0.28)' : 'rgba(34, 42, 50, 0.26)');
    sg.addColorStop(1, 'rgba(34, 42, 50, 0)');
    ctx.fillStyle = sg;
    ctx.fillRect(sx, sy, 2.5 + (i % 3), len);
  }

  const colorTex = new THREE.CanvasTexture(col);
  colorTex.wrapS = THREE.RepeatWrapping;
  colorTex.wrapT = THREE.RepeatWrapping;
  colorTex.colorSpace = THREE.SRGBColorSpace;
  colorTex.anisotropy = Math.min(16, maxAniso);
  colorTex.needsUpdate = true;

  const bumpTex = new THREE.CanvasTexture(bmp);
  bumpTex.wrapS = THREE.RepeatWrapping;
  bumpTex.wrapT = THREE.RepeatWrapping;
  bumpTex.colorSpace = THREE.NoColorSpace;
  bumpTex.anisotropy = Math.min(16, maxAniso);
  bumpTex.needsUpdate = true;

  return { color: colorTex, bump: bumpTex };
}

/**
 * Generates banded cylindrical watchtower cladding with recessed dark arrow-slit windows
 * and subtle warm sentry-room glow matching Kirigakure's iconic fortress bastions.
 */
function createBastionTowerTexture(maxAniso: number): { color: THREE.Texture; bump: THREE.Texture } {
  const w = 512;
  const h = 512;
  const col = createCanvas2D(w, h);
  const bmp = createCanvas2D(w, h);
  if (!col || !bmp) {
    const fb = new THREE.DataTexture(new Uint8Array([180, 170, 160, 255]), 1, 1);
    fb.colorSpace = THREE.SRGBColorSpace;
    fb.needsUpdate = true;
    const bf = new THREE.DataTexture(new Uint8Array([128, 128, 128, 255]), 1, 1);
    bf.needsUpdate = true;
    return { color: fb, bump: bf };
  }
  const ctx = col.getContext('2d')!;
  const btx = bmp.getContext('2d')!;
  ctx.fillStyle = '#b9aea4';
  ctx.fillRect(0, 0, w, h);
  btx.fillStyle = '#888888';
  btx.fillRect(0, 0, w, h);

  const rows = 9;
  const cols = 10;
  const rh = h / rows;
  const cw = w / cols;

  for (let r = 0; r < rows; r++) {
    const y = r * rh;
    const g = ctx.createLinearGradient(0, y, 0, y + rh);
    g.addColorStop(0, '#c8bdb2');
    g.addColorStop(0.55, '#b6aba0');
    g.addColorStop(1, '#988e85');
    ctx.fillStyle = g;
    ctx.fillRect(0, y, w, rh);

    ctx.fillStyle = 'rgba(26, 30, 36, 0.62)';
    ctx.fillRect(0, y, w, 4);
    btx.fillStyle = '#202020';
    btx.fillRect(0, y, w, 4.5);

    // Recessed horizontal fortress slit windows on upper 5 courses
    if (r >= 1 && r <= 5) {
      const winW = cw * 0.44;
      const winH = rh * 0.28;
      const winY = y + rh * 0.38;
      for (let c = 0; c < cols; c++) {
        const winX = c * cw + (cw - winW) * 0.5;
        ctx.fillStyle = '#151c22';
        ctx.fillRect(winX, winY, winW, winH);
        const lit = (r * 5 + c * 7) % 11 === 0;
        ctx.fillStyle = lit ? '#a8844c' : '#24323d';
        ctx.fillRect(winX + 2, winY + 2, Math.max(2, winW - 4), Math.max(2, winH - 4));
        ctx.fillStyle = 'rgba(236, 232, 224, 0.36)';
        ctx.fillRect(winX - 1, winY + winH, winW + 2, 2);
        btx.fillStyle = '#141414';
        btx.fillRect(winX, winY, winW, winH);
      }
    }
  }

  const colorTex = new THREE.CanvasTexture(col);
  colorTex.wrapS = THREE.RepeatWrapping;
  colorTex.wrapT = THREE.ClampToEdgeWrapping;
  colorTex.colorSpace = THREE.SRGBColorSpace;
  colorTex.anisotropy = Math.min(16, maxAniso);
  colorTex.needsUpdate = true;

  const bumpTex = new THREE.CanvasTexture(bmp);
  bumpTex.wrapS = THREE.RepeatWrapping;
  bumpTex.wrapT = THREE.ClampToEdgeWrapping;
  bumpTex.colorSpace = THREE.NoColorSpace;
  bumpTex.anisotropy = Math.min(16, maxAniso);
  bumpTex.needsUpdate = true;

  return { color: colorTex, bump: bumpTex };
}

function normalizeAndBake(src: THREE.BufferGeometry, matrix: THREE.Matrix4): THREE.BufferGeometry {
  const g = src.index ? src.toNonIndexed() : src.clone();
  g.applyMatrix4(matrix);
  const count = g.getAttribute('position').count;
  if (!g.getAttribute('normal')) g.computeVertexNormals();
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
 * Builds a single continuous trapezoidal battered curtain wall (or stepped basalt wave-breaker plinth)
 * along local +X (0..length), extending cleanly from `bottomY` up to `startTopY -> endTopY`, with
 * world-scale stone masonry UVs and optional carved semicircular canal/culvert arch tunnel opening.
 */
function createBatteredWallSpanGeometry(
  length: number,
  startTopY: number,
  endTopY: number,
  bottomY: number,
  topHalfW: number,
  batterSlope: number,
  arch?: { width: number; height: number; waterY: number; offsetT?: number },
): THREE.BufferGeometry {
  if (!arch) {
    // Solid continuous battered prism with true sloping faces on BOTH sides (+Z outer, -Z inner)!
    const h0 = Math.max(3.5, startTopY - bottomY);
    const h1 = Math.max(3.5, endTopY - bottomY);
    const bHalf0 = topHalfW + Math.min(2.8, h0 * batterSlope);
    const bHalf1 = topHalfW + Math.min(2.8, h1 * batterSlope);

    // Overlap ends by 0.65m into adjacent junctions/bastions for 100% watertight seams!
    const x0 = -0.65;
    const x1 = length + 0.65;

    const v = [
      [x0, bottomY, bHalf0],
      [x0, bottomY, -bHalf0],
      [x0, startTopY, topHalfW],
      [x0, startTopY, -topHalfW],
      [x1, bottomY, bHalf1],
      [x1, bottomY, -bHalf1],
      [x1, endTopY, topHalfW],
      [x1, endTopY, -topHalfW],
    ];

    const positions: number[] = [];
    const uvs: number[] = [];

    const pushQuad = (a: number, b: number, c: number, d: number, uvMode: 'side' | 'top' | 'end') => {
      const tris = [
        [v[a], v[b], v[c]],
        [v[a], v[c], v[d]],
      ];
      for (const tri of tris) {
        for (const p of tri) {
          positions.push(p[0], p[1], p[2]);
          if (uvMode === 'side') {
            uvs.push(p[0] * 0.085, p[1] * 0.095);
          } else if (uvMode === 'top') {
            uvs.push(p[0] * 0.085, p[2] * 0.085);
          } else {
            uvs.push(p[2] * 0.09, p[1] * 0.095);
          }
        }
      }
    };

    pushQuad(0, 4, 6, 2, 'side');
    pushQuad(5, 1, 3, 7, 'side');
    pushQuad(2, 6, 7, 3, 'top');
    pushQuad(1, 0, 2, 3, 'end');
    pushQuad(4, 5, 7, 6, 'end');

    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
    geo.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
    geo.computeVertexNormals();
    return geo;
  }

  // Carved arched canal water-gate wall segment using ExtrudeGeometry with true semicircular arch cut!
  const hw = arch.width * 0.5;
  const cx = length * (arch.offsetT ?? 0.5);
  const springY = Math.max(arch.waterY + 1.2, arch.waterY + arch.height - hw);

  const shape = new THREE.Shape();
  shape.moveTo(-0.65, bottomY);
  shape.lineTo(cx - hw, bottomY);
  shape.lineTo(cx - hw, springY);
  shape.absarc(cx, springY, hw, Math.PI, 0, true);
  shape.lineTo(cx + hw, bottomY);
  shape.lineTo(length + 0.65, bottomY);
  shape.lineTo(length + 0.65, endTopY);
  shape.lineTo(-0.65, startTopY);
  shape.closePath();

  const thickness = topHalfW * 2.42;
  const geo = new THREE.ExtrudeGeometry(shape, {
    depth: thickness,
    bevelEnabled: true,
    bevelThickness: 0.09,
    bevelSize: 0.07,
    bevelSegments: 2,
    curveSegments: 22,
  });
  geo.translate(0, 0, -thickness * 0.5);

  const pos = geo.getAttribute('position');
  const uv = geo.getAttribute('uv');
  for (let i = 0; i < pos.count; i++) {
    uv.setXY(i, pos.getX(i) * 0.085, pos.getY(i) * 0.095);
  }
  uv.needsUpdate = true;
  geo.computeVertexNormals();
  return geo;
}

/**
 * Curved Kirigakure anime pagoda gable roof geometry centered at origin (+Y = height, X = width, Z = depth).
 */
function createCurvedGatehouseRoofGeo(width: number, depth: number, height: number): THREE.BufferGeometry {
  const hw = width * 0.5;
  const shape = new THREE.Shape();
  shape.moveTo(-hw, 0);
  shape.quadraticCurveTo(-hw * 0.42, height * 0.28, 0, height);
  shape.quadraticCurveTo(hw * 0.42, height * 0.28, hw, 0);
  shape.lineTo(hw - 0.15, -0.22);
  shape.quadraticCurveTo(hw * 0.42, height * 0.16, 0, height - 0.28);
  shape.quadraticCurveTo(-hw * 0.42, height * 0.16, -hw + 0.15, -0.22);
  shape.closePath();

  const geo = new THREE.ExtrudeGeometry(shape, {
    depth,
    bevelEnabled: true,
    bevelThickness: 0.06,
    bevelSize: 0.05,
    bevelSegments: 2,
    curveSegments: 14,
  });
  geo.translate(0, 0, -depth * 0.5);
  geo.computeVertexNormals();
  return geo;
}

export interface KirigakurePerimeterWallMeshes {
  group: THREE.Group;
  materials: THREE.Material[];
  dispose: () => void;
}

/**
 * Builds the complete AAA Kirigakure Continuous Perimeter Fortress Wall, Sea-Wall, Multi-Tier Bastion
 * Watchtowers, Corbelled Crenellations, Inner Parapet Stairs, Basalt Wave-Breakers, and Curved-Roof
 * Canal Water-Gatehouse Pavilions merged into ~9 batched draw calls for 60 FPS across the 1,100m world.
 */
export function buildKirigakurePerimeterWallMeshes(
  terrain: OpenWorldTerrain,
  palette: KiriMaterialPalette,
  maxAniso = 8,
): KirigakurePerimeterWallMeshes {
  const data = buildKirigakurePerimeterWallData(terrain);
  const group = new THREE.Group();
  group.name = 'Kirigakure_AAA_Perimeter_Fortress_Wall';

  const textures: THREE.Texture[] = [];
  const ashlarTex = createPerimeterAshlarTexture(maxAniso);
  const towerTex = createBastionTowerTexture(maxAniso);
  textures.push(ashlarTex.color, ashlarTex.bump, towerTex.color, towerTex.bump);

  // Calibrated Kirigakure AAA Fortress Materials (matching Sea-Gate & Mizukage Citadel!)
  const wallMasonryMat = new THREE.MeshStandardMaterial({
    color: 0xe6ded4,
    map: ashlarTex.color,
    bumpMap: ashlarTex.bump,
    bumpScale: 0.12,
    roughness: 0.85,
    metalness: 0.04,
  });

  const copingStoneMat = new THREE.MeshStandardMaterial({
    color: 0xebe6dd,
    map: palette.textures.plasterStoneColor,
    bumpMap: palette.textures.plasterStoneBump,
    bumpScale: 0.06,
    roughness: 0.76,
    metalness: 0.05,
  });

  const basaltPlinthMat = new THREE.MeshStandardMaterial({
    color: 0x64727c,
    map: palette.textures.karstRockColor,
    bumpMap: palette.textures.karstRockBump,
    bumpScale: 0.12,
    roughness: 0.88,
    metalness: 0.05,
  });

  const bastionTowerMat = new THREE.MeshStandardMaterial({
    color: 0xf0e9e1,
    map: towerTex.color,
    bumpMap: towerTex.bump,
    bumpScale: 0.085,
    roughness: 0.84,
    metalness: 0.05,
  });

  const ironSteelMat = new THREE.MeshStandardMaterial({
    color: 0x26313a,
    roughness: 0.44,
    metalness: 0.62,
  });

  const cobaltDomeMat = new THREE.MeshStandardMaterial({
    color: 0x6f96c8,
    map: palette.textures.indigoRoofColor,
    bumpMap: palette.textures.roofRibBump,
    bumpScale: 0.08,
    roughness: 0.42,
    metalness: 0.22,
  });

  const plumDomeMat = new THREE.MeshStandardMaterial({
    color: 0x9b7096,
    map: palette.textures.plumRoofColor,
    bumpMap: palette.textures.roofRibBump,
    bumpScale: 0.08,
    roughness: 0.44,
    metalness: 0.2,
  });

  const bannerMat = new THREE.MeshStandardMaterial({
    color: 0xdce4ea,
    map: palette.textures.bannerWaveColor,
    roughness: 0.76,
    metalness: 0.04,
    side: THREE.DoubleSide,
  });

  const lanternGlowMat = new THREE.MeshStandardMaterial({
    color: 0xffe4aa,
    emissive: new THREE.Color(0xffb84d),
    emissiveIntensity: 1.65,
    roughness: 0.3,
    metalness: 0.05,
  });

  const materials: THREE.Material[] = [
    wallMasonryMat,
    copingStoneMat,
    basaltPlinthMat,
    bastionTowerMat,
    ironSteelMat,
    cobaltDomeMat,
    plumDomeMat,
    bannerMat,
    lanternGlowMat,
  ];

  type BucketKey =
    | 'wall'
    | 'coping'
    | 'basalt'
    | 'tower'
    | 'iron'
    | 'cobalt'
    | 'plum'
    | 'banner'
    | 'lantern';

  const buckets: Record<BucketKey, THREE.BufferGeometry[]> = {
    wall: [],
    coping: [],
    basalt: [],
    tower: [],
    iron: [],
    cobalt: [],
    plum: [],
    banner: [],
    lantern: [],
  };

  const pushGeo = (bucket: BucketKey, geo: THREE.BufferGeometry, matrix: THREE.Matrix4) => {
    buckets[bucket].push(normalizeAndBake(geo, matrix));
  };

  // Reusable primitive prototypes (disposed after baking!)
  const unitBox = new THREE.BoxGeometry(1, 1, 1);
  const unitCyl = new THREE.CylinderGeometry(1, 1, 1, 12);
  const lanternBulbProto = new THREE.SphereGeometry(0.32, 8, 6);
  const bannerProto = new THREE.PlaneGeometry(1.42, 4.1);
  const buttressProto = new THREE.BoxGeometry(1.55, 1, 1.38);
  const riprapProto = new THREE.DodecahedronGeometry(1.15, 0);

  const tmpMat = new THREE.Matrix4();
  const segMat = new THREE.Matrix4();
  const localMat = new THREE.Matrix4();
  const qRot = new THREE.Quaternion();
  const vPos = new THREE.Vector3();
  const vScale = new THREE.Vector3();
  const eul = new THREE.Euler();

  const TOP_HALF_W = 2.15; // 4.3m wide fortified parapet patrol deck!
  const BATTER_SLOPE = 0.16;

  // -------------------------------------------------------------------------
  // 1. CONTINUOUS 3-TIER CURTAIN WALL SPANS, CORBELLED CRENELLATIONS,
  //    WAVE-BREAKER BASALT PLINTHS, INNER ACCESS STAIRS & CANAL WATER-GATEHOUSES
  // -------------------------------------------------------------------------
  for (let segIdx = 0; segIdx < data.segments.length; segIdx++) {
    const seg = data.segments[segIdx];
    const dx = seg.endX - seg.startX;
    const dz = seg.endZ - seg.startZ;
    const angleY = Math.atan2(dz, dx);
    // Outward seaward/border normal in local segment frame (-Z for West wing, +Z for East wing)
    const outSign = seg.wing === 'west' ? -1 : 1;

    segMat.makeRotationY(-angleY);
    segMat.setPosition(seg.startX, 0, seg.startZ);

    const hasOpening = seg.hasCanalArch || seg.hasFeederCulvert;

    // 1A. Main battered stone curtain wall core (or carved arched canal/culvert wall)
    const wallCoreGeo = createBatteredWallSpanGeometry(
      seg.length,
      seg.startTopY,
      seg.endTopY,
      seg.bottomY,
      TOP_HALF_W,
      BATTER_SLOPE,
      hasOpening
        ? {
            width: seg.archWidth ?? 16,
            height: seg.archHeight ?? 8.8,
            waterY: terrain.waterLevel,
            offsetT: seg.archOffsetT ?? 0.5,
          }
        : undefined,
    );
    pushGeo('wall', wallCoreGeo, segMat);
    wallCoreGeo.dispose();

    // 1B. Sloped top parapet walkway deck, double cornice belts, corbelled crenellations & inner rail
    const dyTop = seg.endTopY - seg.startTopY;
    const slopeLen = Math.hypot(seg.length + 1.2, dyTop);
    const slopeAng = Math.atan2(dyTop, seg.length);
    const midTopY = (seg.startTopY + seg.endTopY) * 0.5;

    // Dark slate recessed patrol walkway floor
    eul.set(0, 0, slopeAng);
    qRot.setFromEuler(eul);
    vPos.set(seg.length * 0.5, midTopY + 0.08, 0);
    vScale.set(slopeLen, 0.26, TOP_HALF_W * 1.9);
    localMat.compose(vPos, qRot, vScale);
    tmpMat.multiplyMatrices(segMat, localMat);
    pushGeo('basalt', unitBox, tmpMat);

    // Pale concrete overhanging machicolation cornice + lower belt course on BOTH faces
    for (const side of [-1, 1]) {
      vPos.set(seg.length * 0.5, midTopY - 0.16, side * (TOP_HALF_W + 0.22));
      vScale.set(slopeLen, 0.54, 0.52);
      localMat.compose(vPos, qRot, vScale);
      tmpMat.multiplyMatrices(segMat, localMat);
      pushGeo('coping', unitBox, tmpMat);

      vPos.set(seg.length * 0.5, midTopY - 3.35, side * (TOP_HALF_W + 0.62));
      vScale.set(slopeLen, 0.38, 0.42);
      localMat.compose(vPos, qRot, vScale);
      tmpMat.multiplyMatrices(segMat, localMat);
      pushGeo('coping', unitBox, tmpMat);
    }

    // Outer solid parapet breastwork wall (1.18m high)
    vPos.set(seg.length * 0.5, midTopY + 0.68, outSign * (TOP_HALF_W - 0.22));
    vScale.set(slopeLen, 1.12, 0.72);
    localMat.compose(vPos, qRot, vScale);
    tmpMat.multiplyMatrices(segMat, localMat);
    pushGeo('wall', unitBox, tmpMat);

    // Inner iron sentinel safety railing along the village-facing patrol walkway
    vPos.set(seg.length * 0.5, midTopY + 1.16, -outSign * (TOP_HALF_W - 0.18));
    vScale.set(slopeLen, 0.12, 0.14);
    localMat.compose(vPos, qRot, vScale);
    tmpMat.multiplyMatrices(segMat, localMat);
    pushGeo('iron', unitBox, tmpMat);

    vPos.set(seg.length * 0.5, midTopY + 0.66, -outSign * (TOP_HALF_W - 0.18));
    vScale.set(slopeLen, 0.09, 0.1);
    localMat.compose(vPos, qRot, vScale);
    tmpMat.multiplyMatrices(segMat, localMat);
    pushGeo('iron', unitBox, tmpMat);

    // Sculpted overhanging crenellation merlons (with rain-caps!), machicolation corbels & railing stanchions
    const merlonStep = 4.9;
    const merlonCount = Math.max(2, Math.floor(seg.length / merlonStep));
    for (let m = 0; m < merlonCount; m++) {
      const t = (m + 0.5) / merlonCount;
      const mx = t * seg.length;
      const my = THREE.MathUtils.lerp(seg.startTopY, seg.endTopY, t);

      eul.set(0, 0, slopeAng);
      qRot.setFromEuler(eul);

      // Merlon body + overhanging cap slab + slate trim crest
      vPos.set(mx, my + 1.58, outSign * (TOP_HALF_W - 0.22));
      vScale.set(2.55, 0.84, 0.74);
      localMat.compose(vPos, qRot, vScale);
      tmpMat.multiplyMatrices(segMat, localMat);
      pushGeo('coping', unitBox, tmpMat);

      vPos.set(mx, my + 2.04, outSign * (TOP_HALF_W - 0.22));
      vScale.set(2.8, 0.18, 0.9);
      localMat.compose(vPos, qRot, vScale);
      tmpMat.multiplyMatrices(segMat, localMat);
      pushGeo('basalt', unitBox, tmpMat);

      // Stone machicolation corbel bracket projecting under the outer cornice
      vPos.set(mx, my - 0.68, outSign * (TOP_HALF_W + 0.28));
      vScale.set(0.55, 0.72, 0.58);
      localMat.compose(vPos, qRot, vScale);
      tmpMat.multiplyMatrices(segMat, localMat);
      pushGeo('coping', unitBox, tmpMat);

      // Recessed dark shinobi arrow-slit loophole centered below each crenel gap
      if (m < merlonCount - 1) {
        const gapX = ((m + 1.0) / merlonCount) * seg.length;
        const gapY = THREE.MathUtils.lerp(seg.startTopY, seg.endTopY, (m + 1.0) / merlonCount);
        qRot.identity();
        vPos.set(gapX, gapY - 1.85, outSign * (TOP_HALF_W + 0.34));
        vScale.set(0.24, 1.35, 0.18);
        localMat.compose(vPos, qRot, vScale);
        tmpMat.multiplyMatrices(segMat, localMat);
        pushGeo('iron', unitBox, tmpMat);
      }

      // Inner railing vertical stanchion post
      qRot.identity();
      vPos.set(mx, my + 0.64, -outSign * (TOP_HALF_W - 0.18));
      vScale.set(0.12, 1.12, 0.12);
      localMat.compose(vPos, qRot, vScale);
      tmpMat.multiplyMatrices(segMat, localMat);
      pushGeo('iron', unitBox, tmpMat);
    }

    // 1C. Full-Depth Sloped Dressed Basalt Foundation Apron + Coastal Wave-Breaker Riprap
    if (!hasOpening) {
      const startGroundH = sampleTerrainHeight(terrain, seg.startX, seg.startZ);
      const endGroundH = sampleTerrainHeight(terrain, seg.endX, seg.endZ);
      const rawStartPlinth = Math.max(terrain.waterLevel + 2.1, startGroundH + 1.25);
      const rawEndPlinth = Math.max(terrain.waterLevel + 2.1, endGroundH + 1.25);
      // Guarantee >= 6.2m of exposed pale ashlar curtain wall above the basalt footing on steep hills,
      // and taper down cleanly at the Sea-Gate join (segIdx === 0) so it blends without a dark step.
      const isSeaGateJoin = seg.id.endsWith('-seg-01');
      const plinthStartTop = Math.min(
        seg.startTopY - 6.2,
        isSeaGateJoin ? terrain.waterLevel + 1.3 : rawStartPlinth,
      );
      const plinthEndTop = Math.min(seg.endTopY - 6.2, rawEndPlinth);
      const plinthGeo = createBatteredWallSpanGeometry(
        seg.length,
        plinthStartTop,
        plinthEndTop,
        seg.bottomY,
        TOP_HALF_W + 1.28,
        0.24,
      );
      pushGeo('basalt', plinthGeo, segMat);
      plinthGeo.dispose();

      // Along coastal Harbor seawall segments, tuck low-profile weathered wave-breaker basalt boulders at the waterline
      if (seg.isSeawall) {
        const rockCount = Math.max(2, Math.floor(seg.length / 8.5));
        for (let r = 0; r < rockCount; r++) {
          const rt = (r + 0.5) / rockCount;
          const rx = rt * seg.length;
          const ry = terrain.waterLevel + 0.25 + ((r + segIdx) % 3) * 0.2;
          const rz = outSign * (TOP_HALF_W + 2.75 + ((r * 7) % 3) * 0.42);
          eul.set(((r * 1.1) % 3) * 0.35, (r * 0.9) % 3, 0.16);
          qRot.setFromEuler(eul);
          vPos.set(rx, ry, rz);
          vScale.set(1.75 + (r % 2) * 0.55, 0.78 + (r % 3) * 0.22, 1.55 + (r % 2) * 0.45);
          localMat.compose(vPos, qRot, vScale);
          tmpMat.multiplyMatrices(segMat, localMat);
          pushGeo('basalt', riprapProto, tmpMat);
        }
      }
    }

    // 1D. Exterior & Interior Battered Buttress Pilasters, Sentinel Lanterns & Kirigakure 4-Wave Banners
    const buttressCount = Math.max(1, Math.floor(seg.length / 19));
    for (let b = 0; b < buttressCount; b++) {
      const t = (b + 0.5) / buttressCount;
      const archT = seg.archOffsetT ?? 0.5;
      if (hasOpening && Math.abs(t - archT) < 0.3) continue;

      const bx = t * seg.length;
      const topY = THREE.MathUtils.lerp(seg.startTopY, seg.endTopY, t);
      const bh = Math.max(6.0, topY - seg.bottomY);

      // Outer heavy battered stone buttress pilaster + basalt footing block
      eul.set(outSign * -0.11, 0, 0);
      qRot.setFromEuler(eul);
      vPos.set(bx, seg.bottomY + bh * 0.5, outSign * (TOP_HALF_W + 0.92));
      vScale.set(1.0, bh, 1.0);
      localMat.compose(vPos, qRot, vScale);
      tmpMat.multiplyMatrices(segMat, localMat);
      pushGeo('coping', buttressProto, tmpMat);

      // Inner village-facing buttress pilaster so the inner wall has crisp structural rhythm
      eul.set(outSign * 0.08, 0, 0);
      qRot.setFromEuler(eul);
      vPos.set(bx, seg.bottomY + bh * 0.5, -outSign * (TOP_HALF_W + 0.65));
      vScale.set(0.85, bh, 0.78);
      localMat.compose(vPos, qRot, vScale);
      tmpMat.multiplyMatrices(segMat, localMat);
      pushGeo('coping', buttressProto, tmpMat);

      // Sentinel double-bracket lamp posts on BOTH outer parapet & inner village patrol edge
      for (const faceSign of [outSign, -outSign]) {
        qRot.identity();
        vPos.set(bx, topY + 1.55, faceSign * (TOP_HALF_W + 0.1));
        vScale.set(0.12, 1.95, 0.12);
        localMat.compose(vPos, qRot, vScale);
        tmpMat.multiplyMatrices(segMat, localMat);
        pushGeo('iron', unitCyl, tmpMat);

        // Iron lantern cap hat + glowing warm lantern bulb
        vPos.set(bx, topY + 2.86, faceSign * (TOP_HALF_W + 0.1));
        vScale.set(0.75, 0.16, 0.75);
        localMat.compose(vPos, qRot, vScale);
        tmpMat.multiplyMatrices(segMat, localMat);
        pushGeo('iron', unitBox, tmpMat);

        vPos.set(bx, topY + 2.52, faceSign * (TOP_HALF_W + 0.1));
        vScale.set(1.0, 1.25, 1.0);
        localMat.compose(vPos, qRot, vScale);
        tmpMat.multiplyMatrices(segMat, localMat);
        pushGeo('lantern', lanternBulbProto, tmpMat);
      }

      // Hanging Kirigakure 4-wave banner with iron crossbar on outer buttress face
      eul.set(outSign * -0.11, outSign < 0 ? Math.PI : 0, 0);
      qRot.setFromEuler(eul);
      vPos.set(bx, topY - 3.3, outSign * (TOP_HALF_W + 1.38));
      vScale.set(1, 1, 1);
      localMat.compose(vPos, qRot, vScale);
      tmpMat.multiplyMatrices(segMat, localMat);
      pushGeo('banner', bannerProto, tmpMat);

      vPos.set(bx, topY - 1.22, outSign * (TOP_HALF_W + 1.15));
      vScale.set(1.75, 0.12, 0.12);
      localMat.compose(vPos, qRot, vScale);
      tmpMat.multiplyMatrices(segMat, localMat);
      pushGeo('iron', unitBox, tmpMat);
    }

    // Periodic stone parapet access stair landings on the inner village side
    if (!hasOpening && !seg.isSeawall && seg.length >= 42 && segIdx % 3 === 1) {
      const sx = seg.length * 0.5;
      const sTopY = midTopY;
      const sxGround = sampleTerrainHeight(
        terrain,
        (seg.startX + seg.endX) * 0.5,
        (seg.startZ + seg.endZ) * 0.5,
      );
      const stairDrop = Math.max(4.5, Math.min(11.0, sTopY - sxGround));
      const stepCount = 9;
      for (let st = 0; st < stepCount; st++) {
        const ft = (st + 0.5) / stepCount;
        const stepX = sx - 5.2 + ft * 10.4;
        const stepY = sTopY - ft * stairDrop;
        qRot.identity();
        vPos.set(stepX, stepY - 0.5, -outSign * (TOP_HALF_W + 1.65));
        vScale.set(1.45, stairDrop * (1 - ft) + 1.8, 2.2);
        localMat.compose(vPos, qRot, vScale);
        tmpMat.multiplyMatrices(segMat, localMat);
        pushGeo('coping', unitBox, tmpMat);
      }
    }

    // 1E. Carved Canal Water-Gatehouse Pavilion & Feeder Stream Culvert Arches
    if (hasOpening) {
      const archW = seg.archWidth ?? 16.0;
      const archH = seg.archHeight ?? 8.8;
      const hw = archW * 0.5;
      const cx = seg.length * (seg.archOffsetT ?? 0.5);
      const archTopY = THREE.MathUtils.lerp(seg.startTopY, seg.endTopY, seg.archOffsetT ?? 0.5);
      const springY = Math.max(terrain.waterLevel + 1.2, terrain.waterLevel + archH - hw);
      const halfThick = TOP_HALF_W * 1.22;

      // Twin heavy basalt sluice piers framing the canal portal down into the riverbed
      for (const sideX of [-1, 1]) {
        const pierH = Math.max(6.0, springY + 1.6 - seg.bottomY);
        qRot.identity();
        vPos.set(cx + sideX * (hw + 0.95), seg.bottomY + pierH * 0.5, 0);
        vScale.set(2.1, pierH, halfThick * 2.25);
        localMat.compose(vPos, qRot, vScale);
        tmpMat.multiplyMatrices(segMat, localMat);
        pushGeo('basalt', unitBox, tmpMat);
      }

      // Pale stone arch ring trim + central keystone on BOTH outer & inner portal faces
      const ringGeo = new THREE.TorusGeometry(hw + 0.25, 0.46, 8, 22, Math.PI);
      for (const side of [-1, 1]) {
        qRot.identity();
        vPos.set(cx, springY, side * (halfThick + 0.1));
        vScale.set(1, 1, 1);
        localMat.compose(vPos, qRot, vScale);
        tmpMat.multiplyMatrices(segMat, localMat);
        pushGeo('coping', ringGeo, tmpMat);

        // Carved arch keystone block
        vPos.set(cx, springY + hw + 0.45, side * (halfThick + 0.18));
        vScale.set(1.25, 1.45, 0.65);
        localMat.compose(vPos, qRot, vScale);
        tmpMat.multiplyMatrices(segMat, localMat);
        pushGeo('basalt', unitBox, tmpMat);
      }
      ringGeo.dispose();

      // Heavy forged iron sluice portcullis grate dipping cleanly into the canal water!
      const barCount = seg.hasCanalArch ? 9 : 7;
      for (let i = 0; i < barCount; i++) {
        const bx = cx - hw + 0.9 + (i / (barCount - 1)) * (archW - 1.8);
        const dxCenter = bx - cx;
        const archRoofY = springY + Math.sqrt(Math.max(0.2, hw * hw - dxCenter * dxCenter));
        const barBotY = terrain.waterLevel - 1.5;
        const barH = Math.max(2.0, archRoofY - barBotY);
        qRot.identity();
        vPos.set(bx, barBotY + barH * 0.5, 0);
        vScale.set(0.15, barH, 0.15);
        localMat.compose(vPos, qRot, vScale);
        tmpMat.multiplyMatrices(segMat, localMat);
        pushGeo('iron', unitCyl, tmpMat);
      }
      for (const gy of [terrain.waterLevel + 1.6, terrain.waterLevel + 3.8, terrain.waterLevel + 5.8]) {
        if (gy > springY + hw * 0.72) continue;
        qRot.identity();
        vPos.set(cx, gy, 0);
        vScale.set(archW - 0.5, 0.28, 0.28);
        localMat.compose(vPos, qRot, vScale);
        tmpMat.multiplyMatrices(segMat, localMat);
        pushGeo('iron', unitBox, tmpMat);
      }

      // Full Kirigakure Water-Gatehouse Pagoda Pavilion atop each of the 4 Cross-Canal Water-Gates!
      if (seg.hasCanalArch) {
        const houseW = 12.6;
        const houseD = 4.9;
        const houseH = 3.15;
        const roofBucket: BucketKey = seg.startZ < 40 ? 'cobalt' : 'plum';

        qRot.identity();
        // Gatehouse timber-and-stone watchroom
        vPos.set(cx, archTopY + houseH * 0.5 + 0.15, 0);
        vScale.set(houseW, houseH, houseD);
        localMat.compose(vPos, qRot, vScale);
        tmpMat.multiplyMatrices(segMat, localMat);
        pushGeo('tower', unitBox, tmpMat);

        // Dark slate eaves fascia + roof ridge plinth
        vPos.set(cx, archTopY + houseH + 0.22, 0);
        vScale.set(houseW + 0.8, 0.36, houseD + 0.8);
        localMat.compose(vPos, qRot, vScale);
        tmpMat.multiplyMatrices(segMat, localMat);
        pushGeo('basalt', unitBox, tmpMat);

        // Swept curved Kirigakure pagoda gable roof over the canal portal
        const roofGeo = createCurvedGatehouseRoofGeo(houseW + 2.8, houseD + 2.1, 2.75);
        vPos.set(cx, archTopY + houseH + 0.4, 0);
        vScale.set(1, 1, 1);
        localMat.compose(vPos, qRot, vScale);
        tmpMat.multiplyMatrices(segMat, localMat);
        pushGeo(roofBucket, roofGeo, tmpMat);
        roofGeo.dispose();

        // Dark iron roof ridge beam + twin upturned ridge finials
        vPos.set(cx, archTopY + houseH + 3.22, 0);
        vScale.set(0.32, 0.36, houseD + 2.45);
        localMat.compose(vPos, qRot, vScale);
        tmpMat.multiplyMatrices(segMat, localMat);
        pushGeo('iron', unitBox, tmpMat);

        // Twin hanging Kirigakure 4-wave banners + warm glowing portal lanterns flanking the canal arch
        for (const sideX of [-1, 1]) {
          for (const faceZ of [-1, 1]) {
            eul.set(0, faceZ < 0 ? Math.PI : 0, 0);
            qRot.setFromEuler(eul);
            vPos.set(cx + sideX * (hw + 1.2), archTopY - 2.9, faceZ * (halfThick + 0.45));
            vScale.set(1.15, 1.05, 1);
            localMat.compose(vPos, qRot, vScale);
            tmpMat.multiplyMatrices(segMat, localMat);
            pushGeo('banner', bannerProto, tmpMat);

            qRot.identity();
            vPos.set(cx + sideX * (hw * 0.55), springY + hw * 0.55, faceZ * (halfThick + 0.55));
            vScale.set(1.15, 1.35, 1.15);
            localMat.compose(vPos, qRot, vScale);
            tmpMat.multiplyMatrices(segMat, localMat);
            pushGeo('lantern', lanternBulbProto, tmpMat);
          }
        }
      }
    }
  }

  // -------------------------------------------------------------------------
  // 2. MULTI-TIER FORTIFIED CYLINDRICAL KIRIGAKURE BASTION WATCHTOWERS
  // -------------------------------------------------------------------------
  const mossCrownsGroup = new THREE.Group();
  mossCrownsGroup.name = 'Perimeter_Bastion_Moss_Crowns';

  const allWings: Array<{ wing: 'west' | 'east'; pts: PerimeterWallWaypoint[] }> = [
    { wing: 'west', pts: data.westWaypoints },
    { wing: 'east', pts: data.eastWaypoints },
  ];

  for (const { wing, pts } of allWings) {
    const wingSegs = data.segments.filter((s) => s.wing === wing);
    for (let i = 0; i < pts.length; i++) {
      const wp = pts[i];
      if (!wp.bastion) continue;

      const b = wp.bastion;
      const tier = b.tier ?? 'standard';
      const wallTopY =
        i > 0 ? wingSegs[i - 1].endTopY : wingSegs[0]?.startTopY ?? wp.minTopY;
      const groundY = sampleTerrainHeight(terrain, wp.x, wp.z);
      const bottomY = Math.min(groundY - 7.5, -7.0);
      const towerTopY = wallTopY + b.extraHeight;
      const totalH = Math.max(10, towerTopY - bottomY);

      // Grounded basalt drum footing hugging the bastion base cleanly (leaving >= 5.2m of upper tower masonry)
      const plinthTopY = Math.min(
        wallTopY - 5.2,
        Math.max(terrain.waterLevel + 2.1, Math.min(groundY, 14.5) + 1.4),
      );
      const plinthH = Math.max(4.5, plinthTopY - bottomY);
      const plinthGeo = new THREE.CylinderGeometry(b.radius * 1.18, b.radius * 1.34, plinthH, 20);
      qRot.identity();
      vPos.set(wp.x, bottomY + plinthH * 0.5, wp.z);
      vScale.set(1, 1, 1);
      tmpMat.compose(vPos, qRot, vScale);
      pushGeo('basalt', plinthGeo, tmpMat);
      plinthGeo.dispose();

      // Basalt collar lip transitioning from stone plinth to upper cylindrical shaft
      const baseLipGeo = new THREE.CylinderGeometry(b.radius * 1.12, b.radius * 1.2, 0.72, 20);
      vPos.set(wp.x, plinthTopY + 0.25, wp.z);
      tmpMat.compose(vPos, qRot, vScale);
      pushGeo('coping', baseLipGeo, tmpMat);
      baseLipGeo.dispose();

      if (tier === 'grand') {
        // Grand Double-Tiered Corner / Headland Fortress Tower with cantilevered observation deck!
        const lowerTopY = wallTopY + b.extraHeight * 0.54;
        const lowerH = Math.max(8, lowerTopY - bottomY);
        const lowerShaftGeo = new THREE.CylinderGeometry(b.radius * 1.0, b.radius * 1.08, lowerH, 22);
        vPos.set(wp.x, bottomY + lowerH * 0.5, wp.z);
        tmpMat.compose(vPos, qRot, vScale);
        pushGeo('tower', lowerShaftGeo, tmpMat);
        lowerShaftGeo.dispose();

        // Steel cantilevered observation gallery ring + perimeter railing
        const deckGeo = new THREE.CylinderGeometry(b.radius * 1.2, b.radius * 1.04, 0.78, 24);
        vPos.set(wp.x, lowerTopY + 0.35, wp.z);
        tmpMat.compose(vPos, qRot, vScale);
        pushGeo('iron', deckGeo, tmpMat);
        deckGeo.dispose();

        const railRingGeo = new THREE.TorusGeometry(b.radius * 1.17, 0.09, 6, 24);
        eul.set(Math.PI * 0.5, 0, 0);
        qRot.setFromEuler(eul);
        vPos.set(wp.x, lowerTopY + 1.25, wp.z);
        tmpMat.compose(vPos, qRot, vScale);
        pushGeo('iron', railRingGeo, tmpMat);
        railRingGeo.dispose();

        // Upper narrower belvedere drum rising above observation deck
        qRot.identity();
        const upperH = Math.max(3.6, towerTopY - lowerTopY);
        const upperShaftGeo = new THREE.CylinderGeometry(b.radius * 0.78, b.radius * 0.84, upperH, 22);
        vPos.set(wp.x, lowerTopY + upperH * 0.5, wp.z);
        tmpMat.compose(vPos, qRot, vScale);
        pushGeo('tower', upperShaftGeo, tmpMat);
        upperShaftGeo.dispose();

        // Flared cornice collar + crown
        const collarGeo = new THREE.CylinderGeometry(b.radius * 0.94, b.radius * 0.84, 1.35, 22);
        vPos.set(wp.x, towerTopY + 0.45, wp.z);
        tmpMat.compose(vPos, qRot, vScale);
        pushGeo('coping', collarGeo, tmpMat);
        collarGeo.dispose();

        if (b.capStyle === 'mossRim') {
          const crown = createMossRooftopCrown(palette, b.radius * 0.94, b.radius * 0.62, b.seed);
          crown.position.set(wp.x, towerTopY + 1.05, wp.z);
          mossCrownsGroup.add(crown);
        } else {
          const domeR = b.radius * 0.92;
          const domeH = domeR * 1.28;
          const domePts = [
            new THREE.Vector2(0.05, 0),
            new THREE.Vector2(domeR * 1.12, 0),
            new THREE.Vector2(domeR * 1.14, domeH * 0.16),
            new THREE.Vector2(domeR * 1.0, domeH * 0.48),
            new THREE.Vector2(domeR * 0.78, domeH * 0.78),
            new THREE.Vector2(domeR * 0.44, domeH * 0.95),
            new THREE.Vector2(0.05, domeH),
          ];
          const domeGeo = new THREE.LatheGeometry(domePts, 22);
          domeGeo.computeVertexNormals();
          vPos.set(wp.x, towerTopY + 0.95, wp.z);
          tmpMat.compose(vPos, qRot, vScale);
          pushGeo(b.capStyle === 'cobaltDome' ? 'cobalt' : 'plum', domeGeo, tmpMat);
          domeGeo.dispose();

          const finialGeo = new THREE.CylinderGeometry(0.14, 0.36, 2.35, 8);
          vPos.set(wp.x, towerTopY + 0.95 + domeH + 1.1, wp.z);
          tmpMat.compose(vPos, qRot, vScale);
          pushGeo('iron', finialGeo, tmpMat);
          finialGeo.dispose();

          vPos.set(wp.x, towerTopY + 0.95 + domeH + 2.4, wp.z);
          vScale.set(1.45, 1.6, 1.45);
          tmpMat.compose(vPos, qRot, vScale);
          pushGeo('lantern', lanternBulbProto, tmpMat);
        }
      } else {
        // Standard & Gate-Flank Cylindrical Bastion Watchtowers with flared cornice + buttress ribs
        const shaftGeo = new THREE.CylinderGeometry(b.radius * 0.98, b.radius * 1.07, totalH, 22);
        vPos.set(wp.x, bottomY + totalH * 0.5, wp.z);
        tmpMat.compose(vPos, qRot, vScale);
        pushGeo('tower', shaftGeo, tmpMat);
        shaftGeo.dispose();

        // 4 vertical stone rib pilasters framing the upper watchtower drum
        for (let r = 0; r < 4; r++) {
          const ang = (r / 4) * Math.PI * 2 + Math.PI * 0.25;
          const ribH = Math.max(4.5, b.extraHeight + 1.5);
          eul.set(0, -ang, 0);
          qRot.setFromEuler(eul);
          vPos.set(
            wp.x + Math.cos(ang) * (b.radius * 1.02),
            towerTopY - ribH * 0.5 + 0.4,
            wp.z + Math.sin(ang) * (b.radius * 1.02),
          );
          vScale.set(0.55, ribH, 0.55);
          tmpMat.compose(vPos, qRot, vScale);
          pushGeo('coping', unitBox, tmpMat);
        }

        // Flared pale concrete cornice ring collar at top of bastion shaft
        qRot.identity();
        const collarGeo = new THREE.CylinderGeometry(b.radius * 1.13, b.radius * 1.03, 1.38, 22);
        vPos.set(wp.x, towerTopY + 0.5, wp.z);
        vScale.set(1, 1, 1);
        tmpMat.compose(vPos, qRot, vScale);
        pushGeo('coping', collarGeo, tmpMat);
        collarGeo.dispose();

        if (b.capStyle === 'mossRim') {
          const crown = createMossRooftopCrown(palette, b.radius * 1.08, b.radius * 0.68, b.seed);
          crown.position.set(wp.x, towerTopY + 1.05, wp.z);
          mossCrownsGroup.add(crown);
        } else {
          const domeH = b.radius * (tier === 'gateFlank' ? 1.08 : 1.18);
          const domePts = [
            new THREE.Vector2(0.05, 0),
            new THREE.Vector2(b.radius * 1.15, 0),
            new THREE.Vector2(b.radius * 1.16, domeH * 0.16),
            new THREE.Vector2(b.radius * 1.02, domeH * 0.48),
            new THREE.Vector2(b.radius * 0.8, domeH * 0.8),
            new THREE.Vector2(b.radius * 0.5, domeH * 0.96),
            new THREE.Vector2(0.05, domeH),
          ];
          const domeGeo = new THREE.LatheGeometry(domePts, 22);
          domeGeo.computeVertexNormals();
          vPos.set(wp.x, towerTopY + 0.95, wp.z);
          tmpMat.compose(vPos, qRot, vScale);
          pushGeo(b.capStyle === 'cobaltDome' ? 'cobalt' : 'plum', domeGeo, tmpMat);
          domeGeo.dispose();

          const finialGeo = new THREE.CylinderGeometry(0.14, 0.34, 1.85, 8);
          vPos.set(wp.x, towerTopY + 0.95 + domeH + 0.85, wp.z);
          tmpMat.compose(vPos, qRot, vScale);
          pushGeo('iron', finialGeo, tmpMat);
          finialGeo.dispose();

          vPos.set(wp.x, towerTopY + 0.95 + domeH + 1.88, wp.z);
          vScale.set(1.25, 1.4, 1.25);
          tmpMat.compose(vPos, qRot, vScale);
          pushGeo('lantern', lanternBulbProto, tmpMat);
        }
      }
    }
  }

  // Clean up temporary prototype geometries
  unitBox.dispose();
  unitCyl.dispose();
  lanternBulbProto.dispose();
  bannerProto.dispose();
  buttressProto.dispose();
  riprapProto.dispose();

  // Merge each bucket into a SINGLE optimized Mesh (9 batched draw calls for 2km+ of fortress!)
  const mergedGeos: THREE.BufferGeometry[] = [];
  const bucketDefs: Array<{
    key: BucketKey;
    name: string;
    mat: THREE.Material;
    castShadow: boolean;
    receiveShadow: boolean;
  }> = [
    { key: 'wall', name: 'Perimeter_Wall_Masonry', mat: wallMasonryMat, castShadow: true, receiveShadow: true },
    { key: 'coping', name: 'Perimeter_Wall_Coping_Buttresses', mat: copingStoneMat, castShadow: true, receiveShadow: true },
    { key: 'basalt', name: 'Perimeter_Basalt_Foundations', mat: basaltPlinthMat, castShadow: false, receiveShadow: true },
    { key: 'tower', name: 'Perimeter_Bastion_Towers', mat: bastionTowerMat, castShadow: true, receiveShadow: true },
    { key: 'iron', name: 'Perimeter_Iron_Railings_Grates', mat: ironSteelMat, castShadow: false, receiveShadow: true },
    { key: 'cobalt', name: 'Perimeter_Cobalt_Domes', mat: cobaltDomeMat, castShadow: true, receiveShadow: true },
    { key: 'plum', name: 'Perimeter_Plum_Domes', mat: plumDomeMat, castShadow: true, receiveShadow: true },
    { key: 'banner', name: 'Perimeter_Wave_Banners', mat: bannerMat, castShadow: false, receiveShadow: true },
    { key: 'lantern', name: 'Perimeter_Sentinel_Lanterns', mat: lanternGlowMat, castShadow: false, receiveShadow: false },
  ];

  for (const def of bucketDefs) {
    const list = buckets[def.key];
    if (list.length === 0) continue;
    const merged = mergeGeometries(list, false);
    for (const g of list) g.dispose();
    if (!merged) continue;
    merged.computeBoundingSphere();
    mergedGeos.push(merged);
    const mesh = new THREE.Mesh(merged, def.mat);
    mesh.name = def.name;
    mesh.castShadow = def.castShadow;
    mesh.receiveShadow = def.receiveShadow;
    group.add(mesh);
  }

  group.add(mossCrownsGroup);

  const mossCrownGeos: THREE.BufferGeometry[] = [];
  mossCrownsGroup.traverse((obj) => {
    if (obj instanceof THREE.Mesh && obj.geometry) {
      mossCrownGeos.push(obj.geometry);
    }
  });

  const dispose = () => {
    for (const g of mergedGeos) g.dispose();
    for (const g of mossCrownGeos) g.dispose();
    for (const m of materials) m.dispose();
    for (const t of textures) t.dispose();
  };

  return { group, materials, dispose };
}
