import * as THREE from 'three';
import { KarakuraInteriorPieceId, KIT_PIECE_MAP } from './kitSpecs';
import { SoulSocietyMaterialPalette } from './mangaMaterials';
import { BuiltKitPiece } from './buildKitPieces';
import { makeInkedMesh } from './geometryHelpers';

const WALL_H = 3.2;
const FLOOR_H = 0.18;
const WALL_D = 0.28;

export type KarakuraSchoolInteriorPieceId =
  | 'ktIntSchoolWindowWall'
  | 'ktIntSchoolHallway'
  | 'ktIntSchoolLockerHall'
  | 'ktIntSchoolStairwell'
  | 'ktIntKarakuraClassroom'
  | 'ktIntSchoolRooftop'
  | 'ktIntSchoolNurseOffice'
  | 'ktIntSchoolGymCourt';

function createEmptySchoolPiece(pieceId: KarakuraInteriorPieceId): BuiltKitPiece {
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

function addSchoolFloorSlab(
  parent: THREE.Group,
  palette: SoulSocietyMaterialPalette,
  w: number,
  d: number,
  topMat: THREE.MeshStandardMaterial,
  name: string,
  subMat: THREE.MeshStandardMaterial = palette.stoneDark,
): void {
  const sub = makeInkedMesh(new THREE.BoxGeometry(w, 0.12, d), subMat, palette, {
    name: `${name}_Subfloor`,
    subtleEdges: true,
  });
  sub.position.y = 0.06;
  parent.add(sub);

  const top = makeInkedMesh(
    new THREE.BoxGeometry(Math.max(0.4, w - 0.04), 0.06, Math.max(0.4, d - 0.04)),
    topMat,
    palette,
    { name, subtleEdges: true },
  );
  top.position.y = 0.15;
  parent.add(top);
}

/**
 * Adds an anime-accurate Karakura High School wall run along local X:
 * olive structural pilasters with stepped base plinths, sage-green or cream lower dado
 * with layered wainscot chair-rail molding, cream/mint plaster upper wall, and flush crown beam.
 */
function addSchoolWallRun(
  structure: THREE.Group,
  roof: THREE.Group,
  palette: SoulSocietyMaterialPalette,
  len: number,
  cx: number,
  cz: number,
  rotY = 0,
  options: {
    upperMat?: THREE.MeshStandardMaterial;
    lowerMat?: THREE.MeshStandardMaterial;
    pilasterMat?: THREE.MeshStandardMaterial;
    skipNegEndPost?: boolean;
    skipPosEndPost?: boolean;
    dadoH?: number;
    baseY?: number;
  } = {},
): void {
  const sGrp = new THREE.Group();
  sGrp.position.set(cx, 0, cz);
  sGrp.rotation.y = rotY;
  structure.add(sGrp);

  const rGrp = new THREE.Group();
  rGrp.position.set(cx, 0, cz);
  rGrp.rotation.y = rotY;
  roof.add(rGrp);

  const upperMat = options.upperMat ?? palette.karakuraCream;
  const lowerMat = options.lowerMat ?? palette.schoolSageWall;
  const pilasterMat = options.pilasterMat ?? palette.schoolOliveTrim;
  const dadoH = options.dadoH ?? 1.04;
  const railD = WALL_D - 0.03;
  const baseY = options.baseY ?? 0;

  // Inset horizontal infill panels 1.2cm inside end pilasters so end-cap planes NEVER coplanarly Z-fight!
  const postW = 0.22;
  const bayCount = Math.max(1, Math.round(len / 2.0));
  const hasNegPost = !options.skipNegEndPost;
  const hasPosPost = !options.skipPosEndPost;
  const insetNeg = hasNegPost ? 0.012 : 0;
  const insetPos = hasPosPost ? 0.012 : 0;
  const infillLen = Math.max(0.08, len - insetNeg - insetPos);
  const infillX = (insetNeg - insetPos) / 2;

  // Dark school mop-board baseboard rising cleanly above y = 0.18 floor deck (y = baseY..0.24)
  const baseTop = 0.24;
  const baseH = Math.max(0.06, baseTop - baseY);
  const base = makeInkedMesh(new THREE.BoxGeometry(infillLen, baseH, railD), palette.woodDark, palette);
  base.position.set(infillX, baseY + baseH / 2, 0);
  sGrp.add(base);

  // Painted sage or cream lower dado (y = 0.24..dadoH)
  const lowerBodyH = dadoH - baseTop;
  const lower = makeInkedMesh(new THREE.BoxGeometry(infillLen, lowerBodyH, 0.23), lowerMat, palette);
  lower.position.set(infillX, baseTop + lowerBodyH / 2, 0);
  sGrp.add(lower);

  // Layered chair-rail molding separating dado & upper plaster
  const chairRail = makeInkedMesh(new THREE.BoxGeometry(infillLen, 0.075, railD + 0.01), palette.woodDark, palette);
  chairRail.position.set(infillX, dadoH + 0.038, 0);
  sGrp.add(chairRail);

  const chairLip = makeInkedMesh(new THREE.BoxGeometry(infillLen, 0.025, railD + 0.025), palette.woodWarm, palette, {
    noEdges: true,
  });
  chairLip.position.set(infillX, dadoH + 0.082, 0);
  sGrp.add(chairLip);

  // Upper plaster wall (y = dadoH+0.075 .. 3.034, tucked 6mm below crown underside)
  const upperStart = dadoH + 0.075;
  const upperH = WALL_H - 0.166 - upperStart;
  const upper = makeInkedMesh(new THREE.BoxGeometry(infillLen, upperH, 0.22), upperMat, palette);
  upper.position.set(infillX, upperStart + upperH / 2, 0);
  sGrp.add(upper);

  // Picture-rail frieze molding just beneath ceiling crown
  const friezeRail = makeInkedMesh(new THREE.BoxGeometry(infillLen, 0.04, railD), palette.schoolOliveTrim, palette, {
    noEdges: true,
  });
  friezeRail.position.set(infillX, WALL_H - 0.2, 0);
  sGrp.add(friezeRail);

  // Flush top crown beam (y = 3.04..3.20)
  const crown = makeInkedMesh(new THREE.BoxGeometry(len, 0.16, WALL_D), pilasterMat, palette, {
    name: 'KT_School_Wall_Crown',
  });
  crown.position.y = WALL_H - 0.08;
  rGrp.add(crown);

  // Olive-green structural wall pilasters every 2.0m (y = baseY..3.04)
  const studH = WALL_H - 0.16 - baseY;
  for (let i = 0; i <= bayCount; i++) {
    if (options.skipNegEndPost && i === 0) continue;
    if (options.skipPosEndPost && i === bayCount) continue;
    const px =
      i === 0
        ? -len / 2 + postW / 2
        : i === bayCount
          ? len / 2 - postW / 2
          : -len / 2 + (len / bayCount) * i;
    const stud = makeInkedMesh(
      new THREE.BoxGeometry(postW, studH, WALL_D),
      pilasterMat,
      palette,
    );
    stud.position.set(px, baseY + studH / 2, 0);
    sGrp.add(stud);
  }
}

/**
 * Adds a 3-wall open-front dollhouse cutaway shell styled specifically for Karakura High School rooms.
 */
function addSchoolCutawayShell(
  piece: BuiltKitPiece,
  palette: SoulSocietyMaterialPalette,
  roomW: number,
  roomD: number,
  options: {
    floorMat?: THREE.MeshStandardMaterial;
    upperMat?: THREE.MeshStandardMaterial;
    lowerMat?: THREE.MeshStandardMaterial;
    pilasterMat?: THREE.MeshStandardMaterial;
    dadoH?: number;
  } = {},
): void {
  const { foundation, structure, details, roof } = piece.layers;
  addSchoolFloorSlab(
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

  // Back wall (-Z, seated cleanly atop y = 0.12 subfloor!)
  addSchoolWallRun(structure, roof, palette, roomW, 0, backZ, 0, {
    ...options,
    baseY: 0.12,
  });

  // West wall (-X)
  addSchoolWallRun(structure, roof, palette, sideLen, -halfW + WALL_D / 2, sideCz, Math.PI / 2, {
    ...options,
    skipPosEndPost: true,
    baseY: 0.12,
  });

  // East cutaway knee wall (+X, h = 0.88m) seated atop y = FLOOR_H floor top & butt-jointed to eastFrontPost
  const cutH = 0.88;
  const eastX = halfW - WALL_D / 2;
  const eastCoreLen = sideLen - 0.2;
  const eastCoreCz = sideCz - 0.1;
  const eastCoreH = cutH - 0.1 - FLOOR_H;
  const eastCore = makeInkedMesh(
    new THREE.BoxGeometry(WALL_D - 0.04, eastCoreH, eastCoreLen),
    options.lowerMat ?? palette.schoolSageWall,
    palette,
  );
  eastCore.position.set(eastX, FLOOR_H + eastCoreH / 2, eastCoreCz);
  structure.add(eastCore);

  const eastCap = makeInkedMesh(
    new THREE.BoxGeometry(WALL_D, 0.1, eastCoreLen),
    options.pilasterMat ?? palette.schoolOliveTrim,
    palette,
  );
  eastCap.position.set(eastX, cutH - 0.05, eastCoreCz);
  structure.add(eastCap);

  const eastPostH = cutH - 0.12;
  const eastFrontPost = makeInkedMesh(
    new THREE.BoxGeometry(WALL_D, eastPostH, 0.2),
    options.pilasterMat ?? palette.schoolOliveTrim,
    palette,
  );
  eastFrontPost.position.set(eastX, 0.12 + eastPostH / 2, halfD - 0.1);
  structure.add(eastFrontPost);

  // Flush front threshold strip along +Z
  const sill = makeInkedMesh(
    new THREE.BoxGeometry(roomW - 2 * WALL_D, 0.024, 0.18),
    palette.woodDark,
    palette,
    { subtleEdges: true },
  );
  sill.position.set(0, FLOOR_H + 0.012, halfD - 0.11);
  details.add(sill);
}

/**
 * Adds an AAAA multi-fin Karakura High School olive cast-iron classroom radiator heater
 * with stepped top exhaust hood, 9 recessed vertical heat-exchanger fins, wall brackets,
 * and copper steam supply pipe + brass shut-off valve wheel!
 */
function addSchoolRadiator(
  parent: THREE.Group,
  palette: SoulSocietyMaterialPalette,
  x: number,
  y: number,
  z: number,
  w: number,
): void {
  const g = new THREE.Group();
  g.position.set(x, y, z);
  parent.add(g);

  // Stepped olive sheet-metal outer radiator shroud
  const housing = makeInkedMesh(
    new THREE.BoxGeometry(w, 0.56, 0.16),
    palette.schoolOliveTrim,
    palette,
    { subtleEdges: true },
  );
  g.add(housing);

  // Beveled top louvered vent hood cap
  const topCap = makeInkedMesh(
    new THREE.BoxGeometry(w + 0.04, 0.045, 0.19),
    palette.schoolOliveTrim,
    palette,
    { subtleEdges: true },
  );
  topCap.position.set(0, 0.295, 0.01);
  g.add(topCap);

  // Recessed dark interior plenum + 4 horizontal front louver blades + 8 vertical cast-iron fins
  const louverBacking = makeInkedMesh(
    new THREE.BoxGeometry(w - 0.14, 0.42, 0.025),
    palette.woodDark,
    palette,
    { noEdges: true },
  );
  louverBacking.position.set(0, 0.01, 0.075);
  g.add(louverBacking);

  for (let s = 0; s < 4; s++) {
    const slat = makeInkedMesh(
      new THREE.BoxGeometry(w - 0.16, 0.024, 0.024),
      palette.schoolOliveTrim,
      palette,
      { noEdges: true },
    );
    slat.position.set(0, -0.14 + s * 0.095, 0.092);
    g.add(slat);
  }

  const finCount = Math.max(5, Math.floor(w / 0.18));
  for (let f = 0; f < finCount; f++) {
    const fx = -(w - 0.24) / 2 + (f / (finCount - 1)) * (w - 0.24);
    const fin = makeInkedMesh(
      new THREE.BoxGeometry(0.022, 0.4, 0.028),
      palette.schoolSageWall,
      palette,
      { noEdges: true },
    );
    fin.position.set(fx, 0.01, 0.088);
    g.add(fin);
  }

  // Twin bottom wall/floor steel support legs anchored straight down
  for (const lx of [-w * 0.36, w * 0.36]) {
    const leg = makeInkedMesh(
      new THREE.BoxGeometry(0.055, 0.12, 0.1),
      palette.metalIron,
      palette,
      { noEdges: true },
    );
    leg.position.set(lx, -0.32, 0);
    g.add(leg);
  }

  // Side copper steam-feed riser pipe & brass rotary valve wheel!
  const feedPipe = makeInkedMesh(
    new THREE.CylinderGeometry(0.018, 0.018, 0.44, 6),
    palette.metalGold,
    palette,
    { noEdges: true },
  );
  feedPipe.position.set(w / 2 + 0.045, -0.14, 0.02);
  g.add(feedPipe);

  const pipeElbow = makeInkedMesh(
    new THREE.BoxGeometry(0.09, 0.045, 0.045),
    palette.metalGold,
    palette,
    { noEdges: true },
  );
  pipeElbow.position.set(w / 2 + 0.02, 0.06, 0.02);
  g.add(pipeElbow);

  const valveWheel = makeInkedMesh(
    new THREE.CylinderGeometry(0.045, 0.045, 0.02, 8),
    palette.lacquerAccent,
    palette,
    { noEdges: true },
  );
  valveWheel.position.set(w / 2 + 0.045, 0.1, 0.02);
  g.add(valveWheel);
}

/**
 * Adds an AAAA Karakura High School recessed aluminum classroom window with:
 * - Deep perimeter aluminum frame, center sliding meeting rails, and chrome crescent lock latches
 * - Multi-pane sunlit glass with upper hopper transom bar
 * - Optional pleated semi-sheer ivory anime classroom curtains tied neatly on a steel curtain rod!
 * - Sage sill ledge + optional 10-fin cast-iron olive radiator with copper pipe & valve below!
 */
function addSchoolAluminumWindow(
  structure: THREE.Group,
  details: THREE.Group,
  palette: SoulSocietyMaterialPalette,
  x: number,
  y: number,
  z: number,
  w: number,
  h: number,
  rotY = 0,
  withRadiator = true,
  withCurtains = false,
): void {
  const g = new THREE.Group();
  g.position.set(x, y, z);
  g.rotation.y = rotY;
  structure.add(g);

  const dG = new THREE.Group();
  dG.position.set(x, y, z);
  dG.rotation.y = rotY;
  details.add(dG);

  // Deep recessed silver-gray aluminum perimeter frame
  const outer = makeInkedMesh(new THREE.BoxGeometry(w + 0.14, h + 0.14, 0.11), palette.schoolLockerGray, palette);
  g.add(outer);

  const glass = makeInkedMesh(new THREE.BoxGeometry(w - 0.02, h - 0.02, 0.04), palette.schoolWindow, palette, {
    subtleEdges: true,
  });
  glass.position.z = 0.045;
  dG.add(glass);

  // Multi-pane classroom aluminum mullions (3 panes wide + upper transom bar + crescent latches!)
  for (const mx of [-w * 0.17, w * 0.17]) {
    const mullion = makeInkedMesh(
      new THREE.BoxGeometry(0.055, h, 0.082),
      palette.schoolLockerGray,
      palette,
      { subtleEdges: true },
    );
    mullion.position.set(mx, 0, 0.052);
    dG.add(mullion);

    // Chrome sliding-sash crescent lock latch
    const latch = makeInkedMesh(
      new THREE.BoxGeometry(0.032, 0.085, 0.035),
      palette.metalIron,
      palette,
      { noEdges: true },
    );
    latch.position.set(mx, -h * 0.06, 0.095);
    dG.add(latch);
  }
  const transomBar = makeInkedMesh(
    new THREE.BoxGeometry(w, 0.058, 0.085),
    palette.schoolLockerGray,
    palette,
    { subtleEdges: true },
  );
  transomBar.position.set(0, h * 0.28, 0.054);
  dG.add(transomBar);

  // Flat beveled sage-green interior window sill ledge
  const sill = makeInkedMesh(
    new THREE.BoxGeometry(w + 0.24, 0.075, 0.22),
    palette.schoolSageWall,
    palette,
  );
  sill.position.set(0, -h / 2 - 0.06, 0.08);
  g.add(sill);

  const sillTrim = makeInkedMesh(
    new THREE.BoxGeometry(w + 0.26, 0.025, 0.24),
    palette.schoolOliveTrim,
    palette,
    { noEdges: true },
  );
  sillTrim.position.set(0, -h / 2 - 0.1, 0.08);
  g.add(sillTrim);

  // Pleated gathered anime school curtains on top rail (straight from Bleach classroom!)
  if (withCurtains) {
    const rodY = h / 2 + 0.09;
    const rod = makeInkedMesh(
      new THREE.BoxGeometry(w + 0.28, 0.04, 0.06),
      palette.schoolLockerGray,
      palette,
      { subtleEdges: true },
    );
    rod.position.set(0, rodY, 0.11);
    dG.add(rod);

    for (const side of [-1, 1]) {
      const baseX = side * (w / 2 - 0.12);
      // Multi-ribbed sculpted pleated fabric drape folds
      for (let f = 0; f < 3; f++) {
        const pleat = makeInkedMesh(
          new THREE.CylinderGeometry(0.052, 0.062, h + 0.12, 7),
          palette.karakuraCream,
          palette,
          { subtleEdges: true },
        );
        pleat.position.set(baseX - side * f * 0.075, 0.01, 0.12 + (f % 2) * 0.02);
        dG.add(pleat);
      }
      // Subtle cloth curtain tie-back sash band
      const tieBand = makeInkedMesh(
        new THREE.BoxGeometry(0.24, 0.045, 0.13),
        palette.schoolDoorCream,
        palette,
        { noEdges: true },
      );
      tieBand.position.set(baseX - side * 0.075, -h * 0.16, 0.12);
      dG.add(tieBand);
    }
  }

  // Detailed multi-fin olive classroom radiator heater with copper pipe & valve below
  if (withRadiator) {
    const radW = Math.min(1.48, w * 0.58);
    const radY = -y + FLOOR_H + 0.34;
    addSchoolRadiator(dG, palette, 0, radY, 0.13, radW);
  }
}

/**
 * Adds an AAAA anime-accurate Karakura High student desk & chair (Ichigo, Orihime & Rukia ref!):
 * - Tubular silver-gray steel legs with dark rubber floor caps & stretcher crossbars
 * - Open metal book-tray under-cubby stocked with visible colored textbooks tucked inside!
 * - Edge-banded honey-plywood desktop + 2-part curved metal J-hook + buckled school bag with strap
 * - Desktop open spiral notebook, colored textbook, pencil case & mechanical pencil
 * - Ergonomically tilted contoured honey-plywood chair with 4 visible metal carriage rivets!
 */
function addKtSchoolDeskAndChair(
  parent: THREE.Group,
  palette: SoulSocietyMaterialPalette,
  dx: number,
  dz: number,
  options: {
    hasTextbook?: boolean;
    hasBag?: boolean;
    bagMat?: THREE.MeshStandardMaterial;
    bookMat?: THREE.MeshStandardMaterial;
    chairSlide?: number;
    chairYaw?: number;
  } = {},
): void {
  const g = new THREE.Group();
  g.position.set(dx, 0, dz);
  parent.add(g);

  // 4 slender tubular steel legs with dark rubber floor glide caps
  for (const lx of [-0.26, 0.26]) {
    for (const lz of [-0.38, 0.38]) {
      const foot = makeInkedMesh(
        new THREE.CylinderGeometry(0.022, 0.022, 0.03, 7),
        palette.metalIron,
        palette,
        { noEdges: true },
      );
      foot.position.set(lx, 0.015, lz);
      g.add(foot);

      const leg = makeInkedMesh(
        new THREE.CylinderGeometry(0.018, 0.018, 0.71, 7),
        palette.schoolLockerGray,
        palette,
        { noEdges: true },
      );
      leg.position.set(lx, 0.37, lz);
      g.add(leg);
    }
  }
  for (const lz of [-0.38, 0.38]) {
    const sideBar = makeInkedMesh(
      new THREE.BoxGeometry(0.52, 0.025, 0.025),
      palette.schoolLockerGray,
      palette,
      { noEdges: true },
    );
    sideBar.position.set(0, 0.15, lz);
    g.add(sideBar);
  }
  const frontCross = makeInkedMesh(
    new THREE.BoxGeometry(0.025, 0.025, 0.76),
    palette.schoolLockerGray,
    palette,
    { noEdges: true },
  );
  frontCross.position.set(-0.26, 0.15, 0);
  g.add(frontCross);

  // Metallic under-desk book cubby tray (open on student +X side)
  const cubbyBot = makeInkedMesh(
    new THREE.BoxGeometry(0.5, 0.024, 0.74),
    palette.schoolLockerGray,
    palette,
    { subtleEdges: true },
  );
  cubbyBot.position.set(0, 0.59, 0);
  g.add(cubbyBot);

  const cubbyBack = makeInkedMesh(
    new THREE.BoxGeometry(0.024, 0.13, 0.74),
    palette.schoolLockerGray,
    palette,
    { noEdges: true },
  );
  cubbyBack.position.set(-0.24, 0.655, 0);
  g.add(cubbyBack);

  for (const lz of [-0.365, 0.365]) {
    const cubbySide = makeInkedMesh(
      new THREE.BoxGeometry(0.5, 0.13, 0.024),
      palette.schoolLockerGray,
      palette,
      { subtleEdges: true },
    );
    cubbySide.position.set(0, 0.655, lz);
    g.add(cubbySide);
  }

  // Stored textbooks neatly tucked inside the open under-desk metal cubby!
  const storedBook1 = makeInkedMesh(
    new THREE.BoxGeometry(0.32, 0.034, 0.24),
    palette.karakuraTeal,
    palette,
    { noEdges: true },
  );
  storedBook1.position.set(0.02, 0.62, -0.16);
  const storedBook2 = makeInkedMesh(
    new THREE.BoxGeometry(0.3, 0.032, 0.22),
    palette.plaster,
    palette,
    { noEdges: true },
  );
  storedBook2.position.set(0.04, 0.654, -0.14);
  g.add(storedBook1, storedBook2);

  // Warm honey-tan laminated plywood desktop with dark edge-banding skirt
  const deskTrim = makeInkedMesh(new THREE.BoxGeometry(0.635, 0.024, 0.895), palette.woodDark, palette, {
    noEdges: true,
  });
  deskTrim.position.set(0, 0.732, 0);
  g.add(deskTrim);

  const deskTop = makeInkedMesh(new THREE.BoxGeometry(0.62, 0.036, 0.88), palette.woodWarm, palette);
  deskTop.position.set(0, 0.748, 0);
  g.add(deskTop);

  // Iconic 2-part curved protruding side metal J-hook on +Z side (seen right under Orihime's desk!)
  const hookStem = makeInkedMesh(
    new THREE.BoxGeometry(0.028, 0.06, 0.065),
    palette.metalIron,
    palette,
    { noEdges: true },
  );
  hookStem.position.set(0.02, 0.66, 0.405);
  const hookTip = makeInkedMesh(
    new THREE.BoxGeometry(0.028, 0.055, 0.024),
    palette.metalIron,
    palette,
    { noEdges: true },
  );
  hookTip.position.set(0.02, 0.68, 0.435);
  g.add(hookStem, hookTip);

  if (options.hasBag) {
    // Detailed Japanese high school canvas tote bag with connecting shoulder strap, top flap & brass buckle!
    const bagMat = options.bagMat ?? palette.karakuraBlue;
    const strap = makeInkedMesh(
      new THREE.BoxGeometry(0.04, 0.16, 0.03),
      palette.woodDark,
      palette,
      { noEdges: true },
    );
    strap.position.set(0.02, 0.6, 0.44);
    const bagBody = makeInkedMesh(new THREE.BoxGeometry(0.3, 0.3, 0.12), bagMat, palette, {
      subtleEdges: true,
    });
    bagBody.position.set(0.02, 0.41, 0.45);
    const bagFlap = makeInkedMesh(
      new THREE.BoxGeometry(0.308, 0.1, 0.132),
      palette.woodDark,
      palette,
      { noEdges: true },
    );
    bagFlap.position.set(0.02, 0.51, 0.452);
    const buckle = makeInkedMesh(
      new THREE.BoxGeometry(0.045, 0.04, 0.022),
      palette.metalGold,
      palette,
      { noEdges: true },
    );
    buckle.position.set(0.02, 0.455, 0.516);
    g.add(strap, bagBody, bagFlap, buckle);
  }

  if (options.hasTextbook) {
    // Open two-page Japanese notebook + hardcover textbook + zippered pencil pouch + mechanical pencil!
    const cover = makeInkedMesh(
      new THREE.BoxGeometry(0.28, 0.016, 0.38),
      options.bookMat ?? palette.karakuraBlue,
      palette,
      { noEdges: true },
    );
    cover.position.set(-0.04, 0.774, -0.08);
    const pagesL = makeInkedMesh(
      new THREE.BoxGeometry(0.26, 0.02, 0.17),
      palette.plaster,
      palette,
      { subtleEdges: true },
    );
    pagesL.position.set(-0.04, 0.784, -0.175);
    const pagesR = makeInkedMesh(
      new THREE.BoxGeometry(0.26, 0.02, 0.17),
      palette.plaster,
      palette,
      { subtleEdges: true },
    );
    pagesR.position.set(-0.04, 0.784, 0.015);
    const penCase = makeInkedMesh(
      new THREE.CylinderGeometry(0.026, 0.026, 0.2, 8),
      palette.karakuraOrange,
      palette,
      { noEdges: true },
    );
    penCase.rotation.x = Math.PI / 2;
    penCase.position.set(-0.18, 0.788, 0.24);
    const pencil = makeInkedMesh(
      new THREE.CylinderGeometry(0.006, 0.006, 0.16, 5),
      palette.metalGold,
      palette,
      { noEdges: true },
    );
    pencil.rotation.z = Math.PI / 2;
    pencil.rotation.y = 0.28;
    pencil.position.set(0.08, 0.775, 0.22);
    g.add(cover, pagesL, pagesR, penCase, pencil);
  }

  // Matching tubular silver-gray steel school chair facing -X (with subtle natural lived-in variation!)
  const chairGrp = new THREE.Group();
  chairGrp.position.set(0.56 + (options.chairSlide ?? 0), 0, 0);
  chairGrp.rotation.y = options.chairYaw ?? 0;
  g.add(chairGrp);

  for (const lx of [-0.18, 0.18]) {
    for (const lz of [-0.19, 0.19]) {
      const cFoot = makeInkedMesh(
        new THREE.CylinderGeometry(0.019, 0.019, 0.026, 6),
        palette.metalIron,
        palette,
        { noEdges: true },
      );
      cFoot.position.set(lx, 0.013, lz);
      chairGrp.add(cFoot);

      const cLeg = makeInkedMesh(
        new THREE.CylinderGeometry(0.015, 0.015, 0.42, 7),
        palette.schoolLockerGray,
        palette,
        { noEdges: true },
      );
      cLeg.position.set(lx, 0.22, lz);
      chairGrp.add(cLeg);
    }
  }
  for (const lz of [-0.19, 0.19]) {
    const cRail = makeInkedMesh(
      new THREE.BoxGeometry(0.36, 0.022, 0.022),
      palette.schoolLockerGray,
      palette,
      { noEdges: true },
    );
    cRail.position.set(0, 0.14, lz);
    chairGrp.add(cRail);

    // Slightly swept ergonomic rear tubular steel backrest uprights
    const backPost = makeInkedMesh(
      new THREE.CylinderGeometry(0.015, 0.015, 0.46, 7),
      palette.schoolLockerGray,
      palette,
      { noEdges: true },
    );
    backPost.position.set(0.195, 0.64, lz);
    backPost.rotation.z = -0.08;
    chairGrp.add(backPost);
  }

  // Warm honey-wood contoured plywood seat & ergonomically tilted riveted backrest
  const seat = makeInkedMesh(new THREE.BoxGeometry(0.41, 0.032, 0.42), palette.woodWarm, palette, {
    subtleEdges: true,
  });
  seat.position.set(0, 0.44, 0);
  chairGrp.add(seat);

  const backrest = makeInkedMesh(
    new THREE.BoxGeometry(0.034, 0.25, 0.42),
    palette.woodWarm,
    palette,
    { subtleEdges: true },
  );
  backrest.position.set(0.215, 0.75, 0);
  backrest.rotation.z = -0.08;
  chairGrp.add(backrest);

  for (const ry of [0.7, 0.8]) {
    for (const rz of [-0.15, 0.15]) {
      const rivet = makeInkedMesh(
        new THREE.CylinderGeometry(0.012, 0.012, 0.044, 6),
        palette.metalIron,
        palette,
        { noEdges: true },
      );
      rivet.rotation.z = Math.PI / 2 - 0.08;
      rivet.position.set(0.215, ry, rz);
      chairGrp.add(rivet);
    }
  }
}

/**
 * Adds an AAAA low 2-tier pale-gray steel Japanese school hallway/classroom locker bank
 * with recessed door reveal seams, white student nameplate slots, triple louver vents,
 * vertical chrome pulls, back cabinet rib seams, and optional lived-in top props!
 */
function addKtSchoolLockerBank(
  structure: THREE.Group,
  details: THREE.Group,
  palette: SoulSocietyMaterialPalette,
  x: number,
  z: number,
  rotY: number,
  cols = 5,
  withTopProps = false,
): void {
  const g = new THREE.Group();
  g.position.set(x, FLOOR_H, z);
  g.rotation.y = rotY;
  structure.add(g);

  const dG = new THREE.Group();
  dG.position.set(x, FLOOR_H, z);
  dG.rotation.y = rotY;
  details.add(dG);

  const colW = 0.44;
  const totalW = cols * colW;
  const h = 0.94;
  const d = 0.42;

  // Recessed dark steel base plinth + pale-gray carcass + overhanging top counter lip
  const plinth = makeInkedMesh(
    new THREE.BoxGeometry(totalW - 0.04, 0.08, d - 0.04),
    palette.metalIron,
    palette,
  );
  plinth.position.y = 0.04;
  g.add(plinth);

  const carcass = makeInkedMesh(
    new THREE.BoxGeometry(totalW, h - 0.12, d),
    palette.schoolLockerGray,
    palette,
  );
  carcass.position.y = 0.08 + (h - 0.12) / 2;
  g.add(carcass);

  const topCap = makeInkedMesh(
    new THREE.BoxGeometry(totalW + 0.045, 0.048, d + 0.045),
    palette.schoolLockerGray,
    palette,
  );
  topCap.position.y = h - 0.022;
  g.add(topCap);

  // Individual 2-tier locker doors, student nameplates, triple louver vents & chrome handles
  for (let c = 0; c < cols; c++) {
    const cx = -totalW / 2 + (c + 0.5) * colW;
    for (let row = 0; row < 2; row++) {
      const cy = 0.29 + row * 0.39;
      const doorPanel = makeInkedMesh(
        new THREE.BoxGeometry(colW - 0.042, 0.355, 0.024),
        palette.schoolLockerGray,
        palette,
        { subtleEdges: true },
      );
      doorPanel.position.set(cx, cy, d / 2 + 0.01);
      dG.add(doorPanel);

      // Student nameplate card slot
      const namePlate = makeInkedMesh(
        new THREE.BoxGeometry(0.11, 0.042, 0.014),
        palette.plaster,
        palette,
        { noEdges: true },
      );
      namePlate.position.set(cx - 0.07, cy + 0.12, d / 2 + 0.023);
      dG.add(namePlate);

      // Triple recessed horizontal ventilation louvers
      for (let v = 0; v < 2; v++) {
        const vent = makeInkedMesh(
          new THREE.BoxGeometry(0.17, 0.018, 0.016),
          palette.woodDark,
          palette,
          { noEdges: true },
        );
        vent.position.set(cx - 0.03, cy + 0.045 - v * 0.035, d / 2 + 0.022);
        dG.add(vent);
      }

      // Chrome vertical pull latch & padlock clasp
      const handle = makeInkedMesh(
        new THREE.BoxGeometry(0.026, 0.075, 0.028),
        palette.metalIron,
        palette,
        { noEdges: true },
      );
      handle.position.set(cx + colW * 0.28, cy, d / 2 + 0.024);
      dG.add(handle);
    }

    // Crisp vertical steel seam rib on rear face (-Z) for cutaway views
    if (c > 0) {
      const seam = makeInkedMesh(
        new THREE.BoxGeometry(0.024, h - 0.14, 0.018),
        palette.metalIron,
        palette,
        { noEdges: true },
      );
      seam.position.set(-totalW / 2 + c * colW, h / 2 + 0.02, -d / 2 - 0.008);
      dG.add(seam);
    }
  }

  // Optional authentic Japanese school props resting atop locker shelf (uwabaki, textbooks, PE bag!)
  if (withTopProps) {
    // Stacked colorful textbooks
    for (let b = 0; b < 3; b++) {
      const bk = makeInkedMesh(
        new THREE.BoxGeometry(0.24, 0.032, 0.18),
        b === 0 ? palette.karakuraBlue : b === 1 ? palette.karakuraOrange : palette.karakuraTeal,
        palette,
        { noEdges: true },
      );
      bk.position.set(-totalW * 0.28, h + 0.018 + b * 0.033, 0.01);
      bk.rotation.y = (b - 1) * 0.12;
      dG.add(bk);
    }
    // Pair of Japanese white canvas uwabaki indoor shoes with blue elastic toe bands
    for (const sx of [totalW * 0.08, totalW * 0.2]) {
      const shoe = makeInkedMesh(
        new THREE.BoxGeometry(0.095, 0.055, 0.23),
        palette.plaster,
        palette,
        { subtleEdges: true },
      );
      shoe.position.set(sx, h + 0.028, 0.02);
      const toeBand = makeInkedMesh(
        new THREE.BoxGeometry(0.098, 0.024, 0.055),
        palette.karakuraBlue,
        palette,
        { noEdges: true },
      );
      toeBand.position.set(sx, h + 0.05, 0.065);
      dG.add(shoe, toeBand);
    }
  }
}

/**
 * Adds an AAAA Karakura High School dusty rust-maroon tubular steel vertical-picket safety railing
 * with bolted square steel base flange plates, twin horizontal rails, and smooth round pickets!
 */
function addRooftopMaroonRailingRun(
  parent: THREE.Group,
  palette: SoulSocietyMaterialPalette,
  x: number,
  yBase: number,
  z: number,
  length: number,
  rotY = 0,
  height = 1.16,
): void {
  const g = new THREE.Group();
  g.position.set(x, yBase, z);
  g.rotation.y = rotY;
  parent.add(g);

  // Continuous top tubular handrail + upper cap bevel + lower rail
  const topRail = makeInkedMesh(
    new THREE.BoxGeometry(length, 0.068, 0.072),
    palette.schoolRailingMaroon,
    palette,
  );
  topRail.position.y = height;
  g.add(topRail);

  const botRail = makeInkedMesh(
    new THREE.BoxGeometry(length, 0.052, 0.054),
    palette.schoolRailingMaroon,
    palette,
    { subtleEdges: true },
  );
  botRail.position.y = 0.14;
  g.add(botRail);

  // Heavy structural stanchion posts with welded square anchor baseplates bolted to concrete curb
  const bayCount = Math.max(2, Math.round(length / 2.2));
  for (let i = 0; i <= bayCount; i++) {
    const px = -length / 2 + (length / bayCount) * i;
    const basePlate = makeInkedMesh(
      new THREE.BoxGeometry(0.15, 0.028, 0.15),
      palette.metalIron,
      palette,
      { noEdges: true },
    );
    basePlate.position.set(px, 0.014, 0);
    g.add(basePlate);

    const post = makeInkedMesh(
      new THREE.BoxGeometry(0.076, height + 0.04, 0.076),
      palette.schoolRailingMaroon,
      palette,
      { subtleEdges: true },
    );
    post.position.set(px, height / 2, 0);
    g.add(post);
  }

  // Dense smooth vertical tubular steel pickets matching Ichigo & Keigo's rooftop fence
  const picketCount = Math.max(4, Math.floor(length / 0.36));
  for (let i = 1; i < picketCount; i++) {
    const px = -length / 2 + (length / picketCount) * i;
    const picket = makeInkedMesh(
      new THREE.CylinderGeometry(0.017, 0.017, height - 0.02, 8),
      palette.schoolRailingMaroon,
      palette,
      { noEdges: true },
    );
    picket.position.set(px, height / 2, 0);
    g.add(picket);
  }
}

/**
 * 1. AAAA KARAKURA HIGH WINDOW WALL (4x4m, exact flush ±2.00m snap profile!)
 */
function buildKtSchoolWindowWall(palette: SoulSocietyMaterialPalette): BuiltKitPiece {
  const piece = createEmptySchoolPiece('ktIntSchoolWindowWall');
  const { structure, details, roof } = piece.layers;
  const railD = WALL_D - 0.03;

  // Dark mop-board baseboard + sage-green lower dado wall (y = 0..1.04) strictly between end pilasters (±1.68)
  const base = makeInkedMesh(new THREE.BoxGeometry(3.36, 0.16, railD), palette.woodDark, palette);
  base.position.y = 0.08;
  structure.add(base);

  const lowerWall = makeInkedMesh(new THREE.BoxGeometry(3.36, 0.88, railD), palette.schoolSageWall, palette);
  lowerWall.position.y = 0.16 + 0.44;
  structure.add(lowerWall);

  // Beveled sage interior window sill ledge (strictly inside ±1.68m so end cross-section snaps flush!)
  const sillLedge = makeInkedMesh(new THREE.BoxGeometry(3.36, 0.09, WALL_D + 0.06), palette.schoolSageWall, palette);
  sillLedge.position.y = 1.08;
  structure.add(sillLedge);

  // Recessed silver aluminum sliding-window bottom & top tracks
  const botTrack = makeInkedMesh(new THREE.BoxGeometry(3.34, 0.04, 0.14), palette.schoolLockerGray, palette, {
    noEdges: true,
  });
  botTrack.position.y = 1.135;
  structure.add(botTrack);

  // Flush olive-green end pilasters (x = ±1.84, w = 0.32, spans ±1.68..±2.00, exact WALL_D = 0.28)
  for (const side of [-1, 1]) {
    const post = makeInkedMesh(
      new THREE.BoxGeometry(0.32, WALL_H - 0.16, WALL_D),
      palette.schoolOliveTrim,
      palette,
    );
    post.position.set(side * 1.84, (WALL_H - 0.16) / 2, 0);
    structure.add(post);
  }

  // Pale cream upper header (y = 2.60..3.04) + olive crown (3.04..3.20)
  const header = makeInkedMesh(new THREE.BoxGeometry(3.36, 0.44, railD), palette.karakuraCream, palette);
  header.position.y = 2.82;
  structure.add(header);

  const crown = makeInkedMesh(new THREE.BoxGeometry(4.0, 0.16, WALL_D), palette.schoolOliveTrim, palette);
  crown.position.y = WALL_H - 0.08;
  roof.add(crown);

  // Multi-fin olive cast-iron radiator heater with copper pipe & red brass shut-off valve!
  addSchoolRadiator(details, palette, 0, 0.52, 0.16, 1.54);

  // Twin ANIMATED bypass silver-gray aluminum classroom windows with transom mullions & crescent lock!
  for (const [closedX, openOff, zOff] of [
    [-0.82, 1.56, -0.04],
    [0.82, 0.0, 0.04],
  ] as const) {
    const sash = new THREE.Group();
    sash.position.set(closedX, 1.86, zOff);
    structure.add(sash);

    const frame = makeInkedMesh(new THREE.BoxGeometry(1.64, 1.48, 0.05), palette.schoolLockerGray, palette);
    sash.add(frame);

    const glass = makeInkedMesh(new THREE.BoxGeometry(1.5, 1.32, 0.06), palette.schoolWindow, palette, {
      subtleEdges: true,
    });
    sash.add(glass);

    // Upper horizontal transom mullion + side grip handle
    const midBar = makeInkedMesh(new THREE.BoxGeometry(1.54, 0.045, 0.068), palette.schoolLockerGray, palette, {
      noEdges: true,
    });
    midBar.position.y = 0.36;
    sash.add(midBar);

    const grip = makeInkedMesh(new THREE.BoxGeometry(0.032, 0.12, 0.075), palette.metalIron, palette, {
      noEdges: true,
    });
    grip.position.set(closedX < 0 ? 0.72 : -0.72, -0.08, 0);
    sash.add(grip);

    piece.animatedShoji.push({
      mesh: sash,
      closedX,
      openOffsetX: openOff,
    });
  }

  return piece;
}

/**
 * 2. AAAA KARAKURA HIGH HALLWAY — EP. 11 (4x4m, Keigo & Mizuiro anime reference!)
 * Sage-green linoleum square floor tiles, olive pilasters, mint-sage & cream kickboard walls,
 * animated twin cream-yellow classroom sliding doors with brass kick-plates & vertical glass slits,
 * textured hanging "1-3" plaque, twin-tube overhead fluorescent bar, framed corridor notice,
 * low 2-tier locker bank with uwabaki & textbooks, and red hallway fire extinguisher!
 */
function buildKtSchoolHallway(palette: SoulSocietyMaterialPalette): BuiltKitPiece {
  const piece = createEmptySchoolPiece('ktIntSchoolHallway');
  const { foundation, structure, details, roof } = piece.layers;

  addSchoolFloorSlab(foundation, palette, 4.0, 4.0, palette.schoolGreenTile, 'KT_School_Hallway_GreenTile');

  const wallZ = -1.86;
  const railD = WALL_D - 0.03;

  // Olive-green structural end pilasters & doorway jamb pilasters seated cleanly atop y = 0.12 subfloor
  const hallPilH = WALL_H - 0.16 - 0.12;
  for (const px of [-1.88, -0.92, 0.92, 1.88]) {
    const pil = makeInkedMesh(
      new THREE.BoxGeometry(0.24, hallPilH, WALL_D),
      palette.schoolOliveTrim,
      palette,
    );
    pil.position.set(px, 0.12 + hallPilH / 2, wallZ);
    structure.add(pil);
  }

  // Left & right flanking wall bays: dark mop-board (y=0.12..0.24) + cream kickboard + dark rail + mint-sage upper plaster
  for (const side of [-1, 1]) {
    const bx = side * 1.4;
    const base = makeInkedMesh(new THREE.BoxGeometry(0.72, 0.12, railD), palette.woodDark, palette);
    base.position.set(bx, 0.18, wallZ);
    structure.add(base);

    const kickboard = makeInkedMesh(
      new THREE.BoxGeometry(0.76, 0.6, 0.23),
      palette.schoolDoorCream,
      palette,
    );
    kickboard.position.set(bx, 0.24 + 0.3, wallZ);
    structure.add(kickboard);

    const kickRail = makeInkedMesh(new THREE.BoxGeometry(0.76, 0.07, railD), palette.woodDark, palette);
    kickRail.position.set(bx, 0.875, wallZ);
    structure.add(kickRail);

    const sageMid = makeInkedMesh(
      new THREE.BoxGeometry(0.76, 1.42, 0.22),
      palette.schoolSageWall,
      palette,
    );
    sageMid.position.set(bx, 0.91 + 0.71, wallZ);
    structure.add(sageMid);
  }

  // Framed hallway club notice poster mounted cleanly on right flanking sage bay
  const hallNotice = makeInkedMesh(
    new THREE.BoxGeometry(0.52, 0.62, 0.03),
    palette.schoolBulletin,
    palette,
    { subtleEdges: true },
  );
  hallNotice.position.set(1.4, 1.62, wallZ + 0.13);
  details.add(hallNotice);

  // Recessed dark sliding-door threshold floor rail & upper lintel beam recessed cleanly behind pilasters
  const floorRail = makeInkedMesh(new THREE.BoxGeometry(1.78, 0.025, 0.14), palette.metalIron, palette, {
    noEdges: true,
  });
  floorRail.position.set(0, FLOOR_H + 0.012, wallZ + 0.02);
  details.add(floorRail);

  const lintel = makeInkedMesh(new THREE.BoxGeometry(3.52, 0.1, railD), palette.woodDark, palette);
  lintel.position.set(0, 2.36, wallZ);
  structure.add(lintel);

  // Continuous upper hallway frosted transom windows (ranma, y = 2.41..3.04) across all 3 bays!
  for (const [tx, tw] of [
    [-1.4, 0.74],
    [0, 1.62],
    [1.4, 0.74],
  ] as const) {
    const transomFrame = makeInkedMesh(
      new THREE.BoxGeometry(tw, 0.62, 0.12),
      palette.schoolDoorCream,
      palette,
    );
    transomFrame.position.set(tx, 2.72, wallZ);
    structure.add(transomFrame);

    const transomGlass = makeInkedMesh(
      new THREE.BoxGeometry(tw - 0.12, 0.48, 0.14),
      palette.schoolWindow,
      palette,
      { subtleEdges: true },
    );
    transomGlass.position.set(tx, 2.72, wallZ);
    details.add(transomGlass);
  }

  // Center transom vertical divider mullion
  const transomMul = makeInkedMesh(
    new THREE.BoxGeometry(0.08, 0.56, 0.16),
    palette.schoolOliveTrim,
    palette,
  );
  transomMul.position.set(0, 2.72, wallZ);
  details.add(transomMul);

  // Flush olive-green top crown beam (y = 3.04..3.20)
  const crown = makeInkedMesh(new THREE.BoxGeometry(4.0, 0.16, WALL_D), palette.schoolOliveTrim, palette);
  crown.position.set(0, WALL_H - 0.08, wallZ);
  roof.add(crown);

  // Twin ANIMATED cream-yellow Karakura High sliding classroom doors with vertical glass slits & steel kick-plates!
  for (const side of [-1, 1]) {
    const closedX = side * 0.4;
    const leaf = new THREE.Group();
    leaf.position.set(closedX, FLOOR_H + 1.06, wallZ + (side < 0 ? 0.025 : -0.025));
    structure.add(leaf);

    const doorPanel = makeInkedMesh(
      new THREE.BoxGeometry(0.78, 2.1, 0.055),
      palette.schoolDoorCream,
      palette,
    );
    leaf.add(doorPanel);

    // Lower stainless steel scuff kick-plate along door bottom
    const kickPlate = makeInkedMesh(
      new THREE.BoxGeometry(0.74, 0.24, 0.062),
      palette.schoolLockerGray,
      palette,
      { noEdges: true },
    );
    kickPlate.position.set(0, -0.92, 0);
    leaf.add(kickPlate);

    // Tall narrow vertical glass window slit with chamfered dark wood frame
    const slitFrame = makeInkedMesh(
      new THREE.BoxGeometry(0.25, 1.2, 0.068),
      palette.woodDark,
      palette,
      { subtleEdges: true },
    );
    slitFrame.position.set(-side * 0.06, 0.24, 0);
    leaf.add(slitFrame);

    const slitGlass = makeInkedMesh(
      new THREE.BoxGeometry(0.18, 1.12, 0.076),
      palette.schoolWindow,
      palette,
      { subtleEdges: true },
    );
    slitGlass.position.set(-side * 0.06, 0.24, 0);
    leaf.add(slitGlass);

    // Recessed vertical metal pull handle + mounting escutcheon plate
    const escutcheon = makeInkedMesh(
      new THREE.BoxGeometry(0.065, 0.28, 0.064),
      palette.schoolLockerGray,
      palette,
      { noEdges: true },
    );
    escutcheon.position.set(-side * 0.29, -0.06, 0);
    leaf.add(escutcheon);

    const pull = makeInkedMesh(
      new THREE.BoxGeometry(0.032, 0.22, 0.088),
      palette.metalIron,
      palette,
      { noEdges: true },
    );
    pull.position.set(-side * 0.29, -0.06, 0);
    leaf.add(pull);

    piece.animatedShoji.push({
      mesh: leaf,
      closedX,
      openOffsetX: side * 0.72,
    });
  }

  // Projecting textured Japanese hallway classroom plaque ("1-3 / 空座第一高校") on twin brackets!
  const signMount = makeInkedMesh(
    new THREE.BoxGeometry(0.1, 0.3, 0.1),
    palette.schoolOliveTrim,
    palette,
  );
  signMount.position.set(-0.92, 2.48, wallZ + 0.14);
  details.add(signMount);

  const signPlaque = makeInkedMesh(
    new THREE.BoxGeometry(0.46, 0.26, 0.06),
    palette.schoolSign13,
    palette,
  );
  signPlaque.rotation.y = Math.PI / 2;
  signPlaque.position.set(-0.92, 2.48, wallZ + 0.36);
  details.add(signPlaque);

  // Wall-bracketed twin-tube overhead fluorescent hallway light fixture
  for (const bx of [-0.65, 0.65]) {
    const strut = makeInkedMesh(
      new THREE.BoxGeometry(0.06, 0.06, 0.88),
      palette.schoolLockerGray,
      palette,
      { noEdges: true },
    );
    strut.position.set(bx, 3.12, wallZ + 0.52);
    roof.add(strut);
  }
  const lampHousing = makeInkedMesh(
    new THREE.BoxGeometry(1.56, 0.09, 0.26),
    palette.schoolLockerGray,
    palette,
  );
  lampHousing.position.set(0, 3.09, wallZ + 0.94);
  roof.add(lampHousing);

  for (const tz of [-0.055, 0.055]) {
    const lampTube = makeInkedMesh(
      new THREE.CylinderGeometry(0.02, 0.02, 1.44, 7),
      palette.lanternGlow,
      palette,
      { noEdges: true },
    );
    lampTube.rotation.z = Math.PI / 2;
    lampTube.position.set(0, 3.035, wallZ + 0.94 + tz);
    roof.add(lampTube);
  }

  // Low pale-gray 2-tier steel hallway student lockers lined cleanly along front edge (+Z) + top props
  addKtSchoolLockerBank(structure, details, palette, -0.72, 1.66, Math.PI, 4, true);

  // Classic Japanese red hallway fire extinguisher standing neatly beside the classroom pier
  const extBody = makeInkedMesh(
    new THREE.CylinderGeometry(0.085, 0.085, 0.44, 10),
    palette.vendingRed,
    palette,
    { subtleEdges: true },
  );
  extBody.position.set(-1.58, FLOOR_H + 0.22, wallZ + 0.28);
  const extNeck = makeInkedMesh(
    new THREE.CylinderGeometry(0.032, 0.045, 0.1, 8),
    palette.metalIron,
    palette,
    { noEdges: true },
  );
  extNeck.position.set(-1.58, FLOOR_H + 0.48, wallZ + 0.28);
  const extNozzle = makeInkedMesh(
    new THREE.BoxGeometry(0.04, 0.18, 0.06),
    palette.huecoObsidian,
    palette,
    { noEdges: true },
  );
  extNozzle.position.set(-1.5, FLOOR_H + 0.42, wallZ + 0.28);
  details.add(extBody, extNeck, extNozzle);

  return piece;
}

/**
 * 3. AAAA SCHOOL WINDOW & LOCKER HALL (4x4m, Left side of Ep. 11 Keigo & Mizuiro hallway!)
 * Green linoleum tile floor, tall sunlit hallway windows with hopper transoms & crescent locks,
 * full-width 6-column 2-tier steel student lockers with nameplates & uwabaki shoes on top,
 * and detailed red Japanese fire hydrant cabinet with chrome alarm bell & glass panel!
 */
function buildKtSchoolLockerHall(palette: SoulSocietyMaterialPalette): BuiltKitPiece {
  const piece = createEmptySchoolPiece('ktIntSchoolLockerHall');
  const { foundation, structure, details, roof } = piece.layers;

  addSchoolFloorSlab(foundation, palette, 4.0, 4.0, palette.schoolGreenTile, 'KT_School_LockerHall_Floor');

  const wallZ = -1.86;
  const railD = WALL_D - 0.03;

  // Lower sage dado wall beneath window bank (y = 0.12..1.04) strictly between end piers (±1.72)
  const lower = makeInkedMesh(new THREE.BoxGeometry(3.44, 0.92, railD), palette.schoolSageWall, palette);
  lower.position.set(0, 0.12 + 0.46, wallZ);
  structure.add(lower);

  const sill = makeInkedMesh(new THREE.BoxGeometry(3.44, 0.08, WALL_D + 0.05), palette.schoolOliveTrim, palette);
  sill.position.set(0, 1.08, wallZ);
  structure.add(sill);

  // Tall olive-green structural window piers at left, center & right seated atop y = 0.12 subfloor
  const lockPierH = WALL_H - 0.16 - 0.12;
  for (const px of [-1.86, 0, 1.86]) {
    const pier = makeInkedMesh(
      new THREE.BoxGeometry(0.28, lockPierH, WALL_D),
      palette.schoolOliveTrim,
      palette,
    );
    pier.position.set(px, 0.12 + lockPierH / 2, wallZ);
    structure.add(pier);
  }

  // Twin tall sunlit sky-blue hallway window bays with cream trim, silver mullions & latches
  for (const wx of [-0.93, 0.93]) {
    const winFrame = makeInkedMesh(
      new THREE.BoxGeometry(1.58, 1.92, 0.12),
      palette.schoolDoorCream,
      palette,
    );
    winFrame.position.set(wx, 2.08, wallZ);
    structure.add(winFrame);

    const winGlass = makeInkedMesh(
      new THREE.BoxGeometry(1.42, 1.74, 0.14),
      palette.schoolWindow,
      palette,
      { subtleEdges: true },
    );
    winGlass.position.set(wx, 2.08, wallZ);
    details.add(winGlass);

    const midMul = makeInkedMesh(
      new THREE.BoxGeometry(0.05, 1.76, 0.16),
      palette.schoolLockerGray,
      palette,
      { subtleEdges: true },
    );
    midMul.position.set(wx, 2.08, wallZ);
    details.add(midMul);

    const topBar = makeInkedMesh(
      new THREE.BoxGeometry(1.44, 0.05, 0.16),
      palette.schoolLockerGray,
      palette,
      { subtleEdges: true },
    );
    topBar.position.set(wx, 2.54, wallZ);
    details.add(topBar);

    const latch = makeInkedMesh(
      new THREE.BoxGeometry(0.032, 0.085, 0.18),
      palette.metalIron,
      palette,
      { noEdges: true },
    );
    latch.position.set(wx, 1.82, wallZ);
    details.add(latch);
  }

  // Olive top crown beam (y = 3.04..3.20)
  const crown = makeInkedMesh(new THREE.BoxGeometry(4.0, 0.16, WALL_D), palette.schoolOliveTrim, palette);
  crown.position.set(0, WALL_H - 0.08, wallZ);
  roof.add(crown);

  // Full-width 6-column AAAA 2-tier pale-gray steel locker bank seated flush under windows + top props!
  addKtSchoolLockerBank(structure, details, palette, -0.35, -1.48, 0, 6, true);

  // Detailed Japanese red fire hydrant / hose cabinet (消火栓) with alarm dome, chrome bell & plaque!
  const hydX = 1.45;
  const hydZ = -1.58;
  const hydrantBox = makeInkedMesh(
    new THREE.BoxGeometry(0.56, 1.14, 0.24),
    palette.lacquerAccent,
    palette,
  );
  hydrantBox.position.set(hydX, FLOOR_H + 0.57, hydZ);
  structure.add(hydrantBox);

  const hydDoorTrim = makeInkedMesh(
    new THREE.BoxGeometry(0.46, 0.64, 0.03),
    palette.vendingRed,
    palette,
    { subtleEdges: true },
  );
  hydDoorTrim.position.set(hydX, FLOOR_H + 0.38, hydZ + 0.125);
  const hydPlaque = makeInkedMesh(
    new THREE.BoxGeometry(0.38, 0.12, 0.025),
    palette.plaster,
    palette,
    { noEdges: true },
  );
  hydPlaque.position.set(hydX, FLOOR_H + 0.88, hydZ + 0.125);
  const fireBell = makeInkedMesh(
    new THREE.CylinderGeometry(0.085, 0.085, 0.045, 12),
    palette.schoolLockerGray,
    palette,
    { subtleEdges: true },
  );
  fireBell.rotation.x = Math.PI / 2;
  fireBell.position.set(hydX - 0.12, FLOOR_H + 1.03, hydZ + 0.13);
  const alarmBtn = makeInkedMesh(
    new THREE.CylinderGeometry(0.045, 0.045, 0.04, 10),
    palette.metalGold,
    palette,
    { noEdges: true },
  );
  alarmBtn.rotation.x = Math.PI / 2;
  alarmBtn.position.set(hydX + 0.14, FLOOR_H + 1.03, hydZ + 0.13);
  const alarmDome = makeInkedMesh(
    new THREE.SphereGeometry(0.068, 10, 8),
    palette.vendingRed,
    palette,
    { noEdges: true },
  );
  alarmDome.position.set(hydX, FLOOR_H + 1.2, hydZ + 0.02);
  details.add(hydDoorTrim, hydPlaque, fireBell, alarmBtn, alarmDome);

  return piece;
}

/**
 * 4. AAAA KARAKURA HIGH CONCRETE STAIRWELL (8x4m)
 * Green-tiled floor, terrazzo concrete stairs with crisp dark rubber/brass anti-slip nosings,
 * double-bar dusty rust-maroon tubular steel handrails with bolted baseplates + wall handrail,
 * tall sunlit stairwell window, floor sign, and twin-door under-stair cleaning locker with mop & bucket!
 */
function buildKtSchoolStairwell(palette: SoulSocietyMaterialPalette): BuiltKitPiece {
  const piece = createEmptySchoolPiece('ktIntSchoolStairwell');
  const { foundation, structure, details, roof } = piece.layers;

  addSchoolFloorSlab(foundation, palette, 8.0, 4.0, palette.schoolGreenTile, 'KT_School_Stairwell_Floor');

  addSchoolWallRun(structure, roof, palette, 8.0, 0, -1.86, 0, {
    upperMat: palette.karakuraCream,
    lowerMat: palette.schoolSageWall,
    pilasterMat: palette.schoolOliveTrim,
    baseY: 0.12,
  });

  // Tall sunlit stairwell window + textured classroom/floor sign
  addSchoolAluminumWindow(structure, details, palette, -1.2, 1.98, -1.72, 1.68, 1.48, 0, false, false);

  const floorSign = makeInkedMesh(
    new THREE.BoxGeometry(0.62, 0.34, 0.05),
    palette.schoolSign13,
    palette,
  );
  floorSign.position.set(2.45, 2.38, -1.71);
  details.add(floorSign);

  // Wide terrazzo concrete stairs rising from -X to +X landing with anti-slip stair nosing strips!
  const steps = 11;
  const runLen = 4.6;
  const stepW = runLen / steps;
  const totalRise = 2.86;
  const stepH = totalRise / steps;
  const stairZ = -0.62;

  for (let i = 0; i < steps; i++) {
    const h = (i + 1) * stepH;
    const sx = -2.8 + i * stepW + stepW / 2;
    const riser = makeInkedMesh(
      new THREE.BoxGeometry(stepW + 0.01, h, 2.18),
      palette.schoolRooftopConcrete,
      palette,
      { subtleEdges: true },
    );
    riser.position.set(sx, FLOOR_H + h / 2, stairZ);
    structure.add(riser);

    const tread = makeInkedMesh(
      new THREE.BoxGeometry(stepW + 0.04, 0.055, 2.24),
      palette.schoolRooftopConcrete,
      palette,
      { subtleEdges: true },
    );
    tread.position.set(sx, FLOOR_H + h + 0.028, stairZ + 0.02);
    details.add(tread);

    // Dark rubber/brass anti-slip leading-edge stair nosing bar
    const nosing = makeInkedMesh(
      new THREE.BoxGeometry(0.048, 0.018, 2.24),
      palette.woodDark,
      palette,
      { noEdges: true },
    );
    nosing.position.set(sx - stepW / 2 + 0.01, FLOOR_H + h + 0.058, stairZ + 0.02);
    details.add(nosing);
  }

  // Upper concrete landing & smooth painted plaster under-stair closet enclosure (+X)
  const landing = makeInkedMesh(new THREE.BoxGeometry(2.08, totalRise, 2.22), palette.karakuraCream, palette);
  landing.position.set(2.84, FLOOR_H + totalRise / 2, stairZ);
  structure.add(landing);

  const landingBaseTrim = makeInkedMesh(
    new THREE.BoxGeometry(2.12, 0.16, 2.25),
    palette.woodDark,
    palette,
    { noEdges: true },
  );
  landingBaseTrim.position.set(2.84, FLOOR_H + 0.08, stairZ);
  structure.add(landingBaseTrim);

  const landingDeck = makeInkedMesh(
    new THREE.BoxGeometry(2.12, 0.08, 2.26),
    palette.schoolGreenTile,
    palette,
  );
  landingDeck.position.set(2.84, FLOOR_H + totalRise + 0.04, stairZ);
  structure.add(landingDeck);

  // Twin-door under-stair steel cleaning locker with louvers, handles, propped wooden broom & bucket!
  for (const dx of [-0.32, 0.32]) {
    const cleanDoor = makeInkedMesh(
      new THREE.BoxGeometry(0.6, 1.9, 0.08),
      palette.schoolLockerGray,
      palette,
    );
    cleanDoor.position.set(2.84 + dx, FLOOR_H + 0.95, 0.51);
    details.add(cleanDoor);

    const doorVent = makeInkedMesh(
      new THREE.BoxGeometry(0.32, 0.08, 0.02),
      palette.woodDark,
      palette,
      { noEdges: true },
    );
    doorVent.position.set(2.84 + dx, FLOOR_H + 1.62, 0.555);
    details.add(doorVent);

    const handle = makeInkedMesh(
      new THREE.BoxGeometry(0.04, 0.18, 0.05),
      palette.metalIron,
      palette,
      { noEdges: true },
    );
    handle.position.set(2.84 + dx * 0.25, FLOOR_H + 0.98, 0.57);
    details.add(handle);
  }

  // Blue plastic cleaning bucket & propped wooden school broom beside cleaning locker
  const bucket = makeInkedMesh(
    new THREE.CylinderGeometry(0.15, 0.12, 0.28, 10),
    palette.karakuraBlue,
    palette,
    { subtleEdges: true },
  );
  bucket.position.set(1.88, FLOOR_H + 0.14, 0.72);
  const broomHead = makeInkedMesh(
    new THREE.BoxGeometry(0.24, 0.12, 0.06),
    palette.woodWarm,
    palette,
    { subtleEdges: true },
  );
  broomHead.position.set(1.56, FLOOR_H + 0.06, 0.54);
  const broomStick = makeInkedMesh(
    new THREE.CylinderGeometry(0.016, 0.016, 1.32, 6),
    palette.woodDark,
    palette,
    { noEdges: true },
  );
  broomStick.position.set(1.62, FLOOR_H + 0.72, 0.54);
  broomStick.rotation.z = -0.1;
  details.add(bucket, broomHead, broomStick);

  // Double-bar sloped dusty rust-maroon tubular steel stair handrail & vertical balusters + wall rail!
  const railZ = 0.44;
  const diagLen = Math.hypot(runLen, totalRise);
  const angle = Math.atan2(totalRise, runLen);

  for (const rOff of [0.92, 0.46]) {
    const rail = makeInkedMesh(
      new THREE.BoxGeometry(diagLen, rOff > 0.7 ? 0.082 : 0.048, rOff > 0.7 ? 0.082 : 0.048),
      palette.schoolRailingMaroon,
      palette,
    );
    rail.position.set(-0.5, FLOOR_H + totalRise / 2 + rOff, railZ);
    rail.rotation.z = angle;
    details.add(rail);
  }

  // Secondary maroon wall-mounted handrail clamped strictly below back-wall crown (y <= 2.92m!)
  const wallRailDx = 3.02;
  const wallRailDy = wallRailDx * (totalRise / runLen);
  const wallRailLen = Math.hypot(wallRailDx, wallRailDy);
  const wallRail = makeInkedMesh(
    new THREE.BoxGeometry(wallRailLen, 0.055, 0.055),
    palette.schoolRailingMaroon,
    palette,
    { subtleEdges: true },
  );
  wallRail.position.set(-2.7 + wallRailDx / 2, FLOOR_H + 0.86 + wallRailDy / 2, -1.66);
  wallRail.rotation.z = angle;
  details.add(wallRail);

  for (const t of [0.12, 0.5, 0.88]) {
    const wallBrk = makeInkedMesh(
      new THREE.BoxGeometry(0.05, 0.05, 0.14),
      palette.metalIron,
      palette,
      { noEdges: true },
    );
    wallBrk.position.set(-2.7 + t * wallRailDx, FLOOR_H + 0.86 + t * wallRailDy, -1.7);
    details.add(wallBrk);
  }

  for (let b = 0; b <= 6; b++) {
    const t = b / 6;
    const bx = -2.76 + t * runLen;
    const stepTop = FLOOR_H + t * totalRise;
    const post = makeInkedMesh(
      new THREE.BoxGeometry(0.062, 0.92, 0.062),
      palette.schoolRailingMaroon,
      palette,
    );
    post.position.set(bx, stepTop + 0.46, railZ);
    details.add(post);
  }

  for (const rOff of [0.92, 0.46]) {
    const topRail = makeInkedMesh(
      new THREE.BoxGeometry(2.04, rOff > 0.7 ? 0.082 : 0.048, rOff > 0.7 ? 0.082 : 0.048),
      palette.schoolRailingMaroon,
      palette,
    );
    topRail.position.set(2.84, FLOOR_H + totalRise + rOff, railZ);
    details.add(topRail);
  }

  for (const ex of [2.18, 2.98, 3.78]) {
    const endBal = makeInkedMesh(
      new THREE.BoxGeometry(0.062, 0.92, 0.062),
      palette.schoolRailingMaroon,
      palette,
    );
    endBal.position.set(ex, FLOOR_H + totalRise + 0.46, railZ);
    details.add(endBal);
  }

  return piece;
}

/**
 * 5. AAAA KARAKURA HIGH CLASS 1-3 CLASSROOM (12x8m — Ichigo, Orihime & Rukia!)
 * High-res procedural chalkboard with math/kanji/duty column, textured cork bulletin board,
 * wooden triangle ruler & chalk tray, detailed dais & teacher lectern with open roll-book,
 * twin pleated-curtain aluminum windows with 10-fin olive radiators & copper valves,
 * 9 AAAA steel-frame student desks (with books in cubbies, J-hooks, buckled bags, notebooks) & chairs,
 * animated cream-yellow sliding hallway door, rear 10-column locker bank, and classroom cleaning corner!
 */
function buildKtKarakuraClassroom(palette: SoulSocietyMaterialPalette): BuiltKitPiece {
  const piece = createEmptySchoolPiece('ktIntKarakuraClassroom');
  const { structure, details } = piece.layers;

  addSchoolCutawayShell(piece, palette, 12.0, 8.0, {
    floorMat: palette.hinokiFloor,
    upperMat: palette.karakuraCream,
    lowerMat: palette.schoolSageWall,
    pilasterMat: palette.schoolOliveTrim,
    dadoH: 1.06,
  });

  // AAAA Textured Dark-Emerald Chalkboard (rotated so +Z textured face points +X upright & crisp!)
  const chalkFrame = makeInkedMesh(new THREE.BoxGeometry(0.12, 1.52, 4.56), palette.woodDark, palette);
  chalkFrame.position.set(-5.69, 1.84, -0.2);
  structure.add(chalkFrame);

  const chalkBoard = makeInkedMesh(
    new THREE.BoxGeometry(4.38, 1.38, 0.06),
    palette.schoolChalkboard,
    palette,
    { subtleEdges: true },
  );
  chalkBoard.rotation.y = Math.PI / 2;
  chalkBoard.position.set(-5.64, 1.84, -0.2);
  structure.add(chalkBoard);

  // Full-length aluminum & wood chalk tray with multi-colored chalk sticks & 2-tone felt eraser
  const chalkTray = makeInkedMesh(new THREE.BoxGeometry(0.2, 0.08, 4.5), palette.woodDark, palette);
  chalkTray.position.set(-5.63, 1.1, -0.2);
  const eraserTop = makeInkedMesh(new THREE.BoxGeometry(0.08, 0.04, 0.19), palette.karakuraOrange, palette);
  eraserTop.position.set(-5.57, 1.18, 0.45);
  const eraserFelt = makeInkedMesh(new THREE.BoxGeometry(0.082, 0.025, 0.192), palette.woodDark, palette, {
    noEdges: true,
  });
  eraserFelt.position.set(-5.57, 1.15, 0.45);
  details.add(chalkTray, eraserTop, eraserFelt);

  for (const [cz, cMat] of [
    [-0.55, palette.plaster],
    [-0.36, palette.schoolDoorCream],
    [-0.18, palette.karakuraOrange],
  ] as const) {
    const stick = makeInkedMesh(new THREE.CylinderGeometry(0.012, 0.012, 0.13, 6), cMat, palette, {
      noEdges: true,
    });
    stick.rotation.x = Math.PI / 2;
    stick.position.set(-5.57, 1.152, cz);
    details.add(stick);
  }

  // Hanging wooden classroom geometry ruler mounted beside chalkboard
  const ruler = makeInkedMesh(new THREE.BoxGeometry(0.03, 0.72, 0.08), palette.woodWarm, palette, {
    subtleEdges: true,
  });
  ruler.position.set(-5.67, 1.66, -2.72);
  details.add(ruler);

  // Classroom circular wall clock (with bezel + both hands!) & angled wooden PA intercom speaker
  const clockRim = makeInkedMesh(new THREE.CylinderGeometry(0.25, 0.25, 0.06, 14), palette.woodDark, palette);
  clockRim.rotation.z = Math.PI / 2;
  clockRim.position.set(-5.68, 2.78, -0.2);
  const clockFace = makeInkedMesh(new THREE.CylinderGeometry(0.21, 0.21, 0.075, 14), palette.plaster, palette);
  clockFace.rotation.z = Math.PI / 2;
  clockFace.position.set(-5.67, 2.78, -0.2);
  const handH = makeInkedMesh(new THREE.BoxGeometry(0.03, 0.13, 0.024), palette.huecoObsidian, palette, {
    noEdges: true,
  });
  handH.position.set(-5.63, 2.83, -0.2);
  const handM = makeInkedMesh(new THREE.BoxGeometry(0.03, 0.022, 0.15), palette.huecoObsidian, palette, {
    noEdges: true,
  });
  handM.position.set(-5.63, 2.78, -0.14);
  const paSpeaker = makeInkedMesh(new THREE.BoxGeometry(0.18, 0.36, 0.38), palette.woodWarm, palette);
  paSpeaker.position.set(-5.65, 2.72, -2.58);
  const paGrille = makeInkedMesh(new THREE.BoxGeometry(0.04, 0.26, 0.28), palette.woodDark, palette, {
    noEdges: true,
  });
  paGrille.position.set(-5.55, 2.72, -2.58);
  details.add(clockRim, clockFace, handH, handM, paSpeaker, paGrille);

  // AAAA Textured Cork Bulletin Board with class timetable, cleaning wheel & colored notices!
  const bulletin = makeInkedMesh(
    new THREE.BoxGeometry(1.18, 0.96, 0.05),
    palette.schoolBulletin,
    palette,
  );
  bulletin.rotation.y = Math.PI / 2;
  bulletin.position.set(-5.68, 1.8, 2.76);
  details.add(bulletin);

  // Teacher's wooden podium dais with anti-scuff front edge & multi-part lectern with papers & pointer!
  const podium = makeInkedMesh(new THREE.BoxGeometry(1.22, 0.16, 2.72), palette.woodWarm, palette);
  podium.position.set(-4.72, FLOOR_H + 0.08, -0.2);
  const podiumTrim = makeInkedMesh(new THREE.BoxGeometry(0.06, 0.165, 2.74), palette.woodDark, palette, {
    noEdges: true,
  });
  podiumTrim.position.set(-4.1, FLOOR_H + 0.082, -0.2);
  structure.add(podium, podiumTrim);

  const lecternBody = makeInkedMesh(new THREE.BoxGeometry(0.62, 0.94, 0.92), palette.woodDark, palette);
  lecternBody.position.set(-4.58, FLOOR_H + 0.63, -0.2);
  const lecternTop = makeInkedMesh(new THREE.BoxGeometry(0.72, 0.06, 1.02), palette.woodWarm, palette);
  lecternTop.position.set(-4.56, FLOOR_H + 1.12, -0.2);
  lecternTop.rotation.z = -0.08;
  structure.add(lecternBody, lecternTop);

  const rollBook = makeInkedMesh(new THREE.BoxGeometry(0.3, 0.036, 0.42), palette.karakuraBlue, palette, {
    subtleEdges: true,
  });
  rollBook.position.set(-4.55, FLOOR_H + 1.165, -0.28);
  const chalkBox = makeInkedMesh(new THREE.BoxGeometry(0.14, 0.05, 0.18), palette.plaster, palette, {
    noEdges: true,
  });
  chalkBox.position.set(-4.55, FLOOR_H + 1.175, 0.14);
  details.add(rollBook, chalkBox);

  // Twin continuous aluminum classroom window banks with pleated curtains & 10-fin olive radiators!
  addSchoolAluminumWindow(structure, details, palette, -2.55, 1.88, -3.72, 2.95, 1.38, 0, true, true);
  addSchoolAluminumWindow(structure, details, palette, 1.15, 1.88, -3.72, 2.95, 1.38, 0, true, true);

  // Iconic animated cream-yellow sliding classroom door with steel kick-plate, glass slit & upper transom!
  const doorFrame = makeInkedMesh(new THREE.BoxGeometry(1.32, 2.26, 0.12), palette.woodDark, palette);
  doorFrame.position.set(4.45, FLOOR_H + 1.13, -3.7);
  structure.add(doorFrame);

  const doorVoid = makeInkedMesh(new THREE.BoxGeometry(1.14, 2.12, 0.06), palette.schoolOliveTrim, palette, {
    noEdges: true,
  });
  doorVoid.position.set(4.45, FLOOR_H + 1.08, -3.68);
  structure.add(doorVoid);

  const doorLeaf = new THREE.Group();
  doorLeaf.position.set(4.45, FLOOR_H + 1.08, -3.62);
  details.add(doorLeaf);

  const doorSlab = makeInkedMesh(
    new THREE.BoxGeometry(1.12, 2.1, 0.055),
    palette.schoolDoorCream,
    palette,
    { name: 'Classroom_Sliding_Door' },
  );
  doorLeaf.add(doorSlab);

  const doorKick = makeInkedMesh(
    new THREE.BoxGeometry(1.08, 0.22, 0.062),
    palette.schoolLockerGray,
    palette,
    { noEdges: true },
  );
  doorKick.position.set(0, -0.92, 0);
  doorLeaf.add(doorKick);

  const doorGlassFrame = makeInkedMesh(
    new THREE.BoxGeometry(0.3, 1.2, 0.066),
    palette.woodDark,
    palette,
    { subtleEdges: true },
  );
  doorGlassFrame.position.set(-0.18, 0.22, 0);
  doorLeaf.add(doorGlassFrame);

  const doorGlass = makeInkedMesh(
    new THREE.BoxGeometry(0.24, 1.12, 0.074),
    palette.schoolWindow,
    palette,
    { subtleEdges: true },
  );
  doorGlass.position.set(-0.18, 0.22, 0);
  doorLeaf.add(doorGlass);

  const doorHandle = makeInkedMesh(
    new THREE.BoxGeometry(0.036, 0.24, 0.085),
    palette.metalIron,
    palette,
    { noEdges: true },
  );
  doorHandle.position.set(-0.42, -0.05, 0);
  doorLeaf.add(doorHandle);

  piece.animatedShoji.push({
    mesh: doorLeaf,
    closedX: 4.45,
    openOffsetX: -0.92,
  });

  // Framed multi-pane upper transom window above classroom sliding door
  const doorTransomFrame = makeInkedMesh(new THREE.BoxGeometry(1.3, 0.48, 0.09), palette.schoolDoorCream, palette);
  doorTransomFrame.position.set(4.45, 2.74, -3.7);
  const doorTransom = makeInkedMesh(
    new THREE.BoxGeometry(1.18, 0.36, 0.1),
    palette.schoolWindow,
    palette,
    { subtleEdges: true },
  );
  doorTransom.position.set(4.45, 2.74, -3.69);
  details.add(doorTransomFrame, doorTransom);

  // 3x3 Grid of AAAA student desks & chairs with organic lived-in chair offsets, open notebooks & buckled bags!
  const deskWrap = new THREE.Group();
  deskWrap.position.y = FLOOR_H;
  details.add(deskWrap);

  const bookPalette = [palette.karakuraBlue, palette.karakuraOrange, palette.karakuraTeal, palette.lacquerAccent];
  const bagPalette = [palette.karakuraBlue, palette.woodDark, palette.schoolOliveTrim];
  const chairOffsets = [-0.04, 0.03, -0.02, 0.05, -0.03, 0.04, -0.01, 0.02, -0.04];
  const chairYaws = [0.06, -0.08, 0.04, -0.05, 0.09, -0.04, 0.05, -0.07, 0.03];

  for (let col = 0; col < 3; col++) {
    for (let row = 0; row < 3; row++) {
      const dx = -2.25 + col * 2.15;
      const dz = -2.0 + row * 1.88;
      const idx = col * 3 + row;
      addKtSchoolDeskAndChair(deskWrap, palette, dx, dz, {
        hasTextbook: idx % 2 === 0 || idx === 5,
        hasBag: idx === 0 || idx === 3 || idx === 6 || idx === 7,
        bagMat: bagPalette[idx % bagPalette.length],
        bookMat: bookPalette[idx % bookPalette.length],
        chairSlide: chairOffsets[idx],
        chairYaw: chairYaws[idx],
      });
    }
  }

  // Low rear 10-column AAAA pale-gray steel student lockers along East cutaway wall (+X) with top books & uwabaki!
  addKtSchoolLockerBank(structure, details, palette, 5.42, -0.15, -Math.PI / 2, 10, true);

  // Classroom rear metal trash & recycling wastebins tucked cleanly in back-right corner
  for (const [tz, binMat] of [
    [-3.15, palette.schoolLockerGray],
    [-2.74, palette.karakuraBlue],
  ] as const) {
    const bin = makeInkedMesh(new THREE.BoxGeometry(0.32, 0.44, 0.3), binMat, palette, {
      subtleEdges: true,
    });
    bin.position.set(5.38, FLOOR_H + 0.22, tz);
    details.add(bin);
  }

  return piece;
}

/**
 * 6. AAAA KARAKURA HIGH SCHOOL ROOFTOP (12x8m — Ichigo & Keigo anime hangout!)
 * Weathered expansion-joint concrete deck, raised parapet curb, bolted dusty rust-maroon
 * tubular vertical-picket railings, penthouse bulkhead with roof ladder, olive fire door with
 * vision slit & push-bar, unobstructed blue-rimmed 12:15 clock, bolted exhaust duct with rain hood,
 * twin vibration-mounted AC condensers with fan blades & copper refrigerant pipes,
 * and multi-slat wooden lunch bench with furoshiki bentos, green tea & Ichigo's juice carton!
 */
function buildKtSchoolRooftop(palette: SoulSocietyMaterialPalette): BuiltKitPiece {
  const piece = createEmptySchoolPiece('ktIntSchoolRooftop');
  const { foundation, structure, details, roof } = piece.layers;

  addSchoolFloorSlab(
    foundation,
    palette,
    12.0,
    8.0,
    palette.schoolRooftopConcrete,
    'KT_School_Rooftop_Deck',
    palette.stoneDark,
  );

  // Raised concrete perimeter curb/parapet wall with beveled concrete coping cap
  const curbH = 0.24;
  const curbY = FLOOR_H + curbH / 2;
  const curbs: Array<[number, number, number, number]> = [
    [0, -3.86, 11.96, 0.26],
    [0, 3.86, 11.96, 0.26],
    [-5.86, 0, 0.26, 7.48],
    [5.86, 0, 0.26, 7.48],
  ];
  for (const [cx, cz, cw, cd] of curbs) {
    const curb = makeInkedMesh(new THREE.BoxGeometry(cw, curbH, cd), palette.stone, palette);
    curb.position.set(cx, curbY, cz);
    structure.add(curb);
  }

  // Iconic dusty rust-maroon vertical-picket safety railing with bolted baseplates wrapping all 4 edges
  const railBaseY = FLOOR_H + curbH;
  addRooftopMaroonRailingRun(structure, palette, 0, railBaseY, -3.86, 11.72, 0, 1.18);
  addRooftopMaroonRailingRun(structure, palette, 0, railBaseY, 3.86, 11.72, 0, 1.18);
  addRooftopMaroonRailingRun(structure, palette, -5.86, railBaseY, 0, 7.72, Math.PI / 2, 1.18);
  addRooftopMaroonRailingRun(structure, palette, 5.86, railBaseY, 0, 7.72, Math.PI / 2, 1.18);

  // Concrete rooftop stairwell bulkhead penthouse with concrete base plinth & overhanging roof coping!
  const pentW = 3.25;
  const pentH = 2.92;
  const pentD = 2.72;
  const pentX = -3.65;
  const pentZ = -1.95;

  const pentBase = makeInkedMesh(
    new THREE.BoxGeometry(pentW + 0.14, 0.24, pentD + 0.14),
    palette.stoneDark,
    palette,
  );
  pentBase.position.set(pentX, FLOOR_H + 0.12, pentZ);
  structure.add(pentBase);

  const penthouse = makeInkedMesh(
    new THREE.BoxGeometry(pentW, pentH, pentD),
    palette.karakuraCream,
    palette,
    { name: 'Rooftop_Stairwell_Penthouse' },
  );
  penthouse.position.set(pentX, FLOOR_H + pentH / 2, pentZ);
  structure.add(penthouse);

  const pentRoofCap = makeInkedMesh(
    new THREE.BoxGeometry(pentW + 0.26, 0.24, pentD + 0.26),
    palette.stoneDark,
    palette,
  );
  pentRoofCap.position.set(pentX, FLOOR_H + pentH + 0.12, pentZ);
  roof.add(pentRoofCap);

  // Galvanized steel rooftop maintenance ladder bolted up the East (+X) flank of penthouse
  const ladX = pentX + pentW / 2 + 0.08;
  for (const lz of [-0.22, 0.22]) {
    const rail = makeInkedMesh(
      new THREE.CylinderGeometry(0.022, 0.022, pentH - 0.1, 6),
      palette.metalIron,
      palette,
      { noEdges: true },
    );
    rail.position.set(ladX, FLOOR_H + pentH / 2, pentZ + lz);
    details.add(rail);
  }
  for (let r = 0; r < 7; r++) {
    const rung = makeInkedMesh(
      new THREE.CylinderGeometry(0.015, 0.015, 0.44, 6),
      palette.metalIron,
      palette,
      { noEdges: true },
    );
    rung.rotation.x = Math.PI / 2;
    rung.position.set(ladX, FLOOR_H + 0.36 + r * 0.38, pentZ);
    details.add(rung);
  }

  // Recessed olive-green heavy steel rooftop fire door with wired-glass vision slit, hinges & push-bar!
  const doorX = pentX + 0.56;
  const doorZ = pentZ + pentD / 2;
  const fireDoorFrame = makeInkedMesh(
    new THREE.BoxGeometry(1.16, 2.18, 0.14),
    palette.metalIron,
    palette,
  );
  fireDoorFrame.position.set(doorX, FLOOR_H + 1.09, doorZ + 0.04);
  structure.add(fireDoorFrame);

  const fireDoor = makeInkedMesh(
    new THREE.BoxGeometry(1.0, 2.06, 0.08),
    palette.schoolOliveTrim,
    palette,
    { name: 'Rooftop_Access_Door' },
  );
  fireDoor.position.set(doorX, FLOOR_H + 1.05, doorZ + 0.08);
  details.add(fireDoor);

  const doorVisionSlit = makeInkedMesh(
    new THREE.BoxGeometry(0.18, 0.56, 0.04),
    palette.schoolWindow,
    palette,
    { subtleEdges: true },
  );
  doorVisionSlit.position.set(doorX + 0.22, FLOOR_H + 1.56, doorZ + 0.12);
  const pushBar = makeInkedMesh(
    new THREE.BoxGeometry(0.74, 0.065, 0.08),
    palette.schoolLockerGray,
    palette,
    { noEdges: true },
  );
  pushBar.position.set(doorX, FLOOR_H + 1.02, doorZ + 0.14);
  const doorCanopy = makeInkedMesh(
    new THREE.BoxGeometry(1.36, 0.14, 0.68),
    palette.stone,
    palette,
  );
  doorCanopy.position.set(doorX, FLOOR_H + 2.34, doorZ + 0.32);
  details.add(doorVisionSlit, pushBar, doorCanopy);

  // Unobstructed circular blue-rimmed Karakura High rooftop clock with 12:15 lunchtime hands!
  const clockX = pentX - 0.96;
  const clockY = FLOOR_H + 2.26;
  const clockZ = doorZ + 0.06;
  const clockRim = makeInkedMesh(
    new THREE.CylinderGeometry(0.36, 0.36, 0.12, 16),
    palette.karakuraBlue,
    palette,
  );
  clockRim.rotation.x = Math.PI / 2;
  clockRim.position.set(clockX, clockY, clockZ);
  const clockFace = makeInkedMesh(
    new THREE.CylinderGeometry(0.29, 0.29, 0.14, 16),
    palette.plaster,
    palette,
  );
  clockFace.rotation.x = Math.PI / 2;
  clockFace.position.set(clockX, clockY, clockZ + 0.01);
  const handHour = makeInkedMesh(new THREE.BoxGeometry(0.035, 0.18, 0.03), palette.metalIron, palette, {
    noEdges: true,
  });
  handHour.position.set(clockX, clockY + 0.07, clockZ + 0.085);
  const handMin = makeInkedMesh(new THREE.BoxGeometry(0.16, 0.03, 0.03), palette.metalIron, palette, {
    noEdges: true,
  });
  handMin.position.set(clockX + 0.06, clockY, clockZ + 0.085);
  details.add(clockRim, clockFace, handHour, handMin);

  // Bolted galvanized exhaust plenum box, flanged vent stack & rain hood beside penthouse
  const ductBox = makeInkedMesh(
    new THREE.BoxGeometry(0.94, 0.96, 0.9),
    palette.schoolLockerGray,
    palette,
  );
  ductBox.position.set(-1.18, FLOOR_H + 0.48, -2.55);
  structure.add(ductBox);

  const ductLouver = makeInkedMesh(
    new THREE.BoxGeometry(0.68, 0.56, 0.04),
    palette.metalIron,
    palette,
    { subtleEdges: true },
  );
  ductLouver.position.set(-1.18, FLOOR_H + 0.48, -2.09);
  const ventFlange = makeInkedMesh(
    new THREE.CylinderGeometry(0.22, 0.24, 0.08, 12),
    palette.metalIron,
    palette,
  );
  ventFlange.position.set(-1.18, FLOOR_H + 0.98, -2.55);
  const ventPipe = makeInkedMesh(
    new THREE.CylinderGeometry(0.14, 0.16, 1.56, 12),
    palette.schoolLockerGray,
    palette,
  );
  ventPipe.position.set(-1.18, FLOOR_H + 1.74, -2.55);
  const ventCap = makeInkedMesh(
    new THREE.ConeGeometry(0.28, 0.2, 12),
    palette.metalIron,
    palette,
  );
  ventCap.position.set(-1.18, FLOOR_H + 2.58, -2.55);
  details.add(ductLouver, ventFlange, ventPipe, ventCap);

  // Twin vibration-mounted rooftop AC condenser units with concentric fan blades & copper refrigerant pipes!
  for (const ax of [2.45, 4.15]) {
    for (const fx of [-0.46, 0.46]) {
      const mountBlock = makeInkedMesh(
        new THREE.BoxGeometry(0.14, 0.08, 0.68),
        palette.stoneDark,
        palette,
        { noEdges: true },
      );
      mountBlock.position.set(ax + fx, FLOOR_H + 0.04, -3.12);
      structure.add(mountBlock);
    }

    const unit = makeInkedMesh(
      new THREE.BoxGeometry(1.18, 0.86, 0.62),
      palette.schoolLockerGray,
      palette,
    );
    unit.position.set(ax, FLOOR_H + 0.51, -3.12);
    structure.add(unit);

    const fanShroud = makeInkedMesh(
      new THREE.CylinderGeometry(0.29, 0.29, 0.05, 16),
      palette.metalIron,
      palette,
      { subtleEdges: true },
    );
    fanShroud.rotation.x = Math.PI / 2;
    fanShroud.position.set(ax - 0.18, FLOOR_H + 0.53, -2.8);
    details.add(fanShroud);

    // Crossed fan blades & center spinner hub
    for (const rotZ of [0.3, 1.87]) {
      const blade = makeInkedMesh(
        new THREE.BoxGeometry(0.46, 0.08, 0.03),
        palette.schoolLockerGray,
        palette,
        { noEdges: true },
      );
      blade.rotation.z = rotZ;
      blade.position.set(ax - 0.18, FLOOR_H + 0.53, -2.775);
      details.add(blade);
    }

    // Insulated copper refrigerant conduit curving back into parapet curb
    const pipe = makeInkedMesh(
      new THREE.CylinderGeometry(0.025, 0.025, 0.44, 6),
      palette.woodDark,
      palette,
      { noEdges: true },
    );
    pipe.rotation.x = Math.PI / 2;
    pipe.position.set(ax + 0.52, FLOOR_H + 0.28, -3.55);
    details.add(pipe);
  }

  // Multi-slat weathered cedar & maroon steel rooftop lunch bench (Ichigo, Keigo & Chad's spot!)
  const benchX = 1.65;
  const benchZ = 0.25;
  for (const sz of [-0.18, 0, 0.18]) {
    const plank = makeInkedMesh(new THREE.BoxGeometry(2.38, 0.055, 0.15), palette.woodWarm, palette, {
      subtleEdges: true,
    });
    plank.position.set(benchX, FLOOR_H + 0.46, benchZ + sz);
    structure.add(plank);
  }
  for (const [sy, sz] of [
    [0.72, -0.26],
    [0.89, -0.29],
  ] as const) {
    const backPlank = makeInkedMesh(new THREE.BoxGeometry(2.38, 0.14, 0.055), palette.woodWarm, palette, {
      subtleEdges: true,
    });
    backPlank.position.set(benchX, FLOOR_H + sy, benchZ + sz);
    backPlank.rotation.x = -0.14;
    structure.add(backPlank);
  }

  for (const bx of [-0.95, 0.95]) {
    const leg = makeInkedMesh(
      new THREE.BoxGeometry(0.08, 0.46, 0.52),
      palette.schoolRailingMaroon,
      palette,
    );
    leg.position.set(benchX + bx, FLOOR_H + 0.23, benchZ);
    structure.add(leg);
    const backArm = makeInkedMesh(
      new THREE.BoxGeometry(0.06, 0.52, 0.06),
      palette.schoolRailingMaroon,
      palette,
    );
    backArm.position.set(benchX + bx, FLOOR_H + 0.68, benchZ - 0.26);
    backArm.rotation.x = -0.12;
    structure.add(backArm);
  }

  // Lunchtime 2-tier furoshiki bento boxes, green canned tea & Ichigo's brown chocolate-milk carton with straw!
  const bento1 = makeInkedMesh(
    new THREE.BoxGeometry(0.26, 0.085, 0.18),
    palette.karakuraOrange,
    palette,
    { subtleEdges: true },
  );
  bento1.position.set(benchX - 0.42, FLOOR_H + 0.53, benchZ + 0.04);
  const bentoTie = makeInkedMesh(new THREE.BoxGeometry(0.04, 0.092, 0.19), palette.plaster, palette, {
    noEdges: true,
  });
  bentoTie.position.set(benchX - 0.42, FLOOR_H + 0.53, benchZ + 0.04);
  const bento2 = makeInkedMesh(
    new THREE.BoxGeometry(0.24, 0.085, 0.18),
    palette.karakuraBlue,
    palette,
    { subtleEdges: true },
  );
  bento2.position.set(benchX + 0.34, FLOOR_H + 0.53, benchZ - 0.02);
  const teaCan = makeInkedMesh(
    new THREE.CylinderGeometry(0.032, 0.032, 0.12, 8),
    palette.schoolOliveTrim,
    palette,
    { noEdges: true },
  );
  teaCan.position.set(benchX + 0.56, FLOOR_H + 0.545, benchZ + 0.06);
  const juiceBox = makeInkedMesh(
    new THREE.BoxGeometry(0.08, 0.15, 0.06),
    palette.woodDark,
    palette,
    { subtleEdges: true },
  );
  juiceBox.position.set(benchX - 0.16, FLOOR_H + 0.565, benchZ + 0.08);
  const straw = makeInkedMesh(
    new THREE.CylinderGeometry(0.008, 0.008, 0.09, 5),
    palette.plaster,
    palette,
    { noEdges: true },
  );
  straw.position.set(benchX - 0.16, FLOOR_H + 0.67, benchZ + 0.08);
  straw.rotation.z = 0.25;
  details.add(bento1, bentoTie, bento2, teaCan, juiceBox, straw);

  // Slotted cast-iron rooftop drainage grate flush on concrete floor
  const drain = makeInkedMesh(
    new THREE.BoxGeometry(0.48, 0.024, 0.48),
    palette.metalIron,
    palette,
    { subtleEdges: true },
  );
  drain.position.set(4.6, FLOOR_H + 0.012, 2.45);
  details.add(drain);

  return piece;
}

/**
 * 7. AAAA KARAKURA HIGH SCHOOL INFIRMARY / NURSE'S OFFICE (8x8m)
 * Green linoleum tile floor, pleated-curtain sunlit aluminum window + 10-fin olive radiator,
 * twin spindle-rail hospital recovery beds with folded blue duvets, white sheet cuffs & bedside nightstand,
 * sculpted pleated privacy curtain suspended on chrome rings, glass-front medicine cabinet stocked with
 * colorful bottles, stadiometer height scale, textured Landolt-C vision eye-chart, and nurse's consultation desk + lamp + swivel chair!
 */
function buildKtSchoolNurseOffice(palette: SoulSocietyMaterialPalette): BuiltKitPiece {
  const piece = createEmptySchoolPiece('ktIntSchoolNurseOffice');
  const { structure, details } = piece.layers;

  addSchoolCutawayShell(piece, palette, 8.0, 8.0, {
    floorMat: palette.schoolGreenTile,
    upperMat: palette.plaster,
    lowerMat: palette.schoolSageWall,
    pilasterMat: palette.schoolOliveTrim,
    dadoH: 1.04,
  });

  // Pleated-curtain sunlit school window on back wall + 10-fin olive radiator below
  addSchoolAluminumWindow(structure, details, palette, -1.35, 1.88, -3.72, 2.35, 1.36, 0, true, true);

  // Twin tubular-frame school infirmary recovery beds with spindle headboards, footboards & folded duvets!
  for (const bz of [-1.55, 1.55]) {
    const frame = makeInkedMesh(
      new THREE.BoxGeometry(2.04, 0.12, 0.96),
      palette.schoolLockerGray,
      palette,
    );
    frame.position.set(-2.45, FLOOR_H + 0.4, bz);
    structure.add(frame);

    for (const lx of [-0.96, 0.96]) {
      for (const lz of [-0.44, 0.44]) {
        const leg = makeInkedMesh(
          new THREE.CylinderGeometry(0.024, 0.024, 0.42, 7),
          palette.schoolLockerGray,
          palette,
          { noEdges: true },
        );
        leg.position.set(-2.45 + lx, FLOOR_H + 0.21, bz + lz);
        structure.add(leg);
      }
    }

    // Tubular headboard (-X) & lower footboard (+X) with vertical spindle bars
    for (const [endX, endH] of [
      [-3.44, 0.96],
      [-1.46, 0.68],
    ] as const) {
      const topBar = makeInkedMesh(
        new THREE.CylinderGeometry(0.024, 0.024, 0.94, 7),
        palette.schoolLockerGray,
        palette,
        { subtleEdges: true },
      );
      topBar.rotation.x = Math.PI / 2;
      topBar.position.set(endX, FLOOR_H + endH, bz);
      structure.add(topBar);

      for (const sz of [-0.44, -0.15, 0.15, 0.44]) {
        const spindle = makeInkedMesh(
          new THREE.CylinderGeometry(0.018, 0.018, endH - 0.18, 6),
          palette.schoolLockerGray,
          palette,
          { noEdges: true },
        );
        spindle.position.set(endX, FLOOR_H + 0.18 + (endH - 0.18) / 2, bz + sz);
        structure.add(spindle);
      }
    }

    const mattress = makeInkedMesh(new THREE.BoxGeometry(1.94, 0.18, 0.88), palette.plaster, palette);
    mattress.position.set(-2.45, FLOOR_H + 0.55, bz);
    const blanket = makeInkedMesh(
      new THREE.BoxGeometry(1.3, 0.09, 0.92),
      palette.karakuraBlue,
      palette,
      { subtleEdges: true },
    );
    blanket.position.set(-2.14, FLOOR_H + 0.67, bz);
    const sheetCuff = makeInkedMesh(
      new THREE.BoxGeometry(0.24, 0.098, 0.93),
      palette.plaster,
      palette,
      { noEdges: true },
    );
    sheetCuff.position.set(-2.74, FLOOR_H + 0.672, bz);
    const pillow = makeInkedMesh(
      new THREE.BoxGeometry(0.36, 0.12, 0.58),
      palette.plaster,
      palette,
      { subtleEdges: true },
    );
    pillow.position.set(-3.16, FLOOR_H + 0.7, bz);
    details.add(mattress, blanket, sheetCuff, pillow);
  }

  // Sculpted pleated hanging privacy curtain suspended from grounded chrome stanchions & top rail!
  for (const px of [-3.42, -1.35]) {
    const pole = makeInkedMesh(
      new THREE.CylinderGeometry(0.025, 0.025, 2.18, 7),
      palette.schoolLockerGray,
      palette,
    );
    pole.position.set(px, FLOOR_H + 1.09, 0);
    structure.add(pole);
  }
  const curtainBar = makeInkedMesh(
    new THREE.BoxGeometry(2.14, 0.05, 0.05),
    palette.schoolLockerGray,
    palette,
  );
  curtainBar.position.set(-2.38, FLOOR_H + 2.16, 0);
  structure.add(curtainBar);

  // 6 smooth undulating drapery folds (clean cel-shaded drapery without noisy zebra-stripe outlines!)
  for (let p = 0; p < 6; p++) {
    const px = -3.22 + p * 0.335;
    const pleat = makeInkedMesh(
      new THREE.CylinderGeometry(0.11, 0.12, 1.74, 8),
      palette.karakuraCream,
      palette,
      { noEdges: p > 0 && p < 5, subtleEdges: p === 0 || p === 5 },
    );
    pleat.scale.set(1.45, 1, 0.55);
    pleat.position.set(px, FLOOR_H + 1.28, (p % 2 === 0 ? 1 : -1) * 0.022);
    details.add(pleat);
  }

  // Framed school health-notice board & circular wall clock mounted on West (-X) wall above beds
  const healthBoard = makeInkedMesh(
    new THREE.BoxGeometry(1.06, 0.86, 0.05),
    palette.schoolBulletin,
    palette,
  );
  healthBoard.rotation.y = Math.PI / 2;
  healthBoard.position.set(-3.7, 1.94, 0.05);
  details.add(healthBoard);

  const nurseClockRim = makeInkedMesh(
    new THREE.CylinderGeometry(0.22, 0.22, 0.05, 14),
    palette.schoolOliveTrim,
    palette,
  );
  nurseClockRim.rotation.z = Math.PI / 2;
  nurseClockRim.position.set(-3.7, 2.68, 0.05);
  const nurseClockFace = makeInkedMesh(
    new THREE.CylinderGeometry(0.18, 0.18, 0.065, 14),
    palette.plaster,
    palette,
    { noEdges: true },
  );
  nurseClockFace.rotation.z = Math.PI / 2;
  nurseClockFace.position.set(-3.69, 2.68, 0.05);
  details.add(nurseClockRim, nurseClockFace);

  // Tall glass-front medical supply cabinet stocked with visible amber/teal/white medicine bottles!
  const medCab = makeInkedMesh(new THREE.BoxGeometry(1.4, 2.04, 0.52), palette.plaster, palette);
  medCab.position.set(2.38, FLOOR_H + 1.02, -3.36);
  structure.add(medCab);

  // Lower drawer seams + chrome handles
  for (const dy of [0.28, 0.58]) {
    const drawer = makeInkedMesh(
      new THREE.BoxGeometry(1.24, 0.24, 0.03),
      palette.karakuraCream,
      palette,
      { subtleEdges: true },
    );
    drawer.position.set(2.38, FLOOR_H + dy, -3.09);
    const pull = makeInkedMesh(new THREE.BoxGeometry(0.18, 0.025, 0.035), palette.metalIron, palette, {
      noEdges: true,
    });
    pull.position.set(2.38, FLOOR_H + dy, -3.07);
    details.add(drawer, pull);
  }

  // Upper glass display bay with colored medicine jars visible cleanly through recessed frame
  for (const gx of [-0.31, 0.31]) {
    const cabGlass = makeInkedMesh(
      new THREE.BoxGeometry(0.54, 1.04, 0.03),
      palette.schoolWindow,
      palette,
      { subtleEdges: true },
    );
    cabGlass.position.set(2.38 + gx, FLOOR_H + 1.4, -3.1);
    details.add(cabGlass);

    for (const [by, bMat] of [
      [1.12, palette.karakuraOrange],
      [1.46, palette.karakuraBlue],
    ] as const) {
      const jar = makeInkedMesh(new THREE.CylinderGeometry(0.055, 0.055, 0.16, 7), bMat, palette, {
        noEdges: true,
      });
      jar.position.set(2.38 + gx - 0.1, FLOOR_H + by, -3.075);
      details.add(jar);
    }
  }

  // Classic Japanese school stadiometer height-measurement stand + weight dial scale
  const scaleBase = makeInkedMesh(
    new THREE.BoxGeometry(0.48, 0.1, 0.48),
    palette.schoolLockerGray,
    palette,
  );
  scaleBase.position.set(1.02, FLOOR_H + 0.05, -3.32);
  structure.add(scaleBase);

  const stadPole = makeInkedMesh(
    new THREE.BoxGeometry(0.06, 2.04, 0.06),
    palette.schoolLockerGray,
    palette,
  );
  stadPole.position.set(1.02, FLOOR_H + 1.08, -3.5);
  structure.add(stadPole);

  const stadArm = makeInkedMesh(
    new THREE.BoxGeometry(0.18, 0.04, 0.26),
    palette.karakuraOrange,
    palette,
    { subtleEdges: true },
  );
  stadArm.position.set(1.02, FLOOR_H + 1.82, -3.4);
  details.add(stadArm);

  // AAAA Textured Landolt-C Vision Eye-Chart ("視力検査表") mounted cleanly on back wall!
  const eyeChart = makeInkedMesh(
    new THREE.BoxGeometry(0.58, 0.96, 0.04),
    palette.schoolEyeChart,
    palette,
  );
  eyeChart.position.set(0.32, 1.92, -3.7);
  details.add(eyeChart);

  // Nurse's consultation desk + first-aid Red Cross kit + articulated desk lamp + swivel chair!
  const nurseDeskTop = makeInkedMesh(new THREE.BoxGeometry(1.64, 0.06, 0.82), palette.woodWarm, palette);
  nurseDeskTop.position.set(1.65, FLOOR_H + 0.72, 1.15);
  const deskPedestal = makeInkedMesh(new THREE.BoxGeometry(0.48, 0.7, 0.74), palette.woodWarm, palette);
  deskPedestal.position.set(2.18, FLOOR_H + 0.35, 1.15);
  const deskSideLeg = makeInkedMesh(new THREE.BoxGeometry(0.08, 0.7, 0.74), palette.woodDark, palette);
  deskSideLeg.position.set(0.92, FLOOR_H + 0.35, 1.15);
  structure.add(nurseDeskTop, deskPedestal, deskSideLeg);

  // First-aid Red Cross box + articulated lamp + open medical chart on nurse's desk
  const firstAid = makeInkedMesh(new THREE.BoxGeometry(0.38, 0.22, 0.26), palette.plaster, palette);
  firstAid.position.set(1.22, FLOOR_H + 0.86, 1.02);
  const crossV = makeInkedMesh(new THREE.BoxGeometry(0.05, 0.14, 0.03), palette.vendingRed, palette, {
    noEdges: true,
  });
  crossV.position.set(1.22, FLOOR_H + 0.86, 1.16);
  const crossH = makeInkedMesh(new THREE.BoxGeometry(0.14, 0.05, 0.03), palette.vendingRed, palette, {
    noEdges: true,
  });
  crossH.position.set(1.22, FLOOR_H + 0.86, 1.16);

  const lampBase = makeInkedMesh(new THREE.CylinderGeometry(0.09, 0.1, 0.04, 10), palette.schoolOliveTrim, palette);
  lampBase.position.set(2.18, FLOOR_H + 0.77, 0.92);
  const lampStem = makeInkedMesh(new THREE.CylinderGeometry(0.016, 0.016, 0.38, 6), palette.schoolLockerGray, palette, {
    noEdges: true,
  });
  lampStem.position.set(2.18, FLOOR_H + 0.96, 0.92);
  const lampShade = makeInkedMesh(new THREE.ConeGeometry(0.12, 0.14, 10), palette.schoolOliveTrim, palette);
  lampShade.position.set(2.1, FLOOR_H + 1.12, 0.98);
  lampShade.rotation.z = 0.35;
  details.add(firstAid, crossV, crossH, lampBase, lampStem, lampShade);

  // Rolling nurse's swivel stool behind consultation desk
  const chairBase = makeInkedMesh(new THREE.CylinderGeometry(0.24, 0.26, 0.06, 10), palette.metalIron, palette);
  chairBase.position.set(1.55, FLOOR_H + 0.03, 1.98);
  const chairPost = makeInkedMesh(new THREE.CylinderGeometry(0.03, 0.03, 0.42, 8), palette.schoolLockerGray, palette);
  chairPost.position.set(1.55, FLOOR_H + 0.26, 1.98);
  const chairCushion = makeInkedMesh(new THREE.CylinderGeometry(0.22, 0.22, 0.08, 12), palette.karakuraBlue, palette);
  chairCushion.position.set(1.55, FLOOR_H + 0.48, 1.98);
  structure.add(chairBase, chairPost, chairCushion);

  return piece;
}

/**
 * 8. AAAA KARAKURA HIGH GYMNASIUM & ASSEMBLY STAGE (12x8m)
 * Varnished strip-maple basketball & volleyball court floor texture (`schoolGymCourt`),
 * high clerestory gym windows + wooden wall-bars (Roku-boku) + wall digital scoreboard,
 * crimson velvet pleated assembly stage curtains with gold fringe trim & Karakura crest banner,
 * 2-step wooden stage stairs, principal's podium with microphone,
 * wheeled basketball hoop stanchion with red shooter's-square backboard & woven tapered net,
 * 5-tier PE vaulting box (Tobibako) with blue cushioned landing mat, and open wire rolling ball cage!
 */
function buildKtSchoolGymCourt(palette: SoulSocietyMaterialPalette): BuiltKitPiece {
  const piece = createEmptySchoolPiece('ktIntSchoolGymCourt');
  const { structure, details } = piece.layers;

  addSchoolCutawayShell(piece, palette, 12.0, 8.0, {
    floorMat: palette.schoolGymCourt,
    upperMat: palette.karakuraCream,
    lowerMat: palette.schoolSageWall,
    pilasterMat: palette.schoolOliveTrim,
    dadoH: 1.48,
  });

  // High gymnasium clerestory windows along back (-Z) wall
  for (const wx of [-2.0, 1.6, 4.3]) {
    addSchoolAluminumWindow(structure, details, palette, wx, 2.26, -3.72, 2.1, 0.9, 0, false, false);
  }

  // Wall-mounted digital gymnasium scoreboard between clerestory windows
  const scoreBoard = makeInkedMesh(
    new THREE.BoxGeometry(1.36, 0.64, 0.1),
    palette.huecoObsidian,
    palette,
  );
  scoreBoard.position.set(-0.2, 2.26, -3.69);
  const scoreHome = makeInkedMesh(new THREE.BoxGeometry(0.36, 0.28, 0.03), palette.vendingRed, palette, {
    noEdges: true,
  });
  scoreHome.position.set(-0.56, 2.22, -3.63);
  const scoreGuest = makeInkedMesh(new THREE.BoxGeometry(0.36, 0.28, 0.03), palette.karakuraOrange, palette, {
    noEdges: true,
  });
  scoreGuest.position.set(0.16, 2.22, -3.63);
  const scoreClock = makeInkedMesh(new THREE.BoxGeometry(0.28, 0.14, 0.03), palette.lanternGlow, palette, {
    noEdges: true,
  });
  scoreClock.position.set(-0.2, 2.42, -3.63);
  details.add(scoreBoard, scoreHome, scoreGuest, scoreClock);

  // Classic Japanese wooden gymnastics wall-bars (Roku-boku) along back wall
  for (const sx of [2.42, 3.32]) {
    const stile = makeInkedMesh(new THREE.BoxGeometry(0.06, 2.15, 0.14), palette.woodWarm, palette);
    stile.position.set(sx, FLOOR_H + 1.075, -3.64);
    structure.add(stile);
  }
  for (let r = 0; r < 8; r++) {
    const rung = makeInkedMesh(new THREE.CylinderGeometry(0.018, 0.018, 0.9, 6), palette.woodDark, palette, {
      noEdges: true,
    });
    rung.rotation.z = Math.PI / 2;
    rung.position.set(2.87, FLOOR_H + 0.32 + r * 0.24, -3.6);
    details.add(rung);
  }

  // Raised wooden school assembly stage on West (-X) end with front wood skirt & 2-step stairs!
  const stageDeck = makeInkedMesh(
    new THREE.BoxGeometry(2.58, 0.62, 6.96),
    palette.woodWarm,
    palette,
  );
  stageDeck.position.set(-4.35, FLOOR_H + 0.31, 0.05);
  const stageSkirt = makeInkedMesh(
    new THREE.BoxGeometry(0.06, 0.56, 6.96),
    palette.woodDark,
    palette,
    { subtleEdges: true },
  );
  stageSkirt.position.set(-3.06, FLOOR_H + 0.28, 0.05);
  structure.add(stageDeck, stageSkirt);

  // 2-step wooden stage stairs with dark anti-slip nosing
  for (const [stX, stH] of [
    [-2.92, 0.42],
    [-2.58, 0.21],
  ] as const) {
    const st = makeInkedMesh(new THREE.BoxGeometry(0.36, stH, 1.48), palette.woodDark, palette);
    st.position.set(stX, FLOOR_H + stH / 2, 2.15);
    structure.add(st);
  }

  // Sculpted PLEATED deep burgundy velvet proscenium stage drapes & gold-trimmed overhead valance!
  const valance = makeInkedMesh(
    new THREE.BoxGeometry(0.24, 0.44, 6.96),
    palette.schoolRailingMaroon,
    palette,
  );
  valance.position.set(-3.16, 2.86, 0.05);
  const valanceTrim = makeInkedMesh(
    new THREE.BoxGeometry(0.26, 0.07, 6.98),
    palette.metalGold,
    palette,
    { noEdges: true },
  );
  valanceTrim.position.set(-3.16, 2.61, 0.05);
  structure.add(valance, valanceTrim);

  for (const baseZ of [-3.18, 3.28]) {
    for (let f = -1; f <= 1; f++) {
      const drapeFold = makeInkedMesh(
        new THREE.CylinderGeometry(0.14, 0.16, 2.28, 8),
        palette.schoolRailingMaroon,
        palette,
        { subtleEdges: f !== 0, noEdges: f === 0 },
      );
      drapeFold.position.set(-3.16, FLOOR_H + 0.62 + 1.14, baseZ + f * 0.22);
      structure.add(drapeFold);
    }
  }

  // Framed Karakura High School crest banner positioned cleanly below valance on stage back wall!
  const crestFrame = makeInkedMesh(new THREE.BoxGeometry(0.08, 0.92, 1.62), palette.woodDark, palette);
  crestFrame.position.set(-5.68, 1.78, 0.05);
  const crestCloth = makeInkedMesh(new THREE.BoxGeometry(0.1, 0.8, 1.48), palette.karakuraBlue, palette);
  crestCloth.position.set(-5.66, 1.78, 0.05);
  const crestEmblem = makeInkedMesh(new THREE.CylinderGeometry(0.22, 0.22, 0.04, 12), palette.metalGold, palette);
  crestEmblem.rotation.z = Math.PI / 2;
  crestEmblem.position.set(-5.6, 1.78, 0.05);
  details.add(crestFrame, crestCloth, crestEmblem);

  // Principal's wooden assembly podium with gooseneck microphone on stage
  const stagePodium = makeInkedMesh(
    new THREE.BoxGeometry(0.62, 1.02, 0.88),
    palette.woodDark,
    palette,
  );
  stagePodium.position.set(-3.95, FLOOR_H + 0.62 + 0.51, 0.05);
  const micStem = makeInkedMesh(
    new THREE.CylinderGeometry(0.012, 0.012, 0.26, 6),
    palette.metalIron,
    palette,
    { noEdges: true },
  );
  micStem.position.set(-3.78, FLOOR_H + 0.62 + 1.14, 0.05);
  details.add(stagePodium, micStem);

  // AAAA Basketball Hoop Stanchion with padded base, diagonal strut, shooter's-square backboard & woven net!
  const hoopBase = makeInkedMesh(
    new THREE.BoxGeometry(0.84, 0.54, 1.02),
    palette.karakuraBlue,
    palette,
  );
  hoopBase.position.set(5.12, FLOOR_H + 0.27, 0.1);
  structure.add(hoopBase);

  const hoopPole = makeInkedMesh(
    new THREE.BoxGeometry(0.18, 2.74, 0.18),
    palette.schoolLockerGray,
    palette,
  );
  hoopPole.position.set(5.12, FLOOR_H + 1.72, 0.1);
  structure.add(hoopPole);

  const hoopArm = makeInkedMesh(
    new THREE.BoxGeometry(0.76, 0.13, 0.15),
    palette.schoolLockerGray,
    palette,
  );
  hoopArm.position.set(4.8, FLOOR_H + 2.94, 0.1);
  structure.add(hoopArm);

  const hoopBrace = makeInkedMesh(
    new THREE.BoxGeometry(0.72, 0.07, 0.07),
    palette.metalIron,
    palette,
  );
  hoopBrace.position.set(4.86, FLOOR_H + 2.66, 0.1);
  hoopBrace.rotation.z = -0.65;
  structure.add(hoopBrace);

  // Tempered glass backboard with crisp white perimeter border & red shooter's square!
  const backboardBorder = makeInkedMesh(
    new THREE.BoxGeometry(0.06, 0.98, 1.52),
    palette.plaster,
    palette,
  );
  backboardBorder.position.set(4.42, FLOOR_H + 3.04, 0.1);
  const backboardGlass = makeInkedMesh(
    new THREE.BoxGeometry(0.072, 0.86, 1.38),
    palette.schoolWindow,
    palette,
    { subtleEdges: true },
  );
  backboardGlass.position.set(4.42, FLOOR_H + 3.04, 0.1);
  const shooterSquare = makeInkedMesh(
    new THREE.BoxGeometry(0.08, 0.34, 0.48),
    palette.vendingRed,
    palette,
    { noEdges: true },
  );
  shooterSquare.position.set(4.42, FLOOR_H + 2.92, 0.1);
  const shooterInner = makeInkedMesh(
    new THREE.BoxGeometry(0.086, 0.26, 0.38),
    palette.schoolWindow,
    palette,
    { noEdges: true },
  );
  shooterInner.position.set(4.42, FLOOR_H + 2.92, 0.1);
  details.add(backboardBorder, backboardGlass, shooterSquare, shooterInner);

  const rim = makeInkedMesh(
    new THREE.TorusGeometry(0.22, 0.026, 7, 16),
    palette.karakuraOrange,
    palette,
    { noEdges: true },
  );
  rim.rotation.x = Math.PI / 2;
  rim.position.set(4.16, FLOOR_H + 2.74, 0.1);
  // Tapered white woven basketball net with crisp dark cord lattice hanging from the orange rim!
  const net = makeInkedMesh(
    new THREE.CylinderGeometry(0.21, 0.125, 0.38, 12, 1, false),
    palette.plaster,
    palette,
  );
  net.position.set(4.16, FLOOR_H + 2.55, 0.1);
  details.add(rim, net);

  for (let c = 0; c < 6; c++) {
    const a = (c / 6) * Math.PI * 2;
    const cord = makeInkedMesh(
      new THREE.CylinderGeometry(0.008, 0.008, 0.39, 5),
      palette.woodDark,
      palette,
      { noEdges: true },
    );
    cord.position.set(4.16 + Math.cos(a) * 0.168, FLOOR_H + 2.55, 0.1 + Math.sin(a) * 0.168);
    cord.rotation.z = Math.cos(a) * 0.21;
    cord.rotation.x = -Math.sin(a) * 0.21;
    details.add(cord);
  }

  // Iconic 5-tier Japanese PE wooden vaulting box (Tobibako) + springboard + cushioned blue landing mat!
  for (let tier = 0; tier < 5; tier++) {
    const w = 0.88 - tier * 0.07;
    const d = 1.08 - tier * 0.06;
    const boxTier = makeInkedMesh(
      new THREE.BoxGeometry(w, 0.18, d),
      tier === 4 ? palette.karakuraCream : palette.woodWarm,
      palette,
      { subtleEdges: true },
    );
    boxTier.position.set(0.35, FLOOR_H + 0.09 + tier * 0.18, -2.55);
    structure.add(boxTier);
  }
  const landingMat = makeInkedMesh(
    new THREE.BoxGeometry(1.48, 0.12, 1.12),
    palette.karakuraBlue,
    palette,
    { subtleEdges: true },
  );
  landingMat.position.set(1.62, FLOOR_H + 0.06, -2.55);
  structure.add(landingMat);

  // Open steel-frame rolling basketball equipment cage filled with visible basketballs & volleyballs!
  const cageX = -1.65;
  const cageZ = -2.85;
  const cageBot = makeInkedMesh(new THREE.BoxGeometry(0.96, 0.08, 0.76), palette.schoolLockerGray, palette);
  cageBot.position.set(cageX, FLOOR_H + 0.04, cageZ);
  structure.add(cageBot);

  for (const cx of [-0.45, 0.45]) {
    for (const cz of [-0.35, 0.35]) {
      const post = makeInkedMesh(new THREE.BoxGeometry(0.05, 0.72, 0.05), palette.schoolLockerGray, palette);
      post.position.set(cageX + cx, FLOOR_H + 0.4, cageZ + cz);
      structure.add(post);
    }
  }
  for (const ry of [0.38, 0.72]) {
    for (const cz of [-0.35, 0.35]) {
      const rail = makeInkedMesh(new THREE.BoxGeometry(0.95, 0.04, 0.04), palette.schoolLockerGray, palette, {
        noEdges: true,
      });
      rail.position.set(cageX, FLOOR_H + ry, cageZ + cz);
      structure.add(rail);
    }
    for (const cx of [-0.45, 0.45]) {
      const sRail = makeInkedMesh(new THREE.BoxGeometry(0.04, 0.04, 0.74), palette.schoolLockerGray, palette, {
        noEdges: true,
      });
      sRail.position.set(cageX + cx, FLOOR_H + ry, cageZ);
      structure.add(sRail);
    }
  }

  for (const [bx, by, bz, bMat] of [
    [-1.88, 0.22, -2.98, palette.karakuraOrange],
    [-1.44, 0.22, -2.74, palette.karakuraOrange],
    [-1.66, 0.22, -2.86, palette.plaster],
    [-1.82, 0.46, -2.76, palette.karakuraOrange],
    [-1.48, 0.46, -2.94, palette.plaster],
    [-1.66, 0.66, -2.85, palette.karakuraOrange],
  ] as const) {
    const ball = makeInkedMesh(new THREE.SphereGeometry(0.135, 10, 8), bMat, palette, {
      subtleEdges: true,
    });
    ball.position.set(bx, FLOOR_H + by, bz);
    details.add(ball);
  }

  return piece;
}

export function isKarakuraSchoolInteriorPiece(
  pieceId: KarakuraInteriorPieceId,
): pieceId is KarakuraSchoolInteriorPieceId {
  return (
    pieceId === 'ktIntSchoolWindowWall' ||
    pieceId === 'ktIntSchoolHallway' ||
    pieceId === 'ktIntSchoolLockerHall' ||
    pieceId === 'ktIntSchoolStairwell' ||
    pieceId === 'ktIntKarakuraClassroom' ||
    pieceId === 'ktIntSchoolRooftop' ||
    pieceId === 'ktIntSchoolNurseOffice' ||
    pieceId === 'ktIntSchoolGymCourt'
  );
}

export function buildKarakuraSchoolInteriorPiece(
  pieceId: KarakuraSchoolInteriorPieceId,
  palette: SoulSocietyMaterialPalette,
): BuiltKitPiece {
  switch (pieceId) {
    case 'ktIntSchoolWindowWall':
      return buildKtSchoolWindowWall(palette);
    case 'ktIntSchoolHallway':
      return buildKtSchoolHallway(palette);
    case 'ktIntSchoolLockerHall':
      return buildKtSchoolLockerHall(palette);
    case 'ktIntSchoolStairwell':
      return buildKtSchoolStairwell(palette);
    case 'ktIntKarakuraClassroom':
      return buildKtKarakuraClassroom(palette);
    case 'ktIntSchoolRooftop':
      return buildKtSchoolRooftop(palette);
    case 'ktIntSchoolNurseOffice':
      return buildKtSchoolNurseOffice(palette);
    case 'ktIntSchoolGymCourt':
      return buildKtSchoolGymCourt(palette);
  }
}
