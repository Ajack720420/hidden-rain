import * as THREE from 'three';
import { GLTFExporter } from 'three/addons/exporters/GLTFExporter.js';
import JSZip from 'jszip';
import {
  getPiecesForRealm,
  GRID_UNIT,
  KIT_PIECE_MAP,
  KitPieceId,
  PlacedPiece,
  RealmId,
} from './kitSpecs';
import { SoulSocietyMaterialPalette } from './mangaMaterials';
import { buildKitPiece } from './buildKitPieces';

export interface KitMeshStats {
  triangles: number;
  vertices: number;
  meshCount: number;
}

export function countGeometryStats(root: THREE.Object3D): KitMeshStats {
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
      meshCount += 1;
      const pos = obj.geometry.getAttribute('position');
      if (pos) {
        vertices += pos.count;
        if (obj.geometry.index) {
          triangles += Math.floor(obj.geometry.index.count / 3);
        } else {
          triangles += Math.floor(pos.count / 3);
        }
      }
    }
  });
  return { triangles, vertices, meshCount };
}

/**
 * Clones a Three.js Object3D tree and strips viewport-only LineSegments ink overlays
 * so exported .glb files contain clean, watertight, PBR-textured meshes ready for
 * Blender, Unreal Engine, Unity, or Godot.
 */
function cloneCleanForGlb(source: THREE.Object3D): THREE.Group {
  const clone = source.clone(true) as THREE.Group;
  const toRemove: THREE.Object3D[] = [];
  clone.traverse((child) => {
    if (
      child.userData?.isInkOutline ||
      child.userData?.isStageProp ||
      child instanceof THREE.LineSegments
    ) {
      toRemove.push(child);
    }
  });
  for (const node of toRemove) {
    node.parent?.remove(node);
  }
  clone.updateMatrixWorld(true);
  return clone;
}

export function exportObjectToGlbBuffer(
  object: THREE.Object3D,
  animations?: THREE.AnimationClip[],
): Promise<ArrayBuffer> {
  const clean = cloneCleanForGlb(object);
  return new Promise((resolve, reject) => {
    const exporter = new GLTFExporter();
    exporter.parse(
      clean,
      (result) => {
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
      (err) => reject(err instanceof Error ? err : new Error(String(err))),
      {
        binary: true,
        onlyVisible: true,
        includeCustomExtensions: false,
        ...(animations && animations.length > 0 ? { animations } : {}),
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

export async function downloadSingleKitPieceGlb(
  pieceId: KitPieceId,
  palette: SoulSocietyMaterialPalette,
): Promise<{ filename: string; bytes: number }> {
  const spec = KIT_PIECE_MAP[pieceId];
  const built = buildKitPiece(pieceId, palette);
  const buf = await exportObjectToGlbBuffer(built.root);
  const filename = `${spec.fileName}.glb`;
  triggerDownload(new Blob([buf], { type: 'model/gltf-binary' }), filename);
  return { filename, bytes: buf.byteLength };
}

export async function downloadAssembledLevelGlb(
  levelRoot: THREE.Object3D,
  levelName = 'SoulSociety_Seireitei_Level',
): Promise<{ filename: string; bytes: number }> {
  const buf = await exportObjectToGlbBuffer(levelRoot);
  const filename = `${levelName}.glb`;
  triggerDownload(new Blob([buf], { type: 'model/gltf-binary' }), filename);
  return { filename, bytes: buf.byteLength };
}

export async function downloadFullModularKitZip(
  palette: SoulSocietyMaterialPalette,
  placedPieces: PlacedPiece[],
  realm: RealmId = 'huecoMundo',
): Promise<{ filename: string; bytes: number }> {
  const zip = new JSZip();
  const realmPieces = getPiecesForRealm(realm);
  const kitTitle =
    realm === 'huecoMundo'
      ? 'Hueco Mundo Las Noches Ink Kit 3D'
      : realm === 'huecoMundoInterior'
        ? 'Hueco Mundo Interior Design Kit 3D'
        : realm === 'karakura'
          ? 'Karakura Town Manga Ink Kit 3D'
          : realm === 'karakuraInterior'
            ? 'Karakura Town Interior Kit 3D'
            : realm === 'soulSocietyInterior'
              ? 'Soul Society Interior Building Kit 3D'
              : 'Seireitei Ink Kit 3D';

  for (const spec of realmPieces) {
    const built = buildKitPiece(spec.id, palette);
    const buf = await exportObjectToGlbBuffer(built.root);
    zip.file(`pieces/${spec.fileName}.glb`, buf);
  }

  // Export level placement manifest JSON for automated engine import (Unreal/Unity/Blender Python)
  const manifest = {
    kitName: kitTitle,
    realm,
    gridUnitMeters: GRID_UNIT,
    coordinateSystem: 'Y-up, right-handed, 1.0 = 1 meter',
    piecesCatalog: realmPieces.map((p) => ({
      id: p.id,
      file: `pieces/${p.fileName}.glb`,
      gridFootprint: { widthCells: p.gridW, depthCells: p.gridD },
      worldSizeMeters: { width: p.gridW * GRID_UNIT, depth: p.gridD * GRID_UNIT, height: p.heightM },
      pivot: 'bottom-center (0, 0, 0)',
    })),
    currentLevelLayout: placedPieces,
  };

  zip.file('level_manifest.json', JSON.stringify(manifest, null, 2));

  const bannerHeader =
    realm === 'huecoMundo'
      ? 'HUECO MUNDO LAS NOCHES INK KIT 3D — HOLLOW WORLD MODULAR KIT (.GLB)'
      : realm === 'huecoMundoInterior'
        ? 'HUECO MUNDO INTERIOR DESIGN KIT 3D — LAS NOCHES ROOMS, WALLS & PROPS (.GLB)'
        : realm === 'karakura'
          ? 'KARAKURA TOWN MANGA INK KIT 3D — MODERN JAPANESE TOWN MODULAR KIT (.GLB)'
          : realm === 'karakuraInterior'
            ? 'KARAKURA TOWN INTERIOR KIT 3D — HOMES, CLINIC, SCHOOL & SHOP INTERIORS (.GLB)'
            : realm === 'soulSocietyInterior'
              ? 'SOUL SOCIETY INTERIOR BUILDING KIT 3D — 1:1 ROOMS, WALLS & PROPS (.GLB)'
              : 'SEIREITEI INK KIT 3D — SOUL SOCIETY MODULAR ARCHITECTURAL KIT (.GLB)';

  const readmeLines = [
    bannerHeader,
    '========================================================================',
    '',
    'Engine Ready Modular Grid Specifications:',
    `  - Modular Grid Unit : ${GRID_UNIT.toFixed(1)} meters x ${GRID_UNIT.toFixed(1)} meters`,
    '  - Coordinate System : Y-up, 1.0 unit = 1 meter, bottom-center pivot at (0, 0, 0)',
    '  - Materials         : glTF 2.0 PBR with embedded colored manga-ink procedural albedo & bump maps',
    '',
    `Included ${realmPieces.length} Modular Pieces (pieces/*.glb):`,
    ...realmPieces.map(
      (p, i) =>
        `  ${String(i + 1).padStart(2, '0')}. ${p.fileName}.glb (${p.gridW * GRID_UNIT}m x ${p.gridD * GRID_UNIT}m, H ${p.heightM}m) — ${p.title}`,
    ),
    '',
    'Colored Manga Ink Shader Setup (Blender / Unreal / Unity):',
    '  - Blender : Enable Freestyle / Line Art modifier (Crease Angle ~24 deg) + Shader-to-RGB ColorRamp preserving base colors.',
    '  - Unreal  : Apply a Sobel depth/normal outline Post-Process Material + 3-band Cel Lookup on top of the embedded colored textures.',
    '  - Unity   : Use URP Toon / Inverted-Hull outline pass paired with the embedded manga-inked albedo and bump maps.',
    '  - level_manifest.json stores your exact grid placement coordinates so you can script-assemble your level automatically.',
  ];
  zip.file('README.txt', readmeLines.join('\n'));

  const zipBlob = await zip.generateAsync({ type: 'blob', compression: 'DEFLATE' });
  const countTag = `${realmPieces.length}Piece`;
  const filename =
    realm === 'huecoMundo'
      ? `HuecoMundo_LasNoches_${countTag}_Kit.zip`
      : realm === 'huecoMundoInterior'
        ? `HuecoMundo_Interiors_${countTag}_Kit.zip`
        : realm === 'karakura'
          ? `KarakuraTown_MangaInk_${countTag}_Kit.zip`
          : realm === 'karakuraInterior'
            ? `KarakuraTown_Interiors_${countTag}_Kit.zip`
            : realm === 'soulSocietyInterior'
              ? `SoulSociety_Interiors_${countTag}_Kit.zip`
              : `SoulSociety_MangaInk_${countTag}_Kit.zip`;
  triggerDownload(zipBlob, filename);
  return { filename, bytes: zipBlob.size };
}

export async function downloadSingleHollowGlb(
  dna: import('./hollowDNA').HollowDNA,
  palette: SoulSocietyMaterialPalette,
): Promise<{ filename: string; bytes: number }> {
  const { buildHollowCreature } = await import('./buildHollowCreature');
  const { formatHollowFileName } = await import('./hollowDNA');
  const built = buildHollowCreature(dna, palette);
  try {
    const buf = await exportObjectToGlbBuffer(built.root, built.animations);
    const filename = `${formatHollowFileName(dna)}.glb`;
    triggerDownload(new Blob([buf], { type: 'model/gltf-binary' }), filename);
    return { filename, bytes: buf.byteLength };
  } finally {
    built.dispose();
  }
}

export async function downloadHollowPackZip(
  dnas: import('./hollowDNA').HollowDNA[],
  palette: SoulSocietyMaterialPalette,
  packLabel = 'RandomPack',
): Promise<{ filename: string; bytes: number }> {
  const { buildHollowCreature } = await import('./buildHollowCreature');
  const { formatHollowFileName } = await import('./hollowDNA');
  const { buildHollowBodyRigManifest } = await import('./hollowBodyRig');
  const zip = new JSZip();

  const catalog: Array<{
    file: string;
    seed: string;
    name: string;
    hollowClass: string;
    archetype: string;
    maskStyle: string;
    hornStyle: string;
    maskMarking: string;
    eyeColor: string;
    weaponLimb: string;
    backFeature: string;
    tailStyle: string;
    holePosition: string;
    skinPalette: string;
    boneTone: string;
    dimensionsMeters: { width: number; height: number; depth: number };
    triangles: number;
    teethWeaponRig: {
      upperTeethNode: string;
      lowerJawPivotNode: string;
      lowerTeethNode: string;
      pincerNodes: string[];
      upperToothCount: number;
      lowerToothCount: number;
      animations: string[];
    };
    bodyRigManifest: import('./hollowBodyRig').HollowBodyRigManifest;
    animations: string[];
  }> = [];

  for (let i = 0; i < dnas.length; i++) {
    const dna = dnas[i];
    const built = buildHollowCreature(dna, palette);
    try {
      const stats = countGeometryStats(built.root);
      const buf = await exportObjectToGlbBuffer(built.root, built.animations);
      const idx = String(i + 1).padStart(2, '0');
      const fileStem = `${idx}_${formatHollowFileName(dna)}`;
      const relPath = `hollows/${fileStem}.glb`;
      zip.file(relPath, buf);
      const clipNames = built.animations.map((a) => a.name);
      catalog.push({
        file: relPath,
        seed: dna.seed,
        name: dna.name,
        hollowClass: dna.hollowClass,
        archetype: dna.archetype,
        maskStyle: dna.maskStyle,
        hornStyle: dna.hornStyle,
        maskMarking: dna.maskMarking,
        eyeColor: dna.eyeColor,
        weaponLimb: dna.weaponLimb,
        backFeature: dna.backFeature,
        tailStyle: dna.tailStyle,
        holePosition: dna.holePosition,
        skinPalette: dna.skinPalette,
        boneTone: dna.boneTone,
        dimensionsMeters: {
          width: built.widthMeters,
          height: built.heightMeters,
          depth: built.depthMeters,
        },
        triangles: stats.triangles,
        teethWeaponRig: {
          upperTeethNode: built.jawRig.upperTeethGroup.name,
          lowerJawPivotNode: built.jawRig.lowerJawPivot.name,
          lowerTeethNode: built.jawRig.lowerTeethGroup.name,
          pincerNodes: [
            ...(built.jawRig.pincerLeftPivot ? [built.jawRig.pincerLeftPivot.name] : []),
            ...(built.jawRig.pincerRightPivot ? [built.jawRig.pincerRightPivot.name] : []),
          ],
          upperToothCount: built.jawRig.upperToothMeshes.length,
          lowerToothCount: built.jawRig.lowerToothMeshes.length,
          animations: clipNames,
        },
        bodyRigManifest: buildHollowBodyRigManifest(built.bodyRig),
        animations: clipNames,
      });
    } finally {
      built.dispose();
    }
  }

  zip.file(
    'hollow_randomizer_catalog.json',
    JSON.stringify(
      {
        generator: 'Hollow Maker 3D (Adjuchas & Huge Hollow Classes Only — Zero Gillians)',
        count: catalog.length,
        coordinateSystem: 'Y-up, right-handed, 1.0 = 1 meter, bottom-center pivot at (0, 0, 0)',
        hollows: catalog,
      },
      null,
      2,
    ),
  );

  const readme = [
    'HOLLOW MAKER 3D — ADJUCHAS & HUGE HOLLOW RANDOMIZER PACK (.GLB)',
    '=================================================================',
    '',
    `Generated Unique Hollows: ${catalog.length} (Strictly Adjuchas & Huge Hollow classes; zero Menos Grande / Gillians)`,
    'Coordinate System       : Y-up, 1.0 = 1 meter, bottom-center pivot at (0, 0, 0)',
    '',
    'Articulated Body, Limb, Leg, Wing & Tail Hierarchy (Included in every .glb):',
    '  - Body_Torso                : Core torso / carapace root',
    '  - Head_NeckPivot            : Articulated neck pivot owning the entire HollowMask_* node',
    '  - Arm_*_ShoulderPivot       : Primary & secondary arms (Arm_L/R, Arm_Upper_L/R, Arm_Lower_L/R, Pedipalp_L/R)',
    '    -> ElbowPivot -> HandPivot (nested anatomical joints with weapon limbs & shoulder armor parented)',
    '  - Leg_*_HipPivot            : All legs separated by archetype (Leg_L/R, Leg_Front/Back_L/R, Arachnid Leg_L1..L4 & Leg_R1..R4)',
    '    -> KneePivot -> [HockPivot ->] AnklePivot (foot/talon/tarsus tip)',
    '  - Wing_L/R_ShoulderPivot    : Articulated wing roots -> Wing_L/R_ElbowPivot (winged archetypes & batWings)',
    '  - Tail_Seg00..06_Pivot      : Multi-segment nested tail & 7-segment SerpentCoil chains + Tail_WeaponTip/StingerTip',
    '  - Body_AbdomenPivot         : Separate insectoid / arachnid abdomen pivot',
    '  - Back_CapePivot            : Separate flowing hood-cape pivot (hoodedStalker)',
    '',
    'Weapon-Ready Separated Teeth & Jaw Rig (Included in every .glb):',
    '  - Mask_CraniumAndPlate      : Static upper skull & bone mask plate (zero teeth mixed in)',
    '  - Mask_UpperTeeth           : Separate upper fang/tooth weapon group (UpperTooth_00..NN + saber fangs)',
    '  - Mask_LowerJawPivot        : Articulated lower jaw pivoted at the anatomical TMJ jaw hinge (+X opens jaw)',
    '    - Mask_LowerJawBone       : Lower sculpted bone mandible / split chin / lower beak',
    '    - Mask_LowerTeeth         : Separate lower fang/tooth weapon group (LowerTooth_00..NN + war tusks)',
    '  - Mask_PincerPivot_L/R      : Articulated lateral weapon pincer pivots (on insectMandible masks)',
    '',
    'Embedded Ready-to-Play glTF AnimationClips (6 clips in every .glb):',
    '  - Bite_Chomp, Bite_QuickSnap, Jaw_IdleSnarl',
    '  - Idle_Prowl, Walk_Locomotion, Attack_Slash',
    '',
    'Files:',
    ...catalog.map(
      (c) =>
        `  - ${c.file}  [${c.hollowClass}]  H=${c.dimensionsMeters.height}m  (${c.archetype} / ${c.maskStyle} / ${c.skinPalette})`,
    ),
    '',
    'Game Integration Tip:',
    '  Every limb, extra arm, spider leg, wing, segmented tail, abdomen, neck, and jaw/tooth group is',
    '  exported as a cleanly named, anatomically pivoted scene node (see hollow_randomizer_catalog.json',
    '  for each creature\'s exact bodyRigManifest & teethWeaponRig). Play the embedded clips directly or',
    '  drive any pivot node in Blender, Unreal Engine, Unity, Godot, or Roblox Studio.',
  ];
  zip.file('README.txt', readme.join('\n'));

  const zipBlob = await zip.generateAsync({ type: 'blob', compression: 'DEFLATE' });
  const filename = `HollowMaker_${packLabel}_${catalog.length}Unique.zip`;
  triggerDownload(zipBlob, filename);
  return { filename, bytes: zipBlob.size };
}

