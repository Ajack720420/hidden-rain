import * as THREE from 'three';
import { KarakuraInteriorPieceId, KIT_PIECE_MAP } from './kitSpecs';
import { SoulSocietyMaterialPalette } from './mangaMaterials';
import { BuiltKitPiece } from './buildKitPieces';
import { makeInkedMesh } from './geometryHelpers';
import {
  buildKarakuraSchoolInteriorPiece,
  isKarakuraSchoolInteriorPiece,
} from './buildKarakuraSchoolInterior';

const WALL_H = 3.2;
const FLOOR_H = 0.18;
const WALL_D = 0.28; // flush ±0.14m modern Japanese residential interior wall thickness

function createEmptyKtInteriorPiece(pieceId: KarakuraInteriorPieceId): BuiltKitPiece {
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
 * Adds a grounded modern Japanese residential floor slab (y = 0..FLOOR_H=0.18m)
 * with dark structural subfloor and wood/tatami/tile finished surface.
 */
function addKtFloorSlab(
  parent: THREE.Group,
  palette: SoulSocietyMaterialPalette,
  w: number,
  d: number,
  topMat: THREE.MeshStandardMaterial,
  name: string,
  subMat: THREE.MeshStandardMaterial = palette.woodDark,
): void {
  const sub = makeInkedMesh(new THREE.BoxGeometry(w, 0.12, d), subMat, palette, {
    name: `${name}_Subfloor`,
    subtleEdges: true,
  });
  sub.position.y = 0.06;
  parent.add(sub);

  const top = makeInkedMesh(
    new THREE.BoxGeometry(Math.max(0.4, w - 0.06), 0.06, Math.max(0.4, d - 0.06)),
    topMat,
    palette,
    { name, subtleEdges: true },
  );
  top.position.y = 0.15;
  parent.add(top);
}

/**
 * Adds a modern Japanese residential drywall & timber-trim wall run along local X
 * (width `len`, height `WALL_H = 3.2m`, depth `WALL_D = 0.28m`).
 * Enforces zero coplanar Z-fighting:
 * - Vertical corner/bay timber trim studs have full depth WALL_D = 0.28, height 0..3.04
 * - Horizontal baseboard & mid rail have recessed depth 0.25
 * - Drywall core has recessed depth 0.22
 * - Crown molding rests cleanly ON TOP of vertical studs at y = 3.04..3.20
 */
function addKtDrywallRun(
  structure: THREE.Group,
  details: THREE.Group,
  roof: THREE.Group,
  palette: SoulSocietyMaterialPalette,
  len: number,
  cx: number,
  cz: number,
  rotY = 0,
  options: {
    withEndPosts?: boolean;
    skipNegEndPost?: boolean;
    skipPosEndPost?: boolean;
    wallMat?: THREE.MeshStandardMaterial;
    lowerMat?: THREE.MeshStandardMaterial;
    trimMat?: THREE.MeshStandardMaterial;
    withWainscot?: boolean;
    baseY?: number;
  } = {},
): void {
  const sGrp = new THREE.Group();
  sGrp.position.set(cx, 0, cz);
  sGrp.rotation.y = rotY;
  structure.add(sGrp);

  const dGrp = new THREE.Group();
  dGrp.position.set(cx, 0, cz);
  dGrp.rotation.y = rotY;
  details.add(dGrp);

  const rGrp = new THREE.Group();
  rGrp.position.set(cx, 0, cz);
  rGrp.rotation.y = rotY;
  roof.add(rGrp);

  const wallMat = options.wallMat ?? palette.karakuraCream;
  const trimMat = options.trimMat ?? palette.woodWarm;
  const railD = WALL_D - 0.03; // 0.25m
  const baseY = options.baseY ?? 0;

  // Inset horizontal infill panels 1.2cm inside outer end posts so end-cap planes NEVER coplanarly Z-fight!
  const postW = 0.18;
  const bayCount = Math.max(1, Math.round(len / 2.0));
  const withEnds = options.withEndPosts ?? true;
  const hasNegPost = withEnds && !options.skipNegEndPost;
  const hasPosPost = withEnds && !options.skipPosEndPost;
  const insetNeg = hasNegPost ? 0.012 : 0;
  const insetPos = hasPosPost ? 0.012 : 0;
  const infillLen = Math.max(0.08, len - insetNeg - insetPos);
  const infillX = (insetNeg - insetPos) / 2;

  // Grounded residential timber baseboard (y = baseY..0.24)
  const baseH = Math.max(0.04, 0.24 - baseY);
  const baseboard = makeInkedMesh(new THREE.BoxGeometry(infillLen, baseH, railD), trimMat, palette);
  baseboard.position.set(infillX, baseY + baseH / 2, 0);
  sGrp.add(baseboard);

  if (options.withWainscot) {
    // Warm cedar/wood lower wainscot (y = 0.24..1.06) + chair rail (1.06..1.14)
    const wainscot = makeInkedMesh(
      new THREE.BoxGeometry(infillLen, 0.82, 0.23),
      options.lowerMat ?? palette.hinokiFloor,
      palette,
    );
    wainscot.position.set(infillX, 0.65, 0);
    sGrp.add(wainscot);

    const chairRail = makeInkedMesh(new THREE.BoxGeometry(infillLen, 0.08, railD), trimMat, palette);
    chairRail.position.set(infillX, 1.1, 0);
    sGrp.add(chairRail);

    const upperWall = makeInkedMesh(new THREE.BoxGeometry(infillLen, 1.894, 0.22), wallMat, palette);
    upperWall.position.set(infillX, 1.14 + 0.947, 0);
    sGrp.add(upperWall);
  } else {
    // Clean modern cream drywall body (y = 0.24..3.034, tucked 6mm below crown underside)
    const body = makeInkedMesh(new THREE.BoxGeometry(infillLen, 2.794, 0.22), wallMat, palette);
    body.position.set(infillX, 0.24 + 1.397, 0);
    sGrp.add(body);
  }

  // Flush top crown molding beam resting cleanly ON TOP of posts (y = 3.04..3.20)
  const crown = makeInkedMesh(new THREE.BoxGeometry(len, 0.16, WALL_D), trimMat, palette, {
    name: 'KT_Wall_Crown',
  });
  crown.position.y = WALL_H - 0.08;
  rGrp.add(crown);

  // Vertical architectural trim pilasters (y = baseY..3.04, full depth WALL_D = 0.28)
  const studH = WALL_H - 0.16 - baseY;
  for (let i = 0; i <= bayCount; i++) {
    if (!withEnds && (i === 0 || i === bayCount)) continue;
    if (options.skipNegEndPost && i === 0) continue;
    if (options.skipPosEndPost && i === bayCount) continue;

    const px =
      i === 0
        ? -len / 2 + postW / 2
        : i === bayCount
          ? len / 2 - postW / 2
          : -len / 2 + (len / bayCount) * i;

    const stud = makeInkedMesh(new THREE.BoxGeometry(postW, studH, WALL_D), trimMat, palette);
    stud.position.set(px, baseY + studH / 2, 0);
    sGrp.add(stud);
  }
}

/**
 * Adds a 3-wall open-front dollhouse cutaway shell for Karakura Town interior rooms (12x8m or 8x8m).
 * Back wall (-Z), butt-jointed West (-X) and East (+X) side walls (zero corner overlap!),
 * sleek front floor threshold strip, and perimeter ceiling trim/fluorescent strips (center 100% open!).
 */
function addKtCutawayRoomShell(
  piece: BuiltKitPiece,
  palette: SoulSocietyMaterialPalette,
  roomW: number,
  roomD: number,
  options: {
    floorMat?: THREE.MeshStandardMaterial;
    wallMat?: THREE.MeshStandardMaterial;
    trimMat?: THREE.MeshStandardMaterial;
    withWainscot?: boolean;
    lowerMat?: THREE.MeshStandardMaterial;
  } = {},
): void {
  const { foundation, structure, details, roof } = piece.layers;
  addKtFloorSlab(
    foundation,
    palette,
    roomW,
    roomD,
    options.floorMat ?? palette.hinokiFloor,
    `${piece.pieceId}_Floor`,
  );

  const halfW = roomW / 2;
  const halfD = roomD / 2;
  const backZ = -halfD + WALL_D / 2;
  const sideLen = roomD - WALL_D;
  const sideCz = WALL_D / 2;

  const wallOpts = {
    wallMat: options.wallMat ?? palette.karakuraCream,
    trimMat: options.trimMat ?? palette.woodWarm,
    withWainscot: options.withWainscot ?? false,
    lowerMat: options.lowerMat,
  };

  // Back wall (full roomW, seated cleanly atop y = 0.12 subfloor!)
  addKtDrywallRun(structure, details, roof, palette, roomW, 0, backZ, 0, {
    ...wallOpts,
    withEndPosts: true,
    baseY: 0.12,
  });

  // West side wall (x = -halfW + WALL_D/2), butt-jointed cleanly to back wall inner face
  addKtDrywallRun(structure, details, roof, palette, sideLen, -halfW + WALL_D / 2, sideCz, Math.PI / 2, {
    ...wallOpts,
    withEndPosts: true,
    skipPosEndPost: true,
    baseY: 0.12,
  });

  // East side wall (x = +halfW - WALL_D/2): architectural cutaway knee/dado wall (h = 0.88m)
  // seated cleanly atop y = 0.12 subfloor and butt-jointed cleanly to eastFrontPost (ZERO Z-fighting!)
  const cutH = 0.88;
  const eastX = halfW - WALL_D / 2;
  const eastCoreLen = sideLen - 0.18;
  const eastCoreCz = sideCz - 0.09;
  const eastCoreH = cutH - 0.1 - 0.12;
  const eastCore = makeInkedMesh(
    new THREE.BoxGeometry(WALL_D - 0.04, eastCoreH, eastCoreLen),
    options.lowerMat ?? options.wallMat ?? palette.karakuraCream,
    palette,
  );
  eastCore.position.set(eastX, 0.12 + eastCoreH / 2, eastCoreCz);
  structure.add(eastCore);

  const eastCap = makeInkedMesh(
    new THREE.BoxGeometry(WALL_D, 0.1, eastCoreLen),
    options.trimMat ?? palette.woodWarm,
    palette,
  );
  eastCap.position.set(eastX, cutH - 0.05, eastCoreCz);
  structure.add(eastCap);

  const eastPostH = cutH - 0.12;
  const eastFrontPost = makeInkedMesh(
    new THREE.BoxGeometry(WALL_D, eastPostH, 0.18),
    options.trimMat ?? palette.woodWarm,
    palette,
  );
  eastFrontPost.position.set(eastX, 0.12 + eastPostH / 2, halfD - 0.09);
  structure.add(eastFrontPost);

  // Crisp flush wooden cutaway front threshold sill along +Z
  const sill = makeInkedMesh(
    new THREE.BoxGeometry(roomW - 2 * WALL_D, 0.02, 0.18),
    options.trimMat ?? palette.woodDark,
    palette,
    { subtleEdges: true },
  );
  sill.position.set(0, FLOOR_H + 0.01, halfD - 0.11);
  details.add(sill);
}

/**
 * Adds a wall-mounted modern Japanese sliding aluminum window recess with frosted/sky glass
 * and vertical muntin frame on the inner face of a wall.
 */
function addKtWallWindow(
  structure: THREE.Group,
  details: THREE.Group,
  palette: SoulSocietyMaterialPalette,
  x: number,
  y: number,
  z: number,
  w: number,
  h: number,
  rotY = 0,
  withCurtains = true,
  curtainMat?: THREE.MeshStandardMaterial,
): void {
  const g = new THREE.Group();
  g.position.set(x, y, z);
  g.rotation.y = rotY;
  structure.add(g);

  const dG = new THREE.Group();
  dG.position.set(x, y, z);
  dG.rotation.y = rotY;
  details.add(dG);

  const frame = makeInkedMesh(new THREE.BoxGeometry(w + 0.16, h + 0.16, 0.1), palette.metalIron, palette);
  g.add(frame);

  const glass = makeInkedMesh(new THREE.BoxGeometry(w, h, 0.04), palette.schoolWindow, palette, {
    subtleEdges: true,
  });
  glass.position.z = 0.04;
  dG.add(glass);

  // Center sliding sash mullion
  const mullion = makeInkedMesh(new THREE.BoxGeometry(0.06, h, 0.07), palette.metalIron, palette, {
    subtleEdges: true,
  });
  mullion.position.z = 0.05;
  dG.add(mullion);

  // Wooden interior window sill ledge
  const sill = makeInkedMesh(new THREE.BoxGeometry(w + 0.24, 0.07, 0.18), palette.woodWarm, palette);
  sill.position.set(0, -h / 2 - 0.07, 0.06);
  g.add(sill);

  if (withCurtains) {
    const rod = makeInkedMesh(new THREE.BoxGeometry(w + 0.56, 0.05, 0.08), palette.woodDark, palette);
    rod.position.set(0, h / 2 + 0.14, 0.09);
    dG.add(rod);

    const cMat = curtainMat ?? palette.plaster;
    for (const side of [-1, 1]) {
      const drape = makeInkedMesh(new THREE.BoxGeometry(0.28, h + 0.3, 0.07), cMat, palette, {
        subtleEdges: true,
      });
      drape.position.set(side * (w / 2 + 0.12), -0.02, 0.09);
      dG.add(drape);
    }
  }
}

/**
 * Adds a composite modern Japanese bed (frame, headboard, mattress, colored duvet, pillow).
 */
function addKtBed(
  structure: THREE.Group,
  details: THREE.Group,
  palette: SoulSocietyMaterialPalette,
  x: number,
  z: number,
  rotY = 0,
  duvetMat: THREE.MeshStandardMaterial = palette.karakuraBlue,
  frameMat: THREE.MeshStandardMaterial = palette.woodWarm,
): void {
  const g = new THREE.Group();
  g.position.set(x, FLOOR_H, z);
  g.rotation.y = rotY;
  structure.add(g);

  const dG = new THREE.Group();
  dG.position.set(x, FLOOR_H, z);
  dG.rotation.y = rotY;
  details.add(dG);

  // 4 stout wooden corner legs + corner bedposts
  for (const lx of [-0.55, 0.55]) {
    for (const lz of [-0.95, 0.95]) {
      const leg = makeInkedMesh(new THREE.BoxGeometry(0.08, 0.34, 0.08), frameMat, palette, {
        subtleEdges: true,
      });
      leg.position.set(lx, 0.17, lz);
      g.add(leg);
    }
  }

  // Footboard rail + slatted headboard with cap molding
  const base = makeInkedMesh(new THREE.BoxGeometry(1.22, 0.14, 2.04), frameMat, palette);
  base.position.y = 0.34;
  g.add(base);

  const footRail = makeInkedMesh(new THREE.BoxGeometry(1.24, 0.24, 0.08), frameMat, palette);
  footRail.position.set(0, 0.42, 1.0);
  g.add(footRail);

  const headboard = makeInkedMesh(new THREE.BoxGeometry(1.24, 0.92, 0.09), frameMat, palette);
  headboard.position.set(0, 0.62, -1.01);
  g.add(headboard);

  const headCap = makeInkedMesh(new THREE.BoxGeometry(1.3, 0.07, 0.14), palette.woodDark, palette);
  headCap.position.set(0, 1.1, -1.01);
  g.add(headCap);

  const mattress = makeInkedMesh(new THREE.BoxGeometry(1.14, 0.2, 1.92), palette.plaster, palette);
  mattress.position.y = 0.5;
  dG.add(mattress);

  // Layered duvet blanket + crisp folded-over white top sheet collar
  const duvet = makeInkedMesh(new THREE.BoxGeometry(1.18, 0.1, 1.28), duvetMat, palette, {
    subtleEdges: true,
  });
  duvet.position.set(0, 0.62, 0.28);
  dG.add(duvet);

  const sheetFold = makeInkedMesh(new THREE.BoxGeometry(1.17, 0.06, 0.22), palette.plaster, palette, {
    subtleEdges: true,
  });
  sheetFold.position.set(0, 0.65, -0.34);
  dG.add(sheetFold);

  // Plush rounded bolster pillow
  const pillow = makeInkedMesh(new THREE.BoxGeometry(0.7, 0.13, 0.38), palette.plaster, palette, {
    subtleEdges: true,
  });
  pillow.position.set(0, 0.66, -0.72);
  dG.add(pillow);

  const pillowCase = makeInkedMesh(new THREE.BoxGeometry(0.54, 0.145, 0.32), duvetMat, palette, {
    noEdges: true,
  });
  pillowCase.position.set(0, 0.665, -0.72);
  dG.add(pillowCase);
}

/**
 * Adds a Japanese student study desk + swivel chair + open textbook + articulated desk lamp + drawers.
 */
function addKtStudyDesk(
  structure: THREE.Group,
  details: THREE.Group,
  palette: SoulSocietyMaterialPalette,
  x: number,
  z: number,
  rotY = 0,
  woodMat: THREE.MeshStandardMaterial = palette.woodWarm,
): void {
  const g = new THREE.Group();
  g.position.set(x, FLOOR_H, z);
  g.rotation.y = rotY;
  structure.add(g);

  const dG = new THREE.Group();
  dG.position.set(x, FLOOR_H, z);
  dG.rotation.y = rotY;
  details.add(dG);

  // Side leg panel + 3-drawer right cabinet with brass drawer pulls + modesty back panel
  const leftLeg = makeInkedMesh(new THREE.BoxGeometry(0.08, 0.72, 0.66), woodMat, palette);
  leftLeg.position.set(-0.62, 0.36, 0);
  g.add(leftLeg);

  const modesty = makeInkedMesh(new THREE.BoxGeometry(0.84, 0.42, 0.05), woodMat, palette, {
    subtleEdges: true,
  });
  modesty.position.set(-0.18, 0.5, -0.28);
  g.add(modesty);

  const drawerCab = makeInkedMesh(new THREE.BoxGeometry(0.42, 0.72, 0.66), woodMat, palette);
  drawerCab.position.set(0.45, 0.36, 0);
  g.add(drawerCab);

  for (let d = 0; d < 3; d++) {
    const dy = 0.16 + d * 0.21;
    const pull = makeInkedMesh(new THREE.BoxGeometry(0.14, 0.03, 0.04), palette.metalGold, palette, {
      noEdges: true,
    });
    pull.position.set(0.45, dy, 0.34);
    dG.add(pull);
  }

  const deskTop = makeInkedMesh(new THREE.BoxGeometry(1.38, 0.08, 0.74), woodMat, palette);
  deskTop.position.y = 0.76;
  g.add(deskTop);

  // Hollow-frame upper book hutch shelf with upright reference notebooks
  const hutchBack = makeInkedMesh(new THREE.BoxGeometry(1.34, 0.56, 0.05), woodMat, palette);
  hutchBack.position.set(0, 1.08, -0.34);
  g.add(hutchBack);

  for (const hx of [-0.64, 0.64]) {
    const hSide = makeInkedMesh(new THREE.BoxGeometry(0.06, 0.56, 0.24), woodMat, palette);
    hSide.position.set(hx, 1.08, -0.24);
    g.add(hSide);
  }

  const hutchTop = makeInkedMesh(new THREE.BoxGeometry(1.36, 0.06, 0.26), woodMat, palette);
  hutchTop.position.set(0, 1.35, -0.24);
  g.add(hutchTop);

  const hutchMid = makeInkedMesh(new THREE.BoxGeometry(1.24, 0.04, 0.22), woodMat, palette);
  hutchMid.position.set(0, 1.06, -0.24);
  g.add(hutchMid);

  const hutchBooks = [palette.karakuraOrange, palette.karakuraBlue, palette.karakuraTeal, palette.lacquerAccent];
  for (let i = 0; i < 4; i++) {
    const hb = makeInkedMesh(new THREE.BoxGeometry(0.08, 0.22, 0.16), hutchBooks[i], palette, {
      subtleEdges: true,
    });
    hb.position.set(0.18 + i * 0.1, 1.19, -0.24);
    dG.add(hb);
  }

  // Open notebook, pen cup & articulated student study lamp on desktop
  const book = makeInkedMesh(new THREE.BoxGeometry(0.38, 0.04, 0.26), palette.plaster, palette, {
    subtleEdges: true,
  });
  book.position.set(-0.08, 0.82, 0.1);
  dG.add(book);

  const bookCover = makeInkedMesh(new THREE.BoxGeometry(0.4, 0.025, 0.28), palette.karakuraBlue, palette, {
    noEdges: true,
  });
  bookCover.position.set(-0.08, 0.81, 0.1);
  dG.add(bookCover);

  const penCup = makeInkedMesh(new THREE.CylinderGeometry(0.045, 0.04, 0.12, 8), palette.karakuraTeal, palette);
  penCup.position.set(0.42, 0.86, 0.02);
  dG.add(penCup);

  const lampBase = makeInkedMesh(new THREE.CylinderGeometry(0.08, 0.11, 0.05, 8), palette.metalIron, palette);
  lampBase.position.set(-0.48, 0.825, -0.02);
  dG.add(lampBase);

  const lampStem = makeInkedMesh(new THREE.CylinderGeometry(0.02, 0.02, 0.34, 6), palette.metalIron, palette);
  lampStem.position.set(-0.48, 1.0, -0.02);
  lampStem.rotation.z = -0.15;
  dG.add(lampStem);

  const lampShade = makeInkedMesh(new THREE.ConeGeometry(0.13, 0.15, 10), palette.lanternGlow, palette, {
    subtleEdges: true,
  });
  lampShade.position.set(-0.44, 1.18, 0.02);
  lampShade.rotation.z = -0.22;
  dG.add(lampShade);

  // Desk chair tucked in front
  addKtChair(dG, palette, -0.1, 0.62, Math.PI, palette.karakuraBlue);
}

/**
 * Adds a wooden Japanese dining/study chair grounded at local y = 0 with twin backrest slats & stretchers.
 */
function addKtChair(
  parent: THREE.Group,
  palette: SoulSocietyMaterialPalette,
  x: number,
  z: number,
  rotY = 0,
  cushionMat: THREE.MeshStandardMaterial = palette.woodWarm,
): void {
  const g = new THREE.Group();
  g.position.set(x, 0, z);
  g.rotation.y = rotY;
  parent.add(g);

  for (const lx of [-0.18, 0.18]) {
    for (const lz of [-0.18, 0.18]) {
      const leg = makeInkedMesh(new THREE.BoxGeometry(0.05, 0.44, 0.05), palette.woodDark, palette, {
        subtleEdges: true,
      });
      leg.position.set(lx, 0.22, lz);
      g.add(leg);
    }
    const sideRail = makeInkedMesh(new THREE.BoxGeometry(0.035, 0.035, 0.34), palette.woodDark, palette, {
      noEdges: true,
    });
    sideRail.position.set(lx, 0.15, 0);
    g.add(sideRail);
  }

  const seatFrame = makeInkedMesh(new THREE.BoxGeometry(0.46, 0.05, 0.46), palette.woodDark, palette);
  seatFrame.position.y = 0.445;
  g.add(seatFrame);

  const seat = makeInkedMesh(new THREE.BoxGeometry(0.4, 0.04, 0.4), cushionMat, palette, {
    subtleEdges: true,
  });
  seat.position.y = 0.485;
  g.add(seat);

  // Twin vertical backrest stiles + sculpted horizontal top rail + lower rail
  for (const bx of [-0.18, 0.18]) {
    const stile = makeInkedMesh(new THREE.BoxGeometry(0.055, 0.52, 0.055), palette.woodDark, palette);
    stile.position.set(bx, 0.72, -0.2);
    g.add(stile);
  }
  const topRail = makeInkedMesh(new THREE.BoxGeometry(0.44, 0.14, 0.05), palette.woodDark, palette);
  topRail.position.set(0, 0.88, -0.2);
  g.add(topRail);

  const midRail = makeInkedMesh(new THREE.BoxGeometry(0.34, 0.09, 0.04), cushionMat, palette, {
    subtleEdges: true,
  });
  midRail.position.set(0, 0.68, -0.2);
  g.add(midRail);
}

/**
 * Adds a true hollow-frame Japanese bookcase packed with varied-height manga volumes & decorative accents.
 */
function addKtBookshelf(
  structure: THREE.Group,
  details: THREE.Group,
  palette: SoulSocietyMaterialPalette,
  x: number,
  z: number,
  rotY = 0,
  w = 1.24,
  h = 1.96,
): void {
  const g = new THREE.Group();
  g.position.set(x, FLOOR_H, z);
  g.rotation.y = rotY;
  structure.add(g);

  const dG = new THREE.Group();
  dG.position.set(x, FLOOR_H, z);
  dG.rotation.y = rotY;
  details.add(dG);

  const d = 0.36;
  const t = 0.06;

  // Hollow 4-sided outer carcass (back board, left/right stiles, top crown, bottom plinth)
  const back = makeInkedMesh(new THREE.BoxGeometry(w, h, 0.05), palette.woodDark, palette);
  back.position.set(0, h / 2, -d / 2 + 0.025);
  g.add(back);

  for (const sx of [-1, 1]) {
    const side = makeInkedMesh(new THREE.BoxGeometry(t, h, d), palette.woodWarm, palette);
    side.position.set(sx * (w / 2 - t / 2), h / 2, 0);
    g.add(side);
  }

  const topCap = makeInkedMesh(new THREE.BoxGeometry(w + 0.06, 0.07, d + 0.04), palette.woodDark, palette);
  topCap.position.set(0, h - 0.035, 0.01);
  g.add(topCap);

  const plinth = makeInkedMesh(new THREE.BoxGeometry(w, 0.12, d), palette.woodDark, palette);
  plinth.position.set(0, 0.06, 0);
  g.add(plinth);

  const bookMats = [
    palette.karakuraOrange,
    palette.karakuraBlue,
    palette.karakuraTeal,
    palette.lacquerAccent,
    palette.karakuraCream,
    palette.woodWarm,
  ];
  const shelfCount = 4;
  const innerW = w - 2 * t;
  for (let s = 0; s < shelfCount; s++) {
    const sy = 0.24 + s * ((h - 0.36) / shelfCount);
    const shelf = makeInkedMesh(new THREE.BoxGeometry(innerW, 0.04, d - 0.05), palette.woodWarm, palette, {
      subtleEdges: true,
    });
    shelf.position.set(0, sy, 0.01);
    dG.add(shelf);

    // Varied-width/height manga & reference books recessed neatly inside each cavity
    const booksPerRow = 6;
    const slotW = (innerW - 0.08) / booksPerRow;
    for (let b = 0; b < booksPerRow; b++) {
      const bx = -(innerW - 0.08) / 2 + (b + 0.5) * slotW;
      const bh = 0.21 + ((s * 3 + b * 2) % 3) * 0.04;
      const bookBlock = makeInkedMesh(
        new THREE.BoxGeometry(slotW - 0.018, bh, 0.22),
        bookMats[(s * 2 + b) % bookMats.length],
        palette,
        { subtleEdges: true },
      );
      bookBlock.position.set(bx, sy + 0.02 + bh / 2, 0.02);
      dG.add(bookBlock);
    }
  }
}

/**
 * Adds a detailed retro-2000s Japanese CRT television + open-shelf VHS cabinet & V-shaped rabbit-ear antennas.
 */
function addKtCrtTvUnit(
  structure: THREE.Group,
  details: THREE.Group,
  palette: SoulSocietyMaterialPalette,
  x: number,
  z: number,
  rotY = 0,
): void {
  const g = new THREE.Group();
  g.position.set(x, FLOOR_H, z);
  g.rotation.y = rotY;
  structure.add(g);

  const dG = new THREE.Group();
  dG.position.set(x, FLOOR_H, z);
  dG.rotation.y = rotY;
  details.add(dG);

  // Wooden TV cabinet with open middle media shelf holding a retro VHS/game deck
  const standBot = makeInkedMesh(new THREE.BoxGeometry(1.14, 0.08, 0.48), palette.woodDark, palette);
  standBot.position.y = 0.04;
  const standTop = makeInkedMesh(new THREE.BoxGeometry(1.16, 0.07, 0.5), palette.woodDark, palette);
  standTop.position.y = 0.455;
  const standBack = makeInkedMesh(new THREE.BoxGeometry(1.12, 0.44, 0.05), palette.woodDark, palette);
  standBack.position.set(0, 0.24, -0.21);
  g.add(standBot, standTop, standBack);

  for (const sx of [-0.53, 0, 0.53]) {
    const leg = makeInkedMesh(new THREE.BoxGeometry(0.06, 0.4, 0.46), palette.woodWarm, palette);
    leg.position.set(sx, 0.24, 0);
    g.add(leg);
  }

  // Retro VHS deck + glowing green power LED inside left shelf bay
  const vhsDeck = makeInkedMesh(new THREE.BoxGeometry(0.42, 0.11, 0.34), palette.huecoObsidian, palette);
  vhsDeck.position.set(-0.26, 0.135, 0.02);
  dG.add(vhsDeck);

  const vhsLed = makeInkedMesh(new THREE.BoxGeometry(0.08, 0.025, 0.02), palette.huecoReishiCyan, palette, {
    noEdges: true,
  });
  vhsLed.position.set(-0.14, 0.14, 0.195);
  dG.add(vhsLed);

  // Sculpted CRT TV body (wider front bezel + tapered rear cathode tube housing)
  const tvFront = makeInkedMesh(new THREE.BoxGeometry(0.82, 0.6, 0.24), palette.metalIron, palette);
  tvFront.position.set(0, 0.79, 0.08);
  g.add(tvFront);

  const tvBack = makeInkedMesh(new THREE.BoxGeometry(0.58, 0.44, 0.24), palette.huecoObsidian, palette);
  tvBack.position.set(0, 0.77, -0.14);
  g.add(tvBack);

  // Recessed glowing CRT screen + silver control strip + side speaker louvers
  const screen = makeInkedMesh(new THREE.BoxGeometry(0.58, 0.44, 0.03), palette.schoolWindow, palette, {
    subtleEdges: true,
  });
  screen.position.set(-0.04, 0.81, 0.205);
  dG.add(screen);

  const speaker = makeInkedMesh(new THREE.BoxGeometry(0.1, 0.38, 0.025), palette.huecoObsidian, palette, {
    noEdges: true,
  });
  speaker.position.set(0.32, 0.82, 0.205);
  dG.add(speaker);

  const powerBtn = makeInkedMesh(new THREE.BoxGeometry(0.05, 0.04, 0.03), palette.karakuraOrange, palette, {
    noEdges: true,
  });
  powerBtn.position.set(0.32, 0.56, 0.205);
  dG.add(powerBtn);

  // Iconic twin V-shaped metallic rabbit-ear TV antennas mounted cleanly on CRT top!
  const antBase = makeInkedMesh(new THREE.CylinderGeometry(0.06, 0.08, 0.05, 8), palette.huecoObsidian, palette);
  antBase.position.set(0, 1.11, 0.04);
  dG.add(antBase);

  for (const side of [-1, 1]) {
    const rod = makeInkedMesh(new THREE.CylinderGeometry(0.01, 0.012, 0.42, 6), palette.metalIron, palette, {
      noEdges: true,
    });
    rod.position.set(side * 0.14, 1.28, 0.04);
    rod.rotation.z = -side * 0.62;
    dG.add(rod);
  }
}

/**
 * Adds a potted Japanese indoor houseplant (ficus / cactus) grounded at FLOOR_H with pot rim & soil.
 */
function addKtHousePlant(
  parent: THREE.Group,
  palette: SoulSocietyMaterialPalette,
  x: number,
  z: number,
  scale = 1.0,
): void {
  const g = new THREE.Group();
  g.position.set(x, FLOOR_H, z);
  g.scale.setScalar(scale);
  parent.add(g);

  const pot = makeInkedMesh(new THREE.CylinderGeometry(0.22, 0.16, 0.34, 10), palette.karakuraBrick, palette);
  pot.position.y = 0.17;
  g.add(pot);

  const rim = makeInkedMesh(new THREE.CylinderGeometry(0.245, 0.23, 0.06, 10), palette.karakuraBrick, palette);
  rim.position.y = 0.34;
  g.add(rim);

  const soil = makeInkedMesh(new THREE.CylinderGeometry(0.2, 0.2, 0.04, 10), palette.bark, palette, {
    noEdges: true,
  });
  soil.position.y = 0.35;
  g.add(soil);

  const stem = makeInkedMesh(new THREE.CylinderGeometry(0.03, 0.045, 0.55, 6), palette.bark, palette);
  stem.position.y = 0.56;
  g.add(stem);

  const foliage1 = makeInkedMesh(new THREE.DodecahedronGeometry(0.26, 0), palette.karakuraLeaf, palette, {
    subtleEdges: true,
  });
  foliage1.position.set(0, 0.88, 0);
  g.add(foliage1);

  const foliage2 = makeInkedMesh(new THREE.DodecahedronGeometry(0.18, 0), palette.karakuraLeafBright, palette, {
    subtleEdges: true,
  });
  foliage2.position.set(0.14, 1.06, 0.06);
  g.add(foliage2);

  const foliage3 = makeInkedMesh(new THREE.DodecahedronGeometry(0.15, 0), palette.karakuraLeaf, palette, {
    subtleEdges: true,
  });
  foliage3.position.set(-0.15, 0.96, -0.08);
  g.add(foliage3);
}

/**
 * Adds a Japanese heated Kotatsu low table with quilted blanket, wooden tray, stacked mikan & tufted zabuton.
 */
function addKtKotatsu(
  structure: THREE.Group,
  details: THREE.Group,
  palette: SoulSocietyMaterialPalette,
  x: number,
  z: number,
  blanketMat: THREE.MeshStandardMaterial = palette.karakuraOrange,
  size = 1.32,
): void {
  const g = new THREE.Group();
  g.position.set(x, FLOOR_H, z);
  structure.add(g);

  const dG = new THREE.Group();
  dG.position.set(x, FLOOR_H, z);
  details.add(dG);

  // Layered quilted kotatsu futon skirt (wider hem resting cleanly on floor)
  const skirtHem = makeInkedMesh(new THREE.BoxGeometry(size + 0.34, 0.14, size + 0.34), blanketMat, palette, {
    subtleEdges: true,
  });
  skirtHem.position.y = 0.07;
  g.add(skirtHem);

  const skirt = makeInkedMesh(new THREE.BoxGeometry(size + 0.2, 0.26, size + 0.2), blanketMat, palette, {
    subtleEdges: true,
  });
  skirt.position.y = 0.24;
  g.add(skirt);

  // Polished wooden tabletop slab with beveled dark wood trim
  const top = makeInkedMesh(new THREE.BoxGeometry(size, 0.07, size), palette.woodWarm, palette);
  top.position.y = 0.4;
  g.add(top);

  const tray = makeInkedMesh(new THREE.BoxGeometry(0.68, 0.025, 0.46), palette.woodDark, palette, {
    subtleEdges: true,
  });
  tray.position.set(0, 0.445, 0);
  dG.add(tray);

  // Ceramic bowl stacked with 3 mikan tangerines + green teapot & 2 teacups
  const bowl = makeInkedMesh(new THREE.CylinderGeometry(0.16, 0.11, 0.08, 10), palette.plaster, palette);
  bowl.position.set(-0.16, 0.49, 0.02);
  dG.add(bowl);

  for (const [mx, my, mz] of [
    [-0.2, 0.54, 0.04],
    [-0.12, 0.54, 0.0],
    [-0.16, 0.59, 0.02],
  ] as const) {
    const mikan = makeInkedMesh(new THREE.SphereGeometry(0.055, 8, 6), palette.karakuraOrange, palette, {
      noEdges: true,
    });
    mikan.position.set(mx, my, mz);
    dG.add(mikan);
  }

  const teapot = makeInkedMesh(new THREE.CylinderGeometry(0.065, 0.09, 0.12, 10), palette.karakuraTeal, palette);
  teapot.position.set(0.14, 0.51, -0.06);
  dG.add(teapot);

  for (const [tx, tz] of [
    [0.24, 0.1],
    [0.06, 0.12],
  ] as const) {
    const cup = makeInkedMesh(new THREE.CylinderGeometry(0.04, 0.032, 0.07, 8), palette.plaster, palette, {
      subtleEdges: true,
    });
    cup.position.set(tx, 0.49, tz);
    dG.add(cup);
  }

  // 4 Tufted Zabuton cushions tucked around all 4 sides
  const dist = size / 2 + 0.36;
  for (const [cx, cz] of [
    [0, -dist],
    [0, dist],
    [-dist, 0],
    [dist, 0],
  ]) {
    const zab = makeInkedMesh(new THREE.BoxGeometry(0.48, 0.08, 0.48), palette.karakuraTeal, palette, {
      subtleEdges: true,
    });
    zab.position.set(cx, 0.04, cz);
    dG.add(zab);

    const tuft = makeInkedMesh(new THREE.CylinderGeometry(0.035, 0.035, 0.02, 8), palette.karakuraCream, palette, {
      noEdges: true,
    });
    tuft.position.set(cx, 0.085, cz);
    dG.add(tuft);
  }
}

/**
 * Adds a modern Japanese home kitchen counter unit (sink, double gas burners, kettle, fridge, cabinet doors).
 */
function addKtKitchenUnit(
  structure: THREE.Group,
  details: THREE.Group,
  palette: SoulSocietyMaterialPalette,
  x: number,
  z: number,
  rotY = 0,
  withFridge = true,
): void {
  const g = new THREE.Group();
  g.position.set(x, FLOOR_H, z);
  g.rotation.y = rotY;
  structure.add(g);

  const dG = new THREE.Group();
  dG.position.set(x, FLOOR_H, z);
  dG.rotation.y = rotY;
  details.add(dG);

  const cab = makeInkedMesh(new THREE.BoxGeometry(2.1, 0.84, 0.68), palette.karakuraCream, palette);
  cab.position.set(-0.32, 0.42, 0);
  g.add(cab);

  // 3 distinct cabinet door handles + toe kick plinth
  const toeKick = makeInkedMesh(new THREE.BoxGeometry(2.08, 0.08, 0.64), palette.woodDark, palette);
  toeKick.position.set(-0.32, 0.04, 0);
  g.add(toeKick);

  for (const hx of [-1.0, -0.32, 0.36]) {
    const handle = makeInkedMesh(new THREE.BoxGeometry(0.14, 0.03, 0.04), palette.metalIron, palette, {
      noEdges: true,
    });
    handle.position.set(hx, 0.72, 0.35);
    dG.add(handle);
  }

  const counterTop = makeInkedMesh(new THREE.BoxGeometry(2.14, 0.06, 0.72), palette.labTile, palette);
  counterTop.position.set(-0.32, 0.87, 0);
  g.add(counterTop);

  // Stainless sink basin + arched chrome faucet
  const sink = makeInkedMesh(new THREE.BoxGeometry(0.62, 0.04, 0.46), palette.metalIron, palette, {
    subtleEdges: true,
  });
  sink.position.set(-0.85, 0.91, 0);
  dG.add(sink);

  const faucetPost = makeInkedMesh(new THREE.CylinderGeometry(0.025, 0.03, 0.24, 8), palette.metalIron, palette);
  faucetPost.position.set(-0.85, 1.02, -0.22);
  dG.add(faucetPost);

  const faucetSpout = makeInkedMesh(new THREE.BoxGeometry(0.04, 0.04, 0.18), palette.metalIron, palette);
  faucetSpout.position.set(-0.85, 1.12, -0.14);
  dG.add(faucetSpout);

  // Two-burner gas stove with twin burner grates + whistling steel kettle + rice cooker
  const stove = makeInkedMesh(new THREE.BoxGeometry(0.66, 0.05, 0.46), palette.woodDark, palette);
  stove.position.set(0.28, 0.92, 0);
  dG.add(stove);

  for (const bx of [0.14, 0.42]) {
    const burner = makeInkedMesh(new THREE.CylinderGeometry(0.09, 0.09, 0.03, 10), palette.huecoObsidian, palette, {
      noEdges: true,
    });
    burner.position.set(bx, 0.955, 0);
    dG.add(burner);
  }

  const kettle = makeInkedMesh(new THREE.CylinderGeometry(0.075, 0.1, 0.14, 10), palette.karakuraOrange, palette);
  kettle.position.set(0.42, 1.03, 0);
  dG.add(kettle);

  const cooker = makeInkedMesh(new THREE.CylinderGeometry(0.14, 0.15, 0.2, 10), palette.plaster, palette);
  cooker.position.set(-0.26, 1.0, -0.06);
  dG.add(cooker);

  const cookerLid = makeInkedMesh(new THREE.CylinderGeometry(0.12, 0.14, 0.04, 10), palette.metalIron, palette);
  cookerLid.position.set(-0.26, 1.12, -0.06);
  dG.add(cookerLid);

  if (withFridge) {
    const fridge = makeInkedMesh(new THREE.BoxGeometry(0.76, 1.82, 0.72), palette.plaster, palette);
    fridge.position.set(1.18, 0.91, 0);
    g.add(fridge);

    const doorSeam = makeInkedMesh(new THREE.BoxGeometry(0.74, 0.03, 0.03), palette.metalIron, palette, {
      noEdges: true,
    });
    doorSeam.position.set(1.18, 1.24, 0.36);
    dG.add(doorSeam);

    // Metallic vertical refrigerator & freezer door handles
    for (const [hy, hh] of [
      [1.48, 0.24],
      [0.92, 0.32],
    ] as const) {
      const fHandle = makeInkedMesh(new THREE.BoxGeometry(0.035, hh, 0.05), palette.metalIron, palette);
      fHandle.position.set(0.88, hy, 0.38);
      dG.add(fHandle);
    }
  }
}

/**
 * Adds a Karakura residential hollow-pocket wooden sliding interior door wall (4.0m × 3.2m × 0.28m).
 * Animated twin hikido leaves retract cleanly inside the hollow pockets (strictly within ±2.00m).
 */
function addKtSlidingDoorWall(
  piece: BuiltKitPiece,
  palette: SoulSocietyMaterialPalette,
  cx: number,
  cz: number,
  rotY = 0,
): void {
  const { structure, details, roof } = piece.layers;
  const sGrp = new THREE.Group();
  sGrp.position.set(cx, 0, cz);
  sGrp.rotation.y = rotY;
  structure.add(sGrp);

  const dGrp = new THREE.Group();
  dGrp.position.set(cx, 0, cz);
  dGrp.rotation.y = rotY;
  details.add(dGrp);

  const rGrp = new THREE.Group();
  rGrp.position.set(cx, 0, cz);
  rGrp.rotation.y = rotY;
  roof.add(rGrp);

  const railD = WALL_D - 0.03;

  // Grounded threshold track spanning strictly between end posts (-1.82..+1.82)
  const sill = makeInkedMesh(new THREE.BoxGeometry(3.64, FLOOR_H, railD), palette.woodWarm, palette);
  sill.position.y = FLOOR_H / 2;
  sGrp.add(sill);

  // Outer flush end studs (x = ±1.91, w = 0.18, spans ±1.82..±2.00, height 0..3.04)
  for (const side of [-1, 1]) {
    const endPost = makeInkedMesh(new THREE.BoxGeometry(0.18, WALL_H - 0.16, WALL_D), palette.woodWarm, palette);
    endPost.position.set(side * 1.91, (WALL_H - 0.16) / 2, 0);
    sGrp.add(endPost);
  }

  // Hollow cheek pocket walls on left & right (x = ±0.88..±1.82, width 0.94, center ±1.35)
  // Front/back cheek plates at z = ±0.095 (thickness 0.05) leave clean 0.14m hollow slot!
  for (const side of [-1, 1]) {
    for (const faceZ of [-1, 1]) {
      const cheek = makeInkedMesh(new THREE.BoxGeometry(0.94, 2.28, 0.05), palette.karakuraCream, palette);
      cheek.position.set(side * 1.35, FLOOR_H + 1.14, faceZ * 0.095);
      sGrp.add(cheek);

      const jamb = makeInkedMesh(new THREE.BoxGeometry(0.08, 2.28, 0.07), palette.woodDark, palette);
      jamb.position.set(side * 0.86, FLOOR_H + 1.14, faceZ * 0.098);
      sGrp.add(jamb);
    }
  }

  // Upper transom header (y = 2.54..3.04) resting cleanly ABOVE lintel (y = 2.46..2.54) — zero Z-fighting!
  const lintel = makeInkedMesh(new THREE.BoxGeometry(3.64, 0.08, WALL_D - 0.01), palette.woodDark, palette);
  lintel.position.y = 2.5;
  sGrp.add(lintel);

  const transom = makeInkedMesh(new THREE.BoxGeometry(3.64, 0.5, railD), palette.karakuraCream, palette);
  transom.position.y = 2.79;
  sGrp.add(transom);

  const crown = makeInkedMesh(new THREE.BoxGeometry(4.0, 0.16, WALL_D), palette.woodWarm, palette);
  crown.position.y = WALL_H - 0.08;
  rGrp.add(crown);

  // Twin animated Japanese wooden hikido doors with frosted upper window panes
  // Closed: x = ±0.43 (spans -0.86..+0.86). Open: slide ±0.84 -> x = ±1.27 (spans ±0.84..±1.70 inside ±1.82 pocket!)
  for (const side of [-1, 1]) {
    const leaf = new THREE.Group();
    leaf.position.set(side * 0.43, FLOOR_H + 1.13, 0);
    sGrp.add(leaf);

    const lowerWood = makeInkedMesh(new THREE.BoxGeometry(0.84, 0.88, 0.055), palette.woodWarm, palette);
    lowerWood.position.y = -0.68;
    leaf.add(lowerWood);

    const glassPane = makeInkedMesh(new THREE.BoxGeometry(0.7, 1.18, 0.03), palette.shoji, palette, {
      subtleEdges: true,
    });
    glassPane.position.y = 0.36;
    leaf.add(glassPane);

    for (const sx of [-0.385, 0.385]) {
      const stile = makeInkedMesh(new THREE.BoxGeometry(0.07, 1.34, 0.055), palette.woodWarm, palette);
      stile.position.set(sx, 0.43, 0);
      leaf.add(stile);
    }

    const topRail = makeInkedMesh(new THREE.BoxGeometry(0.84, 0.1, 0.055), palette.woodWarm, palette);
    topRail.position.y = 1.07;
    leaf.add(topRail);

    const handle = makeInkedMesh(new THREE.BoxGeometry(0.04, 0.24, 0.08), palette.metalIron, palette, {
      subtleEdges: true,
    });
    handle.position.set(-side * 0.34, -0.06, 0);
    leaf.add(handle);

    piece.animatedShoji.push({
      mesh: leaf,
      closedX: side * 0.43,
      openOffsetX: side * 0.84,
    });
  }
}

// ============================================================================
// MAIN DISPATCHER — ALL 24 KARAKURA TOWN INTERIOR MODULAR KIT PIECES
// ============================================================================

export function buildKarakuraInteriorPiece(
  pieceId: KarakuraInteriorPieceId,
  palette: SoulSocietyMaterialPalette,
): BuiltKitPiece {
  if (isKarakuraSchoolInteriorPiece(pieceId)) {
    return buildKarakuraSchoolInteriorPiece(pieceId, palette);
  }

  const piece = createEmptyKtInteriorPiece(pieceId);
  const { foundation, structure, details, roof } = piece.layers;

  switch (pieceId) {
    // ------------------------------------------------------------------------
    // CATEGORY 1 — MODERN JAPANESE RESIDENTIAL WALLS, FLOORS & STAIRS (10)
    // ------------------------------------------------------------------------

    case 'ktIntHardwoodFloor': {
      addKtFloorSlab(foundation, palette, 4.0, 4.0, palette.hinokiFloor, 'KT_Int_HardwoodFloor');

      // Cozy woven residential area rug inset
      const rug = makeInkedMesh(new THREE.BoxGeometry(2.6, 0.018, 2.2), palette.karakuraCream, palette, {
        subtleEdges: true,
      });
      rug.position.y = FLOOR_H + 0.009;
      details.add(rug);

      const rugBorder = makeInkedMesh(new THREE.BoxGeometry(2.36, 0.02, 1.96), palette.karakuraTeal, palette, {
        subtleEdges: true,
      });
      rugBorder.position.y = FLOOR_H + 0.01;
      details.add(rugBorder);
      break;
    }

    case 'ktIntGenkanEntryway': {
      // Iconic Japanese home sunken tiled genkan foyer + raised wood step-up + shoe cabinet (getabako)
      const sub = makeInkedMesh(new THREE.BoxGeometry(4.0, 0.1, 4.0), palette.stoneDark, palette, {
        subtleEdges: true,
      });
      sub.position.y = 0.05;
      foundation.add(sub);

      // Lower tiled shoe zone on +Z half (y = 0.10)
      const tileDeck = makeInkedMesh(new THREE.BoxGeometry(3.92, 0.04, 1.92), palette.apartmentTile, palette, {
        subtleEdges: true,
      });
      tileDeck.position.set(0, 0.12, 1.0);
      foundation.add(tileDeck);

      // Raised hardwood indoor foyer step-up on -Z half (y = 0.10..0.28)
      const stepUp = makeInkedMesh(new THREE.BoxGeometry(3.96, 0.18, 1.98), palette.hinokiFloor, palette);
      stepUp.position.set(0, 0.19, -0.99);
      structure.add(stepUp);

      const stepEdge = makeInkedMesh(new THREE.BoxGeometry(3.96, 0.18, 0.1), palette.woodDark, palette);
      stepEdge.position.set(0, 0.19, -0.02);
      structure.add(stepEdge);

      // Wooden shoe cabinet (Getabako) along West edge + potted plant & umbrella stand
      const getabako = makeInkedMesh(new THREE.BoxGeometry(0.52, 1.04, 1.62), palette.woodWarm, palette);
      getabako.position.set(-1.58, 0.66, 0.85);
      structure.add(getabako);

      const shoeTop = makeInkedMesh(new THREE.BoxGeometry(0.56, 0.06, 1.68), palette.woodDark, palette);
      shoeTop.position.set(-1.58, 1.21, 0.85);
      details.add(shoeTop);

      // Ceramic umbrella jar + umbrella handle
      const jar = makeInkedMesh(new THREE.CylinderGeometry(0.14, 0.12, 0.54, 10), palette.karakuraBlue, palette);
      jar.position.set(1.56, 0.41, 1.48);
      details.add(jar);

      const umbrella = makeInkedMesh(new THREE.CylinderGeometry(0.025, 0.03, 0.82, 6), palette.karakuraOrange, palette);
      umbrella.position.set(1.56, 0.65, 1.48);
      umbrella.rotation.z = 0.12;
      details.add(umbrella);

      // Pair of guest house slippers neatly lined on the raised wood edge
      for (const sx of [-0.28, 0.28]) {
        const slipper = makeInkedMesh(new THREE.BoxGeometry(0.16, 0.05, 0.28), palette.karakuraOrange, palette, {
          subtleEdges: true,
        });
        slipper.position.set(sx, 0.305, -0.34);
        details.add(slipper);
      }
      break;
    }

    case 'ktIntHallwayCorridor': {
      addKtFloorSlab(foundation, palette, 4.0, 4.0, palette.hinokiFloor, 'KT_Int_HallwayFloor');

      // Back hallway wainscot wall (z = -1.86) seated atop y = 0.12 subfloor
      addKtDrywallRun(structure, details, roof, palette, 4.0, 0, -1.86, 0, {
        withEndPosts: true,
        withWainscot: true,
        baseY: 0.12,
      });

      // Framed hallway calendar / picture frame on wall
      const frame = makeInkedMesh(new THREE.BoxGeometry(0.68, 0.82, 0.04), palette.woodDark, palette);
      frame.position.set(0, 1.98, -1.72);
      details.add(frame);

      const art = makeInkedMesh(new THREE.BoxGeometry(0.54, 0.66, 0.02), palette.karakuraCream, palette, {
        subtleEdges: true,
      });
      art.position.set(0, 1.98, -1.69);
      details.add(art);

      // Woven hallway runner rug
      const runner = makeInkedMesh(new THREE.BoxGeometry(3.84, 0.016, 1.12), palette.karakuraTeal, palette, {
        subtleEdges: true,
      });
      runner.position.set(0, FLOOR_H + 0.008, 0.32);
      details.add(runner);
      break;
    }

    case 'ktIntWallDrywall': {
      addKtDrywallRun(structure, details, roof, palette, 4.0, 0, 0, 0, {
        withEndPosts: true,
        withWainscot: true,
      });
      break;
    }

    case 'ktIntWallCorner': {
      // Watertight 90° L-corner drywall wall: center corner post (0..3.04) + crown cap (3.04..3.20)
      // plus butt-jointed +X wing (len = 1.86, center = 1.07) and +Z wing (len = 1.86, center = 1.07)
      const cornerPost = makeInkedMesh(
        new THREE.BoxGeometry(WALL_D, WALL_H - 0.16, WALL_D),
        palette.woodWarm,
        palette,
      );
      cornerPost.position.set(0, (WALL_H - 0.16) / 2, 0);
      structure.add(cornerPost);

      const cornerCap = makeInkedMesh(new THREE.BoxGeometry(WALL_D, 0.16, WALL_D), palette.woodWarm, palette);
      cornerCap.position.set(0, WALL_H - 0.08, 0);
      roof.add(cornerCap);

      const wingLen = 2.0 - WALL_D / 2; // 1.86
      const wingCenter = WALL_D / 2 + wingLen / 2; // 1.07

      addKtDrywallRun(structure, details, roof, palette, wingLen, wingCenter, 0, 0, {
        withEndPosts: true,
        skipNegEndPost: true,
        withWainscot: true,
      });

      addKtDrywallRun(structure, details, roof, palette, wingLen, 0, wingCenter, -Math.PI / 2, {
        withEndPosts: true,
        skipNegEndPost: true,
        withWainscot: true,
      });
      break;
    }

    case 'ktIntWallTjunction': {
      addKtDrywallRun(structure, details, roof, palette, 4.0, 0, 0, 0, {
        withEndPosts: true,
        withWainscot: true,
      });

      const stemLen = 2.0 - WALL_D / 2; // 1.86
      const stemCenter = WALL_D / 2 + stemLen / 2; // 1.07
      addKtDrywallRun(structure, details, roof, palette, stemLen, 0, stemCenter, -Math.PI / 2, {
        withEndPosts: true,
        skipNegEndPost: true,
        withWainscot: true,
      });
      break;
    }

    case 'ktIntSlidingDoorWall': {
      addKtSlidingDoorWall(piece, palette, 0, 0, 0);
      break;
    }

    case 'ktIntBalconyGlassWall': {
      // Japanese apartment sliding aluminum glass veranda door wall (4.0m × 3.2m × 0.28m)
      const railD = WALL_D - 0.03;
      const sill = makeInkedMesh(new THREE.BoxGeometry(2.64, FLOOR_H, railD), palette.metalIron, palette);
      sill.position.y = FLOOR_H / 2;
      structure.add(sill);

      // Flush left & right wall piers (x = ±1.59, w = 0.54, spans ±1.32..±1.86) butt-jointed cleanly
      // against outer endTrim studs (x = ±1.93, w = 0.14, spans ±1.86..±2.00) with ZERO coplanar Z-fighting!
      for (const side of [-1, 1]) {
        const pier = makeInkedMesh(
          new THREE.BoxGeometry(0.54, WALL_H - 0.16, WALL_D - 0.02),
          palette.karakuraCream,
          palette,
        );
        pier.position.set(side * 1.59, (WALL_H - 0.16) / 2, 0);
        structure.add(pier);

        const endTrim = makeInkedMesh(
          new THREE.BoxGeometry(0.14, WALL_H - 0.16, WALL_D),
          palette.woodWarm,
          palette,
        );
        endTrim.position.set(side * 1.93, (WALL_H - 0.16) / 2, 0);
        structure.add(endTrim);
      }

      // Upper header (y = 2.52..3.04) + crown (3.04..3.20)
      const header = makeInkedMesh(new THREE.BoxGeometry(2.64, 0.52, railD), palette.karakuraCream, palette);
      header.position.y = 2.78;
      structure.add(header);

      const crown = makeInkedMesh(new THREE.BoxGeometry(4.0, 0.16, WALL_D), palette.woodWarm, palette);
      crown.position.y = WALL_H - 0.08;
      roof.add(crown);

      // Twin animated bypass sliding aluminum glass patio doors (stay strictly inside ±1.32m jambs!)
      for (const [idx, closedX, openOff, zOff] of [
        [0, -0.64, 1.22, -0.04],
        [1, 0.64, 0.0, 0.04],
      ] as const) {
        const pane = new THREE.Group();
        pane.position.set(closedX, FLOOR_H + 1.17, zOff);
        structure.add(pane);

        const topR = makeInkedMesh(new THREE.BoxGeometry(1.3, 0.08, 0.05), palette.metalIron, palette);
        topR.position.y = 1.13;
        const botR = makeInkedMesh(new THREE.BoxGeometry(1.3, 0.1, 0.05), palette.metalIron, palette);
        botR.position.y = -1.12;
        pane.add(topR, botR);

        for (const sx of [-0.61, 0.61]) {
          const st = makeInkedMesh(new THREE.BoxGeometry(0.08, 2.34, 0.05), palette.metalIron, palette);
          st.position.x = sx;
          pane.add(st);
        }

        const glass = makeInkedMesh(new THREE.BoxGeometry(1.14, 2.16, 0.025), palette.schoolWindow, palette, {
          name: `Balcony_Glass_${idx + 1}`,
          subtleEdges: true,
        });
        pane.add(glass);

        piece.animatedShoji.push({
          mesh: pane,
          closedX,
          openOffsetX: openOff,
        });
      }

      // Curtain rod + tied-back curtains flanking the glass opening on interior +Z face
      const rod = makeInkedMesh(new THREE.BoxGeometry(3.2, 0.05, 0.06), palette.woodDark, palette);
      rod.position.set(0, 2.66, 0.16);
      details.add(rod);

      for (const side of [-1, 1]) {
        const curtain = makeInkedMesh(new THREE.BoxGeometry(0.34, 2.42, 0.06), palette.plaster, palette, {
          subtleEdges: true,
        });
        curtain.position.set(side * 1.44, 1.42, 0.16);
        details.add(curtain);
      }
      break;
    }

    case 'ktIntHouseStairs': {
      // 8x4m Modern Japanese residential wood staircase ascending to 2F (like Kurosaki Clinic stairs!)
      addKtFloorSlab(foundation, palette, 8.0, 4.0, palette.hinokiFloor, 'KT_Int_StairsFloor');

      // Back hallway wall along z = -1.86
      addKtDrywallRun(structure, details, roof, palette, 8.0, 0, -1.86, 0, {
        withEndPosts: true,
        withWainscot: true,
        baseY: 0.12,
      });

      const steps = 11;
      const runLen = 4.6;
      const stepW = runLen / steps;
      const totalRise = 2.86;
      const stepH = totalRise / steps;
      const stairZ = -0.62; // depth 2.20 => z = -1.72..+0.48 (flush against back wall!)

      for (let i = 0; i < steps; i++) {
        const h = (i + 1) * stepH;
        const sx = -2.8 + i * stepW + stepW / 2;
        const riser = makeInkedMesh(new THREE.BoxGeometry(stepW + 0.01, h, 2.18), palette.karakuraCream, palette);
        riser.position.set(sx, FLOOR_H + h / 2, stairZ);
        structure.add(riser);

        const tread = makeInkedMesh(new THREE.BoxGeometry(stepW + 0.04, 0.06, 2.24), palette.woodWarm, palette, {
          subtleEdges: true,
        });
        tread.position.set(sx, FLOOR_H + h + 0.03, stairZ + 0.02);
        details.add(tread);
      }

      // Upper 2F landing platform (+X side, x = 1.8..3.88)
      const landing = makeInkedMesh(new THREE.BoxGeometry(2.08, totalRise, 2.22), palette.karakuraCream, palette);
      landing.position.set(2.84, FLOOR_H + totalRise / 2, stairZ);
      structure.add(landing);

      const landingDeck = makeInkedMesh(new THREE.BoxGeometry(2.12, 0.08, 2.26), palette.hinokiFloor, palette);
      landingDeck.position.set(2.84, FLOOR_H + totalRise + 0.04, stairZ);
      structure.add(landingDeck);

      // Under-stair closet storage door on front face (+Z side of landing)
      const closetDoor = makeInkedMesh(new THREE.BoxGeometry(1.1, 1.92, 0.06), palette.woodWarm, palette);
      closetDoor.position.set(2.84, FLOOR_H + 0.96, 0.51);
      details.add(closetDoor);

      const knob = makeInkedMesh(new THREE.SphereGeometry(0.045, 8, 6), palette.metalGold, palette, {
        noEdges: true,
      });
      knob.position.set(2.42, FLOOR_H + 0.96, 0.57);
      details.add(knob);

      // Sloped wooden handrail & balusters along open front edge (z = +0.44)
      const railZ = 0.44;
      const diagLen = Math.hypot(runLen, totalRise);
      const angle = Math.atan2(totalRise, runLen);

      const rail = makeInkedMesh(new THREE.BoxGeometry(diagLen, 0.1, 0.1), palette.woodDark, palette);
      rail.position.set(-0.5, FLOOR_H + totalRise / 2 + 0.92, railZ);
      rail.rotation.z = angle;
      details.add(rail);

      for (let b = 0; b <= 4; b++) {
        const t = b / 4;
        const bx = -2.76 + t * runLen;
        const stepTop = FLOOR_H + t * totalRise;
        const post = makeInkedMesh(new THREE.BoxGeometry(0.08, 0.92, 0.08), palette.woodDark, palette);
        post.position.set(bx, stepTop + 0.46, railZ);
        details.add(post);
      }

      const topRail = makeInkedMesh(new THREE.BoxGeometry(2.04, 0.1, 0.1), palette.woodDark, palette);
      topRail.position.set(2.84, FLOOR_H + totalRise + 0.92, railZ);
      details.add(topRail);

      const endBal = makeInkedMesh(new THREE.BoxGeometry(0.08, 0.92, 0.08), palette.woodDark, palette);
      endBal.position.set(3.8, FLOOR_H + totalRise + 0.46, railZ);
      details.add(endBal);
      break;
    }

    // ------------------------------------------------------------------------
    // CATEGORY 2 — ICONIC BLEACH KARAKURA TOWN INTERIORS (8 CUTAWAY ROOMS)
    // ------------------------------------------------------------------------

    case 'ktIntIchigoRoom': {
      // 8x8m Ichigo Kurosaki's 2F Bedroom (with Rukia's iconic sliding oshiire closet!)
      addKtCutawayRoomShell(piece, palette, 8.0, 8.0, {
        floorMat: palette.hinokiFloor,
        wallMat: palette.karakuraCream,
        trimMat: palette.woodWarm,
      });

      // Ichigo's dark charcoal/navy bedroom rug with crisp orange accent runner border
      const rug = makeInkedMesh(new THREE.BoxGeometry(3.4, 0.018, 2.8), palette.karakuraBlue, palette, {
        subtleEdges: true,
      });
      rug.position.set(0.15, FLOOR_H + 0.009, 0.55);
      details.add(rug);

      // Ichigo's bed along West wall under window (orange/dark duvet) + bedside nightstand & alarm clock
      addKtBed(structure, details, palette, -2.55, -0.55, 0, palette.karakuraOrange, palette.woodDark);
      addKtWallWindow(structure, details, palette, -3.72, 1.85, -0.55, 1.85, 1.32, Math.PI / 2, true, palette.karakuraBlue);

      const nightstand = makeInkedMesh(new THREE.BoxGeometry(0.48, 0.5, 0.44), palette.woodDark, palette);
      nightstand.position.set(-3.32, FLOOR_H + 0.25, -2.18);
      structure.add(nightstand);

      const alarmClock = makeInkedMesh(new THREE.BoxGeometry(0.18, 0.14, 0.12), palette.karakuraOrange, palette);
      alarmClock.position.set(-3.32, FLOOR_H + 0.57, -2.18);
      details.add(alarmClock);

      // Iconic HOLLOW 5-sided built-in sliding Oshiire closet along back-right wall (WHERE RUKIA SLEPT!)
      const closetX = 1.65;
      const closetZ = -3.28;
      const cW = 2.68;
      const cH = 2.48;
      const cD = 0.92;
      const wallT = 0.09;

      // Back, left, right, top & bottom panels forming a true open-front hollow closet recess
      const cBack = makeInkedMesh(new THREE.BoxGeometry(cW, cH, wallT), palette.woodDark, palette);
      cBack.position.set(closetX, FLOOR_H + cH / 2, closetZ - cD / 2 + wallT / 2);
      const cLeft = makeInkedMesh(new THREE.BoxGeometry(wallT, cH, cD), palette.woodWarm, palette);
      cLeft.position.set(closetX - cW / 2 + wallT / 2, FLOOR_H + cH / 2, closetZ);
      const cRight = makeInkedMesh(new THREE.BoxGeometry(wallT, cH, cD), palette.woodWarm, palette);
      cRight.position.set(closetX + cW / 2 - wallT / 2, FLOOR_H + cH / 2, closetZ);
      const cTop = makeInkedMesh(new THREE.BoxGeometry(cW, wallT, cD), palette.woodWarm, palette);
      cTop.position.set(closetX, FLOOR_H + cH - wallT / 2, closetZ);
      const cBot = makeInkedMesh(new THREE.BoxGeometry(cW - 2 * wallT, 0.08, cD - wallT), palette.woodWarm, palette);
      cBot.position.set(closetX, FLOOR_H + 0.04, closetZ + wallT / 2);
      structure.add(cBack, cLeft, cRight, cTop, cBot);

      // Middle wooden oshiire sleeping shelf + Rukia's folded pink futon, pillow & Chappy plush visible inside!
      const rukiaShelf = makeInkedMesh(new THREE.BoxGeometry(cW - 2 * wallT, 0.08, cD - wallT - 0.04), palette.woodWarm, palette);
      rukiaShelf.position.set(closetX, FLOOR_H + 1.15, closetZ + 0.02);
      structure.add(rukiaShelf);

      const rukiaFuton = makeInkedMesh(new THREE.BoxGeometry(1.12, 0.22, 0.68), palette.sakuraPrimary, palette, {
        subtleEdges: true,
      });
      rukiaFuton.position.set(closetX - 0.54, FLOOR_H + 1.3, closetZ + 0.04);
      details.add(rukiaFuton);

      const rukiaBlanket = makeInkedMesh(new THREE.BoxGeometry(0.92, 0.14, 0.56), palette.karakuraCream, palette, {
        subtleEdges: true,
      });
      rukiaBlanket.position.set(closetX - 0.54, FLOOR_H + 1.48, closetZ + 0.04);
      details.add(rukiaBlanket);

      const rukiaPillow = makeInkedMesh(new THREE.BoxGeometry(0.36, 0.12, 0.24), palette.plaster, palette, {
        subtleEdges: true,
      });
      rukiaPillow.position.set(closetX - 0.92, FLOOR_H + 1.47, closetZ + 0.06);
      details.add(rukiaPillow);

      // Storage boxes on lower closet tier
      const lowerCrate = makeInkedMesh(new THREE.BoxGeometry(0.86, 0.44, 0.62), palette.karakuraOrange, palette);
      lowerCrate.position.set(closetX - 0.56, FLOOR_H + 0.3, closetZ + 0.04);
      details.add(lowerCrate);

      // Twin animated bypass sliding closet doors (stay strictly inside closet width [0.38..2.92])
      for (const [closedX, openOff, zOff] of [
        [closetX - 0.62, 1.2, closetZ + 0.42],
        [closetX + 0.62, 0.0, closetZ + 0.47],
      ] as const) {
        const door = makeInkedMesh(new THREE.BoxGeometry(1.24, 2.3, 0.045), palette.shoji, palette);
        door.position.set(closedX, FLOOR_H + 1.23, zOff);
        details.add(door);
        piece.animatedShoji.push({ mesh: door, closedX, openOffsetX: openOff });
      }

      // Ichigo's study desk on back-left wall + manga bookshelf on West front wall + low CRT TV on East cutaway side
      addKtStudyDesk(structure, details, palette, -1.65, -3.1, 0, palette.woodDark);
      addKtBookshelf(structure, details, palette, -3.32, 1.95, Math.PI / 2, 1.56, 1.96);
      addKtCrtTvUnit(structure, details, palette, 3.16, 1.15, -Math.PI / 2);

      // Wall poster ("15" / Bleach rock poster) above study desk
      const poster = makeInkedMesh(new THREE.BoxGeometry(0.76, 1.04, 0.03), palette.karakuraOrange, palette);
      poster.position.set(-2.92, 2.1, -3.7);
      details.add(poster);

      const posterBadge = makeInkedMesh(new THREE.BoxGeometry(0.46, 0.46, 0.04), palette.woodDark, palette, {
        subtleEdges: true,
      });
      posterBadge.position.set(-2.92, 2.12, -3.69);
      details.add(posterBadge);
      break;
    }

    case 'ktIntKurosakiLiving': {
      // 12x8m Kurosaki Family Living/Dining Room + Kurosaki Clinic Reception Wing
      addKtCutawayRoomShell(piece, palette, 12.0, 8.0, {
        floorMat: palette.hinokiFloor,
        wallMat: palette.karakuraCream,
        trimMat: palette.woodWarm,
        withWainscot: true,
      });

      // LEFT & CENTER: Kurosaki Family Dining Table + 4 Chairs (Ichigo, Isshin, Yuzu, Karin)
      const tableTop = makeInkedMesh(new THREE.BoxGeometry(2.45, 0.09, 1.38), palette.woodWarm, palette);
      tableTop.position.set(-2.15, FLOOR_H + 0.74, 0.15);
      structure.add(tableTop);

      for (const lx of [-1.05, 1.05]) {
        for (const lz of [-0.54, 0.54]) {
          const leg = makeInkedMesh(new THREE.BoxGeometry(0.08, 0.72, 0.08), palette.woodDark, palette);
          leg.position.set(-2.15 + lx, FLOOR_H + 0.36, 0.15 + lz);
          structure.add(leg);
        }
      }

      // Family meal dishes & teapot on dining table
      const teaPot = makeInkedMesh(new THREE.CylinderGeometry(0.11, 0.13, 0.16, 10), palette.karakuraTeal, palette);
      teaPot.position.set(-2.15, FLOOR_H + 0.86, 0.15);
      details.add(teaPot);

      for (const [bx, bz] of [
        [-2.75, -0.25],
        [-1.55, -0.25],
        [-2.75, 0.55],
        [-1.55, 0.55],
      ] as const) {
        const bowl = makeInkedMesh(new THREE.CylinderGeometry(0.12, 0.08, 0.08, 10), palette.plaster, palette, {
          subtleEdges: true,
        });
        bowl.position.set(bx, FLOOR_H + 0.825, bz);
        details.add(bowl);
      }

      const chairWrap = new THREE.Group();
      chairWrap.position.y = FLOOR_H;
      details.add(chairWrap);
      addKtChair(chairWrap, palette, -2.75, -0.82, 0, palette.karakuraOrange);
      addKtChair(chairWrap, palette, -1.55, -0.82, 0, palette.karakuraTeal);
      addKtChair(chairWrap, palette, -2.75, 1.12, Math.PI, palette.karakuraBlue);
      addKtChair(chairWrap, palette, -1.55, 1.12, Math.PI, palette.sakuraPrimary);

      // Masaki Kurosaki's iconic framed wall portrait on back wall with painted mat & flower vase below!
      const portraitFrame = makeInkedMesh(new THREE.BoxGeometry(1.06, 1.24, 0.08), palette.woodDark, palette);
      portraitFrame.position.set(-2.15, 2.08, -3.68);
      structure.add(portraitFrame);

      const portraitCanvas = makeInkedMesh(new THREE.BoxGeometry(0.86, 1.02, 0.04), palette.karakuraCream, palette, {
        subtleEdges: true,
      });
      portraitCanvas.position.set(-2.15, 2.08, -3.63);
      details.add(portraitCanvas);

      const masakiHair = makeInkedMesh(new THREE.BoxGeometry(0.46, 0.48, 0.03), palette.karakuraOrange, palette, {
        noEdges: true,
      });
      masakiHair.position.set(-2.15, 2.18, -3.6);
      const masakiShoulder = makeInkedMesh(new THREE.BoxGeometry(0.62, 0.28, 0.03), palette.sakuraPrimary, palette, {
        noEdges: true,
      });
      masakiShoulder.position.set(-2.15, 1.78, -3.6);
      details.add(masakiHair, masakiShoulder);

      const flowerShelf = makeInkedMesh(new THREE.BoxGeometry(1.36, 0.08, 0.32), palette.woodWarm, palette);
      flowerShelf.position.set(-2.15, 1.26, -3.54);
      structure.add(flowerShelf);

      const flowerVase = makeInkedMesh(new THREE.CylinderGeometry(0.08, 0.1, 0.24, 8), palette.plaster, palette);
      flowerVase.position.set(-2.15, 1.42, -3.54);
      details.add(flowerVase);

      const bouquet = makeInkedMesh(new THREE.DodecahedronGeometry(0.14, 0), palette.sakuraPrimary, palette, {
        noEdges: true,
      });
      bouquet.position.set(-2.15, 1.62, -3.54);
      details.add(bouquet);

      // Rear-left family kitchen counter + fridge
      addKtKitchenUnit(structure, details, palette, -4.45, -2.85, Math.PI / 2, true);

      // Living room CRT TV & coffee cabinet on West side
      addKtCrtTvUnit(structure, details, palette, -5.25, 1.35, Math.PI / 2);

      // RIGHT WING (x = +1.4..+5.7): Kurosaki Clinic Reception Counter & Exam Bay!
      const clinicTile = makeInkedMesh(new THREE.BoxGeometry(4.4, 0.02, 7.2), palette.labTile, palette, {
        subtleEdges: true,
      });
      clinicTile.position.set(3.45, FLOOR_H + 0.01, 0.05);
      details.add(clinicTile);

      // Sleek half-height clinic divider wall (1.18m) with oak counter cap so both sides stay 100% visible!
      const divider = makeInkedMesh(new THREE.BoxGeometry(0.18, 1.12, 3.8), palette.karakuraTeal, palette);
      divider.position.set(1.25, FLOOR_H + 0.56, -1.55);
      structure.add(divider);

      const dividerCap = makeInkedMesh(new THREE.BoxGeometry(0.24, 0.06, 3.84), palette.woodWarm, palette);
      dividerCap.position.set(1.25, FLOOR_H + 1.15, -1.55);
      structure.add(dividerCap);

      // Reception counter desk with raised oak counter ledge, desktop monitor, chart clipboard & 1:1 vertical clinic plaque!
      const recepDesk = makeInkedMesh(new THREE.BoxGeometry(2.2, 0.94, 0.74), palette.plaster, palette);
      recepDesk.position.set(3.65, FLOOR_H + 0.47, -2.65);
      structure.add(recepDesk);

      const recepTop = makeInkedMesh(new THREE.BoxGeometry(2.26, 0.07, 0.78), palette.woodWarm, palette);
      recepTop.position.set(3.65, FLOOR_H + 0.975, -2.65);
      structure.add(recepTop);

      // Receptionist desktop PC monitor + chart clipboard on desk
      const pcStand = makeInkedMesh(new THREE.BoxGeometry(0.18, 0.1, 0.16), palette.metalIron, palette);
      pcStand.position.set(3.05, FLOOR_H + 1.06, -2.72);
      const pcMonitor = makeInkedMesh(new THREE.BoxGeometry(0.42, 0.34, 0.12), palette.karakuraCream, palette);
      pcMonitor.position.set(3.05, FLOOR_H + 1.26, -2.74);
      const pcScreen = makeInkedMesh(new THREE.BoxGeometry(0.34, 0.24, 0.03), palette.schoolWindow, palette, {
        noEdges: true,
      });
      pcScreen.position.set(3.05, FLOOR_H + 1.26, -2.67);
      details.add(pcStand, pcMonitor, pcScreen);

      const chartPad = makeInkedMesh(new THREE.BoxGeometry(0.28, 0.03, 0.36), palette.karakuraBlue, palette);
      chartPad.position.set(4.05, FLOOR_H + 1.025, -2.52);
      details.add(chartPad);

      // Authentic 1:1 native-aspect portrait Kurosaki Clinic plaque (黒崎医院) + bold 3D emerald/red clinic header!
      const clinicPlaque = makeInkedMesh(new THREE.BoxGeometry(0.68, 1.32, 0.06), palette.clinicSign, palette);
      clinicPlaque.position.set(2.38, 2.15, -3.68);
      details.add(clinicPlaque);

      const clinicHeaderBoard = makeInkedMesh(new THREE.BoxGeometry(1.78, 0.64, 0.06), palette.karakuraTeal, palette);
      clinicHeaderBoard.position.set(3.92, 2.38, -3.68);
      details.add(clinicHeaderBoard);

      const crossBg = makeInkedMesh(new THREE.BoxGeometry(0.46, 0.46, 0.04), palette.plaster, palette, {
        subtleEdges: true,
      });
      crossBg.position.set(3.38, 2.38, -3.64);
      const crossV = makeInkedMesh(new THREE.BoxGeometry(0.11, 0.32, 0.03), palette.vendingRed, palette, {
        noEdges: true,
      });
      crossV.position.set(3.38, 2.38, -3.61);
      const crossH = makeInkedMesh(new THREE.BoxGeometry(0.32, 0.11, 0.03), palette.vendingRed, palette, {
        noEdges: true,
      });
      crossH.position.set(3.38, 2.38, -3.61);
      const headerStrip = makeInkedMesh(new THREE.BoxGeometry(0.92, 0.16, 0.03), palette.plaster, palette, {
        noEdges: true,
      });
      headerStrip.position.set(4.18, 2.38, -3.63);
      details.add(crossBg, crossV, crossH, headerStrip);

      // Clinic medical exam bed with steel legs + grounded IV drip stand + waiting bench
      const examBed = makeInkedMesh(new THREE.BoxGeometry(1.95, 0.24, 0.88), palette.karakuraTeal, palette);
      examBed.position.set(4.1, FLOOR_H + 0.56, 0.65);
      structure.add(examBed);

      for (const lx of [-0.84, 0.84]) {
        for (const lz of [-0.34, 0.34]) {
          const leg = makeInkedMesh(new THREE.BoxGeometry(0.06, 0.46, 0.06), palette.metalIron, palette);
          leg.position.set(4.1 + lx, FLOOR_H + 0.23, 0.65 + lz);
          structure.add(leg);
        }
      }

      const examPillow = makeInkedMesh(new THREE.BoxGeometry(0.42, 0.12, 0.64), palette.plaster, palette, {
        subtleEdges: true,
      });
      examPillow.position.set(4.82, FLOOR_H + 0.74, 0.65);
      details.add(examPillow);

      // Grounded chrome IV drip stand beside exam bed
      const ivBase = makeInkedMesh(new THREE.CylinderGeometry(0.18, 0.22, 0.05, 8), palette.metalIron, palette);
      ivBase.position.set(4.85, FLOOR_H + 0.025, -0.15);
      const ivPole = makeInkedMesh(new THREE.CylinderGeometry(0.02, 0.025, 1.72, 6), palette.metalIron, palette);
      ivPole.position.set(4.85, FLOOR_H + 0.88, -0.15);
      const ivHook = makeInkedMesh(new THREE.BoxGeometry(0.28, 0.03, 0.04), palette.metalIron, palette);
      ivHook.position.set(4.85, FLOOR_H + 1.73, -0.15);
      const ivBag = makeInkedMesh(new THREE.BoxGeometry(0.1, 0.2, 0.06), palette.karakuraGlass, palette, {
        subtleEdges: true,
      });
      ivBag.position.set(4.76, FLOOR_H + 1.62, -0.15);
      details.add(ivBase, ivPole, ivHook, ivBag);

      const waitBench = makeInkedMesh(new THREE.BoxGeometry(1.65, 0.46, 0.54), palette.karakuraOrange, palette);
      waitBench.position.set(2.75, FLOOR_H + 0.23, 2.15);
      structure.add(waitBench);
      break;
    }

    case 'ktIntOrihimeApt': {
      // 8x8m Orihime Inoue's Cozy Studio Apartment (with Sora's memorial shrine, kotatsu & kitchenette!)
      addKtCutawayRoomShell(piece, palette, 8.0, 8.0, {
        floorMat: palette.hinokiFloor,
        wallMat: palette.karakuraCream,
        trimMat: palette.woodWarm,
      });

      // Warm peach/pink cozy studio rug + low kotatsu in center
      const rug = makeInkedMesh(new THREE.BoxGeometry(3.4, 0.018, 3.2), palette.sakuraHighlight, palette, {
        subtleEdges: true,
      });
      rug.position.set(0.35, FLOOR_H + 0.009, 0.55);
      details.add(rug);

      addKtKotatsu(structure, details, palette, 0.35, 0.55, palette.karakuraOrange, 1.28);

      // Orihime's cozy pastel bed along West wall
      addKtBed(structure, details, palette, -2.55, 0.85, 0, palette.sakuraPrimary, palette.karakuraCream);

      // Sora Inoue's memorial altar cabinet on back-left wall (portrait + white lilies + incense!)
      const altarCab = makeInkedMesh(new THREE.BoxGeometry(1.18, 0.92, 0.54), palette.woodWarm, palette);
      altarCab.position.set(-2.35, FLOOR_H + 0.46, -3.28);
      structure.add(altarCab);

      const soraPhoto = makeInkedMesh(new THREE.BoxGeometry(0.34, 0.44, 0.05), palette.woodDark, palette);
      soraPhoto.position.set(-2.35, FLOOR_H + 1.14, -3.38);
      details.add(soraPhoto);

      const lilyVase = makeInkedMesh(new THREE.CylinderGeometry(0.07, 0.09, 0.24, 8), palette.plaster, palette);
      lilyVase.position.set(-2.68, FLOOR_H + 1.04, -3.22);
      details.add(lilyVase);

      const lilyBloom = makeInkedMesh(new THREE.DodecahedronGeometry(0.11, 0), palette.sakuraHighlight, palette, {
        noEdges: true,
      });
      lilyBloom.position.set(-2.68, FLOOR_H + 1.22, -3.22);
      details.add(lilyBloom);

      // Sunlit balcony glass window along rear-center wall with orange curtains
      addKtWallWindow(structure, details, palette, 0.35, 1.76, -3.72, 2.15, 1.65, 0, true, palette.karakuraOrange);

      // Compact studio kitchenette counter on East wall (with Orihime's cooking pots!)
      addKtKitchenUnit(structure, details, palette, 3.15, -1.15, -Math.PI / 2, true);
      addKtHousePlant(details, palette, 2.85, 2.35, 1.05);
      break;
    }

    case 'ktIntUryuRoom': {
      // 8x8m Uryu Ishida's Precision Study & Quincy Sewing Studio!
      addKtCutawayRoomShell(piece, palette, 8.0, 8.0, {
        floorMat: palette.woodWarm,
        wallMat: palette.plaster,
        trimMat: palette.woodDark,
        withWainscot: true,
        lowerMat: palette.woodDark,
      });

      // Deep indigo/navy geometric rug
      const rug = makeInkedMesh(new THREE.BoxGeometry(3.2, 0.018, 2.8), palette.karakuraBlue, palette, {
        subtleEdges: true,
      });
      rug.position.set(-0.2, FLOOR_H + 0.009, 0.35);
      details.add(rug);

      // Minimalist immaculate bed along West wall (crisp white & Quincy blue)
      addKtBed(structure, details, palette, -2.55, 0.75, 0, palette.karakuraBlue, palette.woodDark);

      // Floor-to-ceiling reference bookcases flanking back wall
      addKtBookshelf(structure, details, palette, -2.45, -3.42, 0, 1.55, 2.35);
      addKtBookshelf(structure, details, palette, 2.45, -3.42, 0, 1.55, 2.35);

      // Precision study desk centered on back wall + Quincy blue cross pennant above
      addKtStudyDesk(structure, details, palette, 0, -3.15, 0, palette.woodDark);

      const pennant = makeInkedMesh(new THREE.BoxGeometry(0.68, 0.92, 0.04), palette.karakuraBlue, palette);
      pennant.position.set(0, 2.35, -3.7);
      details.add(pennant);

      const crossV = makeInkedMesh(new THREE.BoxGeometry(0.08, 0.56, 0.05), palette.plaster, palette, {
        noEdges: true,
      });
      crossV.position.set(0, 2.35, -3.68);
      const crossH = makeInkedMesh(new THREE.BoxGeometry(0.42, 0.08, 0.05), palette.plaster, palette, {
        noEdges: true,
      });
      crossH.position.set(0, 2.39, -3.68);
      details.add(crossV, crossH);

      // ICONIC URYU SEWING WORKTABLE + SCULPTED C-ARM SEWING MACHINE + CONTOURED TAILOR MANNEQUIN!
      const sewTop = makeInkedMesh(new THREE.BoxGeometry(0.8, 0.07, 1.76), palette.woodWarm, palette);
      sewTop.position.set(3.05, FLOOR_H + 0.72, 0.15);
      structure.add(sewTop);

      for (const lx of [-0.32, 0.32]) {
        for (const lz of [-0.76, 0.76]) {
          const sLeg = makeInkedMesh(new THREE.BoxGeometry(0.06, 0.7, 0.06), palette.woodDark, palette);
          sLeg.position.set(3.05 + lx, FLOOR_H + 0.35, 0.15 + lz);
          structure.add(sLeg);
        }
      }

      // Draped white Quincy tailoring cloth resting across front half of worktable
      const fabric = makeInkedMesh(new THREE.BoxGeometry(0.64, 0.03, 0.66), palette.plaster, palette, {
        subtleEdges: true,
      });
      fabric.position.set(3.05, FLOOR_H + 0.77, 0.6);
      details.add(fabric);

      // Sculpted sewing machine (flatbed base + vertical pillar + C-arm top + handwheel + thread spool + needle bar)
      const sewBase = makeInkedMesh(new THREE.BoxGeometry(0.32, 0.08, 0.58), palette.plaster, palette);
      sewBase.position.set(3.05, FLOOR_H + 0.79, -0.05);
      const sewPillar = makeInkedMesh(new THREE.BoxGeometry(0.2, 0.3, 0.16), palette.karakuraBlue, palette);
      sewPillar.position.set(3.05, FLOOR_H + 0.96, -0.24);
      const sewTopArm = makeInkedMesh(new THREE.BoxGeometry(0.2, 0.12, 0.44), palette.karakuraBlue, palette);
      sewTopArm.position.set(3.05, FLOOR_H + 1.07, -0.08);
      const sewHead = makeInkedMesh(new THREE.BoxGeometry(0.14, 0.18, 0.12), palette.plaster, palette);
      sewHead.position.set(3.05, FLOOR_H + 0.96, 0.08);
      const handWheel = makeInkedMesh(new THREE.CylinderGeometry(0.07, 0.07, 0.04, 10), palette.metalIron, palette);
      handWheel.rotation.x = Math.PI / 2;
      handWheel.position.set(3.05, FLOOR_H + 1.05, -0.34);
      const threadSpool = makeInkedMesh(new THREE.CylinderGeometry(0.03, 0.03, 0.09, 8), palette.karakuraOrange, palette);
      threadSpool.position.set(3.05, FLOOR_H + 1.17, -0.2);
      details.add(sewBase, sewPillar, sewTopArm, sewHead, handWheel, threadSpool);

      // Contoured tailor's dress mannequin with wooden base, waist/bust silhouette & Quincy blue cape collar!
      const manBase = makeInkedMesh(new THREE.CylinderGeometry(0.24, 0.28, 0.07, 10), palette.woodDark, palette);
      manBase.position.set(2.95, FLOOR_H + 0.035, 1.72);
      structure.add(manBase);

      const manPole = makeInkedMesh(new THREE.CylinderGeometry(0.035, 0.035, 1.12, 8), palette.metalIron, palette);
      manPole.position.set(2.95, FLOOR_H + 0.59, 1.72);
      structure.add(manPole);

      const manHip = makeInkedMesh(new THREE.CylinderGeometry(0.14, 0.21, 0.28, 10), palette.karakuraCream, palette);
      manHip.position.set(2.95, FLOOR_H + 1.08, 1.72);
      const manBust = makeInkedMesh(new THREE.CylinderGeometry(0.21, 0.14, 0.42, 10), palette.karakuraCream, palette);
      manBust.position.set(2.95, FLOOR_H + 1.42, 1.72);
      const manCollar = makeInkedMesh(new THREE.CylinderGeometry(0.22, 0.24, 0.1, 10), palette.karakuraBlue, palette);
      manCollar.position.set(2.95, FLOOR_H + 1.56, 1.72);
      const manFinial = makeInkedMesh(new THREE.CylinderGeometry(0.055, 0.065, 0.12, 8), palette.woodDark, palette);
      manFinial.position.set(2.95, FLOOR_H + 1.68, 1.72);
      details.add(manHip, manBust, manCollar, manFinial);
      break;
    }

    case 'ktIntChadRoom': {
      // 8x8m Chad's (Yasutora Sado's) Warm Minimalist Tatami & Training Apartment
      addKtCutawayRoomShell(piece, palette, 8.0, 8.0, {
        floorMat: palette.tatami,
        wallMat: palette.karakuraCream,
        trimMat: palette.woodDark,
        withWainscot: true,
      });

      // Floor futon mattress + dark brown blanket on West side
      const futon = makeInkedMesh(new THREE.BoxGeometry(1.36, 0.14, 2.15), palette.plaster, palette);
      futon.position.set(-2.35, FLOOR_H + 0.07, 0.55);
      structure.add(futon);

      const blanket = makeInkedMesh(new THREE.BoxGeometry(1.4, 0.07, 1.32), palette.karakuraBrick, palette, {
        subtleEdges: true,
      });
      blanket.position.set(-2.35, FLOOR_H + 0.16, 0.92);
      details.add(blanket);

      const pillow = makeInkedMesh(new THREE.BoxGeometry(0.62, 0.12, 0.34), palette.karakuraCream, palette, {
        subtleEdges: true,
      });
      pillow.position.set(-2.35, FLOOR_H + 0.19, -0.26);
      details.add(pillow);

      // Low rustic wooden chabudai table + cushions in center
      const chabudai = makeInkedMesh(new THREE.BoxGeometry(1.24, 0.34, 0.88), palette.woodDark, palette);
      chabudai.position.set(0.15, FLOOR_H + 0.17, 0.35);
      structure.add(chabudai);

      // Abuelo's framed memento shelf & coin shrine on back wall
      const shelfCab = makeInkedMesh(new THREE.BoxGeometry(1.56, 0.84, 0.48), palette.woodWarm, palette);
      shelfCab.position.set(-0.2, FLOOR_H + 0.42, -3.32);
      structure.add(shelfCab);

      const coinFrame = makeInkedMesh(new THREE.BoxGeometry(0.54, 0.62, 0.06), palette.woodDark, palette);
      coinFrame.position.set(-0.2, FLOOR_H + 1.15, -3.44);
      details.add(coinFrame);

      const silverCoin = makeInkedMesh(new THREE.CylinderGeometry(0.1, 0.1, 0.04, 12), palette.metalGold, palette);
      silverCoin.rotation.x = Math.PI / 2;
      silverCoin.position.set(-0.2, FLOOR_H + 1.15, -3.4);
      details.add(silverCoin);

      // Contoured figure-8 acoustic guitar with dark soundhole & fretted neck leaning cleanly in corner
      const guitarLower = makeInkedMesh(new THREE.CylinderGeometry(0.24, 0.26, 0.11, 12), palette.karakuraOrange, palette);
      guitarLower.rotation.x = Math.PI / 2 - 0.18;
      guitarLower.position.set(2.55, FLOOR_H + 0.26, -3.18);
      const guitarUpper = makeInkedMesh(new THREE.CylinderGeometry(0.18, 0.19, 0.11, 12), palette.karakuraOrange, palette);
      guitarUpper.rotation.x = Math.PI / 2 - 0.18;
      guitarUpper.position.set(2.55, FLOOR_H + 0.52, -3.23);
      const soundHole = makeInkedMesh(new THREE.CylinderGeometry(0.065, 0.065, 0.125, 10), palette.woodDark, palette, {
        noEdges: true,
      });
      soundHole.rotation.x = Math.PI / 2 - 0.18;
      soundHole.position.set(2.55, FLOOR_H + 0.44, -3.21);
      const guitarNeck = makeInkedMesh(new THREE.BoxGeometry(0.075, 0.72, 0.055), palette.woodDark, palette);
      guitarNeck.position.set(2.55, FLOOR_H + 0.96, -3.32);
      guitarNeck.rotation.x = -0.18;
      details.add(guitarLower, guitarUpper, soundHole, guitarNeck);

      // Weightlifting training bench with twin grounded rack stanchions + Olympic barbell
      const mat = makeInkedMesh(new THREE.BoxGeometry(1.45, 0.03, 2.2), palette.metalIron, palette, {
        subtleEdges: true,
      });
      mat.position.set(2.55, FLOOR_H + 0.015, 0.75);
      details.add(mat);

      const gymBench = makeInkedMesh(new THREE.BoxGeometry(0.54, 0.46, 1.48), palette.woodDark, palette);
      gymBench.position.set(2.55, FLOOR_H + 0.25, 0.75);
      structure.add(gymBench);

      for (const side of [-1, 1]) {
        const stanchion = makeInkedMesh(new THREE.BoxGeometry(0.06, 0.78, 0.06), palette.metalIron, palette);
        stanchion.position.set(2.55 + side * 0.38, FLOOR_H + 0.41, 0.32);
        structure.add(stanchion);

        const plate = makeInkedMesh(new THREE.CylinderGeometry(0.19, 0.19, 0.08, 12), palette.huecoObsidian, palette);
        plate.rotation.z = Math.PI / 2;
        plate.position.set(2.55 + side * 0.6, FLOOR_H + 0.78, 0.32);
        details.add(plate);
      }

      const barbellBar = makeInkedMesh(new THREE.CylinderGeometry(0.028, 0.028, 1.46, 8), palette.metalIron, palette);
      barbellBar.rotation.z = Math.PI / 2;
      barbellBar.position.set(2.55, FLOOR_H + 0.78, 0.32);
      details.add(barbellBar);

      addKtWallWindow(structure, details, palette, -2.2, 1.85, -3.72, 1.7, 1.24, 0, true, palette.karakuraTeal);
      addKtHousePlant(details, palette, -3.15, -2.95, 0.92);
      break;
    }

    case 'ktIntUraharaShopBack': {
      // 12x8m Urahara Shoten Interior: Candy Shop Front Counter + Elevated Tatami Parlor + Animated Fusuma!
      addKtCutawayRoomShell(piece, palette, 12.0, 8.0, {
        floorMat: palette.hinokiFloor,
        wallMat: palette.plaster,
        trimMat: palette.woodDark,
        withWainscot: true,
        lowerMat: palette.woodWarm,
      });

      // LEFT HALF: Rustic Wooden Dagashiya Candy Shop Counter & Glass Jar Display
      const shopCounter = makeInkedMesh(new THREE.BoxGeometry(2.65, 0.92, 0.78), palette.woodWarm, palette);
      shopCounter.position.set(-3.45, FLOOR_H + 0.46, 0.85);
      structure.add(shopCounter);

      // Dagashiya glass candy jars with brushed aluminum twist lids on counter
      const jarMats = [palette.karakuraOrange, palette.sakuraPrimary, palette.karakuraTeal, palette.karakuraBlue];
      for (let i = 0; i < 4; i++) {
        const jx = -4.3 + i * 0.56;
        const jar = makeInkedMesh(new THREE.CylinderGeometry(0.12, 0.12, 0.26, 10), jarMats[i], palette, {
          subtleEdges: true,
        });
        jar.position.set(jx, FLOOR_H + 1.05, 0.85);
        const lid = makeInkedMesh(new THREE.CylinderGeometry(0.105, 0.115, 0.05, 10), palette.metalIron, palette);
        lid.position.set(jx, FLOOR_H + 1.205, 0.85);
        details.add(jar, lid);
      }

      // Tall wooden merchandise shelving unit on West wall + Urahara Shoten signboard on back wall
      addKtBookshelf(structure, details, palette, -5.25, -0.65, Math.PI / 2, 2.45, 2.15);

      const signBoard = makeInkedMesh(new THREE.BoxGeometry(2.25, 0.68, 0.08), palette.uraharaSign, palette);
      signBoard.position.set(-3.35, 2.38, -3.68);
      details.add(signBoard);

      // RIGHT HALF: Elevated Traditional Tatami Tea Parlor (where Kisuke, Yoruichi & Tessai meet!)
      const tatamiDais = makeInkedMesh(new THREE.BoxGeometry(5.85, 0.24, 6.8), palette.tatami, palette);
      tatamiDais.position.set(2.55, FLOOR_H + 0.12, -0.15);
      structure.add(tatamiDais);

      const daisRim = makeInkedMesh(new THREE.BoxGeometry(0.12, 0.24, 6.84), palette.woodDark, palette);
      daisRim.position.set(-0.36, FLOOR_H + 0.12, -0.15);
      structure.add(daisRim);

      // Low chabudai tea table + green Urahara-striped zabuton cushions on tatami parlor
      const parlorWrap = new THREE.Group();
      parlorWrap.position.y = 0.24;
      structure.add(parlorWrap);
      const parlorDet = new THREE.Group();
      parlorDet.position.y = 0.24;
      details.add(parlorDet);
      addKtKotatsu(parlorWrap, parlorDet, palette, 2.55, 0.45, palette.karakuraTeal, 1.56);

      // Kisuke's iconic wooden geta sandals + striped bucket hat resting beside the raised tatami step!
      for (const gz of [1.85, 2.15]) {
        const geta = makeInkedMesh(new THREE.BoxGeometry(0.28, 0.07, 0.12), palette.woodWarm, palette);
        geta.position.set(-0.72, FLOOR_H + 0.035, gz);
        details.add(geta);
      }

      const hatBrim = makeInkedMesh(new THREE.CylinderGeometry(0.24, 0.28, 0.04, 12), palette.karakuraTeal, palette);
      hatBrim.position.set(0.32, FLOOR_H + 0.26, 2.35);
      const hatCrown = makeInkedMesh(new THREE.CylinderGeometry(0.16, 0.19, 0.16, 12), palette.plaster, palette);
      hatCrown.position.set(0.32, FLOOR_H + 0.36, 2.35);
      details.add(hatBrim, hatCrown);

      // Stacked wooden dagashi candy crates near the shop front
      const crateA = makeInkedMesh(new THREE.BoxGeometry(0.76, 0.42, 0.52), palette.woodWarm, palette);
      crateA.position.set(-4.6, FLOOR_H + 0.21, 2.45);
      const crateB = makeInkedMesh(new THREE.BoxGeometry(0.68, 0.36, 0.46), palette.karakuraOrange, palette);
      crateB.position.set(-4.6, FLOOR_H + 0.6, 2.45);
      details.add(crateA, crateB);

      // Recessed ANIMATED sliding fusuma doors on rear-right wall (leading to underground training room!)
      const fCenter = 2.55;
      const fBackZ = -3.68;
      const fFrame = makeInkedMesh(new THREE.BoxGeometry(2.96, 2.34, 0.14), palette.woodDark, palette);
      fFrame.position.set(fCenter, FLOOR_H + 0.24 + 1.17, fBackZ);
      structure.add(fFrame);

      for (const [closedX, openOff, zOff] of [
        [fCenter - 0.68, 1.3, fBackZ + 0.08],
        [fCenter + 0.68, 0.0, fBackZ + 0.13],
      ] as const) {
        const fusuma = makeInkedMesh(new THREE.BoxGeometry(1.36, 2.2, 0.045), palette.fusumaArt, palette);
        fusuma.position.set(closedX, FLOOR_H + 0.24 + 1.16, zOff);
        details.add(fusuma);
        piece.animatedShoji.push({ mesh: fusuma, closedX, openOffsetX: openOff });
      }
      break;
    }

    case 'ktIntKonbiniInterior': {
      // 12x8m Karakura Convenience Store (Konbini) & Cozy Ramen Counter Nook!
      addKtCutawayRoomShell(piece, palette, 12.0, 8.0, {
        floorMat: palette.labTile,
        wallMat: palette.plaster,
        trimMat: palette.karakuraTeal,
      });

      // Rear-left refrigerated beverage & bento cooler bank
      const cooler = makeInkedMesh(new THREE.BoxGeometry(4.4, 2.18, 0.72), palette.karakuraCream, palette);
      cooler.position.set(-3.15, FLOOR_H + 1.09, -3.22);
      structure.add(cooler);

      for (let d = 0; d < 4; d++) {
        const glassDoor = makeInkedMesh(new THREE.BoxGeometry(0.96, 1.56, 0.05), palette.schoolWindow, palette, {
          subtleEdges: true,
        });
        glassDoor.position.set(-4.8 + d * 1.1, FLOOR_H + 1.18, -2.84);
        details.add(glassDoor);
      }

      const konbiniBanner = makeInkedMesh(new THREE.BoxGeometry(4.2, 0.38, 0.08), palette.konbiniSign, palette);
      konbiniBanner.position.set(-3.15, FLOOR_H + 2.38, -3.22);
      details.add(konbiniBanner);

      // Central double-sided snack & manga magazine aisle gondola
      const gondola = makeInkedMesh(new THREE.BoxGeometry(3.4, 1.32, 0.92), palette.plaster, palette);
      gondola.position.set(-2.35, FLOOR_H + 0.66, 0.55);
      structure.add(gondola);

      const snackColors = [palette.karakuraOrange, palette.karakuraBlue, palette.vendingRed, palette.karakuraTeal];
      for (let i = 0; i < 4; i++) {
        const item = makeInkedMesh(new THREE.BoxGeometry(0.68, 0.24, 0.98), snackColors[i], palette, {
          subtleEdges: true,
        });
        item.position.set(-3.55 + i * 0.8, FLOOR_H + 1.1, 0.55);
        details.add(item);
      }

      // Checkout register counter + warm Nikuman steamed bun case on West side
      const checkout = makeInkedMesh(new THREE.BoxGeometry(0.82, 0.96, 3.2), palette.karakuraTeal, palette);
      checkout.position.set(-5.05, FLOOR_H + 0.48, 0.85);
      structure.add(checkout);

      const register = makeInkedMesh(new THREE.BoxGeometry(0.46, 0.32, 0.48), palette.metalIron, palette);
      register.position.set(-5.02, FLOOR_H + 1.12, 0.25);
      details.add(register);

      const bunWarmer = makeInkedMesh(new THREE.BoxGeometry(0.44, 0.46, 0.44), palette.lanternGlow, palette, {
        subtleEdges: true,
      });
      bunWarmer.position.set(-5.02, FLOOR_H + 1.19, 1.45);
      details.add(bunWarmer);

      // RIGHT WING: Cozy Karakura Ramen Counter Nook with red swivel stools & noren curtain!
      const ramenCounter = makeInkedMesh(new THREE.BoxGeometry(3.9, 0.96, 0.82), palette.woodWarm, palette);
      ramenCounter.position.set(3.15, FLOOR_H + 0.48, -1.35);
      structure.add(ramenCounter);

      const kitchenBack = makeInkedMesh(new THREE.BoxGeometry(3.8, 0.92, 0.64), palette.metalIron, palette);
      kitchenBack.position.set(3.15, FLOOR_H + 0.46, -3.26);
      structure.add(kitchenBack);

      // Twin wooden ramen counter posts + overhead noren beam supporting the hanging red noren curtain
      for (const px of [1.32, 4.98]) {
        const post = makeInkedMesh(new THREE.BoxGeometry(0.11, 1.72, 0.11), palette.woodDark, palette);
        post.position.set(px, FLOOR_H + 0.96 + 0.86, -1.35);
        structure.add(post);
      }
      const norenRail = makeInkedMesh(new THREE.BoxGeometry(3.84, 0.1, 0.11), palette.woodDark, palette);
      norenRail.position.set(3.15, FLOOR_H + 2.66, -1.35);
      structure.add(norenRail);

      const noren = makeInkedMesh(new THREE.BoxGeometry(3.52, 0.44, 0.06), palette.lacquerAccent, palette);
      noren.position.set(3.15, FLOOR_H + 2.4, -1.35);
      details.add(noren);

      // 4 red ramen counter stools + steaming bowls on counter
      for (let s = 0; s < 4; s++) {
        const sx = 1.75 + s * 0.92;
        const stoolLeg = makeInkedMesh(new THREE.CylinderGeometry(0.05, 0.14, 0.58, 8), palette.metalIron, palette);
        stoolLeg.position.set(sx, FLOOR_H + 0.29, -0.42);
        details.add(stoolLeg);

        const stoolSeat = makeInkedMesh(new THREE.CylinderGeometry(0.22, 0.22, 0.1, 10), palette.vendingRed, palette);
        stoolSeat.position.set(sx, FLOOR_H + 0.62, -0.42);
        details.add(stoolSeat);

        if (s % 2 === 0) {
          const bowl = makeInkedMesh(new THREE.CylinderGeometry(0.14, 0.09, 0.1, 10), palette.vendingRed, palette);
          bowl.position.set(sx, FLOOR_H + 1.01, -1.24);
          const broth = makeInkedMesh(new THREE.CylinderGeometry(0.125, 0.125, 0.02, 10), palette.lanternGlow, palette, {
            noEdges: true,
          });
          broth.position.set(sx, FLOOR_H + 1.06, -1.24);
          const chopsticks = makeInkedMesh(new THREE.BoxGeometry(0.24, 0.015, 0.02), palette.woodWarm, palette, {
            noEdges: true,
          });
          chopsticks.position.set(sx + 0.03, FLOOR_H + 1.075, -1.2);
          chopsticks.rotation.y = 0.25;
          details.add(bowl, broth, chopsticks);
        }
      }
      break;
    }

    // ------------------------------------------------------------------------
    // CATEGORY 3 — MODERN JAPANESE HOUSEHOLD FURNITURE & PROP SETS (6, 4x4m)
    // ------------------------------------------------------------------------

    case 'ktIntKotatsuSet': {
      addKtFloorSlab(foundation, palette, 4.0, 4.0, palette.tatami, 'KT_Int_KotatsuPropFloor');
      addKtKotatsu(structure, details, palette, 0, 0.2, palette.karakuraOrange, 1.38);
      addKtCrtTvUnit(structure, details, palette, 0, -1.42, 0);
      break;
    }

    case 'ktIntKitchenCounterSet': {
      addKtFloorSlab(foundation, palette, 4.0, 4.0, palette.hinokiFloor, 'KT_Int_KitchenPropFloor');
      addKtKitchenUnit(structure, details, palette, -0.2, -1.25, 0, true);

      // Small kitchen island prep table on front half
      const prep = makeInkedMesh(new THREE.BoxGeometry(1.72, 0.82, 0.72), palette.woodWarm, palette);
      prep.position.set(0, FLOOR_H + 0.41, 0.95);
      structure.add(prep);
      break;
    }

    case 'ktIntStudyDeskSet': {
      addKtFloorSlab(foundation, palette, 4.0, 4.0, palette.hinokiFloor, 'KT_Int_StudyPropFloor');
      addKtStudyDesk(structure, details, palette, -0.55, -1.15, 0, palette.woodWarm);
      addKtBookshelf(structure, details, palette, 1.15, -1.35, 0, 1.18, 1.92);
      addKtHousePlant(details, palette, 1.25, 1.05, 1.0);
      break;
    }

    case 'ktIntJapaneseBathSet': {
      // Classic Japanese Ofuro deep soaking tub + tiled washing zone + low stool & bucket
      addKtFloorSlab(foundation, palette, 4.0, 4.0, palette.labTile, 'KT_Int_BathPropFloor');

      // Deep rectangular Japanese soaking tub (Ofuro) on -Z half
      const tubOuter = makeInkedMesh(new THREE.BoxGeometry(2.25, 0.68, 1.36), palette.plaster, palette);
      tubOuter.position.set(-0.62, FLOOR_H + 0.34, -0.95);
      structure.add(tubOuter);

      const tubWater = makeInkedMesh(new THREE.BoxGeometry(1.96, 0.06, 1.08), palette.water, palette, {
        noEdges: true,
      });
      tubWater.position.set(-0.62, FLOOR_H + 0.66, -0.95);
      details.add(tubWater);

      // Rolled wooden hinoki bath cover slats resting across one end of tub
      const lid = makeInkedMesh(new THREE.BoxGeometry(0.68, 0.06, 1.38), palette.woodWarm, palette);
      lid.position.set(-1.38, FLOOR_H + 0.71, -0.95);
      details.add(lid);

      // Washing station wall faucet column + mirror + low bath stool & yellow bucket
      const wallPanel = makeInkedMesh(new THREE.BoxGeometry(0.18, 2.25, 2.4), palette.karakuraCream, palette);
      wallPanel.position.set(1.68, FLOOR_H + 1.125, 0.25);
      structure.add(wallPanel);

      const mirror = makeInkedMesh(new THREE.BoxGeometry(0.05, 0.92, 0.72), palette.schoolWindow, palette, {
        subtleEdges: true,
      });
      mirror.position.set(1.56, FLOOR_H + 1.42, 0.45);
      details.add(mirror);

      const stool = makeInkedMesh(new THREE.BoxGeometry(0.38, 0.28, 0.34), palette.karakuraBlue, palette);
      stool.position.set(0.82, FLOOR_H + 0.14, 0.65);
      details.add(stool);

      const bucket = makeInkedMesh(new THREE.CylinderGeometry(0.16, 0.13, 0.16, 10), palette.karakuraOrange, palette);
      bucket.position.set(1.22, FLOOR_H + 0.08, 0.22);
      details.add(bucket);
      break;
    }

    case 'ktIntClinicExamSet': {
      // Kurosaki Clinic medical examination bed, privacy curtain screen, rolling stool & eye-chart!
      addKtFloorSlab(foundation, palette, 4.0, 4.0, palette.labTile, 'KT_Int_ClinicPropFloor');

      const examBed = makeInkedMesh(new THREE.BoxGeometry(2.1, 0.7, 0.92), palette.karakuraTeal, palette);
      examBed.position.set(-0.45, FLOOR_H + 0.35, -0.65);
      structure.add(examBed);

      const pillow = makeInkedMesh(new THREE.BoxGeometry(0.42, 0.12, 0.68), palette.plaster, palette, {
        subtleEdges: true,
      });
      pillow.position.set(-1.22, FLOOR_H + 0.76, -0.65);
      details.add(pillow);

      // Folding clinic privacy partition screen
      for (const sx of [-0.4, 0.42]) {
        const screen = makeInkedMesh(new THREE.BoxGeometry(0.76, 1.82, 0.06), palette.karakuraCream, palette);
        screen.position.set(1.18 + sx * 0.45, FLOOR_H + 0.91, -0.45 + (sx > 0 ? 0.28 : 0));
        screen.rotation.y = sx > 0 ? -0.42 : 0.24;
        structure.add(screen);
      }

      // Rolling doctor stool + stainless medicine trolley
      const trolley = makeInkedMesh(new THREE.BoxGeometry(0.84, 0.82, 0.52), palette.plaster, palette);
      trolley.position.set(-0.95, FLOOR_H + 0.41, 0.88);
      structure.add(trolley);

      const medCross = makeInkedMesh(new THREE.BoxGeometry(0.32, 0.16, 0.24), palette.vendingRed, palette);
      medCross.position.set(-0.95, FLOOR_H + 0.9, 0.88);
      details.add(medCross);

      const stoolBase = makeInkedMesh(new THREE.CylinderGeometry(0.2, 0.22, 0.08, 8), palette.metalIron, palette);
      stoolBase.position.set(0.35, FLOOR_H + 0.04, 0.75);
      details.add(stoolBase);

      const stoolStem = makeInkedMesh(new THREE.CylinderGeometry(0.04, 0.04, 0.44, 6), palette.metalIron, palette);
      stoolStem.position.set(0.35, FLOOR_H + 0.28, 0.75);
      details.add(stoolStem);

      const stoolTop = makeInkedMesh(new THREE.CylinderGeometry(0.22, 0.22, 0.09, 10), palette.karakuraBlue, palette);
      stoolTop.position.set(0.35, FLOOR_H + 0.54, 0.75);
      details.add(stoolTop);
      break;
    }

    case 'ktIntLivingSofaTvSet': {
      addKtFloorSlab(foundation, palette, 4.0, 4.0, palette.hinokiFloor, 'KT_Int_SofaPropFloor');

      const rug = makeInkedMesh(new THREE.BoxGeometry(3.2, 0.018, 2.8), palette.karakuraCream, palette, {
        subtleEdges: true,
      });
      rug.position.y = FLOOR_H + 0.009;
      details.add(rug);

      // Modern apartment 2-seat sofa facing CRT TV
      const sofaBase = makeInkedMesh(new THREE.BoxGeometry(2.15, 0.42, 0.88), palette.karakuraTeal, palette);
      sofaBase.position.set(-0.2, FLOOR_H + 0.21, 1.05);
      structure.add(sofaBase);

      const sofaBack = makeInkedMesh(new THREE.BoxGeometry(2.15, 0.54, 0.22), palette.karakuraTeal, palette);
      sofaBack.position.set(-0.2, FLOOR_H + 0.66, 1.38);
      structure.add(sofaBack);

      for (const side of [-1, 1]) {
        const arm = makeInkedMesh(new THREE.BoxGeometry(0.2, 0.58, 0.88), palette.woodDark, palette);
        arm.position.set(-0.2 + side * 1.02, FLOOR_H + 0.29, 1.05);
        structure.add(arm);
      }

      // Low coffee table + CRT TV unit + corner houseplant
      const coffeeTable = makeInkedMesh(new THREE.BoxGeometry(1.18, 0.36, 0.62), palette.woodWarm, palette);
      coffeeTable.position.set(-0.2, FLOOR_H + 0.18, -0.05);
      structure.add(coffeeTable);

      addKtCrtTvUnit(structure, details, palette, -0.2, -1.32, 0);
      addKtHousePlant(details, palette, 1.35, -1.25, 1.1);
      break;
    }
  }

  return piece;
}
