import * as THREE from 'three';
import { WildsPieceId } from './narutoKitSpecs';
import { BuiltNarutoPiece, ExplodeLayerEntry } from './buildHiddenCloudPieces';
import { NarutoStudioPalettes } from './buildNarutoPiece';
import { KonohaMaterialPalette } from './konohaMaterials';
import {
  createBeveledKonohaBlockMesh,
  createBeveledKonohaDrumMesh,
  createChiseledRockMesh,
  createFittedGrassCapMesh,
  createKonohaCliffCrag,
  createKonohaHipRoof,
  createKonohaLantern,
  makeKonohaMesh,
  normalizeKonohaUVs,
} from './konohaGeometryHelpers';
import {
  buildAAABambooStalk,
  buildAAABroadleafTree,
  buildAAABush,
  buildAAACanalReedTussock,
  buildAAACanyonJuniper,
  buildAAADeadwoodTree,
  buildAAAFoliageTuftCluster,
  buildAAAGrassCluster,
  buildAAAHangingVine,
  buildAAALilyPadWithLotus,
  buildAAANiwakiPine,
  buildAAAPebbleCluster,
  buildAAARainforestFern,
  buildAAARock,
  createTaperedSplineGeo,
  getFoliageMaterials,
} from './narutoFoliageEngine';

const WATERFALL_FOAM_MAT = new THREE.MeshStandardMaterial({
  color: 0xe6f8ff,
  emissive: 0x38bdf8,
  emissiveIntensity: 0.22,
  roughness: 0.22,
  metalness: 0.05,
});

const SHALLOW_WATER_MAT = new THREE.MeshStandardMaterial({
  color: 0x56bce3,
  roughness: 0.18,
  metalness: 0.08,
});

const DEEP_WATER_MAT = new THREE.MeshStandardMaterial({
  color: 0x2f88b8,
  roughness: 0.2,
  metalness: 0.1,
});

const MUSHROOM_RED_MAT = new THREE.MeshStandardMaterial({
  color: 0xd9483b,
  roughness: 0.55,
  metalness: 0.04,
});

const MUSHROOM_CREAM_MAT = new THREE.MeshStandardMaterial({
  color: 0xf4ead5,
  roughness: 0.72,
  metalness: 0.02,
});

const BLOSSOM_PETAL_MAT = new THREE.MeshStandardMaterial({
  color: 0xf7b2c4,
  roughness: 0.65,
  metalness: 0.02,
});

const DIRT_ROAD_MAT = new THREE.MeshStandardMaterial({
  color: 0xd9bf93,
  roughness: 0.85,
  metalness: 0.02,
});

const WOOD_LIGHT_MAT = new THREE.MeshStandardMaterial({
  color: 0xb67f4c,
  roughness: 0.78,
  metalness: 0.04,
});

const GOLD_ROPE_MAT = new THREE.MeshStandardMaterial({
  color: 0xd8a852,
  roughness: 0.65,
  metalness: 0.12,
});

function addExplode(list: ExplodeLayerEntry[], obj: THREE.Object3D, lift: number): void {
  list.push({ obj, baseY: obj.position.y, lift });
}

function makeCliffCrag(
  palette: KonohaMaterialPalette,
  baseRadius: number,
  height: number,
  seed: number,
  withGrassCap = true,
  topRatio = 0.72,
): THREE.Group {
  return createKonohaCliffCrag(palette, {
    baseRadius,
    topRadius: baseRadius * topRatio,
    height,
    seed,
    withGrassCap,
  });
}

function buildHangingCliffVineStrand(
  _palette: KonohaMaterialPalette,
  length: number,
  seed: number,
): THREE.Group {
  return buildAAAHangingVine({
    length,
    species: 'konohaGreen',
    seed,
    thickness: 0.032,
    withSideTendril: length >= 1.5,
    name: 'Cliff_Hanging_Vine',
  });
}

function createCurvedRibbonMesh(
  pointsXZ: ReadonlyArray<readonly [number, number]>,
  halfWidth: number,
  depth: number,
  mat: THREE.Material,
  p: KonohaMaterialPalette,
  opts?: { segments?: number; bevel?: number; noEdges?: boolean },
): THREE.Mesh {
  const segments = opts?.segments ?? 24;
  const bevel = Math.min(opts?.bevel ?? 0.04, depth * 0.25);
  const curve = new THREE.SplineCurve(pointsXZ.map(([x, z]) => new THREE.Vector2(x, z)));
  const leftPts: THREE.Vector2[] = [];
  const rightPts: THREE.Vector2[] = [];

  for (let i = 0; i <= segments; i++) {
    const u = i / segments;
    const pt = curve.getPoint(u);
    const tan = curve.getTangent(u).normalize();
    const nx = -tan.y;
    const nz = tan.x;
    // Flip Z -> -Y so rotateX(-PI/2) maps (X, Y_shape, Z_extrude) -> (X, Z_extrude, -Y_shape) = (x, y, z)
    leftPts.push(new THREE.Vector2(pt.x + nx * halfWidth, -(pt.y + nz * halfWidth)));
    rightPts.push(new THREE.Vector2(pt.x - nx * halfWidth, -(pt.y - nz * halfWidth)));
  }

  const shape = new THREE.Shape();
  shape.moveTo(leftPts[0].x, leftPts[0].y);
  for (let i = 1; i < leftPts.length; i++) {
    shape.lineTo(leftPts[i].x, leftPts[i].y);
  }
  for (let i = rightPts.length - 1; i >= 0; i--) {
    shape.lineTo(rightPts[i].x, rightPts[i].y);
  }
  shape.closePath();

  const innerDepth = Math.max(0.03, depth - bevel * 2);
  const geo = new THREE.ExtrudeGeometry(shape, {
    depth: innerDepth,
    bevelEnabled: bevel > 0.004,
    bevelThickness: bevel,
    bevelSize: bevel,
    bevelSegments: 2,
    curveSegments: 8,
  });
  geo.rotateX(-Math.PI * 0.5);
  geo.translate(0, bevel, 0);
  geo.computeVertexNormals();
  normalizeKonohaUVs(geo, 0.25);

  return makeKonohaMesh(geo, mat, p, {
    subtleEdges: !opts?.noEdges,
    noEdges: opts?.noEdges,
  });
}

function buildArrowSignPlankMesh(
  length: number,
  height: number,
  thickness: number,
  mat: THREE.Material,
  p: KonohaMaterialPalette,
): THREE.Mesh {
  const hw = length * 0.5;
  const hh = height * 0.5;
  const shape = new THREE.Shape();
  shape.moveTo(-hw, -hh);
  shape.lineTo(hw * 0.52, -hh);
  shape.lineTo(hw, 0);
  shape.lineTo(hw * 0.52, hh);
  shape.lineTo(-hw, hh);
  shape.closePath();

  const innerT = Math.max(0.03, thickness - 0.03);
  const geo = new THREE.ExtrudeGeometry(shape, {
    depth: innerT,
    bevelEnabled: true,
    bevelThickness: 0.015,
    bevelSize: 0.015,
    bevelSegments: 1,
  });
  geo.translate(0, 0, -innerT * 0.5);
  geo.computeVertexNormals();
  normalizeKonohaUVs(geo, 0.3);

  return makeKonohaMesh(geo, mat, p, { subtleEdges: true });
}

function buildStylizedToadstoolCluster(
  palettes: NarutoStudioPalettes,
  scale = 1.0,
): THREE.Group {
  const p = palettes.konoha;
  const g = new THREE.Group();
  g.name = 'Wilds_Toadstool_Cluster';

  const specs = [
    { x: 0, z: 0, h: 0.52 * scale, r: 0.28 * scale },
    { x: 0.26 * scale, z: 0.14 * scale, h: 0.36 * scale, r: 0.2 * scale },
    { x: -0.22 * scale, z: 0.18 * scale, h: 0.28 * scale, r: 0.16 * scale },
  ];
  for (const s of specs) {
    const stem = createBeveledKonohaDrumMesh(s.r * 0.34, s.r * 0.46, s.h, MUSHROOM_CREAM_MAT, p, {
      radialSegments: 10,
      noEdges: true,
      bevel: 0.02,
    });
    stem.position.set(s.x, s.h * 0.5, s.z);
    g.add(stem);

    const cap = createBeveledKonohaDrumMesh(s.r * 0.35, s.r, s.r * 0.72, MUSHROOM_RED_MAT, p, {
      radialSegments: 12,
      subtleEdges: true,
      bevel: 0.04,
    });
    cap.position.set(s.x, s.h + s.r * 0.22, s.z);
    g.add(cap);

    for (let i = 0; i < 3; i++) {
      const a = (i / 3) * Math.PI * 2 + 0.4;
      const spot = createBeveledKonohaDrumMesh(
        s.r * 0.16,
        s.r * 0.18,
        0.06 * scale,
        MUSHROOM_CREAM_MAT,
        p,
        { radialSegments: 8, noEdges: true },
      );
      spot.position.set(
        s.x + Math.cos(a) * s.r * 0.48,
        s.h + s.r * 0.5,
        s.z + Math.sin(a) * s.r * 0.48,
      );
      g.add(spot);
    }
  }
  return g;
}

function buildMiniToriiGate(
  palettes: NarutoStudioPalettes,
  span = 2.8,
  height = 4.2,
): THREE.Group {
  const p = palettes.konoha;
  const g = new THREE.Group();
  g.name = 'Wilds_Torii_Gate';
  const colR = Math.max(0.15, span * 0.07);
  const colH = height * 0.88;

  for (const sx of [-1, 1]) {
    const x = sx * span * 0.5;
    const plinth = createBeveledKonohaDrumMesh(colR * 1.45, colR * 1.65, 0.42, p.stoneDark, p, {
      radialSegments: 12,
      subtleEdges: true,
    });
    plinth.position.set(x, 0.21, 0);
    g.add(plinth);

    const post = createBeveledKonohaDrumMesh(colR * 0.9, colR * 1.05, colH, p.vermilionRoof, p, {
      radialSegments: 14,
      subtleEdges: true,
    });
    post.position.set(x, 0.36 + colH * 0.5, 0);
    g.add(post);
  }

  const nuki = createBeveledKonohaBlockMesh(span + colR * 3.8, 0.26, colR * 1.25, p.vermilionRoof, p, {
    bevel: 0.03,
    subtleEdges: true,
  });
  nuki.position.set(0, height * 0.76, 0);
  g.add(nuki);

  const shimaki = createBeveledKonohaBlockMesh(span + colR * 4.4, 0.24, colR * 1.5, p.woodTimber, p, {
    bevel: 0.03,
    subtleEdges: true,
  });
  shimaki.position.set(0, height * 0.91, 0);
  g.add(shimaki);

  const kasagi = createBeveledKonohaBlockMesh(span + colR * 5.2, 0.28, colR * 1.85, p.vermilionRoof, p, {
    bevel: 0.04,
    subtleEdges: true,
  });
  kasagi.position.set(0, height * 0.97, 0);
  g.add(kasagi);

  const gakuzuka = createBeveledKonohaBlockMesh(colR * 1.4, height * 0.2, colR * 1.2, GOLD_ROPE_MAT, p, {
    bevel: 0.02,
    subtleEdges: true,
  });
  gakuzuka.position.set(0, height * 0.84, 0);
  g.add(gakuzuka);

  return g;
}

// ============================================================================
// CATEGORY 1 — FORESTS & VEGETATION (5 NEW PIECES)
// ============================================================================

/**
 * Wilds_39: Twisted Ancient Banyan & Broadleaf Canopy (2x2 · H 10.6m)
 */
function buildAncientTwistedBanyanTree(palettes: NarutoStudioPalettes): BuiltNarutoPiece {
  const p = palettes.konoha;
  const root = new THREE.Group();
  root.name = 'Wilds_39_Ancient_Twisted_Banyan_Tree';
  const explodeLayers: ExplodeLayerEntry[] = [];

  const baseTurf = createBeveledKonohaDrumMesh(5.3, 5.65, 0.52, p.foliageBright, p, {
    radialSegments: 22,
    bevel: 0.1,
    subtleEdges: true,
  });
  baseTurf.position.y = 0.26;
  root.add(baseTurf);

  const rootMound = createBeveledKonohaDrumMesh(3.4, 4.1, 0.65, p.foliageDeep, p, {
    radialSegments: 18,
    bevel: 0.12,
    subtleEdges: true,
  });
  rootMound.position.y = 0.58;
  root.add(rootMound);

  // Sculpted sinuous arching banyan buttress roots & deeply fluted mossy hollow trunk (ZERO boxy blocks!)
  const foliageMats = getFoliageMaterials();
  const rootGroup = new THREE.Group();
  rootGroup.name = 'Ancient_Buttress_Roots';

  const banyanBaseCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(0, 0.44, 0),
    new THREE.Vector3(0.08, 1.32, -0.05),
    new THREE.Vector3(-0.06, 2.25, 0.04),
    new THREE.Vector3(0, 3.05, 0),
  ]);
  const banyanBase = makeKonohaMesh(
    createTaperedSplineGeo(banyanBaseCurve, 1.18, 0.72, 10, 12, { rootFlare: true, fluting: 6 }),
    foliageMats.barkMossy,
    p,
    { noEdges: true, name: 'Banyan_Fluted_Base_Trunk' },
  );
  rootGroup.add(banyanBase);

  for (let i = 0; i < 6; i++) {
    const a = (i / 6) * Math.PI * 2 + 0.22;
    const midLift = 1.15 + (i % 2) * 0.32;
    const reach = 2.65 + (i % 3) * 0.28;
    const rCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(Math.cos(a) * 0.52, 2.15, Math.sin(a) * 0.52),
      new THREE.Vector3(Math.cos(a) * reach * 0.45, midLift, Math.sin(a) * reach * 0.45),
      new THREE.Vector3(Math.cos(a) * reach * 0.78, 0.68, Math.sin(a) * reach * 0.78),
      new THREE.Vector3(Math.cos(a) * reach, 0.46, Math.sin(a) * reach),
    ]);
    const buttress = makeKonohaMesh(
      createTaperedSplineGeo(rCurve, 0.44, 0.12, 8, 7),
      foliageMats.barkMossy,
      p,
      { noEdges: true, name: `Banyan_Sinuous_Buttress_${i}` },
    );
    rootGroup.add(buttress);
  }
  root.add(rootGroup);

  // Giant ancient broadleaf canopy & companion broadleaf trees
  const canopyGroup = new THREE.Group();
  canopyGroup.name = 'Banyan_Canopy_And_Vines';

  const giantBanyan = buildAAABroadleafTree({
    species: 'konohaGreen',
    radius: 2.1,
    height: 7.4,
    seed: 401,
    highDetail: true,
  });
  giantBanyan.position.set(0, 0.55, 0);
  canopyGroup.add(giantBanyan);

  // Sweeping arched upper canopy crown seated snugly into the banyan crown for a natural Shippuden dome silhouette
  const banyanDome = buildAAAFoliageTuftCluster({
    species: 'konohaGreen',
    rx: 1.65,
    ry: 0.72,
    rz: 1.55,
    seed: 409,
    cardsPerPuff: 6,
    name: 'Banyan_Upper_Dome_Crown',
  });
  banyanDome.position.set(0.06, 7.55, -0.04);
  canopyGroup.add(banyanDome);

  const companionBroadleaf = buildAAABroadleafTree({
    species: 'konohaGreen',
    radius: 1.35,
    height: 4.8,
    seed: 402,
  });
  companionBroadleaf.position.set(-2.65, 0.45, -1.85);
  canopyGroup.add(companionBroadleaf);

  const sapling = buildAAABroadleafTree({
    species: 'konohaGreen',
    radius: 0.78,
    height: 2.8,
    seed: 403,
  });
  sapling.position.set(2.75, 0.45, 1.95);
  canopyGroup.add(sapling);

  // Graceful sinuous hanging banyan liana vine curtains draping from outer canopy boughs
  for (const [idx, [vx, vz, vh]] of ([
    [-1.45, 1.25, 2.35],
    [1.55, 1.15, 2.2],
    [1.55, -1.25, 2.45],
    [-1.35, -1.35, 2.15],
  ] as const).entries()) {
    const vine = buildAAAHangingVine({
      length: vh,
      species: 'konohaGreen',
      seed: 411 + idx * 17,
      thickness: 0.036,
      withSideTendril: true,
      name: `Banyan_Hanging_Vine_${idx}`,
    });
    vine.position.set(vx, 5.45, vz);
    canopyGroup.add(vine);
  }

  addExplode(explodeLayers, canopyGroup, 1.6);
  root.add(canopyGroup);

  // Mossy root boulders, ferns, bushes, pebble clusters & toadstool clusters
  for (const [bx, bz, r, s] of [
    [-2.85, 2.1, 0.85, 41],
    [2.95, -2.0, 0.78, 42],
    [0.4, 3.1, 0.68, 43],
  ] as const) {
    const bush = buildAAABush({ species: 'konohaGreen', radius: r, seed: s, blossoms: 'cream' });
    bush.position.set(bx, 0.48, bz);
    root.add(bush);
  }

  const mush1 = buildStylizedToadstoolCluster(palettes, 1.15);
  mush1.position.set(1.85, 0.52, 0.85);
  root.add(mush1);

  const fern1 = buildAAARainforestFern(1.2, 44);
  fern1.position.set(-1.95, 0.52, 0.95);
  root.add(fern1);

  const rock1 = buildAAARock({ rx: 0.95, ry: 0.65, rz: 0.82, style: 'granite', withMossCap: true, seed: 45 });
  rock1.position.set(-2.2, 0.52, -0.2);
  root.add(rock1);

  const rootPebbles = buildAAAPebbleCluster({
    style: 'river',
    count: 8,
    spread: 0.95,
    scale: 1.15,
    seed: 46,
    withGrassWisp: true,
    name: 'Banyan_Root_Pebbles',
  });
  rootPebbles.position.set(1.25, 0.5, 2.25);
  root.add(rootPebbles);

  return { root, explodeLayers, animatedGates: [], animatedBeacons: [] };
}

/**
 * Wilds_40: Cherry Blossom & Tall Thin Sapling Grove (2x1 · H 8.8m)
 */
function buildSakuraBlossomWoods(palettes: NarutoStudioPalettes): BuiltNarutoPiece {
  const p = palettes.konoha;
  const root = new THREE.Group();
  root.name = 'Wilds_40_Sakura_Blossom_And_Sapling_Grove';
  const explodeLayers: ExplodeLayerEntry[] = [];

  const base = createBeveledKonohaBlockMesh(11.2, 0.46, 5.4, p.foliageBright, p, {
    bevel: 0.1,
    cornerRadius: 0.45,
    subtleEdges: true,
  });
  base.position.y = 0.23;
  root.add(base);

  // Fallen pink sakura petal drifts on the turf
  for (const [px, pz, r] of [
    [-2.6, 0.4, 1.45],
    [2.4, -0.3, 1.35],
    [0.1, 0.6, 1.1],
  ] as const) {
    const drift = createBeveledKonohaDrumMesh(r * 0.92, r, 0.12, BLOSSOM_PETAL_MAT, p, {
      radialSegments: 14,
      noEdges: true,
    });
    drift.position.set(px, 0.48, pz);
    root.add(drift);
  }

  const treesGroup = new THREE.Group();
  treesGroup.name = 'Sakura_And_Thin_Woodland_Trees';

  const mainSakura = buildAAABroadleafTree({
    species: 'sakura',
    radius: 1.75,
    height: 6.2,
    seed: 501,
    highDetail: true,
  });
  mainSakura.position.set(-2.75, 0.42, -0.15);
  treesGroup.add(mainSakura);

  const secondSakura = buildAAABroadleafTree({
    species: 'sakura',
    radius: 1.45,
    height: 5.2,
    seed: 502,
  });
  secondSakura.position.set(2.85, 0.42, 0.25);
  treesGroup.add(secondSakura);

  // Tall thin woodland tree & young saplings in center
  const tallThinTree = buildAAABroadleafTree({
    species: 'konohaGreen',
    radius: 0.95,
    height: 6.4,
    seed: 503,
  });
  tallThinTree.position.set(0.15, 0.42, -0.65);
  treesGroup.add(tallThinTree);

  const saplingLeft = buildAAABroadleafTree({
    species: 'konohaGreen',
    radius: 0.72,
    height: 2.6,
    seed: 504,
  });
  saplingLeft.position.set(-0.95, 0.42, 1.15);
  treesGroup.add(saplingLeft);

  const saplingRight = buildAAABroadleafTree({
    species: 'sakura',
    radius: 0.78,
    height: 2.8,
    seed: 505,
  });
  saplingRight.position.set(1.25, 0.42, 1.05);
  treesGroup.add(saplingRight);

  addExplode(explodeLayers, treesGroup, 1.4);
  root.add(treesGroup);

  // Flowering bushes & wildflower patches
  for (const [bx, bz, r, bl, s] of [
    [-4.2, 1.3, 0.72, 'pink', 51],
    [0.0, 1.45, 0.65, 'cream', 52],
    [4.1, -1.2, 0.75, 'pink', 53],
  ] as const) {
    const bush = buildAAABush({ species: 'konohaGreen', radius: r, seed: s, blossoms: bl });
    bush.position.set(bx, 0.44, bz);
    root.add(bush);
  }

  for (const [gx, gz, s] of [
    [-1.6, -1.2, 54],
    [1.6, -1.1, 55],
    [-3.6, -1.3, 56],
    [3.7, 1.3, 57],
  ] as const) {
    const grass = buildAAAGrassCluster(1.25, 'konohaGreen', s);
    grass.position.set(gx, 0.44, gz);
    root.add(grass);
  }

  for (const [px, pz, s] of [
    [-2.1, 1.65, 58],
    [2.3, -1.55, 59],
  ] as const) {
    const pebbles = buildAAAPebbleCluster({
      style: 'river',
      count: 7,
      spread: 0.78,
      scale: 1.05,
      seed: s,
      name: `Sakura_Grove_Pebbles_${s}`,
    });
    pebbles.position.set(px, 0.45, pz);
    root.add(pebbles);
  }

  return { root, explodeLayers, animatedGates: [], animatedBeacons: [] };
}

/**
 * Wilds_41: Hollow Trunk, Deadwood & Fallen Log Clearing (2x1 · H 7.4m)
 */
function buildHollowDeadwoodLogPack(palettes: NarutoStudioPalettes): BuiltNarutoPiece {
  const p = palettes.konoha;
  const root = new THREE.Group();
  root.name = 'Wilds_41_Hollow_Deadwood_And_Fallen_Log';
  const explodeLayers: ExplodeLayerEntry[] = [];

  const base = createBeveledKonohaBlockMesh(11.2, 0.46, 5.4, p.foliageBright, p, {
    bevel: 0.1,
    cornerRadius: 0.42,
    subtleEdges: true,
  });
  base.position.y = 0.23;
  root.add(base);

  // Sculpted gnarled weathered deadwood tree (fluted spline trunk, sinuous roots & crooked forked limbs!)
  const foliageMats = getFoliageMaterials();
  const deadTree = buildAAADeadwoodTree({
    height: 6.2,
    baseRadius: 0.56,
    seed: 63,
    withMossAccents: true,
    name: 'Weathered_Dead_Tree',
  });
  deadTree.position.set(-3.1, 0.44, -0.2);
  addExplode(explodeLayers, deadTree, 1.2);
  root.add(deadTree);

  // Hollow mossy ancient tree stump with sinuous gnarled buttress roots & organic leaf-card moss rim
  const hollowStump = new THREE.Group();
  hollowStump.name = 'Hollow_Mossy_Stump';
  const stumpCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(0.15, 0.44, -0.45),
    new THREE.Vector3(0.2, 1.25, -0.42),
    new THREE.Vector3(0.14, 2.08, -0.46),
  ]);
  const stumpOuter = makeKonohaMesh(
    createTaperedSplineGeo(stumpCurve, 1.15, 0.88, 8, 12, { rootFlare: true, fluting: 6 }),
    foliageMats.barkMossy,
    p,
    { noEdges: true, name: 'Hollow_Stump_Outer' },
  );
  hollowStump.add(stumpOuter);

  // Recessed dark hollow mouth nestled cleanly inside the sculpted fluted bark rim
  const stumpHollow = createBeveledKonohaDrumMesh(0.46, 0.34, 0.34, p.pipeIron, p, {
    radialSegments: 14,
    noEdges: true,
    name: 'Hollow_Stump_Cavity',
  });
  stumpHollow.position.set(0.14, 1.94, -0.46);
  hollowStump.add(stumpHollow);

  const stumpMossCap = buildAAAFoliageTuftCluster({
    species: 'konohaGreen',
    rx: 0.72,
    ry: 0.28,
    rz: 0.68,
    seed: 64,
    cardsPerPuff: 4,
    name: 'Stump_Moss_Crown',
  });
  stumpMossCap.position.set(0.52, 2.02, -0.15);
  hollowStump.add(stumpMossCap);

  for (let i = 0; i < 5; i++) {
    const a = (i / 5) * Math.PI * 2 + 0.18;
    const rc = new THREE.CatmullRomCurve3([
      new THREE.Vector3(0.15 + Math.cos(a) * 0.72, 1.02, -0.45 + Math.sin(a) * 0.72),
      new THREE.Vector3(0.15 + Math.cos(a) * 1.25, 0.64, -0.45 + Math.sin(a) * 1.25),
      new THREE.Vector3(0.15 + Math.cos(a) * 1.68, 0.45, -0.45 + Math.sin(a) * 1.68),
    ]);
    const rootSpur = makeKonohaMesh(
      createTaperedSplineGeo(rc, 0.34, 0.1, 6, 6),
      foliageMats.barkMossy,
      p,
      { noEdges: true, name: `Stump_Gnarled_Root_${i}` },
    );
    hollowStump.add(rootSpur);
  }
  root.add(hollowStump);

  // Curved gnarled fallen mossy log with painterly foliage tufts (ZERO rectangular moss blocks!)
  const fallenLog = new THREE.Group();
  fallenLog.name = 'Fallen_Mossy_Log';
  const logCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(1.18, 0.78, 0.25),
    new THREE.Vector3(2.32, 0.88, 0.56),
    new THREE.Vector3(3.52, 0.84, 0.72),
    new THREE.Vector3(4.58, 0.76, 0.94),
  ]);
  const logBody = makeKonohaMesh(
    createTaperedSplineGeo(logCurve, 0.58, 0.44, 10, 10, { fluting: 4 }),
    foliageMats.barkMossy,
    p,
    { noEdges: true, name: 'Fallen_Curved_Log' },
  );
  fallenLog.add(logBody);

  for (const [lt, rad, sd] of [
    [0.32, 0.56, 65],
    [0.68, 0.48, 66],
  ] as const) {
    const pt = logCurve.getPoint(lt);
    const mossTuft = buildAAAFoliageTuftCluster({
      species: 'konohaGreen',
      rx: rad,
      ry: 0.24,
      rz: rad * 0.86,
      seed: sd,
      cardsPerPuff: 4,
      name: `Fallen_Log_Moss_${sd}`,
    });
    mossTuft.position.set(pt.x, pt.y + 0.44, pt.z);
    fallenLog.add(mossTuft);
  }
  root.add(fallenLog);

  // Toadstools, ferns, rocks, pebbles & shrubs
  const mush = buildStylizedToadstoolCluster(palettes, 1.2);
  mush.position.set(1.65, 0.45, -1.1);
  root.add(mush);

  const fern1 = buildAAARainforestFern(1.25, 61);
  fern1.position.set(-1.35, 0.45, 1.15);
  root.add(fern1);

  const bush1 = buildAAABush({ species: 'konohaGreen', radius: 0.75, seed: 62, blossoms: 'berries' });
  bush1.position.set(4.1, 0.45, -1.25);
  root.add(bush1);

  const logPebbles = buildAAAPebbleCluster({
    style: 'river',
    count: 8,
    spread: 0.92,
    scale: 1.1,
    seed: 67,
    withGrassWisp: true,
    name: 'Deadwood_Glade_Pebbles',
  });
  logPebbles.position.set(0.35, 0.45, 1.55);
  root.add(logPebbles);

  return { root, explodeLayers, animatedGates: [], animatedBeacons: [] };
}

/**
 * Wilds_42: Dense Bamboo Stalks & Underbrush Cluster (1x1 · H 8.6m)
 */
function buildDenseBambooStalkGrove(palettes: NarutoStudioPalettes): BuiltNarutoPiece {
  const p = palettes.konoha;
  const root = new THREE.Group();
  root.name = 'Wilds_42_Dense_Bamboo_Stalk_Grove';
  const explodeLayers: ExplodeLayerEntry[] = [];

  const base = createBeveledKonohaDrumMesh(2.65, 2.85, 0.48, p.foliageBright, p, {
    radialSegments: 18,
    bevel: 0.08,
    subtleEdges: true,
  });
  base.position.y = 0.24;
  root.add(base);

  const bambooGroup = new THREE.Group();
  bambooGroup.name = 'Bamboo_Culm_Cluster';
  const culmSpecs = [
    { x: -0.85, z: -0.65, h: 7.8, r: 0.14, bx: -0.35, bz: -0.25, s: 71 },
    { x: -0.25, z: -0.85, h: 8.2, r: 0.15, bx: -0.15, bz: -0.35, s: 72 },
    { x: 0.55, z: -0.7, h: 7.4, r: 0.13, bx: 0.28, bz: -0.22, s: 73 },
    { x: 0.95, z: -0.1, h: 7.9, r: 0.14, bx: 0.35, bz: 0.12, s: 74 },
    { x: -0.95, z: 0.25, h: 7.1, r: 0.13, bx: -0.32, bz: 0.25, s: 75 },
    { x: 0.0, z: 0.1, h: 8.3, r: 0.15, bx: 0.1, bz: 0.18, s: 76 },
    { x: -0.45, z: 0.85, h: 6.8, r: 0.12, bx: -0.22, bz: 0.35, s: 77 },
    { x: 0.65, z: 0.75, h: 7.2, r: 0.13, bx: 0.28, bz: 0.32, s: 78 },
  ];
  for (const c of culmSpecs) {
    const stalk = buildAAABambooStalk({
      height: c.h,
      radius: c.r,
      bendX: c.bx,
      bendZ: c.bz,
      seed: c.s,
    });
    stalk.position.set(c.x, 0.42, c.z);
    bambooGroup.add(stalk);
  }

  // Young tapered bamboo shoots at the base
  for (const [sx, sz, sh] of [
    [-1.25, -0.1, 0.95],
    [1.2, 0.35, 0.85],
    [0.15, -1.25, 1.05],
  ] as const) {
    const shoot = createBeveledKonohaDrumMesh(0.06, 0.22, sh, p.foliageBright, p, {
      radialSegments: 10,
      subtleEdges: true,
    });
    shoot.position.set(sx, 0.42 + sh * 0.5, sz);
    bambooGroup.add(shoot);
  }

  addExplode(explodeLayers, bambooGroup, 1.5);
  root.add(bambooGroup);

  const rock = buildAAARock({ rx: 0.85, ry: 0.58, rz: 0.72, style: 'river', withMossCap: true, seed: 79 });
  rock.position.set(-1.35, 0.45, 1.1);
  root.add(rock);

  const fern = buildAAARainforestFern(1.15, 80);
  fern.position.set(1.25, 0.45, -1.1);
  root.add(fern);

  return { root, explodeLayers, animatedGates: [], animatedBeacons: [] };
}

/**
 * Wilds_43: Wildflower, Fern, Vine & Mushroom Flora Pack (1x1 · H 4.6m)
 */
function buildForestUndergrowthFloraPack(palettes: NarutoStudioPalettes): BuiltNarutoPiece {
  const p = palettes.konoha;
  const root = new THREE.Group();
  root.name = 'Wilds_43_Undergrowth_Flora_And_Vine_Trellis';
  const explodeLayers: ExplodeLayerEntry[] = [];

  const base = createBeveledKonohaBlockMesh(5.4, 0.44, 5.4, p.foliageBright, p, {
    bevel: 0.08,
    cornerRadius: 0.38,
    subtleEdges: true,
  });
  base.position.y = 0.22;
  root.add(base);

  // Wooden vine trellis beam with hanging vine curtains (matching middle-right of reference sheet)
  const trellis = new THREE.Group();
  trellis.name = 'Timber_Hanging_Vine_Frame';
  for (const sx of [-1.45, 1.45]) {
    const post = createBeveledKonohaDrumMesh(0.15, 0.18, 3.8, p.woodTimber, p, {
      radialSegments: 12,
      subtleEdges: true,
    });
    post.position.set(sx, 2.2, -1.35);
    trellis.add(post);
  }
  const crossBeam = createBeveledKonohaBlockMesh(3.4, 0.26, 0.28, p.woodTimber, p, {
    bevel: 0.03,
    subtleEdges: true,
  });
  crossBeam.position.set(0, 4.05, -1.35);
  trellis.add(crossBeam);

  for (let i = -3; i <= 3; i++) {
    const vLen = 1.6 + ((Math.abs(i) * 37) % 10) * 0.14;
    const vine = buildAAAHangingVine({
      length: vLen,
      species: 'konohaGreen',
      seed: 91 + (i + 3) * 13,
      thickness: 0.028,
      withSideTendril: i % 2 === 0,
      name: `Trellis_Hanging_Vine_${i + 3}`,
    });
    vine.position.set(i * 0.42, 4.02, -1.35);
    trellis.add(vine);
  }
  addExplode(explodeLayers, trellis, 1.2);
  root.add(trellis);

  // Flowering shrubs (pink, cream, berries), ferns, reeds, mushrooms, pebbles, and tall grass
  for (const [bx, bz, r, bl, s] of [
    [-1.45, 0.25, 0.72, 'pink', 81],
    [0.0, 0.15, 0.68, 'cream', 82],
    [1.45, 0.25, 0.72, 'berries', 83],
  ] as const) {
    const bush = buildAAABush({ species: 'konohaGreen', radius: r, seed: s, blossoms: bl });
    bush.position.set(bx, 0.42, bz);
    root.add(bush);
  }

  const mush1 = buildStylizedToadstoolCluster(palettes, 1.25);
  mush1.position.set(-1.35, 0.44, 1.55);
  root.add(mush1);

  const mush2 = buildStylizedToadstoolCluster(palettes, 0.95);
  mush2.position.set(1.45, 0.44, 1.55);
  root.add(mush2);

  const fern1 = buildAAARainforestFern(1.2, 84);
  fern1.position.set(0, 0.44, 1.55);
  root.add(fern1);

  const reeds = buildAAACanalReedTussock(1.15, 85);
  reeds.position.set(1.75, 0.44, -0.75);
  root.add(reeds);

  const grass = buildAAAGrassCluster(1.3, 'konohaGreen', 86);
  grass.position.set(-1.75, 0.44, -0.75);
  root.add(grass);

  const floraPebbles = buildAAAPebbleCluster({
    style: 'river',
    count: 7,
    spread: 0.72,
    scale: 0.95,
    seed: 87,
    name: 'Flora_Pack_Pebbles',
  });
  floraPebbles.position.set(-0.68, 0.43, 1.78);
  root.add(floraPebbles);

  return { root, explodeLayers, animatedGates: [], animatedBeacons: [] };
}

// ============================================================================
// CATEGORY 2 — ROCKS & TERRAIN (4 NEW PIECES)
// ============================================================================

/**
 * Wilds_44: Natural Rock Arch & Mossy Overhang Crag (2x1 · H 9.2m)
 */
function buildNaturalStoneArchCrag(palettes: NarutoStudioPalettes): BuiltNarutoPiece {
  const p = palettes.konoha;
  const root = new THREE.Group();
  root.name = 'Wilds_44_Natural_Stone_Arch_Crag';
  const explodeLayers: ExplodeLayerEntry[] = [];

  const base = createBeveledKonohaBlockMesh(11.2, 0.48, 5.4, p.foliageBright, p, {
    bevel: 0.1,
    cornerRadius: 0.42,
    subtleEdges: true,
  });
  base.position.y = 0.24;
  root.add(base);

  // Wide-based tapered chiseled rock crag piers flanking the natural stone span
  const leftPier = makeCliffCrag(p, 2.55, 7.2, 18, true, 0.7);
  leftPier.position.set(-3.1, 0.25, 0);
  root.add(leftPier);

  const rightPier = makeCliffCrag(p, 2.55, 7.4, 24, true, 0.7);
  rightPier.position.set(3.1, 0.25, 0);
  root.add(rightPier);

  for (const sx of [-1, 1]) {
    const abutment = createChiseledRockMesh(p, {
      rx: 1.05,
      ry: 4.1,
      rz: 1.45,
      seed: sx < 0 ? 41 : 47,
      profile: 'buttress',
      topRatio: 0.68,
      mat: p.hokageRock,
      edgeAngle: 38,
      name: `Arch_Rock_Abutment_${sx < 0 ? 'L' : 'R'}`,
    });
    abutment.position.set(sx * 1.95, 0.45, 0);
    abutment.rotation.z = -sx * 0.2;
    root.add(abutment);
  }

  // Sculpted angular stone voussoirs forming a rugged natural rock arch + fitted moss mantle
  const archSpan = new THREE.Group();
  archSpan.name = 'Natural_Rock_Arch_Span';
  for (let k = -3; k <= 3; k++) {
    const a = k * 0.22;
    const vx = Math.sin(a) * 3.15;
    const vy = 5.3 + Math.cos(a) * 1.95;
    const voussoir = createChiseledRockMesh(p, {
      rx: 0.96,
      ry: 1.55,
      rz: 1.62,
      seed: 60 + k * 7,
      profile: 'archStone',
      mat: p.hokageRock,
      edgeAngle: 38,
      detail: 2,
      name: `Natural_Arch_Stone_${k + 4}`,
    });
    voussoir.position.set(vx, vy - 0.72, 0);
    voussoir.rotation.z = -a * 0.72;
    voussoir.rotation.y = (k % 2) * 0.22;
    archSpan.add(voussoir);

    const mossCap = createFittedGrassCapMesh(
      0.86,
      0.34,
      1.35,
      80 + k * 5,
      p.foliageBright,
      p,
      `Arch_Moss_Sod_${k + 4}`,
    );
    mossCap.position.set(vx, vy + 0.56, 0);
    mossCap.rotation.z = -a * 0.65;
    archSpan.add(mossCap);
  }

  // Leafy hanging moss vines beneath the natural stone arch soffit
  for (const [vx, vh, vs] of [
    [-0.95, 1.35, 11],
    [0.0, 1.55, 17],
    [0.95, 1.25, 23],
  ] as const) {
    const vine = buildHangingCliffVineStrand(p, vh, vs);
    vine.position.set(vx, 6.45, 1.05);
    archSpan.add(vine);
  }

  const pineTop = buildAAANiwakiPine({ species: 'kumoPine', scale: 0.62, seed: 91 });
  pineTop.position.set(-2.9, 7.2, 0.15);
  archSpan.add(pineTop);

  const archShrub = buildAAABush({ species: 'konohaGreen', radius: 0.68, seed: 92, blossoms: 'cream' });
  archShrub.position.set(2.85, 7.45, -0.15);
  archSpan.add(archShrub);

  addExplode(explodeLayers, archSpan, 1.5);
  root.add(archSpan);

  // Chiseled cobblestone flagstones & roadside ferns winding through the arch pass
  for (let i = -2; i <= 2; i++) {
    const step = createChiseledRockMesh(p, {
      rx: 0.62,
      ry: 0.22,
      rz: 0.48,
      seed: 95 + i * 3,
      profile: 'flagstone',
      mat: p.cobbleStreet,
      edgeAngle: 40,
      detail: 1,
      name: `Arch_Flagstone_${i + 3}`,
    });
    step.position.set(i * 0.34, 0.4, i * 0.85);
    step.rotation.y = i * 0.16;
    root.add(step);
  }

  for (const [fx, fz, fs] of [
    [-1.4, 1.5, 97],
    [1.45, -1.35, 98],
  ] as const) {
    const fern = buildAAARainforestFern(0.85, fs);
    fern.position.set(fx, 0.46, fz);
    root.add(fern);
  }

  return { root, explodeLayers, animatedGates: [], animatedBeacons: [] };
}

/**
 * Wilds_45: Large Cave Entrance & Layered Cliff Wall (2x2 · H 9.8m)
 */
function buildCavernMouthCliffside(palettes: NarutoStudioPalettes): BuiltNarutoPiece {
  const p = palettes.konoha;
  const root = new THREE.Group();
  root.name = 'Wilds_45_Large_Cave_Entrance_Cliff';
  const explodeLayers: ExplodeLayerEntry[] = [];

  const base = createBeveledKonohaBlockMesh(11.2, 0.5, 11.2, p.foliageBright, p, {
    bevel: 0.1,
    cornerRadius: 0.48,
    subtleEdges: true,
  });
  base.position.y = 0.25;
  root.add(base);

  // Wide terraced rocky hillside massifs framing a deep shadowed cavern tunnel
  const leftCrag = makeCliffCrag(p, 2.85, 7.8, 101, true, 0.7);
  leftCrag.position.set(-3.1, 0.3, -0.8);
  root.add(leftCrag);

  const rightCrag = makeCliffCrag(p, 2.85, 8.1, 102, true, 0.7);
  rightCrag.position.set(3.1, 0.3, -0.8);
  root.add(rightCrag);

  const rearCrag = makeCliffCrag(p, 3.25, 8.8, 103, true, 0.72);
  rearCrag.position.set(0, 0.3, -2.55);
  root.add(rearCrag);

  // Sculpted angular cavern portal: fractured buttress jambs, arched granite brow & deep shadow void
  const caveGroup = new THREE.Group();
  caveGroup.name = 'Cave_Mouth_And_Overhang';

  const darkCavity = createBeveledKonohaBlockMesh(3.25, 3.85, 2.3, p.portalVoid, p, {
    bevel: 0.12,
    cornerRadius: 0.45,
    noEdges: true,
    skipArchTrim: true,
  });
  darkCavity.position.set(0, 2.25, -1.05);
  caveGroup.add(darkCavity);

  for (const sx of [-1, 1]) {
    const jambCrag = createChiseledRockMesh(p, {
      rx: 1.24,
      ry: 4.35,
      rz: 1.48,
      seed: sx < 0 ? 110 : 114,
      profile: 'buttress',
      topRatio: 0.68,
      mat: p.hokageRock,
      edgeAngle: 38,
      detail: 2,
      name: `Cavern_Jamb_${sx < 0 ? 'L' : 'R'}`,
    });
    jambCrag.position.set(sx * 2.02, 0.4, 0.22);
    jambCrag.rotation.z = -sx * 0.12;
    jambCrag.rotation.y = sx * 0.2;
    caveGroup.add(jambCrag);

    const flankBoulder = createChiseledRockMesh(p, {
      rx: 1.12,
      ry: 2.05,
      rz: 1.15,
      seed: sx < 0 ? 118 : 122,
      profile: 'boulder',
      mat: p.hokageRock,
      edgeAngle: 38,
      detail: 2,
      name: `Cavern_Shoulder_Boulder_${sx < 0 ? 'L' : 'R'}`,
    });
    flankBoulder.position.set(sx * 2.68, 0.42, 1.25);
    flankBoulder.rotation.y = sx * 0.35;
    caveGroup.add(flankBoulder);

    const flankMoss = buildAAAFoliageTuftCluster({
      species: 'konohaGreen',
      rx: 0.78,
      ry: 0.34,
      rz: 0.78,
      seed: sx < 0 ? 126 : 128,
      cardsPerPuff: 8,
      name: `Cavern_Shoulder_Moss_${sx < 0 ? 'L' : 'R'}`,
    });
    flankMoss.position.set(sx * 2.68, 2.06, 1.25);
    caveGroup.add(flankMoss);
  }

  // Faceted rocky arch boulders curving across the cave entrance
  for (let k = -2; k <= 2; k++) {
    const a = k * 0.3;
    const archBlock = createChiseledRockMesh(p, {
      rx: 0.94,
      ry: 1.24,
      rz: 1.38,
      seed: 132 + k * 5,
      profile: 'archStone',
      mat: p.hokageRock,
      edgeAngle: 38,
      detail: 2,
      name: `Cavern_Arch_Rock_${k + 3}`,
    });
    archBlock.position.set(Math.sin(a) * 1.85, 3.55 + Math.cos(a) * 0.85, 0.35);
    archBlock.rotation.z = -a * 0.65;
    archBlock.rotation.y = (k % 2) * 0.25;
    caveGroup.add(archBlock);
  }

  // Natural carved cliff-stone stalactites recessed inside the upper cave arch interior
  for (const [stx, sty, stz, stRx, stRy, stTilt, stSeed] of [
    [-1.12, 3.82, -0.12, 0.28, 0.64, 0.08, 171],
    [-0.44, 4.08, -0.22, 0.34, 0.82, -0.05, 173],
    [0.34, 4.12, -0.18, 0.26, 0.56, 0.06, 175],
    [1.06, 3.86, -0.14, 0.32, 0.72, -0.09, 177],
  ] as const) {
    const stalactite = createChiseledRockMesh(p, {
      rx: stRx,
      ry: stRy,
      rz: stRx * 0.94,
      seed: stSeed,
      profile: 'crag',
      topRatio: 0.16,
      mat: p.hokageRock,
      edgeAngle: 36,
      detail: 1,
      name: `Cavern_Stalactite_${stSeed}`,
    });
    stalactite.rotation.x = Math.PI;
    stalactite.rotation.z = stTilt;
    stalactite.position.set(stx, sty, stz);
    caveGroup.add(stalactite);
  }

  // Chiseled overhanging rocky cave brow crowned with lush leafy moss/meadow tufts
  const rockBrow = createChiseledRockMesh(p, {
    rx: 2.85,
    ry: 1.85,
    rz: 1.95,
    seed: 145,
    profile: 'crag',
    topRatio: 0.88,
    mat: p.hokageRock,
    edgeAngle: 38,
    detail: 2,
    name: 'Cavern_Overhang_Brow',
  });
  rockBrow.position.set(0, 4.35, -0.35);
  caveGroup.add(rockBrow);

  // Recessed natural turf bed + staggered multi-card leafy moss cushions draping the brow lip
  const browTurfBed = createFittedGrassCapMesh(
    1.88,
    0.26,
    1.28,
    149,
    p.foliageDeep,
    p,
    'Cavern_Brow_Turf_Bed',
  );
  browTurfBed.position.set(0, 5.74, -0.38);
  caveGroup.add(browTurfBed);

  for (const [bmx, bmy, bmz, brx, bry, brz, bSeed] of [
    [-1.48, 5.72, -0.05, 1.05, 0.42, 0.92, 181],
    [0.04, 5.82, 0.22, 1.24, 0.46, 0.96, 183],
    [1.46, 5.7, -0.08, 1.08, 0.42, 0.92, 185],
    [-0.78, 5.86, -0.78, 0.96, 0.38, 0.88, 187],
  ] as const) {
    const browTuft = buildAAAFoliageTuftCluster({
      species: bSeed % 4 === 1 ? 'konohaGreen' : 'kumoPine',
      rx: brx,
      ry: bry,
      rz: brz,
      seed: bSeed,
      cardsPerPuff: 8,
      name: `Cavern_Brow_Moss_Tuft_${bSeed}`,
    });
    browTuft.position.set(bmx, bmy, bmz);
    caveGroup.add(browTuft);
  }

  // Cascading hanging ivy & wild vine curtains framing the shadowed cave entrance
  for (const [vx, vy, vz, vLen, vSeed] of [
    [-1.72, 4.72, 0.62, 1.75, 191],
    [-0.76, 4.95, 0.82, 1.42, 193],
    [0.88, 4.92, 0.84, 1.55, 195],
    [1.82, 4.68, 0.64, 1.85, 197],
  ] as const) {
    const vine = buildAAAHangingVine({
      length: vLen,
      species: 'konohaGreen',
      seed: vSeed,
      thickness: 0.028,
      name: `Cavern_Arch_Vine_${vSeed}`,
    });
    vine.position.set(vx, vy, vz);
    caveGroup.add(vine);
  }

  // Small recessed rock grotto alcove tucked cleanly behind right-flank boulders
  const sideGrotto = createBeveledKonohaBlockMesh(1.1, 1.8, 1.2, p.portalVoid, p, {
    bevel: 0.08,
    cornerRadius: 0.3,
    noEdges: true,
    skipArchTrim: true,
  });
  sideGrotto.position.set(3.25, 1.25, 0.72);
  caveGroup.add(sideGrotto);

  const sideBrow = createChiseledRockMesh(p, {
    rx: 1.15,
    ry: 1.1,
    rz: 1.15,
    seed: 155,
    profile: 'boulder',
    mat: p.hokageRock,
    edgeAngle: 38,
    detail: 1,
    name: 'Side_Grotto_Rock_Hood',
  });
  sideBrow.position.set(3.25, 2.02, 0.85);
  caveGroup.add(sideBrow);

  const sideBrowMoss = buildAAAFoliageTuftCluster({
    species: 'konohaGreen',
    rx: 0.76,
    ry: 0.3,
    rz: 0.74,
    seed: 157,
    cardsPerPuff: 7,
    name: 'Side_Grotto_Moss_Tuft',
  });
  sideBrowMoss.position.set(3.25, 2.86, 0.85);
  caveGroup.add(sideBrowMoss);

  const cliffPine = buildAAANiwakiPine({ species: 'kumoPine', scale: 0.68, seed: 104 });
  cliffPine.position.set(-2.95, 7.95, -0.75);
  caveGroup.add(cliffPine);

  const browBush = buildAAABush({ species: 'konohaGreen', radius: 0.72, seed: 106, blossoms: 'none' });
  browBush.position.set(0.85, 6.08, -0.15);
  caveGroup.add(browBush);

  addExplode(explodeLayers, caveGroup, 1.4);
  root.add(caveGroup);

  // Weathered cobblestone approach flagstones + mossy boulders, scree, ferns, stone lantern & shinobi trail post
  for (let i = 0; i < 4; i++) {
    const slab = createChiseledRockMesh(p, {
      rx: 1.25 - i * 0.08,
      ry: 0.24,
      rz: 0.65,
      seed: 162 + i * 3,
      profile: 'flagstone',
      mat: p.cobbleStreet,
      edgeAngle: 40,
      detail: 1,
      name: `Cavern_Entry_Flagstone_${i + 1}`,
    });
    slab.position.set((i % 2 === 0 ? -1 : 1) * 0.14, 0.42, 1.05 + i * 1.02);
    slab.rotation.y = (i - 1.5) * 0.08;
    root.add(slab);
  }

  for (const [bx, bz, brx, bry, bSeed] of [
    [-3.65, 2.35, 0.76, 0.62, 160],
    [3.55, 2.75, 0.68, 0.56, 161],
  ] as const) {
    const mossyRock = buildAAARock({
      rx: brx,
      ry: bry,
      rz: brx * 0.88,
      style: 'granite',
      withMossCap: true,
      seed: bSeed,
      name: `Cavern_Approach_Boulder_${bSeed}`,
    });
    mossyRock.position.set(bx, 0.44, bz);
    root.add(mossyRock);
  }

  for (const [px, pz, pSeed] of [
    [-1.45, 2.65, 165],
    [1.48, 2.95, 166],
  ] as const) {
    const scree = buildAAAPebbleCluster({
      style: 'granite',
      count: 7,
      spread: 0.72,
      scale: 0.96,
      seed: pSeed,
      withGrassWisp: true,
      name: `Cavern_Scree_${pSeed}`,
    });
    scree.position.set(px, 0.46, pz);
    root.add(scree);
  }

  for (const [fx, fz, fs] of [
    [-2.5, 2.8, 168],
    [2.1, 3.2, 169],
    [-3.35, 3.45, 170],
  ] as const) {
    const fern = buildAAARainforestFern(0.85, fs);
    fern.position.set(fx, 0.48, fz);
    root.add(fern);
  }

  for (const [gx, gz, gSeed] of [
    [-1.75, 3.85, 172],
    [1.92, 3.95, 174],
    [3.95, 1.85, 176],
  ] as const) {
    const grass = buildAAAGrassCluster(1.0, 'konohaGreen', gSeed);
    grass.position.set(gx, 0.48, gz);
    root.add(grass);
  }

  // Left: Classic mossy stone toro lantern
  const lantern = createKonohaLantern(p);
  lantern.position.set(-2.1, 0.48, 2.55);
  root.add(lantern);

  // Right: Weathered timber shinobi trail warning post with hanging paper lantern & red talisman tag
  const postGroup = new THREE.Group();
  postGroup.name = 'Shinobi_Cavern_Warning_Post';
  postGroup.position.set(2.25, 0.48, 2.45);
  postGroup.rotation.y = -0.32;

  const postFoot = createChiseledRockMesh(p, {
    rx: 0.36,
    ry: 0.28,
    rz: 0.34,
    seed: 180,
    profile: 'boulder',
    mat: p.stoneDark,
    edgeAngle: 38,
    detail: 1,
    name: 'Warning_Post_Foot_Stone',
  });
  postFoot.position.set(0, 0.02, 0);
  postGroup.add(postFoot);

  const postShaft = createBeveledKonohaDrumMesh(0.09, 0.11, 2.22, p.woodTimber, p, {
    radialSegments: 8,
    subtleEdges: true,
    name: 'Warning_Post_Shaft',
  });
  postShaft.position.set(0, 1.12, 0);
  postGroup.add(postShaft);

  const postArm = createBeveledKonohaBlockMesh(0.76, 0.1, 0.1, p.woodTimber, p, {
    bevel: 0.015,
    subtleEdges: true,
    name: 'Warning_Post_Arm',
  });
  postArm.position.set(-0.28, 2.04, 0);
  postGroup.add(postArm);

  const postBrace = createBeveledKonohaBlockMesh(0.46, 0.07, 0.08, p.woodTimber, p, {
    bevel: 0.01,
    subtleEdges: true,
  });
  postBrace.position.set(-0.18, 1.84, 0);
  postBrace.rotation.z = 0.72;
  postGroup.add(postBrace);

  const lanternCord = createBeveledKonohaDrumMesh(0.018, 0.018, 0.24, p.pipeIron, p, {
    radialSegments: 6,
    noEdges: true,
  });
  lanternCord.position.set(-0.56, 1.88, 0);
  postGroup.add(lanternCord);

  const hangLantern = createBeveledKonohaDrumMesh(0.16, 0.14, 0.34, p.lanternGlow, p, {
    radialSegments: 10,
    noEdges: true,
    name: 'Warning_Post_Hanging_Lantern',
  });
  hangLantern.position.set(-0.56, 1.62, 0);
  postGroup.add(hangLantern);

  const lanternCap = createBeveledKonohaDrumMesh(0.08, 0.2, 0.1, p.stoneDark, p, {
    radialSegments: 10,
    subtleEdges: true,
  });
  lanternCap.position.set(-0.56, 1.81, 0);
  postGroup.add(lanternCap);

  const warningBoard = createBeveledKonohaBlockMesh(0.32, 0.46, 0.05, p.vermilionRoof, p, {
    bevel: 0.01,
    subtleEdges: true,
    name: 'Shinobi_Seal_Warning_Plaque',
  });
  warningBoard.position.set(0.02, 1.32, 0.1);
  postGroup.add(warningBoard);

  root.add(postGroup);

  return { root, explodeLayers, animatedGates: [], animatedBeacons: [hangLantern] };
}

/**
 * Wilds_46: Mossy Boulders, Stepping Stones & Rock Pillar Pack (2x1 · H 6.4m)
 */
function buildMossyBoulderOutcropPack(palettes: NarutoStudioPalettes): BuiltNarutoPiece {
  const p = palettes.konoha;
  const root = new THREE.Group();
  root.name = 'Wilds_46_Mossy_Boulders_And_Stone_Pillar_Pack';
  const explodeLayers: ExplodeLayerEntry[] = [];

  const base = createBeveledKonohaBlockMesh(11.2, 0.44, 5.4, p.foliageBright, p, {
    bevel: 0.09,
    cornerRadius: 0.4,
    subtleEdges: true,
  });
  base.position.y = 0.22;
  root.add(base);

  // Tall chiseled karst rock pillar & split canyon twin-crag formation crowned with lush leafy moss tufts
  const pillarCrag = makeCliffCrag(p, 1.65, 5.72, 111, false, 0.68);
  pillarCrag.position.set(-3.2, 0.25, -0.2);
  root.add(pillarCrag);
  const pillarMoss = buildAAAFoliageTuftCluster({
    species: 'konohaGreen',
    rx: 0.72,
    ry: 0.22,
    rz: 0.68,
    seed: 121,
    cardsPerPuff: 4,
    name: 'Pillar_Crag_Moss_Crown',
  });
  pillarMoss.position.set(-3.2, 5.88, -0.2);
  root.add(pillarMoss);

  const splitRockA = makeCliffCrag(p, 1.4, 4.2, 112, false, 0.68);
  splitRockA.position.set(0.15, 0.25, -0.5);
  splitRockA.rotation.z = 0.14;
  root.add(splitRockA);
  const splitMossA = buildAAAFoliageTuftCluster({
    species: 'konohaGreen',
    rx: 0.64,
    ry: 0.2,
    rz: 0.58,
    seed: 122,
    cardsPerPuff: 4,
    name: 'Split_Crag_Moss_A',
  });
  splitMossA.position.set(-0.42, 4.35, -0.5);
  root.add(splitMossA);

  const splitRockB = makeCliffCrag(p, 1.3, 3.55, 113, false, 0.68);
  splitRockB.position.set(1.65, 0.25, 0.35);
  splitRockB.rotation.z = -0.15;
  root.add(splitRockB);
  const splitMossB = buildAAAFoliageTuftCluster({
    species: 'konohaGreen',
    rx: 0.58,
    ry: 0.2,
    rz: 0.54,
    seed: 123,
    cardsPerPuff: 4,
    name: 'Split_Crag_Moss_B',
  });
  splitMossB.position.set(2.15, 3.72, 0.35);
  root.add(splitMossB);

  // Chiseled flat-topped mossy sandstone outcrops + faceted granite boulders + cobble stepping stones
  const boulderGroup = new THREE.Group();
  boulderGroup.name = 'Mossy_Boulder_Variations';

  for (const [tx, tz, rx, ry, rz, rotY, seed] of [
    [3.65, -0.55, 1.25, 1.48, 1.05, 0.18, 130],
    [-1.45, 1.05, 0.96, 1.12, 0.82, -0.22, 134],
  ] as const) {
    const tableRock = createChiseledRockMesh(p, {
      rx,
      ry,
      rz,
      seed,
      profile: 'boulder',
      mat: p.hokageRock,
      edgeAngle: 38,
      detail: 2,
      name: `Table_Outcrop_Rock_${seed}`,
    });
    tableRock.position.set(tx, 0.38, tz);
    tableRock.rotation.y = rotY;
    boulderGroup.add(tableRock);

    const tableMoss = buildAAAFoliageTuftCluster({
      species: 'konohaGreen',
      rx: rx * 0.56,
      ry: 0.22,
      rz: rz * 0.52,
      seed: seed + 2,
      cardsPerPuff: 4,
      name: `Table_Outcrop_Moss_${seed}`,
    });
    tableMoss.position.set(tx, 0.38 + ry - 0.14, tz);
    tableMoss.rotation.y = rotY;
    boulderGroup.add(tableMoss);
  }

  for (const [bx, bz, rx, ry, rz, s] of [
    [4.25, 1.15, 0.85, 0.68, 0.78, 115],
    [-4.3, 1.3, 0.65, 0.48, 0.58, 117],
  ] as const) {
    const b = buildAAARock({ rx, ry, rz, style: 'granite', withMossCap: true, seed: s });
    b.position.set(bx, 0.42, bz);
    boulderGroup.add(b);
  }

  for (let i = 0; i < 5; i++) {
    const step = createChiseledRockMesh(p, {
      rx: 0.54,
      ry: 0.2,
      rz: 0.42,
      seed: 140 + i * 3,
      profile: 'flagstone',
      mat: p.cobbleStreet,
      edgeAngle: 40,
      detail: 1,
      name: `Trail_Stepping_Stone_${i + 1}`,
    });
    step.position.set(-1.8 + i * 0.95, 0.39, 1.65 - (i % 2) * 0.35);
    step.rotation.y = (i - 2) * 0.22;
    boulderGroup.add(step);
  }
  addExplode(explodeLayers, boulderGroup, 1.1);
  root.add(boulderGroup);

  const bush = buildAAABush({ species: 'konohaGreen', radius: 0.72, seed: 118, blossoms: 'none' });
  bush.position.set(2.55, 0.44, -1.35);
  root.add(bush);

  for (const [px, pz, st, sd] of [
    [-2.55, 1.65, 'river', 151],
    [1.15, 1.75, 'granite', 155],
    [3.85, 0.45, 'river', 159],
  ] as const) {
    const pebbles = buildAAAPebbleCluster({
      style: st,
      count: 7,
      spread: 0.85,
      scale: 1.05,
      seed: sd,
      withGrassWisp: sd === 151,
      name: `Outcrop_Scree_Pebbles_${sd}`,
    });
    pebbles.position.set(px, 0.43, pz);
    root.add(pebbles);
  }

  return { root, explodeLayers, animatedGates: [], animatedBeacons: [] };
}

/**
 * Wilds_47: Steep Ravine Wall & Mountain Peak Ledge (2x1 · H 10.8m)
 */
function buildRavineCliffOverhangWall(palettes: NarutoStudioPalettes): BuiltNarutoPiece {
  const p = palettes.konoha;
  const root = new THREE.Group();
  root.name = 'Wilds_47_Ravine_Cliff_Overhang_Wall';
  const explodeLayers: ExplodeLayerEntry[] = [];

  const base = createBeveledKonohaBlockMesh(11.2, 0.48, 5.4, p.foliageBright, p, {
    bevel: 0.1,
    cornerRadius: 0.4,
    subtleEdges: true,
  });
  base.position.y = 0.24;
  root.add(base);

  const peakWest = makeCliffCrag(p, 2.55, 9.6, 121, true, 0.7);
  peakWest.position.set(-2.95, 0.3, -0.35);
  root.add(peakWest);

  const peakEast = makeCliffCrag(p, 2.45, 8.8, 122, true, 0.7);
  peakEast.position.set(2.95, 0.3, -0.35);
  root.add(peakEast);

  const centerRidge = makeCliffCrag(p, 2.15, 7.6, 124, true, 0.72);
  centerRidge.position.set(0.0, 0.3, -0.65);
  root.add(centerRidge);

  // Cantilevered chiseled rocky cliff overhang ledges, fitted meadow turf & leafy hanging vines
  const ledgeGroup = new THREE.Group();
  ledgeGroup.name = 'Cantilever_Cliff_Overhang_Ledges';

  const overhangSlab = createChiseledRockMesh(p, {
    rx: 2.35,
    ry: 1.55,
    rz: 1.55,
    seed: 150,
    profile: 'buttress',
    topRatio: 0.9,
    mat: p.hokageRock,
    edgeAngle: 38,
    detail: 2,
    name: 'West_Ravine_Overhang_Rock',
  });
  overhangSlab.position.set(-1.85, 5.45, 0.65);
  ledgeGroup.add(overhangSlab);

  const overhangTurf = createFittedGrassCapMesh(
    1.88,
    0.36,
    1.22,
    152,
    p.foliageBright,
    p,
    'West_Overhang_Meadow',
  );
  overhangTurf.position.set(-1.85, 6.72, 0.65);
  ledgeGroup.add(overhangTurf);

  const midLedge = createChiseledRockMesh(p, {
    rx: 1.95,
    ry: 1.35,
    rz: 1.32,
    seed: 156,
    profile: 'buttress',
    topRatio: 0.88,
    mat: p.hokageRock,
    edgeAngle: 38,
    detail: 2,
    name: 'East_Ravine_Ledge_Rock',
  });
  midLedge.position.set(2.1, 3.15, 0.78);
  ledgeGroup.add(midLedge);

  const midLedgeTurf = createFittedGrassCapMesh(
    1.56,
    0.32,
    1.04,
    158,
    p.foliageBright,
    p,
    'East_Ravine_Ledge_Meadow',
  );
  midLedgeTurf.position.set(2.1, 4.26, 0.78);
  ledgeGroup.add(midLedgeTurf);

  // Leafy hanging moss vines beneath the cantilevered cliff overhang
  for (const [vx, vh, vs] of [
    [-3.05, 1.55, 31],
    [-1.8, 1.75, 37],
    [-0.55, 1.35, 43],
  ] as const) {
    const vine = buildHangingCliffVineStrand(p, vh, vs);
    vine.position.set(vx, 5.75, 1.68);
    ledgeGroup.add(vine);
  }

  for (const [bx, bz, rx, ry, rz, s] of [
    [-4.1, 1.35, 0.85, 0.72, 0.75, 161],
    [0.45, 1.45, 0.78, 0.62, 0.68, 163],
    [3.85, 1.25, 0.92, 0.78, 0.82, 165],
  ] as const) {
    const scree = createChiseledRockMesh(p, {
      rx,
      ry,
      rz,
      seed: s,
      profile: 'boulder',
      mat: p.hokageRock,
      edgeAngle: 38,
      detail: 1,
      name: `Ravine_Talus_${s}`,
    });
    scree.position.set(bx, 0.42, bz);
    ledgeGroup.add(scree);
  }

  const pine = buildAAANiwakiPine({ species: 'kumoPine', scale: 0.78, seed: 123 });
  pine.position.set(-2.8, 9.75, -0.35);
  ledgeGroup.add(pine);

  const eastPine = buildAAANiwakiPine({ species: 'kumoPine', scale: 0.65, seed: 125 });
  eastPine.position.set(2.85, 8.95, -0.35);
  ledgeGroup.add(eastPine);

  addExplode(explodeLayers, ledgeGroup, 1.5);
  root.add(ledgeGroup);

  return { root, explodeLayers, animatedGates: [], animatedBeacons: [] };
}

// ============================================================================
// CATEGORY 3 — ROADS & BRIDGES (5 NEW PIECES)
// ============================================================================

/**
 * Wilds_48: Dirt Road Crossroads, T-Junction & Curve Kit (2x2 · H 4.8m)
 */
function buildModularDirtRoadJunctions(palettes: NarutoStudioPalettes): BuiltNarutoPiece {
  const p = palettes.konoha;
  const root = new THREE.Group();
  root.name = 'Wilds_48_Modular_Dirt_Road_Crossroads_Kit';
  const explodeLayers: ExplodeLayerEntry[] = [];

  const turfBase = createBeveledKonohaBlockMesh(11.2, 0.42, 11.2, p.foliageBright, p, {
    bevel: 0.09,
    cornerRadius: 0.45,
    subtleEdges: true,
  });
  turfBase.position.y = 0.21;
  root.add(turfBase);

  // Winding organic N-S / E-W dirt crossroads + sweeping curved turnout branch
  const roadNS = createCurvedRibbonMesh(
    [
      [-0.35, -5.25],
      [-0.12, -2.4],
      [0, 0],
      [0.18, 2.4],
      [0.35, 5.25],
    ],
    1.42,
    0.22,
    DIRT_ROAD_MAT,
    p,
    { bevel: 0.04 },
  );
  roadNS.position.y = 0.34;
  root.add(roadNS);

  const roadEW = createCurvedRibbonMesh(
    [
      [-5.25, 0.25],
      [-2.4, 0.06],
      [0, 0],
      [2.4, -0.12],
      [5.25, -0.25],
    ],
    1.42,
    0.22,
    DIRT_ROAD_MAT,
    p,
    { bevel: 0.04 },
  );
  roadEW.position.y = 0.345;
  root.add(roadEW);

  const curvedFork = createCurvedRibbonMesh(
    [
      [0.35, 0.25],
      [1.75, 1.35],
      [3.3, 2.65],
      [4.95, 4.35],
    ],
    1.05,
    0.21,
    DIRT_ROAD_MAT,
    p,
    { bevel: 0.04 },
  );
  curvedFork.position.y = 0.342;
  root.add(curvedFork);

  // Cobblestone center rondel & edge flagstones bordering the dirt trails
  const centerRondel = createBeveledKonohaDrumMesh(1.75, 1.88, 0.28, p.stoneLight, p, {
    radialSegments: 16,
    subtleEdges: true,
  });
  centerRondel.position.set(0, 0.48, 0);
  root.add(centerRondel);

  const innerCompass = createBeveledKonohaDrumMesh(0.92, 0.98, 0.31, p.stoneDark, p, {
    radialSegments: 14,
    subtleEdges: true,
  });
  innerCompass.position.set(0, 0.5, 0);
  root.add(innerCompass);

  for (const [fx, fz, rot, s] of [
    [-1.42, -3.55, 0.25, 121],
    [1.48, -2.95, -0.18, 122],
    [-1.38, 3.45, -0.22, 123],
    [1.52, 3.85, 0.35, 124],
    [-3.65, -1.25, 0.12, 125],
    [-3.35, 1.48, -0.28, 126],
    [3.55, -1.42, 0.2, 127],
    [3.85, 1.45, -0.15, 128],
  ] as const) {
    const vergeStone = createChiseledRockMesh(p, {
      rx: 0.48,
      ry: 0.22,
      rz: 0.38,
      seed: s,
      profile: 'flagstone',
      mat: s % 2 === 0 ? p.stoneLight : p.stoneDark,
      edgeAngle: 40,
      detail: 1,
      name: `Trail_Verge_Flagstone_${s}`,
    });
    vergeStone.position.set(fx, 0.38, fz);
    vergeStone.rotation.y = rot;
    root.add(vergeStone);
  }

  // Post-and-rope roadside railings & directional arrow signposts at quadrants
  const roadFurniture = new THREE.Group();
  roadFurniture.name = 'Roadside_Signposts_And_Rope_Railings';

  for (const [qx, qz] of [
    [-3.2, -3.2],
    [3.2, -3.2],
    [-3.2, 3.2],
    [3.2, 3.2],
  ] as const) {
    for (let pIdx = 0; pIdx < 3; pIdx++) {
      const px = qx + (pIdx - 1) * 1.1;
      const post = createBeveledKonohaDrumMesh(0.14, 0.16, 1.38, p.woodTimber, p, {
        radialSegments: 10,
        subtleEdges: true,
      });
      post.position.set(px, 1.05, qz);
      roadFurniture.add(post);

      const ropeCollar = createBeveledKonohaDrumMesh(0.17, 0.17, 0.14, GOLD_ROPE_MAT, p, {
        radialSegments: 10,
        noEdges: true,
      });
      ropeCollar.position.set(px, 1.38, qz);
      roadFurniture.add(ropeCollar);
    }
    for (const ry of [1.38, 0.92]) {
      const ropeRail = createBeveledKonohaBlockMesh(2.38, 0.1, 0.1, GOLD_ROPE_MAT, p, {
        bevel: 0.02,
        noEdges: true,
      });
      ropeRail.position.set(qx, ry, qz);
      roadFurniture.add(ropeRail);
    }
  }

  // Tall 4-way wooden directional signpost with stone plinth, pointed arrow planks & timber cap roof
  const signPlinth = createBeveledKonohaDrumMesh(0.45, 0.55, 0.36, p.stoneDark, p, {
    radialSegments: 12,
    subtleEdges: true,
  });
  signPlinth.position.set(-2.1, 0.54, 2.1);
  roadFurniture.add(signPlinth);

  const signPost = createBeveledKonohaDrumMesh(0.17, 0.21, 3.72, p.woodTimber, p, {
    radialSegments: 12,
    subtleEdges: true,
  });
  signPost.position.set(-2.1, 2.25, 2.1);
  roadFurniture.add(signPost);

  const signCap = createBeveledKonohaDrumMesh(0.08, 0.42, 0.28, p.greenRoof, p, {
    radialSegments: 4,
    subtleEdges: true,
  });
  signCap.rotation.y = Math.PI * 0.25;
  signCap.position.set(-2.1, 4.18, 2.1);
  roadFurniture.add(signCap);

  for (let a = 0; a < 4; a++) {
    const plank = buildArrowSignPlankMesh(1.48, 0.34, 0.12, WOOD_LIGHT_MAT, p);
    plank.position.set(-2.1, 2.95 + a * 0.28, 2.1);
    plank.rotation.y = (a * Math.PI) / 2 + 0.32;
    roadFurniture.add(plank);
  }

  const lantern = createKonohaLantern(p);
  lantern.position.set(2.15, 0.45, -2.15);
  roadFurniture.add(lantern);

  addExplode(explodeLayers, roadFurniture, 1.2);
  root.add(roadFurniture);

  // Corner bushes & grass tufts
  for (const [bx, bz, s] of [
    [-4.3, -4.3, 131],
    [4.3, -4.3, 132],
    [-4.3, 4.3, 133],
    [4.3, 1.8, 134],
  ] as const) {
    const bush = buildAAABush({ species: 'konohaGreen', radius: 0.72, seed: s, blossoms: 'cream' });
    bush.position.set(bx, 0.44, bz);
    root.add(bush);
  }

  return { root, explodeLayers, animatedGates: [], animatedBeacons: [] };
}

/**
 * Wilds_49: Steep Stone Stairs & Mountain Trail Fences (2x1 · H 6.8m)
 */
function buildStoneStairsMountainTrail(palettes: NarutoStudioPalettes): BuiltNarutoPiece {
  const p = palettes.konoha;
  const root = new THREE.Group();
  root.name = 'Wilds_49_Steep_Stone_Stairs_And_Mountain_Trail';
  const explodeLayers: ExplodeLayerEntry[] = [];

  const base = createBeveledKonohaBlockMesh(11.2, 0.46, 5.4, p.foliageBright, p, {
    bevel: 0.09,
    cornerRadius: 0.4,
    subtleEdges: true,
  });
  base.position.y = 0.23;
  root.add(base);

  // Heavy masonry stone stair ramp with stepped side cheek walls (matching reference image stone stairs)
  const stoneStairs = new THREE.Group();
  stoneStairs.name = 'Carved_Masonry_Stone_Stairway';
  const stepCount = 8;
  for (let i = 0; i < stepCount; i++) {
    const h = 0.55 + i * 0.48;
    const sx = -4.1 + i * 0.78;
    const stepBlock = createBeveledKonohaBlockMesh(0.84, h, 2.75, p.stoneLight, p, {
      bevel: 0.05,
      subtleEdges: true,
    });
    stepBlock.position.set(sx, 0.44 + h * 0.5, -0.45);
    stoneStairs.add(stepBlock);

    // Stepped stone cheek parapets flanking each stair step
    for (const sz of [-1.95, 1.05]) {
      const cheekStep = createBeveledKonohaBlockMesh(0.86, h + 0.42, 0.42, p.stoneDark, p, {
        bevel: 0.04,
        subtleEdges: true,
      });
      cheekStep.position.set(sx, 0.44 + (h + 0.42) * 0.5, sz);
      stoneStairs.add(cheekStep);
    }
  }

  // Upper landing terrace with mossy turf cap, stone lantern & pine tree
  const upperLanding = createBeveledKonohaBlockMesh(3.25, 4.15, 3.65, p.hokageRock, p, {
    bevel: 0.12,
    cornerRadius: 0.28,
    subtleEdges: true,
  });
  upperLanding.position.set(3.2, 2.48, -0.45);
  stoneStairs.add(upperLanding);

  const upperTurf = createBeveledKonohaBlockMesh(3.15, 0.28, 3.55, p.foliageBright, p, {
    bevel: 0.06,
    cornerRadius: 0.24,
    subtleEdges: true,
  });
  upperTurf.position.set(3.2, 4.62, -0.45);
  stoneStairs.add(upperTurf);

  const pine = buildAAANiwakiPine({ species: 'kumoPine', scale: 0.65, seed: 141 });
  pine.position.set(3.45, 4.68, -0.85);
  stoneStairs.add(pine);

  const lantern = createKonohaLantern(p);
  lantern.position.set(2.25, 4.66, 0.65);
  stoneStairs.add(lantern);

  addExplode(explodeLayers, stoneStairs, 1.3);
  root.add(stoneStairs);

  // Foreground wooden trail stairs & post-and-rope mountain handrail
  for (let w = 0; w < 6; w++) {
    const h = 0.26 + w * 0.22;
    const wx = -3.35 + w * 0.74;
    const plankStep = createBeveledKonohaBlockMesh(0.76, h, 1.38, WOOD_LIGHT_MAT, p, {
      bevel: 0.04,
      subtleEdges: true,
    });
    plankStep.position.set(wx, 0.44 + h * 0.5, 1.78);
    root.add(plankStep);
  }

  for (const [px, ph] of [
    [-3.45, 1.35],
    [-1.55, 1.75],
    [0.45, 2.2],
  ] as const) {
    const railPost = createBeveledKonohaDrumMesh(0.11, 0.13, ph, p.woodTimber, p, {
      radialSegments: 8,
      subtleEdges: true,
    });
    railPost.position.set(px, 0.44 + ph * 0.5, 2.38);
    root.add(railPost);
  }

  const slopedRail = createBeveledKonohaBlockMesh(4.25, 0.11, 0.11, GOLD_ROPE_MAT, p, {
    bevel: 0.015,
    noEdges: true,
  });
  slopedRail.position.set(-1.5, 2.02, 2.38);
  slopedRail.rotation.z = 0.22;
  root.add(slopedRail);

  return { root, explodeLayers, animatedGates: [], animatedBeacons: [] };
}

/**
 * Wilds_50: Single-Span Stone Arch Bridge & Parapets (2x1 · H 5.8m)
 */
function buildArchedStoneFootbridge(palettes: NarutoStudioPalettes): BuiltNarutoPiece {
  const p = palettes.konoha;
  const root = new THREE.Group();
  root.name = 'Wilds_50_Arched_Stone_Footbridge';
  const explodeLayers: ExplodeLayerEntry[] = [];

  const waterBase = createBeveledKonohaBlockMesh(11.2, 0.44, 5.4, SHALLOW_WATER_MAT, p, {
    bevel: 0.08,
    cornerRadius: 0.38,
    subtleEdges: true,
  });
  waterBase.position.y = 0.22;
  root.add(waterBase);

  // Chiseled rocky creek embankment piers, fitted turf shoulders & stepped stone approaches (zero coplanar overlap)
  for (const sx of [-1, 1]) {
    const bankCrag = createChiseledRockMesh(p, {
      rx: 1.55,
      ry: 1.85,
      rz: 2.38,
      seed: sx < 0 ? 142 : 144,
      profile: 'buttress',
      topRatio: 0.78,
      mat: p.stoneDark,
      edgeAngle: 38,
      detail: 2,
      name: `Arch_Bridge_Stone_Bank_${sx < 0 ? 'W' : 'E'}`,
    });
    bankCrag.position.set(sx * 4.18, 0.25, 0);
    root.add(bankCrag);

    const abutment = createBeveledKonohaBlockMesh(1.95, 1.72, 3.55, p.stoneDark, p, {
      bevel: 0.08,
      cornerRadius: 0.16,
      subtleEdges: true,
    });
    abutment.position.set(sx * 3.85, 1.15, 0);
    root.add(abutment);

    const bankTurf = createFittedGrassCapMesh(
      1.28,
      0.26,
      2.02,
      sx < 0 ? 143 : 145,
      p.foliageBright,
      p,
      `Arch_Bridge_Bank_Turf_${sx < 0 ? 'W' : 'E'}`,
    );
    bankTurf.position.set(sx * 4.28, 2.02, 0);
    root.add(bankTurf);

    const approachStepHigh = createBeveledKonohaBlockMesh(0.95, 1.48, 2.75, p.stoneLight, p, {
      bevel: 0.05,
      subtleEdges: true,
    });
    approachStepHigh.position.set(sx * 4.78, 1.05, 0);
    root.add(approachStepHigh);

    const approachStepLow = createBeveledKonohaBlockMesh(0.68, 0.96, 2.45, p.cobbleStreet, p, {
      bevel: 0.04,
      subtleEdges: true,
    });
    approachStepLow.position.set(sx * 5.22, 0.78, 0);
    root.add(approachStepLow);

    for (const sz of [-1.95, 1.95]) {
      const riverBoulder = buildAAARock({
        rx: 0.72,
        ry: 0.56,
        rz: 0.64,
        style: 'river',
        withMossCap: true,
        seed: (sx < 0 ? 146 : 148) + (sz < 0 ? 0 : 1),
      });
      riverBoulder.position.set(sx * 2.55, 0.42, sz);
      root.add(riverBoulder);
    }
  }

  // Bowed radial stone arch bridge with recessed dark voussoirs, raised keystone, and coped stone parapets
  const bridgeGroup = new THREE.Group();
  bridgeGroup.name = 'Cobblestone_Arch_Bridge';
  for (let k = -3; k <= 3; k++) {
    const a = k * 0.22;
    const bx = Math.sin(a) * 3.6;
    const by = 1.45 + Math.cos(a) * 1.85;

    const archBlock = createBeveledKonohaBlockMesh(1.38, 0.84, 3.22, p.stoneLight, p, {
      bevel: 0.06,
      subtleEdges: true,
    });
    archBlock.position.set(bx, by, 0);
    archBlock.rotation.z = -a * 0.72;
    bridgeGroup.add(archBlock);

    for (const sz of [-1.42, 1.42]) {
      const voussoir = createBeveledKonohaBlockMesh(1.24, 0.38, 0.42, p.stoneDark, p, {
        bevel: 0.03,
        subtleEdges: true,
      });
      voussoir.position.set(bx, by - 0.34, sz * 0.96);
      voussoir.rotation.z = -a * 0.72;
      bridgeGroup.add(voussoir);

      const parapet = createBeveledKonohaBlockMesh(1.34, 0.78, 0.34, p.stoneDark, p, {
        bevel: 0.04,
        subtleEdges: true,
      });
      parapet.position.set(bx, by + 0.76, sz);
      parapet.rotation.z = -a * 0.72;
      bridgeGroup.add(parapet);

      const coping = createBeveledKonohaBlockMesh(1.38, 0.18, 0.42, p.stoneLight, p, {
        bevel: 0.03,
        subtleEdges: true,
      });
      coping.position.set(bx, by + 1.18, sz);
      coping.rotation.z = -a * 0.72;
      bridgeGroup.add(coping);
    }
  }

  // Prominent central arch keystone blocks on front & back faces (matching reference sheet arch bridge)
  for (const sz of [-1.52, 1.52]) {
    const keystone = createBeveledKonohaBlockMesh(0.72, 1.15, 0.36, p.stoneDark, p, {
      bevel: 0.05,
      subtleEdges: true,
    });
    keystone.position.set(0, 3.22, sz);
    bridgeGroup.add(keystone);
  }

  // Bridgehead stone pillar finials
  for (const sx of [-3.4, 3.4]) {
    for (const sz of [-1.42, 1.42]) {
      const newel = createBeveledKonohaBlockMesh(0.56, 1.72, 0.56, p.stoneLight, p, {
        bevel: 0.05,
        subtleEdges: true,
      });
      newel.position.set(sx, 2.78, sz);
      bridgeGroup.add(newel);

      const cap = createBeveledKonohaBlockMesh(0.66, 0.24, 0.66, p.stoneDark, p, {
        bevel: 0.03,
        subtleEdges: true,
      });
      cap.position.set(sx, 3.68, sz);
      bridgeGroup.add(cap);
    }
  }

  addExplode(explodeLayers, bridgeGroup, 1.3);
  root.add(bridgeGroup);

  return { root, explodeLayers, animatedGates: [], animatedBeacons: [] };
}

/**
 * Wilds_51: Wooden Footbridge & Broken Ravine Span (2x1 · H 5.4m)
 */
function buildTimberFootbridgeAndBrokenSpan(palettes: NarutoStudioPalettes): BuiltNarutoPiece {
  const p = palettes.konoha;
  const root = new THREE.Group();
  root.name = 'Wilds_51_Timber_Footbridge_And_Broken_Span';
  const explodeLayers: ExplodeLayerEntry[] = [];

  const base = createBeveledKonohaBlockMesh(11.2, 0.44, 5.4, p.foliageBright, p, {
    bevel: 0.08,
    cornerRadius: 0.38,
    subtleEdges: true,
  });
  base.position.y = 0.22;
  root.add(base);

  // Winding shallow turquoise ravine creek running beneath both spans
  const creekBed = createCurvedRibbonMesh(
    [
      [-0.45, -2.55],
      [0.2, -0.9],
      [-0.18, 0.9],
      [0.35, 2.55],
    ],
    1.85,
    0.2,
    DIRT_ROAD_MAT,
    p,
    { bevel: 0.03 },
  );
  creekBed.position.y = 0.32;
  root.add(creekBed);

  const creekWater = createCurvedRibbonMesh(
    [
      [-0.45, -2.55],
      [0.2, -0.9],
      [-0.18, 0.9],
      [0.35, 2.55],
    ],
    1.38,
    0.22,
    SHALLOW_WATER_MAT,
    p,
    { bevel: 0.04 },
  );
  creekWater.position.y = 0.35;
  root.add(creekWater);

  // Intact arched wooden plank & rope footbridge on the north half (matching reference image wooden bridges)
  const intactBridge = new THREE.Group();
  intactBridge.name = 'Intact_Timber_Plank_Bridge';
  for (const sx of [-3.4, -1.2, 1.2, 3.4]) {
    const pileArchY = 1.95 + Math.cos((sx / 3.5) * 1.1) * 0.48;
    const pileH = pileArchY + 0.72;
    for (const sz of [-1.85, -0.55]) {
      const pile = createBeveledKonohaDrumMesh(0.16, 0.2, pileH, p.woodTimber, p, {
        radialSegments: 10,
        subtleEdges: true,
      });
      pile.position.set(sx, 0.38 + pileH * 0.5, sz);
      intactBridge.add(pile);

      const ropeBinding = createBeveledKonohaDrumMesh(0.2, 0.2, 0.15, GOLD_ROPE_MAT, p, {
        radialSegments: 10,
        noEdges: true,
      });
      ropeBinding.position.set(sx, pileArchY + 0.94, sz);
      intactBridge.add(ropeBinding);
    }
    const crossBearer = createBeveledKonohaBlockMesh(0.26, 0.24, 1.68, p.woodTimber, p, {
      bevel: 0.03,
      subtleEdges: true,
    });
    crossBearer.position.set(sx, pileArchY - 0.14, -1.2);
    intactBridge.add(crossBearer);
  }
  for (let i = -4; i <= 4; i++) {
    const archY = 1.95 + Math.cos((i / 4) * 1.1) * 0.48;
    const tilt = -Math.sin((i / 4) * 1.1) * 0.12;
    const plank = createBeveledKonohaBlockMesh(0.82, 0.22, 1.65, WOOD_LIGHT_MAT, p, {
      bevel: 0.03,
      subtleEdges: true,
    });
    plank.position.set(i * 0.88, archY, -1.2);
    plank.rotation.z = tilt;
    intactBridge.add(plank);
  }
  for (const sz of [-1.85, -0.55]) {
    for (const [x0, x1] of [
      [-3.4, -1.2],
      [-1.2, 1.2],
      [1.2, 3.4],
    ] as const) {
      const y0 = 1.95 + Math.cos((x0 / 3.5) * 1.1) * 0.48 + 0.94;
      const y1 = 1.95 + Math.cos((x1 / 3.5) * 1.1) * 0.48 + 0.94;
      const p0 = new THREE.Vector3(x0, y0, sz);
      const p1 = new THREE.Vector3(x1, y1, sz);
      const vec = new THREE.Vector3().subVectors(p1, p0);
      const rail = createBeveledKonohaDrumMesh(0.075, 0.075, vec.length() + 0.08, p.woodTimber, p, {
        radialSegments: 8,
        subtleEdges: true,
      });
      rail.position.copy(p0).lerp(p1, 0.5);
      rail.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), vec.clone().normalize());
      intactBridge.add(rail);

      const lowerRope = createBeveledKonohaDrumMesh(0.048, 0.048, vec.length() + 0.06, GOLD_ROPE_MAT, p, {
        radialSegments: 6,
        noEdges: true,
      });
      lowerRope.position.copy(rail.position).setY(rail.position.y - 0.42);
      lowerRope.quaternion.copy(rail.quaternion);
      intactBridge.add(lowerRope);
    }
  }
  addExplode(explodeLayers, intactBridge, 1.2);
  root.add(intactBridge);

  // Broken timber bridge span on chiseled creek-bank rock ledges with splintered beams & planks
  const brokenBridge = new THREE.Group();
  brokenBridge.name = 'Broken_Ravine_Bridge_Span';
  for (const sx of [-1, 1]) {
    const bankRock = createChiseledRockMesh(p, {
      rx: 1.48,
      ry: 1.65,
      rz: 1.05,
      seed: sx < 0 ? 152 : 154,
      profile: 'buttress',
      topRatio: 0.78,
      mat: p.hokageRock,
      edgeAngle: 38,
      detail: 2,
      name: `Broken_Bridge_Cliff_${sx < 0 ? 'L' : 'R'}`,
    });
    bankRock.position.set(sx * 3.92, 0.34, 1.35);
    brokenBridge.add(bankRock);

    const bankTurf = createFittedGrassCapMesh(
      1.05,
      0.22,
      0.78,
      sx < 0 ? 153 : 155,
      p.foliageBright,
      p,
      `Broken_Bridge_Turf_${sx < 0 ? 'L' : 'R'}`,
    );
    bankTurf.position.set(sx * 4.02, 1.94, 1.35);
    brokenBridge.add(bankTurf);

    for (const bz of [0.88, 1.82]) {
      const brokenStringer = createBeveledKonohaBlockMesh(2.55, 0.2, 0.24, p.woodTimber, p, {
        bevel: 0.03,
        subtleEdges: true,
      });
      brokenStringer.position.set(sx * 2.25, 1.68, bz);
      brokenStringer.rotation.z = sx * 0.24;
      brokenBridge.add(brokenStringer);
    }

    for (let k = 0; k < 3; k++) {
      const plank = createBeveledKonohaBlockMesh(0.68, 0.16, 1.42, WOOD_LIGHT_MAT, p, {
        bevel: 0.025,
        subtleEdges: true,
      });
      plank.position.set(sx * (2.95 - k * 0.72), 1.94 - k * 0.18, 1.35);
      plank.rotation.z = sx * (0.18 + k * 0.04);
      plank.rotation.y = (k - 1) * 0.06 * sx;
      brokenBridge.add(plank);
    }

    for (const sz of [0.76, 1.94]) {
      const endPost = createBeveledKonohaDrumMesh(0.13, 0.16, 1.85, p.woodTimber, p, {
        radialSegments: 10,
        subtleEdges: true,
      });
      endPost.position.set(sx * 3.15, 2.02, sz);
      brokenBridge.add(endPost);
    }
  }

  const creekStone = buildAAARock({ rx: 0.58, ry: 0.36, rz: 0.48, style: 'river', withMossCap: true, seed: 157 });
  creekStone.position.set(0.15, 0.46, 1.35);
  brokenBridge.add(creekStone);

  root.add(brokenBridge);

  return { root, explodeLayers, animatedGates: [], animatedBeacons: [] };
}

/**
 * Wilds_52: Small Border Checkpoint, Banner Gate & Torii (2x1 · H 6.6m)
 */
function buildRoadsideCheckpointAndTorii(palettes: NarutoStudioPalettes): BuiltNarutoPiece {
  const p = palettes.konoha;
  const root = new THREE.Group();
  root.name = 'Wilds_52_Roadside_Checkpoint_Banner_Gate_And_Torii';
  const explodeLayers: ExplodeLayerEntry[] = [];

  const base = createBeveledKonohaBlockMesh(11.2, 0.44, 5.4, p.foliageBright, p, {
    bevel: 0.09,
    cornerRadius: 0.4,
    subtleEdges: true,
  });
  base.position.y = 0.22;
  root.add(base);

  const path = createBeveledKonohaBlockMesh(10.6, 0.22, 2.6, DIRT_ROAD_MAT, p, {
    bevel: 0.04,
    subtleEdges: true,
  });
  path.position.set(0, 0.46, 0);
  root.add(path);

  // Left: Timber shinobi border gate with mossy green roof, hanging wooden plaque & twin red bullseye banners
  const bannerGate = new THREE.Group();
  bannerGate.name = 'Shinobi_Banner_Border_Gate';
  for (const sz of [-1.52, 1.52]) {
    const plinth = createBeveledKonohaBlockMesh(0.75, 0.38, 0.75, p.stoneDark, p, {
      bevel: 0.04,
      subtleEdges: true,
    });
    plinth.position.set(-2.6, 0.56, sz);
    bannerGate.add(plinth);

    const post = createBeveledKonohaDrumMesh(0.22, 0.26, 4.95, p.woodTimber, p, {
      radialSegments: 12,
      subtleEdges: true,
    });
    post.position.set(-2.6, 2.78, sz);
    bannerGate.add(post);

    const bannerBar = createBeveledKonohaBlockMesh(0.22, 0.16, 0.92, GOLD_ROPE_MAT, p, {
      bevel: 0.02,
      noEdges: true,
    });
    bannerBar.position.set(-2.35, 4.42, sz);
    bannerGate.add(bannerBar);

    const banner = createBeveledKonohaBlockMesh(0.14, 2.45, 0.74, p.vermilionRoof, p, {
      bevel: 0.02,
      subtleEdges: true,
    });
    banner.position.set(-2.35, 3.22, sz);
    bannerGate.add(banner);

    const crestOuter = createBeveledKonohaDrumMesh(0.26, 0.26, 0.18, p.plasterWall, p, {
      radialSegments: 12,
      noEdges: true,
    });
    crestOuter.rotation.z = Math.PI * 0.5;
    crestOuter.position.set(-2.34, 3.22, sz);
    bannerGate.add(crestOuter);

    const crestInner = createBeveledKonohaDrumMesh(0.14, 0.14, 0.22, p.vermilionRoof, p, {
      radialSegments: 10,
      noEdges: true,
    });
    crestInner.rotation.z = Math.PI * 0.5;
    crestInner.position.set(-2.33, 3.22, sz);
    bannerGate.add(crestInner);
  }

  const lowerTieBeam = createBeveledKonohaBlockMesh(0.36, 0.32, 3.65, WOOD_LIGHT_MAT, p, {
    bevel: 0.03,
    subtleEdges: true,
  });
  lowerTieBeam.position.set(-2.6, 4.45, 0);
  bannerGate.add(lowerTieBeam);

  const centerPlaque = createBeveledKonohaBlockMesh(0.42, 0.68, 1.35, WOOD_LIGHT_MAT, p, {
    bevel: 0.03,
    subtleEdges: true,
  });
  centerPlaque.position.set(-2.6, 4.78, 0);
  bannerGate.add(centerPlaque);

  const lintel = createBeveledKonohaBlockMesh(0.48, 0.42, 3.95, p.woodTimber, p, {
    bevel: 0.04,
    subtleEdges: true,
  });
  lintel.position.set(-2.6, 5.12, 0);
  bannerGate.add(lintel);

  const roof = createBeveledKonohaBlockMesh(0.95, 0.32, 4.25, p.greenRoof, p, {
    bevel: 0.05,
    subtleEdges: true,
  });
  roof.position.set(-2.6, 5.45, 0);
  bannerGate.add(roof);

  addExplode(explodeLayers, bannerGate, 1.3);
  root.add(bannerGate);

  // Right: Vermilion Shinto Torii Gate + stone lanterns & pine saplings
  const torii = buildMiniToriiGate(palettes, 2.8, 4.8);
  torii.rotation.y = Math.PI * 0.5;
  torii.position.set(2.6, 0.44, 0);
  root.add(torii);

  const lantern1 = createKonohaLantern(p);
  lantern1.position.set(0.1, 0.44, -1.85);
  root.add(lantern1);

  const lantern2 = createKonohaLantern(p);
  lantern2.position.set(0.1, 0.44, 1.85);
  root.add(lantern2);

  return { root, explodeLayers, animatedGates: [], animatedBeacons: [] };
}

// ============================================================================
// CATEGORY 4 — WATER & RIVERS (4 NEW PIECES)
// ============================================================================

/**
 * Wilds_53: Curved River Bend, Stream & Stepping Ford (2x2 · H 4.6m)
 */
function buildMeanderingRiverStreamBend(palettes: NarutoStudioPalettes): BuiltNarutoPiece {
  const p = palettes.konoha;
  const root = new THREE.Group();
  root.name = 'Wilds_53_Curved_River_Bend_And_Stream';
  const explodeLayers: ExplodeLayerEntry[] = [];

  const bankBase = createBeveledKonohaBlockMesh(11.2, 0.52, 11.2, p.foliageBright, p, {
    bevel: 0.1,
    cornerRadius: 0.45,
    subtleEdges: true,
  });
  bankBase.position.y = 0.26;
  root.add(bankBase);

  // Smooth meandering S-curved river ribbon with sandy bank shoulders, deep current core & stepping stones
  const riverGroup = new THREE.Group();
  riverGroup.name = 'Meandering_River_Channel';
  const riverCurvePts: Array<readonly [number, number]> = [
    [-3.6, -5.25],
    [-2.5, -2.5],
    [-0.25, -0.35],
    [1.65, 1.65],
    [3.45, 5.25],
  ];

  const sandyBank = createCurvedRibbonMesh(riverCurvePts, 2.08, 0.24, DIRT_ROAD_MAT, p, {
    segments: 28,
    bevel: 0.04,
  });
  sandyBank.position.y = 0.34;
  riverGroup.add(sandyBank);

  const shallowRiver = createCurvedRibbonMesh(riverCurvePts, 1.64, 0.28, SHALLOW_WATER_MAT, p, {
    segments: 28,
    bevel: 0.05,
  });
  shallowRiver.position.y = 0.37;
  riverGroup.add(shallowRiver);

  const deepChannel = createCurvedRibbonMesh(riverCurvePts, 0.96, 0.30, DEEP_WATER_MAT, p, {
    segments: 28,
    bevel: 0.04,
    noEdges: true,
  });
  deepChannel.position.y = 0.39;
  riverGroup.add(deepChannel);

  // Chiseled river stepping flagstones across the central bend with bubbly foam collars
  for (let i = -2; i <= 2; i++) {
    const sx = -0.35 - i * 0.56;
    const sz = -0.25 + i * 0.56;
    const foamRing = createBeveledKonohaDrumMesh(0.56, 0.62, 0.28, WATERFALL_FOAM_MAT, p, {
      radialSegments: 10,
      noEdges: true,
    });
    foamRing.position.set(sx, 0.54, sz);
    riverGroup.add(foamRing);

    const stone = createChiseledRockMesh(p, {
      rx: 0.46,
      ry: 0.28,
      rz: 0.38,
      seed: 162 + i * 3,
      profile: 'flagstone',
      mat: p.stoneLight,
      edgeAngle: 38,
      detail: 1,
      name: `River_Stepping_Stone_${i + 3}`,
    });
    stone.position.set(sx, 0.52, sz);
    stone.rotation.y = i * 0.35;
    riverGroup.add(stone);
  }
  addExplode(explodeLayers, riverGroup, 1.1);
  root.add(riverGroup);

  // Riverside rocks, reeds, and willow/broadleaf sapling
  const tree = buildAAABroadleafTree({ species: 'konohaGreen', radius: 1.05, height: 3.8, seed: 151 });
  tree.position.set(-3.4, 0.48, 2.8);
  root.add(tree);

  for (const [rx, rz, s] of [
    [2.8, -2.6, 152],
    [-2.4, 1.2, 153],
    [1.6, -1.4, 154],
  ] as const) {
    const reed = buildAAACanalReedTussock(1.25, s);
    reed.position.set(rx, 0.5, rz);
    root.add(reed);
  }

  for (const [bx, bz, s] of [
    [3.4, -3.2, 155],
    [-3.6, 0.2, 156],
    [-1.4, -4.1, 158],
    [1.9, 4.1, 159],
  ] as const) {
    const rock = buildAAARock({ rx: 0.85, ry: 0.58, rz: 0.74, style: 'river', withMossCap: true, seed: s });
    rock.position.set(bx, 0.48, bz);
    root.add(rock);
  }

  return { root, explodeLayers, animatedGates: [], animatedBeacons: [] };
}

/**
 * Wilds_54: Layered Cliff Waterfall, Plunge Pool & Dam (2x2 · H 9.4m)
 */
function buildCascadeWaterfallPool(palettes: NarutoStudioPalettes): BuiltNarutoPiece {
  const p = palettes.konoha;
  const root = new THREE.Group();
  root.name = 'Wilds_54_Layered_Cliff_Waterfall_And_Pool';
  const explodeLayers: ExplodeLayerEntry[] = [];

  const base = createBeveledKonohaBlockMesh(11.2, 0.48, 11.2, p.foliageBright, p, {
    bevel: 0.1,
    cornerRadius: 0.45,
    subtleEdges: true,
  });
  base.position.y = 0.24;
  root.add(base);

  // Rear waterfall cliff crags
  const cragLeft = makeCliffCrag(p, 2.35, 7.6, 161, true);
  cragLeft.position.set(-2.5, 0.3, -2.4);
  root.add(cragLeft);

  const cragRight = makeCliffCrag(p, 2.35, 7.8, 162, true);
  cragRight.position.set(2.5, 0.3, -2.4);
  root.add(cragRight);

  const cragCenter = makeCliffCrag(p, 2.1, 6.8, 163, false);
  cragCenter.position.set(0, 0.3, -2.8);
  root.add(cragCenter);

  // Curved waterfall lip cascade, scalloped vertical water streams, billowing mist foam & log-and-stone spillway dam
  const waterGroup = new THREE.Group();
  waterGroup.name = 'Waterfall_Cascade_Pool_And_Weir_Dam';

  const upperStream = createCurvedRibbonMesh(
    [
      [-0.18, -4.15],
      [0.08, -2.9],
      [0, -1.62],
    ],
    1.18,
    0.26,
    SHALLOW_WATER_MAT,
    p,
    { segments: 12, bevel: 0.04, noEdges: true },
  );
  upperStream.position.y = 6.5;
  waterGroup.add(upperStream);

  // Curved crest spout lip arching smoothly from the upper stream into the vertical plunge
  for (let arc = 0; arc < 5; arc++) {
    const t = arc / 4;
    const ay = 6.55 - t * t * 1.15;
    const az = -1.78 + t * 0.65;
    const crestSeg = createBeveledKonohaBlockMesh(2.25 - t * 0.12, 0.36, 0.44, arc % 2 === 0 ? SHALLOW_WATER_MAT : WATERFALL_FOAM_MAT, p, {
      bevel: 0.06,
      cornerRadius: 0.14,
      noEdges: true,
    });
    crestSeg.position.set(0, ay, az);
    crestSeg.rotation.x = t * 1.15;
    waterGroup.add(crestSeg);
  }

  // Sculpted scalloped vertical water & white-foam columns (no flat wallboard slab)
  for (const [rx, rw, mat, zOff, segH] of [
    [-0.78, 0.62, WATERFALL_FOAM_MAT, -1.16, 5.1],
    [-0.36, 0.68, SHALLOW_WATER_MAT, -1.12, 5.25],
    [0.0, 0.78, WATERFALL_FOAM_MAT, -1.08, 5.3],
    [0.38, 0.68, SHALLOW_WATER_MAT, -1.12, 5.22],
    [0.78, 0.62, WATERFALL_FOAM_MAT, -1.16, 5.08],
  ] as const) {
    const col = createBeveledKonohaDrumMesh(rw * 0.44, rw * 0.56, segH, mat, p, {
      radialSegments: 10,
      noEdges: true,
    });
    col.position.set(rx, 0.68 + segH * 0.5, zOff);
    col.rotation.x = 0.07;
    waterGroup.add(col);
  }

  const plungePool = createBeveledKonohaDrumMesh(3.65, 3.85, 0.36, SHALLOW_WATER_MAT, p, {
    radialSegments: 22,
    subtleEdges: true,
  });
  plungePool.position.set(0, 0.52, 1.25);
  waterGroup.add(plungePool);

  const deepPoolCenter = createBeveledKonohaDrumMesh(2.35, 2.55, 0.38, DEEP_WATER_MAT, p, {
    radialSegments: 18,
    noEdges: true,
  });
  deepPoolCenter.position.set(0, 0.54, 1.05);
  waterGroup.add(deepPoolCenter);

  // Soft billowing plunge-pool mist puffs ringing the base of the cascade
  for (const [fx, fy, fz, fr] of [
    [-1.15, 0.72, -0.45, 0.62],
    [-0.52, 0.85, -0.58, 0.78],
    [0.0, 0.92, -0.42, 0.85],
    [0.54, 0.84, -0.58, 0.76],
    [1.15, 0.72, -0.45, 0.6],
    [-0.78, 0.68, -0.15, 0.52],
    [0.78, 0.68, -0.15, 0.52],
  ] as const) {
    const mistPuff = makeKonohaMesh(new THREE.DodecahedronGeometry(fr, 1), WATERFALL_FOAM_MAT, p, {
      noEdges: true,
    });
    mistPuff.scale.set(1.25, 0.68, 1.15);
    mistPuff.position.set(fx, fy, fz);
    waterGroup.add(mistPuff);
  }

  // Stepped horizontal timber-log weir dam anchored with mossy river boulders & subtle central spillway stream
  for (let l = 0; l < 3; l++) {
    const log = createBeveledKonohaDrumMesh(0.18, 0.19, 4.45, p.woodTimber, p, {
      radialSegments: 10,
      subtleEdges: true,
    });
    log.rotation.z = Math.PI * 0.5;
    log.position.set(0, 0.54 + l * 0.28, 4.18);
    waterGroup.add(log);
  }
  for (const sx of [-2.25, 2.25]) {
    const damStone = buildAAARock({ rx: 0.74, ry: 0.62, rz: 0.66, style: 'river', withMossCap: true, seed: sx < 0 ? 166 : 167 });
    damStone.position.set(sx, 0.45, 4.18);
    waterGroup.add(damStone);
  }
  for (const [wx, r] of [
    [-0.42, 0.34],
    [0.0, 0.42],
    [0.42, 0.34],
  ] as const) {
    const spillStream = createBeveledKonohaDrumMesh(r * 0.75, r, 0.92, SHALLOW_WATER_MAT, p, {
      radialSegments: 10,
      noEdges: true,
    });
    spillStream.position.set(wx, 0.78, 4.35);
    spillStream.rotation.x = 0.28;
    waterGroup.add(spillStream);

    const spillSplash = makeKonohaMesh(new THREE.DodecahedronGeometry(r * 0.95, 1), WATERFALL_FOAM_MAT, p, {
      noEdges: true,
    });
    spillSplash.scale.set(1.15, 0.55, 1.1);
    spillSplash.position.set(wx, 0.52, 4.62);
    waterGroup.add(spillSplash);
  }

  addExplode(explodeLayers, waterGroup, 1.3);
  root.add(waterGroup);

  const pine1 = buildAAANiwakiPine({ species: 'kumoPine', scale: 0.72, seed: 164 });
  pine1.position.set(-3.8, 0.46, 1.8);
  root.add(pine1);

  const pine2 = buildAAANiwakiPine({ species: 'kumoPine', scale: 0.68, seed: 165 });
  pine2.position.set(3.8, 0.46, 1.8);
  root.add(pine2);

  return { root, explodeLayers, animatedGates: [], animatedBeacons: [] };
}

/**
 * Wilds_55: Wooden Waterwheel, Flume & Lily Pond (2x1 · H 6.8m)
 * Anime-pastel rustic timber waterwheel mill with a live spinning paddle wheel fed by an elevated
 * water flume, mossy stone millrace, overhanging green-tiled shelter roof, crystal lotus pond
 * ringed by mossy boulders, stepping stones, and a blooming sakura tree.
 */
function buildRusticWaterwheelMillPond(palettes: NarutoStudioPalettes): BuiltNarutoPiece {
  const p = palettes.konoha;
  const root = new THREE.Group();
  root.name = 'Wilds_55_Wooden_Waterwheel_And_Lily_Pond';
  const stage = new THREE.Group();
  stage.name = 'Waterwheel_Mill_Stage';
  root.add(stage);
  const explodeLayers: ExplodeLayerEntry[] = [];
  const animatedHooks: Array<(elapsedSec: number) => void> = [];

  const meadowMat = new THREE.MeshStandardMaterial({
    color: 0x6db062,
    roughness: 0.88,
    metalness: 0.02,
  });
  const warmTimberMat = new THREE.MeshStandardMaterial({
    color: 0xa66d3f,
    roughness: 0.78,
    metalness: 0.04,
  });
  const weatheredCedarMat = new THREE.MeshStandardMaterial({
    color: 0x734a2b,
    roughness: 0.84,
    metalness: 0.04,
  });
  const mossyStoneMat = new THREE.MeshStandardMaterial({
    color: 0x768579,
    roughness: 0.86,
    metalness: 0.03,
  });
  const crystalPondMat = new THREE.MeshStandardMaterial({
    color: 0x45bad6,
    emissive: 0x0e7490,
    emissiveIntensity: 0.14,
    roughness: 0.14,
    metalness: 0.08,
    transparent: true,
    opacity: 0.68,
  });

  // Grounded mossy meadow & stone-trimmed base terrace (11.2m x 5.4m)
  const earthTrim = createBeveledKonohaBlockMesh(11.35, 0.36, 5.5, DIRT_ROAD_MAT, p, {
    bevel: 0.07,
    cornerRadius: 0.42,
    subtleEdges: true,
  });
  earthTrim.position.y = 0.18;
  stage.add(earthTrim);

  const base = createBeveledKonohaBlockMesh(11.05, 0.28, 5.2, meadowMat, p, {
    bevel: 0.07,
    cornerRadius: 0.38,
    subtleEdges: true,
  });
  base.position.y = 0.42;
  stage.add(base);

  // =========================================================================
  // LEFT (-X): CRYSTAL LOTUS POND, MOSSY BOULDER SHORELINE, STEPPING STONES & SAKURA
  // =========================================================================
  const pondBed = createBeveledKonohaDrumMesh(2.42, 2.58, 0.22, DEEP_WATER_MAT, p, {
    radialSegments: 22,
    noEdges: true,
  });
  pondBed.scale.set(1.12, 1, 0.86);
  pondBed.position.set(-2.45, 0.52, 0.2);
  stage.add(pondBed);

  const pondSurface = createBeveledKonohaDrumMesh(2.35, 2.48, 0.12, crystalPondMat, p, {
    radialSegments: 22,
    noEdges: true,
  });
  pondSurface.scale.set(1.12, 1, 0.86);
  pondSurface.position.set(-2.45, 0.62, 0.2);
  stage.add(pondSurface);

  // Mossy chiseled boulders framing the lotus pond rim
  for (let i = 0; i < 10; i++) {
    const a = (i / 10) * Math.PI * 2 + 0.2;
    const bx = -2.45 + Math.cos(a) * 2.58;
    const bz = 0.2 + Math.sin(a) * 2.02;
    // Leave clean opening where the millrace channel empties into the pond (+X side)
    if (bx > -0.35 && Math.abs(bz) < 0.85) continue;
    const boulder = createChiseledRockMesh(p, {
      rx: 0.55 + (i % 3) * 0.18,
      ry: 0.38 + (i % 2) * 0.22,
      rz: 0.5 + (i % 2) * 0.14,
      mat: i % 2 === 0 ? mossyStoneMat : p.stoneDark,
      profile: 'boulder',
      seed: 160 + i * 11,
      subtleEdges: true,
    });
    boulder.position.set(bx, 0.48, bz);
    stage.add(boulder);
  }

  // Flagstone garden stepping path along front edge between pond and millhouse
  for (const [sx, sz, rot] of [
    [-0.95, 2.02, 0.18],
    [0.05, 1.96, -0.14],
    [1.05, 2.04, 0.22],
  ] as const) {
    const step = createChiseledRockMesh(p, {
      rx: 0.46,
      ry: 0.16,
      rz: 0.36,
      mat: p.stoneLight,
      profile: 'flagstone',
      seed: Math.round(Math.abs(sx * 31 + sz * 17)),
      subtleEdges: true,
    });
    step.position.set(sx, 0.48, sz);
    step.rotation.y = rot;
    stage.add(step);
  }

  // Sculpted lily pads & blooming pink/cream lotuses gently bobbing on the pond
  const floatingPads: Array<{ obj: THREE.Object3D; baseY: number; phase: number }> = [];
  for (const [lx, lz, scale, lotus, s] of [
    [-3.25, 0.55, 0.46, true, 171],
    [-2.05, -0.58, 0.42, true, 172],
    [-2.55, 1.05, 0.36, false, 173],
    [-1.45, 0.48, 0.38, true, 175],
    [-3.45, -0.45, 0.34, false, 176],
  ] as const) {
    const pad = buildAAALilyPadWithLotus(scale, lotus, s);
    pad.position.set(lx, 0.69, lz);
    stage.add(pad);
    floatingPads.push({ obj: pad, baseY: 0.69, phase: s * 0.4 });
  }

  // Expanding water ripple rings in pond & millrace tail-water
  const pondRipples: Array<{ mesh: THREE.Mesh; phase: number }> = [];
  for (const [rx, rz, baseR, phase] of [
    [-2.45, 0.2, 0.72, 0],
    [-0.65, 0.05, 0.56, 2.2],
  ] as const) {
    const ring = makeKonohaMesh(
      new THREE.TorusGeometry(baseR, 0.032, 8, 22),
      WATERFALL_FOAM_MAT,
      p,
      { noEdges: true },
    );
    ring.rotation.x = Math.PI * 0.5;
    ring.position.set(rx, 0.69, rz);
    stage.add(ring);
    pondRipples.push({ mesh: ring, phase });
  }

  // Lush cattail reeds, rainforest ferns & overhanging cherry blossom tree on West bank
  for (const [rx, rz, sc, seed] of [
    [-4.55, -0.95, 1.25, 174],
    [-4.35, 1.45, 1.05, 179],
    [-0.75, -1.75, 0.95, 182],
  ] as const) {
    const reeds = buildAAACanalReedTussock(sc, seed);
    reeds.position.set(rx, 0.52, rz);
    stage.add(reeds);
  }
  for (const [fx, fz, sc, seed] of [
    [-4.85, 0.25, 0.9, 185],
    [-1.15, -1.85, 0.85, 188],
    [4.75, 1.65, 0.85, 191],
  ] as const) {
    const fern = buildAAARainforestFern(sc, seed);
    fern.position.set(fx, 0.52, fz);
    stage.add(fern);
  }

  const bankSakura = buildAAABroadleafTree({
    species: 'sakura',
    radius: 1.58,
    height: 4.9,
    seed: 194,
    highDetail: true,
  });
  bankSakura.position.set(-4.35, 0.52, -1.45);
  stage.add(bankSakura);

  // Warm glowing stone lantern by the stepping stones
  const lanternPost = createBeveledKonohaDrumMesh(0.14, 0.18, 0.72, p.stoneLight, p, {
    radialSegments: 8,
    subtleEdges: true,
  });
  lanternPost.position.set(-0.25, 0.88, -1.62);
  stage.add(lanternPost);
  const lantern = createKonohaLantern(p, 0.88);
  lantern.position.set(-0.25, 1.38, -1.62);
  stage.add(lantern);

  // =========================================================================
  // RIGHT (+X): OPEN-TRUSS TIMBER & MOSSY STONE WATERWHEEL MILL + ANIMATED SPINNING WHEEL
  // =========================================================================
  const wheelHouseGroup = new THREE.Group();
  wheelHouseGroup.name = 'Timber_Waterwheel_Millhouse';

  // Mossy masonry millrace channel linking wheel tailrace smoothly into the lotus pond
  const raceBed = createBeveledKonohaBlockMesh(4.95, 0.24, 1.32, DEEP_WATER_MAT, p, {
    noEdges: true,
    cornerRadius: 0.1,
  });
  raceBed.position.set(2.05, 0.54, 0);
  wheelHouseGroup.add(raceBed);

  const raceWater = createBeveledKonohaBlockMesh(4.9, 0.12, 1.22, crystalPondMat, p, {
    noEdges: true,
    cornerRadius: 0.08,
  });
  raceWater.position.set(2.05, 0.63, 0);
  wheelHouseGroup.add(raceWater);

  // Low stepped mossy stone channel walls (replacing the old tall featureless grey concrete box!)
  for (const sz of [-0.95, 0.95]) {
    const lowStoneWall = createBeveledKonohaBlockMesh(4.15, 0.92, 0.54, mossyStoneMat, p, {
      bevel: 0.05,
      cornerRadius: 0.08,
      subtleEdges: true,
    });
    lowStoneWall.position.set(2.68, 0.96, sz);
    wheelHouseGroup.add(lowStoneWall);

    const wallCap = createBeveledKonohaBlockMesh(4.28, 0.16, 0.64, p.stoneLight, p, {
      bevel: 0.03,
      cornerRadius: 0.05,
      subtleEdges: true,
    });
    wallCap.position.set(2.68, 1.46, sz);
    wheelHouseGroup.add(wallCap);

    // Sculpted Timber A-Frame Wheel Bearings supporting the axle
    for (const dx of [-0.65, 0.65]) {
      const strut = createBeveledKonohaBlockMesh(0.22, 1.75, 0.22, weatheredCedarMat, p, {
        subtleEdges: true,
        cornerRadius: 0.03,
      });
      strut.position.set(2.65 + dx * 0.55, 2.22, sz);
      strut.rotation.z = dx > 0 ? 0.36 : -0.36;
      wheelHouseGroup.add(strut);
    }

    const bearingBlock = createBeveledKonohaBlockMesh(0.76, 0.34, 0.34, warmTimberMat, p, {
      subtleEdges: true,
      cornerRadius: 0.04,
    });
    bearingBlock.position.set(2.65, 2.95, sz);
    wheelHouseGroup.add(bearingBlock);
  }

  // Charming open-truss cedar wheelhouse shelter on the rear/right side (+Z / +X) with green kawara roof
  const shelterPosts: Array<[number, number]> = [
    [1.35, -1.78],
    [4.45, -1.78],
    [1.35, 1.78],
    [4.45, 1.78],
  ];
  for (const [px, pz] of shelterPosts) {
    const post = createBeveledKonohaBlockMesh(0.24, 4.15, 0.24, weatheredCedarMat, p, {
      subtleEdges: true,
      cornerRadius: 0.03,
    });
    post.position.set(px, 2.55, pz);
    wheelHouseGroup.add(post);

    const stoneFoot = createBeveledKonohaBlockMesh(0.42, 0.32, 0.42, p.stoneDark, p, {
      subtleEdges: true,
      cornerRadius: 0.04,
    });
    stoneFoot.position.set(px, 0.64, pz);
    wheelHouseGroup.add(stoneFoot);
  }

  // Timber eaves tie-beams & diagonal braces framing the open wheelhouse
  for (const pz of [-1.78, 1.78]) {
    const beam = createBeveledKonohaBlockMesh(3.45, 0.22, 0.24, weatheredCedarMat, p, {
      subtleEdges: true,
      cornerRadius: 0.03,
    });
    beam.position.set(2.9, 4.55, pz);
    wheelHouseGroup.add(beam);
  }
  for (const px of [1.35, 4.45]) {
    const crossBeam = createBeveledKonohaBlockMesh(0.24, 0.22, 3.85, weatheredCedarMat, p, {
      subtleEdges: true,
      cornerRadius: 0.03,
    });
    crossBeam.position.set(px, 4.55, 0);
    wheelHouseGroup.add(crossBeam);
  }

  // Green kawara-tiled overhanging millhouse hip roof crowning the wheel shelter (reaches H ~6.8m)
  const shelterRoof = createKonohaHipRoof(p, 4.25, 4.45, 1.95, p.greenRoof);
  shelterRoof.position.set(2.9, 4.65, 0);
  wheelHouseGroup.add(shelterRoof);
  addExplode(explodeLayers, shelterRoof, 1.25);

  // Elevated Cedar & Bamboo Water Flume Trestle feeding foaming water from +X onto the wheel paddles
  for (const fx of [4.85, 3.65]) {
    for (const fz of [-0.42, 0.42]) {
      const leg = createBeveledKonohaDrumMesh(0.1, 0.13, 4.05, weatheredCedarMat, p, {
        radialSegments: 8,
        subtleEdges: true,
      });
      leg.position.set(fx, 2.48, fz);
      leg.rotation.x = fz > 0 ? 0.1 : -0.1;
      wheelHouseGroup.add(leg);
    }
    const crossBar = createBeveledKonohaBlockMesh(0.18, 0.16, 0.96, warmTimberMat, p, {
      noEdges: true,
    });
    crossBar.position.set(fx, 4.35, 0);
    wheelHouseGroup.add(crossBar);
  }

  // Open U-shaped wooden flume channel carrying bright cyan water
  const flumeFloor = createBeveledKonohaBlockMesh(2.55, 0.14, 0.74, warmTimberMat, p, {
    subtleEdges: true,
    cornerRadius: 0.03,
  });
  flumeFloor.position.set(4.02, 4.52, 0);
  flumeFloor.rotation.z = 0.05;
  wheelHouseGroup.add(flumeFloor);

  for (const fz of [-0.34, 0.34]) {
    const flumeWall = createBeveledKonohaBlockMesh(2.55, 0.28, 0.1, weatheredCedarMat, p, {
      subtleEdges: true,
    });
    flumeWall.position.set(4.02, 4.68, fz);
    flumeWall.rotation.z = 0.05;
    wheelHouseGroup.add(flumeWall);
  }

  const flumeStream = createBeveledKonohaBlockMesh(2.48, 0.12, 0.52, SHALLOW_WATER_MAT, p, {
    noEdges: true,
  });
  flumeStream.position.set(4.02, 4.64, 0);
  flumeStream.rotation.z = 0.05;
  wheelHouseGroup.add(flumeStream);

  // Curved foaming water spill pouring from flume mouth onto the spinning waterwheel buckets!
  const spillArc = createBeveledKonohaBlockMesh(0.46, 1.38, 0.52, WATERFALL_FOAM_MAT, p, {
    bevel: 0.06,
    cornerRadius: 0.14,
    noEdges: true,
  });
  spillArc.position.set(2.82, 4.05, 0);
  spillArc.rotation.z = 0.28;
  wheelHouseGroup.add(spillArc);

  const splashFoam = makeKonohaMesh(
    new THREE.DodecahedronGeometry(0.48, 1),
    WATERFALL_FOAM_MAT,
    p,
    { noEdges: true },
  );
  splashFoam.scale.set(1.35, 0.62, 1.15);
  splashFoam.position.set(1.85, 0.72, 0);
  wheelHouseGroup.add(splashFoam);

  // =========================================================================
  // ANIMATED SPINNING 10-PADDLE WOODEN WATERWHEEL PIVOT
  // =========================================================================
  const wheelSpinner = new THREE.Group();
  wheelSpinner.name = 'Spinning_Waterwheel_Assembly';
  wheelSpinner.position.set(2.65, 2.95, 0);

  const axle = createBeveledKonohaDrumMesh(0.24, 0.24, 2.38, weatheredCedarMat, p, {
    radialSegments: 12,
    subtleEdges: true,
  });
  axle.rotation.x = Math.PI * 0.5;
  wheelSpinner.add(axle);

  const ironHub = createBeveledKonohaDrumMesh(0.46, 0.46, 1.02, p.pipeIron, p, {
    radialSegments: 12,
    subtleEdges: true,
  });
  ironHub.rotation.x = Math.PI * 0.5;
  wheelSpinner.add(ironHub);

  // Dual wooden outer rims + inner reinforcement rings
  const outerRimGeo = new THREE.TorusGeometry(1.92, 0.14, 10, 26);
  const innerRimGeo = new THREE.TorusGeometry(1.42, 0.08, 8, 22);
  for (const sz of [-0.42, 0.42]) {
    const outerRim = makeKonohaMesh(outerRimGeo, warmTimberMat, p, { subtleEdges: true });
    outerRim.position.z = sz;
    wheelSpinner.add(outerRim);

    const innerRim = makeKonohaMesh(innerRimGeo, weatheredCedarMat, p, { noEdges: true });
    innerRim.position.z = sz;
    wheelSpinner.add(innerRim);
  }

  // 10 radial spokes + angled wooden water buckets + iron rim straps
  const numPaddles = 10;
  for (let i = 0; i < numPaddles; i++) {
    const a = (i / numPaddles) * Math.PI * 2;
    if (i < 5) {
      const spoke = createBeveledKonohaBlockMesh(3.84, 0.14, 0.78, weatheredCedarMat, p, {
        bevel: 0.02,
        subtleEdges: true,
      });
      spoke.rotation.z = a;
      wheelSpinner.add(spoke);
    }

    const bucket = createBeveledKonohaBlockMesh(0.24, 0.54, 0.94, warmTimberMat, p, {
      bevel: 0.02,
      subtleEdges: true,
      cornerRadius: 0.03,
    });
    bucket.position.set(Math.cos(a) * 1.92, Math.sin(a) * 1.92, 0);
    bucket.rotation.z = a + 0.22;
    wheelSpinner.add(bucket);
  }

  wheelHouseGroup.add(wheelSpinner);

  // Millside wooden grain barrels & mossy corner boulder for storytelling warmth
  for (const [bx, bz] of [
    [4.45, 0.95],
    [4.95, 0.52],
  ] as const) {
    const barrel = createBeveledKonohaDrumMesh(0.32, 0.36, 0.74, warmTimberMat, p, {
      radialSegments: 12,
      subtleEdges: true,
    });
    barrel.position.set(bx, 0.88, bz);
    wheelHouseGroup.add(barrel);

    const hoop = createBeveledKonohaDrumMesh(0.36, 0.36, 0.08, p.pipeIron, p, {
      radialSegments: 12,
      noEdges: true,
    });
    hoop.position.set(bx, 0.96, bz);
    wheelHouseGroup.add(hoop);
  }

  stage.add(wheelHouseGroup);
  addExplode(explodeLayers, wheelHouseGroup, 0.9);

  // Live animation: continuous waterwheel rotation + pulsing spill foam & gentle pond lily bobbing!
  animatedHooks.push((elapsedSec) => {
    wheelSpinner.rotation.z = elapsedSec * 0.9;
    const spillPulse = 1 + Math.sin(elapsedSec * 5.2) * 0.09;
    spillArc.scale.set(spillPulse, 1, spillPulse);
    splashFoam.scale.set(
      1.35 + Math.sin(elapsedSec * 4.4) * 0.14,
      0.62 + Math.cos(elapsedSec * 4.4) * 0.08,
      1.15 + Math.sin(elapsedSec * 3.8) * 0.1,
    );
    for (const item of floatingPads) {
      item.obj.position.y = item.baseY + Math.sin(elapsedSec * 1.8 + item.phase) * 0.032;
    }
    for (const r of pondRipples) {
      const cycle = ((elapsedSec * 0.42 + r.phase / (Math.PI * 2)) % 1);
      const s = 0.65 + cycle * 0.72;
      r.mesh.scale.set(s, s, 1);
    }
  });

  return { root, explodeLayers, animatedGates: [], animatedBeacons: [], animatedHooks };
}

/**
 * Wilds_56: Lakeshore Wooden Dock & Fishing Platform (2x1 · H 5.2m)
 */
function buildLakeshoreFishingPierDock(palettes: NarutoStudioPalettes): BuiltNarutoPiece {
  const p = palettes.konoha;
  const root = new THREE.Group();
  root.name = 'Wilds_56_Lakeshore_Wooden_Dock_And_Fishing_Pier';
  const explodeLayers: ExplodeLayerEntry[] = [];

  const waterBase = createBeveledKonohaBlockMesh(11.2, 0.44, 5.4, SHALLOW_WATER_MAT, p, {
    bevel: 0.08,
    cornerRadius: 0.38,
    subtleEdges: true,
  });
  waterBase.position.y = 0.22;
  root.add(waterBase);

  // Grassy lakeshore bank on west side with stone abutment steps
  const shoreBank = createBeveledKonohaBlockMesh(3.8, 0.85, 5.2, p.foliageBright, p, {
    bevel: 0.1,
    cornerRadius: 0.35,
    subtleEdges: true,
  });
  shoreBank.position.set(-3.6, 0.65, 0);
  root.add(shoreBank);

  // Wooden pile jetty dock & fishing platform with hanging lantern pole (matching reference image wooden dock)
  const dockGroup = new THREE.Group();
  dockGroup.name = 'Timber_Lakeshore_Fishing_Dock';

  for (const dx of [-1.4, 0.8, 3.0, 4.4]) {
    for (const dz of [-1.35, 1.35]) {
      const piling = createBeveledKonohaDrumMesh(0.2, 0.23, 1.98, p.woodTimber, p, {
        radialSegments: 10,
        subtleEdges: true,
      });
      piling.position.set(dx, 1.15, dz);
      dockGroup.add(piling);

      const ropeWrap = createBeveledKonohaDrumMesh(0.24, 0.24, 0.16, GOLD_ROPE_MAT, p, {
        radialSegments: 10,
        noEdges: true,
      });
      ropeWrap.position.set(dx, 1.95, dz);
      dockGroup.add(ropeWrap);
    }
  }

  for (const sz of [-1.15, 1.15]) {
    const stringerBeam = createBeveledKonohaBlockMesh(6.5, 0.22, 0.24, p.woodTimber, p, {
      bevel: 0.03,
      subtleEdges: true,
    });
    stringerBeam.position.set(1.5, 1.48, sz);
    dockGroup.add(stringerBeam);
  }

  const mainDeck = createBeveledKonohaBlockMesh(6.6, 0.28, 3.1, WOOD_LIGHT_MAT, p, {
    bevel: 0.04,
    subtleEdges: true,
  });
  mainDeck.position.set(1.5, 1.65, 0);
  dockGroup.add(mainDeck);

  // Tall wooden lantern hook post on the dock with framed lantern roof
  const lanternPost = createBeveledKonohaDrumMesh(0.14, 0.17, 3.45, p.woodTimber, p, {
    radialSegments: 10,
    subtleEdges: true,
  });
  lanternPost.position.set(4.1, 3.25, -1.2);
  dockGroup.add(lanternPost);

  const arm = createBeveledKonohaBlockMesh(1.05, 0.16, 0.16, p.woodTimber, p, {
    bevel: 0.02,
    subtleEdges: true,
  });
  arm.position.set(3.72, 4.82, -1.2);
  dockGroup.add(arm);

  const hangingLantern = createBeveledKonohaDrumMesh(0.24, 0.22, 0.54, p.lanternGlow, p, {
    radialSegments: 10,
    noEdges: true,
  });
  hangingLantern.position.set(3.38, 4.42, -1.2);
  dockGroup.add(hangingLantern);

  const lanternCap = createBeveledKonohaDrumMesh(0.08, 0.34, 0.24, p.woodTimber, p, {
    radialSegments: 8,
    subtleEdges: true,
  });
  lanternCap.position.set(3.38, 4.72, -1.2);
  dockGroup.add(lanternCap);

  // Wicker fish baskets, wooden fishing bench & angled bamboo fishing rod
  for (const bx of [0.2, 1.1]) {
    const basket = createBeveledKonohaDrumMesh(0.34, 0.42, 0.65, WOOD_LIGHT_MAT, p, {
      radialSegments: 12,
      subtleEdges: true,
    });
    basket.position.set(bx, 2.08, 0.85);
    dockGroup.add(basket);
  }

  const fishingBench = createBeveledKonohaBlockMesh(1.45, 0.42, 0.52, p.woodTimber, p, {
    bevel: 0.03,
    subtleEdges: true,
  });
  fishingBench.position.set(2.65, 1.96, 0.75);
  dockGroup.add(fishingBench);

  const fishingRod = createBeveledKonohaDrumMesh(0.03, 0.06, 2.45, GOLD_ROPE_MAT, p, {
    radialSegments: 8,
    noEdges: true,
  });
  fishingRod.position.set(3.45, 2.45, 0.75);
  fishingRod.rotation.z = -0.82;
  dockGroup.add(fishingRod);

  addExplode(explodeLayers, dockGroup, 1.2);
  root.add(dockGroup);

  const reed1 = buildAAACanalReedTussock(1.25, 181);
  reed1.position.set(-1.55, 0.45, 1.95);
  root.add(reed1);

  const bush = buildAAABush({ species: 'konohaGreen', radius: 0.72, seed: 182, blossoms: 'cream' });
  bush.position.set(-3.8, 1.05, -1.55);
  root.add(bush);

  return { root, explodeLayers, animatedGates: [], animatedBeacons: [hangingLantern] };
}

export function buildWildernessEnvironmentPiece(
  pieceId: WildsPieceId,
  palettes: NarutoStudioPalettes,
): BuiltNarutoPiece | null {
  switch (pieceId) {
    case 'wildsAncientTwistedBanyanTree':
      return buildAncientTwistedBanyanTree(palettes);
    case 'wildsSakuraBlossomWoods':
      return buildSakuraBlossomWoods(palettes);
    case 'wildsHollowDeadwoodLogPack':
      return buildHollowDeadwoodLogPack(palettes);
    case 'wildsDenseBambooStalkGrove':
      return buildDenseBambooStalkGrove(palettes);
    case 'wildsForestUndergrowthFloraPack':
      return buildForestUndergrowthFloraPack(palettes);
    case 'wildsNaturalStoneArchCrag':
      return buildNaturalStoneArchCrag(palettes);
    case 'wildsCavernMouthCliffside':
      return buildCavernMouthCliffside(palettes);
    case 'wildsMossyBoulderOutcropPack':
      return buildMossyBoulderOutcropPack(palettes);
    case 'wildsRavineCliffOverhangWall':
      return buildRavineCliffOverhangWall(palettes);
    case 'wildsModularDirtRoadJunctions':
      return buildModularDirtRoadJunctions(palettes);
    case 'wildsStoneStairsMountainTrail':
      return buildStoneStairsMountainTrail(palettes);
    case 'wildsArchedStoneFootbridge':
      return buildArchedStoneFootbridge(palettes);
    case 'wildsTimberFootbridgeAndBrokenSpan':
      return buildTimberFootbridgeAndBrokenSpan(palettes);
    case 'wildsRoadsideCheckpointAndTorii':
      return buildRoadsideCheckpointAndTorii(palettes);
    case 'wildsMeanderingRiverStreamBend':
      return buildMeanderingRiverStreamBend(palettes);
    case 'wildsCascadeWaterfallPool':
      return buildCascadeWaterfallPool(palettes);
    case 'wildsRusticWaterwheelMillPond':
      return buildRusticWaterwheelMillPond(palettes);
    case 'wildsLakeshoreFishingPierDock':
      return buildLakeshoreFishingPierDock(palettes);
    default:
      return null;
  }
}
