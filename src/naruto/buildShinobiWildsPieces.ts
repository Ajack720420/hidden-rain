import * as THREE from 'three';
import {
  GRID_UNIT,
  NARUTO_PIECE_MAP,
  WildsPieceId,
} from './narutoKitSpecs';
import {
  AnimatedGateEntry,
  BuiltNarutoPiece,
  ExplodeLayerEntry,
} from './buildHiddenCloudPieces';
import { NarutoStudioPalettes } from './buildNarutoPiece';
import {
  createBeveledKonohaBlockGeo,
  createBeveledKonohaBlockMesh,
  createBeveledKonohaDrumMesh,
  createChiseledRockMesh,
  createFittedGrassCapMesh,
  createKonohaConicalRoof,
  createKonohaHipRoof,
  createKonohaLantern,
  createKonohaPortal,
  createKonohaCliffCrag,
  makeKonohaMesh,
} from './konohaGeometryHelpers';
import { KonohaMaterialPalette } from './konohaMaterials';
import {
  buildAAABroadleafTree,
  buildAAABush,
  buildAAACanalReedTussock,
  buildAAACanyonJuniper,
  buildAAADatePalm,
  buildAAADesertAgave,
  buildAAAFoliageTuftCluster,
  buildAAAGrassCluster,
  buildAAAHangingVine,
  buildAAANiwakiPine,
  buildAAAPebbleCluster,
  buildAAARainforestFern,
  buildAAARock,
  createFoliageCloudGeo,
  createTaperedSplineGeo,
  getFoliageMaterials,
} from './narutoFoliageEngine';
import { buildShinobiWildsExpansionPiece } from './buildShinobiWildsExpansionPieces';
import { buildWildernessEnvironmentPiece } from './buildWildernessEnvironmentPieces';
import { buildWildernessStructureOrPoiPiece } from './buildWildernessStructuresAndPois';
import { buildWildernessWildlifeOrPropPiece } from './buildWildernessWildlifeAndProps';

function createKonohaHippedRoof(
  p: KonohaMaterialPalette,
  width: number,
  height: number,
  depth: number,
  roofMat?: THREE.Material,
  _opts?: { overhang?: number },
): THREE.Group {
  return createKonohaHipRoof(p, width, depth, height, roofMat);
}

const CHAKRA_CYAN_MAT = new THREE.MeshStandardMaterial({
  color: 0x38e8ff,
  emissive: 0x0ea5e9,
  emissiveIntensity: 0.95,
  roughness: 0.16,
  metalness: 0.12,
});

const WATERFALL_FOAM_MAT = new THREE.MeshStandardMaterial({
  color: 0xe4f7ff,
  emissive: 0x38bdf8,
  emissiveIntensity: 0.24,
  roughness: 0.22,
  metalness: 0.06,
});

const TOAD_HIDE_MAT = new THREE.MeshStandardMaterial({
  color: 0x9e3f28,
  roughness: 0.76,
  metalness: 0.04,
});

const TOAD_BELLY_MAT = new THREE.MeshStandardMaterial({
  color: 0xead8b5,
  roughness: 0.84,
  metalness: 0.02,
});

const TOAD_MARKING_MAT = new THREE.MeshStandardMaterial({
  color: 0x541e15,
  roughness: 0.72,
  metalness: 0.05,
});

const TOAD_SADDLE_LEATHER_MAT = new THREE.MeshStandardMaterial({
  color: 0x5c341d,
  roughness: 0.68,
  metalness: 0.06,
});

const TOAD_CLOTH_MAT = new THREE.MeshStandardMaterial({
  color: 0x283854,
  roughness: 0.86,
  metalness: 0.02,
});

const TOAD_BRONZE_MAT = new THREE.MeshStandardMaterial({
  color: 0xa67c37,
  roughness: 0.38,
  metalness: 0.24,
});

const TOAD_EYE_AMBER_MAT = new THREE.MeshStandardMaterial({
  color: 0xf59e0b,
  emissive: 0x92400e,
  emissiveIntensity: 0.22,
  roughness: 0.22,
  metalness: 0.08,
});

const TOAD_PUPIL_MAT = new THREE.MeshStandardMaterial({
  color: 0x171211,
  roughness: 0.35,
  metalness: 0.04,
});

const HAY_STRAW_MAT = new THREE.MeshStandardMaterial({
  color: 0xd2a44c,
  roughness: 0.88,
  metalness: 0.02,
});

/**
 * Vertex-sculpted organic amphibian torso geometry: broad muscular shoulders,
 * sloped frog back tapering to a compact rump, subtle dorsal spine furrow, and warty skin relief.
 */
function createSculptedToadBodyGeo(): THREE.BufferGeometry {
  const geo = new THREE.IcosahedronGeometry(1.0, 3);
  const pos = geo.attributes.position;
  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i);
    const y = pos.getY(i);
    const z = pos.getZ(i);

    // Taper width slightly toward the rear rump, flare across mid-ribcage & shoulders
    const rearTaper = z < 0 ? 1.0 + z * 0.24 : 1.0 - z * 0.06;
    let nx = x * 1.54 * rearTaper;
    let ny = y * 0.96;
    let nz = z * 1.68;

    // Rise steeply at the shoulders (z > 0), slope cleanly down toward the rump (z < 0)
    ny += z * 0.34;
    if (z < -0.2) {
      ny -= (-0.2 - z) * 0.38;
    }

    // Flatten the ventral underside slightly so the toad settles heavily onto the dais
    if (y < -0.25) {
      ny = ny * 0.72 - 0.16;
    }

    // Subtle dorsal spine furrow + muscular shoulder blades + organic wart bumps on the back
    if (y > 0.15) {
      const spineDip = Math.exp(-x * x * 14) * 0.07;
      const shoulderBulge = Math.exp(-Math.pow(Math.abs(x) - 0.58, 2) * 8 - Math.pow(z - 0.25, 2) * 5) * 0.12;
      const wart = (Math.sin(x * 11.5 + z * 7.3) * Math.cos(z * 10.2 - x * 6.4)) * 0.028 * y;
      ny = ny - spineDip + shoulderBulge + wart;
    }

    // Broad muscular haunch flare at rear flanks
    const flankFlare = Math.exp(-Math.pow(y + 0.1, 2) * 4) * 0.1;
    nx += Math.sign(x) * flankFlare * Math.abs(x);

    pos.setXYZ(i, nx, ny, nz);
  }
  geo.computeVertexNormals();
  return geo;
}

/**
 * Vertex-sculpted broad trapezoidal toad skull: wide angular jaw hinges,
 * tapered stout snout, flattened cranial bridge, and flared cheek jowls.
 */
function createSculptedToadHeadGeo(): THREE.BufferGeometry {
  const geo = new THREE.IcosahedronGeometry(1.0, 3);
  const pos = geo.attributes.position;
  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i);
    const y = pos.getY(i);
    const z = pos.getZ(i);

    // Wide at rear jaw hinges (z < 0), tapering gracefully into a blunt rounded snout (z > 0)
    const snoutTaper = z > 0 ? 1.0 - z * 0.34 : 1.0 - z * 0.14;
    let nx = x * 1.48 * snoutTaper;
    let ny = y * 0.68;
    let nz = z * 1.24;

    // Flatten skull crown and slope snout forward cleanly
    if (y > 0.18) {
      ny = ny * 0.84 + 0.08;
      if (z > 0) ny -= z * 0.16;
    }
    // Flatten underside of upper jaw cleanly along the mouth line
    if (y < -0.15) {
      ny = ny * 0.62 - 0.08;
    }
    // Flared cheek jowls below eye level
    if (y < 0.15 && z < 0.4) {
      nx *= 1.08;
    }

    pos.setXYZ(i, nx, ny, nz);
  }
  geo.computeVertexNormals();
  return geo;
}

/**
 * Vertex-sculpted vocal throat sac & ribbed pale-cream ventral chest shield.
 */
function createSculptedToadBellyGeo(): THREE.BufferGeometry {
  const geo = new THREE.IcosahedronGeometry(1.0, 3);
  const pos = geo.attributes.position;
  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i);
    const y = pos.getY(i);
    const z = pos.getZ(i);
    let nx = x * 1.16;
    let ny = y * 0.82;
    let nz = z * 1.04;
    // Subtle horizontal throat-sac breathing folds on the front chest
    if (z > 0.15) {
      const rib = Math.sin(y * 16.0) * 0.025 * z;
      nz += rib;
    }
    if (y < -0.35) {
      ny = ny * 0.7 - 0.12;
    }
    pos.setXYZ(i, nx, ny, nz);
  }
  geo.computeVertexNormals();
  return geo;
}

function addExplode(list: ExplodeLayerEntry[], obj: THREE.Object3D, lift: number): void {
  list.push({ obj, baseY: obj.position.y, lift });
}

/**
 * Shared helper: builds a traditional weathered Vermilion Shinto Torii Gate (grounded at y=0)
 * with stone column plinths, tapered posts,貫 (nuki) tie-beam, wedge strut, and curved 笠木 (kasagi) top lintel.
 */
function buildWildsToriiArch(
  palettes: NarutoStudioPalettes,
  span = 3.2,
  height = 4.6,
  name = 'Wilds_Torii_Arch',
): THREE.Group {
  const p = palettes.konoha;
  const g = new THREE.Group();
  g.name = name;

  const colR = Math.max(0.16, span * 0.068);
  const colH = height * 0.88;

  for (const sx of [-1, 1]) {
    const x = sx * span * 0.5;
    const plinth = createBeveledKonohaDrumMesh(
      colR * 1.48,
      colR * 1.68,
      0.42,
      p.stoneDark,
      p,
      { radialSegments: 14, subtleEdges: true, bevel: 0.03 },
    );
    plinth.position.set(x, 0.21, 0);
    g.add(plinth);

    const post = createBeveledKonohaDrumMesh(
      colR * 0.9,
      colR * 1.05,
      colH,
      p.vermilionRoof,
      p,
      { radialSegments: 16, subtleEdges: true, bevel: 0.025 },
    );
    post.position.set(x, 0.36 + colH * 0.5, 0);
    g.add(post);

    const collar = createBeveledKonohaDrumMesh(
      colR * 1.16,
      colR * 1.16,
      0.24,
      p.pipeIron,
      p,
      { radialSegments: 14, noEdges: true, bevel: 0.02 },
    );
    collar.position.set(x, colH * 0.94, 0);
    g.add(collar);
  }

  // Nuki lower tie-beam piercing both columns
  const nuki = createBeveledKonohaBlockMesh(
    span + colR * 5.2,
    colR * 1.15,
    colR * 1.1,
    p.vermilionRoof,
    p,
    { subtleEdges: true, cornerRadius: 0.04, bevel: 0.02 },
  );
  nuki.position.set(0, height * 0.72, 0);
  g.add(nuki);

  // Shimaki + Kasagi double top lintel with upturned end-caps
  const shimaki = createBeveledKonohaBlockMesh(
    span + colR * 5.8,
    colR * 1.1,
    colR * 1.35,
    p.vermilionRoof,
    p,
    { subtleEdges: true, cornerRadius: 0.04, bevel: 0.02 },
  );
  shimaki.position.set(0, height * 0.9, 0);
  g.add(shimaki);

  const kasagi = createBeveledKonohaBlockMesh(
    span + colR * 7.2,
    colR * 1.25,
    colR * 1.65,
    p.stoneDark,
    p,
    { subtleEdges: true, cornerRadius: 0.05, bevel: 0.025 },
  );
  kasagi.position.set(0, height * 0.97, 0);
  g.add(kasagi);

  for (const sx of [-1, 1]) {
    const horn = createBeveledKonohaBlockMesh(
      colR * 2.2,
      colR * 1.1,
      colR * 1.55,
      p.stoneDark,
      p,
      { noEdges: true, cornerRadius: 0.04, bevel: 0.02 },
    );
    horn.position.set(sx * (span * 0.5 + colR * 3.1), height * 1.0, 0);
    horn.rotation.z = sx * 0.22;
    g.add(horn);
  }

  // Central Gakuzuka tablet strut linking nuki to shimaki
  const tabletStrut = createBeveledKonohaBlockMesh(
    colR * 1.6,
    height * 0.2,
    colR * 1.25,
    p.woodTimber,
    p,
    { subtleEdges: true, cornerRadius: 0.03, bevel: 0.015 },
  );
  tabletStrut.position.set(0, height * 0.81, 0);
  g.add(tabletStrut);

  const tabletFace = createBeveledKonohaBlockMesh(
    colR * 1.9,
    height * 0.16,
    colR * 1.45,
    p.fireCrest,
    p,
    { noEdges: true, cornerRadius: 0.02, bevel: 0.01 },
  );
  tabletFace.position.set(0, height * 0.81, 0);
  g.add(tabletFace);

  // Braided Golden Shimenawa Sacred Rope & 3 White Shide Paper Zigzag Strips under the Nuki tie-beam
  const shimenawa = createBeveledKonohaDrumMesh(
    colR * 0.42,
    colR * 0.42,
    span * 0.92,
    palettes.kumo.raikageGold,
    p,
    { radialSegments: 12, noEdges: true, bevel: 0.02, entasis: 0.25 },
  );
  shimenawa.rotation.z = Math.PI * 0.5;
  shimenawa.position.set(0, height * 0.65, colR * 0.45);
  g.add(shimenawa);

  for (const sx of [-span * 0.26, 0, span * 0.26]) {
    const shide = createBeveledKonohaBlockMesh(
      colR * 0.48,
      height * 0.11,
      0.06,
      p.plasterWall,
      p,
      { noEdges: true, cornerRadius: 0.01, bevel: 0.008, skipArchTrim: true },
    );
    shide.position.set(sx, height * 0.58, colR * 0.48);
    g.add(shide);
  }

  return g;
}

/**
 * Shared helper: builds a glowing cyan-blue Chakra Teleport Waypoint Pedestal (Panel 4 "DISCOVER THE WORLD")
 * with stepped seal-engraved stone base, carved rune obelisk, glowing cyan chakra core, and floating-free top cap.
 */
function buildChakraTeleportPedestal(
  palettes: NarutoStudioPalettes,
  scale = 1.0,
  name = 'Chakra_Teleport_Pedestal',
): { group: THREE.Group; beaconMesh: THREE.Mesh } {
  const p = palettes.konoha;
  const g = new THREE.Group();
  g.name = name;

  const base1 = createBeveledKonohaDrumMesh(
    1.15 * scale,
    1.32 * scale,
    0.26 * scale,
    p.stoneDark,
    p,
    { radialSegments: 16, subtleEdges: true, bevel: 0.03 * scale },
  );
  base1.position.y = 0.13 * scale;
  g.add(base1);

  const sealRing = createBeveledKonohaDrumMesh(
    0.88 * scale,
    0.98 * scale,
    0.22 * scale,
    p.stoneLight,
    p,
    { radialSegments: 16, subtleEdges: true, bevel: 0.025 * scale },
  );
  sealRing.position.y = 0.34 * scale;
  g.add(sealRing);

  const lowerCollar = createBeveledKonohaBlockMesh(
    0.96 * scale,
    0.32 * scale,
    0.96 * scale,
    p.stoneDark,
    p,
    { subtleEdges: true, cornerRadius: 0.08 * scale, bevel: 0.03 * scale },
  );
  lowerCollar.position.y = 0.58 * scale;
  g.add(lowerCollar);

  // Glowing cyan chakra crystal core column (connected cleanly between lowerCollar and upperCap)
  const chakraMat = CHAKRA_CYAN_MAT;
  const crystalCore = createBeveledKonohaBlockMesh(
    0.66 * scale,
    1.28 * scale,
    0.66 * scale,
    chakraMat,
    p,
    { subtleEdges: true, cornerRadius: 0.06 * scale, bevel: 0.025 * scale },
  );
  crystalCore.position.y = 1.32 * scale;
  g.add(crystalCore);

  // 4 carved corner stone containment ribs flanking the glowing crystal core
  for (const sx of [-1, 1]) {
    for (const sz of [-1, 1]) {
      const rib = createBeveledKonohaBlockMesh(
        0.16 * scale,
        1.36 * scale,
        0.16 * scale,
        p.stoneDark,
        p,
        { noEdges: true, cornerRadius: 0.02 * scale, bevel: 0.01 * scale },
      );
      rib.position.set(sx * 0.32 * scale, 1.32 * scale, sz * 0.32 * scale);
      g.add(rib);
    }
  }

  // Engraved circular chakra seal emblem on front and back of the crystal
  for (const sz of [-1, 1]) {
    const seal = makeKonohaMesh(
      new THREE.TorusGeometry(0.22 * scale, 0.035 * scale, 8, 20),
      CHAKRA_CYAN_MAT,
      p,
      { noEdges: true },
    );
    seal.position.set(0, 1.35 * scale, sz * 0.34 * scale);
    g.add(seal);
  }

  const upperCap = createBeveledKonohaBlockMesh(
    0.92 * scale,
    0.26 * scale,
    0.92 * scale,
    p.stoneDark,
    p,
    { subtleEdges: true, cornerRadius: 0.08 * scale, bevel: 0.03 * scale },
  );
  upperCap.position.y = 2.04 * scale;
  g.add(upperCap);

  const finial = makeKonohaMesh(
    new THREE.OctahedronGeometry(0.24 * scale, 1),
    chakraMat,
    p,
    { subtleEdges: true },
  );
  finial.position.y = 2.32 * scale;
  g.add(finial);

  return { group: g, beaconMesh: finial };
}

/**
 * Shared helper: carved Japanese stone Tōrō lantern grounded at y=0.
 */
function buildWildsStoneToroLantern(
  palettes: NarutoStudioPalettes,
  scale = 1.0,
): THREE.Group {
  const p = palettes.konoha;
  const g = new THREE.Group();
  g.name = 'Wilds_Stone_Toro_Lantern';

  const foot = createBeveledKonohaDrumMesh(0.36 * scale, 0.44 * scale, 0.24 * scale, p.stoneDark, p, {
    radialSegments: 8,
    noEdges: true,
    bevel: 0.02 * scale,
  });
  foot.position.y = 0.12 * scale;
  g.add(foot);

  const shaft = createBeveledKonohaDrumMesh(0.16 * scale, 0.2 * scale, 0.92 * scale, p.stoneLight, p, {
    radialSegments: 8,
    noEdges: true,
    bevel: 0.015 * scale,
  });
  shaft.position.y = 0.66 * scale;
  g.add(shaft);

  const platform = createBeveledKonohaDrumMesh(0.34 * scale, 0.26 * scale, 0.16 * scale, p.stoneDark, p, {
    radialSegments: 8,
    noEdges: true,
    bevel: 0.02 * scale,
  });
  platform.position.y = 1.18 * scale;
  g.add(platform);

  const firebox = createBeveledKonohaBlockMesh(
    0.34 * scale,
    0.36 * scale,
    0.34 * scale,
    p.lanternGlow,
    p,
    { noEdges: true, cornerRadius: 0.03 * scale, bevel: 0.015 * scale },
  );
  firebox.position.y = 1.42 * scale;
  g.add(firebox);

  for (const sx of [-1, 1]) {
    for (const sz of [-1, 1]) {
      const post = createBeveledKonohaBlockMesh(
        0.07 * scale,
        0.4 * scale,
        0.07 * scale,
        p.stoneDark,
        p,
        { noEdges: true, cornerRadius: 0.01 * scale, bevel: 0.008 * scale },
      );
      post.position.set(sx * 0.15 * scale, 1.42 * scale, sz * 0.15 * scale);
      g.add(post);
    }
  }

  const roof = createKonohaConicalRoof(p, 0.52 * scale, 0.42 * scale, p.stoneDark, {
    withFinial: true,
    radialSegments: 18,
  });
  roof.position.y = 1.62 * scale;
  g.add(roof);

  return g;
}

/**
 * 1. Five-Nation Compass Crossroads (3x3 = 18m x 18m, H 17.5m)
 * Central 5-Village Crossroads Plaza with Octagonal Compass Obelisk, 5 Nation Directional Steles,
 * radiating stone highways, bronze braziers, and frontier pine trees.
 */
function buildFiveNationsCrossroads(palettes: NarutoStudioPalettes): BuiltNarutoPiece {
  const p = palettes.konoha;
  const root = new THREE.Group();
  root.name = 'Wilds_Five_Nations_Crossroads';
  const explodeLayers: ExplodeLayerEntry[] = [];

  // Two-tier circular flagstone crossroads plaza (16.8m diameter)
  const outerApron = createBeveledKonohaDrumMesh(8.2, 8.5, 0.36, p.cobbleStreet, p, {
    radialSegments: 32,
    subtleEdges: true,
    bevel: 0.05,
  });
  outerApron.position.y = 0.18;
  root.add(outerApron);

  const compassPlaza = createBeveledKonohaDrumMesh(6.2, 6.5, 0.44, p.stoneLight, p, {
    radialSegments: 24,
    subtleEdges: true,
    bevel: 0.05,
  });
  compassPlaza.position.y = 0.54;
  root.add(compassPlaza);

  // 5 Radiating Nation Highway Road Spokes + Nation Wayfinder Steles (Konoha N, Kumo NE, Iwa SE, Kiri SW, Suna NW)
  const nationMats = [
    p.vermilionRoof, // Konoha (North)
    palettes.kumo.raikageGold, // Kumo (East-Northeast)
    palettes.iwa.terracottaRoof, // Iwa (Southeast)
    CHAKRA_CYAN_MAT, // Kiri (Southwest)
    p.vermilionRoof, // Suna (West-Northwest)
  ];

  for (let i = 0; i < 5; i++) {
    const ang = (i / 5) * Math.PI * 2;
    const sinA = Math.sin(ang);
    const cosA = Math.cos(ang);

    // Radiating stone highway spoke apron
    const roadSpoke = createBeveledKonohaBlockMesh(2.4, 0.32, 3.6, p.stoneDark, p, {
      subtleEdges: true,
      cornerRadius: 0.08,
      bevel: 0.04,
    });
    roadSpoke.position.set(sinA * 6.8, 0.24, cosA * 6.8);
    roadSpoke.rotation.y = ang;
    root.add(roadSpoke);

    // Nation directional stele monument along each road spoke
    const steleGroup = new THREE.Group();
    steleGroup.position.set(sinA * 4.8, 0.72, cosA * 4.8);
    steleGroup.rotation.y = ang;

    const steleBase = createBeveledKonohaBlockMesh(1.35, 0.48, 0.95, p.stoneDark, p, {
      subtleEdges: true,
      cornerRadius: 0.06,
      bevel: 0.03,
    });
    steleBase.position.y = 0.24;
    steleGroup.add(steleBase);

    const stelePillar = createBeveledKonohaBlockMesh(0.95, 2.65, 0.58, p.stoneLight, p, {
      subtleEdges: true,
      cornerRadius: 0.06,
      bevel: 0.03,
    });
    stelePillar.position.y = 1.72;
    steleGroup.add(stelePillar);

    const crestPlaque = createBeveledKonohaBlockMesh(0.64, 0.95, 0.66, nationMats[i], p, {
      noEdges: true,
      cornerRadius: 0.04,
      bevel: 0.02,
    });
    crestPlaque.position.y = 1.95;
    steleGroup.add(crestPlaque);

    const steleRoof = createKonohaHippedRoof(p, 1.45, 0.65, 1.05, nationMats[i], {
      overhang: 0.14,
    });
    steleRoof.position.y = 2.98;
    steleGroup.add(steleRoof);

    // Flanking stone lantern beside each stele
    const lantern = buildWildsStoneToroLantern(palettes, 0.95);
    lantern.position.set(1.25, 0, 0.15);
    steleGroup.add(lantern);

    root.add(steleGroup);
  }

  // Central Soaring Five-Nation Compass Obelisk Spire (grounded on central podium)
  const spireGroup = new THREE.Group();
  spireGroup.name = 'Five_Nations_Compass_Spire';

  const bronzeTrimMat = new THREE.MeshStandardMaterial({
    color: 0xc59a45,
    roughness: 0.34,
    metalness: 0.56,
  });

  const podium1 = createBeveledKonohaDrumMesh(3.25, 3.68, 1.25, p.stoneDark, p, {
    radialSegments: 16,
    subtleEdges: true,
    bevel: 0.06,
  });
  podium1.position.y = 1.32;
  spireGroup.add(podium1);

  const podium2 = createBeveledKonohaDrumMesh(2.38, 2.72, 1.38, p.stoneLight, p, {
    radialSegments: 16,
    subtleEdges: true,
    bevel: 0.05,
  });
  podium2.position.y = 2.52;
  spireGroup.add(podium2);

  // Five-Nation elemental crest medallions inset around the central spire podium
  for (let i = 0; i < 5; i++) {
    const a = (i / 5) * Math.PI * 2;
    const medFrame = createBeveledKonohaBlockMesh(0.76, 0.88, 0.24, p.stoneDark, p, {
      subtleEdges: true,
      cornerRadius: 0.06,
      bevel: 0.02,
    });
    medFrame.position.set(Math.sin(a) * 2.48, 2.52, Math.cos(a) * 2.48);
    medFrame.rotation.y = a;
    spireGroup.add(medFrame);

    const medCrest = createBeveledKonohaDrumMesh(0.28, 0.28, 0.14, nationMats[i], p, {
      radialSegments: 10,
      noEdges: true,
    });
    medCrest.rotation.x = Math.PI * 0.5;
    medCrest.position.set(Math.sin(a) * 2.58, 2.52, Math.cos(a) * 2.58);
    medCrest.rotation.z = -a;
    spireGroup.add(medCrest);
  }

  // Octagonal stone obelisk shaft with vertical timber pilasters & molded crimson eaves collars
  const shaft = createBeveledKonohaDrumMesh(1.18, 1.72, 7.8, p.hokageRock, p, {
    radialSegments: 8,
    subtleEdges: true,
    bevel: 0.05,
  });
  shaft.position.y = 6.95;
  spireGroup.add(shaft);

  for (let pIdx = 0; pIdx < 8; pIdx++) {
    const pa = (pIdx / 8) * Math.PI * 2 + Math.PI / 8;
    const pilaster = createBeveledKonohaBlockMesh(0.22, 7.65, 0.26, p.woodTimber, p, {
      subtleEdges: true,
      bevel: 0.02,
    });
    pilaster.position.set(Math.sin(pa) * 1.44, 6.92, Math.cos(pa) * 1.44);
    pilaster.rotation.y = pa;
    pilaster.rotation.x = -0.062;
    spireGroup.add(pilaster);
  }

  for (const [by, rBot, rTop] of [
    [4.2, 1.76, 1.62],
    [6.4, 1.66, 1.54],
    [8.6, 1.56, 1.44],
    [10.25, 1.48, 1.38],
  ] as const) {
    const timberMolding = createBeveledKonohaDrumMesh(rTop, rBot, 0.2, p.woodTimber, p, {
      radialSegments: 8,
      subtleEdges: true,
    });
    timberMolding.position.y = by - 0.12;
    spireGroup.add(timberMolding);

    const ring = createBeveledKonohaDrumMesh(rTop - 0.06, rBot + 0.12, 0.24, p.vermilionRoof, p, {
      radialSegments: 8,
      subtleEdges: true,
      bevel: 0.025,
    });
    ring.position.y = by + 0.06;
    spireGroup.add(ring);
  }

  // Corbel-bracketed octagonal watch balcony with balustrade railings & 5 directional lantern arms
  for (let b = 0; b < 8; b++) {
    const ba = (b / 8) * Math.PI * 2;
    const bracket = createBeveledKonohaBlockMesh(0.2, 0.85, 0.78, p.woodTimber, p, {
      bevel: 0.02,
      subtleEdges: true,
    });
    bracket.position.set(Math.sin(ba) * 1.48, 10.62, Math.cos(ba) * 1.48);
    bracket.rotation.y = ba;
    bracket.rotation.x = 0.42;
    spireGroup.add(bracket);
  }

  const belfryBase = createBeveledKonohaDrumMesh(2.24, 1.98, 0.42, p.stoneDark, p, {
    radialSegments: 8,
    subtleEdges: true,
    bevel: 0.04,
  });
  belfryBase.position.y = 11.08;
  spireGroup.add(belfryBase);

  const balconyDeck = createBeveledKonohaDrumMesh(2.3, 2.24, 0.18, p.woodTimber, p, {
    radialSegments: 8,
    subtleEdges: true,
    bevel: 0.02,
  });
  balconyDeck.position.y = 11.34;
  spireGroup.add(balconyDeck);

  // Balustrade corner posts & upper wooden railing ring
  for (let r = 0; r < 8; r++) {
    const ra = (r / 8) * Math.PI * 2;
    const post = createBeveledKonohaDrumMesh(0.08, 0.09, 0.78, p.woodTimber, p, {
      radialSegments: 8,
      subtleEdges: true,
    });
    post.position.set(Math.sin(ra) * 2.08, 11.78, Math.cos(ra) * 2.08);
    spireGroup.add(post);
  }
  const balconyRail = makeKonohaMesh(
    new THREE.TorusGeometry(2.08, 0.075, 8, 8),
    p.vermilionRoof,
    p,
    { subtleEdges: true },
  );
  balconyRail.rotation.x = Math.PI * 0.5;
  balconyRail.rotation.z = Math.PI / 8;
  balconyRail.position.y = 12.12;
  spireGroup.add(balconyRail);

  // 5 Sculpted Bronze Compass Direction Arms with hanging warm beacon lanterns
  for (let i = 0; i < 5; i++) {
    const a = (i / 5) * Math.PI * 2;
    const sinA = Math.sin(a);
    const cosA = Math.cos(a);

    const arm = createBeveledKonohaBlockMesh(0.24, 0.22, 1.55, bronzeTrimMat, p, {
      subtleEdges: true,
      cornerRadius: 0.03,
      bevel: 0.02,
    });
    arm.position.set(sinA * 2.15, 11.22, cosA * 2.15);
    arm.rotation.y = a;
    spireGroup.add(arm);

    const tip = makeKonohaMesh(new THREE.ConeGeometry(0.18, 0.44, 6), palettes.kumo.raikageGold, p, {
      noEdges: true,
    });
    tip.rotation.x = Math.PI * 0.5;
    tip.rotation.z = -a;
    tip.position.set(sinA * 3.05, 11.22, cosA * 3.05);
    spireGroup.add(tip);

    const cord = createBeveledKonohaDrumMesh(0.028, 0.028, 0.26, p.pipeIron, p, {
      radialSegments: 6,
      noEdges: true,
    });
    cord.position.set(sinA * 2.75, 11.0, cosA * 2.75);
    spireGroup.add(cord);

    const armLantern = createBeveledKonohaDrumMesh(0.16, 0.14, 0.34, p.lanternGlow, p, {
      radialSegments: 8,
      noEdges: true,
    });
    armLantern.position.set(sinA * 2.75, 10.76, cosA * 2.75);
    spireGroup.add(armLantern);
  }

  // Belfry pavilion drum with 6 recessed arched lookout windows & timber frame columns
  const belfryCore = createBeveledKonohaDrumMesh(1.32, 1.42, 2.05, p.plasterWall, p, {
    radialSegments: 12,
    subtleEdges: true,
    bevel: 0.04,
  });
  belfryCore.position.y = 12.32;
  spireGroup.add(belfryCore);

  for (let w = 0; w < 6; w++) {
    const wa = (w / 6) * Math.PI * 2;
    const winVoid = createBeveledKonohaBlockMesh(0.56, 1.05, 0.24, p.portalVoid, p, {
      bevel: 0.02,
      noEdges: true,
    });
    winVoid.position.set(Math.sin(wa) * 1.32, 12.42, Math.cos(wa) * 1.32);
    winVoid.rotation.y = wa;
    spireGroup.add(winVoid);

    const winSill = createBeveledKonohaBlockMesh(0.74, 0.14, 0.34, p.woodTimber, p, {
      bevel: 0.02,
      subtleEdges: true,
    });
    winSill.position.set(Math.sin(wa) * 1.36, 11.88, Math.cos(wa) * 1.36);
    winSill.rotation.y = wa;
    spireGroup.add(winSill);

    const pillarAng = wa + Math.PI / 6;
    const belfryPost = createBeveledKonohaDrumMesh(0.1, 0.11, 2.02, p.woodTimber, p, {
      radialSegments: 8,
      subtleEdges: true,
    });
    belfryPost.position.set(Math.sin(pillarAng) * 1.38, 12.32, Math.cos(pillarAng) * 1.38);
    spireGroup.add(belfryPost);
  }

  const crownRoof = createKonohaConicalRoof(p, 2.48, 3.15, p.vermilionRoof, {
    withFinial: true,
  });
  crownRoof.position.y = 13.18;
  spireGroup.add(crownRoof);

  // Bronze Lotus-Halo Beacon Finial cradling the glowing Five-Nation Chakra Crystal
  const finialHalo = makeKonohaMesh(
    new THREE.TorusGeometry(0.62, 0.075, 10, 24),
    bronzeTrimMat,
    p,
    { noEdges: true, name: 'Crossroads_Beacon_Halo' },
  );
  finialHalo.position.y = 17.05;
  spireGroup.add(finialHalo);

  for (const side of [-1, 1]) {
    const prong = createBeveledKonohaBlockMesh(0.12, 0.55, 0.12, bronzeTrimMat, p, {
      bevel: 0.02,
      subtleEdges: true,
    });
    prong.position.set(side * 0.44, 16.65, 0);
    prong.rotation.z = side * -0.35;
    spireGroup.add(prong);
  }

  const compassOrb = makeKonohaMesh(
    new THREE.OctahedronGeometry(0.42, 1),
    CHAKRA_CYAN_MAT,
    p,
    { subtleEdges: true },
  );
  compassOrb.position.y = 17.05;
  spireGroup.add(compassOrb);

  root.add(spireGroup);
  addExplode(explodeLayers, spireGroup, 1.2);

  // Corner frontier pines, mossy boulders, flowering shrubs, river pebbles & wild grass tufts
  for (const [tx, tz, scale, seed] of [
    [-6.2, -5.8, 1.35, 11],
    [6.2, -5.8, 1.28, 23],
    [-6.4, 5.6, 1.22, 37],
    [6.4, 5.6, 1.32, 51],
  ] as const) {
    const pine = buildAAANiwakiPine({ species: 'kumoPine', scale, seed });
    pine.position.set(tx, 0.15, tz);
    root.add(pine);

    const rock = buildAAARock({
      rx: 0.88,
      ry: 0.64,
      rz: 0.76,
      style: 'granite',
      mat: p.hokageRock,
      inkLine: p.subtleInkLine,
      withMossCap: true,
      seed: seed + 5,
    });
    rock.position.set(tx * 0.84, 0.34, tz * 0.84);
    root.add(rock);

    const shrub = buildAAABush({
      species: 'konohaGreen',
      radius: 0.68,
      seed: seed + 13,
      blossoms: seed % 2 === 1 ? 'cream' : 'pink',
    });
    shrub.position.set(tx * 0.76, 0.34, tz * 0.94);
    root.add(shrub);

    const pebbles = buildAAAPebbleCluster({
      style: 'river',
      count: 6,
      spread: 0.78,
      scale: 0.96,
      seed: seed + 29,
      withGrassWisp: true,
    });
    pebbles.position.set(tx * 0.92, 0.34, tz * 0.72);
    root.add(pebbles);
  }

  return { root, explodeLayers, animatedGates: [], animatedBeacons: [compassOrb] };
}

/**
 * 2. Waterfall Gorge & Guardian Cliffs (3x2 = 18m x 12m, H 22.8m)
 * Iconic Valley of the End (Shūmatsu no Tani) landmark: twin towering stratified canyon cliffs
 * framing a wide foaming multi-ribbon turquoise waterfall plunging into a frothy river basin,
 * guarded by two monumental sculpted founder shinobi statues standing boldly on carved plinths.
 */
function buildValleyOfTheEndWaterfall(palettes: NarutoStudioPalettes): BuiltNarutoPiece {
  const p = palettes.konoha;
  const root = new THREE.Group();
  root.name = 'Wilds_Valley_Of_The_End_Gorge';
  const stage = new THREE.Group();
  stage.name = 'Valley_Of_The_End_Stage';
  root.add(stage);
  const explodeLayers: ExplodeLayerEntry[] = [];
  const animatedHooks: Array<(elapsedSec: number) => void> = [];

  // Anime-pastel calibrated stone, armor & crystal-turquoise water materials
  const statueGraniteMat = new THREE.MeshStandardMaterial({
    color: 0x9aa3ab,
    roughness: 0.82,
    metalness: 0.04,
  });
  const statueArmorMat = new THREE.MeshStandardMaterial({
    color: 0x7b8590,
    roughness: 0.78,
    metalness: 0.08,
  });
  const statueAccentMat = new THREE.MeshStandardMaterial({
    color: 0x626c78,
    roughness: 0.74,
    metalness: 0.1,
  });
  const statueHighlightMat = new THREE.MeshStandardMaterial({
    color: 0xb6bec6,
    roughness: 0.8,
    metalness: 0.04,
  });
  const deepBasinWaterMat = new THREE.MeshStandardMaterial({
    color: 0x1f6d8c,
    roughness: 0.24,
    metalness: 0.1,
  });
  const turquoiseSurfaceMat = new THREE.MeshStandardMaterial({
    color: 0x45bad6,
    emissive: 0x0e7490,
    emissiveIntensity: 0.14,
    roughness: 0.14,
    metalness: 0.08,
    transparent: true,
    opacity: 0.72,
  });
  const cascadeStreamMat = new THREE.MeshStandardMaterial({
    color: 0x68d4ea,
    emissive: 0x0ea5e9,
    emissiveIntensity: 0.22,
    roughness: 0.16,
    metalness: 0.06,
  });
  const mistPlumeMat = new THREE.MeshStandardMaterial({
    color: 0xf0fbff,
    emissive: 0x7dd3fc,
    emissiveIntensity: 0.18,
    roughness: 0.42,
    metalness: 0.02,
    transparent: true,
    opacity: 0.62,
    depthWrite: false,
  });
  const cliffMossMat = new THREE.MeshStandardMaterial({
    color: 0x67a85c,
    roughness: 0.86,
    metalness: 0.02,
  });

  // Gorge river basin foundation (17.2m x 11.2m)
  const basinFloor = createBeveledKonohaBlockMesh(17.2, 0.44, 11.2, p.stoneDark, p, {
    subtleEdges: true,
    cornerRadius: 0.48,
    bevel: 0.08,
  });
  basinFloor.position.y = 0.22;
  stage.add(basinFloor);

  // Deep teal plunge pool bed + glossy translucent turquoise water surface
  const deepPool = createBeveledKonohaBlockMesh(14.8, 0.2, 9.6, deepBasinWaterMat, p, {
    noEdges: true,
    cornerRadius: 0.42,
    bevel: 0.03,
  });
  deepPool.position.set(0, 0.46, 0.45);
  stage.add(deepPool);

  const surfaceWater = createBeveledKonohaBlockMesh(14.4, 0.12, 9.2, turquoiseSurfaceMat, p, {
    noEdges: true,
    cornerRadius: 0.4,
    bevel: 0.02,
  });
  surfaceWater.position.set(0, 0.56, 0.48);
  stage.add(surfaceWater);

  // Recessed central waterfall cliff headwall (front face stops cleanly at z ~ -2.35 so cascade is unobstructed)
  const headwall = createChiseledRockMesh(p, {
    rx: 3.4,
    ry: 15.8,
    rz: 1.75,
    mat: p.hokageRock,
    profile: 'crag',
    seed: 103,
    subtleEdges: true,
  });
  headwall.position.set(0, 0.36, -3.95);
  stage.add(headwall);

  // Upper cliff crest spillway shelf flanked by mossy gorge lip boulders & hanging cliff vines
  const spillwayLip = createBeveledKonohaBlockMesh(5.2, 0.56, 1.45, p.stoneDark, p, {
    subtleEdges: true,
    cornerRadius: 0.22,
    bevel: 0.06,
  });
  spillwayLip.position.set(0, 15.72, -2.95);
  stage.add(spillwayLip);

  for (const sx of [-1, 1]) {
    const lipRock = buildAAARock({
      rx: 1.05,
      ry: 0.72,
      rz: 0.92,
      style: 'granite',
      withMossCap: true,
      seed: sx < 0 ? 105 : 109,
    });
    lipRock.position.set(sx * 2.55, 15.55, -2.65);
    stage.add(lipRock);
  }

  const upperRiverSheet = createBeveledKonohaBlockMesh(4.2, 0.24, 1.95, cascadeStreamMat, p, {
    noEdges: true,
    cornerRadius: 0.12,
  });
  upperRiverSheet.position.set(0, 16.06, -2.68);
  stage.add(upperRiverSheet);

  // Twin Towering Stratified Canyon Cliffs with broad terraced rock mass, lush leafy moss crowns & hanging vines
  for (const sx of [-1, 1]) {
    const mainCliff = createChiseledRockMesh(p, {
      rx: 2.95,
      ry: 17.6,
      rz: 3.45,
      topRatio: 0.78,
      mat: p.hokageRock,
      profile: 'crag',
      seed: sx < 0 ? 41 : 73,
      subtleEdges: true,
    });
    mainCliff.position.set(sx * 5.95, 0.36, -2.15);
    stage.add(mainCliff);

    // Lower terraced foreground canyon shoulder framing the statues
    const outerButtress = createChiseledRockMesh(p, {
      rx: 2.35,
      ry: 7.8,
      rz: 2.75,
      topRatio: 0.74,
      mat: p.stoneDark,
      profile: 'buttress',
      seed: sx < 0 ? 59 : 89,
      subtleEdges: true,
    });
    outerButtress.position.set(sx * 6.45, 0.36, 0.95);
    stage.add(outerButtress);

    // Tightly recessed meadow turf beds crowned with lush leafy moss & grass tuft clusters (ZERO bare saucers!)
    const summitGrass = createFittedGrassCapMesh(
      1.95,
      0.58,
      2.22,
      sx < 0 ? 43 : 79,
      cliffMossMat,
      p,
      'Cliff_Summit_Moss',
    );
    summitGrass.position.set(sx * 5.95, 17.32, -2.15);
    stage.add(summitGrass);

    for (let t = 0; t < 3; t++) {
      const ang = (t / 3) * Math.PI * 2 + (sx < 0 ? 0.3 : 1.1);
      const summitTuft = buildAAAFoliageTuftCluster({
        species: 'kumoPine',
        rx: 0.88,
        ry: 0.28,
        rz: 0.82,
        seed: (sx < 0 ? 140 : 160) + t * 7,
        cardsPerPuff: 4,
        name: `Summit_Rim_Moss_${sx < 0 ? 'W' : 'E'}_${t}`,
      });
      summitTuft.position.set(
        sx * 5.95 + Math.cos(ang) * 1.15,
        17.78,
        -2.15 + Math.sin(ang) * 1.25,
      );
      stage.add(summitTuft);
    }

    const midLedgeGrass = createFittedGrassCapMesh(
      1.48,
      0.44,
      1.72,
      sx < 0 ? 61 : 93,
      cliffMossMat,
      p,
      'Shoulder_Ledge_Moss',
    );
    midLedgeGrass.position.set(sx * 6.42, 7.66, 0.95);
    stage.add(midLedgeGrass);

    for (let t = 0; t < 2; t++) {
      const ledgeTuft = buildAAAFoliageTuftCluster({
        species: 'konohaGreen',
        rx: 0.72,
        ry: 0.24,
        rz: 0.68,
        seed: (sx < 0 ? 180 : 195) + t * 9,
        cardsPerPuff: 4,
        name: `Shoulder_Rim_Moss_${sx < 0 ? 'W' : 'E'}_${t}`,
      });
      ledgeTuft.position.set(sx * (6.25 + t * 0.45), 8.02, 0.55 + t * 0.85);
      stage.add(ledgeTuft);
    }

    // Cascading cliffside hanging vines draping down the gorge rock face
    const cliffVine = buildAAAHangingVine({
      length: 3.4,
      species: 'konohaGreen',
      seed: sx < 0 ? 211 : 223,
      thickness: 0.036,
      withSideTendril: true,
      name: `Valley_Cliff_Vine_${sx < 0 ? 'W' : 'E'}`,
    });
    cliffVine.position.set(sx * 4.78, 17.45, -1.25);
    stage.add(cliffVine);

    // Cliff-top windswept pine tree crowning each escarpment (reaches H ~22.8m)
    const summitPine = buildAAANiwakiPine({
      species: 'kumoPine',
      scale: 1.52,
      windswept: true,
      seed: sx < 0 ? 15 : 29,
    });
    summitPine.position.set(sx * 5.85, 17.85, -2.05);
    stage.add(summitPine);

    // Secondary cliffside pine on the lower foreground rock shoulder
    const ledgePine = buildAAANiwakiPine({
      species: 'kumoPine',
      scale: 0.95,
      windswept: true,
      seed: sx < 0 ? 44 : 62,
    });
    ledgePine.position.set(sx * 6.38, 7.95, 0.95);
    stage.add(ledgePine);

    // =========================================================================
    // MONUMENTAL SCULPTED FOUNDER GUARDIAN STATUE (Standing proudly at x = ±3.72, z = 0.65)
    // West (-1): First Hokage (Hashirama) — long sculpted spline hair locks, scroll mantle, confrontation seal
    // East (+1): Uchiha Founder (Madara) — wild swept spline hair mane, carved gunbai war-fan, opposing seal
    // =========================================================================
    const isHashirama = sx < 0;
    const statue = new THREE.Group();
    statue.name = isHashirama ? 'Founder_Statue_West' : 'Founder_Statue_East';
    statue.position.set(sx * 3.72, 0.42, 0.65);
    // Subtle heroic 3/4 turn inward toward the opposing founder across the waterfall chasm
    statue.rotation.y = -sx * 0.26;

    // 1. Stepped carved granite monument plinth with recessed cornice molding & mossy base
    const plinthBase = createBeveledKonohaBlockMesh(3.05, 1.35, 2.95, statueAccentMat, p, {
      subtleEdges: true,
      cornerRadius: 0.16,
      bevel: 0.07,
    });
    plinthBase.position.y = 0.68;
    statue.add(plinthBase);

    const plinthMidCollar = createBeveledKonohaBlockMesh(2.74, 0.28, 2.64, statueHighlightMat, p, {
      subtleEdges: true,
      cornerRadius: 0.12,
      bevel: 0.04,
    });
    plinthMidCollar.position.y = 1.44;
    statue.add(plinthMidCollar);

    const plinthShaft = createBeveledKonohaBlockMesh(2.44, 1.88, 2.34, statueArmorMat, p, {
      subtleEdges: true,
      cornerRadius: 0.14,
      bevel: 0.06,
    });
    plinthShaft.position.y = 2.42;
    statue.add(plinthShaft);

    const plinthCap = createBeveledKonohaBlockMesh(2.92, 0.48, 2.82, statueHighlightMat, p, {
      subtleEdges: true,
      cornerRadius: 0.14,
      bevel: 0.06,
    });
    plinthCap.position.y = 3.52;
    statue.add(plinthCap);

    // Moss cushion clinging to weathered plinth corner
    const plinthMoss = buildAAAFoliageTuftCluster({
      species: 'konohaGreen',
      rx: 0.62,
      ry: 0.22,
      rz: 0.54,
      seed: isHashirama ? 241 : 253,
      cardsPerPuff: 3,
      name: `Statue_Plinth_Moss_${isHashirama ? 'W' : 'E'}`,
    });
    plinthMoss.position.set(sx * 0.92, 3.74, 0.88);
    statue.add(plinthMoss);

    // Connecting rock bridge tying the statue pedestal back into the side cliff
    const cliffButtressBridge = createChiseledRockMesh(p, {
      rx: 1.45,
      ry: 3.8,
      rz: 1.65,
      mat: p.stoneDark,
      profile: 'buttress',
      seed: isHashirama ? 112 : 127,
      subtleEdges: true,
    });
    cliffButtressBridge.position.set(sx * 1.45, 0, -1.1);
    statue.add(cliffButtressBridge);

    // 2. Armored Shinobi Greaves, Sandals & Draped Hakama Trousers (y = 3.72 .. 7.1)
    for (const legSide of [-0.52, 0.52]) {
      const sandal = createBeveledKonohaBlockMesh(0.76, 0.56, 1.24, statueAccentMat, p, {
        subtleEdges: true,
        cornerRadius: 0.14,
        bevel: 0.04,
      });
      sandal.position.set(legSide, 4.02, 0.18);
      statue.add(sandal);

      const shinGuard = createBeveledKonohaDrumMesh(0.42, 0.44, 2.55, statueGraniteMat, p, {
        radialSegments: 12,
        subtleEdges: true,
        bevel: 0.04,
      });
      shinGuard.position.set(legSide, 5.45, 0.02);
      statue.add(shinGuard);

      const kneePlate = createBeveledKonohaBlockMesh(0.54, 0.48, 0.32, statueHighlightMat, p, {
        subtleEdges: true,
        cornerRadius: 0.1,
        bevel: 0.03,
      });
      kneePlate.position.set(legSide, 5.82, 0.42);
      statue.add(kneePlate);
    }

    // Layered Sengoku samurai Kusazuri waist armor plates (4 split articulated panels: front, back, left, right)
    for (let t = 0; t < 3; t++) {
      const ty = 6.32 + t * 0.5;
      const wScale = 1 - t * 0.06;
      const skirtCore = createBeveledKonohaBlockMesh(
        2.06 * wScale,
        0.52,
        1.44 * wScale,
        t % 2 === 0 ? statueArmorMat : statueGraniteMat,
        p,
        {
          subtleEdges: true,
          cornerRadius: 0.14,
          bevel: 0.04,
        },
      );
      skirtCore.position.set(0, ty, 0);
      statue.add(skirtCore);

      // Front split lamellar tasset flaps with vertical center crease
      for (const fl of [-0.52, 0.52]) {
        const flap = createBeveledKonohaBlockMesh(0.76 * wScale, 0.46, 0.24, statueHighlightMat, p, {
          subtleEdges: true,
          cornerRadius: 0.06,
          bevel: 0.025,
        });
        flap.position.set(fl * wScale, ty, 0.72 * wScale);
        flap.rotation.x = -0.08;
        statue.add(flap);
      }
    }

    // 3. Athletic Tapered Sengoku Samurai Torso, Layered O-Yoroi Breastplate (Dō) & Obi Sash (y = 7.6 .. 11.0)
    const obiSash = createBeveledKonohaBlockMesh(1.98, 0.54, 1.42, statueAccentMat, p, {
      subtleEdges: true,
      cornerRadius: 0.12,
      bevel: 0.04,
    });
    obiSash.position.set(0, 7.8, 0);
    statue.add(obiSash);

    const obiKnot = createBeveledKonohaBlockMesh(0.54, 0.46, 0.34, statueHighlightMat, p, {
      subtleEdges: true,
      cornerRadius: 0.1,
      bevel: 0.03,
    });
    obiKnot.position.set(0, 7.82, 0.74);
    statue.add(obiKnot);

    // Tapered muscular/armored torso core (wider at shoulders, narrower at waist)
    const lowerTorso = createBeveledKonohaDrumMesh(1.16, 0.98, 1.38, statueGraniteMat, p, {
      radialSegments: 10,
      subtleEdges: true,
      bevel: 0.05,
    });
    lowerTorso.scale.set(1.02, 1, 0.72);
    lowerTorso.position.set(0, 8.65, 0);
    statue.add(lowerTorso);

    const upperChest = createBeveledKonohaDrumMesh(1.26, 1.14, 1.56, statueGraniteMat, p, {
      radialSegments: 10,
      subtleEdges: true,
      bevel: 0.06,
    });
    upperChest.scale.set(1.06, 1, 0.72);
    upperChest.position.set(0, 9.95, 0);
    statue.add(upperChest);

    // 4 overlapping beveled samurai chest lames (O-Yoroi Dō) + sculpted collar gorget
    for (let plate = 0; plate < 4; plate++) {
      const pw = 1.76 + plate * 0.12;
      const lame = createBeveledKonohaBlockMesh(pw, 0.38, 1.58, plate % 2 === 0 ? statueArmorMat : statueHighlightMat, p, {
        subtleEdges: true,
        cornerRadius: 0.1,
        bevel: 0.03,
      });
      lame.position.set(0, 8.48 + plate * 0.52, 0.04);
      statue.add(lame);
    }

    // Diagonal shoulder armor lacing straps
    for (const stSide of [-0.52, 0.52]) {
      const strap = createBeveledKonohaBlockMesh(0.24, 1.05, 1.66, statueAccentMat, p, {
        subtleEdges: true,
        cornerRadius: 0.04,
      });
      strap.position.set(stSide, 10.35, 0.04);
      statue.add(strap);
    }

    // High carved armored collar gorget (Nodowa)
    const collar = createBeveledKonohaDrumMesh(0.76, 1.04, 0.64, statueAccentMat, p, {
      radialSegments: 12,
      subtleEdges: true,
      bevel: 0.04,
    });
    collar.position.set(0, 10.82, -0.02);
    statue.add(collar);

    // 4. Sweeping 4-Tier Layered Shoulder Pauldrons (Sode) with weathered moss accent
    for (const side of [-1, 1]) {
      for (let pIdx = 0; pIdx < 4; pIdx++) {
        const sode = createBeveledKonohaBlockMesh(
          0.84 - pIdx * 0.04,
          0.38,
          1.42 - pIdx * 0.07,
          pIdx % 2 === 0 ? statueArmorMat : statueHighlightMat,
          p,
          {
            subtleEdges: true,
            cornerRadius: 0.09,
            bevel: 0.03,
          },
        );
        sode.position.set(side * (1.32 + pIdx * 0.09), 10.56 - pIdx * 0.38, 0.02);
        sode.rotation.z = -side * (0.24 + pIdx * 0.07);
        statue.add(sode);
      }
    }

    // Subtle ancient moss patch perched on the outer weathered shoulder pauldron
    const shoulderMoss = buildAAAFoliageTuftCluster({
      species: 'konohaGreen',
      rx: 0.44,
      ry: 0.16,
      rz: 0.42,
      seed: isHashirama ? 261 : 277,
      cardsPerPuff: 3,
      name: `Statue_Shoulder_Moss_${isHashirama ? 'W' : 'E'}`,
    });
    shoulderMoss.position.set(sx * 1.42, 10.76, 0.05);
    statue.add(shoulderMoss);

    // 5. Articulated Confrontation Hand-Seal Arm (inner arm extended forward forming Tairitsu no In!)
    const innerSide = -sx;
    const outerSide = sx;

    const upperInnerCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(innerSide * 1.32, 10.18, 0.08),
      new THREE.Vector3(innerSide * 1.18, 9.52, 0.62),
      new THREE.Vector3(innerSide * 0.92, 9.06, 1.04),
    ]);
    statue.add(
      makeKonohaMesh(
        createTaperedSplineGeo(upperInnerCurve, 0.42, 0.34, 8, 8),
        statueGraniteMat,
        p,
        { subtleEdges: true, name: 'Statue_Inner_UpperArm' },
      ),
    );

    const forearmInnerCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(innerSide * 0.92, 9.06, 1.04),
      new THREE.Vector3(innerSide * 0.46, 9.32, 1.48),
      new THREE.Vector3(innerSide * 0.08, 9.68, 1.62),
    ]);
    statue.add(
      makeKonohaMesh(
        createTaperedSplineGeo(forearmInnerCurve, 0.36, 0.28, 8, 8),
        statueHighlightMat,
        p,
        { subtleEdges: true, name: 'Statue_Inner_Forearm' },
      ),
    );

    // Sculpted elbow & wrist bracer cuffs (Kote)
    const wristCuff = createBeveledKonohaDrumMesh(0.32, 0.36, 0.46, statueArmorMat, p, {
      radialSegments: 10,
      subtleEdges: true,
    });
    wristCuff.position.set(innerSide * 0.32, 9.48, 1.54);
    wristCuff.rotation.z = -innerSide * 0.78;
    statue.add(wristCuff);

    // Raised two-finger Confrontation Seal hand with distinct index & middle fingers + curled thumb
    const sealPalm = createBeveledKonohaBlockMesh(0.52, 0.58, 0.48, statueHighlightMat, p, {
      subtleEdges: true,
      cornerRadius: 0.14,
      bevel: 0.03,
    });
    sealPalm.position.set(innerSide * 0.06, 9.74, 1.64);
    statue.add(sealPalm);

    for (const fOff of [-0.11, 0.11]) {
      const finger = createBeveledKonohaDrumMesh(0.085, 0.105, 0.96, statueHighlightMat, p, {
        radialSegments: 8,
        subtleEdges: true,
      });
      finger.position.set(innerSide * 0.06 + fOff, 10.42, 1.68);
      statue.add(finger);
    }

    // Outer heroic arm draped cleanly along flank
    const outerArmCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(outerSide * 1.32, 10.15, 0.04),
      new THREE.Vector3(outerSide * 1.4, 9.0, 0.08),
      new THREE.Vector3(outerSide * 1.34, 7.92, 0.18),
    ]);
    statue.add(
      makeKonohaMesh(
        createTaperedSplineGeo(outerArmCurve, 0.42, 0.3, 8, 8),
        statueGraniteMat,
        p,
        { subtleEdges: true, name: 'Statue_Outer_Arm' },
      ),
    );

    const outerHand = createBeveledKonohaBlockMesh(0.46, 0.54, 0.48, statueHighlightMat, p, {
      subtleEdges: true,
      cornerRadius: 0.12,
    });
    outerHand.position.set(outerSide * 1.32, 7.72, 0.2);
    statue.add(outerHand);

    // Signature rear attribute: Carved Giant Battle Scroll for Hashirama vs Carved Gunbai War-Fan for Madara
    if (isHashirama) {
      const backScroll = createBeveledKonohaDrumMesh(0.42, 0.42, 2.75, statueAccentMat, p, {
        radialSegments: 14,
        subtleEdges: true,
      });
      backScroll.position.set(0, 9.02, -1.04);
      backScroll.rotation.z = 0.52;
      statue.add(backScroll);

      for (const endS of [-1, 1]) {
        const cap = createBeveledKonohaDrumMesh(0.48, 0.48, 0.24, statueHighlightMat, p, {
          radialSegments: 14,
          subtleEdges: true,
        });
        cap.position.set(-Math.sin(0.52) * endS * 1.34, 9.02 + Math.cos(0.52) * endS * 1.34, -1.04);
        cap.rotation.z = 0.52;
        statue.add(cap);
      }
    } else {
      const gunbaiBlade = createBeveledKonohaDrumMesh(1.24, 1.28, 0.28, statueArmorMat, p, {
        radialSegments: 16,
        subtleEdges: true,
        bevel: 0.04,
      });
      gunbaiBlade.rotation.x = Math.PI * 0.5;
      gunbaiBlade.scale.set(0.96, 1, 1.32);
      gunbaiBlade.position.set(outerSide * 0.65, 8.95, -1.04);
      statue.add(gunbaiBlade);

      const gunbaiRim = makeKonohaMesh(
        new THREE.TorusGeometry(1.18, 0.09, 8, 20),
        statueHighlightMat,
        p,
        { noEdges: true },
      );
      gunbaiRim.scale.set(0.96, 1.32, 1);
      gunbaiRim.position.set(outerSide * 0.65, 8.95, -1.04);
      statue.add(gunbaiRim);

      const gunbaiHandle = createBeveledKonohaDrumMesh(0.15, 0.18, 2.3, statueAccentMat, p, {
        radialSegments: 8,
        noEdges: true,
      });
      gunbaiHandle.position.set(outerSide * 0.65, 7.25, -1.04);
      statue.add(gunbaiHandle);
    }

    // 6. Sculpted Stone Head, Defined Brow/Jaw/Cheeks, Hitai-ate & Curved Spline Hair Manes (ZERO raw cones!)
    const neck = createBeveledKonohaDrumMesh(0.44, 0.54, 0.62, statueGraniteMat, p, {
      radialSegments: 12,
      noEdges: true,
    });
    neck.position.set(0, 11.16, 0.02);
    statue.add(neck);

    // Chiseled anime-statue cranium + tapered jawline
    const cranium = createBeveledKonohaDrumMesh(0.62, 0.56, 1.08, statueHighlightMat, p, {
      radialSegments: 12,
      subtleEdges: true,
      bevel: 0.1,
    });
    cranium.scale.set(1.02, 1, 1.08);
    cranium.position.set(0, 12.14, 0.06);
    statue.add(cranium);

    const jaw = createBeveledKonohaDrumMesh(0.56, 0.34, 0.62, statueHighlightMat, p, {
      radialSegments: 10,
      subtleEdges: true,
      bevel: 0.06,
    });
    jaw.scale.set(0.96, 1, 1.04);
    jaw.position.set(0, 11.54, 0.1);
    statue.add(jaw);

    // Chiseled brow ridge, recessed shadow eye-band & sharp carved nose bridge
    const browRidge = createBeveledKonohaBlockMesh(1.06, 0.22, 0.34, statueGraniteMat, p, {
      noEdges: true,
      cornerRadius: 0.06,
    });
    browRidge.position.set(0, 12.18, 0.6);
    statue.add(browRidge);

    const eyeShadowBand = createBeveledKonohaBlockMesh(0.94, 0.16, 0.18, statueAccentMat, p, {
      noEdges: true,
    });
    eyeShadowBand.position.set(0, 12.04, 0.62);
    statue.add(eyeShadowBand);

    const noseBridge = createBeveledKonohaBlockMesh(0.2, 0.44, 0.28, statueHighlightMat, p, {
      noEdges: true,
      cornerRadius: 0.05,
    });
    noseBridge.position.set(0, 11.88, 0.7);
    statue.add(noseBridge);

    if (isHashirama) {
      // Forehead protector headband + carved steel Leaf crest plate
      const headband = createBeveledKonohaDrumMesh(0.7, 0.7, 0.34, statueAccentMat, p, {
        radialSegments: 14,
        subtleEdges: true,
      });
      headband.scale.set(1.02, 1, 1.08);
      headband.position.set(0, 12.44, 0.06);
      statue.add(headband);

      const metalPlate = createBeveledKonohaBlockMesh(0.76, 0.28, 0.16, statueHighlightMat, p, {
        subtleEdges: true,
        cornerRadius: 0.04,
      });
      metalPlate.position.set(0, 12.44, 0.74);
      statue.add(metalPlate);

      // Hashirama's sculpted crown & long cascading spline hair locks flowing past shoulders
      const hairCrown = createBeveledKonohaDrumMesh(0.68, 0.76, 0.56, statueAccentMat, p, {
        radialSegments: 12,
        subtleEdges: true,
        bevel: 0.12,
      });
      hairCrown.position.set(0, 12.82, -0.02);
      statue.add(hairCrown);

      // 7 sculpted flowing rear hair strands & 2 cheek-framing bangs
      for (let h = -3; h <= 3; h++) {
        const hx = h * 0.24;
        const flare = Math.abs(h) * 0.08;
        const hCurve = new THREE.CatmullRomCurve3([
          new THREE.Vector3(hx * 0.7, 12.85, -0.35),
          new THREE.Vector3(hx * 1.05, 11.82, -0.78 - flare),
          new THREE.Vector3(hx * 1.18, 10.55, -0.96 - flare),
          new THREE.Vector3(hx * 1.12, 9.65, -0.92 - flare),
        ]);
        statue.add(
          makeKonohaMesh(
            createTaperedSplineGeo(hCurve, 0.28, 0.11, 7, 6),
            statueAccentMat,
            p,
            { subtleEdges: true, name: `Hashirama_Hair_Lock_${h + 3}` },
          ),
        );
      }

      for (const cheekSide of [-1, 1]) {
        const bangCurve = new THREE.CatmullRomCurve3([
          new THREE.Vector3(cheekSide * 0.52, 12.74, 0.34),
          new THREE.Vector3(cheekSide * 0.72, 12.02, 0.44),
          new THREE.Vector3(cheekSide * 0.68, 11.08, 0.32),
        ]);
        statue.add(
          makeKonohaMesh(
            createTaperedSplineGeo(bangCurve, 0.2, 0.08, 6, 6),
            statueAccentMat,
            p,
            { subtleEdges: true, name: `Hashirama_Side_Bang_${cheekSide}` },
          ),
        );
      }
    } else {
      // Madara's iconic sweeping sculpted spline hair mane (11 curved dynamic locks — ZERO raw cones!)
      const hairCrown = createBeveledKonohaDrumMesh(0.72, 0.8, 0.64, statueAccentMat, p, {
        radialSegments: 12,
        subtleEdges: true,
        bevel: 0.12,
      });
      hairCrown.position.set(0, 12.78, -0.06);
      statue.add(hairCrown);

      // Flowing inner back hair cape beneath the outer wild spikes
      const backHairCape = createBeveledKonohaBlockMesh(1.92, 3.05, 0.76, statueAccentMat, p, {
        subtleEdges: true,
        cornerRadius: 0.22,
      });
      backHairCape.position.set(0, 11.32, -0.74);
      backHairCape.rotation.x = 0.16;
      statue.add(backHairCape);

      // 11 sweeping sculpted anime hair locks radiating back & outward from Madara's head
      const madaraLocks: Array<[number, number, number, number, number, number, number, number]> = [
        // [startX, startY, startZ, midX, midY, midZ, endX, endY, endZ] -> encoded compactly below
        [-0.45, 12.92, -0.1, -1.05, 13.48, -0.58, -1.52, 13.92, -1.08],
        [0.45, 12.92, -0.1, 1.05, 13.48, -0.58, 1.52, 13.92, -1.08],
        [-0.18, 13.02, -0.12, -0.48, 13.78, -0.52, -0.68, 14.32, -0.96],
        [0.18, 13.02, -0.12, 0.48, 13.78, -0.52, 0.68, 14.32, -0.96],
        [0, 13.05, -0.25, 0, 13.86, -0.78, 0, 14.42, -1.32],
        [-0.68, 12.42, -0.08, -1.32, 12.56, -0.45, -1.84, 12.42, -0.82],
        [0.68, 12.42, -0.08, 1.32, 12.56, -0.45, 1.84, 12.42, -0.82],
        [-0.72, 11.88, -0.18, -1.36, 11.58, -0.58, -1.78, 11.12, -0.94],
        [0.72, 11.88, -0.18, 1.36, 11.58, -0.58, 1.78, 11.12, -0.94],
        [-0.58, 12.64, 0.22, -0.82, 12.02, 0.42, -0.76, 11.24, 0.34],
        [0.58, 12.64, 0.22, 0.82, 12.02, 0.42, 0.76, 11.24, 0.34],
      ] as unknown as Array<[number, number, number, number, number, number, number, number]>;

      (madaraLocks as unknown as Array<[number, number, number, number, number, number, number, number, number]>).forEach(
        ([x0, y0, z0, x1, y1, z1, x2, y2, z2], idx) => {
          const lCurve = new THREE.CatmullRomCurve3([
            new THREE.Vector3(x0, y0, z0),
            new THREE.Vector3(x1, y1, z1),
            new THREE.Vector3(x2, y2, z2),
          ]);
          statue.add(
            makeKonohaMesh(
              createTaperedSplineGeo(lCurve, idx >= 9 ? 0.22 : 0.34, 0.06, 7, 6),
              statueAccentMat,
              p,
              { subtleEdges: true, name: `Madara_Hair_Lock_${idx}` },
            ),
          );
        },
      );
    }

    stage.add(statue);
    addExplode(explodeLayers, statue, 0.9);
  }

  // =========================================================================
  // WIDE UNOBSTRUCTED MULTI-RIBBON WATERFALL CASCADE + ANIMATED FOAM & RIPPLES
  // =========================================================================
  const waterfallGroup = new THREE.Group();
  waterfallGroup.name = 'Roaring_Gorge_Waterfall';

  const animatedRibbons: Array<{ mesh: THREE.Mesh; baseY: number; phase: number }> = [];
  for (let r = 0; r < 5; r++) {
    const rx = (r - 2) * 0.78;
    const rw = r === 2 ? 1.18 : 0.84;
    const isOuter = Math.abs(r - 2) === 2;
    const ribbonH = isOuter ? 15.2 : 15.65;
    const ribbon = createBeveledKonohaBlockMesh(
      rw,
      ribbonH,
      0.42,
      r % 2 === 0 ? cascadeStreamMat : WATERFALL_FOAM_MAT,
      p,
      {
        noEdges: true,
        cornerRadius: 0.14,
        bevel: 0.03,
      },
    );
    const baseY = 8.15;
    ribbon.position.set(rx, baseY, -1.78 + (r % 2) * 0.16);
    ribbon.rotation.x = 0.075;
    waterfallGroup.add(ribbon);
    animatedRibbons.push({ mesh: ribbon, baseY, phase: r * 1.15 });
  }

  // Organic foaming crest bubbles crowning the upper spillway plunge lip (ZERO stiff horizontal mid-air bar!)
  for (let c = 0; c < 6; c++) {
    const cx = (c - 2.5) * 0.72;
    const crestRad = 0.46 + (c % 2) * 0.12;
    const crestPuff = makeKonohaMesh(
      createFoliageCloudGeo(crestRad, crestRad * 0.85, crestRad, c * 17 + 11, 1, 0.45),
      WATERFALL_FOAM_MAT,
      p,
      { noEdges: true },
    );
    crestPuff.scale.set(1.22, 0.68, 0.94);
    crestPuff.position.set(cx, 15.86, -2.18 + (c % 2) * 0.12);
    waterfallGroup.add(crestPuff);
  }

  // Billowing plunge-pool spray & animated mist clouds anchored directly into the plunge water
  const mistPuffs: Array<{ mesh: THREE.Mesh; baseY: number; baseScaleY: number; phase: number }> = [];
  for (let m = 0; m < 7; m++) {
    const mx = (m - 3) * 0.78;
    const r = 0.82 + (m % 2) * 0.28;
    const puff = makeKonohaMesh(
      createFoliageCloudGeo(r, r * 0.85, r, m * 23 + 5, 1, 0.44),
      m % 2 === 0 ? WATERFALL_FOAM_MAT : mistPlumeMat,
      p,
      { noEdges: true },
    );
    const baseY = 0.78 + (m % 2) * 0.24;
    const baseScaleY = 0.68 + (m % 2) * 0.18;
    puff.scale.set(1.32, baseScaleY, 1.12);
    puff.position.set(mx, baseY, -0.78 + (m % 3) * 0.34);
    waterfallGroup.add(puff);
    mistPuffs.push({ mesh: puff, baseY, baseScaleY, phase: m * 0.9 });
  }

  // Expanding concentric turquoise-white ripple rings on the plunge pool surface
  const rippleRings: Array<{ mesh: THREE.Mesh; phase: number }> = [];
  for (let i = 0; i < 3; i++) {
    const ring = makeKonohaMesh(
      new THREE.TorusGeometry(1.55 + i * 0.85, 0.06, 8, 28),
      WATERFALL_FOAM_MAT,
      p,
      { noEdges: true },
    );
    ring.rotation.x = Math.PI * 0.5;
    ring.position.set(0, 0.61, 0.35);
    waterfallGroup.add(ring);
    rippleRings.push({ mesh: ring, phase: i * 2.1 });
  }

  stage.add(waterfallGroup);
  addExplode(explodeLayers, waterfallGroup, 1.2);

  // Foreground mossy stepping boulders, riverside crags & grounded river scree pebbles
  for (const [bx, bz, rx, ry, rz, seed] of [
    [-2.05, 3.65, 0.98, 0.62, 0.85, 11],
    [0.15, 3.35, 1.12, 0.54, 0.92, 23],
    [2.15, 3.72, 0.94, 0.64, 0.8, 37],
    [-6.35, 3.25, 1.35, 1.15, 1.15, 51],
    [6.35, 3.25, 1.32, 1.08, 1.18, 67],
  ] as const) {
    const boulder = buildAAARock({
      rx,
      ry,
      rz,
      style: 'granite',
      withMossCap: true,
      seed,
    });
    boulder.position.set(bx, 0.42, bz);
    stage.add(boulder);
  }

  for (const [px, pz, sd] of [
    [-4.35, 3.75, 291],
    [4.35, 3.75, 297],
  ] as const) {
    const riverPebbles = buildAAAPebbleCluster({
      style: 'river',
      count: 7,
      spread: 0.95,
      scale: 1.05,
      seed: sd,
      withGrassWisp: true,
      name: `Valley_River_Scree_${sd}`,
    });
    riverPebbles.position.set(px, 0.42, pz);
    stage.add(riverPebbles);
  }

  for (const [rx, rz, seed] of [
    [-6.65, 4.15, 14],
    [6.65, 4.15, 28],
    [-4.85, 4.25, 42],
    [4.85, 4.25, 56],
  ] as const) {
    const reeds = buildAAACanalReedTussock(1.15, seed);
    reeds.position.set(rx, 0.44, rz);
    stage.add(reeds);
  }

  // Live animation: waterfall surge shimmer, billowing plunge mist & expanding water ripples
  animatedHooks.push((elapsedSec) => {
    for (const item of animatedRibbons) {
      const surge = Math.sin(elapsedSec * 4.2 + item.phase);
      item.mesh.scale.set(1 + surge * 0.045, 1, 1 + surge * 0.14);
      item.mesh.position.y = item.baseY + Math.sin(elapsedSec * 3.1 + item.phase) * 0.08;
    }
    for (const puff of mistPuffs) {
      const wave = Math.sin(elapsedSec * 2.4 + puff.phase);
      puff.mesh.position.y = puff.baseY + wave * 0.16;
      puff.mesh.scale.set(1.32 + wave * 0.12, puff.baseScaleY + wave * 0.14, 1.12 - wave * 0.08);
    }
    for (const r of rippleRings) {
      const cycle = ((elapsedSec * 0.45 + r.phase / (Math.PI * 2)) % 1);
      const s = 0.72 + cycle * 0.58;
      r.mesh.scale.set(s, s, 1);
    }
  });

  return { root, explodeLayers, animatedGates: [], animatedBeacons: [], animatedHooks };
}

/**
 * 3. Waterfall Grotto & Torii Teleport Shrine (2x2 = 12m x 12m, H 11.4m)
 * Direct recreation of Panel 4 ("DISCOVER THE WORLD"):
 * Mossy cliff-and-waterfall grotto framing a Vermilion Torii Gate behind a glowing blue Chakra Teleport Waypoint Pedestal!
 */
function buildHiddenToriiTeleportShrine(palettes: NarutoStudioPalettes): BuiltNarutoPiece {
  const p = palettes.konoha;
  const root = new THREE.Group();
  root.name = 'Wilds_Torii_Teleport_Grotto';
  const explodeLayers: ExplodeLayerEntry[] = [];

  // Mossy grotto stone floor & pool basin (11.2m x 11.2m)
  const grottoBase = createBeveledKonohaDrumMesh(5.4, 5.65, 0.42, p.hokageRock, p, {
    radialSegments: 24,
    subtleEdges: true,
    bevel: 0.06,
  });
  grottoBase.position.y = 0.21;
  root.add(grottoBase);

  const grottoPool = createBeveledKonohaDrumMesh(4.1, 4.3, 0.22, p.riverWater, p, {
    radialSegments: 24,
    noEdges: true,
    bevel: 0.03,
  });
  grottoPool.position.set(0, 0.36, 0.35);
  root.add(grottoPool);

  // Stepped mossy sanctuary island platform in the center of the grotto
  const sanctuaryIsland = createBeveledKonohaDrumMesh(2.85, 3.2, 0.48, p.stoneDark, p, {
    radialSegments: 18,
    subtleEdges: true,
    bevel: 0.05,
  });
  sanctuaryIsland.position.set(0, 0.56, 0.25);
  root.add(sanctuaryIsland);

  // Crescent of mossy grotto cliffs & twin side waterfalls behind the shrine
  for (const [cx, cz, rBase, rTop, h, seed] of [
    [-3.15, -2.55, 2.35, 1.55, 8.8, 31],
    [0.0, -3.15, 2.55, 1.75, 9.6, 47],
    [3.15, -2.55, 2.35, 1.55, 8.8, 63],
  ] as const) {
    const cliff = createKonohaCliffCrag(p, {
      baseRadius: rBase,
      topRadius: rTop,
      height: h,
      radialSegs: 12,
      heightSegs: 7,
      seed,
      withGrassCap: true,
    });
    cliff.position.set(cx, 0.3, cz);
    root.add(cliff);
  }

  // Twin side waterfall streams pouring down the front face of the grotto cliffs into the emerald pool (Panel 4!)
  for (const sx of [-1, 1]) {
    const fallStream = createBeveledKonohaBlockMesh(1.18, 7.6, 0.45, WATERFALL_FOAM_MAT, p, {
      noEdges: true,
      cornerRadius: 0.08,
      bevel: 0.03,
    });
    fallStream.position.set(sx * 2.85, 4.15, -0.58);
    fallStream.rotation.x = -0.14;
    root.add(fallStream);

    const splashFoam = makeKonohaMesh(
      createFoliageCloudGeo(0.78, 0.68, 0.78, sx * 19 + 33, 1, 0.45),
      WATERFALL_FOAM_MAT,
      p,
      { noEdges: true },
    );
    splashFoam.scale.set(1.35, 0.65, 1.2);
    splashFoam.position.set(sx * 2.85, 0.65, -0.05);
    root.add(splashFoam);
  }

  // Sacred Vermilion Torii Gate standing on the sanctuary island
  const torii = buildWildsToriiArch(palettes, 3.4, 5.4, 'Grotto_Sacred_Torii');
  torii.position.set(0, 0.75, -0.35);
  root.add(torii);
  addExplode(explodeLayers, torii, 1.1);

  // Glowing Cyan Chakra Teleport Waypoint Pedestal positioned directly in front of the Torii (Panel 4!)
  const { group: pedestal, beaconMesh } = buildChakraTeleportPedestal(
    palettes,
    1.12,
    'Grotto_Teleport_Pedestal',
  );
  pedestal.position.set(0, 0.78, 0.95);
  root.add(pedestal);
  addExplode(explodeLayers, pedestal, 0.7);

  // Twin mossy stone Tōrō lanterns & stepping flagstones leading to the pedestal
  for (const sx of [-1, 1]) {
    const lantern = buildWildsStoneToroLantern(palettes, 1.05);
    lantern.position.set(sx * 2.15, 0.75, 1.35);
    root.add(lantern);
  }

  for (let s = 0; s < 3; s++) {
    const stepStone = createBeveledKonohaDrumMesh(0.68, 0.76, 0.24, p.stoneLight, p, {
      radialSegments: 10,
      subtleEdges: true,
      bevel: 0.03,
    });
    stepStone.position.set((s - 1) * 0.22, 0.44, 3.15 + s * 0.78);
    root.add(stepStone);
  }

  // Lush rainforest ferns, boulders, and cliff-crown pine tree
  for (const [fx, fz, scale, seed] of [
    [-3.6, 1.8, 1.15, 11],
    [3.6, 1.8, 1.15, 22],
    [-2.4, -0.8, 1.0, 33],
    [2.4, -0.8, 1.0, 44],
  ] as const) {
    const fern = buildAAARainforestFern(scale, seed);
    fern.position.set(fx, 0.42, fz);
    root.add(fern);
  }

  const grottoTree = buildAAABroadleafTree({
    species: 'konohaGreen',
    radius: 1.45,
    height: 3.6,
    seed: 71,
  });
  grottoTree.position.set(-2.9, 8.6, -2.55);
  root.add(grottoTree);

  return { root, explodeLayers, animatedGates: [], animatedBeacons: [beaconMesh] };
}

/**
 * 4. Toad Summon Overlook & Waystation (2x2 = 12m x 12m, H 12.6m)
 * Direct recreation of Panel 3 ("TRAVEL EFFICIENTLY — Ride summons to cross large distances"):
 * Highland cliff promontory with sculpted giant saddled Toad Summon guardian statue,
 * unfurled Summoning Contract Scroll monument, hitching posts, and meadow pines.
 */
function buildSummonMountWaystation(palettes: NarutoStudioPalettes): BuiltNarutoPiece {
  const p = palettes.konoha;
  const root = new THREE.Group();
  root.name = 'Wilds_Toad_Summon_Waystation';
  const explodeLayers: ExplodeLayerEntry[] = [];

  // Two-tier grassy highland promontory cliff pad (11.2m x 11.2m)
  const cliffBase = createBeveledKonohaDrumMesh(5.35, 5.65, 1.45, p.hokageRock, p, {
    radialSegments: 20,
    subtleEdges: true,
    bevel: 0.08,
  });
  cliffBase.position.y = 0.72;
  root.add(cliffBase);

  const grassPlateau = createBeveledKonohaDrumMesh(4.95, 5.2, 0.42, p.foliageDeep, p, {
    radialSegments: 20,
    subtleEdges: true,
    bevel: 0.05,
  });
  grassPlateau.position.y = 1.56;
  root.add(grassPlateau);

  // Stone summoning seal dais in center of promontory
  const sealDais = createBeveledKonohaDrumMesh(2.95, 3.25, 0.46, p.stoneLight, p, {
    radialSegments: 18,
    subtleEdges: true,
    bevel: 0.05,
  });
  sealDais.position.set(0, 1.92, 0.25);
  root.add(sealDais);

  const sealRing = makeKonohaMesh(
    new THREE.TorusGeometry(2.55, 0.08, 8, 28),
    p.stoneDark,
    p,
    { noEdges: true },
  );
  sealRing.rotation.x = Math.PI * 0.5;
  sealRing.position.set(0, 2.16, 0.25);
  root.add(sealRing);

  // Sculpted Giant Saddled Mount-Myōboku Boss Toad Summon (Gamabunta / Gamakichi Warrior Style!)
  const toadGroup = new THREE.Group();
  toadGroup.name = 'Mount_Myoboku_Toad_Guardian';
  toadGroup.position.set(0, 2.12, 0.35);

  const toadMat = TOAD_HIDE_MAT;
  const bellyMat = TOAD_BELLY_MAT;
  const markMat = TOAD_MARKING_MAT;
  const leatherMat = TOAD_SADDLE_LEATHER_MAT;
  const clothMat = TOAD_CLOTH_MAT;
  const bronzeMat = TOAD_BRONZE_MAT;

  // 1. Vertex-sculpted muscular amphibian torso (sloped frog back, wide shoulders, tapered rump)
  const torso = makeKonohaMesh(createSculptedToadBodyGeo(), toadMat, p, { noEdges: true });
  torso.position.set(0, 1.12, -0.26);
  toadGroup.add(torso);

  // Prominent pale-cream ventral chest & inflated vocal throat pouch clearly visible from front
  const chestBelly = makeKonohaMesh(createSculptedToadBellyGeo(), bellyMat, p, { noEdges: true });
  chestBelly.position.set(0, 0.88, 0.62);
  chestBelly.rotation.x = -0.28;
  toadGroup.add(chestBelly);

  const throatPouch = makeKonohaMesh(
    new THREE.SphereGeometry(0.92, 18, 14),
    bellyMat,
    p,
    { noEdges: true },
  );
  throatPouch.scale.set(1.16, 0.56, 0.88);
  throatPouch.position.set(0, 1.14, 1.18);
  toadGroup.add(throatPouch);

  // Subtle horizontal throat-fold rings across the cream throat pouch
  for (const [fy, fz, fr] of [
    [0.86, 1.48, 0.84],
    [1.06, 1.56, 0.94],
  ] as const) {
    const foldCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(-fr, fy + 0.08, fz - 0.42),
      new THREE.Vector3(-fr * 0.45, fy, fz - 0.06),
      new THREE.Vector3(0, fy - 0.03, fz + 0.08),
      new THREE.Vector3(fr * 0.45, fy, fz - 0.06),
      new THREE.Vector3(fr, fy + 0.08, fz - 0.42),
    ]);
    const foldMesh = makeKonohaMesh(
      new THREE.TubeGeometry(foldCurve, 16, 0.032, 6, false),
      bellyMat,
      p,
      { noEdges: true },
    );
    toadGroup.add(foldMesh);
  }

  // 2. Broad, fierce trapezoidal amphibian skull (narrowed stout snout, wide jaw hinges)
  const head = makeKonohaMesh(createSculptedToadHeadGeo(), toadMat, p, { noEdges: true });
  head.position.set(0, 1.72, 1.02);
  head.rotation.x = 0.06;
  toadGroup.add(head);

  // Sculpted pale-cream lower jaw lip hugging beneath the frowning mouth
  const lowerJaw = makeKonohaMesh(
    new THREE.SphereGeometry(0.96, 16, 12),
    bellyMat,
    p,
    { noEdges: true },
  );
  lowerJaw.scale.set(1.24, 0.32, 0.96);
  lowerJaw.position.set(0, 1.38, 1.24);
  toadGroup.add(lowerJaw);

  // Wide curved frowning Gamabunta mouth seam wrapping from snout around both cheek hinges
  const mouthCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(-1.32, 1.38, 0.96),
    new THREE.Vector3(-1.05, 1.44, 1.62),
    new THREE.Vector3(-0.48, 1.52, 2.08),
    new THREE.Vector3(0, 1.54, 2.18),
    new THREE.Vector3(0.48, 1.52, 2.08),
    new THREE.Vector3(1.05, 1.44, 1.62),
    new THREE.Vector3(1.32, 1.38, 0.96),
  ]);
  const mouthSeam = makeKonohaMesh(
    new THREE.TubeGeometry(mouthCurve, 24, 0.048, 8, false),
    markMat,
    p,
    { noEdges: true },
  );
  toadGroup.add(mouthSeam);

  // Subtle sculpted upper-lip ridge directly above the mouth seam
  const lipCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(-1.24, 1.47, 1.06),
    new THREE.Vector3(-0.88, 1.54, 1.74),
    new THREE.Vector3(0, 1.62, 2.2),
    new THREE.Vector3(0.88, 1.54, 1.74),
    new THREE.Vector3(1.24, 1.47, 1.06),
  ]);
  const upperLip = makeKonohaMesh(
    new THREE.TubeGeometry(lipCurve, 20, 0.068, 8, false),
    toadMat,
    p,
    { noEdges: true },
  );
  toadGroup.add(upperLip);

  // Dorsal organic wart bosses & parotoid poison-gland pads along the back
  for (const [wx, wy, wz, wr] of [
    [-0.78, 1.88, -0.82, 0.16],
    [0.78, 1.88, -0.82, 0.16],
    [-1.08, 1.68, -0.25, 0.14],
    [1.08, 1.68, -0.25, 0.14],
    [-0.58, 1.58, -1.42, 0.13],
    [0.58, 1.58, -1.42, 0.13],
    [0, 1.46, -1.62, 0.15],
  ] as const) {
    const wart = makeKonohaMesh(
      new THREE.SphereGeometry(wr, 10, 8),
      markMat,
      p,
      { noEdges: true },
    );
    wart.scale.set(1.15, 0.52, 1.25);
    wart.position.set(wx, wy, wz);
    toadGroup.add(wart);
  }

  // Bilateral anatomy: nostrils, fierce hooded Sage-Toad eyes, cheek war-paint,
  // muscular Z-folded hind legs, braced muscular front arms, splayed 4-toed webbed feet!
  for (const sx of [-1, 1]) {
    // Sculpted raised nostril mound + recessed dark nostril pit on upper snout
    const nostrilRidge = makeKonohaMesh(
      new THREE.SphereGeometry(0.11, 10, 8),
      toadMat,
      p,
      { noEdges: true },
    );
    nostrilRidge.scale.set(0.95, 0.65, 1.35);
    nostrilRidge.position.set(sx * 0.34, 1.82, 1.98);
    nostrilRidge.rotation.y = sx * 0.28;
    toadGroup.add(nostrilRidge);

    const nostrilPit = makeKonohaMesh(
      new THREE.SphereGeometry(0.055, 8, 6),
      markMat,
      p,
      { noEdges: true },
    );
    nostrilPit.scale.set(0.85, 0.55, 1.15);
    nostrilPit.position.set(sx * 0.36, 1.83, 2.07);
    toadGroup.add(nostrilPit);

    // Prominent parotoid gland ridge sweeping behind each eye toward the shoulder
    const parotoid = makeKonohaMesh(
      new THREE.SphereGeometry(0.32, 12, 10),
      markMat,
      p,
      { noEdges: true },
    );
    parotoid.scale.set(0.75, 0.58, 1.85);
    parotoid.position.set(sx * 1.14, 1.96, 0.52);
    parotoid.rotation.y = sx * 0.22;
    parotoid.rotation.x = 0.22;
    toadGroup.add(parotoid);

    // Iconic Mount-Myōboku eye socket, fierce furrowed brow hood, golden-amber iris & horizontal Sage slit pupil!
    const eyeSocket = makeKonohaMesh(
      new THREE.SphereGeometry(0.38, 14, 12),
      toadMat,
      p,
      { noEdges: true },
    );
    eyeSocket.scale.set(1.02, 0.92, 1.16);
    eyeSocket.position.set(sx * 0.78, 2.08, 1.32);
    toadGroup.add(eyeSocket);

    // Heavy angled frowning upper eyelid/brow ridge overhanging the eyeball (Gamabunta scowl!)
    const browHood = createBeveledKonohaBlockMesh(0.62, 0.16, 0.56, toadMat, p, {
      noEdges: true,
      cornerRadius: 0.06,
      bevel: 0.025,
    });
    browHood.position.set(sx * 0.76, 2.34, 1.44);
    browHood.rotation.z = sx * 0.28;
    browHood.rotation.y = -sx * 0.24;
    browHood.rotation.x = 0.14;
    toadGroup.add(browHood);

    // Dark war-paint liner framing the eye & sweeping down the cheek
    const eyeLiner = createBeveledKonohaBlockMesh(0.58, 0.07, 0.44, markMat, p, {
      noEdges: true,
      cornerRadius: 0.03,
      bevel: 0.01,
    });
    eyeLiner.position.set(sx * 0.77, 2.26, 1.48);
    eyeLiner.rotation.z = sx * 0.28;
    eyeLiner.rotation.y = -sx * 0.24;
    toadGroup.add(eyeLiner);

    const cheekMark = createBeveledKonohaBlockMesh(0.14, 0.24, 0.72, markMat, p, {
      noEdges: true,
      cornerRadius: 0.05,
      bevel: 0.02,
    });
    cheekMark.position.set(sx * 1.28, 1.72, 1.16);
    cheekMark.rotation.y = sx * 0.34;
    cheekMark.rotation.z = -sx * 0.28;
    toadGroup.add(cheekMark);

    // Glossy golden-amber eyeball tucked slightly under the fierce brow hood
    const eyeGold = makeKonohaMesh(
      new THREE.SphereGeometry(0.24, 14, 12),
      TOAD_EYE_AMBER_MAT,
      p,
      { noEdges: true },
    );
    eyeGold.position.set(sx * 0.82, 2.12, 1.54);
    toadGroup.add(eyeGold);

    // Crisp horizontal rectangular Sage-Mode slit pupil bar
    const pupilBar = createBeveledKonohaBlockMesh(0.26, 0.075, 0.08, TOAD_PUPIL_MAT, p, {
      noEdges: true,
      cornerRadius: 0.02,
      bevel: 0.01,
    });
    pupilBar.position.set(sx * 0.85, 2.12, 1.74);
    pupilBar.rotation.y = sx * 0.26;
    toadGroup.add(pupilBar);

    // Sculpted lower eyelid rim cupping the eyeball
    const lowerLid = makeKonohaMesh(
      new THREE.TorusGeometry(0.22, 0.055, 8, 14, Math.PI),
      toadMat,
      p,
      { noEdges: true },
    );
    lowerLid.rotation.z = Math.PI;
    lowerLid.rotation.y = sx * 0.26;
    lowerLid.position.set(sx * 0.83, 2.08, 1.62);
    toadGroup.add(lowerLid);

    // 3. Anatomical Z-Folded Crouched Hind Leg (muscular angled thigh -> knee -> folded shin -> ankle -> arched webbed foot)
    const hindThigh = makeKonohaMesh(
      new THREE.SphereGeometry(0.76, 16, 12),
      toadMat,
      p,
      { noEdges: true },
    );
    hindThigh.scale.set(0.72, 0.84, 1.48);
    hindThigh.position.set(sx * 1.58, 0.92, -0.78);
    hindThigh.rotation.set(0.32, sx * 0.32, -sx * 0.18);
    toadGroup.add(hindThigh);

    // Dark mahogany thigh stripe marking
    const thighStripe = makeKonohaMesh(
      new THREE.SphereGeometry(0.34, 10, 8),
      markMat,
      p,
      { noEdges: true },
    );
    thighStripe.scale.set(0.45, 0.35, 1.55);
    thighStripe.position.set(sx * 1.88, 1.12, -0.76);
    thighStripe.rotation.set(0.32, sx * 0.32, -sx * 0.22);
    toadGroup.add(thighStripe);

    // Folded muscular calf/shin tucking from forward knee back to the ankle
    const hindShin = makeKonohaMesh(
      new THREE.SphereGeometry(0.46, 14, 10),
      toadMat,
      p,
      { noEdges: true },
    );
    hindShin.scale.set(0.68, 0.62, 1.65);
    hindShin.position.set(sx * 1.76, 0.46, -0.68);
    hindShin.rotation.set(-0.24, sx * 0.18, -sx * 0.12);
    toadGroup.add(hindShin);

    // Grounded arched hind foot palm
    const hindPalm = makeKonohaMesh(
      new THREE.SphereGeometry(0.44, 12, 10),
      toadMat,
      p,
      { noEdges: true },
    );
    hindPalm.scale.set(0.95, 0.36, 1.38);
    hindPalm.position.set(sx * 1.78, 0.15, -0.18);
    hindPalm.rotation.y = sx * 0.16;
    toadGroup.add(hindPalm);

    // 4 splayed, tapered organic hind toes with rounded sticky toe pads + webbing!
    for (const [tIdx, angle, len] of [
      [-1.35, -0.44, 0.56],
      [-0.45, -0.14, 0.72],
      [0.45, 0.16, 0.68],
      [1.3, 0.45, 0.52],
    ] as const) {
      const toeDir = angle + sx * 0.14;
      const toeX = sx * 1.78 + Math.sin(toeDir) * (0.45 + len * 0.36);
      const toeZ = -0.1 + Math.cos(toeDir) * (0.45 + len * 0.36);
      const toeSeg = createBeveledKonohaDrumMesh(0.065, 0.105, len, toadMat, p, {
        radialSegments: 10,
        noEdges: true,
        bevel: 0.015,
      });
      toeSeg.rotation.x = Math.PI * 0.5;
      toeSeg.rotation.z = -toeDir;
      toeSeg.position.set(toeX, 0.11, toeZ);
      toadGroup.add(toeSeg);

      const toePad = makeKonohaMesh(
        new THREE.SphereGeometry(0.095, 10, 8),
        bellyMat,
        p,
        { noEdges: true },
      );
      toePad.scale.set(1.12, 0.68, 1.12);
      toePad.position.set(
        sx * 1.78 + Math.sin(toeDir) * (0.45 + len * 0.85),
        0.09,
        -0.1 + Math.cos(toeDir) * (0.45 + len * 0.85),
      );
      toadGroup.add(toePad);
      void tIdx;
    }

    // Subtle dark webbing fin spanning across the splayed hind toes
    const hindWeb = createBeveledKonohaDrumMesh(0.56, 0.62, 0.05, markMat, p, {
      radialSegments: 10,
      noEdges: true,
    });
    hindWeb.position.set(sx * 1.82, 0.07, 0.42);
    hindWeb.scale.set(1.05, 1, 0.75);
    toadGroup.add(hindWeb);

    // 4. Muscular Braced Front Forearm & Splayed 4-Fingered Front Hand
    const upperArm = makeKonohaMesh(
      new THREE.SphereGeometry(0.44, 12, 10),
      toadMat,
      p,
      { noEdges: true },
    );
    upperArm.scale.set(0.88, 1.25, 0.92);
    upperArm.position.set(sx * 1.32, 0.96, 0.96);
    upperArm.rotation.set(0.28, 0, sx * 0.34);
    toadGroup.add(upperArm);

    const forearm = createBeveledKonohaDrumMesh(0.25, 0.32, 0.98, toadMat, p, {
      radialSegments: 12,
      noEdges: true,
      bevel: 0.04,
    });
    forearm.position.set(sx * 1.24, 0.56, 1.22);
    forearm.rotation.set(0.22, 0, -sx * 0.14);
    toadGroup.add(forearm);

    const forePalm = makeKonohaMesh(
      new THREE.SphereGeometry(0.36, 12, 10),
      toadMat,
      p,
      { noEdges: true },
    );
    forePalm.scale.set(1.02, 0.38, 1.08);
    forePalm.position.set(sx * 1.18, 0.14, 1.48);
    toadGroup.add(forePalm);

    // 4 splayed front fingers with rounded sticky toe pads
    for (const [angle, len] of [
      [-0.58, 0.42],
      [-0.18, 0.52],
      [0.2, 0.5],
      [0.58, 0.38],
    ] as const) {
      const fDir = angle - sx * 0.12;
      const finger = createBeveledKonohaDrumMesh(0.055, 0.088, len, toadMat, p, {
        radialSegments: 10,
        noEdges: true,
        bevel: 0.012,
      });
      finger.rotation.x = Math.PI * 0.5;
      finger.rotation.z = -fDir;
      finger.position.set(
        sx * 1.18 + Math.sin(fDir) * (0.28 + len * 0.42),
        0.1,
        1.48 + Math.cos(fDir) * (0.28 + len * 0.42),
      );
      toadGroup.add(finger);

      const fPad = makeKonohaMesh(
        new THREE.SphereGeometry(0.08, 10, 8),
        bellyMat,
        p,
        { noEdges: true },
      );
      fPad.scale.set(1.08, 0.68, 1.08);
      fPad.position.set(
        sx * 1.18 + Math.sin(fDir) * (0.28 + len * 0.88),
        0.085,
        1.48 + Math.cos(fDir) * (0.28 + len * 0.88),
      );
      toadGroup.add(fPad);
    }

    // 5. Saddle Side Flaps, Leather Girth Straps, Stirrups & Rope Reins
    const sideFlap = createBeveledKonohaBlockMesh(0.14, 0.78, 1.24, clothMat, p, {
      noEdges: true,
      cornerRadius: 0.05,
      bevel: 0.02,
    });
    sideFlap.position.set(sx * 1.18, 1.82, -0.28);
    sideFlap.rotation.z = sx * 0.34;
    toadGroup.add(sideFlap);

    // Crimson border hem on the saddle cloth flap
    const flapTrim = createBeveledKonohaBlockMesh(0.16, 0.12, 1.26, p.vermilionRoof, p, {
      noEdges: true,
      cornerRadius: 0.02,
    });
    flapTrim.position.set(sx * 1.32, 1.48, -0.28);
    flapTrim.rotation.z = sx * 0.34;
    toadGroup.add(flapTrim);

    // Hanging leather stirrup strap + antique bronze buckle + iron stirrup loop
    const stirrupStrap = createBeveledKonohaBlockMesh(0.09, 0.72, 0.15, leatherMat, p, {
      noEdges: true,
      skipArchTrim: true,
    });
    stirrupStrap.position.set(sx * 1.32, 1.46, -0.22);
    stirrupStrap.rotation.z = sx * 0.18;
    toadGroup.add(stirrupStrap);

    const buckle = createBeveledKonohaBlockMesh(0.12, 0.14, 0.18, bronzeMat, p, {
      noEdges: true,
      cornerRadius: 0.02,
    });
    buckle.position.set(sx * 1.31, 1.62, -0.22);
    toadGroup.add(buckle);

    const stirrupRing = makeKonohaMesh(
      new THREE.TorusGeometry(0.13, 0.032, 8, 14),
      p.pipeIron,
      p,
      { noEdges: true },
    );
    stirrupRing.rotation.y = Math.PI * 0.5;
    stirrupRing.position.set(sx * 1.38, 1.06, -0.22);
    toadGroup.add(stirrupRing);

    // Draped hemp rope rein running from saddle pommel forward to the cheek bridle ring
    const reinCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(sx * 0.42, 2.52, 0.24),
      new THREE.Vector3(sx * 0.96, 2.22, 0.58),
      new THREE.Vector3(sx * 1.22, 1.84, 1.08),
    ]);
    const reinRope = makeKonohaMesh(
      new THREE.TubeGeometry(reinCurve, 14, 0.036, 6, false),
      bellyMat,
      p,
      { noEdges: true },
    );
    toadGroup.add(reinRope);
  }

  // 6. Master-Crafted Shinobi Kura (鞍) Riding Saddle (Indigo Blanket + Dark Leather + Antique Bronze Trim — NO Yellow Bricks!)
  const saddleBlanket = createBeveledKonohaBlockMesh(1.96, 0.26, 1.68, clothMat, p, {
    subtleEdges: true,
    cornerRadius: 0.12,
    bevel: 0.04,
  });
  saddleBlanket.position.set(0, 2.02, -0.32);
  saddleBlanket.rotation.x = -0.14;
  toadGroup.add(saddleBlanket);

  const saddleSeat = createBeveledKonohaBlockMesh(1.34, 0.34, 1.18, leatherMat, p, {
    subtleEdges: true,
    cornerRadius: 0.1,
    bevel: 0.04,
  });
  saddleSeat.position.set(0, 2.24, -0.34);
  saddleSeat.rotation.x = -0.12;
  toadGroup.add(saddleSeat);

  // Swept arched front saddle pommel (Maewa) in dark leather trimmed with antique bronze
  const pommelArch = makeKonohaMesh(
    new THREE.TorusGeometry(0.46, 0.11, 10, 18, Math.PI),
    leatherMat,
    p,
    { noEdges: true },
  );
  pommelArch.position.set(0, 2.28, 0.22);
  pommelArch.rotation.x = 0.22;
  toadGroup.add(pommelArch);

  const pommelBronze = makeKonohaMesh(
    new THREE.TorusGeometry(0.48, 0.055, 8, 18, Math.PI),
    bronzeMat,
    p,
    { noEdges: true },
  );
  pommelBronze.position.set(0, 2.34, 0.26);
  pommelBronze.rotation.x = 0.22;
  toadGroup.add(pommelBronze);

  // Swept arched rear cantle backrest (Shizuwa) in dark leather + antique bronze crest
  const cantleArch = makeKonohaMesh(
    new THREE.TorusGeometry(0.56, 0.12, 10, 18, Math.PI),
    leatherMat,
    p,
    { noEdges: true },
  );
  cantleArch.position.set(0, 2.16, -0.88);
  cantleArch.rotation.x = -0.32;
  toadGroup.add(cantleArch);

  const cantleBronze = makeKonohaMesh(
    new THREE.TorusGeometry(0.58, 0.055, 8, 18, Math.PI),
    bronzeMat,
    p,
    { noEdges: true },
  );
  cantleBronze.position.set(0, 2.22, -0.92);
  cantleBronze.rotation.x = -0.32;
  toadGroup.add(cantleBronze);

  // Giant decorative Mount-Myōboku Summoning Scroll lashed behind the cantle with leather straps & antique bronze rollers
  const backScroll = createBeveledKonohaDrumMesh(0.3, 0.3, 1.88, p.vermilionRoof, p, {
    radialSegments: 16,
    subtleEdges: true,
    bevel: 0.04,
  });
  backScroll.rotation.z = Math.PI * 0.5;
  backScroll.position.set(0, 2.32, -1.24);
  toadGroup.add(backScroll);

  for (const bandX of [-0.55, 0.55]) {
    const scrollStrap = createBeveledKonohaDrumMesh(0.33, 0.33, 0.12, leatherMat, p, {
      radialSegments: 14,
      noEdges: true,
    });
    scrollStrap.rotation.z = Math.PI * 0.5;
    scrollStrap.position.set(bandX, 2.32, -1.24);
    toadGroup.add(scrollStrap);
  }

  for (const sx of [-1.02, 1.02]) {
    const scrollCap = createBeveledKonohaDrumMesh(0.22, 0.22, 0.22, bronzeMat, p, {
      radialSegments: 14,
      noEdges: true,
    });
    scrollCap.rotation.z = Math.PI * 0.5;
    scrollCap.position.set(sx, 2.32, -1.24);
    toadGroup.add(scrollCap);

    const scrollKnob = createBeveledKonohaDrumMesh(0.11, 0.14, 0.16, p.woodTimber, p, {
      radialSegments: 10,
      noEdges: true,
    });
    scrollKnob.rotation.z = Math.PI * 0.5;
    scrollKnob.position.set(sx * 1.14, 2.32, -1.24);
    toadGroup.add(scrollKnob);
  }

  root.add(toadGroup);
  addExplode(explodeLayers, toadGroup, 1.1);

  // Unfurled Summoning Contract Scroll Stele & Timber Roof Canopy behind the dais
  const contractShrine = new THREE.Group();
  contractShrine.position.set(0, 1.68, -3.15);

  const stelePlinth = createBeveledKonohaBlockMesh(3.25, 0.44, 1.15, p.stoneDark, p, {
    subtleEdges: true,
    cornerRadius: 0.1,
    bevel: 0.04,
  });
  stelePlinth.position.y = 0.22;
  contractShrine.add(stelePlinth);

  const steleBody = createBeveledKonohaBlockMesh(2.85, 3.8, 0.72, p.stoneDark, p, {
    subtleEdges: true,
    cornerRadius: 0.1,
    bevel: 0.04,
  });
  steleBody.position.y = 1.9;
  contractShrine.add(steleBody);

  const scrollFace = createBeveledKonohaBlockMesh(2.25, 2.85, 0.8, p.plasterWall, p, {
    subtleEdges: true,
    cornerRadius: 0.06,
    bevel: 0.025,
  });
  scrollFace.position.y = 2.05;
  contractShrine.add(scrollFace);

  // Ink kanji calligraphy strokes & vermilion shinobi contract seal on the unfurled scroll
  for (const [kx, ky, kw, kh] of [
    [-0.65, 2.75, 0.18, 0.65],
    [-0.22, 2.55, 0.16, 0.95],
    [0.24, 2.65, 0.16, 0.82],
    [0.68, 2.52, 0.18, 0.92],
  ] as const) {
    const stroke = createBeveledKonohaBlockMesh(kw, kh, 0.04, p.stoneDark, p, {
      noEdges: true,
      skipArchTrim: true,
    });
    stroke.position.set(kx, ky, 0.41);
    contractShrine.add(stroke);
  }
  const sealStamp = createBeveledKonohaBlockMesh(0.46, 0.46, 0.05, p.vermilionRoof, p, {
    noEdges: true,
    cornerRadius: 0.04,
  });
  sealStamp.position.set(0, 1.38, 0.41);
  contractShrine.add(sealStamp);

  for (const sy of [0.68, 3.42]) {
    const roller = createBeveledKonohaDrumMesh(0.18, 0.18, 2.75, p.vermilionRoof, p, {
      radialSegments: 12,
      noEdges: true,
      bevel: 0.02,
    });
    roller.rotation.z = Math.PI * 0.5;
    roller.position.set(0, sy, 0.36);
    contractShrine.add(roller);
  }

  const steleRoof = createKonohaHippedRoof(p, 3.45, 1.15, 1.45, p.greenRoof, {
    overhang: 0.2,
  });
  steleRoof.position.y = 3.72;
  contractShrine.add(steleRoof);

  root.add(contractShrine);

  // Highland Pine Trees & Mount Hitching Rail
  for (const [tx, tz, scale, seed] of [
    [-3.45, -2.45, 1.38, 19],
    [3.45, -2.45, 1.32, 37],
  ] as const) {
    const pine = buildAAANiwakiPine({ species: 'kumoPine', scale, seed });
    pine.position.set(tx, 1.65, tz);
    root.add(pine);
  }

  for (const [gx, gz, seed] of [
    [-3.2, 2.4, 11],
    [3.2, 2.4, 23],
    [-2.2, 3.4, 35],
    [2.2, 3.4, 47],
  ] as const) {
    const grass = buildAAAGrassCluster(1.25, 'konohaGreen', seed);
    grass.position.set(gx, 1.72, gz);
    root.add(grass);
  }

  return { root, explodeLayers, animatedGates: [], animatedBeacons: [] };
}

/**
 * 5. Glider Launch Cliff & Wind Ledge (2x2 = 12m x 12m, H 14.8m)
 * Direct recreation of Panel 2 ("USE VERTICALITY — Glide across valleys, scale cliffs, and find new routes"):
 * Towering cliff escarpment with cantilevered timber glider launch deck, twin bamboo-wing shinobi gliders,
 * wind-sock banner masts, and stone climbing steps.
 */
function buildGlideLaunchCliff(palettes: NarutoStudioPalettes): BuiltNarutoPiece {
  const p = palettes.konoha;
  const root = new THREE.Group();
  root.name = 'Wilds_Glider_Launch_Escarpment';
  const explodeLayers: ExplodeLayerEntry[] = [];

  // Main high cliff escarpment + stepped climbing buttress
  const mainCrag = createKonohaCliffCrag(p, {
    baseRadius: 4.35,
    topRadius: 3.15,
    height: 10.6,
    radialSegs: 14,
    heightSegs: 8,
    seed: 83,
    withGrassCap: true,
  });
  mainCrag.position.set(0, 0, -0.65);
  root.add(mainCrag);

  // Grounded stone climbing staircase ascending the side cliff face with cobble treads & timber rope rail
  const stairHandrailPts: THREE.Vector3[] = [];
  for (let s = 0; s < 7; s++) {
    const stepH = 1.45 + s * 1.32;
    const sx = -2.95 + s * 0.24;
    const sz = 2.85 - s * 0.52;
    const step = createBeveledKonohaBlockMesh(1.82, stepH, 1.24, p.stoneDark, p, {
      subtleEdges: true,
      cornerRadius: 0.08,
      bevel: 0.04,
    });
    step.position.set(sx, stepH * 0.5, sz);
    root.add(step);

    // Lighter stone flagstone tread slab on top of each climbing step
    const tread = createBeveledKonohaBlockMesh(1.9, 0.18, 1.3, p.stoneLight, p, {
      subtleEdges: true,
      cornerRadius: 0.05,
      bevel: 0.02,
    });
    tread.position.set(sx, stepH + 0.04, sz);
    root.add(tread);

    // Timber handrail posts along the outer stair edge
    if (s % 2 === 0 || s === 6) {
      const railPost = createBeveledKonohaDrumMesh(0.08, 0.095, 1.12, p.woodTimber, p, {
        radialSegments: 8,
        noEdges: true,
      });
      railPost.position.set(sx - 0.84, stepH + 0.56, sz);
      root.add(railPost);
      stairHandrailPts.push(new THREE.Vector3(sx - 0.84, stepH + 1.02, sz));
    }
  }
  const stairRope = makeKonohaMesh(
    new THREE.TubeGeometry(new THREE.CatmullRomCurve3(stairHandrailPts), 18, 0.042, 6, false),
    TOAD_BELLY_MAT,
    p,
    { noEdges: true },
  );
  root.add(stairRope);

  // Cantilevered Timber-and-Iron Glider Launch Ramp Deck at top of cliff (y = 10.5m)
  const deckGroup = new THREE.Group();
  deckGroup.name = 'Glider_Launch_Platform';
  deckGroup.position.set(0, 10.5, 0.25);

  // Properly anchored diagonal support struts angled BACK into chiseled stone cliff corbels (ZERO floating ends!)
  for (const sx of [-1.55, 0, 1.55]) {
    // Stone anchor corbel embedded cleanly inside the upper cliff rock wall
    const corbel = createBeveledKonohaBlockMesh(0.68, 0.85, 1.1, p.stoneDark, p, {
      subtleEdges: true,
      cornerRadius: 0.06,
      bevel: 0.03,
    });
    corbel.position.set(sx, -2.05, 1.55);
    deckGroup.add(corbel);

    // Diagonal brace rising UP and FORWARD from the rock corbel to the cantilevered runway underside
    const strut = createBeveledKonohaBlockMesh(0.28, 3.05, 0.28, p.woodTimber, p, {
      subtleEdges: true,
      cornerRadius: 0.04,
      bevel: 0.02,
    });
    strut.position.set(sx, -1.08, 2.38);
    strut.rotation.x = 0.62;
    deckGroup.add(strut);

    // Longitudinal timber under-stringer beam supporting the planked launch deck
    const stringer = createBeveledKonohaBlockMesh(0.26, 0.3, 5.55, p.woodTimber, p, {
      subtleEdges: true,
      cornerRadius: 0.03,
    });
    stringer.position.set(sx, -0.08, 0.85);
    deckGroup.add(stringer);
  }

  // Horizontal cross-tie beam locking the 3 diagonal struts together
  const crossTie = createBeveledKonohaBlockMesh(3.55, 0.24, 0.24, p.woodTimber, p, {
    subtleEdges: true,
    cornerRadius: 0.03,
  });
  crossTie.position.set(0, -1.22, 2.28);
  deckGroup.add(crossTie);

  // Structural launch deck frame + individual transverse wooden planks + vermilion launch arrow
  const deckFrame = createBeveledKonohaBlockMesh(4.56, 0.26, 5.72, p.woodTimber, p, {
    subtleEdges: true,
    cornerRadius: 0.08,
    bevel: 0.03,
  });
  deckFrame.position.set(0, 0.14, 0.85);
  deckGroup.add(deckFrame);

  for (let pk = 0; pk < 10; pk++) {
    const plank = createBeveledKonohaBlockMesh(4.42, 0.1, 0.44, pk % 2 === 0 ? p.woodTimber : p.stoneLight, p, {
      noEdges: true,
      cornerRadius: 0.02,
    });
    plank.position.set(0, 0.28, -1.65 + pk * 0.55);
    deckGroup.add(plank);
  }

  // Painted vermilion runway launch chevron pointing off the cliff edge
  for (const sx of [-1, 1]) {
    const chev = createBeveledKonohaBlockMesh(0.18, 0.04, 1.05, p.vermilionRoof, p, {
      noEdges: true,
    });
    chev.position.set(sx * 0.34, 0.34, 2.95);
    chev.rotation.y = sx * 0.56;
    deckGroup.add(chev);
  }

  // Open timber post-and-rail safety balustrades & tapered iron masts with conical fluttering windsocks!
  for (const sx of [-1, 1]) {
    for (const pz of [-1.65, -0.55, 0.55, 1.65, 2.65]) {
      const post = createBeveledKonohaBlockMesh(0.16, 1.05, 0.16, p.woodTimber, p, {
        subtleEdges: true,
        cornerRadius: 0.025,
      });
      post.position.set(sx * 2.15, 0.68, pz);
      deckGroup.add(post);
    }
    for (const ry of [0.64, 1.12]) {
      const railBar = createBeveledKonohaBlockMesh(0.12, 0.11, 4.55, p.woodTimber, p, {
        subtleEdges: true,
        cornerRadius: 0.02,
      });
      railBar.position.set(sx * 2.15, ry, 0.5);
      deckGroup.add(railBar);
    }

    // Tapered wind-mast anchored firmly at the runway tip
    const windPole = createBeveledKonohaDrumMesh(0.065, 0.115, 3.85, p.pipeIron, p, {
      radialSegments: 10,
      noEdges: true,
      bevel: 0.015,
    });
    windPole.position.set(sx * 2.15, 2.08, 2.95);
    deckGroup.add(windPole);

    const poleBracket = createBeveledKonohaBlockMesh(0.24, 0.08, 0.42, p.pipeIron, p, {
      noEdges: true,
    });
    poleBracket.position.set(sx * 2.15, 3.72, 2.75);
    deckGroup.add(poleBracket);

    // 3-segment tapered conical cloth windsock streaming downwind (vermilion / cream stripes)
    for (const [segIdx, rTop, rBot, segZ, mat] of [
      [0, 0.24, 0.2, 2.48, p.vermilionRoof],
      [1, 0.19, 0.15, 2.02, p.plasterWall],
      [2, 0.14, 0.09, 1.58, p.vermilionRoof],
    ] as const) {
      const sock = createBeveledKonohaDrumMesh(rBot, rTop, 0.48, mat, p, {
        radialSegments: 12,
        noEdges: true,
      });
      sock.rotation.x = Math.PI * 0.5 + 0.06 * segIdx;
      sock.position.set(sx * 2.15, 3.66 - segIdx * 0.05, segZ);
      deckGroup.add(sock);
    }
  }

  // Swept V-Wing Bamboo-and-Parchment Shinobi Gliders on crossed timber launch cradles
  const wingShape = new THREE.Shape();
  wingShape.moveTo(0, 0.35);
  wingShape.lineTo(1.95, -0.35);
  wingShape.lineTo(1.75, -0.95);
  wingShape.lineTo(0.85, -0.68);
  wingShape.lineTo(0, -0.82);
  wingShape.closePath();
  const gliderWingGeo = new THREE.ExtrudeGeometry(wingShape, {
    depth: 0.05,
    bevelEnabled: true,
    bevelThickness: 0.015,
    bevelSize: 0.015,
    bevelSegments: 2,
  });
  gliderWingGeo.rotateX(-Math.PI * 0.5);

  for (const [gx, gz, yaw] of [
    [0.12, 1.55, 0],
    [-0.95, -0.78, 0.34],
  ] as const) {
    const glider = new THREE.Group();
    glider.position.set(gx, 0.34, gz);
    glider.rotation.y = yaw;

    // Crossed X-frame timber launch cradle holding the glider securely to the deck
    for (const cx of [-0.32, 0.32]) {
      const cradleLeg = createBeveledKonohaBlockMesh(0.11, 0.64, 0.12, p.woodTimber, p, {
        noEdges: true,
      });
      cradleLeg.position.set(cx, 0.28, -0.05);
      cradleLeg.rotation.z = cx > 0 ? 0.28 : -0.28;
      glider.add(cradleLeg);
    }
    const cradleBar = createBeveledKonohaBlockMesh(0.85, 0.1, 0.14, p.woodTimber, p, {
      noEdges: true,
    });
    cradleBar.position.set(0, 0.56, -0.05);
    glider.add(cradleBar);

    // Swept parchment airfoil wings + radial bamboo wing ribs + leading-edge bamboo spars
    for (const side of [-1, 1]) {
      const wing = makeKonohaMesh(gliderWingGeo, p.plasterWall, p, { subtleEdges: true });
      wing.scale.set(side, 1, 1);
      wing.position.set(0, 0.62, 0.15);
      wing.rotation.z = -side * 0.08;
      glider.add(wing);

      // Leading edge dark bamboo spar
      const leadSpar = createBeveledKonohaDrumMesh(0.04, 0.045, 2.08, p.woodTimber, p, {
        radialSegments: 8,
        noEdges: true,
      });
      leadSpar.rotation.z = Math.PI * 0.5 - side * 0.08;
      leadSpar.rotation.y = -side * 0.34;
      leadSpar.position.set(side * 0.96, 0.58, 0.18);
      glider.add(leadSpar);

      // 2 radial bamboo camber ribs across each wing
      for (const [rx, rz, rYaw] of [
        [0.52, -0.16, -0.25],
        [1.12, -0.34, -0.42],
      ] as const) {
        const rib = createBeveledKonohaDrumMesh(0.028, 0.032, 0.92, p.woodTimber, p, {
          radialSegments: 6,
          noEdges: true,
        });
        rib.rotation.x = Math.PI * 0.5;
        rib.rotation.z = side * rYaw;
        rib.position.set(side * rx, 0.63, rz);
        glider.add(rib);
      }

      // Triangular hanging pilot control trapeze A-frame under the keel
      const trapezeLeg = createBeveledKonohaDrumMesh(0.03, 0.03, 0.44, p.pipeIron, p, {
        radialSegments: 6,
        noEdges: true,
      });
      trapezeLeg.position.set(side * 0.24, 0.42, 0.12);
      trapezeLeg.rotation.z = side * 0.42;
      glider.add(trapezeLeg);
    }

    const controlBar = createBeveledKonohaDrumMesh(0.032, 0.032, 0.72, p.pipeIron, p, {
      radialSegments: 8,
      noEdges: true,
    });
    controlBar.rotation.z = Math.PI * 0.5;
    controlBar.position.set(0, 0.24, 0.12);
    glider.add(controlBar);

    // Central vermilion keel boom + swept tail stabilizer fin
    const keel = createBeveledKonohaDrumMesh(0.055, 0.065, 1.85, p.vermilionRoof, p, {
      radialSegments: 8,
      noEdges: true,
    });
    keel.rotation.x = Math.PI * 0.5;
    keel.position.set(0, 0.65, -0.22);
    glider.add(keel);

    const tailFin = createBeveledKonohaBlockMesh(0.06, 0.34, 0.44, p.vermilionRoof, p, {
      noEdges: true,
      cornerRadius: 0.02,
    });
    tailFin.position.set(0, 0.8, -0.96);
    glider.add(tailFin);

    deckGroup.add(glider);
  }

  root.add(deckGroup);
  addExplode(explodeLayers, deckGroup, 1.3);

  return { root, explodeLayers, animatedGates: [], animatedBeacons: [] };
}

/**
 * 6. Chakra-Dash Wall & Grapple Spire (2x1 = 12m x 6m, H 15.6m)
 * Sheer vertical cliff face with glowing cyan chakra-sprint footpath runes,
 * jutting rope-bound cedar grapple-hook beams with iron rings, and summit lookout platform.
 */
function buildChakraDashGrappleCrag(palettes: NarutoStudioPalettes): BuiltNarutoPiece {
  const p = palettes.konoha;
  const root = new THREE.Group();
  root.name = 'Wilds_Grapple_Chakra_Cliff';
  const explodeLayers: ExplodeLayerEntry[] = [];

  // Twin fused sheer cliff crags spanning 12m x 6m
  const mainSpire = createKonohaCliffCrag(p, {
    baseRadius: 2.75,
    topRadius: 1.85,
    height: 14.2,
    radialSegs: 14,
    heightSegs: 8,
    seed: 113,
    withGrassCap: true,
  });
  mainSpire.position.set(-1.65, 0, -0.15);
  root.add(mainSpire);

  const sideSpire = createKonohaCliffCrag(p, {
    baseRadius: 2.35,
    topRadius: 1.55,
    height: 11.4,
    radialSegs: 12,
    heightSegs: 7,
    seed: 137,
    withGrassCap: true,
  });
  sideSpire.position.set(2.35, 0, -0.15);
  root.add(sideSpire);

  // Vertical Chakra-Dash Rune Footpath embedded flush into the sheer front rock face
  const chakraPathGroup = new THREE.Group();
  chakraPathGroup.name = 'Chakra_Dash_Wall_Track';

  const wallSlab = createBeveledKonohaBlockMesh(1.85, 13.4, 0.95, p.stoneDark, p, {
    subtleEdges: true,
    cornerRadius: 0.1,
    bevel: 0.04,
  });
  wallSlab.position.set(-1.65, 6.7, 1.85);
  chakraPathGroup.add(wallSlab);

  for (let r = 0; r < 8; r++) {
    const ry = 1.4 + r * 1.55;
    const rune = createBeveledKonohaBlockMesh(
      0.85,
      0.24,
      0.16,
      CHAKRA_CYAN_MAT,
      p,
      { noEdges: true, cornerRadius: 0.03, bevel: 0.015 },
    );
    rune.position.set(-1.65 + (r % 2 === 0 ? -0.18 : 0.18), ry, 2.32);
    chakraPathGroup.add(rune);
  }
  root.add(chakraPathGroup);

  // 3 Jutting Rope-Bound Cedar Grapple-Hook Crossbeams with Iron Rings & Hanging Climb Ropes
  const grappleGroup = new THREE.Group();
  for (const [gx, gy, gz] of [
    [2.35, 5.2, 1.35],
    [0.45, 8.6, 1.45],
    [-1.65, 12.2, 1.55],
  ] as const) {
    const beam = createBeveledKonohaBlockMesh(0.36, 0.36, 2.45, p.woodTimber, p, {
      subtleEdges: true,
      cornerRadius: 0.04,
      bevel: 0.02,
    });
    beam.position.set(gx, gy, gz);
    grappleGroup.add(beam);

    const ropeCollar = createBeveledKonohaBlockMesh(0.46, 0.46, 0.38, palettes.kumo.raikageGold, p, {
      noEdges: true,
      cornerRadius: 0.04,
      bevel: 0.02,
    });
    ropeCollar.position.set(gx, gy, gz + 0.75);
    grappleGroup.add(ropeCollar);

    const ironRing = makeKonohaMesh(
      new THREE.TorusGeometry(0.28, 0.055, 8, 16),
      palettes.kumo.raikageGold,
      p,
      { noEdges: true },
    );
    ironRing.position.set(gx, gy - 0.32, gz + 0.95);
    grappleGroup.add(ironRing);
  }
  root.add(grappleGroup);
  addExplode(explodeLayers, grappleGroup, 1.0);

  // Summit timber lookout platform & wayfinder banner
  const summitDeck = createBeveledKonohaBlockMesh(2.85, 0.34, 2.65, p.woodTimber, p, {
    subtleEdges: true,
    cornerRadius: 0.08,
    bevel: 0.03,
  });
  summitDeck.position.set(-1.65, 14.25, -0.15);
  root.add(summitDeck);

  const bannerPole = createBeveledKonohaDrumMesh(0.08, 0.1, 1.45, p.pipeIron, p, {
    radialSegments: 10,
    noEdges: true,
  });
  bannerPole.position.set(-2.65, 14.9, 0.65);
  root.add(bannerPole);

  const flag = createBeveledKonohaBlockMesh(0.85, 0.55, 0.08, p.vermilionRoof, p, {
    noEdges: true,
  });
  flag.position.set(-2.22, 15.2, 0.65);
  root.add(flag);

  return { root, explodeLayers, animatedGates: [], animatedBeacons: [] };
}

/**
 * 7. Switchback Cliff Road & Biome Pass (2x2 = 12m x 12m, H 11.8m)
 * Two-tier switchback mountain road ramp with retaining masonry walls, timber guardrails,
 * stone mileposts, and frontier pines.
 */
function buildSwitchbackMountainPass(palettes: NarutoStudioPalettes): BuiltNarutoPiece {
  const p = palettes.konoha;
  const root = new THREE.Group();
  root.name = 'Wilds_Switchback_Cliff_Road';
  const explodeLayers: ExplodeLayerEntry[] = [];

  // Ground foundation & lower road entry apron
  const baseSlab = createBeveledKonohaBlockMesh(11.4, 0.45, 11.4, p.hokageRock, p, {
    subtleEdges: true,
    cornerRadius: 0.35,
    bevel: 0.06,
  });
  baseSlab.position.y = 0.225;
  root.add(baseSlab);

  // 6 Stepped masonry switchback road tiers curving from front-left up to rear-right plateau
  const roadTiers: Array<[number, number, number, number, number]> = [
    [-3.2, 3.2, 4.2, 1.25, 3.6],
    [-3.2, -0.4, 4.2, 2.35, 3.8],
    [-1.2, -3.2, 4.6, 3.45, 3.6],
    [2.4, -3.2, 4.2, 4.55, 3.6],
    [3.2, 0.2, 4.2, 5.65, 3.8],
    [3.2, 3.4, 4.2, 6.75, 3.6],
  ];

  for (const [rx, rz, rw, rh, rd] of roadTiers) {
    const retainingBlock = createBeveledKonohaBlockMesh(rw, rh, rd, p.stoneDark, p, {
      subtleEdges: true,
      cornerRadius: 0.14,
      bevel: 0.05,
    });
    retainingBlock.position.set(rx, rh * 0.5, rz);
    root.add(retainingBlock);

    const roadCap = createBeveledKonohaBlockMesh(
      rw - 0.18,
      0.24,
      rd - 0.18,
      palettes.suna.sandPlaza,
      p,
      { subtleEdges: true, cornerRadius: 0.1, bevel: 0.03 },
    );
    roadCap.position.set(rx, rh + 0.1, rz);
    root.add(roadCap);

    // Timber road guardrail post + beam along outer edge
    const post = createBeveledKonohaBlockMesh(0.22, 1.05, 0.22, p.woodTimber, p, {
      noEdges: true,
      cornerRadius: 0.03,
      bevel: 0.015,
    });
    post.position.set(rx + (rx < 0 ? -rw * 0.42 : rw * 0.42), rh + 0.58, rz);
    root.add(post);

    const railBeam = createBeveledKonohaBlockMesh(0.16, 0.16, rd * 0.88, p.woodTimber, p, {
      noEdges: true,
      cornerRadius: 0.02,
      bevel: 0.01,
    });
    railBeam.position.set(rx + (rx < 0 ? -rw * 0.42 : rw * 0.42), rh + 0.92, rz);
    root.add(railBeam);
  }

  // Central cliff crag spine & crowning pine tree (H ~11.8m)
  const centerCrag = createKonohaCliffCrag(p, {
    baseRadius: 2.35,
    topRadius: 1.45,
    height: 8.2,
    radialSegs: 12,
    heightSegs: 6,
    seed: 97,
    withGrassCap: true,
  });
  centerCrag.position.set(0, 0.35, 0.45);
  root.add(centerCrag);

  const summitPine = buildAAANiwakiPine({ species: 'kumoPine', scale: 1.25, seed: 41 });
  summitPine.position.set(0, 8.2, 0.45);
  root.add(summitPine);
  addExplode(explodeLayers, summitPine, 1.1);

  // Roadside stone lantern at switchback bend
  const lantern = buildWildsStoneToroLantern(palettes, 1.0);
  lantern.position.set(-4.2, 3.5, -3.2);
  root.add(lantern);

  return { root, explodeLayers, animatedGates: [], animatedBeacons: [] };
}

/**
 * 8. River Rapids & Chakra Stepping Ford (2x2 = 12m x 12m, H 4.8m)
 * Central valley river channel with rocky canyon banks, turquoise water, white-water foam,
 * mossy chakra-dash stepping boulders, reeds, and riverside pine.
 */
function buildRiverRapidsBasin(palettes: NarutoStudioPalettes): BuiltNarutoPiece {
  const p = palettes.konoha;
  const root = new THREE.Group();
  root.name = 'Wilds_River_Rapids_Basin';
  const explodeLayers: ExplodeLayerEntry[] = [];

  // Riverbed stone basin
  const bed = createBeveledKonohaBlockMesh(11.6, 0.36, 11.6, p.stoneDark, p, {
    subtleEdges: true,
    cornerRadius: 0.35,
    bevel: 0.05,
  });
  bed.position.y = 0.18;
  root.add(bed);

  // Turquoise river water channel flowing North-to-South
  const water = createBeveledKonohaBlockMesh(7.6, 0.28, 11.4, p.riverWater, p, {
    noEdges: true,
    cornerRadius: 0.2,
    bevel: 0.03,
  });
  water.position.y = 0.32;
  root.add(water);

  // Raised grassy & rocky riverbanks along left (-X) and right (+X)
  for (const sx of [-1, 1]) {
    const bankRock = createBeveledKonohaBlockMesh(2.45, 1.15, 11.4, p.hokageRock, p, {
      subtleEdges: true,
      cornerRadius: 0.22,
      bevel: 0.06,
    });
    bankRock.position.set(sx * 4.55, 0.58, 0);
    root.add(bankRock);

    const bankGrass = createBeveledKonohaBlockMesh(2.25, 0.28, 11.2, p.foliageDeep, p, {
      subtleEdges: true,
      cornerRadius: 0.18,
      bevel: 0.04,
    });
    bankGrass.position.set(sx * 4.55, 1.22, 0);
    root.add(bankGrass);
  }

  // 5 Mossy Chakra-Sprint Stepping-Stone Boulders & White-Water Rapids Foam across the river ford
  const fordGroup = new THREE.Group();
  for (let i = 0; i < 5; i++) {
    const bx = (i - 2) * 1.45;
    const bz = Math.sin(i * 1.4) * 1.15;
    const boulder = buildAAARock({
      rx: 0.82,
      ry: 0.64,
      rz: 0.76,
      style: 'river',
      mat: p.stoneDark,
      inkLine: p.subtleInkLine,
      seed: 10 + i * 13,
    });
    boulder.position.set(bx, 0.48, bz);
    fordGroup.add(boulder);

    const foamRing = createBeveledKonohaDrumMesh(0.95, 1.05, 0.14, palettes.kumo.cloudWhite, p, {
      radialSegments: 12,
      noEdges: true,
      bevel: 0.02,
    });
    foamRing.position.set(bx, 0.44, bz + 0.22);
    fordGroup.add(foamRing);
  }
  root.add(fordGroup);
  addExplode(explodeLayers, fordGroup, 0.7);

  // Riverside pine, reeds, and grass tufts on the banks
  const bankPine = buildAAANiwakiPine({ species: 'kiriPine', scale: 1.25, seed: 31, windswept: true });
  bankPine.position.set(-4.55, 1.32, -2.6);
  root.add(bankPine);

  for (const [rx, rz, seed] of [
    [-3.2, -3.5, 11],
    [-3.2, 2.8, 23],
    [3.2, -2.8, 37],
    [3.2, 3.4, 49],
  ] as const) {
    const reed = buildAAACanalReedTussock(1.15, seed);
    reed.position.set(rx, 0.42, rz);
    root.add(reed);
  }

  for (const [gx, gz, seed] of [
    [4.55, -2.4, 17],
    [4.55, 2.4, 29],
    [-4.55, 2.6, 43],
  ] as const) {
    const grass = buildAAAGrassCluster(1.2, 'konohaGreen', seed);
    grass.position.set(gx, 1.34, gz);
    root.add(grass);
  }

  return { root, explodeLayers, animatedGates: [], animatedBeacons: [] };
}

/**
 * 9. Wayfarer Lodge & Campfire Shelter (1x1 = 6m x 6m, H 7.4m)
 */
function buildWayfarerCampRest(palettes: NarutoStudioPalettes): BuiltNarutoPiece {
  const p = palettes.konoha;
  const root = new THREE.Group();
  root.name = 'Wilds_Shinobi_Wayfarer_Lodge';
  const explodeLayers: ExplodeLayerEntry[] = [];

  const plinth = createBeveledKonohaBlockMesh(5.5, 0.42, 5.5, p.stoneDark, p, {
    subtleEdges: true,
    cornerRadius: 0.18,
    bevel: 0.05,
  });
  plinth.position.y = 0.21;
  root.add(plinth);

  // Timber-and-stone traveler's lodge cabin
  const cabinBody = createBeveledKonohaBlockMesh(3.8, 3.6, 3.2, p.plasterWall, p, {
    subtleEdges: true,
    cornerRadius: 0.14,
    bevel: 0.05,
  });
  cabinBody.position.set(-0.45, 2.15, -0.65);
  root.add(cabinBody);

  // Raised wooden veranda deck (engawa) + entry steps connecting the porch posts solidly to the cabin
  const verandaDeck = createBeveledKonohaBlockMesh(3.85, 0.24, 1.12, p.woodTimber, p, {
    subtleEdges: true,
    cornerRadius: 0.04,
    bevel: 0.02,
  });
  verandaDeck.position.set(-0.45, 0.52, 1.44);
  root.add(verandaDeck);

  const porchStep = createBeveledKonohaBlockMesh(1.45, 0.16, 0.42, p.stoneLight, p, {
    subtleEdges: true,
    cornerRadius: 0.04,
  });
  porchStep.position.set(-0.45, 0.46, 2.12);
  root.add(porchStep);

  // Corner timber posts, connected veranda porch posts, header beam, tie-beams & knee braces!
  for (const sx of [-1, 1]) {
    for (const sz of [-1, 1]) {
      const post = createBeveledKonohaBlockMesh(0.24, 3.7, 0.24, p.woodTimber, p, {
        noEdges: true,
      });
      post.position.set(-0.45 + sx * 1.85, 2.15, -0.65 + sz * 1.55);
      root.add(post);
    }

    const porchPost = createBeveledKonohaBlockMesh(0.22, 2.58, 0.22, p.woodTimber, p, {
      subtleEdges: true,
      cornerRadius: 0.03,
    });
    porchPost.position.set(-0.45 + sx * 1.75, 1.84, 1.82);
    root.add(porchPost);

    // Side tie-beam connecting each porch post back into the cabin front corner post
    const sideTie = createBeveledKonohaBlockMesh(0.18, 0.22, 1.08, p.woodTimber, p, {
      subtleEdges: true,
      cornerRadius: 0.02,
    });
    sideTie.position.set(-0.45 + sx * 1.75, 3.04, 1.38);
    root.add(sideTie);

    // Diagonal knee brace bracing the porch header
    const brace = createBeveledKonohaBlockMesh(0.14, 0.56, 0.14, p.woodTimber, p, {
      noEdges: true,
    });
    brace.position.set(-0.45 + sx * 1.52, 2.86, 1.82);
    brace.rotation.z = sx * 0.72;
    root.add(brace);
  }

  // Horizontal veranda header beam spanning cleanly across both front porch posts
  const porchHeader = createBeveledKonohaBlockMesh(3.88, 0.24, 0.24, p.woodTimber, p, {
    subtleEdges: true,
    cornerRadius: 0.03,
  });
  porchHeader.position.set(-0.45, 3.06, 1.82);
  root.add(porchHeader);

  // Sloped green-tiled veranda porch awning roof bridging seamlessly from cabin wall over the porch posts
  const porchAwning = createBeveledKonohaBlockMesh(4.24, 0.2, 1.48, p.greenRoof, p, {
    subtleEdges: true,
    cornerRadius: 0.04,
    bevel: 0.02,
  });
  porchAwning.position.set(-0.45, 3.28, 1.48);
  porchAwning.rotation.x = 0.26;
  root.add(porchAwning);

  // Warm hanging paper lantern suspended beneath the veranda eave
  const porchLantern = createKonohaLantern(p, 0.68);
  porchLantern.position.set(0.95, 2.74, 1.82);
  root.add(porchLantern);

  const portal = createKonohaPortal(p, 1.15, 2.25, 0.32, 'Lodge_Door', {
    withTiledHood: true,
    norenMat: p.greenRoof,
  });
  portal.position.set(-0.45, 0.54, 0.96);
  root.add(portal);

  // Framed front-left shoji window + side window bay with timber mullions
  for (const [wx, wy, wz, rotY] of [
    [-1.48, 2.05, 0.98, 0],
    [1.46, 2.25, -0.65, Math.PI * 0.5],
  ] as const) {
    const winGroup = new THREE.Group();
    winGroup.position.set(wx, wy, wz);
    winGroup.rotation.y = rotY;
    const winFrame = createBeveledKonohaBlockMesh(1.02, 0.96, 0.16, p.woodTimber, p, {
      subtleEdges: true,
      cornerRadius: 0.03,
    });
    winGroup.add(winFrame);
    const winPane = createBeveledKonohaBlockMesh(0.84, 0.78, 0.2, p.shojiWindow, p, {
      noEdges: true,
    });
    winGroup.add(winPane);
    root.add(winGroup);
  }

  const roof = createKonohaHippedRoof(p, 4.45, 2.15, 4.45, p.greenRoof, {
    overhang: 0.28,
  });
  roof.position.set(-0.45, 3.85, -0.15);
  root.add(roof);
  addExplode(explodeLayers, roof, 1.1);

  // Stone chimney flue with stepped cap & chimney hood
  const chimney = createBeveledKonohaBlockMesh(0.68, 5.4, 0.68, p.stoneDark, p, {
    subtleEdges: true,
    cornerRadius: 0.06,
    bevel: 0.03,
  });
  chimney.position.set(-2.15, 3.05, -1.45);
  root.add(chimney);

  const chimneyCap = createBeveledKonohaBlockMesh(0.92, 0.22, 0.92, p.stoneLight, p, {
    subtleEdges: true,
    cornerRadius: 0.04,
  });
  chimneyCap.position.set(-2.15, 5.78, -1.45);
  root.add(chimneyCap);

  // Split firewood log pile neatly stacked beside the cabin wall
  for (let row = 0; row < 2; row++) {
    for (let col = 0; col < 4 - row; col++) {
      const log = createBeveledKonohaDrumMesh(0.11, 0.11, 0.72, p.woodTimber, p, {
        radialSegments: 8,
        noEdges: true,
      });
      log.rotation.x = Math.PI * 0.5;
      log.position.set(1.72 + (col + row * 0.5) * 0.22 - 0.15, 0.52 + row * 0.18, -1.55);
      root.add(log);
    }
  }

  // Outdoor chiseled stone-ring campfire, criss-crossed firewood logs, iron cooking tripod & glowing embers
  for (let st = 0; st < 8; st++) {
    const a = (st / 8) * Math.PI * 2;
    const stone = createChiseledRockMesh(p, {
      rx: 0.2,
      ry: 0.22,
      rz: 0.18,
      seed: 311 + st * 7,
      profile: 'boulder',
      mat: st % 2 === 0 ? p.stoneDark : p.stoneLight,
      noEdges: true,
      detail: 1,
      name: `Campfire_Ring_Stone_${st}`,
    });
    stone.position.set(1.62 + Math.cos(a) * 0.62, 0.4, 1.38 + Math.sin(a) * 0.62);
    stone.rotation.y = a;
    root.add(stone);
  }

  const cabinPebbles = buildAAAPebbleCluster({
    style: 'river',
    count: 6,
    spread: 0.68,
    scale: 0.88,
    seed: 341,
    name: 'Cabin_Trail_Pebbles',
  });
  cabinPebbles.position.set(2.35, 0.41, 0.25);
  root.add(cabinPebbles);

  for (let l = 0; l < 3; l++) {
    const fireLog = createBeveledKonohaDrumMesh(0.08, 0.09, 0.92, p.woodTimber, p, {
      radialSegments: 10,
      noEdges: true,
    });
    fireLog.rotation.z = Math.PI * 0.5;
    fireLog.rotation.y = (l / 3) * Math.PI;
    fireLog.position.set(1.62, 0.56, 1.38);
    root.add(fireLog);
  }

  const emberFlame = createBeveledKonohaDrumMesh(0.06, 0.3, 0.58, p.lanternGlow, p, {
    radialSegments: 10,
    noEdges: true,
    bevel: 0.03,
  });
  emberFlame.position.set(1.62, 0.78, 1.38);
  root.add(emberFlame);

  // Iron campfire cooking tripod + suspended iron stew pot
  for (let leg = 0; leg < 3; leg++) {
    const a = (leg / 3) * Math.PI * 2 + 0.35;
    const pole = createBeveledKonohaDrumMesh(0.035, 0.045, 1.35, p.pipeIron, p, {
      radialSegments: 6,
      noEdges: true,
    });
    pole.position.set(1.62 + Math.cos(a) * 0.34, 0.98, 1.38 + Math.sin(a) * 0.34);
    pole.rotation.z = Math.cos(a) * 0.42;
    pole.rotation.x = -Math.sin(a) * 0.42;
    root.add(pole);
  }
  const stewPot = makeKonohaMesh(
    new THREE.SphereGeometry(0.24, 12, 10),
    p.pipeIron,
    p,
    { noEdges: true },
  );
  stewPot.scale.set(1.0, 0.78, 1.0);
  stewPot.position.set(1.62, 1.06, 1.38);
  root.add(stewPot);

  const logBench = createBeveledKonohaDrumMesh(0.22, 0.22, 1.45, p.woodTimber, p, {
    radialSegments: 14,
    subtleEdges: true,
    bevel: 0.03,
  });
  logBench.rotation.z = Math.PI * 0.5;
  logBench.position.set(1.62, 0.58, 2.28);
  root.add(logBench);

  return { root, explodeLayers, animatedGates: [], animatedBeacons: [] };
}

/**
 * 10. Highland Ranger House & Overlook (1x1 = 6m x 6m, H 8.8m)
 */
function buildForestLookoutHermitage(palettes: NarutoStudioPalettes): BuiltNarutoPiece {
  const p = palettes.konoha;
  const root = new THREE.Group();
  root.name = 'Wilds_Cliffside_Ranger_House';
  const explodeLayers: ExplodeLayerEntry[] = [];

  const rockBase = createBeveledKonohaBlockMesh(5.4, 1.15, 5.4, p.hokageRock, p, {
    subtleEdges: true,
    cornerRadius: 0.25,
    bevel: 0.06,
  });
  rockBase.position.y = 0.58;
  root.add(rockBase);

  const firstFloor = createBeveledKonohaBlockMesh(3.8, 3.1, 3.8, p.stoneDark, p, {
    subtleEdges: true,
    cornerRadius: 0.14,
    bevel: 0.05,
  });
  firstFloor.position.y = 2.6;
  root.add(firstFloor);

  const door = createKonohaPortal(p, 1.1, 2.15, 0.32, 'Ranger_Portal', {
    withSteps: true,
  });
  door.position.set(0, 1.15, 1.92);
  root.add(door);

  // Cantilevered second-floor timber observation gallery & loft
  const upperGroup = new THREE.Group();
  upperGroup.position.y = 4.05;

  const balconyDeck = createBeveledKonohaBlockMesh(4.65, 0.28, 4.65, p.woodTimber, p, {
    subtleEdges: true,
    cornerRadius: 0.12,
    bevel: 0.04,
  });
  upperGroup.add(balconyDeck);

  for (const sx of [-1, 1]) {
    const railX = createBeveledKonohaBlockMesh(0.16, 0.82, 4.5, p.woodTimber, p, {
      noEdges: true,
    });
    railX.position.set(sx * 2.2, 0.52, 0);
    upperGroup.add(railX);

    const railZ = createBeveledKonohaBlockMesh(4.5, 0.82, 0.16, p.woodTimber, p, {
      noEdges: true,
    });
    railZ.position.set(0, 0.52, sx * 2.2);
    upperGroup.add(railZ);
  }

  const upperLoft = createBeveledKonohaBlockMesh(3.35, 2.75, 3.35, p.plasterWall, p, {
    subtleEdges: true,
    cornerRadius: 0.12,
    bevel: 0.04,
  });
  upperLoft.position.y = 1.48;
  upperGroup.add(upperLoft);

  for (const side of [-1, 1]) {
    const win = createBeveledKonohaBlockMesh(1.35, 0.92, 0.22, p.shojiWindow, p, {
      subtleEdges: true,
    });
    win.position.set(0, 1.55, side * 1.68);
    upperGroup.add(win);
  }

  const roof = createKonohaHippedRoof(p, 4.45, 2.1, 4.45, p.greenRoof, {
    overhang: 0.26,
  });
  roof.position.y = 2.78;
  upperGroup.add(roof);

  root.add(upperGroup);
  addExplode(explodeLayers, upperGroup, 1.2);

  return { root, explodeLayers, animatedGates: [], animatedBeacons: [] };
}

/**
 * 11. Crossroads Courtyard Rest Inn (2x1 = 12m x 6m, H 8.2m)
 */
function buildBorderNomadHomestead(palettes: NarutoStudioPalettes): BuiltNarutoPiece {
  const p = palettes.konoha;
  const root = new THREE.Group();
  root.name = 'Wilds_Frontier_Courtyard_Inn';
  const explodeLayers: ExplodeLayerEntry[] = [];

  const foundation = createBeveledKonohaBlockMesh(11.4, 0.44, 5.5, p.cobbleStreet, p, {
    subtleEdges: true,
    cornerRadius: 0.22,
    bevel: 0.05,
  });
  foundation.position.y = 0.22;
  root.add(foundation);

  // Left 2-story Plaster Guest Wing
  const guestWing = createBeveledKonohaBlockMesh(5.6, 5.4, 4.1, p.plasterWall, p, {
    subtleEdges: true,
    cornerRadius: 0.16,
    bevel: 0.05,
  });
  guestWing.position.set(-2.2, 3.05, -0.35);
  root.add(guestWing);

  const portal = createKonohaPortal(p, 1.45, 2.35, 0.34, 'Inn_Entrance', {
    withTiledHood: true,
    norenMat: p.vermilionRoof,
  });
  portal.position.set(-2.2, 0.44, 1.72);
  root.add(portal);

  for (const wx of [-3.6, -0.8]) {
    const win = createBeveledKonohaBlockMesh(1.15, 0.98, 0.22, p.shojiWindow, p, {
      subtleEdges: true,
    });
    win.position.set(wx, 4.35, 1.72);
    root.add(win);
  }

  const mainRoof = createKonohaHippedRoof(p, 6.35, 2.35, 4.85, p.vermilionRoof, {
    overhang: 0.28,
  });
  mainRoof.position.set(-2.2, 5.68, -0.35);
  root.add(mainRoof);
  addExplode(explodeLayers, mainRoof, 1.2);

  // Right Timber Mount Shelter & Courtyard Trough
  const stableWall = createBeveledKonohaBlockMesh(4.4, 3.5, 3.4, p.woodTimber, p, {
    subtleEdges: true,
    cornerRadius: 0.12,
    bevel: 0.04,
  });
  stableWall.position.set(2.95, 2.1, -0.65);
  root.add(stableWall);

  const stableRoof = createKonohaHippedRoof(p, 5.1, 1.65, 4.2, p.greenRoof, {
    overhang: 0.24,
  });
  stableRoof.position.set(2.95, 3.78, -0.65);
  root.add(stableRoof);

  // Stone drinking trough & water fill in front courtyard
  const trough = createBeveledKonohaBlockMesh(2.2, 0.72, 0.92, p.stoneDark, p, {
    subtleEdges: true,
    cornerRadius: 0.08,
    bevel: 0.03,
  });
  trough.position.set(2.85, 0.76, 1.65);
  root.add(trough);

  const troughWater = createBeveledKonohaBlockMesh(1.88, 0.18, 0.64, p.riverWater, p, {
    noEdges: true,
  });
  troughWater.position.set(2.85, 1.06, 1.65);
  root.add(troughWater);

  return { root, explodeLayers, animatedGates: [], animatedBeacons: [] };
}

/**
 * 12. Roadside Dango & Traveler's Tea Stop (1x1 = 6m x 6m, H 7.2m)
 */
function buildHighwayTeaHouse(palettes: NarutoStudioPalettes): BuiltNarutoPiece {
  const p = palettes.konoha;
  const root = new THREE.Group();
  root.name = 'Wilds_Highway_Roadside_Teahouse';
  const explodeLayers: ExplodeLayerEntry[] = [];

  const plinth = createBeveledKonohaBlockMesh(5.5, 0.4, 5.5, p.cobbleStreet, p, {
    subtleEdges: true,
    cornerRadius: 0.18,
    bevel: 0.04,
  });
  plinth.position.y = 0.2;
  root.add(plinth);

  const shopBody = createBeveledKonohaBlockMesh(3.9, 3.5, 3.1, p.plasterWall, p, {
    subtleEdges: true,
    cornerRadius: 0.14,
    bevel: 0.04,
  });
  shopBody.position.set(-0.35, 2.1, -0.75);
  root.add(shopBody);

  const counter = createBeveledKonohaBlockMesh(2.6, 0.98, 0.78, p.woodTimber, p, {
    subtleEdges: true,
    cornerRadius: 0.06,
    bevel: 0.025,
  });
  counter.position.set(-0.35, 0.86, 0.98);
  root.add(counter);

  const kettle = createBeveledKonohaDrumMesh(0.24, 0.28, 0.42, p.pipeIron, p, {
    radialSegments: 12,
    subtleEdges: true,
  });
  kettle.position.set(-0.95, 1.52, 0.98);
  root.add(kettle);

  const roof = createKonohaHippedRoof(p, 4.6, 2.1, 3.85, p.vermilionRoof, {
    overhang: 0.26,
  });
  roof.position.set(-0.35, 3.78, -0.75);
  root.add(roof);
  addExplode(explodeLayers, roof, 1.1);

  // Crimson roadside Wagasa sun parasol with ribbed canopy & red-cloth traveler bench
  const umbrellaPole = createBeveledKonohaDrumMesh(0.06, 0.07, 2.85, p.woodTimber, p, {
    radialSegments: 12,
    noEdges: true,
  });
  umbrellaPole.position.set(1.35, 1.75, 1.45);
  root.add(umbrellaPole);

  const umbrellaCanopy = createKonohaConicalRoof(p, 1.38, 0.68, p.vermilionRoof, {
    withFinial: true,
    radialSegments: 24,
  });
  umbrellaCanopy.position.set(1.35, 2.95, 1.45);
  root.add(umbrellaCanopy);

  const bench = createBeveledKonohaBlockMesh(1.85, 0.52, 0.68, p.vermilionRoof, p, {
    subtleEdges: true,
    cornerRadius: 0.06,
    bevel: 0.025,
  });
  bench.position.set(0.35, 0.62, 1.85);
  root.add(bench);

  return { root, explodeLayers, animatedGates: [], animatedBeacons: [] };
}

/**
 * 13. Five-Nation Caravan Trade Post (2x1 = 12m x 6m, H 8.4m)
 */
function buildCaravanSupplyOutpost(palettes: NarutoStudioPalettes): BuiltNarutoPiece {
  const p = palettes.konoha;
  const root = new THREE.Group();
  root.name = 'Wilds_Caravan_Trade_Bazaar';
  const explodeLayers: ExplodeLayerEntry[] = [];

  const yardPad = createBeveledKonohaBlockMesh(11.5, 0.42, 5.5, p.cobbleStreet, p, {
    subtleEdges: true,
    cornerRadius: 0.2,
    bevel: 0.05,
  });
  yardPad.position.y = 0.21;
  root.add(yardPad);

  // Timber trade depot hall
  const hall = createBeveledKonohaBlockMesh(6.2, 4.8, 3.8, p.plasterWall, p, {
    subtleEdges: true,
    cornerRadius: 0.16,
    bevel: 0.05,
  });
  hall.position.set(-1.95, 2.75, -0.45);
  root.add(hall);

  const portal = createKonohaPortal(p, 1.75, 2.45, 0.36, 'Trade_Hall_Portal', {
    withTiledHood: true,
    norenMat: palettes.kumo.raikageGold,
  });
  portal.position.set(-1.95, 0.42, 1.48);
  root.add(portal);

  const roof = createKonohaHippedRoof(p, 6.95, 2.35, 4.55, p.blueRoof, {
    overhang: 0.28,
  });
  roof.position.set(-1.95, 5.08, -0.45);
  root.add(roof);
  addExplode(explodeLayers, roof, 1.2);

  // Two-wheeled Caravan Cargo Wagon & Stacked Crates on right side of trade yard
  const wagonGroup = new THREE.Group();
  wagonGroup.position.set(3.25, 0.42, 0.25);

  const axle = createBeveledKonohaBlockMesh(0.24, 0.24, 2.15, p.pipeIron, p, {
    noEdges: true,
  });
  axle.position.y = 0.65;
  wagonGroup.add(axle);

  for (const sz of [-1, 1]) {
    // Spoked Wooden Wagon Wheel with Iron Tire Rim & Hubcap
    const wheelRim = makeKonohaMesh(
      new THREE.TorusGeometry(0.64, 0.085, 10, 24),
      p.pipeIron,
      p,
      { noEdges: true },
    );
    wheelRim.position.set(0, 0.72, sz * 1.04);
    wagonGroup.add(wheelRim);

    const wheelHub = createBeveledKonohaDrumMesh(0.18, 0.2, 0.26, p.woodTimber, p, {
      radialSegments: 12,
      noEdges: true,
    });
    wheelHub.rotation.x = Math.PI * 0.5;
    wheelHub.position.set(0, 0.72, sz * 1.04);
    wagonGroup.add(wheelHub);

    for (let sp = 0; sp < 4; sp++) {
      const spoke = createBeveledKonohaBlockMesh(1.22, 0.09, 0.09, p.woodTimber, p, {
        noEdges: true,
        skipArchTrim: true,
      });
      spoke.position.set(0, 0.72, sz * 1.04);
      spoke.rotation.z = (sp / 4) * Math.PI;
      wagonGroup.add(spoke);
    }
  }

  const wagonBed = createBeveledKonohaBlockMesh(2.65, 0.55, 1.75, p.woodTimber, p, {
    subtleEdges: true,
    cornerRadius: 0.06,
    bevel: 0.025,
  });
  wagonBed.position.y = 0.92;
  wagonGroup.add(wagonBed);

  const wagonCanopy = createBeveledKonohaDrumMesh(0.95, 0.95, 2.55, palettes.kumo.raikageGold, p, {
    radialSegments: 12,
    subtleEdges: true,
  });
  wagonCanopy.rotation.z = Math.PI * 0.5;
  wagonCanopy.position.y = 1.65;
  wagonGroup.add(wagonCanopy);

  for (const [cx, cy, cz] of [
    [-2.1, 0.45, 1.4],
    [-1.2, 0.45, 1.4],
    [-1.65, 1.22, 1.4],
  ] as const) {
    const crate = createBeveledKonohaBlockMesh(0.82, 0.82, 0.82, p.woodTimber, p, {
      subtleEdges: true,
      cornerRadius: 0.04,
      bevel: 0.02,
    });
    crate.position.set(cx, cy, cz);
    wagonGroup.add(crate);
  }

  root.add(wagonGroup);

  return { root, explodeLayers, animatedGates: [], animatedBeacons: [] };
}

/**
 * 14. Summon Mount & Ninja-Hound Stables (2x1 = 12m x 6m, H 7.8m)
 */
function buildSummonMountStables(palettes: NarutoStudioPalettes): BuiltNarutoPiece {
  const p = palettes.konoha;
  const root = new THREE.Group();
  root.name = 'Wilds_Summon_Hound_Stables';
  const stage = new THREE.Group();
  stage.name = 'Ninken_Stables_Stage';
  root.add(stage);
  const explodeLayers: ExplodeLayerEntry[] = [];
  const animatedHooks: Array<(elapsedSec: number) => void> = [];

  const pad = createBeveledKonohaBlockMesh(11.4, 0.42, 5.5, p.cobbleStreet, p, {
    subtleEdges: true,
    cornerRadius: 0.2,
    bevel: 0.05,
  });
  pad.position.y = 0.21;
  stage.add(pad);

  // Half-timbered Konoha stable barn: stone base curb, plaster upper walls, cedar wainscot & structural posts
  const backStoneCurb = createBeveledKonohaBlockMesh(8.2, 0.68, 0.64, p.stoneDark, p, {
    subtleEdges: true,
    cornerRadius: 0.05,
  });
  backStoneCurb.position.set(-1.1, 0.72, -2.05);
  root.add(backStoneCurb);

  const backPlaster = createBeveledKonohaBlockMesh(7.9, 3.65, 0.44, p.plasterWall, p, {
    subtleEdges: true,
    cornerRadius: 0.04,
  });
  backPlaster.position.set(-1.1, 2.82, -2.05);
  root.add(backPlaster);

  const backWainscot = createBeveledKonohaBlockMesh(8.0, 1.35, 0.52, p.woodTimber, p, {
    subtleEdges: true,
    cornerRadius: 0.03,
  });
  backWainscot.position.set(-1.1, 1.65, -2.05);
  root.add(backWainscot);

  // Front fascia tie-beam & wooden Konoha stable nameplate sign
  const frontHeader = createBeveledKonohaBlockMesh(8.2, 0.34, 0.32, p.woodTimber, p, {
    subtleEdges: true,
    cornerRadius: 0.04,
  });
  frontHeader.position.set(-1.1, 4.42, 1.15);
  root.add(frontHeader);

  const stableSign = createBeveledKonohaBlockMesh(2.2, 0.52, 0.14, p.plasterWall, p, {
    subtleEdges: true,
    cornerRadius: 0.04,
  });
  stableSign.position.set(-1.1, 4.42, 1.32);
  root.add(stableSign);

  const signEmblem = createBeveledKonohaDrumMesh(0.16, 0.16, 0.06, p.vermilionRoof, p, {
    radialSegments: 12,
    noEdges: true,
  });
  signEmblem.rotation.x = Math.PI * 0.5;
  signEmblem.position.set(-1.1, 4.42, 1.4);
  root.add(signEmblem);

  // Framed stall partition walls + heavy front & rear cedar posts with diagonal eave knee braces
  for (const sx of [-4.9, -1.1, 2.7]) {
    const isOuter = sx !== -1.1;
    // Lower kickboard partition wall
    const kickWall = createBeveledKonohaBlockMesh(0.28, 1.75, 3.3, p.woodTimber, p, {
      subtleEdges: true,
      cornerRadius: 0.03,
    });
    kickWall.position.set(sx, 1.28, -0.45);
    root.add(kickWall);

    // Outer walls get half-timber plaster upper panels; center divider gets open slatted stall bars!
    if (isOuter) {
      const upperSide = createBeveledKonohaBlockMesh(0.22, 2.35, 3.2, p.plasterWall, p, {
        subtleEdges: true,
        cornerRadius: 0.03,
      });
      upperSide.position.set(sx, 3.3, -0.45);
      root.add(upperSide);
    } else {
      for (let b = 0; b < 5; b++) {
        const bar = createBeveledKonohaDrumMesh(0.055, 0.055, 1.45, p.pipeIron, p, {
          radialSegments: 8,
          noEdges: true,
        });
        bar.position.set(sx, 2.85, -1.65 + b * 0.62);
        root.add(bar);
      }
      const midTopRail = createBeveledKonohaBlockMesh(0.26, 0.18, 3.35, p.woodTimber, p, {
        noEdges: true,
      });
      midTopRail.position.set(sx, 3.62, -0.45);
      root.add(midTopRail);
    }

    // Structural corner & front stall posts
    for (const pz of [-2.05, 1.15]) {
      const post = createBeveledKonohaBlockMesh(0.32, 4.28, 0.32, p.woodTimber, p, {
        subtleEdges: true,
        cornerRadius: 0.04,
      });
      post.position.set(sx, 2.52, pz);
      root.add(post);
    }

    // Diagonal eave knee brace on front posts
    const brace = createBeveledKonohaBlockMesh(0.16, 0.72, 0.16, p.woodTimber, p, {
      noEdges: true,
    });
    brace.position.set(sx, 4.05, 0.85);
    brace.rotation.x = 0.72;
    root.add(brace);
  }

  // Twin Stalls: Slatted timber mangers filled with golden hay (NOT neon yellow!), Dutch half-doors, saddle rack & hound kennel
  for (const [idx, stallX] of [-3.0, 0.8].entries()) {
    // Timber hay trough box
    const trough = createBeveledKonohaBlockMesh(2.55, 0.78, 0.82, p.woodTimber, p, {
      subtleEdges: true,
      cornerRadius: 0.05,
      bevel: 0.02,
    });
    trough.position.set(stallX, 0.8, -1.35);
    root.add(trough);

    // Organic mounds of golden dried straw/hay inside the wooden manger
    for (const [hx, hr] of [
      [-0.65, 0.44],
      [0.05, 0.52],
      [0.72, 0.42],
    ] as const) {
      const hayMound = makeKonohaMesh(
        createFoliageCloudGeo(hr, hr * 0.8, hr, Math.round((stallX + hx) * 19) + 17, 1, 0.42),
        HAY_STRAW_MAT,
        p,
        { noEdges: true },
      );
      hayMound.scale.set(1.25, 0.65, 0.92);
      hayMound.position.set(stallX + hx, 1.24, -1.35);
      root.add(hayMound);
    }

    // Framed slatted Dutch half-door with Z-brace & iron hinges (left stall swung welcomingly ajar!)
    const doorGroup = new THREE.Group();
    doorGroup.position.set(stallX - 1.48, 0.42, 1.15);
    doorGroup.rotation.y = idx === 0 ? -0.56 : 0;

    const doorPanel = createBeveledKonohaBlockMesh(2.92, 1.28, 0.14, p.woodTimber, p, {
      subtleEdges: true,
      cornerRadius: 0.03,
    });
    doorPanel.position.set(1.46, 0.72, 0);
    doorGroup.add(doorPanel);

    const doorBrace = createBeveledKonohaBlockMesh(2.45, 0.12, 0.18, TOAD_SADDLE_LEATHER_MAT, p, {
      noEdges: true,
    });
    doorBrace.position.set(1.46, 0.72, 0);
    doorBrace.rotation.z = 0.36;
    doorGroup.add(doorBrace);

    for (const hy of [0.36, 1.08]) {
      const hinge = createBeveledKonohaBlockMesh(0.42, 0.1, 0.2, p.pipeIron, p, {
        noEdges: true,
      });
      hinge.position.set(0.24, hy, 0);
      doorGroup.add(hinge);
    }
    root.add(doorGroup);
  }

  // Stall 1 prop: Wooden shinobi saddle rack with draped leather saddle
  const rackStand = createBeveledKonohaBlockMesh(0.72, 0.92, 0.85, p.woodTimber, p, {
    subtleEdges: true,
    cornerRadius: 0.04,
  });
  rackStand.position.set(-3.95, 0.86, 0.15);
  root.add(rackStand);
  const drapedSaddle = createBeveledKonohaBlockMesh(0.84, 0.28, 0.68, TOAD_SADDLE_LEATHER_MAT, p, {
    subtleEdges: true,
    cornerRadius: 0.08,
  });
  drapedSaddle.position.set(-3.95, 1.38, 0.15);
  root.add(drapedSaddle);

  // Stall 2 prop: Ninja-Hound (Ninken) cedar kennel house & twin stone bowls
  const kennelBody = createBeveledKonohaBlockMesh(1.18, 0.92, 1.15, p.plasterWall, p, {
    subtleEdges: true,
    cornerRadius: 0.05,
  });
  kennelBody.position.set(1.55, 0.86, -0.05);
  root.add(kennelBody);
  const kennelDoor = createBeveledKonohaBlockMesh(0.52, 0.64, 0.12, p.stoneDark, p, {
    noEdges: true,
    cornerRadius: 0.08,
  });
  kennelDoor.position.set(1.55, 0.74, 0.52);
  root.add(kennelDoor);
  const kennelRoof = createKonohaHippedRoof(p, 1.48, 0.55, 1.42, p.greenRoof);
  kennelRoof.position.set(1.55, 1.32, -0.05);
  root.add(kennelRoof);

  const roof = createKonohaHippedRoof(p, 9.1, 2.25, 4.65, p.greenRoof, {
    overhang: 0.28,
  });
  roof.position.set(-1.1, 4.68, -0.55);
  root.add(roof);
  addExplode(explodeLayers, roof, 1.2);

  // Open Post-and-Rail Timber Training Paddock Corral on Right (+X) with water trough, hay bales & lantern post!
  for (const [px, pz] of [
    [2.85, -1.85],
    [4.05, -1.85],
    [5.25, -1.85],
    [5.25, -0.15],
    [5.25, 1.55],
    [4.05, 1.55],
    [2.85, 1.55],
  ] as const) {
    const fPost = createBeveledKonohaDrumMesh(0.1, 0.12, 1.32, p.woodTimber, p, {
      radialSegments: 8,
      subtleEdges: true,
    });
    fPost.position.set(px, 1.06, pz);
    root.add(fPost);
  }
  for (const ry of [0.88, 1.42]) {
    for (const [rx, rz, rw, rd] of [
      [4.05, -1.85, 2.52, 0.11],
      [4.05, 1.55, 2.52, 0.11],
      [5.25, -0.15, 0.11, 3.52],
    ] as const) {
      const fRail = createBeveledKonohaBlockMesh(rw, 0.12, rd, p.woodTimber, p, {
        subtleEdges: true,
        cornerRadius: 0.02,
      });
      fRail.position.set(rx, ry, rz);
      root.add(fRail);
    }
  }

  // Planked wooden water trough filled with shimmering water inside the corral
  const waterTrough = createBeveledKonohaBlockMesh(1.65, 0.62, 0.84, p.woodTimber, p, {
    subtleEdges: true,
    cornerRadius: 0.05,
  });
  waterTrough.position.set(4.15, 0.72, -0.92);
  root.add(waterTrough);
  const troughWater = createBeveledKonohaBlockMesh(1.42, 0.12, 0.64, p.riverWater, p, {
    noEdges: true,
  });
  troughWater.position.set(4.15, 1.02, -0.92);
  root.add(troughWater);

  // Stacked rope-bound golden hay bales in the corral corner
  for (const [bx, by, bz, rotY] of [
    [4.12, 0.72, 0.58, 0.12],
    [4.35, 1.24, 0.64, -0.24],
  ] as const) {
    const bale = createBeveledKonohaBlockMesh(1.12, 0.56, 0.66, HAY_STRAW_MAT, p, {
      subtleEdges: true,
      cornerRadius: 0.08,
      bevel: 0.03,
    });
    bale.position.set(bx, by, bz);
    bale.rotation.y = rotY;
    root.add(bale);
  }

  // Standing timber stable lantern post at the paddock gate
  const lanternPost = createBeveledKonohaDrumMesh(0.11, 0.13, 2.65, p.woodTimber, p, {
    radialSegments: 8,
    subtleEdges: true,
  });
  lanternPost.position.set(2.85, 1.72, 1.55);
  stage.add(lanternPost);
  const stableLantern = createKonohaLantern(p, 0.85);
  stableLantern.position.set(2.85, 3.22, 1.55);
  stage.add(stableLantern);

  // Coiled hemp rope hanging from the center-front cedar stall post
  const ropeCoilMat = new THREE.MeshStandardMaterial({
    color: 0xd4b47c,
    roughness: 0.88,
    metalness: 0.02,
  });
  const ropeCoil = makeKonohaMesh(
    new THREE.TorusGeometry(0.24, 0.055, 8, 16),
    ropeCoilMat,
    p,
    { subtleEdges: true },
  );
  ropeCoil.position.set(-1.1, 2.45, 1.35);
  stage.add(ropeCoil);

  // Twin ceramic kibble & water bowls outside Stall 2 kennel
  for (const [bx, bz, isWater] of [
    [1.18, 0.82, false],
    [1.72, 0.82, true],
  ] as const) {
    const bowl = createBeveledKonohaDrumMesh(0.22, 0.26, 0.16, p.stoneLight, p, {
      radialSegments: 12,
      subtleEdges: true,
    });
    bowl.position.set(bx, 0.5, bz);
    stage.add(bowl);

    const fill = createBeveledKonohaDrumMesh(
      0.18,
      0.18,
      0.06,
      isWater ? p.riverWater : TOAD_SADDLE_LEATHER_MAT,
      p,
      { radialSegments: 10, noEdges: true },
    );
    fill.position.set(bx, 0.58, bz);
    stage.add(fill);
  }

  // =========================================================================
  // TWO SCULPTED ANIME NINJA-HOUNDS (NINKEN) WITH LIVE WAGGING TAILS & ALERT HEADS
  // =========================================================================
  const houndTanMat = new THREE.MeshStandardMaterial({
    color: 0xc99a67,
    roughness: 0.78,
    metalness: 0.02,
  });
  const houndSilverMat = new THREE.MeshStandardMaterial({
    color: 0x9aa6b4,
    roughness: 0.74,
    metalness: 0.04,
  });
  const houndCreamMat = new THREE.MeshStandardMaterial({
    color: 0xf4ead8,
    roughness: 0.8,
    metalness: 0.02,
  });
  const houndDarkMat = new THREE.MeshStandardMaterial({
    color: 0x3b2c25,
    roughness: 0.72,
    metalness: 0.04,
  });
  const konohaVestMat = new THREE.MeshStandardMaterial({
    color: 0x2e4e78,
    roughness: 0.68,
    metalness: 0.06,
  });
  const steelPlateMat = new THREE.MeshStandardMaterial({
    color: 0xd0d8e0,
    roughness: 0.28,
    metalness: 0.55,
  });

  const buildNinkenHound = (opts: {
    coatMat: THREE.Material;
    accentMat: THREE.Material;
    collarMat: THREE.Material;
    scale: number;
    seated: boolean;
  }): { group: THREE.Group; headPivot: THREE.Group; tailPivot: THREE.Group } => {
    const hound = new THREE.Group();
    hound.scale.setScalar(opts.scale);

    // 4 grounded legs & paws
    const frontLegH = opts.seated ? 0.62 : 0.52;
    for (const lx of [-0.18, 0.18]) {
      const fLeg = createBeveledKonohaDrumMesh(0.068, 0.078, frontLegH, opts.coatMat, p, {
        radialSegments: 8,
        noEdges: true,
      });
      fLeg.position.set(lx, frontLegH * 0.5, 0.28);
      hound.add(fLeg);

      const paw = createBeveledKonohaBlockMesh(0.14, 0.09, 0.2, houndCreamMat, p, {
        noEdges: true,
        cornerRadius: 0.04,
      });
      paw.position.set(lx, 0.045, 0.34);
      hound.add(paw);

      if (opts.seated) {
        const haunch = makeKonohaMesh(new THREE.SphereGeometry(0.19, 10, 8), opts.coatMat, p, {
          noEdges: true,
        });
        haunch.scale.set(0.85, 1.12, 1.18);
        haunch.position.set(lx * 1.15, 0.22, -0.18);
        hound.add(haunch);
      } else {
        const bLeg = createBeveledKonohaDrumMesh(0.072, 0.082, 0.5, opts.coatMat, p, {
          radialSegments: 8,
          noEdges: true,
        });
        bLeg.position.set(lx, 0.25, -0.26);
        hound.add(bLeg);
      }
    }

    // Torso + fluffy cream chest + Konoha shinobi vest harness
    const torso = makeKonohaMesh(new THREE.SphereGeometry(0.28, 12, 10), opts.coatMat, p, {
      noEdges: true,
    });
    torso.scale.set(0.92, opts.seated ? 1.25 : 0.96, opts.seated ? 1.15 : 1.52);
    torso.position.set(0, opts.seated ? 0.52 : 0.58, opts.seated ? 0.02 : 0.0);
    if (opts.seated) torso.rotation.x = -0.45;
    hound.add(torso);

    const chestFluff = makeKonohaMesh(new THREE.SphereGeometry(0.21, 10, 8), houndCreamMat, p, {
      noEdges: true,
    });
    chestFluff.position.set(0, opts.seated ? 0.62 : 0.58, 0.26);
    hound.add(chestFluff);

    const vest = createBeveledKonohaBlockMesh(0.52, 0.36, 0.48, opts.collarMat, p, {
      subtleEdges: true,
      cornerRadius: 0.12,
    });
    vest.position.set(0, opts.seated ? 0.6 : 0.62, 0.02);
    if (opts.seated) vest.rotation.x = -0.45;
    hound.add(vest);

    // Animated Tail Pivot
    const tailPivot = new THREE.Group();
    tailPivot.position.set(0, opts.seated ? 0.24 : 0.66, opts.seated ? -0.34 : -0.4);
    const tailMesh = createBeveledKonohaDrumMesh(0.04, 0.085, 0.42, opts.coatMat, p, {
      radialSegments: 8,
      noEdges: true,
    });
    tailMesh.position.set(0, 0.18, -0.08);
    tailMesh.rotation.x = -0.52;
    tailPivot.add(tailMesh);
    hound.add(tailPivot);

    // Animated Head Pivot with snout, black nose, expressive eyes, upright ears & shinobi headband
    const headPivot = new THREE.Group();
    headPivot.position.set(0, opts.seated ? 0.92 : 0.82, 0.34);

    const skull = makeKonohaMesh(new THREE.SphereGeometry(0.22, 12, 10), opts.coatMat, p, {
      noEdges: true,
    });
    skull.scale.set(1.04, 0.98, 1.08);
    headPivot.add(skull);

    const snout = createBeveledKonohaBlockMesh(0.22, 0.16, 0.26, houndCreamMat, p, {
      noEdges: true,
      cornerRadius: 0.06,
    });
    snout.position.set(0, -0.04, 0.22);
    headPivot.add(snout);

    const nose = makeKonohaMesh(new THREE.SphereGeometry(0.055, 8, 6), houndDarkMat, p, {
      noEdges: true,
    });
    nose.position.set(0, 0.0, 0.34);
    headPivot.add(nose);

    for (const ex of [-0.1, 0.1]) {
      const eye = makeKonohaMesh(new THREE.SphereGeometry(0.036, 8, 6), houndDarkMat, p, {
        noEdges: true,
      });
      eye.position.set(ex, 0.05, 0.19);
      headPivot.add(eye);

      const ear = makeKonohaMesh(new THREE.ConeGeometry(0.085, 0.26, 6), opts.accentMat, p, {
        noEdges: true,
      });
      ear.position.set(ex * 1.45, 0.22, -0.02);
      ear.rotation.z = -ex * 1.4;
      headPivot.add(ear);
    }

    // Mini Konoha shinobi forehead protector band & steel crest plate
    const band = createBeveledKonohaDrumMesh(0.225, 0.225, 0.08, opts.collarMat, p, {
      radialSegments: 12,
      noEdges: true,
    });
    band.position.set(0, 0.11, 0.02);
    headPivot.add(band);

    const steelPlate = createBeveledKonohaBlockMesh(0.14, 0.07, 0.04, steelPlateMat, p, {
      noEdges: true,
    });
    steelPlate.position.set(0, 0.11, 0.22);
    headPivot.add(steelPlate);

    hound.add(headPivot);
    return { group: hound, headPivot, tailPivot };
  };

  // Ninken #1: Standing tan tracker hound stepping warmly out of ajar Stall 1 doorway (cleanly clear of door!)
  const trackerHound = buildNinkenHound({
    coatMat: houndTanMat,
    accentMat: houndDarkMat,
    collarMat: konohaVestMat,
    scale: 1.15,
    seated: false,
  });
  trackerHound.group.position.set(-1.62, 0.42, 1.88);
  trackerHound.group.rotation.y = 0.25;
  stage.add(trackerHound.group);

  // Ninken #2: Alert silver-grey wolfhound sitting proudly in the right training paddock!
  const wolfHound = buildNinkenHound({
    coatMat: houndSilverMat,
    accentMat: p.stoneDark,
    collarMat: p.vermilionRoof,
    scale: 1.24,
    seated: true,
  });
  wolfHound.group.position.set(3.48, 0.42, 0.42);
  wolfHound.group.rotation.y = -0.35;
  stage.add(wolfHound.group);

  // Mossy trailside corner boulders & ferns framing the cobblestone stable yard
  for (const [bx, bz, rx, ry, rz, seed] of [
    [-5.18, 2.05, 0.56, 0.38, 0.48, 31],
    [5.18, 2.15, 0.52, 0.36, 0.46, 47],
    [-5.25, -2.05, 0.62, 0.46, 0.54, 61],
  ] as const) {
    const rock = createChiseledRockMesh(p, {
      rx,
      ry,
      rz,
      mat: p.stoneDark,
      profile: 'boulder',
      seed,
      subtleEdges: true,
    });
    rock.position.set(bx, 0.4, bz);
    stage.add(rock);
  }
  for (const [fx, fz, seed] of [
    [-4.65, 2.28, 73],
    [4.65, 2.22, 83],
  ] as const) {
    const fern = buildAAARainforestFern(0.76, seed);
    fern.position.set(fx, 0.42, fz);
    stage.add(fern);
  }

  // Move all previously added direct children of root (except stage) into stage so normalization keeps animations intact!
  for (const child of [...root.children]) {
    if (child !== stage) {
      stage.add(child);
    }
  }

  // Live animation: cheerful tail wags & alert head tilts on both Ninja-Hounds!
  animatedHooks.push((elapsedSec) => {
    trackerHound.tailPivot.rotation.z = Math.sin(elapsedSec * 7.2) * 0.42;
    trackerHound.headPivot.rotation.y = Math.sin(elapsedSec * 1.9) * 0.24;
    trackerHound.headPivot.rotation.z = Math.sin(elapsedSec * 1.4) * 0.1;

    wolfHound.tailPivot.rotation.z = Math.sin(elapsedSec * 5.2 + 1.4) * 0.36;
    wolfHound.headPivot.rotation.y = Math.sin(elapsedSec * 1.5 + 0.8) * 0.3;
    wolfHound.headPivot.rotation.x = Math.sin(elapsedSec * 2.1) * 0.08;
  });

  return { root, explodeLayers, animatedGates: [], animatedBeacons: [], animatedHooks };
}

/**
 * 15. Highland Ridge Watchtower & Ruins (1x1 = 6m x 6m, H 14.6m)
 * Inspired by Panel 1 ("TRAVERSE THE LANDS"): Tall stone watchtower spire rising on the mountain ridge
 * flanked by grounded mossy ruined archway columns, open timber belfry gallery, and summit signal beacon.
 */
function buildRidgeWatchtowerRuins(palettes: NarutoStudioPalettes): BuiltNarutoPiece {
  const p = palettes.konoha;
  const root = new THREE.Group();
  root.name = 'Wilds_Ridge_Watchtower_Spire';
  const explodeLayers: ExplodeLayerEntry[] = [];

  const cragPlinth = createKonohaCliffCrag(p, {
    baseRadius: 2.55,
    topRadius: 1.98,
    height: 2.8,
    radialSegs: 12,
    heightSegs: 5,
    seed: 67,
    withGrassCap: true,
  });
  root.add(cragPlinth);

  // Battered masonry tower base skirt + recessed timber watchtower doorway + stone steps
  const towerSkirt = createBeveledKonohaDrumMesh(1.66, 1.92, 1.15, p.stoneDark, p, {
    radialSegments: 16,
    subtleEdges: true,
    bevel: 0.05,
  });
  towerSkirt.position.set(0, 3.15, -0.25);
  root.add(towerSkirt);

  const towerPortal = createKonohaPortal(p, 0.92, 1.65, 0.34, 'Watchtower_Entry', {
    withTiledHood: true,
    norenMat: p.vermilionRoof,
  });
  towerPortal.position.set(0, 2.82, 1.32);
  root.add(towerPortal);

  // Cylindrical stone watchtower shaft with 4 masonry buttress ribs & lit arrow-slit windows
  const shaft = createBeveledKonohaDrumMesh(1.32, 1.68, 7.55, p.stoneDark, p, {
    radialSegments: 16,
    subtleEdges: true,
    bevel: 0.05,
  });
  shaft.position.set(0, 6.45, -0.25);
  root.add(shaft);

  for (let r = 0; r < 4; r++) {
    const a = (r / 4) * Math.PI * 2 + Math.PI * 0.25;
    const rib = createBeveledKonohaBlockMesh(0.32, 7.1, 0.36, p.stoneLight, p, {
      subtleEdges: true,
      cornerRadius: 0.04,
    });
    rib.position.set(Math.cos(a) * 1.44, 6.4, -0.25 + Math.sin(a) * 1.44);
    rib.rotation.y = -a;
    root.add(rib);
  }

  for (const by of [4.6, 6.9, 9.15]) {
    const band = createBeveledKonohaDrumMesh(1.62, 1.66, 0.26, p.stoneLight, p, {
      radialSegments: 16,
      noEdges: true,
    });
    band.position.set(0, by, -0.25);
    root.add(band);
  }

  // Narrow glowing amber arrow-slit lookout windows around mid & upper tower shaft
  for (const wy of [5.75, 8.05]) {
    for (let w = 0; w < 4; w++) {
      const a = (w / 4) * Math.PI * 2;
      const slitFrame = createBeveledKonohaBlockMesh(0.36, 0.82, 0.16, p.stoneLight, p, {
        subtleEdges: true,
        cornerRadius: 0.03,
      });
      const rDist = wy > 7 ? 1.38 : 1.48;
      slitFrame.position.set(Math.cos(a) * rDist, wy, -0.25 + Math.sin(a) * rDist);
      slitFrame.rotation.y = -a + Math.PI * 0.5;
      root.add(slitFrame);

      const slitGlow = createBeveledKonohaBlockMesh(0.16, 0.58, 0.2, p.shojiWindow, p, {
        noEdges: true,
      });
      slitGlow.position.set(Math.cos(a) * (rDist + 0.02), wy, -0.25 + Math.sin(a) * (rDist + 0.02));
      slitGlow.rotation.y = -a + Math.PI * 0.5;
      root.add(slitGlow);
    }
  }

  // Cantilevered timber belfry gallery with diagonal machicolation corbels, open balustrades & conical roof
  const belfryGroup = new THREE.Group();
  belfryGroup.position.set(0, 10.1, -0.25);

  // 8 diagonal timber support corbels bracing the cantilevered belfry deck into the stone shaft
  for (let c = 0; c < 8; c++) {
    const a = (c / 8) * Math.PI * 2;
    const corbel = createBeveledKonohaBlockMesh(0.18, 0.92, 0.22, p.woodTimber, p, {
      noEdges: true,
    });
    corbel.position.set(Math.cos(a) * 1.48, -0.42, Math.sin(a) * 1.48);
    corbel.rotation.y = -a + Math.PI * 0.5;
    corbel.rotation.x = 0.58;
    belfryGroup.add(corbel);
  }

  const deck = createBeveledKonohaDrumMesh(2.05, 1.75, 0.42, p.woodTimber, p, {
    radialSegments: 16,
    subtleEdges: true,
  });
  belfryGroup.add(deck);

  // Open timber belfry railing posts & dual circular handrail rings wrapping the lookout gallery
  for (let pIdx = 0; pIdx < 12; pIdx++) {
    const a = (pIdx / 12) * Math.PI * 2;
    const railPost = createBeveledKonohaBlockMesh(0.12, 0.88, 0.12, p.woodTimber, p, {
      noEdges: true,
    });
    railPost.position.set(Math.cos(a) * 1.88, 0.58, Math.sin(a) * 1.88);
    belfryGroup.add(railPost);
  }
  for (const ry of [0.58, 0.98]) {
    const railRing = makeKonohaMesh(
      new THREE.TorusGeometry(1.88, 0.055, 8, 24),
      p.woodTimber,
      p,
      { noEdges: true },
    );
    railRing.rotation.x = Math.PI * 0.5;
    railRing.position.y = ry;
    belfryGroup.add(railRing);
  }

  const belfryCore = createBeveledKonohaDrumMesh(1.22, 1.28, 1.95, p.plasterWall, p, {
    radialSegments: 14,
    subtleEdges: true,
  });
  belfryCore.position.y = 1.12;
  belfryGroup.add(belfryCore);

  // 4 framed glowing lookout windows on the belfry core
  for (let w = 0; w < 4; w++) {
    const a = (w / 4) * Math.PI * 2;
    const bWin = createBeveledKonohaBlockMesh(0.68, 0.92, 0.18, p.shojiWindow, p, {
      subtleEdges: true,
      cornerRadius: 0.03,
    });
    bWin.position.set(Math.cos(a) * 1.22, 1.24, Math.sin(a) * 1.22);
    bWin.rotation.y = -a + Math.PI * 0.5;
    belfryGroup.add(bWin);
  }

  const roof = createKonohaConicalRoof(p, 2.22, 2.38, p.greenRoof, {
    withFinial: true,
  });
  roof.position.y = 2.02;
  belfryGroup.add(roof);

  root.add(belfryGroup);
  addExplode(explodeLayers, belfryGroup, 1.2);

  // GROUNDED mossy ruined stone archway columns seated firmly on chiseled rock outcrops (ZERO floating!)
  for (const [rx, rz, rh, seed, hasLintel] of [
    [-1.72, 1.52, 2.35, 31, true],
    [1.72, 1.52, 1.85, 57, false],
  ] as const) {
    // Grounded rock outcrop pedestal rising from y = 0 and merging solidly into the main crag
    const rockFoot = createChiseledRockMesh(p, {
      rx: 0.95,
      ry: 0.72,
      rz: 0.95,
      seed,
      mat: p.stoneDark,
      profile: 'boulder',
    });
    rockFoot.position.set(rx, 0.52, rz);
    root.add(rockFoot);

    // Carved stepped stone column plinth resting directly on top of the rock outcrop
    const colPlinth = createBeveledKonohaBlockMesh(0.92, 0.34, 0.92, p.stoneDark, p, {
      subtleEdges: true,
      cornerRadius: 0.06,
      bevel: 0.03,
    });
    colPlinth.position.set(rx, 1.08, rz);
    root.add(colPlinth);

    const ruinCol = createBeveledKonohaDrumMesh(0.32, 0.38, rh, p.stoneLight, p, {
      radialSegments: 10,
      subtleEdges: true,
      bevel: 0.03,
    });
    ruinCol.position.set(rx, 1.22 + rh * 0.5, rz);
    root.add(ruinCol);

    if (hasLintel) {
      const cap = createBeveledKonohaBlockMesh(0.86, 0.24, 0.86, p.stoneDark, p, {
        subtleEdges: true,
        cornerRadius: 0.05,
      });
      cap.position.set(rx, 1.22 + rh + 0.1, rz);
      root.add(cap);

      const brokenLintel = createBeveledKonohaBlockMesh(1.18, 0.34, 0.58, p.stoneLight, p, {
        subtleEdges: true,
        cornerRadius: 0.06,
      });
      brokenLintel.position.set(rx + 0.28, 1.22 + rh + 0.34, rz);
      brokenLintel.rotation.z = -0.06;
      root.add(brokenLintel);
    } else {
      // Fallen broken column drum resting beside the shorter ruined pillar
      const fallenDrum = createBeveledKonohaDrumMesh(0.3, 0.32, 0.95, p.stoneLight, p, {
        radialSegments: 10,
        subtleEdges: true,
      });
      fallenDrum.rotation.z = Math.PI * 0.5;
      fallenDrum.rotation.y = 0.42;
      fallenDrum.position.set(rx + 0.55, 0.32, rz + 0.52);
      root.add(fallenDrum);
    }
  }

  // Mossy ridge shrubs & grass accents grounding the foreground crag
  const bush = buildAAABush({ radius: 0.65, species: 'konohaGreen', seed: 41 });
  bush.position.set(-1.35, 2.75, -1.25);
  root.add(bush);
  const grass = buildAAAGrassCluster(1.1, 'konohaGreen', 73);
  grass.position.set(1.25, 2.75, 0.85);
  root.add(grass);

  return { root, explodeLayers, animatedGates: [], animatedBeacons: [] };
}

/**
 * 16. Five-Nation Border Checkpoint Fort (2x1 = 12m x 6m, H 10.6m)
 */
function buildBorderCheckpointFort(palettes: NarutoStudioPalettes): BuiltNarutoPiece {
  const p = palettes.konoha;
  const root = new THREE.Group();
  root.name = 'Wilds_Frontier_Border_Bastion';
  const explodeLayers: ExplodeLayerEntry[] = [];

  const plinth = createBeveledKonohaBlockMesh(11.5, 0.48, 5.5, p.stoneDark, p, {
    subtleEdges: true,
    cornerRadius: 0.22,
    bevel: 0.05,
  });
  plinth.position.y = 0.24;
  root.add(plinth);

  // Central garrison hall
  const garrison = createBeveledKonohaBlockMesh(6.2, 5.6, 3.8, p.hokageRock, p, {
    subtleEdges: true,
    cornerRadius: 0.16,
    bevel: 0.06,
  });
  garrison.position.set(0, 3.2, -0.25);
  root.add(garrison);

  const portal = createKonohaPortal(p, 1.85, 2.55, 0.42, 'Bastion_Sally_Port', {
    withTiledHood: true,
  });
  portal.position.set(0, 0.48, 1.68);
  root.add(portal);

  const mainRoof = createKonohaHippedRoof(p, 6.85, 2.45, 4.45, p.vermilionRoof, {
    overhang: 0.28,
  });
  mainRoof.position.set(0, 5.92, -0.25);
  root.add(mainRoof);
  addExplode(explodeLayers, mainRoof, 1.2);

  // Twin flanking cylindrical stone bastion drums & conical roofs
  for (const sx of [-1, 1]) {
    const drum = createBeveledKonohaDrumMesh(1.45, 1.68, 7.2, p.stoneDark, p, {
      radialSegments: 16,
      subtleEdges: true,
      bevel: 0.05,
    });
    drum.position.set(sx * 4.1, 4.0, 0.15);
    root.add(drum);

    const turretRoof = createKonohaConicalRoof(p, 1.88, 2.45, p.vermilionRoof, {
      withFinial: true,
    });
    turretRoof.position.set(sx * 4.1, 7.52, 0.15);
    root.add(turretRoof);
  }

  return { root, explodeLayers, animatedGates: [], animatedBeacons: [] };
}

/**
 * 17. Wilderness Side-Quest & Bounty Post (2x1 = 12m x 6m, H 8.8m)
 */
function buildBountyExchangePost(palettes: NarutoStudioPalettes): BuiltNarutoPiece {
  const p = palettes.konoha;
  const root = new THREE.Group();
  root.name = 'Wilds_Wilderness_Bounty_Station';
  const explodeLayers: ExplodeLayerEntry[] = [];

  const plinth = createBeveledKonohaBlockMesh(11.4, 0.45, 5.5, p.stoneDark, p, {
    subtleEdges: true,
    cornerRadius: 0.2,
    bevel: 0.05,
  });
  plinth.position.y = 0.225;
  root.add(plinth);

  const vaultHall = createBeveledKonohaBlockMesh(6.6, 5.2, 3.9, p.stoneLight, p, {
    subtleEdges: true,
    cornerRadius: 0.16,
    bevel: 0.05,
  });
  vaultHall.position.set(-1.6, 2.95, -0.35);
  root.add(vaultHall);

  const vaultDoor = createKonohaPortal(p, 1.55, 2.4, 0.38, 'Bounty_Vault_Door', {
    withTiledHood: true,
  });
  vaultDoor.position.set(-1.6, 0.45, 1.62);
  root.add(vaultDoor);

  const roof = createKonohaHippedRoof(p, 7.35, 2.45, 4.65, p.blueRoof, {
    overhang: 0.28,
  });
  roof.position.set(-1.6, 5.48, -0.35);
  root.add(roof);
  addExplode(explodeLayers, roof, 1.2);

  // Roofed Bingo-Book Side-Quest & Bounty Notice Board on right side of plaza
  const boardGroup = new THREE.Group();
  boardGroup.position.set(3.45, 0.45, 0.35);

  for (const sx of [-1, 1]) {
    const post = createBeveledKonohaBlockMesh(0.24, 3.2, 0.24, p.woodTimber, p, {
      subtleEdges: true,
    });
    post.position.set(sx * 1.35, 1.6, 0);
    boardGroup.add(post);
  }

  const boardBacking = createBeveledKonohaBlockMesh(2.55, 1.65, 0.22, p.woodTimber, p, {
    subtleEdges: true,
  });
  boardBacking.position.set(0, 1.95, 0);
  boardGroup.add(boardBacking);

  for (const [px, py, mat] of [
    [-0.75, 2.1, p.plasterWall],
    [0.0, 1.95, palettes.kumo.raikageGold],
    [0.75, 2.05, p.plasterWall],
  ] as const) {
    const poster = createBeveledKonohaBlockMesh(0.55, 0.72, 0.26, mat, p, {
      noEdges: true,
    });
    poster.position.set(px, py, 0);
    boardGroup.add(poster);
  }

  const boardRoof = createKonohaHippedRoof(p, 3.25, 0.85, 1.25, p.blueRoof, {
    overhang: 0.16,
  });
  boardRoof.position.set(0, 3.12, 0);
  boardGroup.add(boardRoof);

  root.add(boardGroup);

  return { root, explodeLayers, animatedGates: [], animatedBeacons: [] };
}

/**
 * 18. Grand Canyon Multi-Arch Viaduct (2x1 = 12m x 6m, H 11.2m)
 * Direct recreation of Panel 2 ("USE VERTICALITY"):
 * Monumental three-arch stone-and-timber canyon viaduct bridge spanning deep valley gorges!
 */
function buildCanyonViaductBridge(palettes: NarutoStudioPalettes): BuiltNarutoPiece {
  const p = palettes.konoha;
  const root = new THREE.Group();
  root.name = 'Wilds_Canyon_Viaduct_Aqueduct';
  const explodeLayers: ExplodeLayerEntry[] = [];

  // 4 Stepped Canyon Masonry Piers with chiseled rocky footings, battered plinths & timber corbel braces
  for (let i = 0; i < 4; i++) {
    const px = -4.95 + i * 3.3;

    const rockFooting = createChiseledRockMesh(p, {
      rx: 1.05,
      ry: 1.45,
      rz: 2.55,
      seed: 180 + i * 7,
      profile: 'buttress',
      topRatio: 0.84,
      mat: p.hokageRock,
      edgeAngle: 36,
      detail: 1,
      name: `Viaduct_Rock_Footing_${i + 1}`,
    });
    rockFooting.position.set(px, 0.0, 0);
    root.add(rockFooting);

    const plinthBase = createBeveledKonohaBlockMesh(1.48, 0.95, 4.55, p.stoneDark, p, {
      subtleEdges: true,
      cornerRadius: 0.12,
      bevel: 0.04,
      skipArchTrim: true,
    });
    plinthBase.position.set(px, 1.55, 0);
    root.add(plinthBase);

    const pierShaft = createBeveledKonohaBlockMesh(1.18, 6.25, 4.15, p.stoneDark, p, {
      subtleEdges: true,
      cornerRadius: 0.1,
      bevel: 0.04,
      skipArchTrim: true,
    });
    pierShaft.position.set(px, 5.05, 0);
    root.add(pierShaft);

    // Front & rear cutwater buttress pilasters + horizontal stone belt moldings breaking up pier faces
    for (const sz of [-1, 1]) {
      const cutwater = createBeveledKonohaBlockMesh(0.72, 5.95, 0.42, p.stoneLight, p, {
        subtleEdges: true,
        cornerRadius: 0.06,
        bevel: 0.03,
        skipArchTrim: true,
      });
      cutwater.position.set(px, 4.85, sz * 2.12);
      root.add(cutwater);

      // Diagonal timber truss corbel supporting the upper viaduct overhang
      const brace = createBeveledKonohaBlockMesh(0.24, 1.35, 0.24, p.woodTimber, p, {
        bevel: 0.02,
        noEdges: true,
      });
      brace.position.set(px, 7.32, sz * 2.34);
      brace.rotation.x = sz * 0.48;
      root.add(brace);
    }

    for (const by of [2.15, 5.15, 7.65]) {
      const belt = createBeveledKonohaBlockMesh(1.42, 0.24, 4.58, p.stoneLight, p, {
        subtleEdges: true,
        cornerRadius: 0.06,
        bevel: 0.025,
        skipArchTrim: true,
      });
      belt.position.set(px, by, 0);
      root.add(belt);
    }
  }

  // 3 Semicircular Multi-Voussoir Vaulted Stone Arch Spans with Raised Keystones & Spandrel Wall
  for (const archX of [-3.3, 0, 3.3]) {
    const spandrelWall = createBeveledKonohaBlockMesh(2.55, 1.15, 4.02, p.stoneDark, p, {
      subtleEdges: true,
      cornerRadius: 0.08,
      bevel: 0.035,
      skipArchTrim: true,
    });
    spandrelWall.position.set(archX, 7.62, 0);
    root.add(spandrelWall);

    const spandrelBand = createBeveledKonohaBlockMesh(2.45, 0.3, 4.24, p.stoneLight, p, {
      subtleEdges: true,
      cornerRadius: 0.05,
      bevel: 0.025,
      skipArchTrim: true,
    });
    spandrelBand.position.set(archX, 7.98, 0);
    root.add(spandrelBand);

    // 7 Radial Beveled Arch Voussoirs sweeping a clean deep semicircular stone barrel vault
    for (let v = -3; v <= 3; v++) {
      const ang = v * 0.34;
      const archR = 1.24;
      const vx = archX + Math.sin(ang) * archR;
      const vy = 5.75 + Math.cos(ang) * archR;
      const isKeystone = v === 0;
      const isAlternating = Math.abs(v) % 2 === 0;
      const voussoir = createBeveledKonohaBlockMesh(
        isKeystone ? 0.56 : 0.48,
        isKeystone ? 0.84 : 0.62,
        isKeystone ? 4.44 : isAlternating ? 4.3 : 4.18,
        isKeystone || isAlternating ? p.stoneLight : p.stoneDark,
        p,
        { subtleEdges: true, cornerRadius: 0.05, bevel: 0.025, skipArchTrim: true },
      );
      voussoir.position.set(vx, vy, 0);
      voussoir.rotation.z = -ang;
      root.add(voussoir);
    }

    // Horizontal timber tie-beam tucked under the arch shoulders
    const archTie = createBeveledKonohaBlockMesh(2.35, 0.22, 3.45, p.woodTimber, p, {
      bevel: 0.02,
      noEdges: true,
    });
    archTie.position.set(archX, 5.25, 0);
    root.add(archTie);
  }

  // Upper Viaduct Roadway Deck, Timber Eave Stringers, Stepped Stone Parapets & Balanced Bridgehead Lanterns
  const deckGroup = new THREE.Group();
  deckGroup.position.y = 8.2;

  const corniceSlab = createBeveledKonohaBlockMesh(11.65, 0.28, 4.92, p.stoneDark, p, {
    subtleEdges: true,
    cornerRadius: 0.1,
    bevel: 0.035,
    skipArchTrim: true,
  });
  corniceSlab.position.y = -0.06;
  deckGroup.add(corniceSlab);

  const roadDeck = createBeveledKonohaBlockMesh(11.55, 0.44, 4.68, p.cobbleStreet, p, {
    subtleEdges: true,
    cornerRadius: 0.1,
    bevel: 0.04,
    skipArchTrim: true,
  });
  roadDeck.position.y = 0.22;
  deckGroup.add(roadDeck);

  for (const sz of [-1, 1]) {
    const parapet = createBeveledKonohaBlockMesh(11.55, 0.92, 0.36, p.stoneDark, p, {
      subtleEdges: true,
      cornerRadius: 0.05,
      bevel: 0.025,
      skipArchTrim: true,
    });
    parapet.position.set(0, 0.84, sz * 2.16);
    deckGroup.add(parapet);

    const parapetCap = createBeveledKonohaBlockMesh(11.68, 0.18, 0.48, p.stoneLight, p, {
      subtleEdges: true,
      cornerRadius: 0.04,
      bevel: 0.02,
      skipArchTrim: true,
    });
    parapetCap.position.set(0, 1.34, sz * 2.16);
    deckGroup.add(parapetCap);

    // Subtle timber parapet handrail beam inset above stone coping
    const railBeam = createBeveledKonohaBlockMesh(11.2, 0.14, 0.16, p.woodTimber, p, {
      bevel: 0.02,
      noEdges: true,
    });
    railBeam.position.set(0, 1.56, sz * 2.16);
    deckGroup.add(railBeam);

    for (const bx of [-4.95, -1.65, 1.65, 4.95]) {
      const pierCap = createBeveledKonohaBlockMesh(0.58, 1.38, 0.56, p.stoneDark, p, {
        subtleEdges: true,
        cornerRadius: 0.05,
        bevel: 0.025,
        skipArchTrim: true,
      });
      pierCap.position.set(bx, 1.06, sz * 2.16);
      deckGroup.add(pierCap);

      const postTop = createBeveledKonohaBlockMesh(0.68, 0.16, 0.66, p.stoneLight, p, {
        subtleEdges: true,
        cornerRadius: 0.04,
        bevel: 0.02,
        skipArchTrim: true,
      });
      postTop.position.set(bx, 1.76, sz * 2.16);
      deckGroup.add(postTop);

      if (Math.abs(bx) > 3.5) {
        const lantern = createKonohaLantern(p, 0.82);
        lantern.position.set(bx, 1.84, sz * 2.16);
        deckGroup.add(lantern);
      }
    }
  }

  root.add(deckGroup);
  addExplode(explodeLayers, deckGroup, 1.2);

  return { root, explodeLayers, animatedGates: [], animatedBeacons: [] };
}

/**
 * 19. Fallen Giant-Tree & Branch Bridge (2x1 = 12m x 6m, H 7.6m)
 */
function buildGreatTreeTrunkBridge(palettes: NarutoStudioPalettes): BuiltNarutoPiece {
  const p = palettes.konoha;
  const root = new THREE.Group();
  root.name = 'Wilds_Shinobi_Leaping_Tree_Bridge';
  const explodeLayers: ExplodeLayerEntry[] = [];

  // Left and right mossy cliff ravine abutments
  for (const sx of [-1, 1]) {
    const abutment = createKonohaCliffCrag(p, {
      baseRadius: 2.35,
      topRadius: 1.85,
      height: 3.4,
      radialSegs: 12,
      heightSegs: 5,
      seed: sx < 0 ? 19 : 43,
      withGrassCap: true,
    });
    abutment.position.set(sx * 3.85, 0, 0);
    root.add(abutment);
  }

  // Colossal Fallen Redwood Log spanning the ravine at y = 2.85m
  const logGroup = new THREE.Group();
  logGroup.name = 'Fallen_Giant_Trunk_Span';

  const giantLog = createBeveledKonohaDrumMesh(1.18, 1.32, 10.8, p.woodTimber, p, {
    radialSegments: 16,
    subtleEdges: true,
    bevel: 0.06,
  });
  giantLog.rotation.z = Math.PI * 0.5;
  giantLog.position.set(0, 2.65, 0);
  logGroup.add(giantLog);

  // Flattened timber walkway deck & rope handrails along top of log
  const walkway = createBeveledKonohaBlockMesh(9.8, 0.26, 1.65, p.stoneLight, p, {
    subtleEdges: true,
    cornerRadius: 0.06,
    bevel: 0.025,
  });
  walkway.position.set(0, 3.85, 0);
  logGroup.add(walkway);

  for (const sz of [-1, 1]) {
    for (let i = -2; i <= 2; i++) {
      const stanchion = createBeveledKonohaBlockMesh(0.16, 1.05, 0.16, p.woodTimber, p, {
        noEdges: true,
      });
      stanchion.position.set(i * 2.1, 4.35, sz * 0.78);
      logGroup.add(stanchion);
    }

    const ropeRail = createBeveledKonohaDrumMesh(0.055, 0.055, 8.8, palettes.kumo.raikageGold, p, {
      radialSegments: 8,
      noEdges: true,
    });
    ropeRail.rotation.z = Math.PI * 0.5;
    ropeRail.position.set(0, 4.78, sz * 0.78);
    logGroup.add(ropeRail);
  }

  // Elevated gnarled Shinobi Branch-Leaping Bough rising from the fallen trunk with AAA leaf-card canopy crowns & hanging vines
  const foliageMats = getFoliageMaterials();
  const riserCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(-2.65, 3.25, -0.45),
    new THREE.Vector3(-2.52, 4.45, -0.52),
    new THREE.Vector3(-2.15, 5.58, -0.42),
    new THREE.Vector3(-1.35, 5.95, -0.45),
  ]);
  const riserTrunk = makeKonohaMesh(
    createTaperedSplineGeo(riserCurve, 0.56, 0.34, 10, 8, { fluting: 4 }),
    foliageMats.barkMossy,
    p,
    { noEdges: true, name: 'Gnarled_Riser_Limb' },
  );
  logGroup.add(riserTrunk);

  const leapingCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(-2.25, 5.45, -0.45),
    new THREE.Vector3(-0.4, 5.88, -0.36),
    new THREE.Vector3(1.65, 5.72, -0.52),
    new THREE.Vector3(3.65, 5.92, -0.42),
  ]);
  const leapingBough = makeKonohaMesh(
    createTaperedSplineGeo(leapingCurve, 0.36, 0.14, 12, 8, { fluting: 3 }),
    foliageMats.barkMossy,
    p,
    { noEdges: true, name: 'Shinobi_Leaping_Bough' },
  );
  logGroup.add(leapingBough);

  // Forked secondary branch sprouting forward from the main bough
  const forkCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(0.45, 5.82, -0.42),
    new THREE.Vector3(1.2, 6.18, 0.12),
    new THREE.Vector3(1.85, 6.26, 0.48),
  ]);
  logGroup.add(
    makeKonohaMesh(
      createTaperedSplineGeo(forkCurve, 0.2, 0.08, 6, 6),
      foliageMats.barkMossy,
      p,
      { noEdges: true, name: 'Leaping_Bough_Fork' },
    ),
  );

  for (const [idx, [fx, fy, fz, rx, ry, rz]] of ([
    [-2.25, 6.32, -0.45, 1.38, 0.88, 1.24],
    [0.95, 6.28, -0.25, 1.32, 0.84, 1.18],
    [3.42, 6.18, -0.42, 1.16, 0.78, 1.08],
  ] as const).entries()) {
    const canopyTuft = buildAAAFoliageTuftCluster({
      species: 'konohaGreen',
      rx,
      ry,
      rz,
      seed: 471 + idx * 19,
      cardsPerPuff: 6,
      name: `Leaping_Bough_Canopy_${idx}`,
    });
    canopyTuft.position.set(fx, fy, fz);
    logGroup.add(canopyTuft);
  }

  for (const [vx, vz, vl, sd] of [
    [-0.95, -0.42, 1.65, 481],
    [2.15, -0.46, 1.5, 487],
  ] as const) {
    const vine = buildAAAHangingVine({
      length: vl,
      species: 'konohaGreen',
      seed: sd,
      thickness: 0.028,
      name: `Bridge_Bough_Vine_${sd}`,
    });
    vine.position.set(vx, 5.75, vz);
    logGroup.add(vine);
  }

  // Scree pebbles grounded around the cliff abutment feet + lush mossy tuft cushions on the rock shoulders
  for (const sx of [-1, 1]) {
    const abutPebbles = buildAAAPebbleCluster({
      style: 'granite',
      count: 7,
      spread: 0.95,
      scale: 1.05,
      seed: sx < 0 ? 491 : 497,
      withGrassWisp: true,
      name: `Abutment_Base_Pebbles_${sx < 0 ? 'L' : 'R'}`,
    });
    abutPebbles.position.set(sx * 3.65, 0, 1.85);
    root.add(abutPebbles);

    const ledgeMoss = buildAAAFoliageTuftCluster({
      species: 'konohaGreen',
      rx: 0.56,
      ry: 0.2,
      rz: 0.48,
      seed: sx < 0 ? 501 : 507,
      cardsPerPuff: 4,
      name: `Abutment_Ledge_Moss_${sx < 0 ? 'L' : 'R'}`,
    });
    ledgeMoss.position.set(sx * 3.85, 3.32, 0.92);
    root.add(ledgeMoss);
  }

  root.add(logGroup);
  addExplode(explodeLayers, logGroup, 1.0);

  return { root, explodeLayers, animatedGates: [], animatedBeacons: [] };
}

/**
 * 20. Great Nation Border Arch Gate (2x1 = 12m x 6m, H 12.2m)
 * Monumental stone-and-vermilion border gatehouse with animated sliding barrier doors and summit beacon.
 */
function buildFrontierTollGate(palettes: NarutoStudioPalettes): BuiltNarutoPiece {
  const p = palettes.konoha;
  const root = new THREE.Group();
  root.name = 'Wilds_Nation_Border_Arch_Gate';
  const explodeLayers: ExplodeLayerEntry[] = [];
  const animatedGates: AnimatedGateEntry[] = [];

  // Flanking battered stone gate piers leaving a 4.2m central highway passage
  for (const sx of [-1, 1]) {
    const pier = createBeveledKonohaBlockMesh(3.4, 7.2, 4.6, p.hokageRock, p, {
      subtleEdges: true,
      cornerRadius: 0.18,
      bevel: 0.06,
    });
    pier.position.set(sx * 3.85, 3.6, 0);
    root.add(pier);

    const plinth = createBeveledKonohaBlockMesh(3.8, 1.25, 5.0, p.stoneDark, p, {
      subtleEdges: true,
      cornerRadius: 0.16,
      bevel: 0.05,
    });
    plinth.position.set(sx * 3.85, 0.625, 0);
    root.add(plinth);
  }

  // Animated Twin Sliding Iron-Bound Barrier Gates inside the 4.2m central passage
  const leftGate = new THREE.Group();
  const rightGate = new THREE.Group();
  for (const [side, grp] of [
    [-1, leftGate],
    [1, rightGate],
  ] as const) {
    const leaf = createBeveledKonohaBlockMesh(2.05, 4.6, 0.36, p.woodTimber, p, {
      subtleEdges: true,
      cornerRadius: 0.06,
      bevel: 0.025,
    });
    leaf.position.set(side * 1.04, 2.3, 0);
    grp.add(leaf);

    for (const by of [0.85, 2.3, 3.75]) {
      const strap = createBeveledKonohaBlockMesh(1.98, 0.22, 0.42, p.pipeIron, p, {
        noEdges: true,
      });
      strap.position.set(side * 1.04, by, 0);
      grp.add(strap);
    }
    root.add(grp);
  }
  animatedGates.push({ left: leftGate, right: rightGate, slideDistance: 1.85 });

  // Upper Gatehouse Gallery, Vermilion Roof & Summit Beacon
  const upperGroup = new THREE.Group();
  upperGroup.position.y = 6.95;

  const bridgeBeam = createBeveledKonohaBlockMesh(11.4, 1.35, 4.6, p.stoneDark, p, {
    subtleEdges: true,
    cornerRadius: 0.14,
    bevel: 0.05,
  });
  bridgeBeam.position.y = 0.65;
  upperGroup.add(bridgeBeam);

  const watchLoft = createBeveledKonohaBlockMesh(9.2, 2.35, 3.6, p.plasterWall, p, {
    subtleEdges: true,
    cornerRadius: 0.14,
    bevel: 0.05,
  });
  watchLoft.position.y = 2.4;
  upperGroup.add(watchLoft);

  const roof = createKonohaHippedRoof(p, 10.4, 2.55, 4.55, p.vermilionRoof, {
    overhang: 0.32,
  });
  roof.position.y = 3.5;
  upperGroup.add(roof);

  const beaconOrb = makeKonohaMesh(
    new THREE.OctahedronGeometry(0.32, 1),
    CHAKRA_CYAN_MAT,
    p,
    { subtleEdges: true },
  );
  beaconOrb.position.set(0, 5.15, 0);
  upperGroup.add(beaconOrb);

  root.add(upperGroup);
  addExplode(explodeLayers, upperGroup, 1.3);

  return { root, explodeLayers, animatedGates, animatedBeacons: [beaconOrb] };
}

/**
 * 21. Wind-Swept Meadow & Forest Trail Pack (2x1 = 12m x 6m, H 7.6m)
 * Direct recreation of Panel 1 ("TRAVERSE THE LANDS — Run through forests, climb mountains, and explore the vast in-between lands").
 */
function buildMeadowGrasslandTrail(palettes: NarutoStudioPalettes): BuiltNarutoPiece {
  const p = palettes.konoha;
  const root = new THREE.Group();
  root.name = 'Wilds_Meadow_Grassland_Trail';
  const explodeLayers: ExplodeLayerEntry[] = [];

  // Rolling green meadow earth base
  const meadowBase = createBeveledKonohaBlockMesh(11.5, 0.52, 5.5, p.foliageDeep, p, {
    subtleEdges: true,
    cornerRadius: 0.35,
    bevel: 0.06,
  });
  meadowBase.position.y = 0.26;
  root.add(meadowBase);

  // Winding ochre dirt shinobi running path cutting across the meadow
  for (const [px, pz, pw, pd, yaw] of [
    [-3.6, 0.35, 4.2, 2.1, 0.18],
    [0.0, -0.15, 4.2, 2.1, -0.15],
    [3.6, 0.25, 4.2, 2.1, 0.14],
  ] as const) {
    const trailSeg = createBeveledKonohaBlockMesh(pw, 0.18, pd, palettes.suna.sandPlaza, p, {
      subtleEdges: true,
      cornerRadius: 0.14,
      bevel: 0.03,
    });
    trailSeg.position.set(px, 0.5, pz);
    trailSeg.rotation.y = yaw;
    root.add(trailSeg);
  }

  // Twin Frontier Trees (1 Broadleaf + 1 Alpine Pine) & Mossy Outcrop Boulders
  const tree1 = buildAAABroadleafTree({
    species: 'konohaGreen',
    radius: 1.75,
    height: 4.8,
    seed: 19,
  });
  tree1.position.set(-3.4, 0.45, -1.45);
  root.add(tree1);
  addExplode(explodeLayers, tree1, 1.0);

  const tree2 = buildAAANiwakiPine({
    species: 'kumoPine',
    scale: 1.45,
    seed: 43,
  });
  tree2.position.set(3.4, 0.45, -1.35);
  root.add(tree2);
  addExplode(explodeLayers, tree2, 1.0);

  // Flowering shrubs, boulders & dense wind-swept meadow grass clusters (Panel 1!)
  for (const [bx, bz, blossoms, seed] of [
    [-1.2, -1.65, 'pink', 11],
    [1.4, 1.65, 'cream', 27],
  ] as const) {
    const bush = buildAAABush({ species: 'konohaGreen', radius: 0.65, seed, blossoms });
    bush.position.set(bx, 0.48, bz);
    root.add(bush);
  }

  for (const [rx, rz, seed] of [
    [-4.6, 1.5, 13],
    [0.2, -1.8, 29],
    [4.6, 1.4, 47],
  ] as const) {
    const rock = buildAAARock({
      rx: 0.72,
      ry: 0.52,
      rz: 0.64,
      style: 'granite',
      mat: p.hokageRock,
      inkLine: p.subtleInkLine,
      seed,
    });
    rock.position.set(rx, 0.52, rz);
    root.add(rock);
  }

  for (const [gx, gz, seed] of [
    [-4.8, -1.6, 1],
    [-2.2, 1.6, 2],
    [-0.6, 1.7, 3],
    [1.8, -1.7, 4],
    [2.8, 1.6, 5],
    [4.8, -1.5, 6],
  ] as const) {
    const grass = buildAAAGrassCluster(1.35, 'konohaGreen', seed * 11);
    grass.position.set(gx, 0.48, gz);
    root.add(grass);
  }

  for (const [px, pz, sd] of [
    [-2.1, -1.42, 61],
    [2.45, 1.38, 67],
  ] as const) {
    const pebbles = buildAAAPebbleCluster({
      style: 'river',
      count: 7,
      spread: 0.76,
      scale: 0.95,
      seed: sd,
      name: `Trail_Edge_Pebbles_${sd}`,
    });
    pebbles.position.set(px, 0.5, pz);
    root.add(pebbles);
  }

  return { root, explodeLayers, animatedGates: [], animatedBeacons: [] };
}

/**
 * 22. Chakra Teleport Pedestal & Torii Kit (1x1 = 6m x 6m, H 5.6m)
 * Compact 1x1 placement version of the Panel 4 Fast-Travel Teleport Waypoint Pedestal & Torii Arch!
 */
function buildTeleportWaypointShrineProp(palettes: NarutoStudioPalettes): BuiltNarutoPiece {
  const p = palettes.konoha;
  const root = new THREE.Group();
  root.name = 'Wilds_Chakra_Teleport_Pedestal';
  const explodeLayers: ExplodeLayerEntry[] = [];

  const dais = createBeveledKonohaDrumMesh(2.55, 2.75, 0.42, p.hokageRock, p, {
    radialSegments: 18,
    subtleEdges: true,
    bevel: 0.05,
  });
  dais.position.y = 0.21;
  root.add(dais);

  const torii = buildWildsToriiArch(palettes, 2.75, 4.8, 'Trailside_Teleport_Torii');
  torii.position.set(0, 0.36, -0.55);
  root.add(torii);
  addExplode(explodeLayers, torii, 1.0);

  const { group: pedestal, beaconMesh } = buildChakraTeleportPedestal(
    palettes,
    1.05,
    'Trailside_Chakra_Pedestal',
  );
  pedestal.position.set(0, 0.38, 0.55);
  root.add(pedestal);
  addExplode(explodeLayers, pedestal, 0.6);

  for (const sx of [-1, 1]) {
    const lantern = buildWildsStoneToroLantern(palettes, 0.92);
    lantern.position.set(sx * 1.65, 0.36, 0.85);
    root.add(lantern);

    const fern = buildAAARainforestFern(0.95, sx < 0 ? 17 : 31);
    fern.position.set(sx * 1.85, 0.36, -0.85);
    root.add(fern);
  }

  return { root, explodeLayers, animatedGates: [], animatedBeacons: [beaconMesh] };
}

/**
 * 23. Five-Biome Transition Rock & Flora Pack (2x1 = 12m x 6m, H 8.2m)
 * Blends the flora and rock formations of all 5 Great Nations across one frontier border tile!
 */
function buildBiomeBorderTransitionPack(palettes: NarutoStudioPalettes): BuiltNarutoPiece {
  const p = palettes.konoha;
  const root = new THREE.Group();
  root.name = 'Wilds_Biome_Transition_Outcrop';
  const explodeLayers: ExplodeLayerEntry[] = [];

  // Two-tone frontier terrain base (lush forest green on left blending into desert/canyon stone on right)
  const westPad = createBeveledKonohaBlockMesh(6.0, 0.48, 5.4, p.foliageDeep, p, {
    subtleEdges: true,
    cornerRadius: 0.25,
    bevel: 0.05,
  });
  westPad.position.set(-2.7, 0.24, 0);
  root.add(westPad);

  const eastPad = createBeveledKonohaBlockMesh(6.0, 0.48, 5.4, palettes.suna.sandPlaza, p, {
    subtleEdges: true,
    cornerRadius: 0.25,
    bevel: 0.05,
  });
  eastPad.position.set(2.7, 0.24, 0);
  root.add(eastPad);

  // Central stratified canyon rock border outcrop & boundary stele
  const borderCrag = createKonohaCliffCrag(p, {
    baseRadius: 1.85,
    topRadius: 1.15,
    height: 4.4,
    radialSegs: 12,
    heightSegs: 6,
    seed: 79,
    withGrassCap: false,
  });
  borderCrag.position.set(0, 0.35, -0.45);
  root.add(borderCrag);

  // 1. Konoha Sakura / Broadleaf tree (West)
  const sakura = buildAAABroadleafTree({
    species: 'sakura',
    radius: 1.55,
    height: 4.5,
    seed: 15,
  });
  sakura.position.set(-3.8, 0.42, -0.65);
  root.add(sakura);
  addExplode(explodeLayers, sakura, 0.9);

  // 2. Kumo Alpine Pine & Iwa Canyon Juniper (Center)
  const juniper = buildAAACanyonJuniper({ scale: 1.15, seed: 29 });
  juniper.position.set(-0.2, 4.5, -0.45);
  root.add(juniper);

  // 3. Suna Date Palm & Desert Agave (East)
  const palm = buildAAADatePalm({ height: 4.6, seed: 37 });
  palm.position.set(3.6, 0.42, -0.55);
  root.add(palm);
  addExplode(explodeLayers, palm, 0.9);

  const agave = buildAAADesertAgave(1.15, 41);
  agave.position.set(2.2, 0.45, 1.35);
  root.add(agave);

  // 4. Kiri Canal Reeds & Rainforest Fern (Foreground)
  const fern = buildAAARainforestFern(1.1, 53);
  fern.position.set(-2.1, 0.45, 1.35);
  root.add(fern);

  const reeds = buildAAACanalReedTussock(1.05, 67);
  reeds.position.set(-4.6, 0.45, 1.45);
  root.add(reeds);

  return { root, explodeLayers, animatedGates: [], animatedBeacons: [] };
}

/**
 * 24. Five-Village Signpost & Campfire Kit (1x1 = 6m x 6m, H 5.2m)
 * Multi-arm wooden directional signpost pointing toward Konoha, Suna, Kumo, Kiri, and Iwa
 * beside a glowing stone campfire cooking tripod, bedrolls, and supply packs.
 */
function buildShinobiCampAndSignpostKit(palettes: NarutoStudioPalettes): BuiltNarutoPiece {
  const p = palettes.konoha;
  const root = new THREE.Group();
  root.name = 'Wilds_Trail_Signpost_Camp_Kit';
  const explodeLayers: ExplodeLayerEntry[] = [];

  const pad = createBeveledKonohaDrumMesh(2.55, 2.75, 0.36, p.cobbleStreet, p, {
    radialSegments: 18,
    subtleEdges: true,
    bevel: 0.04,
  });
  pad.position.y = 0.18;
  root.add(pad);

  // Multi-Arm Five-Village Directional Signpost
  const signpostGroup = new THREE.Group();
  signpostGroup.position.set(-0.95, 0.34, -0.65);

  const postBase = createBeveledKonohaBlockMesh(0.75, 0.48, 0.75, p.stoneDark, p, {
    subtleEdges: true,
  });
  postBase.position.y = 0.24;
  signpostGroup.add(postBase);

  const postMast = createBeveledKonohaDrumMesh(0.16, 0.2, 4.4, p.woodTimber, p, {
    radialSegments: 12,
    subtleEdges: true,
  });
  postMast.position.y = 2.4;
  signpostGroup.add(postMast);

  const signColors = [
    p.vermilionRoof,
    palettes.kumo.raikageGold,
    palettes.kumo.raikageGold,
    CHAKRA_CYAN_MAT,
    palettes.iwa.terracottaRoof,
  ];
  for (let i = 0; i < 5; i++) {
    const yaw = (i / 5) * Math.PI * 2 + 0.3;
    const y = 2.35 + i * 0.44;
    const arm = createBeveledKonohaBlockMesh(1.45, 0.28, 0.14, p.woodTimber, p, {
      subtleEdges: true,
    });
    arm.position.set(Math.cos(yaw) * 0.62, y, Math.sin(yaw) * 0.62);
    arm.rotation.y = -yaw;
    signpostGroup.add(arm);

    const tipBadge = createBeveledKonohaBlockMesh(0.42, 0.22, 0.18, signColors[i], p, {
      noEdges: true,
    });
    tipBadge.position.set(Math.cos(yaw) * 1.12, y, Math.sin(yaw) * 1.12);
    tipBadge.rotation.y = -yaw;
    signpostGroup.add(tipBadge);
  }

  const postCap = createKonohaConicalRoof(p, 0.36, 0.42, p.vermilionRoof, {
    withFinial: true,
    radialSegments: 16,
  });
  postCap.position.y = 4.52;
  signpostGroup.add(postCap);

  root.add(signpostGroup);
  addExplode(explodeLayers, signpostGroup, 0.8);

  // Stone Campfire Ring, Cooking Tripod & Hanging Pot
  const fireGroup = new THREE.Group();
  fireGroup.position.set(0.85, 0.34, 0.55);

  const fireRing = createBeveledKonohaDrumMesh(0.68, 0.78, 0.26, p.stoneDark, p, {
    radialSegments: 14,
    subtleEdges: true,
    bevel: 0.04,
  });
  fireRing.position.y = 0.13;
  fireGroup.add(fireRing);

  const flame = createBeveledKonohaDrumMesh(0.08, 0.38, 0.68, p.lanternGlow, p, {
    radialSegments: 12,
    noEdges: true,
    bevel: 0.04,
  });
  flame.position.y = 0.48;
  fireGroup.add(flame);

  // 3 Angled iron tripod legs meeting at apex y = 1.65m + suspended cooking pot
  for (let l = 0; l < 3; l++) {
    const a = (l / 3) * Math.PI * 2;
    const leg = createBeveledKonohaDrumMesh(0.035, 0.045, 1.82, p.pipeIron, p, {
      radialSegments: 8,
      noEdges: true,
    });
    leg.position.set(Math.cos(a) * 0.38, 0.85, Math.sin(a) * 0.38);
    leg.rotation.order = 'YXZ';
    leg.rotation.y = -a + Math.PI * 0.5;
    leg.rotation.x = 0.42;
    fireGroup.add(leg);
  }

  const chainRod = createBeveledKonohaDrumMesh(0.03, 0.03, 0.75, p.pipeIron, p, {
    radialSegments: 8,
    noEdges: true,
  });
  chainRod.position.y = 1.25;
  fireGroup.add(chainRod);

  const pot = createBeveledKonohaDrumMesh(0.28, 0.24, 0.34, p.pipeIron, p, {
    radialSegments: 12,
    subtleEdges: true,
  });
  pot.position.y = 0.88;
  fireGroup.add(pot);

  // Rolled shinobi bedroll & wooden log seat
  const bedroll = createBeveledKonohaDrumMesh(0.24, 0.24, 1.55, p.greenRoof, p, {
    radialSegments: 12,
    subtleEdges: true,
  });
  bedroll.rotation.z = Math.PI * 0.5;
  bedroll.position.set(-0.25, 0.24, 1.15);
  fireGroup.add(bedroll);

  root.add(fireGroup);

  // Trailside boulder & shrub
  const bush = buildAAABush({ species: 'konohaGreen', radius: 0.55, seed: 31, blossoms: 'berries' });
  bush.position.set(1.25, 0.34, -1.15);
  root.add(bush);

  return { root, explodeLayers, animatedGates: [], animatedBeacons: [] };
}

/**
 * Exact 1:1 Unity real-world meter normalization for Shinobi Wilds pieces:
 * Guarantees bottom-center grounding at y = 0.00m, exact catalog heightM compliance,
 * and strict 6.0m Unity grid footprint fit.
 */
function normalizeWildsPieceToSpec(built: BuiltNarutoPiece, pieceId: WildsPieceId): BuiltNarutoPiece {
  const spec = NARUTO_PIECE_MAP[pieceId];
  if (!spec) return built;

  built.root.updateMatrixWorld(true);
  const box = new THREE.Box3().setFromObject(built.root);
  if (box.isEmpty()) return built;

  const spanX = Math.max(0.1, box.max.x - box.min.x);
  const spanZ = Math.max(0.1, box.max.z - box.min.z);
  const spanY = Math.max(0.1, box.max.y - box.min.y);

  const targetX = spec.gridW * GRID_UNIT * 0.94;
  const targetZ = spec.gridD * GRID_UNIT * 0.94;
  const scaleXZ = Math.min(1.08, targetX / spanX, targetZ / spanZ);
  const scaleY = spec.heightM / spanY;

  built.root.scale.set(scaleXZ, scaleY, scaleXZ);
  built.root.updateMatrixWorld(true);

  const scaledBox = new THREE.Box3().setFromObject(built.root);
  const centerX = (scaledBox.min.x + scaledBox.max.x) * 0.5;
  const centerZ = (scaledBox.min.z + scaledBox.max.z) * 0.5;
  const minY = scaledBox.min.y;

  for (const child of built.root.children) {
    child.position.x -= centerX / scaleXZ;
    child.position.z -= centerZ / scaleXZ;
    child.position.y -= minY / scaleY;
  }

  for (const entry of built.explodeLayers) {
    entry.baseY = entry.obj.position.y;
  }

  built.root.updateMatrixWorld(true);
  return built;
}

export function buildShinobiWildsPiece(
  pieceId: WildsPieceId,
  palettes: NarutoStudioPalettes,
): BuiltNarutoPiece {
  const expansion = buildShinobiWildsExpansionPiece(pieceId, palettes);
  if (expansion) {
    return normalizeWildsPieceToSpec(expansion, pieceId);
  }
  const envPiece = buildWildernessEnvironmentPiece(pieceId, palettes);
  if (envPiece) {
    return normalizeWildsPieceToSpec(envPiece, pieceId);
  }
  const structOrPoi = buildWildernessStructureOrPoiPiece(pieceId, palettes);
  if (structOrPoi) {
    return normalizeWildsPieceToSpec(structOrPoi, pieceId);
  }
  const wildlifePiece = buildWildernessWildlifeOrPropPiece(pieceId, palettes);
  if (wildlifePiece) {
    return normalizeWildsPieceToSpec(wildlifePiece, pieceId);
  }
  let built: BuiltNarutoPiece;
  switch (pieceId) {
    case 'wildsFiveNationsCrossroads':
      built = buildFiveNationsCrossroads(palettes);
      break;
    case 'wildsValleyOfTheEndWaterfall':
      built = buildValleyOfTheEndWaterfall(palettes);
      break;
    case 'wildsHiddenToriiTeleportShrine':
      built = buildHiddenToriiTeleportShrine(palettes);
      break;
    case 'wildsSummonMountWaystation':
      built = buildSummonMountWaystation(palettes);
      break;
    case 'wildsGlideLaunchCliff':
      built = buildGlideLaunchCliff(palettes);
      break;
    case 'wildsChakraDashGrappleCrag':
      built = buildChakraDashGrappleCrag(palettes);
      break;
    case 'wildsSwitchbackMountainPass':
      built = buildSwitchbackMountainPass(palettes);
      break;
    case 'wildsRiverRapidsBasin':
      built = buildRiverRapidsBasin(palettes);
      break;
    case 'wildsWayfarerCampRest':
      built = buildWayfarerCampRest(palettes);
      break;
    case 'wildsForestLookoutHermitage':
      built = buildForestLookoutHermitage(palettes);
      break;
    case 'wildsBorderNomadHomestead':
      built = buildBorderNomadHomestead(palettes);
      break;
    case 'wildsHighwayTeaHouse':
      built = buildHighwayTeaHouse(palettes);
      break;
    case 'wildsCaravanSupplyOutpost':
      built = buildCaravanSupplyOutpost(palettes);
      break;
    case 'wildsSummonMountStables':
      built = buildSummonMountStables(palettes);
      break;
    case 'wildsRidgeWatchtowerRuins':
      built = buildRidgeWatchtowerRuins(palettes);
      break;
    case 'wildsBorderCheckpointFort':
      built = buildBorderCheckpointFort(palettes);
      break;
    case 'wildsBountyExchangePost':
      built = buildBountyExchangePost(palettes);
      break;
    case 'wildsCanyonViaductBridge':
      built = buildCanyonViaductBridge(palettes);
      break;
    case 'wildsGreatTreeTrunkBridge':
      built = buildGreatTreeTrunkBridge(palettes);
      break;
    case 'wildsFrontierTollGate':
      built = buildFrontierTollGate(palettes);
      break;
    case 'wildsMeadowGrasslandTrail':
      built = buildMeadowGrasslandTrail(palettes);
      break;
    case 'wildsTeleportWaypointShrineProp':
      built = buildTeleportWaypointShrineProp(palettes);
      break;
    case 'wildsBiomeBorderTransitionPack':
      built = buildBiomeBorderTransitionPack(palettes);
      break;
    default:
      built = buildShinobiCampAndSignpostKit(palettes);
      break;
  }
  return normalizeWildsPieceToSpec(built, pieceId);
}
