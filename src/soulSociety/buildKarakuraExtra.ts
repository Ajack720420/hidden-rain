import * as THREE from 'three';
import { GRID_UNIT, KarakuraPieceId, KIT_PIECE_MAP } from './kitSpecs';
import { SoulSocietyMaterialPalette } from './mangaMaterials';
import { createMansardRoof, createRoofAssembly, makeInkedMesh } from './geometryHelpers';
import type { BuiltKitPiece } from './buildKitPieces';
import { addAnimeBroadleafTree, addAnimeCedarTree } from './foliageHelpers';

function createEmptyKarakuraExtra(pieceId: KarakuraPieceId): BuiltKitPiece {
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
 * 13. KARAKURA GENERAL HOSPITAL (3x2 cells = 12m x 8m, H ~14.6m)
 * Landmark 4-story urban Japanese medical center with glass curtain facade,
 * covered ambulance entry portico, animated sliding lobby doors, red-cross emblem,
 * and rooftop helipad ('H') for dramatic anime rooftop battles!
 */
function buildKarakuraHospital(palette: SoulSocietyMaterialPalette): BuiltKitPiece {
  const piece = createEmptyKarakuraExtra('karakuraHospital');
  const { foundation, structure, details, roof } = piece.layers;

  const base = makeInkedMesh(new THREE.BoxGeometry(11.6, 0.36, 7.6), palette.stoneDark, palette);
  base.position.y = 0.18;
  foundation.add(base);

  // Main 4-story crisp white/cream hospital tower
  const tower = makeInkedMesh(
    new THREE.BoxGeometry(10.8, 12.2, 6.2),
    palette.plaster,
    palette,
    { name: 'Hospital_Main_Tower' },
  );
  tower.position.set(0, 0.36 + 6.1, -0.35);
  structure.add(tower);

  // 3 Upper hospital ward window bands + concrete floor sunshades
  for (let fl = 0; fl < 3; fl++) {
    const wy = 4.2 + fl * 2.85;
    const winF = makeInkedMesh(
      new THREE.BoxGeometry(9.6, 1.48, 0.12),
      palette.schoolWindow,
      palette,
    );
    winF.position.set(0, wy, 2.78);
    details.add(winF);

    const winB = makeInkedMesh(
      new THREE.BoxGeometry(9.6, 1.48, 0.12),
      palette.schoolWindow,
      palette,
    );
    winB.position.set(0, wy, -3.48);
    details.add(winB);

    const ledge = makeInkedMesh(
      new THREE.BoxGeometry(11.05, 0.22, 6.45),
      palette.karakuraTeal,
      palette,
    );
    ledge.position.set(0, wy + 0.94, -0.35);
    structure.add(ledge);
  }

  // Ground-floor ambulance portico & animated automatic sliding glass lobby doors
  const lobbyBack = makeInkedMesh(
    new THREE.BoxGeometry(3.8, 2.45, 0.2),
    palette.lanternGlow,
    palette,
    { noEdges: true },
  );
  lobbyBack.position.set(0, 1.62, 2.72);
  structure.add(lobbyBack);

  for (const [idx, cx, off] of [
    [0, -0.92, -1.05],
    [1, 0.92, 1.05],
  ] as const) {
    const door = makeInkedMesh(
      new THREE.BoxGeometry(1.78, 2.4, 0.1),
      palette.karakuraGlass,
      palette,
      { name: `Hospital_Lobby_Door_${idx + 1}` },
    );
    door.position.set(cx, 1.62, 2.84);
    details.add(door);
    piece.animatedShoji.push({ mesh: door, closedX: cx, openOffsetX: off });
  }

  const portico = makeInkedMesh(
    new THREE.BoxGeometry(5.6, 0.34, 1.95),
    palette.karakuraTeal,
    palette,
  );
  portico.position.set(0, 3.12, 3.62);
  details.add(portico);

  for (const sx of [-2.35, 2.35]) {
    const col = makeInkedMesh(new THREE.BoxGeometry(0.32, 2.75, 0.32), palette.plaster, palette);
    col.position.set(sx, 1.72, 4.35);
    details.add(col);
  }

  // Bold Crimson Medical Cross Emblem mounted on upper front facade & rooftop sign
  for (const [w, h] of [
    [1.65, 0.48],
    [0.48, 1.65],
  ]) {
    const crossBar = makeInkedMesh(
      new THREE.BoxGeometry(w, h, 0.2),
      palette.lacquerAccent,
      palette,
    );
    crossBar.position.set(0, 13.45, 2.52);
    roof.add(crossBar);
  }

  // Rooftop Parapet, Helipad Circle + 'H' Marking, & HVAC Chillers
  const parapet = makeInkedMesh(
    new THREE.BoxGeometry(11.0, 0.72, 6.4),
    palette.stone,
    palette,
  );
  parapet.position.set(0, 12.82, -0.35);
  roof.add(parapet);

  const heliPad = makeInkedMesh(
    new THREE.CylinderGeometry(2.35, 2.35, 0.14, 20),
    palette.stoneDark,
    palette,
    { name: 'Hospital_Helipad' },
  );
  heliPad.position.set(1.8, 12.92, -0.35);
  roof.add(heliPad);

  const heliRing = makeInkedMesh(
    new THREE.TorusGeometry(1.95, 0.1, 6, 24),
    palette.karakuraOrange,
    palette,
    { noEdges: true },
  );
  heliRing.rotation.x = Math.PI / 2;
  heliRing.position.set(1.8, 13.02, -0.35);
  roof.add(heliRing);

  // Rooftop mechanical elevator room
  const mech = makeInkedMesh(
    new THREE.BoxGeometry(3.2, 1.85, 2.8),
    palette.karakuraCream,
    palette,
  );
  mech.position.set(-3.1, 13.5, -0.8);
  roof.add(mech);

  return piece;
}

/**
 * 14. KARAKURA TRAIN STATION (3x2 cells = 12m x 8m, H ~8.4m)
 * Iconic Japanese commuter rail station with steel rail tracks, raised concrete platform,
 * yellow safety tactile line, blue steel roof canopy, overhead enclosed pedestrian bridge,
 * and station signage.
 */
function buildTrainStation(palette: SoulSocietyMaterialPalette): BuiltKitPiece {
  const piece = createEmptyKarakuraExtra('trainStation');
  const { foundation, structure, details, roof } = piece.layers;

  // Gravel track ballast bed on front half (+Z) + raised passenger platform on back half (-Z)
  const ballast = makeInkedMesh(
    new THREE.BoxGeometry(12.0, 0.24, 3.6),
    palette.stoneDark,
    palette,
    { name: 'Station_Track_Ballast' },
  );
  ballast.position.set(0, 0.12, 2.15);
  foundation.add(ballast);

  // Twin parallel steel rail tracks running flush along X (-6..+6)
  for (const rz of [1.42, 2.82]) {
    const rail = makeInkedMesh(
      new THREE.BoxGeometry(12.0, 0.12, 0.14),
      palette.metalIron,
      palette,
      { subtleEdges: true },
    );
    rail.position.set(0, 0.34, rz);
    details.add(rail);
  }
  for (let i = 0; i < 14; i++) {
    const tie = makeInkedMesh(
      new THREE.BoxGeometry(0.24, 0.1, 2.2),
      palette.woodDark,
      palette,
      { noEdges: true },
    );
    tie.position.set(-5.5 + i * 0.85, 0.27, 2.12);
    foundation.add(tie);
  }

  // Raised concrete commuter platform (-Z side) + bright yellow safety tactile line
  const platform = makeInkedMesh(
    new THREE.BoxGeometry(11.95, 1.15, 4.15),
    palette.stone,
    palette,
    { name: 'Station_Passenger_Platform' },
  );
  platform.position.set(0, 0.575, -1.75);
  foundation.add(platform);

  const safetyLine = makeInkedMesh(
    new THREE.BoxGeometry(11.8, 0.06, 0.28),
    palette.karakuraOrange,
    palette,
    { noEdges: true },
  );
  safetyLine.position.set(0, 1.18, 0.05);
  details.add(safetyLine);

  // Station steel support columns & commuter platform benches
  for (const px of [-4.6, -1.55, 1.55, 4.6]) {
    const col = makeInkedMesh(
      new THREE.BoxGeometry(0.24, 3.3, 0.24),
      palette.karakuraBlue,
      palette,
    );
    col.position.set(px, 1.15 + 1.65, -1.95);
    structure.add(col);
  }

  const bench = makeInkedMesh(
    new THREE.BoxGeometry(3.2, 0.56, 0.62),
    palette.karakuraTeal,
    palette,
  );
  bench.position.set(-3.1, 1.44, -2.55);
  details.add(bench);

  // Hanging Japanese station name board (空座駅) suspended by twin steel rods from canopy
  const nameBoard = makeInkedMesh(
    new THREE.BoxGeometry(2.6, 0.85, 0.16),
    palette.konbiniSign,
    palette,
    { name: 'Station_Signboard' },
  );
  nameBoard.position.set(-3.1, 3.65, -0.65);
  details.add(nameBoard);

  for (const rx of [-4.05, -2.15]) {
    const rod = makeInkedMesh(
      new THREE.CylinderGeometry(0.03, 0.03, 0.56, 6),
      palette.metalIron,
      palette,
      { noEdges: true },
    );
    rod.position.set(rx, 4.3, -0.65);
    details.add(rod);
  }

  // Sloped commuter station roof canopy spanning the platform
  const canopy = makeInkedMesh(
    new THREE.BoxGeometry(11.9, 0.24, 4.35),
    palette.karakuraBlue,
    palette,
    { name: 'Station_Platform_Canopy' },
  );
  canopy.position.set(0, 4.55, -1.75);
  canopy.rotation.x = -0.1;
  roof.add(canopy);

  // Iconic overhead enclosed Japanese station pedestrian overpass bridge!
  const stairTower = makeInkedMesh(
    new THREE.BoxGeometry(2.6, 6.2, 3.4),
    palette.karakuraCream,
    palette,
  );
  stairTower.position.set(3.8, 1.15 + 3.1, -1.9);
  structure.add(stairTower);

  const skybridge = makeInkedMesh(
    new THREE.BoxGeometry(2.4, 2.5, 6.4),
    palette.karakuraCream,
    palette,
    { name: 'Station_Overhead_Concourse' },
  );
  skybridge.position.set(3.8, 6.25, 0.65);
  roof.add(skybridge);

  for (const sx of [-1, 1]) {
    const bridgeWin = makeInkedMesh(
      new THREE.BoxGeometry(0.12, 1.25, 4.8),
      palette.schoolWindow,
      palette,
    );
    bridgeWin.position.set(3.8 + sx * 1.22, 6.3, 0.65);
    roof.add(bridgeWin);
  }

  return piece;
}

/**
 * 15. KARAKURA HILLTOP SHRINE (2x2 cells = 8m x 8m, H ~8.0m)
 * Peaceful neighborhood Shinto shrine perched above stone steps with red Torii gate,
 * traditional wooden sanctuary hall, offering box, and lush sacred trees.
 */
function buildHillShrine(palette: SoulSocietyMaterialPalette): BuiltKitPiece {
  const piece = createEmptyKarakuraExtra('hillShrine');
  const { foundation, structure, details, roof } = piece.layers;

  // Grassy hillside embankment terrace + ascending stone stairs
  const hillBase = makeInkedMesh(
    new THREE.BoxGeometry(7.6, 1.35, 5.4),
    palette.karakuraGrass,
    palette,
  );
  hillBase.position.set(0, 0.675, -1.0);
  foundation.add(hillBase);

  const stoneRetain = makeInkedMesh(
    new THREE.BoxGeometry(7.65, 1.32, 0.35),
    palette.stone,
    palette,
  );
  stoneRetain.position.set(0, 0.66, 1.72);
  foundation.add(stoneRetain);

  for (let s = 0; s < 5; s++) {
    const step = makeInkedMesh(
      new THREE.BoxGeometry(2.5, 0.28, 0.44),
      palette.stoneDark,
      palette,
    );
    step.position.set(0, 0.14 + s * 0.27, 3.45 - s * 0.36);
    foundation.add(step);
  }

  // Iconic vermilion neighborhood Torii gate at top of stairs
  for (const sx of [-1.05, 1.05]) {
    const post = makeInkedMesh(
      new THREE.CylinderGeometry(0.12, 0.15, 3.1, 8),
      palette.lacquerAccent,
      palette,
    );
    post.position.set(sx, 1.35 + 1.55, 1.45);
    structure.add(post);
  }
  const nuki = makeInkedMesh(
    new THREE.BoxGeometry(2.9, 0.2, 0.16),
    palette.lacquerAccent,
    palette,
  );
  nuki.position.set(0, 3.72, 1.45);
  structure.add(nuki);

  const kasagi = makeInkedMesh(
    new THREE.BoxGeometry(3.35, 0.24, 0.32),
    palette.roofRidge,
    palette,
  );
  kasagi.position.set(0, 4.45, 1.45);
  roof.add(kasagi);

  // Traditional timber Shinto Honden sanctuary + wooden saisen offering box
  const shrineBody = makeInkedMesh(
    new THREE.BoxGeometry(4.4, 2.75, 3.1),
    palette.woodWarm,
    palette,
    { name: 'Shrine_Sanctuary_Hall' },
  );
  shrineBody.position.set(0, 1.35 + 1.375, -1.55);
  structure.add(shrineBody);

  const offeringBox = makeInkedMesh(
    new THREE.BoxGeometry(1.35, 0.72, 0.68),
    palette.woodDark,
    palette,
  );
  offeringBox.position.set(0, 1.72, 0.28);
  details.add(offeringBox);

  const shrineRoof = createRoofAssembly(palette, {
    baseW: 5.8,
    baseD: 4.6,
    ridgeW: 4.4,
    ridgeD: 0.36,
    height: 1.95,
    eaveFlare: 0.3,
    withGableInfill: true,
    withGoldFinials: true,
    name: 'Shrine_Kawara_Roof',
  });
  shrineRoof.position.set(0, 4.02, -1.55);
  roof.add(shrineRoof);

  // Flanking AAAA Anime Japanese Shrine Cedar (*Sugi*) trees on upper shrine grounds
  addAnimeCedarTree(structure, roof, palette, {
    x: -2.95,
    y: 1.35,
    z: -1.8,
    scale: 1.02,
    seed: 511,
    namePrefix: 'Shrine_Cedar_L',
  });
  addAnimeCedarTree(structure, roof, palette, {
    x: 2.95,
    y: 1.35,
    z: -1.8,
    scale: 0.96,
    seed: 523,
    namePrefix: 'Shrine_Cedar_R',
  });

  return piece;
}

/**
 * 16. GAME CENTER & RAMEN CORNER (2x2 cells = 8m x 8m, H ~9.2m)
 * Vibrant multi-story downtown Karakura commercial building with bold orange & teal facade,
 * stacked glowing manga signs, animated glass doors, and rooftop billboard structure.
 */
function buildRamenArcade(palette: SoulSocietyMaterialPalette): BuiltKitPiece {
  const piece = createEmptyKarakuraExtra('ramenArcade');
  const { foundation, structure, details, roof } = piece.layers;

  const base = makeInkedMesh(new THREE.BoxGeometry(7.6, 0.28, 7.6), palette.stoneDark, palette);
  base.position.y = 0.14;
  foundation.add(base);

  // Lower arcade/ramen storefront + upper colorful commercial floors
  const lower = makeInkedMesh(
    new THREE.BoxGeometry(7.1, 3.2, 6.2),
    palette.karakuraTeal,
    palette,
  );
  lower.position.set(0, 0.28 + 1.6, -0.3);
  structure.add(lower);

  const upper = makeInkedMesh(
    new THREE.BoxGeometry(7.1, 4.1, 6.0),
    palette.karakuraOrange,
    palette,
    { name: 'Arcade_Upper_Facade' },
  );
  upper.position.set(0, 3.48 + 2.05, -0.35);
  structure.add(upper);

  // Lit glass storefront interior + animated sliding entrance doors
  const lit = makeInkedMesh(
    new THREE.BoxGeometry(5.6, 2.35, 0.18),
    palette.lanternGlow,
    palette,
    { noEdges: true },
  );
  lit.position.set(0, 1.52, 2.75);
  details.add(lit);

  for (const [idx, cx, off] of [
    [0, -0.82, -0.92],
    [1, 0.82, 0.92],
  ] as const) {
    const door = makeInkedMesh(
      new THREE.BoxGeometry(1.58, 2.32, 0.1),
      palette.karakuraGlass,
      palette,
    );
    door.position.set(cx, 1.52, 2.86);
    details.add(door);
    piece.animatedShoji.push({ mesh: door, closedX: cx, openOffsetX: off });
  }

  // Bold projecting manga vertical & horizontal neon signs anchored by steel wall brackets
  const signLeft = makeInkedMesh(
    new THREE.BoxGeometry(0.28, 4.4, 1.15),
    palette.shopSign,
    palette,
  );
  signLeft.position.set(-3.82, 4.9, 1.85);
  details.add(signLeft);

  for (const by of [3.55, 6.25]) {
    const bracket = makeInkedMesh(
      new THREE.BoxGeometry(0.42, 0.14, 0.16),
      palette.metalIron,
      palette,
      { subtleEdges: true },
    );
    bracket.position.set(-3.64, by, 1.85);
    details.add(bracket);
  }

  const signFront = makeInkedMesh(
    new THREE.BoxGeometry(5.8, 1.15, 0.24),
    palette.konbiniSign,
    palette,
  );
  signFront.position.set(0, 3.65, 2.95);
  details.add(signFront);

  const upWin = makeInkedMesh(
    new THREE.BoxGeometry(5.2, 1.75, 0.12),
    palette.karakuraGlass,
    palette,
  );
  upWin.position.set(0, 5.65, 2.68);
  details.add(upWin);

  // Rooftop anime city billboard sign frame
  const board = makeInkedMesh(
    new THREE.BoxGeometry(5.6, 1.75, 0.22),
    palette.vendingRed,
    palette,
    { name: 'Arcade_Rooftop_Billboard' },
  );
  board.position.set(0, 8.45, 1.85);
  roof.add(board);

  return piece;
}

/**
 * 17. TOWN ROAD 90° TURN (1x1 cell = 4m x 4m, connects +X and +Z flush with Town Road!)
 */
function buildRoadCorner(palette: SoulSocietyMaterialPalette): BuiltKitPiece {
  const piece = createEmptyKarakuraExtra('roadCorner');
  const { foundation, details } = piece.layers;

  const base = makeInkedMesh(
    new THREE.BoxGeometry(GRID_UNIT, 0.12, GRID_UNIT),
    palette.asphaltRoad,
    palette,
    { name: 'Road_Corner_Deck', subtleEdges: true },
  );
  base.position.y = 0.06;
  foundation.add(base);

  // Outer sidewalk curbs along -Z and -X edges + inner corner sidewalk square at (+X, +Z)
  const curbNorth = makeInkedMesh(
    new THREE.BoxGeometry(GRID_UNIT, 0.18, 0.54),
    palette.stone,
    palette,
    { subtleEdges: true },
  );
  curbNorth.position.set(0, 0.11, -1.73);
  details.add(curbNorth);

  const curbWest = makeInkedMesh(
    new THREE.BoxGeometry(0.54, 0.18, GRID_UNIT),
    palette.stone,
    palette,
    { subtleEdges: true },
  );
  curbWest.position.set(-1.73, 0.11, 0);
  details.add(curbWest);

  const innerCorner = makeInkedMesh(
    new THREE.BoxGeometry(0.68, 0.18, 0.68),
    palette.stone,
    palette,
    { subtleEdges: true },
  );
  innerCorner.position.set(1.66, 0.11, 1.66);
  details.add(innerCorner);

  // Corner reflective pedestrian safety bollard
  const bollard = makeInkedMesh(
    new THREE.CylinderGeometry(0.08, 0.08, 0.85, 6),
    palette.karakuraOrange,
    palette,
  );
  bollard.position.set(1.68, 0.52, 1.68);
  details.add(bollard);

  return piece;
}

/**
 * 18. TOWN ROAD T-JUNCTION (1x1 cell = 4m x 4m, connects -X, +X, and +Z flush!)
 */
function buildRoadTjunction(palette: SoulSocietyMaterialPalette): BuiltKitPiece {
  const piece = createEmptyKarakuraExtra('roadTjunction');
  const { foundation, structure, details, roof } = piece.layers;

  const deck = makeInkedMesh(
    new THREE.BoxGeometry(GRID_UNIT, 0.12, GRID_UNIT),
    palette.crosswalk,
    palette,
    { name: 'Road_TJunction_Deck', subtleEdges: true },
  );
  deck.position.y = 0.06;
  foundation.add(deck);

  // Continuous sidewalk curb along top (-Z) edge + two lower corner curbs (+Z)
  const topCurb = makeInkedMesh(
    new THREE.BoxGeometry(GRID_UNIT, 0.18, 0.54),
    palette.stone,
    palette,
    { subtleEdges: true },
  );
  topCurb.position.set(0, 0.11, -1.73);
  details.add(topCurb);

  for (const sx of [-1, 1]) {
    const cornerCurb = makeInkedMesh(
      new THREE.BoxGeometry(0.62, 0.18, 0.62),
      palette.stone,
      palette,
      { subtleEdges: true },
    );
    cornerCurb.position.set(sx * 1.69, 0.11, 1.69);
    details.add(cornerCurb);
  }

  // Curved Japanese urban streetlamp pole on north sidewalk
  const lampPole = makeInkedMesh(
    new THREE.CylinderGeometry(0.06, 0.08, 4.4, 8),
    palette.metalIron,
    palette,
  );
  lampPole.position.set(1.35, 2.25, -1.68);
  structure.add(lampPole);

  const lampHead = makeInkedMesh(
    new THREE.BoxGeometry(0.55, 0.16, 0.24),
    palette.lanternGlow,
    palette,
  );
  lampHead.position.set(1.1, 4.45, -1.68);
  roof.add(lampHead);

  return piece;
}

/**
 * 19. KARAKURA CONCRETE RIVER (2x1 cells = 8m x 4m, snaps flush with Riverbank Bridge!)
 * Iconic Japanese urban concrete-walled river canal with safety railings and grassy trim.
 */
function buildRiverChannel(palette: SoulSocietyMaterialPalette): BuiltKitPiece {
  const piece = createEmptyKarakuraExtra('riverChannel');
  const { foundation, details } = piece.layers;

  const water = makeInkedMesh(
    new THREE.BoxGeometry(8.0, 0.09, 2.76),
    palette.karakuraRiver,
    palette,
    { name: 'Karakura_Concrete_River_Water', noEdges: true, castShadow: false },
  );
  water.position.y = 0.05;
  foundation.add(water);

  // Matching sloped concrete riverbanks + white safety promenade railings
  for (const sz of [-1, 1]) {
    const bank = makeInkedMesh(
      new THREE.BoxGeometry(8.0, 0.65, 0.72),
      palette.stone,
      palette,
    );
    bank.position.set(0, 0.325, sz * 1.64);
    foundation.add(bank);

    const railTop = makeInkedMesh(
      new THREE.BoxGeometry(7.92, 0.1, 0.1),
      palette.plaster,
      palette,
    );
    railTop.position.set(0, 1.18, sz * 1.42);
    details.add(railTop);

    for (const px of [-3.6, -1.8, 0, 1.8, 3.6]) {
      const post = makeInkedMesh(
        new THREE.BoxGeometry(0.1, 0.56, 0.1),
        palette.metalIron,
        palette,
      );
      post.position.set(px, 0.92, sz * 1.42);
      details.add(post);
    }
  }

  return piece;
}

/**
 * 20. RAILROAD CROSSING / FUMIKIRI (2x1 cells = 8m x 4m, H ~4.4m)
 * Classic Japanese anime train crossing: steel rail tracks spanning X, asphalt road crossing Z,
 * yellow/black barrier poles, twin red warning beacons, and overhead catenary masts!
 */
function buildRailCrossing(palette: SoulSocietyMaterialPalette): BuiltKitPiece {
  const piece = createEmptyKarakuraExtra('railCrossing');
  const { foundation, structure, details, roof } = piece.layers;

  // Gravel track bed spanning X + asphalt road crossing along Z
  const ballast = makeInkedMesh(
    new THREE.BoxGeometry(8.0, 0.14, 3.92),
    palette.stoneDark,
    palette,
  );
  ballast.position.y = 0.07;
  foundation.add(ballast);

  const roadStrip = makeInkedMesh(
    new THREE.BoxGeometry(3.8, 0.18, 4.0),
    palette.asphaltRoad,
    palette,
    { name: 'Crossing_Road_Deck' },
  );
  roadStrip.position.y = 0.09;
  foundation.add(roadStrip);

  // Twin steel railway rails spanning full 8m X width
  for (const rz of [-0.72, 0.72]) {
    const rail = makeInkedMesh(
      new THREE.BoxGeometry(8.0, 0.1, 0.14),
      palette.metalIron,
      palette,
      { subtleEdges: true },
    );
    rail.position.set(0, 0.22, rz);
    details.add(rail);
  }
  for (let i = 0; i < 10; i++) {
    const tie = makeInkedMesh(
      new THREE.BoxGeometry(0.22, 0.08, 2.1),
      palette.woodDark,
      palette,
      { noEdges: true },
    );
    tie.position.set(-3.6 + i * 0.8, 0.16, 0);
    foundation.add(tie);
  }

  // Twin iconic Japanese yellow/black striped Fumikiri signal masts & barrier arms!
  for (const [mx, mz, armDir] of [
    [-2.25, 1.55, 1],
    [2.25, -1.55, -1],
  ] as const) {
    const mast = makeInkedMesh(
      new THREE.CylinderGeometry(0.09, 0.11, 3.85, 8),
      palette.karakuraOrange,
      palette,
      { name: 'Fumikiri_Warning_Mast' },
    );
    mast.position.set(mx, 2.02, mz);
    structure.add(mast);

    // Crossbuck X warning sign
    for (const ang of [0.65, -0.65]) {
      const xBar = makeInkedMesh(
        new THREE.BoxGeometry(1.15, 0.16, 0.08),
        palette.karakuraOrange,
        palette,
      );
      xBar.position.set(mx, 3.45, mz + (mz > 0 ? 0.14 : -0.14));
      xBar.rotation.z = ang;
      roof.add(xBar);
    }

    // Twin red flashing beacon lights
    for (const bx of [-0.26, 0.26]) {
      const lamp = makeInkedMesh(
        new THREE.CylinderGeometry(0.14, 0.14, 0.16, 10),
        palette.lacquerAccent,
        palette,
        { noEdges: true },
      );
      lamp.rotation.x = Math.PI / 2;
      lamp.position.set(mx + bx, 2.72, mz + (mz > 0 ? 0.14 : -0.14));
      details.add(lamp);
    }

    // Symmetrical closed crossing barrier pole arm resting cleanly across the road
    const barrierPivot = makeInkedMesh(
      new THREE.BoxGeometry(0.28, 0.28, 0.28),
      palette.metalIron,
      palette,
    );
    barrierPivot.position.set(mx, 1.18, mz);
    details.add(barrierPivot);

    const barrierArm = makeInkedMesh(
      new THREE.BoxGeometry(3.1, 0.12, 0.12),
      palette.karakuraOrange,
      palette,
    );
    barrierArm.position.set(mx + armDir * 1.55, 1.18, mz);
    details.add(barrierArm);
  }

  return piece;
}

/**
 * 21. ICHIGO'S SCHOOL GATE & YARD (3x2 cells = 12m x 8m, H ~6.6m)
 * Iconic Karakura High School main gate entrance & campus courtyard featuring twin stone
 * gateposts, animated sliding iron school gate, covered bicycle parking shelter, painted
 * half-court basketball hoop, brick perimeter wall, lunch hangout bench, and shade trees.
 */
function buildIchigoSchoolYard(palette: SoulSocietyMaterialPalette): BuiltKitPiece {
  const piece = createEmptyKarakuraExtra('ichigoSchoolYard');
  const { foundation, structure, details, roof } = piece.layers;

  // Concrete & asphalt school courtyard pad
  const yard = makeInkedMesh(
    new THREE.BoxGeometry(11.6, 0.2, 7.6),
    palette.stone,
    palette,
    { name: 'School_Yard_Pad' },
  );
  yard.position.y = 0.1;
  foundation.add(yard);

  // Painted basketball / sports court surface on right half
  const court = makeInkedMesh(
    new THREE.BoxGeometry(4.8, 0.22, 4.6),
    palette.karakuraTeal,
    palette,
    { subtleEdges: true },
  );
  court.position.set(2.8, 0.11, -0.8);
  foundation.add(court);

  // Front red-brick school perimeter wall flanking the central gate driveway
  for (const [wx, ww] of [
    [-3.75, 4.0],
    [3.75, 4.0],
  ] as const) {
    const wall = makeInkedMesh(
      new THREE.BoxGeometry(ww, 1.75, 0.42),
      palette.karakuraBrick,
      palette,
    );
    wall.position.set(wx, 0.2 + 0.875, 3.45);
    structure.add(wall);

    const cap = makeInkedMesh(
      new THREE.BoxGeometry(ww + 0.1, 0.16, 0.52),
      palette.stone,
      palette,
    );
    cap.position.set(wx, 2.02, 3.45);
    structure.add(cap);
  }

  // Twin Iconic Karakura High School Stone Gate Pillars + School Nameplate
  for (const sx of [-1, 1]) {
    const pillar = makeInkedMesh(
      new THREE.BoxGeometry(0.68, 2.65, 0.68),
      palette.stone,
      palette,
      { name: 'School_Gate_Pillar' },
    );
    pillar.position.set(sx * 1.72, 0.2 + 1.325, 3.45);
    structure.add(pillar);

    const lamp = makeInkedMesh(
      new THREE.BoxGeometry(0.42, 0.34, 0.42),
      palette.lanternGlow,
      palette,
    );
    lamp.position.set(sx * 1.72, 3.02, 3.45);
    details.add(lamp);
  }

  const plaque = makeInkedMesh(
    new THREE.BoxGeometry(0.32, 1.35, 0.08),
    palette.metalIron,
    palette,
  );
  plaque.position.set(1.72, 1.55, 3.82);
  details.add(plaque);

  // Animated sliding steel school entrance gate (slides open cleanly!)
  const gatePanel = makeInkedMesh(
    new THREE.BoxGeometry(2.75, 1.55, 0.12),
    palette.metalIron,
    palette,
    { name: 'School_Sliding_Gate' },
  );
  gatePanel.position.set(0, 0.98, 3.42);
  details.add(gatePanel);
  piece.animatedShoji.push({ mesh: gatePanel, closedX: 0, openOffsetX: -2.45 });

  // Covered Bicycle Parking Shelter (駐輪場) on left yard with stylized parked bikes
  for (const bx of [-4.8, -1.6]) {
    for (const bz of [-2.8, -0.4]) {
      const post = makeInkedMesh(
        new THREE.CylinderGeometry(0.07, 0.07, 2.35, 6),
        palette.metalIron,
        palette,
      );
      post.position.set(bx, 0.2 + 1.175, bz);
      structure.add(post);
    }
  }
  const bikeRoof = makeInkedMesh(
    new THREE.BoxGeometry(3.8, 0.14, 2.95),
    palette.karakuraBlue,
    palette,
    { name: 'Bike_Shelter_Roof' },
  );
  bikeRoof.position.set(-3.2, 2.62, -1.6);
  bikeRoof.rotation.x = 0.12;
  roof.add(bikeRoof);

  for (let i = 0; i < 4; i++) {
    const bx = -4.35 + i * 0.78;
    const wheelF = makeInkedMesh(
      new THREE.TorusGeometry(0.3, 0.05, 6, 12),
      palette.metalIron,
      palette,
      { noEdges: true },
    );
    wheelF.rotation.y = Math.PI / 2;
    wheelF.position.set(bx, 0.52, -1.15);
    details.add(wheelF);

    const frame = makeInkedMesh(
      new THREE.BoxGeometry(0.12, 0.45, 0.95),
      i % 2 === 0 ? palette.karakuraOrange : palette.karakuraTeal,
      palette,
    );
    frame.position.set(bx, 0.78, -1.65);
    details.add(frame);
  }

  // Basketball Hoop & Backboard on sports court with gooseneck support arm & rim bracket
  const hoopPole = makeInkedMesh(
    new THREE.CylinderGeometry(0.09, 0.1, 3.6, 6),
    palette.metalIron,
    palette,
  );
  hoopPole.position.set(4.85, 0.2 + 1.8, -1.2);
  structure.add(hoopPole);

  const hoopArm = makeInkedMesh(
    new THREE.BoxGeometry(0.42, 0.12, 0.12),
    palette.metalIron,
    palette,
    { subtleEdges: true },
  );
  hoopArm.position.set(4.68, 3.65, -1.2);
  structure.add(hoopArm);

  const backboard = makeInkedMesh(
    new THREE.BoxGeometry(0.12, 1.15, 1.75),
    palette.plaster,
    palette,
  );
  backboard.position.set(4.52, 3.65, -1.2);
  details.add(backboard);

  const rimMount = makeInkedMesh(
    new THREE.BoxGeometry(0.16, 0.1, 0.16),
    palette.lacquerAccent,
    palette,
    { noEdges: true },
  );
  rimMount.position.set(4.42, 3.3, -1.2);
  details.add(rimMount);

  const rim = makeInkedMesh(
    new THREE.TorusGeometry(0.28, 0.04, 6, 12),
    palette.lacquerAccent,
    palette,
    { noEdges: true },
  );
  rim.rotation.x = Math.PI / 2;
  rim.position.set(4.15, 3.3, -1.2);
  details.add(rim);

  // School Lunch Hangout Bench + Lush Campus Zelkova Shade Trees
  const bench = makeInkedMesh(new THREE.BoxGeometry(2.1, 0.48, 0.62), palette.woodWarm, palette);
  bench.position.set(-3.1, 0.44, 1.55);
  details.add(bench);

  // Flanking AAAA Anime Campus Zelkova Shade Trees
  addAnimeBroadleafTree(structure, roof, palette, {
    x: -4.85,
    y: 0.2,
    z: 2.25,
    scale: 0.94,
    seed: 311,
    namePrefix: 'School_Zelkova_L',
  });
  addAnimeBroadleafTree(structure, roof, palette, {
    x: 4.95,
    y: 0.2,
    z: 2.25,
    scale: 0.9,
    seed: 329,
    namePrefix: 'School_Zelkova_R',
  });

  return piece;
}

/**
 * 22. VISORED WAREHOUSE HANGOUT (3x2 cells = 12m x 8m, H ~8.8m)
 * Iconic abandoned Karakura industrial warehouse where Shinji Hirako & the Visoreds
 * hung out and trained Ichigo's Hollow skills: weathered corrugated steel & brick facade,
 * arched factory skylight roof, giant animated sliding bay doors, exterior catwalk & water tower.
 */
function buildVisoredWarehouse(palette: SoulSocietyMaterialPalette): BuiltKitPiece {
  const piece = createEmptyKarakuraExtra('visoredWarehouse');
  const { foundation, structure, details, roof } = piece.layers;

  // Cracked industrial concrete slab foundation
  const slab = makeInkedMesh(
    new THREE.BoxGeometry(11.6, 0.3, 7.6),
    palette.stoneDark,
    palette,
    { name: 'Warehouse_Concrete_Slab' },
  );
  slab.position.y = 0.15;
  foundation.add(slab);

  // Lower brick & concrete warehouse walls + upper corrugated industrial facade
  const lowerBody = makeInkedMesh(
    new THREE.BoxGeometry(9.6, 2.8, 5.8),
    palette.karakuraBrick,
    palette,
  );
  lowerBody.position.set(-0.4, 0.3 + 1.4, -0.35);
  structure.add(lowerBody);

  const upperBody = makeInkedMesh(
    new THREE.BoxGeometry(9.6, 3.2, 5.8),
    palette.karakuraCream,
    palette,
    { name: 'Visored_Warehouse_Shell' },
  );
  upperBody.position.set(-0.4, 3.1 + 1.6, -0.35);
  structure.add(upperBody);

  // Industrial steel exterior structural ribs along front wall
  for (const rx of [-4.8, -2.5, 1.7, 4.0]) {
    const rib = makeInkedMesh(new THREE.BoxGeometry(0.24, 6.0, 0.24), palette.metalIron, palette);
    rib.position.set(rx, 3.3, 2.58);
    details.add(rib);
  }

  // Warm-lit interior training floor recess visible when giant bay doors slide open!
  const interior = makeInkedMesh(
    new THREE.BoxGeometry(4.0, 3.4, 0.14),
    palette.lanternGlow,
    palette,
    { noEdges: true },
  );
  interior.position.set(-0.4, 2.0, 2.52);
  details.add(interior);

  // Giant Twin Animated Industrial Sliding Warehouse Bay Doors
  for (const [cx, off] of [
    [-1.4, -1.75],
    [0.6, 1.75],
  ] as const) {
    const bayDoor = makeInkedMesh(
      new THREE.BoxGeometry(1.96, 3.45, 0.14),
      palette.karakuraTeal,
      palette,
      { name: 'Warehouse_Bay_Door' },
    );
    bayDoor.position.set(cx, 2.02, 2.68);
    details.add(bayDoor);
    piece.animatedShoji.push({ mesh: bayDoor, closedX: cx, openOffsetX: off });
  }

  // Overhead steel door rail track & warning lamps
  const doorTrack = makeInkedMesh(
    new THREE.BoxGeometry(7.2, 0.22, 0.26),
    palette.metalIron,
    palette,
  );
  doorTrack.position.set(-0.4, 3.88, 2.7);
  details.add(doorTrack);

  // High industrial clerestory factory windows along upper wall
  for (const wx of [-3.4, -1.4, 0.6, 2.6]) {
    const win = makeInkedMesh(
      new THREE.BoxGeometry(1.45, 1.05, 0.12),
      palette.karakuraGlass,
      palette,
    );
    win.position.set(wx, 5.15, 2.58);
    details.add(win);
  }

  // Solid Pitched Corrugated Industrial Warehouse Roof + Seated Clerestory Monitor Skylight
  const gableShape = new THREE.Shape();
  gableShape.moveTo(-2.9, 0);
  gableShape.lineTo(2.9, 0);
  gableShape.lineTo(0, 1.45);
  gableShape.closePath();
  const gableGeo = new THREE.ExtrudeGeometry(gableShape, {
    depth: 9.6,
    bevelEnabled: false,
  });
  gableGeo.translate(0, 0, -4.8);
  gableGeo.rotateY(Math.PI / 2);
  const gableCore = makeInkedMesh(gableGeo, palette.karakuraCream, palette, {
    name: 'Warehouse_Gable_Core',
  });
  gableCore.position.set(-0.4, 6.3, -0.35);
  roof.add(gableCore);

  const roofSlopeAngle = Math.atan2(1.45, 2.9);
  for (const sz of [-1, 1]) {
    const slope = makeInkedMesh(
      new THREE.BoxGeometry(10.2, 0.18, 3.55),
      palette.roofTile,
      palette,
      { name: 'Warehouse_Corrugated_Roof' },
    );
    slope.position.set(-0.4, 7.06, -0.35 + sz * 1.54);
    slope.rotation.x = sz * roofSlopeAngle;
    roof.add(slope);
  }

  const skylightBase = makeInkedMesh(
    new THREE.BoxGeometry(6.8, 0.36, 1.55),
    palette.metalIron,
    palette,
  );
  skylightBase.position.set(-0.4, 7.72, -0.35);
  roof.add(skylightBase);

  const skylight = makeInkedMesh(
    new THREE.BoxGeometry(6.5, 0.64, 1.32),
    palette.karakuraGlass,
    palette,
  );
  skylight.position.set(-0.4, 8.16, -0.35);
  roof.add(skylight);

  const skylightCap = makeInkedMesh(
    new THREE.BoxGeometry(7.1, 0.18, 1.65),
    palette.metalIron,
    palette,
  );
  skylightCap.position.set(-0.4, 8.56, -0.35);
  roof.add(skylightCap);

  // Exterior Steel Hangout Catwalk Balcony + Stairs & Rooftop Water Tank on right side
  const catwalk = makeInkedMesh(
    new THREE.BoxGeometry(1.35, 0.16, 5.2),
    palette.metalIron,
    palette,
  );
  catwalk.position.set(5.0, 3.4, -0.35);
  structure.add(catwalk);

  for (const sz of [-2.6, 2.0]) {
    const leg = makeInkedMesh(new THREE.BoxGeometry(0.14, 3.2, 0.14), palette.metalIron, palette);
    leg.position.set(5.55, 1.8, sz);
    structure.add(leg);
  }

  const stairStringer = makeInkedMesh(
    new THREE.BoxGeometry(0.95, 0.24, 3.6),
    palette.metalIron,
    palette,
  );
  stairStringer.position.set(5.05, 1.8, 2.2);
  stairStringer.rotation.x = 0.72;
  details.add(stairStringer);

  // Stacked hangout crates & rusty industrial drums outside entrance
  for (const [dx, dz, mat] of [
    [-4.35, 3.1, palette.karakuraOrange],
    [-3.75, 3.18, palette.karakuraBlue],
    [3.65, 3.05, palette.woodWarm],
  ] as const) {
    const drum = makeInkedMesh(
      new THREE.CylinderGeometry(0.32, 0.32, 0.88, 8),
      mat,
      palette,
    );
    drum.position.set(dx, 0.74, dz);
    details.add(drum);
  }

  return piece;
}

/**
 * 23. RIVERBANK HANGOUT SLOPE (2x2 cells = 8m x 8m, H ~5.6m)
 * Iconic Bleach after-school Karakura riverbank hangout spot where Ichigo, Rukia,
 * Chad & Orihime hung out: terraced lush grass embankment slope, wide concrete steps,
 * riverside railing, park bench, drink vending machine, warm streetlamp, and shade tree.
 */
function buildRiverbankHangout(palette: SoulSocietyMaterialPalette): BuiltKitPiece {
  const piece = createEmptyKarakuraExtra('riverbankHangout');
  const { foundation, structure, details, roof } = piece.layers;

  // Lower riverside concrete promenade deck
  const deck = makeInkedMesh(
    new THREE.BoxGeometry(7.96, 0.24, 7.96),
    palette.stone,
    palette,
    { name: 'Riverbank_Promenade_Base' },
  );
  deck.position.y = 0.12;
  foundation.add(deck);

  // Stepped lush green grassy riverbank embankment slope rising toward back (-Z)
  const tiers: Array<[number, number, number, number]> = [
    [7.8, 0.45, 4.4, -1.6],
    [7.8, 0.45, 3.3, -2.15],
    [7.8, 0.45, 2.2, -2.7],
    [7.8, 0.45, 1.1, -3.25],
  ];
  tiers.forEach(([w, h, d, z], idx) => {
    const turf = makeInkedMesh(
      new THREE.BoxGeometry(w, h, d),
      idx % 2 === 0 ? palette.karakuraGrass : palette.karakuraLeafBright,
      palette,
      { subtleEdges: true },
    );
    turf.position.set(0, 0.24 + h * 0.5 + idx * 0.42, z);
    foundation.add(turf);
  });

  // Wide central concrete hangout steps cut cleanly down the grass embankment
  for (let i = 0; i < 4; i++) {
    const step = makeInkedMesh(
      new THREE.BoxGeometry(2.6, 0.44, 0.85),
      palette.stone,
      palette,
    );
    step.position.set(0, 0.42 + i * 0.42, 0.25 - i * 0.72);
    structure.add(step);
  }

  // Front concrete safety curb & tubular steel riverfront handrail
  const railBar = makeInkedMesh(new THREE.BoxGeometry(7.6, 0.08, 0.08), palette.metalIron, palette);
  railBar.position.set(0, 1.15, 3.58);
  details.add(railBar);
  for (const px of [-3.5, -1.75, 0, 1.75, 3.5]) {
    const post = makeInkedMesh(new THREE.BoxGeometry(0.09, 0.95, 0.09), palette.metalIron, palette);
    post.position.set(px, 0.72, 3.58);
    details.add(post);
  }

  // Classic wooden hangout park bench facing the river with grounded iron legs & backrest struts
  const benchSeat = makeInkedMesh(
    new THREE.BoxGeometry(2.15, 0.14, 0.58),
    palette.woodWarm,
    palette,
  );
  benchSeat.position.set(-1.65, 0.65, 1.85);
  details.add(benchSeat);

  const benchBack = makeInkedMesh(
    new THREE.BoxGeometry(2.15, 0.46, 0.1),
    palette.woodWarm,
    palette,
  );
  benchBack.position.set(-1.65, 0.96, 1.56);
  details.add(benchBack);

  for (const bx of [-2.48, -0.82]) {
    const legF = makeInkedMesh(new THREE.BoxGeometry(0.1, 0.42, 0.1), palette.metalIron, palette);
    legF.position.set(bx, 0.42, 2.04);
    details.add(legF);

    const legB = makeInkedMesh(new THREE.BoxGeometry(0.1, 0.88, 0.1), palette.metalIron, palette);
    legB.position.set(bx, 0.65, 1.58);
    details.add(legB);
  }

  // Iconic Karakura red drink vending machine seated on concrete pad on upper terrace
  const vendPad = makeInkedMesh(
    new THREE.BoxGeometry(1.32, 0.18, 0.94),
    palette.stone,
    palette,
    { subtleEdges: true },
  );
  vendPad.position.set(2.55, 1.88, -2.95);
  foundation.add(vendPad);

  const vending = makeInkedMesh(
    new THREE.BoxGeometry(1.15, 1.95, 0.76),
    palette.vendingRed,
    palette,
  );
  vending.position.set(2.55, 1.96 + 0.975, -2.95);
  details.add(vending);

  const vendGlow = makeInkedMesh(
    new THREE.BoxGeometry(0.92, 0.9, 0.08),
    palette.lanternGlow,
    palette,
  );
  vendGlow.position.set(2.55, 3.16, -2.54);
  details.add(vendGlow);

  // Tall steel riverbank streetlamp
  const lampPole = makeInkedMesh(
    new THREE.CylinderGeometry(0.07, 0.1, 4.4, 6),
    palette.metalIron,
    palette,
  );
  lampPole.position.set(2.8, 0.24 + 2.2, 2.55);
  structure.add(lampPole);

  const lampHead = makeInkedMesh(
    new THREE.BoxGeometry(0.55, 0.28, 0.32),
    palette.lanternGlow,
    palette,
  );
  lampHead.position.set(2.5, 4.65, 2.55);
  roof.add(lampHead);

  // AAAA Anime overhanging Zelkova shade tree crowning the riverbank grass slope
  addAnimeBroadleafTree(structure, roof, palette, {
    x: -2.55,
    y: 1.85,
    z: -2.65,
    scale: 0.96,
    seed: 419,
    namePrefix: 'Riverbank_Zelkova',
  });

  return piece;
}

/**
 * 24. KARAKURA CHILDREN'S PARK (3x2 cells = 12m x 8m, H ~5.2m)
 * Iconic Bleach Japanese neighborhood Jido Koen playground:
 * sandy lot with teal safety fence, red-and-orange slide, twin-seat blue swing set,
 * orange climbing jungle gym, sandbox with blue drinking fountain, tall park clock, bench & trees.
 */
function buildChildrensPlayground(palette: SoulSocietyMaterialPalette): BuiltKitPiece {
  const piece = createEmptyKarakuraExtra('childrensPlayground');
  const { foundation, structure, details, roof } = piece.layers;

  // Concrete park sidewalk apron + soft golden-sand play lot inside
  const apron = makeInkedMesh(
    new THREE.BoxGeometry(11.96, 0.2, 7.96),
    palette.stone,
    palette,
    { name: 'Playground_Concrete_Apron' },
  );
  apron.position.y = 0.1;
  foundation.add(apron);

  const sandLot = makeInkedMesh(
    new THREE.BoxGeometry(10.8, 0.08, 6.8),
    palette.karakuraCream,
    palette,
    { name: 'Playground_Sand_Lot', subtleEdges: true },
  );
  sandLot.position.y = 0.24;
  foundation.add(sandLot);

  // Low teal steel park perimeter fence leaving an open front entrance gap
  for (const [fx, fz, fw, fd] of [
    [0, -3.55, 11.1, 0.08],
    [-5.55, 0, 0.08, 7.1],
    [5.55, 0, 0.08, 7.1],
    [-3.55, 3.55, 4.0, 0.08],
    [3.55, 3.55, 4.0, 0.08],
  ] as const) {
    const topBar = makeInkedMesh(new THREE.BoxGeometry(fw, 0.09, fd), palette.karakuraTeal, palette);
    topBar.position.set(fx, 1.08, fz);
    details.add(topBar);

    const midBar = makeInkedMesh(new THREE.BoxGeometry(fw, 0.07, fd), palette.karakuraTeal, palette);
    midBar.position.set(fx, 0.64, fz);
    details.add(midBar);
  }
  for (const [px, pz] of [
    [-5.55, -3.55],
    [0, -3.55],
    [5.55, -3.55],
    [-5.55, 3.55],
    [-1.55, 3.55],
    [1.55, 3.55],
    [5.55, 3.55],
  ] as const) {
    const post = makeInkedMesh(new THREE.BoxGeometry(0.11, 0.92, 0.11), palette.karakuraTeal, palette);
    post.position.set(px, 0.66, pz);
    details.add(post);
  }

  // 1. BRIGHT RED & ORANGE PLAYGROUND SLIDE (left-center)
  const slidePlatform = makeInkedMesh(
    new THREE.BoxGeometry(1.15, 0.14, 1.15),
    palette.karakuraOrange,
    palette,
    { name: 'Playground_Slide_Deck' },
  );
  slidePlatform.position.set(-3.4, 2.05, -0.6);
  structure.add(slidePlatform);

  for (const lx of [-3.9, -2.9]) {
    for (const lz of [-1.1, -0.1]) {
      const leg = makeInkedMesh(new THREE.BoxGeometry(0.1, 1.85, 0.1), palette.metalIron, palette);
      leg.position.set(lx, 1.18, lz);
      structure.add(leg);
    }
    const guard = makeInkedMesh(new THREE.BoxGeometry(0.08, 0.65, 1.15), palette.karakuraOrange, palette);
    guard.position.set(lx, 2.42, -0.6);
    details.add(guard);
  }

  // Slide ladder climbing up from rear (-Z)
  for (let i = 0; i < 5; i++) {
    const rung = makeInkedMesh(new THREE.BoxGeometry(0.86, 0.08, 0.12), palette.metalIron, palette);
    rung.position.set(-3.4, 0.56 + i * 0.34, -1.95 + i * 0.18);
    details.add(rung);
  }
  for (const rx of [-3.82, -2.98]) {
    const rail = makeInkedMesh(new THREE.BoxGeometry(0.08, 2.25, 0.08), palette.karakuraBlue, palette);
    rail.position.set(rx, 1.25, -1.55);
    rail.rotation.x = 0.42;
    structure.add(rail);
  }

  // Bright red sloped chute descending cleanly to the sand (+Z)
  const chute = makeInkedMesh(
    new THREE.BoxGeometry(0.95, 0.14, 2.85),
    palette.vendingRed,
    palette,
    { name: 'Playground_Slide_Chute' },
  );
  chute.position.set(-3.4, 1.22, 1.08);
  chute.rotation.x = 0.64;
  structure.add(chute);

  for (const sx of [-3.88, -2.92]) {
    const chuteWall = makeInkedMesh(new THREE.BoxGeometry(0.08, 0.24, 2.85), palette.karakuraOrange, palette);
    chuteWall.position.set(sx, 1.32, 1.08);
    chuteWall.rotation.x = 0.64;
    details.add(chuteWall);
  }

  // 2. TWIN-SEAT BLUE STEEL SWING SET (back-center)
  for (const ax of [-1.25, 1.85]) {
    for (const sz of [-1, 1]) {
      const aLeg = makeInkedMesh(
        new THREE.CylinderGeometry(0.06, 0.07, 3.05, 6),
        palette.karakuraBlue,
        palette,
      );
      aLeg.position.set(ax, 1.65, -1.65 + sz * 0.65);
      aLeg.rotation.x = -sz * 0.4;
      structure.add(aLeg);
    }
  }
  const swingTopBar = makeInkedMesh(
    new THREE.CylinderGeometry(0.07, 0.07, 3.35, 6),
    palette.karakuraBlue,
    palette,
    { name: 'Playground_Swing_Frame' },
  );
  swingTopBar.rotation.z = Math.PI / 2;
  swingTopBar.position.set(0.3, 3.02, -1.65);
  structure.add(swingTopBar);

  for (const seatX of [-0.32, 0.92]) {
    for (const dx of [-0.26, 0.26]) {
      const chain = makeInkedMesh(
        new THREE.BoxGeometry(0.04, 2.02, 0.04),
        palette.metalIron,
        palette,
      );
      chain.position.set(seatX + dx, 1.98, -1.65);
      details.add(chain);
    }
    const seat = makeInkedMesh(
      new THREE.BoxGeometry(0.62, 0.08, 0.3),
      palette.karakuraOrange,
      palette,
    );
    seat.position.set(seatX, 0.96, -1.65);
    details.add(seat);
  }

  // 3. ORANGE STEEL CLIMBING JUNGLE GYM (right-front)
  for (const jx of [2.5, 3.5, 4.5]) {
    for (const jz of [-0.3, 0.7, 1.7]) {
      const vBar = makeInkedMesh(new THREE.BoxGeometry(0.07, 1.95, 0.07), palette.karakuraOrange, palette);
      vBar.position.set(jx, 1.24, jz);
      structure.add(vBar);
    }
  }
  for (const jy of [0.95, 1.55, 2.15]) {
    for (const jz of [-0.3, 0.7, 1.7]) {
      const hBarX = makeInkedMesh(new THREE.BoxGeometry(2.06, 0.07, 0.07), palette.karakuraOrange, palette);
      hBarX.position.set(3.5, jy, jz);
      structure.add(hBarX);
    }
    for (const jx of [2.5, 3.5, 4.5]) {
      const hBarZ = makeInkedMesh(new THREE.BoxGeometry(0.07, 0.07, 2.06), palette.karakuraOrange, palette);
      hBarZ.position.set(jx, jy, 0.7);
      structure.add(hBarZ);
    }
  }

  // 4. TILED SANDBOX + BLUE WATER FOUNTAIN + TALL PARK CLOCK + BENCH
  const sandboxRim = makeInkedMesh(new THREE.BoxGeometry(2.4, 0.24, 1.85), palette.karakuraBrick, palette);
  sandboxRim.position.set(0.15, 0.38, 1.45);
  details.add(sandboxRim);
  const sandboxSand = makeInkedMesh(
    new THREE.BoxGeometry(2.05, 0.26, 1.5),
    palette.karakuraCream,
    palette,
    { subtleEdges: true },
  );
  sandboxSand.position.set(0.15, 0.39, 1.45);
  details.add(sandboxSand);

  // Drinking water fountain
  const fountain = makeInkedMesh(
    new THREE.CylinderGeometry(0.28, 0.32, 0.88, 8),
    palette.karakuraBlue,
    palette,
  );
  fountain.position.set(1.85, 0.72, 2.45);
  details.add(fountain);
  const basin = makeInkedMesh(new THREE.BoxGeometry(0.42, 0.14, 0.42), palette.plaster, palette);
  basin.position.set(1.85, 1.18, 2.45);
  details.add(basin);

  // Iconic Japanese Park Clock Pillar
  const clockPole = makeInkedMesh(
    new THREE.CylinderGeometry(0.08, 0.11, 3.7, 6),
    palette.metalIron,
    palette,
  );
  clockPole.position.set(-1.55, 2.1, 2.55);
  structure.add(clockPole);

  const clockRim = makeInkedMesh(
    new THREE.CylinderGeometry(0.46, 0.46, 0.2, 12),
    palette.karakuraTeal,
    palette,
    { name: 'Playground_Park_Clock' },
  );
  clockRim.rotation.x = Math.PI / 2;
  clockRim.position.set(-1.55, 4.1, 2.55);
  roof.add(clockRim);

  const clockFace = makeInkedMesh(
    new THREE.CylinderGeometry(0.37, 0.37, 0.24, 12),
    palette.plaster,
    palette,
    { noEdges: true },
  );
  clockFace.rotation.x = Math.PI / 2;
  clockFace.position.set(-1.55, 4.1, 2.55);
  roof.add(clockFace);

  // Park Bench on the open right-front walkway (clear of slide landing!)
  const benchSeat = makeInkedMesh(new THREE.BoxGeometry(1.75, 0.1, 0.46), palette.woodWarm, palette);
  benchSeat.position.set(3.65, 0.72, 2.72);
  details.add(benchSeat);
  const benchBack = makeInkedMesh(new THREE.BoxGeometry(1.75, 0.42, 0.08), palette.woodWarm, palette);
  benchBack.position.set(3.65, 1.03, 2.94);
  details.add(benchBack);
  for (const bx of [2.98, 4.32]) {
    const bLeg = makeInkedMesh(new THREE.BoxGeometry(0.1, 0.48, 0.42), palette.metalIron, palette);
    bLeg.position.set(bx, 0.46, 2.72);
    details.add(bLeg);
  }

  // Two AAAA Anime park shade trees framing the back corners of the playground
  addAnimeBroadleafTree(structure, roof, palette, {
    x: -4.65,
    y: 0.22,
    z: -2.55,
    scale: 0.92,
    seed: 607,
    namePrefix: 'Playground_Zelkova_L',
  });
  addAnimeBroadleafTree(structure, roof, palette, {
    x: 4.65,
    y: 0.22,
    z: -2.45,
    scale: 0.88,
    seed: 619,
    namePrefix: 'Playground_Zelkova_R',
  });

  return piece;
}

/**
 * 25. KARAKURA KOBAN POLICE BOX (2x2 cells = 8m x 8m, H ~6.4m)
 * Iconic neighborhood Japanese police station (Koban):
 * white-tile 2-story station, glowing crimson red police globe lamp, gold starburst emblem,
 * wide street desk window, animated glass sliding door, noticeboard, and parked patrol bicycle!
 */
function buildKobanPoliceBox(palette: SoulSocietyMaterialPalette): BuiltKitPiece {
  const piece = createEmptyKarakuraExtra('kobanPoliceBox');
  const { foundation, structure, details, roof } = piece.layers;

  // Concrete sidewalk pad with curb
  const pad = makeInkedMesh(
    new THREE.BoxGeometry(7.92, 0.24, 7.92),
    palette.stone,
    palette,
    { name: 'Koban_Sidewalk_Base' },
  );
  pad.position.y = 0.12;
  foundation.add(pad);

  // Main 2-story crisp white-tiled Koban station building
  const lowerBox = makeInkedMesh(
    new THREE.BoxGeometry(5.6, 2.95, 4.6),
    palette.plaster,
    palette,
    { name: 'Koban_Main_Body' },
  );
  lowerBox.position.set(0, 0.24 + 1.475, -0.65);
  structure.add(lowerBox);

  const upperBox = makeInkedMesh(
    new THREE.BoxGeometry(5.2, 2.25, 4.2),
    palette.apartmentTile,
    palette,
  );
  upperBox.position.set(0, 3.19 + 1.125, -0.75);
  structure.add(upperBox);

  // Blue police fascia stripe & white "KOBAN" sign header
  const blueBand = makeInkedMesh(
    new THREE.BoxGeometry(5.85, 0.56, 4.85),
    palette.karakuraBlue,
    palette,
  );
  blueBand.position.set(0, 3.18, -0.65);
  structure.add(blueBand);

  const signPlate = makeInkedMesh(
    new THREE.BoxGeometry(2.85, 0.42, 0.14),
    palette.plaster,
    palette,
    { name: 'Koban_Header_Sign' },
  );
  signPlate.position.set(0, 3.18, 1.82);
  details.add(signPlate);

  // Gold Japanese Police Starburst Emblem mounted on upper front facade
  const emblem = makeInkedMesh(
    new THREE.OctahedronGeometry(0.46, 0),
    palette.metalGold,
    palette,
    { name: 'Koban_Gold_Emblem' },
  );
  emblem.scale.set(1, 1, 0.28);
  emblem.position.set(0, 4.45, 1.44);
  details.add(emblem);

  // Slanted metal entrance visor canopy + Iconic Glowing Red Police Lamp (Sekishokuto)!
  const visor = makeInkedMesh(
    new THREE.BoxGeometry(5.4, 0.16, 1.25),
    palette.metalIron,
    palette,
  );
  visor.position.set(0, 2.86, 2.15);
  visor.rotation.x = 0.15;
  details.add(visor);

  const redLampArm = makeInkedMesh(new THREE.BoxGeometry(0.14, 0.14, 0.45), palette.plaster, palette);
  redLampArm.position.set(-1.35, 3.15, 2.02);
  details.add(redLampArm);

  const redGlobe = makeInkedMesh(
    new THREE.SphereGeometry(0.28, 10, 8),
    palette.vendingRed,
    palette,
    { name: 'Koban_Red_Police_Lamp', subtleEdges: true },
  );
  redGlobe.position.set(-1.35, 3.38, 2.25);
  details.add(redGlobe);

  // Lit duty-desk interior behind animated glass sliding entrance door & wide front window
  const deskGlow = makeInkedMesh(
    new THREE.BoxGeometry(4.4, 2.1, 0.14),
    palette.lanternGlow,
    palette,
    { noEdges: true },
  );
  deskGlow.position.set(0, 1.48, 1.62);
  details.add(deskGlow);

  const deskWindow = makeInkedMesh(
    new THREE.BoxGeometry(2.35, 1.45, 0.1),
    palette.karakuraGlass,
    palette,
  );
  deskWindow.position.set(1.18, 1.72, 1.72);
  details.add(deskWindow);

  const kobanDoor = makeInkedMesh(
    new THREE.BoxGeometry(1.38, 2.25, 0.1),
    palette.karakuraGlass,
    palette,
    { name: 'Koban_Sliding_Door' },
  );
  kobanDoor.position.set(-1.32, 1.38, 1.74);
  details.add(kobanDoor);
  piece.animatedShoji.push({ mesh: kobanDoor, closedX: -1.32, openOffsetX: 1.15 });

  // Upper floor windows
  for (const wx of [-1.55, 1.55]) {
    const upWin = makeInkedMesh(
      new THREE.BoxGeometry(1.18, 1.02, 0.1),
      palette.schoolWindow,
      palette,
    );
    upWin.position.set(wx, 4.35, 1.38);
    details.add(upWin);
  }

  // Flat roof parapet + rooftop police radio mast & AC condenser
  const roofCap = makeInkedMesh(
    new THREE.BoxGeometry(5.5, 0.28, 4.5),
    palette.roofTile,
    palette,
  );
  roofCap.position.set(0, 5.56, -0.75);
  roof.add(roofCap);

  const antenna = makeInkedMesh(
    new THREE.CylinderGeometry(0.04, 0.07, 1.45, 6),
    palette.metalIron,
    palette,
  );
  antenna.position.set(1.85, 6.25, -1.85);
  roof.add(antenna);

  // Street-side community wanted-poster bulletin board & parked white police patrol bicycle
  const board = makeInkedMesh(new THREE.BoxGeometry(1.4, 1.15, 0.14), palette.woodDark, palette);
  board.position.set(-2.95, 1.45, 2.55);
  details.add(board);
  const flyer = makeInkedMesh(new THREE.BoxGeometry(1.15, 0.85, 0.16), palette.plaster, palette);
  flyer.position.set(-2.95, 1.45, 2.55);
  details.add(flyer);
  for (const lx of [-3.55, -2.35]) {
    const leg = makeInkedMesh(new THREE.BoxGeometry(0.1, 0.9, 0.1), palette.metalIron, palette);
    leg.position.set(lx, 0.68, 2.55);
    details.add(leg);
  }

  // Parked White Police Patrol Bicycle (Mamachari) outside entrance
  for (const wx of [1.55, 2.55]) {
    const wheel = makeInkedMesh(
      new THREE.CylinderGeometry(0.32, 0.32, 0.08, 10),
      palette.metalIron,
      palette,
    );
    wheel.rotation.x = Math.PI / 2;
    wheel.position.set(wx, 0.56, 2.75);
    details.add(wheel);
  }
  const bikeFrame = makeInkedMesh(new THREE.BoxGeometry(1.05, 0.14, 0.1), palette.plaster, palette);
  bikeFrame.position.set(2.05, 0.78, 2.75);
  details.add(bikeFrame);
  const bikeHandle = makeInkedMesh(new THREE.BoxGeometry(0.1, 0.42, 0.48), palette.metalIron, palette);
  bikeHandle.position.set(1.62, 1.02, 2.75);
  details.add(bikeHandle);

  return piece;
}

/**
 * 26. PEDESTRIAN OVERPASS BRIDGE (3x1 cells = 12m x 4m, H ~6.2m)
 * Iconic anime Japanese urban street footbridge (Hodokyo):
 * asphalt road running cleanly beneath a 4.1m clear steel-blue overpass deck with handrails,
 * blue Japanese highway overhead signboard, streetlamps, and dual stepped side staircases.
 */
function buildPedestrianOverpass(palette: SoulSocietyMaterialPalette): BuiltKitPiece {
  const piece = createEmptyKarakuraExtra('pedestrianOverpass');
  const { foundation, structure, details, roof } = piece.layers;

  // Base sidewalk ends + central asphalt road passing underneath (4m open clearance!)
  const roadStrip = makeInkedMesh(
    new THREE.BoxGeometry(4.4, 0.18, 3.96),
    palette.asphaltRoad,
    palette,
    { name: 'Overpass_Underpass_Road' },
  );
  roadStrip.position.set(0, 0.09, 0);
  foundation.add(roadStrip);

  for (const sx of [-1, 1]) {
    const sidewalk = makeInkedMesh(
      new THREE.BoxGeometry(3.78, 0.24, 3.96),
      palette.stone,
      palette,
    );
    sidewalk.position.set(sx * 4.09, 0.12, 0);
    foundation.add(sidewalk);
  }

  // Tall steel cylindrical support piers framing the central road lane
  for (const sx of [-1, 1]) {
    for (const sz of [-0.95, 0.95]) {
      const pier = makeInkedMesh(
        new THREE.CylinderGeometry(0.2, 0.24, 4.15, 8),
        palette.karakuraBlue,
        palette,
      );
      pier.position.set(sx * 2.55, 0.24 + 2.075, sz);
      structure.add(pier);
    }
  }

  // Elevated pedestrian bridge girder deck spanning the full 6.2m center span
  const deck = makeInkedMesh(
    new THREE.BoxGeometry(6.4, 0.34, 2.35),
    palette.karakuraBlue,
    palette,
    { name: 'Overpass_Span_Deck' },
  );
  deck.position.set(0, 4.38, 0);
  structure.add(deck);

  const deckWalk = makeInkedMesh(
    new THREE.BoxGeometry(6.2, 0.08, 2.05),
    palette.stone,
    palette,
    { subtleEdges: true },
  );
  deckWalk.position.set(0, 4.58, 0);
  structure.add(deckWalk);

  // Crisp white safety mesh handrails along both sides of the elevated span
  for (const sz of [-1.08, 1.08]) {
    const topRail = makeInkedMesh(new THREE.BoxGeometry(6.35, 0.1, 0.08), palette.plaster, palette);
    topRail.position.set(0, 5.52, sz);
    details.add(topRail);

    const midRail = makeInkedMesh(new THREE.BoxGeometry(6.35, 0.08, 0.06), palette.karakuraBlue, palette);
    midRail.position.set(0, 5.05, sz);
    details.add(midRail);

    for (let i = -3; i <= 3; i++) {
      const post = makeInkedMesh(new THREE.BoxGeometry(0.08, 1.02, 0.08), palette.plaster, palette);
      post.position.set(i * 0.98, 5.04, sz);
      details.add(post);
    }
  }

  // Iconic Blue Japanese Highway Overhead Street Signboard facing traffic
  const hwySign = makeInkedMesh(
    new THREE.BoxGeometry(2.6, 0.92, 0.12),
    palette.karakuraBlue,
    palette,
    { name: 'Overpass_Highway_Sign' },
  );
  hwySign.position.set(0, 5.15, 1.24);
  details.add(hwySign);

  const signStripe = makeInkedMesh(new THREE.BoxGeometry(2.15, 0.16, 0.14), palette.plaster, palette);
  signStripe.position.set(0, 5.26, 1.25);
  details.add(signStripe);

  // Dual solid stepped access staircases descending neatly to left & right sidewalks
  const stepCount = 8;
  for (const sx of [-1, 1]) {
    for (let i = 0; i < stepCount; i++) {
      const t = i / (stepCount - 1);
      const stepX = sx * (3.15 + t * 2.35);
      const stepY = 4.18 - t * 3.72;
      const step = makeInkedMesh(
        new THREE.BoxGeometry(0.46, 0.42, 1.78),
        palette.stone,
        palette,
      );
      step.position.set(stepX, stepY, 0);
      structure.add(step);
    }
    // Sloped steel stair stringers & handrails
    for (const sz of [-0.95, 0.95]) {
      const stringer = makeInkedMesh(
        new THREE.BoxGeometry(4.55, 0.24, 0.12),
        palette.karakuraBlue,
        palette,
      );
      stringer.position.set(sx * 4.32, 2.28, sz);
      stringer.rotation.z = -sx * 0.95;
      structure.add(stringer);

      const stairRail = makeInkedMesh(
        new THREE.BoxGeometry(4.55, 0.1, 0.08),
        palette.plaster,
        palette,
      );
      stairRail.position.set(sx * 4.32, 3.12, sz);
      stairRail.rotation.z = -sx * 0.95;
      details.add(stairRail);
    }
  }

  // Twin slender overpass bridge streetlamps crowning the span
  for (const lx of [-2.4, 2.4]) {
    const lampPole = makeInkedMesh(new THREE.BoxGeometry(0.1, 1.5, 0.1), palette.metalIron, palette);
    lampPole.position.set(lx, 5.45, -1.08);
    roof.add(lampPole);

    const lampHead = makeInkedMesh(new THREE.BoxGeometry(0.38, 0.18, 0.28), palette.lanternGlow, palette);
    lampHead.position.set(lx, 6.22, -0.96);
    roof.add(lampHead);
  }

  return piece;
}

/**
 * 27. KARAKURA BAKERY & CAFE (2x2 cells = 8m x 8m, H ~7.2m)
 * Orihime's beloved neighborhood Japanese bakery (Pan-ya) & street cafe:
 * warm cream & terracotta brick storefront, striped awning, warm-lit pastry display window,
 * animated sliding door, outdoor bistro patio table & umbrella, and chalkboard menu easel!
 */
function buildKarakuraBakery(palette: SoulSocietyMaterialPalette): BuiltKitPiece {
  const piece = createEmptyKarakuraExtra('karakuraBakery');
  const { foundation, structure, details, roof } = piece.layers;

  // Sidewalk tile apron
  const pad = makeInkedMesh(
    new THREE.BoxGeometry(7.92, 0.24, 7.92),
    palette.stone,
    palette,
    { name: 'Bakery_Sidewalk_Pad' },
  );
  pad.position.y = 0.12;
  foundation.add(pad);

  // Lower terracotta-brick bakery & upper cream apartment facade
  const lowerShop = makeInkedMesh(
    new THREE.BoxGeometry(6.4, 3.1, 4.8),
    palette.karakuraBrick,
    palette,
    { name: 'Bakery_Ground_Facade' },
  );
  lowerShop.position.set(0, 0.24 + 1.55, -0.85);
  structure.add(lowerShop);

  const upperRes = makeInkedMesh(
    new THREE.BoxGeometry(6.2, 2.45, 4.5),
    palette.karakuraCream,
    palette,
    { name: 'Bakery_Upper_Floor' },
  );
  upperRes.position.set(0, 3.34 + 1.225, -0.95);
  structure.add(upperRes);

  // Striped coral/white cafe awning overhanging the pastry window
  const awning = makeInkedMesh(
    new THREE.BoxGeometry(6.2, 0.28, 1.55),
    palette.awningStripe,
    palette,
    { name: 'Bakery_Striped_Awning' },
  );
  awning.position.set(0, 3.15, 2.02);
  awning.rotation.x = 0.34;
  details.add(awning);

  // Warm-lit pastry display showcase + animated sliding glass bakery entrance door
  const showcaseGlow = makeInkedMesh(
    new THREE.BoxGeometry(5.1, 2.05, 0.14),
    palette.lanternGlow,
    palette,
    { noEdges: true },
  );
  showcaseGlow.position.set(0, 1.52, 1.52);
  details.add(showcaseGlow);

  // Pastry tray shelves visible in the right window
  for (const py of [1.15, 1.62]) {
    const tray = makeInkedMesh(new THREE.BoxGeometry(2.1, 0.14, 0.18), palette.karakuraOrange, palette);
    tray.position.set(1.32, py, 1.6);
    details.add(tray);
  }

  const displayGlass = makeInkedMesh(
    new THREE.BoxGeometry(2.45, 1.55, 0.08),
    palette.karakuraGlass,
    palette,
  );
  displayGlass.position.set(1.32, 1.65, 1.66);
  details.add(displayGlass);

  const bakeryDoor = makeInkedMesh(
    new THREE.BoxGeometry(1.42, 2.25, 0.1),
    palette.karakuraGlass,
    palette,
    { name: 'Bakery_Sliding_Door' },
  );
  bakeryDoor.position.set(-1.35, 1.42, 1.68);
  details.add(bakeryDoor);
  piece.animatedShoji.push({ mesh: bakeryDoor, closedX: -1.35, openOffsetX: 1.15 });

  // Upper floor windows + floral window boxes + bold rooftop bakery signboard
  for (const wx of [-1.65, 1.65]) {
    const win = makeInkedMesh(new THREE.BoxGeometry(1.35, 1.18, 0.1), palette.schoolWindow, palette);
    win.position.set(wx, 4.55, 1.32);
    details.add(win);

    const flowerBox = makeInkedMesh(new THREE.BoxGeometry(1.45, 0.24, 0.26), palette.karakuraLeafBright, palette);
    flowerBox.position.set(wx, 3.9, 1.42);
    details.add(flowerBox);
  }

  // Pitched warm slate-blue cafe roof + bright bakery signboard
  const gableShape = new THREE.Shape();
  gableShape.moveTo(-2.25, 0);
  gableShape.lineTo(2.25, 0);
  gableShape.lineTo(0, 1.15);
  gableShape.closePath();
  const gableGeo = new THREE.ExtrudeGeometry(gableShape, { depth: 6.2, bevelEnabled: false });
  gableGeo.translate(0, 0, -3.1);
  gableGeo.rotateY(Math.PI / 2);
  const gableCore = makeInkedMesh(gableGeo, palette.karakuraCream, palette);
  gableCore.position.set(0, 5.79, -0.95);
  roof.add(gableCore);

  const slopeA = Math.atan2(1.15, 2.25);
  for (const sz of [-1, 1]) {
    const slope = makeInkedMesh(new THREE.BoxGeometry(6.75, 0.16, 2.8), palette.karakuraOrange, palette);
    slope.position.set(0, 6.4, -0.95 + sz * 1.2);
    slope.rotation.x = sz * slopeA;
    roof.add(slope);
  }

  const roofSign = makeInkedMesh(
    new THREE.BoxGeometry(3.4, 0.72, 0.16),
    palette.shopSign,
    palette,
    { name: 'Bakery_Roof_Sign' },
  );
  roofSign.position.set(0, 6.25, 1.38);
  roof.add(roofSign);

  // Outdoor Patio Cafe Table, Umbrella & Sidewalk Chalkboard Menu Easel
  const tablePole = makeInkedMesh(new THREE.CylinderGeometry(0.06, 0.08, 2.35, 6), palette.metalIron, palette);
  tablePole.position.set(1.85, 1.42, 2.75);
  details.add(tablePole);

  const tableTop = makeInkedMesh(new THREE.CylinderGeometry(0.68, 0.68, 0.09, 10), palette.plaster, palette);
  tableTop.position.set(1.85, 1.02, 2.75);
  details.add(tableTop);

  const umbrella = makeInkedMesh(
    new THREE.ConeGeometry(1.15, 0.48, 8),
    palette.karakuraTeal,
    palette,
    { name: 'Bakery_Cafe_Umbrella' },
  );
  umbrella.position.set(1.85, 2.68, 2.75);
  roof.add(umbrella);

  // Menu chalkboard easel by the entrance
  const menuBoard = makeInkedMesh(new THREE.BoxGeometry(0.65, 0.95, 0.12), palette.woodDark, palette);
  menuBoard.position.set(-2.65, 0.78, 2.65);
  menuBoard.rotation.x = -0.14;
  details.add(menuBoard);

  return piece;
}

/**
 * 28. COIN PARKING & KEI CARS (3x2 cells = 12m x 8m, H ~4.8m)
 * Authentic Japanese urban "Times"-style coin parking lot bringing Karakura streets to life:
 * striped asphalt lot, yellow wheel stops, glowing blue/orange "P" parking pole & pay kiosk,
 * low perimeter block wall, and 3 multi-part colored manga-ink Japanese Kei cars/vans!
 */
function buildKarakuraParkingLot(palette: SoulSocietyMaterialPalette): BuiltKitPiece {
  const piece = createEmptyKarakuraExtra('karakuraParkingLot');
  const { foundation, structure, details, roof } = piece.layers;

  // Asphalt parking lot pad with rear/side concrete curb walls
  const lotPad = makeInkedMesh(
    new THREE.BoxGeometry(11.96, 0.2, 7.96),
    palette.asphaltRoad,
    palette,
    { name: 'Parking_Asphalt_Lot' },
  );
  lotPad.position.y = 0.1;
  foundation.add(lotPad);

  const rearWall = makeInkedMesh(new THREE.BoxGeometry(11.8, 1.05, 0.24), palette.stone, palette);
  rearWall.position.set(0, 0.72, -3.76);
  structure.add(rearWall);

  // White parking bay lane stripes & yellow wheel-stop bumpers (4 bays across 12m!)
  for (const sx of [-4.4, -1.6, 1.2, 4.0]) {
    const stripe = makeInkedMesh(
      new THREE.BoxGeometry(0.12, 0.03, 4.4),
      palette.plaster,
      palette,
      { noEdges: true },
    );
    stripe.position.set(sx, 0.22, -1.1);
    foundation.add(stripe);
  }
  for (const bx of [-3.0, -0.2, 2.6]) {
    const stop = makeInkedMesh(new THREE.BoxGeometry(1.4, 0.14, 0.22), palette.karakuraOrange, palette);
    stop.position.set(bx, 0.27, -2.85);
    details.add(stop);
  }

  // Helper to build a stylized colored manga-ink Japanese Kei Car / Compact Van
  const buildKeiCar = (
    cx: number,
    cz: number,
    bodyMat: THREE.MeshStandardMaterial,
    isTallVan: boolean,
    rotY: number,
  ) => {
    const car = new THREE.Group();
    car.position.set(cx, 0.2, cz);
    car.rotation.y = rotY;

    const hullH = isTallVan ? 0.72 : 0.62;
    const hull = makeInkedMesh(
      new THREE.BoxGeometry(1.62, hullH, 3.25),
      bodyMat,
      palette,
      { name: 'Karakura_Kei_Car' },
    );
    hull.position.y = 0.34 + hullH * 0.5;
    car.add(hull);

    const cabH = isTallVan ? 0.78 : 0.58;
    const cabD = isTallVan ? 2.35 : 1.75;
    const cab = makeInkedMesh(
      new THREE.BoxGeometry(1.48, cabH, cabD),
      bodyMat,
      palette,
    );
    cab.position.set(0, 0.34 + hullH + cabH * 0.5 - 0.04, isTallVan ? -0.18 : -0.15);
    car.add(cab);

    const glassBand = makeInkedMesh(
      new THREE.BoxGeometry(1.52, cabH * 0.66, cabD * 0.86),
      palette.karakuraGlass,
      palette,
    );
    glassBand.position.set(0, 0.34 + hullH + cabH * 0.52 - 0.04, isTallVan ? -0.18 : -0.15);
    car.add(glassBand);

    // 4 wheels
    for (const wx of [-0.78, 0.78]) {
      for (const wz of [-1.02, 1.02]) {
        const wheel = makeInkedMesh(
          new THREE.CylinderGeometry(0.32, 0.32, 0.22, 10),
          palette.metalIron,
          palette,
        );
        wheel.rotation.z = Math.PI / 2;
        wheel.position.set(wx, 0.32, wz);
        car.add(wheel);
      }
    }

    // Front glowing headlights & rear red tail lamps
    for (const lx of [-0.52, 0.52]) {
      const head = makeInkedMesh(new THREE.BoxGeometry(0.32, 0.18, 0.08), palette.lanternGlow, palette);
      head.position.set(lx, 0.66, 1.65);
      car.add(head);

      const tail = makeInkedMesh(new THREE.BoxGeometry(0.32, 0.18, 0.08), palette.vendingRed, palette);
      tail.position.set(lx, 0.66, -1.65);
      car.add(tail);
    }

    structure.add(car);
  };

  // 3 Distinct Japanese Neighborhood Vehicles parked neatly in bays
  buildKeiCar(-3.0, -1.05, palette.karakuraTeal, false, 0.02);
  buildKeiCar(-0.2, -1.0, palette.plaster, true, -0.02);
  buildKeiCar(2.6, -1.05, palette.vendingRed, false, 0.03);

  // Iconic Illuminated Japanese Coin-Parking "P" Pole Sign + Automated Pay Kiosk (right front)
  const signPole = makeInkedMesh(
    new THREE.CylinderGeometry(0.09, 0.11, 4.1, 6),
    palette.karakuraOrange,
    palette,
  );
  signPole.position.set(4.85, 0.2 + 2.05, 2.45);
  structure.add(signPole);

  const pSignBox = makeInkedMesh(
    new THREE.BoxGeometry(1.15, 1.35, 0.24),
    palette.karakuraBlue,
    palette,
    { name: 'Parking_P_Sign' },
  );
  pSignBox.position.set(4.85, 4.1, 2.45);
  roof.add(pSignBox);

  const pAccent = makeInkedMesh(new THREE.BoxGeometry(0.76, 0.86, 0.28), palette.karakuraOrange, palette);
  pAccent.position.set(4.85, 4.18, 2.45);
  roof.add(pAccent);

  // Automated coin payment kiosk machine beside sign pole
  const payMachine = makeInkedMesh(
    new THREE.BoxGeometry(0.75, 1.65, 0.55),
    palette.karakuraOrange,
    palette,
  );
  payMachine.position.set(4.85, 0.2 + 0.825, 0.65);
  details.add(payMachine);

  const payScreen = makeInkedMesh(new THREE.BoxGeometry(0.5, 0.42, 0.08), palette.lanternGlow, palette);
  payScreen.position.set(4.85, 1.38, 0.94);
  details.add(payScreen);

  return piece;
}

/**
 * 29. BUS STOP & BIKE RACK PLAZA (2x1 cells = 8m x 4m, H ~3.6m)
 * Essential Japanese street-life & fast-travel hub:
 * blue-and-glass bus shelter with bench, round bus timetable pole, bright red Japanese postbox,
 * teal glass public telephone booth, and row of 3 parked commuter bicycles!
 */
function buildKarakuraBusStop(palette: SoulSocietyMaterialPalette): BuiltKitPiece {
  const piece = createEmptyKarakuraExtra('karakuraBusStop');
  const { foundation, structure, details, roof } = piece.layers;

  // Crisp concrete sidewalk transit bay
  const pad = makeInkedMesh(
    new THREE.BoxGeometry(7.96, 0.24, 3.96),
    palette.stone,
    palette,
    { name: 'BusStop_Sidewalk_Bay' },
  );
  pad.position.y = 0.12;
  foundation.add(pad);

  // Blue steel & glass Japanese bus shelter canopy + waiting bench (left side)
  for (const px of [-3.4, -0.4]) {
    const post = makeInkedMesh(new THREE.BoxGeometry(0.12, 2.65, 0.12), palette.karakuraBlue, palette);
    post.position.set(px, 0.24 + 1.325, -1.05);
    structure.add(post);
  }
  const shelterBack = makeInkedMesh(
    new THREE.BoxGeometry(3.05, 2.25, 0.08),
    palette.karakuraGlass,
    palette,
    { name: 'BusStop_Glass_Back' },
  );
  shelterBack.position.set(-1.9, 1.5, -1.05);
  details.add(shelterBack);

  const shelterRoof = makeInkedMesh(
    new THREE.BoxGeometry(3.45, 0.16, 1.85),
    palette.karakuraBlue,
    palette,
    { name: 'BusStop_Canopy_Roof' },
  );
  shelterRoof.position.set(-1.9, 2.95, -0.35);
  shelterRoof.rotation.x = 0.08;
  roof.add(shelterRoof);

  const bench = makeInkedMesh(new THREE.BoxGeometry(2.35, 0.12, 0.48), palette.woodWarm, palette);
  bench.position.set(-1.9, 0.72, -0.55);
  details.add(bench);

  for (const bx of [-2.85, -0.95]) {
    const leg = makeInkedMesh(new THREE.BoxGeometry(0.1, 0.5, 0.36), palette.metalIron, palette);
    leg.position.set(bx, 0.47, -0.55);
    details.add(leg);
  }

  // Classic Round Japanese Bus Stop Timetable Sign Pole
  const busPole = makeInkedMesh(
    new THREE.CylinderGeometry(0.05, 0.06, 2.85, 6),
    palette.plaster,
    palette,
  );
  busPole.position.set(0.35, 0.24 + 1.425, 0.75);
  structure.add(busPole);

  const busDisc = makeInkedMesh(
    new THREE.CylinderGeometry(0.36, 0.36, 0.1, 12),
    palette.karakuraBlue,
    palette,
    { name: 'BusStop_Sign_Disc' },
  );
  busDisc.rotation.x = Math.PI / 2;
  busDisc.position.set(0.35, 3.05, 0.75);
  roof.add(busDisc);

  // Iconic Bright Red Japanese Postbox (Yubin Post)
  const postFoot = makeInkedMesh(new THREE.BoxGeometry(0.22, 0.65, 0.22), palette.metalIron, palette);
  postFoot.position.set(1.25, 0.56, -0.65);
  details.add(postFoot);

  const postBox = makeInkedMesh(
    new THREE.BoxGeometry(0.56, 0.78, 0.48),
    palette.vendingRed,
    palette,
    { name: 'Karakura_Red_Postbox' },
  );
  postBox.position.set(1.25, 1.24, -0.65);
  details.add(postBox);

  // Classic Japanese Teal Glass Public Telephone Booth (Denwa Box)!
  const boothFrame = makeInkedMesh(
    new THREE.BoxGeometry(1.15, 2.45, 1.15),
    palette.karakuraGlass,
    palette,
    { name: 'Karakura_Phone_Booth' },
  );
  boothFrame.position.set(2.75, 0.24 + 1.225, -0.55);
  structure.add(boothFrame);

  const boothCap = makeInkedMesh(
    new THREE.BoxGeometry(1.28, 0.34, 1.28),
    palette.karakuraTeal,
    palette,
  );
  boothCap.position.set(2.75, 2.84, -0.55);
  roof.add(boothCap);

  const payPhone = makeInkedMesh(new THREE.BoxGeometry(0.34, 0.48, 0.26), palette.karakuraTeal, palette);
  payPhone.position.set(2.75, 1.52, -0.78);
  details.add(payPhone);

  // Row of 2 parked commuter bicycles in front-right rack
  for (const bx of [1.85, 2.95]) {
    for (const dz of [-0.36, 0.36]) {
      const wheel = makeInkedMesh(
        new THREE.CylinderGeometry(0.28, 0.28, 0.08, 8),
        palette.metalIron,
        palette,
      );
      wheel.rotation.z = Math.PI / 2;
      wheel.position.set(bx, 0.52, 1.05 + dz);
      details.add(wheel);
    }
    const frame = makeInkedMesh(new THREE.BoxGeometry(0.1, 0.14, 0.85), palette.karakuraOrange, palette);
    frame.position.set(bx, 0.72, 1.05);
    details.add(frame);
  }

  return piece;
}

/**
 * 30. KARAKURA MANGA BOOKSTORE (2x2 cells = 8m x 8m, H ~7.6m)
 * Cozy two-story Japanese neighborhood bookstore & stationery shop with forest-teal lower facade,
 * outdoor colorful Shonen manga magazine racks under a striped overhang, animated sliding glass door,
 * upstairs balcony, and vertical neon corner blade sign.
 */
function buildKarakuraBookstore(palette: SoulSocietyMaterialPalette): BuiltKitPiece {
  const piece = createEmptyKarakuraExtra('karakuraBookstore');
  const { foundation, structure, details, roof } = piece.layers;

  const sidewalk = makeInkedMesh(
    new THREE.BoxGeometry(7.6, 0.18, 7.6),
    palette.stone,
    palette,
    { name: 'Bookstore_Sidewalk' },
  );
  sidewalk.position.y = 0.09;
  foundation.add(sidewalk);

  // Ground floor teal masonry shop + upper floor cream stucco apartment
  const lowerBody = makeInkedMesh(
    new THREE.BoxGeometry(6.6, 3.1, 5.2),
    palette.karakuraTeal,
    palette,
    { name: 'Bookstore_Lower_Floor' },
  );
  lowerBody.position.set(0, 0.18 + 1.55, -0.65);
  structure.add(lowerBody);

  const upperBody = makeInkedMesh(
    new THREE.BoxGeometry(6.4, 2.85, 4.95),
    palette.karakuraCream,
    palette,
    { name: 'Bookstore_Upper_Floor' },
  );
  upperBody.position.set(0, 3.28 + 1.425, -0.65);
  structure.add(upperBody);

  // Warm-lit bookstore interior behind animated sliding glass entrance
  const shopGlow = makeInkedMesh(
    new THREE.BoxGeometry(2.4, 2.25, 0.18),
    palette.lanternGlow,
    palette,
    { noEdges: true },
  );
  shopGlow.position.set(-0.95, 1.38, 1.92);
  structure.add(shopGlow);

  const slidingDoor = makeInkedMesh(
    new THREE.BoxGeometry(1.58, 2.25, 0.1),
    palette.karakuraGlass,
    palette,
    { name: 'Bookstore_Sliding_Door' },
  );
  slidingDoor.position.set(-0.95, 1.38, 2.02);
  details.add(slidingDoor);
  piece.animatedShoji.push({ mesh: slidingDoor, closedX: -0.95, openOffsetX: 1.05 });

  // Storefront display window on right side
  const dispWin = makeInkedMesh(
    new THREE.BoxGeometry(2.15, 1.75, 0.12),
    palette.schoolWindow,
    palette,
  );
  dispWin.position.set(1.55, 1.55, 1.98);
  details.add(dispWin);

  // Striped storefront awning overhang
  const awning = makeInkedMesh(
    new THREE.BoxGeometry(6.75, 0.24, 1.35),
    palette.awningStripe,
    palette,
    { name: 'Bookstore_Awning' },
  );
  awning.position.set(0, 3.05, 2.55);
  awning.rotation.x = 0.22;
  details.add(awning);

  // Two outdoor Shonen manga & magazine display racks loaded with colorful books
  const bookColors = [
    palette.lacquerAccent,
    palette.karakuraBlue,
    palette.karakuraOrange,
    palette.karakuraLeafBright,
  ];
  for (const rx of [1.05, 2.32]) {
    const rack = makeInkedMesh(
      new THREE.BoxGeometry(1.05, 1.18, 0.56),
      palette.woodWarm,
      palette,
      { name: 'Manga_Display_Rack' },
    );
    rack.position.set(rx, 0.77, 2.45);
    details.add(rack);

    for (let b = 0; b < 4; b++) {
      const book = makeInkedMesh(
        new THREE.BoxGeometry(0.2, 0.34, 0.14),
        bookColors[b % bookColors.length],
        palette,
        { subtleEdges: true },
      );
      book.position.set(rx - 0.33 + b * 0.22, 1.12, 2.74);
      book.rotation.x = -0.22;
      details.add(book);
    }
  }

  // Second-floor windows + steel balcony + projecting vertical manga blade sign
  for (const wx of [-1.55, 1.45]) {
    const uWin = makeInkedMesh(
      new THREE.BoxGeometry(1.75, 1.35, 0.12),
      palette.schoolWindow,
      palette,
    );
    uWin.position.set(wx, 4.72, 1.88);
    details.add(uWin);
  }

  const balcony = makeInkedMesh(
    new THREE.BoxGeometry(6.5, 0.18, 0.85),
    palette.stoneDark,
    palette,
  );
  balcony.position.set(0, 3.65, 2.25);
  details.add(balcony);

  const rail = makeInkedMesh(
    new THREE.BoxGeometry(6.5, 0.72, 0.1),
    palette.metalIron,
    palette,
  );
  rail.position.set(0, 4.08, 2.62);
  details.add(rail);

  const bladeSign = makeInkedMesh(
    new THREE.BoxGeometry(0.42, 3.2, 0.95),
    palette.karakuraOrange,
    palette,
    { name: 'Bookstore_Vertical_Sign' },
  );
  bladeSign.position.set(-3.55, 4.55, 1.75);
  details.add(bladeSign);

  // Rooftop parapet + gabled tile roof + rooftop shop sign
  const parapet = makeInkedMesh(
    new THREE.BoxGeometry(6.65, 0.48, 5.2),
    palette.karakuraBlue,
    palette,
  );
  parapet.position.set(0, 6.28, -0.65);
  roof.add(parapet);

  const topSign = makeInkedMesh(
    new THREE.BoxGeometry(4.6, 1.05, 0.28),
    palette.shopSign,
    palette,
    { name: 'Bookstore_Roof_Sign' },
  );
  topSign.position.set(0, 7.02, 1.65);
  roof.add(topSign);

  return piece;
}

/**
 * 31. KARAKURA SERVICE STATION (3x2 cells = 12m x 8m, H ~6.2m)
 * Classic bright Japanese neighborhood gas station with orange-and-white cantilevered canopy,
 * twin fuel pump islands, backlit price totem sign, glass service office with animated sliding door,
 * and a parked white Japanese Kei service van.
 */
function buildKarakuraGasStation(palette: SoulSocietyMaterialPalette): BuiltKitPiece {
  const piece = createEmptyKarakuraExtra('karakuraGasStation');
  const { foundation, structure, details, roof } = piece.layers;

  // Service forecourt apron
  const apron = makeInkedMesh(
    new THREE.BoxGeometry(11.6, 0.18, 7.6),
    palette.asphaltRoad,
    palette,
    { name: 'GasStation_Forecourt' },
  );
  apron.position.y = 0.09;
  foundation.add(apron);

  // Rear glass service office & mini-mart (z = -2.2)
  const office = makeInkedMesh(
    new THREE.BoxGeometry(7.8, 3.25, 2.55),
    palette.plaster,
    palette,
    { name: 'GasStation_Office' },
  );
  office.position.set(-0.8, 0.18 + 1.625, -2.25);
  structure.add(office);

  const officeBand = makeInkedMesh(
    new THREE.BoxGeometry(7.92, 0.55, 2.66),
    palette.karakuraOrange,
    palette,
  );
  officeBand.position.set(-0.8, 3.28, -2.25);
  roof.add(officeBand);

  const officeGlow = makeInkedMesh(
    new THREE.BoxGeometry(4.2, 2.1, 0.16),
    palette.lanternGlow,
    palette,
    { noEdges: true },
  );
  officeGlow.position.set(-0.8, 1.32, -1.02);
  structure.add(officeGlow);

  const officeDoor = makeInkedMesh(
    new THREE.BoxGeometry(1.55, 2.15, 0.1),
    palette.karakuraGlass,
    palette,
    { name: 'GasStation_Office_Door' },
  );
  officeDoor.position.set(-0.8, 1.32, -0.92);
  details.add(officeDoor);
  piece.animatedShoji.push({ mesh: officeDoor, closedX: -0.8, openOffsetX: 1.05 });

  // Bold orange-and-white cantilevered gas station canopy
  const canopyTop = makeInkedMesh(
    new THREE.BoxGeometry(8.6, 0.45, 4.2),
    palette.plaster,
    palette,
    { name: 'GasStation_Canopy' },
  );
  canopyTop.position.set(-0.6, 4.55, 1.2);
  roof.add(canopyTop);

  const canopyStripe = makeInkedMesh(
    new THREE.BoxGeometry(8.72, 0.32, 4.32),
    palette.karakuraOrange,
    palette,
  );
  canopyStripe.position.set(-0.6, 4.86, 1.2);
  roof.add(canopyStripe);

  // Two twin steel support columns + concrete pump islands + fuel dispensers
  for (const [idx, ix] of [
    [0, -2.65],
    [1, 1.45],
  ] as const) {
    const col = makeInkedMesh(
      new THREE.BoxGeometry(0.46, 4.2, 0.46),
      palette.plaster,
      palette,
    );
    col.position.set(ix, 2.28, 1.2);
    structure.add(col);

    const island = makeInkedMesh(
      new THREE.BoxGeometry(1.15, 0.24, 2.85),
      palette.stone,
      palette,
    );
    island.position.set(ix, 0.3, 1.2);
    foundation.add(island);

    const pump = makeInkedMesh(
      new THREE.BoxGeometry(0.68, 1.65, 0.56),
      idx === 0 ? palette.vendingRed : palette.vendingBlue,
      palette,
      { name: `GasStation_Pump_${idx + 1}` },
    );
    pump.position.set(ix, 1.24, 2.02);
    details.add(pump);

    const bollard = makeInkedMesh(
      new THREE.CylinderGeometry(0.08, 0.08, 0.85, 8),
      palette.karakuraOrange,
      palette,
    );
    bollard.position.set(ix, 0.82, 2.48);
    details.add(bollard);
  }

  // Parked stylized white Japanese Kei service van fueling beside Island 1
  const vanX = -0.6;
  const vanZ = 1.45;
  const vanBody = makeInkedMesh(
    new THREE.BoxGeometry(1.52, 1.22, 2.65),
    palette.plaster,
    palette,
    { name: 'GasStation_Service_Van' },
  );
  vanBody.position.set(vanX, 0.96, vanZ);
  details.add(vanBody);

  const vanWindshield = makeInkedMesh(
    new THREE.BoxGeometry(1.38, 0.52, 0.14),
    palette.schoolWindow,
    palette,
    { subtleEdges: true },
  );
  vanWindshield.position.set(vanX, 1.22, vanZ + 1.32);
  details.add(vanWindshield);

  for (const wx of [-0.72, 0.72]) {
    for (const wz of [-0.78, 0.78]) {
      const wheel = makeInkedMesh(
        new THREE.CylinderGeometry(0.28, 0.28, 0.22, 10),
        palette.metalIron,
        palette,
        { subtleEdges: true },
      );
      wheel.rotation.z = Math.PI / 2;
      wheel.position.set(vanX + wx, 0.44, vanZ + wz);
      details.add(wheel);
    }
  }

  // Tall illuminated price totem pylon sign on right forecourt corner
  const totemPole = makeInkedMesh(
    new THREE.BoxGeometry(0.45, 5.8, 0.32),
    palette.karakuraBlue,
    palette,
  );
  totemPole.position.set(4.85, 3.08, 2.55);
  structure.add(totemPole);

  const totemBoard = makeInkedMesh(
    new THREE.BoxGeometry(1.45, 3.15, 0.36),
    palette.karakuraOrange,
    palette,
    { name: 'GasStation_Price_Totem' },
  );
  totemBoard.position.set(4.85, 4.35, 2.55);
  roof.add(totemBoard);

  const priceGlow = makeInkedMesh(
    new THREE.BoxGeometry(1.12, 1.75, 0.4),
    palette.lanternGlow,
    palette,
    { noEdges: true },
  );
  priceGlow.position.set(4.85, 4.15, 2.55);
  roof.add(priceGlow);

  return piece;
}

/**
 * 32. SUBWAY STATION ENTRANCE (2x1 cells = 8m x 4m, H ~3.8m)
 * Urban Japanese concrete-and-glass metro stairwell descending below street level with
 * sloped steel-and-glass canopy, visible descending stairs, handrails, illuminated blue-yellow
 * metro exit pylon sign, and sidewalk guardrail.
 */
function buildKarakuraSubwayExit(palette: SoulSocietyMaterialPalette): BuiltKitPiece {
  const piece = createEmptyKarakuraExtra('karakuraSubwayExit');
  const { foundation, structure, details, roof } = piece.layers;

  const sidewalk = makeInkedMesh(
    new THREE.BoxGeometry(7.8, 0.18, 3.8),
    palette.stone,
    palette,
    { name: 'Subway_Sidewalk' },
  );
  sidewalk.position.y = 0.09;
  foundation.add(sidewalk);

  // Dark recessed stairwell void + tiled descending steps
  const stairWell = makeInkedMesh(
    new THREE.BoxGeometry(4.4, 0.22, 1.85),
    palette.metalIron,
    palette,
    { noEdges: true },
  );
  stairWell.position.set(-0.65, 0.12, 0);
  foundation.add(stairWell);

  for (let i = 0; i < 6; i++) {
    const step = makeInkedMesh(
      new THREE.BoxGeometry(0.45, 0.18, 1.78),
      i % 2 === 0 ? palette.stoneDark : palette.stone,
      palette,
    );
    step.position.set(1.15 - i * 0.42, 0.28 - i * 0.03, 0);
    foundation.add(step);
  }

  // Concrete & ceramic-tile stairwell parapet retaining walls (back + 2 sides)
  const backWall = makeInkedMesh(
    new THREE.BoxGeometry(4.8, 1.25, 0.26),
    palette.karakuraCream,
    palette,
  );
  backWall.position.set(-0.65, 0.8, -1.04);
  structure.add(backWall);

  const frontWall = makeInkedMesh(
    new THREE.BoxGeometry(4.8, 1.25, 0.26),
    palette.karakuraCream,
    palette,
  );
  frontWall.position.set(-0.65, 0.8, 1.04);
  structure.add(frontWall);

  const endWall = makeInkedMesh(
    new THREE.BoxGeometry(0.26, 2.35, 2.34),
    palette.karakuraTeal,
    palette,
  );
  endWall.position.set(-2.95, 1.35, 0);
  structure.add(endWall);

  // Sloped glass-and-teal-steel subway shelter canopy
  const canopyGlass = makeInkedMesh(
    new THREE.BoxGeometry(5.15, 0.14, 2.68),
    palette.karakuraGlass,
    palette,
    { name: 'Subway_Glass_Canopy' },
  );
  canopyGlass.position.set(-0.55, 2.68, 0);
  canopyGlass.rotation.z = -0.1;
  roof.add(canopyGlass);

  for (const rx of [-2.85, -1.35, 0.15, 1.65]) {
    const rib = makeInkedMesh(
      new THREE.BoxGeometry(0.14, 1.48, 0.14),
      palette.karakuraBlue,
      palette,
    );
    rib.position.set(rx, 1.98, -1.04);
    structure.add(rib);

    const ribF = makeInkedMesh(
      new THREE.BoxGeometry(0.14, 1.48, 0.14),
      palette.karakuraBlue,
      palette,
    );
    ribF.position.set(rx, 1.98, 1.04);
    structure.add(ribF);
  }

  // Illuminated blue-and-yellow Japanese Metro Exit Pylon Sign
  const signPost = makeInkedMesh(
    new THREE.BoxGeometry(0.24, 3.45, 0.24),
    palette.karakuraBlue,
    palette,
  );
  signPost.position.set(2.75, 1.9, 0.65);
  structure.add(signPost);

  const signBox = makeInkedMesh(
    new THREE.BoxGeometry(0.92, 1.15, 0.34),
    palette.karakuraBlue,
    palette,
    { name: 'Subway_Exit_Sign' },
  );
  signBox.position.set(2.75, 3.12, 0.65);
  roof.add(signBox);

  const signGlow = makeInkedMesh(
    new THREE.BoxGeometry(0.68, 0.68, 0.38),
    palette.karakuraOrange,
    palette,
    { subtleEdges: true },
  );
  signGlow.position.set(2.75, 3.12, 0.65);
  roof.add(signGlow);

  // Sidewalk pedestrian steel guardrail
  const railBar = makeInkedMesh(
    new THREE.BoxGeometry(3.2, 0.08, 0.08),
    palette.plaster,
    palette,
  );
  railBar.position.set(2.1, 0.92, -1.55);
  details.add(railBar);
  for (const gx of [0.7, 2.1, 3.5]) {
    const gPost = makeInkedMesh(new THREE.BoxGeometry(0.08, 0.85, 0.08), palette.plaster, palette);
    gPost.position.set(gx, 0.58, -1.55);
    details.add(gPost);
  }

  return piece;
}

/**
 * 33. ORIHIME'S APARTMENT BUILDING (2x2 cells = 8m x 8m, H ~10.8m)
 * Classic 3-story Japanese neighborhood walk-up apato where Orihime Inoue lives,
 * featuring terracotta-and-cream facade, open exterior steel staircase, balcony corridors,
 * colorful hanging laundry, rooftop water tank, and bicycle shelter.
 */
function buildOrihimeApartment(palette: SoulSocietyMaterialPalette): BuiltKitPiece {
  const piece = createEmptyKarakuraExtra('orihimeApartment');
  const { foundation, structure, details, roof } = piece.layers;

  const base = makeInkedMesh(
    new THREE.BoxGeometry(7.6, 0.18, 7.6),
    palette.stone,
    palette,
    { name: 'OrihimeApato_Base' },
  );
  base.position.y = 0.09;
  foundation.add(base);

  // Main 3-story terracotta-and-cream apato building block
  const lower = makeInkedMesh(
    new THREE.BoxGeometry(6.2, 3.1, 4.6),
    palette.karakuraBrick,
    palette,
  );
  lower.position.set(-0.35, 0.18 + 1.55, -0.65);
  structure.add(lower);

  const upper = makeInkedMesh(
    new THREE.BoxGeometry(6.2, 5.9, 4.6),
    palette.karakuraCream,
    palette,
    { name: 'OrihimeApato_MainBlock' },
  );
  upper.position.set(-0.35, 3.28 + 2.95, -0.65);
  structure.add(upper);

  // Animated ground lobby door
  const lobbyGlow = makeInkedMesh(
    new THREE.BoxGeometry(1.5, 2.15, 0.16),
    palette.lanternGlow,
    palette,
    { noEdges: true },
  );
  lobbyGlow.position.set(-2.15, 1.32, 1.62);
  structure.add(lobbyGlow);

  const lobbyDoor = makeInkedMesh(
    new THREE.BoxGeometry(1.32, 2.15, 0.1),
    palette.karakuraGlass,
    palette,
    { name: 'OrihimeApato_Door' },
  );
  lobbyDoor.position.set(-2.15, 1.32, 1.72);
  details.add(lobbyDoor);
  piece.animatedShoji.push({ mesh: lobbyDoor, closedX: -2.15, openOffsetX: 0.92 });

  // Open balcony corridors on floors 2 & 3 + colorful hanging laundry + windows
  const laundryMats = [palette.karakuraOrange, palette.karakuraTeal, palette.plaster];
  for (let fl = 0; fl < 2; fl++) {
    const fy = 3.35 + fl * 2.95;
    const walkway = makeInkedMesh(
      new THREE.BoxGeometry(6.3, 0.18, 0.95),
      palette.stoneDark,
      palette,
    );
    walkway.position.set(-0.35, fy, 2.1);
    structure.add(walkway);

    const rail = makeInkedMesh(
      new THREE.BoxGeometry(6.3, 0.85, 0.1),
      palette.karakuraTeal,
      palette,
    );
    rail.position.set(-0.35, fy + 0.5, 2.52);
    details.add(rail);

    for (const wx of [-2.05, 0.15, 1.75]) {
      const win = makeInkedMesh(
        new THREE.BoxGeometry(1.18, 1.35, 0.12),
        palette.schoolWindow,
        palette,
      );
      win.position.set(wx, fy + 1.15, 1.68);
      details.add(win);
    }

    // Steel clothesline pole + end brackets supporting the fluttering laundry cleanly
    const clothesPole = makeInkedMesh(
      new THREE.CylinderGeometry(0.03, 0.03, 2.35, 6),
      palette.metalIron,
      palette,
      { noEdges: true },
    );
    clothesPole.rotation.z = Math.PI / 2;
    clothesPole.position.set(-0.63, fy + 1.68, 2.38);
    details.add(clothesPole);

    for (const bx of [-1.75, 0.48]) {
      const bracket = makeInkedMesh(
        new THREE.BoxGeometry(0.08, 0.78, 0.08),
        palette.metalIron,
        palette,
        { noEdges: true },
      );
      bracket.position.set(bx, fy + 1.32, 2.44);
      details.add(bracket);
    }

    // Hanging laundry pieces fluttering from the steel clothesline
    for (let c = 0; c < 3; c++) {
      const cloth = makeInkedMesh(
        new THREE.BoxGeometry(0.45, 0.62, 0.08),
        laundryMats[(fl + c) % laundryMats.length],
        palette,
        { subtleEdges: true },
      );
      cloth.position.set(-1.35 + c * 0.72, fy + 1.38, 2.38);
      details.add(cloth);
    }
  }

  // Exterior steel zigzag staircase on right side (+X) with vertical support posts & floor landings
  for (const px of [2.82, 3.68]) {
    for (const pz of [-1.15, 1.95]) {
      const stairPost = makeInkedMesh(
        new THREE.BoxGeometry(0.1, 6.45, 0.1),
        palette.metalIron,
        palette,
      );
      stairPost.position.set(px, 0.18 + 3.225, pz);
      structure.add(stairPost);
    }
  }
  for (let fl = 0; fl < 2; fl++) {
    const landingY = 3.35 + fl * 2.95;
    const landing = makeInkedMesh(
      new THREE.BoxGeometry(1.05, 0.16, 1.15),
      palette.stoneDark,
      palette,
    );
    landing.position.set(3.25, landingY, 2.02);
    structure.add(landing);

    const stair = makeInkedMesh(
      new THREE.BoxGeometry(0.95, 0.18, 3.45),
      palette.metalIron,
      palette,
    );
    stair.position.set(3.25, 1.78 + fl * 2.95, 0.35);
    stair.rotation.x = 0.72;
    details.add(stair);
  }

  // Flat roof parapet + rooftop blue cylindrical water tank & stairwell bulkhead
  const parapet = makeInkedMesh(
    new THREE.BoxGeometry(6.45, 0.45, 4.85),
    palette.karakuraTeal,
    palette,
  );
  parapet.position.set(-0.35, 9.38, -0.65);
  roof.add(parapet);

  const tank = makeInkedMesh(
    new THREE.CylinderGeometry(0.75, 0.75, 1.25, 12),
    palette.karakuraBlue,
    palette,
    { name: 'OrihimeApato_WaterTank' },
  );
  tank.position.set(1.45, 10.18, -1.25);
  roof.add(tank);

  return piece;
}

/**
 * 34. KARAKURA BATTING CENTER (3x2 cells = 12m x 8m, H ~7.4m)
 * Iconic Japanese anime after-school hangout! Teal-and-white netted batting cage arena
 * with tall steel netting poles, giant rooftop baseball sculpture & neon sign, batting bays,
 * stadium floodlights, and animated sliding glass lobby entrance.
 */
function buildKarakuraBattingCenter(palette: SoulSocietyMaterialPalette): BuiltKitPiece {
  const piece = createEmptyKarakuraExtra('karakuraBattingCenter');
  const { foundation, structure, details, roof } = piece.layers;

  const base = makeInkedMesh(
    new THREE.BoxGeometry(11.6, 0.18, 7.6),
    palette.stone,
    palette,
    { name: 'BattingCenter_Base' },
  );
  base.position.y = 0.09;
  foundation.add(base);

  // Turf batting cage floor on right & rear
  const turf = makeInkedMesh(
    new THREE.BoxGeometry(7.2, 0.14, 6.4),
    palette.karakuraGrass,
    palette,
  );
  turf.position.set(1.65, 0.25, -0.2);
  foundation.add(turf);

  // Front-left reception & batting box pavilion (x = -3.45)
  const lobby = makeInkedMesh(
    new THREE.BoxGeometry(3.8, 3.45, 6.4),
    palette.plaster,
    palette,
    { name: 'BattingCenter_Lobby' },
  );
  lobby.position.set(-3.65, 0.18 + 1.725, -0.2);
  structure.add(lobby);

  const fascia = makeInkedMesh(
    new THREE.BoxGeometry(3.96, 0.68, 6.56),
    palette.karakuraTeal,
    palette,
  );
  fascia.position.set(-3.65, 3.68, -0.2);
  roof.add(fascia);

  const glow = makeInkedMesh(
    new THREE.BoxGeometry(2.1, 2.15, 0.16),
    palette.lanternGlow,
    palette,
    { noEdges: true },
  );
  glow.position.set(-3.65, 1.32, 2.98);
  structure.add(glow);

  const door = makeInkedMesh(
    new THREE.BoxGeometry(1.48, 2.15, 0.1),
    palette.karakuraGlass,
    palette,
    { name: 'BattingCenter_Door' },
  );
  door.position.set(-3.65, 1.32, 3.08);
  details.add(door);
  piece.animatedShoji.push({ mesh: door, closedX: -3.65, openOffsetX: 0.95 });

  // Tall steel batting-cage enclosure poles & perimeter cage beams (x = -1.6..+5.3)
  const cagePosts: Array<[number, number]> = [
    [-1.6, -3.3],
    [1.8, -3.3],
    [5.2, -3.3],
    [5.2, 0],
    [5.2, 3.1],
    [1.8, 3.1],
    [-1.6, 3.1],
  ];
  for (const [px, pz] of cagePosts) {
    const pole = makeInkedMesh(
      new THREE.CylinderGeometry(0.11, 0.13, 6.1, 8),
      palette.karakuraTeal,
      palette,
    );
    pole.position.set(px, 3.22, pz);
    structure.add(pole);
  }

  // Top perimeter cage frame & stadium floodlights
  for (const [bx, bz, bw, bd] of [
    [1.8, -3.3, 6.9, 0.18],
    [1.8, 3.1, 6.9, 0.18],
    [5.2, -0.1, 0.18, 6.5],
    [-1.6, -0.1, 0.18, 6.5],
  ]) {
    const beam = makeInkedMesh(new THREE.BoxGeometry(bw, 0.18, bd), palette.karakuraTeal, palette);
    beam.position.set(bx, 6.22, bz);
    roof.add(beam);
  }

  // Translucent glass-like netting wall panels around batting cage
  const netBack = makeInkedMesh(
    new THREE.BoxGeometry(6.75, 5.2, 0.08),
    palette.karakuraGlass,
    palette,
    { subtleEdges: true },
  );
  netBack.position.set(1.8, 3.15, -3.28);
  details.add(netBack);

  const netSide = makeInkedMesh(
    new THREE.BoxGeometry(0.08, 5.2, 6.35),
    palette.karakuraGlass,
    palette,
    { subtleEdges: true },
  );
  netSide.position.set(5.18, 3.15, -0.1);
  details.add(netSide);

  // Iconic giant rooftop baseball mascot sculpture mounted on a steel cradle + anchored neon sign!
  const ballBase = makeInkedMesh(
    new THREE.CylinderGeometry(0.68, 0.82, 0.34, 12),
    palette.metalIron,
    palette,
    { subtleEdges: true },
  );
  ballBase.position.set(-3.65, 4.14, 1.35);
  roof.add(ballBase);

  const giantBall = makeInkedMesh(
    new THREE.SphereGeometry(1.18, 14, 12),
    palette.plaster,
    palette,
    { name: 'Giant_Rooftop_Baseball' },
  );
  giantBall.position.set(-3.65, 5.22, 1.35);
  roof.add(giantBall);

  const seamRing = makeInkedMesh(
    new THREE.TorusGeometry(1.18, 0.08, 6, 20),
    palette.lacquerAccent,
    palette,
    { noEdges: true },
  );
  seamRing.rotation.y = 0.65;
  seamRing.position.set(-3.65, 5.22, 1.35);
  roof.add(seamRing);

  for (const sx of [-4.85, -2.45]) {
    const signPost = makeInkedMesh(
      new THREE.BoxGeometry(0.14, 0.55, 0.16),
      palette.metalIron,
      palette,
      { subtleEdges: true },
    );
    signPost.position.set(sx, 4.2, -1.65);
    roof.add(signPost);
  }

  const signBoard = makeInkedMesh(
    new THREE.BoxGeometry(3.4, 1.25, 0.28),
    palette.karakuraOrange,
    palette,
    { name: 'BattingCenter_Sign' },
  );
  signBoard.position.set(-3.65, 4.95, -1.65);
  roof.add(signBoard);

  return piece;
}

/**
 * 35. KARAKURA DINER & FAMILY RESTAURANT (3x2 cells = 12m x 8m, H ~6.8m)
 * Warm retro-Japanese famiresu hangout where Ichigo's friends meet after school,
 * with brick-and-cream facade, wide panoramic windows, striped patio awning,
 * animated sliding glass entrance, tall illuminated roadside pole sign, and parked red Kei car.
 */
function buildKarakuraDonutCafe(palette: SoulSocietyMaterialPalette): BuiltKitPiece {
  const piece = createEmptyKarakuraExtra('karakuraDonutCafe');
  const { foundation, structure, details, roof } = piece.layers;

  const lot = makeInkedMesh(
    new THREE.BoxGeometry(11.6, 0.18, 7.6),
    palette.asphaltRoad,
    palette,
    { name: 'Diner_Forecourt' },
  );
  lot.position.y = 0.09;
  foundation.add(lot);

  const walk = makeInkedMesh(
    new THREE.BoxGeometry(8.6, 0.16, 5.4),
    palette.stone,
    palette,
  );
  walk.position.set(-1.1, 0.24, -0.75);
  foundation.add(walk);

  // Main warm cream & brick Japanese family restaurant building
  const body = makeInkedMesh(
    new THREE.BoxGeometry(7.8, 3.65, 4.4),
    palette.karakuraCream,
    palette,
    { name: 'Diner_Main_Hall' },
  );
  body.position.set(-1.1, 0.32 + 1.825, -0.95);
  structure.add(body);

  const lowerBrick = makeInkedMesh(
    new THREE.BoxGeometry(7.92, 1.05, 4.52),
    palette.karakuraBrick,
    palette,
  );
  lowerBrick.position.set(-1.1, 0.84, -0.95);
  structure.add(lowerBrick);

  // Panoramic dark-framed dining windows & animated sliding entry door
  for (const [wx, ww] of [
    [-3.15, 2.55],
    [1.25, 2.15],
  ] as const) {
    const winFrame = makeInkedMesh(
      new THREE.BoxGeometry(ww + 0.16, 1.68, 0.16),
      palette.metalIron,
      palette,
    );
    winFrame.position.set(wx, 2.22, 1.26);
    details.add(winFrame);

    const winPane = makeInkedMesh(
      new THREE.BoxGeometry(ww, 1.52, 0.12),
      palette.schoolWindow,
      palette,
      { subtleEdges: true },
    );
    winPane.position.set(wx, 2.22, 1.32);
    details.add(winPane);
  }

  // Recessed vestibule frame + glowing interior & animated sliding glass door clear of lowerBrick!
  const doorFrame = makeInkedMesh(
    new THREE.BoxGeometry(1.94, 2.42, 0.18),
    palette.metalIron,
    palette,
    { name: 'Diner_Door_Frame' },
  );
  doorFrame.position.set(-0.95, 1.54, 1.3);
  structure.add(doorFrame);

  const doorGlow = makeInkedMesh(
    new THREE.BoxGeometry(1.72, 2.24, 0.12),
    palette.lanternGlow,
    palette,
    { noEdges: true },
  );
  doorGlow.position.set(-0.95, 1.48, 1.36);
  structure.add(doorGlow);

  const entryDoor = makeInkedMesh(
    new THREE.BoxGeometry(1.48, 2.22, 0.09),
    palette.karakuraGlass,
    palette,
    { name: 'Diner_Sliding_Door' },
  );
  entryDoor.position.set(-0.95, 1.48, 1.44);
  details.add(entryDoor);
  piece.animatedShoji.push({ mesh: entryDoor, closedX: -0.95, openOffsetX: 0.96 });

  // Striped coral/white awning & squarely aligned orange mansard roof with crisp fascia cornice
  const awning = makeInkedMesh(
    new THREE.BoxGeometry(7.95, 0.24, 1.25),
    palette.awningStripe,
    palette,
  );
  awning.position.set(-1.1, 3.25, 1.82);
  awning.rotation.x = 0.22;
  details.add(awning);

  const roofCornice = makeInkedMesh(
    new THREE.BoxGeometry(8.24, 0.14, 4.86),
    palette.woodDark,
    palette,
    { name: 'Diner_Roof_Cornice' },
  );
  roofCornice.position.set(-1.1, 3.96, -0.95);
  roof.add(roofCornice);

  const roofMansard = createMansardRoof(palette, {
    botW: 8.16,
    botD: 4.78,
    topW: 6.1,
    topD: 2.86,
    height: 1.52,
    material: palette.karakuraOrange,
    name: 'Diner_Mansard_Roof',
  });
  roofMansard.position.set(-1.1, 4.02, -0.95);
  roof.add(roofMansard);

  const roofRidgeCap = makeInkedMesh(
    new THREE.BoxGeometry(6.22, 0.14, 2.98),
    palette.karakuraCream,
    palette,
    { subtleEdges: true },
  );
  roofRidgeCap.position.set(-1.1, 5.56, -0.95);
  roof.add(roofRidgeCap);

  // Tall illuminated roadside restaurant pole sign on right-front corner
  const pole = makeInkedMesh(
    new THREE.CylinderGeometry(0.14, 0.18, 6.2, 8),
    palette.karakuraBlue,
    palette,
  );
  pole.position.set(4.55, 3.28, 2.65);
  structure.add(pole);

  const poleSign = makeInkedMesh(
    new THREE.BoxGeometry(1.75, 1.35, 0.34),
    palette.karakuraOrange,
    palette,
    { name: 'Diner_Roadside_Sign' },
  );
  poleSign.position.set(4.55, 5.75, 2.65);
  roof.add(poleSign);

  // Cleanly marked asphalt parking bay + parked compact coral-red Kei car clear of the sidewalk!
  const carX = 4.45;
  const carZ = -0.35;
  for (const lx of [3.48, 5.42]) {
    const line = makeInkedMesh(
      new THREE.BoxGeometry(0.09, 0.03, 3.55),
      palette.plaster,
      palette,
      { noEdges: true, castShadow: false },
    );
    line.position.set(lx, 0.195, carZ);
    foundation.add(line);
  }

  const carLower = makeInkedMesh(
    new THREE.BoxGeometry(1.52, 0.64, 2.75),
    palette.lacquerAccent,
    palette,
    { name: 'Diner_Parked_Car' },
  );
  carLower.position.set(carX, 0.66, carZ);
  details.add(carLower);

  const carCabin = makeInkedMesh(
    new THREE.BoxGeometry(1.36, 0.56, 1.44),
    palette.schoolWindow,
    palette,
  );
  carCabin.position.set(carX, 1.24, carZ - 0.12);
  details.add(carCabin);

  const carRoofCap = makeInkedMesh(
    new THREE.BoxGeometry(1.38, 0.08, 1.38),
    palette.lacquerAccent,
    palette,
    { subtleEdges: true },
  );
  carRoofCap.position.set(carX, 1.54, carZ - 0.12);
  details.add(carRoofCap);

  for (const hx of [-0.48, 0.48]) {
    const headlight = makeInkedMesh(
      new THREE.BoxGeometry(0.26, 0.16, 0.08),
      palette.lanternGlow,
      palette,
      { noEdges: true },
    );
    headlight.position.set(carX + hx, 0.72, carZ + 1.38);
    details.add(headlight);
  }

  for (const wx of [-0.72, 0.72]) {
    for (const wz of [-0.84, 0.84]) {
      const wheel = makeInkedMesh(
        new THREE.CylinderGeometry(0.26, 0.26, 0.2, 10),
        palette.metalIron,
        palette,
        { subtleEdges: true },
      );
      wheel.rotation.z = Math.PI / 2;
      wheel.position.set(carX + wx, 0.44, carZ + wz);
      details.add(wheel);
    }
  }

  return piece;
}

/**
 * 36. KARAKURA TAXI STAND & KIOSK (2x1 cells = 8m x 4m, H ~4.0m)
 * Bustling Japanese station-front plaza featuring a blue-roofed taxi canopy,
 * stylized yellow-and-black manga-ink Japanese Crown Taxi with glowing roof lamp,
 * compact newspaper/snack kiosk, and urban guardrail.
 */
function buildKarakuraTaxiStand(palette: SoulSocietyMaterialPalette): BuiltKitPiece {
  const piece = createEmptyKarakuraExtra('karakuraTaxiStand');
  const { foundation, structure, details, roof } = piece.layers;

  const base = makeInkedMesh(
    new THREE.BoxGeometry(7.8, 0.16, 3.8),
    palette.asphaltRoad,
    palette,
    { name: 'TaxiStand_RoadPad' },
  );
  base.position.y = 0.08;
  foundation.add(base);

  const curb = makeInkedMesh(
    new THREE.BoxGeometry(7.8, 0.18, 1.55),
    palette.stone,
    palette,
  );
  curb.position.set(0, 0.24, -1.08);
  foundation.add(curb);

  // Station-front newsstand kiosk on left (-2.35)
  const kiosk = makeInkedMesh(
    new THREE.BoxGeometry(2.15, 2.35, 1.25),
    palette.karakuraTeal,
    palette,
    { name: 'TaxiStand_Kiosk' },
  );
  kiosk.position.set(-2.35, 0.33 + 1.175, -1.08);
  structure.add(kiosk);

  const kioskWin = makeInkedMesh(
    new THREE.BoxGeometry(1.65, 1.05, 0.14),
    palette.lanternGlow,
    palette,
  );
  kioskWin.position.set(-2.35, 1.65, -0.44);
  details.add(kioskWin);

  const kioskAwning = makeInkedMesh(
    new THREE.BoxGeometry(2.35, 0.24, 1.65),
    palette.awningStripe,
    palette,
  );
  kioskAwning.position.set(-2.35, 2.75, -0.88);
  roof.add(kioskAwning);

  // Blue steel taxi stand shelter canopy & glowing TAXI sign pole
  const canopy = makeInkedMesh(
    new THREE.BoxGeometry(3.8, 0.18, 1.55),
    palette.karakuraBlue,
    palette,
    { name: 'TaxiStand_Canopy' },
  );
  canopy.position.set(1.45, 2.85, -1.05);
  roof.add(canopy);

  for (const px of [-0.15, 3.05]) {
    const col = makeInkedMesh(new THREE.BoxGeometry(0.14, 2.55, 0.14), palette.metalIron, palette);
    col.position.set(px, 1.58, -1.45);
    structure.add(col);
  }

  const signPole = makeInkedMesh(
    new THREE.CylinderGeometry(0.07, 0.08, 3.35, 8),
    palette.karakuraBlue,
    palette,
  );
  signPole.position.set(3.45, 1.98, -0.58);
  structure.add(signPole);

  const signDisc = makeInkedMesh(
    new THREE.CylinderGeometry(0.36, 0.36, 0.12, 12),
    palette.karakuraOrange,
    palette,
  );
  signDisc.rotation.x = Math.PI / 2;
  signDisc.position.set(3.45, 3.48, -0.58);
  roof.add(signDisc);

  // Stylized Yellow-and-Black Manga-Ink Japanese Crown Taxi waiting at curb!
  const tx = 0.85;
  const tz = 0.85;
  const taxiBody = makeInkedMesh(
    new THREE.BoxGeometry(3.15, 0.68, 1.52),
    palette.karakuraOrange,
    palette,
    { name: 'Karakura_Crown_Taxi' },
  );
  taxiBody.position.set(tx, 0.68, tz);
  details.add(taxiBody);

  const taxiCabin = makeInkedMesh(
    new THREE.BoxGeometry(1.65, 0.6, 1.36),
    palette.schoolWindow,
    palette,
  );
  taxiCabin.position.set(tx - 0.1, 1.28, tz);
  details.add(taxiCabin);

  const roofLamp = makeInkedMesh(
    new THREE.BoxGeometry(0.42, 0.24, 0.24),
    palette.lanternGlow,
    palette,
    { subtleEdges: true },
  );
  roofLamp.position.set(tx - 0.1, 1.7, tz);
  details.add(roofLamp);

  for (const hz of [-0.46, 0.46]) {
    const lamp = makeInkedMesh(
      new THREE.BoxGeometry(0.08, 0.18, 0.26),
      palette.lanternGlow,
      palette,
      { noEdges: true },
    );
    lamp.position.set(tx + 1.58, 0.72, tz + hz);
    details.add(lamp);
  }

  for (const wx of [-0.96, 0.96]) {
    for (const wz of [-0.72, 0.72]) {
      const wheel = makeInkedMesh(
        new THREE.CylinderGeometry(0.28, 0.28, 0.2, 10),
        palette.metalIron,
        palette,
        { subtleEdges: true },
      );
      wheel.rotation.x = Math.PI / 2;
      wheel.position.set(tx + wx, 0.42, tz + wz);
      details.add(wheel);
    }
  }

  return piece;
}

/**
 * 37. KARAKURA PORT CARGO WAREHOUSE (3x2 cells = 12m x 8m, H ~7.8m)
 * Industrial docks warehouse for dramatic Hollow showdowns: blue-steel ribbed hall,
 * pitched mansard industrial roof with turbine roof vents, animated sliding cargo bay door,
 * concrete loading ramp, stacked shipping crates, and bright orange corrugated shipping container.
 */
function buildKarakuraWarehouse(palette: SoulSocietyMaterialPalette): BuiltKitPiece {
  const piece = createEmptyKarakuraExtra('karakuraWarehouse');
  const { foundation, structure, details, roof } = piece.layers;

  const dockPad = makeInkedMesh(
    new THREE.BoxGeometry(11.6, 0.22, 7.6),
    palette.asphaltRoad,
    palette,
    { name: 'PortWarehouse_Yard' },
  );
  dockPad.position.y = 0.11;
  foundation.add(dockPad);

  // Raised concrete loading platform under warehouse hall
  const dockDeck = makeInkedMesh(
    new THREE.BoxGeometry(8.2, 0.56, 5.2),
    palette.stone,
    palette,
  );
  dockDeck.position.set(-1.3, 0.5, -0.75);
  foundation.add(dockDeck);

  // Sloped concrete truck loading ramp
  const ramp = makeInkedMesh(
    new THREE.BoxGeometry(2.6, 0.18, 1.5),
    palette.stoneDark,
    palette,
  );
  ramp.position.set(-1.3, 0.42, 2.38);
  ramp.rotation.x = 0.34;
  foundation.add(ramp);

  // Steel-ribbed blue industrial warehouse main hall
  const hall = makeInkedMesh(
    new THREE.BoxGeometry(7.8, 4.45, 4.7),
    palette.karakuraBlue,
    palette,
    { name: 'PortWarehouse_MainHall' },
  );
  hall.position.set(-1.3, 0.78 + 2.225, -0.82);
  structure.add(hall);

  // Vertical exterior steel I-beam ribs along front & back walls
  for (const rx of [-5.0, -3.15, -1.3, 0.55, 2.4]) {
    const rib = makeInkedMesh(
      new THREE.BoxGeometry(0.18, 4.45, 4.86),
      palette.metalIron,
      palette,
      { subtleEdges: true },
    );
    rib.position.set(rx, 0.78 + 2.225, -0.82);
    structure.add(rib);
  }

  // Clerestory warehouse windows along upper facade
  for (const wx of [-4.05, 1.45]) {
    const win = makeInkedMesh(
      new THREE.BoxGeometry(1.5, 0.88, 0.14),
      palette.schoolWindow,
      palette,
    );
    win.position.set(wx, 4.25, 1.56);
    details.add(win);
  }

  // Giant animated sliding steel cargo bay door opening to warm interior lights
  const bayGlow = makeInkedMesh(
    new THREE.BoxGeometry(2.85, 2.85, 0.16),
    palette.lanternGlow,
    palette,
    { noEdges: true },
  );
  bayGlow.position.set(-1.3, 2.22, 1.5);
  structure.add(bayGlow);

  const bayDoor = makeInkedMesh(
    new THREE.BoxGeometry(2.65, 2.8, 0.12),
    palette.stoneDark,
    palette,
    { name: 'PortWarehouse_CargoDoor' },
  );
  bayDoor.position.set(-1.3, 2.22, 1.62);
  details.add(bayDoor);
  piece.animatedShoji.push({ mesh: bayDoor, closedX: -1.3, openOffsetX: 2.05 });

  // Clean pitched industrial mansard roof + rooftop rotary ventilator stacks
  const whRoof = createMansardRoof(palette, {
    botW: 8.2,
    botD: 5.1,
    topW: 7.4,
    topD: 1.65,
    height: 1.55,
    material: palette.stoneDark,
    name: 'PortWarehouse_Roof',
  });
  whRoof.position.set(-1.3, 5.22, -0.82);
  roof.add(whRoof);

  for (const vx of [-3.3, -1.3, 0.7]) {
    const ventBase = makeInkedMesh(
      new THREE.CylinderGeometry(0.28, 0.34, 0.65, 8),
      palette.metalIron,
      palette,
    );
    ventBase.position.set(vx, 7.05, -0.82);
    roof.add(ventBase);

    const ventCap = makeInkedMesh(
      new THREE.CylinderGeometry(0.42, 0.42, 0.16, 8),
      palette.plaster,
      palette,
    );
    ventCap.position.set(vx, 7.44, -0.82);
    roof.add(ventCap);
  }

  // Bright orange intermodal shipping container + stacked wooden cargo crates in right yard
  const container = makeInkedMesh(
    new THREE.BoxGeometry(2.35, 2.35, 4.95),
    palette.karakuraOrange,
    palette,
    { name: 'Port_Shipping_Container' },
  );
  container.position.set(4.15, 0.22 + 1.175, -0.45);
  details.add(container);

  for (const [cx, cy, cz] of [
    [3.8, 0.72, 2.75],
    [4.75, 0.72, 2.75],
    [4.28, 1.66, 2.75],
  ] as const) {
    const crate = makeInkedMesh(
      new THREE.BoxGeometry(0.88, 0.88, 0.88),
      palette.woodWarm,
      palette,
    );
    crate.position.set(cx, cy, cz);
    details.add(crate);
  }

  return piece;
}

/**
 * 38. STATION PLAZA CLOCK TOWER (2x2 cells = 8m x 8m, H ~10.6m)
 * Iconic Japanese anime town-square clock tower meeting spot! Stepped stone plaza,
 * brick-and-cream 4-sided clock shaft, teal copper mansard cupola & bronze spire,
 * four glowing clock faces with crisp ink hands, wooden plaza benches, and AAAA anime zelkova tree.
 */
function buildKarakuraClockTower(palette: SoulSocietyMaterialPalette): BuiltKitPiece {
  const piece = createEmptyKarakuraExtra('karakuraClockTower');
  const { foundation, structure, details, roof } = piece.layers;

  const plaza = makeInkedMesh(
    new THREE.BoxGeometry(7.7, 0.2, 7.7),
    palette.stone,
    palette,
    { name: 'ClockPlaza_Base' },
  );
  plaza.position.y = 0.1;
  foundation.add(plaza);

  // Two-tier stepped stone tower plinth at center-rear
  const step1 = makeInkedMesh(new THREE.BoxGeometry(3.5, 0.28, 3.5), palette.stoneDark, palette);
  step1.position.set(-0.65, 0.34, -0.55);
  foundation.add(step1);

  const brickBase = makeInkedMesh(
    new THREE.BoxGeometry(2.45, 2.35, 2.45),
    palette.karakuraBrick,
    palette,
    { name: 'ClockTower_BrickBase' },
  );
  brickBase.position.set(-0.65, 0.48 + 1.175, -0.55);
  structure.add(brickBase);

  const upperShaft = makeInkedMesh(
    new THREE.BoxGeometry(2.15, 4.45, 2.15),
    palette.karakuraCream,
    palette,
    { name: 'ClockTower_Shaft' },
  );
  upperShaft.position.set(-0.65, 2.83 + 2.225, -0.55);
  structure.add(upperShaft);

  // Stone cornice belt beneath the clock belfry
  const cornice = makeInkedMesh(
    new THREE.BoxGeometry(2.5, 0.24, 2.5),
    palette.stoneDark,
    palette,
  );
  cornice.position.set(-0.65, 7.36, -0.55);
  structure.add(cornice);

  // Four illuminated round clock dials with crisp dark ink hour/minute hands on all 4 sides!
  const clockFaceDirs: Array<[number, number, number]> = [
    [0, 1.1, 0],
    [0, -1.1, Math.PI],
    [1.1, 0, Math.PI / 2],
    [-1.1, 0, -Math.PI / 2],
  ];
  for (const [dx, dz, rotY] of clockFaceDirs) {
    const faceGroup = new THREE.Group();
    faceGroup.position.set(-0.65 + dx, 6.15, -0.55 + dz);
    faceGroup.rotation.y = rotY;

    const rim = makeInkedMesh(
      new THREE.CylinderGeometry(0.76, 0.76, 0.14, 16),
      palette.metalIron,
      palette,
    );
    rim.rotation.x = Math.PI / 2;
    faceGroup.add(rim);

    const dial = makeInkedMesh(
      new THREE.CylinderGeometry(0.64, 0.64, 0.17, 16),
      palette.lanternGlow,
      palette,
      { noEdges: true },
    );
    dial.rotation.x = Math.PI / 2;
    faceGroup.add(dial);

    const handHour = makeInkedMesh(
      new THREE.BoxGeometry(0.08, 0.42, 0.06),
      palette.metalIron,
      palette,
      { noEdges: true },
    );
    handHour.position.set(0.08, 0.12, 0.1);
    handHour.rotation.z = -0.45;
    faceGroup.add(handHour);

    const handMin = makeInkedMesh(
      new THREE.BoxGeometry(0.06, 0.54, 0.06),
      palette.metalIron,
      palette,
      { noEdges: true },
    );
    handMin.position.set(-0.14, 0.08, 0.1);
    handMin.rotation.z = 1.05;
    faceGroup.add(handMin);

    details.add(faceGroup);
  }

  // Teal copper mansard cupola + ornamental brass spire
  const cupola = createMansardRoof(palette, {
    botW: 2.55,
    botD: 2.55,
    topW: 0.72,
    topD: 0.72,
    height: 1.85,
    material: palette.karakuraTeal,
    name: 'ClockTower_Cupola',
  });
  cupola.position.set(-0.65, 7.46, -0.55);
  roof.add(cupola);

  const spire = makeInkedMesh(
    new THREE.ConeGeometry(0.14, 1.35, 8),
    palette.metalGold,
    palette,
  );
  spire.position.set(-0.65, 9.95, -0.55);
  roof.add(spire);

  // Two grounded wooden plaza benches flanking the clock square
  for (const [bx, bz, ry] of [
    [-0.65, 2.55, 0],
    [-2.85, -0.55, Math.PI / 2],
  ] as const) {
    const bGroup = new THREE.Group();
    bGroup.position.set(bx, 0.2, bz);
    bGroup.rotation.y = ry;
    const seat = makeInkedMesh(new THREE.BoxGeometry(1.75, 0.1, 0.52), palette.woodWarm, palette);
    seat.position.y = 0.46;
    bGroup.add(seat);
    const back = makeInkedMesh(new THREE.BoxGeometry(1.75, 0.44, 0.08), palette.woodWarm, palette);
    back.position.set(0, 0.74, -0.24);
    bGroup.add(back);
    for (const lx of [-0.68, 0.68]) {
      const leg = makeInkedMesh(new THREE.BoxGeometry(0.1, 0.44, 0.44), palette.metalIron, palette);
      leg.position.set(lx, 0.22, 0);
      bGroup.add(leg);
    }
    details.add(bGroup);
  }

  // Stone planter bed + AAAA Anime Zelkova Tree on right plaza corner
  const planter = makeInkedMesh(new THREE.BoxGeometry(2.1, 0.36, 2.1), palette.stoneDark, palette);
  planter.position.set(2.35, 0.36, 1.85);
  foundation.add(planter);

  addAnimeBroadleafTree(structure, roof, palette, {
    x: 2.35,
    y: 0.5,
    z: 1.85,
    scale: 0.78,
    seed: 881,
    namePrefix: 'ClockPlaza_Zelkova',
  });

  return piece;
}

/**
 * 39. KARAKURA SENTO PUBLIC BATHHOUSE (3x2 cells = 12m x 8m, H ~11.2m)
 * Iconic retro-Japanese neighborhood Sento bathhouse featuring a curved kawara entrance roof,
 * split crimson-and-blue noren curtains, animated sliding wood doors, glowing frosted clerestory
 * windows, brick bath hall, and towering industrial Sento smokestack chimney at the rear!
 */
function buildKarakuraBathhouse(palette: SoulSocietyMaterialPalette): BuiltKitPiece {
  const piece = createEmptyKarakuraExtra('karakuraBathhouse');
  const { foundation, structure, details, roof } = piece.layers;

  const base = makeInkedMesh(
    new THREE.BoxGeometry(11.6, 0.22, 7.6),
    palette.stone,
    palette,
    { name: 'Sento_Courtyard_Pad' },
  );
  base.position.y = 0.11;
  foundation.add(base);

  // Front reception & changing hall (white shikkui plaster + warm cedar lower wainscoting)
  const frontHall = makeInkedMesh(
    new THREE.BoxGeometry(8.4, 3.45, 3.4),
    palette.plaster,
    palette,
    { name: 'Sento_Front_Hall' },
  );
  frontHall.position.set(-0.6, 0.22 + 1.725, 0.85);
  structure.add(frontHall);

  const woodTrim = makeInkedMesh(
    new THREE.BoxGeometry(8.52, 1.15, 3.52),
    palette.woodWarm,
    palette,
  );
  woodTrim.position.set(-0.6, 0.8, 0.85);
  structure.add(woodTrim);

  // Rear high-ceilinged tiled bath hall with glowing frosted clerestory windows
  const bathHall = makeInkedMesh(
    new THREE.BoxGeometry(8.8, 4.85, 3.6),
    palette.karakuraCream,
    palette,
    { name: 'Sento_Bath_Hall' },
  );
  bathHall.position.set(-0.6, 0.22 + 2.425, -1.75);
  structure.add(bathHall);

  for (const wx of [-3.2, -0.6, 2.0]) {
    const clerestory = makeInkedMesh(
      new THREE.BoxGeometry(1.75, 1.05, 0.14),
      palette.lanternGlow,
      palette,
    );
    clerestory.position.set(wx, 4.15, 0.08);
    details.add(clerestory);
  }

  // Animated wooden sliding Sento entrance doors + iconic split Men (blue) / Women (red) noren curtains!
  const doorGlow = makeInkedMesh(
    new THREE.BoxGeometry(2.6, 2.15, 0.16),
    palette.lanternGlow,
    palette,
    { noEdges: true },
  );
  doorGlow.position.set(-0.6, 1.32, 2.54);
  structure.add(doorGlow);

  for (const [idx, cx, off] of [
    [0, -1.25, -0.95],
    [1, 0.05, 0.95],
  ] as const) {
    const door = makeInkedMesh(
      new THREE.BoxGeometry(1.24, 2.12, 0.1),
      palette.shoji,
      palette,
      { name: `Sento_Door_${idx + 1}` },
    );
    door.position.set(cx, 1.32, 2.66);
    details.add(door);
    piece.animatedShoji.push({ mesh: door, closedX: cx, openOffsetX: off });
  }

  // Noren hanging pole + twin blue & crimson Sento curtains
  const norenPole = makeInkedMesh(
    new THREE.CylinderGeometry(0.04, 0.04, 3.25, 6),
    palette.woodDark,
    palette,
    { noEdges: true },
  );
  norenPole.rotation.z = Math.PI / 2;
  norenPole.position.set(-0.6, 2.52, 2.78);
  details.add(norenPole);

  const blueNoren = makeInkedMesh(
    new THREE.BoxGeometry(1.18, 0.85, 0.08),
    palette.karakuraBlue,
    palette,
    { name: 'Sento_Noren_Men' },
  );
  blueNoren.position.set(-1.32, 2.08, 2.78);
  details.add(blueNoren);

  const redNoren = makeInkedMesh(
    new THREE.BoxGeometry(1.18, 0.85, 0.08),
    palette.lacquerAccent,
    palette,
    { name: 'Sento_Noren_Women' },
  );
  redNoren.position.set(0.12, 2.08, 2.78);
  details.add(redNoren);

  // Sweeping traditional Kawara roofs over front reception & main bath hall
  const frontRoof = createRoofAssembly(palette, {
    baseW: 9.6,
    baseD: 4.5,
    ridgeW: 7.4,
    ridgeD: 0.38,
    height: 1.55,
    eaveFlare: 0.3,
    withGableInfill: true,
    withGoldFinials: false,
    name: 'Sento_Front_Roof',
  });
  frontRoof.position.set(-0.6, 3.66, 0.85);
  roof.add(frontRoof);

  const rearRoof = createRoofAssembly(palette, {
    baseW: 9.8,
    baseD: 4.6,
    ridgeW: 7.6,
    ridgeD: 0.4,
    height: 1.85,
    eaveFlare: 0.3,
    withGableInfill: true,
    withGoldFinials: false,
    name: 'Sento_Main_Roof',
  });
  rearRoof.position.set(-0.6, 5.06, -1.75);
  roof.add(rearRoof);

  // Iconic towering Sento brick furnace base + tall tapered steel smokestack chimney on right rear!
  const furnaceBase = makeInkedMesh(
    new THREE.BoxGeometry(1.65, 2.45, 1.65),
    palette.karakuraBrick,
    palette,
    { name: 'Sento_Boiler_Base' },
  );
  furnaceBase.position.set(4.55, 0.22 + 1.225, -1.85);
  structure.add(furnaceBase);

  const smokestack = makeInkedMesh(
    new THREE.CylinderGeometry(0.32, 0.56, 8.6, 12),
    palette.stoneDark,
    palette,
    { name: 'Sento_Smokestack_Chimney' },
  );
  smokestack.position.set(4.55, 2.65 + 4.3, -1.85);
  roof.add(smokestack);

  const stackRing = makeInkedMesh(
    new THREE.CylinderGeometry(0.42, 0.42, 0.28, 12),
    palette.lacquerAccent,
    palette,
  );
  stackRing.position.set(4.55, 10.75, -1.85);
  roof.add(stackRing);

  return piece;
}

/**
 * 40. RIVERSIDE STREETBALL & SKATE COURT (2x2 cells = 8m x 8m, H ~5.4m)
 * Vibrant Karakura youth hangout featuring a painted teal-and-terracotta asphalt half-court,
 * crisp white key lines, tall chain-link steel backstop fence, full stanchion basketball hoop,
 * concrete quarter-pipe skate ramp, grind rail, and glowing tall court floodlight pole!
 */
function buildKarakuraSkatePark(palette: SoulSocietyMaterialPalette): BuiltKitPiece {
  const piece = createEmptyKarakuraExtra('karakuraSkatePark');
  const { foundation, structure, details, roof } = piece.layers;

  const asphalt = makeInkedMesh(
    new THREE.BoxGeometry(7.8, 0.18, 7.8),
    palette.asphaltRoad,
    palette,
    { name: 'Streetball_Asphalt_Pad' },
  );
  asphalt.position.y = 0.09;
  foundation.add(asphalt);

  // Painted teal court surface + terracotta free-throw key lane
  const courtSurface = makeInkedMesh(
    new THREE.BoxGeometry(7.0, 0.05, 6.8),
    palette.karakuraTeal,
    palette,
    { name: 'Streetball_Court_Surface', subtleEdges: true },
  );
  courtSurface.position.set(0, 0.2, 0.15);
  foundation.add(courtSurface);

  const keyPaint = makeInkedMesh(
    new THREE.BoxGeometry(2.6, 0.06, 2.9),
    palette.karakuraOrange,
    palette,
    { subtleEdges: true },
  );
  keyPaint.position.set(-0.9, 0.21, -1.55);
  foundation.add(keyPaint);

  // Crisp white court boundary lines
  for (const [lx, lz, lw, ld] of [
    [-0.9, -0.1, 2.6, 0.09],
    [-2.2, -1.55, 0.09, 2.9],
    [0.4, -1.55, 0.09, 2.9],
    [0, 3.35, 6.8, 0.09],
  ] as const) {
    const line = makeInkedMesh(
      new THREE.BoxGeometry(lw, 0.04, ld),
      palette.plaster,
      palette,
      { noEdges: true, castShadow: false },
    );
    line.position.set(lx, 0.23, lz);
    foundation.add(line);
  }

  // Tall steel perimeter chain-link backstop fence along back (-Z) & left (-X) edges
  const fencePosts: Array<[number, number]> = [
    [-3.65, -3.55],
    [-1.2, -3.55],
    [1.2, -3.55],
    [3.65, -3.55],
    [-3.65, -1.15],
    [-3.65, 1.25],
    [-3.65, 3.55],
  ];
  for (const [px, pz] of fencePosts) {
    const pole = makeInkedMesh(
      new THREE.CylinderGeometry(0.065, 0.075, 3.25, 6),
      palette.metalIron,
      palette,
    );
    pole.position.set(px, 0.18 + 1.625, pz);
    structure.add(pole);
  }

  const backNet = makeInkedMesh(
    new THREE.BoxGeometry(7.25, 2.95, 0.07),
    palette.karakuraGlass,
    palette,
    { subtleEdges: true },
  );
  backNet.position.set(0, 1.78, -3.55);
  details.add(backNet);

  const sideNet = makeInkedMesh(
    new THREE.BoxGeometry(0.07, 2.95, 7.05),
    palette.karakuraGlass,
    palette,
    { subtleEdges: true },
  );
  sideNet.position.set(-3.65, 1.78, 0);
  details.add(sideNet);

  // Full stanchion streetball basketball hoop + clear backboard + orange rim
  const hoopPost = makeInkedMesh(
    new THREE.CylinderGeometry(0.11, 0.13, 3.65, 8),
    palette.karakuraBlue,
    palette,
    { name: 'Streetball_Hoop_Post' },
  );
  hoopPost.position.set(-0.9, 0.2 + 1.825, -3.05);
  structure.add(hoopPost);

  const hoopArm = makeInkedMesh(
    new THREE.BoxGeometry(0.16, 0.16, 0.85),
    palette.karakuraBlue,
    palette,
  );
  hoopArm.position.set(-0.9, 3.55, -2.68);
  structure.add(hoopArm);

  const backboard = makeInkedMesh(
    new THREE.BoxGeometry(1.75, 1.12, 0.1),
    palette.plaster,
    palette,
    { name: 'Streetball_Backboard' },
  );
  backboard.position.set(-0.9, 3.62, -2.25);
  details.add(backboard);

  const rim = makeInkedMesh(
    new THREE.TorusGeometry(0.28, 0.045, 6, 12),
    palette.lacquerAccent,
    palette,
    { noEdges: true },
  );
  rim.rotation.x = Math.PI / 2;
  rim.position.set(-0.9, 3.28, -1.9);
  details.add(rim);

  // Concrete skate quarter-pipe ramp & steel grind rail on right side (+X)
  const rampBack = makeInkedMesh(
    new THREE.BoxGeometry(1.15, 1.25, 2.65),
    palette.stoneDark,
    palette,
    { name: 'Skate_QuarterPipe_Deck' },
  );
  rampBack.position.set(2.85, 0.2 + 0.625, 0.65);
  structure.add(rampBack);

  const rampSlope = makeInkedMesh(
    new THREE.BoxGeometry(1.55, 0.16, 2.65),
    palette.stone,
    palette,
  );
  rampSlope.position.set(1.78, 0.78, 0.65);
  rampSlope.rotation.z = 0.64;
  structure.add(rampSlope);

  // Steel flatbar skate grind rail with grounded end legs
  const grindBar = makeInkedMesh(
    new THREE.BoxGeometry(0.08, 0.08, 2.35),
    palette.karakuraOrange,
    palette,
    { name: 'Skate_Grind_Rail' },
  );
  grindBar.position.set(1.85, 0.66, -1.85);
  details.add(grindBar);

  for (const lz of [-2.85, -0.85]) {
    const leg = makeInkedMesh(
      new THREE.BoxGeometry(0.32, 0.44, 0.08),
      palette.metalIron,
      palette,
    );
    leg.position.set(1.85, 0.42, lz);
    details.add(leg);
  }

  // Tall glowing streetball stadium floodlight pole on back-right corner
  const lightPole = makeInkedMesh(
    new THREE.CylinderGeometry(0.08, 0.11, 5.1, 8),
    palette.metalIron,
    palette,
  );
  lightPole.position.set(3.45, 0.2 + 2.55, -3.25);
  structure.add(lightPole);

  const lightBank = makeInkedMesh(
    new THREE.BoxGeometry(0.95, 0.36, 0.26),
    palette.lanternGlow,
    palette,
    { name: 'Court_Floodlight' },
  );
  lightBank.position.set(3.15, 5.2, -3.05);
  lightBank.rotation.y = -0.55;
  lightBank.rotation.x = 0.28;
  roof.add(lightBank);

  return piece;
}

export function buildKarakuraExtraPiece(
  pieceId:
    | 'karakuraHospital'
    | 'trainStation'
    | 'hillShrine'
    | 'ramenArcade'
    | 'ichigoSchoolYard'
    | 'visoredWarehouse'
    | 'riverbankHangout'
    | 'childrensPlayground'
    | 'kobanPoliceBox'
    | 'pedestrianOverpass'
    | 'karakuraBakery'
    | 'karakuraParkingLot'
    | 'karakuraBusStop'
    | 'karakuraBookstore'
    | 'karakuraGasStation'
    | 'karakuraSubwayExit'
    | 'orihimeApartment'
    | 'karakuraBattingCenter'
    | 'karakuraDonutCafe'
    | 'karakuraTaxiStand'
    | 'karakuraWarehouse'
    | 'karakuraClockTower'
    | 'karakuraBathhouse'
    | 'karakuraSkatePark'
    | 'roadCorner'
    | 'roadTjunction'
    | 'riverChannel'
    | 'railCrossing',
  palette: SoulSocietyMaterialPalette,
): BuiltKitPiece {
  switch (pieceId) {
    case 'karakuraHospital':
      return buildKarakuraHospital(palette);
    case 'trainStation':
      return buildTrainStation(palette);
    case 'hillShrine':
      return buildHillShrine(palette);
    case 'ramenArcade':
      return buildRamenArcade(palette);
    case 'ichigoSchoolYard':
      return buildIchigoSchoolYard(palette);
    case 'visoredWarehouse':
      return buildVisoredWarehouse(palette);
    case 'riverbankHangout':
      return buildRiverbankHangout(palette);
    case 'childrensPlayground':
      return buildChildrensPlayground(palette);
    case 'kobanPoliceBox':
      return buildKobanPoliceBox(palette);
    case 'pedestrianOverpass':
      return buildPedestrianOverpass(palette);
    case 'karakuraBakery':
      return buildKarakuraBakery(palette);
    case 'karakuraParkingLot':
      return buildKarakuraParkingLot(palette);
    case 'karakuraBusStop':
      return buildKarakuraBusStop(palette);
    case 'karakuraBookstore':
      return buildKarakuraBookstore(palette);
    case 'karakuraGasStation':
      return buildKarakuraGasStation(palette);
    case 'karakuraSubwayExit':
      return buildKarakuraSubwayExit(palette);
    case 'orihimeApartment':
      return buildOrihimeApartment(palette);
    case 'karakuraBattingCenter':
      return buildKarakuraBattingCenter(palette);
    case 'karakuraDonutCafe':
      return buildKarakuraDonutCafe(palette);
    case 'karakuraTaxiStand':
      return buildKarakuraTaxiStand(palette);
    case 'karakuraWarehouse':
      return buildKarakuraWarehouse(palette);
    case 'karakuraClockTower':
      return buildKarakuraClockTower(palette);
    case 'karakuraBathhouse':
      return buildKarakuraBathhouse(palette);
    case 'karakuraSkatePark':
      return buildKarakuraSkatePark(palette);
    case 'roadCorner':
      return buildRoadCorner(palette);
    case 'roadTjunction':
      return buildRoadTjunction(palette);
    case 'riverChannel':
      return buildRiverChannel(palette);
    case 'railCrossing':
      return buildRailCrossing(palette);
  }
}
