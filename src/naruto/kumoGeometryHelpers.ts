import * as THREE from 'three';
import { KumoMaterialPalette } from './kumoMaterials';
import { buildAAANiwakiPine } from './narutoFoliageEngine';

export interface KumoMeshOpts {
  name?: string;
  edgeAngle?: number;
  subtleEdges?: boolean;
  noEdges?: boolean;
  castShadow?: boolean;
  receiveShadow?: boolean;
}

/**
 * Wraps a BufferGeometry + Material into a Mesh with crisp manga/anime crease outlines.
 * Outlines are tagged `userData.isInkOutline = true` so they can be toggled or stripped on GLB export.
 */
export function makeKumoMesh(
  geometry: THREE.BufferGeometry,
  material: THREE.Material | THREE.Material[],
  palette: KumoMaterialPalette,
  options: KumoMeshOpts = {},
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
 * AAA Machined-Chamfer Steel / Stone Architectural Block (centered at origin like BoxGeometry).
 * Eliminates harsh 90-degree primitive box corners with crisp beveled steel chamfers and
 * normalized world-scale UVs so fluted steel, ochre H-beam plaster, and stone tiles wrap cleanly.
 */
export function createBeveledSteelBlockGeo(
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
    // Crisp architectural chamfered-corner footprint (machined steel aesthetic)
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

  // World-scale tri-planar UV normalization so steel ribs, stone tiles & ochre panels never stretch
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

/** Convenience wrapper building a machined-chamfer steel/stone architectural block mesh */
export function createBeveledSteelBlockMesh(
  width: number,
  height: number,
  depth: number,
  mat: THREE.Material,
  palette: KumoMaterialPalette,
  opts: KumoMeshOpts & { cornerRadius?: number; bevelSize?: number } = {},
): THREE.Mesh {
  const geo = createBeveledSteelBlockGeo(width, height, depth, opts.cornerRadius, opts.bevelSize);
  return makeKumoMesh(geo, mat, palette, {
    ...opts,
    subtleEdges: opts.subtleEdges ?? true,
    edgeAngle: opts.edgeAngle ?? 46,
  });
}

/**
 * AAA Machined-Bevel Steel / Stone Cylinder Drum (centered vertically at origin like CylinderGeometry).
 * Adds crisp chamfered top & bottom collar flanges so tower rings, pylons, fascia bands, and
 * cylindrical guest wings catch metallic rim highlights cleanly without razor-sharp ends.
 */
export function createBeveledSteelDrumGeo(
  rTop: number,
  rBot: number,
  height: number,
  radialSegs = 28,
  bevel = 0.08,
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

/** Convenience wrapper building a machined-bevel cylindrical steel/stone drum mesh */
export function createBeveledSteelDrumMesh(
  rTop: number,
  rBot: number,
  height: number,
  mat: THREE.Material,
  palette: KumoMaterialPalette,
  opts: KumoMeshOpts & { radialSegs?: number; bevel?: number } = {},
): THREE.Mesh {
  const geo = createBeveledSteelDrumGeo(
    rTop,
    rBot,
    height,
    opts.radialSegs ?? 28,
    opts.bevel ?? 0.08,
  );
  return makeKumoMesh(geo, mat, palette, {
    ...opts,
    subtleEdges: opts.subtleEdges ?? true,
    edgeAngle: opts.edgeAngle ?? 46,
  });
}

/**
 * Authentic Kumogakure 3D Structural Steel H-Beam Column!
 * Features distinct front/back flanges, recessed central web, bolted base gusset shoe,
 * and top capital plate — replacing flat square boxes on H-beam walls & arcades.
 */
export function createSteelHBeamColumn(
  palette: KumoMaterialPalette,
  height: number,
  width = 0.26,
  depth = 0.28,
  mat?: THREE.Material,
): THREE.Group {
  const g = new THREE.Group();
  const beamMat = mat ?? palette.steelDark;
  const flangeT = Math.max(0.055, depth * 0.26);
  const webW = Math.max(0.08, width * 0.44);

  // Central recessed web
  const web = makeKumoMesh(
    new THREE.BoxGeometry(webW, height, Math.max(0.04, depth - flangeT * 1.4)),
    palette.steelTrim,
    palette,
    { noEdges: true },
  );
  g.add(web);

  // Front & back protruding steel flanges
  for (const sz of [-1, 1]) {
    const flange = createBeveledSteelBlockMesh(
      width,
      height,
      flangeT,
      beamMat,
      palette,
      { cornerRadius: 0.02, bevelSize: 0.015, subtleEdges: true, edgeAngle: 48 },
    );
    flange.position.z = sz * (depth * 0.5 - flangeT * 0.5);
    g.add(flange);
  }

  // Grounded bolted base anchor shoe & top capital flange plate
  const shoe = createBeveledSteelBlockMesh(
    width + 0.1,
    0.12,
    depth + 0.1,
    palette.steelDark,
    palette,
    { cornerRadius: 0.03, bevelSize: 0.02, noEdges: true },
  );
  shoe.position.y = -height * 0.5 + 0.06;
  g.add(shoe);

  const cap = createBeveledSteelBlockMesh(
    width + 0.08,
    0.1,
    depth + 0.08,
    palette.steelDark,
    palette,
    { cornerRadius: 0.025, bevelSize: 0.02, noEdges: true },
  );
  cap.position.y = height * 0.5 - 0.05;
  g.add(cap);

  return g;
}

/**
 * AAA Recessed Steel-and-Gold Kumogakure Window Bay!
 * Adds genuine 3D steel surround, protruding golden header sun-visor, lower sill ledge,
 * and recessed illuminated window grid pane.
 */
export function createRecessedKumoWindow(
  palette: KumoMaterialPalette,
  width: number,
  height: number,
  depth = 0.2,
): THREE.Group {
  const g = new THREE.Group();

  const frame = createBeveledSteelBlockMesh(
    width + 0.22,
    height + 0.2,
    depth,
    palette.steelDark,
    palette,
    { cornerRadius: 0.04, bevelSize: 0.025, noEdges: true },
  );
  g.add(frame);

  const pane = makeKumoMesh(
    new THREE.BoxGeometry(width, height, 0.06),
    palette.windowGrid,
    palette,
    { noEdges: true },
  );
  pane.position.z = depth * 0.5 - 0.012;
  g.add(pane);

  // Golden-brass upper hood visor & lower steel sill drip ledge
  const hood = createBeveledSteelBlockMesh(
    width + 0.32,
    0.1,
    depth + 0.14,
    palette.raikageGold,
    palette,
    { cornerRadius: 0.03, bevelSize: 0.02, noEdges: true },
  );
  hood.position.set(0, height * 0.5 + 0.09, 0.05);
  g.add(hood);

  const sill = createBeveledSteelBlockMesh(
    width + 0.28,
    0.09,
    depth + 0.1,
    palette.steelTrim,
    palette,
    { cornerRadius: 0.025, bevelSize: 0.018, noEdges: true },
  );
  sill.position.set(0, -height * 0.5 - 0.08, 0.04);
  g.add(sill);

  return g;
}

/**
 * AAA Recessed Armored / Timber Kumogakure Entry Door Assembly!
 * Beveled heavy steel surround, golden lintel trim bar, recessed door leaf with horizontal
 * reinforcement bars, and brass door handle.
 */
export function createRecessedKumoDoor(
  palette: KumoMaterialPalette,
  width: number,
  height: number,
  depth = 0.22,
  leafMat?: THREE.Material,
): THREE.Group {
  const g = new THREE.Group();

  // Outer beveled dark-steel jamb casing
  const casing = createBeveledSteelBlockMesh(
    width + 0.22,
    height + 0.16,
    depth,
    palette.steelDark,
    palette,
    { cornerRadius: 0.04, bevelSize: 0.03, subtleEdges: true, edgeAngle: 48 },
  );
  casing.position.y = (height + 0.16) * 0.5;
  g.add(casing);

  // Recessed door leaf
  const leaf = createBeveledSteelBlockMesh(
    width,
    height,
    0.08,
    leafMat ?? palette.woodTimber,
    palette,
    { cornerRadius: 0.02, bevelSize: 0.015, noEdges: true },
  );
  leaf.position.set(0, height * 0.5 + 0.02, depth * 0.5 - 0.02);
  g.add(leaf);

  // Golden structural header bar above doorway
  const header = createBeveledSteelBlockMesh(
    width + 0.3,
    0.11,
    depth + 0.08,
    palette.raikageGold,
    palette,
    { cornerRadius: 0.025, bevelSize: 0.02, noEdges: true },
  );
  header.position.set(0, height + 0.14, 0.03);
  g.add(header);

  // Horizontal steel kickplate & mid-rail + brass door pull bar
  const kick = makeKumoMesh(
    new THREE.BoxGeometry(width - 0.06, 0.14, 0.04),
    palette.steelTrim,
    palette,
    { noEdges: true },
  );
  kick.position.set(0, 0.14, depth * 0.5 + 0.02);
  g.add(kick);

  const handle = makeKumoMesh(
    new THREE.CylinderGeometry(0.024, 0.024, 0.28, 8),
    palette.raikageGold,
    palette,
    { noEdges: true },
  );
  handle.position.set(width * 0.34, height * 0.48, depth * 0.5 + 0.045);
  g.add(handle);

  return g;
}

/**
 * Deterministic faceted alpine limestone mountain peak (Images 2 & 6).
 * Strictly flat-bottomed at y = 0, sculpted jagged vertical ridge strata, and tapered summit.
 */
export function createAlpinePeakMesh(
  palette: KumoMaterialPalette,
  opts: {
    baseRadius: number;
    topRadius: number;
    height: number;
    radialSegs?: number;
    heightSegs?: number;
    seed?: number;
    flatTop?: boolean;
    material?: THREE.Material;
    name?: string;
  },
): THREE.Mesh {
  const rSegs = Math.max(12, opts.radialSegs ?? 15);
  const hSegs = Math.max(7, opts.heightSegs ?? 8);
  const topR = opts.flatTop ? Math.max(0.18, opts.topRadius) : Math.max(0.08, opts.topRadius * 0.32);
  const geo = new THREE.CylinderGeometry(
    topR,
    opts.baseRadius,
    opts.height,
    rSegs,
    hSegs,
    false,
  );
  // Move bottom flush to y = 0
  geo.translate(0, opts.height * 0.5, 0);

  const pos = geo.getAttribute('position');
  const seed = opts.seed ?? 17;

  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i);
    const y = pos.getY(i);
    const z = pos.getZ(i);
    const r = Math.hypot(x, z);
    const hNorm = THREE.MathUtils.clamp(y / Math.max(0.1, opts.height), 0, 1);

    if (r < 0.001) {
      if (!opts.flatTop && hNorm > 0.95) {
        pos.setY(i, opts.height * 1.035);
      }
      continue;
    }

    const angle = Math.atan2(z, x);

    // Sculpted jagged limestone ridges — grounded cleanly at base, organic rounded summit near peak
    const ridgeA = Math.sin(angle * 3 + seed * 1.3) * 0.14;
    const ridgeB = Math.cos(angle * 5 - seed * 0.7 + hNorm * 2.4) * 0.095;
    const ridgeC = Math.sin(hNorm * Math.PI * 3.5 + angle * 2 + seed) * 0.065;
    let taperWave = 1.0 + (ridgeA + ridgeB + ridgeC) * (1 - hNorm * 0.36);

    // Smooth dome taper over upper 30% for non-flat-top spires
    let nextY = y;
    if (!opts.flatTop && hNorm > 0.68) {
      const crownT = (hNorm - 0.68) / 0.32;
      const dome = Math.cos(crownT * Math.PI * 0.48);
      taperWave *= 0.32 + 0.68 * dome;
      nextY = y + Math.sin(angle * 2 + seed) * opts.height * 0.025 * crownT;
    }

    // Keep y = 0 base vertices strictly at y = 0
    pos.setXYZ(i, x * taperWave, hNorm < 0.01 ? 0 : nextY, z * taperWave);
  }

  pos.needsUpdate = true;
  geo.computeVertexNormals();

  return makeKumoMesh(geo, opts.material ?? palette.alpineRock, palette, {
    name: opts.name ?? 'Alpine_Peak_Rock',
    edgeAngle: 34,
    subtleEdges: true,
  });
}

/**
 * Builds a horizontal circular arc tube strictly in CylinderGeometry angle coordinates:
 * x = sin(ang) * radius, z = cos(ang) * radius. Immune to Torus Euler-angle flips.
 */
export function createArcTubeGeometry(
  radius: number,
  tubeRadius: number,
  arcStart = 0,
  arcLength = Math.PI * 2,
  segments = 28,
): THREE.BufferGeometry {
  const closed = arcLength >= Math.PI * 1.99;
  const pts: THREE.Vector3[] = [];
  const steps = Math.max(10, segments);
  const count = closed ? steps : steps + 1;
  for (let i = 0; i < count; i++) {
    const t = i / steps;
    const ang = arcStart + t * arcLength;
    pts.push(new THREE.Vector3(Math.sin(ang) * radius, 0, Math.cos(ang) * radius));
  }
  const curve = new THREE.CatmullRomCurve3(pts, closed);
  return new THREE.TubeGeometry(curve, steps, tubeRadius, 8, closed);
}

/**
 * Builds Kumogakure's signature outward-flaring stepped cylindrical / inverted-teardrop hull
 * using LatheGeometry with watertight top & bottom caps (Images 5, 6, 7).
 */
export function createLatheHullMesh(
  palette: KumoMaterialPalette,
  profile: Array<[number, number]>, // [radius, y] pairs from bottom to top
  material: THREE.Material,
  opts: {
    segments?: number;
    phiStart?: number;
    phiLength?: number;
    name?: string;
    edgeAngle?: number;
    subtleEdges?: boolean;
  } = {},
): THREE.Mesh {
  const pts = profile.map(([r, y]) => new THREE.Vector2(Math.max(0, r), y));
  const geo = new THREE.LatheGeometry(
    pts,
    opts.segments ?? 32,
    opts.phiStart ?? 0,
    opts.phiLength ?? Math.PI * 2,
  );
  geo.computeVertexNormals();
  return makeKumoMesh(geo, material, palette, {
    name: opts.name ?? 'Kumo_Fluted_Hull',
    edgeAngle: opts.edgeAngle ?? 36,
    subtleEdges: opts.subtleEdges ?? true,
  });
}

/**
 * Builds a circular safety railing ring with machined base collars, vertical steel balusters,
 * and twin horizontal pipe rails strictly aligned to CylinderGeometry angle coordinates.
 */
export function createCircularRailing(
  palette: KumoMaterialPalette,
  radius: number,
  yBase: number,
  height = 0.75,
  postCount = 18,
  arcStart = 0,
  arcLength = Math.PI * 2,
): THREE.Group {
  const g = new THREE.Group();
  g.name = 'Terrace_Perimeter_Railing';

  const segs = Math.max(16, Math.round((arcLength / (Math.PI * 2)) * 36));
  const topRail = makeKumoMesh(
    createArcTubeGeometry(radius, 0.044, arcStart, arcLength, segs),
    palette.steelDark,
    palette,
    { noEdges: true, castShadow: false },
  );
  topRail.position.y = yBase + height;
  g.add(topRail);

  const midRail = makeKumoMesh(
    createArcTubeGeometry(radius, 0.028, arcStart, arcLength, segs),
    palette.steelTrim,
    palette,
    { noEdges: true, castShadow: false },
  );
  midRail.position.y = yBase + height * 0.52;
  g.add(midRail);

  const postGeo = new THREE.CylinderGeometry(0.036, 0.042, height, 8);
  const bootGeo = new THREE.CylinderGeometry(0.062, 0.072, 0.06, 8);
  const fullCircle = arcLength >= Math.PI * 1.99;
  const count = fullCircle ? postCount : postCount + 1;
  for (let i = 0; i < count; i++) {
    const t = i / postCount;
    const ang = arcStart + t * arcLength;
    const px = Math.sin(ang) * radius;
    const pz = Math.cos(ang) * radius;

    const post = makeKumoMesh(postGeo, palette.steelDark, palette, {
      noEdges: true,
      castShadow: false,
    });
    post.position.set(px, yBase + height * 0.5, pz);
    g.add(post);

    const boot = makeKumoMesh(bootGeo, palette.steelTrim, palette, {
      noEdges: true,
      castShadow: false,
    });
    boot.position.set(px, yBase + 0.03, pz);
    g.add(boot);
  }
  return g;
}

/**
 * Builds a lush clinging alpine mountain pine tree (Images 4 & 6 dark conifer crown clusters)
 * with 4 organically rotated 9-sided bough tiers and deeper shaded lower skirts.
 */
export function createAlpinePine(
  _palette: KumoMaterialPalette,
  scale = 1.0,
  darkVariant = false,
): THREE.Group {
  return buildAAANiwakiPine({
    species: 'kumoPine',
    scale,
    darkVariant,
    seed: Math.round(scale * 100) + (darkVariant ? 17 : 3),
    highDetail: false,
  });
}

/**
 * Builds a layered volumetric anime cumulus cloud puff cluster (Images 2, 5, 6)
 * pairing cool sky-blue shadow belly puffs underneath sunlit crisp white upper billows.
 */
export function createCloudCluster(
  palette: KumoMaterialPalette,
  radiusX: number,
  radiusZ: number,
  height: number,
  seed = 1,
): THREE.Group {
  const g = new THREE.Group();
  g.name = 'Kumogakure_Cloud_Bank';

  const baseR = Math.min(radiusX, radiusZ) * 0.44;
  const hFactor = height / Math.max(1.2, Math.min(radiusX, radiusZ) * 0.45);

  // Lower cool sky-blue shadow underside puffs (classic anime cumulus bottom shading)
  const bellyPuffs: Array<[number, number, number, number, number]> = [
    [0.04, 0.19, 0.04, 0.86, 0.3],
    [-0.48, 0.17, 0.22, 0.7, 0.28],
    [0.52, 0.18, -0.18, 0.74, 0.28],
    [-0.14, 0.18, -0.4, 0.66, 0.27],
  ];
  bellyPuffs.forEach(([px, py, pz, sr, sy], idx) => {
    const rot = (seed * 1.7 + idx * 1.1) % (Math.PI * 2);
    const rx = Math.cos(rot) * px * radiusX - Math.sin(rot) * pz * radiusZ;
    const rz = Math.sin(rot) * px * radiusX + Math.cos(rot) * pz * radiusZ;
    const belly = makeKumoMesh(
      new THREE.IcosahedronGeometry(baseR * sr, 2),
      palette.cloudShadow,
      palette,
      { noEdges: true, castShadow: false, receiveShadow: false },
    );
    belly.scale.set(1.36, sy * hFactor, 1.24);
    belly.position.set(rx, Math.max(0.28, py * height), rz);
    g.add(belly);
  });

  // Sunlit crisp white upper billow domes
  const puffs: Array<[number, number, number, number, number]> = [
    [0, 0.46, 0, 1.0, 0.56],
    [-0.52, 0.37, 0.24, 0.78, 0.48],
    [0.54, 0.41, -0.18, 0.82, 0.52],
    [0.18, 0.6, 0.34, 0.68, 0.46],
    [-0.28, 0.54, -0.34, 0.72, 0.45],
    [0.72, 0.32, 0.26, 0.6, 0.38],
    [-0.74, 0.3, -0.16, 0.58, 0.36],
  ];

  puffs.forEach(([px, py, pz, sr, sy], idx) => {
    const rot = (seed * 1.7 + idx * 0.9) % (Math.PI * 2);
    const rx = Math.cos(rot) * px * radiusX - Math.sin(rot) * pz * radiusZ;
    const rz = Math.sin(rot) * px * radiusX + Math.cos(rot) * pz * radiusZ;
    const sphere = makeKumoMesh(
      new THREE.IcosahedronGeometry(baseR * sr, 2),
      palette.cloudWhite,
      palette,
      { noEdges: true, castShadow: false, receiveShadow: false },
    );
    sphere.scale.set(1.25, sy * hFactor, 1.14);
    sphere.position.set(rx, Math.max(0.38, py * height), rz);
    g.add(sphere);
  });

  return g;
}

/**
 * Builds Kumogakure's signature Raikage '雷' Crest Arch & Medallion Badge (Image 5)
 * with machined bevels, brass trim collar, cobalt shield, bolted rivets, and crisp 雷 disc.
 */
export function createRaikageCrestAssembly(
  palette: KumoMaterialPalette,
  scale = 1.0,
): THREE.Group {
  const g = new THREE.Group();
  g.name = 'Raikage_Lightning_Crest';

  // Yellow arched hood frame behind the blue badge
  const archShape = new THREE.Shape();
  archShape.moveTo(-1.18 * scale, -0.78 * scale);
  archShape.lineTo(1.18 * scale, -0.78 * scale);
  archShape.lineTo(1.06 * scale, 0.05 * scale);
  archShape.absarc(0, 0.05 * scale, 1.06 * scale, 0, Math.PI, false);
  archShape.closePath();

  const hoodGeo = new THREE.ExtrudeGeometry(archShape, {
    depth: 0.36 * scale,
    bevelEnabled: true,
    bevelThickness: 0.065 * scale,
    bevelSize: 0.055 * scale,
    bevelSegments: 3,
    curveSegments: 24,
  });
  hoodGeo.translate(0, 0, -0.18 * scale);
  const hood = makeKumoMesh(hoodGeo, palette.raikageGold, palette, {
    name: 'Raikage_Crest_Yellow_Arch',
    edgeAngle: 38,
    subtleEdges: true,
  });
  g.add(hood);

  // Cobalt-blue rounded inner shield with bolted corner tabs (Image 5!)
  const badgeShape = new THREE.Shape();
  badgeShape.moveTo(-0.84 * scale, -0.58 * scale);
  badgeShape.lineTo(0.84 * scale, -0.58 * scale);
  badgeShape.lineTo(0.76 * scale, 0.04 * scale);
  badgeShape.absarc(0, 0.04 * scale, 0.76 * scale, 0, Math.PI, false);
  badgeShape.closePath();

  const badgeGeo = new THREE.ExtrudeGeometry(badgeShape, {
    depth: 0.14 * scale,
    bevelEnabled: true,
    bevelThickness: 0.035 * scale,
    bevelSize: 0.035 * scale,
    bevelSegments: 2,
    curveSegments: 22,
  });
  const badge = makeKumoMesh(badgeGeo, palette.cobaltBadge, palette, {
    name: 'Raikage_Crest_Cobalt_Shield',
    edgeAngle: 38,
    subtleEdges: true,
  });
  badge.position.z = 0.18 * scale;
  g.add(badge);

  // Machined beveled cobalt & gold bezel rim behind the medallion disc
  const bezelGeo = createBeveledSteelDrumGeo(0.67 * scale, 0.67 * scale, 0.09 * scale, 32, 0.02 * scale);
  bezelGeo.rotateX(Math.PI / 2);
  const bezel = makeKumoMesh(bezelGeo, palette.cobaltBadge, palette, {
    name: 'Raikage_Medallion_Bezel',
    edgeAngle: 42,
    subtleEdges: true,
  });
  bezel.position.set(0, 0.02 * scale, 0.34 * scale);
  g.add(bezel);

  // Upright CircleGeometry (+Z normal, +Y top) so the kanji '雷' always reads right-side-up!
  const discFace = makeKumoMesh(
    new THREE.CircleGeometry(0.63 * scale, 32),
    palette.raikageCrest,
    palette,
    {
      name: 'Raikage_Kanji_Medallion',
      noEdges: true,
      castShadow: false,
    },
  );
  discFace.position.set(0, 0.02 * scale, 0.398 * scale);
  g.add(discFace);

  // Two riveted steel corner bolts at lower blue shield corners
  const rivetGeo = new THREE.SphereGeometry(0.065 * scale, 10, 8);
  for (const sx of [-1, 1]) {
    const rivet = makeKumoMesh(rivetGeo, palette.steelDark, palette, { noEdges: true });
    rivet.position.set(sx * 0.68 * scale, -0.42 * scale, 0.35 * scale);
    g.add(rivet);
  }

  return g;
}

/**
 * Builds Kumogakure's iconic Summit Lightning Observatory Dome on 4 diagonal quad struts (Image 6!)
 */
export function createSummitObservatoryPod(
  palette: KumoMaterialPalette,
  scale = 1.0,
): { group: THREE.Group; pulseRing: THREE.Mesh } {
  const g = new THREE.Group();
  g.name = 'Summit_Lightning_Observatory';

  // Four splayed steel diagonal struts anchoring into the summit peak with machined foot pads
  const legGeo = new THREE.CylinderGeometry(0.07 * scale, 0.11 * scale, 2.5 * scale, 8);
  for (let i = 0; i < 4; i++) {
    const ang = (i * Math.PI) / 2 + Math.PI / 4;
    const leg = makeKumoMesh(legGeo, palette.steelDark, palette, { noEdges: true });
    leg.position.set(Math.cos(ang) * 0.72 * scale, 1.15 * scale, Math.sin(ang) * 0.72 * scale);
    leg.rotation.z = Math.cos(ang) * 0.24;
    leg.rotation.x = -Math.sin(ang) * 0.24;
    g.add(leg);
  }

  // Central elevator/conduit lattice mast
  const mast = createBeveledSteelDrumMesh(
    0.18 * scale,
    0.24 * scale,
    2.25 * scale,
    palette.steelTrim,
    palette,
    { radialSegs: 12, bevel: 0.04 * scale, subtleEdges: true },
  );
  mast.position.y = 1.12 * scale;
  g.add(mast);

  // Horizontal cross-brace ring
  const brace = makeKumoMesh(
    new THREE.TorusGeometry(0.68 * scale, 0.055 * scale, 8, 24),
    palette.steelDark,
    palette,
    { noEdges: true },
  );
  brace.rotation.x = Math.PI / 2;
  brace.position.y = 1.25 * scale;
  g.add(brace);

  // Golden-brass saucer observation pod (smooth 28-segment machined profile!)
  const pod = createLatheHullMesh(
    palette,
    [
      [0.0, 2.15 * scale],
      [0.72 * scale, 2.22 * scale],
      [1.14 * scale, 2.48 * scale],
      [1.2 * scale, 2.6 * scale],
      [1.18 * scale, 2.86 * scale],
      [1.06 * scale, 3.04 * scale],
      [0.62 * scale, 3.3 * scale],
      [0.0, 3.42 * scale],
    ],
    palette.raikageGold,
    { segments: 28, name: 'Observatory_Gold_Pod', edgeAngle: 42, subtleEdges: true },
  );
  g.add(pod);

  // Glowing observatory visor band around pod equator
  const pulseRing = makeKumoMesh(
    new THREE.CylinderGeometry(1.19 * scale, 1.21 * scale, 0.26 * scale, 28),
    palette.beaconGlow,
    palette,
    { name: 'Observatory_Beacon_Band', noEdges: true },
  );
  pulseRing.position.y = 2.72 * scale;
  g.add(pulseRing);

  // Tall lightning-arrester rod pinnacle with twin ceramic/gold insulator collars
  const spire = makeKumoMesh(
    new THREE.CylinderGeometry(0.03 * scale, 0.095 * scale, 1.45 * scale, 10),
    palette.steelDark,
    palette,
    { name: 'Lightning_Arrester_Spire', noEdges: true },
  );
  spire.position.y = 4.05 * scale;
  g.add(spire);

  for (const iy of [3.75, 4.18]) {
    const collar = makeKumoMesh(
      new THREE.TorusGeometry(0.11 * scale, 0.035 * scale, 8, 16),
      palette.raikageGold,
      palette,
      { noEdges: true },
    );
    collar.rotation.x = Math.PI / 2;
    collar.position.y = iy * scale;
    g.add(collar);
  }

  const orb = makeKumoMesh(
    new THREE.SphereGeometry(0.14 * scale, 14, 12),
    palette.beaconGlow,
    palette,
    { noEdges: true },
  );
  orb.position.y = 4.78 * scale;
  g.add(orb);

  return { group: g, pulseRing };
}

/**
 * Builds a chamfered braced timber supply crate (Image 4 foreground).
 */
export function createSupplyCrate(
  palette: KumoMaterialPalette,
  w = 0.85,
  h = 0.68,
  d = 0.72,
): THREE.Mesh {
  const m = createBeveledSteelBlockMesh(w, h, d, palette.woodCrate, palette, {
    name: 'Shinobi_Supply_Crate',
    cornerRadius: 0.035,
    bevelSize: 0.025,
    edgeAngle: 44,
    subtleEdges: true,
  });
  m.position.y = h * 0.5;
  return m;
}
