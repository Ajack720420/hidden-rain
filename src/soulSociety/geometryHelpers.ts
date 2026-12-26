import * as THREE from 'three';
import { SoulSocietyMaterialPalette } from './mangaMaterials';

/**
 * Adds a Mesh with crisp sumi-e ink crease Lines (EdgesGeometry) tagged so they
 * can be toggled in the viewport or optionally stripped on clean game-engine GLB export.
 */
export function makeInkedMesh(
  geometry: THREE.BufferGeometry,
  material: THREE.Material | THREE.Material[],
  palette: SoulSocietyMaterialPalette,
  options: {
    name?: string;
    edgeAngle?: number;
    subtleEdges?: boolean;
    noEdges?: boolean;
    castShadow?: boolean;
    receiveShadow?: boolean;
  } = {},
): THREE.Mesh {
  const mesh = new THREE.Mesh(geometry, material);
  if (options.name) mesh.name = options.name;
  mesh.castShadow = options.castShadow ?? true;
  mesh.receiveShadow = options.receiveShadow ?? true;

  if (!options.noEdges) {
    const edges = new THREE.EdgesGeometry(geometry, options.edgeAngle ?? 24);
    const lines = new THREE.LineSegments(
      edges,
      options.subtleEdges ? palette.inkLineSubtle : palette.inkLine,
    );
    lines.userData.isInkOutline = true;
    lines.raycast = () => {}; // Never intercept level-builder raycasts
    mesh.add(lines);
  }
  return mesh;
}

/**
 * Computes the watertight eave fascia thickness and inner ceiling inset shared by
 * curved Kawara roofs and mitered modular wall roofs so adjacent segments align seamlessly.
 */
function getKawaraEaveMetrics(
  baseW: number,
  baseD: number,
  height: number,
  openEnds?: { negX?: boolean; posX?: boolean },
) {
  const eaveThick = Math.min(0.12, Math.max(0.06, height * 0.14));
  const hw = baseW * 0.5;
  const hd = baseD * 0.5;
  const hasOpenNegX = Boolean(openEnds?.negX);
  const hasOpenPosX = Boolean(openEnds?.posX);
  const insetX = Math.min(hw * 0.34, 0.85);
  const insetZ = Math.min(hd * 0.34, 0.85);
  const inMinX = hasOpenNegX ? -hw + Math.min(0.04, hw * 0.1) : Math.min(-0.18, -hw + insetX);
  const inMaxX = hasOpenPosX ? hw - Math.min(0.04, hw * 0.1) : Math.max(0.18, hw - insetX);
  const inHd = Math.max(0.18, hd - insetZ);
  return { eaveThick, inMinX, inMaxX, inHd };
}

/**
 * Builds a 100% watertight solid curved Japanese Kawara hipped / flared roof (sori curvature)
 * with concave swooping slopes, upturned corner eaves (hanegi), solid vertical fascia lip,
 * and a sealed curved underside soffit (nokishita) tapering smoothly down to the flat inner
 * ceiling at y = 0. Material group 0 = exterior Kawara tile & fascia; group 1 = underside soffit.
 */
export function createCurvedJapaneseRoof(
  baseW: number,
  baseD: number,
  ridgeW: number,
  ridgeD: number,
  height: number,
  eaveFlare = 0.24,
  openEnds?: { negX?: boolean; posX?: boolean },
): THREE.BufferGeometry {
  const rings = 5; // vertical profile slices for concave sori swoop
  const cols = 4;
  const positions: number[] = [];
  const uvs: number[] = [];
  const indices: number[] = [];

  const { eaveThick, inMinX, inMaxX, inHd } = getKawaraEaveMetrics(baseW, baseD, height, openEnds);
  const rise = Math.max(0.05, height - eaveThick);

  const ringProfile = (t: number) => {
    const soriY = eaveThick + Math.pow(t, 1.48) * rise;
    const hw = THREE.MathUtils.lerp(baseW * 0.5, ridgeW * 0.5, Math.pow(t, 0.84));
    const hd = THREE.MathUtils.lerp(baseD * 0.5, ridgeD * 0.5, Math.pow(t, 0.84));
    return { y: soriY, hw, hd };
  };

  const sideDirs: Array<[number, number, number, number]> = [
    [-1, 1, 1, 1], // Front (+Z)
    [1, 1, 1, -1], // Right (+X)
    [1, -1, -1, -1], // Back (-Z)
    [-1, -1, -1, 1], // Left (-X)
  ];

  const hasOpenNegX = Boolean(openEnds?.negX);
  const hasOpenPosX = Boolean(openEnds?.posX);

  const cornerKickAt = (u: number, t: number, sx: number): number => {
    const edgeDist = Math.abs(u - 0.5) * 2;
    let openFade = 1.0;
    if (hasOpenNegX && sx < 0) openFade = Math.min(openFade, 1 + sx);
    if (hasOpenPosX && sx > 0) openFade = Math.min(openFade, 1 - sx);
    return edgeDist * edgeDist * (1 - t) * (1 - t) * (eaveFlare * 1.05) * Math.max(0, openFade);
  };

  const innerCornerAt = (sx: number, sz: number): [number, number] => [
    sx < 0 ? inMinX : inMaxX,
    sz * inHd,
  ];

  const bot = ringProfile(0);
  const top = ringProfile(1);
  let vOffset = 0;

  // 1. Four concave upper Kawara roof slopes (material group 0)
  for (let side = 0; side < 4; side++) {
    const [sx0, sz0, sx1, sz1] = sideDirs[side];
    const spanLen = side % 2 === 0 ? baseW : baseD;
    for (let r = 0; r <= rings; r++) {
      const t = r / rings;
      const prof = ringProfile(t);
      for (let c = 0; c <= cols; c++) {
        const u = c / cols;
        const sx = THREE.MathUtils.lerp(sx0, sx1, u);
        const sz = THREE.MathUtils.lerp(sz0, sz1, u);
        const x = sx * prof.hw;
        const z = sz * prof.hd;
        const kick = cornerKickAt(u, t, sx);
        positions.push(x, prof.y + kick, z);
        uvs.push(u * (spanLen / 3.2), t * (height / 1.4 + 1.0));
      }
    }

    const stride = cols + 1;
    for (let r = 0; r < rings; r++) {
      for (let c = 0; c < cols; c++) {
        const a = vOffset + r * stride + c;
        const b = a + 1;
        const d = a + stride;
        const e = d + 1;
        indices.push(a, b, e, a, e, d);
      }
    }
    vOffset += (rings + 1) * stride;
  }

  // 2. Top flat ridge plateau cap sharing exact top-edge subdivisions (zero T-junctions!)
  const topCenterIdx = vOffset;
  positions.push(0, top.y, 0);
  uvs.push(0.5, 0.5);
  vOffset += 1;

  for (let side = 0; side < 4; side++) {
    const [sx0, sz0, sx1, sz1] = sideDirs[side];
    const edgeStart = vOffset;
    for (let c = 0; c <= cols; c++) {
      const u = c / cols;
      const sx = THREE.MathUtils.lerp(sx0, sx1, u);
      const sz = THREE.MathUtils.lerp(sz0, sz1, u);
      positions.push(sx * top.hw, top.y, sz * top.hd);
      uvs.push(0.5 + sx * 0.5, 0.5 + sz * 0.5);
    }
    for (let c = 0; c < cols; c++) {
      // CCW from +Y -> strictly upward normal
      indices.push(topCenterIdx, edgeStart + c, edgeStart + c + 1);
    }
    vOffset += cols + 1;
  }

  // 3. Curved solid outer eave fascia lip dropping eaveThick below the flared eave rim (group 0)
  for (let side = 0; side < 4; side++) {
    const [sx0, sz0, sx1, sz1] = sideDirs[side];
    const spanLen = side % 2 === 0 ? baseW : baseD;
    const fStart = vOffset;
    for (let c = 0; c <= cols; c++) {
      const u = c / cols;
      const sx = THREE.MathUtils.lerp(sx0, sx1, u);
      const sz = THREE.MathUtils.lerp(sz0, sz1, u);
      const x = sx * bot.hw;
      const z = sz * bot.hd;
      const kick = cornerKickAt(u, 0, sx);
      // Lower eave rim vertex (index 2*c), upper eave rim vertex (index 2*c + 1)
      positions.push(x, kick, z);
      uvs.push(u * (spanLen / 3.2), 0);
      positions.push(x, eaveThick + kick, z);
      uvs.push(u * (spanLen / 3.2), 0.14);
    }
    for (let c = 0; c < cols; c++) {
      const b0 = fStart + c * 2;
      const t0 = b0 + 1;
      const b1 = b0 + 2;
      const t1 = b0 + 3;
      indices.push(b0, b1, t1, b0, t1, t0);
    }
    vOffset += (cols + 1) * 2;
  }

  const exteriorIndexCount = indices.length;

  // 4. Sealed curved underside eave soffit (nokishita) lofting smoothly from flared outer fascia
  // bottom down to the horizontal inner soffit beam line at y = 0 (material group 1)
  for (let side = 0; side < 4; side++) {
    const [sx0, sz0, sx1, sz1] = sideDirs[side];
    const [ix0, iz0] = innerCornerAt(sx0, sz0);
    const [ix1, iz1] = innerCornerAt(sx1, sz1);
    const spanLen = side % 2 === 0 ? baseW : baseD;
    const sStart = vOffset;
    for (let c = 0; c <= cols; c++) {
      const u = c / cols;
      const sx = THREE.MathUtils.lerp(sx0, sx1, u);
      const sz = THREE.MathUtils.lerp(sz0, sz1, u);
      const ox = sx * bot.hw;
      const oz = sz * bot.hd;
      const kick = cornerKickAt(u, 0, sx);
      const ix = THREE.MathUtils.lerp(ix0, ix1, u);
      const iz = THREE.MathUtils.lerp(iz0, iz1, u);
      // Outer lower rim (index 2*c), inner soffit ceiling rim (index 2*c + 1)
      positions.push(ox, kick, oz);
      uvs.push(u * (spanLen / 2.2), 0);
      positions.push(ix, 0, iz);
      uvs.push(u * (spanLen / 2.2), 0.65);
    }
    for (let c = 0; c < cols; c++) {
      const o0 = sStart + c * 2;
      const i0 = o0 + 1;
      const o1 = o0 + 2;
      const i1 = o0 + 3;
      // Outward/downward normal facing viewers below the eaves
      indices.push(o0, i0, i1, o0, i1, o1);
    }
    vOffset += (cols + 1) * 2;
  }

  // 5. Flat inner soffit ceiling cap at y = 0 sharing exact inner-rim subdivisions (group 1)
  const inCenterX = (inMinX + inMaxX) * 0.5;
  const botCenterIdx = vOffset;
  positions.push(inCenterX, 0, 0);
  uvs.push(0.5, 0.5);
  vOffset += 1;

  for (let side = 0; side < 4; side++) {
    const [sx0, sz0, sx1, sz1] = sideDirs[side];
    const [ix0, iz0] = innerCornerAt(sx0, sz0);
    const [ix1, iz1] = innerCornerAt(sx1, sz1);
    const rimStart = vOffset;
    for (let c = 0; c <= cols; c++) {
      const u = c / cols;
      const ix = THREE.MathUtils.lerp(ix0, ix1, u);
      const iz = THREE.MathUtils.lerp(iz0, iz1, u);
      positions.push(ix, 0, iz);
      uvs.push(0.5 + ix / Math.max(0.5, baseW), 0.5 + iz / Math.max(0.5, baseD));
    }
    for (let c = 0; c < cols; c++) {
      // CW from +Y = CCW from -Y -> strictly downward normal
      indices.push(botCenterIdx, rimStart + c + 1, rimStart + c);
    }
    vOffset += cols + 1;
  }

  const soffitIndexCount = indices.length - exteriorIndexCount;

  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  geo.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
  geo.setIndex(indices);
  geo.addGroup(0, exteriorIndexCount, 0);
  geo.addGroup(exteriorIndexCount, soffitIndexCount, 1);
  geo.computeVertexNormals();
  return geo;
}

/**
 * Builds a complete Japanese Kawara Roof Assembly (watertight curved tile body + curved dark cedar
 * underside soffit + heavy ridge beam + Onigawara ornamental end-caps + seated timber rafters).
 * Automatically supports both E–W ridges (`ridgeW >= ridgeD`) and N–S ridges (`ridgeD > ridgeW`),
 * plus `openEnds` for flush modular wall segments with zero protruding endcaps.
 */
export function createRoofAssembly(
  palette: SoulSocietyMaterialPalette,
  opts: {
    baseW: number;
    baseD: number;
    ridgeW: number;
    ridgeD: number;
    height: number;
    eaveFlare?: number;
    withGableInfill?: boolean;
    withGoldFinials?: boolean;
    isSkirt?: boolean;
    openEnds?: { negX?: boolean; posX?: boolean };
    roofMat?: THREE.Material;
    ridgeMat?: THREE.Material;
    name?: string;
  },
): THREE.Group {
  const group = new THREE.Group();
  group.name = opts.name ?? 'Kawara_Roof_Assembly';

  const flare = opts.eaveFlare ?? 0.24;
  const roofGeo = createCurvedJapaneseRoof(
    opts.baseW,
    opts.baseD,
    opts.ridgeW,
    opts.ridgeD,
    opts.height,
    flare,
    opts.openEnds,
  );
  const activeRoofMat = opts.roofMat ?? palette.roofTile;
  const activeRidgeMat = opts.ridgeMat ?? palette.roofRidge;
  const roofMesh = makeInkedMesh(roofGeo, [activeRoofMat, palette.woodDark], palette, {
    name: 'Kawara_Roof_Slope',
    edgeAngle: 28,
  });
  group.add(roofMesh);

  const nsRidge = opts.ridgeD > opts.ridgeW + 0.25;
  const openNegX = Boolean(opts.openEnds?.negX);
  const openPosX = Boolean(opts.openEnds?.posX);
  const isRusticThatch = activeRoofMat === palette.rukongaiThatch;
  const capMat = opts.withGoldFinials
    ? palette.metalGold
    : isRusticThatch
      ? activeRidgeMat
      : palette.roofRidge;
  const mortarMat = isRusticThatch ? palette.woodWarm : palette.plaster;

  // Main ridge beam & ornamental finials only on crowning roofs (not intermediate skirts)
  if (!opts.isSkirt) {
    if (nsRidge) {
      const ridgeLen = Math.max(opts.ridgeD, 0.55) + 0.22;
      const ridgeThick = Math.max(opts.ridgeW, 0.28) + 0.12;
      const ridgeBeam = makeInkedMesh(
        new THREE.BoxGeometry(ridgeThick, 0.24, ridgeLen),
        activeRidgeMat,
        palette,
        { name: 'Roof_Main_Ridge' },
      );
      ridgeBeam.position.y = opts.height + 0.19;
      group.add(ridgeBeam);

      const ridgeMortar = makeInkedMesh(
        new THREE.BoxGeometry(ridgeThick + 0.04, 0.1, ridgeLen - 0.1),
        mortarMat,
        palette,
        { name: 'Roof_Ridge_Plaster', subtleEdges: true },
      );
      ridgeMortar.position.y = opts.height + 0.02;
      group.add(ridgeMortar);

      for (const sign of [-1, 1]) {
        const endCap = makeInkedMesh(
          new THREE.BoxGeometry(ridgeThick + 0.16, isRusticThatch ? 0.42 : 0.54, 0.24),
          capMat,
          palette,
          { name: isRusticThatch ? 'Kayabuki_Ridge_EndCap' : 'Onigawara_EndCap' },
        );
        endCap.position.set(0, opts.height + (isRusticThatch ? 0.18 : 0.24), sign * (ridgeLen * 0.5 + 0.04));
        group.add(endCap);

        if (!isRusticThatch) {
          const saddle = makeInkedMesh(
            new THREE.BoxGeometry(ridgeThick + 0.08, 0.1, 0.3),
            capMat,
            palette,
            { subtleEdges: true },
          );
          saddle.position.set(0, opts.height + 0.5, sign * (ridgeLen * 0.5 + 0.04));
          group.add(saddle);

          const horn = makeInkedMesh(
            new THREE.ConeGeometry(0.12, 0.42, 4),
            capMat,
            palette,
            { name: 'Ridge_Finial_Horn' },
          );
          horn.position.set(0, opts.height + 0.68, sign * (ridgeLen * 0.5 + 0.08));
          horn.rotation.x = sign * 0.22;
          group.add(horn);
        }
      }
    } else {
      const negExt = openNegX ? 0 : 0.11;
      const posExt = openPosX ? 0 : 0.11;
      const baseRidgeLen = Math.max(opts.ridgeW, 0.55);
      const ridgeLen = baseRidgeLen + negExt + posExt;
      const ridgeOffsetX = (posExt - negExt) * 0.5;
      const ridgeThick = Math.max(opts.ridgeD, 0.26) + 0.12;

      const ridgeBeam = makeInkedMesh(
        new THREE.BoxGeometry(ridgeLen, 0.24, ridgeThick),
        activeRidgeMat,
        palette,
        { name: 'Roof_Main_Ridge' },
      );
      ridgeBeam.position.set(ridgeOffsetX, opts.height + 0.19, 0);
      group.add(ridgeBeam);

      const mortarLen = openNegX || openPosX ? ridgeLen : ridgeLen - 0.1;
      const ridgeMortar = makeInkedMesh(
        new THREE.BoxGeometry(mortarLen, 0.1, ridgeThick + 0.04),
        mortarMat,
        palette,
        { name: 'Roof_Ridge_Plaster', subtleEdges: true },
      );
      ridgeMortar.position.set(ridgeOffsetX, opts.height + 0.02, 0);
      group.add(ridgeMortar);

      if (opts.ridgeW > 0.6) {
        for (const sign of [-1, 1]) {
          if (sign < 0 && openNegX) continue;
          if (sign > 0 && openPosX) continue;

          const endX = ridgeOffsetX + sign * (ridgeLen * 0.5 + 0.04);
          const endCap = makeInkedMesh(
            new THREE.BoxGeometry(0.24, isRusticThatch ? 0.42 : 0.54, ridgeThick + 0.16),
            capMat,
            palette,
            { name: isRusticThatch ? 'Kayabuki_Ridge_EndCap' : 'Onigawara_EndCap' },
          );
          endCap.position.set(endX, opts.height + (isRusticThatch ? 0.18 : 0.24), 0);
          group.add(endCap);

          if (!isRusticThatch) {
            const saddle = makeInkedMesh(
              new THREE.BoxGeometry(0.3, 0.1, ridgeThick + 0.08),
              capMat,
              palette,
              { subtleEdges: true },
            );
            saddle.position.set(endX, opts.height + 0.5, 0);
            group.add(saddle);

            const horn = makeInkedMesh(
              new THREE.ConeGeometry(0.12, 0.42, 4),
              capMat,
              palette,
              { name: 'Ridge_Finial_Horn' },
            );
            horn.position.set(endX + sign * 0.04, opts.height + 0.68, 0);
            horn.rotation.z = -sign * 0.22;
            group.add(horn);
          }
        }
      } else {
        // Pyramidal roof lotus finial (Hōju)
        const baseCap = makeInkedMesh(
          new THREE.CylinderGeometry(0.26, 0.38, 0.28, 8),
          capMat,
          palette,
        );
        baseCap.position.y = opts.height + 0.36;
        group.add(baseCap);

        const orb = makeInkedMesh(
          new THREE.SphereGeometry(0.18, 10, 8),
          opts.withGoldFinials ? palette.metalGold : palette.roofRidge,
          palette,
          { subtleEdges: true },
        );
        orb.position.y = opts.height + 0.62;
        group.add(orb);
      }
    }
  }

  // Underside dark timber eave trim frame + exposed rafter tails (Taruki)
  // Sized strictly inside the sealed flat inner soffit ceiling so no flat sticks poke out
  // underneath upturned curved corner eaves!
  const { inMinX, inMaxX, inHd } = getKawaraEaveMetrics(
    opts.baseW,
    opts.baseD,
    opts.height,
    opts.openEnds,
  );
  const trimW = Math.max(0.42, inMaxX - inMinX - 0.08);
  const trimD = Math.max(0.42, inHd * 2 - 0.08);
  const trimOffsetX = (inMinX + inMaxX) * 0.5;
  const soffitFrame = makeInkedMesh(
    new THREE.BoxGeometry(trimW, 0.1, trimD),
    palette.woodDark,
    palette,
    { name: 'Eave_Soffit_Beam', subtleEdges: true },
  );
  soffitFrame.position.set(trimOffsetX, 0.01, 0);
  group.add(soffitFrame);

  // Dark timber kumimono / masugumi corner bracket corbels under major overhanging roofs
  if (!opts.isSkirt && !openNegX && !openPosX && opts.baseW >= 4.0 && opts.baseD >= 4.0) {
    const corbelGeo = new THREE.BoxGeometry(0.28, 0.14, 0.28);
    for (const sx of [-1, 1]) {
      for (const sz of [-1, 1]) {
        const corbel = makeInkedMesh(corbelGeo, palette.woodDark, palette, {
          name: 'Eave_Kumimono_Bracket',
          subtleEdges: true,
        });
        corbel.position.set(sx * (trimW * 0.45), -0.02, sz * (trimD * 0.45));
        group.add(corbel);
      }
    }
  }

  // Exposed rafter ribs tucked flush beneath the sealed inner soffit ceiling
  if (nsRidge) {
    const rafterCount = Math.max(3, Math.floor(trimD / 1.05));
    const rafterGeo = new THREE.BoxGeometry(Math.max(0.36, trimW - 0.06), 0.07, 0.08);
    for (let i = 0; i < rafterCount; i++) {
      const t = rafterCount === 1 ? 0.5 : i / (rafterCount - 1);
      const rz = THREE.MathUtils.lerp(-trimD * 0.44, trimD * 0.44, t);
      const rafter = makeInkedMesh(rafterGeo, palette.woodDark, palette, {
        noEdges: true,
        castShadow: false,
      });
      rafter.position.set(trimOffsetX, -0.02, rz);
      group.add(rafter);
    }
  } else {
    const rafterCount = Math.max(3, Math.floor(trimW / 1.05));
    const rafterGeo = new THREE.BoxGeometry(0.08, 0.07, Math.max(0.36, trimD - 0.06));
    for (let i = 0; i < rafterCount; i++) {
      const t = rafterCount === 1 ? 0.5 : i / (rafterCount - 1);
      const rx = THREE.MathUtils.lerp(-trimW * 0.44, trimW * 0.44, t) + trimOffsetX;
      const rafter = makeInkedMesh(rafterGeo, palette.woodDark, palette, {
        noEdges: true,
        castShadow: false,
      });
      rafter.position.set(rx, -0.02, 0);
      group.add(rafter);
    }
  }

  // Clean Irimoya gable timber bargeboards at ridge ends
  if (opts.withGableInfill && !opts.isSkirt) {
    if (nsRidge && opts.ridgeD > 1.2) {
      for (const sign of [-1, 1]) {
        const gableMedallion = makeInkedMesh(
          new THREE.BoxGeometry(0.68, 0.44, 0.18),
          palette.woodDark,
          palette,
          { name: 'Irimoya_Gable_Bargeboard' },
        );
        gableMedallion.position.set(0, opts.height - 0.16, sign * (opts.ridgeD * 0.5 + 0.02));
        group.add(gableMedallion);
      }
    } else if (!nsRidge && opts.ridgeW > 1.2 && !openNegX && !openPosX) {
      for (const sign of [-1, 1]) {
        const gableMedallion = makeInkedMesh(
          new THREE.BoxGeometry(0.18, 0.44, 0.68),
          palette.woodDark,
          palette,
          { name: 'Irimoya_Gable_Bargeboard' },
        );
        gableMedallion.position.set(sign * (opts.ridgeW * 0.5 + 0.02), opts.height - 0.16, 0);
        group.add(gableMedallion);
      }
    }
  }

  return group;
}

/**
 * Helper to loft a single sloped sori roof strip between two 2D corner endpoints
 * `(ax, az)` and `(bx, bz)` in order from left-to-right when viewed from outside.
 */
function appendMiterSlopeStrip(
  positions: number[],
  uvs: number[],
  indices: number[],
  getPt: (t: number, which: 0 | 1) => [number, number, number],
  spanLen: number,
  height: number,
  rings = 5,
): void {
  const vOffset = positions.length / 3;
  for (let r = 0; r <= rings; r++) {
    const t = r / rings;
    const p0 = getPt(t, 0);
    const p1 = getPt(t, 1);
    positions.push(p0[0], p0[1], p0[2], p1[0], p1[1], p1[2]);
    const vCoord = t * (height / 1.4 + 1.0);
    uvs.push(0, vCoord, spanLen / 3.2, vCoord);
  }
  for (let r = 0; r < rings; r++) {
    const a = vOffset + r * 2;
    const b = a + 1;
    const d = a + 2;
    const e = d + 1;
    indices.push(a, b, e, a, e, d);
  }
}

/**
 * Builds an exact 45-degree mitered L-corner Kawara roof (+X and +Z arms) with zero
 * overlapping coplanar faces, zero ridge protrusions, and identical profile to wallStraight.
 */
export function createMiteredWallCornerRoof(
  palette: SoulSocietyMaterialPalette,
  armLen = 2.0,
  baseD = 1.72,
  ridgeD = 0.24,
  height = 0.72,
): THREE.Group {
  const group = new THREE.Group();
  group.name = 'Wall_Corner_Mitered_Roof';

  const hd = baseD * 0.5; // 0.86
  const hr = ridgeD * 0.5; // 0.12
  const eaveThick = Math.min(0.12, Math.max(0.06, height * 0.14));
  const rise = Math.max(0.05, height - eaveThick);
  const wAt = (t: number) => THREE.MathUtils.lerp(hd, hr, Math.pow(t, 0.84));
  const yAt = (t: number) => eaveThick + Math.pow(t, 1.48) * rise;
  const rings = 5;

  const positions: number[] = [];
  const uvs: number[] = [];
  const indices: number[] = [];

  const appendVerticalStrip = (
    p0: [number, number, number],
    p1: [number, number, number],
    hTop: number,
  ) => {
    const o = positions.length / 3;
    positions.push(p0[0], p0[1], p0[2], p1[0], p1[1], p1[2], p1[0], hTop, p1[2], p0[0], hTop, p0[2]);
    uvs.push(0, 0, 1, 0, 1, 0.14, 0, 0.14);
    indices.push(o, o + 1, o + 2, o, o + 2, o + 3);
  };

  // Watertight cross-section end-cap polygon for an open modular arm end
  const appendProfileEndCap = (axis: 'posX' | 'posZ') => {
    const o = positions.length / 3;
    const pts: Array<[number, number, number]> = [];
    // Bottom right -> bottom left -> right slope bottom..top -> left slope top..bottom
    if (axis === 'posX') {
      pts.push([armLen, 0, hd], [armLen, 0, -hd]);
      for (let r = 0; r <= rings; r++) pts.push([armLen, yAt(r / rings), -wAt(r / rings)]);
      for (let r = rings; r >= 0; r--) pts.push([armLen, yAt(r / rings), wAt(r / rings)]);
    } else {
      pts.push([-hd, 0, armLen], [hd, 0, armLen]);
      for (let r = 0; r <= rings; r++) pts.push([wAt(r / rings), yAt(r / rings), armLen]);
      for (let r = rings; r >= 0; r--) pts.push([-wAt(r / rings), yAt(r / rings), armLen]);
    }
    const cx = axis === 'posX' ? armLen : 0;
    const cz = axis === 'posX' ? 0 : armLen;
    positions.push(cx, height * 0.45, cz);
    uvs.push(0.5, 0.5);
    for (const [x, y, z] of pts) {
      positions.push(x, y, z);
      uvs.push(0.5, y / Math.max(0.1, height));
    }
    const n = pts.length;
    for (let i = 0; i < n; i++) {
      indices.push(o, o + 1 + i, o + 1 + ((i + 1) % n));
    }
  };

  // 1. +X arm, +Z inner slope (viewed from +Z: left = (+w, +w) miter, right = (+L, +w))
  appendMiterSlopeStrip(
    positions,
    uvs,
    indices,
    (t, which) => {
      const w = wAt(t);
      const y = yAt(t);
      return which === 0 ? [w, y, w] : [armLen, y, w];
    },
    armLen,
    height,
    rings,
  );
  // 2. +X arm, -Z outer slope (viewed from -Z: left = (+L, -w), right = (-w, -w) miter)
  appendMiterSlopeStrip(
    positions,
    uvs,
    indices,
    (t, which) => {
      const w = wAt(t);
      const y = yAt(t);
      return which === 0 ? [armLen, y, -w] : [-w, y, -w];
    },
    armLen + hd,
    height,
    rings,
  );
  // 3. +Z arm, -X outer slope (viewed from -X: left = (-w, -w) miter, right = (-w, +L))
  appendMiterSlopeStrip(
    positions,
    uvs,
    indices,
    (t, which) => {
      const w = wAt(t);
      const y = yAt(t);
      return which === 0 ? [-w, y, -w] : [-w, y, armLen];
    },
    armLen + hd,
    height,
    rings,
  );
  // 4. +Z arm, +X inner slope (viewed from +X: left = (+w, +L), right = (+w, +w) miter)
  appendMiterSlopeStrip(
    positions,
    uvs,
    indices,
    (t, which) => {
      const w = wAt(t);
      const y = yAt(t);
      return which === 0 ? [w, y, armLen] : [w, y, w];
    },
    armLen,
    height,
    rings,
  );

  // Solid vertical eave fascia strips along all 4 eaves (y = 0..eaveThick)
  appendVerticalStrip([hd, 0, hd], [armLen, 0, hd], eaveThick);
  appendVerticalStrip([armLen, 0, -hd], [-hd, 0, -hd], eaveThick);
  appendVerticalStrip([-hd, 0, -hd], [-hd, 0, armLen], eaveThick);
  appendVerticalStrip([hd, 0, armLen], [hd, 0, hd], eaveThick);

  // Flush modular arm end-caps at +X and +Z
  appendProfileEndCap('posX');
  appendProfileEndCap('posZ');

  // Top L-shaped flat cap under ridge beam
  const tStart = positions.length / 3;
  positions.push(
    -hr, height, -hr,
    armLen, height, -hr,
    armLen, height, hr,
    hr, height, hr,
    hr, height, armLen,
    -hr, height, armLen,
  );
  uvs.push(0, 0, 1, 0, 1, 0.2, 0.2, 0.2, 0.2, 1, 0, 1);
  indices.push(
    tStart, tStart + 3, tStart + 1,
    tStart + 1, tStart + 3, tStart + 2,
    tStart, tStart + 5, tStart + 3,
    tStart + 3, tStart + 5, tStart + 4,
  );

  const exteriorIndexCount = indices.length;

  // Underside L-shaped soffit cap flush at y = 0 (material group 1 = dark timber soffit)
  const bStart = positions.length / 3;
  positions.push(
    -hd, 0, -hd,
    armLen, 0, -hd,
    armLen, 0, hd,
    hd, 0, hd,
    hd, 0, armLen,
    -hd, 0, armLen,
  );
  uvs.push(0, 0, 1, 0, 1, 0.2, 0.2, 0.2, 0.2, 1, 0, 1);
  indices.push(
    bStart, bStart + 1, bStart + 3,
    bStart + 1, bStart + 2, bStart + 3,
    bStart, bStart + 3, bStart + 5,
    bStart + 3, bStart + 4, bStart + 5,
  );

  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  geo.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
  geo.setIndex(indices);
  geo.addGroup(0, exteriorIndexCount, 0);
  geo.addGroup(exteriorIndexCount, indices.length - exteriorIndexCount, 1);
  geo.computeVertexNormals();
  group.add(
    makeInkedMesh(geo, [palette.roofTile, palette.woodDark], palette, {
      name: 'Kawara_Corner_Slope',
      edgeAngle: 28,
    }),
  );

  // L-shaped extruded mortar & ridge beam matching wallStraight height/thickness with zero overlap
  const makeLShapeExtrude = (halfThick: number, extrudeH: number) => {
    const s = new THREE.Shape();
    s.moveTo(-halfThick, halfThick);
    s.lineTo(armLen, halfThick);
    s.lineTo(armLen, -halfThick);
    s.lineTo(halfThick, -halfThick);
    s.lineTo(halfThick, -armLen);
    s.lineTo(-halfThick, -armLen);
    s.closePath();
    const g = new THREE.ExtrudeGeometry(s, { depth: extrudeH, bevelEnabled: false });
    g.rotateX(-Math.PI / 2);
    return g;
  };

  const ridgeHalf = (Math.max(ridgeD, 0.26) + 0.12) * 0.5;
  const mortar = makeInkedMesh(makeLShapeExtrude(ridgeHalf + 0.02, 0.1), palette.plaster, palette, {
    name: 'Corner_Ridge_Plaster',
    subtleEdges: true,
  });
  mortar.position.y = height - 0.03;
  group.add(mortar);

  const ridge = makeInkedMesh(makeLShapeExtrude(ridgeHalf, 0.26), palette.roofRidge, palette, {
    name: 'Corner_Main_Ridge',
  });
  ridge.position.y = height + 0.05;
  group.add(ridge);

  return group;
}

/**
 * Builds an exact 45-degree mitered T-junction Kawara roof (-X, +X, and +Z arms) with zero
 * overlapping faces, zero protruding endcaps, and 100% flush modular grid alignment.
 */
export function createMiteredWallTjunctionRoof(
  palette: SoulSocietyMaterialPalette,
  halfSpan = 2.0,
  baseD = 1.72,
  ridgeD = 0.24,
  height = 0.72,
): THREE.Group {
  const group = new THREE.Group();
  group.name = 'Wall_Tjunction_Mitered_Roof';

  const hd = baseD * 0.5; // 0.86
  const hr = ridgeD * 0.5; // 0.12
  const L = halfSpan; // 2.0
  const eaveThick = Math.min(0.12, Math.max(0.06, height * 0.14));
  const rise = Math.max(0.05, height - eaveThick);
  const wAt = (t: number) => THREE.MathUtils.lerp(hd, hr, Math.pow(t, 0.84));
  const yAt = (t: number) => eaveThick + Math.pow(t, 1.48) * rise;
  const rings = 5;

  const positions: number[] = [];
  const uvs: number[] = [];
  const indices: number[] = [];

  const appendVerticalStrip = (
    p0: [number, number, number],
    p1: [number, number, number],
    hTop: number,
  ) => {
    const o = positions.length / 3;
    positions.push(p0[0], p0[1], p0[2], p1[0], p1[1], p1[2], p1[0], hTop, p1[2], p0[0], hTop, p0[2]);
    uvs.push(0, 0, 1, 0, 1, 0.14, 0, 0.14);
    indices.push(o, o + 1, o + 2, o, o + 2, o + 3);
  };

  const appendProfileEndCap = (axis: 'negX' | 'posX' | 'posZ') => {
    const o = positions.length / 3;
    const pts: Array<[number, number, number]> = [];
    if (axis === 'posX') {
      pts.push([L, 0, hd], [L, 0, -hd]);
      for (let r = 0; r <= rings; r++) pts.push([L, yAt(r / rings), -wAt(r / rings)]);
      for (let r = rings; r >= 0; r--) pts.push([L, yAt(r / rings), wAt(r / rings)]);
    } else if (axis === 'negX') {
      pts.push([-L, 0, -hd], [-L, 0, hd]);
      for (let r = 0; r <= rings; r++) pts.push([-L, yAt(r / rings), wAt(r / rings)]);
      for (let r = rings; r >= 0; r--) pts.push([-L, yAt(r / rings), -wAt(r / rings)]);
    } else {
      pts.push([-hd, 0, L], [hd, 0, L]);
      for (let r = 0; r <= rings; r++) pts.push([wAt(r / rings), yAt(r / rings), L]);
      for (let r = rings; r >= 0; r--) pts.push([-wAt(r / rings), yAt(r / rings), L]);
    }
    const cx = axis === 'posX' ? L : axis === 'negX' ? -L : 0;
    const cz = axis === 'posZ' ? L : 0;
    positions.push(cx, height * 0.45, cz);
    uvs.push(0.5, 0.5);
    for (const [x, y, z] of pts) {
      positions.push(x, y, z);
      uvs.push(0.5, y / Math.max(0.1, height));
    }
    const n = pts.length;
    for (let i = 0; i < n; i++) {
      indices.push(o, o + 1 + i, o + 1 + ((i + 1) % n));
    }
  };

  // 1. Continuous -Z outer back slope from +L to -L
  appendMiterSlopeStrip(
    positions,
    uvs,
    indices,
    (t, which) => [which === 0 ? L : -L, yAt(t), -wAt(t)],
    L * 2,
    height,
    rings,
  );
  // 2. -X arm, +Z front slope (from -L to -w valley miter)
  appendMiterSlopeStrip(
    positions,
    uvs,
    indices,
    (t, which) => [which === 0 ? -L : -wAt(t), yAt(t), wAt(t)],
    L,
    height,
    rings,
  );
  // 3. +X arm, +Z front slope (from +w valley miter to +L)
  appendMiterSlopeStrip(
    positions,
    uvs,
    indices,
    (t, which) => [which === 0 ? wAt(t) : L, yAt(t), wAt(t)],
    L,
    height,
    rings,
  );
  // 4. +Z branch, -X slope (from +w valley miter to +L)
  appendMiterSlopeStrip(
    positions,
    uvs,
    indices,
    (t, which) => [-wAt(t), yAt(t), which === 0 ? wAt(t) : L],
    L,
    height,
    rings,
  );
  // 5. +Z branch, +X slope (from +L to +w valley miter)
  appendMiterSlopeStrip(
    positions,
    uvs,
    indices,
    (t, which) => [wAt(t), yAt(t), which === 0 ? L : wAt(t)],
    L,
    height,
    rings,
  );

  // Solid vertical eave fascia strips along all 5 eaves (y = 0..eaveThick)
  appendVerticalStrip([L, 0, -hd], [-L, 0, -hd], eaveThick);
  appendVerticalStrip([-L, 0, hd], [-hd, 0, hd], eaveThick);
  appendVerticalStrip([hd, 0, hd], [L, 0, hd], eaveThick);
  appendVerticalStrip([-hd, 0, hd], [-hd, 0, L], eaveThick);
  appendVerticalStrip([hd, 0, L], [hd, 0, hd], eaveThick);

  // Flush modular arm end-caps at -X, +X, and +Z
  appendProfileEndCap('negX');
  appendProfileEndCap('posX');
  appendProfileEndCap('posZ');

  // Top T-shaped cap
  const tStart = positions.length / 3;
  positions.push(
    -L, height, -hr,
    L, height, -hr,
    L, height, hr,
    hr, height, hr,
    hr, height, L,
    -hr, height, L,
    -hr, height, hr,
    -L, height, hr,
  );
  uvs.push(0, 0, 1, 0, 1, 0.2, 0.6, 0.2, 0.6, 1, 0.4, 1, 0.4, 0.2, 0, 0.2);
  indices.push(
    tStart, tStart + 7, tStart + 6,
    tStart, tStart + 6, tStart + 3,
    tStart, tStart + 3, tStart + 1,
    tStart + 1, tStart + 3, tStart + 2,
    tStart + 6, tStart + 5, tStart + 3,
    tStart + 3, tStart + 5, tStart + 4,
  );

  const exteriorIndexCount = indices.length;

  // Underside T-shaped soffit cap flush at y = 0 (material group 1 = dark timber soffit)
  const bStart = positions.length / 3;
  positions.push(
    -L, 0, -hd,
    L, 0, -hd,
    L, 0, hd,
    hd, 0, hd,
    hd, 0, L,
    -hd, 0, L,
    -hd, 0, hd,
    -L, 0, hd,
  );
  uvs.push(0, 0, 1, 0, 1, 0.2, 0.6, 0.2, 0.6, 1, 0.4, 1, 0.4, 0.2, 0, 0.2);
  indices.push(
    bStart, bStart + 6, bStart + 7,
    bStart, bStart + 3, bStart + 6,
    bStart, bStart + 1, bStart + 3,
    bStart + 1, bStart + 2, bStart + 3,
    bStart + 6, bStart + 3, bStart + 5,
    bStart + 3, bStart + 4, bStart + 5,
  );

  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  geo.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
  geo.setIndex(indices);
  geo.addGroup(0, exteriorIndexCount, 0);
  geo.addGroup(exteriorIndexCount, indices.length - exteriorIndexCount, 1);
  geo.computeVertexNormals();
  group.add(
    makeInkedMesh(geo, [palette.roofTile, palette.woodDark], palette, {
      name: 'Kawara_Tjunction_Slope',
      edgeAngle: 28,
    }),
  );

  const makeTShapeExtrude = (halfThick: number, extrudeH: number) => {
    const s = new THREE.Shape();
    s.moveTo(-L, halfThick);
    s.lineTo(L, halfThick);
    s.lineTo(L, -halfThick);
    s.lineTo(halfThick, -halfThick);
    s.lineTo(halfThick, -L);
    s.lineTo(-halfThick, -L);
    s.lineTo(-halfThick, -halfThick);
    s.lineTo(-L, -halfThick);
    s.closePath();
    const g = new THREE.ExtrudeGeometry(s, { depth: extrudeH, bevelEnabled: false });
    g.rotateX(-Math.PI / 2);
    return g;
  };

  const ridgeHalf = (Math.max(ridgeD, 0.26) + 0.12) * 0.5;
  const mortar = makeInkedMesh(makeTShapeExtrude(ridgeHalf + 0.02, 0.1), palette.plaster, palette, {
    name: 'Tjunction_Ridge_Plaster',
    subtleEdges: true,
  });
  mortar.position.y = height - 0.03;
  group.add(mortar);

  const ridge = makeInkedMesh(makeTShapeExtrude(ridgeHalf, 0.26), palette.roofRidge, palette, {
    name: 'Tjunction_Main_Ridge',
  });
  ridge.position.y = height + 0.05;
  group.add(ridge);

  return group;
}

/**
 * Builds a tapered battered Japanese castle stone foundation plinth (Ishigaki).
 */
export function createIshigakiPlinth(
  palette: SoulSocietyMaterialPalette,
  bottomW: number,
  bottomD: number,
  height: number,
  taper = 0.26,
  name = 'Ishigaki_Foundation',
): THREE.Mesh {
  const topW = Math.max(0.5, bottomW - taper * 2);
  const topD = Math.max(0.5, bottomD - taper * 2);

  // Build clean 6-face tapered frustum with proper planar UVs
  const hwB = bottomW * 0.5;
  const hdB = bottomD * 0.5;
  const hwT = topW * 0.5;
  const hdT = topD * 0.5;

  const verts = [
    // Front (+Z)
    -hwB, 0, hdB, hwB, 0, hdB, hwT, height, hdT, -hwT, height, hdT,
    // Back (-Z)
    hwB, 0, -hdB, -hwB, 0, -hdB, -hwT, height, -hdT, hwT, height, -hdT,
    // Right (+X)
    hwB, 0, hdB, hwB, 0, -hdB, hwT, height, -hdT, hwT, height, hdT,
    // Left (-X)
    -hwB, 0, -hdB, -hwB, 0, hdB, -hwT, height, hdT, -hwT, height, -hdT,
    // Top (+Y)
    -hwT, height, hdT, hwT, height, hdT, hwT, height, -hdT, -hwT, height, -hdT,
    // Bottom (-Y) so plinth is 100% watertight
    -hwB, 0, -hdB, hwB, 0, -hdB, hwB, 0, hdB, -hwB, 0, hdB,
  ];

  const uW = bottomW / 2.6;
  const uD = bottomD / 2.6;
  const uH = height / 1.8;
  const uvs = [
    0, 0, uW, 0, uW, uH, 0, uH,
    0, 0, uW, 0, uW, uH, 0, uH,
    0, 0, uD, 0, uD, uH, 0, uH,
    0, 0, uD, 0, uD, uH, 0, uH,
    0, 0, uW, 0, uW, uD, 0, uD,
    0, 0, uW, 0, uW, uD, 0, uD,
  ];

  const indices: number[] = [];
  for (let f = 0; f < 6; f++) {
    const o = f * 4;
    indices.push(o, o + 1, o + 2, o, o + 2, o + 3);
  }

  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(verts, 3));
  geo.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
  geo.setIndex(indices);
  geo.computeVertexNormals();

  return makeInkedMesh(geo, palette.stone, palette, { name, edgeAngle: 20 });
}

/**
 * Creates a vertical timber pillar with a carved granite base block (Soseki).
 */
export function createTimberPillar(
  palette: SoulSocietyMaterialPalette,
  height: number,
  radius = 0.2,
  material?: THREE.Material,
  square = false,
): THREE.Group {
  const g = new THREE.Group();
  const baseH = 0.24;
  const baseBlock = makeInkedMesh(
    new THREE.CylinderGeometry(radius * 1.25, radius * 1.48, baseH, square ? 4 : 8),
    palette.stoneDark,
    palette,
    { subtleEdges: true },
  );
  baseBlock.position.y = baseH * 0.5;
  if (square) baseBlock.rotation.y = Math.PI / 4;
  g.add(baseBlock);

  const shaftGeo = square
    ? new THREE.BoxGeometry(radius * 1.85, height - baseH, radius * 1.85)
    : new THREE.CylinderGeometry(radius * 0.92, radius, height - baseH, 10);
  const shaft = makeInkedMesh(shaftGeo, material ?? palette.woodDark, palette, {
    edgeAngle: 30,
  });
  shaft.position.y = baseH + (height - baseH) * 0.5;
  g.add(shaft);

  return g;
}

/**
 * Builds a crisp rectangular tapered mansard roof (no CylinderGeometry rotation/scale shear bugs!).
 * Bottom face sits cleanly at y = 0; top plateau sits at y = height.
 */
export function createMansardRoof(
  palette: SoulSocietyMaterialPalette,
  opts: {
    botW: number;
    botD: number;
    topW: number;
    topD: number;
    height: number;
    material: THREE.Material;
    name?: string;
  },
): THREE.Mesh {
  const hwB = opts.botW * 0.5;
  const hdB = opts.botD * 0.5;
  const hwT = opts.topW * 0.5;
  const hdT = opts.topD * 0.5;
  const h = opts.height;

  const verts = [
    // Front (+Z)
    -hwB, 0, hdB, hwB, 0, hdB, hwT, h, hdT, -hwT, h, hdT,
    // Back (-Z)
    hwB, 0, -hdB, -hwB, 0, -hdB, -hwT, h, -hdT, hwT, h, -hdT,
    // Right (+X)
    hwB, 0, hdB, hwB, 0, -hdB, hwT, h, -hdT, hwT, h, hdT,
    // Left (-X)
    -hwB, 0, -hdB, -hwB, 0, hdB, -hwT, h, hdT, -hwT, h, -hdT,
    // Top (+Y)
    -hwT, h, hdT, hwT, h, hdT, hwT, h, -hdT, -hwT, h, -hdT,
    // Bottom (-Y)
    -hwB, 0, -hdB, hwB, 0, -hdB, hwB, 0, hdB, -hwB, 0, hdB,
  ];

  const uW = opts.botW / 2.6;
  const uD = opts.botD / 2.6;
  const uH = h / 1.5;
  const uvs = [
    0, 0, uW, 0, uW, uH, 0, uH,
    0, 0, uW, 0, uW, uH, 0, uH,
    0, 0, uD, 0, uD, uH, 0, uH,
    0, 0, uD, 0, uD, uH, 0, uH,
    0, 0, uW, 0, uW, uD, 0, uD,
    0, 0, uW, 0, uW, uD, 0, uD,
  ];

  const indices: number[] = [];
  for (let f = 0; f < 6; f++) {
    const o = f * 4;
    indices.push(o, o + 1, o + 2, o, o + 2, o + 3);
  }

  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(verts, 3));
  geo.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
  geo.setIndex(indices);
  geo.computeVertexNormals();

  return makeInkedMesh(geo, opts.material, palette, {
    name: opts.name ?? 'Mansard_Roof',
    edgeAngle: 18,
  });
}
