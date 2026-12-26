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
  createKonohaConicalRoof,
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
  buildAAADatePalm,
  buildAAADesertAgave,
  buildAAAFoliageTuftCluster,
  buildAAAGrassCluster,
  buildAAAHangingVine,
  buildAAANiwakiPine,
  buildAAAPebbleCluster,
  buildAAARainforestFern,
  buildAAARock,
  createTaperedSplineGeo,
} from './narutoFoliageEngine';

const CHAKRA_CYAN_MAT = new THREE.MeshStandardMaterial({
  color: 0x38e8ff,
  emissive: 0x0ea5e9,
  emissiveIntensity: 0.9,
  roughness: 0.16,
  metalness: 0.12,
});

const WATER_MAT = new THREE.MeshStandardMaterial({
  color: 0x56bce3,
  roughness: 0.18,
  metalness: 0.08,
});

const WATERFALL_FOAM_MAT = new THREE.MeshStandardMaterial({
  color: 0xe6f8ff,
  emissive: 0x38bdf8,
  emissiveIntensity: 0.22,
  roughness: 0.22,
  metalness: 0.05,
});

const TENT_CANVAS_MAT = new THREE.MeshStandardMaterial({
  color: 0xe8d9be,
  roughness: 0.78,
  metalness: 0.02,
});

const STRAW_DUMMY_MAT = new THREE.MeshStandardMaterial({
  color: 0xd8a85c,
  roughness: 0.84,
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

const BRONZE_RELIC_MAT = new THREE.MeshStandardMaterial({
  color: 0xc89a48,
  roughness: 0.34,
  metalness: 0.58,
});

const SHIDE_PAPER_MAT = new THREE.MeshStandardMaterial({
  color: 0xf7f2e6,
  roughness: 0.72,
  metalness: 0.02,
});

const CAMP_CHAR_MAT = new THREE.MeshStandardMaterial({
  color: 0x3b312d,
  roughness: 0.92,
  metalness: 0.04,
});

const CAMP_EMBER_MAT = new THREE.MeshStandardMaterial({
  color: 0xff6a24,
  emissive: 0xff4500,
  emissiveIntensity: 0.95,
  roughness: 0.32,
  metalness: 0.04,
});

const CAMP_STEAM_MAT = new THREE.MeshStandardMaterial({
  color: 0xf2f7fa,
  roughness: 0.9,
  metalness: 0.0,
  transparent: true,
  opacity: 0.42,
});

function addExplode(list: ExplodeLayerEntry[], obj: THREE.Object3D, lift: number): void {
  list.push({ obj, baseY: obj.position.y, lift });
}

function buildCurvedRibbonMesh(
  pointsXZ: readonly (readonly [number, number])[],
  halfWidth: number,
  depth: number,
  mat: THREE.Material,
  p: KonohaMaterialPalette,
  opts: { steps?: number; bevel?: number; noEdges?: boolean } = {},
): THREE.Mesh {
  const curve = new THREE.SplineCurve(pointsXZ.map(([x, z]) => new THREE.Vector2(x, -z)));
  const steps = opts.steps ?? 24;
  const leftPts: THREE.Vector2[] = [];
  const rightPts: THREE.Vector2[] = [];
  for (let i = 0; i <= steps; i++) {
    const t = i / steps;
    const pt = curve.getPoint(t);
    const tan = curve.getTangent(t).normalize();
    const nx = -tan.y;
    const ny = tan.x;
    leftPts.push(new THREE.Vector2(pt.x + nx * halfWidth, pt.y + ny * halfWidth));
    rightPts.push(new THREE.Vector2(pt.x - nx * halfWidth, pt.y - ny * halfWidth));
  }
  const shape = new THREE.Shape();
  shape.moveTo(leftPts[0].x, leftPts[0].y);
  for (let i = 1; i < leftPts.length; i++) shape.lineTo(leftPts[i].x, leftPts[i].y);
  for (let i = rightPts.length - 1; i >= 0; i--) shape.lineTo(rightPts[i].x, rightPts[i].y);
  shape.closePath();

  const bevel = Math.min(opts.bevel ?? 0.03, depth * 0.25);
  const effDepth = Math.max(0.02, depth - bevel * 2);
  const geo = new THREE.ExtrudeGeometry(shape, {
    depth: effDepth,
    bevelEnabled: bevel > 0.002,
    bevelThickness: bevel,
    bevelSize: bevel,
    bevelSegments: 2,
  });
  geo.rotateX(-Math.PI * 0.5);
  geo.translate(0, bevel, 0);
  normalizeKonohaUVs(geo, 0.28);
  return makeKonohaMesh(geo, mat, p, {
    subtleEdges: true,
    noEdges: opts.noEdges ?? false,
    edgeAngle: 48,
  });
}

function buildScallopedWaterfallCascade(
  p: KonohaMaterialPalette,
  width: number,
  height: number,
  seed: number,
): THREE.Group {
  const g = new THREE.Group();
  g.name = 'Scalloped_Waterfall_Cascade';

  // Curved crest lip at top of fall
  for (let i = 0; i < 4; i++) {
    const t = i / 3;
    const lip = createBeveledKonohaBlockMesh(
      width * (0.94 - t * 0.05),
      0.22,
      0.46,
      i % 2 === 0 ? WATER_MAT : WATERFALL_FOAM_MAT,
      p,
      { bevel: 0.05, cornerRadius: 0.1, noEdges: true, skipArchTrim: true },
    );
    lip.position.set(0, height - 0.14 - t * 0.24, -0.3 + t * 0.28);
    lip.rotation.x = t * 0.48;
    g.add(lip);
  }

  // 5 scalloped alternating turquoise & foam vertical streams
  const ribCount = 5;
  for (let i = 0; i < ribCount; i++) {
    const u = (i / (ribCount - 1)) * 2 - 1;
    const isFoam = i % 2 === 0;
    const ribW = (width / ribCount) * (isFoam ? 1.05 : 1.18);
    const ribD = isFoam ? 0.32 : 0.24;
    const rib = createBeveledKonohaBlockMesh(
      ribW,
      height * (0.96 - Math.abs(u) * 0.05),
      ribD,
      isFoam ? WATERFALL_FOAM_MAT : WATER_MAT,
      p,
      { bevel: 0.05, cornerRadius: 0.08, noEdges: true, skipArchTrim: true },
    );
    rib.position.set(
      u * (width * 0.36),
      height * 0.48,
      0.16 + Math.cos(u * 1.15) * 0.14 + (isFoam ? 0.04 : 0),
    );
    g.add(rib);
  }

  // Churning plunge-pool foam mist puffs at the base
  for (let m = 0; m < 6; m++) {
    const u = (m / 5) * 2 - 1;
    const puffR = 0.34 + (1 - Math.abs(u)) * 0.24 + ((m + seed) % 2) * 0.06;
    const puff = makeKonohaMesh(new THREE.SphereGeometry(puffR, 12, 10), WATERFALL_FOAM_MAT, p, {
      noEdges: true,
    });
    puff.scale.set(1.18, 0.72, 1.05);
    puff.position.set(u * (width * 0.56), puffR * 0.36, 0.36 + (1 - Math.abs(u)) * 0.26);
    g.add(puff);
  }
  return g;
}

function buildFramedShojiWindow(
  p: KonohaMaterialPalette,
  w: number,
  h: number,
  depth = 0.24,
): { group: THREE.Group; glow: THREE.Mesh } {
  const g = new THREE.Group();
  const frame = createBeveledKonohaBlockMesh(w, h, depth, p.woodTimber, p, {
    bevel: 0.025,
    subtleEdges: true,
    skipArchTrim: true,
  });
  g.add(frame);

  const glow = createBeveledKonohaBlockMesh(w - 0.18, h - 0.18, depth + 0.04, p.lanternGlow, p, {
    bevel: 0.012,
    noEdges: true,
  });
  g.add(glow);

  const hBar = createBeveledKonohaBlockMesh(w - 0.12, 0.07, depth + 0.07, p.woodTimber, p, {
    bevel: 0.01,
    noEdges: true,
  });
  g.add(hBar);

  const vBar = createBeveledKonohaBlockMesh(0.07, h - 0.12, depth + 0.07, p.woodTimber, p, {
    bevel: 0.01,
    noEdges: true,
  });
  g.add(vBar);

  const sill = createBeveledKonohaBlockMesh(w + 0.18, 0.1, depth + 0.12, p.woodTimber, p, {
    bevel: 0.015,
    noEdges: true,
  });
  sill.position.set(0, -h * 0.5 - 0.03, 0.03);
  g.add(sill);

  const lintel = createBeveledKonohaBlockMesh(w + 0.2, 0.11, depth + 0.14, p.woodTimber, p, {
    bevel: 0.015,
    noEdges: true,
  });
  lintel.position.set(0, h * 0.5 + 0.03, 0.03);
  g.add(lintel);

  return { group: g, glow };
}

function buildOpenTimberBalustrade(
  p: KonohaMaterialPalette,
  length: number,
  height = 0.68,
  posts = 3,
  railMat: THREE.Material = p.woodTimber,
): THREE.Group {
  const g = new THREE.Group();
  const topRail = createBeveledKonohaBlockMesh(length, 0.11, 0.12, railMat, p, {
    bevel: 0.02,
    noEdges: true,
  });
  topRail.position.y = height - 0.06;
  g.add(topRail);

  const midRail = createBeveledKonohaBlockMesh(length - 0.08, 0.08, 0.08, WOOD_LIGHT_MAT, p, {
    bevel: 0.015,
    noEdges: true,
  });
  midRail.position.y = height * 0.48;
  g.add(midRail);

  const count = Math.max(2, posts);
  for (let i = 0; i < count; i++) {
    const t = i / (count - 1);
    const px = THREE.MathUtils.lerp(-length * 0.5 + 0.08, length * 0.5 - 0.08, t);
    const post = createBeveledKonohaBlockMesh(0.13, height + 0.06, 0.13, railMat, p, {
      bevel: 0.02,
      noEdges: true,
    });
    post.position.set(px, height * 0.5, 0);
    g.add(post);
  }
  return g;
}

function makeCliffCrag(
  palette: KonohaMaterialPalette,
  baseRadius: number,
  height: number,
  seed: number,
  withGrassCap = true,
  rockMat?: THREE.Material,
  trimMat?: THREE.Material,
  grassMat?: THREE.Material,
  topRatio = 0.70,
): THREE.Group {
  return createKonohaCliffCrag(palette, {
    baseRadius,
    topRadius: baseRadius * topRatio,
    height,
    seed,
    withGrassCap,
    rockMat,
    trimMat,
    grassMat,
  });
}

function buildMiniTorii(palettes: NarutoStudioPalettes, span = 2.8, height = 4.4): THREE.Group {
  const p = palettes.konoha;
  const g = new THREE.Group();
  g.name = 'Torii_Arch';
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

  const kasagi = createBeveledKonohaBlockMesh(span + colR * 5.0, 0.32, colR * 1.85, p.vermilionRoof, p, {
    bevel: 0.04,
    subtleEdges: true,
  });
  kasagi.position.set(0, height * 0.96, 0);
  g.add(kasagi);

  return g;
}

// ============================================================================
// CATEGORY 5 — WILDERNESS BUILDINGS (4 NEW PIECES)
// ============================================================================

/**
 * Wilds_57: Tall X-Braced Timber Wilderness Watchtower (1x1 · H 11.4m)
 */
function buildTimberWatchtowerLookout(palettes: NarutoStudioPalettes): BuiltNarutoPiece {
  const p = palettes.konoha;
  const root = new THREE.Group();
  root.name = 'Wilds_57_Tall_Timber_Wilderness_Watchtower';
  const explodeLayers: ExplodeLayerEntry[] = [];

  const base = createBeveledKonohaBlockMesh(5.4, 0.48, 5.4, p.foliageBright, p, {
    bevel: 0.09,
    cornerRadius: 0.38,
    subtleEdges: true,
  });
  base.position.y = 0.24;
  root.add(base);

  const plinth = createBeveledKonohaBlockMesh(3.4, 0.55, 3.4, p.stoneDark, p, {
    bevel: 0.06,
    subtleEdges: true,
  });
  plinth.position.set(0, 0.68, 0);
  root.add(plinth);

  // 4 tall corner posts, 3 levels of horizontal tie-beams, 4-sided diagonal X-bracing & climbing ladder
  const towerFrame = new THREE.Group();
  towerFrame.name = 'X_Braced_Timber_Tower_Frame';
  for (const sx of [-1.15, 1.15]) {
    for (const sz of [-1.15, 1.15]) {
      const post = createBeveledKonohaDrumMesh(0.2, 0.25, 8.6, p.woodTimber, p, {
        radialSegments: 12,
        subtleEdges: true,
      });
      post.position.set(sx, 5.1, sz);
      towerFrame.add(post);
    }
  }

  for (const h of [2.8, 5.2, 7.6]) {
    const platform = createBeveledKonohaBlockMesh(2.75, 0.26, 2.75, WOOD_LIGHT_MAT, p, {
      bevel: 0.04,
      subtleEdges: true,
    });
    platform.position.set(0, h, 0);
    towerFrame.add(platform);
  }

  // Diagonal X-bracing struts on ALL 4 faces (+Z, -Z, +X, -X) across all 3 tiers (matching reference watchtower)
  for (const tierY of [1.75, 4.0, 6.4]) {
    for (const rot of [-0.66, 0.66]) {
      for (const sz of [-1.15, 1.15]) {
        const zBrace = createBeveledKonohaBlockMesh(2.85, 0.16, 0.16, WOOD_LIGHT_MAT, p, {
          bevel: 0.02,
          subtleEdges: true,
        });
        zBrace.position.set(0, tierY, sz);
        zBrace.rotation.z = rot;
        towerFrame.add(zBrace);
      }

      for (const sx of [-1.15, 1.15]) {
        const xBrace = createBeveledKonohaBlockMesh(0.16, 0.16, 2.85, WOOD_LIGHT_MAT, p, {
          bevel: 0.02,
          subtleEdges: true,
        });
        xBrace.position.set(sx, tierY, 0);
        xBrace.rotation.x = rot;
        towerFrame.add(xBrace);
      }
    }
  }

  // Central wooden climbing ladder rising through the tower tiers
  for (const lx of [-0.28, 0.28]) {
    const ladderRail = createBeveledKonohaBlockMesh(0.12, 7.1, 0.14, p.woodTimber, p, {
      bevel: 0.015,
      subtleEdges: true,
    });
    ladderRail.position.set(lx, 4.35, 0.45);
    ladderRail.rotation.x = -0.08;
    towerFrame.add(ladderRail);
  }

  // Upper lookout cabin railings on all 4 sides & hipped timber shingle roof with hanging alarm bell
  for (const sz of [-1.25, 1.25]) {
    const railZ = createBeveledKonohaBlockMesh(2.7, 0.85, 0.18, p.woodTimber, p, {
      bevel: 0.03,
      subtleEdges: true,
    });
    railZ.position.set(0, 8.12, sz);
    towerFrame.add(railZ);
  }
  for (const sx of [-1.25, 1.25]) {
    const railX = createBeveledKonohaBlockMesh(0.18, 0.85, 2.7, p.woodTimber, p, {
      bevel: 0.03,
      subtleEdges: true,
    });
    railX.position.set(sx, 8.12, 0);
    towerFrame.add(railX);
  }

  const alarmBell = createBeveledKonohaDrumMesh(0.2, 0.28, 0.48, GOLD_ROPE_MAT, p, {
    radialSegments: 12,
    subtleEdges: true,
  });
  alarmBell.position.set(0, 9.02, 0);
  towerFrame.add(alarmBell);

  const roof = createKonohaHipRoof(p, 3.35, 3.35, 1.95, p.woodTimber);
  roof.position.set(0, 9.35, 0);
  towerFrame.add(roof);

  addExplode(explodeLayers, towerFrame, 1.6);
  root.add(towerFrame);

  const bush = buildAAABush({ species: 'konohaGreen', radius: 0.72, seed: 191, blossoms: 'none' });
  bush.position.set(-1.95, 0.46, 1.85);
  root.add(bush);

  return { root, explodeLayers, animatedGates: [], animatedBeacons: [] };
}

/**
 * Wilds_58: Wilderness Hunter Cabin & Stilt Fishing Hut (2x1 · H 7.4m)
 */
function buildHunterAndFishingStiltCabins(palettes: NarutoStudioPalettes): BuiltNarutoPiece {
  const p = palettes.konoha;
  const root = new THREE.Group();
  root.name = 'Wilds_58_Hunter_Cabin_And_Stilt_Fishing_Hut';
  const explodeLayers: ExplodeLayerEntry[] = [];

  const base = createBeveledKonohaBlockMesh(11.2, 0.46, 5.4, p.foliageBright, p, {
    bevel: 0.09,
    cornerRadius: 0.4,
    subtleEdges: true,
  });
  base.position.y = 0.23;
  root.add(base);

  // Subtle shoreline brook edge beneath the stilt fishing hut
  const bankPool = createBeveledKonohaBlockMesh(4.85, 0.16, 4.45, WATER_MAT, p, {
    bevel: 0.04,
    cornerRadius: 0.35,
    noEdges: true,
    skipArchTrim: true,
  });
  bankPool.position.set(2.75, 0.46, 0.0);
  root.add(bankPool);

  // Left: Rustic timber-framed hunter cabin with stone plinth, corner posts, awning stoop, chimney & firewood
  const hunterCabin = new THREE.Group();
  hunterCabin.name = 'Wilderness_Hunter_Cabin';

  const hPlinth = createBeveledKonohaBlockMesh(3.95, 0.72, 3.55, p.stoneDark, p, {
    bevel: 0.06,
    subtleEdges: true,
    skipArchTrim: true,
  });
  hPlinth.position.set(-2.75, 0.76, -0.15);
  hunterCabin.add(hPlinth);

  const hBody = createBeveledKonohaBlockMesh(3.45, 2.75, 3.05, WOOD_LIGHT_MAT, p, {
    bevel: 0.06,
    subtleEdges: true,
    skipArchTrim: true,
  });
  hBody.position.set(-2.75, 2.48, -0.15);
  hunterCabin.add(hBody);

  // Dark cedar corner posts, mid-wall tie-beam & horizontal timber bands for authentic rustic log-cabin craft
  for (const sx of [-1, 1]) {
    for (const sz of [-1, 1]) {
      const post = createBeveledKonohaBlockMesh(0.24, 2.82, 0.24, p.woodTimber, p, {
        bevel: 0.03,
        subtleEdges: true,
      });
      post.position.set(-2.75 + sx * 1.66, 2.48, -0.15 + sz * 1.46);
      hunterCabin.add(post);
    }
  }
  for (const by of [1.22, 3.74]) {
    const band = createBeveledKonohaBlockMesh(3.62, 0.18, 3.22, p.woodTimber, p, {
      bevel: 0.025,
      noEdges: true,
    });
    band.position.set(-2.75, by, -0.15);
    hunterCabin.add(band);
  }

  // Timber doorway with lintel, pitched mini porch awning & stone doorstep
  const hDoor = createBeveledKonohaBlockMesh(0.96, 1.88, 0.24, p.woodTimber, p, {
    bevel: 0.03,
    subtleEdges: true,
  });
  hDoor.position.set(-2.32, 2.04, 1.38);
  hunterCabin.add(hDoor);

  const doorStep = createBeveledKonohaBlockMesh(1.36, 0.34, 0.72, p.cobbleStreet, p, {
    bevel: 0.03,
    subtleEdges: true,
    skipArchTrim: true,
  });
  doorStep.position.set(-2.32, 0.58, 1.72);
  hunterCabin.add(doorStep);

  const doorAwning = createBeveledKonohaBlockMesh(1.48, 0.16, 0.72, p.greenRoof, p, {
    bevel: 0.025,
    subtleEdges: true,
  });
  doorAwning.position.set(-2.32, 3.16, 1.66);
  doorAwning.rotation.x = 0.26;
  hunterCabin.add(doorAwning);

  for (const sx of [-0.58, 0.58]) {
    const brace = createBeveledKonohaBlockMesh(0.11, 0.55, 0.11, p.woodTimber, p, {
      bevel: 0.015,
      noEdges: true,
    });
    brace.position.set(-2.32 + sx, 2.94, 1.56);
    brace.rotation.x = 0.62;
    hunterCabin.add(brace);
  }

  const hWin = buildFramedShojiWindow(p, 0.86, 0.88, 0.22);
  hWin.group.position.set(-3.55, 2.52, 1.38);
  hunterCabin.add(hWin.group);

  // Tapered stone chimney stack with projecting cap + stacked firewood logs beside the base
  const chimney = createBeveledKonohaBlockMesh(0.76, 4.65, 0.76, p.stoneDark, p, {
    bevel: 0.05,
    subtleEdges: true,
    skipArchTrim: true,
  });
  chimney.position.set(-4.48, 2.98, -0.35);
  hunterCabin.add(chimney);

  const chimneyCap = createBeveledKonohaBlockMesh(0.94, 0.22, 0.94, p.stoneLight, p, {
    bevel: 0.03,
    subtleEdges: true,
    skipArchTrim: true,
  });
  chimneyCap.position.set(-4.48, 5.34, -0.35);
  hunterCabin.add(chimneyCap);

  for (let row = 0; row < 2; row++) {
    for (let col = 0; col < 3 - row; col++) {
      const log = createBeveledKonohaDrumMesh(0.11, 0.11, 0.82, p.woodTimber, p, {
        radialSegments: 8,
        noEdges: true,
      });
      log.rotation.x = Math.PI * 0.5;
      log.position.set(-4.52 + (col - (1 - row * 0.5)) * 0.24, 0.58 + row * 0.19, 0.65);
      hunterCabin.add(log);
    }
  }

  const hRoof = createKonohaHipRoof(p, 4.25, 3.85, 1.85, p.greenRoof);
  hRoof.position.set(-2.75, 3.82, -0.15);
  hunterCabin.add(hRoof);

  const hunterCrate = buildFramedShinobiCrate(p, 0.78, 0.78, 0.78);
  hunterCrate.position.set(-0.62, 0.82, 1.15);
  hunterCabin.add(hunterCrate);

  addExplode(explodeLayers, hunterCabin, 1.3);
  root.add(hunterCabin);

  // Right: Elevated Stilt Fishing Hut with X-braced stilts, open post-and-rail porch & real stringer stairs
  const stiltHut = new THREE.Group();
  stiltHut.name = 'Elevated_Stilt_Fishing_Hut';

  for (const sx of [1.1, 4.3]) {
    for (const sz of [-1.45, 1.35]) {
      const stilt = createBeveledKonohaDrumMesh(0.18, 0.22, 1.88, p.woodTimber, p, {
        radialSegments: 10,
        subtleEdges: true,
      });
      stilt.position.set(sx, 1.28, sz);
      stiltHut.add(stilt);
    }
  }
  // Horizontal deck joists + diagonal cross-bracing under the stilts
  for (const sx of [1.1, 4.3]) {
    const sideTie = createBeveledKonohaBlockMesh(0.14, 0.16, 2.85, p.woodTimber, p, {
      bevel: 0.02,
      noEdges: true,
    });
    sideTie.position.set(sx, 1.15, -0.05);
    stiltHut.add(sideTie);
  }
  const frontBrace = createBeveledKonohaBlockMesh(3.25, 0.14, 0.14, p.woodTimber, p, {
    bevel: 0.02,
    noEdges: true,
  });
  frontBrace.position.set(2.7, 1.25, -1.45);
  stiltHut.add(frontBrace);

  const deck = createBeveledKonohaBlockMesh(3.95, 0.24, 3.45, WOOD_LIGHT_MAT, p, {
    bevel: 0.04,
    subtleEdges: true,
    skipArchTrim: true,
  });
  deck.position.set(2.7, 2.04, -0.05);
  stiltHut.add(deck);

  // Open post-and-rail porch balustrades around the stilt deck (never solid wall slabs!)
  for (const sx of [0.84, 4.56]) {
    const sideRail = buildOpenTimberBalustrade(p, 3.25, 0.72, 4, p.woodTimber);
    sideRail.rotation.y = Math.PI * 0.5;
    sideRail.position.set(sx, 2.14, -0.05);
    stiltHut.add(sideRail);
  }
  for (const fx of [1.46, 3.94]) {
    const frontRail = buildOpenTimberBalustrade(p, 1.22, 0.72, 2, p.woodTimber);
    frontRail.position.set(fx, 2.14, 1.56);
    stiltHut.add(frontRail);
  }

  const cabinWalls = createBeveledKonohaBlockMesh(2.9, 2.55, 2.45, p.plasterWall, p, {
    bevel: 0.06,
    subtleEdges: true,
  });
  cabinWalls.position.set(2.7, 3.42, -0.35);
  stiltHut.add(cabinWalls);

  const stiltDoor = createBeveledKonohaBlockMesh(0.86, 1.72, 0.22, p.woodTimber, p, {
    bevel: 0.03,
    subtleEdges: true,
  });
  stiltDoor.position.set(2.34, 3.02, 0.88);
  stiltHut.add(stiltDoor);

  const stiltWin = buildFramedShojiWindow(p, 0.72, 0.76, 0.22);
  stiltWin.group.position.set(3.42, 3.36, 0.88);
  stiltHut.add(stiltWin.group);

  const stiltRoof = createKonohaHipRoof(p, 3.65, 3.25, 1.78, p.woodTimber);
  stiltRoof.position.set(2.7, 4.66, -0.35);
  stiltHut.add(stiltRoof);

  // Real sloped timber stair stringers + 4 open plank treads + side stair handrails
  for (const sx of [2.14, 3.26]) {
    const stringer = createBeveledKonohaBlockMesh(0.14, 0.2, 2.15, p.woodTimber, p, {
      bevel: 0.02,
      noEdges: true,
    });
    stringer.position.set(sx, 1.26, 2.12);
    stringer.rotation.x = 0.76;
    stiltHut.add(stringer);
  }
  for (let s = 0; s < 4; s++) {
    const tread = createBeveledKonohaBlockMesh(1.18, 0.12, 0.34, WOOD_LIGHT_MAT, p, {
      bevel: 0.02,
      subtleEdges: true,
    });
    tread.position.set(2.7, 0.72 + s * 0.38, 2.56 - s * 0.34);
    stiltHut.add(tread);
  }

  const hutReeds = buildAAACanalReedTussock(1.05, 198);
  hutReeds.position.set(4.65, 0.48, 1.65);
  root.add(hutReeds);

  const hutRock = buildAAARock({
    rx: 0.52,
    ry: 0.38,
    rz: 0.46,
    style: 'river',
    withMossCap: true,
    seed: 199,
  });
  hutRock.position.set(0.75, 0.48, 1.85);
  root.add(hutRock);

  root.add(stiltHut);

  return { root, explodeLayers, animatedGates: [], animatedBeacons: [hWin.glow, stiltWin.glow] };
}

/**
 * Wilds_59: Overgrown Ruined Temple & Abandoned Shrine (2x1 · H 8.2m)
 */
function buildAbandonedRuinedTempleShrine(palettes: NarutoStudioPalettes): BuiltNarutoPiece {
  const p = palettes.konoha;
  const root = new THREE.Group();
  root.name = 'Wilds_59_Overgrown_Ruined_Temple_And_Shrine';
  const explodeLayers: ExplodeLayerEntry[] = [];

  const base = createBeveledKonohaBlockMesh(11.2, 0.48, 5.4, p.foliageBright, p, {
    bevel: 0.09,
    cornerRadius: 0.42,
    subtleEdges: true,
  });
  base.position.y = 0.24;
  root.add(base);

  // Two-tier mossy stone temple dais + stepped front cobble stairs + flagstone path from Torii gate
  const lowerDais = createBeveledKonohaBlockMesh(6.25, 0.52, 4.35, p.stoneDark, p, {
    bevel: 0.07,
    subtleEdges: true,
    skipArchTrim: true,
  });
  lowerDais.position.set(-1.65, 0.68, -0.15);
  root.add(lowerDais);

  const upperDais = createBeveledKonohaBlockMesh(5.65, 0.36, 3.85, p.cobbleStreet, p, {
    bevel: 0.05,
    subtleEdges: true,
    skipArchTrim: true,
  });
  upperDais.position.set(-1.65, 1.08, -0.15);
  root.add(upperDais);

  for (let s = 0; s < 2; s++) {
    const step = createBeveledKonohaBlockMesh(2.05, 0.28 + s * 0.26, 0.58, p.cobbleStreet, p, {
      bevel: 0.03,
      subtleEdges: true,
      skipArchTrim: true,
    });
    step.position.set(-1.65, 0.48 + (0.28 + s * 0.26) * 0.5, 2.28 - s * 0.44);
    root.add(step);
  }

  for (const [fx, fz, fr] of [
    [0.55, 1.55, 0.14],
    [1.65, 1.12, -0.18],
    [2.75, 0.72, 0.08],
  ] as const) {
    const flag = createChiseledRockMesh(p, {
      rx: 0.56,
      ry: 0.16,
      rz: 0.42,
      seed: Math.round((fx + 4) * 31),
      profile: 'flagstone',
      mat: p.stoneLight,
      edgeAngle: 44,
      detail: 1,
    });
    flag.position.set(fx, 0.42, fz);
    flag.rotation.y = fr;
    root.add(flag);
  }

  // Ruined temple sanctuary with stepped broken masonry walls, stone pilasters, rubble, partial pitched roof & glowing altar
  const templeGroup = new THREE.Group();
  templeGroup.name = 'Ruined_Temple_Sanctuary';

  // Left intact stone sanctuary wall with corner quoins & carved niche trim
  const leftWall = createBeveledKonohaBlockMesh(0.72, 3.45, 3.15, p.stoneLight, p, {
    bevel: 0.05,
    subtleEdges: true,
    skipArchTrim: true,
  });
  leftWall.position.set(-3.65, 2.95, -0.15);
  templeGroup.add(leftWall);

  // Right crumbling stepped ruined wall (broken lower toward the front!)
  const rightWallRear = createBeveledKonohaBlockMesh(0.72, 3.15, 1.65, p.stoneLight, p, {
    bevel: 0.05,
    subtleEdges: true,
    skipArchTrim: true,
  });
  rightWallRear.position.set(0.35, 2.8, -0.85);
  templeGroup.add(rightWallRear);

  const rightWallFrontLow = createBeveledKonohaBlockMesh(0.72, 1.75, 1.55, p.stoneLight, p, {
    bevel: 0.05,
    subtleEdges: true,
    skipArchTrim: true,
  });
  rightWallFrontLow.position.set(0.35, 2.1, 0.58);
  templeGroup.add(rightWallFrontLow);

  // Back sanctuary wall with stone frieze ledge
  const backWall = createBeveledKonohaBlockMesh(4.45, 3.65, 0.68, p.stoneDark, p, {
    bevel: 0.06,
    subtleEdges: true,
    skipArchTrim: true,
  });
  backWall.position.set(-1.65, 3.05, -1.52);
  templeGroup.add(backWall);

  // 4 weathered corner stone columns + broken front-right pillar stub
  for (const [cx, cz, ch] of [
    [-3.65, 1.4, 3.55],
    [-3.65, -1.52, 3.72],
    [0.35, -1.52, 3.35],
    [0.35, 1.38, 1.92],
  ] as const) {
    const col = createBeveledKonohaDrumMesh(0.24, 0.28, ch, p.stoneDark, p, {
      radialSegments: 10,
      subtleEdges: true,
    });
    col.position.set(cx, 1.24 + ch * 0.5, cz);
    templeGroup.add(col);
  }

  // Cascading AAA multi-card leafy moss cushions draping naturally atop the crumbling walls
  for (const [mx, my, mz, mrx, mry, mrz, mSeed, mSpecies] of [
    [-3.65, 4.72, -1.05, 0.66, 0.32, 0.95, 204, 'konohaGreen'],
    [-3.62, 4.68, 0.58, 0.68, 0.3, 0.98, 205, 'kumoPine'],
    [0.35, 4.38, -0.88, 0.66, 0.32, 0.92, 206, 'konohaGreen'],
    [0.36, 2.98, 0.55, 0.64, 0.3, 0.86, 208, 'kumoPine'],
    [-1.68, 4.86, -1.52, 1.15, 0.36, 0.56, 209, 'konohaGreen'],
  ] as const) {
    const wallMoss = buildAAAFoliageTuftCluster({
      species: mSpecies,
      rx: mrx,
      ry: mry,
      rz: mrz,
      seed: mSeed,
      cardsPerPuff: 8,
      name: `Ruins_Wall_Moss_Tuft_${mSeed}`,
    });
    wallMoss.position.set(mx, my, mz);
    templeGroup.add(wallMoss);
  }

  // Extra hanging ivy vines cascading down the crumbling stone walls
  for (const [vx, vy, vz, vLen, vSeed] of [
    [-3.28, 4.55, 0.42, 1.55, 224],
    [0.72, 4.25, -0.82, 1.48, 226],
  ] as const) {
    const wallVine = buildAAAHangingVine({
      length: vLen,
      species: 'konohaGreen',
      seed: vSeed,
      thickness: 0.025,
      name: `Ruins_Wall_Ivy_${vSeed}`,
    });
    wallVine.position.set(vx, vy, vz);
    templeGroup.add(wallVine);
  }

  // Fallen masonry rubble blocks, mossy stones & shattered green kawara roof-tile debris
  for (const [rx, ry, rz, s, rot] of [
    [0.52, 1.38, 1.35, 0.42, 0.4],
    [-0.18, 1.36, 1.18, 0.34, -0.35],
    [1.15, 0.48, -0.95, 0.56, 0.2],
  ] as const) {
    const rubble = buildAAARock({
      rx: s * 1.1,
      ry: s * 0.72,
      rz: s,
      style: 'granite',
      withMossCap: true,
      seed: Math.round((rx + 5) * 43),
    });
    rubble.position.set(rx, ry, rz);
    rubble.rotation.y = rot;
    templeGroup.add(rubble);
  }

  for (const [tx, ty, tz, rx, ry, rzRot] of [
    [0.98, 0.62, 0.45, 0.24, 0.42, -0.36],
    [0.24, 1.38, 0.05, -0.18, -0.55, 0.28],
    [1.36, 0.56, -0.18, 0.14, 1.05, 0.42],
  ] as const) {
    const roofShard = createBeveledKonohaBlockMesh(0.68, 0.12, 0.52, p.greenRoof, p, {
      bevel: 0.02,
      subtleEdges: true,
      name: 'Fallen_Kawara_Roof_Shard',
    });
    roofShard.position.set(tx, ty, tz);
    roofShard.rotation.set(rx, ry, rzRot);
    templeGroup.add(roofShard);
  }

  // Carved tiered sanctuary altar with braided golden shimenawa, hanging shide & Sacred Spirit Mirror relic
  const altarBase = createBeveledKonohaBlockMesh(1.65, 0.38, 1.12, p.stoneLight, p, {
    bevel: 0.04,
    subtleEdges: true,
  });
  altarBase.position.set(-1.65, 1.42, -0.58);
  templeGroup.add(altarBase);

  const altarPedestal = createBeveledKonohaBlockMesh(1.24, 0.96, 0.84, p.stoneDark, p, {
    bevel: 0.04,
    subtleEdges: true,
  });
  altarPedestal.position.set(-1.65, 2.02, -0.58);
  templeGroup.add(altarPedestal);

  const altarCap = createBeveledKonohaBlockMesh(1.46, 0.18, 1.02, p.stoneLight, p, {
    bevel: 0.03,
    subtleEdges: true,
  });
  altarCap.position.set(-1.65, 2.54, -0.58);
  templeGroup.add(altarCap);

  // Braided golden shimenawa rope across altar front + 3 white zigzag shide paper talismans
  const shimenawaGeo = createTaperedSplineGeo(
    new THREE.CatmullRomCurve3([
      new THREE.Vector3(-2.32, 2.46, -0.06),
      new THREE.Vector3(-1.98, 2.34, -0.02),
      new THREE.Vector3(-1.65, 2.28, -0.01),
      new THREE.Vector3(-1.32, 2.34, -0.02),
      new THREE.Vector3(-0.98, 2.46, -0.06),
    ]),
    0.042,
    0.042,
    14,
    8,
  );
  const shimenawaRope = makeKonohaMesh(shimenawaGeo, GOLD_ROPE_MAT, p, {
    name: 'Altar_Shimenawa_Rope',
    noEdges: true,
  });
  templeGroup.add(shimenawaRope);

  for (const sx of [-2.02, -1.65, -1.28]) {
    const shideUpper = createBeveledKonohaBlockMesh(0.11, 0.16, 0.025, SHIDE_PAPER_MAT, p, {
      bevel: 0.004,
      noEdges: true,
    });
    shideUpper.position.set(sx, 2.2, -0.01);
    shideUpper.rotation.z = 0.22;
    templeGroup.add(shideUpper);

    const shideLower = createBeveledKonohaBlockMesh(0.1, 0.15, 0.025, SHIDE_PAPER_MAT, p, {
      bevel: 0.004,
      noEdges: true,
    });
    shideLower.position.set(sx + 0.04, 2.08, -0.01);
    shideLower.rotation.z = -0.24;
    templeGroup.add(shideLower);
  }

  // Sculpted Sacred Spirit Mirror & Chakra Crystal Relic (replaces bare cone!)
  const relicCradle = createBeveledKonohaDrumMesh(0.28, 0.42, 0.22, BRONZE_RELIC_MAT, p, {
    radialSegments: 12,
    subtleEdges: true,
    name: 'Relic_Lotus_Cradle',
  });
  relicCradle.position.set(-1.65, 2.72, -0.58);
  templeGroup.add(relicCradle);

  for (const side of [-1, 1]) {
    const bracket = createBeveledKonohaBlockMesh(0.12, 0.48, 0.14, BRONZE_RELIC_MAT, p, {
      bevel: 0.02,
      subtleEdges: true,
    });
    bracket.position.set(-1.65 + side * 0.42, 2.94, -0.58);
    bracket.rotation.z = side * -0.22;
    templeGroup.add(bracket);
  }

  const mirrorHalo = makeKonohaMesh(
    new THREE.TorusGeometry(0.46, 0.068, 10, 24),
    BRONZE_RELIC_MAT,
    p,
    { name: 'Sacred_Spirit_Mirror_Halo', noEdges: true },
  );
  mirrorHalo.position.set(-1.65, 3.24, -0.58);
  templeGroup.add(mirrorHalo);

  for (let b = 0; b < 8; b++) {
    const ang = (b / 8) * Math.PI * 2;
    const bead = makeKonohaMesh(new THREE.SphereGeometry(0.052, 8, 6), GOLD_ROPE_MAT, p, {
      noEdges: true,
    });
    bead.position.set(-1.65 + Math.cos(ang) * 0.46, 3.24 + Math.sin(ang) * 0.46, -0.58);
    templeGroup.add(bead);
  }

  const crystalCoreGeo = new THREE.LatheGeometry(
    [
      new THREE.Vector2(0, -0.32),
      new THREE.Vector2(0.21, -0.1),
      new THREE.Vector2(0.25, 0),
      new THREE.Vector2(0.21, 0.1),
      new THREE.Vector2(0, 0.32),
    ],
    6,
  );
  crystalCoreGeo.scale(0.84, 1.34, 0.68);
  const altarCrystal = makeKonohaMesh(crystalCoreGeo, CHAKRA_CYAN_MAT, p, {
    name: 'Altar_Chakra_Relic_Crystal',
    noEdges: true,
  });
  altarCrystal.position.set(-1.65, 3.24, -0.58);
  templeGroup.add(altarCrystal);

  // Sculpted half-collapsed kawara roof slope + ridge beam + exposed jagged timber rafters + hanging ivy vines
  const ridgeBeam = createBeveledKonohaBlockMesh(0.28, 0.32, 3.85, p.stoneDark, p, {
    bevel: 0.04,
    subtleEdges: true,
  });
  ridgeBeam.position.set(-1.65, 5.45, -0.15);
  templeGroup.add(ridgeBeam);

  const intactRoofHalf = createBeveledKonohaBlockMesh(2.75, 0.28, 3.85, p.greenRoof, p, {
    bevel: 0.04,
    subtleEdges: true,
    skipArchTrim: true,
  });
  intactRoofHalf.position.set(-2.85, 5.02, -0.15);
  intactRoofHalf.rotation.z = 0.34;
  templeGroup.add(intactRoofHalf);

  const roofFascia = createBeveledKonohaBlockMesh(0.24, 0.24, 3.92, p.woodTimber, p, {
    bevel: 0.02,
    subtleEdges: true,
  });
  roofFascia.position.set(-4.12, 4.56, -0.15);
  templeGroup.add(roofFascia);

  for (let r = -1; r <= 1; r++) {
    const rz = -0.15 + r * 1.15;
    const rafterLen = r === 1 ? 1.55 : 2.55;
    const rafter = createBeveledKonohaBlockMesh(rafterLen, 0.16, 0.18, p.woodTimber, p, {
      bevel: 0.02,
      subtleEdges: true,
    });
    rafter.position.set(-1.65 + rafterLen * 0.46, 5.42 - rafterLen * 0.15, rz);
    rafter.rotation.z = -0.34;
    templeGroup.add(rafter);

    // Graceful sinuous hanging ivy vine draping cleanly from broken rafters
    const vine = buildAAAHangingVine({
      length: 1.25 + (r === 0 ? 0.3 : 0),
      species: 'konohaGreen',
      seed: 211 + (r + 1) * 17,
      thickness: 0.026,
      name: `Broken_Rafter_Ivy_${r + 1}`,
    });
    vine.position.set(-0.56 + r * 0.14, 5.02, rz);
    templeGroup.add(vine);
  }

  addExplode(explodeLayers, templeGroup, 1.4);
  root.add(templeGroup);

  // Weathered Torii gate, overgrown broadleaf tree, bushes, ferns, moss tufts, pebbles & stone lantern on the right
  const torii = buildMiniTorii(palettes, 2.5, 4.4);
  torii.position.set(3.25, 0.45, 0.42);
  root.add(torii);

  const tree = buildAAABroadleafTree({ species: 'konohaGreen', radius: 1.32, height: 4.55, seed: 201 });
  tree.position.set(3.65, 0.45, -1.35);
  root.add(tree);

  const bush = buildAAABush({ species: 'konohaGreen', radius: 0.58, seed: 207, blossoms: 'cream' });
  bush.position.set(-4.55, 0.46, 1.45);
  root.add(bush);

  for (const [fx, fz, fSeed] of [
    [-3.15, 2.05, 231],
    [-0.35, 2.15, 233],
    [2.15, -1.48, 235],
  ] as const) {
    const ruinFern = buildAAARainforestFern(0.78, fSeed);
    ruinFern.position.set(fx, 0.46, fz);
    root.add(ruinFern);
  }

  const stairMoss = buildAAAFoliageTuftCluster({
    species: 'konohaGreen',
    rx: 0.52,
    ry: 0.22,
    rz: 0.48,
    seed: 237,
    cardsPerPuff: 7,
    name: 'Ruins_Stair_Moss_Tuft',
  });
  stairMoss.position.set(-0.58, 0.62, 1.98);
  root.add(stairMoss);

  const ruinPebbles = buildAAAPebbleCluster({
    style: 'river',
    count: 7,
    spread: 0.82,
    scale: 1.0,
    seed: 219,
    name: 'Ruined_Temple_Pebbles',
  });
  ruinPebbles.position.set(1.65, 0.46, 1.55);
  root.add(ruinPebbles);

  const lantern = createKonohaLantern(p);
  lantern.position.set(1.65, 0.45, 1.52);
  root.add(lantern);

  return { root, explodeLayers, animatedGates: [], animatedBeacons: [altarCrystal] };
}

/**
 * Wilds_60: Timber Mine Entrance, Ore Cart & Storage Shed (2x1 · H 7.6m)
 */
function buildMineHeadframeAndStorageShed(palettes: NarutoStudioPalettes): BuiltNarutoPiece {
  const p = palettes.konoha;
  const root = new THREE.Group();
  root.name = 'Wilds_60_Timber_Mine_Entrance_And_Storage_Shed';
  const explodeLayers: ExplodeLayerEntry[] = [];

  const base = createBeveledKonohaBlockMesh(11.2, 0.46, 5.4, p.foliageBright, p, {
    bevel: 0.09,
    cornerRadius: 0.4,
    subtleEdges: true,
  });
  base.position.y = 0.23;
  root.add(base);

  // Left: Broad terraced rocky mine hillock wrapping cleanly around a timber-shored tunnel portal
  const mineCrag = makeCliffCrag(p, 2.85, 6.2, 211, true, undefined, undefined, undefined, 0.68);
  mineCrag.position.set(-2.55, 0.28, -0.45);
  root.add(mineCrag);

  const minePortal = new THREE.Group();
  minePortal.name = 'Timber_Shored_Mine_Portal_And_Rails';

  const darkTunnel = createBeveledKonohaBlockMesh(2.25, 2.85, 1.85, p.portalVoid, p, {
    bevel: 0.08,
    cornerRadius: 0.28,
    noEdges: true,
    skipArchTrim: true,
  });
  darkTunnel.position.set(-2.55, 1.75, 0.95);
  minePortal.add(darkTunnel);

  for (const sx of [-3.75, -1.35]) {
    const flankCrag = createChiseledRockMesh(p, {
      rx: 0.92,
      ry: 3.15,
      rz: 1.05,
      seed: sx < -2 ? 214 : 216,
      profile: 'buttress',
      mat: p.hokageRock,
      edgeAngle: 38,
      detail: 1,
      name: `Mine_Portal_Flank_Rock_${sx < -2 ? 'L' : 'R'}`,
    });
    flankCrag.position.set(sx, 0.38, 1.05);
    minePortal.add(flankCrag);
  }

  const portalBrow = createChiseledRockMesh(p, {
    rx: 1.85,
    ry: 1.05,
    rz: 1.25,
    seed: 218,
    profile: 'archStone',
    mat: p.hokageRock,
    edgeAngle: 38,
    detail: 2,
    name: 'Mine_Portal_Rock_Brow',
  });
  portalBrow.position.set(-2.55, 3.35, 1.05);
  minePortal.add(portalBrow);

  const portalBrowMoss = createFittedGrassCapMesh(
    1.45,
    0.26,
    0.95,
    219,
    p.foliageBright,
    p,
    'Mine_Brow_Moss',
  );
  portalBrowMoss.position.set(-2.55, 4.25, 1.05);
  minePortal.add(portalBrowMoss);

  for (const sx of [-3.55, -1.55]) {
    const timberPost = createBeveledKonohaBlockMesh(0.4, 3.15, 0.44, p.woodTimber, p, {
      bevel: 0.04,
      subtleEdges: true,
    });
    timberPost.position.set(sx, 1.9, 1.55);
    minePortal.add(timberPost);
  }
  const headerBeam = createBeveledKonohaBlockMesh(2.82, 0.46, 0.54, WOOD_LIGHT_MAT, p, {
    bevel: 0.04,
    subtleEdges: true,
  });
  headerBeam.position.set(-2.55, 3.45, 1.55);
  minePortal.add(headerBeam);

  const portalLantern = createBeveledKonohaDrumMesh(0.18, 0.16, 0.42, p.lanternGlow, p, {
    radialSegments: 10,
    noEdges: true,
  });
  portalLantern.position.set(-2.55, 3.05, 1.65);
  minePortal.add(portalLantern);

  // Railway sleepers, steel rails & ore cart heaped with glowing chakra ore crystals
  const railTrack = createBeveledKonohaBlockMesh(1.45, 0.18, 2.45, p.pipeIron, p, {
    bevel: 0.02,
    subtleEdges: true,
  });
  railTrack.position.set(-2.55, 0.52, 1.85);
  minePortal.add(railTrack);

  for (const tz of [1.15, 1.65, 2.15, 2.65]) {
    const sleeper = createBeveledKonohaBlockMesh(1.72, 0.14, 0.24, p.woodTimber, p, {
      bevel: 0.02,
      subtleEdges: true,
    });
    sleeper.position.set(-2.55, 0.48, tz);
    minePortal.add(sleeper);
  }

  const oreCart = createBeveledKonohaBlockMesh(1.08, 0.85, 1.38, p.woodTimber, p, {
    bevel: 0.05,
    subtleEdges: true,
  });
  oreCart.position.set(-2.55, 0.98, 2.05);
  minePortal.add(oreCart);

  const cartIronRim = createBeveledKonohaBlockMesh(1.14, 0.14, 1.44, p.pipeIron, p, {
    bevel: 0.02,
    subtleEdges: true,
  });
  cartIronRim.position.set(-2.55, 1.34, 2.05);
  minePortal.add(cartIronRim);

  const chakraOreLoad = createBeveledKonohaDrumMesh(0.38, 0.48, 0.46, CHAKRA_CYAN_MAT, p, {
    radialSegments: 8,
    noEdges: true,
  });
  chakraOreLoad.position.set(-2.55, 1.48, 2.05);
  minePortal.add(chakraOreLoad);

  addExplode(explodeLayers, minePortal, 1.3);
  root.add(minePortal);

  // Right: Wooden storage shed, doorway, shuttered window & X-braced supply crates
  const shed = new THREE.Group();
  shed.name = 'Wooden_Mine_Storage_Shed';
  const shedPlinth = createBeveledKonohaBlockMesh(3.45, 0.55, 3.05, p.stoneDark, p, {
    bevel: 0.05,
    subtleEdges: true,
  });
  shedPlinth.position.set(2.85, 0.68, -0.1);
  shed.add(shedPlinth);

  const shedWalls = createBeveledKonohaBlockMesh(3.15, 2.45, 2.75, WOOD_LIGHT_MAT, p, {
    bevel: 0.06,
    subtleEdges: true,
  });
  shedWalls.position.set(2.85, 2.1, -0.1);
  shed.add(shedWalls);

  const shedDoor = createBeveledKonohaBlockMesh(0.92, 1.78, 0.22, p.woodTimber, p, {
    bevel: 0.03,
    subtleEdges: true,
  });
  shedDoor.position.set(2.45, 1.78, 1.28);
  shed.add(shedDoor);

  const shedRoof = createKonohaHipRoof(p, 3.7, 3.3, 1.58, p.woodTimber);
  shedRoof.position.set(2.85, 3.3, -0.1);
  shed.add(shedRoof);

  const shedCrate = buildFramedShinobiCrate(p, 0.84, 0.84, 0.84);
  shedCrate.position.set(0.45, 0.85, 1.25);
  shedCrate.rotation.y = 0.25;
  shed.add(shedCrate);

  root.add(shed);

  return { root, explodeLayers, animatedGates: [], animatedBeacons: [portalLantern, chakraOreLoad] };
}

// ============================================================================
// CATEGORY 6 — SHINOBI PROPS (5 NEW PIECES + REUSABLE AAA PROP HELPERS)
// ============================================================================

/**
 * Concentric red-and-cream bullseye target disc matching the reference sheet's
 * twin hanging target boards and twin crate targets. Oriented facing +Z.
 */
function buildConcentricBullseyeTarget(
  p: KonohaMaterialPalette,
  radius: number,
  thickness = 0.12
): THREE.Group {
  const g = new THREE.Group();
  g.name = 'Concentric_Bullseye_Target';

  const woodRim = createBeveledKonohaDrumMesh(radius * 1.06, radius * 1.06, thickness, WOOD_LIGHT_MAT, p, {
    radialSegments: 16,
    subtleEdges: true,
  });
  woodRim.rotation.x = Math.PI * 0.5;
  g.add(woodRim);

  const outerRed = createBeveledKonohaDrumMesh(
    radius * 0.92,
    radius * 0.92,
    thickness + 0.03,
    p.vermilionRoof,
    p,
    { radialSegments: 16, noEdges: true }
  );
  outerRed.rotation.x = Math.PI * 0.5;
  g.add(outerRed);

  const midCream = createBeveledKonohaDrumMesh(
    radius * 0.62,
    radius * 0.62,
    thickness + 0.06,
    p.plasterWall,
    p,
    { radialSegments: 14, noEdges: true }
  );
  midCream.rotation.x = Math.PI * 0.5;
  g.add(midCream);

  const innerRed = createBeveledKonohaDrumMesh(
    radius * 0.31,
    radius * 0.31,
    thickness + 0.09,
    p.vermilionRoof,
    p,
    { radialSegments: 12, noEdges: true }
  );
  innerRed.rotation.x = Math.PI * 0.5;
  g.add(innerRed);

  return g;
}

/**
 * Forged 3D Shinobi Kunai with tapered leaf blade, bolster collar, red cloth-wrapped
 * grip, and forged iron pommel ring. Tip points toward -Z; pommel extends toward +Z.
 */
function buildForgedShinobiKunai(p: KonohaMaterialPalette, scale = 1): THREE.Group {
  const g = new THREE.Group();
  g.name = 'Forged_Shinobi_Kunai';

  const blade = createBeveledKonohaBlockMesh(
    0.15 * scale,
    0.06 * scale,
    0.46 * scale,
    p.pipeIron,
    p,
    { bevel: 0.015 * scale, subtleEdges: true }
  );
  blade.position.set(0, 0, 0);
  g.add(blade);

  const bolster = createBeveledKonohaBlockMesh(
    0.11 * scale,
    0.08 * scale,
    0.12 * scale,
    p.stoneDark,
    p,
    { bevel: 0.01 * scale, noEdges: true }
  );
  bolster.position.set(0, 0, 0.2 * scale);
  g.add(bolster);

  const grip = createBeveledKonohaDrumMesh(
    0.044 * scale,
    0.044 * scale,
    0.26 * scale,
    p.vermilionRoof,
    p,
    { radialSegments: 8, noEdges: true }
  );
  grip.rotation.x = Math.PI * 0.5;
  grip.position.set(0, 0, 0.33 * scale);
  g.add(grip);

  const pommelRing = new THREE.Mesh(
    new THREE.TorusGeometry(0.072 * scale, 0.022 * scale, 8, 14),
    p.pipeIron
  );
  pommelRing.position.set(0, 0, 0.49 * scale);
  pommelRing.castShadow = true;
  pommelRing.receiveShadow = true;
  g.add(pommelRing);

  return g;
}

/**
 * Four-point forged iron Shuriken star with brass center ring, oriented in the XY plane.
 */
function buildFourPointShuriken(p: KonohaMaterialPalette, radius = 0.2): THREE.Group {
  const g = new THREE.Group();
  g.name = 'Four_Point_Shuriken';

  const bladeA = createBeveledKonohaBlockMesh(radius * 2, radius * 0.42, 0.05, p.pipeIron, p, {
    bevel: 0.01,
    subtleEdges: true,
  });
  bladeA.rotation.z = Math.PI * 0.25;
  g.add(bladeA);

  const bladeB = createBeveledKonohaBlockMesh(radius * 2, radius * 0.42, 0.05, p.pipeIron, p, {
    bevel: 0.01,
    subtleEdges: true,
  });
  bladeB.rotation.z = -Math.PI * 0.25;
  g.add(bladeB);

  const hub = createBeveledKonohaDrumMesh(radius * 0.34, radius * 0.34, 0.07, GOLD_ROPE_MAT, p, {
    radialSegments: 10,
    noEdges: true,
  });
  hub.rotation.x = Math.PI * 0.5;
  g.add(hub);

  return g;
}

/**
 * Framed & X-braced wooden ninja supply crate matching the reference sheet's
 * reinforced cargo crates.
 */
function buildFramedShinobiCrate(
  p: KonohaMaterialPalette,
  w: number,
  h: number,
  d: number
): THREE.Group {
  const g = new THREE.Group();
  g.name = 'Framed_Shinobi_Supply_Crate';

  const core = createBeveledKonohaBlockMesh(w, h, d, WOOD_LIGHT_MAT, p, {
    bevel: 0.035,
    subtleEdges: true,
  });
  g.add(core);

  const topFrame = createBeveledKonohaBlockMesh(w + 0.06, 0.11, d + 0.06, p.woodTimber, p, {
    bevel: 0.02,
    subtleEdges: true,
  });
  topFrame.position.y = h * 0.5 - 0.05;
  g.add(topFrame);

  const botFrame = createBeveledKonohaBlockMesh(w + 0.06, 0.11, d + 0.06, p.woodTimber, p, {
    bevel: 0.02,
    subtleEdges: true,
  });
  botFrame.position.y = -h * 0.5 + 0.05;
  g.add(botFrame);

  for (const rz of [0.68, -0.68]) {
    const brace = createBeveledKonohaBlockMesh(w * 0.9, 0.09, d + 0.05, p.woodTimber, p, {
      bevel: 0.015,
      noEdges: true,
    });
    brace.rotation.z = rz;
    g.add(brace);
  }

  return g;
}

/**
 * Wilds_61: Wing-Chun Peg Post, Straw Dummies & Hanging Log (2x1 · H 5.6m)
 */
function buildShinobiTrainingDummiesAndLogs(palettes: NarutoStudioPalettes): BuiltNarutoPiece {
  const p = palettes.konoha;
  const root = new THREE.Group();
  root.name = 'Wilds_61_Shinobi_Training_Dummies_And_Hanging_Log';
  const explodeLayers: ExplodeLayerEntry[] = [];

  const base = createBeveledKonohaBlockMesh(11.2, 0.44, 5.4, p.foliageBright, p, {
    bevel: 0.09,
    cornerRadius: 0.4,
    subtleEdges: true,
  });
  base.position.y = 0.22;
  root.add(base);

  const propsGroup = new THREE.Group();
  propsGroup.name = 'Shinobi_Training_Dummy_Lineup';

  // 1. Far-Left (x = -4.3): Wing-Chun pegged wooden strike post with stepped base & iron bands
  const pegPlinth = createBeveledKonohaDrumMesh(0.68, 0.78, 0.34, p.stoneDark, p, {
    radialSegments: 14,
    subtleEdges: true,
  });
  pegPlinth.position.set(-4.3, 0.52, -0.15);
  propsGroup.add(pegPlinth);

  const pegCollar = createBeveledKonohaDrumMesh(0.46, 0.54, 0.32, p.woodTimber, p, {
    radialSegments: 14,
    subtleEdges: true,
  });
  pegCollar.position.set(-4.3, 0.78, -0.15);
  propsGroup.add(pegCollar);

  const pegPost = createBeveledKonohaDrumMesh(0.3, 0.35, 3.45, WOOD_LIGHT_MAT, p, {
    radialSegments: 14,
    subtleEdges: true,
  });
  pegPost.position.set(-4.3, 2.25, -0.15);
  propsGroup.add(pegPost);

  for (const bandY of [1.2, 2.4, 3.65]) {
    const ironBand = createBeveledKonohaDrumMesh(0.34, 0.34, 0.12, p.pipeIron, p, {
      radialSegments: 14,
      noEdges: true,
    });
    ironBand.position.set(-4.3, bandY, -0.15);
    propsGroup.add(ironBand);
  }

  for (const [py, rotY, len] of [
    [1.55, 0.45, 1.32],
    [1.95, -0.45, 1.28],
    [2.35, 0.12, 1.38],
    [2.75, 1.45, 1.25],
    [3.15, -0.32, 1.32],
    [3.48, 0.52, 1.18],
  ] as const) {
    const peg = createBeveledKonohaBlockMesh(len, 0.17, 0.17, p.woodTimber, p, {
      bevel: 0.03,
      subtleEdges: true,
    });
    peg.position.set(-4.3, py, -0.15);
    peg.rotation.y = rotY;
    propsGroup.add(peg);
  }

  const postKunai = buildForgedShinobiKunai(p, 0.95);
  postKunai.position.set(-4.3, 2.95, 0.16);
  postKunai.rotation.x = 0.18;
  propsGroup.add(postKunai);

  // 2. Center-Left (x = -2.55): Two-post timber rack with twin hanging bullseye target boards
  for (const rx of [-3.12, -1.98]) {
    const foot = createBeveledKonohaBlockMesh(0.46, 0.28, 0.62, p.woodTimber, p, {
      bevel: 0.03,
      subtleEdges: true,
    });
    foot.position.set(rx, 0.54, -0.15);
    propsGroup.add(foot);

    const rPost = createBeveledKonohaDrumMesh(0.11, 0.13, 3.25, p.woodTimber, p, {
      radialSegments: 10,
      subtleEdges: true,
    });
    rPost.position.set(rx, 2.15, -0.15);
    propsGroup.add(rPost);
  }

  const rackBeam = createBeveledKonohaBlockMesh(1.52, 0.2, 0.22, p.woodTimber, p, {
    bevel: 0.03,
    subtleEdges: true,
  });
  rackBeam.position.set(-2.55, 3.72, -0.15);
  propsGroup.add(rackBeam);

  for (const bx of [-2.82, -2.28]) {
    const hangCord = createBeveledKonohaDrumMesh(0.05, 0.05, 0.65, GOLD_ROPE_MAT, p, {
      radialSegments: 8,
      noEdges: true,
    });
    hangCord.position.set(bx, 3.42, -0.15);
    propsGroup.add(hangCord);

    const board = createBeveledKonohaBlockMesh(0.46, 1.38, 0.12, WOOD_LIGHT_MAT, p, {
      bevel: 0.025,
      subtleEdges: true,
    });
    board.position.set(bx, 2.52, -0.15);
    propsGroup.add(board);

    const bullseye = buildConcentricBullseyeTarget(p, 0.2, 0.12);
    bullseye.position.set(bx, 2.55, -0.13);
    propsGroup.add(bullseye);
  }

  const boardKunai = buildForgedShinobiKunai(p, 0.85);
  boardKunai.position.set(-2.82, 2.55, 0.02);
  boardKunai.rotation.y = -0.15;
  propsGroup.add(boardKunai);

  const boardShuriken = buildFourPointShuriken(p, 0.16);
  boardShuriken.position.set(-2.28, 2.52, -0.04);
  propsGroup.add(boardShuriken);

  // 3. Center (x = -0.85): Padded Canvas Sparring Dummy on stepped base
  const canvasBase = createBeveledKonohaDrumMesh(0.56, 0.64, 0.3, p.woodTimber, p, {
    radialSegments: 14,
    subtleEdges: true,
  });
  canvasBase.position.set(-0.85, 0.52, -0.15);
  propsGroup.add(canvasBase);

  const canvasPost = createBeveledKonohaDrumMesh(0.14, 0.17, 3.35, p.woodTimber, p, {
    radialSegments: 12,
    subtleEdges: true,
  });
  canvasPost.position.set(-0.85, 2.1, -0.15);
  propsGroup.add(canvasPost);

  const canvasTorso = createBeveledKonohaDrumMesh(0.44, 0.4, 1.38, TENT_CANVAS_MAT, p, {
    radialSegments: 14,
    subtleEdges: true,
  });
  canvasTorso.position.set(-0.85, 2.32, -0.15);
  propsGroup.add(canvasTorso);

  const canvasBelt = createBeveledKonohaDrumMesh(0.46, 0.46, 0.18, p.woodTimber, p, {
    radialSegments: 14,
    noEdges: true,
  });
  canvasBelt.position.set(-0.85, 1.98, -0.15);
  propsGroup.add(canvasBelt);

  const canvasArms = createBeveledKonohaBlockMesh(1.42, 0.24, 0.24, WOOD_LIGHT_MAT, p, {
    bevel: 0.03,
    subtleEdges: true,
  });
  canvasArms.position.set(-0.85, 2.56, -0.15);
  propsGroup.add(canvasArms);

  for (const shX of [-1.25, -0.45]) {
    const pad = createBeveledKonohaDrumMesh(0.2, 0.22, 0.32, TENT_CANVAS_MAT, p, {
      radialSegments: 10,
      subtleEdges: true,
    });
    pad.rotation.z = Math.PI * 0.5;
    pad.position.set(shX, 2.56, -0.15);
    propsGroup.add(pad);
  }

  const canvasHead = createBeveledKonohaDrumMesh(0.28, 0.3, 0.56, TENT_CANVAS_MAT, p, {
    radialSegments: 12,
    subtleEdges: true,
  });
  canvasHead.position.set(-0.85, 3.32, -0.15);
  propsGroup.add(canvasHead);

  const dummyTarget = buildConcentricBullseyeTarget(p, 0.22, 0.14);
  dummyTarget.position.set(-0.85, 2.48, 0.24);
  propsGroup.add(dummyTarget);

  // 4. Center-Right (x = 0.85): Woven Straw Scarecrow Dummy with top twigs & angled base struts
  const strawBase = createBeveledKonohaDrumMesh(0.62, 0.72, 0.32, p.stoneDark, p, {
    radialSegments: 14,
    subtleEdges: true,
  });
  strawBase.position.set(0.85, 0.52, -0.15);
  propsGroup.add(strawBase);

  const strawPost = createBeveledKonohaDrumMesh(0.15, 0.19, 3.35, p.woodTimber, p, {
    radialSegments: 12,
    subtleEdges: true,
  });
  strawPost.position.set(0.85, 2.1, -0.15);
  propsGroup.add(strawPost);

  for (const strutDir of [-1, 1]) {
    const strut = createBeveledKonohaBlockMesh(0.14, 0.82, 0.14, p.woodTimber, p, {
      bevel: 0.02,
      subtleEdges: true,
    });
    strut.position.set(0.85 + strutDir * 0.22, 0.92, -0.15);
    strut.rotation.z = strutDir * 0.42;
    propsGroup.add(strut);
  }

  const strawTorso = createBeveledKonohaDrumMesh(0.46, 0.42, 1.38, STRAW_DUMMY_MAT, p, {
    radialSegments: 14,
    subtleEdges: true,
  });
  strawTorso.position.set(0.85, 2.28, -0.15);
  propsGroup.add(strawTorso);

  for (const ry of [1.88, 2.68]) {
    const ropeWrap = createBeveledKonohaDrumMesh(0.48, 0.48, 0.14, GOLD_ROPE_MAT, p, {
      radialSegments: 14,
      noEdges: true,
    });
    ropeWrap.position.set(0.85, ry, -0.15);
    propsGroup.add(ropeWrap);
  }

  const strawArms = createBeveledKonohaBlockMesh(1.52, 0.32, 0.32, STRAW_DUMMY_MAT, p, {
    bevel: 0.04,
    subtleEdges: true,
  });
  strawArms.position.set(0.85, 2.46, -0.15);
  propsGroup.add(strawArms);

  const strawHead = createBeveledKonohaDrumMesh(0.29, 0.31, 0.58, STRAW_DUMMY_MAT, p, {
    radialSegments: 12,
    subtleEdges: true,
  });
  strawHead.position.set(0.85, 3.28, -0.15);
  propsGroup.add(strawHead);

  // Signature 3 twigs sticking out of the top of the straw dummy head (from reference sheet)
  for (const [tx, rz] of [
    [0.76, 0.32],
    [0.85, -0.05],
    [0.94, -0.35],
  ] as const) {
    const twig = createBeveledKonohaDrumMesh(0.03, 0.04, 0.55, p.woodTimber, p, {
      radialSegments: 6,
      noEdges: true,
    });
    twig.position.set(tx, 3.68, -0.15);
    twig.rotation.z = rz;
    propsGroup.add(twig);
  }

  const strawKunai = buildForgedShinobiKunai(p, 0.9);
  strawKunai.position.set(0.85, 2.38, 0.28);
  strawKunai.rotation.z = 0.22;
  propsGroup.add(strawKunai);

  // 5. Right (x = 3.25): Suspended Swinging Battering Log Gantry + Twin-Bullseye Shuriken Crate
  for (const sx of [2.15, 4.35]) {
    const gFoot = createBeveledKonohaBlockMesh(0.58, 0.32, 0.78, p.stoneDark, p, {
      bevel: 0.04,
      subtleEdges: true,
    });
    gFoot.position.set(sx, 0.54, -0.35);
    propsGroup.add(gFoot);

    const gPost = createBeveledKonohaDrumMesh(0.18, 0.22, 3.9, p.woodTimber, p, {
      radialSegments: 12,
      subtleEdges: true,
    });
    gPost.position.set(sx, 2.35, -0.35);
    propsGroup.add(gPost);
  }
  const topBar = createBeveledKonohaBlockMesh(2.85, 0.26, 0.3, p.woodTimber, p, {
    bevel: 0.03,
    subtleEdges: true,
  });
  topBar.position.set(3.25, 4.15, -0.35);
  propsGroup.add(topBar);

  for (const rx of [2.6, 3.9]) {
    const rope = createBeveledKonohaDrumMesh(0.08, 0.08, 1.95, GOLD_ROPE_MAT, p, {
      radialSegments: 8,
      noEdges: true,
    });
    rope.position.set(rx, 3.15, -0.35);
    propsGroup.add(rope);
  }

  const hangingLog = createBeveledKonohaDrumMesh(0.38, 0.38, 1.98, WOOD_LIGHT_MAT, p, {
    radialSegments: 14,
    subtleEdges: true,
  });
  hangingLog.rotation.z = Math.PI * 0.5;
  hangingLog.position.set(3.25, 2.1, -0.35);
  propsGroup.add(hangingLog);

  for (const bandX of [2.58, 3.92]) {
    const logBand = createBeveledKonohaDrumMesh(0.41, 0.41, 0.16, p.pipeIron, p, {
      radialSegments: 14,
      noEdges: true,
    });
    logBand.rotation.z = Math.PI * 0.5;
    logBand.position.set(bandX, 2.1, -0.35);
    propsGroup.add(logBand);
  }

  // Twin concentric bullseye target discs mounted on an X-braced framed supply crate in foreground
  const targetCrate = buildFramedShinobiCrate(p, 1.28, 0.96, 1.12);
  targetCrate.position.set(3.25, 0.9, 1.38);
  propsGroup.add(targetCrate);

  for (const tx of [2.88, 3.62]) {
    const standStem = createBeveledKonohaBlockMesh(0.14, 0.35, 0.14, p.woodTimber, p, {
      bevel: 0.02,
      noEdges: true,
    });
    standStem.position.set(tx, 1.48, 1.38);
    propsGroup.add(standStem);

    const targetDisc = buildConcentricBullseyeTarget(p, 0.31, 0.14);
    targetDisc.position.set(tx, 1.78, 1.38);
    propsGroup.add(targetDisc);
  }

  const crateShuriken = buildFourPointShuriken(p, 0.18);
  crateShuriken.position.set(2.88, 1.78, 1.5);
  propsGroup.add(crateShuriken);

  const crateKunai = buildForgedShinobiKunai(p, 0.88);
  crateKunai.position.set(3.62, 1.78, 1.54);
  propsGroup.add(crateKunai);

  addExplode(explodeLayers, propsGroup, 1.3);
  root.add(propsGroup);

  return { root, explodeLayers, animatedGates: [], animatedBeacons: [] };
}

/**
 * Wilds_62: Sealing Scroll Stand, Chakra Stone & Hero Memorial (1x1 · H 5.4m)
 */
function buildSealingScrollsAndMemorialStones(palettes: NarutoStudioPalettes): BuiltNarutoPiece {
  const p = palettes.konoha;
  const root = new THREE.Group();
  root.name = 'Wilds_62_Sealing_Scroll_Stand_And_Memorial_Stele';
  const explodeLayers: ExplodeLayerEntry[] = [];

  const base = createBeveledKonohaBlockMesh(5.4, 0.44, 5.4, p.foliageBright, p, {
    bevel: 0.08,
    cornerRadius: 0.38,
    subtleEdges: true,
  });
  base.position.y = 0.22;
  root.add(base);

  const group = new THREE.Group();
  group.name = 'Scroll_Stand_And_Memorial_Monuments';

  // 1. Back-Left: Timber sealing scroll stand with hanging parchment scroll, green/gold rollers & spiral seal
  for (const sx of [-1.88, -0.62]) {
    const foot = createBeveledKonohaBlockMesh(0.42, 0.28, 0.65, p.woodTimber, p, {
      bevel: 0.03,
      subtleEdges: true,
    });
    foot.position.set(sx, 0.54, -0.52);
    group.add(foot);

    const post = createBeveledKonohaDrumMesh(0.12, 0.15, 3.65, p.woodTimber, p, {
      radialSegments: 10,
      subtleEdges: true,
    });
    post.position.set(sx, 2.18, -0.52);
    group.add(post);
  }

  const scrollBar = createBeveledKonohaBlockMesh(1.75, 0.22, 0.24, p.woodTimber, p, {
    bevel: 0.03,
    subtleEdges: true,
  });
  scrollBar.position.set(-1.25, 3.88, -0.52);
  group.add(scrollBar);

  const topRoller = createBeveledKonohaDrumMesh(0.14, 0.14, 1.24, p.greenRoof, p, {
    radialSegments: 12,
    subtleEdges: true,
  });
  topRoller.rotation.z = Math.PI * 0.5;
  topRoller.position.set(-1.25, 3.68, -0.52);
  group.add(topRoller);

  const topRollerGold = createBeveledKonohaDrumMesh(0.16, 0.16, 1.34, GOLD_ROPE_MAT, p, {
    radialSegments: 12,
    noEdges: true,
  });
  topRollerGold.rotation.z = Math.PI * 0.5;
  topRollerGold.position.set(-1.25, 3.68, -0.52);
  group.add(topRollerGold);

  const parchment = createBeveledKonohaBlockMesh(0.98, 2.32, 0.15, p.plasterWall, p, {
    bevel: 0.03,
    subtleEdges: true,
  });
  parchment.position.set(-1.25, 2.52, -0.52);
  group.add(parchment);

  const parchmentBorder = createBeveledKonohaBlockMesh(1.06, 2.38, 0.11, p.greenRoof, p, {
    bevel: 0.02,
    subtleEdges: true,
  });
  parchmentBorder.position.set(-1.25, 2.52, -0.54);
  group.add(parchmentBorder);

  const bottomRoller = createBeveledKonohaDrumMesh(0.15, 0.15, 1.24, p.greenRoof, p, {
    radialSegments: 12,
    subtleEdges: true,
  });
  bottomRoller.rotation.z = Math.PI * 0.5;
  bottomRoller.position.set(-1.25, 1.36, -0.52);
  group.add(bottomRoller);

  const bottomRollerGold = createBeveledKonohaDrumMesh(0.17, 0.17, 1.34, GOLD_ROPE_MAT, p, {
    radialSegments: 12,
    noEdges: true,
  });
  bottomRollerGold.rotation.z = Math.PI * 0.5;
  bottomRollerGold.position.set(-1.25, 1.36, -0.52);
  group.add(bottomRollerGold);

  // Raised concentric spiral sealing emblem & calligraphy stripes on the parchment
  const sealOuter = createBeveledKonohaDrumMesh(0.36, 0.36, 0.19, p.greenRoof, p, {
    radialSegments: 14,
    noEdges: true,
  });
  sealOuter.rotation.x = Math.PI * 0.5;
  sealOuter.position.set(-1.25, 2.55, -0.51);
  group.add(sealOuter);

  const sealMid = createBeveledKonohaDrumMesh(0.25, 0.25, 0.22, p.plasterWall, p, {
    radialSegments: 14,
    noEdges: true,
  });
  sealMid.rotation.x = Math.PI * 0.5;
  sealMid.position.set(-1.25, 2.55, -0.5);
  group.add(sealMid);

  const spiralCrest = createBeveledKonohaDrumMesh(0.15, 0.15, 0.25, p.vermilionRoof, p, {
    radialSegments: 12,
    noEdges: true,
  });
  spiralCrest.rotation.x = Math.PI * 0.5;
  spiralCrest.position.set(-1.25, 2.55, -0.49);
  group.add(spiralCrest);

  for (const scriptY of [3.22, 1.85]) {
    const scriptBar = createBeveledKonohaBlockMesh(0.58, 0.14, 0.18, p.stoneDark, p, {
      bevel: 0.015,
      noEdges: true,
    });
    scriptBar.position.set(-1.25, scriptY, -0.51);
    group.add(scriptBar);
  }

  // 2. Back-Right: Stepped Granite Shinobi Memorial Stele with spiral crest & tribute kunai
  const stelePlinth1 = createBeveledKonohaBlockMesh(1.58, 0.38, 1.36, p.stoneDark, p, {
    bevel: 0.05,
    subtleEdges: true,
  });
  stelePlinth1.position.set(1.15, 0.58, -0.52);
  group.add(stelePlinth1);

  const stelePlinth2 = createBeveledKonohaBlockMesh(1.32, 0.36, 1.12, p.stoneLight, p, {
    bevel: 0.04,
    subtleEdges: true,
  });
  stelePlinth2.position.set(1.15, 0.9, -0.52);
  group.add(stelePlinth2);

  const steleBody = createBeveledKonohaBlockMesh(1.02, 2.85, 0.76, p.stoneLight, p, {
    bevel: 0.08,
    subtleEdges: true,
  });
  steleBody.position.set(1.15, 2.42, -0.52);
  group.add(steleBody);

  const steleCap = createKonohaConicalRoof(p, 0.68, 0.55, p.stoneDark, {
    radialSegments: 4,
    withFinial: false,
  });
  steleCap.rotation.y = Math.PI * 0.25;
  steleCap.position.set(1.15, 3.78, -0.52);
  group.add(steleCap);

  const steleRing = createBeveledKonohaDrumMesh(0.36, 0.36, 0.82, p.stoneDark, p, {
    radialSegments: 14,
    noEdges: true,
  });
  steleRing.rotation.x = Math.PI * 0.5;
  steleRing.position.set(1.15, 2.75, -0.52);
  group.add(steleRing);

  const chakraCore = createBeveledKonohaDrumMesh(0.24, 0.24, 0.86, CHAKRA_CYAN_MAT, p, {
    radialSegments: 14,
    noEdges: true,
  });
  chakraCore.rotation.x = Math.PI * 0.5;
  chakraCore.position.set(1.15, 2.75, -0.52);
  group.add(chakraCore);

  const tributeKunai = buildForgedShinobiKunai(p, 0.92);
  tributeKunai.rotation.x = Math.PI * 0.5;
  tributeKunai.position.set(1.15, 0.82, 0.12);
  group.add(tributeKunai);

  // 3. Front-Right: Sacred Talisman Shrine Stone (ofuda) with shimenawa rope belt
  const talismanStone = createBeveledKonohaDrumMesh(0.46, 0.58, 1.52, p.stoneDark, p, {
    radialSegments: 12,
    subtleEdges: true,
  });
  talismanStone.position.set(1.38, 1.12, 1.28);
  group.add(talismanStone);

  const shimenawaBelt = createBeveledKonohaDrumMesh(0.54, 0.55, 0.16, GOLD_ROPE_MAT, p, {
    radialSegments: 12,
    noEdges: true,
  });
  shimenawaBelt.position.set(1.38, 1.48, 1.28);
  group.add(shimenawaBelt);

  const ofudaPaper = createBeveledKonohaBlockMesh(0.44, 0.84, 1.08, p.plasterWall, p, {
    bevel: 0.02,
    subtleEdges: true,
  });
  ofudaPaper.position.set(1.38, 1.15, 1.28);
  group.add(ofudaPaper);

  const redTag = createBeveledKonohaBlockMesh(0.36, 0.74, 1.12, p.vermilionRoof, p, {
    bevel: 0.02,
    subtleEdges: true,
  });
  redTag.position.set(1.38, 1.15, 1.28);
  group.add(redTag);

  const ofudaGlyph = createBeveledKonohaBlockMesh(0.14, 0.52, 1.16, p.stoneDark, p, {
    bevel: 0.01,
    noEdges: true,
  });
  ofudaGlyph.position.set(1.38, 1.15, 1.28);
  group.add(ofudaGlyph);

  // 4. Front-Left: Banded Cylindrical Scroll Container & X-Braced Framed Supply Crate
  const scrollTube = createBeveledKonohaDrumMesh(0.32, 0.32, 1.38, WOOD_LIGHT_MAT, p, {
    radialSegments: 14,
    subtleEdges: true,
  });
  scrollTube.rotation.z = Math.PI * 0.5;
  scrollTube.position.set(-1.35, 0.74, 1.32);
  group.add(scrollTube);

  for (const bandX of [-1.85, -0.85]) {
    const tubeCap = createBeveledKonohaDrumMesh(0.35, 0.35, 0.16, GOLD_ROPE_MAT, p, {
      radialSegments: 14,
      noEdges: true,
    });
    tubeCap.rotation.z = Math.PI * 0.5;
    tubeCap.position.set(bandX, 0.74, 1.32);
    group.add(tubeCap);
  }

  const frontCrate = buildFramedShinobiCrate(p, 0.76, 0.76, 0.76);
  frontCrate.position.set(-0.22, 0.8, 1.35);
  frontCrate.rotation.y = 0.24;
  group.add(frontCrate);

  addExplode(explodeLayers, group, 1.2);
  root.add(group);

  const lantern = createKonohaLantern(p);
  lantern.position.set(0.45, 0.44, 1.55);
  root.add(lantern);

  const bush1 = buildAAABush({ species: 'konohaGreen', radius: 0.65, seed: 215, blossoms: 'cream' });
  bush1.position.set(-1.75, 0.44, -1.65);
  root.add(bush1);

  const bush2 = buildAAABush({ species: 'konohaGreen', radius: 0.62, seed: 216, blossoms: 'pink' });
  bush2.position.set(1.75, 0.44, -1.65);
  root.add(bush2);

  return { root, explodeLayers, animatedGates: [], animatedBeacons: [chakraCore] };
}

/**
 * Wilds_63: Explosive-Tag Wire Trap & Kunai-Struck Tree (1x1 · H 6.8m)
 */
function buildExplosiveTagTrapAndKunaiTree(palettes: NarutoStudioPalettes): BuiltNarutoPiece {
  const p = palettes.konoha;
  const root = new THREE.Group();
  root.name = 'Wilds_63_Explosive_Tag_Trap_And_Kunai_Tree';
  const explodeLayers: ExplodeLayerEntry[] = [];

  const base = createBeveledKonohaBlockMesh(5.4, 0.46, 5.4, p.foliageBright, p, {
    bevel: 0.08,
    cornerRadius: 0.38,
    subtleEdges: true,
  });
  base.position.y = 0.23;
  root.add(base);

  // Scarred training broadleaf tree with kunai & shuriken embedded in the trunk target
  const tree = buildAAABroadleafTree({ species: 'konohaGreen', radius: 1.35, height: 4.8, seed: 221 });
  tree.position.set(-0.85, 0.42, -0.65);
  root.add(tree);

  const trapGroup = new THREE.Group();
  trapGroup.name = 'Embedded_Kunai_And_Explosive_Tag_Wire_Trap';

  // Target trunk collar, rope bindings, bullseye board & forged kunai/shuriken strikes
  const trunkCollar = createBeveledKonohaDrumMesh(0.55, 0.62, 1.68, p.woodTimber, p, {
    radialSegments: 14,
    subtleEdges: true,
  });
  trunkCollar.position.set(-0.85, 1.65, -0.65);
  trapGroup.add(trunkCollar);

  for (const ropeY of [1.15, 2.15]) {
    const trunkRope = createBeveledKonohaDrumMesh(0.61, 0.61, 0.14, GOLD_ROPE_MAT, p, {
      radialSegments: 14,
      noEdges: true,
    });
    trunkRope.position.set(-0.85, ropeY, -0.65);
    trapGroup.add(trunkRope);
  }

  const trunkBullseye = buildConcentricBullseyeTarget(p, 0.42, 0.16);
  trunkBullseye.position.set(-0.85, 1.68, -0.1);
  trapGroup.add(trunkBullseye);

  for (const [kx, ky, kz, rotY, rotX] of [
    [-0.95, 1.82, 0.08, -0.18, 0.12],
    [-0.68, 1.56, 0.08, 0.24, -0.15],
    [-0.32, 1.98, -0.45, 1.15, 0.08],
  ] as const) {
    const kunai = buildForgedShinobiKunai(p, 1.05);
    kunai.position.set(kx, ky, kz);
    kunai.rotation.set(rotX, rotY, 0.15);
    trapGroup.add(kunai);
  }

  for (const [sx, sy, sz] of [
    [-1.08, 1.52, -0.02],
    [-0.65, 1.88, -0.02],
  ] as const) {
    const shuriken = buildFourPointShuriken(p, 0.19);
    shuriken.position.set(sx, sy, sz);
    trapGroup.add(shuriken);
  }

  // Multi-wire ambush trap: 3 notched stakes, dual steel tripwires & 5 layered explosive tags (kibaku fuda)
  for (const sx of [-1.72, 0.0, 1.72]) {
    const stake = createBeveledKonohaDrumMesh(0.13, 0.17, 2.05, p.woodTimber, p, {
      radialSegments: 10,
      subtleEdges: true,
    });
    stake.position.set(sx, 1.38, 1.32);
    trapGroup.add(stake);

    const ironCollar = createBeveledKonohaDrumMesh(0.16, 0.16, 0.14, p.pipeIron, p, {
      radialSegments: 10,
      noEdges: true,
    });
    ironCollar.position.set(sx, 1.82, 1.32);
    trapGroup.add(ironCollar);
  }

  for (const wy of [1.82, 1.15]) {
    const tripwire = createBeveledKonohaBlockMesh(3.55, 0.07, 0.07, p.pipeIron, p, {
      bevel: 0.01,
      noEdges: true,
    });
    tripwire.position.set(0, wy, 1.32);
    trapGroup.add(tripwire);
  }

  for (const [tx, ty] of [
    [-1.15, 1.55],
    [-0.55, 1.55],
    [0.55, 1.55],
    [1.15, 1.55],
    [-0.85, 0.88],
  ] as const) {
    const tagPaper = createBeveledKonohaBlockMesh(0.34, 0.62, 0.1, p.plasterWall, p, {
      bevel: 0.015,
      subtleEdges: true,
    });
    tagPaper.position.set(tx, ty, 1.32);
    trapGroup.add(tagPaper);

    const tagRed = createBeveledKonohaBlockMesh(0.27, 0.54, 0.13, p.vermilionRoof, p, {
      bevel: 0.015,
      subtleEdges: true,
    });
    tagRed.position.set(tx, ty, 1.32);
    trapGroup.add(tagRed);

    const tagKanji = createBeveledKonohaBlockMesh(0.1, 0.38, 0.16, p.stoneDark, p, {
      bevel: 0.01,
      noEdges: true,
    });
    tagKanji.position.set(tx, ty, 1.32);
    trapGroup.add(tagKanji);
  }

  // Framed ninja supply crate & spare kunai cache on the right
  const trapCrate = buildFramedShinobiCrate(p, 0.86, 0.86, 0.86);
  trapCrate.position.set(1.28, 0.86, -0.15);
  trapCrate.rotation.y = -0.28;
  trapGroup.add(trapCrate);

  const crateKunai = buildForgedShinobiKunai(p, 0.95);
  crateKunai.position.set(1.28, 1.42, -0.15);
  crateKunai.rotation.x = Math.PI * 0.35;
  trapGroup.add(crateKunai);

  addExplode(explodeLayers, trapGroup, 1.2);
  root.add(trapGroup);

  const bush = buildAAABush({ species: 'konohaGreen', radius: 0.68, seed: 222, blossoms: 'berries' });
  bush.position.set(1.55, 0.44, -1.35);
  root.add(bush);

  return { root, explodeLayers, animatedGates: [], animatedBeacons: [] };
}

/**
 * Wilds_64: Peaked Shinobi Field Tent, Campfire & Supply Crates (2x1 · H 5.8m)
 */
function buildShinobiTentAndSupplyCrates(palettes: NarutoStudioPalettes): BuiltNarutoPiece {
  const p = palettes.konoha;
  const root = new THREE.Group();
  root.name = 'Wilds_64_Shinobi_Field_Tent_Campfire_And_Crates';
  const explodeLayers: ExplodeLayerEntry[] = [];
  const animatedHooks: Array<(elapsedSec: number) => void> = [];

  const base = createBeveledKonohaBlockMesh(11.2, 0.44, 5.4, p.foliageBright, p, {
    bevel: 0.09,
    cornerRadius: 0.4,
    subtleEdges: true,
  });
  base.position.y = 0.22;
  root.add(base);

  // Warm trampled earth camp clearing pads around campfire & tent doorway
  for (const [dx, dz, drx, drz] of [
    [0.25, 0.35, 1.85, 1.55],
    [-2.55, 1.35, 1.25, 0.92],
    [3.15, 0.25, 1.65, 1.38],
  ] as const) {
    const dirtPad = createBeveledKonohaDrumMesh(drx * 0.94, drx, 0.08, DIRT_ROAD_MAT, p, {
      radialSegments: 14,
      noEdges: true,
    });
    dirtPad.scale.set(1, 1, drz / drx);
    dirtPad.position.set(dx, 0.43, dz);
    root.add(dirtPad);
  }

  const campGroup = new THREE.Group();
  campGroup.name = 'Shinobi_Expedition_Tent_And_Camp';

  // 1. Left (x = -2.65): Peaked canvas shinobi field tent with Konoha trim, pennant, taut spline guy-ropes & rolled flaps
  const tentFloor = createBeveledKonohaDrumMesh(1.94, 2.04, 0.32, p.woodTimber, p, {
    radialSegments: 6,
    subtleEdges: true,
  });
  tentFloor.position.set(-2.65, 0.56, -0.15);
  campGroup.add(tentFloor);

  const tentCone = createKonohaConicalRoof(p, 2.16, 2.86, TENT_CANVAS_MAT, {
    radialSegments: 6,
    withFinial: true,
  });
  tentCone.position.set(-2.65, 0.65, -0.15);
  campGroup.add(tentCone);

  // Decorative Konoha forest-green canvas hem skirt & upper collar trim band
  const tentSkirtBand = createBeveledKonohaDrumMesh(2.08, 2.22, 0.26, p.greenRoof, p, {
    radialSegments: 6,
    subtleEdges: true,
    name: 'Tent_Hem_Trim_Band',
  });
  tentSkirtBand.position.set(-2.65, 0.8, -0.15);
  campGroup.add(tentSkirtBand);

  const tentUpperCollar = createBeveledKonohaDrumMesh(0.46, 0.62, 0.24, p.greenRoof, p, {
    radialSegments: 6,
    subtleEdges: true,
    name: 'Tent_Apex_Collar',
  });
  tentUpperCollar.position.set(-2.65, 2.94, -0.15);
  campGroup.add(tentUpperCollar);

  // Small crimson shinobi expedition pennant flying at the tent apex finial
  const tentPennant = createBeveledKonohaBlockMesh(0.56, 0.22, 0.04, p.vermilionRoof, p, {
    bevel: 0.008,
    noEdges: true,
    name: 'Tent_Apex_Pennant',
  });
  tentPennant.position.set(-2.34, 3.68, -0.15);
  tentPennant.rotation.y = 0.16;
  campGroup.add(tentPennant);

  // Grounded A-frame tent entrance vestibule: dark doorway opening flush with deck + rolled-back canvas flaps
  const tentDoorHood = createBeveledKonohaBlockMesh(1.14, 0.16, 0.52, p.greenRoof, p, {
    bevel: 0.02,
    subtleEdges: true,
    name: 'Tent_Doorway_Awning',
  });
  tentDoorHood.position.set(-2.65, 1.94, 1.04);
  tentDoorHood.rotation.x = 0.24;
  campGroup.add(tentDoorHood);

  const tentInterior = createBeveledKonohaBlockMesh(0.86, 1.54, 0.58, p.portalVoid, p, {
    bevel: 0.03,
    noEdges: true,
    name: 'Tent_Doorway_Recess',
  });
  tentInterior.position.set(-2.65, 1.24, 1.38);
  tentInterior.rotation.x = -0.58;
  campGroup.add(tentInterior);

  for (const flapDir of [-1, 1]) {
    // Angled timber doorway frame post running flush down the cone slope to the tent floor
    const doorPost = createBeveledKonohaDrumMesh(0.055, 0.065, 1.58, p.woodTimber, p, {
      radialSegments: 8,
      subtleEdges: true,
    });
    doorPost.position.set(-2.65 + flapDir * 0.48, 1.26, 1.44);
    doorPost.rotation.x = -0.58;
    campGroup.add(doorPost);

    // Rolled-back warm canvas side flap tied neatly with golden cord all the way to the deck
    const flap = createBeveledKonohaDrumMesh(0.14, 0.18, 1.52, WOOD_LIGHT_MAT, p, {
      radialSegments: 10,
      subtleEdges: true,
      name: `Tent_Rolled_Flap_${flapDir < 0 ? 'L' : 'R'}`,
    });
    flap.position.set(-2.65 + flapDir * 0.56, 1.26, 1.52);
    flap.rotation.x = -0.58;
    flap.rotation.z = flapDir * -0.1;
    campGroup.add(flap);

    const tieCord = createBeveledKonohaDrumMesh(0.175, 0.175, 0.065, GOLD_ROPE_MAT, p, {
      radialSegments: 10,
      noEdges: true,
    });
    tieCord.position.set(-2.65 + flapDir * 0.56, 1.28, 1.53);
    tieCord.rotation.x = -0.58;
    tieCord.rotation.z = flapDir * -0.1;
    campGroup.add(tieCord);
  }

  // Rolled green shinobi bedroll + leather field straps right at the open tent threshold
  const bedroll = createBeveledKonohaDrumMesh(0.22, 0.22, 0.96, p.greenRoof, p, {
    radialSegments: 10,
    subtleEdges: true,
  });
  bedroll.rotation.z = Math.PI * 0.5;
  bedroll.position.set(-2.65, 0.68, 1.88);
  campGroup.add(bedroll);

  for (const strapX of [-2.92, -2.38]) {
    const strap = createBeveledKonohaDrumMesh(0.235, 0.235, 0.055, GOLD_ROPE_MAT, p, {
      radialSegments: 10,
      noEdges: true,
    });
    strap.rotation.z = Math.PI * 0.5;
    strap.position.set(strapX, 0.68, 1.88);
    campGroup.add(strap);
  }

  // Angled wooden tent stakes & taut spline guy-ropes anchoring the tent corners
  for (const [px, pz, ex, ez, idx] of [
    [-4.45, -1.45, -3.95, -0.95, 1],
    [-0.85, -1.45, -1.35, -0.95, 2],
    [-4.45, 1.15, -3.95, 0.65, 3],
    [-0.85, 1.15, -1.35, 0.65, 4],
  ] as const) {
    const peg = createBeveledKonohaDrumMesh(0.06, 0.08, 0.54, p.woodTimber, p, {
      radialSegments: 8,
      subtleEdges: true,
      name: `Tent_Stake_${idx}`,
    });
    peg.position.set(px, 0.6, pz);
    peg.rotation.z = px < -2.65 ? 0.24 : -0.24;
    campGroup.add(peg);

    const ropeGeo = createTaperedSplineGeo(
      new THREE.CatmullRomCurve3([
        new THREE.Vector3(ex, 1.38, ez),
        new THREE.Vector3((ex + px) * 0.5, 1.04, (ez + pz) * 0.5),
        new THREE.Vector3(px, 0.72, pz),
      ]),
      0.024,
      0.022,
      8,
      6,
    );
    const guyRope = makeKonohaMesh(ropeGeo, GOLD_ROPE_MAT, p, {
      name: `Tent_Guy_Rope_${idx}`,
      noEdges: true,
    });
    campGroup.add(guyRope);
  }

  // 2. Center (x = 0.25, z = 0.45): Chiseled granite stone-ring campfire with charred logs, glowing embers, multi-tongue flames & tripod stew pot
  const charBed = createBeveledKonohaDrumMesh(0.74, 0.82, 0.2, CAMP_CHAR_MAT, p, {
    radialSegments: 14,
    noEdges: true,
    name: 'Campfire_Ash_Bed',
  });
  charBed.position.set(0.25, 0.48, 0.45);
  campGroup.add(charBed);

  // Chiseled organic campfire boulders (replaces flat white cylinder ring!)
  for (let s = 0; s < 9; s++) {
    const a = (s / 9) * Math.PI * 2 + 0.14;
    const cobble = createChiseledRockMesh(p, {
      rx: 0.24 + (s % 3) * 0.04,
      ry: 0.22 + ((s + 1) % 3) * 0.035,
      rz: 0.21 + (s % 2) * 0.04,
      seed: 641 + s * 7,
      profile: 'boulder',
      mat: s % 2 === 0 ? p.hokageRock : p.stoneDark,
      edgeAngle: 38,
      detail: 1,
      name: `Campfire_Stone_${s + 1}`,
    });
    cobble.position.set(0.25 + Math.cos(a) * 0.76, 0.46, 0.45 + Math.sin(a) * 0.76);
    cobble.rotation.y = a + 0.4;
    campGroup.add(cobble);
  }

  // Glowing ember coals nestled inside the ash pit
  for (let e = 0; e < 6; e++) {
    const ea = (e / 6) * Math.PI * 2 + 0.3;
    const ember = createChiseledRockMesh(p, {
      rx: 0.12,
      ry: 0.08,
      rz: 0.1,
      seed: 660 + e * 5,
      profile: 'boulder',
      mat: CAMP_EMBER_MAT,
      noEdges: true,
      detail: 1,
    });
    ember.position.set(0.25 + Math.cos(ea) * 0.26, 0.56, 0.45 + Math.sin(ea) * 0.26);
    campGroup.add(ember);
  }

  // 5 crisscrossed charred firewood logs angled inward around the flame bed
  for (let l = 0; l < 5; l++) {
    const la = (l / 5) * Math.PI * 2 + 0.25;
    const fireLog = createBeveledKonohaDrumMesh(0.085, 0.105, 0.96, l % 2 === 0 ? CAMP_CHAR_MAT : p.woodTimber, p, {
      radialSegments: 8,
      subtleEdges: true,
    });
    fireLog.position.set(0.25 + Math.cos(la) * 0.22, 0.66, 0.45 + Math.sin(la) * 0.22);
    fireLog.rotation.y = -la;
    fireLog.rotation.z = 1.18;
    campGroup.add(fireLog);
  }

  // Multi-layered sculpted campfire flames (flicker organically via animatedHooks)
  const flameGroup = new THREE.Group();
  flameGroup.name = 'Campfire_Multi_Tongue_Flames';
  flameGroup.position.set(0.25, 0.62, 0.45);

  const flameMeshes: THREE.Mesh[] = [];
  const flameSpecs: Array<[number, number, number, number, number, number, number, THREE.Material]> = [
    [0, 0.38, 0, 0.28, 0.78, 0, 0, p.lanternGlow],
    [0.14, 0.3, 0.08, 0.22, 0.62, 0.14, -0.18, CAMP_EMBER_MAT],
    [-0.14, 0.32, -0.06, 0.21, 0.66, -0.12, 0.16, p.vermilionRoof],
    [0.05, 0.28, -0.14, 0.18, 0.56, -0.18, -0.1, CAMP_EMBER_MAT],
    [-0.08, 0.26, 0.14, 0.19, 0.52, 0.16, 0.14, p.vermilionRoof],
  ];
  for (let f = 0; f < flameSpecs.length; f++) {
    const [fx, fy, fz, fr, fh, rx, rz, fMat] = flameSpecs[f];
    const tongueGeo = new THREE.ConeGeometry(fr, fh, 7, 1);
    const tongue = makeKonohaMesh(tongueGeo, fMat, p, {
      name: `Campfire_Flame_Tongue_${f + 1}`,
      noEdges: true,
    });
    tongue.position.set(fx, fy, fz);
    tongue.rotation.set(rx, f * 0.9, rz);
    flameGroup.add(tongue);
    flameMeshes.push(tongue);
  }
  campGroup.add(flameGroup);
  const fireFlame = flameMeshes[0];

  // 3-legged wooden cooking tripod & iron stew pot with rim collar & rising steam wisps
  for (let t = 0; t < 3; t++) {
    const a = (t / 3) * Math.PI * 2 + 0.3;
    const leg = createBeveledKonohaDrumMesh(0.055, 0.075, 2.32, p.woodTimber, p, {
      radialSegments: 8,
      subtleEdges: true,
    });
    leg.position.set(0.25 + Math.cos(a) * 0.44, 1.46, 0.45 + Math.sin(a) * 0.44);
    leg.rotation.z = Math.cos(a) * 0.34;
    leg.rotation.x = -Math.sin(a) * 0.34;
    campGroup.add(leg);
  }

  // Lashed tripod rope knot at apex
  const tripodKnot = createBeveledKonohaDrumMesh(0.14, 0.14, 0.16, GOLD_ROPE_MAT, p, {
    radialSegments: 10,
    noEdges: true,
  });
  tripodKnot.position.set(0.25, 2.34, 0.45);
  campGroup.add(tripodKnot);

  const tripodChain = createBeveledKonohaDrumMesh(0.036, 0.036, 0.82, p.pipeIron, p, {
    radialSegments: 8,
    noEdges: true,
  });
  tripodChain.position.set(0.25, 1.98, 0.45);
  campGroup.add(tripodChain);

  const campKettle = createBeveledKonohaDrumMesh(0.29, 0.23, 0.36, p.pipeIron, p, {
    radialSegments: 14,
    subtleEdges: true,
    name: 'Campfire_Iron_Stew_Pot',
  });
  campKettle.position.set(0.25, 1.48, 0.45);
  campGroup.add(campKettle);

  const kettleRim = makeKonohaMesh(
    new THREE.TorusGeometry(0.285, 0.034, 8, 16),
    p.pipeIron,
    p,
    { noEdges: true },
  );
  kettleRim.rotation.x = Math.PI * 0.5;
  kettleRim.position.set(0.25, 1.65, 0.45);
  campGroup.add(kettleRim);

  const stewSurface = createBeveledKonohaDrumMesh(0.24, 0.24, 0.06, STRAW_DUMMY_MAT, p, {
    radialSegments: 12,
    noEdges: true,
  });
  stewSurface.position.set(0.25, 1.63, 0.45);
  campGroup.add(stewSurface);

  // Soft rising steam puffs anchored within 0.12m of the stew pot & chain at t = 0
  const steamPuffs: THREE.Mesh[] = [];
  for (let sp = 0; sp < 2; sp++) {
    const puff = makeKonohaMesh(new THREE.SphereGeometry(0.13 + sp * 0.04, 10, 8), CAMP_STEAM_MAT, p, {
      name: `Campfire_Steam_Wisp_${sp + 1}`,
      noEdges: true,
    });
    puff.position.set(0.25 + (sp === 0 ? -0.05 : 0.06), 1.82 + sp * 0.22, 0.45);
    campGroup.add(puff);
    steamPuffs.push(puff);
  }

  animatedHooks.push((t) => {
    for (let f = 0; f < flameMeshes.length; f++) {
      const wave = 1 + Math.sin(t * (7.5 + f * 1.4) + f * 1.1) * 0.16;
      flameMeshes[f].scale.set(1 + (1 - wave) * 0.25, wave, 1 + (1 - wave) * 0.25);
    }
    for (let sp = 0; sp < steamPuffs.length; sp++) {
      const bob = Math.sin(t * 2.1 + sp * 1.9) * 0.06;
      steamPuffs[sp].position.y = 1.82 + sp * 0.22 + bob;
    }
  });

  // Split timber camp sitting log bench behind the fire + wooden canteen
  const seatLog = createBeveledKonohaDrumMesh(0.24, 0.26, 1.68, p.woodTimber, p, {
    radialSegments: 10,
    subtleEdges: true,
    name: 'Camp_Log_Seat_Bench',
  });
  seatLog.rotation.z = Math.PI * 0.5;
  seatLog.rotation.y = 0.12;
  seatLog.position.set(0.28, 0.64, -1.25);
  campGroup.add(seatLog);

  const canteen = createBeveledKonohaDrumMesh(0.11, 0.12, 0.22, p.greenRoof, p, {
    radialSegments: 10,
    subtleEdges: true,
  });
  canteen.position.set(-0.22, 0.96, -1.18);
  campGroup.add(canteen);

  // 3. Right (x = 3.25): 4-post thatched sun shelter, hanging camp lantern & stacked ninja supply crates
  for (const sx of [2.12, 4.32]) {
    for (const sz of [-1.28, 0.88]) {
      const post = createBeveledKonohaDrumMesh(0.13, 0.15, 2.72, p.woodTimber, p, {
        radialSegments: 10,
        subtleEdges: true,
      });
      post.position.set(sx, 1.74, sz);
      campGroup.add(post);
    }
  }

  for (const beamZ of [-1.28, 0.88]) {
    const crossBeam = createBeveledKonohaBlockMesh(2.52, 0.16, 0.18, p.woodTimber, p, {
      bevel: 0.02,
      subtleEdges: true,
    });
    crossBeam.position.set(3.22, 2.95, beamZ);
    campGroup.add(crossBeam);
  }

  // Hanging warm camp lantern under the front shelter crossbeam
  const shelterHook = createBeveledKonohaDrumMesh(0.02, 0.02, 0.24, p.pipeIron, p, {
    radialSegments: 6,
    noEdges: true,
  });
  shelterHook.position.set(2.58, 2.78, 0.88);
  campGroup.add(shelterHook);

  const shelterLantern = createBeveledKonohaDrumMesh(0.14, 0.12, 0.3, p.lanternGlow, p, {
    radialSegments: 10,
    noEdges: true,
    name: 'Shelter_Hanging_Lantern',
  });
  shelterLantern.position.set(2.58, 2.52, 0.88);
  campGroup.add(shelterLantern);

  const shelterLanternCap = createBeveledKonohaDrumMesh(0.07, 0.18, 0.08, p.stoneDark, p, {
    radialSegments: 10,
    subtleEdges: true,
  });
  shelterLanternCap.position.set(2.58, 2.69, 0.88);
  campGroup.add(shelterLanternCap);

  const thatchRoof = createBeveledKonohaBlockMesh(2.75, 0.28, 2.75, STRAW_DUMMY_MAT, p, {
    bevel: 0.05,
    subtleEdges: true,
  });
  thatchRoof.position.set(3.22, 3.12, -0.2);
  thatchRoof.rotation.x = 0.08;
  campGroup.add(thatchRoof);

  for (const rafterX of [2.35, 3.22, 4.08]) {
    const rafter = createBeveledKonohaBlockMesh(0.14, 0.34, 2.82, WOOD_LIGHT_MAT, p, {
      bevel: 0.02,
      subtleEdges: true,
    });
    rafter.position.set(rafterX, 3.14, -0.2);
    rafter.rotation.x = 0.08;
    campGroup.add(rafter);
  }

  for (const [cx, cy, cz, s, rotY] of [
    [2.72, 0.88, -0.35, 0.92, 0.08],
    [3.75, 0.84, -0.22, 0.84, -0.14],
    [3.22, 1.68, -0.28, 0.76, 0.22],
  ] as const) {
    const crate = buildFramedShinobiCrate(p, s, s, s);
    crate.position.set(cx, cy, cz);
    crate.rotation.y = rotY;
    campGroup.add(crate);
  }

  // Red-capped shinobi summoning scroll & kunai cache resting in front of supply crates
  const campScrollBody = createBeveledKonohaDrumMesh(0.22, 0.22, 1.08, TENT_CANVAS_MAT, p, {
    radialSegments: 12,
    subtleEdges: true,
    name: 'Camp_Supply_Scroll_Body',
  });
  campScrollBody.rotation.z = Math.PI * 0.5;
  campScrollBody.position.set(3.25, 0.66, 1.38);
  campGroup.add(campScrollBody);

  for (const sx of [-0.56, 0.56]) {
    const scrollCap = createBeveledKonohaDrumMesh(0.25, 0.25, 0.14, p.vermilionRoof, p, {
      radialSegments: 12,
      subtleEdges: true,
    });
    scrollCap.rotation.z = Math.PI * 0.5;
    scrollCap.position.set(3.25 + sx, 0.66, 1.38);
    campGroup.add(scrollCap);
  }

  const scrollTie = createBeveledKonohaDrumMesh(0.235, 0.235, 0.14, p.greenRoof, p, {
    radialSegments: 12,
    noEdges: true,
  });
  scrollTie.rotation.z = Math.PI * 0.5;
  scrollTie.position.set(3.25, 0.66, 1.38);
  campGroup.add(scrollTie);

  addExplode(explodeLayers, campGroup, 1.3);
  root.add(campGroup);

  // 4. Natural woodland perimeter: wild berry bush, ferns, pebbles & meadow grass tufts
  const campBush = buildAAABush({
    species: 'konohaGreen',
    radius: 0.64,
    seed: 642,
    blossoms: 'berries',
  });
  campBush.name = 'Camp_Perimeter_Berry_Bush';
  campBush.position.set(-4.62, 0.44, -1.78);
  root.add(campBush);

  for (const [fx, fz, fSeed] of [
    [-4.52, 1.82, 644],
    [4.68, -1.72, 646],
  ] as const) {
    const campFern = buildAAARainforestFern(0.76, fSeed);
    campFern.position.set(fx, 0.44, fz);
    root.add(campFern);
  }

  for (const [px, pz, pSeed] of [
    [-0.95, 1.78, 648],
    [1.62, 1.65, 650],
  ] as const) {
    const campPebbles = buildAAAPebbleCluster({
      style: 'river',
      count: 6,
      spread: 0.64,
      scale: 0.88,
      seed: pSeed,
      withGrassWisp: true,
      name: `Camp_Ground_Pebbles_${pSeed}`,
    });
    campPebbles.position.set(px, 0.44, pz);
    root.add(campPebbles);
  }

  for (const [gx, gz, gSeed] of [
    [-3.72, 2.08, 652],
    [0.95, -2.02, 654],
    [4.75, 1.55, 656],
    [-1.45, -2.08, 658],
  ] as const) {
    const campGrass = buildAAAGrassCluster(0.95, 'konohaGreen', gSeed);
    campGrass.position.set(gx, 0.44, gz);
    root.add(campGrass);
  }

  return {
    root,
    explodeLayers,
    animatedGates: [],
    animatedBeacons: [fireFlame, shelterLantern],
    animatedHooks,
  };
}

/**
 * Wilds_65: Broken Summoning Platform, Secret Hatch & Gravestones (2x1 · H 6.2m)
 */
function buildBrokenSummonAltarAndSecretHatch(palettes: NarutoStudioPalettes): BuiltNarutoPiece {
  const p = palettes.konoha;
  const root = new THREE.Group();
  root.name = 'Wilds_65_Broken_Summon_Altar_And_Secret_Hatch';
  const explodeLayers: ExplodeLayerEntry[] = [];

  const base = createBeveledKonohaBlockMesh(11.2, 0.46, 5.4, p.foliageBright, p, {
    bevel: 0.09,
    cornerRadius: 0.4,
    subtleEdges: true,
  });
  base.position.y = 0.23;
  root.add(base);

  const propSet = new THREE.Group();
  propSet.name = 'Summon_Platform_Secret_Hatch_And_Graves';

  // 1. Left (x = -2.85): Two-tier cracked stone summoning ritual dais with concentric chakra runes & broken pillars
  const summonLower = createBeveledKonohaDrumMesh(2.15, 2.32, 0.42, p.stoneDark, p, {
    radialSegments: 16,
    subtleEdges: true,
  });
  summonLower.position.set(-2.85, 0.6, 0);
  propSet.add(summonLower);

  const summonDais = createBeveledKonohaDrumMesh(1.75, 1.88, 0.36, p.stoneLight, p, {
    radialSegments: 16,
    subtleEdges: true,
  });
  summonDais.position.set(-2.85, 0.88, 0);
  propSet.add(summonDais);

  const runeRing = createBeveledKonohaDrumMesh(1.38, 1.42, 0.42, CHAKRA_CYAN_MAT, p, {
    radialSegments: 16,
    noEdges: true,
  });
  runeRing.position.set(-2.85, 0.9, 0);
  propSet.add(runeRing);

  const innerStoneDisc = createBeveledKonohaDrumMesh(1.05, 1.08, 0.46, p.stoneDark, p, {
    radialSegments: 16,
    subtleEdges: true,
  });
  innerStoneDisc.position.set(-2.85, 0.92, 0);
  propSet.add(innerStoneDisc);

  const innerRuneCore = createBeveledKonohaDrumMesh(0.54, 0.56, 0.5, CHAKRA_CYAN_MAT, p, {
    radialSegments: 14,
    noEdges: true,
  });
  innerRuneCore.position.set(-2.85, 0.94, 0);
  propSet.add(innerRuneCore);

  for (let i = 0; i < 4; i++) {
    const a = (i / 4) * Math.PI * 2 + 0.4;
    const px = -2.85 + Math.cos(a) * 1.65;
    const pz = Math.sin(a) * 1.65;
    const h = 1.45 + (i % 2) * 0.85;

    const pillarBase = createBeveledKonohaBlockMesh(0.76, 0.36, 0.76, p.stoneDark, p, {
      bevel: 0.04,
      subtleEdges: true,
    });
    pillarBase.position.set(px, 0.78, pz);
    propSet.add(pillarBase);

    const brokenPillar = createBeveledKonohaDrumMesh(0.28, 0.34, h, p.stoneLight, p, {
      radialSegments: 10,
      subtleEdges: true,
    });
    brokenPillar.position.set(px, 0.78 + h * 0.5, pz);
    brokenPillar.rotation.z = (i % 2 === 0 ? 1 : -1) * 0.07;
    propSet.add(brokenPillar);
  }

  // Fallen broken pillar drum resting on the turf beside the dais
  const fallenPillar = createBeveledKonohaDrumMesh(0.28, 0.3, 1.15, p.stoneLight, p, {
    radialSegments: 10,
    subtleEdges: true,
  });
  fallenPillar.rotation.z = Math.PI * 0.5;
  fallenPillar.rotation.y = 0.45;
  fallenPillar.position.set(-1.15, 0.68, 1.48);
  propSet.add(fallenPillar);

  // 2. Center (x = 0.55): Secret underground bunker entrance hatch + iron-bound shinobi treasure chest
  const hatchCurb = createBeveledKonohaBlockMesh(2.18, 0.58, 2.18, p.stoneDark, p, {
    bevel: 0.06,
    subtleEdges: true,
  });
  hatchCurb.position.set(0.55, 0.68, -0.42);
  propSet.add(hatchCurb);

  const stairwellDark = createBeveledKonohaBlockMesh(1.68, 0.64, 1.68, p.stoneLight, p, {
    bevel: 0.04,
    subtleEdges: true,
  });
  stairwellDark.position.set(0.55, 0.72, -0.42);
  propSet.add(stairwellDark);

  const leftDoor = createBeveledKonohaBlockMesh(0.82, 0.2, 1.62, p.pipeIron, p, {
    bevel: 0.03,
    subtleEdges: true,
  });
  leftDoor.position.set(0.12, 1.04, -0.42);
  propSet.add(leftDoor);

  const rightDoor = createBeveledKonohaBlockMesh(0.82, 0.2, 1.62, p.pipeIron, p, {
    bevel: 0.03,
    subtleEdges: true,
  });
  rightDoor.position.set(0.98, 1.16, -0.42);
  rightDoor.rotation.z = -0.32;
  propSet.add(rightDoor);

  const hatchLock = createBeveledKonohaBlockMesh(0.32, 0.26, 0.38, GOLD_ROPE_MAT, p, {
    bevel: 0.02,
    noEdges: true,
  });
  hatchLock.position.set(0.55, 1.08, 0.25);
  propSet.add(hatchLock);

  // Brass-strapped shinobi treasure chest in foreground
  const treasureChest = createBeveledKonohaBlockMesh(1.12, 0.68, 0.74, p.woodTimber, p, {
    bevel: 0.04,
    subtleEdges: true,
  });
  treasureChest.position.set(0.55, 0.74, 1.38);
  propSet.add(treasureChest);

  const chestLid = createBeveledKonohaDrumMesh(0.36, 0.36, 1.14, WOOD_LIGHT_MAT, p, {
    radialSegments: 12,
    subtleEdges: true,
  });
  chestLid.rotation.z = Math.PI * 0.5;
  chestLid.position.set(0.55, 1.08, 1.38);
  propSet.add(chestLid);

  for (const bandX of [0.15, 0.95]) {
    const strap = createBeveledKonohaBlockMesh(0.12, 0.88, 0.78, GOLD_ROPE_MAT, p, {
      bevel: 0.015,
      noEdges: true,
    });
    strap.position.set(bandX, 0.86, 1.38);
    propSet.add(strap);
  }

  const chestLock = createBeveledKonohaBlockMesh(0.24, 0.28, 0.8, GOLD_ROPE_MAT, p, {
    bevel: 0.02,
    noEdges: true,
  });
  chestLock.position.set(0.55, 0.96, 1.38);
  propSet.add(chestLock);

  // 3. Right (x = 2.65..4.45): Trio of stepped Japanese ninja gravestones (haka) with sotoba memorial tablets & kunai
  for (let g = 0; g < 3; g++) {
    const gx = 2.65 + g * 0.92;
    const gz = -0.58 + (g % 2) * 0.82;
    const h = 1.38 + (g % 2) * 0.28;

    const plinth1 = createBeveledKonohaBlockMesh(0.74, 0.32, 0.64, p.stoneDark, p, {
      bevel: 0.04,
      subtleEdges: true,
    });
    plinth1.position.set(gx, 0.54, gz);
    propSet.add(plinth1);

    const plinth2 = createBeveledKonohaBlockMesh(0.58, 0.26, 0.5, p.stoneLight, p, {
      bevel: 0.03,
      subtleEdges: true,
    });
    plinth2.position.set(gx, 0.78, gz);
    propSet.add(plinth2);

    const headstone = createBeveledKonohaBlockMesh(0.46, h, 0.36, p.stoneLight, p, {
      bevel: 0.04,
      subtleEdges: true,
    });
    headstone.position.set(gx, 0.84 + h * 0.5, gz);
    propSet.add(headstone);

    const crestPlaque = createBeveledKonohaBlockMesh(0.26, 0.48, 0.4, p.stoneDark, p, {
      bevel: 0.015,
      noEdges: true,
    });
    crestPlaque.position.set(gx, 0.94 + h * 0.5, gz);
    propSet.add(crestPlaque);

    const sotobaTablet = createBeveledKonohaBlockMesh(0.16, h + 0.68, 0.08, WOOD_LIGHT_MAT, p, {
      bevel: 0.015,
      subtleEdges: true,
    });
    sotobaTablet.position.set(gx + 0.14, 0.88 + (h + 0.68) * 0.5, gz - 0.18);
    propSet.add(sotobaTablet);
  }

  const memorialKunai = buildForgedShinobiKunai(p, 1.0);
  memorialKunai.rotation.x = Math.PI * 0.45;
  memorialKunai.position.set(2.65, 0.68, 0.45);
  propSet.add(memorialKunai);

  const lantern = createKonohaLantern(p);
  lantern.position.set(3.55, 0.45, 1.35);
  propSet.add(lantern);

  addExplode(explodeLayers, propSet, 1.2);
  root.add(propSet);

  const bush = buildAAABush({ species: 'konohaGreen', radius: 0.68, seed: 228, blossoms: 'none' });
  bush.position.set(-4.2, 0.44, -1.55);
  root.add(bush);

  return { root, explodeLayers, animatedGates: [], animatedBeacons: [runeRing] };
}

// ============================================================================
// CATEGORY 7 — EXPLORATION LOCATIONS (4 NEW PIECES)
// ============================================================================

/**
 * Wilds_66: Sacred Forest Torii Shrine & Bamboo Trail (2x2 · H 10.2m)
 */
function buildForestToriiShrineGrove(palettes: NarutoStudioPalettes): BuiltNarutoPiece {
  const p = palettes.konoha;
  const root = new THREE.Group();
  root.name = 'Wilds_66_Sacred_Forest_Torii_Shrine_Grove';
  const explodeLayers: ExplodeLayerEntry[] = [];

  // Stepped miniature cliff island base (matching bottom-left diorama in reference image!)
  const rockIsland = createBeveledKonohaBlockMesh(11.2, 1.15, 11.2, p.hokageRock, p, {
    bevel: 0.16,
    cornerRadius: 0.65,
    subtleEdges: true,
  });
  rockIsland.position.y = 0.58;
  root.add(rockIsland);

  const grassTop = createBeveledKonohaBlockMesh(10.8, 0.38, 10.8, p.foliageBright, p, {
    bevel: 0.1,
    cornerRadius: 0.55,
    subtleEdges: true,
  });
  grassTop.position.y = 1.28;
  root.add(grassTop);

  // Winding dirt trail through center with embedded cobblestone stepping pavers
  const trail = createBeveledKonohaBlockMesh(2.8, 0.24, 10.4, DIRT_ROAD_MAT, p, {
    bevel: 0.05,
    cornerRadius: 0.25,
    subtleEdges: true,
  });
  trail.position.set(0, 1.48, 0);
  root.add(trail);

  for (let s = 0; s < 6; s++) {
    const paver = createBeveledKonohaBlockMesh(
      0.86 + (s % 2) * 0.22,
      0.1,
      0.56,
      s % 2 === 0 ? p.stoneLight : p.stoneDark,
      p,
      { bevel: 0.025, cornerRadius: 0.12, subtleEdges: true }
    );
    paver.position.set((s % 2 === 0 ? -0.32 : 0.32), 1.58, -4.1 + s * 1.62);
    paver.rotation.y = (s % 2 === 0 ? 1 : -1) * 0.12;
    root.add(paver);
  }

  // Grand Vermilion Shinto Torii Gate, twin stone lanterns, post-and-rope trail fence & wayside pedestal
  const shrineGroup = new THREE.Group();
  shrineGroup.name = 'Forest_Torii_And_Lanterns';

  const torii = buildMiniTorii(palettes, 3.8, 5.8);
  torii.position.set(0, 1.45, -0.65);
  shrineGroup.add(torii);

  for (const sx of [-2.15, 2.15]) {
    const lantern = createKonohaLantern(p);
    lantern.position.set(sx, 1.45, 2.25);
    shrineGroup.add(lantern);

    // Timber post-and-rope trail fence along foreground trail borders
    for (const fz of [3.1, 4.5]) {
      const fencePost = createBeveledKonohaDrumMesh(0.11, 0.13, 0.92, p.woodTimber, p, {
        radialSegments: 10,
        subtleEdges: true,
      });
      fencePost.position.set(sx * 0.85, 1.85, fz);
      shrineGroup.add(fencePost);
    }
    const fenceRail = createBeveledKonohaBlockMesh(0.1, 0.1, 1.55, GOLD_ROPE_MAT, p, {
      bevel: 0.015,
      subtleEdges: true,
    });
    fenceRail.position.set(sx * 0.85, 2.12, 3.8);
    shrineGroup.add(fenceRail);
  }

  // Stone wayside offering pedestal behind the Torii gate
  const waysideAltar = createBeveledKonohaBlockMesh(1.35, 0.55, 0.78, p.stoneDark, p, {
    bevel: 0.05,
    subtleEdges: true,
  });
  waysideAltar.position.set(0, 1.72, -3.55);
  shrineGroup.add(waysideAltar);

  const scrollBox = createBeveledKonohaBlockMesh(0.68, 0.28, 0.42, p.vermilionRoof, p, {
    bevel: 0.03,
    subtleEdges: true,
  });
  scrollBox.position.set(0, 2.12, -3.55);
  shrineGroup.add(scrollBox);

  addExplode(explodeLayers, shrineGroup, 1.4);
  root.add(shrineGroup);

  // Left: Tall broadleaf tree & bamboo stalk cluster; Right: Blooming pink cherry blossom tree & broadleaf tree
  const leftBroadleaf = buildAAABroadleafTree({ species: 'konohaGreen', radius: 1.65, height: 5.8, seed: 231 });
  leftBroadleaf.position.set(-3.45, 1.42, -2.65);
  root.add(leftBroadleaf);

  const rightBroadleaf = buildAAABroadleafTree({ species: 'konohaGreen', radius: 1.5, height: 5.4, seed: 232 });
  rightBroadleaf.position.set(3.25, 1.42, -2.85);
  root.add(rightBroadleaf);

  const sakura = buildAAABroadleafTree({ species: 'sakura', radius: 1.45, height: 5.0, seed: 233 });
  sakura.position.set(3.45, 1.42, 1.85);
  root.add(sakura);

  for (const [bx, bz, h, s] of [
    [-3.6, 1.4, 7.2, 234],
    [-3.1, 2.1, 6.8, 235],
    [-4.1, 2.0, 6.5, 236],
  ] as const) {
    const stalk = buildAAABambooStalk({ height: h, radius: 0.13, bendX: -0.2, bendZ: 0.2, seed: s });
    stalk.position.set(bx, 1.42, bz);
    root.add(stalk);
  }

  return { root, explodeLayers, animatedGates: [], animatedBeacons: [] };
}

/**
 * Wilds_67: Hidden Underground Laboratory Entrance & Bunker (2x2 · H 9.6m)
 */
function buildUndergroundLabSecretEntrance(palettes: NarutoStudioPalettes): BuiltNarutoPiece {
  const p = palettes.konoha;
  const root = new THREE.Group();
  root.name = 'Wilds_67_Underground_Laboratory_Secret_Entrance';
  const explodeLayers: ExplodeLayerEntry[] = [];

  const base = createBeveledKonohaBlockMesh(11.2, 0.52, 11.2, p.foliageBright, p, {
    bevel: 0.1,
    cornerRadius: 0.45,
    subtleEdges: true,
  });
  base.position.y = 0.26;
  root.add(base);

  // Hollowed mountain crag massif with broad chiseled cliff buttresses around armored bunker
  const rearCrag = makeCliffCrag(p, 3.25, 6.65, 241, true, undefined, undefined, undefined, 0.72);
  rearCrag.position.set(0, 0.3, -1.7);
  root.add(rearCrag);

  const leftCrag = makeCliffCrag(p, 2.38, 5.85, 242, true, undefined, undefined, undefined, 0.7);
  leftCrag.position.set(-3.12, 0.3, -0.9);
  root.add(leftCrag);

  const rightCrag = makeCliffCrag(p, 2.38, 5.95, 243, true, undefined, undefined, undefined, 0.7);
  rightCrag.position.set(3.12, 0.3, -0.9);
  root.add(rightCrag);

  for (const sx of [-1, 1]) {
    const bunkerShoulder = createChiseledRockMesh(p, {
      rx: 1.12,
      ry: 3.55,
      rz: 1.22,
      seed: sx < 0 ? 245 : 247,
      profile: 'buttress',
      mat: p.hokageRock,
      edgeAngle: 38,
      detail: 1,
      name: `Lab_Rock_Shoulder_${sx < 0 ? 'L' : 'R'}`,
    });
    bunkerShoulder.position.set(sx * 2.48, 0.34, 0.15);
    root.add(bunkerShoulder);
  }

  // Steel-plated bunker threshold apron & foreground mossy boulder accents
  const bunkerApron = createBeveledKonohaBlockMesh(5.35, 0.24, 2.15, p.stoneDark, p, {
    bevel: 0.04,
    subtleEdges: true,
    skipArchTrim: true,
  });
  bunkerApron.position.set(0, 0.56, 1.92);
  root.add(bunkerApron);

  const labBoulderR = buildAAARock({
    rx: 0.62,
    ry: 0.46,
    rz: 0.54,
    style: 'granite',
    withMossCap: true,
    seed: 249,
  });
  labBoulderR.position.set(3.45, 0.48, 2.15);
  root.add(labBoulderR);

  const labTuftL = buildAAAGrassCluster(1.25, 'konohaGreen', 250);
  labTuftL.position.set(-3.65, 0.48, 1.45);
  root.add(labTuftL);

  // Armored iron bunker portal, angled cheek buttresses, locking wheel, cyan specimen vats & exhaust pipes
  const labGroup = new THREE.Group();
  labGroup.name = 'Armored_Subterranean_Laboratory_Portal';

  const bunkerFrame = createBeveledKonohaBlockMesh(3.85, 3.65, 2.25, p.stoneDark, p, {
    bevel: 0.08,
    subtleEdges: true,
    skipArchTrim: true,
  });
  bunkerFrame.position.set(0, 2.15, 0.32);
  labGroup.add(bunkerFrame);

  // Angled concrete cheek buttresses + sloped upper haunches framing the blast door
  for (const sx of [-1, 1]) {
    const cheekPier = createBeveledKonohaBlockMesh(0.64, 3.4, 2.52, p.stoneLight, p, {
      bevel: 0.05,
      subtleEdges: true,
      skipArchTrim: true,
    });
    cheekPier.position.set(sx * 1.78, 2.02, 0.44);
    labGroup.add(cheekPier);

    const cheekSlope = createBeveledKonohaBlockMesh(0.68, 0.92, 1.62, p.stoneDark, p, {
      bevel: 0.05,
      subtleEdges: true,
      skipArchTrim: true,
    });
    cheekSlope.position.set(sx * 1.78, 3.58, 0.55);
    cheekSlope.rotation.x = 0.34;
    labGroup.add(cheekSlope);
  }

  // Cantilevered armored visor brow overhead + exhaust louver ribs + amber warning beacon + camouflage moss & vines
  const visorBrow = createBeveledKonohaBlockMesh(4.35, 0.4, 1.24, p.pipeIron, p, {
    bevel: 0.05,
    subtleEdges: true,
    skipArchTrim: true,
  });
  visorBrow.position.set(0, 3.88, 1.28);
  labGroup.add(visorBrow);

  for (const gx of [-1.42, 0, 1.42]) {
    const gusset = createBeveledKonohaBlockMesh(0.18, 0.46, 0.92, p.stoneDark, p, {
      bevel: 0.025,
      subtleEdges: true,
    });
    gusset.position.set(gx, 3.58, 1.32);
    labGroup.add(gusset);
  }

  // Industrial ventilation louver slats & amber caution beacon centered on the visor roof
  const ventHousing = createBeveledKonohaBlockMesh(1.48, 0.28, 0.66, p.stoneDark, p, {
    bevel: 0.03,
    subtleEdges: true,
  });
  ventHousing.position.set(0, 4.18, 1.18);
  labGroup.add(ventHousing);

  const cautionBeacon = createBeveledKonohaDrumMesh(0.13, 0.15, 0.24, CAMP_EMBER_MAT, p, {
    radialSegments: 10,
    noEdges: true,
    name: 'Lab_Caution_Beacon',
  });
  cautionBeacon.position.set(0, 4.42, 1.24);
  labGroup.add(cautionBeacon);

  // Camouflage foliage moss tufts & hanging ivy vines partially concealing the secret lab bunker
  for (const [mx, my, mz, mrx, mry, mrz, mSeed] of [
    [-1.45, 4.12, 1.12, 0.92, 0.36, 0.72, 251],
    [1.45, 4.12, 1.12, 0.92, 0.36, 0.72, 253],
    [0, 4.24, 0.62, 1.18, 0.38, 0.68, 255],
  ] as const) {
    const camoMoss = buildAAAFoliageTuftCluster({
      species: mSeed === 253 ? 'kumoPine' : 'konohaGreen',
      rx: mrx,
      ry: mry,
      rz: mrz,
      seed: mSeed,
      cardsPerPuff: 8,
      name: `Lab_Camo_Moss_${mSeed}`,
    });
    camoMoss.position.set(mx, my, mz);
    labGroup.add(camoMoss);
  }

  for (const [vx, vy, vz, vLen, vSeed] of [
    [-1.92, 3.82, 1.84, 1.48, 257],
    [-1.12, 3.76, 1.86, 1.05, 259],
    [1.18, 3.76, 1.86, 1.12, 261],
    [1.94, 3.82, 1.84, 1.56, 263],
  ] as const) {
    const labVine = buildAAAHangingVine({
      length: vLen,
      species: 'konohaGreen',
      seed: vSeed,
      thickness: 0.025,
      name: `Lab_Camo_Vine_${vSeed}`,
    });
    labVine.position.set(vx, vy, vz);
    labGroup.add(labVine);
  }

  // Recessed armored portal jamb + split steel blast door leaves + spoke lock wheel + forbidden seal tags
  const portalTrim = createBeveledKonohaBlockMesh(2.68, 2.92, 0.36, p.stoneLight, p, {
    bevel: 0.04,
    subtleEdges: true,
    skipArchTrim: true,
  });
  portalTrim.position.set(0, 1.92, 1.35);
  labGroup.add(portalTrim);

  for (const sx of [-1, 1]) {
    const doorLeaf = createBeveledKonohaBlockMesh(1.1, 2.55, 0.34, p.pipeIron, p, {
      bevel: 0.04,
      subtleEdges: true,
    });
    doorLeaf.position.set(sx * 0.57, 1.8, 1.43);
    labGroup.add(doorLeaf);
  }

  const doorSeam = createBeveledKonohaBlockMesh(0.12, 2.58, 0.4, p.stoneDark, p, {
    bevel: 0.02,
    subtleEdges: true,
  });
  doorSeam.position.set(0, 1.8, 1.46);
  labGroup.add(doorSeam);

  // Forbidden-seal talisman strips affixed across the vault seam
  for (const [tx, ty, trot] of [
    [-0.42, 2.18, 0.12],
    [0.44, 2.12, -0.1],
  ] as const) {
    const talisman = createBeveledKonohaBlockMesh(0.18, 0.48, 0.03, SHIDE_PAPER_MAT, p, {
      bevel: 0.004,
      noEdges: true,
    });
    talisman.position.set(tx, ty, 1.62);
    talisman.rotation.z = trot;
    labGroup.add(talisman);

    const stamp = createBeveledKonohaBlockMesh(0.08, 0.24, 0.036, p.vermilionRoof, p, {
      bevel: 0.002,
      noEdges: true,
    });
    stamp.position.set(tx, ty, 1.625);
    stamp.rotation.z = trot;
    labGroup.add(stamp);
  }

  // Heavy circular bulkhead locking wheel + crossed spoke handles
  const lockWheel = createBeveledKonohaDrumMesh(0.44, 0.44, 0.22, p.stoneLight, p, {
    radialSegments: 14,
    subtleEdges: true,
  });
  lockWheel.rotation.x = Math.PI * 0.5;
  lockWheel.position.set(0, 1.54, 1.62);
  labGroup.add(lockWheel);

  for (const ang of [0, Math.PI * 0.5]) {
    const spoke = createBeveledKonohaBlockMesh(0.76, 0.09, 0.14, p.stoneDark, p, {
      bevel: 0.015,
      noEdges: true,
    });
    spoke.position.set(0, 1.54, 1.71);
    spoke.rotation.z = ang;
    labGroup.add(spoke);
  }

  const lockHub = createBeveledKonohaDrumMesh(0.14, 0.14, 0.22, p.pipeIron, p, {
    radialSegments: 10,
    noEdges: true,
  });
  lockHub.rotation.x = Math.PI * 0.5;
  lockHub.position.set(0, 1.54, 1.72);
  labGroup.add(lockHub);

  const glowingSlit = createBeveledKonohaBlockMesh(1.56, 0.3, 0.46, CHAKRA_CYAN_MAT, p, {
    bevel: 0.02,
    noEdges: true,
  });
  glowingSlit.position.set(0, 2.66, 1.44);
  labGroup.add(glowingSlit);

  // Small flanking chakra status lights embedded in concrete cheek piers
  for (const sx of [-1, 1]) {
    const sconceHousing = createBeveledKonohaBlockMesh(0.28, 0.32, 0.24, p.pipeIron, p, {
      bevel: 0.02,
      subtleEdges: true,
    });
    sconceHousing.position.set(sx * 1.78, 2.62, 1.62);
    labGroup.add(sconceHousing);

    const statusLamp = createBeveledKonohaBlockMesh(0.16, 0.16, 0.2, CHAKRA_CYAN_MAT, p, {
      bevel: 0.015,
      noEdges: true,
    });
    statusLamp.position.set(sx * 1.78, 2.62, 1.68);
    labGroup.add(statusLamp);
  }

  // Iron ventilation pipes with elbow hoods & iron-caged Orochimaru-style containment specimen pods
  for (const sx of [-2.22, 2.22]) {
    const ventPipe = createBeveledKonohaDrumMesh(0.24, 0.28, 4.15, p.pipeIron, p, {
      radialSegments: 12,
      subtleEdges: true,
    });
    ventPipe.position.set(sx, 2.42, 0.92);
    labGroup.add(ventPipe);

    for (const fy of [0.85, 2.45, 3.85]) {
      const collar = createBeveledKonohaDrumMesh(0.32, 0.32, 0.18, p.stoneDark, p, {
        radialSegments: 12,
        noEdges: true,
      });
      collar.position.set(sx, fy, 0.92);
      labGroup.add(collar);
    }

    const exhaustElbow = createBeveledKonohaBlockMesh(0.56, 0.44, 0.62, p.pipeIron, p, {
      bevel: 0.04,
      subtleEdges: true,
    });
    exhaustElbow.position.set(sx * 0.94, 4.46, 0.98);
    exhaustElbow.rotation.x = 0.28;
    labGroup.add(exhaustElbow);

    const vx = sx * 0.92;
    const vz = 2.15;

    const vatBase = createBeveledKonohaDrumMesh(0.5, 0.56, 0.36, p.pipeIron, p, {
      radialSegments: 12,
      subtleEdges: true,
    });
    vatBase.position.set(vx, 0.68, vz);
    labGroup.add(vatBase);

    const vatCylinder = createBeveledKonohaDrumMesh(0.37, 0.37, 1.32, CHAKRA_CYAN_MAT, p, {
      radialSegments: 14,
      noEdges: true,
      name: `Lab_Specimen_Pod_${sx < 0 ? 'L' : 'R'}`,
    });
    vatCylinder.position.set(vx, 1.44, vz);
    labGroup.add(vatCylinder);

    // 4 vertical steel protection struts & 2 ribbed clamping bands around each specimen pod
    for (let r = 0; r < 4; r++) {
      const ra = (r / 4) * Math.PI * 2 + Math.PI * 0.25;
      const strut = createBeveledKonohaDrumMesh(0.038, 0.038, 1.36, p.pipeIron, p, {
        radialSegments: 6,
        noEdges: true,
      });
      strut.position.set(vx + Math.cos(ra) * 0.41, 1.44, vz + Math.sin(ra) * 0.41);
      labGroup.add(strut);
    }
    for (const ry of [1.14, 1.74]) {
      const band = makeKonohaMesh(
        new THREE.TorusGeometry(0.41, 0.036, 8, 16),
        p.stoneDark,
        p,
        { noEdges: true },
      );
      band.rotation.x = Math.PI * 0.5;
      band.position.set(vx, ry, vz);
      labGroup.add(band);
    }

    const vatCap = createBeveledKonohaDrumMesh(0.42, 0.5, 0.28, p.pipeIron, p, {
      radialSegments: 12,
      subtleEdges: true,
    });
    vatCap.position.set(vx, 2.2, vz);
    labGroup.add(vatCap);

    // Curved overhead armored conduit hose feeding from specimen pod cap back into the bunker wall
    const hoseGeo = createTaperedSplineGeo(
      new THREE.CatmullRomCurve3([
        new THREE.Vector3(vx, 2.3, vz),
        new THREE.Vector3(vx, 2.62, vz - 0.34),
        new THREE.Vector3(sx * 0.94, 2.52, 1.15),
      ]),
      0.068,
      0.062,
      10,
      8,
    );
    const hoseMesh = makeKonohaMesh(hoseGeo, p.pipeIron, p, { noEdges: true });
    labGroup.add(hoseMesh);

    // Lower iron conduit bracket anchoring each specimen vat into the bunker wall
    const lowerConduit = createBeveledKonohaBlockMesh(0.22, 0.2, 1.35, p.pipeIron, p, {
      bevel: 0.02,
      noEdges: true,
    });
    lowerConduit.position.set(sx * 0.94, 0.95, 1.54);
    labGroup.add(lowerConduit);
  }

  // Stacked lab supply crates & sealed shinobi scroll canister on the left yard
  const labCrate = buildFramedShinobiCrate(p, 0.98, 0.88, 0.98);
  labCrate.position.set(-3.28, 0.94, 2.32);
  labCrate.rotation.y = 0.24;
  labGroup.add(labCrate);

  const labCrateTop = buildFramedShinobiCrate(p, 0.68, 0.64, 0.68);
  labCrateTop.position.set(-3.24, 1.66, 2.28);
  labCrateTop.rotation.y = -0.18;
  labGroup.add(labCrateTop);

  const canister = createBeveledKonohaDrumMesh(0.18, 0.18, 0.72, p.pipeIron, p, {
    radialSegments: 10,
    subtleEdges: true,
  });
  canister.position.set(-2.55, 0.86, 2.95);
  labGroup.add(canister);

  const canisterBand = createBeveledKonohaDrumMesh(0.195, 0.195, 0.12, p.vermilionRoof, p, {
    radialSegments: 10,
    noEdges: true,
  });
  canisterBand.position.set(-2.55, 0.88, 2.95);
  labGroup.add(canisterBand);

  const topTree = buildAAABroadleafTree({ species: 'konohaGreen', radius: 1.32, height: 4.5, seed: 244 });
  topTree.position.set(0, 6.25, -1.7);
  labGroup.add(topTree);

  addExplode(explodeLayers, labGroup, 1.4);
  root.add(labGroup);

  // Overgrown forest forecourt: approach flagstones, mossy boulders, bushes, ferns, scree pebbles & grass
  for (let s = 0; s < 3; s++) {
    const flag = createChiseledRockMesh(p, {
      rx: 1.24 - s * 0.1,
      ry: 0.2,
      rz: 0.56,
      seed: 265 + s * 4,
      profile: 'flagstone',
      mat: p.cobbleStreet,
      edgeAngle: 40,
      detail: 1,
    });
    flag.position.set((s % 2 === 0 ? -1 : 1) * 0.12, 0.44, 3.28 + s * 0.88);
    flag.rotation.y = (s - 1) * 0.08;
    root.add(flag);
  }

  const labBoulderL = buildAAARock({
    rx: 0.74,
    ry: 0.54,
    rz: 0.66,
    style: 'granite',
    withMossCap: true,
    seed: 268,
  });
  labBoulderL.position.set(-4.15, 0.48, 3.55);
  root.add(labBoulderL);

  for (const [bx, bz, br, bSeed] of [
    [-4.25, 1.65, 0.74, 270],
    [4.12, 3.15, 0.68, 272],
  ] as const) {
    const camoBush = buildAAABush({
      species: 'konohaGreen',
      radius: br,
      seed: bSeed,
      blossoms: 'none',
    });
    camoBush.position.set(bx, 0.5, bz);
    root.add(camoBush);
  }

  for (const [fx, fz, fSeed] of [
    [-2.05, 3.95, 274],
    [2.25, 3.65, 276],
    [3.55, 1.25, 278],
  ] as const) {
    const labFern = buildAAARainforestFern(0.84, fSeed);
    labFern.position.set(fx, 0.5, fz);
    root.add(labFern);
  }

  for (const [px, pz, pSeed] of [
    [-1.45, 3.65, 280],
    [1.65, 4.15, 282],
  ] as const) {
    const scree = buildAAAPebbleCluster({
      style: 'granite',
      count: 7,
      spread: 0.76,
      scale: 0.94,
      seed: pSeed,
      withGrassWisp: true,
    });
    scree.position.set(px, 0.5, pz);
    root.add(scree);
  }

  for (const [gx, gz, gSeed] of [
    [-3.15, 4.25, 284],
    [3.15, 4.35, 286],
  ] as const) {
    const tuft = buildAAAGrassCluster(1.05, 'konohaGreen', gSeed);
    tuft.position.set(gx, 0.5, gz);
    root.add(tuft);
  }

  return { root, explodeLayers, animatedGates: [], animatedBeacons: [glowingSlit, cautionBeacon] };
}

/**
 * Wilds_68: Mountain Summit Monastery & Forgotten Cemetery (2x2 · H 12.6m)
 */
function buildMountainMonasteryAndCemetery(palettes: NarutoStudioPalettes): BuiltNarutoPiece {
  const p = palettes.konoha;
  const root = new THREE.Group();
  root.name = 'Wilds_68_Mountain_Monastery_And_Forgotten_Cemetery';
  const explodeLayers: ExplodeLayerEntry[] = [];

  const base = createBeveledKonohaBlockMesh(11.2, 0.52, 11.2, p.foliageBright, p, {
    bevel: 0.1,
    cornerRadius: 0.45,
    subtleEdges: true,
  });
  base.position.y = 0.26;
  root.add(base);

  // Sculpted rear mountain cliff massif replacing blocky slab + flagstone summit terrace
  const rearCliff = makeCliffCrag(p, 3.35, 4.38, 252, true, undefined, undefined, undefined, 0.82);
  rearCliff.position.set(0, 0.26, -2.35);
  root.add(rearCliff);

  const leftCliff = makeCliffCrag(p, 2.55, 4.28, 253, true, undefined, undefined, undefined, 0.8);
  leftCliff.position.set(-2.78, 0.26, -2.02);
  root.add(leftCliff);

  const rightCliff = makeCliffCrag(p, 2.55, 4.28, 254, true, undefined, undefined, undefined, 0.8);
  rightCliff.position.set(2.78, 0.26, -2.02);
  root.add(rightCliff);

  for (const sx of [-1, 1]) {
    const flankRock = createChiseledRockMesh(p, {
      rx: 1.05,
      ry: 2.85,
      rz: 1.08,
      seed: sx < 0 ? 255 : 256,
      profile: 'buttress',
      mat: p.hokageRock,
      edgeAngle: 36,
      detail: 1,
      name: `Monastery_Stair_Rock_${sx < 0 ? 'L' : 'R'}`,
    });
    flankRock.position.set(sx * 1.98, 0.32, 0.12);
    root.add(flankRock);
  }

  const summitTerrace = createBeveledKonohaBlockMesh(6.0, 0.42, 4.15, p.cobbleStreet, p, {
    bevel: 0.06,
    cornerRadius: 0.24,
    subtleEdges: true,
    skipArchTrim: true,
  });
  summitTerrace.position.set(0, 4.25, -2.08);
  root.add(summitTerrace);

  // Temple sanctuary hall on the upper terrace with cedar veranda, vermilion portico, lattice doors & ridge finials
  const monastery = new THREE.Group();
  monastery.name = 'Mountain_Monastery_Sanctuary';

  const hallPlinth = createBeveledKonohaBlockMesh(5.85, 0.65, 3.95, p.stoneDark, p, {
    bevel: 0.06,
    subtleEdges: true,
    skipArchTrim: true,
  });
  hallPlinth.position.set(0, 4.55, -2.15);
  monastery.add(hallPlinth);

  const verandaDeck = createBeveledKonohaBlockMesh(6.3, 0.22, 4.45, p.woodTimber, p, {
    bevel: 0.04,
    subtleEdges: true,
    skipArchTrim: true,
  });
  verandaDeck.position.set(0, 4.94, -2.12);
  monastery.add(verandaDeck);

  // Perimeter temple veranda balustrades (leaving front stair opening |x| < 1.1 clear)
  for (const sx of [-1, 1]) {
    const sideRail = createBeveledKonohaBlockMesh(0.12, 0.12, 4.32, p.woodTimber, p, {
      bevel: 0.02,
      noEdges: true,
    });
    sideRail.position.set(sx * 3.04, 5.44, -2.12);
    monastery.add(sideRail);

    const frontFlankRail = createBeveledKonohaBlockMesh(1.96, 0.12, 0.12, p.woodTimber, p, {
      bevel: 0.02,
      noEdges: true,
    });
    frontFlankRail.position.set(sx * 2.08, 5.44, -0.02);
    monastery.add(frontFlankRail);

    for (const [px, pz] of [
      [sx * 3.04, -0.02],
      [sx * 3.04, -2.12],
      [sx * 3.04, -4.22],
      [sx * 1.12, -0.02],
    ] as const) {
      const railPost = createBeveledKonohaBlockMesh(0.16, 0.56, 0.16, p.woodTimber, p, {
        bevel: 0.02,
        noEdges: true,
      });
      railPost.position.set(px, 5.26, pz);
      monastery.add(railPost);

      const postCap = createBeveledKonohaBlockMesh(0.2, 0.1, 0.2, GOLD_ROPE_MAT, p, {
        bevel: 0.02,
        noEdges: true,
      });
      postCap.position.set(px, 5.56, pz);
      monastery.add(postCap);
    }
  }

  const hallBody = createBeveledKonohaBlockMesh(5.05, 3.28, 3.05, p.plasterWall, p, {
    bevel: 0.07,
    subtleEdges: true,
  });
  hallBody.position.set(0, 6.62, -2.25);
  monastery.add(hallBody);

  // 4 vermilion portico pillars + overhanging cross-beam under the front eave
  for (const cx of [-2.35, -1.08, 1.08, 2.35]) {
    const col = createBeveledKonohaDrumMesh(0.14, 0.16, 3.24, p.vermilionRoof, p, {
      radialSegments: 12,
      subtleEdges: true,
    });
    col.position.set(cx, 6.62, -0.28);
    monastery.add(col);
  }

  const porticoBeam = createBeveledKonohaBlockMesh(5.35, 0.26, 0.34, p.vermilionRoof, p, {
    bevel: 0.03,
    subtleEdges: true,
  });
  porticoBeam.position.set(0, 8.14, -0.28);
  monastery.add(porticoBeam);

  const templeDoors = createBeveledKonohaBlockMesh(1.48, 2.15, 0.28, p.woodTimber, p, {
    bevel: 0.04,
    subtleEdges: true,
  });
  templeDoors.position.set(0, 6.08, -0.72);
  monastery.add(templeDoors);

  const doorCenterBar = createBeveledKonohaBlockMesh(0.1, 2.02, 0.32, p.stoneDark, p, {
    bevel: 0.015,
    noEdges: true,
  });
  doorCenterBar.position.set(0, 6.08, -0.7);
  monastery.add(doorCenterBar);

  for (const wx of [-1.68, 1.68]) {
    const windowFrame = createBeveledKonohaBlockMesh(0.86, 0.98, 0.24, p.woodTimber, p, {
      bevel: 0.03,
      subtleEdges: true,
    });
    windowFrame.position.set(wx, 6.62, -0.74);
    monastery.add(windowFrame);

    const windowGlow = createBeveledKonohaBlockMesh(0.58, 0.68, 0.28, p.lanternGlow, p, {
      bevel: 0.015,
      noEdges: true,
    });
    windowGlow.position.set(wx, 6.62, -0.73);
    monastery.add(windowGlow);

    const windowBar = createBeveledKonohaBlockMesh(0.64, 0.08, 0.3, p.woodTimber, p, {
      bevel: 0.01,
      noEdges: true,
    });
    windowBar.position.set(wx, 6.62, -0.71);
    monastery.add(windowBar);
  }

  const hallRoof = createKonohaHipRoof(p, 6.6, 4.75, 2.35, p.vermilionRoof);
  hallRoof.position.set(0, 8.26, -2.02);
  monastery.add(hallRoof);

  for (const sx of [-1, 1]) {
    const ridgeFinial = createBeveledKonohaBlockMesh(0.24, 0.34, 0.24, GOLD_ROPE_MAT, p, {
      bevel: 0.04,
      subtleEdges: true,
    });
    ridgeFinial.position.set(sx * 0.9, 10.74, -2.02);
    monastery.add(ridgeFinial);
  }

  // Weathered cobble stone stairway leading down to the lower cemetery courtyard with stepped cheek parapets
  for (let s = 0; s < 6; s++) {
    const stepH = 0.72 + s * 0.64;
    const step = createBeveledKonohaBlockMesh(2.2, stepH, 0.72, p.cobbleStreet, p, {
      bevel: 0.04,
      subtleEdges: true,
      skipArchTrim: true,
    });
    step.position.set(0, 0.46 + stepH * 0.5, 2.55 - s * 0.58);
    monastery.add(step);

    for (const sx of [-1.22, 1.22]) {
      const cheek = createBeveledKonohaBlockMesh(0.28, stepH + 0.32, 0.76, p.stoneDark, p, {
        bevel: 0.03,
        subtleEdges: true,
      });
      cheek.position.set(sx, 0.46 + (stepH + 0.32) * 0.5, 2.55 - s * 0.58);
      monastery.add(cheek);
    }
  }
  addExplode(explodeLayers, monastery, 1.6);
  root.add(monastery);

  // Entry stone paving leading out from bottom steps
  for (let pIdx = 0; pIdx < 3; pIdx++) {
    const paver = createBeveledKonohaBlockMesh(1.9 - pIdx * 0.16, 0.14, 0.72, p.cobbleStreet, p, {
      bevel: 0.03,
      subtleEdges: true,
      skipArchTrim: true,
    });
    paver.position.set((pIdx % 2 === 0 ? 1 : -1) * 0.08, 0.52, 3.28 + pIdx * 0.78);
    root.add(paver);
  }

  // Foreground left & right: Carved multi-part granite shinobi steles, sotoba tablets & stone lanterns
  for (const sx of [-1, 1]) {
    for (let g = 0; g < 3; g++) {
      const gx = sx * (2.35 + g * 1.05);
      const gz = 2.15 + (g % 2) * 1.1;
      const gh = 1.22 + (g % 2) * 0.28;

      const gravePlinth = createBeveledKonohaBlockMesh(0.78, 0.28, 0.62, p.stoneDark, p, {
        bevel: 0.03,
        subtleEdges: true,
      });
      gravePlinth.position.set(gx, 0.62, gz);
      root.add(gravePlinth);

      const graveShaft = createBeveledKonohaDrumMesh(0.22, 0.31, gh, p.stoneLight, p, {
        radialSegments: 4,
        subtleEdges: true,
      });
      graveShaft.rotation.y = Math.PI * 0.25;
      graveShaft.position.set(gx, 0.74 + gh * 0.5, gz);
      root.add(graveShaft);

      const epitaphTablet = createBeveledKonohaBlockMesh(0.22, gh * 0.54, 0.16, p.stoneDark, p, {
        bevel: 0.015,
        noEdges: true,
      });
      epitaphTablet.position.set(gx, 0.78 + gh * 0.5, gz + 0.15);
      root.add(epitaphTablet);

      const graveCap = createBeveledKonohaBlockMesh(0.52, 0.18, 0.44, p.stoneDark, p, {
        bevel: 0.03,
        subtleEdges: true,
      });
      graveCap.position.set(gx, 0.78 + gh + 0.06, gz);
      root.add(graveCap);

      const sotoba = createBeveledKonohaBlockMesh(0.16, gh + 0.55, 0.08, WOOD_LIGHT_MAT, p, {
        bevel: 0.015,
        subtleEdges: true,
      });
      sotoba.position.set(gx + sx * 0.15, 0.74 + (gh + 0.55) * 0.5, gz - 0.18);
      root.add(sotoba);
    }
    const lantern = createKonohaLantern(p);
    lantern.position.set(sx * 1.72, 0.48, 3.45);
    root.add(lantern);

    const cemRock = buildAAARock({
      rx: 0.56,
      ry: 0.42,
      rz: 0.48,
      style: 'granite',
      withMossCap: true,
      seed: sx < 0 ? 257 : 258,
    });
    cemRock.position.set(sx * 4.55, 0.48, 3.85);
    root.add(cemRock);
  }

  const pine = buildAAANiwakiPine({ species: 'kumoPine', scale: 0.85, seed: 251 });
  pine.position.set(-4.15, 0.48, 0.85);
  root.add(pine);

  const grassR = buildAAAGrassCluster(1.3, 'konohaGreen', 259);
  grassR.position.set(4.15, 0.48, 0.95);
  root.add(grassR);

  return { root, explodeLayers, animatedGates: [], animatedBeacons: [] };
}

/**
 * Wilds_69: Rogue-Ninja Fortified Cliff & Cave Hideout (2x2 · H 10.8m)
 */
function buildRogueNinjaStockadeCamp(palettes: NarutoStudioPalettes): BuiltNarutoPiece {
  const p = palettes.konoha;
  const root = new THREE.Group();
  root.name = 'Wilds_69_Rogue_Ninja_Fortified_Cliff_And_Cave_Hideout';
  const explodeLayers: ExplodeLayerEntry[] = [];

  // Elevated diorama platform (matching bottom-right diorama in reference image!)
  const rockBase = createBeveledKonohaBlockMesh(11.2, 1.1, 11.2, p.hokageRock, p, {
    bevel: 0.15,
    cornerRadius: 0.55,
    subtleEdges: true,
  });
  rockBase.position.y = 0.55;
  root.add(rockBase);

  const yardFloor = createBeveledKonohaBlockMesh(10.6, 0.36, 10.6, DIRT_ROAD_MAT, p, {
    bevel: 0.08,
    cornerRadius: 0.45,
    subtleEdges: true,
  });
  yardFloor.position.y = 1.24;
  root.add(yardFloor);

  // Rear-right broad terraced cavern cliff with chiseled boulder jambs, rocky brow & shadowed tunnel
  const caveCrag = makeCliffCrag(p, 3.05, 7.2, 261, true, undefined, undefined, undefined, 0.70);
  caveCrag.position.set(1.85, 1.2, -2.35);
  root.add(caveCrag);

  // Weathered cliff-crown rock outcrop & windswept juniper bush to break up the summit silhouette
  const crownRock = buildAAARock({
    rx: 0.92,
    ry: 0.68,
    rz: 0.84,
    style: 'sandstone',
    withMossCap: true,
    seed: 263,
  });
  crownRock.position.set(1.52, 8.35, -2.55);
  root.add(crownRock);

  const crownScrub = buildAAABush({
    species: 'iwaJuniper',
    radius: 0.64,
    seed: 265,
  });
  crownScrub.position.set(2.38, 8.38, -2.18);
  root.add(crownScrub);

  const caveHollow = createBeveledKonohaBlockMesh(2.45, 2.65, 1.55, p.portalVoid, p, {
    bevel: 0.1,
    cornerRadius: 0.35,
    noEdges: true,
    skipArchTrim: true,
  });
  caveHollow.position.set(1.35, 2.52, -0.82);
  root.add(caveHollow);

  for (const sx of [-1, 1]) {
    const caveJamb = createChiseledRockMesh(p, {
      rx: 0.84,
      ry: 2.95,
      rz: 0.92,
      seed: sx < 0 ? 264 : 266,
      profile: 'buttress',
      mat: p.hokageRock,
      edgeAngle: 38,
      detail: 1,
      name: `Bandit_Cave_Jamb_${sx < 0 ? 'L' : 'R'}`,
    });
    caveJamb.position.set(1.35 + sx * 1.22, 1.3, -0.60);
    caveJamb.rotation.z = -sx * 0.12;
    root.add(caveJamb);
  }

  for (let k = -1; k <= 1; k++) {
    const caveArch = createChiseledRockMesh(p, {
      rx: 0.95,
      ry: 1.02,
      rz: 1.05,
      seed: 268 + k * 3,
      profile: 'archStone',
      mat: p.hokageRock,
      edgeAngle: 38,
      detail: 2,
      name: `Bandit_Cave_Arch_${k + 2}`,
    });
    caveArch.position.set(1.35 + k * 0.88, 3.62 + (1 - Math.abs(k)) * 0.25, -0.52);
    caveArch.rotation.z = -k * 0.22;
    root.add(caveArch);
  }

  // Natural cliff-stone stalactites recessed inside bandit cave mouth + overhanging moss & vines
  for (const [stx, sty, stz, srx, sry, sSeed] of [
    [0.68, 3.56, -0.78, 0.22, 0.56, 271],
    [1.36, 3.68, -0.84, 0.26, 0.68, 273],
    [2.02, 3.54, -0.76, 0.22, 0.52, 275],
  ] as const) {
    const stal = createChiseledRockMesh(p, {
      rx: srx,
      ry: sry,
      rz: srx * 0.9,
      seed: sSeed,
      profile: 'crag',
      topRatio: 0.16,
      mat: p.hokageRock,
      edgeAngle: 36,
      detail: 1,
    });
    stal.rotation.x = Math.PI;
    stal.position.set(stx, sty, stz);
    root.add(stal);
  }

  for (const [bmx, bmy, bmz, bSeed] of [
    [0.75, 4.18, -0.45, 277],
    [1.92, 4.14, -0.48, 279],
  ] as const) {
    const browScrub = buildAAAFoliageTuftCluster({
      species: 'kumoPine',
      rx: 0.72,
      ry: 0.3,
      rz: 0.64,
      seed: bSeed,
      cardsPerPuff: 7,
    });
    browScrub.position.set(bmx, bmy, bmz);
    root.add(browScrub);
  }

  for (const [vx, vy, vz, vLen, vSeed] of [
    [0.36, 3.74, -0.18, 1.25, 281],
    [2.32, 3.72, -0.16, 1.32, 283],
  ] as const) {
    const caveVine = buildAAAHangingVine({
      length: vLen,
      species: 'konohaGreen',
      seed: vSeed,
      thickness: 0.025,
    });
    caveVine.position.set(vx, vy, vz);
    root.add(caveVine);
  }

  // Crimson-trimmed Rogue-Ninja Bandit Field Tent (facing front-right with proud doorway, seam ribs, crimson band & pennant)
  const banditTentGroup = new THREE.Group();
  banditTentGroup.name = 'Bandit_Field_Tent';
  banditTentGroup.position.set(2.98, 1.4, 1.85);
  banditTentGroup.rotation.y = 0.52;

  const tentFloor = createBeveledKonohaDrumMesh(1.06, 1.14, 0.16, p.woodTimber, p, {
    radialSegments: 6,
    subtleEdges: true,
  });
  tentFloor.position.y = 0.08;
  banditTentGroup.add(tentFloor);

  const tent = createKonohaConicalRoof(p, 1.16, 1.98, TENT_CANVAS_MAT, {
    radialSegments: 6,
    withFinial: true,
  });
  tent.position.y = 0.12;
  banditTentGroup.add(tent);

  const banditSkirt = createBeveledKonohaDrumMesh(1.13, 1.22, 0.24, p.vermilionRoof, p, {
    radialSegments: 6,
    subtleEdges: true,
  });
  banditSkirt.position.y = 0.24;
  banditTentGroup.add(banditSkirt);

  // Mid-height crimson trim band & 6 wooden ridge ribs so the tent reads with crisp anime craft
  const midTrimBand = createBeveledKonohaDrumMesh(0.58, 0.68, 0.16, p.vermilionRoof, p, {
    radialSegments: 6,
    subtleEdges: true,
  });
  midTrimBand.position.y = 1.12;
  banditTentGroup.add(midTrimBand);

  for (let r = 0; r < 6; r++) {
    const rAng = (r / 6) * Math.PI * 2 + Math.PI / 6;
    const rib = createBeveledKonohaDrumMesh(0.032, 0.042, 2.02, p.woodTimber, p, {
      radialSegments: 6,
      noEdges: true,
    });
    rib.position.set(Math.sin(rAng) * 0.59, 1.12, Math.cos(rAng) * 0.59);
    rib.rotation.order = 'YXZ';
    rib.rotation.y = rAng;
    rib.rotation.x = -0.52;
    banditTentGroup.add(rib);
  }

  // Proud front-facing sloped doorway recess + rolled timber-tied canvas flaps
  const banditDoorVoid = createBeveledKonohaBlockMesh(0.58, 1.04, 0.24, p.portalVoid, p, {
    bevel: 0.02,
    noEdges: true,
  });
  banditDoorVoid.position.set(0, 0.58, 0.92);
  banditDoorVoid.rotation.x = -0.52;
  banditTentGroup.add(banditDoorVoid);

  for (const fd of [-1, 1]) {
    const bFlap = createBeveledKonohaDrumMesh(0.085, 0.105, 1.06, WOOD_LIGHT_MAT, p, {
      radialSegments: 8,
      subtleEdges: true,
    });
    bFlap.position.set(fd * 0.34, 0.58, 0.96);
    bFlap.rotation.x = -0.52;
    bFlap.rotation.z = fd * -0.1;
    banditTentGroup.add(bFlap);
  }

  const banditPennant = createBeveledKonohaBlockMesh(0.42, 0.16, 0.035, p.vermilionRoof, p, {
    bevel: 0.005,
    noEdges: true,
  });
  banditPennant.position.set(0.22, 2.38, 0);
  banditTentGroup.add(banditPennant);

  root.add(banditTentGroup);

  // Rear-left elevated wooden watchtower with climbing ladder + sharpened timber stockade perimeter + camp yard
  const fortGroup = new THREE.Group();
  fortGroup.name = 'Fortified_Palisade_Watchtower_And_Campfire';
  const animatedHooks: Array<(elapsedSec: number) => void> = [];

  for (const sx of [-3.6, -1.6]) {
    for (const sz of [-3.4, -1.4]) {
      const leg = createBeveledKonohaDrumMesh(0.18, 0.22, 5.8, p.woodTimber, p, {
        radialSegments: 10,
        subtleEdges: true,
      });
      leg.position.set(sx, 4.1, sz);
      fortGroup.add(leg);
    }
  }

  // Diagonal X-bracing on the watchtower bay
  for (const tierY of [2.65, 4.65]) {
    for (const dir of [-1, 1]) {
      const frontBrace = createBeveledKonohaBlockMesh(2.45, 0.12, 0.12, WOOD_LIGHT_MAT, p, {
        bevel: 0.015,
        subtleEdges: true,
      });
      frontBrace.rotation.z = dir * 0.64;
      frontBrace.position.set(-2.6, tierY, -1.4);
      fortGroup.add(frontBrace);
    }
  }

  // Full timber climbing ladder ascending the right flank of the watchtower up to the deck
  for (const lz of [-2.78, -2.02]) {
    const rail = createBeveledKonohaDrumMesh(0.055, 0.06, 4.95, WOOD_LIGHT_MAT, p, {
      radialSegments: 8,
      subtleEdges: true,
    });
    rail.position.set(-1.38, 3.84, lz);
    rail.rotation.z = 0.08;
    fortGroup.add(rail);
  }
  for (let rung = 0; rung < 9; rung++) {
    const ry = 1.72 + rung * 0.52;
    const step = createBeveledKonohaDrumMesh(0.04, 0.04, 0.82, p.woodTimber, p, {
      radialSegments: 6,
      noEdges: true,
    });
    step.rotation.x = Math.PI * 0.5;
    step.position.set(-1.38 - (ry - 3.84) * 0.08, ry, -2.4);
    fortGroup.add(step);
  }

  const towerDeck = createBeveledKonohaBlockMesh(2.6, 0.28, 2.6, WOOD_LIGHT_MAT, p, {
    bevel: 0.04,
    subtleEdges: true,
  });
  towerDeck.position.set(-2.6, 6.2, -2.4);
  fortGroup.add(towerDeck);

  // Watchtower upper parapet railings + hanging corner signal lantern
  for (const sz of [-3.48, -1.32]) {
    const railFB = createBeveledKonohaBlockMesh(2.48, 0.62, 0.14, p.woodTimber, p, {
      bevel: 0.02,
      subtleEdges: true,
    });
    railFB.position.set(-2.6, 6.58, sz);
    fortGroup.add(railFB);
  }
  for (const sx of [-3.68, -1.52]) {
    const railLR = createBeveledKonohaBlockMesh(0.14, 0.62, 2.48, p.woodTimber, p, {
      bevel: 0.02,
      subtleEdges: true,
    });
    railLR.position.set(sx, 6.58, -2.4);
    fortGroup.add(railLR);
  }

  const towerRoof = createKonohaHipRoof(p, 3.1, 3.1, 1.65, p.greenRoof);
  towerRoof.position.set(-2.6, 6.95, -2.4);
  fortGroup.add(towerRoof);

  const towerLanternRod = createBeveledKonohaDrumMesh(0.025, 0.025, 0.36, p.pipeIron, p, {
    radialSegments: 6,
    noEdges: true,
  });
  towerLanternRod.position.set(-1.32, 6.94, -1.16);
  fortGroup.add(towerLanternRod);

  const towerLantern = createBeveledKonohaDrumMesh(0.15, 0.13, 0.32, p.lanternGlow, p, {
    radialSegments: 10,
    noEdges: true,
    name: 'Watchtower_Signal_Lantern',
  });
  towerLantern.position.set(-1.32, 6.66, -1.16);
  fortGroup.add(towerLantern);

  // Helper to place a sharpened log stake with carved spear point
  const addSharpenedStake = (x: number, z: number, height: number, r = 0.17) => {
    const shaftH = height - 0.42;
    const shaft = createBeveledKonohaDrumMesh(r * 0.9, r, shaftH, p.woodTimber, p, {
      radialSegments: 8,
      subtleEdges: true,
    });
    shaft.position.set(x, 1.38 + shaftH * 0.5, z);
    fortGroup.add(shaft);

    const tip = makeKonohaMesh(
      new THREE.LatheGeometry(
        [
          new THREE.Vector2(r * 0.92, -0.24),
          new THREE.Vector2(r * 0.72, -0.06),
          new THREE.Vector2(r * 0.36, 0.11),
          new THREE.Vector2(0, 0.24),
        ],
        8,
      ),
      WOOD_LIGHT_MAT,
      p,
      {
        subtleEdges: true,
      },
    );
    tip.position.set(x, 1.38 + shaftH + 0.22, z);
    fortGroup.add(tip);
  };

  // Dense sharpened timber stockade along front (with fortified gateway gap) & left defensive flank
  const frontStakeXs = [-4.32, -3.76, -3.2, -2.64, -2.08, -1.52, 0.62, 1.18, 1.74, 2.3, 2.86, 3.42, 3.98];
  for (let i = 0; i < frontStakeXs.length; i++) {
    const h = 2.48 + ((i * 7) % 3) * 0.18;
    addSharpenedStake(frontStakeXs[i], 4.28, h, 0.17);
  }

  for (const [rx, rw] of [
    [-2.92, 3.15],
    [2.3, 3.75],
  ] as const) {
    for (const ry of [2.25, 3.12]) {
      const rail = createBeveledKonohaBlockMesh(rw, 0.14, 0.36, WOOD_LIGHT_MAT, p, {
        bevel: 0.02,
        subtleEdges: true,
      });
      rail.position.set(rx, ry, 4.28);
      fortGroup.add(rail);
    }
  }

  // Left-flank sharpened palisade wall tying the stockade back toward the watchtower
  for (let k = 0; k < 8; k++) {
    const sz = 3.68 - k * 0.62;
    addSharpenedStake(-4.36, sz, 2.42 + (k % 2) * 0.2, 0.16);
  }
  for (const ry of [2.22, 3.05]) {
    const sideRail = createBeveledKonohaBlockMesh(0.34, 0.14, 4.75, WOOD_LIGHT_MAT, p, {
      bevel: 0.02,
      subtleEdges: true,
    });
    sideRail.position.set(-4.36, ry, 1.52);
    fortGroup.add(sideRail);
  }

  // Twin fortified timber gateway posts + overhead cross-beam lintel & hanging crimson gate lamp
  for (const gx of [-1.22, 0.34]) {
    addSharpenedStake(gx, 4.28, 3.55, 0.22);
  }
  const gateLintel = createBeveledKonohaBlockMesh(2.25, 0.24, 0.32, p.woodTimber, p, {
    bevel: 0.03,
    subtleEdges: true,
    name: 'Stockade_Gate_Lintel',
  });
  gateLintel.position.set(-0.44, 4.18, 4.28);
  fortGroup.add(gateLintel);

  const gateBannerPlaque = createBeveledKonohaBlockMesh(0.62, 0.44, 0.12, p.vermilionRoof, p, {
    bevel: 0.02,
    subtleEdges: true,
  });
  gateBannerPlaque.position.set(-0.44, 4.22, 4.44);
  fortGroup.add(gateBannerPlaque);

  // Angled sharpened wooden defense spikes (cheval-de-frise) guarding the outer gate flanks
  for (const [dx, dDir] of [
    [-2.45, -1],
    [1.65, 1],
  ] as const) {
    const spikeBeam = createBeveledKonohaDrumMesh(0.09, 0.09, 1.25, p.woodTimber, p, {
      radialSegments: 8,
      subtleEdges: true,
    });
    spikeBeam.rotation.z = Math.PI * 0.5;
    spikeBeam.position.set(dx, 1.66, 4.72);
    fortGroup.add(spikeBeam);

    for (const ox of [-0.36, 0, 0.36]) {
      const spike = makeKonohaMesh(
        new THREE.LatheGeometry(
          [
            new THREE.Vector2(0.08, -0.48),
            new THREE.Vector2(0.068, -0.14),
            new THREE.Vector2(0.036, 0.2),
            new THREE.Vector2(0, 0.48),
          ],
          6,
        ),
        WOOD_LIGHT_MAT,
        p,
        {
          subtleEdges: true,
        },
      );
      spike.position.set(dx + ox, 1.84, 4.86);
      spike.rotation.x = 0.72;
      spike.rotation.z = dDir * -0.14;
      fortGroup.add(spike);
    }
  }

  // Red rogue-ninja bullseye war banners mounted on grounded timber flagpoles (clear of gateway lintel)
  for (const [bx, bz] of [
    [-3.15, 2.85],
    [3.95, 0.18],
  ] as const) {
    const pole = createBeveledKonohaDrumMesh(0.12, 0.14, 3.4, p.woodTimber, p, {
      radialSegments: 10,
      subtleEdges: true,
    });
    pole.position.set(bx, 2.75, bz);
    fortGroup.add(pole);

    const banner = createBeveledKonohaBlockMesh(0.68, 2.1, 0.14, p.vermilionRoof, p, {
      bevel: 0.02,
      subtleEdges: true,
    });
    banner.position.set(bx, 3.4, bz);
    fortGroup.add(banner);

    const bullseye = buildConcentricBullseyeTarget(p, 0.24, 0.2);
    bullseye.position.set(bx, 3.4, bz);
    fortGroup.add(bullseye);
  }

  // Central bandit campfire: chiseled stone ring, charred firewood logs, animated multi-tongue flames & log bench
  const ashBed = createBeveledKonohaDrumMesh(0.62, 0.68, 0.14, CAMP_CHAR_MAT, p, {
    radialSegments: 12,
    noEdges: true,
  });
  ashBed.position.set(-0.45, 1.44, 0.95);
  fortGroup.add(ashBed);

  for (let c = 0; c < 8; c++) {
    const ang = (c / 8) * Math.PI * 2;
    const cobble = createChiseledRockMesh(p, {
      rx: 0.22 + (c % 2) * 0.04,
      ry: 0.2,
      rz: 0.2,
      seed: 390 + c * 5,
      profile: 'boulder',
      mat: c % 2 === 0 ? p.stoneDark : p.hokageRock,
      edgeAngle: 38,
      detail: 1,
    });
    cobble.position.set(-0.45 + Math.cos(ang) * 0.64, 1.44, 0.95 + Math.sin(ang) * 0.64);
    cobble.rotation.y = ang;
    fortGroup.add(cobble);
  }

  for (let l = 0; l < 4; l++) {
    const la = (l / 4) * Math.PI * 2 + 0.35;
    const log = createBeveledKonohaDrumMesh(0.075, 0.09, 0.86, l % 2 === 0 ? CAMP_CHAR_MAT : p.woodTimber, p, {
      radialSegments: 8,
      subtleEdges: true,
    });
    log.position.set(-0.45 + Math.cos(la) * 0.18, 1.58, 0.95 + Math.sin(la) * 0.18);
    log.rotation.y = -la;
    log.rotation.z = 1.15;
    fortGroup.add(log);
  }

  const banditFlames: THREE.Mesh[] = [];
  for (const [fx, fy, fz, fr, fh, mat] of [
    [-0.45, 1.92, 0.95, 0.25, 0.78, p.lanternGlow],
    [-0.32, 1.84, 1.04, 0.18, 0.58, CAMP_EMBER_MAT],
    [-0.56, 1.86, 0.88, 0.19, 0.62, p.vermilionRoof],
  ] as const) {
    const fMesh = makeKonohaMesh(
      new THREE.LatheGeometry(
        [
          new THREE.Vector2(0, -fh * 0.5),
          new THREE.Vector2(fr * 0.78, -fh * 0.32),
          new THREE.Vector2(fr, -fh * 0.08),
          new THREE.Vector2(fr * 0.52, fh * 0.22),
          new THREE.Vector2(0, fh * 0.5),
        ],
        10,
      ),
      mat,
      p,
      { noEdges: true },
    );
    fMesh.position.set(fx, fy, fz);
    fortGroup.add(fMesh);
    banditFlames.push(fMesh);
  }
  const fire = banditFlames[0];

  animatedHooks.push((t) => {
    for (let i = 0; i < banditFlames.length; i++) {
      const s = 1 + Math.sin(t * (7.2 + i * 1.6) + i) * 0.15;
      banditFlames[i].scale.set(1, s, 1);
    }
  });

  // Bandit log bench, stacked loot crates, wooden weapons rack & rocky scrub yard accents
  const banditBench = createBeveledKonohaDrumMesh(0.22, 0.24, 1.48, p.woodTimber, p, {
    radialSegments: 10,
    subtleEdges: true,
  });
  banditBench.rotation.z = Math.PI * 0.5;
  banditBench.rotation.y = -0.32;
  banditBench.position.set(0.85, 1.6, 1.62);
  fortGroup.add(banditBench);

  const campCrate = buildFramedShinobiCrate(p, 0.92, 0.86, 0.92);
  campCrate.position.set(-2.65, 1.84, 1.45);
  campCrate.rotation.y = 0.28;
  fortGroup.add(campCrate);

  const lootCrate2 = buildFramedShinobiCrate(p, 0.72, 0.68, 0.72);
  lootCrate2.position.set(-2.62, 2.58, 1.42);
  lootCrate2.rotation.y = -0.22;
  fortGroup.add(lootCrate2);

  const lootBarrel = createBeveledKonohaDrumMesh(0.34, 0.36, 0.88, p.woodTimber, p, {
    radialSegments: 12,
    subtleEdges: true,
  });
  lootBarrel.position.set(-3.48, 1.84, 2.38);
  fortGroup.add(lootBarrel);

  // Timber shinobi weapons rack holding 3 iron-tipped spears near the cave entrance
  const rackGroup = new THREE.Group();
  rackGroup.position.set(-0.62, 1.42, -1.85);
  rackGroup.rotation.y = 0.25;
  for (const rx of [-0.52, 0.52]) {
    const rackPost = createBeveledKonohaDrumMesh(0.055, 0.065, 1.32, p.woodTimber, p, {
      radialSegments: 8,
      subtleEdges: true,
    });
    rackPost.position.set(rx, 0.66, 0);
    rackGroup.add(rackPost);
  }
  for (const ry of [0.35, 1.05]) {
    const bar = createBeveledKonohaBlockMesh(1.18, 0.08, 0.1, WOOD_LIGHT_MAT, p, {
      bevel: 0.01,
      subtleEdges: true,
    });
    bar.position.set(0, ry, 0);
    rackGroup.add(bar);
  }
  for (const sx of [-0.3, 0, 0.3]) {
    const spearShaft = createBeveledKonohaDrumMesh(0.032, 0.032, 1.72, WOOD_LIGHT_MAT, p, {
      radialSegments: 6,
      noEdges: true,
    });
    spearShaft.position.set(sx, 0.86, 0.06);
    spearShaft.rotation.x = -0.14;
    rackGroup.add(spearShaft);

    const spearTip = makeKonohaMesh(
      new THREE.LatheGeometry(
        [
          new THREE.Vector2(0.034, -0.16),
          new THREE.Vector2(0.075, -0.05),
          new THREE.Vector2(0.048, 0.06),
          new THREE.Vector2(0, 0.16),
        ],
        4,
      ),
      p.pipeIron,
      p,
      {
        noEdges: true,
      },
    );
    spearTip.position.set(sx, 1.82, -0.06);
    spearTip.rotation.x = -0.14;
    rackGroup.add(spearTip);
  }
  fortGroup.add(rackGroup);

  addExplode(explodeLayers, fortGroup, 1.5);
  root.add(fortGroup);

  // Rocky desert/highland boulders, scrub bushes, pebble scree & dry grass tufts around the hideout yard
  for (const [bx, bz, brx, bry, bSeed] of [
    [-3.85, 3.35, 0.66, 0.48, 285],
    [4.42, 3.65, 0.58, 0.44, 287],
  ] as const) {
    const rock = buildAAARock({
      rx: brx,
      ry: bry,
      rz: brx * 0.88,
      style: 'sandstone',
      withMossCap: false,
      seed: bSeed,
    });
    rock.position.set(bx, 1.4, bz);
    root.add(rock);
  }

  for (const [sx, sz, sSeed] of [
    [-3.75, 0.25, 289],
    [4.15, -1.15, 291],
  ] as const) {
    const scrub = buildAAABush({
      species: 'iwaJuniper',
      radius: 0.58,
      seed: sSeed,
      blossoms: 'none',
    });
    scrub.position.set(sx, 1.42, sz);
    root.add(scrub);
  }

  for (const [px, pz, pSeed] of [
    [-0.45, 3.45, 293],
    [2.15, 3.35, 295],
  ] as const) {
    const scree = buildAAAPebbleCluster({
      style: 'sandstone',
      count: 7,
      spread: 0.74,
      scale: 0.92,
      seed: pSeed,
      withGrassWisp: true,
    });
    scree.position.set(px, 1.42, pz);
    root.add(scree);
  }

  for (const [gx, gz, gSeed] of [
    [-2.45, 3.48, 297],
    [1.15, 3.55, 299],
  ] as const) {
    const grass = buildAAAGrassCluster(0.88, 'iwaJuniper', gSeed);
    grass.position.set(gx, 1.42, gz);
    root.add(grass);
  }

  return {
    root,
    explodeLayers,
    animatedGates: [],
    animatedBeacons: [fire, towerLantern],
    animatedHooks,
  };
}

// ============================================================================
// CATEGORY 8 — SMALL SETTLEMENTS (4 NEW PIECES)
// ============================================================================

/**
 * Wilds_70: Small Farming Settlement, Farmhouse & Crop Rows (2x2 · H 7.8m)
 */
function buildTerracedFarmhouseAndCrops(palettes: NarutoStudioPalettes): BuiltNarutoPiece {
  const p = palettes.konoha;
  const root = new THREE.Group();
  root.name = 'Wilds_70_Small_Farming_Settlement_And_Crop_Rows';
  const explodeLayers: ExplodeLayerEntry[] = [];

  const base = createBeveledKonohaBlockMesh(11.2, 0.48, 11.2, p.foliageBright, p, {
    bevel: 0.1,
    cornerRadius: 0.45,
    subtleEdges: true,
  });
  base.position.y = 0.24;
  root.add(base);

  // Left: Traditional timber-and-plaster farmhouse with hipped roof, entrance door & glowing windows
  const farmhouse = new THREE.Group();
  farmhouse.name = 'Country_Timber_Farmhouse';

  const plinth = createBeveledKonohaBlockMesh(4.6, 0.65, 5.8, p.stoneDark, p, {
    bevel: 0.06,
    subtleEdges: true,
  });
  plinth.position.set(-2.55, 0.72, -0.45);
  farmhouse.add(plinth);

  const walls = createBeveledKonohaBlockMesh(4.2, 3.25, 5.4, p.plasterWall, p, {
    bevel: 0.07,
    subtleEdges: true,
  });
  walls.position.set(-2.55, 2.6, -0.45);
  farmhouse.add(walls);

  const farmDoor = createBeveledKonohaBlockMesh(0.28, 2.05, 1.15, p.woodTimber, p, {
    bevel: 0.03,
    subtleEdges: true,
  });
  farmDoor.position.set(-0.42, 2.0, -0.45);
  farmhouse.add(farmDoor);

  for (const wz of [-2.15, 1.25]) {
    const winFrame = createBeveledKonohaBlockMesh(0.26, 0.92, 0.88, p.woodTimber, p, {
      bevel: 0.03,
      subtleEdges: true,
    });
    winFrame.position.set(-0.42, 2.55, wz);
    farmhouse.add(winFrame);

    const winGlow = createBeveledKonohaBlockMesh(0.3, 0.62, 0.58, p.lanternGlow, p, {
      bevel: 0.015,
      noEdges: true,
    });
    winGlow.position.set(-0.41, 2.55, wz);
    farmhouse.add(winGlow);
  }

  const roof = createKonohaHipRoof(p, 5.1, 6.3, 2.25, p.woodTimber);
  roof.position.set(-2.55, 4.22, -0.45);
  farmhouse.add(roof);
  addExplode(explodeLayers, farmhouse, 1.4);
  root.add(farmhouse);

  // Right: Fenced vegetable crop rows & fruit tree (matching reference image crop plot!)
  const cropPlot = new THREE.Group();
  cropPlot.name = 'Fenced_Vegetable_Crop_Rows';

  for (let row = -2; row <= 2; row++) {
    const furrow = createBeveledKonohaBlockMesh(3.8, 0.34, 0.62, DIRT_ROAD_MAT, p, {
      bevel: 0.05,
      subtleEdges: true,
    });
    furrow.position.set(2.45, 0.58, row * 1.15);
    cropPlot.add(furrow);

    for (let c = -1; c <= 1; c++) {
      const cropPlant = buildAAABush({
        species: 'konohaGreen',
        radius: 0.36,
        seed: 270 + row * 3 + c,
        blossoms: row % 2 === 0 ? 'berries' : 'cream',
      });
      cropPlant.position.set(2.45 + c * 1.15, 0.72, row * 1.15);
      cropPlot.add(cropPlant);
    }
  }

  // Timber post-and-rail fence enclosing the crop plot perimeter
  for (const fz of [-3.35, 3.35]) {
    for (let pIdx = 0; pIdx < 4; pIdx++) {
      const post = createBeveledKonohaDrumMesh(0.11, 0.13, 1.05, p.woodTimber, p, {
        radialSegments: 10,
        subtleEdges: true,
      });
      post.position.set(0.35 + pIdx * 1.4, 0.9, fz);
      cropPlot.add(post);
    }
    for (const ry of [0.72, 1.12]) {
      const rail = createBeveledKonohaBlockMesh(4.4, 0.12, 0.14, WOOD_LIGHT_MAT, p, {
        bevel: 0.02,
        subtleEdges: true,
      });
      rail.position.set(2.45, ry, fz);
      cropPlot.add(rail);
    }
  }
  for (let pIdx = 1; pIdx <= 2; pIdx++) {
    const sidePost = createBeveledKonohaDrumMesh(0.11, 0.13, 1.05, p.woodTimber, p, {
      radialSegments: 10,
      subtleEdges: true,
    });
    sidePost.position.set(4.55, 0.9, -3.35 + pIdx * 2.23);
    cropPlot.add(sidePost);
  }
  for (const ry of [0.72, 1.12]) {
    const sideRail = createBeveledKonohaBlockMesh(0.14, 0.12, 6.8, WOOD_LIGHT_MAT, p, {
      bevel: 0.02,
      subtleEdges: true,
    });
    sideRail.position.set(4.55, ry, 0);
    cropPlot.add(sideRail);
  }

  const harvestCrate = buildFramedShinobiCrate(p, 0.86, 0.78, 0.86);
  harvestCrate.position.set(0.15, 0.82, 3.85);
  harvestCrate.rotation.y = 0.22;
  cropPlot.add(harvestCrate);

  const fruitTree = buildAAABroadleafTree({ species: 'konohaGreen', radius: 1.25, height: 4.4, seed: 279 });
  fruitTree.position.set(3.65, 0.45, -3.55);
  cropPlot.add(fruitTree);

  root.add(cropPlot);

  return { root, explodeLayers, animatedGates: [], animatedBeacons: [] };
}

/**
 * Wilds_71: Two-Story Settlement Inn, Balcony & Skybridge (2x1 · H 9.4m)
 */
function buildMinorVillageTwoStoryInnAndShop(palettes: NarutoStudioPalettes): BuiltNarutoPiece {
  const p = palettes.konoha;
  const root = new THREE.Group();
  root.name = 'Wilds_71_Minor_Village_Two_Story_Inn_And_Skybridge';
  const explodeLayers: ExplodeLayerEntry[] = [];

  const base = createBeveledKonohaBlockMesh(11.2, 0.46, 5.4, p.stoneLight, p, {
    bevel: 0.08,
    cornerRadius: 0.38,
    subtleEdges: true,
  });
  base.position.y = 0.23;
  root.add(base);

  const group = new THREE.Group();
  group.name = 'Two_Story_Inn_Shop_And_Skybridge';

  // Left: Two-story minor-village inn with half-timbered framing, porch canopy, open balcony balustrade & framed shoji windows
  const innPlinth = createBeveledKonohaBlockMesh(4.45, 0.42, 3.85, p.stoneDark, p, {
    bevel: 0.05,
    subtleEdges: true,
    skipArchTrim: true,
  });
  innPlinth.position.set(-2.65, 0.62, -0.15);
  group.add(innPlinth);

  const innFloor1 = createBeveledKonohaBlockMesh(4.2, 2.95, 3.6, p.plasterWall, p, {
    bevel: 0.06,
    subtleEdges: true,
  });
  innFloor1.position.set(-2.65, 2.02, -0.15);
  group.add(innFloor1);

  for (const cx of [-4.68, -0.62]) {
    for (const cz of [-1.88, 1.58]) {
      const post1 = createBeveledKonohaBlockMesh(0.22, 3.02, 0.22, p.woodTimber, p, {
        bevel: 0.025,
        noEdges: true,
      });
      post1.position.set(cx, 2.02, cz);
      group.add(post1);
    }
  }

  const innStep = createBeveledKonohaBlockMesh(1.62, 0.26, 0.52, p.cobbleStreet, p, {
    bevel: 0.03,
    subtleEdges: true,
    skipArchTrim: true,
  });
  innStep.position.set(-2.65, 0.56, 1.92);
  group.add(innStep);

  const innDoorFrame = createBeveledKonohaBlockMesh(1.32, 2.08, 0.26, p.woodTimber, p, {
    bevel: 0.03,
    subtleEdges: true,
  });
  innDoorFrame.position.set(-2.65, 1.68, 1.66);
  group.add(innDoorFrame);

  const innDoorLeaf = createBeveledKonohaBlockMesh(1.06, 1.88, 0.28, WOOD_LIGHT_MAT, p, {
    bevel: 0.02,
    noEdges: true,
  });
  innDoorLeaf.position.set(-2.65, 1.62, 1.68);
  group.add(innDoorLeaf);

  const innDoorMullion = createBeveledKonohaBlockMesh(0.08, 1.88, 0.31, p.woodTimber, p, {
    bevel: 0.01,
    noEdges: true,
  });
  innDoorMullion.position.set(-2.65, 1.62, 1.7);
  group.add(innDoorMullion);

  // Sloped timber entrance canopy over inn door + corbel brackets + warm hanging lantern
  const innAwning = createBeveledKonohaBlockMesh(1.78, 0.14, 0.82, p.blueRoof, p, {
    bevel: 0.025,
    subtleEdges: true,
    skipArchTrim: true,
  });
  innAwning.position.set(-2.65, 2.86, 1.96);
  innAwning.rotation.x = 0.24;
  group.add(innAwning);

  for (const bx of [-3.35, -1.95]) {
    const brace = createBeveledKonohaBlockMesh(0.12, 0.52, 0.12, p.woodTimber, p, {
      bevel: 0.015,
      noEdges: true,
    });
    brace.position.set(bx, 2.64, 1.82);
    brace.rotation.x = 0.72;
    group.add(brace);
  }

  const innLanternBody = createBeveledKonohaDrumMesh(0.16, 0.16, 0.34, p.lanternGlow, p, {
    radialSegments: 10,
    noEdges: true,
  });
  innLanternBody.position.set(-1.95, 2.52, 2.15);
  group.add(innLanternBody);

  const innLanternCap = createBeveledKonohaDrumMesh(0.18, 0.18, 0.08, p.woodTimber, p, {
    radialSegments: 10,
    noEdges: true,
  });
  innLanternCap.position.set(-1.95, 2.71, 2.15);
  group.add(innLanternCap);

  for (const wx of [-3.92, -1.38]) {
    const win1 = buildFramedShojiWindow(p, 0.82, 0.92, 0.24);
    win1.group.position.set(wx, 2.12, 1.64);
    group.add(win1.group);
  }

  // Cantilevered wooden balcony with diagonal timber corbels & open post-and-rail balustrade on 3 sides
  const balcony = createBeveledKonohaBlockMesh(4.84, 0.3, 4.38, p.woodTimber, p, {
    bevel: 0.04,
    subtleEdges: true,
  });
  balcony.position.set(-2.65, 3.55, 0.08);
  group.add(balcony);

  for (const cx of [-4.55, -3.28, -2.02, -0.75]) {
    const corbel = createBeveledKonohaBlockMesh(0.16, 0.66, 0.16, p.woodTimber, p, {
      bevel: 0.02,
      noEdges: true,
    });
    corbel.position.set(cx, 3.24, 1.85);
    corbel.rotation.x = 0.72;
    group.add(corbel);
  }

  const balconyFrontRail = buildOpenTimberBalustrade(p, 4.74, 0.72, 6, p.woodTimber);
  balconyFrontRail.position.set(-2.65, 3.66, 2.16);
  group.add(balconyFrontRail);

  for (const sx of [-4.96, -0.34]) {
    const sideRail = buildOpenTimberBalustrade(p, 1.72, 0.72, 3, p.woodTimber);
    sideRail.position.set(sx, 3.66, 1.36);
    sideRail.rotation.y = Math.PI * 0.5;
    group.add(sideRail);
  }

  const innFloor2 = createBeveledKonohaBlockMesh(3.8, 2.75, 3.2, p.plasterWall, p, {
    bevel: 0.06,
    subtleEdges: true,
  });
  innFloor2.position.set(-2.65, 5.05, -0.15);
  group.add(innFloor2);

  for (const cx of [-4.48, -0.82]) {
    for (const cz of [-1.68, 1.38]) {
      const post2 = createBeveledKonohaBlockMesh(0.2, 2.78, 0.2, p.woodTimber, p, {
        bevel: 0.02,
        noEdges: true,
      });
      post2.position.set(cx, 5.05, cz);
      group.add(post2);
    }
  }

  for (const wx of [-3.68, -1.62]) {
    const upperWin = buildFramedShojiWindow(p, 0.82, 0.92, 0.24);
    upperWin.group.position.set(wx, 5.05, 1.43);
    group.add(upperWin.group);
  }

  const balconyDoor = buildFramedShojiWindow(p, 0.74, 1.52, 0.22);
  balconyDoor.group.position.set(-2.65, 4.75, 1.43);
  group.add(balconyDoor.group);

  const innRoof = createKonohaHipRoof(p, 4.72, 4.12, 2.1, p.blueRoof);
  innRoof.position.set(-2.65, 6.42, -0.15);
  group.add(innRoof);

  // Right: Minor-village ramen/merchant shop with framed storefront, 3-panel hanging noren, pitched awning & counter props
  const shopFloor1 = createBeveledKonohaBlockMesh(3.6, 2.95, 3.4, p.stoneDark, p, {
    bevel: 0.06,
    subtleEdges: true,
  });
  shopFloor1.position.set(2.85, 1.88, -0.15);
  group.add(shopFloor1);

  for (const sx of [1.14, 4.56]) {
    const shopPost = createBeveledKonohaBlockMesh(0.22, 2.98, 0.22, p.woodTimber, p, {
      bevel: 0.025,
      noEdges: true,
    });
    shopPost.position.set(sx, 1.9, 1.54);
    group.add(shopPost);
  }

  const shopHeader = createBeveledKonohaBlockMesh(3.74, 0.26, 0.34, p.woodTimber, p, {
    bevel: 0.03,
    subtleEdges: true,
  });
  shopHeader.position.set(2.85, 3.24, 1.54);
  group.add(shopHeader);

  const shopRecess = createBeveledKonohaBlockMesh(2.58, 2.02, 0.16, p.plasterWall, p, {
    bevel: 0.02,
    noEdges: true,
  });
  shopRecess.position.set(2.85, 1.88, 1.52);
  group.add(shopRecess);

  const shopGlowBack = createBeveledKonohaBlockMesh(2.26, 1.42, 0.14, p.lanternGlow, p, {
    bevel: 0.015,
    noEdges: true,
  });
  shopGlowBack.position.set(2.85, 1.98, 1.58);
  group.add(shopGlowBack);

  // Wood-framed serving counter + overhanging top slab + ceramic bowls & stools
  const shopCounter = createBeveledKonohaBlockMesh(2.48, 0.86, 0.56, WOOD_LIGHT_MAT, p, {
    bevel: 0.035,
    subtleEdges: true,
  });
  shopCounter.position.set(2.85, 0.88, 1.72);
  group.add(shopCounter);

  const counterTop = createBeveledKonohaBlockMesh(2.68, 0.12, 0.72, p.woodTimber, p, {
    bevel: 0.02,
    noEdges: true,
  });
  counterTop.position.set(2.85, 1.35, 1.76);
  group.add(counterTop);

  for (const bx of [2.28, 3.18]) {
    const bowl = createBeveledKonohaDrumMesh(0.16, 0.11, 0.14, p.plasterWall, p, {
      radialSegments: 10,
      noEdges: true,
    });
    bowl.position.set(bx, 1.46, 1.78);
    group.add(bowl);
  }
  const teaJar = createBeveledKonohaDrumMesh(0.12, 0.15, 0.26, p.vermilionRoof, p, {
    radialSegments: 10,
    noEdges: true,
  });
  teaJar.position.set(3.66, 1.52, 1.74);
  group.add(teaJar);

  for (const sx of [2.22, 3.48]) {
    const stoolLeg = createBeveledKonohaDrumMesh(0.13, 0.16, 0.44, p.woodTimber, p, {
      radialSegments: 8,
      noEdges: true,
    });
    stoolLeg.position.set(sx, 0.66, 2.34);
    group.add(stoolLeg);

    const stoolSeat = createBeveledKonohaDrumMesh(0.22, 0.22, 0.09, WOOD_LIGHT_MAT, p, {
      radialSegments: 10,
      noEdges: true,
    });
    stoolSeat.position.set(sx, 0.91, 2.34);
    group.add(stoolSeat);
  }

  // Pitched timber storefront awning + bamboo pole + 3 distinct hanging red noren panels + shop lantern
  const shopAwning = createBeveledKonohaBlockMesh(3.45, 0.16, 1.12, p.vermilionRoof, p, {
    bevel: 0.03,
    subtleEdges: true,
    skipArchTrim: true,
  });
  shopAwning.position.set(2.85, 3.06, 1.98);
  shopAwning.rotation.x = 0.26;
  group.add(shopAwning);

  for (const bx of [1.45, 4.25]) {
    const awningBracket = createBeveledKonohaBlockMesh(0.13, 0.68, 0.13, p.woodTimber, p, {
      bevel: 0.015,
      noEdges: true,
    });
    awningBracket.position.set(bx, 2.8, 1.84);
    awningBracket.rotation.x = 0.72;
    group.add(awningBracket);
  }

  const norenPole = createBeveledKonohaDrumMesh(0.055, 0.055, 2.45, WOOD_LIGHT_MAT, p, {
    radialSegments: 8,
    noEdges: true,
  });
  norenPole.rotation.z = Math.PI * 0.5;
  norenPole.position.set(2.85, 2.74, 1.88);
  group.add(norenPole);

  for (const nx of [2.15, 2.85, 3.55]) {
    const norenPanel = createBeveledKonohaBlockMesh(0.58, 0.64, 0.08, p.vermilionRoof, p, {
      bevel: 0.015,
      noEdges: true,
    });
    norenPanel.position.set(nx, 2.42, 1.88);
    group.add(norenPanel);
  }

  const shopLantern = createBeveledKonohaDrumMesh(0.18, 0.18, 0.38, p.lanternGlow, p, {
    radialSegments: 10,
    noEdges: true,
  });
  shopLantern.position.set(4.28, 2.66, 2.26);
  group.add(shopLantern);

  const shopLanternCap = createBeveledKonohaDrumMesh(0.2, 0.2, 0.09, p.woodTimber, p, {
    radialSegments: 10,
    noEdges: true,
  });
  shopLanternCap.position.set(4.28, 2.88, 2.26);
  group.add(shopLanternCap);

  const shopFloor2 = createBeveledKonohaBlockMesh(3.4, 2.45, 3.1, p.plasterWall, p, {
    bevel: 0.06,
    subtleEdges: true,
  });
  shopFloor2.position.set(2.85, 4.52, -0.15);
  group.add(shopFloor2);

  for (const sx of [1.22, 4.48]) {
    for (const sz of [-1.62, 1.32]) {
      const sPost2 = createBeveledKonohaBlockMesh(0.2, 2.48, 0.2, p.woodTimber, p, {
        bevel: 0.02,
        noEdges: true,
      });
      sPost2.position.set(sx, 4.52, sz);
      group.add(sPost2);
    }
  }

  const shopUpperWin = buildFramedShojiWindow(p, 1.06, 0.92, 0.24);
  shopUpperWin.group.position.set(2.85, 4.56, 1.39);
  group.add(shopUpperWin.group);

  const shopRoof = createKonohaHipRoof(p, 4.24, 3.84, 1.85, p.vermilionRoof);
  shopRoof.position.set(2.85, 5.74, -0.15);
  group.add(shopRoof);

  // Overhead wooden skybridge between buildings with diagonal knee braces, open balustrades & hanging lantern beam
  const skybridge = createBeveledKonohaBlockMesh(2.65, 0.34, 1.56, WOOD_LIGHT_MAT, p, {
    bevel: 0.04,
    subtleEdges: true,
  });
  skybridge.position.set(0.2, 3.62, -0.15);
  group.add(skybridge);

  for (const [bx, rz] of [
    [-0.58, 0.72],
    [0.98, -0.72],
  ] as const) {
    for (const bz of [-0.66, 0.36]) {
      const kneeBrace = createBeveledKonohaBlockMesh(0.16, 0.98, 0.16, p.woodTimber, p, {
        bevel: 0.02,
        noEdges: true,
      });
      kneeBrace.position.set(bx, 3.16, bz);
      kneeBrace.rotation.z = rz;
      group.add(kneeBrace);
    }
  }

  for (const sz of [-0.84, 0.54]) {
    const bridgeRail = buildOpenTimberBalustrade(p, 2.52, 0.78, 4, p.woodTimber);
    bridgeRail.position.set(0.2, 3.74, sz);
    group.add(bridgeRail);
  }

  for (const bz of [-0.84, 0.54]) {
    const archPost = createBeveledKonohaBlockMesh(0.14, 1.38, 0.14, p.woodTimber, p, {
      bevel: 0.015,
      noEdges: true,
    });
    archPost.position.set(0.2, 4.45, bz);
    group.add(archPost);
  }
  const bridgeOverheadBeam = createBeveledKonohaBlockMesh(0.18, 0.16, 1.62, p.woodTimber, p, {
    bevel: 0.02,
    noEdges: true,
  });
  bridgeOverheadBeam.position.set(0.2, 5.14, -0.15);
  group.add(bridgeOverheadBeam);

  const bridgeLantern = createBeveledKonohaDrumMesh(0.15, 0.15, 0.3, p.lanternGlow, p, {
    radialSegments: 10,
    noEdges: true,
  });
  bridgeLantern.position.set(0.2, 4.92, -0.15);
  group.add(bridgeLantern);

  const shopCrate = buildFramedShinobiCrate(p, 0.84, 0.78, 0.84);
  shopCrate.position.set(0.45, 0.82, 1.55);
  shopCrate.rotation.y = -0.22;
  group.add(shopCrate);

  addExplode(explodeLayers, group, 1.5);
  root.add(group);

  return { root, explodeLayers, animatedGates: [], animatedBeacons: [] };
}

/**
 * Wilds_72: Settlement Administrative Hall, Dojo & Guardhouse (2x1 · H 9.6m)
 */
function buildMinorVillageAdminAndGuardhouse(palettes: NarutoStudioPalettes): BuiltNarutoPiece {
  const p = palettes.konoha;
  const root = new THREE.Group();
  root.name = 'Wilds_72_Settlement_Admin_Hall_And_Guardhouse';
  const explodeLayers: ExplodeLayerEntry[] = [];

  const base = createBeveledKonohaBlockMesh(11.2, 0.48, 5.4, p.stoneLight, p, {
    bevel: 0.08,
    cornerRadius: 0.38,
    subtleEdges: true,
  });
  base.position.y = 0.24;
  root.add(base);

  const group = new THREE.Group();
  group.name = 'Minor_Village_Admin_Dojo_And_Guardhouse';

  // Left: Administrative hall & training dojo with stone steps, entry porch canopy, shuttered shoji windows & pillared rooftop lookout pavilion
  const adminPlinth = createBeveledKonohaBlockMesh(5.2, 0.75, 4.1, p.stoneDark, p, {
    bevel: 0.06,
    subtleEdges: true,
  });
  adminPlinth.position.set(-2.15, 0.78, -0.15);
  group.add(adminPlinth);

  for (let s = 0; s < 2; s++) {
    const step = createBeveledKonohaBlockMesh(2.05 - s * 0.12, 0.34, 0.46, p.cobbleStreet, p, {
      bevel: 0.03,
      subtleEdges: true,
      skipArchTrim: true,
    });
    step.position.set(-2.15, 0.56 + (1 - s) * 0.28, 2.02 + s * 0.34);
    group.add(step);
  }

  const adminBody = createBeveledKonohaBlockMesh(4.8, 3.6, 3.6, p.plasterWall, p, {
    bevel: 0.07,
    subtleEdges: true,
  });
  adminBody.position.set(-2.15, 2.88, -0.15);
  group.add(adminBody);

  for (const cx of [-4.48, 0.18]) {
    for (const cz of [-1.88, 1.58]) {
      const col = createBeveledKonohaBlockMesh(0.24, 3.66, 0.24, p.woodTimber, p, {
        bevel: 0.025,
        noEdges: true,
      });
      col.position.set(cx, 2.88, cz);
      group.add(col);
    }
  }

  const adminDoorFrame = createBeveledKonohaBlockMesh(1.48, 2.18, 0.28, p.woodTimber, p, {
    bevel: 0.03,
    subtleEdges: true,
  });
  adminDoorFrame.position.set(-2.15, 2.22, 1.66);
  group.add(adminDoorFrame);

  const adminDoorLeaf = createBeveledKonohaBlockMesh(1.22, 1.98, 0.3, WOOD_LIGHT_MAT, p, {
    bevel: 0.02,
    noEdges: true,
  });
  adminDoorLeaf.position.set(-2.15, 2.16, 1.68);
  group.add(adminDoorLeaf);

  const doorCenterBar = createBeveledKonohaBlockMesh(0.08, 1.98, 0.33, p.woodTimber, p, {
    bevel: 0.01,
    noEdges: true,
  });
  doorCenterBar.position.set(-2.15, 2.16, 1.7);
  group.add(doorCenterBar);

  // Entry porch canopy + support posts + crest plaque over door
  const porchCanopy = createBeveledKonohaBlockMesh(2.22, 0.18, 0.92, p.greenRoof, p, {
    bevel: 0.03,
    subtleEdges: true,
    skipArchTrim: true,
  });
  porchCanopy.position.set(-2.15, 3.48, 2.02);
  porchCanopy.rotation.x = 0.22;
  group.add(porchCanopy);

  for (const px of [-3.06, -1.24]) {
    const porchPost = createBeveledKonohaDrumMesh(0.1, 0.12, 2.26, p.woodTimber, p, {
      radialSegments: 10,
      noEdges: true,
    });
    porchPost.position.set(px, 2.26, 2.12);
    group.add(porchPost);
  }

  const crestPlaque = createBeveledKonohaBlockMesh(0.86, 0.44, 0.14, p.vermilionRoof, p, {
    bevel: 0.02,
    noEdges: true,
  });
  crestPlaque.position.set(-2.15, 3.92, 1.74);
  group.add(crestPlaque);

  // Framed shoji windows with flanking dark timber shutters
  for (const wx of [-3.58, -0.72]) {
    const shoji = buildFramedShojiWindow(p, 0.88, 1.06, 0.24);
    shoji.group.position.set(wx, 2.95, 1.65);
    group.add(shoji.group);

    for (const side of [-1, 1]) {
      const shutter = createBeveledKonohaBlockMesh(0.24, 1.04, 0.12, p.woodTimber, p, {
        bevel: 0.015,
        noEdges: true,
      });
      shutter.position.set(wx + side * 0.56, 2.95, 1.7);
      group.add(shutter);
    }
  }

  const adminRoof = createKonohaHipRoof(p, 5.6, 4.4, 2.15, p.greenRoof);
  adminRoof.position.set(-2.15, 4.68, -0.15);
  group.add(adminRoof);

  // Pillared rooftop lookout pavilion replacing the solid brown cupola slab
  const cupolaDeck = createBeveledKonohaBlockMesh(2.56, 0.28, 2.26, p.woodTimber, p, {
    bevel: 0.04,
    subtleEdges: true,
  });
  cupolaDeck.position.set(-2.15, 5.96, -0.15);
  group.add(cupolaDeck);

  const cupolaCore = createBeveledKonohaBlockMesh(1.66, 0.94, 1.44, p.plasterWall, p, {
    bevel: 0.04,
    subtleEdges: true,
  });
  cupolaCore.position.set(-2.15, 6.52, -0.15);
  group.add(cupolaCore);

  for (const cz of [0.58, -0.88]) {
    const cupolaWin = buildFramedShojiWindow(p, 0.78, 0.56, 0.2);
    cupolaWin.group.position.set(-2.15, 6.54, cz);
    if (cz < 0) cupolaWin.group.rotation.y = Math.PI;
    group.add(cupolaWin.group);
  }

  for (const sx of [-3.28, -1.02]) {
    for (const sz of [-1.14, 0.84]) {
      const cupolaPost = createBeveledKonohaBlockMesh(0.16, 1.02, 0.16, p.woodTimber, p, {
        bevel: 0.02,
        noEdges: true,
      });
      cupolaPost.position.set(sx, 6.52, sz);
      group.add(cupolaPost);
    }
  }

  for (const sz of [0.88, -1.18]) {
    const cRail = buildOpenTimberBalustrade(p, 2.38, 0.5, 4, p.woodTimber);
    cRail.position.set(-2.15, 6.06, sz);
    group.add(cRail);
  }
  for (const sx of [-3.32, -0.98]) {
    const cSideRail = buildOpenTimberBalustrade(p, 2.08, 0.5, 3, p.woodTimber);
    cSideRail.position.set(sx, 6.06, -0.15);
    cSideRail.rotation.y = Math.PI * 0.5;
    group.add(cSideRail);
  }

  const cupolaRoof = createKonohaHipRoof(p, 2.96, 2.66, 1.35, p.greenRoof);
  cupolaRoof.position.set(-2.15, 6.96, -0.15);
  group.add(cupolaRoof);

  // Right: Stone-and-timber Guardhouse with battered plinth, stone belt molding, framed watch windows & eave brackets
  const guardPlinth = createBeveledKonohaBlockMesh(3.16, 0.84, 3.16, p.hokageRock, p, {
    bevel: 0.07,
    subtleEdges: true,
    skipArchTrim: true,
  });
  guardPlinth.position.set(3.1, 0.84, -0.15);
  group.add(guardPlinth);

  const guardTower = createBeveledKonohaBlockMesh(2.8, 4.6, 2.8, p.stoneDark, p, {
    bevel: 0.08,
    subtleEdges: true,
  });
  guardTower.position.set(3.1, 2.7, -0.15);
  group.add(guardTower);

  const guardBelt = createBeveledKonohaBlockMesh(3.04, 0.24, 3.04, p.stoneLight, p, {
    bevel: 0.04,
    subtleEdges: true,
    skipArchTrim: true,
  });
  guardBelt.position.set(3.1, 2.98, -0.15);
  group.add(guardBelt);

  const guardDoor = createBeveledKonohaBlockMesh(1.08, 1.95, 0.28, p.woodTimber, p, {
    bevel: 0.03,
    subtleEdges: true,
  });
  guardDoor.position.set(3.1, 1.48, 1.26);
  group.add(guardDoor);

  const guardDoorHood = createBeveledKonohaBlockMesh(1.42, 0.14, 0.56, p.woodTimber, p, {
    bevel: 0.02,
    noEdges: true,
  });
  guardDoorHood.position.set(3.1, 2.58, 1.46);
  guardDoorHood.rotation.x = 0.25;
  group.add(guardDoorHood);

  const guardFrontWin = buildFramedShojiWindow(p, 1.12, 0.64, 0.24);
  guardFrontWin.group.position.set(3.1, 3.85, 1.26);
  group.add(guardFrontWin.group);

  for (const [gx, ry] of [
    [1.72, -Math.PI * 0.5],
    [4.48, Math.PI * 0.5],
  ] as const) {
    const sideWatchWin = buildFramedShojiWindow(p, 0.88, 0.58, 0.22);
    sideWatchWin.group.position.set(gx, 3.85, -0.15);
    sideWatchWin.group.rotation.y = ry;
    group.add(sideWatchWin.group);
  }

  for (const sx of [2.1, 4.1]) {
    for (const sz of [-1.15, 0.85]) {
      const eaveBracket = createBeveledKonohaBlockMesh(0.16, 0.56, 0.16, p.woodTimber, p, {
        bevel: 0.02,
        noEdges: true,
      });
      eaveBracket.position.set(sx, 4.72, sz + (sz > 0 ? 0.32 : -0.32));
      eaveBracket.rotation.x = sz > 0 ? 0.65 : -0.65;
      group.add(eaveBracket);
    }
  }

  const guardRoof = createKonohaHipRoof(p, 3.45, 3.45, 1.85, p.woodTimber);
  guardRoof.position.set(3.1, 5.0, -0.15);
  group.add(guardRoof);

  // Freestanding courtyard flagstaff banner (moved out of the cramped gap between buildings!)
  const bannerBase = createBeveledKonohaDrumMesh(0.32, 0.42, 0.34, p.stoneDark, p, {
    radialSegments: 10,
    subtleEdges: true,
  });
  bannerBase.position.set(0.95, 0.62, 1.88);
  group.add(bannerBase);

  const bannerPole = createBeveledKonohaDrumMesh(0.08, 0.1, 3.85, p.woodTimber, p, {
    radialSegments: 8,
    subtleEdges: true,
  });
  bannerPole.position.set(0.95, 2.55, 1.88);
  group.add(bannerPole);

  const bannerFinial = createBeveledKonohaDrumMesh(0.11, 0.14, 0.22, GOLD_ROPE_MAT, p, {
    radialSegments: 10,
    noEdges: true,
  });
  bannerFinial.position.set(0.95, 4.55, 1.88);
  group.add(bannerFinial);

  const bannerCrossbar = createBeveledKonohaDrumMesh(0.055, 0.055, 0.96, p.woodTimber, p, {
    radialSegments: 8,
    noEdges: true,
  });
  bannerCrossbar.rotation.z = Math.PI * 0.5;
  bannerCrossbar.position.set(0.95, 4.22, 1.88);
  group.add(bannerCrossbar);

  const guardBanner = createBeveledKonohaBlockMesh(0.72, 1.75, 0.09, p.vermilionRoof, p, {
    bevel: 0.015,
    subtleEdges: true,
  });
  guardBanner.position.set(0.95, 3.3, 1.88);
  group.add(guardBanner);

  const bannerTrim = createBeveledKonohaBlockMesh(0.76, 0.14, 0.11, GOLD_ROPE_MAT, p, {
    bevel: 0.015,
    noEdges: true,
  });
  bannerTrim.position.set(0.95, 2.46, 1.88);
  group.add(bannerTrim);

  const bannerCrest = createBeveledKonohaDrumMesh(0.18, 0.18, 0.12, GOLD_ROPE_MAT, p, {
    radialSegments: 12,
    noEdges: true,
  });
  bannerCrest.rotation.x = Math.PI * 0.5;
  bannerCrest.position.set(0.95, 3.55, 1.88);
  group.add(bannerCrest);

  const courtyardLanternPost = createBeveledKonohaDrumMesh(0.14, 0.2, 1.38, p.stoneDark, p, {
    radialSegments: 10,
    subtleEdges: true,
  });
  courtyardLanternPost.position.set(-4.65, 1.12, 1.98);
  group.add(courtyardLanternPost);

  const courtyardLantern = createKonohaLantern(p, 1.15);
  courtyardLantern.position.set(-4.65, 1.94, 1.98);
  group.add(courtyardLantern);

  const guardCrate = buildFramedShinobiCrate(p, 0.78, 0.72, 0.78);
  guardCrate.position.set(4.65, 0.8, 1.72);
  guardCrate.rotation.y = 0.25;
  group.add(guardCrate);

  addExplode(explodeLayers, group, 1.5);
  root.add(group);

  return { root, explodeLayers, animatedGates: [], animatedBeacons: [] };
}

/**
 * Wilds_73: Modular Settlement Walls, Roofs, Doors & Storehouse (2x1 · H 7.2m)
 */
function buildModularWallsRoofsAndBalconiesKit(palettes: NarutoStudioPalettes): BuiltNarutoPiece {
  const p = palettes.konoha;
  const root = new THREE.Group();
  root.name = 'Wilds_73_Modular_Settlement_Storehouse_And_Walls_Kit';
  const explodeLayers: ExplodeLayerEntry[] = [];

  const base = createBeveledKonohaBlockMesh(11.2, 0.46, 5.4, p.stoneLight, p, {
    bevel: 0.08,
    cornerRadius: 0.38,
    subtleEdges: true,
  });
  base.position.y = 0.23;
  root.add(base);

  const kitGroup = new THREE.Group();
  kitGroup.name = 'Settlement_Storehouse_Walls_And_Balconies';

  // Left: Stone-and-plaster Warehouse / Industrial Storehouse with double doors, glowing loft windows & exterior stair flight
  const warehouseBody = createBeveledKonohaBlockMesh(4.4, 3.5, 3.4, p.stoneDark, p, {
    bevel: 0.08,
    subtleEdges: true,
  });
  warehouseBody.position.set(-2.35, 2.15, -0.2);
  kitGroup.add(warehouseBody);

  const doubleDoors = createBeveledKonohaBlockMesh(1.65, 2.15, 0.28, p.woodTimber, p, {
    bevel: 0.04,
    subtleEdges: true,
  });
  doubleDoors.position.set(-2.35, 1.5, 1.52);
  kitGroup.add(doubleDoors);

  for (const wx of [-3.65, -1.05]) {
    const loftWin = createBeveledKonohaBlockMesh(0.72, 0.68, 0.26, p.lanternGlow, p, {
      bevel: 0.02,
      noEdges: true,
    });
    loftWin.position.set(wx, 2.95, 1.52);
    kitGroup.add(loftWin);
  }

  const warehouseRoof = createKonohaHipRoof(p, 5.1, 4.1, 1.95, p.blueRoof);
  warehouseRoof.position.set(-2.35, 3.9, -0.2);
  kitGroup.add(warehouseRoof);

  // Exterior wooden staircase along right flank of storehouse
  for (let s = 0; s < 4; s++) {
    const stairStep = createBeveledKonohaBlockMesh(0.95, 0.55 + s * 0.52, 0.65, WOOD_LIGHT_MAT, p, {
      bevel: 0.03,
      subtleEdges: true,
    });
    stairStep.position.set(0.35, 0.44 + (0.55 + s * 0.52) * 0.5, 1.15 - s * 0.68);
    kitGroup.add(stairStep);
  }

  // Right: Modular wall section with tile coping roof, wooden gate doors, shuttered window, cargo crate & lantern
  const modWall = createBeveledKonohaBlockMesh(3.8, 2.85, 0.62, p.plasterWall, p, {
    bevel: 0.05,
    subtleEdges: true,
  });
  modWall.position.set(2.85, 1.85, -0.2);
  kitGroup.add(modWall);

  const wallCoping = createBeveledKonohaBlockMesh(4.2, 0.42, 0.95, p.vermilionRoof, p, {
    bevel: 0.05,
    subtleEdges: true,
  });
  wallCoping.position.set(2.85, 3.42, -0.2);
  kitGroup.add(wallCoping);

  const gateDoor = createBeveledKonohaBlockMesh(1.35, 2.05, 0.72, p.woodTimber, p, {
    bevel: 0.04,
    subtleEdges: true,
  });
  gateDoor.position.set(2.15, 1.45, -0.2);
  kitGroup.add(gateDoor);

  const wallWindow = createBeveledKonohaBlockMesh(0.78, 0.82, 0.7, p.woodTimber, p, {
    bevel: 0.03,
    subtleEdges: true,
  });
  wallWindow.position.set(3.65, 2.05, -0.2);
  kitGroup.add(wallWindow);

  const cargoCrate = buildFramedShinobiCrate(p, 0.92, 0.84, 0.92);
  cargoCrate.position.set(1.65, 0.85, 1.25);
  cargoCrate.rotation.y = 0.24;
  kitGroup.add(cargoCrate);

  const lantern = createKonohaLantern(p);
  lantern.position.set(3.85, 0.45, 1.35);
  kitGroup.add(lantern);

  addExplode(explodeLayers, kitGroup, 1.3);
  root.add(kitGroup);

  return { root, explodeLayers, animatedGates: [], animatedBeacons: [] };
}

// ============================================================================
// CATEGORY 9 — REGIONAL VARIANTS (5 NEW PIECES: FIRE, WIND, EARTH, LIGHTNING, WATER)
// ============================================================================

/**
 * Wilds_74: Fire Country Variant — Lush Forest & River Ford (2x2 · H 9.4m)
 */
function buildFireCountryForestRiverOutpost(palettes: NarutoStudioPalettes): BuiltNarutoPiece {
  const p = palettes.konoha;
  const root = new THREE.Group();
  root.name = 'Wilds_74_Fire_Country_Forest_And_River_Variant';
  const explodeLayers: ExplodeLayerEntry[] = [];

  const rockBase = createBeveledKonohaBlockMesh(11.2, 0.95, 11.2, p.hokageRock, p, {
    bevel: 0.14,
    cornerRadius: 0.55,
    subtleEdges: true,
    skipArchTrim: true,
  });
  rockBase.position.y = 0.48;
  root.add(rockBase);

  const turfBase = createBeveledKonohaBlockMesh(10.8, 0.36, 10.8, p.foliageBright, p, {
    bevel: 0.08,
    cornerRadius: 0.5,
    subtleEdges: true,
    skipArchTrim: true,
  });
  turfBase.position.y = 1.08;
  root.add(turfBase);

  // Sinuous curved river banks + winding turquoise stream + plunge pool
  const riverPts: readonly (readonly [number, number])[] = [
    [0.1, -2.0],
    [-0.45, -0.35],
    [0.05, 1.55],
    [0.72, 3.45],
    [0.35, 5.15],
  ];
  const riverBanks = buildCurvedRibbonMesh(riverPts, 2.02, 0.24, DIRT_ROAD_MAT, p, {
    steps: 26,
    bevel: 0.04,
    noEdges: true,
  });
  riverBanks.position.y = 1.06;
  root.add(riverBanks);

  const riverWater = buildCurvedRibbonMesh(riverPts, 1.48, 0.3, WATER_MAT, p, {
    steps: 26,
    bevel: 0.03,
    noEdges: true,
  });
  riverWater.position.y = 1.08;
  root.add(riverWater);

  const plungePool = createBeveledKonohaDrumMesh(2.05, 2.25, 0.32, WATER_MAT, p, {
    radialSegments: 20,
    noEdges: true,
  });
  plungePool.position.set(0.1, 1.2, -1.72);
  root.add(plungePool);

  // Clustered rocky mountain gorge flanking the scalloped waterfall cascade
  const rearCliff = makeCliffCrag(p, 2.45, 5.8, 281, true);
  rearCliff.position.set(0.1, 1.05, -3.55);
  root.add(rearCliff);

  const leftGorgeCrag = makeCliffCrag(p, 1.85, 4.45, 286, true);
  leftGorgeCrag.position.set(-2.15, 1.05, -3.25);
  root.add(leftGorgeCrag);

  const rightGorgeCrag = makeCliffCrag(p, 1.75, 4.15, 287, true);
  rightGorgeCrag.position.set(2.35, 1.05, -3.15);
  root.add(rightGorgeCrag);

  const cascade = buildScallopedWaterfallCascade(p, 2.05, 4.25, 285);
  cascade.position.set(0.1, 1.26, -2.18);
  root.add(cascade);

  // Arched multi-plank wooden footbridge with curved timber stringers, stone landings & open post-and-rail handrails
  const bridgeGroup = new THREE.Group();
  bridgeGroup.name = 'Fire_Country_Arched_Bridge_And_Lantern';
  const bridgeZ = 1.68;

  for (const lx of [-2.42, 2.52]) {
    const landing = createChiseledRockMesh(p, {
      rx: 0.78,
      ry: 0.44,
      rz: 1.02,
      seed: lx < 0 ? 288 : 289,
      profile: 'flagstone',
      mat: p.stoneDark,
      edgeAngle: 38,
      detail: 1,
      name: `Fire_Bridge_Landing_${lx < 0 ? 'W' : 'E'}`,
    });
    landing.position.set(lx, 1.24, bridgeZ);
    bridgeGroup.add(landing);
  }

  const plankCount = 9;
  const bridgeSpan = 4.6;
  const archY = (u: number) => 1.54 + Math.cos(u * 1.24) * 0.56;
  const archSlope = (u: number) => -Math.sin(u * 1.24) * 1.24 * 0.56 / (bridgeSpan * 0.5);

  for (let i = 0; i < plankCount; i++) {
    const u = (i / (plankCount - 1)) * 2 - 1;
    const px = 0.05 + u * (bridgeSpan * 0.5);
    const py = archY(u);
    const slope = Math.atan(archSlope(u));
    const plank = createBeveledKonohaBlockMesh(0.46, 0.16, 1.82, WOOD_LIGHT_MAT, p, {
      bevel: 0.025,
      subtleEdges: true,
    });
    plank.position.set(px, py, bridgeZ);
    plank.rotation.z = slope;
    bridgeGroup.add(plank);
  }

  // Segmented arched timber stringers + open handrail posts & top/mid rails on both edges
  const postUs = [-0.95, -0.48, 0, 0.48, 0.95];
  for (const sz of [bridgeZ - 0.82, bridgeZ + 0.82]) {
    for (let k = 0; k < postUs.length; k++) {
      const u = postUs[k];
      const px = 0.05 + u * (bridgeSpan * 0.5);
      const py = archY(u);
      const post = createBeveledKonohaBlockMesh(0.14, 0.84, 0.14, p.woodTimber, p, {
        bevel: 0.02,
        noEdges: true,
      });
      post.position.set(px, py + 0.36, sz);
      bridgeGroup.add(post);

      if (k < postUs.length - 1) {
        const uNext = postUs[k + 1];
        const pA = new THREE.Vector3(px, py, sz);
        const pB = new THREE.Vector3(0.05 + uNext * (bridgeSpan * 0.5), archY(uNext), sz);
        const segVec = new THREE.Vector3().subVectors(pB, pA);
        const segLen = segVec.length() + 0.08;
        const segRotZ = Math.atan2(segVec.y, segVec.x);

        // Under-deck stringer beam
        const stringer = createBeveledKonohaBlockMesh(segLen, 0.18, 0.16, p.woodTimber, p, {
          bevel: 0.02,
          noEdges: true,
        });
        stringer.position.copy(pA).lerp(pB, 0.5).add(new THREE.Vector3(0, -0.1, 0));
        stringer.rotation.z = segRotZ;
        bridgeGroup.add(stringer);

        // Top & mid open handrail bars
        const topBar = createBeveledKonohaBlockMesh(segLen, 0.11, 0.12, p.woodTimber, p, {
          bevel: 0.015,
          noEdges: true,
        });
        topBar.position.copy(pA).lerp(pB, 0.5).add(new THREE.Vector3(0, 0.72, 0));
        topBar.rotation.z = segRotZ;
        bridgeGroup.add(topBar);

        const midBar = createBeveledKonohaBlockMesh(segLen, 0.08, 0.09, WOOD_LIGHT_MAT, p, {
          bevel: 0.015,
          noEdges: true,
        });
        midBar.position.copy(pA).lerp(pB, 0.5).add(new THREE.Vector3(0, 0.38, 0));
        midBar.rotation.z = segRotZ;
        bridgeGroup.add(midBar);
      }
    }
  }

  const lanternPost = createBeveledKonohaDrumMesh(0.14, 0.2, 1.32, p.stoneDark, p, {
    radialSegments: 10,
    subtleEdges: true,
  });
  lanternPost.position.set(-3.15, 1.88, 3.15);
  bridgeGroup.add(lanternPost);

  const lantern = createKonohaLantern(p, 1.12);
  lantern.position.set(-3.15, 2.66, 3.15);
  bridgeGroup.add(lantern);

  addExplode(explodeLayers, bridgeGroup, 1.3);
  root.add(bridgeGroup);

  // Riverbank boulders, reed tussocks & lush Fire Country trees + flowering bushes
  for (const [bx, bz, rx, ry, rz, bs] of [
    [-1.85, -1.45, 0.78, 0.64, 0.72, 290],
    [1.92, -1.25, 0.72, 0.58, 0.66, 291],
    [-1.55, 3.45, 0.68, 0.52, 0.64, 292],
  ] as const) {
    const rock = buildAAARock({ rx, ry, rz, style: 'river', withMossCap: true, seed: bs });
    rock.position.set(bx, 1.18, bz);
    root.add(rock);
  }

  for (const [rx, rz, rs] of [
    [-1.95, 0.15, 293],
    [1.82, 0.25, 294],
    [2.15, 3.65, 295],
  ] as const) {
    const reeds = buildAAACanalReedTussock(1.18, rs);
    reeds.position.set(rx, 1.22, rz);
    root.add(reeds);
  }

  const tree1 = buildAAABroadleafTree({ species: 'konohaGreen', radius: 1.55, height: 5.5, seed: 282 });
  tree1.position.set(-3.55, 1.22, -1.45);
  root.add(tree1);

  const tree2 = buildAAABroadleafTree({ species: 'sakura', radius: 1.4, height: 5.0, seed: 283 });
  tree2.position.set(3.55, 1.22, 1.95);
  root.add(tree2);

  const pine = buildAAANiwakiPine({ species: 'kumoPine', scale: 0.78, seed: 284 });
  pine.position.set(3.55, 1.22, -2.35);
  root.add(pine);

  const bush1 = buildAAABush({ species: 'konohaGreen', radius: 0.68, seed: 296, blossoms: 'pink' });
  bush1.position.set(-3.75, 1.24, 1.65);
  root.add(bush1);

  const grass1 = buildAAAGrassCluster(1.25, 'konohaGreen', 297);
  grass1.position.set(-2.35, 1.24, 3.95);
  root.add(grass1);

  return { root, explodeLayers, animatedGates: [], animatedBeacons: [] };
}

/**
 * Wilds_75: Wind Country Variant — Sandstone Arch, Dunes & Desert Camp (2x2 · H 9.2m)
 */
function buildWindCountryDesertDuneOasis(palettes: NarutoStudioPalettes): BuiltNarutoPiece {
  const p = palettes.konoha;
  const s = palettes.suna;
  const root = new THREE.Group();
  root.name = 'Wilds_75_Wind_Country_Desert_Sandstone_Variant';
  const explodeLayers: ExplodeLayerEntry[] = [];

  const duneBase = createBeveledKonohaBlockMesh(11.2, 0.65, 11.2, s.duneSand, p, {
    bevel: 0.14,
    cornerRadius: 0.55,
    subtleEdges: true,
    skipArchTrim: true,
  });
  duneBase.position.y = 0.32;
  root.add(duneBase);

  // Sculpted organic wind-swept sand drifts & desert sandstone outcrops (no flat cake discs)
  for (const [dx, dz, rx, ry, rz, rotY, seed] of [
    [-2.95, -2.55, 2.45, 0.92, 1.85, 0.35, 2901],
    [2.95, -2.35, 2.35, 0.86, 1.75, -0.42, 2902],
    [-2.55, 2.85, 2.25, 0.72, 1.68, 0.25, 2903],
    [3.15, 2.95, 1.95, 0.66, 1.45, -0.3, 2904],
  ] as const) {
    const duneDrift = createChiseledRockMesh(p, {
      rx,
      ry,
      rz,
      seed,
      profile: 'boulder',
      mat: s.duneSand,
      edgeAngle: 48,
      detail: 2,
      name: `Wind_Dune_Drift_${seed}`,
    });
    duneDrift.position.set(dx, 0.44, dz);
    duneDrift.rotation.y = rotY;
    root.add(duneDrift);
  }

  for (const [rx, rz, radX, radY, radZ, bs] of [
    [-4.15, -0.55, 0.92, 0.78, 0.82, 2906],
    [4.12, -0.65, 0.86, 0.72, 0.78, 2907],
    [0.05, -2.65, 0.76, 0.62, 0.72, 2908],
  ] as const) {
    const desertRock = buildAAARock({ rx: radX, ry: radY, rz: radZ, style: 'sandstone', withMossCap: false, seed: bs });
    desertRock.position.set(rx, 0.56, rz);
    root.add(desertRock);
  }

  // Wind-carved sandstone arch, Sunagakure-style domed adobe ruin & detailed nomad camp
  const desertGroup = new THREE.Group();
  desertGroup.name = 'Wind_Country_Sandstone_Arch_And_Camp';

  for (const [sx, seed] of [
    [-2.45, 295],
    [2.45, 296],
  ] as const) {
    const mesaPier = makeCliffCrag(p, 1.75, 5.8, seed, false, s.sandstoneMesa, s.adobeDark, undefined, 0.64);
    mesaPier.position.set(sx, 0.45, -1.85);
    desertGroup.add(mesaPier);
  }
  for (let k = -2; k <= 2; k++) {
    const a = k * 0.22;
    const archSlab = createChiseledRockMesh(p, {
      rx: 0.92,
      ry: 1.35,
      rz: 1.15,
      seed: 298 + k * 5,
      profile: 'archStone',
      mat: s.sandstoneMesa,
      edgeAngle: 38,
      detail: 2,
      name: `Wind_Sandstone_Arch_${k + 3}`,
    });
    archSlab.position.set(Math.sin(a) * 2.55, 5.2 + Math.cos(a) * 0.72, -1.85);
    archSlab.rotation.z = -a * 0.55;
    desertGroup.add(archSlab);
  }

  // Sunagakure-style domed adobe desert ruin with stepped base, recessed doorway, protruding timber beams, crenellated parapet & clay jars
  const ruinGroup = new THREE.Group();
  ruinGroup.position.set(-2.75, 0.56, 2.15);
  ruinGroup.rotation.y = 0.45;

  const ruinPlinth = createBeveledKonohaDrumMesh(1.66, 1.82, 0.42, s.adobeDark, p, {
    radialSegments: 14,
    subtleEdges: true,
  });
  ruinPlinth.position.y = 0.21;
  ruinGroup.add(ruinPlinth);

  const adobeBody = createBeveledKonohaDrumMesh(1.36, 1.56, 2.15, s.adobeLight, p, {
    radialSegments: 14,
    subtleEdges: true,
  });
  adobeBody.position.y = 1.44;
  ruinGroup.add(adobeBody);

  // Recessed arched doorway + timber lintel + threshold step
  const doorSurround = createBeveledKonohaBlockMesh(1.06, 1.46, 0.34, s.adobeDark, p, {
    bevel: 0.04,
    subtleEdges: true,
  });
  doorSurround.position.set(0, 1.08, 1.38);
  ruinGroup.add(doorSurround);

  const doorRecess = createBeveledKonohaBlockMesh(0.72, 1.24, 0.38, p.woodTimber, p, {
    bevel: 0.02,
    noEdges: true,
  });
  doorRecess.position.set(0, 1.02, 1.42);
  ruinGroup.add(doorRecess);

  const doorLintel = createBeveledKonohaBlockMesh(1.24, 0.16, 0.42, p.woodTimber, p, {
    bevel: 0.02,
    noEdges: true,
  });
  doorLintel.position.set(0, 1.84, 1.42);
  ruinGroup.add(doorLintel);

  // Protruding Sunagakure timber tie-beams around upper adobe rim
  for (let b = 0; b < 6; b++) {
    const ang = (b / 6) * Math.PI * 2 + 0.35;
    const tieBeam = createBeveledKonohaDrumMesh(0.06, 0.06, 0.52, p.woodTimber, p, {
      radialSegments: 6,
      noEdges: true,
    });
    tieBeam.position.set(Math.cos(ang) * 1.46, 2.24, Math.sin(ang) * 1.46);
    tieBeam.rotation.z = Math.PI * 0.5;
    tieBeam.rotation.y = -ang;
    ruinGroup.add(tieBeam);
  }

  // Weathered crenellated parapet ring + domed clay roof cap
  const adobeCollar = createBeveledKonohaDrumMesh(1.44, 1.44, 0.22, s.adobeDark, p, {
    radialSegments: 14,
    subtleEdges: true,
  });
  adobeCollar.position.y = 2.52;
  ruinGroup.add(adobeCollar);

  for (let m = 0; m < 6; m++) {
    if (m === 2) continue; // weathered gap in parapet
    const ang = (m / 6) * Math.PI * 2;
    const merlon = createBeveledKonohaBlockMesh(0.46, 0.34 + (m % 2) * 0.1, 0.26, s.adobeLight, p, {
      bevel: 0.03,
      subtleEdges: true,
    });
    merlon.position.set(Math.cos(ang) * 1.24, 2.74, Math.sin(ang) * 1.24);
    merlon.rotation.y = -ang + Math.PI * 0.5;
    ruinGroup.add(merlon);
  }

  const domeGeo = new THREE.SphereGeometry(1.18, 14, 10, 0, Math.PI * 2, 0, Math.PI * 0.56);
  const adobeDome = makeKonohaMesh(domeGeo, s.adobeLight, p, { noEdges: true });
  adobeDome.scale.set(1, 0.78, 1);
  adobeDome.position.y = 2.48;
  ruinGroup.add(adobeDome);

  // Two desert terracotta amphora jars beside the doorway
  for (const [jx, jz, jScale] of [
    [0.88, 1.56, 1.0],
    [1.18, 1.28, 0.76],
  ] as const) {
    const jarBody = createBeveledKonohaDrumMesh(0.18 * jScale, 0.22 * jScale, 0.44 * jScale, s.adobeDark, p, {
      radialSegments: 10,
      noEdges: true,
    });
    jarBody.position.set(jx, 0.24 * jScale, jz);
    ruinGroup.add(jarBody);

    const jarNeck = createBeveledKonohaDrumMesh(0.12 * jScale, 0.1 * jScale, 0.16 * jScale, s.sandstoneMesa, p, {
      radialSegments: 10,
      noEdges: true,
    });
    jarNeck.position.set(jx, 0.5 * jScale, jz);
    ruinGroup.add(jarNeck);
  }
  desertGroup.add(ruinGroup);

  // Detailed Desert Nomad Tent Camp: ground rug, peaked tent with open entrance flaps, timber poles, pennant & stone-ringed campfire
  const campGroup = new THREE.Group();
  campGroup.position.set(2.45, 0.58, 1.95);
  campGroup.rotation.y = -0.42;

  const campRug = createBeveledKonohaBlockMesh(2.95, 0.1, 2.65, s.adobeDark, p, {
    bevel: 0.025,
    noEdges: true,
  });
  campRug.position.y = 0.06;
  campGroup.add(campRug);

  const tentRoof = createKonohaConicalRoof(p, 1.82, 2.38, TENT_CANVAS_MAT, {
    radialSegments: 6,
    withFinial: false,
  });
  tentRoof.position.y = 0.12;
  campGroup.add(tentRoof);

  // Dark recessed doorway + twin rolled entrance flaps + twin timber entrance poles tucked into tent slope
  const tentOpening = createBeveledKonohaBlockMesh(0.84, 1.26, 0.42, p.woodTimber, p, {
    bevel: 0.03,
    noEdges: true,
  });
  tentOpening.position.set(0, 0.72, 0.96);
  tentOpening.rotation.x = -0.32;
  campGroup.add(tentOpening);

  for (const side of [-1, 1]) {
    const flap = createBeveledKonohaBlockMesh(0.28, 1.28, 0.18, TENT_CANVAS_MAT, p, {
      bevel: 0.03,
      subtleEdges: true,
    });
    flap.position.set(side * 0.48, 0.74, 1.1);
    flap.rotation.x = -0.32;
    flap.rotation.y = side * -0.28;
    flap.rotation.z = side * -0.14;
    campGroup.add(flap);

    const awningPole = createBeveledKonohaDrumMesh(0.05, 0.06, 1.48, p.woodTimber, p, {
      radialSegments: 8,
      noEdges: true,
    });
    awningPole.position.set(side * 0.56, 0.82, 1.24);
    awningPole.rotation.x = -0.22;
    campGroup.add(awningPole);
  }

  const tentCenterTip = createBeveledKonohaDrumMesh(0.06, 0.075, 0.68, p.woodTimber, p, {
    radialSegments: 8,
    noEdges: true,
  });
  tentCenterTip.position.set(0, 2.62, 0);
  campGroup.add(tentCenterTip);

  const tentPennant = createBeveledKonohaBlockMesh(0.58, 0.24, 0.06, p.vermilionRoof, p, {
    bevel: 0.01,
    noEdges: true,
  });
  tentPennant.position.set(0.32, 2.82, 0);
  campGroup.add(tentPennant);

  // Perimeter wooden stakes around tent base
  for (let st = 0; st < 6; st++) {
    const ang = (st / 6) * Math.PI * 2 + 0.5;
    const stake = createBeveledKonohaDrumMesh(0.05, 0.06, 0.42, p.woodTimber, p, {
      radialSegments: 6,
      noEdges: true,
    });
    stake.position.set(Math.cos(ang) * 1.68, 0.22, Math.sin(ang) * 1.68);
    stake.rotation.z = Math.cos(ang) * 0.25;
    campGroup.add(stake);
  }
  desertGroup.add(campGroup);

  // Stone-ringed desert campfire + crossed logs + warm ember glow + supply crate in courtyard
  const fireCenter = new THREE.Vector3(0.32, 0.62, 2.95);
  for (let k = 0; k < 7; k++) {
    const ang = (k / 7) * Math.PI * 2;
    const ringStone = createBeveledKonohaDrumMesh(0.16, 0.2, 0.22, s.sandstoneMesa, p, {
      radialSegments: 7,
      noEdges: true,
    });
    ringStone.position.set(
      fireCenter.x + Math.cos(ang) * 0.56,
      fireCenter.y + 0.1,
      fireCenter.z + Math.sin(ang) * 0.56,
    );
    desertGroup.add(ringStone);
  }
  for (const rotY of [0.35, -0.7, 1.45]) {
    const log = createBeveledKonohaDrumMesh(0.08, 0.09, 0.88, p.woodTimber, p, {
      radialSegments: 7,
      noEdges: true,
    });
    log.rotation.z = Math.PI * 0.5;
    log.rotation.y = rotY;
    log.position.set(fireCenter.x, fireCenter.y + 0.14, fireCenter.z);
    desertGroup.add(log);
  }
  const emberCore = makeKonohaMesh(
    new THREE.LatheGeometry(
      [
        new THREE.Vector2(0, -0.28),
        new THREE.Vector2(0.2, -0.16),
        new THREE.Vector2(0.26, -0.04),
        new THREE.Vector2(0.14, 0.12),
        new THREE.Vector2(0, 0.28),
      ],
      12,
    ),
    p.lanternGlow,
    p,
    {
      noEdges: true,
    },
  );
  emberCore.scale.set(1.1, 1.35, 1.1);
  emberCore.position.set(fireCenter.x, fireCenter.y + 0.36, fireCenter.z);
  desertGroup.add(emberCore);

  const supplyCrate = buildFramedShinobiCrate(p, 0.78, 0.72, 0.78);
  supplyCrate.position.set(0.38, 0.96, 1.55);
  supplyCrate.rotation.y = 0.28;
  desertGroup.add(supplyCrate);

  addExplode(explodeLayers, desertGroup, 1.4);
  root.add(desertGroup);

  // Desert date palms & agaves
  const palm1 = buildAAADatePalm({ height: 4.5, seed: 291 });
  palm1.position.set(0.15, 0.6, 0.05);
  root.add(palm1);

  const palm2 = buildAAADatePalm({ height: 3.6, seed: 299 });
  palm2.position.set(3.95, 0.6, -1.65);
  root.add(palm2);

  for (const [ax, az, seed] of [
    [-0.95, 3.45, 292],
    [1.45, -0.55, 293],
    [3.85, 0.15, 294],
  ] as const) {
    const agave = buildAAADesertAgave(1.25, seed);
    agave.position.set(ax, 0.62, az);
    root.add(agave);
  }

  return { root, explodeLayers, animatedGates: [], animatedBeacons: [] };
}

/**
 * Wilds_76: Earth Country Variant — Terraced Red-Rock Cliffs & Stone Cave (2x2 · H 11.4m)
 */
function buildEarthCountryRedRockCanyonPass(palettes: NarutoStudioPalettes): BuiltNarutoPiece {
  const p = palettes.konoha;
  const iwa = palettes.iwa;
  const root = new THREE.Group();
  root.name = 'Wilds_76_Earth_Country_Red_Rock_Canyon_Variant';
  const explodeLayers: ExplodeLayerEntry[] = [];

  const rockBase = createBeveledKonohaBlockMesh(11.2, 0.95, 11.2, iwa.canyonCrag, p, {
    bevel: 0.14,
    cornerRadius: 0.55,
    subtleEdges: true,
    skipArchTrim: true,
  });
  rockBase.position.y = 0.48;
  root.add(rockBase);

  // Twin towering stratified chiseled canyon peaks + weathered canyon stone stairs + rope bridge
  const cliffLeft = makeCliffCrag(p, 2.8, 8.6, 301, true, iwa.canyonCrag, iwa.stoneDark, p.foliageDeep, 0.70);
  cliffLeft.position.set(-2.75, 0.85, -1.85);
  root.add(cliffLeft);

  const cliffRight = makeCliffCrag(p, 2.7, 7.8, 302, true, iwa.canyonCrag, iwa.stoneDark, p.foliageDeep, 0.70);
  cliffRight.position.set(2.75, 0.85, -1.25);
  root.add(cliffRight);

  const earthGroup = new THREE.Group();
  earthGroup.name = 'Earth_Country_Mountain_Stairs_And_Span';

  // Winding weathered stone canyon stairway with cobble treads, red-rock cheek walls & timber handrails
  for (let s = 0; s < 6; s++) {
    const stepH = 0.85 + s * 0.65;
    const sxPos = -2.35 + s * 0.25;
    const szPos = 3.2 - s * 0.78;
    const stepBase = createBeveledKonohaBlockMesh(1.85, stepH, 1.15, iwa.canyonCrag, p, {
      bevel: 0.05,
      subtleEdges: true,
      skipArchTrim: true,
    });
    stepBase.position.set(sxPos, 0.9 + stepH * 0.5, szPos);
    earthGroup.add(stepBase);

    const cobbleTread = createBeveledKonohaBlockMesh(1.94, 0.2, 1.22, p.cobbleStreet, p, {
      bevel: 0.03,
      subtleEdges: true,
      skipArchTrim: true,
    });
    cobbleTread.position.set(sxPos, 0.9 + stepH + 0.08, szPos);
    earthGroup.add(cobbleTread);

    if (s % 2 === 0 || s === 5) {
      const railPost = createBeveledKonohaDrumMesh(0.08, 0.1, 0.82, p.woodTimber, p, {
        radialSegments: 8,
        subtleEdges: true,
      });
      railPost.position.set(sxPos - 0.88, 0.9 + stepH + 0.45, szPos);
      earthGroup.add(railPost);
    }
  }

  const railStart = new THREE.Vector3(-2.35 - 0.88, 0.9 + 0.85 + 0.82, 3.2);
  const railEnd = new THREE.Vector3(-2.35 + 5 * 0.25 - 0.88, 0.9 + (0.85 + 5 * 0.65) + 0.82, 3.2 - 5 * 0.78);
  const railVec = new THREE.Vector3().subVectors(railEnd, railStart);
  const stairHandrail = createBeveledKonohaDrumMesh(0.055, 0.055, railVec.length() + 0.18, WOOD_LIGHT_MAT, p, {
    radialSegments: 8,
    subtleEdges: true,
  });
  stairHandrail.position.copy(railStart).lerp(railEnd, 0.5);
  stairHandrail.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), railVec.clone().normalize());
  earthGroup.add(stairHandrail);

  for (const [bx, bz, rx, ry, rz, bs] of [
    [1.35, 2.55, 0.95, 0.82, 0.85, 306],
    [-3.95, 0.85, 0.82, 0.72, 0.78, 308],
  ] as const) {
    const boulder = createChiseledRockMesh(p, {
      rx,
      ry,
      rz,
      seed: bs,
      profile: 'boulder',
      mat: iwa.canyonCrag,
      edgeAngle: 38,
      detail: 1,
      name: `Earth_Canyon_Boulder_${bs}`,
    });
    boulder.position.set(bx, 0.88, bz);
    earthGroup.add(boulder);
  }

  // High timber-and-rope bridge linking the two mountain crags
  const bridge = createBeveledKonohaBlockMesh(4.8, 0.32, 1.55, WOOD_LIGHT_MAT, p, {
    bevel: 0.04,
    subtleEdges: true,
  });
  bridge.position.set(0, 6.2, -1.55);
  bridge.rotation.z = -0.12;
  earthGroup.add(bridge);

  for (const sz of [-2.2, -0.9]) {
    const ropeRail = createBeveledKonohaBlockMesh(4.7, 0.75, 0.14, p.woodTimber, p, {
      bevel: 0.02,
      subtleEdges: true,
    });
    ropeRail.position.set(0, 6.68, sz);
    ropeRail.rotation.z = -0.12;
    earthGroup.add(ropeRail);
  }

  addExplode(explodeLayers, earthGroup, 1.5);
  root.add(earthGroup);

  const juniper1 = buildAAACanyonJuniper({ scale: 0.92, seed: 303 });
  juniper1.position.set(3.2, 0.95, 2.45);
  root.add(juniper1);

  const pine = buildAAANiwakiPine({ species: 'kumoPine', scale: 0.75, seed: 304 });
  pine.position.set(-3.8, 0.95, 2.85);
  root.add(pine);

  return { root, explodeLayers, animatedGates: [], animatedBeacons: [] };
}

/**
 * Wilds_77: Lightning Country Variant — Alpine Crag, Pines & Rope Bridge (2x2 · H 12.8m)
 */
function buildLightningCountryAlpineBridgeCrag(palettes: NarutoStudioPalettes): BuiltNarutoPiece {
  const p = palettes.konoha;
  const kumo = palettes.kumo;
  const root = new THREE.Group();
  root.name = 'Wilds_77_Lightning_Country_Alpine_Bridge_Variant';
  const explodeLayers: ExplodeLayerEntry[] = [];

  const alpineBase = createBeveledKonohaBlockMesh(11.2, 0.85, 11.2, kumo.alpineRockDark, p, {
    bevel: 0.14,
    cornerRadius: 0.55,
    subtleEdges: true,
    skipArchTrim: true,
  });
  alpineBase.position.y = 0.42;
  root.add(alpineBase);

  // Twin high-altitude chiseled granite peaks with alpine moss/frost caps
  const peakWest = makeCliffCrag(p, 2.65, 9.8, 311, true, kumo.alpineRock, kumo.alpineRockDark, p.foliageDeep, 0.70);
  peakWest.position.set(-2.95, 0.75, -0.45);
  root.add(peakWest);

  const peakEast = makeCliffCrag(p, 2.65, 9.4, 312, true, kumo.alpineRock, kumo.alpineRockDark, p.foliageDeep, 0.70);
  peakEast.position.set(2.95, 0.75, -0.45);
  root.add(peakEast);

  const alpineGroup = new THREE.Group();
  alpineGroup.name = 'Lightning_Country_Suspension_Bridge_And_Cloud_Ledges';

  // Soft sculpted multi-puff alpine cloud banks hugging the lower mountain waist
  for (const [bx, by, bz, sScale] of [
    [-1.85, 3.35, 1.35, 1.0],
    [1.85, 3.65, 1.25, 0.95],
    [0.0, 2.15, -1.65, 1.1],
  ] as const) {
    for (const [ox, oy, oz, rx, ry, rz] of [
      [0, 0, 0, 1.15, 0.56, 0.82],
      [-0.78, -0.1, 0.16, 0.76, 0.44, 0.62],
      [0.74, -0.06, -0.12, 0.78, 0.46, 0.64],
    ] as const) {
      const puff = new THREE.Mesh(new THREE.SphereGeometry(1, 14, 12), kumo.cloudWhite);
      puff.scale.set(rx * sScale, ry * sScale, rz * sScale);
      puff.position.set(bx + ox * sScale, by + oy * sScale, bz + oz * sScale);
      puff.castShadow = true;
      puff.receiveShadow = true;
      alpineGroup.add(puff);
    }
  }

  // Stone bridge abutments & timber anchor posts anchoring the suspension span cleanly into both peaks
  for (const sx of [-1, 1]) {
    const abutment = createChiseledRockMesh(p, {
      rx: 0.95,
      ry: 0.78,
      rz: 1.05,
      seed: sx < 0 ? 316 : 318,
      profile: 'flagstone',
      mat: kumo.alpineRockDark,
      edgeAngle: 38,
      detail: 1,
      name: `Alpine_Bridge_Abutment_${sx < 0 ? 'W' : 'E'}`,
    });
    abutment.position.set(sx * 2.55, 7.12, -0.45);
    alpineGroup.add(abutment);

    for (const sz of [-1.15, 0.25]) {
      const anchorPost = createBeveledKonohaDrumMesh(0.11, 0.13, 1.55, p.woodTimber, p, {
        radialSegments: 8,
        subtleEdges: true,
      });
      anchorPost.position.set(sx * 2.68, 7.95, sz);
      alpineGroup.add(anchorPost);
    }
  }

  // High suspension bridge between the twin peaks with sagged planks & side rope handrails
  for (let i = -3; i <= 3; i++) {
    const sag = Math.cos((i / 3) * 1.1) * -0.42;
    const plank = createBeveledKonohaBlockMesh(0.76, 0.24, 1.55, WOOD_LIGHT_MAT, p, {
      bevel: 0.03,
      subtleEdges: true,
    });
    plank.position.set(i * 0.78, 7.55 + sag, -0.45);
    alpineGroup.add(plank);
  }
  for (const sz of [-1.15, 0.25]) {
    for (const side of [-1, 1]) {
      const cableStart = new THREE.Vector3(side * 2.68, 8.55, sz);
      const cableMid = new THREE.Vector3(0, 8.18, sz);
      const halfVec = new THREE.Vector3().subVectors(cableMid, cableStart);
      const halfCable = createBeveledKonohaDrumMesh(0.055, 0.055, halfVec.length() + 0.06, GOLD_ROPE_MAT, p, {
        radialSegments: 8,
        noEdges: true,
      });
      halfCable.position.copy(cableStart).lerp(cableMid, 0.5);
      halfCable.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), halfVec.clone().normalize());
      alpineGroup.add(halfCable);
    }
    for (const px of [-1.56, 0, 1.56]) {
      const hanger = createBeveledKonohaDrumMesh(0.035, 0.035, 0.95, GOLD_ROPE_MAT, p, {
        radialSegments: 6,
        noEdges: true,
      });
      hanger.position.set(px, 7.75, sz);
      alpineGroup.add(hanger);
    }
  }

  const pine1 = buildAAANiwakiPine({ species: 'kumoPine', scale: 0.82, seed: 313 });
  pine1.position.set(-2.95, 10.35, -0.45);
  alpineGroup.add(pine1);

  const pine2 = buildAAANiwakiPine({ species: 'kumoPine', scale: 0.78, seed: 314 });
  pine2.position.set(2.95, 9.95, -0.45);
  alpineGroup.add(pine2);

  addExplode(explodeLayers, alpineGroup, 1.6);
  root.add(alpineGroup);

  return { root, explodeLayers, animatedGates: [], animatedBeacons: [] };
}

/**
 * Wilds_78: Water Country Variant — Coastal Karst Island, Waterfall & Dock (2x2 · H 9.6m)
 */
function buildWaterCountryMistyIslandPier(palettes: NarutoStudioPalettes): BuiltNarutoPiece {
  const p = palettes.konoha;
  const root = new THREE.Group();
  root.name = 'Wilds_78_Water_Country_Misty_Island_And_Pier_Variant';
  const explodeLayers: ExplodeLayerEntry[] = [];

  const lagoonBase = createBeveledKonohaBlockMesh(11.2, 0.52, 11.2, WATER_MAT, p, {
    bevel: 0.1,
    cornerRadius: 0.5,
    subtleEdges: true,
    skipArchTrim: true,
  });
  lagoonBase.position.y = 0.26;
  root.add(lagoonBase);

  // Subtle foaming shallow surf ring around the coastal karst islet
  const surfRing = createBeveledKonohaDrumMesh(4.15, 4.55, 0.14, WATERFALL_FOAM_MAT, p, {
    radialSegments: 22,
    noEdges: true,
  });
  surfRing.position.set(-1.15, 0.5, -1.05);
  root.add(surfRing);

  // Sculpted multi-lobed coastal karst rock islet topped by organic grass/moss caps (replaces flat green cylinder)
  for (const [ix, iz, rx, ry, rz, mat, seed, withGrass] of [
    [-1.25, -1.15, 3.05, 1.24, 2.75, p.hokageRock, 3201, true],
    [0.75, -0.95, 2.15, 1.08, 2.05, p.stoneDark, 3202, true],
    [-2.55, 0.45, 1.85, 0.96, 1.75, p.stoneDark, 3203, false],
    [-0.25, 1.15, 1.65, 0.92, 1.45, p.hokageRock, 3204, true],
  ] as const) {
    const shoreLedge = createChiseledRockMesh(p, {
      rx,
      ry,
      rz,
      seed,
      profile: 'boulder',
      mat,
      edgeAngle: 38,
      detail: 2,
      name: `Water_Coastal_Islet_${seed}`,
    });
    shoreLedge.position.set(ix, 0.44, iz);
    root.add(shoreLedge);

    if (withGrass) {
      const grassCap = createFittedGrassCapMesh(
        rx * 0.94,
        0.34,
        rz * 0.94,
        seed + 10,
        p.foliageBright,
        p,
        `Water_Islet_Grass_${seed}`,
      );
      grassCap.position.set(ix, 0.44 + ry * 0.88, iz);
      root.add(grassCap);
    }
  }

  // Clustered misty karst sea-stack spires + scalloped waterfall cascading into the lagoon
  const karstSpire = makeCliffCrag(p, 2.45, 6.75, 321, true, undefined, undefined, p.foliageDeep, 0.54);
  karstSpire.position.set(-1.75, 1.25, -1.95);
  root.add(karstSpire);

  const flankSpire = makeCliffCrag(p, 1.65, 4.65, 329, true, p.stoneDark, p.hokageRock, p.foliageDeep, 0.5);
  flankSpire.position.set(-3.35, 0.85, -1.55);
  root.add(flankSpire);

  const rearShoulder = makeCliffCrag(p, 1.55, 4.15, 330, true, undefined, undefined, p.foliageDeep, 0.56);
  rearShoulder.position.set(0.18, 0.95, -2.55);
  root.add(rearShoulder);

  const cascade = buildScallopedWaterfallCascade(p, 1.56, 5.15, 326);
  cascade.position.set(-1.65, 0.52, -0.35);
  root.add(cascade);

  for (const [bx, bz, rx, ry, rz, bs] of [
    [-3.15, 0.65, 0.85, 0.78, 0.75, 325],
    [-0.45, 0.85, 0.72, 0.64, 0.68, 327],
    [3.55, -2.15, 0.78, 0.68, 0.72, 328],
  ] as const) {
    const coastalBoulder = buildAAARock({ rx, ry, rz, style: 'karst', withMossCap: true, seed: bs });
    coastalBoulder.position.set(bx, 0.45, bz);
    root.add(coastalBoulder);
  }

  // Detailed multi-plank wooden coastal pier, mooring bollards, centered Torii gate, crate & pier lantern
  const pierGroup = new THREE.Group();
  pierGroup.name = 'Water_Country_Coastal_Dock_And_Torii';
  const pierZ = 1.85;

  // Shore approach ramp bridging rocky island to pier deck
  const shoreRamp = createBeveledKonohaBlockMesh(1.15, 0.24, 2.05, WOOD_LIGHT_MAT, p, {
    bevel: 0.03,
    subtleEdges: true,
  });
  shoreRamp.position.set(-0.08, 1.32, pierZ);
  shoreRamp.rotation.z = 0.16;
  pierGroup.add(shoreRamp);

  // Twin longitudinal dark-cedar timber stringer beams
  for (const sz of [pierZ - 0.82, pierZ + 0.82]) {
    const stringer = createBeveledKonohaBlockMesh(4.42, 0.2, 0.18, p.woodTimber, p, {
      bevel: 0.025,
      noEdges: true,
    });
    stringer.position.set(2.25, 1.28, sz);
    pierGroup.add(stringer);
  }

  // 9 individual chamfered timber deck planks
  for (let i = 0; i < 9; i++) {
    const px = 0.25 + i * 0.5;
    const plank = createBeveledKonohaBlockMesh(0.43, 0.14, 2.28, WOOD_LIGHT_MAT, p, {
      bevel: 0.025,
      subtleEdges: true,
    });
    plank.position.set(px, 1.45, pierZ);
    pierGroup.add(plank);
  }

  // 6 coastal dock pilings rising into mooring bollards with gold rope collars
  for (const dx of [0.45, 2.25, 4.05]) {
    for (const dz of [pierZ - 0.92, pierZ + 0.92]) {
      const isOuter = dx > 3.5;
      const pileH = isOuter ? 1.66 : 1.44;
      const pile = createBeveledKonohaDrumMesh(0.16, 0.19, pileH, p.woodTimber, p, {
        radialSegments: 10,
        subtleEdges: true,
      });
      pile.position.set(dx, 0.42 + pileH * 0.5, dz);
      pierGroup.add(pile);

      if (isOuter) {
        const ropeWrap = createBeveledKonohaDrumMesh(0.21, 0.21, 0.16, GOLD_ROPE_MAT, p, {
          radialSegments: 12,
          noEdges: true,
        });
        ropeWrap.position.set(dx, 1.72, dz);
        pierGroup.add(ropeWrap);
      }
    }
  }

  // Vermilion coastal Torii cleanly straddling the center of the pier walkway (aligned over central pilings)
  const torii = buildMiniTorii(palettes, 1.85, 4.15);
  torii.position.set(2.25, 1.48, pierZ);
  torii.rotation.y = Math.PI * 0.5;
  pierGroup.add(torii);

  // Pier props: framed supply crate, coiled mooring rope & glowing coastal lantern
  const dockCrate = buildFramedShinobiCrate(p, 0.74, 0.68, 0.74);
  dockCrate.position.set(1.15, 1.84, pierZ - 0.52);
  dockCrate.rotation.y = 0.18;
  pierGroup.add(dockCrate);

  const coiledRope = makeKonohaMesh(new THREE.TorusGeometry(0.22, 0.065, 8, 16), GOLD_ROPE_MAT, p, {
    noEdges: true,
  });
  coiledRope.rotation.x = Math.PI * 0.5;
  coiledRope.position.set(3.55, 1.56, pierZ - 0.54);
  pierGroup.add(coiledRope);

  const pierLanternPost = createBeveledKonohaDrumMesh(0.09, 0.12, 1.18, p.woodTimber, p, {
    radialSegments: 8,
    subtleEdges: true,
  });
  pierLanternPost.position.set(3.68, 2.08, pierZ + 0.62);
  pierGroup.add(pierLanternPost);

  const pierLantern = createKonohaLantern(p, 0.98);
  pierLantern.position.set(3.68, 2.78, pierZ + 0.62);
  pierGroup.add(pierLantern);

  addExplode(explodeLayers, pierGroup, 1.3);
  root.add(pierGroup);

  const pine = buildAAANiwakiPine({ species: 'kiriPine', scale: 0.88, seed: 322 });
  pine.position.set(1.05, 1.45, -1.25);
  root.add(pine);

  const bush = buildAAABush({ species: 'konohaGreen', radius: 0.64, seed: 331, blossoms: 'cream' });
  bush.position.set(-0.25, 1.36, 0.75);
  root.add(bush);

  for (const [rx, rz, s] of [
    [-3.65, 2.45, 323],
    [2.85, -2.65, 324],
  ] as const) {
    const reed = buildAAACanalReedTussock(1.3, s);
    reed.position.set(rx, 0.5, rz);
    root.add(reed);
  }

  return { root, explodeLayers, animatedGates: [], animatedBeacons: [] };
}

export function buildWildernessStructureOrPoiPiece(
  pieceId: WildsPieceId,
  palettes: NarutoStudioPalettes,
): BuiltNarutoPiece | null {
  switch (pieceId) {
    case 'wildsTimberWatchtowerLookout':
      return buildTimberWatchtowerLookout(palettes);
    case 'wildsHunterAndFishingStiltCabins':
      return buildHunterAndFishingStiltCabins(palettes);
    case 'wildsAbandonedRuinedTempleShrine':
      return buildAbandonedRuinedTempleShrine(palettes);
    case 'wildsMineHeadframeAndStorageShed':
      return buildMineHeadframeAndStorageShed(palettes);
    case 'wildsShinobiTrainingDummiesAndLogs':
      return buildShinobiTrainingDummiesAndLogs(palettes);
    case 'wildsSealingScrollsAndMemorialStones':
      return buildSealingScrollsAndMemorialStones(palettes);
    case 'wildsExplosiveTagTrapAndKunaiTree':
      return buildExplosiveTagTrapAndKunaiTree(palettes);
    case 'wildsShinobiTentAndSupplyCrates':
      return buildShinobiTentAndSupplyCrates(palettes);
    case 'wildsBrokenSummonAltarAndSecretHatch':
      return buildBrokenSummonAltarAndSecretHatch(palettes);
    case 'wildsForestToriiShrineGrove':
      return buildForestToriiShrineGrove(palettes);
    case 'wildsUndergroundLabSecretEntrance':
      return buildUndergroundLabSecretEntrance(palettes);
    case 'wildsMountainMonasteryAndCemetery':
      return buildMountainMonasteryAndCemetery(palettes);
    case 'wildsRogueNinjaStockadeCamp':
      return buildRogueNinjaStockadeCamp(palettes);
    case 'wildsTerracedFarmhouseAndCrops':
      return buildTerracedFarmhouseAndCrops(palettes);
    case 'wildsMinorVillageTwoStoryInnAndShop':
      return buildMinorVillageTwoStoryInnAndShop(palettes);
    case 'wildsMinorVillageAdminAndGuardhouse':
      return buildMinorVillageAdminAndGuardhouse(palettes);
    case 'wildsModularWallsRoofsAndBalconiesKit':
      return buildModularWallsRoofsAndBalconiesKit(palettes);
    case 'wildsFireCountryForestRiverOutpost':
      return buildFireCountryForestRiverOutpost(palettes);
    case 'wildsWindCountryDesertDuneOasis':
      return buildWindCountryDesertDuneOasis(palettes);
    case 'wildsEarthCountryRedRockCanyonPass':
      return buildEarthCountryRedRockCanyonPass(palettes);
    case 'wildsLightningCountryAlpineBridgeCrag':
      return buildLightningCountryAlpineBridgeCrag(palettes);
    case 'wildsWaterCountryMistyIslandPier':
      return buildWaterCountryMistyIslandPier(palettes);
    default:
      return null;
  }
}
