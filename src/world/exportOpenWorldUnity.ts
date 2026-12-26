import * as THREE from 'three';
import JSZip from 'jszip';
import { buildAnyNarutoPiece, NarutoStudioPalettes } from '../naruto/buildNarutoPiece';
import { exportObjectToGlbBuffer } from '../naruto/exportNarutoGlb';
import {
  buildUnityOpenWorldManifest,
  encodeTerrainHeightmapRaw16,
  OpenWorldBlueprintSchematic,
  OpenWorldProject,
  OpenWorldTerrain,
  serializeOpenWorldProject,
  TERRAIN_LAYERS,
} from './openWorldModel';

const LAYER_RGB: Array<[number, number, number]> = [
  '#2f4d3b', // 0: Deep damp coastal rainforest moss & hillside turf
  '#4e585d', // 1: Rain-dampened Kirigakure slate-earth courtyard & garden terrace
  '#67747d', // 2: Rain-washed Kirigakure slate flagstone street & plaza
  '#3a474f', // 3: Craggy weathered Land of Water mountain slate cliff
  '#6c6d63', // 4: Damp coastal shingle & quay embankment
  '#1b3d4a', // 5: Deep emerald-slate canal & harbor bed
].map((hex) => {
  const c = new THREE.Color(hex);
  return [c.r, c.g, c.b];
});

export function createTerrainDetailAlbedoTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 512;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    ctx.fillStyle = '#e6eae8';
    ctx.fillRect(0, 0, 512, 512);

    // Subtle weathered Kirigakure slate flagstone courses & natural stone grain
    const rows = 16;
    const rowH = 512 / rows;
    for (let r = 0; r < rows; r++) {
      const y = r * rowH;
      const offset = (r % 2) * 24;
      let x = -offset;
      let col = 0;
      while (x < 512) {
        const w = 36 + (((r * 19 + col * 31) % 3) * 14);
        const shade = 216 + (((r * 23 + col * 41) % 24));
        ctx.fillStyle = `rgb(${shade},${shade + 2},${shade + 3})`;
        ctx.fillRect(x + 1, y + 1, w - 2, rowH - 2);
        // Subtle damp mortar joint line
        ctx.strokeStyle = 'rgba(72, 86, 92, 0.24)';
        ctx.lineWidth = 1.4;
        ctx.strokeRect(x + 0.5, y + 0.5, w - 1, rowH - 1);
        x += w;
        col++;
      }
    }

    // Organic coastal mineral & rain-stain micro-grain across all tiles
    for (let i = 0; i < 6400; i++) {
      const px = (i * 89) % 512;
      const py = (i * 137 + Math.floor(i / 512) * 29) % 512;
      const w = 2 + (i % 7);
      const h = 2 + ((i * 5) % 6);
      const dark = i % 3 === 0;
      ctx.fillStyle = dark ? 'rgba(64, 78, 82, 0.14)' : 'rgba(255, 255, 252, 0.12)';
      ctx.fillRect(px, py, w, h);
    }
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(68, 68);
  tex.generateMipmaps = true;
  tex.minFilter = THREE.LinearMipmapLinearFilter;
  tex.magFilter = THREE.LinearFilter;
  return tex;
}

export function createTerrainMicroBumpTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 512;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    ctx.fillStyle = '#848484';
    ctx.fillRect(0, 0, 512, 512);
    const rows = 16;
    const rowH = 512 / rows;
    for (let r = 0; r < rows; r++) {
      const y = r * rowH;
      const offset = (r % 2) * 24;
      let x = -offset;
      let col = 0;
      while (x < 512) {
        const w = 36 + (((r * 19 + col * 31) % 3) * 14);
        const hVal = 128 + (((r * 17 + col * 29) % 24) - 10);
        ctx.fillStyle = `rgb(${hVal},${hVal},${hVal})`;
        ctx.fillRect(x + 2, y + 2, w - 4, rowH - 4);
        ctx.strokeStyle = 'rgb(74,74,74)';
        ctx.lineWidth = 2;
        ctx.strokeRect(x + 0.5, y + 0.5, w - 1, rowH - 1);
        x += w;
        col++;
      }
    }
    for (let i = 0; i < 4200; i++) {
      const px = (i * 73) % 512;
      const py = (i * 113 + Math.floor(i / 512) * 23) % 512;
      const v = 96 + ((i * 29) % 64);
      ctx.fillStyle = `rgb(${v},${v},${v})`;
      ctx.fillRect(px, py, 2 + (i % 4), 2 + ((i * 3) % 4));
    }
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(68, 68);
  tex.generateMipmaps = true;
  tex.minFilter = THREE.LinearMipmapLinearFilter;
  tex.magFilter = THREE.LinearFilter;
  return tex;
}

/**
 * Updates a PlaneGeometry (rotated -PI/2 around X) in-place with sculpted heights,
 * vertex colors (grass, dirt, stone road, cliff rock, sand, riverbed), and smooth normals.
 */
export function syncTerrainGeometryFromData(
  geo: THREE.BufferGeometry,
  terrain: OpenWorldTerrain,
): void {
  const { resolution, heights, splats, waterLevel, sizeM } = terrain;
  const posAttr = geo.getAttribute('position') as THREE.BufferAttribute;
  const count = resolution * resolution;
  let colorAttr = geo.getAttribute('color') as THREE.BufferAttribute | undefined;
  if (!colorAttr || colorAttr.count !== count) {
    colorAttr = new THREE.BufferAttribute(new Float32Array(count * 3), 3);
    geo.setAttribute('color', colorAttr);
  }

  const half = sizeM * 0.5;
  const step = sizeM / (resolution - 1);

  for (let iz = 0; iz < resolution; iz++) {
    const wz = -half + iz * step;
    for (let ix = 0; ix < resolution; ix++) {
      const wx = -half + ix * step;
      const idx = iz * resolution + ix;
      const h = heights[idx];
      posAttr.setXYZ(idx, wx, h, wz);

      // Compute local slope for natural cliff-face tinting & elevation tonal variation
      const hL = heights[iz * resolution + Math.max(0, ix - 1)];
      const hR = heights[iz * resolution + Math.min(resolution - 1, ix + 1)];
      const hU = heights[Math.max(0, iz - 1) * resolution + ix];
      const hD = heights[Math.min(resolution - 1, iz + 1) * resolution + ix];
      const slope = Math.hypot((hR - hL) / (2 * step), (hD - hU) / (2 * step));

      // Soft 3x3 weighted splat blend removes harsh grid stair-stepping along curved roads & rivers
      let r = 0;
      let g = 0;
      let b = 0;
      let wSum = 0;
      const centerLayer = Math.min(LAYER_RGB.length - 1, splats[idx] ?? 0);
      for (let oz = -1; oz <= 1; oz++) {
        const nz = Math.max(0, Math.min(resolution - 1, iz + oz));
        for (let ox = -1; ox <= 1; ox++) {
          const nx = Math.max(0, Math.min(resolution - 1, ix + ox));
          const w = ox === 0 && oz === 0 ? 6.5 : ox === 0 || oz === 0 ? 0.9 : 0.35;
          const lid = Math.min(LAYER_RGB.length - 1, splats[nz * resolution + nx] ?? 0);
          const col = LAYER_RGB[lid];
          r += col[0] * w;
          g += col[1] * w;
          b += col[2] * w;
          wSum += w;
        }
      }
      r /= wSum;
      g /= wSum;
      b /= wSum;

      // Smooth continuous shoreline sand/wet-bank gradient around waterLevel
      const heightAboveWater = h - waterLevel;
      if (heightAboveWater < 1.15 && centerLayer !== 2) {
        const sandMix = Math.max(0, Math.min(1, 1 - heightAboveWater / 1.15));
        const shoreCol = heightAboveWater < 0.05 ? LAYER_RGB[5] : LAYER_RGB[4];
        r = r + (shoreCol[0] - r) * sandMix * 0.68;
        g = g + (shoreCol[1] - g) * sandMix * 0.68;
        b = b + (shoreCol[2] - b) * sandMix * 0.68;
      }

      // Blend cliff rock tint gently onto steep slopes
      if (slope > 0.36 && centerLayer !== 2 && centerLayer !== 5) {
        const rockMix = Math.min(0.88, (slope - 0.36) * 1.5);
        const rock = LAYER_RGB[3];
        r = r + (rock[0] - r) * rockMix;
        g = g + (rock[1] - g) * rockMix;
        b = b + (rock[2] - b) * rockMix;
      }

      // Rich geological mountain shading above the urban plateau (forested lower flanks, stratified dark slate cliffs,
      // cool shaded erosion gullies, and luminous mist-kissed high ridge arêtes!)
      if (h > 11.5 && centerLayer !== 2) {
        const mtnT = Math.min(1, (h - 11.5) / 95);
        const curvature = Math.max(-1, Math.min(1, (h - (hL + hR + hU + hD) * 0.25) * 0.28));
        const steepCliff = Math.max(0, Math.min(1, (slope - 0.38) * 1.75));
        const forestZone = Math.max(0, 1 - steepCliff * 1.15) * (1 - Math.min(1, (h - 14) / 52));

        // 1. Deep coastal cedar-pine emerald tint on gentler lower/mid mountain benches
        if (forestZone > 0.01) {
          const fr = 0.15;
          const fg = 0.26;
          const fb = 0.21;
          r = r + (fr - r) * forestZone * 0.72;
          g = g + (fg - g) * forestZone * 0.72;
          b = b + (fb - b) * forestZone * 0.72;
        }

        // 2. Stratified cool dark coastal granite/basalt rock on steep mountain cliff walls
        if (steepCliff > 0.01) {
          const strata = 0.88 + Math.sin(h * 0.34 + wx * 0.018) * 0.12;
          const cr = 0.22 * strata;
          const cg = 0.28 * strata;
          const cb = 0.34 * strata;
          r = r + (cr - r) * steepCliff * 0.82;
          g = g + (cg - g) * steepCliff * 0.82;
          b = b + (cb - b) * steepCliff * 0.82;
        }

        // 3. Convex ridge-line highlights & deep concave gully ambient shadow (sculpts bold alpine arêtes!)
        if (curvature < 0) {
          const gullyShade = Math.min(0.54, -curvature * 0.52);
          r *= 1 - gullyShade * 0.9;
          g *= 1 - gullyShade * 0.78;
          b *= 1 - gullyShade * 0.62;
        } else {
          const ridgeHi = Math.min(0.52, curvature * 0.42 + mtnT * 0.24);
          r = r + (0.43 - r) * ridgeHi * 0.48;
          g = g + (0.5 - g) * ridgeHi * 0.48;
          b = b + (0.56 - b) * ridgeHi * 0.48;
        }

        // 4. Restrained high-elevation cool slate-mist accent (lets scene FogExp2 provide atmospheric depth without white-out)
        const peakMist = Math.max(0, Math.min(0.24, (h - 82) / 120));
        if (peakMist > 0.01) {
          r = r + (0.46 - r) * peakMist;
          g = g + (0.53 - g) * peakMist;
          b = b + (0.59 - b) * peakMist;
        }
      }

      // Subtle organic tonal variation + wet shoreline darkening
      const wave = 0.95 + 0.05 * Math.sin(ix * 0.55 + iz * 0.42) * Math.cos(ix * 0.21 - iz * 0.37);
      const wetFactor = heightAboveWater < 0.3 ? 0.82 : 1.0;
      const elevBoost = h > 11.5 ? 1.0 : 1 + Math.min(0.12, Math.max(-0.08, h * 0.0028));
      const mult = wave * wetFactor * elevBoost;

      colorAttr.setXYZ(
        idx,
        Math.min(1, r * mult),
        Math.min(1, g * mult),
        Math.min(1, b * mult),
      );
    }
  }

  posAttr.needsUpdate = true;
  colorAttr.needsUpdate = true;
  geo.computeVertexNormals();
  geo.computeBoundingBox();
  geo.computeBoundingSphere();
}

export function createOpenWorldTerrainGeometry(terrain: OpenWorldTerrain): THREE.BufferGeometry {
  const segs = terrain.resolution - 1;
  const geo = new THREE.PlaneGeometry(terrain.sizeM, terrain.sizeM, segs, segs);
  geo.rotateX(-Math.PI / 2);
  syncTerrainGeometryFromData(geo, terrain);
  return geo;
}

export function buildExportableTerrainGroup(terrain: OpenWorldTerrain): THREE.Group {
  const group = new THREE.Group();
  group.name = 'Shinobi_OpenWorld_Terrain';

  const terrainGeo = createOpenWorldTerrainGeometry(terrain);
  const terrainMat = new THREE.MeshStandardMaterial({
    color: 0xffffff,
    vertexColors: true,
    roughness: 0.9,
    metalness: 0.04,
  });
  const terrainMesh = new THREE.Mesh(terrainGeo, terrainMat);
  terrainMesh.name = 'OpenWorld_Terrain_Surface';
  terrainMesh.receiveShadow = true;
  group.add(terrainMesh);

  const waterGeo = new THREE.PlaneGeometry(terrain.sizeM, terrain.sizeM, 1, 1);
  waterGeo.rotateX(-Math.PI / 2);
  const waterMat = new THREE.MeshStandardMaterial({
    color: 0x387892,
    roughness: 0.2,
    metalness: 0.16,
    transparent: true,
    opacity: 0.84,
  });
  const waterMesh = new THREE.Mesh(waterGeo, waterMat);
  waterMesh.name = 'OpenWorld_Water_Plane';
  waterMesh.position.y = terrain.waterLevel;
  waterMesh.receiveShadow = true;
  group.add(waterMesh);

  return group;
}

function sanitizeFileSlug(name: string): string {
  return (
    name
      .trim()
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '_')
      .replace(/^_+|_+$/g, '') || 'shinobi_open_world'
  );
}

function triggerBlobDownload(blob: Blob, filename: string): void {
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

export function generateUnityDistanceShadowCullerCs(): string {
  return `// Auto-generated by Shinobi Villages 3D — Runtime CSM & Distance-Based Shadow Culler
// Place inside Assets/Scripts/ShinobiDistanceShadowCuller.cs
using System;
using System.Collections.Generic;
using System.Reflection;
using UnityEngine;
using UnityEngine.Rendering;

namespace ShinobiStudio.OpenWorld
{
    [Serializable]
    public class ShadowTargetEntry
    {
        public string uid;
        public string tier;
        public Vector3 worldPosition;
        public float maxShadowDistanceM = 150f;
        public Renderer[] renderers;
        [NonSerialized] public bool currentlyCasting = true;
    }

    public class ShinobiDistanceShadowCuller : MonoBehaviour
    {
        [Header("Cascaded Shadow Map (CSM) Settings")]
        public bool configureCsmOnStart = true;
        [Range(2, 4)] public int shadowCascades = 3;
        public float maxShadowDistanceM = 240f;
        public float cascade2Split = 0.333f;
        public Vector3 cascade4Split = new Vector3(0.067f, 0.20f, 0.467f);

        [Header("Distance-Based Shadow Culling")]
        public bool enableDistanceCulling = true;
        public float landmarkCullDistanceM = 240f;
        public float buildingCullDistanceM = 150f;
        public float propCullDistanceM = 75f;
        [Range(0.05f, 1.0f)] public float updateIntervalSec = 0.15f;

        [SerializeField] private List<ShadowTargetEntry> targets = new List<ShadowTargetEntry>();

        private Camera _cam;
        private float _nextCheckTime;
        public int ActiveShadowCasters { get; private set; }
        public int CulledShadowCasters { get; private set; }

        public void SetTargets(List<ShadowTargetEntry> nextTargets)
        {
            targets = nextTargets ?? new List<ShadowTargetEntry>();
            for (int i = 0; i < targets.Count; i++)
            {
                targets[i].currentlyCasting = true;
            }
        }

        private void Awake()
        {
            if (configureCsmOnStart)
            {
                ApplyUnityShadowPipelineSettings();
            }
            if (targets == null || targets.Count == 0)
            {
                AutoDiscoverChildTargets();
            }
        }

        private void Start()
        {
            _cam = Camera.main;
            EvaluateShadowCullingNow();
        }

        private void Update()
        {
            if (!enableDistanceCulling || Time.unscaledTime < _nextCheckTime) return;
            _nextCheckTime = Time.unscaledTime + updateIntervalSec;
            if (_cam == null) _cam = Camera.main;
            if (_cam != null)
            {
                EvaluateShadowCullingNow();
            }
        }

        public void ApplyUnityShadowPipelineSettings()
        {
            int clampedCascades = Mathf.Clamp(shadowCascades, 2, 4);
            QualitySettings.shadows = ShadowQuality.All;
            QualitySettings.shadowProjection = ShadowProjection.CloseFit;
            QualitySettings.shadowCascades = clampedCascades;
            QualitySettings.shadowDistance = maxShadowDistanceM;
            QualitySettings.shadowCascade2Split = cascade2Split;
            QualitySettings.shadowCascade4Split = cascade4Split;

            // Optional URP RenderPipelineAsset sync via reflection (no hard URP assembly dependency)
            var rp = GraphicsSettings.currentRenderPipeline;
            if (rp != null)
            {
                var t = rp.GetType();
                var distProp = t.GetProperty("shadowDistance", BindingFlags.Public | BindingFlags.Instance);
                if (distProp != null && distProp.CanWrite)
                {
                    distProp.SetValue(rp, maxShadowDistanceM);
                }
                var cascProp = t.GetProperty("shadowCascadeCount", BindingFlags.Public | BindingFlags.Instance);
                if (cascProp != null && cascProp.CanWrite)
                {
                    cascProp.SetValue(rp, clampedCascades);
                }
            }
        }

        public void AutoDiscoverChildTargets()
        {
            targets = new List<ShadowTargetEntry>();
            foreach (Transform chunkTf in transform)
            {
                foreach (Transform assetTf in chunkTf)
                {
                    var rends = assetTf.GetComponentsInChildren<Renderer>(true);
                    if (rends.Length == 0) continue;
                    string lower = assetTf.name.ToLowerInvariant();
                    string tier = lower.Contains("mansion") || lower.Contains("tower") || lower.Contains("landmark") || lower.Contains("citadel")
                        ? "landmark"
                        : lower.Contains("tree") || lower.Contains("rock") || lower.Contains("lantern") || lower.Contains("prop") || lower.Contains("weapon")
                            ? "prop"
                            : "building";
                    float dist = tier == "landmark" ? landmarkCullDistanceM : tier == "prop" ? propCullDistanceM : buildingCullDistanceM;
                    targets.Add(new ShadowTargetEntry
                    {
                        uid = assetTf.name,
                        tier = tier,
                        worldPosition = assetTf.position,
                        maxShadowDistanceM = Mathf.Min(maxShadowDistanceM, dist),
                        renderers = rends,
                        currentlyCasting = true
                    });
                }
            }
        }

        public void EvaluateShadowCullingNow()
        {
            if (_cam == null) return;
            Vector3 camPos = _cam.transform.position;
            int active = 0;
            int culled = 0;

            for (int i = 0; i < targets.Count; i++)
            {
                var entry = targets[i];
                if (entry.renderers == null || entry.renderers.Length == 0) continue;

                float maxDist = enableDistanceCulling
                    ? Mathf.Min(maxShadowDistanceM, entry.maxShadowDistanceM)
                    : maxShadowDistanceM;
                float sqrDist = (entry.worldPosition - camPos).sqrMagnitude;
                bool shouldCast = sqrDist <= (maxDist * maxDist);

                if (shouldCast) active++;
                else culled++;

                if (shouldCast != entry.currentlyCasting)
                {
                    entry.currentlyCasting = shouldCast;
                    ShadowCastingMode mode = shouldCast ? ShadowCastingMode.On : ShadowCastingMode.Off;
                    for (int r = 0; r < entry.renderers.Length; r++)
                    {
                        if (entry.renderers[r] != null)
                        {
                            entry.renderers[r].shadowCastingMode = mode;
                        }
                    }
                }
            }

            ActiveShadowCasters = active;
            CulledShadowCasters = culled;
        }
    }
}
`;
}

export function generateUnityOpenWorldImporterCs(): string {
  return `// Auto-generated by Shinobi Villages 3D — Open World Unity Importer (glTFast + Native Terrain + CSM)
// Place inside Assets/Editor/ShinobiOpenWorldImporter.cs
// Menu: Tools > Shinobi Studio > Import Open World Map (StreamingAssets)
#if UNITY_EDITOR
using System;
using System.Collections.Generic;
using System.IO;
using UnityEditor;
using UnityEngine;

namespace ShinobiStudio.OpenWorld
{
    [Serializable] public class Vec3Dto { public float x; public float y; public float z; }
    [Serializable] public class TransformDto { public Vec3Dto position; public Vec3Dto rotationEulerDeg; public Vec3Dto scale; }
    [Serializable] public class WorldBoundsDto { public float sizeM; public float halfSizeM; public float chunkSizeM; public float waterLevelM; }
    [Serializable] public class ShadowSettingsDto
    {
        public bool csmEnabled = true;
        public int cascades = 3;
        public float shadowDistanceM = 240f;
        public string cascadeSplitMode = "practical";
        public float[] cascadeSplits4;
        public int shadowResolution = 2048;
        public bool distanceCullingEnabled = true;
        public float landmarkCullDistanceM = 240f;
        public float buildingCullDistanceM = 150f;
        public float propCullDistanceM = 75f;
    }
    [Serializable] public class RenderingDto { public ShadowSettingsDto shadows; }
    [Serializable] public class AssetShadowProfileDto { public string tier; public bool castShadows = true; public float maxShadowDistanceM = 150f; }
    [Serializable] public class TerrainInfoDto
    {
        public string glbPath;
        public string heightmapRaw16Path;
        public int resolution;
        public float minHeightM;
        public float maxHeightM;
        public float spanHeightM;
    }
    [Serializable] public class DistrictDto { public string id; public string name; public string color; public Vec3Dto unityPosition; }
    [Serializable] public class PlacedAssetDto
    {
        public string uid;
        public string pieceId;
        public string glbPath;
        public string districtId;
        public TransformDto unityTransform;
        public AssetShadowProfileDto shadowProfile;
    }
    [Serializable] public class ChunkDto
    {
        public string key;
        public int cx;
        public int cz;
        public Vec3Dto unityCenter;
        public int assetCount;
        public PlacedAssetDto[] assets;
    }
    [Serializable] public class OpenWorldManifestDto
    {
        public string worldName;
        public WorldBoundsDto worldBounds;
        public TerrainInfoDto terrain;
        public RenderingDto rendering;
        public DistrictDto[] districts;
        public ChunkDto[] chunks;
    }

    public static class ShinobiOpenWorldImporter
    {
        [MenuItem("Tools/Shinobi Studio/Import Open World Map (StreamingAssets)")]
        public static void ImportFromStreamingAssets()
        {
            string rootDir = Path.Combine(Application.streamingAssetsPath, "ShinobiOpenWorld");
            string manifestPath = Path.Combine(rootDir, "open_world_map.json");
            if (!File.Exists(manifestPath))
            {
                EditorUtility.DisplayDialog(
                    "Shinobi Open World Importer",
                    "Could not find StreamingAssets/ShinobiOpenWorld/open_world_map.json.\\nExtract the exported Unity Open World ZIP into Assets/ first.",
                    "OK"
                );
                return;
            }

            var manifest = JsonUtility.FromJson<OpenWorldManifestDto>(File.ReadAllText(manifestPath));
            var worldRoot = new GameObject(string.IsNullOrEmpty(manifest.worldName) ? "Shinobi_Open_World" : manifest.worldName);
            Undo.RegisterCreatedObjectUndo(worldRoot, "Import Shinobi Open World");

            // 1. Apply Cascaded Shadow Maps (CSM) Pipeline Settings
            var shadowCfg = manifest.rendering != null && manifest.rendering.shadows != null
                ? manifest.rendering.shadows
                : new ShadowSettingsDto();
            ApplyEditorShadowSettings(shadowCfg);

            // 2. Optional Native Unity Terrain from 16-bit RAW heightmap (exact 1:1 elevation)
            string rawPath = Path.Combine(rootDir, manifest.terrain.heightmapRaw16Path);
            if (File.Exists(rawPath) && manifest.terrain.resolution > 1)
            {
                BuildNativeUnityTerrain(worldRoot.transform, rawPath, manifest);
            }

            // 3. District Waypoint Anchors
            var districtsRoot = new GameObject("Districts");
            districtsRoot.transform.SetParent(worldRoot.transform, false);
            if (manifest.districts != null)
            {
                foreach (var d in manifest.districts)
                {
                    var pin = new GameObject($"District_{d.name}");
                    pin.transform.SetParent(districtsRoot.transform, false);
                    pin.transform.position = new Vector3(d.unityPosition.x, d.unityPosition.y, d.unityPosition.z);
                }
            }

            // 4. Spatial Streaming Chunks + Instanced GLB Prefabs + Runtime Distance Shadow Culler
            var chunksRoot = new GameObject("World_Chunks");
            chunksRoot.transform.SetParent(worldRoot.transform, false);
            var culler = chunksRoot.AddComponent<ShinobiDistanceShadowCuller>();
            culler.configureCsmOnStart = shadowCfg.csmEnabled;
            culler.shadowCascades = Mathf.Clamp(shadowCfg.cascades, 2, 4);
            culler.maxShadowDistanceM = shadowCfg.shadowDistanceM;
            culler.enableDistanceCulling = shadowCfg.distanceCullingEnabled;
            culler.landmarkCullDistanceM = shadowCfg.landmarkCullDistanceM;
            culler.buildingCullDistanceM = shadowCfg.buildingCullDistanceM;
            culler.propCullDistanceM = shadowCfg.propCullDistanceM;
            if (shadowCfg.cascadeSplits4 != null && shadowCfg.cascadeSplits4.Length >= 3)
            {
                culler.cascade4Split = new Vector3(
                    shadowCfg.cascadeSplits4[0],
                    shadowCfg.cascadeSplits4[1],
                    shadowCfg.cascadeSplits4[2]
                );
            }

            var cullEntries = new List<ShadowTargetEntry>();
            var prefabCache = new Dictionary<string, GameObject>();

            int spawned = 0;
            if (manifest.chunks != null)
            {
                foreach (var chunk in manifest.chunks)
                {
                    var chunkGo = new GameObject(chunk.key);
                    chunkGo.transform.SetParent(chunksRoot.transform, false);
                    chunkGo.transform.position = Vector3.zero;

                    if (chunk.assets == null) continue;
                    foreach (var item in chunk.assets)
                    {
                        GameObject prefab = ResolveGlbAsset(item.glbPath, prefabCache);
                        GameObject inst;
                        if (prefab != null)
                        {
                            inst = (GameObject)PrefabUtility.InstantiatePrefab(prefab, chunkGo.transform);
                        }
                        else
                        {
                            inst = new GameObject($"{item.pieceId}_{item.uid}_Placeholder");
                            inst.transform.SetParent(chunkGo.transform, false);
                        }

                        inst.name = $"{item.pieceId}_{item.uid}";
                        var t = item.unityTransform;
                        inst.transform.localPosition = new Vector3(t.position.x, t.position.y, t.position.z);
                        inst.transform.localEulerAngles = new Vector3(t.rotationEulerDeg.x, t.rotationEulerDeg.y, t.rotationEulerDeg.z);
                        inst.transform.localScale = new Vector3(t.scale.x, t.scale.y, t.scale.z);

                        var rends = inst.GetComponentsInChildren<Renderer>(true);
                        if (rends.Length > 0)
                        {
                            cullEntries.Add(new ShadowTargetEntry
                            {
                                uid = item.uid,
                                tier = item.shadowProfile != null ? item.shadowProfile.tier : "building",
                                worldPosition = inst.transform.position,
                                maxShadowDistanceM = item.shadowProfile != null ? item.shadowProfile.maxShadowDistanceM : shadowCfg.buildingCullDistanceM,
                                renderers = rends,
                                currentlyCasting = true
                            });
                        }
                        spawned++;
                    }
                }
            }

            culler.SetTargets(cullEntries);
            Selection.activeGameObject = worldRoot;
            Debug.Log($"[ShinobiOpenWorld] Imported '{manifest.worldName}' with {spawned} assets ({manifest.chunks?.Length ?? 0} chunks), {culler.shadowCascades}-cascade CSM ({culler.maxShadowDistanceM}m), and distance shadow culling ({cullEntries.Count} tracked).");
        }

        private static void ApplyEditorShadowSettings(ShadowSettingsDto shadowCfg)
        {
            if (!shadowCfg.csmEnabled) return;
            QualitySettings.shadows = ShadowQuality.All;
            QualitySettings.shadowProjection = ShadowProjection.CloseFit;
            QualitySettings.shadowCascades = Mathf.Clamp(shadowCfg.cascades, 2, 4);
            QualitySettings.shadowDistance = shadowCfg.shadowDistanceM;
            if (shadowCfg.cascadeSplits4 != null && shadowCfg.cascadeSplits4.Length >= 3)
            {
                QualitySettings.shadowCascade4Split = new Vector3(
                    shadowCfg.cascadeSplits4[0],
                    shadowCfg.cascadeSplits4[1],
                    shadowCfg.cascadeSplits4[2]
                );
            }
            QualitySettings.shadowResolution = shadowCfg.shadowResolution >= 4096
                ? ShadowResolution.VeryHigh
                : shadowCfg.shadowResolution >= 2048
                    ? ShadowResolution.High
                    : ShadowResolution.Medium;

            var sunLight = UnityEngine.Object.FindFirstObjectByType<Light>();
            if (sunLight != null && sunLight.type == LightType.Directional)
            {
                sunLight.shadows = LightShadows.Soft;
                sunLight.shadowBias = 0.03f;
                sunLight.shadowNormalBias = 0.35f;
            }
        }

        private static GameObject ResolveGlbAsset(string relativeGlbPath, Dictionary<string, GameObject> cache)
        {
            if (cache.TryGetValue(relativeGlbPath, out var cached)) return cached;
            string assetPath = "Assets/StreamingAssets/ShinobiOpenWorld/" + relativeGlbPath.Replace("\\\\", "/");
            var prefab = AssetDatabase.LoadAssetAtPath<GameObject>(assetPath);
            cache[relativeGlbPath] = prefab;
            return prefab;
        }

        private static void BuildNativeUnityTerrain(Transform parent, string rawPath, OpenWorldManifestDto manifest)
        {
            int res = manifest.terrain.resolution;
            byte[] bytes = File.ReadAllBytes(rawPath);
            if (bytes.Length < res * res * 2) return;

            var td = new TerrainData();
            td.heightmapResolution = res;
            td.size = new Vector3(manifest.worldBounds.sizeM, Mathf.Max(1f, manifest.terrain.spanHeightM), manifest.worldBounds.sizeM);

            float[,] heights = new float[res, res];
            for (int z = 0; z < res; z++)
            {
                for (int x = 0; x < res; x++)
                {
                    int idx = (z * res + x) * 2;
                    ushort u16 = BitConverter.ToUInt16(bytes, idx);
                    heights[z, x] = u16 / 65535f;
                }
            }
            td.SetHeights(0, 0, heights);

            var terrainGo = Terrain.CreateTerrainGameObject(td);
            terrainGo.name = "OpenWorld_Native_Terrain";
            terrainGo.transform.SetParent(parent, false);
            terrainGo.transform.position = new Vector3(
                -manifest.worldBounds.halfSizeM,
                manifest.terrain.minHeightM,
                -manifest.worldBounds.halfSizeM
            );
        }
    }
}
#endif
`;
}

export function generatePuertsOpenWorldLoaderMjs(): string {
  return `// Auto-generated by Shinobi Villages 3D — Puerts Open World Runtime Chunk Streamer & CSM Shadow Culler
// Reads StreamingAssets/ShinobiOpenWorld/open_world_map.json and streams nearby 120m chunks + CSM culling in Unity.

export function computeActiveChunks(manifest, playerX, playerZ, viewRadiusChunks = 2) {
  const chunkSize = manifest?.worldBounds?.chunkSizeM ?? 120;
  const pcx = Math.floor(playerX / chunkSize);
  const pcz = Math.floor(playerZ / chunkSize);
  const active = [];
  for (const ch of manifest?.chunks ?? []) {
    // Convert unityCenter.x/z back to chunk index comparison
    const chx = Math.floor(ch.unityCenter.x / chunkSize);
    const chz = Math.floor(ch.unityCenter.z / chunkSize);
    if (Math.abs(chx - pcx) <= viewRadiusChunks && Math.abs(chz - pcz) <= viewRadiusChunks) {
      active.push(ch);
    }
  }
  return active;
}

export function configureUnityShadowSettings(manifest) {
  const s = manifest?.rendering?.shadows;
  if (!s) return null;
  return {
    shadowCascades: Math.min(4, Math.max(2, s.cascades ?? 3)),
    shadowDistance: s.shadowDistanceM ?? 240,
    cascadeSplits4: s.cascadeSplits4 ?? [0.067, 0.2, 0.467],
    distanceCullingEnabled: s.distanceCullingEnabled !== false,
    tierDistances: {
      landmark: s.landmarkCullDistanceM ?? 240,
      building: s.buildingCullDistanceM ?? 150,
      prop: s.propCullDistanceM ?? 75,
    },
  };
}

export function evaluateDistanceShadowCulling(manifest, camPos) {
  const s = manifest?.rendering?.shadows;
  const maxDefault = s?.shadowDistanceM ?? 240;
  const cullingOn = s?.distanceCullingEnabled !== false;
  const castUids = [];
  const culledUids = [];

  for (const ch of manifest?.chunks ?? []) {
    for (const a of ch.assets ?? []) {
      const p = a.unityTransform?.position ?? { x: 0, y: 0, z: 0 };
      const limit = cullingOn ? (a.shadowProfile?.maxShadowDistanceM ?? maxDefault) : maxDefault;
      const dx = p.x - camPos.x;
      const dy = p.y - camPos.y;
      const dz = p.z - camPos.z;
      if (dx * dx + dy * dy + dz * dz <= limit * limit) {
        castUids.push(a.uid);
      } else {
        culledUids.push(a.uid);
      }
    }
  }
  return { castUids, culledUids };
}

export function listUniquePrefabs(manifest) {
  return (manifest?.uniquePrefabs ?? []).map((p) => ({
    pieceId: p.pieceId,
    glbPath: p.glbPath,
    instanceCount: p.instanceCount,
    shadowTier: p.shadowTier ?? 'building',
  }));
}
`;
}

export function generateOpenWorldUnityReadme(project: OpenWorldProject, uniqueCount: number): string {
  const sc = project.shadowConfig;
  return `# ${project.name} — Unity Open World Export (1:1 Scale)

Generated by **Shinobi Villages 3D Open World Builder** (\`1 unit = 1 real-world meter\`, glTFast X-axis handedness calibrated).

## Included Files
- \`Assets/StreamingAssets/ShinobiOpenWorld/open_world_map.json\` — Complete chunked world manifest (${project.assets.length} placed instances across ${uniqueCount} deduplicated prefabs, ${project.districts.length} district markers, terrain bounds, Time-of-Day lighting, and ${sc.cascades}-cascade CSM + per-asset shadow culling metadata).
- \`Assets/StreamingAssets/ShinobiOpenWorld/terrain/world_terrain.glb\` — Ready-to-use 3D PBR vertex-colored terrain mesh + water plane.
- \`Assets/StreamingAssets/ShinobiOpenWorld/terrain/heightmap_16bit.raw\` — Native Unity \`TerrainData\` 16-bit little-endian heightmap (${project.terrain.resolution}×${project.terrain.resolution}, ${project.terrain.sizeM}m × ${project.terrain.sizeM}m).
- \`Assets/StreamingAssets/ShinobiOpenWorld/pieces/**.glb\` — Deduplicated 1:1 textured modular building/nature/prop GLB assets.
- \`Assets/Editor/ShinobiOpenWorldImporter.cs\` — One-click Unity Editor importer (\`Tools > Shinobi Studio > Import Open World Map\`).
- \`Assets/Scripts/ShinobiDistanceShadowCuller.cs\` — Runtime Cascaded Shadow Map (${sc.cascades} cascades, ${sc.shadowDistanceM}m max distance) & distance-based \`ShadowCastingMode\` culler (Landmarks ${sc.landmarkCullDistanceM}m · Buildings ${sc.buildingCullDistanceM}m · Props ${sc.propCullDistanceM}m).
- \`Assets/Resources/shinobi-puerts/openWorldRuntimeLoader.mjs\` — Puerts chunk streaming & CSM culling helper for runtime loading.

## 4-Step Unity Import
1. Install **glTFast** (\`com.unity.cloud.gltfast\`) via Unity Package Manager (and **Puerts** if using runtime streaming).
2. Extract the \`Assets/\` folder from this ZIP directly into your Unity project root.
3. Let Unity finish importing the \`.glb\` assets, then open **Tools > Shinobi Studio > Import Open World Map (StreamingAssets)**.
4. Unity automatically builds the 1:1 terrain, configures ${sc.cascades}-cascade CSM shadows, creates spatial \`Chunk_X_Z\` streaming containers with \`ShinobiDistanceShadowCuller\`, places District anchors, and instantiates all ${project.assets.length} assets at their exact positions, rotations, and scales!
`;
}

export function downloadOpenWorldProjectJson(project: OpenWorldProject): {
  filename: string;
  bytes: number;
} {
  const serialized = serializeOpenWorldProject(project);
  const text = JSON.stringify(serialized, null, 2);
  const blob = new Blob([text], { type: 'application/json' });
  const filename = `${sanitizeFileSlug(project.name)}.shinobi-world.json`;
  triggerBlobDownload(blob, filename);
  return { filename, bytes: blob.size };
}

export function downloadBlueprintSchematicJson(blueprint: OpenWorldBlueprintSchematic): {
  filename: string;
  bytes: number;
} {
  const text = JSON.stringify(blueprint, null, 2);
  const blob = new Blob([text], { type: 'application/json' });
  const filename = `${sanitizeFileSlug(blueprint.name)}.shinobi-blueprint.json`;
  triggerBlobDownload(blob, filename);
  return { filename, bytes: blob.size };
}

export async function downloadOpenWorldTerrainGlb(
  terrain: OpenWorldTerrain,
  worldName: string,
): Promise<{ filename: string; bytes: number }> {
  const group = buildExportableTerrainGroup(terrain);
  try {
    const buf = await exportObjectToGlbBuffer(group);
    const filename = `${sanitizeFileSlug(worldName)}_terrain.glb`;
    triggerBlobDownload(new Blob([buf], { type: 'model/gltf-binary' }), filename);
    return { filename, bytes: buf.byteLength };
  } finally {
    group.traverse((obj) => {
      if (obj instanceof THREE.Mesh) {
        obj.geometry.dispose();
        if (Array.isArray(obj.material)) obj.material.forEach((m) => m.dispose());
        else obj.material.dispose();
      }
    });
  }
}

export async function downloadUnityOpenWorldZip(
  project: OpenWorldProject,
  palettes: NarutoStudioPalettes,
  timeOfDay: number,
  onProgress?: (label: string) => void,
): Promise<{
  filename: string;
  bytes: number;
  placedCount: number;
  uniquePrefabCount: number;
  chunkCount: number;
}> {
  const zip = new JSZip();
  const baseStreaming = 'Assets/StreamingAssets/ShinobiOpenWorld';
  const manifest = buildUnityOpenWorldManifest(project, {
    timeOfDay,
    coordinateMode: 'gltfast',
  });

  onProgress?.('Baking terrain mesh & 16-bit heightmap…');
  zip.file(`${baseStreaming}/open_world_map.json`, JSON.stringify(manifest, null, 2));

  // 16-bit RAW Unity native heightmap + splatmap JSON
  const raw16 = encodeTerrainHeightmapRaw16(project.terrain, 'gltfast');
  zip.file(`${baseStreaming}/terrain/heightmap_16bit.raw`, raw16.bytes);
  zip.file(
    `${baseStreaming}/terrain/splatmap.json`,
    JSON.stringify({
      resolution: project.terrain.resolution,
      sizeM: project.terrain.sizeM,
      layers: TERRAIN_LAYERS,
      splats: Array.from(project.terrain.splats),
    }),
  );

  // Export 1:1 terrain + water GLB
  const terrainGroup = buildExportableTerrainGroup(project.terrain);
  try {
    const terrainGlb = await exportObjectToGlbBuffer(terrainGroup);
    zip.file(`${baseStreaming}/terrain/world_terrain.glb`, terrainGlb);
  } finally {
    terrainGroup.traverse((obj) => {
      if (obj instanceof THREE.Mesh) {
        obj.geometry.dispose();
        if (Array.isArray(obj.material)) obj.material.forEach((m) => m.dispose());
        else obj.material.dispose();
      }
    });
  }

  // Export every UNIQUE modular piece actually used in this open world (deduplicated!)
  const totalUnique = manifest.uniquePrefabs.length;
  for (let i = 0; i < totalUnique; i++) {
    const entry = manifest.uniquePrefabs[i];
    onProgress?.(`Exporting prefab ${i + 1}/${totalUnique}: ${entry.title}`);
    const built = buildAnyNarutoPiece(entry.pieceId, palettes);
    try {
      const glb = await exportObjectToGlbBuffer(built.root);
      zip.file(`${baseStreaming}/${entry.glbPath}`, glb);
    } finally {
      built.root.traverse((obj) => {
        if (obj instanceof THREE.Mesh || obj instanceof THREE.LineSegments) {
          obj.geometry?.dispose();
        }
      });
    }
  }

  // Unity Editor C# Importer + Runtime Distance Shadow Culler + Puerts Runtime Chunk Loader + README
  zip.file('Assets/Editor/ShinobiOpenWorldImporter.cs', generateUnityOpenWorldImporterCs());
  zip.file(
    'Assets/Scripts/ShinobiDistanceShadowCuller.cs',
    generateUnityDistanceShadowCullerCs(),
  );
  zip.file(
    'Assets/Resources/shinobi-puerts/openWorldRuntimeLoader.mjs',
    generatePuertsOpenWorldLoaderMjs(),
  );
  zip.file(
    'README_OPEN_WORLD_UNITY.md',
    generateOpenWorldUnityReadme(project, manifest.uniquePrefabs.length),
  );

  onProgress?.('Compressing Unity Open World ZIP…');
  const blob = await zip.generateAsync({ type: 'blob' });
  const filename = `${sanitizeFileSlug(project.name)}_Unity_OpenWorld.zip`;
  triggerBlobDownload(blob, filename);

  return {
    filename,
    bytes: blob.size,
    placedCount: manifest.totals.placedAssets,
    uniquePrefabCount: manifest.totals.uniquePrefabs,
    chunkCount: manifest.totals.chunks,
  };
}
