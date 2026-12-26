import * as THREE from 'three';
import { HuecoMundoPieceId, KIT_PIECE_MAP } from './kitSpecs';
import { SoulSocietyMaterialPalette } from './mangaMaterials';
import { makeInkedMesh } from './geometryHelpers';
import type { BuiltKitPiece } from './buildKitPieces';
import {
  addAAAMenosMegaTrunk,
  addHuecoPetrifiedShrub,
  addPrismaticQuartzDruse,
  createSculptedQuartzBranchGeometry,
  createSculptedSandMoundGeometry,
} from './huecoFoliageHelpers';

export type HuecoMundoLocationPieceId =
  | 'lasNochesFiveTowerDome'
  | 'barraganRuinedThrone'
  | 'menosCanopyGrove'
  | 'menosAdjuchasLair'
  | 'menosQuartzSpireCluster'
  | 'negalRuinsUraharaBase'
  | 'negalRuinsArchway'
  | 'negalRuinsAmphitheater';

function createEmptyHmLocationPiece(pieceId: HuecoMundoPieceId): BuiltKitPiece {
  const spec = KIT_PIECE_MAP[pieceId];
  const root = new THREE.Group();
  root.name = spec.fileName;

  const foundation = new THREE.Group();
  foundation.name = `${spec.fileName}_Foundation`;
  const structure = new THREE.Group();
  structure.name = `${spec.fileName}_Structure`;
  const details = new THREE.Group();
  details.name = `${spec.fileName}_Details`;
  const roof = new THREE.Group();
  roof.name = `${spec.fileName}_Roof`;

  root.add(foundation, structure, details, roof);

  return {
    pieceId,
    root,
    layers: { foundation, structure, details, roof },
    animatedGates: [],
    animatedShoji: [],
  };
}

/**
 * Helper: Sculpted jagged white-quartz Menos Forest mega-trunk with fluted helical ribs,
 * arched buttress roots, hexagonal quartz druses, and optional fractal crystalline crown!
 */
function addMenosMegaTrunk(
  structure: THREE.Group,
  details: THREE.Group,
  palette: SoulSocietyMaterialPalette,
  opts: {
    x: number;
    z: number;
    baseY: number;
    height: number;
    baseR: number;
    topR: number;
    leanX?: number;
    leanZ?: number;
    withCrystals?: boolean;
    withCrown?: boolean;
    roofTarget?: THREE.Group;
    seed?: number;
    namePrefix?: string;
  },
): void {
  addAAAMenosMegaTrunk(structure, details, palette, opts);
}

/**
 * Helper: Weathered stepped white-stone masonry block cluster for Negal Ruins walls & arches.
 */
function addNegalStonePier(
  parent: THREE.Group,
  x: number,
  baseY: number,
  z: number,
  w: number,
  h: number,
  d: number,
  palette: SoulSocietyMaterialPalette,
  courses = 4,
): void {
  const courseH = h / courses;
  for (let i = 0; i < courses; i++) {
    const shrink = i === courses - 1 ? 0.92 : 1.0 - (i % 2) * 0.04;
    const block = makeInkedMesh(
      new THREE.BoxGeometry(w * shrink, courseH + 0.04, d * shrink),
      i % 2 === 0 ? palette.huecoAlabaster : palette.huecoAlabasterShade,
      palette,
      { subtleEdges: true },
    );
    block.position.set(x + (i % 2 === 0 ? 0.02 : -0.02), baseY + (i + 0.5) * courseH, z);
    parent.add(block);
  }
}

/**
 * 1. LAS NOCHES 5-TOWER GRAND DOME CITADEL (4x3 cells = 16m x 12m, H ~12.4m)
 * Iconic Las Noches anime silhouette: wide low-slung white alabaster central canopy dome
 * encircled by 5 thick tapered cylindrical/conical fortress towers, stark cubic flanking
 * blocks, and twin sweeping desert-sand ramps leading up to the fortress perimeter.
 */
function buildLasNochesFiveTowerDome(palette: SoulSocietyMaterialPalette): BuiltKitPiece {
  const piece = createEmptyHmLocationPiece('lasNochesFiveTowerDome');
  const { foundation, structure, details, roof } = piece.layers;

  // Wide white-sand desert foundation plateau
  const plateau = makeInkedMesh(
    new THREE.BoxGeometry(15.4, 0.36, 11.2),
    palette.huecoSand,
    palette,
    { name: 'LasNoches5T_Sand_Plateau' },
  );
  plateau.position.y = 0.18;
  foundation.add(plateau);

  // Raised brutalist alabaster fortress terrace platform
  const terrace = makeInkedMesh(
    new THREE.BoxGeometry(14.2, 0.52, 9.6),
    palette.huecoAlabasterShade,
    palette,
    { name: 'LasNoches5T_Fortress_Terrace' },
  );
  terrace.position.set(0, 0.62, -0.35);
  foundation.add(terrace);
  const deckY = 0.88;

  // Sweeping twin desert-sand dune ramps rising smoothly up to the fortress front
  for (const sx of [-2.4, 2.4]) {
    const ramp = makeInkedMesh(
      new THREE.BoxGeometry(3.6, 0.54, 2.2),
      palette.huecoAlabaster,
      palette,
      { subtleEdges: true },
    );
    ramp.position.set(sx, 0.52, 4.75);
    ramp.rotation.x = 0.22;
    foundation.add(ramp);
  }

  // Central monumental circular Las Noches dome drum
  const drumH = 4.35;
  const drum = makeInkedMesh(
    new THREE.CylinderGeometry(4.35, 4.72, drumH, 20),
    palette.huecoAlabaster,
    palette,
    { name: 'LasNoches5T_Central_Drum', edgeAngle: 28 },
  );
  drum.position.set(0, deckY + drumH * 0.5, -0.35);
  structure.add(drum);

  // Dark obsidian horizontal fortress belt & recessed colonnade arcade around the central drum
  const obsBelt = makeInkedMesh(
    new THREE.CylinderGeometry(4.62, 4.68, 0.55, 20),
    palette.huecoObsidian,
    palette,
    { subtleEdges: true },
  );
  obsBelt.position.set(0, deckY + 1.05, -0.35);
  details.add(obsBelt);

  const upperRing = makeInkedMesh(
    new THREE.CylinderGeometry(4.56, 4.46, 0.42, 20),
    palette.huecoAlabasterShade,
    palette,
    { subtleEdges: true },
  );
  upperRing.position.set(0, deckY + drumH - 0.1, -0.35);
  structure.add(upperRing);

  // Glowing cyan Reishi slit bays around the front facade of the dome drum
  for (let i = -3; i <= 3; i++) {
    const ang = i * 0.26;
    const slit = makeInkedMesh(
      new THREE.BoxGeometry(0.28, 1.95, 0.22),
      palette.huecoObsidian,
      palette,
      { noEdges: true },
    );
    slit.position.set(Math.sin(ang) * 4.5, deckY + 2.6, -0.35 + Math.cos(ang) * 4.5);
    slit.rotation.y = ang;
    details.add(slit);

    const glow = makeInkedMesh(
      new THREE.BoxGeometry(0.12, 1.65, 0.26),
      palette.huecoReishiCyan,
      palette,
      { noEdges: true },
    );
    glow.position.set(Math.sin(ang) * 4.52, deckY + 2.6, -0.35 + Math.cos(ang) * 4.52);
    glow.rotation.y = ang;
    details.add(glow);
  }

  // Sweeping wide low-slung white Las Noches Grand Canopy Dome crowning the central drum
  const domeGeo = new THREE.SphereGeometry(4.45, 24, 12, 0, Math.PI * 2, 0, Math.PI * 0.5);
  const domeMesh = makeInkedMesh(domeGeo, palette.huecoAlabaster, palette, {
    name: 'LasNoches5T_Grand_Dome',
    edgeAngle: 34,
  });
  domeMesh.scale.set(1, 0.58, 1);
  domeMesh.position.set(0, deckY + drumH - 0.14, -0.35);
  roof.add(domeMesh);

  // Crown cupola ring & glowing turquoise/violet spiritual apex beacon on the dome summit
  const apexRing = makeInkedMesh(
    new THREE.CylinderGeometry(1.18, 1.48, 0.42, 12),
    palette.huecoDomeViolet,
    palette,
    { subtleEdges: true },
  );
  apexRing.position.set(0, deckY + drumH + 2.38, -0.35);
  roof.add(apexRing);

  const apexSpire = makeInkedMesh(
    new THREE.ConeGeometry(0.45, 1.55, 8),
    palette.huecoReishiCyan,
    palette,
    { name: 'LasNoches5T_Dome_Apex', subtleEdges: true },
  );
  apexSpire.position.set(0, deckY + drumH + 3.22, -0.35);
  roof.add(apexSpire);

  // Flanking stark white cubic monolithic outer halls linking the 5 perimeter towers
  const cubicBlocks: Array<[number, number, number, number, number]> = [
    [-4.3, 1.8, 3.2, 3.4, 2.8],
    [4.3, 1.8, 3.2, 3.4, 2.8],
    [-3.9, -2.9, 3.1, 3.8, 2.8],
    [3.9, -2.9, 3.1, 3.8, 2.8],
  ];
  cubicBlocks.forEach(([bx, bz, bw, bh, bd], idx) => {
    const block = makeInkedMesh(
      new THREE.BoxGeometry(bw, bh, bd),
      idx % 2 === 0 ? palette.huecoAlabaster : palette.huecoAlabasterShade,
      palette,
      { name: `LasNoches5T_Cube_Hall_${idx + 1}` },
    );
    block.position.set(bx, deckY + bh * 0.5, bz);
    structure.add(block);
  });

  // 5 Iconic Tapered Cylindrical/Conical Las Noches Fortress Towers ringing the dome!
  const towerSpecs: Array<[number, number, number, number, number]> = [
    [-5.95, 2.55, 8.6, 1.48, 1.02], // SW Tower
    [5.95, 2.55, 8.6, 1.48, 1.02], // SE Tower
    [-5.45, -3.15, 9.8, 1.56, 1.08], // NW Tower
    [5.45, -3.15, 9.8, 1.56, 1.08], // NE Tower
    [0, -4.15, 11.1, 1.68, 1.14], // Towering North Sovereign Spire
  ];
  towerSpecs.forEach(([tx, tz, th, rBot, rTop], idx) => {
    const tower = makeInkedMesh(
      new THREE.CylinderGeometry(rTop, rBot, th, 14),
      palette.huecoAlabaster,
      palette,
      { name: `LasNoches5T_Tower_${idx + 1}`, edgeAngle: 28 },
    );
    tower.position.set(tx, deckY + th * 0.5, tz);
    structure.add(tower);

    // Dark obsidian recessed slit band near the crown of each tower
    const slitBand = makeInkedMesh(
      new THREE.CylinderGeometry(rTop * 1.06, rTop * 1.08, 0.52, 14),
      palette.huecoObsidian,
      palette,
      { subtleEdges: true },
    );
    slitBand.position.set(tx, deckY + th - 1.05, tz);
    details.add(slitBand);

    // Flat battle-platform parapet cap crowning each cylindrical tower
    const crownCap = makeInkedMesh(
      new THREE.CylinderGeometry(rTop * 1.16, rTop * 1.04, 0.42, 14),
      palette.huecoAlabasterShade,
      palette,
      { name: `LasNoches5T_TowerCap_${idx + 1}` },
    );
    crownCap.position.set(tx, deckY + th + 0.14, tz);
    roof.add(crownCap);

    // Central obsidian-and-cyan antenna needle on the 3 rear towers
    if (idx >= 2) {
      const finial = makeInkedMesh(
        new THREE.ConeGeometry(0.24, 1.05, 6),
        palette.huecoDomeViolet,
        palette,
        { subtleEdges: true },
      );
      finial.position.set(tx, deckY + th + 0.82, tz);
      roof.add(finial);
    }
  });

  // Grand pointed-arch front portal jutting cleanly from the south face of the central drum
  const frontPortal = makeInkedMesh(
    new THREE.BoxGeometry(3.2, 3.65, 1.45),
    palette.huecoAlabaster,
    palette,
    { name: 'LasNoches5T_South_Portal' },
  );
  frontPortal.position.set(0, deckY + 1.82, 3.9);
  structure.add(frontPortal);

  const portalRecess = makeInkedMesh(
    new THREE.BoxGeometry(1.85, 2.75, 0.3),
    palette.huecoObsidian,
    palette,
    { subtleEdges: true },
  );
  portalRecess.position.set(0, deckY + 1.38, 4.55);
  details.add(portalRecess);

  return piece;
}

/**
 * 2. BARAGGAN'S OLD PALACE THRONE COURT (3x2 cells = 12m x 8m, H ~8.4m)
 * Ancient pre-Aizen open-air Hueco Mundo royal court of King Baraggan Louisenbairn:
 * stepped alabaster throne dais, obsidian & bone skull-crown canopy, crimson velvet seat,
 * twin monumental obsidian battle-axe standards, and semicircular weathered columns.
 */
function buildBarraganRuinedThrone(palette: SoulSocietyMaterialPalette): BuiltKitPiece {
  const piece = createEmptyHmLocationPiece('barraganRuinedThrone');
  const { foundation, structure, details, roof } = piece.layers;

  // Weathered desert court slab
  const baseFloor = makeInkedMesh(
    new THREE.BoxGeometry(11.4, 0.34, 7.4),
    palette.huecoSand,
    palette,
    { name: 'BarraganCourt_Base' },
  );
  baseFloor.position.y = 0.17;
  foundation.add(baseFloor);

  // Circular inlaid royal court paving & stepped throne dais
  const courtDisc = makeInkedMesh(
    new THREE.CylinderGeometry(4.4, 4.7, 0.24, 12),
    palette.huecoAlabasterShade,
    palette,
    { name: 'BarraganCourt_Ring' },
  );
  courtDisc.position.set(0, 0.44, 0.2);
  foundation.add(courtDisc);

  // 3-tier stepped royal dais at rear center
  for (let i = 0; i < 3; i++) {
    const tierW = 5.4 - i * 0.72;
    const tierD = 3.6 - i * 0.48;
    const tier = makeInkedMesh(
      new THREE.BoxGeometry(tierW, 0.34, tierD),
      i === 2 ? palette.huecoObsidian : palette.huecoAlabaster,
      palette,
      { subtleEdges: true },
    );
    tier.position.set(0, 0.68 + i * 0.34, -1.05 - i * 0.12);
    foundation.add(tier);
  }
  const daisTopY = 1.52;

  // Baraggan's Obsidian & Bone Sovereign Throne
  const throneSeat = makeInkedMesh(
    new THREE.BoxGeometry(1.75, 0.72, 1.35),
    palette.huecoObsidian,
    palette,
    { name: 'Barragan_Throne_Base' },
  );
  throneSeat.position.set(0, daisTopY + 0.36, -1.42);
  structure.add(throneSeat);

  const throneCushion = makeInkedMesh(
    new THREE.BoxGeometry(1.32, 0.18, 1.05),
    palette.huecoCeroCrimson,
    palette,
    { noEdges: true },
  );
  throneCushion.position.set(0, daisTopY + 0.78, -1.36);
  details.add(throneCushion);

  const throneBack = makeInkedMesh(
    new THREE.BoxGeometry(1.85, 3.25, 0.38),
    palette.huecoObsidian,
    palette,
    { name: 'Barragan_Throne_Backrest' },
  );
  throneBack.position.set(0, daisTopY + 1.98, -1.96);
  structure.add(throneBack);

  // Gilded bone-crown crest spikes crowning Baraggan's throne
  for (let i = -2; i <= 2; i++) {
    const spikeH = i === 0 ? 1.15 : Math.abs(i) === 1 ? 0.88 : 0.62;
    const spike = makeInkedMesh(
      new THREE.ConeGeometry(0.16, spikeH, 4),
      i === 0 ? palette.metalGold : palette.huecoAlabaster,
      palette,
      { subtleEdges: true },
    );
    spike.position.set(i * 0.36, daisTopY + 3.6 + spikeH * 0.44, -1.96);
    roof.add(spike);
  }

  for (const sx of [-0.82, 0.82]) {
    const arm = makeInkedMesh(
      new THREE.BoxGeometry(0.26, 0.92, 1.38),
      palette.huecoAlabaster,
      palette,
      { subtleEdges: true },
    );
    arm.position.set(sx, daisTopY + 0.72, -1.4);
    structure.add(arm);
  }

  // Twin Towering Obsidian Battle-Axe Standards (Gran Caída motifs) flanking the royal dais
  for (const sx of [-2.45, 2.45]) {
    const ped = makeInkedMesh(
      new THREE.BoxGeometry(0.85, 1.25, 0.85),
      palette.huecoObsidian,
      palette,
    );
    ped.position.set(sx, 0.56 + 0.625, -1.55);
    structure.add(ped);

    const shaft = makeInkedMesh(
      new THREE.CylinderGeometry(0.11, 0.14, 5.2, 6),
      palette.huecoObsidian,
      palette,
      { subtleEdges: true },
    );
    shaft.position.set(sx, 1.8 + 2.6, -1.55);
    structure.add(shaft);

    const axeBlade = makeInkedMesh(
      new THREE.BoxGeometry(1.15, 1.55, 0.14),
      palette.huecoDomeViolet,
      palette,
      { name: 'Barragan_Axe_Standard' },
    );
    axeBlade.position.set(sx - Math.sign(sx) * 0.32, 6.25, -1.55);
    roof.add(axeBlade);

    const goldRing = makeInkedMesh(
      new THREE.CylinderGeometry(0.24, 0.24, 0.28, 6),
      palette.metalGold,
      palette,
      { noEdges: true },
    );
    goldRing.position.set(sx, 7.15, -1.55);
    roof.add(goldRing);
  }

  // Semicircle of 6 ancient weathered Hueco Mundo palace columns (mixed intact & battle-broken)
  const colSpecs: Array<[number, number, number, boolean]> = [
    [-4.65, -2.1, 6.2, true],
    [-4.85, 0.95, 5.8, true],
    [-3.75, 2.65, 3.1, false],
    [4.65, -2.1, 6.2, true],
    [4.85, 0.95, 4.2, false],
    [3.75, 2.65, 2.4, false],
  ];
  for (const [cx, cz, ch, hasCap] of colSpecs) {
    const col = makeInkedMesh(
      new THREE.CylinderGeometry(0.42, 0.52, ch, 8),
      palette.huecoAlabaster,
      palette,
      { edgeAngle: 24 },
    );
    col.position.set(cx, 0.34 + ch * 0.5, cz);
    structure.add(col);

    if (hasCap) {
      const cap = makeInkedMesh(
        new THREE.BoxGeometry(1.18, 0.42, 1.18),
        palette.huecoObsidian,
        palette,
      );
      cap.position.set(cx, 0.34 + ch + 0.18, cz);
      structure.add(cap);
    }
  }

  // Fractured royal architrave spanning the two intact West colonnade pillars
  const lintel = makeInkedMesh(
    new THREE.BoxGeometry(0.92, 0.56, 4.1),
    palette.huecoAlabasterShade,
    palette,
    { name: 'Barragan_Broken_Architrave' },
  );
  lintel.position.set(-4.75, 6.82, -0.58);
  roof.add(lintel);

  // Twin crimson & violet Reishi royal braziers flanking the front court
  for (const bx of [-2.4, 2.4]) {
    const bowl = makeInkedMesh(
      new THREE.CylinderGeometry(0.44, 0.3, 1.15, 6),
      palette.huecoObsidian,
      palette,
    );
    bowl.position.set(bx, 0.56 + 0.575, 1.85);
    details.add(bowl);

    const flame = makeInkedMesh(
      new THREE.OctahedronGeometry(0.36, 0),
      palette.huecoCeroCrimson,
      palette,
      { subtleEdges: true },
    );
    flame.scale.set(0.85, 1.4, 0.85);
    flame.position.set(bx, 2.0, 1.85);
    details.add(flame);
  }

  return piece;
}

/**
 * 3. MENOS FOREST SKYLIGHT CANOPY (3x2 cells = 12m x 8m, H ~14.2m)
 * Iconic subterranean Forest of Menos biome module: 4 colossal floor-to-ceiling faceted
 * white-quartz mega-trunks supporting an overhanging desert-crust cavern ceiling pierced
 * by glowing blue-cyan skylight apertures and downward volumetric light-shaft beams.
 */
function buildMenosCanopyGrove(palette: SoulSocietyMaterialPalette): BuiltKitPiece {
  const piece = createEmptyHmLocationPiece('menosCanopyGrove');
  const { foundation, structure, details, roof } = piece.layers;

  // Dark obsidian subterranean forest floor crust with pale quartz sand drifts
  const cavernFloor = makeInkedMesh(
    new THREE.BoxGeometry(11.4, 0.34, 7.4),
    palette.huecoObsidian,
    palette,
    { name: 'MenosForest_Cavern_Floor' },
  );
  cavernFloor.position.y = 0.17;
  foundation.add(cavernFloor);

  // Sculpted organic wind-rippled white sand drift mounds across the cavern floor
  const floorMounds: Array<[number, number, number]> = [
    [-3.6, -1.6, 2.05],
    [3.8, -1.4, 1.98],
    [-3.1, 1.8, 1.88],
    [3.4, 1.9, 1.95],
    [0, 0.1, 2.1],
  ];
  floorMounds.forEach(([mx, mz, mr], idx) => {
    const mound = makeInkedMesh(
      createSculptedSandMoundGeometry(mr, 0.44, 12, 4),
      palette.huecoSand,
      palette,
      { name: `MenosCanopy_SandMound_${idx + 1}`, subtleEdges: true },
    );
    mound.position.set(mx, 0.28, mz);
    foundation.add(mound);
  });

  // Petrified desert quartz-thorn shrubs tucked around the cavern floor roots
  addHuecoPetrifiedShrub(details, palette, {
    x: -1.85,
    y: 0.34,
    z: 2.35,
    scale: 1.05,
    seed: 709,
    name: 'MenosCanopy_Shrub_SW',
  });
  addHuecoPetrifiedShrub(details, palette, {
    x: 1.95,
    y: 0.34,
    z: -2.2,
    scale: 0.95,
    seed: 733,
    name: 'MenosCanopy_Shrub_NE',
  });

  // 4 Colossal floor-to-ceiling helically fluted bone-white Menos Forest mega-trunks
  addMenosMegaTrunk(structure, details, palette, {
    x: -4.15,
    z: -1.85,
    baseY: 0.34,
    height: 12.2,
    baseR: 1.18,
    topR: 0.74,
    leanX: -0.05,
    leanZ: 0.04,
    withCrystals: true,
    namePrefix: 'MenosCanopy_Trunk_NW',
  });
  addMenosMegaTrunk(structure, details, palette, {
    x: 4.15,
    z: -1.65,
    baseY: 0.34,
    height: 12.3,
    baseR: 1.15,
    topR: 0.72,
    leanX: 0.04,
    leanZ: 0.03,
    withCrystals: true,
    namePrefix: 'MenosCanopy_Trunk_NE',
  });
  addMenosMegaTrunk(structure, details, palette, {
    x: -3.55,
    z: 1.95,
    baseY: 0.34,
    height: 12.1,
    baseR: 1.06,
    topR: 0.68,
    leanX: -0.04,
    leanZ: -0.04,
    withCrystals: true,
    namePrefix: 'MenosCanopy_Trunk_SW',
  });
  addMenosMegaTrunk(structure, details, palette, {
    x: 3.65,
    z: 2.05,
    baseY: 0.34,
    height: 12.2,
    baseR: 1.1,
    topR: 0.7,
    leanX: 0.05,
    leanZ: -0.03,
    withCrystals: true,
    namePrefix: 'MenosCanopy_Trunk_SE',
  });

  // Sweeping sculpted fluted quartz ceiling boughs arching out of each mega-trunk into the cavern roof
  const ceilingBoughs: Array<[number, number, number, number]> = [
    [-4.15, -1.85, 1, 1],
    [4.15, -1.65, -1, 1],
    [-3.55, 1.95, 1, -1],
    [3.65, 2.05, -1, -1],
  ];
  ceilingBoughs.forEach(([tx, tz, dirX, dirZ], idx) => {
    const boughPts = [
      new THREE.Vector3(tx, 9.25, tz),
      new THREE.Vector3(tx + dirX * 1.18, 10.72, tz + dirZ * 0.68),
      new THREE.Vector3(tx + dirX * 2.15, 12.18, tz + dirZ * 1.28),
    ];
    const bough = makeInkedMesh(
      createSculptedQuartzBranchGeometry(boughPts, 0.52, 0.28, {
        tubularSegments: 8,
        radialSegments: 7,
        fluteCount: 5,
        fluteAmp: 0.16,
      }),
      palette.huecoAlabaster,
      palette,
      { name: `MenosCanopy_CeilingBough_${idx + 1}`, subtleEdges: true },
    );
    structure.add(bough);
  });

  // Sculpted organic jagged subterranean cavern roof strata resting atop all 4 mega-trunks
  const canopyBaseY = 11.95;
  const strataSpecs: Array<[number, number, number, number, number, number]> = [
    [0, 0.08, 5.65, 5.1, 1.05, 0.25],
    [-2.65, -0.45, 3.35, 2.9, 1.12, 0.55],
    [2.7, -0.32, 3.4, 2.95, 1.1, -0.35],
    [-2.25, 1.05, 2.85, 2.45, 0.96, 0.9],
    [2.3, 1.1, 2.9, 2.5, 0.98, -0.75],
  ];
  strataSpecs.forEach(([sx, sz, rTop, rBot, sh, rotY], idx) => {
    const slab = makeInkedMesh(
      new THREE.CylinderGeometry(rTop, rBot, sh, 7),
      palette.huecoObsidian,
      palette,
      { name: idx === 0 ? 'MenosForest_Cavern_Ceiling' : `MenosForest_Strata_${idx}`, edgeAngle: 26 },
    );
    slab.scale.set(1.0, 1.0, 0.62);
    slab.position.set(sx, canopyBaseY + 0.52 + (idx % 2) * 0.08, sz);
    slab.rotation.y = rotY;
    roof.add(slab);
  });

  // Hanging jagged dark-quartz stalactites along the cavern ceiling rim
  for (const [rx, rz, rh] of [
    [-4.8, 0.2, 2.1],
    [4.9, 0.3, 2.2],
    [-1.4, -2.5, 1.85],
    [1.6, -2.4, 1.95],
    [-1.2, 2.6, 1.75],
    [1.3, 2.65, 1.8],
    [0, -2.7, 2.25],
  ]) {
    const stalactite = makeInkedMesh(
      new THREE.ConeGeometry(0.46, rh, 5),
      palette.huecoAlabasterShade,
      palette,
      { subtleEdges: true },
    );
    stalactite.rotation.x = Math.PI;
    stalactite.position.set(rx, canopyBaseY + 0.22 - rh * 0.44, rz);
    roof.add(stalactite);
  }

  // Organic pale Hueco Mundo surface sand-crust mounds capping the subterranean ceiling
  for (const [ux, uz, ur] of [
    [0, 0.05, 5.2],
    [-2.8, -0.3, 3.2],
    [2.9, 0.2, 3.1],
  ]) {
    const crust = makeInkedMesh(
      new THREE.CylinderGeometry(ur * 0.86, ur, 0.56, 7),
      palette.huecoAlabasterShade,
      palette,
      { name: ux === 0 ? 'MenosForest_Surface_Crust' : undefined, subtleEdges: true },
    );
    crust.scale.set(1.0, 1.0, 0.64);
    crust.position.set(ux, canopyBaseY + 1.24, uz);
    roof.add(crust);
  }

  // Prismatic surface quartz trunk crowns piercing above the Hueco Mundo desert floor crust
  const surfaceCrowns: Array<[number, number, number]> = [
    [-3.7, -1.5, 1.15],
    [3.8, -1.4, 1.28],
    [-3.2, 1.7, 1.05],
    [3.3, 1.8, 1.12],
  ];
  surfaceCrowns.forEach(([cx, cz, sc], idx) => {
    addPrismaticQuartzDruse(roof, palette, {
      x: cx,
      y: canopyBaseY + 1.44,
      z: cz,
      scale: sc,
      spires: 5,
      cyanRatio: 0.25,
      seed: 751 + idx * 37,
      name: `MenosCanopy_SurfaceDruse_${idx + 1}`,
    });
  });

  // 3 Glowing Blue-Cyan Surface Skylight Apertures & Dramatic Volumetric Downward Light-Shaft Cones!
  const beamSpecs: Array<[number, number, number, number]> = [
    [0, 0.0, 0.42, 0.08],
    [-1.55, -0.45, 0.3, -0.11],
    [1.6, 0.4, 0.32, 0.1],
  ];
  beamSpecs.forEach(([bx, bz, rad, tiltZ], idx) => {
    const skylight = makeInkedMesh(
      new THREE.CylinderGeometry(rad * 1.65, rad * 1.35, 0.48, 10),
      palette.huecoReishiCyan,
      palette,
      { name: `MenosForest_Skylight_${idx + 1}`, noEdges: true },
    );
    skylight.position.set(bx, canopyBaseY + 0.16, bz);
    roof.add(skylight);

    const beam = makeInkedMesh(
      new THREE.CylinderGeometry(rad * 0.46, rad * 1.38, 11.8, 8),
      palette.huecoReishiCyan,
      palette,
      { name: `MenosForest_LightShaft_${idx + 1}`, noEdges: true, castShadow: false },
    );
    beam.position.set(bx + tiltZ * 4.5, 6.18, bz);
    beam.rotation.z = tiltZ;
    details.add(beam);

    const pool = makeInkedMesh(
      new THREE.CylinderGeometry(rad * 1.7, rad * 2.0, 0.12, 10),
      palette.huecoReishiCyan,
      palette,
      { noEdges: true },
    );
    pool.position.set(bx + tiltZ * 9.0, 0.42, bz);
    details.add(pool);
  });

  return piece;
}

/**
 * 4. ADJUCHAS CAVERN CLIFF & ROOTS (2x2 cells = 8m x 8m, H ~10.4m)
 * Subterranean Forest of Menos rocky cliff ledge & Adjuchas ambush cave tangled with
 * arching bone-white quartz roots, turquoise crystal clusters, and Hollow mask trophies.
 */
function buildMenosAdjuchasLair(palette: SoulSocietyMaterialPalette): BuiltKitPiece {
  const piece = createEmptyHmLocationPiece('menosAdjuchasLair');
  const { foundation, structure, details, roof } = piece.layers;

  const base = makeInkedMesh(
    new THREE.BoxGeometry(7.4, 0.34, 7.4),
    palette.huecoObsidian,
    palette,
    { name: 'AdjuchasLair_Floor' },
  );
  base.position.y = 0.17;
  foundation.add(base);

  // Curved stepped jagged quartz cliff outcrop forming a shadowed cavern overhang (-Z)
  const cliffLower = makeInkedMesh(
    new THREE.BoxGeometry(6.6, 2.35, 3.3),
    palette.huecoAlabasterShade,
    palette,
    { name: 'AdjuchasLair_Cliff_Lower' },
  );
  cliffLower.position.set(0, 0.34 + 1.175, -1.65);
  structure.add(cliffLower);

  // Side cliff walls enclosing the dark Adjuchas cave recess
  for (const sx of [-2.45, 2.45]) {
    const cheek = makeInkedMesh(
      new THREE.BoxGeometry(1.75, 3.2, 2.85),
      palette.huecoAlabaster,
      palette,
      { subtleEdges: true },
    );
    cheek.position.set(sx, 0.34 + 1.6, 0.55);
    structure.add(cheek);
  }

  // Overhanging upper cliff ledge (ambush perch) bridging across the side cliff cheeks
  const overhangLedge = makeInkedMesh(
    new THREE.BoxGeometry(6.8, 1.25, 4.65),
    palette.huecoAlabaster,
    palette,
    { name: 'AdjuchasLair_Overhang_Ledge' },
  );
  overhangLedge.position.set(0, 3.85, -0.75);
  structure.add(overhangLedge);

  // Two towering fluted quartz Menos trunks with fractal crystalline crowns rising from the cliff ledge
  addMenosMegaTrunk(structure, details, palette, {
    x: -2.05,
    z: -1.35,
    baseY: 4.3,
    height: 5.8,
    baseR: 0.72,
    topR: 0.34,
    leanX: -0.05,
    withCrystals: false,
    withCrown: true,
    roofTarget: roof,
    seed: 809,
    namePrefix: 'AdjuchasLair_Trunk_Left',
  });
  addMenosMegaTrunk(structure, details, palette, {
    x: 1.95,
    z: -1.15,
    baseY: 4.3,
    height: 5.2,
    baseR: 0.68,
    topR: 0.32,
    leanX: 0.06,
    withCrystals: false,
    withCrown: true,
    roofTarget: roof,
    seed: 827,
    namePrefix: 'AdjuchasLair_Trunk_Right',
  });

  // Petrified quartz-thorn shrubs clinging to the cavern entrance & cliff ambush ledge
  addHuecoPetrifiedShrub(details, palette, {
    x: -2.55,
    y: 0.34,
    z: 2.38,
    scale: 0.92,
    seed: 851,
    name: 'AdjuchasLair_Shrub_Front',
  });
  addHuecoPetrifiedShrub(details, palette, {
    x: 0.15,
    y: 4.44,
    z: -0.42,
    scale: 0.85,
    seed: 863,
    name: 'AdjuchasLair_Shrub_Ledge',
  });

  // Prismatic hexagonal cyan crystal druses inside the cave mouth
  const caveDruses: Array<[number, number, number]> = [
    [-1.15, 1.35, 1.05],
    [1.25, 1.25, 0.96],
    [0.1, 2.15, 0.72],
  ];
  caveDruses.forEach(([cx, cz, sc], idx) => {
    addPrismaticQuartzDruse(details, palette, {
      x: cx,
      y: 0.32,
      z: cz,
      scale: sc,
      spires: 5,
      cyanRatio: 0.68,
      seed: 877 + idx * 23,
      name: `AdjuchasLair_CaveDruse_${idx + 1}`,
    });
  });

  // Carved Hollow mask relic perched on an obsidian trophy stone inside the alcove
  const cairn = makeInkedMesh(
    new THREE.BoxGeometry(0.92, 0.78, 0.82),
    palette.huecoObsidian,
    palette,
  );
  cairn.position.set(0, 0.34 + 0.39, 0.65);
  details.add(cairn);

  const maskRelic = makeInkedMesh(
    new THREE.SphereGeometry(0.36, 8, 6),
    palette.huecoMask,
    palette,
    { name: 'Adjuchas_Hollow_Mask_Trophy' },
  );
  maskRelic.scale.set(0.88, 1.15, 0.72);
  maskRelic.position.set(0, 1.36, 0.72);
  details.add(maskRelic);

  // Prismatic quartz crystal ridge druses crowning the cliff overhang
  [-2.3, -0.75, 0.8, 2.3].forEach((rx, idx) => {
    addPrismaticQuartzDruse(roof, palette, {
      x: rx,
      y: 4.42,
      z: 0.95,
      scale: 0.78,
      spires: 4,
      cyanRatio: 0.32,
      seed: 907 + idx * 19,
      name: `AdjuchasLair_RimDruse_${idx + 1}`,
    });
  });

  return piece;
}

/**
 * 5. MENOS MEGA-TRUNK CLUSTER (2x2 cells = 8m x 8m, H ~12.6m)
 * Modular grove of 5 towering fluted bone-white subterranean Menos forest quartz trunks
 * with tangled buttress roots, fractal crystalline crowns, moonlit frost-fronds, and
 * prismatic turquoise crystal druses for sprawling Forest of Menos maps.
 */
function buildMenosQuartzSpireCluster(palette: SoulSocietyMaterialPalette): BuiltKitPiece {
  const piece = createEmptyHmLocationPiece('menosQuartzSpireCluster');
  const { foundation, structure, details, roof } = piece.layers;

  const base = makeInkedMesh(
    new THREE.CylinderGeometry(3.45, 3.85, 0.38, 10),
    palette.huecoObsidian,
    palette,
    { name: 'MenosCluster_Base' },
  );
  base.position.y = 0.19;
  foundation.add(base);

  const sandCap = makeInkedMesh(
    createSculptedSandMoundGeometry(3.38, 0.56, 14, 5),
    palette.huecoSand,
    palette,
    { name: 'MenosCluster_SandDrift', subtleEdges: true },
  );
  sandCap.position.y = 0.28;
  foundation.add(sandCap);

  const trunkSpecs: Array<[number, number, number, number, number, number, number]> = [
    [0, 0, 10.8, 0.98, 0.4, 0.03, -0.03],
    [-1.82, -1.18, 8.2, 0.74, 0.34, 0.08, -0.06],
    [1.86, -1.02, 9.1, 0.78, 0.36, -0.08, -0.06],
    [-1.52, 1.65, 6.8, 0.66, 0.3, 0.07, 0.07],
    [1.64, 1.48, 7.6, 0.7, 0.32, -0.08, 0.07],
  ];
  trunkSpecs.forEach(([tx, tz, th, rB, rT, lx, lz], idx) => {
    addMenosMegaTrunk(structure, details, palette, {
      x: tx,
      z: tz,
      baseY: 0.34,
      height: th,
      baseR: rB,
      topR: rT,
      leanX: lx,
      leanZ: lz,
      withCrystals: idx < 3,
      withCrown: true,
      roofTarget: roof,
      seed: 941 + idx * 47,
      namePrefix: `MenosCluster_Trunk_${idx + 1}`,
    });
  });

  // Petrified quartz-thorn shrubs nestled along the base of the Menos trunk cluster
  addHuecoPetrifiedShrub(details, palette, {
    x: -0.25,
    y: 0.42,
    z: 2.38,
    scale: 0.96,
    seed: 991,
    name: 'MenosCluster_Shrub_S',
  });
  addHuecoPetrifiedShrub(details, palette, {
    x: 0.35,
    y: 0.42,
    z: -2.28,
    scale: 0.88,
    seed: 1009,
    name: 'MenosCluster_Shrub_N',
  });

  return piece;
}

/**
 * 6. NEGAL RUINS — URAHARA'S TYBW BASE (3x2 cells = 12m x 8m, H ~8.6m)
 * Kisuke Urahara's temporary Quincy Blood War base of operations inside the weathered white-stone
 * Negal Ruins: stepped coursed ashlar ruin archway matching the manga panel, pitched olive/tan
 * expedition awning, Urahara's portable Reiatsu/Garganta tech console, supply crates, field
 * lanterns, and animated wooden supply gate.
 */
function buildNegalRuinsUraharaBase(palette: SoulSocietyMaterialPalette): BuiltKitPiece {
  const piece = createEmptyHmLocationPiece('negalRuinsUraharaBase');
  const { foundation, structure, details, roof } = piece.layers;

  // White sand & weathered stone ruins terrace
  const sandBase = makeInkedMesh(
    new THREE.BoxGeometry(11.6, 0.24, 7.6),
    palette.huecoSand,
    palette,
    { name: 'NegalBase_Sand_Pad' },
  );
  sandBase.position.y = 0.12;
  foundation.add(sandBase);

  const stoneCourt = makeInkedMesh(
    new THREE.BoxGeometry(10.8, 0.34, 6.8),
    palette.huecoAlabasterShade,
    palette,
    { name: 'NegalBase_Stone_Terrace' },
  );
  stoneCourt.position.set(0, 0.38, -0.15);
  foundation.add(stoneCourt);
  const floorY = 0.55;

  // Tiered stepped stone-block stairs descending along the front court (matching the Negal Ruins manga steps!)
  for (let i = 0; i < 3; i++) {
    const step = makeInkedMesh(
      new THREE.BoxGeometry(4.4 - i * 0.3, 0.18 * (i + 1), 0.42),
      i % 2 === 0 ? palette.huecoAlabaster : palette.huecoAlabasterShade,
      palette,
      { subtleEdges: true },
    );
    step.position.set(0, 0.12 + 0.09 * (i + 1), 3.62 - i * 0.32);
    foundation.add(step);
  }

  // Monumental Stepped White-Brick Negal Ruins Arched Sanctuary Wall (z = -1.75)
  // Left & Right coursed masonry piers flanking the vaulted ruin opening
  addNegalStonePier(structure, -3.55, floorY, -1.75, 2.75, 5.8, 1.55, palette, 5);
  addNegalStonePier(structure, 3.55, floorY, -1.75, 2.75, 5.2, 1.55, palette, 5);

  // Inner vaulted stone arch lintel & stepped voussoir blocks spanning x = [-2.3..+2.3]
  const archSpan = makeInkedMesh(
    new THREE.BoxGeometry(5.6, 1.35, 1.48),
    palette.huecoAlabaster,
    palette,
    { name: 'NegalBase_Arch_Lintel' },
  );
  archSpan.position.set(0, floorY + 4.85, -1.75);
  structure.add(archSpan);

  // Curved stepped ruin parapet crown above the arch
  for (const [px, ph] of [
    [-3.5, 1.35],
    [-1.7, 1.65],
    [0, 1.95],
    [1.7, 1.45],
    [3.4, 0.95],
  ]) {
    const merlon = makeInkedMesh(
      new THREE.BoxGeometry(1.55, ph, 1.32),
      palette.huecoAlabasterShade,
      palette,
      { subtleEdges: true },
    );
    merlon.position.set(px, floorY + 5.45 + ph * 0.5, -1.75);
    roof.add(merlon);
  }

  // Dark shadowed cavern interior backing behind the ruin arch
  const caveBack = makeInkedMesh(
    new THREE.BoxGeometry(4.65, 4.35, 0.45),
    palette.huecoObsidian,
    palette,
    { name: 'NegalBase_Cavern_Backing' },
  );
  caveBack.position.set(0, floorY + 2.175, -2.65);
  structure.add(caveBack);

  // Animated twin timber-braced field expedition doors set inside the Negal Ruins archway!
  for (const sign of [-1, 1] as const) {
    const pivot = new THREE.Group();
    pivot.name = sign < 0 ? 'NegalBase_Gate_Left_Pivot' : 'NegalBase_Gate_Right_Pivot';
    pivot.position.set(sign * 1.92, floorY, -1.08);

    const leafW = 1.85;
    const leafH = 3.65;
    const doorLeaf = makeInkedMesh(
      new THREE.BoxGeometry(leafW, leafH, 0.16),
      palette.woodWarm,
      palette,
      { name: 'NegalBase_Expedition_Gate' },
    );
    doorLeaf.position.set(-sign * (leafW * 0.5), leafH * 0.5, 0);
    pivot.add(doorLeaf);

    for (const sy of [0.75, 1.85, 2.95]) {
      const brace = makeInkedMesh(
        new THREE.BoxGeometry(leafW - 0.1, 0.14, 0.22),
        palette.woodDark,
        palette,
        { noEdges: true },
      );
      brace.position.set(-sign * (leafW * 0.5), sy, 0);
      pivot.add(brace);
    }

    details.add(pivot);
    piece.animatedGates.push({ pivot, sign, maxAngle: 1.05 });
  }

  // Flanking weathered stepped side walls enclosing Urahara's courtyard camp
  addNegalStonePier(structure, -4.85, floorY, 0.45, 1.1, 3.2, 3.2, palette, 3);
  addNegalStonePier(structure, 4.85, floorY, 0.45, 1.1, 2.6, 3.2, palette, 3);

  // URAHARA'S TYBW EXPEDITION AWNING & FIELD LAB (West courtyard wing, clear of swinging arch gates)
  for (const [px, pz] of [
    [-4.18, 2.72],
    [-2.05, 2.72],
    [-4.18, 0.82],
    [-2.05, 0.82],
  ]) {
    const pole = makeInkedMesh(
      new THREE.CylinderGeometry(0.08, 0.09, 2.95, 6),
      palette.woodDark,
      palette,
      { subtleEdges: true },
    );
    pole.position.set(px, floorY + 1.475, pz);
    structure.add(pole);
  }
  const awning = makeInkedMesh(
    new THREE.BoxGeometry(2.45, 0.14, 2.25),
    palette.rukongaiOlive,
    palette,
    { name: 'Urahara_Expedition_Canopy' },
  );
  awning.position.set(-3.12, floorY + 3.0, 1.77);
  awning.rotation.x = 0.1;
  roof.add(awning);

  // Urahara's Portable Reiatsu & Garganta Monitor Console Desk beneath the awning
  const desk = makeInkedMesh(
    new THREE.BoxGeometry(1.75, 0.92, 0.82),
    palette.woodDark,
    palette,
    { name: 'Urahara_Field_Desk' },
  );
  desk.position.set(-3.12, floorY + 0.46, 1.62);
  details.add(desk);

  const monitorBody = makeInkedMesh(
    new THREE.BoxGeometry(1.38, 0.86, 0.24),
    palette.metalIron,
    palette,
    { name: 'Urahara_Reiatsu_Monitor' },
  );
  monitorBody.position.set(-3.12, floorY + 1.33, 1.48);
  details.add(monitorBody);

  const monitorScreen = makeInkedMesh(
    new THREE.BoxGeometry(1.22, 0.7, 0.28),
    palette.labConsole,
    palette,
    { noEdges: true },
  );
  monitorScreen.position.set(-3.12, floorY + 1.33, 1.5);
  details.add(monitorScreen);

  // Glowing Cyan Portable Garganta Stabilizer Rig & Tripod (East courtyard wing, clear of gates)
  const rigBase = makeInkedMesh(
    new THREE.CylinderGeometry(0.66, 0.8, 0.42, 8),
    palette.metalIron,
    palette,
    { name: 'Urahara_Garganta_Rig' },
  );
  rigBase.position.set(3.05, floorY + 0.21, 1.42);
  details.add(rigBase);

  const rigMast = makeInkedMesh(
    new THREE.CylinderGeometry(0.14, 0.22, 1.85, 8),
    palette.metalIron,
    palette,
    { subtleEdges: true },
  );
  rigMast.position.set(3.05, floorY + 1.25, 1.42);
  details.add(rigMast);

  const rigCore = makeInkedMesh(
    new THREE.OctahedronGeometry(0.44, 0),
    palette.huecoReishiCyan,
    palette,
    { name: 'Urahara_Garganta_Core', subtleEdges: true },
  );
  rigCore.position.set(3.05, floorY + 2.38, 1.42);
  details.add(rigCore);

  const rigRing = makeInkedMesh(
    new THREE.TorusGeometry(0.66, 0.07, 6, 16),
    palette.metalGold,
    palette,
    { noEdges: true },
  );
  rigRing.position.set(3.05, floorY + 2.38, 1.42);
  details.add(rigRing);

  // Stacked Supply Crates & Glowing Field Lanterns
  const crateSpecs: Array<[number, number, number, number, number]> = [
    [3.88, floorY + 0.42, 2.48, 0.86, 0.84],
    [3.82, floorY + 1.18, 2.48, 0.66, 0.68],
    [2.85, floorY + 0.36, 2.62, 0.76, 0.72],
    [-3.75, floorY + 0.38, 2.52, 0.76, 0.76],
  ];
  for (const [cx, cy, cz, cw, ch] of crateSpecs) {
    const crate = makeInkedMesh(
      new THREE.BoxGeometry(cw, ch, cw * 0.9),
      palette.woodWarm,
      palette,
      { subtleEdges: true },
    );
    crate.position.set(cx, cy, cz);
    details.add(crate);
  }

  for (const [lx, lz] of [
    [-1.45, 2.45],
    [1.65, 2.45],
  ]) {
    const post = makeInkedMesh(new THREE.BoxGeometry(0.24, 0.85, 0.24), palette.stoneDark, palette);
    post.position.set(lx, floorY + 0.425, lz);
    details.add(post);

    const lamp = makeInkedMesh(
      new THREE.BoxGeometry(0.32, 0.44, 0.32),
      palette.lanternGlow,
      palette,
      { subtleEdges: true },
    );
    lamp.position.set(lx, floorY + 1.04, lz);
    details.add(lamp);
  }

  return piece;
}

/**
 * 7. NEGAL RUINS MASONRY ARCHWAY (2x2 cells = 8m x 8m, H ~7.8m)
 * Weathered coursed white-brick & alabaster Negal Ruins monument arch matching the TYBW manga:
 * stepped stone entry risers, staggered ashlar piers, stepped arch voussoir span, fractured
 * parapet crenellations, and drifting white desert sand.
 */
function buildNegalRuinsArchway(palette: SoulSocietyMaterialPalette): BuiltKitPiece {
  const piece = createEmptyHmLocationPiece('negalRuinsArchway');
  const { foundation, structure, details, roof } = piece.layers;

  const basePad = makeInkedMesh(
    new THREE.BoxGeometry(7.4, 0.28, 7.4),
    palette.huecoSand,
    palette,
    { name: 'NegalArch_Sand_Base' },
  );
  basePad.position.y = 0.14;
  foundation.add(basePad);

  // Stepped ashlar stone passage plinth
  const plinth = makeInkedMesh(
    new THREE.BoxGeometry(6.8, 0.34, 5.2),
    palette.huecoAlabasterShade,
    palette,
    { name: 'NegalArch_Stone_Plinth' },
  );
  plinth.position.y = 0.42;
  foundation.add(plinth);
  const deckY = 0.59;

  // Front & back 2-step stone stairs ascending to the arch passage
  for (const dir of [-1, 1]) {
    const step = makeInkedMesh(
      new THREE.BoxGeometry(3.4, 0.24, 0.65),
      palette.huecoAlabaster,
      palette,
      { subtleEdges: true },
    );
    step.position.set(0, 0.36, dir * 2.85);
    foundation.add(step);
  }

  // Twin monumental weathered white-stone piers
  addNegalStonePier(structure, -2.45, deckY, 0, 1.95, 5.1, 1.95, palette, 5);
  addNegalStonePier(structure, 2.45, deckY, 0, 1.95, 5.1, 1.95, palette, 5);

  // Stepped corbeled arch haunches & heavy sandstone crown lintel
  for (const sx of [-1.45, 1.45]) {
    const haunch = makeInkedMesh(
      new THREE.BoxGeometry(0.92, 0.88, 1.82),
      palette.huecoAlabasterShade,
      palette,
      { subtleEdges: true },
    );
    haunch.position.set(sx, deckY + 4.45, 0);
    structure.add(haunch);
  }

  const crownBeam = makeInkedMesh(
    new THREE.BoxGeometry(6.6, 1.15, 1.88),
    palette.huecoAlabaster,
    palette,
    { name: 'NegalArch_Crown_Beam' },
  );
  crownBeam.position.set(0, deckY + 5.42, 0);
  roof.add(crownBeam);

  // Fractured asymmetric ruined parapet blocks crowning the arch
  for (const [bx, bh] of [
    [-2.4, 1.15],
    [-0.95, 1.45],
    [0.65, 1.25],
    [2.15, 0.72],
  ]) {
    const block = makeInkedMesh(
      new THREE.BoxGeometry(1.28, bh, 1.55),
      palette.huecoAlabasterShade,
      palette,
      { subtleEdges: true },
    );
    block.position.set(bx, deckY + 5.95 + bh * 0.5, 0);
    roof.add(block);
  }

  // Tumbled ashlar rubble blocks & sand-drifted ruin flanks
  for (const [rx, rz, rw, rh] of [
    [-2.85, 1.75, 0.95, 0.62],
    [2.65, -1.65, 1.05, 0.75],
    [2.95, 1.45, 0.72, 0.48],
  ]) {
    const rubble = makeInkedMesh(
      new THREE.BoxGeometry(rw, rh, rw * 0.82),
      palette.huecoAlabaster,
      palette,
      { subtleEdges: true },
    );
    rubble.position.set(rx, deckY + rh * 0.5, rz);
    rubble.rotation.y = rx * 0.4;
    details.add(rubble);
  }

  return piece;
}

/**
 * 8. NEGAL RUINS BROKEN SANCTUARY (3x2 cells = 12m x 8m, H ~7.2m)
 * Half-collapsed ancient Hueco Mundo tiered stone sanctuary court with stepped sandstone
 * amphitheater risers, broken colonnade pillars, tumbled masonry, and expedition signal beacon.
 */
function buildNegalRuinsAmphitheater(palette: SoulSocietyMaterialPalette): BuiltKitPiece {
  const piece = createEmptyHmLocationPiece('negalRuinsAmphitheater');
  const { foundation, structure, details, roof } = piece.layers;

  const base = makeInkedMesh(
    new THREE.BoxGeometry(11.4, 0.3, 7.4),
    palette.huecoSand,
    palette,
    { name: 'NegalCourt_Base' },
  );
  base.position.y = 0.15;
  foundation.add(base);

  const paving = makeInkedMesh(
    new THREE.BoxGeometry(10.6, 0.24, 6.6),
    palette.huecoAlabasterShade,
    palette,
    { name: 'NegalCourt_Paving' },
  );
  paving.position.y = 0.4;
  foundation.add(paving);
  const floorY = 0.52;

  // 3 stepped stone amphitheater seating tiers wrapping the North rear edge
  for (let i = 0; i < 3; i++) {
    const tier = makeInkedMesh(
      new THREE.BoxGeometry(9.6 - i * 0.4, 0.42 * (i + 1), 1.05),
      i % 2 === 0 ? palette.huecoAlabaster : palette.huecoAlabasterShade,
      palette,
      { subtleEdges: true },
    );
    tier.position.set(0, floorY + 0.21 * (i + 1), -0.95 - i * 0.85);
    foundation.add(tier);
  }

  // Rear half-collapsed coursed masonry ruin curtain walls
  addNegalStonePier(structure, -4.45, floorY, -2.55, 2.2, 4.8, 1.05, palette, 4);
  addNegalStonePier(structure, 4.45, floorY, -2.55, 2.2, 3.8, 1.05, palette, 4);
  addNegalStonePier(structure, -4.95, floorY, 0.45, 1.05, 3.4, 4.2, palette, 3);
  addNegalStonePier(structure, 4.95, floorY, 0.65, 1.05, 2.4, 3.6, palette, 3);

  // 5 weathered ruin colonnade columns along the rear crest & flanks (varied heights)
  const colSpecs: Array<[number, number, number, boolean]> = [
    [-2.55, -2.45, 5.4, true],
    [-0.85, -2.45, 5.4, true],
    [0.95, -2.45, 3.8, false],
    [2.65, -2.45, 2.7, false],
    [-4.35, 2.25, 3.1, false],
  ];
  for (const [cx, cz, ch, intact] of colSpecs) {
    const col = makeInkedMesh(
      new THREE.CylinderGeometry(0.36, 0.44, ch, 8),
      palette.huecoAlabaster,
      palette,
      { edgeAngle: 24 },
    );
    col.position.set(cx, floorY + ch * 0.5, cz);
    structure.add(col);

    if (intact) {
      const cap = makeInkedMesh(new THREE.BoxGeometry(0.98, 0.34, 0.98), palette.huecoAlabasterShade, palette);
      cap.position.set(cx, floorY + ch + 0.14, cz);
      structure.add(cap);
    }
  }

  // Surviving cracked stone architrave bridging the two tall West-center ruin columns
  const survivingLintel = makeInkedMesh(
    new THREE.BoxGeometry(2.85, 0.58, 0.96),
    palette.huecoAlabaster,
    palette,
    { name: 'NegalCourt_Surviving_Lintel' },
  );
  survivingLintel.position.set(-1.7, floorY + 5.82, -2.45);
  roof.add(survivingLintel);

  // Expedition signal brazier & supply crates at center court
  const firePit = makeInkedMesh(
    new THREE.CylinderGeometry(0.75, 0.92, 0.52, 8),
    palette.huecoObsidian,
    palette,
    { name: 'NegalCourt_Signal_Brazier' },
  );
  firePit.position.set(0, floorY + 0.26, 1.15);
  details.add(firePit);

  const flame = makeInkedMesh(
    new THREE.OctahedronGeometry(0.46, 0),
    palette.lanternGlow,
    palette,
    { subtleEdges: true },
  );
  flame.scale.set(0.88, 1.35, 0.88);
  flame.position.set(0, floorY + 0.96, 1.15);
  details.add(flame);

  // Tumbled column drum & ashlar blocks scattered on the sand court
  const fallenDrum = makeInkedMesh(
    new THREE.CylinderGeometry(0.38, 0.4, 1.55, 8),
    palette.huecoAlabasterShade,
    palette,
    { subtleEdges: true },
  );
  fallenDrum.rotation.z = Math.PI / 2;
  fallenDrum.rotation.y = 0.45;
  fallenDrum.position.set(2.55, floorY + 0.38, 1.45);
  details.add(fallenDrum);

  const crate = makeInkedMesh(
    new THREE.BoxGeometry(0.95, 0.72, 0.82),
    palette.woodWarm,
    palette,
    { subtleEdges: true },
  );
  crate.position.set(-2.35, floorY + 0.36, 1.55);
  details.add(crate);

  return piece;
}

export function buildHuecoMundoLocationPiece(
  pieceId: HuecoMundoLocationPieceId,
  palette: SoulSocietyMaterialPalette,
): BuiltKitPiece {
  switch (pieceId) {
    case 'lasNochesFiveTowerDome':
      return buildLasNochesFiveTowerDome(palette);
    case 'barraganRuinedThrone':
      return buildBarraganRuinedThrone(palette);
    case 'menosCanopyGrove':
      return buildMenosCanopyGrove(palette);
    case 'menosAdjuchasLair':
      return buildMenosAdjuchasLair(palette);
    case 'menosQuartzSpireCluster':
      return buildMenosQuartzSpireCluster(palette);
    case 'negalRuinsUraharaBase':
      return buildNegalRuinsUraharaBase(palette);
    case 'negalRuinsArchway':
      return buildNegalRuinsArchway(palette);
    case 'negalRuinsAmphitheater':
      return buildNegalRuinsAmphitheater(palette);
  }
}
