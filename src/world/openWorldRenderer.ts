import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { CSM } from 'three/addons/csm/CSM.js';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { NarutoPieceId, StarterLayoutId } from '../naruto/narutoKitSpecs';
import { buildAnyNarutoPiece, NarutoStudioPalettes } from '../naruto/buildNarutoPiece';
import {
  applyTerrainBrush,
  clampWorldCoord,
  computeAssetShadowProfile,
  createDefaultShadowConfig,
  isTerrainTool,
  normalizeShadowConfig,
  OpenWorldShadowConfig,
  OpenWorldTerrain,
  sampleTerrainHeight,
  snapWorldCoord,
  TerrainLayerId,
  WorldDistrictMarker,
  WorldEditorTool,
  WorldPlacedAsset,
} from './openWorldModel';
import {
  createOpenWorldTerrainGeometry,
  createTerrainDetailAlbedoTexture,
  createTerrainMicroBumpTexture,
  syncTerrainGeometryFromData,
} from './exportOpenWorldUnity';
import {
  applyKirigakureWetStoneShader,
  buildKirigakureRoadMeshes,
  KirigakureRoadMeshes,
} from './buildKirigakureRoads';
import {
  buildKirigakureCitadelCanonMeshes,
  KirigakureCitadelCanonMeshes,
} from './buildKirigakureCitadelCanon';
import {
  buildKirigakurePerimeterWallMeshes,
  KirigakurePerimeterWallMeshes,
} from './buildKirigakurePerimeterWall';
import {
  buildKirigakureSkylineTowersMeshes,
  KirigakureSkylineTowersMeshes,
} from './buildKirigakureSkylineTowers';
import {
  buildKirigakureWaterfrontAndStreetsMeshes,
  KirigakureWaterfrontAndStreetsMeshes,
} from './buildKirigakureWaterfrontAndStreets';
import {
  buildKirigakureAcademyCampusMeshes,
  KirigakureAcademyCampusMeshes,
} from './buildKirigakureAcademyCampus';
import {
  buildKirigakureRooftopParkourMeshes,
  KirigakureRooftopParkourMeshes,
} from './buildKirigakureRooftopParkour';
import {
  buildKirigakureVillageLifeMeshes,
  KirigakureVillageLifeMeshes,
} from './buildKirigakureVillageLife';
import { applyKirigakureFlowingWaterShader } from './kirigakureWaterFlow';
import {
  AmegakureResolvedVenue,
  resolveAmegakureVenuePortals,
} from './amegakureVenueInteriors';
import {
  AmegakureAtmosphereHandle,
  buildAmegakureAtmosphere,
} from './buildAmegakureAtmosphere';
import {
  AmegakureRoadsAndGroundHandle,
  applyAmegakureWetGroundShader,
  buildAmegakureRoadsAndGround,
  createAmegakureGroundTextures,
} from './buildAmegakureRoadsAndGround';
import {
  AmegakureStreetLifeHandle,
  buildAmegakureStreetLife,
} from './buildAmegakureStreetLife';
import {
  buildKonanPaperBombChasm,
  KONAN_PAPER_CHASM,
  KonanPaperBombChasmHandle,
} from './buildKonanPaperBombChasm';
import {
  AME_WALK_EYE_HEIGHT_M,
  AME_WALK_SPAWN_PRESETS,
  resolveBestWalkDropPosition,
  sampleAmegakureWalkSurfaceY,
  stepAmegakureWalkMovement,
} from './ameWalkPhysics';

export type OpenWorldNavigationMode = 'fly' | 'walk';

export interface OpenWorldToolConfig {
  tool: WorldEditorTool;
  pieceId: NarutoPieceId;
  stampLayoutId: StarterLayoutId;
  rotDeg: number;
  scale: number;
  yOffset: number;
  snapStepM: number;
  brushRadiusM: number;
  brushStrength: number;
  paintLayer: TerrainLayerId;
  showChunkGrid: boolean;
}

export interface OpenWorldShadowStats {
  totalAssets: number;
  activeCasters: number;
  culledCasters: number;
  csmActive: boolean;
  cascades: number;
  shadowDistanceM: number;
}

export interface OpenWorldViewportCallbacks {
  onPlaceAsset: (x: number, y: number, z: number) => void;
  onPlaceLine: (startX: number, startZ: number, endX: number, endZ: number) => void;
  onScatterBrush: (x: number, z: number) => void;
  onStampLayout: (x: number, z: number) => void;
  onEraseAsset: (uid: string) => void;
  onEraseRadius: (x: number, z: number, radiusM: number) => void;
  onTerrainStrokeEnd: () => void;
  onCameraMove?: (camX: number, camZ: number, targetX: number, targetZ: number) => void;
  onShadowStatsChange?: (stats: OpenWorldShadowStats) => void;
  onHoverVenue?: (venue: AmegakureResolvedVenue | null) => void;
  onEnterVenue?: (venue: AmegakureResolvedVenue) => void;
  onResolvedVenuesChange?: (venues: AmegakureResolvedVenue[]) => void;
}

export interface OpenWorldRendererOptions {
  camera?: THREE.PerspectiveCamera;
  scene?: THREE.Scene;
  enableCsmWebgl?: boolean;
  initialShadowConfig?: OpenWorldShadowConfig;
}

export interface OpenWorldViewportController {
  rootGroup: THREE.Group;
  assetsGroup: THREE.Group;
  setActive: (active: boolean) => void;
  syncTerrain: (terrain: OpenWorldTerrain) => void;
  syncAssets: (assets: WorldPlacedAsset[]) => void;
  syncDistricts: (districts: WorldDistrictMarker[]) => void;
  setToolConfig: (config: OpenWorldToolConfig) => void;
  setShadowConfig: (config: OpenWorldShadowConfig) => void;
  syncSunlight: (
    lightDir: THREE.Vector3,
    rgb: { r: number; g: number; b: number },
    intensity: number,
    shadowRadius: number,
  ) => void;
  syncEmissiveBoost: (boost: number) => void;
  syncMistAtmosphere: (
    farColorRgb: { r: number; g: number; b: number },
    valleyColorRgb: { r: number; g: number; b: number },
    strength: number,
  ) => void;
  syncAmegakureSky: (
    duskBlend: number,
    rainColorRgb: { r: number; g: number; b: number },
    skyTintRgb?: { r: number; g: number; b: number },
  ) => void;
  stepShadows: (cameraPos: THREE.Vector3, forceCulling?: boolean) => void;
  stepAmbient: (elapsedSec: number, cameraPos?: THREE.Vector3) => void;
  updateCameraFrustum: () => void;
  isCsmActive: () => boolean;
  setWaterColor: (r: number, g: number, b: number) => void;
  handlePointerMove: (
    raycaster: THREE.Raycaster,
    buttons: number,
  ) => { handled: boolean; needsRender: boolean };
  handlePointerDown: (
    raycaster: THREE.Raycaster,
    button: number,
  ) => { handled: boolean; needsRender: boolean };
  handlePointerUp: (
    raycaster: THREE.Raycaster,
    button: number,
    dragDistPx: number,
  ) => { handled: boolean; needsRender: boolean };
  stepFlyNavigation: (
    dt: number,
    camera: THREE.PerspectiveCamera,
    controls: OrbitControls,
    keysDown: Set<string>,
  ) => boolean;
  stepWalkNavigation: (
    dt: number,
    camera: THREE.PerspectiveCamera,
    controls: OrbitControls,
    keysDown: Set<string>,
  ) => boolean;
  getWalkDropPose: (
    x: number,
    z: number,
    currentLookDir?: THREE.Vector3,
  ) => { pos: THREE.Vector3; target: THREE.Vector3 };
  getWalkPresetPose: (
    presetId: string,
  ) => { pos: THREE.Vector3; target: THREE.Vector3 };
  teleportTo: (
    x: number,
    z: number,
    camera: THREE.PerspectiveCamera,
    controls: OrbitControls,
  ) => { pos: THREE.Vector3; target: THREE.Vector3 };
  getTerrainMesh: () => THREE.Mesh;
  getResolvedVenues: () => AmegakureResolvedVenue[];
  getHoveredVenue: () => AmegakureResolvedVenue | null;
  clearHoverOverlays: () => boolean;
  dispose: () => void;
}

/**
 * Spatial chunk size (meters) for InstancedMesh batching, frustum culling, and distance shadow culling.
 * Keeps draw calls ultra-low and gives tight per-chunk frustum & shadow culling on massive 1km+ maps!
 */
const RENDER_CHUNK_SIZE_M = 140;

/** Lightweight decorative props culled automatically in distant chunks to save GPU vertex bandwidth */
const FAR_DETAIL_CULL_PIECES = new Set<NarutoPieceId>([
  'kiriMossStoneLanterns',
  'kiriCanalReedDockProps',
  'kiriMistShrineBrazier',
  'kiriCanalBoat',
]);

/** Background terrain features & tiny props excluded from expensive multi-cascade shadow rasterization */
const NO_SHADOW_CASTER_PIECES = new Set<NarutoPieceId>([
  'kiriValleyKarstWall',
  'kiriKarstSpire',
  'kiriDenseMistBank',
  'kiriMossStoneLanterns',
  'kiriCanalReedDockProps',
  'kiriMistShrineBrazier',
  'kiriCanalBoat',
]);

interface MergedPrototypeBatch {
  geometry: THREE.BufferGeometry;
  material: THREE.Material;
  castShadow: boolean;
  receiveShadow: boolean;
}

interface MergedPiecePrototype {
  batches: MergedPrototypeBatch[];
  boundingRadius: number;
  isFineDetail: boolean;
}

interface ChunkInstancedMeshEntry {
  instancedMesh: THREE.InstancedMesh;
  pieceId: NarutoPieceId;
  originallyCastShadow: boolean;
  isFineDetail: boolean;
  instanceUids: string[];
  /** Asset specs in the exact instance order (for instant terrain re-grounding without rebuild) */
  assetRefs: WorldPlacedAsset[];
}

interface SpatialRenderChunk {
  key: string;
  centerX: number;
  centerZ: number;
  maxShadowDistanceM: number;
  assetCount: number;
  entries: ChunkInstancedMeshEntry[];
  castShadowActive: boolean;
  detailVisible: boolean;
}

/**
 * Normalizes a BufferGeometry into a clean non-indexed mesh with consistent (position, normal, uv)
 * attributes so mergeGeometries never fails on mixed primitive/extrude/lathe sub-meshes.
 */
function normalizeGeometryForMerge(
  src: THREE.BufferGeometry,
  worldMatrix: THREE.Matrix4,
): THREE.BufferGeometry | null {
  const posAttr = src.getAttribute('position');
  if (!posAttr || posAttr.count === 0) return null;

  const working = src.index ? src.toNonIndexed() : src.clone();
  working.applyMatrix4(worldMatrix);

  const count = working.getAttribute('position').count;
  if (!working.getAttribute('normal')) {
    working.computeVertexNormals();
  }
  if (!working.getAttribute('uv')) {
    working.setAttribute('uv', new THREE.BufferAttribute(new Float32Array(count * 2), 2));
  }

  // Strip auxiliary attributes (e.g. tangent, uv1, color) that aren't uniform across sub-meshes
  for (const attrName of Object.keys(working.attributes)) {
    if (attrName !== 'position' && attrName !== 'normal' && attrName !== 'uv') {
      working.deleteAttribute(attrName);
    }
  }
  working.clearGroups();
  return working;
}

export function createOpenWorldViewportController(
  palettes: NarutoStudioPalettes,
  initialTerrain: OpenWorldTerrain,
  callbacks: OpenWorldViewportCallbacks,
  options?: OpenWorldRendererOptions,
): OpenWorldViewportController {
  const rootGroup = new THREE.Group();
  rootGroup.name = 'Shinobi_OpenWorld_Root';
  rootGroup.visible = false;

  let terrainRef: OpenWorldTerrain = initialTerrain;
  let active = false;
  let shadowConfig: OpenWorldShadowConfig = normalizeShadowConfig(
    options?.initialShadowConfig ?? createDefaultShadowConfig(),
  );
  const canUseCsm = Boolean(options?.enableCsmWebgl && options?.camera && options?.scene);

  let toolConfig: OpenWorldToolConfig = {
    tool: 'explore',
    pieceId: 'kiriLowMossHouse',
    stampLayoutId: 'kiriCitadelFortress',
    rotDeg: 0,
    scale: 1,
    yOffset: 0,
    snapStepM: 6,
    brushRadiusM: 28,
    brushStrength: 4.5,
    paintLayer: 2,
    showChunkGrid: false,
  };

  // Shared layered Kirigakure atmospheric mist uniforms (clear foreground, valley-hugging mid mist, dense mountain horizon fog)
  const mistUniforms = {
    uMistFarColor: { value: new THREE.Color(0x99b3c0) },
    uMistValleyColor: { value: new THREE.Color(0xb8ced8) },
    uMistStrength: { value: 1.0 },
  };

  function applyLayeredMistShader(mat: THREE.Material, applyContactAo: boolean): void {
    if (mat.transparent && mat !== waterMat) return;
    const prevCompile = mat.onBeforeCompile;
    const prevCacheKey = mat.customProgramCacheKey?.bind(mat);
    mat.onBeforeCompile = (shader, renderer) => {
      if (prevCompile) {
        prevCompile(shader, renderer);
      }
      shader.uniforms.uMistFarColor = mistUniforms.uMistFarColor;
      shader.uniforms.uMistValleyColor = mistUniforms.uMistValleyColor;
      shader.uniforms.uMistStrength = mistUniforms.uMistStrength;
      shader.uniforms.uIsAmeMode = paperChasmActiveUniform;

      shader.vertexShader =
        `varying vec3 vKiriWorldPos;\nvarying float vKiriLocalY;\n` +
        shader.vertexShader.replace(
          '#include <project_vertex>',
          `#include <project_vertex>
          vec4 kiriWp = vec4( transformed, 1.0 );
          #ifdef USE_INSTANCING
            kiriWp = instanceMatrix * kiriWp;
          #endif
          kiriWp = modelMatrix * kiriWp;
          vKiriWorldPos = kiriWp.xyz;
          vKiriLocalY = position.y;`,
        );

      const contactAoSnippet = applyContactAo
        ? `float kiriContactAo = mix( 0.78, 1.0, smoothstep( 0.0, 1.35, vKiriLocalY ) );
           gl_FragColor.rgb *= kiriContactAo;`
        : '';

      shader.fragmentShader =
        `uniform vec3 uMistFarColor;\nuniform vec3 uMistValleyColor;\nuniform float uMistStrength;\nuniform float uIsAmeMode;\nvarying vec3 vKiriWorldPos;\nvarying float vKiriLocalY;\n` +
        shader.fragmentShader.replace(
          '#include <fog_fragment>',
          `${contactAoSnippet}
          if ( uMistStrength > 0.01 ) {
            float kiriDist = length( vKiriWorldPos - cameraPosition );
            float ameMode = clamp( uIsAmeMode, 0.0, 1.0 );
            // Zone 1: Crisp foreground, Zone 2: Soft valley-hugging canyon mist
            float midStart = mix( 92.0, 56.0, ameMode );
            float midEnd = mix( 340.0, 275.0, ameMode );
            float valleyTop = mix( 18.5, 25.0, ameMode );
            float midEnv = smoothstep( midStart, midEnd, kiriDist );
            float valleyBand = 1.0 - smoothstep( -1.5, valleyTop, vKiriWorldPos.y );
            float mistDrift = 0.76 + 0.24 * sin( vKiriWorldPos.x * 0.016 + vKiriWorldPos.z * 0.012 ) * cos( vKiriWorldPos.z * 0.019 - vKiriWorldPos.x * 0.009 );
            float valleyFog = clamp( midEnv * valleyBand * mistDrift * mix( 0.44, 0.52, ameMode ) * uMistStrength, 0.0, 0.62 );
            gl_FragColor.rgb = mix( gl_FragColor.rgb, uMistValleyColor, valleyFog );

            // Zone 3: Distant skyline & horizon atmospheric veil
            float farStart = mix( 225.0, 145.0, ameMode );
            float farEnd = mix( 800.0, 470.0, ameMode );
            float farEnv = smoothstep( farStart, farEnd, kiriDist );
            float mountainBaseVeil = smoothstep( mix( 280.0, 190.0, ameMode ), mix( 620.0, 430.0, ameMode ), kiriDist ) * ( 1.0 - smoothstep( 12.0, mix( 66.0, 96.0, ameMode ), vKiriWorldPos.y ) ) * mix( 0.34, 0.56, ameMode );
            float farFog = clamp( ( farEnv * mix( farEnv, 1.0, 0.38 * ameMode ) * 0.88 + mountainBaseVeil ) * uMistStrength, 0.0, 0.94 );
            gl_FragColor.rgb = mix( gl_FragColor.rgb, uMistFarColor, farFog );
          } else {
            #include <fog_fragment>
          }`,
        );
    };
    mat.customProgramCacheKey = () =>
      `${prevCacheKey ? prevCacheKey() : ''}_${applyContactAo ? 'kiriMistAO_v2' : 'kiriMist_v2'}`;
    mat.needsUpdate = true;
  }

  // 1. Sculptable vertex-colored PBR Terrain Mesh
  const terrainDetailTex = createTerrainDetailAlbedoTexture();
  const terrainBumpTex = createTerrainMicroBumpTexture();
  let terrainGeo = createOpenWorldTerrainGeometry(initialTerrain);
  const terrainMat = new THREE.MeshStandardMaterial({
    color: 0xffffff,
    map: terrainDetailTex,
    vertexColors: true,
    bumpMap: terrainBumpTex,
    bumpScale: 0.145,
    roughness: 0.91,
    metalness: 0.03,
    polygonOffset: true,
    polygonOffsetFactor: 1.2,
    polygonOffsetUnits: 1.5,
  });
  applyLayeredMistShader(terrainMat, false);
  const terrainMesh = new THREE.Mesh(terrainGeo, terrainMat);
  terrainMesh.name = 'OpenWorld_Terrain_Surface';
  terrainMesh.receiveShadow = true;
  rootGroup.add(terrainMesh);

  // 2. Expansive Open-World Water Plane (animated directional flowing water shader + coastal swells + layered mist + Amegakure Paper Bomb Sea split opening)
  const waterTimeUniform = { value: 0 };
  const paperChasmUniform = {
    value: new THREE.Vector4(
      KONAN_PAPER_CHASM.cx,
      KONAN_PAPER_CHASM.cz,
      KONAN_PAPER_CHASM.halfLen,
      KONAN_PAPER_CHASM.halfWid,
    ),
  };
  const paperChasmRotUniform = { value: KONAN_PAPER_CHASM.rotRad };
  const paperChasmActiveUniform = { value: 0 };
  let waterGeo = new THREE.PlaneGeometry(initialTerrain.sizeM + 1400, initialTerrain.sizeM + 1400, 96, 96);
  waterGeo.rotateX(-Math.PI / 2);
  const waterColorTex = palettes.kiri.textures.canalWaterColor.clone();
  waterColorTex.wrapS = THREE.RepeatWrapping;
  waterColorTex.wrapT = THREE.RepeatWrapping;
  waterColorTex.repeat.set(36, 36);
  waterColorTex.needsUpdate = true;
  const waterMat = new THREE.MeshStandardMaterial({
    color: 0x3b7b92,
    map: waterColorTex,
    bumpMap: terrainBumpTex,
    bumpScale: 0.048,
    roughness: 0.14,
    metalness: 0.24,
    transparent: true,
    opacity: 0.93,
    polygonOffset: true,
    polygonOffsetFactor: 2,
    polygonOffsetUnits: 2,
  });
  applyKirigakureFlowingWaterShader(waterMat, {
    timeUniform: waterTimeUniform,
    skyTintUniform: mistUniforms.uMistFarColor,
    paperChasmUniform,
    paperChasmRotUniform,
    paperChasmActiveUniform,
  });
  applyLayeredMistShader(waterMat, false);
  const waterMesh = new THREE.Mesh(waterGeo, waterMat);
  waterMesh.name = 'OpenWorld_Water_Plane';
  waterMesh.position.y = initialTerrain.waterLevel;
  waterMesh.receiveShadow = true;
  waterMesh.userData.isStageProp = true;
  rootGroup.add(waterMesh);

  // 3. Spatial Streaming Chunk Grid Helper (180m chunks across the world)
  let chunkGridHelper: THREE.GridHelper = new THREE.GridHelper(
    initialTerrain.sizeM,
    Math.max(2, Math.round(initialTerrain.sizeM / RENDER_CHUNK_SIZE_M)),
    0xf59e0b,
    0x475569,
  );
  const configureGridMat = (gh: THREE.GridHelper) => {
    gh.position.y = 0.08;
    gh.userData.isStageProp = true;
    const mats = Array.isArray(gh.material) ? gh.material : [gh.material];
    for (const m of mats) {
      m.transparent = true;
      m.opacity = 0.28;
      m.depthWrite = false;
    }
  };
  configureGridMat(chunkGridHelper);
  chunkGridHelper.visible = false;
  rootGroup.add(chunkGridHelper);

  // 4. Spatial Chunked InstancedMesh Container + World-Isolated Material Cache
  const assetsGroup = new THREE.Group();
  assetsGroup.name = 'Shinobi_OpenWorld_Assets';
  rootGroup.add(assetsGroup);

  // 4B. Procedural 3D Paved Roadways, Raised Sidewalks, Courtyard Aprons & Walking Paths (Kirigakure)
  let kirigakureRoads: KirigakureRoadMeshes | null = null;
  let lastRoadSignature = '';

  function disposeKirigakureRoads(): void {
    if (kirigakureRoads) {
      rootGroup.remove(kirigakureRoads.group);
      kirigakureRoads.dispose();
      kirigakureRoads = null;
    }
  }

  function syncKirigakureRoads(assets: WorldPlacedAsset[], forceRebuild = false): void {
    const isKiriWorld =
      terrainRef.sizeM >= 900 &&
      assets.some((a) => a.pieceId.startsWith('kiri'));
    if (!isKiriWorld) {
      if (kirigakureRoads) {
        disposeKirigakureRoads();
        lastRoadSignature = '';
      }
      return;
    }

    const sig = `${terrainRef.sizeM}:${terrainRef.resolution}:${assets.length}:${assets[0]?.uid ?? ''}:${assets[assets.length - 1]?.uid ?? ''}`;
    if (!forceRebuild && sig === lastRoadSignature && kirigakureRoads) {
      return;
    }
    lastRoadSignature = sig;
    disposeKirigakureRoads();

    const built = buildKirigakureRoadMeshes(terrainRef, assets, 8);
    const wetMap = new Map(built.wetStoneMaterials.map((w) => [w.mat, w.puddleStrength]));
    for (const mat of built.materials) {
      if (csm) {
        csm.setupMaterial(mat);
      }
      const puddleStr = wetMap.get(mat as THREE.MeshStandardMaterial);
      if (puddleStr !== undefined) {
        applyKirigakureWetStoneShader(mat as THREE.MeshStandardMaterial, puddleStr);
      }
      applyLayeredMistShader(mat, false);
    }
    for (const emMat of built.emissiveMaterials) {
      emMat.emissiveIntensity = 0.72 * (1 + currentEmissiveBoost);
    }
    kirigakureRoads = built;
    rootGroup.add(built.group);
  }

  // 4C. 1:1 Canon Shonen Jump Kirigakure Mizukage Citadel & Fortress Complex
  let kirigakureCitadel: KirigakureCitadelCanonMeshes | null = null;
  let lastCitadelSignature = '';

  function disposeKirigakureCitadel(): void {
    if (kirigakureCitadel) {
      rootGroup.remove(kirigakureCitadel.group);
      kirigakureCitadel.dispose();
      kirigakureCitadel = null;
    }
  }

  function syncKirigakureCitadel(assets: WorldPlacedAsset[], forceRebuild = false): void {
    const isKiriWorld =
      terrainRef.sizeM >= 900 &&
      assets.some((a) => a.pieceId.startsWith('kiri'));
    if (!isKiriWorld) {
      if (kirigakureCitadel) {
        disposeKirigakureCitadel();
        lastCitadelSignature = '';
      }
      return;
    }

    const sig = `${terrainRef.sizeM}:${terrainRef.resolution}`;
    if (!forceRebuild && sig === lastCitadelSignature && kirigakureCitadel) {
      return;
    }
    lastCitadelSignature = sig;
    disposeKirigakureCitadel();

    const built = buildKirigakureCitadelCanonMeshes(terrainRef, palettes.kiri, 8);
    const ownedMats = new Set<THREE.Material>(built.materials);
    for (const mat of built.materials) {
      if (mat instanceof THREE.MeshStandardMaterial) {
        if (csm) {
          csm.setupMaterial(mat);
        }
        applyLayeredMistShader(mat, false);
      }
    }
    // Route any palette-shared moss/foliage materials through the world-isolated clone cache so they receive CSM & mist
    built.group.traverse((obj) => {
      if (obj instanceof THREE.Mesh && obj.material && !Array.isArray(obj.material)) {
        if (!ownedMats.has(obj.material)) {
          obj.material = getOrCloneWorldMaterial(obj.material);
        }
      }
    });
    kirigakureCitadel = built;
    rootGroup.add(built.group);
  }

  // 4D. AAA Continuous Kirigakure Village Perimeter Fortress Wall, Sea-Wall & Canal Water-Gates
  let kirigakurePerimeterWall: KirigakurePerimeterWallMeshes | null = null;
  let lastPerimeterWallSignature = '';

  function disposeKirigakurePerimeterWall(): void {
    if (kirigakurePerimeterWall) {
      rootGroup.remove(kirigakurePerimeterWall.group);
      kirigakurePerimeterWall.dispose();
      kirigakurePerimeterWall = null;
    }
  }

  function syncKirigakurePerimeterWall(assets: WorldPlacedAsset[], forceRebuild = false): void {
    const isKiriWorld =
      terrainRef.sizeM >= 900 &&
      assets.some((a) => a.pieceId.startsWith('kiri'));
    if (!isKiriWorld) {
      if (kirigakurePerimeterWall) {
        disposeKirigakurePerimeterWall();
        lastPerimeterWallSignature = '';
      }
      return;
    }

    const sig = `${terrainRef.sizeM}:${terrainRef.resolution}`;
    if (!forceRebuild && sig === lastPerimeterWallSignature && kirigakurePerimeterWall) {
      return;
    }
    lastPerimeterWallSignature = sig;
    disposeKirigakurePerimeterWall();

    const built = buildKirigakurePerimeterWallMeshes(terrainRef, palettes.kiri, 8);
    const ownedMats = new Set<THREE.Material>(built.materials);
    for (const mat of built.materials) {
      if (mat instanceof THREE.MeshStandardMaterial) {
        if (csm) {
          csm.setupMaterial(mat);
        }
        applyLayeredMistShader(mat, false);
        if (mat.emissiveIntensity > 0.5) {
          mat.emissiveIntensity = 1.55 * (1 + currentEmissiveBoost);
        }
      }
    }
    built.group.traverse((obj) => {
      if (obj instanceof THREE.Mesh && obj.material && !Array.isArray(obj.material)) {
        if (!ownedMats.has(obj.material)) {
          obj.material = getOrCloneWorldMaterial(obj.material);
        }
      }
    });
    kirigakurePerimeterWall = built;
    rootGroup.add(built.group);
  }

  // 4E. Kage-Chambers-Style Banded Cylindrical Cobalt-Blue & Deep-Purple Skyline Towers
  let kirigakureSkylineTowers: KirigakureSkylineTowersMeshes | null = null;
  let lastSkylineSignature = '';

  function disposeKirigakureSkylineTowers(): void {
    if (kirigakureSkylineTowers) {
      rootGroup.remove(kirigakureSkylineTowers.group);
      kirigakureSkylineTowers.dispose();
      kirigakureSkylineTowers = null;
    }
  }

  function syncKirigakureSkylineTowers(assets: WorldPlacedAsset[], forceRebuild = false): void {
    const isKiriWorld =
      terrainRef.sizeM >= 900 &&
      assets.some((a) => a.pieceId.startsWith('kiri'));
    if (!isKiriWorld) {
      if (kirigakureSkylineTowers) {
        disposeKirigakureSkylineTowers();
        lastSkylineSignature = '';
      }
      return;
    }

    const sig = `${terrainRef.sizeM}:${terrainRef.resolution}:${assets.length}`;
    if (!forceRebuild && sig === lastSkylineSignature && kirigakureSkylineTowers) {
      return;
    }
    lastSkylineSignature = sig;
    disposeKirigakureSkylineTowers();

    const built = buildKirigakureSkylineTowersMeshes(terrainRef, assets, palettes.kiri, 8);
    const ownedMats = new Set<THREE.Material>(built.materials);
    for (const mat of built.materials) {
      if (mat instanceof THREE.MeshStandardMaterial) {
        if (csm) {
          csm.setupMaterial(mat);
        }
        applyLayeredMistShader(mat, false);
      }
    }
    for (const emMat of built.emissiveMaterials) {
      emMat.emissiveIntensity = 0.48 * (1 + currentEmissiveBoost * 1.8);
    }
    built.group.traverse((obj) => {
      if (obj instanceof THREE.Mesh && obj.material && !Array.isArray(obj.material)) {
        if (!ownedMats.has(obj.material)) {
          obj.material = getOrCloneWorldMaterial(obj.material);
        }
      }
    });
    kirigakureSkylineTowers = built;
    rootGroup.add(built.group);
  }

  // 4F. Kirigakure Waterway Life (Docks, Boats, Waterfront Markets, Pedestrian Footbridges) & Street-Level Details
  let kirigakureWaterfront: KirigakureWaterfrontAndStreetsMeshes | null = null;
  let lastWaterfrontSignature = '';

  function disposeKirigakureWaterfront(): void {
    if (kirigakureWaterfront) {
      rootGroup.remove(kirigakureWaterfront.group);
      kirigakureWaterfront.dispose();
      kirigakureWaterfront = null;
    }
  }

  function syncKirigakureWaterfront(assets: WorldPlacedAsset[], forceRebuild = false): void {
    const isKiriWorld =
      terrainRef.sizeM >= 900 &&
      assets.some((a) => a.pieceId.startsWith('kiri'));
    if (!isKiriWorld) {
      if (kirigakureWaterfront) {
        disposeKirigakureWaterfront();
        lastWaterfrontSignature = '';
      }
      return;
    }

    const sig = `${terrainRef.sizeM}:${terrainRef.resolution}:${assets.length}`;
    if (!forceRebuild && sig === lastWaterfrontSignature && kirigakureWaterfront) {
      return;
    }
    lastWaterfrontSignature = sig;
    disposeKirigakureWaterfront();

    const built = buildKirigakureWaterfrontAndStreetsMeshes(terrainRef, assets, palettes.kiri, 8);
    for (const mat of built.materials) {
      if (mat instanceof THREE.MeshStandardMaterial) {
        if (csm) {
          csm.setupMaterial(mat);
        }
        applyLayeredMistShader(mat, false);
      }
    }
    for (const emMat of built.emissiveMaterials) {
      emMat.emissiveIntensity = 1.35 * (1 + currentEmissiveBoost);
    }
    kirigakureWaterfront = built;
    rootGroup.add(built.group);
  }

  // 4G. Spacious Kirigakure Ninja Academy Campus (Iconic Mist-Pine Swing Tree, Outdoor Lecture Pavilion, Water-Walking Pool, Sparring Ring & Kunai Range)
  let kirigakureAcademyCampus: KirigakureAcademyCampusMeshes | null = null;
  let lastAcademySignature = '';

  function disposeKirigakureAcademyCampus(): void {
    if (kirigakureAcademyCampus) {
      rootGroup.remove(kirigakureAcademyCampus.group);
      kirigakureAcademyCampus.dispose();
      kirigakureAcademyCampus = null;
    }
  }

  function syncKirigakureAcademyCampus(assets: WorldPlacedAsset[], forceRebuild = false): void {
    const isKiriWorld =
      terrainRef.sizeM >= 900 &&
      assets.some((a) => a.pieceId === 'kiriAcademyCompound');
    if (!isKiriWorld) {
      if (kirigakureAcademyCampus) {
        disposeKirigakureAcademyCampus();
        lastAcademySignature = '';
      }
      return;
    }

    const sig = `${terrainRef.sizeM}:${terrainRef.resolution}`;
    if (!forceRebuild && sig === lastAcademySignature && kirigakureAcademyCampus) {
      return;
    }
    lastAcademySignature = sig;
    disposeKirigakureAcademyCampus();

    const built = buildKirigakureAcademyCampusMeshes(terrainRef, palettes.kiri, 8);
    for (const mat of built.materials) {
      if (mat instanceof THREE.MeshStandardMaterial) {
        if (csm) {
          csm.setupMaterial(mat);
        }
        applyLayeredMistShader(mat, false);
      }
    }
    for (const emMat of built.emissiveMaterials) {
      emMat.emissiveIntensity = 1.3 * (1 + currentEmissiveBoost);
    }
    kirigakureAcademyCampus = built;
    rootGroup.add(built.group);
  }

  // 4H. Kirigakure Rooftop Parkour Network (Launch Ramps, Elevated Alley Catwalks, Sightline Pennants & Street Climbs)
  let kirigakureRooftopParkour: KirigakureRooftopParkourMeshes | null = null;
  let lastRooftopParkourSignature = '';

  function disposeKirigakureRooftopParkour(): void {
    if (kirigakureRooftopParkour) {
      rootGroup.remove(kirigakureRooftopParkour.group);
      kirigakureRooftopParkour.dispose();
      kirigakureRooftopParkour = null;
    }
  }

  function syncKirigakureRooftopParkour(assets: WorldPlacedAsset[], forceRebuild = false): void {
    const isKiriWorld =
      terrainRef.sizeM >= 900 &&
      assets.some((a) => a.pieceId.startsWith('kiri'));
    if (!isKiriWorld) {
      if (kirigakureRooftopParkour) {
        disposeKirigakureRooftopParkour();
        lastRooftopParkourSignature = '';
      }
      return;
    }

    const sig = `${terrainRef.sizeM}:${terrainRef.resolution}:${assets.length}`;
    if (!forceRebuild && sig === lastRooftopParkourSignature && kirigakureRooftopParkour) {
      return;
    }
    lastRooftopParkourSignature = sig;
    disposeKirigakureRooftopParkour();

    const built = buildKirigakureRooftopParkourMeshes(terrainRef, assets, palettes.kiri, 8);
    for (const mat of built.materials) {
      if (mat instanceof THREE.MeshStandardMaterial) {
        if (csm) {
          csm.setupMaterial(mat);
        }
        applyLayeredMistShader(mat, false);
      }
    }
    for (const emMat of built.emissiveMaterials) {
      emMat.emissiveIntensity = 1.25 * (1 + currentEmissiveBoost);
    }
    kirigakureRooftopParkour = built;
    rootGroup.add(built.group);
  }

  // 4I. Kirigakure Living Atmosphere & Landmarks (Harbor Ships, Weeping Willows & Coastal Pines, Spinning Waterwheels, Monumental Torii Gateways, Mossy Suijin Shrines, Drifting Mist Wisps & Soaring Herons)
  let kirigakureVillageLife: KirigakureVillageLifeMeshes | null = null;
  let lastVillageLifeSignature = '';

  function disposeKirigakureVillageLife(): void {
    if (kirigakureVillageLife) {
      rootGroup.remove(kirigakureVillageLife.group);
      kirigakureVillageLife.dispose();
      kirigakureVillageLife = null;
    }
  }

  function syncKirigakureVillageLife(assets: WorldPlacedAsset[], forceRebuild = false): void {
    const isKiriWorld =
      terrainRef.sizeM >= 900 &&
      assets.some((a) => a.pieceId.startsWith('kiri'));
    if (!isKiriWorld) {
      if (kirigakureVillageLife) {
        disposeKirigakureVillageLife();
        lastVillageLifeSignature = '';
      }
      return;
    }

    const sig = `${terrainRef.sizeM}:${terrainRef.resolution}:${assets.length}`;
    if (!forceRebuild && sig === lastVillageLifeSignature && kirigakureVillageLife) {
      return;
    }
    lastVillageLifeSignature = sig;
    disposeKirigakureVillageLife();

    const built = buildKirigakureVillageLifeMeshes(terrainRef, assets, palettes.kiri, 8);
    for (const mat of built.materials) {
      if (mat instanceof THREE.MeshStandardMaterial) {
        if (csm) {
          csm.setupMaterial(mat);
        }
        applyLayeredMistShader(mat, false);
      }
    }
    for (const emMat of built.emissiveMaterials) {
      emMat.emissiveIntensity = 1.3 * (1 + currentEmissiveBoost);
    }
    kirigakureVillageLife = built;
    rootGroup.add(built.group);
  }

  // 4J. Amegakure (Hidden Rain Village) Atmospheric Layer + 1:1 Roads, Sidewalks, Storm Grates, Wet Ground & Konan's Paper Bomb Sea
  let amegakureAtmosphere: AmegakureAtmosphereHandle | null = null;
  let amegakureRoads: AmegakureRoadsAndGroundHandle | null = null;
  let amegakureStreetLife: AmegakureStreetLifeHandle | null = null;
  let konanPaperChasm: KonanPaperBombChasmHandle | null = null;
  let ameGroundTex: { albedoMap: THREE.CanvasTexture; bumpMap: THREE.CanvasTexture } | null = null;
  let terrainUsingAmeGround = false;
  let lastAmeRoadsSig = '';
  let lastAmeDuskBlend = 0;
  let lastAmeRainColor = { r: 0.82, g: 0.89, b: 0.96 };
  let lastAmeSkyTint = { r: 1, g: 1, b: 1 };

  function disposeAmegakureRoads(): void {
    if (amegakureRoads) {
      rootGroup.remove(amegakureRoads.group);
      amegakureRoads.dispose();
      amegakureRoads = null;
    }
    if (amegakureStreetLife) {
      rootGroup.remove(amegakureStreetLife.group);
      amegakureStreetLife.dispose();
      amegakureStreetLife = null;
    }
  }

  function disposeAmegakureAtmosphere(): void {
    if (amegakureAtmosphere) {
      rootGroup.remove(amegakureAtmosphere.group);
      amegakureAtmosphere.dispose();
      amegakureAtmosphere = null;
    }
    if (konanPaperChasm) {
      rootGroup.remove(konanPaperChasm.group);
      konanPaperChasm.dispose();
      konanPaperChasm = null;
    }
    paperChasmActiveUniform.value = 0;
    disposeAmegakureRoads();
    lastAmeRoadsSig = '';
  }

  function applyTerrainMaterialPreset(isAmeWorld: boolean): void {
    if (isAmeWorld) {
      if (!ameGroundTex) {
        ameGroundTex = createAmegakureGroundTextures();
      }
      terrainMat.map = ameGroundTex.albedoMap;
      terrainMat.bumpMap = ameGroundTex.bumpMap;
      terrainMat.bumpScale = 0.22;
      terrainMat.color.setHex(0xbcc8d8);
      terrainMat.roughness = 0.54;
      terrainMat.metalness = 0.16;
      if (!terrainUsingAmeGround) {
        terrainMat.onBeforeCompile = () => {};
        if (csm) csm.setupMaterial(terrainMat);
        applyAmegakureWetGroundShader(terrainMat, waterTimeUniform, mistUniforms.uMistFarColor, 0.78);
        applyLayeredMistShader(terrainMat, false);
        terrainUsingAmeGround = true;
      }
    } else {
      terrainMat.map = terrainDetailTex;
      terrainMat.bumpMap = terrainBumpTex;
      terrainMat.bumpScale = 0.145;
      terrainMat.color.setHex(0xffffff);
      terrainMat.roughness = 0.91;
      terrainMat.metalness = 0.03;
      if (terrainUsingAmeGround) {
        terrainMat.onBeforeCompile = () => {};
        if (csm) csm.setupMaterial(terrainMat);
        applyLayeredMistShader(terrainMat, false);
        terrainUsingAmeGround = false;
      }
    }
    terrainMat.needsUpdate = true;
  }

  function syncAmegakureAtmosphere(assets: WorldPlacedAsset[], forceRoadsRebuild = false): void {
    const isAmeWorld = assets.some((a) => a.pieceId.startsWith('ame'));
    applyTerrainMaterialPreset(isAmeWorld);
    paperChasmActiveUniform.value = isAmeWorld ? 1 : 0;
    if (!isAmeWorld) {
      if (amegakureAtmosphere || amegakureRoads || konanPaperChasm) disposeAmegakureAtmosphere();
      return;
    }
    if (!amegakureAtmosphere) {
      amegakureAtmosphere = buildAmegakureAtmosphere();
      for (const mat of amegakureAtmosphere.opaqueMaterials) {
        applyLayeredMistShader(mat, false);
      }
      amegakureAtmosphere.setSkyBlend(lastAmeDuskBlend, lastAmeRainColor, lastAmeSkyTint);
      rootGroup.add(amegakureAtmosphere.group);
    }
    if (!konanPaperChasm) {
      konanPaperChasm = buildKonanPaperBombChasm();
      rootGroup.add(konanPaperChasm.group);
    }
    const roadsSig = `${terrainRef.sizeM}:${terrainRef.resolution}:${terrainRef.waterLevel}`;
    if (forceRoadsRebuild || !amegakureRoads || roadsSig !== lastAmeRoadsSig) {
      lastAmeRoadsSig = roadsSig;
      disposeAmegakureRoads();
      const built = buildAmegakureRoadsAndGround(terrainRef, assets);
      const wetMap = new Map(built.wetMaterials.map((w) => [w.mat, w.puddleStrength]));
      for (const mat of built.materials) {
        if (mat instanceof THREE.MeshStandardMaterial) {
          if (csm) {
            csm.setupMaterial(mat);
          }
          const puddleStr = wetMap.get(mat);
          if (puddleStr !== undefined) {
            applyAmegakureWetGroundShader(
              mat,
              waterTimeUniform,
              mistUniforms.uMistFarColor,
              puddleStr,
            );
          }
          applyLayeredMistShader(mat, false);
        }
      }
      amegakureRoads = built;
      rootGroup.add(built.group);

      const streetLife = buildAmegakureStreetLife(terrainRef);
      for (const mat of streetLife.opaqueMaterials) {
        if (csm) csm.setupMaterial(mat);
        applyLayeredMistShader(mat, false);
      }
      streetLife.setDuskBlend(lastAmeDuskBlend);
      amegakureStreetLife = streetLife;
      rootGroup.add(streetLife.group);
    }
  }

  const worldMaterialCache = new Map<THREE.Material, THREE.Material>();
  const worldWaterClones = new Set<THREE.MeshStandardMaterial>();
  const worldEmissiveEntries: Array<{ mat: THREE.MeshStandardMaterial; baseIntensity: number }> = [];
  let currentEmissiveBoost = 0;

  let csm: CSM | null = null;
  const sunDirection = new THREE.Vector3(-0.45, -0.78, -0.42).normalize();
  const sunColor = new THREE.Color(0xfff4dc);
  let sunIntensity = 2.0;
  let sunShadowRadius = 2.0;

  function getOrCloneWorldMaterial(src: THREE.Material): THREE.Material {
    const existing = worldMaterialCache.get(src);
    if (existing) return existing;
    const cloned = src.clone();
    worldMaterialCache.set(src, cloned);

    const isCanalWaterClone =
      src === palettes.kiri.canalWater && cloned instanceof THREE.MeshStandardMaterial;
    if (isCanalWaterClone) {
      worldWaterClones.add(cloned);
    }

    if (cloned instanceof THREE.MeshStandardMaterial) {
      const lum = cloned.emissive.r + cloned.emissive.g + cloned.emissive.b;
      if (lum > 0.06 && cloned.emissiveIntensity > 0.05) {
        const baseIntensity = cloned.emissiveIntensity;
        worldEmissiveEntries.push({ mat: cloned, baseIntensity });
        cloned.emissiveIntensity = baseIntensity * (1 + currentEmissiveBoost);
      }
    }

    if (csm) {
      csm.setupMaterial(cloned);
    }
    if (isCanalWaterClone) {
      applyKirigakureFlowingWaterShader(cloned, {
        timeUniform: waterTimeUniform,
        skyTintUniform: mistUniforms.uMistFarColor,
        isSubPieceWater: true,
      });
    }
    applyLayeredMistShader(cloned, true);
    return cloned;
  }

  function applySunToCsmLights(): void {
    if (!csm) return;
    csm.lightDirection.copy(sunDirection);
    csm.lightIntensity = sunIntensity;
    for (let i = 0; i < csm.lights.length; i++) {
      const l = csm.lights[i];
      l.color.copy(sunColor);
      l.intensity = sunIntensity;
      l.shadow.bias = -0.00032;
      l.shadow.normalBias = 0.055;
      l.shadow.radius = sunShadowRadius;
    }
  }

  function teardownCsm(): void {
    if (!csm) return;
    csm.remove();
    csm.dispose();
    csm = null;
  }

  function ensureCsmState(): void {
    const shouldHaveCsm = active && canUseCsm && shadowConfig.csmEnabled;
    if (!shouldHaveCsm) {
      teardownCsm();
      return;
    }
    if (!options?.camera || !options?.scene) return;

    // Cap per-cascade shadow map size to 1024 on massive maps so VRAM stays lean & crash-proof
    const safeShadowRes = Math.min(shadowConfig.shadowResolution, 1024);
    const needsRecreate =
      !csm ||
      csm.cascades !== shadowConfig.cascades ||
      csm.maxFar !== shadowConfig.shadowDistanceM ||
      csm.mode !== shadowConfig.cascadeSplitMode ||
      csm.shadowMapSize !== safeShadowRes;

    if (!needsRecreate) {
      applySunToCsmLights();
      return;
    }

    teardownCsm();
    csm = new CSM({
      camera: options.camera,
      parent: options.scene,
      cascades: shadowConfig.cascades,
      maxFar: shadowConfig.shadowDistanceM,
      mode: shadowConfig.cascadeSplitMode,
      shadowMapSize: safeShadowRes,
      shadowBias: -0.00032,
      lightDirection: sunDirection.clone(),
      lightIntensity: sunIntensity,
      lightNear: 1,
      lightFar: 1200,
      lightMargin: 220,
    });
    csm.fade = true;
    applySunToCsmLights();

    terrainMat.onBeforeCompile = () => {};
    csm.setupMaterial(terrainMat);
    if (terrainUsingAmeGround) {
      applyAmegakureWetGroundShader(terrainMat, waterTimeUniform, mistUniforms.uMistFarColor, 0.78);
    }
    applyLayeredMistShader(terrainMat, false);

    waterMat.onBeforeCompile = () => {};
    csm.setupMaterial(waterMat);
    applyKirigakureFlowingWaterShader(waterMat, {
      timeUniform: waterTimeUniform,
      skyTintUniform: mistUniforms.uMistFarColor,
      paperChasmUniform,
      paperChasmRotUniform,
      paperChasmActiveUniform,
    });
    applyLayeredMistShader(waterMat, false);

    for (const mat of worldMaterialCache.values()) {
      mat.onBeforeCompile = () => {};
      csm.setupMaterial(mat);
      if (mat instanceof THREE.MeshStandardMaterial && worldWaterClones.has(mat)) {
        applyKirigakureFlowingWaterShader(mat, {
          timeUniform: waterTimeUniform,
          skyTintUniform: mistUniforms.uMistFarColor,
          isSubPieceWater: true,
        });
      }
      applyLayeredMistShader(mat, true);
    }
    if (kirigakureRoads) {
      const wetMap = new Map(kirigakureRoads.wetStoneMaterials.map((w) => [w.mat, w.puddleStrength]));
      for (const mat of kirigakureRoads.materials) {
        mat.onBeforeCompile = () => {};
        csm.setupMaterial(mat);
        const puddleStr = wetMap.get(mat as THREE.MeshStandardMaterial);
        if (puddleStr !== undefined) {
          applyKirigakureWetStoneShader(mat as THREE.MeshStandardMaterial, puddleStr);
        }
        applyLayeredMistShader(mat, false);
      }
    }
    if (amegakureRoads) {
      const wetMap = new Map(amegakureRoads.wetMaterials.map((w) => [w.mat, w.puddleStrength]));
      for (const mat of amegakureRoads.materials) {
        if (mat instanceof THREE.MeshStandardMaterial) {
          mat.onBeforeCompile = () => {};
          csm.setupMaterial(mat);
          const puddleStr = wetMap.get(mat);
          if (puddleStr !== undefined) {
            applyAmegakureWetGroundShader(
              mat,
              waterTimeUniform,
              mistUniforms.uMistFarColor,
              puddleStr,
            );
          }
          applyLayeredMistShader(mat, false);
        }
      }
    }
    if (amegakureStreetLife) {
      for (const mat of amegakureStreetLife.opaqueMaterials) {
        mat.onBeforeCompile = () => {};
        csm.setupMaterial(mat);
        applyLayeredMistShader(mat, false);
      }
    }
    if (kirigakureCitadel) {
      for (const mat of kirigakureCitadel.materials) {
        if (mat instanceof THREE.MeshStandardMaterial) {
          mat.onBeforeCompile = () => {};
          csm.setupMaterial(mat);
          applyLayeredMistShader(mat, false);
        }
      }
    }
    if (kirigakurePerimeterWall) {
      for (const mat of kirigakurePerimeterWall.materials) {
        if (mat instanceof THREE.MeshStandardMaterial) {
          mat.onBeforeCompile = () => {};
          csm.setupMaterial(mat);
          applyLayeredMistShader(mat, false);
        }
      }
    }
    if (kirigakureSkylineTowers) {
      for (const mat of kirigakureSkylineTowers.materials) {
        if (mat instanceof THREE.MeshStandardMaterial) {
          mat.onBeforeCompile = () => {};
          csm.setupMaterial(mat);
          applyLayeredMistShader(mat, false);
        }
      }
    }
    if (kirigakureWaterfront) {
      for (const mat of kirigakureWaterfront.materials) {
        if (mat instanceof THREE.MeshStandardMaterial) {
          mat.onBeforeCompile = () => {};
          csm.setupMaterial(mat);
          applyLayeredMistShader(mat, false);
        }
      }
    }
    if (kirigakureAcademyCampus) {
      for (const mat of kirigakureAcademyCampus.materials) {
        if (mat instanceof THREE.MeshStandardMaterial) {
          mat.onBeforeCompile = () => {};
          csm.setupMaterial(mat);
          applyLayeredMistShader(mat, false);
        }
      }
    }
    if (kirigakureRooftopParkour) {
      for (const mat of kirigakureRooftopParkour.materials) {
        if (mat instanceof THREE.MeshStandardMaterial) {
          mat.onBeforeCompile = () => {};
          csm.setupMaterial(mat);
          applyLayeredMistShader(mat, false);
        }
      }
    }
    if (kirigakureVillageLife) {
      for (const mat of kirigakureVillageLife.materials) {
        if (mat instanceof THREE.MeshStandardMaterial) {
          mat.onBeforeCompile = () => {};
          csm.setupMaterial(mat);
          applyLayeredMistShader(mat, false);
        }
      }
    }
    csm.updateFrustums();
  }

  /**
   * Merged-Prototype Cache:
   * Each NarutoPieceId is built ONCE, merged by material into ~6-10 BufferGeometries,
   * and all temporary raw geometries are disposed immediately.
   * Result: ~95% reduction in draw calls & scene-graph memory!
   */
  const mergedPrototypeCache = new Map<NarutoPieceId, MergedPiecePrototype>();
  const _protoBox = new THREE.Box3();
  const _protoSphere = new THREE.Sphere();

  function getOrBuildMergedPrototype(pieceId: NarutoPieceId): MergedPiecePrototype {
    const cached = mergedPrototypeCache.get(pieceId);
    if (cached) return cached;

    const built = buildAnyNarutoPiece(pieceId, palettes);
    built.root.updateMatrixWorld(true);
    _protoBox.setFromObject(built.root);
    _protoBox.getBoundingSphere(_protoSphere);
    const boundingRadius = Math.max(4, _protoSphere.radius);

    // Bucket sub-meshes by (worldMaterial, castShadow, receiveShadow)
    const buckets = new Map<
      string,
      {
        material: THREE.Material;
        castShadow: boolean;
        receiveShadow: boolean;
        geometries: THREE.BufferGeometry[];
      }
    >();
    const materialIds = new Map<THREE.Material, number>();
    let nextMatId = 1;

    built.root.traverse((obj) => {
      if (obj instanceof THREE.Mesh && obj.geometry && obj.visible) {
        if (obj.userData?.isInkOutline || obj.userData?.isStageProp) return;
        if (obj.name === 'Canal_Water_Surface' || obj.name === 'Harbor_Water_Pad') return;
        const srcMat = Array.isArray(obj.material) ? obj.material[0] : obj.material;
        if (!srcMat) return;

        const worldMat = getOrCloneWorldMaterial(srcMat);
        let mid = materialIds.get(worldMat);
        if (mid === undefined) {
          mid = nextMatId++;
          materialIds.set(worldMat, mid);
        }

        const castShadow = Boolean(obj.castShadow);
        const receiveShadow = Boolean(obj.receiveShadow);
        const bucketKey = `${mid}:${castShadow ? 1 : 0}:${receiveShadow ? 1 : 0}`;
        let bucket = buckets.get(bucketKey);
        if (!bucket) {
          bucket = { material: worldMat, castShadow, receiveShadow, geometries: [] };
          buckets.set(bucketKey, bucket);
        }

        const norm = normalizeGeometryForMerge(obj.geometry, obj.matrixWorld);
        if (norm) {
          bucket.geometries.push(norm);
        }
      }
    });

    const batches: MergedPrototypeBatch[] = [];
    for (const bucket of buckets.values()) {
      if (bucket.geometries.length === 0) continue;
      const merged =
        bucket.geometries.length === 1
          ? bucket.geometries[0]
          : mergeGeometries(bucket.geometries, false);

      if (bucket.geometries.length > 1) {
        for (const g of bucket.geometries) g.dispose();
      }

      if (merged) {
        merged.computeBoundingSphere();
        batches.push({
          geometry: merged,
          material: bucket.material,
          castShadow: bucket.castShadow,
          receiveShadow: bucket.receiveShadow,
        });
      }
    }

    // Immediately dispose the temporary unmerged prototype geometries to prevent VRAM leaks!
    built.root.traverse((obj) => {
      if (obj instanceof THREE.Mesh || obj instanceof THREE.LineSegments) {
        obj.geometry?.dispose();
      }
    });

    const proto: MergedPiecePrototype = {
      batches,
      boundingRadius,
      isFineDetail: FAR_DETAIL_CULL_PIECES.has(pieceId),
    };
    mergedPrototypeCache.set(pieceId, proto);
    return proto;
  }

  // Active Spatial Chunks & Asset List
  let currentAssets: WorldPlacedAsset[] = [];
  const renderChunks = new Map<string, SpatialRenderChunk>();
  const allInstancedMeshes: THREE.InstancedMesh[] = [];

  // Reusable scratch objects (zero GC in render/sync loops)
  const _dummy = new THREE.Object3D();
  const _lastCullCamPos = new THREE.Vector3(Infinity, Infinity, Infinity);
  let lastReportedKey = '';

  function clearRenderChunks(): void {
    for (const chunk of renderChunks.values()) {
      for (const entry of chunk.entries) {
        assetsGroup.remove(entry.instancedMesh);
        entry.instancedMesh.dispose();
      }
    }
    renderChunks.clear();
    allInstancedMeshes.length = 0;
  }

  function rebuildSpatialInstancedChunks(assets: WorldPlacedAsset[]): void {
    clearRenderChunks();
    currentAssets = assets;

    // 1. Group placed assets into Spatial Chunks -> pieceId buckets
    const chunkAssetBuckets = new Map<
      string,
      {
        cx: number;
        cz: number;
        byPiece: Map<NarutoPieceId, WorldPlacedAsset[]>;
        maxShadowDist: number;
        assetCount: number;
      }
    >();

    for (const a of assets) {
      const gx = Math.floor(a.x / RENDER_CHUNK_SIZE_M);
      const gz = Math.floor(a.z / RENDER_CHUNK_SIZE_M);
      const key = `${gx}_${gz}`;
      let cb = chunkAssetBuckets.get(key);
      if (!cb) {
        cb = {
          cx: (gx + 0.5) * RENDER_CHUNK_SIZE_M,
          cz: (gz + 0.5) * RENDER_CHUNK_SIZE_M,
          byPiece: new Map(),
          maxShadowDist: 0,
          assetCount: 0,
        };
        chunkAssetBuckets.set(key, cb);
      }
      cb.assetCount += 1;
      const profile = computeAssetShadowProfile(a.pieceId, a.scale, shadowConfig);
      if (profile.maxShadowDistanceM > cb.maxShadowDist) {
        cb.maxShadowDist = profile.maxShadowDistanceM;
      }
      let list = cb.byPiece.get(a.pieceId);
      if (!list) {
        list = [];
        cb.byPiece.set(a.pieceId, list);
      }
      list.push(a);
    }

    // 2. Emit 1 THREE.InstancedMesh per (chunk, pieceId, materialBatch) with tight bounding spheres!
    for (const [key, cb] of chunkAssetBuckets.entries()) {
      const entries: ChunkInstancedMeshEntry[] = [];

      for (const [pieceId, list] of cb.byPiece.entries()) {
        const proto = getOrBuildMergedPrototype(pieceId);
        const count = list.length;
        const instanceUids = list.map((a) => a.uid);

        for (let b = 0; b < proto.batches.length; b++) {
          const batch = proto.batches[b];
          const allowCast = batch.castShadow && !NO_SHADOW_CASTER_PIECES.has(pieceId);
          const im = new THREE.InstancedMesh(batch.geometry, batch.material, count);
          im.name = `Chunk_${key}_${pieceId}_B${b}`;
          im.castShadow = allowCast;
          im.receiveShadow = batch.receiveShadow;
          im.userData.instanceUids = instanceUids;

          const canTintInstances =
            !batch.material.transparent &&
            !(
              batch.material instanceof THREE.MeshStandardMaterial &&
              batch.material.emissiveIntensity > 0.15
            );
          const _instColor = new THREE.Color();

          for (let i = 0; i < count; i++) {
            const a = list[i];
            _dummy.position.set(a.x, a.y, a.z);
            _dummy.rotation.set(0, (a.rotDeg * Math.PI) / 180, 0);
            const sxz = a.scale || 1;
            _dummy.scale.set(sxz, a.scaleY ?? sxz, sxz);
            _dummy.updateMatrix();
            im.setMatrixAt(i, _dummy.matrix);
            if (canTintInstances) {
              // Subtle deterministic stone/roof weathering variation per building instance
              let h = 2166136261;
              for (let c = 0; c < a.uid.length; c++) {
                h = Math.imul(h ^ a.uid.charCodeAt(c), 16777619);
              }
              const n1 = ((h >>> 0) % 1000) / 1000;
              const n2 = (((h >>> 11) ^ 0x5bd1e995) % 1000) / 1000;
              const shade = 0.87 + n1 * 0.18;
              const coolShift = (n2 - 0.5) * 0.08;
              _instColor.setRGB(
                Math.min(1.06, shade - coolShift * 0.55),
                Math.min(1.06, shade),
                Math.min(1.06, shade + coolShift),
              );
              im.setColorAt(i, _instColor);
            }
          }
          im.instanceMatrix.needsUpdate = true;
          if (im.instanceColor) im.instanceColor.needsUpdate = true;
          im.computeBoundingSphere();

          assetsGroup.add(im);
          allInstancedMeshes.push(im);
          entries.push({
            instancedMesh: im,
            pieceId,
            originallyCastShadow: allowCast,
            isFineDetail: proto.isFineDetail,
            instanceUids,
            assetRefs: list,
          });
        }
      }

      renderChunks.set(key, {
        key,
        centerX: cb.cx,
        centerZ: cb.cz,
        maxShadowDistanceM: Math.min(240, Math.max(115, cb.maxShadowDist)) + RENDER_CHUNK_SIZE_M * 0.65,
        assetCount: cb.assetCount,
        entries,
        castShadowActive: true,
        detailVisible: true,
      });
    }
  }

  function refreshChunkShadowProfiles(): void {
    for (const chunk of renderChunks.values()) {
      let maxDist = 120;
      for (const entry of chunk.entries) {
        for (const a of entry.assetRefs) {
          const profile = computeAssetShadowProfile(a.pieceId, a.scale, shadowConfig);
          if (profile.maxShadowDistanceM > maxDist) maxDist = profile.maxShadowDistanceM;
        }
      }
      chunk.maxShadowDistanceM = Math.min(240, maxDist) + RENDER_CHUNK_SIZE_M * 0.65;
    }
  }

  function runDistanceShadowCulling(camPos: THREE.Vector3, force = false): void {
    const movedSq = _lastCullCamPos.distanceToSquared(camPos);
    if (!force && movedSq < 16.0) {
      return;
    }
    _lastCullCamPos.copy(camPos);

    let activeCasters = 0;
    let culledCasters = 0;
    const cx = camPos.x;
    const cz = camPos.z;
    const detailCullDistSq = 460 * 460;

    for (const chunk of renderChunks.values()) {
      const dx = chunk.centerX - cx;
      const dz = chunk.centerZ - cz;
      const distSq = dx * dx + dz * dz;
      const shouldCast = distSq <= chunk.maxShadowDistanceM * chunk.maxShadowDistanceM;
      const showDetail = distSq <= detailCullDistSq;

      if (shouldCast) activeCasters += chunk.assetCount;
      else culledCasters += chunk.assetCount;

      if (shouldCast !== chunk.castShadowActive || showDetail !== chunk.detailVisible || force) {
        chunk.castShadowActive = shouldCast;
        chunk.detailVisible = showDetail;
        for (let i = 0; i < chunk.entries.length; i++) {
          const e = chunk.entries[i];
          e.instancedMesh.castShadow = shouldCast && e.originallyCastShadow;
          if (e.isFineDetail) {
            e.instancedMesh.visible = showDetail;
          }
        }
      }
    }

    const stats: OpenWorldShadowStats = {
      totalAssets: currentAssets.length,
      activeCasters,
      culledCasters,
      csmActive: Boolean(csm),
      cascades: shadowConfig.cascades,
      shadowDistanceM: shadowConfig.shadowDistanceM,
    };
    const nextKey = `${stats.totalAssets}:${stats.activeCasters}:${stats.culledCasters}:${stats.csmActive ? 1 : 0}:${stats.cascades}:${stats.shadowDistanceM}`;
    if (nextKey !== lastReportedKey) {
      lastReportedKey = nextKey;
      callbacks.onShadowStatsChange?.(stats);
    }
  }

  // 5. District Beacon Pins (Stage-only, hidden in clean explore view unless grid overlay is enabled)
  const districtPinsGroup = new THREE.Group();
  districtPinsGroup.name = 'OpenWorld_District_Pins';
  districtPinsGroup.userData.isStageProp = true;
  districtPinsGroup.visible = false;
  rootGroup.add(districtPinsGroup);
  const pinPoleGeo = new THREE.CylinderGeometry(0.18, 0.18, 16, 8);
  const pinHeadGeo = new THREE.OctahedronGeometry(1.5, 0);
  const pinMaterials: THREE.Material[] = [];

  // 5B. Enterable Venue Doorway Portals (Kirigakure civic/clan/merchant interior entry beacons)
  const venuePortalsGroup = new THREE.Group();
  venuePortalsGroup.name = 'OpenWorld_Venue_Doorway_Portals';
  venuePortalsGroup.userData.isStageProp = true;
  rootGroup.add(venuePortalsGroup);

  const portalCollarGeo = new THREE.RingGeometry(1.36, 2.28, 32);
  portalCollarGeo.rotateX(-Math.PI / 2);
  const portalRingGeo = new THREE.RingGeometry(0.92, 1.32, 28);
  portalRingGeo.rotateX(-Math.PI / 2);
  const portalOuterRingGeo = new THREE.RingGeometry(1.56, 1.92, 32);
  portalOuterRingGeo.rotateX(-Math.PI / 2);
  const portalCoreGeo = new THREE.CircleGeometry(0.88, 24);
  portalCoreGeo.rotateX(-Math.PI / 2);
  const portalPylonGeo = new THREE.CylinderGeometry(0.085, 0.135, 3.35, 10);
  const portalArchGeo = new THREE.TorusGeometry(1.52, 0.09, 8, 24, Math.PI);
  const portalDiamondGeo = new THREE.OctahedronGeometry(0.68, 0);
  const portalHitGeo = new THREE.CylinderGeometry(4.6, 4.6, 10.5, 10);

  const portalCollarMat = new THREE.MeshStandardMaterial({
    color: 0x162230,
    roughness: 0.72,
    metalness: 0.2,
    side: THREE.DoubleSide,
  });
  const portalRingMatBase = new THREE.MeshStandardMaterial({
    color: 0x38bdf8,
    emissive: 0x0ea5e9,
    emissiveIntensity: 1.22,
    roughness: 0.24,
    metalness: 0.22,
    side: THREE.DoubleSide,
  });
  const portalCoreMatBase = new THREE.MeshBasicMaterial({
    color: 0x7dd3fc,
    transparent: true,
    opacity: 0.34,
    depthWrite: false,
    side: THREE.DoubleSide,
  });
  const portalPylonMatBase = new THREE.MeshBasicMaterial({
    color: 0x38bdf8,
    transparent: true,
    opacity: 0.46,
    depthWrite: false,
  });
  const portalHitMat = new THREE.MeshBasicMaterial({
    colorWrite: false,
    depthWrite: false,
    transparent: true,
    opacity: 0,
  });

  interface VenuePortalVisual {
    venue: AmegakureResolvedVenue;
    group: THREE.Group;
    diamond: THREE.Mesh;
    ringMat: THREE.MeshStandardMaterial;
    coreMat: THREE.MeshBasicMaterial;
    pylonMat: THREE.MeshBasicMaterial;
    baseY: number;
  }
  const venuePortalVisuals: VenuePortalVisual[] = [];
  const portalHitMeshes: THREE.Mesh[] = [];
  let resolvedVenues: AmegakureResolvedVenue[] = [];
  const venueById = new Map<string, AmegakureResolvedVenue>();
  const venueByAssetUid = new Map<string, AmegakureResolvedVenue>();
  let hoveredVenueId: string | null = null;

  function syncVenuePortals(assets: WorldPlacedAsset[]): void {
    while (venuePortalsGroup.children.length > 0) {
      venuePortalsGroup.remove(venuePortalsGroup.children[0]);
    }
    for (const v of venuePortalVisuals) {
      v.ringMat.dispose();
      v.coreMat.dispose();
      v.pylonMat.dispose();
    }
    venuePortalVisuals.length = 0;
    portalHitMeshes.length = 0;
    venueById.clear();
    venueByAssetUid.clear();

    const isAmeWorld = assets.some((a) => a.pieceId.startsWith('ame'));
    if (!isAmeWorld) {
      resolvedVenues = [];
      hoveredVenueId = null;
      callbacks.onResolvedVenuesChange?.([]);
      return;
    }

    resolvedVenues = resolveAmegakureVenuePortals(assets, terrainRef);
    for (const venue of resolvedVenues) {
      venueById.set(venue.spec.id, venue);
      venueByAssetUid.set(venue.assetUid, venue);

      const pGroup = new THREE.Group();
      pGroup.position.set(venue.doorwayPos.x, venue.doorwayPos.y + 0.56, venue.doorwayPos.z);
      pGroup.rotation.y = venue.doorwayPos.yawRad;
      pGroup.userData.isStageProp = true;
      pGroup.userData.venueId = venue.spec.id;

      const ringMat = portalRingMatBase.clone();
      const coreMat = portalCoreMatBase.clone();
      const pylonMat = portalPylonMatBase.clone();

      const collarMesh = new THREE.Mesh(portalCollarGeo, portalCollarMat);
      collarMesh.position.y = -0.025;
      collarMesh.userData.isStageProp = true;
      pGroup.add(collarMesh);

      const ringMesh = new THREE.Mesh(portalRingGeo, ringMat);
      ringMesh.userData.isStageProp = true;
      pGroup.add(ringMesh);

      const outerRingMesh = new THREE.Mesh(portalOuterRingGeo, ringMat);
      outerRingMesh.position.y = 0.015;
      outerRingMesh.userData.isStageProp = true;
      pGroup.add(outerRingMesh);

      const coreMesh = new THREE.Mesh(portalCoreGeo, coreMat);
      coreMesh.position.y = -0.008;
      coreMesh.userData.isStageProp = true;
      pGroup.add(coreMesh);

      for (const px of [-1.52, 1.52]) {
        const pylon = new THREE.Mesh(portalPylonGeo, pylonMat);
        pylon.position.set(px, 1.66, 0);
        pylon.userData.isStageProp = true;
        pGroup.add(pylon);
      }

      const archMesh = new THREE.Mesh(portalArchGeo, ringMat);
      archMesh.position.y = 2.85;
      archMesh.userData.isStageProp = true;
      pGroup.add(archMesh);

      const diamond = new THREE.Mesh(portalDiamondGeo, ringMat);
      diamond.position.y = 5.15;
      diamond.userData.isStageProp = true;
      diamond.userData.venueId = venue.spec.id;
      pGroup.add(diamond);

      const hitMesh = new THREE.Mesh(portalHitGeo, portalHitMat);
      hitMesh.position.y = 4.8;
      hitMesh.userData.isStageProp = true;
      hitMesh.userData.venueId = venue.spec.id;
      pGroup.add(hitMesh);

      venuePortalsGroup.add(pGroup);
      portalHitMeshes.push(hitMesh);
      venuePortalVisuals.push({
        venue,
        group: pGroup,
        diamond,
        ringMat,
        coreMat,
        pylonMat,
        baseY: 5.15,
      });
    }

    callbacks.onResolvedVenuesChange?.(resolvedVenues);
  }

  // 6. Interactive Brush Cursor Ring (for Terrain Sculpting, Scatter, Erase)
  const brushRingGroup = new THREE.Group();
  brushRingGroup.visible = false;
  brushRingGroup.userData.isStageProp = true;
  const brushRingMat = new THREE.MeshBasicMaterial({
    color: 0xf59e0b,
    side: THREE.DoubleSide,
    transparent: true,
    opacity: 0.85,
    depthWrite: false,
  });
  const brushRingMesh = new THREE.Mesh(new THREE.RingGeometry(0.92, 1.0, 48), brushRingMat);
  brushRingMesh.rotation.x = -Math.PI / 2;
  brushRingGroup.add(brushRingMesh);
  const brushCenterDot = new THREE.Mesh(
    new THREE.CircleGeometry(0.08, 16),
    new THREE.MeshBasicMaterial({
      color: 0xffffff,
      side: THREE.DoubleSide,
      transparent: true,
      opacity: 0.9,
      depthWrite: false,
    }),
  );
  brushCenterDot.rotation.x = -Math.PI / 2;
  brushRingGroup.add(brushCenterDot);
  rootGroup.add(brushRingGroup);

  // 7. Place / Line Ghost Preview Mesh (reuses merged prototype geometries — zero extra VRAM!)
  const ghostGroup = new THREE.Group();
  ghostGroup.visible = false;
  ghostGroup.userData.isStageProp = true;
  rootGroup.add(ghostGroup);

  const ghostMat = new THREE.MeshBasicMaterial({
    color: 0xf5d038,
    transparent: true,
    opacity: 0.42,
    depthWrite: false,
  });
  let ghostPieceId: NarutoPieceId | null = null;

  function ensureGhostPiece(pieceId: NarutoPieceId): void {
    if (ghostPieceId === pieceId && ghostGroup.children.length > 0) return;
    ghostPieceId = pieceId;
    while (ghostGroup.children.length > 0) {
      ghostGroup.remove(ghostGroup.children[0]);
    }
    const proto = getOrBuildMergedPrototype(pieceId);
    for (const batch of proto.batches) {
      const m = new THREE.Mesh(batch.geometry, ghostMat);
      m.castShadow = false;
      m.receiveShadow = false;
      m.userData.isStageProp = true;
      ghostGroup.add(m);
    }
  }

  // 8. Line-Placement Preview Ribbon
  let lineStart: { x: number; z: number } | null = null;
  const linePreviewPositions = new Float32Array(6);
  const linePreviewGeo = new THREE.BufferGeometry();
  linePreviewGeo.setAttribute('position', new THREE.BufferAttribute(linePreviewPositions, 3));
  const linePreviewMat = new THREE.LineBasicMaterial({ color: 0x38bdf8 });
  const linePreviewObj = new THREE.Line(linePreviewGeo, linePreviewMat);
  linePreviewObj.visible = false;
  linePreviewObj.userData.isStageProp = true;
  rootGroup.add(linePreviewObj);

  // Sculpting drag state
  let isSculptDragging = false;
  let flattenLockedHeight: number | undefined;
  let lastBrushPos: { x: number; z: number } | null = null;

  // Scratch vectors (zero GC inside animation loop)
  const _forward = new THREE.Vector3();
  const _right = new THREE.Vector3();
  const _move = new THREE.Vector3();
  const _up = new THREE.Vector3(0, 1, 0);
  let lastCamReportMs = 0;
  let walkPhase = 0;

  function rebuildGridForSize(sizeM: number): void {
    rootGroup.remove(chunkGridHelper);
    chunkGridHelper.geometry.dispose();
    if (Array.isArray(chunkGridHelper.material)) {
      chunkGridHelper.material.forEach((m) => m.dispose());
    } else {
      chunkGridHelper.material.dispose();
    }
    chunkGridHelper = new THREE.GridHelper(
      sizeM,
      Math.max(2, Math.round(sizeM / RENDER_CHUNK_SIZE_M)),
      0xf59e0b,
      0x475569,
    );
    configureGridMat(chunkGridHelper);
    chunkGridHelper.visible = toolConfig.showChunkGrid;
    rootGroup.add(chunkGridHelper);
  }

  function applyStrokeAt(x: number, z: number): boolean {
    if (!isTerrainTool(toolConfig.tool)) return false;
    const modified = applyTerrainBrush(terrainRef, {
      tool: toolConfig.tool,
      x,
      z,
      radiusM: toolConfig.brushRadiusM,
      strength: toolConfig.brushStrength,
      targetHeight:
        toolConfig.tool === 'flatten' || toolConfig.tool === 'road'
          ? flattenLockedHeight
          : undefined,
      paintLayer: toolConfig.paintLayer,
    });
    if (modified > 0) {
      syncTerrainGeometryFromData(terrainGeo, terrainRef);
      // Fast O(affected chunks) instance matrix re-grounding without rebuilding meshes
      const brushPad = toolConfig.brushRadiusM + RENDER_CHUNK_SIZE_M * 0.8;
      for (const chunk of renderChunks.values()) {
        if (Math.abs(chunk.centerX - x) > brushPad || Math.abs(chunk.centerZ - z) > brushPad) {
          continue;
        }
        for (const entry of chunk.entries) {
          let dirty = false;
          for (let i = 0; i < entry.assetRefs.length; i++) {
            const a = entry.assetRefs[i];
            if (Math.hypot(a.x - x, a.z - z) <= toolConfig.brushRadiusM + 10) {
              const ny = sampleTerrainHeight(terrainRef, a.x, a.z) + a.yOffset;
              a.y = ny;
              _dummy.position.set(a.x, ny, a.z);
              _dummy.rotation.set(0, (a.rotDeg * Math.PI) / 180, 0);
              const sxz = a.scale || 1;
              _dummy.scale.set(sxz, a.scaleY ?? sxz, sxz);
              _dummy.updateMatrix();
              entry.instancedMesh.setMatrixAt(i, _dummy.matrix);
              dirty = true;
            }
          }
          if (dirty) {
            entry.instancedMesh.instanceMatrix.needsUpdate = true;
            entry.instancedMesh.computeBoundingSphere();
          }
        }
      }
      return true;
    }
    return false;
  }

  return {
    rootGroup,
    assetsGroup,

    setActive(nextActive: boolean) {
      active = nextActive;
      rootGroup.visible = nextActive;
      ensureCsmState();
      if (!nextActive) {
        brushRingGroup.visible = false;
        ghostGroup.visible = false;
        linePreviewObj.visible = false;
        lineStart = null;
        isSculptDragging = false;
      } else if (options?.camera) {
        runDistanceShadowCulling(options.camera.position, true);
      }
    },

    syncTerrain(terrain: OpenWorldTerrain) {
      const sizeOrResChanged =
        terrain.sizeM !== terrainRef.sizeM || terrain.resolution !== terrainRef.resolution;
      terrainRef = terrain;

      if (sizeOrResChanged) {
        const nextGeo = createOpenWorldTerrainGeometry(terrain);
        terrainMesh.geometry = nextGeo;
        terrainGeo.dispose();
        terrainGeo = nextGeo;

        const nextWaterGeo = new THREE.PlaneGeometry(
          terrain.sizeM + 1400,
          terrain.sizeM + 1400,
          96,
          96,
        );
        nextWaterGeo.rotateX(-Math.PI / 2);
        waterMesh.geometry = nextWaterGeo;
        waterGeo.dispose();
        waterGeo = nextWaterGeo;

        rebuildGridForSize(terrain.sizeM);
      } else {
        syncTerrainGeometryFromData(terrainGeo, terrain);
      }
      waterMesh.position.y = terrain.waterLevel;
      if (currentAssets.length > 0) {
        syncKirigakureRoads(currentAssets, true);
        syncKirigakureCitadel(currentAssets, true);
        syncKirigakurePerimeterWall(currentAssets, true);
        syncKirigakureSkylineTowers(currentAssets, true);
        syncKirigakureWaterfront(currentAssets, true);
        syncKirigakureAcademyCampus(currentAssets, true);
        syncKirigakureRooftopParkour(currentAssets, true);
        syncKirigakureVillageLife(currentAssets, true);
        syncAmegakureAtmosphere(currentAssets, true);
        syncVenuePortals(currentAssets);
      }
    },

    syncAssets(assets: WorldPlacedAsset[]) {
      rebuildSpatialInstancedChunks(assets);
      syncKirigakureRoads(assets, false);
      syncKirigakureCitadel(assets, false);
      syncKirigakurePerimeterWall(assets, false);
      syncKirigakureSkylineTowers(assets, false);
      syncKirigakureWaterfront(assets, false);
      syncKirigakureAcademyCampus(assets, false);
      syncKirigakureRooftopParkour(assets, false);
      syncKirigakureVillageLife(assets, false);
      syncAmegakureAtmosphere(assets);
      syncVenuePortals(assets);
      if (options?.camera) {
        runDistanceShadowCulling(options.camera.position, true);
      }
    },

    syncDistricts(districts: WorldDistrictMarker[]) {
      while (districtPinsGroup.children.length > 0) {
        districtPinsGroup.remove(districtPinsGroup.children[0]);
      }
      for (const m of pinMaterials) m.dispose();
      pinMaterials.length = 0;

      for (const d of districts) {
        const y = sampleTerrainHeight(terrainRef, d.x, d.z);
        const mat = new THREE.MeshStandardMaterial({
          color: new THREE.Color(d.color || '#f59e0b'),
          emissive: new THREE.Color(d.color || '#f59e0b'),
          emissiveIntensity: 0.45,
          roughness: 0.35,
          metalness: 0.25,
        });
        pinMaterials.push(mat);

        const pin = new THREE.Group();
        pin.position.set(d.x, y, d.z);
        pin.userData.isStageProp = true;

        const pole = new THREE.Mesh(pinPoleGeo, mat);
        pole.position.y = 8;
        pole.userData.isStageProp = true;
        pin.add(pole);

        const head = new THREE.Mesh(pinHeadGeo, mat);
        head.position.y = 17.2;
        head.userData.isStageProp = true;
        pin.add(head);

        districtPinsGroup.add(pin);
      }
    },

    setToolConfig(config: OpenWorldToolConfig) {
      const prevTool = toolConfig.tool;
      toolConfig = { ...config };
      chunkGridHelper.visible = config.showChunkGrid;
      districtPinsGroup.visible = config.showChunkGrid;

      if (prevTool !== config.tool) {
        lineStart = null;
        linePreviewObj.visible = false;
        isSculptDragging = false;
      }

      if (config.tool === 'explore') {
        brushRingGroup.visible = false;
        ghostGroup.visible = false;
        linePreviewObj.visible = false;
        venuePortalsGroup.visible = true;
      } else if (config.tool === 'place' || config.tool === 'line') {
        venuePortalsGroup.visible = false;
        ensureGhostPiece(config.pieceId);
        ghostGroup.rotation.y = (config.rotDeg * Math.PI) / 180;
        ghostGroup.scale.setScalar(config.scale || 1);
      } else {
        venuePortalsGroup.visible = false;
        ghostGroup.visible = false;
      }

      if (config.tool === 'erase') {
        brushRingMat.color.setHex(0xef4444);
      } else if (config.tool === 'river') {
        brushRingMat.color.setHex(0x38bdf8);
      } else if (config.tool === 'road') {
        brushRingMat.color.setHex(0xd6d3d1);
      } else if (config.tool === 'scatter') {
        brushRingMat.color.setHex(0x22c55e);
      } else if (config.tool === 'stamp') {
        brushRingMat.color.setHex(0xa855f7);
      } else {
        brushRingMat.color.setHex(0xf59e0b);
      }
    },

    setShadowConfig(config: OpenWorldShadowConfig) {
      shadowConfig = normalizeShadowConfig(config);
      refreshChunkShadowProfiles();
      ensureCsmState();
      if (options?.camera) {
        runDistanceShadowCulling(options.camera.position, true);
      }
    },

    syncSunlight(
      lightDir: THREE.Vector3,
      rgb: { r: number; g: number; b: number },
      intensity: number,
      shadowRadius: number,
    ) {
      sunDirection.copy(lightDir).normalize();
      sunColor.setRGB(rgb.r, rgb.g, rgb.b, THREE.SRGBColorSpace);
      sunIntensity = intensity;
      sunShadowRadius = shadowRadius;
      applySunToCsmLights();
    },

    syncEmissiveBoost(boost: number) {
      currentEmissiveBoost = boost;
      for (let i = 0; i < worldEmissiveEntries.length; i++) {
        const entry = worldEmissiveEntries[i];
        entry.mat.emissiveIntensity = entry.baseIntensity * (1 + boost);
      }
      if (kirigakureRoads) {
        for (const emMat of kirigakureRoads.emissiveMaterials) {
          emMat.emissiveIntensity = 0.72 * (1 + boost);
        }
      }
      if (kirigakurePerimeterWall) {
        for (const mat of kirigakurePerimeterWall.materials) {
          if (mat instanceof THREE.MeshStandardMaterial && mat.emissiveIntensity > 0.1) {
            mat.emissiveIntensity = 1.55 * (1 + boost);
          }
        }
      }
      if (kirigakureSkylineTowers) {
        for (const emMat of kirigakureSkylineTowers.emissiveMaterials) {
          emMat.emissiveIntensity = 0.48 * (1 + boost * 1.8);
        }
      }
      if (kirigakureWaterfront) {
        for (const emMat of kirigakureWaterfront.emissiveMaterials) {
          emMat.emissiveIntensity = 1.35 * (1 + boost);
        }
      }
      if (kirigakureAcademyCampus) {
        for (const emMat of kirigakureAcademyCampus.emissiveMaterials) {
          emMat.emissiveIntensity = 1.3 * (1 + boost);
        }
      }
      if (kirigakureRooftopParkour) {
        for (const emMat of kirigakureRooftopParkour.emissiveMaterials) {
          emMat.emissiveIntensity = 1.25 * (1 + boost);
        }
      }
      if (kirigakureVillageLife) {
        for (const emMat of kirigakureVillageLife.emissiveMaterials) {
          emMat.emissiveIntensity = 1.3 * (1 + boost);
        }
      }
      if (amegakureAtmosphere) {
        for (const emMat of amegakureAtmosphere.emissiveMaterials) {
          emMat.emissiveIntensity = 1.55 * (1 + boost * 1.4);
        }
      }
      if (amegakureRoads?.emissiveMaterials) {
        for (const entry of amegakureRoads.emissiveMaterials) {
          entry.mat.emissiveIntensity = entry.baseIntensity * (1 + boost * 1.35);
        }
      }
      if (amegakureStreetLife?.emissiveMaterials) {
        for (const entry of amegakureStreetLife.emissiveMaterials) {
          entry.mat.emissiveIntensity = entry.baseIntensity * (1 + boost * 1.45);
        }
      }
    },

    syncMistAtmosphere(
      farColorRgb: { r: number; g: number; b: number },
      valleyColorRgb: { r: number; g: number; b: number },
      strength: number,
    ) {
      mistUniforms.uMistFarColor.value.setRGB(
        farColorRgb.r,
        farColorRgb.g,
        farColorRgb.b,
        THREE.SRGBColorSpace,
      );
      mistUniforms.uMistValleyColor.value.setRGB(
        valleyColorRgb.r,
        valleyColorRgb.g,
        valleyColorRgb.b,
        THREE.SRGBColorSpace,
      );
      mistUniforms.uMistStrength.value = strength;
    },

    syncAmegakureSky(
      duskBlend: number,
      rainColorRgb: { r: number; g: number; b: number },
      skyTintRgb?: { r: number; g: number; b: number },
    ) {
      lastAmeDuskBlend = duskBlend;
      lastAmeRainColor = rainColorRgb;
      if (skyTintRgb) lastAmeSkyTint = skyTintRgb;
      if (amegakureAtmosphere) {
        amegakureAtmosphere.setSkyBlend(duskBlend, rainColorRgb, lastAmeSkyTint);
      }
      if (amegakureStreetLife) {
        amegakureStreetLife.setDuskBlend(duskBlend);
      }
    },

    stepShadows(cameraPos: THREE.Vector3, forceCulling = false) {
      if (!active) return;
      if (csm) {
        csm.update();
      }
      runDistanceShadowCulling(cameraPos, forceCulling);
    },

    stepAmbient(elapsedSec: number, cameraPos?: THREE.Vector3) {
      if (!active) return;
      waterTimeUniform.value = elapsedSec;
      if (kirigakureVillageLife) {
        kirigakureVillageLife.update(elapsedSec);
      }
      const refCamPos = cameraPos ?? options?.camera?.position ?? _up;
      if (amegakureAtmosphere) {
        amegakureAtmosphere.update(elapsedSec, refCamPos, terrainRef);
      }
      if (amegakureStreetLife) {
        amegakureStreetLife.update(elapsedSec, refCamPos);
      }
      if (konanPaperChasm) {
        konanPaperChasm.update(elapsedSec);
      }
      if (venuePortalsGroup.visible && venuePortalVisuals.length > 0) {
        for (let i = 0; i < venuePortalVisuals.length; i++) {
          const pv = venuePortalVisuals[i];
          const isHover = hoveredVenueId === pv.venue.spec.id;
          pv.diamond.position.y = pv.baseY + Math.sin(elapsedSec * 2.2 + i * 0.65) * 0.24;
          pv.diamond.rotation.y = elapsedSec * (isHover ? 1.8 : 0.75);
          pv.diamond.scale.setScalar(isHover ? 1.45 : 1.0);
          pv.ringMat.emissiveIntensity = (isHover ? 1.9 : 1.05) * (1 + currentEmissiveBoost * 0.7);
          pv.ringMat.color.setHex(isHover ? 0xf59e0b : 0x38bdf8);
          pv.ringMat.emissive.setHex(isHover ? 0xf59e0b : 0x0ea5e9);
          pv.coreMat.opacity = isHover ? 0.48 : 0.28;
          pv.pylonMat.color.setHex(isHover ? 0xf59e0b : 0x38bdf8);
          pv.pylonMat.opacity = isHover ? 0.56 : 0.34;
        }
      }
    },

    updateCameraFrustum() {
      if (csm) {
        csm.updateFrustums();
      }
    },

    isCsmActive() {
      return Boolean(csm);
    },

    setWaterColor(r: number, g: number, b: number) {
      waterMat.color.setRGB(r, g, b, THREE.SRGBColorSpace);
    },

    handlePointerMove(raycaster: THREE.Raycaster, buttons: number) {
      if (!active) {
        return { handled: false, needsRender: false };
      }
      if (toolConfig.tool === 'explore') {
        let nextHover: AmegakureResolvedVenue | null = null;
        if (portalHitMeshes.length > 0) {
          const portalHits = raycaster.intersectObjects(portalHitMeshes, false);
          if (portalHits.length > 0) {
            const vid = portalHits[0].object.userData?.venueId as string | undefined;
            if (vid) nextHover = venueById.get(vid) ?? null;
          }
          if (!nextHover && allInstancedMeshes.length > 0) {
            const buildingHits = raycaster.intersectObjects(allInstancedMeshes, false);
            for (const bh of buildingHits) {
              if (typeof bh.instanceId === 'number') {
                const uids = bh.object.userData?.instanceUids as string[] | undefined;
                const uid = uids?.[bh.instanceId];
                if (uid) {
                  const matched = venueByAssetUid.get(uid);
                  if (matched) {
                    nextHover = matched;
                    break;
                  }
                }
              }
            }
          }
        }

        const nextId = nextHover?.spec.id ?? null;
        let changed = nextId !== hoveredVenueId;
        hoveredVenueId = nextId;
        if (brushRingGroup.visible || ghostGroup.visible) {
          brushRingGroup.visible = false;
          ghostGroup.visible = false;
          changed = true;
        }
        if (changed) {
          callbacks.onHoverVenue?.(nextHover);
        }
        return { handled: false, needsRender: changed };
      }
      const hits = raycaster.intersectObject(terrainMesh, false);
      if (hits.length === 0) {
        brushRingGroup.visible = false;
        ghostGroup.visible = false;
        return { handled: false, needsRender: false };
      }

      const pt = hits[0].point;
      const wx = clampWorldCoord(pt.x, terrainRef.sizeM);
      const wz = clampWorldCoord(pt.z, terrainRef.sizeM);
      const wy = sampleTerrainHeight(terrainRef, wx, wz);

      const usesRing =
        isTerrainTool(toolConfig.tool) ||
        toolConfig.tool === 'scatter' ||
        toolConfig.tool === 'stamp' ||
        toolConfig.tool === 'erase';

      if (usesRing) {
        const ringR =
          toolConfig.tool === 'stamp'
            ? 24
            : toolConfig.tool === 'erase'
              ? Math.max(8, toolConfig.brushRadiusM * 0.65)
              : toolConfig.brushRadiusM;
        brushRingGroup.position.set(wx, wy + 0.35, wz);
        brushRingGroup.scale.set(ringR, 1, ringR);
        brushRingGroup.visible = true;
        ghostGroup.visible = false;
      } else {
        brushRingGroup.visible = false;
        const sx = snapWorldCoord(wx, toolConfig.snapStepM);
        const sz = snapWorldCoord(wz, toolConfig.snapStepM);
        const sy = sampleTerrainHeight(terrainRef, sx, sz) + toolConfig.yOffset;
        ensureGhostPiece(toolConfig.pieceId);
        ghostGroup.position.set(sx, sy, sz);
        ghostGroup.rotation.y = (toolConfig.rotDeg * Math.PI) / 180;
        ghostGroup.scale.setScalar(toolConfig.scale || 1);
        ghostGroup.visible = true;

        if (toolConfig.tool === 'line' && lineStart) {
          const startY = sampleTerrainHeight(terrainRef, lineStart.x, lineStart.z) + 0.6;
          const posAttr = linePreviewGeo.getAttribute('position') as THREE.BufferAttribute;
          posAttr.setXYZ(0, lineStart.x, startY, lineStart.z);
          posAttr.setXYZ(1, sx, sy + 0.6, sz);
          posAttr.needsUpdate = true;
          linePreviewObj.visible = true;
        }
      }

      if (isSculptDragging && (buttons & 1) === 1 && isTerrainTool(toolConfig.tool)) {
        const distFromLast = lastBrushPos
          ? Math.hypot(wx - lastBrushPos.x, wz - lastBrushPos.z)
          : Infinity;
        if (distFromLast >= Math.max(2.0, toolConfig.brushRadiusM * 0.22)) {
          applyStrokeAt(wx, wz);
          lastBrushPos = { x: wx, z: wz };
        }
        return { handled: true, needsRender: true };
      }

      return { handled: true, needsRender: true };
    },

    handlePointerDown(raycaster: THREE.Raycaster, button: number) {
      if (!active || button !== 0 || toolConfig.tool === 'explore') {
        return { handled: false, needsRender: false };
      }
      if (!isTerrainTool(toolConfig.tool)) return { handled: false, needsRender: false };

      const hits = raycaster.intersectObject(terrainMesh, false);
      if (hits.length === 0) return { handled: false, needsRender: false };

      const pt = hits[0].point;
      const wx = clampWorldCoord(pt.x, terrainRef.sizeM);
      const wz = clampWorldCoord(pt.z, terrainRef.sizeM);
      flattenLockedHeight = sampleTerrainHeight(terrainRef, wx, wz);
      isSculptDragging = true;
      lastBrushPos = { x: wx, z: wz };
      applyStrokeAt(wx, wz);
      return { handled: true, needsRender: true };
    },

    handlePointerUp(raycaster: THREE.Raycaster, button: number, dragDistPx: number) {
      if (!active || button !== 0) {
        return { handled: false, needsRender: false };
      }
      if (toolConfig.tool === 'explore') {
        if (dragDistPx > 6 || portalHitMeshes.length === 0) {
          return { handled: false, needsRender: false };
        }
        const portalHits = raycaster.intersectObjects(portalHitMeshes, false);
        if (portalHits.length > 0) {
          const vid = portalHits[0].object.userData?.venueId as string | undefined;
          const v = vid ? venueById.get(vid) : undefined;
          if (v) {
            callbacks.onEnterVenue?.(v);
            return { handled: true, needsRender: true };
          }
        }
        if (allInstancedMeshes.length > 0) {
          const buildingHits = raycaster.intersectObjects(allInstancedMeshes, false);
          for (const bh of buildingHits) {
            if (typeof bh.instanceId === 'number') {
              const uids = bh.object.userData?.instanceUids as string[] | undefined;
              const uid = uids?.[bh.instanceId];
              const matched = uid ? venueByAssetUid.get(uid) : undefined;
              if (matched) {
                callbacks.onEnterVenue?.(matched);
                return { handled: true, needsRender: true };
              }
            }
          }
        }
        return { handled: false, needsRender: false };
      }

      if (isSculptDragging) {
        isSculptDragging = false;
        flattenLockedHeight = undefined;
        lastBrushPos = null;
        callbacks.onTerrainStrokeEnd();
        return { handled: true, needsRender: true };
      }

      if (dragDistPx > 6) return { handled: false, needsRender: false };

      if (toolConfig.tool === 'erase') {
        const assetHits = raycaster.intersectObjects(allInstancedMeshes, false);
        for (const h of assetHits) {
          if (typeof h.instanceId === 'number') {
            const uids = h.object.userData?.instanceUids as string[] | undefined;
            const uid = uids?.[h.instanceId];
            if (typeof uid === 'string') {
              callbacks.onEraseAsset(uid);
              return { handled: true, needsRender: true };
            }
          }
        }
        const tHits = raycaster.intersectObject(terrainMesh, false);
        if (tHits.length > 0) {
          callbacks.onEraseRadius(
            tHits[0].point.x,
            tHits[0].point.z,
            Math.max(8, toolConfig.brushRadiusM * 0.65),
          );
          return { handled: true, needsRender: true };
        }
        return { handled: false, needsRender: false };
      }

      const hits = raycaster.intersectObject(terrainMesh, false);
      if (hits.length === 0) return { handled: false, needsRender: false };
      const pt = hits[0].point;
      const wx = clampWorldCoord(pt.x, terrainRef.sizeM);
      const wz = clampWorldCoord(pt.z, terrainRef.sizeM);

      if (toolConfig.tool === 'place') {
        const sx = snapWorldCoord(wx, toolConfig.snapStepM);
        const sz = snapWorldCoord(wz, toolConfig.snapStepM);
        const sy = sampleTerrainHeight(terrainRef, sx, sz) + toolConfig.yOffset;
        callbacks.onPlaceAsset(sx, sy, sz);
        return { handled: true, needsRender: true };
      }

      if (toolConfig.tool === 'line') {
        const sx = snapWorldCoord(wx, toolConfig.snapStepM);
        const sz = snapWorldCoord(wz, toolConfig.snapStepM);
        if (!lineStart) {
          lineStart = { x: sx, z: sz };
          return { handled: true, needsRender: true };
        }
        callbacks.onPlaceLine(lineStart.x, lineStart.z, sx, sz);
        lineStart = null;
        linePreviewObj.visible = false;
        return { handled: true, needsRender: true };
      }

      if (toolConfig.tool === 'scatter') {
        callbacks.onScatterBrush(wx, wz);
        return { handled: true, needsRender: true };
      }

      if (toolConfig.tool === 'stamp') {
        const sx = snapWorldCoord(wx, toolConfig.snapStepM);
        const sz = snapWorldCoord(wz, toolConfig.snapStepM);
        callbacks.onStampLayout(sx, sz);
        return { handled: true, needsRender: true };
      }

      return { handled: false, needsRender: false };
    },

    stepFlyNavigation(
      dt: number,
      camera: THREE.PerspectiveCamera,
      controls: OrbitControls,
      keysDown: Set<string>,
    ): boolean {
      if (!active) return false;
      const fwd =
        (keysDown.has('KeyW') || keysDown.has('ArrowUp') ? 1 : 0) -
        (keysDown.has('KeyS') || keysDown.has('ArrowDown') ? 1 : 0);
      const strafe =
        (keysDown.has('KeyD') || keysDown.has('ArrowRight') ? 1 : 0) -
        (keysDown.has('KeyA') || keysDown.has('ArrowLeft') ? 1 : 0);
      const lift = (keysDown.has('KeyE') ? 1 : 0) - (keysDown.has('KeyQ') ? 1 : 0);

      if (fwd === 0 && strafe === 0 && lift === 0) return false;

      camera.getWorldDirection(_forward);
      _forward.y = 0;
      if (_forward.lengthSq() > 1e-6) _forward.normalize();
      _right.crossVectors(_forward, _up).normalize();

      const speed = (keysDown.has('ShiftLeft') || keysDown.has('ShiftRight') ? 240 : 105) * dt;
      _move.set(0, 0, 0);
      _move.addScaledVector(_forward, fwd * speed);
      _move.addScaledVector(_right, strafe * speed);
      _move.y += lift * speed * 0.72;

      camera.position.add(_move);
      controls.target.add(_move);

      const halfBound = terrainRef.sizeM * 0.56;
      controls.target.x = THREE.MathUtils.clamp(controls.target.x, -halfBound, halfBound);
      controls.target.z = THREE.MathUtils.clamp(controls.target.z, -halfBound, halfBound);
      camera.position.y = Math.max(2.2, Math.min(580, camera.position.y));

      const now = performance.now();
      if (callbacks.onCameraMove && now - lastCamReportMs > 125) {
        lastCamReportMs = now;
        callbacks.onCameraMove(
          camera.position.x,
          camera.position.z,
          controls.target.x,
          controls.target.z,
        );
      }

      return true;
    },

    stepWalkNavigation(
      dt: number,
      camera: THREE.PerspectiveCamera,
      controls: OrbitControls,
      keysDown: Set<string>,
    ): boolean {
      if (!active) return false;
      const fwd =
        (keysDown.has('KeyW') || keysDown.has('ArrowUp') ? 1 : 0) -
        (keysDown.has('KeyS') || keysDown.has('ArrowDown') ? 1 : 0);
      const strafe =
        (keysDown.has('KeyD') || keysDown.has('ArrowRight') ? 1 : 0) -
        (keysDown.has('KeyA') || keysDown.has('ArrowLeft') ? 1 : 0);
      const sprint = keysDown.has('ShiftLeft') || keysDown.has('ShiftRight');

      // Derive horizontal forward vector cleanly even when looking straight up at skyscrapers
      _forward.subVectors(controls.target, camera.position);
      _forward.y = 0;
      if (_forward.lengthSq() < 1e-6) {
        camera.getWorldDirection(_forward);
        _forward.y = 0;
      }
      if (_forward.lengthSq() > 1e-6) {
        _forward.normalize();
      } else {
        _forward.set(0, 0, -1);
      }

      const prevX = camera.position.x;
      const prevY = camera.position.y;
      const prevZ = camera.position.z;

      const res = stepAmegakureWalkMovement(terrainRef, {
        x: prevX,
        y: prevY,
        z: prevZ,
        fwdInput: fwd,
        strafeInput: strafe,
        sprint,
        forwardX: _forward.x,
        forwardZ: _forward.z,
        dt,
        walkPhase,
        enforceAmeWaterBounds: Boolean(amegakureAtmosphere),
      });
      walkPhase = res.walkPhase;

      const dx = res.x - prevX;
      const dy = res.y - prevY;
      const dz = res.z - prevZ;

      if (Math.abs(dx) > 1e-5 || Math.abs(dy) > 1e-5 || Math.abs(dz) > 1e-5) {
        camera.position.set(res.x, res.y, res.z);
        controls.target.x += dx;
        controls.target.y += dy;
        controls.target.z += dz;
      }

      if (res.isMoving) {
        const now = performance.now();
        if (callbacks.onCameraMove && now - lastCamReportMs > 125) {
          lastCamReportMs = now;
          callbacks.onCameraMove(
            camera.position.x,
            camera.position.z,
            controls.target.x,
            controls.target.z,
          );
        }
      }

      return res.isMoving || Math.abs(dy) > 0.002;
    },

    getWalkDropPose(x: number, z: number, currentLookDir?: THREE.Vector3) {
      const drop = resolveBestWalkDropPosition(terrainRef, x, z);
      const lookDist = 0.4;
      let lx = 0;
      let ly = 0.08;
      let lz = -1;
      if (drop.lookDir) {
        [lx, ly, lz] = drop.lookDir;
      } else if (currentLookDir) {
        lx = currentLookDir.x;
        lz = currentLookDir.z;
        const hLen = Math.hypot(lx, lz);
        if (hLen > 1e-4) {
          lx /= hLen;
          lz /= hLen;
          ly = 0.12;
        } else {
          lx = 0;
          ly = 0.12;
          lz = -1;
        }
      }
      const n = Math.hypot(lx, ly, lz) || 1;
      return {
        pos: new THREE.Vector3(drop.x, drop.y, drop.z),
        target: new THREE.Vector3(
          drop.x + (lx / n) * lookDist,
          drop.y + (ly / n) * lookDist,
          drop.z + (lz / n) * lookDist,
        ),
      };
    },

    getWalkPresetPose(presetId: string) {
      const preset =
        AME_WALK_SPAWN_PRESETS.find((p) => p.id === presetId) ?? AME_WALK_SPAWN_PRESETS[0];
      const surfaceY = sampleAmegakureWalkSurfaceY(terrainRef, preset.x, preset.z);
      const eyeY = surfaceY + AME_WALK_EYE_HEIGHT_M;
      const [lx, ly, lz] = preset.lookDir;
      const n = Math.hypot(lx, ly, lz) || 1;
      const lookDist = 0.4;
      return {
        pos: new THREE.Vector3(preset.x, eyeY, preset.z),
        target: new THREE.Vector3(
          preset.x + (lx / n) * lookDist,
          eyeY + (ly / n) * lookDist,
          preset.z + (lz / n) * lookDist,
        ),
      };
    },

    teleportTo(x: number, z: number) {
      const clampedX = clampWorldCoord(x, terrainRef.sizeM);
      const clampedZ = clampWorldCoord(z, terrainRef.sizeM);
      const y = sampleTerrainHeight(terrainRef, clampedX, clampedZ);
      return {
        pos: new THREE.Vector3(clampedX + 68, y + 58, clampedZ + 84),
        target: new THREE.Vector3(clampedX, y + 3, clampedZ),
      };
    },

    getTerrainMesh() {
      return terrainMesh;
    },

    getResolvedVenues() {
      return resolvedVenues;
    },

    getHoveredVenue() {
      return hoveredVenueId ? venueById.get(hoveredVenueId) ?? null : null;
    },

    clearHoverOverlays() {
      const hadHover = hoveredVenueId !== null;
      if (hadHover) {
        hoveredVenueId = null;
        callbacks.onHoverVenue?.(null);
      }
      const wasVisible = brushRingGroup.visible || ghostGroup.visible;
      brushRingGroup.visible = false;
      ghostGroup.visible = false;
      return wasVisible || hadHover;
    },

    dispose() {
      teardownCsm();
      clearRenderChunks();
      disposeKirigakureRoads();
      disposeKirigakureCitadel();
      disposeKirigakurePerimeterWall();
      disposeKirigakureSkylineTowers();
      disposeKirigakureWaterfront();
      disposeKirigakureAcademyCampus();
      disposeKirigakureRooftopParkour();
      disposeKirigakureVillageLife();
      disposeAmegakureAtmosphere();
      for (const v of venuePortalVisuals) {
        v.ringMat.dispose();
        v.coreMat.dispose();
        v.pylonMat.dispose();
      }
      venuePortalVisuals.length = 0;
      portalHitMeshes.length = 0;
      portalCollarGeo.dispose();
      portalRingGeo.dispose();
      portalOuterRingGeo.dispose();
      portalCoreGeo.dispose();
      portalPylonGeo.dispose();
      portalArchGeo.dispose();
      portalDiamondGeo.dispose();
      portalHitGeo.dispose();
      portalCollarMat.dispose();
      portalRingMatBase.dispose();
      portalCoreMatBase.dispose();
      portalPylonMatBase.dispose();
      portalHitMat.dispose();
      terrainGeo.dispose();
      terrainMat.dispose();
      terrainDetailTex.dispose();
      terrainBumpTex.dispose();
      if (ameGroundTex) {
        ameGroundTex.albedoMap.dispose();
        ameGroundTex.bumpMap.dispose();
        ameGroundTex = null;
      }
      waterGeo.dispose();
      waterColorTex.dispose();
      waterMat.dispose();
      chunkGridHelper.geometry.dispose();
      if (Array.isArray(chunkGridHelper.material)) {
        chunkGridHelper.material.forEach((m) => m.dispose());
      } else {
        chunkGridHelper.material.dispose();
      }
      pinPoleGeo.dispose();
      pinHeadGeo.dispose();
      for (const m of pinMaterials) m.dispose();
      brushRingMesh.geometry.dispose();
      brushRingMat.dispose();
      brushCenterDot.geometry.dispose();
      (brushCenterDot.material as THREE.Material).dispose();
      ghostMat.dispose();
      linePreviewGeo.dispose();
      linePreviewMat.dispose();
      for (const proto of mergedPrototypeCache.values()) {
        for (const batch of proto.batches) {
          batch.geometry.dispose();
        }
      }
      mergedPrototypeCache.clear();
      for (const clonedMat of worldMaterialCache.values()) {
        clonedMat.dispose();
      }
      worldMaterialCache.clear();
      worldWaterClones.clear();
      worldEmissiveEntries.length = 0;
      currentAssets = [];
    },
  };
}
