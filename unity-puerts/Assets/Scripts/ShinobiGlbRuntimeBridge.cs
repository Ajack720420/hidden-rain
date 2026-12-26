using System;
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
