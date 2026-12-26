import * as THREE from 'three';
import { KIT_PIECE_MAP, SoulSocietyPieceId } from './kitSpecs';
import { SoulSocietyMaterialPalette } from './mangaMaterials';
import {
  createIshigakiPlinth,
  createMansardRoof,
  createRoofAssembly,
  createTimberPillar,
  makeInkedMesh,
} from './geometryHelpers';
import {
  addAnimeCedarTree,
  addWoodlandFernCluster,
  createTaperedBranchGeometry,
} from './foliageHelpers';
import type { BuiltKitPiece } from './buildKitPieces';

export type SoulSocietyOpenWorldPieceId =
  | 'dangaiPrecipiceGate'
  | 'shihoinNobleEstate'
  | 'seireiteiCanalCorner'
  | 'rukongaiStreetCorner'
  | 'seireiteiCliffTerrace'
  | 'rukongaiPineForestEdge';

function createEmptySsOpenWorldPiece(pieceId: SoulSocietyPieceId): BuiltKitPiece {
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
 * Adds a finely detailed traditional Japanese stone garden lantern (Yukimi / Kasuga Toro)
 * grounded at (x, y, z).
 */
function addCarvedStoneToro(
  structure: THREE.Group,
  details: THREE.Group,
  roof: THREE.Group,
  palette: SoulSocietyMaterialPalette,
  x: number,
  y: number,
  z: number,
  scale = 1.0,
  namePrefix = 'Stone_Toro',
): void {
  const base = makeInkedMesh(
    new THREE.CylinderGeometry(0.28 * scale, 0.38 * scale, 0.24 * scale, 6),
    palette.stoneDark,
    palette,
    { name: `${namePrefix}_Base`, subtleEdges: true },
  );
  base.position.set(x, y + 0.12 * scale, z);
  structure.add(base);

  const shaft = makeInkedMesh(
    new THREE.CylinderGeometry(0.14 * scale, 0.18 * scale, 0.86 * scale, 6),
    palette.stone,
    palette,
    { subtleEdges: true },
  );
  shaft.position.set(x, y + 0.64 * scale, z);
  structure.add(shaft);

  const tray = makeInkedMesh(
    new THREE.CylinderGeometry(0.32 * scale, 0.22 * scale, 0.14 * scale, 6),
    palette.stoneDark,
    palette,
    { subtleEdges: true },
  );
  tray.position.set(x, y + 1.12 * scale, z);
  details.add(tray);

  const firebox = makeInkedMesh(
    new THREE.CylinderGeometry(0.2 * scale, 0.2 * scale, 0.34 * scale, 6),
    palette.lanternGlow,
    palette,
    { subtleEdges: true },
  );
  firebox.position.set(x, y + 1.36 * scale, z);
  details.add(firebox);

  const cap = makeInkedMesh(
    new THREE.ConeGeometry(0.46 * scale, 0.32 * scale, 6),
    palette.roofRidge,
    palette,
    { subtleEdges: true },
  );
  cap.position.set(x, y + 1.66 * scale, z);
  roof.add(cap);

  const jewel = makeInkedMesh(
    new THREE.OctahedronGeometry(0.09 * scale, 0),
    palette.metalGold,
    palette,
    { noEdges: true },
  );
  jewel.position.set(x, y + 1.86 * scale, z);
  roof.add(jewel);
}

/**
 * 1. DANGAI PRECIPICE WORLD TUNNEL (3x2 cells = 12m x 8m, H ~9.6m)
 * Iconic Bleach interdimensional corridor linking Soul Society & Karakura Town:
 * battered ishigaki Kido dais, timber-framed Senkaimon portal with crimson eave brackets,
 * gilded calligraphy signboard & hanging white Kido sealing talismans (ofuda), animated twin
 * wooden Senkaimon barrier gates with iron straps & golden crests, deep Precipice tunnel lined
 * with glowing violet/cyan Koryu Restricting Current arches & concentric dimensional void rings,
 * and ornate Kido crystal anchor obelisks.
 */
function buildDangaiPrecipiceGate(palette: SoulSocietyMaterialPalette): BuiltKitPiece {
  const piece = createEmptySsOpenWorldPiece('dangaiPrecipiceGate');
  const { foundation, structure, details, roof } = piece.layers;

  const plinth = createIshigakiPlinth(palette, 11.4, 7.4, 0.72, 0.16, 'Dangai_Base_Plinth');
  foundation.add(plinth);
  const deckY = 0.72;

  // Front stone approach steps flanked by low granite cheek-walls
  for (let i = 0; i < 3; i++) {
    const step = makeInkedMesh(
      new THREE.BoxGeometry(5.2 - i * 0.22, 0.22 * (i + 1), 0.38),
      palette.stone,
      palette,
      { subtleEdges: true },
    );
    step.position.set(0, 0.11 * (i + 1), 3.76 - i * 0.3);
    foundation.add(step);
  }
  for (const cx of [-2.76, 2.76]) {
    const cheek = makeInkedMesh(
      new THREE.BoxGeometry(0.34, 0.68, 1.08),
      palette.stoneDark,
      palette,
      { subtleEdges: true },
    );
    cheek.position.set(cx, 0.34, 3.45);
    foundation.add(cheek);
  }

  // Carved stone portal threshold runway running straight into the Precipice tunnel
  const runway = makeInkedMesh(
    new THREE.BoxGeometry(4.95, 0.08, 6.2),
    palette.stoneDark,
    palette,
    { subtleEdges: true },
  );
  runway.position.set(0, deckY + 0.04, -0.15);
  foundation.add(runway);

  // Deep interdimensional Precipice corridor outer stone & crimson-lacquer tunnel ribs (3 vaults along Z)
  for (let i = 0; i < 3; i++) {
    const rz = 1.15 - i * 2.1;
    const isFront = i === 0;
    const wallH = isFront ? 5.65 : 5.35;

    for (const sign of [-1, 1] as const) {
      const pier = makeInkedMesh(
        new THREE.BoxGeometry(1.65, wallH, 1.35),
        isFront ? palette.plaster : palette.stoneDark,
        palette,
        { name: `Dangai_Vault_Pier_${i + 1}_${sign < 0 ? 'W' : 'E'}` },
      );
      pier.position.set(sign * 3.55, deckY + wallH * 0.5, rz);
      structure.add(pier);

      // Front Senkaimon timber corner posts, waist-rail trim & crimson under-eave brackets
      if (isFront) {
        const outerPost = createTimberPillar(palette, wallH + 0.18, 0.2, palette.woodDark, true);
        outerPost.position.set(sign * 4.32, deckY, rz + 0.58);
        structure.add(outerPost);

        const innerPost = createTimberPillar(palette, wallH + 0.18, 0.18, palette.lacquerAccent, true);
        innerPost.position.set(sign * 2.72, deckY, rz + 0.58);
        structure.add(innerPost);

        const waistRail = makeInkedMesh(
          new THREE.BoxGeometry(1.78, 0.22, 1.48),
          palette.woodDark,
          palette,
          { subtleEdges: true },
        );
        waistRail.position.set(sign * 3.55, deckY + 2.55, rz);
        details.add(waistRail);

        const bracket = makeInkedMesh(
          new THREE.BoxGeometry(0.46, 0.42, 0.68),
          palette.lacquerAccent,
          palette,
          { subtleEdges: true },
        );
        bracket.position.set(sign * 3.55, deckY + wallH - 0.16, rz + 0.72);
        details.add(bracket);
      }

      // Glowing violet/cyan Koryu Restricting Current inner wall energy slabs + trim frames
      const koryu = makeInkedMesh(
        new THREE.BoxGeometry(0.24, wallH - 0.75, 1.5),
        i % 2 === 0 ? palette.huecoDomeViolet : palette.huecoReishiCyan,
        palette,
        { noEdges: true },
      );
      koryu.position.set(sign * 2.64, deckY + wallH * 0.48, rz);
      details.add(koryu);

      const koryuCore = makeInkedMesh(
        new THREE.BoxGeometry(0.1, wallH - 1.35, 0.42),
        palette.lanternGlow,
        palette,
        { noEdges: true },
      );
      koryuCore.position.set(sign * 2.54, deckY + wallH * 0.48, rz);
      details.add(koryuCore);
    }

    // Overhead Precipice vault cross-lintel + underside glowing Koryu energy ceiling rib
    const lintel = makeInkedMesh(
      new THREE.BoxGeometry(9.05, 1.05, 1.42),
      isFront ? palette.lacquerAccent : palette.stoneDark,
      palette,
      { name: `Dangai_Vault_Arch_${i + 1}` },
    );
    lintel.position.set(0, deckY + wallH + 0.35, rz);
    structure.add(lintel);

    const overheadEnergy = makeInkedMesh(
      new THREE.BoxGeometry(5.4, 0.18, 0.48),
      i % 2 === 0 ? palette.huecoReishiCyan : palette.huecoDomeViolet,
      palette,
      { noEdges: true },
    );
    overheadEnergy.position.set(0, deckY + wallH - 0.12, rz);
    details.add(overheadEnergy);
  }

  // Ornate gilded Senkaimon calligraphy signboard + hanging white Kido paper sealing talismans!
  const signFrame = makeInkedMesh(
    new THREE.BoxGeometry(2.55, 1.08, 0.24),
    palette.woodDark,
    palette,
    { name: 'Dangai_Senkaimon_Plaque' },
  );
  signFrame.position.set(0, deckY + 6.02, 1.94);
  details.add(signFrame);

  const signGold = makeInkedMesh(
    new THREE.BoxGeometry(2.15, 0.72, 0.28),
    palette.metalGold,
    palette,
    { subtleEdges: true },
  );
  signGold.position.set(0, deckY + 6.02, 1.95);
  details.add(signGold);

  // 5 Hanging white paper Kido sealing talismans (Ofuda) beneath the front Senkaimon lintel
  for (const tx of [-1.85, -0.95, 0, 0.95, 1.85]) {
    const talisman = makeInkedMesh(
      new THREE.BoxGeometry(0.24, 0.68, 0.06),
      palette.plaster,
      palette,
      { subtleEdges: true },
    );
    talisman.position.set(tx, deckY + 5.15, 1.88);
    details.add(talisman);

    const sealMark = makeInkedMesh(
      new THREE.BoxGeometry(0.08, 0.42, 0.08),
      palette.lacquerAccent,
      palette,
      { noEdges: true },
    );
    sealMark.position.set(tx, deckY + 5.15, 1.89);
    details.add(sealMark);
  }

  // Swirling dark Dangai interdimensional horizon wall + concentric glowing rift portal frame at rear (-Z)
  const voidCore = makeInkedMesh(
    new THREE.BoxGeometry(5.55, 5.15, 0.38),
    palette.huecoGarganta,
    palette,
    { name: 'Dangai_Dimension_Void' },
  );
  voidCore.position.set(0, deckY + 2.58, -3.15);
  structure.add(voidCore);

  const riftRingOuter = makeInkedMesh(
    new THREE.TorusGeometry(1.92, 0.14, 8, 20),
    palette.huecoDomeViolet,
    palette,
    { noEdges: true },
  );
  riftRingOuter.position.set(0, deckY + 2.62, -2.86);
  details.add(riftRingOuter);

  const riftRingInner = makeInkedMesh(
    new THREE.TorusGeometry(1.22, 0.09, 8, 16),
    palette.huecoReishiCyan,
    palette,
    { noEdges: true },
  );
  riftRingInner.position.set(0, deckY + 2.62, -2.82);
  details.add(riftRingInner);

  // Sweeping traditional Seireitei kawara roof crowning the front Dangai Senkaimon portal
  const portalRoof = createRoofAssembly(palette, {
    baseW: 11.4,
    baseD: 7.1,
    ridgeW: 7.6,
    ridgeD: 0.48,
    height: 2.38,
    withGableInfill: true,
    withGoldFinials: true,
    name: 'Dangai_Portal_Roof',
  });
  portalRoof.position.set(0, deckY + 6.42, -0.95);
  roof.add(portalRoof);

  // Animated twin heavy wooden Senkaimon barrier doors with plank ribs, iron hinge straps & golden crests!
  for (const sign of [-1, 1] as const) {
    const pivot = new THREE.Group();
    pivot.name = sign < 0 ? 'Dangai_Gate_Left_Pivot' : 'Dangai_Gate_Right_Pivot';
    pivot.position.set(sign * 2.52, deckY, 1.65);

    const leafW = 2.46;
    const leafH = 4.68;
    const leaf = makeInkedMesh(
      new THREE.BoxGeometry(leafW, leafH, 0.22),
      palette.woodDark,
      palette,
      { name: 'Dangai_Senkaimon_Gate_Leaf' },
    );
    leaf.position.set(-sign * (leafW * 0.5), leafH * 0.5, 0);
    pivot.add(leaf);

    // Lower bronze armored kick-plate
    const kickPlate = makeInkedMesh(
      new THREE.BoxGeometry(leafW - 0.12, 0.56, 0.26),
      palette.metalIron,
      palette,
      { subtleEdges: true },
    );
    kickPlate.position.set(-sign * (leafW * 0.5), 0.34, 0);
    pivot.add(kickPlate);

    for (const by of [1.15, 2.5, 3.88]) {
      const bar = makeInkedMesh(
        new THREE.BoxGeometry(leafW - 0.12, 0.2, 0.28),
        palette.metalIron,
        palette,
        { noEdges: true },
      );
      bar.position.set(-sign * (leafW * 0.5), by, 0);
      pivot.add(bar);
    }

    const crestRim = makeInkedMesh(
      new THREE.CylinderGeometry(0.46, 0.46, 0.12, 8),
      palette.lacquerAccent,
      palette,
      { subtleEdges: true },
    );
    crestRim.rotation.x = Math.PI / 2;
    crestRim.position.set(-sign * (leafW * 0.45), 2.52, 0.14);
    pivot.add(crestRim);

    const crest = makeInkedMesh(
      new THREE.OctahedronGeometry(0.36, 0),
      palette.metalGold,
      palette,
      { subtleEdges: true },
    );
    crest.scale.set(1, 1, 0.38);
    crest.position.set(-sign * (leafW * 0.45), 2.52, 0.2);
    pivot.add(crest);

    details.add(pivot);
    piece.animatedGates.push({ pivot, sign, maxAngle: 1.12 });
  }

  // Twin ornate Kido anchor obelisk lanterns flanking the front portal steps
  for (const sx of [-4.65, 4.65]) {
    const baseStep = makeInkedMesh(
      new THREE.BoxGeometry(0.86, 0.34, 0.86),
      palette.stoneDark,
      palette,
      { subtleEdges: true },
    );
    baseStep.position.set(sx, deckY + 0.17, 2.55);
    structure.add(baseStep);

    const post = makeInkedMesh(
      new THREE.BoxGeometry(0.54, 2.15, 0.54),
      palette.stone,
      palette,
    );
    post.position.set(sx, deckY + 0.34 + 1.075, 2.55);
    structure.add(post);

    const collar = makeInkedMesh(
      new THREE.BoxGeometry(0.68, 0.16, 0.68),
      palette.metalIron,
      palette,
      { subtleEdges: true },
    );
    collar.position.set(sx, deckY + 2.5, 2.55);
    details.add(collar);

    const crystal = makeInkedMesh(
      new THREE.OctahedronGeometry(0.36, 0),
      palette.huecoReishiCyan,
      palette,
      { subtleEdges: true },
    );
    crystal.position.set(sx, deckY + 2.92, 2.55);
    details.add(crystal);

    const cap = makeInkedMesh(
      new THREE.ConeGeometry(0.46, 0.34, 4),
      palette.roofRidge,
      palette,
      { subtleEdges: true },
    );
    cap.rotation.y = Math.PI / 4;
    cap.position.set(sx, deckY + 3.4, 2.55);
    roof.add(cap);
  }

  return piece;
}

/**
 * 2. SHIHOIN GREAT NOBLE ESTATE (3x2 cells = 12m x 8m, H ~9.2m)
 * Grand ancestral Shoin-zukuri manor of the Shihoin Great Noble Clan:
 * battered ishigaki terrace with approach steps & shoe-removal stone, warm cedar engawa deck
 * wrapped in a dark-timber koran balustrade with gilded giboshi post caps, timber-framed 1F walls
 * with cedar wainscoting & recessed kumiko lattice side windows, animated twin noble shoji doors
 * beneath a backlit ranma transom, sweeping double-tier kawara roof, 2F balcony watch-pavilion
 * with gilded crest medallion, crossbarred clan banner standards, and carved stone toro lanterns.
 */
function buildShihoinNobleEstate(palette: SoulSocietyMaterialPalette): BuiltKitPiece {
  const piece = createEmptySsOpenWorldPiece('shihoinNobleEstate');
  const { foundation, structure, details, roof } = piece.layers;

  const basePlinth = createIshigakiPlinth(palette, 11.4, 7.4, 0.88, 0.16, 'Shihoin_Base_Plinth');
  foundation.add(basePlinth);
  const floorY = 0.88;

  // Front stone entry steps + flat granite kutsunugi-ishi stepping stone
  for (let i = 0; i < 3; i++) {
    const step = makeInkedMesh(
      new THREE.BoxGeometry(3.4 - i * 0.2, 0.26 * (i + 1), 0.38),
      palette.stone,
      palette,
      { subtleEdges: true },
    );
    step.position.set(0, 0.13 * (i + 1), 3.75 - i * 0.3);
    foundation.add(step);
  }

  // Raised dark-cypress engawa veranda deck
  const veranda = makeInkedMesh(
    new THREE.BoxGeometry(10.2, 0.22, 6.2),
    palette.woodWarm,
    palette,
    { name: 'Shihoin_Engawa_Deck', subtleEdges: true },
  );
  veranda.position.set(0, floorY + 0.11, -0.15);
  foundation.add(veranda);
  const deckY = floorY + 0.22;

  // Main Noble Manor 1F core walls (white shikkui plaster with cedar wainscoting & timber joinery)
  const mainBody = makeInkedMesh(
    new THREE.BoxGeometry(8.8, 3.25, 4.4),
    palette.plaster,
    palette,
    { name: 'Shihoin_Main_Hall_1F' },
  );
  mainBody.position.set(0, deckY + 1.625, -0.65);
  structure.add(mainBody);

  // Dark cedar koshita lower wainscoting & horizontal nageshi tie-beams around 1F facade
  const wainscot = makeInkedMesh(
    new THREE.BoxGeometry(8.94, 0.92, 4.54),
    palette.woodDark,
    palette,
    { subtleEdges: true },
  );
  wainscot.position.set(0, deckY + 0.46, -0.65);
  structure.add(wainscot);

  const nageshi = makeInkedMesh(
    new THREE.BoxGeometry(9.02, 0.18, 4.62),
    palette.woodDark,
    palette,
    { subtleEdges: true },
  );
  nageshi.position.set(0, deckY + 2.74, -0.65);
  details.add(nageshi);

  // Corner & wing vertical dark-timber pilasters framing the plaster bays
  for (const px of [-4.4, -2.15, 2.15, 4.4]) {
    for (const pz of [-2.85, 1.55]) {
      const pilaster = makeInkedMesh(
        new THREE.BoxGeometry(0.22, 3.26, 0.22),
        palette.woodDark,
        palette,
        { subtleEdges: true },
      );
      pilaster.position.set(px, deckY + 1.63, pz);
      structure.add(pilaster);
    }
  }

  // Flanking warm kumiko shoji windows on left & right 1F wings + backlit ranma transom above doorway
  for (const wx of [-3.28, 3.28]) {
    const winFrame = makeInkedMesh(
      new THREE.BoxGeometry(1.56, 1.38, 0.16),
      palette.woodDark,
      palette,
      { subtleEdges: true },
    );
    winFrame.position.set(wx, deckY + 1.82, 1.56);
    details.add(winFrame);

    const winPane = makeInkedMesh(
      new THREE.BoxGeometry(1.32, 1.12, 0.2),
      palette.shoji,
      palette,
      { noEdges: true },
    );
    winPane.position.set(wx, deckY + 1.82, 1.57);
    details.add(winPane);
  }

  // Backlit transom lattice (ranma) above the animated shoji doors
  const ranma = makeInkedMesh(
    new THREE.BoxGeometry(3.68, 0.36, 0.14),
    palette.lanternGlow,
    palette,
    { subtleEdges: true },
  );
  ranma.position.set(0, deckY + 2.98, 1.58);
  details.add(ranma);

  // Timber columns around the veranda perimeter + traditional koran veranda balustrade!
  for (const cx of [-4.6, -2.1, 2.1, 4.6]) {
    const col = createTimberPillar(palette, 3.28, 0.22, palette.woodDark);
    col.name = 'Shihoin_Veranda_Pillar';
    col.position.set(cx, deckY, 2.25);
    structure.add(col);
  }

  // Engawa koran balustrade flanking the front entry opening + gilded giboshi newel caps
  for (const sign of [-1, 1] as const) {
    const railTop = makeInkedMesh(
      new THREE.BoxGeometry(2.65, 0.1, 0.14),
      palette.woodDark,
      palette,
      { subtleEdges: true },
    );
    railTop.position.set(sign * 3.35, deckY + 0.86, 2.78);
    details.add(railTop);

    const railMid = makeInkedMesh(
      new THREE.BoxGeometry(2.65, 0.08, 0.1),
      palette.woodWarm,
      palette,
      { subtleEdges: true },
    );
    railMid.position.set(sign * 3.35, deckY + 0.46, 2.78);
    details.add(railMid);

    for (const bx of [sign * 2.02, sign * 3.35, sign * 4.68]) {
      const baluster = makeInkedMesh(
        new THREE.BoxGeometry(0.14, 0.92, 0.14),
        palette.woodDark,
        palette,
      );
      baluster.position.set(bx, deckY + 0.46, 2.78);
      details.add(baluster);

      const giboshi = makeInkedMesh(
        new THREE.SphereGeometry(0.095, 8, 6),
        palette.metalGold,
        palette,
        { noEdges: true },
      );
      giboshi.position.set(bx, deckY + 0.98, 2.78);
      details.add(giboshi);
    }
  }

  // Veranda timber eaves tie beam supporting the 1F roof
  const eaveBeam = makeInkedMesh(
    new THREE.BoxGeometry(9.6, 0.26, 0.26),
    palette.woodDark,
    palette,
  );
  eaveBeam.position.set(0, deckY + 3.18, 2.25);
  structure.add(eaveBeam);

  // Animated twin noble shoji sliding doors at the front shoin hall entrance!
  for (const sign of [-1, 1] as const) {
    const closedX = sign * 0.92;
    const doorGroup = new THREE.Group();
    doorGroup.name = sign < 0 ? 'Shihoin_Shoji_Left' : 'Shihoin_Shoji_Right';
    doorGroup.position.set(closedX, deckY + 1.38, 1.62);

    const frame = makeInkedMesh(
      new THREE.BoxGeometry(1.82, 2.66, 0.11),
      palette.woodDark,
      palette,
      { subtleEdges: true },
    );
    doorGroup.add(frame);

    const panel = makeInkedMesh(
      new THREE.BoxGeometry(1.58, 2.02, 0.13),
      palette.shoji,
      palette,
      { noEdges: true },
    );
    panel.position.y = 0.18;
    doorGroup.add(panel);

    details.add(doorGroup);
    piece.animatedShoji.push({
      mesh: doorGroup,
      closedX,
      openOffsetX: sign * 1.18,
    });
  }

  // Sweeping lower tier kawara roof over the main hall & veranda
  const lowerRoof = createRoofAssembly(palette, {
    baseW: 11.2,
    baseD: 6.6,
    ridgeW: 7.4,
    ridgeD: 0.45,
    height: 1.55,
    withGableInfill: true,
    withGoldFinials: true,
    isSkirt: true,
    name: 'Shihoin_Lower_Roof',
  });
  lowerRoof.position.set(0, deckY + 3.22, -0.15);
  roof.add(lowerRoof);

  // Upper 2F Noble Clan Watch-Pavilion room with timber corner posts & balcony rail
  const upperRoom = makeInkedMesh(
    new THREE.BoxGeometry(5.6, 2.35, 3.4),
    palette.plaster,
    palette,
    { name: 'Shihoin_Upper_Pavilion_2F' },
  );
  upperRoom.position.set(0, deckY + 4.85, -0.45);
  structure.add(upperRoom);

  for (const ux of [-2.82, 2.82]) {
    for (const uz of [-2.16, 1.26]) {
      const upPost = makeInkedMesh(
        new THREE.BoxGeometry(0.2, 2.36, 0.2),
        palette.woodDark,
        palette,
        { subtleEdges: true },
      );
      upPost.position.set(ux, deckY + 4.85, uz);
      structure.add(upPost);
    }
  }

  // 2F Front decorative balcony railing + gilded Shihoin crest medallion
  const balcDeck = makeInkedMesh(
    new THREE.BoxGeometry(5.95, 0.14, 0.65),
    palette.woodDark,
    palette,
    { subtleEdges: true },
  );
  balcDeck.position.set(0, deckY + 4.22, 1.48);
  structure.add(balcDeck);

  const balcRail = makeInkedMesh(
    new THREE.BoxGeometry(5.88, 0.1, 0.1),
    palette.lacquerAccent,
    palette,
    { subtleEdges: true },
  );
  balcRail.position.set(0, deckY + 4.78, 1.72);
  details.add(balcRail);

  for (const bx of [-2.82, -1.42, 0, 1.42, 2.82]) {
    const bPost = makeInkedMesh(
      new THREE.BoxGeometry(0.11, 0.56, 0.11),
      palette.woodDark,
      palette,
    );
    bPost.position.set(bx, deckY + 4.5, 1.72);
    details.add(bPost);
  }

  // Gold-framed clan crest lattice window on the 2F facade
  const upperWinFrame = makeInkedMesh(
    new THREE.BoxGeometry(2.92, 1.28, 0.16),
    palette.woodDark,
    palette,
    { subtleEdges: true },
  );
  upperWinFrame.position.set(0, deckY + 5.1, 1.26);
  details.add(upperWinFrame);

  const upperWin = makeInkedMesh(
    new THREE.BoxGeometry(2.62, 1.04, 0.2),
    palette.shoji,
    palette,
    { noEdges: true },
  );
  upperWin.position.set(0, deckY + 5.1, 1.28);
  details.add(upperWin);

  const kamonCrest = makeInkedMesh(
    new THREE.CylinderGeometry(0.36, 0.36, 0.12, 12),
    palette.metalGold,
    palette,
    { subtleEdges: true },
  );
  kamonCrest.rotation.x = Math.PI / 2;
  kamonCrest.position.set(0, deckY + 5.98, 1.32);
  details.add(kamonCrest);

  // Crown 2F irimoya roof with gilded Shihoin crest finial
  const upperRoof = createRoofAssembly(palette, {
    baseW: 7.4,
    baseD: 4.9,
    ridgeW: 4.4,
    ridgeD: 0.42,
    height: 1.95,
    withGableInfill: true,
    withGoldFinials: true,
    name: 'Shihoin_Upper_Roof',
  });
  upperRoof.position.set(0, deckY + 6.0, -0.45);
  roof.add(upperRoof);

  // Twin gilded Shihoin clan banner standards (with crossbars & finials) + carved stone toro lanterns
  for (const sx of [-3.65, 3.65]) {
    const pole = makeInkedMesh(
      new THREE.CylinderGeometry(0.06, 0.08, 3.2, 6),
      palette.woodDark,
      palette,
    );
    pole.position.set(sx, deckY + 1.6, 2.78);
    structure.add(pole);

    const crossBar = makeInkedMesh(
      new THREE.BoxGeometry(0.88, 0.08, 0.08),
      palette.woodDark,
      palette,
    );
    crossBar.position.set(sx, deckY + 3.02, 2.82);
    details.add(crossBar);

    const spearTip = makeInkedMesh(
      new THREE.OctahedronGeometry(0.11, 0),
      palette.metalGold,
      palette,
      { noEdges: true },
    );
    spearTip.position.set(sx, deckY + 3.26, 2.78);
    details.add(spearTip);

    const banner = makeInkedMesh(
      new THREE.BoxGeometry(0.72, 1.78, 0.06),
      palette.academyRoofGold,
      palette,
      { name: 'Shihoin_Clan_Banner', subtleEdges: true },
    );
    banner.position.set(sx, deckY + 2.08, 2.84);
    details.add(banner);

    const bannerTrim = makeInkedMesh(
      new THREE.BoxGeometry(0.74, 0.14, 0.08),
      palette.lacquerAccent,
      palette,
      { noEdges: true },
    );
    bannerTrim.position.set(sx, deckY + 1.24, 2.84);
    details.add(bannerTrim);
  }

  // Carved stone garden lanterns flanking the approach stairs on the front plinth terrace
  addCarvedStoneToro(structure, details, roof, palette, -2.35, floorY, 3.12, 0.84, 'Shihoin_Toro_W');
  addCarvedStoneToro(structure, details, roof, palette, 2.35, floorY, 3.12, 0.84, 'Shihoin_Toro_E');

  return piece;
}

/**
 * 3. SEIREITEI CANAL 90° BEND (1x1 cell = 4m x 4m, H ~2.6m)
 * Exact flush-snapping 90-degree Seireitei canal elbow connecting +X and +Z canal edges:
 * water level y=0.05 (h=0.08, width=2.72), stone embankments h=0.46, w=0.68 at outer edges
 * and inner quay corner, matching `canalStraight` seamlessly — polished with beveled stone coping
 * caps, wet waterline masonry courses, gilded post giboshi caps, corner mooring bollard, and
 * ornate hooded waterside lantern.
 */
function buildSeireiteiCanalCorner(palette: SoulSocietyMaterialPalette): BuiltKitPiece {
  const piece = createEmptySsOpenWorldPiece('seireiteiCanalCorner');
  const { foundation, structure, details, roof } = piece.layers;

  // L-shaped canal water channel connecting +X and +Z (exact flush match with canalStraight!)
  const waterX = makeInkedMesh(
    new THREE.BoxGeometry(3.36, 0.08, 2.72),
    palette.water,
    palette,
    { name: 'CanalCorner_Water_X', noEdges: true, castShadow: false },
  );
  waterX.position.set(0.32, 0.05, 0);
  foundation.add(waterX);

  const waterZ = makeInkedMesh(
    new THREE.BoxGeometry(2.72, 0.08, 3.36),
    palette.water,
    palette,
    { name: 'CanalCorner_Water_Z', noEdges: true, castShadow: false },
  );
  waterZ.position.set(0, 0.05, 0.32);
  foundation.add(waterZ);

  // Subtle corner river-current shimmer streaks
  for (const [rx, rz, rot] of [
    [0.55, -0.35, 0.12],
    [-0.25, 0.65, Math.PI / 2 - 0.12],
    [0.25, 0.25, -Math.PI / 4],
  ]) {
    const ripple = makeInkedMesh(
      new THREE.BoxGeometry(1.15, 0.03, 0.09),
      palette.plaster,
      palette,
      { noEdges: true, castShadow: false },
    );
    ripple.position.set(rx, 0.095, rz);
    ripple.rotation.y = rot;
    details.add(ripple);
  }

  // Outer North (-Z) & West (-X) embankments + Inner SE quay block (exact flush seam!)
  const bankN = makeInkedMesh(
    new THREE.BoxGeometry(4.0, 0.46, 0.68),
    palette.stone,
    palette,
    { name: 'CanalCorner_Bank_North' },
  );
  bankN.position.set(0, 0.23, -1.66);
  foundation.add(bankN);

  const copingN = makeInkedMesh(
    new THREE.BoxGeometry(4.0, 0.09, 0.74),
    palette.stoneDark,
    palette,
    { subtleEdges: true },
  );
  copingN.position.set(0, 0.48, -1.64);
  foundation.add(copingN);

  const bankW = makeInkedMesh(
    new THREE.BoxGeometry(0.68, 0.46, 4.0),
    palette.stone,
    palette,
    { name: 'CanalCorner_Bank_West' },
  );
  bankW.position.set(-1.66, 0.23, 0);
  foundation.add(bankW);

  const copingW = makeInkedMesh(
    new THREE.BoxGeometry(0.74, 0.09, 4.0),
    palette.stoneDark,
    palette,
    { subtleEdges: true },
  );
  copingW.position.set(-1.64, 0.48, 0);
  foundation.add(copingW);

  const innerQuay = makeInkedMesh(
    new THREE.BoxGeometry(0.68, 0.46, 0.68),
    palette.stone,
    palette,
    { name: 'CanalCorner_Inner_Quay' },
  );
  innerQuay.position.set(1.66, 0.23, 1.66);
  foundation.add(innerQuay);

  const innerCoping = makeInkedMesh(
    new THREE.BoxGeometry(0.74, 0.09, 0.74),
    palette.stoneDark,
    palette,
    { subtleEdges: true },
  );
  innerCoping.position.set(1.64, 0.48, 1.64);
  foundation.add(innerCoping);

  // Wooden boat-mooring bollard post on the inner SE quay corner
  const bollard = makeInkedMesh(
    new THREE.CylinderGeometry(0.11, 0.13, 0.62, 7),
    palette.woodDark,
    palette,
    { subtleEdges: true },
  );
  bollard.position.set(1.62, 0.8, 1.62);
  details.add(bollard);

  // Matching embankment parapet posts (with gilded giboshi caps) & twin timber rails
  for (const px of [-1.56, 0, 1.56]) {
    const post = makeInkedMesh(new THREE.BoxGeometry(0.18, 0.72, 0.18), palette.stoneDark, palette);
    post.position.set(px, 0.76, -1.56);
    details.add(post);

    if (px !== -1.56) {
      const cap = makeInkedMesh(new THREE.SphereGeometry(0.08, 7, 6), palette.metalGold, palette, {
        noEdges: true,
      });
      cap.position.set(px, 1.16, -1.56);
      details.add(cap);
    }
  }
  const railN = makeInkedMesh(new THREE.BoxGeometry(3.48, 0.1, 0.12), palette.woodDark, palette);
  railN.position.set(0.1, 1.0, -1.56);
  details.add(railN);

  const midRailN = makeInkedMesh(new THREE.BoxGeometry(3.48, 0.07, 0.08), palette.woodWarm, palette);
  midRailN.position.set(0.1, 0.72, -1.56);
  details.add(midRailN);

  for (const pz of [0, 1.56]) {
    const post = makeInkedMesh(new THREE.BoxGeometry(0.18, 0.72, 0.18), palette.stoneDark, palette);
    post.position.set(-1.56, 0.76, pz);
    details.add(post);

    const cap = makeInkedMesh(new THREE.SphereGeometry(0.08, 7, 6), palette.metalGold, palette, {
      noEdges: true,
    });
    cap.position.set(-1.56, 1.16, pz);
    details.add(cap);
  }
  const railW = makeInkedMesh(new THREE.BoxGeometry(0.12, 0.1, 3.48), palette.woodDark, palette);
  railW.position.set(-1.56, 1.0, 0.1);
  details.add(railW);

  const midRailW = makeInkedMesh(new THREE.BoxGeometry(0.08, 0.07, 3.48), palette.woodWarm, palette);
  midRailW.position.set(-1.56, 0.72, 0.1);
  details.add(midRailW);

  // Ornate corner timber waterside lantern post with bracketed firebox & sweeping roof cap
  const lampPost = makeInkedMesh(
    new THREE.BoxGeometry(0.2, 1.72, 0.2),
    palette.woodDark,
    palette,
  );
  lampPost.position.set(-1.56, 0.52 + 0.86, -1.56);
  structure.add(lampPost);

  const lampTray = makeInkedMesh(
    new THREE.BoxGeometry(0.46, 0.1, 0.46),
    palette.woodDark,
    palette,
    { subtleEdges: true },
  );
  lampTray.position.set(-1.56, 2.08, -1.56);
  details.add(lampTray);

  const lampBox = makeInkedMesh(
    new THREE.BoxGeometry(0.36, 0.46, 0.36),
    palette.lanternGlow,
    palette,
  );
  lampBox.position.set(-1.56, 2.34, -1.56);
  details.add(lampBox);

  const lampCap = makeInkedMesh(
    new THREE.ConeGeometry(0.48, 0.32, 4),
    palette.roofRidge,
    palette,
  );
  lampCap.rotation.y = Math.PI / 4;
  lampCap.position.set(-1.56, 2.72, -1.56);
  roof.add(lampCap);

  return piece;
}

/**
 * 4. RUKONGAI FLAGSTONE CORNER (1x1 cell = 4m x 4m, H ~2.2m)
 * Exact flush-snapping 90-degree Rukongai stone-paved street bend connecting +X and +Z
 * (`dirtBed h=0.14`, flagstone paving `y=0.16, w=2.05`, curbs at `±1.12`) — polished with
 * staggered individual cut granite flagstones, traditional hooded wooden street lantern (andon),
 * carved roadside stone milestone on a stepped plinth, and wooden rainwater cask.
 */
function buildRukongaiStreetCorner(palette: SoulSocietyMaterialPalette): BuiltKitPiece {
  const piece = createEmptySsOpenWorldPiece('rukongaiStreetCorner');
  const { foundation, structure, details, roof } = piece.layers;

  const dirtBed = makeInkedMesh(
    new THREE.BoxGeometry(4.0, 0.14, 4.0),
    palette.rukongaiDirt,
    palette,
    { name: 'RukongaiCorner_Dirt_Base', subtleEdges: true },
  );
  dirtBed.position.y = 0.07;
  foundation.add(dirtBed);

  // L-shaped granite flagstone roadbed (exact flush match with rukongaiFlagstoneRoad!)
  const legX = makeInkedMesh(
    new THREE.BoxGeometry(3.025, 0.08, 2.05),
    palette.stone,
    palette,
    { name: 'RukongaiCorner_Slab_X', subtleEdges: true },
  );
  legX.position.set(0.4875, 0.16, 0);
  foundation.add(legX);

  const legZ = makeInkedMesh(
    new THREE.BoxGeometry(2.05, 0.082, 3.025),
    palette.stone,
    palette,
    { name: 'RukongaiCorner_Slab_Z', subtleEdges: true },
  );
  legZ.position.set(0, 0.161, 0.4875);
  foundation.add(legZ);

  // Subtle individual inset cut-granite flagstones along the bend for hand-crafted street texture
  const stones: Array<[number, number, number, number]> = [
    [-0.38, -0.38, 0.86, 0.86],
    [0.58, -0.35, 0.88, 0.78],
    [1.48, -0.38, 0.78, 0.82],
    [0.56, 0.42, 0.84, 0.72],
    [1.48, 0.4, 0.78, 0.76],
    [-0.4, 0.56, 0.82, 0.82],
    [-0.38, 1.48, 0.84, 0.78],
    [0.44, 1.46, 0.76, 0.78],
  ];
  stones.forEach(([sx, sz, sw, sd], idx) => {
    const paver = makeInkedMesh(
      new THREE.BoxGeometry(sw, 0.03, sd),
      idx % 2 === 0 ? palette.ground : palette.stone,
      palette,
      { subtleEdges: true, castShadow: false },
    );
    paver.position.set(sx, 0.205, sz);
    details.add(paver);
  });

  // Outer drainage curbs along -Z and -X sides + inner SE corner quay curb
  const curbN = makeInkedMesh(
    new THREE.BoxGeometry(3.12, 0.12, 0.2),
    palette.stoneDark,
    palette,
    { subtleEdges: true },
  );
  curbN.position.set(0.44, 0.165, -1.12);
  details.add(curbN);

  const curbW = makeInkedMesh(
    new THREE.BoxGeometry(0.2, 0.12, 3.12),
    palette.stoneDark,
    palette,
    { subtleEdges: true },
  );
  curbW.position.set(-1.12, 0.165, 0.44);
  details.add(curbW);

  const curbInner = makeInkedMesh(
    new THREE.BoxGeometry(0.95, 0.12, 0.95),
    palette.stoneDark,
    palette,
    { subtleEdges: true },
  );
  curbInner.position.set(1.52, 0.165, 1.52);
  details.add(curbInner);

  // Traditional hooded wooden street-corner lantern (Andon) on the outer NW shoulder
  const postBase = makeInkedMesh(
    new THREE.BoxGeometry(0.36, 0.22, 0.36),
    palette.stone,
    palette,
    { subtleEdges: true },
  );
  postBase.position.set(-1.55, 0.24, -1.55);
  structure.add(postBase);

  const post = makeInkedMesh(
    new THREE.BoxGeometry(0.16, 1.65, 0.16),
    palette.woodDark,
    palette,
    { name: 'RukongaiCorner_Lantern_Post' },
  );
  post.position.set(-1.55, 0.34 + 0.825, -1.55);
  structure.add(post);

  const crossBrace = makeInkedMesh(
    new THREE.BoxGeometry(0.42, 0.1, 0.42),
    palette.woodDark,
    palette,
  );
  crossBrace.position.set(-1.55, 1.88, -1.55);
  details.add(crossBrace);

  const lamp = makeInkedMesh(
    new THREE.BoxGeometry(0.3, 0.36, 0.3),
    palette.lanternGlow,
    palette,
  );
  lamp.position.set(-1.55, 2.08, -1.55);
  details.add(lamp);

  const cap = makeInkedMesh(
    new THREE.ConeGeometry(0.38, 0.24, 4),
    palette.roofRidge,
    palette,
  );
  cap.rotation.y = Math.PI / 4;
  cap.position.set(-1.55, 2.36, -1.55);
  roof.add(cap);

  // Carved district granite milestone + small wooden rainwater cask tucked on the inner corner
  const milestone = makeInkedMesh(
    new THREE.BoxGeometry(0.34, 0.78, 0.28),
    palette.stone,
    palette,
    { subtleEdges: true },
  );
  milestone.position.set(1.48, 0.22 + 0.39, 1.56);
  structure.add(milestone);

  const milestoneCap = makeInkedMesh(
    new THREE.BoxGeometry(0.42, 0.1, 0.34),
    palette.stoneDark,
    palette,
    { subtleEdges: true },
  );
  milestoneCap.position.set(1.48, 1.02, 1.56);
  details.add(milestoneCap);

  const cask = makeInkedMesh(
    new THREE.CylinderGeometry(0.24, 0.22, 0.56, 8),
    palette.woodWarm,
    palette,
    { subtleEdges: true },
  );
  cask.position.set(-1.52, 0.14 + 0.28, -0.78);
  details.add(cask);

  const caskBand = makeInkedMesh(
    new THREE.CylinderGeometry(0.25, 0.25, 0.06, 8),
    palette.metalIron,
    palette,
    { noEdges: true },
  );
  caskBand.position.set(-1.52, 0.42, -0.78);
  details.add(caskBand);

  return piece;
}

/**
 * 5. SEIREITEI ISHIGAKI CLIFF WALL (2x1 cells = 8m x 4m, H ~5.8m)
 * Modular 8m snap-flush elevated Seireitei hillside & stone castle retaining terrace:
 * battered trapezoidal ishigaki stone lower masonry wall (exact flush x=[-4.0..+4.0]),
 * rugged rock bluff upper stratum, lush mossy hilltop terrace with twin-rail wooden guard
 * balustrade & trail lantern, an AAAA Anime Japanese Cedar tree (from foliageHelpers), and
 * mossy hillside boulders along the cliff toe!
 */
function buildSeireiteiCliffTerrace(palette: SoulSocietyMaterialPalette): BuiltKitPiece {
  const piece = createEmptySsOpenWorldPiece('seireiteiCliffTerrace');
  const { foundation, structure, details, roof } = piece.layers;

  const base = makeInkedMesh(
    new THREE.BoxGeometry(8.0, 0.28, 3.8),
    palette.stoneDark,
    palette,
    { name: 'SeireiteiCliff_Base' },
  );
  base.position.y = 0.14;
  foundation.add(base);

  // Full 8m flush battered castle ishigaki retaining wall (tapers in Z only so X stays 100% flush!)
  const lowerWall = createMansardRoof(palette, {
    botW: 8.0,
    botD: 3.32,
    topW: 8.0,
    topD: 2.72,
    height: 2.42,
    material: palette.stone,
    name: 'SeireiteiCliff_Ishigaki_Lower',
  });
  lowerWall.position.set(0, 0.28, -0.26);
  structure.add(lowerWall);

  // Stone castle retaining cornice band separating ishigaki masonry from upper hillside bluff
  const stoneCornice = makeInkedMesh(
    new THREE.BoxGeometry(8.0, 0.22, 2.86),
    palette.stoneDark,
    palette,
    { subtleEdges: true },
  );
  stoneCornice.position.set(0, 2.74, -0.36);
  structure.add(stoneCornice);

  // Projecting stone drainage ribs bracing the castle wall face
  for (const bx of [-2.4, 0.4, 2.85]) {
    const buttress = createMansardRoof(palette, {
      botW: 0.72,
      botD: 0.56,
      topW: 0.48,
      topD: 0.24,
      height: 2.38,
      material: palette.stoneDark,
      name: 'SeireiteiCliff_Buttress',
    });
    buttress.position.set(bx, 0.28, 1.38);
    structure.add(buttress);
  }

  // Upper rocky hillside bluff tapering slightly upward
  const upperWall = createMansardRoof(palette, {
    botW: 8.0,
    botD: 2.66,
    topW: 8.0,
    topD: 2.36,
    height: 1.42,
    material: palette.stoneDark,
    name: 'SeireiteiCliff_Rock_Upper',
  });
  upperWall.position.set(0, 2.82, -0.52);
  structure.add(upperWall);

  // Lush mossy grass hilltop terrace crowning the cliff
  const grassCap = makeInkedMesh(
    new THREE.BoxGeometry(8.0, 0.38, 2.68),
    palette.karakuraGrass,
    palette,
    { name: 'SeireiteiCliff_Moss_Cap', subtleEdges: true },
  );
  grassCap.position.set(0, 4.24 + 0.19, -0.48);
  roof.add(grassCap);

  // Traditional Seireitei cliffside twin-rail timber guard balustrade along the terrace lip
  for (const px of [-3.4, -1.15, 1.15, 3.4]) {
    const post = makeInkedMesh(
      new THREE.BoxGeometry(0.15, 0.84, 0.15),
      palette.woodDark,
      palette,
    );
    post.position.set(px, 4.6 + 0.42, 0.65);
    details.add(post);

    const postCap = makeInkedMesh(
      new THREE.BoxGeometry(0.19, 0.08, 0.19),
      palette.metalIron,
      palette,
      { noEdges: true },
    );
    postCap.position.set(px, 5.46, 0.65);
    details.add(postCap);
  }
  const topRail = makeInkedMesh(
    new THREE.BoxGeometry(7.2, 0.1, 0.12),
    palette.woodWarm,
    palette,
  );
  topRail.position.set(0, 5.3, 0.65);
  details.add(topRail);

  const lowRail = makeInkedMesh(
    new THREE.BoxGeometry(7.2, 0.08, 0.09),
    palette.woodDark,
    palette,
  );
  lowRail.position.set(0, 4.94, 0.65);
  details.add(lowRail);

  // AAAA Anime Japanese Cedar Tree perched organically on the elevated hilltop terrace!
  addAnimeCedarTree(structure, roof, palette, {
    x: -2.05,
    y: 4.56,
    z: -0.48,
    scale: 0.56,
    seed: 612,
    namePrefix: 'SeireiteiCliff_Cedar',
  });

  // Small mossy boulder & stone waymarker on the east end of the upper terrace
  const topRock = makeInkedMesh(
    new THREE.DodecahedronGeometry(0.42, 0),
    palette.stone,
    palette,
    { subtleEdges: true },
  );
  topRock.scale.set(1.25, 0.68, 0.92);
  topRock.position.set(2.25, 4.62 + 0.22, -0.52);
  details.add(topRock);

  // Mossy hillside rock outcrops at the cliff base
  for (const [rx, rz, rr] of [
    [-2.85, 1.48, 0.5],
    [1.35, 1.52, 0.58],
    [3.15, 1.4, 0.44],
  ]) {
    const rock = makeInkedMesh(
      new THREE.DodecahedronGeometry(rr, 0),
      palette.stone,
      palette,
      { subtleEdges: true },
    );
    rock.scale.set(1.25, 0.72, 0.95);
    rock.position.set(rx, 0.28 + rr * 0.34, rz);
    details.add(rock);
  }

  return piece;
}

/**
 * 6. RUKONGAI CEDAR & PINE WOODS (2x2 cells = 8m x 8m, H ~8.4m)
 * Natural open-world Soul Society perimeter forest module for outer Rukongai & Seireitei hills:
 * multi-tiered mossy woodland knoll crowned by 4 lush AAAA Anime Japanese Shrine Cedar trees
 * (hand-painted normal-transferred cedar needle bough cards — zero primitive cones!), stepping
 * stone forest path, miniature wooden wayside hokora shrine, carved stone toro lantern, fallen
 * mossy cedar log, and weathered granite trail boulders.
 */
function buildRukongaiPineForestEdge(palette: SoulSocietyMaterialPalette): BuiltKitPiece {
  const piece = createEmptySsOpenWorldPiece('rukongaiPineForestEdge');
  const { foundation, structure, details, roof } = piece.layers;

  const basePad = makeInkedMesh(
    new THREE.BoxGeometry(7.7, 0.22, 7.7),
    palette.karakuraGrass,
    palette,
    { name: 'RukongaiWoods_Ground', subtleEdges: true },
  );
  basePad.position.y = 0.11;
  foundation.add(basePad);

  // Stepped mossy forest knoll mounds for organic ground elevation
  const knollLower = makeInkedMesh(
    new THREE.CylinderGeometry(3.05, 3.65, 0.46, 10),
    palette.karakuraGrass,
    palette,
    { name: 'RukongaiWoods_Knoll_Lower', subtleEdges: true },
  );
  knollLower.position.set(-0.18, 0.42, -0.35);
  foundation.add(knollLower);

  const knollUpper = makeInkedMesh(
    new THREE.CylinderGeometry(2.05, 2.75, 0.42, 10),
    palette.karakuraGrass,
    palette,
    { name: 'RukongaiWoods_Knoll_Upper', subtleEdges: true },
  );
  knollUpper.position.set(-0.28, 0.78, -0.52);
  foundation.add(knollUpper);

  // Winding flat granite stepping-stone trail across the forest clearing
  for (const [sx, sz, sr] of [
    [0.15, 2.85, 0.44],
    [0.42, 2.05, 0.38],
    [0.2, 1.25, 0.42],
    [-0.18, 0.45, 0.36],
  ]) {
    const distKnoll = Math.hypot(sx + 0.18, sz + 0.35);
    const stepY = distKnoll < 2.2 ? 0.98 : distKnoll < 3.15 ? 0.65 : 0.24;
    const stepStone = makeInkedMesh(
      new THREE.CylinderGeometry(sr, sr * 1.08, 0.1, 7),
      palette.stone,
      palette,
      { subtleEdges: true, castShadow: false },
    );
    stepStone.scale.set(1.18, 1, 0.88);
    stepStone.position.set(sx, stepY, sz);
    details.add(stepStone);
  }

  // 4 Lush AAAA Anime Japanese Shrine Cedar (Sugi) trees replacing all primitive cone shapes!
  const cedarSpecs: Array<[number, number, number, number, number]> = [
    [-1.72, -1.62, 0.62, 1.12, 811],
    [1.78, -1.42, 0.58, 1.02, 823],
    [-1.88, 1.68, 0.2, 0.92, 839],
    [1.68, 1.76, 0.2, 0.96, 853],
  ];
  cedarSpecs.forEach(([tx, tz, ty, scale, seed], idx) => {
    addAnimeCedarTree(structure, roof, palette, {
      x: tx,
      y: ty,
      z: tz,
      scale,
      seed,
      namePrefix: `RukongaiWoods_Cedar_${idx + 1}`,
    });
  });

  // Miniature wooden roadside Hokora wayside spirit shrine nestled in the clearing
  const hokoraPlinth = makeInkedMesh(
    new THREE.BoxGeometry(0.92, 0.32, 0.84),
    palette.stone,
    palette,
    { name: 'RukongaiWoods_Hokora_Base', subtleEdges: true },
  );
  hokoraPlinth.position.set(-0.48, 0.98 + 0.16, -0.58);
  structure.add(hokoraPlinth);

  const hokoraBody = makeInkedMesh(
    new THREE.BoxGeometry(0.68, 0.66, 0.62),
    palette.woodWarm,
    palette,
    { subtleEdges: true },
  );
  hokoraBody.position.set(-0.48, 1.3 + 0.33, -0.58);
  structure.add(hokoraBody);

  const hokoraDoor = makeInkedMesh(
    new THREE.BoxGeometry(0.32, 0.44, 0.08),
    palette.lacquerAccent,
    palette,
    { noEdges: true },
  );
  hokoraDoor.position.set(-0.48, 1.58, -0.25);
  details.add(hokoraDoor);

  const hokoraRoof = createRoofAssembly(palette, {
    baseW: 1.18,
    baseD: 1.08,
    ridgeW: 0.72,
    ridgeD: 0.18,
    height: 0.46,
    withGableInfill: true,
    withGoldFinials: false,
    name: 'RukongaiWoods_Hokora_Roof',
  });
  hokoraRoof.position.set(-0.48, 1.94, -0.58);
  roof.add(hokoraRoof);

  // Carved stone Yukimi/Kasuga toro lantern illuminating the woodland clearing
  addCarvedStoneToro(structure, details, roof, palette, 0.48, 0.96, 0.18, 0.88, 'RukongaiWoods_Toro');

  // Sculpted fluted fallen mossy cedar log with broken limb stub
  const fallenLog = makeInkedMesh(
    createTaperedBranchGeometry(
      [
        new THREE.Vector3(-2.05, 0.34, 2.22),
        new THREE.Vector3(-1.22, 0.36, 2.58),
        new THREE.Vector3(-0.35, 0.32, 2.82),
      ],
      0.24,
      0.16,
      8,
      7,
      { fluteAmp: 0.09, fluteCount: 5, rootFlare: 1.12 },
    ),
    palette.bark,
    palette,
    { name: 'RukongaiWoods_FallenCedarLog', subtleEdges: true },
  );
  details.add(fallenLog);

  const logStub = makeInkedMesh(
    createTaperedBranchGeometry(
      [
        new THREE.Vector3(-1.05, 0.38, 2.62),
        new THREE.Vector3(-0.84, 0.68, 2.42),
      ],
      0.085,
      0.04,
      4,
      6,
      { fluteAmp: 0.06, rootFlare: 1.05 },
    ),
    palette.bark,
    palette,
    { name: 'RukongaiWoods_FallenLogStub', subtleEdges: true },
  );
  details.add(logStub);

  // Lush Japanese woodland fern (shida) undergrowth nestled around the knoll, stones & hokora shrine
  const fernBeds: Array<[number, number, number, number, number]> = [
    [-1.42, 0.22, 2.15, 1.24, 901],
    [1.12, 0.22, 2.38, 1.16, 919],
    [-2.42, 0.24, -0.25, 1.28, 937],
    [2.32, 0.24, 0.22, 1.22, 953],
    [0.58, 0.94, -1.18, 1.08, 971],
  ];
  fernBeds.forEach(([fx, fy, fz, fs, fSeed], idx) => {
    addWoodlandFernCluster(details, palette, {
      x: fx,
      y: fy,
      z: fz,
      scale: fs,
      fronds: 8,
      seed: fSeed,
      name: `RukongaiWoods_FernCluster_${idx + 1}`,
    });
  });

  for (const [rx, rz, rr] of [
    [-0.12, 2.15, 0.46],
    [0.85, 2.55, 0.36],
    [-2.78, 0.18, 0.52],
    [2.65, -0.15, 0.44],
  ]) {
    const rock = makeInkedMesh(
      new THREE.DodecahedronGeometry(rr, 0),
      palette.stone,
      palette,
      { subtleEdges: true },
    );
    rock.scale.set(1.22, 0.7, 0.96);
    rock.position.set(rx, 0.2 + rr * 0.34, rz);
    details.add(rock);
  }

  return piece;
}

export function buildSoulSocietyOpenWorldPiece(
  pieceId: SoulSocietyOpenWorldPieceId,
  palette: SoulSocietyMaterialPalette,
): BuiltKitPiece {
  switch (pieceId) {
    case 'dangaiPrecipiceGate':
      return buildDangaiPrecipiceGate(palette);
    case 'shihoinNobleEstate':
      return buildShihoinNobleEstate(palette);
    case 'seireiteiCanalCorner':
      return buildSeireiteiCanalCorner(palette);
    case 'rukongaiStreetCorner':
      return buildRukongaiStreetCorner(palette);
    case 'seireiteiCliffTerrace':
      return buildSeireiteiCliffTerrace(palette);
    case 'rukongaiPineForestEdge':
      return buildRukongaiPineForestEdge(palette);
  }
}
