import * as THREE from 'three';
import { IwaMaterialPalette } from './iwaMaterials';
import { buildAAABush } from './narutoFoliageEngine';

export interface IwaMeshOpts {
  name?: string;
  castShadow?: boolean;
  receiveShadow?: boolean;
  subtleEdges?: boolean;
  noEdges?: boolean;
  edgeAngle?: number;
}

export function makeIwaMesh(
  geo: THREE.BufferGeometry,
  mat: THREE.Material,
  palette: IwaMaterialPalette,
  opts: IwaMeshOpts = {},
): THREE.Mesh {
  const mesh = new THREE.Mesh(geo, mat);
  if (opts.name) mesh.name = opts.name;
  mesh.castShadow = opts.castShadow ?? true;
  mesh.receiveShadow = opts.receiveShadow ?? true;

  if (!opts.noEdges) {
    const edges = new THREE.EdgesGeometry(geo, opts.edgeAngle ?? 32);
    const line = new THREE.LineSegments(
      edges,
      opts.subtleEdges ? palette.subtleInkLine : palette.inkLine,
    );
    line.userData.isInkOutline = true;
    mesh.add(line);
  }
  return mesh;
}

/**
 * Normalizes UVs on an ExtrudeGeometry or sculpted BufferGeometry using world-space tri-planar
 * projection so sedimentary strata, cobble plaza, and timber textures tile cleanly without stretching.
 */
function normalizeTriPlanarUVs(geo: THREE.BufferGeometry, scale = 0.25): void {
  geo.computeVertexNormals();
  const pos = geo.getAttribute('position');
  const norm = geo.getAttribute('normal');
  const uv = geo.getAttribute('uv');
  if (!pos || !norm || !uv) return;

  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i);
    const y = pos.getY(i);
    const z = pos.getZ(i);
    const nx = Math.abs(norm.getX(i));
    const ny = Math.abs(norm.getY(i));
    const nz = Math.abs(norm.getZ(i));

    if (ny >= nx && ny >= nz) {
      uv.setXY(i, x * scale, z * scale);
    } else if (nx >= ny && nx >= nz) {
      uv.setXY(i, z * scale, y * scale);
    } else {
      uv.setXY(i, x * scale, y * scale);
    }
  }
  uv.needsUpdate = true;
}

/**
 * Creates a machined-chamfer / rounded-corner stone block centered at (0, 0, 0)
 * as an AAA drop-in replacement for raw BoxGeometry on Iwagakure buildings, pads,
 * plinths, buttresses, merlons, counters, and window frames.
 */
export function createBeveledIwaBlockGeo(
  width: number,
  height: number,
  depth: number,
  cornerRadius?: number,
  bevelSize?: number,
): THREE.BufferGeometry {
  const minPlan = Math.min(width, depth);
  const r = Math.min(
    cornerRadius ?? Math.min(0.11, minPlan * 0.08),
    minPlan * 0.36,
  );
  const b = Math.min(
    bevelSize ?? Math.min(0.045, Math.min(minPlan, height) * 0.1),
    height * 0.28,
    minPlan * 0.22,
  );

  const effW = Math.max(0.02, width - b * 2);
  const effD = Math.max(0.02, depth - b * 2);
  const effH = Math.max(0.01, height - b * 2);
  const cr = Math.min(r, Math.min(effW, effD) * 0.45);

  const hw = effW * 0.5;
  const hd = effD * 0.5;

  const shape = new THREE.Shape();
  shape.moveTo(-hw + cr, -hd);
  shape.lineTo(hw - cr, -hd);
  if (cr > 0.002) {
    shape.absarc(hw - cr, -hd + cr, cr, -Math.PI * 0.5, 0, false);
  }
  shape.lineTo(hw, hd - cr);
  if (cr > 0.002) {
    shape.absarc(hw - cr, hd - cr, cr, 0, Math.PI * 0.5, false);
  }
  shape.lineTo(-hw + cr, hd);
  if (cr > 0.002) {
    shape.absarc(-hw + cr, hd - cr, cr, Math.PI * 0.5, Math.PI, false);
  }
  shape.lineTo(-hw, -hd + cr);
  if (cr > 0.002) {
    shape.absarc(-hw + cr, -hd + cr, cr, Math.PI, Math.PI * 1.5, false);
  }
  shape.closePath();

  const geo = new THREE.ExtrudeGeometry(shape, {
    depth: effH,
    bevelEnabled: b > 0.002,
    bevelThickness: b,
    bevelSize: b,
    bevelSegments: 2,
    curveSegments: cr > 0.03 ? 4 : 2,
  });

  // Rotate from XY extrusion into XZ footprint with Y vertical, centered at (0, 0, 0)
  geo.rotateX(-Math.PI * 0.5);
  geo.translate(0, -effH * 0.5, 0);
  normalizeTriPlanarUVs(geo, 0.26);
  return geo;
}

export function createBeveledIwaBlockMesh(
  width: number,
  height: number,
  depth: number,
  mat: THREE.Material,
  palette: IwaMaterialPalette,
  opts: IwaMeshOpts & { cornerRadius?: number; bevel?: number; bevelSize?: number } = {},
): THREE.Mesh {
  const bevel = opts.bevel ?? opts.bevelSize;
  const geo = createBeveledIwaBlockGeo(width, height, depth, opts.cornerRadius, bevel);
  return makeIwaMesh(geo, mat, palette, {
    ...opts,
    edgeAngle: opts.edgeAngle ?? 34,
  });
}

/**
 * Lathe-beveled cylindrical stone drum centered vertically at y = 0 (-height/2 .. +height/2)
 * with chamfered top and bottom collar flanges (drop-in replacement for CylinderGeometry).
 */
export function createBeveledIwaDrumGeo(
  topRadius: number,
  bottomRadius: number,
  height: number,
  radialSegments = 28,
  bevel?: number,
): THREE.BufferGeometry {
  const b = Math.min(
    bevel ?? Math.min(0.055, Math.min(topRadius, bottomRadius) * 0.09, height * 0.08),
    height * 0.22,
    Math.min(topRadius, bottomRadius) * 0.35,
  );
  const halfH = height * 0.5;
  const rBotIn = Math.max(0.005, bottomRadius - b);
  const rTopIn = Math.max(0.005, topRadius - b);

  const pts: THREE.Vector2[] = [
    new THREE.Vector2(0.001, -halfH),
    new THREE.Vector2(rBotIn, -halfH),
    new THREE.Vector2(bottomRadius, -halfH + b),
    new THREE.Vector2(
      THREE.MathUtils.lerp(bottomRadius, topRadius, 0.5),
      0,
    ),
    new THREE.Vector2(topRadius, halfH - b),
    new THREE.Vector2(rTopIn, halfH),
    new THREE.Vector2(0.001, halfH),
  ];

  const geo = new THREE.LatheGeometry(pts, radialSegments);
  geo.computeVertexNormals();
  return geo;
}

export function createBeveledIwaDrumMesh(
  topRadius: number,
  bottomRadius: number,
  height: number,
  mat: THREE.Material,
  palette: IwaMaterialPalette,
  opts: IwaMeshOpts & { radialSegments?: number; bevel?: number } = {},
): THREE.Mesh {
  const geo = createBeveledIwaDrumGeo(
    topRadius,
    bottomRadius,
    height,
    opts.radialSegments ?? 28,
    opts.bevel,
  );
  return makeIwaMesh(geo, mat, palette, {
    ...opts,
    edgeAngle: opts.edgeAngle ?? 34,
  });
}

/**
 * Sculpted 3D terracotta hipped roof assembly (base-aligned at y = 0) replacing harsh 4-sided
 * ConeGeometry pyramids with a beveled stone eave cornice, chamfered hipped terracotta slopes,
 * and a dark-stone & crimson ridge beam with end finials.
 */
export function createIwaTerracottaHipRoof(
  palette: IwaMaterialPalette,
  width: number,
  depth: number,
  height: number,
  name = 'Iwa_Terracotta_Hip_Roof',
): THREE.Group {
  const g = new THREE.Group();
  g.name = name;

  // Lower carved stone eave cornice ledge
  const eaveH = Math.min(0.22, height * 0.16);
  const eaveSlab = createBeveledIwaBlockMesh(
    width * 1.03,
    eaveH,
    depth * 1.03,
    palette.stoneDark,
    palette,
    { subtleEdges: true, cornerRadius: 0.08, bevel: 0.035 },
  );
  eaveSlab.position.y = eaveH * 0.5;
  g.add(eaveSlab);

  // Main hipped terracotta roof body built from two stacked chamfered frustum tiers
  const mainH = height - eaveH;
  const tier1H = mainH * 0.56;
  const tier2H = mainH * 0.44;

  // Build a clean hipped prism with beveled ridge by shaping a frustum
  const buildHipTier = (
    wBot: number,
    dBot: number,
    wTop: number,
    dTop: number,
    h: number,
  ): THREE.BufferGeometry => {
    const geo = new THREE.CylinderGeometry(1, 1, h, 4, 2, false);
    geo.rotateY(Math.PI * 0.25);
    const pos = geo.getAttribute('position');
    const s2 = Math.SQRT1_2; // 1 / sqrt(2) since a r=1 4-gon rotated 45 deg has half-extents s2
    for (let i = 0; i < pos.count; i++) {
      const x = pos.getX(i);
      const y = pos.getY(i);
      const z = pos.getZ(i);
      const t = THREE.MathUtils.clamp((y + h * 0.5) / h, 0, 1); // 0 at bottom, 1 at top
      // Slight concave curve along the roof slope for authentic East Asian / Earth-country tiles
      const curve = Math.pow(t, 0.88);
      const curW = THREE.MathUtils.lerp(wBot, wTop, curve);
      const curD = THREE.MathUtils.lerp(dBot, dTop, curve);
      const nx = x / s2;
      const nz = z / s2;
      pos.setX(i, nx * curW * 0.5);
      pos.setZ(i, nz * curD * 0.5);
    }
    normalizeTriPlanarUVs(geo, 0.34);
    return geo;
  };

  const isWideX = width >= depth;
  const ridgeSpan = Math.max(0.45, Math.abs(width - depth) * 0.58);
  const wMid = THREE.MathUtils.lerp(width, isWideX ? ridgeSpan : 0.28, 0.54);
  const dMid = THREE.MathUtils.lerp(depth, isWideX ? 0.28 : ridgeSpan, 0.54);
  const wTop = isWideX ? ridgeSpan : 0.22;
  const dTop = isWideX ? 0.22 : ridgeSpan;

  const lowerSlope = makeIwaMesh(
    buildHipTier(width, depth, wMid, dMid, tier1H),
    palette.terracottaRoof,
    palette,
    { subtleEdges: true, edgeAngle: 30 },
  );
  lowerSlope.position.y = eaveH + tier1H * 0.5;
  g.add(lowerSlope);

  // Subtle stepped tile course collar between lower and upper roof slopes
  const midTrim = createBeveledIwaBlockMesh(
    wMid * 1.03,
    0.09,
    dMid * 1.03,
    palette.crimsonTrim,
    palette,
    { noEdges: true, cornerRadius: 0.05, bevel: 0.02 },
  );
  midTrim.position.y = eaveH + tier1H;
  g.add(midTrim);

  const upperSlope = makeIwaMesh(
    buildHipTier(wMid * 0.99, dMid * 0.99, wTop, dTop, tier2H),
    palette.terracottaRoof,
    palette,
    { subtleEdges: true, edgeAngle: 30 },
  );
  upperSlope.position.y = eaveH + tier1H + tier2H * 0.5;
  g.add(upperSlope);

  // Sculpted heavy stone-and-crimson ridge beam along the roof crest
  const ridgeW = isWideX ? ridgeSpan + 0.28 : 0.3;
  const ridgeD = isWideX ? 0.3 : ridgeSpan + 0.28;
  const ridgeBeam = createBeveledIwaBlockMesh(
    ridgeW,
    0.18,
    ridgeD,
    palette.stoneDark,
    palette,
    { subtleEdges: true, cornerRadius: 0.05, bevel: 0.03 },
  );
  ridgeBeam.position.y = height - 0.02;
  g.add(ridgeBeam);

  return g;
}

/**
 * Signature Iwagakure Stepped Concentric Beehive / Conical Stone Dome!
 * Uses high-resolution 32-segment LatheGeometry to carve crisp terraced stone ledges
 * tapering up to a lathe-turned beveled terracotta spire cap and finial.
 */
export function createIwaBeehiveDome(
  palette: IwaMaterialPalette,
  baseRadius: number,
  height: number,
  tiers = 6,
  opts: {
    terracottaTip?: boolean;
    withFinial?: boolean;
    name?: string;
  } = {},
): THREE.Group {
  const g = new THREE.Group();
  g.name = opts.name ?? 'Iwa_Beehive_Dome';

  const pts: THREE.Vector2[] = [];
  const stoneHeight = opts.terracottaTip === false ? height : height * 0.78;
  pts.push(new THREE.Vector2(0.01, 0));
  pts.push(new THREE.Vector2(Math.max(0.01, baseRadius * 0.97), 0));

  for (let i = 0; i < tiers; i++) {
    const t0 = i / tiers;
    const t1 = (i + 1) / tiers;
    // Convex beehive dome profile with machined chamfered stepped terrace overhang ledges
    const r0 = baseRadius * Math.pow(1 - t0 * 0.72, 0.76);
    const r1 = baseRadius * Math.pow(1 - t1 * 0.72, 0.76);
    const y0 = t0 * stoneHeight;
    const y1 = t1 * stoneHeight;
    const stepH = y1 - y0;
    // Chamfered lip overhang + smoothly tapered stone riser + recessed shadow undercut
    pts.push(new THREE.Vector2(r0 * 1.022, y0 + stepH * 0.06));
    pts.push(new THREE.Vector2(r0 * 1.015, y0 + stepH * 0.16));
    pts.push(new THREE.Vector2(r0 * 0.985, y1 - stepH * 0.14));
    pts.push(new THREE.Vector2(r1 * 0.96, y1 - stepH * 0.03));
    pts.push(new THREE.Vector2(r1, y1));
  }

  const topR = baseRadius * Math.pow(1 - 0.72, 0.76);
  pts.push(new THREE.Vector2(0.01, stoneHeight));

  const domeGeo = new THREE.LatheGeometry(pts, 32);
  domeGeo.computeVertexNormals();
  const domeMesh = makeIwaMesh(domeGeo, palette.beehiveStone, palette, {
    name: `${g.name}_StoneBody`,
    subtleEdges: true,
    edgeAngle: 36,
  });
  g.add(domeMesh);

  // Carved stone base cornice ring anchoring the dome onto the tower drum
  const baseRing = createBeveledIwaDrumMesh(
    baseRadius * 1.025,
    baseRadius * 1.045,
    Math.max(0.11, baseRadius * 0.075),
    palette.stoneDark,
    palette,
    { radialSegments: 32, noEdges: true },
  );
  baseRing.position.y = Math.max(0.055, baseRadius * 0.038);
  g.add(baseRing);

  // Burnt-terracotta / rust-umber lathe-turned conical spire cap (signature Iwagakure crown detail)
  if (opts.terracottaTip !== false) {
    const capH = height * 0.28;
    const capR = topR * 1.24;
    const capPts: THREE.Vector2[] = [
      new THREE.Vector2(0.01, 0),
      new THREE.Vector2(capR * 0.96, 0),
      new THREE.Vector2(capR * 1.03, capH * 0.08),
      new THREE.Vector2(capR * 0.95, capH * 0.18),
      new THREE.Vector2(capR * 0.56, capH * 0.56),
      new THREE.Vector2(capR * 0.22, capH * 0.88),
      new THREE.Vector2(Math.max(0.04, capR * 0.08), capH * 0.97),
      new THREE.Vector2(0.005, capH),
    ];
    const capGeo = new THREE.LatheGeometry(capPts, 28);
    capGeo.computeVertexNormals();
    const cap = makeIwaMesh(capGeo, palette.terracottaRoof, palette, {
      name: `${g.name}_TerracottaCap`,
      subtleEdges: true,
      edgeAngle: 36,
    });
    cap.position.y = stoneHeight - capH * 0.06;
    g.add(cap);

    const collar = makeIwaMesh(
      new THREE.TorusGeometry(topR * 1.12, Math.max(0.048, baseRadius * 0.035), 8, 28),
      palette.crimsonTrim,
      palette,
      { noEdges: true },
    );
    collar.rotation.x = Math.PI / 2;
    collar.position.y = stoneHeight - 0.02;
    g.add(collar);
  }

  if (opts.withFinial) {
    const spikeH = Math.max(0.62, height * 0.23);
    const spike = createBeveledIwaDrumMesh(
      0.025,
      0.085,
      spikeH,
      palette.ironDark,
      palette,
      { radialSegments: 12, noEdges: true, bevel: 0.01 },
    );
    spike.position.y = height + spikeH * 0.36;
    g.add(spike);

    // Decorative bronze-iron finial orb & collar ring at base of lightning rod
    const finialRing = makeIwaMesh(
      new THREE.SphereGeometry(Math.max(0.095, baseRadius * 0.056), 12, 10),
      palette.stoneDark,
      palette,
      { noEdges: true },
    );
    finialRing.position.y = height + 0.06;
    g.add(finialRing);
  }

  return g;
}

/**
 * Stepped horizontal sedimentary collar rings around a cylindrical Iwagakure stone tower.
 */
export function addIwaStoneBands(
  parent: THREE.Group,
  palette: IwaMaterialPalette,
  radius: number,
  startY: number,
  endY: number,
  spacing: number,
  radialSegs = 28,
): void {
  for (let y = startY; y <= endY + 0.01; y += spacing) {
    const band = createBeveledIwaDrumMesh(
      radius + 0.09,
      radius + 0.12,
      0.18,
      palette.stoneDark,
      palette,
      { radialSegments: Math.max(24, radialSegs), noEdges: true, bevel: 0.03 },
    );
    band.position.y = y;
    parent.add(band);
  }
}

/**
 * Overhanging cantilevered cylindrical turret pod attached to the sides of Iwagakure keeps
 * (exact match to the side pods jutting off the Tsuchikage Spire in the reference!).
 */
export function createCantileverTurretPod(
  palette: IwaMaterialPalette,
  radius = 0.72,
  height = 2.4,
  name = 'Iwa_Cantilever_Pod',
): THREE.Group {
  const g = new THREE.Group();
  g.name = name;

  // Stepped corbel stone collar + lathe-carved tapered rock bracket underneath
  const corbelRing = createBeveledIwaDrumMesh(
    radius * 1.06,
    radius * 0.94,
    height * 0.11,
    palette.stoneLight,
    palette,
    { radialSegments: 24, noEdges: true, bevel: 0.025 },
  );
  corbelRing.position.y = -0.02;
  g.add(corbelRing);

  const corbelPts: THREE.Vector2[] = [
    new THREE.Vector2(0.01, -height * 0.5),
    new THREE.Vector2(radius * 0.28, -height * 0.44),
    new THREE.Vector2(radius * 0.62, -height * 0.25),
    new THREE.Vector2(radius * 0.95, -0.04),
    new THREE.Vector2(0.01, -0.04),
  ];
  const corbelGeo = new THREE.LatheGeometry(corbelPts, 24);
  corbelGeo.computeVertexNormals();
  const corbel = makeIwaMesh(corbelGeo, palette.stoneDark, palette, {
    subtleEdges: true,
    edgeAngle: 35,
  });
  g.add(corbel);

  // Cylindrical stone watch chamber with beveled top/bottom rims
  const chamber = createBeveledIwaDrumMesh(
    radius,
    radius * 0.94,
    height * 0.56,
    palette.strataStone,
    palette,
    { radialSegments: 24, subtleEdges: true, bevel: 0.04 },
  );
  chamber.position.y = height * 0.28;
  g.add(chamber);

  // Recessed slit window belt + upper stone eaves ring
  const slits = makeIwaMesh(
    new THREE.CylinderGeometry(radius + 0.03, radius + 0.03, height * 0.24, 24, 1, true),
    palette.slitWindow,
    palette,
    { noEdges: true },
  );
  slits.position.y = height * 0.32;
  g.add(slits);

  const eaveRim = makeIwaMesh(
    new THREE.TorusGeometry(radius * 1.05, Math.max(0.038, radius * 0.055), 8, 24),
    palette.stoneDark,
    palette,
    { noEdges: true },
  );
  eaveRim.rotation.x = Math.PI / 2;
  eaveRim.position.y = height * 0.55;
  g.add(eaveRim);

  // Lathe-turned terracotta conical cap + iron finial tip
  const capH = height * 0.38;
  const capR = radius * 1.24;
  const capPts: THREE.Vector2[] = [
    new THREE.Vector2(0.01, 0),
    new THREE.Vector2(capR * 0.96, 0),
    new THREE.Vector2(capR * 1.02, capH * 0.1),
    new THREE.Vector2(capR * 0.58, capH * 0.54),
    new THREE.Vector2(capR * 0.14, capH * 0.92),
    new THREE.Vector2(0.01, capH),
  ];
  const capGeo = new THREE.LatheGeometry(capPts, 24);
  capGeo.computeVertexNormals();
  const cap = makeIwaMesh(capGeo, palette.terracottaRoof, palette, {
    subtleEdges: true,
    edgeAngle: 35,
  });
  cap.position.y = height * 0.55;
  g.add(cap);

  const spire = createBeveledIwaDrumMesh(
    0.018,
    0.05,
    height * 0.18,
    palette.ironDark,
    palette,
    { radialSegments: 10, noEdges: true, bevel: 0.008 },
  );
  spire.position.y = height * 0.95 + height * 0.06;
  g.add(spire);

  return g;
}

/**
 * Bold circular crimson '土' (Earth / Tsuchi) medallion crest with carved stone bezel,
 * beveled drum housing & 4 iron mounting studs.
 */
export function createEarthCrestMedallion(
  palette: IwaMaterialPalette,
  radius = 0.85,
  name = 'Iwa_Earth_Crest',
): THREE.Group {
  const g = new THREE.Group();
  g.name = name;

  const rim = createBeveledIwaDrumMesh(
    radius * 1.15,
    radius * 1.18,
    0.24,
    palette.stoneDark,
    palette,
    { radialSegments: 28, subtleEdges: true, bevel: 0.035 },
  );
  rim.rotation.x = Math.PI / 2;
  g.add(rim);

  const bezel = makeIwaMesh(
    new THREE.TorusGeometry(radius * 1.05, Math.max(0.048, radius * 0.068), 10, 28),
    palette.stoneLight,
    palette,
    { noEdges: true },
  );
  bezel.position.z = 0.11;
  g.add(bezel);

  for (let i = 0; i < 4; i++) {
    const a = (i / 4) * Math.PI * 2 + Math.PI * 0.25;
    const stud = makeIwaMesh(
      new THREE.SphereGeometry(Math.max(0.04, radius * 0.055), 8, 6),
      palette.ironDark,
      palette,
      { noEdges: true },
    );
    stud.position.set(Math.cos(a) * radius * 1.05, Math.sin(a) * radius * 1.05, 0.15);
    g.add(stud);
  }

  const face = makeIwaMesh(
    new THREE.CircleGeometry(radius, 28),
    palette.earthCrest,
    palette,
    { noEdges: true },
  );
  face.position.z = 0.132;
  g.add(face);

  return g;
}

/**
 * Carved rock arched doorway / gateway portal with thick recessed voussoir surround & optional canopy.
 */
export function createIwaArchedPortal(
  palette: IwaMaterialPalette,
  width: number,
  height: number,
  depth: number,
  name = 'Iwa_Arched_Portal',
  opts: { withTerracottaHood?: boolean; withSteps?: boolean } = {},
): THREE.Group {
  const g = new THREE.Group();
  g.name = name;

  const archR = width * 0.5;
  const straightH = Math.max(0.35, height - archR);
  const frameT = Math.min(0.28, width * 0.2);

  // Outer carved stone surround
  const outer = new THREE.Shape();
  outer.moveTo(-(archR + frameT), 0);
  outer.lineTo(-(archR + frameT), straightH);
  outer.absarc(0, straightH, archR + frameT, Math.PI, 0, true);
  outer.lineTo(archR + frameT, 0);
  outer.closePath();

  const hole = new THREE.Path();
  hole.moveTo(-archR, 0);
  hole.lineTo(-archR, straightH);
  hole.absarc(0, straightH, archR, Math.PI, 0, true);
  hole.lineTo(archR, 0);
  hole.closePath();
  outer.holes.push(hole);

  const frameGeo = new THREE.ExtrudeGeometry(outer, {
    depth,
    bevelEnabled: true,
    bevelThickness: 0.045,
    bevelSize: 0.045,
    bevelSegments: 2,
    curveSegments: 20,
  });
  frameGeo.translate(0, 0, -depth * 0.5);
  normalizeTriPlanarUVs(frameGeo, 0.35);
  const frame = makeIwaMesh(frameGeo, palette.stoneLight, palette, {
    subtleEdges: true,
    edgeAngle: 34,
  });
  g.add(frame);

  // Sculpted keystone & twin shoulder impost blocks for crisp carved stone arch detail
  const keystone = createBeveledIwaBlockMesh(
    Math.max(0.18, frameT * 0.94),
    frameT * 1.3,
    depth + 0.11,
    palette.stoneDark,
    palette,
    { noEdges: true, cornerRadius: 0.03, bevel: 0.025 },
  );
  keystone.position.set(0, straightH + archR + frameT * 0.5, 0.02);
  g.add(keystone);

  for (const sx of [-1, 1]) {
    const impost = createBeveledIwaBlockMesh(
      frameT * 1.26,
      0.13,
      depth + 0.09,
      palette.stoneDark,
      palette,
      { noEdges: true, cornerRadius: 0.025, bevel: 0.02 },
    );
    impost.position.set(sx * (archR + frameT * 0.5), straightH, 0.02);
    g.add(impost);
  }

  // Deep shadow recess inside arch + recessed iron-strapped timber double door panel
  const voidShape = new THREE.Shape();
  voidShape.moveTo(-archR, 0);
  voidShape.lineTo(-archR, straightH);
  voidShape.absarc(0, straightH, archR, Math.PI, 0, true);
  voidShape.lineTo(archR, 0);
  voidShape.closePath();

  const voidGeo = new THREE.ExtrudeGeometry(voidShape, {
    depth: Math.max(0.12, depth * 0.55),
    bevelEnabled: false,
    curveSegments: 18,
  });
  voidGeo.translate(0, 0, -depth * 0.45);
  const voidMesh = makeIwaMesh(voidGeo, palette.portalVoid, palette, { noEdges: true });
  g.add(voidMesh);

  const doorH = Math.max(0.55, straightH + archR * 0.35);
  const timberDoor = createBeveledIwaBlockMesh(
    width * 0.86,
    doorH,
    0.09,
    palette.woodTimber,
    palette,
    { noEdges: true, cornerRadius: 0.02, bevel: 0.015 },
  );
  timberDoor.position.set(0, doorH * 0.5, depth * 0.06);
  g.add(timberDoor);

  const doorSeam = makeIwaMesh(
    new THREE.BoxGeometry(0.045, doorH, 0.1),
    palette.ironDark,
    palette,
    { noEdges: true },
  );
  doorSeam.position.set(0, doorH * 0.5, depth * 0.08);
  g.add(doorSeam);

  for (const ry of [doorH * 0.28, doorH * 0.72]) {
    const strap = makeIwaMesh(
      new THREE.BoxGeometry(width * 0.82, 0.065, 0.1),
      palette.ironDark,
      palette,
      { noEdges: true },
    );
    strap.position.set(0, ry, depth * 0.08);
    g.add(strap);
  }

  if (opts.withTerracottaHood) {
    const hood = createBeveledIwaBlockMesh(
      width + frameT * 2.55,
      0.17,
      depth * 0.85 + 0.42,
      palette.terracottaRoof,
      palette,
      { subtleEdges: true, cornerRadius: 0.05, bevel: 0.03 },
    );
    hood.position.set(0, height + frameT + 0.08, depth * 0.26);
    hood.rotation.x = 0.2;
    g.add(hood);

    for (const sx of [-1, 1]) {
      const corbel = createBeveledIwaBlockMesh(
        0.1,
        0.22,
        0.28,
        palette.woodTimber,
        palette,
        { noEdges: true, cornerRadius: 0.02, bevel: 0.015 },
      );
      corbel.position.set(sx * (archR + frameT * 0.7), height + frameT - 0.12, depth * 0.32);
      g.add(corbel);
    }
  }

  if (opts.withSteps) {
    for (let s = 0; s < 2; s++) {
      const step = createBeveledIwaBlockMesh(
        width + 0.54 + s * 0.36,
        0.16,
        0.44 + s * 0.26,
        palette.stoneLight,
        palette,
        { subtleEdges: true, cornerRadius: 0.04, bevel: 0.025 },
      );
      step.position.set(0, 0.08 + (1 - s) * 0.12, depth * 0.5 + 0.22 + s * 0.22);
      g.add(step);
    }
  }

  return g;
}

/**
 * Jagged stratified Iwagakure canyon crag peak with faceted vertical cliff walls.
 */
export function createIwaCanyonCrag(
  palette: IwaMaterialPalette,
  opts: {
    baseRadius: number;
    topRadius: number;
    height: number;
    radialSegs?: number;
    heightSegs?: number;
    seed?: number;
    withWaterfall?: boolean;
    name?: string;
  },
): THREE.Group {
  const g = new THREE.Group();
  g.name = opts.name ?? 'Iwa_Canyon_Crag';

  const rSegs = Math.max(12, opts.radialSegs ?? 14);
  const hSegs = Math.max(7, opts.heightSegs ?? 9);
  const seed = opts.seed ?? 17;

  const geo = new THREE.CylinderGeometry(
    opts.topRadius,
    opts.baseRadius,
    opts.height,
    rSegs,
    hSegs,
    false,
  );
  geo.translate(0, opts.height * 0.5, 0);

  const pos = geo.getAttribute('position');
  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i);
    const y = pos.getY(i);
    const z = pos.getZ(i);
    const rad = Math.hypot(x, z);
    if (rad > 0.05) {
      const ang = Math.atan2(z, x);
      const t = y / opts.height;
      // Sharp angular sedimentary facet offsets + stepped cliff ridge buttresses
      const facet =
        Math.sin(ang * 3 + seed) * 0.18 +
        Math.cos(ang * 5 - seed * 0.7) * 0.1 +
        Math.sin(t * Math.PI * 5 + seed) * 0.065;
      const scale = 1 + facet * (1 - t * 0.28);
      pos.setX(i, x * scale);
      pos.setZ(i, z * scale);
      // Tapered jagged summit crag ridge teeth
      if (t > 0.92) {
        pos.setY(i, y + Math.sin(ang * 3 + seed) * opts.height * 0.045);
      }
    } else if (y > opts.height * 0.5) {
      // Pull the top center vertex upward so crags terminate in a natural rock summit peak
      pos.setY(i, y + opts.height * 0.13);
    }
  }
  geo.computeVertexNormals();

  const cragMesh = makeIwaMesh(geo, palette.canyonCrag, palette, {
    subtleEdges: true,
    edgeAngle: 36,
  });
  g.add(cragMesh);

  // Rugged stepped rock shoulder buttresses around tall canyon cliffs for layered mountain silhouettes
  if (opts.height >= 12) {
    for (let b = 0; b < 2; b++) {
      const bAng = (b === 0 ? -0.95 : 1.05) + (seed % 7) * 0.08;
      const bH = opts.height * (0.44 + b * 0.14);
      const bR = opts.baseRadius * (0.46 + b * 0.08);
      const spurGeo = new THREE.CylinderGeometry(bR * 0.36, bR, bH, 10, 5, false);
      spurGeo.translate(0, bH * 0.5, 0);
      const sPos = spurGeo.getAttribute('position');
      for (let i = 0; i < sPos.count; i++) {
        const sy = sPos.getY(i);
        const sRad = Math.hypot(sPos.getX(i), sPos.getZ(i));
        if (sRad <= 0.05 && sy > bH * 0.5) {
          sPos.setY(i, sy + bH * 0.16);
        }
      }
      spurGeo.computeVertexNormals();
      const spur = makeIwaMesh(spurGeo, palette.canyonCrag, palette, {
        subtleEdges: true,
        edgeAngle: 38,
      });
      spur.position.set(
        Math.cos(bAng) * opts.baseRadius * 0.52,
        0,
        Math.sin(bAng) * opts.baseRadius * 0.42,
      );
      g.add(spur);
    }
  }

  // Optional cascading silver-blue waterfall streaming down the front face of the cliff!
  if (opts.withWaterfall) {
    const wfW = Math.max(0.78, opts.topRadius * 0.48);
    const wfH = opts.height * 0.88;
    const wf = makeIwaMesh(
      new THREE.PlaneGeometry(wfW, wfH),
      palette.waterfall,
      palette,
      { noEdges: true, castShadow: false, receiveShadow: false },
    );
    const frontZ = (opts.baseRadius + opts.topRadius) * 0.53;
    wf.position.set(0, wfH * 0.5 + 0.12, frontZ);
    wf.rotation.x = -Math.atan2(opts.baseRadius - opts.topRadius, opts.height) * 0.85;
    g.add(wf);

    // Misty foam plume at base of waterfall
    const foam = makeIwaMesh(
      new THREE.SphereGeometry(wfW * 1.05, 14, 12),
      palette.mistHaze,
      palette,
      { noEdges: true, castShadow: false, receiveShadow: false },
    );
    foam.scale.set(1.5, 0.58, 1.15);
    foam.position.set(0, Math.max(0.45, wfW * 1.05 * 0.58 + 0.04), opts.baseRadius * 0.98);
    g.add(foam);
  }

  return g;
}

/**
 * Red-ochre Iwagakure hanging ceremonial banner with crossbar, iron end-caps & twin-boulder emblem.
 */
export function createIwaBanner(
  palette: IwaMaterialPalette,
  width = 0.62,
  height = 2.1,
  name = 'Iwa_Banner',
): THREE.Group {
  const g = new THREE.Group();
  g.name = name;

  const bar = makeIwaMesh(
    new THREE.CylinderGeometry(0.036, 0.036, width + 0.24, 10),
    palette.ironDark,
    palette,
    { noEdges: true },
  );
  bar.rotation.z = Math.PI / 2;
  bar.position.y = height * 0.5;
  g.add(bar);

  for (const sx of [-1, 1]) {
    const endCap = makeIwaMesh(
      new THREE.SphereGeometry(0.052, 8, 6),
      palette.ironDark,
      palette,
      { noEdges: true },
    );
    endCap.position.set(sx * (width * 0.5 + 0.12), height * 0.5, 0);
    g.add(endCap);
  }

  const cloth = makeIwaMesh(
    new THREE.PlaneGeometry(width, height),
    palette.iwaBanner,
    palette,
    { noEdges: true, castShadow: false },
  );
  g.add(cloth);

  return g;
}

/**
 * Carved octagonal canyon stone lantern with terracotta roof cap, finial & warm amber hearth flame glow.
 */
export function createIwaLantern(palette: IwaMaterialPalette, scale = 1.0): THREE.Group {
  const g = new THREE.Group();
  const cap = makeIwaMesh(
    new THREE.LatheGeometry(
      [
        new THREE.Vector2(0.25 * scale, -0.095 * scale),
        new THREE.Vector2(0.22 * scale, -0.04 * scale),
        new THREE.Vector2(0.13 * scale, 0.04 * scale),
        new THREE.Vector2(0, 0.095 * scale),
      ],
      8,
    ),
    palette.terracottaRoof,
    palette,
    { noEdges: true },
  );
  cap.position.y = 0.24 * scale;
  g.add(cap);

  const finial = makeIwaMesh(
    new THREE.SphereGeometry(0.042 * scale, 8, 6),
    palette.stoneDark,
    palette,
    { noEdges: true },
  );
  finial.position.y = 0.34 * scale;
  g.add(finial);

  const core = makeIwaMesh(
    new THREE.CylinderGeometry(0.125 * scale, 0.125 * scale, 0.24 * scale, 8),
    palette.lanternGlow,
    palette,
    { noEdges: true, castShadow: false },
  );
  core.position.y = 0.05 * scale;
  g.add(core);

  const base = createBeveledIwaDrumMesh(
    0.165 * scale,
    0.195 * scale,
    0.11 * scale,
    palette.stoneDark,
    palette,
    { radialSegments: 12, noEdges: true, bevel: 0.018 * scale },
  );
  base.position.y = -0.1 * scale;
  g.add(base);

  return g;
}

/**
 * Framed commercial signboard for Iwagakure shops with beveled stone surround & corner iron brackets.
 */
export function createIwaSignboard(
  palette: IwaMaterialPalette,
  faceMat: THREE.Material,
  width = 2.3,
  height = 0.88,
  name = 'Iwa_Signboard',
): THREE.Group {
  const g = new THREE.Group();
  g.name = name;

  const frame = createBeveledIwaBlockMesh(
    width + 0.18,
    height + 0.18,
    0.15,
    palette.stoneDark,
    palette,
    { subtleEdges: true, cornerRadius: 0.05, bevel: 0.025 },
  );
  g.add(frame);

  for (const sx of [-1, 1]) {
    for (const sy of [-1, 1]) {
      const cornerPlate = makeIwaMesh(
        new THREE.BoxGeometry(0.14, 0.14, 0.165),
        palette.ironDark,
        palette,
        { noEdges: true },
      );
      cornerPlate.position.set(sx * (width * 0.5 + 0.03), sy * (height * 0.5 + 0.03), 0);
      g.add(cornerPlate);
    }
  }

  const face = makeIwaMesh(
    new THREE.PlaneGeometry(width, height),
    faceMat,
    palette,
    { noEdges: true, castShadow: false },
  );
  face.position.z = 0.082;
  g.add(face);

  return g;
}

/**
 * Rugged cliffside alpine scrub cluster (matching the green moss/shrub accents on Iwagakure ledges).
 */
export function createIwaShrubCluster(
  _palette: IwaMaterialPalette,
  radius = 0.85,
  seed = 11,
): THREE.Group {
  return buildAAABush({
    species: 'iwaJuniper',
    radius,
    seed,
    blossoms: 'berries',
  });
}

/**
 * Drifting pale canyon valley mist cloud cluster.
 */
export function createIwaMistCluster(
  palette: IwaMaterialPalette,
  width = 5.0,
  depth = 3.8,
  height = 2.0,
  seed = 7,
): THREE.Group {
  const g = new THREE.Group();
  for (let i = 0; i < 6; i++) {
    const a = (i / 6) * Math.PI * 2 + seed * 0.3;
    const r = 0.75 + ((i * 13 + seed) % 7) * 0.16;
    const puff = makeIwaMesh(
      new THREE.IcosahedronGeometry(r, 1),
      palette.mistHaze,
      palette,
      { noEdges: true, castShadow: false, receiveShadow: false },
    );
    const scaleY = height / 2.6;
    puff.scale.set((width / 4.2) * 1.15, scaleY, (depth / 4.2) * 1.05);
    const minCenterY = r * scaleY + 0.02;
    puff.position.set(
      Math.cos(a) * width * 0.28,
      Math.max(minCenterY, height * (0.34 + (i % 2) * 0.22)),
      Math.sin(a) * depth * 0.26,
    );
    g.add(puff);
  }
  return g;
}
