import * as THREE from 'three';
import { GRID_UNIT, KIT_PIECE_MAP, SoulSocietyPieceId } from './kitSpecs';
import { SoulSocietyMaterialPalette } from './mangaMaterials';
import {
  createIshigakiPlinth,
  createRoofAssembly,
  createTimberPillar,
  makeInkedMesh,
} from './geometryHelpers';
import type { BuiltKitPiece } from './buildKitPieces';
import { addWoodlandFernCluster } from './foliageHelpers';

export type RukongaiExpansionPieceId =
  | 'senzaikyuSkyBridge'
  | 'rukongaiFlagstoneRoad'
  | 'rukongaiStreetCross'
  | 'rukongaiCoveredBridgeGate'
  | 'rukongaiRowhouse'
  | 'rukongaiTwoStoryCorner'
  | 'rukongaiTeaHouse'
  | 'rukongaiStorehouse'
  | 'rukongaiCarpenterYard'
  | 'rukongaiRyokanInn'
  | 'rukongaiThatchFarmhouse'
  | 'rukongaiWaterwheelMill'
  | 'rukongaiDistrictGate'
  | 'rukongaiSlumAlley'
  | 'rukongaiDirtRoad'
  | 'rukongaiDirtCross';

function createEmptyRukongaiPiece(pieceId: RukongaiExpansionPieceId): BuiltKitPiece {
  const spec = KIT_PIECE_MAP[pieceId as SoulSocietyPieceId];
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
 * Adds 360-degree Edo half-timbered corner & bay pilasters plus horizontal belt/lintel rails
 * around a rectangular wall mass so back and side elevations look crisp and detailed.
 */
function addTimberWallFrame(
  structure: THREE.Group,
  palette: SoulSocietyMaterialPalette,
  opts: {
    cx: number;
    cz: number;
    baseY: number;
    w: number;
    h: number;
    d: number;
    waistRatio?: number;
    postSize?: number;
    withMidX?: boolean;
    withMidZ?: boolean;
  },
) {
  const s = opts.postSize ?? 0.16;
  const hw = opts.w * 0.5;
  const hd = opts.d * 0.5;
  const xCoords = opts.withMidX ? [-hw, 0, hw] : [-hw, hw];
  const zCoords = opts.withMidZ ? [-hd, 0, hd] : [-hd, hd];

  for (const px of xCoords) {
    for (const pz of zCoords) {
      if (px === 0 && pz === 0) continue;
      const pil = makeInkedMesh(
        new THREE.BoxGeometry(s, opts.h + 0.04, s),
        palette.woodDark,
        palette,
        { subtleEdges: true },
      );
      pil.position.set(opts.cx + px, opts.baseY + opts.h * 0.5, opts.cz + pz);
      structure.add(pil);
    }
  }

  // Top tie-beam plate collar
  const topPlate = makeInkedMesh(
    new THREE.BoxGeometry(opts.w + s * 0.65, s * 0.85, opts.d + s * 0.65),
    palette.woodDark,
    palette,
    { subtleEdges: true },
  );
  topPlate.position.set(opts.cx, opts.baseY + opts.h - s * 0.42, opts.cz);
  structure.add(topPlate);

  if (opts.waistRatio !== undefined) {
    const belt = makeInkedMesh(
      new THREE.BoxGeometry(opts.w + s * 0.72, s * 0.75, opts.d + s * 0.72),
      palette.woodDark,
      palette,
      { subtleEdges: true },
    );
    belt.position.set(opts.cx, opts.baseY + opts.h * opts.waistRatio, opts.cz);
    structure.add(belt);
  }
}

/**
 * Adds a framed Edo shoji/koshi window (outer wood casing + recessed shoji lattice + sill)
 * oriented cleanly onto any exterior facade.
 */
function addFramedKoshiWindow(
  details: THREE.Group,
  palette: SoulSocietyMaterialPalette,
  opts: {
    x: number;
    y: number;
    z: number;
    w: number;
    h: number;
    rotY?: number;
  },
) {
  const g = new THREE.Group();
  g.position.set(opts.x, opts.y, opts.z);
  g.rotation.y = opts.rotY ?? 0;

  const casing = makeInkedMesh(
    new THREE.BoxGeometry(opts.w + 0.14, opts.h + 0.14, 0.08),
    palette.woodDark,
    palette,
    { subtleEdges: true },
  );
  g.add(casing);

  const pane = makeInkedMesh(
    new THREE.BoxGeometry(opts.w, opts.h, 0.1),
    palette.shoji,
    palette,
    { subtleEdges: true },
  );
  pane.position.z = 0.015;
  g.add(pane);

  const sill = makeInkedMesh(
    new THREE.BoxGeometry(opts.w + 0.22, 0.09, 0.16),
    palette.woodDark,
    palette,
    { subtleEdges: true },
  );
  sill.position.set(0, -opts.h * 0.5 - 0.06, 0.03);
  g.add(sill);

  details.add(g);
}

/**
 * 41. SENZAIKYU SKY BRIDGE (3x1 cells = 12m x 4m, H ~7.2m)
 * High stone-and-crimson chasm viaduct linking Senzaikyu across the abyss to Sokyoku Hill
 * as seen in the Bleach Seireitei skyline. Spans flush across 12m along X.
 */
function buildSenzaikyuSkyBridge(palette: SoulSocietyMaterialPalette): BuiltKitPiece {
  const piece = createEmptyRukongaiPiece('senzaikyuSkyBridge');
  const { foundation, structure, details, roof } = piece.layers;

  const spanW = GRID_UNIT * 3; // 12.0m
  const deckY = 4.65;

  // Grounded stone canyon abutment piers at left and right ends
  for (const sx of [-1, 1]) {
    const pier = createIshigakiPlinth(palette, 2.25, 3.15, deckY, 0.28, 'SkyBridge_Stone_Pier');
    pier.position.set(sx * 4.75, 0, 0);
    foundation.add(pier);

    // Crimson ceremonial bridge pylon caps rising beside the high walkway
    const pylon = makeInkedMesh(
      new THREE.BoxGeometry(0.62, 1.85, 0.62),
      palette.karakuraBrick,
      palette,
    );
    pylon.position.set(sx * 4.85, deckY + 0.925, 1.15);
    details.add(pylon);

    const pylonBack = pylon.clone();
    pylonBack.position.z = -1.15;
    details.add(pylonBack);

    const finial = makeInkedMesh(
      new THREE.ConeGeometry(0.32, 0.56, 4),
      palette.metalGold,
      palette,
      { subtleEdges: true },
    );
    finial.rotation.y = Math.PI / 4;
    finial.position.set(sx * 4.85, deckY + 2.08, 1.15);
    roof.add(finial);

    const finialBack = finial.clone();
    finialBack.position.z = -1.15;
    roof.add(finialBack);
  }

  // Deep arched white-and-stone viaduct deck beam spanning full 12m
  const deckBeam = makeInkedMesh(
    new THREE.BoxGeometry(spanW, 0.54, 2.95),
    palette.plaster,
    palette,
    { name: 'SkyBridge_Deck_Span' },
  );
  deckBeam.position.set(0, deckY - 0.14, 0);
  structure.add(deckBeam);

  // Flagstone walkway deck surface offset cleanly above beam (+0.03 to avoid Z-fighting)
  const walkTop = makeInkedMesh(
    new THREE.BoxGeometry(spanW, 0.12, 2.55),
    palette.stone,
    palette,
    { subtleEdges: true },
  );
  walkTop.position.set(0, deckY + 0.18, 0);
  structure.add(walkTop);

  // Underside diagonal crimson & iron arch struts supporting the skybridge span
  for (const sx of [-1, 1]) {
    const strut = makeInkedMesh(
      new THREE.BoxGeometry(0.44, 3.85, 2.35),
      palette.karakuraBrick,
      palette,
    );
    strut.position.set(sx * 2.55, deckY - 1.55, 0);
    strut.rotation.z = sx * 0.72;
    structure.add(strut);
  }

  // Twin crimson-and-white stone parapet railings along north (-Z) and south (+Z) edges
  for (const sz of [-1, 1]) {
    const parapet = makeInkedMesh(
      new THREE.BoxGeometry(spanW, 0.92, 0.24),
      palette.karakuraBrick,
      palette,
      { name: 'SkyBridge_Crimson_Parapet' },
    );
    parapet.position.set(0, deckY + 0.68, sz * 1.32);
    roof.add(parapet);

    const capRail = makeInkedMesh(
      new THREE.BoxGeometry(spanW, 0.14, 0.34),
      palette.plaster,
      palette,
      { subtleEdges: true },
    );
    capRail.position.set(0, deckY + 1.18, sz * 1.32);
    roof.add(capRail);
  }

  return piece;
}

/**
 * 42. RUKONGAI FLAGSTONE STREET (1x1 cell = 4m x 4m, H ~0.3m)
 * Wide anime Rukongai stone-paved avenue with compacted earthen dirt shoulders on both sides
 * matching the iconic Wandering Soul City street reference. Snaps flush along X (rot=0) or Z (rot=1).
 */
function buildRukongaiFlagstoneRoad(palette: SoulSocietyMaterialPalette): BuiltKitPiece {
  const piece = createEmptyRukongaiPiece('rukongaiFlagstoneRoad');
  const { foundation, details } = piece.layers;

  // Compacted sandy earthen dirt shoulders flanking the central stone lane
  const dirtBed = makeInkedMesh(
    new THREE.BoxGeometry(4.0, 0.14, 4.0),
    palette.rukongaiDirt,
    palette,
    { name: 'Rukongai_Dirt_Shoulders', subtleEdges: true },
  );
  dirtBed.position.y = 0.07;
  foundation.add(dirtBed);

  // Central flat fitted granite flagstone slabs running seamlessly along X (-2.0 to +2.0)
  for (let i = 0; i < 4; i++) {
    const slab = makeInkedMesh(
      new THREE.BoxGeometry(0.96, 0.08, 2.05),
      i % 2 === 0 ? palette.stone : palette.ground,
      palette,
      { name: `Rukongai_Flagstone_${i + 1}`, subtleEdges: true },
    );
    slab.position.set(-1.5 + i * 1.0, 0.16, 0);
    foundation.add(slab);
  }

  // Curb drainage stones along +/-Z borders of the flagstone avenue
  for (const sz of [-1, 1]) {
    const curb = makeInkedMesh(
      new THREE.BoxGeometry(4.0, 0.11, 0.18),
      palette.stoneDark,
      palette,
      { subtleEdges: true },
    );
    curb.position.set(0, 0.16, sz * 1.12);
    details.add(curb);
  }

  return piece;
}

/**
 * 43. RUKONGAI DIRT & STONE CROSSROADS (1x1 cell = 4m x 4m, H ~2.4m)
 * 4-way Rukongai neighborhood avenue intersection with wide granite plaza apron,
 * corner wooden district lantern bollards, and directional wooden street signpost.
 */
function buildRukongaiStreetCross(palette: SoulSocietyMaterialPalette): BuiltKitPiece {
  const piece = createEmptyRukongaiPiece('rukongaiStreetCross');
  const { foundation, structure, details } = piece.layers;

  const dirtBed = makeInkedMesh(
    new THREE.BoxGeometry(4.0, 0.14, 4.0),
    palette.rukongaiDirt,
    palette,
    { subtleEdges: true },
  );
  dirtBed.position.y = 0.07;
  foundation.add(dirtBed);

  // Interlocking X + Z flagstone avenue bands + central square paving apron
  const bandX = makeInkedMesh(
    new THREE.BoxGeometry(4.0, 0.08, 2.05),
    palette.stone,
    palette,
    { subtleEdges: true },
  );
  bandX.position.y = 0.16;
  foundation.add(bandX);

  const bandZ = makeInkedMesh(
    new THREE.BoxGeometry(2.05, 0.09, 4.0),
    palette.ground,
    palette,
    { subtleEdges: true },
  );
  bandZ.position.y = 0.165;
  foundation.add(bandZ);

  // Corner wooden Rukongai lantern post & street name signpost
  const post = makeInkedMesh(
    new THREE.BoxGeometry(0.16, 2.1, 0.16),
    palette.woodDark,
    palette,
    { name: 'Rukongai_Crossroads_Signpost' },
  );
  post.position.set(-1.55, 1.15, -1.55);
  structure.add(post);

  const signBoard = makeInkedMesh(
    new THREE.BoxGeometry(0.68, 0.22, 0.08),
    palette.woodWarm,
    palette,
  );
  signBoard.position.set(-1.28, 1.85, -1.55);
  details.add(signBoard);

  const lanternBox = makeInkedMesh(
    new THREE.BoxGeometry(0.28, 0.36, 0.28),
    palette.lanternGlow,
    palette,
  );
  lanternBox.position.set(-1.55, 2.28, -1.55);
  details.add(lanternBox);

  const lanternCap = makeInkedMesh(
    new THREE.ConeGeometry(0.3, 0.22, 4),
    palette.roofRidge,
    palette,
  );
  lanternCap.rotation.y = Math.PI / 4;
  lanternCap.position.set(-1.55, 2.55, -1.55);
  details.add(lanternCap);

  // Opposite corner stone curb bollard
  const bollard = makeInkedMesh(
    new THREE.CylinderGeometry(0.14, 0.18, 0.72, 6),
    palette.stoneDark,
    palette,
  );
  bollard.position.set(1.55, 0.5, 1.55);
  details.add(bollard);

  return piece;
}

/**
 * 44. RUKONGAI COVERED STREET BRIDGE (3x1 cells = 12m x 4m, H ~6.8m)
 * Overhead covered wooden Edo sky-gallery spanning across a 4m wide flagstone street,
 * matching the signature covered street-crossing bridge seen down the Rukongai avenue.
 */
function buildRukongaiCoveredBridgeGate(palette: SoulSocietyMaterialPalette): BuiltKitPiece {
  const piece = createEmptyRukongaiPiece('rukongaiCoveredBridgeGate');
  const { foundation, structure, details, roof } = piece.layers;

  // Grounded street base passing smoothly through the center (-2..+2 X) while flanking bays anchor towers
  const dirtPad = makeInkedMesh(
    new THREE.BoxGeometry(12.0, 0.14, 4.0),
    palette.rukongaiDirt,
    palette,
    { subtleEdges: true },
  );
  dirtPad.position.y = 0.07;
  foundation.add(dirtPad);

  const centerRoad = makeInkedMesh(
    new THREE.BoxGeometry(3.6, 0.09, 4.0),
    palette.stone,
    palette,
    { name: 'BridgeGate_Underpass_Road', subtleEdges: true },
  );
  centerRoad.position.y = 0.16;
  foundation.add(centerRoad);

  // Flanking 2-story Edo timber gatehouse piers on left (-X) and right (+X)
  for (const sx of [-1, 1]) {
    const stoneBase = makeInkedMesh(
      new THREE.BoxGeometry(3.4, 0.48, 3.6),
      palette.stoneDark,
      palette,
    );
    stoneBase.position.set(sx * 4.15, 0.36, 0);
    foundation.add(stoneBase);

    const towerBody = makeInkedMesh(
      new THREE.BoxGeometry(2.95, 3.55, 3.1),
      palette.rukongaiOlive,
      palette,
      { name: 'BridgeGate_Flank_Tower' },
    );
    towerBody.position.set(sx * 4.15, 0.6 + 1.775, 0);
    structure.add(towerBody);

    // Timber corner posts framing each flanking gatehouse tower
    for (const px of [-1.42, 1.42]) {
      for (const pz of [-1.48, 1.48]) {
        const post = createTimberPillar(palette, 3.65, 0.13, palette.woodDark, true);
        post.position.set(sx * 4.15 + px, 0.6, pz);
        structure.add(post);
      }
    }

    // Lower storefront shoji screen facing the street center
    const sideShoji = makeInkedMesh(
      new THREE.BoxGeometry(0.12, 2.05, 1.95),
      palette.shoji,
      palette,
    );
    sideShoji.position.set(sx * 2.65, 1.68, 0);
    details.add(sideShoji);

    // Sloped kawara skirt roof collar sealing tower step smoothly into sky-gallery
    const towerCollar = createRoofAssembly(palette, {
      baseW: 3.45,
      baseD: 3.65,
      ridgeW: 2.85,
      ridgeD: 2.38,
      height: 0.42,
      eaveFlare: 0.14,
      isSkirt: true,
    });
    towerCollar.position.set(sx * 4.15, 3.85, 0);
    roof.add(towerCollar);

    // Timber wall bracket & hanging street lantern anchored cleanly to flanking tower wall
    const lanternArm = makeInkedMesh(
      new THREE.BoxGeometry(0.62, 0.1, 0.1),
      palette.woodDark,
      palette,
      { subtleEdges: true },
    );
    lanternArm.position.set(sx * 2.52, 3.42, 1.35);
    details.add(lanternArm);

    const lanternRod = makeInkedMesh(
      new THREE.CylinderGeometry(0.025, 0.025, 0.18, 6),
      palette.metalIron,
      palette,
      { noEdges: true },
    );
    lanternRod.position.set(sx * 2.25, 3.35, 1.35);
    details.add(lanternRod);

    const lantern = makeInkedMesh(
      new THREE.CylinderGeometry(0.18, 0.18, 0.44, 8),
      palette.lanternGlow,
      palette,
      { subtleEdges: true },
    );
    lantern.position.set(sx * 2.25, 3.1, 1.35);
    details.add(lantern);
  }

  // Elevated covered wooden sky-gallery bridge spanning across the 4m road (y = 3.85m clear height)
  const bridgeFloor = makeInkedMesh(
    new THREE.BoxGeometry(11.4, 0.36, 2.75),
    palette.woodDark,
    palette,
  );
  bridgeFloor.position.set(0, 3.85, 0);
  structure.add(bridgeFloor);

  const galleryWall = makeInkedMesh(
    new THREE.BoxGeometry(10.8, 1.55, 2.35),
    palette.rukongaiOlive,
    palette,
    { name: 'CoveredBridge_Sky_Gallery' },
  );
  galleryWall.position.set(0, 4.03 + 0.775, 0);
  structure.add(galleryWall);

  // Warm shoji gallery windows overlooking both directions of the street
  for (const wx of [-3.6, -1.6, 0, 1.6, 3.6]) {
    for (const sz of [-1, 1]) {
      const win = makeInkedMesh(
        new THREE.BoxGeometry(1.05, 0.85, 0.1),
        palette.shoji,
        palette,
        { subtleEdges: true },
      );
      win.position.set(wx, 4.82, sz * 1.18);
      details.add(win);
    }
  }

  // Long continuous Edo kawara pitched roof capping the covered street bridge
  const bridgeRoof = createRoofAssembly(palette, {
    baseW: 11.8,
    baseD: 3.45,
    ridgeW: 10.6,
    ridgeD: 0.28,
    height: 1.45,
    eaveFlare: 0.24,
    withGableInfill: true,
    name: 'CoveredBridge_Kawara_Roof',
  });
  bridgeRoof.position.set(0, 5.56, 0);
  roof.add(bridgeRoof);

  return piece;
}

/**
 * 45. RUKONGAI NAGAYA ROWHOUSE BLOCK (3x2 cells = 12m x 8m, H ~5.6m)
 * Multi-family Edo Nagaya wooden tenement rowhouse block with three distinct unit bays,
 * animated sliding doors, slatted wood koshi windows, firewood racks, and long gabled roof.
 */
function buildRukongaiRowhouse(palette: SoulSocietyMaterialPalette): BuiltKitPiece {
  const piece = createEmptyRukongaiPiece('rukongaiRowhouse');
  const { foundation, structure, details, roof } = piece.layers;

  const yard = makeInkedMesh(
    new THREE.BoxGeometry(11.85, 0.2, 7.85),
    palette.rukongaiDirt,
    palette,
    { name: 'Nagaya_Earthen_Yard', subtleEdges: true },
  );
  yard.position.y = 0.1;
  foundation.add(yard);

  const stonePlinth = makeInkedMesh(
    new THREE.BoxGeometry(11.1, 0.36, 5.15),
    palette.stoneDark,
    palette,
  );
  stonePlinth.position.set(0, 0.38, -0.45);
  foundation.add(stonePlinth);

  // Long 3-unit Edo tenement main body
  const mainBody = makeInkedMesh(
    new THREE.BoxGeometry(10.6, 2.95, 4.55),
    palette.plaster,
    palette,
    { name: 'Nagaya_Rowhouse_Body' },
  );
  mainBody.position.set(0, 0.56 + 1.475, -0.45);
  structure.add(mainBody);

  // Weathered dark cedar lower clapboard wainscot wrapping the exterior
  const wainscot = makeInkedMesh(
    new THREE.BoxGeometry(10.72, 1.15, 4.66),
    palette.woodDark,
    palette,
    { subtleEdges: true },
  );
  wainscot.position.set(0, 0.56 + 0.575, -0.45);
  structure.add(wainscot);

  // 360-degree timber framing around mainBody (back, sides & belt rail above wainscot)
  addTimberWallFrame(structure, palette, {
    cx: 0,
    cz: -0.45,
    baseY: 0.56,
    w: 10.6,
    h: 2.95,
    d: 4.55,
    waistRatio: 0.39,
    postSize: 0.16,
    withMidX: true,
    withMidZ: true,
  });

  // Rear & side koshi lattice windows so the back & flank elevations look rich
  for (const bx of [-3.4, 0, 3.4]) {
    addFramedKoshiWindow(details, palette, {
      x: bx,
      y: 2.25,
      z: -2.74,
      w: 1.45,
      h: 1.05,
      rotY: Math.PI,
    });
  }
  for (const sx of [-1, 1]) {
    addFramedKoshiWindow(details, palette, {
      x: sx * 5.32,
      y: 2.25,
      z: -0.45,
      w: 1.55,
      h: 1.05,
      rotY: sx * (Math.PI / 2),
    });
  }

  // Three individual tenant bay doorways, koshi lattice windows & party walls
  const unitXs = [-3.4, 0, 3.4];
  unitXs.forEach((ux, idx) => {
    // Timber divider post between Nagaya apartments
    const divPost = makeInkedMesh(
      new THREE.BoxGeometry(0.18, 3.05, 0.2),
      palette.woodDark,
      palette,
    );
    divPost.position.set(ux - 1.65, 2.08, 1.88);
    structure.add(divPost);

    // Interior shadow & animated sliding wooden door for each residence
    const doorVoid = makeInkedMesh(
      new THREE.BoxGeometry(1.18, 2.05, 0.12),
      palette.roofRidge,
      palette,
      { noEdges: true },
    );
    doorVoid.position.set(ux - 0.58, 1.58, 1.82);
    structure.add(doorVoid);

    const door = makeInkedMesh(
      new THREE.BoxGeometry(1.12, 2.02, 0.09),
      idx === 1 ? palette.shoji : palette.woodWarm,
      palette,
      { name: `Nagaya_Unit_${idx + 1}_Door` },
    );
    door.position.set(ux - 0.58, 1.58, 1.9);
    details.add(door);
    piece.animatedShoji.push({ mesh: door, closedX: ux - 0.58, openOffsetX: 1.02 });

    // Wooden slatted lattice koshi window beside each door
    addFramedKoshiWindow(details, palette, {
      x: ux + 0.72,
      y: 1.92,
      z: 1.86,
      w: 1.32,
      h: 1.12,
    });

    // Stone stoop step & firewood/water bucket outside door
    const step = makeInkedMesh(
      new THREE.BoxGeometry(1.4, 0.16, 0.65),
      palette.stone,
      palette,
    );
    step.position.set(ux - 0.58, 0.28, 2.28);
    foundation.add(step);

    const bucket = makeInkedMesh(
      new THREE.CylinderGeometry(0.24, 0.2, 0.42, 8),
      palette.woodWarm,
      palette,
    );
    bucket.position.set(ux + 1.15, 0.41, 2.28);
    details.add(bucket);
  });

  // Diagonal timber brackets supporting the front lean-to eave awning
  for (const bx of [-5.05, -1.65, 1.65, 5.05]) {
    const brace = makeInkedMesh(
      new THREE.BoxGeometry(0.14, 0.14, 0.95),
      palette.woodDark,
      palette,
      { subtleEdges: true },
    );
    brace.position.set(bx, 2.84, 2.18);
    brace.rotation.x = 0.36;
    details.add(brace);
  }

  // Front pitched lean-to eave awning shielding all three Nagaya front doors
  const frontEave = makeInkedMesh(
    new THREE.BoxGeometry(11.35, 0.14, 1.25),
    palette.roofTile,
    palette,
  );
  frontEave.position.set(0, 2.92, 2.25);
  frontEave.rotation.x = 0.28;
  roof.add(frontEave);

  // Continuous gabled kawara rowhouse roof
  const mainRoof = createRoofAssembly(palette, {
    baseW: 11.65,
    baseD: 5.55,
    ridgeW: 10.2,
    ridgeD: 0.3,
    height: 1.85,
    eaveFlare: 0.22,
    withGableInfill: true,
    name: 'Nagaya_Rowhouse_Roof',
  });
  mainRoof.position.set(0, 3.5, -0.45);
  roof.add(mainRoof);

  return piece;
}

/**
 * 46. RUKONGAI TWO-STORY MACHIYA (2x2 cells = 8m x 8m, H ~7.8m)
 * Tall gable-fronted Edo merchant townhouse matching the sage-olive & warm plaster
 * two-story building silhouettes on the right side of the Rukongai anime reference.
 */
function buildRukongaiTwoStoryCorner(palette: SoulSocietyMaterialPalette): BuiltKitPiece {
  const piece = createEmptyRukongaiPiece('rukongaiTwoStoryCorner');
  const { foundation, structure, details, roof } = piece.layers;

  const ground = makeInkedMesh(
    new THREE.BoxGeometry(7.85, 0.2, 7.85),
    palette.rukongaiDirt,
    palette,
    { subtleEdges: true },
  );
  ground.position.y = 0.1;
  foundation.add(ground);

  const stoneBase = makeInkedMesh(
    new THREE.BoxGeometry(6.8, 0.42, 6.4),
    palette.stoneDark,
    palette,
  );
  stoneBase.position.set(0, 0.41, -0.25);
  foundation.add(stoneBase);

  // Ground floor commercial storefront (sage-olive Edo plaster + dark timber beams)
  const firstFloor = makeInkedMesh(
    new THREE.BoxGeometry(6.4, 2.75, 5.95),
    palette.rukongaiOlive,
    palette,
    { name: 'Machiya2F_Ground_Floor' },
  );
  firstFloor.position.set(0, 0.62 + 1.375, -0.25);
  structure.add(firstFloor);

  // 360-degree ground floor timber framing & lower wood wainscot
  addTimberWallFrame(structure, palette, {
    cx: 0,
    cz: -0.25,
    baseY: 0.62,
    w: 6.4,
    h: 2.75,
    d: 5.95,
    waistRatio: 0.36,
    postSize: 0.18,
    withMidX: true,
    withMidZ: true,
  });

  // Side & rear ground-floor koshi windows
  for (const sx of [-1, 1]) {
    addFramedKoshiWindow(details, palette, {
      x: sx * 3.22,
      y: 2.15,
      z: -0.25,
      w: 1.65,
      h: 1.05,
      rotY: sx * (Math.PI / 2),
    });
  }
  for (const bx of [-1.55, 1.55]) {
    addFramedKoshiWindow(details, palette, {
      x: bx,
      y: 2.15,
      z: -3.24,
      w: 1.45,
      h: 1.05,
      rotY: Math.PI,
    });
  }

  // Animated sliding shoji shopfront doors + indigo noren curtain banner
  const shopVoid = makeInkedMesh(
    new THREE.BoxGeometry(2.8, 2.08, 0.12),
    palette.lanternGlow,
    palette,
    { noEdges: true },
  );
  shopVoid.position.set(0, 1.66, 2.68);
  structure.add(shopVoid);

  for (const [cx, off] of [
    [-0.72, -1.15],
    [0.72, 1.15],
  ] as const) {
    const shoji = makeInkedMesh(
      new THREE.BoxGeometry(1.38, 2.08, 0.09),
      palette.shoji,
      palette,
      { name: 'Machiya2F_Shop_Door' },
    );
    shoji.position.set(cx, 1.66, 2.76);
    details.add(shoji);
    piece.animatedShoji.push({ mesh: shoji, closedX: cx, openOffsetX: off });
  }

  const norenBar = makeInkedMesh(
    new THREE.BoxGeometry(2.85, 0.08, 0.08),
    palette.woodDark,
    palette,
    { subtleEdges: true },
  );
  norenBar.position.set(0, 2.86, 2.92);
  details.add(norenBar);
  for (const bx of [-1.32, 1.32]) {
    const norenBracket = makeInkedMesh(
      new THREE.BoxGeometry(0.08, 0.08, 0.28),
      palette.woodDark,
      palette,
      { subtleEdges: true },
    );
    norenBracket.position.set(bx, 2.86, 2.8);
    details.add(norenBracket);
  }
  for (const nx of [-0.9, 0, 0.9]) {
    const noren = makeInkedMesh(
      new THREE.BoxGeometry(0.76, 0.68, 0.06),
      palette.karakuraBlue,
      palette,
      { subtleEdges: true },
    );
    noren.position.set(nx, 2.52, 2.92);
    details.add(noren);
  }

  // Flanking front wooden koshi display windows
  for (const wx of [-2.18, 2.18]) {
    addFramedKoshiWindow(details, palette, {
      x: wx,
      y: 1.98,
      z: 2.74,
      w: 1.05,
      h: 1.1,
    });
  }

  // Street-facing pitched shop awning eave roof (y = 3.25)
  const shopSkirt = createRoofAssembly(palette, {
    baseW: 7.45,
    baseD: 7.05,
    ridgeW: 5.8,
    ridgeD: 5.4,
    height: 0.72,
    eaveFlare: 0.16,
    isSkirt: true,
  });
  shopSkirt.position.set(0, 3.36, -0.25);
  roof.add(shopSkirt);

  // Upper Second Story Living Loft (taller gable-front olive & cream plaster)
  const secondFloor = makeInkedMesh(
    new THREE.BoxGeometry(5.35, 2.35, 4.95),
    palette.rukongaiOlive,
    palette,
    { name: 'Machiya2F_Upper_Loft' },
  );
  secondFloor.position.set(0, 3.85 + 1.175, -0.25);
  structure.add(secondFloor);

  addTimberWallFrame(structure, palette, {
    cx: 0,
    cz: -0.25,
    baseY: 3.85,
    w: 5.35,
    h: 2.35,
    d: 4.95,
    waistRatio: 0.22,
    postSize: 0.16,
    withMidX: true,
    withMidZ: true,
  });

  // Upper floor dual square wooden-framed shoji windows + side/rear upper windows
  for (const wx of [-1.25, 1.25]) {
    addFramedKoshiWindow(details, palette, {
      x: wx,
      y: 5.1,
      z: 2.25,
      w: 1.42,
      h: 0.92,
    });
  }
  for (const sx of [-1, 1]) {
    addFramedKoshiWindow(details, palette, {
      x: sx * 2.7,
      y: 5.1,
      z: -0.25,
      w: 1.5,
      h: 0.92,
      rotY: sx * (Math.PI / 2),
    });
  }
  for (const bx of [-1.25, 1.25]) {
    addFramedKoshiWindow(details, palette, {
      x: bx,
      y: 5.1,
      z: -2.74,
      w: 1.35,
      h: 0.92,
      rotY: Math.PI,
    });
  }

  // Crowning kawara gable-front roof
  const upperRoof = createRoofAssembly(palette, {
    baseW: 6.5,
    baseD: 6.15,
    ridgeW: 0.42,
    ridgeD: 4.5,
    height: 1.72,
    eaveFlare: 0.24,
    withGableInfill: true,
    name: 'Machiya2F_Upper_Roof',
  });
  upperRoof.position.set(0, 6.18, -0.25);
  roof.add(upperRoof);

  return piece;
}

/**
 * 47. RUKONGAI OCHAYA & DANGO TEA HOUSE (2x2 cells = 8m x 8m, H ~6.6m)
 * Welcoming traditional Rukongai tea & sweet dumpling shop featuring outdoor red-cloth
 * benches, crimson Edo parasol umbrella, bamboo screen fence, and animated shoji front.
 */
function buildRukongaiTeaHouse(palette: SoulSocietyMaterialPalette): BuiltKitPiece {
  const piece = createEmptyRukongaiPiece('rukongaiTeaHouse');
  const { foundation, structure, details, roof } = piece.layers;

  const ground = makeInkedMesh(
    new THREE.BoxGeometry(7.85, 0.2, 7.85),
    palette.stone,
    palette,
    { subtleEdges: true },
  );
  ground.position.y = 0.1;
  foundation.add(ground);

  // Raised wooden deck along rear half (z = -1.35)
  const deck = makeInkedMesh(
    new THREE.BoxGeometry(6.95, 0.42, 4.15),
    palette.woodWarm,
    palette,
    { name: 'TeaHouse_Wooden_Deck' },
  );
  deck.position.set(0, 0.41, -1.35);
  foundation.add(deck);

  const hall = makeInkedMesh(
    new THREE.BoxGeometry(6.35, 2.85, 3.45),
    palette.plaster,
    palette,
    { name: 'TeaHouse_Main_Hall' },
  );
  hall.position.set(0, 0.62 + 1.425, -1.55);
  structure.add(hall);

  addTimberWallFrame(structure, palette, {
    cx: 0,
    cz: -1.55,
    baseY: 0.62,
    w: 6.35,
    h: 2.85,
    d: 3.45,
    waistRatio: 0.38,
    postSize: 0.16,
    withMidX: true,
    withMidZ: false,
  });

  // Side, front-flanking & rear framed shoji windows
  for (const sx of [-1, 1]) {
    addFramedKoshiWindow(details, palette, {
      x: sx * 3.2,
      y: 2.15,
      z: -1.55,
      w: 1.45,
      h: 1.1,
      rotY: sx * (Math.PI / 2),
    });
    addFramedKoshiWindow(details, palette, {
      x: sx * 2.1,
      y: 2.15,
      z: 0.2,
      w: 1.15,
      h: 1.1,
    });
    addFramedKoshiWindow(details, palette, {
      x: sx * 1.65,
      y: 2.15,
      z: -3.29,
      w: 1.5,
      h: 1.1,
      rotY: Math.PI,
    });
  }

  // Warm glowing tea kitchen & animated sliding shoji doors
  const interior = makeInkedMesh(
    new THREE.BoxGeometry(2.6, 2.0, 0.12),
    palette.lanternGlow,
    palette,
    { noEdges: true },
  );
  interior.position.set(0, 1.62, 0.14);
  structure.add(interior);

  for (const [cx, off] of [
    [-0.68, -1.1],
    [0.68, 1.1],
  ] as const) {
    const shoji = makeInkedMesh(
      new THREE.BoxGeometry(1.3, 2.02, 0.09),
      palette.shoji,
      palette,
      { name: 'TeaHouse_Shoji_Door' },
    );
    shoji.position.set(cx, 1.62, 0.22);
    details.add(shoji);
    piece.animatedShoji.push({ mesh: shoji, closedX: cx, openOffsetX: off });
  }

  // Crimson Ochaya entrance noren banner
  const teaNorenPole = makeInkedMesh(
    new THREE.BoxGeometry(2.55, 0.08, 0.08),
    palette.woodDark,
    palette,
    { subtleEdges: true },
  );
  teaNorenPole.position.set(0, 2.86, 0.38);
  details.add(teaNorenPole);
  for (const nx of [-0.75, 0, 0.75]) {
    const noren = makeInkedMesh(
      new THREE.BoxGeometry(0.68, 0.64, 0.06),
      palette.lacquerAccent,
      palette,
      { subtleEdges: true },
    );
    noren.position.set(nx, 2.52, 0.38);
    details.add(noren);
  }

  // Roof assembly
  const houseRoof = createRoofAssembly(palette, {
    baseW: 7.45,
    baseD: 4.55,
    ridgeW: 5.4,
    ridgeD: 0.32,
    height: 1.85,
    eaveFlare: 0.28,
    withGableInfill: true,
    name: 'TeaHouse_Kawara_Roof',
  });
  houseRoof.position.set(0, 3.45, -1.55);
  roof.add(houseRoof);

  // Outdoor vermilion-cloth Edo tea benches + big crimson parasol in front plaza (z = 2.05)
  for (const bx of [-1.75, 1.65]) {
    const benchBase = makeInkedMesh(
      new THREE.BoxGeometry(2.05, 0.34, 0.92),
      palette.woodDark,
      palette,
    );
    benchBase.position.set(bx, 0.37, 2.05);
    details.add(benchBase);

    const cloth = makeInkedMesh(
      new THREE.BoxGeometry(2.12, 0.1, 0.98),
      palette.lacquerAccent,
      palette,
      { name: 'TeaHouse_Red_Bench_Cloth' },
    );
    cloth.position.set(bx, 0.58, 2.05);
    details.add(cloth);
  }

  // Lacquered tea tray + teapot & dango cup on the right tea bench
  const teaTray = makeInkedMesh(
    new THREE.BoxGeometry(0.62, 0.06, 0.42),
    palette.woodDark,
    palette,
    { subtleEdges: true },
  );
  teaTray.position.set(1.65, 0.66, 2.05);
  details.add(teaTray);
  const teaPot = makeInkedMesh(
    new THREE.CylinderGeometry(0.1, 0.12, 0.18, 8),
    palette.roofRidge,
    palette,
    { subtleEdges: true },
  );
  teaPot.position.set(1.52, 0.78, 2.05);
  details.add(teaPot);
  const dangoPlate = makeInkedMesh(
    new THREE.CylinderGeometry(0.13, 0.1, 0.05, 8),
    palette.plaster,
    palette,
    { subtleEdges: true },
  );
  dangoPlate.position.set(1.78, 0.72, 2.05);
  details.add(dangoPlate);

  // Tall crimson Wagasa tea umbrella parasol on left courtyard with finial & ribs
  const pole = makeInkedMesh(
    new THREE.CylinderGeometry(0.06, 0.07, 2.65, 8),
    palette.woodDark,
    palette,
  );
  pole.position.set(-1.75, 1.52, 2.05);
  details.add(pole);

  const canopy = makeInkedMesh(
    new THREE.ConeGeometry(1.58, 0.62, 12),
    palette.lacquerAccent,
    palette,
    { name: 'TeaHouse_Crimson_Parasol' },
  );
  canopy.position.set(-1.75, 2.85, 2.05);
  roof.add(canopy);

  const parasolCap = makeInkedMesh(
    new THREE.CylinderGeometry(0.08, 0.14, 0.16, 8),
    palette.woodDark,
    palette,
    { subtleEdges: true },
  );
  parasolCap.position.set(-1.75, 3.18, 2.05);
  roof.add(parasolCap);

  // Hanging red tea lanterns anchored to eave undersides
  for (const lx of [-2.1, 2.1]) {
    const bracket = makeInkedMesh(
      new THREE.BoxGeometry(0.1, 0.1, 0.4),
      palette.woodDark,
      palette,
      { subtleEdges: true },
    );
    bracket.position.set(lx, 2.98, 0.3);
    details.add(bracket);

    const hanger = makeInkedMesh(
      new THREE.CylinderGeometry(0.025, 0.025, 0.18, 6),
      palette.metalIron,
      palette,
      { noEdges: true },
    );
    hanger.position.set(lx, 2.91, 0.45);
    details.add(hanger);

    const lantern = makeInkedMesh(
      new THREE.CylinderGeometry(0.2, 0.2, 0.48, 8),
      palette.lanternGlow,
      palette,
      { subtleEdges: true },
    );
    lantern.position.set(lx, 2.65, 0.45);
    details.add(lantern);
  }

  return piece;
}

/**
 * 48. RUKONGAI KURA CLAY STOREHOUSE (2x2 cells = 8m x 8m, H ~7.2m)
 * Fireproof thick-walled Edo Kura warehouse with battered stone base, white shikkui
 * upper walls, dark namako geometric wainscot tiles, heavy animated vault doors, and barrels.
 */
function buildRukongaiStorehouse(palette: SoulSocietyMaterialPalette): BuiltKitPiece {
  const piece = createEmptyRukongaiPiece('rukongaiStorehouse');
  const { foundation, structure, details, roof } = piece.layers;

  const plinth = createIshigakiPlinth(palette, 7.2, 6.8, 0.78, 0.22, 'Kura_Stone_Plinth');
  foundation.add(plinth);

  // Thick white fireproof clay storehouse walls + dark namako lower tile wainscot
  const lowerNamako = makeInkedMesh(
    new THREE.BoxGeometry(5.65, 1.45, 5.15),
    palette.stoneDark,
    palette,
    { name: 'Kura_Namako_Wainscot' },
  );
  lowerNamako.position.set(0, 0.78 + 0.725, 0);
  structure.add(lowerNamako);

  // White plaster namako-kabe joint moldings & corner reveal pilasters
  const namakoCollar = makeInkedMesh(
    new THREE.BoxGeometry(5.76, 0.12, 5.26),
    palette.plaster,
    palette,
    { subtleEdges: true },
  );
  namakoCollar.position.set(0, 2.22, 0);
  structure.add(namakoCollar);
  for (const cx of [-2.8, 2.8]) {
    for (const cz of [-2.54, 2.54]) {
      const cornerPier = makeInkedMesh(
        new THREE.BoxGeometry(0.24, 4.12, 0.24),
        palette.plaster,
        palette,
        { subtleEdges: true },
      );
      cornerPier.position.set(cx, 2.84, cz);
      structure.add(cornerPier);
    }
  }
  for (const nx of [-1.85, -0.95, 0.95, 1.85]) {
    for (const nz of [-2.59, 2.59]) {
      const rib = makeInkedMesh(
        new THREE.BoxGeometry(0.08, 1.38, 0.06),
        palette.plaster,
        palette,
        { noEdges: true },
      );
      rib.position.set(nx, 1.5, nz);
      details.add(rib);
    }
  }
  for (const sx of [-2.84, 2.84]) {
    for (const nz of [-1.55, 0, 1.55]) {
      const sideRib = makeInkedMesh(
        new THREE.BoxGeometry(0.06, 1.38, 0.08),
        palette.plaster,
        palette,
        { noEdges: true },
      );
      sideRib.position.set(sx, 1.5, nz);
      details.add(sideRib);
    }
  }

  const upperClay = makeInkedMesh(
    new THREE.BoxGeometry(5.45, 2.65, 4.95),
    palette.plaster,
    palette,
    { name: 'Kura_White_Clay_Walls' },
  );
  upperClay.position.set(0, 2.23 + 1.325, 0);
  structure.add(upperClay);

  // Heavy recessed iron-bound Kura vault doorway + twin animated swinging vault doors
  const doorRecess = makeInkedMesh(
    new THREE.BoxGeometry(2.15, 2.65, 0.28),
    palette.roofRidge,
    palette,
    { noEdges: true },
  );
  doorRecess.position.set(0, 2.1, 2.48);
  structure.add(doorRecess);

  const entryStep = makeInkedMesh(
    new THREE.BoxGeometry(2.55, 0.38, 0.92),
    palette.stone,
    palette,
  );
  entryStep.position.set(0, 0.56, 3.05);
  foundation.add(entryStep);

  for (const [idx, sign] of [
    [0, -1],
    [1, 1],
  ] as const) {
    const pivot = new THREE.Group();
    pivot.position.set(sign * 1.02, 0.78, 2.62);
    details.add(pivot);

    const doorLeaf = makeInkedMesh(
      new THREE.BoxGeometry(0.98, 2.55, 0.22),
      palette.woodDark,
      palette,
      { name: `Kura_Vault_Door_${idx + 1}` },
    );
    doorLeaf.position.set(-sign * 0.49, 1.275, 0);
    pivot.add(doorLeaf);

    const ironStrut = makeInkedMesh(
      new THREE.BoxGeometry(0.84, 0.16, 0.26),
      palette.metalIron,
      palette,
    );
    ironStrut.position.set(-sign * 0.49, 1.32, 0);
    pivot.add(ironStrut);

    piece.animatedGates.push({ pivot, sign, maxAngle: Math.PI * 0.62 });
  }

  // Barred upper storage ventilation window shutters on all 4 facades
  for (const sz of [-1, 1]) {
    const shutter = makeInkedMesh(
      new THREE.BoxGeometry(1.15, 0.72, 0.18),
      palette.metalIron,
      palette,
    );
    shutter.position.set(0, 4.05, sz * 2.52);
    details.add(shutter);
  }
  for (const sx of [-1, 1]) {
    const sideShutter = makeInkedMesh(
      new THREE.BoxGeometry(0.18, 0.72, 1.15),
      palette.metalIron,
      palette,
    );
    sideShutter.position.set(sx * 2.76, 3.85, 0);
    details.add(sideShutter);
  }

  // Stacked wooden rice/sake supply barrels beside the vault stairs
  for (const [bx, bz] of [
    [-2.85, 2.55],
    [-2.25, 2.95],
    [2.75, 2.45],
  ] as const) {
    const cask = makeInkedMesh(
      new THREE.CylinderGeometry(0.34, 0.34, 0.78, 10),
      palette.woodWarm,
      palette,
    );
    cask.position.set(bx, 0.39, bz);
    details.add(cask);
  }

  // Heavy steep tiled Kura roof
  const kuraRoof = createRoofAssembly(palette, {
    baseW: 6.95,
    baseD: 6.45,
    ridgeW: 4.9,
    ridgeD: 0.36,
    height: 2.05,
    eaveFlare: 0.22,
    withGableInfill: true,
    name: 'Kura_Storehouse_Roof',
  });
  kuraRoof.position.set(0, 4.86, 0);
  roof.add(kuraRoof);

  return piece;
}

/**
 * 49. RUKONGAI BLACKSMITH & TIMBER YARD (3x2 cells = 12m x 8m, H ~6.4m)
 * Bustling outer-district artisan workshop with open-front forge shed, stone hearth & chimney,
 * forged iron anvil on a tree stump, stacked sawn lumber planks, and animated barn door.
 */
function buildRukongaiCarpenterYard(palette: SoulSocietyMaterialPalette): BuiltKitPiece {
  const piece = createEmptyRukongaiPiece('rukongaiCarpenterYard');
  const { foundation, structure, details, roof } = piece.layers;

  const yard = makeInkedMesh(
    new THREE.BoxGeometry(11.85, 0.2, 7.85),
    palette.rukongaiDirt,
    palette,
    { subtleEdges: true },
  );
  yard.position.y = 0.1;
  foundation.add(yard);

  // Left Workshop Barn & Animated Sliding Barn Door (x = -2.2)
  const barnBase = makeInkedMesh(
    new THREE.BoxGeometry(6.4, 0.32, 4.9),
    palette.stoneDark,
    palette,
  );
  barnBase.position.set(-2.35, 0.36, -0.85);
  foundation.add(barnBase);

  const barnBody = makeInkedMesh(
    new THREE.BoxGeometry(6.0, 3.15, 4.45),
    palette.woodDark,
    palette,
    { name: 'Workshop_Timber_Barn' },
  );
  barnBody.position.set(-2.35, 0.52 + 1.575, -0.85);
  structure.add(barnBody);

  // Upper white shikkui plaster clerestory frieze + horizontal belt rail & 360-degree timber pilasters
  const barnPlasterFrieze = makeInkedMesh(
    new THREE.BoxGeometry(6.08, 1.02, 4.52),
    palette.plaster,
    palette,
    { name: 'Workshop_Barn_Frieze' },
  );
  barnPlasterFrieze.position.set(-2.35, 3.14, -0.85);
  structure.add(barnPlasterFrieze);

  addTimberWallFrame(structure, palette, {
    cx: -2.35,
    cz: -0.85,
    baseY: 0.52,
    w: 6.08,
    h: 3.15,
    d: 4.52,
    waistRatio: 0.67,
    postSize: 0.18,
    withMidX: true,
    withMidZ: true,
  });

  // Side, rear & front-flanking workshop slatted shoji koshi windows
  for (const sx of [-5.41, 0.71]) {
    addFramedKoshiWindow(details, palette, {
      x: sx,
      y: 2.02,
      z: -0.85,
      w: 1.75,
      h: 1.05,
      rotY: sx < 0 ? -Math.PI / 2 : Math.PI / 2,
    });
  }
  for (const bx of [-3.85, -0.85]) {
    addFramedKoshiWindow(details, palette, {
      x: bx,
      y: 2.02,
      z: -3.13,
      w: 1.55,
      h: 1.05,
      rotY: Math.PI,
    });
  }
  for (const fx of [-4.25, -0.45]) {
    addFramedKoshiWindow(details, palette, {
      x: fx,
      y: 2.02,
      z: 1.43,
      w: 1.05,
      h: 1.05,
    });
  }

  // Sliding barn door overhead timber track lintel & iron rail
  const doorTrackBeam = makeInkedMesh(
    new THREE.BoxGeometry(4.25, 0.16, 0.22),
    palette.woodDark,
    palette,
    { name: 'Workshop_Door_Track' },
  );
  doorTrackBeam.position.set(-2.85, 2.94, 1.48);
  structure.add(doorTrackBeam);

  const barnDoorVoid = makeInkedMesh(
    new THREE.BoxGeometry(2.2, 2.35, 0.14),
    palette.lanternGlow,
    palette,
    { noEdges: true },
  );
  barnDoorVoid.position.set(-2.35, 1.7, 1.38);
  structure.add(barnDoorVoid);

  const barnDoor = makeInkedMesh(
    new THREE.BoxGeometry(2.12, 2.32, 0.1),
    palette.woodWarm,
    palette,
    { name: 'Workshop_Sliding_Barn_Door' },
  );
  barnDoor.position.set(-2.35, 1.7, 1.46);
  details.add(barnDoor);
  piece.animatedShoji.push({ mesh: barnDoor, closedX: -2.35, openOffsetX: -1.85 });

  // Barn pitched kawara roof
  const barnRoof = createRoofAssembly(palette, {
    baseW: 7.0,
    baseD: 5.4,
    ridgeW: 5.5,
    ridgeD: 0.28,
    height: 1.75,
    eaveFlare: 0.22,
    withGableInfill: true,
    name: 'Workshop_Barn_Roof',
  });
  barnRoof.position.set(-2.35, 3.65, -0.85);
  roof.add(barnRoof);

  // Right Open-Sided Blacksmith Forge Shelter (x = 1.45..4.05 -> shedRoof right edge at 4.55, clear of chimney!)
  for (const px of [1.45, 4.05]) {
    for (const pz of [-2.55, 0.85]) {
      const post = createTimberPillar(palette, 3.1, 0.15, palette.woodDark, true);
      post.position.set(px, 0.2, pz);
      structure.add(post);
    }
  }
  for (const sz of [-2.55, 0.85]) {
    const tieX = makeInkedMesh(new THREE.BoxGeometry(2.75, 0.2, 0.2), palette.woodDark, palette);
    tieX.position.set(2.75, 3.22, sz);
    structure.add(tieX);
  }
  for (const px of [1.45, 4.05]) {
    const tieZ = makeInkedMesh(new THREE.BoxGeometry(0.2, 0.2, 3.55), palette.woodDark, palette);
    tieZ.position.set(px, 3.22, -0.85);
    structure.add(tieZ);
  }
  const shedRoof = createRoofAssembly(palette, {
    baseW: 3.6,
    baseD: 4.5,
    ridgeW: 2.2,
    ridgeD: 0.24,
    height: 1.25,
    eaveFlare: 0.18,
  });
  shedRoof.position.set(2.75, 3.25, -0.85);
  roof.add(shedRoof);

  // Stone Blacksmith Hearth, Glowing Coals, Iron Smoke Hood & Exterior Chimney (clear outside shedRoof!)
  const hearth = makeInkedMesh(
    new THREE.BoxGeometry(1.38, 1.25, 1.48),
    palette.stoneDark,
    palette,
    { name: 'Blacksmith_Stone_Hearth' },
  );
  hearth.position.set(4.32, 0.825, -1.15);
  structure.add(hearth);

  const coals = makeInkedMesh(
    new THREE.BoxGeometry(0.84, 0.18, 0.78),
    palette.huecoCeroCrimson,
    palette,
    { noEdges: true },
  );
  coals.position.set(4.18, 1.48, -1.15);
  details.add(coals);

  // Iron smoke hood & side flue duct venting horizontally into exterior chimney below roof eave
  const smokeHood = makeInkedMesh(
    new THREE.ConeGeometry(0.68, 0.82, 4),
    palette.metalIron,
    palette,
    { name: 'Blacksmith_Smoke_Hood' },
  );
  smokeHood.rotation.y = Math.PI / 4;
  smokeHood.position.set(4.18, 2.38, -1.15);
  structure.add(smokeHood);

  const flueDuct = makeInkedMesh(
    new THREE.BoxGeometry(0.82, 0.46, 0.58),
    palette.metalIron,
    palette,
    { subtleEdges: true },
  );
  flueDuct.position.set(4.62, 2.66, -1.15);
  structure.add(flueDuct);

  // Exterior Stone Chimney (x = 4.69..5.55, strictly outside shedRoof +X eave at 4.55)
  const chimneyBase = makeInkedMesh(
    new THREE.BoxGeometry(1.02, 0.72, 1.02),
    palette.stoneDark,
    palette,
  );
  chimneyBase.position.set(5.12, 0.56, -1.15);
  foundation.add(chimneyBase);

  const chimney = makeInkedMesh(
    new THREE.BoxGeometry(0.86, 4.45, 0.86),
    palette.stone,
    palette,
    { name: 'Blacksmith_Exterior_Chimney' },
  );
  chimney.position.set(5.12, 0.92 + 2.225, -1.15);
  structure.add(chimney);

  const chimneyCollar = makeInkedMesh(
    new THREE.BoxGeometry(0.98, 0.2, 0.98),
    palette.stoneDark,
    palette,
  );
  chimneyCollar.position.set(5.12, 5.22, -1.15);
  structure.add(chimneyCollar);

  for (const cx of [-0.34, 0.34]) {
    for (const cz of [-0.34, 0.34]) {
      const fluePier = makeInkedMesh(
        new THREE.BoxGeometry(0.14, 0.24, 0.14),
        palette.stoneDark,
        palette,
        { subtleEdges: true },
      );
      fluePier.position.set(5.12 + cx, 5.4, -1.15 + cz);
      structure.add(fluePier);
    }
  }

  const chimneyCap = makeInkedMesh(
    new THREE.ConeGeometry(0.76, 0.34, 4),
    palette.roofRidge,
    palette,
  );
  chimneyCap.rotation.y = Math.PI / 4;
  chimneyCap.position.set(5.12, 5.64, -1.15);
  roof.add(chimneyCap);

  // Sculpted 3-part Iron Anvil seated on rugged timber stump + water quench barrel
  const anvilStump = makeInkedMesh(
    new THREE.CylinderGeometry(0.36, 0.42, 0.68, 8),
    palette.bark,
    palette,
  );
  anvilStump.position.set(2.58, 0.54, -0.45);
  details.add(anvilStump);

  const anvilFoot = makeInkedMesh(
    new THREE.BoxGeometry(0.46, 0.14, 0.34),
    palette.metalIron,
    palette,
  );
  anvilFoot.position.set(2.58, 0.95, -0.45);
  details.add(anvilFoot);

  const anvilBody = makeInkedMesh(
    new THREE.BoxGeometry(0.74, 0.24, 0.3),
    palette.metalIron,
    palette,
    { name: 'Blacksmith_Anvil' },
  );
  anvilBody.position.set(2.58, 1.12, -0.45);
  details.add(anvilBody);

  const quenchTub = makeInkedMesh(
    new THREE.CylinderGeometry(0.32, 0.28, 0.54, 10),
    palette.woodWarm,
    palette,
  );
  quenchTub.position.set(3.28, 0.47, 0.15);
  details.add(quenchTub);

  const quenchWater = makeInkedMesh(
    new THREE.CylinderGeometry(0.26, 0.26, 0.56, 10),
    palette.water,
    palette,
    { noEdges: true },
  );
  quenchWater.position.set(3.28, 0.48, 0.15);
  details.add(quenchWater);

  // Stacked Sawn Lumber Planks & Timber Bearers in front yard
  for (const bx of [1.85, 3.85]) {
    const bearer = makeInkedMesh(
      new THREE.BoxGeometry(0.22, 0.14, 1.05),
      palette.woodDark,
      palette,
    );
    bearer.position.set(bx, 0.27, 2.35);
    details.add(bearer);
  }
  for (let i = 0; i < 3; i++) {
    const plank = makeInkedMesh(
      new THREE.BoxGeometry(3.2, 0.22, 0.92),
      i % 2 === 0 ? palette.woodWarm : palette.woodDark,
      palette,
      { name: 'Workshop_Lumber_Stack' },
    );
    plank.position.set(2.85, 0.44 + i * 0.23, 2.35);
    details.add(plank);
  }

  return piece;
}

/**
 * 50. RUKONGAI TRAVELER'S RYOKAN INN (3x2 cells = 12m x 8m, H ~8.6m)
 * Grand two-story Edo wooden hostel & inn with U-wing courtyard entry, upper balcony
 * gallery, glowing paper shoji guest rooms, warm hanging festival lanterns, and double-tier roof.
 */
function buildRukongaiRyokanInn(palette: SoulSocietyMaterialPalette): BuiltKitPiece {
  const piece = createEmptyRukongaiPiece('rukongaiRyokanInn');
  const { foundation, structure, details, roof } = piece.layers;

  const ground = makeInkedMesh(
    new THREE.BoxGeometry(11.85, 0.24, 7.85),
    palette.stone,
    palette,
    { subtleEdges: true },
  );
  ground.position.y = 0.12;
  foundation.add(ground);

  const podium = createIshigakiPlinth(palette, 11.2, 6.2, 0.58, 0.16, 'Ryokan_Stone_Podium');
  podium.position.set(0, 0.24, -0.55);
  foundation.add(podium);

  // First-floor main Ryokan lobby & 360-degree timber framing + windows
  const firstFloor = makeInkedMesh(
    new THREE.BoxGeometry(10.5, 2.95, 5.2),
    palette.rukongaiOlive,
    palette,
    { name: 'Ryokan_Ground_Lobby' },
  );
  firstFloor.position.set(0, 0.82 + 1.475, -0.55);
  structure.add(firstFloor);

  addTimberWallFrame(structure, palette, {
    cx: 0,
    cz: -0.55,
    baseY: 0.82,
    w: 10.5,
    h: 2.95,
    d: 5.2,
    waistRatio: 0.36,
    postSize: 0.18,
    withMidX: true,
    withMidZ: true,
  });

  for (const fx of [-3.4, 3.4]) {
    addFramedKoshiWindow(details, palette, {
      x: fx,
      y: 2.32,
      z: 2.08,
      w: 1.55,
      h: 1.15,
    });
  }
  for (const bx of [-3.4, 0, 3.4]) {
    addFramedKoshiWindow(details, palette, {
      x: bx,
      y: 2.32,
      z: -3.18,
      w: 1.55,
      h: 1.15,
      rotY: Math.PI,
    });
  }
  for (const sx of [-1, 1]) {
    addFramedKoshiWindow(details, palette, {
      x: sx * 5.28,
      y: 2.32,
      z: -0.55,
      w: 1.8,
      h: 1.15,
      rotY: sx * (Math.PI / 2),
    });
  }

  // Glowing lobby welcome entrance & animated twin sliding shoji doors
  const lobbyGlow = makeInkedMesh(
    new THREE.BoxGeometry(3.15, 2.15, 0.14),
    palette.lanternGlow,
    palette,
    { noEdges: true },
  );
  lobbyGlow.position.set(0, 1.9, 2.02);
  structure.add(lobbyGlow);

  for (const [cx, off] of [
    [-0.78, -1.25],
    [0.78, 1.25],
  ] as const) {
    const shoji = makeInkedMesh(
      new THREE.BoxGeometry(1.52, 2.15, 0.09),
      palette.shoji,
      palette,
      { name: 'Ryokan_Entrance_Shoji' },
    );
    shoji.position.set(cx, 1.9, 2.1);
    details.add(shoji);
    piece.animatedShoji.push({ mesh: shoji, closedX: cx, openOffsetX: off });
  }

  // Split noren welcome banners & stone entrance steps
  for (const nx of [-0.72, 0, 0.72]) {
    const noren = makeInkedMesh(
      new THREE.BoxGeometry(0.62, 0.74, 0.08),
      palette.karakuraBlue,
      palette,
    );
    noren.position.set(nx, 2.75, 2.22);
    details.add(noren);
  }

  const entryStep = makeInkedMesh(
    new THREE.BoxGeometry(3.6, 0.32, 1.15),
    palette.stoneDark,
    palette,
  );
  entryStep.position.set(0, 0.4, 2.55);
  foundation.add(entryStep);

  // First-floor eave skirt roof wrapping around the Ryokan
  const lowerRoof = createRoofAssembly(palette, {
    baseW: 11.55,
    baseD: 6.35,
    ridgeW: 9.6,
    ridgeD: 4.5,
    height: 0.78,
    eaveFlare: 0.2,
    isSkirt: true,
    name: 'Ryokan_Lower_Skirt_Roof',
  });
  lowerRoof.position.set(0, 3.74, -0.55);
  roof.add(lowerRoof);

  // Second-floor guest quarters with cantilevered wooden balcony rail & 360-degree guest windows
  const secondFloor = makeInkedMesh(
    new THREE.BoxGeometry(8.85, 2.45, 4.15),
    palette.plaster,
    palette,
    { name: 'Ryokan_Upper_Guest_Floor' },
  );
  secondFloor.position.set(0, 4.25 + 1.225, -0.55);
  structure.add(secondFloor);

  addTimberWallFrame(structure, palette, {
    cx: 0,
    cz: -0.55,
    baseY: 4.25,
    w: 8.85,
    h: 2.45,
    d: 4.15,
    waistRatio: 0.16,
    postSize: 0.16,
    withMidX: true,
    withMidZ: false,
  });

  const balconyDeck = makeInkedMesh(
    new THREE.BoxGeometry(9.35, 0.16, 0.95),
    palette.woodWarm,
    palette,
  );
  balconyDeck.position.set(0, 4.32, 1.85);
  structure.add(balconyDeck);

  // Cantilevered wooden joists supporting balconyDeck
  for (const jx of [-4.2, -2.1, 0, 2.1, 4.2]) {
    const joist = makeInkedMesh(
      new THREE.BoxGeometry(0.16, 0.22, 0.85),
      palette.woodDark,
      palette,
      { subtleEdges: true },
    );
    joist.position.set(jx, 4.14, 1.8);
    structure.add(joist);
  }

  const balconyRail = makeInkedMesh(
    new THREE.BoxGeometry(9.35, 0.12, 0.12),
    palette.woodDark,
    palette,
  );
  balconyRail.position.set(0, 4.98, 2.28);
  details.add(balconyRail);

  for (const px of [-4.55, -2.28, 0, 2.28, 4.55]) {
    const post = makeInkedMesh(
      new THREE.BoxGeometry(0.12, 0.68, 0.12),
      palette.woodDark,
      palette,
      { subtleEdges: true },
    );
    post.position.set(px, 4.68, 2.28);
    details.add(post);
  }

  for (const wx of [-3.1, -1.05, 1.05, 3.1]) {
    addFramedKoshiWindow(details, palette, {
      x: wx,
      y: 5.45,
      z: 1.56,
      w: 1.38,
      h: 1.48,
    });
  }
  for (const bx of [-2.4, 0, 2.4]) {
    addFramedKoshiWindow(details, palette, {
      x: bx,
      y: 5.48,
      z: -2.65,
      w: 1.35,
      h: 1.15,
      rotY: Math.PI,
    });
  }
  for (const sx of [-1, 1]) {
    addFramedKoshiWindow(details, palette, {
      x: sx * 4.45,
      y: 5.48,
      z: -0.55,
      w: 1.55,
      h: 1.15,
      rotY: sx * (Math.PI / 2),
    });
  }

  // Hanging warm chochin festival lanterns anchored cleanly into lowerRoof eaves
  for (const lx of [-4.2, -2.15, 2.15, 4.2]) {
    const hanger = makeInkedMesh(
      new THREE.CylinderGeometry(0.025, 0.025, 0.42, 6),
      palette.metalIron,
      palette,
      { noEdges: true },
    );
    hanger.position.set(lx, 3.62, 2.38);
    details.add(hanger);

    const lantern = makeInkedMesh(
      new THREE.CylinderGeometry(0.22, 0.22, 0.52, 8),
      palette.lanternGlow,
      palette,
      { subtleEdges: true },
    );
    lantern.position.set(lx, 3.2, 2.38);
    details.add(lantern);
  }

  // Grand crowning kawara inn roof with ornamental finials
  const upperRoof = createRoofAssembly(palette, {
    baseW: 10.45,
    baseD: 5.55,
    ridgeW: 7.8,
    ridgeD: 0.34,
    height: 1.95,
    eaveFlare: 0.3,
    withGableInfill: true,
    withGoldFinials: true,
    name: 'Ryokan_Main_Roof',
  });
  upperRoof.position.set(0, 6.68, -0.55);
  roof.add(upperRoof);

  return piece;
}

/**
 * 51. RUKONGAI THATCHED FARMHOUSE — KAYABUKI MINKA (3x2 cells = 12m x 8m, H ~7.2m)
 * Iconic outer-Rukongai rural Edo farmhouse with steep thick golden-straw kayabuki roof,
 * crossed bamboo ridge spars (umagi), olive mud-plaster walls, raised engawa veranda,
 * animated sliding shoji, firewood stack, fenced vegetable garden plot, and ferns.
 */
function buildRukongaiThatchFarmhouse(palette: SoulSocietyMaterialPalette): BuiltKitPiece {
  const piece = createEmptyRukongaiPiece('rukongaiThatchFarmhouse');
  const { foundation, structure, details, roof } = piece.layers;

  // Compacted Rukongai ochre dirt farmyard lot
  const yard = makeInkedMesh(
    new THREE.BoxGeometry(11.9, 0.2, 7.9),
    palette.rukongaiDirt,
    palette,
    { name: 'Minka_Dirt_Farmyard', subtleEdges: true },
  );
  yard.position.y = 0.1;
  foundation.add(yard);

  // Raised fieldstone foundation plinth under the farmhouse (shifted left for garden plot on +X)
  const plinth = createIshigakiPlinth(palette, 7.8, 5.4, 0.48, 0.12, 'Minka_Fieldstone_Base');
  plinth.position.set(-1.6, 0.2, -0.5);
  foundation.add(plinth);

  // Main mud-daub tsuchikabe farmhouse walls
  const body = makeInkedMesh(
    new THREE.BoxGeometry(7.1, 2.75, 4.65),
    palette.rukongaiOlive,
    palette,
    { name: 'Minka_MudPlaster_Walls' },
  );
  body.position.set(-1.6, 0.68 + 1.375, -0.55);
  structure.add(body);

  // Lower dark cedar weatherboarding protecting the base of the mud walls
  const wainscot = makeInkedMesh(
    new THREE.BoxGeometry(7.22, 0.95, 4.76),
    palette.woodDark,
    palette,
    { subtleEdges: true },
  );
  wainscot.position.set(-1.6, 0.68 + 0.475, -0.55);
  structure.add(wainscot);

  addTimberWallFrame(structure, palette, {
    cx: -1.6,
    cz: -0.55,
    baseY: 0.68,
    w: 7.1,
    h: 2.75,
    d: 4.65,
    waistRatio: 0.35,
    postSize: 0.18,
    withMidX: true,
    withMidZ: true,
  });

  // Raised front wooden engawa veranda porch with corner posts & stone step
  const engawa = makeInkedMesh(
    new THREE.BoxGeometry(7.2, 0.24, 1.2),
    palette.woodWarm,
    palette,
    { name: 'Minka_Engawa_Veranda' },
  );
  engawa.position.set(-1.6, 0.72, 2.28);
  foundation.add(engawa);

  for (const px of [-4.9, -2.7, -0.5, 1.7]) {
    const leg = makeInkedMesh(
      new THREE.BoxGeometry(0.18, 0.56, 0.18),
      palette.stoneDark,
      palette,
      { subtleEdges: true },
    );
    leg.position.set(px, 0.38, 2.72);
    foundation.add(leg);

    const porchPost = createTimberPillar(palette, 2.76, 0.11, palette.woodDark, true);
    porchPost.position.set(px, 0.84, 2.72);
    structure.add(porchPost);
  }

  const porchBeam = makeInkedMesh(
    new THREE.BoxGeometry(7.2, 0.18, 0.2),
    palette.woodDark,
    palette,
    { subtleEdges: true },
  );
  porchBeam.position.set(-1.6, 3.48, 2.72);
  structure.add(porchBeam);

  // Entry stepping stone onto veranda
  const stepStone = makeInkedMesh(
    new THREE.BoxGeometry(1.7, 0.26, 0.78),
    palette.stone,
    palette,
  );
  stepStone.position.set(-1.6, 0.33, 3.16);
  foundation.add(stepStone);

  // Warm backlit interior + animated twin sliding shoji farmhouse doors
  const hearthGlow = makeInkedMesh(
    new THREE.BoxGeometry(2.85, 2.05, 0.14),
    palette.lanternGlow,
    palette,
    { noEdges: true },
  );
  hearthGlow.position.set(-1.6, 1.82, 1.74);
  structure.add(hearthGlow);

  for (const [cx, off] of [
    [-2.32, -1.05],
    [-0.88, 1.05],
  ] as const) {
    const shoji = makeInkedMesh(
      new THREE.BoxGeometry(1.38, 2.02, 0.09),
      palette.shoji,
      palette,
      { name: 'Minka_Sliding_Shoji' },
    );
    shoji.position.set(cx, 1.82, 1.82);
    details.add(shoji);
    piece.animatedShoji.push({ mesh: shoji, closedX: cx, openOffsetX: off });
  }

  // Side & rear wooden koshi lattice windows
  addFramedKoshiWindow(details, palette, { x: -4.05, y: 2.15, z: 1.8, w: 1.25, h: 1.02 });
  addFramedKoshiWindow(details, palette, { x: 0.85, y: 2.15, z: 1.8, w: 1.25, h: 1.02 });
  addFramedKoshiWindow(details, palette, { x: -3.4, y: 2.15, z: -2.9, w: 1.4, h: 1.02, rotY: Math.PI });
  addFramedKoshiWindow(details, palette, { x: 0.2, y: 2.15, z: -2.9, w: 1.4, h: 1.02, rotY: Math.PI });
  addFramedKoshiWindow(details, palette, { x: -5.18, y: 2.15, z: -0.55, w: 1.65, h: 1.02, rotY: -Math.PI / 2 });
  addFramedKoshiWindow(details, palette, { x: 1.98, y: 2.15, z: -0.55, w: 1.65, h: 1.02, rotY: Math.PI / 2 });

  // Hanging drying persimmon/radish garlands beneath the front eave beam
  for (let i = 0; i < 5; i++) {
    const gx = -4.25 + i * 0.34;
    const cord = makeInkedMesh(
      new THREE.CylinderGeometry(0.02, 0.02, 0.62, 5),
      palette.woodWarm,
      palette,
      { noEdges: true },
    );
    cord.position.set(gx, 3.12, 2.72);
    details.add(cord);

    const fruit = makeInkedMesh(
      new THREE.SphereGeometry(0.11, 7, 6),
      i % 2 === 0 ? palette.karakuraOrange : palette.plaster,
      palette,
      { subtleEdges: true },
    );
    fruit.position.set(gx, 2.86, 2.72);
    details.add(fruit);
  }

  // Warm hanging paper porch lantern & engawa veranda tea set + zabuton cushions
  const porchCord = makeInkedMesh(
    new THREE.CylinderGeometry(0.02, 0.02, 0.34, 5),
    palette.metalIron,
    palette,
    { noEdges: true },
  );
  porchCord.position.set(0.85, 3.24, 2.72);
  details.add(porchCord);
  const porchLantern = makeInkedMesh(
    new THREE.CylinderGeometry(0.16, 0.16, 0.38, 8),
    palette.lanternGlow,
    palette,
    { name: 'Minka_Porch_Lantern', subtleEdges: true },
  );
  porchLantern.position.set(0.85, 2.94, 2.72);
  details.add(porchLantern);
  for (const capY of [3.14, 2.74]) {
    const lCap = makeInkedMesh(
      new THREE.CylinderGeometry(0.18, 0.18, 0.05, 8),
      palette.woodDark,
      palette,
      { noEdges: true },
    );
    lCap.position.set(0.85, capY, 2.72);
    details.add(lCap);
  }

  // Engawa tea tray, ceramic teapot, teacups & crimson zabuton cushions
  const teaTray = makeInkedMesh(
    new THREE.BoxGeometry(0.64, 0.06, 0.44),
    palette.woodDark,
    palette,
    { subtleEdges: true },
  );
  teaTray.position.set(0.55, 0.87, 2.26);
  details.add(teaTray);
  const teaPot = makeInkedMesh(
    new THREE.CylinderGeometry(0.09, 0.11, 0.16, 8),
    palette.stoneDark,
    palette,
    { subtleEdges: true },
  );
  teaPot.position.set(0.45, 0.98, 2.24);
  details.add(teaPot);
  for (const [cx, cz] of [
    [0.68, 2.18],
    [0.7, 2.34],
  ] as const) {
    const cup = makeInkedMesh(
      new THREE.CylinderGeometry(0.045, 0.038, 0.08, 7),
      palette.plaster,
      palette,
      { noEdges: true },
    );
    cup.position.set(cx, 0.94, cz);
    details.add(cup);
  }
  for (const zx of [-0.08, 1.18]) {
    const cushion = makeInkedMesh(
      new THREE.BoxGeometry(0.46, 0.08, 0.46),
      palette.lacquerAccent,
      palette,
      { subtleEdges: true },
    );
    cushion.position.set(zx, 0.88, 2.26);
    details.add(cushion);
  }

  // Steep, thick Japanese Kayabuki thatched hip-and-gable roof covering house + veranda
  const thatchRoof = createRoofAssembly(palette, {
    baseW: 8.65,
    baseD: 6.9,
    ridgeW: 5.2,
    ridgeD: 0.42,
    height: 3.15,
    eaveFlare: 0.14,
    withGableInfill: true,
    roofMat: palette.rukongaiThatch,
    ridgeMat: palette.woodDark,
    name: 'Minka_Kayabuki_ThatchRoof',
  });
  thatchRoof.position.set(-1.6, 3.4, 0.08);
  roof.add(thatchRoof);

  // Iconic crossed bamboo ridge spars (umagi / chigi) & horizontal clamping pole (osae-buchi)
  for (const sx of [-2.1, -0.7, 0.7, 2.1]) {
    for (const side of [-1, 1]) {
      const spar = makeInkedMesh(
        new THREE.CylinderGeometry(0.065, 0.075, 1.35, 6),
        palette.woodWarm,
        palette,
        { name: 'Thatch_Ridge_Spar', subtleEdges: true },
      );
      spar.position.set(-1.6 + sx, 6.72, 0.08 + side * 0.24);
      spar.rotation.x = side * 0.56;
      roof.add(spar);
    }
    const knot = makeInkedMesh(
      new THREE.BoxGeometry(0.18, 0.14, 0.24),
      palette.woodDark,
      palette,
      { noEdges: true },
    );
    knot.position.set(-1.6 + sx, 6.98, 0.08);
    roof.add(knot);
  }
  const ridgePole = makeInkedMesh(
    new THREE.CylinderGeometry(0.07, 0.07, 5.1, 7),
    palette.woodWarm,
    palette,
    { subtleEdges: true },
  );
  ridgePole.rotation.z = Math.PI / 2;
  ridgePole.position.set(-1.6, 7.06, 0.08);
  roof.add(ridgePole);

  // Right-side rural vegetable plot enclosed by woven bamboo takegaki fence (x = 2.4..5.55)
  const gardenBed = makeInkedMesh(
    new THREE.BoxGeometry(3.15, 0.18, 5.2),
    palette.rukongaiSoil,
    palette,
    { name: 'Minka_Vegetable_Plot', subtleEdges: true },
  );
  gardenBed.position.set(3.95, 0.26, -0.2);
  foundation.add(gardenBed);

  // Cultivated rich-earth soil furrows with layered leafy cabbages & white-rooted daikon radishes
  for (let r = 0; r < 4; r++) {
    const rz = -2.0 + r * 1.2;
    const furrow = makeInkedMesh(
      new THREE.BoxGeometry(2.65, 0.14, 0.48),
      palette.rukongaiSoil,
      palette,
      { subtleEdges: true },
    );
    furrow.position.set(3.95, 0.39, rz);
    details.add(furrow);

    for (let c = 0; c < 4; c++) {
      const cx = 2.98 + c * 0.64;
      if (r % 2 === 0) {
        // Multi-ring sculpted cabbage rosette
        const core = makeInkedMesh(
          new THREE.DodecahedronGeometry(0.14, 0),
          palette.karakuraLeafBright,
          palette,
          { subtleEdges: true },
        );
        core.scale.set(1.05, 0.82, 1.05);
        core.position.set(cx, 0.54, rz);
        details.add(core);
        for (let l = 0; l < 4; l++) {
          const ang = (l / 4) * Math.PI * 2 + c * 0.6;
          const leaf = makeInkedMesh(
            new THREE.BoxGeometry(0.24, 0.06, 0.16),
            palette.karakuraLeaf,
            palette,
            { noEdges: true },
          );
          leaf.position.set(cx + Math.cos(ang) * 0.15, 0.5, rz + Math.sin(ang) * 0.15);
          leaf.rotation.y = -ang;
          leaf.rotation.z = 0.28;
          details.add(leaf);
        }
      } else {
        // White daikon radish shoulder peeking out of tilled soil + fanned green leaf plumes
        const root = makeInkedMesh(
          new THREE.CylinderGeometry(0.085, 0.06, 0.2, 7),
          palette.plaster,
          palette,
          { subtleEdges: true },
        );
        root.position.set(cx, 0.5, rz);
        details.add(root);
        for (let l = 0; l < 3; l++) {
          const ang = (l / 3) * Math.PI * 2 + r * 0.7;
          const plume = makeInkedMesh(
            new THREE.BoxGeometry(0.08, 0.32, 0.16),
            l === 0 ? palette.karakuraLeafBright : palette.karakuraLeaf,
            palette,
            { noEdges: true },
          );
          plume.position.set(cx + Math.cos(ang) * 0.07, 0.68, rz + Math.sin(ang) * 0.07);
          plume.rotation.y = -ang;
          plume.rotation.z = -0.34;
          details.add(plume);
        }
      }
    }
  }

  // Bamboo garden trellis & climbing vine along back garden border + watering bucket & hoe
  for (const tx of [2.85, 4.0, 5.15]) {
    const tPost = makeInkedMesh(
      new THREE.CylinderGeometry(0.04, 0.045, 1.65, 6),
      palette.woodWarm,
      palette,
      { subtleEdges: true },
    );
    tPost.position.set(tx, 1.12, -2.55);
    structure.add(tPost);
  }
  for (const ty of [0.88, 1.38, 1.82]) {
    const tRail = makeInkedMesh(
      new THREE.CylinderGeometry(0.03, 0.03, 2.45, 5),
      palette.woodWarm,
      palette,
      { noEdges: true },
    );
    tRail.rotation.z = Math.PI / 2;
    tRail.position.set(4.0, ty, -2.55);
    details.add(tRail);
  }
  for (const [vx, vy] of [
    [3.15, 1.28],
    [3.68, 1.56],
    [4.28, 1.18],
    [4.78, 1.52],
  ] as const) {
    const vine = makeInkedMesh(
      new THREE.DodecahedronGeometry(0.2, 0),
      palette.karakuraLeaf,
      palette,
      { subtleEdges: true },
    );
    vine.scale.set(1.25, 0.85, 0.55);
    vine.position.set(vx, vy, -2.48);
    details.add(vine);
  }

  const waterPail = makeInkedMesh(
    new THREE.CylinderGeometry(0.22, 0.18, 0.36, 8),
    palette.woodWarm,
    palette,
    { subtleEdges: true },
  );
  waterPail.position.set(2.72, 0.52, 2.28);
  details.add(waterPail);
  const hoeHandle = makeInkedMesh(
    new THREE.CylinderGeometry(0.03, 0.03, 1.48, 5),
    palette.woodDark,
    palette,
    { noEdges: true },
  );
  hoeHandle.position.set(3.25, 0.92, 2.52);
  hoeHandle.rotation.x = 0.24;
  hoeHandle.rotation.z = -0.18;
  details.add(hoeHandle);
  const hoeBlade = makeInkedMesh(
    new THREE.BoxGeometry(0.22, 0.24, 0.05),
    palette.metalIron,
    palette,
    { subtleEdges: true },
  );
  hoeBlade.position.set(3.38, 0.38, 2.34);
  hoeBlade.rotation.x = -0.65;
  details.add(hoeBlade);

  // Woven bamboo fence framing east & south garden edges with dark twine lashing ties
  const fencePosts: Array<[number, number]> = [
    [5.62, -2.95],
    [5.62, -1.0],
    [5.62, 0.95],
    [5.62, 2.75],
    [3.95, 2.75],
    [2.38, 2.75],
  ];
  for (const [fx, fz] of fencePosts) {
    const post = makeInkedMesh(
      new THREE.CylinderGeometry(0.065, 0.075, 1.18, 6),
      palette.woodDark,
      palette,
    );
    post.position.set(fx, 0.78, fz);
    structure.add(post);
  }
  const eastRailTop = makeInkedMesh(new THREE.BoxGeometry(0.09, 0.1, 5.78), palette.woodWarm, palette);
  eastRailTop.position.set(5.62, 1.16, -0.1);
  details.add(eastRailTop);
  const eastRailMid = eastRailTop.clone();
  eastRailMid.position.y = 0.68;
  details.add(eastRailMid);

  const southRailTop = makeInkedMesh(new THREE.BoxGeometry(3.32, 0.1, 0.09), palette.woodWarm, palette);
  southRailTop.position.set(4.0, 1.16, 2.75);
  details.add(southRailTop);
  const southRailMid = southRailTop.clone();
  southRailMid.position.y = 0.68;
  details.add(southRailMid);

  // Firewood log rack tucked under left side wall + woodland ferns
  for (let row = 0; row < 3; row++) {
    for (let col = 0; col < 3; col++) {
      const log = makeInkedMesh(
        new THREE.CylinderGeometry(0.11, 0.11, 1.25, 6),
        palette.bark,
        palette,
        { subtleEdges: true },
      );
      log.rotation.x = Math.PI / 2;
      log.position.set(-5.38, 0.34 + row * 0.21, -1.6 + col * 0.25);
      details.add(log);
    }
  }

  addWoodlandFernCluster(details, palette, { x: -5.3, y: 0.2, z: 2.35, scale: 0.88, fronds: 7, seed: 911 });
  addWoodlandFernCluster(details, palette, { x: 5.1, y: 0.2, z: 3.15, scale: 0.78, fronds: 6, seed: 912 });
  addWoodlandFernCluster(details, palette, { x: 2.65, y: 0.2, z: -3.25, scale: 0.85, fronds: 6, seed: 913 });

  return piece;
}

/**
 * 52. RUKONGAI WATERWHEEL GRAIN MILL & STREAM (3x2 cells = 12m x 8m, H ~6.6m)
 * Picturesque rural Rukongai river mill featuring a stone-walled canal millrace,
 * large 12-spoke wooden waterwheel dipping into flowing blue water, elevated water sluice,
 * thatched timber millhouse with animated sliding door, stacked straw rice bales, and ferns.
 */
function buildRukongaiWaterwheelMill(palette: SoulSocietyMaterialPalette): BuiltKitPiece {
  const piece = createEmptyRukongaiPiece('rukongaiWaterwheelMill');
  const { foundation, structure, details, roof } = piece.layers;

  // Compacted dirt mill bank on left/front (x = -6..+2.2) + stone-lined millrace stream on right (x = +2.2..+6.0)
  const bankPad = makeInkedMesh(
    new THREE.BoxGeometry(8.4, 0.44, 7.92),
    palette.rukongaiDirt,
    palette,
    { name: 'Mill_Earthen_Bank', subtleEdges: true },
  );
  bankPad.position.set(-1.76, 0.22, 0);
  foundation.add(bankPad);

  // Stone quay retaining wall lining the west edge of the millrace stream
  const quayWall = makeInkedMesh(
    new THREE.BoxGeometry(0.55, 0.68, 7.92),
    palette.stone,
    palette,
    { name: 'Millrace_Stone_Quay' },
  );
  quayWall.position.set(2.38, 0.34, 0);
  foundation.add(quayWall);

  // Far east stone embankment keeping the millrace bounded cleanly within the 12x8m lot
  const eastBank = makeInkedMesh(
    new THREE.BoxGeometry(0.92, 0.56, 7.92),
    palette.stoneDark,
    palette,
    { name: 'Millrace_East_Bank' },
  );
  eastBank.position.set(5.5, 0.28, 0);
  foundation.add(eastBank);

  // Flowing blue Rukongai millstream bed & surface
  const streamBed = makeInkedMesh(
    new THREE.BoxGeometry(2.72, 0.14, 7.92),
    palette.stoneDark,
    palette,
    { noEdges: true },
  );
  streamBed.position.set(3.88, 0.07, 0);
  foundation.add(streamBed);

  const streamWater = makeInkedMesh(
    new THREE.BoxGeometry(2.68, 0.16, 7.92),
    palette.water,
    palette,
    { name: 'Millrace_Flowing_Water', noEdges: true },
  );
  streamWater.position.set(3.88, 0.22, 0);
  foundation.add(streamWater);

  // Stone foundation under timber millhouse (x = -4.6..+1.9)
  const millPlinth = createIshigakiPlinth(palette, 6.4, 5.1, 0.48, 0.12, 'Mill_Stone_Plinth');
  millPlinth.position.set(-1.15, 0.44, -0.55);
  foundation.add(millPlinth);

  // Rustic dark-timber & sage-plaster grain millhouse body
  const millBody = makeInkedMesh(
    new THREE.BoxGeometry(5.85, 3.05, 4.45),
    palette.woodWarm,
    palette,
    { name: 'Watermill_House_Body' },
  );
  millBody.position.set(-1.15, 0.92 + 1.525, -0.55);
  structure.add(millBody);

  const upperPlaster = makeInkedMesh(
    new THREE.BoxGeometry(5.92, 1.15, 4.52),
    palette.rukongaiOlive,
    palette,
    { subtleEdges: true },
  );
  upperPlaster.position.set(-1.15, 3.38, -0.55);
  structure.add(upperPlaster);

  addTimberWallFrame(structure, palette, {
    cx: -1.15,
    cz: -0.55,
    baseY: 0.92,
    w: 5.85,
    h: 3.05,
    d: 4.45,
    waistRatio: 0.62,
    postSize: 0.18,
    withMidX: true,
    withMidZ: true,
  });

  // Animated sliding wooden grain-door on front facade (+Z) & stone loading stoop
  const doorVoid = makeInkedMesh(
    new THREE.BoxGeometry(1.75, 2.08, 0.14),
    palette.roofRidge,
    palette,
    { noEdges: true },
  );
  doorVoid.position.set(-0.35, 1.98, 1.66);
  structure.add(doorVoid);

  const millDoor = makeInkedMesh(
    new THREE.BoxGeometry(1.68, 2.04, 0.1),
    palette.woodDark,
    palette,
    { name: 'Mill_Sliding_Door' },
  );
  millDoor.position.set(-0.35, 1.98, 1.74);
  details.add(millDoor);
  piece.animatedShoji.push({ mesh: millDoor, closedX: -0.35, openOffsetX: -1.35 });

  const stoop = makeInkedMesh(
    new THREE.BoxGeometry(2.2, 0.46, 0.95),
    palette.stone,
    palette,
  );
  stoop.position.set(-0.35, 0.67, 2.18);
  foundation.add(stoop);

  // Pitched wooden hisashi awning shading the grain loading doorway + twin knee brackets
  const doorAwning = makeInkedMesh(
    new THREE.BoxGeometry(2.45, 0.12, 0.96),
    palette.woodDark,
    palette,
    { name: 'Mill_Door_Awning' },
  );
  doorAwning.position.set(-0.35, 3.22, 2.08);
  doorAwning.rotation.x = 0.28;
  roof.add(doorAwning);
  for (const bx of [-1.25, 0.55]) {
    const bracket = makeInkedMesh(
      new THREE.BoxGeometry(0.12, 0.55, 0.12),
      palette.woodDark,
      palette,
      { subtleEdges: true },
    );
    bracket.position.set(bx, 2.94, 1.92);
    bracket.rotation.x = 0.65;
    structure.add(bracket);
  }

  // Framed koshi windows on front-left, rear, and west side
  addFramedKoshiWindow(details, palette, { x: -2.65, y: 2.28, z: 1.7, w: 1.32, h: 1.04 });
  addFramedKoshiWindow(details, palette, { x: -2.55, y: 2.28, z: -2.8, w: 1.32, h: 1.04, rotY: Math.PI });
  addFramedKoshiWindow(details, palette, { x: 0.25, y: 2.28, z: -2.8, w: 1.32, h: 1.04, rotY: Math.PI });
  addFramedKoshiWindow(details, palette, { x: -4.1, y: 2.28, z: -0.55, w: 1.55, h: 1.04, rotY: -Math.PI / 2 });

  // Steep golden Kayabuki thatched millhouse roof + side eave overhang shielding waterwheel hub
  const millRoof = createRoofAssembly(palette, {
    baseW: 7.45,
    baseD: 5.95,
    ridgeW: 4.5,
    ridgeD: 0.36,
    height: 2.55,
    eaveFlare: 0.16,
    withGableInfill: true,
    roofMat: palette.rukongaiThatch,
    ridgeMat: palette.woodDark,
    name: 'Mill_Kayabuki_Roof',
  });
  millRoof.position.set(-1.15, 3.92, -0.55);
  roof.add(millRoof);

  // HERO SCULPTED WOODEN WATERWHEEL dipping into the millrace stream (x = 3.12, y = 1.95, z = -0.55)
  const wheelX = 3.12;
  const wheelY = 1.95;
  const wheelZ = -0.55;
  const wheelRadius = 1.82;

  // Heavy drive axle connecting millhouse wall cleanly through the waterwheel hub to outer timber trestle
  const axle = makeInkedMesh(
    new THREE.CylinderGeometry(0.18, 0.18, 2.55, 8),
    palette.woodDark,
    palette,
    { name: 'Waterwheel_Drive_Axle' },
  );
  axle.rotation.z = Math.PI / 2;
  axle.position.set(2.85, wheelY, wheelZ);
  structure.add(axle);

  // Outer timber trestle A-frame supporting the far end of the drive axle on east embankment
  for (const sz of [-0.65, 0.65]) {
    const leg = makeInkedMesh(
      new THREE.BoxGeometry(0.18, 2.15, 0.18),
      palette.woodDark,
      palette,
    );
    leg.position.set(4.02, 1.12, wheelZ + sz * 0.55);
    leg.rotation.x = -sz * 0.36;
    structure.add(leg);
  }
  const bearingBlock = makeInkedMesh(
    new THREE.BoxGeometry(0.36, 0.32, 0.52),
    palette.woodDark,
    palette,
  );
  bearingBlock.position.set(4.02, wheelY, wheelZ);
  structure.add(bearingBlock);

  // Outer stone/timber footing pillar under bearing trestle grounded on stream bed
  const trestleFoot = makeInkedMesh(
    new THREE.BoxGeometry(0.48, 0.42, 1.55),
    palette.stone,
    palette,
  );
  trestleFoot.position.set(4.02, 0.24, wheelZ);
  foundation.add(trestleFoot);

  // Twin wooden circular rims (12-segment octagon-style timber ring) + radial spokes + 12 scoop paddles
  for (const rx of [-0.36, 0.36]) {
    const rim = makeInkedMesh(
      new THREE.TorusGeometry(wheelRadius, 0.085, 6, 16),
      palette.woodDark,
      palette,
      { name: 'Waterwheel_Rim', edgeAngle: 32 },
    );
    rim.rotation.y = Math.PI / 2;
    rim.position.set(wheelX + rx, wheelY, wheelZ);
    details.add(rim);
  }

  for (let i = 0; i < 6; i++) {
    const angle = (i / 6) * Math.PI;
    const spoke = makeInkedMesh(
      new THREE.BoxGeometry(0.12, wheelRadius * 2.02, 0.14),
      palette.woodWarm,
      palette,
      { subtleEdges: true },
    );
    spoke.position.set(wheelX, wheelY, wheelZ);
    spoke.rotation.x = angle;
    details.add(spoke);
  }

  for (let i = 0; i < 12; i++) {
    const theta = (i / 12) * Math.PI * 2;
    const paddle = makeInkedMesh(
      new THREE.BoxGeometry(0.84, 0.08, 0.36),
      palette.woodWarm,
      palette,
      { name: 'Waterwheel_Paddle', subtleEdges: true },
    );
    paddle.position.set(
      wheelX,
      wheelY + Math.sin(theta) * wheelRadius,
      wheelZ + Math.cos(theta) * wheelRadius,
    );
    paddle.rotation.x = -theta;
    details.add(paddle);
  }

  // Elevated U-channel wooden water sluice supported by twin braced trestle posts
  for (const spx of [2.76, 3.48]) {
    const sluicePost = makeInkedMesh(
      new THREE.BoxGeometry(0.16, 3.68, 0.16),
      palette.woodDark,
      palette,
    );
    sluicePost.position.set(spx, 1.92, -3.15);
    structure.add(sluicePost);
  }
  const sluiceTie = makeInkedMesh(
    new THREE.BoxGeometry(0.92, 0.16, 0.18),
    palette.woodDark,
    palette,
    { subtleEdges: true },
  );
  sluiceTie.position.set(3.12, 3.42, -3.15);
  structure.add(sluiceTie);
  const sluiceMidTie = sluiceTie.clone();
  sluiceMidTie.position.y = 1.95;
  structure.add(sluiceMidTie);

  // U-shaped sluice flume floor + raised side splash-boards containing the water stream
  const sluiceTrough = makeInkedMesh(
    new THREE.BoxGeometry(0.76, 0.14, 2.85),
    palette.woodWarm,
    palette,
    { name: 'Mill_Water_Sluice' },
  );
  sluiceTrough.position.set(3.12, 3.68, -2.05);
  sluiceTrough.rotation.x = 0.09;
  structure.add(sluiceTrough);

  for (const sx of [-0.34, 0.34]) {
    const sideWall = makeInkedMesh(
      new THREE.BoxGeometry(0.09, 0.32, 2.85),
      palette.woodDark,
      palette,
      { subtleEdges: true },
    );
    sideWall.position.set(3.12 + sx, 3.84, -2.05);
    sideWall.rotation.x = 0.09;
    structure.add(sideWall);
  }

  const sluiceWater = makeInkedMesh(
    new THREE.BoxGeometry(0.56, 0.12, 2.75),
    palette.water,
    palette,
    { noEdges: true },
  );
  sluiceWater.position.set(3.12, 3.82, -2.05);
  sluiceWater.rotation.x = 0.09;
  details.add(sluiceWater);

  // White manga water-cascade & millrace churn foam ripples around the spinning wheel
  const waterfallPour = makeInkedMesh(
    new THREE.BoxGeometry(0.46, 0.54, 0.24),
    palette.water,
    palette,
    { noEdges: true },
  );
  waterfallPour.position.set(3.12, 3.58, -0.68);
  waterfallPour.rotation.x = 0.28;
  details.add(waterfallPour);

  const cascadeFoam = makeInkedMesh(
    new THREE.BoxGeometry(0.48, 0.24, 0.28),
    palette.plaster,
    palette,
    { noEdges: true },
  );
  cascadeFoam.position.set(3.12, 3.74, -0.66);
  details.add(cascadeFoam);

  for (const [fx, fz, fw, fd] of [
    [3.12, 0.12, 1.05, 0.58],
    [3.18, 0.86, 0.72, 0.34],
    [3.04, 1.52, 0.54, 0.26],
  ] as const) {
    const foam = makeInkedMesh(
      new THREE.BoxGeometry(fw, 0.05, fd),
      palette.plaster,
      palette,
      { noEdges: true },
    );
    foam.position.set(fx, 0.31, fz);
    details.add(foam);
  }

  // Stacked rope-tied Edo straw rice bales (tawara) outside mill front yard
  for (const [bx, by, bz] of [
    [-3.45, 0.68, 2.55],
    [-2.58, 0.68, 2.55],
    [-3.02, 1.12, 2.55],
    [1.15, 0.68, 2.45],
  ] as const) {
    const bale = makeInkedMesh(
      new THREE.CylinderGeometry(0.27, 0.27, 0.86, 10),
      palette.rukongaiThatch,
      palette,
      { name: 'Straw_Rice_Bale', subtleEdges: true },
    );
    bale.rotation.z = Math.PI / 2;
    bale.position.set(bx, by, bz);
    details.add(bale);

    // Three dark twine rope bands binding each tawara bale
    for (const ro of [-0.28, 0, 0.28]) {
      const rope = makeInkedMesh(
        new THREE.TorusGeometry(0.275, 0.024, 5, 12),
        palette.woodDark,
        palette,
        { noEdges: true },
      );
      rope.rotation.y = Math.PI / 2;
      rope.position.set(bx + ro, by, bz);
      details.add(rope);
    }
  }

  // Carved stone rotary millstone (ishiusu) on timber stand + linen flour sack beside stoop
  const millStand = makeInkedMesh(
    new THREE.BoxGeometry(0.68, 0.42, 0.68),
    palette.woodDark,
    palette,
    { subtleEdges: true },
  );
  millStand.position.set(-1.82, 0.64, 2.38);
  details.add(millStand);
  const millStone = makeInkedMesh(
    new THREE.CylinderGeometry(0.32, 0.34, 0.24, 10),
    palette.stoneDark,
    palette,
    { name: 'Stone_Millstone_Ishiusu', subtleEdges: true },
  );
  millStone.position.set(-1.82, 0.96, 2.38);
  details.add(millStone);
  const millHandle = makeInkedMesh(
    new THREE.CylinderGeometry(0.03, 0.03, 0.28, 6),
    palette.woodWarm,
    palette,
    { noEdges: true },
  );
  millHandle.position.set(-1.6, 1.16, 2.38);
  details.add(millHandle);

  const flourSack = makeInkedMesh(
    new THREE.CylinderGeometry(0.18, 0.26, 0.52, 8),
    palette.plaster,
    palette,
    { subtleEdges: true },
  );
  flourSack.position.set(0.45, 0.7, 2.72);
  details.add(flourSack);

  // Mossy river boulders & lush woodland ferns flanking the moist stone quay & east bank
  for (const [rx, rz, rs] of [
    [5.35, 1.35, 0.28],
    [5.48, -1.45, 0.34],
    [1.62, 2.35, 0.22],
  ] as const) {
    const boulder = makeInkedMesh(
      new THREE.DodecahedronGeometry(rs, 0),
      palette.stoneDark,
      palette,
      { subtleEdges: true },
    );
    boulder.scale.set(1.25, 0.72, 1.1);
    boulder.position.set(rx, 0.58, rz);
    details.add(boulder);
  }
  addWoodlandFernCluster(details, palette, { x: 1.75, y: 0.44, z: 3.15, scale: 0.92, fronds: 7, seed: 921 });
  addWoodlandFernCluster(details, palette, { x: 5.45, y: 0.56, z: 2.35, scale: 0.85, fronds: 6, seed: 922 });
  addWoodlandFernCluster(details, palette, { x: 5.45, y: 0.56, z: -2.4, scale: 0.88, fronds: 6, seed: 923 });
  addWoodlandFernCluster(details, palette, { x: -4.95, y: 0.44, z: -2.75, scale: 0.82, fronds: 6, seed: 924 });

  return piece;
}

/**
 * 53. RUKONGAI WOODEN DISTRICT GATE — KIDO-MON (3x1 cells = 12m x 4m, H ~5.8m)
 * Authentic Edo/Bleach outer Rukongai wooden ward checkpoint gate straddling a 4m dirt road,
 * complete with twin animated swinging timber bar-gates, thatched gatehouse watch roof,
 * wooden guard booth with district lanterns, pike rack, and woven bamboo palisade flanks.
 */
function buildRukongaiDistrictGate(palette: SoulSocietyMaterialPalette): BuiltKitPiece {
  const piece = createEmptyRukongaiPiece('rukongaiDistrictGate');
  const { foundation, structure, details, roof } = piece.layers;

  // Flush 12m x 4m compacted dirt road & flank base (matches rukongaiDirtRoad y=0.14 exactly)
  const basePad = makeInkedMesh(
    new THREE.BoxGeometry(12.0, 0.14, 4.0),
    palette.rukongaiDirt,
    palette,
    { name: 'DistrictGate_Dirt_Base', subtleEdges: true },
  );
  basePad.position.y = 0.07;
  foundation.add(basePad);

  // Subtle central stone threshold crossing under the gate arch (x = -2..+2)
  const threshold = makeInkedMesh(
    new THREE.BoxGeometry(4.0, 0.06, 2.2),
    palette.stone,
    palette,
    { subtleEdges: true },
  );
  threshold.position.set(0, 0.16, 0);
  foundation.add(threshold);

  // Twin heavy dark-cedar main gate pillars flanking the 4m street passage (x = +/-2.12)
  for (const sx of [-1, 1] as const) {
    const footing = makeInkedMesh(
      new THREE.BoxGeometry(0.62, 0.42, 0.62),
      palette.stoneDark,
      palette,
    );
    footing.position.set(sx * 2.15, 0.34, 0);
    foundation.add(footing);

    const pillar = createTimberPillar(palette, 4.05, 0.24, palette.woodDark, true);
    pillar.position.set(sx * 2.15, 0.14, 0);
    structure.add(pillar);

    // Front & back brace struts (hikae-bashira) classic to Edo kido-mon gates
    for (const sz of [-1, 1]) {
      const bracePost = makeInkedMesh(
        new THREE.BoxGeometry(0.18, 3.65, 0.18),
        palette.woodDark,
        palette,
      );
      bracePost.position.set(sx * 2.15, 1.96, sz * 1.15);
      structure.add(bracePost);

      const tie = makeInkedMesh(
        new THREE.BoxGeometry(0.2, 0.22, 2.52),
        palette.woodDark,
        palette,
      );
      tie.position.set(sx * 2.15, 3.45, 0);
      structure.add(tie);
    }

    // Hanging glowing district lantern beneath gate lintel
    const rod = makeInkedMesh(
      new THREE.CylinderGeometry(0.025, 0.025, 0.36, 6),
      palette.metalIron,
      palette,
      { noEdges: true },
    );
    rod.position.set(sx * 1.55, 3.72, 0.72);
    details.add(rod);

    const lantern = makeInkedMesh(
      new THREE.CylinderGeometry(0.18, 0.18, 0.44, 8),
      palette.lanternGlow,
      palette,
      { subtleEdges: true },
    );
    lantern.position.set(sx * 1.55, 3.38, 0.72);
    details.add(lantern);
  }

  // Heavy main lintel beam & transom crossbar spanning the 4.3m roadway
  const lintel = makeInkedMesh(
    new THREE.BoxGeometry(5.2, 0.34, 0.36),
    palette.woodDark,
    palette,
    { name: 'KidoMon_Main_Lintel' },
  );
  lintel.position.set(0, 3.98, 0);
  structure.add(lintel);

  const upperBeam = makeInkedMesh(
    new THREE.BoxGeometry(5.0, 0.22, 1.85),
    palette.woodDark,
    palette,
    { subtleEdges: true },
  );
  upperBeam.position.set(0, 3.74, 0);
  structure.add(upperBeam);

  // Carved wooden Rukongai District Plaque with crimson ward trim mounted at lintel center
  const plaque = makeInkedMesh(
    new THREE.BoxGeometry(0.86, 1.06, 0.14),
    palette.woodWarm,
    palette,
    { name: 'Rukongai_District_Plaque' },
  );
  plaque.position.set(0, 3.92, 0.24);
  details.add(plaque);
  const plaqueSeal = makeInkedMesh(
    new THREE.BoxGeometry(0.58, 0.72, 0.05),
    palette.lacquerAccent,
    palette,
    { subtleEdges: true },
  );
  plaqueSeal.position.set(0, 3.92, 0.31);
  details.add(plaqueSeal);

  // TWIN ANIMATED SWINGING WOODEN BAR-GATES with forged iron hinge straps & sharpened picket tops
  for (const sign of [-1, 1] as const) {
    const pivot = new THREE.Group();
    pivot.position.set(sign * 1.94, 0.22, 0);
    details.add(pivot);

    const leafW = 1.88;
    const dir = -sign;

    // Top, middle, bottom horizontal crossbars + forged iron strap hinges
    for (const ry of [0.35, 1.25, 2.25]) {
      const rail = makeInkedMesh(
        new THREE.BoxGeometry(leafW, 0.16, 0.12),
        palette.woodDark,
        palette,
      );
      rail.position.set(dir * (leafW * 0.5), ry, 0);
      pivot.add(rail);

      if (ry !== 1.25) {
        const hingeStrap = makeInkedMesh(
          new THREE.BoxGeometry(0.56, 0.1, 0.16),
          palette.metalIron,
          palette,
          { subtleEdges: true },
        );
        hingeStrap.position.set(dir * 0.28, ry, 0);
        pivot.add(hingeStrap);
      }
    }

    // Vertical wooden palisade slats with sharpened timber point tips
    for (let i = 0; i < 6; i++) {
      const lx = dir * (0.18 + i * 0.3);
      const slat = makeInkedMesh(
        new THREE.BoxGeometry(0.14, 2.48, 0.1),
        palette.woodWarm,
        palette,
        { subtleEdges: true },
      );
      slat.position.set(lx, 1.34, 0);
      pivot.add(slat);

      const slatTip = makeInkedMesh(
        new THREE.ConeGeometry(0.085, 0.22, 4),
        palette.woodWarm,
        palette,
        { noEdges: true },
      );
      slatTip.rotation.y = Math.PI / 4;
      slatTip.position.set(lx, 2.69, 0);
      pivot.add(slatTip);
    }

    piece.animatedGates.push({
      pivot,
      sign,
      maxAngle: Math.PI * 0.44,
    });
  }

  // Thatched hipped gate roof crowning the central checkpoint arch (strictly within z +/-2.25)
  const gateRoof = createRoofAssembly(palette, {
    baseW: 5.85,
    baseD: 3.95,
    ridgeW: 3.4,
    ridgeD: 0.34,
    height: 1.68,
    eaveFlare: 0.16,
    withGableInfill: true,
    roofMat: palette.rukongaiThatch,
    ridgeMat: palette.woodDark,
    name: 'KidoMon_Thatch_Roof',
  });
  gateRoof.position.set(0, 4.02, 0);
  roof.add(gateRoof);

  // LEFT FLANK (-X): Wooden Edo Watchman Guard Booth (Banya) with koshi window, counter & polearm rack
  const boothPlinth = makeInkedMesh(
    new THREE.BoxGeometry(3.45, 0.34, 3.2),
    palette.stoneDark,
    palette,
  );
  boothPlinth.position.set(-4.15, 0.3, 0);
  foundation.add(boothPlinth);

  const boothBody = makeInkedMesh(
    new THREE.BoxGeometry(3.15, 2.55, 2.75),
    palette.rukongaiOlive,
    palette,
    { name: 'Checkpoint_Guard_Booth' },
  );
  boothBody.position.set(-4.15, 0.47 + 1.275, 0);
  structure.add(boothBody);

  addTimberWallFrame(structure, palette, {
    cx: -4.15,
    cz: 0,
    baseY: 0.47,
    w: 3.15,
    h: 2.55,
    d: 2.75,
    waistRatio: 0.4,
    postSize: 0.15,
    withMidX: false,
    withMidZ: false,
  });

  addFramedKoshiWindow(details, palette, { x: -4.15, y: 1.92, z: 1.4, w: 1.48, h: 1.05 });
  addFramedKoshiWindow(details, palette, { x: -4.15, y: 1.92, z: -1.4, w: 1.48, h: 1.05, rotY: Math.PI });

  // Watchman window counter shelf + wooden guard spear/sasumata polearm rack outside booth
  const boothCounter = makeInkedMesh(
    new THREE.BoxGeometry(1.62, 0.1, 0.34),
    palette.woodDark,
    palette,
    { subtleEdges: true },
  );
  boothCounter.position.set(-4.15, 1.38, 1.54);
  details.add(boothCounter);

  const rackBase = makeInkedMesh(
    new THREE.BoxGeometry(0.76, 0.12, 0.32),
    palette.woodDark,
    palette,
    { subtleEdges: true },
  );
  rackBase.position.set(-2.98, 0.2, 1.54);
  details.add(rackBase);
  for (let s = 0; s < 3; s++) {
    const sx = -3.22 + s * 0.24;
    const shaft = makeInkedMesh(
      new THREE.CylinderGeometry(0.028, 0.032, 2.25, 6),
      palette.woodDark,
      palette,
      { noEdges: true },
    );
    shaft.position.set(sx, 1.34, 1.52);
    shaft.rotation.x = -0.06;
    details.add(shaft);
    const spearHead = makeInkedMesh(
      new THREE.ConeGeometry(0.065, 0.28, 4),
      palette.metalIron,
      palette,
      { subtleEdges: true },
    );
    spearHead.position.set(sx, 2.56, 1.45);
    details.add(spearHead);
  }

  const boothRoof = createRoofAssembly(palette, {
    baseW: 3.85,
    baseD: 3.65,
    ridgeW: 2.2,
    ridgeD: 0.28,
    height: 1.15,
    eaveFlare: 0.12,
    withGableInfill: true,
    roofMat: palette.rukongaiThatch,
    ridgeMat: palette.woodDark,
    name: 'Guard_Booth_Roof',
  });
  boothRoof.position.set(-4.15, 3.0, 0);
  roof.add(boothRoof);

  // RIGHT FLANK (+X): Rugged Timber & Woven Bamboo Palisade Wall with sharpened stakes & edict noticeboard
  const palisadeWall = makeInkedMesh(
    new THREE.BoxGeometry(3.75, 2.15, 0.36),
    palette.woodWarm,
    palette,
    { name: 'District_Bamboo_Palisade', subtleEdges: true },
  );
  palisadeWall.position.set(4.12, 1.2, 0);
  structure.add(palisadeWall);

  for (let i = 0; i < 8; i++) {
    const px = 2.45 + i * 0.48;
    const stake = makeInkedMesh(
      new THREE.CylinderGeometry(0.085, 0.1, 2.52, 6),
      palette.woodDark,
      palette,
    );
    stake.position.set(px, 1.38, 0);
    structure.add(stake);

    const stakeTip = makeInkedMesh(
      new THREE.ConeGeometry(0.09, 0.28, 6),
      palette.woodWarm,
      palette,
      { subtleEdges: true },
    );
    stakeTip.position.set(px, 2.78, 0);
    structure.add(stakeTip);
  }

  for (const ry of [0.75, 1.75]) {
    const rail = makeInkedMesh(
      new THREE.BoxGeometry(3.85, 0.14, 0.44),
      palette.woodDark,
      palette,
    );
    rail.position.set(4.12, ry, 0);
    details.add(rail);
  }

  // Mounted wooden Rukongai ward edict board with parchment scrolls on palisade front
  const edictBoard = makeInkedMesh(
    new THREE.BoxGeometry(1.55, 0.92, 0.1),
    palette.woodDark,
    palette,
    { subtleEdges: true },
  );
  edictBoard.position.set(4.25, 1.48, 0.25);
  details.add(edictBoard);
  for (const [nx, rot] of [
    [3.88, 0.04],
    [4.26, -0.03],
    [4.64, 0.05],
  ] as const) {
    const scroll = makeInkedMesh(
      new THREE.BoxGeometry(0.3, 0.56, 0.04),
      palette.plaster,
      palette,
      { subtleEdges: true },
    );
    scroll.position.set(nx, 1.48, 0.31);
    scroll.rotation.z = rot;
    details.add(scroll);
  }

  // Stacked water fire-buckets with iron hoops & roadside ferns beside palisade
  const fireBucket = makeInkedMesh(
    new THREE.CylinderGeometry(0.28, 0.24, 0.56, 8),
    palette.woodDark,
    palette,
  );
  fireBucket.position.set(3.15, 0.42, 0.92);
  details.add(fireBucket);
  const bucketHoop = makeInkedMesh(
    new THREE.TorusGeometry(0.265, 0.018, 5, 12),
    palette.metalIron,
    palette,
    { noEdges: true },
  );
  bucketHoop.rotation.x = Math.PI / 2;
  bucketHoop.position.set(3.15, 0.54, 0.92);
  details.add(bucketHoop);

  addWoodlandFernCluster(details, palette, { x: 4.85, y: 0.14, z: 1.05, scale: 0.72, fronds: 5, seed: 931 });
  addWoodlandFernCluster(details, palette, { x: 4.45, y: 0.14, z: -1.05, scale: 0.72, fronds: 5, seed: 932 });

  return piece;
}

/**
 * 54. RUKONGAI OUTER SLUM SHANTY ALLEY (2x2 cells = 8m x 8m, H ~5.2m)
 * Gritty District 78-80 Inuzuri / Zaraki back-alley pairing two narrow battered wooden
 * shanties facing across a dusty dirt lane, strung with an overhead bamboo clothesline,
 * patched thatch & timber roofs, rain barrels, animated door, and encroaching alley weeds.
 */
function buildRukongaiSlumAlley(palette: SoulSocietyMaterialPalette): BuiltKitPiece {
  const piece = createEmptyRukongaiPiece('rukongaiSlumAlley');
  const { foundation, structure, details, roof } = piece.layers;

  // Compacted dusty ochre dirt alley lot
  const lot = makeInkedMesh(
    new THREE.BoxGeometry(7.92, 0.18, 7.92),
    palette.rukongaiDirt,
    palette,
    { name: 'SlumAlley_Dirt_Ground', subtleEdges: true },
  );
  lot.position.y = 0.09;
  foundation.add(lot);

  // Scattered uneven stepping stones down the center slum alley (x = 0)
  for (const [sx, sz, sw, sd] of [
    [-0.18, -2.85, 0.82, 0.65],
    [0.24, -1.35, 0.76, 0.68],
    [-0.12, 0.25, 0.88, 0.72],
    [0.18, 1.75, 0.78, 0.64],
    [-0.22, 3.05, 0.85, 0.66],
  ] as const) {
    const stone = makeInkedMesh(
      new THREE.BoxGeometry(sw, 0.06, sd),
      palette.stoneDark,
      palette,
      { subtleEdges: true },
    );
    stone.position.set(sx, 0.2, sz);
    foundation.add(stone);
  }

  // LEFT SHANTY (-X): Narrow patched plank & mud tenement with animated sliding door
  const leftDeck = makeInkedMesh(
    new THREE.BoxGeometry(2.65, 0.26, 6.2),
    palette.woodDark,
    palette,
  );
  leftDeck.position.set(-2.45, 0.3, -0.2);
  foundation.add(leftDeck);

  const leftWall = makeInkedMesh(
    new THREE.BoxGeometry(2.42, 2.75, 5.75),
    palette.woodWarm,
    palette,
    { name: 'Slum_Left_Shanty' },
  );
  leftWall.position.set(-2.45, 0.43 + 1.375, -0.2);
  structure.add(leftWall);

  // Peeling olive mud-plaster upper patch on left shanty
  const leftPatch = makeInkedMesh(
    new THREE.BoxGeometry(2.48, 1.05, 3.25),
    palette.rukongaiOlive,
    palette,
    { subtleEdges: true },
  );
  leftPatch.position.set(-2.45, 2.52, -0.65);
  structure.add(leftPatch);

  // Animated sliding tattered door facing the alley (x = -1.2)
  const doorVoid = makeInkedMesh(
    new THREE.BoxGeometry(0.14, 1.98, 1.25),
    palette.roofRidge,
    palette,
    { noEdges: true },
  );
  doorVoid.position.set(-1.26, 1.44, 0.95);
  structure.add(doorVoid);

  const leftDoor = makeInkedMesh(
    new THREE.BoxGeometry(0.1, 1.95, 1.18),
    palette.woodDark,
    palette,
    { name: 'Slum_Alley_Door' },
  );
  leftDoor.position.set(-1.18, 1.44, 0.95);
  details.add(leftDoor);
  piece.animatedShoji.push({ mesh: leftDoor, closedX: -1.18, openOffsetX: -0.35 });

  // Boarded window facing alley
  for (let i = 0; i < 3; i++) {
    const slat = makeInkedMesh(
      new THREE.BoxGeometry(0.1, 0.16, 1.15),
      palette.woodDark,
      palette,
    );
    slat.position.set(-1.2, 1.62 + i * 0.3, -1.45);
    slat.rotation.x = (i - 1) * 0.08;
    details.add(slat);
  }

  // Steep weathered thatch lean-to roof on left shanty (tilting into the alley) + stone roof weights (ishioki)
  const leftRoof = makeInkedMesh(
    new THREE.BoxGeometry(3.25, 0.24, 6.45),
    palette.rukongaiThatch,
    palette,
    { name: 'Slum_Left_ThatchRoof' },
  );
  leftRoof.position.set(-2.42, 3.48, -0.2);
  leftRoof.rotation.z = -0.24;
  roof.add(leftRoof);

  // Exterior corner timber posts framing left shanty + wind-anchor stones on thatch repair plank
  addTimberWallFrame(structure, palette, {
    cx: -2.45,
    cz: -0.2,
    baseY: 0.43,
    w: 2.42,
    h: 2.75,
    d: 5.75,
    waistRatio: 0.34,
    postSize: 0.13,
    withMidX: false,
    withMidZ: true,
  });

  const leftRepairPlank = makeInkedMesh(
    new THREE.BoxGeometry(1.15, 0.08, 1.85),
    palette.woodWarm,
    palette,
    { subtleEdges: true },
  );
  leftRepairPlank.position.set(-2.38, 3.64, 0.65);
  leftRepairPlank.rotation.z = -0.24;
  roof.add(leftRepairPlank);

  for (const [rx, ry, rz] of [
    [-2.58, 3.74, 0.15],
    [-2.22, 3.66, 1.15],
    [-2.68, 3.76, -1.65],
  ] as const) {
    const roofStone = makeInkedMesh(
      new THREE.DodecahedronGeometry(0.18, 0),
      palette.stoneDark,
      palette,
      { subtleEdges: true },
    );
    roofStone.scale.set(1.2, 0.56, 1.1);
    roofStone.position.set(rx, ry, rz);
    roof.add(roofStone);
  }

  // Recessed timber eave header supporting the high west edge cleanly beneath leftRoof (no poke-through)
  const leftRiser = makeInkedMesh(
    new THREE.BoxGeometry(1.18, 0.44, 5.72),
    palette.woodDark,
    palette,
    { subtleEdges: true },
  );
  leftRiser.position.set(-3.04, 3.28, -0.2);
  structure.add(leftRiser);

  // RIGHT SHANTY (+X): 2-tier ramshackle timber & plaster hut with loft dormer
  const rightBase = makeInkedMesh(
    new THREE.BoxGeometry(2.65, 0.28, 5.85),
    palette.stoneDark,
    palette,
  );
  rightBase.position.set(2.45, 0.31, 0.15);
  foundation.add(rightBase);

  const rightLower = makeInkedMesh(
    new THREE.BoxGeometry(2.42, 2.55, 5.4),
    palette.rukongaiOlive,
    palette,
    { name: 'Slum_Right_Shanty' },
  );
  rightLower.position.set(2.45, 0.45 + 1.275, 0.15);
  structure.add(rightLower);

  addTimberWallFrame(structure, palette, {
    cx: 2.45,
    cz: 0.15,
    baseY: 0.45,
    w: 2.42,
    h: 2.55,
    d: 5.4,
    waistRatio: 0.38,
    postSize: 0.14,
    withMidX: false,
    withMidZ: true,
  });

  addFramedKoshiWindow(details, palette, {
    x: 3.68,
    y: 1.95,
    z: 0.95,
    w: 1.28,
    h: 0.92,
    rotY: Math.PI / 2,
  });

  const rightLoft = makeInkedMesh(
    new THREE.BoxGeometry(2.22, 1.25, 3.6),
    palette.woodWarm,
    palette,
  );
  rightLoft.position.set(2.5, 3.0 + 0.625, -0.35);
  structure.add(rightLoft);

  addFramedKoshiWindow(details, palette, {
    x: 1.38,
    y: 3.55,
    z: -0.35,
    w: 1.15,
    h: 0.78,
    rotY: -Math.PI / 2,
  });

  // Patched dual-slope thatch/shingle roof on right loft
  const rightRoof = createRoofAssembly(palette, {
    baseW: 3.1,
    baseD: 4.5,
    ridgeW: 0.3,
    ridgeD: 2.8,
    height: 1.12,
    eaveFlare: 0.1,
    withGableInfill: true,
    roofMat: palette.rukongaiThatch,
    ridgeMat: palette.woodDark,
    name: 'Slum_Right_Roof',
  });
  rightRoof.position.set(2.5, 4.22, -0.35);
  roof.add(rightRoof);

  // Lower pent eave pitching cleanly forward off the south loft wall over the ground-floor extension
  const rightPent = makeInkedMesh(
    new THREE.BoxGeometry(2.85, 0.18, 2.05),
    palette.woodDark,
    palette,
    { name: 'Slum_Right_PentRoof' },
  );
  rightPent.position.set(2.45, 3.04, 2.15);
  rightPent.rotation.x = 0.2;
  roof.add(rightPent);

  // Overhead bamboo clothesline spanning across the narrow slum alley between both shanties!
  const pole = makeInkedMesh(
    new THREE.CylinderGeometry(0.05, 0.05, 2.65, 6),
    palette.woodWarm,
    palette,
    { name: 'Alley_Clothesline_Pole' },
  );
  pole.rotation.z = Math.PI / 2;
  pole.position.set(0, 2.85, -0.35);
  details.add(pole);

  const cloths: Array<[number, number, number, THREE.Material]> = [
    [-0.65, 0.52, 0.76, palette.plaster],
    [0.02, 0.58, 0.88, palette.karakuraBlue],
    [0.68, 0.48, 0.68, palette.rukongaiOlive],
  ];
  for (const [cx, cw, ch, mat] of cloths) {
    const cloth = makeInkedMesh(
      new THREE.BoxGeometry(cw, ch, 0.05),
      mat,
      palette,
      { subtleEdges: true },
    );
    cloth.position.set(cx, 2.85 - ch * 0.5, -0.35);
    details.add(cloth);
  }

  // Alley rain barrels with iron bands, leaning wooden loft ladder, crates & flickering alley street lantern
  for (const [bx, bz] of [
    [-1.02, 2.65],
    [1.02, -2.15],
  ] as const) {
    const barrel = makeInkedMesh(
      new THREE.CylinderGeometry(0.28, 0.25, 0.68, 8),
      palette.woodDark,
      palette,
    );
    barrel.position.set(bx, 0.52, bz);
    details.add(barrel);
    for (const hy of [0.36, 0.68]) {
      const hoop = makeInkedMesh(
        new THREE.TorusGeometry(0.27, 0.018, 5, 10),
        palette.metalIron,
        palette,
        { noEdges: true },
      );
      hoop.rotation.x = Math.PI / 2;
      hoop.position.set(bx, hy, bz);
      details.add(hoop);
    }
  }

  // Leaning wooden alley ladder climbing up the right shanty wall
  for (const lz of [1.18, 1.66]) {
    const rail = makeInkedMesh(
      new THREE.CylinderGeometry(0.032, 0.036, 2.85, 6),
      palette.woodWarm,
      palette,
      { subtleEdges: true },
    );
    rail.position.set(0.95, 1.54, lz);
    rail.rotation.z = -0.22;
    details.add(rail);
  }
  for (let r = 0; r < 6; r++) {
    const ry = 0.56 + r * 0.4;
    const rung = makeInkedMesh(
      new THREE.CylinderGeometry(0.022, 0.022, 0.52, 5),
      palette.woodDark,
      palette,
      { noEdges: true },
    );
    rung.rotation.x = Math.PI / 2;
    rung.position.set(0.74 + r * 0.088, ry, 1.42);
    details.add(rung);
  }

  // Battered wooden alley crates & crooked entrance lantern pole
  const alleyCrate = makeInkedMesh(
    new THREE.BoxGeometry(0.56, 0.48, 0.56),
    palette.woodWarm,
    palette,
    { subtleEdges: true },
  );
  alleyCrate.position.set(-0.96, 0.42, 1.98);
  alleyCrate.rotation.y = 0.22;
  details.add(alleyCrate);

  const alleyLampPost = makeInkedMesh(
    new THREE.BoxGeometry(0.12, 2.55, 0.12),
    palette.woodDark,
    palette,
  );
  alleyLampPost.position.set(-0.96, 1.42, 3.32);
  alleyLampPost.rotation.z = 0.05;
  details.add(alleyLampPost);
  const alleyLamp = makeInkedMesh(
    new THREE.BoxGeometry(0.28, 0.38, 0.28),
    palette.lanternGlow,
    palette,
    { name: 'SlumAlley_Lantern', subtleEdges: true },
  );
  alleyLamp.position.set(-1.02, 2.58, 3.32);
  details.add(alleyLamp);
  const alleyLampCap = makeInkedMesh(
    new THREE.ConeGeometry(0.26, 0.18, 4),
    palette.woodDark,
    palette,
  );
  alleyLampCap.rotation.y = Math.PI / 4;
  alleyLampCap.position.set(-1.02, 2.86, 3.32);
  details.add(alleyLampCap);

  addWoodlandFernCluster(details, palette, { x: -0.95, y: 0.18, z: -3.15, scale: 0.76, fronds: 6, seed: 941 });
  addWoodlandFernCluster(details, palette, { x: 1.05, y: 0.18, z: 3.15, scale: 0.74, fronds: 5, seed: 942 });

  return piece;
}

/**
 * 55. RUKONGAI DIRT ROAD & BAMBOO FENCE (1x1 cell = 4m x 4m, H ~1.35m)
 * Flush-snapping compacted ochre-dirt outer-Rukongai country road with darker wheel ruts,
 * stepping stones, woven bamboo takegaki roadside fence along north (-Z), and fern tufts.
 * Snaps seamlessly along X (rot=0) or Z (rot=1) and aligns with rukongaiDirtCross & rukongaiDistrictGate.
 */
function buildRukongaiDirtRoad(palette: SoulSocietyMaterialPalette): BuiltKitPiece {
  const piece = createEmptyRukongaiPiece('rukongaiDirtRoad');
  const { foundation, structure, details } = piece.layers;

  // Flush 4.0m x 4.0m compacted ochre-dirt roadbed (exact y=0.14 match!)
  const roadBed = makeInkedMesh(
    new THREE.BoxGeometry(4.0, 0.14, 4.0),
    palette.rukongaiDirt,
    palette,
    { name: 'Rukongai_Dirt_Roadbed', subtleEdges: true },
  );
  roadBed.position.y = 0.07;
  foundation.add(roadBed);

  // Pressed-earth cart wheel ruts using rich dark rukongaiSoil (zero wood grain!) flush -2.0..+2.0 along X
  for (const rz of [-0.58, 0.58]) {
    const rut = makeInkedMesh(
      new THREE.BoxGeometry(4.0, 0.025, 0.28),
      palette.rukongaiSoil,
      palette,
      { noEdges: true },
    );
    rut.position.set(0, 0.144, rz);
    foundation.add(rut);
  }
  for (const [px, pz] of [
    [-1.4, -0.58],
    [0.35, 0.58],
    [1.25, -0.56],
  ] as const) {
    const pebble = makeInkedMesh(
      new THREE.BoxGeometry(0.28, 0.04, 0.2),
      palette.stoneDark,
      palette,
      { subtleEdges: true },
    );
    pebble.position.set(px, 0.155, pz);
    foundation.add(pebble);
  }

  // Scattered worn stepping stones embedded near road shoulders
  for (const [sx, sz, sw, sd] of [
    [-1.15, 1.32, 0.62, 0.44],
    [0.45, 1.38, 0.56, 0.42],
    [1.35, -1.25, 0.52, 0.38],
  ] as const) {
    const stone = makeInkedMesh(
      new THREE.BoxGeometry(sw, 0.05, sd),
      palette.stone,
      palette,
      { subtleEdges: true },
    );
    stone.position.set(sx, 0.16, sz);
    foundation.add(stone);
  }

  // Woven bamboo takegaki roadside fence running flush along north (-Z) shoulder (z = -1.78)
  for (const px of [-1.85, -0.62, 0.62, 1.85]) {
    const post = makeInkedMesh(
      new THREE.CylinderGeometry(0.055, 0.065, 1.16, 6),
      palette.woodDark,
      palette,
    );
    post.position.set(px, 0.72, -1.78);
    structure.add(post);

    // Dark hemp twine lashing knots tying fence rails to bamboo posts
    for (const ky of [0.54, 1.06]) {
      const knot = makeInkedMesh(
        new THREE.BoxGeometry(0.14, 0.1, 0.13),
        palette.woodDark,
        palette,
        { noEdges: true },
      );
      knot.position.set(px, ky, -1.78);
      details.add(knot);
    }
  }
  for (const ry of [0.54, 1.06]) {
    const rail = makeInkedMesh(
      new THREE.BoxGeometry(4.0, 0.08, 0.08),
      palette.woodWarm,
      palette,
      { subtleEdges: true },
    );
    rail.position.set(0, ry, -1.78);
    details.add(rail);
  }

  // Vertical bamboo slats filling the roadside takegaki fence panel
  for (let i = 0; i < 12; i++) {
    const sx = -1.68 + i * 0.305;
    const slat = makeInkedMesh(
      new THREE.CylinderGeometry(0.03, 0.03, 0.94, 5),
      palette.rukongaiOlive,
      palette,
      { noEdges: true },
    );
    slat.position.set(sx, 0.65, -1.78);
    details.add(slat);
  }

  // Roadside woodland fern tufts tucked strictly inside the 4x4m tile
  addWoodlandFernCluster(details, palette, { x: -1.1, y: 0.14, z: -1.35, scale: 0.58, fronds: 5, seed: 951 });
  addWoodlandFernCluster(details, palette, { x: 1.28, y: 0.14, z: 1.48, scale: 0.48, fronds: 4, seed: 952 });

  return piece;
}

/**
 * 56. RUKONGAI DIRT CROSSROADS & DISTRICT SIGNPOST (1x1 cell = 4m x 4m, H ~2.45m)
 * Flush-snapping 4-way outer-Rukongai compacted dirt intersection with dark-earth wheel ruts,
 * pointed wooden district fingerpost with wayside lantern, crimson-bibbed Jizo statue with
 * carved stone lotus halo & prayer pebbles, and roadside ferns.
 */
function buildRukongaiDirtCross(palette: SoulSocietyMaterialPalette): BuiltKitPiece {
  const piece = createEmptyRukongaiPiece('rukongaiDirtCross');
  const { foundation, structure, details } = piece.layers;

  // Flush 4.0m x 4.0m compacted ochre-dirt crossroads base
  const roadBed = makeInkedMesh(
    new THREE.BoxGeometry(4.0, 0.14, 4.0),
    palette.rukongaiDirt,
    palette,
    { name: 'Rukongai_DirtCross_Base', subtleEdges: true },
  );
  roadBed.position.y = 0.07;
  foundation.add(roadBed);

  // Intersecting X and Z dark-earth wheel-rut strips matching rukongaiDirtRoad flush at +/-2.0
  for (const off of [-0.58, 0.58]) {
    const rutX = makeInkedMesh(
      new THREE.BoxGeometry(4.0, 0.025, 0.28),
      palette.rukongaiSoil,
      palette,
      { noEdges: true },
    );
    rutX.position.set(0, 0.144, off);
    foundation.add(rutX);

    const rutZ = makeInkedMesh(
      new THREE.BoxGeometry(0.28, 0.027, 4.0),
      palette.rukongaiSoil,
      palette,
      { noEdges: true },
    );
    rutZ.position.set(off, 0.145, 0);
    foundation.add(rutZ);
  }

  // Central worn stone crossing pad
  const centerPad = makeInkedMesh(
    new THREE.BoxGeometry(1.35, 0.05, 1.35),
    palette.stone,
    palette,
    { subtleEdges: true },
  );
  centerPad.position.set(0, 0.16, 0);
  foundation.add(centerPad);

  // Weathered wooden Rukongai District Fingerpost on NW corner (-1.52, -1.52) with stone cairn & wayside lantern
  const postStone = makeInkedMesh(
    new THREE.CylinderGeometry(0.24, 0.32, 0.22, 7),
    palette.stoneDark,
    palette,
    { subtleEdges: true },
  );
  postStone.position.set(-1.52, 0.24, -1.52);
  foundation.add(postStone);

  const post = makeInkedMesh(
    new THREE.BoxGeometry(0.16, 2.25, 0.16),
    palette.woodDark,
    palette,
    { name: 'Rukongai_District_Signpost' },
  );
  post.position.set(-1.52, 1.24, -1.52);
  structure.add(post);

  // Pointed directional arrow sign boards
  const signX = makeInkedMesh(
    new THREE.BoxGeometry(0.72, 0.22, 0.08),
    palette.woodWarm,
    palette,
  );
  signX.position.set(-1.18, 2.02, -1.52);
  details.add(signX);
  const arrowX = makeInkedMesh(
    new THREE.ConeGeometry(0.14, 0.2, 4),
    palette.woodWarm,
    palette,
    { subtleEdges: true },
  );
  arrowX.rotation.z = -Math.PI / 2;
  arrowX.position.set(-0.74, 2.02, -1.52);
  details.add(arrowX);

  const signZ = makeInkedMesh(
    new THREE.BoxGeometry(0.08, 0.22, 0.68),
    palette.woodWarm,
    palette,
  );
  signZ.position.set(-1.52, 1.72, -1.2);
  details.add(signZ);
  const arrowZ = makeInkedMesh(
    new THREE.ConeGeometry(0.14, 0.2, 4),
    palette.woodWarm,
    palette,
    { subtleEdges: true },
  );
  arrowZ.rotation.x = Math.PI / 2;
  arrowZ.position.set(-1.52, 1.72, -0.78);
  details.add(arrowZ);

  // Small wayside lantern hanging from side peg on the fingerpost
  const lampArm = makeInkedMesh(
    new THREE.BoxGeometry(0.32, 0.06, 0.06),
    palette.woodDark,
    palette,
    { noEdges: true },
  );
  lampArm.position.set(-1.32, 1.46, -1.52);
  details.add(lampArm);
  const wayLantern = makeInkedMesh(
    new THREE.CylinderGeometry(0.1, 0.1, 0.24, 7),
    palette.lanternGlow,
    palette,
    { subtleEdges: true },
  );
  wayLantern.position.set(-1.22, 1.28, -1.52);
  details.add(wayLantern);

  const postCap = makeInkedMesh(
    new THREE.ConeGeometry(0.24, 0.22, 4),
    palette.rukongaiThatch,
    palette,
  );
  postCap.rotation.y = Math.PI / 4;
  postCap.position.set(-1.52, 2.44, -1.52);
  details.add(postCap);

  // Roadside carved stone Jizo guardian marker with bold crimson bib, stone halo & prayer pebbles
  const jizoPed = makeInkedMesh(
    new THREE.BoxGeometry(0.66, 0.26, 0.66),
    palette.stoneDark,
    palette,
  );
  jizoPed.position.set(1.48, 0.27, 1.48);
  foundation.add(jizoPed);

  // Carved stone arched backing stele (funagata kohai) seated flush behind the Jizo silhouette
  const jizoSteleBase = makeInkedMesh(
    new THREE.BoxGeometry(0.4, 0.76, 0.08),
    palette.stoneDark,
    palette,
    { subtleEdges: true },
  );
  jizoSteleBase.rotation.y = Math.PI / 4;
  jizoSteleBase.position.set(1.29, 0.78, 1.29);
  details.add(jizoSteleBase);

  const jizoHalo = makeInkedMesh(
    new THREE.CylinderGeometry(0.2, 0.2, 0.08, 10),
    palette.stoneDark,
    palette,
    { subtleEdges: true },
  );
  jizoHalo.rotation.x = Math.PI / 2;
  jizoHalo.rotation.z = -Math.PI / 4;
  jizoHalo.position.set(1.29, 1.16, 1.29);
  details.add(jizoHalo);

  const jizoBody = makeInkedMesh(
    new THREE.CylinderGeometry(0.15, 0.2, 0.56, 8),
    palette.stone,
    palette,
    { name: 'Roadside_Jizo_Marker' },
  );
  jizoBody.position.set(1.48, 0.68, 1.48);
  details.add(jizoBody);

  // Iconic draped crimson Jizo shoulder bib + front cloth apron proud of the stone torso
  const jizoBibCollar = makeInkedMesh(
    new THREE.CylinderGeometry(0.19, 0.24, 0.24, 8),
    palette.lacquerAccent,
    palette,
    { name: 'Jizo_Crimson_Bib', subtleEdges: true },
  );
  jizoBibCollar.position.set(1.48, 0.84, 1.48);
  details.add(jizoBibCollar);

  const jizoBibApron = makeInkedMesh(
    new THREE.BoxGeometry(0.22, 0.24, 0.08),
    palette.lacquerAccent,
    palette,
    { subtleEdges: true },
  );
  jizoBibApron.position.set(1.59, 0.74, 1.59);
  jizoBibApron.rotation.y = Math.PI / 4;
  details.add(jizoBibApron);

  const jizoHead = makeInkedMesh(
    new THREE.SphereGeometry(0.15, 8, 6),
    palette.stone,
    palette,
  );
  jizoHead.position.set(1.48, 1.07, 1.48);
  details.add(jizoHead);

  // Tiny crimson knitted Jizo cap, ceramic offering bowl & stacked prayer pebbles (tsumi-ishi)
  const jizoCap = makeInkedMesh(
    new THREE.SphereGeometry(0.155, 8, 5, 0, Math.PI * 2, 0, Math.PI * 0.52),
    palette.lacquerAccent,
    palette,
    { subtleEdges: true },
  );
  jizoCap.position.set(1.48, 1.09, 1.48);
  details.add(jizoCap);

  const offeringBowl = makeInkedMesh(
    new THREE.CylinderGeometry(0.08, 0.06, 0.07, 7),
    palette.stone,
    palette,
    { subtleEdges: true },
  );
  offeringBowl.position.set(1.68, 0.435, 1.68);
  details.add(offeringBowl);

  for (const [py, pr] of [
    [0.44, 0.07],
    [0.52, 0.055],
    [0.58, 0.04],
  ] as const) {
    const pebble = makeInkedMesh(
      new THREE.DodecahedronGeometry(pr, 0),
      palette.stone,
      palette,
      { noEdges: true },
    );
    pebble.scale.set(1.2, 0.7, 1.2);
    pebble.position.set(1.66, py, 1.34);
    details.add(pebble);
  }

  // Corner roadside ferns (kept strictly inside +/-1.9m)
  addWoodlandFernCluster(details, palette, { x: 1.25, y: 0.14, z: -1.28, scale: 0.56, fronds: 5, seed: 961 });

  return piece;
}

export function buildRukongaiKitPiece(
  pieceId: RukongaiExpansionPieceId,
  palette: SoulSocietyMaterialPalette,
): BuiltKitPiece {
  switch (pieceId) {
    case 'senzaikyuSkyBridge':
      return buildSenzaikyuSkyBridge(palette);
    case 'rukongaiFlagstoneRoad':
      return buildRukongaiFlagstoneRoad(palette);
    case 'rukongaiStreetCross':
      return buildRukongaiStreetCross(palette);
    case 'rukongaiCoveredBridgeGate':
      return buildRukongaiCoveredBridgeGate(palette);
    case 'rukongaiRowhouse':
      return buildRukongaiRowhouse(palette);
    case 'rukongaiTwoStoryCorner':
      return buildRukongaiTwoStoryCorner(palette);
    case 'rukongaiTeaHouse':
      return buildRukongaiTeaHouse(palette);
    case 'rukongaiStorehouse':
      return buildRukongaiStorehouse(palette);
    case 'rukongaiCarpenterYard':
      return buildRukongaiCarpenterYard(palette);
    case 'rukongaiRyokanInn':
      return buildRukongaiRyokanInn(palette);
    case 'rukongaiThatchFarmhouse':
      return buildRukongaiThatchFarmhouse(palette);
    case 'rukongaiWaterwheelMill':
      return buildRukongaiWaterwheelMill(palette);
    case 'rukongaiDistrictGate':
      return buildRukongaiDistrictGate(palette);
    case 'rukongaiSlumAlley':
      return buildRukongaiSlumAlley(palette);
    case 'rukongaiDirtRoad':
      return buildRukongaiDirtRoad(palette);
    case 'rukongaiDirtCross':
      return buildRukongaiDirtCross(palette);
  }
}
