import * as THREE from 'three';

export interface CoplanarFaceHit {
  axis: 'x' | 'y' | 'z';
  sign: 1 | -1;
  coord: number;
  overlapU: number;
  overlapV: number;
  area: number;
  meshA: THREE.Mesh;
  meshB: THREE.Mesh;
}

interface AxisFaceRect {
  mesh: THREE.Mesh;
  meshIndex: number;
  axis: 'x' | 'y' | 'z';
  sign: 1 | -1;
  coord: number;
  u0: number;
  u1: number;
  v0: number;
  v1: number;
  area: number;
  spanAlongAxis: number;
}

const FACE_MATCH_TOL = 0.0025;
const COPLANAR_EPS = 0.0055;
const MIN_OVERLAP_DIM = 0.14;
const NUDGE_METERS = 0.0085;
const GROUND_IGNORE_Y = 0.22;

function getAxisCoord(v: THREE.Vector3, axis: 'x' | 'y' | 'z'): number {
  return axis === 'x' ? v.x : axis === 'y' ? v.y : v.z;
}

function collectAxisAlignedFaces(root: THREE.Object3D): {
  faces: AxisFaceRect[];
  rootMaxY: number;
} {
  root.updateMatrixWorld(true);
  const faces: AxisFaceRect[] = [];
  let rootMaxY = -Infinity;
  const v = new THREE.Vector3();
  let meshIndex = 0;

  root.traverse((obj) => {
    if (!(obj instanceof THREE.Mesh) || !obj.geometry) return;
    const mat = Array.isArray(obj.material) ? obj.material[0] : obj.material;
    if (!mat || (mat as THREE.MeshStandardMaterial).wireframe) return;
    if (obj.userData?.isInkOutline || obj.userData?.skipZFightResolve) return;

    const pos = obj.geometry.getAttribute('position');
    if (!pos || pos.count < 3) return;

    const box = new THREE.Box3().setFromObject(obj);
    if (box.isEmpty()) return;
    if (box.max.y > rootMaxY) rootMaxY = box.max.y;

    const sx = box.max.x - box.min.x;
    const sy = box.max.y - box.min.y;
    const sz = box.max.z - box.min.z;
    if (sx < 0.005 && sy < 0.005 && sz < 0.005) return;

    const mWorld = obj.matrixWorld;
    // Track both vertex count AND 2D tangent span on each AABB plane so sphere/icosahedron poles are excluded
    const planeStats = [
      { n: 0, uMin: Infinity, uMax: -Infinity, vMin: Infinity, vMax: -Infinity }, // minX (u=y, v=z)
      { n: 0, uMin: Infinity, uMax: -Infinity, vMin: Infinity, vMax: -Infinity }, // maxX (u=y, v=z)
      { n: 0, uMin: Infinity, uMax: -Infinity, vMin: Infinity, vMax: -Infinity }, // minY (u=x, v=z)
      { n: 0, uMin: Infinity, uMax: -Infinity, vMin: Infinity, vMax: -Infinity }, // maxY (u=x, v=z)
      { n: 0, uMin: Infinity, uMax: -Infinity, vMin: Infinity, vMax: -Infinity }, // minZ (u=x, v=y)
      { n: 0, uMin: Infinity, uMax: -Infinity, vMin: Infinity, vMax: -Infinity }, // maxZ (u=x, v=y)
    ];
    const record = (idxP: number, u: number, vv: number) => {
      const s = planeStats[idxP];
      s.n++;
      if (u < s.uMin) s.uMin = u;
      if (u > s.uMax) s.uMax = u;
      if (vv < s.vMin) s.vMin = vv;
      if (vv > s.vMax) s.vMax = vv;
    };
    const step = Math.max(1, Math.floor(pos.count / 240));
    for (let i = 0; i < pos.count; i += step) {
      v.fromBufferAttribute(pos, i).applyMatrix4(mWorld);
      if (Math.abs(v.x - box.min.x) < FACE_MATCH_TOL) record(0, v.y, v.z);
      if (Math.abs(v.x - box.max.x) < FACE_MATCH_TOL) record(1, v.y, v.z);
      if (Math.abs(v.y - box.min.y) < FACE_MATCH_TOL) record(2, v.x, v.z);
      if (Math.abs(v.y - box.max.y) < FACE_MATCH_TOL) record(3, v.x, v.z);
      if (Math.abs(v.z - box.min.z) < FACE_MATCH_TOL) record(4, v.x, v.y);
      if (Math.abs(v.z - box.max.z) < FACE_MATCH_TOL) record(5, v.x, v.y);
    }
    const isRealPlanarFace = (idxP: number): boolean => {
      const s = planeStats[idxP];
      return s.n >= 3 && s.uMax - s.uMin > 0.06 && s.vMax - s.vMin > 0.06;
    };

    const idx = meshIndex++;
    if (isRealPlanarFace(0) && sy > 0.04 && sz > 0.04) {
      faces.push({
        mesh: obj,
        meshIndex: idx,
        axis: 'x',
        sign: -1,
        coord: box.min.x,
        u0: planeStats[0].uMin,
        u1: planeStats[0].uMax,
        v0: planeStats[0].vMin,
        v1: planeStats[0].vMax,
        area: (planeStats[0].uMax - planeStats[0].uMin) * (planeStats[0].vMax - planeStats[0].vMin),
        spanAlongAxis: sx,
      });
    }
    if (isRealPlanarFace(1) && sy > 0.04 && sz > 0.04) {
      faces.push({
        mesh: obj,
        meshIndex: idx,
        axis: 'x',
        sign: 1,
        coord: box.max.x,
        u0: planeStats[1].uMin,
        u1: planeStats[1].uMax,
        v0: planeStats[1].vMin,
        v1: planeStats[1].vMax,
        area: (planeStats[1].uMax - planeStats[1].uMin) * (planeStats[1].vMax - planeStats[1].vMin),
        spanAlongAxis: sx,
      });
    }
    if (isRealPlanarFace(2) && box.min.y > GROUND_IGNORE_Y && sx > 0.04 && sz > 0.04) {
      faces.push({
        mesh: obj,
        meshIndex: idx,
        axis: 'y',
        sign: -1,
        coord: box.min.y,
        u0: planeStats[2].uMin,
        u1: planeStats[2].uMax,
        v0: planeStats[2].vMin,
        v1: planeStats[2].vMax,
        area: (planeStats[2].uMax - planeStats[2].uMin) * (planeStats[2].vMax - planeStats[2].vMin),
        spanAlongAxis: sy,
      });
    }
    if (isRealPlanarFace(3) && sx > 0.04 && sz > 0.04) {
      faces.push({
        mesh: obj,
        meshIndex: idx,
        axis: 'y',
        sign: 1,
        coord: box.max.y,
        u0: planeStats[3].uMin,
        u1: planeStats[3].uMax,
        v0: planeStats[3].vMin,
        v1: planeStats[3].vMax,
        area: (planeStats[3].uMax - planeStats[3].uMin) * (planeStats[3].vMax - planeStats[3].vMin),
        spanAlongAxis: sy,
      });
    }
    if (isRealPlanarFace(4) && sx > 0.04 && sy > 0.04) {
      faces.push({
        mesh: obj,
        meshIndex: idx,
        axis: 'z',
        sign: -1,
        coord: box.min.z,
        u0: planeStats[4].uMin,
        u1: planeStats[4].uMax,
        v0: planeStats[4].vMin,
        v1: planeStats[4].vMax,
        area: (planeStats[4].uMax - planeStats[4].uMin) * (planeStats[4].vMax - planeStats[4].vMin),
        spanAlongAxis: sz,
      });
    }
    if (isRealPlanarFace(5) && sx > 0.04 && sy > 0.04) {
      faces.push({
        mesh: obj,
        meshIndex: idx,
        axis: 'z',
        sign: 1,
        coord: box.max.z,
        u0: planeStats[5].uMin,
        u1: planeStats[5].uMax,
        v0: planeStats[5].vMin,
        v1: planeStats[5].vMax,
        area: (planeStats[5].uMax - planeStats[5].uMin) * (planeStats[5].vMax - planeStats[5].vMin),
        spanAlongAxis: sz,
      });
    }
  });

  return { faces, rootMaxY };
}

/**
 * Finds visible coplanar same-facing overlapping faces inside a 3D piece that would cause
 * Z-fighting / texture jittering in WebGL and Unity.
 */
export function findVisibleCoplanarOverlaps(
  root: THREE.Object3D,
  opts: { eps?: number; minOverlapDim?: number; includeUndersides?: boolean } = {},
): CoplanarFaceHit[] {
  const eps = opts.eps ?? COPLANAR_EPS;
  const minOverlap = opts.minOverlapDim ?? MIN_OVERLAP_DIM;
  const includeUndersides = opts.includeUndersides ?? false;
  const { faces } = collectAxisAlignedFaces(root);
  const hits: CoplanarFaceHit[] = [];

  for (let i = 0; i < faces.length; i++) {
    const a = faces[i];
    if (!includeUndersides && a.axis === 'y' && a.sign === -1) continue;
    for (let j = i + 1; j < faces.length; j++) {
      const b = faces[j];
      if (a.mesh === b.mesh) continue;
      if (a.axis !== b.axis || a.sign !== b.sign) continue;
      if (Math.abs(a.coord - b.coord) > eps) continue;
      const ou = Math.min(a.u1, b.u1) - Math.max(a.u0, b.u0);
      const ov = Math.min(a.v1, b.v1) - Math.max(a.v0, b.v0);
      if (ou > minOverlap && ov > minOverlap) {
        hits.push({
          axis: a.axis,
          sign: a.sign,
          coord: (a.coord + b.coord) * 0.5,
          overlapU: ou,
          overlapV: ov,
          area: ou * ov,
          meshA: a.mesh,
          meshB: b.mesh,
        });
      }
    }
  }
  return hits;
}

function nudgeCoplanarFaceVertices(
  mesh: THREE.Mesh,
  axis: 'x' | 'y' | 'z',
  planeCoord: number,
  worldDelta: number,
  sharedGeoCounts: Map<THREE.BufferGeometry, number>,
): void {
  const count = sharedGeoCounts.get(mesh.geometry) ?? 1;
  if (count > 1) {
    const cloned = mesh.geometry.clone();
    sharedGeoCounts.set(mesh.geometry, count - 1);
    sharedGeoCounts.set(cloned, 1);
    mesh.geometry = cloned;
  }

  const invWorld = mesh.matrixWorld.clone().invert();
  const worldVec = new THREE.Vector3();
  const localVec = new THREE.Vector3();
  const worldShift = new THREE.Vector3(
    axis === 'x' ? worldDelta : 0,
    axis === 'y' ? worldDelta : 0,
    axis === 'z' ? worldDelta : 0,
  );

  const shiftBuffer = (geo: THREE.BufferGeometry, matrixWorld: THREE.Matrix4, invMat: THREE.Matrix4): boolean => {
    const pos = geo.getAttribute('position') as THREE.BufferAttribute | undefined;
    if (!pos) return false;
    let moved = false;
    for (let i = 0; i < pos.count; i++) {
      worldVec.fromBufferAttribute(pos, i).applyMatrix4(matrixWorld);
      if (Math.abs(getAxisCoord(worldVec, axis) - planeCoord) <= FACE_MATCH_TOL * 1.4) {
        worldVec.add(worldShift);
        localVec.copy(worldVec).applyMatrix4(invMat);
        pos.setXYZ(i, localVec.x, localVec.y, localVec.z);
        moved = true;
      }
    }
    if (moved) {
      pos.needsUpdate = true;
      geo.computeBoundingBox();
      geo.computeBoundingSphere();
    }
    return moved;
  };

  const didMove = shiftBuffer(mesh.geometry, mesh.matrixWorld, invWorld);

  // Keep child ink-outline LineSegments tightly locked to any nudged face vertices
  if (didMove) {
    for (const child of mesh.children) {
      if (child instanceof THREE.LineSegments && child.userData?.isInkOutline && child.geometry) {
        child.updateMatrixWorld(true);
        const childInv = child.matrixWorld.clone().invert();
        shiftBuffer(child.geometry, child.matrixWorld, childInv);
      }
    }
  }
}

/**
 * Automatically eliminates coplanar same-facing overlapping surfaces (Z-fighting) across a built 3D piece
 * by displacing only the coplanar face vertices of the secondary/smaller mesh by a crisp 8.5mm step along
 * the face normal. Preserves overall heightM, ground alignment, connectivity, and 1:1 Unity GLB fidelity.
 */
export function resolveCoplanarZFighting(root: THREE.Object3D, maxPasses = 4): number {
  let totalResolved = 0;

  // Count shared geometry references so we clone before mutating any shared BufferGeometry
  const sharedGeoCounts = new Map<THREE.BufferGeometry, number>();
  root.traverse((obj) => {
    if (obj instanceof THREE.Mesh && obj.geometry) {
      sharedGeoCounts.set(obj.geometry, (sharedGeoCounts.get(obj.geometry) ?? 0) + 1);
    }
  });

  for (let pass = 0; pass < maxPasses; pass++) {
    const { faces, rootMaxY } = collectAxisAlignedFaces(root);
    const byPlaneDir = new Map<string, AxisFaceRect[]>();
    for (const f of faces) {
      const key = `${f.axis}:${f.sign}`;
      let list = byPlaneDir.get(key);
      if (!list) {
        list = [];
        byPlaneDir.set(key, list);
      }
      list.push(f);
    }

    const adjustments = new Map<
      string,
      { mesh: THREE.Mesh; axis: 'x' | 'y' | 'z'; planeCoord: number; delta: number }
    >();

    for (const group of byPlaneDir.values()) {
      if (group.length < 2) continue;
      // Sort largest face area first so primary walls/floors/roofs remain fixed anchors
      group.sort((a, b) => b.area - a.area || a.meshIndex - b.meshIndex);

      // Track each face's effective target coordinate after slot assignment so clusters of 3-15 meshes never collide
      const effectiveCoord = group.map((f) => f.coord);

      for (let i = 0; i < group.length; i++) {
        const current = group[i];
        // Gather coordinates of all earlier (higher-priority) overlapping faces
        const blockingCoords: number[] = [];
        for (let prev = 0; prev < i; prev++) {
          const anchor = group[prev];
          if (anchor.mesh === current.mesh) continue;
          const ou = Math.min(anchor.u1, current.u1) - Math.max(anchor.u0, current.u0);
          const ov = Math.min(anchor.v1, current.v1) - Math.max(anchor.v0, current.v0);
          if (ou <= MIN_OVERLAP_DIM || ov <= MIN_OVERLAP_DIM) continue;
          blockingCoords.push(effectiveCoord[prev]);
        }

        if (blockingCoords.length === 0) continue;

        const isBlocked = (candidate: number): boolean =>
          blockingCoords.some((c) => Math.abs(c - candidate) <= COPLANAR_EPS);

        if (!isBlocked(current.coord)) continue;

        const adjKey = `${current.mesh.uuid}:${current.axis}:${current.sign}`;
        if (adjustments.has(adjKey)) continue;

        const nearPeak =
          current.axis === 'y' && current.sign === 1 && current.coord > rootMaxY - 0.12;
        const canPullInward = current.spanAlongAxis > 0.04;
        const outDir = current.sign;
        const inDir = -current.sign;

        // Search smallest visually imperceptible stagger slot (+1, -1, +2, -2, ...)
        let chosenDelta = outDir * NUDGE_METERS;
        for (let step = 1; step <= 18; step++) {
          const candidates: number[] = [];
          if (nearPeak && canPullInward) {
            candidates.push(inDir * step * NUDGE_METERS);
            candidates.push(outDir * step * NUDGE_METERS);
          } else {
            candidates.push(outDir * step * NUDGE_METERS);
            if (canPullInward && step * NUDGE_METERS < current.spanAlongAxis * 0.4) {
              candidates.push(inDir * step * NUDGE_METERS);
            }
          }
          let found = false;
          for (const d of candidates) {
            if (!isBlocked(current.coord + d)) {
              chosenDelta = d;
              found = true;
              break;
            }
          }
          if (found) break;
        }

        effectiveCoord[i] = current.coord + chosenDelta;
        adjustments.set(adjKey, {
          mesh: current.mesh,
          axis: current.axis,
          planeCoord: current.coord,
          delta: chosenDelta,
        });
      }
    }

    if (adjustments.size === 0) break;

    for (const adj of adjustments.values()) {
      nudgeCoplanarFaceVertices(adj.mesh, adj.axis, adj.planeCoord, adj.delta, sharedGeoCounts);
      totalResolved++;
    }
  }

  return totalResolved;
}

/**
 * Hardens all materials & textures in a village palette against WebGL/Unity texture jittering:
 * 1. Enables polygonOffset on opaque solid materials so EdgesGeometry outlines never Z-fight faces.
 * 2. Enables trilinear mipmap filtering + full anisotropic filtering on all CanvasTextures/Textures.
 * 3. Clamps excessive bumpScale values that cause high-frequency specular pixel sparkle during orbit.
 */
export function hardenPaletteAntiJitter(
  paletteObject: object,
  maxAnisotropy = 8,
): { hardenedMaterials: number; hardenedTextures: number } {
  const seenMats = new Set<THREE.Material>();
  const seenTex = new Set<THREE.Texture>();
  const targetAniso = Math.min(16, Math.max(4, maxAnisotropy));

  const processTexture = (tex: THREE.Texture | null | undefined) => {
    if (!tex || seenTex.has(tex)) return;
    seenTex.add(tex);
    // DataTexture 1x1 fallbacks don't need mipmaps, real canvas/image textures do
    const isTinyFallback =
      tex instanceof THREE.DataTexture &&
      (tex.image?.width ?? 1) <= 2 &&
      (tex.image?.height ?? 1) <= 2;
    if (!isTinyFallback) {
      tex.generateMipmaps = true;
      tex.minFilter = THREE.LinearMipmapLinearFilter;
      tex.magFilter = THREE.LinearFilter;
      tex.anisotropy = targetAniso;
      tex.needsUpdate = true;
    }
  };

  const visit = (val: unknown) => {
    if (!val || typeof val !== 'object') return;
    if (val instanceof THREE.Material) {
      if (seenMats.has(val)) return;
      seenMats.add(val);

      if (
        val instanceof THREE.MeshStandardMaterial ||
        val instanceof THREE.MeshPhysicalMaterial ||
        val instanceof THREE.MeshLambertMaterial ||
        val instanceof THREE.MeshPhongMaterial
      ) {
        // Push solid triangles slightly back in depth buffer so child ink LineSegments never flicker
        if (!val.transparent) {
          val.polygonOffset = true;
          val.polygonOffsetFactor = 1.25;
          val.polygonOffsetUnits = 1.5;
        }
        // Tame extreme high-frequency bump shimmer while preserving rich surface texture
        if ('bumpScale' in val && typeof val.bumpScale === 'number' && val.bumpScale > 0.085) {
          val.bumpScale = 0.085;
        }
        processTexture(val.map);
        if ('bumpMap' in val) processTexture(val.bumpMap);
        if ('normalMap' in val) processTexture(val.normalMap);
        if ('roughnessMap' in val) processTexture(val.roughnessMap);
        if ('metalnessMap' in val) processTexture(val.metalnessMap);
        if ('emissiveMap' in val) processTexture(val.emissiveMap);
        if ('alphaMap' in val) processTexture(val.alphaMap);
        val.needsUpdate = true;
      } else if (val instanceof THREE.MeshBasicMaterial) {
        processTexture(val.map);
      }
      return;
    }
    if (Array.isArray(val)) {
      for (const item of val) visit(item);
      return;
    }
    if (val instanceof THREE.Texture) {
      processTexture(val);
      return;
    }
    // Shallow traverse plain palette containers
    const proto = Object.getPrototypeOf(val);
    if (proto === Object.prototype || proto === null) {
      for (const v of Object.values(val as Record<string, unknown>)) {
        visit(v);
      }
    }
  };

  visit(paletteObject);
  return { hardenedMaterials: seenMats.size, hardenedTextures: seenTex.size };
}

/**
 * Hardens any ad-hoc inline materials created inside individual piece builders (weapons, interiors,
 * clan plaques, custom glass/metal trim) so they share the exact same anti-jitter polygonOffset,
 * bumpScale ceiling, and trilinear mipmap settings as the main studio palettes.
 */
export function hardenObjectMaterialsAntiJitter(
  root: THREE.Object3D,
  maxAnisotropy = 8,
): void {
  const mats: THREE.Material[] = [];
  root.traverse((obj) => {
    if (!(obj instanceof THREE.Mesh) || !obj.material) return;
    if (Array.isArray(obj.material)) {
      for (const m of obj.material) {
        if (m && !m.userData?.antiJitterHardened) {
          mats.push(m);
          m.userData.antiJitterHardened = true;
        }
      }
    } else if (!obj.material.userData?.antiJitterHardened) {
      mats.push(obj.material);
      obj.material.userData.antiJitterHardened = true;
    }
  });
  if (mats.length > 0) {
    hardenPaletteAntiJitter(mats, maxAnisotropy);
  }
}
