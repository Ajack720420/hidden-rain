import * as THREE from 'three';
import { KIT_PIECE_MAP, SoulSocietyPieceId } from './kitSpecs';
import { SoulSocietyMaterialPalette } from './mangaMaterials';
import {
  createIshigakiPlinth,
  createRoofAssembly,
  createTimberPillar,
  makeInkedMesh,
} from './geometryHelpers';
import type { BuiltKitPiece } from './buildKitPieces';

export type KidoCorpsPieceId =
  | 'kidoCorpsHQ'
  | 'kidoBarrierTower'
  | 'kidoSenkaimonChamber'
  | 'kidoArchiveSanctum';

function createEmptyKidoPiece(pieceId: SoulSocietyPieceId): BuiltKitPiece {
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
 * Grounded stone-and-bronze Kido Corps Reishi Barrier Pylon with glowing Bakudō focus crystal.
 * Every sub-part overlaps cleanly so zero segments detach.
 */
function addKidoBarrierPylon(
  parent: THREE.Group,
  x: number,
  baseY: number,
  z: number,
  palette: SoulSocietyMaterialPalette,
  height = 1.65,
  namePrefix = 'Kido_Barrier_Pylon',
): void {
  const g = new THREE.Group();
  g.name = namePrefix;
  g.position.set(x, baseY, z);

  const plinth = makeInkedMesh(
    new THREE.BoxGeometry(0.56, 0.28, 0.56),
    palette.stoneDark,
    palette,
    { subtleEdges: true },
  );
  plinth.position.y = 0.14;
  g.add(plinth);

  const shaftH = Math.max(0.55, height - 0.84);
  const shaft = makeInkedMesh(
    new THREE.CylinderGeometry(0.16, 0.22, shaftH, 6),
    palette.stone,
    palette,
    { subtleEdges: true },
  );
  shaft.position.y = 0.26 + shaftH * 0.5;
  g.add(shaft);

  const collarY = 0.24 + shaftH;
  const collar = makeInkedMesh(
    new THREE.CylinderGeometry(0.27, 0.22, 0.14, 6),
    palette.metalGold,
    palette,
    { subtleEdges: true },
  );
  collar.position.y = collarY + 0.05;
  g.add(collar);

  const crystal = makeInkedMesh(
    new THREE.OctahedronGeometry(0.21, 0),
    palette.huecoReishiCyan,
    palette,
    { name: `${namePrefix}_Crystal`, subtleEdges: true },
  );
  crystal.scale.set(0.85, 1.35, 0.85);
  crystal.position.y = collarY + 0.34;
  g.add(crystal);

  // 4 bronze containment prongs connecting collar to top lotus cap
  for (let i = 0; i < 4; i++) {
    const ang = (i * Math.PI) / 2 + Math.PI / 4;
    const prong = makeInkedMesh(
      new THREE.BoxGeometry(0.055, 0.52, 0.055),
      palette.metalGold,
      palette,
      { noEdges: true },
    );
    prong.position.set(Math.cos(ang) * 0.18, collarY + 0.34, Math.sin(ang) * 0.18);
    g.add(prong);
  }

  const cap = makeInkedMesh(
    new THREE.ConeGeometry(0.26, 0.26, 6),
    palette.metalGold,
    palette,
    { subtleEdges: true },
  );
  cap.position.y = collarY + 0.66;
  g.add(cap);

  parent.add(g);
}

/**
 * Imperial violet & gold Kido Corps hanging talisman banner anchored solidly to an adjacent wall/post.
 */
function addKidoSealBanner(
  parent: THREE.Group,
  x: number,
  topY: number,
  z: number,
  palette: SoulSocietyMaterialPalette,
  width = 0.58,
  height = 1.85,
  anchorZOffset = -0.22,
): void {
  const g = new THREE.Group();
  g.name = 'Kido_Seal_Banner';
  g.position.set(x, topY, z);

  // Horizontal mounting brackets connecting cleanly back into the wall or column
  for (const sx of [-width * 0.36, width * 0.36]) {
    const bracket = makeInkedMesh(
      new THREE.BoxGeometry(0.06, 0.07, Math.abs(anchorZOffset) + 0.12),
      palette.metalIron,
      palette,
      { noEdges: true },
    );
    bracket.position.set(sx, 0, anchorZOffset * 0.5);
    g.add(bracket);
  }

  const topRod = makeInkedMesh(
    new THREE.BoxGeometry(width + 0.18, 0.09, 0.09),
    palette.metalGold,
    palette,
    { subtleEdges: true },
  );
  g.add(topRod);

  const cloth = makeInkedMesh(
    new THREE.BoxGeometry(width, height, 0.05),
    palette.huecoDomeViolet,
    palette,
    { subtleEdges: true },
  );
  cloth.position.y = -height * 0.5 - 0.02;
  g.add(cloth);

  const goldStripe = makeInkedMesh(
    new THREE.BoxGeometry(width * 0.28, height * 0.82, 0.068),
    palette.metalGold,
    palette,
    { noEdges: true },
  );
  goldStripe.position.y = -height * 0.5 - 0.02;
  g.add(goldStripe);

  const runeDot = makeInkedMesh(
    new THREE.OctahedronGeometry(width * 0.16, 0),
    palette.huecoReishiCyan,
    palette,
    { noEdges: true },
  );
  runeDot.scale.set(1, 1, 0.45);
  runeDot.position.set(0, -height * 0.36, 0.03);
  g.add(runeDot);

  const bottomRod = makeInkedMesh(
    new THREE.BoxGeometry(width + 0.12, 0.075, 0.085),
    palette.metalGold,
    palette,
    { subtleEdges: true },
  );
  bottomRod.position.y = -height - 0.04;
  g.add(bottomRod);

  parent.add(g);
}

/**
 * Hexagonal gilded Kido Corps crest emblem mounted flush against a facade or pediment wall.
 */
function addKidoHexCrest(
  parent: THREE.Group,
  x: number,
  y: number,
  z: number,
  palette: SoulSocietyMaterialPalette,
  scale = 1.0,
  rotY = 0,
): void {
  const g = new THREE.Group();
  g.name = 'Kido_Corps_Crest';
  g.position.set(x, y, z);
  g.rotation.y = rotY;
  g.scale.setScalar(scale);

  const outerHex = makeInkedMesh(
    new THREE.CylinderGeometry(0.56, 0.56, 0.14, 6),
    palette.metalGold,
    palette,
    { subtleEdges: true },
  );
  outerHex.rotation.x = Math.PI / 2;
  g.add(outerHex);

  const innerViolet = makeInkedMesh(
    new THREE.CylinderGeometry(0.42, 0.42, 0.17, 6),
    palette.huecoDomeViolet,
    palette,
    { noEdges: true },
  );
  innerViolet.rotation.x = Math.PI / 2;
  g.add(innerViolet);

  const coreRune = makeInkedMesh(
    new THREE.CylinderGeometry(0.18, 0.18, 0.2, 6),
    palette.huecoReishiCyan,
    palette,
    { noEdges: true },
  );
  coreRune.rotation.x = Math.PI / 2;
  g.add(coreRune);

  parent.add(g);
}

/**
 * Inlaid glowing cyan & gilded-gold Bakudō ritual casting circle flush on a plaza or terrace slab.
 */
function addKidoForecourtArray(
  parent: THREE.Group,
  x: number,
  surfaceY: number,
  z: number,
  palette: SoulSocietyMaterialPalette,
  radius = 1.25,
): void {
  const g = new THREE.Group();
  g.name = 'Kido_Ritual_Array';
  g.position.set(x, surfaceY + 0.02, z);

  const outerRing = makeInkedMesh(
    new THREE.TorusGeometry(radius, 0.055, 6, 24),
    palette.metalGold,
    palette,
    { noEdges: true },
  );
  outerRing.rotation.x = Math.PI / 2;
  g.add(outerRing);

  const cyanRing = makeInkedMesh(
    new THREE.TorusGeometry(radius * 0.78, 0.065, 6, 24),
    palette.huecoReishiCyan,
    palette,
    { noEdges: true },
  );
  cyanRing.rotation.x = Math.PI / 2;
  g.add(cyanRing);

  // Inscribed 6-point hexagonal star bars connecting inner & outer rings cleanly
  for (let i = 0; i < 3; i++) {
    const bar = makeInkedMesh(
      new THREE.BoxGeometry(radius * 1.92, 0.04, 0.07),
      palette.metalGold,
      palette,
      { noEdges: true },
    );
    bar.rotation.y = (i * Math.PI) / 3;
    g.add(bar);
  }

  const centerSeal = makeInkedMesh(
    new THREE.CylinderGeometry(radius * 0.22, radius * 0.22, 0.05, 6),
    palette.huecoReishiCyan,
    palette,
    { noEdges: true },
  );
  g.add(centerSeal);

  parent.add(g);
}

/**
 * 1. KIDO CORPS GRAND HEADQUARTERS (3x2 cells = 12m x 8m, H ~11.2m)
 * Monumental twin-tier Seireitei headquarters of the Kido Corps (鬼道衆本庁) with stepped stone
 * citadel plinth, animated gilded sanctuary doors, imperial violet banners, upper Grand Chief's
 * balcony pavilion with gilded hexagonal crest, curved kawara roofs, and glowing Reishi array.
 */
function buildKidoCorpsHQ(palette: SoulSocietyMaterialPalette): BuiltKitPiece {
  const piece = createEmptyKidoPiece('kidoCorpsHQ');
  const { foundation, structure, details, roof } = piece.layers;

  // Broad ground apron slab anchoring the full 12m x 8m compound terrace
  const apron = makeInkedMesh(
    new THREE.BoxGeometry(11.6, 0.16, 7.6),
    palette.stoneDark,
    palette,
    { name: 'KidoHQ_Ground_Apron' },
  );
  apron.position.set(0, 0.08, 0);
  foundation.add(apron);

  // Raised Ishigaki stone citadel plinth
  const plinthH = 0.86;
  const plinth = createIshigakiPlinth(palette, 11.1, 6.7, plinthH, 0.2, 'KidoHQ_Stone_Plinth');
  plinth.position.set(0, 0.14, -0.35);
  foundation.add(plinth);
  const deckBaseY = 0.14 + plinthH; // 1.00

  // Ceremonial central stone entrance stairs (+Z face)
  for (let i = 0; i < 4; i++) {
    const stepH = (i + 1) * 0.22;
    const step = makeInkedMesh(
      new THREE.BoxGeometry(3.2, stepH, 0.34),
      i % 2 === 0 ? palette.stone : palette.stoneDark,
      palette,
      { subtleEdges: true },
    );
    step.position.set(0, 0.14 + stepH * 0.5, 3.7 - i * 0.26);
    foundation.add(step);
  }
  for (const sx of [-1.72, 1.72]) {
    const cheek = makeInkedMesh(
      new THREE.BoxGeometry(0.24, 0.72, 1.18),
      palette.stoneDark,
      palette,
      { subtleEdges: true },
    );
    cheek.position.set(sx, 0.5, 3.3);
    foundation.add(cheek);
  }

  // Polished warm hinoki veranda floor atop the plinth
  const veranda = makeInkedMesh(
    new THREE.BoxGeometry(10.65, 0.18, 6.25),
    palette.woodWarm,
    palette,
    { name: 'KidoHQ_Veranda_Deck' },
  );
  veranda.position.set(0, deckBaseY + 0.09, -0.35);
  foundation.add(veranda);
  const floorY = deckBaseY + 0.18; // 1.18

  // Inlaid glowing Kido casting circle on the front veranda threshold
  addKidoForecourtArray(details, 0, floorY, 1.98, palette, 0.78);

  // Ground-story white shikkui main hall
  const hallW = 9.4;
  const hallD = 4.6;
  const hallH = 3.1;
  const hallZ = -0.65;
  const mainHall = makeInkedMesh(
    new THREE.BoxGeometry(hallW, hallH, hallD),
    palette.plaster,
    palette,
    { name: 'KidoHQ_Lower_Hall' },
  );
  mainHall.position.set(0, floorY + hallH * 0.5, hallZ);
  structure.add(mainHall);

  // Dark timber dado & upper frieze beams wrapping the lower hall
  const lowerDado = makeInkedMesh(
    new THREE.BoxGeometry(hallW + 0.12, 0.68, hallD + 0.12),
    palette.woodDark,
    palette,
    { subtleEdges: true },
  );
  lowerDado.position.set(0, floorY + 0.34, hallZ);
  structure.add(lowerDado);

  const upperBeam = makeInkedMesh(
    new THREE.BoxGeometry(hallW + 0.22, 0.28, hallD + 0.22),
    palette.woodDark,
    palette,
    { subtleEdges: true },
  );
  upperBeam.position.set(0, floorY + hallH - 0.1, hallZ);
  structure.add(upperBeam);

  // Perimeter structural timber columns supporting the veranda eaves
  for (const cx of [-4.95, -2.55, 2.55, 4.95]) {
    for (const cz of [2.45, -3.15]) {
      const col = createTimberPillar(palette, hallH + 0.08, 0.24, palette.woodDark, false);
      col.position.set(cx, floorY, cz);
      structure.add(col);
    }
  }
  // Twin grand crimson-lacquer sanctuary portal columns framing the main doors
  for (const sx of [-1.45, 1.45]) {
    const portalCol = createTimberPillar(palette, hallH + 0.1, 0.28, palette.lacquerAccent, false);
    portalCol.position.set(sx, floorY, hallZ + hallD * 0.5 + 0.14);
    structure.add(portalCol);
  }

  // Portal header lintel with gilded trim
  const doorLintel = makeInkedMesh(
    new THREE.BoxGeometry(3.4, 0.34, 0.42),
    palette.lacquerAccent,
    palette,
    { name: 'KidoHQ_Door_Lintel' },
  );
  doorLintel.position.set(0, floorY + 2.68, hallZ + hallD * 0.5 + 0.14);
  structure.add(doorLintel);

  // Recessed glowing sanctuary foyer behind the animated double doors
  const foyerBack = makeInkedMesh(
    new THREE.BoxGeometry(2.55, 2.55, 0.16),
    palette.lanternGlow,
    palette,
    { name: 'KidoHQ_Foyer_Glow', noEdges: true },
  );
  foyerBack.position.set(0, floorY + 1.28, hallZ + hallD * 0.5 - 0.02);
  details.add(foyerBack);

  // Animated twin gilded Kido Corps entrance doors
  for (const sign of [-1, 1] as const) {
    const pivot = new THREE.Group();
    pivot.name = sign < 0 ? 'KidoHQ_Door_Left_Pivot' : 'KidoHQ_Door_Right_Pivot';
    pivot.position.set(sign * 1.26, floorY, hallZ + hallD * 0.5 + 0.12);

    const leafW = 1.22;
    const leafH = 2.52;
    const leaf = makeInkedMesh(
      new THREE.BoxGeometry(leafW, leafH, 0.14),
      palette.woodDark,
      palette,
      { name: 'KidoHQ_Door_Leaf' },
    );
    leaf.position.set(-sign * (leafW * 0.5), leafH * 0.5, 0);
    pivot.add(leaf);

    // Imperial violet inlay & gold seal hardware on each door leaf
    const inlay = makeInkedMesh(
      new THREE.BoxGeometry(leafW * 0.64, leafH * 0.66, 0.18),
      palette.huecoDomeViolet,
      palette,
      { noEdges: true },
    );
    inlay.position.set(-sign * (leafW * 0.5), leafH * 0.52, 0);
    pivot.add(inlay);

    for (const sy of [0.42, 1.28, 2.14]) {
      const strap = makeInkedMesh(
        new THREE.BoxGeometry(leafW - 0.08, 0.11, 0.2),
        palette.metalGold,
        palette,
        { noEdges: true },
      );
      strap.position.set(-sign * (leafW * 0.5), sy, 0);
      pivot.add(strap);
    }

    details.add(pivot);
    piece.animatedGates.push({ pivot, sign, maxAngle: 1.22 });
  }

  // Flanking wide shoji lattice windows along front & back walls
  for (const wx of [-3.3, 3.3]) {
    for (const wz of [hallZ + hallD * 0.5 + 0.04, hallZ - hallD * 0.5 - 0.04]) {
      const frame = makeInkedMesh(
        new THREE.BoxGeometry(2.15, 1.65, 0.14),
        palette.woodDark,
        palette,
        { subtleEdges: true },
      );
      frame.position.set(wx, floorY + 1.68, wz);
      details.add(frame);

      const pane = makeInkedMesh(
        new THREE.BoxGeometry(1.88, 1.38, 0.17),
        palette.shoji,
        palette,
        { subtleEdges: true },
      );
      pane.position.set(wx, floorY + 1.68, wz);
      details.add(pane);

      for (const mx of [-0.46, 0, 0.46]) {
        const mullion = makeInkedMesh(
          new THREE.BoxGeometry(0.06, 1.42, 0.2),
          palette.woodDark,
          palette,
          { noEdges: true },
        );
        mullion.position.set(wx + mx, floorY + 1.68, wz);
        details.add(mullion);
      }
    }
  }

  // Hanging imperial violet & gold Kido Corps banners beside the entrance
  for (const bx of [-2.0, 2.0]) {
    addKidoSealBanner(details, bx, floorY + 2.86, hallZ + hallD * 0.5 + 0.24, palette, 0.58, 1.82, -0.22);
  }

  // Grounded Reishi Barrier Pylons guarding the front veranda corners
  for (const px of [-4.65, 4.65]) {
    addKidoBarrierPylon(details, px, floorY, 2.22, palette, 1.72, 'KidoHQ_Corner_Pylon');
  }

  // First-tier sweeping Kawara skirt roof resting cleanly on the ground hall
  const lowerRoofY = floorY + hallH - 0.14; // 4.14
  const lowerRoof = createRoofAssembly(palette, {
    baseW: 12.1,
    baseD: 7.2,
    ridgeW: 8.2,
    ridgeD: 4.5,
    height: 1.55,
    eaveFlare: 0.26,
    isSkirt: true,
    name: 'KidoHQ_Lower_Skirt_Roof',
  });
  lowerRoof.position.set(0, lowerRoofY, hallZ);
  roof.add(lowerRoof);

  // Upper Grand Chief's Sanctuary Pavilion & Crimson Balustrade Balcony
  const upperBaseY = lowerRoofY + 1.42; // 5.56
  const upperDeck = makeInkedMesh(
    new THREE.BoxGeometry(7.6, 0.18, 4.75),
    palette.woodDark,
    palette,
    { name: 'KidoHQ_Upper_Balcony_Deck' },
  );
  upperDeck.position.set(0, upperBaseY + 0.09, hallZ);
  structure.add(upperDeck);

  // Crimson wrap-around balcony rail & corner posts
  const railY = upperBaseY + 0.72;
  for (const rz of [hallZ + 2.28, hallZ - 2.28]) {
    const rail = makeInkedMesh(
      new THREE.BoxGeometry(7.45, 0.12, 0.12),
      palette.lacquerAccent,
      palette,
      { subtleEdges: true },
    );
    rail.position.set(0, railY, rz);
    details.add(rail);
  }
  for (const rx of [-3.68, 3.68]) {
    const sideRail = makeInkedMesh(
      new THREE.BoxGeometry(0.12, 0.12, 4.6),
      palette.lacquerAccent,
      palette,
      { subtleEdges: true },
    );
    sideRail.position.set(rx, railY, hallZ);
    details.add(sideRail);
  }
  for (const px of [-3.68, -1.84, 0, 1.84, 3.68]) {
    for (const pz of [hallZ + 2.28, hallZ - 2.28]) {
      const post = makeInkedMesh(
        new THREE.BoxGeometry(0.14, 0.68, 0.14),
        palette.lacquerAccent,
        palette,
        { noEdges: true },
      );
      post.position.set(px, upperBaseY + 0.44, pz);
      details.add(post);
    }
  }

  // Upper white shikkui council sanctuary
  const upperW = 6.2;
  const upperD = 3.55;
  const upperH = 2.45;
  const upperWall = makeInkedMesh(
    new THREE.BoxGeometry(upperW, upperH, upperD),
    palette.plaster,
    palette,
    { name: 'KidoHQ_Upper_Sanctuary' },
  );
  upperWall.position.set(0, upperBaseY + 0.18 + upperH * 0.5, hallZ);
  structure.add(upperWall);

  // Dark timber corner columns + upper cornice beam on 2nd story
  for (const cx of [-upperW * 0.48, upperW * 0.48]) {
    for (const cz of [hallZ - upperD * 0.48, hallZ + upperD * 0.48]) {
      const col = makeInkedMesh(
        new THREE.BoxGeometry(0.24, upperH + 0.08, 0.24),
        palette.woodDark,
        palette,
      );
      col.position.set(cx, upperBaseY + 0.18 + upperH * 0.5, cz);
      structure.add(col);
    }
  }

  // Luminous cyan Kido rune slits flanking the upper crest
  for (const sx of [-1.75, 1.75]) {
    const slitFrame = makeInkedMesh(
      new THREE.BoxGeometry(0.56, 1.52, 0.16),
      palette.woodDark,
      palette,
      { subtleEdges: true },
    );
    slitFrame.position.set(sx, upperBaseY + 1.38, hallZ + upperD * 0.5 + 0.04);
    details.add(slitFrame);

    const slitGlow = makeInkedMesh(
      new THREE.BoxGeometry(0.34, 1.28, 0.2),
      palette.huecoReishiCyan,
      palette,
      { noEdges: true },
    );
    slitGlow.position.set(sx, upperBaseY + 1.38, hallZ + upperD * 0.5 + 0.05);
    details.add(slitGlow);
  }

  // Proudly mounted gilded hexagonal Kido Corps Crest on upper front & rear facades
  addKidoHexCrest(details, 0, upperBaseY + 1.48, hallZ + upperD * 0.5 + 0.08, palette, 1.22, 0);
  addKidoHexCrest(details, 0, upperBaseY + 1.48, hallZ - upperD * 0.5 - 0.08, palette, 1.0, Math.PI);

  // Crowning curved Kawara palace roof with golden Onigawara finials
  const topRoofY = upperBaseY + 0.18 + upperH - 0.1; // 8.09
  const topRoof = createRoofAssembly(palette, {
    baseW: 8.6,
    baseD: 5.7,
    ridgeW: 4.5,
    ridgeD: 0.68,
    height: 1.95,
    eaveFlare: 0.28,
    withGoldFinials: true,
    withGableInfill: true,
    ridgeMat: palette.academyRoofGold,
    name: 'KidoHQ_Crowning_Roof',
  });
  topRoof.position.set(0, topRoofY, hallZ);
  roof.add(topRoof);

  // Central gilded Kido Resonance Finial Spire rising from main ridge
  const spireBaseY = topRoofY + 2.08;
  const spirePed = makeInkedMesh(
    new THREE.CylinderGeometry(0.28, 0.42, 0.34, 6),
    palette.metalGold,
    palette,
    { subtleEdges: true },
  );
  spirePed.position.set(0, spireBaseY + 0.15, hallZ);
  roof.add(spirePed);

  const spireShaft = makeInkedMesh(
    new THREE.CylinderGeometry(0.08, 0.14, 1.05, 8),
    palette.metalGold,
    palette,
    { subtleEdges: true },
  );
  spireShaft.position.set(0, spireBaseY + 0.72, hallZ);
  roof.add(spireShaft);

  const spireOrb = makeInkedMesh(
    new THREE.OctahedronGeometry(0.26, 0),
    palette.huecoReishiCyan,
    palette,
    { name: 'KidoHQ_Spire_Orb', subtleEdges: true },
  );
  spireOrb.position.set(0, spireBaseY + 1.28, hallZ);
  roof.add(spireOrb);

  return piece;
}

/**
 * 2. KIDO CORPS BARRIER CONTROL SPIRE (2x2 cells = 8m x 8m, H ~13.8m)
 * Three-tiered Seireitei pagoda-observatory maintaining the Shakonmaku (遮魂膜) barrier dome:
 * fortified stone bastion with 4 corner Kido pylons, triple sweeping kawara eaves, glowing cyan
 * barrier emitter windows, and a towering gilded Sōrin resonance spire with concentric halos.
 */
function buildKidoBarrierTower(palette: SoulSocietyMaterialPalette): BuiltKitPiece {
  const piece = createEmptyKidoPiece('kidoBarrierTower');
  const { foundation, structure, details, roof } = piece.layers;

  // Stone bastion plinth with corner piers
  const plinthH = 1.08;
  const plinth = createIshigakiPlinth(palette, 7.2, 7.2, plinthH, 0.24, 'KidoSpire_Stone_Bastion');
  foundation.add(plinth);

  // Front stone entry staircase (+Z)
  for (let i = 0; i < 4; i++) {
    const h = (i + 1) * 0.26;
    const step = makeInkedMesh(
      new THREE.BoxGeometry(2.2, h, 0.3),
      i % 2 === 0 ? palette.stone : palette.stoneDark,
      palette,
      { subtleEdges: true },
    );
    step.position.set(0, h * 0.5, 3.82 - i * 0.22);
    foundation.add(step);
  }

  // 4 corner Kido Barrier Anchor Pylons seated on the stone bastion corners
  for (const sx of [-2.85, 2.85]) {
    for (const sz of [-2.85, 2.85]) {
      addKidoBarrierPylon(details, sx, plinthH, sz, palette, 1.52, 'KidoSpire_Corner_Pylon');
    }
  }

  // TIER 1: Base Shield Chamber (y = 1.08..4.08)
  const t1W = 4.9;
  const t1H = 3.0;
  const t1Body = makeInkedMesh(
    new THREE.BoxGeometry(t1W, t1H, t1W),
    palette.plaster,
    palette,
    { name: 'KidoSpire_Tier1_Hall' },
  );
  t1Body.position.y = plinthH + t1H * 0.5;
  structure.add(t1Body);

  // Corner dark timber piers & crimson front entrance surround
  for (const sx of [-t1W * 0.48, t1W * 0.48]) {
    for (const sz of [-t1W * 0.48, t1W * 0.48]) {
      const col = makeInkedMesh(
        new THREE.BoxGeometry(0.3, t1H + 0.08, 0.3),
        palette.woodDark,
        palette,
      );
      col.position.set(sx, plinthH + t1H * 0.5, sz);
      structure.add(col);
    }
  }

  // Crimson portal door on front (+Z) + glowing cyan vertical conduit slits on other 3 sides
  const doorFrame = makeInkedMesh(
    new THREE.BoxGeometry(1.75, 2.38, 0.26),
    palette.lacquerAccent,
    palette,
    { name: 'KidoSpire_Entry_Frame' },
  );
  doorFrame.position.set(0, plinthH + 1.19, t1W * 0.5 + 0.04);
  structure.add(doorFrame);

  const doorPanel = makeInkedMesh(
    new THREE.BoxGeometry(1.38, 2.14, 0.3),
    palette.woodDark,
    palette,
    { subtleEdges: true },
  );
  doorPanel.position.set(0, plinthH + 1.08, t1W * 0.5 + 0.06);
  details.add(doorPanel);

  // Flanking imperial violet banners on Tier 1 front
  for (const bx of [-1.45, 1.45]) {
    addKidoSealBanner(details, bx, plinthH + 2.55, t1W * 0.5 + 0.22, palette, 0.48, 1.55, -0.2);
  }

  // Cyan Reishi barrier conduit channels on East, West, and North faces
  for (const [rx, rz, rotY] of [
    [t1W * 0.5 + 0.05, 0, Math.PI / 2],
    [-t1W * 0.5 - 0.05, 0, Math.PI / 2],
    [0, -t1W * 0.5 - 0.05, 0],
  ]) {
    const channel = makeInkedMesh(
      new THREE.BoxGeometry(0.62, 2.25, 0.14),
      palette.woodDark,
      palette,
      { subtleEdges: true },
    );
    channel.position.set(rx, plinthH + 1.5, rz);
    channel.rotation.y = rotY;
    details.add(channel);

    const glow = makeInkedMesh(
      new THREE.BoxGeometry(0.32, 2.0, 0.18),
      palette.huecoReishiCyan,
      palette,
      { noEdges: true },
    );
    glow.position.set(rx, plinthH + 1.5, rz);
    glow.rotation.y = rotY;
    details.add(glow);
  }

  // Tier 1 Sweeping Kawara Skirt Roof
  const r1Y = plinthH + t1H - 0.12; // 3.96
  const roof1 = createRoofAssembly(palette, {
    baseW: 7.1,
    baseD: 7.1,
    ridgeW: 4.3,
    ridgeD: 4.3,
    height: 1.28,
    eaveFlare: 0.26,
    isSkirt: true,
    name: 'KidoSpire_Tier1_Roof',
  });
  roof1.position.y = r1Y;
  roof.add(roof1);

  // TIER 2: Observation & Casting Gallery (y = 5.14..7.54)
  const t2BaseY = r1Y + 1.18; // 5.14
  const t2Deck = makeInkedMesh(
    new THREE.BoxGeometry(4.75, 0.16, 4.75),
    palette.woodDark,
    palette,
    { name: 'KidoSpire_Tier2_Balcony' },
  );
  t2Deck.position.y = t2BaseY + 0.08;
  structure.add(t2Deck);

  // Crimson wrap-around observation balustrade
  for (const s of [-2.28, 2.28]) {
    const railX = makeInkedMesh(new THREE.BoxGeometry(4.65, 0.11, 0.11), palette.lacquerAccent, palette, {
      noEdges: true,
    });
    railX.position.set(0, t2BaseY + 0.68, s);
    details.add(railX);

    const railZ = makeInkedMesh(new THREE.BoxGeometry(0.11, 0.11, 4.65), palette.lacquerAccent, palette, {
      noEdges: true,
    });
    railZ.position.set(s, t2BaseY + 0.68, 0);
    details.add(railZ);

    for (const p of [-2.28, 0, 2.28]) {
      const post = makeInkedMesh(new THREE.BoxGeometry(0.12, 0.62, 0.12), palette.lacquerAccent, palette, {
        noEdges: true,
      });
      post.position.set(p, t2BaseY + 0.4, s);
      details.add(post);
      if (p !== 0) continue;
      const sidePost = makeInkedMesh(new THREE.BoxGeometry(0.12, 0.62, 0.12), palette.lacquerAccent, palette, {
        noEdges: true,
      });
      sidePost.position.set(s, t2BaseY + 0.4, 0);
      details.add(sidePost);
    }
  }

  const t2W = 3.75;
  const t2H = 2.3;
  const t2Body = makeInkedMesh(
    new THREE.BoxGeometry(t2W, t2H, t2W),
    palette.plaster,
    palette,
    { name: 'KidoSpire_Tier2_Chamber' },
  );
  t2Body.position.y = t2BaseY + 0.16 + t2H * 0.5;
  structure.add(t2Body);

  // Corner timber posts + shoji windows & gilded crests on Tier 2
  for (const sx of [-t2W * 0.48, t2W * 0.48]) {
    for (const sz of [-t2W * 0.48, t2W * 0.48]) {
      const post = makeInkedMesh(new THREE.BoxGeometry(0.24, t2H + 0.06, 0.24), palette.woodDark, palette);
      post.position.set(sx, t2BaseY + 0.16 + t2H * 0.5, sz);
      structure.add(post);
    }
  }
  addKidoHexCrest(details, 0, t2BaseY + 1.48, t2W * 0.5 + 0.08, palette, 0.92, 0);
  addKidoHexCrest(details, 0, t2BaseY + 1.48, -t2W * 0.5 - 0.08, palette, 0.92, Math.PI);
  for (const sx of [-t2W * 0.5 - 0.04, t2W * 0.5 + 0.04]) {
    const win = makeInkedMesh(
      new THREE.BoxGeometry(0.14, 1.35, 1.85),
      palette.shoji,
      palette,
      { subtleEdges: true },
    );
    win.position.set(sx, t2BaseY + 1.38, 0);
    details.add(win);
  }

  // Tier 2 Sweeping Kawara Skirt Roof
  const r2Y = t2BaseY + 0.16 + t2H - 0.12; // 7.48
  const roof2 = createRoofAssembly(palette, {
    baseW: 5.95,
    baseD: 5.95,
    ridgeW: 3.15,
    ridgeD: 3.15,
    height: 1.15,
    eaveFlare: 0.26,
    isSkirt: true,
    name: 'KidoSpire_Tier2_Roof',
  });
  roof2.position.y = r2Y;
  roof.add(roof2);

  // TIER 3: Shakonmaku Barrier Emitter Lantern (y = 8.55..10.5)
  const t3BaseY = r2Y + 1.07; // 8.55
  const t3W = 2.75;
  const t3H = 1.95;
  const t3Core = makeInkedMesh(
    new THREE.BoxGeometry(t3W, t3H, t3W),
    palette.huecoDomeViolet,
    palette,
    { name: 'KidoSpire_Emitter_Lantern' },
  );
  t3Core.position.y = t3BaseY + t3H * 0.5;
  structure.add(t3Core);

  // Golden corner pillars & glowing cyan emitter windows on all 4 cardinal sides
  for (const sx of [-t3W * 0.48, t3W * 0.48]) {
    for (const sz of [-t3W * 0.48, t3W * 0.48]) {
      const col = makeInkedMesh(new THREE.BoxGeometry(0.24, t3H + 0.08, 0.24), palette.metalGold, palette);
      col.position.set(sx, t3BaseY + t3H * 0.5, sz);
      structure.add(col);
    }
  }
  for (const [ex, ez, rotY] of [
    [0, t3W * 0.5 + 0.04, 0],
    [0, -t3W * 0.5 - 0.04, 0],
    [t3W * 0.5 + 0.04, 0, Math.PI / 2],
    [-t3W * 0.5 - 0.04, 0, Math.PI / 2],
  ]) {
    const emitter = makeInkedMesh(
      new THREE.BoxGeometry(1.55, 1.32, 0.14),
      palette.huecoReishiCyan,
      palette,
      { name: 'Shakonmaku_Emitter_Panel', subtleEdges: true },
    );
    emitter.position.set(ex, t3BaseY + t3H * 0.5, ez);
    emitter.rotation.y = rotY;
    details.add(emitter);
  }

  // Crowning Pyramidal Kawara Pagoda Roof
  const r3Y = t3BaseY + t3H - 0.1; // 10.4
  const roof3 = createRoofAssembly(palette, {
    baseW: 4.75,
    baseD: 4.75,
    ridgeW: 0.46,
    ridgeD: 0.46,
    height: 1.48,
    eaveFlare: 0.3,
    withGoldFinials: true,
    ridgeMat: palette.academyRoofGold,
    name: 'KidoSpire_Crowning_Roof',
  });
  roof3.position.y = r3Y;
  roof.add(roof3);

  // Towering Gilded Sōrin Resonance Spire & Concentric Barrier Halos (y = 11.78..13.8)
  const sorinBaseY = r3Y + 1.42; // 11.82
  const sorinShaft = makeInkedMesh(
    new THREE.CylinderGeometry(0.085, 0.16, 1.85, 8),
    palette.metalGold,
    palette,
    { name: 'KidoSpire_Sorin_Shaft', subtleEdges: true },
  );
  sorinShaft.position.y = sorinBaseY + 0.88;
  roof.add(sorinShaft);

  // Three graduated gilded resonance rings anchored solidly to the shaft via crossbars
  const ringSpecs: Array<[number, number]> = [
    [0.52, 0.42],
    [0.4, 0.86],
    [0.28, 1.3],
  ];
  for (const [rad, dy] of ringSpecs) {
    const ring = makeInkedMesh(
      new THREE.TorusGeometry(rad, 0.055, 6, 18),
      palette.metalGold,
      palette,
      { noEdges: true },
    );
    ring.rotation.x = Math.PI / 2;
    ring.position.y = sorinBaseY + dy;
    roof.add(ring);

    const spokeA = makeInkedMesh(new THREE.BoxGeometry(rad * 2.0, 0.05, 0.06), palette.metalGold, palette, {
      noEdges: true,
    });
    spokeA.position.y = sorinBaseY + dy;
    roof.add(spokeA);

    const spokeB = makeInkedMesh(new THREE.BoxGeometry(0.06, 0.05, rad * 2.0), palette.metalGold, palette, {
      noEdges: true,
    });
    spokeB.position.y = sorinBaseY + dy;
    roof.add(spokeB);
  }

  // Crowning glowing Shakonmaku Spirit Crystal Finial
  const crownCrystal = makeInkedMesh(
    new THREE.OctahedronGeometry(0.28, 0),
    palette.huecoReishiCyan,
    palette,
    { name: 'Shakonmaku_Crown_Crystal', subtleEdges: true },
  );
  crownCrystal.scale.set(0.85, 1.45, 0.85);
  crownCrystal.position.y = sorinBaseY + 1.92;
  roof.add(crownCrystal);

  return piece;
}

/**
 * 3. KIDO CORPS SENKAIMON HALL (3x2 cells = 12m x 8m, H ~9.6m)
 * Dedicated Kido Corps dimensional-gate facility (穿界門管理局) featuring twin white-plaster
 * scribe wings united by an elevated bridge gallery framing a grand recessed crimson-and-gold
 * Senkaimon portal with animated double doors opening onto a glowing Dangai spirit rift.
 */
function buildKidoSenkaimonChamber(palette: SoulSocietyMaterialPalette): BuiltKitPiece {
  const piece = createEmptyKidoPiece('kidoSenkaimonChamber');
  const { foundation, structure, details, roof } = piece.layers;

  // Stone foundation terrace
  const terraceH = 0.56;
  const terrace = createIshigakiPlinth(palette, 11.4, 7.2, terraceH, 0.16, 'SenkaimonHall_Terrace');
  terrace.position.set(0, 0, -0.15);
  foundation.add(terrace);

  // Broad central stone entry staircase (+Z)
  for (let i = 0; i < 3; i++) {
    const h = (i + 1) * 0.18;
    const step = makeInkedMesh(
      new THREE.BoxGeometry(4.2, h, 0.34),
      i % 2 === 0 ? palette.stone : palette.stoneDark,
      palette,
      { subtleEdges: true },
    );
    step.position.set(0, h * 0.5, 3.82 - i * 0.24);
    foundation.add(step);
  }

  // Glowing cyan Kido activation circle centered on the front plaza directly before the portal
  addKidoForecourtArray(details, 0, terraceH, 2.28, palette, 1.12);

  // Flanking stone chanting lecterns & corner Kido Barrier Pylons
  for (const sx of [-2.45, 2.45]) {
    const lectPed = makeInkedMesh(
      new THREE.BoxGeometry(0.56, 0.92, 0.52),
      palette.stoneDark,
      palette,
      { subtleEdges: true },
    );
    lectPed.position.set(sx, terraceH + 0.46, 2.25);
    details.add(lectPed);

    const lectTop = makeInkedMesh(
      new THREE.BoxGeometry(0.74, 0.12, 0.64),
      palette.woodDark,
      palette,
      { subtleEdges: true },
    );
    lectTop.position.set(sx, terraceH + 0.96, 2.25);
    lectTop.rotation.x = 0.22;
    details.add(lectTop);

    const scroll = makeInkedMesh(
      new THREE.BoxGeometry(0.46, 0.08, 0.36),
      palette.lanternGlow,
      palette,
      { noEdges: true },
    );
    scroll.position.set(sx, terraceH + 1.04, 2.25);
    scroll.rotation.x = 0.22;
    details.add(scroll);
  }

  for (const px of [-4.85, 4.85]) {
    addKidoBarrierPylon(details, px, terraceH, 2.75, palette, 1.65, 'SenkaimonHall_Pylon');
  }

  // Twin flanking Kido Corps Operations Wings (Left & Right)
  const wingW = 3.25;
  const wingD = 4.9;
  const wingH = 3.45;
  const wingZ = -0.65;
  for (const sign of [-1, 1]) {
    const wx = sign * 3.88;
    const wingBody = makeInkedMesh(
      new THREE.BoxGeometry(wingW, wingH, wingD),
      palette.plaster,
      palette,
      { name: sign < 0 ? 'SenkaimonHall_West_Wing' : 'SenkaimonHall_East_Wing' },
    );
    wingBody.position.set(wx, terraceH + wingH * 0.5, wingZ);
    structure.add(wingBody);

    // Timber dado & corner posts on each wing
    const wingDado = makeInkedMesh(
      new THREE.BoxGeometry(wingW + 0.1, 0.72, wingD + 0.1),
      palette.woodDark,
      palette,
      { subtleEdges: true },
    );
    wingDado.position.set(wx, terraceH + 0.36, wingZ);
    structure.add(wingDado);

    for (const cx of [-wingW * 0.48, wingW * 0.48]) {
      for (const cz of [-wingD * 0.48, wingD * 0.48]) {
        const col = makeInkedMesh(new THREE.BoxGeometry(0.24, wingH + 0.08, 0.24), palette.woodDark, palette);
        col.position.set(wx + cx, terraceH + wingH * 0.5, wingZ + cz);
        structure.add(col);
      }
    }

    // Front shoji control window + violet banner on each wing
    const winFrame = makeInkedMesh(
      new THREE.BoxGeometry(1.75, 1.5, 0.16),
      palette.woodDark,
      palette,
      { subtleEdges: true },
    );
    winFrame.position.set(wx, terraceH + 1.88, wingZ + wingD * 0.5 + 0.04);
    details.add(winFrame);

    const winPane = makeInkedMesh(
      new THREE.BoxGeometry(1.48, 1.24, 0.2),
      palette.shoji,
      palette,
      { subtleEdges: true },
    );
    winPane.position.set(wx, terraceH + 1.88, wingZ + wingD * 0.5 + 0.05);
    details.add(winPane);

    addKidoSealBanner(
      details,
      wx - sign * 0.95,
      terraceH + 3.02,
      wingZ + wingD * 0.5 + 0.24,
      palette,
      0.52,
      1.72,
      -0.22,
    );

    // Sweeping Kawara roof crowning each wing
    const wingRoof = createRoofAssembly(palette, {
      baseW: 4.5,
      baseD: 6.1,
      ridgeW: 0.42,
      ridgeD: 3.15,
      height: 1.48,
      eaveFlare: 0.24,
      withGoldFinials: false,
      name: sign < 0 ? 'SenkaimonHall_West_Roof' : 'SenkaimonHall_East_Roof',
    });
    wingRoof.position.set(wx, terraceH + wingH - 0.1, wingZ);
    roof.add(wingRoof);
  }

  // Monumental Central Senkaimon Portal Arch & Recessed Dimensional Sanctuary
  const portalH = 4.65;
  for (const sx of [-1.88, 1.88]) {
    const col = createTimberPillar(palette, portalH, 0.42, palette.lacquerAccent, false);
    col.position.set(sx, terraceH, 0.58);
    structure.add(col);
  }

  // Heavy Torii-inspired crimson & gold header beam spanning across the Senkaimon portal
  const mainBeam = makeInkedMesh(
    new THREE.BoxGeometry(5.1, 0.52, 0.68),
    palette.lacquerAccent,
    palette,
    { name: 'Senkaimon_Header_Lintel' },
  );
  mainBeam.position.set(0, terraceH + portalH - 0.12, 0.58);
  structure.add(mainBeam);

  const goldTrim = makeInkedMesh(
    new THREE.BoxGeometry(4.85, 0.16, 0.74),
    palette.metalGold,
    palette,
    { subtleEdges: true },
  );
  goldTrim.position.set(0, terraceH + portalH + 0.18, 0.58);
  structure.add(goldTrim);

  // Recessed stone & plaster sanctuary chamber enclosing the glowing Senkaimon Rift
  const backWall = makeInkedMesh(
    new THREE.BoxGeometry(4.6, 4.75, 0.42),
    palette.plaster,
    palette,
    { name: 'Senkaimon_Rift_Backing' },
  );
  backWall.position.set(0, terraceH + 2.38, -2.55);
  structure.add(backWall);

  // Glowing swirling cyan-and-gold Senkaimon Dimensional Rift mounted inside the sanctuary
  const riftFrame = makeInkedMesh(
    new THREE.BoxGeometry(3.45, 3.85, 0.34),
    palette.metalGold,
    palette,
    { name: 'Senkaimon_Rift_Frame' },
  );
  riftFrame.position.set(0, terraceH + 1.94, -1.55);
  details.add(riftFrame);

  const riftCore = makeInkedMesh(
    new THREE.BoxGeometry(2.92, 3.42, 0.42),
    palette.huecoReishiCyan,
    palette,
    { name: 'Senkaimon_Dangai_Rift', noEdges: true },
  );
  riftCore.position.set(0, terraceH + 1.94, -1.55);
  details.add(riftCore);

  // Glowing golden inner vortex ring anchored cleanly to the rift core
  const riftRing = makeInkedMesh(
    new THREE.TorusGeometry(1.08, 0.09, 8, 24),
    palette.lanternGlow,
    palette,
    { noEdges: true },
  );
  riftRing.position.set(0, terraceH + 1.96, -1.32);
  details.add(riftRing);

  // Side connector walls tying the sanctuary back wall smoothly into the flanking wings
  for (const sx of [-2.08, 2.08]) {
    const sideWall = makeInkedMesh(
      new THREE.BoxGeometry(0.38, 4.65, 3.3),
      palette.woodDark,
      palette,
      { subtleEdges: true },
    );
    sideWall.position.set(sx, terraceH + 2.32, -0.95);
    structure.add(sideWall);
  }

  // Animated twin monumental Senkaimon Portal Doors (swing open to reveal the Dangai Rift!)
  for (const sign of [-1, 1] as const) {
    const pivot = new THREE.Group();
    pivot.name = sign < 0 ? 'Senkaimon_Door_Left_Pivot' : 'Senkaimon_Door_Right_Pivot';
    pivot.position.set(sign * 1.62, terraceH, 0.58);

    const doorW = 1.56;
    const doorH = 3.92;
    const doorLeaf = makeInkedMesh(
      new THREE.BoxGeometry(doorW, doorH, 0.2),
      palette.woodDark,
      palette,
      { name: 'Senkaimon_Door_Leaf' },
    );
    doorLeaf.position.set(-sign * (doorW * 0.5), doorH * 0.5, 0);
    pivot.add(doorLeaf);

    const violetFace = makeInkedMesh(
      new THREE.BoxGeometry(doorW * 0.72, doorH * 0.78, 0.24),
      palette.huecoDomeViolet,
      palette,
      { noEdges: true },
    );
    violetFace.position.set(-sign * (doorW * 0.5), doorH * 0.5, 0);
    pivot.add(violetFace);

    for (const sy of [0.65, 1.96, 3.26]) {
      const band = makeInkedMesh(
        new THREE.BoxGeometry(doorW - 0.08, 0.16, 0.28),
        palette.metalGold,
        palette,
        { subtleEdges: true },
      );
      band.position.set(-sign * (doorW * 0.5), sy, 0);
      pivot.add(band);
    }

    const sealDisc = makeInkedMesh(
      new THREE.CylinderGeometry(0.32, 0.32, 0.3, 6),
      palette.metalGold,
      palette,
      { noEdges: true },
    );
    sealDisc.rotation.x = Math.PI / 2;
    sealDisc.position.set(-sign * (doorW * 0.5), 1.96, 0);
    pivot.add(sealDisc);

    details.add(pivot);
    piece.animatedGates.push({ pivot, sign, maxAngle: 1.06 });
  }

  // Elevated Control Bridge Gallery uniting both wings over the central portal (y = 5.1..6.75)
  const bridgeY = terraceH + portalH - 0.05; // 5.16
  const bridgeGallery = makeInkedMesh(
    new THREE.BoxGeometry(5.55, 1.68, 3.75),
    palette.plaster,
    palette,
    { name: 'Senkaimon_Control_Bridge' },
  );
  bridgeGallery.position.set(0, bridgeY + 0.84, -0.78);
  structure.add(bridgeGallery);

  // Gilded Kido Corps crest crowning the front of the upper control bridge
  addKidoHexCrest(details, 0, bridgeY + 0.92, 1.15, palette, 1.15, 0);
  addKidoHexCrest(details, 0, bridgeY + 0.92, -2.7, palette, 0.95, Math.PI);

  // Crowning central gabled Kawara roof with golden Onigawara ridge horns
  const centerRoofY = bridgeY + 1.58; // 6.74
  const centerRoof = createRoofAssembly(palette, {
    baseW: 6.7,
    baseD: 5.5,
    ridgeW: 3.8,
    ridgeD: 0.68,
    height: 1.95,
    eaveFlare: 0.28,
    withGoldFinials: true,
    withGableInfill: true,
    ridgeMat: palette.academyRoofGold,
    name: 'SenkaimonHall_Center_Roof',
  });
  centerRoof.position.set(0, centerRoofY, -0.78);
  roof.add(centerRoof);

  return piece;
}

/**
 * 4. KIDO CORPS FORBIDDEN SCROLL VAULT (2x2 cells = 8m x 8m, H ~8.8m)
 * Fortified Seireitei kura-style stone-and-plaster Kinjutsu archive (鬼道秘伝書庫) featuring
 * iron-reinforced shikkui walls, animated twin sealed vault doors under a timber hisashi canopy,
 * imperial violet warning banners, glowing ward stones, and a heavy gilded double-eave roof.
 */
function buildKidoArchiveSanctum(palette: SoulSocietyMaterialPalette): BuiltKitPiece {
  const piece = createEmptyKidoPiece('kidoArchiveSanctum');
  const { foundation, structure, details, roof } = piece.layers;

  // Heavy battered stone fortress plinth
  const plinthH = 1.04;
  const plinth = createIshigakiPlinth(palette, 7.1, 6.8, plinthH, 0.22, 'KidoVault_Stone_Plinth');
  plinth.position.set(0, 0, -0.15);
  foundation.add(plinth);

  // Wide ceremonial stone steps (+Z)
  for (let i = 0; i < 4; i++) {
    const h = (i + 1) * 0.25;
    const step = makeInkedMesh(
      new THREE.BoxGeometry(2.6, h, 0.32),
      i % 2 === 0 ? palette.stone : palette.stoneDark,
      palette,
      { subtleEdges: true },
    );
    step.position.set(0, h * 0.5, 3.74 - i * 0.22);
    foundation.add(step);
  }

  // Glowing cyan Bakudō ward threshold strip embedded flush across the top stair landing
  const wardStrip = makeInkedMesh(
    new THREE.BoxGeometry(2.35, 0.08, 0.24),
    palette.huecoReishiCyan,
    palette,
    { name: 'KidoVault_Threshold_Ward', noEdges: true },
  );
  wardStrip.position.set(0, plinthH + 0.03, 2.86);
  details.add(wardStrip);

  // Twin corner Kido Barrier Pylons flanking the front vault terrace
  for (const px of [-2.85, 2.85]) {
    addKidoBarrierPylon(details, px, plinthH, 2.65, palette, 1.56, 'KidoVault_Ward_Pylon');
  }

  // Heavy fortified Kura white shikkui vault body (y = 1.04..5.54)
  const vaultW = 5.65;
  const vaultD = 4.95;
  const vaultH = 4.5;
  const vaultZ = -0.35;
  const vaultBody = makeInkedMesh(
    new THREE.BoxGeometry(vaultW, vaultH, vaultD),
    palette.plaster,
    palette,
    { name: 'KidoVault_Kura_Walls' },
  );
  vaultBody.position.set(0, plinthH + vaultH * 0.5, vaultZ);
  structure.add(vaultBody);

  // Dark stone fortress wainscot & forged-iron seismic tie-bands wrapping the archive
  const wainscot = makeInkedMesh(
    new THREE.BoxGeometry(vaultW + 0.14, 1.15, vaultD + 0.14),
    palette.stoneDark,
    palette,
    { subtleEdges: true },
  );
  wainscot.position.set(0, plinthH + 0.58, vaultZ);
  structure.add(wainscot);

  for (const by of [2.45, 3.75]) {
    const tieBand = makeInkedMesh(
      new THREE.BoxGeometry(vaultW + 0.12, 0.16, vaultD + 0.12),
      palette.metalIron,
      palette,
      { subtleEdges: true },
    );
    tieBand.position.set(0, plinthH + by, vaultZ);
    details.add(tieBand);
  }

  // Heavy corner iron-clad quoin pilasters
  for (const cx of [-vaultW * 0.49, vaultW * 0.49]) {
    for (const cz of [vaultZ - vaultD * 0.49, vaultZ + vaultD * 0.49]) {
      const quoin = makeInkedMesh(
        new THREE.BoxGeometry(0.32, vaultH + 0.06, 0.32),
        palette.woodDark,
        palette,
      );
      quoin.position.set(cx, plinthH + vaultH * 0.5, cz);
      structure.add(quoin);
    }
  }

  // Deep armored doorway portal & recessed warm-lit archive alcove (+Z)
  const doorZ = vaultZ + vaultD * 0.5 + 0.08;
  const portalFrame = makeInkedMesh(
    new THREE.BoxGeometry(2.62, 3.0, 0.36),
    palette.stoneDark,
    palette,
    { name: 'KidoVault_Door_Portal' },
  );
  portalFrame.position.set(0, plinthH + 1.5, doorZ);
  structure.add(portalFrame);

  const vaultInnerGlow = makeInkedMesh(
    new THREE.BoxGeometry(2.08, 2.6, 0.16),
    palette.lanternGlow,
    palette,
    { name: 'KidoVault_Inner_Light', noEdges: true },
  );
  vaultInnerGlow.position.set(0, plinthH + 1.32, doorZ - 0.04);
  details.add(vaultInnerGlow);

  // Animated twin heavy iron-bound Kinjutsu vault doors
  for (const sign of [-1, 1] as const) {
    const pivot = new THREE.Group();
    pivot.name = sign < 0 ? 'KidoVault_Door_Left_Pivot' : 'KidoVault_Door_Right_Pivot';
    pivot.position.set(sign * 1.04, plinthH, doorZ + 0.14);

    const leafW = 1.01;
    const leafH = 2.62;
    const doorLeaf = makeInkedMesh(
      new THREE.BoxGeometry(leafW, leafH, 0.18),
      palette.metalIron,
      palette,
      { name: 'KidoVault_Door_Leaf' },
    );
    doorLeaf.position.set(-sign * (leafW * 0.5), leafH * 0.5, 0);
    pivot.add(doorLeaf);

    // Crimson Kinjutsu seal straps & gilded hexagonal lock half
    for (const sy of [0.55, 1.32, 2.08]) {
      const strap = makeInkedMesh(
        new THREE.BoxGeometry(leafW - 0.06, 0.15, 0.24),
        palette.lacquerAccent,
        palette,
        { noEdges: true },
      );
      strap.position.set(-sign * (leafW * 0.5), sy, 0);
      pivot.add(strap);
    }

    const lockBoss = makeInkedMesh(
      new THREE.CylinderGeometry(0.24, 0.24, 0.26, 6),
      palette.metalGold,
      palette,
      { noEdges: true },
    );
    lockBoss.rotation.x = Math.PI / 2;
    lockBoss.position.set(-sign * (leafW * 0.5), 1.32, 0);
    pivot.add(lockBoss);

    details.add(pivot);
    piece.animatedGates.push({ pivot, sign, maxAngle: 1.2 });
  }

  // Timber front Hisashi entry canopy supported by twin crimson posts grounded onto the plinth
  for (const sx of [-1.62, 1.62]) {
    const post = createTimberPillar(palette, 3.08, 0.22, palette.lacquerAccent, false);
    post.position.set(sx, plinthH, doorZ + 0.72);
    structure.add(post);
  }
  const canopyBeam = makeInkedMesh(
    new THREE.BoxGeometry(3.75, 0.24, 0.92),
    palette.woodDark,
    palette,
    { subtleEdges: true },
  );
  canopyBeam.position.set(0, plinthH + 3.04, doorZ + 0.36);
  structure.add(canopyBeam);

  const canopyRoof = makeInkedMesh(
    new THREE.BoxGeometry(4.0, 0.22, 1.24),
    palette.roofTile,
    palette,
    { name: 'KidoVault_Hisashi_Canopy' },
  );
  canopyRoof.position.set(0, plinthH + 3.24, doorZ + 0.42);
  canopyRoof.rotation.x = 0.24;
  roof.add(canopyRoof);

  // Flanking imperial violet Kinjutsu warning banners + gilded crest above the canopy
  for (const bx of [-2.12, 2.12]) {
    addKidoSealBanner(details, bx, plinthH + 3.25, doorZ + 0.16, palette, 0.46, 1.62, -0.2);
  }
  addKidoHexCrest(details, 0, plinthH + 4.0, doorZ + 0.04, palette, 0.88, 0);

  // High fortified barred clerestory slit windows on sides & back
  for (const [wx, wz, rotY] of [
    [-vaultW * 0.5 - 0.04, vaultZ - 0.95, Math.PI / 2],
    [-vaultW * 0.5 - 0.04, vaultZ + 0.95, Math.PI / 2],
    [vaultW * 0.5 + 0.04, vaultZ - 0.95, Math.PI / 2],
    [vaultW * 0.5 + 0.04, vaultZ + 0.95, Math.PI / 2],
    [0, vaultZ - vaultD * 0.5 - 0.04, 0],
  ]) {
    const winFrame = makeInkedMesh(
      new THREE.BoxGeometry(1.15, 0.68, 0.16),
      palette.metalIron,
      palette,
      { subtleEdges: true },
    );
    winFrame.position.set(wx, plinthH + 3.65, wz);
    winFrame.rotation.y = rotY;
    details.add(winFrame);

    const winGlow = makeInkedMesh(
      new THREE.BoxGeometry(0.92, 0.46, 0.2),
      palette.lanternGlow,
      palette,
      { noEdges: true },
    );
    winGlow.position.set(wx, plinthH + 3.65, wz);
    winGlow.rotation.y = rotY;
    details.add(winGlow);
  }

  // Lower Kawara Fortress Skirt Roof
  const skirtY = plinthH + vaultH - 0.12; // 5.42
  const lowerSkirt = createRoofAssembly(palette, {
    baseW: 7.35,
    baseD: 6.7,
    ridgeW: 5.3,
    ridgeD: 4.65,
    height: 1.02,
    eaveFlare: 0.24,
    isSkirt: true,
    name: 'KidoVault_Lower_Skirt_Roof',
  });
  lowerSkirt.position.set(0, skirtY, vaultZ);
  roof.add(lowerSkirt);

  // Upper fortified attic vault monitor supporting the crowning gilded roof
  const atticY = skirtY + 0.94; // 6.36
  const attic = makeInkedMesh(
    new THREE.BoxGeometry(4.7, 0.78, 3.85),
    palette.woodDark,
    palette,
    { name: 'KidoVault_Attic_Monitor' },
  );
  attic.position.set(0, atticY + 0.39, vaultZ);
  structure.add(attic);

  const topRoof = createRoofAssembly(palette, {
    baseW: 6.1,
    baseD: 5.1,
    ridgeW: 3.3,
    ridgeD: 0.65,
    height: 1.56,
    eaveFlare: 0.28,
    withGoldFinials: true,
    withGableInfill: true,
    ridgeMat: palette.academyRoofGold,
    name: 'KidoVault_Crowning_Roof',
  });
  topRoof.position.set(0, atticY + 0.7, vaultZ);
  roof.add(topRoof);

  return piece;
}

export function buildKidoCorpsPiece(
  pieceId: KidoCorpsPieceId,
  palette: SoulSocietyMaterialPalette,
): BuiltKitPiece {
  switch (pieceId) {
    case 'kidoCorpsHQ':
      return buildKidoCorpsHQ(palette);
    case 'kidoBarrierTower':
      return buildKidoBarrierTower(palette);
    case 'kidoSenkaimonChamber':
      return buildKidoSenkaimonChamber(palette);
    case 'kidoArchiveSanctum':
      return buildKidoArchiveSanctum(palette);
  }
}
