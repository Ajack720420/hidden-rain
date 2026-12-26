import * as THREE from 'three';
import { SoulSocietyMaterialPalette } from './mangaMaterials';
import { makeInkedMesh } from './geometryHelpers';
import {
  CanopyLobeSpec,
  createNormalTransferredLeafCloudGeometry,
  mulberry32,
} from './foliageHelpers';

/**
 * Ensures any closed indexed BufferGeometry has strictly positive (outward-facing) signed volume.
 */
function ensureOutwardWinding(geo: THREE.BufferGeometry): THREE.BufferGeometry {
  const pos = geo.getAttribute('position');
  const idx = geo.getIndex();
  if (!pos || !idx) return geo;

  const a = new THREE.Vector3();
  const b = new THREE.Vector3();
  const c = new THREE.Vector3();
  const cross = new THREE.Vector3();
  let signedVol = 0;
  const arr = idx.array;

  for (let i = 0; i < arr.length; i += 3) {
    a.fromBufferAttribute(pos, arr[i]);
    b.fromBufferAttribute(pos, arr[i + 1]);
    c.fromBufferAttribute(pos, arr[i + 2]);
    cross.crossVectors(b, c);
    signedVol += a.dot(cross) / 6;
  }

  if (signedVol < 0) {
    const flipped = new Uint32Array(arr.length);
    for (let i = 0; i < arr.length; i += 3) {
      flipped[i] = arr[i];
      flipped[i + 1] = arr[i + 2];
      flipped[i + 2] = arr[i + 1];
    }
    geo.setIndex(new THREE.BufferAttribute(flipped, 1));
  }

  geo.computeVertexNormals();
  return geo;
}

/**
 * Builds a 100% watertight, outward-winding, helically fluted crystalline quartz branch or trunk
 * along a 3D CatmullRomCurve3 — giving Hueco Mundo's petrified desert trees and Forest of Menos
 * mega-trunks razor-sharp sculpted bone-quartz bark ridges instead of smooth uniform tubes!
 */
export function createSculptedQuartzBranchGeometry(
  points: THREE.Vector3[],
  rStart: number,
  rEnd: number,
  opts: {
    tubularSegments?: number;
    radialSegments?: number;
    fluteCount?: number;
    fluteAmp?: number;
    twist?: number;
    rootFlare?: number;
    pointedTip?: boolean;
    tipExtension?: number;
  } = {},
): THREE.BufferGeometry {
  const tubularSegments = opts.tubularSegments ?? 12;
  const radialSegments = opts.radialSegments ?? 8;
  const fluteCount = opts.fluteCount ?? 6;
  const fluteAmp = opts.fluteAmp ?? 0.16;
  const twist = opts.twist ?? 0.85;
  const rootFlare = opts.rootFlare ?? 1.32;
  const pointedTip = opts.pointedTip ?? false;
  const tipExtension = opts.tipExtension ?? Math.max(0.18, rEnd * 2.4);

  const curve = new THREE.CatmullRomCurve3(points);
  const frames = curve.computeFrenetFrames(tubularSegments, false);

  const positions: number[] = [];
  const uvs: number[] = [];
  const indices: number[] = [];
  const v = new THREE.Vector3();

  // Keep unique ring vertices (0..radialSegments-1) with NO seam duplicate so every edge has count === 2 (watertight!)
  for (let i = 0; i <= tubularSegments; i++) {
    const t = i / tubularSegments;
    const center = curve.getPointAt(t);
    const N = frames.normals[i];
    const B = frames.binormals[i];
    const flare = i === 0 ? rootFlare : i === 1 ? 1 + (rootFlare - 1) * 0.36 : 1.0;
    const baseR = Math.max(0.014, THREE.MathUtils.lerp(rStart, rEnd, Math.pow(t, 0.82)) * flare);

    for (let j = 0; j < radialSegments; j++) {
      const u = j / radialSegments;
      const theta = u * Math.PI * 2;
      // Sharp crystalline bone-bark ribs twisting gracefully up the trunk
      const ridge = Math.abs(Math.sin(theta * fluteCount * 0.5 + t * twist * Math.PI * 2));
      const radius = baseR * (1 - fluteAmp * 0.45 + fluteAmp * ridge);
      const cos = Math.cos(theta);
      const sin = Math.sin(theta);

      const nx = cos * N.x + sin * B.x;
      const ny = cos * N.y + sin * B.y;
      const nz = cos * N.z + sin * B.z;

      v.set(center.x + radius * nx, center.y + radius * ny, center.z + radius * nz);
      positions.push(v.x, v.y, v.z);
      uvs.push(u * 2, t * 4);
    }
  }

  for (let i = 0; i < tubularSegments; i++) {
    const row0 = i * radialSegments;
    const row1 = (i + 1) * radialSegments;
    for (let j = 0; j < radialSegments; j++) {
      const jNext = (j + 1) % radialSegments;
      const a = row0 + j;
      const b = row1 + j;
      const c = row1 + jNext;
      const d = row0 + jNext;
      indices.push(a, d, b, b, d, c);
    }
  }

  // Watertight base cap
  const startCenter = curve.getPointAt(0);
  const botIdx = positions.length / 3;
  positions.push(startCenter.x, startCenter.y, startCenter.z);
  uvs.push(0.5, 0);
  for (let j = 0; j < radialSegments; j++) {
    const jNext = (j + 1) % radialSegments;
    indices.push(botIdx, j, jNext);
  }

  // Watertight top cap (flat or faceted crystalline pointed apex!)
  const endCenter = curve.getPointAt(1);
  const endTan = curve.getTangentAt(1);
  const tipPos = pointedTip
    ? endCenter.clone().addScaledVector(endTan, tipExtension)
    : endCenter.clone();
  const topIdx = positions.length / 3;
  positions.push(tipPos.x, tipPos.y, tipPos.z);
  uvs.push(0.5, 1);
  const lastRow = tubularSegments * radialSegments;
  for (let j = 0; j < radialSegments; j++) {
    const jNext = (j + 1) % radialSegments;
    indices.push(topIdx, lastRow + jNext, lastRow + j);
  }

  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  geo.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
  geo.setIndex(indices);
  return ensureOutwardWinding(geo);
}

/**
 * Builds a single 100% watertight 6-sided hexagonal chamfered quartz prism crystal spire
 * (hexagonal faceted shaft + angled crown bevel + razor-sharp pyramidal apex + closed bottom cap),
 * completely replacing primitive 5-sided ConeGeometry spikes across Hueco Mundo!
 */
export function createHexQuartzPrismGeometry(
  radius: number,
  height: number,
  sides = 6,
): THREE.BufferGeometry {
  const shaftH = height * 0.66;
  const positions: number[] = [];
  const uvs: number[] = [];
  const indices: number[] = [];

  // Ring 0: base (y = 0)
  for (let j = 0; j < sides; j++) {
    const a = (j / sides) * Math.PI * 2;
    const asym = 1 + (j % 2 === 0 ? 0.08 : -0.06);
    positions.push(Math.cos(a) * radius * asym, 0, Math.sin(a) * radius * asym);
    uvs.push(j / sides, 0);
  }
  // Ring 1: chamfer shoulder (y = shaftH), slightly tapered outward then beveling to point
  for (let j = 0; j < sides; j++) {
    const a = (j / sides) * Math.PI * 2;
    const asym = 1 + (j % 2 === 0 ? 0.08 : -0.06);
    const rTop = radius * 0.88 * asym;
    // Slight natural quartz oblique termination slant
    const ySlant = shaftH + Math.cos(a + 0.5) * radius * 0.22;
    positions.push(Math.cos(a) * rTop, ySlant, Math.sin(a) * rTop);
    uvs.push(j / sides, 0.72);
  }

  // Bottom center & sharp crystalline apex
  const botCenter = sides * 2;
  positions.push(0, 0, 0);
  uvs.push(0.5, 0);

  const apexIdx = botCenter + 1;
  positions.push(radius * 0.06, height, -radius * 0.04);
  uvs.push(0.5, 1);

  for (let j = 0; j < sides; j++) {
    const jNext = (j + 1) % sides;
    const b0 = j;
    const b1 = jNext;
    const t0 = sides + j;
    const t1 = sides + jNext;
    // Side shaft quad
    indices.push(b0, b1, t1, b0, t1, t0);
    // Faceted pyramidal tip triangle
    indices.push(t0, t1, apexIdx);
    // Bottom cap triangle
    indices.push(botCenter, b1, b0);
  }

  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  geo.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
  geo.setIndex(indices);
  return ensureOutwardWinding(geo);
}

/**
 * Adds a multi-spire prismatic hexagonal quartz crystal druse (3–6 asymmetric faceted spires
 * bursting from a unified anchor point) — zero primitive ConeGeometry spikes!
 */
export function addPrismaticQuartzDruse(
  parent: THREE.Group,
  palette: SoulSocietyMaterialPalette,
  opts: {
    x: number;
    y: number;
    z: number;
    scale?: number;
    spires?: number;
    cyanRatio?: number;
    seed?: number;
    name?: string;
    baseNormal?: THREE.Vector3;
  },
): void {
  const s = opts.scale ?? 1.0;
  const count = opts.spires ?? 5;
  const cyanRatio = opts.cyanRatio ?? 0.35;
  const rng = mulberry32(opts.seed ?? 701);

  const druseGroup = new THREE.Group();
  druseGroup.name = opts.name ?? 'Hueco_QuartzDruse';
  druseGroup.position.set(opts.x, opts.y, opts.z);
  if (opts.baseNormal) {
    druseGroup.quaternion.setFromUnitVectors(
      new THREE.Vector3(0, 1, 0),
      opts.baseNormal.clone().normalize(),
    );
  }

  for (let i = 0; i < count; i++) {
    const isHero = i === 0;
    const rad = (isHero ? 0.21 : 0.1 + rng() * 0.085) * s;
    const h = (isHero ? 1.18 : 0.54 + rng() * 0.52) * s;
    const useCyan = isHero ? cyanRatio >= 0.65 : rng() < cyanRatio;
    const mat = useCyan
      ? palette.huecoReishiCyan
      : i % 2 === 0
        ? palette.huecoQuartz
        : palette.huecoAlabaster;

    const spire = makeInkedMesh(
      createHexQuartzPrismGeometry(rad, h, 6),
      mat,
      palette,
      {
        name: `${druseGroup.name}_Prism_${i + 1}`,
        edgeAngle: 24,
        subtleEdges: !isHero,
      },
    );

    if (!isHero) {
      const ang = ((i - 1) / Math.max(1, count - 1)) * Math.PI * 2 + rng() * 0.55;
      const tilt = 0.28 + rng() * 0.42;
      spire.position.set(Math.cos(ang) * rad * 0.55, -0.04 * s, Math.sin(ang) * rad * 0.55);
      spire.rotation.set(Math.sin(ang) * tilt, ang, -Math.cos(ang) * tilt);
    } else {
      spire.position.set(0, -0.05 * s, 0);
      spire.rotation.set((rng() - 0.5) * 0.16, rng() * Math.PI, (rng() - 0.5) * 0.16);
    }
    druseGroup.add(spire);
  }

  parent.add(druseGroup);
}

/**
 * Builds a smooth wind-rippled organic Hueco Mundo white sand drift mound (100% watertight,
 * replacing boxy CylinderGeometry / ConeGeometry bases!).
 */
export function createSculptedSandMoundGeometry(
  radius: number,
  height: number,
  radialSegs = 14,
  ringSegs = 5,
): THREE.BufferGeometry {
  const positions: number[] = [];
  const uvs: number[] = [];
  const indices: number[] = [];

  // Concentric rings from outer rim (r = radius, y = 0) up to sculpted crescent crest
  for (let r = 0; r < ringSegs; r++) {
    const frac = 1 - r / ringSegs;
    const ringR = radius * frac;
    const domeY = height * Math.pow(1 - frac * frac, 0.78);
    for (let j = 0; j < radialSegs; j++) {
      const a = (j / radialSegs) * Math.PI * 2;
      const windWave = 1 + 0.1 * Math.sin(a * 2 + 0.6) + 0.05 * Math.cos(a * 3 - 0.4);
      const px = Math.cos(a) * ringR * windWave;
      const pz = Math.sin(a) * ringR * windWave;
      const py = r === 0 ? 0 : domeY * (0.92 + 0.1 * Math.cos(a - 0.5));
      positions.push(px, py, pz);
      uvs.push(0.5 + (px / (radius * 2.2)), 0.5 + (pz / (radius * 2.2)));
    }
  }

  // Crest apex vertex + flat bottom center vertex
  const apexIdx = ringSegs * radialSegs;
  positions.push(radius * 0.06, height, -radius * 0.04);
  uvs.push(0.5, 0.5);

  const botIdx = apexIdx + 1;
  positions.push(0, 0, 0);
  uvs.push(0.5, 0.5);

  // Side surface quads
  for (let r = 0; r < ringSegs - 1; r++) {
    const row0 = r * radialSegs;
    const row1 = (r + 1) * radialSegs;
    for (let j = 0; j < radialSegs; j++) {
      const jNext = (j + 1) % radialSegs;
      indices.push(row0 + j, row0 + jNext, row1 + jNext, row0 + j, row1 + jNext, row1 + j);
    }
  }
  // Top apex fan
  const topRow = (ringSegs - 1) * radialSegs;
  for (let j = 0; j < radialSegs; j++) {
    const jNext = (j + 1) % radialSegs;
    indices.push(topRow + j, topRow + jNext, apexIdx);
  }
  // Flat watertight bottom cap
  for (let j = 0; j < radialSegs; j++) {
    const jNext = (j + 1) % radialSegs;
    indices.push(botIdx, jNext, j);
  }

  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  geo.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
  geo.setIndex(indices);
  return ensureOutwardWinding(geo);
}

/**
 * Adds a heroic AAA Hueco Mundo Desert Quartz Tree (`quartzTree`):
 * - Sculpted wind-rippled crescent white sand drift mound
 * - 6 gnarled fluted surface roots gripping the sand with glowing turquoise Reishi crystal druses
 * - Sweeping S-curved, helically fluted alabaster-bone mega-trunk
 * - 3-level fractal skeletal crown (5 gnarled primary boughs → 10 curving secondary limbs →
 *   14 razor-tapered crystalline twigs) forming a haunting windswept Bleach desert silhouette
 * - Prismatic hexagonal quartz & cyan Reishi crystal druses encrusting branch forks & crown apex
 * - Shimmering moonlit crystalline frost-frond canopy cards (`animeHuecoCrystalCard`) catching the moonlight!
 */
export function addAAAHuecoQuartzTree(
  foundation: THREE.Group,
  structure: THREE.Group,
  details: THREE.Group,
  roof: THREE.Group,
  palette: SoulSocietyMaterialPalette,
): void {
  // 1. Sculpted wind-rippled crescent white sand drift mound (y = 0..0.62)
  const sandMound = makeInkedMesh(
    createSculptedSandMoundGeometry(1.78, 0.62, 14, 5),
    palette.huecoSand,
    palette,
    { name: 'QuartzTree_SandDrift', edgeAngle: 36, subtleEdges: true },
  );
  foundation.add(sandMound);

  // Inner shaded quartz crust collar around the root flare
  const rootCrust = makeInkedMesh(
    createSculptedSandMoundGeometry(1.06, 0.56, 10, 4),
    palette.huecoAlabasterShade,
    palette,
    { name: 'QuartzTree_RootCrust', noEdges: true },
  );
  rootCrust.position.y = 0.08;
  foundation.add(rootCrust);

  // 2. Sweeping S-curved, helically fluted bone-white crystalline trunk
  const trunkPts = [
    new THREE.Vector3(0, 0.24, 0),
    new THREE.Vector3(0.28, 1.48, -0.16),
    new THREE.Vector3(-0.26, 2.92, 0.18),
    new THREE.Vector3(0.14, 4.38, -0.08),
    new THREE.Vector3(0.06, 5.45, -0.04),
  ];
  const trunk = makeInkedMesh(
    createSculptedQuartzBranchGeometry(trunkPts, 0.4, 0.14, {
      tubularSegments: 16,
      radialSegments: 9,
      fluteCount: 7,
      fluteAmp: 0.18,
      twist: 0.9,
      rootFlare: 1.42,
      pointedTip: true,
      tipExtension: 0.42,
    }),
    palette.huecoAlabaster,
    palette,
    { name: 'QuartzTree_MainTrunk', edgeAngle: 32, subtleEdges: true },
  );
  structure.add(trunk);

  // 3. 6 Gnarled twisting fluted crystalline surface roots erupting out of the sand drift
  for (let r = 0; r < 6; r++) {
    const ang = (r / 6) * Math.PI * 2 + 0.35;
    const reach = r % 2 === 0 ? 1.42 : 1.15;
    const archH = r % 2 === 0 ? 0.72 : 0.52;
    const rPts = [
      new THREE.Vector3(Math.cos(ang) * 0.22, 0.96, Math.sin(ang) * 0.22),
      new THREE.Vector3(Math.cos(ang + 0.18) * reach * 0.56, archH, Math.sin(ang + 0.18) * reach * 0.56),
      new THREE.Vector3(Math.cos(ang - 0.06) * reach, 0.1, Math.sin(ang - 0.06) * reach),
    ];
    const rootMesh = makeInkedMesh(
      createSculptedQuartzBranchGeometry(rPts, 0.165, 0.045, {
        tubularSegments: 8,
        radialSegments: 6,
        fluteCount: 5,
        fluteAmp: 0.16,
        rootFlare: 1.12,
      }),
      r % 2 === 0 ? palette.huecoAlabaster : palette.huecoAlabasterShade,
      palette,
      { name: `QuartzTree_Root_${r + 1}`, edgeAngle: 34, subtleEdges: true },
    );
    structure.add(rootMesh);
  }

  // 4. 3-Level Fractal Windswept Skeletal Quartz Canopy (strictly inside ±2.75m for clean 1x1 overhang!)
  const primaryBranches: Array<{
    pts: THREE.Vector3[];
    r0: number;
    r1: number;
    secondaries: Array<{ pts: THREE.Vector3[]; r0: number; r1: number }>;
  }> = [
    {
      pts: [
        new THREE.Vector3(-0.14, 2.75, 0.1),
        new THREE.Vector3(-1.02, 3.55, 0.52),
        new THREE.Vector3(-1.76, 4.65, 0.88),
        new THREE.Vector3(-2.12, 5.42, 0.98),
      ],
      r0: 0.19,
      r1: 0.055,
      secondaries: [
        {
          pts: [
            new THREE.Vector3(-1.02, 3.55, 0.52),
            new THREE.Vector3(-1.58, 3.92, -0.18),
            new THREE.Vector3(-1.98, 4.58, -0.56),
          ],
          r0: 0.105,
          r1: 0.028,
        },
        {
          pts: [
            new THREE.Vector3(-1.52, 4.3, 0.76),
            new THREE.Vector3(-1.72, 5.05, 1.32),
            new THREE.Vector3(-1.56, 5.75, 1.56),
          ],
          r0: 0.085,
          r1: 0.024,
        },
      ],
    },
    {
      pts: [
        new THREE.Vector3(0.08, 3.05, -0.05),
        new THREE.Vector3(1.06, 3.78, -0.54),
        new THREE.Vector3(1.78, 4.88, -0.84),
        new THREE.Vector3(2.14, 5.65, -0.94),
      ],
      r0: 0.185,
      r1: 0.052,
      secondaries: [
        {
          pts: [
            new THREE.Vector3(1.06, 3.78, -0.54),
            new THREE.Vector3(1.56, 4.22, 0.22),
            new THREE.Vector3(1.94, 4.92, 0.64),
          ],
          r0: 0.1,
          r1: 0.026,
        },
        {
          pts: [
            new THREE.Vector3(1.56, 4.55, -0.74),
            new THREE.Vector3(1.42, 5.38, -1.36),
            new THREE.Vector3(1.12, 6.08, -1.58),
          ],
          r0: 0.082,
          r1: 0.022,
        },
      ],
    },
    {
      pts: [
        new THREE.Vector3(0.04, 3.45, 0.08),
        new THREE.Vector3(0.56, 4.38, 0.96),
        new THREE.Vector3(0.96, 5.45, 1.48),
        new THREE.Vector3(0.84, 6.24, 1.66),
      ],
      r0: 0.165,
      r1: 0.046,
      secondaries: [
        {
          pts: [
            new THREE.Vector3(0.56, 4.38, 0.96),
            new THREE.Vector3(-0.18, 4.98, 1.42),
            new THREE.Vector3(-0.62, 5.65, 1.54),
          ],
          r0: 0.088,
          r1: 0.024,
        },
        {
          pts: [
            new THREE.Vector3(0.82, 5.05, 1.32),
            new THREE.Vector3(1.38, 5.58, 1.18),
            new THREE.Vector3(1.66, 6.18, 0.92),
          ],
          r0: 0.075,
          r1: 0.022,
        },
      ],
    },
    {
      pts: [
        new THREE.Vector3(-0.08, 3.68, -0.06),
        new THREE.Vector3(-0.68, 4.64, -0.88),
        new THREE.Vector3(-1.12, 5.68, -1.38),
        new THREE.Vector3(-0.96, 6.46, -1.52),
      ],
      r0: 0.155,
      r1: 0.044,
      secondaries: [
        {
          pts: [
            new THREE.Vector3(-0.68, 4.64, -0.88),
            new THREE.Vector3(0.14, 5.26, -1.28),
            new THREE.Vector3(0.58, 5.95, -1.36),
          ],
          r0: 0.084,
          r1: 0.022,
        },
        {
          pts: [
            new THREE.Vector3(-0.98, 5.34, -1.22),
            new THREE.Vector3(-1.54, 5.82, -0.96),
            new THREE.Vector3(-1.76, 6.38, -0.64),
          ],
          r0: 0.072,
          r1: 0.02,
        },
      ],
    },
    // Sweeping vertical crown fork rising cleanly into the Hueco Mundo moonlight
    {
      pts: [
        new THREE.Vector3(0.12, 4.35, -0.06),
        new THREE.Vector3(0.32, 5.38, 0.14),
        new THREE.Vector3(-0.08, 6.32, -0.12),
        new THREE.Vector3(0.08, 7.05, 0.04),
      ],
      r0: 0.14,
      r1: 0.036,
      secondaries: [
        {
          pts: [
            new THREE.Vector3(0.24, 5.32, 0.1),
            new THREE.Vector3(0.84, 5.95, -0.18),
            new THREE.Vector3(1.18, 6.62, -0.28),
          ],
          r0: 0.072,
          r1: 0.02,
        },
        {
          pts: [
            new THREE.Vector3(-0.04, 5.98, -0.08),
            new THREE.Vector3(-0.68, 6.48, 0.24),
            new THREE.Vector3(-0.98, 6.96, 0.36),
          ],
          r0: 0.066,
          r1: 0.018,
        },
      ],
    },
  ];

  primaryBranches.forEach((br, bi) => {
    const pMesh = makeInkedMesh(
      createSculptedQuartzBranchGeometry(br.pts, br.r0, br.r1, {
        tubularSegments: 10,
        radialSegments: 7,
        fluteCount: 5,
        fluteAmp: 0.15,
        pointedTip: true,
        tipExtension: 0.32,
      }),
      palette.huecoAlabaster,
      palette,
      { name: `QuartzTree_PrimaryBough_${bi + 1}`, edgeAngle: 32, subtleEdges: true },
    );
    structure.add(pMesh);

    br.secondaries.forEach((sec, si) => {
      const sMesh = makeInkedMesh(
        createSculptedQuartzBranchGeometry(sec.pts, sec.r0, sec.r1, {
          tubularSegments: 7,
          radialSegments: 6,
          fluteCount: 4,
          fluteAmp: 0.14,
          pointedTip: true,
          tipExtension: 0.24,
        }),
        si % 2 === 0 ? palette.huecoAlabaster : palette.huecoQuartz,
        palette,
        { name: `QuartzTree_Twig_${bi + 1}_${si + 1}`, edgeAngle: 36, subtleEdges: true },
      );
      structure.add(sMesh);
    });
  });

  // 5. Prismatic Hexagonal Quartz & Glowing Cyan Reishi Crystal Druses (ZERO raw ConeGeometry!)
  // Root hollow crystal druses
  addPrismaticQuartzDruse(details, palette, {
    x: -0.92,
    y: 0.34,
    z: 0.68,
    scale: 0.88,
    spires: 5,
    cyanRatio: 0.55,
    seed: 101,
    name: 'QuartzTree_RootDruse_SW',
  });
  addPrismaticQuartzDruse(details, palette, {
    x: 0.96,
    y: 0.32,
    z: -0.62,
    scale: 0.82,
    spires: 5,
    cyanRatio: 0.45,
    seed: 109,
    name: 'QuartzTree_RootDruse_NE',
  });
  addPrismaticQuartzDruse(details, palette, {
    x: 0.22,
    y: 0.38,
    z: 1.02,
    scale: 0.68,
    spires: 4,
    cyanRatio: 0.65,
    seed: 127,
    name: 'QuartzTree_RootDruse_S',
  });

  // Branch-fork & crown apex prismatic quartz druses anchored squarely to limbs
  addPrismaticQuartzDruse(roof, palette, {
    x: -1.68,
    y: 4.58,
    z: 0.84,
    scale: 0.78,
    spires: 5,
    cyanRatio: 0.35,
    seed: 211,
    name: 'QuartzTree_CrownDruse_W',
    baseNormal: new THREE.Vector3(-0.32, 0.9, 0.18),
  });
  addPrismaticQuartzDruse(roof, palette, {
    x: 1.72,
    y: 4.82,
    z: -0.8,
    scale: 0.8,
    spires: 5,
    cyanRatio: 0.35,
    seed: 223,
    name: 'QuartzTree_CrownDruse_E',
    baseNormal: new THREE.Vector3(0.32, 0.9, -0.18),
  });
  addPrismaticQuartzDruse(roof, palette, {
    x: 0.08,
    y: 5.42,
    z: -0.04,
    scale: 0.95,
    spires: 6,
    cyanRatio: 0.4,
    seed: 239,
    name: 'QuartzTree_ApexDruse',
  });

  // 6. Sweeping Moonlit Crystalline Frost-Frond Sprays hugging the gnarled quartz boughs!
  const crystalLobes: CanopyLobeSpec[] = [
    { pos: [-1.42, 4.78, 0.66], scale: [1.05, 0.44, 0.88], cards: 9, cardSize: 1.06, highlight: false },
    { pos: [1.46, 5.02, -0.64], scale: [1.08, 0.44, 0.9], cards: 9, cardSize: 1.08, highlight: true },
    { pos: [0.68, 5.44, 1.14], scale: [0.96, 0.42, 0.92], cards: 8, cardSize: 1.02, highlight: false },
    { pos: [-0.78, 5.62, -1.08], scale: [0.98, 0.44, 0.9], cards: 8, cardSize: 1.02, highlight: true },
    { pos: [0.06, 6.18, 0.0], scale: [1.14, 0.54, 1.06], cards: 11, cardSize: 1.12, highlight: true },
  ];
  const crystalCardsGeo = createNormalTransferredLeafCloudGeometry(
    crystalLobes,
    new THREE.Vector3(0, 5.2, 0),
    8847,
    {
      defaultCardScale: 1.04,
      shadowTint: 0x4e679c,
      midTint: 0xc2d8f8,
      sunTint: 0xf5fbff,
      cupBulge: 0.12,
      skyBias: 0.4,
    },
  );
  const crystalCards = new THREE.Mesh(crystalCardsGeo, palette.animeHuecoCrystalCard);
  crystalCards.name = 'QuartzTree_CrystalFrondCards';
  crystalCards.castShadow = false;
  crystalCards.receiveShadow = true;
  roof.add(crystalCards);
}

/**
 * Adds a monumental AAA Subterranean Forest of Menos Mega-Trunk:
 * - Sweeping curved, deeply fluted, helically twisted bone-white quartz mega-trunk (zero raw cylinders!)
 * - 5 arched sculpted fluted buttress roots gripping the cavern floor
 * - Optional prismatic hexagonal quartz & glowing cyan Reishi crystal druses along root clefts
 * - Optional soaring fractal crystalline crown boughs + shimmering moonlit quartz frost-fronds!
 */
export function addAAAMenosMegaTrunk(
  structure: THREE.Group,
  details: THREE.Group,
  palette: SoulSocietyMaterialPalette,
  opts: {
    x: number;
    z: number;
    baseY: number;
    height: number;
    baseR: number;
    topR: number;
    leanX?: number;
    leanZ?: number;
    withCrystals?: boolean;
    withCrown?: boolean;
    roofTarget?: THREE.Group;
    seed?: number;
    namePrefix?: string;
  },
): void {
  const seed = opts.seed ?? Math.round(Math.abs(opts.x * 73 + opts.z * 131)) + 17;
  const rng = mulberry32(seed);
  const lx = opts.leanX ?? 0;
  const lz = opts.leanZ ?? 0;
  const prefix = opts.namePrefix ?? 'Menos_Mega_Trunk';

  const g = new THREE.Group();
  g.name = prefix;
  g.position.set(opts.x, opts.baseY, opts.z);

  // Sculpted organic S-swept, deeply fluted bone-white Menos mega-trunk
  const h = opts.height;
  const swayDirX = (rng() - 0.5) * 0.42;
  const swayDirZ = (rng() - 0.5) * 0.42;
  const trunkPts = [
    new THREE.Vector3(0, -0.06, 0),
    new THREE.Vector3(-lx * h * 0.22 + swayDirX, h * 0.32, lz * h * 0.22 + swayDirZ),
    new THREE.Vector3(-lx * h * 0.6 - swayDirX * 0.65, h * 0.66, lz * h * 0.6 - swayDirZ * 0.65),
    new THREE.Vector3(-lx * h * 0.92, h, lz * h * 0.92),
  ];

  const mainTrunk = makeInkedMesh(
    createSculptedQuartzBranchGeometry(trunkPts, opts.baseR, opts.topR, {
      tubularSegments: 14,
      radialSegments: 9,
      fluteCount: 7,
      fluteAmp: 0.2,
      twist: 0.82,
      rootFlare: 1.44,
      pointedTip: Boolean(opts.withCrown),
      tipExtension: opts.withCrown ? opts.topR * 2.2 : 0,
    }),
    palette.huecoAlabaster,
    palette,
    { name: `${prefix}_Shaft`, edgeAngle: 28, subtleEdges: true },
  );
  g.add(mainTrunk);

  // 5 Arched sculpted fluted buttress roots gripping the dark obsidian cavern floor!
  for (let i = 0; i < 5; i++) {
    const ang = (i / 5) * Math.PI * 2 + 0.32 + (rng() - 0.5) * 0.2;
    const reach = opts.baseR * (1.62 + (i % 2) * 0.36);
    const rootH = opts.baseR * (1.92 + (i % 2) * 0.48);
    const rPts = [
      new THREE.Vector3(Math.cos(ang) * opts.baseR * 0.52, rootH, Math.sin(ang) * opts.baseR * 0.52),
      new THREE.Vector3(Math.cos(ang + 0.14) * reach * 0.68, rootH * 0.42, Math.sin(ang + 0.14) * reach * 0.68),
      new THREE.Vector3(Math.cos(ang) * reach, -0.02, Math.sin(ang) * reach),
    ];
    const rootArch = makeInkedMesh(
      createSculptedQuartzBranchGeometry(rPts, opts.baseR * 0.36, opts.baseR * 0.1, {
        tubularSegments: 7,
        radialSegments: 6,
        fluteCount: 5,
        fluteAmp: 0.16,
        rootFlare: 1.08,
      }),
      i % 2 === 0 ? palette.huecoAlabasterShade : palette.huecoAlabaster,
      palette,
      { name: `${prefix}_ButtressRoot_${i + 1}`, edgeAngle: 30, subtleEdges: true },
    );
    g.add(rootArch);
  }

  structure.add(g);

  // Prismatic hexagonal quartz & cyan Reishi crystal druses bursting from root clefts
  if (opts.withCrystals) {
    for (let i = 0; i < 2; i++) {
      const ang = i * 2.7 + 0.6 + rng() * 0.6;
      addPrismaticQuartzDruse(details, palette, {
        x: opts.x + Math.cos(ang) * (opts.baseR * 1.02),
        y: opts.baseY + 0.06,
        z: opts.z + Math.sin(ang) * (opts.baseR * 1.02),
        scale: Math.min(1.15, opts.baseR * 0.95),
        spires: 4,
        cyanRatio: i === 0 ? 0.65 : 0.25,
        seed: seed + i * 31,
        name: `${prefix}_RootDruse_${i + 1}`,
      });
    }
  }

  // Optional soaring gnarled bone-crystal crown arches + sweeping crystalline frost-fronds!
  if (opts.withCrown) {
    const crownHost = opts.roofTarget ?? structure;
    const apex = trunkPts[trunkPts.length - 1];
    const crownLobes: CanopyLobeSpec[] = [];

    const limbCount = 4;
    for (let b = 0; b < limbCount; b++) {
      const ang = (b / limbCount) * Math.PI * 2 + seed * 0.4;
      const spread = opts.topR * 3.15 + 0.78;
      const rise = 1.55 + (b % 2) * 0.56;
      const startPt = new THREE.Vector3(
        opts.x + apex.x * 0.86,
        opts.baseY + h * 0.8,
        opts.z + apex.z * 0.86,
      );
      const kneePt = new THREE.Vector3(
        startPt.x + Math.cos(ang - 0.14) * spread * 0.44,
        startPt.y + rise * 0.34,
        startPt.z + Math.sin(ang - 0.14) * spread * 0.44,
      );
      const archPt = new THREE.Vector3(
        startPt.x + Math.cos(ang + 0.12) * spread * 0.78,
        startPt.y + rise * 0.78,
        startPt.z + Math.sin(ang + 0.12) * spread * 0.78,
      );
      const endPt = new THREE.Vector3(
        startPt.x + Math.cos(ang + 0.22) * spread,
        startPt.y + rise * 1.06,
        startPt.z + Math.sin(ang + 0.22) * spread,
      );

      const limb = makeInkedMesh(
        createSculptedQuartzBranchGeometry([startPt, kneePt, archPt, endPt], opts.topR * 0.56, opts.topR * 0.12, {
          tubularSegments: 9,
          radialSegments: 6,
          fluteCount: 5,
          fluteAmp: 0.16,
          pointedTip: true,
          tipExtension: 0.36,
        }),
        b % 2 === 0 ? palette.huecoAlabaster : palette.huecoQuartz,
        palette,
        { name: `${prefix}_CrownLimb_${b + 1}`, edgeAngle: 30, subtleEdges: true },
      );
      crownHost.add(limb);

      // Sweeping gnarled sub-twig curving upward from elbow
      const twigMid = new THREE.Vector3(
        kneePt.x + Math.cos(ang - 0.56) * spread * 0.34,
        kneePt.y + rise * 0.46,
        kneePt.z + Math.sin(ang - 0.56) * spread * 0.34,
      );
      const twigEnd = new THREE.Vector3(
        kneePt.x + Math.cos(ang - 0.72) * spread * 0.58,
        kneePt.y + rise * 0.84,
        kneePt.z + Math.sin(ang - 0.72) * spread * 0.58,
      );
      const twig = makeInkedMesh(
        createSculptedQuartzBranchGeometry([kneePt, twigMid, twigEnd], opts.topR * 0.28, opts.topR * 0.075, {
          tubularSegments: 6,
          radialSegments: 5,
          fluteAmp: 0.13,
          pointedTip: true,
          tipExtension: 0.24,
        }),
        palette.huecoQuartz,
        palette,
        { name: `${prefix}_CrownTwig_${b + 1}`, noEdges: true },
      );
      crownHost.add(twig);

      // Elongated sweeping frost-frond spray hugging the upper bough arch (zero round puff look!)
      crownLobes.push({
        pos: [archPt.x, archPt.y + 0.14, archPt.z],
        scale: [0.96, 0.38, 0.88],
        cards: 6,
        cardSize: 0.96,
        highlight: b % 2 === 0,
      });
    }

    // Prismatic apex crystal druse crowning the Menos mega-trunk
    addPrismaticQuartzDruse(crownHost, palette, {
      x: opts.x + apex.x,
      y: opts.baseY + h - 0.1,
      z: opts.z + apex.z,
      scale: Math.max(0.65, opts.topR * 1.45),
      spires: 5,
      cyanRatio: 0.38,
      seed: seed + 97,
      name: `${prefix}_ApexDruse`,
    });

    // Sweeping moonlit crystalline frost-fronds clinging along the curved Menos boughs
    const cardsGeo = createNormalTransferredLeafCloudGeometry(
      crownLobes,
      new THREE.Vector3(opts.x + apex.x, opts.baseY + h, opts.z + apex.z),
      seed + 313,
      {
        defaultCardScale: 1.0,
        shadowTint: 0x4b6499,
        midTint: 0xc2d8f8,
        sunTint: 0xf4faff,
        cupBulge: 0.12,
      },
    );
    const frondMesh = new THREE.Mesh(cardsGeo, palette.animeHuecoCrystalCard);
    frondMesh.name = `${prefix}_CrystalFrondCards`;
    frondMesh.castShadow = false;
    frondMesh.receiveShadow = true;
    crownHost.add(frondMesh);
  }
}

/**
 * Adds a gnarled miniature Hueco Mundo petrified quartz-thorn desert shrub with twisting white-bone
 * twigs, tiny prismatic cyan crystal buds, and moonlit crystalline frost-fronds — perfect for
 * grounding sand dunes, canyon cliffs, and Adjuchas cavern ledges with cohesive alien flora!
 */
export function addHuecoPetrifiedShrub(
  parent: THREE.Group,
  palette: SoulSocietyMaterialPalette,
  opts: {
    x: number;
    y: number;
    z: number;
    scale?: number;
    seed?: number;
    name?: string;
  },
): void {
  const s = opts.scale ?? 1.0;
  const seed = opts.seed ?? 919;
  const rng = mulberry32(seed);
  const prefix = opts.name ?? 'Hueco_PetrifiedShrub';

  const g = new THREE.Group();
  g.name = prefix;
  g.position.set(opts.x, opts.y, opts.z);
  g.scale.setScalar(s);

  const branchCount = 5;
  for (let i = 0; i < branchCount; i++) {
    const ang = (i / branchCount) * Math.PI * 2 + rng() * 0.45;
    const reach = 0.56 + rng() * 0.32;
    const topH = 0.65 + rng() * 0.42;
    const pts = [
      new THREE.Vector3(0, -0.04, 0),
      new THREE.Vector3(Math.cos(ang) * reach * 0.5, topH * 0.58, Math.sin(ang) * reach * 0.5),
      new THREE.Vector3(Math.cos(ang + 0.25) * reach, topH, Math.sin(ang + 0.25) * reach),
    ];
    const twig = makeInkedMesh(
      createSculptedQuartzBranchGeometry(pts, 0.068, 0.018, {
        tubularSegments: 6,
        radialSegments: 5,
        fluteCount: 4,
        fluteAmp: 0.14,
        pointedTip: true,
        tipExtension: 0.16,
      }),
      i % 2 === 0 ? palette.huecoAlabaster : palette.huecoAlabasterShade,
      palette,
      { name: `${prefix}_Twig_${i + 1}`, noEdges: true },
    );
    g.add(twig);
  }

  addPrismaticQuartzDruse(g, palette, {
    x: 0,
    y: 0.04,
    z: 0,
    scale: 0.42,
    spires: 3,
    cyanRatio: 0.55,
    seed: seed + 13,
    name: `${prefix}_BudDruse`,
  });

  const shrubCards = new THREE.Mesh(
    createNormalTransferredLeafCloudGeometry(
      [{ pos: [0, 0.62, 0], scale: [0.64, 0.46, 0.64], cards: 8, cardSize: 0.72, highlight: true }],
      new THREE.Vector3(0, 0.52, 0),
      seed + 71,
      {
        defaultCardScale: 0.96,
        shadowTint: 0x7388b5,
        midTint: 0xdbe7ff,
        sunTint: 0xffffff,
      },
    ),
    palette.animeHuecoCrystalCard,
  );
  shrubCards.name = `${prefix}_CrystalFrondCards`;
  shrubCards.castShadow = false;
  g.add(shrubCards);

  parent.add(g);
}
