import * as THREE from 'three';
import { GRID_UNIT, KIT_PIECE_MAP, KarakuraPieceId } from './kitSpecs';
import { SoulSocietyMaterialPalette } from './mangaMaterials';
import { createRoofAssembly, makeInkedMesh } from './geometryHelpers';
import { BuiltKitPiece } from './buildKitPieces';
import { buildKarakuraExtraPiece } from './buildKarakuraExtra';
import { buildKarakuraDowntownPiece } from './buildKarakuraDowntown';
import { addAnimeBroadleafTree } from './foliageHelpers';

function createEmptyKarakuraPiece(pieceId: KarakuraPieceId): BuiltKitPiece {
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
 * 1. KUROSAKI CLINIC (3x2 cells = 12m x 8m)
 * Iconic multi-story modern Japanese family clinic & residence:
 * warm sand-cream stucco, teal-blue metal gable roof, vertical green-cross KUROSAKI CLINIC sign,
 * sliding storefront glass entrance, upstairs balcony, and exterior AC units.
 */
function buildClinicHouse(palette: SoulSocietyMaterialPalette): BuiltKitPiece {
  const piece = createEmptyKarakuraPiece('clinicHouse');
  const { foundation, structure, details, roof } = piece.layers;

  // Concrete sidewalk curb & entry ramp slab
  const slab = makeInkedMesh(new THREE.BoxGeometry(11.4, 0.34, 7.4), palette.stoneDark, palette, {
    name: 'Clinic_Concrete_Base',
  });
  slab.position.y = 0.17;
  foundation.add(slab);

  // Main 3-story cream-stucco residence & clinic block
  const mainBody = makeInkedMesh(
    new THREE.BoxGeometry(10.2, 6.2, 6.2),
    palette.karakuraCream,
    palette,
    { name: 'Clinic_Main_Volume' },
  );
  mainBody.position.set(0, 0.34 + 3.1, -0.15);
  structure.add(mainBody);

  // First-floor teal-green clinic trim band & recessed doorway
  const trimBand = makeInkedMesh(
    new THREE.BoxGeometry(10.32, 0.42, 6.32),
    palette.karakuraTeal,
    palette,
  );
  trimBand.position.set(0, 3.18, -0.15);
  structure.add(trimBand);

  // Dark interior vestibule behind animated glass doors
  const vestibule = makeInkedMesh(
    new THREE.BoxGeometry(3.4, 2.35, 0.25),
    palette.woodDark,
    palette,
    { noEdges: true },
  );
  vestibule.position.set(-1.4, 1.52, 2.94);
  structure.add(vestibule);

  // Animated twin sliding glass clinic doors
  for (const [idx, cx, off] of [
    [0, -2.2, -0.95],
    [1, -0.6, 0.95],
  ] as const) {
    const door = makeInkedMesh(
      new THREE.BoxGeometry(1.56, 2.28, 0.1),
      palette.karakuraGlass,
      palette,
      { name: `Clinic_Sliding_Door_${idx + 1}` },
    );
    door.position.set(cx, 1.52, 3.04);
    details.add(door);
    piece.animatedShoji.push({ mesh: door, closedX: cx, openOffsetX: off });
  }

  // Entry concrete canopy overhang over clinic door
  const canopy = makeInkedMesh(
    new THREE.BoxGeometry(4.4, 0.24, 1.35),
    palette.karakuraTeal,
    palette,
  );
  canopy.position.set(-1.4, 2.86, 3.48);
  details.add(canopy);

  // Large ground-floor waiting room window on right
  const waitWin = makeInkedMesh(
    new THREE.BoxGeometry(3.4, 1.65, 0.12),
    palette.karakuraGlass,
    palette,
  );
  waitWin.position.set(2.45, 1.75, 2.98);
  details.add(waitWin);

  // Vertical projecting illuminated signboard (黒崎医院) mounted on front-right corner!
  const signPost = makeInkedMesh(
    new THREE.BoxGeometry(0.16, 4.0, 0.36),
    palette.metalIron,
    palette,
  );
  signPost.position.set(5.26, 4.15, 2.2);
  details.add(signPost);

  const vertSign = makeInkedMesh(
    new THREE.BoxGeometry(0.28, 3.5, 1.15),
    palette.clinicSign,
    palette,
    { name: 'Kurosaki_Clinic_Sign' },
  );
  vertSign.position.set(5.48, 4.25, 2.2);
  details.add(vertSign);

  // Second-floor residential sliding windows + protruding concrete balcony
  for (const wx of [-2.4, 2.2]) {
    const win = makeInkedMesh(
      new THREE.BoxGeometry(3.2, 1.55, 0.12),
      palette.karakuraGlass,
      palette,
    );
    win.position.set(wx, 4.65, 2.98);
    details.add(win);
  }

  const balconyFloor = makeInkedMesh(
    new THREE.BoxGeometry(6.8, 0.22, 1.25),
    palette.stone,
    palette,
  );
  balconyFloor.position.set(-0.2, 3.55, 3.52);
  details.add(balconyFloor);

  const balconyRail = makeInkedMesh(
    new THREE.BoxGeometry(6.8, 0.92, 0.12),
    palette.karakuraCream,
    palette,
  );
  balconyRail.position.set(-0.2, 4.08, 4.08);
  details.add(balconyRail);

  const railCap = makeInkedMesh(
    new THREE.BoxGeometry(6.9, 0.1, 0.18),
    palette.metalIron,
    palette,
  );
  railCap.position.set(-0.2, 4.56, 4.08);
  details.add(railCap);

  // Exterior AC compressor unit on left side
  const acUnit = makeInkedMesh(
    new THREE.BoxGeometry(0.45, 0.72, 0.95),
    palette.plaster,
    palette,
  );
  acUnit.position.set(-5.34, 1.2, 1.1);
  details.add(acUnit);

  // Sloped modern Japanese standing-seam teal metal roof + rooftop skylight dormer
  const roofShape = new THREE.Shape();
  roofShape.moveTo(-3.65, 0);
  roofShape.lineTo(3.65, 0);
  roofShape.lineTo(0, 2.05);
  roofShape.closePath();
  const roofGeo = new THREE.ExtrudeGeometry(roofShape, { depth: 11.1, bevelEnabled: false });
  roofGeo.rotateY(Math.PI / 2);
  roofGeo.translate(-5.55, 6.52, -0.15);
  const clinicRoof = makeInkedMesh(roofGeo, palette.karakuraTeal, palette, {
    name: 'Clinic_Pitched_Roof',
  });
  roof.add(clinicRoof);

  const ridgeCap = makeInkedMesh(
    new THREE.BoxGeometry(11.2, 0.2, 0.36),
    palette.roofRidge,
    palette,
  );
  ridgeCap.position.set(0, 8.58, -0.15);
  roof.add(ridgeCap);

  return piece;
}

/**
 * 2. URAHARA CANDY SHOP (3x2 cells = 12m x 8m)
 * Traditional wooden dagashiya & spirit warehouse tucked inside modern Karakura Town:
 * warm cedar plank siding, kawara tiled roof, bold wooden signboard (浦原商店),
 * striped fabric storefront awning, animated wooden sliding doors, and wooden display crates.
 */
function buildUraharaShop(palette: SoulSocietyMaterialPalette): BuiltKitPiece {
  const piece = createEmptyKarakuraPiece('uraharaShop');
  const { foundation, structure, details, roof } = piece.layers;

  const base = makeInkedMesh(new THREE.BoxGeometry(11.4, 0.32, 7.2), palette.stoneDark, palette);
  base.position.y = 0.16;
  foundation.add(base);

  // Main rustic wooden warehouse body
  const shopMain = makeInkedMesh(
    new THREE.BoxGeometry(10.6, 4.35, 5.8),
    palette.woodWarm,
    palette,
    { name: 'Urahara_Timber_Body' },
  );
  shopMain.position.set(0, 0.32 + 2.175, -0.2);
  structure.add(shopMain);

  // Dark vertical corner timber framing beams
  for (const cx of [-5.25, -1.8, 1.8, 5.25]) {
    const post = makeInkedMesh(
      new THREE.BoxGeometry(0.24, 4.4, 0.24),
      palette.woodDark,
      palette,
    );
    post.position.set(cx, 2.52, 2.72);
    structure.add(post);
  }

  // Dark recessed shop interior behind animated sliding doors
  const interior = makeInkedMesh(
    new THREE.BoxGeometry(6.4, 2.5, 0.25),
    palette.woodDark,
    palette,
    { noEdges: true },
  );
  interior.position.set(0, 1.58, 2.68);
  structure.add(interior);

  // 4 Animated traditional shoji/glass storefront sliding doors
  for (const [idx, cx, off] of [
    [0, -2.4, -0.2],
    [1, -0.8, -1.25],
    [2, 0.8, 1.25],
    [3, 2.4, 0.2],
  ] as const) {
    const door = makeInkedMesh(
      new THREE.BoxGeometry(1.58, 2.42, 0.08),
      palette.shoji,
      palette,
      { name: `Urahara_Door_${idx + 1}` },
    );
    door.position.set(cx, 1.56, 2.8 + (idx % 2 === 0 ? 0.03 : -0.03));
    details.add(door);
    piece.animatedShoji.push({ mesh: door, closedX: cx, openOffsetX: off });
  }

  // Striped retro canvas storefront awning sloping out over display crates
  const awning = makeInkedMesh(
    new THREE.BoxGeometry(7.2, 0.14, 1.65),
    palette.awningStripe,
    palette,
    { name: 'Urahara_Striped_Awning' },
  );
  awning.position.set(0, 3.05, 3.42);
  awning.rotation.x = 0.28;
  details.add(awning);

  // Bold wooden painted signboard (浦原商店) mounted cleanly above awning
  const signboard = makeInkedMesh(
    new THREE.BoxGeometry(5.2, 1.15, 0.18),
    palette.uraharaSign,
    palette,
    { name: 'Urahara_Shop_Signboard' },
  );
  signboard.position.set(0, 4.02, 2.9);
  details.add(signboard);

  // Wooden candy display bench & stacked shipping crates on sidewalk
  const bench = makeInkedMesh(new THREE.BoxGeometry(2.3, 0.65, 0.82), palette.woodWarm, palette);
  bench.position.set(-3.8, 0.64, 3.22);
  details.add(bench);

  const crate1 = makeInkedMesh(new THREE.BoxGeometry(0.95, 0.78, 0.85), palette.karakuraOrange, palette);
  crate1.position.set(3.9, 0.71, 3.22);
  details.add(crate1);

  const crate2 = makeInkedMesh(new THREE.BoxGeometry(0.75, 0.68, 0.72), palette.woodWarm, palette);
  crate2.position.set(4.55, 0.66, 3.12);
  details.add(crate2);

  // Traditional overhanging Japanese Kawara tiled roof (blending Edo heritage into modern town!)
  const shopRoof = createRoofAssembly(palette, {
    baseW: 11.8,
    baseD: 7.4,
    ridgeW: 7.8,
    ridgeD: 0.42,
    height: 2.3,
    eaveFlare: 0.28,
    withGableInfill: true,
    name: 'Urahara_Kawara_Roof',
  });
  shopRoof.position.set(0, 4.55, -0.2);
  roof.add(shopRoof);

  return piece;
}

/**
 * 3. KARAKURA HIGH SCHOOL (3x2 cells = 12m x 8m, ~11.4m tall)
 * Iconic 3-story Japanese concrete school building with sky-blue classroom window bands,
 * covered front entrance genkan, rooftop safety fence, and clock-tower stairwell penthouse!
 */
function buildHighSchool(palette: SoulSocietyMaterialPalette): BuiltKitPiece {
  const piece = createEmptyKarakuraPiece('highSchool');
  const { foundation, structure, details, roof } = piece.layers;

  const plinth = makeInkedMesh(new THREE.BoxGeometry(11.6, 0.36, 7.4), palette.stoneDark, palette);
  plinth.position.y = 0.18;
  foundation.add(plinth);

  // 3-story crisp beige-ivory concrete school building block
  const schoolBody = makeInkedMesh(
    new THREE.BoxGeometry(11.2, 8.6, 6.2),
    palette.karakuraCream,
    palette,
    { name: 'School_Concrete_Block' },
  );
  schoolBody.position.set(0, 0.36 + 4.3, -0.2);
  structure.add(schoolBody);

  // 3 Horizontal classroom sky-blue glass window bands + concrete floor spandrel ledges
  for (let floor = 0; floor < 3; floor++) {
    const fy = 1.65 + floor * 2.72;
    const winBandF = makeInkedMesh(
      new THREE.BoxGeometry(10.1, 1.52, 0.12),
      palette.schoolWindow,
      palette,
      { name: `School_Windows_F${floor + 1}` },
    );
    winBandF.position.set(0, fy, 2.92);
    details.add(winBandF);

    const winBandB = makeInkedMesh(
      new THREE.BoxGeometry(10.1, 1.52, 0.12),
      palette.schoolWindow,
      palette,
    );
    winBandB.position.set(0, fy, -3.32);
    details.add(winBandB);

    // Concrete horizontal sunshade ledge above each window row
    const ledge = makeInkedMesh(
      new THREE.BoxGeometry(11.42, 0.22, 6.52),
      palette.stone,
      palette,
    );
    ledge.position.set(0, fy + 0.92, -0.2);
    structure.add(ledge);
  }

  // Front concrete Genkan entrance canopy + twin white columns
  const canopy = makeInkedMesh(
    new THREE.BoxGeometry(3.8, 0.32, 1.65),
    palette.stone,
    palette,
  );
  canopy.position.set(0, 2.95, 3.62);
  details.add(canopy);

  for (const sx of [-1.55, 1.55]) {
    const col = makeInkedMesh(new THREE.BoxGeometry(0.28, 2.6, 0.28), palette.plaster, palette);
    col.position.set(sx, 1.62, 4.22);
    details.add(col);
  }

  // Weathered expansion-joint concrete rooftop deck & perimeter curb (matches Ichigo/Keigo rooftop!)
  const roofDeck = makeInkedMesh(
    new THREE.BoxGeometry(11.12, 0.12, 6.12),
    palette.schoolRooftopConcrete,
    palette,
    { subtleEdges: true },
  );
  roofDeck.position.set(0, 9.02, -0.2);
  roof.add(roofDeck);

  // Iconic dusty rust-maroon tubular steel vertical-picket rooftop safety railing!
  const parapetY = 9.08;
  const fenceH = 1.24;
  const fenceSides: Array<[number, number, number, number]> = [
    [0, 2.8, 11.0, 0.08],
    [0, -3.2, 11.0, 0.08],
    [-5.5, -0.2, 0.08, 6.0],
    [5.5, -0.2, 0.08, 6.0],
  ];
  for (const [fx, fz, fw, fd] of fenceSides) {
    const topBar = makeInkedMesh(new THREE.BoxGeometry(fw, 0.08, fd), palette.schoolRailingMaroon, palette);
    topBar.position.set(fx, parapetY + fenceH, fz);
    roof.add(topBar);
    const botBar = makeInkedMesh(new THREE.BoxGeometry(fw, 0.06, fd), palette.schoolRailingMaroon, palette, {
      noEdges: true,
    });
    botBar.position.set(fx, parapetY + 0.2, fz);
    roof.add(botBar);
  }
  const postH = fenceH + 0.16;
  const postY = 8.96 + postH * 0.5;
  for (let i = 0; i <= 16; i++) {
    const px = -5.5 + (11.0 / 16) * i;
    const isMain = i % 4 === 0;
    const sz = isMain ? 0.095 : 0.04;
    for (const pz of [-3.2, 2.8]) {
      const post = makeInkedMesh(
        new THREE.BoxGeometry(sz, postH, sz),
        palette.schoolRailingMaroon,
        palette,
        { noEdges: !isMain, subtleEdges: isMain },
      );
      post.position.set(px, postY, pz);
      roof.add(post);
    }
  }
  for (let i = 1; i < 8; i++) {
    const pz = -3.2 + (6.0 / 8) * i;
    const isMain = i === 4;
    const sz = isMain ? 0.095 : 0.04;
    for (const px of [-5.5, 5.5]) {
      const sidePost = makeInkedMesh(
        new THREE.BoxGeometry(sz, postH, sz),
        palette.schoolRailingMaroon,
        palette,
        { noEdges: !isMain, subtleEdges: isMain },
      );
      sidePost.position.set(px, postY, pz);
      roof.add(sidePost);
    }
  }

  // Rooftop stairwell penthouse, olive steel access door, roof lunch bench & circular school clock!
  const penthouse = makeInkedMesh(
    new THREE.BoxGeometry(3.1, 2.35, 2.6),
    palette.karakuraCream,
    palette,
    { name: 'School_Clock_Penthouse' },
  );
  penthouse.position.set(0, 8.96 + 1.175, -0.8);
  roof.add(penthouse);

  const accessDoor = makeInkedMesh(
    new THREE.BoxGeometry(0.1, 1.72, 0.92),
    palette.schoolOliveTrim,
    palette,
  );
  accessDoor.position.set(1.58, 9.86, -0.8);
  roof.add(accessDoor);

  const roofBench = makeInkedMesh(new THREE.BoxGeometry(1.85, 0.42, 0.48), palette.woodWarm, palette);
  roofBench.position.set(-3.4, 9.29, 0.85);
  roof.add(roofBench);

  const clockRim = makeInkedMesh(
    new THREE.CylinderGeometry(0.66, 0.66, 0.16, 16),
    palette.karakuraBlue,
    palette,
  );
  clockRim.rotation.x = Math.PI / 2;
  clockRim.position.set(0, 10.35, 0.56);
  roof.add(clockRim);

  const clockFace = makeInkedMesh(
    new THREE.CylinderGeometry(0.54, 0.54, 0.2, 16),
    palette.plaster,
    palette,
  );
  clockFace.rotation.x = Math.PI / 2;
  clockFace.position.set(0, 10.35, 0.57);
  roof.add(clockFace);

  return piece;
}

/**
 * 4. MIDRISE APARTMENT TOWER (2x2 cells = 8m x 8m, ~13.4m tall!)
 * 4-story Karakura urban manshon giving authentic Japanese skyline elevation:
 * warm ochre ceramic tile facade, 4 stacked recessed concrete balconies, blue rooftop water tank.
 */
function buildApartmentBlock(palette: SoulSocietyMaterialPalette): BuiltKitPiece {
  const piece = createEmptyKarakuraPiece('apartmentBlock');
  const { foundation, structure, details, roof } = piece.layers;

  const base = makeInkedMesh(new THREE.BoxGeometry(7.5, 0.38, 7.5), palette.stoneDark, palette);
  base.position.y = 0.19;
  foundation.add(base);

  // Main 4-story ceramic-tiled manshon tower
  const tower = makeInkedMesh(
    new THREE.BoxGeometry(6.8, 11.2, 6.0),
    palette.apartmentTile,
    palette,
    { name: 'Apartment_Tile_Tower' },
  );
  tower.position.set(0, 0.38 + 5.6, -0.35);
  structure.add(tower);

  // 4 Stacked balcony bays across front (+Z) + glowing/reflective apartment windows
  for (let fl = 0; fl < 4; fl++) {
    const by = 0.72 + fl * 2.75;
    if (fl > 0) {
      const balFloor = makeInkedMesh(
        new THREE.BoxGeometry(6.4, 0.2, 1.1),
        palette.stone,
        palette,
      );
      balFloor.position.set(0, by, 3.12);
      details.add(balFloor);

      const balWall = makeInkedMesh(
        new THREE.BoxGeometry(6.4, 0.95, 0.14),
        palette.karakuraCream,
        palette,
      );
      balWall.position.set(0, by + 0.55, 3.62);
      details.add(balWall);

      // Center privacy divider between left & right apartment units
      const divider = makeInkedMesh(
        new THREE.BoxGeometry(0.14, 1.85, 1.05),
        palette.stoneDark,
        palette,
      );
      divider.position.set(0, by + 0.95, 3.12);
      details.add(divider);
    }

    for (const wx of [-1.65, 1.65]) {
      const win = makeInkedMesh(
        new THREE.BoxGeometry(2.2, 1.55, 0.12),
        palette.karakuraGlass,
        palette,
      );
      win.position.set(wx, by + 1.2, 2.68);
      details.add(win);
    }
  }

  // Rooftop concrete parapet, elevator penthouse & iconic Japanese sky-blue water tank
  const parapet = makeInkedMesh(
    new THREE.BoxGeometry(7.05, 0.55, 6.25),
    palette.stone,
    palette,
  );
  parapet.position.set(0, 11.82, -0.35);
  roof.add(parapet);

  const mechRoom = makeInkedMesh(
    new THREE.BoxGeometry(2.6, 1.75, 2.6),
    palette.karakuraCream,
    palette,
  );
  mechRoom.position.set(-1.5, 12.6, -1.0);
  roof.add(mechRoom);

  const waterTank = makeInkedMesh(
    new THREE.CylinderGeometry(0.88, 0.88, 1.45, 12),
    palette.karakuraBlue,
    palette,
    { name: 'Rooftop_Water_Tank' },
  );
  waterTank.position.set(1.65, 12.55, -0.8);
  roof.add(waterTank);

  return piece;
}

/**
 * 5. KONBINI CORNER MART (2x2 cells = 8m x 8m)
 * Vibrant 24h Japanese convenience store with emerald/orange/blue striped fascia,
 * bright glowing storefront windows, animated sliding glass door, and outdoor vending machine.
 */
function buildKonbiniStore(palette: SoulSocietyMaterialPalette): BuiltKitPiece {
  const piece = createEmptyKarakuraPiece('konbiniStore');
  const { foundation, structure, details, roof } = piece.layers;

  const apron = makeInkedMesh(new THREE.BoxGeometry(7.6, 0.24, 7.6), palette.stone, palette);
  apron.position.y = 0.12;
  foundation.add(apron);

  const box = makeInkedMesh(
    new THREE.BoxGeometry(7.1, 3.65, 5.8),
    palette.plaster,
    palette,
    { name: 'Konbini_Main_Box' },
  );
  box.position.set(0, 0.24 + 1.825, -0.5);
  structure.add(box);

  // Iconic wrap-around tricolor convenience-store signboard fascia!
  const fasciaF = makeInkedMesh(
    new THREE.BoxGeometry(7.45, 1.18, 0.24),
    palette.konbiniSign,
    palette,
    { name: 'Konbini_Tricolor_Fascia' },
  );
  fasciaF.position.set(0, 3.65, 2.5);
  roof.add(fasciaF);

  for (const sx of [-1, 1]) {
    const fasciaSide = makeInkedMesh(
      new THREE.BoxGeometry(0.22, 1.18, 6.2),
      palette.konbiniSign,
      palette,
    );
    fasciaSide.position.set(sx * 3.64, 3.65, -0.5);
    roof.add(fasciaSide);
  }

  // Bright illuminated plate-glass storefront windows + animated sliding glass entry
  const litInterior = makeInkedMesh(
    new THREE.BoxGeometry(6.2, 2.4, 0.18),
    palette.lanternGlow,
    palette,
    { noEdges: true },
  );
  litInterior.position.set(0, 1.55, 2.34);
  details.add(litInterior);

  for (const [idx, cx, off] of [
    [0, -0.78, -0.85],
    [1, 0.78, 0.85],
  ] as const) {
    const door = makeInkedMesh(
      new THREE.BoxGeometry(1.48, 2.38, 0.1),
      palette.karakuraGlass,
      palette,
    );
    door.position.set(cx, 1.55, 2.48);
    details.add(door);
    piece.animatedShoji.push({ mesh: door, closedX: cx, openOffsetX: off });
  }

  // Tall glowing convenience store corner pole sign
  const pole = makeInkedMesh(new THREE.CylinderGeometry(0.11, 0.13, 5.2, 8), palette.metalIron, palette);
  pole.position.set(-3.42, 2.6, 3.22);
  details.add(pole);

  const poleSign = makeInkedMesh(
    new THREE.BoxGeometry(1.15, 1.35, 0.26),
    palette.konbiniSign,
    palette,
  );
  poleSign.position.set(-3.42, 4.7, 3.22);
  roof.add(poleSign);

  // Sidewalk red beverage vending machine
  const vend = makeInkedMesh(
    new THREE.BoxGeometry(1.05, 1.92, 0.72),
    palette.vendingRed,
    palette,
  );
  vend.position.set(2.95, 1.2, 2.88);
  details.add(vend);

  return piece;
}

/**
 * 6. SHOTENGAI SHOPFRONT (2x2 cells = 8m x 8m)
 * Two-story Japanese shopping street ramen/bakery building with red-and-white striped awning,
 * glowing red paper chochin lanterns, vertical yellow-and-red street signboard, and upper balcony.
 */
function buildArcadeShop(palette: SoulSocietyMaterialPalette): BuiltKitPiece {
  const piece = createEmptyKarakuraPiece('arcadeShop');
  const { foundation, structure, details, roof } = piece.layers;

  const base = makeInkedMesh(new THREE.BoxGeometry(7.6, 0.26, 7.2), palette.stoneDark, palette);
  base.position.y = 0.13;
  foundation.add(base);

  // Ground floor commercial terracotta brick base + upper warm cream apartment floor
  const lower = makeInkedMesh(
    new THREE.BoxGeometry(7.1, 3.1, 6.0),
    palette.karakuraBrick,
    palette,
  );
  lower.position.set(0, 0.26 + 1.55, -0.2);
  structure.add(lower);

  const upper = makeInkedMesh(
    new THREE.BoxGeometry(7.1, 3.1, 5.8),
    palette.karakuraCream,
    palette,
  );
  upper.position.set(0, 3.36 + 1.55, -0.3);
  structure.add(upper);

  // Striped red-and-cream shop awning
  const awning = makeInkedMesh(
    new THREE.BoxGeometry(6.8, 0.16, 1.55),
    palette.awningStripe,
    palette,
  );
  awning.position.set(0, 2.95, 3.45);
  awning.rotation.x = 0.3;
  details.add(awning);

  // Animated shop sliding entrance doors
  const doorBack = makeInkedMesh(new THREE.BoxGeometry(3.2, 2.25, 0.18), palette.lanternGlow, palette, {
    noEdges: true,
  });
  doorBack.position.set(0, 1.42, 2.75);
  structure.add(doorBack);

  for (const [idx, cx, off] of [
    [0, -0.78, -0.82],
    [1, 0.78, 0.82],
  ] as const) {
    const leaf = makeInkedMesh(new THREE.BoxGeometry(1.5, 2.2, 0.09), palette.shoji, palette);
    leaf.position.set(cx, 1.42, 2.86);
    details.add(leaf);
    piece.animatedShoji.push({ mesh: leaf, closedX: cx, openOffsetX: off });
  }

  // Twin hanging red Japanese chochin lanterns suspended by iron cords under awning
  for (const lx of [-2.4, 2.4]) {
    const cord = makeInkedMesh(
      new THREE.CylinderGeometry(0.025, 0.025, 0.42, 6),
      palette.metalIron,
      palette,
      { noEdges: true },
    );
    cord.position.set(lx, 2.74, 3.65);
    details.add(cord);

    const lantern = makeInkedMesh(
      new THREE.CylinderGeometry(0.24, 0.24, 0.62, 10),
      palette.lacquerAccent,
      palette,
    );
    lantern.position.set(lx, 2.25, 3.65);
    details.add(lantern);
  }

  // Tall vibrant yellow/red vertical street sign (空座拉麺) anchored by twin steel brackets
  const sign = makeInkedMesh(
    new THREE.BoxGeometry(0.26, 3.2, 1.05),
    palette.shopSign,
    palette,
    { name: 'Shotengai_Vertical_Sign' },
  );
  sign.position.set(3.85, 4.5, 2.0);
  details.add(sign);

  for (const by of [3.55, 5.45]) {
    const bracket = makeInkedMesh(
      new THREE.BoxGeometry(0.46, 0.12, 0.14),
      palette.metalIron,
      palette,
      { subtleEdges: true },
    );
    bracket.position.set(3.64, by, 2.0);
    details.add(bracket);
  }

  // Second-floor sliding glass window + wrought balcony railing
  const upWin = makeInkedMesh(new THREE.BoxGeometry(4.2, 1.55, 0.12), palette.karakuraGlass, palette);
  upWin.position.set(0, 4.9, 2.62);
  details.add(upWin);

  const rail = makeInkedMesh(new THREE.BoxGeometry(5.6, 0.85, 0.95), palette.metalIron, palette, {
    subtleEdges: true,
  });
  rail.position.set(0, 3.92, 3.02);
  details.add(rail);

  // Flat commercial roof parapet with warm orange crown fascia
  const crown = makeInkedMesh(
    new THREE.BoxGeometry(7.38, 0.62, 6.1),
    palette.karakuraOrange,
    palette,
  );
  crown.position.set(0, 6.72, -0.3);
  roof.add(crown);

  return piece;
}

/**
 * 7. SUBURBAN TOWN HOUSE (2x2 cells = 8m x 8m)
 * Two-story Karakura neighborhood family home with slate-blue gabled roof,
 * bay window, garden hedge wall, and second-floor sunny balcony.
 */
function buildSuburbanHome(palette: SoulSocietyMaterialPalette): BuiltKitPiece {
  const piece = createEmptyKarakuraPiece('suburbanHome');
  const { foundation, structure, details, roof } = piece.layers;

  // Low residential concrete block garden perimeter wall & green hedge
  const lotBase = makeInkedMesh(new THREE.BoxGeometry(7.5, 0.22, 7.5), palette.stone, palette);
  lotBase.position.y = 0.11;
  foundation.add(lotBase);

  const frontWall = makeInkedMesh(new THREE.BoxGeometry(4.4, 1.05, 0.34), palette.stoneDark, palette);
  frontWall.position.set(1.5, 0.68, 3.45);
  foundation.add(frontWall);

  const hedge = makeInkedMesh(new THREE.BoxGeometry(4.2, 0.72, 0.65), palette.karakuraLeaf, palette);
  hedge.position.set(1.5, 1.25, 3.15);
  details.add(hedge);

  // Two-story warm ivory stucco home + warm cedar accent siding
  const houseMain = makeInkedMesh(
    new THREE.BoxGeometry(6.2, 5.1, 5.4),
    palette.karakuraCream,
    palette,
    { name: 'Suburban_House_Body' },
  );
  houseMain.position.set(0, 0.22 + 2.55, -0.45);
  structure.add(houseMain);

  const entryDoor = makeInkedMesh(new THREE.BoxGeometry(1.15, 2.15, 0.14), palette.woodWarm, palette);
  entryDoor.position.set(-1.7, 1.32, 2.28);
  details.add(entryDoor);

  // Bay window & upstairs balcony window
  const bayWin = makeInkedMesh(new THREE.BoxGeometry(2.5, 1.35, 0.45), palette.karakuraGlass, palette);
  bayWin.position.set(1.25, 1.65, 2.42);
  details.add(bayWin);

  const upWin = makeInkedMesh(new THREE.BoxGeometry(3.4, 1.45, 0.12), palette.karakuraGlass, palette);
  upWin.position.set(0.3, 4.1, 2.28);
  details.add(upWin);

  const balcony = makeInkedMesh(new THREE.BoxGeometry(4.2, 0.92, 1.05), palette.karakuraCream, palette);
  balcony.position.set(0.3, 3.35, 2.75);
  details.add(balcony);

  // Slate-blue pitched Japanese suburban tiled roof
  const rShape = new THREE.Shape();
  rShape.moveTo(-3.25, 0);
  rShape.lineTo(3.25, 0);
  rShape.lineTo(0, 1.95);
  rShape.closePath();
  const rGeo = new THREE.ExtrudeGeometry(rShape, { depth: 7.0, bevelEnabled: false });
  rGeo.rotateY(Math.PI / 2);
  rGeo.translate(-3.5, 5.3, -0.45);
  const houseRoof = makeInkedMesh(rGeo, palette.karakuraBlue, palette, { name: 'Suburban_Roof' });
  roof.add(houseRoof);

  return piece;
}

/**
 * 8. TOWN ASPHALT ROAD (1x1 cell = 4m x 4m, spans X flush edge-to-edge)
 */
function buildAsphaltRoad(palette: SoulSocietyMaterialPalette): BuiltKitPiece {
  const piece = createEmptyKarakuraPiece('asphaltRoad');
  const { foundation, details } = piece.layers;

  const roadSlab = makeInkedMesh(
    new THREE.BoxGeometry(GRID_UNIT, 0.12, GRID_UNIT),
    palette.asphaltRoad,
    palette,
    { name: 'Asphalt_Road_Deck', subtleEdges: true },
  );
  roadSlab.position.y = 0.06;
  foundation.add(roadSlab);

  // Raised concrete curbs on both sidewalk edges
  for (const sz of [-1, 1]) {
    const curb = makeInkedMesh(
      new THREE.BoxGeometry(GRID_UNIT, 0.18, 0.54),
      palette.stone,
      palette,
      { subtleEdges: true },
    );
    curb.position.set(0, 0.11, sz * 1.73);
    details.add(curb);
  }

  return piece;
}

/**
 * 9. CROSSWALK & TRAFFIC SIGNAL (1x1 cell = 4m x 4m)
 */
function buildCrosswalkTile(palette: SoulSocietyMaterialPalette): BuiltKitPiece {
  const piece = createEmptyKarakuraPiece('crosswalkTile');
  const { foundation, structure, details, roof } = piece.layers;

  const deck = makeInkedMesh(
    new THREE.BoxGeometry(GRID_UNIT, 0.12, GRID_UNIT),
    palette.crosswalk,
    palette,
    { name: 'Crosswalk_Intersection_Deck', subtleEdges: true },
  );
  deck.position.y = 0.06;
  foundation.add(deck);

  // Cantilevered Japanese urban traffic signal pole at corner
  const pole = makeInkedMesh(
    new THREE.CylinderGeometry(0.09, 0.12, 4.9, 8),
    palette.stoneDark,
    palette,
  );
  pole.position.set(-1.62, 2.5, -1.62);
  structure.add(pole);

  const arm = makeInkedMesh(new THREE.BoxGeometry(2.4, 0.12, 0.12), palette.stoneDark, palette);
  arm.position.set(-0.52, 4.65, -1.62);
  structure.add(arm);

  // Horizontal 3-light traffic signal housing (Red / Amber / Blue-Green Japanese signal!)
  const housing = makeInkedMesh(new THREE.BoxGeometry(1.15, 0.42, 0.28), palette.metalIron, palette);
  housing.position.set(0.18, 4.65, -1.52);
  roof.add(housing);

  const lightMats = [palette.karakuraTeal, palette.karakuraOrange, palette.lacquerAccent];
  lightMats.forEach((m, idx) => {
    const lens = makeInkedMesh(new THREE.CylinderGeometry(0.12, 0.12, 0.12, 10), m, palette, {
      noEdges: true,
    });
    lens.rotation.x = Math.PI / 2;
    lens.position.set(-0.18 + idx * 0.36, 4.65, -1.36);
    roof.add(lens);
  });

  // White Japanese corner pedestrian guardrails
  for (const [bx, bz] of [
    [-1.65, 1.65],
    [1.65, 1.65],
    [1.65, -1.65],
  ]) {
    const bollard = makeInkedMesh(
      new THREE.CylinderGeometry(0.07, 0.07, 0.85, 6),
      palette.plaster,
      palette,
    );
    bollard.position.set(bx, 0.48, bz);
    details.add(bollard);
  }

  return piece;
}

/**
 * 10. RIVERBANK BRIDGE (2x1 cells = 8m x 4m, river runs along X, bridge crosses along Z)
 * Iconic Karakura concrete embankment & blue-steel truss pedestrian/road bridge!
 */
function buildRiverBridge(palette: SoulSocietyMaterialPalette): BuiltKitPiece {
  const piece = createEmptyKarakuraPiece('riverBridge');
  const { foundation, structure, details, roof } = piece.layers;

  // Bright reflective manga river water channel spanning full 8m width
  const water = makeInkedMesh(
    new THREE.BoxGeometry(7.98, 0.09, 2.75),
    palette.karakuraRiver,
    palette,
    { name: 'Karakura_River_Channel', noEdges: true, castShadow: false },
  );
  water.position.set(0, 0.05, 0);
  foundation.add(water);

  // Sloped concrete river embankments on North (-Z) and South (+Z) banks
  for (const sz of [-1, 1]) {
    const bank = makeInkedMesh(
      new THREE.BoxGeometry(7.98, 0.65, 0.72),
      palette.stone,
      palette,
    );
    bank.position.set(0, 0.325, sz * 1.64);
    foundation.add(bank);

    // Concrete handrail wall along river promenade on outer left/right wings
    for (const sx of [-1, 1]) {
      const guard = makeInkedMesh(
        new THREE.BoxGeometry(1.75, 0.55, 0.14),
        palette.plaster,
        palette,
      );
      guard.position.set(sx * 3.1, 0.92, sz * 1.42);
      details.add(guard);
    }
  }

  // Center concrete road bridge deck crossing the river along Z
  const deck = makeInkedMesh(
    new THREE.BoxGeometry(4.15, 0.28, 3.92),
    palette.asphaltRoad,
    palette,
    { name: 'River_Bridge_Deck' },
  );
  deck.position.set(0, 0.74, 0);
  structure.add(deck);

  // Iconic Karakura sky-blue steel box truss side girders!
  for (const sx of [-1, 1]) {
    const xPos = sx * 2.04;
    const topChord = makeInkedMesh(
      new THREE.BoxGeometry(0.18, 0.18, 3.7),
      palette.karakuraBlue,
      palette,
    );
    topChord.position.set(xPos, 2.45, 0);
    roof.add(topChord);

    const botChord = makeInkedMesh(
      new THREE.BoxGeometry(0.2, 0.2, 3.9),
      palette.karakuraBlue,
      palette,
    );
    botChord.position.set(xPos, 0.9, 0);
    structure.add(botChord);

    for (const pz of [-1.7, 0, 1.7]) {
      const post = makeInkedMesh(
        new THREE.BoxGeometry(0.18, 1.68, 0.18),
        palette.karakuraBlue,
        palette,
      );
      post.position.set(xPos, 1.68, pz);
      details.add(post);
    }

    // Diagonal truss struts
    for (const [dz, rotX] of [
      [-0.85, 0.68],
      [0.85, -0.68],
    ]) {
      const diag = makeInkedMesh(
        new THREE.BoxGeometry(0.12, 2.05, 0.14),
        palette.karakuraBlue,
        palette,
      );
      diag.position.set(xPos, 1.68, dz);
      diag.rotation.x = rotX;
      details.add(diag);
    }
  }

  return piece;
}

/**
 * 11. UTILITY POLE & VENDING CLUSTER (1x1 cell = 4m x 4m)
 * Authentic Japanese concrete power pole (Denchu) with steel cross-arms & transformer drum,
 * twin glowing red & blue vending machines, concrete block wall, and red Japanese postbox!
 */
function buildUtilityVending(palette: SoulSocietyMaterialPalette): BuiltKitPiece {
  const piece = createEmptyKarakuraPiece('utilityVending');
  const { foundation, structure, details, roof } = piece.layers;

  const pad = makeInkedMesh(new THREE.BoxGeometry(3.6, 0.14, 3.6), palette.stone, palette);
  pad.position.y = 0.07;
  foundation.add(pad);

  // Concrete block alley backing wall (Burokku-bei)
  const wall = makeInkedMesh(new THREE.BoxGeometry(3.3, 1.9, 0.28), palette.stoneDark, palette);
  wall.position.set(0, 1.08, -1.28);
  structure.add(wall);

  // Twin glowing Japanese vending machines (Red + Blue)
  const vendRed = makeInkedMesh(
    new THREE.BoxGeometry(1.12, 1.98, 0.78),
    palette.vendingRed,
    palette,
    { name: 'Vending_Machine_Red' },
  );
  vendRed.position.set(-0.72, 1.12, -0.68);
  details.add(vendRed);

  const vendBlue = makeInkedMesh(
    new THREE.BoxGeometry(1.12, 1.98, 0.78),
    palette.vendingBlue,
    palette,
    { name: 'Vending_Machine_Blue' },
  );
  vendBlue.position.set(0.58, 1.12, -0.68);
  details.add(vendBlue);

  // Classic red Japanese neighborhood postbox (Yūbin Posuto)
  const postFoot = makeInkedMesh(
    new THREE.CylinderGeometry(0.1, 0.12, 0.75, 8),
    palette.metalIron,
    palette,
  );
  postFoot.position.set(-1.35, 0.5, 0.92);
  details.add(postFoot);

  const postBox = makeInkedMesh(
    new THREE.BoxGeometry(0.52, 0.74, 0.44),
    palette.lacquerAccent,
    palette,
    { name: 'Japanese_Red_Postbox' },
  );
  postBox.position.set(-1.35, 1.16, 0.92);
  details.add(postBox);

  // Tall concrete Denchu utility pole + steel crossbars + cylindrical transformer drum
  const pole = makeInkedMesh(
    new THREE.CylinderGeometry(0.13, 0.21, 7.6, 10),
    palette.stone,
    palette,
    { name: 'Japanese_Utility_Pole' },
  );
  pole.position.set(1.38, 3.9, 0.72);
  structure.add(pole);

  const transformer = makeInkedMesh(
    new THREE.CylinderGeometry(0.32, 0.32, 0.92, 10),
    palette.stoneDark,
    palette,
  );
  transformer.position.set(1.02, 5.75, 0.72);
  roof.add(transformer);

  for (const cy of [6.6, 7.25]) {
    const crossArm = makeInkedMesh(
      new THREE.BoxGeometry(1.95, 0.1, 0.12),
      palette.metalIron,
      palette,
    );
    crossArm.position.set(1.38, cy, 0.72);
    roof.add(crossArm);
  }

  return piece;
}

/**
 * 12. TOWN PARK CORNER (1x1 cell = 4m x 4m)
 * Neighborhood Karakura pocket park with vibrant lush green manga zelkova tree,
 * timber park bench, glowing streetlamp, and hedged planter border.
 */
function buildParkCorner(palette: SoulSocietyMaterialPalette): BuiltKitPiece {
  const piece = createEmptyKarakuraPiece('parkCorner');
  const { foundation, structure, details, roof } = piece.layers;

  const curb = makeInkedMesh(new THREE.BoxGeometry(3.6, 0.22, 3.6), palette.stone, palette);
  curb.position.y = 0.11;
  foundation.add(curb);

  const lawn = makeInkedMesh(new THREE.BoxGeometry(3.2, 0.26, 3.2), palette.karakuraGrass, palette);
  lawn.position.y = 0.14;
  foundation.add(lawn);

  // AAAA Anime Japanese Zelkova park shade tree (flared roots, curved boughs, painterly leaf cards)
  addAnimeBroadleafTree(structure, roof, palette, {
    x: -0.35,
    y: 0.25,
    z: -0.32,
    scale: 0.96,
    seed: 204,
    namePrefix: 'Park_Zelkova',
  });

  // Classic wooden park bench with grounded dark iron legs
  const seat = makeInkedMesh(new THREE.BoxGeometry(1.65, 0.1, 0.56), palette.woodWarm, palette);
  seat.position.set(0.55, 0.65, 1.05);
  details.add(seat);

  const backrest = makeInkedMesh(new THREE.BoxGeometry(1.65, 0.48, 0.08), palette.woodWarm, palette);
  backrest.position.set(0.55, 0.96, 0.78);
  backrest.rotation.x = -0.18;
  details.add(backrest);

  for (const bx of [-0.12, 1.22]) {
    const leg = makeInkedMesh(new THREE.BoxGeometry(0.1, 0.44, 0.46), palette.metalIron, palette);
    leg.position.set(bx, 0.44, 1.05);
    details.add(leg);
  }

  // Tall glowing streetlamp
  const lampPost = makeInkedMesh(
    new THREE.CylinderGeometry(0.06, 0.09, 4.1, 8),
    palette.metalIron,
    palette,
  );
  lampPost.position.set(1.38, 2.15, -1.28);
  structure.add(lampPost);

  const lampGlobe = makeInkedMesh(
    new THREE.SphereGeometry(0.28, 10, 8),
    palette.lanternGlow,
    palette,
    { subtleEdges: true },
  );
  lampGlobe.position.set(1.38, 4.32, -1.28);
  roof.add(lampGlobe);

  return piece;
}

export function buildKarakuraPiece(
  pieceId: KarakuraPieceId,
  palette: SoulSocietyMaterialPalette,
): BuiltKitPiece {
  switch (pieceId) {
    case 'clinicHouse':
      return buildClinicHouse(palette);
    case 'uraharaShop':
      return buildUraharaShop(palette);
    case 'highSchool':
      return buildHighSchool(palette);
    case 'apartmentBlock':
      return buildApartmentBlock(palette);
    case 'konbiniStore':
      return buildKonbiniStore(palette);
    case 'arcadeShop':
      return buildArcadeShop(palette);
    case 'suburbanHome':
      return buildSuburbanHome(palette);
    case 'asphaltRoad':
      return buildAsphaltRoad(palette);
    case 'crosswalkTile':
      return buildCrosswalkTile(palette);
    case 'riverBridge':
      return buildRiverBridge(palette);
    case 'utilityVending':
      return buildUtilityVending(palette);
    case 'parkCorner':
      return buildParkCorner(palette);
    case 'karakuraHospital':
    case 'trainStation':
    case 'hillShrine':
    case 'ramenArcade':
    case 'ichigoSchoolYard':
    case 'visoredWarehouse':
    case 'riverbankHangout':
    case 'childrensPlayground':
    case 'kobanPoliceBox':
    case 'pedestrianOverpass':
    case 'karakuraBakery':
    case 'karakuraParkingLot':
    case 'karakuraBusStop':
    case 'karakuraBookstore':
    case 'karakuraGasStation':
    case 'karakuraSubwayExit':
    case 'orihimeApartment':
    case 'karakuraBattingCenter':
    case 'karakuraDonutCafe':
    case 'karakuraTaxiStand':
    case 'karakuraWarehouse':
    case 'karakuraClockTower':
    case 'karakuraBathhouse':
    case 'karakuraSkatePark':
    case 'roadCorner':
    case 'roadTjunction':
    case 'riverChannel':
    case 'railCrossing':
      return buildKarakuraExtraPiece(pieceId, palette);
    case 'karakuraOfficeTower':
    case 'karakuraDeptStore':
    case 'karakuraHighriseCondo':
    case 'karakuraNeonTower':
      return buildKarakuraDowntownPiece(pieceId, palette);
  }
}
