import * as THREE from 'three';
import { KiriMaterialPalette } from '../naruto/kiriMaterials';
import { createMossRooftopCrown } from '../naruto/kiriGeometryHelpers';
import { applyTriplanarRockUVs } from '../naruto/narutoFoliageEngine';
import { OpenWorldTerrain, sampleTerrainHeight } from './openWorldModel';

/**
 * World anchor of the 1:1 Canon Shonen Jump / Naruto Shippuden Mizukage Citadel & Fortress Complex.
 * Seated squarely on the elevated northern radial focal bastion (0, 9.6, -198) overlooking
 * the Grand Esplanade, Grand Canal, concentric radial boulevards, and Land of Water peaks.
 */
export const KIRI_CITADEL_CANON_ORIGIN = {
  x: 0,
  y: 9.6,
  z: -198,
} as const;

export type CanonCylinderCapStyle =
  | 'mossLavenderRim'
  | 'mossWhiteRim'
  | 'blueCollarMoss'
  | 'cobaltDome'
  | 'plumDome'
  | 'paleFlat';

export interface CanonCitadelTowerSpec {
  id: string;
  role: 'foregroundLeft' | 'archFlank' | 'archFoot' | 'midRight' | 'backgroundSkyscraper' | 'farMistySpire';
  /** Local X offset from KIRI_CITADEL_CANON_ORIGIN (meters) */
  lx: number;
  /** Local Z offset from KIRI_CITADEL_CANON_ORIGIN (meters; +Z = South toward camera) */
  lz: number;
  /** Local base Y offset relative to origin (0 = plateau level 9.6m) */
  baseOffsetY: number;
  radius: number;
  height: number;
  capStyle: CanonCylinderCapStyle;
  windowColumns: number;
  windowRows: number;
  tone: 'taupe' | 'pale' | 'warmGrey';
  seed: number;
}

export interface CanonCitadelCottageSpec {
  id: string;
  lx: number;
  lz: number;
  baseOffsetY: number;
  radius: number;
  wallHeight: number;
  roofStyle: 'mossRing' | 'plumRing' | 'blueRing';
  seed: number;
}

export interface CanonRampartWallSpec {
  id: string;
  startX: number;
  startZ: number;
  startTopY: number;
  endX: number;
  endZ: number;
  endTopY: number;
  thickness: number;
  bottomY: number;
  archOpening?: {
    t: number; // 0..1 along wall
    width: number;
    height: number;
  };
}

export interface CanonKarstMonolithSpec {
  id: string;
  lx: number;
  lz: number;
  baseOffsetY: number;
  widthX: number;
  depthZ: number;
  height: number;
  rotY: number;
  seed: number;
  flatMesaTop: boolean;
}

export interface KirigakureCitadelCanonData {
  origin: { x: number; y: number; z: number };
  towers: CanonCitadelTowerSpec[];
  cottages: CanonCitadelCottageSpec[];
  rampartWalls: CanonRampartWallSpec[];
  karstMonoliths: CanonKarstMonolithSpec[];
  foregroundCrag: { lx: number; lz: number; baseOffsetY: number; radius: number; height: number };
  mistLayers: Array<{ lx: number; ly: number; lz: number; width: number; height: number; opacity: number }>;
}

/**
 * Pure deterministic 1:1 Shonen Jump Canon Kirigakure Citadel architectural blueprint.
 * Every tower, arch wall, sloping right rampart, round ring-roofed cottage, foreground crag,
 * misty background blue-domed skyscraper, and sheer karst peak matches the canon Naruto anime
 * establishing shots of Kirigakure's Mizukage Fortress Complex.
 */
export function buildKirigakureCitadelCanonData(): KirigakureCitadelCanonData {
  // -------------------------------------------------------------------------
  // 1. CONTINUOUS SWEEPING FORTRESS CURTAIN RAMPART WALLS
  //    Fused directly to Mizukage Palace central bastion (±13.6m, +11.8m)
  // -------------------------------------------------------------------------
  const rampartWalls: CanonRampartWallSpec[] = [
    // Left Main Curtain Wall with secondary smaller dark arched tunnel portal (unobstructed between L2 & L4!)
    {
      id: 'rampart-left-arch-wing',
      startX: -13.2,
      startZ: 11.4,
      startTopY: 15.8,
      endX: -36.0,
      endZ: 15.8,
      endTopY: 13.6,
      thickness: 3.4,
      bottomY: -10.0,
      archOpening: { t: 0.34, width: 5.4, height: 8.2 },
    },
    // Far-Left Curtain Continuation sweeping behind L2 & L1 into the western cliff
    {
      id: 'rampart-far-left-wing',
      startX: -35.6,
      startZ: 15.8,
      startTopY: 13.6,
      endX: -54.0,
      endZ: 20.5,
      endTopY: 12.2,
      thickness: 3.2,
      bottomY: -10.0,
    },
    // Stepped Inner Left Diagonal Retaining Wall descending in front of the left arch toward main courtyard
    {
      id: 'rampart-left-inner-upper',
      startX: -27.5,
      startZ: 19.6,
      startTopY: 9.2,
      endX: -14.0,
      endZ: 25.5,
      endTopY: 5.8,
      thickness: 2.2,
      bottomY: -9.0,
    },
    {
      id: 'rampart-left-inner-lower',
      startX: -14.0,
      startZ: 25.5,
      startTopY: 5.8,
      endX: -4.2,
      endZ: 29.2,
      endTopY: 3.8,
      thickness: 2.0,
      bottomY: -9.0,
    },
    // Right Main Sloping Diagonal Rampart (3 iconic continuous stepped descents flanking the right hillside!)
    {
      id: 'rampart-right-descent-1',
      startX: 13.2,
      startZ: 11.6,
      startTopY: 16.0,
      endX: 24.8,
      endZ: 21.8,
      endTopY: 10.6,
      thickness: 3.4,
      bottomY: -10.0,
    },
    {
      id: 'rampart-right-descent-2',
      startX: 24.6,
      startZ: 21.6,
      startTopY: 10.6,
      endX: 35.4,
      endZ: 31.2,
      endTopY: 7.4,
      thickness: 3.1,
      bottomY: -10.0,
    },
    {
      id: 'rampart-right-descent-3',
      startX: 35.2,
      startZ: 31.0,
      startTopY: 7.4,
      endX: 49.5,
      endZ: 42.5,
      endTopY: 3.8,
      thickness: 2.9,
      bottomY: -10.0,
    },
    // Rear-Right Return Rampart sweeping backward-right toward the misty eastern valley
    {
      id: 'rampart-right-valley-return',
      startX: 13.6,
      startZ: 8.2,
      startTopY: 14.2,
      endX: 38.5,
      endZ: -5.5,
      endTopY: 10.6,
      thickness: 3.0,
      bottomY: -10.0,
    },
    {
      id: 'rampart-right-valley-outer',
      startX: 38.2,
      startZ: -5.4,
      startTopY: 10.6,
      endX: 58.0,
      endZ: -11.5,
      endTopY: 8.8,
      thickness: 2.8,
      bottomY: -10.0,
    },
  ];

  // -------------------------------------------------------------------------
  // 2. EXACT 1:1 ANIME CYLINDRICAL TOWERS (FOREGROUND, FLANKS & BACKGROUND)
  // -------------------------------------------------------------------------
  const towers: CanonCitadelTowerSpec[] = [
    // L1: Far-left giant wide foreground moss-crowned banded cylinder (tallest on the left!)
    {
      id: 'tower-L1-far-left-giant',
      role: 'foregroundLeft',
      lx: -35.5,
      lz: 30.0,
      baseOffsetY: -2.2,
      radius: 4.9,
      height: 31.5,
      capStyle: 'mossLavenderRim',
      windowColumns: 10,
      windowRows: 12,
      tone: 'taupe',
      seed: 11,
    },
    // L2: Inner-left wide foreground moss-crowned banded cylinder (clear gap to the right exposing the secondary arch!)
    {
      id: 'tower-L2-inner-left',
      role: 'foregroundLeft',
      lx: -26.2,
      lz: 24.0,
      baseOffsetY: -1.6,
      radius: 4.1,
      height: 26.2,
      capStyle: 'mossLavenderRim',
      windowColumns: 10,
      windowRows: 10,
      tone: 'taupe',
      seed: 23,
    },
    // L3: Back-left cylinder peeking over left rampart wall — sloped cobalt-blue dome collar + lush moss crown!
    {
      id: 'tower-L3-back-left-blue-moss',
      role: 'foregroundLeft',
      lx: -26.0,
      lz: 4.0,
      baseOffsetY: 0,
      radius: 4.4,
      height: 30.2,
      capStyle: 'blueCollarMoss',
      windowColumns: 12,
      windowRows: 11,
      tone: 'taupe',
      seed: 37,
    },
    // L4: Iconic tall slender banded cylinder standing right in front of the left side of the main arch!
    {
      id: 'tower-L4-arch-flank-slender',
      role: 'archFlank',
      lx: -10.2,
      lz: 23.2,
      baseOffsetY: -1.2,
      radius: 2.25,
      height: 21.8,
      capStyle: 'mossWhiteRim',
      windowColumns: 8,
      windowRows: 13,
      tone: 'warmGrey',
      seed: 47,
    },
    // F1: Short stubby banded moss-crowned turret seated directly front-right of the colossal archway!
    {
      id: 'tower-F1-arch-foot-stubby',
      role: 'archFoot',
      lx: 2.9,
      lz: 31.5,
      baseOffsetY: -2.2,
      radius: 2.05,
      height: 9.2,
      capStyle: 'mossWhiteRim',
      windowColumns: 8,
      windowRows: 5,
      tone: 'warmGrey',
      seed: 59,
    },

    // Mid-Right Valley Moss-Crowned Cylinders overlooking the right curtain wall (Image 1 exact match!)
    {
      id: 'tower-R1-mid-right-valley',
      role: 'midRight',
      lx: 23.8,
      lz: -5.5,
      baseOffsetY: -1.5,
      radius: 3.3,
      height: 25.2,
      capStyle: 'mossWhiteRim',
      windowColumns: 10,
      windowRows: 11,
      tone: 'taupe',
      seed: 71,
    },
    {
      id: 'tower-R2-far-right-twin-a',
      role: 'midRight',
      lx: 38.5,
      lz: -13.5,
      baseOffsetY: -2.0,
      radius: 3.15,
      height: 26.4,
      capStyle: 'mossWhiteRim',
      windowColumns: 10,
      windowRows: 12,
      tone: 'taupe',
      seed: 83,
    },
    {
      id: 'tower-R3-far-right-twin-b',
      role: 'midRight',
      lx: 46.2,
      lz: -15.8,
      baseOffsetY: -2.0,
      radius: 3.45,
      height: 29.2,
      capStyle: 'mossWhiteRim',
      windowColumns: 10,
      windowRows: 13,
      tone: 'taupe',
      seed: 97,
    },

    // Monumental Background Cylindrical Skyscrapers Rising Out of Thick Valley Mist (framing BOTH flanks of the soaring Citadel!)
    {
      id: 'tower-B1-skyline-left-blue-dome',
      role: 'backgroundSkyscraper',
      lx: -31.5,
      lz: -44.0,
      baseOffsetY: -4.0,
      radius: 6.2,
      height: 49.0,
      capStyle: 'cobaltDome',
      windowColumns: 12,
      windowRows: 16,
      tone: 'taupe',
      seed: 113,
    },
    {
      id: 'tower-B2-skyline-center-left-pale',
      role: 'backgroundSkyscraper',
      lx: -18.5,
      lz: -54.0,
      baseOffsetY: -4.0,
      radius: 5.4,
      height: 45.0,
      capStyle: 'paleFlat',
      windowColumns: 14,
      windowRows: 18,
      tone: 'pale',
      seed: 127,
    },
    {
      id: 'tower-B3-skyline-tallest-blue-dome',
      role: 'backgroundSkyscraper',
      lx: 20.5,
      lz: -48.0,
      baseOffsetY: -4.0,
      radius: 6.4,
      height: 52.0,
      capStyle: 'cobaltDome',
      windowColumns: 12,
      windowRows: 18,
      tone: 'taupe',
      seed: 139,
    },
    {
      id: 'tower-B4-skyline-right-plum-dome',
      role: 'backgroundSkyscraper',
      lx: 32.0,
      lz: -42.0,
      baseOffsetY: -4.0,
      radius: 5.2,
      height: 40.5,
      capStyle: 'plumDome',
      windowColumns: 12,
      windowRows: 14,
      tone: 'warmGrey',
      seed: 151,
    },

    // Far-Right Distant Misty Valley Spire Cluster (seated cleanly in the eastern misty valley!)
    {
      id: 'tower-B5-mist-spire-1',
      role: 'farMistySpire',
      lx: 33.5,
      lz: -28.0,
      baseOffsetY: -6.0,
      radius: 2.6,
      height: 33.0,
      capStyle: 'cobaltDome',
      windowColumns: 8,
      windowRows: 13,
      tone: 'pale',
      seed: 163,
    },
    {
      id: 'tower-B6-mist-spire-2',
      role: 'farMistySpire',
      lx: 40.5,
      lz: -33.0,
      baseOffsetY: -6.0,
      radius: 2.45,
      height: 36.0,
      capStyle: 'paleFlat',
      windowColumns: 8,
      windowRows: 14,
      tone: 'pale',
      seed: 173,
    },
    {
      id: 'tower-B7-mist-spire-3',
      role: 'farMistySpire',
      lx: 48.0,
      lz: -30.0,
      baseOffsetY: -6.0,
      radius: 2.75,
      height: 32.5,
      capStyle: 'cobaltDome',
      windowColumns: 8,
      windowRows: 12,
      tone: 'pale',
      seed: 181,
    },
    {
      id: 'tower-B8-mist-spire-4',
      role: 'farMistySpire',
      lx: 54.5,
      lz: -36.0,
      baseOffsetY: -6.0,
      radius: 2.55,
      height: 37.5,
      capStyle: 'paleFlat',
      windowColumns: 8,
      windowRows: 14,
      tone: 'pale',
      seed: 191,
    },
  ];

  // -------------------------------------------------------------------------
  // 3. EXACT FOREGROUND LOW ROUND RING-ROOFED COTTAGES (C1, C2, C3)
  // -------------------------------------------------------------------------
  const cottages: CanonCitadelCottageSpec[] = [
    // C1: Front-left low round pale-stone cottage with flared shingle ring roof & lush green moss mound (Image 1!)
    {
      id: 'cottage-C1-front-left-moss',
      lx: -19.5,
      lz: 41.5,
      baseOffsetY: 0.5,
      radius: 4.6,
      wallHeight: 3.3,
      roofStyle: 'mossRing',
      seed: 31,
    },
    // C2: Right mossy hillside terrace upper round white cottage with deep plum-maroon ring roof (Image 2!)
    {
      id: 'cottage-C2-right-terrace-plum',
      lx: 20.5,
      lz: 32.5,
      baseOffsetY: 1.4,
      radius: 4.0,
      wallHeight: 3.0,
      roofStyle: 'plumRing',
      seed: 43,
    },
    // C3: Right mossy hillside terrace lower foreground round white cottage with cobalt-blue ring roof (Image 2!)
    {
      id: 'cottage-C3-right-terrace-blue',
      lx: 21.5,
      lz: 44.0,
      baseOffsetY: -1.1,
      radius: 4.2,
      wallHeight: 3.0,
      roofStyle: 'blueRing',
      seed: 53,
    },
  ];

  // -------------------------------------------------------------------------
  // 4. IRREGULAR MULTI-SHOULDER LAND OF WATER COASTAL MOUNTAIN MASSIFS
  //    Broad, craggy asymmetric mountain ridges (NO artificial narrow dark cones!)
  // -------------------------------------------------------------------------
  const karstMonoliths: CanonKarstMonolithSpec[] = [
    // Broad irregular western coastal ridge massif behind L1
    {
      id: 'karst-far-left-cliff',
      lx: -84,
      lz: -54,
      baseOffsetY: -22,
      widthX: 74,
      depthZ: 58,
      height: 64,
      rotY: 0.28,
      seed: 17,
      flatMesaTop: false,
    },
    // Sweeping misty NW mountain shoulder cleanly grounded behind Tower B1 (no detached tips!)
    {
      id: 'karst-back-left-spire',
      lx: -52,
      lz: -76,
      baseOffsetY: -16,
      widthX: 72,
      depthZ: 58,
      height: 70,
      rotY: -0.34,
      seed: 29,
      flatMesaTop: false,
    },
    // Broad asymmetrical center-right layered mountain ridge behind the blue-domed skyline
    {
      id: 'karst-back-right-monolith-a',
      lx: 24,
      lz: -82,
      baseOffsetY: -16,
      widthX: 82,
      depthZ: 62,
      height: 76,
      rotY: 0.19,
      seed: 41,
      flatMesaTop: false,
    },
    // Towering terraced NE massif seamlessly rising out of the misty eastern flank
    {
      id: 'karst-back-right-monolith-b',
      lx: 74,
      lz: -76,
      baseOffsetY: -24,
      widthX: 90,
      depthZ: 68,
      height: 78,
      rotY: -0.22,
      seed: 61,
      flatMesaTop: false,
    },
    // Eastern misty terraced headland blending smoothly into the eastern caldera rim
    {
      id: 'karst-far-right-escarpment',
      lx: 108,
      lz: -56,
      baseOffsetY: -26,
      widthX: 78,
      depthZ: 66,
      height: 64,
      rotY: -0.41,
      seed: 79,
      flatMesaTop: false,
    },
  ];

  // -------------------------------------------------------------------------
  // 5. LAYERED ANIME VALLEY MIST SHEETS (Soft Gaussian-Feathered Planes)
  // -------------------------------------------------------------------------
  const mistLayers = [
    // Luminous white misty moat directly behind the Mizukage dome separating it from B1..B4 skyscrapers!
    { lx: -20, ly: 20, lz: -28, width: 78, height: 26, opacity: 0.72 },
    { lx: 22, ly: 19, lz: -26, width: 80, height: 26, opacity: 0.7 },
    // Dense mist banks swirling around the bases of the giant background skyscrapers & right valley spires
    { lx: 0, ly: 25, lz: -64, width: 138, height: 34, opacity: 0.76 },
    { lx: 40, ly: 16, lz: -32, width: 76, height: 24, opacity: 0.68 },
    // Subtle ground mist drifting inside the colossal archway entrance & foreground knoll ravine
    { lx: 0, ly: 3.6, lz: 15.5, width: 22, height: 8.2, opacity: 0.56 },
    { lx: -26, ly: 4.5, lz: 38.0, width: 34, height: 10.5, opacity: 0.46 },
  ];

  return {
    origin: { ...KIRI_CITADEL_CANON_ORIGIN },
    towers,
    cottages,
    rampartWalls,
    karstMonoliths,
    foregroundCrag: { lx: 9.2, lz: 41.0, baseOffsetY: -3.4, radius: 3.6, height: 12.2 },
    mistLayers,
  };
}

// ============================================================================
// Procedural Anime-Faithful PBR Textures for the 1:1 Kirigakure Citadel Complex
// ============================================================================

function createCanvas2D(w: number, h: number): HTMLCanvasElement | null {
  if (typeof document === 'undefined') return null;
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  return c;
}

/**
 * Generates crisp anime Kirigakure banded cylindrical tower cladding with recessed
 * horizontal concrete ring seams and unmistakable vertical columns of dark rectangular
 * horizontal slit windows (matching L1, L2, L4, B1, B2, B3 in BOTH Shonen Jump screenshots!).
 */
function createCanonTowerFacadeTexture(
  tone: 'taupe' | 'pale' | 'warmGrey',
  cols: number,
  rows: number,
  maxAniso: number,
): { color: THREE.Texture; bump: THREE.Texture } {
  const w = 512;
  const h = 512;
  const col = createCanvas2D(w, h);
  const bmp = createCanvas2D(w, h);
  if (!col || !bmp) {
    const fb = new THREE.DataTexture(new Uint8Array([172, 162, 152, 255]), 1, 1);
    fb.colorSpace = THREE.SRGBColorSpace;
    fb.needsUpdate = true;
    const bf = new THREE.DataTexture(new Uint8Array([128, 128, 128, 255]), 1, 1);
    bf.needsUpdate = true;
    return { color: fb, bump: bf };
  }

  const ctx = col.getContext('2d')!;
  const btx = bmp.getContext('2d')!;

  const palette =
    tone === 'pale'
      ? { top: [212, 212, 208], mid: [194, 194, 190], bot: [168, 170, 168] }
      : tone === 'warmGrey'
        ? { top: [186, 176, 168], mid: [168, 158, 150], bot: [142, 134, 128] }
        : { top: [178, 162, 152], mid: [158, 144, 136], bot: [132, 120, 114] };

  ctx.fillStyle = `rgb(${palette.mid.join(',')})`;
  ctx.fillRect(0, 0, w, h);
  btx.fillStyle = '#888888';
  btx.fillRect(0, 0, w, h);

  const rowH = h / rows;
  const colW = w / cols;

  for (let r = 0; r < rows; r++) {
    const y = r * rowH;
    const shift = ((r * 19) % 11) - 5;
    const grad = ctx.createLinearGradient(0, y, 0, y + rowH);
    grad.addColorStop(0, `rgb(${palette.top[0] + shift}, ${palette.top[1] + shift}, ${palette.top[2] + shift})`);
    grad.addColorStop(0.55, `rgb(${palette.mid[0] + shift}, ${palette.mid[1] + shift}, ${palette.mid[2] + shift})`);
    grad.addColorStop(1, `rgb(${palette.bot[0] + shift}, ${palette.bot[1] + shift}, ${palette.bot[2] + shift})`);
    ctx.fillStyle = grad;
    ctx.fillRect(0, y, w, rowH);

    // Crisp dark horizontal concrete course seam + upper bevel highlight (signature Kirigakure bands!)
    ctx.fillStyle = 'rgba(34, 32, 36, 0.56)';
    ctx.fillRect(0, y, w, Math.max(2, rowH * 0.08));
    ctx.fillStyle = 'rgba(238, 236, 230, 0.28)';
    ctx.fillRect(0, y + Math.max(2, rowH * 0.08), w, Math.max(1.5, rowH * 0.04));

    btx.fillStyle = '#242424';
    btx.fillRect(0, y, w, Math.max(2, rowH * 0.09));
    btx.fillStyle = '#c8c8c8';
    btx.fillRect(0, y + Math.max(2, rowH * 0.09), w, Math.max(1.5, rowH * 0.05));

    // Skip very top & very bottom course for solid parapet/plinth grounding
    if (r === 0 || r === rows - 1) continue;

    // Iconic Kirigakure horizontal dark rectangular recessed slit windows!
    const winH = rowH * 0.3;
    const winY = y + rowH * 0.38;
    const winW = colW * 0.54;
    for (let c = 0; c < cols; c++) {
      const winX = c * colW + (colW - winW) * 0.5;

      // Deep dark recessed stone frame
      ctx.fillStyle = '#181c22';
      ctx.fillRect(winX, winY, winW, winH);

      // Subtle cool-slate interior glass gradient (with tiny rare warm interior glow)
      const isLit = (r * 7 + c * 11) % 19 === 0;
      const wg = ctx.createLinearGradient(winX, winY, winX, winY + winH);
      if (isLit) {
        wg.addColorStop(0, '#5a4d34');
        wg.addColorStop(1, '#988156');
      } else {
        wg.addColorStop(0, '#10151c');
        wg.addColorStop(1, '#263440');
      }
      ctx.fillStyle = wg;
      ctx.fillRect(winX + 1.5, winY + 1.5, Math.max(2, winW - 3), Math.max(2, winH - 3));

      // Crisp pale sill highlight beneath each slit window
      ctx.fillStyle = 'rgba(232, 228, 222, 0.36)';
      ctx.fillRect(winX - 1, winY + winH, winW + 2, Math.max(1.5, rowH * 0.05));

      btx.fillStyle = '#181818';
      btx.fillRect(winX, winY, winW, winH);
    }
  }

  // Subtle vertical rain weathering streaks weeping down the tower concrete
  for (let i = 0; i < 64; i++) {
    const sx = (i * 53 + 17) % w;
    const sy = (i * 71) % (h * 0.7);
    const len = 32 + ((i * 29) % 90);
    const sg = ctx.createLinearGradient(sx, sy, sx, sy + len);
    sg.addColorStop(0, 'rgba(38, 46, 52, 0.22)');
    sg.addColorStop(1, 'rgba(38, 46, 52, 0.0)');
    ctx.fillStyle = sg;
    ctx.fillRect(sx, sy, 2 + (i % 3), len);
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

/**
 * Generates weathered warm-taupe Kirigakure fortress ashlar masonry texture for the sweeping
 * curtain rampart walls so they match the central Mizukage arch bastion seamlessly.
 */
function createCanonFortressWallTexture(maxAniso: number): { color: THREE.Texture; bump: THREE.Texture } {
  const size = 512;
  const col = createCanvas2D(size, size);
  const bmp = createCanvas2D(size, size);
  if (!col || !bmp) {
    const fb = new THREE.DataTexture(new Uint8Array([174, 160, 152, 255]), 1, 1);
    fb.colorSpace = THREE.SRGBColorSpace;
    fb.needsUpdate = true;
    const bf = new THREE.DataTexture(new Uint8Array([128, 128, 128, 255]), 1, 1);
    bf.needsUpdate = true;
    return { color: fb, bump: bf };
  }
  const ctx = col.getContext('2d')!;
  const btx = bmp.getContext('2d')!;

  const baseGrad = ctx.createLinearGradient(0, 0, 0, size);
  baseGrad.addColorStop(0, '#c0b2a8');
  baseGrad.addColorStop(0.55, '#ada098');
  baseGrad.addColorStop(1, '#90857e');
  ctx.fillStyle = baseGrad;
  ctx.fillRect(0, 0, size, size);

  btx.fillStyle = '#888888';
  btx.fillRect(0, 0, size, size);

  const courses = 10;
  const ch = size / courses;
  for (let r = 0; r < courses; r++) {
    const y = r * ch;
    const offset = (r % 2) * 44;
    ctx.fillStyle = 'rgba(42, 38, 40, 0.34)';
    ctx.fillRect(0, y, size, 2.5);
    ctx.fillStyle = 'rgba(238, 232, 226, 0.22)';
    ctx.fillRect(0, y + 2.5, size, 1.5);
    btx.fillStyle = '#363636';
    btx.fillRect(0, y, size, 3);

    for (let x = offset; x < size; x += 88) {
      const v = ((r * 17 + x * 7) % 14) - 7;
      ctx.fillStyle = `rgba(${176 + v}, ${164 + v}, ${156 + v}, 0.24)`;
      ctx.fillRect(x + 2, y + 3, 84, ch - 5);
      ctx.fillStyle = 'rgba(40, 38, 42, 0.24)';
      ctx.fillRect(x, y + 2, 2, ch - 2);
      btx.fillStyle = '#525252';
      btx.fillRect(x, y + 2, 2, ch - 2);
    }
  }

  // Soft vertical moisture weathering streaks
  for (let i = 0; i < 56; i++) {
    const sx = (i * 67 + 13) % size;
    const sy = (i * 41) % (size * 0.7);
    const len = 36 + (i % 5) * 26;
    const g = ctx.createLinearGradient(sx, sy, sx, sy + len);
    g.addColorStop(0, i % 3 === 0 ? 'rgba(64, 82, 66, 0.16)' : 'rgba(46, 52, 58, 0.18)');
    g.addColorStop(1, 'rgba(46, 52, 58, 0)');
    ctx.fillStyle = g;
    ctx.fillRect(sx, sy, 3 + (i % 3), len);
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
 * Generates a soft feathered Gaussian anime mist ribbon texture (zero harsh geometric edges!).
 */
function createSoftAnimeMistTexture(): THREE.Texture {
  const c = createCanvas2D(256, 128);
  if (!c) {
    const fb = new THREE.DataTexture(new Uint8Array([226, 236, 240, 180]), 1, 1);
    fb.colorSpace = THREE.SRGBColorSpace;
    fb.needsUpdate = true;
    return fb;
  }
  const ctx = c.getContext('2d')!;
  ctx.clearRect(0, 0, 256, 128);

  // Layered soft misty cloud puffs across the horizontal ribbon with smooth alpha fade to all 4 edges
  const puffs = [
    [128, 72, 118, 48, 0.56],
    [76, 78, 70, 38, 0.44],
    [182, 76, 68, 38, 0.44],
    [104, 58, 62, 32, 0.36],
    [154, 56, 60, 32, 0.36],
  ];
  for (const [cx, cy, rx, ry, a] of puffs) {
    ctx.save();
    ctx.translate(cx, cy);
    ctx.scale(1, ry / rx);
    const g = ctx.createRadialGradient(0, 0, rx * 0.08, 0, 0, rx);
    g.addColorStop(0, `rgba(228, 238, 242, ${a})`);
    g.addColorStop(0.52, `rgba(216, 229, 235, ${a * 0.58})`);
    g.addColorStop(1, 'rgba(210, 224, 232, 0)');
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(0, 0, rx, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.ClampToEdgeWrapping;
  tex.wrapT = THREE.ClampToEdgeWrapping;
  tex.needsUpdate = true;
  return tex;
}

/**
 * Builds a single solid sloping battered fortress curtain wall segment connecting (startX, startZ)
 * to (endX, endZ) with top coping ledge, optional carved semicircular arched tunnel opening, and
 * deep subterranean grounding down to `bottomY`.
 */
function buildSlopingRampartSegment(
  spec: CanonRampartWallSpec,
  wallMat: THREE.Material,
  copingMat: THREE.Material,
  voidMat: THREE.Material,
  disposables: THREE.BufferGeometry[],
): THREE.Group {
  const g = new THREE.Group();
  g.name = `Canon_${spec.id}`;

  const dx = spec.endX - spec.startX;
  const dz = spec.endZ - spec.startZ;
  const length = Math.hypot(dx, dz);
  const angleY = Math.atan2(dz, dx);

  // Build 2D elevation silhouette (x along wall 0..length, y = bottomY..topY)
  const shape = new THREE.Shape();
  shape.moveTo(0, spec.bottomY);
  if (spec.archOpening) {
    const ax = spec.archOpening.t * length;
    const hw = spec.archOpening.width * 0.5;
    const springY = Math.max(0.5, spec.archOpening.height - hw);
    shape.lineTo(ax - hw, spec.bottomY);
    shape.lineTo(ax - hw, springY);
    shape.absarc(ax, springY, hw, Math.PI, 0, true);
    shape.lineTo(ax + hw, spec.bottomY);
  }
  shape.lineTo(length, spec.bottomY);
  shape.lineTo(length, spec.endTopY);
  shape.lineTo(0, spec.startTopY);
  shape.closePath();

  const geo = new THREE.ExtrudeGeometry(shape, {
    depth: spec.thickness,
    bevelEnabled: true,
    bevelThickness: 0.08,
    bevelSize: 0.06,
    bevelSegments: 2,
    curveSegments: 20,
  });
  geo.translate(0, 0, -spec.thickness * 0.5);

  // World-scale planar stone UVs
  const pos = geo.getAttribute('position');
  const uv = geo.getAttribute('uv');
  for (let i = 0; i < pos.count; i++) {
    uv.setXY(i, pos.getX(i) * 0.08, pos.getY(i) * 0.09);
  }
  uv.needsUpdate = true;
  geo.computeVertexNormals();
  disposables.push(geo);

  const wallMesh = new THREE.Mesh(geo, wallMat);
  wallMesh.castShadow = true;
  wallMesh.receiveShadow = true;
  g.add(wallMesh);

  // Dark recessed arch tunnel interior backing + pale stone arch trim ring
  if (spec.archOpening) {
    const ax = spec.archOpening.t * length;
    const hw = spec.archOpening.width * 0.5;
    const springY = Math.max(0.5, spec.archOpening.height - hw);
    const vShape = new THREE.Shape();
    vShape.moveTo(-hw + 0.04, spec.bottomY);
    vShape.lineTo(hw - 0.04, spec.bottomY);
    vShape.lineTo(hw - 0.04, springY);
    vShape.absarc(0, springY, hw - 0.04, 0, Math.PI, false);
    vShape.closePath();
    const vGeo = new THREE.ExtrudeGeometry(vShape, {
      depth: spec.thickness * 0.72,
      bevelEnabled: false,
      curveSegments: 18,
    });
    vGeo.translate(ax, 0, -spec.thickness * 0.42);
    disposables.push(vGeo);
    const voidMesh = new THREE.Mesh(vGeo, voidMat);
    voidMesh.castShadow = false;
    voidMesh.receiveShadow = false;
    g.add(voidMesh);

    const archRingGeo = new THREE.TorusGeometry(hw + 0.22, 0.24, 8, 22, Math.PI);
    disposables.push(archRingGeo);
    const archRing = new THREE.Mesh(archRingGeo, copingMat);
    archRing.position.set(ax, springY, spec.thickness * 0.5 + 0.06);
    archRing.castShadow = true;
    archRing.receiveShadow = true;
    g.add(archRing);
  }

  // Pale sloping concrete coping cap running cleanly along the top crest of the rampart wall!
  const topDx = length;
  const topDy = spec.endTopY - spec.startTopY;
  const topLen = Math.hypot(topDx, topDy);
  const slopeAng = Math.atan2(topDy, topDx);
  const capGeo = new THREE.BoxGeometry(topLen + 0.35, 0.52, spec.thickness + 0.42);
  disposables.push(capGeo);
  const capMesh = new THREE.Mesh(capGeo, copingMat);
  capMesh.position.set(length * 0.5, (spec.startTopY + spec.endTopY) * 0.5 + 0.16, 0);
  capMesh.rotation.z = slopeAng;
  capMesh.castShadow = true;
  capMesh.receiveShadow = true;
  g.add(capMesh);

  g.position.set(spec.startX, 0, spec.startZ);
  g.rotation.y = -angleY;
  return g;
}

/**
 * Builds an exact 1:1 Shonen Jump Kirigakure banded cylindrical tower with crisp recessed
 * slit windows, matching parapet rim collar, and authentic dome/moss crown!
 */
function buildCanonCylinderTower(
  spec: CanonCitadelTowerSpec,
  facadeMat: THREE.Material,
  palette: KiriMaterialPalette,
  lavenderRimMat: THREE.Material,
  whiteRimMat: THREE.Material,
  cobaltCapMat: THREE.Material,
  plumCapMat: THREE.Material,
  disposables: THREE.BufferGeometry[],
): THREE.Group {
  const g = new THREE.Group();
  g.name = `Canon_${spec.id}`;

  const segs = spec.role === 'farMistySpire' ? 18 : 28;
  // Extend deep subterranean foundation skirt so foreground AND distant mountain-slope towers NEVER show a base gap
  const skirtH = spec.role === 'backgroundSkyscraper' || spec.role === 'farMistySpire' ? 24.0 : 9.0;
  const totalShaftH = spec.height + skirtH;
  const shaftGeo = new THREE.CylinderGeometry(spec.radius * 0.985, spec.radius * 1.02, totalShaftH, segs, 1, false);
  disposables.push(shaftGeo);
  const shaft = new THREE.Mesh(shaftGeo, facadeMat);
  shaft.position.y = spec.baseOffsetY + spec.height * 0.5 - skirtH * 0.5;
  shaft.castShadow = spec.role !== 'farMistySpire';
  shaft.receiveShadow = true;
  g.add(shaft);

  const topY = spec.baseOffsetY + spec.height;

  // Raised concrete parapet band rings & authentic anime roof caps
  if (spec.capStyle === 'mossLavenderRim' || spec.capStyle === 'mossWhiteRim') {
    const rimMat = spec.capStyle === 'mossLavenderRim' ? lavenderRimMat : whiteRimMat;
    const collarGeo = new THREE.CylinderGeometry(spec.radius * 1.06, spec.radius * 1.03, 1.35, segs);
    disposables.push(collarGeo);
    const collar = new THREE.Mesh(collarGeo, rimMat);
    collar.position.y = topY + 0.55;
    collar.castShadow = true;
    collar.receiveShadow = true;
    g.add(collar);

    const lipGeo = new THREE.TorusGeometry(spec.radius * 1.06, 0.14, 8, segs);
    disposables.push(lipGeo);
    const lip = new THREE.Mesh(lipGeo, palette.steelDark);
    lip.rotation.x = Math.PI / 2;
    lip.position.y = topY - 0.08;
    g.add(lip);

    // Dense, lush Kirigakure rounded forest/moss shrub crown spilling over the parapet rim!
    const moss = createMossRooftopCrown(palette, spec.radius * 1.05, spec.radius * 0.72, spec.seed);
    moss.position.y = topY + 1.08;
    g.add(moss);
  } else if (spec.capStyle === 'blueCollarMoss') {
    // Sloped ribbed cobalt-blue dome collar topped with a lush green moss crown (Tower L3 in Image 2!)
    const collarPts = [
      new THREE.Vector2(spec.radius * 0.82, 0),
      new THREE.Vector2(spec.radius * 1.12, 0),
      new THREE.Vector2(spec.radius * 1.08, 0.8),
      new THREE.Vector2(spec.radius * 0.94, 2.2),
      new THREE.Vector2(spec.radius * 0.8, 2.65),
    ];
    const collarGeo = new THREE.LatheGeometry(collarPts, segs);
    collarGeo.computeVertexNormals();
    disposables.push(collarGeo);
    const collar = new THREE.Mesh(collarGeo, cobaltCapMat);
    collar.position.y = topY - 0.1;
    collar.castShadow = true;
    collar.receiveShadow = true;
    g.add(collar);

    const moss = createMossRooftopCrown(palette, spec.radius * 0.88, spec.radius * 0.58, spec.seed);
    moss.position.y = topY + 2.35;
    g.add(moss);
  } else if (spec.capStyle === 'cobaltDome' || spec.capStyle === 'plumDome') {
    // Broad ribbed cobalt-blue or muted plum dome cap crowning monumental background cylinders (B1, B3, B4!)
    const capH = spec.radius * 1.25;
    const domePts = [
      new THREE.Vector2(0.05, 0),
      new THREE.Vector2(spec.radius * 1.12, 0),
      new THREE.Vector2(spec.radius * 1.14, capH * 0.14),
      new THREE.Vector2(spec.radius * 1.04, capH * 0.44),
      new THREE.Vector2(spec.radius * 0.86, capH * 0.78),
      new THREE.Vector2(spec.radius * 0.62, capH * 0.96),
      new THREE.Vector2(0.05, capH),
    ];
    const domeGeo = new THREE.LatheGeometry(domePts, segs);
    domeGeo.computeVertexNormals();
    disposables.push(domeGeo);
    const dome = new THREE.Mesh(domeGeo, spec.capStyle === 'cobaltDome' ? cobaltCapMat : plumCapMat);
    dome.position.y = topY - 0.15;
    dome.castShadow = false;
    dome.receiveShadow = true;
    g.add(dome);
  } else {
    // Pale flat-crowned chamfered parapet (Tower B2 & misty distant spires)
    const capGeo = new THREE.CylinderGeometry(spec.radius * 1.03, spec.radius * 1.05, 1.4, segs);
    disposables.push(capGeo);
    const cap = new THREE.Mesh(capGeo, whiteRimMat);
    cap.position.y = topY + 0.6;
    g.add(cap);
  }

  g.position.set(spec.lx, 0, spec.lz);
  return g;
}

/**
 * Builds an exact 1:1 foreground low round Kirigakure cottage pod (C1 moss-crowned,
 * C2 plum ring-roofed, C3 cobalt-blue ring-roofed).
 */
function buildCanonRoundCottage(
  spec: CanonCitadelCottageSpec,
  palette: KiriMaterialPalette,
  cobaltCapMat: THREE.Material,
  plumCapMat: THREE.Material,
  thatchRingMat: THREE.Material,
  disposables: THREE.BufferGeometry[],
): THREE.Group {
  const g = new THREE.Group();
  g.name = `Canon_${spec.id}`;

  const segs = 28;
  // Grounded deep foundation drum extending 5m downward so cottage sits flush into mossy knolls
  const foundGeo = new THREE.CylinderGeometry(spec.radius * 1.03, spec.radius * 1.07, 5.4, segs);
  disposables.push(foundGeo);
  const found = new THREE.Mesh(foundGeo, palette.concreteDark);
  found.position.y = spec.baseOffsetY - 2.5;
  found.receiveShadow = true;
  g.add(found);

  // Clean pale-white round cottage wall drum
  const wallGeo = new THREE.CylinderGeometry(spec.radius, spec.radius * 1.02, spec.wallHeight, segs);
  disposables.push(wallGeo);
  const wall = new THREE.Mesh(wallGeo, palette.concreteLight);
  wall.position.y = spec.baseOffsetY + spec.wallHeight * 0.5;
  wall.castShadow = true;
  wall.receiveShadow = true;
  g.add(wall);

  // Small dark horizontal rectangular base windows wrapping the round cottage wall
  const winCount = 10;
  const winGeo = new THREE.BoxGeometry(0.95, 0.72, 0.22);
  disposables.push(winGeo);
  for (let i = 0; i < winCount; i++) {
    const ang = (i / winCount) * Math.PI * 2 + 0.18;
    const wm = new THREE.Mesh(winGeo, palette.portalVoid);
    wm.position.set(
      Math.sin(ang) * (spec.radius + 0.02),
      spec.baseOffsetY + spec.wallHeight * 0.44,
      Math.cos(ang) * (spec.radius + 0.02),
    );
    wm.rotation.y = ang;
    g.add(wm);
  }

  const roofBaseY = spec.baseOffsetY + spec.wallHeight;

  // Iconic flared circular ring roof with recessed flat/mossy center (exact match to C1, C2, C3!)
  const ringPts = [
    new THREE.Vector2(spec.radius * 0.66, 0.92),
    new THREE.Vector2(spec.radius * 0.74, 1.52),
    new THREE.Vector2(spec.radius * 0.94, 1.44),
    new THREE.Vector2(spec.radius * 1.15, 0.45),
    new THREE.Vector2(spec.radius * 1.16, 0.0),
    new THREE.Vector2(spec.radius * 0.98, -0.05),
  ];
  const ringGeo = new THREE.LatheGeometry(ringPts, segs);
  ringGeo.computeVertexNormals();
  disposables.push(ringGeo);

  const ringMat =
    spec.roofStyle === 'plumRing'
      ? plumCapMat
      : spec.roofStyle === 'blueRing'
        ? cobaltCapMat
        : thatchRingMat;
  const ringMesh = new THREE.Mesh(ringGeo, ringMat);
  ringMesh.position.y = roofBaseY - 0.08;
  ringMesh.castShadow = true;
  ringMesh.receiveShadow = true;
  g.add(ringMesh);

  if (spec.roofStyle === 'mossRing') {
    // Lush mounded green moss garden filling the roof center (C1 in Image 1!)
    const moss = createMossRooftopCrown(palette, spec.radius * 0.84, spec.radius * 0.56, spec.seed);
    moss.position.y = roofBaseY + 1.05;
    g.add(moss);
  } else {
    // Pale flat recessed terrace deck inside the plum/blue ring collar (C2 & C3 in Image 2!)
    const deckGeo = new THREE.CylinderGeometry(spec.radius * 0.72, spec.radius * 0.72, 0.32, segs);
    disposables.push(deckGeo);
    const deck = new THREE.Mesh(deckGeo, palette.concreteLight);
    deck.position.y = roofBaseY + 1.02;
    deck.receiveShadow = true;
    g.add(deck);
  }

  g.position.set(spec.lx, 0, spec.lz);
  return g;
}

/**
 * Deterministic multi-octave 2D ridged multifractal noise for sharp alpine arêtes & mountain gullies.
 */
function mountainNoise2D(x: number, z: number, seed: number): number {
  const n1 = Math.sin(x * 1.15 + seed * 1.7) * Math.cos(z * 1.25 - seed * 0.9);
  const n2 = Math.sin(x * 2.4 - z * 1.9 + seed * 3.1) * 0.5;
  const n3 = Math.cos(x * 4.3 + z * 3.7 - seed * 2.3) * 0.25;
  return (n1 + n2 + n3) / 1.75;
}

function mountainRidged2D(x: number, z: number, seed: number): number {
  let sum = 0;
  let amp = 0.58;
  let freq = 1.0;
  let norm = 0;
  let weight = 1.0;
  for (let o = 0; o < 4; o++) {
    const n = mountainNoise2D(x * freq, z * freq, seed + o * 11.3);
    let r = 1.0 - Math.abs(n);
    r = r * r * weight;
    weight = Math.max(0.25, Math.min(1.0, r * 1.75));
    sum += r * amp;
    norm += amp;
    freq *= 2.08;
    amp *= 0.48;
  }
  return sum / Math.max(0.001, norm);
}

/**
 * Generates a seamless procedural stratified coastal granite/basalt rock texture & bump map
 * with fine fracture striations (eliminating smooth striped melon/cone rock surfaces!).
 */
function createStratifiedMountainRockTextures(maxAniso: number): {
  color: THREE.CanvasTexture;
  bump: THREE.CanvasTexture;
} {
  const size = 256;
  const cCanvas = document.createElement('canvas');
  const bCanvas = document.createElement('canvas');
  cCanvas.width = bCanvas.width = size;
  cCanvas.height = bCanvas.height = size;
  const cCtx = cCanvas.getContext('2d');
  const bCtx = bCanvas.getContext('2d');

  if (cCtx && bCtx) {
    const cImg = cCtx.createImageData(size, size);
    const bImg = bCtx.createImageData(size, size);
    for (let y = 0; y < size; y++) {
      const v = (y / size) * Math.PI * 2;
      for (let x = 0; x < size; x++) {
        const u = (x / size) * Math.PI * 2;
        // Seamless tileable geological strata + diagonal fracture cracks + fine stone grain
        const warp = Math.sin(u * 2 + Math.cos(v * 2) * 1.4) * 0.45 + Math.cos(u * 3 - v * 2) * 0.28;
        const strata = Math.sin(v * 7 + warp * 2.1) * 0.5 + Math.sin(v * 15 - u * 2 + warp) * 0.25;
        const crack = Math.pow(Math.abs(Math.sin(u * 4 + v * 3 + warp * 1.5)), 0.35);
        const grain =
          Math.sin(x * 0.73 + y * 1.19) * Math.cos(x * 1.41 - y * 0.87) * 0.12 +
          Math.sin(x * 2.1 - y * 1.7) * 0.06;

        const tone = THREE.MathUtils.clamp(0.76 + strata * 0.11 + (crack - 0.65) * 0.16 + grain, 0.48, 0.98);
        const bumpVal = THREE.MathUtils.clamp(0.5 + strata * 0.24 + (crack - 0.5) * 0.32 + grain * 0.8, 0, 1);

        const idx = (y * size + x) * 4;
        // Neutral cool limestone-granite albedo so vertex colors drive biome tints cleanly
        cImg.data[idx] = Math.round(tone * 238);
        cImg.data[idx + 1] = Math.round(tone * 242);
        cImg.data[idx + 2] = Math.round(tone * 245);
        cImg.data[idx + 3] = 255;

        const bv = Math.round(bumpVal * 255);
        bImg.data[idx] = bv;
        bImg.data[idx + 1] = bv;
        bImg.data[idx + 2] = bv;
        bImg.data[idx + 3] = 255;
      }
    }
    cCtx.putImageData(cImg, 0, 0);
    bCtx.putImageData(bImg, 0, 0);
  }

  const color = new THREE.CanvasTexture(cCanvas);
  color.colorSpace = THREE.SRGBColorSpace;
  color.wrapS = color.wrapT = THREE.RepeatWrapping;
  color.anisotropy = maxAniso;
  color.needsUpdate = true;

  const bump = new THREE.CanvasTexture(bCanvas);
  bump.wrapS = bump.wrapT = THREE.RepeatWrapping;
  bump.anisotropy = maxAniso;
  bump.needsUpdate = true;

  return { color, bump };
}

/**
 * Builds an authentic, jagged Land of Water coastal mountain massif sculpted from a continuous
 * ridged-multifractal mountain heightfield skirt (ZERO polar-pinched spheres or smooth gumdrop hills!)
 * with sharp arête ridges, asymmetric cliff faces, carved erosion gullies, tri-planar rock strata UVs,
 * and post-normal slope + curvature geological vertex shading!
 */
function buildSheerKarstMonolith(
  spec: CanonKarstMonolithSpec,
  karstMat: THREE.Material,
  disposables: THREE.BufferGeometry[],
): THREE.Group {
  const g = new THREE.Group();
  g.name = `Canon_${spec.id}`;

  const segsX = 42;
  const segsZ = 36;
  const spanX = spec.widthX * 1.42;
  const spanZ = spec.depthZ * 1.42;
  const geo = new THREE.PlaneGeometry(spanX, spanZ, segsX, segsZ);
  geo.rotateX(-Math.PI / 2);

  const pos = geo.getAttribute('position');
  const seed = spec.seed;

  // Deterministic asymmetric twin-peak + diagonal ridge backbone inside each massif
  const ridgeAng = ((seed % 5) - 2) * 0.24;
  const cosA = Math.cos(ridgeAng);
  const sinA = Math.sin(ridgeAng);
  const secSide = seed % 2 === 0 ? 1 : -1;
  const heights = new Float32Array(pos.count);

  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i);
    const z = pos.getZ(i);

    // Normalized rotated coordinates along the mountain's primary ridge spine
    const rx = (x * cosA - z * sinA) / (spec.widthX * 0.56);
    const rz = (x * sinA + z * cosA) / (spec.depthZ * 0.52);

    // Primary sharp coastal ridge peak + asymmetric flanking shoulder peak + forward rocky spur
    const mainD = Math.hypot(rx * 0.88, rz * 1.05);
    const shoulderD = Math.hypot((rx - secSide * 0.48) * 1.15, (rz - 0.16) * 1.25);
    const spurD = Math.hypot((rx + secSide * 0.44) * 1.22, (rz - 0.28) * 1.18);

    // Steep cliff-face asymmetry on the south/village-facing aspect vs sweeping talus back slope
    const mainEnv = Math.max(0, 1 - Math.pow(mainD, 1.48));
    const shoulderEnv = Math.max(0, 1 - Math.pow(shoulderD, 1.55)) * 0.72;
    const spurEnv = Math.max(0, 1 - Math.pow(spurD, 1.62)) * 0.52;

    // Smooth max union of ridge lobes so the massif forms one cohesive craggy mountain range
    const baseEnv = Math.max(mainEnv, shoulderEnv, spurEnv);
    const perimeterFade = 1 - THREE.MathUtils.smoothstep(Math.hypot(x / (spanX * 0.48), z / (spanZ * 0.48)), 0.76, 1.0);

    if (baseEnv <= 0.001 || perimeterFade <= 0.001) {
      heights[i] = 0;
      pos.setY(i, 0);
      continue;
    }

    // Ridged multifractal alpine arêtes + diagonal erosion gullies + stepped horizontal rock strata
    const ridgeMain = mountainRidged2D(rx * 1.65 + 1.4, rz * 1.65 - 0.8, seed * 1.3);
    const ridgeFine = mountainRidged2D(rx * 3.4 - 2.1, rz * 3.4 + 1.7, seed * 2.7 + 5.1);
    const gullyCarve = Math.abs(mountainNoise2D(rx * 2.8 + rz * 1.1, rz * 2.6 - rx * 1.2, seed + 9.4));

    // Combine broad mountain mass with sharp angular ridges & carved ravines
    const sculpted =
      Math.pow(baseEnv, 0.88) *
      (0.56 + ridgeMain * 0.44 + ridgeFine * 0.16 - gullyCarve * 0.14 * (1 - baseEnv * 0.5));

    // Geological horizontal strata rock ledges
    const rawH = Math.max(0, sculpted * spec.height * perimeterFade);
    const strataLedge = Math.sin(rawH * 0.34 + ridgeMain * 2.5) * 1.15 * Math.min(1, rawH / 16);
    const h = Math.max(0, rawH + strataLedge);

    // Gentle organic crag lean (avoid strong per-vertex XY shear that creates visible grid diagonal facets)
    const shearX = (ridgeMain - 0.5) * 0.85 * Math.min(1, h / (spec.height * 0.65)) * perimeterFade;
    const shearZ = (gullyCarve - 0.5) * 0.72 * Math.min(1, h / (spec.height * 0.65)) * perimeterFade;

    heights[i] = h;
    pos.setXYZ(i, x + shearX, h, z + shearZ);
  }

  pos.needsUpdate = true;
  geo.computeVertexNormals();
  // World-aligned tri-planar UVs ensure crisp rock strata with ZERO polar stretching
  applyTriplanarRockUVs(geo, 0.036);

  // Post-normal geological vertex coloring: slope + gully curvature + elevation mist gradation!
  const normAttr = geo.getAttribute('normal');
  const cols = segsX + 1;
  const rows = segsZ + 1;
  const colors = new Float32Array(pos.count * 3);

  const cForestDeep = new THREE.Color(0x253e34); // Deep misty coastal cedar-pine foliage on lower benches
  const cMossSlope = new THREE.Color(0x3a5246); // Weathered rain-soaked heather & hillside moss
  const cCliffDark = new THREE.Color(0x354450); // Shaded dark slate-basalt cliff rock & gullies
  const cCliffSlate = new THREE.Color(0x556775); // Exposed weathered coastal granite cliff face
  const cRidgeMist = new THREE.Color(0x7c8f9c); // High sunlit silver-slate misty mountain ridge
  const tmpColor = new THREE.Color();

  for (let iz = 0; iz < rows; iz++) {
    for (let ix = 0; ix < cols; ix++) {
      const i = iz * cols + ix;
      const h = heights[i];
      const hNorm = THREE.MathUtils.clamp(h / Math.max(1, spec.height), 0, 1);
      const ny = Math.max(0, normAttr.getY(i)); // 1 = flat shelf, 0 = sheer vertical cliff

      // Local Laplacian curvature (>0 = sharp convex ridge crest, <0 = concave shaded gully)
      const hL = heights[iz * cols + Math.max(0, ix - 1)];
      const hR = heights[iz * cols + Math.min(cols - 1, ix + 1)];
      const hU = heights[Math.max(0, iz - 1) * cols + ix];
      const hD = heights[Math.min(rows - 1, iz + 1) * cols + ix];
      const curvature = THREE.MathUtils.clamp((h - (hL + hR + hU + hD) * 0.25) * 0.22, -1, 1);

      // Rock exposure increases strongly on steep cliffs (low ny) and high elevations
      const cliffMask = THREE.MathUtils.clamp(
        THREE.MathUtils.smoothstep(1 - ny, 0.24, 0.58) * 0.92 + THREE.MathUtils.smoothstep(hNorm, 0.52, 0.9) * 0.65,
        0,
        1,
      );

      // Base vegetation tone on forested/mossy shoulders
      tmpColor.copy(cForestDeep).lerp(cMossSlope, THREE.MathUtils.clamp(hNorm * 1.15 + curvature * 0.25, 0, 1));

      // Blend exposed stratified coastal granite onto cliffs & high ridges
      const rockTone = new THREE.Color().copy(cCliffDark).lerp(
        cCliffSlate,
        THREE.MathUtils.clamp(0.45 + hNorm * 0.4 + curvature * 0.38, 0, 1),
      );
      tmpColor.lerp(rockTone, cliffMask);

      // Atmospheric pale mist-washed limestone highlight along high serrated ridge spines
      const crestHighlight = THREE.MathUtils.smoothstep(hNorm, 0.58, 0.96) * (0.45 + Math.max(0, curvature) * 0.55);
      tmpColor.lerp(cRidgeMist, THREE.MathUtils.clamp(crestHighlight, 0, 0.78));

      // Concave gully ambient shadow + subtle horizontal geological strata tinting
      const strataBand = 0.95 + Math.sin(h * 0.42 + seed) * 0.05;
      const gullyAO = 1.0 + Math.min(0, curvature) * 0.24 + Math.max(0, curvature) * 0.09;
      const shade = strataBand * gullyAO;

      colors[i * 3] = Math.min(1, tmpColor.r * shade);
      colors[i * 3 + 1] = Math.min(1, tmpColor.g * shade);
      colors[i * 3 + 2] = Math.min(1, tmpColor.b * shade);
    }
  }

  geo.setAttribute('color', new THREE.BufferAttribute(colors, 3));
  disposables.push(geo);

  const rock = new THREE.Mesh(geo, karstMat);
  rock.castShadow = false;
  rock.receiveShadow = true;
  g.add(rock);

  g.position.set(spec.lx, spec.baseOffsetY, spec.lz);
  g.rotation.y = spec.rotY;
  return g;
}

export interface KirigakureCitadelCanonMeshes {
  group: THREE.Group;
  materials: THREE.Material[];
  dispose: () => void;
}

/**
 * Builds the complete 1:1 Shonen Jump Canon Kirigakure Mizukage Citadel & Fortress Complex
 * (sweeping curtain rampart walls with left arch & right 3-step descent, all 16 canon cylindrical
 * towers, 3 foreground round ring-roofed cottages, mossy terraced knolls, jagged foreground crag,
 * towering sheer karst peaks, and soft Gaussian valley mist curtains) anchored at KIRI_CITADEL_CANON_ORIGIN.
 */
export function buildKirigakureCitadelCanonMeshes(
  terrain: OpenWorldTerrain,
  palette: KiriMaterialPalette,
  maxAniso = 8,
): KirigakureCitadelCanonMeshes {
  const data = buildKirigakureCitadelCanonData();
  const group = new THREE.Group();
  group.name = 'Kirigakure_Citadel_1to1_Canon_Complex';

  const anchorY = sampleTerrainHeight(terrain, data.origin.x, data.origin.z);
  group.position.set(data.origin.x, anchorY, data.origin.z);

  const geometries: THREE.BufferGeometry[] = [];
  const textures: THREE.Texture[] = [];
  const materials: THREE.Material[] = [];

  // Shared anime-calibrated materials for the 1:1 Citadel Complex
  const wallTex = createCanonFortressWallTexture(maxAniso);
  textures.push(wallTex.color, wallTex.bump);

  const rampartWallMat = new THREE.MeshStandardMaterial({
    color: 0xe6dcd2,
    map: wallTex.color,
    bumpMap: wallTex.bump,
    bumpScale: 0.075,
    roughness: 0.86,
    metalness: 0.04,
  });

  const rampartCopingMat = new THREE.MeshStandardMaterial({
    color: 0xeae5dc,
    map: palette.textures.plasterStoneColor,
    roughness: 0.8,
    metalness: 0.04,
  });

  const lavenderRimMat = new THREE.MeshStandardMaterial({
    color: 0x8d8eb8,
    roughness: 0.56,
    metalness: 0.14,
  });

  const whiteRimMat = new THREE.MeshStandardMaterial({
    color: 0xd8dce0,
    roughness: 0.72,
    metalness: 0.06,
  });

  const cobaltCapMat = new THREE.MeshStandardMaterial({
    color: 0x6f96c8,
    map: palette.textures.indigoRoofColor,
    bumpMap: palette.textures.roofRibBump,
    bumpScale: 0.075,
    roughness: 0.42,
    metalness: 0.22,
  });

  const plumCapMat = new THREE.MeshStandardMaterial({
    color: 0x9b7096,
    map: palette.textures.plumRoofColor,
    bumpMap: palette.textures.roofRibBump,
    bumpScale: 0.075,
    roughness: 0.44,
    metalness: 0.2,
  });

  const thatchRingMat = new THREE.MeshStandardMaterial({
    color: 0x8b7e66,
    map: palette.textures.roofRibBump,
    bumpMap: palette.textures.roofRibBump,
    bumpScale: 0.09,
    roughness: 0.88,
    metalness: 0.04,
  });

  // Textured mossy hillside turf (cloned repeat texture so it never mutates shared palette textures)
  const knollColorTex = palette.textures.mossCanopyColor.clone();
  knollColorTex.wrapS = THREE.RepeatWrapping;
  knollColorTex.wrapT = THREE.RepeatWrapping;
  knollColorTex.repeat.set(4, 4);
  knollColorTex.needsUpdate = true;
  const knollBumpTex = palette.textures.karstRockBump.clone();
  knollBumpTex.wrapS = THREE.RepeatWrapping;
  knollBumpTex.wrapT = THREE.RepeatWrapping;
  knollBumpTex.repeat.set(4, 4);
  knollBumpTex.needsUpdate = true;
  textures.push(knollColorTex, knollBumpTex);

  const knollGrassMat = new THREE.MeshStandardMaterial({
    color: 0x6f8b5f,
    map: knollColorTex,
    bumpMap: knollBumpTex,
    bumpScale: 0.09,
    roughness: 0.94,
    metalness: 0.0,
  });

  // Stratified weathered granite/slate coastal mountain material with tri-planar UVs & geological vertex colors
  const mountainRockTex = createStratifiedMountainRockTextures(maxAniso);
  textures.push(mountainRockTex.color, mountainRockTex.bump);
  const hazyKarstMat = new THREE.MeshStandardMaterial({
    color: 0xffffff,
    vertexColors: true,
    map: mountainRockTex.color,
    bumpMap: mountainRockTex.bump,
    bumpScale: 0.28,
    roughness: 0.94,
    metalness: 0.03,
  });

  // Crisp angular weathered grey-white limestone for the iconic foreground rock crag (Image 2!)
  const cragStoneMat = new THREE.MeshStandardMaterial({
    color: 0xb2bcc0,
    map: palette.textures.karstRockColor,
    bumpMap: palette.textures.karstRockBump,
    bumpScale: 0.16,
    roughness: 0.9,
    metalness: 0.02,
    flatShading: true,
  });

  const mistTex = createSoftAnimeMistTexture();
  textures.push(mistTex);

  const mistMat = new THREE.MeshBasicMaterial({
    map: mistTex,
    color: 0xf0f6f8,
    transparent: true,
    opacity: 0.72,
    depthWrite: false,
    side: THREE.DoubleSide,
  });

  materials.push(
    rampartWallMat,
    rampartCopingMat,
    lavenderRimMat,
    whiteRimMat,
    cobaltCapMat,
    plumCapMat,
    thatchRingMat,
    knollGrassMat,
    hazyKarstMat,
    cragStoneMat,
    mistMat,
  );

  // Cached facade materials per (tone, cols, rows) combo to keep GPU memory & draw calls lean!
  const facadeMatCache = new Map<string, THREE.MeshStandardMaterial>();
  const getTowerFacadeMat = (spec: CanonCitadelTowerSpec): THREE.MeshStandardMaterial => {
    const key = `${spec.tone}:${spec.windowColumns}:${spec.windowRows}`;
    const existing = facadeMatCache.get(key);
    if (existing) return existing;
    const t = createCanonTowerFacadeTexture(spec.tone, spec.windowColumns, spec.windowRows, maxAniso);
    textures.push(t.color, t.bump);
    const mat = new THREE.MeshStandardMaterial({
      color: 0xf4eee8,
      map: t.color,
      bumpMap: t.bump,
      bumpScale: 0.065,
      roughness: 0.84,
      metalness: 0.06,
    });
    facadeMatCache.set(key, mat);
    materials.push(mat);
    return mat;
  };

  // 1. Continuous Sweeping Fortress Curtain Rampart Walls
  for (const wallSpec of data.rampartWalls) {
    group.add(
      buildSlopingRampartSegment(
        wallSpec,
        rampartWallMat,
        rampartCopingMat,
        palette.portalVoid,
        geometries,
      ),
    );
  }

  // 2. Foreground Sculpted Mossy Terraced Knolls (top crests aligned cleanly AT cottage baseOffsetY — never burying walls!)
  const knollSpecs: Array<[number, number, number, number, number, number, number]> = [
    [-19.5, 42.0, -3.7, 13.5, 4.2, 10.5, 11],
    [21.0, 32.5, -2.4, 11.2, 3.8, 7.5, 23],
    [22.5, 44.5, -5.1, 13.8, 4.0, 9.2, 37],
  ];
  for (const [kx, kz, ky, rx, ry, rz, kSeed] of knollSpecs) {
    const kGeo = new THREE.SphereGeometry(1, 22, 14, 0, Math.PI * 2, 0, Math.PI * 0.56);
    const kPos = kGeo.getAttribute('position');
    for (let i = 0; i < kPos.count; i++) {
      const px = kPos.getX(i);
      const py = kPos.getY(i);
      const pz = kPos.getZ(i);
      // Keep the very center plateau crown flat for cottage seating, add subtle organic turf undulation around slopes
      const radialDist = Math.hypot(px, pz);
      const slopeMask = THREE.MathUtils.smoothstep(radialDist, 0.35, 0.92);
      const undul =
        (Math.sin(px * 4.5 + kSeed) * 0.065 + Math.cos(pz * 5.2 - kSeed * 0.6) * 0.055) * slopeMask;
      kPos.setY(i, py + undul);
    }
    kPos.needsUpdate = true;
    kGeo.computeVertexNormals();
    geometries.push(kGeo);
    const knoll = new THREE.Mesh(kGeo, knollGrassMat);
    knoll.scale.set(rx, ry, rz);
    knoll.position.set(kx, ky, kz);
    knoll.receiveShadow = true;
    group.add(knoll);
  }

  // Lush moss & shrub tuft accents hugging the outer hillside knoll rims (matching anime greenery!)
  const knollTufts: Array<[number, number, number, number, number, number]> = [
    [-27.5, 44.5, -0.8, 3.2, 2.1, 7],
    [-11.8, 45.2, -1.0, 2.8, 1.9, 13],
    [13.6, 36.2, 0.2, 2.5, 1.7, 19],
    [29.5, 36.5, -0.6, 3.0, 2.0, 29],
    [29.0, 46.5, -2.0, 3.1, 2.1, 41],
  ];
  for (const [tx, tz, ty, tr, th, tSeed] of knollTufts) {
    const tuft = createMossRooftopCrown(palette, tr, th, tSeed);
    tuft.position.set(tx, ty, tz);
    group.add(tuft);
  }

  // 3. Weathered Stratified Coastal Limestone Boulder Outcrop between F1 and C2/C3
  const fc = data.foregroundCrag;
  const cragCluster = new THREE.Group();
  cragCluster.name = 'Canon_Foreground_Crag_Cluster';
  const cragShards: Array<{ ox: number; oz: number; r: number; h: number; leanX: number; rotY: number; seed: number }> = [
    { ox: 0.0, oz: 0.0, r: fc.radius * 1.05, h: fc.height * 0.72, leanX: -0.75, rotY: 0.25, seed: 1.2 },
    { ox: -2.5, oz: 1.3, r: fc.radius * 0.76, h: fc.height * 0.5, leanX: -0.45, rotY: 1.4, seed: 2.7 },
    { ox: 2.4, oz: 0.8, r: fc.radius * 0.68, h: fc.height * 0.44, leanX: 0.35, rotY: -0.9, seed: 4.1 },
  ];
  for (const shard of cragShards) {
    const sGeo = new THREE.CylinderGeometry(shard.r * 0.44, shard.r * 1.18, shard.h, 8, 5, false);
    sGeo.translate(0, shard.h * 0.5, 0);
    const sPos = sGeo.getAttribute('position');
    for (let i = 0; i < sPos.count; i++) {
      const x = sPos.getX(i);
      const y = sPos.getY(i);
      const z = sPos.getZ(i);
      const ang = Math.atan2(z, x);
      const hNorm = y / shard.h;
      const strata = 1 + Math.sin(hNorm * Math.PI * 3.0) * 0.08;
      const jag = (1 + Math.sin(ang * 3 + shard.seed) * 0.22 + Math.cos(ang * 4 - hNorm * 2.8) * 0.12) * strata;
      sPos.setXYZ(i, x * jag * 0.92 + hNorm * shard.leanX, y, z * jag * 1.08);
    }
    sPos.needsUpdate = true;
    sGeo.computeVertexNormals();
    geometries.push(sGeo);
    const sMesh = new THREE.Mesh(sGeo, cragStoneMat);
    sMesh.position.set(shard.ox, 0, shard.oz);
    sMesh.rotation.y = shard.rotY;
    sMesh.castShadow = true;
    sMesh.receiveShadow = true;
    cragCluster.add(sMesh);
  }
  cragCluster.position.set(fc.lx, fc.baseOffsetY, fc.lz);
  group.add(cragCluster);

  // 4. All 16 Exact 1:1 Anime Cylindrical Towers (L1..L4, F1, R1..R3, B1..B8)
  for (const tSpec of data.towers) {
    group.add(
      buildCanonCylinderTower(
        tSpec,
        getTowerFacadeMat(tSpec),
        palette,
        lavenderRimMat,
        whiteRimMat,
        cobaltCapMat,
        plumCapMat,
        geometries,
      ),
    );
  }

  // 5. All 3 Exact 1:1 Foreground Round Ring-Roofed Cottages (C1 moss, C2 plum, C3 blue)
  for (const cSpec of data.cottages) {
    group.add(
      buildCanonRoundCottage(
        cSpec,
        palette,
        cobaltCapMat,
        plumCapMat,
        thatchRingMat,
        geometries,
      ),
    );
  }

  // 6. Sheer Misty Slate-Limestone Karst Peaks Framing the Background (blended seamlessly into mountains!)
  for (const kSpec of data.karstMonoliths) {
    group.add(buildSheerKarstMonolith(kSpec, hazyKarstMat, geometries));
  }

  // 7. Ceremonial Slate Forecourt Walkway & Stone Lanterns Grounding the Colossal Citadel Archway
  const forecourtStoneMat = new THREE.MeshStandardMaterial({
    color: 0x89949b,
    map: palette.textures.plasterStoneColor,
    bumpMap: palette.textures.plasterStoneBump,
    bumpScale: 0.06,
    roughness: 0.82,
    metalness: 0.06,
  });
  const lanternGlowMat = new THREE.MeshStandardMaterial({
    color: 0xffe8ba,
    emissive: new THREE.Color(0xffac42),
    emissiveIntensity: 1.35,
    roughness: 0.36,
    metalness: 0.0,
  });
  materials.push(forecourtStoneMat, lanternGlowMat);

  for (let s = 0; s < 6; s++) {
    const lz = 13.5 + s * 4.4;
    const lx = -1.6;
    const groundLocalY =
      sampleTerrainHeight(terrain, KIRI_CITADEL_CANON_ORIGIN.x + lx, KIRI_CITADEL_CANON_ORIGIN.z + lz) -
      KIRI_CITADEL_CANON_ORIGIN.y;
    const slabW = 11.4 - s * 0.35;
    const slabGeo = new THREE.BoxGeometry(slabW, 1.35, 4.9);
    const curbGeo = new THREE.BoxGeometry(slabW + 0.5, 0.28, 5.1);
    geometries.push(slabGeo, curbGeo);

    const slab = new THREE.Mesh(slabGeo, forecourtStoneMat);
    slab.position.set(lx, groundLocalY - 0.56, lz);
    slab.receiveShadow = true;
    slab.castShadow = true;
    const curb = new THREE.Mesh(curbGeo, rampartCopingMat);
    curb.position.set(lx, groundLocalY + 0.04, lz);
    curb.receiveShadow = true;
    group.add(slab, curb);
  }

  for (const [lx, lz] of [
    [-7.6, 17.5],
    [4.6, 17.5],
    [-7.2, 26.5],
    [5.2, 26.5],
    [-6.6, 35.5],
    [4.4, 35.5],
  ] as const) {
    const ly =
      sampleTerrainHeight(terrain, KIRI_CITADEL_CANON_ORIGIN.x + lx, KIRI_CITADEL_CANON_ORIGIN.z + lz) -
      KIRI_CITADEL_CANON_ORIGIN.y;
    const postGeo = new THREE.CylinderGeometry(0.24, 0.34, 1.65, 6);
    const boxGeo = new THREE.BoxGeometry(0.46, 0.48, 0.46);
    const capGeo = new THREE.ConeGeometry(0.68, 0.45, 4);
    geometries.push(postGeo, boxGeo, capGeo);

    const post = new THREE.Mesh(postGeo, forecourtStoneMat);
    post.position.set(lx, ly + 0.82, lz);
    post.castShadow = true;
    const box = new THREE.Mesh(boxGeo, lanternGlowMat);
    box.position.set(lx, ly + 1.84, lz);
    const cap = new THREE.Mesh(capGeo, palette.indigoRoof);
    cap.position.set(lx, ly + 2.26, lz);
    cap.rotation.y = Math.PI * 0.25;
    cap.castShadow = true;
    group.add(post, box, cap);
  }

  // Extra hillside moss & shrub clusters along the bare diagonal rampart flanks
  for (const [tx, tz, tr, th, tSeed] of [
    [-34.5, 40.5, 2.8, 1.85, 53],
    [34.5, 24.5, 2.7, 1.75, 67],
    [44.0, 38.0, 3.0, 1.95, 83],
    [-46.0, 26.0, 2.9, 1.9, 97],
  ] as const) {
    const ty =
      sampleTerrainHeight(terrain, KIRI_CITADEL_CANON_ORIGIN.x + tx, KIRI_CITADEL_CANON_ORIGIN.z + tz) -
      KIRI_CITADEL_CANON_ORIGIN.y;
    const tuft = createMossRooftopCrown(palette, tr, th, tSeed);
    tuft.position.set(tx, ty + 0.2, tz);
    group.add(tuft);
  }

  // 8. Layered Soft-Feathered Anime Valley Mist Curtains Separating Foreground, Citadel & Background Skyline
  for (let i = 0; i < data.mistLayers.length; i++) {
    const ml = data.mistLayers[i];
    const mGeo = new THREE.PlaneGeometry(ml.width, ml.height);
    geometries.push(mGeo);
    const mMat = i === 0 ? mistMat : mistMat.clone();
    mMat.opacity = ml.opacity;
    if (i !== 0) {
      materials.push(mMat);
    }
    const plane = new THREE.Mesh(mGeo, mMat);
    plane.position.set(ml.lx, ml.ly, ml.lz);
    plane.renderOrder = 3;
    plane.castShadow = false;
    plane.receiveShadow = false;
    group.add(plane);
  }

  // Note: shared palette materials inside moss crowns are owned by palette and NOT disposed here
  const dispose = () => {
    for (const g of geometries) g.dispose();
    for (const m of materials) m.dispose();
    for (const t of textures) t.dispose();
  };

  return { group, materials, dispose };
}
