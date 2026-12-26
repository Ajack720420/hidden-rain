import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import {
  CameraPresetId,
  getCameraPresetsForVillage,
  getDefaultVillageConfig,
  GRID_UNIT,
  gridToWorld,
  HUMAN_REFERENCE_HEIGHT_M,
  InkStyleId,
  NarutoPieceId,
  PlacedPiece,
  StudioMode,
  VillageId,
  WORLD_DIORAMA_SCALE,
  worldToGrid,
} from './narutoKitSpecs';
import { BuiltNarutoPiece } from './buildHiddenCloudPieces';
import { buildVillageCutawayShell } from './buildShinobiVillageInteriors';
import {
  buildAnyNarutoPiece,
  createNarutoStudioPalettes,
  NarutoStudioPalettes,
} from './buildNarutoPiece';
import { createAlpinePeakMesh, createCloudCluster, makeKumoMesh } from './kumoGeometryHelpers';
import { createKarstPeakMesh, createMistPlumeCluster, makeKiriMesh } from './kiriGeometryHelpers';
import { createIwaCanyonCrag, createIwaMistCluster } from './iwaGeometryHelpers';
import { createSunaDustCluster, createSunaSandstoneMesa } from './sunaGeometryHelpers';
import {
  createBeveledKonohaBlockMesh,
  createKonohaCliffCrag,
  createKonohaMistCluster,
  createKonohaTree,
} from './konohaGeometryHelpers';
import {
  createAmeHorizonTower,
  createAmeUtilityCables,
} from './ameGeometryHelpers';
import { countGeometryStats, NarutoMeshStats } from './exportNarutoGlb';
import { evaluateTimeOfDayLighting } from './timeOfDayLighting';
import {
  createDefaultShadowConfig,
  createStarterOpenWorldProject,
  isTerrainTool,
  OpenWorldShadowConfig,
  OpenWorldTerrain,
  WorldDistrictMarker,
  WorldEditorTool,
  WorldPlacedAsset,
} from '../world/openWorldModel';
import {
  createOpenWorldViewportController,
  OpenWorldNavigationMode,
  OpenWorldToolConfig,
  OpenWorldViewportCallbacks,
} from '../world/openWorldRenderer';
import { HIDDEN_RAIN_VIEWPOINTS } from '../world/hiddenRainWorld';
import {
  AmegakureResolvedVenue,
  InteriorCameraPresetId,
} from '../world/amegakureVenueInteriors';
import {
  AME_INTERIOR_LIGHTING_PROFILES,
  AmegakureInteriorStageHandle,
  AmeInteriorThemeId,
  buildAmegakureInteriorStage,
} from '../world/buildAmegakureInteriorStage';

export type BuilderTool = 'place' | 'erase';

export interface NarutoSceneCallbacks {
  onStatsChange: (stats: NarutoMeshStats) => void;
  onBuilderPlace: (pieceId: NarutoPieceId, gx: number, gz: number, rot: 0 | 1 | 2 | 3) => void;
  onBuilderErase: (uid: string) => void;
  onContextLost: (lost: boolean) => void;
  onInteriorHotspotClick?: (hotspotId: string) => void;
  worldCallbacks?: OpenWorldViewportCallbacks;
}

export interface NarutoSceneHandle {
  setVillage: (village: VillageId) => void;
  setMode: (mode: StudioMode) => void;
  setPlacedPieces: (pieces: PlacedPiece[]) => void;
  setInspectorPiece: (pieceId: NarutoPieceId) => void;
  setBuilderSelection: (tool: BuilderTool, pieceId: NarutoPieceId, rot: 0 | 1 | 2 | 3) => void;
  setInkStyle: (style: InkStyleId) => void;
  setTimeOfDay: (timeOfDay: number, immediate?: boolean) => void;
  setOutlinesEnabled: (enabled: boolean) => void;
  setScaleRefVisible: (visible: boolean) => void;
  setGatesOpen: (open: boolean) => void;
  setExplodeAmount: (amount: number) => void;
  setCameraPreset: (preset: CameraPresetId) => void;
  syncOpenWorldTerrain: (terrain: OpenWorldTerrain) => void;
  syncOpenWorldAssets: (assets: WorldPlacedAsset[]) => void;
  syncOpenWorldDistricts: (districts: WorldDistrictMarker[]) => void;
  setOpenWorldToolConfig: (config: OpenWorldToolConfig) => void;
  setOpenWorldShadowConfig: (config: OpenWorldShadowConfig) => void;
  teleportOpenWorldCamera: (x: number, z: number) => void;
  setOpenWorldCameraView: (pos: [number, number, number], target: [number, number, number]) => void;
  setOpenWorldNavigationMode: (navMode: OpenWorldNavigationMode, spawnPresetId?: string) => void;
  jumpToWalkSpot: (presetId: string) => void;
  enterVenueInterior: (venue: AmegakureResolvedVenue) => void;
  exitVenueInterior: () => void;
  recenterVenueCamera: () => void;
  setVenueInteriorCameraPreset: (preset: InteriorCameraPresetId) => void;
  focusVenueInteriorView: (
    pos: [number, number, number],
    target: [number, number, number],
  ) => void;
  setActiveInteriorHotspot: (hotspotId: string | null) => void;
  getActiveVenueInteriorId: () => string | null;
  getPalettes: () => NarutoStudioPalettes;
  getExportableRoot: () => THREE.Object3D;
  dispose: () => void;
}

function createCelestialHaloTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 128;
  canvas.height = 128;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    const grad = ctx.createRadialGradient(64, 64, 4, 64, 64, 62);
    grad.addColorStop(0.0, 'rgba(255, 255, 255, 0.96)');
    grad.addColorStop(0.24, 'rgba(255, 255, 255, 0.62)');
    grad.addColorStop(0.55, 'rgba(255, 255, 255, 0.18)');
    grad.addColorStop(1.0, 'rgba(255, 255, 255, 0.0)');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 128, 128);
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function createAmeStormSkyTexture(mode: 'day' | 'dusk'): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 256;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    const grad = ctx.createLinearGradient(0, 0, 0, 256);
    if (mode === 'day') {
      grad.addColorStop(0.0, '#22283a');
      grad.addColorStop(0.32, '#3a465c');
      grad.addColorStop(0.54, '#566478');
      grad.addColorStop(0.75, '#66788e');
      grad.addColorStop(1.0, '#445266');
    } else {
      grad.addColorStop(0.0, '#141026');
      grad.addColorStop(0.28, '#2b204d');
      grad.addColorStop(0.5, '#4c3a78');
      grad.addColorStop(0.72, '#6a5396');
      grad.addColorStop(1.0, '#2e244a');
    }
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 512, 256);

    // Layered overcast storm cloud bands
    for (let i = 0; i < 42; i++) {
      const cx = ((i * 73) % 512);
      const cy = 22 + ((i * 29) % 135);
      const rx = 44 + (i % 5) * 24;
      const ry = 8 + (i % 4) * 5;
      const cg = ctx.createRadialGradient(cx, cy, 2, cx, cy, rx);
      if (mode === 'day') {
        const light = i % 3 === 0 ? 'rgba(130, 148, 170, 0.20)' : 'rgba(32, 40, 56, 0.24)';
        cg.addColorStop(0, light);
        cg.addColorStop(1, 'rgba(60, 74, 92, 0)');
      } else {
        const light = i % 3 === 0 ? 'rgba(148, 120, 206, 0.22)' : 'rgba(22, 16, 44, 0.28)';
        cg.addColorStop(0, light);
        cg.addColorStop(1, 'rgba(54, 40, 92, 0)');
      }
      ctx.fillStyle = cg;
      ctx.save();
      ctx.translate(cx, cy);
      ctx.scale(1, ry / rx);
      ctx.beginPath();
      ctx.arc(0, 0, rx, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }

    // Distant storm horizon break in dusk mode
    if (mode === 'dusk') {
      const glow = ctx.createRadialGradient(256, 134, 8, 256, 134, 190);
      glow.addColorStop(0, 'rgba(196, 172, 245, 0.34)');
      glow.addColorStop(1, 'rgba(106, 83, 150, 0)');
      ctx.fillStyle = glow;
      ctx.fillRect(0, 60, 512, 140);
    }
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.ClampToEdgeWrapping;
  return tex;
}

function createAmeMistVeilTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 128;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    ctx.clearRect(0, 0, 256, 128);
    const rg = ctx.createRadialGradient(128, 76, 12, 128, 76, 118);
    rg.addColorStop(0, 'rgba(216, 228, 242, 0.62)');
    rg.addColorStop(0.5, 'rgba(180, 198, 218, 0.30)');
    rg.addColorStop(1, 'rgba(150, 170, 192, 0)');
    ctx.fillStyle = rg;
    ctx.fillRect(0, 0, 256, 128);
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}



function detectSoftwareGl(): boolean {
  if (typeof document === 'undefined') return true;
  const gl = document.createElement('canvas').getContext('webgl2');
  if (!gl) return true;
  const ext = gl.getExtension('WEBGL_debug_renderer_info');
  const param = ext ? ext.UNMASKED_RENDERER_WEBGL : gl.RENDERER;
  const gpu = String(gl.getParameter(param));
  gl.getExtension('WEBGL_lose_context')?.loseContext();
  return /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(gpu);
}

function disposeObjectTree(root: THREE.Object3D): void {
  root.traverse((obj) => {
    if (obj instanceof THREE.Mesh || obj instanceof THREE.LineSegments) {
      obj.geometry?.dispose();
    }
  });
}

/**
 * Stylized 6'0" (1.83m) Unity humanoid scale-reference silhouette (stage-only, never exported).
 * Grounded at y = 0.00m, crown of head at y = 1.83m so builders can visually verify door & floor scale.
 */
function createHumanScaleFigure(): { group: THREE.Group; materials: THREE.Material[] } {
  const group = new THREE.Group();
  group.name = 'Unity_6ft_Scale_Reference';
  group.userData.isStageProp = true;

  const jacketMat = new THREE.MeshStandardMaterial({
    color: 0xe66524,
    roughness: 0.55,
    metalness: 0.06,
  });
  const trouserMat = new THREE.MeshStandardMaterial({
    color: 0x1e2b3c,
    roughness: 0.65,
    metalness: 0.08,
  });
  const skinMat = new THREE.MeshStandardMaterial({
    color: 0xf0c9a8,
    roughness: 0.62,
    metalness: 0.02,
  });
  const metalMat = new THREE.MeshStandardMaterial({
    color: 0xd9e1e8,
    roughness: 0.28,
    metalness: 0.72,
  });
  const ringMat = new THREE.MeshBasicMaterial({
    color: 0xf59e0b,
    transparent: true,
    opacity: 0.78,
    side: THREE.DoubleSide,
  });
  const materials: THREE.Material[] = [jacketMat, trouserMat, skinMat, metalMat, ringMat];

  const addPart = (
    geo: THREE.BufferGeometry,
    mat: THREE.Material,
    x: number,
    y: number,
    z: number,
    rx = 0,
    rz = 0,
  ) => {
    const m = new THREE.Mesh(geo, mat);
    m.position.set(x, y, z);
    m.rotation.set(rx, 0, rz);
    m.castShadow = true;
    m.receiveShadow = true;
    m.userData.isStageProp = true;
    group.add(m);
    return m;
  };

  // Ground footprint ring (0.72m diameter) + front facing tick
  const footRing = new THREE.Mesh(new THREE.RingGeometry(0.31, 0.37, 32), ringMat);
  footRing.rotation.x = -Math.PI / 2;
  footRing.position.y = 0.015;
  footRing.userData.isStageProp = true;
  group.add(footRing);

  // Boots & legs (0.00 -> 0.88m)
  for (const side of [-1, 1]) {
    addPart(new THREE.BoxGeometry(0.11, 0.08, 0.22), trouserMat, side * 0.11, 0.04, 0.03);
    addPart(new THREE.CylinderGeometry(0.068, 0.056, 0.42, 10), trouserMat, side * 0.11, 0.28, 0);
    addPart(new THREE.CylinderGeometry(0.082, 0.068, 0.40, 10), trouserMat, side * 0.11, 0.68, 0);
  }

  // Pelvis & waist belt (0.86 -> 1.00m)
  addPart(new THREE.BoxGeometry(0.32, 0.16, 0.20), trouserMat, 0, 0.93, 0);
  addPart(new THREE.BoxGeometry(0.34, 0.055, 0.22), metalMat, 0, 1.01, 0);

  // Shinobi jacket torso (1.02 -> 1.46m)
  addPart(new THREE.CylinderGeometry(0.19, 0.16, 0.44, 12), jacketMat, 0, 1.24, 0);
  // Collar & shoulder pads
  addPart(new THREE.BoxGeometry(0.46, 0.09, 0.22), jacketMat, 0, 1.43, 0);

  // Arms hanging naturally at sides (0.80 -> 1.41m)
  for (const side of [-1, 1]) {
    addPart(new THREE.CylinderGeometry(0.055, 0.048, 0.30, 10), jacketMat, side * 0.255, 1.27, 0, 0, side * 0.08);
    addPart(new THREE.CylinderGeometry(0.046, 0.038, 0.28, 10), skinMat, side * 0.275, 0.99, 0.01, 0, side * 0.04);
    addPart(new THREE.SphereGeometry(0.044, 8, 8), skinMat, side * 0.282, 0.83, 0.015);
  }

  // Neck (1.46 -> 1.56m)
  addPart(new THREE.CylinderGeometry(0.056, 0.064, 0.11, 10), skinMat, 0, 1.515, 0);

  // Head (crown sits cleanly at 1.83m = HUMAN_REFERENCE_HEIGHT_M)
  const headR = 0.132;
  const headCenterY = HUMAN_REFERENCE_HEIGHT_M - headR; // 1.698m -> top = 1.830m
  addPart(new THREE.SphereGeometry(headR, 14, 12), skinMat, 0, headCenterY, 0);
  // Hair cap
  addPart(new THREE.SphereGeometry(headR * 1.04, 14, 10, 0, Math.PI * 2, 0, Math.PI * 0.56), trouserMat, 0, headCenterY + 0.012, -0.008);
  // Forehead protector headband + steel plate
  addPart(new THREE.CylinderGeometry(headR * 1.03, headR * 1.03, 0.042, 16), trouserMat, 0, headCenterY + 0.04, 0);
  addPart(new THREE.BoxGeometry(0.11, 0.038, 0.025), metalMat, 0, headCenterY + 0.04, headR * 0.98);

  return { group, materials };
}

export function createNarutoStudioScene(
  container: HTMLDivElement,
  initialPieces: PlacedPiece[],
  callbacks: NarutoSceneCallbacks,
  initialVillage: VillageId = 'hiddenMist',
  initialOpenWorldTerrain?: OpenWorldTerrain,
): NarutoSceneHandle {
  const isSoftwareGl = detectSoftwareGl();

  const renderer = new THREE.WebGLRenderer({
    antialias: !isSoftwareGl,
    powerPreference: 'high-performance',
    preserveDrawingBuffer: isSoftwareGl,
    logarithmicDepthBuffer: true,
  });
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.08;
  // Cap DPR at 1.5 on GPU displays to save ~44% framebuffer fillrate & VRAM on massive open-world maps
  renderer.setPixelRatio(isSoftwareGl ? 1 : Math.min(window.devicePixelRatio || 1, 1.5));
  renderer.shadowMap.enabled = !isSoftwareGl;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  let lastWidth = container.clientWidth || 1280;
  let lastHeight = Math.max(1, container.clientHeight || 720);
  renderer.setSize(lastWidth, lastHeight);
  renderer.domElement.style.display = 'block';
  renderer.domElement.style.width = '100%';
  renderer.domElement.style.height = '100%';
  container.appendChild(renderer.domElement);

  const scene = new THREE.Scene();
  const initialLit = evaluateTimeOfDayLighting(initialVillage, 'colorSpread', 0);
  const sceneBgColor = new THREE.Color().setRGB(
    initialLit.bg.r,
    initialLit.bg.g,
    initialLit.bg.b,
    THREE.SRGBColorSpace,
  );
  const sceneFog = new THREE.FogExp2(0xffffff, initialLit.fogDensity);
  sceneFog.color.setRGB(
    initialLit.fog.r,
    initialLit.fog.g,
    initialLit.fog.b,
    THREE.SRGBColorSpace,
  );
  scene.background = sceneBgColor;
  scene.fog = sceneFog;

  // Procedural studio environment reflections (zero external HDRs)
  const pmremGenerator = new THREE.PMREMGenerator(renderer);
  const envTarget = pmremGenerator.fromScene(new RoomEnvironment(), 0.04);
  scene.environment = envTarget.texture;
  scene.environmentIntensity = initialLit.environmentIntensity;
  pmremGenerator.dispose();

  const initialPreset = getCameraPresetsForVillage(initialVillage)[0];
  const camera = new THREE.PerspectiveCamera(
    42,
    (container.clientWidth || 1280) / Math.max(1, container.clientHeight || 720),
    0.45,
    460,
  );
  camera.position.set(...initialPreset.position);

  const controls = new OrbitControls(camera, renderer.domElement);
  controls.enableDamping = !isSoftwareGl;
  controls.dampingFactor = 0.08;
  controls.maxPolarAngle = Math.PI * 0.485;
  controls.minDistance = 4.5;
  controls.maxDistance = 165;
  controls.target.set(...initialPreset.target);
  controls.update();

  // Dynamic 3-point sun/moon studio lighting rig (calibrated for 1:1 Unity real-world meters)
  const keyLight = new THREE.DirectionalLight(0xffffff, initialLit.keyIntensity);
  keyLight.color.setRGB(
    initialLit.keyColor.r,
    initialLit.keyColor.g,
    initialLit.keyColor.b,
    THREE.SRGBColorSpace,
  );
  keyLight.position.set(
    initialLit.keyPosition.x,
    initialLit.keyPosition.y,
    initialLit.keyPosition.z,
  );
  keyLight.castShadow = !isSoftwareGl;
  keyLight.shadow.mapSize.set(1024, 1024);
  keyLight.shadow.camera.left = -54;
  keyLight.shadow.camera.right = 54;
  keyLight.shadow.camera.top = 54;
  keyLight.shadow.camera.bottom = -54;
  keyLight.shadow.camera.near = 6;
  keyLight.shadow.camera.far = 210;
  keyLight.shadow.bias = -0.00035;
  keyLight.shadow.normalBias = 0.065;
  keyLight.shadow.radius = initialLit.shadowRadius;
  scene.add(keyLight);
  scene.add(keyLight.target);

  const hemiLight = new THREE.HemisphereLight(0xffffff, 0x444444, initialLit.hemiIntensity);
  hemiLight.color.setRGB(
    initialLit.hemiSky.r,
    initialLit.hemiSky.g,
    initialLit.hemiSky.b,
    THREE.SRGBColorSpace,
  );
  hemiLight.groundColor.setRGB(
    initialLit.hemiGround.r,
    initialLit.hemiGround.g,
    initialLit.hemiGround.b,
    THREE.SRGBColorSpace,
  );
  scene.add(hemiLight);

  const rimLight = new THREE.DirectionalLight(0xffffff, initialLit.rimIntensity);
  rimLight.color.setRGB(
    initialLit.rimColor.r,
    initialLit.rimColor.g,
    initialLit.rimColor.b,
    THREE.SRGBColorSpace,
  );
  rimLight.position.set(
    initialLit.rimPosition.x,
    initialLit.rimPosition.y,
    initialLit.rimPosition.z,
  );
  scene.add(rimLight);

  const maxAniso = renderer.capabilities.getMaxAnisotropy();
  const palettes = createNarutoStudioPalettes(maxAniso);

  // Track glowing lantern/window materials across all 6 palettes for smooth Night emissive boost
  const emissiveMaterials: Array<{
    mat: THREE.MeshStandardMaterial;
    baseIntensity: number;
  }> = [];
  const captureBaseEmissives = () => {
    emissiveMaterials.length = 0;
    const seen = new Set<THREE.MeshStandardMaterial>();
    for (const pal of [
      palettes.kumo,
      palettes.kiri,
      palettes.iwa,
      palettes.suna,
      palettes.konoha,
      palettes.ame,
    ]) {
      for (const val of Object.values(pal)) {
        if (val instanceof THREE.MeshStandardMaterial && !seen.has(val)) {
          seen.add(val);
          const lum = val.emissive.r + val.emissive.g + val.emissive.b;
          if (lum > 0.06 && val.emissiveIntensity > 0.05) {
            emissiveMaterials.push({ mat: val, baseIntensity: val.emissiveIntensity });
          }
        }
      }
    }
  };
  captureBaseEmissives();

  // Stage environment group (marked isStageProp = true so GLB exports stay clean!)
  const stageGroup = new THREE.Group();
  stageGroup.name = 'Shinobi_Stage_Environment';
  stageGroup.userData.isStageProp = true;
  scene.add(stageGroup);

  // Dynamic Celestial Disc (Sun in Day/Sunset -> Luminous Shinobi Full Moon at Night)
  const celestialGroup = new THREE.Group();
  celestialGroup.name = 'Shinobi_Celestial_SunMoon';
  celestialGroup.userData.isStageProp = true;
  const celestialCoreMat = new THREE.MeshBasicMaterial({
    color: 0xfff7dc,
    transparent: true,
    opacity: initialLit.celestialOpacity,
    fog: false,
    depthWrite: false,
  });
  const celestialCore = new THREE.Mesh(new THREE.SphereGeometry(7.2, 24, 18), celestialCoreMat);
  celestialCore.userData.isStageProp = true;
  celestialGroup.add(celestialCore);

  const celestialHaloTex = createCelestialHaloTexture();
  const celestialHaloMat = new THREE.SpriteMaterial({
    map: celestialHaloTex,
    color: 0xffe9b5,
    transparent: true,
    opacity: initialLit.celestialOpacity * 0.65,
    blending: THREE.AdditiveBlending,
    fog: false,
    depthWrite: false,
  });
  const celestialHalo = new THREE.Sprite(celestialHaloMat);
  celestialHalo.scale.set(44, 44, 1);
  celestialHalo.userData.isStageProp = true;
  celestialGroup.add(celestialHalo);
  celestialGroup.position.set(
    initialLit.celestialPosition.x,
    initialLit.celestialPosition.y,
    initialLit.celestialPosition.z,
  );
  stageGroup.add(celestialGroup);

  // Expansive valley lake / misty harbor basin water floor
  const lakeMat = new THREE.MeshStandardMaterial({
    color: 0xffffff,
    roughness: 0.32,
    metalness: 0.14,
    polygonOffset: true,
    polygonOffsetFactor: 2,
    polygonOffsetUnits: 2,
  });
  lakeMat.color.setRGB(
    initialLit.waterColor.r,
    initialLit.waterColor.g,
    initialLit.waterColor.b,
    THREE.SRGBColorSpace,
  );
  const lakeFloor = new THREE.Mesh(new THREE.CircleGeometry(190, 48), lakeMat);
  lakeFloor.rotation.x = -Math.PI / 2;
  lakeFloor.position.y = -0.22;
  lakeFloor.receiveShadow = true;
  lakeFloor.userData.isStageProp = true;
  stageGroup.add(lakeFloor);

  // --- ENVIRONMENT 1: HIDDEN CLOUD (KUMOGAKURE) ALPINE PEAKS & CUMULUS SEA ---
  const kumoEnvGroup = new THREE.Group();
  kumoEnvGroup.name = 'Kumogakure_Environment';
  kumoEnvGroup.userData.isStageProp = true;
  kumoEnvGroup.scale.setScalar(WORLD_DIORAMA_SCALE);
  kumoEnvGroup.visible =
    initialVillage !== 'hiddenMist' &&
    initialVillage !== 'hiddenStone' &&
    initialVillage !== 'hiddenSand' &&
    initialVillage !== 'hiddenRain' &&
    initialVillage !== 'hiddenLeaf' &&
    initialVillage !== 'shinobiWilds' &&
    initialVillage !== 'shinobiArsenal';
  stageGroup.add(kumoEnvGroup);

  const valleyPad = new THREE.Mesh(
    new THREE.CylinderGeometry(21.5, 22.8, 0.24, 48),
    palettes.kumo.canyonDirt,
  );
  valleyPad.position.y = -0.13;
  valleyPad.receiveShadow = true;
  valleyPad.userData.isStageProp = true;
  kumoEnvGroup.add(valleyPad);

  const valleyCliffRim = new THREE.Mesh(
    new THREE.CylinderGeometry(22.6, 26.8, 1.35, 36),
    palettes.kumo.alpineRock,
  );
  valleyCliffRim.position.y = -0.82;
  valleyCliffRim.receiveShadow = true;
  valleyCliffRim.userData.isStageProp = true;
  kumoEnvGroup.add(valleyCliffRim);

  const kumoHorizonRing = new THREE.Group();
  kumoHorizonRing.userData.isStageProp = true;
  const peakCount = 16;
  for (let i = 0; i < peakCount; i++) {
    const ang = (i / peakCount) * Math.PI * 2 + 0.14;
    const dist = 46 + (i % 3) * 11;
    const height = 22 + ((i * 7) % 16);
    const radius = 8.2 + (i % 3) * 2.4;
    const spire = createAlpinePeakMesh(palettes.kumo, {
      baseRadius: radius,
      topRadius: 1.6,
      height,
      radialSegs: 11,
      heightSegs: 7,
      seed: 200 + i * 17,
      name: `Horizon_Peak_${i}`,
    });
    spire.position.set(Math.cos(ang) * dist, -0.35, Math.sin(ang) * dist);
    spire.traverse((c) => {
      c.userData.isStageProp = true;
    });
    kumoHorizonRing.add(spire);

    const subSpire = createAlpinePeakMesh(palettes.kumo, {
      baseRadius: radius * 0.62,
      topRadius: 1.1,
      height: height * 0.62,
      radialSegs: 9,
      heightSegs: 6,
      seed: 310 + i * 19,
      name: `Horizon_Shoulder_${i}`,
    });
    const subAng = ang + 0.14;
    subSpire.position.set(
      Math.cos(subAng) * (dist - 3.5),
      -0.35,
      Math.sin(subAng) * (dist - 3.5),
    );
    subSpire.traverse((c) => {
      c.userData.isStageProp = true;
    });
    kumoHorizonRing.add(subSpire);

    const cloud = createCloudCluster(palettes.kumo, 10.5, 7.6, 4.4, i + 1);
    cloud.position.set(
      Math.cos(ang + 0.12) * (dist - 10),
      3.8 + (i % 3) * 2.1,
      Math.sin(ang + 0.12) * (dist - 10),
    );
    cloud.traverse((c) => {
      c.userData.isStageProp = true;
    });
    kumoHorizonRing.add(cloud);
  }
  kumoEnvGroup.add(kumoHorizonRing);

  // --- ENVIRONMENT 2: HIDDEN MIST (KIRIGAKURE) GUILIN KARST SEA-STACKS & VALLEY FOG ---
  const kiriEnvGroup = new THREE.Group();
  kiriEnvGroup.name = 'Kirigakure_Environment';
  kiriEnvGroup.userData.isStageProp = true;
  kiriEnvGroup.scale.setScalar(WORLD_DIORAMA_SCALE);
  kiriEnvGroup.visible = initialVillage === 'hiddenMist';
  stageGroup.add(kiriEnvGroup);

  const kiriIslandPad = new THREE.Mesh(
    new THREE.CylinderGeometry(21.4, 22.8, 0.24, 48),
    palettes.kiri.stonePath,
  );
  kiriIslandPad.position.y = -0.13;
  kiriIslandPad.receiveShadow = true;
  kiriIslandPad.userData.isStageProp = true;
  kiriEnvGroup.add(kiriIslandPad);

  const kiriShoreCurb = new THREE.Mesh(
    new THREE.TorusGeometry(21.45, 0.24, 8, 48),
    palettes.kiri.concreteDark,
  );
  kiriShoreCurb.rotation.x = Math.PI / 2;
  kiriShoreCurb.position.y = -0.02;
  kiriShoreCurb.userData.isStageProp = true;
  kiriEnvGroup.add(kiriShoreCurb);

  const kiriCliffRim = new THREE.Mesh(
    new THREE.CylinderGeometry(22.6, 26.6, 1.35, 36),
    palettes.kiri.karstRock,
  );
  kiriCliffRim.position.y = -0.82;
  kiriCliffRim.receiveShadow = true;
  kiriCliffRim.userData.isStageProp = true;
  kiriEnvGroup.add(kiriCliffRim);

  const kiriHorizonRing = new THREE.Group();
  kiriHorizonRing.userData.isStageProp = true;
  const karstCount = 18;
  for (let i = 0; i < karstCount; i++) {
    const ang = (i / karstCount) * Math.PI * 2 + 0.08;
    const dist = 44 + (i % 3) * 11;
    const height = 24 + ((i * 9) % 20);
    const radius = 6.2 + (i % 3) * 2.2;
    const karst = createKarstPeakMesh(palettes.kiri, {
      baseRadius: radius,
      topRadius: Math.max(2.6, radius * 0.62),
      height,
      radialSegs: 11,
      heightSegs: 8,
      seed: 400 + i * 23,
      name: `Kiri_Horizon_Karst_${i}`,
    });
    karst.position.set(Math.cos(ang) * dist, -0.35, Math.sin(ang) * dist);
    karst.traverse((c) => {
      c.userData.isStageProp = true;
    });
    kiriHorizonRing.add(karst);

    // Secondary slender sea-stack pinnacle
    const subKarst = createKarstPeakMesh(palettes.kiri, {
      baseRadius: radius * 0.56,
      topRadius: Math.max(1.5, radius * 0.36),
      height: height * 0.68,
      radialSegs: 9,
      heightSegs: 6,
      seed: 520 + i * 29,
      name: `Kiri_Horizon_Stack_${i}`,
    });
    const subAng = ang + 0.13;
    subKarst.position.set(
      Math.cos(subAng) * (dist - 4.2),
      -0.35,
      Math.sin(subAng) * (dist - 4.2),
    );
    subKarst.traverse((c) => {
      c.userData.isStageProp = true;
    });
    kiriHorizonRing.add(subKarst);

    // Rolling valley mist bank curling around the karst bases
    const mist = createMistPlumeCluster(palettes.kiri, 13.5, 9.2, 4.4, i + 11);
    mist.position.set(
      Math.cos(ang + 0.09) * (dist - 9.5),
      1.8 + (i % 3) * 1.4,
      Math.sin(ang + 0.09) * (dist - 9.5),
    );
    mist.traverse((c) => {
      c.userData.isStageProp = true;
    });
    kiriHorizonRing.add(mist);
  }
  kiriEnvGroup.add(kiriHorizonRing);

  // --- ENVIRONMENT 3: HIDDEN STONE (IWAGAKURE) CANYON CRAGS & CASCADING WATERFALLS ---
  const iwaEnvGroup = new THREE.Group();
  iwaEnvGroup.name = 'Iwagakure_Environment';
  iwaEnvGroup.userData.isStageProp = true;
  iwaEnvGroup.scale.setScalar(WORLD_DIORAMA_SCALE);
  iwaEnvGroup.visible = initialVillage === 'hiddenStone';
  stageGroup.add(iwaEnvGroup);

  const iwaPlateauPad = new THREE.Mesh(
    new THREE.CylinderGeometry(21.4, 23.0, 0.24, 48),
    palettes.iwa.cobblePlaza,
  );
  iwaPlateauPad.position.y = -0.13;
  iwaPlateauPad.receiveShadow = true;
  iwaPlateauPad.userData.isStageProp = true;
  iwaEnvGroup.add(iwaPlateauPad);

  const iwaPlateauCurb = new THREE.Mesh(
    new THREE.TorusGeometry(21.45, 0.28, 8, 48),
    palettes.iwa.stoneDark,
  );
  iwaPlateauCurb.rotation.x = Math.PI / 2;
  iwaPlateauCurb.position.y = -0.02;
  iwaPlateauCurb.userData.isStageProp = true;
  iwaEnvGroup.add(iwaPlateauCurb);

  const iwaCliffSkirt = new THREE.Mesh(
    new THREE.CylinderGeometry(22.6, 27.2, 1.45, 36),
    palettes.iwa.canyonCrag,
  );
  iwaCliffSkirt.position.y = -0.86;
  iwaCliffSkirt.receiveShadow = true;
  iwaCliffSkirt.userData.isStageProp = true;
  iwaEnvGroup.add(iwaCliffSkirt);

  const iwaHorizonRing = new THREE.Group();
  iwaHorizonRing.userData.isStageProp = true;
  const cragCount = 20;
  for (let i = 0; i < cragCount; i++) {
    const ang = (i / cragCount) * Math.PI * 2 + 0.06;
    // Keep the +X/+Z Hero camera viewing corridor open so no cliff blocks the foreground lens!
    const normAng = Math.atan2(Math.sin(ang), Math.cos(ang));
    const inCameraCorridor = normAng > 0.32 && normAng < 1.55;
    const dist = (inCameraCorridor ? 70 : 54) + (i % 3) * 9.5;
    const height = inCameraCorridor ? 14 + (i % 3) * 4 : 30 + ((i * 11) % 22);
    const radius = inCameraCorridor ? 6.4 : 8.2 + (i % 3) * 2.4;
    const hasWaterfall = !inCameraCorridor && i % 3 === 1;
    const crag = createIwaCanyonCrag(palettes.iwa, {
      baseRadius: radius,
      topRadius: Math.max(2.2, radius * 0.42),
      height,
      radialSegs: 10,
      heightSegs: 7,
      seed: 600 + i * 23,
      withWaterfall: hasWaterfall,
      name: `Iwa_Horizon_Crag_${i}`,
    });
    crag.position.set(Math.cos(ang) * dist, -0.35, Math.sin(ang) * dist);
    // Face waterfalls inward toward the village valley
    crag.rotation.y = Math.atan2(-Math.cos(ang), -Math.sin(ang));
    crag.traverse((c) => {
      c.userData.isStageProp = true;
    });
    iwaHorizonRing.add(crag);

    // Secondary jagged backdrop peak ridge creating dramatic stacked anime canyon mountain walls
    if (!inCameraCorridor) {
      const rearDist = dist + 14;
      const rearCrag = createIwaCanyonCrag(palettes.iwa, {
        baseRadius: radius * 1.15,
        topRadius: Math.max(2.6, radius * 0.38),
        height: height * 1.24,
        radialSegs: 9,
        heightSegs: 6,
        seed: 820 + i * 31,
        name: `Iwa_Rear_Escarpment_${i}`,
      });
      rearCrag.position.set(
        Math.cos(ang + 0.14) * rearDist,
        -0.5,
        Math.sin(ang + 0.14) * rearDist,
      );
      rearCrag.traverse((c) => {
        c.userData.isStageProp = true;
      });
      iwaHorizonRing.add(rearCrag);
    }

    // Canyon valley mist drifting between the crag walls
    if (i % 2 === 0) {
      const mist = createIwaMistCluster(palettes.iwa, 14.5, 9.4, 4.2, i + 17);
      mist.position.set(
        Math.cos(ang + 0.1) * (dist - 12.5),
        2.4 + (i % 3) * 1.8,
        Math.sin(ang + 0.1) * (dist - 12.5),
      );
      mist.traverse((c) => {
        c.userData.isStageProp = true;
      });
      iwaHorizonRing.add(mist);
    }
  }
  iwaEnvGroup.add(iwaHorizonRing);

  // --- ENVIRONMENT 4: HIDDEN SAND (SUNAGAKURE) DESERT CRATER & SANDSTONE MESAS ---
  const sunaEnvGroup = new THREE.Group();
  sunaEnvGroup.name = 'Sunagakure_Environment';
  sunaEnvGroup.userData.isStageProp = true;
  sunaEnvGroup.scale.setScalar(WORLD_DIORAMA_SCALE);
  sunaEnvGroup.visible = initialVillage === 'hiddenSand';
  stageGroup.add(sunaEnvGroup);

  const sunaPlazaPad = new THREE.Mesh(
    new THREE.CylinderGeometry(21.4, 23.0, 0.24, 48),
    palettes.suna.sandPlaza,
  );
  sunaPlazaPad.position.y = -0.13;
  sunaPlazaPad.receiveShadow = true;
  sunaPlazaPad.userData.isStageProp = true;
  sunaEnvGroup.add(sunaPlazaPad);

  const sunaCraterCurb = new THREE.Mesh(
    new THREE.TorusGeometry(21.45, 0.28, 8, 48),
    palettes.suna.adobeDark,
  );
  sunaCraterCurb.rotation.x = Math.PI / 2;
  sunaCraterCurb.position.y = -0.02;
  sunaCraterCurb.userData.isStageProp = true;
  sunaEnvGroup.add(sunaCraterCurb);

  const sunaCliffSkirt = new THREE.Mesh(
    new THREE.CylinderGeometry(22.6, 27.6, 1.45, 36),
    palettes.suna.sandstoneMesa,
  );
  sunaCliffSkirt.position.y = -0.86;
  sunaCliffSkirt.receiveShadow = true;
  sunaCliffSkirt.userData.isStageProp = true;
  sunaEnvGroup.add(sunaCliffSkirt);

  const sunaHorizonRing = new THREE.Group();
  sunaHorizonRing.userData.isStageProp = true;
  const mesaCount = 20;
  for (let i = 0; i < mesaCount; i++) {
    const ang = (i / mesaCount) * Math.PI * 2 + 0.05;
    // Keep the +X/+Z Hero camera viewing corridor open so no mesa blocks the foreground lens!
    const normAng = Math.atan2(Math.sin(ang), Math.cos(ang));
    const inCameraCorridor = normAng > 0.32 && normAng < 1.55;
    const dist = (inCameraCorridor ? 72 : 53) + (i % 3) * 9.5;
    const height = inCameraCorridor ? 11 + (i % 3) * 3 : 26 + ((i * 9) % 18);
    const radius = inCameraCorridor ? 6.5 : 9.2 + (i % 3) * 2.5;
    const mesa = createSunaSandstoneMesa(palettes.suna, {
      baseRadius: radius,
      topRadius: Math.max(3.6, radius * 0.62),
      height,
      radialSegs: 10,
      heightSegs: 7,
      seed: 700 + i * 29,
      name: `Suna_Horizon_Mesa_${i}`,
    });
    mesa.position.set(Math.cos(ang) * dist, -0.35, Math.sin(ang) * dist);
    mesa.traverse((c) => {
      c.userData.isStageProp = true;
    });
    sunaHorizonRing.add(mesa);

    // Secondary outer crater ridge mesas for deep desert canyon horizon depth
    if (!inCameraCorridor) {
      const rearDist = dist + 15;
      const rearMesa = createSunaSandstoneMesa(palettes.suna, {
        baseRadius: radius * 1.18,
        topRadius: Math.max(4.0, radius * 0.56),
        height: height * 1.2,
        radialSegs: 9,
        heightSegs: 6,
        seed: 910 + i * 37,
        name: `Suna_Outer_Mesa_${i}`,
      });
      rearMesa.position.set(
        Math.cos(ang + 0.14) * rearDist,
        -0.5,
        Math.sin(ang + 0.14) * rearDist,
      );
      rearMesa.traverse((c) => {
        c.userData.isStageProp = true;
      });
      sunaHorizonRing.add(rearMesa);
    }

    // Drifting golden sandstorm haze clouds around mesa bases
    if (i % 2 === 0) {
      const dust = createSunaDustCluster(palettes.suna, 15.0, 9.6, 3.8, i + 31);
      dust.position.set(
        Math.cos(ang + 0.1) * (dist - 12.0),
        2.0 + (i % 3) * 1.5,
        Math.sin(ang + 0.1) * (dist - 12.0),
      );
      dust.traverse((c) => {
        c.userData.isStageProp = true;
      });
      sunaHorizonRing.add(dust);
    }
  }
  sunaEnvGroup.add(sunaHorizonRing);

  // --- ENVIRONMENT 5: HIDDEN LEAF (KONOHAGAKURE) LAND OF FIRE FORESTS & HOKAGE SANDSTONE RIDGE ---
  const konohaEnvGroup = new THREE.Group();
  konohaEnvGroup.name = 'Konohagakure_Environment';
  konohaEnvGroup.userData.isStageProp = true;
  konohaEnvGroup.scale.setScalar(WORLD_DIORAMA_SCALE);
  konohaEnvGroup.visible =
    initialVillage === 'hiddenLeaf' ||
    initialVillage === 'shinobiWilds' ||
    initialVillage === 'shinobiArsenal';
  stageGroup.add(konohaEnvGroup);

  const konohaPlazaPad = new THREE.Mesh(
    new THREE.CylinderGeometry(21.4, 23.0, 0.24, 48),
    palettes.konoha.cobbleStreet,
  );
  konohaPlazaPad.position.y = -0.13;
  konohaPlazaPad.receiveShadow = true;
  konohaPlazaPad.userData.isStageProp = true;
  konohaEnvGroup.add(konohaPlazaPad);

  const konohaWallCurb = new THREE.Mesh(
    new THREE.TorusGeometry(21.45, 0.28, 8, 48),
    palettes.konoha.stoneDark,
  );
  konohaWallCurb.rotation.x = Math.PI / 2;
  konohaWallCurb.position.y = -0.02;
  konohaWallCurb.userData.isStageProp = true;
  konohaEnvGroup.add(konohaWallCurb);

  const konohaForestSkirt = new THREE.Mesh(
    new THREE.CylinderGeometry(22.6, 27.6, 1.45, 36),
    palettes.konoha.hokageRock,
  );
  konohaForestSkirt.position.y = -0.86;
  konohaForestSkirt.receiveShadow = true;
  konohaForestSkirt.userData.isStageProp = true;
  konohaEnvGroup.add(konohaForestSkirt);

  const konohaHorizonRing = new THREE.Group();
  konohaHorizonRing.userData.isStageProp = true;
  const hillCount = 20;
  for (let i = 0; i < hillCount; i++) {
    const ang = (i / hillCount) * Math.PI * 2 + 0.05;
    const normAng = Math.atan2(Math.sin(ang), Math.cos(ang));
    const inCameraCorridor = normAng > 0.32 && normAng < 1.55;
    const isNorthCliff = normAng < -0.7 && normAng > -2.45;
    const dist = (inCameraCorridor ? 72 : 53) + (i % 3) * 9.0;
    const height = inCameraCorridor
      ? 12 + (i % 3) * 3
      : isNorthCliff
        ? 28 + (i % 4) * 5
        : 22 + (i % 4) * 4;
    const radius = inCameraCorridor ? 6.4 : 8.4 + (i % 3) * 2.2;

    const cliffCrag = createKonohaCliffCrag(palettes.konoha, {
      baseRadius: radius,
      topRadius: Math.max(2.6, radius * 0.52),
      height,
      radialSegs: 11,
      heightSegs: 7,
      seed: 1100 + i * 23,
      name: `Konoha_Horizon_Cliff_${i}`,
    });
    cliffCrag.position.set(Math.cos(ang) * dist, -0.35, Math.sin(ang) * dist);
    cliffCrag.traverse((c) => {
      c.userData.isStageProp = true;
    });
    konohaHorizonRing.add(cliffCrag);

    if (!inCameraCorridor) {
      const crownTree = createKonohaTree(palettes.konoha, 2.2, 5.4, i + 1);
      crownTree.position.set(Math.cos(ang) * dist, height - 0.35, Math.sin(ang) * dist);
      crownTree.traverse((c) => {
        c.userData.isStageProp = true;
      });
      konohaHorizonRing.add(crownTree);

      const rearDist = dist + 14;
      const rearCrag = createKonohaCliffCrag(palettes.konoha, {
        baseRadius: radius * 1.14,
        topRadius: Math.max(3.0, radius * 0.46),
        height: height * 1.22,
        radialSegs: 9,
        heightSegs: 6,
        seed: 1320 + i * 31,
        name: `Konoha_Rear_Escarpment_${i}`,
      });
      rearCrag.position.set(
        Math.cos(ang + 0.14) * rearDist,
        -0.5,
        Math.sin(ang + 0.14) * rearDist,
      );
      rearCrag.traverse((c) => {
        c.userData.isStageProp = true;
      });
      konohaHorizonRing.add(rearCrag);
    }

    if (i % 2 === 0) {
      const mist = createKonohaMistCluster(palettes.konoha, 14.0, 9.2, 4.0, i + 19);
      mist.position.set(
        Math.cos(ang + 0.1) * (dist - 12.0),
        2.2 + (i % 3) * 1.6,
        Math.sin(ang + 0.1) * (dist - 12.0),
      );
      mist.traverse((c) => {
        c.userData.isStageProp = true;
      });
      konohaHorizonRing.add(mist);
    }
  }
  konohaEnvGroup.add(konohaHorizonRing);

  // --- ENVIRONMENT 6: HIDDEN RAIN (AMEGAKURE) INDUSTRIAL STEEL SKYLINE & FALLING RAIN ---
  const ameEnvGroup = new THREE.Group();
  ameEnvGroup.name = 'Amegakure_Environment';
  ameEnvGroup.userData.isStageProp = true;
  ameEnvGroup.scale.setScalar(WORLD_DIORAMA_SCALE);
  ameEnvGroup.visible = initialVillage === 'hiddenRain';
  stageGroup.add(ameEnvGroup);

  const amePlazaPad = new THREE.Mesh(
    new THREE.CylinderGeometry(31.5, 33.4, 0.24, 56),
    palettes.ame.wetCobble,
  );
  amePlazaPad.position.y = -0.13;
  amePlazaPad.receiveShadow = true;
  amePlazaPad.userData.isStageProp = true;
  ameEnvGroup.add(amePlazaPad);

  const ameCanalCurb = new THREE.Mesh(
    new THREE.TorusGeometry(31.55, 0.32, 8, 56),
    palettes.ame.steelTrim,
  );
  ameCanalCurb.rotation.x = Math.PI / 2;
  ameCanalCurb.position.y = -0.02;
  ameCanalCurb.userData.isStageProp = true;
  ameEnvGroup.add(ameCanalCurb);

  const ameCanalSkirt = new THREE.Mesh(
    new THREE.CylinderGeometry(32.8, 37.8, 1.55, 44),
    palettes.ame.slateDark,
  );
  ameCanalSkirt.position.y = -0.88;
  ameCanalSkirt.receiveShadow = true;
  ameCanalSkirt.userData.isStageProp = true;
  ameEnvGroup.add(ameCanalSkirt);

  // Continuous sunken stepped seawall ring & recessed canal breakwater sub-tier
  const ameBreakwaterStep = new THREE.Mesh(
    new THREE.CylinderGeometry(34.2, 36.2, 0.26, 56),
    palettes.ame.slateConcrete,
  );
  ameBreakwaterStep.position.y = -0.34;
  ameBreakwaterStep.receiveShadow = true;
  ameBreakwaterStep.userData.isStageProp = true;
  ameEnvGroup.add(ameBreakwaterStep);

  // Procedural Storm Cloud Sky Dome (day & purple dusk storm clouds)
  const ameSkyDayTex = createAmeStormSkyTexture('day');
  const ameSkyDuskTex = createAmeStormSkyTexture('dusk');
  const ameSkyMat = new THREE.MeshBasicMaterial({
    map: ameSkyDayTex,
    side: THREE.BackSide,
    fog: false,
    depthWrite: false,
  });
  const ameSkyDome = new THREE.Mesh(new THREE.SphereGeometry(280, 32, 20), ameSkyMat);
  ameSkyDome.name = 'Amegakure_Storm_SkyDome';
  ameSkyDome.userData.isStageProp = true;
  ameEnvGroup.add(ameSkyDome);

  // Translucent horizon mist-veil planes replacing chunky sphere blobs
  const ameMistTex = createAmeMistVeilTexture();
  const ameMistMat = new THREE.MeshBasicMaterial({
    map: ameMistTex,
    color: 0x7c8fa6,
    transparent: true,
    opacity: 0.36,
    depthWrite: false,
    side: THREE.DoubleSide,
  });

  // 3-layer ultra-dense Pain-era Amegakure urban horizon (cylindrical silos, pipe-organ spires, bridged monoliths)
  const ameHorizonRing = new THREE.Group();
  ameHorizonRing.userData.isStageProp = true;
  const ameTowerCount = 68;
  let prevOuterTop: THREE.Vector3 | null = null;
  let prevMidTop: THREE.Vector3 | null = null;
  for (let i = 0; i < ameTowerCount; i++) {
    const ang = (i / ameTowerCount) * Math.PI * 2 + 0.02;
    const normAng = Math.atan2(Math.sin(ang), Math.cos(ang));
    const inCameraCorridor = normAng > 0.32 && normAng < 1.56;
    const dist = inCameraCorridor ? 96 : 49 + (i % 4) * 5.8;
    const height = inCameraCorridor ? 10.5 + (i % 3) * 2.4 : 23 + ((i * 19) % 34);
    const width = inCameraCorridor ? 3.8 : 3.6 + (i % 3) * 1.0;

    const tower = createAmeHorizonTower(palettes.ame, {
      width,
      depth: width * 0.88,
      height,
      seed: 1500 + i * 29,
      name: `Ame_Horizon_Tower_${i}`,
    });
    const tx = Math.cos(ang) * dist;
    const tz = Math.sin(ang) * dist;
    tower.position.set(tx, -0.45, tz);
    tower.rotation.y = Math.atan2(-Math.cos(ang), -Math.sin(ang));
    tower.traverse((c) => {
      c.userData.isStageProp = true;
    });
    ameHorizonRing.add(tower);

    if (!inCameraCorridor) {
      const topPos = new THREE.Vector3(tx, height * 0.72, tz);
      if (prevOuterTop && prevOuterTop.distanceTo(topPos) < 22) {
        const horizonCable = createAmeUtilityCables(palettes.ame, prevOuterTop, topPos, 2.2, 2);
        horizonCable.traverse((c) => {
          c.userData.isStageProp = true;
        });
        ameHorizonRing.add(horizonCable);
      }
      prevOuterTop = topPos;

      // Second mid-distance skyline ring with connecting skybridges & pipe viaducts
      if (i % 2 === 0) {
        const rearDist = dist + 13.5 + (i % 3) * 2.8;
        const rearH = height * 1.18 + (i % 4) * 4.5;
        const rx = Math.cos(ang + 0.045) * rearDist;
        const rz = Math.sin(ang + 0.045) * rearDist;
        const rearTower = createAmeHorizonTower(palettes.ame, {
          width: width * 1.15,
          depth: width * 0.96,
          height: rearH,
          seed: 1740 + i * 37,
          name: `Ame_Rear_Skyscraper_${i}`,
        });
        rearTower.position.set(rx, -0.55, rz);
        rearTower.rotation.y = Math.atan2(-Math.cos(ang), -Math.sin(ang));
        rearTower.traverse((c) => {
          c.userData.isStageProp = true;
        });
        ameHorizonRing.add(rearTower);

        const midPos = new THREE.Vector3(rx, rearH * 0.6, rz);
        if (prevMidTop && prevMidTop.distanceTo(midPos) < 28 && i % 4 === 0) {
          const spanLen = prevMidTop.distanceTo(midPos);
          const spanMesh = new THREE.Mesh(
            new THREE.BoxGeometry(1.15, 1.25, spanLen),
            palettes.ame.slateDark,
          );
          spanMesh.position.copy(prevMidTop).lerp(midPos, 0.5);
          spanMesh.lookAt(midPos);
          spanMesh.userData.isStageProp = true;
          ameHorizonRing.add(spanMesh);
        }
        prevMidTop = midPos;
      }

      // Third distant misty skyline layer so the city extends far into the storm fog
      if (i % 3 === 0) {
        const farDist = dist + 28 + (i % 3) * 5.0;
        const farH = 34 + ((i * 23) % 36);
        const fx = Math.cos(ang - 0.03) * farDist;
        const fz = Math.sin(ang - 0.03) * farDist;
        const farTower = createAmeHorizonTower(palettes.ame, {
          width: width * 1.32,
          depth: width * 1.1,
          height: farH,
          seed: 2100 + i * 43,
          name: `Ame_Far_Skyscraper_${i}`,
        });
        farTower.position.set(fx, -0.7, fz);
        farTower.rotation.y = Math.atan2(-Math.cos(ang), -Math.sin(ang));
        farTower.traverse((c) => {
          c.userData.isStageProp = true;
        });
        ameHorizonRing.add(farTower);
      }

      if (i % 4 === 0) {
        const mistPlane = new THREE.Mesh(new THREE.PlaneGeometry(36, 15.0), ameMistMat);
        mistPlane.position.set(
          Math.cos(ang + 0.06) * (dist - 5.5),
          6.0 + (i % 3) * 1.2,
          Math.sin(ang + 0.06) * (dist - 5.5),
        );
        mistPlane.lookAt(0, mistPlane.position.y, 0);
        mistPlane.userData.isStageProp = true;
        ameHorizonRing.add(mistPlane);
      }
    } else {
      prevOuterTop = null;
      prevMidTop = null;
    }
  }
  ameEnvGroup.add(ameHorizonRing);

  // Continuous angled Amegakure rainfall curtain inside stage environment
  const rainStreakCount = 1200;
  const rainPositions = new Float32Array(rainStreakCount * 6);
  const rainSeeds = new Float32Array(rainStreakCount * 4);
  for (let i = 0; i < rainStreakCount; i++) {
    const rAng = (i * 2.39996) % (Math.PI * 2);
    const rad = 3.2 + ((i * 7.31) % 56);
    const rx = Math.cos(rAng) * rad;
    const rz = Math.sin(rAng) * rad;
    const baseY = (i * 5.73) % 48;
    const len = 1.9 + (i % 4) * 0.45;
    rainSeeds[i * 4 + 0] = rx;
    rainSeeds[i * 4 + 1] = baseY;
    rainSeeds[i * 4 + 2] = rz;
    rainSeeds[i * 4 + 3] = len;

    rainPositions[i * 6 + 0] = rx;
    rainPositions[i * 6 + 1] = baseY;
    rainPositions[i * 6 + 2] = rz;
    rainPositions[i * 6 + 3] = rx - 0.34;
    rainPositions[i * 6 + 4] = baseY + len;
    rainPositions[i * 6 + 5] = rz - 0.08;
  }
  const rainGeo = new THREE.BufferGeometry();
  rainGeo.setAttribute('position', new THREE.BufferAttribute(rainPositions, 3));
  const rainMat = new THREE.LineBasicMaterial({
    color: 0xd0e2f6,
    transparent: true,
    opacity: 0.44,
  });
  const rainCurtain = new THREE.LineSegments(rainGeo, rainMat);
  rainCurtain.name = 'Amegakure_Rain_Curtain';
  rainCurtain.userData.isStageProp = true;
  ameEnvGroup.add(rainCurtain);

  // Inspector studio turntable pedestal (shown only in Inspector mode)
  const inspectorPlinth = new THREE.Group();
  inspectorPlinth.userData.isStageProp = true;
  inspectorPlinth.visible = false;
  const plinthDisk = makeKumoMesh(
    new THREE.CylinderGeometry(12.5, 13.5, 0.45, 44),
    palettes.kumo.plazaStone,
    palettes.kumo,
    { subtleEdges: true },
  );
  plinthDisk.position.y = -0.24;
  plinthDisk.traverse((c) => {
    c.userData.isStageProp = true;
  });
  inspectorPlinth.add(plinthDisk);
  scene.add(inspectorPlinth);

  // 6'0" (1.83m) Unity Humanoid Scale Reference (shown beside inspected assets, never exported!)
  const { group: scaleRefGroup, materials: scaleRefMaterials } = createHumanScaleFigure();
  scaleRefGroup.visible = false;
  scene.add(scaleRefGroup);

  // Modular 6.0m snap grid helper (visible in Builder mode, subtle in Diorama)
  const gridHelper = new THREE.GridHelper(GRID_UNIT * 10, 10, 0x3a6fa5, 0x628099);
  gridHelper.position.y = 0.025;
  gridHelper.userData.isStageProp = true;
  (gridHelper.material as THREE.Material).transparent = true;
  (gridHelper.material as THREE.Material).depthWrite = false;
  (gridHelper.material as THREE.Material).opacity = 0.22;
  stageGroup.add(gridHelper);

  // Invisible raycast plane for Builder Place tool
  const raycastPlane = new THREE.Mesh(
    new THREE.PlaneGeometry(GRID_UNIT * 12, GRID_UNIT * 12),
    new THREE.MeshBasicMaterial({ visible: false }),
  );
  raycastPlane.rotation.x = -Math.PI / 2;
  raycastPlane.userData.isStageProp = true;
  scene.add(raycastPlane);

  // Active modular groups
  const dioramaGroup = new THREE.Group();
  dioramaGroup.name = 'HiddenCloud_Modular_Level';
  scene.add(dioramaGroup);

  const inspectorGroup = new THREE.Group();
  inspectorGroup.name = 'HiddenCloud_Inspector_Stage';
  inspectorGroup.visible = false;
  scene.add(inspectorGroup);

  // Interactive 3D Venue Interior Stage (built on demand when entering a Kirigakure venue doorway)
  const venueInteriorGroup = new THREE.Group();
  venueInteriorGroup.name = 'Kirigakure_Venue_Interior_Stage';
  venueInteriorGroup.visible = false;
  scene.add(venueInteriorGroup);

  const venueInteriorPlinthGroup = new THREE.Group();
  venueInteriorPlinthGroup.name = 'Kirigakure_Venue_Interior_Plinth';
  venueInteriorPlinthGroup.userData.isStageProp = true;
  venueInteriorPlinthGroup.visible = false;

  const venueDaisDynamicGroup = new THREE.Group();
  venueDaisDynamicGroup.name = 'Kirigakure_Venue_Dais_Tiers';
  venueDaisDynamicGroup.userData.isStageProp = true;
  venueInteriorPlinthGroup.add(venueDaisDynamicGroup);

  const venueShadowCanvas = document.createElement('canvas');
  venueShadowCanvas.width = 256;
  venueShadowCanvas.height = 256;
  const venueShadowCtx = venueShadowCanvas.getContext('2d');
  if (venueShadowCtx) {
    const grad = venueShadowCtx.createRadialGradient(128, 128, 22, 128, 128, 124);
    grad.addColorStop(0, 'rgba(10, 18, 26, 0.42)');
    grad.addColorStop(0.55, 'rgba(12, 22, 32, 0.22)');
    grad.addColorStop(1, 'rgba(12, 22, 32, 0)');
    venueShadowCtx.fillStyle = grad;
    venueShadowCtx.fillRect(0, 0, 256, 256);
  }
  const venueShadowTex = new THREE.CanvasTexture(venueShadowCanvas);
  const venueShadowMat = new THREE.MeshBasicMaterial({
    map: venueShadowTex,
    transparent: true,
    depthWrite: false,
  });
  const venueContactShadowMesh = new THREE.Mesh(
    new THREE.PlaneGeometry(1, 1).rotateX(-Math.PI / 2),
    venueShadowMat,
  );
  venueContactShadowMesh.position.y = -0.345;
  venueContactShadowMesh.userData.isStageProp = true;
  venueInteriorPlinthGroup.add(venueContactShadowMesh);
  scene.add(venueInteriorPlinthGroup);

  const venueAmeTrimMat = new THREE.MeshStandardMaterial({
    color: 0x567774,
    roughness: 0.48,
    metalness: 0.44,
  });

  function rebuildVenueDais(floorW: number, floorD: number): void {
    while (venueDaisDynamicGroup.children.length > 0) {
      const c = venueDaisDynamicGroup.children[0];
      venueDaisDynamicGroup.remove(c);
      disposeObjectTree(c);
    }
    const lowerTier = createBeveledKonohaBlockMesh(
      floorW + 1.15,
      0.22,
      floorD + 1.15,
      palettes.kiri.concreteDark,
      palettes.konoha,
      { bevel: 0.055, cornerRadius: 0.34, subtleEdges: true },
    );
    lowerTier.position.y = -0.22;
    const upperTier = createBeveledKonohaBlockMesh(
      floorW + 0.54,
      0.14,
      floorD + 0.54,
      palettes.kiri.steelDark,
      palettes.konoha,
      { bevel: 0.032, cornerRadius: 0.24, subtleEdges: true },
    );
    upperTier.position.y = -0.07;
    const verdigrisInlay = createBeveledKonohaBlockMesh(
      floorW + 0.62,
      0.036,
      floorD + 0.62,
      venueAmeTrimMat,
      palettes.konoha,
      { bevel: 0.012, cornerRadius: 0.25, noEdges: true },
    );
    verdigrisInlay.position.y = -0.145;
    venueDaisDynamicGroup.add(lowerTier, upperTier, verdigrisInlay);
    venueDaisDynamicGroup.traverse((c) => {
      c.userData.isStageProp = true;
      if (c instanceof THREE.Mesh) {
        c.receiveShadow = true;
      }
    });
  }

  // Subtle Hidden Mist sea-fog wisps framing the sculpted dais perimeter without floating cones
  const venueInteriorBackdropGroup = new THREE.Group();
  venueInteriorBackdropGroup.name = 'Kirigakure_Venue_Interior_Backdrop';
  venueInteriorBackdropGroup.userData.isStageProp = true;
  venueInteriorBackdropGroup.visible = false;
  for (let m = 0; m < 4; m++) {
    const ang = Math.PI * (0.72 + m * 0.42);
    const plume = createMistPlumeCluster(palettes.kiri, 4.8, 3.2, 1.35, m * 17 + 3);
    plume.position.set(Math.cos(ang) * 14.5, -0.3, Math.sin(ang) * 14.5);
    plume.traverse((c) => {
      c.userData.isStageProp = true;
    });
    venueInteriorBackdropGroup.add(plume);
  }
  scene.add(venueInteriorBackdropGroup);

  const venueInteriorWarmLight = new THREE.PointLight(0xffcf99, 0, 30, 1.3);
  venueInteriorWarmLight.position.set(1.2, 3.6, 0.4);
  venueInteriorWarmLight.userData.isStageProp = true;
  scene.add(venueInteriorWarmLight);

  const venueInteriorCoolFill = new THREE.PointLight(0x8fd3ec, 0, 26, 1.4);
  venueInteriorCoolFill.position.set(-4.8, 2.8, 1.6);
  venueInteriorCoolFill.userData.isStageProp = true;
  scene.add(venueInteriorCoolFill);

  // Open World Map Builder controller (terrain + chunk grid + cross-kit assets + district pins)
  const fallbackWorldTerrain =
    initialOpenWorldTerrain ??
    createStarterOpenWorldProject('rimmedBasin', 600, 'Shinobi Open World').terrain;
  const openWorldCtrl = createOpenWorldViewportController(
    palettes,
    fallbackWorldTerrain,
    callbacks.worldCallbacks ?? {
      onPlaceAsset: () => {},
      onPlaceLine: () => {},
      onScatterBrush: () => {},
      onStampLayout: () => {},
      onEraseAsset: () => {},
      onEraseRadius: () => {},
      onTerrainStrokeEnd: () => {},
    },
    {
      camera,
      scene,
      enableCsmWebgl: !isSoftwareGl,
      initialShadowConfig: createDefaultShadowConfig(),
    },
  );
  scene.add(openWorldCtrl.rootGroup);

  // Builder hover ghost group
  const ghostGroup = new THREE.Group();
  ghostGroup.visible = false;
  ghostGroup.userData.isStageProp = true;
  scene.add(ghostGroup);

  const ghostMat = new THREE.MeshBasicMaterial({
    color: 0xf5d038,
    transparent: true,
    opacity: 0.38,
    wireframe: false,
    depthWrite: false,
  });

  // Mutable scene state
  const defaultCfg = getDefaultVillageConfig(initialVillage);
  let currentVillage: VillageId = initialVillage;
  let currentInkStyle: InkStyleId = 'colorSpread';
  let currentMode: StudioMode = 'diorama';
  let activeWorldTool: WorldEditorTool = 'explore';
  let currentInspectorId: NarutoPieceId = defaultCfg.inspectorPieceId;
  let builderTool: BuilderTool = 'place';
  let builderPieceId: NarutoPieceId = defaultCfg.builderPieceId;
  let builderRot: 0 | 1 | 2 | 3 = 0;
  let hoveredCell: { gx: number; gz: number } | null = null;
  const keysDown = new Set<string>();

  function updateOrbitMouseButtons(): void {
    if (currentMode === 'world' && isTerrainTool(activeWorldTool)) {
      controls.mouseButtons = {
        LEFT: undefined as unknown as THREE.MOUSE,
        MIDDLE: THREE.MOUSE.PAN,
        RIGHT: THREE.MOUSE.ROTATE,
      };
    } else {
      controls.mouseButtons = {
        LEFT: THREE.MOUSE.ROTATE,
        MIDDLE: THREE.MOUSE.DOLLY,
        RIGHT: THREE.MOUSE.PAN,
      };
    }
  }

  let dioramaBuiltPieces: BuiltNarutoPiece[] = [];
  let inspectorBuiltPieces: BuiltNarutoPiece[] = [];
  let venueInteriorBuiltPieces: BuiltNarutoPiece[] = [];
  let activeBuiltPieces: BuiltNarutoPiece[] = [];
  let activeVenueInterior: AmegakureResolvedVenue | null = null;
  let savedWorldCamera: { pos: THREE.Vector3; target: THREE.Vector3 } | null = null;
  let openWorldNavMode: OpenWorldNavigationMode = 'fly';
  let targetExplode = 0;
  let currentExplode = 0;
  let targetGateOpen = 0;
  let currentGateOpen = 0;
  let targetTimeOfDay = 0;
  let currentTimeOfDay = 0;
  let scaleRefEnabled = true;

  // Smooth camera transition targets (cancelled on manual OrbitControls interaction)
  let camTransition: {
    pos: THREE.Vector3;
    target: THREE.Vector3;
  } | null = null;

  // Scratch vectors (zero GC allocations inside render loop)
  const _pointer = new THREE.Vector2();
  const _raycaster = new THREE.Raycaster();
  const _box = new THREE.Box3();
  const _size = new THREE.Vector3();
  const _center = new THREE.Vector3();
  const _sunDir = new THREE.Vector3();
  const _intForward = new THREE.Vector3();
  const _intRight = new THREE.Vector3();
  const _intMove = new THREE.Vector3();
  const _intUp = new THREE.Vector3(0, 1, 0);

  // On-demand coalesced rendering + software WebGL fence pacing
  let disposed = false;
  let frameId = 0;
  let ambientTimerId = 0;
  let ambientPending = false;
  let animElapsed = 0;
  let renderBusy = false;
  let renderDirty = false;
  let lastFrameTime = performance.now();

  function afterDraw(cb: () => void): void {
    const gl = renderer.getContext() as WebGL2RenderingContext;
    const sync = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0);
    gl.flush();
    const poll = () => {
      if (disposed) return;
      const status = sync && gl.getSyncParameter(sync, gl.SYNC_STATUS);
      if (status === gl.UNSIGNALED) {
        frameId = window.setTimeout(poll, 5);
      } else {
        if (sync) gl.deleteSync(sync);
        frameId = window.setTimeout(cb, 80);
      }
    };
    frameId = window.setTimeout(poll, 5);
  }

  function stepAnimations(dt: number): boolean {
    let needsMore = false;

    // 1. Exponential camera preset damping
    if (camTransition) {
      const k = 1 - Math.exp(-7.5 * dt);
      camera.position.lerp(camTransition.pos, k);
      controls.target.lerp(camTransition.target, k);
      if (
        camera.position.distanceTo(camTransition.pos) < 0.08 &&
        controls.target.distanceTo(camTransition.target) < 0.08
      ) {
        camera.position.copy(camTransition.pos);
        controls.target.copy(camTransition.target);
        camTransition = null;
      } else {
        needsMore = true;
      }
    }

    // 2. Exploded view smooth separation
    if (Math.abs(currentExplode - targetExplode) > 0.003) {
      currentExplode = THREE.MathUtils.damp(currentExplode, targetExplode, 8, dt);
      needsMore = true;
    } else {
      currentExplode = targetExplode;
    }

    // 3. Animated Canyon Gate blast doors
    if (Math.abs(currentGateOpen - targetGateOpen) > 0.003) {
      currentGateOpen = THREE.MathUtils.damp(currentGateOpen, targetGateOpen, 7, dt);
      needsMore = true;
    } else {
      currentGateOpen = targetGateOpen;
    }

    // 4. Smooth Time-of-Day directional sun/moon, shadows & atmospheric fog transition
    if (Math.abs(currentTimeOfDay - targetTimeOfDay) > 0.0012) {
      currentTimeOfDay = THREE.MathUtils.damp(currentTimeOfDay, targetTimeOfDay, 14.0, dt);
      applyTimeOfDayLighting(currentTimeOfDay);
      needsMore = true;
    } else if (currentTimeOfDay !== targetTimeOfDay) {
      currentTimeOfDay = targetTimeOfDay;
      applyTimeOfDayLighting(currentTimeOfDay);
    }

    // 5. Open World WASD / Arrow / Q / E fly navigation (or smooth clamped indoor walk while inside a venue)
    if (activeVenueInterior !== null && keysDown.size > 0) {
      const fwd =
        (keysDown.has('KeyW') || keysDown.has('ArrowUp') ? 1 : 0) -
        (keysDown.has('KeyS') || keysDown.has('ArrowDown') ? 1 : 0);
      const strafe =
        (keysDown.has('KeyD') || keysDown.has('ArrowRight') ? 1 : 0) -
        (keysDown.has('KeyA') || keysDown.has('ArrowLeft') ? 1 : 0);
      const lift = (keysDown.has('KeyE') ? 1 : 0) - (keysDown.has('KeyQ') ? 1 : 0);
      if (fwd !== 0 || strafe !== 0 || lift !== 0) {
        camera.getWorldDirection(_intForward);
        _intForward.y = 0;
        if (_intForward.lengthSq() > 1e-6) _intForward.normalize();
        _intRight.crossVectors(_intForward, _intUp).normalize();
        const walkSpeed = 11.5 * dt;
        _intMove.set(0, 0, 0);
        _intMove.addScaledVector(_intForward, fwd * walkSpeed);
        _intMove.addScaledVector(_intRight, strafe * walkSpeed);
        _intMove.y += lift * walkSpeed * 0.72;
        camera.position.add(_intMove);
        controls.target.add(_intMove);
        controls.target.x = THREE.MathUtils.clamp(controls.target.x, -22, 22);
        controls.target.z = THREE.MathUtils.clamp(controls.target.z, -16, 16);
        controls.target.y = THREE.MathUtils.clamp(controls.target.y, 0.5, 10);
        camera.position.y = THREE.MathUtils.clamp(camera.position.y, 1.4, 22);
        camTransition = null;
        needsMore = true;
      }
    } else if (currentMode === 'world') {
      if (openWorldNavMode === 'walk' && camTransition === null) {
        if (openWorldCtrl.stepWalkNavigation(dt, camera, controls, keysDown)) {
          needsMore = true;
        }
      } else if (keysDown.size > 0) {
        if (openWorldCtrl.stepFlyNavigation(dt, camera, controls, keysDown)) {
          camTransition = null;
          needsMore = true;
        }
      }
    }

    animElapsed += dt;
    let hasAmbientHooks = false;

    if (activeVenueInterior !== null && activeInteriorStage) {
      activeInteriorStage.update(animElapsed);
      hasAmbientHooks = true;
    }

    for (const bp of activeBuiltPieces) {
      for (const layer of bp.explodeLayers) {
        layer.obj.position.y = layer.baseY + layer.lift * currentExplode;
      }
      for (const gate of bp.animatedGates) {
        gate.left.position.x = -gate.slideDistance * currentGateOpen;
        gate.right.position.x = gate.slideDistance * currentGateOpen;
      }
      if (bp.animatedHooks && bp.animatedHooks.length > 0) {
        hasAmbientHooks = true;
        for (const hook of bp.animatedHooks) {
          hook(animElapsed);
        }
      }
    }

    if (ameEnvGroup.visible && stageGroup.visible) {
      hasAmbientHooks = true;
      const posAttr = rainGeo.getAttribute('position') as THREE.BufferAttribute;
      const fallOffset = animElapsed * 24.0;
      for (let i = 0; i < rainStreakCount; i++) {
        const rx = rainSeeds[i * 4 + 0];
        const baseY = rainSeeds[i * 4 + 1];
        const rz = rainSeeds[i * 4 + 2];
        const len = rainSeeds[i * 4 + 3];
        const y = ((baseY - fallOffset) % 42 + 42) % 42;
        posAttr.setXYZ(i * 2, rx, y, rz);
        posAttr.setXYZ(i * 2 + 1, rx - 0.34, y + len, rz - 0.08);
      }
      posAttr.needsUpdate = true;
    }

    if (currentMode === 'world' && activeVenueInterior === null) {
      openWorldCtrl.stepAmbient(animElapsed, camera.position);
      hasAmbientHooks = true;
    }

    ambientPending = hasAmbientHooks;
    if (hasAmbientHooks && !isSoftwareGl) {
      needsMore = true;
    }

    return needsMore;
  }

  function requestRender(): void {
    if (disposed) return;
    if (ambientTimerId) {
      clearTimeout(ambientTimerId);
      ambientTimerId = 0;
    }
    if (renderBusy) {
      renderDirty = true;
      return;
    }
    renderBusy = true;
    frameId = requestAnimationFrame(() => {
      if (disposed) return;
      renderDirty = false;
      const now = performance.now();
      const dt = Math.min(0.05, Math.max(0.001, (now - lastFrameTime) / 1000));
      lastFrameTime = now;

      const animActive = stepAnimations(dt);
      const controlsMoved = controls.update();
      if (currentMode === 'world' && activeVenueInterior === null) {
        openWorldCtrl.stepShadows(camera.position);
      }
      renderer.render(scene, camera);

      const done = () => {
        renderBusy = false;
        if (disposed) return;
        if (renderDirty || animActive || (!isSoftwareGl && controlsMoved)) {
          requestRender();
        } else if (isSoftwareGl && ambientPending && !ambientTimerId) {
          ambientTimerId = window.setTimeout(() => {
            ambientTimerId = 0;
            if (!disposed) requestRender();
          }, 1800);
        }
      };

      if (isSoftwareGl) afterDraw(done);
      else done();
    });
  }

  function flushRenderNow(): void {
    if (disposed) return;
    if (isSoftwareGl && currentMode === 'world' && activeVenueInterior === null) {
      openWorldCtrl.stepShadows(camera.position, true);
    }
    requestRender();
  }

  controls.addEventListener('start', () => {
    camTransition = null;
  });
  controls.addEventListener('change', () => {
    requestRender();
  });

  function rebuildGhost(): void {
    while (ghostGroup.children.length > 0) {
      const c = ghostGroup.children[0];
      ghostGroup.remove(c);
      disposeObjectTree(c);
    }
    const built = buildAnyNarutoPiece(builderPieceId, palettes);
    built.root.traverse((obj) => {
      obj.userData.isStageProp = true;
      if (obj instanceof THREE.Mesh) {
        obj.material = ghostMat;
        obj.castShadow = false;
        obj.receiveShadow = false;
      } else if (obj instanceof THREE.LineSegments) {
        obj.visible = false;
      }
    });
    ghostGroup.add(built.root);
    ghostGroup.rotation.y = (builderRot * Math.PI) / 2;
    requestRender();
  }

  function collectActiveBuiltPieces(): void {
    const targetRoot =
      activeVenueInterior !== null
        ? venueInteriorGroup
        : currentMode === 'world'
          ? openWorldCtrl.assetsGroup
          : currentMode === 'inspector'
            ? inspectorGroup
            : dioramaGroup;
    callbacks.onStatsChange(countGeometryStats(targetRoot));
  }

  let activeInteriorStage: AmegakureInteriorStageHandle | null = null;
  let activeInteriorCameraPreset: InteriorCameraPresetId = 'cutaway';

  function disposeActiveInteriorStage(): void {
    if (activeInteriorStage) {
      scene.remove(activeInteriorStage.group);
      activeInteriorStage.dispose();
      activeInteriorStage = null;
    }
  }

  function clearVenueInteriorMeshes(): void {
    while (venueInteriorGroup.children.length > 0) {
      const c = venueInteriorGroup.children[0];
      venueInteriorGroup.remove(c);
      disposeObjectTree(c);
    }
    disposeActiveInteriorStage();
    venueInteriorBuiltPieces = [];
  }

  const _floorBox = new THREE.Box3();
  const _meshBox = new THREE.Box3();
  const _floorSize = new THREE.Vector3();
  const _floorCenter = new THREE.Vector3();

  function applyVenueCameraPreset(preset: InteriorCameraPresetId): void {
    if (!activeVenueInterior) return;
    activeInteriorCameraPreset = preset;
    const camSpec = activeVenueInterior.spec.cameraPresets?.[preset];
    let targetPos: THREE.Vector3;
    let targetLook: THREE.Vector3;

    if (camSpec) {
      targetPos = new THREE.Vector3(...camSpec.pos);
      targetLook = new THREE.Vector3(...camSpec.target);
    } else {
      const span = Math.max(_size.x * 1.28, _size.z * 1.62, 15.2);
      targetPos = new THREE.Vector3(
        _center.x + span * 0.44,
        _center.y + Math.max(6.4, _size.y * 1.06, span * 0.42),
        _center.z + Math.max(13.8, span * 1.04),
      );
      targetLook = new THREE.Vector3(_center.x, _center.y - 0.85, _center.z - 0.05);
    }

    if (isSoftwareGl) {
      camera.position.copy(targetPos);
      controls.target.copy(targetLook);
      controls.update();
      camTransition = null;
    } else {
      camTransition = { pos: targetPos, target: targetLook };
    }
  }

  function frameVenueInterior(preset: InteriorCameraPresetId = 'cutaway'): void {
    venueInteriorGroup.updateMatrixWorld(true);
    _box.setFromObject(venueInteriorGroup);
    if (_box.isEmpty()) return;
    _box.getSize(_size);
    _box.getCenter(_center);

    // Measure actual ground/plinth footprint (below y = 0.68) so overhanging rear eaves never skew dais alignment
    _floorBox.makeEmpty();
    venueInteriorGroup.traverse((obj) => {
      if (obj instanceof THREE.Mesh && obj.visible) {
        _meshBox.setFromObject(obj);
        if (!_meshBox.isEmpty() && _meshBox.max.y <= 0.68) {
          _floorBox.union(_meshBox);
        }
      }
    });
    if (_floorBox.isEmpty()) {
      _floorBox.copy(_box);
    }
    _floorBox.getSize(_floorSize);
    _floorBox.getCenter(_floorCenter);

    rebuildVenueDais(_floorSize.x, _floorSize.z);
    venueContactShadowMesh.scale.set(_floorSize.x + 5.4, 1, _floorSize.z + 5.4);
    venueInteriorPlinthGroup.position.set(_floorCenter.x, 0, _floorCenter.z);
    venueInteriorBackdropGroup.position.set(_floorCenter.x, -0.35, _floorCenter.z);

    venueInteriorWarmLight.position.set(_center.x + 1.15, Math.max(3.6, _size.y * 0.82), _center.z + 0.5);
    venueInteriorCoolFill.position.set(
      _center.x - _size.x * 0.34,
      Math.max(3.0, _size.y * 0.64),
      _center.z + _size.z * 0.32,
    );

    if (activeVenueInterior && !activeInteriorStage) {
      activeInteriorStage = buildAmegakureInteriorStage(
        activeVenueInterior.spec.id,
        _floorCenter,
        _floorSize,
        activeVenueInterior.spec.hotspots,
      );
      scene.add(activeInteriorStage.group);
    }

    applyVenueCameraPreset(preset);
  }

  function rebuildDiorama(pieces: PlacedPiece[], immediate = true): void {
    while (dioramaGroup.children.length > 0) {
      const c = dioramaGroup.children[0];
      dioramaGroup.remove(c);
      disposeObjectTree(c);
    }

    const nextBuilt: BuiltNarutoPiece[] = [];
    for (const p of pieces) {
      const built = buildAnyNarutoPiece(p.pieceId, palettes);
      const { x, z } = gridToWorld(p.gx, p.gz);
      built.root.position.set(x, 0, z);
      built.root.rotation.y = (p.rot * Math.PI) / 2;
      built.root.userData.placedUid = p.uid;
      built.root.traverse((child) => {
        child.userData.placedUid = p.uid;
      });
      dioramaGroup.add(built.root);
      nextBuilt.push(built);
    }
    dioramaBuiltPieces = nextBuilt;
    if (currentMode !== 'inspector') {
      activeBuiltPieces = dioramaBuiltPieces;
      stepAnimations(0.016);
      collectActiveBuiltPieces();
    }
    if (immediate) flushRenderNow();
    else requestRender();
  }

  function frameInspectorPiece(): void {
    _box.setFromObject(inspectorGroup);
    if (_box.isEmpty()) return;
    _box.getSize(_size);
    _box.getCenter(_center);

    const isCompactProp = _size.x < 3.6 && _size.y < 2.6 && _size.z < 3.6;

    // Position the 6'0" (1.83m) Unity character cleanly beside the front-left entrance corner
    const refX = _box.min.x - (isCompactProp ? 0.65 : 1.15);
    const refZ = Math.min(_box.max.z * 0.68, _box.max.z - 0.15);
    scaleRefGroup.position.set(refX, 0, refZ);
    scaleRefGroup.rotation.y = 0.52;
    scaleRefGroup.visible = currentMode === 'inspector' && scaleRefEnabled;

    const rawMaxDim = Math.max(_size.x, _size.y, _size.z);
    const maxDim = isCompactProp ? Math.max(rawMaxDim, 1.45) : Math.max(rawMaxDim, 5.4);
    const dist = isCompactProp
      ? Math.max(3.4, maxDim * 2.15)
      : _size.y > 32
        ? Math.max(12.0, maxDim * 2.28)
        : _size.y > 17
          ? Math.max(12.0, maxDim * 2.18)
          : Math.max(11.2, maxDim * 1.96);
    const targetPos = new THREE.Vector3(
      _center.x + dist * 0.56,
      _center.y + (isCompactProp ? Math.max(1.05, _size.y * 0.45) : Math.max(3.2, _size.y * 0.32)),
      _center.z + dist * 0.88,
    );
    const targetLook = new THREE.Vector3(
      _center.x - (isCompactProp ? 0.12 : 0.35),
      _center.y - (isCompactProp ? Math.max(0.18, _size.y * 0.1) : _size.y > 17 ? _size.y * 0.04 : Math.max(0.95, _size.y * 0.14)),
      _center.z,
    );

    // Adjust plinth radius cleanly beneath both the inspected piece and the 6ft scale reference
    const neededRadius = Math.max(
      Math.hypot(_size.x * 0.52, _size.z * 0.52) + (isCompactProp ? 0.75 : 1.4),
      Math.hypot(refX, refZ) + (isCompactProp ? 0.65 : 0.95),
      isCompactProp ? 1.85 : 4.6,
    );
    const plinthScale = THREE.MathUtils.clamp(neededRadius / 12.5, 0.16, 1.38);
    inspectorPlinth.scale.set(plinthScale, 1, plinthScale);

    if (isSoftwareGl) {
      camera.position.copy(targetPos);
      controls.target.copy(targetLook);
      controls.update();
      camTransition = null;
    } else {
      camTransition = { pos: targetPos, target: targetLook };
    }
    flushRenderNow();
  }

  function rebuildInspector(pieceId: NarutoPieceId, immediate = true): void {
    currentInspectorId = pieceId;
    while (inspectorGroup.children.length > 0) {
      const c = inspectorGroup.children[0];
      inspectorGroup.remove(c);
      disposeObjectTree(c);
    }

    const built = buildAnyNarutoPiece(pieceId, palettes);
    inspectorGroup.add(built.root);
    inspectorBuiltPieces = [built];
    if (currentMode === 'inspector') {
      activeBuiltPieces = inspectorBuiltPieces;
      stepAnimations(0.016);
      collectActiveBuiltPieces();
      frameInspectorPiece();
    } else if (immediate) {
      flushRenderNow();
    } else {
      requestRender();
    }
  }

  // Defer studio diorama/inspector builds until those modes are activated so Open World startup stays fast & lean
  let dioramaBuiltOnce = false;
  let inspectorBuiltOnce = false;
  let ghostBuiltOnce = false;

  // Pointer interaction for Builder mode (Place & Erase)
  let pointerDownPos = { x: 0, y: 0 };

  const updatePointer = (ev: PointerEvent) => {
    const rect = renderer.domElement.getBoundingClientRect();
    _pointer.x = ((ev.clientX - rect.left) / Math.max(1, rect.width)) * 2 - 1;
    _pointer.y = -((ev.clientY - rect.top) / Math.max(1, rect.height)) * 2 + 1;
  };

  const onPointerMove = (ev: PointerEvent) => {
    if (currentMode === 'world' && activeVenueInterior === null) {
      updatePointer(ev);
      _raycaster.setFromCamera(_pointer, camera);
      const res = openWorldCtrl.handlePointerMove(_raycaster, ev.buttons);
      renderer.domElement.style.cursor = openWorldCtrl.getHoveredVenue() ? 'pointer' : '';
      if (res.needsRender) requestRender();
      return;
    }
    if (activeVenueInterior !== null && activeInteriorStage && activeInteriorStage.hotspotHitTargets.length > 0) {
      updatePointer(ev);
      _raycaster.setFromCamera(_pointer, camera);
      const hits = _raycaster.intersectObjects(activeInteriorStage.hotspotHitTargets, false);
      renderer.domElement.style.cursor = hits.length > 0 ? 'pointer' : '';
      return;
    }
    renderer.domElement.style.cursor = '';
    if (activeVenueInterior !== null || currentMode !== 'builder') return;
    updatePointer(ev);
    _raycaster.setFromCamera(_pointer, camera);

    if (builderTool === 'place') {
      const hits = _raycaster.intersectObject(raycastPlane, false);
      if (hits.length > 0) {
        const pt = hits[0].point;
        const cell = worldToGrid(pt.x, pt.z);
        const clampedGx = THREE.MathUtils.clamp(cell.gx, -5, 5);
        const clampedGz = THREE.MathUtils.clamp(cell.gz, -5, 5);
        if (!hoveredCell || hoveredCell.gx !== clampedGx || hoveredCell.gz !== clampedGz) {
          hoveredCell = { gx: clampedGx, gz: clampedGz };
          const w = gridToWorld(clampedGx, clampedGz);
          ghostGroup.position.set(w.x, 0.02, w.z);
          ghostGroup.visible = true;
          requestRender();
        }
      } else if (ghostGroup.visible) {
        ghostGroup.visible = false;
        hoveredCell = null;
        requestRender();
      }
    } else if (ghostGroup.visible) {
      ghostGroup.visible = false;
      requestRender();
    }
  };

  const onPointerDown = (ev: PointerEvent) => {
    pointerDownPos = { x: ev.clientX, y: ev.clientY };
    if (currentMode === 'world' && activeVenueInterior === null) {
      updatePointer(ev);
      _raycaster.setFromCamera(_pointer, camera);
      const res = openWorldCtrl.handlePointerDown(_raycaster, ev.button);
      if (res.needsRender) flushRenderNow();
    }
  };

  const onPointerUp = (ev: PointerEvent) => {
    const dist = Math.hypot(ev.clientX - pointerDownPos.x, ev.clientY - pointerDownPos.y);
    if (currentMode === 'world' && activeVenueInterior === null) {
      updatePointer(ev);
      _raycaster.setFromCamera(_pointer, camera);
      const res = openWorldCtrl.handlePointerUp(_raycaster, ev.button, dist);
      if (res.needsRender) flushRenderNow();
      return;
    }
    if (activeVenueInterior !== null) {
      if (ev.button === 0 && dist <= 6 && activeInteriorStage && activeInteriorStage.hotspotHitTargets.length > 0) {
        updatePointer(ev);
        _raycaster.setFromCamera(_pointer, camera);
        const hits = _raycaster.intersectObjects(activeInteriorStage.hotspotHitTargets, false);
        const hotspotId = hits[0]?.object.userData?.interiorHotspotId;
        if (typeof hotspotId === 'string') {
          callbacks.onInteriorHotspotClick?.(hotspotId);
        }
      }
      return;
    }
    if (currentMode !== 'builder' || ev.button !== 0) return;
    if (dist > 6) return; // Ignore orbit drags

    updatePointer(ev);
    _raycaster.setFromCamera(_pointer, camera);

    if (builderTool === 'place') {
      const hits = _raycaster.intersectObject(raycastPlane, false);
      if (hits.length > 0) {
        const cell = worldToGrid(hits[0].point.x, hits[0].point.z);
        const gx = THREE.MathUtils.clamp(cell.gx, -5, 5);
        const gz = THREE.MathUtils.clamp(cell.gz, -5, 5);
        callbacks.onBuilderPlace(builderPieceId, gx, gz, builderRot);
      }
    } else {
      const hits = _raycaster.intersectObjects(dioramaGroup.children, true);
      for (const hit of hits) {
        const uid = hit.object.userData?.placedUid;
        if (typeof uid === 'string') {
          callbacks.onBuilderErase(uid);
          break;
        }
      }
    }
  };

  const onWindowKeyDown = (ev: KeyboardEvent) => {
    if (
      ev.target instanceof HTMLInputElement ||
      ev.target instanceof HTMLTextAreaElement ||
      ev.target instanceof HTMLSelectElement
    ) {
      return;
    }
    keysDown.add(ev.code);
    if (currentMode === 'world' || activeVenueInterior !== null) {
      requestRender();
    }
  };
  const onWindowKeyUp = (ev: KeyboardEvent) => {
    keysDown.delete(ev.code);
  };
  const onWindowBlur = () => {
    keysDown.clear();
  };

  const onPointerLeave = () => {
    renderer.domElement.style.cursor = '';
    if (currentMode === 'world' && activeVenueInterior === null && openWorldCtrl.clearHoverOverlays()) {
      requestRender();
    }
  };

  renderer.domElement.addEventListener('pointermove', onPointerMove);
  renderer.domElement.addEventListener('pointerdown', onPointerDown);
  renderer.domElement.addEventListener('pointerup', onPointerUp);
  renderer.domElement.addEventListener('pointerleave', onPointerLeave);
  window.addEventListener('keydown', onWindowKeyDown);
  window.addEventListener('keyup', onWindowKeyUp);
  window.addEventListener('blur', onWindowBlur);

  const onContextLost = (e: Event) => {
    e.preventDefault();
    callbacks.onContextLost(true);
  };
  const onContextRestored = () => {
    callbacks.onContextLost(false);
    requestRender();
  };
  renderer.domElement.addEventListener('webglcontextlost', onContextLost);
  renderer.domElement.addEventListener('webglcontextrestored', onContextRestored);

  const resizeObserver = new ResizeObserver(() => {
    if (disposed) return;
    const w = container.clientWidth || 1280;
    const h = Math.max(1, container.clientHeight || 720);
    if (w === lastWidth && h === lastHeight) return;
    lastWidth = w;
    lastHeight = h;
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
    openWorldCtrl.updateCameraFrustum();
    renderer.setSize(w, h);
    requestRender();
  });
  resizeObserver.observe(container);

  if (!isSoftwareGl) {
    renderer.compile(scene, camera);
  }
  requestRender();

  function applyTimeOfDayLighting(t: number): void {
    const lit = evaluateTimeOfDayLighting(currentVillage, currentInkStyle, t);
    const inVenueInterior = activeVenueInterior !== null;

    const bgToneScale = inVenueInterior && currentInkStyle !== 'mangaBW' ? 0.78 : 1.0;
    sceneBgColor.setRGB(
      lit.bg.r * bgToneScale,
      lit.bg.g * bgToneScale,
      lit.bg.b * Math.min(1, bgToneScale + 0.04),
      THREE.SRGBColorSpace,
    );
    sceneFog.color.setRGB(
      lit.fog.r * bgToneScale,
      lit.fog.g * bgToneScale,
      lit.fog.b * Math.min(1, bgToneScale + 0.04),
      THREE.SRGBColorSpace,
    );
    sceneFog.density = inVenueInterior
      ? Math.max(lit.fogDensity * 0.55, 0.0085)
      : currentMode === 'world'
        ? currentVillage === 'hiddenRain'
          ? lit.fogDensity * 0.19
          : lit.fogDensity * 0.16
        : lit.fogDensity;
    openWorldCtrl.syncMistAtmosphere(
      lit.fog,
      {
        r: Math.min(1, lit.fog.r * 1.12 + 0.04),
        g: Math.min(1, lit.fog.g * 1.14 + 0.05),
        b: Math.min(1, lit.fog.b * 1.12 + 0.05),
      },
      currentVillage === 'hiddenRain' && currentInkStyle !== 'mangaBW' ? 0.72 : 0.0,
    );
    openWorldCtrl.syncAmegakureSky(lit.ameDuskBlend, lit.rainColor, lit.ameSkyTint);
    scene.environmentIntensity = inVenueInterior
      ? Math.min(lit.environmentIntensity, 0.58)
      : lit.environmentIntensity;

    keyLight.color.setRGB(lit.keyColor.r, lit.keyColor.g, lit.keyColor.b, THREE.SRGBColorSpace);
    keyLight.intensity = inVenueInterior ? Math.max(lit.keyIntensity * 1.12, 1.52) : lit.keyIntensity;
    keyLight.position.set(lit.keyPosition.x, lit.keyPosition.y, lit.keyPosition.z);
    keyLight.shadow.radius = lit.shadowRadius;
    keyLight.target.updateMatrixWorld();

    _sunDir.set(-lit.keyPosition.x, -lit.keyPosition.y, -lit.keyPosition.z).normalize();
    openWorldCtrl.syncSunlight(_sunDir, lit.keyColor, lit.keyIntensity, lit.shadowRadius);

    hemiLight.color.setRGB(lit.hemiSky.r, lit.hemiSky.g, lit.hemiSky.b, THREE.SRGBColorSpace);
    hemiLight.groundColor.setRGB(
      lit.hemiGround.r,
      lit.hemiGround.g,
      lit.hemiGround.b,
      THREE.SRGBColorSpace,
    );
    hemiLight.intensity = inVenueInterior ? Math.min(lit.hemiIntensity, 0.52) : lit.hemiIntensity;

    rimLight.color.setRGB(lit.rimColor.r, lit.rimColor.g, lit.rimColor.b, THREE.SRGBColorSpace);
    rimLight.intensity = inVenueInterior ? Math.max(lit.rimIntensity, 0.85) : lit.rimIntensity;
    rimLight.position.set(lit.rimPosition.x, lit.rimPosition.y, lit.rimPosition.z);

    if (inVenueInterior && activeVenueInterior) {
      const nightFactor = THREE.MathUtils.clamp((t - 0.35) / 0.65, 0, 1);
      const vid = activeVenueInterior.spec.id;
      const prof =
        AME_INTERIOR_LIGHTING_PROFILES[
          (vid in AME_INTERIOR_LIGHTING_PROFILES ? vid : 'pain-citadel-sanctum') as AmeInteriorThemeId
        ];
      venueInteriorWarmLight.color.setHex(prof.warmColor);
      venueInteriorWarmLight.intensity = THREE.MathUtils.lerp(
        prof.warmIntensityDay,
        prof.warmIntensityNight,
        nightFactor,
      );
      venueInteriorCoolFill.color.setHex(prof.coolColor);
      venueInteriorCoolFill.intensity = THREE.MathUtils.lerp(
        prof.coolIntensityDay,
        prof.coolIntensityNight,
        nightFactor,
      );
      activeInteriorStage?.setAtmosphere(nightFactor, lit.ameDuskBlend);
    } else {
      venueInteriorWarmLight.intensity = 0;
      venueInteriorCoolFill.intensity = 0;
    }

    lakeMat.color.setRGB(
      lit.waterColor.r,
      lit.waterColor.g,
      lit.waterColor.b,
      THREE.SRGBColorSpace,
    );
    openWorldCtrl.setWaterColor(
      Math.min(1, lit.waterColor.r * 1.35 + 0.06),
      Math.min(1, lit.waterColor.g * 1.35 + 0.08),
      Math.min(1, lit.waterColor.b * 1.35 + 0.08),
    );
    renderer.toneMappingExposure = lit.exposure;

    // Celestial sun / shinobi moon orb
    celestialGroup.visible = currentInkStyle !== 'mangaBW' && currentVillage !== 'hiddenRain';
    celestialGroup.position.set(
      lit.celestialPosition.x,
      lit.celestialPosition.y,
      lit.celestialPosition.z,
    );
    celestialGroup.scale.setScalar(lit.celestialScale);
    celestialCoreMat.color.setRGB(
      lit.celestialColor.r,
      lit.celestialColor.g,
      lit.celestialColor.b,
      THREE.SRGBColorSpace,
    );
    celestialCoreMat.opacity = lit.celestialOpacity;
    celestialHaloMat.color.setRGB(
      lit.celestialHaloColor.r,
      lit.celestialHaloColor.g,
      lit.celestialHaloColor.b,
      THREE.SRGBColorSpace,
    );
    celestialHaloMat.opacity = lit.celestialOpacity * 0.65;

    // Hidden Rain storm sky dome, mist veils & rainfall lighting tint
    rainMat.color.setRGB(lit.rainColor.r, lit.rainColor.g, lit.rainColor.b, THREE.SRGBColorSpace);
    rainMat.opacity = currentInkStyle === 'mangaBW' ? 0.38 : 0.44;
    ameSkyDome.visible = currentInkStyle !== 'mangaBW';
    const nextAmeSkyTex = lit.ameDuskBlend > 0.5 ? ameSkyDuskTex : ameSkyDayTex;
    if (ameSkyMat.map !== nextAmeSkyTex) {
      ameSkyMat.map = nextAmeSkyTex;
      ameSkyMat.needsUpdate = true;
    }
    ameSkyMat.color.setRGB(
      lit.ameSkyTint.r,
      lit.ameSkyTint.g,
      lit.ameSkyTint.b,
      THREE.SRGBColorSpace,
    );
    ameMistMat.color.setRGB(
      lit.ameMistColor.r,
      lit.ameMistColor.g,
      lit.ameMistColor.b,
      THREE.SRGBColorSpace,
    );
    ameMistMat.opacity = lit.ameMistOpacity;

    // Smoothly ignite village lanterns & windows as Sunset transitions to Shinobi Night
    for (let i = 0; i < emissiveMaterials.length; i++) {
      const entry = emissiveMaterials[i];
      entry.mat.emissiveIntensity = entry.baseIntensity * (1 + lit.emissiveNightBoost);
    }
    openWorldCtrl.syncEmissiveBoost(lit.emissiveNightBoost);
  }

  function applyBackdropAndEnv(): void {
    kumoEnvGroup.visible =
      currentVillage !== 'hiddenMist' &&
      currentVillage !== 'hiddenStone' &&
      currentVillage !== 'hiddenSand' &&
      currentVillage !== 'hiddenRain' &&
      currentVillage !== 'hiddenLeaf' &&
      currentVillage !== 'shinobiWilds' &&
      currentVillage !== 'shinobiArsenal';
    kiriEnvGroup.visible = currentVillage === 'hiddenMist';
    iwaEnvGroup.visible = currentVillage === 'hiddenStone';
    sunaEnvGroup.visible = currentVillage === 'hiddenSand';
    ameEnvGroup.visible = currentVillage === 'hiddenRain';
    konohaEnvGroup.visible =
      currentVillage === 'hiddenLeaf' ||
      currentVillage === 'shinobiWilds' ||
      currentVillage === 'shinobiArsenal';
    plinthDisk.material =
      currentVillage === 'hiddenRain' ? palettes.ame.wetCobble : palettes.kumo.plazaStone;
    lakeMat.roughness = currentVillage === 'hiddenRain' ? 0.16 : 0.32;
    lakeMat.metalness = currentVillage === 'hiddenRain' ? 0.24 : 0.14;
    applyTimeOfDayLighting(currentTimeOfDay);
    dioramaGroup.name =
      currentVillage === 'shinobiArsenal'
        ? 'ShinobiArsenal_And_Interiors_Level'
        : currentVillage === 'shinobiWilds'
          ? 'ShinobiWilds_Modular_Level'
          : currentVillage === 'hiddenLeaf'
            ? 'HiddenLeaf_Modular_Level'
            : currentVillage === 'hiddenRain'
              ? 'HiddenRain_Modular_Level'
              : currentVillage === 'hiddenSand'
                ? 'HiddenSand_Modular_Level'
                : currentVillage === 'hiddenStone'
                  ? 'HiddenStone_Modular_Level'
                  : currentVillage === 'hiddenMist'
                    ? 'HiddenMist_Modular_Level'
                    : 'HiddenCloud_Modular_Level';
  }

  return {
    setVillage(village: VillageId) {
      currentVillage = village;
      applyBackdropAndEnv();
      flushRenderNow();
    },

    setMode(mode: StudioMode) {
      activeVenueInterior = null;
      savedWorldCamera = null;
      clearVenueInteriorMeshes();
      venueInteriorGroup.visible = false;
      venueInteriorPlinthGroup.visible = false;
      venueInteriorBackdropGroup.visible = false;
      renderer.domElement.style.cursor = '';

      currentMode = mode;
      const isInsp = mode === 'inspector';
      const isBuild = mode === 'builder';
      const isWorld = mode === 'world';

      dioramaGroup.visible = !isInsp && !isWorld;
      stageGroup.visible = !isInsp && !isWorld;
      inspectorGroup.visible = isInsp;
      inspectorPlinth.visible = isInsp;
      scaleRefGroup.visible = isInsp && scaleRefEnabled;
      ghostGroup.visible = false;
      openWorldCtrl.setActive(isWorld);

      (gridHelper.material as THREE.Material).opacity = isBuild ? 0.55 : 0.16;

      // Expand camera frustum, zoom range, shadows, and fog clarity for massive 2x Open World maps
      const isWalkNow = isWorld && openWorldNavMode === 'walk';
      const targetNear = isWalkNow ? 0.24 : isWorld ? 0.38 : isInsp ? 0.15 : 0.45;
      const targetFar = isWorld ? 2800 : 460;
      if (Math.abs(camera.near - targetNear) > 1e-4 || Math.abs(camera.far - targetFar) > 1e-2) {
        camera.near = targetNear;
        camera.far = targetFar;
        camera.updateProjectionMatrix();
        openWorldCtrl.updateCameraFrustum();
      }
      if (isWalkNow) {
        controls.minDistance = 0.36;
        controls.maxDistance = 0.44;
        controls.minPolarAngle = Math.PI * 0.08;
        controls.maxPolarAngle = Math.PI * 0.93;
        controls.enablePan = false;
        controls.enableZoom = false;
        controls.rotateSpeed = -0.55;
      } else {
        controls.maxDistance = isWorld ? 950 : 165;
        controls.minDistance = isWorld ? 4.5 : 4.5;
        controls.minPolarAngle = 0.04;
        controls.maxPolarAngle = isWorld ? Math.PI * 0.62 : Math.PI * 0.485;
        controls.enablePan = true;
        controls.enableZoom = true;
        controls.rotateSpeed = 1.0;
      }

      const useCsmNow = isWorld && openWorldCtrl.isCsmActive();
      keyLight.visible = !useCsmNow;
      keyLight.castShadow = !isSoftwareGl && !useCsmNow;

      const shadowSpan = isWorld ? 220 : 54;
      keyLight.shadow.camera.left = -shadowSpan;
      keyLight.shadow.camera.right = shadowSpan;
      keyLight.shadow.camera.top = shadowSpan;
      keyLight.shadow.camera.bottom = -shadowSpan;
      keyLight.shadow.camera.far = isWorld ? 560 : 210;
      keyLight.shadow.camera.updateProjectionMatrix();

      updateOrbitMouseButtons();
      applyTimeOfDayLighting(currentTimeOfDay);

      if (isWorld) {
        activeBuiltPieces = [];
        const heroView = HIDDEN_RAIN_VIEWPOINTS[0];
        const worldPos =
          currentVillage === 'hiddenRain' && heroView
            ? new THREE.Vector3(...heroView.cameraPos)
            : new THREE.Vector3(76, 56, -28);
        const worldTarget =
          currentVillage === 'hiddenRain' && heroView
            ? new THREE.Vector3(...heroView.cameraTarget)
            : new THREE.Vector3(0, 28, -138);
        if (isSoftwareGl) {
          camera.position.copy(worldPos);
          controls.target.copy(worldTarget);
          controls.update();
          camTransition = null;
        } else {
          camTransition = { pos: worldPos, target: worldTarget };
        }
        collectActiveBuiltPieces();
        flushRenderNow();
      } else if (isInsp) {
        inspectorBuiltOnce = true;
        activeBuiltPieces = inspectorBuiltPieces;
        rebuildInspector(currentInspectorId);
      } else {
        if (!dioramaBuiltOnce) {
          dioramaBuiltOnce = true;
          rebuildDiorama(initialPieces, false);
        }
        if (isBuild && !ghostBuiltOnce) {
          ghostBuiltOnce = true;
          rebuildGhost();
        }
        activeBuiltPieces = dioramaBuiltPieces;
        stepAnimations(0.016);
        const preset = getCameraPresetsForVillage(currentVillage)[0];
        if (isSoftwareGl) {
          camera.position.set(...preset.position);
          controls.target.set(...preset.target);
          controls.update();
          camTransition = null;
        } else {
          camTransition = {
            pos: new THREE.Vector3(...preset.position),
            target: new THREE.Vector3(...preset.target),
          };
        }
        collectActiveBuiltPieces();
        flushRenderNow();
      }
    },

    setPlacedPieces(pieces: PlacedPiece[]) {
      dioramaBuiltOnce = true;
      rebuildDiorama(pieces);
    },

    setInspectorPiece(pieceId: NarutoPieceId) {
      inspectorBuiltOnce = true;
      rebuildInspector(pieceId);
    },

    setBuilderSelection(tool: BuilderTool, pieceId: NarutoPieceId, rot: 0 | 1 | 2 | 3) {
      const pieceChanged = pieceId !== builderPieceId;
      builderTool = tool;
      builderPieceId = pieceId;
      builderRot = rot;
      if (pieceChanged) {
        rebuildGhost();
      } else {
        ghostGroup.rotation.y = (builderRot * Math.PI) / 2;
        if (tool === 'erase') ghostGroup.visible = false;
        requestRender();
      }
    },

    setInkStyle(style: InkStyleId) {
      currentInkStyle = style;
      palettes.setStyle(style);
      captureBaseEmissives();
      applyBackdropAndEnv();
      flushRenderNow();
    },

    setTimeOfDay(value: number, immediate = false) {
      targetTimeOfDay = THREE.MathUtils.clamp(value, 0, 1);
      if (immediate || isSoftwareGl) {
        currentTimeOfDay = targetTimeOfDay;
        applyTimeOfDayLighting(currentTimeOfDay);
      }
      flushRenderNow();
    },

    setOutlinesEnabled(enabled: boolean) {
      palettes.setOutlinesVisible(enabled);
      flushRenderNow();
    },

    setScaleRefVisible(visible: boolean) {
      scaleRefEnabled = visible;
      scaleRefGroup.visible = currentMode === 'inspector' && scaleRefEnabled;
      flushRenderNow();
    },

    setGatesOpen(open: boolean) {
      targetGateOpen = open ? 1 : 0;
      if (isSoftwareGl) {
        currentGateOpen = targetGateOpen;
        stepAnimations(0.016);
      }
      flushRenderNow();
    },

    setExplodeAmount(amount: number) {
      targetExplode = THREE.MathUtils.clamp(amount, 0, 1);
      if (isSoftwareGl) {
        currentExplode = targetExplode;
        stepAnimations(0.016);
      }
      flushRenderNow();
    },

    setCameraPreset(presetId: CameraPresetId) {
      const presets = getCameraPresetsForVillage(currentVillage);
      const preset = presets.find((p) => p.id === presetId) ?? presets[0];
      if (isSoftwareGl) {
        camera.position.set(...preset.position);
        controls.target.set(...preset.target);
        controls.update();
        camTransition = null;
      } else {
        camTransition = {
          pos: new THREE.Vector3(...preset.position),
          target: new THREE.Vector3(...preset.target),
        };
      }
      flushRenderNow();
    },

    syncOpenWorldTerrain(terrain: OpenWorldTerrain) {
      openWorldCtrl.syncTerrain(terrain);
      flushRenderNow();
    },

    syncOpenWorldAssets(assets: WorldPlacedAsset[]) {
      openWorldCtrl.syncAssets(assets);
      if (currentMode === 'world') {
        collectActiveBuiltPieces();
      }
      flushRenderNow();
    },

    syncOpenWorldDistricts(districts: WorldDistrictMarker[]) {
      openWorldCtrl.syncDistricts(districts);
      flushRenderNow();
    },

    setOpenWorldToolConfig(config: OpenWorldToolConfig) {
      activeWorldTool = config.tool;
      openWorldCtrl.setToolConfig(config);
      updateOrbitMouseButtons();
      requestRender();
    },

    setOpenWorldShadowConfig(config: OpenWorldShadowConfig) {
      openWorldCtrl.setShadowConfig(config);
      const useCsmNow = currentMode === 'world' && openWorldCtrl.isCsmActive();
      keyLight.visible = !useCsmNow;
      keyLight.castShadow = !isSoftwareGl && !useCsmNow;
      flushRenderNow();
    },

    teleportOpenWorldCamera(x: number, z: number) {
      const dest = openWorldCtrl.teleportTo(x, z, camera, controls);
      if (isSoftwareGl) {
        camera.position.copy(dest.pos);
        controls.target.copy(dest.target);
        controls.update();
        camTransition = null;
      } else {
        camTransition = dest;
      }
      flushRenderNow();
    },

    setOpenWorldCameraView(pos: [number, number, number], target: [number, number, number]) {
      const destPos = new THREE.Vector3(...pos);
      const destTarget = new THREE.Vector3(...target);
      if (isSoftwareGl) {
        camera.position.copy(destPos);
        controls.target.copy(destTarget);
        controls.update();
        camTransition = null;
      } else {
        camTransition = { pos: destPos, target: destTarget };
      }
      flushRenderNow();
    },

    setOpenWorldNavigationMode(navMode: OpenWorldNavigationMode, spawnPresetId?: string) {
      openWorldNavMode = navMode;
      const isWalkNow = currentMode === 'world' && activeVenueInterior === null && navMode === 'walk';
      const targetNear = isWalkNow ? 0.24 : currentMode === 'world' ? 0.38 : 0.45;
      const targetFar = currentMode === 'world' ? 2800 : 460;
      if (Math.abs(camera.near - targetNear) > 1e-4 || Math.abs(camera.far - targetFar) > 1e-2) {
        camera.near = targetNear;
        camera.far = targetFar;
        camera.updateProjectionMatrix();
        openWorldCtrl.updateCameraFrustum();
      }

      if (isWalkNow) {
        camera.getWorldDirection(_sunDir);
        const dest = spawnPresetId
          ? openWorldCtrl.getWalkPresetPose(spawnPresetId)
          : openWorldCtrl.getWalkDropPose(camera.position.x, camera.position.z, _sunDir);
        controls.minDistance = 0.36;
        controls.maxDistance = 0.44;
        controls.minPolarAngle = Math.PI * 0.08;
        controls.maxPolarAngle = Math.PI * 0.93;
        controls.enablePan = false;
        controls.enableZoom = false;
        controls.rotateSpeed = -0.55;
        camera.position.copy(dest.pos);
        controls.target.copy(dest.target);
        controls.update();
        camTransition = null;
      } else if (currentMode === 'world' && activeVenueInterior === null) {
        controls.minDistance = 4.5;
        controls.maxDistance = 950;
        controls.minPolarAngle = 0.04;
        controls.maxPolarAngle = Math.PI * 0.62;
        controls.enablePan = true;
        controls.enableZoom = true;
        controls.rotateSpeed = 1.0;
        // Lift gently back into comfortable aerial framing when leaving Walk Mode
        if (camera.position.distanceTo(controls.target) < 2.0) {
          camera.getWorldDirection(_sunDir);
          const hx = _sunDir.x;
          const hz = _sunDir.z;
          const hLen = Math.hypot(hx, hz) || 1;
          const nx = hx / hLen;
          const nz = hz / hLen;
          const destTarget = new THREE.Vector3(
            camera.position.x + nx * 24,
            Math.max(4, camera.position.y + 4),
            camera.position.z + nz * 24,
          );
          const destPos = new THREE.Vector3(
            camera.position.x - nx * 16,
            camera.position.y + 15,
            camera.position.z - nz * 16,
          );
          if (isSoftwareGl) {
            camera.position.copy(destPos);
            controls.target.copy(destTarget);
            controls.update();
            camTransition = null;
          } else {
            camTransition = { pos: destPos, target: destTarget };
          }
        }
      }
      flushRenderNow();
    },

    jumpToWalkSpot(presetId: string) {
      openWorldNavMode = 'walk';
      if (currentMode === 'world' && activeVenueInterior === null) {
        const dest = openWorldCtrl.getWalkPresetPose(presetId);
        camera.near = 0.24;
        camera.far = 2800;
        camera.updateProjectionMatrix();
        openWorldCtrl.updateCameraFrustum();
        controls.minDistance = 0.36;
        controls.maxDistance = 0.44;
        controls.minPolarAngle = Math.PI * 0.08;
        controls.maxPolarAngle = Math.PI * 0.93;
        controls.enablePan = false;
        controls.enableZoom = false;
        controls.rotateSpeed = -0.55;
        camera.position.copy(dest.pos);
        controls.target.copy(dest.target);
        controls.update();
        camTransition = null;
      }
      flushRenderNow();
    },

    enterVenueInterior(venue: AmegakureResolvedVenue) {
      if (activeVenueInterior === null && currentMode === 'world') {
        savedWorldCamera = {
          pos: camera.position.clone(),
          target: controls.target.clone(),
        };
      }
      activeVenueInterior = venue;
      renderer.domElement.style.cursor = '';

      openWorldCtrl.setActive(false);
      dioramaGroup.visible = false;
      stageGroup.visible = false;
      inspectorGroup.visible = false;
      inspectorPlinth.visible = false;
      scaleRefGroup.visible = false;
      ghostGroup.visible = false;
      venueInteriorGroup.visible = true;
      venueInteriorPlinthGroup.visible = true;
      venueInteriorBackdropGroup.visible = false;

      clearVenueInteriorMeshes();
      if (venue.spec.encloseShell) {
        const k = palettes.kiri;
        const enc = venue.spec.encloseShell;
        const enclose = buildVillageCutawayShell(palettes, {
          w: enc.w,
          d: enc.d,
          wallH: enc.wallH,
          plinthMat: k.concreteDark,
          floorMat: enc.style === 'teal' ? k.stonePath : k.woodTimber,
          wallMat: k.concreteTower,
          wainscotMat: k.steelDark,
          pillarMat: k.steelDark,
          crownMat: enc.style === 'teal' ? k.norenTeal : k.indigoRoof,
          accentMat: enc.style === 'teal' ? k.indigoRoof : k.plumRoof,
          bracketMat: k.steelTrim,
        });
        enclose.name = 'Kirigakure_Venue_Enclosure_Shell';
        enclose.position.y = -0.015;
        venueInteriorGroup.add(enclose);
      }
      const nextBuilt: BuiltNarutoPiece[] = [];
      for (const mod of venue.spec.modules) {
        const built = buildAnyNarutoPiece(mod.pieceId, palettes);
        built.root.position.set(mod.x, mod.y, mod.z);
        built.root.rotation.y = (mod.rotDeg * Math.PI) / 180;
        built.root.scale.setScalar(mod.scale || 1);
        built.root.userData.venueModuleLabel = mod.label;
        venueInteriorGroup.add(built.root);
        nextBuilt.push(built);
      }
      venueInteriorBuiltPieces = nextBuilt;
      activeBuiltPieces = venueInteriorBuiltPieces;

      camera.near = 0.14;
      camera.far = 260;
      camera.updateProjectionMatrix();
      controls.minDistance = 2.4;
      controls.maxDistance = 48;
      controls.minPolarAngle = 0;
      controls.maxPolarAngle = Math.PI * 0.485;
      controls.enablePan = true;
      controls.enableZoom = true;
      controls.rotateSpeed = 1.0;

      keyLight.visible = true;
      keyLight.castShadow = !isSoftwareGl;
      keyLight.shadow.camera.left = -22;
      keyLight.shadow.camera.right = 22;
      keyLight.shadow.camera.top = 22;
      keyLight.shadow.camera.bottom = -22;
      keyLight.shadow.camera.far = 110;
      keyLight.shadow.camera.updateProjectionMatrix();

      updateOrbitMouseButtons();
      frameVenueInterior('cutaway');
      applyTimeOfDayLighting(currentTimeOfDay);
      stepAnimations(0.016);
      collectActiveBuiltPieces();
      flushRenderNow();
    },

    exitVenueInterior() {
      if (activeVenueInterior === null) return;
      activeVenueInterior = null;
      clearVenueInteriorMeshes();
      venueInteriorGroup.visible = false;
      venueInteriorPlinthGroup.visible = false;
      venueInteriorBackdropGroup.visible = false;
      renderer.domElement.style.cursor = '';

      const isWorld = currentMode === 'world';
      openWorldCtrl.setActive(isWorld);
      dioramaGroup.visible = !isWorld && currentMode !== 'inspector';
      stageGroup.visible = !isWorld && currentMode !== 'inspector';

      const isWalkNow = isWorld && openWorldNavMode === 'walk';
      const targetNear = isWalkNow ? 0.24 : isWorld ? 0.38 : 0.45;
      const targetFar = isWorld ? 2800 : 460;
      camera.near = targetNear;
      camera.far = targetFar;
      camera.updateProjectionMatrix();
      openWorldCtrl.updateCameraFrustum();

      if (isWalkNow) {
        controls.minDistance = 0.36;
        controls.maxDistance = 0.44;
        controls.minPolarAngle = Math.PI * 0.08;
        controls.maxPolarAngle = Math.PI * 0.93;
        controls.enablePan = false;
        controls.enableZoom = false;
        controls.rotateSpeed = -0.55;
      } else {
        controls.minDistance = isWorld ? 4.5 : 4.5;
        controls.maxDistance = isWorld ? 950 : 165;
        controls.minPolarAngle = 0.04;
        controls.maxPolarAngle = isWorld ? Math.PI * 0.62 : Math.PI * 0.485;
        controls.enablePan = true;
        controls.enableZoom = true;
        controls.rotateSpeed = 1.0;
      }

      const useCsmNow = isWorld && openWorldCtrl.isCsmActive();
      keyLight.visible = !useCsmNow;
      keyLight.castShadow = !isSoftwareGl && !useCsmNow;
      const shadowSpan = isWorld ? 220 : 54;
      keyLight.shadow.camera.left = -shadowSpan;
      keyLight.shadow.camera.right = shadowSpan;
      keyLight.shadow.camera.top = shadowSpan;
      keyLight.shadow.camera.bottom = -shadowSpan;
      keyLight.shadow.camera.far = isWorld ? 560 : 210;
      keyLight.shadow.camera.updateProjectionMatrix();

      activeBuiltPieces = isWorld ? [] : dioramaBuiltPieces;
      updateOrbitMouseButtons();
      applyTimeOfDayLighting(currentTimeOfDay);

      if (savedWorldCamera) {
        const dest = savedWorldCamera;
        savedWorldCamera = null;
        if (isSoftwareGl) {
          camera.position.copy(dest.pos);
          controls.target.copy(dest.target);
          controls.update();
          camTransition = null;
        } else {
          camTransition = dest;
        }
      }
      collectActiveBuiltPieces();
      flushRenderNow();
    },

    recenterVenueCamera() {
      if (activeVenueInterior === null) return;
      applyVenueCameraPreset(activeInteriorCameraPreset);
      flushRenderNow();
    },

    setVenueInteriorCameraPreset(preset: InteriorCameraPresetId) {
      if (activeVenueInterior === null) return;
      applyVenueCameraPreset(preset);
      flushRenderNow();
    },

    focusVenueInteriorView(
      pos: [number, number, number],
      target: [number, number, number],
    ) {
      if (activeVenueInterior === null) return;
      const targetPos = new THREE.Vector3(...pos);
      const targetLook = new THREE.Vector3(...target);
      if (isSoftwareGl) {
        camera.position.copy(targetPos);
        controls.target.copy(targetLook);
        controls.update();
        camTransition = null;
      } else {
        camTransition = { pos: targetPos, target: targetLook };
      }
      flushRenderNow();
    },

    setActiveInteriorHotspot(hotspotId: string | null) {
      activeInteriorStage?.setActiveHotspot(hotspotId);
      flushRenderNow();
    },

    getActiveVenueInteriorId() {
      return activeVenueInterior?.spec.id ?? null;
    },

    getPalettes() {
      return palettes;
    },

    getExportableRoot() {
      return activeVenueInterior !== null
        ? venueInteriorGroup
        : currentMode === 'world'
          ? openWorldCtrl.rootGroup
          : currentMode === 'inspector'
            ? inspectorGroup
            : dioramaGroup;
    },

    dispose() {
      disposed = true;
      cancelAnimationFrame(frameId);
      clearTimeout(frameId);
      clearTimeout(ambientTimerId);
      resizeObserver.disconnect();
      renderer.domElement.removeEventListener('pointermove', onPointerMove);
      renderer.domElement.removeEventListener('pointerdown', onPointerDown);
      renderer.domElement.removeEventListener('pointerup', onPointerUp);
      renderer.domElement.removeEventListener('pointerleave', onPointerLeave);
      window.removeEventListener('keydown', onWindowKeyDown);
      window.removeEventListener('keyup', onWindowKeyUp);
      window.removeEventListener('blur', onWindowBlur);
      renderer.domElement.removeEventListener('webglcontextlost', onContextLost);
      renderer.domElement.removeEventListener('webglcontextrestored', onContextRestored);
      controls.dispose();
      scene.remove(openWorldCtrl.rootGroup);
      openWorldCtrl.dispose();
      disposeObjectTree(scene);
      envTarget.dispose();
      lakeMat.dispose();
      rainMat.dispose();
      ameSkyDayTex.dispose();
      ameSkyDuskTex.dispose();
      ameSkyMat.dispose();
      ameMistTex.dispose();
      ameMistMat.dispose();
      celestialHaloTex.dispose();
      celestialHaloMat.dispose();
      celestialCoreMat.dispose();
      disposeActiveInteriorStage();
      venueAmeTrimMat.dispose();
      venueShadowTex.dispose();
      venueShadowMat.dispose();
      ghostMat.dispose();
      for (const m of scaleRefMaterials) m.dispose();
      palettes.dispose();
      renderer.dispose();
      if (renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement);
      }
    },
  };
}
