import * as THREE from 'three';
import { GLTFExporter } from 'three/addons/exporters/GLTFExporter.js';
import JSZip from 'jszip';
import {
  getPiecesForVillage,
  MAJOR_VILLAGES,
  NARUTO_KIT_PIECES,
  NARUTO_PIECE_MAP,
  NarutoPieceId,
  PlacedPiece,
  VillageId,
} from './narutoKitSpecs';
import { buildAnyNarutoPiece, NarutoStudioPalettes } from './buildNarutoPiece';
import {
  buildMasterUnityManifest,
  getPieceRelativeGlbPath,
  getUnityPuertsTemplateFiles,
  MeasuredPieceBounds,
} from '../unity/shinobiUnityBridgeSpec';

export interface NarutoMeshStats {
  triangles: number;
  vertices: number;
  meshCount: number;
}

export function countGeometryStats(root: THREE.Object3D): NarutoMeshStats {
  let triangles = 0;
  let vertices = 0;
  let meshCount = 0;
  root.traverse((obj) => {
    if (
      obj instanceof THREE.Mesh &&
      obj.geometry &&
      !obj.userData?.isInkOutline &&
      !obj.userData?.isStageProp
    ) {
      const mult = obj instanceof THREE.InstancedMesh ? obj.count : 1;
      if (mult <= 0) return;
      meshCount += 1;
      const pos = obj.geometry.getAttribute('position');
      if (pos) {
        vertices += pos.count * mult;
        if (obj.geometry.index) {
          triangles += Math.floor(obj.geometry.index.count / 3) * mult;
        } else {
          triangles += Math.floor(pos.count / 3) * mult;
        }
      }
    }
  });
  return { triangles, vertices, meshCount };
}

function isExcludedFromGlb(obj: THREE.Object3D): boolean {
  let curr: THREE.Object3D | null = obj;
  while (curr) {
    if (
      !curr.visible ||
      curr.userData?.isInkOutline ||
      curr.userData?.isStageProp ||
      curr instanceof THREE.LineSegments
    ) {
      return true;
    }
    curr = curr.parent;
  }
  return false;
}

function reverseGeometryWinding(geom: THREE.BufferGeometry): void {
  if (geom.index) {
    const arr = geom.index.array;
    for (let i = 0; i + 2 < arr.length; i += 3) {
      const tmp = arr[i + 1];
      arr[i + 1] = arr[i + 2];
      arr[i + 2] = tmp;
    }
    geom.index.needsUpdate = true;
    return;
  }
  const pos = geom.getAttribute('position');
  if (!pos) return;
  for (const attr of Object.values(geom.attributes)) {
    const itemSize = attr.itemSize;
    const arr = attr.array as Float32Array;
    for (let i = 0; i + 2 < pos.count; i += 3) {
      for (let k = 0; k < itemSize; k++) {
        const idx1 = (i + 1) * itemSize + k;
        const idx2 = (i + 2) * itemSize + k;
        const tmp = arr[idx1];
        arr[idx1] = arr[idx2];
        arr[idx2] = tmp;
      }
    }
    attr.needsUpdate = true;
  }
}

/**
 * Bakes a single piece root (including any non-uniform or uniform Unity scale calibration)
 * into clean cloned meshes so every exported node has exact Transform.localScale = (1, 1, 1)
 * in Unity / Blender / Unreal / Godot while preserving exact world-space geometry & normals.
 */
function bakePieceNodeToUnitScale(
  pieceRoot: THREE.Object3D,
  keepPlacement: boolean,
): THREE.Group {
  pieceRoot.updateMatrixWorld(true);

  const out = new THREE.Group();
  out.name = pieceRoot.name || 'Shinobi_Piece';
  if (keepPlacement) {
    out.position.copy(pieceRoot.position);
    out.quaternion.copy(pieceRoot.quaternion);
  }
  out.scale.set(1, 1, 1);

  const parentWorld = pieceRoot.parent ? pieceRoot.parent.matrixWorld : new THREE.Matrix4();
  const rootNoScale = new THREE.Matrix4().compose(
    pieceRoot.position,
    pieceRoot.quaternion,
    new THREE.Vector3(1, 1, 1),
  );
  const pieceWorldNoScale = new THREE.Matrix4().multiplyMatrices(parentWorld, rootNoScale);
  const invPieceWorldNoScale = pieceWorldNoScale.clone().invert();
  const relMatrix = new THREE.Matrix4();

  pieceRoot.traverse((child) => {
    if (!(child instanceof THREE.Mesh) || !child.geometry) return;
    if (isExcludedFromGlb(child)) return;

    relMatrix.multiplyMatrices(invPieceWorldNoScale, child.matrixWorld);
    const bakedGeo = child.geometry.clone();
    bakedGeo.applyMatrix4(relMatrix);
    if (relMatrix.determinant() < 0) {
      reverseGeometryWinding(bakedGeo);
      bakedGeo.computeVertexNormals();
    }

    const mesh = new THREE.Mesh(bakedGeo, child.material);
    mesh.name = child.name || 'Mesh';
    mesh.castShadow = child.castShadow;
    mesh.receiveShadow = child.receiveShadow;
    mesh.position.set(0, 0, 0);
    mesh.rotation.set(0, 0, 0);
    mesh.scale.set(1, 1, 1);
    out.add(mesh);
  });

  out.updateMatrixWorld(true);
  return out;
}

export function cloneCleanForGlb(source: THREE.Object3D): THREE.Group {
  source.updateMatrixWorld(true);

  // If exporting an assembled village diorama (children tagged with placedUid),
  // preserve each placed building as a clean named Unity child GameObject at its exact 6m grid
  // position & rotation, with scale = (1, 1, 1) baked into every mesh!
  const placedChildren = source.children.filter(
    (c) => typeof c.userData?.placedUid === 'string' && !isExcludedFromGlb(c),
  );
  if (placedChildren.length > 0) {
    const levelOut = new THREE.Group();
    levelOut.name = source.name || 'ShinobiVillage_Level';
    levelOut.scale.set(1, 1, 1);
    for (const child of placedChildren) {
      levelOut.add(bakePieceNodeToUnitScale(child, true));
    }
    levelOut.updateMatrixWorld(true);
    return levelOut;
  }

  // If exporting the Inspector stage wrapper (single child piece root), unwrap directly to the piece
  if (source.children.length === 1 && !(source instanceof THREE.Mesh) && !source.userData?.isStageProp) {
    const onlyChild = source.children[0];
    if (!isExcludedFromGlb(onlyChild) && onlyChild instanceof THREE.Group && !onlyChild.userData?.isInkOutline) {
      const hasDirectMeshes = source.children.some((c) => c instanceof THREE.Mesh);
      if (!hasDirectMeshes) {
        return bakePieceNodeToUnitScale(onlyChild, false);
      }
    }
  }

  return bakePieceNodeToUnitScale(source, false);
}

function disposeBakedClone(group: THREE.Object3D): void {
  group.traverse((obj) => {
    if (obj instanceof THREE.Mesh && obj.geometry) {
      obj.geometry.dispose();
    }
  });
}

export function exportObjectToGlbBuffer(object: THREE.Object3D): Promise<ArrayBuffer> {
  const clean = cloneCleanForGlb(object);
  return new Promise((resolve, reject) => {
    const exporter = new GLTFExporter();
    exporter.parse(
      clean,
      (result) => {
        disposeBakedClone(clean);
        if (result instanceof ArrayBuffer) {
          const magic = new DataView(result).getUint32(0, true);
          if (magic !== 0x46546c67) {
            reject(new Error('Invalid GLB binary header generated'));
            return;
          }
          resolve(result);
        } else {
          reject(new Error('Expected binary GLB ArrayBuffer output'));
        }
      },
      (err) => {
        disposeBakedClone(clean);
        reject(err instanceof Error ? err : new Error(String(err)));
      },
      {
        binary: true,
        onlyVisible: true,
        includeCustomExtensions: false,
      },
    );
  });
}

function triggerDownload(blob: Blob, filename: string): void {
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  a.style.display = 'none';
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  window.setTimeout(() => URL.revokeObjectURL(url), 1000);
}

export function formatFileSize(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}

export async function downloadSingleNarutoPieceGlb(
  pieceId: NarutoPieceId,
  palettes: NarutoStudioPalettes,
): Promise<{ filename: string; bytes: number }> {
  const spec = NARUTO_PIECE_MAP[pieceId];
  const built = buildAnyNarutoPiece(pieceId, palettes);
  const buf = await exportObjectToGlbBuffer(built.root);
  const filename = `${spec.fileName}.glb`;
  triggerDownload(new Blob([buf], { type: 'model/gltf-binary' }), filename);
  return { filename, bytes: buf.byteLength };
}

export async function downloadAssembledVillageGlb(
  levelRoot: THREE.Object3D,
  levelName = 'ShinobiVillage_Level',
): Promise<{ filename: string; bytes: number }> {
  const buf = await exportObjectToGlbBuffer(levelRoot);
  const filename = `${levelName}.glb`;
  triggerDownload(new Blob([buf], { type: 'model/gltf-binary' }), filename);
  return { filename, bytes: buf.byteLength };
}

function arrayBufferToBase64(buffer: ArrayBuffer): string {
  const bytes = new Uint8Array(buffer);
  const chunkSize = 0x8000;
  let binary = '';
  for (let i = 0; i < bytes.length; i += chunkSize) {
    const sub = bytes.subarray(i, Math.min(i + chunkSize, bytes.length));
    binary += String.fromCharCode(...sub);
  }
  return btoa(binary);
}

/**
 * Exports a single modular piece as a base64-encoded binary glTF 2.0 (.glb) with
 * all procedural 512x512 Canvas PBR textures embedded. Used by `npm run sync:unity`.
 */
export async function exportSinglePieceGlbBase64(
  pieceId: NarutoPieceId,
  palettes: NarutoStudioPalettes,
): Promise<string> {
  const built = buildAnyNarutoPiece(pieceId, palettes);
  const buf = await exportObjectToGlbBuffer(built.root);
  return arrayBufferToBase64(buf);
}

export async function downloadFullVillageKitZip(
  palettes: NarutoStudioPalettes,
  placedPieces: PlacedPiece[],
  village: VillageId = 'hiddenMist',
): Promise<{ filename: string; bytes: number }> {
  const zip = new JSZip();
  const pieces = getPiecesForVillage(village);
  const meta = MAJOR_VILLAGES.find((v) => v.id === village) ?? MAJOR_VILLAGES[0];
  const fileSlug = `${meta.name.replace(/\s+/g, '')}_${meta.japaneseName}`;

  const measuredSizes: Partial<Record<NarutoPieceId, MeasuredPieceBounds>> = {};
  const measureBox = new THREE.Box3();
  const measureSize = new THREE.Vector3();

  for (const spec of pieces) {
    const built = buildAnyNarutoPiece(spec.id, palettes);
    built.root.updateMatrixWorld(true);
    measureBox.setFromObject(built.root);
    measureBox.getSize(measureSize);
    measuredSizes[spec.id] = {
      width: Number(measureSize.x.toFixed(3)),
      depth: Number(measureSize.z.toFixed(3)),
      height: Number(Math.max(0.01, measureBox.max.y).toFixed(3)),
      minY: Number(measureBox.min.y.toFixed(3)),
    };
    const buf = await exportObjectToGlbBuffer(built.root);
    const relGlb = getPieceRelativeGlbPath(spec.village, spec.fileName);
    zip.file(`Assets/StreamingAssets/ShinobiKit/${relGlb}`, buf);
  }

  // Embed complete Unity C# + Editor + Puerts TypeScript + ready-to-run shinobiMain.mjs
  const unityFiles = getUnityPuertsTemplateFiles();
  for (const [relPath, content] of Object.entries(unityFiles)) {
    zip.file(relPath, content);
  }

  const unityManifest = buildMasterUnityManifest({
    measuredSizes,
    villageFilter: village,
    customActiveLayout: { village, pieces: placedPieces },
  });
  zip.file(
    'Assets/StreamingAssets/ShinobiKit/shinobi_master_manifest.json',
    JSON.stringify(unityManifest, null, 2),
  );

  const zipBlob = await zip.generateAsync({ type: 'blob', compression: 'DEFLATE' });
  const filename = `${fileSlug}_${pieces.length}Piece_UnityPuerts_Kit.zip`;
  triggerDownload(zipBlob, filename);
  return { filename, bytes: zipBlob.size };
}

/**
 * Instant (<1s) download of the Unity C# + Puerts TypeScript bridge, prebuilt shinobiMain.mjs,
 * and the dynamic Master Manifest covering ALL registered kits, pieces, and starter layouts.
 */
export async function downloadUnityPuertsBridgeZip(
  placedPieces: PlacedPiece[],
  village: VillageId,
): Promise<{ filename: string; bytes: number; pieceCount: number }> {
  const zip = new JSZip();
  const unityFiles = getUnityPuertsTemplateFiles();
  for (const [relPath, content] of Object.entries(unityFiles)) {
    zip.file(relPath, content);
  }

  const masterManifest = buildMasterUnityManifest({
    customActiveLayout: { village, pieces: placedPieces },
  });
  zip.file(
    'Assets/StreamingAssets/ShinobiKit/shinobi_master_manifest.json',
    JSON.stringify(masterManifest, null, 2),
  );

  const zipBlob = await zip.generateAsync({ type: 'blob', compression: 'DEFLATE' });
  const filename = `ShinobiKit_Unity_Puerts_Bridge_${masterManifest.totals.pieces}Assets.zip`;
  triggerDownload(zipBlob, filename);
  return { filename, bytes: zipBlob.size, pieceCount: masterManifest.totals.pieces };
}

/**
 * Dynamically exports EVERY kit and EVERY piece currently registered in NARUTO_KIT_PIECES
 * with embedded 512x512 procedural Canvas PBR textures, measured 1:1 bounds, master manifest,
 * and complete Unity C# + Puerts TypeScript runtime ready to drop into Unity's Assets/ folder.
 */
export async function downloadAllKitsUnityPuertsZip(
  palettes: NarutoStudioPalettes,
  placedPieces: PlacedPiece[],
  village: VillageId,
  onProgress?: (completed: number, total: number) => void,
): Promise<{ filename: string; bytes: number; pieceCount: number }> {
  const zip = new JSZip();
  const total = NARUTO_KIT_PIECES.length;
  const measuredSizes: Partial<Record<NarutoPieceId, MeasuredPieceBounds>> = {};
  const measureBox = new THREE.Box3();
  const measureSize = new THREE.Vector3();

  for (let i = 0; i < total; i++) {
    const spec = NARUTO_KIT_PIECES[i];
    const built = buildAnyNarutoPiece(spec.id, palettes);
    built.root.updateMatrixWorld(true);
    measureBox.setFromObject(built.root);
    measureBox.getSize(measureSize);
    measuredSizes[spec.id] = {
      width: Number(measureSize.x.toFixed(3)),
      depth: Number(measureSize.z.toFixed(3)),
      height: Number(Math.max(0.01, measureBox.max.y).toFixed(3)),
      minY: Number(measureBox.min.y.toFixed(3)),
    };
    const buf = await exportObjectToGlbBuffer(built.root);
    const relGlb = getPieceRelativeGlbPath(spec.village, spec.fileName);
    zip.file(`Assets/StreamingAssets/ShinobiKit/${relGlb}`, buf);

    onProgress?.(i + 1, total);
    if ((i + 1) % 8 === 0) {
      await new Promise((r) => window.setTimeout(r, 0));
    }
  }

  const unityFiles = getUnityPuertsTemplateFiles();
  for (const [relPath, content] of Object.entries(unityFiles)) {
    zip.file(relPath, content);
  }

  const masterManifest = buildMasterUnityManifest({
    measuredSizes,
    customActiveLayout: { village, pieces: placedPieces },
  });
  zip.file(
    'Assets/StreamingAssets/ShinobiKit/shinobi_master_manifest.json',
    JSON.stringify(masterManifest, null, 2),
  );

  const zipBlob = await zip.generateAsync({ type: 'blob', compression: 'DEFLATE' });
  const filename = `ShinobiVillages_AllKits_${total}Pieces_UnityPuerts.zip`;
  triggerDownload(zipBlob, filename);
  return { filename, bytes: zipBlob.size, pieceCount: total };
}
