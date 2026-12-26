import * as THREE from 'three';
import { AmeMaterialPalette } from './ameMaterials';

export interface AmeMeshOpts {
  name?: string;
  edgeAngle?: number;
  subtleEdges?: boolean;
  noEdges?: boolean;
  castShadow?: boolean;
  receiveShadow?: boolean;
}

export function makeAmeMesh(
  geometry: THREE.BufferGeometry,
  material: THREE.Material | THREE.Material[],
  palette: AmeMaterialPalette,
  options: AmeMeshOpts = {},
): THREE.Mesh {
  const mesh = new THREE.Mesh(geometry, material);
  if (options.name) mesh.name = options.name;
  mesh.castShadow = options.castShadow ?? true;
  mesh.receiveShadow = options.receiveShadow ?? true;

  if (!options.noEdges) {
    const edges = new THREE.EdgesGeometry(geometry, options.edgeAngle ?? 34);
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

export function createBeveledAmeBlockGeo(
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
  const r = Math.min(cornerRadius ?? Math.min(0.09, minHoriz * 0.07), minHoriz * 0.34);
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
    curveSegments: 1,
  });
  geo.rotateX(-Math.PI / 2);
  geo.translate(0, -extrudeH * 0.5, 0);

  // World-scale tri-planar UVs so slate concrete and riveted steel panels align crisply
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
        uv.setXY(i, px * 0.24 + 0.5, pz * 0.24 + 0.5);
      } else if (nx >= nz) {
        uv.setXY(i, pz * 0.24 + 0.5, py * 0.24 + 0.5);
      } else {
        uv.setXY(i, px * 0.24 + 0.5, py * 0.24 + 0.5);
      }
    }
    uv.needsUpdate = true;
  }
  geo.computeVertexNormals();
  return geo;
}

export function createBeveledAmeBlockMesh(
  width: number,
  height: number,
  depth: number,
  mat: THREE.Material,
  palette: AmeMaterialPalette,
  opts: AmeMeshOpts & { cornerRadius?: number; bevelSize?: number; bevel?: number } = {},
): THREE.Mesh {
  const geo = createBeveledAmeBlockGeo(
    width,
    height,
    depth,
    opts.cornerRadius,
    opts.bevel ?? opts.bevelSize,
  );
  return makeAmeMesh(geo, mat, palette, {
    ...opts,
    subtleEdges: opts.subtleEdges ?? true,
    edgeAngle: opts.edgeAngle ?? 28,
  });
}

export function createBeveledAmeDrumGeo(
  rTop: number,
  rBot: number,
  height: number,
  radialSegs = 24,
  bevel = 0.06,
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

export function createBeveledAmeDrumMesh(
  rTop: number,
  rBot: number,
  height: number,
  mat: THREE.Material,
  palette: AmeMaterialPalette,
  opts: AmeMeshOpts & { radialSegs?: number; bevel?: number } = {},
): THREE.Mesh {
  const geo = createBeveledAmeDrumGeo(
    rTop,
    rBot,
    height,
    opts.radialSegs ?? 24,
    opts.bevel ?? 0.06,
  );
  return makeAmeMesh(geo, mat, palette, {
    ...opts,
    subtleEdges: opts.subtleEdges ?? true,
    edgeAngle: opts.edgeAngle ?? 44,
  });
}

/**
 * Heavy riveted industrial steel structural column with beveled concrete footing shoe,
 * bolted flange collars, and top capital bracket. Centered vertically at y = 0.
 */
export function createAmeIndustrialColumn(
  palette: AmeMaterialPalette,
  height: number,
  width = 0.34,
  depth = 0.34,
  mat?: THREE.Material,
): THREE.Group {
  const g = new THREE.Group();
  const shaftMat = mat ?? palette.rivetedSteel;

  const shaft = createBeveledAmeBlockMesh(width, height, depth, shaftMat, palette, {
    cornerRadius: Math.min(0.04, width * 0.14),
    bevelSize: 0.02,
    subtleEdges: true,
  });
  g.add(shaft);

  const shoeH = Math.min(0.28, height * 0.12);
  const shoe = createBeveledAmeBlockMesh(
    width + 0.12,
    shoeH,
    depth + 0.12,
    palette.slateDark,
    palette,
    { cornerRadius: 0.04, bevelSize: 0.02, noEdges: true },
  );
  shoe.position.y = -height * 0.5 + shoeH * 0.5;
  g.add(shoe);

  const capH = Math.min(0.2, height * 0.09);
  const cap = createBeveledAmeBlockMesh(
    width + 0.1,
    capH,
    depth + 0.1,
    palette.steelTrim,
    palette,
    { cornerRadius: 0.035, bevelSize: 0.018, noEdges: true },
  );
  cap.position.y = height * 0.5 - capH * 0.5;
  g.add(cap);

  for (const frac of [-0.15, 0.18]) {
    const collar = createBeveledAmeBlockMesh(
      width + 0.07,
      0.09,
      depth + 0.07,
      palette.steelTrim,
      palette,
      { cornerRadius: 0.025, bevelSize: 0.012, noEdges: true },
    );
    collar.position.y = height * frac;
    g.add(collar);
  }
  return g;
}

/**
 * Curved TubeGeometry industrial pipe run with LatheGeometry bolted flange collars
 * and wall-mount brackets along its path so pipes always hug and connect to facades cleanly.
 */
export function createAmeIndustrialPipeRun(
  palette: AmeMaterialPalette,
  points: THREE.Vector3[],
  radius = 0.18,
  opts: {
    mat?: THREE.Material;
    flangeMat?: THREE.Material;
    tubularSegs?: number;
    radialSegs?: number;
    flangeCount?: number;
    bracketDir?: THREE.Vector3;
    bracketLength?: number;
  } = {},
): THREE.Group {
  const g = new THREE.Group();
  const curve = new THREE.CatmullRomCurve3(points, false, 'catmullrom', 0.18);
  const segs = opts.tubularSegs ?? Math.max(18, points.length * 8);
  const rSegs = opts.radialSegs ?? 12;
  const geo = new THREE.TubeGeometry(curve, segs, radius, rSegs, false);
  const pipeMesh = makeAmeMesh(geo, opts.mat ?? palette.pipeMetal, palette, {
    edgeAngle: 52,
    subtleEdges: true,
  });
  g.add(pipeMesh);

  // Bolted LatheGeometry flange collars along the pipe
  const flangeMat = opts.flangeMat ?? palette.steelTrim;
  const flangeR = radius * 1.38;
  const flangePts = [
    new THREE.Vector2(radius * 0.85, -0.07),
    new THREE.Vector2(flangeR, -0.06),
    new THREE.Vector2(flangeR, 0.06),
    new THREE.Vector2(radius * 0.85, 0.07),
  ];
  const flangeGeo = new THREE.LatheGeometry(flangePts, Math.max(12, rSegs));
  const up = new THREE.Vector3(0, 1, 0);
  const count = opts.flangeCount ?? Math.max(2, Math.floor(points.length * 1.2));

  for (let i = 0; i < count; i++) {
    const t = count === 1 ? 0.5 : i / (count - 1);
    const pos = curve.getPointAt(THREE.MathUtils.clamp(t, 0.04, 0.96));
    const tan = curve.getTangentAt(THREE.MathUtils.clamp(t, 0.04, 0.96)).normalize();
    const collar = makeAmeMesh(flangeGeo, flangeMat, palette, { noEdges: true });
    collar.position.copy(pos);
    collar.quaternion.setFromUnitVectors(up, tan);
    g.add(collar);

    // Wall clamp bracket extending in bracketDir
    if (opts.bracketDir) {
      const bLen = opts.bracketLength ?? radius * 2.2;
      const bracket = createBeveledAmeBlockMesh(
        radius * 1.4,
        0.11,
        bLen,
        palette.slateDark,
        palette,
        { cornerRadius: 0.02, bevelSize: 0.015, noEdges: true },
      );
      bracket.position.copy(pos).addScaledVector(opts.bracketDir, bLen * 0.45);
      const flatDir = new THREE.Vector3(opts.bracketDir.x, 0, opts.bracketDir.z).normalize();
      if (flatDir.lengthSq() > 0.1) {
        bracket.rotation.y = Math.atan2(flatDir.x, flatDir.z);
      }
      g.add(bracket);
    }
  }

  // End cap plugs so ends never expose hollow openings
  const capGeo = new THREE.SphereGeometry(radius * 1.01, rSegs, 8);
  for (const endT of [0, 1]) {
    const endPos = curve.getPointAt(endT);
    const cap = makeAmeMesh(capGeo, flangeMat, palette, { noEdges: true });
    cap.position.copy(endPos);
    cap.scale.set(1, 0.65, 1);
    g.add(cap);
  }

  return g;
}

/**
 * LatheGeometry industrial pressure-vessel / exhaust condenser dome. Grounded at y = 0.
 */
export function createAmeCondenserDome(
  palette: AmeMaterialPalette,
  radius: number,
  height: number,
  mat?: THREE.Material,
): THREE.Mesh {
  const pts: THREE.Vector2[] = [];
  const steps = 10;
  for (let i = 0; i <= steps; i++) {
    const t = i / steps;
    const ang = t * Math.PI * 0.5;
    const r = Math.max(0.02, Math.cos(ang) * radius);
    const y = Math.sin(ang) * height;
    pts.push(new THREE.Vector2(r, y));
  }
  const geo = new THREE.LatheGeometry(pts, 24);
  geo.computeVertexNormals();
  return makeAmeMesh(geo, mat ?? palette.rivetedSteel, palette, {
    edgeAngle: 48,
    subtleEdges: true,
  });
}

/**
 * Corrugated zinc lean-to rain-shed awning with heavy steel diagonal brace arms
 * connecting down to the supporting wall.
 */
export function createAmeCorrugatedAwning(
  palette: AmeMaterialPalette,
  width: number,
  depth: number,
  pitchRad = 0.24,
  mat?: THREE.Material,
): THREE.Group {
  const g = new THREE.Group();
  const sheet = createBeveledAmeBlockMesh(
    width,
    0.1,
    depth,
    mat ?? palette.corrugatedZinc,
    palette,
    { cornerRadius: 0.03, bevelSize: 0.015 },
  );
  sheet.rotation.x = pitchRad;
  g.add(sheet);

  // Steel drip fascia beam along lower lip
  const frontBeam = createBeveledAmeBlockMesh(
    width + 0.08,
    0.12,
    0.12,
    palette.steelTrim,
    palette,
    { cornerRadius: 0.02, bevelSize: 0.015, noEdges: true },
  );
  frontBeam.position.set(0, -Math.sin(pitchRad) * (depth * 0.45), depth * 0.46);
  g.add(frontBeam);

  // Horizontal purlin beam + underside wall struts anchored cleanly BELOW the roof slab (zero poke-through!)
  const purlin = createBeveledAmeBlockMesh(
    width - 0.14,
    0.1,
    0.14,
    palette.slateDark,
    palette,
    { cornerRadius: 0.015, bevelSize: 0.01, noEdges: true },
  );
  purlin.position.set(0, -0.14, -depth * 0.18);
  g.add(purlin);

  const armOffsets = width > 3.6 ? [-width * 0.36, 0, width * 0.36] : [-width * 0.32, width * 0.32];
  for (const ax of armOffsets) {
    const strut = createBeveledAmeBlockMesh(
      0.1,
      0.1,
      depth * 0.72,
      palette.slateDark,
      palette,
      { cornerRadius: 0.015, bevelSize: 0.01, noEdges: true },
    );
    strut.position.set(ax, -Math.sin(pitchRad) * (depth * 0.14) - 0.24, -depth * 0.12);
    strut.rotation.x = Math.min(0.45, Math.max(-0.45, pitchRad * 0.65));
    g.add(strut);
  }
  return g;
}

/**
 * Grated steel catwalk / balcony platform with girder apron, pipe handrail, and wall brackets.
 */
export function createAmeCatwalkBalcony(
  palette: AmeMaterialPalette,
  width: number,
  depth: number,
): THREE.Group {
  const g = new THREE.Group();
  const girder = createBeveledAmeBlockMesh(width, 0.22, depth, palette.rivetedSteel, palette, {
    cornerRadius: 0.03,
    bevelSize: 0.02,
  });
  g.add(girder);

  const grate = createBeveledAmeBlockMesh(width - 0.16, 0.06, depth - 0.16, palette.steelGrate, palette, {
    cornerRadius: 0.02,
    bevelSize: 0.01,
    noEdges: true,
  });
  grate.position.y = 0.12;
  g.add(grate);

  // Front & side safety handrails
  const railH = 0.88;
  const frontRail = createBeveledAmeBlockMesh(width - 0.08, 0.07, 0.07, palette.steelTrim, palette, {
    cornerRadius: 0.015,
    bevelSize: 0.01,
    noEdges: true,
  });
  frontRail.position.set(0, railH, depth * 0.5 - 0.08);
  g.add(frontRail);

  const midRail = createBeveledAmeBlockMesh(width - 0.08, 0.05, 0.05, palette.pipeMetal, palette, {
    cornerRadius: 0.01,
    bevelSize: 0.01,
    noEdges: true,
  });
  midRail.position.set(0, railH * 0.52, depth * 0.5 - 0.08);
  g.add(midRail);

  const posts = Math.max(3, Math.round(width / 1.35) + 1);
  for (let i = 0; i < posts; i++) {
    const px = -width * 0.46 + (i / (posts - 1)) * width * 0.92;
    const post = createBeveledAmeBlockMesh(0.08, railH, 0.08, palette.steelTrim, palette, {
      cornerRadius: 0.015,
      bevelSize: 0.01,
      noEdges: true,
    });
    post.position.set(px, railH * 0.5 + 0.05, depth * 0.5 - 0.08);
    g.add(post);
  }

  for (const sx of [-1, 1]) {
    const sideRail = createBeveledAmeBlockMesh(0.07, 0.07, depth - 0.12, palette.steelTrim, palette, {
      cornerRadius: 0.015,
      bevelSize: 0.01,
      noEdges: true,
    });
    sideRail.position.set(sx * (width * 0.46), railH, 0);
    g.add(sideRail);

    const corbel = createBeveledAmeBlockMesh(0.18, 0.36, depth * 0.78, palette.slateDark, palette, {
      cornerRadius: 0.02,
      bevelSize: 0.015,
      noEdges: true,
    });
    corbel.position.set(sx * (width * 0.36), -0.24, -depth * 0.08);
    g.add(corbel);
  }

  return g;
}

/**
 * Glowing Amegakure Neon Kanban Box Sign mounted on cantilevered steel bracket arms.
 */
export function createAmeNeonBillboardBox(
  palette: AmeMaterialPalette,
  signMat: THREE.Material,
  width = 2.0,
  height = 1.05,
  depth = 0.28,
  opts: { withMountBack?: boolean } = {},
): THREE.Group {
  const g = new THREE.Group();
  const bezel = createBeveledAmeBlockMesh(
    width + 0.16,
    height + 0.16,
    depth,
    palette.slateDark,
    palette,
    { cornerRadius: 0.04, bevelSize: 0.02 },
  );
  g.add(bezel);

  const faceGeo = new THREE.BoxGeometry(width, height, 0.06);
  const frontFace = makeAmeMesh(faceGeo, signMat, palette, { noEdges: true });
  frontFace.position.z = depth * 0.5 + 0.01;
  g.add(frontFace);

  const backFace = makeAmeMesh(faceGeo, signMat, palette, { noEdges: true });
  backFace.position.z = -(depth * 0.5 + 0.01);
  backFace.rotation.y = Math.PI;
  g.add(backFace);

  if (opts.withMountBack !== false) {
    const arm = createBeveledAmeBlockMesh(
      0.14,
      0.14,
      depth + 0.56,
      palette.steelTrim,
      palette,
      { cornerRadius: 0.02, bevelSize: 0.01, noEdges: true },
    );
    arm.position.set(0, height * 0.25, -depth * 0.6);
    g.add(arm);
  }

  return g;
}

/**
 * Vertical steel architectural pilasters / facade ribs giving Amegakure skyscrapers
 * their signature vertical fluted rhythm instead of flat horizontal blocks.
 */
export function addVerticalFacadeRibs(
  parent: THREE.Object3D,
  palette: AmeMaterialPalette,
  width: number,
  height: number,
  depth: number,
  yCenter: number,
  countPerSide = 4,
  ribWidth = 0.24,
  mat?: THREE.Material,
): void {
  const ribMat = mat ?? palette.steelTrim;
  const frontZ = depth * 0.5 + 0.04;
  const sideX = width * 0.5 + 0.04;

  for (let i = 0; i < countPerSide; i++) {
    const t = countPerSide === 1 ? 0 : (i / (countPerSide - 1)) * 2 - 1;
    const rx = t * (width * 0.36);
    for (const sz of [-1, 1]) {
      const rib = createBeveledAmeBlockMesh(ribWidth, height, 0.22, ribMat, palette, {
        cornerRadius: 0.02,
        bevelSize: 0.015,
        noEdges: true,
      });
      rib.position.set(rx, yCenter, sz * frontZ);
      parent.add(rib);
    }
    const rz = t * (depth * 0.36);
    for (const sx of [-1, 1]) {
      const rib = createBeveledAmeBlockMesh(0.22, height, ribWidth, ribMat, palette, {
        cornerRadius: 0.02,
        bevelSize: 0.015,
        noEdges: true,
      });
      rib.position.set(sx * sideX, yCenter, rz);
      parent.add(rib);
    }
  }
}

/**
 * Steep asymmetric Amegakure pitched/shed corrugated zinc roof silhouette using
 * solid ExtrudeGeometry wedge so roof profiles match the Shippuden rooftops.
 * Grounded at local y = 0.
 */
export function createAmePitchedRoofCap(
  palette: AmeMaterialPalette,
  width: number,
  height: number,
  depth: number,
  opts: { ridgeSkew?: number; mat?: THREE.Material } = {},
): THREE.Group {
  const g = new THREE.Group();
  const skew = opts.ridgeSkew ?? 0.35; // asymmetric sawtooth/shed ridge bias
  const hw = width * 0.5;
  const ridgeZ = (skew - 0.5) * depth;

  // Profile in Z-Y plane extruded along X
  const shape = new THREE.Shape();
  shape.moveTo(-depth * 0.5, 0);
  shape.lineTo(depth * 0.5, 0);
  shape.lineTo(ridgeZ, height);
  shape.closePath();

  const bodyGeo = new THREE.ExtrudeGeometry(shape, {
    depth: width - 0.14,
    bevelEnabled: true,
    bevelThickness: 0.04,
    bevelSize: 0.04,
    bevelSegments: 2,
  });
  bodyGeo.rotateY(Math.PI / 2);
  bodyGeo.translate(-hw + 0.07, 0, 0);
  bodyGeo.computeVertexNormals();
  const body = makeAmeMesh(bodyGeo, palette.slateDark, palette, {
    subtleEdges: true,
    edgeAngle: 42,
  });
  g.add(body);

  // Overhanging corrugated sheet slabs along both roof slopes
  const slopeFrontLen = Math.hypot(depth * 0.5 - ridgeZ, height) + 0.32;
  const slopeFrontAng = Math.atan2(height, depth * 0.5 - ridgeZ);
  const frontSlope = createBeveledAmeBlockMesh(
    width + 0.24,
    0.12,
    slopeFrontLen,
    opts.mat ?? palette.corrugatedZinc,
    palette,
    { cornerRadius: 0.03, bevelSize: 0.015 },
  );
  frontSlope.position.set(0, height * 0.5 + 0.04, (depth * 0.5 + ridgeZ) * 0.5);
  frontSlope.rotation.x = slopeFrontAng;
  g.add(frontSlope);

  const slopeBackLen = Math.hypot(ridgeZ - -depth * 0.5, height) + 0.26;
  const slopeBackAng = Math.atan2(height, ridgeZ - -depth * 0.5);
  const backSlope = createBeveledAmeBlockMesh(
    width + 0.24,
    0.12,
    slopeBackLen,
    palette.corrugatedDark,
    palette,
    { cornerRadius: 0.03, bevelSize: 0.015 },
  );
  backSlope.position.set(0, height * 0.5 + 0.04, (-depth * 0.5 + ridgeZ) * 0.5);
  backSlope.rotation.x = -slopeBackAng;
  g.add(backSlope);

  // Heavy steel ridge cap beam uniting both slopes
  const ridgeCap = createBeveledAmeBlockMesh(
    width + 0.28,
    0.18,
    0.28,
    palette.steelTrim,
    palette,
    { cornerRadius: 0.03, bevelSize: 0.02 },
  );
  ridgeCap.position.set(0, height + 0.04, ridgeZ);
  g.add(ridgeCap);

  return g;
}

/**
 * Creates a smooth curved tapered circular/decagonal horn BufferGeometry along a 3D spine
 * (replaces flat extruded slab horns so the Citadel gargoyle horn reads organically in front & 3/4 views).
 */
function createCurvedTaperedHornGeo(
  points: THREE.Vector3[],
  rStart: number,
  rEnd: number,
  tubularSegs = 14,
  radialSegs = 10,
): THREE.BufferGeometry {
  const curve = new THREE.CatmullRomCurve3(points);
  const frames = curve.computeFrenetFrames(tubularSegs, false);
  const positions: number[] = [];
  const uvs: number[] = [];
  const indices: number[] = [];

  for (let i = 0; i <= tubularSegs; i++) {
    const t = i / tubularSegs;
    const pt = curve.getPointAt(t);
    const N = frames.normals[i];
    const B = frames.binormals[i];
    // Slightly elliptical horn cross-section (taller vertically along curvature, narrower in X)
    const r = THREE.MathUtils.lerp(rStart, rEnd, Math.pow(t, 0.88));
    for (let j = 0; j <= radialSegs; j++) {
      const a = (j / radialSegs) * Math.PI * 2;
      const ca = Math.cos(a) * r * 0.84;
      const sa = Math.sin(a) * r * 1.12;
      positions.push(
        pt.x + ca * N.x + sa * B.x,
        pt.y + ca * N.y + sa * B.y,
        pt.z + ca * N.z + sa * B.z,
      );
      uvs.push(j / radialSegs, t);
    }
  }

  const stride = radialSegs + 1;
  for (let i = 0; i < tubularSegs; i++) {
    for (let j = 0; j < radialSegs; j++) {
      const a = i * stride + j;
      const b = (i + 1) * stride + j;
      const c = (i + 1) * stride + (j + 1);
      const d = i * stride + (j + 1);
      indices.push(a, b, d);
      indices.push(b, c, d);
    }
  }

  // Close root and tip caps cleanly for watertight geometry
  const p0 = curve.getPointAt(0);
  const rootCenterIdx = positions.length / 3;
  positions.push(p0.x, p0.y, p0.z);
  uvs.push(0.5, 0);
  for (let j = 0; j < radialSegs; j++) {
    indices.push(rootCenterIdx, j + 1, j);
  }

  const p1 = curve.getPointAt(1);
  const tipCenterIdx = positions.length / 3;
  positions.push(p1.x, p1.y, p1.z);
  uvs.push(0.5, 1);
  const lastRing = tubularSegs * stride;
  for (let j = 0; j < radialSegs; j++) {
    indices.push(tipCenterIdx, lastRing + j, lastRing + j + 1);
  }

  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  geo.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
  geo.setIndex(indices);
  geo.computeVertexNormals();
  return geo;
}

/**
 * Iconic Amegakure Citadel Hooded Gargoyle Statue-Mask Balcony (1:1 inspired by Pain's
 * tower face sculptures in Naruto Shippuden Ref 03): contoured sculpted stone head tapering
 * along jaw and cheekbones, layered gothic helmet cowl + curved tapered bone-bronze horn,
 * deeply recessed angled dark eye hollows beneath scowling brow arches, sharp nasal ridge,
 * 4 curved segmented finger-pipe cheek clamps wrapping into tower conduits, gaping dark mouth
 * with fangs, and compact downward-curved crimson tongue balcony.
 */
export function createAmeGargoyleFaceBalcony(
  palette: AmeMaterialPalette,
  width = 4.2,
  height = 5.4,
  opts: { hideBalconyRail?: boolean; variant?: 'hornedClamp' | 'tonguedStriped' | 'full' } = {},
): THREE.Group {
  const g = new THREE.Group();
  const variant = opts.variant ?? 'full';
  const hasHorn = variant === 'hornedClamp' || variant === 'full';
  const hasClamps = variant === 'hornedClamp' || variant === 'full';
  const hasTongue = variant === 'tonguedStriped' || variant === 'full';

  // 1. Stepped swept-back Gothic stone cowl & crown spine (anchors head solidly to tower shaft)
  const cowlW = width * 0.9;
  const hoodShape = new THREE.Shape();
  hoodShape.moveTo(-cowlW * 0.36, -height * 0.5);
  hoodShape.lineTo(cowlW * 0.36, -height * 0.5);
  hoodShape.lineTo(cowlW * 0.48, -height * 0.14);
  hoodShape.lineTo(cowlW * 0.44, height * 0.24);
  hoodShape.quadraticCurveTo(cowlW * 0.24, height * 0.5, 0, height * 0.66);
  hoodShape.quadraticCurveTo(-cowlW * 0.24, height * 0.5, -cowlW * 0.44, height * 0.24);
  hoodShape.lineTo(-cowlW * 0.48, -height * 0.14);
  hoodShape.closePath();

  const cowlGeo = new THREE.ExtrudeGeometry(hoodShape, {
    depth: 1.45,
    bevelEnabled: true,
    bevelThickness: 0.15,
    bevelSize: 0.12,
    bevelSegments: 2,
    curveSegments: 8,
  });
  cowlGeo.translate(0, 0, -0.58);
  cowlGeo.computeVertexNormals();
  const cowl = makeAmeMesh(cowlGeo, palette.gargoyleBronze, palette, {
    subtleEdges: false,
    edgeAngle: 34,
  });
  g.add(cowl);

  // Swept pointed dorsal cowl crest jutting back-and-up behind forehead horn (Ref 03 silhouette!)
  const crestShape = new THREE.Shape();
  crestShape.moveTo(-0.32, height * 0.22);
  crestShape.quadraticCurveTo(0.28, height * 0.44, 0.92, height * 0.66);
  crestShape.quadraticCurveTo(0.18, height * 0.54, -0.52, height * 0.46);
  crestShape.closePath();
  const crestGeo = new THREE.ExtrudeGeometry(crestShape, {
    depth: 0.52,
    bevelEnabled: true,
    bevelThickness: 0.08,
    bevelSize: 0.06,
    bevelSegments: 2,
    curveSegments: 6,
  });
  crestGeo.rotateY(-Math.PI / 2);
  crestGeo.translate(0.26, 0, 0.72);
  crestGeo.computeVertexNormals();
  const spineCrest = makeAmeMesh(crestGeo, palette.gargoyleBronze, palette, {
    subtleEdges: true,
    edgeAngle: 36,
  });
  g.add(spineCrest);

  // 2. Sculpted Contoured Stone Skull/Face Mass (tapered cheekbones -> strong angular chin)
  const fW = width * 0.64;
  const fH = height * 0.86;
  const faceShape = new THREE.Shape();
  faceShape.moveTo(-fW * 0.22, -fH * 0.52);
  faceShape.lineTo(fW * 0.22, -fH * 0.52);
  faceShape.lineTo(fW * 0.42, -fH * 0.24);
  faceShape.lineTo(fW * 0.5, height * 0.04);
  faceShape.lineTo(fW * 0.44, height * 0.26);
  faceShape.quadraticCurveTo(fW * 0.24, height * 0.42, 0, height * 0.46);
  faceShape.quadraticCurveTo(-fW * 0.24, height * 0.42, -fW * 0.44, height * 0.26);
  faceShape.lineTo(-fW * 0.5, height * 0.04);
  faceShape.lineTo(-fW * 0.42, -fH * 0.24);
  faceShape.closePath();

  const faceGeo = new THREE.ExtrudeGeometry(faceShape, {
    depth: 1.06,
    bevelEnabled: true,
    bevelThickness: 0.26,
    bevelSize: 0.18,
    bevelSegments: 3,
    curveSegments: 8,
  });
  faceGeo.translate(0, -height * 0.03, 0.54);
  faceGeo.computeVertexNormals();
  const sculptedFace = makeAmeMesh(faceGeo, palette.gargoyleBronze, palette, {
    subtleEdges: true,
    edgeAngle: 36,
  });
  g.add(sculptedFace);

  // Heavy forward brow helmet visor & deeply undercut shadow shelf creating strong dramatic face relief
  const browCrown = createBeveledAmeBlockMesh(
    width * 0.66,
    0.38,
    0.96,
    palette.gargoyleBronze,
    palette,
    { cornerRadius: 0.1, bevelSize: 0.05 },
  );
  browCrown.position.set(0, height * 0.29, 1.4);
  browCrown.rotation.x = 0.16;
  g.add(browCrown);

  const browShadowShelf = createBeveledAmeBlockMesh(
    width * 0.56,
    0.26,
    0.76,
    palette.slateDark,
    palette,
    { cornerRadius: 0.06, bevelSize: 0.03, noEdges: true },
  );
  browShadowShelf.position.set(0, height * 0.21, 1.48);
  g.add(browShadowShelf);

  if (hasHorn) {
    // Iconic curved tapered bone-ochre forehead horn + stepped dark armored collar socket (Ref 03 right!)
    const hornSocket = createBeveledAmeDrumMesh(0.32, 0.4, 0.38, palette.slateDark, palette, {
      radialSegs: 12,
      bevel: 0.04,
    });
    hornSocket.rotation.x = Math.PI * 0.34;
    hornSocket.position.set(0, height * 0.37, 1.52);
    g.add(hornSocket);

    const hornGeo = createCurvedTaperedHornGeo(
      [
        new THREE.Vector3(0, height * 0.36, 1.38),
        new THREE.Vector3(0, height * 0.46, 1.98),
        new THREE.Vector3(0, height * 0.62, 2.58),
        new THREE.Vector3(0, height * 0.82, 3.04),
      ],
      0.29,
      0.025,
      14,
      10,
    );
    const hornMesh = makeAmeMesh(hornGeo, palette.pipeCopperRust, palette, {
      subtleEdges: true,
      edgeAngle: 48,
    });
    g.add(hornMesh);
  } else {
    // Sleeker tiered headband ridge for Ref 03 left tongued statue
    const browBand = createBeveledAmeBlockMesh(
      width * 0.58,
      0.24,
      0.84,
      palette.slateDark,
      palette,
      { cornerRadius: 0.06, bevelSize: 0.03 },
    );
    browBand.position.set(0, height * 0.35, 1.32);
    g.add(browBand);
  }

  // 3. Fierce Sculpted Brow Arches, Deeply Recessed Eye Cavities + Carved Eyeballs, Cheekbones & Scars
  for (const sx of [-1, 1]) {
    // Bold angled stone scowl arch catching top-down light cleanly
    const scowl = createBeveledAmeBlockMesh(
      width * 0.28,
      0.24,
      0.66,
      palette.gargoyleBronze,
      palette,
      { cornerRadius: 0.05, bevelSize: 0.03 },
    );
    scowl.position.set(sx * (width * 0.145), height * 0.16, 1.56);
    scowl.rotation.z = sx * 0.38;
    scowl.rotation.y = -sx * 0.24;
    g.add(scowl);

    // Deep dark recessed orbital eye socket
    const eyeHollow = createBeveledAmeBlockMesh(
      width * 0.21,
      0.32,
      0.34,
      palette.portalVoid,
      palette,
      { cornerRadius: 0.05, bevelSize: 0.02, noEdges: true },
    );
    eyeHollow.position.set(sx * (width * 0.145), height * 0.08, 1.58);
    eyeHollow.rotation.z = sx * 0.28;
    eyeHollow.rotation.y = -sx * 0.18;
    g.add(eyeHollow);

    // Sculpted pale stone eyeball & fierce slit pupil recessed inside the dark eye cavity
    const eyeOrb = makeAmeMesh(
      new THREE.SphereGeometry(width * 0.052, 8, 6),
      palette.slateLight,
      palette,
      { noEdges: true },
    );
    eyeOrb.scale.set(1.2, 0.78, 0.65);
    eyeOrb.position.set(sx * (width * 0.142), height * 0.082, 1.71);
    eyeOrb.rotation.y = -sx * 0.16;
    g.add(eyeOrb);

    const pupil = createBeveledAmeBlockMesh(0.055, 0.12, 0.06, palette.portalVoid, palette, {
      noEdges: true,
    });
    pupil.position.set(sx * (width * 0.142), height * 0.082, 1.75);
    g.add(pupil);

    // Chiseled multi-faceted cheekbone boss catching directional grazing light
    const cheekBone = createBeveledAmeBlockMesh(
      width * 0.23,
      0.36,
      0.64,
      palette.gargoyleBronze,
      palette,
      { cornerRadius: 0.07, bevelSize: 0.04 },
    );
    cheekBone.position.set(sx * (width * 0.185), -height * 0.035, 1.46);
    cheekBone.rotation.z = sx * 0.18;
    cheekBone.rotation.y = -sx * 0.34;
    g.add(cheekBone);

    if (hasTongue) {
      // Twin Ref 03 crimson cheek war-paint stripes
      for (let sIdx = 0; sIdx < 2; sIdx++) {
        const scar = createBeveledAmeBlockMesh(
          width * 0.14,
          0.075,
          0.08,
          palette.pipeCopperRust,
          palette,
          { cornerRadius: 0.02, bevelSize: 0.01, noEdges: true },
        );
        scar.position.set(sx * (width * 0.19), -height * (0.045 + sIdx * 0.045), 1.76 - sIdx * 0.02);
        scar.rotation.z = sx * 0.24;
        scar.rotation.y = -sx * 0.3;
        g.add(scar);
      }
    } else {
      // Twin metallic Pain-motif cheekbone receiver studs on horned guardian face
      for (const studY of [-0.01, -0.09]) {
        const stud = createBeveledAmeDrumMesh(0.055, 0.07, 0.2, palette.steelTrim, palette, {
          radialSegs: 8,
          bevel: 0.01,
          noEdges: true,
        });
        stud.rotation.x = Math.PI / 2;
        stud.rotation.z = -sx * 0.22;
        stud.position.set(sx * (width * 0.22), height * studY, 1.66);
        g.add(stud);
      }
    }
  }

  // Prominent high-relief wedged stone nose bridge + flared nostril wings + nasal piercing rod
  const noseShape = new THREE.Shape();
  noseShape.moveTo(0, height * 0.17);
  noseShape.lineTo(0.64, -height * 0.045);
  noseShape.lineTo(0.02, -height * 0.07);
  noseShape.closePath();
  const noseGeo = new THREE.ExtrudeGeometry(noseShape, {
    depth: 0.36,
    bevelEnabled: true,
    bevelThickness: 0.06,
    bevelSize: 0.045,
    bevelSegments: 2,
  });
  noseGeo.rotateY(-Math.PI / 2);
  noseGeo.translate(0.18, 0, 1.56);
  noseGeo.computeVertexNormals();
  const nose = makeAmeMesh(noseGeo, palette.gargoyleBronze, palette, {
    subtleEdges: true,
    edgeAngle: 35,
  });
  g.add(nose);

  const nosePiercing = createBeveledAmeDrumMesh(0.052, 0.052, 0.56, palette.slateDark, palette, {
    radialSegs: 8,
    bevel: 0.01,
    noEdges: true,
  });
  nosePiercing.rotation.z = Math.PI / 2;
  nosePiercing.position.set(0, height * 0.02, 1.96);
  g.add(nosePiercing);

  // 4. Sculpted Mouth: either Gaping Open Maw + Long Pointed Curved Tongue (Ref 03 Left)
  //    or Fierce Clenched Fanged Grimace + Chiseled Chin (Ref 03 Right)
  const mouthW = width * 0.46;
  const mouthH = hasTongue ? height * 0.27 : height * 0.16;
  const mouthVoid = createBeveledAmeBlockMesh(mouthW, mouthH, 0.92, palette.portalVoid, palette, {
    cornerRadius: 0.09,
    bevelSize: 0.04,
    noEdges: true,
  });
  mouthVoid.position.set(0, hasTongue ? -height * 0.24 : -height * 0.21, 1.32);
  g.add(mouthVoid);

  const upperLip = createBeveledAmeBlockMesh(
    width * 0.5,
    0.22,
    0.62,
    palette.gargoyleBronze,
    palette,
    { cornerRadius: 0.07, bevelSize: 0.04 },
  );
  upperLip.position.set(0, -height * 0.115, 1.56);
  g.add(upperLip);

  for (let f = -2; f <= 2; f++) {
    const fang = createBeveledAmeBlockMesh(
      0.11,
      Math.abs(f) === 2 ? 0.28 : 0.18,
      0.14,
      palette.steelTrim,
      palette,
      { cornerRadius: 0.02, bevelSize: 0.01, noEdges: true },
    );
    fang.position.set(f * (mouthW * 0.18), -height * 0.16, 1.7);
    g.add(fang);
  }

  const chin = createBeveledAmeBlockMesh(
    width * 0.44,
    hasTongue ? 0.52 : 0.72,
    1.04,
    palette.gargoyleBronze,
    palette,
    { cornerRadius: 0.12, bevelSize: 0.06 },
  );
  chin.position.set(0, hasTongue ? -height * 0.43 : -height * 0.38, 1.2);
  g.add(chin);

  if (hasTongue) {
    // Long, sharply pointed crimson tongue jutting outward & downward in classic Ref 03 profile!
    const tongueGeo = createCurvedTaperedHornGeo(
      [
        new THREE.Vector3(0, -height * 0.25, 1.35),
        new THREE.Vector3(0, -height * 0.29, 2.05),
        new THREE.Vector3(0, -height * 0.42, 2.68),
        new THREE.Vector3(0, -height * 0.58, 3.12),
      ],
      width * 0.125,
      0.025,
      14,
      10,
    );
    tongueGeo.scale(1.35, 0.72, 1.0);
    const tongueMesh = makeAmeMesh(tongueGeo, palette.akatsukiCrimson, palette, {
      subtleEdges: true,
      edgeAngle: 42,
    });
    g.add(tongueMesh);

    if (!opts.hideBalconyRail) {
      const treadGrate = createBeveledAmeBlockMesh(
        width * 0.24,
        0.06,
        0.95,
        palette.steelGrate,
        palette,
        { noEdges: true },
      );
      treadGrate.position.set(0, -height * 0.24, 1.9);
      treadGrate.rotation.x = 0.16;
      g.add(treadGrate);
    }
  } else {
    // Armored lower-lip & chin clamp bar on Horned Guardian variant
    const lowerLip = createBeveledAmeBlockMesh(
      width * 0.46,
      0.2,
      0.56,
      palette.gargoyleBronze,
      palette,
      { cornerRadius: 0.07, bevelSize: 0.04 },
    );
    lowerLip.position.set(0, -height * 0.28, 1.54);
    g.add(lowerLip);
  }

  // 5. Signature Ref 03 "Four Segmented Steel/Verdigris Finger-Pipe Clamps" hugging cheeks back into tower conduits
  if (hasClamps) {
    const clampTiers: Array<{
      frontY: number;
      midY: number;
      backY: number;
      frontZ: number;
      r: number;
      mat: THREE.Material;
    }> = [
      { frontY: height * 0.14, midY: height * 0.1, backY: -height * 0.02, frontZ: 1.56, r: 0.165, mat: palette.pipeVerdigris },
      { frontY: height * 0.01, midY: -height * 0.04, backY: -height * 0.18, frontZ: 1.62, r: 0.175, mat: palette.pipeMetal },
      { frontY: -height * 0.13, midY: -height * 0.18, backY: -height * 0.34, frontZ: 1.56, r: 0.165, mat: palette.pipeVerdigris },
      { frontY: -height * 0.27, midY: -height * 0.34, backY: -height * 0.48, frontZ: 1.44, r: 0.155, mat: palette.slateDark },
    ];
    for (const sx of [-1, 1]) {
      for (const c of clampTiers) {
        const clamp = createAmeIndustrialPipeRun(
          palette,
          [
            new THREE.Vector3(sx * (width * 0.19), c.frontY, c.frontZ),
            new THREE.Vector3(sx * (width * 0.39), c.midY, c.frontZ - 0.18),
            new THREE.Vector3(sx * (width * 0.47), c.backY, 0.42),
            new THREE.Vector3(sx * (width * 0.38), c.backY - 0.12, -0.35),
          ],
          c.r,
          { mat: c.mat, flangeMat: palette.steelTrim, flangeCount: 4, radialSegs: 8 },
        );
        g.add(clamp);
      }
    }
  } else {
    // Lighter twin neck/jaw conduit collars behind cheek on Tongued Guardian variant (Ref 03 left)
    for (const sx of [-1, 1]) {
      for (const [cy, cr] of [
        [-height * 0.18, 0.14],
        [-height * 0.36, 0.15],
      ] as const) {
        const sidePipe = createAmeIndustrialPipeRun(
          palette,
          [
            new THREE.Vector3(sx * (width * 0.38), cy + 0.16, 1.02),
            new THREE.Vector3(sx * (width * 0.45), cy, 0.35),
            new THREE.Vector3(sx * (width * 0.38), cy - 0.14, -0.35),
          ],
          cr,
          { mat: palette.pipeMetal, flangeMat: palette.steelTrim, flangeCount: 3, radialSegs: 8 },
        );
        g.add(sidePipe);
      }
    }
  }

  return g;
}

/**
 * Multi-tiered fluted pipe-organ & gothic flying-buttress tower crown
 * matching Pain's central spire pinnacle in Naruto Shippuden (grounded at y = 0, Ref 03!).
 */
export function createAmeGothicCrown(
  palette: AmeMaterialPalette,
  baseRadius: number,
  height: number,
): { group: THREE.Group; beaconMesh: THREE.Mesh } {
  const g = new THREE.Group();

  // Lower stepped plum-concrete belfry core with recessed dark slit embrasures (Ref 03 upper tier!)
  const belfryH = height * 0.42;
  const belfryW = baseRadius * 1.18;
  const belfryCore = createBeveledAmeBlockMesh(
    belfryW,
    belfryH,
    belfryW,
    palette.gargoyleBronze,
    palette,
    { cornerRadius: 0.08, bevelSize: 0.04 },
  );
  belfryCore.position.y = belfryH * 0.5;
  g.add(belfryCore);

  // Dark vertical slit windows recessed cleanly into belfry faces
  for (let i = 0; i < 4; i++) {
    const holder = new THREE.Group();
    holder.rotation.y = (i * Math.PI) / 2;
    const slit = createBeveledAmeBlockMesh(0.24, belfryH * 0.46, 0.16, palette.portalVoid, palette, {
      noEdges: true,
    });
    slit.position.set(0, belfryH * 0.54, belfryW * 0.5 + 0.02);
    holder.add(slit);
    g.add(holder);
  }

  // Stepped upper drum tier tucked closely behind vertical organ silos
  const upperCore = createBeveledAmeDrumMesh(
    baseRadius * 0.28,
    baseRadius * 0.52,
    height * 0.36,
    palette.rivetedSteel,
    palette,
    { radialSegs: 8, bevel: 0.05 },
  );
  upperCore.position.y = height * 0.58;
  g.add(upperCore);

  // 12 tightly packed shoulder-to-shoulder stepped verdigris organ pipes with rounded dome caps (Ref 03!)
  const pipeCount = 12;
  for (let i = 0; i < pipeCount; i++) {
    const ang = (i / pipeCount) * Math.PI * 2;
    const tier = i % 3;
    const pTopY = height * (tier === 0 ? 0.78 : tier === 1 ? 0.64 : 0.5);
    const pR = baseRadius * (tier === 0 ? 0.13 : 0.11);
    const rBot = baseRadius * 0.86;
    const rMid = baseRadius * (tier === 0 ? 0.54 : 0.68);
    const rTop = baseRadius * (tier === 0 ? 0.32 : 0.44);
    const mat = i % 3 === 1 ? palette.pipeMetal : palette.pipeVerdigris;

    const pipe = createAmeIndustrialPipeRun(
      palette,
      [
        new THREE.Vector3(Math.cos(ang) * rBot, 0.08, Math.sin(ang) * rBot),
        new THREE.Vector3(Math.cos(ang) * rMid, pTopY * 0.52, Math.sin(ang) * rMid),
        new THREE.Vector3(Math.cos(ang) * rTop, pTopY, Math.sin(ang) * rTop),
      ],
      pR,
      { mat, flangeCount: 4, radialSegs: 8 },
    );
    g.add(pipe);

    // Distinct domed silo cap at top of tallest pipes (Ref 03 top crown!)
    if (tier === 0) {
      const capDome = makeAmeMesh(
        new THREE.SphereGeometry(pR * 1.06, 8, 6, 0, Math.PI * 2, 0, Math.PI * 0.55),
        mat,
        palette,
        { noEdges: true },
      );
      capDome.position.set(Math.cos(ang) * rTop, pTopY, Math.sin(ang) * rTop);
      g.add(capDome);
    }
  }

  // Twin tall summit organ silos flanking the spire core (Ref 03 very top cylindrical caps!)
  for (const [ox, oz, sRad, sH] of [
    [-baseRadius * 0.24, 0.16, baseRadius * 0.18, height * 0.78],
    [baseRadius * 0.24, -0.16, baseRadius * 0.14, height * 0.7],
  ] as const) {
    const silo = createBeveledAmeDrumMesh(sRad, sRad * 1.04, sH, palette.pipeVerdigris, palette, {
      radialSegs: 10,
      bevel: 0.03,
    });
    silo.position.set(ox, sH * 0.5 + 0.05, oz);
    g.add(silo);
    const siloCap = makeAmeMesh(
      new THREE.SphereGeometry(sRad, 10, 6, 0, Math.PI * 2, 0, Math.PI * 0.55),
      palette.pipeMetal,
      palette,
      { noEdges: true },
    );
    siloCap.position.set(ox, sH + 0.02, oz);
    g.add(siloCap);
  }

  // Bolted horizontal cinch collars binding the converging pipe bundle
  for (const [frac, radScale] of [
    [0.34, 0.78],
    [0.58, 0.56],
  ] as const) {
    const collar = createBeveledAmeDrumMesh(
      baseRadius * radScale,
      baseRadius * (radScale + 0.04),
      Math.max(0.18, height * 0.03),
      palette.slateDark,
      palette,
      { radialSegs: 8, bevel: 0.02, noEdges: true },
    );
    collar.position.y = height * frac;
    g.add(collar);
  }

  // Asymmetric thin dark steel lightning/radio spars + vertical corner antenna needles (Ref 03 crisp dark silhouette)
  for (const [fy, span, rotY, tiltZ, isTwin] of [
    [0.48, baseRadius * 2.15, 0.22, 0.12, true],
    [0.68, baseRadius * 1.85, -0.34, -0.1, false],
    [0.86, baseRadius * 1.35, 0.58, 0.16, false],
  ] as const) {
    const offsets = isTwin ? [-0.14, 0.14] : [0];
    for (const oy of offsets) {
      const sparGrp = new THREE.Group();
      sparGrp.position.set(0, height * fy + oy, 0);
      sparGrp.rotation.y = rotY;
      sparGrp.rotation.z = tiltZ;
      const rod = makeAmeMesh(
        new THREE.CylinderGeometry(0.032, 0.032, span, 6),
        palette.slateDark,
        palette,
        { noEdges: true },
      );
      rod.rotation.z = Math.PI / 2;
      sparGrp.add(rod);
      for (const sx of [-1, 1]) {
        const tip = makeAmeMesh(new THREE.SphereGeometry(0.068, 7, 6), palette.slateDark, palette, {
          noEdges: true,
        });
        tip.position.x = sx * (span * 0.5);
        sparGrp.add(tip);
      }
      g.add(sparGrp);
    }
  }

  // Secondary tall thin radio needle flanking the main lightning spire (Ref 03 asymmetric peak)
  const sideNeedle = makeAmeMesh(
    new THREE.CylinderGeometry(0.03, 0.05, height * 0.42, 6),
    palette.slateDark,
    palette,
    { noEdges: true },
  );
  sideNeedle.position.set(-baseRadius * 0.46, height * 0.68, baseRadius * 0.18);
  g.add(sideNeedle);

  // 4 short hooked vent elbow pipes poking out around the crown base
  for (let i = 0; i < 4; i++) {
    const ang = (i * Math.PI) / 2 + Math.PI / 4;
    const rOut = baseRadius * 0.96;
    const hook = createAmeIndustrialPipeRun(
      palette,
      [
        new THREE.Vector3(Math.cos(ang) * rOut, 0.06, Math.sin(ang) * rOut),
        new THREE.Vector3(Math.cos(ang) * rOut, height * 0.22, Math.sin(ang) * rOut),
        new THREE.Vector3(Math.cos(ang) * (rOut * 0.72), height * 0.22, Math.sin(ang) * (rOut * 0.72)),
      ],
      baseRadius * 0.085,
      { mat: palette.pipeVerdigris, flangeCount: 2, radialSegs: 8 },
    );
    g.add(hook);
  }

  const spire = createAmeLightningSpire(palette, height * 0.44, baseRadius * 0.18);
  spire.group.position.y = height * 0.7;
  g.add(spire.group);

  return { group: g, beaconMesh: spire.beaconMesh };
}

/**
 * Sagging overhead Amegakure power/utility cable catenary spanning two 3D points.
 */
export function createAmeUtilityCables(
  palette: AmeMaterialPalette,
  pStart: THREE.Vector3,
  pEnd: THREE.Vector3,
  sag = 1.1,
  count = 2,
): THREE.Group {
  const g = new THREE.Group();
  for (let i = 0; i < count; i++) {
    const offset = (i - (count - 1) * 0.5) * 0.38;
    const s = pStart.clone().add(new THREE.Vector3(0, offset * 0.45, offset));
    const e = pEnd.clone().add(new THREE.Vector3(0, offset * 0.45, offset));
    const mid = s.clone().lerp(e, 0.5);
    mid.y -= sag + i * 0.22;
    const curve = new THREE.CatmullRomCurve3([s, mid, e]);
    const geo = new THREE.TubeGeometry(curve, 14, 0.048, 6, false);
    const mesh = makeAmeMesh(geo, palette.slateDark, palette, { noEdges: true });
    g.add(mesh);
  }
  return g;
}

/**
 * Framed circular Amegakure 4-slash raindrop crest medallion.
 */
export function createAmeCrestMedallion(
  palette: AmeMaterialPalette,
  radius = 0.78,
): THREE.Group {
  const g = new THREE.Group();
  const frame = createBeveledAmeDrumMesh(
    radius + 0.1,
    radius + 0.12,
    0.16,
    palette.steelTrim,
    palette,
    { radialSegs: 24 },
  );
  frame.rotation.x = Math.PI / 2;
  g.add(frame);

  const disc = makeAmeMesh(
    new THREE.CylinderGeometry(radius, radius, 0.08, 24),
    palette.rainCrest,
    palette,
    { noEdges: true },
  );
  disc.rotation.x = Math.PI / 2;
  disc.position.z = 0.06;
  g.add(disc);
  return g;
}

/**
 * Amegakure lightning-conductor mast & sensor beacon antenna (grounded at y = 0).
 */
export function createAmeLightningSpire(
  palette: AmeMaterialPalette,
  height = 4.2,
  baseRadius = 0.32,
): { group: THREE.Group; beaconMesh: THREE.Mesh } {
  const g = new THREE.Group();

  const plinth = createBeveledAmeDrumMesh(
    baseRadius * 0.85,
    baseRadius,
    height * 0.22,
    palette.rivetedSteel,
    palette,
    { radialSegs: 16 },
  );
  plinth.position.y = height * 0.11;
  g.add(plinth);

  const mast = createBeveledAmeDrumMesh(
    0.045,
    baseRadius * 0.48,
    height * 0.78,
    palette.pipeMetal,
    palette,
    { radialSegs: 12, bevel: 0.02 },
  );
  mast.position.y = height * 0.22 + height * 0.39;
  g.add(mast);

  for (const frac of [0.56, 0.76]) {
    const crossBar = createBeveledAmeBlockMesh(
      baseRadius * (2.6 - frac),
      0.08,
      0.08,
      palette.steelTrim,
      palette,
      { cornerRadius: 0.015, bevelSize: 0.01, noEdges: true },
    );
    crossBar.position.y = height * frac;
    g.add(crossBar);
  }

  const beaconMesh = makeAmeMesh(
    new THREE.SphereGeometry(0.16, 12, 10),
    palette.crimsonBeacon,
    palette,
    { noEdges: true },
  );
  beaconMesh.position.y = height;
  g.add(beaconMesh);

  return { group: g, beaconMesh };
}

/**
 * Steam / rain-mist cluster plume for Amegakure vents and rooftop exhausts.
 */
export function createAmeSteamCluster(
  palette: AmeMaterialPalette,
  width = 3.2,
  depth = 2.4,
  height = 1.6,
  seed = 1,
): THREE.Group {
  const g = new THREE.Group();
  const puffs = 6;
  for (let i = 0; i < puffs; i++) {
    const t = i / puffs;
    const ang = t * Math.PI * 2 + seed * 0.7;
    const r = Math.max(0.32, (0.36 + (i % 3) * 0.14) * Math.min(width, height) * 0.45);
    const sphere = makeAmeMesh(new THREE.SphereGeometry(r, 12, 9), palette.steamWhite, palette, {
      noEdges: true,
      castShadow: false,
      receiveShadow: false,
    });
    sphere.position.set(
      Math.cos(ang) * width * 0.26,
      r * 0.72 + (i % 2) * height * 0.15,
      Math.sin(ang) * depth * 0.26,
    );
    sphere.scale.set(1.25, 0.78, 1.15);
    g.add(sphere);
  }
  return g;
}

/**
 * Distant silhouetted Pain-era Amegakure horizon towers with 4 distinct industrial
 * archetypes (cylindrical water-silo, pipe-organ concrete spire, stepped brutalist tower,
 * and bridged twin industrial shafts) so the far skyline reads immediately as Amegakure.
 */
export function createAmeHorizonTower(
  palette: AmeMaterialPalette,
  opts: { width: number; depth: number; height: number; seed: number; name?: string },
): THREE.Group {
  const g = new THREE.Group();
  if (opts.name) g.name = opts.name;

  const variant = Math.abs(opts.seed) % 5;
  const podSide = opts.seed % 2 === 0 ? 1 : -1;

  if (variant === 0) {
    // Archetype A (20%): Slender Cylindrical Industrial Water-Silo Tower with circular catwalk rings & rooftop tank
    const rad = opts.width * 0.35;
    const bodyH = opts.height * 0.84;
    const drum = makeAmeMesh(
      new THREE.CylinderGeometry(rad * 0.92, rad * 1.02, bodyH, 12),
      palette.slateConcrete,
      palette,
      { noEdges: true },
    );
    drum.position.y = bodyH * 0.5;
    g.add(drum);

    for (const frac of [0.56, 0.88]) {
      const ring = makeAmeMesh(
        new THREE.CylinderGeometry(rad * 1.16, rad * 1.12, 0.58, 12),
        palette.slateDark,
        palette,
        { noEdges: true },
      );
      ring.position.y = bodyH * frac;
      g.add(ring);
    }

    const dome = makeAmeMesh(
      new THREE.SphereGeometry(rad * 0.92, 10, 6, 0, Math.PI * 2, 0, Math.PI * 0.45),
      palette.rivetedSteel,
      palette,
      { noEdges: true },
    );
    dome.position.y = bodyH - 0.1;
    g.add(dome);

    for (let p = 0; p < 3; p++) {
      const a = (p / 3) * Math.PI * 2 + 0.4;
      const pH = bodyH * (0.78 + (p % 2) * 0.16);
      const pipe = makeAmeMesh(
        new THREE.CylinderGeometry(0.22, 0.24, pH, 6),
        p === 1 ? palette.pipeVerdigris : palette.pipeMetal,
        palette,
        { noEdges: true },
      );
      pipe.position.set(Math.cos(a) * (rad * 1.04), pH * 0.5, Math.sin(a) * (rad * 1.04));
      g.add(pipe);
    }

    const tankH = opts.height * 0.14;
    const tank = makeAmeMesh(
      new THREE.CylinderGeometry(rad * 0.44, rad * 0.44, tankH, 10),
      palette.rivetedSteel,
      palette,
      { noEdges: true },
    );
    tank.position.set(podSide * rad * 0.28, bodyH + tankH * 0.65, 0);
    g.add(tank);
  } else if (variant === 1 || variant === 2) {
    // Archetype B (40%): Iconic Anime Overhanging-Slab Pipe-Organ Crown Spire (center of image_b8a1bcc0)
    const shaftH = opts.height * 0.56;
    const pinH = opts.height * 0.46;
    const sw = opts.width * 0.88;
    const sd = opts.depth * 0.88;

    const shaft = createBeveledAmeBlockMesh(sw, shaftH, sd, palette.slateConcrete, palette, {
      bevelSize: 0.08,
      noEdges: true,
    });
    shaft.position.y = shaftH * 0.5;
    g.add(shaft);

    // Shoulder-to-shoulder verdigris vertical pipe wall along front & sides
    for (let k = -2; k <= 2; k++) {
      const pH = shaftH * (0.6 + (2 - Math.abs(k)) * 0.12);
      const p = makeAmeMesh(
        new THREE.CylinderGeometry(0.22, 0.24, pH, 6),
        Math.abs(k) % 2 === 0 ? palette.pipeVerdigris : palette.pipeMetal,
        palette,
        { noEdges: true },
      );
      p.position.set(k * (sw * 0.18), pH * 0.5, sd * 0.52);
      g.add(p);
    }

    // Heavy cantilevered overhanging rectangular concrete slab cap
    const slab = createBeveledAmeBlockMesh(sw * 1.36, 0.92, sd * 1.36, palette.slateDark, palette, {
      bevelSize: 0.06,
      noEdges: true,
    });
    slab.position.y = shaftH;
    g.add(slab);

    // Tightly bundled multi-pipe stepped organ-pipe pinnacle rising from slab center
    for (let p = 0; p < 6; p++) {
      const a = (p / 6) * Math.PI * 2;
      const tierH = pinH * (p % 2 === 0 ? 1.0 : 0.76);
      const rOff = sw * (p % 2 === 0 ? 0.18 : 0.28);
      const pipe = makeAmeMesh(
        new THREE.CylinderGeometry(0.18, 0.26, tierH, 6),
        p % 2 === 0 ? palette.pipeVerdigris : palette.pipeMetal,
        palette,
        { noEdges: true },
      );
      pipe.position.set(Math.cos(a) * rOff, shaftH + tierH * 0.5, Math.sin(a) * rOff);
      g.add(pipe);
    }

    // Dorsal serrated fin spine along left flank + angled twin radio spars
    for (let r = 0; r < 5; r++) {
      const fin = makeAmeMesh(
        new THREE.BoxGeometry(sw * 0.42, 0.22, 0.2),
        palette.pipeVerdigris,
        palette,
        { noEdges: true },
      );
      fin.position.set(-sw * 0.42 + r * 0.12, shaftH + pinH * (0.28 + r * 0.12), 0);
      fin.rotation.z = 0.42;
      g.add(fin);
    }

    for (const [frac, tilt] of [
      [0.44, 0.16],
      [0.72, -0.14],
    ] as const) {
      const cross = makeAmeMesh(
        new THREE.BoxGeometry(sw * 1.7, 0.11, 0.11),
        palette.steelTrim,
        palette,
        { noEdges: true },
      );
      cross.position.y = shaftH + pinH * frac;
      cross.rotation.z = tilt;
      g.add(cross);
    }
  } else if (variant === 3) {
    // Archetype C (20%): Ultra-Slender Flared Pagoda-Skirt Pipe-Needle Spire (right of image_b8a1bcc0)
    const lowerH = opts.height * 0.3;
    const upperH = opts.height * 0.72;
    const sw = opts.width * 0.52;

    const lower = makeAmeMesh(
      new THREE.CylinderGeometry(sw * 0.44, sw * 0.54, lowerH, 8),
      palette.slateDark,
      palette,
      { noEdges: true },
    );
    lower.position.y = lowerH * 0.5;
    g.add(lower);

    // Wide flared dark-metal pagoda rain-collar skirt
    const skirt = makeAmeMesh(
      new THREE.CylinderGeometry(sw * 0.48, sw * 1.48, 1.85, 8),
      palette.corrugatedDark,
      palette,
      { noEdges: true },
    );
    skirt.rotation.y = Math.PI / 8;
    skirt.position.y = lowerH;
    g.add(skirt);

    // Tall narrow tapering pipe-sheathed upper needle
    const spire = makeAmeMesh(
      new THREE.CylinderGeometry(sw * 0.1, sw * 0.42, upperH, 8),
      palette.slateConcrete,
      palette,
      { noEdges: true },
    );
    spire.position.y = lowerH + upperH * 0.5;
    g.add(spire);

    for (const s of [-1, 1]) {
      const p = makeAmeMesh(
        new THREE.CylinderGeometry(0.16, 0.22, opts.height * 0.8, 6),
        palette.pipeVerdigris,
        palette,
        { noEdges: true },
      );
      p.position.set(s * sw * 0.34, opts.height * 0.4, sw * 0.18);
      g.add(p);
    }

    const panelBox = makeAmeMesh(
      new THREE.BoxGeometry(sw * 0.52, sw * 0.52, 0.32),
      palette.pipeVerdigris,
      palette,
      { noEdges: true },
    );
    panelBox.position.set(sw * 0.28, opts.height * 0.62, sw * 0.36);
    g.add(panelBox);

    const cross = makeAmeMesh(
      new THREE.BoxGeometry(sw * 1.9, 0.12, 0.12),
      palette.steelTrim,
      palette,
      { noEdges: true },
    );
    cross.position.y = opts.height * 0.86;
    g.add(cross);
  } else {
    // Archetype D (20%): Stepped Pipe-Needle Spire with Bolted Pods & Staggered Triple Chimneys (left of image_b8a1bcc0)
    const baseH = opts.height * 0.42;
    const midH = opts.height * 0.36;
    const crownH = opts.height * 0.24;
    const sw = opts.width * 0.64;

    const base = makeAmeMesh(
      new THREE.CylinderGeometry(sw * 0.46, sw * 0.56, baseH, 8),
      palette.slateDark,
      palette,
      { noEdges: true },
    );
    base.position.y = baseH * 0.5;
    g.add(base);

    const mid = makeAmeMesh(
      new THREE.CylinderGeometry(sw * 0.32, sw * 0.42, midH, 8),
      palette.slateConcrete,
      palette,
      { noEdges: true },
    );
    mid.position.set(podSide * sw * 0.08, baseH + midH * 0.5 - 0.1, 0);
    g.add(mid);

    const top = makeAmeMesh(
      new THREE.BoxGeometry(sw * 0.48, crownH, sw * 0.48),
      palette.rivetedSteel,
      palette,
      { noEdges: true },
    );
    top.position.set(podSide * sw * 0.08, baseH + midH + crownH * 0.46, 0);
    g.add(top);

    // Bolted mechanical side pod + staggered triple tall parallel summit exhaust chimneys
    const pod = makeAmeMesh(
      new THREE.BoxGeometry(sw * 0.38, midH * 0.52, sw * 0.42),
      palette.rivetedSteel,
      palette,
      { noEdges: true },
    );
    pod.position.set(-podSide * sw * 0.44, baseH + midH * 0.24, 0);
    g.add(pod);

    for (const [ox, hMult, mat] of [
      [-0.36, 0.24, palette.pipeVerdigris],
      [0.18, 0.2, palette.pipeMetal],
      [0.6, 0.13, palette.pipeVerdigris],
    ] as const) {
      const ch = opts.height * hMult;
      const chim = makeAmeMesh(new THREE.CylinderGeometry(0.16, 0.2, ch, 6), mat, palette, {
        noEdges: true,
      });
      chim.position.set(podSide * sw * 0.08 + ox, opts.height - 0.5 + ch * 0.5, 0);
      g.add(chim);
    }
  }

  // Sharp thin rooftop lightning needle & distant atmospheric crossbars (authentic Amegakure silhouette)
  const mastH = 5.4 + (opts.seed % 4) * 1.8;
  const mast = makeAmeMesh(
    new THREE.CylinderGeometry(0.055, 0.12, mastH, 6),
    palette.steelTrim,
    palette,
    { noEdges: true },
  );
  mast.position.set(0, opts.height + mastH * 0.45 - 0.25, 0);
  g.add(mast);

  if (opts.seed % 3 === 0) {
    const arm = makeAmeMesh(
      new THREE.BoxGeometry(opts.width * 0.95, 0.1, 0.1),
      palette.steelTrim,
      palette,
      { noEdges: true },
    );
    arm.position.set(0, opts.height + mastH * 0.55, 0);
    arm.rotation.z = 0.12;
    g.add(arm);
  }

  return g;
}

/**
 * Hanging or post-mounted Amegakure storm lantern with steel cap cage and glowing orb.
 */
export function createAmeStormLantern(
  palette: AmeMaterialPalette,
  opts: {
    radius?: number;
    height?: number;
    glowMat?: THREE.Material;
    capMat?: THREE.Material;
    withHanger?: boolean;
  } = {},
): { group: THREE.Group; glowMesh: THREE.Mesh } {
  const r = opts.radius ?? 0.16;
  const h = opts.height ?? 0.34;
  const g = new THREE.Group();

  const glowMesh = makeAmeMesh(
    new THREE.CylinderGeometry(r * 0.84, r * 0.72, h, 14),
    opts.glowMat ?? palette.amberGlow,
    palette,
    { noEdges: true },
  );
  g.add(glowMesh);

  const capMat = opts.capMat ?? palette.slateDark;
  const topCap = createBeveledAmeDrumMesh(r * 0.45, r * 1.18, h * 0.28, capMat, palette, {
    radialSegs: 14,
    bevel: 0.015,
  });
  topCap.position.y = h * 0.56;
  g.add(topCap);

  const botCap = createBeveledAmeDrumMesh(r * 1.05, r * 0.65, h * 0.22, capMat, palette, {
    radialSegs: 14,
    bevel: 0.012,
  });
  botCap.position.y = -h * 0.54;
  g.add(botCap);

  if (opts.withHanger) {
    const hanger = createBeveledAmeBlockMesh(0.04, 0.14, 0.04, palette.steelTrim, palette, {
      noEdges: true,
    });
    hanger.position.y = h * 0.72;
    g.add(hanger);
  }

  return { group: g, glowMesh };
}

/**
 * Heavy riveted industrial Amegakure cargo crate with corner ribs and cross brace.
 * Grounded at local y = 0.
 */
export function createAmeCargoCrate(
  palette: AmeMaterialPalette,
  w = 1.0,
  h = 0.85,
  d = 0.9,
  bodyMat?: THREE.Material,
): THREE.Group {
  const g = new THREE.Group();
  const body = createBeveledAmeBlockMesh(w, h, d, bodyMat ?? palette.rivetedSteel, palette, {
    cornerRadius: 0.03,
    bevelSize: 0.02,
  });
  body.position.y = h * 0.5;
  g.add(body);

  const rimTop = createBeveledAmeBlockMesh(w + 0.06, 0.08, d + 0.06, palette.steelTrim, palette, {
    cornerRadius: 0.02,
    bevelSize: 0.012,
    noEdges: true,
  });
  rimTop.position.y = h - 0.05;
  g.add(rimTop);

  const rimBot = createBeveledAmeBlockMesh(w + 0.06, 0.08, d + 0.06, palette.slateDark, palette, {
    cornerRadius: 0.02,
    bevelSize: 0.012,
    noEdges: true,
  });
  rimBot.position.y = 0.05;
  g.add(rimBot);

  for (const sx of [-1, 1]) {
    const rib = createBeveledAmeBlockMesh(0.08, h - 0.12, d + 0.05, palette.steelTrim, palette, {
      noEdges: true,
    });
    rib.position.set(sx * (w * 0.36), h * 0.5, 0);
    g.add(rib);
  }

  return g;
}

/**
 * Industrial Amegakure AC condenser / chiller box with protective cage ring and spinning rotor fan.
 * Centered at origin; fan faces +Z.
 */
export function createAmeExhaustFanUnit(
  palette: AmeMaterialPalette,
  w = 1.15,
  h = 0.92,
  d = 0.72,
): { group: THREE.Group; fanRotor: THREE.Group } {
  const g = new THREE.Group();
  const casing = createBeveledAmeBlockMesh(w, h, d, palette.rivetedSteel, palette, {
    cornerRadius: 0.04,
    bevelSize: 0.02,
  });
  g.add(casing);

  const shroudR = Math.min(w, h) * 0.34;
  const shroud = makeAmeMesh(
    new THREE.TorusGeometry(shroudR, 0.045, 8, 18),
    palette.steelTrim,
    palette,
    { noEdges: true },
  );
  shroud.position.set(-w * 0.12, 0, d * 0.5 + 0.02);
  g.add(shroud);

  const well = makeAmeMesh(
    new THREE.CylinderGeometry(shroudR * 0.94, shroudR * 0.94, 0.08, 16),
    palette.portalVoid,
    palette,
    { noEdges: true },
  );
  well.rotation.x = Math.PI / 2;
  well.position.set(-w * 0.12, 0, d * 0.5 - 0.01);
  g.add(well);

  const fanRotor = new THREE.Group();
  fanRotor.position.set(-w * 0.12, 0, d * 0.5 + 0.03);
  const hub = makeAmeMesh(
    new THREE.CylinderGeometry(0.075, 0.075, 0.08, 12),
    palette.pipeCopperRust,
    palette,
    { noEdges: true },
  );
  hub.rotation.x = Math.PI / 2;
  fanRotor.add(hub);

  for (let i = 0; i < 4; i++) {
    const blade = createBeveledAmeBlockMesh(
      shroudR * 0.84,
      0.11,
      0.03,
      palette.corrugatedZinc,
      palette,
      { cornerRadius: 0.015, bevelSize: 0.008, noEdges: true },
    );
    const ang = (i * Math.PI) / 2;
    blade.position.set(Math.cos(ang) * shroudR * 0.44, Math.sin(ang) * shroudR * 0.44, 0);
    blade.rotation.z = ang + 0.28;
    blade.rotation.x = 0.34;
    fanRotor.add(blade);
  }
  g.add(fanRotor);

  // Side louver grille box + copper valve tap
  const grille = createBeveledAmeBlockMesh(
    w * 0.24,
    h * 0.72,
    0.08,
    palette.slateDark,
    palette,
    { noEdges: true },
  );
  grille.position.set(w * 0.3, 0, d * 0.5 + 0.01);
  g.add(grille);

  return { group: g, fanRotor };
}

/**
 * Heavy steel street bollard with crimson/amber collar band. Grounded at y = 0.
 */
export function createAmeBollard(
  palette: AmeMaterialPalette,
  height = 1.05,
  radius = 0.12,
  accentMat?: THREE.Material,
): THREE.Group {
  const g = new THREE.Group();
  const base = createBeveledAmeDrumMesh(radius * 1.35, radius * 1.45, 0.14, palette.slateDark, palette, {
    radialSegs: 14,
    bevel: 0.02,
  });
  base.position.y = 0.07;
  g.add(base);

  const post = createBeveledAmeDrumMesh(radius * 0.92, radius, height - 0.14, palette.steelTrim, palette, {
    radialSegs: 14,
    bevel: 0.02,
  });
  post.position.y = 0.14 + (height - 0.14) * 0.5;
  g.add(post);

  const ring = createBeveledAmeDrumMesh(
    radius * 1.06,
    radius * 1.06,
    0.16,
    accentMat ?? palette.akatsukiCrimson,
    palette,
    { radialSegs: 14, bevel: 0.015, noEdges: true },
  );
  ring.position.y = height * 0.72;
  g.add(ring);

  return g;
}

/**
 * Riveted steel cable-drum spool reel wound with coiled dark cable. Grounded at y = 0.
 */
export function createAmeCableReel(
  palette: AmeMaterialPalette,
  radius = 0.72,
  width = 0.82,
): THREE.Group {
  const g = new THREE.Group();
  const core = makeAmeMesh(
    new THREE.CylinderGeometry(radius * 0.68, radius * 0.68, width * 0.76, 18),
    palette.slateDark,
    palette,
    { edgeAngle: 44, subtleEdges: true },
  );
  core.rotation.z = Math.PI / 2;
  core.position.y = radius;
  g.add(core);

  for (const sx of [-1, 1]) {
    const flange = createBeveledAmeDrumMesh(radius, radius, 0.1, palette.rivetedSteel, palette, {
      radialSegs: 20,
      bevel: 0.025,
    });
    flange.rotation.z = Math.PI / 2;
    flange.position.set(sx * (width * 0.42), radius, 0);
    g.add(flange);
  }

  // Timber/steel chock block keeping reel grounded on the pad
  const chock = createBeveledAmeBlockMesh(width * 0.95, 0.18, radius * 1.15, palette.steelTrim, palette, {
    noEdges: true,
  });
  chock.position.y = 0.09;
  g.add(chock);

  return g;
}

/**
 * Row of discrete recessed Pain-era Amegakure industrial concrete windows (dark steel frames,
 * protruding concrete sills/lintels, and warm amber-lit or shadowed panes) mounted flush along
 * a flat facade wall (faces +Z in local space).
 */
export function createAmeWarmWindowRow(
  palette: AmeMaterialPalette,
  spanWidth: number,
  winCount = 3,
  opts: {
    winW?: number;
    winH?: number;
    litPattern?: boolean[];
    seed?: number;
  } = {},
): THREE.Group {
  const g = new THREE.Group();
  const winW = opts.winW ?? Math.min(1.12, (spanWidth / Math.max(1, winCount)) * 0.56);
  const winH = opts.winH ?? 0.96;
  const seed = opts.seed ?? 1;

  for (let i = 0; i < winCount; i++) {
    const t = winCount === 1 ? 0 : (i / (winCount - 1)) * 2 - 1;
    const wx = t * (spanWidth * 0.36);
    const isLit =
      opts.litPattern !== undefined
        ? Boolean(opts.litPattern[i % opts.litPattern.length])
        : (i + seed) % 3 !== 0;

    // Dark recessed steel window surround anchored into the wall
    const frame = createBeveledAmeBlockMesh(winW + 0.16, winH + 0.16, 0.24, palette.slateDark, palette, {
      cornerRadius: 0.02,
      bevelSize: 0.015,
      noEdges: true,
    });
    frame.position.set(wx, 0, 0);
    g.add(frame);

    // Pane glass (warm amber interior glow or dark rain-shadowed glass)
    const glass = createBeveledAmeBlockMesh(
      winW - 0.04,
      winH - 0.04,
      0.12,
      isLit ? palette.warmWindowGlow : palette.portalVoid,
      palette,
      { cornerRadius: 0.01, bevelSize: 0.008, noEdges: true },
    );
    glass.position.set(wx, 0, 0.09);
    g.add(glass);

    // Cross steel mullions
    const vMullion = createBeveledAmeBlockMesh(0.06, winH, 0.16, palette.steelTrim, palette, {
      noEdges: true,
    });
    vMullion.position.set(wx, 0, 0.1);
    g.add(vMullion);

    const hMullion = createBeveledAmeBlockMesh(winW, 0.05, 0.16, palette.steelTrim, palette, {
      noEdges: true,
    });
    hMullion.position.set(wx, 0, 0.1);
    g.add(hMullion);

    // Protruding weathered concrete drip sill & lintel
    const sill = createBeveledAmeBlockMesh(winW + 0.28, 0.11, 0.34, palette.slateLight, palette, {
      cornerRadius: 0.02,
      bevelSize: 0.012,
      noEdges: true,
    });
    sill.position.set(wx, -winH * 0.5 - 0.08, 0.06);
    g.add(sill);

    const lintel = createBeveledAmeBlockMesh(winW + 0.24, 0.1, 0.28, palette.steelTrim, palette, {
      cornerRadius: 0.015,
      bevelSize: 0.01,
      noEdges: true,
    });
    lintel.position.set(wx, winH * 0.5 + 0.08, 0.04);
    g.add(lintel);
  }
  return g;
}

/**
 * Iconic Amegakure bundle of 3-6 parallel massive vertical flanged industrial pipes
 * climbing a wall face with 90-degree top/bottom elbows anchoring into the concrete wall
 * and horizontal steel clamp strap bars (local pipes rise along Y at z=0, elbowing toward -Z).
 */
export function createAmePipeBundle(
  palette: AmeMaterialPalette,
  opts: {
    count?: number;
    bottomY?: number;
    topY: number;
    radius?: number;
    spacing?: number;
    staggerTop?: boolean;
    useVerdigris?: boolean;
  },
): THREE.Group {
  const g = new THREE.Group();
  const count = opts.count ?? 4;
  const r = opts.radius ?? 0.22;
  const spacing = opts.spacing ?? r * 2.55;
  const bY = opts.bottomY ?? 0.35;
  const tY = opts.topY;

  const mats = opts.useVerdigris
    ? [palette.pipeVerdigris, palette.pipeMetal, palette.pipeVerdigris, palette.pipeCopperRust]
    : [palette.pipeMetal, palette.pipeVerdigris, palette.pipeCopperRust, palette.pipeMetal];

  const totalW = (count - 1) * spacing;
  for (let i = 0; i < count; i++) {
    const px = -totalW * 0.5 + i * spacing;
    const heightDrop = opts.staggerTop ? (i % 2) * Math.min(1.4, (tY - bY) * 0.12) : 0;
    const topI = Math.max(bY + 1.5, tY - heightDrop);
    const pipe = createAmeIndustrialPipeRun(
      palette,
      [
        new THREE.Vector3(px, bY, -0.55),
        new THREE.Vector3(px, bY + 0.45, 0),
        new THREE.Vector3(px, (bY + topI) * 0.5, 0),
        new THREE.Vector3(px, topI - 0.45, 0),
        new THREE.Vector3(px, topI - 0.05, -0.58),
      ],
      r,
      {
        mat: mats[i % mats.length],
        flangeCount: Math.max(3, Math.round((topI - bY) / 3.0)),
        radialSegs: 10,
      },
    );
    g.add(pipe);
  }

  // Heavy horizontal steel strap clamp beams with bolted end-bosses binding all pipes firmly back into the building wall
  const strapLevels = Math.max(2, Math.floor((tY - bY) / 3.6));
  const strapSpan = totalW + r * 3.4;
  for (let s = 0; s < strapLevels; s++) {
    const sy = bY + 1.2 + (s / Math.max(1, strapLevels - 1)) * Math.max(1.0, tY - bY - 2.4);
    const strap = createBeveledAmeBlockMesh(
      strapSpan,
      0.16,
      r * 2.8 + 0.45,
      palette.slateDark,
      palette,
      { cornerRadius: 0.025, bevelSize: 0.015, noEdges: true },
    );
    strap.position.set(0, sy, -0.18);
    g.add(strap);

    // Front steel trim face plate + bolted end clamp bosses
    const frontStrip = createBeveledAmeBlockMesh(
      strapSpan + 0.08,
      0.11,
      0.1,
      palette.steelTrim,
      palette,
      { cornerRadius: 0.015, bevelSize: 0.01, noEdges: true },
    );
    frontStrip.position.set(0, sy, r * 0.98);
    g.add(frontStrip);

    for (const sx of [-1, 1]) {
      const boss = createBeveledAmeBlockMesh(
        0.22,
        0.24,
        r * 2.6 + 0.36,
        palette.rivetedSteel,
        palette,
        { cornerRadius: 0.03, bevelSize: 0.015, noEdges: true },
      );
      boss.position.set(sx * (strapSpan * 0.5 - 0.06), sy, -0.14);
      g.add(boss);
    }
  }

  return g;
}

/**
 * Elevated riveted cylindrical Amegakure rooftop water reservoir tank mounted on 4 angled steel
 * truss legs with cross braces, top safety handrail ring, vertical steel access ladder, and
 * elbowed feed pipe down into the roof deck (grounded at local y = 0).
 */
export function createAmeRooftopWaterTank(
  palette: AmeMaterialPalette,
  opts: {
    radius?: number;
    tankH?: number;
    legH?: number;
    mat?: THREE.Material;
    withLadder?: boolean;
  } = {},
): THREE.Group {
  const g = new THREE.Group();
  const r = opts.radius ?? 0.95;
  const tankH = opts.tankH ?? 1.85;
  const legH = opts.legH ?? 1.05;

  // Concrete mounting ring pad grounding the tank cleanly
  const pad = createBeveledAmeDrumMesh(r * 1.16, r * 1.22, 0.22, palette.slateDark, palette, {
    radialSegs: 16,
    bevel: 0.025,
  });
  pad.position.y = 0.11;
  g.add(pad);

  // 4 steel truss support legs + horizontal tie ring
  for (let i = 0; i < 4; i++) {
    const a = (i * Math.PI) / 2 + Math.PI / 4;
    const lx = Math.cos(a) * r * 0.78;
    const lz = Math.sin(a) * r * 0.78;
    const leg = createBeveledAmeBlockMesh(0.16, legH + 0.2, 0.16, palette.steelTrim, palette, {
      cornerRadius: 0.02,
      bevelSize: 0.012,
      noEdges: true,
    });
    leg.position.set(lx, 0.12 + legH * 0.5, lz);
    g.add(leg);
  }

  const braceRing = createBeveledAmeDrumMesh(r * 0.92, r * 0.92, 0.14, palette.slateDark, palette, {
    radialSegs: 16,
    bevel: 0.02,
    noEdges: true,
  });
  braceRing.position.y = legH * 0.55;
  g.add(braceRing);

  // Riveted cylindrical water reservoir tank + upper/lower steel stiffening bands
  const tankBody = createBeveledAmeDrumMesh(
    r,
    r,
    tankH,
    opts.mat ?? palette.rivetedSteel,
    palette,
    { radialSegs: 20, bevel: 0.05 },
  );
  tankBody.position.y = legH + tankH * 0.5;
  g.add(tankBody);

  for (const frac of [0.18, 0.5, 0.82]) {
    const band = createBeveledAmeDrumMesh(r * 1.04, r * 1.04, 0.1, palette.steelTrim, palette, {
      radialSegs: 20,
      bevel: 0.015,
      noEdges: true,
    });
    band.position.y = legH + tankH * frac;
    g.add(band);
  }

  // Slight conical/domed tank roof + inspection hatch + top perimeter handrail
  const cap = createAmeCondenserDome(palette, r * 0.96, 0.34, palette.slateLight);
  cap.position.y = legH + tankH - 0.04;
  g.add(cap);

  const hatch = createBeveledAmeDrumMesh(0.24, 0.26, 0.26, palette.steelTrim, palette, {
    radialSegs: 12,
    noEdges: true,
  });
  hatch.position.set(r * 0.32, legH + tankH + 0.24, 0);
  g.add(hatch);

  const rimRail = makeAmeMesh(
    new THREE.TorusGeometry(r * 0.94, 0.04, 7, 20),
    palette.steelTrim,
    palette,
    { noEdges: true },
  );
  rimRail.rotation.x = Math.PI / 2;
  rimRail.position.y = legH + tankH + 0.44;
  g.add(rimRail);

  for (let p = 0; p < 6; p++) {
    const a = (p / 6) * Math.PI * 2;
    const post = createBeveledAmeBlockMesh(0.06, 0.52, 0.06, palette.steelTrim, palette, {
      noEdges: true,
    });
    post.position.set(Math.cos(a) * r * 0.94, legH + tankH + 0.2, Math.sin(a) * r * 0.94);
    g.add(post);
  }

  // Vertical supply/overflow elbow pipe running down into pad
  const downPipe = createAmeIndustrialPipeRun(
    palette,
    [
      new THREE.Vector3(-r * 0.55, legH + tankH * 0.72, 0),
      new THREE.Vector3(-r * 1.14, legH + tankH * 0.72, 0),
      new THREE.Vector3(-r * 1.14, 0.14, 0),
      new THREE.Vector3(-r * 0.65, 0.14, 0),
    ],
    Math.min(0.16, r * 0.16),
    { mat: palette.pipeVerdigris, flangeCount: 4 },
  );
  g.add(downPipe);

  // Side vertical steel access ladder
  if (opts.withLadder !== false) {
    const ladH = legH + tankH + 0.35;
    for (const sz of [-0.18, 0.18]) {
      const rail = createBeveledAmeBlockMesh(0.055, ladH, 0.055, palette.steelTrim, palette, {
        noEdges: true,
      });
      rail.position.set(r + 0.12, ladH * 0.5 + 0.06, sz);
      g.add(rail);
    }
    const rungs = Math.max(5, Math.round(ladH / 0.38));
    for (let k = 0; k < rungs; k++) {
      const rung = createBeveledAmeBlockMesh(0.06, 0.045, 0.4, palette.pipeMetal, palette, {
        noEdges: true,
      });
      rung.position.set(r + 0.1, 0.34 + k * ((ladH - 0.4) / Math.max(1, rungs - 1)), 0);
      g.add(rung);
    }
  }

  return g;
}

/**
 * 360-degree wrap-around circular steel catwalk balcony with underside corbel brackets,
 * stanchion posts, and double pipe safety rails hugging cylindrical Amegakure towers.
 */
export function createAmeCircularCatwalkRing(
  palette: AmeMaterialPalette,
  innerRadius: number,
  walkWidth = 0.95,
  opts: { railH?: number; postCount?: number } = {},
): THREE.Group {
  const g = new THREE.Group();
  const outerR = innerRadius + walkWidth;
  const railH = opts.railH ?? 0.92;
  const posts = opts.postCount ?? 12;

  // Solid structural ring apron overlapping slightly inside innerRadius for watertight attachment
  const ringSlab = createBeveledAmeDrumMesh(
    outerR,
    outerR * 0.98,
    0.26,
    palette.rivetedSteel,
    palette,
    { radialSegs: 24, bevel: 0.03 },
  );
  g.add(ringSlab);

  const grateTop = createBeveledAmeDrumMesh(
    outerR - 0.08,
    outerR - 0.08,
    0.08,
    palette.steelGrate,
    palette,
    { radialSegs: 24, bevel: 0.015, noEdges: true },
  );
  grateTop.position.y = 0.14;
  g.add(grateTop);

  // Upper & mid tubular circular safety railings
  for (const [ry, tubeR, mat] of [
    [railH, 0.048, palette.steelTrim],
    [railH * 0.52, 0.036, palette.pipeMetal],
  ] as const) {
    const rail = makeAmeMesh(new THREE.TorusGeometry(outerR - 0.08, tubeR, 7, 28), mat, palette, {
      noEdges: true,
    });
    rail.rotation.x = Math.PI / 2;
    rail.position.y = ry;
    g.add(rail);
  }

  // Vertical railing stanchions + underside diagonal support brackets
  for (let i = 0; i < posts; i++) {
    const a = (i / posts) * Math.PI * 2;
    const post = createBeveledAmeBlockMesh(0.075, railH + 0.08, 0.075, palette.steelTrim, palette, {
      noEdges: true,
    });
    post.position.set(Math.cos(a) * (outerR - 0.08), railH * 0.5 + 0.06, Math.sin(a) * (outerR - 0.08));
    g.add(post);

    if (i % 2 === 0) {
      const corbel = createBeveledAmeBlockMesh(
        0.16,
        0.48,
        walkWidth + 0.35,
        palette.slateDark,
        palette,
        { cornerRadius: 0.02, bevelSize: 0.015, noEdges: true },
      );
      corbel.position.set(
        Math.cos(a) * (innerRadius + walkWidth * 0.42),
        -0.28,
        Math.sin(a) * (innerRadius + walkWidth * 0.42),
      );
      corbel.rotation.y = Math.atan2(Math.cos(a), Math.sin(a));
      g.add(corbel);
    }
  }

  return g;
}

/**
 * External industrial steel staircase flight climbing along +X from y = 0 to y = riseH,
 * complete with twin I-beam stringers, grated treads, upper landing platform, support columns,
 * and angled safety handrails. Grounded at y = 0.
 */
export function createAmeExternalStaircase(
  palette: AmeMaterialPalette,
  opts: {
    riseH?: number;
    runLen?: number;
    width?: number;
    steps?: number;
    withTopLanding?: boolean;
  } = {},
): THREE.Group {
  const g = new THREE.Group();
  const riseH = opts.riseH ?? 3.6;
  const runLen = opts.runLen ?? 3.8;
  const width = opts.width ?? 1.25;
  const steps = opts.steps ?? Math.max(8, Math.round(riseH / 0.34));

  const diagLen = Math.hypot(runLen, riseH);
  const slopeAng = Math.atan2(riseH, runLen);

  // Twin sloped steel side stringers + angled pipe handrails
  for (const sz of [-1, 1]) {
    const zPos = sz * (width * 0.5 - 0.06);
    const stringer = createBeveledAmeBlockMesh(diagLen + 0.2, 0.24, 0.11, palette.slateDark, palette, {
      cornerRadius: 0.02,
      bevelSize: 0.012,
    });
    stringer.position.set(runLen * 0.5, riseH * 0.5, zPos);
    stringer.rotation.z = slopeAng;
    g.add(stringer);

    const rail = createBeveledAmeBlockMesh(diagLen + 0.18, 0.065, 0.065, palette.steelTrim, palette, {
      noEdges: true,
    });
    rail.position.set(runLen * 0.5, riseH * 0.5 + 0.94, zPos);
    rail.rotation.z = slopeAng;
    g.add(rail);

    const midRail = createBeveledAmeBlockMesh(diagLen + 0.12, 0.045, 0.045, palette.pipeMetal, palette, {
      noEdges: true,
    });
    midRail.position.set(runLen * 0.5, riseH * 0.5 + 0.52, zPos);
    midRail.rotation.z = slopeAng;
    g.add(midRail);

    for (const frac of [0.06, 0.5, 0.95]) {
      const post = createBeveledAmeBlockMesh(0.07, 1.0, 0.07, palette.steelTrim, palette, {
        noEdges: true,
      });
      post.position.set(runLen * frac, riseH * frac + 0.48, zPos);
      g.add(post);
    }
  }

  // Ground footer block anchoring start of staircase cleanly at y = 0
  const foot = createBeveledAmeBlockMesh(0.55, 0.24, width + 0.12, palette.slateConcrete, palette, {
    noEdges: true,
  });
  foot.position.set(0.12, 0.12, 0);
  g.add(foot);

  // Grated steel stair treads
  const treadDepth = (runLen / steps) * 1.15;
  for (let i = 0; i < steps; i++) {
    const t = (i + 0.5) / steps;
    const tread = createBeveledAmeBlockMesh(
      treadDepth,
      0.08,
      width - 0.14,
      palette.steelGrate,
      palette,
      { noEdges: true },
    );
    tread.position.set(t * runLen, t * riseH + 0.05, 0);
    g.add(tread);
  }

  // Mid support pillar grounding the upper half
  for (const sz of [-1, 1]) {
    const col = createAmeIndustrialColumn(palette, riseH * 0.68, 0.16, 0.16);
    col.position.set(runLen * 0.68, riseH * 0.34, sz * (width * 0.42));
    g.add(col);
  }

  if (opts.withTopLanding !== false) {
    const landLen = 1.25;
    const landDeck = createBeveledAmeBlockMesh(landLen, 0.22, width + 0.08, palette.rivetedSteel, palette, {
      cornerRadius: 0.025,
      bevelSize: 0.015,
    });
    landDeck.position.set(runLen + landLen * 0.45, riseH, 0);
    g.add(landDeck);

    for (const sz of [-1, 1]) {
      const col = createAmeIndustrialColumn(palette, riseH, 0.18, 0.18);
      col.position.set(runLen + landLen * 0.8, riseH * 0.5, sz * (width * 0.42));
      g.add(col);

      const rail = createBeveledAmeBlockMesh(landLen, 0.065, 0.065, palette.steelTrim, palette, {
        noEdges: true,
      });
      rail.position.set(runLen + landLen * 0.45, riseH + 0.94, sz * (width * 0.46));
      g.add(rail);
    }
  }

  return g;
}

/**
 * Tapered riveted industrial exhaust chimney stack with flanged collar rings, rain cowl cap,
 * and optional rising steam plume. Grounded at local y = 0.
 */
export function createAmeIndustrialChimney(
  palette: AmeMaterialPalette,
  opts: {
    height?: number;
    baseR?: number;
    topR?: number;
    mat?: THREE.Material;
    withSteam?: boolean;
    seed?: number;
  } = {},
): THREE.Group {
  const g = new THREE.Group();
  const h = opts.height ?? 4.6;
  const bR = opts.baseR ?? 0.48;
  const tR = opts.topR ?? 0.32;

  const plinth = createBeveledAmeDrumMesh(bR * 1.24, bR * 1.32, 0.42, palette.slateDark, palette, {
    radialSegs: 16,
  });
  plinth.position.y = 0.21;
  g.add(plinth);

  const shaft = createBeveledAmeDrumMesh(
    tR,
    bR,
    h - 0.36,
    opts.mat ?? palette.rivetedSteel,
    palette,
    { radialSegs: 16, bevel: 0.03 },
  );
  shaft.position.y = 0.36 + (h - 0.36) * 0.5;
  g.add(shaft);

  for (const frac of [0.35, 0.68, 0.92]) {
    const rAt = THREE.MathUtils.lerp(bR, tR, frac);
    const band = createBeveledAmeDrumMesh(rAt * 1.14, rAt * 1.14, 0.14, palette.steelTrim, palette, {
      radialSegs: 16,
      noEdges: true,
    });
    band.position.y = h * frac;
    g.add(band);
  }

  // Flared exhaust rim + raised rain cap on 3 struts
  const rim = createBeveledAmeDrumMesh(tR * 1.22, tR * 1.04, 0.2, palette.slateDark, palette, {
    radialSegs: 16,
  });
  rim.position.y = h;
  g.add(rim);

  for (let i = 0; i < 3; i++) {
    const a = (i / 3) * Math.PI * 2;
    const strut = createBeveledAmeBlockMesh(0.06, 0.36, 0.06, palette.steelTrim, palette, {
      noEdges: true,
    });
    strut.position.set(Math.cos(a) * tR * 0.85, h + 0.22, Math.sin(a) * tR * 0.85);
    g.add(strut);
  }
  const cowl = createBeveledAmeDrumMesh(tR * 0.25, tR * 1.36, 0.22, palette.corrugatedDark, palette, {
    radialSegs: 16,
  });
  cowl.position.y = h + 0.44;
  g.add(cowl);

  if (opts.withSteam) {
    const steam = createAmeSteamCluster(palette, tR * 4.5, tR * 4.5, 1.3, opts.seed ?? 5);
    steam.position.y = h + 0.85;
    g.add(steam);
  }

  return g;
}

/**
 * Explorable rooftop stairwell access penthouse with recessed steel hatch door, rain awning,
 * louver exhaust vents, and steel communications mast. Grounded at local y = 0.
 */
export function createAmeRooftopAccessHut(
  palette: AmeMaterialPalette,
  w = 2.1,
  h = 2.15,
  d = 1.85,
): THREE.Group {
  const g = new THREE.Group();
  const body = createBeveledAmeBlockMesh(w, h, d, palette.slateConcrete, palette, {
    cornerRadius: 0.06,
    bevelSize: 0.03,
  });
  body.position.y = h * 0.5;
  g.add(body);

  const roofCap = createBeveledAmeBlockMesh(w + 0.26, 0.18, d + 0.26, palette.corrugatedZinc, palette, {
    cornerRadius: 0.03,
    bevelSize: 0.02,
  });
  roofCap.position.y = h + 0.08;
  roofCap.rotation.x = 0.1;
  g.add(roofCap);

  // Recessed steel rooftop access door + drip hood
  const doorFrame = createBeveledAmeBlockMesh(0.98, 1.65, 0.16, palette.steelTrim, palette, {
    noEdges: true,
  });
  doorFrame.position.set(0, 0.85, d * 0.5 + 0.02);
  g.add(doorFrame);

  const doorPanel = createBeveledAmeBlockMesh(0.8, 1.5, 0.14, palette.slateDark, palette, {
    noEdges: true,
  });
  doorPanel.position.set(0, 0.82, d * 0.5 + 0.06);
  g.add(doorPanel);

  const doorHood = createBeveledAmeBlockMesh(1.16, 0.09, 0.42, palette.rustCorrugated, palette, {
    noEdges: true,
  });
  doorHood.position.set(0, 1.72, d * 0.5 + 0.18);
  doorHood.rotation.x = 0.24;
  g.add(doorHood);

  // Side exhaust vent louvers box
  const vent = createBeveledAmeBlockMesh(0.28, 0.72, 0.86, palette.corrugatedDark, palette, {
    noEdges: true,
  });
  vent.position.set(w * 0.5 + 0.1, h * 0.56, 0);
  g.add(vent);

  return g;
}

/**
 * Weathered matte industrial steel kanji plaque ('関') mounted on steel wall standoff brackets
 * with hanging underside utility wire loops (directly inspired by Shippuden Rain tower walls).
 */
export function createAmeKanjiPlaque(
  palette: AmeMaterialPalette,
  size = 1.45,
): THREE.Group {
  const g = new THREE.Group();
  const backing = createBeveledAmeBlockMesh(size + 0.14, size + 0.14, 0.14, palette.slateDark, palette, {
    cornerRadius: 0.02,
    bevelSize: 0.015,
  });
  g.add(backing);

  const face = makeAmeMesh(new THREE.BoxGeometry(size, size, 0.04), palette.kanjiPlaque, palette, {
    noEdges: true,
  });
  face.position.z = 0.08;
  g.add(face);

  for (const sx of [-0.36, 0.36]) {
    const bracket = createBeveledAmeBlockMesh(0.12, 0.12, 0.36, palette.steelTrim, palette, {
      noEdges: true,
    });
    bracket.position.set(sx * size, 0, -0.18);
    g.add(bracket);
  }
  return g;
}

/**
 * Shared AAA Corner Armor Helper: Adds 4 heavy chamfered dark-steel corner buttress pilasters
 * along the 4 vertical corners of a building block, complete with stepped concrete/steel
 * footing shoes and bolted horizontal collar straps so building edges never read as raw boxes.
 */
export function addAmeChamferedCornerArmor(
  parent: THREE.Object3D,
  palette: AmeMaterialPalette,
  boxW: number,
  boxD: number,
  yBottom: number,
  height: number,
  opts: {
    size?: number;
    pilasterW?: number;
    collarCount?: number;
    mat?: THREE.Material;
    centerX?: number;
    centerZ?: number;
  } = {},
): void {
  const sz = opts.pilasterW ?? opts.size ?? 0.36;
  const cx = opts.centerX ?? 0;
  const cz = opts.centerZ ?? 0;
  const hx = boxW * 0.5 - sz * 0.18;
  const hz = boxD * 0.5 - sz * 0.18;
  const mat = opts.mat ?? palette.slateDark;
  const collars = opts.collarCount ?? Math.max(2, Math.round(height / 4.2));

  for (const sx of [-1, 1]) {
    for (const szDir of [-1, 1]) {
      const px = cx + sx * hx;
      const pz = cz + szDir * hz;

      const pilaster = createBeveledAmeBlockMesh(sz, height, sz, mat, palette, {
        cornerRadius: sz * 0.24,
        bevelSize: Math.min(0.035, sz * 0.14),
        subtleEdges: true,
      });
      pilaster.position.set(px, yBottom + height * 0.5, pz);
      parent.add(pilaster);

      const footH = Math.min(0.45, height * 0.14);
      const foot = createBeveledAmeBlockMesh(
        sz + 0.12,
        footH,
        sz + 0.12,
        palette.steelTrim,
        palette,
        { cornerRadius: sz * 0.2, bevelSize: 0.02, noEdges: true },
      );
      foot.position.set(px, yBottom + footH * 0.5, pz);
      parent.add(foot);

      for (let c = 1; c <= collars; c++) {
        const cy = yBottom + (c / (collars + 1)) * height;
        const collar = createBeveledAmeBlockMesh(
          sz + 0.1,
          0.14,
          sz + 0.1,
          palette.steelTrim,
          palette,
          { cornerRadius: 0.03, bevelSize: 0.015, noEdges: true },
        );
        collar.position.set(px, cy, pz);
        parent.add(collar);
      }
    }
  }
}

/**
 * Shared AAA Pain-Era Corbelled Overhanging Eave Cornice Helper:
 * Builds a recessed shadow drip-channel, heavy beveled concrete overhang slab,
 * perimeter steel coping trim, and angled underside steel knee-brace corbels on all 4 faces
 * matching the signature overhanging tower ledges in Naruto Shippuden (image_b8a1bcc0).
 */
export function addAmeCorbelledEaveBand(
  parent: THREE.Object3D,
  palette: AmeMaterialPalette,
  wallW: number,
  wallD: number,
  yCenter: number,
  overhang = 0.58,
  opts: {
    slabH?: number;
    bracesPerFace?: number;
    centerX?: number;
    centerZ?: number;
    withParapet?: boolean;
  } = {},
): void {
  const slabH = opts.slabH ?? 0.56;
  const cx = opts.centerX ?? 0;
  const cz = opts.centerZ ?? 0;
  const totalW = wallW + overhang * 2;
  const totalD = wallD + overhang * 2;

  const neck = createBeveledAmeBlockMesh(
    wallW + 0.24,
    0.26,
    wallD + 0.24,
    palette.slateDark,
    palette,
    { cornerRadius: 0.06, bevelSize: 0.025, noEdges: true },
  );
  neck.position.set(cx, yCenter - slabH * 0.5 - 0.1, cz);
  parent.add(neck);

  const mainSlab = createBeveledAmeBlockMesh(
    totalW,
    slabH,
    totalD,
    palette.slateConcrete,
    palette,
    { cornerRadius: 0.14, bevelSize: 0.06 },
  );
  mainSlab.position.set(cx, yCenter, cz);
  parent.add(mainSlab);

  const coping = createBeveledAmeBlockMesh(
    totalW + 0.12,
    0.14,
    totalD + 0.12,
    palette.steelTrim,
    palette,
    { cornerRadius: 0.12, bevelSize: 0.03, noEdges: true },
  );
  coping.position.set(cx, yCenter + slabH * 0.5 + 0.04, cz);
  parent.add(coping);

  if (opts.withParapet) {
    const parapet = createBeveledAmeBlockMesh(
      totalW - 0.26,
      0.22,
      totalD - 0.26,
      palette.slateDark,
      palette,
      { cornerRadius: 0.1, bevelSize: 0.025, noEdges: true },
    );
    parapet.position.set(cx, yCenter + slabH * 0.5 + 0.16, cz);
    parent.add(parapet);
  }

  const braces = opts.bracesPerFace ?? 2;
  const braceH = Math.max(0.55, overhang * 1.15);
  for (let face = 0; face < 4; face++) {
    const fg = new THREE.Group();
    fg.position.set(cx, 0, cz);
    fg.rotation.y = (face * Math.PI) / 2;
    const isFrontBack = face % 2 === 0;
    const faceSpan = isFrontBack ? wallW : wallD;
    const wallHalf = (isFrontBack ? wallD : wallW) * 0.5;

    for (let i = 0; i < braces; i++) {
      const t = braces === 1 ? 0 : (i / (braces - 1) - 0.5) * 2;
      const bx = t * (faceSpan * 0.32);

      const corbel = createBeveledAmeBlockMesh(
        0.2,
        braceH,
        overhang * 0.86,
        palette.steelTrim,
        palette,
        { cornerRadius: 0.03, bevelSize: 0.015, noEdges: true },
      );
      corbel.position.set(
        bx,
        yCenter - slabH * 0.5 - braceH * 0.36,
        wallHalf + overhang * 0.34,
      );
      corbel.rotation.x = 0.44;
      fg.add(corbel);
    }
    parent.add(fg);
  }
}



