import * as THREE from 'three';
import { KIT_PIECE_MAP, KarakuraPieceId } from './kitSpecs';
import { SoulSocietyMaterialPalette } from './mangaMaterials';
import { makeInkedMesh } from './geometryHelpers';
import { BuiltKitPiece } from './buildKitPieces';
import { addAnimeBroadleafTree } from './foliageHelpers';

export type KarakuraDowntownPieceId =
  | 'karakuraOfficeTower'
  | 'karakuraDeptStore'
  | 'karakuraHighriseCondo'
  | 'karakuraNeonTower';

function createEmptyDowntownPiece(pieceId: KarakuraPieceId): BuiltKitPiece {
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
 * 41. KARAKURA GLASS OFFICE TOWER (3x2 cells = 12m x 8m, H ~22.4m)
 * Sleek 6-story metropolitan Japanese corporate high-rise: granite lobby podium,
 * cantilevered steel-and-glass entrance canopy, animated twin sliding glass lobby doors,
 * stacked sky-blue glass curtain-wall tiers with crisp dark mullions & concrete spandrels,
 * recessed executive setback floor, mechanical penthouse, HVAC chillers & broadcast mast!
 */
function buildKarakuraOfficeTower(palette: SoulSocietyMaterialPalette): BuiltKitPiece {
  const piece = createEmptyDowntownPiece('karakuraOfficeTower');
  const { foundation, structure, details, roof } = piece.layers;

  // Grounded urban granite plaza slab + flanking street planter beds
  const plaza = makeInkedMesh(
    new THREE.BoxGeometry(11.6, 0.26, 7.6),
    palette.stone,
    palette,
    { name: 'Office_Tower_Plaza_Base' },
  );
  plaza.position.y = 0.13;
  foundation.add(plaza);

  for (const sx of [-4.45, 4.45]) {
    const planter = makeInkedMesh(
      new THREE.BoxGeometry(2.1, 0.44, 1.05),
      palette.stoneDark,
      palette,
    );
    planter.position.set(sx, 0.48, 3.05);
    foundation.add(planter);

    const shrub = makeInkedMesh(
      new THREE.BoxGeometry(1.85, 0.42, 0.8),
      palette.karakuraLeaf,
      palette,
    );
    shrub.position.set(sx, 0.88, 3.05);
    details.add(shrub);
  }

  // Double-height granite & glass corporate lobby podium (y: 0.26 -> 4.06)
  const podium = makeInkedMesh(
    new THREE.BoxGeometry(10.4, 3.8, 6.2),
    palette.stoneDark,
    palette,
    { name: 'Office_Tower_Lobby_Podium' },
  );
  podium.position.set(0, 0.26 + 1.9, -0.35);
  structure.add(podium);

  // Warm illuminated lobby atrium recess + animated sliding glass lobby doors
  const lobbyGlow = makeInkedMesh(
    new THREE.BoxGeometry(4.2, 2.8, 0.16),
    palette.lanternGlow,
    palette,
    { noEdges: true },
  );
  lobbyGlow.position.set(0, 1.66, 2.74);
  structure.add(lobbyGlow);

  for (const [idx, cx, off] of [
    [0, -0.92, -1.05],
    [1, 0.92, 1.05],
  ] as const) {
    const door = makeInkedMesh(
      new THREE.BoxGeometry(1.78, 2.72, 0.1),
      palette.karakuraGlass,
      palette,
      { name: `Office_Lobby_Door_${idx + 1}` },
    );
    door.position.set(cx, 1.66, 2.86);
    details.add(door);
    piece.animatedShoji.push({ mesh: door, closedX: cx, openOffsetX: off });
  }

  // Flanking ground-floor showcase lobby windows
  for (const sx of [-3.55, 3.55]) {
    const win = makeInkedMesh(
      new THREE.BoxGeometry(2.35, 2.55, 0.12),
      palette.karakuraGlass,
      palette,
    );
    win.position.set(sx, 1.85, 2.78);
    details.add(win);
  }

  // Cantilevered steel-and-glass entrance canopy
  const canopy = makeInkedMesh(
    new THREE.BoxGeometry(5.4, 0.22, 1.45),
    palette.metalIron,
    palette,
    { name: 'Office_Entry_Canopy' },
  );
  canopy.position.set(0, 3.35, 3.38);
  details.add(canopy);

  for (const sx of [-2.4, 2.4]) {
    const tieRod = makeInkedMesh(
      new THREE.CylinderGeometry(0.035, 0.035, 1.45, 6),
      palette.metalIron,
      palette,
      { noEdges: true },
    );
    tieRod.position.set(sx, 3.85, 3.38);
    tieRod.rotation.x = 0.65;
    details.add(tieRod);
  }

  // Main 4-story glass curtain-wall shaft (floors 2-5, y: 4.06 -> 16.46)
  const shaftH = 12.4;
  const shaftCore = makeInkedMesh(
    new THREE.BoxGeometry(9.8, shaftH, 5.8),
    palette.karakuraCream,
    palette,
    { name: 'Office_Tower_Main_Shaft' },
  );
  shaftCore.position.set(0, 4.06 + shaftH * 0.5, -0.35);
  structure.add(shaftCore);

  // Stacked panoramic glass curtain-wall office bands on all 4 facades + spandrel ledges
  for (let fl = 0; fl < 4; fl++) {
    const fy = 5.55 + fl * 3.05;

    // Front (+Z) and Back (-Z) curtain glass strips
    for (const sz of [1, -1]) {
      const glassBand = makeInkedMesh(
        new THREE.BoxGeometry(9.1, 1.95, 0.14),
        fl % 2 === 0 ? palette.schoolWindow : palette.karakuraGlass,
        palette,
        { name: `Office_Curtain_Glass_F${fl + 2}` },
      );
      glassBand.position.set(0, fy, -0.35 + sz * 2.91);
      details.add(glassBand);
    }

    // Left (-X) and Right (+X) side curtain glass strips
    for (const sx of [-1, 1]) {
      const sideGlass = makeInkedMesh(
        new THREE.BoxGeometry(0.14, 1.95, 5.05),
        fl % 2 === 0 ? palette.karakuraGlass : palette.schoolWindow,
        palette,
      );
      sideGlass.position.set(sx * 4.91, fy, -0.35);
      details.add(sideGlass);
    }

    // Crisp projecting architectural spandrel floor slab band
    const spandrel = makeInkedMesh(
      new THREE.BoxGeometry(10.18, 0.34, 6.18),
      palette.karakuraBlue,
      palette,
    );
    spandrel.position.set(0, fy + 1.48, -0.35);
    structure.add(spandrel);
  }

  // Continuous dark-steel vertical curtain-wall structural mullions on front facade
  for (const mx of [-4.65, -2.35, 0, 2.35, 4.65]) {
    const mullion = makeInkedMesh(
      new THREE.BoxGeometry(0.22, shaftH + 0.2, 0.24),
      palette.metalIron,
      palette,
    );
    mullion.position.set(mx, 4.06 + shaftH * 0.5, 2.62);
    details.add(mullion);
  }

  // Setback executive top floor (Floor 6, y: 16.46 -> 19.36)
  const setbackBody = makeInkedMesh(
    new THREE.BoxGeometry(7.6, 2.9, 4.4),
    palette.karakuraCream,
    palette,
    { name: 'Office_Executive_Setback' },
  );
  setbackBody.position.set(0, 16.46 + 1.45, -0.35);
  structure.add(setbackBody);

  const setbackGlassF = makeInkedMesh(
    new THREE.BoxGeometry(6.9, 1.85, 0.14),
    palette.schoolWindow,
    palette,
  );
  setbackGlassF.position.set(0, 17.9, 1.86);
  details.add(setbackGlassF);

  const setbackGlassB = makeInkedMesh(
    new THREE.BoxGeometry(6.9, 1.85, 0.14),
    palette.schoolWindow,
    palette,
  );
  setbackGlassB.position.set(0, 17.9, -2.56);
  details.add(setbackGlassB);

  // Setback sky-terrace parapet rail wrapping around the 5th-floor ledge
  const terraceRailF = makeInkedMesh(
    new THREE.BoxGeometry(9.9, 0.72, 0.12),
    palette.karakuraGlass,
    palette,
  );
  terraceRailF.position.set(0, 16.92, 2.58);
  details.add(terraceRailF);

  // Rooftop architectural crown, mechanical penthouse, HVAC chillers & tall aviation spire
  const crownParapet = makeInkedMesh(
    new THREE.BoxGeometry(7.96, 0.52, 4.76),
    palette.karakuraBlue,
    palette,
    { name: 'Office_Crown_Parapet' },
  );
  crownParapet.position.set(0, 19.55, -0.35);
  roof.add(crownParapet);

  const mechBox = makeInkedMesh(
    new THREE.BoxGeometry(3.4, 1.35, 2.6),
    palette.stoneDark,
    palette,
    { name: 'Office_Mechanical_Penthouse' },
  );
  mechBox.position.set(-1.35, 20.12, -0.45);
  roof.add(mechBox);

  // Twin industrial HVAC cooling drums
  for (const hx of [1.45, 2.55]) {
    const hvac = makeInkedMesh(
      new THREE.CylinderGeometry(0.42, 0.42, 0.9, 10),
      palette.stone,
      palette,
    );
    hvac.position.set(hx, 20.0, -0.45);
    roof.add(hvac);
  }

  // Iconic Tokyo skyscraper red-and-white aviation spire mast reaching ~22.4m
  const spireBase = makeInkedMesh(
    new THREE.CylinderGeometry(0.14, 0.24, 1.15, 8),
    palette.plaster,
    palette,
  );
  spireBase.position.set(-1.35, 21.3, -0.45);
  roof.add(spireBase);

  const spireTop = makeInkedMesh(
    new THREE.CylinderGeometry(0.05, 0.13, 1.1, 8),
    palette.lacquerAccent,
    palette,
    { name: 'Office_Broadcast_Spire' },
  );
  spireTop.position.set(-1.35, 22.15, -0.45);
  roof.add(spireTop);

  return piece;
}

/**
 * 42. KARAKURA DEPARTMENT STORE TOWER (3x2 cells = 12m x 8m, H ~18.8m)
 * Iconic Japanese station-front multi-story department store (Hyakkaten):
 * brick-and-cream commercial tower, animated sliding glass mall doors, striped awning,
 * 4 projecting vertical neon/manga blade signs, giant illuminated rooftop billboard truss,
 * rooftop sky-garden with miniature AAAA anime zelkova trees, and blue water tank!
 */
function buildKarakuraDeptStore(palette: SoulSocietyMaterialPalette): BuiltKitPiece {
  const piece = createEmptyDowntownPiece('karakuraDeptStore');
  const { foundation, structure, details, roof } = piece.layers;

  const apron = makeInkedMesh(
    new THREE.BoxGeometry(11.6, 0.24, 7.6),
    palette.stone,
    palette,
    { name: 'DeptStore_Sidewalk_Base' },
  );
  apron.position.y = 0.12;
  foundation.add(apron);

  // Ground-floor terracotta brick commercial mall arcade podium (y: 0.24 -> 3.84)
  const podium = makeInkedMesh(
    new THREE.BoxGeometry(10.8, 3.6, 6.4),
    palette.karakuraBrick,
    palette,
    { name: 'DeptStore_Podium' },
  );
  podium.position.set(0, 0.24 + 1.8, -0.25);
  structure.add(podium);

  // Glowing storefront showcase & animated sliding mall entrance doors
  const mallGlow = makeInkedMesh(
    new THREE.BoxGeometry(4.4, 2.55, 0.16),
    palette.lanternGlow,
    palette,
    { noEdges: true },
  );
  mallGlow.position.set(0, 1.54, 2.94);
  structure.add(mallGlow);

  for (const [idx, cx, off] of [
    [0, -0.96, -1.1],
    [1, 0.96, 1.1],
  ] as const) {
    const door = makeInkedMesh(
      new THREE.BoxGeometry(1.86, 2.48, 0.1),
      palette.karakuraGlass,
      palette,
      { name: `DeptStore_Door_${idx + 1}` },
    );
    door.position.set(cx, 1.54, 3.06);
    details.add(door);
    piece.animatedShoji.push({ mesh: door, closedX: cx, openOffsetX: off });
  }

  // Wide display storefront windows flanking entry
  for (const sx of [-3.65, 3.65]) {
    const displayWin = makeInkedMesh(
      new THREE.BoxGeometry(2.45, 2.25, 0.14),
      palette.lanternGlow,
      palette,
    );
    displayWin.position.set(sx, 1.62, 2.98);
    details.add(displayWin);
  }

  // Striped retail entrance awning + marquee fascia
  const awning = makeInkedMesh(
    new THREE.BoxGeometry(10.6, 0.16, 1.35),
    palette.awningStripe,
    palette,
    { name: 'DeptStore_Awning' },
  );
  awning.position.set(0, 3.22, 3.55);
  awning.rotation.x = 0.24;
  details.add(awning);

  // Floors 2-5 Department Store Cream & Orange-Ribbed Commercial Block (y: 3.84 -> 14.44)
  const upperH = 10.6;
  const upperBody = makeInkedMesh(
    new THREE.BoxGeometry(10.6, upperH, 6.0),
    palette.karakuraCream,
    palette,
    { name: 'DeptStore_Main_Block' },
  );
  upperBody.position.set(0, 3.84 + upperH * 0.5, -0.35);
  structure.add(upperBody);

  // Bold orange & teal architectural fascia bands + 3 upper showcase window tiers
  for (let fl = 0; fl < 3; fl++) {
    const fy = 5.45 + fl * 3.15;

    const band = makeInkedMesh(
      new THREE.BoxGeometry(10.84, 0.38, 6.24),
      fl === 1 ? palette.karakuraTeal : palette.karakuraOrange,
      palette,
    );
    band.position.set(0, fy + 1.38, -0.35);
    structure.add(band);

    for (const wx of [-3.1, 0, 3.1]) {
      const win = makeInkedMesh(
        new THREE.BoxGeometry(2.45, 1.72, 0.14),
        palette.karakuraGlass,
        palette,
      );
      win.position.set(wx, fy, 2.68);
      details.add(win);
    }

    for (const sx of [-1, 1]) {
      const sideWin = makeInkedMesh(
        new THREE.BoxGeometry(0.14, 1.72, 4.4),
        palette.karakuraGlass,
        palette,
      );
      sideWin.position.set(sx * 5.32, fy, -0.35);
      details.add(sideWin);
    }
  }

  // Iconic towering Japanese vertical blade signs bolted to BOTH front corners!
  const bladeConfigs: Array<[number, number, number, THREE.MeshStandardMaterial, string]> = [
    [-5.68, 7.6, 4.4, palette.shopSign, 'DeptStore_Sign_Left_Lower'],
    [-5.68, 12.2, 3.8, palette.karakuraOrange, 'DeptStore_Sign_Left_Upper'],
    [5.68, 7.6, 4.4, palette.konbiniSign, 'DeptStore_Sign_Right_Lower'],
    [5.68, 12.2, 3.8, palette.clinicSign, 'DeptStore_Sign_Right_Upper'],
  ];
  for (const [bx, by, bh, mat, name] of bladeConfigs) {
    const bracket = makeInkedMesh(
      new THREE.BoxGeometry(0.45, 0.18, 0.24),
      palette.metalIron,
      palette,
    );
    bracket.position.set(bx > 0 ? 5.38 : -5.38, by, 2.1);
    details.add(bracket);

    const blade = makeInkedMesh(new THREE.BoxGeometry(0.3, bh, 1.15), mat, palette, { name });
    blade.position.set(bx, by, 2.1);
    details.add(blade);
  }

  // Rooftop sky-garden parapet, giant backlit department store billboard & rooftop trees!
  const parapet = makeInkedMesh(
    new THREE.BoxGeometry(10.86, 0.85, 6.26),
    palette.karakuraOrange,
    palette,
    { name: 'DeptStore_Roof_Parapet' },
  );
  parapet.position.set(0, 14.82, -0.35);
  roof.add(parapet);

  // Giant rooftop steel billboard truss + illuminated fascia board (reaching ~18.6m)
  for (const px of [-3.0, 0, 3.0]) {
    const post = makeInkedMesh(
      new THREE.BoxGeometry(0.22, 3.55, 0.22),
      palette.metalIron,
      palette,
    );
    post.position.set(px, 16.55, 1.55);
    roof.add(post);
  }
  const billboard = makeInkedMesh(
    new THREE.BoxGeometry(7.4, 2.55, 0.34),
    palette.shopSign,
    palette,
    { name: 'DeptStore_Rooftop_Billboard' },
  );
  billboard.position.set(0, 17.35, 1.65);
  roof.add(billboard);

  // Rooftop elevator machine penthouse & classic blue Japanese water tank
  const penthouse = makeInkedMesh(
    new THREE.BoxGeometry(3.2, 2.1, 2.4),
    palette.karakuraCream,
    palette,
  );
  penthouse.position.set(-2.8, 15.85, -1.65);
  roof.add(penthouse);

  const waterTank = makeInkedMesh(
    new THREE.CylinderGeometry(0.82, 0.82, 1.45, 12),
    palette.karakuraBlue,
    palette,
    { name: 'DeptStore_Water_Tank' },
  );
  waterTank.position.set(0.35, 15.55, -1.85);
  roof.add(waterTank);

  // Mini rooftop sky-garden zelkova tree in corner planter!
  const roofPlanter = makeInkedMesh(
    new THREE.BoxGeometry(1.4, 0.45, 1.4),
    palette.stoneDark,
    palette,
  );
  roofPlanter.position.set(3.85, 15.05, -1.55);
  roof.add(roofPlanter);

  addAnimeBroadleafTree(roof, roof, palette, {
    x: 3.85,
    y: 15.25,
    z: -1.55,
    scale: 0.48,
    seed: 719,
    namePrefix: 'DeptStore_SkyGarden_Tree',
  });

  return piece;
}

/**
 * 43. KARAKURA HIGH-RISE TOWER MANSION (2x2 cells = 8m x 8m, H ~21.6m)
 * Soaring 7-story Japanese urban "Tawaman" luxury residential skyscraper:
 * stone lobby entrance podium, animated sliding glass doors, 6 stacked tiers of
 * wrap-around cantilevered balconies with glass railings & privacy dividers,
 * elevator penthouse crown, blue water tank, and rooftop emergency helipad!
 */
function buildKarakuraHighriseCondo(palette: SoulSocietyMaterialPalette): BuiltKitPiece {
  const piece = createEmptyDowntownPiece('karakuraHighriseCondo');
  const { foundation, structure, details, roof } = piece.layers;

  const base = makeInkedMesh(
    new THREE.BoxGeometry(7.6, 0.26, 7.6),
    palette.stone,
    palette,
    { name: 'Condo_Plaza_Base' },
  );
  base.position.y = 0.13;
  foundation.add(base);

  // Flanking landscaped entrance planters
  for (const sx of [-2.65, 2.65]) {
    const bed = makeInkedMesh(new THREE.BoxGeometry(1.65, 0.42, 0.9), palette.stoneDark, palette);
    bed.position.set(sx, 0.47, 3.18);
    foundation.add(bed);
    const hedge = makeInkedMesh(
      new THREE.BoxGeometry(1.45, 0.42, 0.72),
      palette.karakuraLeafBright,
      palette,
    );
    hedge.position.set(sx, 0.86, 3.18);
    details.add(hedge);
  }

  // Stone-clad double-height luxury lobby podium (y: 0.26 -> 3.46)
  const lobby = makeInkedMesh(
    new THREE.BoxGeometry(6.8, 3.2, 6.2),
    palette.stoneDark,
    palette,
    { name: 'Condo_Lobby_Podium' },
  );
  lobby.position.set(0, 0.26 + 1.6, -0.3);
  structure.add(lobby);

  const lobbyGlow = makeInkedMesh(
    new THREE.BoxGeometry(3.2, 2.4, 0.16),
    palette.lanternGlow,
    palette,
    { noEdges: true },
  );
  lobbyGlow.position.set(0, 1.48, 2.78);
  structure.add(lobbyGlow);

  for (const [idx, cx, off] of [
    [0, -0.74, -0.82],
    [1, 0.74, 0.82],
  ] as const) {
    const door = makeInkedMesh(
      new THREE.BoxGeometry(1.42, 2.34, 0.1),
      palette.karakuraGlass,
      palette,
      { name: `Condo_Lobby_Door_${idx + 1}` },
    );
    door.position.set(cx, 1.48, 2.9);
    details.add(door);
    piece.animatedShoji.push({ mesh: door, closedX: cx, openOffsetX: off });
  }

  const canopy = makeInkedMesh(
    new THREE.BoxGeometry(4.0, 0.24, 1.25),
    palette.karakuraCream,
    palette,
  );
  canopy.position.set(0, 2.95, 3.32);
  details.add(canopy);

  // Soaring 6-story Tawaman residential shaft (y: 3.46 -> 18.76)
  const shaftH = 15.3;
  const shaft = makeInkedMesh(
    new THREE.BoxGeometry(6.3, shaftH, 5.7),
    palette.apartmentTile,
    palette,
    { name: 'Condo_Highrise_Shaft' },
  );
  shaft.position.set(0, 3.46 + shaftH * 0.5, -0.35);
  structure.add(shaft);

  // Crisp vertical cream architectural corner pilasters framing the high-rise tower
  for (const sx of [-3.12, 3.12]) {
    for (const sz of [-3.16, 2.46]) {
      const pilaster = makeInkedMesh(
        new THREE.BoxGeometry(0.46, shaftH + 0.1, 0.46),
        palette.karakuraCream,
        palette,
      );
      pilaster.position.set(sx, 3.46 + shaftH * 0.5, sz);
      structure.add(pilaster);
    }
  }

  // 5 Stacked residential balcony tiers with translucent glass railings & unit dividers
  for (let fl = 0; fl < 5; fl++) {
    const by = 4.05 + fl * 2.95;

    // Front cantilevered balcony slab + frosted glass balustrade + iron handrail cap
    const slabF = makeInkedMesh(
      new THREE.BoxGeometry(5.95, 0.18, 0.95),
      palette.stone,
      palette,
    );
    slabF.position.set(0, by, 2.95);
    details.add(slabF);

    const railF = makeInkedMesh(
      new THREE.BoxGeometry(5.95, 0.88, 0.1),
      palette.karakuraGlass,
      palette,
    );
    railF.position.set(0, by + 0.52, 3.38);
    details.add(railF);

    const capF = makeInkedMesh(
      new THREE.BoxGeometry(6.05, 0.09, 0.15),
      palette.metalIron,
      palette,
    );
    capF.position.set(0, by + 0.98, 3.38);
    details.add(capF);

    // Center privacy partition between left & right suites
    const divider = makeInkedMesh(
      new THREE.BoxGeometry(0.12, 1.85, 0.86),
      palette.karakuraCream,
      palette,
    );
    divider.position.set(0, by + 0.96, 2.92);
    details.add(divider);

    // Front suite panoramic windows + side apartment windows
    for (const wx of [-1.48, 1.48]) {
      const winF = makeInkedMesh(
        new THREE.BoxGeometry(2.1, 1.65, 0.12),
        fl % 2 === 0 ? palette.karakuraGlass : palette.schoolWindow,
        palette,
      );
      winF.position.set(wx, by + 1.15, 2.52);
      details.add(winF);
    }

    for (const sx of [-1, 1]) {
      const sideWin = makeInkedMesh(
        new THREE.BoxGeometry(0.12, 1.55, 3.2),
        palette.karakuraGlass,
        palette,
      );
      sideWin.position.set(sx * 3.18, by + 1.15, -0.35);
      details.add(sideWin);
    }
  }

  // Rooftop perimeter parapet, penthouse elevator core & emergency helipad deck!
  const parapet = makeInkedMesh(
    new THREE.BoxGeometry(6.65, 0.65, 6.05),
    palette.karakuraCream,
    palette,
    { name: 'Condo_Roof_Parapet' },
  );
  parapet.position.set(0, 19.05, -0.35);
  roof.add(parapet);

  const penthouse = makeInkedMesh(
    new THREE.BoxGeometry(4.4, 1.85, 4.1),
    palette.stoneDark,
    palette,
    { name: 'Condo_Penthouse_Core' },
  );
  penthouse.position.set(0, 19.68, -0.35);
  roof.add(penthouse);

  // Rooftop Emergency Helipad (bright amber landing circle + crisp white 'H' mark)
  const heliPad = makeInkedMesh(
    new THREE.CylinderGeometry(1.62, 1.68, 0.12, 16),
    palette.karakuraOrange,
    palette,
    { name: 'Condo_Rooftop_Helipad' },
  );
  heliPad.position.set(0, 20.66, -0.35);
  roof.add(heliPad);

  const heliInner = makeInkedMesh(
    new THREE.CylinderGeometry(1.36, 1.36, 0.15, 16),
    palette.asphaltRoad,
    palette,
    { noEdges: true },
  );
  heliInner.position.set(0, 20.67, -0.35);
  roof.add(heliInner);

  for (const [hx, hz, hw, hd] of [
    [-0.55, -0.35, 0.22, 1.35],
    [0.55, -0.35, 0.22, 1.35],
    [0, -0.35, 1.1, 0.22],
  ] as const) {
    const hBar = makeInkedMesh(
      new THREE.BoxGeometry(hw, 0.06, hd),
      palette.plaster,
      palette,
      { noEdges: true },
    );
    hBar.position.set(hx, 20.77, hz);
    roof.add(hBar);
  }

  // Twin red aviation corner beacons reaching ~21.6m
  for (const bx of [-2.0, 2.0]) {
    const mast = makeInkedMesh(
      new THREE.CylinderGeometry(0.05, 0.07, 0.85, 6),
      palette.metalIron,
      palette,
    );
    mast.position.set(bx, 21.02, -2.15);
    roof.add(mast);

    const beacon = makeInkedMesh(
      new THREE.SphereGeometry(0.14, 8, 6),
      palette.lacquerAccent,
      palette,
    );
    beacon.position.set(bx, 21.5, -2.15);
    roof.add(beacon);
  }

  return piece;
}

/**
 * 44. DOWNTOWN MEDIA & ARCADE SKYSCRAPER (2x2 cells = 8m x 8m, H ~19.4m)
 * Vibrant Tokyo/Shinjuku-style vertical commercial entertainment tower:
 * dark-steel & teal glazed facade, giant 2-story glowing Jumbotron LED screen,
 * 6 stacked colorful Japanese neon vertical blade signs on both corners,
 * animated sliding shop entrance doors, exterior steel fire-escape stairs,
 * rooftop illuminated billboard truss & twin communication masts!
 */
function buildKarakuraNeonTower(palette: SoulSocietyMaterialPalette): BuiltKitPiece {
  const piece = createEmptyDowntownPiece('karakuraNeonTower');
  const { foundation, structure, details, roof } = piece.layers;

  const slab = makeInkedMesh(
    new THREE.BoxGeometry(7.6, 0.22, 7.6),
    palette.stoneDark,
    palette,
    { name: 'NeonTower_Base_Slab' },
  );
  slab.position.y = 0.11;
  foundation.add(slab);

  // Ground-floor vibrant commercial storefront podium (y: 0.22 -> 3.42)
  const lower = makeInkedMesh(
    new THREE.BoxGeometry(6.6, 3.2, 5.8),
    palette.karakuraTeal,
    palette,
    { name: 'NeonTower_Ground_Shop' },
  );
  lower.position.set(-0.2, 0.22 + 1.6, -0.25);
  structure.add(lower);

  const glow = makeInkedMesh(
    new THREE.BoxGeometry(3.5, 2.35, 0.16),
    palette.lanternGlow,
    palette,
    { noEdges: true },
  );
  glow.position.set(-0.2, 1.44, 2.62);
  structure.add(glow);

  for (const [idx, cx, off] of [
    [0, -0.96, -0.88],
    [1, 0.56, 0.88],
  ] as const) {
    const door = makeInkedMesh(
      new THREE.BoxGeometry(1.48, 2.3, 0.1),
      palette.karakuraGlass,
      palette,
      { name: `NeonTower_Door_${idx + 1}` },
    );
    door.position.set(cx, 1.44, 2.74);
    details.add(door);
    piece.animatedShoji.push({ mesh: door, closedX: cx, openOffsetX: off });
  }

  const awning = makeInkedMesh(
    new THREE.BoxGeometry(6.5, 0.15, 1.25),
    palette.awningStripe,
    palette,
  );
  awning.position.set(-0.2, 2.98, 3.24);
  awning.rotation.x = 0.26;
  details.add(awning);

  // Sidewalk glowing blue beverage vending machine tucked on left front corner
  const vending = makeInkedMesh(
    new THREE.BoxGeometry(0.95, 1.85, 0.65),
    palette.vendingBlue,
    palette,
  );
  vending.position.set(-2.95, 1.15, 3.05);
  details.add(vending);

  // Upper 4-story metropolitan steel-and-teal pencil skyscraper shaft (y: 3.42 -> 15.82)
  const shaftH = 12.4;
  const shaft = makeInkedMesh(
    new THREE.BoxGeometry(6.4, shaftH, 5.6),
    palette.stoneDark,
    palette,
    { name: 'NeonTower_Upper_Shaft' },
  );
  shaft.position.set(-0.2, 3.42 + shaftH * 0.5, -0.35);
  structure.add(shaft);

  // Giant 2-story glowing downtown LED Jumbotron video screen (floors 2-3)!
  const screenBezel = makeInkedMesh(
    new THREE.BoxGeometry(4.65, 4.75, 0.24),
    palette.metalIron,
    palette,
    { name: 'Downtown_Jumbotron_Bezel' },
  );
  screenBezel.position.set(-0.2, 6.45, 2.54);
  details.add(screenBezel);

  const screenGlow = makeInkedMesh(
    new THREE.BoxGeometry(4.2, 4.25, 0.12),
    palette.lanternGlow,
    palette,
    { name: 'Downtown_Jumbotron_Screen' },
  );
  screenGlow.position.set(-0.2, 6.45, 2.66);
  details.add(screenGlow);

  // Vivid cyan/crimson top & bottom media ticker bars framing the Jumbotron
  const topTicker = makeInkedMesh(
    new THREE.BoxGeometry(4.65, 0.36, 0.3),
    palette.karakuraBlue,
    palette,
  );
  topTicker.position.set(-0.2, 8.95, 2.56);
  details.add(topTicker);

  const botTicker = makeInkedMesh(
    new THREE.BoxGeometry(4.65, 0.36, 0.3),
    palette.lacquerAccent,
    palette,
  );
  botTicker.position.set(-0.2, 3.95, 2.56);
  details.add(botTicker);

  // Upper floors 4-5 panoramic glass karaoke / arcade window bands
  for (const fy of [10.85, 13.85]) {
    const winF = makeInkedMesh(
      new THREE.BoxGeometry(5.4, 1.75, 0.14),
      palette.schoolWindow,
      palette,
    );
    winF.position.set(-0.2, fy, 2.48);
    details.add(winF);

    const ledge = makeInkedMesh(
      new THREE.BoxGeometry(6.65, 0.26, 5.85),
      palette.karakuraTeal,
      palette,
    );
    ledge.position.set(-0.2, fy + 1.25, -0.35);
    structure.add(ledge);
  }

  // 6 Stacked vibrant Tokyo neon vertical blade signs projecting from BOTH front corners!
  const neonBlades: Array<[number, number, number, THREE.MeshStandardMaterial]> = [
    [-3.68, 5.4, 2.6, palette.shopSign],
    [-3.68, 9.0, 3.0, palette.konbiniSign],
    [-3.68, 13.0, 3.2, palette.karakuraOrange],
    [3.28, 5.4, 2.6, palette.clinicSign],
    [3.28, 9.0, 3.0, palette.lacquerAccent],
    [3.28, 13.0, 3.2, palette.karakuraBlue],
  ];
  for (const [nx, ny, nh, mat] of neonBlades) {
    const arm = makeInkedMesh(
      new THREE.BoxGeometry(0.45, 0.16, 0.22),
      palette.metalIron,
      palette,
    );
    arm.position.set(nx > 0 ? 3.05 : -3.45, ny, 1.85);
    details.add(arm);

    const sign = makeInkedMesh(new THREE.BoxGeometry(0.28, nh, 0.98), mat, palette);
    sign.position.set(nx, ny, 1.85);
    details.add(sign);
  }

  // Exterior steel zigzag fire-escape balcony landings on right side wall (+X)
  for (let fl = 0; fl < 3; fl++) {
    const ly = 4.6 + fl * 3.4;
    const landing = makeInkedMesh(
      new THREE.BoxGeometry(0.75, 0.14, 2.8),
      palette.metalIron,
      palette,
    );
    landing.position.set(3.38, ly, -1.15);
    details.add(landing);

    const guard = makeInkedMesh(
      new THREE.BoxGeometry(0.08, 0.78, 2.8),
      palette.metalIron,
      palette,
    );
    guard.position.set(3.72, ly + 0.42, -1.15);
    details.add(guard);

    const stair = makeInkedMesh(
      new THREE.BoxGeometry(0.48, 0.12, 3.55),
      palette.metalIron,
      palette,
    );
    stair.position.set(3.38, ly + 1.65, -1.15);
    stair.rotation.x = fl % 2 === 0 ? 0.72 : -0.72;
    details.add(stair);
  }

  // Rooftop crown parapet, illuminated marquee frame & twin communications antennas (reaching ~19.4m)
  const parapet = makeInkedMesh(
    new THREE.BoxGeometry(6.66, 0.65, 5.86),
    palette.karakuraTeal,
    palette,
    { name: 'NeonTower_Roof_Parapet' },
  );
  parapet.position.set(-0.2, 16.12, -0.35);
  roof.add(parapet);

  const roofSign = makeInkedMesh(
    new THREE.BoxGeometry(5.2, 1.95, 0.34),
    palette.konbiniSign,
    palette,
    { name: 'NeonTower_Rooftop_Sign' },
  );
  roofSign.position.set(-0.2, 17.55, 1.45);
  roof.add(roofSign);

  for (const sx of [-2.2, 1.8]) {
    const support = makeInkedMesh(
      new THREE.BoxGeometry(0.2, 1.5, 0.2),
      palette.metalIron,
      palette,
    );
    support.position.set(sx, 16.85, 1.45);
    roof.add(support);
  }

  const mechRoom = makeInkedMesh(
    new THREE.BoxGeometry(2.6, 1.35, 2.2),
    palette.karakuraCream,
    palette,
  );
  mechRoom.position.set(-0.2, 16.85, -1.55);
  roof.add(mechRoom);

  for (const [ax, ah] of [
    [-1.05, 2.1],
    [0.65, 1.55],
  ] as const) {
    const mast = makeInkedMesh(
      new THREE.CylinderGeometry(0.04, 0.08, ah, 6),
      palette.metalIron,
      palette,
    );
    mast.position.set(ax, 17.52 + ah * 0.5, -1.55);
    roof.add(mast);

    const tip = makeInkedMesh(
      new THREE.SphereGeometry(0.11, 8, 6),
      palette.lacquerAccent,
      palette,
    );
    tip.position.set(ax, 17.52 + ah + 0.06, -1.55);
    roof.add(tip);
  }

  return piece;
}

export function buildKarakuraDowntownPiece(
  pieceId: KarakuraDowntownPieceId,
  palette: SoulSocietyMaterialPalette,
): BuiltKitPiece {
  switch (pieceId) {
    case 'karakuraOfficeTower':
      return buildKarakuraOfficeTower(palette);
    case 'karakuraDeptStore':
      return buildKarakuraDeptStore(palette);
    case 'karakuraHighriseCondo':
      return buildKarakuraHighriseCondo(palette);
    case 'karakuraNeonTower':
      return buildKarakuraNeonTower(palette);
  }
}
