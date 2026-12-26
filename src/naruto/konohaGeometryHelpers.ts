import * as THREE from 'three';
import { KonohaMaterialPalette } from './konohaMaterials';
import { buildAAABroadleafTree, buildAAAFoliageTuftCluster } from './narutoFoliageEngine';

export interface KonohaMeshOpts {
  name?: string;
  castShadow?: boolean;
  receiveShadow?: boolean;
  subtleEdges?: boolean;
  noEdges?: boolean;
  edgeAngle?: number;
}

export function makeKonohaMesh(
  geo: THREE.BufferGeometry,
  mat: THREE.Material,
  palette: KonohaMaterialPalette,
  opts: KonohaMeshOpts = {},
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

export function normalizeKonohaUVs(geo: THREE.BufferGeometry, scale = 0.25): void {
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
 * AAA Machined-chamfer / rounded-corner block centered at (0, 0, 0) for Konohagakure
 * plaster walls, stone foundations, timber beams, counters, and roofs.
 */
export function createBeveledKonohaBlockGeo(
  width: number,
  height: number,
  depth: number,
  cornerRadius?: number,
  bevelSize?: number,
): THREE.BufferGeometry {
  const minPlan = Math.min(width, depth);
  const r = Math.min(
    cornerRadius ?? Math.min(0.18, minPlan * 0.12),
    minPlan * 0.38,
  );
  const b = Math.min(
    bevelSize ?? Math.min(0.065, Math.min(minPlan, height) * 0.12),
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
  if (cr > 0.002) shape.absarc(hw - cr, -hd + cr, cr, -Math.PI * 0.5, 0, false);
  shape.lineTo(hw, hd - cr);
  if (cr > 0.002) shape.absarc(hw - cr, hd - cr, cr, 0, Math.PI * 0.5, false);
  shape.lineTo(-hw + cr, hd);
  if (cr > 0.002) shape.absarc(-hw + cr, hd - cr, cr, Math.PI * 0.5, Math.PI, false);
  shape.lineTo(-hw, -hd + cr);
  if (cr > 0.002) shape.absarc(-hw + cr, -hd + cr, cr, Math.PI, Math.PI * 1.5, false);
  shape.closePath();

  const geo = new THREE.ExtrudeGeometry(shape, {
    depth: effH,
    bevelEnabled: b > 0.002,
    bevelThickness: b,
    bevelSize: b,
    bevelSegments: 5,
    curveSegments: cr > 0.02 ? 8 : 5,
  });

  geo.rotateX(-Math.PI * 0.5);
  geo.translate(0, -effH * 0.5, 0);
  normalizeKonohaUVs(geo, 0.26);
  return geo;
}

export function createBeveledKonohaBlockMesh(
  width: number,
  height: number,
  depth: number,
  mat: THREE.Material,
  palette: KonohaMaterialPalette,
  opts: KonohaMeshOpts & {
    cornerRadius?: number;
    bevel?: number;
    bevelSize?: number;
    skipArchTrim?: boolean;
  } = {},
): THREE.Mesh {
  const bevel = opts.bevel ?? opts.bevelSize;
  const geo = createBeveledKonohaBlockGeo(width, height, depth, opts.cornerRadius, bevel);
  const mesh = makeKonohaMesh(geo, mat, palette, {
    ...opts,
    subtleEdges: opts.subtleEdges ?? true,
    edgeAngle: opts.edgeAngle ?? 54,
  });

  if (!opts.skipArchTrim) {
    // 1. Automatic 3D Timber-Framed Architectural Shoji Window Bay (outer cedar frame + top lintel + bottom sill)
    if (mat === palette.shojiWindow && depth < 0.8 && width >= 0.6 && height >= 0.3) {
      const frameT = Math.min(0.09, Math.min(width, height) * 0.1);
      const frameD = depth + 0.05;
      for (const sx of [-1, 1]) {
        const sideStile = makeKonohaMesh(
          createBeveledKonohaBlockGeo(frameT, height + frameT * 1.4, frameD, 0.015, 0.01),
          palette.woodTimber,
          palette,
          { noEdges: true },
        );
        sideStile.position.set(sx * (width * 0.5 + frameT * 0.35), 0, 0);
        mesh.add(sideStile);
      }

      const topLintel = makeKonohaMesh(
        createBeveledKonohaBlockGeo(
          width + frameT * 3.0,
          frameT * 1.25,
          frameD + 0.07,
          0.02,
          0.012,
        ),
        palette.woodTimber,
        palette,
        { subtleEdges: true, edgeAngle: 54 },
      );
      topLintel.position.set(0, height * 0.5 + frameT * 0.45, 0.02);
      mesh.add(topLintel);

      const bottomSill = makeKonohaMesh(
        createBeveledKonohaBlockGeo(
          width + frameT * 2.6,
          frameT * 1.1,
          frameD + 0.05,
          0.02,
          0.012,
        ),
        palette.woodTimber,
        palette,
        { noEdges: true },
      );
      bottomSill.position.set(0, -height * 0.5 - frameT * 0.4, 0.015);
      mesh.add(bottomSill);
    }

    // 2. Automatic Half-Timbered Konoha Corner Pillars (Hashira), Iron Kanagu Shoes & Base/Cornice Trim
    const isWallMat =
      mat === palette.plasterWall || mat === palette.vermilionWall || mat === palette.orangeWall;
    if (isWallMat && width >= 1.75 && height >= 1.35 && depth >= 1.35) {
      const postSize = Math.min(0.24, Math.max(0.13, Math.min(width, depth) * 0.06));
      const px = width * 0.5 - postSize * 0.3;
      const pz = depth * 0.5 - postSize * 0.3;
      for (const sx of [-1, 1]) {
        for (const sz of [-1, 1]) {
          const cornerPost = makeKonohaMesh(
            createBeveledKonohaBlockGeo(postSize, height * 0.985, postSize, 0.032, 0.018),
            palette.woodTimber,
            palette,
            { noEdges: true },
          );
          cornerPost.position.set(sx * px, 0, sz * pz);
          mesh.add(cornerPost);

          // Machined dark-iron corner bracket shoes (kanagu) at base & capital of each corner post
          for (const sy of [-1, 1]) {
            const kanagu = makeKonohaMesh(
              createBeveledKonohaBlockGeo(
                postSize * 1.14,
                Math.min(0.22, height * 0.1),
                postSize * 1.14,
                0.025,
                0.012,
              ),
              palette.pipeIron,
              palette,
              { noEdges: true },
            );
            kanagu.position.set(sx * px, sy * (height * 0.5 - 0.14), sz * pz);
            mesh.add(kanagu);
          }
        }
      }

      // Intermediate vertical timber studs (ma-bashira) on wide facades
      if (width >= 5.4) {
        const studCount = Math.min(3, Math.floor(width / 3.2));
        for (let i = 1; i <= studCount; i++) {
          const tx = THREE.MathUtils.lerp(-px, px, i / (studCount + 1));
          for (const sz of [-1, 1]) {
            const stud = makeKonohaMesh(
              createBeveledKonohaBlockGeo(postSize * 0.72, height * 0.96, postSize * 0.55, 0.02, 0.012),
              palette.woodTimber,
              palette,
              { noEdges: true },
            );
            stud.position.set(tx, 0, sz * (depth * 0.5 - postSize * 0.16));
            mesh.add(stud);
          }
        }
      }

      // Horizontal mid-wall timber tie-beam (nageshi) on tall stories
      if (height >= 3.5) {
        const midTie = makeKonohaMesh(
          createBeveledKonohaBlockGeo(width + 0.07, 0.14, depth + 0.07, 0.12, 0.018),
          palette.woodTimber,
          palette,
          { noEdges: true },
        );
        midTie.position.y = 0.08;
        mesh.add(midTie);
      }

      // Sculpted stone dado base band & upper timber wall-plate beam
      const baseSkirt = makeKonohaMesh(
        createBeveledKonohaBlockGeo(width + 0.09, 0.24, depth + 0.09, 0.14, 0.025),
        palette.stoneDark,
        palette,
        { noEdges: true },
      );
      baseSkirt.position.y = -height * 0.5 + 0.12;
      mesh.add(baseSkirt);

      const topPlate = makeKonohaMesh(
        createBeveledKonohaBlockGeo(width + 0.1, 0.18, depth + 0.1, 0.14, 0.02),
        palette.woodTimber,
        palette,
        { noEdges: true },
      );
      topPlate.position.y = height * 0.5 - 0.1;
      mesh.add(topPlate);
    }

    // 2b. Automatic 3D Stone Quoin Corner Pilasters, Battered Plinth Molding & Overhanging Coping Cornice on tall stone piers/walls!
    const isStoneMasonry = mat === palette.stoneDark || mat === palette.hokageRock;
    if (isStoneMasonry && width >= 1.2 && height >= 2.2 && depth >= 1.2) {
      const quoinSize = Math.min(0.28, Math.max(0.14, Math.min(width, depth) * 0.11));
      const qx = width * 0.5 - quoinSize * 0.32;
      const qz = depth * 0.5 - quoinSize * 0.32;
      for (const sx of [-1, 1]) {
        for (const sz of [-1, 1]) {
          const quoinCol = makeKonohaMesh(
            createBeveledKonohaBlockGeo(quoinSize, height * 0.96, quoinSize, 0.04, 0.022),
            palette.stoneLight,
            palette,
            { noEdges: true },
          );
          quoinCol.position.set(sx * qx, 0, sz * qz);
          mesh.add(quoinCol);
        }
      }

      const plinthBand = makeKonohaMesh(
        createBeveledKonohaBlockGeo(width + 0.14, Math.min(0.38, height * 0.14), depth + 0.14, 0.14, 0.035),
        palette.stoneDark,
        palette,
        { noEdges: true },
      );
      plinthBand.position.y = -height * 0.5 + Math.min(0.19, height * 0.07);
      mesh.add(plinthBand);

      const copingCap = makeKonohaMesh(
        createBeveledKonohaBlockGeo(width + 0.14, Math.min(0.26, height * 0.1), depth + 0.14, 0.14, 0.03),
        palette.stoneLight,
        palette,
        { noEdges: true },
      );
      copingCap.position.y = height * 0.5 - Math.min(0.13, height * 0.05);
      mesh.add(copingCap);
    }

    // 3. Automatic 3D Eave Fascia, Dark-Slate Drip Lip & Underside Rafters (taruki) on slanted veranda/shop awnings!
    const isRoofMat =
      mat === palette.vermilionRoof ||
      mat === palette.blueRoof ||
      mat === palette.greenRoof ||
      mat === palette.slateRoof;
    if (isRoofMat && height <= 0.32 && width >= 2.0 && depth >= 1.1) {
      const fascia = makeKonohaMesh(
        createBeveledKonohaBlockGeo(width + 0.08, height * 0.72, depth + 0.08, 0.06, 0.018),
        palette.woodTimber,
        palette,
        { noEdges: true },
      );
      fascia.position.y = -height * 0.22;
      mesh.add(fascia);

      const drip = makeKonohaMesh(
        createBeveledKonohaBlockGeo(width + 0.12, 0.055, depth + 0.12, 0.07, 0.015),
        palette.stoneDark,
        palette,
        { noEdges: true },
      );
      drip.position.y = -height * 0.02;
      mesh.add(drip);

      const rCount = Math.max(3, Math.min(8, Math.round(width / 1.15)));
      for (let i = 0; i < rCount; i++) {
        const rx = THREE.MathUtils.lerp(-width * 0.43, width * 0.43, i / (rCount - 1));
        const rafter = makeKonohaMesh(
          createBeveledKonohaBlockGeo(0.085, 0.07, depth + 0.14, 0.015, 0.01),
          palette.woodTimber,
          palette,
          { noEdges: true },
        );
        rafter.position.set(rx, -height * 0.45, 0);
        mesh.add(rafter);
      }
    }
  }

  return mesh;
}

/**
 * AAA Lathe-beveled cylindrical drum centered vertically at y = 0 (-height/2 .. +height/2)
 * with smooth chamfered shoulders and subtle organic architectural entasis.
 */
export function createBeveledKonohaDrumGeo(
  topRadius: number,
  bottomRadius: number,
  height: number,
  radialSegments = 32,
  bevel?: number,
  entasis = 0.018,
): THREE.BufferGeometry {
  const minR = Math.min(topRadius, bottomRadius);
  const b = Math.min(
    bevel ?? Math.min(0.085, minR * 0.11, height * 0.12),
    height * 0.24,
    minR * 0.35,
  );
  const halfH = height * 0.5;
  const midR = THREE.MathUtils.lerp(bottomRadius, topRadius, 0.5) * (1 + entasis);

  const pts: THREE.Vector2[] = [
    new THREE.Vector2(0.001, -halfH),
    new THREE.Vector2(Math.max(0.01, bottomRadius - b * 0.72), -halfH),
    new THREE.Vector2(Math.max(0.01, bottomRadius - b * 0.18), -halfH + b * 0.34),
    new THREE.Vector2(bottomRadius, -halfH + b),
    new THREE.Vector2(THREE.MathUtils.lerp(bottomRadius, midR, 0.55), -halfH * 0.44),
    new THREE.Vector2(midR, 0),
    new THREE.Vector2(THREE.MathUtils.lerp(topRadius, midR, 0.55), halfH * 0.44),
    new THREE.Vector2(topRadius, halfH - b),
    new THREE.Vector2(Math.max(0.01, topRadius - b * 0.18), halfH - b * 0.34),
    new THREE.Vector2(Math.max(0.01, topRadius - b * 0.72), halfH),
    new THREE.Vector2(0.001, halfH),
  ];

  const segs = minR >= 1.2 ? Math.max(36, radialSegments) : Math.max(18, radialSegments);
  const geo = new THREE.LatheGeometry(pts, segs);
  geo.computeVertexNormals();
  return geo;
}

export function createBeveledKonohaDrumMesh(
  topRadius: number,
  bottomRadius: number,
  height: number,
  mat: THREE.Material,
  palette: KonohaMaterialPalette,
  opts: KonohaMeshOpts & {
    radialSegments?: number;
    bevel?: number;
    entasis?: number;
    skipArchTrim?: boolean;
  } = {},
): THREE.Mesh {
  const segs = opts.radialSegments ?? 32;
  const geo = createBeveledKonohaDrumGeo(
    topRadius,
    bottomRadius,
    height,
    segs,
    opts.bevel,
    opts.entasis,
  );
  // Suppress LatheGeometry seam/ring wireframe lines on smooth circular drums (>= 20 segments)
  const mesh = makeKonohaMesh(geo, mat, palette, {
    ...opts,
    noEdges: opts.noEdges ?? segs >= 20,
    subtleEdges: opts.subtleEdges ?? true,
    edgeAngle: opts.edgeAngle ?? 58,
  });

  const isWallMat =
    mat === palette.plasterWall || mat === palette.vermilionWall || mat === palette.orangeWall;
  const minR = Math.min(topRadius, bottomRadius);
  if (!opts.skipArchTrim && isWallMat && height >= 1.6 && minR >= 0.95) {
    const ringSegs = Math.max(32, segs);
    const baseRing = makeKonohaMesh(
      createBeveledKonohaDrumGeo(bottomRadius + 0.07, bottomRadius + 0.1, 0.26, ringSegs, 0.04, 0),
      palette.stoneDark,
      palette,
      { noEdges: true },
    );
    baseRing.position.y = -height * 0.5 + 0.13;
    mesh.add(baseRing);

    const topRing = makeKonohaMesh(
      createBeveledKonohaDrumGeo(topRadius + 0.08, topRadius + 0.06, 0.2, ringSegs, 0.03, 0),
      palette.woodTimber,
      palette,
      { noEdges: true },
    );
    topRing.position.y = height * 0.5 - 0.11;
    mesh.add(topRing);

    // Flush vertical timber pilaster ribs (hashira) around cylindrical watchtowers & rotunda tiers
    if (minR >= 1.35 && height >= 2.1) {
      const pilasterCount = minR >= 4.5 ? 14 : 8;
      const avgR = (topRadius + bottomRadius) * 0.5;
      const tiltZ = Math.atan2(bottomRadius - topRadius, height);
      for (let i = 0; i < pilasterCount; i++) {
        const a = (i / pilasterCount) * Math.PI * 2 + Math.PI / pilasterCount;
        const pilaster = makeKonohaMesh(
          createBeveledKonohaBlockGeo(0.14, height * 0.94, 0.12, 0.025, 0.015),
          palette.woodTimber,
          palette,
          { noEdges: true },
        );
        pilaster.rotation.order = 'YXZ';
        pilaster.position.set(Math.sin(a) * (avgR + 0.01), 0, Math.cos(a) * (avgR + 0.01));
        pilaster.rotation.y = a;
        pilaster.rotation.x = -tiltZ;
        mesh.add(pilaster);
      }
    }
  }

  return mesh;
}

/**
 * AAA Sculpted 3D Japanese Hipped Kawara-Tile Roof (base-aligned at y = 0) with:
 * - Stepped timber eave fascia + dark-slate tile drip lip + exposed 4-sided timber rafters (taruki)
 *   + 4 diagonal flying corner rafters (sumigi)
 * - Smoothly curved concave kawara-tile slopes with zero triangulation seam artifacts
 * - 4 curved 3-segment diagonal hip-ridge tile spines (kudarimune) & 4 upturned corner finials (onigawara)
 * - 3-layer stepped main ridge beam (oomune with white lime-plaster nudon band) crowned with twin
 *   upturned 3D shachihoko/onigawara ridge horns
 */
export function createKonohaHipRoof(
  palette: KonohaMaterialPalette,
  width: number,
  depth: number,
  height: number,
  roofMat?: THREE.Material,
  name = 'Konoha_Hip_Roof',
): THREE.Group {
  const g = new THREE.Group();
  g.name = name;
  const mat = roofMat ?? palette.vermilionRoof;

  const eaveH = Math.min(0.18, height * 0.15);
  const eaveFascia = createBeveledKonohaBlockMesh(
    width * 1.02,
    eaveH,
    depth * 1.02,
    palette.woodTimber,
    palette,
    { subtleEdges: true, cornerRadius: 0.1, bevel: 0.03, skipArchTrim: true },
  );
  eaveFascia.position.y = eaveH * 0.5;
  g.add(eaveFascia);

  // Projecting dark-slate kawara tile eave drip lip
  const dripLip = createBeveledKonohaBlockMesh(
    width * 1.048,
    0.078,
    depth * 1.048,
    palette.stoneDark,
    palette,
    { noEdges: true, cornerRadius: 0.11, bevel: 0.02, skipArchTrim: true },
  );
  dripLip.position.y = eaveH + 0.022;
  g.add(dripLip);

  // Exposed underside timber rafter tails (taruki) along both X and Z eaves + 4 diagonal corner sumigi rafters
  const rafterCountX = Math.max(4, Math.min(10, Math.round(width / 1.25)));
  for (let i = 0; i < rafterCountX; i++) {
    const t = rafterCountX === 1 ? 0.5 : i / (rafterCountX - 1);
    const rx = THREE.MathUtils.lerp(-width * 0.43, width * 0.43, t);
    const rafter = makeKonohaMesh(
      createBeveledKonohaBlockGeo(0.11, 0.085, depth * 1.045, 0.02, 0.01),
      palette.woodTimber,
      palette,
      { noEdges: true },
    );
    rafter.position.set(rx, eaveH * 0.25, 0);
    g.add(rafter);
  }
  const rafterCountZ = Math.max(3, Math.min(8, Math.round(depth / 1.35)));
  for (let i = 0; i < rafterCountZ; i++) {
    const t = rafterCountZ === 1 ? 0.5 : i / (rafterCountZ - 1);
    const rz = THREE.MathUtils.lerp(-depth * 0.42, depth * 0.42, t);
    const rafter = makeKonohaMesh(
      createBeveledKonohaBlockGeo(width * 1.045, 0.08, 0.1, 0.02, 0.01),
      palette.woodTimber,
      palette,
      { noEdges: true },
    );
    rafter.position.set(0, eaveH * 0.24, rz);
    g.add(rafter);
  }

  const mainH = Math.max(0.22, height - eaveH);
  const isWideX = width >= depth;
  const ridgeSpan = Math.max(0.45, Math.abs(width - depth) * 0.6);
  const wTop = isWideX ? ridgeSpan : 0.26;
  const dTop = isWideX ? 0.26 : ridgeSpan;

  const geo = new THREE.CylinderGeometry(1, 1, mainH, 4, 8, false);
  geo.rotateY(Math.PI * 0.25);
  const pos = geo.getAttribute('position');
  const s2 = Math.SQRT1_2;
  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i);
    const y = pos.getY(i);
    const z = pos.getZ(i);
    const t = THREE.MathUtils.clamp((y + mainH * 0.5) / mainH, 0, 1);
    // Swooping concave East-Asian roof profile
    const curve = Math.pow(t, 0.72);
    const curW = THREE.MathUtils.lerp(width * 1.035, wTop, curve);
    const curD = THREE.MathUtils.lerp(depth * 1.035, dTop, curve);
    pos.setX(i, (x / s2) * curW * 0.5);
    pos.setZ(i, (z / s2) * curD * 0.5);
  }
  normalizeKonohaUVs(geo, 0.34);

  // Use noEdges on the curved slope so non-planar quad diagonals never create diagonal wireframe creases;
  // the 3D eave fascia, 3-part curved hip spines, and stepped ridge beam provide all structural edges!
  const roofSlope = makeKonohaMesh(geo, mat, palette, {
    noEdges: true,
  });
  roofSlope.position.y = eaveH + mainH * 0.5;
  g.add(roofSlope);

  // 4 Curved 3-segment diagonal hip-ridge tile spines (kudarimune) following the exact concave roof curve
  // + diagonal flying corner rafters (sumigi) + 2-part upturned onigawara corner demon-tile finials!
  const evalHipPoint = (sx: number, sz: number, t: number): THREE.Vector3 => {
    const curve = Math.pow(t, 0.72);
    const curW = THREE.MathUtils.lerp(width * 1.035, wTop, curve);
    const curD = THREE.MathUtils.lerp(depth * 1.035, dTop, curve);
    return new THREE.Vector3(sx * curW * 0.5, eaveH + t * mainH + 0.04, sz * curD * 0.5);
  };

  for (const sx of [-1, 1]) {
    for (const sz of [-1, 1]) {
      const segSteps = 3;
      for (let s = 0; s < segSteps; s++) {
        const pA = evalHipPoint(sx, sz, s / segSteps);
        const pB = evalHipPoint(sx, sz, (s + 1) / segSteps);
        const segLen = pA.distanceTo(pB) + 0.06;
        const segMid = new THREE.Vector3().addVectors(pA, pB).multiplyScalar(0.5);
        const hipSpine = makeKonohaMesh(
          createBeveledKonohaBlockGeo(0.155, 0.135, segLen, 0.035, 0.02),
          palette.stoneDark,
          palette,
          { noEdges: true },
        );
        hipSpine.position.copy(segMid);
        hipSpine.lookAt(pB);
        g.add(hipSpine);
      }

      // Diagonal flying corner rafter (sumigi) underneath the corner eave
      const cornerAng = Math.atan2(sx * width, sz * depth);
      const sumigi = makeKonohaMesh(
        createBeveledKonohaBlockGeo(0.13, 0.095, 0.52, 0.02, 0.012),
        palette.woodTimber,
        palette,
        { noEdges: true },
      );
      sumigi.position.set(sx * width * 0.49, eaveH * 0.25, sz * depth * 0.49);
      sumigi.rotation.y = cornerAng;
      g.add(sumigi);

      // 2-part sculpted upturned corner tile finial (onigawara + sorin tail)
      const cornerCap = makeKonohaMesh(
        createBeveledKonohaBlockGeo(0.22, 0.2, 0.24, 0.05, 0.03),
        palette.stoneDark,
        palette,
        { noEdges: true },
      );
      cornerCap.position.set(sx * width * 0.52, eaveH + 0.11, sz * depth * 0.52);
      cornerCap.rotation.y = cornerAng;
      g.add(cornerCap);

      const cornerHorn = makeKonohaMesh(
        createBeveledKonohaBlockGeo(0.14, 0.22, 0.14, 0.03, 0.02),
        palette.stoneDark,
        palette,
        { noEdges: true },
      );
      cornerHorn.position.set(sx * width * 0.532, eaveH + 0.23, sz * depth * 0.532);
      cornerHorn.rotation.order = 'YXZ';
      cornerHorn.rotation.y = cornerAng;
      cornerHorn.rotation.x = -0.32;
      g.add(cornerHorn);
    }
  }

  // 3-Layer Stepped Main Ridge Beam (oomune): dark-slate base + white plaster nudon core + dark-slate cap
  const ridgeW = isWideX ? ridgeSpan + 0.38 : 0.32;
  const ridgeD = isWideX ? 0.32 : ridgeSpan + 0.38;
  const ridgeBase = createBeveledKonohaBlockMesh(
    ridgeW,
    0.13,
    ridgeD,
    palette.stoneDark,
    palette,
    { noEdges: true, cornerRadius: 0.05, bevel: 0.025, skipArchTrim: true },
  );
  ridgeBase.position.y = height - 0.05;
  g.add(ridgeBase);

  const ridgeNudon = createBeveledKonohaBlockMesh(
    isWideX ? ridgeW - 0.08 : ridgeW * 0.84,
    0.075,
    isWideX ? ridgeD * 0.84 : ridgeD - 0.08,
    palette.stoneLight,
    palette,
    { noEdges: true, cornerRadius: 0.03, bevel: 0.015, skipArchTrim: true },
  );
  ridgeNudon.position.y = height + 0.035;
  g.add(ridgeNudon);

  const ridgeCap = createBeveledKonohaBlockMesh(
    isWideX ? ridgeW + 0.06 : ridgeW * 1.06,
    0.1,
    isWideX ? ridgeD * 1.06 : ridgeD + 0.06,
    palette.stoneDark,
    palette,
    { subtleEdges: true, cornerRadius: 0.05, bevel: 0.025, skipArchTrim: true },
  );
  ridgeCap.position.y = height + 0.11;
  g.add(ridgeCap);

  // Twin sculpted 2-part upturned shachihoko/onigawara ridge horns at each end of the main ridge
  for (const s of [-1, 1]) {
    const endX = isWideX ? s * (ridgeW * 0.5 - 0.06) : 0;
    const endZ = isWideX ? 0 : s * (ridgeD * 0.5 - 0.06);
    const finBase = createBeveledKonohaBlockMesh(
      isWideX ? 0.24 : 0.38,
      0.28,
      isWideX ? 0.38 : 0.24,
      palette.stoneDark,
      palette,
      { noEdges: true, cornerRadius: 0.05, bevel: 0.03, skipArchTrim: true },
    );
    finBase.position.set(endX, height + 0.14, endZ);
    g.add(finBase);

    const finHorn = createBeveledKonohaBlockMesh(
      isWideX ? 0.16 : 0.26,
      0.26,
      isWideX ? 0.26 : 0.16,
      palette.stoneDark,
      palette,
      { noEdges: true, cornerRadius: 0.04, bevel: 0.02, skipArchTrim: true },
    );
    finHorn.position.set(
      isWideX ? endX + s * 0.05 : 0,
      height + 0.32,
      isWideX ? 0 : endZ + s * 0.05,
    );
    if (isWideX) {
      finHorn.rotation.z = -s * 0.28;
    } else {
      finHorn.rotation.x = s * 0.28;
    }
    g.add(finHorn);
  }

  return g;
}

/**
 * AAA 36-segment Lathe-turned Concave Conical Tiled Roof (base-aligned at y = 0)
 * with stepped double eave collar, 12 raised radial 3D tile ribs, and bronze sorin finial spire!
 */
export function createKonohaConicalRoof(
  palette: KonohaMaterialPalette,
  baseRadius: number,
  height: number,
  roofMat?: THREE.Material,
  opts: { withFinial?: boolean; radialSegments?: number; name?: string } = {},
): THREE.Group {
  const g = new THREE.Group();
  g.name = opts.name ?? 'Konoha_Conical_Roof';
  const mat = roofMat ?? palette.vermilionRoof;
  const segs = Math.max(36, opts.radialSegments ?? 36);

  const pts: THREE.Vector2[] = [
    new THREE.Vector2(0.01, 0),
    new THREE.Vector2(baseRadius * 0.96, 0),
    new THREE.Vector2(baseRadius * 1.04, height * 0.055),
    new THREE.Vector2(baseRadius * 0.96, height * 0.14),
    new THREE.Vector2(baseRadius * 0.78, height * 0.31),
    new THREE.Vector2(baseRadius * 0.58, height * 0.5),
    new THREE.Vector2(baseRadius * 0.38, height * 0.7),
    new THREE.Vector2(baseRadius * 0.2, height * 0.86),
    new THREE.Vector2(baseRadius * 0.08, height * 0.96),
    new THREE.Vector2(0.01, height),
  ];

  const geo = new THREE.LatheGeometry(pts, segs);
  geo.computeVertexNormals();
  // Suppress radial LatheGeometry seam wireframe lines; 3D radial ribs & eave studs provide crisp detail
  const coneMesh = makeKonohaMesh(geo, mat, palette, {
    noEdges: true,
  });
  g.add(coneMesh);

  // Double eave collar: timber soffit ring + dark-slate tile drip ring
  const collar = createBeveledKonohaDrumMesh(
    baseRadius * 0.97,
    baseRadius * 0.99,
    0.16,
    palette.woodTimber,
    palette,
    { radialSegments: segs, noEdges: true, bevel: 0.03, skipArchTrim: true },
  );
  collar.position.y = 0.04;
  g.add(collar);

  const dripRing = createBeveledKonohaDrumMesh(
    baseRadius * 1.045,
    baseRadius * 1.03,
    0.075,
    palette.stoneDark,
    palette,
    { radialSegments: segs, noEdges: true, bevel: 0.02, skipArchTrim: true },
  );
  dripRing.position.y = height * 0.055;
  g.add(dripRing);

  // 16 Radial round eave tile end-caps (marugawara) + 8 raised 3D radial kawara-tile ridge ribs
  const tileStudCount = 16;
  const studRadius = Math.max(0.045, Math.min(0.085, baseRadius * 0.022));
  const studLen = Math.max(0.18, Math.min(0.38, baseRadius * 0.095));
  for (let i = 0; i < tileStudCount; i++) {
    const a = (i / tileStudCount) * Math.PI * 2;
    const sinA = Math.sin(a);
    const cosA = Math.cos(a);
    const r = baseRadius * 1.005;
    const stud = makeKonohaMesh(
      createBeveledKonohaBlockGeo(studRadius * 2, studRadius * 1.7, studLen, 0.025, 0.015),
      palette.stoneDark,
      palette,
      { noEdges: true },
    );
    stud.rotation.order = 'YXZ';
    stud.position.set(sinA * r, height * 0.072, cosA * r);
    stud.rotation.y = a;
    stud.rotation.x = 0.35;
    g.add(stud);

    if (i % 2 === 0 && baseRadius >= 1.3) {
      const pBot = new THREE.Vector3(sinA * baseRadius * 0.94, height * 0.14, cosA * baseRadius * 0.94);
      const pTop = new THREE.Vector3(sinA * baseRadius * 0.14, height * 0.9, cosA * baseRadius * 0.14);
      const ribLen = pBot.distanceTo(pTop);
      const ribMid = new THREE.Vector3().addVectors(pBot, pTop).multiplyScalar(0.5);
      // Offset slightly inward to follow concave dip of cone
      ribMid.x *= 0.94;
      ribMid.z *= 0.94;
      ribMid.y -= height * 0.025;
      const rib = makeKonohaMesh(
        createBeveledKonohaBlockGeo(studRadius * 1.3, studRadius * 1.1, ribLen, 0.02, 0.01),
        palette.stoneDark,
        palette,
        { noEdges: true },
      );
      rib.position.copy(ribMid);
      rib.lookAt(pTop);
      g.add(rib);
    }
  }

  if (opts.withFinial !== false) {
    const lotusBase = createBeveledKonohaDrumMesh(
      Math.max(0.16, baseRadius * 0.09),
      Math.max(0.22, baseRadius * 0.12),
      0.16,
      palette.stoneDark,
      palette,
      { radialSegments: 16, noEdges: true, bevel: 0.025, skipArchTrim: true },
    );
    lotusBase.position.y = height - 0.02;
    g.add(lotusBase);

    const spikeH = Math.max(0.52, height * 0.26);
    const spike = createBeveledKonohaDrumMesh(
      0.025,
      0.085,
      spikeH,
      palette.pipeIron,
      palette,
      { radialSegments: 14, noEdges: true, bevel: 0.01, skipArchTrim: true },
    );
    spike.position.y = height + spikeH * 0.42;
    g.add(spike);

    const orb = makeKonohaMesh(
      new THREE.SphereGeometry(Math.max(0.11, baseRadius * 0.062), 14, 12),
      palette.stoneLight,
      palette,
      { noEdges: true },
    );
    orb.position.y = height + 0.08;
    g.add(orb);
  }

  return g;
}

/**
 * AAA Lathe-turned Concave Frustum / Ring Kawara-Tile Eave Skirt Roof (base-aligned at y = 0).
 * Used for the Hokage Residence Mansion's tiered circular eave skirts and the sloped tiled crown
 * surrounding its flat circular rooftop observation/battle deck!
 */
export function createKonohaConicalSkirtRoof(
  palette: KonohaMaterialPalette,
  outerRadius: number,
  innerRadius: number,
  height: number,
  roofMat?: THREE.Material,
  opts: { radialSegments?: number; studCount?: number; name?: string } = {},
): THREE.Group {
  const g = new THREE.Group();
  g.name = opts.name ?? 'Konoha_Conical_Skirt_Roof';
  const mat = roofMat ?? palette.vermilionRoof;
  const segs = Math.max(36, opts.radialSegments ?? 36);
  const rOut = Math.max(innerRadius + 0.35, outerRadius);
  const rIn = Math.max(0.2, innerRadius);

  const pts: THREE.Vector2[] = [
    new THREE.Vector2(rIn * 0.92, 0),
    new THREE.Vector2(rOut * 0.96, 0),
    new THREE.Vector2(rOut * 1.035, height * 0.14),
    new THREE.Vector2(THREE.MathUtils.lerp(rOut, rIn, 0.34), height * 0.42),
    new THREE.Vector2(THREE.MathUtils.lerp(rOut, rIn, 0.68), height * 0.72),
    new THREE.Vector2(rIn, height),
    new THREE.Vector2(rIn * 0.92, height),
  ];

  const geo = new THREE.LatheGeometry(pts, segs);
  geo.computeVertexNormals();
  // Suppress radial LatheGeometry seam wireframe lines on the smooth curved tile skirt;
  // 3D radial kawara ribs, marugawara eave caps, and eave/ridge collars provide crisp AAA detail!
  const skirtMesh = makeKonohaMesh(geo, mat, palette, {
    noEdges: true,
  });
  g.add(skirtMesh);

  // Timber soffit collar & dark-slate kawara drip lip around outer eave
  const soffit = createBeveledKonohaDrumMesh(
    rOut * 0.96,
    rOut * 0.98,
    0.15,
    palette.woodTimber,
    palette,
    { radialSegments: segs, noEdges: true, bevel: 0.03, skipArchTrim: true },
  );
  soffit.position.y = 0.04;
  g.add(soffit);

  const dripRing = createBeveledKonohaDrumMesh(
    rOut * 1.04,
    rOut * 1.025,
    0.08,
    palette.stoneDark,
    palette,
    { radialSegments: segs, noEdges: true, bevel: 0.02, skipArchTrim: true },
  );
  dripRing.position.y = height * 0.14;
  g.add(dripRing);

  // Upper dark-slate ridge collar ring where the skirt meets the upper wall or flat roof deck
  const upperRidgeRing = makeKonohaMesh(
    new THREE.TorusGeometry(rIn + 0.04, 0.09, 10, segs),
    palette.stoneDark,
    palette,
    { noEdges: true },
  );
  upperRidgeRing.rotation.x = Math.PI * 0.5;
  upperRidgeRing.position.y = height - 0.02;
  g.add(upperRidgeRing);

  // Radial round eave tile end-caps (marugawara) + 3D raised radial hip ribs + underside rafter tails
  const studCount = opts.studCount ?? 20;
  const studRadius = Math.max(0.048, Math.min(0.09, rOut * 0.018));
  const studLen = Math.max(0.22, Math.min(0.42, (rOut - rIn) * 0.28));
  for (let i = 0; i < studCount; i++) {
    const a = (i / studCount) * Math.PI * 2;
    const sinA = Math.sin(a);
    const cosA = Math.cos(a);
    const r = rOut * 1.002;
    const stud = makeKonohaMesh(
      createBeveledKonohaBlockGeo(studRadius * 2, studRadius * 1.7, studLen, 0.025, 0.015),
      palette.stoneDark,
      palette,
      { noEdges: true },
    );
    stud.rotation.order = 'YXZ';
    stud.position.set(sinA * r, height * 0.17, cosA * r);
    stud.rotation.y = a;
    stud.rotation.x = 0.34;
    g.add(stud);

    // 3D raised radial tile rib running flush along the skirt slope from outer eave to inner collar
    const pBot = new THREE.Vector3(sinA * (rOut * 0.98), height * 0.17, cosA * (rOut * 0.98));
    const pTop = new THREE.Vector3(sinA * (rIn + 0.06), height * 0.96, cosA * (rIn + 0.06));
    const ribLen = pBot.distanceTo(pTop);
    const ribMid = new THREE.Vector3().addVectors(pBot, pTop).multiplyScalar(0.5);
    const rib = makeKonohaMesh(
      createBeveledKonohaBlockGeo(studRadius * 1.25, studRadius * 1.1, ribLen, 0.02, 0.01),
      palette.stoneDark,
      palette,
      { noEdges: true },
    );
    rib.position.copy(ribMid);
    rib.lookAt(pTop);
    g.add(rib);

    // Underside timber rafter tail (taruki)
    const rafter = makeKonohaMesh(
      createBeveledKonohaBlockGeo(0.1, 0.075, 0.42, 0.015, 0.01),
      palette.woodTimber,
      palette,
      { noEdges: true },
    );
    rafter.position.set(sinA * (rOut * 0.97), 0.03, cosA * (rOut * 0.97));
    rafter.rotation.y = a;
    g.add(rafter);
  }

  return g;
}

/**
 * Circular Hokage '火' (Fire) Crest Medallion with beveled frame & mounting studs.
 */
export function createFireCrestMedallion(
  palette: KonohaMaterialPalette,
  radius = 0.95,
  name = 'Konoha_Fire_Crest',
): THREE.Group {
  const g = new THREE.Group();
  g.name = name;

  const rim = createBeveledKonohaDrumMesh(
    radius * 1.14,
    radius * 1.18,
    0.26,
    palette.stoneLight,
    palette,
    { radialSegments: 28, subtleEdges: true, bevel: 0.035 },
  );
  rim.rotation.x = Math.PI / 2;
  g.add(rim);

  const bezel = makeKonohaMesh(
    new THREE.TorusGeometry(radius * 1.05, Math.max(0.052, radius * 0.07), 10, 28),
    palette.vermilionRoof,
    palette,
    { noEdges: true },
  );
  bezel.position.z = 0.12;
  g.add(bezel);

  const face = makeKonohaMesh(
    new THREE.CircleGeometry(radius, 28),
    palette.fireCrest,
    palette,
    { noEdges: true },
  );
  face.position.z = 0.142;
  g.add(face);

  g.userData.preserveVerticalCircle = true;

  return g;
}

/**
 * Timber-framed Konoha entrance doorway with optional tiled canopy hood & noren curtains.
 */
export function createKonohaPortal(
  palette: KonohaMaterialPalette,
  width: number,
  height: number,
  depth: number,
  name = 'Konoha_Portal',
  opts: {
    withTiledHood?: boolean;
    withSteps?: boolean;
    norenMat?: THREE.Material;
  } = {},
): THREE.Group {
  const g = new THREE.Group();
  g.name = name;

  const frameT = Math.min(0.2, width * 0.15);
  // Left & right timber jambs + top lintel beam
  for (const sx of [-1, 1]) {
    const jamb = createBeveledKonohaBlockMesh(
      frameT,
      height,
      depth,
      palette.woodTimber,
      palette,
      { subtleEdges: true, cornerRadius: 0.03, bevel: 0.02 },
    );
    jamb.position.set(sx * (width * 0.5 + frameT * 0.5), height * 0.5, 0);
    g.add(jamb);
  }

  const lintel = createBeveledKonohaBlockMesh(
    width + frameT * 2.6,
    frameT * 1.15,
    depth + 0.08,
    palette.woodTimber,
    palette,
    { subtleEdges: true, cornerRadius: 0.03, bevel: 0.02 },
  );
  lintel.position.set(0, height + frameT * 0.5, 0.02);
  g.add(lintel);

  // Dark portal recess + warm shoji/timber sliding double door
  const voidBox = makeKonohaMesh(
    new THREE.BoxGeometry(width, height, Math.max(0.1, depth * 0.6)),
    palette.portalVoid,
    palette,
    { noEdges: true },
  );
  voidBox.position.set(0, height * 0.5, -depth * 0.18);
  g.add(voidBox);

  const doorPanel = createBeveledKonohaBlockMesh(
    width * 0.92,
    height * 0.94,
    0.08,
    palette.woodTimber,
    palette,
    { noEdges: true, cornerRadius: 0.02, bevel: 0.015 },
  );
  doorPanel.position.set(0, height * 0.47, depth * 0.06);
  g.add(doorPanel);

  if (opts.norenMat) {
    for (const dx of [-width * 0.28, 0, width * 0.28]) {
      const flap = createBeveledKonohaBlockMesh(
        width * 0.26,
        height * 0.34,
        0.04,
        opts.norenMat,
        palette,
        { noEdges: true, cornerRadius: 0.015, bevel: 0.008 },
      );
      flap.position.set(dx, height * 0.78, depth * 0.48);
      g.add(flap);
    }
  }

  if (opts.withTiledHood) {
    const hood = createBeveledKonohaBlockMesh(
      width + frameT * 3.4,
      0.16,
      depth + 0.52,
      palette.vermilionRoof,
      palette,
      { subtleEdges: true, cornerRadius: 0.05, bevel: 0.025 },
    );
    hood.position.set(0, height + frameT * 1.2 + 0.08, depth * 0.28);
    hood.rotation.x = 0.22;
    g.add(hood);
  }

  if (opts.withSteps) {
    for (let s = 0; s < 2; s++) {
      const step = createBeveledKonohaBlockMesh(
        width + 0.48 + s * 0.34,
        0.15,
        0.42 + s * 0.24,
        palette.stoneLight,
        palette,
        { subtleEdges: true, cornerRadius: 0.04, bevel: 0.02 },
      );
      step.position.set(0, 0.075 + (1 - s) * 0.11, depth * 0.5 + 0.2 + s * 0.2);
      g.add(step);
    }
  }

  return g;
}

/**
 * Signature Konoha Industrial Pipe Bundle (vertical dark-iron pipes with curved 90-degree
 * top elbows & mounting collars, seen on the Konoha Main Gate and street buildings!).
 */
export function createKonohaPipeCluster(
  palette: KonohaMaterialPalette,
  height: number,
  pipeRadius = 0.12,
  count = 2,
  spacing = 0.32,
): THREE.Group {
  const g = new THREE.Group();
  for (let i = 0; i < count; i++) {
    const x = (i - (count - 1) * 0.5) * spacing;
    const h = height - i * 0.18;
    const shaft = createBeveledKonohaDrumMesh(
      pipeRadius,
      pipeRadius * 1.04,
      h,
      palette.pipeIron,
      palette,
      { radialSegments: 14, noEdges: true, bevel: 0.015 },
    );
    shaft.position.set(x, h * 0.5, 0);
    g.add(shaft);

    // Curved elbow bending cleanly backward (-Z) from the flush pipe top (z = 0)
    const elbow = makeKonohaMesh(
      new THREE.TorusGeometry(pipeRadius * 1.6, pipeRadius, 10, 14, Math.PI * 0.5),
      palette.pipeIron,
      palette,
      { noEdges: true },
    );
    elbow.rotation.y = -Math.PI * 0.5;
    elbow.position.set(x, h, -pipeRadius * 1.6);
    g.add(elbow);

    // Bolted pipe flange rings
    for (const fy of [h * 0.3, h * 0.72]) {
      const flange = createBeveledKonohaDrumMesh(
        pipeRadius * 1.32,
        pipeRadius * 1.32,
        0.09,
        palette.stoneDark,
        palette,
        { radialSegments: 14, noEdges: true, bevel: 0.015 },
      );
      flange.position.set(x, fy, 0);
      g.add(flange);
    }
  }
  return g;
}

/**
 * Lush Konoha Deciduous Tree (Land of Fire forest canopy) with flared trunk & layered foliage.
 */
export function createKonohaTree(
  _palette: KonohaMaterialPalette,
  radius = 1.15,
  height = 3.8,
  seed = 11,
  isSakura = false,
): THREE.Group {
  return buildAAABroadleafTree({
    species: isSakura ? 'sakura' : 'konohaGreen',
    radius,
    height,
    seed,
    highDetail: false,
  });
}

function seededRockRng(seed: number): () => number {
  let a = (seed | 0) + 1;
  return () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export type ChiseledRockProfile =
  | 'crag'
  | 'buttress'
  | 'boulder'
  | 'archStone'
  | 'flagstone';

/**
 * Generates watertight Voronoi planar-cleaved stylized anime rock geometry
 * with flat-shaded crisp mineral facets, natural mountain taper, and tri-planar UVs.
 * Bottom rests cleanly at y = 0 and reaches exact vertical height `ry`.
 */
export function createChiseledRockGeometry(
  rx: number,
  ry: number,
  rz: number,
  seed = 17,
  profile: ChiseledRockProfile = 'crag',
  opts: { topRatio?: number; detail?: number; uvScale?: number } = {},
): THREE.BufferGeometry {
  const rng = seededRockRng(seed);
  const detail = opts.detail ?? (profile === 'flagstone' ? 1 : 2);
  const baseGeo = new THREE.IcosahedronGeometry(1, detail);
  const pos = baseGeo.getAttribute('position');

  const topRatio = THREE.MathUtils.clamp(
    opts.topRatio ?? (profile === 'crag' ? 0.62 : profile === 'buttress' ? 0.56 : 0.8),
    0.36,
    0.98,
  );

  // Build seeded cleavage planes calibrated by geological profile
  const planes: Array<{ nx: number; ny: number; nz: number; d: number }> = [];
  const planeCount = profile === 'crag' ? 14 : profile === 'flagstone' ? 8 : 11;
  for (let p = 0; p < planeCount; p++) {
    const theta = (p / planeCount) * Math.PI * 2 + rng() * 0.65;
    let elev: number;
    if (profile === 'crag' || profile === 'buttress') {
      // Crisp vertical & steep escarpment walls + occasional upper shoulder facet
      elev = p % 5 === 0 ? 0.34 + rng() * 0.24 : (rng() - 0.45) * 0.38;
    } else if (profile === 'flagstone') {
      elev = (rng() - 0.5) * 0.55;
    } else {
      elev = (rng() - 0.35) * 1.15;
    }
    const cn = new THREE.Vector3(
      Math.cos(theta) * Math.cos(elev),
      Math.sin(elev),
      Math.sin(theta) * Math.cos(elev),
    ).normalize();
    const d =
      profile === 'crag' || profile === 'buttress'
        ? 0.68 + rng() * 0.18
        : 0.72 + rng() * 0.2;
    planes.push({ nx: cn.x, ny: cn.y, nz: cn.z, d });
  }

  let minY = Infinity;
  let maxY = -Infinity;
  let maxHoriz = 0.01;

  const deformed: Array<[number, number, number]> = [];
  for (let i = 0; i < pos.count; i++) {
    let vx = pos.getX(i);
    let vy = pos.getY(i);
    let vz = pos.getZ(i);

    for (const pl of planes) {
      const dot = vx * pl.nx + vy * pl.ny + vz * pl.nz;
      if (dot > pl.d) {
        const push = (dot - pl.d) * (profile === 'flagstone' ? 0.76 : 0.94);
        vx -= pl.nx * push;
        vy -= pl.ny * push;
        vz -= pl.nz * push;
      }
    }

    if (profile === 'crag' || profile === 'buttress') {
      // Plateau-topped mountain taper: tapers up to ~0.40 vy then holds a flat terraced mesa rim!
      const tNorm = THREE.MathUtils.clamp((vy + 0.55) / 0.95, 0, 1);
      const taper = THREE.MathUtils.lerp(1.06, topRatio, Math.pow(tNorm, 0.85));
      const ang = Math.atan2(vz, vx);
      const flute =
        1.0 +
        Math.cos(ang * 5 + seed * 0.7) * 0.11 +
        Math.sin(vy * 7.5 + seed * 1.3) * 0.05;
      vx *= taper * flute;
      vz *= taper * flute;
      // Broad flat chiseled summit table
      if (vy > 0.38) vy = 0.38 + (vy - 0.38) * 0.14;
    } else if (profile === 'archStone') {
      const flare = 1.0 + Math.sin(vy * 5.0 + seed) * 0.08;
      vx *= flare;
      vz *= flare;
    } else if (profile === 'flagstone') {
      if (vy > 0.34) vy = 0.34 + (vy - 0.34) * 0.14;
      if (vy < -0.34) vy = -0.34 + (vy + 0.34) * 0.14;
    } else {
      const flare = vy < -0.15 ? 1.12 : 1.0 - Math.max(0, vy) * 0.12;
      vx *= flare;
      vz *= flare;
      if (vy > 0.54) vy = 0.54 + (vy - 0.54) * 0.36;
    }

    // Flatten bottom to rest firmly with zero floating gaps
    const groundedY = vy < -0.46 ? -0.46 + (vy + 0.46) * 0.1 : vy;
    deformed.push([vx, groundedY, vz]);
    if (groundedY < minY) minY = groundedY;
    if (groundedY > maxY) maxY = groundedY;
    const hRad = Math.hypot(vx, vz);
    if (hRad > maxHoriz) maxHoriz = hRad;
  }

  const ySpan = Math.max(0.05, maxY - minY);
  const horizScaleX = rx / Math.max(0.68, maxHoriz);
  const horizScaleZ = rz / Math.max(0.68, maxHoriz);

  for (let i = 0; i < deformed.length; i++) {
    const [dx, dy, dz] = deformed[i];
    pos.setXYZ(
      i,
      dx * horizScaleX,
      ((dy - minY) / ySpan) * ry,
      dz * horizScaleZ,
    );
  }
  pos.needsUpdate = true;

  const finalGeo = baseGeo.index ? baseGeo.toNonIndexed() : baseGeo;
  if (finalGeo !== baseGeo) baseGeo.dispose();
  normalizeKonohaUVs(finalGeo, opts.uvScale ?? 0.3);
  return finalGeo;
}

/**
 * Builds a single chiseled stylized Naruto rock mesh (arch voussoir, cave boulder, scree,
 * or cantilevered overhang slab) with flat-shaded crisp mineral facets and optional subtle ink edges.
 */
export function createChiseledRockMesh(
  palette: KonohaMaterialPalette,
  opts: {
    rx: number;
    ry: number;
    rz: number;
    seed?: number;
    profile?: ChiseledRockProfile;
    mat?: THREE.Material;
    subtleEdges?: boolean;
    noEdges?: boolean;
    edgeAngle?: number;
    detail?: number;
    topRatio?: number;
    name?: string;
  },
): THREE.Mesh {
  const geo = createChiseledRockGeometry(
    opts.rx,
    opts.ry,
    opts.rz,
    opts.seed ?? 17,
    opts.profile ?? 'boulder',
    { detail: opts.detail, topRatio: opts.topRatio },
  );
  return makeKonohaMesh(geo, opts.mat ?? palette.hokageRock, palette, {
    name: opts.name ?? 'Chiseled_Naruto_Rock',
    subtleEdges: opts.subtleEdges ?? true,
    noEdges: opts.noEdges,
    edgeAngle: opts.edgeAngle ?? 40,
  });
}

/**
 * Sculpted low-poly organic meadow sod cap tailored to hug the top crown of a cliff or ledge
 * instead of overhanging like a stiff rectangular lid. Bottom sits at y = 0.
 */
export function createFittedGrassCapMesh(
  rx: number,
  height: number,
  rz: number,
  seed: number,
  grassMat: THREE.Material,
  palette: KonohaMaterialPalette,
  name = 'Cliff_Meadow_Cap',
): THREE.Mesh {
  const geo = new THREE.IcosahedronGeometry(1, 2);
  const pos = geo.getAttribute('position');
  let minY = Infinity;
  let maxY = -Infinity;
  let maxHoriz = 0.01;
  const pts: Array<[number, number, number]> = [];

  for (let i = 0; i < pos.count; i++) {
    let vx = pos.getX(i);
    let vy = pos.getY(i);
    let vz = pos.getZ(i);
    const ang = Math.atan2(vz, vx);
    const lobe =
      1.0 +
      Math.cos(ang * 4 + seed * 0.9) * 0.08 +
      Math.sin(ang * 6 - seed * 0.4) * 0.04;
    // Slightly cupped rim that hugs the flat plateau edge tightly without protruding into thin air
    const rimFlare = vy < 0.15 ? 1.0 : 0.94 - Math.max(0, vy) * 0.12;
    vx *= lobe * rimFlare;
    vz *= lobe * rimFlare;
    if (vy > 0.24) vy = 0.24 + (vy - 0.24) * 0.16;
    if (vy < -0.32) vy = -0.32 + (vy + 0.32) * 0.12;
    pts.push([vx, vy, vz]);
    if (vy < minY) minY = vy;
    if (vy > maxY) maxY = vy;
    const hr = Math.hypot(vx, vz);
    if (hr > maxHoriz) maxHoriz = hr;
  }

  const ySpan = Math.max(0.04, maxY - minY);
  const sx = rx / Math.max(0.65, maxHoriz);
  const sz = rz / Math.max(0.65, maxHoriz);
  for (let i = 0; i < pts.length; i++) {
    const [dx, dy, dz] = pts[i];
    pos.setXYZ(i, dx * sx, ((dy - minY) / ySpan) * height, dz * sz);
  }
  pos.needsUpdate = true;

  const finalGeo = geo.index ? geo.toNonIndexed() : geo;
  if (finalGeo !== geo) geo.dispose();
  normalizeKonohaUVs(finalGeo, 0.32);

  return makeKonohaMesh(finalGeo, grassMat, palette, {
    name,
    subtleEdges: true,
    edgeAngle: 44,
  });
}

/**
 * Sculpted Naruto stylized chiseled cliff & mountain massif:
 * wide-based Voronoi planar-cut bedrock peak + interlocking stepped buttress shoulder crags +
 * chiseled foothold boulders + tightly fitted low-poly meadow terraces.
 */
export function createKonohaCliffCrag(
  palette: KonohaMaterialPalette,
  opts: {
    baseRadius: number;
    topRadius: number;
    height: number;
    radialSegs?: number;
    heightSegs?: number;
    seed?: number;
    withGrassCap?: boolean;
    rockMat?: THREE.Material;
    trimMat?: THREE.Material;
    grassMat?: THREE.Material;
    name?: string;
  },
): THREE.Group {
  const g = new THREE.Group();
  g.name = opts.name ?? 'Konoha_Cliff_Crag';

  const seed = opts.seed ?? 17;
  const rockMat = opts.rockMat ?? palette.hokageRock;
  const accentRockMat =
    opts.trimMat && opts.trimMat !== palette.stoneDark ? opts.trimMat : rockMat;
  const grassMat = opts.grassMat ?? palette.foliageBright;
  const withCap = opts.withGrassCap !== false;

  const capH = withCap ? Math.min(0.44, Math.max(0.24, opts.height * 0.055)) : 0;
  const coreH = Math.max(0.6, opts.height - capH * 0.42);
  const taperRatio = THREE.MathUtils.clamp(
    opts.topRadius / Math.max(0.35, opts.baseRadius),
    0.56,
    0.92,
  );

  // 1. Primary wide-based tapering chiseled mountain crag core
  const coreMesh = createChiseledRockMesh(palette, {
    rx: opts.baseRadius * 0.94,
    ry: coreH,
    rz: opts.baseRadius * 0.9,
    seed: seed * 13 + 5,
    profile: 'crag',
    topRatio: taperRatio,
    mat: rockMat,
    subtleEdges: true,
    edgeAngle: 36,
    detail: 2,
    name: `${g.name}_Core`,
  });
  g.add(coreMesh);

  // 2. Interlocking chiseled buttress shoulder crags stepping inward around the massif
  const ribCount = opts.baseRadius >= 2.15 ? 6 : 5;
  for (let r = 0; r < ribCount; r++) {
    const ang = (r / ribCount) * Math.PI * 2 + (seed % 11) * 0.31;
    const heightRatio = 0.44 + ((r * 3 + seed) % 5) * 0.11; // staggered terraces 0.44 .. 0.88
    const colH = Math.min(coreH * 0.92, Math.max(1.1, coreH * heightRatio));
    const colRx = opts.baseRadius * (0.44 + ((r + seed) % 3) * 0.06);
    const colRz = opts.baseRadius * (0.4 + ((r * 2 + seed) % 3) * 0.06);
    // Keep center well inside the core perimeter so buttresses weld solidly
    const dist = opts.baseRadius * (0.44 + (1 - heightRatio) * 0.16);
    const cx = Math.cos(ang) * dist;
    const cz = Math.sin(ang) * dist;

    const buttress = createChiseledRockMesh(palette, {
      rx: colRx,
      ry: colH,
      rz: colRz,
      seed: seed * 29 + r * 7 + 3,
      profile: 'buttress',
      topRatio: 0.68,
      mat: r % 3 === 1 ? accentRockMat : rockMat,
      subtleEdges: true,
      edgeAngle: 36,
      detail: 2,
      name: `${g.name}_Buttress_${r + 1}`,
    });
    const tiltLift = Math.max(colRx, colRz) * 0.08;
    buttress.position.set(cx, tiltLift, cz);
    buttress.rotation.y = -ang + ((r % 2 === 0 ? 1 : -1) * 0.24);
    buttress.rotation.z = Math.cos(ang) * 0.06;
    buttress.rotation.x = -Math.sin(ang) * 0.06;
    g.add(buttress);

    // Lush leafy moss tuft tucked snugly onto broad lower rock ledges (replaces smooth bare green saucer!)
    if (
      withCap &&
      colRx >= 0.78 &&
      colRz >= 0.72 &&
      colH >= 1.8 &&
      colH <= coreH * 0.52 &&
      r % 2 === 0
    ) {
      const shelfSpecies = grassMat === palette.foliageDeep ? 'kiriPine' : 'konohaGreen';
      const shelfTuft = buildAAAFoliageTuftCluster({
        species: shelfSpecies,
        rx: Math.min(0.68, colRx * 0.42),
        ry: 0.17,
        rz: Math.min(0.62, colRz * 0.4),
        seed: seed + r * 7 + 11,
        cardsPerPuff: 3,
        name: `${g.name}_TerraceMoss_${r + 1}`,
      });
      shelfTuft.position.set(cx * 0.88, tiltLift + colH - 0.12, cz * 0.88);
      shelfTuft.rotation.y = buttress.rotation.y;
      g.add(shelfTuft);
    }
  }

  // 3. Chiseled talus boulders & stepped rock foothills hugging the cliff base
  const talusCount = opts.baseRadius >= 2.0 ? 5 : 3;
  for (let b = 0; b < talusCount; b++) {
    const bAng = (b / talusCount) * Math.PI * 2 + (seed % 7) * 0.47 + 0.3;
    const bH = Math.min(2.1, Math.max(0.75, opts.height * (0.18 + (b % 3) * 0.055)));
    const bRx = opts.baseRadius * (0.34 + (b % 2) * 0.07);
    const bRz = opts.baseRadius * (0.3 + ((b + 1) % 2) * 0.06);
    const dist = opts.baseRadius * 0.7;
    const bx = Math.cos(bAng) * dist;
    const bz = Math.sin(bAng) * dist;

    const talusBoulder = createChiseledRockMesh(palette, {
      rx: bRx,
      ry: bH,
      rz: bRz,
      seed: seed * 41 + b * 11,
      profile: 'boulder',
      mat: b === 0 ? accentRockMat : rockMat,
      subtleEdges: true,
      edgeAngle: 38,
      detail: 1,
      name: `${g.name}_FoothillBoulder_${b + 1}`,
    });
    talusBoulder.position.set(bx, 0, bz);
    talusBoulder.rotation.y = -bAng + 0.3;
    g.add(talusBoulder);
  }

  // 4. Tightly recessed meadow turf bed crowned with staggered leafy AAA moss & grass tufts
  if (withCap) {
    const capSpecies = grassMat === palette.foliageDeep ? 'kiriPine' : 'konohaGreen';
    const summitRx = opts.baseRadius * taperRatio * 0.76;
    const summitRz = opts.baseRadius * taperRatio * 0.73;
    const summitCap = createFittedGrassCapMesh(
      summitRx,
      capH * 0.78,
      summitRz,
      seed + 71,
      grassMat,
      palette,
      `${g.name}_SummitCap`,
    );
    summitCap.position.y = coreH - capH * 0.66;
    summitCap.rotation.y = (seed % 5) * 0.35;
    g.add(summitCap);

    // Three staggered organic leafy moss & grass tufts breaking up the cliff crown rim
    const tuftRx = Math.min(0.74, opts.baseRadius * taperRatio * 0.38);
    const tuftRy = Math.min(0.2, capH * 0.54);
    for (let m = 0; m < 3; m++) {
      const mAng = (m / 3) * Math.PI * 2 + (seed % 7) * 0.41;
      const dist = opts.baseRadius * taperRatio * (0.28 + (m % 2) * 0.12);
      const mossTuft = buildAAAFoliageTuftCluster({
        species: capSpecies,
        rx: tuftRx * (0.9 + (m % 2) * 0.18),
        ry: tuftRy,
        rz: tuftRx * (0.84 + ((m + 1) % 2) * 0.16),
        seed: seed + 83 + m * 13,
        cardsPerPuff: 3,
        name: `${g.name}_SummitTuft_${m + 1}`,
      });
      mossTuft.position.set(
        Math.cos(mAng) * dist,
        coreH - capH * 0.14,
        Math.sin(mAng) * dist,
      );
      mossTuft.rotation.y = -mAng;
      g.add(mossTuft);
    }
  }

  return g;
}

/**
 * Drifting Land of Fire valley mist cluster curling around cliff bases.
 */
export function createKonohaMistCluster(
  palette: KonohaMaterialPalette,
  spanX = 12,
  spanZ = 8,
  height = 3.6,
  seed = 13,
): THREE.Group {
  const g = new THREE.Group();
  g.name = 'Konoha_Valley_Mist';
  const puffs = 5;
  for (let i = 0; i < puffs; i++) {
    const t = i / (puffs - 1) - 0.5;
    const r = height * (0.48 + ((i + seed) % 3) * 0.14);
    const puff = makeKonohaMesh(
      new THREE.DodecahedronGeometry(r, 1),
      palette.cloudMist,
      palette,
      { noEdges: true, castShadow: false, receiveShadow: false },
    );
    puff.scale.set(1.65, 0.52, 1.25);
    puff.position.set(
      t * spanX * 0.72,
      r * 0.45 + (i % 2) * 0.35,
      Math.sin(i * 1.9 + seed) * spanZ * 0.25,
    );
    g.add(puff);
  }
  return g;
}

/**
 * Red Chochin Paper Lantern / Carved Stone Lantern with warm golden glow.
 */
export function createKonohaLantern(palette: KonohaMaterialPalette, scale = 1.0): THREE.Group {
  const g = new THREE.Group();
  const cap = makeKonohaMesh(
    new THREE.ConeGeometry(0.22 * scale, 0.16 * scale, 12),
    palette.vermilionRoof,
    palette,
    { subtleEdges: true },
  );
  cap.position.y = 0.22 * scale;
  g.add(cap);

  const topRing = createBeveledKonohaDrumMesh(
    0.15 * scale,
    0.15 * scale,
    0.045 * scale,
    palette.pipeIron,
    palette,
    { radialSegments: 12, noEdges: true },
  );
  topRing.position.y = 0.15 * scale;
  g.add(topRing);

  const core = createBeveledKonohaDrumMesh(
    0.145 * scale,
    0.145 * scale,
    0.26 * scale,
    palette.lanternGlow,
    palette,
    { radialSegments: 14, subtleEdges: true, castShadow: false, bevel: 0.03 * scale },
  );
  core.position.y = 0.02 * scale;
  g.add(core);

  const base = createBeveledKonohaDrumMesh(
    0.15 * scale,
    0.17 * scale,
    0.08 * scale,
    palette.pipeIron,
    palette,
    { radialSegments: 12, noEdges: true, bevel: 0.015 * scale },
  );
  base.position.y = -0.13 * scale;
  g.add(base);

  return g;
}

/**
 * Vertical Konoha Street / Landmark Banner with crossbar & iron end-caps.
 */
export function createKonohaBanner(
  palette: KonohaMaterialPalette,
  width = 0.62,
  height = 2.1,
  name = 'Konoha_Banner',
): THREE.Group {
  const g = new THREE.Group();
  g.name = name;

  const bar = makeKonohaMesh(
    new THREE.CylinderGeometry(0.035, 0.035, width + 0.22, 10),
    palette.pipeIron,
    palette,
    { noEdges: true },
  );
  bar.rotation.z = Math.PI / 2;
  bar.position.y = height * 0.5;
  g.add(bar);

  const cloth = makeKonohaMesh(
    new THREE.PlaneGeometry(width, height),
    palette.konohaBanner,
    palette,
    { noEdges: true, castShadow: false },
  );
  g.add(cloth);

  return g;
}

/**
 * Framed Konoha Commercial Shop Signboard with beveled timber frame & corner iron plates.
 */
export function createKonohaSignboard(
  palette: KonohaMaterialPalette,
  faceMat: THREE.Material,
  width = 2.3,
  height = 0.88,
  name = 'Konoha_Signboard',
): THREE.Group {
  const g = new THREE.Group();
  g.name = name;

  const frame = createBeveledKonohaBlockMesh(
    width + 0.18,
    height + 0.18,
    0.15,
    palette.woodTimber,
    palette,
    { subtleEdges: true, cornerRadius: 0.05, bevel: 0.025 },
  );
  g.add(frame);

  for (const sx of [-1, 1]) {
    for (const sy of [-1, 1]) {
      const plate = makeKonohaMesh(
        new THREE.BoxGeometry(0.14, 0.14, 0.165),
        palette.pipeIron,
        palette,
        { noEdges: true },
      );
      plate.position.set(sx * (width * 0.5 + 0.03), sy * (height * 0.5 + 0.03), 0);
      g.add(plate);
    }
  }

  const face = makeKonohaMesh(
    new THREE.PlaneGeometry(width, height),
    faceMat,
    palette,
    { noEdges: true, castShadow: false },
  );
  face.position.z = 0.082;
  g.add(face);

  return g;
}
