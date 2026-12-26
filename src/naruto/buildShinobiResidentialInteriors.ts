import * as THREE from 'three';
import { ArsenalPieceId } from './narutoKitSpecs';
import { BuiltNarutoPiece, ExplodeLayerEntry } from './buildHiddenCloudPieces';
import { NarutoStudioPalettes } from './buildNarutoPiece';
import {
  createBeveledKonohaBlockMesh,
  createBeveledKonohaDrumMesh,
  makeKonohaMesh,
} from './konohaGeometryHelpers';
import {
  buildVillageCutawayShell,
  buildVillageScrollShelf,
} from './buildShinobiVillageInteriors';
import { createArsenalTexturedMaterial } from './buildShinobiWeaponsAndPickups';

/* ============================================================================
 * FIVE-VILLAGE RESIDENTIAL HOUSE INTERIORS & MODULAR HOME KITS (15 PIECES)
 * Canon-inspired residential rooms and modular home construction kits for:
 *  - Hidden Leaf (Konohagakure): Shoin-zukuri Clan Estate + Engawa, Family Kotatsu Home, Leaf Modular Home Kit
 *  - Hidden Sand (Sunagakure): Elder Chiyo's Puppeteer Courtyard House, Adobe Windcatcher Home, Sand Modular Home Kit
 *  - Hidden Mist (Kirigakure): Stilted Canal & Irori Hearth House, Coastal Herbal Townhouse, Mist Modular Home Kit
 *  - Hidden Cloud (Kumogakure): High-Peak Timber & Steel Penthouse, Cliffside Shinobi Loft Home, Cloud Modular Home Kit
 *  - Hidden Stone (Iwagakure): Carved-Cliff Cave Manor, Beehive Stone Dwelling, Stone Modular Home Kit
 * ========================================================================== */

const PAPER_CREAM_MAT = createArsenalTexturedMaterial(
  {
    color: 0xf7f1e3,
    roughness: 0.76,
    metalness: 0.02,
  },
  'clothWeave',
  0.012,
);

const TATAMI_GREEN_MAT = createArsenalTexturedMaterial(
  {
    color: 0xc8c78a,
    roughness: 0.84,
    metalness: 0.02,
  },
  'tatamiWeave',
  0.018,
);

const TATAMI_TRIM_MAT = createArsenalTexturedMaterial(
  {
    color: 0x34523b,
    roughness: 0.8,
    metalness: 0.02,
  },
  'clothWeave',
  0.016,
);

const EMBER_HEARTH_GLOW = new THREE.MeshStandardMaterial({
  color: 0xff6e24,
  emissive: new THREE.Color(0xe64500),
  emissiveIntensity: 1.35,
  roughness: 0.25,
  metalness: 0.05,
});

const CYAN_CRYSTAL_GLOW = new THREE.MeshStandardMaterial({
  color: 0x45e3ff,
  emissive: new THREE.Color(0x16b8f3),
  emissiveIntensity: 1.25,
  roughness: 0.18,
  metalness: 0.1,
});

function addExplode(layers: ExplodeLayerEntry[], obj: THREE.Object3D, lift: number): void {
  layers.push({
    obj,
    baseY: obj.position.y,
    lift,
  });
}

/**
 * Shared Helper: Sculpted LatheGeometry Cast-Iron Teapot / Stew Kettle with Lid & Handle
 */
function buildLatheKettlePot(
  palettes: NarutoStudioPalettes,
  bodyMat: THREE.Material,
  accentMat: THREE.Material,
  scale = 1.0,
): THREE.Group {
  const p = palettes.konoha;
  const g = new THREE.Group();
  g.name = 'Sculpted_Kettle_Pot';

  const bodyPts = [
    new THREE.Vector2(0.0, 0.0),
    new THREE.Vector2(0.14 * scale, 0.01 * scale),
    new THREE.Vector2(0.22 * scale, 0.1 * scale),
    new THREE.Vector2(0.21 * scale, 0.21 * scale),
    new THREE.Vector2(0.14 * scale, 0.27 * scale),
    new THREE.Vector2(0.16 * scale, 0.3 * scale),
    new THREE.Vector2(0.0, 0.31 * scale),
  ];
  const body = makeKonohaMesh(new THREE.LatheGeometry(bodyPts, 18), bodyMat, p, { noEdges: true });
  g.add(body);

  const knob = makeKonohaMesh(new THREE.SphereGeometry(0.036 * scale, 10, 8), accentMat, p, {
    noEdges: true,
  });
  knob.position.y = 0.33 * scale;
  g.add(knob);

  const handle = makeKonohaMesh(
    new THREE.TorusGeometry(0.13 * scale, 0.018 * scale, 8, 16, Math.PI),
    accentMat,
    p,
    { noEdges: true },
  );
  handle.position.y = 0.28 * scale;
  g.add(handle);

  return g;
}

/**
 * Shared Helper: Sculpted LatheGeometry Clay Amphora / Evaporative Water Jar
 */
function buildLatheAmphoraJar(
  palettes: NarutoStudioPalettes,
  clayMat: THREE.Material,
  bandMat: THREE.Material,
  scale = 1.0,
): THREE.Group {
  const p = palettes.konoha;
  const g = new THREE.Group();
  g.name = 'Sculpted_Clay_Amphora';

  const pts = [
    new THREE.Vector2(0.0, 0.0),
    new THREE.Vector2(0.15 * scale, 0.01 * scale),
    new THREE.Vector2(0.28 * scale, 0.24 * scale),
    new THREE.Vector2(0.24 * scale, 0.48 * scale),
    new THREE.Vector2(0.12 * scale, 0.62 * scale),
    new THREE.Vector2(0.17 * scale, 0.72 * scale),
    new THREE.Vector2(0.14 * scale, 0.75 * scale),
    new THREE.Vector2(0.0, 0.75 * scale),
  ];
  const jar = makeKonohaMesh(new THREE.LatheGeometry(pts, 18), clayMat, p, { subtleEdges: true });
  g.add(jar);

  const band = makeKonohaMesh(
    new THREE.TorusGeometry(0.26 * scale, 0.022 * scale, 8, 18),
    bandMat,
    p,
    { noEdges: true },
  );
  band.rotation.x = Math.PI * 0.5;
  band.position.y = 0.34 * scale;
  g.add(band);

  return g;
}

/**
 * Shared Helper: Open-Frame 4-Legged Low Chabudai / Dining Table + Floor Cushions
 */
function buildChabudaiAndCushions(
  palettes: NarutoStudioPalettes,
  w: number,
  d: number,
  tableH: number,
  woodMat: THREE.Material,
  trimMat: THREE.Material,
  cushionMat: THREE.Material,
): THREE.Group {
  const p = palettes.konoha;
  const g = new THREE.Group();
  g.name = 'Chabudai_Dining_Ensemble';

  const top = createBeveledKonohaBlockMesh(w, 0.1, d, woodMat, p, {
    bevel: 0.028,
    cornerRadius: 0.12,
    subtleEdges: true,
  });
  top.position.set(0, tableH, 0);
  g.add(top);

  const apron = createBeveledKonohaBlockMesh(w - 0.26, 0.08, d - 0.26, trimMat, p, {
    bevel: 0.015,
    cornerRadius: 0.07,
    subtleEdges: true,
  });
  apron.position.set(0, tableH - 0.07, 0);
  g.add(apron);

  const inlay = createBeveledKonohaBlockMesh(w - 0.24, 0.03, d - 0.24, trimMat, p, {
    bevel: 0.008,
    cornerRadius: 0.06,
    noEdges: true,
  });
  inlay.position.set(0, tableH + 0.05, 0);
  g.add(inlay);

  for (const sx of [-w * 0.4, w * 0.4]) {
    for (const sz of [-d * 0.38, d * 0.38]) {
      const leg = createBeveledKonohaBlockMesh(0.11, tableH - 0.04, 0.11, woodMat, p, {
        bevel: 0.018,
        cornerRadius: 0.035,
        subtleEdges: true,
      });
      leg.position.set(sx, (tableH - 0.04) * 0.5, sz);
      g.add(leg);

      const footShoe = createBeveledKonohaBlockMesh(0.13, 0.05, 0.13, trimMat, p, {
        bevel: 0.01,
        cornerRadius: 0.03,
        noEdges: true,
      });
      footShoe.position.set(sx, 0.025, sz);
      g.add(footShoe);
    }
  }

  // Central carved wooden tea tray & sculpted cast-iron teapot
  const teaTray = createBeveledKonohaBlockMesh(0.46, 0.028, 0.34, trimMat, p, {
    bevel: 0.008,
    cornerRadius: 0.04,
    subtleEdges: true,
  });
  teaTray.position.set(0, tableH + 0.06, 0);
  g.add(teaTray);

  const centerTeapot = buildLatheKettlePot(palettes, trimMat, woodMat, 0.72);
  centerTeapot.position.set(0, tableH + 0.074, 0);
  g.add(centerTeapot);

  // 4 ceramic teacups on wooden coasters arranged around the tabletop
  for (const [tx, tz] of [
    [-w * 0.24, -d * 0.24],
    [w * 0.24, -d * 0.24],
    [-w * 0.24, d * 0.24],
    [w * 0.24, d * 0.24],
  ] as const) {
    const coaster = createBeveledKonohaBlockMesh(0.18, 0.025, 0.18, trimMat, p, {
      bevel: 0.006,
      cornerRadius: 0.04,
      noEdges: true,
    });
    coaster.position.set(tx, tableH + 0.06, tz);
    g.add(coaster);

    const cup = createBeveledKonohaDrumMesh(0.055, 0.042, 0.095, PAPER_CREAM_MAT, p, {
      radialSegments: 12,
      noEdges: true,
    });
    cup.position.set(tx, tableH + 0.11, tz);
    g.add(cup);
  }

  // Surrounding plump 2-tier tufted zabuton floor cushions
  for (const [cx, cz] of [
    [-w * 0.26, -d * 0.5 - 0.46],
    [w * 0.26, -d * 0.5 - 0.46],
    [-w * 0.26, d * 0.5 + 0.46],
    [w * 0.26, d * 0.5 + 0.46],
  ] as const) {
    const zabuton = createBeveledKonohaBlockMesh(0.68, 0.1, 0.68, cushionMat, p, {
      bevel: 0.035,
      cornerRadius: 0.13,
      subtleEdges: true,
    });
    zabuton.position.set(cx, 0.05, cz);
    g.add(zabuton);

    const tuft = createBeveledKonohaBlockMesh(0.42, 0.04, 0.42, trimMat, p, {
      bevel: 0.012,
      cornerRadius: 0.08,
      noEdges: true,
    });
    tuft.position.set(cx, 0.1, cz);
    g.add(tuft);
  }

  return g;
}

/**
 * Shared Helper: Lived-In Household Dressings (Mortised Ceiling Rafter Truss & Multi-Tiered
 * Hexagonal Palace Lantern, Double-Matted Framed Scroll Painting, Tailored Shinobi Haori
 * Cloak Rack, and Bordered Genkan Doormat with V-Strap Zōri Sandals)
 */
export function buildLivedInHomeDressings(
  palettes: NarutoStudioPalettes,
  opts: {
    isLarge2x2: boolean;
    beamMat: THREE.Material;
    frameMat: THREE.Material;
    accentMat: THREE.Material;
    glowMat: THREE.Material;
    matColor: THREE.Material;
  },
): THREE.Group {
  const p = palettes.konoha;
  const g = new THREE.Group();
  g.name = 'Lived_In_Household_Dressings';

  const d = opts.isLarge2x2 ? 11.2 : 5.4;
  const wallH = opts.isLarge2x2 ? 4.45 : 3.8;
  const rearZ = -d * 0.5 + 0.28;

  // 1. Mortised overhead ceiling rafter truss with diagonal corbel knee-brace & hexagonal palace lantern
  const beamLen = opts.isLarge2x2 ? 3.6 : 2.1;
  const wallBracket = createBeveledKonohaBlockMesh(0.36, 0.46, 0.18, opts.frameMat, p, {
    bevel: 0.02,
    cornerRadius: 0.04,
    subtleEdges: true,
  });
  wallBracket.position.set(0.4, 0.38 + wallH - 0.42, rearZ + 0.08);
  g.add(wallBracket);

  const ceilingBeam = createBeveledKonohaBlockMesh(0.24, 0.22, beamLen, opts.beamMat, p, {
    bevel: 0.024,
    cornerRadius: 0.045,
    subtleEdges: true,
  });
  ceilingBeam.position.set(0.4, 0.38 + wallH - 0.3, rearZ + beamLen * 0.5 - 0.08);
  g.add(ceilingBeam);

  const corbelBrace = createBeveledKonohaBlockMesh(0.18, 0.22, 0.84, opts.beamMat, p, {
    bevel: 0.02,
    cornerRadius: 0.04,
    subtleEdges: true,
  });
  corbelBrace.rotation.x = -0.38;
  corbelBrace.position.set(0.4, 0.38 + wallH - 0.54, rearZ + 0.46);
  g.add(corbelBrace);

  const lanternZ = rearZ + beamLen - 0.35;
  const cord = createBeveledKonohaDrumMesh(0.036, 0.036, 0.48, opts.frameMat, p, {
    radialSegments: 8,
    noEdges: true,
  });
  cord.position.set(0.4, 0.38 + wallH - 0.62, lanternZ);
  g.add(cord);

  const lanternCanopy = createBeveledKonohaDrumMesh(0.14, 0.42, 0.12, opts.frameMat, p, {
    radialSegments: 6,
    subtleEdges: true,
  });
  lanternCanopy.position.set(0.4, 0.38 + wallH - 0.84, lanternZ);
  g.add(lanternCanopy);

  const lanternShade = createBeveledKonohaDrumMesh(0.31, 0.25, 0.42, opts.glowMat, p, {
    radialSegments: 6,
    subtleEdges: true,
  });
  lanternShade.position.set(0.4, 0.38 + wallH - 1.06, lanternZ);
  g.add(lanternShade);

  const lanternWaistband = createBeveledKonohaDrumMesh(0.3, 0.3, 0.06, opts.frameMat, p, {
    radialSegments: 6,
    noEdges: true,
  });
  lanternWaistband.position.set(0.4, 0.38 + wallH - 1.06, lanternZ);
  g.add(lanternWaistband);

  const lanternBaseRing = createBeveledKonohaDrumMesh(0.27, 0.18, 0.08, opts.frameMat, p, {
    radialSegments: 6,
    subtleEdges: true,
  });
  lanternBaseRing.position.set(0.4, 0.38 + wallH - 1.29, lanternZ);
  g.add(lanternBaseRing);

  const lanternTassel = createBeveledKonohaDrumMesh(0.035, 0.065, 0.18, opts.accentMat, p, {
    radialSegments: 8,
    noEdges: true,
  });
  lanternTassel.position.set(0.4, 0.38 + wallH - 1.4, lanternZ);
  g.add(lanternTassel);

  // 2. Left-Wall Double-Matted Framed Scroll Painting & Tailored Shinobi Haori Cloak Rack
  const artZ = opts.isLarge2x2 ? -2.8 : -0.4;
  const artFrame = createBeveledKonohaBlockMesh(0.13, 1.48, 1.18, opts.frameMat, p, {
    bevel: 0.022,
    cornerRadius: 0.05,
    subtleEdges: true,
  });
  artFrame.position.set(-5.24, 2.35, artZ);
  g.add(artFrame);

  const artBrocadeMat = createBeveledKonohaBlockMesh(0.14, 1.3, 1.0, opts.matColor, p, {
    bevel: 0.012,
    cornerRadius: 0.035,
    noEdges: true,
  });
  artBrocadeMat.position.set(-5.22, 2.35, artZ);
  g.add(artBrocadeMat);

  const artCanvas = createBeveledKonohaBlockMesh(0.15, 1.12, 0.84, PAPER_CREAM_MAT, p, {
    bevel: 0.01,
    noEdges: true,
  });
  artCanvas.position.set(-5.21, 2.35, artZ);
  g.add(artCanvas);

  const artCrest = createBeveledKonohaDrumMesh(0.22, 0.22, 0.16, opts.accentMat, p, {
    radialSegments: 14,
    noEdges: true,
  });
  artCrest.rotation.z = Math.PI * 0.5;
  artCrest.position.set(-5.19, 2.44, artZ);
  g.add(artCrest);

  const artHorizonBrush = createBeveledKonohaBlockMesh(0.16, 0.11, 0.62, opts.frameMat, p, {
    bevel: 0.008,
    cornerRadius: 0.02,
    noEdges: true,
  });
  artHorizonBrush.position.set(-5.19, 2.02, artZ);
  g.add(artHorizonBrush);

  // Tailored Shinobi Haori Jackets on Wooden Peg Rail (replaces simple cone shapes)
  const pegZ = opts.isLarge2x2 ? 3.4 : 1.45;
  const pegRail = createBeveledKonohaBlockMesh(0.12, 0.16, 1.32, opts.beamMat, p, {
    bevel: 0.018,
    cornerRadius: 0.03,
    subtleEdges: true,
  });
  pegRail.position.set(-5.22, 2.05, pegZ);
  g.add(pegRail);

  for (const dz of [-0.36, 0.36]) {
    const shoulderYoke = createBeveledKonohaBlockMesh(0.18, 0.22, 0.52, opts.accentMat, p, {
      bevel: 0.03,
      cornerRadius: 0.06,
      subtleEdges: true,
    });
    shoulderYoke.position.set(-5.12, 1.9, pegZ + dz);
    g.add(shoulderYoke);

    const haoriTorso = createBeveledKonohaBlockMesh(0.16, 0.54, 0.4, opts.accentMat, p, {
      bevel: 0.025,
      cornerRadius: 0.05,
      subtleEdges: true,
    });
    haoriTorso.position.set(-5.12, 1.56, pegZ + dz);
    g.add(haoriTorso);

    const lapelCollar = createBeveledKonohaBlockMesh(0.17, 0.34, 0.16, opts.frameMat, p, {
      bevel: 0.015,
      cornerRadius: 0.03,
      noEdges: true,
    });
    lapelCollar.position.set(-5.09, 1.72, pegZ + dz);
    g.add(lapelCollar);
  }

  // 3. Front Doorway Genkan Woven Bordered Doormat + 2 Pairs of V-Strap Zōri Shinobi Sandals
  const matZ = d * 0.5 - 0.72;
  const doormatBorder = createBeveledKonohaBlockMesh(1.46, 0.05, 0.82, opts.frameMat, p, {
    bevel: 0.014,
    cornerRadius: 0.09,
    subtleEdges: true,
  });
  doormatBorder.position.set(0, 0.44, matZ);
  g.add(doormatBorder);

  const doormatWoven = createBeveledKonohaBlockMesh(1.28, 0.055, 0.66, opts.matColor, p, {
    bevel: 0.012,
    cornerRadius: 0.07,
    noEdges: true,
  });
  doormatWoven.position.set(0, 0.45, matZ);
  g.add(doormatWoven);

  for (const sx of [-0.38, -0.18, 0.18, 0.38]) {
    const sandalSole = createBeveledKonohaBlockMesh(0.12, 0.045, 0.26, opts.beamMat, p, {
      bevel: 0.012,
      cornerRadius: 0.045,
      noEdges: true,
    });
    sandalSole.position.set(sx, 0.48, matZ);
    g.add(sandalSole);

    const sandalStrap = createBeveledKonohaBlockMesh(0.1, 0.03, 0.11, opts.accentMat, p, {
      bevel: 0.008,
      cornerRadius: 0.025,
      noEdges: true,
    });
    sandalStrap.position.set(sx, 0.505, matZ - 0.02);
    g.add(sandalStrap);
  }

  return g;
}

/**
 * Shared Helper: Stepped Plinth for 2x1 Modular Residential Construction Kits
 */
function buildModularKitPlinth(
  palettes: NarutoStudioPalettes,
  plinthMat: THREE.Material,
  floorMat: THREE.Material,
): THREE.Group {
  const p = palettes.konoha;
  const g = new THREE.Group();
  g.name = 'Modular_Residential_Plinth';

  const lower = createBeveledKonohaBlockMesh(11.36, 0.2, 5.56, plinthMat, p, {
    bevel: 0.04,
    cornerRadius: 0.24,
    subtleEdges: true,
  });
  lower.position.y = 0.1;
  g.add(lower);

  const upper = createBeveledKonohaBlockMesh(11.18, 0.22, 5.38, plinthMat, p, {
    bevel: 0.035,
    cornerRadius: 0.18,
    subtleEdges: true,
  });
  upper.position.y = 0.27;
  g.add(upper);

  const deck = createBeveledKonohaBlockMesh(10.84, 0.09, 5.04, floorMat, p, {
    bevel: 0.02,
    cornerRadius: 0.12,
    subtleEdges: true,
  });
  deck.position.y = 0.39;
  g.add(deck);

  return g;
}

/* ============================================================================
 * A. HIDDEN LEAF (KONOHAGAKURE) RESIDENTIAL INTERIORS (3 PIECES)
 * ========================================================================== */

/**
 * 1. HYŪGA / FOUNDING CLAN SHOIN-ZUKURI ESTATE & ENGAWA HALL (2x2 · H 5.05m)
 */
function buildInteriorKonohaHyugaClanEstate(palettes: NarutoStudioPalettes): BuiltNarutoPiece {
  const kp = palettes.konoha;
  const root = new THREE.Group();
  root.name = 'Konoha_Interior_01_Hyuga_Clan_Estate_Hall';
  const explodeLayers: ExplodeLayerEntry[] = [];

  const shell = buildVillageCutawayShell(palettes, {
    w: 11.2,
    d: 11.2,
    wallH: 4.45,
    plinthMat: kp.stoneLight,
    floorMat: kp.woodTimber,
    wallMat: kp.plasterWall,
    wainscotMat: kp.woodTimber,
    pillarMat: kp.woodTimber,
    crownMat: kp.greenRoof,
    accentMat: kp.vermilionRoof,
    bracketMat: kp.pipeIron,
  });
  root.add(shell);

  const furnGroup = new THREE.Group();
  furnGroup.name = 'Konoha_Clan_Estate_Furnishings';

  // Woven 8-mat tatami grid with green silk borders across the main reception floor
  for (let ix = -1; ix <= 1; ix++) {
    for (let iz = -1; iz <= 0; iz++) {
      const mx = -0.8 + ix * 2.35;
      const mz = -1.7 + iz * 2.15;
      const border = createBeveledKonohaBlockMesh(2.26, 0.055, 2.06, TATAMI_TRIM_MAT, kp, {
        bevel: 0.012,
        cornerRadius: 0.04,
        noEdges: true,
      });
      border.position.set(mx, 0.45, mz);
      furnGroup.add(border);

      const mat = createBeveledKonohaBlockMesh(2.1, 0.065, 1.9, TATAMI_GREEN_MAT, kp, {
        bevel: 0.012,
        cornerRadius: 0.03,
        subtleEdges: true,
      });
      mat.position.set(mx, 0.46, mz);
      furnGroup.add(mat);
    }
  }

  // Recessed Tokonoma Ceremonial Alcove along rear wall (calligraphy scroll, ikebana bonsai, ancestral katana rack)
  const tokoDais = createBeveledKonohaBlockMesh(3.4, 0.24, 1.28, kp.woodTimber, kp, {
    bevel: 0.03,
    cornerRadius: 0.08,
    subtleEdges: true,
  });
  tokoDais.position.set(-1.1, 0.54, -4.65);
  furnGroup.add(tokoDais);

  const tokoScrollFrame = createBeveledKonohaBlockMesh(1.18, 2.35, 0.08, kp.vermilionRoof, kp, {
    bevel: 0.018,
    cornerRadius: 0.04,
    subtleEdges: true,
  });
  tokoScrollFrame.position.set(-1.7, 2.35, -5.16);
  furnGroup.add(tokoScrollFrame);

  const tokoScrollPaper = createBeveledKonohaBlockMesh(0.96, 1.95, 0.09, PAPER_CREAM_MAT, kp, {
    bevel: 0.012,
    noEdges: true,
  });
  tokoScrollPaper.position.set(-1.7, 2.35, -5.14);
  furnGroup.add(tokoScrollPaper);

  // Ikebana bonsai vessel on Tokonoma dais with curved trunk & 3 layered foliage cloud pads
  const bonsaiPot = buildLatheKettlePot(palettes, kp.blueRoof, kp.lanternGlow, 1.35);
  bonsaiPot.position.set(-0.2, 0.66, -4.62);
  furnGroup.add(bonsaiPot);

  const bonsaiTrunk = createBeveledKonohaDrumMesh(0.05, 0.08, 0.34, kp.woodTimber, kp, {
    radialSegments: 10,
    noEdges: true,
  });
  bonsaiTrunk.rotation.z = 0.16;
  bonsaiTrunk.position.set(-0.2, 0.96, -4.62);
  furnGroup.add(bonsaiTrunk);

  for (const [cx, cy, cz, rx, ry] of [
    [-0.2, 1.16, -4.62, 0.32, 0.16],
    [-0.36, 1.08, -4.58, 0.24, 0.13],
    [-0.04, 1.1, -4.65, 0.25, 0.14],
  ] as const) {
    const cloudPad = createBeveledKonohaDrumMesh(rx * 0.85, rx, ry, kp.foliageBright, kp, {
      radialSegments: 14,
      subtleEdges: true,
    });
    cloudPad.position.set(cx, cy, cz);
    furnGroup.add(cloudPad);
  }

  // Sliding Shōji / Fusuma screen frames along left & rear walls
  for (const sx of [1.4, 3.35]) {
    const shojiFrame = createBeveledKonohaBlockMesh(1.68, 2.45, 0.14, kp.woodTimber, kp, {
      bevel: 0.02,
      cornerRadius: 0.04,
      subtleEdges: true,
    });
    shojiFrame.position.set(sx, 2.25, -5.18);
    furnGroup.add(shojiFrame);

    const shojiPaper = createBeveledKonohaBlockMesh(1.46, 2.2, 0.16, kp.shojiWindow, kp, {
      bevel: 0.012,
      noEdges: true,
    });
    shojiPaper.position.set(sx, 2.25, -5.17);
    furnGroup.add(shojiPaper);
  }

  // Polished Cedar Engawa Veranda along the front/right edge with stone garden lantern & bamboo planter
  const engawaDeck = createBeveledKonohaBlockMesh(10.2, 0.18, 2.1, kp.woodTimber, kp, {
    bevel: 0.028,
    cornerRadius: 0.08,
    subtleEdges: true,
  });
  engawaDeck.position.set(0, 0.48, 3.65);
  furnGroup.add(engawaDeck);

  // Carved stone garden Tōrō lantern on the Engawa corner
  const lanternBase = createBeveledKonohaDrumMesh(0.28, 0.36, 0.22, kp.stoneDark, kp, {
    radialSegments: 10,
    subtleEdges: true,
  });
  lanternBase.position.set(3.85, 0.68, 3.65);
  furnGroup.add(lanternBase);

  const lanternShaft = createBeveledKonohaDrumMesh(0.14, 0.16, 0.68, kp.stoneLight, kp, {
    radialSegments: 10,
    subtleEdges: true,
  });
  lanternShaft.position.set(3.85, 1.12, 3.65);
  furnGroup.add(lanternShaft);

  const lanternFirebox = createBeveledKonohaBlockMesh(0.38, 0.34, 0.38, kp.lanternGlow, kp, {
    bevel: 0.02,
    cornerRadius: 0.04,
    subtleEdges: true,
  });
  lanternFirebox.position.set(3.85, 1.62, 3.65);
  furnGroup.add(lanternFirebox);

  const lanternRoof = createBeveledKonohaDrumMesh(0.08, 0.56, 0.24, kp.stoneDark, kp, {
    radialSegments: 6,
    subtleEdges: true,
  });
  lanternRoof.position.set(3.85, 1.9, 3.65);
  furnGroup.add(lanternRoof);

  // Formal Clan Council Chabudai Table + 4 Zabuton cushions + Cast-Iron Teapot
  const chabudai = buildChabudaiAndCushions(
    palettes,
    2.9,
    1.55,
    0.52,
    kp.woodTimber,
    kp.vermilionRoof,
    kp.blueRoof,
  );
  chabudai.position.set(-0.5, 0.46, -1.65);
  furnGroup.add(chabudai);

  const teapot = buildLatheKettlePot(palettes, kp.pipeIron, kp.lanternGlow, 1.0);
  teapot.position.set(-0.5, 1.02, -1.65);
  furnGroup.add(teapot);

  // Left-wall Clan Scroll Archive Shelf
  const clanShelf = buildVillageScrollShelf(
    palettes,
    2.1,
    2.8,
    0.66,
    kp.woodTimber,
    kp.vermilionRoof,
    [kp.greenRoof, kp.blueRoof, kp.lanternGlow],
  );
  clanShelf.rotation.y = Math.PI * 0.5;
  clanShelf.position.set(-4.85, 0.42, 0.4);
  furnGroup.add(clanShelf);

  furnGroup.add(
    buildLivedInHomeDressings(palettes, {
      isLarge2x2: true,
      beamMat: kp.woodTimber,
      frameMat: kp.vermilionRoof,
      accentMat: kp.greenRoof,
      glowMat: kp.lanternGlow,
      matColor: kp.blueRoof,
    }),
  );

  addExplode(explodeLayers, furnGroup, 1.15);
  root.add(furnGroup);

  return {
    root,
    explodeLayers,
    animatedGates: [],
    animatedBeacons: [lanternFirebox],
  };
}

/**
 * 2. KONOHA JŌNIN FAMILY HOME — KOTATSU LOUNGE & GENKAN KITCHEN (2x1 · H 4.4m)
 */
function buildInteriorKonohaFamilyDiningKitchen(palettes: NarutoStudioPalettes): BuiltNarutoPiece {
  const kp = palettes.konoha;
  const root = new THREE.Group();
  root.name = 'Konoha_Interior_02_Family_Kotatsu_And_Kitchen';
  const explodeLayers: ExplodeLayerEntry[] = [];

  const shell = buildVillageCutawayShell(palettes, {
    w: 11.2,
    d: 5.4,
    wallH: 3.8,
    plinthMat: kp.stoneLight,
    floorMat: kp.woodTimber,
    wallMat: kp.plasterWall,
    wainscotMat: kp.woodTimber,
    pillarMat: kp.woodTimber,
    crownMat: kp.orangeWall,
    accentMat: kp.greenRoof,
    bracketMat: kp.pipeIron,
  });
  root.add(shell);

  const furnGroup = new THREE.Group();
  furnGroup.name = 'Konoha_Family_Home_Furnishings';

  // Left Zone: Tatami Living Room with Quilted Heated Kotatsu Table & Mandarin Bowl
  const tatamiPad = createBeveledKonohaBlockMesh(4.8, 0.08, 3.8, TATAMI_GREEN_MAT, kp, {
    bevel: 0.018,
    cornerRadius: 0.08,
    subtleEdges: true,
  });
  tatamiPad.position.set(-2.35, 0.46, 0.1);
  furnGroup.add(tatamiPad);

  // Kotatsu open-frame legs + quilted blanket + wooden tabletop
  for (const sx of [-0.72, 0.72]) {
    for (const sz of [-0.62, 0.62]) {
      const kLeg = createBeveledKonohaBlockMesh(0.11, 0.46, 0.11, kp.woodTimber, kp, {
        bevel: 0.015,
        noEdges: true,
      });
      kLeg.position.set(-2.35 + sx, 0.72, 0.1 + sz);
      furnGroup.add(kLeg);
    }
  }

  const kotatsuQuilt = createBeveledKonohaBlockMesh(2.05, 0.34, 1.85, kp.vermilionRoof, kp, {
    bevel: 0.08,
    cornerRadius: 0.24,
    subtleEdges: true,
  });
  kotatsuQuilt.position.set(-2.35, 0.78, 0.1);
  furnGroup.add(kotatsuQuilt);

  const kotatsuTop = createBeveledKonohaBlockMesh(1.68, 0.09, 1.48, kp.woodTimber, kp, {
    bevel: 0.025,
    cornerRadius: 0.09,
    subtleEdges: true,
  });
  kotatsuTop.position.set(-2.35, 0.98, 0.1);
  furnGroup.add(kotatsuTop);

  const mandarinBowl = buildLatheKettlePot(palettes, kp.greenRoof, kp.orangeWall, 0.85);
  mandarinBowl.position.set(-2.35, 1.03, 0.1);
  furnGroup.add(mandarinBowl);

  for (const [cx, cz] of [
    [-2.35, -1.25],
    [-2.35, 1.45],
    [-3.82, 0.1],
    [-0.88, 0.1],
  ] as const) {
    const cushion = createBeveledKonohaBlockMesh(0.66, 0.11, 0.66, kp.greenRoof, kp, {
      bevel: 0.035,
      cornerRadius: 0.12,
      subtleEdges: true,
    });
    cushion.position.set(cx, 0.55, cz);
    furnGroup.add(cushion);
  }

  // Stepped Kaidan-Dansu (traditional Japanese stair chest) against left wall with iron hardware pulls
  for (let step = 0; step < 3; step++) {
    const sw = 1.65 - step * 0.45;
    const sh = 0.62;
    const chestStep = createBeveledKonohaBlockMesh(0.64, sh, sw, kp.woodTimber, kp, {
      bevel: 0.02,
      cornerRadius: 0.04,
      subtleEdges: true,
    });
    chestStep.position.set(-4.85, 0.43 + step * sh + sh * 0.5, -0.3 + step * 0.22);
    furnGroup.add(chestStep);

    const drawerPull = createBeveledKonohaBlockMesh(0.08, 0.14, sw * 0.65, kp.pipeIron, kp, {
      bevel: 0.01,
      noEdges: true,
    });
    drawerPull.position.set(-4.52, 0.43 + step * sh + sh * 0.5, -0.3 + step * 0.22);
    furnGroup.add(drawerPull);
  }

  // Right Zone: Domestic Shinobi Kitchen Counter, Cabinet Doors, Rice Cooker, Sink & Genkan Shoe Rack
  const kitchenCounter = createBeveledKonohaBlockMesh(3.85, 0.92, 0.96, kp.woodTimber, kp, {
    bevel: 0.028,
    cornerRadius: 0.08,
    subtleEdges: true,
  });
  kitchenCounter.position.set(2.35, 0.88, -1.72);
  furnGroup.add(kitchenCounter);

  for (const dx of [1.25, 2.35, 3.45]) {
    const doorPanel = createBeveledKonohaBlockMesh(0.95, 0.68, 0.08, kp.vermilionRoof, kp, {
      bevel: 0.015,
      cornerRadius: 0.03,
      subtleEdges: true,
    });
    doorPanel.position.set(dx, 0.88, -1.23);
    furnGroup.add(doorPanel);
  }

  const counterTop = createBeveledKonohaBlockMesh(4.02, 0.1, 1.08, kp.stoneLight, kp, {
    bevel: 0.022,
    cornerRadius: 0.08,
    subtleEdges: true,
  });
  counterTop.position.set(2.35, 1.38, -1.72);
  furnGroup.add(counterTop);

  const riceCooker = buildLatheKettlePot(palettes, PAPER_CREAM_MAT, kp.vermilionRoof, 1.15);
  riceCooker.position.set(1.15, 1.43, -1.72);
  furnGroup.add(riceCooker);

  const kettle = buildLatheKettlePot(palettes, kp.pipeIron, kp.lanternGlow, 0.95);
  kettle.position.set(2.45, 1.43, -1.72);
  furnGroup.add(kettle);

  // Genkan entrance shoe rack on front-right with top shelf trim
  const shoeRack = createBeveledKonohaBlockMesh(1.45, 0.72, 0.52, kp.woodTimber, kp, {
    bevel: 0.02,
    cornerRadius: 0.05,
    subtleEdges: true,
  });
  shoeRack.position.set(3.85, 0.78, 1.15);
  furnGroup.add(shoeRack);

  const shoeRackTop = createBeveledKonohaBlockMesh(1.54, 0.08, 0.58, kp.vermilionRoof, kp, {
    bevel: 0.018,
    cornerRadius: 0.04,
    subtleEdges: true,
  });
  shoeRackTop.position.set(3.85, 1.16, 1.15);
  furnGroup.add(shoeRackTop);

  furnGroup.add(
    buildLivedInHomeDressings(palettes, {
      isLarge2x2: false,
      beamMat: kp.woodTimber,
      frameMat: kp.vermilionRoof,
      accentMat: kp.orangeWall,
      glowMat: kp.lanternGlow,
      matColor: kp.greenRoof,
    }),
  );

  addExplode(explodeLayers, furnGroup, 1.0);
  root.add(furnGroup);

  return {
    root,
    explodeLayers,
    animatedGates: [],
    animatedBeacons: [],
  };
}

/**
 * 3. KONOHA RESIDENTIAL MODULAR HOUSE & KOTATSU KIT (2x1 · H 4.2m)
 */
function buildInteriorKonohaResidentialModularKit(
  palettes: NarutoStudioPalettes,
): BuiltNarutoPiece {
  const kp = palettes.konoha;
  const root = new THREE.Group();
  root.name = 'Konoha_Interior_03_Residential_Modular_Kit';
  const explodeLayers: ExplodeLayerEntry[] = [];

  root.add(buildModularKitPlinth(palettes, kp.stoneLight, kp.woodTimber));

  const kitGroup = new THREE.Group();
  kitGroup.name = 'Konoha_Modular_Residential_Modules';

  // Module 1: Snap-Ready Tokonoma & Shōji Residential Wall Section (H 3.62m + crown = 4.20m)
  const wallMod = createBeveledKonohaBlockMesh(4.2, 3.62, 0.32, kp.plasterWall, kp, {
    bevel: 0.026,
    cornerRadius: 0.06,
    subtleEdges: true,
  });
  wallMod.position.set(-2.8, 0.38 + 1.81, -1.85);
  kitGroup.add(wallMod);

  const wallCrown = createBeveledKonohaBlockMesh(4.42, 0.16, 0.52, kp.greenRoof, kp, {
    bevel: 0.028,
    cornerRadius: 0.07,
    subtleEdges: true,
  });
  wallCrown.position.set(-2.8, 4.12, -1.85);
  kitGroup.add(wallCrown);

  for (const px of [-4.8, -0.8]) {
    const post = createBeveledKonohaBlockMesh(0.28, 3.68, 0.36, kp.woodTimber, kp, {
      bevel: 0.025,
      cornerRadius: 0.05,
      subtleEdges: true,
    });
    post.position.set(px, 0.38 + 1.84, -1.85);
    kitGroup.add(post);
  }

  // Module 2: Freestanding Cloud-Painted Fusuma Sliding Screen Divider
  const fusumaFrame = createBeveledKonohaBlockMesh(2.4, 2.35, 0.18, kp.woodTimber, kp, {
    bevel: 0.022,
    cornerRadius: 0.05,
    subtleEdges: true,
  });
  fusumaFrame.position.set(2.4, 1.56, -1.75);
  kitGroup.add(fusumaFrame);

  const fusumaPanel = createBeveledKonohaBlockMesh(2.16, 2.1, 0.2, kp.shojiWindow, kp, {
    bevel: 0.015,
    noEdges: true,
  });
  fusumaPanel.position.set(2.4, 1.56, -1.75);
  kitGroup.add(fusumaPanel);

  // Module 3: Modular Kotatsu Heated Table + 4 Cushions
  const kotatsu = buildChabudaiAndCushions(
    palettes,
    1.85,
    1.45,
    0.52,
    kp.woodTimber,
    kp.vermilionRoof,
    kp.greenRoof,
  );
  kotatsu.position.set(-2.5, 0.43, 0.65);
  kitGroup.add(kotatsu);

  const pot = buildLatheKettlePot(palettes, kp.vermilionRoof, kp.lanternGlow, 0.95);
  pot.position.set(-2.5, 1.0, 0.65);
  kitGroup.add(pot);

  // Module 4: Stepped Tansu Chest with Iron Drawer Plates & Crowned Andon Floor Lamp
  const tansu = createBeveledKonohaBlockMesh(1.65, 1.45, 0.62, kp.woodTimber, kp, {
    bevel: 0.024,
    cornerRadius: 0.06,
    subtleEdges: true,
  });
  tansu.position.set(2.1, 1.14, 0.85);
  kitGroup.add(tansu);

  const tansuCrown = createBeveledKonohaBlockMesh(1.76, 0.1, 0.72, kp.vermilionRoof, kp, {
    bevel: 0.02,
    cornerRadius: 0.05,
    subtleEdges: true,
  });
  tansuCrown.position.set(2.1, 1.9, 0.85);
  kitGroup.add(tansuCrown);

  for (const dy of [0.78, 1.14, 1.5]) {
    const drawerPlate = createBeveledKonohaBlockMesh(1.38, 0.22, 0.66, kp.pipeIron, kp, {
      bevel: 0.012,
      noEdges: true,
    });
    drawerPlate.position.set(2.1, dy, 0.85);
    kitGroup.add(drawerPlate);
  }

  const andonBase = createBeveledKonohaBlockMesh(0.46, 0.16, 0.46, kp.woodTimber, kp, {
    bevel: 0.018,
    noEdges: true,
  });
  andonBase.position.set(4.1, 0.5, 0.85);
  kitGroup.add(andonBase);

  const andonGlow = createBeveledKonohaBlockMesh(0.38, 0.82, 0.38, kp.lanternGlow, kp, {
    bevel: 0.02,
    subtleEdges: true,
  });
  andonGlow.position.set(4.1, 0.98, 0.85);
  kitGroup.add(andonGlow);

  const andonCrown = createBeveledKonohaBlockMesh(0.48, 0.1, 0.48, kp.vermilionRoof, kp, {
    bevel: 0.018,
    cornerRadius: 0.05,
    subtleEdges: true,
  });
  andonCrown.position.set(4.1, 1.43, 0.85);
  kitGroup.add(andonCrown);

  addExplode(explodeLayers, kitGroup, 1.0);
  root.add(kitGroup);

  return {
    root,
    explodeLayers,
    animatedGates: [],
    animatedBeacons: [andonGlow],
  };
}

/* ============================================================================
 * B. HIDDEN SAND (SUNAGAKURE) RESIDENTIAL INTERIORS (3 PIECES)
 * ========================================================================== */

/**
 * 4. ELDER CHIYO & EBIZŌ ADOBE COURTYARD RESIDENCE (2x2 · H 5.05m)
 */
function buildInteriorSunaChiyoPuppeteerResidence(
  palettes: NarutoStudioPalettes,
): BuiltNarutoPiece {
  const sp = palettes.suna;
  const kp = palettes.konoha;
  const root = new THREE.Group();
  root.name = 'Suna_Interior_05_Chiyo_Puppeteer_Residence';
  const explodeLayers: ExplodeLayerEntry[] = [];

  const shell = buildVillageCutawayShell(palettes, {
    w: 11.2,
    d: 11.2,
    wallH: 4.45,
    plinthMat: sp.sandstoneMesa,
    floorMat: sp.sandPlaza,
    wallMat: sp.adobeLight,
    wainscotMat: sp.adobeDark,
    pillarMat: sp.adobeDark,
    crownMat: sp.brassGold,
    accentMat: sp.tealCloth,
    bracketMat: sp.ironDark,
    domeRibs: true,
  });
  root.add(shell);

  const furnGroup = new THREE.Group();
  furnGroup.name = 'Chiyo_Residence_Furnishings';

  // Central Sunken Indoor Evaporative Cooling Pool / Courtyard Basin with 4-Rail Mitered Coping Rim
  const poolCurb = createBeveledKonohaBlockMesh(3.8, 0.34, 2.9, sp.sandstoneMesa, kp, {
    bevel: 0.035,
    cornerRadius: 0.18,
    subtleEdges: true,
  });
  poolCurb.position.set(1.25, 0.58, 1.25);
  furnGroup.add(poolCurb);

  const poolWater = createBeveledKonohaBlockMesh(3.48, 0.08, 2.58, sp.oasisWater, kp, {
    bevel: 0.015,
    cornerRadius: 0.1,
    noEdges: true,
  });
  poolWater.position.set(1.25, 0.74, 1.25);
  furnGroup.add(poolWater);

  for (const rz of [-1.38, 1.38]) {
    const railFB = createBeveledKonohaBlockMesh(3.92, 0.08, 0.22, sp.brassGold, kp, {
      bevel: 0.018,
      cornerRadius: 0.04,
      subtleEdges: true,
    });
    railFB.position.set(1.25, 0.76, 1.25 + rz);
    furnGroup.add(railFB);
  }
  for (const rx of [-1.83, 1.83]) {
    const railLR = createBeveledKonohaBlockMesh(0.22, 0.08, 3.02, sp.brassGold, kp, {
      bevel: 0.018,
      cornerRadius: 0.04,
      subtleEdges: true,
    });
    railLR.position.set(1.25 + rx, 0.76, 1.25);
    furnGroup.add(railLR);
  }

  for (const [jx, jz, sc] of [
    [-0.45, 0.05, 0.95],
    [2.95, 2.35, 1.15],
  ] as const) {
    const jar = buildLatheAmphoraJar(palettes, sp.adobeDark, sp.brassGold, sc);
    jar.position.set(jx, 0.42, jz);
    furnGroup.add(jar);
  }

  // Grandmother Chiyo's Puppet-Carving & Antidote Home Workbench along Rear Wall with Drawer Panels
  const workBench = createBeveledKonohaBlockMesh(3.9, 0.88, 1.25, sp.cedarWood, kp, {
    bevel: 0.03,
    cornerRadius: 0.1,
    subtleEdges: true,
  });
  workBench.position.set(-1.35, 0.86, -3.95);
  furnGroup.add(workBench);

  for (const dx of [-2.55, -1.35, -0.15]) {
    const drawerPanel = createBeveledKonohaBlockMesh(0.95, 0.62, 0.08, sp.brassGold, kp, {
      bevel: 0.015,
      cornerRadius: 0.03,
      subtleEdges: true,
    });
    drawerPanel.position.set(dx, 0.86, -3.32);
    furnGroup.add(drawerPanel);
  }

  const benchTop = createBeveledKonohaBlockMesh(4.12, 0.12, 1.42, sp.adobeLight, kp, {
    bevel: 0.025,
    cornerRadius: 0.1,
    subtleEdges: true,
  });
  benchTop.position.set(-1.35, 1.36, -3.95);
  furnGroup.add(benchTop);

  // Articulated spare puppet torso & jointed arm resting on Chiyo's workbench
  const puppetTorso = createBeveledKonohaDrumMesh(0.22, 0.18, 0.68, sp.adobeDome, kp, {
    radialSegments: 14,
    subtleEdges: true,
  });
  puppetTorso.rotation.z = Math.PI * 0.5;
  puppetTorso.position.set(-2.15, 1.62, -3.92);
  furnGroup.add(puppetTorso);

  const puppetHead = makeKonohaMesh(new THREE.SphereGeometry(0.18, 14, 12), PAPER_CREAM_MAT, kp, {
    subtleEdges: true,
  });
  puppetHead.position.set(-1.62, 1.62, -3.92);
  furnGroup.add(puppetHead);

  // Antidote mortar & pestle pot on right side of workbench
  const mortar = buildLatheKettlePot(palettes, sp.tealCloth, sp.brassGold, 0.95);
  mortar.position.set(-0.25, 1.42, -3.92);
  furnGroup.add(mortar);

  // Desert Kilim Carpet + Low Chabudai Tea Table for Chiyo & Ebizō
  const kilimRug = createBeveledKonohaBlockMesh(4.1, 0.06, 3.2, sp.saffronCloth, kp, {
    bevel: 0.015,
    cornerRadius: 0.1,
    subtleEdges: true,
  });
  kilimRug.position.set(-2.15, 0.45, 1.15);
  furnGroup.add(kilimRug);

  const teaTable = buildChabudaiAndCushions(
    palettes,
    2.2,
    1.35,
    0.48,
    sp.cedarWood,
    sp.brassGold,
    sp.tealCloth,
  );
  teaTable.position.set(-2.15, 0.46, 1.15);
  furnGroup.add(teaTable);

  // Left-wall Puppet Scroll & Poison-Manual Archive Shelf
  const scrollShelf = buildVillageScrollShelf(
    palettes,
    2.2,
    2.85,
    0.66,
    sp.cedarWood,
    sp.tealCloth,
    [sp.saffronCloth, sp.brassGold, sp.tealCloth],
  );
  scrollShelf.rotation.y = Math.PI * 0.5;
  scrollShelf.position.set(-4.82, 0.42, -1.2);
  furnGroup.add(scrollShelf);

  furnGroup.add(
    buildLivedInHomeDressings(palettes, {
      isLarge2x2: true,
      beamMat: sp.cedarWood,
      frameMat: sp.brassGold,
      accentMat: sp.tealCloth,
      glowMat: sp.lanternGlow,
      matColor: sp.saffronCloth,
    }),
  );

  addExplode(explodeLayers, furnGroup, 1.15);
  root.add(furnGroup);

  return {
    root,
    explodeLayers,
    animatedGates: [],
    animatedBeacons: [],
  };
}

/**
 * 5. SUNAGAKURE ADOBE DOME FAMILY HOME & WINDCATCHER HEARTH (2x1 · H 4.4m)
 */
function buildInteriorSunaAdobeDomeFamilyHome(palettes: NarutoStudioPalettes): BuiltNarutoPiece {
  const sp = palettes.suna;
  const kp = palettes.konoha;
  const root = new THREE.Group();
  root.name = 'Suna_Interior_06_Adobe_Dome_Family_Home';
  const explodeLayers: ExplodeLayerEntry[] = [];

  const shell = buildVillageCutawayShell(palettes, {
    w: 11.2,
    d: 5.4,
    wallH: 3.8,
    plinthMat: sp.sandstoneMesa,
    floorMat: sp.sandPlaza,
    wallMat: sp.adobeLight,
    wainscotMat: sp.adobeDark,
    pillarMat: sp.adobeDark,
    crownMat: sp.brassGold,
    accentMat: sp.saffronCloth,
    bracketMat: sp.ironDark,
    domeRibs: true,
  });
  root.add(shell);

  const furnGroup = new THREE.Group();
  furnGroup.name = 'Suna_Family_Home_Furnishings';

  // Corner Badgir (Desert Windcatcher Cooling Shaft) with wooden louvers & evaporative clay Zeer jars
  const windShaft = createBeveledKonohaBlockMesh(1.48, 3.65, 1.48, sp.adobeDome, kp, {
    bevel: 0.03,
    cornerRadius: 0.14,
    subtleEdges: true,
  });
  windShaft.position.set(-4.25, 0.42 + 1.825, -1.45);
  furnGroup.add(windShaft);

  for (const ly of [2.1, 2.55, 3.0]) {
    const louver = createBeveledKonohaBlockMesh(1.56, 0.12, 1.56, sp.cedarWood, kp, {
      bevel: 0.02,
      cornerRadius: 0.06,
      subtleEdges: true,
    });
    louver.position.set(-4.25, ly, -1.45);
    furnGroup.add(louver);
  }

  const coolingBasin = createBeveledKonohaBlockMesh(1.95, 0.28, 1.85, sp.sandstoneMesa, kp, {
    bevel: 0.028,
    cornerRadius: 0.12,
    subtleEdges: true,
  });
  coolingBasin.position.set(-4.1, 0.54, -1.35);
  furnGroup.add(coolingBasin);

  for (const [ax, az, sc] of [
    [-3.45, -0.75, 1.05],
    [-4.35, -0.62, 0.85],
  ] as const) {
    const zeerJar = buildLatheAmphoraJar(palettes, sp.adobeDark, sp.tealCloth, sc);
    zeerJar.position.set(ax, 0.66, az);
    furnGroup.add(zeerJar);
  }

  // Built-in Adobe Mastaba (L-shaped desert banquette sofa) with saffron & teal cushions
  const mastabaBase = createBeveledKonohaBlockMesh(4.4, 0.48, 1.15, sp.adobeLight, kp, {
    bevel: 0.035,
    cornerRadius: 0.14,
    subtleEdges: true,
  });
  mastabaBase.position.set(-0.35, 0.66, -1.62);
  furnGroup.add(mastabaBase);

  const mastabaMattress = createBeveledKonohaBlockMesh(4.2, 0.14, 1.02, sp.tealCloth, kp, {
    bevel: 0.04,
    cornerRadius: 0.12,
    subtleEdges: true,
  });
  mastabaMattress.position.set(-0.35, 0.96, -1.62);
  furnGroup.add(mastabaMattress);

  for (const bx of [-1.8, -0.35, 1.1]) {
    const bolster = createBeveledKonohaDrumMesh(0.16, 0.16, 0.92, sp.saffronCloth, kp, {
      radialSegments: 12,
      noEdges: true,
    });
    bolster.rotation.z = Math.PI * 0.5;
    bolster.position.set(bx, 1.15, -1.96);
    furnGroup.add(bolster);
  }

  // Low Brass-Topped Desert Tea Table + Samovar
  const brassTable = buildChabudaiAndCushions(
    palettes,
    2.1,
    1.15,
    0.46,
    sp.cedarWood,
    sp.brassGold,
    sp.saffronCloth,
  );
  brassTable.position.set(-0.35, 0.42, 0.35);
  furnGroup.add(brassTable);

  const samovar = buildLatheKettlePot(palettes, sp.brassGold, sp.tealCloth, 1.1);
  samovar.position.set(-0.35, 0.92, 0.35);
  furnGroup.add(samovar);

  // Right Zone: Recessed Clay Beehive Baking Hearth & Spice Niche
  const clayOven = createBeveledKonohaDrumMesh(0.58, 0.92, 1.45, sp.adobeDark, kp, {
    radialSegments: 16,
    subtleEdges: true,
  });
  clayOven.position.set(3.65, 1.12, -1.45);
  furnGroup.add(clayOven);

  const ovenGlow = createBeveledKonohaBlockMesh(0.58, 0.44, 0.42, EMBER_HEARTH_GLOW, kp, {
    bevel: 0.02,
    noEdges: true,
  });
  ovenGlow.position.set(3.65, 0.78, -0.78);
  furnGroup.add(ovenGlow);

  furnGroup.add(
    buildLivedInHomeDressings(palettes, {
      isLarge2x2: false,
      beamMat: sp.cedarWood,
      frameMat: sp.brassGold,
      accentMat: sp.saffronCloth,
      glowMat: sp.lanternGlow,
      matColor: sp.tealCloth,
    }),
  );

  addExplode(explodeLayers, furnGroup, 1.0);
  root.add(furnGroup);

  return {
    root,
    explodeLayers,
    animatedGates: [],
    animatedBeacons: [ovenGlow],
  };
}

/**
 * 6. SUNAGAKURE ADOBE RESIDENTIAL WALL, WIND-SCREEN & POTTERY KIT (2x1 · H 4.2m)
 */
function buildInteriorSunaResidentialModularKit(palettes: NarutoStudioPalettes): BuiltNarutoPiece {
  const sp = palettes.suna;
  const kp = palettes.konoha;
  const root = new THREE.Group();
  root.name = 'Suna_Interior_07_Residential_Modular_Kit';
  const explodeLayers: ExplodeLayerEntry[] = [];

  root.add(buildModularKitPlinth(palettes, sp.sandstoneMesa, sp.sandPlaza));

  const kitGroup = new THREE.Group();
  kitGroup.name = 'Suna_Modular_Residential_Modules';

  // Module 1: Thick Insulating Adobe Wall Module with Circular Sun-Porthole Window (H 4.2m)
  const adobeWall = createBeveledKonohaBlockMesh(4.2, 3.62, 0.36, sp.adobeLight, kp, {
    bevel: 0.03,
    cornerRadius: 0.08,
    subtleEdges: true,
  });
  adobeWall.position.set(-2.8, 0.38 + 1.81, -1.85);
  kitGroup.add(adobeWall);

  const adobeCrown = createBeveledKonohaBlockMesh(4.44, 0.16, 0.56, sp.brassGold, kp, {
    bevel: 0.03,
    cornerRadius: 0.08,
    subtleEdges: true,
  });
  adobeCrown.position.set(-2.8, 4.12, -1.85);
  kitGroup.add(adobeCrown);

  const portholeRing = makeKonohaMesh(
    new THREE.TorusGeometry(0.68, 0.11, 10, 24),
    sp.adobeDark,
    kp,
    { subtleEdges: true },
  );
  portholeRing.position.set(-2.8, 2.45, -1.65);
  kitGroup.add(portholeRing);

  const portholeGlass = createBeveledKonohaDrumMesh(0.58, 0.58, 0.08, sp.lanternGlow, kp, {
    radialSegments: 20,
    noEdges: true,
  });
  portholeGlass.rotation.x = Math.PI * 0.5;
  portholeGlass.position.set(-2.8, 2.45, -1.66);
  kitGroup.add(portholeGlass);

  // Module 2: Carved Timber Mashrabiya Lattice Privacy Screen
  const screenFrame = createBeveledKonohaBlockMesh(2.35, 2.4, 0.2, sp.cedarWood, kp, {
    bevel: 0.024,
    cornerRadius: 0.06,
    subtleEdges: true,
  });
  screenFrame.position.set(2.35, 1.58, -1.75);
  kitGroup.add(screenFrame);

  for (const lx of [1.65, 2.35, 3.05]) {
    const slat = createBeveledKonohaBlockMesh(0.12, 2.18, 0.24, sp.brassGold, kp, {
      bevel: 0.014,
      noEdges: true,
    });
    slat.position.set(lx, 1.58, -1.75);
    kitGroup.add(slat);
  }

  // Module 3: Woven Desert Kilim Rug + Low Brass Tea Table
  const rug = createBeveledKonohaBlockMesh(3.2, 0.06, 2.1, sp.saffronCloth, kp, {
    bevel: 0.015,
    cornerRadius: 0.1,
    subtleEdges: true,
  });
  rug.position.set(-2.5, 0.45, 0.72);
  kitGroup.add(rug);

  const table = buildChabudaiAndCushions(
    palettes,
    1.75,
    1.15,
    0.45,
    sp.cedarWood,
    sp.brassGold,
    sp.tealCloth,
  );
  table.position.set(-2.5, 0.45, 0.72);
  kitGroup.add(table);

  // Module 4: Trio of Glazed Evaporative Water Amphoras on Adobe Bench
  const potBench = createBeveledKonohaBlockMesh(2.45, 0.44, 0.95, sp.adobeDome, kp, {
    bevel: 0.028,
    cornerRadius: 0.1,
    subtleEdges: true,
  });
  potBench.position.set(2.45, 0.64, 0.85);
  kitGroup.add(potBench);

  for (const [px, sc, mat] of [
    [1.65, 1.15, sp.adobeDark],
    [2.45, 1.35, sp.tealCloth],
    [3.25, 0.95, sp.adobeDark],
  ] as const) {
    const jar = buildLatheAmphoraJar(palettes, mat, sp.brassGold, sc);
    jar.position.set(px, 0.85, 0.85);
    kitGroup.add(jar);
  }

  addExplode(explodeLayers, kitGroup, 1.0);
  root.add(kitGroup);

  return {
    root,
    explodeLayers,
    animatedGates: [],
    animatedBeacons: [portholeGlass],
  };
}

/* ============================================================================
 * C. HIDDEN MIST (KIRIGAKURE) RESIDENTIAL INTERIORS (3 PIECES)
 * ========================================================================== */

/**
 * 7. KIRIGAKURE STILTED CANAL RESIDENCE & IRORI HEARTH HALL (2x2 · H 5.05m)
 */
function buildInteriorKiriStiltCanalHouse(palettes: NarutoStudioPalettes): BuiltNarutoPiece {
  const mp = palettes.kiri;
  const kp = palettes.konoha;
  const root = new THREE.Group();
  root.name = 'Kiri_Interior_05_Stilt_Canal_And_Irori_House';
  const explodeLayers: ExplodeLayerEntry[] = [];

  const shell = buildVillageCutawayShell(palettes, {
    w: 11.2,
    d: 11.2,
    wallH: 4.45,
    plinthMat: mp.karstRock,
    floorMat: mp.woodTimber,
    wallMat: mp.concreteLight,
    wainscotMat: mp.stonePath,
    pillarMat: mp.steelDark,
    crownMat: mp.indigoRoof,
    accentMat: mp.plumRoof,
    bracketMat: mp.steelDark,
  });
  root.add(shell);

  const furnGroup = new THREE.Group();
  furnGroup.name = 'Kiri_Stilt_Canal_House_Furnishings';

  // Central Sunken Stone Irori Charcoal Hearth Pit + Ceiling-Hung Jizaikagi Pot Hook & Stew Kettle
  const iroriFrame = createBeveledKonohaBlockMesh(2.65, 0.32, 2.65, mp.karstRock, kp, {
    bevel: 0.032,
    cornerRadius: 0.12,
    subtleEdges: true,
  });
  iroriFrame.position.set(-1.15, 0.56, -0.45);
  furnGroup.add(iroriFrame);

  const iroriEmbers = createBeveledKonohaBlockMesh(1.95, 0.24, 1.95, EMBER_HEARTH_GLOW, kp, {
    bevel: 0.02,
    cornerRadius: 0.08,
    noEdges: true,
  });
  iroriEmbers.position.set(-1.15, 0.64, -0.45);
  furnGroup.add(iroriEmbers);

  const stewKettle = buildLatheKettlePot(palettes, mp.steelDark, mp.norenTeal, 1.55);
  stewKettle.position.set(-1.15, 0.74, -0.45);
  furnGroup.add(stewKettle);

  // Overhead timber beam spanning from rear wall to hearth + vertical Jizaikagi suspension pole touching kettle
  const hearthCrossbeam = createBeveledKonohaBlockMesh(0.28, 0.28, 5.1, mp.woodTimber, kp, {
    bevel: 0.024,
    cornerRadius: 0.05,
    subtleEdges: true,
  });
  hearthCrossbeam.position.set(-1.15, 3.85, -2.85);
  furnGroup.add(hearthCrossbeam);

  const jizaikagiPole = createBeveledKonohaDrumMesh(0.048, 0.055, 2.78, mp.steelDark, kp, {
    radialSegments: 10,
    noEdges: true,
  });
  jizaikagiPole.position.set(-1.15, 2.48, -0.45);
  furnGroup.add(jizaikagiPole);

  // 4 Cedar Seating Benches framing the Irori hearth
  for (const [bx, bz, bw, bd] of [
    [-1.15, -2.25, 2.4, 0.52],
    [-1.15, 1.35, 2.4, 0.52],
    [-2.95, -0.45, 0.52, 2.2],
    [0.65, -0.45, 0.52, 2.2],
  ] as const) {
    const bench = createBeveledKonohaBlockMesh(bw, 0.36, bd, mp.woodTimber, kp, {
      bevel: 0.025,
      cornerRadius: 0.07,
      subtleEdges: true,
    });
    bench.position.set(bx, 0.58, bz);
    furnGroup.add(bench);
  }

  // Right Zone: Indoor Canal Boat-Trapdoor Mooring Well with 4-Rail Coping Rim & Rope Bollards
  const canalCurb = createBeveledKonohaBlockMesh(2.9, 0.36, 4.4, mp.stonePath, kp, {
    bevel: 0.03,
    cornerRadius: 0.14,
    subtleEdges: true,
  });
  canalCurb.position.set(3.15, 0.58, 0.85);
  furnGroup.add(canalCurb);

  const canalWater = createBeveledKonohaBlockMesh(2.58, 0.08, 4.08, mp.canalWater, kp, {
    bevel: 0.015,
    cornerRadius: 0.08,
    noEdges: true,
  });
  canalWater.position.set(3.15, 0.75, 0.85);
  furnGroup.add(canalWater);

  for (const rz of [-2.12, 2.12]) {
    const railFB = createBeveledKonohaBlockMesh(3.02, 0.08, 0.2, mp.steelDark, kp, {
      bevel: 0.016,
      cornerRadius: 0.04,
      subtleEdges: true,
    });
    railFB.position.set(3.15, 0.77, 0.85 + rz);
    furnGroup.add(railFB);
  }
  for (const rx of [-1.38, 1.38]) {
    const railLR = createBeveledKonohaBlockMesh(0.2, 0.08, 4.52, mp.steelDark, kp, {
      bevel: 0.016,
      cornerRadius: 0.04,
      subtleEdges: true,
    });
    railLR.position.set(3.15 + rx, 0.77, 0.85);
    furnGroup.add(railLR);
  }

  for (const pz of [-0.85, 2.55]) {
    const mooringPost = createBeveledKonohaDrumMesh(0.14, 0.16, 0.72, mp.woodTimber, kp, {
      radialSegments: 12,
      subtleEdges: true,
    });
    mooringPost.position.set(1.85, 0.76, pz);
    furnGroup.add(mooringPost);
  }

  // Rear-wall Moisture-Proof Weapon & Mist Cloak Wardrobe + Louvered Shutters
  const wardrobe = buildVillageScrollShelf(
    palettes,
    2.4,
    2.85,
    0.68,
    mp.steelDark,
    mp.indigoRoof,
    [mp.norenTeal, mp.plumRoof, PAPER_CREAM_MAT],
  );
  wardrobe.position.set(2.4, 0.42, -4.75);
  furnGroup.add(wardrobe);

  furnGroup.add(
    buildLivedInHomeDressings(palettes, {
      isLarge2x2: true,
      beamMat: mp.woodTimber,
      frameMat: mp.steelDark,
      accentMat: mp.norenTeal,
      glowMat: mp.lanternGlow,
      matColor: mp.indigoRoof,
    }),
  );

  addExplode(explodeLayers, furnGroup, 1.15);
  root.add(furnGroup);

  return {
    root,
    explodeLayers,
    animatedGates: [],
    animatedBeacons: [iroriEmbers],
  };
}

/**
 * 8. KIRIGAKURE COASTAL TOWNHOUSE & HERBAL DRYING LOFT (2x1 · H 4.4m)
 */
function buildInteriorKiriMistClanTownhouse(palettes: NarutoStudioPalettes): BuiltNarutoPiece {
  const mp = palettes.kiri;
  const kp = palettes.konoha;
  const root = new THREE.Group();
  root.name = 'Kiri_Interior_06_Coastal_Townhouse_And_Hearth';
  const explodeLayers: ExplodeLayerEntry[] = [];

  const shell = buildVillageCutawayShell(palettes, {
    w: 11.2,
    d: 5.4,
    wallH: 3.8,
    plinthMat: mp.karstRock,
    floorMat: mp.woodTimber,
    wallMat: mp.concreteLight,
    wainscotMat: mp.stonePath,
    pillarMat: mp.steelDark,
    crownMat: mp.norenTeal,
    accentMat: mp.indigoRoof,
    bracketMat: mp.steelDark,
  });
  root.add(shell);

  const furnGroup = new THREE.Group();
  furnGroup.name = 'Kiri_Coastal_Townhouse_Furnishings';

  // Left Zone: Corner Stone-and-Iron Coastal Heating Stove with Tall Flue Pipe against humidity
  const stovePlinth = createBeveledKonohaBlockMesh(1.65, 0.28, 1.65, mp.karstRock, kp, {
    bevel: 0.028,
    cornerRadius: 0.1,
    subtleEdges: true,
  });
  stovePlinth.position.set(-3.95, 0.54, -1.35);
  furnGroup.add(stovePlinth);

  const stoveBody = buildLatheKettlePot(palettes, mp.steelDark, mp.norenTeal, 2.35);
  stoveBody.position.set(-3.95, 0.66, -1.35);
  furnGroup.add(stoveBody);

  const stoveFlue = createBeveledKonohaDrumMesh(0.14, 0.16, 2.55, mp.steelDark, kp, {
    radialSegments: 14,
    subtleEdges: true,
  });
  stoveFlue.position.set(-3.95, 2.52, -1.35);
  furnGroup.add(stoveFlue);

  const stoveFirebox = createBeveledKonohaBlockMesh(0.46, 0.32, 0.42, EMBER_HEARTH_GLOW, kp, {
    bevel: 0.018,
    noEdges: true,
  });
  stoveFirebox.position.set(-3.95, 0.92, -0.92);
  furnGroup.add(stoveFirebox);

  // Center Zone: Dark-Stained Cedar Dining Chabudai & Indigo Cushions
  const mistTable = buildChabudaiAndCushions(
    palettes,
    2.35,
    1.35,
    0.5,
    mp.woodTimber,
    mp.norenTeal,
    mp.indigoRoof,
  );
  mistTable.position.set(-0.35, 0.43, 0.15);
  furnGroup.add(mistTable);

  const teaKettle = buildLatheKettlePot(palettes, mp.plumRoof, mp.norenTeal, 0.95);
  teaKettle.position.set(-0.35, 0.96, 0.15);
  furnGroup.add(teaKettle);

  // Right Zone: Raised Moisture-Free Sleeping Platform + Wakizashi Blade Stand
  const bedDais = createBeveledKonohaBlockMesh(3.2, 0.34, 2.35, mp.woodTimber, kp, {
    bevel: 0.028,
    cornerRadius: 0.1,
    subtleEdges: true,
  });
  bedDais.position.set(3.25, 0.58, -0.55);
  furnGroup.add(bedDais);

  const futonQuilt = createBeveledKonohaBlockMesh(2.75, 0.16, 1.85, mp.indigoRoof, kp, {
    bevel: 0.04,
    cornerRadius: 0.14,
    subtleEdges: true,
  });
  futonQuilt.position.set(3.25, 0.81, -0.55);
  furnGroup.add(futonQuilt);

  const pillow = createBeveledKonohaBlockMesh(0.68, 0.12, 0.44, PAPER_CREAM_MAT, kp, {
    bevel: 0.025,
    cornerRadius: 0.08,
    noEdges: true,
  });
  pillow.position.set(3.25, 0.93, -1.18);
  furnGroup.add(pillow);

  // Overhead Herbal Drying Rafter Beam spanning from Rear Wall with hanging kelp/herb bundles
  const herbBeam = createBeveledKonohaBlockMesh(3.8, 0.18, 0.24, mp.woodTimber, kp, {
    bevel: 0.02,
    subtleEdges: true,
  });
  herbBeam.position.set(0.2, 3.45, -2.18);
  furnGroup.add(herbBeam);

  for (const hx of [-1.1, 0.2, 1.5]) {
    const herbBundle = createBeveledKonohaDrumMesh(0.06, 0.18, 0.62, mp.mossCanopy, kp, {
      radialSegments: 10,
      subtleEdges: true,
    });
    herbBundle.position.set(hx, 3.12, -2.18);
    furnGroup.add(herbBundle);
  }

  furnGroup.add(
    buildLivedInHomeDressings(palettes, {
      isLarge2x2: false,
      beamMat: mp.woodTimber,
      frameMat: mp.steelDark,
      accentMat: mp.plumRoof,
      glowMat: mp.lanternGlow,
      matColor: mp.norenTeal,
    }),
  );

  addExplode(explodeLayers, furnGroup, 1.0);
  root.add(furnGroup);

  return {
    root,
    explodeLayers,
    animatedGates: [],
    animatedBeacons: [stoveFirebox],
  };
}

/**
 * 9. KIRIGAKURE STILT-DECK, IRORI HEARTH & LOUVERED SCREEN KIT (2x1 · H 4.2m)
 */
function buildInteriorKiriResidentialModularKit(palettes: NarutoStudioPalettes): BuiltNarutoPiece {
  const mp = palettes.kiri;
  const kp = palettes.konoha;
  const root = new THREE.Group();
  root.name = 'Kiri_Interior_07_Residential_Modular_Kit';
  const explodeLayers: ExplodeLayerEntry[] = [];

  root.add(buildModularKitPlinth(palettes, mp.karstRock, mp.woodTimber));

  const kitGroup = new THREE.Group();
  kitGroup.name = 'Kiri_Modular_Residential_Modules';

  // Module 1: Moisture-Sealed Banded Stone & Timber Wall with Louvered Mist Shutter (H 4.2m)
  const kiriWall = createBeveledKonohaBlockMesh(4.2, 3.62, 0.34, mp.concreteLight, kp, {
    bevel: 0.028,
    cornerRadius: 0.07,
    subtleEdges: true,
  });
  kiriWall.position.set(-2.8, 0.38 + 1.81, -1.85);
  kitGroup.add(kiriWall);

  const kiriCrown = createBeveledKonohaBlockMesh(4.44, 0.16, 0.54, mp.indigoRoof, kp, {
    bevel: 0.028,
    cornerRadius: 0.07,
    subtleEdges: true,
  });
  kiriCrown.position.set(-2.8, 4.12, -1.85);
  kitGroup.add(kiriCrown);

  const shutterFrame = createBeveledKonohaBlockMesh(1.65, 1.45, 0.42, mp.steelDark, kp, {
    bevel: 0.022,
    cornerRadius: 0.05,
    subtleEdges: true,
  });
  shutterFrame.position.set(-2.8, 2.45, -1.82);
  kitGroup.add(shutterFrame);

  const shutterGlow = createBeveledKonohaBlockMesh(1.38, 1.18, 0.44, mp.lanternGlow, kp, {
    bevel: 0.015,
    noEdges: true,
  });
  shutterGlow.position.set(-2.8, 2.45, -1.82);
  kitGroup.add(shutterGlow);

  for (const px of [-4.8, -0.8]) {
    const post = createBeveledKonohaBlockMesh(0.28, 3.68, 0.38, mp.steelDark, kp, {
      bevel: 0.024,
      cornerRadius: 0.05,
      subtleEdges: true,
    });
    post.position.set(px, 0.38 + 1.84, -1.85);
    kitGroup.add(post);
  }

  for (const sy of [2.1, 2.45, 2.8]) {
    const louver = createBeveledKonohaBlockMesh(1.52, 0.09, 0.46, mp.norenTeal, kp, {
      bevel: 0.014,
      noEdges: true,
    });
    louver.position.set(-2.8, sy, -1.82);
    kitGroup.add(louver);
  }

  // Module 2: Modular Sunken Irori Stone Hearth Module with Stew Kettle & 4 Cedar Hearth Benches
  const iroriMod = createBeveledKonohaBlockMesh(2.2, 0.34, 2.2, mp.karstRock, kp, {
    bevel: 0.03,
    cornerRadius: 0.12,
    subtleEdges: true,
  });
  iroriMod.position.set(-2.6, 0.58, 0.65);
  kitGroup.add(iroriMod);

  const iroriCoal = createBeveledKonohaBlockMesh(1.55, 0.24, 1.55, EMBER_HEARTH_GLOW, kp, {
    bevel: 0.02,
    noEdges: true,
  });
  iroriCoal.position.set(-2.6, 0.66, 0.65);
  kitGroup.add(iroriCoal);

  const kettle = buildLatheKettlePot(palettes, mp.steelDark, mp.norenTeal, 1.35);
  kettle.position.set(-2.6, 0.76, 0.65);
  kitGroup.add(kettle);

  for (const [bx, bz, bw, bd] of [
    [-2.6, -0.72, 1.9, 0.38],
    [-2.6, 2.02, 1.9, 0.38],
    [-3.95, 0.65, 0.38, 1.9],
    [-1.25, 0.65, 0.38, 1.9],
  ] as const) {
    const hBench = createBeveledKonohaBlockMesh(bw, 0.32, bd, mp.woodTimber, kp, {
      bevel: 0.02,
      cornerRadius: 0.05,
      subtleEdges: true,
    });
    hBench.position.set(bx, 0.56, bz);
    kitGroup.add(hBench);
  }

  // Module 3: Dark-Timber Sea Chest with Iron Straps & Louvered Room Partition
  const partition = createBeveledKonohaBlockMesh(2.3, 2.35, 0.2, mp.woodTimber, kp, {
    bevel: 0.024,
    cornerRadius: 0.05,
    subtleEdges: true,
  });
  partition.position.set(2.3, 1.56, -1.75);
  kitGroup.add(partition);

  for (const lx of [1.6, 2.3, 3.0]) {
    const pSlat = createBeveledKonohaBlockMesh(0.14, 2.1, 0.24, mp.indigoRoof, kp, {
      bevel: 0.015,
      noEdges: true,
    });
    pSlat.position.set(lx, 1.56, -1.75);
    kitGroup.add(pSlat);
  }

  const seaChest = createBeveledKonohaBlockMesh(1.85, 0.86, 0.92, mp.steelDark, kp, {
    bevel: 0.03,
    cornerRadius: 0.08,
    subtleEdges: true,
  });
  seaChest.position.set(2.3, 0.84, 0.75);
  kitGroup.add(seaChest);

  for (const sx of [1.65, 2.3, 2.95]) {
    const strap = createBeveledKonohaBlockMesh(0.1, 0.9, 0.96, mp.norenTeal, kp, {
      bevel: 0.012,
      noEdges: true,
    });
    strap.position.set(sx, 0.84, 0.75);
    kitGroup.add(strap);
  }

  addExplode(explodeLayers, kitGroup, 1.0);
  root.add(kitGroup);

  return {
    root,
    explodeLayers,
    animatedGates: [],
    animatedBeacons: [iroriCoal],
  };
}

/* ============================================================================
 * D. HIDDEN CLOUD (KUMOGAKURE) RESIDENTIAL INTERIORS (3 PIECES)
 * ========================================================================== */

/**
 * 10. KUMOGAKURE HIGH-PEAK TIMBER & STEEL PENTHOUSE RESIDENCE (2x2 · H 5.1m)
 */
function buildInteriorKumoAlpineTimberPenthouse(palettes: NarutoStudioPalettes): BuiltNarutoPiece {
  const cp = palettes.kumo;
  const kp = palettes.konoha;
  const root = new THREE.Group();
  root.name = 'Kumo_Interior_05_Alpine_Timber_Penthouse';
  const explodeLayers: ExplodeLayerEntry[] = [];

  const shell = buildVillageCutawayShell(palettes, {
    w: 11.2,
    d: 11.2,
    wallH: 4.5,
    plinthMat: cp.alpineRockDark,
    floorMat: cp.woodTimber,
    wallMat: cp.steelHull,
    wainscotMat: cp.steelDark,
    pillarMat: cp.steelDark,
    crownMat: cp.raikageGold,
    accentMat: cp.raikageGold,
    bracketMat: cp.steelDark,
  });
  root.add(shell);

  const furnGroup = new THREE.Group();
  furnGroup.name = 'Kumo_Alpine_Penthouse_Furnishings';

  // Left-Rear Elevated Mezzanine Sleeping Loft + Heavy Timber-and-Steel Staircase
  const loftDeck = createBeveledKonohaBlockMesh(4.6, 0.24, 3.4, cp.woodTimber, kp, {
    bevel: 0.03,
    cornerRadius: 0.1,
    subtleEdges: true,
  });
  loftDeck.position.set(-2.55, 2.15, -3.25);
  furnGroup.add(loftDeck);

  for (const [px, pz] of [
    [-4.55, -1.75],
    [-0.55, -1.75],
    [-0.55, -4.65],
  ] as const) {
    const loftPost = createBeveledKonohaBlockMesh(0.26, 1.75, 0.26, cp.steelDark, kp, {
      bevel: 0.022,
      subtleEdges: true,
    });
    loftPost.position.set(px, 1.25, pz);
    furnGroup.add(loftPost);
  }

  // Loft bed mattress & gold-trimmed guardrail
  const loftRail = createBeveledKonohaBlockMesh(4.4, 0.48, 0.14, cp.raikageGold, kp, {
    bevel: 0.02,
    subtleEdges: true,
  });
  loftRail.position.set(-2.55, 2.5, -1.65);
  furnGroup.add(loftRail);

  const loftBed = createBeveledKonohaBlockMesh(2.6, 0.28, 1.9, cp.ceruleanCarpet, kp, {
    bevel: 0.04,
    cornerRadius: 0.14,
    subtleEdges: true,
  });
  loftBed.position.set(-2.75, 2.38, -3.35);
  furnGroup.add(loftBed);

  // 5-Step Heavy Timber & Steel Staircase leading up to the Mezzanine Loft
  for (let s = 0; s < 5; s++) {
    const stepH = (s + 1) * 0.34;
    const stairBlock = createBeveledKonohaBlockMesh(1.35, stepH, 0.56, cp.woodTimber, kp, {
      bevel: 0.02,
      cornerRadius: 0.05,
      subtleEdges: true,
    });
    stairBlock.position.set(-4.15, 0.42 + stepH * 0.5, 0.65 - s * 0.52);
    furnGroup.add(stairBlock);
  }

  // Central Cast-Iron & Brass Alpine Heating Stove with Tall Exhaust Pipe against mountain cold
  const stoveHearth = createBeveledKonohaDrumMesh(1.15, 1.25, 0.22, cp.alpineRockDark, kp, {
    radialSegments: 20,
    subtleEdges: true,
  });
  stoveHearth.position.set(0.65, 0.52, -0.45);
  furnGroup.add(stoveHearth);

  const alpineStove = buildLatheKettlePot(palettes, cp.steelDark, cp.raikageGold, 2.45);
  alpineStove.position.set(0.65, 0.62, -0.45);
  furnGroup.add(alpineStove);

  const stoveGlow = createBeveledKonohaBlockMesh(0.48, 0.34, 0.44, EMBER_HEARTH_GLOW, kp, {
    bevel: 0.02,
    noEdges: true,
  });
  stoveGlow.position.set(0.65, 0.9, 0.02);
  furnGroup.add(stoveGlow);

  const fluePipe = createBeveledKonohaDrumMesh(0.15, 0.17, 2.95, cp.steelDark, kp, {
    radialSegments: 14,
    subtleEdges: true,
  });
  fluePipe.position.set(0.65, 2.75, -0.45);
  furnGroup.add(fluePipe);

  // Right Zone: Panoramic Cloud-Observer Window & Brass Telescope on Tripod + Lounge Table
  const loungeRug = createBeveledKonohaBlockMesh(3.8, 0.06, 2.9, cp.ceruleanCarpet, kp, {
    bevel: 0.015,
    cornerRadius: 0.1,
    subtleEdges: true,
  });
  loungeRug.position.set(2.35, 0.45, 2.15);
  furnGroup.add(loungeRug);

  const loungeTable = buildChabudaiAndCushions(
    palettes,
    2.2,
    1.3,
    0.5,
    cp.woodTimber,
    cp.raikageGold,
    cp.crimsonLeather,
  );
  loungeTable.position.set(2.35, 0.46, 2.15);
  furnGroup.add(loungeTable);

  // Brass Cloud-Sea Telescope beside Rear Panoramic Window
  const tripodStand = createBeveledKonohaDrumMesh(0.08, 0.46, 1.15, cp.steelDark, kp, {
    radialSegments: 10,
    subtleEdges: true,
  });
  tripodStand.position.set(3.25, 0.98, -3.55);
  furnGroup.add(tripodStand);

  const telescopeTube = createBeveledKonohaDrumMesh(0.12, 0.07, 1.05, cp.raikageGold, kp, {
    radialSegments: 14,
    subtleEdges: true,
  });
  telescopeTube.rotation.x = Math.PI * 0.38;
  telescopeTube.position.set(3.25, 1.62, -3.55);
  furnGroup.add(telescopeTube);

  furnGroup.add(
    buildLivedInHomeDressings(palettes, {
      isLarge2x2: true,
      beamMat: cp.steelDark,
      frameMat: cp.raikageGold,
      accentMat: cp.crimsonLeather,
      glowMat: cp.beaconGlow,
      matColor: cp.ceruleanCarpet,
    }),
  );

  addExplode(explodeLayers, furnGroup, 1.15);
  root.add(furnGroup);

  return {
    root,
    explodeLayers,
    animatedGates: [],
    animatedBeacons: [stoveGlow],
  };
}

/**
 * 11. KUMOGAKURE CLIFFSIDE FAMILY HOME & TRAINING DEN (2x1 · H 4.4m)
 */
function buildInteriorKumoCloudShinobiLoftHome(palettes: NarutoStudioPalettes): BuiltNarutoPiece {
  const cp = palettes.kumo;
  const kp = palettes.konoha;
  const root = new THREE.Group();
  root.name = 'Kumo_Interior_06_Cliffside_Shinobi_Loft_Home';
  const explodeLayers: ExplodeLayerEntry[] = [];

  const shell = buildVillageCutawayShell(palettes, {
    w: 11.2,
    d: 5.4,
    wallH: 3.8,
    plinthMat: cp.alpineRockDark,
    floorMat: cp.woodTimber,
    wallMat: cp.steelHull,
    wainscotMat: cp.steelDark,
    pillarMat: cp.steelDark,
    crownMat: cp.raikageGold,
    accentMat: cp.crimsonLeather,
    bracketMat: cp.steelDark,
  });
  root.add(shell);

  const furnGroup = new THREE.Group();
  furnGroup.name = 'Kumo_Family_Home_Furnishings';

  // Left Zone: Alpine Timber & Steel Bunk/Daybed Platform + Weight Dumbbell Set
  const bedFrame = createBeveledKonohaBlockMesh(3.3, 0.42, 2.1, cp.steelDark, kp, {
    bevel: 0.03,
    cornerRadius: 0.1,
    subtleEdges: true,
  });
  bedFrame.position.set(-3.15, 0.62, -1.15);
  furnGroup.add(bedFrame);

  const bedQuilt = createBeveledKonohaBlockMesh(2.95, 0.18, 1.8, cp.ceruleanCarpet, kp, {
    bevel: 0.04,
    cornerRadius: 0.12,
    subtleEdges: true,
  });
  bedQuilt.position.set(-3.15, 0.9, -1.15);
  furnGroup.add(bedQuilt);

  // Center Zone: Heated Cloud-Brazier Dining Table + Crimson Cushions
  const cloudTable = buildChabudaiAndCushions(
    palettes,
    2.25,
    1.3,
    0.5,
    cp.woodTimber,
    cp.raikageGold,
    cp.crimsonLeather,
  );
  cloudTable.position.set(0.35, 0.43, 0.25);
  furnGroup.add(cloudTable);

  const kettle = buildLatheKettlePot(palettes, cp.raikageGold, cp.steelDark, 1.05);
  kettle.position.set(0.35, 0.96, 0.25);
  furnGroup.add(kettle);

  // Right Zone: Cloud Kenjutsu & Enka/Rhyme Scroll Shelf + Training Dumbbell Pair
  const kumoShelf = buildVillageScrollShelf(
    palettes,
    2.3,
    2.7,
    0.66,
    cp.steelDark,
    cp.raikageGold,
    [cp.raikageGold, cp.ceruleanCarpet, cp.crimsonLeather],
  );
  kumoShelf.position.set(3.45, 0.42, -1.82);
  furnGroup.add(kumoShelf);

  const gymPad = createBeveledKonohaBlockMesh(1.9, 0.06, 1.35, cp.ceruleanCarpet, kp, {
    bevel: 0.015,
    cornerRadius: 0.08,
    noEdges: true,
  });
  gymPad.position.set(3.45, 0.45, 0.85);
  furnGroup.add(gymPad);

  for (const dx of [2.95, 3.95]) {
    const dbBar = createBeveledKonohaDrumMesh(0.045, 0.045, 0.68, cp.steelTrim, kp, {
      radialSegments: 10,
      noEdges: true,
    });
    dbBar.rotation.z = Math.PI * 0.5;
    dbBar.position.set(dx, 0.68, 0.85);
    furnGroup.add(dbBar);

    for (const wx of [-0.24, 0.24]) {
      const plate = createBeveledKonohaDrumMesh(0.22, 0.22, 0.1, cp.steelDark, kp, {
        radialSegments: 14,
        subtleEdges: true,
      });
      plate.rotation.z = Math.PI * 0.5;
      plate.position.set(dx + wx, 0.68, 0.85);
      furnGroup.add(plate);
    }
  }

  furnGroup.add(
    buildLivedInHomeDressings(palettes, {
      isLarge2x2: false,
      beamMat: cp.steelDark,
      frameMat: cp.raikageGold,
      accentMat: cp.ceruleanCarpet,
      glowMat: cp.beaconGlow,
      matColor: cp.crimsonLeather,
    }),
  );

  addExplode(explodeLayers, furnGroup, 1.0);
  root.add(furnGroup);

  return {
    root,
    explodeLayers,
    animatedGates: [],
    animatedBeacons: [],
  };
}

/**
 * 12. KUMOGAKURE STEEL-TIMBER RESIDENTIAL WALL, STAIR & STOVE KIT (2x1 · H 4.2m)
 */
function buildInteriorKumoResidentialModularKit(palettes: NarutoStudioPalettes): BuiltNarutoPiece {
  const cp = palettes.kumo;
  const kp = palettes.konoha;
  const root = new THREE.Group();
  root.name = 'Kumo_Interior_07_Residential_Modular_Kit';
  const explodeLayers: ExplodeLayerEntry[] = [];

  root.add(buildModularKitPlinth(palettes, cp.alpineRockDark, cp.woodTimber));

  const kitGroup = new THREE.Group();
  kitGroup.name = 'Kumo_Modular_Residential_Modules';

  // Module 1: Fluted Steel & Alpine Timber Residential Wall with Gold-Trimmed Window (H 4.2m)
  const kumoWall = createBeveledKonohaBlockMesh(4.2, 3.62, 0.34, cp.steelHull, kp, {
    bevel: 0.028,
    cornerRadius: 0.07,
    subtleEdges: true,
  });
  kumoWall.position.set(-2.8, 0.38 + 1.81, -1.85);
  kitGroup.add(kumoWall);

  const kumoCrown = createBeveledKonohaBlockMesh(4.44, 0.16, 0.54, cp.raikageGold, kp, {
    bevel: 0.028,
    cornerRadius: 0.07,
    subtleEdges: true,
  });
  kumoCrown.position.set(-2.8, 4.12, -1.85);
  kitGroup.add(kumoCrown);

  const winFrame = createBeveledKonohaBlockMesh(1.85, 1.45, 0.42, cp.raikageGold, kp, {
    bevel: 0.022,
    subtleEdges: true,
  });
  winFrame.position.set(-2.8, 2.45, -1.82);
  kitGroup.add(winFrame);

  const winGlow = createBeveledKonohaBlockMesh(1.58, 1.18, 0.44, cp.beaconGlow, kp, {
    bevel: 0.015,
    noEdges: true,
  });
  winGlow.position.set(-2.8, 2.45, -1.82);
  kitGroup.add(winGlow);

  for (const px of [-4.8, -0.8]) {
    const post = createBeveledKonohaBlockMesh(0.28, 3.68, 0.38, cp.steelDark, kp, {
      bevel: 0.024,
      cornerRadius: 0.05,
      subtleEdges: true,
    });
    post.position.set(px, 0.38 + 1.84, -1.85);
    kitGroup.add(post);
  }

  for (const bx of [-3.3, -2.8, -2.3]) {
    const mullion = createBeveledKonohaBlockMesh(0.08, 1.32, 0.45, cp.steelDark, kp, {
      bevel: 0.012,
      noEdges: true,
    });
    mullion.position.set(bx, 2.45, -1.82);
    kitGroup.add(mullion);
  }

  // Module 2: Modular 4-Step Timber & Steel Mezzanine Staircase with Stringers
  for (let s = 0; s < 4; s++) {
    const sh = (s + 1) * 0.36;
    const step = createBeveledKonohaBlockMesh(1.4, sh, 0.52, cp.woodTimber, kp, {
      bevel: 0.02,
      cornerRadius: 0.05,
      subtleEdges: true,
    });
    step.position.set(1.55, 0.42 + sh * 0.5, -0.45 - s * 0.48);
    kitGroup.add(step);
  }

  for (const sx of [0.82, 2.28]) {
    const stringer = createBeveledKonohaBlockMesh(0.12, 1.55, 2.05, cp.steelDark, kp, {
      bevel: 0.018,
      subtleEdges: true,
    });
    stringer.position.set(sx, 1.15, -1.15);
    kitGroup.add(stringer);
  }

  // Module 3: Cast-Iron Alpine Heating Stove Module with Vertical Flue Pipe & Ember Firebox
  const stovePad = createBeveledKonohaDrumMesh(0.95, 1.05, 0.2, cp.alpineRockDark, kp, {
    radialSegments: 18,
    subtleEdges: true,
  });
  stovePad.position.set(-2.6, 0.5, 0.75);
  kitGroup.add(stovePad);

  const stove = buildLatheKettlePot(palettes, cp.steelDark, cp.raikageGold, 2.1);
  stove.position.set(-2.6, 0.6, 0.75);
  kitGroup.add(stove);

  const stovePipe = createBeveledKonohaDrumMesh(0.13, 0.15, 1.85, cp.steelDark, kp, {
    radialSegments: 14,
    subtleEdges: true,
  });
  stovePipe.position.set(-2.6, 2.1, 0.75);
  kitGroup.add(stovePipe);

  const stoveFire = createBeveledKonohaBlockMesh(0.42, 0.3, 0.38, EMBER_HEARTH_GLOW, kp, {
    bevel: 0.018,
    noEdges: true,
  });
  stoveFire.position.set(-2.6, 0.85, 1.12);
  kitGroup.add(stoveFire);

  // Module 4: Riveted Steel-Trimmed Alpine Wardrobe Chest with Gold Bands
  const chest = createBeveledKonohaBlockMesh(2.1, 1.15, 0.88, cp.steelDark, kp, {
    bevel: 0.028,
    cornerRadius: 0.08,
    subtleEdges: true,
  });
  chest.position.set(3.45, 0.98, 0.85);
  kitGroup.add(chest);

  for (const cx of [2.65, 3.45, 4.25]) {
    const band = createBeveledKonohaBlockMesh(0.1, 1.19, 0.92, cp.raikageGold, kp, {
      bevel: 0.012,
      noEdges: true,
    });
    band.position.set(cx, 0.98, 0.85);
    kitGroup.add(band);
  }

  addExplode(explodeLayers, kitGroup, 1.0);
  root.add(kitGroup);

  return {
    root,
    explodeLayers,
    animatedGates: [],
    animatedBeacons: [winGlow],
  };
}

/* ============================================================================
 * E. HIDDEN STONE (IWAGAKURE) RESIDENTIAL INTERIORS (3 PIECES)
 * ========================================================================== */

/**
 * 13. IWAGAKURE CARVED-ROCK CLIFF MANOR & MONOLITH HEARTH (2x2 · H 5.1m)
 */
function buildInteriorIwaCarvedCliffCaveManor(palettes: NarutoStudioPalettes): BuiltNarutoPiece {
  const ip = palettes.iwa;
  const kp = palettes.konoha;
  const root = new THREE.Group();
  root.name = 'Iwa_Interior_05_Carved_Cliff_Cave_Manor';
  const explodeLayers: ExplodeLayerEntry[] = [];

  const shell = buildVillageCutawayShell(palettes, {
    w: 11.2,
    d: 11.2,
    wallH: 4.5,
    plinthMat: ip.canyonCrag,
    floorMat: ip.cobblePlaza,
    wallMat: ip.strataStone,
    wainscotMat: ip.stoneDark,
    pillarMat: ip.canyonCrag,
    crownMat: ip.terracottaRoof,
    accentMat: ip.crimsonTrim,
    bracketMat: ip.ironDark,
    domeRibs: true,
  });
  root.add(shell);

  const furnGroup = new THREE.Group();
  furnGroup.name = 'Iwa_Cliff_Cave_Manor_Furnishings';

  // Monolithic Carved-Stone Fireplace Hearth with Stepped Terracotta Chimney Hood along Rear Wall
  const hearthBase = createBeveledKonohaBlockMesh(3.6, 0.42, 1.65, ip.canyonCrag, kp, {
    bevel: 0.035,
    cornerRadius: 0.12,
    subtleEdges: true,
  });
  hearthBase.position.set(0, 0.62, -4.35);
  furnGroup.add(hearthBase);

  for (const sx of [-1.25, 1.25]) {
    const cheek = createBeveledKonohaBlockMesh(0.68, 1.55, 1.35, ip.strataStone, kp, {
      bevel: 0.028,
      cornerRadius: 0.08,
      subtleEdges: true,
    });
    cheek.position.set(sx, 1.56, -4.45);
    furnGroup.add(cheek);
  }

  const fireboxGlow = createBeveledKonohaBlockMesh(1.75, 0.92, 0.86, EMBER_HEARTH_GLOW, kp, {
    bevel: 0.025,
    noEdges: true,
  });
  fireboxGlow.position.set(0, 1.25, -4.55);
  furnGroup.add(fireboxGlow);

  const chimneyHood1 = createBeveledKonohaBlockMesh(3.4, 0.72, 1.48, ip.terracottaRoof, kp, {
    bevel: 0.032,
    cornerRadius: 0.1,
    subtleEdges: true,
  });
  chimneyHood1.position.set(0, 2.65, -4.42);
  furnGroup.add(chimneyHood1);

  const chimneyHood2 = createBeveledKonohaBlockMesh(2.4, 1.35, 1.12, ip.stoneDark, kp, {
    bevel: 0.028,
    cornerRadius: 0.08,
    subtleEdges: true,
  });
  chimneyHood2.position.set(0, 3.65, -4.55);
  furnGroup.add(chimneyHood2);

  // Central Angular Carved-Granite Dining Table + Monolithic Stone Benches with Crimson Cushions
  const stoneTable = buildChabudaiAndCushions(
    palettes,
    3.1,
    1.65,
    0.76,
    ip.stoneDark,
    ip.terracottaRoof,
    ip.crimsonTrim,
  );
  stoneTable.position.set(0.25, 0.42, 0.65);
  furnGroup.add(stoneTable);

  const clayPitcher = buildLatheAmphoraJar(palettes, ip.terracottaRoof, ip.beehiveStone, 0.85);
  clayPitcher.position.set(0.25, 1.22, 0.65);
  furnGroup.add(clayPitcher);

  // Left-Wall Carved-Stone Sleeping Alcove & Crystal Geode Display Pedestal
  const stoneBedDais = createBeveledKonohaBlockMesh(2.6, 0.46, 3.4, ip.canyonCrag, kp, {
    bevel: 0.035,
    cornerRadius: 0.12,
    subtleEdges: true,
  });
  stoneBedDais.position.set(-3.75, 0.64, 1.25);
  furnGroup.add(stoneBedDais);

  const crimsonBlanket = createBeveledKonohaBlockMesh(2.2, 0.18, 2.9, ip.crimsonTrim, kp, {
    bevel: 0.04,
    cornerRadius: 0.14,
    subtleEdges: true,
  });
  crimsonBlanket.position.set(-3.75, 0.94, 1.25);
  furnGroup.add(crimsonBlanket);

  // Glowing Earth-Country Multi-Spire Quartz Geode Cluster on Carved Stone Pedestal
  const geodePed = createBeveledKonohaDrumMesh(0.42, 0.52, 0.74, ip.canyonCrag, kp, {
    radialSegments: 12,
    subtleEdges: true,
  });
  geodePed.position.set(-3.85, 0.78, -3.25);
  furnGroup.add(geodePed);

  const geodeCollar = createBeveledKonohaDrumMesh(0.46, 0.44, 0.12, ip.terracottaRoof, kp, {
    radialSegments: 12,
    subtleEdges: true,
  });
  geodeCollar.position.set(-3.85, 1.18, -3.25);
  furnGroup.add(geodeCollar);

  const geodeCrystal = makeKonohaMesh(
    new THREE.LatheGeometry(
      [
        new THREE.Vector2(0, -0.44),
        new THREE.Vector2(0.29, -0.14),
        new THREE.Vector2(0.35, 0),
        new THREE.Vector2(0.29, 0.14),
        new THREE.Vector2(0, 0.44),
      ],
      6,
    ),
    CYAN_CRYSTAL_GLOW,
    kp,
    { subtleEdges: true },
  );
  geodeCrystal.scale.set(0.82, 1.4, 0.82);
  geodeCrystal.position.set(-3.85, 1.68, -3.25);
  furnGroup.add(geodeCrystal);

  for (const [ox, oz, rx, rz] of [
    [-0.22, 0.08, 0.12, 0.42],
    [0.22, -0.08, -0.12, -0.42],
    [0.08, 0.22, 0.42, -0.12],
    [-0.08, -0.22, -0.42, 0.12],
  ] as const) {
    const sideSpire = createBeveledKonohaDrumMesh(0.03, 0.13, 0.52, CYAN_CRYSTAL_GLOW, kp, {
      radialSegments: 6,
      subtleEdges: true,
    });
    sideSpire.rotation.set(rx, 0, rz);
    sideSpire.position.set(-3.85 + ox, 1.42, -3.25 + oz);
    furnGroup.add(sideSpire);
  }

  // Right-Rear Earth Scroll & Terracotta Pottery Shelf
  const iwaShelf = buildVillageScrollShelf(
    palettes,
    2.2,
    2.85,
    0.68,
    ip.canyonCrag,
    ip.terracottaRoof,
    [ip.crimsonTrim, ip.beehiveStone, ip.terracottaRoof],
  );
  iwaShelf.position.set(3.45, 0.42, -4.75);
  furnGroup.add(iwaShelf);

  furnGroup.add(
    buildLivedInHomeDressings(palettes, {
      isLarge2x2: true,
      beamMat: ip.canyonCrag,
      frameMat: ip.terracottaRoof,
      accentMat: ip.crimsonTrim,
      glowMat: ip.lanternGlow,
      matColor: ip.beehiveStone,
    }),
  );

  addExplode(explodeLayers, furnGroup, 1.15);
  root.add(furnGroup);

  return {
    root,
    explodeLayers,
    animatedGates: [],
    animatedBeacons: [fireboxGlow, geodeCrystal],
  };
}

/**
 * 14. IWAGAKURE BEEHIVE STONE DWELLING & TERRACOTTA KITCHEN (2x1 · H 4.4m)
 */
function buildInteriorIwaBeehiveStoneHome(palettes: NarutoStudioPalettes): BuiltNarutoPiece {
  const ip = palettes.iwa;
  const kp = palettes.konoha;
  const root = new THREE.Group();
  root.name = 'Iwa_Interior_06_Beehive_Stone_Family_Home';
  const explodeLayers: ExplodeLayerEntry[] = [];

  const shell = buildVillageCutawayShell(palettes, {
    w: 11.2,
    d: 5.4,
    wallH: 3.8,
    plinthMat: ip.canyonCrag,
    floorMat: ip.cobblePlaza,
    wallMat: ip.strataStone,
    wainscotMat: ip.stoneDark,
    pillarMat: ip.canyonCrag,
    crownMat: ip.terracottaRoof,
    accentMat: ip.beehiveStone,
    bracketMat: ip.ironDark,
    domeRibs: true,
  });
  root.add(shell);

  const furnGroup = new THREE.Group();
  furnGroup.name = 'Iwa_Beehive_Home_Furnishings';

  // Left Zone: Carved-Stone Sleeping Bunk Niche with Ochre & Crimson Blankets
  const stoneBunk = createBeveledKonohaBlockMesh(3.2, 0.44, 2.05, ip.stoneDark, kp, {
    bevel: 0.032,
    cornerRadius: 0.1,
    subtleEdges: true,
  });
  stoneBunk.position.set(-3.25, 0.64, -1.15);
  furnGroup.add(stoneBunk);

  const bunkQuilt = createBeveledKonohaBlockMesh(2.85, 0.18, 1.75, ip.crimsonTrim, kp, {
    bevel: 0.04,
    cornerRadius: 0.12,
    subtleEdges: true,
  });
  bunkQuilt.position.set(-3.25, 0.94, -1.15);
  furnGroup.add(bunkQuilt);

  // Center Zone: Angular Granite & Timber Dining Table + Cushions
  const diningTable = buildChabudaiAndCushions(
    palettes,
    2.2,
    1.3,
    0.52,
    ip.woodTimber,
    ip.terracottaRoof,
    ip.beehiveStone,
  );
  diningTable.position.set(0.25, 0.43, 0.25);
  furnGroup.add(diningTable);

  const stewPot = buildLatheKettlePot(palettes, ip.terracottaRoof, ip.beehiveStone, 1.1);
  stewPot.position.set(0.25, 0.98, 0.25);
  furnGroup.add(stewPot);

  // Right Zone: Terracotta Brick Beehive Kitchen Hearth & Amphora Storage Counter
  const hearthCounter = createBeveledKonohaBlockMesh(3.2, 0.92, 1.1, ip.canyonCrag, kp, {
    bevel: 0.03,
    cornerRadius: 0.08,
    subtleEdges: true,
  });
  hearthCounter.position.set(3.35, 0.88, -1.55);
  furnGroup.add(hearthCounter);

  const beehiveOven = createBeveledKonohaDrumMesh(0.45, 0.78, 1.25, ip.terracottaRoof, kp, {
    radialSegments: 16,
    subtleEdges: true,
  });
  beehiveOven.position.set(2.55, 1.85, -1.55);
  furnGroup.add(beehiveOven);

  const hearthGlow = createBeveledKonohaBlockMesh(0.48, 0.36, 0.4, EMBER_HEARTH_GLOW, kp, {
    bevel: 0.02,
    noEdges: true,
  });
  hearthGlow.position.set(2.55, 1.48, -1.02);
  furnGroup.add(hearthGlow);

  const amphora = buildLatheAmphoraJar(palettes, ip.terracottaRoof, ip.beehiveStone, 1.05);
  amphora.position.set(4.15, 1.34, -1.55);
  furnGroup.add(amphora);

  furnGroup.add(
    buildLivedInHomeDressings(palettes, {
      isLarge2x2: false,
      beamMat: ip.canyonCrag,
      frameMat: ip.terracottaRoof,
      accentMat: ip.beehiveStone,
      glowMat: ip.lanternGlow,
      matColor: ip.crimsonTrim,
    }),
  );

  addExplode(explodeLayers, furnGroup, 1.0);
  root.add(furnGroup);

  return {
    root,
    explodeLayers,
    animatedGates: [],
    animatedBeacons: [hearthGlow],
  };
}

/**
 * 15. IWAGAKURE CARVED-STONE RESIDENTIAL WALL, ARCH & HEARTH KIT (2x1 · H 4.2m)
 */
function buildInteriorIwaResidentialModularKit(palettes: NarutoStudioPalettes): BuiltNarutoPiece {
  const ip = palettes.iwa;
  const kp = palettes.konoha;
  const root = new THREE.Group();
  root.name = 'Iwa_Interior_07_Residential_Modular_Kit';
  const explodeLayers: ExplodeLayerEntry[] = [];

  root.add(buildModularKitPlinth(palettes, ip.canyonCrag, ip.cobblePlaza));

  const kitGroup = new THREE.Group();
  kitGroup.name = 'Iwa_Modular_Residential_Modules';

  // Module 1: Stratified Rock-Face Residential Wall with Arched Stone Window (H 4.2m)
  const iwaWall = createBeveledKonohaBlockMesh(4.2, 3.62, 0.36, ip.strataStone, kp, {
    bevel: 0.03,
    cornerRadius: 0.08,
    subtleEdges: true,
  });
  iwaWall.position.set(-2.8, 0.38 + 1.81, -1.85);
  kitGroup.add(iwaWall);

  const iwaCrown = createBeveledKonohaBlockMesh(4.44, 0.16, 0.56, ip.terracottaRoof, kp, {
    bevel: 0.03,
    cornerRadius: 0.08,
    subtleEdges: true,
  });
  iwaCrown.position.set(-2.8, 4.12, -1.85);
  kitGroup.add(iwaCrown);

  const archFrame = createBeveledKonohaBlockMesh(1.75, 1.55, 0.44, ip.canyonCrag, kp, {
    bevel: 0.025,
    cornerRadius: 0.12,
    subtleEdges: true,
  });
  archFrame.position.set(-2.8, 2.45, -1.82);
  kitGroup.add(archFrame);

  const archGlow = createBeveledKonohaBlockMesh(1.42, 1.25, 0.46, ip.lanternGlow, kp, {
    bevel: 0.015,
    noEdges: true,
  });
  archGlow.position.set(-2.8, 2.45, -1.82);
  kitGroup.add(archGlow);

  // Module 2: Monolithic Stone & Terracotta Fireplace Hearth Module
  const fireplaceBase = createBeveledKonohaBlockMesh(2.35, 1.35, 1.15, ip.canyonCrag, kp, {
    bevel: 0.03,
    cornerRadius: 0.1,
    subtleEdges: true,
  });
  fireplaceBase.position.set(2.35, 1.08, -1.45);
  kitGroup.add(fireplaceBase);

  const fireplaceHood = createBeveledKonohaBlockMesh(2.05, 0.85, 0.98, ip.terracottaRoof, kp, {
    bevel: 0.028,
    cornerRadius: 0.08,
    subtleEdges: true,
  });
  fireplaceHood.position.set(2.35, 2.15, -1.45);
  kitGroup.add(fireplaceHood);

  const fireGlow = createBeveledKonohaBlockMesh(1.15, 0.68, 0.5, EMBER_HEARTH_GLOW, kp, {
    bevel: 0.02,
    noEdges: true,
  });
  fireGlow.position.set(2.35, 0.92, -0.92);
  kitGroup.add(fireGlow);

  // Module 3: Carved Granite Table & Bench Set + Terracotta Amphoras
  const stoneTable = buildChabudaiAndCushions(
    palettes,
    1.85,
    1.2,
    0.48,
    ip.stoneDark,
    ip.terracottaRoof,
    ip.crimsonTrim,
  );
  stoneTable.position.set(-2.5, 0.44, 0.72);
  kitGroup.add(stoneTable);

  for (const [jx, sc] of [
    [1.85, 1.25],
    [2.95, 1.05],
  ] as const) {
    const jar = buildLatheAmphoraJar(palettes, ip.terracottaRoof, ip.beehiveStone, sc);
    jar.position.set(jx, 0.43, 0.82);
    kitGroup.add(jar);
  }

  addExplode(explodeLayers, kitGroup, 1.0);
  root.add(kitGroup);

  return {
    root,
    explodeLayers,
    animatedGates: [],
    animatedBeacons: [fireGlow],
  };
}

/* ============================================================================
 * PUBLIC DISPATCHER FOR ALL 15 FIVE-VILLAGE RESIDENTIAL INTERIORS & HOME KITS
 * ========================================================================== */

export function buildShinobiResidentialInteriorPiece(
  pieceId: ArsenalPieceId,
  palettes: NarutoStudioPalettes,
): BuiltNarutoPiece | null {
  switch (pieceId) {
    // Hidden Leaf (Konohagakure) Residential Interiors (3)
    case 'interiorKonohaHyugaClanEstate':
      return buildInteriorKonohaHyugaClanEstate(palettes);
    case 'interiorKonohaFamilyDiningKitchen':
      return buildInteriorKonohaFamilyDiningKitchen(palettes);
    case 'interiorKonohaResidentialModularKit':
      return buildInteriorKonohaResidentialModularKit(palettes);

    // Hidden Sand (Sunagakure) Residential Interiors (3)
    case 'interiorSunaChiyoPuppeteerResidence':
      return buildInteriorSunaChiyoPuppeteerResidence(palettes);
    case 'interiorSunaAdobeDomeFamilyHome':
      return buildInteriorSunaAdobeDomeFamilyHome(palettes);
    case 'interiorSunaResidentialModularKit':
      return buildInteriorSunaResidentialModularKit(palettes);

    // Hidden Mist (Kirigakure) Residential Interiors (3)
    case 'interiorKiriStiltCanalHouse':
      return buildInteriorKiriStiltCanalHouse(palettes);
    case 'interiorKiriMistClanTownhouse':
      return buildInteriorKiriMistClanTownhouse(palettes);
    case 'interiorKiriResidentialModularKit':
      return buildInteriorKiriResidentialModularKit(palettes);

    // Hidden Cloud (Kumogakure) Residential Interiors (3)
    case 'interiorKumoAlpineTimberPenthouse':
      return buildInteriorKumoAlpineTimberPenthouse(palettes);
    case 'interiorKumoCloudShinobiLoftHome':
      return buildInteriorKumoCloudShinobiLoftHome(palettes);
    case 'interiorKumoResidentialModularKit':
      return buildInteriorKumoResidentialModularKit(palettes);

    // Hidden Stone (Iwagakure) Residential Interiors (3)
    case 'interiorIwaCarvedCliffCaveManor':
      return buildInteriorIwaCarvedCliffCaveManor(palettes);
    case 'interiorIwaBeehiveStoneHome':
      return buildInteriorIwaBeehiveStoneHome(palettes);
    case 'interiorIwaResidentialModularKit':
      return buildInteriorIwaResidentialModularKit(palettes);

    default:
      return null;
  }
}
