import * as THREE from 'three';
import { GRID_UNIT, KIT_PIECE_MAP, SoulSocietyPieceId } from './kitSpecs';
import { SoulSocietyMaterialPalette } from './mangaMaterials';
import {
  createIshigakiPlinth,
  createMiteredWallTjunctionRoof,
  createRoofAssembly,
  createTimberPillar,
  makeInkedMesh,
} from './geometryHelpers';
import type { BuiltKitPiece } from './buildKitPieces';
import {
  addAnimeBambooGrove,
  addAnimeCedarTree,
  addAnimeSakuraTree,
  addWoodlandFernCluster,
} from './foliageHelpers';

function createEmptySoulPiece(pieceId: SoulSocietyPieceId): BuiltKitPiece {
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
 * 13. SOKYOKU EXECUTION SCAFFOLD (3x2 cells = 12m x 8m, H ~15.8m)
 * Iconic cliff-top Soul Society execution hill matching the Bleach anime promontory:
 * dramatic cantilevered craggy cliff overhang jutting over Seireitei, flat execution mesa,
 * towering timber & crimson cross-scaffold, golden halberd crest finial, and spirit braziers.
 */
function buildSokyokuHill(palette: SoulSocietyMaterialPalette): BuiltKitPiece {
  const piece = createEmptySoulPiece('sokyokuHill');
  const { foundation, structure, details, roof } = piece.layers;

  // Narrow tapered rock spine anchoring the dramatic cantilevered cliff promontory (+X side)
  const rockSpine = createIshigakiPlinth(palette, 3.8, 3.8, 2.9, 0.75, 'Sokyoku_Cliff_Root');
  rockSpine.position.set(2.8, 0, -0.4);
  foundation.add(rockSpine);

  // Stepped jagged craggy rock strata fanning outward beneath the cantilevered execution mesa
  const strataSpecs: Array<[number, number, number, number, number, number]> = [
    [1.6, 2.55, 0.0, 6.2, 1.15, 4.6],
    [0.4, 3.45, 0.1, 8.6, 1.05, 5.6],
    [-0.4, 4.25, 0.15, 10.6, 0.9, 6.4],
    [3.35, 1.25, 1.4, 2.8, 2.5, 2.4],
  ];
  strataSpecs.forEach(([x, y, z, w, h, d], idx) => {
    const crag = makeInkedMesh(
      new THREE.BoxGeometry(w, h, d),
      idx % 2 === 0 ? palette.stone : palette.stoneDark,
      palette,
      { name: `Sokyoku_Cliff_Strata_${idx + 1}`, edgeAngle: 20 },
    );
    crag.position.set(x, y, z);
    foundation.add(crag);
  });

  // Dramatic sloped rock buttress ribs cradling the overhanging cliff nose (-X prow & +Z cliff belly)
  for (const rz of [-1.75, 0, 1.75]) {
    const rib = makeInkedMesh(
      new THREE.BoxGeometry(1.15, 3.8, 1.1),
      palette.stoneDark,
      palette,
      { subtleEdges: true },
    );
    rib.position.set(-1.35, 2.85, rz);
    rib.rotation.z = -0.64;
    foundation.add(rib);
  }
  for (const rx of [-2.4, 0.2]) {
    const frontRib = makeInkedMesh(
      new THREE.BoxGeometry(1.25, 3.3, 1.05),
      palette.stoneDark,
      palette,
      { subtleEdges: true },
    );
    frontRib.position.set(rx, 2.95, 2.1);
    frontRib.rotation.x = 0.56;
    foundation.add(frontRib);
  }

  // Flat rocky execution mesa cap crowning the cliff promontory (y = 4.65..5.3)
  const mesaCap = createIshigakiPlinth(palette, 11.4, 7.0, 0.65, 0.25, 'Sokyoku_Execution_Mesa');
  mesaCap.position.set(0, 4.65, 0);
  foundation.add(mesaCap);

  // Ceremonial stone stair approach rising solidly up onto the execution mesa
  for (let i = 0; i < 11; i++) {
    const h = (i + 1) * 0.44;
    const step = makeInkedMesh(
      new THREE.BoxGeometry(2.6, h, 0.38),
      i % 2 === 0 ? palette.stone : palette.stoneDark,
      palette,
    );
    step.position.set(3.2, h * 0.5, 3.85 - i * 0.24);
    foundation.add(step);
  }

  // Twin monumental dark-timber execution frame pillars rising 10.2m above the mesa
  const baseTopY = 5.3;
  for (const sx of [-1, 1]) {
    const mainPost = makeInkedMesh(
      new THREE.BoxGeometry(0.68, 9.6, 0.68),
      palette.woodDark,
      palette,
      { name: 'Sokyoku_Main_Post' },
    );
    mainPost.position.set(sx * 2.45, baseTopY + 4.8, 0);
    structure.add(mainPost);

    // Diagonal heavy timber buttress braces anchoring each pillar
    const brace = makeInkedMesh(
      new THREE.BoxGeometry(0.36, 3.6, 0.42),
      palette.woodWarm,
      palette,
    );
    brace.position.set(sx * 3.35, baseTopY + 1.5, 0);
    brace.rotation.z = sx * 0.48;
    structure.add(brace);

    // Forged iron structural bands wrapping posts
    for (const by of [2.2, 5.4, 8.3]) {
      const band = makeInkedMesh(
        new THREE.BoxGeometry(0.76, 0.24, 0.76),
        palette.metalIron,
        palette,
        { subtleEdges: true },
      );
      band.position.set(sx * 2.45, baseTopY + by, 0);
      details.add(band);
    }
  }

  // Towering central wooden crossbeam & crimson top lintel beam
  const lowerBeam = makeInkedMesh(
    new THREE.BoxGeometry(6.8, 0.56, 0.56),
    palette.woodDark,
    palette,
  );
  lowerBeam.position.set(0, baseTopY + 6.2, 0);
  structure.add(lowerBeam);

  const upperBeam = makeInkedMesh(
    new THREE.BoxGeometry(8.2, 0.72, 0.7),
    palette.lacquerAccent,
    palette,
    { name: 'Sokyoku_Top_Crossbeam' },
  );
  upperBeam.position.set(0, baseTopY + 9.05, 0);
  roof.add(upperBeam);

  // Central golden halberd crest finial & sacred emblem
  const halberdShaft = makeInkedMesh(
    new THREE.CylinderGeometry(0.12, 0.16, 4.1, 8),
    palette.metalGold,
    palette,
    { name: 'Sokyoku_Halberd_Crest' },
  );
  halberdShaft.position.set(0, baseTopY + 9.0, 0);
  roof.add(halberdShaft);

  const halberdBlade = makeInkedMesh(
    new THREE.ConeGeometry(0.42, 1.85, 4),
    palette.metalGold,
    palette,
  );
  halberdBlade.position.set(0, baseTopY + 11.2, 0);
  roof.add(halberdBlade);

  // Hanging twin crimson seal banners suspended cleanly from lower crossbeam
  for (const bx of [-1.4, 1.4]) {
    const banner = makeInkedMesh(
      new THREE.BoxGeometry(0.88, 3.0, 0.08),
      palette.banner,
      palette,
    );
    banner.position.set(bx, baseTopY + 4.3, 0.34);
    details.add(banner);

    const bannerRod = makeInkedMesh(
      new THREE.BoxGeometry(1.08, 0.1, 0.12),
      palette.woodDark,
      palette,
      { subtleEdges: true },
    );
    bannerRod.position.set(bx, baseTopY + 5.82, 0.34);
    details.add(bannerRod);

    for (const sx of [-0.34, 0.34]) {
      const hanger = makeInkedMesh(
        new THREE.BoxGeometry(0.08, 0.46, 0.36),
        palette.metalIron,
        palette,
        { noEdges: true },
      );
      hanger.position.set(bx + sx, baseTopY + 6.02, 0.18);
      details.add(hanger);
    }
  }

  // 4 Corner ceremonial spirit-flame stone braziers on the mesa terrace corners
  for (const sx of [-1, 1]) {
    for (const sz of [-1, 1]) {
      const ped = makeInkedMesh(
        new THREE.CylinderGeometry(0.34, 0.48, 1.15, 6),
        palette.stoneDark,
        palette,
      );
      ped.position.set(sx * 4.45, baseTopY + 0.575, sz * 2.35);
      details.add(ped);

      const flame = makeInkedMesh(
        new THREE.OctahedronGeometry(0.38, 0),
        palette.lanternGlow,
        palette,
        { subtleEdges: true },
      );
      flame.position.set(sx * 4.45, baseTopY + 1.42, sz * 2.35);
      roof.add(flame);
    }
  }

  return piece;
}

/**
 * 14. SQUAD TRAINING DOJO (3x2 cells = 12m x 8m, H ~7.8m)
 * Wide Shinigami kendo & kido training hall with raised veranda, animated wide shoji doors,
 * visible katana weapon racks, training posts, and sweeping kawara gabled roof.
 */
function buildSquadDojo(palette: SoulSocietyMaterialPalette): BuiltKitPiece {
  const piece = createEmptySoulPiece('squadDojo');
  const { foundation, structure, details, roof } = piece.layers;

  const plinth = createIshigakiPlinth(palette, 11.4, 7.2, 0.68, 0.16, 'Dojo_Stone_Plinth');
  foundation.add(plinth);

  const woodDeck = makeInkedMesh(
    new THREE.BoxGeometry(11.1, 0.22, 6.9),
    palette.woodWarm,
    palette,
    { name: 'Dojo_Training_Floor' },
  );
  woodDeck.position.y = 0.79;
  foundation.add(woodDeck);

  // Rear and side white shikkui plaster dojo walls leaving the front wide open when shoji slide!
  const backWall = makeInkedMesh(
    new THREE.BoxGeometry(10.2, 3.65, 0.42),
    palette.plaster,
    palette,
  );
  backWall.position.set(0, 0.9 + 1.825, -2.55);
  structure.add(backWall);

  for (const sx of [-1, 1]) {
    const sideWall = makeInkedMesh(
      new THREE.BoxGeometry(0.42, 3.65, 4.9),
      palette.plaster,
      palette,
    );
    sideWall.position.set(sx * 4.9, 0.9 + 1.825, -0.2);
    structure.add(sideWall);

    // Side exterior high dojo clerestory shoji windows & timber pilasters
    const sideWin = makeInkedMesh(
      new THREE.BoxGeometry(0.1, 1.15, 2.45),
      palette.shoji,
      palette,
      { subtleEdges: true },
    );
    sideWin.position.set(sx * 5.12, 3.08, -0.25);
    details.add(sideWin);

    for (const pz of [-2.55, -0.25, 2.15]) {
      const pil = makeInkedMesh(
        new THREE.BoxGeometry(0.22, 3.68, 0.22),
        palette.woodDark,
        palette,
        { subtleEdges: true },
      );
      pil.position.set(sx * 5.02, 2.74, pz);
      structure.add(pil);
    }
  }

  for (const bx of [-2.55, 0, 2.55]) {
    const backPil = makeInkedMesh(
      new THREE.BoxGeometry(0.22, 3.68, 0.22),
      palette.woodDark,
      palette,
      { subtleEdges: true },
    );
    backPil.position.set(bx, 2.74, -2.74);
    structure.add(backPil);
  }
  for (const bwx of [-1.45, 1.45]) {
    const backWin = makeInkedMesh(
      new THREE.BoxGeometry(1.55, 1.15, 0.1),
      palette.shoji,
      palette,
      { subtleEdges: true },
    );
    backWin.position.set(bwx, 3.08, -2.77);
    details.add(backWin);
  }

  // Interior calligraphy scroll banner & wooden katana weapon rack visible inside dojo!
  const scrollBanner = makeInkedMesh(
    new THREE.BoxGeometry(1.4, 2.1, 0.08),
    palette.banner,
    palette,
    { name: 'Dojo_Calligraphy_Scroll' },
  );
  scrollBanner.position.set(0, 2.75, -2.28);
  details.add(scrollBanner);

  // Twin wooden training dummy posts (Makiwara) & weapon stands on veranda wings
  for (const dx of [-3.4, 3.4]) {
    const post = makeInkedMesh(
      new THREE.BoxGeometry(0.24, 1.75, 0.24),
      palette.woodDark,
      palette,
    );
    post.position.set(dx, 1.78, -1.65);
    details.add(post);

    const wrap = makeInkedMesh(
      new THREE.BoxGeometry(0.32, 0.52, 0.32),
      palette.plaster,
      palette,
      { subtleEdges: true },
    );
    wrap.position.set(dx, 2.2, -1.65);
    details.add(wrap);
  }

  // Upper shikkui transom wall & dark timber kamoi door track lintel closing the gap cleanly above the shoji!
  const frontTransom = makeInkedMesh(
    new THREE.BoxGeometry(10.2, 0.82, 0.34),
    palette.plaster,
    palette,
    { name: 'Dojo_Front_Transom_Wall' },
  );
  frontTransom.position.set(0, 4.14, 2.24);
  structure.add(frontTransom);

  const kamoiLintel = makeInkedMesh(
    new THREE.BoxGeometry(10.2, 0.16, 0.38),
    palette.woodDark,
    palette,
    { name: 'Dojo_Shoji_Lintel' },
  );
  kamoiLintel.position.set(0, 3.74, 2.24);
  structure.add(kamoiLintel);

  // 4 Wide animated sliding shoji dojo doors tucked cleanly under the kamoi track
  const closedXs = [-3.0, -1.0, 1.0, 3.0];
  const openOffsets = [-0.45, -1.85, 1.85, 0.45];
  closedXs.forEach((cx, idx) => {
    const door = makeInkedMesh(
      new THREE.BoxGeometry(1.96, 2.8, 0.09),
      palette.shoji,
      palette,
      { name: `Dojo_Shoji_${idx + 1}`, subtleEdges: true },
    );
    door.position.set(cx, 0.9 + 1.4, 2.24 + (idx % 2 === 0 ? 0.05 : -0.05));
    details.add(door);
    piece.animatedShoji.push({ mesh: door, closedX: cx, openOffsetX: openOffsets[idx] });
  });

  // Heavy front veranda pillars framing the wide unobstructed dojo entrance (no pillar slicing the middle!)
  for (const px of [-5.1, -2.55, 2.55, 5.1]) {
    const col = createTimberPillar(palette, 3.65, 0.17, palette.woodDark, true);
    col.position.set(px, 0.9, 3.1);
    structure.add(col);
  }
  const frontBeam = makeInkedMesh(
    new THREE.BoxGeometry(10.8, 0.28, 0.3),
    palette.woodDark,
    palette,
    { name: 'Dojo_Front_Eave_Beam' },
  );
  frontBeam.position.set(0, 4.45, 3.1);
  structure.add(frontBeam);

  // Side veranda tie-beams linking outer veranda pillars cleanly back to the side plaster walls
  for (const sx of [-1, 1] as const) {
    const tieBeam = makeInkedMesh(
      new THREE.BoxGeometry(0.28, 0.26, 1.15),
      palette.woodDark,
      palette,
    );
    tieBeam.position.set(sx * 4.98, 4.45, 2.62);
    structure.add(tieBeam);
  }

  // Hanging twin dojo entrance lanterns properly suspended by iron rods & caps from the front beam
  for (const lx of [-1.45, 1.45]) {
    const rod = makeInkedMesh(
      new THREE.CylinderGeometry(0.028, 0.028, 0.42, 6),
      palette.metalIron,
      palette,
      { noEdges: true },
    );
    rod.position.set(lx, 4.24, 3.1);
    details.add(rod);

    const capTop = makeInkedMesh(
      new THREE.CylinderGeometry(0.18, 0.24, 0.08, 10),
      palette.woodDark,
      palette,
      { subtleEdges: true },
    );
    capTop.position.set(lx, 4.02, 3.1);
    details.add(capTop);

    const lantern = makeInkedMesh(
      new THREE.CylinderGeometry(0.23, 0.23, 0.56, 10),
      palette.lanternGlow,
      palette,
      { name: 'Dojo_Entrance_Lantern' },
    );
    lantern.position.set(lx, 3.72, 3.1);
    details.add(lantern);

    const capBot = makeInkedMesh(
      new THREE.CylinderGeometry(0.23, 0.16, 0.08, 10),
      palette.woodDark,
      palette,
      { subtleEdges: true },
    );
    capBot.position.set(lx, 3.42, 3.1);
    details.add(capBot);
  }

  // Massive wide single-sweep Irimoya dojo roof seated flush onto the top beam & walls
  const dojoRoof = createRoofAssembly(palette, {
    baseW: 12.2,
    baseD: 8.1,
    ridgeW: 8.2,
    ridgeD: 0.44,
    height: 2.95,
    eaveFlare: 0.34,
    withGableInfill: true,
    withGoldFinials: true,
    name: 'Dojo_Main_Roof',
  });
  dojoRoof.position.y = 4.52;
  roof.add(dojoRoof);

  return piece;
}

/**
 * 15. RUKONGAI MERCHANT HOUSE (2x2 cells = 8m x 8m, H ~6.2m)
 * Outer-district Edo timber townhouse (machiya) with rustic cedar walls, white plaster upper gable,
 * crimson noren curtains, animated sliding doors, and sidewalk display crates.
 */
function buildRukongaiHouse(palette: SoulSocietyMaterialPalette): BuiltKitPiece {
  const piece = createEmptySoulPiece('rukongaiHouse');
  const { foundation, structure, details, roof } = piece.layers;

  const base = makeInkedMesh(
    new THREE.BoxGeometry(7.5, 0.32, 7.2),
    palette.stoneDark,
    palette,
  );
  base.position.y = 0.16;
  foundation.add(base);

  // Rustic cedar-timber ground floor & white shikkui second-story attic gable
  const groundBody = makeInkedMesh(
    new THREE.BoxGeometry(6.8, 3.05, 5.4),
    palette.woodWarm,
    palette,
    { name: 'Rukongai_Timber_Body' },
  );
  groundBody.position.set(0, 0.32 + 1.525, -0.35);
  structure.add(groundBody);

  const upperAttic = makeInkedMesh(
    new THREE.BoxGeometry(6.5, 1.35, 4.9),
    palette.plaster,
    palette,
  );
  upperAttic.position.set(0, 3.37 + 0.675, -0.35);
  structure.add(upperAttic);

  // Corner timber pilasters & waist belt beam wrapping groundBody & upperAttic
  for (const px of [-3.38, 0, 3.38]) {
    for (const pz of [-3.04, 2.34]) {
      if (px === 0 && pz > 0) continue;
      const pil = makeInkedMesh(
        new THREE.BoxGeometry(0.18, 3.08, 0.18),
        palette.woodDark,
        palette,
        { subtleEdges: true },
      );
      pil.position.set(px, 1.85, pz);
      structure.add(pil);
    }
  }
  const waistRail = makeInkedMesh(
    new THREE.BoxGeometry(6.92, 0.16, 5.52),
    palette.woodDark,
    palette,
    { subtleEdges: true },
  );
  waistRail.position.set(0, 3.34, -0.35);
  structure.add(waistRail);

  for (const sx of [-1, 1]) {
    const sideWin = makeInkedMesh(
      new THREE.BoxGeometry(0.1, 1.05, 1.75),
      palette.shoji,
      palette,
      { subtleEdges: true },
    );
    sideWin.position.set(sx * 3.42, 2.05, -0.35);
    details.add(sideWin);
  }
  for (const bx of [-1.65, 1.65]) {
    const backWin = makeInkedMesh(
      new THREE.BoxGeometry(1.45, 1.05, 0.1),
      palette.shoji,
      palette,
      { subtleEdges: true },
    );
    backWin.position.set(bx, 2.05, -3.07);
    details.add(backWin);
  }

  // Dark interior backing & twin animated lattice sliding shop doors
  const interior = makeInkedMesh(
    new THREE.BoxGeometry(3.5, 2.25, 0.2),
    palette.woodDark,
    palette,
    { noEdges: true },
  );
  interior.position.set(0, 1.48, 2.3);
  structure.add(interior);

  for (const [idx, cx, off] of [
    [0, -0.85, -0.9],
    [1, 0.85, 0.9],
  ] as const) {
    const door = makeInkedMesh(
      new THREE.BoxGeometry(1.66, 2.2, 0.08),
      palette.shoji,
      palette,
      { name: `Rukongai_Door_${idx + 1}` },
    );
    door.position.set(cx, 1.48, 2.42);
    details.add(door);
    piece.animatedShoji.push({ mesh: door, closedX: cx, openOffsetX: off });
  }

  // Hanging crimson cloth Noren split-curtains anchored to timber pole beneath eave
  const norenPole = makeInkedMesh(
    new THREE.BoxGeometry(3.1, 0.08, 0.08),
    palette.woodDark,
    palette,
    { subtleEdges: true },
  );
  norenPole.position.set(0, 2.96, 2.75);
  details.add(norenPole);

  for (const bx of [-1.45, 1.45]) {
    const bracket = makeInkedMesh(
      new THREE.BoxGeometry(0.08, 0.08, 0.52),
      palette.woodDark,
      palette,
      { noEdges: true },
    );
    bracket.position.set(bx, 2.96, 2.52);
    details.add(bracket);
  }

  for (const nx of [-1.1, -0.36, 0.36, 1.1]) {
    const noren = makeInkedMesh(
      new THREE.BoxGeometry(0.64, 0.86, 0.06),
      palette.lacquerAccent,
      palette,
    );
    noren.position.set(nx, 2.54, 2.75);
    details.add(noren);
  }

  // Sloped front pent-eave awning over shop entrance
  const pentEave = makeInkedMesh(
    new THREE.BoxGeometry(7.2, 0.14, 1.45),
    palette.roofTile,
    palette,
  );
  pentEave.position.set(0, 3.05, 2.95);
  pentEave.rotation.x = 0.25;
  roof.add(pentEave);

  // Sake barrels & wooden display crates on front edge
  for (const bx of [-2.55, 2.55]) {
    const barrel = makeInkedMesh(
      new THREE.CylinderGeometry(0.42, 0.44, 0.88, 10),
      palette.woodWarm,
      palette,
    );
    barrel.position.set(bx, 0.76, 2.88);
    details.add(barrel);
  }

  // Upper latticed wooden window (Mushikomado)
  const atticWin = makeInkedMesh(
    new THREE.BoxGeometry(2.6, 0.76, 0.14),
    palette.woodDark,
    palette,
  );
  atticWin.position.set(0, 4.02, 2.12);
  details.add(atticWin);

  // Sloped Edo machiya tiled roof
  const mainRoof = createRoofAssembly(palette, {
    baseW: 7.8,
    baseD: 6.8,
    ridgeW: 7.4,
    ridgeD: 0.36,
    height: 1.85,
    eaveFlare: 0.22,
    withGableInfill: true,
    name: 'Rukongai_House_Roof',
  });
  mainRoof.position.set(0, 4.45, -0.35);
  roof.add(mainRoof);

  return piece;
}

/**
 * 16. NOBLE CLAN ESTATE (3x2 cells = 12m x 8m, H ~9.8m)
 * Aristocratic Seireitei Four-Noble-Houses manor with elevated dark stone ishigaki wall,
 * crimson lacquered wrap balcony, animated shoji, front koi-pond garden basin, and golden crest roof.
 */
function buildNobleMansion(palette: SoulSocietyMaterialPalette): BuiltKitPiece {
  const piece = createEmptySoulPiece('nobleMansion');
  const { foundation, structure, details, roof } = piece.layers;

  // High fortified noble stone base + reflective courtyard koi pond strip in front
  const stoneBase = createIshigakiPlinth(palette, 11.4, 5.4, 1.35, 0.24, 'Noble_Estate_Plinth');
  stoneBase.position.z = -0.85;
  foundation.add(stoneBase);

  const pondCurb = makeInkedMesh(
    new THREE.BoxGeometry(11.4, 0.34, 2.1),
    palette.stone,
    palette,
  );
  pondCurb.position.set(0, 0.17, 2.75);
  foundation.add(pondCurb);

  const pondWater = makeInkedMesh(
    new THREE.BoxGeometry(10.6, 0.38, 1.45),
    palette.water,
    palette,
    { noEdges: true, castShadow: false },
  );
  pondWater.position.set(0, 0.18, 2.75);
  foundation.add(pondWater);

  // Small arched stepping bridge across koi pond to front entry
  const footBridge = makeInkedMesh(
    new THREE.BoxGeometry(2.4, 0.24, 2.2),
    palette.lacquerAccent,
    palette,
  );
  footBridge.position.set(0, 0.56, 2.65);
  foundation.add(footBridge);

  // First floor white shikkui + crimson column veranda
  const lowerHall = makeInkedMesh(
    new THREE.BoxGeometry(9.8, 3.1, 4.6),
    palette.plaster,
    palette,
    { name: 'Noble_Lower_Hall' },
  );
  lowerHall.position.set(0, 1.35 + 1.55, -0.85);
  structure.add(lowerHall);

  const recess = makeInkedMesh(
    new THREE.BoxGeometry(4.8, 2.35, 0.2),
    palette.woodDark,
    palette,
    { noEdges: true },
  );
  recess.position.set(0, 2.6, 1.44);
  structure.add(recess);

  for (const [idx, cx, off] of [
    [0, -1.18, -1.05],
    [1, 1.18, 1.05],
  ] as const) {
    const shoji = makeInkedMesh(
      new THREE.BoxGeometry(2.3, 2.3, 0.08),
      palette.shoji,
      palette,
    );
    shoji.position.set(cx, 2.6, 1.56);
    details.add(shoji);
    piece.animatedShoji.push({ mesh: shoji, closedX: cx, openOffsetX: off });
  }

  for (const px of [-4.8, -2.4, 2.4, 4.8]) {
    const col = createTimberPillar(palette, 3.15, 0.16, palette.lacquerAccent, true);
    col.position.set(px, 1.35, 1.72);
    structure.add(col);
  }

  // Lower hall corner & mid-bay vermilion/dark timber pilasters + side & rear shoji windows
  for (const px of [-4.88, 0, 4.88]) {
    for (const pz of [-3.12, 1.42]) {
      if (px === 0 && pz > 0) continue;
      const pil = makeInkedMesh(
        new THREE.BoxGeometry(0.2, 3.12, 0.2),
        palette.lacquerAccent,
        palette,
        { subtleEdges: true },
      );
      pil.position.set(px, 2.9, pz);
      structure.add(pil);
    }
  }
  for (const sx of [-1, 1]) {
    const sideWin = makeInkedMesh(
      new THREE.BoxGeometry(0.1, 1.35, 2.05),
      palette.shoji,
      palette,
      { subtleEdges: true },
    );
    sideWin.position.set(sx * 4.92, 2.92, -0.85);
    details.add(sideWin);
  }
  for (const bx of [-2.4, 2.4]) {
    const backWin = makeInkedMesh(
      new THREE.BoxGeometry(1.75, 1.35, 0.1),
      palette.shoji,
      palette,
      { subtleEdges: true },
    );
    backWin.position.set(bx, 2.92, -3.17);
    details.add(backWin);
  }

  // First-tier wide skirting roof
  const lowerRoof = createRoofAssembly(palette, {
    baseW: 12.1,
    baseD: 6.6,
    ridgeW: 8.6,
    ridgeD: 4.1,
    height: 1.4,
    eaveFlare: 0.28,
    isSkirt: true,
  });
  lowerRoof.position.set(0, 4.35, -0.85);
  roof.add(lowerRoof);

  // Upper aristocratic pavilion story + open crimson wrap-around balustrade + gold crest banner
  const upperHall = makeInkedMesh(
    new THREE.BoxGeometry(7.6, 2.25, 3.6),
    palette.plaster,
    palette,
    { name: 'Noble_Upper_Chamber' },
  );
  upperHall.position.set(0, 5.65 + 1.125, -0.85);
  structure.add(upperHall);

  for (const wx of [-2.15, 2.15]) {
    for (const wz of [-2.67, 0.97]) {
      const uWin = makeInkedMesh(
        new THREE.BoxGeometry(1.45, 1.18, 0.1),
        palette.shoji,
        palette,
        { subtleEdges: true },
      );
      uWin.position.set(wx, 6.82, wz);
      details.add(uWin);
    }
  }
  for (const sx of [-1, 1]) {
    const uSide = makeInkedMesh(
      new THREE.BoxGeometry(0.1, 1.18, 1.65),
      palette.shoji,
      palette,
      { subtleEdges: true },
    );
    uSide.position.set(sx * 3.82, 6.82, -0.85);
    details.add(uSide);
  }

  const balconyDeck = makeInkedMesh(
    new THREE.BoxGeometry(8.65, 0.16, 4.65),
    palette.woodDark,
    palette,
    { subtleEdges: true },
  );
  balconyDeck.position.set(0, 5.66, -0.85);
  structure.add(balconyDeck);

  // Open 4-sided crimson lacquered balustrade rail + posts (never a solid box!)
  const nRailW = 8.5;
  const nRailD = 4.5;
  const nRailY = 6.24;
  for (const [rx, rz, rw, rd] of [
    [0, -0.85 + nRailD * 0.5, nRailW, 0.12],
    [0, -0.85 - nRailD * 0.5, nRailW, 0.12],
    [nRailW * 0.5, -0.85, 0.12, nRailD],
    [-nRailW * 0.5, -0.85, 0.12, nRailD],
  ] as const) {
    const rail = makeInkedMesh(
      new THREE.BoxGeometry(rw, 0.12, rd),
      palette.lacquerAccent,
      palette,
    );
    rail.position.set(rx, nRailY, rz);
    details.add(rail);
  }
  for (const px of [-nRailW * 0.5, -2.1, 0, 2.1, nRailW * 0.5]) {
    for (const pz of [-0.85 - nRailD * 0.5, -0.85 + nRailD * 0.5]) {
      const post = makeInkedMesh(
        new THREE.BoxGeometry(0.12, 0.54, 0.12),
        palette.lacquerAccent,
        palette,
        { subtleEdges: true },
      );
      post.position.set(px, 5.96, pz);
      details.add(post);
    }
  }
  for (const px of [-nRailW * 0.5, nRailW * 0.5]) {
    const midPost = makeInkedMesh(
      new THREE.BoxGeometry(0.12, 0.54, 0.12),
      palette.lacquerAccent,
      palette,
      { subtleEdges: true },
    );
    midPost.position.set(px, 5.96, -0.85);
    details.add(midPost);
  }

  const crestBanner = makeInkedMesh(
    new THREE.BoxGeometry(1.3, 1.85, 0.08),
    palette.banner,
    palette,
  );
  crestBanner.position.set(0, 6.75, 1.02);
  details.add(crestBanner);

  // Grand double-flared noble Irimoya crown roof with gold finials
  const crownRoof = createRoofAssembly(palette, {
    baseW: 10.6,
    baseD: 6.2,
    ridgeW: 6.2,
    ridgeD: 0.42,
    height: 2.35,
    eaveFlare: 0.38,
    withGableInfill: true,
    withGoldFinials: true,
    name: 'Noble_Crown_Roof',
  });
  crownRoof.position.set(0, 7.65, -0.85);
  roof.add(crownRoof);

  return piece;
}

/**
 * 17. SHIKKUI WALL T-JUNCTION (1x1 cell = 4m x 4m, spans -X, +X, and +Z flush!)
 * Enables branching multi-block Seireitei walled city layouts and labyrinth alleys.
 */
function buildWallTjunction(palette: SoulSocietyMaterialPalette): BuiltKitPiece {
  const piece = createEmptySoulPiece('wallTjunction');
  const { foundation, structure, details, roof } = piece.layers;

  const span = GRID_UNIT; // 4.0m
  const half = GRID_UNIT * 0.5; // 2.0m

  // Main straight stone & plaster wall spanning X (-2..+2) + butt-jointed +Z branch (zero overlap!)
  const stoneMain = makeInkedMesh(new THREE.BoxGeometry(span, 0.92, 0.92), palette.stone, palette);
  stoneMain.position.y = 0.46;
  foundation.add(stoneMain);

  const stoneBranch = makeInkedMesh(new THREE.BoxGeometry(0.92, 0.92, half - 0.46), palette.stone, palette);
  stoneBranch.position.set(0, 0.46, 0.46 + (half - 0.46) * 0.5);
  foundation.add(stoneBranch);

  const ledgeMain = makeInkedMesh(new THREE.BoxGeometry(span, 0.12, 1.02), palette.stoneDark, palette);
  ledgeMain.position.y = 0.98;
  foundation.add(ledgeMain);

  const ledgeBranch = makeInkedMesh(
    new THREE.BoxGeometry(1.02, 0.12, half - 0.51),
    palette.stoneDark,
    palette,
  );
  ledgeBranch.position.set(0, 0.98, 0.51 + (half - 0.51) * 0.5);
  foundation.add(ledgeBranch);

  const plasterMain = makeInkedMesh(new THREE.BoxGeometry(span - 0.04, 2.444, 0.68), palette.plaster, palette);
  plasterMain.position.y = 1.04 + 1.222;
  structure.add(plasterMain);

  const branchPlasterLen = half - 0.34 - 0.02;
  const plasterBranch = makeInkedMesh(new THREE.BoxGeometry(0.68, 2.444, branchPlasterLen), palette.plaster, palette);
  plasterBranch.position.set(0, 1.04 + 1.222, 0.34 + branchPlasterLen * 0.5);
  structure.add(plasterBranch);

  const topPlateMain = makeInkedMesh(
    new THREE.BoxGeometry(span, 0.18, 0.82),
    palette.woodDark,
    palette,
  );
  topPlateMain.position.y = 3.58;
  structure.add(topPlateMain);

  const topPlateBranch = makeInkedMesh(
    new THREE.BoxGeometry(0.82, 0.18, half - 0.41),
    palette.woodDark,
    palette,
  );
  topPlateBranch.position.set(0, 3.58, 0.41 + (half - 0.41) * 0.5);
  structure.add(topPlateBranch);

  // Timber hub junction posts + outer seam trim posts matching wallStraight (y = 1.04..3.49)
  for (const [px, pz] of [
    [-0.36, 0.36],
    [0.36, 0.36],
    [0, -0.36],
  ]) {
    const post = makeInkedMesh(new THREE.BoxGeometry(0.2, 2.45, 0.2), palette.woodDark, palette);
    post.position.set(px, 1.04 + 1.225, pz);
    details.add(post);
  }
  for (const px of [-1.92, 1.92]) {
    const endPostX = makeInkedMesh(new THREE.BoxGeometry(0.16, 2.45, 0.78), palette.woodDark, palette);
    endPostX.position.set(px, 1.04 + 1.225, 0);
    details.add(endPostX);
  }
  const endPostZ = makeInkedMesh(new THREE.BoxGeometry(0.78, 2.45, 0.16), palette.woodDark, palette);
  endPostZ.position.set(0, 1.04 + 1.225, 1.92);
  details.add(endPostZ);

  // Seamless 45-degree mitered Kawara T-junction roof
  const tjunctionRoof = createMiteredWallTjunctionRoof(palette, half, 1.72, 0.24, 0.72);
  tjunctionRoof.position.y = 3.58;
  roof.add(tjunctionRoof);

  return piece;
}

/**
 * 18. SEIREITEI STONE CANAL (2x1 cells = 8m x 4m, snaps edge-to-edge with Arched Canal Bridge!)
 * Reflective stone-banked spiritual waterway with mossy embankments, stone steps,
 * wooden mooring posts, and a glowing waterside paper post lantern.
 */
function buildCanalStraight(palette: SoulSocietyMaterialPalette): BuiltKitPiece {
  const piece = createEmptySoulPiece('canalStraight');
  const { foundation, structure, details, roof } = piece.layers;

  const water = makeInkedMesh(
    new THREE.BoxGeometry(8.0, 0.08, 2.72),
    palette.water,
    palette,
    { name: 'Seireitei_Canal_Water', noEdges: true, castShadow: false },
  );
  water.position.y = 0.05;
  foundation.add(water);

  // Matching north & south stone embankments (exact match to buildArchedBridge)
  for (const sz of [-1, 1]) {
    const bank = makeInkedMesh(
      new THREE.BoxGeometry(8.0, 0.46, 0.68),
      palette.stone,
      palette,
    );
    bank.position.set(0, 0.23, sz * 1.66);
    foundation.add(bank);

    // Decorative stone parapet rail posts along embankment
    for (const px of [-3.2, -1.1, 1.1, 3.2]) {
      const post = makeInkedMesh(
        new THREE.BoxGeometry(0.18, 0.68, 0.18),
        palette.stoneDark,
        palette,
      );
      post.position.set(px, 0.72, sz * 1.56);
      details.add(post);
    }

    const rail = makeInkedMesh(
      new THREE.BoxGeometry(7.6, 0.1, 0.12),
      palette.woodDark,
      palette,
    );
    rail.position.set(0, 0.96, sz * 1.56);
    details.add(rail);
  }

  // Timber waterside mooring dock posts + stepping stones
  for (const mx of [-2.2, 2.2]) {
    const bollard = makeInkedMesh(
      new THREE.CylinderGeometry(0.11, 0.12, 0.92, 6),
      palette.woodWarm,
      palette,
    );
    bollard.position.set(mx, 0.46, 1.12);
    structure.add(bollard);
  }

  // Glowing waterside timber post lantern
  const lampPost = makeInkedMesh(
    new THREE.BoxGeometry(0.16, 2.15, 0.16),
    palette.woodDark,
    palette,
  );
  lampPost.position.set(0, 1.45, -1.62);
  structure.add(lampPost);

  const lampBox = makeInkedMesh(
    new THREE.BoxGeometry(0.42, 0.56, 0.42),
    palette.lanternGlow,
    palette,
  );
  lampBox.position.set(0, 2.62, -1.62);
  details.add(lampBox);

  const lampCap = makeInkedMesh(
    new THREE.ConeGeometry(0.48, 0.34, 4),
    palette.roofRidge,
    palette,
  );
  lampCap.rotation.y = Math.PI / 4;
  lampCap.position.set(0, 3.04, -1.62);
  roof.add(lampCap);

  return piece;
}

/**
 * 19. BAMBOO SPIRIT GROVE (1x1 cell = 4m x 4m, H ~6.8m)
 * Stylized emerald-jade Seireitei bamboo thicket rising from a carved stone zen border,
 * accented with a mossy meditation rock and bamboo water basin.
 */
function buildBambooGrove(palette: SoulSocietyMaterialPalette): BuiltKitPiece {
  const piece = createEmptySoulPiece('bambooGrove');
  const { foundation, structure, details, roof } = piece.layers;

  const border = makeInkedMesh(
    new THREE.BoxGeometry(3.55, 0.28, 3.55),
    palette.stone,
    palette,
  );
  border.position.y = 0.14;
  foundation.add(border);

  const mossBed = makeInkedMesh(
    new THREE.BoxGeometry(3.15, 0.3, 3.15),
    palette.karakuraGrass,
    palette,
    { subtleEdges: true },
  );
  mossBed.position.y = 0.16;
  foundation.add(mossBed);

  // AAAA Anime curving segmented bamboo culms, diagonal branchlets, feathery canopies, ferns & zen rock
  addAnimeBambooGrove(structure, roof, palette, details);

  // Carved stone tsukubai zen water basin in front corner with bamboo kakehi water spout
  const basin = makeInkedMesh(
    new THREE.CylinderGeometry(0.42, 0.48, 0.52, 8),
    palette.stoneDark,
    palette,
    { name: 'BambooGrove_Tsukubai_Basin' },
  );
  basin.position.set(-1.02, 0.52, 1.02);
  details.add(basin);

  const basinWater = makeInkedMesh(
    new THREE.CylinderGeometry(0.32, 0.32, 0.56, 8),
    palette.water,
    palette,
    { noEdges: true },
  );
  basinWater.position.set(-1.02, 0.53, 1.02);
  details.add(basinWater);

  // Traditional bamboo kakehi water spout & support post leaning over the stone basin
  const spoutPost = makeInkedMesh(
    new THREE.CylinderGeometry(0.045, 0.052, 0.94, 6),
    palette.karakuraLeaf,
    palette,
    { subtleEdges: true },
  );
  spoutPost.position.set(-1.38, 0.72, 0.76);
  details.add(spoutPost);

  const spoutPipe = makeInkedMesh(
    new THREE.CylinderGeometry(0.032, 0.038, 0.58, 6),
    palette.karakuraLeafBright,
    palette,
    { subtleEdges: true },
  );
  spoutPipe.position.set(-1.22, 0.96, 0.88);
  spoutPipe.rotation.set(0.34, 0.55, -1.24);
  details.add(spoutPipe);

  return piece;
}

/**
 * 20. RUKONGAI MARKET STALLS (1x1 cell = 4m x 4m, H ~3.4m)
 * Lively Edo street-vendor stall with timber canopy frame, striped fabric roof,
 * sake casks, counter crates, and glowing warm festival lanterns.
 */
function buildMarketStall(palette: SoulSocietyMaterialPalette): BuiltKitPiece {
  const piece = createEmptySoulPiece('marketStall');
  const { foundation, structure, details, roof } = piece.layers;

  const pad = makeInkedMesh(new THREE.BoxGeometry(3.5, 0.16, 3.4), palette.stoneDark, palette);
  pad.position.y = 0.08;
  foundation.add(pad);

  // 4 Timber canopy corner posts
  for (const sx of [-1.35, 1.35]) {
    for (const sz of [-1.05, 1.05]) {
      const h = sz < 0 ? 2.85 : 2.45;
      const post = makeInkedMesh(new THREE.BoxGeometry(0.14, h, 0.14), palette.woodDark, palette);
      post.position.set(sx, 0.16 + h * 0.5, sz);
      structure.add(post);
    }
  }

  // Timber sales counter & merchant display goods
  const counter = makeInkedMesh(new THREE.BoxGeometry(2.75, 0.92, 0.85), palette.woodWarm, palette);
  counter.position.set(0, 0.62, 0.58);
  structure.add(counter);

  const clothSkirt = makeInkedMesh(
    new THREE.BoxGeometry(2.82, 0.72, 0.08),
    palette.lacquerAccent,
    palette,
  );
  clothSkirt.position.set(0, 0.56, 1.02);
  details.add(clothSkirt);

  // Stacked wooden crates & sake casks
  for (const [cx, cy, cz, mat] of [
    [-0.78, 1.28, 0.55, palette.karakuraOrange],
    [0.0, 1.24, 0.55, palette.plaster],
    [0.78, 1.3, 0.55, palette.karakuraTeal],
  ] as const) {
    const crate = makeInkedMesh(new THREE.BoxGeometry(0.62, 0.42, 0.52), mat, palette);
    crate.position.set(cx, cy, cz);
    details.add(crate);
  }

  const cask = makeInkedMesh(
    new THREE.CylinderGeometry(0.38, 0.4, 0.82, 10),
    palette.woodWarm,
    palette,
  );
  cask.position.set(-1.12, 0.58, -0.55);
  details.add(cask);

  // Twin glowing festival chochin lanterns hanging from front beam
  for (const lx of [-0.95, 0.95]) {
    const lantern = makeInkedMesh(
      new THREE.CylinderGeometry(0.19, 0.19, 0.48, 10),
      palette.lanternGlow,
      palette,
    );
    lantern.position.set(lx, 2.25, 1.15);
    details.add(lantern);
  }

  // Sloped striped festival fabric roof canopy
  const canopy = makeInkedMesh(
    new THREE.BoxGeometry(3.35, 0.16, 2.85),
    palette.awningStripe,
    palette,
    { name: 'Market_Stall_Canopy' },
  );
  canopy.position.set(0, 2.85, 0);
  canopy.rotation.x = 0.2;
  roof.add(canopy);

  return piece;
}

/**
 * 21. GOTEI 13 SQUAD BARRACKS (3x2 cells = 12m x 8m, H ~10.8m)
 * Full U-shaped Shinigami Division Headquarters & Living Barracks Compound with flanking
 * squad sleeping wings, central two-story Captain's command pavilion, animated wide shoji,
 * covered engawa porches, katana training rack, and tall crimson-and-white division banners.
 */
function buildSquadBarracks(palette: SoulSocietyMaterialPalette): BuiltKitPiece {
  const piece = createEmptySoulPiece('squadBarracks');
  const { foundation, structure, details, roof } = piece.layers;

  // Elevated battered stone ishigaki foundation + central courtyard arrival steps
  const plinth = createIshigakiPlinth(palette, 11.4, 7.2, 0.95, 0.16, 'SquadBarracks_Plinth');
  foundation.add(plinth);

  for (let i = 0; i < 3; i++) {
    const step = makeInkedMesh(
      new THREE.BoxGeometry(3.4, 0.3, 0.52),
      palette.stone,
      palette,
    );
    step.position.set(0, 0.15 + i * 0.28, 3.85 - i * 0.42);
    foundation.add(step);
  }

  // Central wooden engawa deck + open courtyard gravel pad
  const courtPad = makeInkedMesh(
    new THREE.BoxGeometry(10.8, 0.16, 6.6),
    palette.woodWarm,
    palette,
  );
  courtPad.position.set(0, 1.02, 0);
  foundation.add(courtPad);

  // Back 2-story Captain's Headquarters Pavilion
  const mainLower = makeInkedMesh(
    new THREE.BoxGeometry(10.2, 3.2, 3.8),
    palette.plaster,
    palette,
    { name: 'SquadBarracks_Main_Lower' },
  );
  mainLower.position.set(0, 1.1 + 1.6, -1.45);
  structure.add(mainLower);

  const mainRecess = makeInkedMesh(
    new THREE.BoxGeometry(4.4, 2.4, 0.22),
    palette.woodDark,
    palette,
    { noEdges: true },
  );
  mainRecess.position.set(0, 2.35, 0.42);
  structure.add(mainRecess);

  for (const [cx, off] of [
    [-1.08, -1.0],
    [1.08, 1.0],
  ] as const) {
    const shoji = makeInkedMesh(
      new THREE.BoxGeometry(2.1, 2.35, 0.08),
      palette.shoji,
      palette,
    );
    shoji.position.set(cx, 2.35, 0.54);
    details.add(shoji);
    piece.animatedShoji.push({ mesh: shoji, closedX: cx, openOffsetX: off });
  }

  // Timber structural framing posts along main hall front, sides & rear
  for (const px of [-4.95, -2.35, 2.35, 4.95]) {
    const post = makeInkedMesh(new THREE.BoxGeometry(0.24, 3.3, 0.24), palette.woodDark, palette);
    post.position.set(px, 2.75, 0.5);
    structure.add(post);
  }
  for (const px of [-5.06, -1.75, 1.75, 5.06]) {
    const backPost = makeInkedMesh(
      new THREE.BoxGeometry(0.2, 3.24, 0.2),
      palette.woodDark,
      palette,
      { subtleEdges: true },
    );
    backPost.position.set(px, 2.72, -3.36);
    structure.add(backPost);
  }
  for (const bx of [-3.4, 0, 3.4]) {
    const backWin = makeInkedMesh(
      new THREE.BoxGeometry(1.65, 1.35, 0.1),
      palette.shoji,
      palette,
      { subtleEdges: true },
    );
    backWin.position.set(bx, 2.78, -3.38);
    details.add(backWin);
  }

  // Two Flanking U-shaped Shinigami Living Wings jutting forward on left & right
  for (const sx of [-1, 1]) {
    const wing = makeInkedMesh(
      new THREE.BoxGeometry(2.65, 2.9, 2.85),
      palette.plaster,
      palette,
      { name: sx < 0 ? 'Barracks_Wing_West' : 'Barracks_Wing_East' },
    );
    wing.position.set(sx * 3.8, 1.1 + 1.45, 1.65);
    structure.add(wing);

    // Outer corner timber pilasters & outward/front-facing shoji windows on wings
    for (const wx of [-1.26, 1.26]) {
      for (const wz of [0.28, 3.02]) {
        const wPil = makeInkedMesh(
          new THREE.BoxGeometry(0.18, 2.94, 0.18),
          palette.woodDark,
          palette,
          { subtleEdges: true },
        );
        wPil.position.set(sx * 3.8 + wx, 2.55, wz);
        structure.add(wPil);
      }
    }
    const wingFrontWin = makeInkedMesh(
      new THREE.BoxGeometry(1.45, 1.32, 0.1),
      palette.shoji,
      palette,
      { subtleEdges: true },
    );
    wingFrontWin.position.set(sx * 3.8, 2.55, 3.09);
    details.add(wingFrontWin);

    const wingOuterWin = makeInkedMesh(
      new THREE.BoxGeometry(0.1, 1.32, 1.65),
      palette.shoji,
      palette,
      { subtleEdges: true },
    );
    wingOuterWin.position.set(sx * 5.14, 2.55, 1.65);
    details.add(wingOuterWin);

    // Warm lit shoji windows facing inner courtyard
    const wingWin = makeInkedMesh(
      new THREE.BoxGeometry(0.12, 1.45, 1.75),
      palette.lanternGlow,
      palette,
    );
    wingWin.position.set(sx * 2.44, 2.45, 1.65);
    details.add(wingWin);

    // Sloped wing tiled hip roof
    const wingRoof = createRoofAssembly(palette, {
      baseW: 3.3,
      baseD: 3.4,
      ridgeW: 1.5,
      ridgeD: 0.3,
      height: 1.35,
      eaveFlare: 0.22,
      withGableInfill: true,
    });
    wingRoof.position.set(sx * 3.8, 4.0, 1.65);
    roof.add(wingRoof);
  }

  // Second story Captain's Quarters + open crimson lacquer wraparound balcony
  const mainLowerRoof = createRoofAssembly(palette, {
    baseW: 11.4,
    baseD: 5.5,
    ridgeW: 8.2,
    ridgeD: 4.1,
    height: 1.35,
    eaveFlare: 0.28,
    isSkirt: true,
    withGableInfill: false,
  });
  mainLowerRoof.position.set(0, 4.3, -1.45);
  roof.add(mainLowerRoof);

  const upperHall = makeInkedMesh(
    new THREE.BoxGeometry(6.8, 2.45, 3.2),
    palette.plaster,
    palette,
    { name: 'Captain_Quarters_Upper' },
  );
  upperHall.position.set(0, 5.55 + 1.22, -1.45);
  structure.add(upperHall);

  const balconyDeck = makeInkedMesh(
    new THREE.BoxGeometry(7.65, 0.16, 4.0),
    palette.woodDark,
    palette,
    { subtleEdges: true },
  );
  balconyDeck.position.set(0, 5.56, -1.45);
  structure.add(balconyDeck);

  // Open perimeter crimson balustrade rail + posts around Captain's balcony
  const bW = 7.5;
  const bD = 3.85;
  for (const [rx, rz, rw, rd] of [
    [0, -1.45 + bD * 0.5, bW, 0.12],
    [0, -1.45 - bD * 0.5, bW, 0.12],
    [bW * 0.5, -1.45, 0.12, bD],
    [-bW * 0.5, -1.45, 0.12, bD],
  ] as const) {
    const rail = makeInkedMesh(
      new THREE.BoxGeometry(rw, 0.12, rd),
      palette.lacquerAccent,
      palette,
    );
    rail.position.set(rx, 6.08, rz);
    details.add(rail);
  }
  for (const px of [-bW * 0.5, -1.85, 0, 1.85, bW * 0.5]) {
    for (const pz of [-1.45 - bD * 0.5, -1.45 + bD * 0.5]) {
      const post = makeInkedMesh(
        new THREE.BoxGeometry(0.12, 0.48, 0.12),
        palette.lacquerAccent,
        palette,
        { subtleEdges: true },
      );
      post.position.set(px, 5.82, pz);
      details.add(post);
    }
  }

  for (const wx of [-1.85, 0, 1.85]) {
    for (const wz of [0.18, -3.08]) {
      const capWin = makeInkedMesh(
        new THREE.BoxGeometry(1.15, 1.32, 0.1),
        palette.shoji,
        palette,
        { subtleEdges: true },
      );
      capWin.position.set(wx, 6.75, wz);
      details.add(capWin);
    }
  }
  for (const sx of [-1, 1]) {
    const capSideWin = makeInkedMesh(
      new THREE.BoxGeometry(0.1, 1.25, 1.65),
      palette.shoji,
      palette,
      { subtleEdges: true },
    );
    capSideWin.position.set(sx * 3.42, 6.75, -1.45);
    details.add(capSideWin);
  }

  // Grand top kawara roof with gold shachihoko ridge finials
  const topRoof = createRoofAssembly(palette, {
    baseW: 8.6,
    baseD: 4.8,
    ridgeW: 6.4,
    ridgeD: 0.4,
    height: 2.35,
    eaveFlare: 0.36,
    withGableInfill: true,
    withGoldFinials: true,
    name: 'SquadBarracks_Top_Roof',
  });
  topRoof.position.set(0, 8.0, -1.45);
  roof.add(topRoof);

  // Iconic Gotei 13 Division Banner Flagpoles flanking the courtyard entrance
  for (const sx of [-1, 1]) {
    const pole = makeInkedMesh(
      new THREE.CylinderGeometry(0.06, 0.08, 4.9, 6),
      palette.woodDark,
      palette,
    );
    pole.position.set(sx * 1.95, 1.1 + 2.45, 3.15);
    structure.add(pole);

    const crossArm = makeInkedMesh(
      new THREE.BoxGeometry(0.86, 0.08, 0.08),
      palette.woodDark,
      palette,
    );
    crossArm.position.set(sx * 1.95, 5.72, 3.15);
    details.add(crossArm);

    const banner = makeInkedMesh(
      new THREE.BoxGeometry(0.76, 2.35, 0.07),
      palette.banner,
      palette,
      { name: 'Gotei13_Division_Banner' },
    );
    banner.position.set(sx * 1.95, 4.48, 3.18);
    details.add(banner);

    const bannerTrim = makeInkedMesh(
      new THREE.BoxGeometry(0.82, 0.24, 0.09),
      palette.lacquerAccent,
      palette,
    );
    bannerTrim.position.set(sx * 1.95, 5.56, 3.18);
    details.add(bannerTrim);
  }

  // Wooden shinigami wooden-sword / bokken rack on inner porch
  const rackBase = makeInkedMesh(new THREE.BoxGeometry(1.5, 0.95, 0.32), palette.woodDark, palette);
  rackBase.position.set(-2.95, 1.56, 0.72);
  details.add(rackBase);

  return piece;
}

/**
 * 22. ZARAKI DISTRICT SLUM SHACK (2x2 cells = 8m x 8m, H ~5.4m)
 * Kenpachi Zaraki's lawless North Rukongai District 80 run-down shack:
 * uneven dirt lot on rough timber pilings, patched weathered plank walls, sagging mismatched
 * wood-shingle lean-to roof, broken yard fence, and a notched katana jammed in a sparring stump.
 */
function buildZarakiSlumShack(palette: SoulSocietyMaterialPalette): BuiltKitPiece {
  const piece = createEmptySoulPiece('zarakiSlumShack');
  const { foundation, structure, details, roof } = piece.layers;

  // Uneven compacted ochre-dirt & worn rubble lot base
  const dirtPad = makeInkedMesh(
    new THREE.BoxGeometry(7.92, 0.22, 7.92),
    palette.rukongaiDirt,
    palette,
    { name: 'Zaraki_Dirt_Lot', subtleEdges: true },
  );
  dirtPad.position.y = 0.11;
  foundation.add(dirtPad);

  // Rough dark earth mounds & scattered stepping rocks around yard
  for (const [rx, rz, rw, rd] of [
    [-2.4, 2.3, 1.9, 1.4],
    [2.1, 2.6, 2.2, 1.2],
    [2.6, -1.2, 1.6, 2.4],
  ] as const) {
    const mound = makeInkedMesh(
      new THREE.BoxGeometry(rw, 0.1, rd),
      palette.stoneDark,
      palette,
      { subtleEdges: true },
    );
    mound.position.set(rx, 0.23, rz);
    foundation.add(mound);
  }

  // Timber foundation pilings raising the crooked wooden shack slightly off the dirt
  const floorDeck = makeInkedMesh(
    new THREE.BoxGeometry(5.2, 0.28, 4.4),
    palette.woodDark,
    palette,
    { name: 'Slum_Timber_Deck' },
  );
  floorDeck.position.set(-0.65, 0.56, -0.55);
  foundation.add(floorDeck);

  for (const px of [-3.0, -0.65, 1.7]) {
    for (const pz of [-2.5, 1.4]) {
      const piling = makeInkedMesh(
        new THREE.BoxGeometry(0.24, 0.42, 0.24),
        palette.stone,
        palette,
      );
      piling.position.set(px, 0.32, pz);
      foundation.add(piling);
    }
  }

  // Main weathered plank & cracked plaster shack body
  const mainShack = makeInkedMesh(
    new THREE.BoxGeometry(4.8, 2.85, 3.9),
    palette.woodWarm,
    palette,
    { name: 'Zaraki_Shack_Walls' },
  );
  mainShack.position.set(-0.65, 0.7 + 1.425, -0.65);
  structure.add(mainShack);

  // Patched peeling plaster sections & crooked nailed repair boards on walls
  const plasterPatch1 = makeInkedMesh(
    new THREE.BoxGeometry(1.65, 1.45, 0.08),
    palette.plaster,
    palette,
  );
  plasterPatch1.position.set(-1.95, 2.15, 1.33);
  details.add(plasterPatch1);

  const plasterPatch2 = makeInkedMesh(
    new THREE.BoxGeometry(0.08, 1.65, 2.1),
    palette.plaster,
    palette,
  );
  plasterPatch2.position.set(1.78, 2.05, -0.8);
  details.add(plasterPatch2);

  // Crooked nailed wood planks over boarded-up side window
  for (let i = 0; i < 3; i++) {
    const board = makeInkedMesh(
      new THREE.BoxGeometry(1.35, 0.18, 0.09),
      palette.woodDark,
      palette,
    );
    board.position.set(-2.05, 1.85 + i * 0.34, 1.38);
    board.rotation.z = (i - 1) * 0.12;
    details.add(board);
  }

  // Dark shack interior & animated sliding battered wooden door
  const doorVoid = makeInkedMesh(
    new THREE.BoxGeometry(1.45, 2.15, 0.14),
    palette.roofRidge,
    palette,
    { noEdges: true },
  );
  doorVoid.position.set(0.45, 1.78, 1.28);
  structure.add(doorVoid);

  const slumDoor = makeInkedMesh(
    new THREE.BoxGeometry(1.32, 2.08, 0.1),
    palette.woodDark,
    palette,
    { name: 'Zaraki_Sliding_Door' },
  );
  slumDoor.position.set(0.45, 1.78, 1.38);
  details.add(slumDoor);
  piece.animatedShoji.push({ mesh: slumDoor, closedX: 0.45, openOffsetX: -1.15 });

  // Side ramshackle lean-to awning supported by leaning rough poles
  for (const lz of [-1.8, 0.8]) {
    const post = makeInkedMesh(
      new THREE.CylinderGeometry(0.07, 0.09, 2.55, 6),
      palette.woodDark,
      palette,
    );
    post.position.set(3.05, 1.48, lz);
    post.rotation.z = 0.05;
    structure.add(post);
  }
  const leanToRoof = makeInkedMesh(
    new THREE.BoxGeometry(1.75, 0.12, 3.2),
    palette.woodDark,
    palette,
  );
  leanToRoof.position.set(2.48, 2.72, -0.5);
  leanToRoof.rotation.z = -0.24;
  roof.add(leanToRoof);

  // Sagging patched dual-slope wooden shingle gable roof (weathered & crooked!)
  const gableShape = new THREE.Shape();
  gableShape.moveTo(-2.05, 0);
  gableShape.lineTo(2.05, 0);
  gableShape.lineTo(0, 1.35);
  gableShape.closePath();
  const gableGeo = new THREE.ExtrudeGeometry(gableShape, { depth: 4.8, bevelEnabled: false });
  gableGeo.translate(0, 0, -2.4);
  gableGeo.rotateY(Math.PI / 2);
  const gableCore = makeInkedMesh(gableGeo, palette.woodDark, palette);
  gableCore.position.set(-0.65, 3.55, -0.65);
  roof.add(gableCore);

  const slopeAngle = Math.atan2(1.35, 2.05);
  for (const sz of [-1, 1]) {
    const slope = makeInkedMesh(
      new THREE.BoxGeometry(5.55, 0.22, 2.82),
      palette.rukongaiThatch,
      palette,
      { name: 'Zaraki_Patched_Roof' },
    );
    slope.position.set(-0.65, 4.24, -0.65 + sz * 1.15);
    slope.rotation.x = sz * slopeAngle;
    roof.add(slope);
  }

  // Patched wooden repair plank & wind-anchor river stones (ishioki) holding down the front thatch roof
  const roofPatch = makeInkedMesh(
    new THREE.BoxGeometry(1.85, 0.09, 1.25),
    palette.woodWarm,
    palette,
  );
  roofPatch.position.set(-1.55, 4.34, 0.52);
  roofPatch.rotation.x = slopeAngle;
  roofPatch.rotation.z = 0.06;
  roof.add(roofPatch);

  for (const [rx, ry, rz] of [
    [-2.05, 4.5, 0.25],
    [-1.12, 4.34, 0.65],
    [0.85, 4.44, 0.32],
    [-0.18, 4.26, 0.78],
  ] as const) {
    const weightStone = makeInkedMesh(
      new THREE.DodecahedronGeometry(0.18, 0),
      palette.stoneDark,
      palette,
      { subtleEdges: true },
    );
    weightStone.scale.set(1.25, 0.55, 1.1);
    weightStone.position.set(rx, ry, rz);
    roof.add(weightStone);
  }

  // Heavy uneven timber ridge beam with exposed overhanging ends
  const ridge = makeInkedMesh(new THREE.BoxGeometry(5.9, 0.22, 0.22), palette.woodDark, palette);
  ridge.position.set(-0.65, 4.96, -0.65);
  roof.add(ridge);

  // Kenpachi Zaraki Nod: Notched iron katana jammed straight into a rough sparring tree stump!
  const stump = makeInkedMesh(
    new THREE.CylinderGeometry(0.32, 0.38, 0.72, 7),
    palette.bark,
    palette,
    { name: 'Zaraki_Sparring_Stump' },
  );
  stump.position.set(2.45, 0.56, 2.15);
  details.add(stump);

  const blade = makeInkedMesh(
    new THREE.BoxGeometry(0.06, 0.95, 0.12),
    palette.metalIron,
    palette,
    { name: 'Zaraki_Notched_Katana' },
  );
  blade.position.set(2.45, 1.28, 2.15);
  blade.rotation.z = -0.18;
  details.add(blade);

  const hilt = makeInkedMesh(new THREE.BoxGeometry(0.28, 0.08, 0.14), palette.metalGold, palette);
  hilt.position.set(2.54, 1.72, 2.15);
  hilt.rotation.z = -0.18;
  details.add(hilt);

  const grip = makeInkedMesh(new THREE.BoxGeometry(0.07, 0.34, 0.08), palette.plaster, palette);
  grip.position.set(2.58, 1.92, 2.15);
  grip.rotation.z = -0.18;
  details.add(grip);

  // Straw-wrapped timber sparring dummy post beside the stump
  const dummyPost = makeInkedMesh(
    new THREE.CylinderGeometry(0.11, 0.13, 1.68, 7),
    palette.woodDark,
    palette,
  );
  dummyPost.position.set(1.52, 1.04, 2.55);
  details.add(dummyPost);
  const dummyWrap = makeInkedMesh(
    new THREE.CylinderGeometry(0.16, 0.16, 0.58, 8),
    palette.rukongaiThatch,
    palette,
    { subtleEdges: true },
  );
  dummyWrap.position.set(1.52, 1.22, 2.55);
  details.add(dummyWrap);

  // Broken crooked bamboo/timber yard fence along left & front edge + stacked crates
  for (let i = 0; i < 6; i++) {
    const slatH = 0.95 + (i % 3) * 0.24;
    const slat = makeInkedMesh(
      new THREE.BoxGeometry(0.14, slatH, 0.08),
      palette.woodDark,
      palette,
    );
    slat.position.set(-3.3 + i * 0.44, 0.22 + slatH * 0.5, 3.25);
    slat.rotation.z = (i % 2 === 0 ? 1 : -1) * 0.09;
    details.add(slat);
  }
  const fenceRail = makeInkedMesh(new THREE.BoxGeometry(2.55, 0.1, 0.08), palette.woodWarm, palette);
  fenceRail.position.set(-2.2, 0.86, 3.25);
  fenceRail.rotation.z = 0.04;
  details.add(fenceRail);

  // Stacked firewood crates under lean-to & capped crooked lantern pole
  for (const [cx, cy, cz, s] of [
    [2.5, 0.56, -0.9, 0.72],
    [2.55, 1.22, -0.85, 0.58],
    [2.35, 0.52, -0.05, 0.62],
  ] as const) {
    const crate = makeInkedMesh(new THREE.BoxGeometry(s, s, s), palette.woodWarm, palette);
    crate.position.set(cx, cy, cz);
    crate.rotation.y = cx * 0.4;
    details.add(crate);
  }

  const lampPost = makeInkedMesh(new THREE.BoxGeometry(0.14, 2.65, 0.14), palette.woodDark, palette);
  lampPost.position.set(-2.95, 1.52, 2.25);
  lampPost.rotation.z = -0.06;
  details.add(lampPost);

  const lampGlow = makeInkedMesh(new THREE.BoxGeometry(0.32, 0.42, 0.32), palette.lanternGlow, palette);
  lampGlow.position.set(-3.04, 2.72, 2.25);
  details.add(lampGlow);

  const lampCap = makeInkedMesh(new THREE.ConeGeometry(0.34, 0.24, 4), palette.woodDark, palette);
  lampCap.rotation.y = Math.PI / 4;
  lampCap.position.set(-3.06, 3.04, 2.25);
  details.add(lampCap);

  // Wild Rukongai outer-district weeds & woodland ferns creeping along the battered timber base
  addWoodlandFernCluster(details, palette, { x: -3.25, y: 0.22, z: -2.4, scale: 0.85, fronds: 6, seed: 801 });
  addWoodlandFernCluster(details, palette, { x: 3.15, y: 0.22, z: 1.55, scale: 0.78, fronds: 5, seed: 802 });

  return piece;
}

/**
 * 23. RUKONGAI SLUM WELL & DIRT ALLEY (2x2 cells = 8m x 8m, H ~4.5m)
 * Weathered outer Rukongai district gathering spot: stone water well with crooked timber
 * pulley roof & bucket, wooden noticeboard with tattered scrolls, wash barrels, and dirt square.
 */
function buildRukongaiWellSquare(palette: SoulSocietyMaterialPalette): BuiltKitPiece {
  const piece = createEmptySoulPiece('rukongaiWellSquare');
  const { foundation, structure, details, roof } = piece.layers;

  // Compacted earthen dirt & rough flagstone alley base
  const ground = makeInkedMesh(
    new THREE.BoxGeometry(7.92, 0.22, 7.92),
    palette.rukongaiDirt,
    palette,
    { name: 'Rukongai_Dirt_Square', subtleEdges: true },
  );
  ground.position.y = 0.11;
  foundation.add(ground);

  // Irregular worn stone paving slabs around the well
  for (const [sx, sz, sw, sd] of [
    [0, 0, 3.6, 3.6],
    [-2.4, 2.0, 1.8, 1.4],
    [2.4, 1.8, 1.6, 1.8],
    [0.2, 2.8, 2.2, 1.2],
  ] as const) {
    const slab = makeInkedMesh(
      new THREE.BoxGeometry(sw, 0.08, sd),
      palette.stone,
      palette,
      { subtleEdges: true },
    );
    slab.position.set(sx, 0.25, sz);
    foundation.add(slab);
  }

  // Central stone village water well with hollow stone coping ring & visible water shaft
  const wellWall = makeInkedMesh(
    new THREE.CylinderGeometry(1.18, 1.28, 0.96, 10),
    palette.stone,
    palette,
    { name: 'Rukongai_Stone_Well', edgeAngle: 24 },
  );
  wellWall.position.set(0, 0.28 + 0.48, -0.15);
  structure.add(wellWall);

  // Hollow 10-segment beveled coping stone rim framing the open well shaft
  for (let i = 0; i < 10; i++) {
    const theta = (i / 10) * Math.PI * 2;
    const coping = makeInkedMesh(
      new THREE.BoxGeometry(0.76, 0.24, 0.34),
      palette.stoneDark,
      palette,
      { subtleEdges: true },
    );
    coping.position.set(Math.sin(theta) * 1.08, 1.34, -0.15 + Math.cos(theta) * 1.08);
    coping.rotation.y = theta;
    structure.add(coping);
  }

  // Deep recessed water surface inside the open well rim
  const wellWater = makeInkedMesh(
    new THREE.CylinderGeometry(0.92, 0.92, 0.08, 10),
    palette.water,
    palette,
    { name: 'Rukongai_Well_Water', noEdges: true },
  );
  wellWater.position.set(0, 1.28, -0.15);
  details.add(wellWater);

  // Weathered timber A-frame pulley posts, axle, hanging rope & wooden bucket
  for (const sx of [-1, 1]) {
    const post = makeInkedMesh(
      new THREE.BoxGeometry(0.18, 2.45, 0.18),
      palette.woodDark,
      palette,
    );
    post.position.set(sx * 1.15, 2.35, -0.15);
    structure.add(post);
  }

  const pulleyBar = makeInkedMesh(
    new THREE.CylinderGeometry(0.08, 0.08, 2.55, 6),
    palette.woodWarm,
    palette,
  );
  pulleyBar.rotation.z = Math.PI / 2;
  pulleyBar.position.set(0, 2.75, -0.15);
  details.add(pulleyBar);

  // Spoked wooden well pulley wheel (kuruma) + bamboo water ladle resting on the stone coping
  const pulleyWheel = makeInkedMesh(
    new THREE.TorusGeometry(0.24, 0.05, 6, 12),
    palette.woodDark,
    palette,
    { name: 'Well_Pulley_Wheel', subtleEdges: true },
  );
  pulleyWheel.rotation.y = Math.PI / 2;
  pulleyWheel.position.set(0, 2.75, -0.15);
  details.add(pulleyWheel);

  const ladleHandle = makeInkedMesh(
    new THREE.CylinderGeometry(0.025, 0.025, 0.85, 5),
    palette.woodWarm,
    palette,
    { noEdges: true },
  );
  ladleHandle.rotation.z = Math.PI / 2;
  ladleHandle.rotation.y = 0.42;
  ladleHandle.position.set(0.68, 1.49, 0.65);
  details.add(ladleHandle);
  const ladleCup = makeInkedMesh(
    new THREE.CylinderGeometry(0.1, 0.09, 0.14, 7),
    palette.woodWarm,
    palette,
    { subtleEdges: true },
  );
  ladleCup.position.set(0.98, 1.53, 0.5);
  details.add(ladleCup);

  const rope = makeInkedMesh(
    new THREE.CylinderGeometry(0.032, 0.032, 0.85, 5),
    palette.plaster,
    palette,
    { noEdges: true },
  );
  rope.position.set(0, 2.3, -0.15);
  details.add(rope);

  const bucket = makeInkedMesh(
    new THREE.CylinderGeometry(0.24, 0.19, 0.36, 8),
    palette.woodWarm,
    palette,
  );
  bucket.position.set(0, 1.75, -0.15);
  details.add(bucket);
  const bucketBand = makeInkedMesh(
    new THREE.TorusGeometry(0.22, 0.015, 5, 10),
    palette.metalIron,
    palette,
    { noEdges: true },
  );
  bucketBand.rotation.x = Math.PI / 2;
  bucketBand.position.set(0, 1.82, -0.15);
  details.add(bucketBand);

  // Top tie beam & solid triangular timber gable closing the canopy ends cleanly
  const wellTieBeam = makeInkedMesh(
    new THREE.BoxGeometry(2.58, 0.16, 0.22),
    palette.woodDark,
    palette,
    { subtleEdges: true },
  );
  wellTieBeam.position.set(0, 3.44, -0.15);
  structure.add(wellTieBeam);

  const wellGableShape = new THREE.Shape();
  wellGableShape.moveTo(-1.12, 0);
  wellGableShape.lineTo(1.12, 0);
  wellGableShape.lineTo(0, 0.56);
  wellGableShape.closePath();
  const wellGableGeo = new THREE.ExtrudeGeometry(wellGableShape, {
    depth: 2.48,
    bevelEnabled: false,
  });
  wellGableGeo.translate(0, 0, -1.24);
  wellGableGeo.rotateY(Math.PI / 2);
  const wellGable = makeInkedMesh(wellGableGeo, palette.woodDark, palette, {
    name: 'Well_Canopy_Gable',
    subtleEdges: true,
  });
  wellGable.position.set(0, 3.44, -0.15);
  roof.add(wellGable);

  // Rustic weathered straw-thatch well roof canopy sheltering the stone well
  for (const sz of [-1, 1]) {
    const eave = makeInkedMesh(
      new THREE.BoxGeometry(2.96, 0.2, 1.52),
      palette.rukongaiThatch,
      palette,
      { name: 'Well_Canopy_Roof' },
    );
    eave.position.set(0, 3.68, -0.15 + sz * 0.56);
    eave.rotation.x = sz * 0.45;
    roof.add(eave);
  }
  const wellRidge = makeInkedMesh(new THREE.BoxGeometry(3.12, 0.2, 0.2), palette.woodDark, palette);
  wellRidge.position.set(0, 4.04, -0.15);
  roof.add(wellRidge);

  // Damp woodland ferns thriving around the mossy stone well & water buckets
  addWoodlandFernCluster(details, palette, { x: 1.55, y: 0.24, z: -1.15, scale: 0.72, fronds: 6, seed: 811 });
  addWoodlandFernCluster(details, palette, { x: -1.45, y: 0.24, z: 0.95, scale: 0.65, fronds: 5, seed: 812 });

  // Weathered Rukongai District Noticeboard with tattered parchment scrolls
  for (const nx of [-3.15, -1.55]) {
    const leg = makeInkedMesh(new THREE.BoxGeometry(0.14, 2.35, 0.14), palette.woodDark, palette);
    leg.position.set(nx, 1.38, -2.55);
    structure.add(leg);
  }
  const boardBack = makeInkedMesh(
    new THREE.BoxGeometry(1.75, 1.15, 0.1),
    palette.woodWarm,
    palette,
    { name: 'Rukongai_Noticeboard' },
  );
  boardBack.position.set(-2.35, 1.82, -2.55);
  details.add(boardBack);

  for (const [px, py, rotZ] of [
    [-2.75, 1.9, 0.06],
    [-2.28, 1.78, -0.05],
    [-1.88, 1.92, 0.08],
  ] as const) {
    const scroll = makeInkedMesh(new THREE.BoxGeometry(0.36, 0.52, 0.04), palette.plaster, palette);
    scroll.position.set(px, py, -2.47);
    scroll.rotation.z = rotZ;
    details.add(scroll);
  }

  const boardCap = makeInkedMesh(new THREE.BoxGeometry(2.05, 0.14, 0.56), palette.woodDark, palette);
  boardCap.position.set(-2.35, 2.52, -2.55);
  boardCap.rotation.x = 0.25;
  roof.add(boardCap);

  // Wooden water barrels with forged iron bands, resting buckets & rough timber bench
  for (const [bx, bz, bh, br] of [
    [2.45, -2.15, 0.85, 0.38],
    [1.75, -2.35, 0.65, 0.32],
    [-1.85, 1.45, 0.44, 0.25],
  ] as const) {
    const tub = makeInkedMesh(
      new THREE.CylinderGeometry(br, br * 0.88, bh, 8),
      palette.woodWarm,
      palette,
    );
    tub.position.set(bx, 0.24 + bh * 0.5, bz);
    details.add(tub);

    for (const hFrac of [0.28, 0.72]) {
      const band = makeInkedMesh(
        new THREE.TorusGeometry(br * (0.9 + hFrac * 0.08), 0.018, 5, 10),
        palette.metalIron,
        palette,
        { noEdges: true },
      );
      band.rotation.x = Math.PI / 2;
      band.position.set(bx, 0.24 + bh * hFrac, bz);
      details.add(band);
    }
  }

  const benchTop = makeInkedMesh(new THREE.BoxGeometry(1.9, 0.12, 0.52), palette.woodDark, palette);
  benchTop.position.set(2.35, 0.68, 2.15);
  details.add(benchTop);
  for (const lx of [1.65, 3.05]) {
    const leg = makeInkedMesh(new THREE.BoxGeometry(0.16, 0.44, 0.42), palette.woodDark, palette);
    leg.position.set(lx, 0.44, 2.15);
    details.add(leg);
  }

  return piece;
}

/**
 * 24. SENKAIMON WORLD GATE (2x1 cells = 8m x 4m, H ~6.6m)
 * Iconic Bleach dimensional travel gate linking Soul Society and Karakura Town:
 * stepped stone dais, black-lacquer & vermilion gate pillars, flared kawara roof with gold finials,
 * and twin animated shoji-timber portal doors sliding open to reveal a glowing spiritual rift!
 */
function buildSenkaimonGate(palette: SoulSocietyMaterialPalette): BuiltKitPiece {
  const piece = createEmptySoulPiece('senkaimonGate');
  const { foundation, structure, details, roof } = piece.layers;

  // Stepped carved stone threshold plinth
  const base = makeInkedMesh(
    new THREE.BoxGeometry(7.85, 0.36, 3.85),
    palette.stoneDark,
    palette,
    { name: 'Senkaimon_Base_Plinth' },
  );
  base.position.y = 0.18;
  foundation.add(base);

  const upperStep = makeInkedMesh(
    new THREE.BoxGeometry(6.8, 0.24, 2.95),
    palette.stone,
    palette,
  );
  upperStep.position.y = 0.48;
  foundation.add(upperStep);

  // Monumental black-lacquer & vermilion timber portal pillars flanking the rift
  for (const sx of [-1, 1]) {
    const pillar = makeInkedMesh(
      new THREE.BoxGeometry(0.56, 4.35, 0.56),
      palette.woodDark,
      palette,
      { name: 'Senkaimon_Pillar' },
    );
    pillar.position.set(sx * 2.15, 0.6 + 2.175, 0);
    structure.add(pillar);

    const vermilionCollar = makeInkedMesh(
      new THREE.BoxGeometry(0.66, 0.42, 0.66),
      palette.lacquerAccent,
      palette,
    );
    vermilionCollar.position.set(sx * 2.15, 4.55, 0);
    details.add(vermilionCollar);

    const sideFrame = makeInkedMesh(
      new THREE.BoxGeometry(0.92, 3.85, 0.36),
      palette.plaster,
      palette,
    );
    sideFrame.position.set(sx * 2.88, 0.6 + 1.925, 0);
    structure.add(sideFrame);

    // Flanking stone spirit lanterns guarding the dimensional gate
    const lanternBase = makeInkedMesh(
      new THREE.BoxGeometry(0.54, 1.35, 0.54),
      palette.stone,
      palette,
    );
    lanternBase.position.set(sx * 3.35, 0.36 + 0.675, 1.25);
    details.add(lanternBase);

    const lanternFire = makeInkedMesh(
      new THREE.BoxGeometry(0.36, 0.44, 0.36),
      palette.lanternGlow,
      palette,
    );
    lanternFire.position.set(sx * 3.35, 1.92, 1.25);
    details.add(lanternFire);

    const lanternCap = makeInkedMesh(
      new THREE.ConeGeometry(0.46, 0.34, 4),
      palette.stoneDark,
      palette,
    );
    lanternCap.rotation.y = Math.PI / 4;
    lanternCap.position.set(sx * 3.35, 2.3, 1.25);
    details.add(lanternCap);
  }

  // Heavy top transom lintel & gold emblem tablet
  const lintel = makeInkedMesh(
    new THREE.BoxGeometry(6.8, 0.55, 0.72),
    palette.woodDark,
    palette,
  );
  lintel.position.set(0, 4.78, 0);
  structure.add(lintel);

  const plaque = makeInkedMesh(
    new THREE.BoxGeometry(1.45, 0.68, 0.14),
    palette.lacquerAccent,
    palette,
  );
  plaque.position.set(0, 4.82, 0.4);
  details.add(plaque);

  const plaqueTrim = makeInkedMesh(
    new THREE.BoxGeometry(0.95, 0.32, 0.16),
    palette.metalGold,
    palette,
  );
  plaqueTrim.position.set(0, 4.82, 0.42);
  details.add(plaqueTrim);

  // Luminous Dimensional Senkaimon Energy Veil (glows bright inside when doors part!)
  const riftOuter = makeInkedMesh(
    new THREE.BoxGeometry(3.65, 3.88, 0.12),
    palette.lanternGlow,
    palette,
    { noEdges: true, name: 'Senkaimon_Energy_Veil' },
  );
  riftOuter.position.set(0, 2.56, 0);
  details.add(riftOuter);

  const riftCore = makeInkedMesh(
    new THREE.BoxGeometry(2.65, 3.35, 0.16),
    palette.huecoReishiCyan,
    palette,
    { noEdges: true },
  );
  riftCore.position.set(0, 2.56, 0);
  details.add(riftCore);

  // Twin Animated Sliding Senkaimon Shoji-Timber Portal Doors (slide wide open to reveal rift!)
  for (const [cx, off] of [
    [-0.92, -1.55],
    [0.92, 1.55],
  ] as const) {
    const doorGroup = new THREE.Group();
    doorGroup.position.set(cx, 2.56, 0.24);

    const panel = makeInkedMesh(
      new THREE.BoxGeometry(1.78, 3.86, 0.14),
      palette.woodDark,
      palette,
      { name: 'Senkaimon_Door_Leaf' },
    );
    doorGroup.add(panel);

    const shojiInlay = makeInkedMesh(
      new THREE.BoxGeometry(1.32, 3.15, 0.16),
      palette.shoji,
      palette,
    );
    doorGroup.add(shojiInlay);

    const goldSeal = makeInkedMesh(
      new THREE.BoxGeometry(0.32, 0.65, 0.2),
      palette.metalGold,
      palette,
    );
    goldSeal.position.set(cx < 0 ? 0.45 : -0.45, 0, 0);
    doorGroup.add(goldSeal);

    details.add(doorGroup);
    piece.animatedShoji.push({ mesh: doorGroup, closedX: cx, openOffsetX: off });
  }

  // Sweeping ceremonial kawara gatehouse roof crowning the Senkaimon
  const gateRoof = createRoofAssembly(palette, {
    baseW: 7.4,
    baseD: 2.8,
    ridgeW: 5.4,
    ridgeD: 0.34,
    height: 1.55,
    eaveFlare: 0.32,
    withGableInfill: true,
    withGoldFinials: true,
    name: 'Senkaimon_Roof',
  });
  gateRoof.position.set(0, 5.02, 0);
  roof.add(gateRoof);

  return piece;
}

/**
 * 25. SQUAD 4 RELIEF STATION (3x2 cells = 12m x 8m, H ~8.8m)
 * Captain Unohana's 4th Division medical & recovery pavilion (open-world healing hub):
 * serene white plaster healing hall, crimson medical crest banner, wrap-around engawa deck,
 * herb drying rack, animated shoji doors, and a tranquil koi-and-lotus healing pond out front.
 */
function buildSquad4Infirmary(palette: SoulSocietyMaterialPalette): BuiltKitPiece {
  const piece = createEmptySoulPiece('squad4Infirmary');
  const { foundation, structure, details, roof } = piece.layers;

  // Wide stone courtyard base + recessed tranquil healing pond along front edge
  const stonePad = makeInkedMesh(
    new THREE.BoxGeometry(11.88, 0.28, 7.88),
    palette.stone,
    palette,
    { name: 'Squad4_Courtyard_Pad' },
  );
  stonePad.position.y = 0.14;
  foundation.add(stonePad);

  const pondCurb = makeInkedMesh(
    new THREE.BoxGeometry(5.6, 0.22, 2.2),
    palette.stoneDark,
    palette,
    { name: 'Squad4_Healing_Pond' },
  );
  pondCurb.position.set(-2.35, 0.32, 2.55);
  foundation.add(pondCurb);

  const pondWater = makeInkedMesh(
    new THREE.BoxGeometry(5.1, 0.24, 1.72),
    palette.water,
    palette,
    { noEdges: true },
  );
  pondWater.position.set(-2.35, 0.34, 2.55);
  details.add(pondWater);

  // Floating lotus pads & stepping stones leading into the clinic
  for (const [lx, lz] of [
    [-3.6, 2.3],
    [-2.4, 2.8],
    [-1.1, 2.45],
  ] as const) {
    const pad = makeInkedMesh(
      new THREE.CylinderGeometry(0.32, 0.32, 0.06, 8),
      palette.karakuraLeafBright,
      palette,
      { subtleEdges: true },
    );
    pad.position.set(lx, 0.48, lz);
    details.add(pad);
  }
  for (let i = 0; i < 3; i++) {
    const stepStone = makeInkedMesh(
      new THREE.BoxGeometry(1.15, 0.14, 0.52),
      palette.stoneDark,
      palette,
    );
    stepStone.position.set(2.2, 0.32, 3.2 - i * 0.72);
    foundation.add(stepStone);
  }

  // Raised wooden engawa recovery veranda
  const engawa = makeInkedMesh(
    new THREE.BoxGeometry(10.4, 0.56, 4.9),
    palette.woodWarm,
    palette,
    { name: 'Squad4_Engawa_Veranda' },
  );
  engawa.position.set(0, 0.28 + 0.28, -1.15);
  foundation.add(engawa);

  // Main healing hall white plaster & cedar timber walls
  const hallBody = makeInkedMesh(
    new THREE.BoxGeometry(9.4, 3.65, 3.85),
    palette.plaster,
    palette,
    { name: 'Squad4_Healing_Hall' },
  );
  hallBody.position.set(0, 0.84 + 1.825, -1.45);
  structure.add(hallBody);

  for (const px of [-4.6, -1.8, 1.8, 4.6]) {
    const post = makeInkedMesh(new THREE.BoxGeometry(0.24, 3.7, 0.24), palette.woodDark, palette);
    post.position.set(px, 2.66, 0.5);
    structure.add(post);

    const backPost = makeInkedMesh(
      new THREE.BoxGeometry(0.22, 3.68, 0.22),
      palette.woodDark,
      palette,
      { subtleEdges: true },
    );
    backPost.position.set(px, 2.66, -3.38);
    structure.add(backPost);
  }
  for (const sx of [-1, 1]) {
    const sideWin = makeInkedMesh(
      new THREE.BoxGeometry(0.1, 1.35, 1.85),
      palette.shoji,
      palette,
      { subtleEdges: true },
    );
    sideWin.position.set(sx * 4.72, 2.62, -1.45);
    details.add(sideWin);
  }
  for (const bx of [-3.2, 0, 3.2]) {
    const backWin = makeInkedMesh(
      new THREE.BoxGeometry(1.55, 1.35, 0.1),
      palette.shoji,
      palette,
      { subtleEdges: true },
    );
    backWin.position.set(bx, 2.62, -3.4);
    details.add(backWin);
  }

  // Warm-lit recovery room interior + animated sliding shoji screens
  const recoveryGlow = makeInkedMesh(
    new THREE.BoxGeometry(3.5, 2.45, 0.14),
    palette.lanternGlow,
    palette,
    { noEdges: true },
  );
  recoveryGlow.position.set(0, 2.1, 0.44);
  details.add(recoveryGlow);

  for (const [cx, off] of [
    [-0.86, -1.35],
    [0.86, 1.35],
  ] as const) {
    const shoji = makeInkedMesh(
      new THREE.BoxGeometry(1.68, 2.45, 0.1),
      palette.shoji,
      palette,
      { name: 'Squad4_Shoji_Door' },
    );
    shoji.position.set(cx, 2.1, 0.55);
    details.add(shoji);
    piece.animatedShoji.push({ mesh: shoji, closedX: cx, openOffsetX: off });
  }

  // Flanking medical wing lattice windows & crimson 4th Division relief cross plaque
  for (const wx of [-3.2, 3.2]) {
    const win = makeInkedMesh(new THREE.BoxGeometry(1.6, 1.35, 0.1), palette.shoji, palette);
    win.position.set(wx, 2.55, 0.52);
    details.add(win);
  }

  const crestBack = makeInkedMesh(new THREE.BoxGeometry(1.35, 1.35, 0.12), palette.plaster, palette);
  crestBack.position.set(0, 4.25, 0.52);
  details.add(crestBack);
  const crossV = makeInkedMesh(new THREE.BoxGeometry(0.26, 0.92, 0.15), palette.lacquerAccent, palette);
  crossV.position.set(0, 4.25, 0.55);
  details.add(crossV);
  const crossH = makeInkedMesh(new THREE.BoxGeometry(0.92, 0.26, 0.15), palette.lacquerAccent, palette);
  crossH.position.set(0, 4.25, 0.55);
  details.add(crossH);

  // Medicinal herb drying rack on right courtyard side
  for (const rx of [3.4, 5.1]) {
    const leg = makeInkedMesh(new THREE.BoxGeometry(0.12, 1.85, 0.12), palette.woodDark, palette);
    leg.position.set(rx, 1.2, 2.35);
    details.add(leg);
  }
  const herbBar = makeInkedMesh(new THREE.BoxGeometry(1.9, 0.1, 0.1), palette.woodDark, palette);
  herbBar.position.set(4.25, 2.02, 2.35);
  details.add(herbBar);
  for (const hx of [3.75, 4.25, 4.75]) {
    const herbBundle = makeInkedMesh(
      new THREE.ConeGeometry(0.2, 0.58, 5),
      palette.karakuraLeaf,
      palette,
    );
    herbBundle.position.set(hx, 1.65, 2.35);
    details.add(herbBundle);
  }

  // Sweeping kawara tiled pavilion roof with gold ridge ornaments
  const mainRoof = createRoofAssembly(palette, {
    baseW: 11.4,
    baseD: 5.8,
    ridgeW: 8.6,
    ridgeD: 0.38,
    height: 2.35,
    eaveFlare: 0.36,
    withGableInfill: true,
    withGoldFinials: true,
    name: 'Squad4_Main_Roof',
  });
  mainRoof.position.set(0, 4.5, -1.35);
  roof.add(mainRoof);

  return piece;
}

/**
 * 26. RUKONGAI SAKE TAVERN (2x2 cells = 8m x 8m, H ~7.4m)
 * Lively Edo-style Soul Society izakaya tavern:
 * two-story dark-cedar timber hall, glowing red chochin paper lanterns under the eaves,
 * stacked straw-wrapped sake casks outside, hanging noren entrance curtain, animated shoji,
 * and outdoor drinking bench & low table.
 */
function buildRukongaiIzakaya(palette: SoulSocietyMaterialPalette): BuiltKitPiece {
  const piece = createEmptySoulPiece('rukongaiIzakaya');
  const { foundation, structure, details, roof } = piece.layers;

  // Cobblestone tavern alley pad
  const pad = makeInkedMesh(
    new THREE.BoxGeometry(7.92, 0.24, 7.92),
    palette.stoneDark,
    palette,
    { name: 'Izakaya_Alley_Pad' },
  );
  pad.position.y = 0.12;
  foundation.add(pad);

  // Ground-floor warm wooden tavern body
  const groundFloor = makeInkedMesh(
    new THREE.BoxGeometry(6.4, 2.95, 5.0),
    palette.woodWarm,
    palette,
    { name: 'Izakaya_Ground_Hall' },
  );
  groundFloor.position.set(0, 0.24 + 1.475, -0.75);
  structure.add(groundFloor);

  // Second-story white plaster & dark timber banquet room
  const upperFloor = makeInkedMesh(
    new THREE.BoxGeometry(6.0, 2.25, 4.5),
    palette.plaster,
    palette,
    { name: 'Izakaya_Upper_Hall' },
  );
  upperFloor.position.set(0, 3.19 + 1.125, -0.85);
  structure.add(upperFloor);

  // Mid-level overhanging front eave sheltering the tavern porch & lanterns
  const porchEave = makeInkedMesh(
    new THREE.BoxGeometry(7.1, 0.22, 1.55),
    palette.roofTile,
    palette,
  );
  porchEave.position.set(0, 3.18, 2.08);
  porchEave.rotation.x = 0.22;
  roof.add(porchEave);

  // Warm-lit tavern doorway + animated sliding shoji door + hanging noren curtains
  const warmDoor = makeInkedMesh(
    new THREE.BoxGeometry(2.15, 2.15, 0.14),
    palette.lanternGlow,
    palette,
    { noEdges: true },
  );
  warmDoor.position.set(-0.55, 1.38, 1.72);
  details.add(warmDoor);

  const doorLeaf = makeInkedMesh(
    new THREE.BoxGeometry(1.95, 2.1, 0.1),
    palette.shoji,
    palette,
    { name: 'Izakaya_Shoji_Door' },
  );
  doorLeaf.position.set(-0.55, 1.38, 1.82);
  details.add(doorLeaf);
  piece.animatedShoji.push({ mesh: doorLeaf, closedX: -0.55, openOffsetX: 1.45 });

  // 3 Split Fabric Noren Curtains fluttering over entrance
  for (const nx of [-1.25, -0.55, 0.15]) {
    const noren = makeInkedMesh(
      new THREE.BoxGeometry(0.58, 0.78, 0.06),
      palette.banner,
      palette,
    );
    noren.position.set(nx, 2.38, 1.98);
    details.add(noren);
  }

  // Row of 4 iconic glowing Red Chochin Paper Lanterns hanging cleanly from the porch eave!
  for (const lx of [-2.45, -1.15, 0.95, 2.45]) {
    const hanger = makeInkedMesh(
      new THREE.CylinderGeometry(0.025, 0.025, 0.34, 6),
      palette.metalIron,
      palette,
      { noEdges: true },
    );
    hanger.position.set(lx, 3.04, 2.48);
    details.add(hanger);

    const lantern = makeInkedMesh(
      new THREE.CylinderGeometry(0.22, 0.22, 0.56, 8),
      palette.lacquerAccent,
      palette,
      { name: 'Izakaya_Red_Lantern' },
    );
    lantern.position.set(lx, 2.68, 2.48);
    details.add(lantern);

    const glowBand = makeInkedMesh(
      new THREE.CylinderGeometry(0.24, 0.24, 0.24, 8),
      palette.lanternGlow,
      palette,
      { noEdges: true },
    );
    glowBand.position.set(lx, 2.68, 2.48);
    details.add(glowBand);
  }

  // Upper floor glowing shoji windows & timber balcony deck, posts, and railing
  for (const wx of [-1.75, 0, 1.75]) {
    const upWin = makeInkedMesh(new THREE.BoxGeometry(1.25, 1.25, 0.1), palette.shoji, palette);
    upWin.position.set(wx, 4.35, 1.42);
    details.add(upWin);
  }
  const balDeck = makeInkedMesh(
    new THREE.BoxGeometry(5.98, 0.14, 0.68),
    palette.woodWarm,
    palette,
    { subtleEdges: true },
  );
  balDeck.position.set(0, 3.26, 1.56);
  structure.add(balDeck);

  const balRail = makeInkedMesh(new THREE.BoxGeometry(5.8, 0.12, 0.12), palette.woodDark, palette);
  balRail.position.set(0, 3.85, 1.75);
  details.add(balRail);

  for (const px of [-2.8, -1.4, 0, 1.4, 2.8]) {
    const balPost = makeInkedMesh(
      new THREE.BoxGeometry(0.1, 0.62, 0.1),
      palette.woodDark,
      palette,
      { subtleEdges: true },
    );
    balPost.position.set(px, 3.58, 1.75);
    details.add(balPost);
  }

  // Pyramid of stacked traditional straw-wrapped Sake Barrels (Komodaru) outside!
  for (const [bx, by, bz] of [
    [2.1, 0.64, 2.35],
    [2.85, 0.64, 2.35],
    [2.48, 1.42, 2.35],
  ] as const) {
    const cask = makeInkedMesh(
      new THREE.CylinderGeometry(0.36, 0.36, 0.78, 8),
      palette.plaster,
      palette,
      { name: 'Izakaya_Sake_Barrel' },
    );
    cask.position.set(bx, by, bz);
    details.add(cask);

    const band = makeInkedMesh(
      new THREE.CylinderGeometry(0.38, 0.38, 0.16, 8),
      palette.lacquerAccent,
      palette,
    );
    band.position.set(bx, by, bz);
    details.add(band);
  }

  // Outdoor wooden drinking bench & table on front-left alley
  const table = makeInkedMesh(new THREE.BoxGeometry(1.45, 0.56, 0.82), palette.woodDark, palette);
  table.position.set(-2.35, 0.52, 2.85);
  details.add(table);

  // Sweeping upper kawara tiled roof crowning the tavern
  const topRoof = createRoofAssembly(palette, {
    baseW: 7.4,
    baseD: 5.8,
    ridgeW: 5.2,
    ridgeD: 0.34,
    height: 1.95,
    eaveFlare: 0.32,
    withGableInfill: true,
    withGoldFinials: false,
    name: 'Izakaya_Top_Roof',
  });
  topRoof.position.set(0, 5.45, -0.85);
  roof.add(topRoof);

  return piece;
}

/**
 * 27. CENTRAL 46 COURTHOUSE (3x2 cells = 12m x 8m, H ~10.4m)
 * Imposing Seireitei judicial fortress compound (Seijotokyorin):
 * massive battered stone walls, twin animated hinged iron-bound bronze vault gates,
 * golden judicial crest relief, flanking ceremonial spirit braziers, and crowned council hall.
 */
function buildCentral46Chamber(palette: SoulSocietyMaterialPalette): BuiltKitPiece {
  const piece = createEmptySoulPiece('central46Chamber');
  const { foundation, structure, details, roof } = piece.layers;

  // Massive stepped stone fortress plinth & approach steps
  const plinth = createIshigakiPlinth(palette, 11.4, 7.2, 1.35, 0.25, 'Central46_Stone_Plinth');
  foundation.add(plinth);

  for (let i = 0; i < 4; i++) {
    const step = makeInkedMesh(
      new THREE.BoxGeometry(4.4 - i * 0.18, 0.34, 0.55),
      palette.stone,
      palette,
    );
    step.position.set(0, 0.17 + i * 0.32, 3.65 - i * 0.36);
    foundation.add(step);
  }

  // Fortress-like battered white-plaster lower hall with recessed vault gate alcove
  const rearVault = makeInkedMesh(
    new THREE.BoxGeometry(10.2, 4.1, 4.2),
    palette.plaster,
    palette,
    { name: 'Central46_Vault_Body' },
  );
  rearVault.position.set(0, 1.35 + 2.05, -0.95);
  structure.add(rearVault);

  // Rear corners & side/rear barred shoji windows on rearVault
  for (const sx of [-1, 1]) {
    const rearCornerPilaster = makeInkedMesh(
      new THREE.BoxGeometry(0.32, 4.14, 0.32),
      palette.stoneDark,
      palette,
    );
    rearCornerPilaster.position.set(sx * 5.04, 1.35 + 2.05, -2.98);
    structure.add(rearCornerPilaster);

    const rearWinFrame = makeInkedMesh(
      new THREE.BoxGeometry(1.24, 1.34, 0.14),
      palette.woodDark,
      palette,
      { subtleEdges: true },
    );
    rearWinFrame.position.set(sx * 2.95, 3.45, -3.05);
    details.add(rearWinFrame);

    const rearWin = makeInkedMesh(
      new THREE.BoxGeometry(0.98, 1.08, 0.18),
      palette.shoji,
      palette,
      { subtleEdges: true },
    );
    rearWin.position.set(sx * 2.95, 3.45, -3.06);
    details.add(rearWin);

    const sideWinFrame = makeInkedMesh(
      new THREE.BoxGeometry(0.14, 1.34, 1.24),
      palette.woodDark,
      palette,
      { subtleEdges: true },
    );
    sideWinFrame.position.set(sx * 5.1, 3.45, -1.15);
    details.add(sideWinFrame);

    const sideWin = makeInkedMesh(
      new THREE.BoxGeometry(0.18, 1.08, 0.98),
      palette.shoji,
      palette,
      { subtleEdges: true },
    );
    sideWin.position.set(sx * 5.11, 3.45, -1.15);
    details.add(sideWin);
  }

  for (const sx of [-1, 1]) {
    const bastion = makeInkedMesh(
      new THREE.BoxGeometry(3.25, 4.35, 2.2),
      palette.plaster,
      palette,
    );
    bastion.position.set(sx * 3.55, 1.35 + 2.175, 1.85);
    structure.add(bastion);

    // Bastion outer & inner corner stone pilasters
    for (const bx of [2.02, 5.1]) {
      const pilaster = makeInkedMesh(
        new THREE.BoxGeometry(0.3, 4.35, 0.3),
        palette.stoneDark,
        palette,
        { subtleEdges: true },
      );
      pilaster.position.set(sx * bx, 1.35 + 2.175, 2.88);
      structure.add(pilaster);
    }

    // Stepped double cornice cap crowning each judicial bastion
    const stoneTrimLower = makeInkedMesh(
      new THREE.BoxGeometry(3.42, 0.34, 2.34),
      palette.stoneDark,
      palette,
    );
    stoneTrimLower.position.set(sx * 3.55, 5.42, 1.85);
    structure.add(stoneTrimLower);

    const stoneTrimUpper = makeInkedMesh(
      new THREE.BoxGeometry(3.64, 0.28, 2.52),
      palette.stoneDark,
      palette,
    );
    stoneTrimUpper.position.set(sx * 3.55, 5.72, 1.85);
    structure.add(stoneTrimUpper);

    // Ceremonial flanking golden flame braziers on pedestals
    const brazierPed = makeInkedMesh(new THREE.BoxGeometry(0.75, 1.35, 0.75), palette.stoneDark, palette);
    brazierPed.position.set(sx * 2.55, 1.35 + 0.675, 3.15);
    details.add(brazierPed);

    const flame = makeInkedMesh(
      new THREE.OctahedronGeometry(0.36, 0),
      palette.lanternGlow,
      palette,
      { subtleEdges: true },
    );
    flame.position.set(sx * 2.55, 2.95, 3.15);
    details.add(flame);
  }

  // Dark inner judicial chamber recess + glowing tribunal seal
  const chamberVoid = makeInkedMesh(
    new THREE.BoxGeometry(3.8, 3.55, 0.16),
    palette.roofRidge,
    palette,
    { noEdges: true },
  );
  chamberVoid.position.set(0, 3.15, 1.22);
  structure.add(chamberVoid);

  const tribunalCrest = makeInkedMesh(
    new THREE.OctahedronGeometry(0.68, 0),
    palette.metalGold,
    palette,
    { name: 'Central46_Gold_Seal' },
  );
  tribunalCrest.scale.set(1, 1, 0.25);
  tribunalCrest.position.set(0, 3.65, 1.35);
  details.add(tribunalCrest);

  // Twin Massive Hinged Iron-Bound Judicial Vault Doors!
  for (const sign of [-1, 1] as const) {
    const pivot = new THREE.Group();
    pivot.position.set(sign * 1.85, 1.35, 2.45);
    details.add(pivot);

    const doorLeaf = makeInkedMesh(
      new THREE.BoxGeometry(1.82, 3.45, 0.22),
      palette.woodDark,
      palette,
      { name: 'Central46_Vault_Gate' },
    );
    doorLeaf.position.set(-sign * 0.91, 1.725, 0);
    pivot.add(doorLeaf);

    const goldPlate = makeInkedMesh(
      new THREE.BoxGeometry(1.1, 0.55, 0.26),
      palette.metalGold,
      palette,
    );
    goldPlate.position.set(-sign * 0.91, 2.15, 0);
    pivot.add(goldPlate);

    piece.animatedGates.push({ pivot, sign, maxAngle: Math.PI * 0.52 });
  }

  // Heavy lintel spanning above the vault gates
  const lintel = makeInkedMesh(new THREE.BoxGeometry(4.4, 0.95, 2.2), palette.stoneDark, palette);
  lintel.position.set(0, 5.25, 1.85);
  structure.add(lintel);

  // Upper Tier Council Chamber + Grand Hipped Kawara Roof
  const councilUpper = makeInkedMesh(
    new THREE.BoxGeometry(7.2, 2.25, 4.4),
    palette.plaster,
    palette,
    { name: 'Central46_Upper_Chamber' },
  );
  councilUpper.position.set(0, 5.5 + 1.125, -0.45);
  structure.add(councilUpper);

  for (const sx of [-1, 1]) {
    for (const sz of [-1, 1]) {
      const upperCol = makeInkedMesh(
        new THREE.BoxGeometry(0.24, 2.26, 0.24),
        palette.woodDark,
        palette,
        { subtleEdges: true },
      );
      upperCol.position.set(sx * 3.55, 6.625, -0.45 + sz * 2.15);
      structure.add(upperCol);
    }
    const sideUpperWin = makeInkedMesh(new THREE.BoxGeometry(0.14, 1.15, 1.15), palette.shoji, palette);
    sideUpperWin.position.set(sx * 3.61, 6.65, -0.45);
    details.add(sideUpperWin);
  }

  for (const wx of [-2.2, 0, 2.2]) {
    for (const wz of [1.78, -2.66]) {
      const slit = makeInkedMesh(new THREE.BoxGeometry(0.95, 1.15, 0.12), palette.shoji, palette);
      slit.position.set(wx, 6.65, wz);
      details.add(slit);
    }
  }

  const councilRoof = createRoofAssembly(palette, {
    baseW: 9.2,
    baseD: 5.8,
    ridgeW: 6.4,
    ridgeD: 0.4,
    height: 2.45,
    eaveFlare: 0.36,
    withGableInfill: true,
    withGoldFinials: true,
    name: 'Central46_Council_Roof',
  });
  councilRoof.position.set(0, 7.75, -0.45);
  roof.add(councilRoof);

  return piece;
}

/**
 * 28. SQUAD 12 RESEARCH BUREAU (SRDI) (3x2 cells = 12m x 8m, H ~9.6m)
 * Mayuri Kurotsuchi's eccentric Seireitei Department of Research & Development combining
 * white plaster & kawara eaves with golden Reishi conduits, glass specimen tubes,
 * animated sliding steel-shoji blast doors, and an octagonal telemetry dome spire.
 */
function buildSquad12Lab(palette: SoulSocietyMaterialPalette): BuiltKitPiece {
  const piece = createEmptySoulPiece('squad12Lab');
  const { foundation, structure, details, roof } = piece.layers;

  const plinth = createIshigakiPlinth(palette, 11.4, 7.4, 0.72, 0.16, 'SRDI_Stone_Plinth');
  foundation.add(plinth);

  const deck = makeInkedMesh(
    new THREE.BoxGeometry(10.8, 0.18, 6.8),
    palette.stoneDark,
    palette,
    { name: 'SRDI_Courtyard_Deck' },
  );
  deck.position.y = 0.81;
  foundation.add(deck);

  // Main white plaster lab hall with gold-trimmed dark timber framing
  const mainHall = makeInkedMesh(
    new THREE.BoxGeometry(9.6, 3.65, 5.4),
    palette.plaster,
    palette,
    { name: 'SRDI_Main_Lab_Hall' },
  );
  mainHall.position.set(0, 0.9 + 1.825, -0.35);
  structure.add(mainHall);

  // 360-degree dark-iron & gold corner/bay pilasters + glowing cyan lab windows on sides & rear
  for (const px of [-4.76, 4.76]) {
    for (const pz of [-3.0, -0.35, 2.3]) {
      const pilaster = makeInkedMesh(
        new THREE.BoxGeometry(0.28, 3.65, 0.28),
        palette.metalIron,
        palette,
        { subtleEdges: true },
      );
      pilaster.position.set(px, 2.725, pz);
      structure.add(pilaster);

      for (const cy of [1.02, 4.44]) {
        const collar = makeInkedMesh(
          new THREE.BoxGeometry(0.36, 0.2, 0.36),
          palette.metalGold,
          palette,
          { subtleEdges: true },
        );
        collar.position.set(px, cy, pz);
        details.add(collar);
      }
    }

    const sideFrame = makeInkedMesh(
      new THREE.BoxGeometry(0.14, 1.62, 1.38),
      palette.metalIron,
      palette,
      { subtleEdges: true },
    );
    sideFrame.position.set(px > 0 ? 4.81 : -4.81, 2.72, -1.65);
    details.add(sideFrame);

    const sidePane = makeInkedMesh(
      new THREE.BoxGeometry(0.18, 1.36, 1.12),
      palette.huecoReishiCyan,
      palette,
      { subtleEdges: true },
    );
    sidePane.position.set(px > 0 ? 4.82 : -4.82, 2.72, -1.65);
    details.add(sidePane);
  }

  for (const rx of [-2.8, 0, 2.8]) {
    const rearFrame = makeInkedMesh(
      new THREE.BoxGeometry(1.38, 1.62, 0.14),
      palette.metalIron,
      palette,
      { subtleEdges: true },
    );
    rearFrame.position.set(rx, 2.72, -3.05);
    details.add(rearFrame);

    const rearPane = makeInkedMesh(
      new THREE.BoxGeometry(1.12, 1.36, 0.18),
      palette.huecoReishiCyan,
      palette,
      { subtleEdges: true },
    );
    rearPane.position.set(rx, 2.72, -3.06);
    details.add(rearPane);
  }

  // Glowing cyan-gold inner lab bay behind animated sliding blast-shoji doors
  const labGlow = makeInkedMesh(
    new THREE.BoxGeometry(3.4, 2.35, 0.2),
    palette.huecoReishiCyan,
    palette,
    { noEdges: true },
  );
  labGlow.position.set(0, 2.1, 2.28);
  structure.add(labGlow);

  for (const [idx, cx, off] of [
    [0, -0.84, -1.15],
    [1, 0.84, 1.15],
  ] as const) {
    const door = makeInkedMesh(
      new THREE.BoxGeometry(1.62, 2.38, 0.12),
      palette.shoji,
      palette,
      { name: `SRDI_Lab_Door_${idx + 1}` },
    );
    door.position.set(cx, 2.1, 2.42);
    details.add(door);

    const goldBand = makeInkedMesh(
      new THREE.BoxGeometry(1.56, 0.18, 0.16),
      palette.metalGold,
      palette,
      { subtleEdges: true },
    );
    goldBand.position.set(0, 0.25, 0);
    door.add(goldBand);

    piece.animatedShoji.push({ mesh: door, closedX: cx, openOffsetX: off });
  }

  // Golden timber lintel & Squad 12 crest plaque over doors
  const doorHeader = makeInkedMesh(
    new THREE.BoxGeometry(4.2, 0.34, 0.36),
    palette.metalGold,
    palette,
  );
  doorHeader.position.set(0, 3.46, 2.44);
  details.add(doorHeader);

  // Flanking glowing glass specimen containment tubes in front alcoves
  for (const sx of [-3.55, 3.55]) {
    const baseRing = makeInkedMesh(
      new THREE.CylinderGeometry(0.68, 0.76, 0.34, 10),
      palette.metalGold,
      palette,
    );
    baseRing.position.set(sx, 1.07, 2.55);
    details.add(baseRing);

    const glassTube = makeInkedMesh(
      new THREE.CylinderGeometry(0.56, 0.56, 2.35, 12),
      palette.huecoReishiCyan,
      palette,
      { name: 'SRDI_Specimen_Tube', subtleEdges: true },
    );
    glassTube.position.set(sx, 2.42, 2.55);
    details.add(glassTube);

    const capRing = makeInkedMesh(
      new THREE.CylinderGeometry(0.72, 0.66, 0.32, 10),
      palette.metalGold,
      palette,
    );
    capRing.position.set(sx, 3.74, 2.55);
    details.add(capRing);

    // Conduit pipe connecting specimen tube into main hall
    const pipe = makeInkedMesh(
      new THREE.CylinderGeometry(0.12, 0.12, 1.1, 8),
      palette.metalIron,
      palette,
    );
    pipe.rotation.x = Math.PI / 2;
    pipe.position.set(sx, 3.74, 2.0);
    details.add(pipe);
  }

  // Lower sweeping kawara skirt roof (isSkirt: true so cupola sits cleanly on flat top)
  const skirtRoof = createRoofAssembly(palette, {
    baseW: 10.8,
    baseD: 6.6,
    ridgeW: 6.4,
    ridgeD: 5.4,
    height: 1.4,
    eaveFlare: 0.35,
    isSkirt: true,
    withGableInfill: false,
    withGoldFinials: false,
    name: 'SRDI_Lower_Skirt_Roof',
  });
  skirtRoof.position.set(0, 4.55, -0.35);
  roof.add(skirtRoof);

  // Upper octagonal gilded SRDI science observatory cupola
  const cupola = makeInkedMesh(
    new THREE.CylinderGeometry(2.55, 2.75, 2.1, 8),
    palette.plaster,
    palette,
    { name: 'SRDI_Upper_Cupola' },
  );
  cupola.position.set(0, 6.25, -0.35);
  structure.add(cupola);

  const cupolaBand = makeInkedMesh(
    new THREE.CylinderGeometry(2.78, 2.78, 0.28, 8),
    palette.metalGold,
    palette,
    { subtleEdges: true },
  );
  cupolaBand.position.set(0, 7.18, -0.35);
  details.add(cupolaBand);

  // Glowing cyan observatory slit panels on 4 cardinal faces
  for (let i = 0; i < 4; i++) {
    const ang = (i * Math.PI) / 2;
    const slit = makeInkedMesh(
      new THREE.BoxGeometry(0.92, 1.05, 0.14),
      palette.huecoReishiCyan,
      palette,
      { subtleEdges: true },
    );
    slit.position.set(Math.sin(ang) * 2.58, 6.25, -0.35 + Math.cos(ang) * 2.58);
    slit.rotation.y = ang;
    details.add(slit);
  }

  // Octagonal kawara cap + golden telemetry dish spire
  const capRoof = makeInkedMesh(
    new THREE.ConeGeometry(3.45, 1.55, 8),
    palette.roofTile,
    palette,
    { name: 'SRDI_Cupola_Roof' },
  );
  capRoof.position.set(0, 8.05, -0.35);
  roof.add(capRoof);

  const radarMast = makeInkedMesh(
    new THREE.CylinderGeometry(0.08, 0.14, 1.75, 8),
    palette.metalGold,
    palette,
  );
  radarMast.position.set(0, 9.1, -0.35);
  roof.add(radarMast);

  const radarRing = makeInkedMesh(
    new THREE.TorusGeometry(0.68, 0.08, 6, 16),
    palette.metalGold,
    palette,
    { subtleEdges: true },
  );
  radarRing.rotation.x = Math.PI * 0.35;
  radarRing.position.set(0, 9.45, -0.35);
  roof.add(radarRing);

  return piece;
}

/**
 * 29. SHRINE OF PENITENCE — SENZAIKYU (2x2 cells = 8m x 8m, H ~14.2m)
 * Iconic Bleach anime Senzaikyu white fortress spire overlooking Sokyoku Hill:
 * jagged cliff bedrock, broad stepped crimson-terracotta tiered masonry base collar,
 * narrow tall dark central archway slit with animated iron cell gates, stepped white
 * citadel buttresses, and a soaring cylindrical white crown spire.
 */
function buildMukenPrisonTower(palette: SoulSocietyMaterialPalette): BuiltKitPiece {
  const piece = createEmptySoulPiece('mukenPrisonTower');
  const { foundation, structure, details, roof } = piece.layers;

  // Craggy rocky bedrock mound beneath the stepped crimson masonry collar
  const cliffBase = createIshigakiPlinth(palette, 7.75, 7.75, 1.25, 0.48, 'Senzaikyu_Rocky_Bedrock');
  foundation.add(cliffBase);

  for (const [cx, cz, cw, ch, cd] of [
    [-2.5, 2.4, 2.2, 1.15, 2.1],
    [2.5, 2.3, 2.1, 1.05, 2.0],
    [-2.4, -2.4, 2.0, 1.2, 2.1],
    [2.4, -2.5, 2.2, 1.1, 2.0],
  ] as const) {
    const crag = makeInkedMesh(new THREE.BoxGeometry(cw, ch, cd), palette.stoneDark, palette, {
      subtleEdges: true,
    });
    crag.position.set(cx, ch * 0.5, cz);
    foundation.add(crag);
  }

  // Broad 2-tier crimson-terracotta stepped fortress collar (signature Senzaikyu band!)
  const crimsonTier1 = makeInkedMesh(
    new THREE.BoxGeometry(6.95, 1.55, 6.95),
    palette.karakuraBrick,
    palette,
    { name: 'Senzaikyu_Crimson_Base_Lower' },
  );
  crimsonTier1.position.set(0, 1.25 + 0.775, 0);
  foundation.add(crimsonTier1);

  const collarString1 = makeInkedMesh(
    new THREE.BoxGeometry(7.15, 0.22, 7.15),
    palette.woodDark,
    palette,
    { subtleEdges: true },
  );
  collarString1.position.set(0, 2.8, 0);
  foundation.add(collarString1);

  const crimsonTier2 = makeInkedMesh(
    new THREE.BoxGeometry(6.05, 1.35, 6.05),
    palette.karakuraBrick,
    palette,
    { name: 'Senzaikyu_Crimson_Base_Upper' },
  );
  crimsonTier2.position.set(0, 2.8 + 0.675, 0);
  foundation.add(crimsonTier2);

  const collarString2 = makeInkedMesh(
    new THREE.BoxGeometry(6.25, 0.24, 6.25),
    palette.woodDark,
    palette,
    { subtleEdges: true },
  );
  collarString2.position.set(0, 4.18, 0);
  foundation.add(collarString2);

  // Tall stark white stepped citadel body + flanking corner shoulder bastions
  const mainTower = makeInkedMesh(
    new THREE.BoxGeometry(4.35, 4.9, 4.35),
    palette.plaster,
    palette,
    { name: 'Senzaikyu_White_Citadel' },
  );
  mainTower.position.set(0, 4.3 + 2.45, 0);
  structure.add(mainTower);

  // Four stepped white shoulder wing bastions hugging the tower sides
  for (const sx of [-1, 1]) {
    const wing = makeInkedMesh(
      new THREE.BoxGeometry(1.1, 3.15, 2.95),
      palette.plaster,
      palette,
      { name: 'Senzaikyu_Shoulder_Wing' },
    );
    wing.position.set(sx * 2.35, 4.3 + 1.575, 0);
    structure.add(wing);

    const wingCap = makeInkedMesh(
      new THREE.BoxGeometry(1.22, 0.22, 3.08),
      palette.stoneDark,
      palette,
      { subtleEdges: true },
    );
    wingCap.position.set(sx * 2.35, 7.52, 0);
    structure.add(wingCap);

    // Vertical white buttress pilasters framing the central archway
    const pilaster = makeInkedMesh(
      new THREE.BoxGeometry(0.62, 5.4, 0.68),
      palette.plaster,
      palette,
    );
    pilaster.position.set(sx * 1.12, 6.85, 2.08);
    structure.add(pilaster);
  }

  // Tall narrow dark central archway slit piercing cleanly up through the crimson base collar
  const archFrame = makeInkedMesh(
    new THREE.BoxGeometry(1.48, 3.2, 0.56),
    palette.woodDark,
    palette,
    { subtleEdges: true, name: 'Senzaikyu_Arch_Portal_Frame' },
  );
  archFrame.position.set(0, 2.85, 3.22);
  structure.add(archFrame);

  const archVoid = makeInkedMesh(
    new THREE.BoxGeometry(1.14, 3.65, 0.42),
    palette.woodDark,
    palette,
    { noEdges: true, name: 'Senzaikyu_Tall_Arch_Slit' },
  );
  archVoid.position.set(0, 3.12, 3.36);
  structure.add(archVoid);

  const archPeak = makeInkedMesh(
    new THREE.ConeGeometry(0.68, 1.15, 4),
    palette.woodDark,
    palette,
    { subtleEdges: true },
  );
  archPeak.rotation.y = Math.PI / 4;
  archPeak.position.set(0, 5.5, 3.34);
  structure.add(archPeak);

  // Animated hinged twin iron prison doors inside the lower archway threshold
  for (const [idx, sign] of [
    [0, -1],
    [1, 1],
  ] as const) {
    const pivot = new THREE.Group();
    pivot.position.set(sign * 0.62, 1.25, 3.45);
    details.add(pivot);

    const leaf = makeInkedMesh(
      new THREE.BoxGeometry(0.6, 2.65, 0.12),
      palette.metalIron,
      palette,
      { name: `Senzaikyu_Iron_Gate_${idx + 1}` },
    );
    leaf.position.set(-sign * 0.3, 1.325, 0);
    pivot.add(leaf);

    const goldSeal = makeInkedMesh(
      new THREE.BoxGeometry(0.18, 0.56, 0.16),
      palette.metalGold,
      palette,
      { subtleEdges: true },
    );
    goldSeal.position.set(-sign * 0.44, 1.35, 0);
    pivot.add(goldSeal);

    piece.animatedGates.push({ pivot, sign, maxAngle: Math.PI * 0.54 });
  }

  // Front stone approach stairs up to the tall Senzaikyu portal
  for (let i = 0; i < 4; i++) {
    const step = makeInkedMesh(
      new THREE.BoxGeometry(2.1, 0.3, 0.42),
      i % 2 === 0 ? palette.stone : palette.stoneDark,
      palette,
    );
    step.position.set(0, 0.15 + i * 0.3, 3.82 - i * 0.24);
    foundation.add(step);
  }

  // Recessed square dark citadel slit windows on upper tier
  for (const [wx, wy, wz, ry] of [
    [-1.45, 7.6, 2.2, 0],
    [1.45, 7.6, 2.2, 0],
    [0, 7.6, -2.2, Math.PI],
    [-2.2, 7.6, 0, -Math.PI / 2],
    [2.2, 7.6, 0, Math.PI / 2],
  ] as const) {
    const win = makeInkedMesh(
      new THREE.BoxGeometry(0.54, 0.84, 0.12),
      palette.roofRidge,
      palette,
    );
    win.position.set(wx, wy, wz);
    win.rotation.y = ry;
    details.add(win);
  }

  // Upper stepped white citadel block & parapet collar
  const upperTier = makeInkedMesh(
    new THREE.BoxGeometry(3.05, 1.95, 3.05),
    palette.plaster,
    palette,
    { name: 'Senzaikyu_Upper_Bastion' },
  );
  upperTier.position.set(0, 9.2 + 0.975, 0);
  structure.add(upperTier);

  const upperCornice = makeInkedMesh(
    new THREE.BoxGeometry(3.35, 0.24, 3.35),
    palette.stoneDark,
    palette,
    { subtleEdges: true },
  );
  upperCornice.position.set(0, 11.2, 0);
  structure.add(upperCornice);

  // Iconic tall cylindrical white crown spire rising from Senzaikyu's peak!
  const centralSpire = makeInkedMesh(
    new THREE.CylinderGeometry(0.46, 0.62, 3.05, 14),
    palette.plaster,
    palette,
    { name: 'Senzaikyu_Crown_Spire', edgeAngle: 28 },
  );
  centralSpire.position.set(0, 11.32 + 1.525, 0);
  roof.add(centralSpire);

  const spireCap = makeInkedMesh(
    new THREE.SphereGeometry(0.46, 12, 8),
    palette.plaster,
    palette,
    { subtleEdges: true },
  );
  spireCap.position.set(0, 14.35, 0);
  roof.add(spireCap);

  // Twin side pinnacle turrets + crimson sky-bridge anchor ring at summit
  for (const sx of [-1, 1]) {
    const turret = makeInkedMesh(
      new THREE.CylinderGeometry(0.24, 0.34, 1.65, 10),
      palette.plaster,
      palette,
    );
    turret.position.set(sx * 1.15, 11.32 + 0.825, 0);
    roof.add(turret);

    const banner = makeInkedMesh(
      new THREE.BoxGeometry(0.44, 2.2, 0.08),
      palette.banner,
      palette,
    );
    banner.position.set(sx * 1.72, 5.95, 2.24);
    details.add(banner);
  }

  return piece;
}

/**
 * 30. SHIN'O ACADEMY MAIN HALL (3x2 cells = 12m x 8m, H ~10.4m)
 * Anime-faithful Shin'o Spiritual Arts Academy (真央霊術院):
 * double-tiered central palace hall crowned with glossy golden-amber kawara roofs,
 * U-shaped white plaster courtyard wings with sage-cream wainscot walls and circular
 * golden crest medallions, and a square-pillared golden-roofed front entrance gatehouse.
 */
function buildShinoAcademyGate(palette: SoulSocietyMaterialPalette): BuiltKitPiece {
  const piece = createEmptySoulPiece('shinoAcademyGate');
  const { foundation, structure, details, roof } = piece.layers;

  // Grounded stone courtyard plaza
  const yard = makeInkedMesh(
    new THREE.BoxGeometry(11.75, 0.24, 7.75),
    palette.stone,
    palette,
    { name: 'Shino_Courtyard_Flagstone' },
  );
  yard.position.y = 0.12;
  foundation.add(yard);

  // Central Grand Double-Tiered Shin'o Academy Palace Hall (rear z = -1.65)
  const hallBase = makeInkedMesh(
    new THREE.BoxGeometry(11.4, 0.36, 3.65),
    palette.stoneDark,
    palette,
  );
  hallBase.position.set(0, 0.42, -1.75);
  foundation.add(hallBase);

  // Lower U-shaped wide horizontal wing body spanning full 11.2m width
  const lowerHallBody = makeInkedMesh(
    new THREE.BoxGeometry(11.2, 3.25, 2.95),
    palette.plaster,
    palette,
    { name: 'Shino_Lower_Academy_Hall' },
  );
  lowerHallBody.position.set(0, 0.6 + 1.625, -1.75);
  structure.add(lowerHallBody);

  // Lower golden-amber tiled wing roof spanning across the full front facade (y = 3.85)
  const lowerWingRoof = createRoofAssembly(palette, {
    baseW: 11.75,
    baseD: 3.75,
    ridgeW: 9.6,
    ridgeD: 0.38,
    height: 1.35,
    eaveFlare: 0.26,
    isSkirt: true,
    roofMat: palette.academyRoofGold,
    ridgeMat: palette.metalGold,
    name: 'Shino_Lower_Gold_Wing_Roof',
  });
  lowerWingRoof.position.set(0, 3.84, -1.75);
  roof.add(lowerWingRoof);

  // Two rows of small rectangular classroom windows along both front & rear white wing faces
  for (const wx of [-4.4, -3.3, -2.2, -1.1, 0, 1.1, 2.2, 3.3, 4.4]) {
    for (const wy of [1.85, 2.95]) {
      for (const wz of [-0.25, -3.23]) {
        const win = makeInkedMesh(
          new THREE.BoxGeometry(0.56, 0.72, 0.1),
          palette.schoolWindow,
          palette,
          { subtleEdges: true },
        );
        win.position.set(wx, wy, wz);
        details.add(win);
      }
    }
  }

  // Corner & bay timber pilasters framing the lower Shin'o Academy facade
  for (const px of [-5.56, -2.75, 2.75, 5.56]) {
    for (const pz of [-0.29, -3.2]) {
      const pilaster = makeInkedMesh(
        new THREE.BoxGeometry(0.22, 3.25, 0.22),
        palette.woodDark,
        palette,
        { subtleEdges: true },
      );
      pilaster.position.set(px, 2.225, pz);
      structure.add(pilaster);
    }
  }

  // Rising Double-Tiered Central Palace Citadel crowned in imperial golden-amber tile!
  const midCitadelBody = makeInkedMesh(
    new THREE.BoxGeometry(6.9, 1.65, 2.35),
    palette.plaster,
    palette,
    { name: 'Shino_Upper_Palace_Tier1' },
  );
  midCitadelBody.position.set(0, 4.85 + 0.825, -1.75);
  structure.add(midCitadelBody);

  for (const sx of [-1, 1]) {
    for (const sz of [-1, 1]) {
      const midCol = makeInkedMesh(
        new THREE.BoxGeometry(0.2, 1.65, 0.2),
        palette.woodDark,
        palette,
        { subtleEdges: true },
      );
      midCol.position.set(sx * 3.42, 5.675, -1.75 + sz * 1.14);
      structure.add(midCol);
    }
  }

  for (const wx of [-2.1, 0, 2.1]) {
    for (const wz of [-0.56, -2.94]) {
      const midWin = makeInkedMesh(
        new THREE.BoxGeometry(0.52, 0.64, 0.1),
        palette.schoolWindow,
        palette,
        { subtleEdges: true },
      );
      midWin.position.set(wx, 5.75, wz);
      details.add(midWin);
    }
  }

  const midGoldRoof = createRoofAssembly(palette, {
    baseW: 8.6,
    baseD: 3.45,
    ridgeW: 6.4,
    ridgeD: 0.36,
    height: 1.45,
    eaveFlare: 0.34,
    isSkirt: true,
    roofMat: palette.academyRoofGold,
    ridgeMat: palette.metalGold,
    name: 'Shino_Mid_Gold_Roof',
  });
  midGoldRoof.position.set(0, 6.48, -1.75);
  roof.add(midGoldRoof);

  const topCitadelBody = makeInkedMesh(
    new THREE.BoxGeometry(5.1, 1.35, 1.95),
    palette.plaster,
    palette,
    { name: 'Shino_Upper_Palace_Tier2' },
  );
  topCitadelBody.position.set(0, 7.35 + 0.675, -1.75);
  structure.add(topCitadelBody);

  for (const sx of [-1, 1]) {
    for (const sz of [-1, 1]) {
      const topCol = makeInkedMesh(
        new THREE.BoxGeometry(0.18, 1.35, 0.18),
        palette.woodDark,
        palette,
        { subtleEdges: true },
      );
      topCol.position.set(sx * 2.52, 8.025, -1.75 + sz * 0.94);
      structure.add(topCol);
    }
  }

  const topGoldRoof = createRoofAssembly(palette, {
    baseW: 7.1,
    baseD: 3.15,
    ridgeW: 4.8,
    ridgeD: 0.34,
    height: 1.75,
    eaveFlare: 0.38,
    withGableInfill: true,
    withGoldFinials: true,
    roofMat: palette.academyRoofGold,
    ridgeMat: palette.metalGold,
    name: 'Shino_Top_Imperial_Gold_Roof',
  });
  topGoldRoof.position.set(0, 8.68, -1.75);
  roof.add(topGoldRoof);

  // Flanking U-Shaped Courtyard Classroom Side Wings (-X and +X) connecting rear hall to front wall
  for (const sx of [-1, 1] as const) {
    const sideWing = makeInkedMesh(
      new THREE.BoxGeometry(1.55, 3.1, 3.95),
      palette.plaster,
      palette,
      { name: 'Shino_Courtyard_Side_Wing' },
    );
    sideWing.position.set(sx * 4.82, 0.24 + 1.55, 0.85);
    structure.add(sideWing);

    // Classroom windows along outer & courtyard faces of each side wing
    for (const wz of [0.15, 1.45]) {
      for (const wy of [1.75, 2.65]) {
        for (const wx of [sx * 5.6, sx * 4.04]) {
          const wingWin = makeInkedMesh(
            new THREE.BoxGeometry(0.1, 0.66, 0.54),
            palette.schoolWindow,
            palette,
            { subtleEdges: true },
          );
          wingWin.position.set(wx, wy, wz);
          details.add(wingWin);
        }
      }
    }

    const sideRoof = createRoofAssembly(palette, {
      baseW: 2.15,
      baseD: 4.4,
      ridgeW: 0.38,
      ridgeD: 3.6,
      height: 0.95,
      eaveFlare: 0.2,
      withGableInfill: true,
      roofMat: palette.academyRoofGold,
      ridgeMat: palette.metalGold,
    });
    sideRoof.position.set(sx * 4.82, 3.34, 0.85);
    roof.add(sideRoof);

    // Front Sage-Cream Perimeter Wainscot Wall with circular Golden Academy Medallions!
    const frontWallLower = makeInkedMesh(
      new THREE.BoxGeometry(3.8, 1.45, 0.44),
      palette.rukongaiOlive,
      palette,
      { name: 'Shino_Front_Wainscot_Wall' },
    );
    frontWallLower.position.set(sx * 3.72, 0.24 + 0.725, 2.85);
    structure.add(frontWallLower);

    const frontWallCoping = makeInkedMesh(
      new THREE.BoxGeometry(3.92, 0.22, 0.64),
      palette.academyRoofGold,
      palette,
    );
    frontWallCoping.position.set(sx * 3.72, 1.78, 2.85);
    roof.add(frontWallCoping);

    // Circular Golden Academy Crest Medallions along the front wall (exact anime motif!)
    for (const mx of [2.95, 4.45]) {
      const medallion = makeInkedMesh(
        new THREE.CylinderGeometry(0.28, 0.28, 0.08, 14),
        palette.metalGold,
        palette,
        { subtleEdges: true, name: 'Shino_Gold_Crest_Medallion' },
      );
      medallion.rotation.x = Math.PI / 2;
      medallion.position.set(sx * mx, 0.96, 3.1);
      details.add(medallion);
    }

    // Thick Square White Plaster Entrance Gate Piers supporting the front Golden Gatehouse
    const pierStone = makeInkedMesh(
      new THREE.BoxGeometry(0.92, 0.36, 0.92),
      palette.stoneDark,
      palette,
    );
    pierStone.position.set(sx * 1.55, 0.42, 2.85);
    foundation.add(pierStone);

    const gatePier = makeInkedMesh(
      new THREE.BoxGeometry(0.76, 2.45, 0.76),
      palette.plaster,
      palette,
      { name: 'Shino_Gate_Pier' },
    );
    gatePier.position.set(sx * 1.55, 0.6 + 1.225, 2.85);
    structure.add(gatePier);

    // Animated swinging Academy wooden-and-gold entrance doors
    const pivot = new THREE.Group();
    pivot.position.set(sx * 1.18, 0.24, 2.85);
    details.add(pivot);

    const leaf = makeInkedMesh(
      new THREE.BoxGeometry(1.14, 2.35, 0.14),
      palette.woodWarm,
      palette,
      { name: `Shino_Gate_Leaf_${sx < 0 ? 1 : 2}` },
    );
    leaf.position.set(-sx * 0.57, 1.18, 0);
    pivot.add(leaf);

    const goldStudBar = makeInkedMesh(
      new THREE.BoxGeometry(0.92, 0.24, 0.18),
      palette.metalGold,
      palette,
    );
    goldStudBar.position.set(-sx * 0.57, 1.35, 0);
    pivot.add(goldStudBar);

    piece.animatedGates.push({ pivot, sign: sx, maxAngle: Math.PI * 0.56 });

    // Courtyard Zanjutsu wooden training dummy post inside courtyard
    const dummyPost = makeInkedMesh(
      new THREE.CylinderGeometry(0.12, 0.16, 1.55, 8),
      palette.woodWarm,
      palette,
    );
    dummyPost.position.set(sx * 3.1, 1.0, 1.15);
    details.add(dummyPost);

    const dummyArm = makeInkedMesh(
      new THREE.BoxGeometry(0.82, 0.14, 0.14),
      palette.woodDark,
      palette,
    );
    dummyArm.position.set(sx * 3.1, 1.4, 1.15);
    details.add(dummyArm);
  }

  // Monumental Front Entrance Gatehouse Gabled Golden-Amber Roof (matching Image 1!)
  const gateLintel = makeInkedMesh(
    new THREE.BoxGeometry(3.85, 0.34, 0.84),
    palette.woodDark,
    palette,
  );
  gateLintel.position.set(0, 3.05, 2.85);
  structure.add(gateLintel);

  const gateRoof = createRoofAssembly(palette, {
    baseW: 4.95,
    baseD: 2.25,
    ridgeW: 3.45,
    ridgeD: 0.32,
    height: 1.35,
    eaveFlare: 0.28,
    withGableInfill: true,
    withGoldFinials: true,
    roofMat: palette.academyRoofGold,
    ridgeMat: palette.metalGold,
    name: 'Shino_Gold_Gatehouse_Roof',
  });
  gateRoof.position.set(0, 3.2, 2.85);
  roof.add(gateRoof);

  return piece;
}

/**
 * 31. SEIREITEI SPIRIT HOT SPRINGS (2x2 cells = 8m x 8m, H ~6.6m)
 * Relaxing outdoor Shinigami onsen bathhouse with rocky turquoise healing hot-spring pool,
 * bamboo privacy fence, wooden bathhouse changing hall, split noren curtains, warm lanterns,
 * and animated sliding shoji screen.
 */
function buildHotSpringsBathhouse(palette: SoulSocietyMaterialPalette): BuiltKitPiece {
  const piece = createEmptySoulPiece('hotSpringsBathhouse');
  const { foundation, structure, details, roof } = piece.layers;

  const base = makeInkedMesh(
    new THREE.BoxGeometry(7.6, 0.26, 7.6),
    palette.stone,
    palette,
    { name: 'Onsen_Stone_Base' },
  );
  base.position.y = 0.13;
  foundation.add(base);

  // Rear timber bathhouse pavilion (z = -1.75)
  const houseDeck = makeInkedMesh(
    new THREE.BoxGeometry(6.8, 0.28, 3.4),
    palette.woodWarm,
    palette,
  );
  houseDeck.position.set(0, 0.4, -1.75);
  foundation.add(houseDeck);

  const houseWall = makeInkedMesh(
    new THREE.BoxGeometry(6.4, 3.15, 2.95),
    palette.plaster,
    palette,
    { name: 'Onsen_Bathhouse_Hall' },
  );
  houseWall.position.set(0, 0.54 + 1.575, -1.82);
  structure.add(houseWall);

  // Glowing interior + animated sliding shoji entrance + bathhouse split noren curtains
  const innerGlow = makeInkedMesh(
    new THREE.BoxGeometry(2.4, 2.1, 0.16),
    palette.lanternGlow,
    palette,
    { noEdges: true },
  );
  innerGlow.position.set(0, 1.62, -0.36);
  structure.add(innerGlow);

  for (const [idx, cx, off] of [
    [0, -0.58, -0.82],
    [1, 0.58, 0.82],
  ] as const) {
    const shoji = makeInkedMesh(
      new THREE.BoxGeometry(1.12, 2.12, 0.1),
      palette.shoji,
      palette,
      { name: `Onsen_Shoji_${idx + 1}` },
    );
    shoji.position.set(cx, 1.62, -0.28);
    details.add(shoji);
    piece.animatedShoji.push({ mesh: shoji, closedX: cx, openOffsetX: off });
  }

  for (const [nx, mat] of [
    [-0.78, palette.karakuraBlue],
    [0.0, palette.banner],
    [0.78, palette.karakuraBlue],
  ] as const) {
    const noren = makeInkedMesh(new THREE.BoxGeometry(0.68, 0.92, 0.08), mat, palette);
    noren.position.set(nx, 2.48, -0.14);
    details.add(noren);
  }

  for (const lx of [-2.4, 2.4]) {
    const bracket = makeInkedMesh(
      new THREE.BoxGeometry(0.1, 0.1, 0.44),
      palette.woodDark,
      palette,
      { subtleEdges: true },
    );
    bracket.position.set(lx, 3.04, -0.22);
    details.add(bracket);

    const rod = makeInkedMesh(
      new THREE.CylinderGeometry(0.025, 0.025, 0.14, 6),
      palette.metalIron,
      palette,
      { noEdges: true },
    );
    rod.position.set(lx, 2.98, -0.05);
    details.add(rod);

    const lantern = makeInkedMesh(
      new THREE.CylinderGeometry(0.22, 0.22, 0.52, 8),
      palette.lanternGlow,
      palette,
      { subtleEdges: true },
    );
    lantern.position.set(lx, 2.72, -0.05);
    details.add(lantern);
  }

  const bathRoof = createRoofAssembly(palette, {
    baseW: 7.4,
    baseD: 4.1,
    ridgeW: 5.2,
    ridgeD: 0.35,
    height: 1.9,
    eaveFlare: 0.32,
    withGableInfill: true,
    withGoldFinials: false,
    name: 'Onsen_Pavilion_Roof',
  });
  bathRoof.position.set(0, 3.68, -1.75);
  roof.add(bathRoof);

  // Outdoor turquoise healing hot-spring pool (z = 1.65)
  const poolWater = makeInkedMesh(
    new THREE.CylinderGeometry(2.15, 2.15, 0.24, 16),
    palette.water,
    palette,
    { name: 'Onsen_Healing_Water', subtleEdges: true },
  );
  poolWater.position.set(0, 0.36, 1.65);
  foundation.add(poolWater);

  // Sculpted volcanic boulder rim ringing the onsen pool
  const boulderAngles = [0, 0.65, 1.25, 1.85, 2.5, 3.15, 3.8, 4.45, 5.1, 5.75];
  boulderAngles.forEach((ang, idx) => {
    const r = 2.28;
    const rad = idx % 2 === 0 ? 0.58 : 0.44;
    const rock = makeInkedMesh(
      new THREE.DodecahedronGeometry(rad, 0),
      idx % 3 === 0 ? palette.stoneDark : palette.stone,
      palette,
    );
    rock.scale.set(1.2, 0.72, 1.0);
    rock.position.set(Math.cos(ang) * r, 0.48, 1.65 + Math.sin(ang) * r * 0.86);
    details.add(rock);
  });

  // Bamboo privacy screen along left & right garden edges anchored flush into house wall
  for (const sx of [-3.48, 3.48]) {
    const fence = makeInkedMesh(
      new THREE.BoxGeometry(0.18, 2.15, 4.2),
      palette.woodWarm,
      palette,
    );
    fence.position.set(sx, 1.32, 1.45);
    structure.add(fence);
  }

  // Wooden hinoki bath bucket beside the pool
  const bucket = makeInkedMesh(
    new THREE.CylinderGeometry(0.28, 0.24, 0.32, 10),
    palette.woodWarm,
    palette,
  );
  bucket.position.set(-2.55, 0.42, 0.35);
  details.add(bucket);

  return piece;
}

/**
 * 32. RUKONGAI FIRE BELL & NOTICE TOWER (1x1 cell = 4m x 4m, H ~7.2m)
 * Iconic Edo wooden Hinomi-yagura lookout ladder tower crowned by a hanging golden bronze
 * alarm bell and miniature kawara roof, paired with a district noticeboard and fire buckets.
 */
function buildRukongaiWatchBell(palette: SoulSocietyMaterialPalette): BuiltKitPiece {
  const piece = createEmptySoulPiece('rukongaiWatchBell');
  const { foundation, structure, details, roof } = piece.layers;

  const pad = makeInkedMesh(
    new THREE.BoxGeometry(3.6, 0.16, 3.6),
    palette.stone,
    palette,
    { name: 'WatchBell_Cobble_Pad' },
  );
  pad.position.y = 0.08;
  foundation.add(pad);

  // 4 tapered inward-leaning dark timber lookout legs
  const legH = 5.35;
  for (const sx of [-1, 1]) {
    for (const sz of [-1, 1]) {
      const leg = makeInkedMesh(
        new THREE.BoxGeometry(0.18, legH, 0.18),
        palette.woodDark,
        palette,
      );
      leg.position.set(sx * 0.72, 0.16 + legH / 2, sz * 0.72 - 0.15);
      leg.rotation.z = sx * 0.085;
      leg.rotation.x = -sz * 0.085;
      structure.add(leg);
    }
  }

  // Horizontal structural braces & front wooden ladder rungs
  for (const by of [1.5, 3.0, 4.4]) {
    const span = 1.65 - (by / legH) * 0.45;
    const braceF = makeInkedMesh(new THREE.BoxGeometry(span, 0.12, 0.12), palette.woodWarm, palette);
    braceF.position.set(0, by, -0.15 + span / 2);
    structure.add(braceF);

    const braceB = makeInkedMesh(new THREE.BoxGeometry(span, 0.12, 0.12), palette.woodWarm, palette);
    braceB.position.set(0, by, -0.15 - span / 2);
    structure.add(braceB);
  }

  // Twin sloped wooden ladder side stiles anchoring all 10 rungs down to cobble pad
  for (const sx of [-0.28, 0.28]) {
    const stile = makeInkedMesh(
      new THREE.BoxGeometry(0.08, 5.36, 0.1),
      palette.woodDark,
      palette,
      { name: 'WatchBell_Ladder_Stile', subtleEdges: true },
    );
    stile.position.set(sx, 2.82, 0.51);
    stile.rotation.x = 0.064;
    details.add(stile);
  }

  for (let i = 0; i < 10; i++) {
    const ly = 0.55 + i * 0.46;
    const rung = makeInkedMesh(
      new THREE.BoxGeometry(0.56, 0.07, 0.07),
      palette.woodWarm,
      palette,
      { subtleEdges: true },
    );
    rung.position.set(0, ly, 0.65 - i * 0.03);
    details.add(rung);
  }

  // Upper bell-ringer lookout balcony platform, railings, & 4 belfry corner posts
  const platform = makeInkedMesh(
    new THREE.BoxGeometry(1.75, 0.16, 1.75),
    palette.woodWarm,
    palette,
    { name: 'WatchBell_Platform' },
  );
  platform.position.set(0, 5.42, -0.15);
  structure.add(platform);

  for (const [rx, rz, rw, rd] of [
    [0, 0.68, 1.75, 0.1],
    [0, -0.98, 1.75, 0.1],
    [-0.82, -0.15, 0.1, 1.75],
    [0.82, -0.15, 0.1, 1.75],
  ]) {
    const rail = makeInkedMesh(new THREE.BoxGeometry(rw, 0.52, rd), palette.woodDark, palette);
    rail.position.set(rx, 5.75, rz);
    details.add(rail);
  }

  for (const sx of [-0.76, 0.76]) {
    for (const sz of [-0.91, 0.61]) {
      const belfryPost = makeInkedMesh(
        new THREE.BoxGeometry(0.14, 1.18, 0.14),
        palette.woodDark,
        palette,
        { name: 'WatchBell_Upper_Post' },
      );
      belfryPost.position.set(sx, 6.02, sz);
      structure.add(belfryPost);
    }
  }

  const bellBeam = makeInkedMesh(
    new THREE.BoxGeometry(1.66, 0.16, 0.16),
    palette.woodDark,
    palette,
    { name: 'WatchBell_Hanger_Beam' },
  );
  bellBeam.position.set(0, 6.54, -0.15);
  structure.add(bellBeam);

  const bellHanger = makeInkedMesh(
    new THREE.CylinderGeometry(0.04, 0.04, 0.44, 6),
    palette.metalIron,
    palette,
    { noEdges: true },
  );
  bellHanger.position.set(0, 6.38, -0.15);
  details.add(bellHanger);

  // Hanging golden bronze fire alarm bell (Hansho)
  const bell = makeInkedMesh(
    new THREE.CylinderGeometry(0.22, 0.34, 0.58, 10),
    palette.metalGold,
    palette,
    { name: 'Rukongai_Fire_Bell' },
  );
  bell.position.set(0, 6.02, -0.15);
  details.add(bell);

  // Miniature kawara watch-roof cap
  const capRoof = createRoofAssembly(palette, {
    baseW: 2.3,
    baseD: 2.3,
    ridgeW: 0.7,
    ridgeD: 0.25,
    height: 0.85,
    eaveFlare: 0.18,
    withGableInfill: false,
    withGoldFinials: true,
    name: 'WatchBell_Cap_Roof',
  });
  capRoof.position.set(0, 6.52, -0.15);
  roof.add(capRoof);

  // Ground-level Rukongai wooden bounty noticeboard & fire water buckets
  const board = makeInkedMesh(
    new THREE.BoxGeometry(1.35, 0.92, 0.14),
    palette.woodWarm,
    palette,
    { name: 'Rukongai_Bounty_Board' },
  );
  board.position.set(-0.95, 1.15, 1.18);
  details.add(board);

  for (const px of [-1.45, -0.45]) {
    const post = makeInkedMesh(new THREE.BoxGeometry(0.12, 1.65, 0.12), palette.woodDark, palette);
    post.position.set(px, 0.98, 1.18);
    details.add(post);
  }

  for (const [bx, bz] of [
    [1.15, 1.05],
    [1.38, 0.52],
  ]) {
    const bucket = makeInkedMesh(
      new THREE.CylinderGeometry(0.24, 0.2, 0.42, 8),
      palette.lacquerAccent,
      palette,
    );
    bucket.position.set(bx, 0.37, bz);
    details.add(bucket);
  }

  return piece;
}

/**
 * 33. SQUAD 1 CAPTAIN-COMMANDER HALL (3x2 cells = 12m x 8m, H ~11.2m)
 * Yamamoto's monumental First Division Headquarters with wide terraced stone steps,
 * twin ceremonial fire braziers, crimson Captain-Commander banners, animated sliding veranda shoji,
 * and towering double-tier golden-finial kawara irimoya roofs.
 */
function buildSquad1HQ(palette: SoulSocietyMaterialPalette): BuiltKitPiece {
  const piece = createEmptySoulPiece('squad1HQ');
  const { foundation, structure, details, roof } = piece.layers;

  const plinth = createIshigakiPlinth(palette, 11.4, 7.4, 1.15, 0.26, 'Squad1_Stone_Plinth');
  foundation.add(plinth);

  // Broad ceremonial granite entry staircase on front (+Z)
  for (let i = 0; i < 4; i++) {
    const step = makeInkedMesh(
      new THREE.BoxGeometry(3.8, 0.28, 0.44),
      i % 2 === 0 ? palette.stone : palette.stoneDark,
      palette,
    );
    step.position.set(0, 0.14 + i * 0.28, 3.85 - i * 0.32);
    foundation.add(step);
  }

  // Raised dark-timber veranda deck
  const deck = makeInkedMesh(
    new THREE.BoxGeometry(10.8, 0.22, 6.8),
    palette.woodDark,
    palette,
    { name: 'Squad1_Veranda_Deck' },
  );
  deck.position.y = 1.26;
  foundation.add(deck);

  // Lower main First Division assembly hall
  const lowerHall = makeInkedMesh(
    new THREE.BoxGeometry(9.4, 3.25, 5.2),
    palette.plaster,
    palette,
    { name: 'Squad1_Main_Hall' },
  );
  lowerHall.position.set(0, 1.37 + 1.625, -0.35);
  structure.add(lowerHall);

  // Glowing golden inner sanctum behind wide animated sliding shoji doors
  const sanctumGlow = makeInkedMesh(
    new THREE.BoxGeometry(4.2, 2.35, 0.18),
    palette.lanternGlow,
    palette,
    { noEdges: true },
  );
  sanctumGlow.position.set(0, 2.55, 2.2);
  structure.add(sanctumGlow);

  for (const [idx, cx, off] of [
    [0, -1.04, -1.35],
    [1, 1.04, 1.35],
  ] as const) {
    const shoji = makeInkedMesh(
      new THREE.BoxGeometry(2.02, 2.38, 0.12),
      palette.shoji,
      palette,
      { name: `Squad1_Shoji_${idx + 1}` },
    );
    shoji.position.set(cx, 2.55, 2.32);
    details.add(shoji);
    piece.animatedShoji.push({ mesh: shoji, closedX: cx, openOffsetX: off });
  }

  // Vermilion timber colonnade pillars + lintel beam + flanking crimson banners + grounded fire braziers
  const frontLintel = makeInkedMesh(
    new THREE.BoxGeometry(9.6, 0.26, 0.3),
    palette.lacquerAccent,
    palette,
    { name: 'Squad1_Colonnade_Lintel' },
  );
  frontLintel.position.set(0, 4.56, 2.55);
  structure.add(frontLintel);

  for (const sx of [-1, 1] as const) {
    for (const px of [2.55, 4.45]) {
      const col = createTimberPillar(palette, 3.22, 0.22, palette.lacquerAccent);
      col.position.set(sx * px, 1.37, 2.55);
      structure.add(col);
    }

    const bannerRod = makeInkedMesh(
      new THREE.BoxGeometry(0.84, 0.08, 0.08),
      palette.woodDark,
      palette,
      { subtleEdges: true },
    );
    bannerRod.position.set(sx * 3.5, 4.24, 2.52);
    details.add(bannerRod);

    for (const cx of [-0.28, 0.28]) {
      const cord = makeInkedMesh(
        new THREE.BoxGeometry(0.05, 0.34, 0.05),
        palette.metalIron,
        palette,
        { noEdges: true },
      );
      cord.position.set(sx * 3.5 + cx, 4.38, 2.54);
      details.add(cord);
    }

    const banner = makeInkedMesh(
      new THREE.BoxGeometry(0.72, 2.55, 0.08),
      palette.banner,
      palette,
      { name: 'Squad1_Commander_Banner' },
    );
    banner.position.set(sx * 3.5, 2.95, 2.52);
    details.add(banner);

    // Ceremonial Ryujin Jakka flame brazier seated cleanly on top of the stone plinth cheek
    const brazierBase = makeInkedMesh(
      new THREE.CylinderGeometry(0.28, 0.38, 0.76, 6),
      palette.stoneDark,
      palette,
    );
    brazierBase.position.set(sx * 2.55, 1.37 + 0.38, 3.16);
    details.add(brazierBase);

    const flame = makeInkedMesh(
      new THREE.OctahedronGeometry(0.34, 0),
      palette.lanternGlow,
      palette,
      { subtleEdges: true },
    );
    flame.position.set(sx * 2.55, 1.37 + 0.96, 3.16);
    details.add(flame);
  }

  // Lower sweeping kawara skirt roof (isSkirt: true so no ridge beam protrudes into the upper floor!)
  const lowerRoof = createRoofAssembly(palette, {
    baseW: 11.4,
    baseD: 7.1,
    ridgeW: 7.4,
    ridgeD: 4.2,
    height: 1.55,
    eaveFlare: 0.36,
    withGableInfill: false,
    withGoldFinials: false,
    isSkirt: true,
    name: 'Squad1_Lower_Roof',
  });
  lowerRoof.position.set(0, 4.62, -0.35);
  roof.add(lowerRoof);

  // Lower & upper 360-degree timber pilasters + side & rear shoji windows on Squad 1 HQ
  for (const px of [-4.68, 0, 4.68]) {
    const backPil = makeInkedMesh(
      new THREE.BoxGeometry(0.24, 3.28, 0.24),
      palette.lacquerAccent,
      palette,
      { subtleEdges: true },
    );
    backPil.position.set(px, 3.0, -2.96);
    structure.add(backPil);
  }
  for (const sx of [-1, 1]) {
    const sideWin = makeInkedMesh(
      new THREE.BoxGeometry(0.1, 1.42, 2.35),
      palette.shoji,
      palette,
      { subtleEdges: true },
    );
    sideWin.position.set(sx * 4.72, 3.05, -0.35);
    details.add(sideWin);
  }
  for (const bx of [-2.35, 2.35]) {
    const backWin = makeInkedMesh(
      new THREE.BoxGeometry(1.85, 1.42, 0.1),
      palette.shoji,
      palette,
      { subtleEdges: true },
    );
    backWin.position.set(bx, 3.05, -2.98);
    details.add(backWin);
  }

  // Upper Captain-Commander Council Floor + golden frieze + 360-degree windows & corner pilasters
  const upperHall = makeInkedMesh(
    new THREE.BoxGeometry(6.8, 2.35, 3.8),
    palette.plaster,
    palette,
    { name: 'Squad1_Upper_Council' },
  );
  upperHall.position.set(0, 6.1 + 1.175, -0.35);
  structure.add(upperHall);

  for (const px of [-3.38, 3.38]) {
    for (const pz of [-2.23, 1.53]) {
      const uPil = makeInkedMesh(
        new THREE.BoxGeometry(0.22, 2.38, 0.22),
        palette.lacquerAccent,
        palette,
        { subtleEdges: true },
      );
      uPil.position.set(px, 7.28, pz);
      structure.add(uPil);
    }
  }
  for (const ux of [-1.95, 1.95]) {
    for (const uz of [-2.27, 1.57]) {
      const uWin = makeInkedMesh(
        new THREE.BoxGeometry(1.25, 1.25, 0.1),
        palette.shoji,
        palette,
        { subtleEdges: true },
      );
      uWin.position.set(ux, 7.25, uz);
      details.add(uWin);
    }
  }
  for (const sx of [-1, 1]) {
    const uSideWin = makeInkedMesh(
      new THREE.BoxGeometry(0.1, 1.25, 1.85),
      palette.shoji,
      palette,
      { subtleEdges: true },
    );
    uSideWin.position.set(sx * 3.42, 7.25, -0.35);
    details.add(uSideWin);
  }

  const goldCrest = makeInkedMesh(
    new THREE.BoxGeometry(1.45, 0.85, 0.16),
    palette.metalGold,
    palette,
    { name: 'Squad1_Gold_Emblem' },
  );
  goldCrest.position.set(0, 7.38, 1.6);
  details.add(goldCrest);

  const upperRoof = createRoofAssembly(palette, {
    baseW: 8.8,
    baseD: 5.4,
    ridgeW: 5.8,
    ridgeD: 0.42,
    height: 2.45,
    eaveFlare: 0.4,
    withGableInfill: true,
    withGoldFinials: true,
    name: 'Squad1_Grand_Roof',
  });
  upperRoof.position.set(0, 8.44, -0.35);
  roof.add(upperRoof);

  return piece;
}

/**
 * 34. KUKAKU SHIBA'S FIREWORKS RESIDENCE (2x2 cells = 8m x 8m, H ~9.4m)
 * Unmistakable outer-Rukongai Bleach landmark! Eccentric timber house crowned by
 * two colossal sculpted wooden arms holding a crimson fireworks crest banner aloft,
 * paired with stacked gunpowder barrels, fireworks cannon mortar, and glowing lanterns.
 */
function buildShibaFireworksHouse(palette: SoulSocietyMaterialPalette): BuiltKitPiece {
  const piece = createEmptySoulPiece('shibaFireworksHouse');
  const { foundation, structure, details, roof } = piece.layers;

  const base = makeInkedMesh(
    new THREE.BoxGeometry(7.8, 0.24, 7.8),
    palette.rukongaiDirt,
    palette,
    { name: 'Shiba_Yard_Base', subtleEdges: true },
  );
  base.position.y = 0.12;
  foundation.add(base);

  // Eccentric timber-and-plaster Rukongai fireworks lodge
  const lodge = makeInkedMesh(
    new THREE.BoxGeometry(5.8, 3.45, 4.6),
    palette.woodWarm,
    palette,
    { name: 'Shiba_House_Body' },
  );
  lodge.position.set(0, 0.24 + 1.725, -0.45);
  structure.add(lodge);

  const upperBand = makeInkedMesh(
    new THREE.BoxGeometry(5.92, 0.85, 4.72),
    palette.plaster,
    palette,
  );
  upperBand.position.set(0, 3.35, -0.45);
  structure.add(upperBand);

  // 360-degree dark timber corner pilasters + side & rear framed shoji windows
  for (const sx of [-1, 1]) {
    for (const sz of [-1, 1]) {
      const col = makeInkedMesh(
        new THREE.BoxGeometry(0.26, 3.5, 0.26),
        palette.woodDark,
        palette,
        { subtleEdges: true },
      );
      col.position.set(sx * 2.86, 1.99, -0.45 + sz * 2.26);
      structure.add(col);
    }

    const sideWinFrame = makeInkedMesh(
      new THREE.BoxGeometry(0.14, 1.24, 1.44),
      palette.woodDark,
      palette,
      { subtleEdges: true },
    );
    sideWinFrame.position.set(sx * 2.9, 2.05, -0.45);
    details.add(sideWinFrame);

    const sideWin = makeInkedMesh(
      new THREE.BoxGeometry(0.18, 1.0, 1.2),
      palette.shoji,
      palette,
      { subtleEdges: true },
    );
    sideWin.position.set(sx * 2.91, 2.05, -0.45);
    details.add(sideWin);

    const rearWinFrame = makeInkedMesh(
      new THREE.BoxGeometry(1.34, 1.24, 0.14),
      palette.woodDark,
      palette,
      { subtleEdges: true },
    );
    rearWinFrame.position.set(sx * 1.45, 2.05, -2.75);
    details.add(rearWinFrame);

    const rearWin = makeInkedMesh(
      new THREE.BoxGeometry(1.1, 1.0, 0.18),
      palette.shoji,
      palette,
      { subtleEdges: true },
    );
    rearWin.position.set(sx * 1.45, 2.05, -2.76);
    details.add(rearWin);
  }

  // Animated sliding timber entrance door + glowing workshop interior
  const glow = makeInkedMesh(
    new THREE.BoxGeometry(2.2, 2.15, 0.16),
    palette.lanternGlow,
    palette,
    { noEdges: true },
  );
  glow.position.set(0, 1.38, 1.82);
  structure.add(glow);

  const door = makeInkedMesh(
    new THREE.BoxGeometry(1.55, 2.15, 0.12),
    palette.shoji,
    palette,
    { name: 'Shiba_Door' },
  );
  door.position.set(0, 1.38, 1.92);
  details.add(door);
  piece.animatedShoji.push({ mesh: door, closedX: 0, openOffsetX: 1.05 });

  // Sweeping Rukongai kawara roof
  const houseRoof = createRoofAssembly(palette, {
    baseW: 7.1,
    baseD: 5.8,
    ridgeW: 4.8,
    ridgeD: 0.38,
    height: 2.05,
    eaveFlare: 0.34,
    withGableInfill: true,
    withGoldFinials: false,
    name: 'Shiba_House_Roof',
  });
  houseRoof.position.set(0, 3.72, -0.45);
  roof.add(houseRoof);

  // ICONIC KUKAKU SHIBA ROOFTOP SCULPTURE: Giant twin wooden arms raising a crimson Shiba banner!
  for (const sx of [-1, 1] as const) {
    const forearm = makeInkedMesh(
      new THREE.BoxGeometry(0.62, 3.15, 0.62),
      palette.woodWarm,
      palette,
      { name: 'Shiba_Sculpted_Arm' },
    );
    forearm.position.set(sx * 1.85, 6.95, -0.45);
    forearm.rotation.z = -sx * 0.14;
    roof.add(forearm);

    const wristBand = makeInkedMesh(
      new THREE.BoxGeometry(0.72, 0.36, 0.72),
      palette.lacquerAccent,
      palette,
    );
    wristBand.position.set(sx * 1.65, 8.2, -0.45);
    wristBand.rotation.z = -sx * 0.14;
    roof.add(wristBand);

    const fist = makeInkedMesh(
      new THREE.BoxGeometry(0.78, 0.68, 0.72),
      palette.woodWarm,
      palette,
    );
    fist.position.set(sx * 1.58, 8.75, -0.45);
    roof.add(fist);
  }

  // Timber crossbar pole gripped through both sculpted fists supporting the crimson banner
  const bannerPole = makeInkedMesh(
    new THREE.BoxGeometry(3.85, 0.16, 0.16),
    palette.woodDark,
    palette,
  );
  bannerPole.position.set(0, 8.75, -0.45);
  roof.add(bannerPole);

  const roofBanner = makeInkedMesh(
    new THREE.BoxGeometry(3.15, 1.55, 0.14),
    palette.banner,
    palette,
    { name: 'Shiba_Fireworks_Banner' },
  );
  roofBanner.position.set(0, 7.95, -0.45);
  roof.add(roofBanner);

  // Front yard angled fireworks cannon launch tube mounted on a wheeled timber gun carriage
  const carriageBase = makeInkedMesh(
    new THREE.BoxGeometry(1.05, 0.56, 1.15),
    palette.woodDark,
    palette,
    { name: 'Shiba_Cannon_Carriage' },
  );
  carriageBase.position.set(2.22, 0.52, 2.48);
  details.add(carriageBase);

  for (const sx of [-1, 1]) {
    const wheel = makeInkedMesh(
      new THREE.CylinderGeometry(0.42, 0.42, 0.14, 12),
      palette.woodWarm,
      palette,
    );
    wheel.rotation.z = Math.PI / 2;
    wheel.position.set(2.22 + sx * 0.56, 0.66, 2.48);
    details.add(wheel);

    const hub = makeInkedMesh(
      new THREE.CylinderGeometry(0.14, 0.14, 0.2, 8),
      palette.metalIron,
      palette,
      { subtleEdges: true },
    );
    hub.rotation.z = Math.PI / 2;
    hub.position.set(2.22 + sx * 0.56, 0.66, 2.48);
    details.add(hub);
  }

  const cannon = makeInkedMesh(
    new THREE.CylinderGeometry(0.32, 0.38, 2.35, 10),
    palette.metalIron,
    palette,
    { name: 'Shiba_Fireworks_Cannon' },
  );
  cannon.position.set(2.35, 1.32, 2.55);
  cannon.rotation.z = -0.35;
  cannon.rotation.x = 0.2;
  details.add(cannon);

  for (const [bx, by, bz] of [
    [-2.35, 0.62, 2.65],
    [-1.62, 0.62, 2.72],
    [-2.0, 1.36, 2.68],
  ]) {
    const keg = makeInkedMesh(
      new THREE.CylinderGeometry(0.34, 0.34, 0.76, 10),
      palette.woodDark,
      palette,
    );
    keg.position.set(bx, by, bz);
    details.add(keg);
  }

  // Outer Rukongai hilltop ferns flanking the Shiba yard corners
  addWoodlandFernCluster(details, palette, { x: -3.25, y: 0.24, z: 2.85, scale: 0.8, fronds: 6, seed: 821 });
  addWoodlandFernCluster(details, palette, { x: 3.2, y: 0.24, z: -2.85, scale: 0.85, fronds: 6, seed: 822 });

  return piece;
}

/**
 * 35. RUKONGAI YATAI NOODLE CART & SHRINE (2x1 cells = 8m x 4m, H ~3.8m)
 * Lively street-side Edo wooden soba noodle pushcart with spoked wheels, crimson noren curtains,
 * glowing paper lanterns, wooden dining stools, plus a stone wayside Jizo shrine & stone lantern.
 */
function buildRukongaiSobaCart(palette: SoulSocietyMaterialPalette): BuiltKitPiece {
  const piece = createEmptySoulPiece('rukongaiSobaCart');
  const { foundation, structure, details, roof } = piece.layers;

  const cobble = makeInkedMesh(
    new THREE.BoxGeometry(7.6, 0.16, 3.6),
    palette.stone,
    palette,
    { name: 'Yatai_Cobble_Base' },
  );
  cobble.position.y = 0.08;
  foundation.add(cobble);

  // Wooden Yatai Soba Noodle Pushcart on the left side (x = -1.35)
  const cartBody = makeInkedMesh(
    new THREE.BoxGeometry(2.85, 1.15, 1.48),
    palette.woodWarm,
    palette,
    { name: 'Yatai_Cart_Counter' },
  );
  cartBody.position.set(-1.35, 0.96, -0.15);
  structure.add(cartBody);

  // Four spoked wooden cart wheels (front + rear axle pairs) & broth cauldron / noodle bowls
  for (const wx of [-2.45, -0.25]) {
    for (const wz of [-0.94, 0.64]) {
      const wheel = makeInkedMesh(
        new THREE.CylinderGeometry(0.46, 0.46, 0.14, 12),
        palette.woodDark,
        palette,
      );
      wheel.rotation.x = Math.PI / 2;
      wheel.position.set(wx, 0.62, wz);
      details.add(wheel);

      const hub = makeInkedMesh(
        new THREE.CylinderGeometry(0.12, 0.12, 0.2, 8),
        palette.metalIron,
        palette,
        { subtleEdges: true },
      );
      hub.rotation.x = Math.PI / 2;
      hub.position.set(wx, 0.62, wz);
      details.add(hub);

      for (const rot of [0, Math.PI / 2]) {
        const spoke = makeInkedMesh(
          new THREE.BoxGeometry(0.84, 0.06, 0.16),
          palette.woodWarm,
          palette,
          { noEdges: true },
        );
        spoke.rotation.z = rot;
        spoke.position.set(wx, 0.62, wz);
        details.add(spoke);
      }
    }
    const axle = makeInkedMesh(
      new THREE.BoxGeometry(0.12, 0.12, 1.62),
      palette.metalIron,
      palette,
      { noEdges: true },
    );
    axle.position.set(wx, 0.62, -0.15);
    details.add(axle);
  }

  const cauldron = makeInkedMesh(
    new THREE.CylinderGeometry(0.28, 0.24, 0.34, 10),
    palette.metalIron,
    palette,
    { name: 'Yatai_Broth_Cauldron' },
  );
  cauldron.position.set(-1.95, 1.66, -0.15);
  details.add(cauldron);

  for (const [bx, bz] of [
    [-0.95, 0.18],
    [-0.55, 0.14],
  ]) {
    const bowl = makeInkedMesh(
      new THREE.CylinderGeometry(0.16, 0.1, 0.14, 8),
      palette.plaster,
      palette,
      { subtleEdges: true },
    );
    bowl.position.set(bx, 1.6, bz);
    details.add(bowl);
  }

  // Four corner roof posts + slanted wooden yatai canopy + split crimson noren + anchored chochin lanterns
  for (const sx of [-1, 1] as const) {
    for (const sz of [-1, 1] as const) {
      const post = makeInkedMesh(new THREE.BoxGeometry(0.12, 1.55, 0.12), palette.woodDark, palette);
      post.position.set(-1.35 + sx * 1.32, 2.25, -0.15 + sz * 0.66);
      structure.add(post);
    }
  }

  const cartRoof = makeInkedMesh(
    new THREE.BoxGeometry(3.35, 0.24, 2.05),
    palette.roofTile,
    palette,
    { name: 'Yatai_Canopy' },
  );
  cartRoof.position.set(-1.35, 3.05, -0.15);
  cartRoof.rotation.x = 0.14;
  roof.add(cartRoof);

  for (const nx of [-2.15, -1.35, -0.55]) {
    const noren = makeInkedMesh(new THREE.BoxGeometry(0.68, 0.62, 0.08), palette.banner, palette);
    noren.position.set(nx, 2.52, 0.56);
    details.add(noren);
  }

  for (const lx of [-2.78, 0.08]) {
    const hanger = makeInkedMesh(
      new THREE.CylinderGeometry(0.025, 0.025, 0.34, 6),
      palette.metalIron,
      palette,
      { noEdges: true },
    );
    hanger.position.set(lx, 2.95, 0.58);
    details.add(hanger);

    const lantern = makeInkedMesh(
      new THREE.CylinderGeometry(0.18, 0.18, 0.44, 8),
      palette.lanternGlow,
      palette,
      { subtleEdges: true },
    );
    lantern.position.set(lx, 2.62, 0.58);
    details.add(lantern);
  }

  // Three wooden diner stools in front of the noodle counter
  for (const sx of [-2.15, -1.35, -0.55]) {
    const stool = makeInkedMesh(
      new THREE.CylinderGeometry(0.22, 0.24, 0.48, 8),
      palette.woodDark,
      palette,
    );
    stool.position.set(sx, 0.4, 1.12);
    details.add(stool);
  }

  // Wayside stone Jizo shrine & mossy stone lantern on the right side (x = 2.25)
  const shrineBase = makeInkedMesh(
    new THREE.BoxGeometry(1.75, 0.45, 1.55),
    palette.stoneDark,
    palette,
  );
  shrineBase.position.set(2.25, 0.38, -0.25);
  foundation.add(shrineBase);

  const shrineBox = makeInkedMesh(
    new THREE.BoxGeometry(1.15, 1.35, 1.05),
    palette.woodWarm,
    palette,
    { name: 'Wayside_Jizo_Shrine' },
  );
  shrineBox.position.set(2.25, 1.28, -0.25);
  structure.add(shrineBox);

  const shrineRoof = makeInkedMesh(
    new THREE.ConeGeometry(1.22, 0.85, 4),
    palette.roofTile,
    palette,
  );
  shrineRoof.rotation.y = Math.PI / 4;
  shrineRoof.position.set(2.25, 2.35, -0.25);
  roof.add(shrineRoof);

  return piece;
}

/**
 * 36. SHINIGAMI ARCHERY & KIDO RANGE (2x2 cells = 8m x 8m, H ~5.2m)
 * Open-air Soul Society sword, archery & Kido training courtyard featuring timber weapon racks,
 * straw tameshigiri cutting posts, painted bullseye targets under a roofed backstop,
 * and glowing cyan Kido practice rune circles inlaid on the dirt ground.
 */
function buildKidoTrainingYard(palette: SoulSocietyMaterialPalette): BuiltKitPiece {
  const piece = createEmptySoulPiece('kidoTrainingYard');
  const { foundation, structure, details, roof } = piece.layers;

  const ground = makeInkedMesh(
    new THREE.BoxGeometry(7.6, 0.18, 7.6),
    palette.stone,
    palette,
    { name: 'KidoRange_Ground' },
  );
  ground.position.y = 0.09;
  foundation.add(ground);

  // Rear roofed timber target backstop gallery (z = -2.35)
  const backWall = makeInkedMesh(
    new THREE.BoxGeometry(6.6, 2.65, 0.32),
    palette.woodDark,
    palette,
    { name: 'KidoRange_Backstop' },
  );
  backWall.position.set(0, 0.18 + 1.325, -2.65);
  structure.add(backWall);

  for (const px of [-3.1, 0, 3.1]) {
    const post = makeInkedMesh(new THREE.BoxGeometry(0.24, 2.85, 0.24), palette.woodDark, palette);
    post.position.set(px, 1.6, -1.45);
    structure.add(post);
  }

  const shelterRoof = makeInkedMesh(
    new THREE.BoxGeometry(7.2, 0.26, 2.25),
    palette.roofTile,
    palette,
    { name: 'KidoRange_Roof' },
  );
  shelterRoof.position.set(0, 3.12, -2.05);
  shelterRoof.rotation.x = 0.16;
  roof.add(shelterRoof);

  // Three concentric bullseye archery/Kido targets mounted flush on backstop & grounded posts
  for (const tx of [-2.1, 0, 2.1]) {
    const targetPost = makeInkedMesh(
      new THREE.BoxGeometry(0.14, 1.5, 0.14),
      palette.woodDark,
      palette,
    );
    targetPost.position.set(tx, 0.88, -2.44);
    details.add(targetPost);

    const outer = makeInkedMesh(
      new THREE.CylinderGeometry(0.68, 0.68, 0.14, 16),
      palette.plaster,
      palette,
    );
    outer.rotation.x = Math.PI / 2;
    outer.position.set(tx, 1.55, -2.42);
    details.add(outer);

    const bullseye = makeInkedMesh(
      new THREE.CylinderGeometry(0.32, 0.32, 0.18, 14),
      palette.lacquerAccent,
      palette,
      { subtleEdges: true },
    );
    bullseye.rotation.x = Math.PI / 2;
    bullseye.position.set(tx, 1.55, -2.4);
    details.add(bullseye);
  }

  // Glowing cyan Kido magic practice rune ring in the center yard
  const runeRing = makeInkedMesh(
    new THREE.TorusGeometry(1.45, 0.08, 6, 24),
    palette.huecoReishiCyan,
    palette,
    { name: 'Kido_Rune_Circle', noEdges: true },
  );
  runeRing.rotation.x = Math.PI / 2;
  runeRing.position.set(0, 0.22, 0.95);
  details.add(runeRing);

  // Straw tameshigiri sword-cutting practice posts & timber bokken rack
  for (const [sx, sz] of [
    [-2.55, 1.55],
    [2.55, 1.55],
  ]) {
    const basePost = makeInkedMesh(new THREE.BoxGeometry(0.55, 0.18, 0.55), palette.woodDark, palette);
    basePost.position.set(sx, 0.27, sz);
    details.add(basePost);

    const straw = makeInkedMesh(
      new THREE.CylinderGeometry(0.18, 0.2, 1.45, 10),
      palette.woodWarm,
      palette,
    );
    straw.position.set(sx, 1.08, sz);
    details.add(straw);
  }

  const rack = makeInkedMesh(
    new THREE.BoxGeometry(1.85, 1.25, 0.36),
    palette.woodDark,
    palette,
    { name: 'Wooden_Sword_Rack' },
  );
  rack.position.set(-2.65, 0.8, -0.35);
  rack.rotation.y = Math.PI / 2;
  details.add(rack);

  return piece;
}

/**
 * 37. KUCHIKI CLAN KOI GARDEN GATE (3x2 cells = 12m x 8m, H ~7.4m)
 * Byakuya Kuchiki's noble estate entrance featuring a grand Kawara-roofed gatehouse with
 * animated twin lacquer doors, flanking white shikkui walls, a sunken turquoise koi pond with
 * vermilion arched garden bridge, carved stone lantern, and an overhanging AAAA anime sakura tree.
 */
function buildKuchikiManorGate(palette: SoulSocietyMaterialPalette): BuiltKitPiece {
  const piece = createEmptySoulPiece('kuchikiManorGate');
  const { foundation, structure, details, roof } = piece.layers;

  // Noble stone courtyard paving with recessed koi garden pond on the right wing
  const leftCourtyard = makeInkedMesh(
    new THREE.BoxGeometry(6.6, 0.24, 7.6),
    palette.stone,
    palette,
    { name: 'Kuchiki_Courtyard_Slab' },
  );
  leftCourtyard.position.set(-2.5, 0.12, 0);
  foundation.add(leftCourtyard);

  // Sunken turquoise koi pond + raised stone curb rim on right half (x = +0.8..+5.8)
  const pondWater = makeInkedMesh(
    new THREE.BoxGeometry(4.75, 0.14, 6.8),
    palette.water,
    palette,
    { name: 'Kuchiki_Koi_Pond', noEdges: true },
  );
  pondWater.position.set(3.25, 0.1, 0);
  foundation.add(pondWater);

  for (const [cx, cz, cw, cd] of [
    [3.25, -3.55, 5.1, 0.42],
    [3.25, 3.55, 5.1, 0.42],
    [5.62, 0, 0.42, 7.5],
  ] as const) {
    const rim = makeInkedMesh(new THREE.BoxGeometry(cw, 0.34, cd), palette.stoneDark, palette);
    rim.position.set(cx, 0.17, cz);
    foundation.add(rim);
  }

  // Graceful vermilion arched wooden garden footbridge spanning the koi pond
  for (let s = 0; s < 5; s++) {
    const t = (s - 2) / 2;
    const plank = makeInkedMesh(
      new THREE.BoxGeometry(0.86, 0.14, 1.85),
      palette.woodWarm,
      palette,
    );
    plank.position.set(3.25 + t * 1.45, 0.34 + (1 - t * t) * 0.42, 0.85);
    plank.rotation.z = -t * 0.24;
    details.add(plank);
  }
  for (const rz of [0.02, 1.68]) {
    for (const px of [1.65, 3.25, 4.85]) {
      const post = makeInkedMesh(
        new THREE.BoxGeometry(0.14, 0.96, 0.14),
        palette.lacquerAccent,
        palette,
      );
      post.position.set(px, 0.72 + (px === 3.25 ? 0.36 : 0), rz);
      details.add(post);
    }
    const rail = makeInkedMesh(
      new THREE.BoxGeometry(3.35, 0.12, 0.12),
      palette.lacquerAccent,
      palette,
    );
    rail.position.set(3.25, 1.38, rz);
    details.add(rail);
  }

  // Ornamental Kuchiki clan gatehouse on left half (x = -2.55, z = 0.2)
  for (const sx of [-1, 1] as const) {
    const wingWall = makeInkedMesh(
      new THREE.BoxGeometry(1.45, 3.25, 0.62),
      palette.plaster,
      palette,
      { name: 'Kuchiki_Gate_WingWall' },
    );
    wingWall.position.set(-2.55 + sx * 2.25, 0.24 + 1.625, 0.2);
    structure.add(wingWall);

    const pillar = createTimberPillar(palette, 3.85, 0.22, palette.woodDark, true);
    pillar.position.set(-2.55 + sx * 1.45, 0.24, 0.2);
    structure.add(pillar);

    // Animated swinging noble crimson-lacquer gate doors
    const pivot = new THREE.Group();
    pivot.position.set(-2.55 + sx * 1.35, 0.24, 0.2);
    const doorLeaf = makeInkedMesh(
      new THREE.BoxGeometry(1.32, 3.05, 0.16),
      palette.lacquerAccent,
      palette,
      { name: `Kuchiki_Gate_Leaf_${sx > 0 ? 'R' : 'L'}` },
    );
    doorLeaf.position.set(-sx * 0.66, 1.54, 0);
    pivot.add(doorLeaf);

    const goldStud = makeInkedMesh(
      new THREE.BoxGeometry(0.32, 0.32, 0.22),
      palette.metalGold,
      palette,
      { subtleEdges: true },
    );
    goldStud.position.set(-sx * 0.48, 2.05, 0);
    pivot.add(goldStud);

    details.add(pivot);
    piece.animatedGates.push({ pivot, sign: sx, maxAngle: 1.25 });
  }

  // Heavy gatehouse lintel beam + golden Kuchiki noble crest plaque
  const lintel = makeInkedMesh(
    new THREE.BoxGeometry(6.1, 0.36, 0.72),
    palette.woodDark,
    palette,
    { name: 'Kuchiki_Gate_Lintel' },
  );
  lintel.position.set(-2.55, 3.92, 0.2);
  structure.add(lintel);

  const crestPlaque = makeInkedMesh(
    new THREE.BoxGeometry(0.95, 0.62, 0.14),
    palette.metalGold,
    palette,
    { name: 'Kuchiki_Gold_Crest' },
  );
  crestPlaque.position.set(-2.55, 3.72, 0.62);
  details.add(crestPlaque);

  const gateRoof = createRoofAssembly(palette, {
    baseW: 7.4,
    baseD: 3.6,
    ridgeW: 5.2,
    ridgeD: 0.38,
    height: 1.95,
    eaveFlare: 0.34,
    withGableInfill: true,
    withGoldFinials: true,
    name: 'Kuchiki_Gate_Roof',
  });
  gateRoof.position.set(-2.55, 4.08, 0.2);
  roof.add(gateRoof);

  // Carved stone garden lantern beside the pond bank
  const lanternBase = makeInkedMesh(
    new THREE.CylinderGeometry(0.24, 0.34, 1.15, 6),
    palette.stoneDark,
    palette,
  );
  lanternBase.position.set(1.25, 0.8, -2.35);
  details.add(lanternBase);

  const lanternBox = makeInkedMesh(
    new THREE.BoxGeometry(0.42, 0.42, 0.42),
    palette.lanternGlow,
    palette,
  );
  lanternBox.position.set(1.25, 1.56, -2.35);
  details.add(lanternBox);

  const lanternRoof = makeInkedMesh(
    new THREE.ConeGeometry(0.55, 0.38, 6),
    palette.stoneDark,
    palette,
  );
  lanternRoof.position.set(1.25, 1.95, -2.35);
  details.add(lanternRoof);

  // Carved octagonal stone pond planter island grounding the overhanging Spirit Sakura Tree
  const sakuraIsland = makeInkedMesh(
    new THREE.CylinderGeometry(1.18, 1.34, 0.44, 8),
    palette.stone,
    palette,
    { name: 'Kuchiki_Sakura_Island' },
  );
  sakuraIsland.position.set(3.55, 0.22, -2.05);
  foundation.add(sakuraIsland);

  const sakuraSoil = makeInkedMesh(
    new THREE.CylinderGeometry(1.04, 1.04, 0.46, 8),
    palette.woodDark,
    palette,
    { noEdges: true },
  );
  sakuraSoil.position.set(3.55, 0.23, -2.05);
  foundation.add(sakuraSoil);

  const sStruct = new THREE.Group();
  const sRoof = new THREE.Group();
  const sDetails = new THREE.Group();
  for (const g of [sStruct, sRoof, sDetails]) {
    g.position.set(3.55, 0.12, -2.05);
    g.scale.setScalar(0.76);
  }
  addAnimeSakuraTree(sStruct, sRoof, sDetails, palette);
  structure.add(sStruct);
  roof.add(sRoof);
  details.add(sDetails);

  return piece;
}

/**
 * 38. SQUAD 2 MAGGOT'S NEST DETENTION KEEP (3x2 cells = 12m x 8m, H ~9.2m)
 * Fortified Second Division underground-access prison keep with heavy battered ishigaki stone
 * foundation, thick shikkui walls with iron-barred windows, twin corner watch turrets,
 * animated iron-studded fortress doors, glowing warning braziers, and sweeping kawara roofs.
 */
function buildMaggotsNest(palette: SoulSocietyMaterialPalette): BuiltKitPiece {
  const piece = createEmptySoulPiece('maggotsNest');
  const { foundation, structure, details, roof } = piece.layers;

  const plinth = createIshigakiPlinth(palette, 11.4, 7.4, 1.45, 0.34, 'MaggotsNest_Fortress_Base');
  foundation.add(plinth);

  // Recessed stone entrance stairs climbing to the iron prison gate
  for (let i = 0; i < 4; i++) {
    const step = makeInkedMesh(
      new THREE.BoxGeometry(3.2, 0.32, 0.42),
      palette.stoneDark,
      palette,
    );
    step.position.set(0, 0.16 + i * 0.32, 3.85 - i * 0.3);
    foundation.add(step);
  }

  // Heavy central detention fortress block
  const keepBody = makeInkedMesh(
    new THREE.BoxGeometry(7.2, 4.45, 5.1),
    palette.plaster,
    palette,
    { name: 'MaggotsNest_Main_Keep' },
  );
  keepBody.position.set(0, 1.45 + 2.225, -0.35);
  structure.add(keepBody);

  // Dark fortified timber-and-iron lower wainscoting band
  const armorBand = makeInkedMesh(
    new THREE.BoxGeometry(7.32, 1.25, 5.22),
    palette.woodDark,
    palette,
  );
  armorBand.position.set(0, 1.45 + 0.625, -0.35);
  structure.add(armorBand);

  // Animated heavy iron-studded double fortress gate doors
  const gateRecess = makeInkedMesh(
    new THREE.BoxGeometry(2.65, 2.75, 0.22),
    palette.metalIron,
    palette,
    { noEdges: true },
  );
  gateRecess.position.set(0, 2.82, 2.18);
  structure.add(gateRecess);

  for (const sx of [-1, 1] as const) {
    const pivot = new THREE.Group();
    pivot.position.set(sx * 1.25, 1.45, 2.3);
    const door = makeInkedMesh(
      new THREE.BoxGeometry(1.22, 2.68, 0.16),
      palette.metalIron,
      palette,
      { name: `MaggotsNest_IronGate_${sx > 0 ? 'R' : 'L'}` },
    );
    door.position.set(-sx * 0.61, 1.34, 0);
    pivot.add(door);

    // Iron cross-straps on gate leaves
    for (const sy of [0.65, 1.95]) {
      const strap = makeInkedMesh(
        new THREE.BoxGeometry(1.16, 0.14, 0.22),
        palette.roofRidge,
        palette,
        { subtleEdges: true },
      );
      strap.position.set(-sx * 0.61, sy, 0);
      pivot.add(strap);
    }
    details.add(pivot);
    piece.animatedGates.push({ pivot, sign: sx, maxAngle: 1.2 });
  }

  // Iron-barred detention cell windows across front & rear upper facade + corner iron pilasters
  for (const sx of [-1, 1]) {
    for (const sz of [-1, 1]) {
      const keepCol = makeInkedMesh(
        new THREE.BoxGeometry(0.28, 4.46, 0.28),
        palette.metalIron,
        palette,
        { subtleEdges: true },
      );
      keepCol.position.set(sx * 3.55, 1.45 + 2.225, -0.35 + sz * 2.5);
      structure.add(keepCol);
    }
  }

  for (const wx of [-2.2, 0, 2.2]) {
    for (const wz of [2.22, -2.92]) {
      const winBg = makeInkedMesh(
        new THREE.BoxGeometry(1.15, 0.85, 0.14),
        palette.roofRidge,
        palette,
      );
      winBg.position.set(wx, 4.78, wz);
      details.add(winBg);

      for (let b = -2; b <= 2; b++) {
        const bar = makeInkedMesh(
          new THREE.BoxGeometry(0.06, 0.85, 0.18),
          palette.metalIron,
          palette,
          { noEdges: true },
        );
        bar.position.set(wx + b * 0.2, 4.78, wz + (wz > 0 ? 0.02 : -0.02));
        details.add(bar);
      }
    }
  }

  // Twin fortified corner watch turrets flanking the main keep
  for (const sx of [-1, 1] as const) {
    const turret = makeInkedMesh(
      new THREE.BoxGeometry(2.4, 5.25, 2.4),
      palette.plaster,
      palette,
      { name: `MaggotsNest_Turret_${sx > 0 ? 'R' : 'L'}` },
    );
    turret.position.set(sx * 4.25, 1.45 + 2.625, 0.45);
    structure.add(turret);

    for (const tx of [-1, 1]) {
      for (const tz of [-1, 1]) {
        const tCol = makeInkedMesh(
          new THREE.BoxGeometry(0.22, 5.26, 0.22),
          palette.woodDark,
          palette,
          { subtleEdges: true },
        );
        tCol.position.set(sx * 4.25 + tx * 1.16, 1.45 + 2.625, 0.45 + tz * 1.16);
        structure.add(tCol);
      }
    }

    const turretSlitF = makeInkedMesh(
      new THREE.BoxGeometry(0.65, 0.92, 0.14),
      palette.roofRidge,
      palette,
    );
    turretSlitF.position.set(sx * 4.25, 4.85, 1.66);
    details.add(turretSlitF);

    const turretSlitS = makeInkedMesh(
      new THREE.BoxGeometry(0.14, 0.92, 0.65),
      palette.roofRidge,
      palette,
    );
    turretSlitS.position.set(sx * 5.46, 4.85, 0.45);
    details.add(turretSlitS);

    const turretRoof = createRoofAssembly(palette, {
      baseW: 3.3,
      baseD: 3.3,
      ridgeW: 0.45,
      ridgeD: 0.45,
      height: 1.45,
      eaveFlare: 0.24,
      withGoldFinials: false,
      name: `MaggotsNest_TurretRoof_${sx > 0 ? 'R' : 'L'}`,
    });
    turretRoof.position.set(sx * 4.25, 6.68, 0.45);
    roof.add(turretRoof);

    // Grounded iron warning braziers flanking the fortress staircase
    const stand = makeInkedMesh(
      new THREE.CylinderGeometry(0.24, 0.34, 0.78, 6),
      palette.metalIron,
      palette,
    );
    stand.position.set(sx * 2.15, 1.45 + 0.39, 3.05);
    details.add(stand);

    const glow = makeInkedMesh(
      new THREE.OctahedronGeometry(0.3, 0),
      palette.lanternGlow,
      palette,
      { subtleEdges: true },
    );
    glow.position.set(sx * 2.15, 1.45 + 0.96, 3.05);
    details.add(glow);
  }

  // Sweeping main detention keep kawara roof
  const mainRoof = createRoofAssembly(palette, {
    baseW: 9.0,
    baseD: 6.8,
    ridgeW: 5.8,
    ridgeD: 0.44,
    height: 2.45,
    eaveFlare: 0.36,
    withGableInfill: true,
    withGoldFinials: false,
    name: 'MaggotsNest_Main_Roof',
  });
  mainRoof.position.set(0, 5.88, -0.35);
  roof.add(mainRoof);

  return piece;
}

/**
 * 39. SEIREITEI GREAT BELL PAVILION (2x2 cells = 8m x 8m, H ~8.6m)
 * Iconic open-sided Japanese Shoro temple bell tower on a stepped ishigaki podium,
 * battered dark-cedar columns, sweeping gold-finial Kawara roof, massive suspended bronze
 * temple bell (Bonsho), hanging wooden striker log (Shumoku), and stone garden lantern.
 */
function buildSeireiteiBellShrine(palette: SoulSocietyMaterialPalette): BuiltKitPiece {
  const piece = createEmptySoulPiece('seireiteiBellShrine');
  const { foundation, structure, details, roof } = piece.layers;

  const podium = createIshigakiPlinth(palette, 6.8, 6.8, 1.35, 0.38, 'BellTower_Stone_Podium');
  foundation.add(podium);

  // Front stone access steps
  for (let i = 0; i < 4; i++) {
    const step = makeInkedMesh(
      new THREE.BoxGeometry(2.3, 0.28, 0.42),
      palette.stone,
      palette,
    );
    step.position.set(0, 0.14 + i * 0.28, 3.55 - i * 0.28);
    foundation.add(step);
  }

  // Timber deck & perimeter red lacquer railing
  const deck = makeInkedMesh(
    new THREE.BoxGeometry(5.9, 0.2, 5.9),
    palette.woodWarm,
    palette,
  );
  deck.position.y = 1.45;
  foundation.add(deck);

  // Four stout corner timber pillars supporting heavy upper crossbeams
  for (const sx of [-1, 1] as const) {
    for (const sz of [-1, 1] as const) {
      const col = createTimberPillar(palette, 4.15, 0.24, palette.woodDark);
      col.position.set(sx * 2.15, 1.55, sz * 2.15);
      structure.add(col);
    }
  }

  // Upper perimeter tie beams & central bell-suspension crossbeam
  for (const sz of [-2.15, 2.15]) {
    const beamX = makeInkedMesh(
      new THREE.BoxGeometry(4.8, 0.32, 0.32),
      palette.woodDark,
      palette,
    );
    beamX.position.set(0, 5.58, sz);
    structure.add(beamX);
  }
  for (const sx of [-2.15, 2.15]) {
    const beamZ = makeInkedMesh(
      new THREE.BoxGeometry(0.32, 0.32, 4.8),
      palette.woodDark,
      palette,
    );
    beamZ.position.set(sx, 5.58, 0);
    structure.add(beamZ);
  }

  const bellBeam = makeInkedMesh(
    new THREE.BoxGeometry(4.6, 0.36, 0.36),
    palette.woodDark,
    palette,
    { name: 'Bell_Support_Beam' },
  );
  bellBeam.position.set(0, 5.42, 0);
  structure.add(bellBeam);

  // Colossal suspended Bronze Bonsho Temple Bell anchored cleanly to bellBeam!
  const hook = makeInkedMesh(
    new THREE.CylinderGeometry(0.12, 0.14, 0.72, 8),
    palette.metalGold,
    palette,
  );
  hook.position.set(0, 5.02, 0);
  details.add(hook);

  const bellCrown = makeInkedMesh(
    new THREE.SphereGeometry(0.86, 12, 8, 0, Math.PI * 2, 0, Math.PI * 0.5),
    palette.metalGold,
    palette,
    { subtleEdges: true },
  );
  bellCrown.position.set(0, 4.3, 0);
  details.add(bellCrown);

  const bellBody = makeInkedMesh(
    new THREE.CylinderGeometry(0.86, 1.06, 1.85, 14),
    palette.metalGold,
    palette,
    { name: 'Seireitei_Great_Bonsho_Bell', edgeAngle: 28 },
  );
  bellBody.position.set(0, 3.38, 0);
  details.add(bellBody);

  const bellLip = makeInkedMesh(
    new THREE.TorusGeometry(1.06, 0.08, 6, 16),
    palette.woodDark,
    palette,
    { noEdges: true },
  );
  bellLip.rotation.x = Math.PI / 2;
  bellLip.position.set(0, 2.48, 0);
  details.add(bellLip);

  // Suspended wooden striker log (Shumoku) hanging from twin iron ropes on right side
  const striker = makeInkedMesh(
    new THREE.CylinderGeometry(0.14, 0.16, 2.45, 8),
    palette.woodWarm,
    palette,
    { name: 'Bell_Striker_Log' },
  );
  striker.rotation.z = Math.PI / 2;
  striker.position.set(2.35, 3.05, 0);
  details.add(striker);

  for (const rx of [1.65, 2.95]) {
    const rope = makeInkedMesh(
      new THREE.CylinderGeometry(0.03, 0.03, 2.48, 6),
      palette.metalIron,
      palette,
      { noEdges: true },
    );
    rope.position.set(rx, 4.3, 0);
    details.add(rope);
  }

  // Sweeping gold-finial kawara belfry roof seated flush onto the beams
  const bellRoof = createRoofAssembly(palette, {
    baseW: 7.4,
    baseD: 7.4,
    ridgeW: 3.4,
    ridgeD: 0.42,
    height: 2.55,
    eaveFlare: 0.42,
    withGableInfill: true,
    withGoldFinials: true,
    name: 'BellTower_Kawara_Roof',
  });
  bellRoof.position.y = 5.68;
  roof.add(bellRoof);

  return piece;
}

/**
 * 40. RUKONGAI CANAL PIER & BOAT (2x1 cells = 8m x 4m, H ~3.4m)
 * Edo timber canal boat landing jutting over shimmering Soul Society water with stone embankment,
 * wooden dock pilings, glowing harbor lantern post, and moored bamboo-canopy wooden river skiff!
 */
function buildRukongaiBridgeShrine(palette: SoulSocietyMaterialPalette): BuiltKitPiece {
  const piece = createEmptySoulPiece('rukongaiBridgeShrine');
  const { foundation, structure, details, roof } = piece.layers;

  // Canal water basin matching standard Seireitei canal dimensions
  const water = makeInkedMesh(
    new THREE.BoxGeometry(7.96, 0.14, 3.96),
    palette.water,
    palette,
    { name: 'Pier_Canal_Water', noEdges: true },
  );
  water.position.y = 0.07;
  foundation.add(water);

  // Rear stone canal embankment wall along -Z edge
  const embankment = makeInkedMesh(
    new THREE.BoxGeometry(7.96, 0.78, 1.05),
    palette.stone,
    palette,
    { name: 'Pier_Stone_Embankment' },
  );
  embankment.position.set(0, 0.39, -1.46);
  foundation.add(embankment);

  // Wooden Edo landing pier extending out on left half (x = -1.75)
  const pierDeck = makeInkedMesh(
    new THREE.BoxGeometry(3.45, 0.18, 2.35),
    palette.woodWarm,
    palette,
    { name: 'Rukongai_Timber_Pier' },
  );
  pierDeck.position.set(-1.75, 0.72, -0.08);
  structure.add(pierDeck);

  for (const px of [-3.25, -1.75, -0.25]) {
    for (const pz of [-0.95, 0.95]) {
      const piling = makeInkedMesh(
        new THREE.CylinderGeometry(0.11, 0.13, 1.35, 8),
        palette.woodDark,
        palette,
      );
      piling.position.set(px, 0.68, pz);
      structure.add(piling);
    }
  }

  // Harbor wooden lamp post with hanging warm paper lantern at pier corner
  const lampPost = makeInkedMesh(
    new THREE.BoxGeometry(0.16, 2.65, 0.16),
    palette.woodDark,
    palette,
  );
  lampPost.position.set(-0.25, 2.04, -0.95);
  structure.add(lampPost);

  const lampArm = makeInkedMesh(
    new THREE.BoxGeometry(0.72, 0.12, 0.12),
    palette.woodDark,
    palette,
  );
  lampArm.position.set(0.08, 3.24, -0.95);
  roof.add(lampArm);

  const lampRod = makeInkedMesh(
    new THREE.CylinderGeometry(0.024, 0.024, 0.28, 6),
    palette.metalIron,
    palette,
    { noEdges: true },
  );
  lampRod.position.set(0.35, 3.06, -0.95);
  details.add(lampRod);

  const lampGlobe = makeInkedMesh(
    new THREE.CylinderGeometry(0.18, 0.18, 0.42, 8),
    palette.lanternGlow,
    palette,
  );
  lampGlobe.position.set(0.35, 2.74, -0.95);
  details.add(lampGlobe);

  // Moored Edo wooden river skiff boat floating beside the pier on the right (x = +1.85, z = +0.55)
  const bx = 1.85;
  const bz = 0.55;
  const hullMid = makeInkedMesh(
    new THREE.BoxGeometry(2.35, 0.42, 1.18),
    palette.woodWarm,
    palette,
    { name: 'Rukongai_River_Boat_Hull' },
  );
  hullMid.position.set(bx, 0.3, bz);
  details.add(hullMid);

  for (const sx of [-1, 1] as const) {
    const bowStep1 = makeInkedMesh(
      new THREE.BoxGeometry(0.56, 0.4, 0.92),
      palette.woodDark,
      palette,
    );
    bowStep1.position.set(bx + sx * 1.42, 0.33, bz);
    details.add(bowStep1);

    const bowTip = makeInkedMesh(
      new THREE.BoxGeometry(0.46, 0.36, 0.54),
      palette.woodDark,
      palette,
    );
    bowTip.position.set(bx + sx * 1.88, 0.4, bz);
    bowTip.rotation.z = sx * 0.16;
    details.add(bowTip);
  }

  // Boat arched bamboo-mat passenger canopy + 4 slim struts
  for (const sx of [-0.72, 0.72]) {
    for (const sz of [-0.46, 0.46]) {
      const strut = makeInkedMesh(
        new THREE.CylinderGeometry(0.04, 0.04, 0.96, 6),
        palette.woodDark,
        palette,
        { noEdges: true },
      );
      strut.position.set(bx + sx, 0.92, bz + sz);
      details.add(strut);
    }
  }
  const boatCanopy = makeInkedMesh(
    new THREE.CylinderGeometry(0.64, 0.64, 1.65, 8, 1, false, 0, Math.PI),
    palette.plaster,
    palette,
    { name: 'Rukongai_Boat_Canopy' },
  );
  boatCanopy.rotation.set(0, 0, Math.PI / 2);
  boatCanopy.position.set(bx, 0.95, bz);
  roof.add(boatCanopy);

  return piece;
}

/**
 * 41. DISTRICT NOTICEBOARD & CASKS (1x1 cell = 4m x 4m, H ~3.1m)
 * Roofed Edo cedar kōsatsuba bulletin board covered in sealed parchment notices,
 * stacked straw-bound sake barrels, water buckets, and a standing street lantern.
 */
function buildRukongaiBulletinPlaza(palette: SoulSocietyMaterialPalette): BuiltKitPiece {
  const piece = createEmptySoulPiece('rukongaiBulletinPlaza');
  const { foundation, structure, details, roof } = piece.layers;

  const pad = makeInkedMesh(
    new THREE.BoxGeometry(3.72, 0.14, 3.72),
    palette.stoneDark,
    palette,
    { name: 'BulletinPlaza_StonePad' },
  );
  pad.position.y = 0.07;
  foundation.add(pad);

  const innerPad = makeInkedMesh(
    new THREE.BoxGeometry(3.26, 0.06, 3.26),
    palette.stone,
    palette,
    { subtleEdges: true },
  );
  innerPad.position.y = 0.17;
  foundation.add(innerPad);

  // Kōsatsuba roofed cedar noticeboard (centered around x = -0.35, z = -0.65)
  const bx = -0.35;
  const bz = -0.65;
  for (const sx of [-1.05, 1.05]) {
    const baseStone = makeInkedMesh(
      new THREE.BoxGeometry(0.32, 0.24, 0.32),
      palette.stone,
      palette,
    );
    baseStone.position.set(bx + sx, 0.32, bz);
    foundation.add(baseStone);

    const post = makeInkedMesh(
      new THREE.BoxGeometry(0.18, 2.08, 0.18),
      palette.woodDark,
      palette,
      { name: 'Noticeboard_Post' },
    );
    post.position.set(bx + sx, 0.44 + 1.04, bz);
    structure.add(post);

    // Side foot brace skids
    const skid = makeInkedMesh(
      new THREE.BoxGeometry(0.16, 0.16, 0.78),
      palette.woodDark,
      palette,
    );
    skid.position.set(bx + sx, 0.28, bz);
    foundation.add(skid);
  }

  const boardBack = makeInkedMesh(
    new THREE.BoxGeometry(1.98, 1.24, 0.14),
    palette.woodWarm,
    palette,
    { name: 'Noticeboard_Panel' },
  );
  boardBack.position.set(bx, 1.56, bz);
  structure.add(boardBack);

  for (const ry of [0.92, 2.2]) {
    const rail = makeInkedMesh(
      new THREE.BoxGeometry(2.26, 0.12, 0.22),
      palette.woodDark,
      palette,
    );
    rail.position.set(bx, ry, bz);
    structure.add(rail);
  }

  // Three parchment bounty / district notices with crimson seals
  for (let i = 0; i < 3; i++) {
    const nx = bx + (i - 1) * 0.58;
    const ny = 1.56 + (i === 1 ? 0.04 : -0.02);
    const paper = makeInkedMesh(
      new THREE.BoxGeometry(0.46, 0.72, 0.05),
      palette.plaster,
      palette,
      { name: `Notice_Sheet_${i + 1}`, subtleEdges: true },
    );
    paper.position.set(nx, ny, bz + 0.08);
    details.add(paper);

    const seal = makeInkedMesh(
      new THREE.BoxGeometry(0.14, 0.12, 0.03),
      palette.lacquerAccent,
      palette,
      { noEdges: true },
    );
    seal.position.set(nx + 0.1, ny - 0.22, bz + 0.11);
    details.add(seal);

    const inkBar = makeInkedMesh(
      new THREE.BoxGeometry(0.32, 0.06, 0.03),
      palette.woodDark,
      palette,
      { noEdges: true },
    );
    inkBar.position.set(nx, ny + 0.2, bz + 0.11);
    details.add(inkBar);
  }

  // Proportional pitched kawara noticeboard canopy roof resting squarely atop posts (y = 2.38)
  const canopyRoof = createRoofAssembly(palette, {
    baseW: 2.68,
    baseD: 1.38,
    ridgeW: 2.34,
    ridgeD: 0.2,
    height: 0.56,
    eaveFlare: 0.12,
    isSkirt: true,
    name: 'Noticeboard_Kawara_Roof',
  });
  canopyRoof.position.set(bx, 2.38, bz);
  roof.add(canopyRoof);

  const boardRidge = makeInkedMesh(
    new THREE.BoxGeometry(2.42, 0.14, 0.22),
    palette.roofRidge,
    palette,
    { name: 'Noticeboard_Roof_Ridge' },
  );
  boardRidge.position.set(bx, 2.96, bz);
  roof.add(boardRidge);

  // Stacked Edo sakadaru sake barrels on right-front corner (x = +0.85, z = +0.62)
  const barrelSpots: Array<[number, number, number, number, number]> = [
    [0.98, 0.56, 0.55, 0.36, 0.72],
    [0.24, 0.56, 0.85, 0.35, 0.72],
    [0.62, 1.24, 0.68, 0.32, 0.64],
  ];
  barrelSpots.forEach(([cx, cy, cz, r, h], idx) => {
    const barrel = makeInkedMesh(
      new THREE.CylinderGeometry(r, r * 0.96, h, 10),
      palette.woodWarm,
      palette,
      { name: `Sake_Barrel_${idx + 1}` },
    );
    barrel.position.set(cx, cy, cz);
    details.add(barrel);

    for (const hoopY of [-h * 0.28, h * 0.28]) {
      const hoop = makeInkedMesh(
        new THREE.CylinderGeometry(r * 1.03, r * 1.03, 0.07, 10),
        palette.woodDark,
        palette,
        { subtleEdges: true },
      );
      hoop.position.set(cx, cy + hoopY, cz);
      details.add(hoop);
    }

    const label = makeInkedMesh(
      new THREE.BoxGeometry(r * 0.95, h * 0.44, 0.08),
      palette.plaster,
      palette,
      { subtleEdges: true },
    );
    label.position.set(cx, cy, cz + r * 0.92);
    details.add(label);
  });

  // Wooden water bucket & standing street post lantern on left-front
  const bucket = makeInkedMesh(
    new THREE.CylinderGeometry(0.28, 0.22, 0.38, 10),
    palette.woodWarm,
    palette,
  );
  bucket.position.set(-1.18, 0.39, 0.92);
  details.add(bucket);

  const bucketWater = makeInkedMesh(
    new THREE.CylinderGeometry(0.24, 0.24, 0.04, 10),
    palette.water,
    palette,
    { noEdges: true },
  );
  bucketWater.position.set(-1.18, 0.55, 0.92);
  details.add(bucketWater);

  const lampPost = makeInkedMesh(
    new THREE.BoxGeometry(0.16, 1.85, 0.16),
    palette.woodDark,
    palette,
  );
  lampPost.position.set(-1.32, 0.2 + 0.925, 0.15);
  structure.add(lampPost);

  const lampBox = makeInkedMesh(
    new THREE.BoxGeometry(0.34, 0.44, 0.34),
    palette.lanternGlow,
    palette,
    { name: 'Bulletin_Lantern_Glow' },
  );
  lampBox.position.set(-1.32, 2.24, 0.15);
  details.add(lampBox);

  const lampCap = makeInkedMesh(
    new THREE.ConeGeometry(0.36, 0.28, 4),
    palette.roofTile,
    palette,
  );
  lampCap.rotation.y = Math.PI / 4;
  lampCap.position.set(-1.32, 2.58, 0.15);
  roof.add(lampCap);

  return piece;
}

/**
 * 42. SEIREITEI PROMENADE BENCH & PLANTERS (2x1 cells = 8m x 4m, H ~3.2m)
 * Cut-stone canal promenade resting bay with twin crimson-cushioned Edo benches,
 * sculpted pine planter tubs, glowing tōrō stone lanterns, and district waypost.
 */
function buildSeireiteiBenchLanterns(palette: SoulSocietyMaterialPalette): BuiltKitPiece {
  const piece = createEmptySoulPiece('seireiteiBenchLanterns');
  const { foundation, structure, details, roof } = piece.layers;

  const apron = makeInkedMesh(
    new THREE.BoxGeometry(7.84, 0.16, 3.64),
    palette.stone,
    palette,
    { name: 'Promenade_Stone_Apron' },
  );
  apron.position.y = 0.08;
  foundation.add(apron);

  const curb = makeInkedMesh(
    new THREE.BoxGeometry(7.84, 0.26, 0.38),
    palette.stoneDark,
    palette,
    { name: 'Promenade_Rear_Curb' },
  );
  curb.position.set(0, 0.26, -1.6);
  foundation.add(curb);

  // Twin slatted Edo benches with crimson cushion mats
  for (const bx of [-1.55, 1.55]) {
    const bz = -0.35;
    for (const lx of [-0.95, 0.95]) {
      for (const lz of [-0.3, 0.3]) {
        const leg = makeInkedMesh(
          new THREE.BoxGeometry(0.14, 0.44, 0.14),
          palette.woodDark,
          palette,
        );
        leg.position.set(bx + lx, 0.38, bz + lz);
        structure.add(leg);
      }
      const backPost = makeInkedMesh(
        new THREE.BoxGeometry(0.12, 0.56, 0.12),
        palette.woodDark,
        palette,
      );
      backPost.position.set(bx + lx, 0.84, bz - 0.32);
      structure.add(backPost);
    }

    const seat = makeInkedMesh(
      new THREE.BoxGeometry(2.26, 0.1, 0.78),
      palette.woodWarm,
      palette,
      { name: 'Promenade_Bench_Seat' },
    );
    seat.position.set(bx, 0.62, bz);
    structure.add(seat);

    const backrest = makeInkedMesh(
      new THREE.BoxGeometry(2.24, 0.42, 0.1),
      palette.woodWarm,
      palette,
    );
    backrest.position.set(bx, 0.94, bz - 0.32);
    structure.add(backrest);

    const matCloth = makeInkedMesh(
      new THREE.BoxGeometry(1.94, 0.08, 0.62),
      palette.banner,
      palette,
      { name: 'Bench_Crimson_Cushion', subtleEdges: true },
    );
    matCloth.position.set(bx, 0.7, bz + 0.03);
    details.add(matCloth);
  }

  // Central wooden street waypost & directional plaque (x = 0, z = -0.65)
  const wayPost = makeInkedMesh(
    new THREE.BoxGeometry(0.24, 2.25, 0.24),
    palette.woodDark,
    palette,
    { name: 'Promenade_Waypost' },
  );
  wayPost.position.set(0, 0.16 + 1.125, -0.65);
  structure.add(wayPost);

  const signBoard = makeInkedMesh(
    new THREE.BoxGeometry(0.95, 0.36, 0.1),
    palette.woodWarm,
    palette,
    { subtleEdges: true },
  );
  signBoard.position.set(0, 2.02, -0.5);
  details.add(signBoard);

  const wayCap = makeInkedMesh(
    new THREE.BoxGeometry(0.42, 0.18, 0.42),
    palette.roofRidge,
    palette,
  );
  wayCap.position.set(0, 2.48, -0.65);
  roof.add(wayCap);

  // Twin tōrō stone pedestal lanterns & cedar planter tubs framing left & right flanks
  for (const [idx, sx] of [
    [0, -1],
    [1, 1],
  ] as const) {
    const lx = sx * 3.22;
    const lz = -0.78;
    const ped = makeInkedMesh(
      new THREE.CylinderGeometry(0.26, 0.34, 0.34, 6),
      palette.stoneDark,
      palette,
    );
    ped.position.set(lx, 0.33, lz);
    foundation.add(ped);

    const shaft = makeInkedMesh(
      new THREE.CylinderGeometry(0.15, 0.18, 0.96, 6),
      palette.stone,
      palette,
    );
    shaft.position.set(lx, 0.96, lz);
    structure.add(shaft);

    const firebox = makeInkedMesh(
      new THREE.BoxGeometry(0.36, 0.38, 0.36),
      palette.lanternGlow,
      palette,
      { name: `Promenade_Toro_Glow_${idx + 1}` },
    );
    firebox.position.set(lx, 1.6, lz);
    details.add(firebox);

    const cap = makeInkedMesh(
      new THREE.ConeGeometry(0.42, 0.34, 4),
      palette.roofTile,
      palette,
    );
    cap.rotation.y = Math.PI / 4;
    cap.position.set(lx, 1.94, lz);
    roof.add(cap);

    // Cedar planter tub + sculpted compact Japanese cedar shrub
    const px = sx * 3.18;
    const pz = 0.72;
    const tub = makeInkedMesh(
      new THREE.CylinderGeometry(0.52, 0.44, 0.58, 8),
      palette.woodDark,
      palette,
      { name: `Promenade_Planter_${idx + 1}` },
    );
    tub.position.set(px, 0.45, pz);
    foundation.add(tub);

    const tubRim = makeInkedMesh(
      new THREE.CylinderGeometry(0.56, 0.56, 0.1, 8),
      palette.woodWarm,
      palette,
      { subtleEdges: true },
    );
    tubRim.position.set(px, 0.74, pz);
    foundation.add(tubRim);

    const soil = makeInkedMesh(
      new THREE.CylinderGeometry(0.46, 0.46, 0.08, 8),
      palette.stoneDark,
      palette,
      { noEdges: true },
    );
    soil.position.set(px, 0.74, pz);
    foundation.add(soil);

    addAnimeCedarTree(structure, roof, palette, {
      x: px,
      y: 0.72,
      z: pz,
      scale: 0.42,
      seed: 910 + idx * 71,
      namePrefix: `Promenade_Shrub_${idx + 1}`,
    });
  }

  return piece;
}

/**
 * 43. RUKONGAI LAUNDRY & WATER JARS (1x1 cell = 4m x 4m, H ~3.4m)
 * Lively Rukongai alley yard drying rack with bamboo poles & hanging kimono textiles
 * over glazed ceramic water jars, wooden laundry tub, washboard, and leaning broom.
 */
function buildRukongaiWashingAlley(palette: SoulSocietyMaterialPalette): BuiltKitPiece {
  const piece = createEmptySoulPiece('rukongaiWashingAlley');
  const { foundation, structure, details, roof } = piece.layers;

  const yardPad = makeInkedMesh(
    new THREE.BoxGeometry(3.74, 0.14, 3.74),
    palette.stoneDark,
    palette,
    { name: 'LaundryYard_GroundPad' },
  );
  yardPad.position.y = 0.07;
  foundation.add(yardPad);

  const stoneApron = makeInkedMesh(
    new THREE.BoxGeometry(3.12, 0.06, 2.95),
    palette.stone,
    palette,
    { subtleEdges: true },
  );
  stoneApron.position.set(0, 0.17, 0.15);
  foundation.add(stoneApron);

  // Twin cedar A-frame drying standards at x = -1.35, +1.35
  for (const sx of [-1.35, 1.35]) {
    const skid = makeInkedMesh(
      new THREE.BoxGeometry(0.2, 0.14, 1.48),
      palette.woodDark,
      palette,
    );
    skid.position.set(sx, 0.25, -0.32);
    foundation.add(skid);

    const upright = makeInkedMesh(
      new THREE.BoxGeometry(0.15, 2.75, 0.15),
      palette.woodDark,
      palette,
      { name: 'Drying_Stand_Post' },
    );
    upright.position.set(sx, 0.32 + 1.375, -0.32);
    structure.add(upright);

    const crossArm = makeInkedMesh(
      new THREE.BoxGeometry(0.14, 0.14, 1.1),
      palette.woodDark,
      palette,
    );
    crossArm.position.set(sx, 2.76, -0.32);
    structure.add(crossArm);

    for (const sz of [-1, 1]) {
      const brace = makeInkedMesh(
        new THREE.BoxGeometry(0.1, 0.92, 0.1),
        palette.woodWarm,
        palette,
        { subtleEdges: true },
      );
      brace.position.set(sx, 0.62, -0.32 + sz * 0.34);
      brace.rotation.x = sz * 0.56;
      structure.add(brace);
    }
  }

  // Two horizontal bamboo drying poles (staggered depth & height, both touching crossArm at y=2.76)
  const poleConfigs = [
    { y: 2.84, z: -0.68, mat: palette.woodWarm },
    { y: 2.66, z: 0.04, mat: palette.woodWarm },
  ];
  poleConfigs.forEach((cfg, idx) => {
    const pole = makeInkedMesh(
      new THREE.CylinderGeometry(0.055, 0.055, 3.25, 8),
      cfg.mat,
      palette,
      { name: `Bamboo_Drying_Pole_${idx + 1}` },
    );
    pole.rotation.z = Math.PI / 2;
    pole.position.set(0, cfg.y, cfg.z);
    roof.add(pole);
  });

  // Hanging kimono robes & dried linen panels anchored solidly onto the bamboo poles
  // Rear pole (y = 2.84, z = -0.68): olive kimono robe with wide sleeves + white linen cloth
  const kimonoBody = makeInkedMesh(
    new THREE.BoxGeometry(0.74, 1.38, 0.16),
    palette.rukongaiOlive,
    palette,
    { name: 'Drying_Kimono_Robe' },
  );
  kimonoBody.position.set(-0.55, 2.16, -0.68);
  details.add(kimonoBody);

  const kimonoSleeves = makeInkedMesh(
    new THREE.BoxGeometry(1.36, 0.42, 0.16),
    palette.rukongaiOlive,
    palette,
    { subtleEdges: true },
  );
  kimonoSleeves.position.set(-0.55, 2.64, -0.68);
  details.add(kimonoSleeves);

  const linenSheet = makeInkedMesh(
    new THREE.BoxGeometry(0.86, 1.24, 0.14),
    palette.plaster,
    palette,
    { name: 'Drying_Linen_Sheet', subtleEdges: true },
  );
  linenSheet.position.set(0.62, 2.23, -0.68);
  details.add(linenSheet);

  // Front pole (y = 2.66, z = 0.04): crimson banner cloth + slate work haori
  const redCloth = makeInkedMesh(
    new THREE.BoxGeometry(0.66, 1.05, 0.14),
    palette.banner,
    palette,
    { name: 'Drying_Crimson_Cloth', subtleEdges: true },
  );
  redCloth.position.set(-0.42, 2.14, 0.04);
  details.add(redCloth);

  const workHaori = makeInkedMesh(
    new THREE.BoxGeometry(0.76, 0.92, 0.16),
    palette.roofTile,
    palette,
    { name: 'Drying_Slate_Haori', subtleEdges: true },
  );
  workHaori.position.set(0.54, 2.2, 0.04);
  details.add(workHaori);

  // Grounded ceramic water storage jars + staved wooden wash tub in front
  for (const [jx, jz, r, h, mat] of [
    [-1.02, 0.98, 0.34, 0.72, palette.stoneDark],
    [-0.36, 1.12, 0.28, 0.58, palette.rukongaiOlive],
  ] as const) {
    const jar = makeInkedMesh(
      new THREE.CylinderGeometry(r * 0.78, r * 0.68, h, 10),
      mat,
      palette,
      { name: 'Ceramic_Water_Jar' },
    );
    jar.position.set(jx, 0.2 + h * 0.5, jz);
    details.add(jar);

    const belly = makeInkedMesh(
      new THREE.CylinderGeometry(r, r * 0.92, h * 0.55, 10),
      mat,
      palette,
      { subtleEdges: true },
    );
    belly.position.set(jx, 0.2 + h * 0.45, jz);
    details.add(belly);

    const lid = makeInkedMesh(
      new THREE.CylinderGeometry(r * 0.84, r * 0.84, 0.07, 10),
      palette.woodWarm,
      palette,
      { subtleEdges: true },
    );
    lid.position.set(jx, 0.2 + h + 0.03, jz);
    details.add(lid);
  }

  const tub = makeInkedMesh(
    new THREE.CylinderGeometry(0.46, 0.38, 0.36, 10),
    palette.woodWarm,
    palette,
    { name: 'Wooden_Wash_Tub' },
  );
  tub.position.set(0.55, 0.38, 0.96);
  details.add(tub);

  const tubWater = makeInkedMesh(
    new THREE.CylinderGeometry(0.41, 0.41, 0.04, 10),
    palette.water,
    palette,
    { noEdges: true },
  );
  tubWater.position.set(0.55, 0.54, 0.96);
  details.add(tubWater);

  // Leaning bamboo broom resting from ground up against right upright (x=1.35, z=-0.32)
  const broomStick = makeInkedMesh(
    new THREE.CylinderGeometry(0.035, 0.035, 1.75, 6),
    palette.woodWarm,
    palette,
  );
  broomStick.position.set(1.25, 1.02, 0.22);
  broomStick.rotation.x = -0.32;
  details.add(broomStick);

  const broomHead = makeInkedMesh(
    new THREE.ConeGeometry(0.22, 0.46, 6),
    palette.woodDark,
    palette,
  );
  broomHead.position.set(1.25, 0.4, 0.44);
  broomHead.rotation.x = -0.32;
  details.add(broomHead);

  return piece;
}

/**
 * 44. GOTEI PROVISION CART & CRATES (2x1 cells = 8m x 4m, H ~3.1m)
 * Edo timber daihachiguruma supply handcart with iron-rimmed spoked wheels piled with
 * timber supply crates, straw rice bales, casks, hitching post, and division banner.
 */
function buildGoteiSupplyWagon(palette: SoulSocietyMaterialPalette): BuiltKitPiece {
  const piece = createEmptySoulPiece('goteiSupplyWagon');
  const { foundation, structure, details, roof } = piece.layers;

  const streetPad = makeInkedMesh(
    new THREE.BoxGeometry(7.64, 0.14, 3.64),
    palette.stone,
    palette,
    { name: 'SupplyWagon_StreetPad' },
  );
  streetPad.position.y = 0.07;
  foundation.add(streetPad);

  // Handcart resting at x = -0.65, z = 0.0
  const cx = -0.65;
  const wheelY = 0.74;

  // Axle + twin spoked iron-rimmed wheels touching stone pad cleanly (y = 0.14)
  const axle = makeInkedMesh(
    new THREE.CylinderGeometry(0.07, 0.07, 2.34, 8),
    palette.woodDark,
    palette,
  );
  axle.rotation.x = Math.PI / 2;
  axle.position.set(cx, wheelY, 0);
  structure.add(axle);

  for (const wz of [-1.02, 1.02]) {
    const tire = makeInkedMesh(
      new THREE.TorusGeometry(0.56, 0.06, 8, 18),
      palette.metalIron,
      palette,
      { name: 'Wagon_Iron_Wheel' },
    );
    tire.position.set(cx, wheelY, wz);
    structure.add(tire);

    const hub = makeInkedMesh(
      new THREE.CylinderGeometry(0.14, 0.14, 0.22, 8),
      palette.woodDark,
      palette,
    );
    hub.rotation.x = Math.PI / 2;
    hub.position.set(cx, wheelY, wz);
    structure.add(hub);

    for (let s = 0; s < 4; s++) {
      const spoke = makeInkedMesh(
        new THREE.BoxGeometry(0.07, 1.08, 0.07),
        palette.woodWarm,
        palette,
        { subtleEdges: true },
      );
      spoke.position.set(cx, wheelY, wz);
      spoke.rotation.z = (s * Math.PI) / 4;
      structure.add(spoke);
    }
  }

  // Timber wagon plank bed + side rails + front resting prop legs touching y = 0.14
  const bed = makeInkedMesh(
    new THREE.BoxGeometry(3.45, 0.16, 1.78),
    palette.woodWarm,
    palette,
    { name: 'Wagon_Plank_Bed' },
  );
  bed.position.set(cx, 0.88, 0);
  structure.add(bed);

  for (const rz of [-0.84, 0.84]) {
    const rail = makeInkedMesh(
      new THREE.BoxGeometry(3.52, 0.28, 0.1),
      palette.woodDark,
      palette,
    );
    rail.position.set(cx, 1.08, rz);
    structure.add(rail);

    // Front hand-pull shafts + ground prop legs
    const shaft = makeInkedMesh(
      new THREE.BoxGeometry(1.56, 0.1, 0.1),
      palette.woodDark,
      palette,
    );
    shaft.position.set(cx + 2.38, 0.84, rz * 0.72);
    structure.add(shaft);

    const propLeg = makeInkedMesh(
      new THREE.BoxGeometry(0.11, 0.74, 0.11),
      palette.woodDark,
      palette,
    );
    propLeg.position.set(cx + 1.56, 0.49, rz * 0.72);
    structure.add(propLeg);
  }

  // Piled crates & straw rice bales (tawara) on wagon bed
  const crateMain = makeInkedMesh(
    new THREE.BoxGeometry(1.15, 0.86, 1.18),
    palette.woodWarm,
    palette,
    { name: 'Wagon_Supply_Crate' },
  );
  crateMain.position.set(cx - 0.85, 1.38, -0.15);
  details.add(crateMain);

  const crateStrap = makeInkedMesh(
    new THREE.BoxGeometry(1.2, 0.12, 1.24),
    palette.metalIron,
    palette,
    { subtleEdges: true },
  );
  crateStrap.position.set(cx - 0.85, 1.54, -0.15);
  details.add(crateStrap);

  const crateTop = makeInkedMesh(
    new THREE.BoxGeometry(0.74, 0.56, 0.76),
    palette.woodDark,
    palette,
  );
  crateTop.position.set(cx - 0.82, 2.08, -0.12);
  crateTop.rotation.y = 0.24;
  details.add(crateTop);

  for (const [bx, by, bz] of [
    [cx + 0.52, 1.24, -0.35],
    [cx + 0.52, 1.24, 0.35],
    [cx + 0.5, 1.72, 0.0],
  ] as const) {
    const bale = makeInkedMesh(
      new THREE.CylinderGeometry(0.32, 0.32, 0.96, 10),
      palette.woodWarm,
      palette,
      { name: 'Rice_Straw_Bale' },
    );
    bale.rotation.z = Math.PI / 2;
    bale.position.set(bx, by, bz);
    details.add(bale);

    const rope = makeInkedMesh(
      new THREE.CylinderGeometry(0.34, 0.34, 0.1, 10),
      palette.woodDark,
      palette,
      { subtleEdges: true },
    );
    rope.rotation.z = Math.PI / 2;
    rope.position.set(bx, by, bz);
    details.add(rope);
  }

  // Upright Gotei 13 supply division banner mounted to wagon rear-left corner
  const bannerPole = makeInkedMesh(
    new THREE.CylinderGeometry(0.05, 0.06, 2.15, 6),
    palette.woodDark,
    palette,
  );
  bannerPole.position.set(cx - 1.58, 1.92, -0.78);
  structure.add(bannerPole);

  const bannerArm = makeInkedMesh(
    new THREE.BoxGeometry(0.78, 0.08, 0.08),
    palette.woodDark,
    palette,
  );
  bannerArm.position.set(cx - 1.22, 2.94, -0.78);
  roof.add(bannerArm);

  const bannerFlag = makeInkedMesh(
    new THREE.BoxGeometry(0.68, 1.18, 0.06),
    palette.banner,
    palette,
    { name: 'Gotei_Supply_Banner' },
  );
  bannerFlag.position.set(cx - 1.22, 2.34, -0.78);
  details.add(bannerFlag);

  // Roadside unloading crates, iron-hooped cask & timber hitching post on right (+2.65)
  const hitchPost = makeInkedMesh(
    new THREE.BoxGeometry(0.24, 1.38, 0.24),
    palette.woodDark,
    palette,
  );
  hitchPost.position.set(3.05, 0.14 + 0.69, -0.92);
  structure.add(hitchPost);

  const roadCrate = makeInkedMesh(
    new THREE.BoxGeometry(0.88, 0.74, 0.88),
    palette.woodWarm,
    palette,
  );
  roadCrate.position.set(2.55, 0.51, 0.72);
  details.add(roadCrate);

  const roadCask = makeInkedMesh(
    new THREE.CylinderGeometry(0.36, 0.34, 0.82, 10),
    palette.woodDark,
    palette,
  );
  roadCask.position.set(2.65, 0.55, -0.22);
  details.add(roadCask);

  return piece;
}

/**
 * 45. ROADSIDE FOX SHRINE & TORII (1x1 cell = 4m x 4m, H ~3.6m)
 * Neighborhood cut-stone Inari sanctuary with miniature vermilion torii arch,
 * roofed cedar shrine house, offering box, stone kitsune guardians, and chochin lanterns.
 */
function buildRukongaiStreetShrine(palette: SoulSocietyMaterialPalette): BuiltKitPiece {
  const piece = createEmptySoulPiece('rukongaiStreetShrine');
  const { foundation, structure, details, roof } = piece.layers;

  const basePlinth = makeInkedMesh(
    new THREE.BoxGeometry(3.64, 0.22, 3.64),
    palette.stone,
    palette,
    { name: 'RoadsideShrine_Plinth' },
  );
  basePlinth.position.y = 0.11;
  foundation.add(basePlinth);

  const upperDeck = makeInkedMesh(
    new THREE.BoxGeometry(3.16, 0.14, 3.16),
    palette.stoneDark,
    palette,
    { subtleEdges: true },
  );
  upperDeck.position.y = 0.29;
  foundation.add(upperDeck);

  // Miniature vermilion Inari Torii gate at front (z = +0.96)
  for (const sx of [-0.78, 0.78]) {
    const stoneFoot = makeInkedMesh(
      new THREE.CylinderGeometry(0.18, 0.22, 0.28, 8),
      palette.stoneDark,
      palette,
    );
    stoneFoot.position.set(sx, 0.5, 0.96);
    foundation.add(stoneFoot);

    const pillar = makeInkedMesh(
      new THREE.CylinderGeometry(0.11, 0.13, 2.08, 8),
      palette.lacquerAccent,
      palette,
      { name: 'Inari_Torii_Pillar' },
    );
    pillar.position.set(sx, 0.62 + 1.04, 0.96);
    structure.add(pillar);
  }

  const nukiBeam = makeInkedMesh(
    new THREE.BoxGeometry(2.14, 0.14, 0.14),
    palette.lacquerAccent,
    palette,
  );
  nukiBeam.position.set(0, 2.18, 0.96);
  structure.add(nukiBeam);

  const kasagiCap = makeInkedMesh(
    new THREE.BoxGeometry(2.58, 0.18, 0.26),
    palette.roofRidge,
    palette,
    { name: 'Inari_Torii_Kasagi' },
  );
  kasagiCap.position.set(0, 2.7, 0.96);
  roof.add(kasagiCap);

  const toriiPlaque = makeInkedMesh(
    new THREE.BoxGeometry(0.28, 0.36, 0.18),
    palette.metalGold,
    palette,
    { subtleEdges: true },
  );
  toriiPlaque.position.set(0, 2.42, 0.98);
  details.add(toriiPlaque);

  // Rear stone sanctuary podium & cedar Inari shrine house (z = -0.68)
  const altarStone = makeInkedMesh(
    new THREE.BoxGeometry(1.56, 0.68, 1.28),
    palette.stone,
    palette,
    { name: 'Inari_Altar_Stone' },
  );
  altarStone.position.set(0, 0.36 + 0.34, -0.72);
  foundation.add(altarStone);

  const shrineBox = makeInkedMesh(
    new THREE.BoxGeometry(1.22, 0.98, 0.98),
    palette.woodWarm,
    palette,
    { name: 'Inari_Shrine_House' },
  );
  shrineBox.position.set(0, 1.04 + 0.49, -0.72);
  structure.add(shrineBox);

  const shrineDoors = makeInkedMesh(
    new THREE.BoxGeometry(0.76, 0.72, 0.1),
    palette.woodDark,
    palette,
    { subtleEdges: true },
  );
  shrineDoors.position.set(0, 1.48, -0.22);
  details.add(shrineDoors);

  const shrineBell = makeInkedMesh(
    new THREE.SphereGeometry(0.14, 8, 6),
    palette.metalGold,
    palette,
    { subtleEdges: true },
  );
  shrineBell.position.set(0, 1.9, -0.14);
  details.add(shrineBell);

  // White shide zigzags hanging under shrine eave
  for (const sx of [-0.36, 0.36]) {
    const shide = makeInkedMesh(
      new THREE.BoxGeometry(0.14, 0.28, 0.04),
      palette.plaster,
      palette,
      { subtleEdges: true },
    );
    shide.position.set(sx, 1.94, -0.15);
    details.add(shide);
  }

  // Proportional sweeping kawara shrine roof resting directly atop shrine box (y = 1.98)
  const shrineRoof = createRoofAssembly(palette, {
    baseW: 1.82,
    baseD: 1.52,
    ridgeW: 1.48,
    ridgeD: 0.2,
    height: 0.66,
    eaveFlare: 0.14,
    isSkirt: true,
    name: 'Inari_Shrine_Roof',
  });
  shrineRoof.position.set(0, 1.98, -0.72);
  roof.add(shrineRoof);

  const shrineRidge = makeInkedMesh(
    new THREE.BoxGeometry(1.56, 0.14, 0.22),
    palette.roofRidge,
    palette,
    { name: 'Inari_Shrine_Ridge' },
  );
  shrineRidge.position.set(0, 2.68, -0.72);
  roof.add(shrineRidge);

  for (const fx of [-0.72, 0.72]) {
    const finial = makeInkedMesh(
      new THREE.BoxGeometry(0.14, 0.2, 0.24),
      palette.metalGold,
      palette,
      { subtleEdges: true },
    );
    finial.position.set(fx, 2.74, -0.72);
    roof.add(finial);
  }

  // Wooden saisen-bako offering box directly in front of altar stone
  const offeringBox = makeInkedMesh(
    new THREE.BoxGeometry(0.72, 0.42, 0.44),
    palette.woodWarm,
    palette,
    { name: 'Shrine_Offering_Box' },
  );
  offeringBox.position.set(0, 0.36 + 0.21, 0.14);
  details.add(offeringBox);

  // Twin guardian stone kitsune pillars with red bibs + warm glowing lanterns
  for (const sx of [-1.14, 1.14]) {
    const foxPlinth = makeInkedMesh(
      new THREE.BoxGeometry(0.46, 0.64, 0.46),
      palette.stone,
      palette,
    );
    foxPlinth.position.set(sx, 0.36 + 0.32, 0.18);
    foundation.add(foxPlinth);

    const foxBody = makeInkedMesh(
      new THREE.ConeGeometry(0.18, 0.56, 5),
      palette.stoneDark,
      palette,
      { name: 'Guardian_Kitsune_Statue' },
    );
    foxBody.position.set(sx, 1.0 + 0.28, 0.18);
    details.add(foxBody);

    const foxBib = makeInkedMesh(
      new THREE.CylinderGeometry(0.16, 0.2, 0.12, 6),
      palette.banner,
      palette,
      { noEdges: true },
    );
    foxBib.position.set(sx, 1.24, 0.2);
    details.add(foxBib);

    const chochin = makeInkedMesh(
      new THREE.CylinderGeometry(0.14, 0.14, 0.34, 8),
      palette.lanternGlow,
      palette,
    );
    chochin.position.set(sx * 0.94, 2.04, 0.96);
    details.add(chochin);

    const chochinBracket = makeInkedMesh(
      new THREE.BoxGeometry(0.24, 0.08, 0.08),
      palette.woodDark,
      palette,
      { noEdges: true },
    );
    chochinBracket.position.set(sx * 0.88, 2.24, 0.96);
    details.add(chochinBracket);
  }

  return piece;
}

export function buildSoulSocietyExtraPiece(
  pieceId:
    | 'sokyokuHill'
    | 'squadDojo'
    | 'squadBarracks'
    | 'zarakiSlumShack'
    | 'rukongaiWellSquare'
    | 'senkaimonGate'
    | 'squad4Infirmary'
    | 'rukongaiIzakaya'
    | 'central46Chamber'
    | 'squad12Lab'
    | 'mukenPrisonTower'
    | 'shinoAcademyGate'
    | 'hotSpringsBathhouse'
    | 'rukongaiWatchBell'
    | 'squad1HQ'
    | 'shibaFireworksHouse'
    | 'rukongaiSobaCart'
    | 'kidoTrainingYard'
    | 'kuchikiManorGate'
    | 'maggotsNest'
    | 'seireiteiBellShrine'
    | 'rukongaiBridgeShrine'
    | 'rukongaiHouse'
    | 'nobleMansion'
    | 'wallTjunction'
    | 'canalStraight'
    | 'bambooGrove'
    | 'marketStall'
    | 'rukongaiBulletinPlaza'
    | 'seireiteiBenchLanterns'
    | 'rukongaiWashingAlley'
    | 'goteiSupplyWagon'
    | 'rukongaiStreetShrine',
  palette: SoulSocietyMaterialPalette,
): BuiltKitPiece {
  switch (pieceId) {
    case 'sokyokuHill':
      return buildSokyokuHill(palette);
    case 'squadDojo':
      return buildSquadDojo(palette);
    case 'squadBarracks':
      return buildSquadBarracks(palette);
    case 'zarakiSlumShack':
      return buildZarakiSlumShack(palette);
    case 'rukongaiWellSquare':
      return buildRukongaiWellSquare(palette);
    case 'senkaimonGate':
      return buildSenkaimonGate(palette);
    case 'squad4Infirmary':
      return buildSquad4Infirmary(palette);
    case 'rukongaiIzakaya':
      return buildRukongaiIzakaya(palette);
    case 'central46Chamber':
      return buildCentral46Chamber(palette);
    case 'squad12Lab':
      return buildSquad12Lab(palette);
    case 'mukenPrisonTower':
      return buildMukenPrisonTower(palette);
    case 'shinoAcademyGate':
      return buildShinoAcademyGate(palette);
    case 'hotSpringsBathhouse':
      return buildHotSpringsBathhouse(palette);
    case 'rukongaiWatchBell':
      return buildRukongaiWatchBell(palette);
    case 'squad1HQ':
      return buildSquad1HQ(palette);
    case 'shibaFireworksHouse':
      return buildShibaFireworksHouse(palette);
    case 'rukongaiSobaCart':
      return buildRukongaiSobaCart(palette);
    case 'kidoTrainingYard':
      return buildKidoTrainingYard(palette);
    case 'kuchikiManorGate':
      return buildKuchikiManorGate(palette);
    case 'maggotsNest':
      return buildMaggotsNest(palette);
    case 'seireiteiBellShrine':
      return buildSeireiteiBellShrine(palette);
    case 'rukongaiBridgeShrine':
      return buildRukongaiBridgeShrine(palette);
    case 'rukongaiHouse':
      return buildRukongaiHouse(palette);
    case 'nobleMansion':
      return buildNobleMansion(palette);
    case 'wallTjunction':
      return buildWallTjunction(palette);
    case 'canalStraight':
      return buildCanalStraight(palette);
    case 'bambooGrove':
      return buildBambooGrove(palette);
    case 'marketStall':
      return buildMarketStall(palette);
    case 'rukongaiBulletinPlaza':
      return buildRukongaiBulletinPlaza(palette);
    case 'seireiteiBenchLanterns':
      return buildSeireiteiBenchLanterns(palette);
    case 'rukongaiWashingAlley':
      return buildRukongaiWashingAlley(palette);
    case 'goteiSupplyWagon':
      return buildGoteiSupplyWagon(palette);
    case 'rukongaiStreetShrine':
      return buildRukongaiStreetShrine(palette);
  }
}
