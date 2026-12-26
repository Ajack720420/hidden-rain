import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { OpenWorldTerrain, sampleTerrainHeight, WorldPlacedAsset } from './openWorldModel';
import {
  AME_CITY_BOUNDS,
  AME_EW_ROAD_CORRIDORS,
  AME_NS_ROAD_CORRIDORS,
  isAmeCitadelTerrace,
  isAmeWaterAt,
} from './hiddenRainWorld';
import { resolveAmegakureVenuePortals } from './amegakureVenueInteriors';

export interface AmeRoadSegment {
  id: string;
  axis: 'ns' | 'ew';
  /** Fixed coordinate (x for 'ns', z for 'ew') */
  centerCoord: number;
  startCoord: number;
  endCoord: number;
  roadWidthM: number;
  sidewalkWidthM: number;
  kind: 'boulevard' | 'avenue' | 'promenade' | 'crossStreet';
}

export interface AmeRoadIntersection {
  id: string;
  x: number;
  z: number;
  widthM: number;
  depthM: number;
  hasCrosswalkN: boolean;
  hasCrosswalkS: boolean;
  hasCrosswalkE: boolean;
  hasCrosswalkW: boolean;
}

export interface AmePlazaSlab {
  id: string;
  cx: number;
  cz: number;
  widthM: number;
  depthM: number;
  kind: 'citadel' | 'courtyard' | 'quayDeck';
}

export interface AmeRoadNetworkData {
  segments: AmeRoadSegment[];
  intersections: AmeRoadIntersection[];
  plazas: AmePlazaSlab[];
}

export interface AmegakureRoadsAndGroundHandle {
  group: THREE.Group;
  materials: THREE.Material[];
  wetMaterials: Array<{ mat: THREE.MeshStandardMaterial; puddleStrength: number }>;
  emissiveMaterials: Array<{ mat: THREE.MeshStandardMaterial; baseIntensity: number }>;
  stats: {
    segmentCount: number;
    intersectionCount: number;
    plazaCount: number;
    manholeCount: number;
  };
  dispose: () => void;
}

interface RawQuadBuilder {
  positions: number[];
  normals: number[];
  uvs: number[];
}

function createRawQuadBuilder(): RawQuadBuilder {
  return { positions: [], normals: [], uvs: [] };
}

function pushTopQuad(
  b: RawQuadBuilder,
  x0: number,
  z0: number,
  y00: number,
  x1: number,
  z1: number,
  y10: number,
  y01: number,
  y11: number,
  u0: number,
  v0: number,
  u1: number,
  v1: number,
): void {
  // Compute approximate upward normal for ramps
  const dx = x1 - x0;
  const dz = z1 - z0;
  const dydx = dx !== 0 ? ((y10 - y00) + (y11 - y01)) * 0.5 / dx : 0;
  const dydz = dz !== 0 ? ((y01 - y00) + (y11 - y10)) * 0.5 / dz : 0;
  const invLen = 1 / Math.hypot(-dydx, 1, -dydz);
  const nx = -dydx * invLen;
  const ny = invLen;
  const nz = -dydz * invLen;

  // Counter-clockwise upward-facing triangles: (x0,z0)->(x0,z1)->(x1,z1) and (x0,z0)->(x1,z1)->(x1,z0)
  b.positions.push(
    x0, y00, z0,
    x0, y01, z1,
    x1, y11, z1,
    x0, y00, z0,
    x1, y11, z1,
    x1, y10, z0,
  );
  for (let i = 0; i < 6; i++) {
    b.normals.push(nx, ny, nz);
  }
  b.uvs.push(
    u0, v0,
    u0, v1,
    u1, v1,
    u0, v0,
    u1, v1,
    u1, v0,
  );
}

function pushVerticalFace(
  b: RawQuadBuilder,
  ax: number,
  ayBot: number,
  ayTop: number,
  az: number,
  bx: number,
  byBot: number,
  byTop: number,
  bz: number,
  nx: number,
  nz: number,
  uSpan: number,
  vSpan: number,
): void {
  b.positions.push(
    ax, ayBot, az,
    bx, byBot, bz,
    bx, byTop, bz,
    ax, ayBot, az,
    bx, byTop, bz,
    ax, ayTop, az,
  );
  for (let i = 0; i < 6; i++) {
    b.normals.push(nx, 0, nz);
  }
  b.uvs.push(
    0, 0,
    uSpan, 0,
    uSpan, vSpan,
    0, 0,
    uSpan, vSpan,
    0, vSpan,
  );
}

function finalizeQuadBuilder(b: RawQuadBuilder): THREE.BufferGeometry | null {
  if (b.positions.length === 0) return null;
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(b.positions, 3));
  geo.setAttribute('normal', new THREE.Float32BufferAttribute(b.normals, 3));
  geo.setAttribute('uv', new THREE.Float32BufferAttribute(b.uvs, 2));
  geo.computeBoundingSphere();
  return geo;
}

// ============================================================================
// Pure Deterministic Road & Plaza Network Layout (1:1 Orthogonal Amegakure Grid)
// Imported from hiddenRainWorld.ts so building clearance and road pavement match 1:1
// ============================================================================

const NS_CORRIDORS: ReadonlyArray<{ x: number; roadW: number; walkW: number; kind: AmeRoadSegment['kind'] }> =
  AME_NS_ROAD_CORRIDORS;

const EW_CORRIDORS: ReadonlyArray<{ z: number; roadW: number; walkW: number; kind: AmeRoadSegment['kind'] }> =
  AME_EW_ROAD_CORRIDORS;

function isDryRoadPoint(terrain: OpenWorldTerrain, x: number, z: number, halfSpan: number): boolean {
  const b = AME_CITY_BOUNDS;
  const margin = halfSpan + 1.4;
  if (x < b.minX + margin || x > b.maxX - margin || z < b.minZ + margin || z > b.maxZ - margin) {
    return false;
  }
  // Check center + both lateral edges so road ribbons never overhang canals or seawalls
  if (
    isAmeWaterAt(x, z) ||
    isAmeWaterAt(x - halfSpan, z) ||
    isAmeWaterAt(x + halfSpan, z) ||
    isAmeWaterAt(x, z - halfSpan) ||
    isAmeWaterAt(x, z + halfSpan)
  ) {
    return false;
  }
  const h = sampleTerrainHeight(terrain, x, z);
  return h >= terrain.waterLevel + 1.6;
}

/**
 * Pure deterministic generator for Amegakure's orthogonal industrial street network,
 * crosswalk intersections, and raised steel-and-concrete plazas.
 * Strictly clips every road segment to dry land so zero roads float over canals.
 */
export function buildAmegakureRoadNetworkData(terrain: OpenWorldTerrain): AmeRoadNetworkData {
  const segments: AmeRoadSegment[] = [];
  const b = AME_CITY_BOUNDS;
  const step = 2;

  // 1. North-South road runs clipped cleanly around canals & Pain's Citadel footprint
  for (const col of NS_CORRIDORS) {
    const halfSpan = col.roadW * 0.5 + col.walkW;
    let segStart: number | null = null;
    let segIdx = 0;

    for (let z = b.minZ + 6; z <= b.maxZ - 6; z += step) {
      // Keep the central approach boulevard stopping cleanly at the foot of the Citadel Terrace (-74)
      // and keep flanking avenues (x=±24.5) from slicing through the elevated stone Citadel Terrace!
      const blockedByCitadelTerrace =
        (col.x === 0 && z < -74) ||
        (Math.abs(col.x) <= 58 && z >= -188 && z <= -74);
      const dry = !blockedByCitadelTerrace && isDryRoadPoint(terrain, col.x, z, halfSpan * 0.72);

      if (dry && segStart === null) {
        segStart = z;
      } else if (!dry && segStart !== null) {
        const endZ = z - step;
        if (endZ - segStart >= 14) {
          segments.push({
            id: `ns_${col.x}_${segIdx++}`,
            axis: 'ns',
            centerCoord: col.x,
            startCoord: segStart,
            endCoord: endZ,
            roadWidthM: col.roadW,
            sidewalkWidthM: col.walkW,
            kind: col.kind,
          });
        }
        segStart = null;
      }
    }
    if (segStart !== null) {
      const endZ = b.maxZ - 6;
      if (endZ - segStart >= 14) {
        segments.push({
          id: `ns_${col.x}_${segIdx++}`,
          axis: 'ns',
          centerCoord: col.x,
          startCoord: segStart,
          endCoord: endZ,
          roadWidthM: col.roadW,
          sidewalkWidthM: col.walkW,
          kind: col.kind,
        });
      }
    }
  }

  // 2. East-West road runs clipped cleanly around the Grand Central Canal, Side Canals & Citadel Terrace
  for (const row of EW_CORRIDORS) {
    const halfSpan = row.roadW * 0.5 + row.walkW;
    let segStart: number | null = null;
    let segIdx = 0;

    for (let x = b.minX + 6; x <= b.maxX - 6; x += step) {
      // Do not cut EW roads straight through Pain's elevated Citadel Terrace platform (-62..62, -186..-72)
      const blockedByTerrace =
        row.z >= -184 && row.z <= -72 && Math.abs(x) < 62;
      const dry = !blockedByTerrace && isDryRoadPoint(terrain, x, row.z, halfSpan * 0.72);

      if (dry && segStart === null) {
        segStart = x;
      } else if (!dry && segStart !== null) {
        const endX = x - step;
        if (endX - segStart >= 14) {
          segments.push({
            id: `ew_${row.z}_${segIdx++}`,
            axis: 'ew',
            centerCoord: row.z,
            startCoord: segStart,
            endCoord: endX,
            roadWidthM: row.roadW,
            sidewalkWidthM: row.walkW,
            kind: row.kind,
          });
        }
        segStart = null;
      }
    }
    if (segStart !== null) {
      const endX = b.maxX - 6;
      if (endX - segStart >= 14) {
        segments.push({
          id: `ew_${row.z}_${segIdx++}`,
          axis: 'ew',
          centerCoord: row.z,
          startCoord: segStart,
          endCoord: endX,
          roadWidthM: row.roadW,
          sidewalkWidthM: row.walkW,
          kind: row.kind,
        });
      }
    }
  }

  // 3. Intersections where NS and EW segments genuinely cross on dry ground
  const intersections: AmeRoadIntersection[] = [];
  const nsSegs = segments.filter((s) => s.axis === 'ns');
  const ewSegs = segments.filter((s) => s.axis === 'ew');
  let ixSeq = 0;

  for (const ns of nsSegs) {
    for (const ew of ewSegs) {
      const x = ns.centerCoord;
      const z = ew.centerCoord;
      if (
        z >= ns.startCoord - 1 &&
        z <= ns.endCoord + 1 &&
        x >= ew.startCoord - 1 &&
        x <= ew.endCoord + 1 &&
        !isAmeWaterAt(x, z) &&
        !isAmeCitadelTerrace(x, z)
      ) {
        intersections.push({
          id: `ix_${ixSeq++}`,
          x,
          z,
          widthM: ns.roadWidthM,
          depthM: ew.roadWidthM,
          hasCrosswalkN: z - ew.roadWidthM * 0.5 - 3 > ns.startCoord,
          hasCrosswalkS: z + ew.roadWidthM * 0.5 + 3 < ns.endCoord,
          hasCrosswalkW: x - ns.roadWidthM * 0.5 - 3 > ew.startCoord,
          hasCrosswalkE: x + ns.roadWidthM * 0.5 + 3 < ew.endCoord,
        });
      }
    }
  }

  // 4. Key Industrial Plazas & Citadel Crown Terrace Steel-Concrete Decking
  const plazas: AmePlazaSlab[] = [
    // Pain's Citadel Crown Terrace full poured-basalt & steel-grate deck
    { id: 'plaza-citadel-crown', cx: 0, cz: -131, widthM: 106, depthM: 96, kind: 'citadel' },
    // Konan Sacred Shrine & Toad Cottage courtyard apron
    { id: 'plaza-konan-ward', cx: -112, cz: -96, widthM: 46, depthM: 58, kind: 'courtyard' },
    // Six Paths Stasis & Garrison forecourt plaza
    { id: 'plaza-sixpaths-ward', cx: 112, cz: -96, widthM: 46, depthM: 58, kind: 'courtyard' },
    // Neon Market central wet-slate bazaar square
    { id: 'plaza-neon-market', cx: -64, cz: 108, widthM: 34, depthM: 42, kind: 'courtyard' },
    // East Canal Tenement steel-deck courtyard
    { id: 'plaza-tenement-ward', cx: 64, cz: 108, widthM: 34, depthM: 42, kind: 'courtyard' },
    // Grand Canal East & West steel quay boarding aprons near the South Floodgate
    { id: 'plaza-floodgate-west', cx: -42, cz: 184, widthM: 32, depthM: 14, kind: 'quayDeck' },
    { id: 'plaza-floodgate-east', cx: 42, cz: 184, widthM: 32, depthM: 14, kind: 'quayDeck' },
  ];

  return { segments, intersections, plazas };
}

// ============================================================================
// Procedural High-Fidelity 1:1 Amegakure Ground, Road, Sidewalk & Grate Textures
// ============================================================================

/**
 * High-contrast 1:1 Amegakure wet poured-concrete & bolted steel utility panel ground textures
 * (matches Ref #7 Frog Cottage floor slabs & Ref #4 wet steel-slate industrial decks).
 */
export function createAmegakureGroundTextures(): {
  albedoMap: THREE.CanvasTexture;
  bumpMap: THREE.CanvasTexture;
} {
  const size = 512;
  const colCanvas = document.createElement('canvas');
  colCanvas.width = size;
  colCanvas.height = size;
  const cctx = colCanvas.getContext('2d');

  const bumpCanvas = document.createElement('canvas');
  bumpCanvas.width = size;
  bumpCanvas.height = size;
  const bctx = bumpCanvas.getContext('2d');

  if (cctx && bctx) {
    // Deep rain-soaked industrial slate-concrete base
    cctx.fillStyle = '#434d5a';
    cctx.fillRect(0, 0, size, size);
    bctx.fillStyle = '#888888';
    bctx.fillRect(0, 0, size, size);

    // 4x4 monumental poured concrete industrial slabs (3m x 3m per slab when tiled)
    const cells = 4;
    const cell = size / cells;
    for (let gy = 0; gy < cells; gy++) {
      for (let gx = 0; gx < cells; gx++) {
        const x0 = gx * cell;
        const y0 = gy * cell;
        const h = (gx * 37 + gy * 73) % 19;
        const r = 64 + (h % 14) - 6;
        const g = 73 + (h % 13) - 5;
        const b = 86 + (h % 16) - 6;

        cctx.fillStyle = `rgb(${r},${g},${b})`;
        cctx.fillRect(x0 + 2, y0 + 2, cell - 4, cell - 4);

        // Subtle dark rainwater dampness pooling near slab edges (Ref #7)
        const edgeGrad = cctx.createLinearGradient(x0, y0, x0 + cell, y0 + cell);
        edgeGrad.addColorStop(0, 'rgba(22, 28, 36, 0.28)');
        edgeGrad.addColorStop(0.35, 'rgba(98, 114, 130, 0.08)');
        edgeGrad.addColorStop(0.7, 'rgba(24, 32, 42, 0.16)');
        edgeGrad.addColorStop(1, 'rgba(18, 24, 32, 0.34)');
        cctx.fillStyle = edgeGrad;
        cctx.fillRect(x0 + 2, y0 + 2, cell - 4, cell - 4);

        // Subtle verdigris mineral runoff staining along concrete seams
        if ((gx + gy) % 2 === 0) {
          cctx.fillStyle = 'rgba(72, 102, 100, 0.16)';
          cctx.fillRect(x0 + 3, y0 + 3, cell - 6, 10);
        }

        // Crisp recessed dark concrete expansion joint seams (high readability!)
        cctx.strokeStyle = 'rgba(14, 18, 24, 0.85)';
        cctx.lineWidth = 3;
        cctx.strokeRect(x0 + 1, y0 + 1, cell - 2, cell - 2);
        // Wet specular bevel highlight on one edge of each slab
        cctx.strokeStyle = 'rgba(148, 166, 186, 0.26)';
        cctx.lineWidth = 1.2;
        cctx.beginPath();
        cctx.moveTo(x0 + 3, y0 + cell - 3);
        cctx.lineTo(x0 + 3, y0 + 3);
        cctx.lineTo(x0 + cell - 3, y0 + 3);
        cctx.stroke();

        // Matching deep expansion grooves in bump map
        const bShade = 132 + (h % 12) - 6;
        bctx.fillStyle = `rgb(${bShade},${bShade},${bShade})`;
        bctx.fillRect(x0 + 3, y0 + 3, cell - 6, cell - 6);
        bctx.strokeStyle = 'rgb(28, 28, 28)';
        bctx.lineWidth = 4;
        bctx.strokeRect(x0 + 1, y0 + 1, cell - 2, cell - 2);

        // Every 4th slab embeds a bolted recessed steel drainage / inspection hatch!
        if ((gx === 1 && gy === 1) || (gx === 3 && gy === 2)) {
          const hx = x0 + cell * 0.22;
          const hy = y0 + cell * 0.22;
          const hw = cell * 0.56;
          const hh = cell * 0.56;
          cctx.fillStyle = '#2d3642';
          cctx.fillRect(hx, hy, hw, hh);
          cctx.strokeStyle = '#151a22';
          cctx.lineWidth = 2.5;
          cctx.strokeRect(hx, hy, hw, hh);
          // Diamond-plate cross-hatch / grate slots
          cctx.fillStyle = '#11161e';
          for (let s = 8; s < hh - 6; s += 8) {
            cctx.fillRect(hx + 7, hy + s, hw - 14, 3);
          }
          // 4 corner rivet bolts
          cctx.fillStyle = '#6c7c8e';
          for (const [bx, by] of [
            [hx + 4, hy + 4],
            [hx + hw - 6, hy + 4],
            [hx + 4, hy + hh - 6],
            [hx + hw - 6, hy + hh - 6],
          ]) {
            cctx.fillRect(bx, by, 3, 3);
          }

          bctx.fillStyle = 'rgb(70, 70, 70)';
          bctx.fillRect(hx, hy, hw, hh);
          bctx.fillStyle = 'rgb(20, 20, 20)';
          for (let s = 8; s < hh - 6; s += 8) {
            bctx.fillRect(hx + 7, hy + s, hw - 14, 3);
          }
        }
      }
    }

    // Fine concrete mineral pits, rain streaks & puddle stains
    for (let i = 0; i < 6500; i++) {
      const px = (i * 97 + ((i * 17) % 13)) % size;
      const py = (i * 131 + Math.floor(i / 64) * 29) % size;
      const w = 1 + (i % 5);
      const h = 1 + ((i * 3) % 4);
      const isDark = i % 3 !== 0;
      cctx.fillStyle = isDark ? 'rgba(18, 22, 30, 0.16)' : 'rgba(155, 172, 190, 0.11)';
      cctx.fillRect(px, py, w, h);
      const bv = isDark ? 105 : 158;
      bctx.fillStyle = `rgba(${bv},${bv},${bv},0.22)`;
      bctx.fillRect(px, py, w, h);
    }
  }

  const albedoMap = new THREE.CanvasTexture(colCanvas);
  albedoMap.colorSpace = THREE.SRGBColorSpace;
  albedoMap.wrapS = THREE.RepeatWrapping;
  albedoMap.wrapT = THREE.RepeatWrapping;
  albedoMap.repeat.set(86, 86); // ~12m per 512px tile => crisp 3m x 3m industrial slabs!
  albedoMap.anisotropy = 8;
  albedoMap.generateMipmaps = true;
  albedoMap.minFilter = THREE.LinearMipmapLinearFilter;
  albedoMap.magFilter = THREE.LinearFilter;
  albedoMap.needsUpdate = true;

  const bumpMap = new THREE.CanvasTexture(bumpCanvas);
  bumpMap.wrapS = THREE.RepeatWrapping;
  bumpMap.wrapT = THREE.RepeatWrapping;
  bumpMap.repeat.set(86, 86);
  bumpMap.anisotropy = 8;
  bumpMap.generateMipmaps = true;
  bumpMap.minFilter = THREE.LinearMipmapLinearFilter;
  bumpMap.magFilter = THREE.LinearFilter;
  bumpMap.needsUpdate = true;

  return { albedoMap, bumpMap };
}

/**
 * Wet Amegakure dark asphalt-slate boulevard texture (U = across road 0..1, V = along road).
 * Features: dark rain-soaked asphalt aggregate, subtle wheel/boot tracks, weathered double center
 * amber-ochre guide stripes, crisp gutter drainage lines, and bolted cast-iron manholes.
 */
function createAmegakureRoadAsphaltTextures(): {
  map: THREE.CanvasTexture;
  bumpMap: THREE.CanvasTexture;
} {
  const w = 512;
  const h = 512;
  const col = document.createElement('canvas');
  col.width = w;
  col.height = h;
  const ctx = col.getContext('2d');

  const bump = document.createElement('canvas');
  bump.width = w;
  bump.height = h;
  const bctx = bump.getContext('2d');

  if (ctx && bctx) {
    // Rich dark wet slate-asphalt base (contrasts crisply against lighter concrete sidewalks!)
    ctx.fillStyle = '#252c36';
    ctx.fillRect(0, 0, w, h);
    bctx.fillStyle = '#7e7e7e';
    bctx.fillRect(0, 0, w, h);

    // Subtle rain-polished wheel/foot traffic tracks (slightly darker glossy bands left & right of center)
    const drawTrack = (cx: number) => {
      const g = ctx.createLinearGradient(cx - 48, 0, cx + 48, 0);
      g.addColorStop(0, 'rgba(14, 18, 24, 0)');
      g.addColorStop(0.5, 'rgba(12, 16, 22, 0.36)');
      g.addColorStop(1, 'rgba(14, 18, 24, 0)');
      ctx.fillStyle = g;
      ctx.fillRect(cx - 48, 0, 96, h);
    };
    drawTrack(w * 0.28);
    drawTrack(w * 0.72);

    // Subtle transverse concrete road expansion joints every 128px
    for (let y = 0; y < h; y += 128) {
      ctx.fillStyle = 'rgba(10, 14, 19, 0.65)';
      ctx.fillRect(0, y, w, 3);
      bctx.fillStyle = 'rgb(34, 34, 34)';
      bctx.fillRect(0, y, w, 4);
    }

    // Coarse wet asphalt aggregate speckle
    for (let i = 0; i < 9000; i++) {
      const px = (i * 83 + (i % 19)) % w;
      const py = (i * 149 + Math.floor(i / 64) * 31) % h;
      const sz = 1 + (i % 3);
      const bright = i % 5 === 0;
      ctx.fillStyle = bright ? 'rgba(130, 146, 164, 0.14)' : 'rgba(10, 13, 18, 0.22)';
      ctx.fillRect(px, py, sz, sz);
      bctx.fillStyle = bright ? 'rgba(165,165,165,0.28)' : 'rgba(84,84,84,0.28)';
      bctx.fillRect(px, py, sz, sz);
    }

    // Outer white weathered shoulder edge lines (U ≈ 0.06 and 0.94)
    ctx.fillStyle = 'rgba(196, 208, 220, 0.54)';
    ctx.fillRect(26, 0, 8, h);
    ctx.fillRect(w - 34, 0, 8, h);

    // Center weathered industrial amber-ochre dashed double line (signature Japanese rainy-city street read)
    ctx.fillStyle = 'rgba(206, 162, 74, 0.68)';
    for (let y = 16; y < h; y += 96) {
      ctx.fillRect(w * 0.5 - 9, y, 5, 58);
      ctx.fillRect(w * 0.5 + 4, y, 5, 58);
    }
    // Rain-wear distressing across paint lines so they feel authentically weathered
    ctx.fillStyle = 'rgba(34, 41, 50, 0.34)';
    for (let i = 0; i < 160; i++) {
      const px = w * 0.5 - 12 + ((i * 7) % 24);
      const py = (i * 37) % h;
      ctx.fillRect(px, py, 3, 5);
    }

    // Cast-iron storm-sewer manhole cover embedded near lane edge
    const mx = w * 0.74;
    const my = h * 0.5;
    const mr = 26;
    ctx.beginPath();
    ctx.arc(mx, my, mr + 3, 0, Math.PI * 2);
    ctx.fillStyle = '#141920';
    ctx.fill();
    ctx.beginPath();
    ctx.arc(mx, my, mr, 0, Math.PI * 2);
    ctx.fillStyle = '#36414f';
    ctx.fill();
    ctx.strokeStyle = '#1b222c';
    ctx.lineWidth = 2.5;
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(mx, my, mr * 0.62, 0, Math.PI * 2);
    ctx.stroke();
    // Radial ribs on manhole lid
    for (let a = 0; a < 8; a++) {
      const ang = (a / 8) * Math.PI * 2;
      ctx.beginPath();
      ctx.moveTo(mx + Math.cos(ang) * 5, my + Math.sin(ang) * 5);
      ctx.lineTo(mx + Math.cos(ang) * (mr - 3), my + Math.sin(ang) * (mr - 3));
      ctx.stroke();
    }
    bctx.beginPath();
    bctx.arc(mx, my, mr + 3, 0, Math.PI * 2);
    bctx.fillStyle = 'rgb(40,40,40)';
    bctx.fill();
    bctx.beginPath();
    bctx.arc(mx, my, mr - 1, 0, Math.PI * 2);
    bctx.fillStyle = 'rgb(156,156,156)';
    bctx.fill();
  }

  const map = new THREE.CanvasTexture(col);
  map.colorSpace = THREE.SRGBColorSpace;
  map.wrapS = THREE.RepeatWrapping;
  map.wrapT = THREE.RepeatWrapping;
  map.anisotropy = 8;
  map.needsUpdate = true;

  const bumpMap = new THREE.CanvasTexture(bump);
  bumpMap.wrapS = THREE.RepeatWrapping;
  bumpMap.wrapT = THREE.RepeatWrapping;
  bumpMap.anisotropy = 8;
  bumpMap.needsUpdate = true;

  return { map, bumpMap };
}

/**
 * Raised weathered concrete sidewalk paving tiles with tactile curb blocks & rainwater staining.
 */
function createAmegakureSidewalkTextures(): {
  map: THREE.CanvasTexture;
  bumpMap: THREE.CanvasTexture;
} {
  const size = 256;
  const col = document.createElement('canvas');
  col.width = size;
  col.height = size;
  const ctx = col.getContext('2d');

  const bump = document.createElement('canvas');
  bump.width = size;
  bump.height = size;
  const bctx = bump.getContext('2d');

  if (ctx && bctx) {
    ctx.fillStyle = '#626f7e';
    ctx.fillRect(0, 0, size, size);
    bctx.fillStyle = '#8e8e8e';
    bctx.fillRect(0, 0, size, size);

    // 4x4 concrete paver blocks
    const step = 64;
    for (let y = 0; y < size; y += step) {
      for (let x = 0; x < size; x += step) {
        const v = ((x * 13 + y * 29) % 14) - 7;
        ctx.fillStyle = `rgb(${94 + v},${106 + v},${120 + v})`;
        ctx.fillRect(x + 2, y + 2, step - 4, step - 4);
        ctx.strokeStyle = 'rgba(24, 30, 38, 0.78)';
        ctx.lineWidth = 2.4;
        ctx.strokeRect(x + 1, y + 1, step - 2, step - 2);

        bctx.fillStyle = `rgb(${144 + v},${144 + v},${144 + v})`;
        bctx.fillRect(x + 3, y + 3, step - 6, step - 6);
        bctx.strokeStyle = 'rgb(42,42,42)';
        bctx.lineWidth = 3;
        bctx.strokeRect(x + 1, y + 1, step - 2, step - 2);
      }
    }

    // Curb coping edge band along U=0
    ctx.fillStyle = '#7b8898';
    ctx.fillRect(0, 0, 18, size);
    ctx.fillStyle = 'rgba(20, 26, 34, 0.72)';
    ctx.fillRect(18, 0, 3, size);

    for (let i = 0; i < 1800; i++) {
      const px = (i * 59) % size;
      const py = (i * 97 + Math.floor(i / 64) * 19) % size;
      ctx.fillStyle = i % 2 === 0 ? 'rgba(25, 32, 42, 0.14)' : 'rgba(180, 194, 210, 0.1)';
      ctx.fillRect(px, py, 2, 2);
    }
  }

  const map = new THREE.CanvasTexture(col);
  map.colorSpace = THREE.SRGBColorSpace;
  map.wrapS = THREE.RepeatWrapping;
  map.wrapT = THREE.RepeatWrapping;
  map.anisotropy = 8;
  map.needsUpdate = true;

  const bumpMap = new THREE.CanvasTexture(bump);
  bumpMap.wrapS = THREE.RepeatWrapping;
  bumpMap.wrapT = THREE.RepeatWrapping;
  bumpMap.anisotropy = 8;
  bumpMap.needsUpdate = true;

  return { map, bumpMap };
}

/**
 * Heavy forged-steel slotted storm-drain trench grating texture (lines every Amegakure curb & pipe trench!).
 */
function createStormGrateTexture(): THREE.CanvasTexture {
  const size = 256;
  const c = document.createElement('canvas');
  c.width = size;
  c.height = size;
  const ctx = c.getContext('2d');
  if (ctx) {
    ctx.fillStyle = '#434f5d';
    ctx.fillRect(0, 0, size, size);
    // Heavy steel frame rails
    ctx.fillStyle = '#5a6878';
    ctx.fillRect(0, 0, 16, size);
    ctx.fillRect(size - 16, 0, 16, size);
    // Dark recessed water drainage slots
    ctx.fillStyle = '#0d1218';
    for (let y = 10; y < size; y += 18) {
      ctx.fillRect(22, y, size * 0.5 - 28, 9);
      ctx.fillRect(size * 0.5 + 6, y, size * 0.5 - 28, 9);
    }
    // Center rib + cross-joints
    ctx.fillStyle = '#333d48';
    ctx.fillRect(size * 0.5 - 5, 0, 10, size);
    ctx.fillStyle = '#181e26';
    ctx.fillRect(0, 0, size, 4);
    ctx.fillRect(0, size * 0.5, size, 4);
  }
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.anisotropy = 8;
  tex.needsUpdate = true;
  return tex;
}

/**
 * Ceremonial dark basalt & verdigris-trimmed steel decking texture for Pain's Citadel Plaza & Ward Courtyards.
 */
function createCitadelPlazaTextures(): {
  map: THREE.CanvasTexture;
  bumpMap: THREE.CanvasTexture;
} {
  const size = 512;
  const col = document.createElement('canvas');
  col.width = size;
  col.height = size;
  const ctx = col.getContext('2d');

  const bump = document.createElement('canvas');
  bump.width = size;
  bump.height = size;
  const bctx = bump.getContext('2d');

  if (ctx && bctx) {
    ctx.fillStyle = '#363f4c';
    ctx.fillRect(0, 0, size, size);
    bctx.fillStyle = '#848484';
    bctx.fillRect(0, 0, size, size);

    // Ornate geometric industrial ashlar stone grid with verdigris drainage trim channels
    const step = 128;
    for (let y = 0; y < size; y += step) {
      for (let x = 0; x < size; x += step) {
        const shade = ((x * 19 + y * 37) % 14) - 6;
        ctx.fillStyle = `rgb(${54 + shade},${63 + shade},${76 + shade})`;
        ctx.fillRect(x + 3, y + 3, step - 6, step - 6);

        // Inner recessed border line
        ctx.strokeStyle = 'rgba(98, 128, 126, 0.34)';
        ctx.lineWidth = 2;
        ctx.strokeRect(x + 12, y + 12, step - 24, step - 24);

        // Deep dark rainwater runoff groove
        ctx.strokeStyle = 'rgba(14, 18, 24, 0.9)';
        ctx.lineWidth = 4;
        ctx.strokeRect(x + 1, y + 1, step - 2, step - 2);

        bctx.fillStyle = `rgb(${138 + shade},${138 + shade},${138 + shade})`;
        bctx.fillRect(x + 4, y + 4, step - 8, step - 8);
        bctx.strokeStyle = 'rgb(28,28,28)';
        bctx.lineWidth = 5;
        bctx.strokeRect(x + 1, y + 1, step - 2, step - 2);
      }
    }

    // Center diamond bolt medallion
    ctx.strokeStyle = 'rgba(104, 134, 132, 0.42)';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(256, 48);
    ctx.lineTo(464, 256);
    ctx.lineTo(256, 464);
    ctx.lineTo(48, 256);
    ctx.closePath();
    ctx.stroke();

    for (let i = 0; i < 4000; i++) {
      const px = (i * 71) % size;
      const py = (i * 119 + Math.floor(i / 64) * 23) % size;
      ctx.fillStyle = i % 3 === 0 ? 'rgba(16, 20, 28, 0.18)' : 'rgba(140, 158, 178, 0.09)';
      ctx.fillRect(px, py, 2, 2);
    }
  }

  const map = new THREE.CanvasTexture(col);
  map.colorSpace = THREE.SRGBColorSpace;
  map.wrapS = THREE.RepeatWrapping;
  map.wrapT = THREE.RepeatWrapping;
  map.anisotropy = 8;
  map.needsUpdate = true;

  const bumpMap = new THREE.CanvasTexture(bump);
  bumpMap.wrapS = THREE.RepeatWrapping;
  bumpMap.wrapT = THREE.RepeatWrapping;
  bumpMap.anisotropy = 8;
  bumpMap.needsUpdate = true;

  return { map, bumpMap };
}

/**
 * Procedural backlit Japanese drink vending machine ("雨隠自販機") front panel texture (SRGB).
 * Crisp rows of illuminated beverage cans, kanji header marquee, coin slot & pickup chute.
 */
function createVendingMachineFaceTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 384;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    // Dark industrial steel bezel
    ctx.fillStyle = '#1b222c';
    ctx.fillRect(0, 0, 256, 384);

    // Top illuminated kanji header marquee
    const hdrGrad = ctx.createLinearGradient(14, 14, 242, 54);
    hdrGrad.addColorStop(0, '#17384d');
    hdrGrad.addColorStop(0.5, '#1e506b');
    hdrGrad.addColorStop(1, '#163549');
    ctx.fillStyle = hdrGrad;
    ctx.fillRect(14, 14, 228, 42);
    ctx.strokeStyle = '#62d7ef';
    ctx.lineWidth = 2;
    ctx.strokeRect(15, 15, 226, 40);
    ctx.fillStyle = '#e8f9ff';
    ctx.font = 'bold 22px sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('雨隠 自販機', 128, 36);

    // Backlit glass drink showcase window
    const winGrad = ctx.createLinearGradient(0, 66, 0, 258);
    winGrad.addColorStop(0, '#eef7ff');
    winGrad.addColorStop(0.55, '#d2e8f8');
    winGrad.addColorStop(1, '#b6d5ea');
    ctx.fillStyle = winGrad;
    ctx.fillRect(16, 66, 224, 192);

    // 3 shelves of colorful Japanese drink cans + warm/cool LED selection buttons
    const canPalettes = [
      ['#d9383a', '#e86830', '#eab308', '#22a06b', '#0ea5e9', '#6366f1', '#f97316'],
      ['#15803d', '#0284c7', '#f59e0b', '#dc2626', '#2563eb', '#16a34a', '#e11d48'],
      ['#78350f', '#92400e', '#d97706', '#0f766e', '#1d4ed8', '#b91c1c', '#0369a1'],
    ];
    for (let row = 0; row < 3; row++) {
      const shelfY = 74 + row * 62;
      // Shelf tray
      ctx.fillStyle = '#475569';
      ctx.fillRect(18, shelfY + 42, 220, 6);
      // Price & button bar
      ctx.fillStyle = '#1e293b';
      ctx.fillRect(18, shelfY + 48, 220, 10);

      for (let col = 0; col < 7; col++) {
        const cx = 24 + col * 30;
        const canCol = canPalettes[row][col];
        // Can cylinder body
        ctx.fillStyle = canCol;
        ctx.fillRect(cx, shelfY + 8, 22, 34);
        // Specular aluminum highlight stripe + top rim
        ctx.fillStyle = 'rgba(255,255,255,0.42)';
        ctx.fillRect(cx + 3, shelfY + 10, 4, 30);
        ctx.fillStyle = '#cbd5e1';
        ctx.fillRect(cx + 1, shelfY + 6, 20, 3);
        // Glowing selection LED button
        ctx.fillStyle = row === 2 ? '#fb923c' : '#38bdf8';
        ctx.fillRect(cx + 3, shelfY + 50, 16, 5);
      }
    }

    // Diagonal wet-glass rain reflection sheen across display
    ctx.fillStyle = 'rgba(255, 255, 255, 0.14)';
    ctx.beginPath();
    ctx.moveTo(16, 66);
    ctx.lineTo(106, 66);
    ctx.lineTo(42, 258);
    ctx.lineTo(16, 258);
    ctx.closePath();
    ctx.fill();

    // Control plate: digital coin readout, bill slot & return lever
    ctx.fillStyle = '#25303d';
    ctx.fillRect(16, 266, 224, 34);
    ctx.fillStyle = '#0f172a';
    ctx.fillRect(156, 272, 68, 20);
    ctx.fillStyle = '#fb923c';
    ctx.font = 'bold 14px monospace';
    ctx.fillText('¥120', 190, 283);
    // Glowing green card-tap pad
    ctx.fillStyle = '#22d3ee';
    ctx.fillRect(30, 274, 34, 16);

    // Recessed lower drink pickup chute
    ctx.fillStyle = '#0e131a';
    ctx.fillRect(24, 310, 208, 56);
    ctx.strokeStyle = '#475569';
    ctx.lineWidth = 3;
    ctx.strokeRect(24, 310, 208, 56);
    ctx.fillStyle = '#1e293b';
    ctx.fillRect(32, 318, 192, 14);
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  tex.needsUpdate = true;
  return tex;
}

/**
 * Soft radial wet-pavement light-pool reflection disc texture for streetlamps & vending machines.
 */
function createWetLightPoolTexture(): THREE.CanvasTexture {
  const size = 128;
  const c = document.createElement('canvas');
  c.width = size;
  c.height = size;
  const ctx = c.getContext('2d');
  if (ctx) {
    const g = ctx.createRadialGradient(64, 64, 2, 64, 64, 62);
    g.addColorStop(0.0, 'rgba(255, 255, 255, 0.72)');
    g.addColorStop(0.28, 'rgba(255, 255, 255, 0.36)');
    g.addColorStop(0.65, 'rgba(255, 255, 255, 0.11)');
    g.addColorStop(1.0, 'rgba(255, 255, 255, 0.0)');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, size, size);
  }
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  return tex;
}

/**
 * Weathered cedar timber crate & bench slat texture (SRGB).
 */
function createWeatheredStreetWoodTexture(): THREE.CanvasTexture {
  const size = 128;
  const c = document.createElement('canvas');
  c.width = size;
  c.height = size;
  const ctx = c.getContext('2d');
  if (ctx) {
    ctx.fillStyle = '#4d3a2c';
    ctx.fillRect(0, 0, size, size);
    for (let y = 0; y < size; y += 16) {
      const shade = ((y * 13) % 14) - 6;
      ctx.fillStyle = `rgb(${78 + shade},${58 + shade},${44 + shade})`;
      ctx.fillRect(0, y + 1, size, 14);
      ctx.fillStyle = '#251b14';
      ctx.fillRect(0, y, size, 2);
    }
    ctx.strokeStyle = '#2a2018';
    ctx.lineWidth = 6;
    ctx.strokeRect(3, 3, size - 6, size - 6);
  }
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.needsUpdate = true;
  return tex;
}

// ============================================================================
// Wet Rain-Slicked Puddle & Subtle Falling-Raindrop Ripple Shader (onBeforeCompile)
// ============================================================================

export function applyAmegakureWetGroundShader(
  mat: THREE.MeshStandardMaterial,
  timeUniform: { value: number },
  skyTintUniform: { value: THREE.Color },
  puddleStrength = 0.82,
): void {
  const prevCompile = mat.onBeforeCompile;
  const prevCacheKey = mat.customProgramCacheKey?.bind(mat);

  mat.onBeforeCompile = (shader, renderer) => {
    if (prevCompile) {
      prevCompile(shader, renderer);
    }
    shader.uniforms.uAmePuddleStrength = { value: puddleStrength };
    shader.uniforms.uAmeRainTime = timeUniform;
    shader.uniforms.uAmeSkyTint = skyTintUniform;

    shader.vertexShader =
      `varying vec3 vAmeWetPos;\nvarying float vAmeUpNorm;\n` +
      shader.vertexShader.replace(
        '#include <project_vertex>',
        `#include <project_vertex>
        vec4 ameWetWp = vec4( transformed, 1.0 );
        #ifdef USE_INSTANCING
          ameWetWp = instanceMatrix * ameWetWp;
        #endif
        ameWetWp = modelMatrix * ameWetWp;
        vAmeWetPos = ameWetWp.xyz;
        vAmeUpNorm = abs( normal.y );`,
      );

    shader.fragmentShader =
      `uniform float uAmePuddleStrength;
      uniform float uAmeRainTime;
      uniform vec3 uAmeSkyTint;
      varying vec3 vAmeWetPos;
      varying float vAmeUpNorm;

      float ameHash21( vec2 p ) {
        p = fract( p * vec2( 127.1, 311.7 ) );
        p += dot( p, p + 34.53 );
        return fract( p.x * p.y );
      }
      float ameNoise2D( vec2 p ) {
        vec2 i = floor( p );
        vec2 f = fract( p );
        vec2 u = f * f * ( 3.0 - 2.0 * f );
        float a = ameHash21( i );
        float b = ameHash21( i + vec2( 1.0, 0.0 ) );
        float c = ameHash21( i + vec2( 0.0, 1.0 ) );
        float d = ameHash21( i + vec2( 1.0, 1.0 ) );
        return mix( mix( a, b, u.x ), mix( c, d, u.x ), u.y );
      }
      float amePuddleMask( vec2 xz ) {
        float n1 = ameNoise2D( xz * 0.055 );
        float n2 = ameNoise2D( xz * 0.16 + vec2( 11.4, -7.3 ) );
        float combined = n1 * 0.66 + n2 * 0.34;
        return smoothstep( 0.50, 0.70, combined );
      }
      float ameRainRipple( vec2 xz, float t ) {
        // Dual-layer staggered raindrop ripples so droplets dance visibly right at eye level
        vec2 c1 = floor( xz * 0.56 );
        vec2 l1 = fract( xz * 0.56 ) - 0.5;
        float r1 = ameHash21( c1 );
        float p1 = fract( t * 1.15 + r1 * 6.2831 );
        float ring1 = exp( -abs( length( l1 ) - p1 * 0.46 ) * 32.0 ) * ( 1.0 - p1 );

        vec2 c2 = floor( xz * 0.30 + vec2( 7.3, -4.1 ) );
        vec2 l2 = fract( xz * 0.30 + vec2( 7.3, -4.1 ) ) - 0.5;
        float r2 = ameHash21( c2 + 19.7 );
        float p2 = fract( t * 0.85 + r2 * 6.2831 );
        float ring2 = exp( -abs( length( l2 ) - p2 * 0.45 ) * 26.0 ) * ( 1.0 - p2 );

        return ring1 * 0.72 + ring2 * 0.58;
      }\n` +
      shader.fragmentShader
        .replace(
          '#include <color_fragment>',
          `#include <color_fragment>
          float ameUp = smoothstep( 0.58, 0.92, vAmeUpNorm );
          // Large-scale rain-weathering & grime variation so concrete never looks repetitive
          float ameMacro = 0.84 + 0.32 * ameNoise2D( vAmeWetPos.xz * 0.024 + vec2( 5.2, -3.7 ) );
          float amePuddle = amePuddleMask( vAmeWetPos.xz ) * uAmePuddleStrength * ameUp;
          // Crisp curb-side vertical face shading for strong 3D relief
          float ameCurbAO = mix( 0.64, 1.0, smoothstep( 0.32, 0.86, vAmeUpNorm ) );
          // Rain-soaked wet stone/asphalt physically darkens inside puddles
          diffuseColor.rgb *= ameMacro * ameCurbAO * mix( 1.0, 0.60, amePuddle );
          // Mirror-like sky, purple-twilight & subtle Neon Market amber/cyan puddle sheen + dual ripples
          float ameRipple = ameRainRipple( vAmeWetPos.xz, uAmeRainTime ) * amePuddle;
          vec3 ameReflectTint = mix( vec3( 0.30, 0.37, 0.48 ), uAmeSkyTint * 0.96, 0.68 );
          float neonMarketZone =
            smoothstep( 26.0, 6.0, abs( vAmeWetPos.x + 64.0 ) ) *
            step( 36.0, vAmeWetPos.z ) *
            step( vAmeWetPos.z, 182.0 );
          float spireCyanZone =
            smoothstep( 24.0, 6.0, abs( vAmeWetPos.x - 64.0 ) ) *
            step( 36.0, vAmeWetPos.z ) *
            step( vAmeWetPos.z, 182.0 );
          float neonWave = 0.5 + 0.5 * sin( vAmeWetPos.z * 0.24 + vAmeWetPos.x * 0.35 );
          vec3 districtBounce =
            mix( vec3( 0.88, 0.42, 0.24 ), vec3( 0.26, 0.72, 0.88 ), neonWave ) * neonMarketZone * 0.28 +
            vec3( 0.22, 0.62, 0.82 ) * spireCyanZone * 0.20;
          diffuseColor.rgb = mix( diffuseColor.rgb, ameReflectTint + districtBounce, amePuddle * 0.42 );
          diffuseColor.rgb += ( vec3( 0.28, 0.34, 0.42 ) + districtBounce * 0.6 ) * ameRipple * 0.38;`,
        )
        .replace(
          '#include <roughnessmap_fragment>',
          `#include <roughnessmap_fragment>
          float amePuddleR = amePuddleMask( vAmeWetPos.xz ) * uAmePuddleStrength * smoothstep( 0.58, 0.92, vAmeUpNorm );
          roughnessFactor = mix( roughnessFactor, 0.04, amePuddleR );`,
        );
  };

  mat.customProgramCacheKey = () =>
    `${prevCacheKey ? prevCacheKey() : ''}_ameWetPuddle_v2_${puddleStrength.toFixed(2)}`;
  mat.needsUpdate = true;
}

// ============================================================================
// 3D Merged Roadway, Sidewalk, Storm-Grate, Crosswalk & Plaza Mesh Builder
// ============================================================================

export function buildAmegakureRoadsAndGround(
  terrain: OpenWorldTerrain,
  _assets: WorldPlacedAsset[],
): AmegakureRoadsAndGroundHandle {
  const group = new THREE.Group();
  group.name = 'Amegakure_Roads_And_Ground_1to1';

  const network = buildAmegakureRoadNetworkData(terrain);
  const disposableGeos: THREE.BufferGeometry[] = [];
  const disposableMats: THREE.Material[] = [];
  const disposableTexs: THREE.Texture[] = [];
  const wetMaterials: Array<{ mat: THREE.MeshStandardMaterial; puddleStrength: number }> = [];
  const emissiveMaterials: Array<{ mat: THREE.MeshStandardMaterial; baseIntensity: number }> = [];

  // Resolve venue doorways so streetlamps, vending machines, shelters & crates never block a portal apron
  const venuePortals = resolveAmegakureVenuePortals(_assets, terrain);
  const isNearPortalOrWater = (x: number, z: number, minPortalDistM = 6.2): boolean => {
    if (isAmeWaterAt(x, z)) return true;
    const minSq = minPortalDistM * minPortalDistM;
    for (let i = 0; i < venuePortals.length; i++) {
      const p = venuePortals[i].doorwayPos;
      const dx = x - p.x;
      const dz = z - p.z;
      if (dx * dx + dz * dz < minSq) return true;
    }
    return false;
  };

  const roadBuilder = createRawQuadBuilder();
  const sidewalkBuilder = createRawQuadBuilder();
  const grateBuilder = createRawQuadBuilder();
  const plazaBuilder = createRawQuadBuilder();
  const markingBuilder = createRawQuadBuilder();
  const bollardGeos: THREE.BufferGeometry[] = [];
  const hydrantGeos: THREE.BufferGeometry[] = [];
  const streetlampMetalGeos: THREE.BufferGeometry[] = [];
  const warmLampGlobeGeos: THREE.BufferGeometry[] = [];
  const cyanLampGlobeGeos: THREE.BufferGeometry[] = [];
  const warmPoolGeos: THREE.BufferGeometry[] = [];
  const cyanPoolGeos: THREE.BufferGeometry[] = [];
  const vendingFaceGeos: THREE.BufferGeometry[] = [];
  const woodCrateGeos: THREE.BufferGeometry[] = [];
  const verdigrisBarrelGeos: THREE.BufferGeometry[] = [];

  const sampleY = (x: number, z: number): number => {
    const h = sampleTerrainHeight(terrain, x, z);
    return Math.max(terrain.waterLevel + 0.5, h);
  };

  const pushStreetLamp = (lx: number, lz: number, armDirX: number, armDirZ: number, warm: boolean) => {
    const ly = sampleY(lx, lz) + 0.28;
    // Octagonal fluted cast-iron base plinth + collar ring
    const plinth = new THREE.CylinderGeometry(0.18, 0.26, 0.85, 8);
    plinth.translate(lx, ly + 0.425, lz);
    streetlampMetalGeos.push(plinth);
    const collar = new THREE.CylinderGeometry(0.22, 0.22, 0.1, 8);
    collar.translate(lx, ly + 0.88, lz);
    streetlampMetalGeos.push(collar);

    // Tapered vertical cast-iron pole (eye-level pedestrian scale ~5.0m tall)
    const pole = new THREE.CylinderGeometry(0.07, 0.12, 4.15, 7);
    pole.translate(lx, ly + 2.95, lz);
    streetlampMetalGeos.push(pole);

    // Curved 2-stage gooseneck arm arching cleanly out over the curb & gutter
    const headX = lx + armDirX * 1.18;
    const headZ = lz + armDirZ * 1.18;
    const yaw = Math.atan2(armDirX, armDirZ);
    const arm1 = new THREE.CylinderGeometry(0.055, 0.065, 0.88, 6);
    arm1.rotateX(0.92);
    arm1.rotateY(yaw);
    arm1.translate(lx + armDirX * 0.34, ly + 5.18, lz + armDirZ * 0.34);
    streetlampMetalGeos.push(arm1);

    const arm2 = new THREE.CylinderGeometry(0.048, 0.055, 0.72, 6);
    arm2.rotateX(1.78);
    arm2.rotateY(yaw);
    arm2.translate(lx + armDirX * 0.88, ly + 5.26, lz + armDirZ * 0.88);
    streetlampMetalGeos.push(arm2);

    // Wide conical storm-hood reflector + glowing glass globe
    const hood = new THREE.ConeGeometry(0.42, 0.24, 8);
    hood.translate(headX, ly + 5.04, headZ);
    streetlampMetalGeos.push(hood);

    const globe = new THREE.SphereGeometry(0.19, 8, 6);
    globe.translate(headX, ly + 4.86, headZ);
    (warm ? warmLampGlobeGeos : cyanLampGlobeGeos).push(globe);

    // Subtle soft wet-pavement light-pool reflection disc on sidewalk/curb beneath lamp
    const poolX = lx + armDirX * 0.55;
    const poolZ = lz + armDirZ * 0.55;
    const pool = new THREE.PlaneGeometry(4.4, 4.4);
    pool.rotateX(-Math.PI * 0.5);
    pool.translate(poolX, sampleY(poolX, poolZ) + 0.305, poolZ);
    (warm ? warmPoolGeos : cyanPoolGeos).push(pool);
  };

  const pushVendingMachine = (vx: number, vz: number, faceRotY: number) => {
    const vy = sampleY(vx, vz) + 0.28;
    const fwdX = Math.sin(faceRotY);
    const fwdZ = Math.cos(faceRotY);
    // Dark riveted steel vending chassis (1.16m W x 1.92m H x 0.72m D)
    const body = new THREE.BoxGeometry(1.16, 1.92, 0.72);
    if (faceRotY !== 0) body.rotateY(faceRotY);
    body.translate(vx, vy + 0.96, vz);
    streetlampMetalGeos.push(body);
    // Sloped corrugated steel rain-hood overhanging the front display
    const awning = new THREE.BoxGeometry(1.28, 0.08, 0.98);
    awning.rotateX(0.18);
    if (faceRotY !== 0) awning.rotateY(faceRotY);
    awning.translate(vx + fwdX * 0.12, vy + 1.97, vz + fwdZ * 0.12);
    streetlampMetalGeos.push(awning);
    // Illuminated backlit drink showcase face (offset +0.375m forward for zero Z-fighting)
    const face = new THREE.PlaneGeometry(1.06, 1.78);
    if (faceRotY !== 0) face.rotateY(faceRotY);
    face.translate(vx + fwdX * 0.375, vy + 0.98, vz + fwdZ * 0.375);
    vendingFaceGeos.push(face);
    // Crisp cyan-white glow spill on the wet sidewalk directly in front of the machine
    const poolX = vx + fwdX * 0.92;
    const poolZ = vz + fwdZ * 0.92;
    const pool = new THREE.PlaneGeometry(2.4, 2.4);
    pool.rotateX(-Math.PI * 0.5);
    pool.translate(poolX, sampleY(poolX, poolZ) + 0.304, poolZ);
    cyanPoolGeos.push(pool);
  };

  const pushRainShelterBench = (sx: number, sz: number, faceRotY: number, warmLight: boolean) => {
    const sy = sampleY(sx, sz) + 0.28;
    const fwdX = Math.sin(faceRotY);
    const fwdZ = Math.cos(faceRotY);
    const rightX = Math.cos(faceRotY);
    const rightZ = -Math.sin(faceRotY);

    // Twin steel support columns + rear windbreak steel frame
    for (const s of [-1.25, 1.25]) {
      const col = new THREE.BoxGeometry(0.12, 2.48, 0.12);
      if (faceRotY !== 0) col.rotateY(faceRotY);
      col.translate(sx + rightX * s - fwdX * 0.36, sy + 1.24, sz + rightZ * s - fwdZ * 0.36);
      streetlampMetalGeos.push(col);
    }
    const backRailTop = new THREE.BoxGeometry(2.62, 0.12, 0.08);
    if (faceRotY !== 0) backRailTop.rotateY(faceRotY);
    backRailTop.translate(sx - fwdX * 0.36, sy + 2.18, sz - fwdZ * 0.36);
    streetlampMetalGeos.push(backRailTop);
    const backPanel = new THREE.BoxGeometry(2.46, 1.38, 0.06);
    if (faceRotY !== 0) backPanel.rotateY(faceRotY);
    backPanel.translate(sx - fwdX * 0.36, sy + 1.15, sz - fwdZ * 0.36);
    streetlampMetalGeos.push(backPanel);

    // Angled corrugated rain canopy roof with drip lip
    const roof = new THREE.BoxGeometry(2.88, 0.1, 1.28);
    roof.rotateX(0.16);
    if (faceRotY !== 0) roof.rotateY(faceRotY);
    roof.translate(sx + fwdX * 0.12, sy + 2.52, sz + fwdZ * 0.12);
    streetlampMetalGeos.push(roof);

    // Illuminated under-eave shelter light tube
    const tube = new THREE.BoxGeometry(1.65, 0.07, 0.09);
    if (faceRotY !== 0) tube.rotateY(faceRotY);
    tube.translate(sx + fwdX * 0.15, sy + 2.38, sz + fwdZ * 0.15);
    (warmLight ? warmLampGlobeGeos : cyanLampGlobeGeos).push(tube);

    // Slatted wet cedar bench seat (0.46m human seat height) + iron legs
    const seat = new THREE.BoxGeometry(2.15, 0.09, 0.48);
    if (faceRotY !== 0) seat.rotateY(faceRotY);
    seat.translate(sx + fwdX * 0.05, sy + 0.46, sz + fwdZ * 0.05);
    woodCrateGeos.push(seat);
    const backRest = new THREE.BoxGeometry(2.15, 0.34, 0.07);
    if (faceRotY !== 0) backRest.rotateY(faceRotY);
    backRest.translate(sx - fwdX * 0.2, sy + 0.78, sz - fwdZ * 0.2);
    woodCrateGeos.push(backRest);
    for (const s of [-0.88, 0.88]) {
      const leg = new THREE.BoxGeometry(0.1, 0.44, 0.42);
      if (faceRotY !== 0) leg.rotateY(faceRotY);
      leg.translate(sx + rightX * s + fwdX * 0.05, sy + 0.22, sz + rightZ * s + fwdZ * 0.05);
      streetlampMetalGeos.push(leg);
    }
  };

  const pushSidewalkVignetteCluster = (cx: number, cz: number, seedVal: number) => {
    const cy = sampleY(cx, cz) + 0.28;
    // Stacked weathered supply crates + oxidized verdigris rainwater catch barrel
    const c1 = new THREE.BoxGeometry(0.66, 0.52, 0.62);
    c1.rotateY(0.12 * (seedVal % 3 - 1));
    c1.translate(cx, cy + 0.26, cz);
    woodCrateGeos.push(c1);

    if (seedVal % 2 === 0) {
      const c2 = new THREE.BoxGeometry(0.48, 0.38, 0.48);
      c2.rotateY(0.38);
      c2.translate(cx + 0.04, cy + 0.71, cz - 0.03);
      woodCrateGeos.push(c2);
    }

    const barrel = new THREE.CylinderGeometry(0.27, 0.28, 0.86, 8);
    barrel.translate(cx, cy + 0.43, cz + 0.74);
    verdigrisBarrelGeos.push(barrel);
    const rim = new THREE.CylinderGeometry(0.29, 0.29, 0.06, 8);
    rim.translate(cx, cy + 0.74, cz + 0.74);
    streetlampMetalGeos.push(rim);
  };

  // Pre-group intersections by axis corridor for O(1) clean intersection corner clipping
  const nsIntersections = new Map<number, AmeRoadIntersection[]>();
  const ewIntersections = new Map<number, AmeRoadIntersection[]>();
  for (const ix of network.intersections) {
    const nList = nsIntersections.get(ix.x) ?? [];
    nList.push(ix);
    nsIntersections.set(ix.x, nList);
    const eList = ewIntersections.get(ix.z) ?? [];
    eList.push(ix);
    ewIntersections.set(ix.z, eList);
  }

  const isInsideNSIntersection = (x: number, zMid: number, padM: number): boolean => {
    const list = nsIntersections.get(x);
    if (!list) return false;
    for (const ix of list) {
      if (Math.abs(zMid - ix.z) < ix.depthM * 0.5 + padM) return true;
    }
    return false;
  };

  const isInsideEWIntersection = (z: number, xMid: number, padM: number): boolean => {
    const list = ewIntersections.get(z);
    if (!list) return false;
    for (const ix of list) {
      if (Math.abs(xMid - ix.x) < ix.widthM * 0.5 + padM) return true;
    }
    return false;
  };

  // Helper to emit a terrain-following tiled strip along NS or EW (optionally clipped at crossing intersections)
  const pushStripNS = (
    builder: RawQuadBuilder,
    x0: number,
    x1: number,
    zStart: number,
    zEnd: number,
    yLift: number,
    u0: number,
    u1: number,
    vScaleM: number,
    curbDrop?: number,
    clipAxisX?: number,
    clipPadM = 0.85,
  ) => {
    const step = 2;
    let vAcc = 0;
    for (let z = zStart; z < zEnd; z += step) {
      const zNext = Math.min(zEnd, z + step);
      const segLen = zNext - z;
      const vNext = vAcc + segLen / vScaleM;

      if (clipAxisX !== undefined && isInsideNSIntersection(clipAxisX, (z + zNext) * 0.5, clipPadM)) {
        vAcc = vNext;
        continue;
      }

      const y00 = sampleY(x0, z) + yLift;
      const y10 = sampleY(x1, z) + yLift;
      const y01 = sampleY(x0, zNext) + yLift;
      const y11 = sampleY(x1, zNext) + yLift;

      pushTopQuad(builder, x0, z, y00, x1, zNext, y10, y01, y11, u0, vAcc, u1, vNext);

      if (curbDrop && curbDrop > 0) {
        // West vertical curb cheek (-X)
        pushVerticalFace(builder, x0, y00 - curbDrop, y00, z, x0, y01 - curbDrop, y01, zNext, -1, 0, segLen / 4, 0.25);
        // East vertical curb cheek (+X)
        pushVerticalFace(builder, x1, y11 - curbDrop, y11, zNext, x1, y10 - curbDrop, y10, z, 1, 0, segLen / 4, 0.25);
      }

      vAcc = vNext;
    }
  };

  const pushStripEW = (
    builder: RawQuadBuilder,
    z0: number,
    z1: number,
    xStart: number,
    xEnd: number,
    yLift: number,
    u0: number,
    u1: number,
    vScaleM: number,
    curbDrop?: number,
    clipAxisZ?: number,
    clipPadM = 0.85,
  ) => {
    const step = 2;
    let vAcc = 0;
    for (let x = xStart; x < xEnd; x += step) {
      const xNext = Math.min(xEnd, x + step);
      const segLen = xNext - x;
      const vNext = vAcc + segLen / vScaleM;

      if (clipAxisZ !== undefined && isInsideEWIntersection(clipAxisZ, (x + xNext) * 0.5, clipPadM)) {
        vAcc = vNext;
        continue;
      }

      const y00 = sampleY(x, z0) + yLift;
      const y10 = sampleY(xNext, z0) + yLift;
      const y01 = sampleY(x, z1) + yLift;
      const y11 = sampleY(xNext, z1) + yLift;

      // Rotate UV axes so road centerline runs along X for EW streets!
      const dy = (y10 - y00 + y11 - y01) * 0.5 / segLen;
      const invLen = 1 / Math.hypot(-dy, 1, 0);
      const nx = -dy * invLen;
      const ny = invLen;
      builder.positions.push(
        x, y00, z0,
        x, y01, z1,
        xNext, y11, z1,
        x, y00, z0,
        xNext, y11, z1,
        xNext, y10, z0,
      );
      for (let i = 0; i < 6; i++) builder.normals.push(nx, ny, 0);
      builder.uvs.push(
        u0, vAcc,
        u1, vAcc,
        u1, vNext,
        u0, vAcc,
        u1, vNext,
        u0, vNext,
      );

      if (curbDrop && curbDrop > 0) {
        // North vertical curb cheek (-Z)
        pushVerticalFace(builder, xNext, y10 - curbDrop, y10, z0, x, y00 - curbDrop, y00, z0, 0, -1, segLen / 4, 0.25);
        // South vertical curb cheek (+Z)
        pushVerticalFace(builder, x, y01 - curbDrop, y01, z1, xNext, y11 - curbDrop, y11, z1, 0, 1, segLen / 4, 0.25);
      }

      vAcc = vNext;
    }
  };

  const intersectionAsphaltBuilder = createRawQuadBuilder();

  // 1. Build all NS & EW Road Ribbons, Intersection-Clipped Storm-Drain Grate Gutters & Raised Sidewalks
  let bollardCounter = 0;
  for (const seg of network.segments) {
    const hw = seg.roadWidthM * 0.5;
    const grateW = 0.72;
    const sw = seg.sidewalkWidthM;

    if (seg.axis === 'ns') {
      const cx = seg.centerCoord;
      // Wet dark asphalt carriageway
      pushStripNS(roadBuilder, cx - hw, cx + hw, seg.startCoord, seg.endCoord, 0.11, 0, 1, 14);
      // Twin recessed forged-steel storm-drain grate channels along both curbs (cleanly clipped at intersections!)
      pushStripNS(grateBuilder, cx - hw - grateW, cx - hw + 0.05, seg.startCoord, seg.endCoord, 0.14, 0, 1, 2.2, 0, cx, 0.85);
      pushStripNS(grateBuilder, cx + hw - 0.05, cx + hw + grateW, seg.startCoord, seg.endCoord, 0.14, 0, 1, 2.2, 0, cx, 0.85);
      // Raised beveled concrete sidewalks flanking both sides (cleanly clipped at intersections!)
      pushStripNS(sidewalkBuilder, cx - hw - grateW - sw, cx - hw - grateW, seg.startCoord, seg.endCoord, 0.28, 1, 0, 4.5, 0.26, cx, 0.95);
      pushStripNS(sidewalkBuilder, cx + hw + grateW, cx + hw + grateW + sw, seg.startCoord, seg.endCoord, 0.28, 0, 1, 4.5, 0.26, cx, 0.95);

      // Steel curbside safety bollards, promenade chains & sidewalk junction boxes along main boulevards & canal promenades
      if (seg.kind === 'boulevard' || seg.kind === 'promenade') {
        for (let z = seg.startCoord + 8; z <= seg.endCoord - 8; z += 18) {
          if (isInsideNSIntersection(cx, z, 2.4)) continue;
          for (const side of [-1, 1]) {
            const bx = cx + side * (hw + grateW + 0.42);
            const by = sampleY(bx, z) + 0.28;
            const bGeo = new THREE.CylinderGeometry(0.14, 0.17, 0.92, 6);
            bGeo.translate(bx, by + 0.46, z);
            bollardGeos.push(bGeo);
            const capGeo = new THREE.CylinderGeometry(0.16, 0.14, 0.1, 6);
            capGeo.translate(bx, by + 0.94, z);
            bollardGeos.push(capGeo);
            bollardCounter++;

            // Promenade waterfront horizontal tie-bar between bollards
            const nextZ = z + 18;
            if (
              seg.kind === 'promenade' &&
              nextZ <= seg.endCoord - 8 &&
              !isInsideNSIntersection(cx, nextZ, 2.4) &&
              !isInsideNSIntersection(cx, z + 9, 8.8)
            ) {
              const barGeo = new THREE.CylinderGeometry(0.032, 0.032, 18, 5);
              barGeo.rotateX(Math.PI * 0.5);
              barGeo.translate(bx, by + 0.72, z + 9);
              bollardGeos.push(barGeo);
            }
          }
        }

        // Sidewalk electrical transformer cabinets & fire hydrants staggered organically along outer sidewalk strip
        {
          let hz = seg.startCoord + 11.5 + ((Math.abs(Math.round(cx)) * 17) % 9);
          let hStep = 0;
          while (hz <= seg.endCoord - 14) {
            hStep++;
            if (!isInsideNSIntersection(cx, hz, 4.8)) {
              const side = (hStep + Math.round(cx)) % 2 === 0 ? 1 : -1;
              const kx = cx + side * (hw + grateW + sw - 0.58);
              const ky = sampleY(kx, hz) + 0.28;
              const cab = new THREE.BoxGeometry(0.76, 1.12, 0.62);
              cab.translate(kx, ky + 0.56, hz);
              bollardGeos.push(cab);
              const hood = new THREE.BoxGeometry(0.86, 0.12, 0.74);
              hood.rotateZ(side * -0.14);
              hood.translate(kx, ky + 1.16, hz);
              bollardGeos.push(hood);

              // Fire hydrant offset asymmetrically along opposite curb
              const hydZ = hz + 4.5 + ((hStep * 13) % 7);
              if (hydZ <= seg.endCoord - 12 && !isInsideNSIntersection(cx, hydZ, 4.4)) {
                const hx = cx - side * (hw + grateW + 0.55);
                const hy = sampleY(hx, hydZ) + 0.28;
                const hPost = new THREE.CylinderGeometry(0.13, 0.16, 0.74, 8);
                hPost.translate(hx, hy + 0.37, hydZ);
                hydrantGeos.push(hPost);
                const hBonnet = new THREE.CylinderGeometry(0.08, 0.17, 0.16, 8);
                hBonnet.translate(hx, hy + 0.8, hydZ);
                hydrantGeos.push(hBonnet);
                const hNoz = new THREE.CylinderGeometry(0.06, 0.06, 0.36, 6);
                hNoz.rotateZ(Math.PI * 0.5);
                hNoz.translate(hx, hy + 0.54, hydZ);
                hydrantGeos.push(hNoz);
              }
            }
            hz += 31 + ((hStep * 29 + Math.abs(Math.round(cx * 3))) % 24);
          }
        }
      }

      // Pedestrian-scale street furniture along all walkable NS boulevards, avenues & promenades
      // Uses deterministic organic jitter & staggered intervals so sidewalks never read like a uniform grid.
      if (seg.kind === 'boulevard' || seg.kind === 'avenue' || seg.kind === 'promenade') {
        const isWarmStreet = Math.abs(cx + 64) < 2 || Math.abs(cx) < 2;
        const isHeroWalkCorridor = Math.abs(cx) <= 66;
        const streetHash = (a: number, b: number): number => {
          const v = Math.sin(a * 127.1 + b * 311.7) * 43758.5453;
          return v - Math.floor(v);
        };

        // 1) Cast-iron gooseneck streetlamps with staggered, non-mirrored spacing
        for (const side of [-1, 1]) {
          let z = seg.startCoord + (side === -1 ? 9.5 : 19.2) + streetHash(cx, side * 13) * 5.0;
          let stepIdx = 0;
          while (z <= seg.endCoord - 9.5) {
            stepIdx++;
            if (!isInsideNSIntersection(cx, z, 4.4)) {
              const lx = cx + side * (hw + grateW + 0.48);
              if (!isNearPortalOrWater(lx, z, 5.4)) {
                pushStreetLamp(lx, z, -side, 0, isWarmStreet);
              }
            }
            // Irregular organic bay spacing (20m..31m)
            z += 20.5 + streetHash(cx + stepIdx * 17, z * 0.7 + side * 5) * 10.5;
          }
        }

        // 2) Backlit Japanese drink vending machines (sometimes paired!), corrugated rain shelters & crate clusters
        if (isHeroWalkCorridor) {
          let bayIndex = 0;
          let z = seg.startCoord + 13.5 + streetHash(cx, 71) * 6.0;
          while (z <= seg.endCoord - 14.5) {
            bayIndex++;
            const h1 = streetHash(cx + bayIndex * 29, z * 0.43);
            const h2 = streetHash(cx - bayIndex * 19, z * 0.67);
            if (!isInsideNSIntersection(cx, z, 6.0)) {
              const side =
                seg.kind === 'promenade'
                  ? cx < 0
                    ? -1
                    : 1
                  : h1 > 0.47
                    ? 1
                    : -1;
              const faceRotY = side > 0 ? -Math.PI * 0.5 : Math.PI * 0.5;
              const outerX = cx + side * (hw + grateW + sw - 0.52);
              if (!isNearPortalOrWater(outerX, z, 7.2)) {
                if (h2 < 0.34) {
                  pushVendingMachine(outerX, z, faceRotY);
                  // Occasionally pair a second vending machine right next to it (authentic Japanese street corner!)
                  if (h1 > 0.72 && !isInsideNSIntersection(cx, z + 1.45, 6.0) && !isNearPortalOrWater(outerX, z + 1.45, 7.2)) {
                    pushVendingMachine(outerX, z + 1.42, faceRotY);
                  }
                } else if (h2 < 0.62 && seg.kind !== 'promenade') {
                  pushRainShelterBench(outerX - side * 0.14, z, faceRotY, isWarmStreet);
                } else {
                  pushSidewalkVignetteCluster(outerX, z, bayIndex + Math.abs(Math.round(cx)));
                }
              }
            }
            z += 16.5 + h1 * 14.0;
          }
        }
      }
    } else {
      const cz = seg.centerCoord;
      // Slightly higher Y (+0.015) on EW intersections avoids any Z-fighting with NS ribbons
      pushStripEW(roadBuilder, cz - hw, cz + hw, seg.startCoord, seg.endCoord, 0.125, 0, 1, 14);
      pushStripEW(grateBuilder, cz - hw - grateW, cz - hw + 0.05, seg.startCoord, seg.endCoord, 0.145, 0, 1, 2.2, 0, cz, 0.85);
      pushStripEW(grateBuilder, cz + hw - 0.05, cz + hw + grateW, seg.startCoord, seg.endCoord, 0.145, 0, 1, 2.2, 0, cz, 0.85);
      pushStripEW(sidewalkBuilder, cz - hw - grateW - sw, cz - hw - grateW, seg.startCoord, seg.endCoord, 0.285, 1, 0, 4.5, 0.26, cz, 0.95);
      pushStripEW(sidewalkBuilder, cz + hw + grateW, cz + hw + grateW + sw, seg.startCoord, seg.endCoord, 0.285, 0, 1, 4.5, 0.26, cz, 0.95);

      // Gooseneck streetlamps along key EW cross-boulevards & canal promenades (staggered non-uniform spacing)
      if (seg.kind === 'boulevard' || seg.kind === 'promenade') {
        let lx = seg.startCoord + 11.5 + ((Math.abs(Math.round(cz)) * 7) % 10);
        let lIdx = 0;
        while (lx <= seg.endCoord - 12) {
          lIdx++;
          if (!isInsideEWIntersection(cz, lx, 5.2)) {
            const side = (lIdx + Math.round(cz)) % 2 === 0 ? 1 : -1;
            const lz = cz + side * (hw + grateW + 0.48);
            if (!isNearPortalOrWater(lx, lz, 5.4)) {
              pushStreetLamp(lx, lz, 0, -side, lx < 0);
            }
          }
          lx += 24 + ((lIdx * 19 + Math.abs(Math.round(cz * 5))) % 15);
        }
      }
    }
  }

  // 2. Build Clean Intersection Asphalt Boxes, Zebra Crosswalks & Intersection Stop Bars
  const pushFlatRect = (
    builder: RawQuadBuilder,
    x0: number,
    z0: number,
    x1: number,
    z1: number,
    yLift: number,
  ) => {
    const y00 = sampleY(x0, z0) + yLift;
    const y10 = sampleY(x1, z0) + yLift;
    const y01 = sampleY(x0, z1) + yLift;
    const y11 = sampleY(x1, z1) + yLift;
    pushTopQuad(builder, x0, z0, y00, x1, z1, y10, y01, y11, 0, 0, 1, 1);
  };

  for (const ix of network.intersections) {
    const hw = ix.widthM * 0.5;
    const hd = ix.depthM * 0.5;
    const stripeW = 0.55;
    const stripeGap = 1.1;
    const bandLen = 2.6;

    // Clean seamless wet-asphalt intersection box so lane centerlines stop neatly before crosswalks!
    pushFlatRect(
      intersectionAsphaltBuilder,
      ix.x - hw - 0.72,
      ix.z - hd - 0.72,
      ix.x + hw + 0.72,
      ix.z + hd + 0.72,
      0.15,
    );

    // Physical 3D raised cast-iron storm-sewer manhole collar & lid in intersection corner
    const mhX = ix.x + hw * 0.42;
    const mhZ = ix.z - hd * 0.42;
    const mhY = sampleY(mhX, mhZ) + 0.155;
    const mhRim = new THREE.CylinderGeometry(0.56, 0.6, 0.04, 12);
    mhRim.translate(mhX, mhY + 0.018, mhZ);
    bollardGeos.push(mhRim);
    const mhCap = new THREE.CylinderGeometry(0.46, 0.46, 0.05, 12);
    mhCap.translate(mhX, mhY + 0.028, mhZ);
    bollardGeos.push(mhCap);

    // North & South zebra crosswalk bars across the NS roadway
    const drawZebraNS = (zCenter: number) => {
      for (let x = ix.x - hw + 0.9; x <= ix.x + hw - 1.3; x += stripeGap) {
        pushFlatRect(markingBuilder, x, zCenter - bandLen * 0.5, x + stripeW, zCenter + bandLen * 0.5, 0.175);
      }
      // Solid stop bar just before crosswalk
      const stopZ = zCenter < ix.z ? zCenter - bandLen * 0.5 - 0.9 : zCenter + bandLen * 0.5 + 0.5;
      pushFlatRect(markingBuilder, ix.x - hw + 0.6, stopZ, ix.x + hw - 0.6, stopZ + 0.42, 0.175);
    };
    if (ix.hasCrosswalkN) drawZebraNS(ix.z - hd - 2.0);
    if (ix.hasCrosswalkS) drawZebraNS(ix.z + hd + 2.0);

    // West & East zebra crosswalk bars across the EW roadway
    const drawZebraEW = (xCenter: number) => {
      for (let z = ix.z - hd + 0.9; z <= ix.z + hd - 1.3; z += stripeGap) {
        pushFlatRect(markingBuilder, xCenter - bandLen * 0.5, z, xCenter + bandLen * 0.5, z + stripeW, 0.175);
      }
      const stopX = xCenter < ix.x ? xCenter - bandLen * 0.5 - 0.9 : xCenter + bandLen * 0.5 + 0.5;
      pushFlatRect(markingBuilder, stopX, ix.z - hd + 0.6, stopX + 0.42, ix.z + hd - 0.6, 0.175);
    };
    if (ix.hasCrosswalkW) drawZebraEW(ix.x - hw - 2.0);
    if (ix.hasCrosswalkE) drawZebraEW(ix.x + hw + 2.0);

    // Sleek street-corner directional wayfinding pylon with glowing cap at walkable central intersections
    if (Math.abs(ix.x) <= 68 && ix.z >= -70 && ix.z <= 160) {
      const px = ix.x + hw + 1.35;
      const pz = ix.z - hd - 1.35;
      if (!isNearPortalOrWater(px, pz, 5.0)) {
        const py = sampleY(px, pz) + 0.28;
        const post = new THREE.CylinderGeometry(0.065, 0.085, 2.7, 6);
        post.translate(px, py + 1.35, pz);
        streetlampMetalGeos.push(post);
        // Two orthogonal directional street-name blades
        const blade1 = new THREE.BoxGeometry(0.95, 0.2, 0.06);
        blade1.translate(px + 0.36, py + 2.38, pz);
        streetlampMetalGeos.push(blade1);
        const blade2 = new THREE.BoxGeometry(0.06, 0.2, 0.95);
        blade2.translate(px, py + 2.12, pz - 0.36);
        streetlampMetalGeos.push(blade2);
        // Glowing corner beacon cap
        const cap = new THREE.CylinderGeometry(0.09, 0.09, 0.16, 6);
        cap.translate(px, py + 2.76, pz);
        (ix.x < 0 ? warmLampGlobeGeos : cyanLampGlobeGeos).push(cap);
      }
    }
  }

  // 3. Build Citadel Crown Basalt-and-Steel Plaza & Ward Courtyard Aprons + Recessed Grate Trenches
  for (const plaza of network.plazas) {
    const x0 = plaza.cx - plaza.widthM * 0.5;
    const x1 = plaza.cx + plaza.widthM * 0.5;
    const z0 = plaza.cz - plaza.depthM * 0.5;
    const z1 = plaza.cz + plaza.depthM * 0.5;
    const step = 8;
    const tileScale = 10;

    for (let z = z0; z < z1; z += step) {
      const zn = Math.min(z1, z + step);
      for (let x = x0; x < x1; x += step) {
        const xn = Math.min(x1, x + step);
        const lift = plaza.kind === 'citadel' ? 0.14 : 0.10;
        const y00 = sampleY(x, z) + lift;
        const y10 = sampleY(xn, z) + lift;
        const y01 = sampleY(x, zn) + lift;
        const y11 = sampleY(xn, zn) + lift;
        pushTopQuad(
          plazaBuilder,
          x, z, y00,
          xn, zn, y10, y01, y11,
          (x - x0) / tileScale,
          (z - z0) / tileScale,
          (xn - x0) / tileScale,
          (zn - z0) / tileScale,
        );
      }
    }

    // Frame Pain's Citadel Terrace with recessed perimeter forged-steel drainage grate trenches!
    if (plaza.kind === 'citadel') {
      pushStripNS(grateBuilder, x0 + 2, x0 + 3.4, z0 + 2, z1 - 2, 0.18, 0, 1, 2.2);
      pushStripNS(grateBuilder, x1 - 3.4, x1 - 2, z0 + 2, z1 - 2, 0.18, 0, 1, 2.2);
      pushStripEW(grateBuilder, z0 + 2, z0 + 3.4, x0 + 2, x1 - 2, 0.18, 0, 1, 2.2);
      pushStripEW(grateBuilder, z1 - 3.4, z1 - 2, x0 + 2, x1 - 2, 0.18, 0, 1, 2.2);
    }
  }

  // 4. Create Procedural PBR Materials & Assemble Merged Meshes (only 6 draw calls total!)
  const roadTex = createAmegakureRoadAsphaltTextures();
  const sidewalkTex = createAmegakureSidewalkTextures();
  const grateTex = createStormGrateTexture();
  const plazaTex = createCitadelPlazaTextures();
  disposableTexs.push(
    roadTex.map,
    roadTex.bumpMap,
    sidewalkTex.map,
    sidewalkTex.bumpMap,
    grateTex,
    plazaTex.map,
    plazaTex.bumpMap,
  );

  const roadGeo = finalizeQuadBuilder(roadBuilder);
  if (roadGeo) {
    const roadMat = new THREE.MeshStandardMaterial({
      color: 0xffffff,
      map: roadTex.map,
      bumpMap: roadTex.bumpMap,
      bumpScale: 0.08,
      roughness: 0.44,
      metalness: 0.14,
      polygonOffset: true,
      polygonOffsetFactor: -1,
      polygonOffsetUnits: -1,
    });
    disposableGeos.push(roadGeo);
    disposableMats.push(roadMat);
    wetMaterials.push({ mat: roadMat, puddleStrength: 0.92 });
    const roadMesh = new THREE.Mesh(roadGeo, roadMat);
    roadMesh.name = 'Amegakure_Road_Carriageways';
    roadMesh.receiveShadow = true;
    roadMesh.userData.isStageProp = true;
    group.add(roadMesh);
  }

  const intersectionAsphaltGeo = finalizeQuadBuilder(intersectionAsphaltBuilder);
  if (intersectionAsphaltGeo) {
    const ixMat = new THREE.MeshStandardMaterial({
      color: 0x1a2029,
      bumpMap: roadTex.bumpMap,
      bumpScale: 0.08,
      roughness: 0.38,
      metalness: 0.16,
      polygonOffset: true,
      polygonOffsetFactor: -1.4,
      polygonOffsetUnits: -1.4,
    });
    disposableGeos.push(intersectionAsphaltGeo);
    disposableMats.push(ixMat);
    wetMaterials.push({ mat: ixMat, puddleStrength: 0.92 });
    const ixMesh = new THREE.Mesh(intersectionAsphaltGeo, ixMat);
    ixMesh.name = 'Amegakure_Road_Intersections';
    ixMesh.receiveShadow = true;
    ixMesh.userData.isStageProp = true;
    group.add(ixMesh);
  }

  const sidewalkGeo = finalizeQuadBuilder(sidewalkBuilder);
  if (sidewalkGeo) {
    const sidewalkMat = new THREE.MeshStandardMaterial({
      color: 0x808c99,
      map: sidewalkTex.map,
      bumpMap: sidewalkTex.bumpMap,
      bumpScale: 0.10,
      roughness: 0.56,
      metalness: 0.1,
    });
    disposableGeos.push(sidewalkGeo);
    disposableMats.push(sidewalkMat);
    wetMaterials.push({ mat: sidewalkMat, puddleStrength: 0.68 });
    const sidewalkMesh = new THREE.Mesh(sidewalkGeo, sidewalkMat);
    sidewalkMesh.name = 'Amegakure_Raised_Sidewalks';
    sidewalkMesh.receiveShadow = true;
    sidewalkMesh.userData.isStageProp = true;
    group.add(sidewalkMesh);
  }

  const grateGeo = finalizeQuadBuilder(grateBuilder);
  if (grateGeo) {
    const grateMat = new THREE.MeshStandardMaterial({
      color: 0x768392,
      map: grateTex,
      roughness: 0.34,
      metalness: 0.72,
      polygonOffset: true,
      polygonOffsetFactor: -1.5,
      polygonOffsetUnits: -1.5,
    });
    disposableGeos.push(grateGeo);
    disposableMats.push(grateMat);
    const grateMesh = new THREE.Mesh(grateGeo, grateMat);
    grateMesh.name = 'Amegakure_Storm_Drain_Grates';
    grateMesh.receiveShadow = true;
    grateMesh.userData.isStageProp = true;
    group.add(grateMesh);
  }

  const plazaGeo = finalizeQuadBuilder(plazaBuilder);
  if (plazaGeo) {
    const plazaMat = new THREE.MeshStandardMaterial({
      color: 0x8c97a4,
      map: plazaTex.map,
      bumpMap: plazaTex.bumpMap,
      bumpScale: 0.11,
      roughness: 0.48,
      metalness: 0.18,
      polygonOffset: true,
      polygonOffsetFactor: -0.5,
      polygonOffsetUnits: -0.5,
    });
    disposableGeos.push(plazaGeo);
    disposableMats.push(plazaMat);
    wetMaterials.push({ mat: plazaMat, puddleStrength: 0.85 });
    const plazaMesh = new THREE.Mesh(plazaGeo, plazaMat);
    plazaMesh.name = 'Amegakure_Citadel_And_Ward_Plazas';
    plazaMesh.receiveShadow = true;
    plazaMesh.userData.isStageProp = true;
    group.add(plazaMesh);
  }

  const markingGeo = finalizeQuadBuilder(markingBuilder);
  if (markingGeo) {
    const markingMat = new THREE.MeshStandardMaterial({
      color: 0x5c6774,
      roughness: 0.5,
      metalness: 0.08,
      polygonOffset: true,
      polygonOffsetFactor: -2,
      polygonOffsetUnits: -2,
    });
    disposableGeos.push(markingGeo);
    disposableMats.push(markingMat);
    wetMaterials.push({ mat: markingMat, puddleStrength: 0.45 });
    const markingMesh = new THREE.Mesh(markingGeo, markingMat);
    markingMesh.name = 'Amegakure_Crosswalk_Markings';
    markingMesh.receiveShadow = true;
    markingMesh.userData.isStageProp = true;
    group.add(markingMesh);
  }

  if (bollardGeos.length > 0) {
    const mergedBollards = mergeGeometries(bollardGeos, false);
    bollardGeos.forEach((g) => g.dispose());
    if (mergedBollards) {
      const bollardMat = new THREE.MeshStandardMaterial({
        color: 0x3b4654,
        roughness: 0.42,
        metalness: 0.68,
      });
      disposableGeos.push(mergedBollards);
      disposableMats.push(bollardMat);
      const bollardMesh = new THREE.Mesh(mergedBollards, bollardMat);
      bollardMesh.name = 'Amegakure_Curb_Bollards';
      bollardMesh.receiveShadow = true;
      bollardMesh.userData.isStageProp = true;
      group.add(bollardMesh);
    }
  }

  if (hydrantGeos.length > 0) {
    const mergedHydrants = mergeGeometries(hydrantGeos, false);
    hydrantGeos.forEach((g) => g.dispose());
    if (mergedHydrants) {
      const hydrantMat = new THREE.MeshStandardMaterial({
        color: 0x6f2d34,
        roughness: 0.44,
        metalness: 0.48,
      });
      disposableGeos.push(mergedHydrants);
      disposableMats.push(hydrantMat);
      const hydrantMesh = new THREE.Mesh(mergedHydrants, hydrantMat);
      hydrantMesh.name = 'Amegakure_Street_Hydrants';
      hydrantMesh.receiveShadow = true;
      hydrantMesh.userData.isStageProp = true;
      group.add(hydrantMesh);
    }
  }

  // 5. Merged Pedestrian-Scale Streetlamps, Rain Shelters, Vending Machines & Micro-Vignettes
  if (streetlampMetalGeos.length > 0) {
    const mergedMetal = mergeGeometries(streetlampMetalGeos, false);
    streetlampMetalGeos.forEach((g) => g.dispose());
    if (mergedMetal) {
      const lampMetalMat = new THREE.MeshStandardMaterial({
        color: 0x262e39,
        roughness: 0.42,
        metalness: 0.68,
      });
      disposableGeos.push(mergedMetal);
      disposableMats.push(lampMetalMat);
      const metalMesh = new THREE.Mesh(mergedMetal, lampMetalMat);
      metalMesh.name = 'Amegakure_Street_Furniture_Steel';
      metalMesh.receiveShadow = true;
      metalMesh.userData.isStageProp = true;
      group.add(metalMesh);
    }
  }

  if (warmLampGlobeGeos.length > 0) {
    const mergedWarm = mergeGeometries(warmLampGlobeGeos, false);
    warmLampGlobeGeos.forEach((g) => g.dispose());
    if (mergedWarm) {
      const warmMat = new THREE.MeshStandardMaterial({
        color: 0xffd296,
        emissive: 0xff9b3d,
        emissiveIntensity: 1.85,
        roughness: 0.22,
        metalness: 0.05,
      });
      disposableGeos.push(mergedWarm);
      disposableMats.push(warmMat);
      emissiveMaterials.push({ mat: warmMat, baseIntensity: 1.85 });
      const warmMesh = new THREE.Mesh(mergedWarm, warmMat);
      warmMesh.name = 'Amegakure_Streetlamps_Warm_Globes';
      warmMesh.userData.isStageProp = true;
      group.add(warmMesh);
    }
  }

  if (cyanLampGlobeGeos.length > 0) {
    const mergedCyan = mergeGeometries(cyanLampGlobeGeos, false);
    cyanLampGlobeGeos.forEach((g) => g.dispose());
    if (mergedCyan) {
      const cyanMat = new THREE.MeshStandardMaterial({
        color: 0xbaf2ff,
        emissive: 0x45d6f5,
        emissiveIntensity: 1.65,
        roughness: 0.22,
        metalness: 0.05,
      });
      disposableGeos.push(mergedCyan);
      disposableMats.push(cyanMat);
      emissiveMaterials.push({ mat: cyanMat, baseIntensity: 1.65 });
      const cyanMesh = new THREE.Mesh(mergedCyan, cyanMat);
      cyanMesh.name = 'Amegakure_Streetlamps_Cyan_Globes';
      cyanMesh.userData.isStageProp = true;
      group.add(cyanMesh);
    }
  }

  if (vendingFaceGeos.length > 0) {
    const mergedVending = mergeGeometries(vendingFaceGeos, false);
    vendingFaceGeos.forEach((g) => g.dispose());
    if (mergedVending) {
      const vendTex = createVendingMachineFaceTexture();
      disposableTexs.push(vendTex);
      const vendMat = new THREE.MeshStandardMaterial({
        map: vendTex,
        emissiveMap: vendTex,
        emissive: 0xdff5ff,
        emissiveIntensity: 0.92,
        roughness: 0.28,
        metalness: 0.12,
      });
      disposableGeos.push(mergedVending);
      disposableMats.push(vendMat);
      emissiveMaterials.push({ mat: vendMat, baseIntensity: 0.92 });
      const vendMesh = new THREE.Mesh(mergedVending, vendMat);
      vendMesh.name = 'Amegakure_Vending_Machine_Displays';
      vendMesh.userData.isStageProp = true;
      group.add(vendMesh);
    }
  }

  if (woodCrateGeos.length > 0) {
    const mergedWood = mergeGeometries(woodCrateGeos, false);
    woodCrateGeos.forEach((g) => g.dispose());
    if (mergedWood) {
      const woodTex = createWeatheredStreetWoodTexture();
      disposableTexs.push(woodTex);
      const woodMat = new THREE.MeshStandardMaterial({
        map: woodTex,
        color: 0x9e8b7b,
        roughness: 0.78,
        metalness: 0.06,
      });
      disposableGeos.push(mergedWood);
      disposableMats.push(woodMat);
      const woodMesh = new THREE.Mesh(mergedWood, woodMat);
      woodMesh.name = 'Amegakure_Street_Benches_And_Crates';
      woodMesh.receiveShadow = true;
      woodMesh.userData.isStageProp = true;
      group.add(woodMesh);
    }
  }

  if (verdigrisBarrelGeos.length > 0) {
    const mergedBarrels = mergeGeometries(verdigrisBarrelGeos, false);
    verdigrisBarrelGeos.forEach((g) => g.dispose());
    if (mergedBarrels) {
      const barrelMat = new THREE.MeshStandardMaterial({
        color: 0x4b6b68,
        roughness: 0.48,
        metalness: 0.44,
      });
      disposableGeos.push(mergedBarrels);
      disposableMats.push(barrelMat);
      const barrelMesh = new THREE.Mesh(mergedBarrels, barrelMat);
      barrelMesh.name = 'Amegakure_Rainwater_Barrels';
      barrelMesh.receiveShadow = true;
      barrelMesh.userData.isStageProp = true;
      group.add(barrelMesh);
    }
  }

  // Wet pavement light-pool reflection discs (AdditiveBlending, depthWrite: false, zero PointLight cost!)
  if (warmPoolGeos.length > 0 || cyanPoolGeos.length > 0) {
    const poolTex = createWetLightPoolTexture();
    disposableTexs.push(poolTex);

    if (warmPoolGeos.length > 0) {
      const mergedWarmPools = mergeGeometries(warmPoolGeos, false);
      warmPoolGeos.forEach((g) => g.dispose());
      if (mergedWarmPools) {
        const warmPoolMat = new THREE.MeshBasicMaterial({
          map: poolTex,
          color: 0xffa042,
          transparent: true,
          opacity: 0.24,
          blending: THREE.AdditiveBlending,
          depthWrite: false,
          polygonOffset: true,
          polygonOffsetFactor: -3,
          polygonOffsetUnits: -3,
        });
        disposableGeos.push(mergedWarmPools);
        disposableMats.push(warmPoolMat);
        const warmPoolMesh = new THREE.Mesh(mergedWarmPools, warmPoolMat);
        warmPoolMesh.name = 'Amegakure_Warm_Pavement_LightPools';
        warmPoolMesh.userData.isStageProp = true;
        group.add(warmPoolMesh);
      }
    }

    if (cyanPoolGeos.length > 0) {
      const mergedCyanPools = mergeGeometries(cyanPoolGeos, false);
      cyanPoolGeos.forEach((g) => g.dispose());
      if (mergedCyanPools) {
        const cyanPoolMat = new THREE.MeshBasicMaterial({
          map: poolTex,
          color: 0x4cd8f7,
          transparent: true,
          opacity: 0.20,
          blending: THREE.AdditiveBlending,
          depthWrite: false,
          polygonOffset: true,
          polygonOffsetFactor: -3,
          polygonOffsetUnits: -3,
        });
        disposableGeos.push(mergedCyanPools);
        disposableMats.push(cyanPoolMat);
        const cyanPoolMesh = new THREE.Mesh(mergedCyanPools, cyanPoolMat);
        cyanPoolMesh.name = 'Amegakure_Cyan_Pavement_LightPools';
        cyanPoolMesh.userData.isStageProp = true;
        group.add(cyanPoolMesh);
      }
    }
  }

  return {
    group,
    materials: disposableMats,
    wetMaterials,
    emissiveMaterials,
    stats: {
      segmentCount: network.segments.length,
      intersectionCount: network.intersections.length,
      plazaCount: network.plazas.length,
      manholeCount: bollardCounter,
    },
    dispose: () => {
      disposableGeos.forEach((g) => g.dispose());
      disposableMats.forEach((m) => m.dispose());
      disposableTexs.forEach((t) => t.dispose());
    },
  };
}
