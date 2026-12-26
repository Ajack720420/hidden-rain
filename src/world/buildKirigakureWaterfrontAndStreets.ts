import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { KiriMaterialPalette } from '../naruto/kiriMaterials';
import { OpenWorldTerrain, sampleTerrainHeight, WorldPlacedAsset } from './openWorldModel';
import {
  distanceToCanonRoadM,
  harborShorelineZ,
  KIRI_ORTHOGONAL_CANALS,
} from './hiddenMistWorld';

// ============================================================================
// Pure Data Specs for Kirigakure Waterways & Street-Level Life
// ============================================================================

export interface CanalDockSpec {
  id: string;
  x: number;
  z: number;
  /** Y rotation in radians so local +Z juts cleanly out into the water */
  rotY: number;
  lengthM: number;
  widthM: number;
  quayY: number;
  waterY: number;
}

export interface CanalBoatSpec {
  id: string;
  x: number;
  z: number;
  y: number;
  rotY: number;
  lengthM: number;
  widthM: number;
  hasCanopy: boolean;
  canopyStyle: 'bamboo' | 'indigo';
}

export interface MarketStallSpec {
  id: string;
  x: number;
  y: number;
  z: number;
  rotY: number;
  widthM: number;
  depthM: number;
  awningStyle: 'indigo' | 'plum' | 'cream';
  kind: 'waterfront' | 'street';
}

export interface PedestrianFootbridgeSpec {
  id: string;
  x: number;
  z: number;
  /** Y rotation in radians so local +X spans bank-to-bank across the canal */
  rotY: number;
  spanM: number;
  widthM: number;
  bankY: number;
  archRiseM: number;
  canal: 'grand' | 'northCross' | 'southCross' | 'feeder';
}

export interface HangingStreetLanternSpec {
  id: string;
  x: number;
  y: number;
  z: number;
  rotY: number;
}

export interface LanternGarlandSpec {
  id: string;
  startX: number;
  startZ: number;
  endX: number;
  endZ: number;
  heightY: number;
  lanternCount: number;
}

export interface ShopSignSpec {
  id: string;
  x: number;
  y: number;
  z: number;
  rotY: number;
  /** 0..5 index into the procedural Kirigakure Japanese shop signboard atlas */
  signIndex: number;
  hasNoren: boolean;
}

export interface FacadeBalconySpec {
  id: string;
  x: number;
  y: number;
  z: number;
  rotY: number;
  widthM: number;
  depthM: number;
  hasPlanter: boolean;
  hasBanner: boolean;
}

export type RooftopDetailKind = 'waterTank' | 'chimney' | 'skylightVent' | 'trellisFinial';

export interface RooftopDetailSpec {
  id: string;
  x: number;
  y: number;
  z: number;
  rotY: number;
  kind: RooftopDetailKind;
  scale: number;
}

export interface KirigakureWaterfrontAndStreetsData {
  docks: CanalDockSpec[];
  boats: CanalBoatSpec[];
  marketStalls: MarketStallSpec[];
  footbridges: PedestrianFootbridgeSpec[];
  streetLanterns: HangingStreetLanternSpec[];
  lanternGarlands: LanternGarlandSpec[];
  shopSigns: ShopSignSpec[];
  balconies: FacadeBalconySpec[];
  rooftopDetails: RooftopDetailSpec[];
}

function createSeededRng(seed: number): () => number {
  let s = seed >>> 0;
  return () => {
    s = (Math.imul(1664525, s) + 1013904223) >>> 0;
    return s / 0x100000000;
  };
}

/**
 * Pure deterministic generator for Kirigakure's waterway infrastructure (timber docks, moored &
 * drifting sampan boats, waterfront market stalls, arched connecting pedestrian footbridges) and
 * rich street-level architectural detail (hanging lanterns, overhead festival garlands, vertical
 * Japanese shop signs, projecting timber balconies, and rooftop water tanks/chimneys/skylights).
 */
export function buildKirigakureWaterfrontAndStreetsData(
  terrain: OpenWorldTerrain,
  worldAssets: WorldPlacedAsset[],
): KirigakureWaterfrontAndStreetsData {
  const rng = createSeededRng(734915);
  const waterY = terrain.waterLevel;

  const existingBridges = worldAssets.filter((a) => a.pieceId === 'kiriCanalBridge');
  const existingPiers = worldAssets.filter((a) => a.pieceId === 'kiriMistHarborPier');

  const isClearOfBridges = (x: number, z: number, pad = 13.5): boolean => {
    for (const b of existingBridges) {
      if (Math.hypot(x - b.x, z - b.z) < pad) return false;
    }
    return true;
  };

  const isClearOfBuildings = (x: number, z: number, extraPad = 2.6): boolean => {
    for (const a of worldAssets) {
      if (
        a.pieceId === 'kiriDenseMistBank' ||
        a.pieceId === 'kiriMossStoneLanterns' ||
        a.pieceId === 'kiriCanalReedDockProps' ||
        a.pieceId === 'kiriCanalQuayWall' ||
        a.pieceId === 'kiriMistSkybridge'
      ) {
        continue;
      }
      const assetR =
        a.pieceId === 'kiriMizukagePalace'
          ? 18
          : a.pieceId === 'kiriAcademyCompound'
            ? 14
            : a.pieceId === 'kiriHozukiYukiClanHQ' || a.pieceId === 'kiriHarborGuildhall'
              ? 8.8
              : a.pieceId === 'kiriBlueDomeTower' ||
                  a.pieceId === 'kiriPlumDomeTower' ||
                  a.pieceId === 'kiriTallMossTower'
                ? 5.4 * (a.scale ?? 1)
                : 5.0 * (a.scale ?? 1);
      if (Math.hypot(x - a.x, z - a.z) < assetR + extraPad) return false;
    }
    return true;
  };

  // =========================================================================
  // 1. ARCHED CONNECTING PEDESTRIAN FOOTBRIDGES (Spanning all 4 canal axes!)
  // =========================================================================
  const footbridges: PedestrianFootbridgeSpec[] = [];

  // Grand Central Canal (x = 0) connecting pedestrian bridges between concentric ring bridges [-64, 16, 90, 166]
  const grandFootbridgeZs = [-36, 52, 138, 198];
  for (const bz of grandFootbridgeZs) {
    if (!isClearOfBridges(0, bz, 15.0)) continue;
    const bankY = Math.max(1.55, Math.min(2.2, sampleTerrainHeight(terrain, 14.5, bz)));
    footbridges.push({
      id: `footbridge-grand-${bz}`,
      x: 0,
      z: bz,
      rotY: 0, // local +X spans West (-X) to East (+X)
      spanM: 25.0,
      widthM: 3.4,
      bankY,
      archRiseM: 2.35,
      canal: 'grand',
    });
  }

  // North Cross Canal (z = -12) connecting pedestrian footbridges clear of main bridges [-219, -124, -56, 56, 124, 219]
  const northFootbridgeXs = [-172, -92, 92, 172];
  for (const bx of northFootbridgeXs) {
    if (!isClearOfBridges(bx, KIRI_ORTHOGONAL_CANALS.northCrossZ, 15.0)) continue;
    const bankY = Math.max(1.55, Math.min(2.3, sampleTerrainHeight(terrain, bx, KIRI_ORTHOGONAL_CANALS.northCrossZ + 13)));
    footbridges.push({
      id: `footbridge-north-${bx}`,
      x: bx,
      z: KIRI_ORTHOGONAL_CANALS.northCrossZ,
      rotY: Math.PI * 0.5, // local +X spans North-South across E-W canal
      spanM: 21.8,
      widthM: 3.1,
      bankY,
      archRiseM: 2.05,
      canal: 'northCross',
    });
  }

  // South Cross Canal (z = +116) connecting pedestrian footbridges clear of main bridges [-244, -184, -95, 95, 184, 244]
  const southFootbridgeXs = [-140, -48, 48, 140];
  for (const bx of southFootbridgeXs) {
    if (!isClearOfBridges(bx, KIRI_ORTHOGONAL_CANALS.southCrossZ, 15.0)) continue;
    const bankY = Math.max(1.55, Math.min(2.3, sampleTerrainHeight(terrain, bx, KIRI_ORTHOGONAL_CANALS.southCrossZ + 13)));
    footbridges.push({
      id: `footbridge-south-${bx}`,
      x: bx,
      z: KIRI_ORTHOGONAL_CANALS.southCrossZ,
      rotY: Math.PI * 0.5,
      spanM: 22.4,
      widthM: 3.1,
      bankY,
      archRiseM: 2.1,
      canal: 'southCross',
    });
  }

  // West & East Feeder Streams (x = ±86) neighborhood pedestrian footbridges
  for (const fx of [KIRI_ORTHOGONAL_CANALS.westFeederX, KIRI_ORTHOGONAL_CANALS.eastFeederX]) {
    for (const fz of [-52, -118]) {
      if (!isClearOfBridges(fx, fz, 13.0)) continue;
      const bankY = Math.max(2.6, Math.min(4.0, sampleTerrainHeight(terrain, fx + 10, fz)));
      footbridges.push({
        id: `footbridge-feeder-${fx}-${fz}`,
        x: fx,
        z: fz,
        rotY: 0,
        spanM: 14.8,
        widthM: 2.8,
        bankY,
        archRiseM: 1.45,
        canal: 'feeder',
      });
    }
  }

  const isClearOfAllBridges = (x: number, z: number, pad = 11.5): boolean => {
    if (!isClearOfBridges(x, z, pad)) return false;
    for (const fb of footbridges) {
      if (Math.hypot(x - fb.x, z - fb.z) < pad) return false;
    }
    return true;
  };

  // =========================================================================
  // 2. WATERFRONT TIMBER DOCKS & STEPPED BOAT LANDINGS
  // =========================================================================
  const docks: CanalDockSpec[] = [];

  // Grand Central Canal East & West Timber Boat Landings (spaced rhythmically clear of bridges & reed clusters!)
  const grandDockZs = [-82, -72, -48, -24, 28, 42, 66, 78, 102, 128, 152, 182, 206];
  for (let i = 0; i < grandDockZs.length; i++) {
    const dz = grandDockZs[i];
    if (!isClearOfAllBridges(0, dz, 9.8)) continue;
    // Paired wooden docks on lively central Grand Canal reaches, alternating elsewhere for natural rhythm
    const bothBanks = dz === 28 || dz === 66 || dz === 102 || dz === -48;
    const sides = bothBanks ? [-1, 1] : [i % 2 === 0 ? -1 : 1];
    for (const side of sides) {
      const quayX = side * 11.4;
      const quayY = Math.max(1.55, Math.min(2.1, sampleTerrainHeight(terrain, side * 14.5, dz)));
      docks.push({
        id: `dock-grand-${side < 0 ? 'W' : 'E'}-${dz}`,
        x: quayX,
        z: dz,
        // West quay (-X) juts East (+X => rotY = +PI/2); East quay (+X) juts West (-X => rotY = -PI/2)
        rotY: side < 0 ? Math.PI * 0.5 : -Math.PI * 0.5,
        lengthM: 4.5,
        widthM: 5.8,
        quayY,
        waterY,
      });
    }
  }

  // North & South Cross Canal Timber Docks
  const crossDockXs = [-196, -152, -74, -32, 32, 74, 152, 196];
  for (let i = 0; i < crossDockXs.length; i++) {
    const dx = crossDockXs[i];
    for (const [cz, tag] of [
      [KIRI_ORTHOGONAL_CANALS.northCrossZ, 'N'],
      [KIRI_ORTHOGONAL_CANALS.southCrossZ, 'S'],
    ] as const) {
      if (!isClearOfAllBridges(dx, cz, 11.0)) continue;
      const bankSide = (i + (tag === 'N' ? 0 : 1)) % 2 === 0 ? 1 : -1;
      const quayZ = cz + bankSide * 10.0;
      const quayY = Math.max(1.55, Math.min(2.15, sampleTerrainHeight(terrain, dx, cz + bankSide * 13.5)));
      docks.push({
        id: `dock-cross-${tag}-${dx}`,
        x: dx,
        z: quayZ,
        // North bank (-Z relative to canal) juts South (+Z => rotY = 0); South bank juts North (PI)
        rotY: bankSide < 0 ? 0 : Math.PI,
        lengthM: 3.9,
        widthM: 5.2,
        quayY,
        waterY,
      });
    }
  }

  // Southern Harbor Waterfront Floating Boat Landings between existing piers (strictly over submerged harbor water!)
  for (const hx of [-152, -108, -64, -22, 24, 68, 114, 156]) {
    const shoreZ = harborShorelineZ(hx);
    if (existingPiers.some((p) => Math.abs(p.x - hx) < 12)) continue;
    // Verify the dock front tip actually projects into submerged harbor bay water
    if (sampleTerrainHeight(terrain, hx, shoreZ + 5.6) > -0.5) continue;
    docks.push({
      id: `dock-harbor-${hx}`,
      x: hx,
      z: shoreZ - 1.2,
      rotY: 0, // juts South (+Z) into Harbor Bay
      lengthM: 5.8,
      widthM: 4.8,
      quayY: Math.max(1.58, sampleTerrainHeight(terrain, hx, shoreZ - 5.5)),
      waterY,
    });
  }

  // =========================================================================
  // 3. SMALL BOATS (Moored Wooden Sampans & Covered Mist Skiffs)
  // =========================================================================
  const boats: CanalBoatSpec[] = [];

  // Moored skiffs tied cleanly alongside our new timber canal & harbor docks (only in submerged water!)
  for (let i = 0; i < docks.length; i++) {
    const d = docks[i];
    // Position the boat parallel to the dock front edge (+lengthM + 1.55m out into water)
    const dirX = Math.sin(d.rotY);
    const dirZ = Math.cos(d.rotY);
    const bx = d.x + dirX * (d.lengthM + 1.55);
    const bz = d.z + dirZ * (d.lengthM + 1.55);
    if (sampleTerrainHeight(terrain, bx, bz) > -0.5) continue;
    boats.push({
      id: `boat-moored-${d.id}`,
      x: Number(bx.toFixed(2)),
      z: Number(bz.toFixed(2)),
      y: waterY + 0.04,
      rotY: d.rotY + Math.PI * 0.5 + (rng() - 0.5) * 0.16,
      lengthM: Number((4.8 + rng() * 1.4).toFixed(2)),
      widthM: Number((1.65 + rng() * 0.35).toFixed(2)),
      hasCanopy: i % 3 !== 0,
      canopyStyle: i % 2 === 0 ? 'bamboo' : 'indigo',
    });
  }

  // Drifting small fishing boats navigating along Grand Canal center lane & deep Harbor Bay / Sea-Gate channel
  const existingCanalBoats = worldAssets.filter((a) => a.pieceId === 'kiriCanalBoat');
  const driftingSpots: Array<[number, number, number]> = [
    [0.4, -70, Math.PI - 0.05],
    [-0.6, -30, 0.04],
    [0.2, 2, Math.PI - 0.04],
    [-0.5, 48, 0.05],
    [0.6, 84, Math.PI - 0.06],
    [-0.4, 128, 0.04],
    [0.5, 168, Math.PI + 0.05],
    [-0.6, 224, 0.1],
    [-8.5, 248, 0.32],
    [10.5, 268, -0.28],
    [-54, 344, 1.15],
    [52, 342, -1.18],
  ];
  for (let i = 0; i < driftingSpots.length; i++) {
    const [bx, bz, rotY] = driftingSpots[i];
    if (!isClearOfAllBridges(bx, bz, 8.0)) continue;
    if (sampleTerrainHeight(terrain, bx, bz) > -0.7) continue;
    if (existingCanalBoats.some((eb) => Math.abs(eb.x - bx) < 3.4 && Math.abs(eb.z - bz) < 6.8)) continue;
    if (boats.some((mb) => Math.hypot(mb.x - bx, mb.z - bz) < 4.6)) continue;
    boats.push({
      id: `boat-drift-${i + 1}`,
      x: bx,
      z: bz,
      y: waterY + 0.04,
      rotY,
      lengthM: Number((4.6 + rng() * 1.0).toFixed(2)),
      widthM: Number((1.65 + rng() * 0.25).toFixed(2)),
      hasCanopy: i % 3 === 0,
      canopyStyle: i % 2 === 0 ? 'indigo' : 'bamboo',
    });
  }

  // =========================================================================
  // 4. WATERFRONT & STREET MARKET STALLS
  // =========================================================================
  const marketStalls: MarketStallSpec[] = [];
  const awningStyles: Array<'indigo' | 'plum' | 'cream'> = ['indigo', 'cream', 'plum'];

  const tryAddStall = (
    id: string,
    x: number,
    z: number,
    rotY: number,
    kind: 'waterfront' | 'street',
    idx: number,
  ) => {
    const h = sampleTerrainHeight(terrain, x, z);
    if (h < 1.55 || h > 9.5) return;
    if (!isClearOfBuildings(x, z, kind === 'waterfront' ? 1.5 : 2.8)) return;
    if (marketStalls.some((s) => Math.hypot(s.x - x, s.z - z) < 5.0)) return;
    marketStalls.push({
      id,
      x: Number(x.toFixed(2)),
      y: Number(h.toFixed(2)),
      z: Number(z.toFixed(2)),
      rotY,
      widthM: Number((3.6 + (idx % 3) * 0.45).toFixed(2)),
      depthM: 2.35,
      awningStyle: awningStyles[idx % awningStyles.length],
      kind,
    });
  };

  // Grand Canal Waterfront Market Stalls lining BOTH East & West Stone Quays (x = ±16.0, keeping dock entrances & quay walk open!)
  const isClearOfDockStairs = (x: number, z: number): boolean =>
    !docks.some((d) => Math.abs(d.x - x) < 7.5 && Math.abs(d.z - z) < 3.4);

  const grandMarketZs = [
    -88, -76, -53, 2, 34, 72, 148, 176, 188, 208,
  ];
  for (let i = 0; i < grandMarketZs.length; i++) {
    const mz = grandMarketZs[i];
    if (!isClearOfAllBridges(0, mz, 8.2)) continue;
    if (isClearOfDockStairs(-16.0, mz)) {
      tryAddStall(`stall-grand-W-${mz}`, -16.0, mz, Math.PI * 0.5, 'waterfront', i);
    }
    if (isClearOfDockStairs(16.0, mz)) {
      tryAddStall(`stall-grand-E-${mz}`, 16.0, mz, -Math.PI * 0.5, 'waterfront', i + 1);
    }
  }

  // Harbor Waterfront Fish & Tea Market Stalls along the Southern Quay Promenade (clear of harbor buildings!)
  for (let i = 0; i < 12; i++) {
    const hx = -182 + i * 33;
    if (Math.abs(hx) < 24) continue;
    const hz = harborShorelineZ(hx) - 18.0;
    tryAddStall(`stall-harbor-${i}`, hx, hz, 0, 'waterfront', i + 2);
  }

  // North & South Cross Canal Quayside Stalls seated cleanly on flat dry stone promenades
  for (let i = 0; i < 8; i++) {
    const cx = -168 + i * 48;
    if (Math.abs(cx) < 26) continue;
    tryAddStall(`stall-northcross-${i}`, cx, KIRI_ORTHOGONAL_CANALS.northCrossZ + 14.5, Math.PI, 'waterfront', i);
    tryAddStall(`stall-southcross-${i}`, cx, KIRI_ORTHOGONAL_CANALS.southCrossZ + 16.5, Math.PI, 'waterfront', i + 1);
  }

  // Bazaar Quarter Commercial Street Market Stalls (kept cleanly outside the Ninja Academy Campus!)
  const plazaStalls: Array<[number, number, number]> = [
    [-112, -62, Math.PI],
    [-124, -60, Math.PI],
    [-136, -62, Math.PI],
    [-112, -88, 0],
    [-124, -90, 0],
    [-136, -88, 0],
    [-108, -74, -Math.PI * 0.5],
    [-142, -74, Math.PI * 0.5],
    [122, 10, Math.PI],
    [156, 10, Math.PI],
  ];
  for (let i = 0; i < plazaStalls.length; i++) {
    const [sx, sz, rot] = plazaStalls[i];
    tryAddStall(`stall-plaza-${i}`, sx, sz, rot, 'street', i + 2);
  }

  // =========================================================================
  // 5. HANGING STREET LANTERNS & OVERHEAD FESTIVAL LANTERN GARLANDS
  // =========================================================================
  const streetLanterns: HangingStreetLanternSpec[] = [];

  // Line both banks of the Grand Central Canal & Harbor Quay with warm hanging Kirigakure post lanterns!
  for (let z = -94; z <= 222; z += 16) {
    for (const side of [-1, 1]) {
      const lx = side * 13.8;
      const h = sampleTerrainHeight(terrain, lx, z);
      if (h < 1.15 || h > 9.5 || !isClearOfAllBridges(lx, z, 6.5)) continue;
      streetLanterns.push({
        id: `lantern-grand-${side < 0 ? 'W' : 'E'}-${z}`,
        x: lx,
        y: Number(h.toFixed(2)),
        z,
        rotY: side < 0 ? Math.PI * 0.5 : -Math.PI * 0.5,
      });
    }
  }

  // Line North & South Cross Canal promenades + Harbor Quay
  for (let x = -224; x <= 224; x += 24) {
    if (Math.abs(x) < 22) continue;
    for (const [cz, side] of [
      [KIRI_ORTHOGONAL_CANALS.northCrossZ, -1],
      [KIRI_ORTHOGONAL_CANALS.southCrossZ, 1],
    ] as const) {
      const lz = cz + side * 12.2;
      const h = sampleTerrainHeight(terrain, x, lz);
      if (h < 1.15 || h > 8.5 || !isClearOfAllBridges(x, lz, 6.5)) continue;
      streetLanterns.push({
        id: `lantern-cross-${cz}-${x}`,
        x,
        y: Number(h.toFixed(2)),
        z: lz,
        rotY: side < 0 ? 0 : Math.PI,
      });
    }

    const hz = harborShorelineZ(x) - 5.2;
    const hh = sampleTerrainHeight(terrain, x, hz);
    if (hh >= 1.15 && hh <= 8.2) {
      streetLanterns.push({
        id: `lantern-harbor-${x}`,
        x,
        y: Number(hh.toFixed(2)),
        z: hz,
        rotY: 0,
      });
    }
  }

  // Overhead Draped Festival Lantern Garlands across Bazaar streets, Grand Canal quays & Harbor plaza!
  const lanternGarlands: LanternGarlandSpec[] = [];
  const rawGarlands: Array<[number, number, number, number]> = [
    // Across Bazaar Quarter main market square
    [-144, -68, -106, -68],
    [-144, -80, -106, -80],
    [-132, -92, -132, -56],
    [-118, -92, -118, -56],
    // Along West & East Grand Canal Waterfront Market promenades
    [-21, -76, -13.5, -76],
    [13.5, -76, 21, -76],
    [-21, 34, -13.5, 34],
    [13.5, 34, 21, 34],
    [-21, 74, -13.5, 74],
    [13.5, 74, 21, 74],
    [-21, 154, -13.5, 154],
    [13.5, 154, 21, 154],
    // Along Southern Harbor Waterfront Market promenade
    [-146, 222, -118, 222],
    [-82, 222, -54, 222],
    [54, 222, 82, 222],
    [118, 222, 146, 222],
  ];
  for (let i = 0; i < rawGarlands.length; i++) {
    const [x1, z1, x2, z2] = rawGarlands[i];
    const hMid = Math.max(
      sampleTerrainHeight(terrain, x1, z1),
      sampleTerrainHeight(terrain, x2, z2),
    );
    lanternGarlands.push({
      id: `garland-${i + 1}`,
      startX: x1,
      startZ: z1,
      endX: x2,
      endZ: z2,
      heightY: Number((hMid + 5.8).toFixed(2)),
      lanternCount: Math.max(5, Math.min(9, Math.round(Math.hypot(x2 - x1, z2 - z1) / 3.4))),
    });
  }

  // =========================================================================
  // 6. VERTICAL PROJECTING SHOP SIGNS, FACADE BALCONIES & ROOFTOP DETAILS
  //    Anchored directly onto real placed Kirigakure buildings (zero floating!)
  // =========================================================================
  const shopSigns: ShopSignSpec[] = [];
  const balconies: FacadeBalconySpec[] = [];
  const rooftopDetails: RooftopDetailSpec[] = [];

  const COMMERCIAL_SIGN_PIECES = new Set<string>([
    'kiriMerchantArcade',
    'kiriTeaIzakaya',
    'kiriScrollBookshop',
    'kiriApothecaryShop',
    'kiriHarborMarket',
    'kiriHarborGuildhall',
    'kiriMistBathhouse',
    'kiriCanalRowhouse',
  ]);

  const BALCONY_ELIGIBLE_PIECES: Record<
    string,
    { frontOffset: number; balconyY: number; widthM: number }
  > = {
    kiriCanalRowhouse: { frontOffset: 2.35, balconyY: 4.15, widthM: 3.1 },
    kiriTerraceDuplex: { frontOffset: 2.65, balconyY: 4.35, widthM: 3.5 },
    kiriCourtyardVilla: { frontOffset: 2.9, balconyY: 4.1, widthM: 3.3 },
    kiriTeaIzakaya: { frontOffset: 2.65, balconyY: 4.25, widthM: 3.2 },
    kiriMerchantArcade: { frontOffset: 2.55, balconyY: 4.1, widthM: 3.6 },
    kiriScrollBookshop: { frontOffset: 2.45, balconyY: 3.95, widthM: 2.8 },
    kiriApothecaryShop: { frontOffset: 2.45, balconyY: 3.95, widthM: 2.8 },
    kiriPlumDomeHouse: { frontOffset: 2.75, balconyY: 3.8, widthM: 2.7 },
    kiriTallMossTower: { frontOffset: 2.45, balconyY: 7.4, widthM: 2.6 },
    kiriPlumDomeTower: { frontOffset: 2.45, balconyY: 7.8, widthM: 2.6 },
    kiriBlueDomeTower: { frontOffset: 2.45, balconyY: 8.1, widthM: 2.6 },
  };

  const ROOFTOP_ELIGIBLE_PIECES: Record<string, { roofY: number; offsetR: number }> = {
    kiriLowMossHouse: { roofY: 5.5, offsetR: 0.9 },
    kiriCanalRowhouse: { roofY: 7.6, offsetR: 1.0 },
    kiriTerraceDuplex: { roofY: 7.9, offsetR: 1.1 },
    kiriCourtyardVilla: { roofY: 7.4, offsetR: 1.2 },
    kiriMerchantArcade: { roofY: 7.2, offsetR: 1.1 },
    kiriTeaIzakaya: { roofY: 7.5, offsetR: 1.0 },
    kiriScrollBookshop: { roofY: 6.9, offsetR: 0.9 },
    kiriApothecaryShop: { roofY: 6.9, offsetR: 0.9 },
    kiriHarborGuildhall: { roofY: 9.8, offsetR: 1.4 },
    kiriMistBathhouse: { roofY: 8.6, offsetR: 1.2 },
    kiriAnbuBarracks: { roofY: 8.2, offsetR: 1.1 },
  };

  const rooftopKinds: RooftopDetailKind[] = [
    'waterTank',
    'chimney',
    'skylightVent',
    'trellisFinial',
  ];

  for (let i = 0; i < worldAssets.length; i++) {
    const a = worldAssets[i];
    // Stay strictly clear of the 1:1 Mizukage Citadel Sanctuary
    if (a.z < -148 && Math.abs(a.x) < 64) continue;

    const sc = a.scale ?? 1.0;
    const rad = (a.rotDeg * Math.PI) / 180;
    const fwdX = Math.sin(rad);
    const fwdZ = Math.cos(rad);
    const rightX = Math.cos(rad);
    const rightZ = -Math.sin(rad);

    // 6A. Vertical Projecting Shop Signboards + Noren Valance Banners on commercial & canal facades
    const isNearStreetOrCanal =
      distanceToCanonRoadM(a.x, a.z) < 16 ||
      Math.abs(a.x) < 34 ||
      Math.abs(a.z - KIRI_ORTHOGONAL_CANALS.northCrossZ) < 26 ||
      Math.abs(a.z - KIRI_ORTHOGONAL_CANALS.southCrossZ) < 26 ||
      a.z > 180;

    if (COMMERCIAL_SIGN_PIECES.has(a.pieceId) && isNearStreetOrCanal) {
      const sideSign = i % 2 === 0 ? 1 : -1;
      const sx = a.x + fwdX * (3.25 * sc) + rightX * (sideSign * 1.75 * sc);
      const sz = a.z + fwdZ * (3.25 * sc) + rightZ * (sideSign * 1.75 * sc);
      shopSigns.push({
        id: `sign-${a.uid}`,
        x: Number(sx.toFixed(2)),
        y: Number((a.y + 3.8 * sc).toFixed(2)),
        z: Number(sz.toFixed(2)),
        rotY: rad,
        signIndex: shopSigns.length % 6,
        hasNoren: shopSigns.length % 2 === 0,
      });
    }

    // 6B. Cantilevered Upper-Floor Timber & Iron Balconies on lived-in residential & commercial buildings
    const balcProfile = BALCONY_ELIGIBLE_PIECES[a.pieceId];
    if (balcProfile && (i % 3 !== 2 || COMMERCIAL_SIGN_PIECES.has(a.pieceId))) {
      const bx = a.x + fwdX * (balcProfile.frontOffset * sc);
      const bz = a.z + fwdZ * (balcProfile.frontOffset * sc);
      balconies.push({
        id: `balcony-${a.uid}`,
        x: Number(bx.toFixed(2)),
        y: Number((a.y + balcProfile.balconyY * sc).toFixed(2)),
        z: Number(bz.toFixed(2)),
        rotY: rad,
        widthM: Number((balcProfile.widthM * sc).toFixed(2)),
        depthM: Number((1.18 * sc).toFixed(2)),
        hasPlanter: i % 2 === 0,
        hasBanner: i % 3 === 0,
      });
    }

    // 6C. Rooftop Architectural Details (water cistern tanks, chimneys, skylight vents, mist-vane finials)
    const roofProfile = ROOFTOP_ELIGIBLE_PIECES[a.pieceId];
    if (roofProfile && i % 2 === 0) {
      const sideDir = i % 4 === 0 ? 1 : -1;
      const rx = a.x + rightX * (sideDir * roofProfile.offsetR * sc) - fwdX * (0.45 * sc);
      const rz = a.z + rightZ * (sideDir * roofProfile.offsetR * sc) - fwdZ * (0.45 * sc);
      rooftopDetails.push({
        id: `roof-detail-${a.uid}`,
        x: Number(rx.toFixed(2)),
        y: Number((a.y + roofProfile.roofY * sc).toFixed(2)),
        z: Number(rz.toFixed(2)),
        rotY: rad,
        kind: rooftopKinds[rooftopDetails.length % rooftopKinds.length],
        scale: Number((0.92 + (rooftopDetails.length % 3) * 0.12).toFixed(2)),
      });
    }
  }

  return {
    docks,
    boats,
    marketStalls,
    footbridges,
    streetLanterns,
    lanternGarlands,
    shopSigns,
    balconies,
    rooftopDetails,
  };
}

// ============================================================================
// Procedural PBR Textures & Batched Three.js Renderer (~14 GPU Draw Calls!)
// ============================================================================

function createCanvas2D(w: number, h: number): HTMLCanvasElement | null {
  if (typeof document === 'undefined') return null;
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  return c;
}

/**
 * Generates crisp striped market awning cloth texture (indigo/cream, plum/cream, or warm linen).
 */
function createAwningStripeTexture(
  stripeHex: string,
  baseHex: string,
  maxAniso: number,
): THREE.Texture {
  const c = createCanvas2D(256, 256);
  if (!c) {
    const fb = new THREE.DataTexture(new Uint8Array([92, 118, 148, 255]), 1, 1);
    fb.colorSpace = THREE.SRGBColorSpace;
    fb.needsUpdate = true;
    return fb;
  }
  const ctx = c.getContext('2d')!;
  ctx.fillStyle = baseHex;
  ctx.fillRect(0, 0, 256, 256);

  const stripes = 8;
  const sw = 256 / stripes;
  for (let i = 0; i < stripes; i += 2) {
    ctx.fillStyle = stripeHex;
    ctx.fillRect(i * sw, 0, sw, 256);
  }
  // Subtle woven linen grain & weathered eave shadow gradient
  const grad = ctx.createLinearGradient(0, 0, 0, 256);
  grad.addColorStop(0, 'rgba(255,255,255,0.08)');
  grad.addColorStop(0.85, 'rgba(0,0,0,0.06)');
  grad.addColorStop(1, 'rgba(0,0,0,0.28)');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 256, 256);

  const tex = new THREE.CanvasTexture(c);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.ClampToEdgeWrapping;
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = Math.min(16, maxAniso);
  tex.needsUpdate = true;
  return tex;
}

/**
 * Generates an authentic Kirigakure Japanese vertical shop signboard texture atlas (6 distinct shops:
 * 霧茶 Tea House, 魚市 Fish Market, 忍具 Shinobi Tools, 薬屋 Apothecary, 酒処 Izakaya, 宿屋 Mist Inn).
 */
function createKiriShopSignAtlasTexture(maxAniso: number): THREE.Texture {
  const w = 768;
  const h = 256;
  const c = createCanvas2D(w, h);
  if (!c) {
    const fb = new THREE.DataTexture(new Uint8Array([215, 198, 168, 255]), 1, 1);
    fb.colorSpace = THREE.SRGBColorSpace;
    fb.needsUpdate = true;
    return fb;
  }
  const ctx = c.getContext('2d')!;
  const signs: Array<{ bg: string; border: string; fg: string; chars: [string, string] }> = [
    { bg: '#20364c', border: '#c9a66b', fg: '#f4ece0', chars: ['霧', '茶'] },
    { bg: '#2d465c', border: '#8cb3cc', fg: '#f2f6fa', chars: ['魚', '市'] },
    { bg: '#4b293c', border: '#d4b483', fg: '#f8efe2', chars: ['忍', '具'] },
    { bg: '#26443b', border: '#c4b898', fg: '#f2f0e4', chars: ['薬', '屋'] },
    { bg: '#613328', border: '#e0be7c', fg: '#fff4de', chars: ['酒', '処'] },
    { bg: '#d8ccb8', border: '#2a3742', fg: '#1d2730', chars: ['宿', '屋'] },
  ];

  const tileW = w / signs.length;
  for (let i = 0; i < signs.length; i++) {
    const s = signs[i];
    const x0 = i * tileW;
    ctx.fillStyle = s.bg;
    ctx.fillRect(x0, 0, tileW, h);

    // Painted double-frame border + decorative mist wave header
    ctx.strokeStyle = s.border;
    ctx.lineWidth = 6;
    ctx.strokeRect(x0 + 8, 8, tileW - 16, h - 16);
    ctx.lineWidth = 2;
    ctx.strokeRect(x0 + 15, 15, tileW - 30, h - 30);

    // Crisp bold vertical kanji lettering
    ctx.fillStyle = s.fg;
    ctx.font = 'bold 74px "Noto Serif JP", "Hiragino Mincho ProN", Georgia, serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(s.chars[0], x0 + tileW * 0.5, h * 0.34);
    ctx.fillText(s.chars[1], x0 + tileW * 0.5, h * 0.72);
  }

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = Math.min(16, maxAniso);
  tex.needsUpdate = true;
  return tex;
}

function bakeGeo(src: THREE.BufferGeometry, mat4: THREE.Matrix4): THREE.BufferGeometry {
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

export interface KirigakureWaterfrontAndStreetsMeshes {
  group: THREE.Group;
  materials: THREE.Material[];
  emissiveMaterials: THREE.MeshStandardMaterial[];
  stats: {
    dockCount: number;
    boatCount: number;
    marketStallCount: number;
    footbridgeCount: number;
    streetLanternCount: number;
    shopSignCount: number;
    balconyCount: number;
    rooftopDetailCount: number;
  };
  dispose: () => void;
}

type DetailBucket =
  | 'timber'
  | 'darkWood'
  | 'stone'
  | 'iron'
  | 'awningIndigo'
  | 'awningPlum'
  | 'awningCream'
  | 'bamboo'
  | 'shopSign'
  | 'lanternWarm'
  | 'lanternRed'
  | 'moss'
  | 'crates';

/**
 * Builds ALL Kirigakure waterway life (docks, boats, waterfront markets, connecting pedestrian
 * footbridges) and street-level details (lanterns, festival garlands, Japanese shop signs,
 * balconies, and rooftop water tanks/chimneys/skylights) merged into ~13 GPU draw calls!
 */
export function buildKirigakureWaterfrontAndStreetsMeshes(
  terrain: OpenWorldTerrain,
  worldAssets: WorldPlacedAsset[],
  palette: KiriMaterialPalette,
  maxAniso = 8,
): KirigakureWaterfrontAndStreetsMeshes {
  const data = buildKirigakureWaterfrontAndStreetsData(terrain, worldAssets);
  const group = new THREE.Group();
  group.name = 'Kirigakure_Waterfront_And_Street_Details';

  const textures: THREE.Texture[] = [];
  const indigoAwningTex = createAwningStripeTexture('#2b4a6c', '#e6dfd0', maxAniso);
  const plumAwningTex = createAwningStripeTexture('#6e3a59', '#ebe2d6', maxAniso);
  const creamAwningTex = createAwningStripeTexture('#a8875b', '#efe6d5', maxAniso);
  const signAtlasTex = createKiriShopSignAtlasTexture(maxAniso);
  textures.push(indigoAwningTex, plumAwningTex, creamAwningTex, signAtlasTex);

  const timberMat = new THREE.MeshStandardMaterial({
    color: 0x86674c,
    map: palette.textures.woodPlankColor,
    roughness: 0.84,
    metalness: 0.04,
  });

  const darkWoodMat = new THREE.MeshStandardMaterial({
    color: 0x4d3a2c,
    map: palette.textures.woodPlankColor,
    roughness: 0.86,
    metalness: 0.05,
  });

  const stoneMat = new THREE.MeshStandardMaterial({
    color: 0xb7b2aa,
    map: palette.textures.plasterStoneColor,
    roughness: 0.85,
    metalness: 0.04,
  });

  const ironMat = new THREE.MeshStandardMaterial({
    color: 0x26323b,
    roughness: 0.44,
    metalness: 0.62,
  });

  const awningIndigoMat = new THREE.MeshStandardMaterial({
    color: 0xf4f6f8,
    map: indigoAwningTex,
    roughness: 0.82,
    metalness: 0.02,
    side: THREE.DoubleSide,
  });

  const awningPlumMat = new THREE.MeshStandardMaterial({
    color: 0xf6f2f4,
    map: plumAwningTex,
    roughness: 0.82,
    metalness: 0.02,
    side: THREE.DoubleSide,
  });

  const awningCreamMat = new THREE.MeshStandardMaterial({
    color: 0xf8f4ec,
    map: creamAwningTex,
    roughness: 0.84,
    metalness: 0.02,
    side: THREE.DoubleSide,
  });

  const bambooMat = new THREE.MeshStandardMaterial({
    color: 0xc2ab7e,
    roughness: 0.84,
    metalness: 0.02,
  });

  const shopSignMat = new THREE.MeshStandardMaterial({
    color: 0xffffff,
    map: signAtlasTex,
    roughness: 0.58,
    metalness: 0.08,
  });

  const lanternWarmMat = new THREE.MeshStandardMaterial({
    color: 0xfff0cc,
    emissive: new THREE.Color(0xffb44c),
    emissiveIntensity: 1.45,
    roughness: 0.3,
    metalness: 0.02,
  });

  const lanternRedMat = new THREE.MeshStandardMaterial({
    color: 0xffd2b8,
    emissive: new THREE.Color(0xf05b32),
    emissiveIntensity: 1.35,
    roughness: 0.34,
    metalness: 0.02,
  });

  const mossMat = new THREE.MeshStandardMaterial({
    color: 0x5c7c4f,
    map: palette.textures.mossCanopyColor,
    roughness: 0.92,
    metalness: 0.0,
  });

  const cratesMat = new THREE.MeshStandardMaterial({
    color: 0xa78255,
    map: palette.textures.woodPlankColor,
    roughness: 0.86,
    metalness: 0.03,
  });

  const materials: THREE.Material[] = [
    timberMat,
    darkWoodMat,
    stoneMat,
    ironMat,
    awningIndigoMat,
    awningPlumMat,
    awningCreamMat,
    bambooMat,
    shopSignMat,
    lanternWarmMat,
    lanternRedMat,
    mossMat,
    cratesMat,
  ];
  const emissiveMaterials: THREE.MeshStandardMaterial[] = [lanternWarmMat, lanternRedMat];

  const buckets: Record<DetailBucket, THREE.BufferGeometry[]> = {
    timber: [],
    darkWood: [],
    stone: [],
    iron: [],
    awningIndigo: [],
    awningPlum: [],
    awningCream: [],
    bamboo: [],
    shopSign: [],
    lanternWarm: [],
    lanternRed: [],
    moss: [],
    crates: [],
  };

  const rootMat = new THREE.Matrix4();
  const localMat = new THREE.Matrix4();
  const finalMat = new THREE.Matrix4();
  const qRot = new THREE.Quaternion();
  const vPos = new THREE.Vector3();
  const vScale = new THREE.Vector3(1, 1, 1);
  const eul = new THREE.Euler();

  const setRoot = (x: number, y: number, z: number, rotY: number) => {
    eul.set(0, rotY, 0);
    qRot.setFromEuler(eul);
    vPos.set(x, y, z);
    rootMat.compose(vPos, qRot, vScale);
  };

  const pushLocal = (
    bucket: DetailBucket,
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
    buckets[bucket].push(bakeGeo(geo, finalMat));
    geo.dispose();
  };

  // =========================================================================
  // 1. TIMBER CANAL DOCKS & STEPPED BOAT LANDINGS (Handcrafted Planked Piers)
  // =========================================================================
  for (const dock of data.docks) {
    setRoot(dock.x, dock.waterY, dock.z, dock.rotY);
    const deckY = 0.62;
    const len = dock.lengthM;
    const wid = dock.widthM;

    // Individual spaced cedar deck planks + heavy dark timber outer bull-rails (crisp handcrafted relief!)
    const plankCount = 5;
    const plankStep = wid / plankCount;
    for (let p = 0; p < plankCount; p++) {
      const px = -wid * 0.5 + plankStep * (p + 0.5);
      pushLocal('timber', new THREE.BoxGeometry(plankStep - 0.06, 0.22, len), px, deckY, len * 0.5);
    }
    pushLocal('darkWood', new THREE.BoxGeometry(0.18, 0.14, len + 0.08), -wid * 0.48, deckY + 0.16, len * 0.5);
    pushLocal('darkWood', new THREE.BoxGeometry(0.18, 0.14, len + 0.08), wid * 0.48, deckY + 0.16, len * 0.5);
    pushLocal('darkWood', new THREE.BoxGeometry(wid + 0.12, 0.16, 0.2), 0, deckY + 0.14, len - 0.08);

    // Longitudinal timber stringer beams beneath the planks
    for (const sx of [-wid * 0.42, 0, wid * 0.42]) {
      pushLocal('darkWood', new THREE.BoxGeometry(0.24, 0.28, len + 0.3), sx, deckY - 0.22, len * 0.5);
    }
    // Driven heavy wooden pilings plunging down into the canal riverbed + flush bollard posts
    const postZFront = len - 0.36;
    const postZBack = 0.48;
    for (const px of [-wid * 0.45, wid * 0.45]) {
      for (const pz of [postZBack, postZFront]) {
        const pileH = 4.65;
        pushLocal('darkWood', new THREE.CylinderGeometry(0.16, 0.2, pileH, 8), px, deckY + 0.72 - pileH * 0.5, pz);
        pushLocal('iron', new THREE.CylinderGeometry(0.19, 0.19, 0.14, 8), px, deckY + 0.7, pz);
      }
      // Taut hemp mooring rail anchored cleanly between rear and front dock posts!
      const railSpan = postZFront - postZBack;
      pushLocal(
        'bamboo',
        new THREE.CylinderGeometry(0.036, 0.036, railSpan, 6),
        px,
        deckY + 0.56,
        (postZBack + postZFront) * 0.5,
        Math.PI * 0.5,
      );
    }
    for (const pz of [postZBack, postZFront]) {
      pushLocal('darkWood', new THREE.CylinderGeometry(0.15, 0.19, 3.8, 8), 0, deckY - 1.9, pz);
    }

    // Stepped stone-and-timber quay landing stairs rising cleanly up to the quay promenade!
    const rise = Math.max(0.5, dock.quayY - (dock.waterY + deckY));
    const steps = 4;
    for (let s = 0; s < steps; s++) {
      const t = (s + 1) / steps;
      pushLocal('stone', new THREE.BoxGeometry(wid * 0.64, 0.28, 0.55), 0, deckY + rise * t - 0.14, -s * 0.48);
    }

    // Coiled hemp mooring rope + dockside lantern post + stacked fish crates, barrel & 2-piece curved fishing rod!
    for (let c = 0; c < 3; c++) {
      pushLocal(
        'bamboo',
        new THREE.TorusGeometry(0.24 - c * 0.04, 0.035, 6, 12),
        wid * 0.28,
        deckY + 0.14 + c * 0.055,
        len - 0.65,
        Math.PI * 0.5,
      );
    }
    pushLocal('darkWood', new THREE.BoxGeometry(0.18, 2.35, 0.18), wid * 0.42, deckY + 1.18, len - 0.4);
    pushLocal('iron', new THREE.BoxGeometry(0.54, 0.12, 0.54), wid * 0.42, deckY + 2.42, len - 0.4);
    pushLocal('lanternWarm', new THREE.BoxGeometry(0.32, 0.44, 0.32), wid * 0.42, deckY + 2.12, len - 0.4);
    pushLocal('crates', new THREE.BoxGeometry(0.75, 0.54, 0.72), -wid * 0.31, deckY + 0.38, 1.35, 0, 0.24);
    pushLocal('crates', new THREE.BoxGeometry(0.6, 0.4, 0.56), -wid * 0.33, deckY + 0.85, 1.38, 0, -0.15);
    pushLocal('crates', new THREE.CylinderGeometry(0.32, 0.34, 0.72, 10), -wid * 0.13, deckY + 0.47, 0.85);
    pushLocal('darkWood', new THREE.CylinderGeometry(0.036, 0.048, 1.45, 6), -wid * 0.36, deckY + 0.88, len - 0.35, 0.48, 0.12);
    pushLocal('bamboo', new THREE.CylinderGeometry(0.018, 0.032, 1.55, 5), -wid * 0.29, deckY + 1.54, len + 0.48, 0.92, 0.12);
  }

  // =========================================================================
  // 2. SMALL WOODEN KIRIGAKURE FISHING BOATS & COVERED CANAL SKIFFS
  // =========================================================================
  for (const boat of data.boats) {
    setRoot(boat.x, boat.y, boat.z, boat.rotY);
    const L = boat.lengthM;
    const W = boat.widthM;

    // Lower curved dark hull keel + hollow-gunwale planked interior floor
    const hullShape = new THREE.Shape();
    hullShape.moveTo(0, L * 0.54);
    hullShape.quadraticCurveTo(W * 0.55, L * 0.22, W * 0.48, -L * 0.35);
    hullShape.quadraticCurveTo(W * 0.38, -L * 0.5, 0, -L * 0.52);
    hullShape.quadraticCurveTo(-W * 0.38, -L * 0.5, -W * 0.48, -L * 0.35);
    hullShape.quadraticCurveTo(-W * 0.55, L * 0.22, 0, L * 0.54);
    const hullGeo = new THREE.ExtrudeGeometry(hullShape, {
      depth: 0.32,
      bevelEnabled: true,
      bevelThickness: 0.07,
      bevelSize: 0.05,
      bevelSegments: 2,
      curveSegments: 10,
    });
    hullGeo.rotateX(Math.PI * 0.5);
    pushLocal('darkWood', hullGeo, 0, 0.24, 0);

    // Recessed planked floor + raised port/starboard & bow/stern gunwale walls
    pushLocal('timber', new THREE.BoxGeometry(W * 0.72, 0.09, L * 0.68), 0, 0.28, -L * 0.02);
    for (const sx of [-1, 1]) {
      pushLocal('darkWood', new THREE.BoxGeometry(0.11, 0.32, L * 0.68), sx * W * 0.44, 0.42, -L * 0.05);
      pushLocal('timber', new THREE.BoxGeometry(0.15, 0.07, L * 0.68), sx * W * 0.45, 0.58, -L * 0.05);
      pushLocal('darkWood', new THREE.BoxGeometry(0.11, 0.34, L * 0.36), sx * W * 0.22, 0.46, L * 0.35, -0.14, -sx * 0.56);
    }
    pushLocal('darkWood', new THREE.BoxGeometry(W * 0.78, 0.32, 0.12), 0, 0.42, -L * 0.42);
    // Raised fore deck + 3 interior rowing bench thwarts
    pushLocal('timber', new THREE.BoxGeometry(W * 0.64, 0.08, L * 0.18), 0, 0.52, L * 0.34);
    for (const tz of [-L * 0.24, 0.0, L * 0.18]) {
      pushLocal('timber', new THREE.BoxGeometry(W * 0.84, 0.09, 0.32), 0, 0.48, tz);
    }

    // Upturned wooden prow stem, stowed oar & stern sculling sweep
    pushLocal('darkWood', new THREE.BoxGeometry(0.16, 0.64, 0.34), 0, 0.62, L * 0.49, -0.35);
    pushLocal('timber', new THREE.BoxGeometry(0.09, 0.07, 2.35), W * 0.2, 0.56, -L * 0.5, 0.22, 0.12);
    pushLocal('bamboo', new THREE.CylinderGeometry(0.03, 0.036, 2.15, 6), -W * 0.32, 0.56, -0.05, Math.PI * 0.5, 0.08);

    // Arched woven bamboo or indigo-cloth rain canopy (iconic Kirigakure covered mist sampan!)
    if (boat.hasCanopy) {
      const canopyGeo = new THREE.CylinderGeometry(
        W * 0.46,
        W * 0.46,
        L * 0.42,
        10,
        1,
        true,
        0,
        Math.PI,
      );
      canopyGeo.rotateZ(Math.PI * 0.5);
      canopyGeo.rotateY(Math.PI * 0.5);
      pushLocal(boat.canopyStyle === 'indigo' ? 'awningIndigo' : 'bamboo', canopyGeo, 0, 0.68, -L * 0.06);
      for (const rz of [-L * 0.26, L * 0.14]) {
        const ribGeo = new THREE.TorusGeometry(W * 0.47, 0.05, 6, 10, Math.PI);
        pushLocal('darkWood', ribGeo, 0, 0.68, rz);
      }
    } else {
      // Open fishing skiff loaded with catch crate, woven wicker fish basket, coiled rope & 2-piece bamboo fishing rod!
      pushLocal('crates', new THREE.BoxGeometry(0.68, 0.4, 0.58), -0.08, 0.52, -0.18, 0, 0.18);
      pushLocal('bamboo', new THREE.CylinderGeometry(0.32, 0.24, 0.46, 9), 0.14, 0.54, 0.52);
      pushLocal('bamboo', new THREE.TorusGeometry(0.18, 0.032, 6, 10), 0, 0.58, L * 0.32, Math.PI * 0.5);
      pushLocal('darkWood', new THREE.CylinderGeometry(0.03, 0.044, 1.35, 6), -W * 0.34, 0.88, -L * 0.24, -0.46, 0.22);
      pushLocal('bamboo', new THREE.CylinderGeometry(0.016, 0.028, 1.65, 5), -W * 0.18, 1.46, -L * 0.44, -0.92, 0.22);
    }

    // Warm glowing paper bow lantern on a slender prow rod!
    pushLocal('iron', new THREE.CylinderGeometry(0.028, 0.034, 0.78, 6), 0, 0.9, L * 0.44);
    pushLocal('lanternWarm', new THREE.SphereGeometry(0.16, 8, 6), 0, 1.24, L * 0.44);
  }

  // =========================================================================
  // 3. WATERFRONT & COMMERCIAL STREET MARKET STALLS
  // =========================================================================
  for (const stall of data.marketStalls) {
    setRoot(stall.x, stall.y, stall.z, stall.rotY);
    const W = stall.widthM;
    const D = stall.depthM;
    const H = 2.85;

    const awningBucket: DetailBucket =
      stall.awningStyle === 'indigo'
        ? 'awningIndigo'
        : stall.awningStyle === 'plum'
          ? 'awningPlum'
          : 'awningCream';

    // Grounded corner stone post plinths + 4 cedar structural posts (zero floating stilts!)
    for (const sx of [-W * 0.46, W * 0.46]) {
      pushLocal('stone', new THREE.BoxGeometry(0.28, 0.18, 0.28), sx, 0.06, -D * 0.42);
      pushLocal('stone', new THREE.BoxGeometry(0.28, 0.18, 0.28), sx, 0.06, D * 0.42);
      pushLocal('darkWood', new THREE.BoxGeometry(0.16, H + 0.35, 0.16), sx, (H + 0.35) * 0.5 - 0.1, -D * 0.42);
      pushLocal('darkWood', new THREE.BoxGeometry(0.16, H - 0.1, 0.16), sx, (H - 0.1) * 0.5 - 0.1, D * 0.42);
    }
    // Cross rafters, enclosed cedar shop counter apron + hanging rear cloth backdrop
    pushLocal('darkWood', new THREE.BoxGeometry(W + 0.2, 0.14, 0.14), 0, H - 0.22, D * 0.42);
    pushLocal('darkWood', new THREE.BoxGeometry(W + 0.16, 0.14, 0.14), 0, H + 0.12, -D * 0.42);
    pushLocal('timber', new THREE.BoxGeometry(W * 0.94, 0.92, D * 0.58), 0, 0.46, D * 0.12);
    pushLocal('darkWood', new THREE.BoxGeometry(W * 1.0, 0.12, D * 0.68), 0, 0.96, D * 0.12);
    pushLocal('darkWood', new THREE.BoxGeometry(W * 0.96, 0.14, 0.08), 0, 0.16, D * 0.42);
    pushLocal(awningBucket, new THREE.BoxGeometry(W * 0.92, 0.85, 0.05), 0, H - 0.42, -D * 0.41);

    // Sloped striped Kirigakure cloth canopy awning + front valance flap!
    pushLocal(awningBucket, new THREE.BoxGeometry(W + 0.52, 0.12, D + 0.82), 0, H + 0.06, 0.05, 0.22);
    pushLocal(awningBucket, new THREE.BoxGeometry(W + 0.52, 0.42, 0.06), 0, H - 0.34, D * 0.5 + 0.38);

    // Market merchandise: slanted seafood/fish display trays, fish silhouettes, drying rack, baskets & lanterns!
    pushLocal('crates', new THREE.BoxGeometry(0.86, 0.28, 0.64), -W * 0.23, 1.16, D * 0.15, 0.18, 0.08);
    pushLocal('crates', new THREE.BoxGeometry(0.84, 0.28, 0.64), W * 0.22, 1.16, D * 0.15, 0.18, -0.06);
    if (stall.kind === 'waterfront') {
      for (const fx of [-W * 0.3, -W * 0.18, W * 0.16, W * 0.28]) {
        pushLocal('stone', new THREE.BoxGeometry(0.14, 0.08, 0.36), fx, 1.32, D * 0.16, 0.18, 0.12);
      }
      pushLocal('bamboo', new THREE.CylinderGeometry(0.032, 0.032, W * 0.8, 6), 0, H - 0.54, D * 0.28, 0, 0, Math.PI * 0.5);
      for (const dx of [-W * 0.2, 0, W * 0.2]) {
        pushLocal('crates', new THREE.BoxGeometry(0.1, 0.34, 0.16), dx, H - 0.74, D * 0.28);
      }
      pushLocal('bamboo', new THREE.CylinderGeometry(0.32, 0.24, 0.52, 9), -W * 0.56, 0.26, D * 0.22);
    }
    pushLocal('crates', new THREE.CylinderGeometry(0.32, 0.34, 0.72, 10), W * 0.58, 0.36, D * 0.18);
    pushLocal('lanternRed', new THREE.SphereGeometry(0.22, 8, 6), -W * 0.34, H - 0.55, D * 0.44);
    pushLocal('lanternWarm', new THREE.SphereGeometry(0.22, 8, 6), W * 0.34, H - 0.55, D * 0.44);
  }

  // =========================================================================
  // 4. ARCHED CONNECTING PEDESTRIAN FOOTBRIDGES
  // =========================================================================
  for (const fb of data.footbridges) {
    setRoot(fb.x, fb.bankY, fb.z, fb.rotY);
    const span = fb.spanM;
    const wid = fb.widthM;
    const rise = fb.archRiseM;
    const segs = 10;
    const segLen = span / segs;

    // Grounded stone bank abutments plunging deep below water on both ends
    for (const endSign of [-1, 1]) {
      pushLocal('stone', new THREE.BoxGeometry(2.6, 5.2, wid + 0.9), endSign * (span * 0.5 + 0.75), -2.4, 0);
      // Carved corner lantern pillar posts (Giboshi iron caps + glowing paper lanterns!)
      for (const side of [-1, 1]) {
        const px = endSign * (span * 0.5 + 0.2);
        const pz = side * (wid * 0.5 + 0.12);
        pushLocal('darkWood', new THREE.BoxGeometry(0.32, 2.35, 0.32), px, 1.18, pz);
        pushLocal('iron', new THREE.BoxGeometry(0.62, 0.14, 0.62), px, 2.42, pz);
        pushLocal('lanternWarm', new THREE.BoxGeometry(0.34, 0.44, 0.34), px, 2.12, pz);
      }
    }

    // Graceful parabolic arched timber deck, curved arch beams & twin balustrades
    for (let s = 0; s < segs; s++) {
      const t0 = s / segs;
      const t1 = (s + 1) / segs;
      const x0 = (t0 - 0.5) * span;
      const x1 = (t1 - 0.5) * span;
      const y0 = 4 * rise * t0 * (1 - t0);
      const y1 = 4 * rise * t1 * (1 - t1);
      const xm = (x0 + x1) * 0.5;
      const ym = (y0 + y1) * 0.5;
      const tiltZ = Math.atan2(y1 - y0, x1 - x0);
      const pieceLen = Math.hypot(x1 - x0, y1 - y0) + 0.08;

      // Arched wooden walkway deck slab
      pushLocal('timber', new THREE.BoxGeometry(pieceLen, 0.32, wid), xm, ym, 0, 0, 0, tiltZ);
      // Deep arched structural bridge girder ribs on both sides
      for (const side of [-1, 1]) {
        const rz = side * (wid * 0.5 - 0.12);
        pushLocal('darkWood', new THREE.BoxGeometry(pieceLen, 0.48, 0.24), xm, ym - 0.24, rz, 0, 0, tiltZ);
        // Top & mid balustrade handrails
        pushLocal('darkWood', new THREE.BoxGeometry(pieceLen, 0.14, 0.16), xm, ym + 1.08, rz, 0, 0, tiltZ);
        pushLocal('timber', new THREE.BoxGeometry(pieceLen, 0.1, 0.12), xm, ym + 0.58, rz, 0, 0, tiltZ);
        // Vertical baluster post
        pushLocal('darkWood', new THREE.BoxGeometry(0.14, 1.1, 0.14), x0, y0 + 0.55, rz);
      }
    }
    // Mid-bridge timber support bents plunging cleanly into canal floor for structural believability
    for (const bx of [-span * 0.24, span * 0.24]) {
      const t = (bx / span) + 0.5;
      const by = 4 * rise * t * (1 - t);
      for (const side of [-1, 1]) {
        pushLocal('darkWood', new THREE.CylinderGeometry(0.18, 0.22, by + 4.4, 8), bx, by - (by + 4.4) * 0.5 - 0.2, side * (wid * 0.38));
      }
    }
  }

  // =========================================================================
  // 5. HANGING STREET LANTERNS & OVERHEAD FESTIVAL LANTERN GARLANDS
  // =========================================================================
  for (const sl of data.streetLanterns) {
    setRoot(sl.x, sl.y, sl.z, sl.rotY);
    // Grounded stone plinth + weathered timber post + projecting iron arm + warm glowing chochin lantern
    pushLocal('stone', new THREE.BoxGeometry(0.54, 0.56, 0.54), 0, 0.22, 0);
    pushLocal('darkWood', new THREE.BoxGeometry(0.2, 3.85, 0.2), 0, 2.08, 0);
    pushLocal('iron', new THREE.BoxGeometry(0.1, 0.1, 1.05), 0, 3.82, 0.44);
    pushLocal('iron', new THREE.BoxGeometry(0.08, 0.08, 0.65), 0, 3.55, 0.25, -0.68);
    pushLocal('iron', new THREE.ConeGeometry(0.32, 0.2, 8), 0, 3.66, 0.88);
    pushLocal('lanternWarm', new THREE.CylinderGeometry(0.21, 0.18, 0.48, 8), 0, 3.36, 0.88);
  }

  for (const g of data.lanternGarlands) {
    const dx = g.endX - g.startX;
    const dz = g.endZ - g.startZ;
    const dist = Math.hypot(dx, dz);
    const angleY = Math.atan2(dz, dx);
    setRoot(g.startX, g.heightY, g.startZ, -angleY);

    // Supporting end poles grounded to street
    pushLocal('darkWood', new THREE.CylinderGeometry(0.12, 0.15, 6.2, 8), 0, -2.9, 0);
    pushLocal('darkWood', new THREE.CylinderGeometry(0.12, 0.15, 6.2, 8), dist, -2.9, 0);

    // Gently sagging catenary cable + hanging warm & red-amber festival paper lanterns!
    const sag = Math.min(1.45, dist * 0.055);
    const cableSegs = 6;
    for (let s = 0; s < cableSegs; s++) {
      const t0 = s / cableSegs;
      const t1 = (s + 1) / cableSegs;
      const x0 = t0 * dist;
      const x1 = t1 * dist;
      const y0 = -4 * sag * t0 * (1 - t0);
      const y1 = -4 * sag * t1 * (1 - t1);
      pushLocal(
        'iron',
        new THREE.BoxGeometry(Math.hypot(x1 - x0, y1 - y0), 0.055, 0.055),
        (x0 + x1) * 0.5,
        (y0 + y1) * 0.5,
        0,
        0,
        0,
        Math.atan2(y1 - y0, x1 - x0),
      );
    }

    for (let l = 0; l < g.lanternCount; l++) {
      const t = (l + 0.5) / g.lanternCount;
      const lx = t * dist;
      const ly = -4 * sag * t * (1 - t) - 0.34;
      pushLocal(l % 2 === 0 ? 'lanternRed' : 'lanternWarm', new THREE.SphereGeometry(0.24, 8, 6), lx, ly, 0);
      pushLocal('iron', new THREE.CylinderGeometry(0.11, 0.11, 0.08, 6), lx, ly + 0.24, 0);
    }
  }

  // =========================================================================
  // 6. VERTICAL PROJECTING JAPANESE SHOP SIGNBOARDS & NOREN CURTAINS
  // =========================================================================
  for (const sign of data.shopSigns) {
    setRoot(sign.x, sign.y, sign.z, sign.rotY);

    // Wrought-iron projecting wall sign bracket
    pushLocal('iron', new THREE.BoxGeometry(0.11, 0.11, 1.55), 0, 1.04, 0.65);
    pushLocal('iron', new THREE.BoxGeometry(0.11, 0.11, 1.55), 0, -1.04, 0.65);

    // Vertical double-sided Japanese kanji signboard mapped cleanly to its atlas tile (0..5)!
    const boardGeo = new THREE.BoxGeometry(0.16, 2.18, 0.96);
    const uvAttr = boardGeo.getAttribute('uv');
    const u0 = sign.signIndex / 6 + 0.004;
    const u1 = (sign.signIndex + 1) / 6 - 0.004;
    for (let k = 0; k < uvAttr.count; k++) {
      const u = uvAttr.getX(k);
      uvAttr.setX(k, u0 + u * (u1 - u0));
    }
    uvAttr.needsUpdate = true;
    pushLocal('shopSign', boardGeo, 0, 0, 0.98);

    // Small warm bracket lantern hanging directly off the tip of the shop sign
    pushLocal('lanternWarm', new THREE.SphereGeometry(0.2, 8, 6), 0, -1.28, 1.18);

    // Traditional split indigo/plum cloth noren valance curtain beneath commercial eaves!
    if (sign.hasNoren) {
      const norenBucket: DetailBucket = sign.signIndex % 2 === 0 ? 'awningIndigo' : 'awningPlum';
      pushLocal('darkWood', new THREE.CylinderGeometry(0.04, 0.04, 2.2, 6), -0.95, -0.78, -0.05, 0, 0, Math.PI * 0.5);
      for (let p = 0; p < 3; p++) {
        pushLocal(norenBucket, new THREE.BoxGeometry(0.64, 0.78, 0.05), -1.62 + p * 0.68, -1.2, -0.04);
      }
    }
  }

  // =========================================================================
  // 7. CANTILEVERED TIMBER & IRON FACADE BALCONIES
  // =========================================================================
  for (const b of data.balconies) {
    setRoot(b.x, b.y, b.z, b.rotY);
    const W = b.widthM;
    const D = b.depthM;

    // Timber balcony floor slab + angled wall corbel brackets
    pushLocal('timber', new THREE.BoxGeometry(W, 0.18, D), 0, 0, D * 0.5);
    for (const bx of [-W * 0.38, 0, W * 0.38]) {
      pushLocal('darkWood', new THREE.BoxGeometry(0.16, 0.24, D * 0.95), bx, -0.22, D * 0.42, -0.32);
    }

    // Balcony handrails & vertical balusters
    pushLocal('darkWood', new THREE.BoxGeometry(W + 0.08, 0.1, 0.12), 0, 0.96, D - 0.06);
    pushLocal('iron', new THREE.BoxGeometry(W, 0.06, 0.06), 0, 0.52, D - 0.06);
    for (const side of [-1, 1]) {
      pushLocal('darkWood', new THREE.BoxGeometry(0.12, 0.1, D), side * (W * 0.5), 0.96, D * 0.5);
    }
    const postN = Math.max(3, Math.round(W / 0.85));
    for (let p = 0; p <= postN; p++) {
      const px = -W * 0.5 + (p / postN) * W;
      pushLocal('darkWood', new THREE.BoxGeometry(0.09, 0.98, 0.09), px, 0.49, D - 0.06);
    }

    // Lush mossy window planter box or draped indigo cloth banner!
    if (b.hasPlanter) {
      pushLocal('timber', new THREE.BoxGeometry(W * 0.44, 0.28, 0.32), -W * 0.2, 0.22, D - 0.22);
      pushLocal('moss', new THREE.SphereGeometry(0.32, 7, 5), -W * 0.2, 0.46, D - 0.22);
    }
    if (b.hasBanner) {
      pushLocal('awningIndigo', new THREE.BoxGeometry(0.76, 1.05, 0.06), W * 0.22, 0.45, D + 0.03);
    }
  }

  // =========================================================================
  // 8. ROOFTOP ARCHITECTURAL DETAILS (Water Tanks, Chimneys, Skylight Vents, Finials)
  // =========================================================================
  for (const rd of data.rooftopDetails) {
    setRoot(rd.x, rd.y, rd.z, rd.rotY);
    const s = rd.scale;

    if (rd.kind === 'waterTank') {
      // Iconic Japanese banded cedar rooftop water tank on dark-steel frame
      pushLocal('timber', new THREE.CylinderGeometry(0.68 * s, 0.72 * s, 1.25 * s, 10), 0, 1.25 * s, 0);
      pushLocal('iron', new THREE.ConeGeometry(0.78 * s, 0.38 * s, 10), 0, 2.04 * s, 0);
      for (const hy of [0.98 * s, 1.52 * s]) {
        pushLocal('iron', new THREE.TorusGeometry(0.72 * s, 0.035 * s, 6, 10), 0, hy, 0, Math.PI * 0.5);
      }
      for (let leg = 0; leg < 4; leg++) {
        const a = (leg / 4) * Math.PI * 2 + Math.PI * 0.25;
        pushLocal('iron', new THREE.BoxGeometry(0.12 * s, 0.72 * s, 0.12 * s), Math.cos(a) * 0.45 * s, 0.32 * s, Math.sin(a) * 0.45 * s);
      }
    } else if (rd.kind === 'chimney') {
      // Stone chimney stack + dark-iron hooded mist vent cowl
      pushLocal('stone', new THREE.BoxGeometry(0.78 * s, 1.65 * s, 0.78 * s), 0, 0.8 * s, 0);
      pushLocal('iron', new THREE.CylinderGeometry(0.24 * s, 0.28 * s, 0.72 * s, 8), 0, 1.92 * s, 0);
      pushLocal('iron', new THREE.ConeGeometry(0.46 * s, 0.28 * s, 8), 0, 2.38 * s, 0);
    } else if (rd.kind === 'skylightVent') {
      // Raised timber & glowing clerestory rooftop skylight cupola
      pushLocal('darkWood', new THREE.BoxGeometry(1.75 * s, 0.72 * s, 1.15 * s), 0, 0.36 * s, 0);
      pushLocal('lanternWarm', new THREE.BoxGeometry(1.52 * s, 0.38 * s, 1.2 * s), 0, 0.42 * s, 0);
      pushLocal('iron', new THREE.BoxGeometry(2.05 * s, 0.16 * s, 1.48 * s), 0, 0.78 * s, 0);
    } else {
      // Rooftop cedar drying trellis & iron mist-vane spire finial
      for (const sx of [-0.65 * s, 0.65 * s]) {
        pushLocal('darkWood', new THREE.BoxGeometry(0.14 * s, 1.45 * s, 0.14 * s), sx, 0.72 * s, 0);
      }
      pushLocal('timber', new THREE.BoxGeometry(1.65 * s, 0.12 * s, 0.14 * s), 0, 1.38 * s, 0);
      pushLocal('awningCream', new THREE.BoxGeometry(1.1 * s, 0.78 * s, 0.05 * s), 0, 0.96 * s, 0);
      pushLocal('iron', new THREE.CylinderGeometry(0.05 * s, 0.08 * s, 2.1 * s, 6), 0.78 * s, 1.25 * s, 0);
    }
  }

  // Merge each bucket into ONE lean draw call!
  const mergedGeos: THREE.BufferGeometry[] = [];
  const defs: Array<{ key: DetailBucket; name: string; mat: THREE.Material; castShadow: boolean }> = [
    { key: 'timber', name: 'Kiri_Waterfront_Timber', mat: timberMat, castShadow: true },
    { key: 'darkWood', name: 'Kiri_Waterfront_DarkWood', mat: darkWoodMat, castShadow: true },
    { key: 'stone', name: 'Kiri_Waterfront_Stone', mat: stoneMat, castShadow: true },
    { key: 'iron', name: 'Kiri_Street_Ironwork', mat: ironMat, castShadow: false },
    { key: 'awningIndigo', name: 'Kiri_Market_Awnings_Indigo', mat: awningIndigoMat, castShadow: true },
    { key: 'awningPlum', name: 'Kiri_Market_Awnings_Plum', mat: awningPlumMat, castShadow: true },
    { key: 'awningCream', name: 'Kiri_Market_Awnings_Cream', mat: awningCreamMat, castShadow: true },
    { key: 'bamboo', name: 'Kiri_Boat_Bamboo_Canopies', mat: bambooMat, castShadow: false },
    { key: 'shopSign', name: 'Kiri_Japanese_Shop_Signs', mat: shopSignMat, castShadow: false },
    { key: 'lanternWarm', name: 'Kiri_Street_Lanterns_Warm', mat: lanternWarmMat, castShadow: false },
    { key: 'lanternRed', name: 'Kiri_Festival_Lanterns_Red', mat: lanternRedMat, castShadow: false },
    { key: 'moss', name: 'Kiri_Balcony_Moss_Planters', mat: mossMat, castShadow: false },
    { key: 'crates', name: 'Kiri_Market_Crates_Barrels', mat: cratesMat, castShadow: true },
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
    mesh.castShadow = d.castShadow;
    mesh.receiveShadow = true;
    group.add(mesh);
  }

  const dispose = () => {
    for (const g of mergedGeos) g.dispose();
    for (const m of materials) m.dispose();
    for (const t of textures) t.dispose();
  };

  return {
    group,
    materials,
    emissiveMaterials,
    stats: {
      dockCount: data.docks.length,
      boatCount: data.boats.length,
      marketStallCount: data.marketStalls.length,
      footbridgeCount: data.footbridges.length,
      streetLanternCount: data.streetLanterns.length,
      shopSignCount: data.shopSigns.length,
      balconyCount: data.balconies.length,
      rooftopDetailCount: data.rooftopDetails.length,
    },
    dispose,
  };
}
