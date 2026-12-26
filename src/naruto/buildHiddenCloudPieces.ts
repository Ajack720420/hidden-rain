import * as THREE from 'three';
import { KumoMaterialPalette } from './kumoMaterials';
import { KumoPieceId } from './narutoKitSpecs';
import {
  createAlpinePeakMesh,
  createAlpinePine,
  createArcTubeGeometry,
  createBeveledSteelBlockMesh,
  createBeveledSteelDrumMesh,
  createCircularRailing,
  createCloudCluster,
  createLatheHullMesh,
  createRaikageCrestAssembly,
  createRecessedKumoDoor,
  createRecessedKumoWindow,
  createSteelHBeamColumn,
  createSummitObservatoryPod,
  createSupplyCrate,
  makeKumoMesh,
} from './kumoGeometryHelpers';
import {
  buildCliffHouse,
  buildCloudInn,
  buildCylindricalLoft,
  buildDuplexApartment,
  buildForgeWorkshop,
  buildMarketArcade,
  buildRamenShop,
  buildShinobiOutfitter,
} from './buildHiddenCloudTownPieces';
import { buildAAAGrassCluster, buildAAARock } from './narutoFoliageEngine';

export interface ExplodeLayerEntry {
  obj: THREE.Object3D;
  baseY: number;
  lift: number;
}

export interface AnimatedGateEntry {
  left: THREE.Object3D;
  right: THREE.Object3D;
  slideDistance: number;
}

export interface BuiltNarutoPiece {
  root: THREE.Group;
  explodeLayers: ExplodeLayerEntry[];
  animatedGates: AnimatedGateEntry[];
  animatedBeacons: THREE.Object3D[];
  animatedHooks?: Array<(elapsedSec: number) => void>;
}

function addExplode(
  layers: ExplodeLayerEntry[],
  obj: THREE.Object3D,
  lift: number,
): void {
  layers.push({ obj, baseY: obj.position.y, lift });
}

/**
 * 1. Raikage Central Tower (3x3 cells = 12m x 12m, H ~22m)
 * Faithful recreation of Kumogakure's iconic inverted-teardrop fluted blue-steel citadel
 * wrapping a central mountain peak, complete with golden window belts, the Raikage 雷 crest balcony,
 * alpine pine forest crown, and golden summit lightning observatory!
 */
function buildRaikageTower(palette: KumoMaterialPalette): BuiltNarutoPiece {
  const root = new THREE.Group();
  root.name = 'Kumo_Raikage_Central_Tower';
  const explodeLayers: ExplodeLayerEntry[] = [];
  const animatedBeacons: THREE.Object3D[] = [];

  // Grounded mountain peak base & flanking rocky shoulders
  const basePeak = createAlpinePeakMesh(palette, {
    baseRadius: 5.5,
    topRadius: 2.2,
    height: 5.8,
    radialSegs: 14,
    heightSegs: 5,
    seed: 11,
    name: 'Raikage_Base_Mountain',
  });
  root.add(basePeak);

  for (const [sx, sz, rad, h, s] of [
    [-3.6, 2.8, 2.2, 7.6, 21],
    [3.8, 2.6, 2.1, 7.2, 31],
    [-3.4, -3.1, 2.4, 8.8, 41],
    [3.6, -2.9, 2.3, 8.2, 51],
  ]) {
    const crag = createAlpinePeakMesh(palette, {
      baseRadius: rad,
      topRadius: 0.45,
      height: h,
      radialSegs: 10,
      heightSegs: 4,
      seed: s,
      name: 'Raikage_Flanking_Crag',
    });
    crag.position.set(sx, 0, sz);
    root.add(crag);
  }

  // Lower stepped inverted-cone hull (y = 2.4 .. 8.8)
  const lowerHullGroup = new THREE.Group();
  lowerHullGroup.name = 'Raikage_Lower_Stepped_Hull';
  const lowerHull = createLatheHullMesh(
    palette,
    [
      [0.0, 2.2],
      [1.72, 2.2],
      [1.84, 2.34],
      [2.52, 3.6],
      [2.84, 4.96],
      [3.16, 5.18],
      [3.72, 6.8],
      [4.22, 8.48],
      [4.12, 8.62],
      [0.0, 8.62],
    ],
    palette.steelHull,
    { segments: 36, name: 'Lower_Fluted_Cone' },
  );
  lowerHullGroup.add(lowerHull);

  // Two golden-framed grid window belts on the lower stepped tiers
  const lowerWin1 = makeKumoMesh(
    new THREE.CylinderGeometry(2.74, 2.48, 0.92, 32, 1, true),
    palette.windowGrid,
    palette,
    { name: 'Lower_Window_Belt_1', subtleEdges: true },
  );
  lowerWin1.position.y = 4.15;
  lowerHullGroup.add(lowerWin1);

  const lowerWin2 = makeKumoMesh(
    new THREE.CylinderGeometry(4.06, 3.68, 1.05, 32, 1, true),
    palette.windowGrid,
    palette,
    { name: 'Lower_Window_Belt_2', subtleEdges: true },
  );
  lowerWin2.position.y = 7.2;
  lowerHullGroup.add(lowerWin2);

  // Dark metallic terrace divider rings
  for (const [rad, y] of [
    [2.95, 5.1],
    [4.28, 8.65],
  ]) {
    const ring = makeKumoMesh(
      new THREE.TorusGeometry(rad, 0.14, 8, 32),
      palette.steelDark,
      palette,
      { noEdges: true },
    );
    ring.rotation.x = Math.PI / 2;
    ring.position.y = y;
    lowerHullGroup.add(ring);
  }

  // Hero Raikage Office yellow curved balcony + 雷 crest medallion on the front (+Z)
  const officeBadgeGroup = new THREE.Group();
  officeBadgeGroup.name = 'Raikage_Office_Front_Balcony';
  const yellowTrim = makeKumoMesh(
    new THREE.CylinderGeometry(2.96, 2.86, 0.42, 20, 1, false, -Math.PI * 0.35, Math.PI * 0.7),
    palette.raikageGold,
    palette,
    { name: 'Office_Yellow_Ledge' },
  );
  yellowTrim.position.y = 3.55;
  officeBadgeGroup.add(yellowTrim);

  const crest = createRaikageCrestAssembly(palette, 0.85);
  crest.position.set(0, 4.15, 2.88);
  officeBadgeGroup.add(crest);

  // Twin ceremonial white banners on slender rigging poles flanking the Raikage Office crest (Image 5!)
  const bannerPoleGeo = new THREE.CylinderGeometry(0.03, 0.03, 2.35, 8);
  const bannerGeo = new THREE.BoxGeometry(0.6, 1.9, 0.04);
  for (const sx of [-1, 1]) {
    const rig = new THREE.Group();
    rig.position.set(sx * 1.82, 4.55, 2.74);
    rig.rotation.y = sx * 0.36;
    rig.rotation.z = -sx * 0.25;

    const pole = makeKumoMesh(bannerPoleGeo, palette.steelDark, palette, { noEdges: true });
    rig.add(pole);

    const banner = makeKumoMesh(bannerGeo, palette.bannerWhite, palette, {
      name: 'Ceremonial_White_Banner',
      edgeAngle: 40,
      subtleEdges: true,
    });
    banner.position.z = 0.05;
    rig.add(banner);

    for (const by of [-0.94, 0.94]) {
      const bar = createBeveledSteelBlockMesh(0.7, 0.085, 0.085, palette.raikageGold, palette, {
        cornerRadius: 0.02,
        bevelSize: 0.015,
        noEdges: true,
      });
      bar.position.set(0, by, 0.05);
      rig.add(bar);
    }
    officeBadgeGroup.add(rig);
  }

  // Hanging vertical steel tension tie-rods beneath the lower flared steel hull rim (Image 5!)
  const rodGeo = new THREE.CylinderGeometry(0.032, 0.032, 1.65, 8);
  for (let i = 0; i < 10; i++) {
    const ang = (i / 10) * Math.PI * 2;
    const rod = makeKumoMesh(rodGeo, palette.steelDark, palette, {
      noEdges: true,
      castShadow: false,
    });
    rod.position.set(Math.sin(ang) * 2.58, 2.75, Math.cos(ang) * 2.58);
    lowerHullGroup.add(rod);
  }

  // Four angled heavy dark-steel structural buttress fins anchoring the citadel hull to flanking crags
  for (let i = 0; i < 4; i++) {
    const ang = (i * Math.PI) / 2 + Math.PI / 4;
    const fin = createBeveledSteelBlockMesh(0.32, 2.8, 1.18, palette.steelDark, palette, {
      name: 'Citadel_Buttress_Fin',
      cornerRadius: 0.06,
      bevelSize: 0.04,
      subtleEdges: true,
    });
    fin.position.set(Math.sin(ang) * 3.75, 7.6, Math.cos(ang) * 3.75);
    fin.rotation.order = 'YXZ';
    fin.rotation.y = ang;
    fin.rotation.x = 0.28;
    lowerHullGroup.add(fin);
  }

  lowerHullGroup.add(officeBadgeGroup);
  root.add(lowerHullGroup);
  addExplode(explodeLayers, lowerHullGroup, 1.4);

  // Soft low cumulus cloud wisps curling around the mountain base shoulders
  for (const [cx, cy, cz, rx, rz, seed] of [
    [-3.4, 2.1, 3.2, 1.9, 1.5, 4],
    [3.5, 2.6, -2.8, 2.1, 1.6, 9],
  ]) {
    const wisp = createCloudCluster(palette, rx, rz, 1.35, seed);
    wisp.position.set(cx, cy, cz);
    root.add(wisp);
  }

  // Upper monumental bulbous fluted blue-steel citadel core (y = 8.6 .. 14.8)
  const upperHullGroup = new THREE.Group();
  upperHullGroup.name = 'Raikage_Upper_Citadel_Core';

  const mainBulb = createLatheHullMesh(
    palette,
    [
      [0.0, 8.6],
      [4.12, 8.6],
      [4.24, 8.74],
      [4.86, 10.12],
      [5.35, 11.8],
      [5.42, 13.4],
      [5.1, 14.52],
      [5.3, 14.72],
      [5.22, 14.84],
      [4.9, 14.84],
      [0.0, 14.76],
    ],
    palette.steelHull,
    { segments: 40, name: 'Main_Bulbous_Citadel_Hull' },
  );
  upperHullGroup.add(mainBulb);

  // Signature golden-framed equatorial window belt around the main citadel hull
  const upperWinBelt = makeKumoMesh(
    new THREE.CylinderGeometry(5.38, 5.14, 1.18, 36, 1, true),
    palette.windowGrid,
    palette,
    { name: 'Upper_Citadel_Window_Belt', subtleEdges: true },
  );
  upperWinBelt.position.y = 11.45;
  upperHullGroup.add(upperWinBelt);

  // Golden accent cornice bands framing the upper window belt and top crown rim
  for (const [rad, y, tube] of [
    [5.18, 10.82, 0.1],
    [5.44, 12.06, 0.1],
    [5.28, 14.68, 0.14],
  ]) {
    const band = makeKumoMesh(
      new THREE.TorusGeometry(rad, tube, 8, 36),
      palette.raikageGold,
      palette,
      { noEdges: true },
    );
    band.rotation.x = Math.PI / 2;
    band.position.y = y;
    upperHullGroup.add(band);
  }
  root.add(upperHullGroup);
  addExplode(explodeLayers, upperHullGroup, 3.2);

  // Summit rocky mountain cap + lush alpine pine crown ring + golden observatory dome (y = 14.7 .. 22.0)
  const summitGroup = new THREE.Group();
  summitGroup.name = 'Raikage_Summit_Crown';

  const summitPeak = createAlpinePeakMesh(palette, {
    baseRadius: 3.6,
    topRadius: 0.72,
    height: 4.5,
    radialSegs: 12,
    heightSegs: 4,
    seed: 77,
    name: 'Citadel_Summit_Peak',
  });
  summitPeak.position.y = 14.65;
  summitGroup.add(summitPeak);

  // Lush dark alpine pine forest ring crowning the citadel rim (Image 6!)
  const pineCount = 16;
  for (let i = 0; i < pineCount; i++) {
    const ang = (i / pineCount) * Math.PI * 2;
    const rad = 3.85 + (i % 2) * 0.48;
    const pine = createAlpinePine(palette, 0.78 + (i % 3) * 0.16, i % 2 === 0);
    pine.position.set(Math.cos(ang) * rad, 14.68, Math.sin(ang) * rad);
    summitGroup.add(pine);
  }

  // Golden Lightning Observatory Dome perched atop the summit peak
  const { group: observatory, pulseRing } = createSummitObservatoryPod(palette, 0.84);
  observatory.position.y = 18.2;
  summitGroup.add(observatory);
  animatedBeacons.push(pulseRing);

  root.add(summitGroup);
  addExplode(explodeLayers, summitGroup, 5.2);

  return { root, explodeLayers, animatedGates: [], animatedBeacons };
}

/**
 * 2. Raikage Office Facade Bay (2x2 cells = 8m x 8m, H ~9.6m)
 * Close-up architectural hero piece directly from Image 5:
 * Flared fluted steel-blue underbelly, tension tie-rods, bold yellow balcony & arched 雷 crest,
 * panoramic dark-teal curved glass curtain wall with vertical yellow mullions, flanking white banners,
 * dark fluted steel roof overhang, and framing cliff rock shoulders!
 */
function buildRaikageFacade(palette: KumoMaterialPalette): BuiltNarutoPiece {
  const root = new THREE.Group();
  root.name = 'Kumo_Raikage_Office_Facade';
  const explodeLayers: ExplodeLayerEntry[] = [];

  // Flanking cliff crags & central mountain pedestal
  const baseRock = createAlpinePeakMesh(palette, {
    baseRadius: 2.9,
    topRadius: 1.95,
    height: 3.1,
    radialSegs: 12,
    heightSegs: 3,
    seed: 19,
    name: 'Facade_Rock_Pedestal',
  });
  root.add(baseRock);

  for (const sx of [-1, 1]) {
    const shoulder = createAlpinePeakMesh(palette, {
      baseRadius: 1.75,
      topRadius: 0.65,
      height: 5.4,
      radialSegs: 9,
      heightSegs: 4,
      seed: sx < 0 ? 29 : 37,
      name: 'Facade_Cliff_Shoulder',
    });
    shoulder.position.set(sx * 2.9, 0, -1.05);
    root.add(shoulder);
  }

  // Flared steel-blue fluted underbelly (y = 2.4 .. 4.6)
  const underbelly = createLatheHullMesh(
    palette,
    [
      [1.75, 2.4],
      [2.25, 3.1],
      [3.05, 3.9],
      [3.58, 4.55],
      [0.0, 4.55],
    ],
    palette.steelHull,
    { segments: 32, name: 'Facade_Fluted_Underbelly' },
  );
  root.add(underbelly);

  // Hanging vertical steel tension cables under the flared belly (Image 5!)
  const cableGeo = new THREE.CylinderGeometry(0.028, 0.028, 1.55, 6);
  for (let i = -3; i <= 3; i++) {
    const ang = i * 0.28;
    const cable = makeKumoMesh(cableGeo, palette.steelDark, palette, {
      noEdges: true,
      castShadow: false,
    });
    cable.position.set(Math.sin(ang) * 2.95, 3.35, Math.cos(ang) * 2.95);
    root.add(cable);
  }

  // Main curved panoramic gallery level (y = 4.55 .. 7.85)
  const galleryGroup = new THREE.Group();
  galleryGroup.name = 'Facade_Panoramic_Gallery';

  // Lower vivid yellow curved balcony fascia ring (machined beveled steel drum)
  const lowerYellowRim = createBeveledSteelDrumMesh(
    3.68,
    3.58,
    0.62,
    palette.raikageGold,
    palette,
    { name: 'Gallery_Lower_Yellow_Fascia', radialSegs: 36, bevel: 0.07 },
  );
  lowerYellowRim.position.y = 4.86;
  galleryGroup.add(lowerYellowRim);

  // Recessed interior dark office core behind outer glass walkway
  const innerGlassCore = createBeveledSteelDrumMesh(
    2.95,
    2.95,
    2.25,
    palette.windowGrid,
    palette,
    { name: 'Inner_Office_Window_Core', radialSegs: 32, bevel: 0.05 },
  );
  innerGlassCore.position.y = 6.22;
  galleryGroup.add(innerGlassCore);

  // Outer panoramic tinted glass curtain wall
  const outerGlass = makeKumoMesh(
    new THREE.CylinderGeometry(3.48, 3.48, 2.25, 36, 1, true),
    palette.curtainGlass,
    palette,
    { name: 'Outer_Panoramic_Curtain_Wall', noEdges: true },
  );
  outerGlass.position.y = 6.22;
  galleryGroup.add(outerGlass);

  // Bold vertical yellow structural mullions ringing the panoramic glass (Image 5!)
  for (let i = 0; i < 16; i++) {
    const ang = (i / 16) * Math.PI * 2;
    const m = createBeveledSteelBlockMesh(0.15, 2.34, 0.25, palette.raikageGold, palette, {
      name: 'Yellow_Window_Mullion',
      cornerRadius: 0.025,
      bevelSize: 0.02,
      subtleEdges: true,
    });
    m.position.set(Math.sin(ang) * 3.55, 6.25, Math.cos(ang) * 3.55);
    m.rotation.y = ang;
    galleryGroup.add(m);
  }

  // Upper vivid yellow curved lintel ring (machined beveled steel drum)
  const upperYellowRim = createBeveledSteelDrumMesh(
    3.72,
    3.66,
    0.44,
    palette.raikageGold,
    palette,
    { name: 'Gallery_Upper_Yellow_Lintel', radialSegs: 36, bevel: 0.06 },
  );
  upperYellowRim.position.y = 7.56;
  galleryGroup.add(upperYellowRim);

  // Hero Raikage '雷' Crest Arch & Medallion mounted front-and-center (+Z)
  const crest = createRaikageCrestAssembly(palette, 1.12);
  crest.position.set(0, 5.78, 3.68);
  galleryGroup.add(crest);

  // Twin angled white ceremonial banners suspended on slender rigging poles (Image 5!)
  const poleGeo = new THREE.CylinderGeometry(0.032, 0.032, 3.2, 8);
  const bannerGeo = new THREE.BoxGeometry(0.76, 2.25, 0.04);
  for (const sx of [-1, 1]) {
    const rig = new THREE.Group();
    rig.position.set(sx * 2.72, 6.25, 2.68);
    rig.rotation.y = sx * 0.46;
    rig.rotation.z = -sx * 0.26;

    const pole = makeKumoMesh(poleGeo, palette.steelDark, palette, { noEdges: true });
    rig.add(pole);

    const cloth = makeKumoMesh(bannerGeo, palette.bannerWhite, palette, {
      name: 'Facade_Ceremonial_Banner',
      edgeAngle: 35,
      subtleEdges: true,
    });
    cloth.position.set(sx * 0.06, 0.15, 0.08);
    rig.add(cloth);

    galleryGroup.add(rig);
  }

  root.add(galleryGroup);
  addExplode(explodeLayers, galleryGroup, 1.5);

  // Heavy overhanging dark steel fluted roof canopy (y = 7.78 .. 9.6)
  const canopyGroup = new THREE.Group();
  canopyGroup.name = 'Facade_Roof_Canopy';

  const canopy = createLatheHullMesh(
    palette,
    [
      [0.0, 7.78],
      [3.74, 7.78],
      [4.2, 8.18],
      [4.22, 8.32],
      [4.02, 8.95],
      [3.24, 9.5],
      [3.08, 9.58],
      [0.0, 9.58],
    ],
    palette.steelHull,
    { segments: 36, name: 'Canopy_Fluted_Cap' },
  );
  canopyGroup.add(canopy);

  const canopyEdge = makeKumoMesh(
    new THREE.TorusGeometry(4.2, 0.11, 8, 32),
    palette.steelDark,
    palette,
    { noEdges: true },
  );
  canopyEdge.rotation.x = Math.PI / 2;
  canopyEdge.position.y = 8.22;
  canopyGroup.add(canopyEdge);

  root.add(canopyGroup);
  addExplode(explodeLayers, canopyGroup, 3.0);

  return { root, explodeLayers, animatedGates: [], animatedBeacons: [] };
}

/**
 * 3. Raikage's Office Interior Cutaway (2x2 cells = 8m x 8m, H ~5.2m)
 * Faithful cutaway recreation of Image 3:
 * Circular cerulean carpet, curved floor-to-ceiling mullioned panoramic window wall,
 * outer warm ochre balcony catwalk, Raikage's crimson-brown sofa & chunky steel desk,
 * olive gym mat + heavy iron barbell rack + weight stacks, and hanging punching bag!
 */
function buildRaikageInterior(palette: KumoMaterialPalette): BuiltNarutoPiece {
  const root = new THREE.Group();
  root.name = 'Kumo_Raikage_Office_Interior';
  const explodeLayers: ExplodeLayerEntry[] = [];

  // Structural circular plinth + outer warm golden-ochre balcony deck (Image 3!)
  const outerDeck = createBeveledSteelDrumMesh(
    3.92,
    3.85,
    0.44,
    palette.canyonDirt,
    palette,
    { name: 'Office_Outer_Balcony_Deck', radialSegs: 36, bevel: 0.06 },
  );
  outerDeck.position.y = 0.22;
  root.add(outerDeck);

  // Iconic vibrant cerulean circular carpeted office floor (offset +0.025m above deck — zero Z-fight)
  const carpet = createBeveledSteelDrumMesh(
    3.22,
    3.22,
    0.06,
    palette.ceruleanCarpet,
    palette,
    { name: 'Office_Cerulean_Carpet', radialSegs: 36, bevel: 0.015 },
  );
  carpet.position.y = 0.47;
  root.add(carpet);

  // Curved floor-to-ceiling panoramic window wall (210-degree arc across rear/left/back-right, open front-right cutaway!)
  const wallGroup = new THREE.Group();
  wallGroup.name = 'Office_Panoramic_Window_Wall';
  const arcStart = Math.PI * 0.72; // Rear-right sweeping around back (-Z) and left (-X) to front-left
  const arcLen = Math.PI * 1.12;

  // Lower baseboard sill & upper lintel ring strictly along window arc
  const sill = makeKumoMesh(
    createArcTubeGeometry(3.24, 0.11, arcStart, arcLen, 28),
    palette.steelDark,
    palette,
    { name: 'Window_Wall_Sill', noEdges: true },
  );
  sill.position.y = 0.56;
  wallGroup.add(sill);

  const upperLintel = makeKumoMesh(
    createArcTubeGeometry(3.26, 0.14, arcStart, arcLen, 28),
    palette.steelDark,
    palette,
    { name: 'Window_Wall_Header', noEdges: true },
  );
  upperLintel.position.y = 4.66;
  wallGroup.add(upperLintel);

  // Semi-transparent curved panoramic glass panes (strictly along arcStart..arcStart+arcLen)
  const glassMat = palette.curtainGlass.clone();
  glassMat.transparent = true;
  glassMat.opacity = 0.28;
  glassMat.side = THREE.DoubleSide;
  const curvedGlass = new THREE.Mesh(
    new THREE.CylinderGeometry(3.24, 3.24, 3.9, 24, 1, true, arcStart, arcLen),
    glassMat,
  );
  curvedGlass.name = 'Panoramic_Glass_Panes';
  curvedGlass.position.y = 2.6;
  wallGroup.add(curvedGlass);

  // Vertical dark-steel window mullions & exact arc-aligned horizontal transoms (Image 3 grid!)
  const mullionCount = 10;
  const mullionGeo = new THREE.BoxGeometry(0.11, 4.12, 0.14);
  for (let i = 0; i <= mullionCount; i++) {
    const ang = arcStart + (i / mullionCount) * arcLen;
    const x = Math.sin(ang) * 3.24;
    const z = Math.cos(ang) * 3.24;
    const m = makeKumoMesh(mullionGeo, palette.steelDark, palette, { subtleEdges: true });
    m.position.set(x, 2.64, z);
    m.rotation.y = ang;
    wallGroup.add(m);
  }
  for (const ty of [1.85, 3.3]) {
    const transom = makeKumoMesh(
      createArcTubeGeometry(3.24, 0.048, arcStart, arcLen, 28),
      palette.steelDark,
      palette,
      { noEdges: true },
    );
    transom.position.y = ty;
    wallGroup.add(transom);
  }

  // Outer balcony safety railing strictly matching the rear-left window arc (zero floating front rails!)
  wallGroup.add(createCircularRailing(palette, 3.82, 0.44, 0.82, 14, arcStart, arcLen));

  // Overhead steel cantilever gantry arm supporting the heavy punching bag from the rear-right pillar
  const gantry = makeKumoMesh(
    new THREE.BoxGeometry(0.22, 0.22, 2.2),
    palette.steelDark,
    palette,
    { name: 'Ceiling_Gantry_Beam' },
  );
  gantry.position.set(2.2, 4.68, -0.75);
  wallGroup.add(gantry);

  root.add(wallGroup);
  addExplode(explodeLayers, wallGroup, 1.8);

  // FURNITURE & PROPS (100% faithful to Image 3!)
  const propsGroup = new THREE.Group();
  propsGroup.name = 'Raikage_Office_Furniture';
  const floorY = 0.5;

  // Warm golden sunlight strips cast across the cerulean carpet near the curved window (Image 3!)
  const sunStripMat = palette.raikageGold.clone();
  sunStripMat.transparent = true;
  sunStripMat.opacity = 0.16;
  sunStripMat.roughness = 0.9;
  for (let i = 0; i < 3; i++) {
    const ang = arcStart + (0.28 + i * 0.22) * arcLen;
    const patch = new THREE.Mesh(new THREE.BoxGeometry(0.88, 0.012, 1.45), sunStripMat);
    patch.position.set(Math.sin(ang) * 2.22, floorY + 0.008, Math.cos(ang) * 2.22);
    patch.rotation.y = ang;
    propsGroup.add(patch);
  }

  // 1. Raikage's Heavy Crimson-Brown Leather Sofa (left-rear curve)
  const sofa = new THREE.Group();
  sofa.name = 'Raikage_Crimson_Sofa';
  sofa.position.set(-1.35, floorY, -0.45);
  sofa.rotation.y = 0.62;

  const sofaBase = createBeveledSteelBlockMesh(2.1, 0.36, 0.92, palette.crimsonLeather, palette, {
    name: 'Sofa_Seat',
    cornerRadius: 0.08,
    bevelSize: 0.05,
  });
  sofaBase.position.y = 0.22;
  sofa.add(sofaBase);

  // Twin plump stitched seat cushions + 4 short dark timber legs
  for (const cx of [-0.46, 0.46]) {
    const cushion = createBeveledSteelBlockMesh(0.88, 0.14, 0.74, palette.crimsonLeather, palette, {
      cornerRadius: 0.07,
      bevelSize: 0.035,
      subtleEdges: true,
    });
    cushion.position.set(cx, 0.44, 0.08);
    sofa.add(cushion);
  }
  for (const lx of [-0.94, 0.94]) {
    for (const lz of [-0.36, 0.36]) {
      const foot = makeKumoMesh(
        new THREE.CylinderGeometry(0.045, 0.035, 0.08, 8),
        palette.woodTimber,
        palette,
        { noEdges: true },
      );
      foot.position.set(lx, 0.04, lz);
      sofa.add(foot);
    }
  }

  const sofaBack = createBeveledSteelBlockMesh(2.1, 0.88, 0.28, palette.crimsonLeather, palette, {
    name: 'Sofa_Backrest',
    cornerRadius: 0.07,
    bevelSize: 0.05,
  });
  sofaBack.position.set(0, 0.52, -0.34);
  sofa.add(sofaBack);

  for (const sx of [-1, 1]) {
    const arm = createBeveledSteelBlockMesh(0.28, 0.64, 0.94, palette.crimsonLeather, palette, {
      name: 'Sofa_Armrest',
      cornerRadius: 0.07,
      bevelSize: 0.045,
    });
    arm.position.set(sx * 0.92, 0.38, 0);
    sofa.add(arm);
  }
  propsGroup.add(sofa);

  // 2. Chunky Brutalist Brushed-Steel Rectangular Desk/Table with mission scrolls & brass plaque
  const desk = new THREE.Group();
  desk.name = 'Raikage_Steel_Table';
  desk.position.set(-0.35, floorY, 0.42);
  desk.rotation.y = 0.62;

  const deskBody = createBeveledSteelBlockMesh(1.55, 0.56, 0.82, palette.brushedDeskSteel, palette, {
    name: 'Steel_Desk_Block',
    cornerRadius: 0.06,
    bevelSize: 0.035,
  });
  deskBody.position.y = 0.28;
  desk.add(deskBody);

  const deskTop = createBeveledSteelBlockMesh(1.64, 0.09, 0.9, palette.steelTrim, palette, {
    name: 'Steel_Desk_Rim',
    cornerRadius: 0.05,
    bevelSize: 0.02,
    subtleEdges: true,
  });
  deskTop.position.y = 0.58;
  desk.add(deskTop);

  // Brass Raikage nameplate + rolled mission scrolls + dossier clipboard on desk
  const nameplate = makeKumoMesh(
    new THREE.BoxGeometry(0.42, 0.11, 0.1),
    palette.raikageGold,
    palette,
    { noEdges: true },
  );
  nameplate.position.set(0.38, 0.675, 0.26);
  desk.add(nameplate);

  const dossier = makeKumoMesh(
    new THREE.BoxGeometry(0.46, 0.045, 0.34),
    palette.bannerWhite,
    palette,
    { subtleEdges: true },
  );
  dossier.position.set(-0.36, 0.645, 0.06);
  dossier.rotation.y = 0.14;
  desk.add(dossier);

  for (const [sx, sz, rot] of [
    [-0.12, -0.2, 0.22],
    [-0.22, -0.14, -0.08],
  ]) {
    const scroll = makeKumoMesh(
      new THREE.CylinderGeometry(0.036, 0.036, 0.42, 8),
      palette.bannerWhite,
      palette,
      { noEdges: true },
    );
    scroll.rotation.z = Math.PI / 2;
    scroll.rotation.y = rot;
    scroll.position.set(sx, 0.655, sz);
    desk.add(scroll);

    const tie = makeKumoMesh(
      new THREE.CylinderGeometry(0.042, 0.042, 0.07, 8),
      palette.cobaltBadge,
      palette,
      { noEdges: true },
    );
    tie.rotation.z = Math.PI / 2;
    tie.rotation.y = rot;
    tie.position.set(sx, 0.655, sz);
    desk.add(tie);
  }
  propsGroup.add(desk);

  // 3. Raikage's Workout Corner (Right-rear side: olive mat, barbell bench, giant weight plates!)
  const gymGroup = new THREE.Group();
  gymGroup.name = 'Raikage_Gym_Station';
  gymGroup.position.set(1.25, floorY, -1.05);
  gymGroup.rotation.y = -0.58;

  const mat = createBeveledSteelBlockMesh(1.65, 0.08, 1.05, palette.gymMatGreen, palette, {
    name: 'Gym_Exercise_Mat',
    cornerRadius: 0.06,
    bevelSize: 0.02,
    subtleEdges: true,
  });
  mat.position.y = 0.04;
  gymGroup.add(mat);

  // Barbell cradle stands
  for (const sz of [-0.48, 0.48]) {
    const stand = createBeveledSteelBlockMesh(0.22, 0.58, 0.18, palette.steelDark, palette, {
      cornerRadius: 0.03,
      bevelSize: 0.02,
      subtleEdges: true,
    });
    stand.position.set(-0.55, 0.32, sz);
    gymGroup.add(stand);
  }

  // Heavy iron barbell bar + chrome locking collars + giant stacked circular iron plates
  const bar = makeKumoMesh(
    new THREE.CylinderGeometry(0.035, 0.035, 1.98, 10),
    palette.brushedDeskSteel,
    palette,
    { name: 'Barbell_Shaft', noEdges: true },
  );
  bar.rotation.x = Math.PI / 2;
  bar.position.set(-0.55, 0.6, 0);
  gymGroup.add(bar);

  const collarGeo = new THREE.CylinderGeometry(0.075, 0.075, 0.07, 12);
  collarGeo.rotateX(Math.PI / 2);
  for (const sz of [-1, 1]) {
    const p1 = createBeveledSteelDrumMesh(0.36, 0.36, 0.085, palette.ironWeight, palette, {
      radialSegs: 22,
      bevel: 0.018,
      subtleEdges: true,
    });
    p1.rotation.x = Math.PI / 2;
    p1.position.set(-0.55, 0.6, sz * 0.72);
    gymGroup.add(p1);
    const p2 = createBeveledSteelDrumMesh(0.28, 0.28, 0.075, palette.ironWeight, palette, {
      radialSegs: 22,
      bevel: 0.016,
      subtleEdges: true,
    });
    p2.rotation.x = Math.PI / 2;
    p2.position.set(-0.55, 0.6, sz * 0.82);
    gymGroup.add(p2);
    const lock = makeKumoMesh(collarGeo, palette.raikageGold, palette, { noEdges: true });
    lock.position.set(-0.55, 0.6, sz * 0.9);
    gymGroup.add(lock);
  }

  // Spare stacked circular iron weight plates resting on the carpet behind the mat (Image 3!)
  for (let i = 0; i < 4; i++) {
    const sp = createBeveledSteelDrumMesh(0.26, 0.26, 0.08, palette.ironWeight, palette, {
      radialSegs: 20,
      bevel: 0.016,
      subtleEdges: true,
    });
    sp.position.set(-0.95, 0.04 + i * 0.082, -0.78);
    gymGroup.add(sp);
  }
  propsGroup.add(gymGroup);

  // 4. Heavy Hanging Leather Punching Bag suspended from ceiling gantry (far right, Image 3!)
  const bagGroup = new THREE.Group();
  bagGroup.name = 'Raikage_Punching_Bag';
  bagGroup.position.set(2.2, 0, 0.28);

  const chain = makeKumoMesh(
    new THREE.CylinderGeometry(0.025, 0.025, 1.48, 8),
    palette.steelDark,
    palette,
    { noEdges: true },
  );
  chain.position.y = 3.92;
  bagGroup.add(chain);

  const bagCollar = createBeveledSteelDrumMesh(0.285, 0.285, 0.12, palette.ironWeight, palette, {
    radialSegs: 18,
    bevel: 0.02,
    noEdges: true,
  });
  bagCollar.position.y = 3.2;
  bagGroup.add(bagCollar);

  const bag = createBeveledSteelDrumMesh(0.28, 0.26, 1.55, palette.crimsonLeather, palette, {
    name: 'Leather_Punching_Bag',
    radialSegs: 18,
    bevel: 0.06,
    subtleEdges: true,
  });
  bag.position.y = 2.42;
  bagGroup.add(bag);

  // Rounded leather dome caps top & bottom of punching bag
  for (const [cy, r] of [
    [3.16, 0.275],
    [1.68, 0.255],
  ]) {
    const capDome = makeKumoMesh(
      new THREE.SphereGeometry(r, 16, 10),
      palette.crimsonLeather,
      palette,
      { noEdges: true },
    );
    capDome.scale.set(1, 0.55, 1);
    capDome.position.y = cy;
    bagGroup.add(capDome);
  }

  // Stitched horizontal reinforcement bands around punching bag
  for (const by of [2.0, 2.85]) {
    const band = makeKumoMesh(
      new THREE.CylinderGeometry(0.288, 0.288, 0.07, 18),
      palette.steelDark,
      palette,
      { noEdges: true },
    );
    band.position.y = by;
    bagGroup.add(band);
  }
  propsGroup.add(bagGroup);

  root.add(propsGroup);

  return { root, explodeLayers, animatedGates: [], animatedBeacons: [] };
}

/**
 * 4. Lightning Relay Spire (1x1 cell = 4m x 4m, H ~12.2m)
 * Craggy alpine spire topped with Kumogakure's golden Summit Observatory Dome & cable arms!
 */
function buildSummitBeacon(palette: KumoMaterialPalette): BuiltNarutoPiece {
  const root = new THREE.Group();
  root.name = 'Kumo_Lightning_Relay_Spire';
  const explodeLayers: ExplodeLayerEntry[] = [];
  const animatedBeacons: THREE.Object3D[] = [];

  const peak = createAlpinePeakMesh(palette, {
    baseRadius: 1.9,
    topRadius: 0.65,
    height: 7.4,
    radialSegs: 11,
    heightSegs: 5,
    seed: 63,
    flatTop: true,
    name: 'Beacon_Alpine_Spire',
  });
  root.add(peak);

  // Mid-altitude machined beveled steel collar deck
  const collar = createBeveledSteelDrumMesh(1.46, 1.2, 0.56, palette.steelHull, palette, {
    name: 'Beacon_Mid_Collar',
    radialSegs: 24,
    bevel: 0.06,
  });
  collar.position.y = 5.4;
  root.add(collar);
  root.add(createCircularRailing(palette, 1.38, 5.68, 0.6, 10));

  // Clinging pines near rock base
  for (const [x, y, z, s] of [
    [-1.25, 1.2, 0.9, 0.68],
    [1.15, 2.0, -0.8, 0.62],
  ]) {
    const p = createAlpinePine(palette, s, true);
    p.position.set(x, y, z);
    root.add(p);
  }

  // Golden observatory pod + lightning arrester pinnacle
  const { group: pod, pulseRing } = createSummitObservatoryPod(palette, 0.96);
  pod.position.y = 7.25;
  root.add(pod);
  addExplode(explodeLayers, pod, 2.2);
  animatedBeacons.push(pulseRing);

  return { root, explodeLayers, animatedGates: [], animatedBeacons };
}

/**
 * 5. Circular Mountain Terrace Hub (2x2 cells = 8m x 8m, H ~7.8m)
 * Iconic Image 6 foreground terraced circular olive-slate platforms encircling a jagged crag!
 */
function buildTerraceHub(palette: KumoMaterialPalette): BuiltNarutoPiece {
  const root = new THREE.Group();
  root.name = 'Kumo_Mountain_Terrace_Hub';
  const explodeLayers: ExplodeLayerEntry[] = [];

  // Grounded rocky spire core rising through the circular terrace rings
  const coreRock = createAlpinePeakMesh(palette, {
    baseRadius: 2.8,
    topRadius: 0.62,
    height: 7.8,
    radialSegs: 12,
    heightSegs: 5,
    seed: 81,
    name: 'Terrace_Center_Crag',
  });
  root.add(coreRock);

  // Lower stepped olive-slate inverted-bowl terrace ring (y = 1.6 .. 3.8)
  const lowerRing = createLatheHullMesh(
    palette,
    [
      [0.0, 1.5],
      [2.05, 1.58],
      [2.16, 1.72],
      [2.76, 2.52],
      [3.36, 3.58],
      [3.38, 3.74],
      [3.28, 3.82],
      [0.0, 3.82],
    ],
    palette.terraceHull,
    { segments: 32, name: 'Terrace_Lower_Bowl' },
  );
  root.add(lowerRing);

  // Upper wider circular terrace bowl + warm sandstone courtyard deck (y = 3.8 .. 5.2)
  const upperDeckGroup = new THREE.Group();
  upperDeckGroup.name = 'Terrace_Upper_Plaza';

  const upperBowl = createLatheHullMesh(
    palette,
    [
      [0.0, 3.7],
      [2.82, 3.74],
      [3.42, 4.35],
      [3.88, 5.04],
      [3.9, 5.18],
      [3.8, 5.24],
      [0.0, 5.24],
    ],
    palette.terraceHull,
    { segments: 36, name: 'Terrace_Upper_Bowl' },
  );
  upperDeckGroup.add(upperBowl);

  // Warm tan sandstone walkable courtyard surface (beveled stone rim)
  const plazaTop = createBeveledSteelDrumMesh(
    3.76,
    3.76,
    0.09,
    palette.plazaStone,
    palette,
    { name: 'Terrace_Sandstone_Deck', radialSegs: 36, bevel: 0.02 },
  );
  plazaTop.position.y = 5.27;
  upperDeckGroup.add(plazaTop);

  // Dark metallic rim lip & full perimeter steel safety railings (Image 6!)
  const rim = makeKumoMesh(
    new THREE.TorusGeometry(3.86, 0.09, 8, 32),
    palette.steelDark,
    palette,
    { noEdges: true },
  );
  rim.rotation.x = Math.PI / 2;
  rim.position.y = 5.22;
  upperDeckGroup.add(rim);

  upperDeckGroup.add(createCircularRailing(palette, 3.72, 5.3, 0.78, 22));

  // Two alpine pines tucked against the center rock crag
  for (const [x, z] of [
    [-1.75, 1.35],
    [1.65, -1.45],
  ]) {
    const pine = createAlpinePine(palette, 0.65, false);
    pine.position.set(x, 5.28, z);
    upperDeckGroup.add(pine);
  }

  root.add(upperDeckGroup);
  addExplode(explodeLayers, upperDeckGroup, 1.8);

  return { root, explodeLayers, animatedGates: [], animatedBeacons: [] };
}

/**
 * 6. Cantilevered Cliff Overlook Deck (2x1 cells = 8m x 4m, H ~6.8m)
 * Semicircular steel-blue cantilevered overlook jutting from a sheer cliff face (Image 4 background!)
 */
function buildTerraceDeck(palette: KumoMaterialPalette): BuiltNarutoPiece {
  const root = new THREE.Group();
  root.name = 'Kumo_Cantilevered_Cliff_Deck';
  const explodeLayers: ExplodeLayerEntry[] = [];
  const animatedBeacons: THREE.Object3D[] = [];

  // Sheer alpine rock cliff face along rear (-Z)
  for (const [x, w, h, seed] of [
    [-2.0, 2.2, 6.8, 13],
    [0.0, 2.4, 6.6, 23],
    [2.0, 2.2, 6.9, 33],
  ]) {
    const crag = createAlpinePeakMesh(palette, {
      baseRadius: w,
      topRadius: w * 0.58,
      height: h,
      radialSegs: 9,
      heightSegs: 4,
      seed,
      name: 'Cliff_Backdrop_Wall',
    });
    crag.position.set(x, 0, -0.75);
    root.add(crag);
  }

  // Sculpted granite talus boulders, cliff-clinging alpine pines & mountain grass grounding the cliff base
  for (const [rx, rz, sx, sy, sz, seed] of [
    [-3.15, 0.38, 0.85, 0.62, 0.72, 17],
    [3.12, 0.32, 0.82, 0.58, 0.7, 29],
    [-1.45, 0.88, 0.64, 0.42, 0.56, 43],
    [1.52, 0.82, 0.68, 0.46, 0.58, 59],
  ] as const) {
    const rock = buildAAARock({
      rx: sx,
      ry: sy,
      rz: sz,
      style: 'granite',
      seed,
      withMossCap: true,
      mossSpecies: 'kumoPine',
    });
    rock.position.set(rx, sy * 0.44, rz);
    root.add(rock);
  }

  for (const [gx, gz, sc, seed] of [
    [-2.55, 0.92, 0.9, 11],
    [2.58, 0.88, 0.86, 23],
    [0.0, 1.08, 0.82, 37],
  ] as const) {
    const grass = buildAAAGrassCluster(sc, 'kumoPine', seed);
    grass.position.set(gx, 0.02, gz);
    root.add(grass);
  }

  // Twin gnarled alpine pines perched atop the left and right cliff shoulders
  for (const [px, py, pz, sc] of [
    [-2.55, 5.75, -0.95, 0.72],
    [2.58, 5.85, -0.92, 0.68],
  ] as const) {
    const pine = createAlpinePine(palette, sc, false);
    pine.position.set(px, py, pz);
    root.add(pine);
  }

  // Reinforced concrete/steel lower cliff foundation buttress wall receiving the diagonal cantilever struts
  const anchorWall = createBeveledSteelBlockMesh(4.6, 2.55, 0.92, palette.steelDark, palette, {
    name: 'Cliff_Anchor_Buttress',
    cornerRadius: 0.08,
    bevelSize: 0.04,
    subtleEdges: true,
  });
  anchorWall.position.set(0, 1.275, 0.15);
  root.add(anchorWall);

  // Cantilevered semicircular steel terrace & glass gallery jutting toward +Z
  const deckGroup = new THREE.Group();
  deckGroup.name = 'Cantilevered_Gallery_Deck';

  // Curved underside steel hull apron + horizontal welded rib belt
  const apron = makeKumoMesh(
    new THREE.CylinderGeometry(3.25, 2.45, 0.95, 28, 1, false, -Math.PI / 2, Math.PI),
    palette.steelHull,
    palette,
    { name: 'Cantilever_Apron' },
  );
  apron.position.set(0, 3.65, -0.4);
  deckGroup.add(apron);

  const apronBelt = makeKumoMesh(
    createArcTubeGeometry(3.24, 0.065, -Math.PI / 2, Math.PI, 28),
    palette.steelDark,
    palette,
    { noEdges: true },
  );
  apronBelt.position.set(0, 4.12, -0.4);
  deckGroup.add(apronBelt);

  // Curved panoramic window gallery wall + vertical bolted structural steel mullions
  const glassBand = makeKumoMesh(
    new THREE.CylinderGeometry(3.12, 3.12, 1.42, 28, 1, false, -Math.PI / 2, Math.PI),
    palette.windowGrid,
    palette,
    { name: 'Cantilever_Window_Gallery', subtleEdges: true },
  );
  glassBand.position.set(0, 4.82, -0.4);
  deckGroup.add(glassBand);

  for (let i = -3; i <= 3; i++) {
    const a = i * 0.44;
    const mullion = createBeveledSteelBlockMesh(0.14, 1.54, 0.16, palette.steelDark, palette, {
      cornerRadius: 0.02,
      bevelSize: 0.012,
      noEdges: true,
    });
    mullion.position.set(Math.sin(a) * 3.16, 4.82, -0.4 + Math.cos(a) * 3.16);
    mullion.rotation.y = a;
    deckGroup.add(mullion);
  }

  // Broad overhanging circular steel umbrella eave roof + golden curved fascia rim band
  const eaveRoof = makeKumoMesh(
    new THREE.CylinderGeometry(3.45, 3.72, 0.48, 28, 1, false, -Math.PI / 2, Math.PI),
    palette.steelDark,
    palette,
    { name: 'Cantilever_Overhang_Roof' },
  );
  eaveRoof.position.set(0, 5.76, -0.4);
  deckGroup.add(eaveRoof);

  const goldEaveBand = makeKumoMesh(
    createArcTubeGeometry(3.68, 0.068, -Math.PI / 2, Math.PI, 28),
    palette.raikageGold,
    palette,
    { noEdges: true },
  );
  goldEaveBand.position.set(0, 5.56, -0.4);
  deckGroup.add(goldEaveBand);

  // Walkable sandstone upper terrace deck + inlaid compass accent ring + semicircular steel safety railing
  const topDeck = makeKumoMesh(
    new THREE.CylinderGeometry(3.38, 3.38, 0.1, 28, 1, false, -Math.PI / 2, Math.PI),
    palette.plazaStone,
    palette,
    { subtleEdges: true },
  );
  topDeck.position.set(0, 6.04, -0.4);
  deckGroup.add(topDeck);

  const inlayRing = makeKumoMesh(
    createArcTubeGeometry(2.35, 0.045, -Math.PI * 0.46, Math.PI * 0.92, 24),
    palette.steelTrim,
    palette,
    { noEdges: true },
  );
  inlayRing.position.set(0, 6.09, -0.4);
  deckGroup.add(inlayRing);

  const deckRail = createCircularRailing(
    palette,
    3.28,
    6.08,
    0.76,
    12,
    -Math.PI * 0.48,
    Math.PI * 0.96,
  );
  deckRail.position.z = -0.4;
  deckGroup.add(deckRail);

  // Twin Kumogakure lookout flood-lantern stanchions on the left & right terrace rail corners
  for (const a of [-0.95, 0.95]) {
    const lx = Math.sin(a) * 3.16;
    const lz = -0.4 + Math.cos(a) * 3.16;
    const lampPost = makeKumoMesh(
      new THREE.CylinderGeometry(0.045, 0.062, 1.48, 8),
      palette.steelDark,
      palette,
      { noEdges: true },
    );
    lampPost.position.set(lx, 6.82, lz);
    deckGroup.add(lampPost);

    const lampCap = createBeveledSteelDrumMesh(0.14, 0.22, 0.1, palette.steelHull, palette, {
      radialSegs: 12,
      bevel: 0.015,
    });
    lampCap.position.set(lx, 7.56, lz);
    deckGroup.add(lampCap);

    const globe = makeKumoMesh(
      new THREE.SphereGeometry(0.13, 10, 8),
      palette.beaconGlow,
      palette,
      { name: 'Terrace_Lookout_Beacon', noEdges: true },
    );
    globe.position.set(lx, 7.42, lz);
    deckGroup.add(globe);
    animatedBeacons.push(globe);
  }

  // Valley lookout brass binoculars / rangefinder stand + steel observation bench on the upper terrace
  const scopePost = createBeveledSteelDrumMesh(0.055, 0.08, 0.98, palette.steelDark, palette, {
    radialSegs: 10,
    bevel: 0.012,
  });
  scopePost.position.set(0, 6.58, 2.38);
  deckGroup.add(scopePost);

  for (const ox of [-0.08, 0.08]) {
    const barrel = makeKumoMesh(
      new THREE.CylinderGeometry(0.052, 0.068, 0.42, 10),
      palette.raikageGold,
      palette,
      { noEdges: true },
    );
    barrel.rotation.x = Math.PI * 0.5 + 0.14;
    barrel.position.set(ox, 7.12, 2.46);
    deckGroup.add(barrel);
  }

  // Curved steel bench tucked near rear of terrace + supply chest
  const benchSeat = createBeveledSteelBlockMesh(1.48, 0.09, 0.44, palette.woodTimber, palette, {
    cornerRadius: 0.025,
    bevelSize: 0.012,
    subtleEdges: true,
  });
  benchSeat.position.set(-1.25, 6.46, 0.65);
  benchSeat.rotation.y = 0.35;
  deckGroup.add(benchSeat);

  for (const bx of [-0.55, 0.55]) {
    const leg = createBeveledSteelBlockMesh(0.09, 0.38, 0.38, palette.steelDark, palette, {
      cornerRadius: 0.015,
      bevelSize: 0.01,
      noEdges: true,
    });
    leg.position.set(-1.25 + Math.cos(-0.35) * bx, 6.26, 0.65 + Math.sin(-0.35) * bx);
    leg.rotation.y = 0.35;
    deckGroup.add(leg);
  }

  const deckCrate = createSupplyCrate(palette, 0.58);
  deckCrate.position.set(1.45, 6.08, 0.62);
  deckCrate.rotation.y = -0.28;
  deckGroup.add(deckCrate);

  // Radial diagonal beveled steel cantilever struts (true YXZ alignment!) + curved horizontal tie ring
  for (let i = -2; i <= 2; i++) {
    const ang = i * 0.42;
    const strut = createBeveledSteelBlockMesh(0.2, 2.08, 0.26, palette.steelDark, palette, {
      cornerRadius: 0.025,
      bevelSize: 0.02,
      subtleEdges: true,
    });
    strut.position.set(Math.sin(ang) * 2.05, 2.62, -0.4 + Math.cos(ang) * 2.05);
    strut.rotation.order = 'YXZ';
    strut.rotation.y = ang;
    strut.rotation.x = 0.56;
    deckGroup.add(strut);

    // Steel collar bracket where each diagonal strut bolts into the curved underside apron
    const gusset = createBeveledSteelBlockMesh(0.32, 0.24, 0.34, palette.steelTrim, palette, {
      cornerRadius: 0.02,
      bevelSize: 0.015,
      noEdges: true,
    });
    gusset.position.set(Math.sin(ang) * 2.58, 3.38, -0.4 + Math.cos(ang) * 2.58);
    gusset.rotation.y = ang;
    deckGroup.add(gusset);
  }

  // Curved steel tie-ring cross-bracing all 5 radial struts together underneath the deck
  const underTieRing = makeKumoMesh(
    createArcTubeGeometry(2.12, 0.062, -0.88, 1.76, 22),
    palette.steelTrim,
    palette,
    { noEdges: true },
  );
  underTieRing.position.set(0, 2.66, -0.4);
  deckGroup.add(underTieRing);

  root.add(deckGroup);
  addExplode(explodeLayers, deckGroup, 1.8);

  return { root, explodeLayers, animatedGates: [], animatedBeacons };
}

/**
 * 7. Cloud-Wrapped Alpine Spire (2x2 cells = 8m x 8m, H ~16.5m)
 * Iconic soaring ochre limestone mountain peak with pine tufts and sculpted drifting cloud collar (Images 2 & 6)!
 */
function buildPeakSpire(palette: KumoMaterialPalette): BuiltNarutoPiece {
  const root = new THREE.Group();
  root.name = 'Kumo_Alpine_Peak_Spire';
  const explodeLayers: ExplodeLayerEntry[] = [];

  const mainSpire = createAlpinePeakMesh(palette, {
    baseRadius: 3.75,
    topRadius: 0.48,
    height: 16.5,
    radialSegs: 14,
    heightSegs: 7,
    seed: 95,
    name: 'Primary_Alpine_Spire',
  });
  root.add(mainSpire);

  const subSpire = createAlpinePeakMesh(palette, {
    baseRadius: 2.25,
    topRadius: 0.35,
    height: 10.6,
    radialSegs: 11,
    heightSegs: 5,
    seed: 107,
    name: 'Secondary_Alpine_Crag',
  });
  subSpire.position.set(1.85, 0, 1.55);
  root.add(subSpire);

  // Clinging alpine pine clusters along rock ledges
  for (const [x, y, z, s] of [
    [-2.4, 2.1, 1.4, 0.85],
    [2.1, 3.8, -1.3, 0.72],
    [-1.4, 6.2, -1.6, 0.68],
    [1.2, 8.4, 1.2, 0.58],
  ]) {
    const pine = createAlpinePine(palette, s, y > 5);
    pine.position.set(x, y, z);
    root.add(pine);
  }

  // Sculpted drifting mid-altitude cumulus cloud collar
  const cloudCollar = createCloudCluster(palette, 3.4, 3.1, 2.4, 7);
  cloudCollar.position.y = 4.8;
  root.add(cloudCollar);
  addExplode(explodeLayers, cloudCollar, 2.4);

  return { root, explodeLayers, animatedGates: [], animatedBeacons: [] };
}

/**
 * 8. Cliffside Watchtower (1x1 cell = 4m x 4m, H ~12.4m)
 * Slender alpine pinnacle crowned with a flared blue-steel turret & broad metal umbrella roof (Image 4 background!)
 */
function buildCliffWatchtower(palette: KumoMaterialPalette): BuiltNarutoPiece {
  const root = new THREE.Group();
  root.name = 'Kumo_Cliffside_Watchtower';
  const explodeLayers: ExplodeLayerEntry[] = [];
  const animatedBeacons: THREE.Object3D[] = [];

  // Primary jagged alpine rock pinnacle + two flanking rocky buttress shoulders
  const rockPillar = createAlpinePeakMesh(palette, {
    baseRadius: 1.82,
    topRadius: 0.94,
    height: 7.45,
    radialSegs: 14,
    heightSegs: 7,
    seed: 121,
    name: 'Watchtower_Rock_Pinnacle',
  });
  root.add(rockPillar);

  for (const [sx, sz, br, tr, h, sd] of [
    [-1.12, 0.58, 0.88, 0.36, 3.8, 143],
    [1.06, -0.64, 0.82, 0.32, 3.1, 169],
  ]) {
    const spur = createAlpinePeakMesh(palette, {
      baseRadius: br,
      topRadius: tr,
      height: h,
      radialSegs: 10,
      heightSegs: 5,
      seed: sd,
      name: 'Watchtower_Rock_Spur',
    });
    spur.position.set(sx, 0, sz);
    root.add(spur);
  }

  // Anchored stone masonry foundation collar + vertical steel access ladder ascending the rock shaft
  const rockCollar = createBeveledSteelDrumMesh(1.16, 1.32, 0.62, palette.plazaStone, palette, {
    name: 'Watchtower_Foundation_Collar',
    radialSegs: 20,
    bevel: 0.05,
    subtleEdges: true,
  });
  rockCollar.position.y = 6.92;
  root.add(rockCollar);

  for (const lx of [-0.18, 0.18]) {
    const rail = makeKumoMesh(
      new THREE.CylinderGeometry(0.025, 0.025, 6.2, 6),
      palette.steelDark,
      palette,
      { noEdges: true },
    );
    rail.position.set(lx, 3.8, 1.24);
    rail.rotation.x = -0.11;
    root.add(rail);
  }
  for (let i = 0; i < 12; i++) {
    const t = i / 11;
    const rung = makeKumoMesh(
      new THREE.CylinderGeometry(0.018, 0.018, 0.38, 6),
      palette.steelTrim,
      palette,
      { noEdges: true },
    );
    rung.rotation.z = Math.PI / 2;
    rung.position.set(0, 1.0 + t * 5.6, 1.56 - t * 0.62);
    root.add(rung);
  }

  // Flared blue-steel turret hull, radial structural gusset ribs & wraparound catwalk gallery
  const turretGroup = new THREE.Group();
  turretGroup.name = 'Watchtower_Turret_Structure';

  const lowerCone = createLatheHullMesh(
    palette,
    [
      [0.88, 6.95],
      [1.26, 7.75],
      [1.62, 8.58],
      [0.0, 8.58],
    ],
    palette.steelHull,
    { segments: 28, name: 'Turret_Flared_Base' },
  );
  turretGroup.add(lowerCone);

  // 8 radial steel gusset buttress fins bracing the overhanging observation deck
  for (let i = 0; i < 8; i++) {
    const ang = (i / 8) * Math.PI * 2;
    const fin = createBeveledSteelBlockMesh(0.12, 1.55, 0.48, palette.steelDark, palette, {
      cornerRadius: 0.02,
      bevelSize: 0.015,
      noEdges: true,
    });
    fin.position.set(Math.sin(ang) * 1.38, 7.9, Math.cos(ang) * 1.38);
    fin.rotation.order = 'YXZ';
    fin.rotation.y = ang;
    fin.rotation.x = -0.34;
    turretGroup.add(fin);
  }

  // Cantilevered perimeter observation catwalk ring + steel safety railing
  const catwalkDeck = createBeveledSteelDrumMesh(1.94, 1.88, 0.18, palette.steelTrim, palette, {
    name: 'Watchtower_Catwalk_Deck',
    radialSegs: 28,
    bevel: 0.03,
    subtleEdges: true,
  });
  catwalkDeck.position.y = 8.62;
  turretGroup.add(catwalkDeck);

  const catwalkRail = createCircularRailing(palette, 1.88, 8.71, 0.56, 12);
  turretGroup.add(catwalkRail);

  // 360-degree recessed observation window drum framed by 8 vertical steel mullions & golden collars
  const watchWin = makeKumoMesh(
    new THREE.CylinderGeometry(1.42, 1.42, 1.56, 28),
    palette.windowGrid,
    palette,
    { name: 'Turret_Observation_Band', subtleEdges: true },
  );
  watchWin.position.y = 9.44;
  turretGroup.add(watchWin);

  for (let i = 0; i < 8; i++) {
    const ang = (i / 8) * Math.PI * 2;
    const mullion = createBeveledSteelBlockMesh(0.11, 1.62, 0.16, palette.steelDark, palette, {
      cornerRadius: 0.02,
      bevelSize: 0.012,
      noEdges: true,
    });
    mullion.position.set(Math.sin(ang) * 1.46, 9.44, Math.cos(ang) * 1.46);
    mullion.rotation.y = ang;
    turretGroup.add(mullion);
  }

  for (const ty of [8.7, 10.2]) {
    const goldTrim = makeKumoMesh(
      new THREE.TorusGeometry(1.52, 0.068, 8, 28),
      palette.raikageGold,
      palette,
      { noEdges: true },
    );
    goldTrim.rotation.x = Math.PI / 2;
    goldTrim.position.y = ty;
    turretGroup.add(goldTrim);
  }

  // Dual glowing perimeter signal lamps & twin hanging white Kumogakure sentinel banners
  for (const sx of [-1, 1]) {
    const lampHousing = createBeveledSteelBlockMesh(0.24, 0.34, 0.24, palette.steelDark, palette, {
      cornerRadius: 0.03,
      bevelSize: 0.015,
      noEdges: true,
    });
    lampHousing.position.set(sx * 1.76, 9.52, 0.72);
    turretGroup.add(lampHousing);

    const lampGlow = makeKumoMesh(
      new THREE.SphereGeometry(0.095, 10, 8),
      palette.beaconGlow,
      palette,
      { noEdges: true },
    );
    lampGlow.position.set(sx * 1.76, 9.52, 0.84);
    turretGroup.add(lampGlow);

    const bannerBar = makeKumoMesh(
      new THREE.CylinderGeometry(0.028, 0.028, 0.56, 8),
      palette.raikageGold,
      palette,
      { noEdges: true },
    );
    bannerBar.rotation.z = Math.PI / 2;
    bannerBar.position.set(sx * 0.92, 8.58, 1.62);
    turretGroup.add(bannerBar);

    const banner = makeKumoMesh(
      new THREE.BoxGeometry(0.46, 1.48, 0.045),
      palette.bannerWhite,
      palette,
      { name: 'Watchtower_Sentinel_Banner', subtleEdges: true },
    );
    banner.position.set(sx * 0.92, 7.82, 1.62);
    turretGroup.add(banner);
  }

  const upperRing = createBeveledSteelDrumMesh(1.76, 1.58, 0.74, palette.steelHull, palette, {
    name: 'Turret_Upper_Ring',
    radialSegs: 28,
    bevel: 0.06,
  });
  upperRing.position.y = 10.56;
  turretGroup.add(upperRing);

  root.add(turretGroup);
  addExplode(explodeLayers, turretGroup, 1.5);

  // Broad umbrella steel roof with radial seam ribs, soffit brackets & lightning-arrester beacon spire
  const roofCap = new THREE.Group();
  roofCap.name = 'Watchtower_Umbrella_Roof';
  const roof = createLatheHullMesh(
    palette,
    [
      [0.0, 10.92],
      [2.16, 10.96],
      [2.12, 11.22],
      [1.35, 11.82],
      [0.34, 12.22],
      [0.0, 12.3],
    ],
    palette.steelDark,
    { segments: 28, name: 'Turret_Roof_Cap' },
  );
  roofCap.add(roof);

  // 8 radial standing-seam roof ribs & golden eave fascia trim
  const eaveTrim = makeKumoMesh(
    new THREE.TorusGeometry(2.14, 0.048, 8, 28),
    palette.raikageGold,
    palette,
    { noEdges: true },
  );
  eaveTrim.rotation.x = Math.PI / 2;
  eaveTrim.position.y = 11.02;
  roofCap.add(eaveTrim);

  for (let i = 0; i < 8; i++) {
    const ang = (i / 8) * Math.PI * 2;
    const seam = createBeveledSteelBlockMesh(0.08, 0.09, 1.85, palette.steelTrim, palette, {
      cornerRadius: 0.015,
      bevelSize: 0.01,
      noEdges: true,
    });
    seam.position.set(Math.sin(ang) * 1.22, 11.7, Math.cos(ang) * 1.22);
    seam.rotation.order = 'YXZ';
    seam.rotation.y = ang;
    seam.rotation.x = 0.52;
    roofCap.add(seam);
  }

  // Summit lightning arrester spire with twin concentric induction rings + animated beacon orb
  const spireBase = createBeveledSteelDrumMesh(0.28, 0.42, 0.32, palette.steelTrim, palette, {
    radialSegs: 16,
    bevel: 0.03,
    subtleEdges: true,
  });
  spireBase.position.y = 12.36;
  roofCap.add(spireBase);

  const rod = makeKumoMesh(
    new THREE.CylinderGeometry(0.032, 0.068, 1.35, 10),
    palette.raikageGold,
    palette,
    { noEdges: true },
  );
  rod.position.y = 13.05;
  roofCap.add(rod);

  for (const [ry, rr] of [
    [12.78, 0.34],
    [13.14, 0.24],
  ]) {
    const coil = makeKumoMesh(
      new THREE.TorusGeometry(rr, 0.032, 8, 18),
      palette.raikageGold,
      palette,
      { noEdges: true },
    );
    coil.rotation.x = Math.PI / 2;
    coil.position.y = ry;
    roofCap.add(coil);
  }

  const beaconOrb = makeKumoMesh(
    new THREE.OctahedronGeometry(0.16, 1),
    palette.beaconGlow,
    palette,
    { name: 'Watchtower_Beacon_Orb', noEdges: true },
  );
  beaconOrb.position.y = 13.78;
  roofCap.add(beaconOrb);
  animatedBeacons.push(beaconOrb);

  root.add(roofCap);
  addExplode(explodeLayers, roofCap, 3.0);

  return { root, explodeLayers, animatedGates: [], animatedBeacons };
}

/**
 * 9. Fluted Steel Barrel Tower (2x2 cells = 8m x 8m, H ~10.6m)
 * Signature Kumogakure multi-story outward-flaring ribbed blue-steel building with twin golden grid window bands (Image 7!)
 */
function buildBarrelTower(palette: KumoMaterialPalette): BuiltNarutoPiece {
  const root = new THREE.Group();
  root.name = 'Kumo_Fluted_Barrel_Tower';
  const explodeLayers: ExplodeLayerEntry[] = [];

  // Stepped circular sandstone & stone plinth base (machined bevel drum)
  const plinth = createBeveledSteelDrumMesh(3.45, 3.72, 0.72, palette.plazaStone, palette, {
    name: 'Barrel_Stone_Plinth',
    radialSegs: 32,
    bevel: 0.08,
  });
  plinth.position.y = 0.36;
  root.add(plinth);

  // Story 1: Lower outward-flaring fluted steel hull + first window belt
  const tier1 = new THREE.Group();
  tier1.name = 'Barrel_Tier_1';
  tier1.add(
    createLatheHullMesh(
      palette,
      [
        [0.0, 0.72],
        [2.72, 0.72],
        [2.78, 0.82],
        [3.16, 2.55],
        [3.28, 2.7],
        [3.2, 2.78],
        [0.0, 2.78],
      ],
      palette.steelHull,
      { segments: 34, name: 'Barrel_Lower_Steel' },
    ),
  );
  const win1 = makeKumoMesh(
    new THREE.CylinderGeometry(3.18, 3.08, 1.32, 34),
    palette.windowGrid,
    palette,
    { name: 'Barrel_Window_Belt_1', subtleEdges: true },
  );
  win1.position.y = 3.41;
  tier1.add(win1);
  root.add(tier1);
  addExplode(explodeLayers, tier1, 0.8);

  // Story 2: Wider fluted steel collar + second golden window belt (Image 7 silhouette!)
  const tier2 = new THREE.Group();
  tier2.name = 'Barrel_Tier_2';
  tier2.add(
    createLatheHullMesh(
      palette,
      [
        [0.0, 4.06],
        [3.22, 4.06],
        [3.28, 4.18],
        [3.68, 5.75],
        [3.8, 5.9],
        [3.72, 5.98],
        [0.0, 5.98],
      ],
      palette.steelHull,
      { segments: 34, name: 'Barrel_Mid_Steel' },
    ),
  );
  const win2 = makeKumoMesh(
    new THREE.CylinderGeometry(3.66, 3.56, 1.38, 34),
    palette.windowGrid,
    palette,
    { name: 'Barrel_Window_Belt_2', subtleEdges: true },
  );
  win2.position.y = 6.64;
  tier2.add(win2);

  // Bold metallic cornice divider ring
  const cornice = makeKumoMesh(
    new THREE.TorusGeometry(3.78, 0.12, 8, 34),
    palette.steelDark,
    palette,
    { noEdges: true },
  );
  cornice.rotation.x = Math.PI / 2;
  cornice.position.y = 5.92;
  tier2.add(cornice);

  root.add(tier2);
  addExplode(explodeLayers, tier2, 2.0);

  // Crown cap + rooftop deck + ventilation dome + railing
  const crown = new THREE.Group();
  crown.name = 'Barrel_Roof_Crown';
  crown.add(
    createLatheHullMesh(
      palette,
      [
        [0.0, 7.32],
        [3.68, 7.32],
        [3.92, 8.22],
        [3.92, 8.68],
        [3.82, 8.76],
        [0.0, 8.76],
      ],
      palette.steelHull,
      { segments: 34, name: 'Barrel_Top_Collar' },
    ),
  );

  const roofDeck = createBeveledSteelDrumMesh(3.72, 3.72, 0.09, palette.plazaStone, palette, {
    radialSegs: 34,
    bevel: 0.02,
    subtleEdges: true,
  });
  roofDeck.position.y = 8.8;
  crown.add(roofDeck);
  crown.add(createCircularRailing(palette, 3.68, 8.84, 0.72, 20));

  const dome = makeKumoMesh(
    new THREE.SphereGeometry(1.45, 28, 16, 0, Math.PI * 2, 0, Math.PI * 0.5),
    palette.steelDark,
    palette,
    { name: 'Barrel_Roof_Dome', subtleEdges: true },
  );
  dome.position.y = 8.84;
  crown.add(dome);

  const goldRing = makeKumoMesh(
    new THREE.TorusGeometry(1.48, 0.08, 8, 28),
    palette.raikageGold,
    palette,
    { noEdges: true },
  );
  goldRing.rotation.x = Math.PI / 2;
  goldRing.position.y = 8.89;
  crown.add(goldRing);

  root.add(crown);
  addExplode(explodeLayers, crown, 3.4);

  return { root, explodeLayers, animatedGates: [], animatedBeacons: [] };
}

/**
 * 10. Blue-Roof Shinobi Barracks Hall (2x1 cells = 8m x 4m, H ~4.8m)
 * Directly inspired by Image 4 background blue-roofed hall & Image 1 ochre/steel-blue H-beam walls!
 */
function buildBarracksHall(palette: KumoMaterialPalette): BuiltNarutoPiece {
  const root = new THREE.Group();
  root.name = 'Kumo_Shinobi_Barracks_Hall';
  const explodeLayers: ExplodeLayerEntry[] = [];

  // Chamfered stone foundation slab
  const foundation = createBeveledSteelBlockMesh(7.7, 0.42, 3.7, palette.plazaStone, palette, {
    name: 'Barracks_Foundation',
    cornerRadius: 0.12,
    bevelSize: 0.055,
  });
  foundation.position.y = 0.21;
  root.add(foundation);

  // Main building walls (Kumogakure ochre-gold plaster panels + beveled chamfer corners)
  const body = createBeveledSteelBlockMesh(7.3, 2.95, 3.3, palette.ochrePanel, palette, {
    name: 'Barracks_Ochre_Wall_Hull',
    cornerRadius: 0.08,
    bevelSize: 0.04,
  });
  body.position.y = 0.42 + 1.475;
  root.add(body);

  // True 3D bolted vertical steel-blue H-beam pilasters along front & back facades (Image 1!)
  for (const x of [-3.62, -1.82, 0, 1.82, 3.62]) {
    for (const sz of [-1, 1]) {
      const p = createSteelHBeamColumn(palette, 3.04, 0.26, 0.26, palette.steelTrim);
      p.position.set(x, 0.42 + 1.52, sz * 1.66);
      root.add(p);
    }
  }

  // Twin recessed armored bay doors on +Z front facade
  for (const dx of [-1.82, 1.82]) {
    const bayDoor = createRecessedKumoDoor(palette, 1.16, 2.08, 0.24, palette.steelHull);
    bayDoor.position.set(dx, 0.42, 1.63);
    root.add(bayDoor);
  }

  // Clerestory blue-tinted strip window along upper wall
  const clerestory = makeKumoMesh(
    new THREE.BoxGeometry(7.38, 0.46, 3.38),
    palette.windowGrid,
    palette,
    { name: 'Barracks_Clerestory_Strip', subtleEdges: true },
  );
  clerestory.position.y = 3.16;
  root.add(clerestory);

  // Gently arched corrugated steel-blue metal roof with machined bevel gable edges (Image 4!)
  const roofGroup = new THREE.Group();
  roofGroup.name = 'Barracks_Corrugated_Roof';
  const roofShape = new THREE.Shape();
  roofShape.moveTo(-2.12, 0);
  roofShape.quadraticCurveTo(0, 1.38, 2.12, 0);
  roofShape.lineTo(1.96, -0.18);
  roofShape.quadraticCurveTo(0, 1.05, -1.96, -0.18);
  roofShape.closePath();

  const roofGeo = new THREE.ExtrudeGeometry(roofShape, {
    depth: 7.86,
    bevelEnabled: true,
    bevelThickness: 0.045,
    bevelSize: 0.03,
    bevelSegments: 2,
    curveSegments: 18,
  });
  roofGeo.rotateY(Math.PI / 2);
  roofGeo.translate(-3.93, 3.44, 0);
  const roofMesh = makeKumoMesh(roofGeo, palette.corrugatedRoof, palette, {
    name: 'Barracks_Arched_Metal_Roof',
    edgeAngle: 34,
    subtleEdges: true,
  });
  roofGroup.add(roofMesh);

  // Solid recessed gable tympanum closing the vaulted roof ends + dark-steel vent louvers
  const barracksTymp = new THREE.Shape();
  barracksTymp.moveTo(-1.82, -0.14);
  barracksTymp.quadraticCurveTo(0, 1.12, 1.82, -0.14);
  barracksTymp.closePath();
  const barracksTympGeo = new THREE.ExtrudeGeometry(barracksTymp, {
    depth: 7.34,
    bevelEnabled: false,
    curveSegments: 16,
  });
  barracksTympGeo.rotateY(Math.PI / 2);
  barracksTympGeo.translate(-3.67, 3.44, 0);
  roofGroup.add(
    makeKumoMesh(barracksTympGeo, palette.steelHull, palette, {
      name: 'Barracks_Gable_Tympanum',
      subtleEdges: true,
    }),
  );

  for (const sx of [-1, 1]) {
    const gableVent = createBeveledSteelBlockMesh(0.08, 0.2, 1.35, palette.steelDark, palette, {
      cornerRadius: 0.02,
      bevelSize: 0.015,
      noEdges: true,
    });
    gableVent.position.set(sx * 3.69, 3.66, 0);
    roofGroup.add(gableVent);
  }

  // Dark steel roof ridge cap (chamfered bar)
  const ridge = createBeveledSteelBlockMesh(8.0, 0.16, 0.34, palette.steelDark, palette, {
    name: 'Barracks_Roof_Ridge',
    cornerRadius: 0.04,
    bevelSize: 0.03,
  });
  ridge.position.y = 4.18;
  roofGroup.add(ridge);

  root.add(roofGroup);
  addExplode(explodeLayers, roofGroup, 1.9);

  return { root, explodeLayers, animatedGates: [], animatedBeacons: [] };
}

/**
 * 11. Steel-Framed Corridor Bay (1x1 cell = 4m x 4m, H ~4.2m)
 * Modular hallway directly capturing Image 1's ochre plaster walls & bold steel-blue H-beam columns!
 */
function buildCorridorModule(palette: KumoMaterialPalette): BuiltNarutoPiece {
  const root = new THREE.Group();
  root.name = 'Kumo_Steel_Corridor_Module';
  const explodeLayers: ExplodeLayerEntry[] = [];
  const animatedBeacons: THREE.Object3D[] = [];

  // Grounded stone corridor floor deck + recessed steel walkway runners & side drainage channels
  const floor = createBeveledSteelBlockMesh(4.0, 0.34, 4.0, palette.plazaStone, palette, {
    name: 'Corridor_Floor',
    cornerRadius: 0.04,
    bevelSize: 0.03,
  });
  floor.position.y = 0.17;
  root.add(floor);

  for (const sz of [-1.25, 1.25]) {
    const runner = createBeveledSteelBlockMesh(3.96, 0.04, 0.18, palette.steelDark, palette, {
      cornerRadius: 0.01,
      bevelSize: 0.008,
      noEdges: true,
    });
    runner.position.set(0, 0.35, sz);
    root.add(runner);
  }

  // Twin side ochre plaster walls with recessed illuminated Kumogakure window bays & steel H-beam ribs
  for (const sz of [-1, 1]) {
    const wall = createBeveledSteelBlockMesh(4.0, 3.2, 0.24, palette.ochrePanel, palette, {
      name: 'Corridor_Ochre_Wall',
      cornerRadius: 0.02,
      bevelSize: 0.02,
    });
    wall.position.set(0, 1.94, sz * 1.84);
    root.add(wall);

    // Lower armored steel baseboard plinth along both interior & exterior wall faces
    const kickPlate = createBeveledSteelBlockMesh(4.0, 0.42, 0.32, palette.steelDark, palette, {
      cornerRadius: 0.02,
      bevelSize: 0.015,
      subtleEdges: true,
    });
    kickPlate.position.set(0, 0.54, sz * 1.84);
    root.add(kickPlate);

    // True 3D bolted vertical steel-blue H-beams + base gusset plates (Image 1!)
    for (const bx of [-1.84, 0, 1.84]) {
      const col = createSteelHBeamColumn(palette, 3.34, 0.28, 0.36, palette.steelTrim);
      col.position.set(bx, 0.34 + 1.67, sz * 1.84);
      root.add(col);

      const footPlate = createBeveledSteelBlockMesh(0.42, 0.12, 0.46, palette.steelDark, palette, {
        cornerRadius: 0.02,
        bevelSize: 0.015,
        noEdges: true,
      });
      footPlate.position.set(bx, 0.4, sz * 1.84);
      root.add(footPlate);
    }

    // Horizontal mid-height steel dado rail + upper eaves cornice beam
    const midRail = createBeveledSteelBlockMesh(4.0, 0.18, 0.34, palette.steelTrim, palette, {
      cornerRadius: 0.02,
      bevelSize: 0.02,
      subtleEdges: true,
    });
    midRail.position.set(0, 1.68, sz * 1.84);
    root.add(midRail);

    const topBeam = createBeveledSteelBlockMesh(4.0, 0.22, 0.38, palette.steelDark, palette, {
      cornerRadius: 0.025,
      bevelSize: 0.018,
      subtleEdges: true,
    });
    topBeam.position.set(0, 3.46, sz * 1.84);
    root.add(topBeam);

    // Recessed glowing Kumogakure corridor windows in both bays between the H-beam columns
    for (const wx of [-0.92, 0.92]) {
      const win = createRecessedKumoWindow(palette, 1.18, 0.96, 0.14);
      win.position.set(wx, 2.48, sz * 1.94);
      if (sz < 0) win.rotation.y = Math.PI;
      root.add(win);

      // Slanted rain-hood sun visor above each window bay
      const hood = createBeveledSteelBlockMesh(1.36, 0.08, 0.28, palette.steelDark, palette, {
        cornerRadius: 0.015,
        bevelSize: 0.01,
        noEdges: true,
      });
      hood.position.set(wx, 3.04, sz * 2.02);
      hood.rotation.x = sz * 0.26;
      root.add(hood);
    }
  }

  // Open-end chamfered steel bulkhead portal frames at x = ±1.92 so snapped corridors lock cleanly!
  for (const sx of [-1.92, 1.92]) {
    const lintel = createBeveledSteelBlockMesh(0.18, 0.34, 3.92, palette.steelDark, palette, {
      cornerRadius: 0.025,
      bevelSize: 0.018,
      subtleEdges: true,
    });
    lintel.position.set(sx, 3.42, 0);
    root.add(lintel);

    // Angled interior corner steel knee-braces framing the open corridor arch
    for (const sz of [-1, 1]) {
      const knee = createBeveledSteelBlockMesh(0.16, 0.72, 0.22, palette.steelTrim, palette, {
        cornerRadius: 0.02,
        bevelSize: 0.012,
        noEdges: true,
      });
      knee.position.set(sx, 3.08, sz * 1.54);
      knee.rotation.x = sz * 0.68;
      root.add(knee);
    }

    // Glowing Kumogakure amber corridor threshold sconce beacon centered on the bulkhead lintel
    const lightBar = makeKumoMesh(
      new THREE.BoxGeometry(0.12, 0.12, 0.96),
      palette.beaconGlow,
      palette,
      { name: 'Corridor_Bulkhead_Light', noEdges: true },
    );
    lightBar.position.set(sx, 3.24, 0);
    root.add(lightBar);
    animatedBeacons.push(lightBar);
  }

  // Vaulted timber-slatted corridor ceiling + armored outer steel roof + conduits & lightning ribs
  const ceilingGroup = new THREE.Group();
  ceilingGroup.name = 'Corridor_Vaulted_Roof';

  const ceilingArch = makeKumoMesh(
    new THREE.CylinderGeometry(1.94, 1.94, 3.92, 22, 1, false, 0, Math.PI),
    palette.woodTimber,
    palette,
    { name: 'Corridor_Timber_Vault', subtleEdges: true },
  );
  ceilingArch.rotation.z = Math.PI / 2;
  ceilingArch.rotation.y = Math.PI / 2;
  ceilingArch.scale.set(0.22, 1, 1);
  ceilingArch.position.y = 3.46;
  ceilingGroup.add(ceilingArch);

  // Transverse arched interior steel ceiling ribs
  for (const rx of [-1.2, 0, 1.2]) {
    const rib = createBeveledSteelBlockMesh(0.14, 0.16, 3.68, palette.steelDark, palette, {
      cornerRadius: 0.02,
      bevelSize: 0.012,
      noEdges: true,
    });
    rib.position.set(rx, 3.66, 0);
    ceilingGroup.add(rib);
  }

  const outerCap = createBeveledSteelBlockMesh(4.0, 0.24, 4.12, palette.steelHull, palette, {
    name: 'Corridor_Steel_Cap',
    cornerRadius: 0.05,
    bevelSize: 0.032,
  });
  outerCap.position.y = 3.98;
  ceilingGroup.add(outerCap);

  // Rooftop raised utility monitor hatch + twin continuous insulated power conduits along X
  const roofVent = createBeveledSteelBlockMesh(1.65, 0.28, 1.25, palette.steelDark, palette, {
    cornerRadius: 0.04,
    bevelSize: 0.025,
    subtleEdges: true,
  });
  roofVent.position.set(0, 4.22, 0);
  ceilingGroup.add(roofVent);

  for (const pz of [-1.22, 1.22]) {
    const pipe = makeKumoMesh(
      new THREE.CylinderGeometry(0.085, 0.085, 3.98, 12),
      palette.steelTrim,
      palette,
      { name: 'Rooftop_Power_Conduit', noEdges: true },
    );
    pipe.rotation.z = Math.PI / 2;
    pipe.position.set(0, 4.18, pz);
    ceilingGroup.add(pipe);

    for (const sx of [-1.45, 0, 1.45]) {
      const saddle = createBeveledSteelBlockMesh(0.14, 0.18, 0.24, palette.steelDark, palette, {
        cornerRadius: 0.015,
        bevelSize: 0.01,
        noEdges: true,
      });
      saddle.position.set(sx, 4.16, pz);
      ceilingGroup.add(saddle);
    }
  }

  // Twin low-profile Kumogakure gold lightning-trim bars framing the roof edges
  for (const gz of [-1.98, 1.98]) {
    const goldRail = createBeveledSteelBlockMesh(3.96, 0.08, 0.08, palette.raikageGold, palette, {
      cornerRadius: 0.015,
      bevelSize: 0.01,
      noEdges: true,
    });
    goldRail.position.set(0, 4.02, gz);
    ceilingGroup.add(goldRail);
  }

  root.add(ceilingGroup);
  addExplode(explodeLayers, ceilingGroup, 1.6);

  return { root, explodeLayers, animatedGates: [], animatedBeacons };
}

/**
 * 12. Allied Shinobi Staging Tents (1x1 cell = 4m x 4m, H ~3.6m)
 * Paired olive-drab command tent + sky-blue supply tent + braced wooden supply crates (Image 4!)
 */
function buildCommandTent(palette: KumoMaterialPalette): BuiltNarutoPiece {
  const root = new THREE.Group();
  root.name = 'Kumo_Shinobi_Staging_Tents';
  const explodeLayers: ExplodeLayerEntry[] = [];

  // Compacted canyon dirt staging pad with dressed stone edge sleepers
  const pad = createBeveledSteelBlockMesh(3.96, 0.18, 3.96, palette.canyonDirt, palette, {
    name: 'Tent_Dirt_Pad',
    cornerRadius: 0.12,
    bevelSize: 0.04,
    subtleEdges: true,
  });
  pad.position.y = 0.09;
  root.add(pad);

  for (const sz of [-1.86, 1.86]) {
    const sleeper = createBeveledSteelBlockMesh(3.68, 0.09, 0.16, palette.plazaStone, palette, {
      cornerRadius: 0.03,
      bevelSize: 0.015,
      subtleEdges: true,
    });
    sleeper.position.set(0, 0.19, sz);
    root.add(sleeper);
  }

  // Helper to build a detailed military shinobi canvas tent with rainfly, flaps, guy-ropes, stakes & sandbags
  const buildTent = (w: number, d: number, wallH: number, roofH: number, mat: THREE.Material) => {
    const g = new THREE.Group();
    const shape = new THREE.Shape();
    shape.moveTo(-w * 0.5, 0);
    shape.lineTo(w * 0.5, 0);
    shape.lineTo(w * 0.5, wallH);
    shape.lineTo(0, wallH + roofH);
    shape.lineTo(-w * 0.5, wallH);
    shape.closePath();

    const geo = new THREE.ExtrudeGeometry(shape, {
      depth: d - 0.08,
      bevelEnabled: true,
      bevelThickness: 0.04,
      bevelSize: 0.035,
      bevelSegments: 2,
    });
    geo.translate(0, 0.035, -(d - 0.08) * 0.5);
    g.add(
      makeKumoMesh(geo, mat, palette, {
        name: 'Canvas_Tent_Body',
        edgeAngle: 32,
        subtleEdges: true,
      }),
    );

    // Overhanging pitched canvas storm rainfly + structural timber ridge pole & king-posts
    const slopeLen = Math.hypot(w * 0.52, roofH) + 0.14;
    const slopeAng = Math.atan2(roofH, w * 0.5);
    for (const sx of [-1, 1]) {
      const flyPanel = createBeveledSteelBlockMesh(slopeLen, 0.055, d + 0.18, mat, palette, {
        cornerRadius: 0.015,
        bevelSize: 0.01,
        subtleEdges: true,
      });
      flyPanel.position.set(sx * (w * 0.27), wallH + roofH * 0.5 + 0.045, 0);
      flyPanel.rotation.z = -sx * slopeAng;
      g.add(flyPanel);
    }

    const ridge = makeKumoMesh(
      new THREE.CylinderGeometry(0.048, 0.048, d + 0.42, 8),
      palette.woodTimber,
      palette,
      { noEdges: true },
    );
    ridge.rotation.x = Math.PI / 2;
    ridge.position.y = wallH + roofH + 0.04;
    g.add(ridge);

    for (const sz of [-1, 1]) {
      const kingPost = makeKumoMesh(
        new THREE.CylinderGeometry(0.042, 0.052, wallH + roofH + 0.12, 8),
        palette.woodTimber,
        palette,
        { noEdges: true },
      );
      kingPost.position.set(0, (wallH + roofH + 0.12) * 0.5, sz * (d * 0.5 + 0.06));
      g.add(kingPost);

      const finial = makeKumoMesh(
        new THREE.SphereGeometry(0.072, 8, 6),
        palette.raikageGold,
        palette,
        { noEdges: true },
      );
      finial.position.set(0, wallH + roofH + 0.12, sz * (d * 0.5 + 0.08));
      g.add(finial);
    }

    // Dark recessed entrance opening + tied-back rolled canvas door flaps + glowing lantern inside entry
    const door = makeKumoMesh(
      new THREE.BoxGeometry(w * 0.44, wallH * 0.88, 0.08),
      palette.steelDark,
      palette,
      { noEdges: true },
    );
    door.position.set(0, wallH * 0.44, d * 0.5 + 0.01);
    g.add(door);

    for (const sx of [-1, 1]) {
      const flap = makeKumoMesh(
        new THREE.CylinderGeometry(0.085, 0.105, wallH * 0.86, 10),
        palette.bannerWhite,
        palette,
        { noEdges: true },
      );
      flap.position.set(sx * (w * 0.25), wallH * 0.46, d * 0.5 + 0.06);
      flap.rotation.z = sx * 0.08;
      g.add(flap);
    }

    const entryGlow = makeKumoMesh(
      new THREE.CylinderGeometry(0.07, 0.08, 0.2, 8),
      palette.beaconGlow,
      palette,
      { noEdges: true },
    );
    entryGlow.position.set(0, wallH * 0.82, d * 0.5 + 0.08);
    g.add(entryGlow);

    // Taut diagonal steel guy-ropes & driven timber stakes + perimeter sandbag skirts
    for (const sx of [-1, 1]) {
      for (const sz of [-d * 0.36, d * 0.36]) {
        const rope = makeKumoMesh(
          new THREE.CylinderGeometry(0.012, 0.012, wallH * 1.12, 5),
          palette.steelDark,
          palette,
          { noEdges: true },
        );
        rope.position.set(sx * (w * 0.5 + 0.18), wallH * 0.48, sz);
        rope.rotation.z = sx * 0.26;
        g.add(rope);

        const stake = makeKumoMesh(
          new THREE.CylinderGeometry(0.024, 0.016, 0.24, 6),
          palette.woodTimber,
          palette,
          { noEdges: true },
        );
        stake.position.set(sx * (w * 0.5 + 0.32), 0.1, sz);
        stake.rotation.z = -sx * 0.2;
        g.add(stake);
      }

      const sandbag = createBeveledSteelBlockMesh(0.18, 0.16, d * 0.88, palette.plazaStone, palette, {
        cornerRadius: 0.06,
        bevelSize: 0.025,
        noEdges: true,
      });
      sandbag.position.set(sx * (w * 0.5 + 0.06), 0.08, 0);
      g.add(sandbag);
    }

    return g;
  };

  // Large olive-drab command tent (left) + sky-blue medical/supply tent (right)
  const oliveTent = buildTent(2.15, 2.55, 1.54, 0.9, palette.tentOlive);
  oliveTent.position.set(-0.76, 0.18, -0.38);
  root.add(oliveTent);
  addExplode(explodeLayers, oliveTent, 1.2);

  const blueTent = buildTent(1.36, 1.92, 1.26, 0.66, palette.tentSkyBlue);
  blueTent.position.set(1.12, 0.18, -0.66);
  root.add(blueTent);
  addExplode(explodeLayers, blueTent, 1.5);

  // Foreground tactical field map table with unrolled scroll & Kumogakure field lantern post
  const tableTop = createBeveledSteelBlockMesh(0.96, 0.07, 0.62, palette.woodTimber, palette, {
    name: 'Field_Map_Table',
    cornerRadius: 0.02,
    bevelSize: 0.012,
    subtleEdges: true,
  });
  tableTop.position.set(-1.02, 0.88, 1.32);
  root.add(tableTop);

  for (const lx of [-1.42, -0.62]) {
    for (const lz of [1.08, 1.56]) {
      const leg = makeKumoMesh(
        new THREE.CylinderGeometry(0.03, 0.032, 0.72, 6),
        palette.woodTimber,
        palette,
        { noEdges: true },
      );
      leg.position.set(lx, 0.52, lz);
      root.add(leg);
    }
  }

  const scrollSheet = createBeveledSteelBlockMesh(0.64, 0.025, 0.42, palette.bannerWhite, palette, {
    cornerRadius: 0.01,
    bevelSize: 0.005,
    noEdges: true,
  });
  scrollSheet.position.set(-1.02, 0.93, 1.32);
  scrollSheet.rotation.y = 0.08;
  root.add(scrollSheet);

  for (const sx of [-0.32, 0.32]) {
    const roller = makeKumoMesh(
      new THREE.CylinderGeometry(0.03, 0.03, 0.48, 8),
      palette.raikageGold,
      palette,
      { noEdges: true },
    );
    roller.rotation.x = Math.PI / 2;
    roller.position.set(-1.02 + sx, 0.94, 1.32);
    root.add(roller);
  }

  // Camp lantern post & banded wooden water barrel beside the supply crates
  const campPost = makeKumoMesh(
    new THREE.CylinderGeometry(0.045, 0.058, 2.25, 8),
    palette.steelDark,
    palette,
    { noEdges: true },
  );
  campPost.position.set(-0.26, 1.3, 1.56);
  root.add(campPost);

  const postArm = makeKumoMesh(
    new THREE.BoxGeometry(0.38, 0.05, 0.05),
    palette.steelDark,
    palette,
    { noEdges: true },
  );
  postArm.position.set(-0.08, 2.34, 1.56);
  root.add(postArm);

  const postLamp = makeKumoMesh(
    new THREE.CylinderGeometry(0.09, 0.11, 0.28, 10),
    palette.beaconGlow,
    palette,
    { noEdges: true },
  );
  postLamp.position.set(0.08, 2.16, 1.56);
  root.add(postLamp);

  const barrel = createBeveledSteelDrumMesh(0.24, 0.22, 0.68, palette.woodTimber, palette, {
    name: 'Camp_Water_Barrel',
    radialSegs: 14,
    bevel: 0.025,
    subtleEdges: true,
  });
  barrel.position.set(1.62, 0.52, 0.72);
  root.add(barrel);

  for (const by of [0.36, 0.68]) {
    const hoop = makeKumoMesh(
      new THREE.TorusGeometry(0.24, 0.016, 6, 14),
      palette.steelDark,
      palette,
      { noEdges: true },
    );
    hoop.rotation.x = Math.PI / 2;
    hoop.position.set(1.62, by, 0.72);
    root.add(hoop);
  }

  // Stacked wooden supply crates outside entrance
  const crate1 = createSupplyCrate(palette, 0.84, 0.66, 0.72);
  crate1.position.set(1.02, 0.18 + 0.33, 1.14);
  crate1.rotation.y = 0.22;
  root.add(crate1);

  const crate2 = createSupplyCrate(palette, 0.62, 0.54, 0.62);
  crate2.position.set(1.05, 0.18 + 0.66 + 0.27, 1.1);
  crate2.rotation.y = -0.35;
  root.add(crate2);

  const crate3 = createSupplyCrate(palette, 0.72, 0.58, 0.66);
  crate3.position.set(0.24, 0.18 + 0.29, 1.32);
  crate3.rotation.y = -0.14;
  root.add(crate3);

  return { root, explodeLayers, animatedGates: [], animatedBeacons: [] };
}

/**
 * 13. Hidden Cloud Canyon Main Gate (2x1 cells = 8m x 4m, H ~8.4m)
 * Monumental twin cliff-anchored steel gate pylons, elevated yellow-trimmed arch crest with 雷 emblem,
 * hanging white banners, and ANIMATED sliding armored steel blast doors!
 */
function buildVillageGate(palette: KumoMaterialPalette): BuiltNarutoPiece {
  const root = new THREE.Group();
  root.name = 'Kumo_Canyon_Main_Gate';
  const explodeLayers: ExplodeLayerEntry[] = [];
  const animatedGates: AnimatedGateEntry[] = [];
  const animatedBeacons: THREE.Object3D[] = [];

  // Canyon road threshold slab (chamfered stone apron)
  const threshold = createBeveledSteelBlockMesh(8.0, 0.3, 3.8, palette.plazaStone, palette, {
    name: 'Gate_Road_Threshold',
    cornerRadius: 0.1,
    bevelSize: 0.045,
    subtleEdges: true,
  });
  threshold.position.y = 0.15;
  root.add(threshold);

  // Twin armored flanking cliff-and-steel gate pylons (x = ±3.0m)
  for (const sx of [-1, 1]) {
    const pylon = new THREE.Group();
    pylon.position.set(sx * 3.0, 0, 0);

    const rockBase = createAlpinePeakMesh(palette, {
      baseRadius: 1.55,
      topRadius: 1.15,
      height: 3.1,
      radialSegs: 12,
      heightSegs: 5,
      seed: sx < 0 ? 43 : 59,
      name: 'Gate_Pylon_Rock',
    });
    pylon.add(rockBase);

    const tower = createBeveledSteelDrumMesh(1.18, 1.02, 4.4, palette.steelHull, palette, {
      name: 'Gate_Armored_Pylon',
      radialSegs: 24,
      bevel: 0.07,
    });
    tower.position.y = 4.6;
    pylon.add(tower);

    const cap = createBeveledSteelDrumMesh(1.42, 1.24, 0.56, palette.steelDark, palette, {
      name: 'Gate_Pylon_Cap',
      radialSegs: 24,
      bevel: 0.06,
    });
    cap.position.y = 7.08;
    pylon.add(cap);

    // Bastion watch beacon globe & steel crown atop each flanking pylon
    const beaconBase = makeKumoMesh(
      new THREE.CylinderGeometry(0.32, 0.38, 0.24, 12),
      palette.steelTrim,
      palette,
      { noEdges: true },
    );
    beaconBase.position.y = 7.46;
    pylon.add(beaconBase);

    const beaconOrb = makeKumoMesh(
      new THREE.SphereGeometry(0.26, 12, 10),
      palette.beaconGlow,
      palette,
      { name: 'Gate_Bastion_Beacon', noEdges: true },
    );
    beaconOrb.position.y = 7.72;
    pylon.add(beaconOrb);
    animatedBeacons.push(beaconOrb);

    const beaconRoof = makeKumoMesh(
      new THREE.ConeGeometry(0.42, 0.32, 10),
      palette.steelDark,
      palette,
      { noEdges: true },
    );
    beaconRoof.position.y = 8.06;
    pylon.add(beaconRoof);

    // Tall ceremonial white village banner flanking the gate
    const pole = makeKumoMesh(
      new THREE.CylinderGeometry(0.04, 0.04, 3.6, 8),
      palette.steelDark,
      palette,
      { noEdges: true },
    );
    pole.position.set(sx * 0.55, 5.2, 1.18);
    pylon.add(pole);

    const banner = makeKumoMesh(
      new THREE.BoxGeometry(0.68, 2.45, 0.05),
      palette.bannerWhite,
      palette,
      { name: 'Gate_Banner', subtleEdges: true },
    );
    banner.position.set(sx * 0.55, 5.25, 1.24);
    pylon.add(banner);

    root.add(pylon);
  }

  // Helper to add bolted beveled armor ribs & diagonal bracing to each blast door leaf
  const decorateBlastDoor = (doorGroup: THREE.Group, xOffset: number, sideSign: number) => {
    for (const ry of [1.15, 4.15]) {
      const rib = createBeveledSteelBlockMesh(1.98, 0.2, 0.44, palette.steelDark, palette, {
        cornerRadius: 0.025,
        bevelSize: 0.02,
        subtleEdges: true,
      });
      rib.position.set(xOffset, ry, 0);
      doorGroup.add(rib);
    }
    // Bold diagonal dark-steel armor chevron brace
    const diag = createBeveledSteelBlockMesh(0.18, 2.5, 0.43, palette.steelDark, palette, {
      cornerRadius: 0.02,
      bevelSize: 0.015,
      noEdges: true,
    });
    diag.position.set(xOffset, 2.65, 0);
    diag.rotation.z = sideSign * 0.42;
    doorGroup.add(diag);
  };

  // Animated twin armored beveled steel sliding blast doors
  const leftDoor = new THREE.Group();
  leftDoor.name = 'Gate_BlastDoor_Left';
  const leftMesh = createBeveledSteelBlockMesh(2.05, 4.75, 0.34, palette.steelHull, palette, {
    name: 'BlastDoor_L_Panel',
    cornerRadius: 0.04,
    bevelSize: 0.03,
  });
  leftMesh.position.set(-1.03, 2.68, 0);
  leftDoor.add(leftMesh);
  const leftTrim = createBeveledSteelBlockMesh(2.05, 0.24, 0.42, palette.raikageGold, palette, {
    cornerRadius: 0.025,
    bevelSize: 0.02,
    subtleEdges: true,
  });
  leftTrim.position.set(-1.03, 2.65, 0);
  leftDoor.add(leftTrim);
  decorateBlastDoor(leftDoor, -1.03, -1);
  root.add(leftDoor);

  const rightDoor = new THREE.Group();
  rightDoor.name = 'Gate_BlastDoor_Right';
  const rightMesh = createBeveledSteelBlockMesh(2.05, 4.75, 0.34, palette.steelHull, palette, {
    name: 'BlastDoor_R_Panel',
    cornerRadius: 0.04,
    bevelSize: 0.03,
  });
  rightMesh.position.set(1.03, 2.68, 0);
  rightDoor.add(rightMesh);
  const rightTrim = createBeveledSteelBlockMesh(2.05, 0.24, 0.42, palette.raikageGold, palette, {
    cornerRadius: 0.025,
    bevelSize: 0.02,
    subtleEdges: true,
  });
  rightTrim.position.set(1.03, 2.65, 0);
  rightDoor.add(rightTrim);
  decorateBlastDoor(rightDoor, 1.03, 1);
  root.add(rightDoor);

  animatedGates.push({ left: leftDoor, right: rightDoor, slideDistance: 1.78 });

  // Upper spanning steel gatehouse bridge + bold yellow lintel + Raikage 雷 crest emblem
  const lintelGroup = new THREE.Group();
  lintelGroup.name = 'Gate_Upper_Bridge_Lintel';

  const bridgeHull = createBeveledSteelBlockMesh(6.8, 1.52, 2.25, palette.steelHull, palette, {
    name: 'Gatehouse_Bridge_Body',
    cornerRadius: 0.1,
    bevelSize: 0.055,
  });
  bridgeHull.position.y = 5.95;
  lintelGroup.add(bridgeHull);

  const yellowBand = createBeveledSteelBlockMesh(7.05, 0.36, 2.42, palette.raikageGold, palette, {
    name: 'Gatehouse_Yellow_Trim',
    cornerRadius: 0.08,
    bevelSize: 0.04,
  });
  yellowBand.position.y = 5.26;
  lintelGroup.add(yellowBand);

  // Recessed steel-and-gold guardhouse window bays flanking both front & back crests
  for (const sz of [-1, 1]) {
    for (const wx of [-1.85, 1.85]) {
      const guardWin = createRecessedKumoWindow(palette, 1.05, 0.62, 0.2);
      guardWin.position.set(wx, 6.14, sz * 1.12);
      if (sz < 0) guardWin.rotation.y = Math.PI;
      lintelGroup.add(guardWin);
    }
  }

  const gateRoof = createBeveledSteelBlockMesh(7.6, 0.42, 2.95, palette.steelDark, palette, {
    name: 'Gatehouse_Roof_Overhang',
    cornerRadius: 0.12,
    bevelSize: 0.06,
  });
  gateRoof.position.y = 6.96;
  lintelGroup.add(gateRoof);

  // Iconic 雷 Lightning Crest on both front (+Z) and back (-Z) of the gate!
  const frontCrest = createRaikageCrestAssembly(palette, 0.92);
  frontCrest.position.set(0, 6.28, 1.24);
  lintelGroup.add(frontCrest);

  const backCrest = createRaikageCrestAssembly(palette, 0.92);
  backCrest.position.set(0, 6.28, -1.24);
  backCrest.rotation.y = Math.PI;
  lintelGroup.add(backCrest);

  root.add(lintelGroup);
  addExplode(explodeLayers, lintelGroup, 2.2);

  return { root, explodeLayers, animatedGates, animatedBeacons };
}

/**
 * 14. Peak-to-Peak Steel Skybridge (2x1 cells = 8m x 4m, H ~6.4m)
 * High-altitude arched steel-truss skybridge connecting mountain terraces (Image 6!)
 */
function buildSkyBridge(palette: KumoMaterialPalette): BuiltNarutoPiece {
  const root = new THREE.Group();
  root.name = 'Kumo_Peak_Skybridge';
  const explodeLayers: ExplodeLayerEntry[] = [];

  // Twin mountain-pier anchor abutments at x = ±3.4m (stepped masonry plinth, chamfered pier, cornice & steel angles)
  for (const sx of [-1, 1]) {
    const pierBase = createBeveledSteelBlockMesh(1.44, 0.56, 3.04, palette.plazaStone, palette, {
      name: 'Skybridge_Pier_Plinth',
      cornerRadius: 0.12,
      bevelSize: 0.055,
      subtleEdges: true,
    });
    pierBase.position.set(sx * 3.4, 0.28, 0);
    root.add(pierBase);

    const pier = createBeveledSteelBlockMesh(1.18, 3.9, 2.75, palette.alpineRockDark, palette, {
      name: 'Skybridge_Stone_Pier',
      cornerRadius: 0.1,
      bevelSize: 0.06,
    });
    pier.position.set(sx * 3.4, 2.15, 0);
    root.add(pier);

    const pierCornice = createBeveledSteelBlockMesh(1.38, 0.28, 2.98, palette.plazaStone, palette, {
      name: 'Skybridge_Pier_Cornice',
      cornerRadius: 0.08,
      bevelSize: 0.04,
      subtleEdges: true,
    });
    pierCornice.position.set(sx * 3.4, 3.94, 0);
    root.add(pierCornice);

    // Vertical steel corner reinforcement angles bracing each abutment pier
    for (const ax of [-0.54, 0.54]) {
      for (const az of [-1.32, 1.32]) {
        const angle = createBeveledSteelBlockMesh(0.14, 3.42, 0.14, palette.steelDark, palette, {
          cornerRadius: 0.025,
          bevelSize: 0.015,
          noEdges: true,
        });
        angle.position.set(sx * 3.4 + ax, 2.24, az);
        root.add(angle);
      }
    }

    const pylon = createBeveledSteelBlockMesh(0.42, 2.35, 2.45, palette.steelTrim, palette, {
      name: 'Skybridge_Cable_Pylon',
      cornerRadius: 0.06,
      bevelSize: 0.04,
    });
    pylon.position.set(sx * 3.4, 5.2, 0);
    root.add(pylon);

    const pylonCap = createBeveledSteelBlockMesh(0.58, 0.24, 2.66, palette.raikageGold, palette, {
      cornerRadius: 0.05,
      bevelSize: 0.03,
      subtleEdges: true,
    });
    pylonCap.position.set(sx * 3.4, 6.38, 0);
    root.add(pylonCap);
  }

  // Elevated skybridge deck & steel underside arch
  const spanGroup = new THREE.Group();
  spanGroup.name = 'Skybridge_Span_Deck';

  const deck = createBeveledSteelBlockMesh(8.0, 0.36, 2.45, palette.plazaStone, palette, {
    name: 'Skybridge_Walkway',
    cornerRadius: 0.04,
    bevelSize: 0.03,
  });
  deck.position.y = 4.12;
  spanGroup.add(deck);

  // Side steel girders & cylindrical pipe safety railings
  for (const sz of [-1, 1]) {
    const girder = createBeveledSteelBlockMesh(8.0, 0.48, 0.16, palette.steelHull, palette, {
      cornerRadius: 0.025,
      bevelSize: 0.02,
      subtleEdges: true,
    });
    girder.position.set(0, 4.02, sz * 1.24);
    spanGroup.add(girder);

    const rail = makeKumoMesh(
      new THREE.CylinderGeometry(0.04, 0.04, 8.0, 8),
      palette.steelDark,
      palette,
      { noEdges: true },
    );
    rail.rotation.z = Math.PI / 2;
    rail.position.set(0, 5.02, sz * 1.22);
    spanGroup.add(rail);

    for (let x = -3.0; x <= 3.0; x += 1.0) {
      const post = makeKumoMesh(
        new THREE.CylinderGeometry(0.038, 0.044, 0.84, 8),
        palette.steelDark,
        palette,
        { noEdges: true },
      );
      post.position.set(x, 4.6, sz * 1.22);
      spanGroup.add(post);
    }

    // Sweeping main catenary suspension cable between the twin bridge pylons
    const catenaryCurve = new THREE.QuadraticBezierCurve3(
      new THREE.Vector3(-3.35, 6.26, sz * 1.18),
      new THREE.Vector3(0, 4.35, sz * 1.18),
      new THREE.Vector3(3.35, 6.26, sz * 1.18),
    );
    const catenaryMesh = makeKumoMesh(
      new THREE.TubeGeometry(catenaryCurve, 24, 0.048, 8, false),
      palette.steelDark,
      palette,
      { name: 'Skybridge_Catenary_Cable', noEdges: true },
    );
    spanGroup.add(catenaryMesh);

    // Vertical steel suspender hanger rods dropping from catenary cable to deck girder
    for (const hx of [-2.2, -1.1, 0, 1.1, 2.2]) {
      const t = (hx + 3.35) / 6.7;
      const cablePt = catenaryCurve.getPoint(t);
      const hangerH = Math.max(0.4, cablePt.y - 4.22);
      const hanger = makeKumoMesh(
        new THREE.CylinderGeometry(0.022, 0.022, hangerH, 6),
        palette.steelTrim,
        palette,
        { noEdges: true },
      );
      hanger.position.set(hx, 4.22 + hangerH * 0.5, sz * 1.18);
      spanGroup.add(hanger);
    }

    // Warm glowing skybridge deck lantern globes atop outer guardrail posts
    for (const lx of [-1.5, 1.5]) {
      const lamp = makeKumoMesh(
        new THREE.SphereGeometry(0.11, 10, 8),
        palette.beaconGlow,
        palette,
        { noEdges: true },
      );
      lamp.position.set(lx, 5.16, sz * 1.22);
      spanGroup.add(lamp);
    }

    // Underside parabolic steel arch rib
    const archCurve = new THREE.QuadraticBezierCurve3(
      new THREE.Vector3(-3.0, 2.3, sz * 1.05),
      new THREE.Vector3(0, 4.45, sz * 1.05),
      new THREE.Vector3(3.0, 2.3, sz * 1.05),
    );
    const archMesh = makeKumoMesh(
      new THREE.TubeGeometry(archCurve, 24, 0.12, 8, false),
      palette.steelDark,
      palette,
      { name: 'Skybridge_Arch_Rib', subtleEdges: true },
    );
    spanGroup.add(archMesh);
  }

  root.add(spanGroup);
  addExplode(explodeLayers, spanGroup, 1.6);

  return { root, explodeLayers, animatedGates: [], animatedBeacons: [] };
}

/**
 * 15. Mountain Terrace Stairs (1x1 cell = 4m x 4m, H ~4.6m)
 * Stepped stone alpine staircase built against a rocky crag buttress with blue-steel pipe guardrails!
 */
function buildCliffStairs(palette: KumoMaterialPalette): BuiltNarutoPiece {
  const root = new THREE.Group();
  root.name = 'Kumo_Mountain_Terrace_Stairs';
  const explodeLayers: ExplodeLayerEntry[] = [];

  // Layered rocky cliff buttress along left side (-X) + secondary lower boulder spur
  const crag = createAlpinePeakMesh(palette, {
    baseRadius: 1.44,
    topRadius: 0.74,
    height: 4.65,
    radialSegs: 14,
    heightSegs: 7,
    seed: 137,
    name: 'Stairs_Cliff_Buttress',
  });
  crag.position.set(-1.12, 0, -0.58);
  root.add(crag);

  const lowSpur = createAlpinePeakMesh(palette, {
    baseRadius: 0.88,
    topRadius: 0.38,
    height: 2.35,
    radialSegs: 10,
    heightSegs: 5,
    seed: 171,
    name: 'Stairs_Lower_Spur',
  });
  lowSpur.position.set(-1.32, 0, 1.02);
  root.add(lowSpur);

  // Dressed stone retaining buttress courses along outer +X flank
  for (let b = 0; b < 4; b++) {
    const bh = 0.88 + b * 0.88;
    const bz = 1.44 - b * 0.92;
    const wallSeg = createBeveledSteelBlockMesh(0.28, bh, 0.9, palette.plazaStone, palette, {
      cornerRadius: 0.03,
      bevelSize: 0.02,
      subtleEdges: true,
    });
    wallSeg.position.set(1.62, bh * 0.5, bz);
    root.add(wallSeg);

    const cap = createBeveledSteelBlockMesh(0.36, 0.1, 0.96, palette.steelTrim, palette, {
      cornerRadius: 0.02,
      bevelSize: 0.012,
      noEdges: true,
    });
    cap.position.set(1.62, bh + 0.05, bz);
    root.add(cap);
  }

  // 10 rising stone stair treads with overhanging bullnose stone nosings & subtle gold anti-slip edge strips
  const steps = 10;
  for (let i = 0; i < steps; i++) {
    const h = ((i + 1) / steps) * 3.6;
    const z = 1.78 - i * 0.34;
    const tread = createBeveledSteelBlockMesh(2.14, h, 0.35, palette.plazaStone, palette, {
      name: `Stair_Step_${i + 1}`,
      cornerRadius: 0.03,
      bevelSize: 0.022,
      subtleEdges: true,
    });
    tread.position.set(0.45, h * 0.5, z);
    root.add(tread);

    const nosing = createBeveledSteelBlockMesh(2.22, 0.075, 0.4, palette.steelTrim, palette, {
      cornerRadius: 0.02,
      bevelSize: 0.012,
      noEdges: true,
    });
    nosing.position.set(0.45, h + 0.02, z + 0.02);
    root.add(nosing);

    if (i % 3 === 0) {
      const strip = makeKumoMesh(
        new THREE.BoxGeometry(1.96, 0.02, 0.045),
        palette.raikageGold,
        palette,
        { noEdges: true },
      );
      strip.position.set(0.45, h + 0.062, z + 0.17);
      root.add(strip);
    }
  }

  // Upper cantilevered stone-and-steel landing deck with steel corbel brackets & summit bollard lantern
  const landing = createBeveledSteelBlockMesh(2.44, 0.38, 1.18, palette.plazaStone, palette, {
    name: 'Stairs_Upper_Landing',
    cornerRadius: 0.05,
    bevelSize: 0.035,
  });
  landing.position.set(0.45, 3.62, -1.42);
  root.add(landing);

  for (const cx of [-0.35, 1.25]) {
    const corbel = createBeveledSteelBlockMesh(0.18, 0.62, 0.65, palette.steelDark, palette, {
      cornerRadius: 0.02,
      bevelSize: 0.012,
      noEdges: true,
    });
    corbel.position.set(cx, 3.22, -1.68);
    corbel.rotation.x = 0.42;
    root.add(corbel);
  }

  // Dual-tier steel-blue tubular handrail system (upper top rail + lower knee rail + flanged stanchions)
  const railGroup = new THREE.Group();
  railGroup.name = 'Stairs_Steel_Handrails';
  for (const ryOffset of [0, -0.34]) {
    const railBar = makeKumoMesh(
      new THREE.CylinderGeometry(ryOffset === 0 ? 0.046 : 0.028, ryOffset === 0 ? 0.046 : 0.028, 4.95, 10),
      ryOffset === 0 ? palette.steelTrim : palette.steelDark,
      palette,
      { noEdges: true },
    );
    railBar.position.set(1.5, 2.58 + ryOffset, 0.24);
    railBar.rotation.x = 0.8;
    railGroup.add(railBar);
  }

  // Wall-side safety grab rail hugging the cliff flank
  const innerRail = makeKumoMesh(
    new THREE.CylinderGeometry(0.036, 0.036, 4.75, 8),
    palette.steelTrim,
    palette,
    { noEdges: true },
  );
  innerRail.position.set(-0.56, 2.52, 0.24);
  innerRail.rotation.x = 0.8;
  railGroup.add(innerRail);

  for (let i = 0; i <= 5; i++) {
    const t = i / 5;
    const py = 0.68 + t * 3.35;
    const pz = 1.72 - t * 3.12;
    const post = makeKumoMesh(
      new THREE.CylinderGeometry(0.04, 0.046, 0.92, 10),
      palette.steelDark,
      palette,
      { noEdges: true },
    );
    post.position.set(1.5, py, pz);
    railGroup.add(post);

    const flange = createBeveledSteelDrumMesh(0.09, 0.1, 0.06, palette.steelTrim, palette, {
      radialSegs: 10,
      bevel: 0.01,
      noEdges: true,
    });
    flange.position.set(1.5, py - 0.43, pz);
    railGroup.add(flange);
  }

  // Entry and summit glowing steel path lanterns flanking the stair balustrade
  for (const [lx, ly, lz] of [
    [1.56, 0.88, 1.82],
    [1.56, 4.22, -1.68],
  ]) {
    const lampBase = createBeveledSteelDrumMesh(0.11, 0.14, 0.56, palette.steelDark, palette, {
      radialSegs: 12,
      bevel: 0.015,
      noEdges: true,
    });
    lampBase.position.set(lx, ly, lz);
    railGroup.add(lampBase);

    const glow = makeKumoMesh(
      new THREE.CylinderGeometry(0.085, 0.085, 0.2, 10),
      palette.beaconGlow,
      palette,
      { noEdges: true },
    );
    glow.position.set(lx, ly + 0.34, lz);
    railGroup.add(glow);

    const hood = makeKumoMesh(
      new THREE.ConeGeometry(0.16, 0.12, 12),
      palette.raikageGold,
      palette,
      { noEdges: true },
    );
    hood.position.set(lx, ly + 0.48, lz);
    railGroup.add(hood);
  }

  // Gnarled alpine cliff pine tucked on the upper rock shoulder
  const cliffPine = createAlpinePine(palette, 0.68);
  cliffPine.position.set(-1.18, 4.28, -0.62);
  root.add(cliffPine);

  root.add(railGroup);
  addExplode(explodeLayers, railGroup, 1.2);

  return { root, explodeLayers, animatedGates: [], animatedBeacons: [] };
}

/**
 * 16. Canyon Courtyard Tile (1x1 cell = 4m x 4m, H ~0.95m)
 * Modular packed-ochre canyon ground floor with dressed stone curbs, barred storm-drain grate,
 * chained corner bollards, conduit junction box & low stone path lantern!
 */
function buildValleyPlaza(palette: KumoMaterialPalette): BuiltNarutoPiece {
  const root = new THREE.Group();
  root.name = 'Kumo_Canyon_Courtyard_Tile';
  const explodeLayers: ExplodeLayerEntry[] = [];

  const slab = createBeveledSteelBlockMesh(3.98, 0.24, 3.98, palette.canyonDirt, palette, {
    name: 'Canyon_Dirt_Slab',
    cornerRadius: 0.06,
    bevelSize: 0.03,
    subtleEdges: true,
  });
  slab.position.y = 0.12;
  root.add(slab);

  // Dressed stone perimeter curbs on all 4 edges + recessed interior flagstone runner strips
  for (const sz of [-1, 1]) {
    const curb = createBeveledSteelBlockMesh(3.98, 0.075, 0.36, palette.plazaStone, palette, {
      cornerRadius: 0.03,
      bevelSize: 0.018,
      subtleEdges: true,
    });
    curb.position.set(0, 0.275, sz * 1.81);
    root.add(curb);
  }
  for (const sx of [-1, 1]) {
    const sideCurb = createBeveledSteelBlockMesh(0.32, 0.068, 3.3, palette.plazaStone, palette, {
      cornerRadius: 0.025,
      bevelSize: 0.015,
      subtleEdges: true,
    });
    sideCurb.position.set(sx * 1.83, 0.272, 0);
    root.add(sideCurb);
  }

  // Flagstone cross-walk tiles framing the central storm grate
  for (const [tx, tz, tw, td] of [
    [0, -1.08, 0.88, 0.82],
    [0, 1.08, 0.88, 0.82],
    [-1.08, 0, 0.82, 0.88],
    [1.08, 0, 0.82, 0.88],
  ]) {
    const paver = createBeveledSteelBlockMesh(tw, 0.04, td, palette.plazaStone, palette, {
      cornerRadius: 0.03,
      bevelSize: 0.01,
      noEdges: true,
    });
    paver.position.set(tx, 0.255, tz);
    root.add(paver);
  }

  // Center recessed steel storm-drainage grate with raised bevel frame & 5 real crossbars
  const grateFrame = createBeveledSteelBlockMesh(0.98, 0.055, 0.98, palette.steelTrim, palette, {
    name: 'Courtyard_Drain_Frame',
    cornerRadius: 0.04,
    bevelSize: 0.015,
    subtleEdges: true,
  });
  grateFrame.position.y = 0.26;
  root.add(grateFrame);

  const gratePit = makeKumoMesh(
    new THREE.BoxGeometry(0.8, 0.04, 0.8),
    palette.steelDark,
    palette,
    { noEdges: true },
  );
  gratePit.position.y = 0.275;
  root.add(gratePit);

  for (let i = -2; i <= 2; i++) {
    const bar = makeKumoMesh(
      new THREE.BoxGeometry(0.78, 0.032, 0.055),
      palette.steelHull,
      palette,
      { noEdges: true },
    );
    bar.position.set(0, 0.292, i * 0.16);
    root.add(bar);
  }

  // Four corner beveled steel mooring bollards with golden safety bands & forged chain arcs along curbs
  for (const sx of [-1, 1]) {
    for (const sz of [-1, 1]) {
      const basePlate = createBeveledSteelDrumMesh(0.15, 0.17, 0.06, palette.steelDark, palette, {
        radialSegs: 12,
        bevel: 0.012,
        noEdges: true,
      });
      basePlate.position.set(sx * 1.68, 0.34, sz * 1.68);
      root.add(basePlate);

      const bollard = createBeveledSteelDrumMesh(0.095, 0.115, 0.56, palette.steelTrim, palette, {
        radialSegs: 14,
        bevel: 0.025,
        subtleEdges: true,
      });
      bollard.position.set(sx * 1.68, 0.62, sz * 1.68);
      root.add(bollard);

      const stripe = makeKumoMesh(
        new THREE.CylinderGeometry(0.104, 0.104, 0.11, 14),
        palette.raikageGold,
        palette,
        { noEdges: true },
      );
      stripe.position.set(sx * 1.68, 0.76, sz * 1.68);
      root.add(stripe);

      const cap = makeKumoMesh(
        new THREE.SphereGeometry(0.092, 10, 8),
        palette.steelDark,
        palette,
        { noEdges: true },
      );
      cap.position.set(sx * 1.68, 0.91, sz * 1.68);
      root.add(cap);
    }
  }

  // Drooping forged-iron safety chains linking the left/right bollards along north & south curbs
  for (const sz of [-1.68, 1.68]) {
    const chainCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(-1.62, 0.78, sz),
      new THREE.Vector3(0, 0.56, sz),
      new THREE.Vector3(1.62, 0.78, sz),
    ]);
    const chainGeo = new THREE.TubeGeometry(chainCurve, 16, 0.024, 6, false);
    const chain = makeKumoMesh(chainGeo, palette.steelDark, palette, { noEdges: true });
    root.add(chain);
  }

  // Compact lightning-conduit junction box & warm glowing corner walkway guide lamp
  const junctionBox = createBeveledSteelBlockMesh(0.46, 0.42, 0.34, palette.steelHull, palette, {
    name: 'Courtyard_Conduit_Box',
    cornerRadius: 0.03,
    bevelSize: 0.015,
    subtleEdges: true,
  });
  junctionBox.position.set(-1.32, 0.48, -1.32);
  root.add(junctionBox);

  const lampGlow = makeKumoMesh(
    new THREE.CylinderGeometry(0.075, 0.085, 0.24, 10),
    palette.beaconGlow,
    palette,
    { noEdges: true },
  );
  lampGlow.position.set(1.32, 0.44, -1.32);
  root.add(lampGlow);

  const lampRoof = makeKumoMesh(
    new THREE.ConeGeometry(0.16, 0.12, 10),
    palette.steelDark,
    palette,
    { noEdges: true },
  );
  lampRoof.position.set(1.32, 0.6, -1.32);
  root.add(lampRoof);

  return { root, explodeLayers, animatedGates: [], animatedBeacons: [] };
}

/**
 * 17. Cumulus Cloud Sea Bank (2x2 cells = 8m x 8m, H ~3.4m)
 * Layered sculpted anime cumulus cloud bank nesting around mountain peaks & bridges (Images 2, 5, 6)!
 */
function buildCloudBank(palette: KumoMaterialPalette): BuiltNarutoPiece {
  const root = new THREE.Group();
  root.name = 'Kumo_Cumulus_Cloud_Bank';
  const explodeLayers: ExplodeLayerEntry[] = [];

  // Multi-tiered billowing Kumogakure cumulus cloud sea (grounded >= 0, sweeping diagonally across 8m x 8m)
  const mainCloud = createCloudCluster(palette, 3.75, 3.45, 2.55, 3);
  mainCloud.position.set(0.25, 0.24, 0.2);
  root.add(mainCloud);

  const eastShelf = createCloudCluster(palette, 2.55, 2.35, 1.85, 17);
  eastShelf.position.set(1.65, 0.34, -0.95);
  root.add(eastShelf);

  const westShelf = createCloudCluster(palette, 2.35, 2.2, 1.72, 29);
  westShelf.position.set(-1.55, 0.28, 1.15);
  root.add(westShelf);

  const upperWisp = createCloudCluster(palette, 2.25, 1.95, 1.65, 11);
  upperWisp.position.set(0.55, 1.28, -0.35);
  root.add(upperWisp);
  addExplode(explodeLayers, upperWisp, 1.6);

  // Dramatic Kumogakure granite peaks piercing through the rolling sea of clouds
  const peakGroup = new THREE.Group();
  peakGroup.name = 'Cloud_Sea_Granite_Spire';

  const mainSpire = createAlpinePeakMesh(palette, {
    baseRadius: 1.52,
    topRadius: 0.38,
    height: 3.95,
    radialSegs: 12,
    heightSegs: 7,
    seed: 71,
    name: 'Primary_Cloud_Spire',
  });
  mainSpire.position.set(-1.05, 0.28, -0.68);
  peakGroup.add(mainSpire);

  const sideCrag = createAlpinePeakMesh(palette, {
    baseRadius: 1.08,
    topRadius: 0.3,
    height: 3.05,
    radialSegs: 10,
    heightSegs: 6,
    seed: 109,
    name: 'Secondary_Cloud_Crag',
  });
  sideCrag.position.set(1.48, 0.28, 0.98);
  peakGroup.add(sideCrag);

  // Sculpted alpine rock shoulders & ledges emerging through the cloud surface around the peaks
  for (const [rx, ry, rz, sx, sy, sz, seed] of [
    [-1.58, 2.18, -0.42, 0.68, 0.56, 0.58, 19],
    [-0.52, 2.28, -1.12, 0.62, 0.48, 0.54, 43],
    [1.08, 1.88, 1.32, 0.58, 0.44, 0.52, 67],
    [1.82, 1.78, 0.62, 0.54, 0.42, 0.48, 89],
  ] as const) {
    const boulder = buildAAARock({
      rx: sx,
      ry: sy,
      rz: sz,
      seed,
      mat: palette.alpineRock,
      inkLine: palette.inkLineSubtle,
      style: 'granite',
    });
    boulder.position.set(rx, ry, rz);
    peakGroup.add(boulder);
  }

  // Snow-dusted gnarled alpine pines clinging to the jutting mountain ledges above the clouds
  const summitPine = createAlpinePine(palette, 0.66, true);
  summitPine.position.set(-0.68, 1.92, -0.32);
  summitPine.rotation.y = 0.85;
  peakGroup.add(summitPine);

  const cragPine = createAlpinePine(palette, 0.54, true);
  cragPine.position.set(1.38, 1.55, 0.88);
  cragPine.rotation.y = -1.2;
  peakGroup.add(cragPine);

  // High-altitude alpine grass tufts clinging to exposed upper rock shelves
  for (const [gx, gy, gz, seed] of [
    [-1.48, 2.38, -0.38, 14],
    [1.05, 2.02, 1.25, 28],
  ] as const) {
    const grass = buildAAAGrassCluster(0.75, 'kumoPine', seed);
    grass.position.set(gx, gy, gz);
    peakGroup.add(grass);
  }

  // Miniature Kumogakure bronze-and-steel mountain waymarker beacon anchored atop the main peak
  const beaconPlinth = createBeveledSteelDrumMesh(0.24, 0.32, 0.22, palette.steelDark, palette, {
    radialSegs: 8,
    bevel: 0.025,
    noEdges: true,
  });
  beaconPlinth.position.set(-1.05, 4.18, -0.68);
  peakGroup.add(beaconPlinth);

  const beaconMast = makeKumoMesh(
    new THREE.CylinderGeometry(0.028, 0.045, 0.82, 8),
    palette.raikageGold,
    palette,
    { noEdges: true },
  );
  beaconMast.position.set(-1.05, 4.62, -0.68);
  peakGroup.add(beaconMast);

  const beaconOrb = makeKumoMesh(
    new THREE.OctahedronGeometry(0.11, 1),
    palette.emberGlow,
    palette,
    { noEdges: true },
  );
  beaconOrb.position.set(-1.05, 5.06, -0.68);
  peakGroup.add(beaconOrb);

  root.add(peakGroup);
  addExplode(explodeLayers, peakGroup, 0.8);

  return { root, explodeLayers, animatedGates: [], animatedBeacons: [beaconOrb] };
}

/**
 * 18. Lightning Relay Pylon & Crate Depot (1x1 cell = 4m x 4m, H ~6.2m)
 * High-altitude X-braced steel lattice relay mast with tiered insulator cross-arms, transformer cabinet,
 * coiled cable reel, ceremonial Kumogakure banner mast, and iron-bound supply cargo!
 */
function buildSupplyPost(palette: KumoMaterialPalette): BuiltNarutoPiece {
  const root = new THREE.Group();
  root.name = 'Kumo_Relay_Pylon_Depot';
  const explodeLayers: ExplodeLayerEntry[] = [];
  const animatedBeacons: THREE.Object3D[] = [];

  // Chamfered stone base pad + concrete anchor plinth beneath pylon
  const pad = createBeveledSteelBlockMesh(3.78, 0.24, 3.78, palette.plazaStone, palette, {
    name: 'Depot_Base_Pad',
    cornerRadius: 0.1,
    bevelSize: 0.04,
    subtleEdges: true,
  });
  pad.position.y = 0.12;
  root.add(pad);

  // Tapered 4-leg X-braced steel lattice relay pylon
  const pylonGroup = new THREE.Group();
  pylonGroup.name = 'Lightning_Relay_Pylon';
  pylonGroup.position.set(-0.78, 0.24, -0.68);

  const pylonPlinth = createBeveledSteelBlockMesh(1.18, 0.26, 1.18, palette.steelDark, palette, {
    cornerRadius: 0.05,
    bevelSize: 0.025,
    subtleEdges: true,
  });
  pylonPlinth.position.y = 0.13;
  pylonGroup.add(pylonPlinth);

  const legGeo = new THREE.CylinderGeometry(0.045, 0.075, 5.2, 8);
  for (let i = 0; i < 4; i++) {
    const ang = (i * Math.PI) / 2 + Math.PI / 4;
    const leg = makeKumoMesh(legGeo, palette.steelDark, palette, { subtleEdges: true });
    leg.position.set(Math.cos(ang) * 0.36, 2.66, Math.sin(ang) * 0.36);
    leg.rotation.z = Math.cos(ang) * 0.08;
    leg.rotation.x = -Math.sin(ang) * 0.08;
    pylonGroup.add(leg);
  }

  // Horizontal structural collar rings + diagonal X-brace struts on all 4 faces across 3 bays
  const ringHeights = [1.25, 2.45, 3.65, 4.75];
  for (let r = 0; r < ringHeights.length; r++) {
    const hy = ringHeights[r];
    const w = THREE.MathUtils.lerp(0.88, 0.44, hy / 5.1);
    const ring = createBeveledSteelBlockMesh(w, 0.085, w, palette.steelTrim, palette, {
      cornerRadius: 0.03,
      bevelSize: 0.015,
      noEdges: true,
    });
    ring.position.y = hy;
    pylonGroup.add(ring);

    if (r < ringHeights.length - 1) {
      const yMid = (hy + ringHeights[r + 1]) * 0.5;
      const halfSpan = w * 0.42;
      for (let side = 0; side < 4; side++) {
        const sAng = (side * Math.PI) / 2;
        for (const diag of [-1, 1]) {
          const brace = makeKumoMesh(
            new THREE.CylinderGeometry(0.018, 0.018, 1.32, 6),
            palette.steelHull,
            palette,
            { noEdges: true },
          );
          brace.position.set(Math.sin(sAng) * halfSpan, yMid, Math.cos(sAng) * halfSpan);
          brace.rotation.y = sAng;
          brace.rotation.z = diag * 0.56;
          pylonGroup.add(brace);
        }
      }
    }
  }

  // Upper service platform ring + dual tiered high-voltage cross-arms with ribbed golden insulators
  const serviceDeck = createBeveledSteelDrumMesh(0.56, 0.52, 0.1, palette.steelTrim, palette, {
    radialSegs: 16,
    bevel: 0.02,
    subtleEdges: true,
  });
  serviceDeck.position.y = 3.72;
  pylonGroup.add(serviceDeck);

  for (const [armY, armW] of [
    [4.12, 1.48],
    [4.74, 1.92],
  ]) {
    const crossArm = createBeveledSteelBlockMesh(armW, 0.11, 0.13, palette.steelDark, palette, {
      cornerRadius: 0.025,
      bevelSize: 0.018,
      subtleEdges: true,
    });
    crossArm.position.y = armY;
    pylonGroup.add(crossArm);

    for (const sx of [-armW * 0.42, armW * 0.42]) {
      const core = makeKumoMesh(
        new THREE.CylinderGeometry(0.05, 0.06, 0.38, 8),
        palette.steelTrim,
        palette,
        { noEdges: true },
      );
      core.position.set(sx, armY - 0.22, 0);
      pylonGroup.add(core);

      for (const dy of [-0.1, -0.22, -0.34]) {
        const bell = makeKumoMesh(
          new THREE.TorusGeometry(0.095, 0.026, 6, 12),
          palette.raikageGold,
          palette,
          { noEdges: true },
        );
        bell.rotation.x = Math.PI / 2;
        bell.position.set(sx, armY + dy, 0);
        pylonGroup.add(bell);
      }
    }
  }

  // Apex lightning rod + concentric copper induction coils + pulsing beacon tip
  const spireRod = makeKumoMesh(
    new THREE.CylinderGeometry(0.025, 0.048, 0.92, 8),
    palette.raikageGold,
    palette,
    { noEdges: true },
  );
  spireRod.position.y = 5.22;
  pylonGroup.add(spireRod);

  const coil = makeKumoMesh(
    new THREE.TorusGeometry(0.24, 0.028, 8, 16),
    palette.raikageGold,
    palette,
    { noEdges: true },
  );
  coil.rotation.x = Math.PI / 2;
  coil.position.y = 5.18;
  pylonGroup.add(coil);

  const tip = makeKumoMesh(
    new THREE.OctahedronGeometry(0.15, 1),
    palette.beaconGlow,
    palette,
    { name: 'Relay_Beacon_Tip', noEdges: true },
  );
  tip.position.y = 5.74;
  pylonGroup.add(tip);
  animatedBeacons.push(tip);

  root.add(pylonGroup);
  addExplode(explodeLayers, pylonGroup, 1.5);

  // Ground-level bolted steel transformer capacitor cabinet with cooling fins & warning gold trim
  const cabinet = createBeveledSteelBlockMesh(0.76, 1.12, 0.62, palette.steelHull, palette, {
    name: 'Relay_Transformer_Cabinet',
    cornerRadius: 0.04,
    bevelSize: 0.02,
    subtleEdges: true,
  });
  cabinet.position.set(-1.26, 0.8, 0.56);
  root.add(cabinet);

  const cabStripe = makeKumoMesh(
    new THREE.BoxGeometry(0.78, 0.1, 0.64),
    palette.raikageGold,
    palette,
    { noEdges: true },
  );
  cabStripe.position.set(-1.26, 1.16, 0.56);
  root.add(cabStripe);

  for (let i = -2; i <= 2; i++) {
    const fin = makeKumoMesh(
      new THREE.BoxGeometry(0.04, 0.62, 0.66),
      palette.steelDark,
      palette,
      { noEdges: true },
    );
    fin.position.set(-1.26 + i * 0.14, 0.72, 0.56);
    root.add(fin);
  }

  // Tall ceremonial Kumogakure banner mast with crossbar, gold endcaps & weighted hem rod
  const bannerPole = makeKumoMesh(
    new THREE.CylinderGeometry(0.042, 0.056, 4.35, 8),
    palette.steelDark,
    palette,
    { noEdges: true },
  );
  bannerPole.position.set(1.12, 2.42, -0.82);
  root.add(bannerPole);

  const mastFinial = makeKumoMesh(
    new THREE.SphereGeometry(0.085, 8, 6),
    palette.raikageGold,
    palette,
    { noEdges: true },
  );
  mastFinial.position.set(1.12, 4.62, -0.82);
  root.add(mastFinial);

  for (const [cy, cw] of [
    [4.26, 0.92],
    [1.92, 0.76],
  ]) {
    const bar = makeKumoMesh(
      new THREE.CylinderGeometry(0.028, 0.028, cw, 8),
      palette.raikageGold,
      palette,
      { noEdges: true },
    );
    bar.rotation.z = Math.PI / 2;
    bar.position.set(1.12, cy, -0.74);
    root.add(bar);
  }

  const banner = makeKumoMesh(
    new THREE.BoxGeometry(0.7, 2.34, 0.05),
    palette.bannerWhite,
    palette,
    { name: 'Depot_Ceremonial_Banner', subtleEdges: true },
  );
  banner.position.set(1.12, 3.09, -0.74);
  root.add(banner);

  // Heavy wooden cable reel drum + iron-bound timber supply crates
  const reelGroup = new THREE.Group();
  reelGroup.name = 'Depot_Cable_Reel';
  reelGroup.position.set(1.24, 0.62, 0.18);
  reelGroup.rotation.y = 0.45;
  for (const fx of [-0.22, 0.22]) {
    const flange = createBeveledSteelDrumMesh(0.38, 0.38, 0.06, palette.woodTimber, palette, {
      radialSegs: 16,
      bevel: 0.015,
      subtleEdges: true,
    });
    flange.rotation.z = Math.PI / 2;
    flange.position.x = fx;
    reelGroup.add(flange);
  }
  const cableWrap = makeKumoMesh(
    new THREE.CylinderGeometry(0.28, 0.28, 0.38, 16),
    palette.steelDark,
    palette,
    { noEdges: true },
  );
  cableWrap.rotation.z = Math.PI / 2;
  reelGroup.add(cableWrap);
  root.add(reelGroup);

  const c1 = createSupplyCrate(palette, 0.92, 0.72, 0.8);
  c1.position.set(0.66, 0.24 + 0.36, 1.06);
  root.add(c1);

  const c2 = createSupplyCrate(palette, 0.78, 0.64, 0.74);
  c2.position.set(-0.32, 0.24 + 0.32, 1.12);
  c2.rotation.y = 0.28;
  root.add(c2);

  const c3 = createSupplyCrate(palette, 0.68, 0.56, 0.68);
  c3.position.set(0.64, 0.24 + 0.72 + 0.28, 1.04);
  c3.rotation.y = -0.22;
  root.add(c3);

  return { root, explodeLayers, animatedGates: [], animatedBeacons };
}

export function buildNarutoKitPiece(
  pieceId: KumoPieceId,
  palette: KumoMaterialPalette,
): BuiltNarutoPiece {
  switch (pieceId) {
    case 'kumoRaikageTower':
      return buildRaikageTower(palette);
    case 'kumoRaikageFacade':
      return buildRaikageFacade(palette);
    case 'kumoRaikageInterior':
      return buildRaikageInterior(palette);
    case 'kumoSummitBeacon':
      return buildSummitBeacon(palette);
    case 'kumoTerraceHub':
      return buildTerraceHub(palette);
    case 'kumoTerraceDeck':
      return buildTerraceDeck(palette);
    case 'kumoPeakSpire':
      return buildPeakSpire(palette);
    case 'kumoCliffWatchtower':
      return buildCliffWatchtower(palette);
    case 'kumoBarrelTower':
      return buildBarrelTower(palette);
    case 'kumoBarracksHall':
      return buildBarracksHall(palette);
    case 'kumoCorridorModule':
      return buildCorridorModule(palette);
    case 'kumoCommandTent':
      return buildCommandTent(palette);
    case 'kumoCliffHouse':
      return buildCliffHouse(palette);
    case 'kumoDuplexApartment':
      return buildDuplexApartment(palette);
    case 'kumoCylindricalLoft':
      return buildCylindricalLoft(palette);
    case 'kumoRamenShop':
      return buildRamenShop(palette);
    case 'kumoShinobiOutfitter':
      return buildShinobiOutfitter(palette);
    case 'kumoMarketArcade':
      return buildMarketArcade(palette);
    case 'kumoCloudInn':
      return buildCloudInn(palette);
    case 'kumoForgeWorkshop':
      return buildForgeWorkshop(palette);
    case 'kumoVillageGate':
      return buildVillageGate(palette);
    case 'kumoSkyBridge':
      return buildSkyBridge(palette);
    case 'kumoCliffStairs':
      return buildCliffStairs(palette);
    case 'kumoValleyPlaza':
      return buildValleyPlaza(palette);
    case 'kumoCloudBank':
      return buildCloudBank(palette);
    case 'kumoSupplyPost':
      return buildSupplyPost(palette);
    default:
      throw new Error(`Unhandled KumoPieceId: ${pieceId}`);
  }
}
