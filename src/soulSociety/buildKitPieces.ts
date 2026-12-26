import * as THREE from 'three';
import {
  GRID_UNIT,
  HuecoMundoInteriorPieceId,
  HuecoMundoPieceId,
  KarakuraInteriorPieceId,
  KarakuraPieceId,
  KIT_PIECE_MAP,
  KitPieceId,
  SoulSocietyInteriorPieceId,
} from './kitSpecs';
import { SoulSocietyMaterialPalette } from './mangaMaterials';
import {
  createIshigakiPlinth,
  createMiteredWallCornerRoof,
  createRoofAssembly,
  createTimberPillar,
  makeInkedMesh,
} from './geometryHelpers';
import { buildKarakuraPiece } from './buildKarakuraPieces';
import { buildKarakuraInteriorPiece } from './buildKarakuraInterior';
import { buildHuecoMundoPiece } from './buildHuecoMundoPieces';
import { buildSoulSocietyExtraPiece } from './buildSoulSocietyExtra';
import { buildRukongaiKitPiece } from './buildRukongaiKit';
import { buildKidoCorpsPiece } from './buildKidoCorpsKit';
import { buildSoulSocietyOpenWorldPiece } from './buildSoulSocietyOpenWorld';
import { buildSoulSocietyInteriorPiece } from './buildSoulSocietyInterior';
import { buildHuecoMundoInteriorPiece } from './buildHuecoMundoInterior';
import { addAnimeSakuraTree } from './foliageHelpers';

export interface AnimatedGateLeaf {
  pivot: THREE.Object3D;
  sign: -1 | 1; // direction to swing open
  maxAngle: number;
}

export interface AnimatedShojiLeaf {
  mesh: THREE.Object3D;
  closedX: number;
  openOffsetX: number;
}

export interface BuiltKitPiece {
  pieceId: KitPieceId;
  root: THREE.Group;
  layers: {
    foundation: THREE.Group;
    structure: THREE.Group;
    details: THREE.Group;
    roof: THREE.Group;
  };
  animatedGates: AnimatedGateLeaf[];
  animatedShoji: AnimatedShojiLeaf[];
}

function createEmptyPiece(pieceId: KitPieceId): BuiltKitPiece {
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
 * 1. GREAT SEIREITEI GATE (3x2 cells = 12m x 8m)
 * Monumental twin-tier white plaster & dark timber fortress gatehouse with
 * hinged iron-studded double doors, flanking guard piers, and sweeping double kawara roofs.
 */
function buildGreatGate(palette: SoulSocietyMaterialPalette): BuiltKitPiece {
  const piece = createEmptyPiece('greatGate');
  const { foundation, structure, details, roof } = piece.layers;

  // Flanking stone ishigaki piers leaving a wide 4.4m central passage
  for (const sign of [-1, 1]) {
    const pier = createIshigakiPlinth(palette, 3.6, 5.4, 1.5, 0.24, 'Gate_Pier_Base');
    pier.position.set(sign * 3.9, 0, 0);
    foundation.add(pier);

    // Upper white plaster fortified guardhouse bastion on each side
    const bastion = makeInkedMesh(
      new THREE.BoxGeometry(3.05, 3.1, 4.7),
      palette.plaster,
      palette,
      { name: 'Gate_Bastion_Wall' },
    );
    bastion.position.set(sign * 3.9, 1.5 + 1.55, 0);
    structure.add(bastion);

    // Dark timber framing corner columns + cross-beams
    for (const cx of [-1.48, 1.48]) {
      for (const cz of [-2.3, 2.3]) {
        const col = makeInkedMesh(
          new THREE.BoxGeometry(0.24, 3.15, 0.24),
          palette.woodDark,
          palette,
        );
        col.position.set(sign * 3.9 + cx, 3.05, cz);
        structure.add(col);
      }
    }

    // Defensive slit window (Sama) on front & back of each bastion
    for (const fz of [-2.36, 2.36]) {
      const winFrame = makeInkedMesh(
        new THREE.BoxGeometry(1.15, 0.85, 0.14),
        palette.woodDark,
        palette,
      );
      winFrame.position.set(sign * 3.9, 3.35, fz);
      details.add(winFrame);

      const winBars = makeInkedMesh(
        new THREE.BoxGeometry(0.92, 0.62, 0.16),
        palette.shoji,
        palette,
        { subtleEdges: true },
      );
      winBars.position.set(sign * 3.9, 3.35, fz);
      details.add(winBars);

      for (let b = -1; b <= 1; b++) {
        const bar = makeInkedMesh(
          new THREE.BoxGeometry(0.08, 0.68, 0.2),
          palette.woodDark,
          palette,
          { noEdges: true },
        );
        bar.position.set(sign * 3.9 + b * 0.24, 3.35, fz);
        details.add(bar);
      }
    }

    // Flanking inner giant crimson/dark lacquered gate columns
    const gateCol = createTimberPillar(palette, 4.8, 0.34, palette.lacquerAccent, false);
    gateCol.position.set(sign * 2.15, 0, 0);
    structure.add(gateCol);
  }

  // Stone threshold paving slab through the central passage
  const threshold = makeInkedMesh(
    new THREE.BoxGeometry(4.6, 0.16, 5.8),
    palette.stoneDark,
    palette,
    { name: 'Gate_Threshold' },
  );
  threshold.position.set(0, 0.08, 0);
  foundation.add(threshold);

  // Heavy spanning lintel & cantilevered beam brackets (Kabukimon crossbeam)
  const mainLintel = makeInkedMesh(
    new THREE.BoxGeometry(11.4, 0.56, 0.62),
    palette.woodDark,
    palette,
    { name: 'Gate_Main_Lintel' },
  );
  mainLintel.position.set(0, 4.78, 0);
  structure.add(mainLintel);

  // Twin hinged iron-studded fortress doors
  for (const sign of [-1, 1] as const) {
    const hingePivot = new THREE.Group();
    hingePivot.name = sign < 0 ? 'Gate_Door_Left_Pivot' : 'Gate_Door_Right_Pivot';
    hingePivot.position.set(sign * 2.02, 0.16, 0);

    const doorW = 1.98;
    const doorH = 4.32;
    const doorLeaf = makeInkedMesh(
      new THREE.BoxGeometry(doorW, doorH, 0.24),
      palette.woodDark,
      palette,
      { name: 'Gate_Door_Leaf' },
    );
    doorLeaf.position.set(-sign * (doorW * 0.5), doorH * 0.5, 0);
    hingePivot.add(doorLeaf);

    // Forged iron horizontal straps & heavy boss studs
    for (const ry of [0.75, 2.15, 3.65]) {
      const strap = makeInkedMesh(
        new THREE.BoxGeometry(doorW - 0.08, 0.18, 0.3),
        palette.metalIron,
        palette,
        { subtleEdges: true },
      );
      strap.position.set(-sign * (doorW * 0.5), ry, 0);
      hingePivot.add(strap);

      for (let s = 0; s < 4; s++) {
        const stud = makeInkedMesh(
          new THREE.CylinderGeometry(0.055, 0.055, 0.34, 6),
          palette.metalGold,
          palette,
          { noEdges: true },
        );
        stud.rotation.x = Math.PI / 2;
        stud.position.set(-sign * (0.3 + s * 0.46), ry, 0);
        hingePivot.add(stud);
      }
    }

    details.add(hingePivot);
    piece.animatedGates.push({ pivot: hingePivot, sign, maxAngle: 1.25 });
  }

  // Lower pent eaves spanning the entire gatehouse width
  const lowerRoof = createRoofAssembly(palette, {
    baseW: 12.2,
    baseD: 6.8,
    ridgeW: 8.6,
    ridgeD: 3.3,
    height: 1.65,
    eaveFlare: 0.26,
    isSkirt: true,
    name: 'Gate_Lower_Roof',
  });
  lowerRoof.position.y = 4.55;
  roof.add(lowerRoof);

  // Upper watch gallery story (Rōmon upper floor)
  const upperStory = makeInkedMesh(
    new THREE.BoxGeometry(8.2, 1.85, 3.2),
    palette.plaster,
    palette,
    { name: 'Gate_Upper_Gallery' },
  );
  upperStory.position.y = 6.2 + 0.92;
  structure.add(upperStory);

  // Upper crimson balustrade wrap-around balcony deck, rails, and vertical posts
  const railW = 8.9;
  const railD = 3.9;
  const railY = 6.26;
  const balconyDeck = makeInkedMesh(
    new THREE.BoxGeometry(railW + 0.18, 0.16, railD + 0.18),
    palette.woodDark,
    palette,
    { name: 'Gate_Upper_Balcony_Deck', subtleEdges: true },
  );
  balconyDeck.position.set(0, railY, 0);
  structure.add(balconyDeck);

  const railPositions: Array<[number, number, number, number]> = [
    [0, railD / 2, railW, 0.14],
    [0, -railD / 2, railW, 0.14],
    [railW / 2, 0, 0.14, railD],
    [-railW / 2, 0, 0.14, railD],
  ];
  for (const [rx, rz, rw, rd] of railPositions) {
    const topRail = makeInkedMesh(
      new THREE.BoxGeometry(rw, 0.12, rd),
      palette.lacquerAccent,
      palette,
    );
    topRail.position.set(rx, railY + 0.72, rz);
    details.add(topRail);

    const midRail = makeInkedMesh(
      new THREE.BoxGeometry(rw, 0.08, rd),
      palette.woodDark,
      palette,
      { noEdges: true },
    );
    midRail.position.set(rx, railY + 0.4, rz);
    details.add(midRail);
  }
  for (const px of [-railW / 2, -2.25, 0, 2.25, railW / 2]) {
    for (const pz of [-railD / 2, railD / 2]) {
      const balPost = makeInkedMesh(
        new THREE.BoxGeometry(0.14, 0.72, 0.14),
        palette.lacquerAccent,
        palette,
        { subtleEdges: true },
      );
      balPost.position.set(px, railY + 0.36, pz);
      details.add(balPost);
    }
  }

  // Hanging Division Emblem Banner centered above archway
  const bannerMesh = makeInkedMesh(
    new THREE.BoxGeometry(1.5, 2.2, 0.06),
    palette.banner,
    palette,
    { name: 'Division_Crest_Banner' },
  );
  bannerMesh.position.set(0, 6.75, 2.02);
  details.add(bannerMesh);

  // Monumental crowning Irimoya upper roof
  const upperRoof = createRoofAssembly(palette, {
    baseW: 11.4,
    baseD: 6.2,
    ridgeW: 6.8,
    ridgeD: 0.42,
    height: 2.35,
    eaveFlare: 0.34,
    withGableInfill: true,
    withGoldFinials: true,
    name: 'Gate_Crown_Roof',
  });
  upperRoof.position.y = 7.75;
  roof.add(upperRoof);

  return piece;
}

/**
 * 2. DIVISION BARRACKS HALL (3x2 cells = 12m x 8m)
 * Two-story traditional Gotei squad manor with raised wooden engawa veranda,
 * animated sliding shoji screens, dark cedar framing, and wide curved irimoya roof.
 */
function buildBarracksHall(palette: SoulSocietyMaterialPalette): BuiltKitPiece {
  const piece = createEmptyPiece('barracksHall');
  const { foundation, structure, details, roof } = piece.layers;

  // Stone foundation plinth + front entry steps
  const base = createIshigakiPlinth(palette, 11.4, 7.2, 0.85, 0.18, 'Barracks_Plinth');
  foundation.add(base);

  for (let s = 0; s < 3; s++) {
    const step = makeInkedMesh(
      new THREE.BoxGeometry(3.2, 0.26, 0.52),
      palette.stoneDark,
      palette,
    );
    step.position.set(0, 0.13 + s * 0.26, 3.85 - s * 0.36);
    foundation.add(step);
  }

  // Raised timber Engawa veranda deck
  const deck = makeInkedMesh(
    new THREE.BoxGeometry(11.1, 0.22, 6.9),
    palette.woodWarm,
    palette,
    { name: 'Engawa_Deck' },
  );
  deck.position.y = 0.96;
  foundation.add(deck);

  // Ground-floor interior dark backing core + white plaster side & rear walls
  const core = makeInkedMesh(
    new THREE.BoxGeometry(9.2, 3.0, 4.9),
    palette.plaster,
    palette,
    { name: 'Barracks_Ground_Core' },
  );
  core.position.set(0, 1.07 + 1.5, -0.2);
  structure.add(core);

  // Corner & mid-bay dark cedar pilasters + side & rear shoji windows on ground floor
  for (const px of [-4.58, 0, 4.58]) {
    for (const pz of [-2.64, 2.24]) {
      if (px === 0 && pz > 0) continue;
      const pil = makeInkedMesh(
        new THREE.BoxGeometry(0.18, 3.04, 0.18),
        palette.woodDark,
        palette,
        { subtleEdges: true },
      );
      pil.position.set(px, 2.57, pz);
      structure.add(pil);
    }
  }
  for (const bx of [-2.3, 2.3]) {
    const backWin = makeInkedMesh(
      new THREE.BoxGeometry(1.75, 1.35, 0.1),
      palette.shoji,
      palette,
      { subtleEdges: true },
    );
    backWin.position.set(bx, 2.58, -2.67);
    details.add(backWin);
  }
  for (const sx of [-1, 1]) {
    const sideWin = makeInkedMesh(
      new THREE.BoxGeometry(0.1, 1.35, 2.15),
      palette.shoji,
      palette,
      { subtleEdges: true },
    );
    sideWin.position.set(sx * 4.62, 2.58, -0.2);
    details.add(sideWin);
  }

  // Dark recess behind front shoji doors so sliding open reveals interior hall shadow
  const recess = makeInkedMesh(
    new THREE.BoxGeometry(6.6, 2.55, 0.25),
    palette.woodDark,
    palette,
    { noEdges: true },
  );
  recess.position.set(0, 1.07 + 1.32, 2.22);
  structure.add(recess);

  // 4 Interactive sliding shoji doors across front veranda
  const shojiW = 1.62;
  const shojiH = 2.48;
  const closedXs = [-2.43, -0.81, 0.81, 2.43];
  const openOffsets = [-0.15, -1.25, 1.25, 0.15];
  closedXs.forEach((cx, idx) => {
    const panel = makeInkedMesh(
      new THREE.BoxGeometry(shojiW, shojiH, 0.08),
      palette.shoji,
      palette,
      { name: `Shoji_Door_${idx + 1}`, subtleEdges: true },
    );
    panel.position.set(cx, 1.07 + shojiH * 0.5 + 0.04, 2.34 + (idx % 2 === 0 ? 0.04 : -0.04));
    details.add(panel);
    piece.animatedShoji.push({
      mesh: panel,
      closedX: cx,
      openOffsetX: openOffsets[idx],
    });
  });

  // Outer veranda timber columns & beams
  for (const px of [-5.2, -3.4, -1.65, 1.65, 3.4, 5.2]) {
    const colF = createTimberPillar(palette, 3.1, 0.15, palette.woodDark, true);
    colF.position.set(px, 1.07, 3.18);
    structure.add(colF);
  }
  for (const px of [-5.2, 0, 5.2]) {
    const colB = createTimberPillar(palette, 3.1, 0.15, palette.woodDark, true);
    colB.position.set(px, 1.07, -3.18);
    structure.add(colB);
  }

  // Timber eaves beam across front & back
  for (const bz of [-3.18, 3.18]) {
    const beam = makeInkedMesh(
      new THREE.BoxGeometry(10.8, 0.24, 0.24),
      palette.woodDark,
      palette,
    );
    beam.position.set(0, 4.05, bz);
    structure.add(beam);
  }

  // Lower skirting kawara roof
  const lowerSkirt = createRoofAssembly(palette, {
    baseW: 12.1,
    baseD: 8.1,
    ridgeW: 8.8,
    ridgeD: 4.7,
    height: 1.35,
    eaveFlare: 0.22,
    isSkirt: true,
    name: 'Barracks_Lower_Roof',
  });
  lowerSkirt.position.y = 3.92;
  roof.add(lowerSkirt);

  // Second story white-plaster executive chamber
  const upperWalls = makeInkedMesh(
    new THREE.BoxGeometry(8.5, 2.15, 4.4),
    palette.plaster,
    palette,
    { name: 'Barracks_Upper_Story' },
  );
  upperWalls.position.y = 5.25 + 1.075;
  structure.add(upperWalls);

  // Upper story dark timber pilasters & 360-degree shoji windows
  for (const wx of [-2.4, 0, 2.4]) {
    for (const wz of [-2.22, 2.22]) {
      const uWin = makeInkedMesh(
        new THREE.BoxGeometry(1.5, 1.15, 0.1),
        palette.shoji,
        palette,
        { subtleEdges: true },
      );
      uWin.position.set(wx, 6.3, wz);
      details.add(uWin);
    }
  }
  for (const sx of [-1, 1]) {
    const uSideWin = makeInkedMesh(
      new THREE.BoxGeometry(0.1, 1.12, 1.95),
      palette.shoji,
      palette,
      { subtleEdges: true },
    );
    uSideWin.position.set(sx * 4.27, 6.3, 0);
    details.add(uSideWin);
  }
  for (const px of [-4.25, -1.45, 1.45, 4.25]) {
    for (const pz of [-2.22, 2.22]) {
      const pil = makeInkedMesh(
        new THREE.BoxGeometry(0.18, 2.18, 0.18),
        palette.woodDark,
        palette,
      );
      pil.position.set(px, 6.32, pz);
      structure.add(pil);
    }
  }

  // Grand crowning Irimoya roof
  const topRoof = createRoofAssembly(palette, {
    baseW: 11.2,
    baseD: 7.2,
    ridgeW: 6.4,
    ridgeD: 0.4,
    height: 2.25,
    eaveFlare: 0.32,
    withGableInfill: true,
    withGoldFinials: true,
    name: 'Barracks_Crown_Roof',
  });
  topRoof.position.y = 7.15;
  roof.add(topRoof);

  return piece;
}

/**
 * 3. PAGODA WATCHTOWER (2x2 cells = 8m x 8m, ~14.8m tall!)
 * Iconic Seireitei vertical landmark silhouette: battered castle stone base,
 * three stacked flared kawara roofs, wrap-around balconies, and bronze sōrin spire.
 */
function buildWatchtower(palette: SoulSocietyMaterialPalette): BuiltKitPiece {
  const piece = createEmptyPiece('watchtower');
  const { foundation, structure, details, roof } = piece.layers;

  // Battered Ishigaki fortress stone base (2.4m tall)
  const stoneBase = createIshigakiPlinth(palette, 7.2, 7.2, 2.4, 0.65, 'Pagoda_Ishigaki_Base');
  foundation.add(stoneBase);

  // 3-step battered granite approach stairs climbing onto the Ishigaki base (+Z)
  for (let s = 0; s < 3; s++) {
    const stepH = 0.44 * (s + 1);
    const step = makeInkedMesh(
      new THREE.BoxGeometry(2.45 - s * 0.2, stepH, 0.86 - s * 0.08),
      s % 2 === 0 ? palette.stoneDark : palette.stone,
      palette,
      { name: `Pagoda_Entry_Step_${s + 1}` },
    );
    step.position.set(0, stepH * 0.5, 3.65 - s * 0.28);
    foundation.add(step);
  }

  const tiers = [
    { y: 2.4, coreW: 5.0, coreH: 2.6, roofW: 7.8, roofH: 1.45, hasBalcony: false },
    { y: 5.65, coreW: 4.1, coreH: 2.35, roofW: 6.8, roofH: 1.38, hasBalcony: true },
    { y: 8.65, coreW: 3.15, coreH: 2.2, roofW: 5.8, roofH: 1.75, hasBalcony: true },
  ];

  tiers.forEach((tier, idx) => {
    const wall = makeInkedMesh(
      new THREE.BoxGeometry(tier.coreW, tier.coreH, tier.coreW),
      palette.plaster,
      palette,
      { name: `Pagoda_Tier_${idx + 1}_Wall` },
    );
    wall.position.y = tier.y + tier.coreH * 0.5;
    structure.add(wall);

    // 4 Corner dark timber columns + eave knee bracket blocks
    const half = tier.coreW * 0.5;
    for (const sx of [-1, 1]) {
      for (const sz of [-1, 1]) {
        const col = makeInkedMesh(
          new THREE.BoxGeometry(0.24, tier.coreH + 0.08, 0.24),
          palette.woodDark,
          palette,
        );
        col.position.set(sx * half, tier.y + tier.coreH * 0.5, sz * half);
        structure.add(col);

        const bracket = makeInkedMesh(
          new THREE.BoxGeometry(0.28, 0.34, 0.28),
          palette.woodDark,
          palette,
          { subtleEdges: true },
        );
        bracket.position.set(sx * (half - 0.06), tier.y + tier.coreH - 0.38, sz * (half - 0.06));
        structure.add(bracket);
      }
    }

    // Framed shoji lookout windows + Tier 1 +Z framed entrance doorway
    const winW = tier.coreW * 0.44;
    const winH = tier.coreH * 0.48;
    const sides: Array<[number, number, number]> = [
      [0, half + 0.04, 0],
      [0, -half - 0.04, 0],
      [half + 0.04, 0, Math.PI / 2],
      [-half - 0.04, 0, Math.PI / 2],
    ];
    for (const [wx, wz, ry] of sides) {
      if (idx === 0 && wx === 0 && wz > 0) {
        const sill = makeInkedMesh(
          new THREE.BoxGeometry(2.05, 0.14, 0.42),
          palette.stoneDark,
          palette,
          { subtleEdges: true },
        );
        sill.position.set(0, tier.y + 0.07, half + 0.12);
        details.add(sill);

        const doorFrame = makeInkedMesh(
          new THREE.BoxGeometry(1.78, 2.02, 0.22),
          palette.woodDark,
          palette,
          { name: 'Pagoda_Entry_Door_Frame' },
        );
        doorFrame.position.set(0, tier.y + 1.06, half + 0.02);
        details.add(doorFrame);

        const doorPanel = makeInkedMesh(
          new THREE.BoxGeometry(1.42, 1.82, 0.14),
          palette.shoji,
          palette,
          { subtleEdges: true },
        );
        doorPanel.position.set(0, tier.y + 1.0, half + 0.08);
        details.add(doorPanel);

        const centerMullion = makeInkedMesh(
          new THREE.BoxGeometry(0.08, 1.82, 0.18),
          palette.woodDark,
          palette,
          { noEdges: true },
        );
        centerMullion.position.set(0, tier.y + 1.0, half + 0.1);
        details.add(centerMullion);
        continue;
      }

      const frame = makeInkedMesh(
        new THREE.BoxGeometry(winW + 0.2, winH + 0.2, 0.12),
        palette.woodDark,
        palette,
        { subtleEdges: true },
      );
      frame.position.set(wx, tier.y + tier.coreH * 0.54, wz);
      frame.rotation.y = ry;
      details.add(frame);

      const win = makeInkedMesh(
        new THREE.BoxGeometry(winW, winH, 0.15),
        palette.shoji,
        palette,
        { subtleEdges: true },
      );
      win.position.set(wx, tier.y + tier.coreH * 0.54, wz);
      win.rotation.y = ry;
      details.add(win);
    }

    // Wrap-around lacquered balcony deck, posts, and rail on upper tiers
    if (tier.hasBalcony) {
      const bw = tier.coreW + 1.05;
      const by = tier.y + 0.52;
      const deckCollar = makeInkedMesh(
        new THREE.BoxGeometry(bw + 0.16, 0.16, bw + 0.16),
        palette.woodDark,
        palette,
        { subtleEdges: true },
      );
      deckCollar.position.set(0, tier.y + 0.08, 0);
      structure.add(deckCollar);

      const rails: Array<[number, number, number, number]> = [
        [0, bw / 2, bw, 0.12],
        [0, -bw / 2, bw, 0.12],
        [bw / 2, 0, 0.12, bw],
        [-bw / 2, 0, 0.12, bw],
      ];
      for (const [rx, rz, rw, rd] of rails) {
        const rail = makeInkedMesh(
          new THREE.BoxGeometry(rw, 0.12, rd),
          palette.lacquerAccent,
          palette,
        );
        rail.position.set(rx, by, rz);
        details.add(rail);
      }
      const postCoords = [-bw / 2, 0, bw / 2];
      for (const px of postCoords) {
        for (const pz of postCoords) {
          if (px === 0 && pz === 0) continue;
          const bPost = makeInkedMesh(
            new THREE.BoxGeometry(0.12, 0.52, 0.12),
            palette.lacquerAccent,
            palette,
            { subtleEdges: true },
          );
          bPost.position.set(px, tier.y + 0.28, pz);
          details.add(bPost);
        }
      }
    }

    // Tier flared Kawara roof
    const isTop = idx === tiers.length - 1;
    const tierRoof = createRoofAssembly(palette, {
      baseW: tier.roofW,
      baseD: tier.roofW,
      ridgeW: isTop ? 0.5 : tier.coreW * 0.78,
      ridgeD: isTop ? 0.5 : tier.coreW * 0.78,
      height: tier.roofH,
      eaveFlare: isTop ? 0.36 : 0.28,
      withGoldFinials: isTop,
      isSkirt: !isTop,
      name: `Pagoda_Tier_${idx + 1}_Roof`,
    });
    tierRoof.position.y = tier.y + tier.coreH - 0.28;
    roof.add(tierRoof);
  });

  // Tall bronze Pagoda Spire Finial (Sōrin) with concentric rings
  const spireBaseY = 12.65;
  const spireMast = makeInkedMesh(
    new THREE.CylinderGeometry(0.06, 0.16, 2.25, 8),
    palette.metalGold,
    palette,
    { name: 'Pagoda_Sorin_Spire' },
  );
  spireMast.position.y = spireBaseY + 1.1;
  roof.add(spireMast);

  for (let r = 0; r < 5; r++) {
    const ring = makeInkedMesh(
      new THREE.TorusGeometry(0.28 - r * 0.032, 0.035, 6, 12),
      palette.metalGold,
      palette,
      { noEdges: true },
    );
    ring.rotation.x = Math.PI / 2;
    ring.position.y = spireBaseY + 0.45 + r * 0.26;
    roof.add(ring);
  }

  return piece;
}

/**
 * 4. COURTYARD PAVILION (2x2 cells = 8m x 8m)
 * Open-sided Azumaya meditation / training pavilion with stepped stone platform,
 * dark cedar pillars, perimeter bench rail, lattice transoms, and pyramidal kawara roof.
 */
function buildTeaPavilion(palette: SoulSocietyMaterialPalette): BuiltKitPiece {
  const piece = createEmptyPiece('teaPavilion');
  const { foundation, structure, details, roof } = piece.layers;

  const plinth = createIshigakiPlinth(palette, 6.8, 6.8, 0.65, 0.16, 'Pavilion_Plinth');
  foundation.add(plinth);

  const woodFloor = makeInkedMesh(
    new THREE.BoxGeometry(6.3, 0.18, 6.3),
    palette.woodWarm,
    palette,
    { name: 'Pavilion_Timber_Floor' },
  );
  woodFloor.position.y = 0.74;
  foundation.add(woodFloor);

  // 4 Entry steps on front & back
  for (const sz of [-1, 1]) {
    const step = makeInkedMesh(
      new THREE.BoxGeometry(2.2, 0.34, 0.65),
      palette.stoneDark,
      palette,
    );
    step.position.set(0, 0.17, sz * 3.52);
    foundation.add(step);
  }

  // 4 Stout corner timber columns + decorative knee braces
  const colPos = 2.55;
  for (const sx of [-1, 1]) {
    for (const sz of [-1, 1]) {
      const pillar = createTimberPillar(palette, 3.25, 0.19, palette.woodDark, true);
      pillar.position.set(sx * colPos, 0.83, sz * colPos);
      structure.add(pillar);
    }
  }

  // Tie beams & open lattice transom panels (Ranma) mortised directly into corner columns
  const beamY = 3.85;
  const beamSides: Array<[number, number, number, number, boolean]> = [
    [0, colPos, colPos * 2 + 0.4, 0.24, true],
    [0, -colPos, colPos * 2 + 0.4, 0.24, true],
    [colPos, 0, 0.24, colPos * 2 + 0.4, false],
    [-colPos, 0, 0.24, colPos * 2 + 0.4, false],
  ];
  for (const [bx, bz, bw, bd, isX] of beamSides) {
    const beam = makeInkedMesh(new THREE.BoxGeometry(bw, 0.28, bd), palette.woodDark, palette);
    beam.position.set(bx, beamY, bz);
    structure.add(beam);

    // Lower transom bar spanning cleanly into both corner columns
    const subBeam = makeInkedMesh(
      new THREE.BoxGeometry(isX ? colPos * 2 : 0.16, 0.12, isX ? 0.16 : colPos * 2),
      palette.lacquerAccent,
      palette,
    );
    subBeam.position.set(bx, beamY - 0.52, bz);
    details.add(subBeam);

    // Vertical ranma lattice muntins anchoring transom bar to upper tie beam
    for (const offset of [-1.7, -0.85, 0, 0.85, 1.7]) {
      const muntin = makeInkedMesh(
        new THREE.BoxGeometry(0.08, 0.52, 0.08),
        palette.woodDark,
        palette,
        { noEdges: true },
      );
      muntin.position.set(isX ? offset : bx, beamY - 0.26, isX ? bz : offset);
      details.add(muntin);
    }
  }

  // Side corner benches / railings leaving front & back walkways open
  for (const sx of [-1, 1]) {
    const rail = makeInkedMesh(
      new THREE.BoxGeometry(0.18, 0.12, 4.9),
      palette.lacquerAccent,
      palette,
    );
    rail.position.set(sx * colPos, 1.68, 0);
    details.add(rail);

    const bench = makeInkedMesh(
      new THREE.BoxGeometry(0.52, 0.1, 4.7),
      palette.woodWarm,
      palette,
    );
    bench.position.set(sx * (colPos - 0.22), 1.25, 0);
    details.add(bench);
  }

  // Pyramidal Hōgyō-zukuri curved Kawara roof
  const pavRoof = createRoofAssembly(palette, {
    baseW: 7.7,
    baseD: 7.7,
    ridgeW: 0.48,
    ridgeD: 0.48,
    height: 2.15,
    eaveFlare: 0.34,
    withGoldFinials: true,
    name: 'Pavilion_Hip_Roof',
  });
  pavRoof.position.y = 3.88;
  roof.add(pavRoof);

  return piece;
}

/**
 * 5. SHIKKUI WALL STRAIGHT (1x1 cell = 4m x 4m, spans X from -2.0 to +2.0 flush!)
 * Signature Soul Society narrow-alley white plaster perimeter wall with stone foundation,
 * dark cedar pilasters, and overhanging pitched kawara coping roof.
 */
function buildWallStraight(palette: SoulSocietyMaterialPalette): BuiltKitPiece {
  const piece = createEmptyPiece('wallStraight');
  const { foundation, structure, details, roof } = piece.layers;

  const span = GRID_UNIT; // exactly 4.0m for watertight modular snapping

  // Stone foundation masonry wall (y = 0..0.92)
  const stoneBase = makeInkedMesh(
    new THREE.BoxGeometry(span, 0.92, 0.92),
    palette.stone,
    palette,
    { name: 'Wall_Stone_Plinth' },
  );
  stoneBase.position.y = 0.46;
  foundation.add(stoneBase);

  // Crisp stone coping ledge (y = 0.92..1.04)
  const ledge = makeInkedMesh(
    new THREE.BoxGeometry(span, 0.12, 1.02),
    palette.stoneDark,
    palette,
  );
  ledge.position.y = 0.98;
  foundation.add(ledge);

  // Tall Shikkui white lime-plaster core wall (y = 1.04..3.484, inset behind end posts & topPlate)
  const plasterWall = makeInkedMesh(
    new THREE.BoxGeometry(span - 0.04, 2.444, 0.68),
    palette.plaster,
    palette,
    { name: 'Wall_Shikkui_Body' },
  );
  plasterWall.position.y = 1.04 + 1.222;
  structure.add(plasterWall);

  // Timber vertical pilasters seated cleanly between ledge (1.04) and topPlate (3.49)
  for (const px of [-1.92, 0, 1.92]) {
    const post = makeInkedMesh(
      new THREE.BoxGeometry(0.16, 2.45, 0.78),
      palette.woodDark,
      palette,
    );
    post.position.set(px, 1.04 + 1.225, 0);
    details.add(post);
  }
  const topPlate = makeInkedMesh(
    new THREE.BoxGeometry(span, 0.18, 0.82),
    palette.woodDark,
    palette,
  );
  topPlate.position.y = 3.58;
  structure.add(topPlate);

  // Pitched Kawara mini-roof cap overhanging both sides of the alley wall (flush open ends!)
  const wallRoof = createRoofAssembly(palette, {
    baseW: span,
    baseD: 1.72,
    ridgeW: span,
    ridgeD: 0.24,
    height: 0.72,
    eaveFlare: 0,
    openEnds: { negX: true, posX: true },
    name: 'Wall_Kawara_Cap',
  });
  wallRoof.position.y = 3.58;
  roof.add(wallRoof);

  return piece;
}

/**
 * 6. SHIKKUI WALL CORNER (1x1 cell = 4m x 4m, arms connect flush to +X and +Z at rot=0!)
 */
function buildWallCorner(palette: SoulSocietyMaterialPalette): BuiltKitPiece {
  const piece = createEmptyPiece('wallCorner');
  const { foundation, structure, details, roof } = piece.layers;

  const armLen = GRID_UNIT * 0.5; // 2.0m from center to edge

  // Corner stone anchor pier + two butt-jointed arms (+X and +Z, y = 0..0.92, zero overlap!)
  const centerStone = makeInkedMesh(
    new THREE.BoxGeometry(0.92, 0.92, 0.92),
    palette.stone,
    palette,
  );
  centerStone.position.set(0, 0.46, 0);
  foundation.add(centerStone);

  const armStoneX = makeInkedMesh(new THREE.BoxGeometry(armLen - 0.46, 0.92, 0.92), palette.stone, palette);
  armStoneX.position.set(0.46 + (armLen - 0.46) * 0.5, 0.46, 0);
  foundation.add(armStoneX);

  const armStoneZ = makeInkedMesh(new THREE.BoxGeometry(0.92, 0.92, armLen - 0.46), palette.stone, palette);
  armStoneZ.position.set(0, 0.46, 0.46 + (armLen - 0.46) * 0.5);
  foundation.add(armStoneZ);

  // Matching dark stone coping ledges butt-jointed cleanly along +X and +Z arms (y = 0.92..1.04)
  const ledgeX = makeInkedMesh(
    new THREE.BoxGeometry(armLen + 0.51, 0.12, 1.02),
    palette.stoneDark,
    palette,
  );
  ledgeX.position.set((armLen - 0.51) * 0.5, 0.98, 0);
  foundation.add(ledgeX);

  const ledgeZ = makeInkedMesh(
    new THREE.BoxGeometry(1.02, 0.12, armLen - 0.51),
    palette.stoneDark,
    palette,
  );
  ledgeZ.position.set(0, 0.98, 0.51 + (armLen - 0.51) * 0.5);
  foundation.add(ledgeZ);

  // White plaster L-walls butt-jointed cleanly against corner core and inset behind end posts & topPlate
  const cornerPlaster = makeInkedMesh(
    new THREE.BoxGeometry(0.68, 2.444, 0.68),
    palette.plaster,
    palette,
  );
  cornerPlaster.position.set(0, 1.04 + 1.222, 0);
  structure.add(cornerPlaster);

  const armPlasterLen = armLen - 0.34 - 0.02;
  const armPlasterX = makeInkedMesh(
    new THREE.BoxGeometry(armPlasterLen, 2.444, 0.68),
    palette.plaster,
    palette,
  );
  armPlasterX.position.set(0.34 + armPlasterLen * 0.5, 1.04 + 1.222, 0);
  structure.add(armPlasterX);

  const armPlasterZ = makeInkedMesh(
    new THREE.BoxGeometry(0.68, 2.444, armPlasterLen),
    palette.plaster,
    palette,
  );
  armPlasterZ.position.set(0, 1.04 + 1.222, 0.34 + armPlasterLen * 0.5);
  structure.add(armPlasterZ);

  // Matching top timber plates butt-jointed cleanly under roof eaves (y = 3.49..3.67)
  const topPlateX = makeInkedMesh(
    new THREE.BoxGeometry(armLen + 0.41, 0.18, 0.82),
    palette.woodDark,
    palette,
  );
  topPlateX.position.set((armLen - 0.41) * 0.5, 3.58, 0);
  structure.add(topPlateX);

  const topPlateZ = makeInkedMesh(
    new THREE.BoxGeometry(0.82, 0.18, armLen - 0.41),
    palette.woodDark,
    palette,
  );
  topPlateZ.position.set(0, 3.58, 0.41 + (armLen - 0.41) * 0.5);
  structure.add(topPlateZ);

  // Heavy dark timber corner pillar + outer seam trim posts matching wallStraight (y = 1.04..3.49)
  const cornerPost = makeInkedMesh(
    new THREE.BoxGeometry(0.24, 2.45, 0.24),
    palette.woodDark,
    palette,
  );
  cornerPost.position.set(-0.34, 1.04 + 1.225, -0.34);
  details.add(cornerPost);

  const postEndX = makeInkedMesh(new THREE.BoxGeometry(0.16, 2.45, 0.78), palette.woodDark, palette);
  postEndX.position.set(1.92, 1.04 + 1.225, 0);
  details.add(postEndX);

  const postEndZ = makeInkedMesh(new THREE.BoxGeometry(0.78, 2.45, 0.16), palette.woodDark, palette);
  postEndZ.position.set(0, 1.04 + 1.225, 1.92);
  details.add(postEndZ);

  // Seamless 45-degree mitered L-corner Kawara roof
  const cornerRoof = createMiteredWallCornerRoof(palette, armLen, 1.72, 0.24, 0.72);
  cornerRoof.position.set(0, 3.58, 0);
  roof.add(cornerRoof);

  return piece;
}

/**
 * 7. ALLEYWAY ARCH GATE (1x1 cell = 4m x 4m, spans X from -2.0 to +2.0 flush with straight walls)
 */
function buildCourtyardGate(palette: SoulSocietyMaterialPalette): BuiltKitPiece {
  const piece = createEmptyPiece('courtyardGate');
  const { foundation, structure, details, roof } = piece.layers;

  // Threshold stone curb spanning doorway opening cleanly between flanking wall wings
  const sill = makeInkedMesh(
    new THREE.BoxGeometry(2.3, 0.14, 1.4),
    palette.stoneDark,
    palette,
  );
  sill.position.y = 0.07;
  foundation.add(sill);

  // Flanking short wall wings connecting seamlessly to adjacent straight walls
  for (const sign of [-1, 1]) {
    const baseWing = makeInkedMesh(
      new THREE.BoxGeometry(0.88, 0.95, 0.92),
      palette.stone,
      palette,
    );
    baseWing.position.set(sign * 1.56, 0.475, 0);
    foundation.add(baseWing);

    const wingLedge = makeInkedMesh(
      new THREE.BoxGeometry(0.88, 0.12, 1.02),
      palette.stoneDark,
      palette,
    );
    wingLedge.position.set(sign * 1.56, 0.98, 0);
    foundation.add(wingLedge);

    const wallWing = makeInkedMesh(
      new THREE.BoxGeometry(0.88, 2.55, 0.68),
      palette.plaster,
      palette,
    );
    wallWing.position.set(sign * 1.56, 1.04 + 1.275, 0);
    structure.add(wallWing);

    const seamPost = makeInkedMesh(
      new THREE.BoxGeometry(0.16, 2.6, 0.78),
      palette.woodDark,
      palette,
    );
    seamPost.position.set(sign * 1.92, 2.32, 0);
    details.add(seamPost);

    // Gate timber jamb column
    const jamb = createTimberPillar(palette, 3.7, 0.16, palette.woodDark, true);
    jamb.position.set(sign * 1.06, 0.14, 0);
    structure.add(jamb);
  }

  // Heavy upper cross lintel beam flush within 4m grid boundary
  const lintel = makeInkedMesh(
    new THREE.BoxGeometry(4.0, 0.36, 0.42),
    palette.woodDark,
    palette,
  );
  lintel.position.set(0, 3.68, 0);
  structure.add(lintel);

  // Twin animated hinged wooden alley doors
  for (const sign of [-1, 1] as const) {
    const pivot = new THREE.Group();
    pivot.position.set(sign * 0.95, 0.14, 0);

    const leaf = makeInkedMesh(
      new THREE.BoxGeometry(0.92, 3.2, 0.14),
      palette.woodWarm,
      palette,
      { name: 'Alley_Gate_Leaf' },
    );
    leaf.position.set(-sign * 0.46, 1.6, 0);
    pivot.add(leaf);

    const brace = makeInkedMesh(
      new THREE.BoxGeometry(0.86, 0.16, 0.18),
      palette.metalIron,
      palette,
      { subtleEdges: true },
    );
    brace.position.set(-sign * 0.46, 1.6, 0);
    pivot.add(brace);

    details.add(pivot);
    piece.animatedGates.push({ pivot, sign, maxAngle: 1.18 });
  }

  // Elevated hooded Kawara roof crowning the district gateway
  const gateRoof = createRoofAssembly(palette, {
    baseW: 4.55,
    baseD: 2.85,
    ridgeW: 3.1,
    ridgeD: 0.28,
    height: 1.25,
    eaveFlare: 0.22,
    name: 'Alley_Gate_Roof',
  });
  gateRoof.position.y = 3.78;
  roof.add(gateRoof);

  return piece;
}

/**
 * 8. CEREMONIAL TORII GATE (2x1 cells = 8m x 4m)
 * Iconic vermilion-lacquered Myojin curved shrine gate with stone kamebara bases,
 * gently canted columns, curved kasagi cap beam, and inked crest tablet.
 */
function buildToriiGate(palette: SoulSocietyMaterialPalette): BuiltKitPiece {
  const piece = createEmptyPiece('toriiGate');
  const { foundation, structure, details, roof } = piece.layers;

  for (const sign of [-1, 1]) {
    // Sculpted dark granite kamebara column base
    const stonePedestal = makeInkedMesh(
      new THREE.CylinderGeometry(0.36, 0.52, 0.9, 10),
      palette.stoneDark,
      palette,
      { name: 'Torii_Kamebara_Base' },
    );
    stonePedestal.position.set(sign * 2.35, 0.45, 0);
    foundation.add(stonePedestal);

    // Tall slightly-inward-canted vermilion pillar (Hashira)
    const pillar = makeInkedMesh(
      new THREE.CylinderGeometry(0.26, 0.32, 5.8, 12),
      palette.lacquerAccent,
      palette,
      { name: 'Torii_Hashira_Pillar', edgeAngle: 35 },
    );
    pillar.position.set(sign * 2.25, 3.6, 0);
    pillar.rotation.z = sign * 0.035;
    structure.add(pillar);

    // Pillar neck collar ring (Daiwa)
    const collar = makeInkedMesh(
      new THREE.CylinderGeometry(0.34, 0.34, 0.24, 12),
      palette.metalIron,
      palette,
      { subtleEdges: true },
    );
    collar.position.set(sign * 2.15, 6.22, 0);
    details.add(collar);
  }

  // Lower horizontal penetrating tie beam (Nuki) with wedge blocks (Kusabi)
  const nuki = makeInkedMesh(
    new THREE.BoxGeometry(6.5, 0.34, 0.28),
    palette.lacquerAccent,
    palette,
    { name: 'Torii_Nuki_Beam' },
  );
  nuki.position.set(0, 5.25, 0);
  structure.add(nuki);

  // Central vertical strut & calligraphic crest tablet (Gakuzuka)
  const strut = makeInkedMesh(
    new THREE.BoxGeometry(0.32, 1.15, 0.24),
    palette.lacquerAccent,
    palette,
  );
  strut.position.set(0, 5.85, 0);
  details.add(strut);

  const tablet = makeInkedMesh(
    new THREE.BoxGeometry(0.84, 1.1, 0.14),
    palette.banner,
    palette,
    { name: 'Torii_Crest_Tablet' },
  );
  tablet.position.set(0, 5.85, 0.14);
  details.add(tablet);

  // Curved upper Shimaki (red) + upturned Kasagi (black ink cap) built via extruded curve
  const buildCurvedLintels = (yOffset: number, height: number, depth: number, mat: THREE.Material) => {
    const shape = new THREE.Shape();
    const halfSpan = 3.85;
    shape.moveTo(-halfSpan, 0.44);
    shape.quadraticCurveTo(0, -0.05, halfSpan, 0.44);
    shape.lineTo(halfSpan - 0.18, 0.44 - height);
    shape.quadraticCurveTo(0, -0.05 - height, -halfSpan + 0.18, 0.44 - height);
    shape.closePath();

    const geo = new THREE.ExtrudeGeometry(shape, {
      depth,
      bevelEnabled: false,
      curveSegments: 14,
    });
    geo.translate(0, 0, -depth * 0.5);
    const mesh = makeInkedMesh(geo, mat, palette, { edgeAngle: 24 });
    mesh.position.y = yOffset;
    return mesh;
  };

  roof.add(buildCurvedLintels(6.62, 0.32, 0.48, palette.lacquerAccent));
  roof.add(buildCurvedLintels(6.98, 0.38, 0.64, palette.roofRidge));

  return piece;
}

/**
 * 9. ARCHED CANAL BRIDGE (2x1 cells = 8m x 4m, spans Z so walkers cross from +Z to -Z or X)
 * Let's span along X (width 8.0m, walkway depth 3.4m) OR along Z?
 * Look at starter layout: `archedBridge` is 2x1 cells (`gridW=2, gridD=1`, 8m wide X, 4m deep Z),
 * placed at `gx=4, gz=5, rot=0` between Gate (z=7) and Torii (z=3).
 * So traffic walks along Z across the bridge (or bridge arches across Z from +2m to -2m with wide 6.4m ornamental width, OR wait:
 * if a canal runs East-West along X under the bridge, the walkway crosses along Z (length 4m, width 6m), with curved railings on the Left (-X) and Right (+X) sides!).
 * That makes the front elevation show the iconic curved bridge arch + canal strip beneath it!
 */
function buildArchedBridge(palette: SoulSocietyMaterialPalette): BuiltKitPiece {
  const piece = createEmptyPiece('archedBridge');
  const { foundation, structure, details, roof } = piece.layers;

  // Spirit canal water channel running along X (full 8m width) beneath the bridge
  const waterStrip = makeInkedMesh(
    new THREE.BoxGeometry(7.96, 0.08, 2.7),
    palette.water,
    palette,
    { name: 'Canal_Water_Surface', noEdges: true, castShadow: false },
  );
  waterStrip.position.set(0, 0.05, 0);
  foundation.add(waterStrip);

  // Stone canal embankments at north (-Z) and south (+Z) edges
  for (const sz of [-1, 1]) {
    const bank = makeInkedMesh(
      new THREE.BoxGeometry(7.96, 0.46, 0.68),
      palette.stone,
      palette,
      { name: 'Canal_Stone_Embankment' },
    );
    bank.position.set(0, 0.23, sz * 1.65);
    foundation.add(bank);
  }

  // Arched timber deck crossing from Z = -1.9 to Z = +1.9 (width 4.6m centered)
  const plankCount = 11;
  const deckW = 4.6;
  const archSpan = 3.8;
  const archRise = 0.72;

  for (let i = 0; i < plankCount; i++) {
    const t = i / (plankCount - 1); // 0..1
    const z = THREE.MathUtils.lerp(-archSpan * 0.5, archSpan * 0.5, t);
    const y = 0.34 + Math.sin(t * Math.PI) * archRise;
    const slope = Math.cos(t * Math.PI) * (archRise * Math.PI / archSpan);

    const plank = makeInkedMesh(
      new THREE.BoxGeometry(deckW, 0.14, 0.36),
      palette.woodWarm,
      palette,
      { subtleEdges: true },
    );
    plank.position.set(0, y, z);
    plank.rotation.x = -Math.atan(slope);
    structure.add(plank);
  }

  // Twin curved dark-timber arch stringers & crimson railings on +/-X sides
  const railXs = [-deckW * 0.5 + 0.12, deckW * 0.5 - 0.12];
  for (const rx of railXs) {
    const postTs = [0.05, 0.35, 0.65, 0.95];
    const railPts: THREE.Vector3[] = [];

    for (const t of postTs) {
      const z = THREE.MathUtils.lerp(-archSpan * 0.5, archSpan * 0.5, t);
      const y = 0.38 + Math.sin(t * Math.PI) * archRise;

      const post = makeInkedMesh(
        new THREE.BoxGeometry(0.18, 1.15, 0.18),
        palette.lacquerAccent,
        palette,
      );
      post.position.set(rx, y + 0.52, z);
      details.add(post);

      // Traditional bronze Giboshi ornamental post cap
      const cap = makeInkedMesh(
        new THREE.ConeGeometry(0.13, 0.24, 6),
        palette.metalGold,
        palette,
        { subtleEdges: true },
      );
      cap.position.set(rx, y + 1.2, z);
      roof.add(cap);
    }

    for (let s = 0; s <= 12; s++) {
      const t = s / 12;
      const z = THREE.MathUtils.lerp(-archSpan * 0.5, archSpan * 0.5, t);
      const y = 0.38 + Math.sin(t * Math.PI) * archRise;
      railPts.push(new THREE.Vector3(rx, y + 1.02, z));
    }

    const curve = new THREE.CatmullRomCurve3(railPts);
    const railGeo = new THREE.TubeGeometry(curve, 16, 0.085, 6, false);
    const topRail = makeInkedMesh(railGeo, palette.lacquerAccent, palette, {
      edgeAngle: 35,
    });
    roof.add(topRail);

    // Lower stringer beam under bridge deck
    const beamPts = railPts.map((p) => new THREE.Vector3(p.x, p.y - 1.12, p.z));
    const beamGeo = new THREE.TubeGeometry(new THREE.CatmullRomCurve3(beamPts), 14, 0.13, 6, false);
    const stringer = makeInkedMesh(beamGeo, palette.woodDark, palette, { edgeAngle: 35 });
    structure.add(stringer);
  }

  return piece;
}

/**
 * 10. GRAND STONE STAIRS (2x1 cells = 8m x 4m)
 * Chiseled granite ceremonial steps flanked by sloped stone cheek walls and balustrade caps.
 */
function buildStoneStairs(palette: SoulSocietyMaterialPalette): BuiltKitPiece {
  const piece = createEmptyPiece('stoneStairs');
  const { foundation, structure, details, roof } = piece.layers;

  const steps = 8;
  const totalW = 6.2;
  const totalD = 3.8;
  const totalH = 1.92;
  const stepH = totalH / steps;
  const stepD = totalD / steps;

  // Stepped solid granite treads ascending toward -Z
  for (let i = 0; i < steps; i++) {
    const h = (i + 1) * stepH;
    const z = totalD * 0.5 - stepD * (i + 0.5);
    const tread = makeInkedMesh(
      new THREE.BoxGeometry(totalW, h, stepD + 0.02),
      i % 2 === 0 ? palette.stone : palette.stoneDark,
      palette,
      { name: `Stone_Step_${i + 1}` },
    );
    tread.position.set(0, h * 0.5, z);
    structure.add(tread);
  }

  // Sloped stone cheek balustrade walls on +/-X sides
  const cheekShape = new THREE.Shape();
  cheekShape.moveTo(-totalD * 0.5, 0);
  cheekShape.lineTo(totalD * 0.5, 0);
  cheekShape.lineTo(totalD * 0.5, 0.72);
  cheekShape.lineTo(-totalD * 0.5, totalH + 0.65);
  cheekShape.closePath();

  const cheekGeo = new THREE.ExtrudeGeometry(cheekShape, { depth: 0.72, bevelEnabled: false });
  cheekGeo.rotateY(-Math.PI / 2);

  for (const sign of [-1, 1]) {
    const cheek = makeInkedMesh(cheekGeo, palette.stone, palette, { name: 'Stair_Cheek_Wall' });
    cheek.position.set(sign * (totalW * 0.5 + 0.36) + 0.36, 0, 0);
    foundation.add(cheek);

    // Front & rear stone newel pillars with dark ink caps
    for (const [pz, ph] of [
      [totalD * 0.44, 1.15],
      [-totalD * 0.44, totalH + 1.05],
    ]) {
      const post = makeInkedMesh(
        new THREE.BoxGeometry(0.84, ph, 0.84),
        palette.stoneDark,
        palette,
      );
      post.position.set(sign * (totalW * 0.5 + 0.38), ph * 0.5, pz);
      details.add(post);

      const cap = makeInkedMesh(
        new THREE.BoxGeometry(0.96, 0.16, 0.96),
        palette.roofRidge,
        palette,
      );
      cap.position.set(sign * (totalW * 0.5 + 0.38), ph + 0.08, pz);
      roof.add(cap);
    }
  }

  return piece;
}

/**
 * 11. STONE LANTERN & STEPPING CURB (1x1 cell = 4m x 4m)
 * Carved Japanese Kasuga stone lantern with warm glowing shoji firebox, flared umbrella cap,
 * stepping stone cluster, and low dark-timber courtyard fence accent.
 */
function buildLanternPost(palette: SoulSocietyMaterialPalette): BuiltKitPiece {
  const piece = createEmptyPiece('lanternPost');
  const { foundation, structure, details, roof } = piece.layers;

  // Hexagonal stone plinth base (Kiso)
  const kiso = makeInkedMesh(
    new THREE.CylinderGeometry(0.62, 0.78, 0.32, 6),
    palette.stone,
    palette,
    { name: 'Lantern_Stone_Base' },
  );
  kiso.position.y = 0.16;
  foundation.add(kiso);

  // Carved tapered stone shaft (Sao)
  const sao = makeInkedMesh(
    new THREE.CylinderGeometry(0.24, 0.3, 1.38, 6),
    palette.stoneDark,
    palette,
  );
  sao.position.y = 0.32 + 0.69;
  structure.add(sao);

  // Flared lotus platform (Chūdai)
  const chudai = makeInkedMesh(
    new THREE.CylinderGeometry(0.56, 0.32, 0.26, 6),
    palette.stone,
    palette,
  );
  chudai.position.y = 1.82;
  structure.add(chudai);

  // Glowing washi-paper firebox (Hibukuro) + 6 stone corner mullions
  const firebox = makeInkedMesh(
    new THREE.CylinderGeometry(0.36, 0.36, 0.64, 6),
    palette.lanternGlow,
    palette,
    { name: 'Lantern_Firebox_Glow', subtleEdges: true },
  );
  firebox.position.y = 2.26;
  details.add(firebox);

  for (let i = 0; i < 6; i++) {
    const ang = (i / 6) * Math.PI * 2;
    const mullion = makeInkedMesh(
      new THREE.BoxGeometry(0.07, 0.66, 0.07),
      palette.stoneDark,
      palette,
      { noEdges: true },
    );
    mullion.position.set(Math.cos(ang) * 0.38, 2.26, Math.sin(ang) * 0.38);
    details.add(mullion);
  }

  // Wide hexagonal curved stone umbrella roof (Kasa) + lotus bud finial (Hōju)
  const kasa = makeInkedMesh(
    new THREE.ConeGeometry(0.92, 0.56, 6),
    palette.stone,
    palette,
    { name: 'Lantern_Kasa_Roof' },
  );
  kasa.position.y = 2.84;
  roof.add(kasa);

  const hoju = makeInkedMesh(
    new THREE.ConeGeometry(0.18, 0.34, 6),
    palette.stoneDark,
    palette,
  );
  hoju.position.y = 3.24;
  roof.add(hoju);

  // Flanking stepping stones & low traditional garden fence accent
  const stepPositions: Array<[number, number, number]> = [
    [-1.15, 0.72, 0.42],
    [1.08, -0.68, 0.36],
    [0.82, 0.96, 0.32],
  ];
  for (const [sx, sz, sr] of stepPositions) {
    const stone = makeInkedMesh(
      new THREE.CylinderGeometry(sr, sr * 1.12, 0.12, 7),
      palette.stoneDark,
      palette,
      { subtleEdges: true },
    );
    stone.position.set(sx, 0.06, sz);
    foundation.add(stone);
  }

  // Low traditional cedar post & cross-bar corner guard
  for (const fx of [-1.2, 0, 1.2]) {
    const post = makeInkedMesh(
      new THREE.CylinderGeometry(0.06, 0.06, 0.85, 6),
      palette.woodDark,
      palette,
      { noEdges: true },
    );
    post.position.set(fx, 0.42, -1.25);
    details.add(post);
  }
  const rail = makeInkedMesh(
    new THREE.BoxGeometry(2.6, 0.08, 0.08),
    palette.woodWarm,
    palette,
  );
  rail.position.set(0, 0.68, -1.25);
  details.add(rail);

  return piece;
}

/**
 * 12. SAKURA SPIRIT TREE (1x1 cell = 4m x 4m, ~6.4m tall)
 * Sculpted gnarled Japanese cherry tree in a carved stone planter curb,
 * branching dark-ink trunk, and layered manga-ink cloud blossom clusters.
 */
function buildSakuraTree(palette: SoulSocietyMaterialPalette): BuiltKitPiece {
  const piece = createEmptyPiece('sakuraTree');
  const { foundation, structure, details, roof } = piece.layers;

  // Octagonal carved stone tree planter curb + dark soil bed
  const curbOuter = makeInkedMesh(
    new THREE.CylinderGeometry(1.42, 1.54, 0.42, 8),
    palette.stone,
    palette,
    { name: 'Tree_Planter_Curb' },
  );
  curbOuter.position.y = 0.21;
  foundation.add(curbOuter);

  const soilBed = makeInkedMesh(
    new THREE.CylinderGeometry(1.22, 1.22, 0.44, 8),
    palette.woodDark,
    palette,
    { noEdges: true },
  );
  soilBed.position.y = 0.22;
  foundation.add(soilBed);

  // AAAA Anime Spirit Sakura Tree (tapered gnarled trunk, flared roots, sweeping boughs,
  // normal-transferred painterly 5-petal blossom card clouds & fallen petals)
  addAnimeSakuraTree(structure, roof, details, palette);

  return piece;
}

export function buildKitPiece(
  pieceId: KitPieceId,
  palette: SoulSocietyMaterialPalette,
): BuiltKitPiece {
  const realm = KIT_PIECE_MAP[pieceId].realm;
  if (realm === 'huecoMundo') {
    return buildHuecoMundoPiece(pieceId as HuecoMundoPieceId, palette);
  }
  if (realm === 'huecoMundoInterior') {
    return buildHuecoMundoInteriorPiece(pieceId as HuecoMundoInteriorPieceId, palette);
  }
  if (realm === 'karakura') {
    return buildKarakuraPiece(pieceId as KarakuraPieceId, palette);
  }
  if (realm === 'karakuraInterior') {
    return buildKarakuraInteriorPiece(pieceId as KarakuraInteriorPieceId, palette);
  }
  if (realm === 'soulSocietyInterior') {
    return buildSoulSocietyInteriorPiece(pieceId as SoulSocietyInteriorPieceId, palette);
  }
  switch (pieceId) {
    case 'greatGate':
      return buildGreatGate(palette);
    case 'barracksHall':
      return buildBarracksHall(palette);
    case 'watchtower':
      return buildWatchtower(palette);
    case 'teaPavilion':
      return buildTeaPavilion(palette);
    case 'wallStraight':
      return buildWallStraight(palette);
    case 'wallCorner':
      return buildWallCorner(palette);
    case 'courtyardGate':
      return buildCourtyardGate(palette);
    case 'toriiGate':
      return buildToriiGate(palette);
    case 'archedBridge':
      return buildArchedBridge(palette);
    case 'stoneStairs':
      return buildStoneStairs(palette);
    case 'lanternPost':
      return buildLanternPost(palette);
    case 'sakuraTree':
      return buildSakuraTree(palette);
    case 'sokyokuHill':
    case 'squadDojo':
    case 'squadBarracks':
    case 'zarakiSlumShack':
    case 'rukongaiWellSquare':
    case 'senkaimonGate':
    case 'squad4Infirmary':
    case 'rukongaiIzakaya':
    case 'central46Chamber':
    case 'squad12Lab':
    case 'mukenPrisonTower':
    case 'shinoAcademyGate':
    case 'hotSpringsBathhouse':
    case 'rukongaiWatchBell':
    case 'squad1HQ':
    case 'shibaFireworksHouse':
    case 'rukongaiSobaCart':
    case 'kidoTrainingYard':
    case 'kuchikiManorGate':
    case 'maggotsNest':
    case 'seireiteiBellShrine':
    case 'rukongaiBridgeShrine':
    case 'rukongaiHouse':
    case 'nobleMansion':
    case 'wallTjunction':
    case 'canalStraight':
    case 'bambooGrove':
    case 'marketStall':
    case 'rukongaiBulletinPlaza':
    case 'seireiteiBenchLanterns':
    case 'rukongaiWashingAlley':
    case 'goteiSupplyWagon':
    case 'rukongaiStreetShrine':
      return buildSoulSocietyExtraPiece(pieceId, palette);
    case 'senzaikyuSkyBridge':
    case 'rukongaiFlagstoneRoad':
    case 'rukongaiStreetCross':
    case 'rukongaiCoveredBridgeGate':
    case 'rukongaiRowhouse':
    case 'rukongaiTwoStoryCorner':
    case 'rukongaiTeaHouse':
    case 'rukongaiStorehouse':
    case 'rukongaiCarpenterYard':
    case 'rukongaiRyokanInn':
    case 'rukongaiThatchFarmhouse':
    case 'rukongaiWaterwheelMill':
    case 'rukongaiDistrictGate':
    case 'rukongaiSlumAlley':
    case 'rukongaiDirtRoad':
    case 'rukongaiDirtCross':
      return buildRukongaiKitPiece(pieceId, palette);
    case 'kidoCorpsHQ':
    case 'kidoBarrierTower':
    case 'kidoSenkaimonChamber':
    case 'kidoArchiveSanctum':
      return buildKidoCorpsPiece(pieceId, palette);
    case 'dangaiPrecipiceGate':
    case 'shihoinNobleEstate':
    case 'seireiteiCanalCorner':
    case 'rukongaiStreetCorner':
    case 'seireiteiCliffTerrace':
    case 'rukongaiPineForestEdge':
      return buildSoulSocietyOpenWorldPiece(pieceId, palette);
    default:
      return buildHuecoMundoPiece(pieceId as HuecoMundoPieceId, palette);
  }
}

export function applyExplodeToPiece(piece: BuiltKitPiece, amount: number): void {
  piece.layers.foundation.position.y = 0;
  piece.layers.structure.position.y = amount * 1.25;
  piece.layers.details.position.y = amount * 2.25;
  piece.layers.roof.position.y = amount * 3.85;
}

export function applyArticulationToPiece(piece: BuiltKitPiece, openProgress: number): void {
  for (const gate of piece.animatedGates) {
    gate.pivot.rotation.y = gate.sign * gate.maxAngle * openProgress;
  }
  for (const shoji of piece.animatedShoji) {
    shoji.mesh.position.x = shoji.closedX + shoji.openOffsetX * openProgress;
  }
}
