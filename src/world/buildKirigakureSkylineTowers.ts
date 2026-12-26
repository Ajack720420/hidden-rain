import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { KiriMaterialPalette } from '../naruto/kiriMaterials';
import { createMossRooftopCrown } from '../naruto/kiriGeometryHelpers';
import { OpenWorldTerrain, sampleTerrainHeight, WorldPlacedAsset } from './openWorldModel';
import {
  distanceToCanonRoadM,
  harborShorelineZ,
  isInsideAcademyCampus,
  KIRI_ORTHOGONAL_CANALS,
} from './hiddenMistWorld';

export type SkylineCylTowerCapStyle = 'cobaltDome' | 'plumDome' | 'blueCollarMoss';
export type SkylineCylTowerTone = 'taupe' | 'warmGrey' | 'pale';

/**
 * 6 genuinely distinct Kirigakure anime architectural tower silhouettes (not just roof color swaps!):
 * - steppedZiggurat: Wide terraced lower drum stepping sharply inward to a slimmer upper shaft + sky terrace + spire
 * - flaredBellKeep: Tapered keep climbed by 6 exterior battered stone buttresses + flared corbel observation gallery + double-eave dome
 * - twinJoinedTower: Primary tall banded tower fused with an asymmetric side stair-turret & elevated enclosed skybridge
 * - balconyCatwalkSpire: Banded cylinder wrapped by 2 cantilevered steel/timber catwalk balconies + recessed upper lantern gallery
 * - octagonalBastion: Crisp 8-sided faceted Kirigakure watch-bastion with corner stone pilasters, mid-parapet & faceted pagoda dome
 * - terracedMossCitadel: Asymmetric stepped tower with cantilevered window bay boxes, cedar water tank & tiered roof-garden crown
 */
export type SkylineTowerSilhouette =
  | 'steppedZiggurat'
  | 'flaredBellKeep'
  | 'twinJoinedTower'
  | 'balconyCatwalkSpire'
  | 'octagonalBastion'
  | 'terracedMossCitadel';

export const SKYLINE_TOWER_SILHOUETTES: readonly SkylineTowerSilhouette[] = [
  'steppedZiggurat',
  'flaredBellKeep',
  'twinJoinedTower',
  'balconyCatwalkSpire',
  'octagonalBastion',
  'terracedMossCitadel',
] as const;

export interface KirigakureSkylineTowerSpec {
  id: string;
  x: number;
  z: number;
  baseY: number;
  radius: number;
  height: number;
  silhouette: SkylineTowerSilhouette;
  capStyle: SkylineCylTowerCapStyle;
  tone: SkylineCylTowerTone;
  rotY: number;
  windowRows: number;
  seed: number;
  district: string;
}

export interface KirigakureSkylineTowersData {
  towers: KirigakureSkylineTowerSpec[];
  cobaltCount: number;
  plumCount: number;
  blueMossCount: number;
  silhouetteCounts: Record<SkylineTowerSilhouette, number>;
}

function createSeededRng(seed: number): () => number {
  let s = seed >>> 0;
  return () => {
    s = (Math.imul(1664525, s) + 1013904223) >>> 0;
    return s / 0x100000000;
  };
}

function isClearOfCanalsAndRoads(x: number, z: number, radius: number): boolean {
  // Grand Central Canal (x = 0)
  if (z > -110 && z < 268 && Math.abs(x - KIRI_ORTHOGONAL_CANALS.grandX) < radius + 16.5) {
    return false;
  }
  // North & South Cross Canals
  if (Math.abs(x) < 292) {
    if (Math.abs(z - KIRI_ORTHOGONAL_CANALS.northCrossZ) < radius + 14.5) return false;
    if (Math.abs(z - KIRI_ORTHOGONAL_CANALS.southCrossZ) < radius + 14.5) return false;
  }
  // Mountain Feeder Streams (x = ±86)
  if (z < KIRI_ORTHOGONAL_CANALS.northCrossZ + 10 && z > -232) {
    if (Math.abs(x - KIRI_ORTHOGONAL_CANALS.westFeederX) < radius + 10.5) return false;
    if (Math.abs(x - KIRI_ORTHOGONAL_CANALS.eastFeederX) < radius + 10.5) return false;
  }
  // Canon radial ring boulevards, radial spokes & harbor streets
  if (distanceToCanonRoadM(x, z) < radius + 6.2) {
    return false;
  }
  // Keep 1:1 Mizukage Citadel Sanctuary & Grand Esplanade completely unobstructed
  if (z < -148 && Math.abs(x) < 66) return false;
  if (z >= -148 && z < -82 && Math.abs(x) < 28) return false;
  // Keep the spacious Kirigakure Ninja Academy Campus + outer breathing buffer completely unobstructed!
  if (isInsideAcademyCampus(x, z, radius + 16)) return false;
  // Keep Harbor Bay water & southern promenade clear
  if (z > harborShorelineZ(x) - (radius + 9.0)) return false;
  // Keep cleanly inside the Perimeter Fortress Wall
  if (Math.abs(x) > 266 || z < -220) return false;
  return true;
}

/**
 * Computes a collision-free, terrain-grounded distribution of Kirigakure skyline towers across
 * every ward of the village featuring 6 genuinely distinct architectural silhouettes paired with
 * cobalt-blue dome, deep-purple/plum dome, and blue-collar moss crowns.
 */
export function buildKirigakureSkylineTowersData(
  terrain: OpenWorldTerrain,
  worldAssets: WorldPlacedAsset[],
): KirigakureSkylineTowersData {
  const rng = createSeededRng(918273);

  // Format: [x, z, radius, height, silhouette, preferredCapStyle, tone, district]
  const rawCandidates: Array<
    [
      number,
      number,
      number,
      number,
      SkylineTowerSilhouette,
      SkylineCylTowerCapStyle,
      SkylineCylTowerTone,
      string,
    ]
  > = [
    // Inner Civic & Grand Canal Flanking Skyline Pairs (immediately visible in Vista & Grand Canal!)
    [-46, -54, 4.7, 38.0, 'steppedZiggurat', 'cobaltDome', 'taupe', 'mist-canal'],
    [48, -50, 3.8, 27.0, 'octagonalBastion', 'plumDome', 'warmGrey', 'mist-canal'],
    [-54, 24, 5.1, 42.5, 'twinJoinedTower', 'plumDome', 'taupe', 'mist-canal'],
    [52, 32, 4.5, 35.0, 'flaredBellKeep', 'cobaltDome', 'taupe', 'mist-canal'],
    [-78, 86, 3.6, 25.0, 'balconyCatwalkSpire', 'cobaltDome', 'warmGrey', 'mist-canal'],
    [50, 82, 4.8, 39.0, 'steppedZiggurat', 'plumDome', 'taupe', 'mist-canal'],
    [-56, 152, 4.2, 29.5, 'terracedMossCitadel', 'blueCollarMoss', 'taupe', 'mist-harbor'],
    [56, 156, 4.4, 34.0, 'flaredBellKeep', 'cobaltDome', 'pale', 'mist-harbor'],

    // West Bazaar Quarter & Inner Western Residential Wards
    [-98, -42, 4.9, 40.0, 'twinJoinedTower', 'cobaltDome', 'taupe', 'mist-market'],
    [-156, -52, 3.7, 25.5, 'octagonalBastion', 'plumDome', 'warmGrey', 'mist-market'],
    [-168, -108, 5.2, 44.0, 'steppedZiggurat', 'cobaltDome', 'taupe', 'mist-market'],
    [-116, -128, 3.8, 28.5, 'balconyCatwalkSpire', 'plumDome', 'pale', 'mist-market'],
    [-218, -64, 4.8, 40.5, 'flaredBellKeep', 'plumDome', 'taupe', 'mist-market'],
    [-232, -124, 4.2, 33.5, 'terracedMossCitadel', 'cobaltDome', 'warmGrey', 'mist-market'],
    [-108, 28, 4.3, 32.0, 'octagonalBastion', 'plumDome', 'taupe', 'mist-residential'],
    [-162, 44, 5.3, 45.0, 'twinJoinedTower', 'cobaltDome', 'taupe', 'mist-residential'],
    [-216, 28, 3.9, 27.5, 'terracedMossCitadel', 'blueCollarMoss', 'warmGrey', 'mist-residential'],
    [-248, 68, 5.0, 42.0, 'steppedZiggurat', 'cobaltDome', 'taupe', 'mist-residential'],
    [-132, 82, 3.5, 22.5, 'balconyCatwalkSpire', 'plumDome', 'pale', 'mist-residential'],
    [-192, 88, 4.7, 37.0, 'flaredBellKeep', 'cobaltDome', 'taupe', 'mist-residential'],
    [-112, 156, 4.2, 31.5, 'balconyCatwalkSpire', 'cobaltDome', 'taupe', 'mist-residential'],
    [-176, 154, 5.0, 41.5, 'steppedZiggurat', 'plumDome', 'warmGrey', 'mist-residential'],
    [-236, 158, 3.9, 28.5, 'octagonalBastion', 'cobaltDome', 'taupe', 'mist-residential'],
    [-144, 208, 3.6, 23.0, 'terracedMossCitadel', 'plumDome', 'taupe', 'mist-harbor'],
    [-216, 210, 4.4, 33.5, 'flaredBellKeep', 'cobaltDome', 'warmGrey', 'mist-harbor'],

    // East Shinobi Academy Backdrop & Inner Eastern Residential Wards (framing the spacious Academy Campus!)
    [68, -42, 4.8, 38.5, 'flaredBellKeep', 'plumDome', 'taupe', 'mist-academy'],
    [206, -42, 3.7, 26.0, 'balconyCatwalkSpire', 'cobaltDome', 'warmGrey', 'mist-academy'],
    [208, -134, 5.3, 44.5, 'twinJoinedTower', 'plumDome', 'taupe', 'mist-academy'],
    [118, -146, 3.9, 29.0, 'octagonalBastion', 'cobaltDome', 'pale', 'mist-academy'],
    [224, -62, 4.9, 41.0, 'steppedZiggurat', 'cobaltDome', 'taupe', 'mist-academy'],
    [234, -126, 4.1, 32.5, 'terracedMossCitadel', 'plumDome', 'warmGrey', 'mist-academy'],
    [110, 32, 4.4, 34.0, 'balconyCatwalkSpire', 'cobaltDome', 'taupe', 'mist-residential'],
    [166, 48, 5.2, 44.0, 'steppedZiggurat', 'plumDome', 'taupe', 'mist-residential'],
    [220, 30, 3.8, 27.0, 'terracedMossCitadel', 'blueCollarMoss', 'warmGrey', 'mist-residential'],
    [250, 72, 5.0, 43.0, 'twinJoinedTower', 'plumDome', 'taupe', 'mist-residential'],
    [134, 84, 3.5, 22.0, 'octagonalBastion', 'cobaltDome', 'pale', 'mist-residential'],
    [194, 88, 4.6, 36.5, 'flaredBellKeep', 'plumDome', 'taupe', 'mist-residential'],
    [114, 158, 4.1, 30.5, 'octagonalBastion', 'plumDome', 'taupe', 'mist-residential'],
    [178, 156, 5.0, 40.5, 'twinJoinedTower', 'cobaltDome', 'warmGrey', 'mist-residential'],
    [238, 160, 3.9, 28.0, 'balconyCatwalkSpire', 'plumDome', 'taupe', 'mist-residential'],
    [146, 208, 3.6, 23.5, 'flaredBellKeep', 'cobaltDome', 'taupe', 'mist-harbor'],
    [216, 210, 4.5, 34.5, 'terracedMossCitadel', 'plumDome', 'warmGrey', 'mist-harbor'],

    // NW Hōzuki & NE Yuki Highland Clan Ridge Skyline Spires
    [-132, -196, 5.0, 42.5, 'twinJoinedTower', 'cobaltDome', 'taupe', 'mist-academy'],
    [-232, -182, 4.3, 35.0, 'octagonalBastion', 'plumDome', 'warmGrey', 'mist-academy'],
    [128, -198, 5.1, 43.5, 'steppedZiggurat', 'plumDome', 'taupe', 'mist-academy'],
    [228, -184, 4.4, 35.5, 'flaredBellKeep', 'cobaltDome', 'warmGrey', 'mist-academy'],

    // Additional Outer Rim & Harbor District Landmarks for rich 6-silhouette skyline density
    [-82, -112, 4.1, 31.0, 'balconyCatwalkSpire', 'cobaltDome', 'taupe', 'mist-market'],
    [84, -108, 4.2, 32.0, 'terracedMossCitadel', 'plumDome', 'warmGrey', 'mist-academy'],
    [-76, 198, 4.0, 29.0, 'octagonalBastion', 'cobaltDome', 'pale', 'mist-harbor'],
    [78, 198, 4.1, 30.0, 'steppedZiggurat', 'plumDome', 'taupe', 'mist-harbor'],
    [-254, -8, 4.5, 36.5, 'twinJoinedTower', 'plumDome', 'warmGrey', 'mist-residential'],
    [254, -6, 4.5, 37.0, 'flaredBellKeep', 'cobaltDome', 'taupe', 'mist-residential'],
  ];

  // Spiral search offsets to nudge a candidate cleanly onto an open lot pad
  const searchOffsets: Array<[number, number]> = [[0, 0]];
  for (const dist of [7, 13, 19, 25, 32]) {
    for (let a = 0; a < 10; a++) {
      const ang = (a / 10) * Math.PI * 2;
      searchOffsets.push([Math.cos(ang) * dist, Math.sin(ang) * dist]);
    }
  }

  const assetPads = worldAssets
    .filter(
      (a) =>
        a.pieceId !== 'kiriDenseMistBank' &&
        a.pieceId !== 'kiriMossStoneLanterns' &&
        a.pieceId !== 'kiriMistShrineBrazier' &&
        a.pieceId !== 'kiriCanalReedDockProps',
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
              : 5.8 * (a.scale ?? 1),
    }));

  const towers: KirigakureSkylineTowerSpec[] = [];
  let cobaltCount = 0;
  let plumCount = 0;
  let blueMossCount = 0;
  const silhouetteCounts: Record<SkylineTowerSilhouette, number> = {
    steppedZiggurat: 0,
    flaredBellKeep: 0,
    twinJoinedTower: 0,
    balconyCatwalkSpire: 0,
    octagonalBastion: 0,
    terracedMossCitadel: 0,
  };

  for (let i = 0; i < rawCandidates.length; i++) {
    const [cx, cz, baseRadius, baseHeight, silhouette, capStyle, tone, district] = rawCandidates[i];
    const radius = Number((baseRadius * (0.94 + rng() * 0.12)).toFixed(2));
    const height = Number((baseHeight * (0.92 + rng() * 0.16)).toFixed(2));
    const clearanceRadius = silhouette === 'twinJoinedTower' ? radius * 1.24 : radius * 1.04;

    let chosenX: number | null = null;
    let chosenZ: number | null = null;
    let chosenY = 3.2;

    for (const [ox, oz] of searchOffsets) {
      const tx = cx + ox;
      const tz = cz + oz;
      if (!isClearOfCanalsAndRoads(tx, tz, clearanceRadius)) continue;

      const h = sampleTerrainHeight(terrain, tx, tz);
      if (h < 1.2 || h > 16.5) continue;

      const s1 = sampleTerrainHeight(terrain, tx + radius, tz);
      const s2 = sampleTerrainHeight(terrain, tx - radius, tz);
      const s3 = sampleTerrainHeight(terrain, tx, tz + radius);
      const s4 = sampleTerrainHeight(terrain, tx, tz - radius);
      if (Math.max(s1, s2, s3, s4) - Math.min(s1, s2, s3, s4) > 4.2) continue;

      let overlaps = false;
      for (const ap of assetPads) {
        if (Math.hypot(tx - ap.x, tz - ap.z) < clearanceRadius + ap.r + 1.8) {
          overlaps = true;
          break;
        }
      }
      if (overlaps) continue;

      for (const existing of towers) {
        if (Math.hypot(tx - existing.x, tz - existing.z) < clearanceRadius + existing.radius + 14.0) {
          overlaps = true;
          break;
        }
      }
      if (overlaps) continue;

      chosenX = Number(tx.toFixed(2));
      chosenZ = Number(tz.toFixed(2));
      chosenY = Number(h.toFixed(2));
      break;
    }

    if (chosenX === null || chosenZ === null) continue;

    if (capStyle === 'cobaltDome') cobaltCount += 1;
    else if (capStyle === 'plumDome') plumCount += 1;
    else blueMossCount += 1;
    silhouetteCounts[silhouette] += 1;

    // Face asymmetric features roughly inward toward the Grand Canal / village center
    const rotY = Number((Math.atan2(-chosenX, 40 - chosenZ) + (rng() - 0.5) * 0.45).toFixed(3));

    towers.push({
      id: `skyline-cyl-${String(towers.length + 1).padStart(2, '0')}`,
      x: chosenX,
      z: chosenZ,
      baseY: chosenY,
      radius,
      height,
      silhouette,
      capStyle,
      tone,
      rotY,
      windowRows: Math.max(9, Math.min(16, Math.round(height / 2.6))),
      seed: 400 + i * 17,
      district,
    });
  }

  return {
    towers,
    cobaltCount,
    plumCount,
    blueMossCount,
    silhouetteCounts,
  };
}

// ============================================================================
// Batched 6-Silhouette Kirigakure Skyline Tower Renderer (~10 GPU Draw Calls)
// ============================================================================

function createCanvas2D(w: number, h: number): HTMLCanvasElement | null {
  if (typeof document === 'undefined') return null;
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  return c;
}

function createKageStyleTowerTexture(
  tone: SkylineCylTowerTone,
  maxAniso: number,
): { color: THREE.Texture; bump: THREE.Texture } {
  const w = 512;
  const h = 512;
  const col = createCanvas2D(w, h);
  const bmp = createCanvas2D(w, h);
  if (!col || !bmp) {
    const fb = new THREE.DataTexture(new Uint8Array([174, 162, 152, 255]), 1, 1);
    fb.colorSpace = THREE.SRGBColorSpace;
    fb.needsUpdate = true;
    const bf = new THREE.DataTexture(new Uint8Array([128, 128, 128, 255]), 1, 1);
    bf.needsUpdate = true;
    return { color: fb, bump: bf };
  }

  const ctx = col.getContext('2d')!;
  const btx = bmp.getContext('2d')!;

  const pal =
    tone === 'pale'
      ? { top: [212, 212, 208], mid: [194, 194, 190], bot: [168, 170, 168] }
      : tone === 'warmGrey'
        ? { top: [188, 178, 170], mid: [168, 158, 150], bot: [142, 134, 128] }
        : { top: [180, 164, 154], mid: [160, 146, 138], bot: [134, 122, 116] };

  ctx.fillStyle = `rgb(${pal.mid.join(',')})`;
  ctx.fillRect(0, 0, w, h);
  btx.fillStyle = '#888888';
  btx.fillRect(0, 0, w, h);

  const rows = 14;
  const cols = 12;
  const rowH = h / rows;
  const colW = w / cols;

  for (let r = 0; r < rows; r++) {
    const y = r * rowH;
    const shift = ((r * 19) % 11) - 5;
    const g = ctx.createLinearGradient(0, y, 0, y + rowH);
    g.addColorStop(0, `rgb(${pal.top[0] + shift}, ${pal.top[1] + shift}, ${pal.top[2] + shift})`);
    g.addColorStop(0.55, `rgb(${pal.mid[0] + shift}, ${pal.mid[1] + shift}, ${pal.mid[2] + shift})`);
    g.addColorStop(1, `rgb(${pal.bot[0] + shift}, ${pal.bot[1] + shift}, ${pal.bot[2] + shift})`);
    ctx.fillStyle = g;
    ctx.fillRect(0, y, w, rowH);

    // Crisp recessed horizontal course bands
    ctx.fillStyle = 'rgba(34, 32, 36, 0.56)';
    ctx.fillRect(0, y, w, Math.max(2, rowH * 0.085));
    ctx.fillStyle = 'rgba(238, 236, 230, 0.28)';
    ctx.fillRect(0, y + Math.max(2, rowH * 0.085), w, Math.max(1.5, rowH * 0.04));

    btx.fillStyle = '#242424';
    btx.fillRect(0, y, w, Math.max(2, rowH * 0.09));
    btx.fillStyle = '#c8c8c8';
    btx.fillRect(0, y + Math.max(2, rowH * 0.09), w, Math.max(1.5, rowH * 0.05));

    if (r === 0 || r === rows - 1) continue;

    // Horizontal recessed slit windows
    const winH = rowH * 0.3;
    const winY = y + rowH * 0.38;
    const winW = colW * 0.54;
    for (let c = 0; c < cols; c++) {
      const winX = c * colW + (colW - winW) * 0.5;
      ctx.fillStyle = '#181c22';
      ctx.fillRect(winX, winY, winW, winH);
      const isLit = (r * 7 + c * 11) % 15 === 0;
      const wg = ctx.createLinearGradient(winX, winY, winX, winY + winH);
      if (isLit) {
        wg.addColorStop(0, '#78623e');
        wg.addColorStop(1, '#c4a162');
      } else {
        wg.addColorStop(0, '#10151c');
        wg.addColorStop(1, '#263440');
      }
      ctx.fillStyle = wg;
      ctx.fillRect(winX + 1.5, winY + 1.5, Math.max(2, winW - 3), Math.max(2, winH - 3));

      ctx.fillStyle = 'rgba(232, 228, 222, 0.36)';
      ctx.fillRect(winX - 1, winY + winH, winW + 2, Math.max(1.5, rowH * 0.05));

      btx.fillStyle = '#181818';
      btx.fillRect(winX, winY, winW, winH);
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

function bakeNormalized(src: THREE.BufferGeometry, mat4: THREE.Matrix4): THREE.BufferGeometry {
  const g = src.index ? src.toNonIndexed() : src.clone();
  g.applyMatrix4(mat4);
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

export interface KirigakureSkylineTowersMeshes {
  group: THREE.Group;
  materials: THREE.Material[];
  emissiveMaterials: THREE.MeshStandardMaterial[];
  dispose: () => void;
}

type Bucket =
  | 'taupe'
  | 'warmGrey'
  | 'pale'
  | 'cobalt'
  | 'plum'
  | 'plinth'
  | 'rim'
  | 'steel'
  | 'timber'
  | 'lanternGlow';

/**
 * Builds all Kirigakure skyline towers across 6 distinct architectural silhouettes (stepped ziggurat,
 * flared buttress bell-keep, twin joined skybridge tower, cantilevered balcony catwalk spire,
 * faceted octagonal watch-bastion, and terraced moss citadel) batched into ~10 GPU draw calls!
 */
export function buildKirigakureSkylineTowersMeshes(
  terrain: OpenWorldTerrain,
  worldAssets: WorldPlacedAsset[],
  palette: KiriMaterialPalette,
  maxAniso = 8,
): KirigakureSkylineTowersMeshes {
  const data = buildKirigakureSkylineTowersData(terrain, worldAssets);
  const group = new THREE.Group();
  group.name = 'Kirigakure_KageStyle_Skyline_Towers';

  const textures: THREE.Texture[] = [];
  const taupeTex = createKageStyleTowerTexture('taupe', maxAniso);
  const warmGreyTex = createKageStyleTowerTexture('warmGrey', maxAniso);
  const paleTex = createKageStyleTowerTexture('pale', maxAniso);
  textures.push(
    taupeTex.color,
    taupeTex.bump,
    warmGreyTex.color,
    warmGreyTex.bump,
    paleTex.color,
    paleTex.bump,
  );

  const makeShaftMat = (t: { color: THREE.Texture; bump: THREE.Texture }) =>
    new THREE.MeshStandardMaterial({
      color: 0xf4eee8,
      map: t.color,
      bumpMap: t.bump,
      bumpScale: 0.07,
      roughness: 0.84,
      metalness: 0.06,
    });

  const shaftTaupeMat = makeShaftMat(taupeTex);
  const shaftWarmGreyMat = makeShaftMat(warmGreyTex);
  const shaftPaleMat = makeShaftMat(paleTex);

  const cobaltDomeMat = new THREE.MeshStandardMaterial({
    color: 0x6f96c8,
    map: palette.textures.indigoRoofColor,
    bumpMap: palette.textures.roofRibBump,
    bumpScale: 0.085,
    roughness: 0.4,
    metalness: 0.24,
  });

  const plumDomeMat = new THREE.MeshStandardMaterial({
    color: 0x9b7096,
    map: palette.textures.plumRoofColor,
    bumpMap: palette.textures.roofRibBump,
    bumpScale: 0.085,
    roughness: 0.42,
    metalness: 0.22,
  });

  const plinthMat = new THREE.MeshStandardMaterial({
    color: 0x4b575f,
    map: palette.textures.karstRockColor,
    bumpMap: palette.textures.karstRockBump,
    bumpScale: 0.1,
    roughness: 0.9,
    metalness: 0.05,
  });

  const rimMat = new THREE.MeshStandardMaterial({
    color: 0xdce0e4,
    roughness: 0.72,
    metalness: 0.08,
  });

  const steelMat = new THREE.MeshStandardMaterial({
    color: 0x2d3a44,
    roughness: 0.44,
    metalness: 0.58,
  });

  const timberMat = new THREE.MeshStandardMaterial({
    color: 0x6d5440,
    map: palette.textures.woodPlankColor,
    roughness: 0.82,
    metalness: 0.04,
  });

  const lanternGlowMat = new THREE.MeshStandardMaterial({
    color: 0xe6d4b5,
    emissive: new THREE.Color(0xf0a64b),
    emissiveIntensity: 0.48,
    roughness: 0.36,
    metalness: 0.04,
  });

  const materials: THREE.Material[] = [
    shaftTaupeMat,
    shaftWarmGreyMat,
    shaftPaleMat,
    cobaltDomeMat,
    plumDomeMat,
    plinthMat,
    rimMat,
    steelMat,
    timberMat,
    lanternGlowMat,
  ];
  const emissiveMaterials: THREE.MeshStandardMaterial[] = [lanternGlowMat];

  const buckets: Record<Bucket, THREE.BufferGeometry[]> = {
    taupe: [],
    warmGrey: [],
    pale: [],
    cobalt: [],
    plum: [],
    plinth: [],
    rim: [],
    steel: [],
    timber: [],
    lanternGlow: [],
  };

  const mossGroup = new THREE.Group();
  mossGroup.name = 'Skyline_BlueCollar_Moss_Crowns';

  const rootMat = new THREE.Matrix4();
  const localMat = new THREE.Matrix4();
  const finalMat = new THREE.Matrix4();
  const qRot = new THREE.Quaternion();
  const vPos = new THREE.Vector3();
  const vScale = new THREE.Vector3(1, 1, 1);
  const eul = new THREE.Euler();

  const pushLocal = (
    bucket: Bucket,
    geo: THREE.BufferGeometry,
    lx: number,
    ly: number,
    lz: number,
    rx = 0,
    ry = 0,
    rz = 0,
  ) => {
    eul.set(rx, ry, rz);
    qRot.setFromEuler(eul);
    vPos.set(lx, ly, lz);
    localMat.compose(vPos, qRot, vScale);
    finalMat.multiplyMatrices(rootMat, localMat);
    buckets[bucket].push(bakeNormalized(geo, finalMat));
    geo.dispose();
  };

  const addRibbedDome = (
    capBucket: 'cobalt' | 'plum',
    lx: number,
    topLocalY: number,
    lz: number,
    r: number,
    segs: number,
    tallness = 1.24,
    withSpire = true,
  ) => {
    const capH = r * tallness;
    const domePts = [
      new THREE.Vector2(0.05, 0),
      new THREE.Vector2(r * 1.14, 0),
      new THREE.Vector2(r * 1.17, capH * 0.14),
      new THREE.Vector2(r * 1.05, capH * 0.44),
      new THREE.Vector2(r * 0.84, capH * 0.78),
      new THREE.Vector2(r * 0.56, capH * 0.96),
      new THREE.Vector2(0.05, capH),
    ];
    const domeGeo = new THREE.LatheGeometry(domePts, segs);
    domeGeo.computeVertexNormals();
    pushLocal(capBucket, domeGeo, lx, topLocalY, lz);

    // Dark-steel overhanging eave collar ring
    const eaveGeo = new THREE.TorusGeometry(r * 1.14, 0.14, 6, segs);
    pushLocal('steel', eaveGeo, lx, topLocalY + capH * 0.08, lz, Math.PI * 0.5);

    if (withSpire) {
      // Sculpted Kirigakure mist-vane lightning spire + finial orb
      const baseGeo = new THREE.CylinderGeometry(r * 0.14, r * 0.28, 0.95, Math.min(12, segs));
      pushLocal('steel', baseGeo, lx, topLocalY + capH + 0.35, lz);
      const mastH = Math.max(2.6, r * 0.85);
      const mastGeo = new THREE.CylinderGeometry(0.07, 0.15, mastH, 8);
      pushLocal('steel', mastGeo, lx, topLocalY + capH + 0.8 + mastH * 0.5, lz);
      const orbGeo = new THREE.SphereGeometry(0.28, 8, 6);
      pushLocal('rim', orbGeo, lx, topLocalY + capH + 0.8 + mastH * 0.55, lz);
    }
  };

  const addCatwalkRing = (lx: number, ly: number, lz: number, r: number, segs: number, postCount: number) => {
    const deckR = r + 0.95;
    const deckGeo = new THREE.CylinderGeometry(deckR, deckR - 0.15, 0.34, segs);
    pushLocal('steel', deckGeo, lx, ly, lz);

    const railTop = new THREE.TorusGeometry(deckR - 0.08, 0.075, 6, segs);
    pushLocal('steel', railTop, lx, ly + 1.12, lz, Math.PI * 0.5);

    const railMid = new THREE.TorusGeometry(deckR - 0.08, 0.05, 6, segs);
    pushLocal('timber', railMid, lx, ly + 0.62, lz, Math.PI * 0.5);

    for (let p = 0; p < postCount; p++) {
      const a = (p / postCount) * Math.PI * 2;
      const px = lx + Math.cos(a) * (deckR - 0.08);
      const pz = lz + Math.sin(a) * (deckR - 0.08);
      const postGeo = new THREE.CylinderGeometry(0.065, 0.075, 1.16, 6);
      pushLocal('steel', postGeo, px, ly + 0.58, pz);
      // Angled under-deck timber corbel strut
      const strutGeo = new THREE.BoxGeometry(0.18, 0.22, 1.05);
      pushLocal('timber', strutGeo, lx + Math.cos(a) * (r + 0.38), ly - 0.38, lz + Math.sin(a) * (r + 0.38), 0, -a + Math.PI * 0.5, 0);
    }
  };

  const addRooftopWaterTank = (lx: number, ly: number, lz: number) => {
    // Iconic Japanese/anime rooftop cedar water cistern on dark-steel trestle frame
    const tankGeo = new THREE.CylinderGeometry(0.82, 0.86, 1.55, 12);
    pushLocal('timber', tankGeo, lx, ly + 1.45, lz);
    const lidGeo = new THREE.ConeGeometry(0.95, 0.45, 12);
    pushLocal('steel', lidGeo, lx, ly + 2.42, lz);
    for (let k = 0; k < 2; k++) {
      const hoop = new THREE.TorusGeometry(0.86, 0.04, 6, 12);
      pushLocal('steel', hoop, lx, ly + 1.15 + k * 0.62, lz, Math.PI * 0.5);
    }
    for (let leg = 0; leg < 4; leg++) {
      const a = (leg / 4) * Math.PI * 2 + Math.PI * 0.25;
      const legGeo = new THREE.BoxGeometry(0.14, 0.82, 0.14);
      pushLocal('steel', legGeo, lx + Math.cos(a) * 0.56, ly + 0.38, lz + Math.sin(a) * 0.56);
    }
  };

  const addMossCrownAt = (spec: KirigakureSkylineTowerSpec, lx: number, topLocalY: number, lz: number, r: number, seedOffset: number) => {
    const wp = new THREE.Vector3(lx, topLocalY, lz).applyMatrix4(rootMat);
    const moss = createMossRooftopCrown(palette, r * 0.9, r * 0.58, spec.seed + seedOffset);
    moss.position.copy(wp);
    mossGroup.add(moss);
  };

  for (const spec of data.towers) {
    const r = spec.radius;
    const h = spec.height;
    const primaryCap: 'cobalt' | 'plum' = spec.capStyle === 'plumDome' ? 'plum' : 'cobalt';
    const altCap: 'cobalt' | 'plum' = primaryCap === 'cobalt' ? 'plum' : 'cobalt';

    // Set root transform for this tower (grounded at spec.x, spec.baseY, spec.z rotated by spec.rotY)
    eul.set(0, spec.rotY, 0);
    qRot.setFromEuler(eul);
    vPos.set(spec.x, spec.baseY, spec.z);
    rootMat.compose(vPos, qRot, vScale);

    const skirtH = 4.2;

    if (spec.silhouette === 'steppedZiggurat') {
      // 1. STEPPED ZIGGURAT TOWER: Wide terraced lower drum -> dramatic mid-height setback -> slimmer upper shaft + sky balcony + tall spire dome
      const segs = 22;
      const lowerH = h * 0.54;
      const upperH = h - lowerH;
      const lowerR = r * 1.16;
      const upperR = r * 0.78;

      // Grounded basalt podium
      pushLocal('plinth', new THREE.CylinderGeometry(lowerR * 1.1, lowerR * 1.22, 5.2, segs), 0, 0.8 - 2.6, 0);
      // Lower wide banded drum
      pushLocal(spec.tone, new THREE.CylinderGeometry(lowerR * 0.98, lowerR * 1.03, lowerH + skirtH, segs), 0, (lowerH - skirtH) * 0.5, 0);
      // Mid-level setback stone cornice terrace & dark-steel safety railing
      pushLocal('rim', new THREE.CylinderGeometry(lowerR * 1.08, lowerR * 1.05, 0.92, segs), 0, lowerH + 0.15, 0);
      addCatwalkRing(0, lowerH + 0.55, 0, lowerR * 0.96, segs, 10);
      // Sloped transitional collar skirt around the setback
      const collarGeo = new THREE.CylinderGeometry(upperR * 1.08, lowerR * 0.95, 1.85, segs);
      pushLocal(primaryCap, collarGeo, 0, lowerH + 1.35, 0);
      // Slimmer upper banded tower shaft
      pushLocal(spec.tone, new THREE.CylinderGeometry(upperR * 0.97, upperR * 1.02, upperH, segs), 0, lowerH + upperH * 0.5, 0);
      // Upper pale cornice + dramatic tall ribbed dome & mist spire
      pushLocal('rim', new THREE.CylinderGeometry(upperR * 1.08, upperR * 1.04, 0.75, segs), 0, h - 0.1, 0);
      addRibbedDome(primaryCap, 0, h + 0.12, 0, upperR, segs, 1.48, true);
      // Rooftop water cistern tucked onto the mid-height setback deck
      addRooftopWaterTank(lowerR * 0.72, lowerH + 0.6, 0);
    } else if (spec.silhouette === 'flaredBellKeep') {
      // 2. FLARED BUTTRESS BELL-KEEP: Tapering shaft + 6 external battered stone buttresses + cantilevered overhanging gallery + double-eave dome
      const segs = 22;
      pushLocal('plinth', new THREE.CylinderGeometry(r * 1.24, r * 1.36, 5.4, segs), 0, 0.9 - 2.7, 0);
      // Slightly tapered main bell shaft
      const mainH = h * 0.84;
      pushLocal(spec.tone, new THREE.CylinderGeometry(r * 0.84, r * 1.08, mainH + skirtH, segs), 0, (mainH - skirtH) * 0.5, 0);

      // 6 Battered exterior stone buttress fins climbing 68% of the tower height!
      const finH = h * 0.66;
      for (let f = 0; f < 6; f++) {
        const a = (f / 6) * Math.PI * 2;
        const finGeo = new THREE.BoxGeometry(0.95, finH + 3.0, 1.35);
        pushLocal('plinth', finGeo, Math.cos(a) * (r * 0.96), (finH - 3.0) * 0.5, Math.sin(a) * (r * 0.96), 0, -a + Math.PI * 0.5, 0);
        // Pale bevel cap topping each buttress fin
        const capFin = new THREE.BoxGeometry(1.08, 0.42, 1.48);
        pushLocal('rim', capFin, Math.cos(a) * (r * 0.92), finH + 0.12, Math.sin(a) * (r * 0.92), 0, -a + Math.PI * 0.5, 0);
      }

      // Flared overhanging upper observation gallery drum supported on corbels!
      const galBaseY = mainH;
      const galH = h * 0.14;
      const galR = r * 1.05;
      const galMidY = galBaseY + 0.45 + galH * 0.5;
      pushLocal('rim', new THREE.CylinderGeometry(galR, r * 0.84, 1.35, segs), 0, galBaseY - 0.2, 0);
      pushLocal('steel', new THREE.CylinderGeometry(galR * 0.96, galR * 0.96, galH, segs), 0, galMidY, 0);
      // Multi-paned warm observation window frieze with dark-steel vertical mullions & transom bar!
      pushLocal('lanternGlow', new THREE.CylinderGeometry(galR * 0.975, galR * 0.975, galH * 0.46, segs), 0, galMidY, 0);
      pushLocal('steel', new THREE.TorusGeometry(galR * 0.99, 0.08, 6, segs), 0, galMidY, 0, Math.PI * 0.5);
      for (let m = 0; m < 12; m++) {
        const a = (m / 12) * Math.PI * 2;
        pushLocal('steel', new THREE.BoxGeometry(0.18, galH * 0.58, 0.22), Math.cos(a) * (galR * 0.985), galMidY, Math.sin(a) * (galR * 0.985), 0, -a, 0);
      }

      // Double-eave flared Kirigakure dome crown
      const domeY = galBaseY + 0.45 + galH;
      pushLocal(primaryCap, new THREE.CylinderGeometry(galR * 1.02, galR * 1.24, 1.55, segs), 0, domeY + 0.55, 0);
      addRibbedDome(primaryCap, 0, domeY + 1.2, 0, galR * 0.92, segs, 1.18, true);
    } else if (spec.silhouette === 'twinJoinedTower') {
      // 3. TWIN JOINED SKYBRIDGE TOWER: Tall primary tower linked to a lower asymmetric cylindrical stair-turret via an elevated enclosed bridge!
      const segs = 20;
      const sideR = r * 0.58;
      const sideH = h * 0.68;
      const sideOffsetX = r + sideR + 1.35;

      // Primary tower plinth & banded shaft
      pushLocal('plinth', new THREE.CylinderGeometry(r * 1.14, r * 1.24, 5.2, segs), 0, 0.85 - 2.6, 0);
      pushLocal(spec.tone, new THREE.CylinderGeometry(r * 0.96, r * 1.02, h + skirtH, segs), 0, (h - skirtH) * 0.5, 0);
      pushLocal('rim', new THREE.CylinderGeometry(r * 1.06, r * 1.03, 0.72, segs), 0, h - 0.1, 0);
      addRibbedDome(primaryCap, 0, h + 0.14, 0, r * 0.99, segs, 1.26, true);

      // Asymmetric Side Turret plinth & banded shaft
      pushLocal('plinth', new THREE.CylinderGeometry(sideR * 1.16, sideR * 1.28, 5.4, 16), sideOffsetX, 0.75 - 2.7, 0.45);
      pushLocal(spec.tone === 'taupe' ? 'warmGrey' : 'taupe', new THREE.CylinderGeometry(sideR * 0.98, sideR * 1.04, sideH + skirtH, 16), sideOffsetX, (sideH - skirtH) * 0.5, 0.45);
      pushLocal('rim', new THREE.CylinderGeometry(sideR * 1.08, sideR * 1.04, 0.65, 16), sideOffsetX, sideH - 0.1, 0.45);
      // Contrasting roof cap on the side turret!
      if (spec.seed % 2 === 0) {
        addRibbedDome(altCap, sideOffsetX, sideH + 0.12, 0.45, sideR, 16, 1.32, false);
      } else {
        const collarPts = [
          new THREE.Vector2(sideR * 0.8, 0),
          new THREE.Vector2(sideR * 1.14, 0),
          new THREE.Vector2(sideR * 1.06, 0.7),
          new THREE.Vector2(sideR * 0.86, 1.65),
        ];
        const cg = new THREE.LatheGeometry(collarPts, 16);
        cg.computeVertexNormals();
        pushLocal(altCap, cg, sideOffsetX, sideH + 0.08, 0.45);
        addMossCrownAt(spec, sideOffsetX, sideH + 1.5, 0.45, sideR * 0.95, 7);
      }

      // Elevated Enclosed Skybridge Connector fusing both shafts at 46% height!
      const bridgeY = sideH * 0.64;
      const bridgeLen = sideOffsetX;
      pushLocal('steel', new THREE.BoxGeometry(bridgeLen, 2.35, 2.15), sideOffsetX * 0.5, bridgeY, 0.22);
      pushLocal('rim', new THREE.BoxGeometry(bridgeLen, 0.36, 2.5), sideOffsetX * 0.5, bridgeY + 1.25, 0.22);
      pushLocal('timber', new THREE.BoxGeometry(bridgeLen, 0.32, 2.45), sideOffsetX * 0.5, bridgeY - 1.22, 0.22);
      // Warm bridge window ribbon
      pushLocal('lanternGlow', new THREE.BoxGeometry(bridgeLen * 0.68, 0.72, 2.24), sideOffsetX * 0.5, bridgeY + 0.08, 0.22);
    } else if (spec.silhouette === 'balconyCatwalkSpire') {
      // 4. CANTILEVERED BALCONY CATWALK SPIRE: Banded cylinder + 2 wraparound exterior balconies + vertical steam pipes + ground entry porch + upper lantern cupola
      const segs = 22;
      pushLocal('plinth', new THREE.CylinderGeometry(r * 1.15, r * 1.26, 5.2, segs), 0, 0.85 - 2.6, 0);
      pushLocal(spec.tone, new THREE.CylinderGeometry(r * 0.96, r * 1.02, h + skirtH, segs), 0, (h - skirtH) * 0.5, 0);

      // Ground-floor projecting Kirigakure entry portico vestibule (+Z front)
      pushLocal('plinth', new THREE.BoxGeometry(r * 1.05, 4.4, 2.8), 0, 2.1, r * 0.96);
      pushLocal(primaryCap, new THREE.BoxGeometry(r * 1.22, 0.55, 3.25), 0, 4.48, r * 1.02, 0.14);
      pushLocal('lanternGlow', new THREE.BoxGeometry(0.42, 0.62, 0.42), -r * 0.44, 3.3, r * 0.96 + 1.48);
      pushLocal('lanternGlow', new THREE.BoxGeometry(0.42, 0.62, 0.42), r * 0.44, 3.3, r * 0.96 + 1.48);

      // Two full 360° cantilevered exterior steel & timber catwalk balconies!
      addCatwalkRing(0, h * 0.42, 0, r * 0.99, segs, 10);
      addCatwalkRing(0, h * 0.76, 0, r * 0.97, segs, 10);

      // Twin external dark-steel mist-ventilation pipes running vertically up the rear flank
      for (const px of [-0.65, 0.65]) {
        pushLocal('steel', new THREE.CylinderGeometry(0.24, 0.26, h * 0.88, 8), px, h * 0.44, -(r + 0.26));
      }

      // Recessed multi-paned lantern drum directly under the ribbed dome cap
      pushLocal('rim', new THREE.CylinderGeometry(r * 1.06, r * 1.03, 0.65, segs), 0, h - 0.1, 0);
      pushLocal('steel', new THREE.CylinderGeometry(r * 0.82, r * 0.82, 2.1, segs), 0, h + 1.05, 0);
      pushLocal('lanternGlow', new THREE.CylinderGeometry(r * 0.845, r * 0.845, 1.05, segs), 0, h + 1.05, 0);
      for (let m = 0; m < 10; m++) {
        const a = (m / 10) * Math.PI * 2;
        pushLocal('steel', new THREE.BoxGeometry(0.16, 1.25, 0.2), Math.cos(a) * (r * 0.855), h + 1.05, Math.sin(a) * (r * 0.855), 0, -a, 0);
      }
      addRibbedDome(primaryCap, 0, h + 2.0, 0, r * 0.92, segs, 1.32, true);
    } else if (spec.silhouette === 'octagonalBastion') {
      // 5. FACETED OCTAGONAL WATCH-BASTION: Crisp 8-sided stone/plaster shaft with corner pilasters, mid-parapet ledge, timber eaves & faceted pagoda dome!
      const segs = 8;
      pushLocal('plinth', new THREE.CylinderGeometry(r * 1.2, r * 1.34, 5.4, segs), 0, 0.95 - 2.7, 0);
      pushLocal(spec.tone, new THREE.CylinderGeometry(r * 0.98, r * 1.06, h + skirtH, segs), 0, (h - skirtH) * 0.5, 0);

      // 8 Bold corner stone pilasters emphasizing the crisp octagonal faceted silhouette
      for (let c = 0; c < 8; c++) {
        const a = (c / 8) * Math.PI * 2 + Math.PI / 8;
        pushLocal('rim', new THREE.BoxGeometry(0.62, h + 1.2, 0.62), Math.cos(a) * (r * 0.98), h * 0.5 - 0.4, Math.sin(a) * (r * 0.98), 0, -a, 0);
      }

      // Mid-height octagonal protruding stone gallery belt + timber corbels
      pushLocal('rim', new THREE.CylinderGeometry(r * 1.16, r * 1.08, 1.1, segs), 0, h * 0.58, 0);
      pushLocal('steel', new THREE.CylinderGeometry(r * 1.18, r * 1.18, 0.25, segs), 0, h * 0.58 + 0.62, 0);

      // Projecting faceted double-tier Kirigakure pagoda dome roof (8 crisp hipped faces!)
      pushLocal('timber', new THREE.CylinderGeometry(r * 1.14, r * 1.0, 1.2, segs), 0, h - 0.15, 0);
      const lowerOctRoof = new THREE.CylinderGeometry(r * 0.86, r * 1.32, 2.35, segs);
      pushLocal(primaryCap, lowerOctRoof, 0, h + 1.5, 0);
      // Recessed octagonal clerestory lantern stage with 8 dark-steel corner mullions
      pushLocal('steel', new THREE.CylinderGeometry(r * 0.72, r * 0.76, 1.9, segs), 0, h + 3.4, 0);
      pushLocal('lanternGlow', new THREE.CylinderGeometry(r * 0.755, r * 0.755, 0.95, segs), 0, h + 3.4, 0);
      for (let c = 0; c < 8; c++) {
        const a = (c / 8) * Math.PI * 2 + Math.PI / 8;
        pushLocal('steel', new THREE.BoxGeometry(0.18, 1.25, 0.18), Math.cos(a) * (r * 0.77), h + 3.4, Math.sin(a) * (r * 0.77), 0, -a, 0);
      }
      // Steep faceted octagonal upper spire roof + finial
      const upperOctRoof = new THREE.ConeGeometry(r * 0.98, r * 1.48, segs);
      pushLocal(primaryCap, upperOctRoof, 0, h + 4.3 + r * 0.74, 0);
      pushLocal('steel', new THREE.CylinderGeometry(0.08, 0.16, 3.2, 8), 0, h + 4.3 + r * 1.48 + 1.4, 0);
    } else {
      // 6. TERRACED MOSS CITADEL: Asymmetric banded shaft + projecting cantilevered window bays + timber trellis pergola + rooftop water tank + lush moss/dome crown
      const segs = 22;
      pushLocal('plinth', new THREE.CylinderGeometry(r * 1.16, r * 1.28, 5.4, segs), 0, 0.9 - 2.7, 0);
      pushLocal(spec.tone, new THREE.CylinderGeometry(r * 0.98, r * 1.04, h + skirtH, segs), 0, (h - skirtH) * 0.5, 0);

      // Two asymmetric cantilevered architectural bay-balcony boxes sticking out on opposite levels!
      for (let b = 0; b < 2; b++) {
        const bayY = h * (b === 0 ? 0.36 : 0.68);
        const side = b === 0 ? 1 : -1;
        pushLocal(spec.tone, new THREE.BoxGeometry(r * 0.72, 3.4, 2.45), side * (r * 0.94), bayY, 0);
        pushLocal(primaryCap, new THREE.BoxGeometry(r * 0.84, 0.52, 2.78), side * (r * 0.98), bayY + 1.88, 0);
        pushLocal('timber', new THREE.BoxGeometry(r * 0.8, 0.32, 2.65), side * (r * 0.96), bayY - 1.8, 0);
        pushLocal('lanternGlow', new THREE.BoxGeometry(r * 0.78, 1.1, 1.65), side * (r * 0.96), bayY + 0.12, 0);
      }

      pushLocal('rim', new THREE.CylinderGeometry(r * 1.08, r * 1.04, 0.78, segs), 0, h - 0.1, 0);

      if (spec.capStyle === 'blueCollarMoss') {
        const collarPts = [
          new THREE.Vector2(r * 0.82, 0),
          new THREE.Vector2(r * 1.15, 0),
          new THREE.Vector2(r * 1.1, 0.8),
          new THREE.Vector2(r * 0.94, 2.15),
          new THREE.Vector2(r * 0.78, 2.6),
        ];
        const collarGeo = new THREE.LatheGeometry(collarPts, segs);
        collarGeo.computeVertexNormals();
        pushLocal('cobalt', collarGeo, 0, h + 0.08, 0);
        addMossCrownAt(spec, 0, h + 2.3, 0, r * 0.95, 0);
        // Timber rooftop pergola beam & side water tank peeking out of the roof garden
        addRooftopWaterTank(r * 0.56, h + 1.85, -r * 0.42);
      } else {
        // Stepped terrace roof deck with asymmetric off-center dome pavilion + rooftop water tank
        pushLocal('steel', new THREE.CylinderGeometry(r * 1.06, r * 1.06, 0.35, segs), 0, h + 0.36, 0);
        addRibbedDome(primaryCap, -r * 0.14, h + 0.52, 0, r * 0.84, segs, 1.28, true);
        addRooftopWaterTank(r * 0.62, h + 0.52, r * 0.36);
      }
    }
  }

  const mergedGeos: THREE.BufferGeometry[] = [];
  const defs: Array<{ key: Bucket; name: string; mat: THREE.Material }> = [
    { key: 'taupe', name: 'Skyline_Towers_Taupe', mat: shaftTaupeMat },
    { key: 'warmGrey', name: 'Skyline_Towers_WarmGrey', mat: shaftWarmGreyMat },
    { key: 'pale', name: 'Skyline_Towers_Pale', mat: shaftPaleMat },
    { key: 'cobalt', name: 'Skyline_Cobalt_Domes', mat: cobaltDomeMat },
    { key: 'plum', name: 'Skyline_Plum_Domes', mat: plumDomeMat },
    { key: 'plinth', name: 'Skyline_Basalt_Plinths', mat: plinthMat },
    { key: 'rim', name: 'Skyline_Cornice_Rims', mat: rimMat },
    { key: 'steel', name: 'Skyline_Steel_Catwalks_Spires', mat: steelMat },
    { key: 'timber', name: 'Skyline_Timber_Balconies_Tanks', mat: timberMat },
    { key: 'lanternGlow', name: 'Skyline_Tower_Lanterns', mat: lanternGlowMat },
  ];

  for (const d of defs) {
    const list = buckets[d.key];
    if (list.length === 0) continue;
    const merged = mergeGeometries(list, false);
    for (const g of list) g.dispose();
    if (!merged) continue;
    merged.computeBoundingSphere();
    mergedGeos.push(merged);
    const mesh = new THREE.Mesh(merged, d.mat);
    mesh.name = d.name;
    mesh.castShadow = d.key !== 'lanternGlow';
    mesh.receiveShadow = true;
    group.add(mesh);
  }

  group.add(mossGroup);
  const mossGeos: THREE.BufferGeometry[] = [];
  mossGroup.traverse((obj) => {
    if (obj instanceof THREE.Mesh && obj.geometry) {
      mossGeos.push(obj.geometry);
    }
  });

  const dispose = () => {
    for (const g of mergedGeos) g.dispose();
    for (const g of mossGeos) g.dispose();
    for (const m of materials) m.dispose();
    for (const t of textures) t.dispose();
  };

  return { group, materials, emissiveMaterials, dispose };
}
