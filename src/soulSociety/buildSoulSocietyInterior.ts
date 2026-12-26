import * as THREE from 'three';
import { KIT_PIECE_MAP, SoulSocietyInteriorPieceId } from './kitSpecs';
import { SoulSocietyMaterialPalette } from './mangaMaterials';
import { BuiltKitPiece } from './buildKitPieces';
import { makeInkedMesh } from './geometryHelpers';

const WALL_H = 3.6;
const FLOOR_H = 0.18;
const WALL_D = 0.32; // flush ±0.16m wall thickness for 1:1 modular snapping

function createEmptyInteriorPiece(pieceId: SoulSocietyInteriorPieceId): BuiltKitPiece {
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
 * Adds a flush grounded floor slab (y = 0..0.18m) with dark timber edge trim.
 */
function addFloorSlab(
  parent: THREE.Group,
  palette: SoulSocietyMaterialPalette,
  w: number,
  d: number,
  mat: THREE.MeshStandardMaterial,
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
    new THREE.BoxGeometry(Math.max(0.4, w - 0.08), 0.06, Math.max(0.4, d - 0.08)),
    mat,
    palette,
    { name, subtleEdges: true },
  );
  top.position.y = 0.15;
  parent.add(top);
}

/**
 * Adds a standard Japanese timber-and-plaster interior wall run along local X
 * (width `len`, height `WALL_H = 3.6m`, depth `WALL_D = 0.32m`).
 * Includes grounded timber sill, cedar koshi-ita wainscoting, shikkui plaster panel,
 * nageshi mid-rail, carved ranma wooden transom bars, and top kamoi crown beam.
 */
function addPlasterWallRun(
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
    plasterMat?: THREE.MeshStandardMaterial;
    baseY?: number;
  } = {},
): void {
  const group = new THREE.Group();
  group.position.set(cx, 0, cz);
  group.rotation.y = rotY;
  structure.add(group);

  const roofGroup = new THREE.Group();
  roofGroup.position.set(cx, 0, cz);
  roofGroup.rotation.y = rotY;
  roof.add(roofGroup);

  const detGroup = new THREE.Group();
  detGroup.position.set(cx, 0, cz);
  detGroup.rotation.y = rotY;
  details.add(detGroup);

  // Horizontal timber rails are recessed 1.5cm inside pillar faces (0.29 vs WALL_D=0.32)
  // and inset 1.2cm behind outer end posts so horizontal layers NEVER share the ±len/2 end cap plane.
  const railD = WALL_D - 0.03;
  const baseY = options.baseY ?? 0;
  const withEnds = options.withEndPosts !== false;
  const hasNegPost = withEnds && !options.skipNegEndPost;
  const hasPosPost = withEnds && !options.skipPosEndPost;
  const insetNeg = hasNegPost ? 0.012 : 0;
  const insetPos = hasPosPost ? 0.012 : 0;
  const infillLen = Math.max(0.2, len - insetNeg - insetPos);
  const infillX = (insetNeg - insetPos) * 0.5;

  // Grounded sill beam (y = baseY..0.22)
  const sillH = Math.max(0.06, 0.22 - baseY);
  const sill = makeInkedMesh(new THREE.BoxGeometry(infillLen, sillH, railD), palette.woodDark, palette);
  sill.position.set(infillX, baseY + sillH * 0.5, 0);
  group.add(sill);

  // Lower dark cedar wainscoting (koshi-ita, y = 0.22..1.02)
  const wainscot = makeInkedMesh(
    new THREE.BoxGeometry(infillLen, 0.8, 0.24),
    palette.woodWarm,
    palette,
  );
  wainscot.position.set(infillX, 0.62, 0);
  group.add(wainscot);

  // Wainscot chair-rail molding (y = 1.02..1.11)
  const chairRail = makeInkedMesh(
    new THREE.BoxGeometry(infillLen, 0.09, railD),
    palette.woodDark,
    palette,
  );
  chairRail.position.set(infillX, 1.065, 0);
  group.add(chairRail);

  // Upper Shikkui plaster wall bay (y = 1.11..2.66)
  const plaster = makeInkedMesh(
    new THREE.BoxGeometry(infillLen, 1.55, 0.2),
    options.plasterMat ?? palette.plaster,
    palette,
  );
  plaster.position.set(infillX, 1.885, 0);
  group.add(plaster);

  // Mid-upper Nageshi tie beam (y = 2.66..2.80)
  const nageshi = makeInkedMesh(
    new THREE.BoxGeometry(infillLen, 0.14, railD),
    palette.woodDark,
    palette,
  );
  nageshi.position.set(infillX, 2.73, 0);
  group.add(nageshi);

  // Transom (Ranma) frame & wooden lattice mullions (y = 2.80..3.42, backing 0.60m so slats never fight top/bottom)
  const transomBacking = makeInkedMesh(
    new THREE.BoxGeometry(infillLen, 0.6, 0.08),
    palette.shoji,
    palette,
    { subtleEdges: true },
  );
  transomBacking.position.set(infillX, 3.11, 0);
  detGroup.add(transomBacking);

  const slatCount = Math.max(3, Math.floor(len / 0.48));
  for (let i = 0; i < slatCount; i++) {
    const sx = -len * 0.5 + ((i + 0.5) / slatCount) * len;
    const slat = makeInkedMesh(
      new THREE.BoxGeometry(0.055, 0.62, 0.14),
      palette.woodDark,
      palette,
      { subtleEdges: true },
    );
    slat.position.set(sx, 3.11, 0);
    detGroup.add(slat);
  }

  // End Hashira pillars & intermediate bay studs (y = baseY..3.42, full WALL_D=0.32 proud framing)
  if (withEnds) {
    const postH = WALL_H - 0.18 - baseY;
    const postCount = Math.max(2, Math.round(len / 2.0) + 1);
    for (let i = 0; i < postCount; i++) {
      if (i === 0 && options.skipNegEndPost) continue;
      if (i === postCount - 1 && options.skipPosEndPost) continue;
      const px =
        postCount === 1
          ? 0
          : -len * 0.5 + 0.14 + (i / (postCount - 1)) * (len - 0.28);
      const post = makeInkedMesh(
        new THREE.BoxGeometry(0.28, postH, WALL_D),
        palette.woodDark,
        palette,
      );
      post.position.set(px, baseY + postH * 0.5, 0);
      group.add(post);
    }
  }

  // Top Kamoi lintel crown beam resting cleanly ON TOP of y = 3.42 (zero overlap with posts)
  const topBeam = makeInkedMesh(
    new THREE.BoxGeometry(len, 0.18, WALL_D),
    palette.woodDark,
    palette,
    { name: 'Interior_Crown_Beam' },
  );
  topBeam.position.y = WALL_H - 0.09;
  roofGroup.add(topBeam);
}

/**
 * Adds a sleek 1.08m Japanese architectural cutaway dado wall along the East (+X) edge of a room
 * (hinoki koshi-ita lower paneling + shikkui plaster band + dark cedar chair-rail cap + front post),
 * keeping front-right 3/4 sightlines 100% unobstructed while framing the tatami/hinoki floor cleanly.
 */
function addJapaneseCutawayEastWall(
  structure: THREE.Group,
  details: THREE.Group,
  palette: SoulSocietyMaterialPalette,
  length: number,
  x: number,
  z: number,
  plasterMat: THREE.MeshStandardMaterial = palette.plaster,
): void {
  const dadoH = 1.08;
  const wallT = WALL_D;

  // Ground dark-cedar sill plate (Dodai)
  const sill = makeInkedMesh(
    new THREE.BoxGeometry(wallT, 0.08, length),
    palette.woodDark,
    palette,
    { subtleEdges: true },
  );
  sill.position.set(x, FLOOR_H + 0.04, z);
  structure.add(sill);

  // Warm hinoki Koshi-ita vertical wainscot panel band
  const koshi = makeInkedMesh(
    new THREE.BoxGeometry(wallT - 0.04, 0.54, length - 0.04),
    palette.woodWarm,
    palette,
    { subtleEdges: true },
  );
  koshi.position.set(x, FLOOR_H + 0.35, z);
  structure.add(koshi);

  // Shikkui plaster upper dado strip
  const plasterBand = makeInkedMesh(
    new THREE.BoxGeometry(wallT - 0.05, 0.22, length - 0.04),
    plasterMat,
    palette,
    { subtleEdges: true },
  );
  plasterBand.position.set(x, FLOOR_H + 0.73, z);
  structure.add(plasterBand);

  // Dark cedar architectural cutaway cap rail (Kasagi)
  const cap = makeInkedMesh(
    new THREE.BoxGeometry(wallT + 0.04, 0.08, length + 0.04),
    palette.woodDark,
    palette,
  );
  cap.position.set(x, FLOOR_H + 0.88, z);
  structure.add(cap);

  // Intermediate vertical cedar dado studs + front corner stub post
  const studCount = Math.max(2, Math.round(length / 2.4));
  for (let i = 1; i <= studCount; i++) {
    const sz = z - length * 0.5 + (i / studCount) * length - (i === studCount ? 0.1 : 0);
    const isEnd = i === studCount;
    const post = makeInkedMesh(
      new THREE.BoxGeometry(isEnd ? wallT + 0.02 : wallT - 0.01, dadoH - FLOOR_H + 0.04, isEnd ? 0.2 : 0.14),
      palette.woodDark,
      palette,
      { subtleEdges: !isEnd },
    );
    post.position.set(x, FLOOR_H + (dadoH - FLOOR_H + 0.04) * 0.5, sz);
    details.add(post);
  }
}

/**
 * Adds a standing Japanese Andon paper lantern floor lamp (grounded at `baseY`)
 * with kumiko lattice mid-rails and curved carrying handle.
 */
function addAndonLamp(
  parent: THREE.Group,
  palette: SoulSocietyMaterialPalette,
  x: number,
  baseY: number,
  z: number,
  scale = 1.0,
): void {
  const g = new THREE.Group();
  g.position.set(x, baseY, z);
  g.scale.setScalar(scale);
  parent.add(g);

  const foot = makeInkedMesh(new THREE.BoxGeometry(0.48, 0.08, 0.48), palette.woodDark, palette);
  foot.position.y = 0.04;
  g.add(foot);

  const innerBase = makeInkedMesh(new THREE.BoxGeometry(0.36, 0.05, 0.36), palette.woodWarm, palette, {
    subtleEdges: true,
  });
  innerBase.position.y = 0.105;
  g.add(innerBase);

  for (const sx of [-0.16, 0.16]) {
    for (const sz of [-0.16, 0.16]) {
      const leg = makeInkedMesh(new THREE.BoxGeometry(0.05, 0.92, 0.05), palette.woodDark, palette);
      leg.position.set(sx, 0.5, sz);
      g.add(leg);
    }
  }

  const shade = makeInkedMesh(
    new THREE.BoxGeometry(0.31, 0.58, 0.31),
    palette.lanternGlow,
    palette,
    { name: 'Andon_Shade', subtleEdges: true },
  );
  shade.position.y = 0.62;
  g.add(shade);

  // Traditional Kumiko horizontal wooden lattice rings wrapping the paper shade
  for (const ry of [0.45, 0.62, 0.79]) {
    const ring = makeInkedMesh(new THREE.BoxGeometry(0.34, 0.025, 0.34), palette.woodDark, palette, {
      noEdges: true,
    });
    ring.position.y = ry;
    g.add(ring);
  }

  const cap = makeInkedMesh(new THREE.BoxGeometry(0.44, 0.06, 0.44), palette.woodDark, palette);
  cap.position.y = 0.96;
  g.add(cap);

  const handle = makeInkedMesh(new THREE.BoxGeometry(0.28, 0.04, 0.05), palette.metalGold, palette, {
    subtleEdges: true,
  });
  handle.position.y = 1.01;
  g.add(handle);
}

/**
 * Adds a woven/silk Zabuton floor cushion grounded at `baseY`.
 */
function addZabuton(
  parent: THREE.Group,
  palette: SoulSocietyMaterialPalette,
  x: number,
  baseY: number,
  z: number,
  mat: THREE.MeshStandardMaterial = palette.lacquerAccent,
): void {
  const pad = makeInkedMesh(new THREE.BoxGeometry(0.76, 0.1, 0.76), mat, palette, {
    subtleEdges: true,
  });
  pad.position.set(x, baseY + 0.05, z);
  parent.add(pad);

  const crown = makeInkedMesh(new THREE.BoxGeometry(0.6, 0.125, 0.6), mat, palette, {
    noEdges: true,
  });
  crown.position.set(x, baseY + 0.0625, z);
  parent.add(crown);

  // Central silk tuft button & corner gold tassels
  const tuft = makeInkedMesh(new THREE.CylinderGeometry(0.04, 0.04, 0.02, 8), palette.metalGold, palette, {
    noEdges: true,
  });
  tuft.position.set(x, baseY + 0.13, z);
  parent.add(tuft);
}

/**
 * Adds a traditional Zanpakuto katana stand (Katana-kake) with twin sheathed blades.
 */
function addKatanaRack(
  parent: THREE.Group,
  palette: SoulSocietyMaterialPalette,
  x: number,
  baseY: number,
  z: number,
  rotY = 0,
): void {
  const g = new THREE.Group();
  g.position.set(x, baseY, z);
  g.rotation.y = rotY;
  parent.add(g);

  const base = makeInkedMesh(new THREE.BoxGeometry(0.72, 0.06, 0.24), palette.woodDark, palette);
  base.position.y = 0.03;
  g.add(base);

  for (const sx of [-0.24, 0.24]) {
    const upright = makeInkedMesh(
      new THREE.BoxGeometry(0.06, 0.56, 0.12),
      palette.woodDark,
      palette,
    );
    upright.position.set(sx, 0.31, 0);
    g.add(upright);
  }

  for (const [sy, len] of [
    [0.34, 0.96],
    [0.52, 1.18],
  ] as const) {
    const scabbard = makeInkedMesh(
      new THREE.BoxGeometry(len, 0.055, 0.055),
      palette.metalIron,
      palette,
      { subtleEdges: true },
    );
    scabbard.position.set(0, sy, 0);
    g.add(scabbard);

    const tsuba = makeInkedMesh(
      new THREE.BoxGeometry(0.03, 0.11, 0.11),
      palette.metalGold,
      palette,
    );
    tsuba.position.set(len * 0.28, sy, 0);
    g.add(tsuba);

    const hilt = makeInkedMesh(
      new THREE.BoxGeometry(0.24, 0.06, 0.06),
      palette.plaster,
      palette,
      { subtleEdges: true },
    );
    hilt.position.set(len * 0.28 + 0.13, sy, 0);
    g.add(hilt);
  }
}

/**
 * Adds a Bleach Gotei 13 Captain's low lacquered writing desk (Fuzukue) with scroll stacks & tea tray.
 */
function addCaptainDesk(
  parent: THREE.Group,
  palette: SoulSocietyMaterialPalette,
  x: number,
  baseY: number,
  z: number,
  rotY = 0,
): void {
  const g = new THREE.Group();
  g.position.set(x, baseY, z);
  g.rotation.y = rotY;
  parent.add(g);

  // Heavy lacquered tabletop
  const top = makeInkedMesh(new THREE.BoxGeometry(1.85, 0.1, 0.96), palette.woodDark, palette, {
    name: 'Captain_Desk_Top',
  });
  top.position.y = 0.52;
  g.add(top);

  const goldInlay = makeInkedMesh(
    new THREE.BoxGeometry(1.76, 0.02, 0.86),
    palette.woodWarm,
    palette,
    { subtleEdges: true },
  );
  goldInlay.position.y = 0.575;
  g.add(goldInlay);

  // Side drawer pedestals with carved kick-rails & twin brass drawer pulls
  for (const sx of [-0.66, 0.66]) {
    const ped = makeInkedMesh(new THREE.BoxGeometry(0.42, 0.48, 0.82), palette.woodDark, palette);
    ped.position.set(sx, 0.24, 0);
    g.add(ped);

    for (const py of [0.18, 0.36]) {
      const pull = makeInkedMesh(new THREE.BoxGeometry(0.16, 0.035, 0.04), palette.metalGold, palette);
      pull.position.set(sx, py, 0.42);
      g.add(pull);
    }
  }

  // Modesty panel linking both pedestals cleanly
  const modesty = makeInkedMesh(new THREE.BoxGeometry(0.92, 0.36, 0.06), palette.woodDark, palette, {
    subtleEdges: true,
  });
  modesty.position.set(0, 0.3, -0.32);
  g.add(modesty);

  // Stacks of Seireitei mission paperwork & rolled sealed dispatches
  const stackA = makeInkedMesh(new THREE.BoxGeometry(0.36, 0.16, 0.46), palette.plaster, palette);
  stackA.position.set(-0.56, 0.66, -0.08);
  g.add(stackA);

  const stackB = makeInkedMesh(new THREE.BoxGeometry(0.34, 0.1, 0.42), palette.shoji, palette);
  stackB.position.set(-0.52, 0.79, -0.06);
  stackB.rotation.y = 0.18;
  g.add(stackB);

  const rolledScroll = makeInkedMesh(
    new THREE.CylinderGeometry(0.035, 0.035, 0.38, 8),
    palette.lacquerAccent,
    palette,
    { subtleEdges: true },
  );
  rolledScroll.rotation.z = Math.PI / 2;
  rolledScroll.position.set(-0.54, 0.61, 0.26);
  g.add(rolledScroll);

  // Unrolled mission scroll in center + inkstone + brush + vermilion Hanko seal
  const openScroll = makeInkedMesh(
    new THREE.BoxGeometry(0.54, 0.025, 0.36),
    palette.plaster,
    palette,
    { subtleEdges: true },
  );
  openScroll.position.set(0.05, 0.59, 0.06);
  g.add(openScroll);

  const inkstone = makeInkedMesh(
    new THREE.BoxGeometry(0.14, 0.04, 0.22),
    palette.metalIron,
    palette,
  );
  inkstone.position.set(0.46, 0.6, -0.16);
  g.add(inkstone);

  const brush = makeInkedMesh(
    new THREE.CylinderGeometry(0.012, 0.014, 0.26, 6),
    palette.woodWarm,
    palette,
    { noEdges: true },
  );
  brush.rotation.x = Math.PI / 2;
  brush.rotation.z = 0.22;
  brush.position.set(0.34, 0.6, -0.14);
  g.add(brush);

  // Red lacquered tea tray, cast-iron teapot & celadon teacup
  const teaTray = makeInkedMesh(
    new THREE.BoxGeometry(0.42, 0.03, 0.36),
    palette.lacquerAccent,
    palette,
  );
  teaTray.position.set(0.62, 0.595, 0.18);
  g.add(teaTray);

  const kettle = makeInkedMesh(
    new THREE.CylinderGeometry(0.055, 0.08, 0.11, 8),
    palette.metalIron,
    palette,
    { subtleEdges: true },
  );
  kettle.position.set(0.52, 0.665, 0.16);
  g.add(kettle);

  const cup = makeInkedMesh(
    new THREE.CylinderGeometry(0.05, 0.04, 0.09, 8),
    palette.rukongaiOlive,
    palette,
  );
  cup.position.set(0.7, 0.655, 0.2);
  g.add(cup);
}

/**
 * Adds a 4-panel hinged folding Byobu screen (gold/sumi-e) grounded at `baseY`.
 */
function addFoldingByobu(
  parent: THREE.Group,
  palette: SoulSocietyMaterialPalette,
  x: number,
  baseY: number,
  z: number,
  panelMat: THREE.MeshStandardMaterial = palette.fusumaArt,
  panelH = 1.65,
): void {
  const g = new THREE.Group();
  g.position.set(x, baseY, z);
  parent.add(g);

  const offsets: Array<[number, number, number]> = [
    [-1.08, 0.14, 0.24],
    [-0.36, -0.04, -0.22],
    [0.36, -0.04, 0.22],
    [1.08, 0.14, -0.24],
  ];
  for (const [px, pz, ry] of offsets) {
    const panel = makeInkedMesh(
      new THREE.BoxGeometry(0.76, panelH, 0.07),
      panelMat,
      palette,
      { name: 'Byobu_Screen_Panel' },
    );
    panel.position.set(px, panelH * 0.5, pz);
    panel.rotation.y = ry;
    g.add(panel);
  }
}

/**
 * Adds a recessed Tokonoma scroll display alcove with hanging Kakejiku scroll,
 * vase, and Katana rack grounded at `baseY`.
 */
function addTokonomaDisplay(
  structure: THREE.Group,
  details: THREE.Group,
  palette: SoulSocietyMaterialPalette,
  cx: number,
  baseY: number,
  cz: number,
  w = 2.6,
): void {
  const alcoveH = WALL_H - baseY - 0.18;

  // Raised glossy dark-lacquer Tokonoma hearthboard (Toko-kamachi)
  const dais = makeInkedMesh(
    new THREE.BoxGeometry(w, 0.18, 0.96),
    palette.woodDark,
    palette,
    { name: 'Tokonoma_Dais' },
  );
  dais.position.set(cx, baseY + 0.09, cz);
  structure.add(dais);

  // Left square framing post + right natural gnarled Toko-bashira alcove pillar
  const leftPost = makeInkedMesh(
    new THREE.BoxGeometry(0.18, alcoveH, 0.18),
    palette.woodDark,
    palette,
  );
  leftPost.position.set(cx - w * 0.5 + 0.09, baseY + alcoveH * 0.5, cz + 0.39);
  structure.add(leftPost);

  const tokoPost = makeInkedMesh(
    new THREE.CylinderGeometry(0.11, 0.13, alcoveH, 8),
    palette.bark,
    palette,
    { name: 'Toko_Bashira_Post' },
  );
  tokoPost.position.set(cx + w * 0.5 - 0.09, baseY + alcoveH * 0.5, cz + 0.39);
  structure.add(tokoPost);

  // Traditional dropped Tokonoma upper header fascia (Otoshi-gake) butt-jointed cleanly between posts
  const otoshiBeam = makeInkedMesh(
    new THREE.BoxGeometry(w - 0.36, 0.14, 0.16),
    palette.woodDark,
    palette,
  );
  otoshiBeam.position.set(cx, WALL_H - 0.72, cz + 0.39);
  structure.add(otoshiBeam);

  const otoshiPlaster = makeInkedMesh(
    new THREE.BoxGeometry(w - 0.36, 0.48, 0.12),
    palette.plaster,
    palette,
    { subtleEdges: true },
  );
  otoshiPlaster.position.set(cx, WALL_H - 0.42, cz + 0.39);
  structure.add(otoshiPlaster);

  // Dark-cedar top ceiling lintel capping the Tokonoma frame & twin tie joists back to rear wall
  const otoshiTopCap = makeInkedMesh(
    new THREE.BoxGeometry(w, 0.18, 0.18),
    palette.woodDark,
    palette,
  );
  otoshiTopCap.position.set(cx, WALL_H - 0.09, cz + 0.39);
  structure.add(otoshiTopCap);

  for (const sx of [-1, 1]) {
    const tieJoist = makeInkedMesh(
      new THREE.BoxGeometry(0.16, 0.18, 0.76),
      palette.woodDark,
      palette,
    );
    tieJoist.position.set(cx + sx * (w * 0.5 - 0.09), WALL_H - 0.09, cz - 0.08);
    structure.add(tieJoist);
  }

  // Hanging Kakejiku calligraphy scroll mounted flush to alcove back wall
  const scrollMount = makeInkedMesh(
    new THREE.BoxGeometry(0.92, 1.88, 0.06),
    palette.kakejikuScroll,
    palette,
    { name: 'Tokonoma_Kakejiku_Scroll' },
  );
  scrollMount.position.set(cx, baseY + 1.98, cz - 0.46);
  details.add(scrollMount);

  const scrollRodTop = makeInkedMesh(
    new THREE.CylinderGeometry(0.035, 0.035, 1.04, 8),
    palette.woodDark,
    palette,
  );
  scrollRodTop.rotation.z = Math.PI / 2;
  scrollRodTop.position.set(cx, baseY + 2.94, cz - 0.46);
  details.add(scrollRodTop);

  const scrollRodBot = makeInkedMesh(
    new THREE.CylinderGeometry(0.038, 0.038, 1.06, 8),
    palette.woodDark,
    palette,
  );
  scrollRodBot.rotation.z = Math.PI / 2;
  scrollRodBot.position.set(cx, baseY + 1.04, cz - 0.46);
  details.add(scrollRodBot);

  // Gilded bronze roller end-caps (Jikusaki) on lower scroll dowel
  for (const side of [-1, 1]) {
    const cap = makeInkedMesh(
      new THREE.CylinderGeometry(0.042, 0.042, 0.06, 8),
      palette.metalGold,
      palette,
    );
    cap.rotation.z = Math.PI / 2;
    cap.position.set(cx + side * 0.54, baseY + 1.04, cz - 0.46);
    details.add(cap);
  }

  // Sculpted ceramic Ikebana vase on lacquered stand with curved cherry blossom bough
  const vaseStand = makeInkedMesh(
    new THREE.BoxGeometry(0.42, 0.05, 0.42),
    palette.lacquerAccent,
    palette,
  );
  vaseStand.position.set(cx - w * 0.32, baseY + 0.205, cz + 0.04);
  details.add(vaseStand);

  const vase = makeInkedMesh(
    new THREE.CylinderGeometry(0.09, 0.16, 0.38, 10),
    palette.stoneDark,
    palette,
  );
  vase.position.set(cx - w * 0.32, baseY + 0.42, cz + 0.04);
  details.add(vase);

  const twig = makeInkedMesh(
    new THREE.CylinderGeometry(0.02, 0.03, 0.46, 6),
    palette.bark,
    palette,
  );
  twig.position.set(cx - w * 0.32 + 0.06, baseY + 0.72, cz + 0.04);
  twig.rotation.z = -0.32;
  details.add(twig);

  const blossom = makeInkedMesh(
    new THREE.DodecahedronGeometry(0.15, 0),
    palette.sakuraPrimary,
    palette,
    { subtleEdges: true },
  );
  blossom.position.set(cx - w * 0.32 + 0.14, baseY + 0.92, cz + 0.04);
  details.add(blossom);

  const blossom2 = makeInkedMesh(
    new THREE.DodecahedronGeometry(0.11, 0),
    palette.sakuraHighlight,
    palette,
    { subtleEdges: true },
  );
  blossom2.position.set(cx - w * 0.32 - 0.06, baseY + 0.78, cz + 0.1);
  details.add(blossom2);

  // Zanpakuto katana rack on right of Tokonoma dais
  addKatanaRack(details, palette, cx + w * 0.24, baseY + 0.18, cz + 0.08, 0);
}

/**
 * Adds a rustic Japanese sunken Irori charcoal hearth with glowing embers,
 * overhead pothook frame, and suspended iron Tetsubin kettle.
 */
function addIroriAssembly(
  structure: THREE.Group,
  details: THREE.Group,
  palette: SoulSocietyMaterialPalette,
  cx: number,
  baseY: number,
  cz: number,
): void {
  // Heavy timber box perimeter curb resting on floor
  const curbW = 1.64;
  const curbT = 0.22;
  for (const sz of [-1, 1]) {
    const rail = makeInkedMesh(
      new THREE.BoxGeometry(curbW, 0.2, curbT),
      palette.woodDark,
      palette,
      { name: 'Irori_Curb' },
    );
    rail.position.set(cx, baseY + 0.1, cz + sz * (curbW * 0.5 - curbT * 0.5));
    structure.add(rail);
  }
  for (const sx of [-1, 1]) {
    const rail = makeInkedMesh(
      new THREE.BoxGeometry(curbT, 0.2, curbW - curbT * 2),
      palette.woodDark,
      palette,
    );
    rail.position.set(cx + sx * (curbW * 0.5 - curbT * 0.5), baseY + 0.1, cz);
    structure.add(rail);
  }

  // Ash bed & glowing charcoal embers
  const ash = makeInkedMesh(new THREE.BoxGeometry(1.22, 0.1, 1.22), palette.stoneDark, palette);
  ash.position.set(cx, baseY + 0.05, cz);
  details.add(ash);

  const embers = makeInkedMesh(
    new THREE.CylinderGeometry(0.32, 0.42, 0.14, 7),
    palette.lanternGlow,
    palette,
    { name: 'Irori_Embers', subtleEdges: true },
  );
  embers.position.set(cx, baseY + 0.14, cz);
  details.add(embers);

  // Iron trivet (Gotoku) + black cast-iron Tetsubin kettle resting over embers
  const trivet = makeInkedMesh(
    new THREE.CylinderGeometry(0.28, 0.34, 0.18, 6),
    palette.metalIron,
    palette,
  );
  trivet.position.set(cx, baseY + 0.22, cz);
  details.add(trivet);

  const kettle = makeInkedMesh(
    new THREE.SphereGeometry(0.26, 8, 6),
    palette.metalIron,
    palette,
    { name: 'Irori_Iron_Kettle' },
  );
  kettle.scale.set(1.05, 0.78, 1.05);
  kettle.position.set(cx, baseY + 0.46, cz);
  details.add(kettle);

  // Sturdy cedar overhead tripod / gallows arm holding Jizaikagi wooden pothook rod cleanly grounded
  const hookPost = makeInkedMesh(
    new THREE.BoxGeometry(0.14, 2.25, 0.14),
    palette.woodDark,
    palette,
  );
  hookPost.position.set(cx - 0.74, baseY + 1.125, cz - 0.74);
  structure.add(hookPost);

  const hookArm = makeInkedMesh(
    new THREE.BoxGeometry(1.18, 0.12, 0.12),
    palette.woodDark,
    palette,
  );
  hookArm.position.set(cx - 0.32, baseY + 2.2, cz - 0.32);
  hookArm.rotation.y = -Math.PI / 4;
  structure.add(hookArm);

  const pothook = makeInkedMesh(
    new THREE.CylinderGeometry(0.03, 0.03, 1.58, 6),
    palette.woodWarm,
    palette,
  );
  pothook.position.set(cx, baseY + 1.42, cz);
  details.add(pothook);

  // Wooden carved fish counterweight (Yokogi) on pothook
  const fish = makeInkedMesh(
    new THREE.BoxGeometry(0.32, 0.12, 0.08),
    palette.woodDark,
    palette,
  );
  fish.position.set(cx, baseY + 1.24, cz);
  details.add(fish);
}

/**
 * Adds a Squad 12 SRDI angled glowing Reishi radar console workstation grounded at `baseY`.
 */
function addLabConsoleUnit(
  parent: THREE.Group,
  palette: SoulSocietyMaterialPalette,
  x: number,
  baseY: number,
  z: number,
  rotY = 0,
): void {
  const g = new THREE.Group();
  g.position.set(x, baseY, z);
  g.rotation.y = rotY;
  parent.add(g);

  const base = makeInkedMesh(
    new THREE.BoxGeometry(2.15, 0.88, 0.86),
    palette.huecoObsidian,
    palette,
    { name: 'SRDI_Console_Desk' },
  );
  base.position.y = 0.44;
  g.add(base);

  // Side armored stabilizer fins + glowing front cyan status bar
  for (const side of [-1, 1]) {
    const fin = makeInkedMesh(new THREE.BoxGeometry(0.1, 0.96, 0.96), palette.metalIron, palette);
    fin.position.set(side * 1.06, 0.48, 0.02);
    g.add(fin);
  }

  const frontStatus = makeInkedMesh(new THREE.BoxGeometry(1.76, 0.05, 0.04), palette.huecoReishiCyan, palette, {
    noEdges: true,
  });
  frontStatus.position.set(0, 0.78, 0.44);
  g.add(frontStatus);

  const keyboard = makeInkedMesh(
    new THREE.BoxGeometry(1.9, 0.1, 0.42),
    palette.labTile,
    palette,
  );
  keyboard.position.set(0, 0.94, 0.2);
  keyboard.rotation.x = 0.16;
  g.add(keyboard);

  const keyGlow = makeInkedMesh(new THREE.BoxGeometry(1.54, 0.03, 0.24), palette.huecoReishiCyan, palette, {
    noEdges: true,
  });
  keyGlow.position.set(0, 1.0, 0.22);
  keyGlow.rotation.x = 0.16;
  g.add(keyGlow);

  // Angled upper dual-monitor screen hood with glowing Reishi radar display
  const monitorHousing = makeInkedMesh(
    new THREE.BoxGeometry(2.08, 1.05, 0.36),
    palette.huecoObsidian,
    palette,
  );
  monitorHousing.position.set(0, 1.4, -0.22);
  monitorHousing.rotation.x = -0.14;
  g.add(monitorHousing);

  const screen = makeInkedMesh(
    new THREE.BoxGeometry(1.92, 0.88, 0.06),
    palette.labConsole,
    palette,
    { name: 'SRDI_Radar_Screen', subtleEdges: true },
  );
  screen.position.set(0, 1.4, -0.02);
  screen.rotation.x = -0.14;
  g.add(screen);
}

/**
 * Adds a Squad 12 SRDI vertical Reishi specimen stasis containment cylinder grounded at `baseY`
 * with twin mid-height metallic containment collars and illuminated base energy ring.
 */
function addReishiStasisTube(
  structure: THREE.Group,
  details: THREE.Group,
  palette: SoulSocietyMaterialPalette,
  x: number,
  baseY: number,
  z: number,
  h = 2.95,
): void {
  const plinth = makeInkedMesh(
    new THREE.CylinderGeometry(0.86, 0.96, 0.42, 12),
    palette.huecoObsidian,
    palette,
    { name: 'SRDI_Tube_Plinth' },
  );
  plinth.position.set(x, baseY + 0.21, z);
  structure.add(plinth);

  const baseRing = makeInkedMesh(
    new THREE.CylinderGeometry(0.76, 0.78, 0.08, 12),
    palette.huecoReishiCyan,
    palette,
    { noEdges: true },
  );
  baseRing.position.set(x, baseY + 0.45, z);
  details.add(baseRing);

  const core = makeInkedMesh(
    new THREE.CylinderGeometry(0.54, 0.54, h - 0.8, 14),
    palette.huecoReishiCyan,
    palette,
    { name: 'SRDI_Reishi_Core', subtleEdges: true },
  );
  core.position.set(x, baseY + 0.44 + (h - 0.8) * 0.5, z);
  details.add(core);

  // Twin mid-height metallic pressure containment rings hugging the stasis cylinder
  for (const frac of [0.38, 0.68]) {
    const collar = makeInkedMesh(
      new THREE.CylinderGeometry(0.68, 0.68, 0.1, 14),
      palette.metalIron,
      palette,
    );
    collar.position.set(x, baseY + 0.44 + (h - 0.8) * frac, z);
    structure.add(collar);
  }

  // 4 vertical steel structural stabilizer struts connecting base plinth to top cap
  for (let i = 0; i < 4; i++) {
    const a = (i / 4) * Math.PI * 2 + Math.PI / 4;
    const strut = makeInkedMesh(
      new THREE.BoxGeometry(0.11, h - 0.44, 0.11),
      palette.metalIron,
      palette,
    );
    strut.position.set(
      x + Math.cos(a) * 0.72,
      baseY + 0.44 + (h - 0.44) * 0.5,
      z + Math.sin(a) * 0.72,
    );
    structure.add(strut);
  }

  const cap = makeInkedMesh(
    new THREE.CylinderGeometry(0.88, 0.84, 0.36, 12),
    palette.huecoObsidian,
    palette,
    { name: 'SRDI_Tube_Crown' },
  );
  cap.position.set(x, baseY + h - 0.18, z);
  structure.add(cap);
}

/**
 * Adds a Squad 4 Infirmary recovery futon cot with folded white blanket & cedar headboard.
 */
function addInfirmaryCot(
  parent: THREE.Group,
  palette: SoulSocietyMaterialPalette,
  x: number,
  baseY: number,
  z: number,
): void {
  const g = new THREE.Group();
  g.position.set(x, baseY, z);
  parent.add(g);

  const frame = makeInkedMesh(new THREE.BoxGeometry(1.18, 0.32, 2.28), palette.woodWarm, palette, {
    name: 'Squad4_Cot_Frame',
  });
  frame.position.y = 0.16;
  g.add(frame);

  const mattress = makeInkedMesh(new THREE.BoxGeometry(1.06, 0.16, 2.14), palette.plaster, palette);
  mattress.position.y = 0.38;
  g.add(mattress);

  const blanket = makeInkedMesh(
    new THREE.BoxGeometry(1.1, 0.14, 1.48),
    palette.rukongaiOlive,
    palette,
    { subtleEdges: true },
  );
  blanket.position.set(0, 0.46, 0.28);
  g.add(blanket);

  const pillow = makeInkedMesh(new THREE.BoxGeometry(0.68, 0.14, 0.34), palette.plaster, palette);
  pillow.position.set(0, 0.5, -0.78);
  g.add(pillow);

  const headboard = makeInkedMesh(
    new THREE.BoxGeometry(1.22, 0.88, 0.1),
    palette.woodDark,
    palette,
  );
  headboard.position.set(0, 0.44, -1.14);
  g.add(headboard);
}

// ============================================================================
// CATEGORY 1: MODULAR WALLS, DOORS, CORRIDORS & FLOORS (10 PIECES)
// ============================================================================

function buildIntTatamiFloor(palette: SoulSocietyMaterialPalette): BuiltKitPiece {
  const piece = createEmptyInteriorPiece('intTatamiFloor');
  const { foundation } = piece.layers;

  // Flush 4m x 4m woven Tatami floor deck matching adjacent rooms seamlessly at y = 0.18m
  addFloorSlab(foundation, palette, 4.0, 4.0, palette.tatami, 'Tatami_4m_Tile');
  return piece;
}

function buildIntHinokiCorridor(palette: SoulSocietyMaterialPalette): BuiltKitPiece {
  const piece = createEmptyInteriorPiece('intHinokiCorridor');
  const { foundation, structure, details, roof } = piece.layers;

  // Flush polished Hinoki cypress hallway floor (4m x 4m)
  addFloorSlab(foundation, palette, 4.0, 4.0, palette.hinokiFloor, 'Hinoki_Corridor_Floor');

  // North corridor wall (z = -1.84) with wainscoting, plaster, and ranma transom
  addPlasterWallRun(structure, details, roof, palette, 4.0, 0, -1.84, 0, { baseY: 0.12 });

  // South open colonnade posts seated cleanly atop floor deck (y = FLOOR_H..3.42)
  const postH = WALL_H - FLOOR_H - 0.18;
  for (const px of [-1.86, 1.86]) {
    const col = makeInkedMesh(
      new THREE.BoxGeometry(0.28, postH, 0.28),
      palette.woodDark,
      palette,
      { name: 'Corridor_Pillar' },
    );
    col.position.set(px, FLOOR_H + postH * 0.5, 1.84);
    structure.add(col);
  }

  // Overhead dark cedar corridor lintel & 3 butt-jointed rafters (zero overlap with beams!)
  const frontBeam = makeInkedMesh(
    new THREE.BoxGeometry(4.0, 0.18, 0.3),
    palette.woodDark,
    palette,
    { name: 'Corridor_Front_Beam' },
  );
  frontBeam.position.set(0, WALL_H - 0.09, 1.84);
  roof.add(frontBeam);

  // Rafters span cleanly from North beam front (z = -1.68) to South beam back (z = +1.69)
  for (const rx of [-1.2, 0, 1.2]) {
    const rafter = makeInkedMesh(
      new THREE.BoxGeometry(0.18, 0.14, 3.37),
      palette.woodWarm,
      palette,
    );
    rafter.position.set(rx, WALL_H - 0.09, 0.005);
    roof.add(rafter);
  }

  // Wall-mounted glowing Andon hallway sconce lantern
  const bracket = makeInkedMesh(new THREE.BoxGeometry(0.12, 0.22, 0.34), palette.woodDark, palette);
  bracket.position.set(0, 2.32, -1.58);
  details.add(bracket);

  const lantern = makeInkedMesh(
    new THREE.BoxGeometry(0.28, 0.42, 0.28),
    palette.lanternGlow,
    palette,
    { name: 'Corridor_Wall_Sconce' },
  );
  lantern.position.set(0, 2.18, -1.42);
  details.add(lantern);

  return piece;
}

function buildIntEngawaVeranda(palette: SoulSocietyMaterialPalette): BuiltKitPiece {
  const piece = createEmptyInteriorPiece('intEngawaVeranda');
  const { foundation, structure, details, roof } = piece.layers;

  // Inner polished Hinoki veranda deck (z = -2.0..+1.1) + outer garden stepping curb (z = +1.1..+2.0)
  const deck = makeInkedMesh(
    new THREE.BoxGeometry(4.0, 0.18, 3.1),
    palette.hinokiFloor,
    palette,
    { name: 'Engawa_Hinoki_Deck' },
  );
  deck.position.set(0, 0.09, -0.45);
  foundation.add(deck);

  const gardenStep = makeInkedMesh(
    new THREE.BoxGeometry(4.0, 0.1, 0.9),
    palette.stone,
    palette,
    { name: 'Engawa_Garden_Curb' },
  );
  gardenStep.position.set(0, 0.05, 1.55);
  foundation.add(gardenStep);

  // Inner & outer veranda columns seated cleanly atop floor deck (zero bottom z-fighting)
  const postH = WALL_H - FLOOR_H - 0.18;
  for (const px of [-1.86, 1.86]) {
    const innerPost = makeInkedMesh(
      new THREE.BoxGeometry(0.28, postH, WALL_D),
      palette.woodDark,
      palette,
    );
    innerPost.position.set(px, FLOOR_H + postH * 0.5, -1.84);
    structure.add(innerPost);

    const outerPost = makeInkedMesh(
      new THREE.BoxGeometry(0.26, postH, 0.26),
      palette.woodDark,
      palette,
    );
    outerPost.position.set(px, FLOOR_H + postH * 0.5, 0.96);
    structure.add(outerPost);
  }

  // Sliding Shoji lintel + recessed tracks + Ranma transom spanning cleanly between inner posts (-1.72..+1.72)
  const trackBottom = makeInkedMesh(
    new THREE.BoxGeometry(3.44, 0.08, 0.26),
    palette.woodDark,
    palette,
  );
  trackBottom.position.set(0, FLOOR_H + 0.04, -1.84);
  structure.add(trackBottom);

  const midBeam = makeInkedMesh(new THREE.BoxGeometry(3.44, 0.14, 0.28), palette.woodDark, palette);
  midBeam.position.set(0, 2.73, -1.84);
  structure.add(midBeam);

  const transom = makeInkedMesh(
    new THREE.BoxGeometry(3.44, 0.6, 0.08),
    palette.shoji,
    palette,
    { subtleEdges: true },
  );
  transom.position.set(0, 3.11, -1.84);
  details.add(transom);

  for (let i = -3; i <= 3; i++) {
    const slat = makeInkedMesh(
      new THREE.BoxGeometry(0.055, 0.62, 0.14),
      palette.woodDark,
      palette,
      { subtleEdges: true },
    );
    slat.position.set(i * 0.44, 3.11, -1.84);
    details.add(slat);
  }

  // Twin animated bypass sliding Shoji screens (Left leaf glides cleanly behind Right leaf inside ±1.72!)
  for (const [idx, cx, off, zOff] of [
    [0, -0.84, 1.62, -1.88],
    [1, 0.84, 0.0, -1.8],
  ] as const) {
    const leaf = makeInkedMesh(
      new THREE.BoxGeometry(1.74, 2.4, 0.06),
      palette.shoji,
      palette,
      { name: `Engawa_Shoji_Leaf_${idx + 1}` },
    );
    leaf.position.set(cx, 1.46, zOff);
    details.add(leaf);
    piece.animatedShoji.push({ mesh: leaf, closedX: cx, openOffsetX: off });
  }

  // Low outer cedar veranda railing + vertical balusters at z = +0.96
  const rail = makeInkedMesh(new THREE.BoxGeometry(3.46, 0.1, 0.14), palette.woodWarm, palette);
  rail.position.set(0, 0.96, 0.96);
  details.add(rail);

  const subRail = makeInkedMesh(new THREE.BoxGeometry(3.46, 0.08, 0.1), palette.woodDark, palette);
  subRail.position.set(0, 0.54, 0.96);
  details.add(subRail);

  for (const bx of [-1.14, -0.38, 0.38, 1.14]) {
    const bal = makeInkedMesh(new THREE.BoxGeometry(0.08, 0.78, 0.08), palette.woodDark, palette);
    bal.position.set(bx, FLOOR_H + 0.39, 0.96);
    details.add(bal);
  }

  // Eave beams resting cleanly atop posts + butt-jointed rafters (zero overlap)
  const innerEave = makeInkedMesh(
    new THREE.BoxGeometry(4.0, 0.18, WALL_D),
    palette.woodDark,
    palette,
  );
  innerEave.position.set(0, WALL_H - 0.09, -1.84);
  roof.add(innerEave);

  const outerEave = makeInkedMesh(
    new THREE.BoxGeometry(4.0, 0.18, 0.28),
    palette.woodDark,
    palette,
  );
  outerEave.position.set(0, WALL_H - 0.09, 0.96);
  roof.add(outerEave);

  for (const rx of [-1.2, 0, 1.2]) {
    const rafter = makeInkedMesh(
      new THREE.BoxGeometry(0.16, 0.14, 2.5),
      palette.woodWarm,
      palette,
    );
    rafter.position.set(rx, WALL_H - 0.09, -0.43);
    roof.add(rafter);
  }

  return piece;
}

function buildIntWallPlaster(palette: SoulSocietyMaterialPalette): BuiltKitPiece {
  const piece = createEmptyInteriorPiece('intWallPlaster');
  const { structure, details, roof } = piece.layers;
  addPlasterWallRun(structure, details, roof, palette, 4.0, 0, 0, 0);
  return piece;
}

function buildIntWallCorner(palette: SoulSocietyMaterialPalette): BuiltKitPiece {
  const piece = createEmptyInteriorPiece('intWallCorner');
  const { structure, details, roof } = piece.layers;

  // Central Daikoku-bashira solid corner pillar (x = -0.16..+0.16, z = -0.16..+0.16, y = 0..3.42)
  const cornerPost = makeInkedMesh(
    new THREE.BoxGeometry(WALL_D, WALL_H - 0.18, WALL_D),
    palette.woodDark,
    palette,
    { name: 'Interior_Corner_Post' },
  );
  cornerPost.position.set(0, (WALL_H - 0.18) * 0.5, 0);
  structure.add(cornerPost);

  const cornerCap = makeInkedMesh(
    new THREE.BoxGeometry(WALL_D, 0.18, WALL_D),
    palette.woodDark,
    palette,
    { name: 'Interior_Corner_Crown' },
  );
  cornerCap.position.set(0, WALL_H - 0.09, 0);
  roof.add(cornerCap);

  // +X wing (x = +0.16..+2.00) and +Z wing (z = +0.16..+2.00) butt-jointed with ZERO overlap!
  addPlasterWallRun(structure, details, roof, palette, 1.84, 1.08, 0, 0, {
    withEndPosts: true,
    skipNegEndPost: true,
  });
  addPlasterWallRun(structure, details, roof, palette, 1.84, 0, 1.08, -Math.PI / 2, {
    withEndPosts: true,
    skipNegEndPost: true,
  });

  return piece;
}

function buildIntWallTjunction(palette: SoulSocietyMaterialPalette): BuiltKitPiece {
  const piece = createEmptyInteriorPiece('intWallTjunction');
  const { structure, details, roof } = piece.layers;

  // Main straight run (-2.00..+2.00 along X)
  addPlasterWallRun(structure, details, roof, palette, 4.0, 0, 0, 0);

  // Perpendicular stem (+Z wing z = +0.16..+2.00) butt-jointed flush against main wall (ZERO overlap!)
  addPlasterWallRun(structure, details, roof, palette, 1.84, 0, 1.08, -Math.PI / 2, {
    withEndPosts: true,
    skipNegEndPost: true,
  });

  return piece;
}

function buildIntFusumaDoorWall(palette: SoulSocietyMaterialPalette): BuiltKitPiece {
  const piece = createEmptyInteriorPiece('intFusumaDoorWall');
  const { structure, details, roof } = piece.layers;

  const railD = WALL_D - 0.03;

  // Flush threshold sill spanning cleanly between outer posts (-1.72..+1.72)
  const sill = makeInkedMesh(new THREE.BoxGeometry(3.44, 0.22, railD), palette.woodDark, palette);
  sill.position.y = 0.11;
  structure.add(sill);

  // Flanking outer posts (x = ±1.86), inner door jambs (x = ±1.44), & crisp infill strips (zero overlap!)
  for (const sx of [-1, 1]) {
    const outerPost = makeInkedMesh(
      new THREE.BoxGeometry(0.28, WALL_H - 0.18, WALL_D),
      palette.woodDark,
      palette,
    );
    outerPost.position.set(sx * 1.86, (WALL_H - 0.18) * 0.5, 0);
    structure.add(outerPost);

    const doorJamb = makeInkedMesh(
      new THREE.BoxGeometry(0.16, WALL_H - 0.18, WALL_D),
      palette.woodDark,
      palette,
    );
    doorJamb.position.set(sx * 1.48, (WALL_H - 0.18) * 0.5, 0);
    structure.add(doorJamb);

    // Narrow cedar wainscot & plaster side infill between outerPost (±1.72) and doorJamb (±1.56)
    const sideWainscot = makeInkedMesh(
      new THREE.BoxGeometry(0.16, 0.8, 0.24),
      palette.woodWarm,
      palette,
    );
    sideWainscot.position.set(sx * 1.64, 0.62, 0);
    structure.add(sideWainscot);

    const sidePlaster = makeInkedMesh(
      new THREE.BoxGeometry(0.16, 1.64, 0.2),
      palette.plaster,
      palette,
    );
    sidePlaster.position.set(sx * 1.64, 1.84, 0);
    structure.add(sidePlaster);
  }

  // Nageshi lintel & wooden Ranma lattice cleanly framed between posts
  const lintel = makeInkedMesh(new THREE.BoxGeometry(3.44, 0.14, railD), palette.woodDark, palette);
  lintel.position.y = 2.73;
  structure.add(lintel);

  const transom = makeInkedMesh(
    new THREE.BoxGeometry(2.8, 0.6, 0.08),
    palette.shoji,
    palette,
    { subtleEdges: true },
  );
  transom.position.y = 3.11;
  details.add(transom);

  for (let i = -3; i <= 3; i++) {
    const slat = makeInkedMesh(
      new THREE.BoxGeometry(0.055, 0.62, 0.14),
      palette.woodDark,
      palette,
      { subtleEdges: true },
    );
    slat.position.set(i * 0.36, 3.11, 0);
    details.add(slat);
  }

  const topBeam = makeInkedMesh(
    new THREE.BoxGeometry(4.0, 0.18, WALL_D),
    palette.woodDark,
    palette,
    { name: 'Fusuma_Crown_Beam' },
  );
  topBeam.position.y = WALL_H - 0.09;
  roof.add(topBeam);

  // Twin animated bypass Sumi-e Fusuma doors: Left leaf glides smoothly behind Right leaf inside ±1.40!
  for (const [idx, cx, off, zOff] of [
    [0, -0.68, 1.32, -0.045],
    [1, 0.68, 0.0, 0.045],
  ] as const) {
    const leaf = makeInkedMesh(
      new THREE.BoxGeometry(1.42, 2.44, 0.06),
      palette.fusumaArt,
      palette,
      { name: `Fusuma_Door_Leaf_${idx + 1}` },
    );
    leaf.position.set(cx, 1.44, zOff);
    details.add(leaf);
    piece.animatedShoji.push({ mesh: leaf, closedX: cx, openOffsetX: off });
  }

  return piece;
}

function buildIntShojiWindowWall(palette: SoulSocietyMaterialPalette): BuiltKitPiece {
  const piece = createEmptyInteriorPiece('intShojiWindowWall');
  const { structure, details, roof } = piece.layers;

  const railD = WALL_D - 0.03;

  // Continuous sill & lower wainscoting wall (y = 0..1.04) spanning cleanly between outer posts (-1.72..+1.72)
  const sill = makeInkedMesh(new THREE.BoxGeometry(3.44, 0.22, railD), palette.woodDark, palette);
  sill.position.y = 0.11;
  structure.add(sill);

  const lowerWall = makeInkedMesh(
    new THREE.BoxGeometry(3.44, 0.82, 0.24),
    palette.woodWarm,
    palette,
  );
  lowerWall.position.y = 0.63;
  structure.add(lowerWall);

  // Wide cedar Yukimi-shoji window sill ledge spanning cleanly between outer posts (-1.72..+1.72)
  const windowBench = makeInkedMesh(
    new THREE.BoxGeometry(3.44, 0.1, 0.4),
    palette.woodDark,
    palette,
  );
  windowBench.position.y = 1.09;
  structure.add(windowBench);

  // Side jamb posts flush at x = ±2.00
  for (const sx of [-1.86, 1.86]) {
    const post = makeInkedMesh(
      new THREE.BoxGeometry(0.28, WALL_H - 0.18, WALL_D),
      palette.woodDark,
      palette,
    );
    post.position.set(sx, (WALL_H - 0.18) * 0.5, 0);
    structure.add(post);
  }

  const midBeam = makeInkedMesh(new THREE.BoxGeometry(3.44, 0.14, railD), palette.woodDark, palette);
  midBeam.position.y = 2.73;
  structure.add(midBeam);

  const transom = makeInkedMesh(
    new THREE.BoxGeometry(3.44, 0.62, 0.18),
    palette.plaster,
    palette,
  );
  transom.position.y = 3.11;
  structure.add(transom);

  const topBeam = makeInkedMesh(
    new THREE.BoxGeometry(4.0, 0.18, WALL_D),
    palette.woodDark,
    palette,
  );
  topBeam.position.y = WALL_H - 0.09;
  roof.add(topBeam);

  // Twin animated bypass sliding Shoji window panes (stays strictly inside ±1.72 jambs!)
  for (const [idx, cx, off, zOff] of [
    [0, -0.84, 1.62, -0.04],
    [1, 0.84, 0.0, 0.04],
  ] as const) {
    const pane = makeInkedMesh(
      new THREE.BoxGeometry(1.72, 1.52, 0.055),
      palette.shoji,
      palette,
      { name: `Shoji_Window_Pane_${idx + 1}` },
    );
    pane.position.set(cx, 1.9, zOff);
    details.add(pane);
    piece.animatedShoji.push({ mesh: pane, closedX: cx, openOffsetX: off });
  }

  return piece;
}

function buildIntBarracksStairs(palette: SoulSocietyMaterialPalette): BuiltKitPiece {
  const piece = createEmptyInteriorPiece('intBarracksStairs');
  const { foundation, structure, details, roof } = piece.layers;

  // Flush 8m x 4m hinoki floor deck
  addFloorSlab(foundation, palette, 8.0, 4.0, palette.hinokiFloor, 'Stairs_Hinoki_Base');

  // Back corridor wall along z = -1.84 (front face at z = -1.68)
  addPlasterWallRun(structure, details, roof, palette, 8.0, 0, -1.84, 0, { baseY: 0.12 });

  // Traditional Japanese Hakokaidan (stepped box-chest staircase) flush against z = -1.68!
  const steps = 11;
  const runW = 5.2;
  const stepW = runW / steps;
  const maxRise = 3.24;
  const stairZ = -0.58; // depth 2.20 => z = -1.68..+0.52 (100% flush with back wall!)

  for (let i = 0; i < steps; i++) {
    const h = ((i + 1) / steps) * maxRise;
    const sx = -2.95 + i * stepW + stepW * 0.5;

    // Built-in side storage chest cabinet underneath each tread
    const cabinet = makeInkedMesh(
      new THREE.BoxGeometry(stepW, h, 2.2),
      palette.woodWarm,
      palette,
      { name: `Hakokaidan_Step_${i + 1}` },
    );
    cabinet.position.set(sx, FLOOR_H + h * 0.5, stairZ);
    structure.add(cabinet);

    // Dark lacquered cedar stair tread nosing
    const tread = makeInkedMesh(
      new THREE.BoxGeometry(stepW + 0.04, 0.07, 2.26),
      palette.woodDark,
      palette,
    );
    tread.position.set(sx, FLOOR_H + h + 0.035, stairZ + 0.02);
    details.add(tread);

    // Brass drawer hardware on taller under-stair compartments
    if (i >= 3 && i % 2 === 1) {
      const pull = makeInkedMesh(
        new THREE.BoxGeometry(0.18, 0.07, 0.05),
        palette.metalIron,
        palette,
      );
      pull.position.set(sx, FLOOR_H + h * 0.45, stairZ + 1.12);
      details.add(pull);
    }
  }

  // Upper second-floor landing platform flush against back wall & top step (+X end)
  const landing = makeInkedMesh(
    new THREE.BoxGeometry(1.75, 0.24, 2.24),
    palette.woodDark,
    palette,
    { name: 'Stairs_Upper_Landing' },
  );
  landing.position.set(3.125, FLOOR_H + maxRise - 0.05, stairZ);
  structure.add(landing);

  for (const lz of [-1.56, 0.42]) {
    const support = makeInkedMesh(
      new THREE.BoxGeometry(0.24, maxRise - 0.16, 0.24),
      palette.woodDark,
      palette,
    );
    support.position.set(3.86, FLOOR_H + (maxRise - 0.16) * 0.5, lz);
    structure.add(support);
  }

  // Solid ascending handrail, newel posts, vertical balusters, and upper landing guardrail (z = +0.52)
  const railZ = stairZ + 1.08;
  const newelLow = makeInkedMesh(new THREE.BoxGeometry(0.18, 1.16, 0.18), palette.woodDark, palette);
  newelLow.position.set(-2.95, FLOOR_H + 0.58, railZ);
  details.add(newelLow);

  const newelHigh = makeInkedMesh(new THREE.BoxGeometry(0.18, 1.08, 0.18), palette.woodDark, palette);
  newelHigh.position.set(2.25, FLOOR_H + maxRise + 0.52, railZ);
  details.add(newelHigh);

  const newelEnd = makeInkedMesh(new THREE.BoxGeometry(0.18, 1.08, 0.18), palette.woodDark, palette);
  newelEnd.position.set(3.88, FLOOR_H + maxRise + 0.52, railZ);
  details.add(newelEnd);

  const railLen = Math.hypot(runW, maxRise);
  const rail = makeInkedMesh(
    new THREE.BoxGeometry(railLen, 0.12, 0.14),
    palette.woodDark,
    palette,
    { name: 'Stairs_Handrail' },
  );
  rail.position.set(-0.35, FLOOR_H + maxRise * 0.5 + 0.94, railZ);
  rail.rotation.z = Math.atan2(maxRise, runW);
  details.add(rail);

  // Ascending vertical balusters anchoring sloped handrail down onto stair stringer
  for (let b = 1; b <= 5; b++) {
    const t = b / 6;
    const bx = -2.95 + t * runW;
    const stepTopY = FLOOR_H + t * maxRise;
    const bal = makeInkedMesh(new THREE.BoxGeometry(0.08, 0.94, 0.08), palette.woodWarm, palette);
    bal.position.set(bx, stepTopY + 0.47, railZ);
    details.add(bal);
  }

  // Upper landing horizontal guardrail + balusters
  const landingRail = makeInkedMesh(
    new THREE.BoxGeometry(1.66, 0.12, 0.14),
    palette.woodDark,
    palette,
  );
  landingRail.position.set(3.06, FLOOR_H + maxRise + 0.96, railZ);
  details.add(landingRail);

  for (const bx of [2.78, 3.34]) {
    const bal = makeInkedMesh(new THREE.BoxGeometry(0.08, 0.88, 0.08), palette.woodWarm, palette);
    bal.position.set(bx, FLOOR_H + maxRise + 0.48, railZ);
    details.add(bal);
  }

  return piece;
}

function buildIntLabPartitionWall(palette: SoulSocietyMaterialPalette): BuiltKitPiece {
  const piece = createEmptyInteriorPiece('intLabPartitionWall');
  const { structure, details, roof } = piece.layers;

  // Flush armored steel/ceramic SRDI floor threshold (y = 0..0.20)
  const sill = makeInkedMesh(new THREE.BoxGeometry(4.0, 0.2, WALL_D), palette.huecoObsidian, palette);
  sill.position.y = 0.1;
  structure.add(sill);

  // Flanking hollow-pocket armored lab bulkheads so sliding blast doors retract cleanly INSIDE the wall!
  for (const sx of [-1, 1]) {
    // Front & back armor cheek plates (x = 1.08..1.86, z = ±0.105, thickness 0.11 => hollow 0.10m central pocket)
    for (const sz of [-0.105, 0.105]) {
      const cheek = makeInkedMesh(
        new THREE.BoxGeometry(0.78, 2.5, 0.11),
        palette.labTile,
        palette,
        { name: 'SRDI_Bulkhead_Cheek' },
      );
      cheek.position.set(sx * 1.47, 1.45, sz);
      structure.add(cheek);
    }

    // Solid outer end cap butt-jointed cleanly at x = 1.86..2.00 (zero coplanar overlap with cheeks)
    const endCap = makeInkedMesh(
      new THREE.BoxGeometry(0.14, 2.5, WALL_D),
      palette.huecoObsidian,
      palette,
    );
    endCap.position.set(sx * 1.93, 1.45, 0);
    structure.add(endCap);

    // Glowing cyan Reishi status strips mounted on outer front/back faces (leaves door pocket hollow)
    for (const sz of [-0.165, 0.165]) {
      const strip = makeInkedMesh(
        new THREE.BoxGeometry(0.09, 2.2, 0.02),
        palette.huecoReishiCyan,
        palette,
        { noEdges: true },
      );
      strip.position.set(sx * 1.47, 1.45, sz);
      details.add(strip);
    }
  }

  // Heavy obsidian header lintel (y = 2.70..3.42) & ceiling bulkhead beam (y = 3.42..3.60)
  const lintel = makeInkedMesh(
    new THREE.BoxGeometry(4.0, 0.72, WALL_D),
    palette.huecoObsidian,
    palette,
  );
  lintel.position.y = 3.06;
  structure.add(lintel);

  const topBeam = makeInkedMesh(
    new THREE.BoxGeometry(4.0, 0.18, WALL_D),
    palette.labTile,
    palette,
    { name: 'SRDI_Crown_Beam' },
  );
  topBeam.position.y = WALL_H - 0.09;
  roof.add(topBeam);

  // Twin animated pocket-sliding armored Squad 12 blast doors (retract cleanly inside ±1.84 pocket!)
  for (const [idx, cx, off] of [
    [0, -0.54, -0.76],
    [1, 0.54, 0.76],
  ] as const) {
    const door = makeInkedMesh(
      new THREE.BoxGeometry(1.06, 2.48, 0.085),
      palette.labTile,
      palette,
      { name: `SRDI_Sliding_Door_${idx + 1}` },
    );
    door.position.set(cx, 1.44, 0);
    details.add(door);

    const seamGlow = makeInkedMesh(
      new THREE.BoxGeometry(0.08, 2.1, 0.1),
      palette.huecoReishiCyan,
      palette,
      { noEdges: true },
    );
    seamGlow.position.set(idx === 0 ? 0.44 : -0.44, 0, 0);
    door.add(seamGlow);

    piece.animatedShoji.push({ mesh: door, closedX: cx, openOffsetX: off });
  }

  return piece;
}

// ============================================================================
// CATEGORY 2: 1:1 BLEACH ICONIC ROOM & FACILITY MODULES (8 PIECES)
// ============================================================================

function buildIntCaptainOffice(palette: SoulSocietyMaterialPalette): BuiltKitPiece {
  const piece = createEmptyInteriorPiece('intCaptainOffice');
  const { foundation, structure, details, roof } = piece.layers;

  // Full 12m x 8m woven Tatami office floor with perimeter Hinoki border
  addFloorSlab(foundation, palette, 12.0, 8.0, palette.tatami, 'CaptainOffice_Tatami');

  // Single continuous back wall (z = -3.84) + West full wall + sleek Japanese East cutaway dado wall
  addPlasterWallRun(structure, details, roof, palette, 12.0, 0, -3.84, 0, { baseY: 0.12 });
  addPlasterWallRun(structure, details, roof, palette, 7.68, -5.84, 0.16, Math.PI / 2, {
    skipPosEndPost: true,
    baseY: 0.12,
  });
  addJapaneseCutawayEastWall(structure, details, palette, 7.68, 5.84, 0.16);

  // Raised Captain's Jodan-no-ma platform & Tokonoma alcove at rear center
  const dais = makeInkedMesh(
    new THREE.BoxGeometry(4.8, 0.22, 2.8),
    palette.tatami,
    palette,
    { name: 'CaptainOffice_Dais' },
  );
  dais.position.set(0, FLOOR_H + 0.11, -2.28);
  structure.add(dais);

  const daisRim = makeInkedMesh(
    new THREE.BoxGeometry(4.92, 0.24, 0.12),
    palette.woodDark,
    palette,
  );
  daisRim.position.set(0, FLOOR_H + 0.12, -0.86);
  structure.add(daisRim);

  addTokonomaDisplay(structure, details, palette, 0, FLOOR_H + 0.22, -3.22, 3.2);

  // Framed inner-quarters Fusuma doorway alcove on back-left wall with true bypass sliding
  const doorCenterX = -3.88;
  const doorRecess = makeInkedMesh(
    new THREE.BoxGeometry(2.56, 2.44, 0.04),
    palette.woodDark,
    palette,
    { subtleEdges: true },
  );
  doorRecess.position.set(doorCenterX, FLOOR_H + 1.26, -3.65);
  structure.add(doorRecess);

  const doorSill = makeInkedMesh(
    new THREE.BoxGeometry(2.76, 0.08, 0.22),
    palette.woodDark,
    palette,
  );
  doorSill.position.set(doorCenterX, FLOOR_H + 0.04, -3.57);
  structure.add(doorSill);

  const doorHeader = makeInkedMesh(
    new THREE.BoxGeometry(2.76, 0.12, 0.22),
    palette.woodDark,
    palette,
  );
  doorHeader.position.set(doorCenterX, FLOOR_H + 2.52, -3.57);
  structure.add(doorHeader);

  for (const jx of [-5.2, -2.56]) {
    const jamb = makeInkedMesh(
      new THREE.BoxGeometry(0.12, 2.44, 0.22),
      palette.woodDark,
      palette,
    );
    jamb.position.set(jx, FLOOR_H + 1.26, -3.57);
    structure.add(jamb);
  }

  // Bypass Sumi-e Fusuma leaves gliding cleanly inside [-5.14..-2.62]
  for (const [idx, cx, off, zOff] of [
    [0, -4.51, 1.24, -3.57],
    [1, -3.25, 0.0, -3.5],
  ] as const) {
    const fusuma = makeInkedMesh(
      new THREE.BoxGeometry(1.26, 2.38, 0.055),
      palette.fusumaArt,
      palette,
      { name: `CaptainOffice_Fusuma_${idx + 1}` },
    );
    fusuma.position.set(cx, FLOOR_H + 1.27, zOff);
    details.add(fusuma);
    piece.animatedShoji.push({ mesh: fusuma, closedX: cx, openOffsetX: off });
  }

  // Captain's low lacquered writing desk + crimson Zabuton + upholstered Zaisu backrest + Kyosoku armrest + Andon lamps
  addCaptainDesk(details, palette, 0, FLOOR_H + 0.22, -1.42, 0);
  addZabuton(details, palette, 0, FLOOR_H + 0.22, -2.35, palette.lacquerAccent);

  const zaisuBack = makeInkedMesh(
    new THREE.BoxGeometry(0.74, 0.58, 0.08),
    palette.woodDark,
    palette,
    { name: 'Captain_Zaisu_Backrest' },
  );
  zaisuBack.position.set(0, FLOOR_H + 0.22 + 0.34, -2.7);
  zaisuBack.rotation.x = -0.14;
  details.add(zaisuBack);

  const zaisuPad = makeInkedMesh(
    new THREE.BoxGeometry(0.58, 0.42, 0.04),
    palette.lacquerAccent,
    palette,
    { subtleEdges: true },
  );
  zaisuPad.position.set(0, FLOOR_H + 0.22 + 0.34, -2.65);
  zaisuPad.rotation.x = -0.14;
  details.add(zaisuPad);

  const kyosoku = makeInkedMesh(
    new THREE.BoxGeometry(0.22, 0.32, 0.58),
    palette.woodDark,
    palette,
    { name: 'Captain_Kyosoku_Armrest' },
  );
  kyosoku.position.set(-0.6, FLOOR_H + 0.22 + 0.16, -2.35);
  details.add(kyosoku);

  const kyosokuPad = makeInkedMesh(
    new THREE.BoxGeometry(0.24, 0.05, 0.54),
    palette.lacquerAccent,
    palette,
    { subtleEdges: true },
  );
  kyosokuPad.position.set(-0.6, FLOOR_H + 0.22 + 0.34, -2.35);
  details.add(kyosokuPad);

  addAndonLamp(details, palette, -2.1, FLOOR_H + 0.22, -1.25, 1.0);
  addAndonLamp(details, palette, 2.1, FLOOR_H + 0.22, -1.25, 1.0);

  // Lieutenant's side administrative desk on East side (now 100% visible over cutaway dado!)
  addCaptainDesk(details, palette, 3.65, FLOOR_H, 0.95, -Math.PI / 2);
  addZabuton(details, palette, 4.65, FLOOR_H, 0.95, palette.rukongaiOlive);

  // Sculpted 4-legged lacquer visitor chabudai tea table + full tea service & cushions on West side
  const gTop = makeInkedMesh(new THREE.BoxGeometry(1.78, 0.08, 1.08), palette.woodDark, palette);
  gTop.position.set(-3.45, FLOOR_H + 0.4, 1.15);
  details.add(gTop);

  const gInlay = makeInkedMesh(new THREE.BoxGeometry(1.66, 0.02, 0.96), palette.woodWarm, palette, {
    subtleEdges: true,
  });
  gInlay.position.set(-3.45, FLOOR_H + 0.45, 1.15);
  details.add(gInlay);

  for (const lx of [-0.74, 0.74]) {
    for (const lz of [-0.4, 0.4]) {
      const leg = makeInkedMesh(new THREE.BoxGeometry(0.1, 0.38, 0.1), palette.woodDark, palette);
      leg.position.set(-3.45 + lx, FLOOR_H + 0.19, 1.15 + lz);
      details.add(leg);
    }
  }

  const guestTray = makeInkedMesh(new THREE.BoxGeometry(0.76, 0.03, 0.52), palette.lacquerAccent, palette);
  guestTray.position.set(-3.45, FLOOR_H + 0.475, 1.15);
  details.add(guestTray);

  const guestPot = makeInkedMesh(new THREE.CylinderGeometry(0.075, 0.11, 0.14, 10), palette.metalIron, palette);
  guestPot.position.set(-3.62, FLOOR_H + 0.56, 1.15);
  details.add(guestPot);

  for (const cz of [1.02, 1.28]) {
    const gCup = makeInkedMesh(new THREE.CylinderGeometry(0.055, 0.045, 0.09, 8), palette.rukongaiOlive, palette);
    gCup.position.set(-3.26, FLOOR_H + 0.535, cz);
    details.add(gCup);
  }

  addZabuton(details, palette, -3.45, FLOOR_H, 0.15, palette.roofTile);
  addZabuton(details, palette, -3.45, FLOOR_H, 2.15, palette.roofTile);

  return piece;
}

function buildIntMeetingHall(palette: SoulSocietyMaterialPalette): BuiltKitPiece {
  const piece = createEmptyInteriorPiece('intMeetingHall');
  const { foundation, structure, details, roof } = piece.layers;

  // Grand 12m x 8m Squad 1 Assembly Tatami Hall
  addFloorSlab(foundation, palette, 12.0, 8.0, palette.tatami, 'MeetingHall_Tatami');

  // Back wall + West full wall + sleek East cutaway dado wall for unobstructed Captain assembly view
  addPlasterWallRun(structure, details, roof, palette, 12.0, 0, -3.84, 0, { baseY: 0.12 });
  addPlasterWallRun(structure, details, roof, palette, 7.68, -5.84, 0.16, Math.PI / 2, {
    skipPosEndPost: true,
    baseY: 0.12,
  });
  addJapaneseCutawayEastWall(structure, details, palette, 7.68, 5.84, 0.16);

  // Elevated Captain-Commander Yamamoto Jodan-no-ma dais at rear center (flush to back wall -3.68)
  const commanderDais = makeInkedMesh(
    new THREE.BoxGeometry(5.6, 0.36, 2.55),
    palette.tatami,
    palette,
    { name: 'Commander_Dais' },
  );
  commanderDais.position.set(0, FLOOR_H + 0.18, -2.405);
  structure.add(commanderDais);

  const daisStep = makeInkedMesh(
    new THREE.BoxGeometry(2.6, 0.18, 0.48),
    palette.woodDark,
    palette,
  );
  daisStep.position.set(0, FLOOR_H + 0.09, -0.89);
  structure.add(daisStep);

  // Framed Squad 1 Division crest banner mounted centered on back wall behind Commander's golden Byobu
  const bannerFrame = makeInkedMesh(
    new THREE.BoxGeometry(1.38, 1.18, 0.08),
    palette.woodDark,
    palette,
    { name: 'Squad1_Banner_Frame' },
  );
  bannerFrame.position.set(0, 2.74, -3.65);
  structure.add(bannerFrame);

  const bannerCloth = makeInkedMesh(
    new THREE.BoxGeometry(1.22, 1.02, 0.05),
    palette.banner,
    palette,
    { subtleEdges: true },
  );
  bannerCloth.position.set(0, 2.74, -3.61);
  details.add(bannerCloth);

  // Gilded golden folding Byobu screen & central seat behind Commander desk
  addFoldingByobu(details, palette, 0, FLOOR_H + 0.36, -3.15, palette.academyRoofGold, 1.88);
  addZabuton(details, palette, 0, FLOOR_H + 0.36, -2.05, palette.lacquerAccent);
  addCaptainDesk(details, palette, 0, FLOOR_H + 0.36, -1.35, 0);

  // Tall ceremonial standing Andon lanterns + golden Shokudai candlesticks flanking Commander's dais
  addAndonLamp(details, palette, -2.45, FLOOR_H + 0.36, -1.38, 1.2);
  addAndonLamp(details, palette, 2.45, FLOOR_H + 0.36, -1.38, 1.2);

  for (const sx of [-1.7, 1.7]) {
    const standBase = makeInkedMesh(
      new THREE.CylinderGeometry(0.14, 0.2, 0.08, 8),
      palette.metalGold,
      palette,
    );
    standBase.position.set(sx, FLOOR_H + 0.04, -0.95);
    details.add(standBase);

    const standShaft = makeInkedMesh(
      new THREE.CylinderGeometry(0.035, 0.045, 0.92, 6),
      palette.metalGold,
      palette,
    );
    standShaft.position.set(sx, FLOOR_H + 0.54, -0.95);
    details.add(standShaft);

    const flame = makeInkedMesh(
      new THREE.OctahedronGeometry(0.09, 0),
      palette.lanternGlow,
      palette,
      { noEdges: true },
    );
    flame.position.set(sx, FLOOR_H + 1.06, -0.95);
    details.add(flame);
  }

  // Twin facing rows of Gotei 13 Captain Zabuton floor cushions
  for (const sx of [-1, 1]) {
    for (let i = 0; i < 4; i++) {
      addZabuton(details, palette, sx * 3.15, FLOOR_H, -0.45 + i * 1.15, palette.roofTile);
    }
  }

  // Framed back-left Captain's processional Fusuma doorway with authentic parallel X bypass sliding
  const entryX = -4.22;
  const entryRecess = makeInkedMesh(
    new THREE.BoxGeometry(2.26, 2.44, 0.04),
    palette.woodDark,
    palette,
    { subtleEdges: true },
  );
  entryRecess.position.set(entryX, FLOOR_H + 1.26, -3.65);
  structure.add(entryRecess);

  const entrySill = makeInkedMesh(
    new THREE.BoxGeometry(2.46, 0.08, 0.22),
    palette.woodDark,
    palette,
  );
  entrySill.position.set(entryX, FLOOR_H + 0.04, -3.57);
  structure.add(entrySill);

  const entryHeader = makeInkedMesh(
    new THREE.BoxGeometry(2.46, 0.12, 0.22),
    palette.woodDark,
    palette,
  );
  entryHeader.position.set(entryX, FLOOR_H + 2.52, -3.57);
  structure.add(entryHeader);

  for (const jx of [-5.39, -3.05]) {
    const jamb = makeInkedMesh(
      new THREE.BoxGeometry(0.12, 2.44, 0.22),
      palette.woodDark,
      palette,
    );
    jamb.position.set(jx, FLOOR_H + 1.26, -3.57);
    structure.add(jamb);
  }

  for (const [idx, cx, off, zOff] of [
    [0, -4.77, 1.08, -3.57],
    [1, -3.67, 0.0, -3.5],
  ] as const) {
    const panel = makeInkedMesh(
      new THREE.BoxGeometry(1.12, 2.38, 0.055),
      palette.fusumaArt,
      palette,
      { name: `MeetingHall_SideFusuma_${idx + 1}` },
    );
    panel.position.set(cx, FLOOR_H + 1.27, zOff);
    details.add(panel);
    piece.animatedShoji.push({ mesh: panel, closedX: cx, openOffsetX: off });
  }

  return piece;
}

function buildIntSquad4Infirmary(palette: SoulSocietyMaterialPalette): BuiltKitPiece {
  const piece = createEmptyInteriorPiece('intSquad4Infirmary');
  const { foundation, structure, details, roof } = piece.layers;

  // Clean Squad 4 Hinoki & Tatami healing floor (12m x 8m)
  addFloorSlab(foundation, palette, 12.0, 8.0, palette.hinokiFloor, 'Squad4_Ward_Floor');

  // Tatami ward runners under patient cots
  const tatamiStrip = makeInkedMesh(
    new THREE.BoxGeometry(10.8, 0.04, 3.2),
    palette.tatami,
    palette,
    { subtleEdges: true },
  );
  tatamiStrip.position.set(0, FLOOR_H + 0.02, -1.55);
  foundation.add(tatamiStrip);

  // Back wall + West full wall + sleek East cutaway dado wall
  addPlasterWallRun(structure, details, roof, palette, 12.0, 0, -3.84, 0, { baseY: 0.12 });
  addPlasterWallRun(structure, details, roof, palette, 7.68, -5.84, 0.16, Math.PI / 2, {
    skipPosEndPost: true,
    baseY: 0.12,
  });
  addJapaneseCutawayEastWall(structure, details, palette, 7.68, 5.84, 0.16);

  // 4 lined Squad 4 patient recovery cots with folding Shoji privacy screens between pairs
  const cotXs = [-4.15, -2.15, 2.15, 4.15];
  for (const cx of cotXs) {
    addInfirmaryCot(details, palette, cx, FLOOR_H + 0.04, -1.95);
  }

  // Central privacy divider screens
  for (const sx of [-3.15, 3.15]) {
    const divider = makeInkedMesh(
      new THREE.BoxGeometry(0.08, 1.72, 2.1),
      palette.shoji,
      palette,
      { name: 'Squad4_Privacy_Screen' },
    );
    divider.position.set(sx, FLOOR_H + 0.86, -1.95);
    details.add(divider);

    const divTop = makeInkedMesh(
      new THREE.BoxGeometry(0.12, 0.08, 2.16),
      palette.woodDark,
      palette,
    );
    divTop.position.set(sx, FLOOR_H + 1.74, -1.95);
    details.add(divTop);
  }

  // Central herbal medicine Kusuri-dansu cabinet flush against back wall with iron drawer hardware
  const medCabinet = makeInkedMesh(
    new THREE.BoxGeometry(2.1, 2.15, 0.68),
    palette.woodWarm,
    palette,
    { name: 'Squad4_Herbal_Cabinet' },
  );
  medCabinet.position.set(0, FLOOR_H + 1.075, -3.34);
  structure.add(medCabinet);

  for (let row = 0; row < 4; row++) {
    for (let col = 0; col < 4; col++) {
      const pull = makeInkedMesh(
        new THREE.BoxGeometry(0.12, 0.06, 0.05),
        palette.metalIron,
        palette,
        { noEdges: true },
      );
      pull.position.set(-0.72 + col * 0.48, FLOOR_H + 0.38 + row * 0.46, -2.99);
      details.add(pull);
    }
  }

  // Foreground nurse desk with rolled bandages, apothecary jars & glowing Kido healing crystal lantern
  const desk = makeInkedMesh(new THREE.BoxGeometry(2.2, 0.78, 0.92), palette.woodWarm, palette);
  desk.position.set(0, FLOOR_H + 0.39, 1.85);
  details.add(desk);

  for (const bx of [-0.62, -0.32, 0.0]) {
    const bandage = makeInkedMesh(
      new THREE.CylinderGeometry(0.08, 0.08, 0.16, 8),
      palette.plaster,
      palette,
    );
    bandage.position.set(bx, FLOOR_H + 0.86, 1.78);
    details.add(bandage);
  }

  for (const jx of [0.55, 0.82]) {
    const jar = makeInkedMesh(
      new THREE.CylinderGeometry(0.075, 0.085, 0.24, 8),
      palette.rukongaiOlive,
      palette,
    );
    jar.position.set(jx, FLOOR_H + 0.9, 1.82);
    details.add(jar);
  }

  const kidoStand = makeInkedMesh(
    new THREE.CylinderGeometry(0.18, 0.24, 1.35, 8),
    palette.woodDark,
    palette,
  );
  kidoStand.position.set(-1.55, FLOOR_H + 0.675, 1.85);
  details.add(kidoStand);

  const kidoOrb = makeInkedMesh(
    new THREE.OctahedronGeometry(0.24, 0),
    palette.huecoReishiCyan,
    palette,
    { name: 'Squad4_Kido_Lantern', subtleEdges: true },
  );
  kidoOrb.position.set(-1.55, FLOOR_H + 1.52, 1.85);
  details.add(kidoOrb);

  // Grounded floor-to-beam framed Shoji ward partition directly beneath front overhead crossbeam (z = 1.45)
  const partZ = 1.45;
  const partPost = makeInkedMesh(
    new THREE.BoxGeometry(0.22, WALL_H - FLOOR_H - 0.21, 0.24),
    palette.woodDark,
    palette,
    { name: 'Squad4_Partition_Post' },
  );
  partPost.position.set(-2.45, FLOOR_H + (WALL_H - FLOOR_H - 0.21) * 0.5, partZ);
  structure.add(partPost);

  const partSill = makeInkedMesh(
    new THREE.BoxGeometry(3.12, 0.08, 0.2),
    palette.woodDark,
    palette,
  );
  partSill.position.set(-4.12, FLOOR_H + 0.04, partZ);
  structure.add(partSill);

  const partHeader = makeInkedMesh(
    new THREE.BoxGeometry(3.12, 0.14, 0.22),
    palette.woodDark,
    palette,
  );
  partHeader.position.set(-4.12, 2.71, partZ);
  structure.add(partHeader);

  // Carved ranma transom slats tying partition header cleanly up to overhead crossbeam
  for (let i = 0; i < 6; i++) {
    const slat = makeInkedMesh(
      new THREE.BoxGeometry(0.06, 0.62, 0.12),
      palette.woodDark,
      palette,
      { subtleEdges: true },
    );
    slat.position.set(-5.38 + i * 0.5, 3.09, partZ);
    details.add(slat);
  }

  // Twin bypass sliding Shoji ward doors staying strictly inside [-5.66..-2.58]
  for (const [idx, cx, off, zOff] of [
    [0, -4.88, 1.48, partZ - 0.04],
    [1, -3.36, 0.0, partZ + 0.04],
  ] as const) {
    const screen = makeInkedMesh(
      new THREE.BoxGeometry(1.52, 2.38, 0.055),
      palette.shoji,
      palette,
      { name: `Squad4_Shoji_Door_${idx + 1}` },
    );
    screen.position.set(cx, FLOOR_H + 1.27, zOff);
    details.add(screen);
    piece.animatedShoji.push({ mesh: screen, closedX: cx, openOffsetX: off });
  }

  // Localized West-side ceiling header beam capping the Shoji ward partition (leaves center & East ceiling 100% open!)
  const westBeam = makeInkedMesh(new THREE.BoxGeometry(3.38, 0.2, 0.24), palette.woodDark, palette);
  westBeam.position.set(-4.01, WALL_H - 0.11, 1.45);
  roof.add(westBeam);

  return piece;
}

function buildIntSquad12LabBay(palette: SoulSocietyMaterialPalette): BuiltKitPiece {
  const piece = createEmptyInteriorPiece('intSquad12LabBay');
  const { foundation, structure, details, roof } = piece.layers;

  // Riveted cool-slate metallic Squad 12 SRDI floor (12m x 8m)
  addFloorSlab(
    foundation,
    palette,
    12.0,
    8.0,
    palette.labTile,
    'SRDI_Lab_Floor',
    palette.huecoObsidian,
  );

  // Armored metallic-and-obsidian back wall + West full bulkhead + sleek East SRDI cutaway dado bulkhead
  const labH = 3.85;
  const backWall = makeInkedMesh(
    new THREE.BoxGeometry(12.0, labH, WALL_D),
    palette.labTile,
    palette,
    { name: 'SRDI_Back_Bulkhead' },
  );
  backWall.position.set(0, labH * 0.5, -3.84);
  structure.add(backWall);

  // West full-height SRDI bulkhead + structural obsidian ribs
  const westWall = makeInkedMesh(
    new THREE.BoxGeometry(WALL_D, labH, 7.68),
    palette.labTile,
    palette,
    { name: 'SRDI_Side_Bulkhead' },
  );
  westWall.position.set(-5.84, labH * 0.5, 0.16);
  structure.add(westWall);

  for (const rz of [-2.2, 0.2, 2.6]) {
    const rib = makeInkedMesh(new THREE.BoxGeometry(0.42, labH, 0.28), palette.huecoObsidian, palette);
    rib.position.set(-5.74, labH * 0.5, rz);
    structure.add(rib);
  }

  // East SRDI cutaway dado bulkhead (h = 1.14m) with obsidian armor rail + glowing cyan telemetry strip
  const eastDadoH = 1.14;
  const eastDado = makeInkedMesh(
    new THREE.BoxGeometry(WALL_D, eastDadoH, 7.68),
    palette.labTile,
    palette,
    { name: 'SRDI_East_Cutaway_Dado' },
  );
  eastDado.position.set(5.84, eastDadoH * 0.5, 0.16);
  structure.add(eastDado);

  const eastCap = makeInkedMesh(new THREE.BoxGeometry(WALL_D + 0.06, 0.1, 7.72), palette.huecoObsidian, palette);
  eastCap.position.set(5.84, eastDadoH + 0.05, 0.16);
  structure.add(eastCap);

  const eastGlow = makeInkedMesh(new THREE.BoxGeometry(0.05, 0.06, 7.4), palette.huecoReishiCyan, palette, {
    noEdges: true,
  });
  eastGlow.position.set(5.65, eastDadoH - 0.14, 0.16);
  details.add(eastGlow);

  for (const rz of [-2.2, 0.2, 2.6, 3.86]) {
    const stubRib = makeInkedMesh(new THREE.BoxGeometry(0.42, eastDadoH + 0.08, 0.26), palette.huecoObsidian, palette);
    stubRib.position.set(5.76, (eastDadoH + 0.08) * 0.5, rz);
    structure.add(stubRib);
  }

  for (const sx of [-1, 1]) {
    // Flanking rear SRDI telemetry server racks beside the master radar display
    const rack = makeInkedMesh(
      new THREE.BoxGeometry(0.95, 2.65, 0.52),
      palette.huecoObsidian,
      palette,
      { name: 'SRDI_Server_Rack' },
    );
    rack.position.set(sx * 3.22, FLOOR_H + 1.325, -3.42);
    structure.add(rack);

    const ledStrip = makeInkedMesh(
      new THREE.BoxGeometry(0.08, 2.25, 0.04),
      palette.huecoReishiCyan,
      palette,
      { noEdges: true },
    );
    ledStrip.position.set(sx * 3.22, FLOOR_H + 1.35, -3.15);
    details.add(ledStrip);

    // Glowing Reishi floor conduit linking rear stasis pods to operator consoles
    const conduit = makeInkedMesh(
      new THREE.BoxGeometry(0.14, 0.03, 2.65),
      palette.huecoReishiCyan,
      palette,
      { noEdges: true },
    );
    conduit.position.set(sx * 3.45, FLOOR_H + 0.015, -1.05);
    conduit.rotation.y = sx * 0.42;
    details.add(conduit);
  }

  // Central floor power trunk linking middle console cleanly to master radar wall
  const centerTrunk = makeInkedMesh(new THREE.BoxGeometry(0.24, 0.03, 2.9), palette.huecoObsidian, palette, {
    subtleEdges: true,
  });
  centerTrunk.position.set(0, FLOOR_H + 0.015, -2.15);
  details.add(centerTrunk);

  const centerTrunkGlow = makeInkedMesh(new THREE.BoxGeometry(0.08, 0.036, 2.84), palette.huecoReishiCyan, palette, {
    noEdges: true,
  });
  centerTrunkGlow.position.set(0, FLOOR_H + 0.018, -2.15);
  details.add(centerTrunkGlow);

  // Giant central wall-mounted Seireitei Spiritual-Pressure Radar Master Screen
  const masterFrame = makeInkedMesh(
    new THREE.BoxGeometry(5.1, 2.45, 0.22),
    palette.huecoObsidian,
    palette,
    { name: 'SRDI_Master_Display_Frame' },
  );
  masterFrame.position.set(0, 2.25, -3.57);
  structure.add(masterFrame);

  const masterScreen = makeInkedMesh(
    new THREE.BoxGeometry(4.78, 2.15, 0.08),
    palette.labConsole,
    palette,
    { name: 'SRDI_Master_Radar_Screen', subtleEdges: true },
  );
  masterScreen.position.set(0, 2.25, -3.44);
  details.add(masterScreen);

  // Curved semi-circular bank of 3 Reishi operator console workstations + swivel stools
  addLabConsoleUnit(details, palette, 0, FLOOR_H, -0.55, 0);
  addLabConsoleUnit(details, palette, -2.55, FLOOR_H, 0.15, 0.42);
  addLabConsoleUnit(details, palette, 2.55, FLOOR_H, 0.15, -0.42);

  for (const [sx, sz] of [
    [0, 0.42],
    [-3.05, 0.96],
    [3.05, 0.96],
  ] as const) {
    const stoolPed = makeInkedMesh(
      new THREE.CylinderGeometry(0.06, 0.24, 0.46, 8),
      palette.huecoObsidian,
      palette,
    );
    stoolPed.position.set(sx, FLOOR_H + 0.23, sz);
    details.add(stoolPed);

    const stoolSeat = makeInkedMesh(
      new THREE.CylinderGeometry(0.24, 0.24, 0.08, 10),
      palette.labTile,
      palette,
    );
    stoolSeat.position.set(sx, FLOOR_H + 0.5, sz);
    details.add(stoolSeat);
  }

  // Twin vertical glowing Reishi specimen containment cylinders flanking the rear corners
  addReishiStasisTube(structure, details, palette, -4.45, FLOOR_H, -2.35, 3.15);
  addReishiStasisTube(structure, details, palette, 4.45, FLOOR_H, -2.35, 3.15);

  // Perimeter steel gantry crown along back & West bulkheads only (zero mid-room trusses blocking consoles!)
  const gantryRear = makeInkedMesh(
    new THREE.BoxGeometry(12.0, 0.24, WALL_D),
    palette.huecoObsidian,
    palette,
    { name: 'SRDI_Gantry_Crown' },
  );
  gantryRear.position.set(0, labH + 0.12, -3.84);
  roof.add(gantryRear);

  const gantryWest = makeInkedMesh(
    new THREE.BoxGeometry(WALL_D, 0.24, 7.68),
    palette.huecoObsidian,
    palette,
  );
  gantryWest.position.set(-5.84, labH + 0.12, 0.16);
  roof.add(gantryWest);

  return piece;
}

function buildIntRukongaiHearthRoom(palette: SoulSocietyMaterialPalette): BuiltKitPiece {
  const piece = createEmptyInteriorPiece('intRukongaiHearthRoom');
  const { foundation, structure, details, roof } = piece.layers;

  // Cozy 8m x 8m Rukongai rustic wood & woven tatami living room floor
  addFloorSlab(foundation, palette, 8.0, 8.0, palette.hinokiFloor, 'Rukongai_Hearth_Floor');

  // Inset tatami mat seating surround around center
  const tatamiBand = makeInkedMesh(
    new THREE.BoxGeometry(5.6, 0.04, 5.6),
    palette.tatami,
    palette,
    { subtleEdges: true },
  );
  tatamiBand.position.set(0, FLOOR_H + 0.02, 0.15);
  foundation.add(tatamiBand);

  // Rustic sage-olive Rukongai plaster back + West wall + sleek East cutaway dado wall
  addPlasterWallRun(structure, details, roof, palette, 8.0, 0, -3.84, 0, {
    plasterMat: palette.rukongaiOlive,
    baseY: 0.12,
  });
  addPlasterWallRun(structure, details, roof, palette, 7.68, -3.84, 0.16, Math.PI / 2, {
    plasterMat: palette.rukongaiOlive,
    skipPosEndPost: true,
    baseY: 0.12,
  });
  addJapaneseCutawayEastWall(structure, details, palette, 7.68, 3.84, 0.16, palette.rukongaiOlive);

  // Central Sunken Irori Charcoal Hearth + suspended iron kettle + 4 family Zabuton cushions
  addIroriAssembly(structure, details, palette, 0, FLOOR_H + 0.04, 0.15);
  addZabuton(details, palette, 0, FLOOR_H + 0.04, -1.35, palette.rukongaiOlive);
  addZabuton(details, palette, 0, FLOOR_H + 0.04, 1.65, palette.rukongaiOlive);
  addZabuton(details, palette, -1.5, FLOOR_H + 0.04, 0.15, palette.roofTile);
  addZabuton(details, palette, 1.5, FLOOR_H + 0.04, 0.15, palette.roofTile);

  // Low wooden tea tray & ceramic teapot beside the irori hearth
  const teaTray = makeInkedMesh(
    new THREE.BoxGeometry(0.68, 0.06, 0.48),
    palette.woodDark,
    palette,
  );
  teaTray.position.set(1.48, FLOOR_H + 0.07, 1.42);
  details.add(teaTray);

  const teapot = makeInkedMesh(
    new THREE.SphereGeometry(0.11, 8, 6),
    palette.stoneDark,
    palette,
  );
  teapot.position.set(1.38, FLOOR_H + 0.19, 1.42);
  details.add(teapot);

  // Rustic Mizuya-dansu dish cupboard flush against rear-left wall
  const cupboard = makeInkedMesh(
    new THREE.BoxGeometry(2.15, 1.85, 0.68),
    palette.woodWarm,
    palette,
    { name: 'Rukongai_Dish_Cupboard' },
  );
  cupboard.position.set(-2.35, FLOOR_H + 0.925, -3.34);
  structure.add(cupboard);

  // Folded futon bedding on right wall
  const futon1 = makeInkedMesh(new THREE.BoxGeometry(1.15, 0.28, 0.88), palette.plaster, palette);
  futon1.position.set(2.85, FLOOR_H + 0.14, -2.65);
  details.add(futon1);
  const futon2 = makeInkedMesh(new THREE.BoxGeometry(1.1, 0.24, 0.84), palette.roofTile, palette);
  futon2.position.set(2.85, FLOOR_H + 0.4, -2.65);
  details.add(futon2);

  // Framed recessed rustic Shoji window casing on rear-right wall with clean bypass sliding leaf
  const winCenterX = 1.65;
  const winBack = makeInkedMesh(
    new THREE.BoxGeometry(2.18, 1.46, 0.04),
    palette.lanternGlow,
    palette,
    { subtleEdges: true },
  );
  winBack.position.set(winCenterX, 1.88, -3.65);
  structure.add(winBack);

  const winSill = makeInkedMesh(
    new THREE.BoxGeometry(2.38, 0.1, 0.22),
    palette.woodDark,
    palette,
  );
  winSill.position.set(winCenterX, 1.15, -3.57);
  structure.add(winSill);

  const winHead = makeInkedMesh(
    new THREE.BoxGeometry(2.38, 0.1, 0.22),
    palette.woodDark,
    palette,
  );
  winHead.position.set(winCenterX, 2.61, -3.57);
  structure.add(winHead);

  for (const jx of [0.51, 2.79]) {
    const jamb = makeInkedMesh(
      new THREE.BoxGeometry(0.1, 1.46, 0.22),
      palette.woodDark,
      palette,
    );
    jamb.position.set(jx, 1.88, -3.57);
    structure.add(jamb);
  }

  // Static right shoji window pane + bypass sliding left pane staying strictly inside [0.56..2.74]
  const shojiStatic = makeInkedMesh(
    new THREE.BoxGeometry(1.08, 1.38, 0.055),
    palette.shoji,
    palette,
    { name: 'Rukongai_Shoji_Window_Static' },
  );
  shojiStatic.position.set(2.18, 1.88, -3.57);
  details.add(shojiStatic);

  const shojiWin = makeInkedMesh(
    new THREE.BoxGeometry(1.08, 1.38, 0.055),
    palette.shoji,
    palette,
    { name: 'Rukongai_Shoji_Window' },
  );
  shojiWin.position.set(1.12, 1.88, -3.5);
  details.add(shojiWin);
  piece.animatedShoji.push({ mesh: shojiWin, closedX: 1.12, openOffsetX: 1.04 });

  return piece;
}

function buildIntNobleReceptionRoom(palette: SoulSocietyMaterialPalette): BuiltKitPiece {
  const piece = createEmptyInteriorPiece('intNobleReceptionRoom');
  const { foundation, structure, details, roof } = piece.layers;

  // Grand 12m x 8m Kuchiki Clan aristocratic Shoin tatami parlor
  addFloorSlab(foundation, palette, 12.0, 8.0, palette.tatami, 'NobleParlor_Tatami');

  addPlasterWallRun(structure, details, roof, palette, 12.0, 0, -3.84, 0, { baseY: 0.12 });
  addPlasterWallRun(structure, details, roof, palette, 7.68, -5.84, 0.16, Math.PI / 2, {
    skipPosEndPost: true,
    baseY: 0.12,
  });
  addPlasterWallRun(structure, details, roof, palette, 7.68, 5.84, 0.16, -Math.PI / 2, {
    skipNegEndPost: true,
    baseY: 0.12,
  });

  // Left-center Tokonoma display alcove + Right-center staggered Chigaidana lacquer shelves
  addTokonomaDisplay(structure, details, palette, -2.4, FLOOR_H, -3.22, 3.2);

  // Staggered Chigaidana aristocratic display shelving bay with full rear backing & framing stiles
  const shelfBase = makeInkedMesh(
    new THREE.BoxGeometry(3.2, 0.72, 0.86),
    palette.woodDark,
    palette,
    { name: 'Chigaidana_Cabinet' },
  );
  shelfBase.position.set(2.35, FLOOR_H + 0.36, -3.25);
  structure.add(shelfBase);

  const shelfBack = makeInkedMesh(
    new THREE.BoxGeometry(3.04, 2.38, 0.06),
    palette.woodWarm,
    palette,
    { subtleEdges: true },
  );
  shelfBack.position.set(2.35, FLOOR_H + 1.91, -3.64);
  structure.add(shelfBack);

  for (const sx of [0.81, 3.89]) {
    const stile = makeInkedMesh(
      new THREE.BoxGeometry(0.12, WALL_H - FLOOR_H - 0.18, 0.14),
      palette.woodDark,
      palette,
    );
    stile.position.set(sx, FLOOR_H + (WALL_H - FLOOR_H - 0.18) * 0.5, -2.92);
    structure.add(stile);
  }

  const shelfLeft = makeInkedMesh(
    new THREE.BoxGeometry(1.56, 0.08, 0.68),
    palette.lacquerAccent,
    palette,
  );
  shelfLeft.position.set(1.62, FLOOR_H + 1.42, -3.32);
  details.add(shelfLeft);

  const shelfRight = makeInkedMesh(
    new THREE.BoxGeometry(1.56, 0.08, 0.68),
    palette.lacquerAccent,
    palette,
  );
  shelfRight.position.set(3.08, FLOOR_H + 1.84, -3.32);
  details.add(shelfRight);

  const shelfPost = makeInkedMesh(
    new THREE.BoxGeometry(0.1, 1.5, 0.1),
    palette.woodDark,
    palette,
  );
  shelfPost.position.set(2.35, FLOOR_H + 1.12, -3.32);
  structure.add(shelfPost);

  // Golden incense censer (Koro) & scroll box resting atop Chigaidana shelves
  const koro = makeInkedMesh(
    new THREE.CylinderGeometry(0.11, 0.14, 0.2, 8),
    palette.metalGold,
    palette,
  );
  koro.position.set(1.42, FLOOR_H + 1.56, -3.32);
  details.add(koro);

  const scrollBox = makeInkedMesh(
    new THREE.BoxGeometry(0.62, 0.14, 0.24),
    palette.woodDark,
    palette,
  );
  scrollBox.position.set(3.12, FLOOR_H + 1.95, -3.32);
  details.add(scrollBox);

  // Ornate central black-lacquer low banquet tea table + gold tea set + 4 silk cushions
  const teaTable = makeInkedMesh(
    new THREE.BoxGeometry(2.95, 0.44, 1.45),
    palette.woodDark,
    palette,
    { name: 'Noble_Tea_Table' },
  );
  teaTable.position.set(0, FLOOR_H + 0.22, 0.65);
  details.add(teaTable);

  const tableTrim = makeInkedMesh(
    new THREE.BoxGeometry(2.85, 0.04, 1.35),
    palette.lacquerAccent,
    palette,
    { subtleEdges: true },
  );
  tableTrim.position.set(0, FLOOR_H + 0.45, 0.65);
  details.add(tableTrim);

  const teapot = makeInkedMesh(
    new THREE.SphereGeometry(0.16, 8, 6),
    palette.metalGold,
    palette,
  );
  teapot.position.set(0, FLOOR_H + 0.58, 0.65);
  details.add(teapot);

  for (const sx of [-0.95, 0.95]) {
    addZabuton(details, palette, sx, FLOOR_H, -0.55, palette.lacquerAccent);
    addZabuton(details, palette, sx, FLOOR_H, 1.85, palette.lacquerAccent);
  }

  // Flanking Andon lamps
  addAndonLamp(details, palette, -4.65, FLOOR_H, -2.55, 1.15);
  addAndonLamp(details, palette, 4.65, FLOOR_H, -2.55, 1.15);

  // Grounded floor-to-beam framed Yukimi-shoji corner partitions directly beneath front crossbeam (z = 1.45)
  const yukimiZ = 1.45;
  for (const [idx, side] of [
    [0, -1],
    [1, 1],
  ] as const) {
    const jambX = side * 3.18;
    const bayCenterX = side * 4.48;

    const post = makeInkedMesh(
      new THREE.BoxGeometry(0.2, WALL_H - FLOOR_H - 0.21, 0.24),
      palette.woodDark,
      palette,
    );
    post.position.set(jambX, FLOOR_H + (WALL_H - FLOOR_H - 0.21) * 0.5, yukimiZ);
    structure.add(post);

    const sill = makeInkedMesh(
      new THREE.BoxGeometry(2.4, 0.08, 0.2),
      palette.woodDark,
      palette,
    );
    sill.position.set(bayCenterX, FLOOR_H + 0.04, yukimiZ);
    structure.add(sill);

    const header = makeInkedMesh(
      new THREE.BoxGeometry(2.4, 0.14, 0.22),
      palette.woodDark,
      palette,
    );
    header.position.set(bayCenterX, 2.71, yukimiZ);
    structure.add(header);

    for (let s = 0; s < 5; s++) {
      const slat = makeInkedMesh(
        new THREE.BoxGeometry(0.055, 0.62, 0.12),
        palette.woodDark,
        palette,
        { subtleEdges: true },
      );
      slat.position.set(bayCenterX - 0.96 + s * 0.48, 3.09, yukimiZ);
      details.add(slat);
    }

    // Outer static Yukimi-shoji leaf + inner bypass sliding leaf gliding cleanly toward the side wall
    const staticLeaf = makeInkedMesh(
      new THREE.BoxGeometry(1.18, 2.38, 0.055),
      palette.shoji,
      palette,
      { name: `NobleParlor_YukimiStatic_${idx + 1}` },
    );
    staticLeaf.position.set(side * 5.04, FLOOR_H + 1.27, yukimiZ - 0.04);
    details.add(staticLeaf);

    const slideClosedX = side * 3.88;
    const shoji = makeInkedMesh(
      new THREE.BoxGeometry(1.18, 2.38, 0.055),
      palette.shoji,
      palette,
      { name: `NobleParlor_YukimiShoji_${idx + 1}` },
    );
    shoji.position.set(slideClosedX, FLOOR_H + 1.27, yukimiZ + 0.04);
    details.add(shoji);
    piece.animatedShoji.push({ mesh: shoji, closedX: slideClosedX, openOffsetX: side * 1.12 });
  }

  // Localized cedar header lintels over West & East Yukimi-shoji bays (leaves center banquet ceiling 100% open!)
  for (const side of [-1, 1]) {
    const bayLint = makeInkedMesh(new THREE.BoxGeometry(2.6, 0.22, 0.26), palette.woodDark, palette);
    bayLint.position.set(side * 4.38, WALL_H - 0.11, 1.45);
    roof.add(bayLint);
  }

  return piece;
}

function buildIntDojoTrainingFloor(palette: SoulSocietyMaterialPalette): BuiltKitPiece {
  const piece = createEmptyInteriorPiece('intDojoTrainingFloor');
  const { foundation, structure, details, roof } = piece.layers;

  // Wide 12m x 8m polished Hinoki cypress Zanjutsu practice floor
  addFloorSlab(foundation, palette, 12.0, 8.0, palette.hinokiFloor, 'Dojo_Hinoki_Practice_Floor');

  addPlasterWallRun(structure, details, roof, palette, 12.0, 0, -3.84, 0, { baseY: 0.12 });
  addPlasterWallRun(structure, details, roof, palette, 7.68, -5.84, 0.16, Math.PI / 2, {
    skipPosEndPost: true,
    baseY: 0.12,
  });
  addJapaneseCutawayEastWall(structure, details, palette, 7.68, 5.84, 0.16);

  // Central Kamiza Dojo Shrine shelf supported by twin carved corbel brackets + Kamidana roof
  const kamizaShelf = makeInkedMesh(
    new THREE.BoxGeometry(2.6, 0.16, 0.56),
    palette.woodDark,
    palette,
    { name: 'Dojo_Kamiza_Altar' },
  );
  kamizaShelf.position.set(0, 2.55, -3.4);
  structure.add(kamizaShelf);

  for (const bx of [-0.94, 0.94]) {
    const bracket = makeInkedMesh(
      new THREE.BoxGeometry(0.14, 0.34, 0.44),
      palette.woodDark,
      palette,
    );
    bracket.position.set(bx, 2.3, -3.46);
    structure.add(bracket);
  }

  const kamizaShrine = makeInkedMesh(
    new THREE.BoxGeometry(0.92, 0.62, 0.36),
    palette.woodWarm,
    palette,
  );
  kamizaShrine.position.set(0, 2.94, -3.44);
  details.add(kamizaShrine);

  const kamizaRoof = makeInkedMesh(
    new THREE.BoxGeometry(1.16, 0.12, 0.48),
    palette.woodDark,
    palette,
  );
  kamizaRoof.position.set(0, 3.31, -3.44);
  details.add(kamizaRoof);

  const dojoScroll = makeInkedMesh(
    new THREE.BoxGeometry(1.15, 1.95, 0.06),
    palette.kakejikuScroll,
    palette,
    { name: 'Dojo_Spirit_Scroll' },
  );
  dojoScroll.position.set(0, 1.48, -3.65);
  details.add(dojoScroll);

  // Full-height notched Bokken & Shinai weapon rack on West wall + sleek low cutaway bench rack on East dado
  const westRackBase = makeInkedMesh(
    new THREE.BoxGeometry(0.38, 0.12, 3.1),
    palette.woodDark,
    palette,
    { name: 'Dojo_Weapon_Rack' },
  );
  westRackBase.position.set(-5.49, FLOOR_H + 0.06, -0.45);
  structure.add(westRackBase);

  const westRackTop = makeInkedMesh(new THREE.BoxGeometry(0.24, 0.1, 3.1), palette.woodDark, palette);
  westRackTop.position.set(-5.56, FLOOR_H + 1.88, -0.45);
  structure.add(westRackTop);

  for (const uz of [-1.62, 0.72]) {
    const upright = makeInkedMesh(new THREE.BoxGeometry(0.22, 1.76, 0.14), palette.woodDark, palette);
    upright.position.set(-5.56, FLOOR_H + 0.98, uz);
    structure.add(upright);
  }

  for (let k = 0; k < 4; k++) {
    const bokken = makeInkedMesh(new THREE.BoxGeometry(0.08, 0.08, 2.65), palette.woodWarm, palette);
    bokken.position.set(-5.44, FLOOR_H + 0.45 + k * 0.36, -0.45);
    details.add(bokken);
  }

  // Low horizontal East sparring bench & twin bokken stand (sits below cutaway dado sightline!)
  const eastBench = makeInkedMesh(new THREE.BoxGeometry(0.54, 0.42, 3.1), palette.woodDark, palette);
  eastBench.position.set(5.36, FLOOR_H + 0.21, -0.45);
  structure.add(eastBench);

  for (const gz of [-1.2, 0.3]) {
    addKatanaRack(details, palette, 5.36, FLOOR_H + 0.42, gz, Math.PI / 2);
  }

  // Pair of straw target cutting posts (Tameshigiri) with twine binding bands on East-front practice edge
  for (const tz of [-1.2, 1.4]) {
    const standBase = makeInkedMesh(
      new THREE.BoxGeometry(0.68, 0.12, 0.68),
      palette.woodDark,
      palette,
    );
    standBase.position.set(3.45, FLOOR_H + 0.06, tz);
    details.add(standBase);

    const strawRoll = makeInkedMesh(
      new THREE.CylinderGeometry(0.14, 0.15, 1.25, 10),
      palette.tatami,
      palette,
      { name: 'Dojo_Tameshigiri_Target' },
    );
    strawRoll.position.set(3.45, FLOOR_H + 0.74, tz);
    details.add(strawRoll);

    for (const ry of [0.38, 0.74, 1.1]) {
      const twine = makeInkedMesh(
        new THREE.CylinderGeometry(0.155, 0.155, 0.04, 10),
        palette.woodDark,
        palette,
        { noEdges: true },
      );
      twine.position.set(3.45, FLOOR_H + ry, tz);
      details.add(twine);
    }
  }

  return piece;
}

function buildIntCentral46Gallery(palette: SoulSocietyMaterialPalette): BuiltKitPiece {
  const piece = createEmptyInteriorPiece('intCentral46Gallery');
  const { foundation, structure, details, roof } = piece.layers;

  // Sunken dark stone courtroom floor (12m x 8m)
  addFloorSlab(
    foundation,
    palette,
    12.0,
    8.0,
    palette.stoneDark,
    'Central46_Tribunal_Floor',
    palette.huecoObsidian,
  );

  // Tall solemn dark-cedar & stone underground walls (H = 4.0m) seated cleanly atop 0.12m subfloor
  const courtH = 4.0;
  const courtWallH = courtH - 0.12;
  const backWall = makeInkedMesh(
    new THREE.BoxGeometry(12.0, courtWallH, WALL_D),
    palette.woodDark,
    palette,
    { name: 'Central46_Back_Wall' },
  );
  backWall.position.set(0, 0.12 + courtWallH * 0.5, -3.84);
  structure.add(backWall);

  for (const sx of [-1, 1]) {
    const sideWall = makeInkedMesh(
      new THREE.BoxGeometry(WALL_D, courtWallH, 7.68),
      palette.woodDark,
      palette,
    );
    sideWall.position.set(sx * 5.84, 0.12 + courtWallH * 0.5, 0.16);
    structure.add(sideWall);
  }

  // Solemn iron-bound rear tribunal double-door portal behind the top judge tier
  const portalFrame = makeInkedMesh(
    new THREE.BoxGeometry(2.48, 2.24, 0.18),
    palette.metalIron,
    palette,
    { name: 'Central46_Rear_Portal' },
  );
  portalFrame.position.set(0, 2.86, -3.6);
  structure.add(portalFrame);

  for (const sx of [-0.54, 0.54]) {
    const leaf = makeInkedMesh(
      new THREE.BoxGeometry(1.02, 2.02, 0.08),
      palette.woodWarm,
      palette,
    );
    leaf.position.set(sx, 2.84, -3.51);
    details.add(leaf);
  }

  // 3 stepped semi-amphitheater tiers of Judges' crimson-draped desks with individual booth dividers
  for (let tier = 0; tier < 3; tier++) {
    const ty = FLOOR_H + 0.35 + tier * 0.68;
    const tz = -1.25 - tier * 1.05;
    const tierW = 9.4 - tier * 0.36;

    const riser = makeInkedMesh(
      new THREE.BoxGeometry(tierW, ty - FLOOR_H, 0.96),
      palette.stone,
      palette,
      { name: `Central46_JudgeTier_${tier + 1}` },
    );
    riser.position.set(0, FLOOR_H + (ty - FLOOR_H) * 0.5, tz);
    structure.add(riser);

    // Continuous judge bench parapet draped with crimson brocade cloth
    const bench = makeInkedMesh(
      new THREE.BoxGeometry(tierW, 0.82, 0.24),
      palette.woodDark,
      palette,
    );
    bench.position.set(0, ty + 0.41, tz + 0.38);
    structure.add(bench);

    const cloth = makeInkedMesh(
      new THREE.BoxGeometry(tierW - 0.4, 0.62, 0.08),
      palette.lacquerAccent,
      palette,
      { subtleEdges: true },
    );
    cloth.position.set(0, ty + 0.38, tz + 0.51);
    details.add(cloth);

    // Vertical dark-cedar seat dividers separating each Central 46 judge station
    for (const frac of [-0.36, -0.12, 0.12, 0.36]) {
      const divider = makeInkedMesh(
        new THREE.BoxGeometry(0.1, 0.84, 0.68),
        palette.woodDark,
        palette,
      );
      divider.position.set(frac * tierW, ty + 0.42, tz + 0.12);
      details.add(divider);
    }

    // Flanking stone side stairs climbing cleanly along East & West aisles
    for (const sx of [-1, 1]) {
      const step = makeInkedMesh(
        new THREE.BoxGeometry(0.84, ty - FLOOR_H, 0.96),
        palette.stoneDark,
        palette,
      );
      step.position.set(sx * (tierW * 0.5 + 0.44), FLOOR_H + (ty - FLOOR_H) * 0.5, tz);
      structure.add(step);
    }
  }

  // Central stone defendant's dais circle in the open foreground pit
  const pitCircle = makeInkedMesh(
    new THREE.CylinderGeometry(1.55, 1.72, 0.16, 12),
    palette.stone,
    palette,
    { name: 'Central46_Defendant_Circle' },
  );
  pitCircle.position.set(0, FLOOR_H + 0.08, 1.85);
  foundation.add(pitCircle);

  // Four tall ceremonial court Andon lamps flanking the defendant circle
  for (const sx of [-2.45, 2.45]) {
    for (const sz of [0.65, 2.95]) {
      addAndonLamp(details, palette, sx, FLOOR_H, sz, 1.32);
    }
  }

  // Perimeter dark iron crown beams resting cleanly atop back & side walls (zero cross-room sightline beams!)
  const crownBack = makeInkedMesh(
    new THREE.BoxGeometry(12.0, 0.22, WALL_D),
    palette.metalIron,
    palette,
    { name: 'Central46_Crown_Beam' },
  );
  crownBack.position.set(0, courtH + 0.11, -3.84);
  roof.add(crownBack);

  const crownWest = makeInkedMesh(
    new THREE.BoxGeometry(WALL_D, 0.22, 7.68),
    palette.metalIron,
    palette,
  );
  crownWest.position.set(-5.84, courtH + 0.11, 0.16);
  roof.add(crownWest);

  const crownEast = makeInkedMesh(
    new THREE.BoxGeometry(WALL_D, 0.22, 7.68),
    palette.metalIron,
    palette,
  );
  crownEast.position.set(5.84, courtH + 0.11, 0.16);
  roof.add(crownEast);

  return piece;
}

// ============================================================================
// CATEGORY 3: 1:1 BLEACH INTERIOR FURNITURE & PROP SETS (6 PIECES)
// ============================================================================

function buildIntTokonomaAlcove(palette: SoulSocietyMaterialPalette): BuiltKitPiece {
  const piece = createEmptyInteriorPiece('intTokonomaAlcove');
  const { foundation, structure, details, roof } = piece.layers;

  addFloorSlab(foundation, palette, 4.0, 4.0, palette.tatami, 'Tokonoma_Tatami_Base');
  addPlasterWallRun(structure, details, roof, palette, 4.0, 0, -1.84, 0, { baseY: 0.12 });
  addTokonomaDisplay(structure, details, palette, 0, FLOOR_H, -1.2, 3.15);
  addAndonLamp(details, palette, -1.55, FLOOR_H, 0.85, 1.0);

  return piece;
}

function buildIntCaptainDeskSet(palette: SoulSocietyMaterialPalette): BuiltKitPiece {
  const piece = createEmptyInteriorPiece('intCaptainDeskSet');
  const { foundation, details } = piece.layers;

  addFloorSlab(foundation, palette, 4.0, 4.0, palette.tatami, 'CaptainDesk_Tatami_Base');
  addCaptainDesk(details, palette, 0, FLOOR_H, 0.25, 0);
  addZabuton(details, palette, 0, FLOOR_H, -0.78, palette.lacquerAccent);

  // Lacquered Kyosoku elbow armrest beside Captain's cushion
  const armrest = makeInkedMesh(
    new THREE.BoxGeometry(0.22, 0.34, 0.62),
    palette.woodDark,
    palette,
    { name: 'Kyosoku_Armrest' },
  );
  armrest.position.set(-0.62, FLOOR_H + 0.17, -0.78);
  details.add(armrest);

  addAndonLamp(details, palette, 1.35, FLOOR_H, -0.65, 1.05);
  addKatanaRack(details, palette, -1.32, FLOOR_H, -0.85, 0.28);

  return piece;
}

function buildIntIroriHearthSet(palette: SoulSocietyMaterialPalette): BuiltKitPiece {
  const piece = createEmptyInteriorPiece('intIroriHearthSet');
  const { foundation, structure, details } = piece.layers;

  addFloorSlab(foundation, palette, 4.0, 4.0, palette.hinokiFloor, 'Irori_Wood_Base');
  addIroriAssembly(structure, details, palette, 0, FLOOR_H, 0);

  // Four surrounding family floor cushions & wooden dinner trays
  addZabuton(details, palette, 0, FLOOR_H, -1.32, palette.rukongaiOlive);
  addZabuton(details, palette, 0, FLOOR_H, 1.32, palette.rukongaiOlive);
  addZabuton(details, palette, -1.32, FLOOR_H, 0, palette.roofTile);
  addZabuton(details, palette, 1.32, FLOOR_H, 0, palette.roofTile);

  const sakeBottle = makeInkedMesh(
    new THREE.CylinderGeometry(0.06, 0.09, 0.28, 8),
    palette.plaster,
    palette,
  );
  sakeBottle.position.set(0.74, FLOOR_H + 0.34, 0.74);
  details.add(sakeBottle);

  return piece;
}

function buildIntSquad4MedCart(palette: SoulSocietyMaterialPalette): BuiltKitPiece {
  const piece = createEmptyInteriorPiece('intSquad4MedCart');
  const { foundation, structure, details } = piece.layers;

  addFloorSlab(foundation, palette, 4.0, 4.0, palette.hinokiFloor, 'Squad4_MedSet_Floor');

  // Apothecary Kusuri-dansu herbal drawer cabinet
  const cabinet = makeInkedMesh(
    new THREE.BoxGeometry(1.95, 1.85, 0.68),
    palette.woodWarm,
    palette,
    { name: 'Squad4_Kusuri_Dansu' },
  );
  cabinet.position.set(-0.55, FLOOR_H + 0.925, -1.15);
  structure.add(cabinet);

  // Brass drawer knobs grid across front face
  for (let row = 0; row < 4; row++) {
    for (let col = 0; col < 4; col++) {
      const knob = makeInkedMesh(
        new THREE.BoxGeometry(0.1, 0.06, 0.06),
        palette.metalIron,
        palette,
        { noEdges: true },
      );
      knob.position.set(-1.2 + col * 0.42, FLOOR_H + 0.35 + row * 0.4, -0.79);
      details.add(knob);
    }
  }

  // Wooden bandage prep table + rolled bandages + Kido healing orb stand
  const table = makeInkedMesh(new THREE.BoxGeometry(1.45, 0.76, 0.82), palette.woodWarm, palette);
  table.position.set(-0.55, FLOOR_H + 0.38, 0.72);
  details.add(table);

  for (const bx of [-0.88, -0.58, -0.28]) {
    const bandage = makeInkedMesh(
      new THREE.CylinderGeometry(0.08, 0.08, 0.16, 8),
      palette.plaster,
      palette,
    );
    bandage.position.set(bx, FLOOR_H + 0.84, 0.68);
    details.add(bandage);
  }

  // Folding Shoji clinic privacy screen on right side
  addFoldingByobu(details, palette, 1.05, FLOOR_H, 0.1, palette.shoji, 1.72);

  return piece;
}

function buildIntSquad12TechPod(palette: SoulSocietyMaterialPalette): BuiltKitPiece {
  const piece = createEmptyInteriorPiece('intSquad12TechPod');
  const { foundation, structure, details } = piece.layers;

  addFloorSlab(
    foundation,
    palette,
    4.0,
    4.0,
    palette.labTile,
    'SRDI_Pod_Floor',
    palette.huecoObsidian,
  );
  addReishiStasisTube(structure, details, palette, -0.78, FLOOR_H, -0.58, 3.15);
  addLabConsoleUnit(details, palette, 0.65, FLOOR_H, 0.88, -0.52);

  return piece;
}

function buildIntTansuAndBrazier(palette: SoulSocietyMaterialPalette): BuiltKitPiece {
  const piece = createEmptyInteriorPiece('intTansuAndBrazier');
  const { foundation, structure, details } = piece.layers;

  addFloorSlab(foundation, palette, 4.0, 4.0, palette.tatami, 'Tansu_Tatami_Base');

  // Stepped iron-bound Japanese Tansu storage chest
  const tansuLower = makeInkedMesh(
    new THREE.BoxGeometry(2.15, 0.92, 0.78),
    palette.woodWarm,
    palette,
    { name: 'Barracks_Tansu_Chest' },
  );
  tansuLower.position.set(-0.45, FLOOR_H + 0.46, -1.12);
  structure.add(tansuLower);

  const tansuUpper = makeInkedMesh(
    new THREE.BoxGeometry(1.38, 0.86, 0.74),
    palette.woodDark,
    palette,
  );
  tansuUpper.position.set(-0.84, FLOOR_H + 1.35, -1.12);
  structure.add(tansuUpper);

  // Folded guest futon stack resting on lower step of Tansu
  const futon = makeInkedMesh(new THREE.BoxGeometry(0.72, 0.34, 0.66), palette.plaster, palette);
  futon.position.set(0.24, FLOOR_H + 1.09, -1.12);
  details.add(futon);

  // Twin Zanpakuto katana rack & ceramic charcoal Hibachi brazier in foreground
  addKatanaRack(details, palette, 1.15, FLOOR_H, -0.85, -0.35);

  const hibachi = makeInkedMesh(
    new THREE.CylinderGeometry(0.36, 0.3, 0.46, 10),
    palette.roofTile,
    palette,
    { name: 'Ceramic_Hibachi_Brazier' },
  );
  hibachi.position.set(-0.25, FLOOR_H + 0.23, 0.88);
  details.add(hibachi);

  const charcoal = makeInkedMesh(
    new THREE.CylinderGeometry(0.24, 0.26, 0.08, 8),
    palette.lanternGlow,
    palette,
    { subtleEdges: true },
  );
  charcoal.position.set(-0.25, FLOOR_H + 0.46, 0.88);
  details.add(charcoal);

  addZabuton(details, palette, 0.78, FLOOR_H, 0.92, palette.lacquerAccent);

  return piece;
}

export function buildSoulSocietyInteriorPiece(
  pieceId: SoulSocietyInteriorPieceId,
  palette: SoulSocietyMaterialPalette,
): BuiltKitPiece {
  switch (pieceId) {
    case 'intTatamiFloor':
      return buildIntTatamiFloor(palette);
    case 'intHinokiCorridor':
      return buildIntHinokiCorridor(palette);
    case 'intEngawaVeranda':
      return buildIntEngawaVeranda(palette);
    case 'intWallPlaster':
      return buildIntWallPlaster(palette);
    case 'intWallCorner':
      return buildIntWallCorner(palette);
    case 'intWallTjunction':
      return buildIntWallTjunction(palette);
    case 'intFusumaDoorWall':
      return buildIntFusumaDoorWall(palette);
    case 'intShojiWindowWall':
      return buildIntShojiWindowWall(palette);
    case 'intBarracksStairs':
      return buildIntBarracksStairs(palette);
    case 'intLabPartitionWall':
      return buildIntLabPartitionWall(palette);
    case 'intCaptainOffice':
      return buildIntCaptainOffice(palette);
    case 'intMeetingHall':
      return buildIntMeetingHall(palette);
    case 'intSquad4Infirmary':
      return buildIntSquad4Infirmary(palette);
    case 'intSquad12LabBay':
      return buildIntSquad12LabBay(palette);
    case 'intRukongaiHearthRoom':
      return buildIntRukongaiHearthRoom(palette);
    case 'intNobleReceptionRoom':
      return buildIntNobleReceptionRoom(palette);
    case 'intDojoTrainingFloor':
      return buildIntDojoTrainingFloor(palette);
    case 'intCentral46Gallery':
      return buildIntCentral46Gallery(palette);
    case 'intTokonomaAlcove':
      return buildIntTokonomaAlcove(palette);
    case 'intCaptainDeskSet':
      return buildIntCaptainDeskSet(palette);
    case 'intIroriHearthSet':
      return buildIntIroriHearthSet(palette);
    case 'intSquad4MedCart':
      return buildIntSquad4MedCart(palette);
    case 'intSquad12TechPod':
      return buildIntSquad12TechPod(palette);
    case 'intTansuAndBrazier':
      return buildIntTansuAndBrazier(palette);
  }
}
