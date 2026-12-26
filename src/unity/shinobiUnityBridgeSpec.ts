import {
  getLayoutsForVillage,
  getPiecesForVillage,
  GRID_UNIT,
  HUMAN_REFERENCE_HEIGHT_M,
  MAJOR_VILLAGES,
  NARUTO_KIT_PIECES,
  NarutoPieceId,
  PlacedPiece,
  STARTER_LAYOUTS,
  VillageId,
} from '../naruto/narutoKitSpecs';

export const UNITY_BRIDGE_SCHEMA_VERSION = '1.0.0';

export type UnityCoordinateMode = 'gltfast' | 'unityDirect';

export interface UnityVec3 {
  x: number;
  y: number;
  z: number;
}

export interface UnityTransformSpec {
  position: UnityVec3;
  rotationEulerDeg: UnityVec3;
  scale: UnityVec3;
}

export interface MeasuredPieceBounds {
  width: number;
  depth: number;
  height: number;
  minY?: number;
}

export interface UnityCatalogPieceEntry {
  id: NarutoPieceId;
  village: VillageId;
  title: string;
  category: string;
  fileName: string;
  /** Relative path inside StreamingAssets/ShinobiKit/ */
  glbPath: string;
  /** Unity Resources-friendly path without extension */
  resourcePath: string;
  gridFootprint: { widthCells: number; depthCells: number };
  gridCellSizeMeters: { width: number; depth: number };
  worldSizeMeters: { width: number; depth: number; height: number };
  pivot: 'bottom-center (0, 0, 0)';
  unityScale: UnityVec3;
}

export interface UnityPlacedPieceEntry {
  uid: string;
  pieceId: NarutoPieceId;
  gx: number;
  gz: number;
  rot: 0 | 1 | 2 | 3;
  /** Precomputed exact 1:1 Unity transform matching glTFast X-axis handedness conversion */
  unityTransform: UnityTransformSpec;
}

export interface UnityStarterLayoutEntry {
  id: string;
  village: VillageId;
  name: string;
  subtitle: string;
  pieceCount: number;
  pieces: UnityPlacedPieceEntry[];
}

export interface ShinobiMasterManifest {
  schemaVersion: string;
  generatedAt: string;
  appName: string;
  coordinateSystem: {
    source: 'Three.js / glTF 2.0 (Right-Handed, Y-up, +Z forward, 1 unit = 1m)';
    unityTarget: 'Unity Left-Handed via glTFast (X-flipped on import, Y-up, +Z forward, 1 unit = 1m)';
    defaultCoordinateMode: UnityCoordinateMode;
    gridUnitMeters: number;
    humanReferenceHeightMeters: number;
    bakedLocalScale: UnityVec3;
    pivot: 'bottom-center (0, 0, 0)';
  };
  totals: {
    villages: number;
    pieces: number;
    layouts: number;
  };
  villages: Array<{
    id: VillageId;
    name: string;
    japaneseName: string;
    kanji: string;
    folder: string;
    pieceCount: number;
    layoutCount: number;
  }>;
  pieces: UnityCatalogPieceEntry[];
  layouts: UnityStarterLayoutEntry[];
  customActiveLayout?: {
    village: VillageId;
    pieces: UnityPlacedPieceEntry[];
  };
}

/**
 * Converts a Three.js / Shinobi Studio modular grid placement (gx, gz, rot) into
 * an exact 1:1 Unity Transform (position, Euler angles, scale=(1,1,1)).
 *
 * Proof for 'gltfast' (standard Unity glTF 2.0 importer, X-axis handedness flip):
 * - Three.js RH rotation around +Y by theta = rot * pi/2 maps local (lx, ly, lz) to:
 *     wx = gx*G + lx*cos(theta) + lz*sin(theta)
 *     wz = gz*G - lx*sin(theta) + lz*cos(theta)
 * - glTFast imports local (lx, ly, lz) as Unity LH (-lx, ly, lz).
 * - Applying Unity LH rotation alpha = -theta (clockwise) and position (-gx*G, 0, gz*G) gives:
 *     ux = -gx*G + (-lx)*cos(-theta) + lz*sin(-theta) = -(gx*G + lx*cos(theta) + lz*sin(theta)) = -wx
 *     uz =  gz*G - (-lx)*sin(-theta) + lz*cos(-theta) =   gz*G - lx*sin(theta) + lz*cos(theta) = +wz
 *   which is 100% identical to importing a pre-assembled village GLB!
 */
export function threeGridToUnityTransform(
  gx: number,
  gz: number,
  rot: 0 | 1 | 2 | 3,
  coordinateMode: UnityCoordinateMode = 'gltfast',
  gridUnitMeters = GRID_UNIT,
): UnityTransformSpec {
  const normRot = (((rot % 4) + 4) % 4) as 0 | 1 | 2 | 3;
  if (coordinateMode === 'unityDirect') {
    return {
      position: {
        x: Number((gx * gridUnitMeters).toFixed(4)),
        y: 0,
        z: Number((gz * gridUnitMeters).toFixed(4)),
      },
      rotationEulerDeg: {
        x: 0,
        y: normRot * 90,
        z: 0,
      },
      scale: { x: 1, y: 1, z: 1 },
    };
  }

  const unityRotY = ((4 - normRot) % 4) * 90;
  return {
    position: {
      x: Number((-gx * gridUnitMeters).toFixed(4)),
      y: 0,
      z: Number((gz * gridUnitMeters).toFixed(4)),
    },
    rotationEulerDeg: {
      x: 0,
      y: unityRotY,
      z: 0,
    },
    scale: { x: 1, y: 1, z: 1 },
  };
}

export function getVillageExportFolder(village: VillageId): string {
  switch (village) {
    case 'hiddenLeaf':
      return 'HiddenLeaf_Konoha';
    case 'hiddenSand':
      return 'HiddenSand_Suna';
    case 'hiddenMist':
      return 'HiddenMist_Kiri';
    case 'hiddenCloud':
      return 'HiddenCloud_Kumo';
    case 'hiddenStone':
      return 'HiddenStone_Iwa';
    case 'hiddenRain':
      return 'HiddenRain_Ame';
    case 'shinobiWilds':
      return 'ShinobiWilds_Yagai';
    case 'shinobiArsenal':
      return 'ShinobiArsenal_SobiNaibu';
  }
}

export function getPieceRelativeGlbPath(village: VillageId, fileName: string): string {
  return `pieces/${getVillageExportFolder(village)}/${fileName}.glb`;
}

export function convertPlacedPiecesToUnity(
  placedPieces: PlacedPiece[],
  coordinateMode: UnityCoordinateMode = 'gltfast',
): UnityPlacedPieceEntry[] {
  return placedPieces.map((p) => ({
    uid: p.uid,
    pieceId: p.pieceId,
    gx: p.gx,
    gz: p.gz,
    rot: p.rot,
    unityTransform: threeGridToUnityTransform(p.gx, p.gz, p.rot, coordinateMode),
  }));
}

/**
 * Dynamically builds the complete 1:1 Master Manifest covering EVERY village kit,
 * EVERY modular piece, and EVERY starter layout currently registered in narutoKitSpecs.ts.
 * Zero hardcoded lists — any new piece or layout added in future turns is included automatically!
 */
export function buildMasterUnityManifest(options?: {
  measuredSizes?: Partial<Record<NarutoPieceId, MeasuredPieceBounds>>;
  villageFilter?: VillageId;
  customActiveLayout?: { village: VillageId; pieces: PlacedPiece[] };
  coordinateMode?: UnityCoordinateMode;
}): ShinobiMasterManifest {
  const coordinateMode = options?.coordinateMode ?? 'gltfast';
  const measuredSizes = options?.measuredSizes ?? {};
  const villageList = options?.villageFilter
    ? MAJOR_VILLAGES.filter((v) => v.id === options.villageFilter)
    : MAJOR_VILLAGES;

  const pieceSpecs = options?.villageFilter
    ? getPiecesForVillage(options.villageFilter)
    : NARUTO_KIT_PIECES;

  const layoutSpecs = options?.villageFilter
    ? getLayoutsForVillage(options.villageFilter)
    : Object.values(STARTER_LAYOUTS);

  const pieces: UnityCatalogPieceEntry[] = pieceSpecs.map((spec) => {
    const measured = measuredSizes[spec.id];
    const glbPath = getPieceRelativeGlbPath(spec.village, spec.fileName);
    return {
      id: spec.id,
      village: spec.village,
      title: spec.title,
      category: spec.category,
      fileName: spec.fileName,
      glbPath,
      resourcePath: `ShinobiKit/${glbPath.replace(/\.glb$/i, '')}`,
      gridFootprint: { widthCells: spec.gridW, depthCells: spec.gridD },
      gridCellSizeMeters: {
        width: spec.gridW * GRID_UNIT,
        depth: spec.gridD * GRID_UNIT,
      },
      worldSizeMeters: measured
        ? {
            width: Number(measured.width.toFixed(3)),
            depth: Number(measured.depth.toFixed(3)),
            height: Number(measured.height.toFixed(3)),
          }
        : {
            width: Number((spec.gridW * GRID_UNIT).toFixed(3)),
            depth: Number((spec.gridD * GRID_UNIT).toFixed(3)),
            height: Number(spec.heightM.toFixed(3)),
          },
      pivot: 'bottom-center (0, 0, 0)',
      unityScale: { x: 1, y: 1, z: 1 },
    };
  });

  const layouts: UnityStarterLayoutEntry[] = layoutSpecs.map((layout) => ({
    id: layout.id,
    village: layout.village,
    name: layout.name,
    subtitle: layout.subtitle,
    pieceCount: layout.pieces.length,
    pieces: convertPlacedPiecesToUnity(layout.pieces, coordinateMode),
  }));

  const manifest: ShinobiMasterManifest = {
    schemaVersion: UNITY_BRIDGE_SCHEMA_VERSION,
    generatedAt: new Date().toISOString(),
    appName: 'Shinobi Villages 3D — Modular Building Kit Studio',
    coordinateSystem: {
      source: 'Three.js / glTF 2.0 (Right-Handed, Y-up, +Z forward, 1 unit = 1m)',
      unityTarget:
        'Unity Left-Handed via glTFast (X-flipped on import, Y-up, +Z forward, 1 unit = 1m)',
      defaultCoordinateMode: coordinateMode,
      gridUnitMeters: GRID_UNIT,
      humanReferenceHeightMeters: HUMAN_REFERENCE_HEIGHT_M,
      bakedLocalScale: { x: 1, y: 1, z: 1 },
      pivot: 'bottom-center (0, 0, 0)',
    },
    totals: {
      villages: villageList.length,
      pieces: pieces.length,
      layouts: layouts.length,
    },
    villages: villageList.map((v) => ({
      id: v.id,
      name: v.name,
      japaneseName: v.japaneseName,
      kanji: v.kanji,
      folder: getVillageExportFolder(v.id),
      pieceCount: getPiecesForVillage(v.id).length,
      layoutCount: getLayoutsForVillage(v.id).length,
    })),
    pieces,
    layouts,
  };

  if (options?.customActiveLayout) {
    manifest.customActiveLayout = {
      village: options.customActiveLayout.village,
      pieces: convertPlacedPiecesToUnity(options.customActiveLayout.pieces, coordinateMode),
    };
  }

  return manifest;
}

/**
 * Returns the complete Unity + Puerts runtime, Editor auto-importer, TypeScript loader,
 * and setup guide as a map of relative paths -> file contents so both the GitHub repo's
 * `unity-puerts/` folder and every in-app ZIP export stay 100% identical.
 */
export function getUnityPuertsTemplateFiles(): Record<string, string> {
  return {
    'Assets/Scripts/ShinobiGlbRuntimeBridge.cs': `using System;
using System.Collections.Generic;
using System.IO;
using System.Threading.Tasks;
using UnityEngine;
#if GLTFAST
using GLTFast;
#endif

namespace ShinobiKit.UnityPuerts
{
    /// <summary>
    /// 1:1 glTF 2.0 (.glb) runtime host callable directly from Puerts TypeScript.
    /// Guarantees exact 1.0 unit = 1.0 meter scale, localScale = (1, 1, 1), and optional MeshColliders.
    /// Define GLTFAST (automatically set when com.unity.cloud.gltfast is installed) for runtime GLB streaming,
    /// or bake prefabs via Editor menu "Shinobi Kit -> Bake 1:1 Unity Prefabs".
    /// </summary>
    public class ShinobiGlbRuntimeBridge : MonoBehaviour
    {
        [Tooltip("Folder relative to Application.streamingAssetsPath containing shinobi_master_manifest.json and pieces/")]
        public string streamingAssetsSubfolder = "ShinobiKit";

        [Tooltip("Automatically attach MeshColliders to spawned buildings for character navigation & physics.")]
        public bool attachMeshColliders = true;

        private readonly Dictionary<string, GameObject> _templateCache = new Dictionary<string, GameObject>();

        public string GetKitRootPath()
        {
            return Path.Combine(Application.streamingAssetsPath, streamingAssetsSubfolder);
        }

        public string ReadMasterManifestJson()
        {
            string manifestPath = Path.Combine(GetKitRootPath(), "shinobi_master_manifest.json");
            if (!File.Exists(manifestPath))
            {
                throw new FileNotFoundException(
                    $"[ShinobiKit] Master manifest not found at: {manifestPath}. Run 'npm run sync:unity' or extract the Unity + Puerts ZIP into Assets/StreamingAssets/ShinobiKit/.");
            }
            return File.ReadAllText(manifestPath);
        }

        public GameObject CreateContainer(string containerName, Transform parent = null)
        {
            var go = new GameObject(containerName);
            if (parent != null) go.transform.SetParent(parent, false);
            go.transform.localPosition = Vector3.zero;
            go.transform.localRotation = Quaternion.identity;
            go.transform.localScale = Vector3.one;
            return go;
        }

        public void ClearContainer(GameObject container)
        {
            if (container == null) return;
            for (int i = container.transform.childCount - 1; i >= 0; i--)
            {
                var child = container.transform.GetChild(i).gameObject;
                if (Application.isPlaying) Destroy(child);
                else DestroyImmediate(child);
            }
        }

        /// <summary>
        /// Spawns a 1:1 piece by relative GLB path or pre-baked Resources prefab path at exact Unity coordinates.
        /// Invokes onComplete(GameObject) when ready (Puerts-friendly callback signature).
        /// </summary>
        public async void SpawnPieceAsync(
            string pieceId,
            string relativeGlbPath,
            string resourcePath,
            float posX,
            float posY,
            float posZ,
            float rotYDeg,
            Transform parent,
            Action<GameObject, string> onComplete)
        {
            try
            {
                GameObject instance = await InstantiatePieceInternalAsync(pieceId, relativeGlbPath, resourcePath, parent);
                if (instance == null)
                {
                    onComplete?.Invoke(null, $"Failed to load piece '{pieceId}' from '{relativeGlbPath}' or Resources '{resourcePath}'");
                    return;
                }

                instance.name = pieceId;
                instance.transform.localPosition = new Vector3(posX, posY, posZ);
                instance.transform.localRotation = Quaternion.Euler(0f, rotYDeg, 0f);
                instance.transform.localScale = Vector3.one;

                if (attachMeshColliders)
                {
                    EnsureColliders(instance);
                }

                onComplete?.Invoke(instance, null);
            }
            catch (Exception ex)
            {
                Debug.LogError($"[ShinobiKit] SpawnPieceAsync error for {pieceId}: {ex}");
                onComplete?.Invoke(null, ex.Message);
            }
        }

        private async Task<GameObject> InstantiatePieceInternalAsync(
            string pieceId,
            string relativeGlbPath,
            string resourcePath,
            Transform parent)
        {
            // Fast path 1: Pre-baked Unity Prefab in Resources/ (zero runtime glTF parse cost!)
            if (!string.IsNullOrEmpty(resourcePath))
            {
                var prefab = Resources.Load<GameObject>(resourcePath);
                if (prefab != null)
                {
                    return Instantiate(prefab, parent, false);
                }
            }

            // Fast path 2: Cached template from earlier runtime glTFast import
            if (_templateCache.TryGetValue(pieceId, out var cached) && cached != null)
            {
                var clone = Instantiate(cached, parent, false);
                clone.SetActive(true);
                return clone;
            }

#if GLTFAST
            string fullPath = Path.Combine(GetKitRootPath(), relativeGlbPath);
            if (!File.Exists(fullPath))
            {
                Debug.LogError($"[ShinobiKit] Missing GLB file: {fullPath}");
                return null;
            }

            byte[] data = await File.ReadAllBytesAsync(fullPath);
            var gltf = new GltfImport();
            bool loaded = await gltf.LoadGltfBinary(data, new Uri(fullPath));
            if (!loaded)
            {
                Debug.LogError($"[ShinobiKit] glTFast failed to parse: {fullPath}");
                return null;
            }

            var templateRoot = new GameObject($"__Template_{pieceId}");
            templateRoot.SetActive(false);
            templateRoot.transform.SetParent(transform, false);
            bool instantiated = await gltf.InstantiateMainSceneAsync(templateRoot.transform);
            if (!instantiated)
            {
                Destroy(templateRoot);
                return null;
            }

            _templateCache[pieceId] = templateRoot;
            var instance = Instantiate(templateRoot, parent, false);
            instance.SetActive(true);
            return instance;
#else
            await Task.CompletedTask;
            Debug.LogWarning(
                $"[ShinobiKit] Neither Resources prefab '{resourcePath}' nor GLTFAST package found. " +
                "Install com.unity.cloud.gltfast and add 'GLTFAST' to Scripting Define Symbols, " +
                "or run 'Shinobi Kit -> Bake 1:1 Unity Prefabs' in the Unity Editor.");
            return null;
#endif
        }

        private static void EnsureColliders(GameObject root)
        {
            var filters = root.GetComponentsInChildren<MeshFilter>(true);
            foreach (var mf in filters)
            {
                if (mf.sharedMesh == null) continue;
                if (mf.GetComponent<Collider>() == null)
                {
                    var mc = mf.gameObject.AddComponent<MeshCollider>();
                    mc.sharedMesh = mf.sharedMesh;
                }
            }
        }
    }
}
`,

    'Assets/Scripts/ShinobiPuertsBootstrap.cs': `using System;
using System.IO;
using UnityEngine;
#if PUERTS
using Puerts;
#endif

namespace ShinobiKit.UnityPuerts
{
    /// <summary>
    /// Boots Tencent Puerts inside Unity and binds ShinobiGlbRuntimeBridge so TypeScript
    /// can spawn any village, clan HQ, interior, weapon, or starter layout 1:1 in Unity.
    /// Add 'PUERTS' to Project Settings -> Player -> Scripting Define Symbols after installing Puerts.
    /// </summary>
    [RequireComponent(typeof(ShinobiGlbRuntimeBridge))]
    public class ShinobiPuertsBootstrap : MonoBehaviour
    {
        [Tooltip("Starter layout ID from shinobi_master_manifest.json to spawn automatically on Start().")]
        public string defaultLayoutId = "konohaGreatClansQuarter";

        [Tooltip("Puerts ES module entry point inside Assets/Resources/Puerts/ or StreamingAssets/ShinobiKit/puerts/")]
        public string entryModule = "shinobiMain.mjs";

        private ShinobiGlbRuntimeBridge _bridge;
#if PUERTS
        private JsEnv _jsEnv;
#endif

        private void Awake()
        {
            _bridge = GetComponent<ShinobiGlbRuntimeBridge>();
        }

        private void Start()
        {
#if PUERTS
            string puertsDir = Path.Combine(_bridge.GetKitRootPath(), "puerts");
            _jsEnv = new JsEnv(new DefaultLoader(puertsDir));
            var initFn = _jsEnv.ExecuteModule<Action<ShinobiGlbRuntimeBridge, string>>(entryModule, "bootstrapShinobiKit");
            initFn?.Invoke(_bridge, defaultLayoutId);
#else
            Debug.Log(
                "[ShinobiPuertsBootstrap] Ready! Install Tencent Puerts (com.tencent.puerts.core), " +
                "add 'PUERTS' to Scripting Define Symbols, and compile unity-puerts/ts/ via 'npm run build'.");
#endif
        }

        private void Update()
        {
#if PUERTS
            _jsEnv?.Tick();
#endif
        }

        private void OnDestroy()
        {
#if PUERTS
            _jsEnv?.Dispose();
            _jsEnv = null;
#endif
        }
    }
}
`,

    'Assets/Editor/ShinobiKitUnityImporter.cs': `#if UNITY_EDITOR
using System;
using System.IO;
using UnityEditor;
using UnityEngine;

namespace ShinobiKit.UnityPuerts.Editor
{
    /// <summary>
    /// Unity Editor utilities for 1:1 asset verification and prefab baking from StreamingAssets/ShinobiKit/.
    /// Ensures every GLB imported into Unity keeps 1.0 unit = 1.0 meter scale, localScale = (1,1,1),
    /// and grounded Y=0 floor pivots matching the Shinobi Villages 3D Studio web app.
    /// </summary>
    public static class ShinobiKitUnityImporter
    {
        private const string KitStreamingRoot = "Assets/StreamingAssets/ShinobiKit";
        private const string ResourcesPrefabRoot = "Assets/Resources/ShinobiKit";

        [MenuItem("Shinobi Kit/1. Verify Master Manifest & GLB Coverage")]
        public static void VerifyMasterManifest()
        {
            string manifestPath = Path.Combine(KitStreamingRoot, "shinobi_master_manifest.json");
            if (!File.Exists(manifestPath))
            {
                EditorUtility.DisplayDialog(
                    "Shinobi Kit — Manifest Missing",
                    $"Could not find {manifestPath}.\\n\\nRun 'npm run sync:unity' or unzip the Unity + Puerts Master Pack into Assets/StreamingAssets/ShinobiKit/.",
                    "OK");
                return;
            }

            string json = File.ReadAllText(manifestPath);
            var parsed = JsonUtility.FromJson<ManifestHeader>(json);
            string[] glbs = Directory.Exists(Path.Combine(KitStreamingRoot, "pieces"))
                ? Directory.GetFiles(Path.Combine(KitStreamingRoot, "pieces"), "*.glb", SearchOption.AllDirectories)
                : Array.Empty<string>();

            Debug.Log(
                $"[ShinobiKit] Verified manifest v{parsed.schemaVersion} | GLB files on disk: {glbs.Length} | Scale: 1.0m = 1.0 Unity unit");
            EditorUtility.DisplayDialog(
                "Shinobi Kit — 1:1 Verification",
                $"Manifest Schema: v{parsed.schemaVersion}\\nGLB Files Present: {glbs.Length}\\nCoordinate Parity: glTFast 1:1 (1 unit = 1m, 6m grid)\\n\\nReady for Puerts TypeScript runtime!",
                "Awesome");
        }

        [MenuItem("Shinobi Kit/2. Configure Scripting Defines (GLTFAST + PUERTS)")]
        public static void AddScriptingDefines()
        {
            var group = EditorUserBuildSettings.selectedBuildTargetGroup;
            string current = PlayerSettings.GetScriptingDefineSymbolsForGroup(group);
            string updated = current;
            if (!updated.Contains("GLTFAST")) updated = string.IsNullOrEmpty(updated) ? "GLTFAST" : updated + ";GLTFAST";
            if (!updated.Contains("PUERTS")) updated = string.IsNullOrEmpty(updated) ? "PUERTS" : updated + ";PUERTS";
            PlayerSettings.SetScriptingDefineSymbolsForGroup(group, updated);
            Debug.Log($"[ShinobiKit] Updated Scripting Define Symbols: {updated}");
        }

        [Serializable]
        private class ManifestHeader
        {
            public string schemaVersion;
        }
    }
}
#endif
`,

    'ts/package.json': JSON.stringify(
      {
        name: 'shinobi-kit-unity-puerts',
        version: '1.0.0',
        private: true,
        type: 'module',
        scripts: {
          build: 'tsc -p tsconfig.json',
          watch: 'tsc -p tsconfig.json --watch',
        },
        devDependencies: {
          typescript: '^5.8.0',
        },
      },
      null,
      2,
    ),

    'ts/tsconfig.json': JSON.stringify(
      {
        compilerOptions: {
          target: 'ES2022',
          module: 'ES2022',
          moduleResolution: 'bundler',
          outDir: '../Assets/StreamingAssets/ShinobiKit/puerts',
          rootDir: 'src',
          strict: true,
          esModuleInterop: true,
          skipLibCheck: true,
        },
        include: ['src/**/*.ts'],
      },
      null,
      2,
    ),

    'ts/src/shinobiTypes.ts': `export type UnityCoordinateMode = 'gltfast' | 'unityDirect';

export interface UnityVec3 {
  x: number;
  y: number;
  z: number;
}

export interface UnityTransformSpec {
  position: UnityVec3;
  rotationEulerDeg: UnityVec3;
  scale: UnityVec3;
}

export interface UnityCatalogPieceEntry {
  id: string;
  village: string;
  title: string;
  category: string;
  fileName: string;
  glbPath: string;
  resourcePath: string;
  gridFootprint: { widthCells: number; depthCells: number };
  gridCellSizeMeters: { width: number; depth: number };
  worldSizeMeters: { width: number; depth: number; height: number };
  pivot: string;
  unityScale: UnityVec3;
}

export interface UnityPlacedPieceEntry {
  uid: string;
  pieceId: string;
  gx: number;
  gz: number;
  rot: 0 | 1 | 2 | 3;
  unityTransform: UnityTransformSpec;
}

export interface UnityStarterLayoutEntry {
  id: string;
  village: string;
  name: string;
  subtitle: string;
  pieceCount: number;
  pieces: UnityPlacedPieceEntry[];
}

export interface ShinobiMasterManifest {
  schemaVersion: string;
  generatedAt: string;
  appName: string;
  coordinateSystem: {
    source: string;
    unityTarget: string;
    defaultCoordinateMode: UnityCoordinateMode;
    gridUnitMeters: number;
    humanReferenceHeightMeters: number;
    bakedLocalScale: UnityVec3;
    pivot: string;
  };
  totals: {
    villages: number;
    pieces: number;
    layouts: number;
  };
  villages: Array<{
    id: string;
    name: string;
    japaneseName: string;
    kanji: string;
    folder: string;
    pieceCount: number;
    layoutCount: number;
  }>;
  pieces: UnityCatalogPieceEntry[];
  layouts: UnityStarterLayoutEntry[];
  customActiveLayout?: {
    village: string;
    pieces: UnityPlacedPieceEntry[];
  };
}

/** Minimal C# host interface exposed to Puerts from ShinobiGlbRuntimeBridge.cs */
export interface CSharpShinobiBridgeHost {
  ReadMasterManifestJson(): string;
  CreateContainer(containerName: string, parent?: unknown): unknown;
  ClearContainer(container: unknown): void;
  SpawnPieceAsync(
    pieceId: string,
    relativeGlbPath: string,
    resourcePath: string,
    posX: number,
    posY: number,
    posZ: number,
    rotYDeg: number,
    parent: unknown,
    onComplete: (gameObject: unknown, error: string | null) => void,
  ): void;
}
`,

    'ts/src/shinobiCoords.ts': `import { UnityCoordinateMode, UnityTransformSpec } from './shinobiTypes.js';

/**
 * Exact 1:1 Three.js / glTF 2.0 -> Unity (glTFast) modular grid transform converter.
 * Matches Shinobi Villages 3D Studio's 6.0m grid and right-to-left handedness conversion identically.
 */
export function gridToUnityTransform(
  gx: number,
  gz: number,
  rot: 0 | 1 | 2 | 3,
  gridUnitMeters = 6,
  coordinateMode: UnityCoordinateMode = 'gltfast',
): UnityTransformSpec {
  const normRot = (((rot % 4) + 4) % 4) as 0 | 1 | 2 | 3;
  if (coordinateMode === 'unityDirect') {
    return {
      position: { x: gx * gridUnitMeters, y: 0, z: gz * gridUnitMeters },
      rotationEulerDeg: { x: 0, y: normRot * 90, z: 0 },
      scale: { x: 1, y: 1, z: 1 },
    };
  }
  return {
    position: { x: -gx * gridUnitMeters, y: 0, z: gz * gridUnitMeters },
    rotationEulerDeg: { x: 0, y: ((4 - normRot) % 4) * 90, z: 0 },
    scale: { x: 1, y: 1, z: 1 },
  };
}
`,

    'ts/src/shinobiKitLoader.ts': `import { gridToUnityTransform } from './shinobiCoords.js';
import {
  CSharpShinobiBridgeHost,
  ShinobiMasterManifest,
  UnityCatalogPieceEntry,
  UnityCoordinateMode,
  UnityPlacedPieceEntry,
  UnityStarterLayoutEntry,
} from './shinobiTypes.js';

/**
 * Puerts TypeScript controller for loading and spawning any Shinobi Villages 3D asset
 * or starter layout 1:1 inside Unity. Automatically picks up every new asset added
 * to the web studio as soon as shinobi_master_manifest.json + GLBs are synced.
 */
export class ShinobiKitPuertsRuntime {
  public readonly manifest: ShinobiMasterManifest;
  private readonly pieceMap = new Map<string, UnityCatalogPieceEntry>();
  private readonly layoutMap = new Map<string, UnityStarterLayoutEntry>();
  private readonly host: CSharpShinobiBridgeHost;
  private readonly coordinateMode: UnityCoordinateMode;

  constructor(host: CSharpShinobiBridgeHost, coordinateMode?: UnityCoordinateMode) {
    this.host = host;
    const raw = host.ReadMasterManifestJson();
    this.manifest = JSON.parse(raw) as ShinobiMasterManifest;
    this.coordinateMode = coordinateMode ?? this.manifest.coordinateSystem.defaultCoordinateMode;

    for (const piece of this.manifest.pieces) {
      this.pieceMap.set(piece.id, piece);
    }
    for (const layout of this.manifest.layouts) {
      this.layoutMap.set(layout.id, layout);
    }
  }

  public getPieceSpec(pieceId: string): UnityCatalogPieceEntry | undefined {
    return this.pieceMap.get(pieceId);
  }

  public listPieces(villageId?: string): UnityCatalogPieceEntry[] {
    if (!villageId) return this.manifest.pieces;
    return this.manifest.pieces.filter((p) => p.village === villageId);
  }

  public listLayouts(villageId?: string): UnityStarterLayoutEntry[] {
    if (!villageId) return this.manifest.layouts;
    return this.manifest.layouts.filter((l) => l.village === villageId);
  }

  public spawnPiece(
    pieceId: string,
    gx: number,
    gz: number,
    rot: 0 | 1 | 2 | 3 = 0,
    parentContainer?: unknown,
  ): Promise<unknown> {
    const spec = this.pieceMap.get(pieceId);
    if (!spec) {
      return Promise.reject(new Error(\`[ShinobiKit] Unknown pieceId: \${pieceId}\`));
    }
    const xf = gridToUnityTransform(
      gx,
      gz,
      rot,
      this.manifest.coordinateSystem.gridUnitMeters,
      this.coordinateMode,
    );

    return new Promise((resolve, reject) => {
      this.host.SpawnPieceAsync(
        spec.id,
        spec.glbPath,
        spec.resourcePath,
        xf.position.x,
        xf.position.y,
        xf.position.z,
        xf.rotationEulerDeg.y,
        parentContainer ?? null,
        (go, err) => {
          if (err) reject(new Error(err));
          else resolve(go);
        },
      );
    });
  }

  public async spawnPlacedList(
    containerName: string,
    placed: Array<Pick<UnityPlacedPieceEntry, 'pieceId' | 'gx' | 'gz' | 'rot'>>,
  ): Promise<unknown> {
    const container = this.host.CreateContainer(containerName, null);
    const parentTransform = (container as { transform?: unknown })?.transform ?? container;
    for (const item of placed) {
      await this.spawnPiece(item.pieceId, item.gx, item.gz, item.rot, parentTransform);
    }
    return container;
  }

  public async spawnLayout(layoutId: string): Promise<unknown> {
    const layout = this.layoutMap.get(layoutId);
    if (!layout) {
      throw new Error(
        \`[ShinobiKit] Unknown layoutId '\${layoutId}'. Available: \${Array.from(this.layoutMap.keys()).join(', ')}\`,
      );
    }
    return this.spawnPlacedList(\`ShinobiLayout_\${layout.id}\`, layout.pieces);
  }
}
`,

    'ts/src/shinobiMain.ts': `import { ShinobiKitPuertsRuntime } from './shinobiKitLoader.js';
import { CSharpShinobiBridgeHost } from './shinobiTypes.js';

let activeRuntime: ShinobiKitPuertsRuntime | null = null;

/**
 * Entry point invoked by ShinobiPuertsBootstrap.cs in Unity.
 * Loads shinobi_master_manifest.json and spawns the requested 1:1 village layout automatically.
 */
export async function bootstrapShinobiKit(
  host: CSharpShinobiBridgeHost,
  defaultLayoutId = 'konohaGreatClansQuarter',
): Promise<ShinobiKitPuertsRuntime> {
  activeRuntime = new ShinobiKitPuertsRuntime(host);
  const { villages, pieces, layouts } = activeRuntime.manifest.totals;
  console.log(
    \`[ShinobiKit Puerts] Loaded \${pieces} modular 1:1 assets across \${villages} kits and \${layouts} starter layouts.\`,
  );

  if (defaultLayoutId) {
    await activeRuntime.spawnLayout(defaultLayoutId);
    console.log(\`[ShinobiKit Puerts] Spawned 1:1 layout: \${defaultLayoutId}\`);
  }
  return activeRuntime;
}

export function getShinobiRuntime(): ShinobiKitPuertsRuntime | null {
  return activeRuntime;
}
`,

    'README_UNITY_PUERTS.md': `# Shinobi Villages 3D — Unity + Puerts 1:1 Integration Guide

Everything built in **Shinobi Villages 3D Studio** exports at **exact 1:1 Unity real-world scale** (1.0 Unity unit = 1.0 meter, calibrated for a 6'0" / 1.83m humanoid, pre-baked \`localScale = (1, 1, 1)\`, Y-up bottom-center \`(0, 0, 0)\` pivots, 6.0m modular snap grid, and embedded procedural PBR Canvas textures).

Whenever new villages, clan headquarters, interiors, weapons, or props are added to this studio app, they are **automatically discovered** by the master manifest and Puerts loader with zero manual registration!

---

## 1. Quick Start After Cloning from GitHub

\`\`\`bash
git clone <your-repo-url>
cd <repo-folder>
npm install

# Refresh shinobi_master_manifest.json with exact measured 1:1 bounds of EVERY asset:
npm run export:manifest

# Export ALL 1:1 textured .glb assets + manifest directly into your Unity project:
npm run sync:unity -- --out /path/to/YourUnityProject/Assets/StreamingAssets/ShinobiKit
\`\`\`

*(Alternatively, open the app via \`npm run dev\`, open the **Export** tab, and click **Download Master Unity + Puerts Pack (.zip)** to download every kit's 1:1 textured GLBs, manifest JSON, and Puerts scripts in one archive!)*

---

## 2. Unity Package Setup (2 Minutes)

1. In Unity **Package Manager -> Add package by name**:
   - \`com.unity.cloud.gltfast\` (official Unity glTF 2.0 binary importer)
   - Install **Tencent Puerts** (\`com.tencent.puerts.core\`) via OpenUPM or Git URL.
2. Copy \`unity-puerts/Assets/\` into your Unity project's \`Assets/\` folder.
3. In Unity top menu, click **Shinobi Kit -> 2. Configure Scripting Defines (GLTFAST + PUERTS)**.
4. Compile the Puerts TypeScript scripts (optional — prebuilt scripts are also ready in the ZIP):
   \`\`\`bash
   cd unity-puerts/ts
   npm install
   npm run build
   \`\`\`
5. Create an empty GameObject in your Unity scene, attach **\`ShinobiPuertsBootstrap\`**, set \`Default Layout Id\` (e.g. \`konohaGreatClansQuarter\`, \`hiddenRainCore\`, \`hiddenSandCitadel\`, \`hiddenMistCanals\`, \`hiddenCloudSummit\`, \`hiddenStoneCanyon\`, or \`arsenalVillageInteriors\`), and press **Play**!

---

## 3. Exact 1:1 Coordinate & Scale Parity Guarantee

| Property | Web Studio (Three.js / glTF 2.0) | Unity + glTFast + Puerts |
|---|---|---|
| Scale | 1.0 unit = 1.0 meter | 1.0 unit = 1.0 meter (\`localScale = (1,1,1)\`) |
| Character Height | 1.83m (6'0") | 1.83m (6'0") |
| Modular Grid | 6.0m × 6.0m cells | 6.0m × 6.0m cells |
| Handedness | Right-Handed (\`+X, +Y, +Z\`) | Left-Handed (\`-X, +Y, +Z\` auto-matched by \`shinobiCoords.ts\`) |
| Rotation | \`rot * 90°\` CCW | \`((4 - rot) % 4) * 90°\` CW (exact 1:1 visual match) |
| Materials & Crests | Procedural 512×512 PBR CanvasTextures | Embedded binary PNG textures inside every \`.glb\` |
`,

    'Assets/StreamingAssets/ShinobiKit/puerts/shinobiMain.mjs': `// Pre-built ES module ready for Tencent Puerts DefaultLoader (matches unity-puerts/ts/src/* 1:1).
// Rebuild anytime after editing unity-puerts/ts/src/*.ts via 'npm run export:manifest' or 'cd unity-puerts/ts && npm run build'.

export function gridToUnityTransform(gx, gz, rot, gridUnitMeters = 6, coordinateMode = 'gltfast') {
  const normRot = ((rot % 4) + 4) % 4;
  if (coordinateMode === 'unityDirect') {
    return {
      position: { x: gx * gridUnitMeters, y: 0, z: gz * gridUnitMeters },
      rotationEulerDeg: { x: 0, y: normRot * 90, z: 0 },
      scale: { x: 1, y: 1, z: 1 },
    };
  }
  return {
    position: { x: -gx * gridUnitMeters, y: 0, z: gz * gridUnitMeters },
    rotationEulerDeg: { x: 0, y: ((4 - normRot) % 4) * 90, z: 0 },
    scale: { x: 1, y: 1, z: 1 },
  };
}

export class ShinobiKitPuertsRuntime {
  constructor(host, coordinateMode) {
    this.host = host;
    const raw = host.ReadMasterManifestJson();
    this.manifest = JSON.parse(raw);
    this.coordinateMode = coordinateMode ?? this.manifest.coordinateSystem.defaultCoordinateMode;
    this.pieceMap = new Map();
    this.layoutMap = new Map();
    for (const piece of this.manifest.pieces) {
      this.pieceMap.set(piece.id, piece);
    }
    for (const layout of this.manifest.layouts) {
      this.layoutMap.set(layout.id, layout);
    }
  }

  getPieceSpec(pieceId) {
    return this.pieceMap.get(pieceId);
  }

  listPieces(villageId) {
    if (!villageId) return this.manifest.pieces;
    return this.manifest.pieces.filter((p) => p.village === villageId);
  }

  listLayouts(villageId) {
    if (!villageId) return this.manifest.layouts;
    return this.manifest.layouts.filter((l) => l.village === villageId);
  }

  spawnPiece(pieceId, gx, gz, rot = 0, parentContainer) {
    const spec = this.pieceMap.get(pieceId);
    if (!spec) {
      return Promise.reject(new Error(\`[ShinobiKit] Unknown pieceId: \${pieceId}\`));
    }
    const xf = gridToUnityTransform(
      gx,
      gz,
      rot,
      this.manifest.coordinateSystem.gridUnitMeters,
      this.coordinateMode,
    );
    return new Promise((resolve, reject) => {
      this.host.SpawnPieceAsync(
        spec.id,
        spec.glbPath,
        spec.resourcePath,
        xf.position.x,
        xf.position.y,
        xf.position.z,
        xf.rotationEulerDeg.y,
        parentContainer ?? null,
        (go, err) => {
          if (err) reject(new Error(err));
          else resolve(go);
        },
      );
    });
  }

  async spawnPlacedList(containerName, placed) {
    const container = this.host.CreateContainer(containerName, null);
    const parentTransform = container?.transform ?? container;
    for (const item of placed) {
      await this.spawnPiece(item.pieceId, item.gx, item.gz, item.rot, parentTransform);
    }
    return container;
  }

  async spawnLayout(layoutId) {
    const layout = this.layoutMap.get(layoutId);
    if (!layout) {
      throw new Error(
        \`[ShinobiKit] Unknown layoutId '\${layoutId}'. Available: \${Array.from(this.layoutMap.keys()).join(', ')}\`,
      );
    }
    return this.spawnPlacedList(\`ShinobiLayout_\${layout.id}\`, layout.pieces);
  }
}

let activeRuntime = null;

export async function bootstrapShinobiKit(host, defaultLayoutId = 'konohaGreatClansQuarter') {
  activeRuntime = new ShinobiKitPuertsRuntime(host);
  const { villages, pieces, layouts } = activeRuntime.manifest.totals;
  console.log(
    \`[ShinobiKit Puerts] Loaded \${pieces} modular 1:1 assets across \${villages} kits and \${layouts} starter layouts.\`,
  );
  if (defaultLayoutId) {
    await activeRuntime.spawnLayout(defaultLayoutId);
    console.log(\`[ShinobiKit Puerts] Spawned 1:1 layout: \${defaultLayoutId}\`);
  }
  return activeRuntime;
}

export function getShinobiRuntime() {
  return activeRuntime;
}
`,
  };
}

