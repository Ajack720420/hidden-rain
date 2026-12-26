import * as THREE from 'three';
import { KiriMaterialPalette } from './kiriMaterials';
import {
  applyTriplanarRockUVs,
  buildAAAFoliageTuftCluster,
  buildAAANiwakiPine,
  buildAAARock,
  buildMergedLeafCardsGeo,
  createFoliageCloudGeo,
  createHangingMossDrapeGeo,
  createTaperedSplineGeo,
  getFoliageMaterials,
  LeafCardPlacement,
  scatterCardsOnPuff,
} from './narutoFoliageEngine';

export interface KiriMeshOpts {
  name?: string;
  edgeAngle?: number;
  subtleEdges?: boolean;
  noEdges?: boolean;
  castShadow?: boolean;
  receiveShadow?: boolean;
}

/**
 * Wraps geometry + material into a Mesh with crisp manga/anime ink crease outlines
 * tagged `isInkOutline = true` so outlines can be toggled or stripped cleanly on GLB export.
 */
export function makeKiriMesh(
  geometry: THREE.BufferGeometry,
  material: THREE.Material | THREE.Material[],
  palette: KiriMaterialPalette,
  options: KiriMeshOpts = {},
): THREE.Mesh {
  const mesh = new THREE.Mesh(geometry, material);
  if (options.name) mesh.name = options.name;
  mesh.castShadow = options.castShadow ?? true;
  mesh.receiveShadow = options.receiveShadow ?? true;

  if (!options.noEdges) {
    const edges = new THREE.EdgesGeometry(geometry, options.edgeAngle ?? 32);
    const lines = new THREE.LineSegments(
      edges,
      options.subtleEdges ? palette.inkLineSubtle : palette.inkLine,
    );
    lines.userData.isInkOutline = true;
    lines.raycast = () => {};
    mesh.add(lines);
  }
  return mesh;
}

/**
 * AAA Machined-Chamfer Stone / Concrete / Timber Architectural Block (centered at origin like BoxGeometry).
 * Eliminates harsh 90-degree primitive box corners with crisp beveled masonry chamfers and
 * normalized world-scale UVs so banded concrete courses, flagstone tiles, and cedar planks wrap cleanly.
 */
export function createBeveledKiriBlockGeo(
  width: number,
  height: number,
  depth: number,
  cornerRadius?: number,
  bevelSize?: number,
): THREE.BufferGeometry {
  const minHoriz = Math.min(width, depth);
  const b = Math.min(
    bevelSize ?? Math.min(0.055, height * 0.16, minHoriz * 0.06),
    height * 0.3,
    minHoriz * 0.2,
  );
  const r = Math.min(cornerRadius ?? Math.min(0.11, minHoriz * 0.08), minHoriz * 0.36);
  const innerW = Math.max(0.03, width - b * 2);
  const innerD = Math.max(0.03, depth - b * 2);
  const innerR = Math.min(r, innerW * 0.42, innerD * 0.42);
  const extrudeH = Math.max(0.02, height - b * 2);

  const hw = innerW * 0.5;
  const hd = innerD * 0.5;
  const s = new THREE.Shape();
  if (innerR > 0.008) {
    s.moveTo(-hw + innerR, -hd);
    s.lineTo(hw - innerR, -hd);
    s.lineTo(hw, -hd + innerR);
    s.lineTo(hw, hd - innerR);
    s.lineTo(hw - innerR, hd);
    s.lineTo(-hw + innerR, hd);
    s.lineTo(-hw, hd - innerR);
    s.lineTo(-hw, -hd + innerR);
    s.closePath();
  } else {
    s.moveTo(-hw, -hd);
    s.lineTo(hw, -hd);
    s.lineTo(hw, hd);
    s.lineTo(-hw, hd);
    s.closePath();
  }

  const geo = new THREE.ExtrudeGeometry(s, {
    depth: extrudeH,
    bevelEnabled: b > 0.004,
    bevelThickness: b,
    bevelSize: b,
    bevelSegments: 2,
    curveSegments: 2,
  });
  geo.rotateX(-Math.PI / 2);
  geo.translate(0, -extrudeH * 0.5, 0);

  // World-scale tri-planar UV normalization so banded concrete, plaster & flagstones never stretch
  const pos = geo.getAttribute('position');
  const norm = geo.getAttribute('normal');
  const uv = geo.getAttribute('uv');
  if (pos && norm && uv) {
    for (let i = 0; i < pos.count; i++) {
      const nx = Math.abs(norm.getX(i));
      const ny = Math.abs(norm.getY(i));
      const nz = Math.abs(norm.getZ(i));
      const px = pos.getX(i);
      const py = pos.getY(i);
      const pz = pos.getZ(i);
      if (ny >= nx && ny >= nz) {
        uv.setXY(i, px * 0.28 + 0.5, pz * 0.28 + 0.5);
      } else if (nx >= nz) {
        uv.setXY(i, pz * 0.28 + 0.5, py * 0.28 + 0.5);
      } else {
        uv.setXY(i, px * 0.28 + 0.5, py * 0.28 + 0.5);
      }
    }
    uv.needsUpdate = true;
  }
  geo.computeVertexNormals();
  return geo;
}

/** Convenience wrapper building a machined-chamfer Kirigakure architectural block mesh */
export function createBeveledKiriBlockMesh(
  width: number,
  height: number,
  depth: number,
  mat: THREE.Material,
  palette: KiriMaterialPalette,
  opts: KiriMeshOpts & { cornerRadius?: number; bevelSize?: number; bevel?: number } = {},
): THREE.Mesh {
  const bevel = opts.bevel ?? opts.bevelSize;
  const geo = createBeveledKiriBlockGeo(width, height, depth, opts.cornerRadius, bevel);
  return makeKiriMesh(geo, mat, palette, {
    ...opts,
    subtleEdges: opts.subtleEdges ?? true,
    edgeAngle: opts.edgeAngle ?? 46,
  });
}

/**
 * AAA Machined-Bevel Concrete / Stone Cylinder Drum (centered vertically at origin like CylinderGeometry).
 * Adds crisp chamfered top & bottom collar flanges so cylindrical Kirigakure towers, plinths,
 * rotundas, and cottage drums catch mist rim highlights cleanly without harsh primitive disk caps.
 */
export function createBeveledKiriDrumGeo(
  rTop: number,
  rBot: number,
  height: number,
  radialSegs = 28,
  bevel = 0.065,
): THREE.BufferGeometry {
  const b = Math.min(bevel, height * 0.22, rTop * 0.24, rBot * 0.24);
  const hh = height * 0.5;
  const pts: THREE.Vector2[] = [
    new THREE.Vector2(0.008, -hh),
    new THREE.Vector2(Math.max(0.03, rBot - b * 0.8), -hh),
    new THREE.Vector2(rBot, -hh + b),
    new THREE.Vector2(rTop, hh - b),
    new THREE.Vector2(Math.max(0.03, rTop - b * 0.8), hh),
    new THREE.Vector2(0.008, hh),
  ];
  const geo = new THREE.LatheGeometry(pts, radialSegs);
  geo.computeVertexNormals();
  return geo;
}

/** Convenience wrapper building a machined-bevel cylindrical Kirigakure drum mesh */
export function createBeveledKiriDrumMesh(
  rTop: number,
  rBot: number,
  height: number,
  mat: THREE.Material,
  palette: KiriMaterialPalette,
  opts: KiriMeshOpts & { radialSegs?: number; bevel?: number } = {},
): THREE.Mesh {
  const geo = createBeveledKiriDrumGeo(
    rTop,
    rBot,
    height,
    opts.radialSegs ?? 28,
    opts.bevel ?? 0.065,
  );
  return makeKiriMesh(geo, mat, palette, {
    ...opts,
    subtleEdges: opts.subtleEdges ?? true,
    edgeAngle: opts.edgeAngle ?? 46,
  });
}

/**
 * Authentic 3D Kirigakure Architectural Pillar Column (centered at y = 0 of total height).
 * Combines a beveled stone plinth base shoe, chamfered shaft, horizontal iron collar band,
 * and beveled capital plate — replacing raw BoxGeometry posts on porticos and harbor arcades.
 */
export function createKiriPillarColumn(
  palette: KiriMaterialPalette,
  height: number,
  width = 0.26,
  depth = 0.26,
  shaftMatOrName?: THREE.Material | string,
): THREE.Group {
  const g = new THREE.Group();
  if (typeof shaftMatOrName === 'string') {
    g.name = shaftMatOrName;
  }
  const mat =
    shaftMatOrName && typeof shaftMatOrName !== 'string' ? shaftMatOrName : palette.steelDark;

  const shaft = createBeveledKiriBlockMesh(width, height, depth, mat, palette, {
    cornerRadius: Math.min(0.04, width * 0.16),
    bevelSize: 0.018,
    subtleEdges: true,
  });
  g.add(shaft);

  // Beveled stone plinth shoe at column foot
  const shoeH = Math.min(0.22, height * 0.1);
  const shoe = createBeveledKiriBlockMesh(
    width + 0.09,
    shoeH,
    depth + 0.09,
    palette.concreteDark,
    palette,
    { cornerRadius: 0.04, bevelSize: 0.018, noEdges: true },
  );
  shoe.position.y = -height * 0.5 + shoeH * 0.5;
  g.add(shoe);

  // Beveled top capital plate
  const capH = Math.min(0.16, height * 0.08);
  const cap = createBeveledKiriBlockMesh(
    width + 0.08,
    capH,
    depth + 0.08,
    palette.steelTrim,
    palette,
    { cornerRadius: 0.035, bevelSize: 0.016, noEdges: true },
  );
  cap.position.y = height * 0.5 - capH * 0.5;
  g.add(cap);

  // Mid-upper iron tie collar band
  const collar = createBeveledKiriBlockMesh(
    width + 0.05,
    0.08,
    depth + 0.05,
    palette.steelTrim,
    palette,
    { cornerRadius: 0.025, bevelSize: 0.012, noEdges: true },
  );
  collar.position.y = height * 0.22;
  g.add(collar);

  return g;
}

/**
 * Builds an irregular, craggy Land of Water coastal cliff crag / rocky mountain buttress
 * with asymmetrical ridge elongation, horizontal rock strata ledges, and natural weathered shoulders
 * (eliminates repetitive pointed cone shapes!). Strictly grounded at y = 0.
 */
export function createKarstPeakMesh(
  palette: KiriMaterialPalette,
  opts: {
    baseRadius: number;
    topRadius: number;
    height: number;
    radialSegs?: number;
    heightSegs?: number;
    seed?: number;
    flatTop?: boolean;
    name?: string;
  },
): THREE.Mesh {
  const rSegs = opts.radialSegs ?? 20;
  const hSegs = Math.max(10, opts.heightSegs ?? 12);
  const topR = opts.flatTop
    ? Math.max(0.65, opts.topRadius * 1.15)
    : Math.max(0.95, opts.topRadius * 1.28);
  const geo = new THREE.CylinderGeometry(topR, opts.baseRadius * 1.18, opts.height, rSegs, hSegs, false);
  geo.translate(0, opts.height * 0.5, 0);

  const pos = geo.getAttribute('position');
  const seed = opts.seed ?? 23;
  // Deterministic asymmetrical elongation & ridge crest tilt so no two crags read as symmetric cones
  const stretchX = 1.18 + Math.sin(seed * 1.7) * 0.24;
  const stretchZ = 0.78 + Math.cos(seed * 2.1) * 0.18;
  const leanX = Math.sin(seed * 3.1) * opts.baseRadius * 0.22;
  const leanZ = Math.cos(seed * 2.7) * opts.baseRadius * 0.18;

  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i);
    const y = pos.getY(i);
    const z = pos.getZ(i);
    const r = Math.hypot(x, z);
    const hNorm = THREE.MathUtils.clamp(y / Math.max(0.1, opts.height), 0, 1);

    if (r < 0.001) {
      if (hNorm > 0.95) {
        const crownLift = opts.flatTop ? 0.99 : 1.02 + Math.sin(seed) * 0.03;
        pos.setXYZ(i, leanX, opts.height * crownLift, leanZ);
      }
      continue;
    }

    const angle = Math.atan2(z, x);
    // Crisp ridged coastal cliff arêtes + horizontal rock strata shelves (zero smooth cone silhouette!)
    const ridge1 = Math.pow(Math.abs(Math.sin(angle * 2 + seed * 1.13)), 0.72) * 0.34;
    const ridge2 = (1 - Math.abs(Math.cos(angle * 3 - seed * 0.77 + hNorm * 1.35))) * 0.2;
    const cragFine = Math.sin(angle * 5 + hNorm * 5.2 + seed) * 0.085;
    const strataStep = Math.sin(hNorm * Math.PI * 6.0 + seed * 0.5) * 0.065;
    // Broad buttressed base flaring into rugged mid-mountain cliff shoulders
    const footFlare = Math.pow(1 - hNorm, 2.1) * 0.3;
    const shoulder = Math.sin(hNorm * Math.PI * 0.92) * 0.16;
    let wave = 0.88 + footFlare + shoulder + (ridge1 + ridge2 + cragFine + strataStep) * (1 - hNorm * 0.12);

    let nextY = y;
    if (!opts.flatTop && hNorm > 0.65) {
      const crownT = (hNorm - 0.65) / 0.35;
      // Jagged broken coastal cliff ridge instead of a smooth dome or cone tip
      wave *= 0.8 + 0.2 * Math.cos(crownT * Math.PI * 0.45);
      const ridgeCrest =
        (Math.cos(angle * 2 + seed * 1.3) * 0.115 + Math.sin(angle * 3 - seed) * 0.055) * opts.height * crownT;
      nextY = y + ridgeCrest;
    }

    const nx = x * stretchX * wave + leanX * hNorm;
    const nz = z * stretchZ * wave + leanZ * hNorm;
    pos.setXYZ(i, nx, hNorm < 0.01 ? 0 : nextY, nz);
  }

  pos.needsUpdate = true;
  geo.computeVertexNormals();
  // Tri-planar UVs eliminate top-cap polar UV pinching on every karst spire & cliff crag
  applyTriplanarRockUVs(geo, 0.14);

  return makeKiriMesh(geo, palette.karstRock, palette, {
    name: opts.name ?? 'Kirigakure_Coastal_Crag',
    edgeAngle: 38,
    subtleEdges: true,
  });
}

/**
 * Deterministic PRNG for rooftop garden botanical variation (keeps every tower roof unique & reproducible).
 */
function seededRoofRng(seed: number): () => number {
  let s = (Math.floor(seed * 9301) + 49297) >>> 0;
  return () => {
    s = (Math.imul(1664525, s) + 1013904223) >>> 0;
    return s / 0x100000000;
  };
}

/**
 * Builds Kirigakure's iconic lush, multi-tiered rooftop moss & coastal-bonsai garden crown:
 * - Sculpted dark mossy earth bed nestled cleanly inside the tower parapet
 * - Layered 3-tone sculpted shrub volumes blanketed with outward-normal alpha-cutout botanical leaf cards
 * - Cascading overhanging ivy & hanging mist-moss garlands draping over the concrete rim
 * - Gnarled miniature rooftop coastal bonsai pine & weathered garden stones on larger roofs
 * Completely eliminates lumpy single-blob foliage on buildings and towers!
 */
export function createMossRooftopCrown(
  palette: KiriMaterialPalette,
  radius: number,
  height: number,
  seed = 1,
): THREE.Group {
  const g = new THREE.Group();
  g.name = 'Kirigakure_Rooftop_Moss_Garden';

  const rng = seededRoofRng(seed * 31 + Math.round(radius * 19));
  const fMats = getFoliageMaterials();
  // Blend deep misty Kirigakure coastal pine foliage with rich jade mountain-pine highlights (no pale washed-out lime!)
  const useJadeBias = Math.abs(Math.round(seed)) % 3 === 0;
  const species = useJadeBias ? fMats.species.kumoPine : fMats.species.kiriPine;
  const accentSpecies = useJadeBias ? fMats.species.kiriPine : fMats.species.kumoPine;

  const hEff = Math.max(0.45, height);
  const canopyCenter = new THREE.Vector3(0, hEff * 0.25, 0);

  // 1. Compact, organically contoured dark moss-earth soil mound seated inside the parapet (zero balloon dome!)
  const bedGeo = createFoliageCloudGeo(radius * 0.94, hEff * 0.38, radius * 0.92, seed * 3.7 + 1.1, 2, 0.72);
  const bedMesh = makeKiriMesh(bedGeo, species.shadow, palette, { noEdges: true });
  bedMesh.position.y = hEff * 0.1;
  g.add(bedMesh);

  const midCards: LeafCardPlacement[] = [];
  const lightCards: LeafCardPlacement[] = [];

  // Helper to place a sculpted shrub/foliage lobe and blanket its silhouette with feathered leaf cards
  const addFoliagePad = (
    ox: number,
    oy: number,
    oz: number,
    rx: number,
    ry: number,
    rz: number,
    mat: THREE.Material,
    cardCount: number,
    cardScale: number,
    pSeed: number,
    preferLight = false,
  ) => {
    const padGeo = createFoliageCloudGeo(rx, ry, rz, pSeed, 1, 0.48);
    const pad = makeKiriMesh(padGeo, mat, palette, { noEdges: true });
    pad.position.set(ox, oy, oz);
    pad.rotation.y = rng() * Math.PI * 2;
    g.add(pad);

    const pos = new THREE.Vector3(ox, oy, oz);
    scatterCardsOnPuff(
      preferLight ? lightCards : midCards,
      pos,
      rx,
      ry,
      rz,
      canopyCenter,
      cardCount,
      Math.max(rx, rz) * cardScale,
      rng,
      lightCards,
    );
  };

  // 2. Perimeter low-hugging coastal juniper & fern shrub cushions breaking up the hard circular parapet rim
  const rimCount = radius >= 2.2 ? 7 : 6;
  for (let i = 0; i < rimCount; i++) {
    const ang = (i / rimCount) * Math.PI * 2 + seed * 0.67 + (rng() - 0.5) * 0.26;
    const dist = radius * (0.64 + rng() * 0.18);
    const pr = radius * (0.3 + rng() * 0.12);
    const py = hEff * (0.18 + rng() * 0.14);
    const ox = Math.cos(ang) * dist;
    const oz = Math.sin(ang) * dist;
    const mat = i % 3 === 0 ? species.shadow : i % 3 === 1 ? species.mid : accentSpecies.mid;
    addFoliagePad(
      ox,
      py,
      oz,
      pr * 1.18,
      Math.max(0.18, hEff * (0.24 + rng() * 0.1)),
      pr * 1.04,
      mat,
      radius >= 2.2 ? 6 : 5,
      1.32,
      seed * 11 + i * 4.7,
      false,
    );
  }

  // 3. Asymmetric mid-tier botanical shrub mounds with sunlit emerald/moss-pine top highlights
  const midCount = radius >= 2.2 ? 4 : 3;
  for (let i = 0; i < midCount; i++) {
    const ang = (i / midCount) * Math.PI * 2 + seed * 1.43 + 0.45;
    const dist = radius * (0.26 + rng() * 0.18);
    const pr = radius * (0.34 + rng() * 0.11);
    const py = hEff * (0.38 + (i % 2) * 0.14);
    addFoliagePad(
      Math.cos(ang) * dist,
      py,
      Math.sin(ang) * dist,
      pr * 1.12,
      Math.max(0.22, hEff * (0.28 + rng() * 0.08)),
      pr * 1.02,
      i % 2 === 0 ? species.mid : accentSpecies.highlight,
      6,
      1.36,
      seed * 19 + i * 6.1,
      i === midCount - 1,
    );
  }

  // 4. Sculpted Miniature Wind-Swept Rooftop Bonsai Pine + Garden Stones on mid/large roofs (radius >= 1.35)
  if (radius >= 1.35) {
    const leanAng = seed * 1.9 + 0.4;
    const lx = Math.cos(leanAng);
    const lz = Math.sin(leanAng);
    const treeH = Math.min(radius * 1.12, hEff * 1.48);
    const baseOff = radius * 0.16;
    const trunkR = Math.max(0.06, Math.min(0.26, radius * 0.068));

    const trunkGeo = createTaperedSplineGeo(
      new THREE.CatmullRomCurve3([
        new THREE.Vector3(-lx * baseOff, hEff * 0.14, -lz * baseOff),
        new THREE.Vector3(lx * radius * 0.05, hEff * 0.14 + treeH * 0.36, lz * radius * 0.05),
        new THREE.Vector3(lx * radius * 0.28, hEff * 0.14 + treeH * 0.72, lz * radius * 0.26),
        new THREE.Vector3(lx * radius * 0.42, hEff * 0.14 + treeH * 0.95, lz * radius * 0.38),
      ]),
      trunkR,
      trunkR * 0.32,
      8,
      6,
    );
    const trunk = makeKiriMesh(trunkGeo, fMats.barkPine, palette, { noEdges: true });
    g.add(trunk);

    // Secondary counter-balancing bonsai bough reaching opposite the windward sweep
    const boughGeo = createTaperedSplineGeo(
      new THREE.CatmullRomCurve3([
        new THREE.Vector3(lx * radius * 0.08, hEff * 0.14 + treeH * 0.45, lz * radius * 0.08),
        new THREE.Vector3(-lx * radius * 0.24 - lz * radius * 0.16, hEff * 0.14 + treeH * 0.64, -lz * radius * 0.24 + lx * radius * 0.16),
      ]),
      trunkR * 0.62,
      trunkR * 0.22,
      5,
      5,
    );
    g.add(makeKiriMesh(boughGeo, fMats.barkPine, palette, { noEdges: true }));

    // 3 layered flat-bottomed Japanese cloud-pruned bonsai pine pads crowning the gnarled boughs!
    const topY = hEff * 0.14 + treeH;
    addFoliagePad(
      lx * radius * 0.42,
      topY * 0.96,
      lz * radius * 0.38,
      radius * 0.48,
      Math.max(0.22, treeH * 0.24),
      radius * 0.42,
      species.highlight,
      8,
      1.42,
      seed * 29 + 3,
      true,
    );
    addFoliagePad(
      -lx * radius * 0.28 - lz * radius * 0.18,
      hEff * 0.14 + treeH * 0.66,
      -lz * radius * 0.28 + lx * radius * 0.18,
      radius * 0.4,
      Math.max(0.18, treeH * 0.2),
      radius * 0.36,
      species.mid,
      7,
      1.38,
      seed * 37 + 5,
      false,
    );
    addFoliagePad(
      lx * radius * 0.12 + lz * radius * 0.32,
      hEff * 0.14 + treeH * 0.78,
      lz * radius * 0.12 - lx * radius * 0.32,
      radius * 0.36,
      Math.max(0.18, treeH * 0.19),
      radius * 0.34,
      accentSpecies.highlight,
      6,
      1.34,
      seed * 43 + 9,
      true,
    );

    // Accent weathered Zen rock tucked into the rooftop moss garden
    if (radius >= 2.0) {
      const rock = buildAAARock({
        rx: radius * 0.2,
        ry: Math.max(0.2, hEff * 0.24),
        rz: radius * 0.16,
        style: 'karst',
        seed: Math.round(seed * 17 + 3),
        withMossCap: false,
      });
      rock.position.set(-lx * radius * 0.44, hEff * 0.2, -lz * radius * 0.44);
      g.add(rock);
    }
  } else {
    // Compact rooftop shrub crest for small lantern/turret roofs
    addFoliagePad(
      Math.cos(seed) * radius * 0.12,
      hEff * 0.62,
      Math.sin(seed) * radius * 0.12,
      radius * 0.48,
      Math.max(0.2, hEff * 0.32),
      radius * 0.44,
      species.highlight,
      6,
      1.38,
      seed * 23 + 7,
      true,
    );
  }

  // 5. Cascading overhanging ivy & hanging mist-moss garlands draping gracefully over the concrete parapet rim
  const drapeCount = radius >= 2.2 ? 8 : 5;
  for (let i = 0; i < drapeCount; i++) {
    const ang = (i / drapeCount) * Math.PI * 2 + seed * 1.17 + (rng() - 0.5) * 0.22;
    const drapeLen = Math.min(2.1, Math.max(0.42, radius * (0.28 + rng() * 0.26)));
    const drapeW = Math.min(0.44, Math.max(0.14, radius * 0.085));
    const drape = makeKiriMesh(
      createHangingMossDrapeGeo(drapeLen, drapeW, Math.round(seed * 41 + i * 13)),
      i % 2 === 0 ? fMats.hangingMoss : fMats.lianaVine,
      palette,
      { noEdges: true, castShadow: false },
    );
    const rimDist = radius * (0.94 + rng() * 0.08);
    drape.position.set(Math.cos(ang) * rimDist, hEff * 0.12, Math.sin(ang) * rimDist);
    drape.rotation.y = -ang;
    g.add(drape);
  }

  // 6. Emit ONLY 2 merged outward-normal alpha-cutout leaf-card meshes for crisp, airy anime foliage silhouettes!
  if (midCards.length > 0) {
    const midLeafMesh = makeKiriMesh(buildMergedLeafCardsGeo(midCards), species.leafCardMid, palette, {
      noEdges: true,
      name: 'Rooftop_Leaf_Cards_Mid',
    });
    g.add(midLeafMesh);
  }
  if (lightCards.length > 0) {
    const hiLeafMesh = makeKiriMesh(buildMergedLeafCardsGeo(lightCards), accentSpecies.leafCardLight, palette, {
      noEdges: true,
      name: 'Rooftop_Leaf_Cards_Light',
    });
    g.add(hiLeafMesh);
  }

  // Keep reference to buildAAAFoliageTuftCluster clean if tree-shaking checks unused imports
  void buildAAAFoliageTuftCluster;
  return g;
}

/**
 * Builds Kirigakure's iconic curved plum-maroon or slate-indigo pagoda-dome roof cap
 * with flared beveled eaves, dark-steel fascia ring, chamfered under-eave brackets & stepped ring finial!
 */
export function createKiriDomeRoof(
  palette: KiriMaterialPalette,
  radius: number,
  height: number,
  variant: 'plum' | 'indigo',
  opts: { withFinial?: boolean; withBrackets?: boolean; name?: string } = {},
): THREE.Group {
  const g = new THREE.Group();
  g.name = opts.name ?? `Kirigakure_${variant}_Dome_Roof`;

  const roofMat = variant === 'plum' ? palette.plumRoof : palette.indigoRoof;
  // Authentic gentle bell-curve Kirigakure dome profile with beveled rain-drip eave lip
  const pts = [
    new THREE.Vector2(0.01, -0.02),
    new THREE.Vector2(radius * 1.05, -0.02),
    new THREE.Vector2(radius * 1.11, height * 0.03),
    new THREE.Vector2(radius * 1.13, height * 0.09),
    new THREE.Vector2(radius * 1.05, height * 0.22),
    new THREE.Vector2(radius * 0.93, height * 0.52),
    new THREE.Vector2(radius * 0.72, height * 0.8),
    new THREE.Vector2(radius * 0.4, height * 0.96),
    new THREE.Vector2(0.01, height),
  ];
  const latheGeo = new THREE.LatheGeometry(pts, 36);
  latheGeo.computeVertexNormals();
  g.add(makeKiriMesh(latheGeo, roofMat, palette, { edgeAngle: 34, subtleEdges: true }));

  // Beveled dark-steel overhanging eave collar fascia + subtle upper trim bead
  const eave = createBeveledKiriDrumMesh(
    radius * 1.1,
    radius * 1.13,
    Math.max(0.15, height * 0.11),
    palette.steelDark,
    palette,
    { radialSegs: 36, bevel: 0.025, subtleEdges: true },
  );
  eave.position.y = Math.max(0.05, height * 0.045);
  g.add(eave);

  const trimBand = makeKiriMesh(
    new THREE.TorusGeometry(radius * 0.725, Math.max(0.034, radius * 0.018), 8, 36),
    palette.steelDark,
    palette,
    { noEdges: true },
  );
  trimBand.rotation.x = Math.PI / 2;
  trimBand.position.y = height * 0.8;
  g.add(trimBand);

  if (opts.withBrackets) {
    const count = Math.max(10, Math.round(radius * 4.5));
    const bGeo = createBeveledKiriBlockGeo(0.11, 0.26, 0.36, 0.02, 0.015);
    for (let i = 0; i < count; i++) {
      const ang = (i / count) * Math.PI * 2;
      const br = makeKiriMesh(bGeo, palette.steelDark, palette, { noEdges: true });
      br.position.set(Math.sin(ang) * radius * 0.96, -0.05, Math.cos(ang) * radius * 0.96);
      br.rotation.y = ang;
      g.add(br);
    }
  }

  if (opts.withFinial) {
    const base = createBeveledKiriDrumMesh(
      radius * 0.13,
      radius * 0.23,
      height * 0.17,
      palette.steelDark,
      palette,
      { radialSegs: 18, bevel: 0.02, subtleEdges: true },
    );
    base.position.y = height + height * 0.04;
    g.add(base);

    const collar = makeKiriMesh(
      new THREE.TorusGeometry(radius * 0.13, 0.034, 8, 18),
      palette.steelTrim,
      palette,
      { noEdges: true },
    );
    collar.rotation.x = Math.PI / 2;
    collar.position.y = height + height * 0.13;
    g.add(collar);

    const spireH = Math.max(0.7, height * 0.52);
    const spire = makeKiriMesh(
      new THREE.CylinderGeometry(0.024, 0.065, spireH, 12),
      palette.steelTrim,
      palette,
      { noEdges: true },
    );
    spire.position.y = height + spireH * 0.5 + height * 0.08;
    g.add(spire);
  }

  return g;
}

/**
 * Builds a gracefully curved ribbed Kirigakure pagoda/barrel roof for rectangular halls,
 * Main Gatehouse lintels, Armory forge halls & bathhouse porticos.
 * Upgraded with machined-bevel gable edges, solid recessed gable tympanum walls with dark-steel
 * louver vents, chamfered dark-steel ridge beam, stepped end finials, and beveled fascia gutters!
 */
export function createCurvedKiriGableRoof(
  palette: KiriMaterialPalette,
  width: number,
  depth: number,
  height: number,
  variant: 'plum' | 'indigo',
  name = 'Kiri_Curved_Roof',
): THREE.Group {
  const g = new THREE.Group();
  g.name = name;

  const halfD = depth * 0.5;
  const shape = new THREE.Shape();
  shape.moveTo(-halfD, 0);
  shape.quadraticCurveTo(-halfD * 0.45, height * 0.25, 0, height);
  shape.quadraticCurveTo(halfD * 0.45, height * 0.25, halfD, 0);
  shape.lineTo(halfD, -0.15);
  shape.quadraticCurveTo(halfD * 0.45, height * 0.25 - 0.16, 0, height - 0.18);
  shape.quadraticCurveTo(-halfD * 0.45, height * 0.25 - 0.16, -halfD, -0.15);
  shape.closePath();

  const innerW = Math.max(0.24, width - 0.08);
  const geo = new THREE.ExtrudeGeometry(shape, {
    depth: innerW,
    bevelEnabled: true,
    bevelThickness: 0.04,
    bevelSize: 0.03,
    bevelSegments: 2,
    curveSegments: 18,
  });
  geo.translate(0, 0, -innerW * 0.5);
  geo.rotateY(Math.PI / 2);

  // Align roof ribbing cleanly across the extruded slope
  const uv = geo.getAttribute('uv');
  const pos = geo.getAttribute('position');
  for (let i = 0; i < uv.count; i++) {
    uv.setXY(i, (pos.getX(i) + width * 0.5) * 0.35, pos.getY(i) * 0.65);
  }
  uv.needsUpdate = true;
  geo.computeVertexNormals();

  const mat = variant === 'plum' ? palette.plumRoof : palette.indigoRoof;
  g.add(makeKiriMesh(geo, mat, palette, { edgeAngle: 34, subtleEdges: true }));

  // Recessed solid concrete gable tympanum filling the arch cavity under the overhanging gable eaves
  const tympShape = new THREE.Shape();
  const tympHalfD = Math.max(0.35, halfD - 0.16);
  tympShape.moveTo(-tympHalfD, -0.15);
  tympShape.quadraticCurveTo(-tympHalfD * 0.45, height * 0.23, 0, height - 0.16);
  tympShape.quadraticCurveTo(tympHalfD * 0.45, height * 0.23, tympHalfD, -0.15);
  tympShape.closePath();

  const tympSpan = Math.max(0.18, width - 0.36);
  const tympGeo = new THREE.ExtrudeGeometry(tympShape, {
    depth: tympSpan,
    bevelEnabled: false,
    curveSegments: 16,
  });
  tympGeo.translate(0, 0, -tympSpan * 0.5);
  tympGeo.rotateY(Math.PI / 2);
  g.add(
    makeKiriMesh(tympGeo, palette.concreteLight, palette, {
      name: `${name}_Gable_Tympanum`,
      subtleEdges: true,
    }),
  );

  // Recessed dark-steel gable vent louvers at both gable ends
  const ventLen = Math.min(1.5, tympHalfD * 0.92);
  for (const sx of [-1, 1]) {
    const louver = createBeveledKiriBlockMesh(0.06, 0.16, ventLen, palette.steelDark, palette, {
      cornerRadius: 0.015,
      bevelSize: 0.012,
      noEdges: true,
    });
    louver.position.set(sx * (tympSpan * 0.5 + 0.015), height * 0.34, 0);
    g.add(louver);
  }

  // Chamfered dark-steel ridge beam & stepped end finials
  const ridge = createBeveledKiriBlockMesh(width + 0.26, 0.17, 0.28, palette.steelDark, palette, {
    cornerRadius: 0.04,
    bevelSize: 0.025,
    subtleEdges: true,
  });
  ridge.position.y = height + 0.04;
  g.add(ridge);

  for (const sx of [-1, 1]) {
    const ornament = createBeveledKiriDrumMesh(
      0.085,
      0.13,
      0.34,
      palette.steelTrim,
      palette,
      { radialSegs: 12, bevel: 0.02, noEdges: true },
    );
    ornament.position.set(sx * (width * 0.5 + 0.06), height + 0.17, 0);
    g.add(ornament);
  }

  // Beveled dark-steel front & back fascia rain gutters
  for (const sz of [-1, 1]) {
    const gutter = createBeveledKiriBlockMesh(
      width + 0.14,
      0.14,
      0.15,
      palette.steelDark,
      palette,
      { cornerRadius: 0.025, bevelSize: 0.018, subtleEdges: true },
    );
    gutter.position.set(0, -0.07, sz * halfD);
    g.add(gutter);
  }

  return g;
}

/**
 * Adds Kirigakure's iconic rhythmic horizontal concrete stone collar bands up a cylinder tower.
 * Uses lathe-beveled collar profiles so every horizontal band catches crisp top/bottom light.
 */
export function addKiriHorizontalBands(
  parent: THREE.Group,
  palette: KiriMaterialPalette,
  radius: number,
  yStart: number,
  yEnd: number,
  step = 1.6,
  segs = 28,
): void {
  const geo = createBeveledKiriDrumGeo(
    radius + 0.088,
    radius + 0.098,
    0.16,
    Math.max(24, segs),
    0.028,
  );
  for (let y = yStart; y <= yEnd + 0.01; y += step) {
    const band = makeKiriMesh(geo, palette.concreteLight, palette, {
      subtleEdges: true,
      edgeAngle: 46,
      castShadow: false,
    });
    band.position.y = y;
    parent.add(band);
  }
}

/**
 * Builds an architectural Kirigakure rainwater downspout with beveled iron wall collars & bottom drain shoe.
 */
export function createRainDownspout(
  palette: KiriMaterialPalette,
  height: number,
): THREE.Group {
  const g = new THREE.Group();
  const pipe = makeKiriMesh(
    new THREE.CylinderGeometry(0.052, 0.052, height, 10),
    palette.steelDark,
    palette,
    { noEdges: true },
  );
  pipe.position.y = height * 0.5;
  g.add(pipe);

  const collarCount = Math.max(2, Math.floor(height / 1.8));
  const collarGeo = createBeveledKiriDrumGeo(0.085, 0.085, 0.09, 12, 0.016);
  for (let i = 1; i <= collarCount; i++) {
    const collar = makeKiriMesh(collarGeo, palette.steelTrim, palette, { noEdges: true });
    collar.position.y = (i / (collarCount + 1)) * height;
    g.add(collar);
  }

  const shoe = createBeveledKiriBlockMesh(0.13, 0.15, 0.24, palette.steelDark, palette, {
    cornerRadius: 0.025,
    bevelSize: 0.018,
    noEdges: true,
  });
  shoe.position.set(0, 0.1, 0.07);
  g.add(shoe);

  return g;
}

/**
 * Builds Kirigakure's circular '水' (Water / Mizukage) Crest Medallion facing +Z
 * with lathe-beveled plum bezel, dark-steel inner ring, and perimeter mounting rivets.
 */
export function createWaterCrestMedallion(
  palette: KiriMaterialPalette,
  scale = 1.0,
): THREE.Group {
  const g = new THREE.Group();
  g.name = 'Kirigakure_Water_Crest';

  const outerBezel = createBeveledKiriDrumGeo(0.86 * scale, 0.91 * scale, 0.2 * scale, 32, 0.03 * scale);
  outerBezel.rotateX(Math.PI / 2);
  g.add(makeKiriMesh(outerBezel, palette.plumRoof, palette, { subtleEdges: true, edgeAngle: 46 }));

  const innerRing = createBeveledKiriDrumGeo(0.75 * scale, 0.76 * scale, 0.24 * scale, 32, 0.022 * scale);
  innerRing.rotateX(Math.PI / 2);
  g.add(makeKiriMesh(innerRing, palette.steelDark, palette, { noEdges: true }));

  // Four iron mounting studs on the bezel cardinal points
  const studGeo = new THREE.SphereGeometry(0.038 * scale, 8, 6);
  for (let i = 0; i < 4; i++) {
    const ang = (i / 4) * Math.PI * 2 + Math.PI * 0.25;
    const stud = makeKiriMesh(studGeo, palette.steelTrim, palette, { noEdges: true });
    stud.position.set(Math.cos(ang) * 0.81 * scale, Math.sin(ang) * 0.81 * scale, 0.095 * scale);
    g.add(stud);
  }

  // Upright CircleGeometry facing +Z so the '水' kanji always renders right-side-up!
  const face = new THREE.Mesh(new THREE.CircleGeometry(0.69 * scale, 32), palette.waterCrest);
  face.position.z = 0.132 * scale;
  g.add(face);

  return g;
}

/**
 * Ceremonial Kirigakure hanging 4-wave mist banner with beveled cloth, steel crossbar, finials & lower weight rod.
 */
export function createKiriBanner(
  palette: KiriMaterialPalette,
  width = 0.64,
  height = 2.2,
  name = 'Kiri_Ceremonial_Banner',
): THREE.Group {
  const g = new THREE.Group();
  g.name = name;

  const cloth = makeKiriMesh(
    new THREE.BoxGeometry(width, height, 0.048),
    palette.bannerSilver,
    palette,
    { subtleEdges: true },
  );
  g.add(cloth);

  const topBar = makeKiriMesh(
    new THREE.CylinderGeometry(0.038, 0.038, width + 0.26, 10),
    palette.steelDark,
    palette,
    { noEdges: true },
  );
  topBar.rotation.z = Math.PI / 2;
  topBar.position.y = height * 0.5 + 0.032;
  g.add(topBar);

  for (const sx of [-1, 1]) {
    const cap = makeKiriMesh(
      new THREE.SphereGeometry(0.052, 8, 6),
      palette.steelTrim,
      palette,
      { noEdges: true },
    );
    cap.position.set(sx * (width * 0.5 + 0.14), height * 0.5 + 0.032, 0);
    g.add(cap);
  }

  const botBar = makeKiriMesh(
    new THREE.CylinderGeometry(0.03, 0.03, width + 0.14, 10),
    palette.steelTrim,
    palette,
    { noEdges: true },
  );
  botBar.rotation.z = Math.PI / 2;
  botBar.position.y = -height * 0.5 - 0.022;
  g.add(botBar);

  return g;
}

/**
 * Framed Kirigakure commercial signboard with machined-bevel dark-steel & steel-trim casing
 * mounting an upright PlaneGeometry facing +Z.
 */
export function createKiriSignboard(
  palette: KiriMaterialPalette,
  signMat: THREE.Material,
  w: number,
  h: number,
  name = 'Kiri_Commercial_Sign',
): THREE.Group {
  const g = new THREE.Group();
  g.name = name;

  const frame = createBeveledKiriBlockMesh(w + 0.24, h + 0.22, 0.18, palette.steelDark, palette, {
    cornerRadius: 0.06,
    bevelSize: 0.028,
    subtleEdges: true,
  });
  g.add(frame);

  const trim = createBeveledKiriBlockMesh(w + 0.08, h + 0.06, 0.2, palette.steelTrim, palette, {
    cornerRadius: 0.03,
    bevelSize: 0.016,
    noEdges: true,
  });
  g.add(trim);

  const face = new THREE.Mesh(new THREE.PlaneGeometry(w, h), signMat);
  face.position.z = 0.108;
  g.add(face);

  return g;
}

/**
 * Damp misty conifer pine tree for karst sea-stacks & terraced gardens.
 */
export function createMistyPine(
  _palette: KiriMaterialPalette,
  scale = 1.0,
  darkVariant = false,
): THREE.Group {
  return buildAAANiwakiPine({
    species: 'kiriPine',
    scale,
    darkVariant,
    windswept: true,
    seed: Math.round(scale * 100) + (darkVariant ? 29 : 7),
    highDetail: false,
  });
}

/**
 * Warm rain-hooded Kirigakure street/harbor lantern with suspension stem, beveled pagoda cap,
 * glowing 12-sided globe, iron ring & bottom drop finial.
 */
export function createKiriLantern(palette: KiriMaterialPalette, scale = 1.0): THREE.Group {
  const g = new THREE.Group();

  const stem = makeKiriMesh(
    new THREE.CylinderGeometry(0.018 * scale, 0.018 * scale, 0.14 * scale, 8),
    palette.steelDark,
    palette,
    { noEdges: true },
  );
  stem.position.y = 0.34 * scale;
  g.add(stem);

  const cap = makeKiriMesh(
    new THREE.ConeGeometry(0.23 * scale, 0.16 * scale, 12),
    palette.steelDark,
    palette,
    { noEdges: true },
  );
  cap.position.y = 0.24 * scale;
  g.add(cap);

  const capRim = makeKiriMesh(
    new THREE.TorusGeometry(0.22 * scale, 0.016 * scale, 6, 12),
    palette.steelTrim,
    palette,
    { noEdges: true },
  );
  capRim.rotation.x = Math.PI / 2;
  capRim.position.y = 0.165 * scale;
  g.add(capRim);

  const globe = makeKiriMesh(
    new THREE.CylinderGeometry(0.12 * scale, 0.102 * scale, 0.29 * scale, 12),
    palette.lanternGlow,
    palette,
    { noEdges: true },
  );
  globe.position.y = 0.04 * scale;
  g.add(globe);

  const ring = makeKiriMesh(
    new THREE.TorusGeometry(0.122 * scale, 0.015 * scale, 6, 12),
    palette.steelDark,
    palette,
    { noEdges: true },
  );
  ring.rotation.x = Math.PI / 2;
  ring.position.y = 0.04 * scale;
  g.add(ring);

  const base = createBeveledKiriDrumMesh(
    0.125 * scale,
    0.085 * scale,
    0.085 * scale,
    palette.steelDark,
    palette,
    { radialSegs: 12, bevel: 0.015 * scale, noEdges: true },
  );
  base.position.y = -0.13 * scale;
  g.add(base);

  const finial = makeKiriMesh(
    new THREE.SphereGeometry(0.032 * scale, 8, 6),
    palette.steelTrim,
    palette,
    { noEdges: true },
  );
  finial.position.y = -0.19 * scale;
  g.add(finial);

  return g;
}

/**
 * Layered volumetric silver-teal Kirigakure sea-fog ribbon cluster (soft, low-lying & misty).
 */
export function createMistPlumeCluster(
  palette: KiriMaterialPalette,
  radiusX: number,
  radiusZ: number,
  height: number,
  seed = 1,
): THREE.Group {
  const g = new THREE.Group();
  g.name = 'Kirigakure_Mist_Plume';

  const baseR = Math.min(radiusX, radiusZ) * 0.44;
  const hFactor = height / Math.max(1.2, Math.min(radiusX, radiusZ) * 0.45);

  const underPuffs: Array<[number, number, number, number, number]> = [
    [0.06, 0.18, 0.04, 0.96, 0.22],
    [-0.56, 0.16, 0.22, 0.8, 0.2],
    [0.58, 0.16, -0.22, 0.82, 0.2],
  ];
  underPuffs.forEach(([px, py, pz, sr, sy], idx) => {
    const rot = (seed * 1.4 + idx * 1.2) % (Math.PI * 2);
    const rx = Math.cos(rot) * px * radiusX - Math.sin(rot) * pz * radiusZ;
    const rz = Math.sin(rot) * px * radiusX + Math.cos(rot) * pz * radiusZ;
    const p = makeKiriMesh(
      new THREE.IcosahedronGeometry(baseR * sr, 2),
      palette.mistShadow,
      palette,
      { noEdges: true, castShadow: false, receiveShadow: false },
    );
    p.scale.set(1.62, sy * hFactor, 1.45);
    p.position.set(rx, Math.max(0.28, py * height), rz);
    g.add(p);
  });

  const upperPuffs: Array<[number, number, number, number, number]> = [
    [0, 0.4, 0, 1.05, 0.36],
    [-0.58, 0.34, 0.28, 0.86, 0.32],
    [0.6, 0.35, -0.2, 0.88, 0.33],
    [0.24, 0.5, 0.38, 0.72, 0.3],
    [-0.34, 0.48, -0.36, 0.74, 0.28],
  ];
  upperPuffs.forEach(([px, py, pz, sr, sy], idx) => {
    const rot = (seed * 1.4 + idx * 0.9) % (Math.PI * 2);
    const rx = Math.cos(rot) * px * radiusX - Math.sin(rot) * pz * radiusZ;
    const rz = Math.sin(rot) * px * radiusX + Math.cos(rot) * pz * radiusZ;
    const p = makeKiriMesh(
      new THREE.IcosahedronGeometry(baseR * sr, 2),
      palette.mistWhite,
      palette,
      { noEdges: true, castShadow: false, receiveShadow: false },
    );
    p.scale.set(1.52, sy * hFactor, 1.36);
    p.position.set(rx, Math.max(0.36, py * height), rz);
    g.add(p);
  });

  return g;
}

/**
 * Reusable straight tubular steel pipe railing with post base boots for Kirigakure walkways, balconies & piers.
 */
export function createKiriStraightRailing(
  palette: KiriMaterialPalette,
  length: number,
  height = 0.72,
  postCount = 4,
): THREE.Group {
  const g = new THREE.Group();
  const topRail = makeKiriMesh(
    new THREE.CylinderGeometry(0.032, 0.032, length + 0.06, 10),
    palette.steelDark,
    palette,
    { noEdges: true },
  );
  topRail.rotation.z = Math.PI / 2;
  topRail.position.y = height;
  g.add(topRail);

  const midRail = makeKiriMesh(
    new THREE.CylinderGeometry(0.022, 0.022, length, 8),
    palette.steelTrim,
    palette,
    { noEdges: true },
  );
  midRail.rotation.z = Math.PI / 2;
  midRail.position.y = height * 0.52;
  g.add(midRail);

  const postGeo = new THREE.CylinderGeometry(0.028, 0.032, height, 8);
  const bootGeo = new THREE.CylinderGeometry(0.052, 0.06, 0.055, 8);
  for (let i = 0; i <= postCount; i++) {
    const x = -length * 0.5 + (i / postCount) * length;
    const post = makeKiriMesh(postGeo, palette.steelDark, palette, { noEdges: true });
    post.position.set(x, height * 0.5, 0);
    g.add(post);

    const boot = makeKiriMesh(bootGeo, palette.steelTrim, palette, { noEdges: true });
    boot.position.set(x, 0.028, 0);
    g.add(boot);
  }
  return g;
}
