import * as THREE from 'three';
import { HuecoMundoInteriorPieceId, KIT_PIECE_MAP } from './kitSpecs';
import { SoulSocietyMaterialPalette } from './mangaMaterials';
import { BuiltKitPiece } from './buildKitPieces';
import { makeInkedMesh } from './geometryHelpers';

const WALL_H = 4.0;
const FLOOR_H = 0.18;
const WALL_D = 0.36; // flush ±0.18m Las Noches monolithic alabaster wall thickness

function createEmptyHmInteriorPiece(pieceId: HuecoMundoInteriorPieceId): BuiltKitPiece {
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
 * Adds a grounded Las Noches monolithic floor slab (y = 0..FLOOR_H=0.18m)
 * with obsidian subfloor base and polished alabaster / inlaid top deck.
 */
function addHmFloorSlab(
  parent: THREE.Group,
  palette: SoulSocietyMaterialPalette,
  w: number,
  d: number,
  topMat: THREE.MeshStandardMaterial,
  name: string,
  subMat: THREE.MeshStandardMaterial = palette.huecoObsidian,
): void {
  const sub = makeInkedMesh(new THREE.BoxGeometry(w, 0.12, d), subMat, palette, {
    name: `${name}_Subfloor`,
    subtleEdges: true,
  });
  sub.position.y = 0.06;
  parent.add(sub);

  const top = makeInkedMesh(
    new THREE.BoxGeometry(Math.max(0.4, w - 0.08), 0.06, Math.max(0.4, d - 0.08)),
    topMat,
    palette,
    { name, subtleEdges: true },
  );
  top.position.y = 0.15;
  parent.add(top);
}

/**
 * Adds a signature Las Noches white alabaster monolithic interior wall run along local X
 * (width `len`, height `WALL_H = 4.0m`, depth `WALL_D = 0.36m`).
 * Enforces zero coplanar Z-fighting:
 * - Vertical obsidian-trimmed pilasters have full depth WALL_D = 0.36, height 0..3.80
 * - Horizontal base plinth & dado rails have recessed depth railD = 0.32
 * - Recessed alabaster monolithic wall core has depth 0.26
 * - Crown cornice rests cleanly ON TOP of pilasters at y = 3.80..4.00
 */
function addHmAlabasterWallRun(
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
    reishiAccents?: boolean;
    baseY?: number;
  } = {},
): void {
  const group = new THREE.Group();
  group.position.set(cx, 0, cz);
  group.rotation.y = rotY;
  structure.add(group);

  const detGroup = new THREE.Group();
  detGroup.position.set(cx, 0, cz);
  detGroup.rotation.y = rotY;
  details.add(detGroup);

  const roofGroup = new THREE.Group();
  roofGroup.position.set(cx, 0, cz);
  roofGroup.rotation.y = rotY;
  roof.add(roofGroup);

  const railD = WALL_D - 0.04; // 0.32m recessed inside 0.36m pilasters
  const wallMat = options.wallMat ?? palette.huecoAlabaster;
  const baseY = options.baseY ?? 0;
  const withEnds = options.withEndPosts ?? true;
  const hasNegPost = withEnds && !options.skipNegEndPost;
  const hasPosPost = withEnds && !options.skipPosEndPost;
  const insetNeg = hasNegPost ? 0.012 : 0;
  const insetPos = hasPosPost ? 0.012 : 0;
  const infillLen = Math.max(0.2, len - insetNeg - insetPos);
  const infillX = (insetNeg - insetPos) * 0.5;

  // Grounded obsidian monolithic plinth (y = baseY..0.28)
  const plinthH = Math.max(0.08, 0.28 - baseY);
  const plinth = makeInkedMesh(new THREE.BoxGeometry(infillLen, plinthH, railD), palette.huecoObsidian, palette);
  plinth.position.set(infillX, baseY + plinthH * 0.5, 0);
  group.add(plinth);

  // Lower cool alabaster wainscot band (y = 0.28..1.04)
  const lowerBand = makeInkedMesh(
    new THREE.BoxGeometry(infillLen, 0.76, 0.28),
    palette.huecoAlabasterShade,
    palette,
  );
  lowerBand.position.set(infillX, 0.66, 0);
  group.add(lowerBand);

  // Mid obsidian architectural datum rail (y = 1.04..1.14)
  const dadoRail = makeInkedMesh(new THREE.BoxGeometry(infillLen, 0.1, railD), palette.huecoObsidian, palette);
  dadoRail.position.set(infillX, 1.09, 0);
  group.add(dadoRail);

  // Main upper monolithic white alabaster wall body (y = 1.14..3.52)
  const mainBody = makeInkedMesh(new THREE.BoxGeometry(infillLen, 2.38, 0.26), wallMat, palette);
  mainBody.position.set(infillX, 2.33, 0);
  group.add(mainBody);

  // Upper recessed frieze channel (y = 3.52..3.794, tucked 6mm below crown underside)
  const upperFrieze = makeInkedMesh(
    new THREE.BoxGeometry(infillLen, 0.274, 0.3),
    palette.huecoAlabasterShade,
    palette,
  );
  upperFrieze.position.set(infillX, 3.52 + 0.137, 0);
  group.add(upperFrieze);

  // Flush monolithic crown cornice resting cleanly on top of pilasters (y = 3.80..4.00)
  const crown = makeInkedMesh(
    new THREE.BoxGeometry(len, 0.2, WALL_D),
    palette.huecoAlabaster,
    palette,
    { name: 'HM_Wall_Crown' },
  );
  crown.position.y = WALL_H - 0.1;
  roofGroup.add(crown);

  // Proud vertical pilasters (span y = baseY..3.80, full depth WALL_D = 0.36)
  const postW = 0.22;
  const postH = WALL_H - 0.2 - baseY;
  const bayCount = Math.max(1, Math.round(len / 2.0));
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

    const pilaster = makeInkedMesh(
      new THREE.BoxGeometry(postW, postH, WALL_D),
      palette.huecoAlabaster,
      palette,
    );
    pilaster.position.set(px, baseY + postH * 0.5, 0);
    group.add(pilaster);

    // Subtle proud obsidian accent strip embedded 2mm into pilaster face (never coplanar with z=±0.18 stem joints)
    for (const side of [-1, 1]) {
      const trim = makeInkedMesh(
        new THREE.BoxGeometry(0.06, 2.34, 0.02),
        palette.huecoObsidian,
        palette,
        { subtleEdges: true },
      );
      trim.position.set(px, 2.33, side * (WALL_D / 2 + 0.008));
      detGroup.add(trim);
    }
  }

  // Optional glowing vertical Reishi cyan light slits centered in each bay
  if (options.reishiAccents ?? true) {
    for (let i = 0; i < bayCount; i++) {
      const bx = -len / 2 + (len / bayCount) * (i + 0.5);
      for (const side of [-1, 1]) {
        const bezel = makeInkedMesh(
          new THREE.BoxGeometry(0.14, 1.88, 0.03),
          palette.huecoObsidian,
          palette,
          { subtleEdges: true },
        );
        bezel.position.set(bx, 2.34, side * 0.145);
        detGroup.add(bezel);

        const slit = makeInkedMesh(
          new THREE.BoxGeometry(0.06, 1.72, 0.02),
          palette.huecoReishiCyan,
          palette,
          { noEdges: true },
        );
        slit.position.set(bx, 2.34, side * 0.165);
        detGroup.add(slit);
      }
    }
  }
}

/**
 * Adds a Las Noches hollow-pocket double sliding blast door wall (4.0m wide, 4.0m tall, 0.36m deep).
 * Twin armored alabaster-and-obsidian blast door leaves retract completely INSIDE the hollow
 * cheek pockets (spanning x = -1.72..+1.72 when open, well inside ±2.00m).
 */
function addHmHollowBlastDoorWall(
  piece: BuiltKitPiece,
  palette: SoulSocietyMaterialPalette,
  cx: number,
  cz: number,
  rotY = 0,
  options: {
    isLabGlass?: boolean;
    accentMat?: THREE.MeshStandardMaterial;
  } = {},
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

  const accentMat = options.accentMat ?? palette.huecoReishiCyan;

  // Grounded threshold track spanning cleanly between outer monolith pilasters (-1.78..+1.78)
  const sill = makeInkedMesh(new THREE.BoxGeometry(3.56, FLOOR_H, WALL_D - 0.04), palette.huecoObsidian, palette);
  sill.position.y = FLOOR_H / 2;
  sGrp.add(sill);

  const trackLine = makeInkedMesh(new THREE.BoxGeometry(3.56, 0.02, 0.05), accentMat, palette, {
    noEdges: true,
  });
  trackLine.position.y = FLOOR_H + 0.01;
  dGrp.add(trackLine);

  // Outer end monolith pilasters (x = ±1.89, w = 0.22, spanning ±1.78..±2.00, height 0..3.80)
  for (const side of [-1, 1]) {
    const endPost = makeInkedMesh(
      new THREE.BoxGeometry(0.22, WALL_H - 0.2, WALL_D),
      palette.huecoAlabaster,
      palette,
    );
    endPost.position.set(side * 1.89, (WALL_H - 0.2) / 2, 0);
    sGrp.add(endPost);
  }

  // Hollow cheek pocket bulkheads (strictly inside x = ±0.88..±1.78, width 0.88, center ±1.33)
  // Front & back cheek plates at z = ±0.13 (thickness 0.06) leave clean 0.20m hollow slot at z = -0.10..+0.10
  for (const side of [-1, 1]) {
    for (const faceZ of [-1, 1]) {
      const cheek = makeInkedMesh(
        new THREE.BoxGeometry(0.88, 2.74, 0.06),
        palette.huecoAlabaster,
        palette,
      );
      cheek.position.set(side * 1.33, FLOOR_H + 1.37, faceZ * 0.13);
      sGrp.add(cheek);

      // Obsidian dado strip mounted cleanly on outer face of cheek wall (never crossing door slot)
      const dado = makeInkedMesh(
        new THREE.BoxGeometry(0.84, 0.12, 0.025),
        palette.huecoObsidian,
        palette,
        { subtleEdges: true },
      );
      dado.position.set(side * 1.33, 1.09, faceZ * 0.168);
      dGrp.add(dado);

      // Vertical Reishi light strip on outer face of pocket bulkhead
      const strip = makeInkedMesh(
        new THREE.BoxGeometry(0.05, 1.48, 0.02),
        accentMat,
        palette,
        { noEdges: true },
      );
      strip.position.set(side * 1.33, 1.98, faceZ * 0.168);
      dGrp.add(strip);

      // Inner portal split-jamb trim at x = ±0.86 (z = ±0.135, clear of door slot)
      const jamb = makeInkedMesh(
        new THREE.BoxGeometry(0.08, 2.74, 0.08),
        palette.huecoObsidian,
        palette,
      );
      jamb.position.set(side * 0.86, FLOOR_H + 1.37, faceZ * 0.135);
      sGrp.add(jamb);
    }
  }

  // Solid upper transom header above obsidian lintel (y = 3.03..3.794, spans x = -1.78..+1.78)
  const transom = makeInkedMesh(
    new THREE.BoxGeometry(3.56, 0.764, WALL_D - 0.04),
    palette.huecoAlabasterShade,
    palette,
  );
  transom.position.y = 3.03 + 0.382;
  sGrp.add(transom);

  // Obsidian header lintel cleanly beneath transom (y = 2.89..3.03)
  const headerBar = makeInkedMesh(
    new THREE.BoxGeometry(3.56, 0.14, WALL_D - 0.02),
    palette.huecoObsidian,
    palette,
  );
  headerBar.position.y = 2.96;
  sGrp.add(headerBar);

  for (const faceZ of [-1, 1]) {
    const crestBar = makeInkedMesh(
      new THREE.BoxGeometry(1.42, 0.08, 0.03),
      accentMat,
      palette,
      { noEdges: true },
    );
    crestBar.position.set(0, 3.36, faceZ * 0.175);
    dGrp.add(crestBar);
  }

  // Flush crown cornice (y = 3.80..4.00)
  const crown = makeInkedMesh(new THREE.BoxGeometry(4.0, 0.2, WALL_D), palette.huecoAlabaster, palette);
  crown.position.y = WALL_H - 0.1;
  rGrp.add(crown);

  // Twin animated blast door leaves inside hollow slot (z = 0, thickness 0.08, w = 0.86, h = 2.68)
  // Closed: x = ±0.43 (spans -0.86..+0.86). Open: slide ±0.84 -> x = ±1.27 (spans ±0.84..±1.70 inside ±1.78 pocket!)
  for (const side of [-1, 1]) {
    const leaf = new THREE.Group();
    leaf.position.set(side * 0.43, FLOOR_H + 1.36, 0);
    sGrp.add(leaf);

    const panelMat = options.isLabGlass ? palette.huecoQuartz : palette.huecoAlabaster;
    const frameW = 0.85;
    const frameH = 2.68;

    if (options.isLabGlass) {
      // Bio-containment reinforced obsidian frame with translucent-look Reishi quartz core
      const topR = makeInkedMesh(new THREE.BoxGeometry(frameW, 0.24, 0.08), palette.huecoObsidian, palette);
      topR.position.y = frameH / 2 - 0.12;
      const botR = makeInkedMesh(new THREE.BoxGeometry(frameW, 0.56, 0.08), palette.huecoObsidian, palette);
      botR.position.y = -frameH / 2 + 0.28;
      const lStile = makeInkedMesh(new THREE.BoxGeometry(0.11, frameH - 0.8, 0.08), palette.huecoObsidian, palette);
      lStile.position.set(-frameW / 2 + 0.055, 0.16, 0);
      const rStile = makeInkedMesh(new THREE.BoxGeometry(0.11, frameH - 0.8, 0.08), palette.huecoObsidian, palette);
      rStile.position.set(frameW / 2 - 0.055, 0.16, 0);
      const glassPane = makeInkedMesh(
        new THREE.BoxGeometry(frameW - 0.22, frameH - 0.8, 0.04),
        panelMat,
        palette,
        { subtleEdges: true },
      );
      glassPane.position.y = 0.16;
      leaf.add(topR, botR, lStile, rStile, glassPane);
    } else {
      // Iconic monolithic Las Noches white armored blast door butt-jointed cleanly against obsidian meeting trim
      const slabW = frameW - 0.08;
      const slab = makeInkedMesh(new THREE.BoxGeometry(slabW, frameH, 0.08), panelMat, palette);
      slab.position.x = side * 0.04;
      leaf.add(slab);

      const meetTrim = makeInkedMesh(
        new THREE.BoxGeometry(0.08, frameH, 0.095),
        palette.huecoObsidian,
        palette,
      );
      meetTrim.position.x = -side * (frameW / 2 - 0.04);
      leaf.add(meetTrim);

      for (const faceZ of [-1, 1]) {
        const vBar = makeInkedMesh(
          new THREE.BoxGeometry(0.06, frameH - 0.5, 0.015),
          accentMat,
          palette,
          { noEdges: true },
        );
        vBar.position.set(-side * 0.22, 0.06, faceZ * 0.046);
        leaf.add(vBar);

        const hMid = makeInkedMesh(
          new THREE.BoxGeometry(frameW - 0.14, 0.12, 0.016),
          palette.huecoObsidian,
          palette,
          { subtleEdges: true },
        );
        hMid.position.set(0, -0.35, faceZ * 0.056);
        leaf.add(hMid);
      }
    }

    piece.animatedShoji.push({
      mesh: leaf,
      closedX: side * 0.43,
      openOffsetX: side * 0.84,
    });
  }
}

/**
 * Adds a tall Las Noches pointed Gothic-monolithic arch frame spanning width `spanW`
 * (centered at cx, cz, rotated rotY), grounded on twin plinths and topped flush at WALL_H.
 */
function addHmPointedArchRib(
  structure: THREE.Group,
  roof: THREE.Group,
  palette: SoulSocietyMaterialPalette,
  spanW: number,
  cx: number,
  cz: number,
  rotY = 0,
  pillarW = 0.34,
  depth = 0.36,
): void {
  const sGrp = new THREE.Group();
  sGrp.position.set(cx, 0, cz);
  sGrp.rotation.y = rotY;
  structure.add(sGrp);

  const rGrp = new THREE.Group();
  rGrp.position.set(cx, 0, cz);
  rGrp.rotation.y = rotY;
  roof.add(rGrp);

  const halfSpan = spanW / 2 - pillarW / 2;

  for (const side of [-1, 1]) {
    const plinth = makeInkedMesh(
      new THREE.BoxGeometry(pillarW + 0.08, 0.32, depth + 0.06),
      palette.huecoObsidian,
      palette,
    );
    plinth.position.set(side * halfSpan, 0.16, 0);
    sGrp.add(plinth);

    const col = makeInkedMesh(
      new THREE.BoxGeometry(pillarW, WALL_H - 0.56, depth),
      palette.huecoAlabaster,
      palette,
    );
    col.position.set(side * halfSpan, 0.32 + (WALL_H - 0.56) / 2, 0);
    sGrp.add(col);

    // Pointed arch haunch spandrels angled cleanly into the top tie beam
    const haunch = makeInkedMesh(
      new THREE.BoxGeometry(spanW * 0.36, 0.24, depth - 0.04),
      palette.huecoAlabasterShade,
      palette,
    );
    haunch.position.set(side * (spanW * 0.24), WALL_H - 0.52, 0);
    haunch.rotation.z = -side * 0.38;
    sGrp.add(haunch);
  }

  // Top tie beam resting cleanly on both pillars (y = WALL_H - 0.24 .. WALL_H)
  const topBeam = makeInkedMesh(
    new THREE.BoxGeometry(spanW, 0.24, depth),
    palette.huecoAlabaster,
    palette,
  );
  topBeam.position.y = WALL_H - 0.12;
  rGrp.add(topBeam);

  // Obsidian keystone diamond at arch crown
  const keystone = makeInkedMesh(
    new THREE.BoxGeometry(0.28, 0.28, depth + 0.04),
    palette.huecoObsidian,
    palette,
  );
  keystone.position.y = WALL_H - 0.28;
  keystone.rotation.z = Math.PI / 4;
  rGrp.add(keystone);
}

/**
 * Adds a cutaway Las Noches room shell (12x8m or 8x8m):
 * - Flush grounded alabaster & obsidian floor slab
 * - Back wall (z = -3.82, full roomW)
 * - Butt-jointed West & East side walls (len = 7.64, cz = +0.18, zero corner overlap!)
 * - Front flanking wings framing an optional hollow-pocket sliding blast door entrance
 * - Wall-to-wall X-spanning overhead vault ribs resting directly against inner side walls
 */
function addHmCutawayRoomShell(
  piece: BuiltKitPiece,
  palette: SoulSocietyMaterialPalette,
  roomW: number,
  roomD: number,
  options: {
    floorMat?: THREE.MeshStandardMaterial;
    withFrontDoor?: boolean;
    isLabDoor?: boolean;
    accentMat?: THREE.MeshStandardMaterial;
    ribCount?: number;
  } = {},
): void {
  const { foundation, structure, details, roof } = piece.layers;
  const floorMat = options.floorMat ?? palette.huecoAlabaster;
  addHmFloorSlab(foundation, palette, roomW, roomD, floorMat, `${piece.pieceId}_Floor`);

  const halfW = roomW / 2;
  const halfD = roomD / 2;
  const backZ = -halfD + WALL_D / 2; // -3.82 for 8m deep
  const sideLen = roomD - WALL_D; // 7.64
  const sideCz = WALL_D / 2; // +0.18

  // Back wall (full roomW) seated atop 0.12m subfloor
  addHmAlabasterWallRun(structure, details, roof, palette, roomW, 0, backZ, 0, {
    withEndPosts: true,
    baseY: 0.12,
  });

  // West side wall (x = -halfW + 0.18), butt-jointed cleanly to back wall inner face
  addHmAlabasterWallRun(structure, details, roof, palette, sideLen, -halfW + WALL_D / 2, sideCz, Math.PI / 2, {
    withEndPosts: true,
    skipPosEndPost: true,
    baseY: 0.12,
  });

  // East side sleek Las Noches cutaway dado wall (h = 1.14m) — keeps every chamber 100% open in 3/4 view!
  const eastX = halfW - WALL_D / 2;
  const dadoH = 1.14;
  const eastPlinth = makeInkedMesh(
    new THREE.BoxGeometry(WALL_D, 0.26, sideLen),
    palette.huecoObsidian,
    palette,
  );
  eastPlinth.position.set(eastX, FLOOR_H + 0.13, sideCz);
  structure.add(eastPlinth);

  const eastBody = makeInkedMesh(
    new THREE.BoxGeometry(WALL_D - 0.04, dadoH - FLOOR_H - 0.34, sideLen - 0.02),
    palette.huecoAlabasterShade,
    palette,
    { subtleEdges: true },
  );
  eastBody.position.set(eastX, FLOOR_H + 0.26 + (dadoH - FLOOR_H - 0.34) / 2, sideCz);
  structure.add(eastBody);

  const eastCap = makeInkedMesh(
    new THREE.BoxGeometry(WALL_D + 0.05, 0.1, sideLen + 0.04),
    palette.huecoObsidian,
    palette,
  );
  eastCap.position.set(eastX, dadoH - 0.03, sideCz);
  structure.add(eastCap);

  const eastAccent = makeInkedMesh(
    new THREE.BoxGeometry(0.04, 0.05, sideLen - 0.4),
    options.accentMat ?? palette.huecoReishiCyan,
    palette,
    { noEdges: true },
  );
  eastAccent.position.set(eastX - WALL_D / 2 + 0.01, dadoH - 0.14, sideCz);
  details.add(eastAccent);

  const eastEndPilaster = makeInkedMesh(
    new THREE.BoxGeometry(WALL_D + 0.06, dadoH - FLOOR_H + 0.08, 0.32),
    palette.huecoObsidian,
    palette,
  );
  eastEndPilaster.position.set(eastX, FLOOR_H + (dadoH - FLOOR_H + 0.08) / 2, halfD - 0.16);
  structure.add(eastEndPilaster);

  // Sleek perimeter cantilevered Las Noches vault corbels protruding inward from full-height West wall only
  // (leaves center & East ceiling 100% unobstructed and grounded cleanly into the West monolith wall)
  const ribCount = options.ribCount ?? 2;
  const corbelLen = 0.62;
  for (let i = 0; i < ribCount; i++) {
    const rz = -halfD + 1.8 + ((roomD - 3.6) / Math.max(1, ribCount - 1)) * (ribCount === 1 ? 0.5 : i);
    const cx = -(halfW - WALL_D - corbelLen / 2);
    const corbel = makeInkedMesh(
      new THREE.BoxGeometry(corbelLen, 0.2, 0.28),
      palette.huecoAlabaster,
      palette,
    );
    corbel.position.set(cx, WALL_H - 0.1, rz);
    roof.add(corbel);

    const glowStrip = makeInkedMesh(
      new THREE.BoxGeometry(corbelLen - 0.12, 0.04, 0.08),
      options.accentMat ?? palette.huecoReishiCyan,
      palette,
      { noEdges: true },
    );
    glowStrip.position.set(cx, WALL_H - 0.22, rz);
    roof.add(glowStrip);
  }

  // Open-front architectural cutaway threshold along +Z (flush obsidian sill + Reishi floor line)
  // Zero tall front walls so every room showcases its full interior diorama cleanly!
  const frontEdgeZ = halfD - 0.14;
  const threshold = makeInkedMesh(
    new THREE.BoxGeometry(roomW - 2 * WALL_D, 0.024, 0.24),
    palette.huecoObsidian,
    palette,
    { subtleEdges: true },
  );
  threshold.position.set(0, FLOOR_H + 0.012, frontEdgeZ);
  details.add(threshold);

  const thresholdGlow = makeInkedMesh(
    new THREE.BoxGeometry(Math.max(1.8, roomW - 3.2), 0.016, 0.05),
    options.accentMat ?? palette.huecoReishiCyan,
    palette,
    { noEdges: true },
  );
  thresholdGlow.position.set(0, FLOOR_H + 0.026, frontEdgeZ);
  details.add(thresholdGlow);
}

/**
 * High-back minimalist Espada monochrome conference chair (iconic Bleach Las Noches design)
 * with tapered Gothic backrest finials, leg cross-stretchers, and upholstered lumbar inlay.
 */
function addHmEspadaChair(
  parent: THREE.Group,
  palette: SoulSocietyMaterialPalette,
  x: number,
  z: number,
  rotY: number,
  scale = 1.0,
  cushionMat: THREE.MeshStandardMaterial = palette.huecoDomeViolet,
): void {
  const g = new THREE.Group();
  g.position.set(x, FLOOR_H, z);
  g.rotation.y = rotY;
  g.scale.setScalar(scale);
  parent.add(g);

  // 4 sleek obsidian legs + structural lower H-stretcher rails
  for (const lx of [-0.24, 0.24]) {
    for (const lz of [-0.24, 0.24]) {
      const leg = makeInkedMesh(new THREE.BoxGeometry(0.06, 0.48, 0.06), palette.huecoObsidian, palette, {
        subtleEdges: true,
      });
      leg.position.set(lx, 0.24, lz);
      g.add(leg);
    }
    const sideRail = makeInkedMesh(new THREE.BoxGeometry(0.04, 0.04, 0.46), palette.huecoObsidian, palette, {
      noEdges: true,
    });
    sideRail.position.set(lx, 0.16, 0);
    g.add(sideRail);
  }

  // White alabaster beveled seat slab + upholstery cushion
  const seat = makeInkedMesh(new THREE.BoxGeometry(0.58, 0.08, 0.58), palette.huecoAlabaster, palette);
  seat.position.y = 0.5;
  g.add(seat);

  const cushion = makeInkedMesh(new THREE.BoxGeometry(0.48, 0.055, 0.48), cushionMat, palette, {
    subtleEdges: true,
  });
  cushion.position.y = 0.565;
  g.add(cushion);

  // Tall sculptural high-back backrest with obsidian center inlay & pointed crown finials
  const back = makeInkedMesh(new THREE.BoxGeometry(0.56, 1.2, 0.08), palette.huecoAlabaster, palette);
  back.position.set(0, 1.11, -0.25);
  g.add(back);

  const backTrim = makeInkedMesh(new THREE.BoxGeometry(0.24, 0.98, 0.095), palette.huecoObsidian, palette, {
    subtleEdges: true,
  });
  backTrim.position.set(0, 1.12, -0.25);
  g.add(backTrim);

  const lumbarAccent = makeInkedMesh(new THREE.BoxGeometry(0.12, 0.72, 0.105), cushionMat, palette, {
    noEdges: true,
  });
  lumbarAccent.position.set(0, 1.08, -0.245);
  g.add(lumbarAccent);

  for (const side of [-1, 1]) {
    const finial = makeInkedMesh(new THREE.ConeGeometry(0.045, 0.16, 4), palette.huecoObsidian, palette);
    finial.position.set(side * 0.22, 1.78, -0.25);
    finial.rotation.y = Math.PI / 4;
    g.add(finial);

    const arm = makeInkedMesh(new THREE.BoxGeometry(0.06, 0.06, 0.54), palette.huecoObsidian, palette, {
      subtleEdges: true,
    });
    arm.position.set(side * 0.27, 0.76, -0.02);
    g.add(arm);

    const post = makeInkedMesh(new THREE.BoxGeometry(0.05, 0.24, 0.05), palette.huecoObsidian, palette, {
      subtleEdges: true,
    });
    post.position.set(side * 0.27, 0.62, 0.22);
    g.add(post);
  }
}

/**
 * Grounded Las Noches Reishi standing brazier / luminary monolith.
 */
function addHmReishiBrazier(
  parent: THREE.Group,
  palette: SoulSocietyMaterialPalette,
  x: number,
  yBase: number,
  z: number,
  glowMat: THREE.MeshStandardMaterial = palette.huecoReishiCyan,
  height = 1.65,
): void {
  const g = new THREE.Group();
  g.position.set(x, yBase, z);
  parent.add(g);

  const base = makeInkedMesh(new THREE.CylinderGeometry(0.3, 0.38, 0.18, 8), palette.huecoObsidian, palette);
  base.position.y = 0.09;
  g.add(base);

  const shaftH = height - 0.58;
  const shaft = makeInkedMesh(
    new THREE.CylinderGeometry(0.11, 0.16, shaftH, 8),
    palette.huecoAlabaster,
    palette,
  );
  shaft.position.y = 0.18 + shaftH / 2;
  g.add(shaft);

  const cradle = makeInkedMesh(new THREE.CylinderGeometry(0.26, 0.14, 0.16, 8), palette.huecoObsidian, palette);
  cradle.position.y = 0.18 + shaftH + 0.08;
  g.add(cradle);

  // 4 vertical claw prongs holding the glowing Reishi core physically connected
  for (let i = 0; i < 4; i++) {
    const a = (i * Math.PI) / 2;
    const prong = makeInkedMesh(new THREE.BoxGeometry(0.04, 0.34, 0.04), palette.huecoObsidian, palette, {
      subtleEdges: true,
    });
    prong.position.set(Math.cos(a) * 0.2, 0.18 + shaftH + 0.28, Math.sin(a) * 0.2);
    g.add(prong);
  }

  const orb = makeInkedMesh(new THREE.OctahedronGeometry(0.18, 0), glowMat, palette, {
    noEdges: true,
  });
  orb.position.y = 0.18 + shaftH + 0.28;
  orb.scale.set(0.95, 1.35, 0.95);
  g.add(orb);

  // Sculpted crown crystal spire inside brazier flame
  const spire = makeInkedMesh(new THREE.ConeGeometry(0.08, 0.24, 6), glowMat, palette, {
    noEdges: true,
  });
  spire.position.y = 0.18 + shaftH + 0.46;
  g.add(spire);
}

/**
 * Adds a Szayelaporro glowing Reishi specimen bio-stasis cylinder tank (grounded at yBase)
 * with twin metallic containment collars and segmented specimen rib rings.
 */
function addHmBioStasisTank(
  parent: THREE.Group,
  palette: SoulSocietyMaterialPalette,
  x: number,
  yBase: number,
  z: number,
  glowMat: THREE.MeshStandardMaterial = palette.huecoCeroCrimson,
  totalH = 3.1,
): void {
  const g = new THREE.Group();
  g.position.set(x, yBase, z);
  parent.add(g);

  const basePlinth = makeInkedMesh(new THREE.CylinderGeometry(0.76, 0.86, 0.42, 12), palette.huecoObsidian, palette);
  basePlinth.position.y = 0.21;
  g.add(basePlinth);

  const collarLow = makeInkedMesh(new THREE.CylinderGeometry(0.68, 0.72, 0.14, 12), palette.huecoAlabaster, palette);
  collarLow.position.y = 0.49;
  g.add(collarLow);

  const cylH = totalH - 1.06;
  const bioCore = makeInkedMesh(new THREE.CylinderGeometry(0.54, 0.54, cylH, 14), glowMat, palette, {
    noEdges: true,
  });
  bioCore.position.y = 0.56 + cylH / 2;
  g.add(bioCore);

  // Inner organic hollow spine specimen silhouette anchored to bottom & top of vat
  const spine = makeInkedMesh(
    new THREE.CylinderGeometry(0.12, 0.18, cylH * 0.84, 8),
    palette.huecoAlabaster,
    palette,
    { subtleEdges: true },
  );
  spine.position.y = 0.56 + cylH / 2;
  g.add(spine);

  // Twin mid-height obsidian containment rings around the bio-vat
  for (const frac of [0.35, 0.68]) {
    const ring = makeInkedMesh(new THREE.CylinderGeometry(0.66, 0.66, 0.08, 14), palette.huecoObsidian, palette);
    ring.position.y = 0.56 + cylH * frac;
    g.add(ring);
  }

  // 4 external obsidian pressure ribs connecting base collar to top crown cap
  for (let i = 0; i < 4; i++) {
    const a = (i * Math.PI) / 2 + Math.PI / 4;
    const strut = makeInkedMesh(new THREE.BoxGeometry(0.08, cylH + 0.16, 0.08), palette.huecoObsidian, palette);
    strut.position.set(Math.cos(a) * 0.62, 0.56 + cylH / 2, Math.sin(a) * 0.62);
    g.add(strut);
  }

  const collarTop = makeInkedMesh(new THREE.CylinderGeometry(0.72, 0.68, 0.16, 12), palette.huecoAlabaster, palette);
  collarTop.position.y = 0.56 + cylH + 0.08;
  g.add(collarTop);

  const capCrown = makeInkedMesh(new THREE.CylinderGeometry(0.56, 0.7, 0.34, 12), palette.huecoObsidian, palette);
  capCrown.position.y = 0.56 + cylH + 0.33;
  g.add(capCrown);
}

/**
 * Adds a sleek Arrancar / Szayelaporro diagnostic workstation console grounded at yBase.
 */
function addHmLabConsole(
  parent: THREE.Group,
  palette: SoulSocietyMaterialPalette,
  x: number,
  yBase: number,
  z: number,
  rotY = 0,
): void {
  const g = new THREE.Group();
  g.position.set(x, yBase, z);
  g.rotation.y = rotY;
  parent.add(g);

  const ped = makeInkedMesh(new THREE.BoxGeometry(1.48, 0.82, 0.62), palette.huecoObsidian, palette);
  ped.position.y = 0.41;
  g.add(ped);

  const desk = makeInkedMesh(new THREE.BoxGeometry(1.66, 0.14, 0.82), palette.huecoAlabaster, palette);
  desk.position.y = 0.89;
  g.add(desk);

  const hood = makeInkedMesh(new THREE.BoxGeometry(1.56, 0.72, 0.22), palette.huecoObsidian, palette);
  hood.position.set(0, 1.32, -0.26);
  g.add(hood);

  const screen = makeInkedMesh(new THREE.BoxGeometry(1.38, 0.56, 0.04), palette.labConsole, palette, {
    noEdges: true,
  });
  screen.position.set(0, 1.32, -0.14);
  g.add(screen);

  const keyPanel = makeInkedMesh(new THREE.BoxGeometry(1.24, 0.06, 0.34), palette.huecoReishiCyan, palette, {
    noEdges: true,
  });
  keyPanel.position.set(0, 0.99, 0.14);
  g.add(keyPanel);
}

/**
 * Adds a porcelain tea service tray resting on a table top at yTop.
 */
function addHmTeaService(
  parent: THREE.Group,
  palette: SoulSocietyMaterialPalette,
  x: number,
  yTop: number,
  z: number,
): void {
  const g = new THREE.Group();
  g.position.set(x, yTop, z);
  parent.add(g);

  const tray = makeInkedMesh(new THREE.BoxGeometry(0.64, 0.04, 0.44), palette.huecoObsidian, palette, {
    subtleEdges: true,
  });
  tray.position.y = 0.02;
  g.add(tray);

  const pot = makeInkedMesh(new THREE.CylinderGeometry(0.08, 0.11, 0.18, 10), palette.huecoAlabaster, palette);
  pot.position.set(-0.1, 0.13, 0);
  g.add(pot);

  const lid = makeInkedMesh(new THREE.CylinderGeometry(0.04, 0.08, 0.05, 10), palette.metalGold, palette);
  lid.position.set(-0.1, 0.24, 0);
  g.add(lid);

  for (const [cx, cz] of [
    [0.14, -0.1],
    [0.14, 0.1],
  ]) {
    const cup = makeInkedMesh(new THREE.CylinderGeometry(0.055, 0.045, 0.08, 10), palette.huecoAlabaster, palette, {
      subtleEdges: true,
    });
    cup.position.set(cx, 0.08, cz);
    g.add(cup);
  }
}

/**
 * Adds a sculpted white quartz crystal tree bonsai inside an obsidian planter grounded at yBase.
 */
function addHmQuartzBonsai(
  parent: THREE.Group,
  palette: SoulSocietyMaterialPalette,
  x: number,
  yBase: number,
  z: number,
  scale = 1.0,
): void {
  const g = new THREE.Group();
  g.position.set(x, yBase, z);
  g.scale.setScalar(scale);
  parent.add(g);

  const pot = makeInkedMesh(new THREE.BoxGeometry(0.92, 0.36, 0.92), palette.huecoObsidian, palette);
  pot.position.y = 0.18;
  g.add(pot);

  const sand = makeInkedMesh(new THREE.BoxGeometry(0.78, 0.08, 0.78), palette.huecoSand, palette, {
    subtleEdges: true,
  });
  sand.position.y = 0.38;
  g.add(sand);

  const trunk = makeInkedMesh(new THREE.CylinderGeometry(0.09, 0.15, 0.96, 7), palette.huecoAlabaster, palette);
  trunk.position.y = 0.84;
  g.add(trunk);

  const branchSpecs: [number, number, number, number, number, number][] = [
    [-0.3, 1.32, 0.12, 0.56, 0.42, 0.35],
    [0.32, 1.44, -0.1, 0.62, -0.45, -0.32],
    [0.05, 1.66, 0.18, 0.52, 0.18, 0.42],
    [-0.14, 1.56, -0.24, 0.48, -0.22, -0.44],
  ];
  for (const [bx, by, bz, len, rz, rx] of branchSpecs) {
    const branch = makeInkedMesh(new THREE.CylinderGeometry(0.04, 0.075, len, 6), palette.huecoAlabaster, palette);
    branch.position.set(bx * 0.65, by - 0.14, bz * 0.65);
    branch.rotation.set(rx, 0, rz);
    g.add(branch);

    const crystal = makeInkedMesh(new THREE.OctahedronGeometry(0.14, 0), palette.huecoQuartz, palette, {
      subtleEdges: true,
    });
    crystal.position.set(bx, by, bz);
    crystal.scale.set(0.85, 1.45, 0.85);
    g.add(crystal);
  }
}

// ============================================================================
// MAIN DISPATCHER — ALL 24 HUECO MUNDO INTERIOR MODULAR KIT PIECES
// ============================================================================

export function buildHuecoMundoInteriorPiece(
  pieceId: HuecoMundoInteriorPieceId,
  palette: SoulSocietyMaterialPalette,
): BuiltKitPiece {
  const piece = createEmptyHmInteriorPiece(pieceId);
  const { foundation, structure, details, roof } = piece.layers;

  switch (pieceId) {
    // ------------------------------------------------------------------------
    // CATEGORY 1 — MODULAR WALLS, FLOORS, CORRIDORS, DOORS & STAIRS (10 pieces)
    // ------------------------------------------------------------------------

    case 'hmIntAlabasterFloor': {
      addHmFloorSlab(foundation, palette, 4.0, 4.0, palette.huecoAlabaster, 'HM_Int_AlabasterFloor');

      // Recessed obsidian geometric square inlay ring + center Reishi compass diamond
      for (const side of [-1, 1]) {
        const barX = makeInkedMesh(new THREE.BoxGeometry(3.2, 0.015, 0.12), palette.huecoObsidian, palette, {
          subtleEdges: true,
        });
        barX.position.set(0, FLOOR_H + 0.008, side * 1.54);
        details.add(barX);

        const barZ = makeInkedMesh(new THREE.BoxGeometry(0.12, 0.015, 2.96), palette.huecoObsidian, palette, {
          subtleEdges: true,
        });
        barZ.position.set(side * 1.54, FLOOR_H + 0.008, 0);
        details.add(barZ);
      }

      const centerInlay = makeInkedMesh(
        new THREE.BoxGeometry(0.76, 0.016, 0.76),
        palette.huecoReishiTile,
        palette,
        { subtleEdges: true },
      );
      centerInlay.position.y = FLOOR_H + 0.008;
      centerInlay.rotation.y = Math.PI / 4;
      details.add(centerInlay);
      break;
    }

    case 'hmIntObsidianCorridor': {
      addHmFloorSlab(foundation, palette, 4.0, 4.0, palette.huecoAlabaster, 'HM_Int_CorridorFloor');

      // Central obsidian corridor runner along X with twin glowing Reishi guide strips
      const runner = makeInkedMesh(new THREE.BoxGeometry(4.0, 0.016, 1.52), palette.huecoObsidian, palette, {
        subtleEdges: true,
      });
      runner.position.y = FLOOR_H + 0.008;
      details.add(runner);

      for (const side of [-1, 1]) {
        const strip = makeInkedMesh(new THREE.BoxGeometry(4.0, 0.018, 0.07), palette.huecoReishiCyan, palette, {
          noEdges: true,
        });
        strip.position.set(0, FLOOR_H + 0.01, side * 0.84);
        details.add(strip);
      }

      // Twin Las Noches pointed vaulted corridor arch ribs at x = -1.78 and x = +1.78 spanning Z
      for (const ax of [-1.78, 1.78]) {
        addHmPointedArchRib(structure, roof, palette, 3.88, ax, 0, Math.PI / 2, 0.32, 0.34);
      }

      // Longitudinal upper vault tie beams connecting the two arch ribs cleanly along X
      for (const side of [-1, 1]) {
        const tie = makeInkedMesh(
          new THREE.BoxGeometry(3.9, 0.22, 0.28),
          palette.huecoAlabasterShade,
          palette,
        );
        tie.position.set(0, WALL_H - 0.12, side * 1.78);
        roof.add(tie);
      }

      const ridgeSpine = makeInkedMesh(new THREE.BoxGeometry(3.9, 0.18, 0.24), palette.huecoObsidian, palette);
      ridgeSpine.position.set(0, WALL_H - 0.1, 0);
      roof.add(ridgeSpine);
      break;
    }

    case 'hmIntColonnadeGallery': {
      addHmFloorSlab(foundation, palette, 4.0, 4.0, palette.huecoAlabaster, 'HM_Int_ColonnadeFloor');

      // Low parapet curb along -Z gallery edge overlooking the artificial sky dome
      const parapet = makeInkedMesh(new THREE.BoxGeometry(4.0, 0.72, 0.32), palette.huecoAlabasterShade, palette);
      parapet.position.set(0, FLOOR_H + 0.36, -1.76);
      structure.add(parapet);

      const parapetCap = makeInkedMesh(new THREE.BoxGeometry(4.0, 0.1, 0.38), palette.huecoObsidian, palette);
      parapetCap.position.set(0, FLOOR_H + 0.77, -1.76);
      structure.add(parapetCap);

      // 3 fluted Las Noches alabaster columns along -Z edge (x = -1.78, 0, +1.78)
      for (const px of [-1.78, 0, 1.78]) {
        const plinth = makeInkedMesh(new THREE.BoxGeometry(0.42, 0.28, 0.42), palette.huecoObsidian, palette);
        plinth.position.set(px, FLOOR_H + 0.14, -1.76);
        structure.add(plinth);

        const col = makeInkedMesh(
          new THREE.CylinderGeometry(0.16, 0.19, WALL_H - FLOOR_H - 0.48, 12),
          palette.huecoAlabaster,
          palette,
        );
        col.position.set(px, FLOOR_H + 0.28 + (WALL_H - FLOOR_H - 0.48) / 2, -1.76);
        structure.add(col);
      }

      // Upper gallery entablature beam resting on all 3 columns
      const entablature = makeInkedMesh(new THREE.BoxGeometry(4.0, 0.24, 0.44), palette.huecoAlabaster, palette);
      entablature.position.set(0, WALL_H - 0.12, -1.76);
      roof.add(entablature);

      // Animated twin sliding white alabaster architectural privacy screens inside the colonnade track
      for (const side of [-1, 1]) {
        const shutter = new THREE.Group();
        shutter.position.set(side * 0.89, FLOOR_H + 2.18, -1.52);
        structure.add(shutter);

        // Luminous white alabaster perimeter frame butt-jointed cleanly between stiles (±0.66)
        const topRail = makeInkedMesh(new THREE.BoxGeometry(1.32, 0.12, 0.06), palette.huecoAlabaster, palette);
        topRail.position.y = 1.1;
        const botRail = makeInkedMesh(new THREE.BoxGeometry(1.32, 0.12, 0.06), palette.huecoAlabaster, palette);
        botRail.position.y = -1.1;
        shutter.add(topRail, botRail);

        for (const sx of [-0.71, 0.71]) {
          const stile = makeInkedMesh(new THREE.BoxGeometry(0.1, 2.32, 0.06), palette.huecoAlabaster, palette);
          stile.position.x = sx;
          shutter.add(stile);
        }

        const innerGlass = makeInkedMesh(
          new THREE.BoxGeometry(1.3, 2.06, 0.03),
          palette.karakuraGlass,
          palette,
          { subtleEdges: true },
        );
        shutter.add(innerGlass);

        for (let slat = -2; slat <= 2; slat++) {
          const bar = makeInkedMesh(
            new THREE.BoxGeometry(1.32, 0.06, 0.055),
            palette.huecoObsidian,
            palette,
            { subtleEdges: true },
          );
          bar.position.y = slat * 0.38;
          shutter.add(bar);
        }

        piece.animatedShoji.push({
          mesh: shutter,
          closedX: side * 0.89,
          openOffsetX: side * 0.34, // stays strictly within ±1.99m
        });
      }

      // Interior runner strip along +Z walkable side
      const walkway = makeInkedMesh(new THREE.BoxGeometry(4.0, 0.016, 1.3), palette.huecoReishiTile, palette, {
        subtleEdges: true,
      });
      walkway.position.set(0, FLOOR_H + 0.008, 0.82);
      details.add(walkway);
      break;
    }

    case 'hmIntWallAlabaster': {
      addHmAlabasterWallRun(structure, details, roof, palette, 4.0, 0, 0, 0, {
        withEndPosts: true,
        reishiAccents: true,
      });
      break;
    }

    case 'hmIntWallCorner': {
      // Watertight 90° L-corner wall: obsidian corner plinth (0..0.28) + alabaster shaft (0.28..3.80) + cap (3.80..4.00)
      // plus butt-jointed +X wing (x = +0.18..+2.00, len = 1.82) and +Z wing (z = +0.18..+2.00, len = 1.82)
      const cornerPlinth = makeInkedMesh(
        new THREE.BoxGeometry(WALL_D, 0.28, WALL_D),
        palette.huecoObsidian,
        palette,
      );
      cornerPlinth.position.set(0, 0.14, 0);
      structure.add(cornerPlinth);

      const cornerPillar = makeInkedMesh(
        new THREE.BoxGeometry(WALL_D, WALL_H - 0.48, WALL_D),
        palette.huecoAlabaster,
        palette,
      );
      cornerPillar.position.set(0, 0.28 + (WALL_H - 0.48) / 2, 0);
      structure.add(cornerPillar);

      const cornerCap = makeInkedMesh(
        new THREE.BoxGeometry(WALL_D, 0.2, WALL_D),
        palette.huecoAlabaster,
        palette,
      );
      cornerCap.position.set(0, WALL_H - 0.1, 0);
      roof.add(cornerCap);

      const wingLen = 2.0 - WALL_D / 2; // 1.82
      const wingCenter = WALL_D / 2 + wingLen / 2; // 1.09

      // +X wing (skip -X end post so zero overlap with center corner pillar)
      addHmAlabasterWallRun(structure, details, roof, palette, wingLen, wingCenter, 0, 0, {
        withEndPosts: true,
        skipNegEndPost: true,
        reishiAccents: true,
      });

      // +Z wing (rotated -PI/2 so local +X maps to world +Z; skip -X end post)
      addHmAlabasterWallRun(structure, details, roof, palette, wingLen, 0, wingCenter, -Math.PI / 2, {
        withEndPosts: true,
        skipNegEndPost: true,
        reishiAccents: true,
      });
      break;
    }

    case 'hmIntWallTjunction': {
      // Straight X wall (4.0m) + butt-jointed +Z stem (z = +0.18..+2.00, len = 1.82)
      addHmAlabasterWallRun(structure, details, roof, palette, 4.0, 0, 0, 0, {
        withEndPosts: true,
        reishiAccents: true,
      });

      const stemLen = 2.0 - WALL_D / 2; // 1.82
      const stemCenter = WALL_D / 2 + stemLen / 2; // 1.09
      addHmAlabasterWallRun(structure, details, roof, palette, stemLen, 0, stemCenter, -Math.PI / 2, {
        withEndPosts: true,
        skipNegEndPost: true,
        reishiAccents: true,
      });
      break;
    }

    case 'hmIntBlastDoorWall': {
      addHmHollowBlastDoorWall(piece, palette, 0, 0, 0, {
        isLabGlass: false,
        accentMat: palette.huecoReishiCyan,
      });
      break;
    }

    case 'hmIntArchWindowWall': {
      // Monumental Las Noches tall pointed-arch gallery window wall (4.0m wide, 4.0m tall, 0.36m deep)
      const railD = WALL_D - 0.04;

      // Grounded obsidian sill & lower alabaster wall dado (y = 0..0.96)
      const plinth = makeInkedMesh(new THREE.BoxGeometry(4.0, 0.28, railD), palette.huecoObsidian, palette);
      plinth.position.y = 0.14;
      structure.add(plinth);

      const lowerWall = makeInkedMesh(new THREE.BoxGeometry(4.0, 0.62, 0.28), palette.huecoAlabaster, palette);
      lowerWall.position.y = 0.59;
      structure.add(lowerWall);

      const sillCap = makeInkedMesh(new THREE.BoxGeometry(4.0, 0.1, WALL_D), palette.huecoObsidian, palette);
      sillCap.position.y = 0.95;
      structure.add(sillCap);

      // Left & right full-height wall jamb piers (x = ±1.48, w = 1.04, spans ±0.96..±2.00)
      for (const side of [-1, 1]) {
        const pier = makeInkedMesh(
          new THREE.BoxGeometry(1.04, 2.8, WALL_D),
          palette.huecoAlabaster,
          palette,
        );
        pier.position.set(side * 1.48, 2.4, 0);
        structure.add(pier);

        // Angled pointed-arch spandrel cheek inside upper opening
        const spandrel = makeInkedMesh(
          new THREE.BoxGeometry(0.76, 0.24, WALL_D - 0.06),
          palette.huecoAlabasterShade,
          palette,
        );
        spandrel.position.set(side * 0.56, 3.24, 0);
        spandrel.rotation.z = -side * 0.62;
        structure.add(spandrel);
      }

      // Upper solid header (y = 3.46..3.80) + crown cornice (y = 3.80..4.00)
      const header = makeInkedMesh(new THREE.BoxGeometry(1.92, 0.34, railD), palette.huecoAlabasterShade, palette);
      header.position.y = 3.63;
      structure.add(header);

      const crown = makeInkedMesh(new THREE.BoxGeometry(4.0, 0.2, WALL_D), palette.huecoAlabaster, palette);
      crown.position.y = WALL_H - 0.1;
      roof.add(crown);

      // Backlit Las Noches artificial twilight / blue-sky stained aperture glass pane + vertical mullions
      const glassPane = makeInkedMesh(
        new THREE.BoxGeometry(1.9, 2.44, 0.04),
        palette.karakuraGlass,
        palette,
        { subtleEdges: true },
      );
      glassPane.position.set(0, 2.23, 0);
      details.add(glassPane);

      for (const mx of [-0.46, 0, 0.46]) {
        const mullion = makeInkedMesh(
          new THREE.BoxGeometry(0.06, 2.46, 0.08),
          palette.huecoObsidian,
          palette,
          { subtleEdges: true },
        );
        mullion.position.set(mx, 2.23, 0);
        details.add(mullion);
      }

      // Animated sliding obsidian sun-lattice blinds inside recessed inner track (stays inside ±1.92m)
      for (const side of [-1, 1]) {
        const blind = new THREE.Group();
        blind.position.set(side * 0.47, 2.23, 0.11);
        structure.add(blind);

        const frame = makeInkedMesh(new THREE.BoxGeometry(0.92, 2.42, 0.05), palette.huecoObsidian, palette);
        blind.add(frame);

        for (let r = -3; r <= 3; r++) {
          const slat = makeInkedMesh(new THREE.BoxGeometry(0.82, 0.07, 0.06), palette.huecoAlabaster, palette, {
            subtleEdges: true,
          });
          slat.position.y = r * 0.3;
          blind.add(slat);
        }

        piece.animatedShoji.push({
          mesh: blind,
          closedX: side * 0.47,
          openOffsetX: side * 0.78, // retracts to ±1.25 (spans ±0.79..±1.71, safely inside ±2.00m)
        });
      }
      break;
    }

    case 'hmIntGrandStairs': {
      // 8x4m Monumental Las Noches White Alabaster Grand Staircase ascending from -X to +X landing
      addHmFloorSlab(foundation, palette, 8.0, 4.0, palette.huecoAlabaster, 'HM_Int_StairBase');

      const steps = 11;
      const stairStart = -3.4;
      const runLen = 4.6;
      const stepW = runLen / steps;
      const totalRise = 3.0;
      const stepH = totalRise / steps;

      for (let i = 0; i < steps; i++) {
        const h = (i + 1) * stepH;
        const sx = stairStart + i * stepW + stepW / 2;
        const riser = makeInkedMesh(
          new THREE.BoxGeometry(stepW + 0.02, h, 3.24),
          palette.huecoAlabaster,
          palette,
        );
        riser.position.set(sx, FLOOR_H + h / 2, 0);
        structure.add(riser);

        // Obsidian step nosing inlay
        const nose = makeInkedMesh(
          new THREE.BoxGeometry(0.08, 0.04, 3.26),
          palette.huecoObsidian,
          palette,
          { subtleEdges: true },
        );
        nose.position.set(sx - stepW / 2 + 0.04, FLOOR_H + h + 0.01, 0);
        details.add(nose);
      }

      // Upper monumental landing platform (x = +1.2..+4.0, y = FLOOR_H..FLOOR_H + totalRise)
      const landing = makeInkedMesh(
        new THREE.BoxGeometry(2.8, totalRise, 3.88),
        palette.huecoAlabaster,
        palette,
      );
      landing.position.set(2.6, FLOOR_H + totalRise / 2, 0);
      structure.add(landing);

      const landingInlay = makeInkedMesh(
        new THREE.BoxGeometry(2.5, 0.02, 3.24),
        palette.huecoReishiTile,
        palette,
        { subtleEdges: true },
      );
      landingInlay.position.set(2.6, FLOOR_H + totalRise + 0.01, 0);
      details.add(landingInlay);

      // Flanking stepped obsidian balustrades with glowing cyan Reishi handrail strips
      for (const side of [-1, 1]) {
        const bz = side * 1.78;

        // Lower newel monolith
        const lowNewel = makeInkedMesh(new THREE.BoxGeometry(0.36, 1.24, 0.34), palette.huecoObsidian, palette);
        lowNewel.position.set(-3.58, FLOOR_H + 0.62, bz);
        structure.add(lowNewel);

        // Upper newel monolith
        const topNewel = makeInkedMesh(
          new THREE.BoxGeometry(0.36, totalRise + 1.02, 0.34),
          palette.huecoObsidian,
          palette,
        );
        topNewel.position.set(1.36, FLOOR_H + (totalRise + 1.02) / 2, bz);
        structure.add(topNewel);

        // Rear landing guard parapet
        const guard = makeInkedMesh(new THREE.BoxGeometry(2.44, 0.96, 0.24), palette.huecoAlabasterShade, palette);
        guard.position.set(2.74, FLOOR_H + totalRise + 0.48, bz);
        structure.add(guard);

        const guardCap = makeInkedMesh(new THREE.BoxGeometry(2.48, 0.08, 0.28), palette.huecoObsidian, palette);
        guardCap.position.set(2.74, FLOOR_H + totalRise + 1.0, bz);
        structure.add(guardCap);

        // Sloped solid alabaster stringer parapet along the staircase
        const diagLen = Math.hypot(runLen, totalRise);
        const angle = Math.atan2(totalRise, runLen);

        const stringer = makeInkedMesh(
          new THREE.BoxGeometry(diagLen, 0.92, 0.26),
          palette.huecoAlabasterShade,
          palette,
        );
        stringer.position.set(-1.1, FLOOR_H + totalRise / 2 + 0.44, bz);
        stringer.rotation.z = angle;
        structure.add(stringer);

        const railGlow = makeInkedMesh(
          new THREE.BoxGeometry(diagLen, 0.06, 0.14),
          palette.huecoReishiCyan,
          palette,
          { noEdges: true },
        );
        railGlow.position.set(-1.1, FLOOR_H + totalRise / 2 + 0.93, bz);
        railGlow.rotation.z = angle;
        details.add(railGlow);
      }

      // Tall arched portal frame crowning the top landing (touching topNewels & landing cleanly)
      addHmPointedArchRib(structure, roof, palette, 3.88, 3.82, 0, Math.PI / 2, 0.32, 0.34);
      break;
    }

    case 'hmIntLabGlassWall': {
      addHmHollowBlastDoorWall(piece, palette, 0, 0, 0, {
        isLabGlass: true,
        accentMat: palette.huecoCeroCrimson,
      });
      break;
    }

    // ------------------------------------------------------------------------
    // CATEGORY 2 — 1:1 ICONIC BLEACH HUECO MUNDO CUTAWAY ROOMS (8 pieces)
    // ------------------------------------------------------------------------

    case 'hmIntEspadaMeetingRoom': {
      // 12x8m Iconic Espada Conference Hall (Aizen at the head, 10 numbered Espada chairs!)
      addHmCutawayRoomShell(piece, palette, 12.0, 8.0, {
        floorMat: palette.huecoAlabaster,
        withFrontDoor: true,
        accentMat: palette.huecoReishiCyan,
        ribCount: 3,
      });

      // Recessed dark obsidian royal carpet inlay under the Espada conference table
      const inlay = makeInkedMesh(new THREE.BoxGeometry(7.8, 0.016, 4.2), palette.huecoObsidian, palette, {
        subtleEdges: true,
      });
      inlay.position.set(0, FLOOR_H + 0.008, -0.3);
      details.add(inlay);

      // Monumental monolithic white alabaster Espada conference table (length 6.4m, width 1.7m)
      for (const px of [-2.3, 0, 2.3]) {
        const ped = makeInkedMesh(new THREE.BoxGeometry(0.56, 0.82, 1.12), palette.huecoObsidian, palette);
        ped.position.set(px, FLOOR_H + 0.41, -0.3);
        structure.add(ped);
      }
      const tableTop = makeInkedMesh(new THREE.BoxGeometry(6.4, 0.14, 1.72), palette.huecoAlabaster, palette);
      tableTop.position.set(0, FLOOR_H + 0.89, -0.3);
      structure.add(tableTop);

      const tableCenterLine = makeInkedMesh(
        new THREE.BoxGeometry(5.8, 0.016, 0.28),
        palette.huecoObsidian,
        palette,
        { subtleEdges: true },
      );
      tableCenterLine.position.set(0, FLOOR_H + 0.968, -0.3);
      details.add(tableCenterLine);

      // Glowing cyan Reishi runner strip inlaid along the center of the Espada conference table
      const tableGlow = makeInkedMesh(
        new THREE.BoxGeometry(5.4, 0.022, 0.06),
        palette.huecoReishiCyan,
        palette,
        { noEdges: true },
      );
      tableGlow.position.set(0, FLOOR_H + 0.975, -0.3);
      details.add(tableGlow);

      // Aizen's elevated Sovereign Chair at the -X head of the conference table
      const aizenDais = makeInkedMesh(new THREE.BoxGeometry(1.5, 0.18, 1.8), palette.huecoObsidian, palette);
      aizenDais.position.set(-4.15, FLOOR_H + 0.09, -0.3);
      structure.add(aizenDais);

      const aizenChairHolder = new THREE.Group();
      aizenChairHolder.position.y = 0.18;
      details.add(aizenChairHolder);
      addHmEspadaChair(aizenChairHolder, palette, -4.15, -0.3, Math.PI / 2, 1.24, palette.huecoCeroCrimson);

      // 10 Espada high-back chairs lined along both sides of the conference table (5 North, 5 South) + individual tea cups
      for (let i = 0; i < 5; i++) {
        const cx = -2.4 + i * 1.2;
        addHmEspadaChair(details, palette, cx, -1.62, 0, 0.98, palette.huecoDomeViolet);
        addHmEspadaChair(details, palette, cx, 1.02, Math.PI, 0.98, palette.huecoDomeViolet);

        for (const tz of [-0.88, 0.28]) {
          const saucer = makeInkedMesh(
            new THREE.CylinderGeometry(0.085, 0.08, 0.016, 10),
            palette.huecoObsidian,
            palette,
            { noEdges: true },
          );
          saucer.position.set(cx, FLOOR_H + 0.968, tz);
          details.add(saucer);

          const cup = makeInkedMesh(
            new THREE.CylinderGeometry(0.048, 0.038, 0.065, 8),
            palette.huecoAlabaster,
            palette,
            { subtleEdges: true },
          );
          cup.position.set(cx, FLOOR_H + 1.01, tz);
          details.add(cup);
        }
      }

      // Porcelain tea services on table near Aizen & center + flanking Reishi braziers
      addHmTeaService(details, palette, -2.55, FLOOR_H + 0.96, -0.3);
      addHmTeaService(details, palette, 1.65, FLOOR_H + 0.96, -0.3);

      for (const bx of [-4.65, -1.15, 5.05]) {
        addHmReishiBrazier(details, palette, bx, FLOOR_H, -3.05, palette.huecoReishiCyan, 1.85);
      }

      // Monolithic white alabaster Sovereign arch surround behind Aizen's seat on the West wall
      const aizenBackdrop = makeInkedMesh(new THREE.BoxGeometry(0.14, 3.32, 2.42), palette.huecoObsidian, palette);
      aizenBackdrop.position.set(-5.58, FLOOR_H + 1.66, -0.3);
      structure.add(aizenBackdrop);

      const aizenHalo = makeInkedMesh(new THREE.BoxGeometry(0.06, 2.88, 1.98), palette.huecoDomeViolet, palette, {
        subtleEdges: true,
      });
      aizenHalo.position.set(-5.5, FLOOR_H + 1.66, -0.3);
      details.add(aizenHalo);

      // Embedded animated Las Noches sliding blast-door portal mounted cleanly on the North back wall (x = +3.15, z = -3.56)
      // so the East cutaway dado wall stays 100% open and unobstructed!
      const northDoor = new THREE.Group();
      northDoor.position.set(3.15, 0, -3.56);
      structure.add(northDoor);

      const doorRecess = makeInkedMesh(new THREE.BoxGeometry(2.68, 2.66, 0.06), palette.huecoObsidian, palette, {
        subtleEdges: true,
      });
      doorRecess.position.set(0, FLOOR_H + 1.33, -0.04);
      northDoor.add(doorRecess);

      const doorHeader = makeInkedMesh(new THREE.BoxGeometry(2.88, 0.24, 0.18), palette.huecoAlabaster, palette);
      doorHeader.position.set(0, FLOOR_H + 2.78, 0.02);
      northDoor.add(doorHeader);

      const doorGlow = makeInkedMesh(new THREE.BoxGeometry(1.5, 0.07, 0.04), palette.huecoReishiCyan, palette, {
        noEdges: true,
      });
      doorGlow.position.set(0, FLOOR_H + 2.78, 0.12);
      northDoor.add(doorGlow);

      for (const side of [-1, 1]) {
        const jamb = makeInkedMesh(new THREE.BoxGeometry(0.16, 2.66, 0.18), palette.huecoObsidian, palette);
        jamb.position.set(side * 1.36, FLOOR_H + 1.33, 0.02);
        northDoor.add(jamb);

        const leaf = new THREE.Group();
        leaf.position.set(side * 0.48, FLOOR_H + 1.33, 0.03);
        northDoor.add(leaf);

        const panel = makeInkedMesh(new THREE.BoxGeometry(0.94, 2.58, 0.06), palette.huecoAlabaster, palette);
        leaf.add(panel);

        const seam = makeInkedMesh(new THREE.BoxGeometry(0.05, 2.4, 0.075), palette.huecoReishiCyan, palette, {
          noEdges: true,
        });
        seam.position.x = -side * 0.42;
        leaf.add(seam);

        piece.animatedShoji.push({
          mesh: leaf,
          closedX: side * 0.48,
          openOffsetX: side * 0.34, // slides cleanly inside jambs (±0.82 ± 0.47 = ±1.29 < ±1.36)
        });
      }

      // Espada Las Noches banners hung against the back wall (clear of North blast door)
      for (const bx of [-2.95, 0.45]) {
        const rod = makeInkedMesh(new THREE.BoxGeometry(1.16, 0.07, 0.12), palette.huecoObsidian, palette);
        rod.position.set(bx, 3.24, -3.56);
        details.add(rod);

        const banner = makeInkedMesh(new THREE.BoxGeometry(0.92, 1.95, 0.04), palette.huecoBanner, palette, {
          subtleEdges: true,
        });
        banner.position.set(bx, 2.24, -3.58);
        details.add(banner);
      }
      break;
    }

    case 'hmIntAizenThroneRoom': {
      // 12x8m Aizen's Grand White Throne Chamber with multi-stepped glowing dais & Gothic sovereign throne
      addHmCutawayRoomShell(piece, palette, 12.0, 8.0, {
        floorMat: palette.huecoAlabaster,
        withFrontDoor: true,
        accentMat: palette.huecoDomeViolet,
        ribCount: 3,
      });

      // Royal obsidian & violet center processional runner from entrance to dais with gold trim strips
      const carpet = makeInkedMesh(new THREE.BoxGeometry(2.4, 0.016, 4.4), palette.huecoDomeViolet, palette, {
        subtleEdges: true,
      });
      carpet.position.set(0, FLOOR_H + 0.008, 1.3);
      details.add(carpet);

      for (const side of [-1, 1]) {
        const border = makeInkedMesh(new THREE.BoxGeometry(0.16, 0.02, 4.4), palette.huecoObsidian, palette, {
          subtleEdges: true,
        });
        border.position.set(side * 1.26, FLOOR_H + 0.01, 1.3);
        details.add(border);

        const cyanRunner = makeInkedMesh(new THREE.BoxGeometry(0.05, 0.024, 4.34), palette.huecoReishiCyan, palette, {
          noEdges: true,
        });
        cyanRunner.position.set(side * 1.12, FLOOR_H + 0.012, 1.3);
        details.add(cyanRunner);
      }

      // 3-tier monumental white marble & obsidian stepped throne dais with glowing cyan stair risers
      const tiers: [number, number, number, number][] = [
        [6.8, 0.24, 3.1, -2.05],
        [5.2, 0.24, 2.4, -2.35],
        [3.6, 0.24, 1.75, -2.62],
      ];
      let curY = FLOOR_H;
      for (const [tw, th, td, tz] of tiers) {
        const tier = makeInkedMesh(new THREE.BoxGeometry(tw, th, td), palette.huecoAlabaster, palette);
        tier.position.set(0, curY + th / 2, tz);
        structure.add(tier);

        const trim = makeInkedMesh(new THREE.BoxGeometry(tw + 0.04, 0.045, td + 0.04), palette.huecoObsidian, palette, {
          subtleEdges: true,
        });
        trim.position.set(0, curY + th - 0.01, tz);
        details.add(trim);

        // Glowing Reishi front riser strip along each ceremonial step
        const riserGlow = makeInkedMesh(
          new THREE.BoxGeometry(tw - 0.6, 0.035, 0.03),
          palette.huecoReishiCyan,
          palette,
          { noEdges: true },
        );
        riserGlow.position.set(0, curY + th * 0.48, tz + td / 2 + 0.012);
        details.add(riserGlow);
        curY += th;
      }

      // Sculpted Gothic-Monolithic Sovereign White Throne on top tier (y = curY = 0.90)
      const thronePlinth = makeInkedMesh(new THREE.BoxGeometry(1.76, 0.14, 1.44), palette.huecoObsidian, palette);
      thronePlinth.position.set(0, curY + 0.07, -2.68);
      structure.add(thronePlinth);

      const throneBase = makeInkedMesh(new THREE.BoxGeometry(1.42, 0.44, 1.18), palette.huecoObsidian, palette);
      throneBase.position.set(0, curY + 0.36, -2.68);
      structure.add(throneBase);

      // Plush layered crimson brocade seat + gold front seat trim
      const throneCushion = makeInkedMesh(new THREE.BoxGeometry(1.14, 0.16, 0.98), palette.huecoCeroCrimson, palette, {
        subtleEdges: true,
      });
      throneCushion.position.set(0, curY + 0.64, -2.62);
      details.add(throneCushion);

      // Sculpted multi-tiered high Gothic throne backrest with twin side wing spires
      const throneBack = makeInkedMesh(new THREE.BoxGeometry(1.44, 2.38, 0.22), palette.huecoAlabaster, palette);
      throneBack.position.set(0, curY + 1.3, -3.16);
      structure.add(throneBack);

      const throneSpine = makeInkedMesh(new THREE.BoxGeometry(0.68, 2.18, 0.25), palette.huecoObsidian, palette);
      throneSpine.position.set(0, curY + 1.32, -3.16);
      structure.add(throneSpine);

      const throneBackPad = makeInkedMesh(new THREE.BoxGeometry(0.46, 1.45, 0.08), palette.huecoDomeViolet, palette, {
        subtleEdges: true,
      });
      throneBackPad.position.set(0, curY + 1.34, -3.02);
      details.add(throneBackPad);

      // Pointed central crown spire & glowing Reishi sovereign crystal
      const crownPeak = makeInkedMesh(new THREE.ConeGeometry(0.32, 0.62, 4), palette.huecoObsidian, palette);
      crownPeak.position.set(0, curY + 2.74, -3.16);
      crownPeak.rotation.y = Math.PI / 4;
      structure.add(crownPeak);

      const throneCrest = makeInkedMesh(new THREE.OctahedronGeometry(0.22, 0), palette.huecoReishiCyan, palette, {
        noEdges: true,
      });
      throneCrest.position.set(0, curY + 2.38, -3.0);
      details.add(throneCrest);

      for (const side of [-1, 1]) {
        // Winged alabaster throne spire flanking backrest
        const wingSpire = makeInkedMesh(new THREE.BoxGeometry(0.22, 2.58, 0.28), palette.huecoObsidian, palette);
        wingSpire.position.set(side * 0.78, curY + 1.36, -3.14);
        structure.add(wingSpire);

        const wingTip = makeInkedMesh(new THREE.ConeGeometry(0.14, 0.36, 4), palette.huecoAlabaster, palette);
        wingTip.position.set(side * 0.78, curY + 2.82, -3.14);
        wingTip.rotation.y = Math.PI / 4;
        structure.add(wingTip);

        // Sculpted stepped throne armrest with obsidian cap & front column
        const arm = makeInkedMesh(new THREE.BoxGeometry(0.24, 0.88, 1.18), palette.huecoAlabaster, palette);
        arm.position.set(side * 0.74, curY + 0.56, -2.68);
        structure.add(arm);

        const armCap = makeInkedMesh(new THREE.BoxGeometry(0.28, 0.08, 1.24), palette.huecoObsidian, palette);
        armCap.position.set(side * 0.74, curY + 1.04, -2.68);
        details.add(armCap);
      }

      // Backlit tall Las Noches cathedral artificial-sky window framed with Gothic mullions behind throne
      const windowFrame = makeInkedMesh(new THREE.BoxGeometry(3.64, 2.94, 0.14), palette.huecoObsidian, palette);
      windowFrame.position.set(0, 2.38, -3.59);
      structure.add(windowFrame);

      const windowBack = makeInkedMesh(
        new THREE.BoxGeometry(3.26, 2.64, 0.05),
        palette.karakuraGlass,
        palette,
        { subtleEdges: true },
      );
      windowBack.position.set(0, 2.38, -3.53);
      details.add(windowBack);

      for (const mx of [-1.06, 1.06]) {
        const mullion = makeInkedMesh(new THREE.BoxGeometry(0.1, 2.64, 0.08), palette.huecoAlabaster, palette);
        mullion.position.set(mx, 2.38, -3.51);
        details.add(mullion);
      }

      const transom = makeInkedMesh(new THREE.BoxGeometry(3.26, 0.09, 0.08), palette.huecoAlabaster, palette);
      transom.position.set(0, 2.96, -3.51);
      details.add(transom);

      // 4 flanking monumental fluted monolith columns with crisp stepped alabaster capitals
      for (const cx of [-4.15, 4.15]) {
        for (const cz of [-2.15, 1.15]) {
          const plinth = makeInkedMesh(new THREE.BoxGeometry(0.76, 0.34, 0.76), palette.huecoObsidian, palette);
          plinth.position.set(cx, FLOOR_H + 0.17, cz);
          structure.add(plinth);

          const colH = 2.96;
          const col = makeInkedMesh(
            new THREE.CylinderGeometry(0.26, 0.31, colH, 12),
            palette.huecoAlabaster,
            palette,
          );
          col.position.set(cx, FLOOR_H + 0.34 + colH / 2, cz);
          structure.add(col);

          const collar = makeInkedMesh(new THREE.BoxGeometry(0.64, 0.12, 0.64), palette.huecoObsidian, palette);
          collar.position.set(cx, FLOOR_H + 0.34 + colH + 0.06, cz);
          structure.add(collar);

          const abacus = makeInkedMesh(new THREE.BoxGeometry(0.78, 0.18, 0.78), palette.huecoAlabaster, palette);
          abacus.position.set(cx, FLOOR_H + 0.34 + colH + 0.21, cz);
          roof.add(abacus);
        }
      }

      for (const bx of [-2.45, 2.45]) {
        addHmReishiBrazier(details, palette, bx, FLOOR_H + 0.24, -1.78, palette.huecoReishiCyan, 1.65);
      }
      break;
    }

    case 'hmIntOrihimeSanctuary': {
      // 8x8m Iconic Minimalist All-White Captive Chamber (5th Tower bedroom from Bleach!)
      addHmCutawayRoomShell(piece, palette, 8.0, 8.0, {
        floorMat: palette.huecoAlabaster,
        withFrontDoor: true,
        accentMat: palette.huecoReishiCyan,
        ribCount: 2,
      });

      // Stark white sculpted arched bed alcove niche on West wall
      const bedFrame = makeInkedMesh(new THREE.BoxGeometry(1.78, 0.34, 2.48), palette.huecoAlabasterShade, palette);
      bedFrame.position.set(-2.32, FLOOR_H + 0.17, -1.35);
      structure.add(bedFrame);

      const mattress = makeInkedMesh(new THREE.BoxGeometry(1.66, 0.22, 2.34), palette.plaster, palette);
      mattress.position.set(-2.32, FLOOR_H + 0.45, -1.35);
      details.add(mattress);

      const blanket = makeInkedMesh(new THREE.BoxGeometry(1.68, 0.08, 1.56), palette.huecoAlabaster, palette, {
        subtleEdges: true,
      });
      blanket.position.set(-2.32, FLOOR_H + 0.57, -0.94);
      details.add(blanket);

      const pillow = makeInkedMesh(new THREE.BoxGeometry(0.96, 0.14, 0.44), palette.plaster, palette, {
        subtleEdges: true,
      });
      pillow.position.set(-2.32, FLOOR_H + 0.62, -2.18);
      details.add(pillow);

      // Minimalist monolithic headboard frame connected flush to rear wall
      const headboard = makeInkedMesh(new THREE.BoxGeometry(1.94, 1.32, 0.18), palette.huecoAlabaster, palette);
      headboard.position.set(-2.32, FLOOR_H + 0.66, -2.66);
      structure.add(headboard);

      // Iconic tall narrow Las Noches slit window on rear wall (+X side)
      const slitFrame = makeInkedMesh(new THREE.BoxGeometry(0.84, 2.52, 0.1), palette.huecoObsidian, palette);
      slitFrame.position.set(1.65, 2.28, -3.61);
      structure.add(slitFrame);

      const slitGlass = makeInkedMesh(new THREE.BoxGeometry(0.62, 2.32, 0.06), palette.karakuraGlass, palette, {
        subtleEdges: true,
      });
      slitGlass.position.set(1.65, 2.28, -3.57);
      details.add(slitGlass);

      // Minimalist round white side table + tea service + single white reading armchair
      const tableStem = makeInkedMesh(new THREE.CylinderGeometry(0.12, 0.24, 0.62, 10), palette.huecoAlabaster, palette);
      tableStem.position.set(1.75, FLOOR_H + 0.31, -1.45);
      structure.add(tableStem);

      const tableTop = makeInkedMesh(new THREE.CylinderGeometry(0.56, 0.56, 0.08, 14), palette.huecoAlabaster, palette);
      tableTop.position.set(1.75, FLOOR_H + 0.66, -1.45);
      structure.add(tableTop);

      addHmTeaService(details, palette, 1.75, FLOOR_H + 0.7, -1.45);
      addHmEspadaChair(details, palette, 2.48, -0.35, -Math.PI * 0.72, 0.94, palette.huecoAlabasterShade);

      // Soft Reishi bedside luminary column
      addHmReishiBrazier(details, palette, -0.95, FLOOR_H, -2.55, palette.huecoReishiCyan, 1.38);
      break;
    }

    case 'hmIntSzayelLabChamber': {
      // 12x8m Szayelaporro's 8th Espada Bio-Research Lab with twin glowing stasis tanks & surgical dais
      addHmCutawayRoomShell(piece, palette, 12.0, 8.0, {
        floorMat: palette.labTile,
        withFrontDoor: true,
        isLabDoor: true,
        accentMat: palette.huecoCeroCrimson,
        ribCount: 3,
      });

      // Twin towering glowing specimen stasis vats (crimson & cyan Reishi fluid)
      addHmBioStasisTank(structure, palette, -3.85, FLOOR_H, -2.25, palette.huecoCeroCrimson, 3.35);
      addHmBioStasisTank(structure, palette, 3.85, FLOOR_H, -2.25, palette.huecoReishiCyan, 3.35);

      // Overhead steel/obsidian conduit pipes linking both specimen vats cleanly to the back wall
      for (const tx of [-3.85, 3.85]) {
        const pipe = makeInkedMesh(new THREE.BoxGeometry(0.22, 0.22, 1.48), palette.huecoObsidian, palette);
        pipe.position.set(tx, 3.45, -2.92);
        roof.add(pipe);
      }

      // Central circular experimentation / analysis dais
      const dais = makeInkedMesh(new THREE.CylinderGeometry(1.75, 1.92, 0.24, 16), palette.huecoObsidian, palette);
      dais.position.set(0, FLOOR_H + 0.12, -0.45);
      structure.add(dais);

      const daisRing = makeInkedMesh(new THREE.CylinderGeometry(1.56, 1.56, 0.04, 16), palette.huecoReishiCyan, palette, {
        noEdges: true,
      });
      daisRing.position.set(0, FLOOR_H + 0.26, -0.45);
      details.add(daisRing);

      // Surgical / specimen examination pedestal table on central dais
      const pedBase = makeInkedMesh(new THREE.BoxGeometry(0.82, 0.72, 0.56), palette.huecoAlabaster, palette);
      pedBase.position.set(0, FLOOR_H + 0.62, -0.45);
      structure.add(pedBase);

      const examBed = makeInkedMesh(new THREE.BoxGeometry(2.15, 0.14, 0.92), palette.huecoAlabasterShade, palette);
      examBed.position.set(0, FLOOR_H + 1.05, -0.45);
      structure.add(examBed);

      // Floor power conduits linking tanks to central dais
      for (const side of [-1, 1]) {
        const cable = makeInkedMesh(new THREE.BoxGeometry(2.6, 0.05, 0.18), palette.huecoObsidian, palette, {
          subtleEdges: true,
        });
        cable.position.set(side * 2.35, FLOOR_H + 0.025, -1.45);
        cable.rotation.y = side * 0.52;
        details.add(cable);
      }

      // Twin holographic Arrancar diagnostics consoles
      addHmLabConsole(details, palette, -3.55, FLOOR_H, 1.15, Math.PI * 0.25);
      addHmLabConsole(details, palette, 3.55, FLOOR_H, 1.15, -Math.PI * 0.25);

      // Rear wall specimen reagent bank (3 glowing tubes mounted on an obsidian shelf)
      const rackBase = makeInkedMesh(new THREE.BoxGeometry(2.8, 0.88, 0.62), palette.huecoObsidian, palette);
      rackBase.position.set(0, FLOOR_H + 0.44, -3.26);
      structure.add(rackBase);

      for (const vx of [-0.88, 0, 0.88]) {
        const vial = makeInkedMesh(
          new THREE.CylinderGeometry(0.18, 0.18, 1.48, 10),
          vx === 0 ? palette.huecoCeroCrimson : palette.huecoQuartz,
          palette,
          { noEdges: true },
        );
        vial.position.set(vx, FLOOR_H + 1.62, -3.26);
        details.add(vial);

        const cap = makeInkedMesh(new THREE.CylinderGeometry(0.22, 0.22, 0.14, 10), palette.huecoObsidian, palette);
        cap.position.set(vx, FLOOR_H + 2.42, -3.26);
        details.add(cap);
      }
      break;
    }

    case 'hmIntAaronieroHall': {
      // 12x8m 9th Espada Aaroniero's Twilight Colonnaded Hall (Rukia vs Aaroniero arena!)
      addHmCutawayRoomShell(piece, palette, 12.0, 8.0, {
        floorMat: palette.huecoAlabasterShade,
        withFrontDoor: true,
        accentMat: palette.huecoDomeViolet,
        ribCount: 3,
      });

      // Central concentric obsidian battle arena floor ring
      const outerRing = makeInkedMesh(new THREE.CylinderGeometry(2.35, 2.35, 0.02, 24), palette.huecoObsidian, palette, {
        subtleEdges: true,
      });
      outerRing.position.set(0, FLOOR_H + 0.01, 0.15);
      details.add(outerRing);

      const innerArena = makeInkedMesh(new THREE.CylinderGeometry(1.92, 1.92, 0.024, 24), palette.huecoAlabaster, palette, {
        subtleEdges: true,
      });
      innerArena.position.set(0, FLOOR_H + 0.014, 0.15);
      details.add(innerArena);

      // Colonnaded row of 4 shadowy tall gothic pillars flanking the battle floor with stepped capitals
      for (const cx of [-4.2, -2.55, 2.55, 4.2]) {
        const colZ = Math.abs(cx) > 3.5 ? 0.95 : -1.45;
        const base = makeInkedMesh(new THREE.BoxGeometry(0.66, 0.34, 0.66), palette.huecoObsidian, palette);
        base.position.set(cx, FLOOR_H + 0.17, colZ);
        structure.add(base);

        const shaftH = 2.96;
        const shaft = makeInkedMesh(
          new THREE.BoxGeometry(0.46, shaftH, 0.46),
          palette.huecoAlabaster,
          palette,
        );
        shaft.position.set(cx, FLOOR_H + 0.34 + shaftH / 2, colZ);
        structure.add(shaft);

        const collar = makeInkedMesh(new THREE.BoxGeometry(0.58, 0.12, 0.58), palette.huecoObsidian, palette);
        collar.position.set(cx, FLOOR_H + 0.34 + shaftH + 0.06, colZ);
        structure.add(collar);

        const cap = makeInkedMesh(new THREE.BoxGeometry(0.68, 0.16, 0.68), palette.huecoAlabaster, palette);
        cap.position.set(cx, FLOOR_H + 0.34 + shaftH + 0.2, colZ);
        roof.add(cap);
      }

      // Tall shuttered sunlight window niches along back wall (iconic sunlight vulnerability motif)
      for (const wx of [-3.4, 3.4]) {
        const wFrame = makeInkedMesh(new THREE.BoxGeometry(1.55, 2.65, 0.14), palette.huecoObsidian, palette);
        wFrame.position.set(wx, 2.25, -3.59);
        structure.add(wFrame);

        for (let s = -4; s <= 4; s++) {
          const louver = makeInkedMesh(new THREE.BoxGeometry(1.36, 0.12, 0.16), palette.huecoAlabaster, palette, {
            subtleEdges: true,
          });
          louver.position.set(wx, 2.25 + s * 0.26, -3.57);
          louver.rotation.x = 0.28;
          details.add(louver);
        }
      }

      // Rear Aaroniero twin-vessel stasis shrine dais
      const altar = makeInkedMesh(new THREE.BoxGeometry(2.6, 0.52, 1.35), palette.huecoObsidian, palette);
      altar.position.set(0, FLOOR_H + 0.26, -2.95);
      structure.add(altar);

      addHmBioStasisTank(details, palette, 0, FLOOR_H + 0.52, -2.95, palette.huecoDomeViolet, 2.45);
      break;
    }

    case 'hmIntUlquiorraQuarters': {
      // 8x8m 4th Espada Ulquiorra's Stark Geometric High-Tower Solarium
      addHmCutawayRoomShell(piece, palette, 8.0, 8.0, {
        floorMat: palette.huecoAlabaster,
        withFrontDoor: true,
        accentMat: palette.huecoReishiCyan,
        ribCount: 2,
      });

      // Crisp geometric obsidian cross floor inlay
      const crossX = makeInkedMesh(new THREE.BoxGeometry(6.6, 0.016, 0.36), palette.huecoObsidian, palette, {
        subtleEdges: true,
      });
      crossX.position.set(0, FLOOR_H + 0.008, -0.3);
      const crossZ = makeInkedMesh(new THREE.BoxGeometry(0.36, 0.016, 6.2), palette.huecoObsidian, palette, {
        subtleEdges: true,
      });
      crossZ.position.set(0, FLOOR_H + 0.008, -0.3);
      details.add(crossX, crossZ);

      // Towering tall pointed-arch solarium window recess on rear wall overlooking eternal night
      const archWinFrame = makeInkedMesh(new THREE.BoxGeometry(2.8, 2.9, 0.14), palette.huecoObsidian, palette);
      archWinFrame.position.set(0, 2.28, -3.59);
      structure.add(archWinFrame);

      const archWinGlass = makeInkedMesh(new THREE.BoxGeometry(2.48, 2.66, 0.06), palette.huecoDomeViolet, palette, {
        subtleEdges: true,
      });
      archWinGlass.position.set(0, 2.28, -3.54);
      details.add(archWinGlass);

      // Geometric obsidian stone meditation desk + chair + solitary quartz bonsai
      const deskLegL = makeInkedMesh(new THREE.BoxGeometry(0.18, 0.78, 0.88), palette.huecoObsidian, palette);
      deskLegL.position.set(-2.55, FLOOR_H + 0.39, -1.65);
      const deskLegR = makeInkedMesh(new THREE.BoxGeometry(0.18, 0.78, 0.88), palette.huecoObsidian, palette);
      deskLegR.position.set(-1.15, FLOOR_H + 0.39, -1.65);
      const deskTop = makeInkedMesh(new THREE.BoxGeometry(1.72, 0.12, 0.96), palette.huecoAlabaster, palette);
      deskTop.position.set(-1.85, FLOOR_H + 0.84, -1.65);
      structure.add(deskLegL, deskLegR, deskTop);

      addHmEspadaChair(details, palette, -1.85, -0.78, Math.PI, 0.96, palette.huecoObsidian);

      // Monolithic meditation bench on East side
      const bench = makeInkedMesh(new THREE.BoxGeometry(0.76, 0.48, 2.35), palette.huecoAlabasterShade, palette);
      bench.position.set(2.45, FLOOR_H + 0.24, -0.65);
      structure.add(bench);

      const benchTop = makeInkedMesh(new THREE.BoxGeometry(0.8, 0.07, 2.38), palette.huecoObsidian, palette);
      benchTop.position.set(2.45, FLOOR_H + 0.515, -0.65);
      details.add(benchTop);

      addHmQuartzBonsai(details, palette, 2.35, FLOOR_H, -2.55, 0.92);
      addHmReishiBrazier(details, palette, -2.45, FLOOR_H, 0.95, palette.huecoReishiCyan, 1.65);
      break;
    }

    case 'hmIntGrimmjowBarracks': {
      // 12x8m 6th Espada Grimmjow's Combat Training & Arrancar Lounge Hall
      addHmCutawayRoomShell(piece, palette, 12.0, 8.0, {
        floorMat: palette.huecoAlabaster,
        withFrontDoor: true,
        accentMat: palette.huecoReishiCyan,
        ribCount: 3,
      });

      // Recessed circular Cero combat sparring ring in the center
      const ringOuter = makeInkedMesh(new THREE.CylinderGeometry(2.48, 2.48, 0.03, 24), palette.huecoObsidian, palette);
      ringOuter.position.set(0, FLOOR_H + 0.015, -0.2);
      details.add(ringOuter);

      const ringGlow = makeInkedMesh(new THREE.CylinderGeometry(2.16, 2.16, 0.034, 24), palette.huecoReishiCyan, palette, {
        noEdges: true,
      });
      ringGlow.position.set(0, FLOOR_H + 0.017, -0.2);
      details.add(ringGlow);

      const ringDeck = makeInkedMesh(new THREE.CylinderGeometry(2.02, 2.02, 0.038, 24), palette.huecoAlabasterShade, palette, {
        subtleEdges: true,
      });
      ringDeck.position.set(0, FLOOR_H + 0.019, -0.2);
      details.add(ringDeck);

      // Battle-scarred / stepped training monolith pillars flanking the sparring ring
      for (const [px, pz, h] of [
        [-4.1, -2.15, 2.85],
        [-4.1, 1.05, 1.95],
        [4.1, -2.15, 2.5],
        [4.1, 1.05, 3.1],
      ]) {
        const pBase = makeInkedMesh(new THREE.BoxGeometry(0.78, 0.28, 0.78), palette.huecoObsidian, palette);
        pBase.position.set(px, FLOOR_H + 0.14, pz);
        structure.add(pBase);

        const pillar = makeInkedMesh(new THREE.BoxGeometry(0.56, h, 0.56), palette.huecoAlabaster, palette);
        pillar.position.set(px, FLOOR_H + 0.28 + h / 2, pz);
        structure.add(pillar);
      }

      // Rear wall Arrancar Zanpakuto & weapon display rack
      const rackPlinth = makeInkedMesh(new THREE.BoxGeometry(3.6, 0.32, 0.62), palette.huecoObsidian, palette);
      rackPlinth.position.set(0, FLOOR_H + 0.16, -3.15);
      structure.add(rackPlinth);

      for (const sx of [-1.45, 1.45]) {
        const post = makeInkedMesh(new THREE.BoxGeometry(0.14, 1.85, 0.16), palette.huecoObsidian, palette);
        post.position.set(sx, FLOOR_H + 1.24, -3.15);
        structure.add(post);
      }

      // 3 horizontal Arrancar Zanpakuto blades displayed on the rack
      for (let k = 0; k < 3; k++) {
        const ky = FLOOR_H + 0.85 + k * 0.44;
        const blade = makeInkedMesh(new THREE.BoxGeometry(2.65, 0.06, 0.04), palette.metalIron, palette);
        blade.position.set(0.12, ky, -3.15);
        details.add(blade);

        const hilt = makeInkedMesh(new THREE.BoxGeometry(0.46, 0.08, 0.08), palette.huecoReishiCyan, palette, {
          subtleEdges: true,
        });
        hilt.position.set(-1.12, ky, -3.15);
        details.add(hilt);

        const guard = makeInkedMesh(new THREE.BoxGeometry(0.05, 0.22, 0.14), palette.metalGold, palette);
        guard.position.set(-0.88, ky, -3.15);
        details.add(guard);
      }

      // Twin monolithic Arrancar lounge benches along the East/West walls
      for (const side of [-1, 1]) {
        const bench = makeInkedMesh(new THREE.BoxGeometry(0.68, 0.48, 2.2), palette.huecoObsidian, palette);
        bench.position.set(side * 5.05, FLOOR_H + 0.24, -0.55);
        structure.add(bench);

        const cushion = makeInkedMesh(new THREE.BoxGeometry(0.58, 0.08, 2.08), palette.huecoAlabaster, palette, {
          subtleEdges: true,
        });
        cushion.position.set(side * 5.05, FLOOR_H + 0.52, -0.55);
        details.add(cushion);
      }
      break;
    }

    case 'hmIntTresBestiasLounge': {
      // 12x8m Harribel / Fracción Aristocratic Hueco Mundo Salon Quarters
      addHmCutawayRoomShell(piece, palette, 12.0, 8.0, {
        floorMat: palette.huecoAlabaster,
        withFrontDoor: true,
        accentMat: palette.huecoQuartz,
        ribCount: 3,
      });

      // Elevated U-shaped alabaster aristocratic divan lounge around a central obsidian hearth table
      const rug = makeInkedMesh(new THREE.BoxGeometry(7.2, 0.016, 4.4), palette.huecoObsidian, palette, {
        subtleEdges: true,
      });
      rug.position.set(0, FLOOR_H + 0.008, -0.55);
      details.add(rug);

      // Rear divan sofa
      const backSofaBase = makeInkedMesh(new THREE.BoxGeometry(4.4, 0.44, 1.05), palette.huecoAlabaster, palette);
      backSofaBase.position.set(0, FLOOR_H + 0.22, -2.15);
      structure.add(backSofaBase);

      const backSofaBack = makeInkedMesh(new THREE.BoxGeometry(4.4, 0.72, 0.24), palette.huecoAlabaster, palette);
      backSofaBack.position.set(0, FLOOR_H + 0.76, -2.55);
      structure.add(backSofaBack);

      const backCushion = makeInkedMesh(new THREE.BoxGeometry(4.15, 0.14, 0.84), palette.huecoDomeViolet, palette);
      backCushion.position.set(0, FLOOR_H + 0.51, -2.06);
      details.add(backCushion);

      // Left & right flanking divan sofas
      for (const side of [-1, 1]) {
        const sideBase = makeInkedMesh(new THREE.BoxGeometry(1.02, 0.44, 2.75), palette.huecoAlabaster, palette);
        sideBase.position.set(side * 2.75, FLOOR_H + 0.22, -0.45);
        structure.add(sideBase);

        const sideBack = makeInkedMesh(new THREE.BoxGeometry(0.24, 0.72, 2.75), palette.huecoAlabaster, palette);
        sideBack.position.set(side * 3.14, FLOOR_H + 0.76, -0.45);
        structure.add(sideBack);

        const sideCushion = makeInkedMesh(new THREE.BoxGeometry(0.8, 0.14, 2.52), palette.huecoQuartz, palette);
        sideCushion.position.set(side * 2.66, FLOOR_H + 0.51, -0.45);
        details.add(sideCushion);
      }

      // Low monolithic central obsidian salon table with glowing Reishi hearth core & tea service
      const lowTable = makeInkedMesh(new THREE.BoxGeometry(2.45, 0.42, 1.35), palette.huecoObsidian, palette);
      lowTable.position.set(0, FLOOR_H + 0.21, -0.45);
      structure.add(lowTable);

      const hearthWell = makeInkedMesh(new THREE.BoxGeometry(0.92, 0.08, 0.46), palette.huecoReishiCyan, palette, {
        noEdges: true,
      });
      hearthWell.position.set(0, FLOOR_H + 0.44, -0.45);
      details.add(hearthWell);

      addHmTeaService(details, palette, -0.82, FLOOR_H + 0.42, -0.45);

      // Decorative quartz crystal bonsai planters + Reishi braziers in the rear corners
      addHmQuartzBonsai(details, palette, -4.55, FLOOR_H, -2.65, 1.15);
      addHmQuartzBonsai(details, palette, 4.55, FLOOR_H, -2.65, 1.15);
      addHmReishiBrazier(details, palette, -4.55, FLOOR_H, 1.25, palette.huecoQuartz, 1.72);
      addHmReishiBrazier(details, palette, 4.55, FLOOR_H, 1.25, palette.huecoQuartz, 1.72);
      break;
    }

    // ------------------------------------------------------------------------
    // CATEGORY 3 — HUECO MUNDO INTERIOR FURNITURE & PROP SETS (6 pieces, 4x4m)
    // ------------------------------------------------------------------------

    case 'hmIntEspadaTableSet': {
      addHmFloorSlab(foundation, palette, 4.0, 4.0, palette.huecoAlabaster, 'HM_Int_TablePropFloor');

      const rug = makeInkedMesh(new THREE.BoxGeometry(3.2, 0.016, 3.2), palette.huecoObsidian, palette, {
        subtleEdges: true,
      });
      rug.position.y = FLOOR_H + 0.008;
      details.add(rug);

      for (const px of [-1.05, 1.05]) {
        const leg = makeInkedMesh(new THREE.BoxGeometry(0.42, 0.82, 0.96), palette.huecoObsidian, palette);
        leg.position.set(px, FLOOR_H + 0.41, 0);
        structure.add(leg);
      }

      const top = makeInkedMesh(new THREE.BoxGeometry(3.12, 0.14, 1.48), palette.huecoAlabaster, palette);
      top.position.y = FLOOR_H + 0.89;
      structure.add(top);

      addHmTeaService(details, palette, 0, FLOOR_H + 0.96, 0);

      for (const cx of [-0.78, 0.78]) {
        addHmEspadaChair(details, palette, cx, -1.22, 0, 0.96, palette.huecoDomeViolet);
        addHmEspadaChair(details, palette, cx, 1.22, Math.PI, 0.96, palette.huecoDomeViolet);
      }
      break;
    }

    case 'hmIntThroneDaisProp': {
      addHmFloorSlab(foundation, palette, 4.0, 4.0, palette.huecoAlabaster, 'HM_Int_ThronePropFloor');

      const step1 = makeInkedMesh(new THREE.BoxGeometry(3.4, 0.24, 3.2), palette.huecoAlabasterShade, palette);
      step1.position.set(0, FLOOR_H + 0.12, -0.15);
      structure.add(step1);

      const step2 = makeInkedMesh(new THREE.BoxGeometry(2.3, 0.24, 2.2), palette.huecoObsidian, palette);
      step2.position.set(0, FLOOR_H + 0.36, -0.45);
      structure.add(step2);

      const chairWrap = new THREE.Group();
      chairWrap.position.y = 0.48;
      structure.add(chairWrap);
      addHmEspadaChair(chairWrap, palette, 0, -0.58, 0, 1.34, palette.huecoCeroCrimson);

      for (const side of [-1, 1]) {
        addHmReishiBrazier(details, palette, side * 1.38, FLOOR_H + 0.24, 0.85, palette.huecoReishiCyan, 1.62);
      }
      break;
    }

    case 'hmIntBioStasisPod': {
      addHmFloorSlab(foundation, palette, 4.0, 4.0, palette.labTile, 'HM_Int_BioPodFloor');

      addHmBioStasisTank(structure, palette, -0.78, FLOOR_H, -0.42, palette.huecoCeroCrimson, 3.25);
      addHmLabConsole(details, palette, 0.92, FLOOR_H, 0.72, -Math.PI * 0.28);

      // Connecting floor conduit pipe
      const conduit = makeInkedMesh(new THREE.BoxGeometry(1.45, 0.06, 0.22), palette.huecoObsidian, palette, {
        subtleEdges: true,
      });
      conduit.position.set(0.08, FLOOR_H + 0.03, 0.18);
      conduit.rotation.y = -0.55;
      details.add(conduit);
      break;
    }

    case 'hmIntQuartzAlcoveProp': {
      addHmFloorSlab(foundation, palette, 4.0, 4.0, palette.huecoAlabaster, 'HM_Int_QuartzAlcoveFloor');

      // Sculpted Las Noches rear alcove backdrop frame (strictly inside ±1.96m)
      const backWall = makeInkedMesh(new THREE.BoxGeometry(3.64, 3.4, 0.28), palette.huecoAlabaster, palette);
      backWall.position.set(0, FLOOR_H + 1.7, -1.62);
      structure.add(backWall);

      const archHeader = makeInkedMesh(new THREE.BoxGeometry(3.72, 0.22, 0.36), palette.huecoObsidian, palette);
      archHeader.position.set(0, FLOOR_H + 3.51, -1.62);
      roof.add(archHeader);

      const glowingPanel = makeInkedMesh(
        new THREE.BoxGeometry(1.86, 2.6, 0.04),
        palette.huecoReishiTile,
        palette,
        { subtleEdges: true },
      );
      glowingPanel.position.set(0, FLOOR_H + 1.66, -1.46);
      details.add(glowingPanel);

      addHmQuartzBonsai(details, palette, 0, FLOOR_H, -0.72, 1.22);

      for (const side of [-1, 1]) {
        addHmReishiBrazier(details, palette, side * 1.32, FLOOR_H, -0.92, palette.huecoQuartz, 1.48);
      }

      // Front minimalist obsidian viewing bench
      const bench = makeInkedMesh(new THREE.BoxGeometry(2.1, 0.44, 0.62), palette.huecoObsidian, palette);
      bench.position.set(0, FLOOR_H + 0.22, 1.05);
      structure.add(bench);
      break;
    }

    case 'hmIntArrancarBedSet': {
      addHmFloorSlab(foundation, palette, 4.0, 4.0, palette.huecoAlabaster, 'HM_Int_BedPropFloor');

      // Minimalist Las Noches monolithic platform bed
      const platform = makeInkedMesh(new THREE.BoxGeometry(1.92, 0.32, 2.52), palette.huecoAlabasterShade, palette);
      platform.position.set(-0.55, FLOOR_H + 0.16, -0.15);
      structure.add(platform);

      const mattress = makeInkedMesh(new THREE.BoxGeometry(1.78, 0.22, 2.38), palette.plaster, palette);
      mattress.position.set(-0.55, FLOOR_H + 0.43, -0.15);
      details.add(mattress);

      const blanket = makeInkedMesh(new THREE.BoxGeometry(1.8, 0.08, 1.48), palette.huecoDomeViolet, palette, {
        subtleEdges: true,
      });
      blanket.position.set(-0.55, FLOOR_H + 0.56, 0.28);
      details.add(blanket);

      const pillow = makeInkedMesh(new THREE.BoxGeometry(1.06, 0.14, 0.44), palette.plaster, palette, {
        subtleEdges: true,
      });
      pillow.position.set(-0.55, FLOOR_H + 0.61, -1.04);
      details.add(pillow);

      const headboard = makeInkedMesh(new THREE.BoxGeometry(2.04, 1.24, 0.16), palette.huecoObsidian, palette);
      headboard.position.set(-0.55, FLOOR_H + 0.62, -1.48);
      structure.add(headboard);

      // Bedside pedestal table + tall arched floor mirror
      const nightStand = makeInkedMesh(new THREE.BoxGeometry(0.68, 0.58, 0.68), palette.huecoObsidian, palette);
      nightStand.position.set(1.08, FLOOR_H + 0.29, -1.05);
      structure.add(nightStand);

      addHmTeaService(details, palette, 1.08, FLOOR_H + 0.58, -1.05);

      const mirrorBase = makeInkedMesh(new THREE.BoxGeometry(0.76, 0.12, 0.44), palette.huecoObsidian, palette);
      mirrorBase.position.set(1.18, FLOOR_H + 0.06, 0.72);
      structure.add(mirrorBase);

      const mirrorFrame = makeInkedMesh(new THREE.BoxGeometry(0.68, 1.92, 0.09), palette.huecoObsidian, palette);
      mirrorFrame.position.set(1.18, FLOOR_H + 1.08, 0.72);
      mirrorFrame.rotation.y = -0.38;
      structure.add(mirrorFrame);

      const mirrorGlass = makeInkedMesh(new THREE.BoxGeometry(0.54, 1.76, 0.04), palette.karakuraGlass, palette, {
        subtleEdges: true,
      });
      mirrorGlass.position.set(1.15, FLOOR_H + 1.08, 0.76);
      mirrorGlass.rotation.y = -0.38;
      details.add(mirrorGlass);
      break;
    }

    case 'hmIntGargantaTerminal': {
      addHmFloorSlab(foundation, palette, 4.0, 4.0, palette.huecoAlabaster, 'HM_Int_GargantaFloor');

      // Elevated octagonal dimensional portal pad
      const pad = makeInkedMesh(new THREE.CylinderGeometry(1.42, 1.56, 0.22, 8), palette.huecoObsidian, palette);
      pad.position.set(0, FLOOR_H + 0.11, -0.35);
      structure.add(pad);

      // Twin Reishi stabilizer pylons framing the Garganta dimensional tear
      addHmPointedArchRib(structure, roof, palette, 3.36, 0, -0.35, 0, 0.36, 0.38);

      // Glowing dimensional Garganta tear core framed cleanly inside the arch
      const rift = makeInkedMesh(new THREE.BoxGeometry(2.24, 2.86, 0.08), palette.huecoGarganta, palette, {
        noEdges: true,
      });
      rift.position.set(0, FLOOR_H + 1.65, -0.35);
      details.add(rift);

      // Front obsidian Garganta control console plinth
      addHmLabConsole(details, palette, 0, FLOOR_H, 1.32, 0);
      break;
    }
  }

  return piece;
}
