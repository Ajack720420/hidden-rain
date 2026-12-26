import * as THREE from 'three';
import { SunaMaterialPalette } from './sunaMaterials';
import { buildAAADatePalm } from './narutoFoliageEngine';

export interface SunaMeshOpts {
  name?: string;
  castShadow?: boolean;
  receiveShadow?: boolean;
  subtleEdges?: boolean;
  noEdges?: boolean;
  edgeAngle?: number;
}

export function makeSunaMesh(
  geo: THREE.BufferGeometry,
  mat: THREE.Material,
  palette: SunaMaterialPalette,
  opts: SunaMeshOpts = {},
): THREE.Mesh {
  const mesh = new THREE.Mesh(geo, mat);
  if (opts.name) mesh.name = opts.name;
  mesh.castShadow = opts.castShadow ?? true;
  mesh.receiveShadow = opts.receiveShadow ?? true;

  if (!opts.noEdges) {
    const edges = new THREE.EdgesGeometry(geo, opts.edgeAngle ?? 34);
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
 * AAA Hand-Plastered Beveled Adobe Block!
 * Creates a rounded-corner, softly beveled mudbrick mass (centered at origin like BoxGeometry)
 * so corners, flat roofs, plinths, parapets, and balconies catch warm desert sunlight instead
 * of showing harsh 90-degree primitive box edges.
 */
export function createBeveledAdobeGeo(
  width: number,
  height: number,
  depth: number,
  cornerRadius?: number,
  bevelSize?: number,
): THREE.BufferGeometry {
  const minHoriz = Math.min(width, depth);
  const b = Math.min(bevelSize ?? Math.min(0.08, height * 0.18, minHoriz * 0.08), height * 0.32, minHoriz * 0.22);
  const r = Math.min(cornerRadius ?? Math.min(0.24, minHoriz * 0.14), minHoriz * 0.42);
  const innerW = Math.max(0.04, width - b * 2);
  const innerD = Math.max(0.04, depth - b * 2);
  const innerR = Math.min(r, innerW * 0.45, innerD * 0.45);
  const extrudeH = Math.max(0.02, height - b * 2);

  const hw = innerW * 0.5;
  const hd = innerD * 0.5;
  const s = new THREE.Shape();
  s.moveTo(-hw + innerR, -hd);
  s.lineTo(hw - innerR, -hd);
  s.absarc(hw - innerR, -hd + innerR, innerR, -Math.PI * 0.5, 0, false);
  s.lineTo(hw, hd - innerR);
  s.absarc(hw - innerR, hd - innerR, innerR, 0, Math.PI * 0.5, false);
  s.lineTo(-hw + innerR, hd);
  s.absarc(-hw + innerR, hd - innerR, innerR, Math.PI * 0.5, Math.PI, false);
  s.lineTo(-hw, -hd + innerR);
  s.absarc(-hw + innerR, -hd + innerR, innerR, Math.PI, Math.PI * 1.5, false);

  const geo = new THREE.ExtrudeGeometry(s, {
    depth: extrudeH,
    bevelEnabled: b > 0.005,
    bevelThickness: b,
    bevelSize: b,
    bevelSegments: 2,
    curveSegments: 4,
  });
  // Rotate so extrusion runs vertically along +Y and center at origin (matching BoxGeometry)
  geo.rotateX(-Math.PI / 2);
  geo.translate(0, -extrudeH * 0.5, 0);

  // Normalize UVs cleanly into world-scale meters so plaster textures tile seamlessly without stretch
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
        uv.setXY(i, px * 0.34, pz * 0.34);
      } else if (nx >= nz) {
        uv.setXY(i, pz * 0.34, py * 0.34);
      } else {
        uv.setXY(i, px * 0.34, py * 0.34);
      }
    }
    uv.needsUpdate = true;
  }
  geo.computeVertexNormals();
  return geo;
}

/** Convenience wrapper building a beveled adobe mesh with subtle organic contour outlines */
export function createBeveledAdobeMesh(
  width: number,
  height: number,
  depth: number,
  mat: THREE.Material,
  palette: SunaMaterialPalette,
  opts: SunaMeshOpts & { cornerRadius?: number; bevelSize?: number } = {},
): THREE.Mesh {
  const geo = createBeveledAdobeGeo(width, height, depth, opts.cornerRadius, opts.bevelSize);
  return makeSunaMesh(geo, mat, palette, {
    ...opts,
    subtleEdges: opts.subtleEdges ?? true,
    edgeAngle: opts.edgeAngle ?? 46,
  });
}

/**
 * AAA Sculpted Beveled Adobe Drum/Tower Geometry (centered vertically at origin like CylinderGeometry).
 * Adds smooth hand-plastered chamfered top & bottom shoulders plus gentle organic mudbrick entasis
 * so Sunagakure cylinders, hospital wards, and clay silos have silky sunlit rims instead of sharp cuts.
 */
export function createBeveledDrumGeo(
  rTop: number,
  rBot: number,
  height: number,
  radialSegs = 24,
  bevel = 0.12,
  entasis = 0.03,
): THREE.BufferGeometry {
  const b = Math.min(bevel, height * 0.22, rTop * 0.25, rBot * 0.25);
  const hh = height * 0.5;
  const midR = (rTop + rBot) * 0.5 * (1 + entasis);
  const pts: THREE.Vector2[] = [
    new THREE.Vector2(0.01, -hh),
    new THREE.Vector2(Math.max(0.05, rBot - b * 0.65), -hh),
    new THREE.Vector2(Math.max(0.05, rBot - b * 0.15), -hh + b * 0.35),
    new THREE.Vector2(rBot, -hh + b),
    new THREE.Vector2(rBot * 0.72 + midR * 0.28, -hh * 0.45),
    new THREE.Vector2(midR, 0),
    new THREE.Vector2(rTop * 0.72 + midR * 0.28, hh * 0.45),
    new THREE.Vector2(rTop, hh - b),
    new THREE.Vector2(Math.max(0.05, rTop - b * 0.18), hh - b * 0.32),
    new THREE.Vector2(Math.max(0.05, rTop - b * 0.72), hh),
    new THREE.Vector2(0.01, hh),
  ];
  const geo = new THREE.LatheGeometry(pts, radialSegs);
  geo.computeVertexNormals();
  return geo;
}

/** Convenience wrapper building a sculpted beveled adobe drum mesh */
export function createBeveledDrumMesh(
  rTop: number,
  rBot: number,
  height: number,
  mat: THREE.Material,
  palette: SunaMaterialPalette,
  opts: SunaMeshOpts & { radialSegs?: number; bevel?: number; entasis?: number } = {},
): THREE.Mesh {
  const geo = createBeveledDrumGeo(
    rTop,
    rBot,
    height,
    opts.radialSegs ?? 24,
    opts.bevel ?? 0.12,
    opts.entasis ?? 0.03,
  );
  return makeSunaMesh(geo, mat, palette, {
    ...opts,
    subtleEdges: opts.subtleEdges ?? true,
    edgeAngle: opts.edgeAngle ?? 48,
  });
}

/**
 * Authentic desert adobe protruding cedar roof beams ("vigas") lining the underside of flat roofs.
 * Instantly adds tactile AAA architectural depth and shadow detail to Sunagakure street buildings.
 */
export function addAdobeVigaBeams(
  parent: THREE.Group,
  palette: SunaMaterialPalette,
  opts: {
    x: number;
    y: number;
    z: number;
    spanX: number;
    count: number;
    lengthZ?: number;
    radius?: number;
  },
): void {
  const len = opts.lengthZ ?? 0.46;
  const r = opts.radius ?? 0.068;
  const count = Math.max(2, opts.count);
  for (let i = 0; i < count; i++) {
    const t = count === 1 ? 0.5 : i / (count - 1);
    const bx = opts.x - opts.spanX * 0.5 + t * opts.spanX;
    const beam = makeSunaMesh(
      new THREE.CylinderGeometry(r * 0.92, r, len, 7),
      palette.cedarWood,
      palette,
      { noEdges: true },
    );
    beam.rotation.x = Math.PI / 2;
    beam.position.set(bx, opts.y, opts.z);
    parent.add(beam);
  }
}

/**
 * Recessed sculpted adobe window bay with deep shadow reveal, chamfered sill ledge & header lintel.
 * Replaces flat pasted window strips with genuine 3D architectural relief.
 */
export function createRecessedWindowStrip(
  palette: SunaMaterialPalette,
  width: number,
  height: number,
  depth = 0.22,
): THREE.Group {
  const g = new THREE.Group();

  // Outer beveled mudbrick surround frame
  const surround = createBeveledAdobeMesh(
    width + 0.24,
    height + 0.22,
    depth,
    palette.adobeLight,
    palette,
    { noEdges: true, cornerRadius: 0.08, bevelSize: 0.04 },
  );
  g.add(surround);

  // Recessed glazed desert window pane seated cleanly forward of backing
  const pane = makeSunaMesh(
    new THREE.BoxGeometry(width, height, 0.06),
    palette.desertWindow,
    palette,
    { noEdges: true },
  );
  pane.position.z = depth * 0.5 - 0.015;
  g.add(pane);

  // Sculpted protruding shade lintel & bottom sill drip ledge
  const lintel = createBeveledAdobeMesh(
    width + 0.38,
    0.12,
    depth + 0.16,
    palette.adobeDark,
    palette,
    { noEdges: true, cornerRadius: 0.05, bevelSize: 0.025 },
  );
  lintel.position.set(0, height * 0.5 + 0.1, 0.06);
  g.add(lintel);

  const sill = createBeveledAdobeMesh(
    width + 0.32,
    0.1,
    depth + 0.1,
    palette.adobeLight,
    palette,
    { noEdges: true, cornerRadius: 0.04, bevelSize: 0.02 },
  );
  sill.position.set(0, -height * 0.5 - 0.09, 0.04);
  g.add(sill);

  return g;
}

/**
 * Signature Sunagakure Bulbous Clay-Adobe Dome!
 * High-fidelity smoothly plastered spherical/ovoid mudbrick dome with sculpted double plaster cornice,
 * beveled ventilated lantern turret, and turned desert brass wind-finial.
 */
export function createSunaAdobeDome(
  palette: SunaMaterialPalette,
  radius: number,
  height: number,
  opts: {
    bulbous?: number;
    withCollar?: boolean;
    withFinial?: boolean;
    withVentCap?: boolean;
    withRibs?: boolean;
    name?: string;
  } = {},
): THREE.Group {
  const g = new THREE.Group();
  g.name = opts.name ?? 'Suna_Adobe_Dome';

  const bulge = opts.bulbous ?? 1.09;
  const pts: THREE.Vector2[] = [];
  const segs = 22;
  // Slightly flared hand-plastered base apron transitioning smoothly into a plump ovoid desert dome
  pts.push(new THREE.Vector2(Math.max(0.05, radius * 1.01), 0));
  pts.push(new THREE.Vector2(Math.max(0.05, radius * 0.965), height * 0.035));
  for (let i = 1; i <= segs; i++) {
    const t = i / segs; // 0 .. 1
    const theta = -0.18 + t * (Math.PI * 0.5 + 0.18);
    const r = Math.max(0.01, radius * Math.cos(theta) * (1 + (bulge - 1) * Math.sin(t * Math.PI)));
    const y = height * 0.035 + Math.sin(t * Math.PI * 0.5) * (height * 0.965);
    pts.push(new THREE.Vector2(r, y));
  }
  pts.push(new THREE.Vector2(0.01, height));

  const geo = new THREE.LatheGeometry(pts, 32);
  geo.computeVertexNormals();
  const mesh = makeSunaMesh(geo, palette.adobeDome, palette, {
    name: `${g.name}_Shell`,
    subtleEdges: true,
    edgeAngle: 52,
  });
  g.add(mesh);

  // Double-stepped hand-plastered mudbrick cornice molding at dome base
  if (opts.withCollar !== false) {
    const collar = makeSunaMesh(
      new THREE.TorusGeometry(radius * 0.995, Math.max(0.048, radius * 0.038), 10, 32),
      palette.adobeDark,
      palette,
      { noEdges: true },
    );
    collar.rotation.x = Math.PI / 2;
    collar.position.y = 0.05;
    g.add(collar);

    const upperTrim = makeSunaMesh(
      new THREE.TorusGeometry(radius * 0.985, Math.max(0.03, radius * 0.022), 8, 32),
      palette.adobeLight,
      palette,
      { noEdges: true },
    );
    upperTrim.rotation.x = Math.PI / 2;
    upperTrim.position.y = 0.14;
    g.add(upperTrim);
  }

  // Sculpted raised plaster meridian ribs for grand citadel domes
  if (opts.withRibs) {
    for (let i = 0; i < 6; i++) {
      const a = (i / 6) * Math.PI;
      const rib = makeSunaMesh(
        new THREE.TorusGeometry(radius * 1.015, Math.max(0.04, radius * 0.02), 7, 28, Math.PI),
        palette.adobeDark,
        palette,
        { noEdges: true },
      );
      rib.scale.set(1, height / Math.max(0.1, radius), 1);
      rib.rotation.y = a;
      g.add(rib);
    }
  }

  // Sculpted ventilated clay lantern turret cap at dome crown with dark recessed vent slits
  if (opts.withVentCap) {
    const capR = Math.max(0.24, radius * 0.24);
    const capH = Math.max(0.32, height * 0.18);
    const drum = createBeveledDrumMesh(capR, capR * 1.08, capH, palette.adobeLight, palette, {
      radialSegs: 16,
      bevel: Math.min(0.06, capH * 0.18),
      subtleEdges: true,
    });
    drum.position.y = height + capH * 0.35;
    g.add(drum);

    // Subtle dark ventilation slit ring around the lantern turret
    const vents = makeSunaMesh(
      new THREE.CylinderGeometry(capR * 1.03, capR * 1.05, capH * 0.44, 16, 1, true),
      palette.portholeBand,
      palette,
      { noEdges: true },
    );
    vents.position.y = height + capH * 0.38;
    g.add(vents);

    const lidCollar = makeSunaMesh(
      new THREE.TorusGeometry(capR * 1.04, Math.max(0.03, capR * 0.08), 8, 18),
      palette.brassGold,
      palette,
      { noEdges: true },
    );
    lidCollar.rotation.x = Math.PI / 2;
    lidCollar.position.y = height + capH * 0.78;
    g.add(lidCollar);

    const lid = makeSunaMesh(
      new THREE.SphereGeometry(capR * 1.06, 18, 12, 0, Math.PI * 2, 0, Math.PI * 0.55),
      palette.emeraldAccent,
      palette,
      { noEdges: true },
    );
    lid.position.y = height + capH * 0.78;
    g.add(lid);
  }

  // Turned multi-beaded desert brass spire finial
  if (opts.withFinial) {
    const topY = opts.withVentCap
      ? height + Math.max(0.32, height * 0.18) + Math.max(0.24, radius * 0.24) * 0.55
      : height;
    const poleH = Math.max(0.55, height * 0.22);

    const baseCup = makeSunaMesh(
      new THREE.CylinderGeometry(Math.max(0.08, radius * 0.05), Math.max(0.14, radius * 0.085), 0.14, 10),
      palette.brassGold,
      palette,
      { noEdges: true },
    );
    baseCup.position.y = topY + 0.04;
    g.add(baseCup);

    const pole = makeSunaMesh(
      new THREE.CylinderGeometry(0.026, 0.062, poleH, 10),
      palette.brassGold,
      palette,
      { noEdges: true },
    );
    pole.position.y = topY + poleH * 0.44;
    g.add(pole);

    const orb1 = makeSunaMesh(
      new THREE.SphereGeometry(Math.max(0.09, radius * 0.058), 12, 10),
      palette.brassGold,
      palette,
      { noEdges: true },
    );
    orb1.position.y = topY + poleH * 0.26;
    g.add(orb1);

    const orb2 = makeSunaMesh(
      new THREE.SphereGeometry(Math.max(0.06, radius * 0.038), 10, 8),
      palette.brassGold,
      palette,
      { noEdges: true },
    );
    orb2.position.y = topY + poleH * 0.62;
    g.add(orb2);
  }

  return g;
}

/**
 * AAA Desert Adobe Horseshoe-Arched Portal with beveled stone keystone, true arch-shaped cedar
 * double doors, brass strap hinges & ring knockers, and gently curved cloth awning with cedar rafters.
 */
export function createSunaArchedPortal(
  palette: SunaMaterialPalette,
  width: number,
  height: number,
  depth: number,
  name = 'Suna_Arched_Portal',
  opts: { withAwning?: boolean; withSteps?: boolean } = {},
): THREE.Group {
  const g = new THREE.Group();
  g.name = name;

  const archR = width * 0.5;
  const straightH = Math.max(0.35, height - archR);
  const frameT = Math.min(0.28, width * 0.22);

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
    bevelThickness: 0.05,
    bevelSize: 0.05,
    bevelSegments: 3,
    curveSegments: 18,
  });
  frameGeo.translate(0, 0, -depth * 0.5);
  const frame = makeSunaMesh(frameGeo, palette.adobeLight, palette, {
    subtleEdges: true,
    edgeAngle: 44,
  });
  g.add(frame);

  // Sculpted keystone & springer impost blocks framing the arch
  const keystone = createBeveledAdobeMesh(
    frameT * 1.15,
    frameT * 1.18,
    depth + 0.14,
    palette.adobeDark,
    palette,
    { noEdges: true, cornerRadius: 0.04, bevelSize: 0.025 },
  );
  keystone.position.set(0, straightH + archR + frameT * 0.5, 0.02);
  g.add(keystone);

  for (const sx of [-1, 1]) {
    const impost = createBeveledAdobeMesh(
      frameT * 1.22,
      0.14,
      depth + 0.12,
      palette.adobeDark,
      palette,
      { noEdges: true, cornerRadius: 0.03, bevelSize: 0.02 },
    );
    impost.position.set(sx * (archR + frameT * 0.52), straightH, 0.02);
    g.add(impost);
  }

  // Deep recessed shadow void + true arch-topped cedar double doors (zero boxy protrusion!)
  const archShape = new THREE.Shape();
  archShape.moveTo(-archR, 0);
  archShape.lineTo(-archR, straightH);
  archShape.absarc(0, straightH, archR, Math.PI, 0, true);
  archShape.lineTo(archR, 0);
  archShape.closePath();

  const voidGeo = new THREE.ExtrudeGeometry(archShape, {
    depth: Math.max(0.1, depth * 0.52),
    bevelEnabled: false,
    curveSegments: 16,
  });
  voidGeo.translate(0, 0, -depth * 0.44);
  g.add(makeSunaMesh(voidGeo, palette.portalVoid, palette, { noEdges: true }));

  const doorShape = new THREE.Shape();
  const dr = Math.max(0.15, archR * 0.94);
  doorShape.moveTo(-dr, 0.02);
  doorShape.lineTo(-dr, straightH);
  doorShape.absarc(0, straightH, dr, Math.PI, 0, true);
  doorShape.lineTo(dr, 0.02);
  doorShape.closePath();

  const doorGeo = new THREE.ExtrudeGeometry(doorShape, {
    depth: 0.09,
    bevelEnabled: true,
    bevelThickness: 0.015,
    bevelSize: 0.015,
    bevelSegments: 1,
    curveSegments: 16,
  });
  doorGeo.translate(0, 0, depth * 0.02);
  g.add(makeSunaMesh(doorGeo, palette.cedarWood, palette, { noEdges: true }));

  const doorH = straightH + dr * 0.88;
  const seam = makeSunaMesh(
    new THREE.BoxGeometry(0.045, doorH, 0.12),
    palette.ironDark,
    palette,
    { noEdges: true },
  );
  seam.position.set(0, doorH * 0.5, depth * 0.07);
  g.add(seam);

  for (const ry of [straightH * 0.34, straightH * 0.86]) {
    const band = makeSunaMesh(
      new THREE.BoxGeometry(dr * 1.88, 0.065, 0.12),
      palette.brassGold,
      palette,
      { noEdges: true },
    );
    band.position.set(0, ry, depth * 0.075);
    g.add(band);
  }

  // Twin brass door-knocker rings
  for (const sx of [-1, 1]) {
    const ring = makeSunaMesh(
      new THREE.TorusGeometry(Math.min(0.08, dr * 0.14), 0.018, 6, 12),
      palette.brassGold,
      palette,
      { noEdges: true },
    );
    ring.position.set(sx * Math.min(0.18, dr * 0.28), straightH * 0.62, depth * 0.14);
    g.add(ring);
  }

  if (opts.withAwning) {
    const awW = width + frameT * 2.5;
    const awD = depth * 0.9 + 0.62;
    const awning = createBeveledAdobeMesh(awW, 0.1, awD, palette.awningStripe, palette, {
      subtleEdges: true,
      cornerRadius: 0.05,
      bevelSize: 0.02,
    });
    awning.position.set(0, height + frameT + 0.06, depth * 0.36);
    awning.rotation.x = 0.24;
    g.add(awning);

    // Crimson front valance flap under awning lip
    const valance = makeSunaMesh(
      new THREE.BoxGeometry(awW, 0.18, 0.04),
      palette.crimsonCloth,
      palette,
      { noEdges: true },
    );
    valance.position.set(0, height + frameT - 0.12, depth * 0.36 + awD * 0.48);
    g.add(valance);

    for (const sx of [-1, 1]) {
      const pole = makeSunaMesh(
        new THREE.CylinderGeometry(0.036, 0.044, 0.7, 7),
        palette.cedarWood,
        palette,
        { noEdges: true },
      );
      pole.position.set(sx * (archR + frameT * 0.85), height + frameT - 0.22, depth * 0.34);
      pole.rotation.x = 0.55;
      g.add(pole);
    }
  }

  if (opts.withSteps) {
    for (let s = 0; s < 2; s++) {
      const step = createBeveledAdobeMesh(
        width + 0.54 + s * 0.36,
        0.16,
        0.44 + s * 0.24,
        palette.adobeLight,
        palette,
        { subtleEdges: true, cornerRadius: 0.08, bevelSize: 0.028 },
      );
      step.position.set(0, 0.08 + (1 - s) * 0.12, depth * 0.5 + 0.2 + s * 0.2);
      g.add(step);
    }
  }

  return g;
}

/** Bold emerald & gold circular '風' (Wind / Kaze) medallion crest with sculpted beveled rim */
export function createWindCrestMedallion(
  palette: SunaMaterialPalette,
  radius = 0.92,
  name = 'Suna_Wind_Crest',
): THREE.Group {
  const g = new THREE.Group();
  g.name = name;

  const rim = createBeveledDrumMesh(radius * 1.15, radius * 1.2, 0.26, palette.adobeDark, palette, {
    radialSegs: 28,
    bevel: 0.06,
    subtleEdges: true,
  });
  rim.rotation.x = Math.PI / 2;
  g.add(rim);

  const bezel = makeSunaMesh(
    new THREE.TorusGeometry(radius * 1.05, Math.max(0.048, radius * 0.068), 10, 28),
    palette.brassGold,
    palette,
    { noEdges: true },
  );
  bezel.position.z = 0.115;
  g.add(bezel);

  const face = makeSunaMesh(
    new THREE.CircleGeometry(radius, 28),
    palette.windCrest,
    palette,
    { noEdges: true },
  );
  face.position.z = 0.142;
  g.add(face);

  return g;
}

/**
 * Signature Sunagakure Desert Wind-Power Turbine (sails + wrought-iron bracing ring, hub & tail vane).
 */
export function createSunaWindTurbine(
  palette: SunaMaterialPalette,
  radius = 1.45,
  name = 'Suna_Wind_Turbine',
): THREE.Group {
  const g = new THREE.Group();
  g.name = name;

  const hub = makeSunaMesh(
    new THREE.CylinderGeometry(0.18, 0.22, 0.54, 12),
    palette.ironDark,
    palette,
    { noEdges: true },
  );
  hub.rotation.x = Math.PI / 2;
  g.add(hub);

  const nose = makeSunaMesh(
    new THREE.ConeGeometry(0.18, 0.28, 12),
    palette.brassGold,
    palette,
    { noEdges: true },
  );
  nose.rotation.x = Math.PI / 2;
  nose.position.z = 0.38;
  g.add(nose);

  // Structural wrought-iron brace ring linking all 6 wind-sail spars
  const braceRing = makeSunaMesh(
    new THREE.TorusGeometry(radius * 0.44, 0.024, 6, 24),
    palette.ironDark,
    palette,
    { noEdges: true },
  );
  braceRing.position.z = 0.02;
  g.add(braceRing);

  const bladeCount = 6;
  for (let i = 0; i < bladeCount; i++) {
    const ang = (i / bladeCount) * Math.PI * 2;
    const armGrp = new THREE.Group();
    armGrp.rotation.z = ang;

    const spar = makeSunaMesh(
      new THREE.CylinderGeometry(0.03, 0.042, radius, 7),
      palette.ironDark,
      palette,
      { noEdges: true },
    );
    spar.position.y = radius * 0.5;
    armGrp.add(spar);

    const sail = createBeveledAdobeMesh(
      radius * 0.29,
      radius * 0.72,
      0.036,
      i % 2 === 0 ? palette.saffronCloth : palette.adobeLight,
      palette,
      { subtleEdges: true, cornerRadius: 0.03, bevelSize: 0.008 },
    );
    sail.position.set(radius * 0.145, radius * 0.58, 0.025);
    sail.rotation.y = 0.26;
    armGrp.add(sail);

    // Cedar cross-batten reinforcing each cloth sail
    const batten = makeSunaMesh(
      new THREE.BoxGeometry(radius * 0.31, 0.035, 0.05),
      palette.cedarWood,
      palette,
      { noEdges: true },
    );
    batten.position.set(radius * 0.145, radius * 0.58, 0.025);
    batten.rotation.y = 0.26;
    armGrp.add(batten);

    g.add(armGrp);
  }

  return g;
}

/** Stretched desert fabric shade canopy on weathered cedar posts with exposed rafter beams & scalloped valance */
export function createSunaShadeCanopy(
  palette: SunaMaterialPalette,
  width: number,
  depth: number,
  height: number,
  mat: THREE.Material = palette.awningStripe,
): THREE.Group {
  const g = new THREE.Group();
  const hw = width * 0.5;
  const hd = depth * 0.5;

  for (const sx of [-1, 1]) {
    for (const sz of [-1, 1]) {
      const post = makeSunaMesh(
        new THREE.CylinderGeometry(0.056, 0.072, height, 8),
        palette.cedarWood,
        palette,
        { noEdges: true },
      );
      post.position.set(sx * (hw - 0.1), height * 0.5, sz * (hd - 0.1));
      g.add(post);

      // Grounded sandstone post plinth collar
      const shoe = createBeveledAdobeMesh(0.22, 0.16, 0.22, palette.adobeDark, palette, {
        noEdges: true,
        cornerRadius: 0.05,
        bevelSize: 0.025,
      });
      shoe.position.set(sx * (hw - 0.1), 0.08, sz * (hd - 0.1));
      g.add(shoe);
    }
  }

  // Horizontal front & rear cedar header beams supporting the cloth awning
  for (const sz of [-1, 1]) {
    const beam = makeSunaMesh(
      new THREE.CylinderGeometry(0.048, 0.048, width + 0.18, 7),
      palette.cedarWood,
      palette,
      { noEdges: true },
    );
    beam.rotation.z = Math.PI / 2;
    beam.position.set(0, height - 0.06 + (sz < 0 ? 0.04 : -0.05), sz * (hd - 0.1));
    g.add(beam);
  }

  // Gently beveled striped shade canopy roof
  const roof = createBeveledAdobeMesh(width + 0.18, 0.1, depth + 0.18, mat, palette, {
    subtleEdges: true,
    cornerRadius: 0.06,
    bevelSize: 0.02,
  });
  roof.position.y = height;
  roof.rotation.x = 0.085;
  g.add(roof);

  // Scalloped front valance cloth trim
  const valance = createBeveledAdobeMesh(width + 0.16, 0.22, 0.05, palette.crimsonCloth, palette, {
    noEdges: true,
    cornerRadius: 0.02,
    bevelSize: 0.01,
  });
  valance.position.set(0, height - 0.16, hd + 0.06);
  g.add(valance);

  return g;
}

/**
 * Wind-carved Sunagakure red-ochre desert sandstone mesa cliff with flat eroded table top & terraced strata.
 */
export function createSunaSandstoneMesa(
  palette: SunaMaterialPalette,
  opts: {
    baseRadius: number;
    topRadius: number;
    height: number;
    radialSegs?: number;
    heightSegs?: number;
    seed?: number;
    name?: string;
  },
): THREE.Group {
  const g = new THREE.Group();
  g.name = opts.name ?? 'Suna_Sandstone_Mesa';

  const rSegs = opts.radialSegs ?? 14;
  const hSegs = opts.heightSegs ?? 9;
  const seed = opts.seed ?? 31;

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
      // Distinct desert mesa wind-cut waist, crisp sedimentary shelves & chamfered top caprock
      const waist = 1 - Math.sin(t * Math.PI) * 0.12;
      const strataStep = Math.sin(t * Math.PI * 7 + seed) * 0.068;
      const capRim = t > 0.88 ? 1 - (t - 0.88) * 0.65 : 1;
      const lobe = Math.sin(ang * 3 + seed) * 0.15 + Math.cos(ang * 5 - seed * 0.6) * 0.085;
      const scale = Math.max(0.66, (waist + strataStep + lobe * (1 - t * 0.22)) * capRim);
      pos.setX(i, x * scale);
      pos.setZ(i, z * scale);
    } else if (y > opts.height * 0.5) {
      pos.setY(i, y + opts.height * 0.025);
    }
  }
  geo.computeVertexNormals();

  g.add(
    makeSunaMesh(geo, palette.sandstoneMesa, palette, {
      subtleEdges: true,
      edgeAngle: 38,
    }),
  );

  // Wind-drifted golden sand talus apron hugging the base of the mesa
  const talusH = Math.min(3.2, opts.height * 0.24);
  const talus = makeSunaMesh(
    new THREE.ConeGeometry(opts.baseRadius * 1.24, talusH, 14),
    palette.duneSand,
    palette,
    { noEdges: true },
  );
  talus.position.y = talusH * 0.5;
  g.add(talus);

  return g;
}

/** Desert date palm with curved ringed trunk, hanging golden date clusters, and arching emerald frond crown */
export function createSunaDatePalm(
  _palette: SunaMaterialPalette,
  height = 3.2,
  seed = 7,
): THREE.Group {
  return buildAAADatePalm({ height, seed });
}

/** Hanging Sunagakure emerald-and-gold ceremonial banner with turned brass endcaps */
export function createSunaBanner(
  palette: SunaMaterialPalette,
  width = 0.62,
  height = 2.1,
  name = 'Suna_Banner',
): THREE.Group {
  const g = new THREE.Group();
  g.name = name;

  const bar = makeSunaMesh(
    new THREE.CylinderGeometry(0.036, 0.036, width + 0.28, 8),
    palette.brassGold,
    palette,
    { noEdges: true },
  );
  bar.rotation.z = Math.PI / 2;
  bar.position.y = height * 0.5;
  g.add(bar);

  for (const sx of [-1, 1]) {
    const finial = makeSunaMesh(
      new THREE.SphereGeometry(0.055, 8, 8),
      palette.brassGold,
      palette,
      { noEdges: true },
    );
    finial.position.set(sx * (width * 0.5 + 0.15), height * 0.5, 0);
    g.add(finial);
  }

  const cloth = makeSunaMesh(
    new THREE.PlaneGeometry(width, height),
    palette.sunaBanner,
    palette,
    { noEdges: true, castShadow: false },
  );
  g.add(cloth);

  const hemBar = makeSunaMesh(
    new THREE.CylinderGeometry(0.024, 0.024, width + 0.06, 6),
    palette.brassGold,
    palette,
    { noEdges: true },
  );
  hemBar.rotation.z = Math.PI / 2;
  hemBar.position.y = -height * 0.5;
  g.add(hemBar);

  return g;
}

/** Desert brass filigree lantern with warm ember core, hanging ring & tapered drop finial */
export function createSunaLantern(palette: SunaMaterialPalette, scale = 1.0): THREE.Group {
  const g = new THREE.Group();
  const loop = makeSunaMesh(
    new THREE.TorusGeometry(0.065 * scale, 0.016 * scale, 6, 10),
    palette.brassGold,
    palette,
    { noEdges: true },
  );
  loop.position.y = 0.36 * scale;
  g.add(loop);

  const cap = makeSunaMesh(
    new THREE.ConeGeometry(0.22 * scale, 0.22 * scale, 8),
    palette.brassGold,
    palette,
    { noEdges: true },
  );
  cap.position.y = 0.24 * scale;
  g.add(cap);

  const core = makeSunaMesh(
    new THREE.CylinderGeometry(0.115 * scale, 0.125 * scale, 0.24 * scale, 8),
    palette.lanternGlow,
    palette,
    { noEdges: true, castShadow: false },
  );
  core.position.y = 0.04 * scale;
  g.add(core);

  const base = makeSunaMesh(
    new THREE.CylinderGeometry(0.15 * scale, 0.1 * scale, 0.11 * scale, 8),
    palette.brassGold,
    palette,
    { noEdges: true },
  );
  base.position.y = -0.1 * scale;
  g.add(base);

  const drop = makeSunaMesh(
    new THREE.ConeGeometry(0.07 * scale, 0.14 * scale, 6),
    palette.brassGold,
    palette,
    { noEdges: true },
  );
  drop.rotation.x = Math.PI;
  drop.position.y = -0.2 * scale;
  g.add(drop);

  return g;
}

/** Chamfered framed commercial signboard with brass corner rivets */
export function createSunaSignboard(
  palette: SunaMaterialPalette,
  faceMat: THREE.Material,
  width = 2.3,
  height = 0.9,
  name = 'Suna_Signboard',
): THREE.Group {
  const g = new THREE.Group();
  g.name = name;

  const frame = createBeveledAdobeMesh(width + 0.18, height + 0.18, 0.16, palette.cedarWood, palette, {
    subtleEdges: true,
    cornerRadius: 0.07,
    bevelSize: 0.03,
  });
  g.add(frame);

  const face = makeSunaMesh(
    new THREE.PlaneGeometry(width, height),
    faceMat,
    palette,
    { noEdges: true, castShadow: false },
  );
  face.position.z = 0.088;
  g.add(face);

  for (const sx of [-1, 1]) {
    for (const sy of [-1, 1]) {
      const rivet = makeSunaMesh(
        new THREE.SphereGeometry(0.038, 6, 6),
        palette.brassGold,
        palette,
        { noEdges: true },
      );
      rivet.position.set(sx * (width * 0.5 + 0.03), sy * (height * 0.5 + 0.03), 0.09);
      g.add(rivet);
    }
  }

  return g;
}

/** Drifting golden desert sandstorm veil cluster */
export function createSunaDustCluster(
  palette: SunaMaterialPalette,
  width = 5.4,
  depth = 3.8,
  height = 1.9,
  seed = 13,
): THREE.Group {
  const g = new THREE.Group();
  for (let i = 0; i < 6; i++) {
    const a = (i / 6) * Math.PI * 2 + seed * 0.35;
    const r = 0.78 + ((i * 11 + seed) % 7) * 0.14;
    const puff = makeSunaMesh(
      new THREE.IcosahedronGeometry(r, 1),
      palette.sandMist,
      palette,
      { noEdges: true, castShadow: false, receiveShadow: false },
    );
    puff.scale.set((width / 4.2) * 1.15, height / 2.8, (depth / 4.2) * 1.05);
    puff.position.set(
      Math.cos(a) * width * 0.28,
      height * (0.28 + (i % 2) * 0.2),
      Math.sin(a) * depth * 0.26,
    );
    g.add(puff);
  }
  return g;
}

/**
 * Circular Sunagakure General Hospital '医' medallion framed in sculpted beveled adobe molding.
 */
export function createHospitalCrestMedallion(
  palette: SunaMaterialPalette,
  radius = 1.05,
  name = 'Suna_Hospital_Crest',
): THREE.Group {
  const g = new THREE.Group();
  g.name = name;

  const bezel = createBeveledDrumMesh(radius * 1.09, radius * 1.14, 0.26, palette.adobeLight, palette, {
    radialSegs: 28,
    bevel: 0.06,
    subtleEdges: true,
  });
  bezel.rotation.x = Math.PI / 2;
  g.add(bezel);

  const ring = makeSunaMesh(
    new THREE.TorusGeometry(radius * 1.02, Math.max(0.055, radius * 0.082), 10, 28),
    palette.adobeDark,
    palette,
    { noEdges: true },
  );
  ring.position.z = 0.095;
  g.add(ring);

  const face = makeSunaMesh(
    new THREE.CircleGeometry(radius * 0.96, 28),
    palette.hospitalCrest,
    palette,
    { noEdges: true, castShadow: false },
  );
  face.position.z = 0.145;
  g.add(face);

  return g;
}

/** Weathered Sunagakure timber street utility pole with stone base collar, crossarm & ceramic insulators */
export function createSunaUtilityPole(
  palette: SunaMaterialPalette,
  height = 5.6,
  name = 'Suna_Utility_Pole',
): THREE.Group {
  const g = new THREE.Group();
  g.name = name;

  // Grounded sandstone base collar sleeve
  const collar = createBeveledDrumMesh(0.18, 0.24, 0.42, palette.sandstoneMesa, palette, {
    radialSegs: 10,
    bevel: 0.05,
    noEdges: true,
  });
  collar.position.y = 0.21;
  g.add(collar);

  const pole = makeSunaMesh(
    new THREE.CylinderGeometry(0.085, 0.13, height, 10),
    palette.cedarWood,
    palette,
    { subtleEdges: true, edgeAngle: 48 },
  );
  pole.position.y = height * 0.5;
  g.add(pole);

  const arm = createBeveledAdobeMesh(1.14, 0.095, 0.1, palette.cedarWood, palette, {
    noEdges: true,
    cornerRadius: 0.02,
    bevelSize: 0.015,
  });
  arm.position.y = height - 0.35;
  g.add(arm);

  // Diagonal iron brace struts supporting the crossarm
  for (const sx of [-1, 1]) {
    const brace = makeSunaMesh(
      new THREE.CylinderGeometry(0.016, 0.016, 0.44, 5),
      palette.ironDark,
      palette,
      { noEdges: true },
    );
    brace.position.set(sx * 0.22, height - 0.52, 0);
    brace.rotation.z = sx * -0.78;
    g.add(brace);
  }

  for (const ix of [-0.42, 0, 0.42]) {
    const ins = makeSunaMesh(
      new THREE.CylinderGeometry(0.04, 0.048, 0.13, 8),
      palette.adobeLight,
      palette,
      { noEdges: true },
    );
    ins.position.set(ix, height - 0.24, 0);
    g.add(ins);
  }

  return g;
}

/** Earthen glazed desert street water storage jar with cloth-tied rim & braided cord ring */
export function createSunaWaterJar(
  palette: SunaMaterialPalette,
  scale = 1.0,
): THREE.Group {
  const g = new THREE.Group();

  const pts = [
    new THREE.Vector2(0.02, 0),
    new THREE.Vector2(0.24 * scale, 0),
    new THREE.Vector2(0.35 * scale, 0.35 * scale),
    new THREE.Vector2(0.31 * scale, 0.68 * scale),
    new THREE.Vector2(0.2 * scale, 0.82 * scale),
    new THREE.Vector2(0.24 * scale, 0.9 * scale),
    new THREE.Vector2(0.18 * scale, 0.92 * scale),
  ];
  const body = makeSunaMesh(
    new THREE.LatheGeometry(pts, 16),
    palette.adobeDark,
    palette,
    { noEdges: true },
  );
  g.add(body);

  const cord = makeSunaMesh(
    new THREE.TorusGeometry(0.21 * scale, 0.025 * scale, 6, 16),
    palette.brassGold,
    palette,
    { noEdges: true },
  );
  cord.rotation.x = Math.PI / 2;
  cord.position.y = 0.82 * scale;
  g.add(cord);

  const lid = makeSunaMesh(
    new THREE.SphereGeometry(0.2 * scale, 12, 8, 0, Math.PI * 2, 0, Math.PI * 0.5),
    palette.tealCloth,
    palette,
    { noEdges: true },
  );
  lid.position.y = 0.88 * scale;
  g.add(lid);

  return g;
}
