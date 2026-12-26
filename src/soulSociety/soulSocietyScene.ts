import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import {
  CameraPresetId,
  canPlacePiece,
  DIORAMA_CAMERA_PRESETS,
  findPieceAtCell,
  getRotatedFootprint,
  GRID_COLS,
  GRID_ROWS,
  GRID_UNIT,
  gridCellToWorldCenter,
  InkStyleId,
  KIT_PIECE_MAP,
  KitPieceId,
  PlacedPiece,
  RealmId,
  StudioMode,
  worldPointToGridOrigin,
} from './kitSpecs';
import { createMangaTextureBundle } from './mangaTextures';
import { createKarakuraTextureBundle } from './karakuraTextures';
import { createHuecoMundoTextureBundle } from './huecoMundoTextures';
import { createInteriorTextureBundle } from './interiorTextures';
import { createSoulSocietyMaterialPalette } from './mangaMaterials';
import {
  applyArticulationToPiece,
  applyExplodeToPiece,
  buildKitPiece,
  BuiltKitPiece,
} from './buildKitPieces';
import {
  countGeometryStats,
  downloadAssembledLevelGlb,
  downloadFullModularKitZip,
  downloadHollowPackZip,
  downloadSingleHollowGlb,
  downloadSingleKitPieceGlb,
  KitMeshStats,
} from './exportKitGlb';
import { HollowDNA, HollowViewMode } from './hollowDNA';
import { buildHollowCreature, BuiltHollowCreature } from './buildHollowCreature';
import {
  applyHollowBitePose,
  evaluateBiteChompCycle,
  resetHollowBitePose,
} from './hollowJawRig';
import { applyHollowBodyPose, resetHollowBodyPose } from './hollowBodyRig';
import { createHollowReiatsuOverlay } from './hollowReiatsu';

export type BuilderTool = 'place' | 'erase';
export type HollowCameraViewId = 'hero' | 'mask' | 'back' | 'profile';

export interface SceneCallbacks {
  onStatsChange: (stats: KitMeshStats) => void;
  onBuilderPlace: (pieceId: KitPieceId, gx: number, gz: number, rot: 0 | 1 | 2 | 3) => void;
  onBuilderErase: (uid: string) => void;
  onHollowLineupClick?: (index: number) => void;
  onContextLost: () => void;
}

export interface SoulSocietySceneHandle {
  setRealm: (realm: RealmId) => void;
  setMode: (mode: StudioMode, inspectorPieceId?: KitPieceId) => void;
  setPlacedPieces: (pieces: PlacedPiece[]) => void;
  setBuilderConfig: (tool: BuilderTool, pieceId: KitPieceId, rot: 0 | 1 | 2 | 3) => void;
  setStyle: (style: InkStyleId, screentone: boolean) => void;
  setOutlinesVisible: (visible: boolean) => void;
  setGatesOpen: (open: boolean) => void;
  setExplodeAmount: (val: number) => void;
  setCameraPreset: (presetId: CameraPresetId) => void;
  exportActiveLevelGlb: (levelName?: string) => Promise<{ filename: string; bytes: number }>;
  exportSinglePieceGlb: (pieceId: KitPieceId) => Promise<{ filename: string; bytes: number }>;
  exportCompleteKitZip: (
    placed: PlacedPiece[],
    realm: RealmId,
  ) => Promise<{ filename: string; bytes: number }>;
  setHollows: (dnas: HollowDNA[], viewMode: HollowViewMode, selectedIndex?: number) => void;
  setHollowCameraView: (view: HollowCameraViewId) => void;
  setHollowTurntable: (enabled: boolean) => void;
  setHollowBiteAnim: (enabled: boolean) => void;
  setHollowSlashAnim: (enabled: boolean) => void;
  setHollowBodyAnim: (enabled: boolean) => void;
  setHollowJawOpen: (open01: number) => void;
  setHollowReiatsu: (enabled: boolean, intensityScale?: number) => void;
  exportHollowGlb: (dna: HollowDNA) => Promise<{ filename: string; bytes: number }>;
  exportHollowBatchZip: (
    dnas: HollowDNA[],
    packLabel?: string,
  ) => Promise<{ filename: string; bytes: number }>;
  dispose: () => void;
}

// Reusable module-scope math helpers (zero GC in render loop)
const _raycaster = new THREE.Raycaster();
const _ndc = new THREE.Vector2();
const _hitPoint = new THREE.Vector3();
const _groundPlane = new THREE.Plane(new THREE.Vector3(0, 1, 0), 0);

function detectSoftwareWebGL(): boolean {
  try {
    const canvas = document.createElement('canvas');
    const gl = canvas.getContext('webgl2');
    if (!gl) return true;
    const ext = gl.getExtension('WEBGL_debug_renderer_info');
    const param = ext ? ext.UNMASKED_RENDERER_WEBGL : gl.RENDERER;
    const gpu = String(gl.getParameter(param));
    gl.getExtension('WEBGL_lose_context')?.loseContext();
    return /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(gpu);
  } catch {
    return true;
  }
}

/**
 * Builds stylized distant Seireitei sumi-e mountain ridge silhouettes & Sokyoku hill peak
 * around the horizon so the outdoor district feels grounded in an expansive manga world.
 */
function buildDistantHorizonSilhouettes(): {
  group: THREE.Group;
  ridgeMat: THREE.MeshStandardMaterial;
  mistMat: THREE.MeshBasicMaterial;
} {
  const group = new THREE.Group();
  group.name = 'Horizon_Sumi_Mountains';

  const ridgeMat = new THREE.MeshStandardMaterial({
    color: 0xc8c3b8,
    roughness: 0.98,
    metalness: 0.0,
    flatShading: true,
  });

  const mistMat = new THREE.MeshBasicMaterial({
    color: 0xe6e1d5,
    transparent: true,
    opacity: 0.48,
    side: THREE.DoubleSide,
    depthWrite: false,
  });

  // Multi-peak layered sumi-e mountain ridge clusters at radius ~96-124m (clear of 64m open-world map)
  const ridgeClusters: Array<{ ang: number; dist: number; r: number; h: number }> = [
    { ang: -2.4, dist: 98, r: 24, h: 32 },
    { ang: -1.85, dist: 108, r: 29, h: 46 }, // Distant mountain range behind Sokyoku Hill
    { ang: -1.2, dist: 100, r: 26, h: 31 },
    { ang: -0.55, dist: 110, r: 30, h: 27 },
    { ang: 0.25, dist: 116, r: 28, h: 24 },
    { ang: 1.15, dist: 114, r: 30, h: 26 },
    { ang: 2.05, dist: 108, r: 26, h: 29 },
    { ang: 2.85, dist: 104, r: 26, h: 30 },
  ];

  for (const p of ridgeClusters) {
    // Primary summit + 2 asymmetric shoulder ridges + lower foreground foothill per cluster
    const subPeaks = [
      { angOff: 0, distOff: 0, rScale: 1.0, hScale: 1.0, segs: 10, squashZ: 0.85 },
      { angOff: -0.17, distOff: 5, rScale: 0.78, hScale: 0.72, segs: 9, squashZ: 0.9 },
      { angOff: 0.16, distOff: 6, rScale: 0.72, hScale: 0.64, segs: 9, squashZ: 0.88 },
      { angOff: 0.05, distOff: -9, rScale: 0.92, hScale: 0.44, segs: 11, squashZ: 0.78 },
    ];
    for (const sp of subPeaks) {
      const r = p.r * sp.rScale;
      const h = p.h * sp.hScale;
      const d = p.dist + sp.distOff;
      const a = p.ang + sp.angOff;
      const geo = new THREE.ConeGeometry(r, h, sp.segs);
      const peak = new THREE.Mesh(geo, ridgeMat);
      peak.position.set(Math.cos(a) * d, h * 0.4 - 2.6, Math.sin(a) * d);
      peak.rotation.y = a + sp.angOff * 3.1;
      peak.scale.set(1.18, 1.0, sp.squashZ);
      peak.receiveShadow = false;
      peak.castShadow = false;
      group.add(peak);
    }
  }

  // Double horizontal ink-wash mist band softening both foreground haze and upper ridge bases
  const mistRingLow = new THREE.Mesh(new THREE.CylinderGeometry(84, 88, 9, 36, 1, true), mistMat);
  mistRingLow.position.y = 2.0;
  group.add(mistRingLow);

  const mistRingMid = new THREE.Mesh(new THREE.CylinderGeometry(96, 100, 14, 36, 1, true), mistMat);
  mistRingMid.position.y = 5.5;
  group.add(mistRingMid);

  return { group, ridgeMat, mistMat };
}

/**
 * Creates a clean architectural 4m snap grid overlay for Level Builder & Inspector modes.
 */
function buildArchitecturalGridHelper(): THREE.Group {
  const group = new THREE.Group();
  const size = GRID_COLS * GRID_UNIT; // 40m
  const half = size * 0.5;
  const points: number[] = [];

  for (let i = 0; i <= GRID_COLS; i++) {
    const pos = -half + i * GRID_UNIT;
    points.push(pos, 0.03, -half, pos, 0.03, half);
    points.push(-half, 0.03, pos, half, 0.03, pos);
  }

  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(points, 3));
  const mat = new THREE.LineBasicMaterial({
    color: 0x16181f,
    transparent: true,
    opacity: 0.34,
  });
  const lines = new THREE.LineSegments(geo, mat);
  lines.userData.isInkOutline = true;
  group.add(lines);

  return group;
}

/**
 * Builds floating stylized manga ink/sakura petals suspended gently across the compound.
 */
function buildDriftingSakuraPetals(): {
  mesh: THREE.InstancedMesh;
  mat: THREE.MeshBasicMaterial;
} {
  const count = 120;
  const geo = new THREE.CircleGeometry(0.12, 5);
  const mat = new THREE.MeshBasicMaterial({
    color: 0xfde0e9,
    side: THREE.DoubleSide,
  });
  const inst = new THREE.InstancedMesh(geo, mat, count);
  const dummy = new THREE.Object3D();

  let seed = 88421;
  const rand = () => {
    seed = (seed * 1664525 + 1013904223) >>> 0;
    return seed / 4294967296;
  };

  for (let i = 0; i < count; i++) {
    dummy.position.set((rand() - 0.5) * 56, 1.4 + rand() * 13.5, (rand() - 0.5) * 56);
    dummy.rotation.set(rand() * Math.PI, rand() * Math.PI, rand() * Math.PI);
    const s = 0.75 + rand() * 0.85;
    dummy.scale.set(s, s * 0.68, s);
    dummy.updateMatrix();
    inst.setMatrixAt(i, dummy.matrix);
  }
  inst.instanceMatrix.needsUpdate = true;
  inst.computeBoundingSphere();
  inst.raycast = () => {};
  return { mesh: inst, mat };
}

/**
 * Builds the iconic Bleach Hueco Mundo oversized crescent moon hanging in the sky
 * behind Las Noches, with a crisp India-ink outer rim and soft luminous halo.
 */
function buildHuecoCrescentMoon(): {
  group: THREE.Group;
  moonMat: THREE.MeshBasicMaterial;
  haloMat: THREE.MeshBasicMaterial;
  inkRimMat: THREE.MeshBasicMaterial;
} {
  const group = new THREE.Group();
  group.name = 'HuecoMundo_Crescent_Moon';

  // Build clean crescent silhouette via Shape (outer arc + inner carved arc)
  const R = 4.4;
  const shape = new THREE.Shape();
  const steps = 40;
  // Outer circle spanning the bright crescent side
  const startA = -Math.PI * 0.44;
  const endA = Math.PI * 1.18;
  for (let i = 0; i <= steps; i++) {
    const t = i / steps;
    const a = startA + (endA - startA) * t;
    const x = Math.cos(a) * R;
    const y = Math.sin(a) * R;
    if (i === 0) shape.moveTo(x, y);
    else shape.lineTo(x, y);
  }
  // Inner bite circle offset toward upper-left
  const pEnd = new THREE.Vector2(Math.cos(endA) * R, Math.sin(endA) * R);
  const pStart = new THREE.Vector2(Math.cos(startA) * R, Math.sin(startA) * R);
  const cx = 1.3;
  const cy = 1.05;
  const rInner = Math.hypot(pEnd.x - cx, pEnd.y - cy);
  const innerStart = Math.atan2(pEnd.y - cy, pEnd.x - cx);
  let innerEnd = Math.atan2(pStart.y - cy, pStart.x - cx);
  if (innerEnd > innerStart) innerEnd -= Math.PI * 2;
  for (let i = 1; i <= steps; i++) {
    const t = i / steps;
    const a = innerStart + (innerEnd - innerStart) * t;
    shape.lineTo(cx + Math.cos(a) * rInner, cy + Math.sin(a) * rInner);
  }
  shape.closePath();

  const moonGeo = new THREE.ShapeGeometry(shape, 24);
  const moonMat = new THREE.MeshBasicMaterial({
    color: 0xf4f8ff,
    side: THREE.DoubleSide,
    fog: false,
  });
  const moonMesh = new THREE.Mesh(moonGeo, moonMat);
  group.add(moonMesh);

  // Subtle dark-ink rim offset slightly behind the crescent for graphic manga punch
  const inkRimMat = new THREE.MeshBasicMaterial({
    color: 0x10131e,
    side: THREE.DoubleSide,
    fog: false,
  });
  const inkRim = new THREE.Mesh(moonGeo, inkRimMat);
  inkRim.scale.setScalar(1.045);
  inkRim.position.z = -0.15;
  group.add(inkRim);

  // Luminous atmospheric moon halo ring
  const haloGeo = new THREE.RingGeometry(R * 1.08, R * 1.52, 48);
  const haloMat = new THREE.MeshBasicMaterial({
    color: 0x9ac6ff,
    transparent: true,
    opacity: 0.16,
    side: THREE.DoubleSide,
    depthWrite: false,
    fog: false,
  });
  const halo = new THREE.Mesh(haloGeo, haloMat);
  halo.position.z = -0.3;
  group.add(halo);

  // Positioned in the open upper-left twilight sky clear of both header title and realm switcher
  group.position.set(-56, 9.5, -34);
  group.lookAt(40, 27, 46);
  group.raycast = () => {};

  return { group, moonMat, haloMat, inkRimMat };
}

export function createSoulSocietyScene(
  container: HTMLDivElement,
  initialPieces: PlacedPiece[],
  initialRealm: RealmId,
  callbacks: SceneCallbacks,
): SoulSocietySceneHandle {
  const isSoftwareGl = detectSoftwareWebGL();
  const cbRef = { current: callbacks };

  const renderer = new THREE.WebGLRenderer({
    antialias: !isSoftwareGl,
    powerPreference: 'high-performance',
    preserveDrawingBuffer: true,
  });
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.12;
  renderer.setPixelRatio(isSoftwareGl ? 1 : Math.min(window.devicePixelRatio, 2));
  renderer.shadowMap.enabled = !isSoftwareGl;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;

  const width = container.clientWidth || window.innerWidth;
  const height = container.clientHeight || window.innerHeight;
  renderer.setSize(width, height);
  renderer.domElement.style.display = 'block';
  renderer.domElement.style.width = '100%';
  renderer.domElement.style.height = '100%';
  container.appendChild(renderer.domElement);

  const onContextLost = (e: Event) => {
    e.preventDefault();
    cbRef.current.onContextLost();
  };
  renderer.domElement.addEventListener('webglcontextlost', onContextLost);

  const scene = new THREE.Scene();
  scene.background = new THREE.Color(0xd2e3f4);
  scene.fog = new THREE.Fog(0xd2e3f4, 48, 128);

  // Studio environment reflections (PMREM RoomEnvironment)
  const pmrem = new THREE.PMREMGenerator(renderer);
  const envTex = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
  scene.environment = envTex;
  pmrem.dispose();

  // Camera & OrbitControls
  const camera = new THREE.PerspectiveCamera(40, width / height, 0.2, 340);
  const heroPreset = DIORAMA_CAMERA_PRESETS[0];
  camera.position.set(...heroPreset.position);

  const controls = new OrbitControls(camera, renderer.domElement);
  controls.target.set(...heroPreset.target);
  controls.enableDamping = !isSoftwareGl;
  controls.dampingFactor = 0.075;
  controls.maxPolarAngle = Math.PI * 0.485;
  controls.minDistance = 4.5;
  controls.maxDistance = 135;
  controls.update();

  // Warm Key / Cool Hemisphere Fill / Dramatic Rim 3-Point Rig
  const keyLight = new THREE.DirectionalLight(0xfff5e4, 2.35);
  keyLight.position.set(34, 46, 30);
  keyLight.castShadow = !isSoftwareGl;
  keyLight.shadow.mapSize.set(isSoftwareGl ? 1024 : 2048, isSoftwareGl ? 1024 : 2048);
  keyLight.shadow.camera.left = -42;
  keyLight.shadow.camera.right = 42;
  keyLight.shadow.camera.top = 42;
  keyLight.shadow.camera.bottom = -42;
  keyLight.shadow.camera.near = 4;
  keyLight.shadow.camera.far = 128;
  keyLight.shadow.bias = -0.0005;
  keyLight.shadow.normalBias = 0.03;
  scene.add(keyLight);

  const hemiLight = new THREE.HemisphereLight(0xdce6f5, 0x8b867d, 0.92);
  scene.add(hemiLight);

  const rimLight = new THREE.DirectionalLight(0xcfe0ff, 0.85);
  rimLight.position.set(-34, 22, -32);
  scene.add(rimLight);

  // Subtle cool character fill light active strictly in Hollow Maker mode so side/back muscle relief stays readable
  const hollowFillLight = new THREE.DirectionalLight(0x88a8e8, 0.0);
  hollowFillLight.position.set(-26, 16, 28);
  scene.add(hollowFillLight);

  // Procedural radial-gradient soft contact shadow texture for grounded character presentation
  const contactShadowTex = (() => {
    const c = document.createElement('canvas');
    c.width = 256;
    c.height = 256;
    const ctx = c.getContext('2d');
    if (ctx) {
      const grad = ctx.createRadialGradient(128, 128, 12, 128, 128, 122);
      grad.addColorStop(0.0, 'rgba(6, 9, 18, 0.64)');
      grad.addColorStop(0.42, 'rgba(8, 12, 24, 0.44)');
      grad.addColorStop(0.75, 'rgba(10, 15, 30, 0.16)');
      grad.addColorStop(1.0, 'rgba(10, 15, 30, 0.0)');
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, 256, 256);
    }
    const t = new THREE.CanvasTexture(c);
    t.colorSpace = THREE.SRGBColorSpace;
    t.needsUpdate = true;
    return t;
  })();
  const contactShadowMat = new THREE.MeshBasicMaterial({
    map: contactShadowTex,
    transparent: true,
    depthWrite: false,
  });

  // Textures & Materials
  const maxAniso = isSoftwareGl ? 1 : Math.min(8, renderer.capabilities.getMaxAnisotropy());
  const textures = createMangaTextureBundle(maxAniso);
  const karakuraTextures = createKarakuraTextureBundle(maxAniso);
  const huecoTextures = createHuecoMundoTextureBundle(maxAniso);
  const interiorTextures = createInteriorTextureBundle(maxAniso);
  const palette = createSoulSocietyMaterialPalette(
    textures,
    karakuraTextures,
    huecoTextures,
    interiorTextures,
  );

  // Ground Plaza & Outer Stepped Terrace (never floating in an empty void)
  const environmentGroup = new THREE.Group();
  scene.add(environmentGroup);

  const interiorFloorMat = new THREE.MeshStandardMaterial({
    color: 0x2d2926,
    roughness: 0.94,
    metalness: 0.04,
  });

  const isInteriorRealm = (r: RealmId) =>
    r === 'soulSocietyInterior' || r === 'huecoMundoInterior' || r === 'karakuraInterior';

  const groundMaterialForRealm = (r: RealmId) =>
    r === 'huecoMundo'
      ? palette.huecoSand
      : r === 'karakura'
        ? palette.townGround
        : isInteriorRealm(r)
          ? interiorFloorMat
          : palette.ground;

  // Main 68m x 68m modular plaza / town sidewalk / white quartz desert surface (frames 64m 16x16 grid with 2m curb)
  const plazaGeo = new THREE.BoxGeometry(68, 0.5, 68);
  const plazaMesh = new THREE.Mesh(plazaGeo, groundMaterialForRealm(initialRealm));
  plazaMesh.position.y = -0.25;
  plazaMesh.receiveShadow = true;
  environmentGroup.add(plazaMesh);

  // Extended surrounding apron fading seamlessly into horizon fog
  const outerApronMat = new THREE.MeshStandardMaterial({
    color: 0xd3d8de,
    roughness: 0.96,
    metalness: 0.0,
  });
  const outerApron = new THREE.Mesh(new THREE.PlaneGeometry(320, 320), outerApronMat);
  outerApron.rotation.x = -Math.PI / 2;
  outerApron.position.y = -0.52;
  outerApron.receiveShadow = true;
  environmentGroup.add(outerApron);

  // Distant horizon mountain ridges
  const horizon = buildDistantHorizonSilhouettes();
  horizon.ridgeMat.color.setHex(0x88a1b8);
  horizon.mistMat.color.setHex(0xd2e3f4);
  horizon.group.visible = !isInteriorRealm(initialRealm);
  environmentGroup.add(horizon.group);

  // Iconic Hueco Mundo Crescent Moon backdrop
  const huecoMoon = buildHuecoCrescentMoon();
  huecoMoon.group.visible = initialRealm === 'huecoMundo';
  environmentGroup.add(huecoMoon.group);

  // Subtle floating sakura petals over Soul Society compound
  const petals = buildDriftingSakuraPetals();
  petals.mat.color.setHex(0xffc9d8);
  petals.mesh.visible = initialRealm === 'soulSociety';
  environmentGroup.add(petals.mesh);

  // Grid overlay (visible in builder & inspector modes)
  const gridOverlay = buildArchitecturalGridHelper();
  gridOverlay.visible = false;
  scene.add(gridOverlay);

  // Inspector architectural dual-ring compass turntable plinth
  const turntableGroup = new THREE.Group();
  const ringGeo = new THREE.RingGeometry(4.85, 5.05, 64);
  const ringMat = new THREE.MeshBasicMaterial({
    color: 0x16181f,
    side: THREE.DoubleSide,
    transparent: true,
    opacity: 0.55,
  });
  const ringMesh = new THREE.Mesh(ringGeo, ringMat);
  ringMesh.rotation.x = -Math.PI / 2;
  ringMesh.position.y = 0.025;
  turntableGroup.add(ringMesh);

  const innerRingGeo = new THREE.RingGeometry(3.45, 3.53, 64);
  const innerRingMat = new THREE.MeshBasicMaterial({
    color: 0x16181f,
    side: THREE.DoubleSide,
    transparent: true,
    opacity: 0.32,
  });
  const innerRingMesh = new THREE.Mesh(innerRingGeo, innerRingMat);
  innerRingMesh.rotation.x = -Math.PI / 2;
  innerRingMesh.position.y = 0.025;
  turntableGroup.add(innerRingMesh);

  const tickGeo = new THREE.PlaneGeometry(0.14, 0.42);
  for (let i = 0; i < 4; i++) {
    const a = (i * Math.PI) / 2;
    const tick = new THREE.Mesh(tickGeo, ringMat);
    tick.rotation.x = -Math.PI / 2;
    tick.rotation.z = -a;
    tick.position.set(Math.sin(a) * 4.95, 0.026, Math.cos(a) * 4.95);
    turntableGroup.add(tick);
  }
  turntableGroup.visible = false;
  scene.add(turntableGroup);

  // Scene Roots
  const levelRoot = new THREE.Group();
  levelRoot.name = 'SoulSociety_Seireitei_Level';
  scene.add(levelRoot);

  const inspectorRoot = new THREE.Group();
  inspectorRoot.name = 'SoulSociety_Inspector_Stage';
  inspectorRoot.visible = false;
  scene.add(inspectorRoot);

  const hollowMakerRoot = new THREE.Group();
  hollowMakerRoot.name = 'HollowMaker_Stage';
  hollowMakerRoot.visible = false;
  scene.add(hollowMakerRoot);

  // Clean Hueco Mundo desert arena ring & selection highlight for Hollow Maker mode
  const hollowArenaRing = new THREE.Mesh(
    new THREE.RingGeometry(4.2, 4.45, 48),
    new THREE.MeshBasicMaterial({
      color: 0xe11d48,
      transparent: true,
      opacity: 0.45,
      side: THREE.DoubleSide,
      depthWrite: false,
    }),
  );
  hollowArenaRing.rotation.x = -Math.PI / 2;
  hollowArenaRing.position.y = 0.035;
  hollowArenaRing.visible = false;
  scene.add(hollowArenaRing);

  // Isolated stage root for real-time GLSL Reiatsu particle & aura overlay (excluded from clearHollows & GLB export)
  const reiatsuStageRoot = new THREE.Group();
  reiatsuStageRoot.name = 'HollowMaker_Reiatsu_Stage';
  reiatsuStageRoot.userData.isStageProp = true;
  scene.add(reiatsuStageRoot);
  const reiatsuOverlay = createHollowReiatsuOverlay(renderer.getPixelRatio());
  reiatsuStageRoot.add(reiatsuOverlay.group);

  // Level Builder Hover Ghost Preview
  const ghostGroup = new THREE.Group();
  ghostGroup.visible = false;
  scene.add(ghostGroup);

  const ghostMatValid = new THREE.MeshBasicMaterial({
    color: 0x111827,
    transparent: true,
    opacity: 0.28,
    depthWrite: false,
  });
  const ghostMatInvalid = new THREE.MeshBasicMaterial({
    color: 0xdc2626,
    transparent: true,
    opacity: 0.36,
    depthWrite: false,
  });
  const ghostBox = new THREE.Mesh(new THREE.BoxGeometry(1, 1, 1), ghostMatValid);
  const ghostFootprint = new THREE.Mesh(
    new THREE.PlaneGeometry(1, 1),
    new THREE.MeshBasicMaterial({
      color: 0x16a34a,
      transparent: true,
      opacity: 0.28,
      side: THREE.DoubleSide,
      depthWrite: false,
    }),
  );
  ghostFootprint.rotation.x = -Math.PI / 2;
  ghostFootprint.position.y = 0.04;
  ghostGroup.add(ghostBox, ghostFootprint);

  // Mutable scene state
  let currentRealm: RealmId = initialRealm;
  let currentMode: StudioMode = 'diorama';
  let currentStyle: InkStyleId = 'colorSpread';
  let currentScreentone = true;
  let currentInspectorPieceId: KitPieceId =
    initialRealm === 'huecoMundo'
      ? 'lasNochesDome'
      : initialRealm === 'huecoMundoInterior'
        ? 'hmIntEspadaMeetingRoom'
        : initialRealm === 'karakura'
          ? 'karakuraHospital'
          : initialRealm === 'karakuraInterior'
            ? 'ktIntIchigoRoom'
            : initialRealm === 'soulSocietyInterior'
              ? 'intCaptainOffice'
              : 'sokyokuHill';
  let placedPieces: PlacedPiece[] = initialPieces;
  let builtLevelPieces: BuiltKitPiece[] = [];
  let activeInspectorBuilt: BuiltKitPiece | null = null;
  let activeBuiltHollows: BuiltHollowCreature[] = [];
  let activeHollowDnas: HollowDNA[] = [];
  let currentHollowViewMode: HollowViewMode = 'single';
  let currentHollowSelectedIndex = 0;
  let currentHollowCameraView: HollowCameraViewId = 'hero';
  let hollowTurntableEnabled = false;
  let hollowBiteAnimEnabled = false;
  let hollowBitePhase = 0;
  let hollowSlashAnimEnabled = false;
  let hollowSlashPhase = 0;
  let hollowBodyAnimEnabled = false;
  let hollowBodyPhase = 0;
  let hollowManualJawOpen = 0;
  let hollowReiatsuEnabled = true;
  let hollowReiatsuIntensity = 1.0;
  let lastLineupTotalWidth = 18;
  let lastLineupMaxH = 5;
  let builderTool: BuilderTool = 'place';
  let builderPieceId: KitPieceId =
    initialRealm === 'huecoMundo'
      ? 'fortressWall'
      : initialRealm === 'huecoMundoInterior'
        ? 'hmIntWallAlabaster'
        : initialRealm === 'karakura'
          ? 'asphaltRoad'
          : initialRealm === 'karakuraInterior'
            ? 'ktIntWallDrywall'
            : initialRealm === 'soulSocietyInterior'
              ? 'intWallPlaster'
              : 'wallStraight';
  let builderRot: 0 | 1 | 2 | 3 = 0;

  function updateHuecoMoonPlacement(forHollowMaker: boolean) {
    if (forHollowMaker) {
      // Frame the crescent moon in the open upper-right sky clear of top-left typography
      huecoMoon.group.position.set(29, 21, -64);
      huecoMoon.group.lookAt(0, 6, 16);
    } else {
      huecoMoon.group.position.set(-56, 9.5, -34);
      huecoMoon.group.lookAt(40, 27, 46);
    }
  }

  function applyAtmosphere(style: InkStyleId, realm: RealmId) {
    // Restore default architectural light angles unless Hollow Maker overrides them below
    keyLight.position.set(34, 46, 30);
    rimLight.position.set(-34, 22, -32);
    hollowFillLight.intensity = 0.0;

    if (style === 'mangaInk') {
      scene.background = new THREE.Color(0xebe7dc);
      scene.fog = new THREE.Fog(0xebe7dc, 68, 174);
      keyLight.color.setHex(0xfff7eb);
      keyLight.intensity = 2.45;
      hemiLight.color.setHex(0xe8edf5);
      hemiLight.groundColor.setHex(0x8c877d);
      hemiLight.intensity = 0.92;
      rimLight.color.setHex(0xd6e2f5);
      rimLight.intensity = 0.85;
      outerApronMat.color.setHex(0xe4dfd4);
      interiorFloorMat.color.setHex(0x32302d);
      horizon.ridgeMat.color.setHex(0xc8c3b8);
      horizon.mistMat.color.setHex(0xebe7dc);
      petals.mat.color.setHex(0xffffff);
      huecoMoon.moonMat.color.setHex(0xffffff);
      huecoMoon.inkRimMat.color.setHex(0x14161e);
      huecoMoon.haloMat.color.setHex(0x9ea5b8);
      huecoMoon.haloMat.opacity = 0.14;
    } else if (style === 'colorSpread') {
      if (currentMode === 'hollowMaker') {
        // Studio 3-point + bounce anime character rig: warm raking key carves skull & muscle planes, cool slate front-left fill keeps dark palettes readable from all 360°, strong cyan-silver rim separates silhouette
        scene.background = new THREE.Color(0x1c2747);
        scene.fog = new THREE.Fog(0x1c2747, 72, 188);
        keyLight.position.set(40, 32, 18);
        keyLight.color.setHex(0xfff4e4);
        keyLight.intensity = 2.28;
        hollowFillLight.color.setHex(0x7c9ee6);
        hollowFillLight.intensity = 0.32;
        hemiLight.color.setHex(0x748fd4);
        hemiLight.groundColor.setHex(0x1c223c);
        hemiLight.intensity = 0.48;
        rimLight.position.set(-34, 24, -34);
        rimLight.color.setHex(0x78f0ff);
        rimLight.intensity = 1.75;
        outerApronMat.color.setHex(0xc8d0e2);
        horizon.ridgeMat.color.setHex(0x313e63);
        horizon.mistMat.color.setHex(0x1c2747);
        huecoMoon.moonMat.color.setHex(0xf6f9ff);
        huecoMoon.inkRimMat.color.setHex(0x0f1220);
        huecoMoon.haloMat.color.setHex(0x98ccff);
        huecoMoon.haloMat.opacity = 0.24;
      } else if (realm === 'huecoMundo') {
        // Iconic Bleach Hueco Mundo twilight indigo-cobalt sky & white quartz desert moonlight
        scene.background = new THREE.Color(0x233056);
        scene.fog = new THREE.Fog(0x233056, 72, 188);
        keyLight.color.setHex(0xf4f8ff);
        keyLight.intensity = 2.75;
        hemiLight.color.setHex(0x90a8e8);
        hemiLight.groundColor.setHex(0x4a557a);
        hemiLight.intensity = 1.05;
        rimLight.color.setHex(0x88efff);
        rimLight.intensity = 1.18;
        outerApronMat.color.setHex(0xd6dce9);
        horizon.ridgeMat.color.setHex(0x3a4870);
        horizon.mistMat.color.setHex(0x233056);
        huecoMoon.moonMat.color.setHex(0xf6f9ff);
        huecoMoon.inkRimMat.color.setHex(0x0f1220);
        huecoMoon.haloMat.color.setHex(0x98ccff);
        huecoMoon.haloMat.opacity = 0.24;
      } else if (realm === 'huecoMundoInterior') {
        // Dramatic cool twilight-indigo drafting stage so white Las Noches interiors & Reishi glows pop crisply
        scene.background = new THREE.Color(0x1a2238);
        scene.fog = new THREE.Fog(0x1a2238, 88, 220);
        keyLight.color.setHex(0xf2f7ff);
        keyLight.intensity = 2.52;
        hemiLight.color.setHex(0x98b2eb);
        hemiLight.groundColor.setHex(0x36405c);
        hemiLight.intensity = 0.96;
        rimLight.color.setHex(0x74ecff);
        rimLight.intensity = 1.22;
        outerApronMat.color.setHex(0x232d48);
        interiorFloorMat.color.setHex(0x141826);
      } else if (realm === 'soulSocietyInterior') {
        // Warm architectural manga cutaway drafting stage so interior tatami, cedar & lab rooms pop
        scene.background = new THREE.Color(0xe9e1d2);
        scene.fog = new THREE.Fog(0xe9e1d2, 86, 215);
        keyLight.color.setHex(0xfff1d8);
        keyLight.intensity = 2.48;
        hemiLight.color.setHex(0xf6ede0);
        hemiLight.groundColor.setHex(0x6e6255);
        hemiLight.intensity = 0.96;
        rimLight.color.setHex(0xc8dcf7);
        rimLight.intensity = 0.98;
        outerApronMat.color.setHex(0xddd4c3);
        interiorFloorMat.color.setHex(0x272320);
      } else if (realm === 'karakuraInterior') {
        // Sunlit modern Japanese architectural drafting stage so warm oak, cream drywall & home interiors pop
        scene.background = new THREE.Color(0xe1ebf5);
        scene.fog = new THREE.Fog(0xe1ebf5, 88, 220);
        keyLight.color.setHex(0xfff5e2);
        keyLight.intensity = 2.52;
        hemiLight.color.setHex(0xe8f2ff);
        hemiLight.groundColor.setHex(0x706c66);
        hemiLight.intensity = 0.96;
        rimLight.color.setHex(0xc4defe);
        rimLight.intensity = 1.02;
        outerApronMat.color.setHex(0xd6e0ec);
        interiorFloorMat.color.setHex(0x232833);
      } else {
        scene.background = new THREE.Color(0xd2e3f4);
        scene.fog = new THREE.Fog(0xd2e3f4, 70, 184);
        keyLight.color.setHex(0xfff5df);
        keyLight.intensity = 2.6;
        hemiLight.color.setHex(0xcce2fa);
        hemiLight.groundColor.setHex(0x888378);
        hemiLight.intensity = 0.94;
        rimLight.color.setHex(0xbcd8ff);
        rimLight.intensity = 0.95;
        outerApronMat.color.setHex(0xd3d8de);
        horizon.ridgeMat.color.setHex(0x88a1b8);
        horizon.mistMat.color.setHex(0xd2e3f4);
        petals.mat.color.setHex(0xffc9d8);
      }
    } else {
      // moonlitInk
      const isHm = realm === 'huecoMundo' || realm === 'huecoMundoInterior';
      const bg = isHm ? 0x0b1020 : 0x111829;
      scene.background = new THREE.Color(bg);
      scene.fog = new THREE.Fog(bg, 62, 166);
      keyLight.color.setHex(0xbdd4ff);
      keyLight.intensity = 1.72;
      hemiLight.color.setHex(0x3e5282);
      hemiLight.groundColor.setHex(0x181e2c);
      hemiLight.intensity = 0.76;
      rimLight.color.setHex(isHm ? 0x62e5ff : 0x88b2ff);
      rimLight.intensity = 1.25;
      outerApronMat.color.setHex(isHm ? 0x262e45 : 0x283042);
      interiorFloorMat.color.setHex(0x161a24);
      horizon.ridgeMat.color.setHex(0x182036);
      horizon.mistMat.color.setHex(bg);
      petals.mat.color.setHex(0xe8d0e4);
      huecoMoon.moonMat.color.setHex(0xe8f5ff);
      huecoMoon.inkRimMat.color.setHex(0x070a14);
      huecoMoon.haloMat.color.setHex(0x64d2ff);
      huecoMoon.haloMat.opacity = 0.28;
    }
  }

  let targetGatesOpen = 0;
  let currentGatesOpen = 0;
  let targetExplode = 0;
  let currentExplode = 0;
  let currentOutlinesVisible = true;

  let camLerpActive = false;
  const camTargetPos = new THREE.Vector3(...heroPreset.position);
  const camTargetLook = new THREE.Vector3(...heroPreset.target);

  // Software-WebGL-safe on-demand coalesced rendering
  let frameId = 0;
  let renderBusy = false;
  let renderDirty = false;
  let disposed = false;
  let lastTime = performance.now();

  function afterDraw(cb: () => void) {
    if (disposed) return;
    const gl = renderer.getContext() as WebGL2RenderingContext;
    const sync = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0);
    gl.flush();
    const poll = () => {
      if (disposed) {
        if (sync) gl.deleteSync(sync);
        return;
      }
      const state = sync && gl.getSyncParameter(sync, gl.SYNC_STATUS);
      if (state === gl.UNSIGNALED) {
        frameId = window.setTimeout(poll, 5);
      } else {
        if (sync) gl.deleteSync(sync);
        const anyHollowAnim =
          (hollowBiteAnimEnabled ||
            hollowSlashAnimEnabled ||
            hollowBodyAnimEnabled ||
            hollowReiatsuEnabled) &&
          currentMode === 'hollowMaker';
        const pauseMs = anyHollowAnim ? 80 : 16;
        frameId = window.setTimeout(cb, pauseMs);
      }
    };
    frameId = window.setTimeout(poll, 5);
  }

  function applyCurrentHollowJawState() {
    if (hollowBiteAnimEnabled) {
      for (let i = 0; i < activeBuiltHollows.length; i++) {
        const sample = evaluateBiteChompCycle(hollowBitePhase + i * 0.13);
        applyHollowBitePose(activeBuiltHollows[i].jawRig, sample);
      }
    } else if (hollowSlashAnimEnabled) {
      // Battle-roar jaw flare synced to the 3-hit berserker slash windups & finisher slam!
      for (let i = 0; i < activeBuiltHollows.length; i++) {
        const p = (((hollowSlashPhase + i * 0.15) % 1) + 1) % 1;
        const roar =
          p < 0.22
            ? Math.sin((p / 0.22) * Math.PI) * 0.72
            : p > 0.44 && p < 0.74
              ? Math.sin(((p - 0.44) / 0.30) * Math.PI) * 1.12
              : 0.14;
        applyHollowBitePose(activeBuiltHollows[i].jawRig, {
          jawOpen: roar,
          pincerSpread: roar * 0.95,
          headPitch: -0.14 * roar,
          headYaw: 0,
          headRoll: 0,
          upperFangLift: 0.018 * roar,
        });
      }
    } else if (hollowManualJawOpen > 0.001) {
      const open = THREE.MathUtils.clamp(hollowManualJawOpen, 0, 1);
      for (const h of activeBuiltHollows) {
        applyHollowBitePose(h.jawRig, {
          jawOpen: open,
          pincerSpread: open,
          headPitch: -0.1 * open,
          headYaw: 0,
          headRoll: 0,
          upperFangLift: 0.014 * open,
        });
      }
    } else {
      for (const h of activeBuiltHollows) {
        resetHollowBitePose(h.jawRig);
      }
    }
  }

  function applyCurrentHollowBodyState() {
    if (hollowSlashAnimEnabled) {
      for (let i = 0; i < activeBuiltHollows.length; i++) {
        applyHollowBodyPose(activeBuiltHollows[i].bodyRig, 'attack', hollowSlashPhase + i * 0.15);
      }
    } else if (hollowBodyAnimEnabled) {
      for (let i = 0; i < activeBuiltHollows.length; i++) {
        applyHollowBodyPose(activeBuiltHollows[i].bodyRig, 'walk', hollowBodyPhase + i * 0.17);
      }
    } else if (hollowBiteAnimEnabled) {
      // Full-body savage shonen predator lunge + claw-pin + death-roll thrash synced with jaw chomp!
      for (let i = 0; i < activeBuiltHollows.length; i++) {
        applyHollowBodyPose(activeBuiltHollows[i].bodyRig, 'bite', hollowBitePhase + i * 0.13);
      }
    } else {
      for (const h of activeBuiltHollows) {
        resetHollowBodyPose(h.bodyRig);
      }
    }
  }

  function syncHollowReiatsuTarget() {
    if (
      currentMode !== 'hollowMaker' ||
      !hollowReiatsuEnabled ||
      activeBuiltHollows.length === 0 ||
      activeHollowDnas.length === 0
    ) {
      reiatsuOverlay.setVisible(false);
      return;
    }
    const idx = Math.max(0, Math.min(activeBuiltHollows.length - 1, currentHollowSelectedIndex));
    const hero = activeBuiltHollows[idx];
    const dna = activeHollowDnas[idx];
    if (!hero || !dna) {
      reiatsuOverlay.setVisible(false);
      return;
    }
    reiatsuOverlay.setTarget(
      dna,
      {
        x: hero.root.position.x,
        z: hero.root.position.z,
        width: hero.widthMeters,
        height: hero.heightMeters,
        depth: hero.depthMeters,
      },
      {
        intensityScale: hollowReiatsuIntensity,
        combatSurge: hollowBiteAnimEnabled || hollowSlashAnimEnabled,
      },
    );
    reiatsuOverlay.setStyle(currentStyle);
    reiatsuOverlay.setVisible(true);
    reiatsuStageRoot.rotation.y = hollowMakerRoot.rotation.y;
  }

  function stepTransitions(dt: number): boolean {
    let needsMore = false;

    // Smooth camera preset glide
    if (camLerpActive) {
      const k = isSoftwareGl ? 1.0 : 1 - Math.exp(-7.5 * dt);
      camera.position.lerp(camTargetPos, k);
      controls.target.lerp(camTargetLook, k);
      if (
        camera.position.distanceTo(camTargetPos) < 0.04 &&
        controls.target.distanceTo(camTargetLook) < 0.04
      ) {
        camera.position.copy(camTargetPos);
        controls.target.copy(camTargetLook);
        camLerpActive = false;
      } else {
        needsMore = true;
      }
    }

    // Smooth gate & shoji articulation
    if (Math.abs(currentGatesOpen - targetGatesOpen) > 0.002) {
      const k = isSoftwareGl ? 1.0 : 1 - Math.exp(-6.5 * dt);
      currentGatesOpen = THREE.MathUtils.lerp(currentGatesOpen, targetGatesOpen, k);
      if (Math.abs(currentGatesOpen - targetGatesOpen) <= 0.003) {
        currentGatesOpen = targetGatesOpen;
      } else {
        needsMore = true;
      }
      for (const p of builtLevelPieces) applyArticulationToPiece(p, currentGatesOpen);
      if (activeInspectorBuilt) applyArticulationToPiece(activeInspectorBuilt, currentGatesOpen);
    }

    // Smooth exploded assembly layers in Inspector mode
    if (Math.abs(currentExplode - targetExplode) > 0.002) {
      const k = isSoftwareGl ? 1.0 : 1 - Math.exp(-8.0 * dt);
      currentExplode = THREE.MathUtils.lerp(currentExplode, targetExplode, k);
      if (Math.abs(currentExplode - targetExplode) <= 0.003) {
        currentExplode = targetExplode;
      } else {
        needsMore = true;
      }
      if (activeInspectorBuilt) applyExplodeToPiece(activeInspectorBuilt, currentExplode);
    }

    // Gentle turntable presentation spin in Hollow Maker mode (GPU path; software GL stays responsive)
    if (currentMode === 'hollowMaker' && hollowTurntableEnabled && !isSoftwareGl) {
      hollowMakerRoot.rotation.y += dt * 0.46;
      reiatsuStageRoot.rotation.y = hollowMakerRoot.rotation.y;
      needsMore = true;
    }

    // Live Hollow full-body savage bite lunge & chomp animation loop
    if (currentMode === 'hollowMaker' && hollowBiteAnimEnabled && activeBuiltHollows.length > 0) {
      const stepDt = isSoftwareGl ? 0.055 : dt;
      hollowBitePhase = (hollowBitePhase + stepDt / 1.05) % 1;
      applyCurrentHollowJawState();
      if (!hollowBodyAnimEnabled && !hollowSlashAnimEnabled) {
        applyCurrentHollowBodyState();
      }
      needsMore = true;
    }

    // Live Hollow 3-hit shonen berserker slash combo loop
    if (currentMode === 'hollowMaker' && hollowSlashAnimEnabled && activeBuiltHollows.length > 0) {
      const stepDt = isSoftwareGl ? 0.055 : dt;
      hollowSlashPhase = (hollowSlashPhase + stepDt / 1.12) % 1;
      applyCurrentHollowBodyState();
      if (!hollowBiteAnimEnabled) {
        applyCurrentHollowJawState();
      }
      needsMore = true;
    }

    // Live Hollow articulated body / limbs / legs / wings / tail predatory stalk loop
    if (currentMode === 'hollowMaker' && hollowBodyAnimEnabled && activeBuiltHollows.length > 0) {
      const stepDt = isSoftwareGl ? 0.055 : dt;
      hollowBodyPhase = (hollowBodyPhase + stepDt / 1.05) % 1;
      applyCurrentHollowBodyState();
      needsMore = true;
    }

    // Real-time GPU shader Reiatsu spiritual pressure pulsing overlay
    if (currentMode === 'hollowMaker' && hollowReiatsuEnabled && activeBuiltHollows.length > 0) {
      const stepDt = isSoftwareGl ? 0.065 : dt;
      reiatsuOverlay.update(stepDt);
      needsMore = true;
    }

    return needsMore;
  }

  function requestRender() {
    if (disposed) return;
    if (renderBusy) {
      renderDirty = true;
      return;
    }
    renderBusy = true;
    frameId = requestAnimationFrame(() => {
      if (disposed) return;
      renderDirty = false;
      const now = performance.now();
      const dt = Math.min(0.1, (now - lastTime) / 1000);
      lastTime = now;

      const stillAnimating = stepTransitions(dt);
      const dampingMoved = controls.update();
      renderer.render(scene, camera);

      const done = () => {
        renderBusy = false;
        if (disposed) return;
        if (renderDirty || stillAnimating || (!isSoftwareGl && dampingMoved)) {
          requestRender();
        }
      };

      if (isSoftwareGl) afterDraw(done);
      else done();
    });
  }

  controls.addEventListener('start', () => {
    camLerpActive = false;
  });
  controls.addEventListener('change', () => {
    requestRender();
  });

  function clearGroup(group: THREE.Group) {
    while (group.children.length > 0) {
      const child = group.children[0];
      group.remove(child);
      child.traverse((obj) => {
        if (obj instanceof THREE.Mesh || obj instanceof THREE.LineSegments) {
          obj.geometry?.dispose();
        }
      });
    }
  }

  function rebuildLevelGeometry() {
    clearGroup(levelRoot);
    builtLevelPieces = [];

    for (const item of placedPieces) {
      const built = buildKitPiece(item.pieceId, palette);
      const fp = getRotatedFootprint(item.pieceId, item.rot);
      const { x, z } = gridCellToWorldCenter(item.gx, item.gz, fp.w, fp.d);
      built.root.position.set(x, 0, z);
      built.root.rotation.y = -item.rot * (Math.PI / 2);
      built.root.userData.placedUid = item.uid;
      applyArticulationToPiece(built, currentGatesOpen);
      levelRoot.add(built.root);
      builtLevelPieces.push(built);
    }

    if (currentMode !== 'inspector') {
      cbRef.current.onStatsChange(countGeometryStats(levelRoot));
    }
    requestRender();
  }

  function rebuildInspectorPiece(pieceId: KitPieceId) {
    clearGroup(inspectorRoot);
    currentInspectorPieceId = pieceId;
    const built = buildKitPiece(pieceId, palette);
    applyArticulationToPiece(built, currentGatesOpen);
    applyExplodeToPiece(built, currentExplode);
    inspectorRoot.add(built.root);
    activeInspectorBuilt = built;

    // Resize turntable ring cleanly to piece footprint
    const spec = KIT_PIECE_MAP[pieceId];
    const radius = Math.max(spec.gridW, spec.gridD) * GRID_UNIT * 0.62 + 1.0;
    turntableGroup.scale.setScalar(radius / 5.0);

    if (currentMode === 'inspector') {
      cbRef.current.onStatsChange(countGeometryStats(inspectorRoot));
    }
    requestRender();
  }

  function focusInspectorCamera(pieceId: KitPieceId) {
    const spec = KIT_PIECE_MAP[pieceId];
    const dist = spec.inspectorDistance;
    camTargetPos.set(dist * 0.68, spec.inspectorTargetY + dist * 0.34, dist * 0.74);
    camTargetLook.set(0, spec.inspectorTargetY * 0.85, 0);
    camLerpActive = true;
    requestRender();
  }

  function clearHollows() {
    for (const h of activeBuiltHollows) {
      hollowMakerRoot.remove(h.root);
      h.dispose();
    }
    activeBuiltHollows = [];
    activeHollowDnas = [];
    reiatsuOverlay.setVisible(false);
    clearGroup(hollowMakerRoot);
  }

  function applyHollowCameraView(view: HollowCameraViewId, instant = false) {
    currentHollowCameraView = view;
    if (activeBuiltHollows.length === 0) return;

    // Reset stage turntable angle so canonical angles (Mask, Back, Side, Hero) always align cleanly
    hollowMakerRoot.rotation.y = 0;
    reiatsuStageRoot.rotation.y = 0;
    hollowMakerRoot.updateMatrixWorld(true);

    const vFovRad = THREE.MathUtils.degToRad(camera.fov);

    if (currentHollowViewMode === 'lineup' && activeBuiltHollows.length > 1 && view === 'hero') {
      const hFovRad = 2 * Math.atan(Math.tan(vFovRad / 2) * Math.max(1.0, camera.aspect));
      const distByWidth = (lastLineupTotalWidth * 0.58) / Math.tan(hFovRad / 2);
      const distByHeight = (lastLineupMaxH * 0.85) / Math.tan(vFovRad / 2);
      const dist = Math.max(17.5, distByWidth, distByHeight);
      camTargetPos.set(0, lastLineupMaxH * 0.52 + dist * 0.14, dist * 1.02);
      camTargetLook.set(0, lastLineupMaxH * 0.38, -0.5);
    } else {
      const idx = Math.max(0, Math.min(activeBuiltHollows.length - 1, currentHollowSelectedIndex));
      const hero = activeBuiltHollows[idx];
      const cx = hero.root.position.x;
      const cz = hero.root.position.z;
      const maxDim = Math.max(hero.heightMeters, hero.widthMeters * 0.85, hero.depthMeters * 0.85);
      const dist = Math.max(6.4, (maxDim * 0.9) / Math.tan(vFovRad / 2));
      const lookY = hero.heightMeters * 0.45;

      if (view === 'mask') {
        const maskWorld = hero.maskCenter.clone();
        hero.root.localToWorld(maskWorld);
        const maskDist = Math.max(2.7, hero.heightMeters * 0.48);
        const rotY = hero.root.rotation.y;
        const fx = Math.sin(rotY);
        const fz = Math.cos(rotY);
        const rx = Math.cos(rotY);
        const rz = -Math.sin(rotY);
        camTargetPos.set(
          maskWorld.x + fx * maskDist * 0.95 + rx * maskDist * 0.28,
          maskWorld.y + maskDist * 0.04,
          maskWorld.z + fz * maskDist * 0.95 + rz * maskDist * 0.28,
        );
        camTargetLook.set(maskWorld.x, maskWorld.y - maskDist * 0.08, maskWorld.z);
      } else if (view === 'back') {
        camTargetPos.set(cx - dist * 0.42, lookY + dist * 0.16, cz - dist * 0.92);
        camTargetLook.set(cx, lookY, cz);
      } else if (view === 'profile') {
        camTargetPos.set(cx + dist * 0.98, lookY + dist * 0.08, cz + dist * 0.16);
        camTargetLook.set(cx, lookY, cz);
      } else {
        // Default Hero 3/4 view
        camTargetPos.set(cx + dist * 0.48, lookY + dist * 0.14, cz + dist * 0.92);
        camTargetLook.set(cx, lookY, cz);
      }
    }

    if (isSoftwareGl || instant) {
      camera.position.copy(camTargetPos);
      controls.target.copy(camTargetLook);
      controls.update();
      camLerpActive = false;
      renderer.render(scene, camera);
    } else {
      camLerpActive = true;
    }
    requestRender();
  }

  function rebuildHollowStage(
    dnas: HollowDNA[],
    viewMode: HollowViewMode,
    selectedIndex = 0,
  ) {
    const viewModeChanged = viewMode !== currentHollowViewMode;
    currentHollowViewMode = viewMode;
    currentHollowSelectedIndex = selectedIndex;
    clearHollows();
    hollowMakerRoot.rotation.y = 0;
    reiatsuStageRoot.rotation.y = 0;

    const list = viewMode === 'lineup' ? dnas : dnas.slice(0, 1);
    const builtList = list.map((d) => buildHollowCreature(d, palette));
    activeBuiltHollows = builtList;
    activeHollowDnas = list;

    if (builtList.length === 0) {
      requestRender();
      return;
    }

    if (viewMode === 'single' || builtList.length === 1) {
      const hero = builtList[0];
      hollowMakerRoot.add(hero.root);

      // Soft radial-gradient grounded contact shadow beneath Hollow
      const shadowR = Math.max(1.5, Math.max(hero.widthMeters, hero.depthMeters) * 0.62);
      const shadowDisc = new THREE.Mesh(
        new THREE.PlaneGeometry(shadowR * 2, shadowR * 2),
        contactShadowMat,
      );
      shadowDisc.rotation.x = -Math.PI / 2;
      shadowDisc.position.y = 0.022;
      shadowDisc.userData.isStageProp = true;
      hollowMakerRoot.add(shadowDisc);

      hollowArenaRing.position.set(0, 0.035, 0);
      hollowArenaRing.scale.setScalar(Math.max(0.55, shadowR / 4.2));
      currentHollowSelectedIndex = 0;
    } else {
      // Arrange 5-Hollow lineup with dynamic width-aware spacing & full horizontal FOV framing
      const gap = 1.4;
      const widths = builtList.map((h) => Math.max(2.4, h.widthMeters));
      const totalWidth = widths.reduce((acc, w) => acc + w, 0) + gap * (builtList.length - 1);
      lastLineupTotalWidth = totalWidth;
      let cursorX = -totalWidth / 2;
      let maxH = 4.0;
      let selX = 0;
      let selZ = 0;
      let selR = 2.0;

      for (let i = 0; i < builtList.length; i++) {
        const h = builtList[i];
        const slotW = widths[i];
        const x = cursorX + slotW / 2;
        cursorX += slotW + gap;
        const norm = builtList.length > 1 ? (i / (builtList.length - 1)) * 2 - 1 : 0;
        const z = -Math.abs(norm) * 2.0;
        const rotY = -norm * 0.22;

        h.root.position.set(x, 0, z);
        h.root.rotation.y = rotY;
        h.root.userData.hollowLineupIndex = i;
        h.root.traverse((obj) => {
          obj.userData.hollowLineupIndex = i;
        });
        hollowMakerRoot.add(h.root);

        const shadowR = Math.max(1.3, Math.max(h.widthMeters, h.depthMeters) * 0.56);
        const shadowDisc = new THREE.Mesh(
          new THREE.PlaneGeometry(shadowR * 2, shadowR * 2),
          contactShadowMat,
        );
        shadowDisc.rotation.x = -Math.PI / 2;
        shadowDisc.position.set(x, 0.022, z);
        shadowDisc.userData.isStageProp = true;
        hollowMakerRoot.add(shadowDisc);

        maxH = Math.max(maxH, h.heightMeters);
        if (i === selectedIndex) {
          selX = x;
          selZ = z;
          selR = shadowR;
        }
      }

      lastLineupMaxH = maxH;
      hollowArenaRing.position.set(selX, 0.035, selZ);
      hollowArenaRing.scale.setScalar(Math.max(0.5, selR / 4.2));
    }

    if (!currentOutlinesVisible) {
      hollowMakerRoot.traverse((obj) => {
        if (obj.userData?.isInkOutline) {
          obj.visible = false;
        }
      });
    }

    applyCurrentHollowJawState();
    applyCurrentHollowBodyState();
    syncHollowReiatsuTarget();

    if (currentMode === 'hollowMaker') {
      cbRef.current.onStatsChange(countGeometryStats(hollowMakerRoot));
    }

    const nextCamView: HollowCameraViewId =
      viewModeChanged || viewMode === 'lineup' ? 'hero' : currentHollowCameraView;
    applyHollowCameraView(nextCamView, isSoftwareGl);
  }

  // Interactive Pointer Raycasting for Level Builder Mode
  let pointerDownPos = { x: 0, y: 0 };
  let lastHoverKey = '';

  function computeGridHit(ev: PointerEvent): {
    cellX: number;
    cellZ: number;
    gx: number;
    gz: number;
    w: number;
    d: number;
    valid: boolean;
    hitPiece: PlacedPiece | null;
  } | null {
    const rect = renderer.domElement.getBoundingClientRect();
    _ndc.x = ((ev.clientX - rect.left) / rect.width) * 2 - 1;
    _ndc.y = -((ev.clientY - rect.top) / rect.height) * 2 + 1;
    _raycaster.setFromCamera(_ndc, camera);
    const hit = _raycaster.ray.intersectPlane(_groundPlane, _hitPoint);
    if (!hit) return null;

    const halfW = (GRID_COLS * GRID_UNIT) / 2;
    const halfD = (GRID_ROWS * GRID_UNIT) / 2;
    if (Math.abs(_hitPoint.x) > halfW || Math.abs(_hitPoint.z) > halfD) {
      return null;
    }

    const cellX = Math.max(0, Math.min(GRID_COLS - 1, Math.floor((_hitPoint.x + halfW) / GRID_UNIT)));
    const cellZ = Math.max(0, Math.min(GRID_ROWS - 1, Math.floor((_hitPoint.z + halfD) / GRID_UNIT)));
    const hitPiece = findPieceAtCell(placedPieces, cellX, cellZ);

    const fp = getRotatedFootprint(builderPieceId, builderRot);
    const { gx, gz } = worldPointToGridOrigin(_hitPoint.x, _hitPoint.z, fp.w, fp.d);
    const valid = canPlacePiece(placedPieces, builderPieceId, gx, gz, builderRot);

    return { cellX, cellZ, gx, gz, w: fp.w, d: fp.d, valid, hitPiece };
  }

  function updateGhostPreview(ev: PointerEvent) {
    if (currentMode !== 'builder') {
      if (ghostGroup.visible) {
        ghostGroup.visible = false;
        requestRender();
      }
      return;
    }

    const info = computeGridHit(ev);
    if (!info) {
      if (ghostGroup.visible) {
        ghostGroup.visible = false;
        lastHoverKey = '';
        requestRender();
      }
      return;
    }

    const key = `${builderTool}:${builderPieceId}:${builderRot}:${info.gx}:${info.gz}:${info.cellX}:${info.cellZ}:${info.valid}:${info.hitPiece?.uid ?? ''}`;
    if (key === lastHoverKey) return;
    lastHoverKey = key;

    if (builderTool === 'erase') {
      if (info.hitPiece) {
        const fp = getRotatedFootprint(info.hitPiece.pieceId, info.hitPiece.rot);
        const spec = KIT_PIECE_MAP[info.hitPiece.pieceId];
        const center = gridCellToWorldCenter(info.hitPiece.gx, info.hitPiece.gz, fp.w, fp.d);
        ghostGroup.position.set(center.x, 0, center.z);
        ghostBox.scale.set(fp.w * GRID_UNIT - 0.12, spec.heightM * 0.72, fp.d * GRID_UNIT - 0.12);
        ghostBox.position.y = spec.heightM * 0.36;
        ghostBox.material = ghostMatInvalid;
        ghostFootprint.scale.set(fp.w * GRID_UNIT - 0.08, fp.d * GRID_UNIT - 0.08, 1);
        (ghostFootprint.material as THREE.MeshBasicMaterial).color.setHex(0xdc2626);
        ghostGroup.visible = true;
      } else {
        ghostGroup.visible = false;
      }
    } else {
      const spec = KIT_PIECE_MAP[builderPieceId];
      const center = gridCellToWorldCenter(info.gx, info.gz, info.w, info.d);
      ghostGroup.position.set(center.x, 0, center.z);
      ghostBox.scale.set(info.w * GRID_UNIT - 0.14, spec.heightM * 0.68, info.d * GRID_UNIT - 0.14);
      ghostBox.position.y = spec.heightM * 0.34;
      ghostBox.material = info.valid ? ghostMatValid : ghostMatInvalid;
      ghostFootprint.scale.set(info.w * GRID_UNIT - 0.08, info.d * GRID_UNIT - 0.08, 1);
      (ghostFootprint.material as THREE.MeshBasicMaterial).color.setHex(
        info.valid ? 0x16a34a : 0xdc2626,
      );
      ghostGroup.visible = true;
    }

    requestRender();
  }

  const onPointerMove = (ev: PointerEvent) => {
    if (currentMode !== 'builder') return;
    updateGhostPreview(ev);
  };

  const onPointerDown = (ev: PointerEvent) => {
    pointerDownPos = { x: ev.clientX, y: ev.clientY };
  };

  const onPointerUp = (ev: PointerEvent) => {
    if (ev.button !== 0) return;
    const dist = Math.hypot(ev.clientX - pointerDownPos.x, ev.clientY - pointerDownPos.y);
    if (dist > 6) return; // Ignore orbit drags

    if (
      currentMode === 'hollowMaker' &&
      currentHollowViewMode === 'lineup' &&
      activeBuiltHollows.length > 1
    ) {
      const rect = renderer.domElement.getBoundingClientRect();
      _ndc.x = ((ev.clientX - rect.left) / rect.width) * 2 - 1;
      _ndc.y = -((ev.clientY - rect.top) / rect.height) * 2 + 1;
      _raycaster.setFromCamera(_ndc, camera);
      const hits = _raycaster.intersectObjects(hollowMakerRoot.children, true);
      for (const hit of hits) {
        if (hit.object.userData?.isInkOutline || hit.object.userData?.isStageProp) continue;
        const idx = hit.object.userData?.hollowLineupIndex;
        if (typeof idx === 'number') {
          cbRef.current.onHollowLineupClick?.(idx);
          return;
        }
      }
      return;
    }

    if (currentMode !== 'builder') return;

    const info = computeGridHit(ev);
    if (!info) return;

    if (builderTool === 'erase' || ev.shiftKey) {
      if (info.hitPiece) {
        cbRef.current.onBuilderErase(info.hitPiece.uid);
      }
    } else if (info.valid) {
      cbRef.current.onBuilderPlace(builderPieceId, info.gx, info.gz, builderRot);
    }
  };

  renderer.domElement.addEventListener('pointermove', onPointerMove);
  renderer.domElement.addEventListener('pointerdown', onPointerDown);
  renderer.domElement.addEventListener('pointerup', onPointerUp);

  // Resize Observer
  const onResize = () => {
    const w = container.clientWidth || window.innerWidth;
    const h = container.clientHeight || window.innerHeight;
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
    renderer.setSize(w, h, false);
    requestRender();
  };
  window.addEventListener('resize', onResize);

  // Initial Build & Atmosphere
  levelRoot.name =
    initialRealm === 'huecoMundo'
      ? 'HuecoMundo_LasNoches_Level'
      : initialRealm === 'huecoMundoInterior'
        ? 'HuecoMundo_Interiors_Level'
        : initialRealm === 'karakura'
          ? 'KarakuraTown_MangaInk_Level'
          : initialRealm === 'karakuraInterior'
            ? 'KarakuraTown_Interiors_Level'
            : initialRealm === 'soulSocietyInterior'
              ? 'SoulSociety_Interiors_Level'
              : 'SoulSociety_Seireitei_Level';
  applyAtmosphere(currentStyle, currentRealm);
  rebuildLevelGeometry();
  if (!isSoftwareGl) {
    renderer.compile(scene, camera);
  }
  renderer.render(scene, camera);
  requestRender();

  return {
    setRealm: (realm: RealmId) => {
      currentRealm = realm;
      plazaMesh.material = groundMaterialForRealm(realm);
      levelRoot.name =
        realm === 'huecoMundo'
          ? 'HuecoMundo_LasNoches_Level'
          : realm === 'huecoMundoInterior'
            ? 'HuecoMundo_Interiors_Level'
            : realm === 'karakura'
              ? 'KarakuraTown_MangaInk_Level'
              : realm === 'karakuraInterior'
                ? 'KarakuraTown_Interiors_Level'
                : realm === 'soulSocietyInterior'
                  ? 'SoulSociety_Interiors_Level'
                  : 'SoulSociety_Seireitei_Level';
      horizon.group.visible = !isInteriorRealm(realm);
      petals.mesh.visible = realm === 'soulSociety' && currentMode !== 'inspector';
      huecoMoon.group.visible = realm === 'huecoMundo' && currentMode !== 'inspector';
      updateHuecoMoonPlacement(false);
      applyAtmosphere(currentStyle, currentRealm);
      requestRender();
    },

    setMode: (mode: StudioMode, inspectorPieceId?: KitPieceId) => {
      currentMode = mode;
      const isInsp = mode === 'inspector';
      const isBuild = mode === 'builder';
      const isHollow = mode === 'hollowMaker';

      levelRoot.visible = !isInsp && !isHollow;
      inspectorRoot.visible = isInsp;
      hollowMakerRoot.visible = isHollow;
      hollowArenaRing.visible = isHollow;
      turntableGroup.visible = isInsp;
      gridOverlay.visible = isBuild;
      controls.minDistance = isHollow ? 1.8 : 4.5;
      if (!isHollow) {
        hollowTurntableEnabled = false;
        hollowBiteAnimEnabled = false;
        hollowSlashAnimEnabled = false;
        hollowBodyAnimEnabled = false;
        hollowManualJawOpen = 0;
        hollowMakerRoot.rotation.y = 0;
        reiatsuStageRoot.rotation.y = 0;
      }
      plazaMesh.material = isHollow ? palette.huecoSand : groundMaterialForRealm(currentRealm);
      horizon.group.visible = isHollow ? true : !isInteriorRealm(currentRealm);
      petals.mesh.visible = currentRealm === 'soulSociety' && !isInsp && !isHollow;
      huecoMoon.group.visible = (currentRealm === 'huecoMundo' && !isInsp) || isHollow;
      updateHuecoMoonPlacement(isHollow);
      if (!isBuild) ghostGroup.visible = false;
      applyAtmosphere(currentStyle, currentRealm);
      syncHollowReiatsuTarget();

      if (isHollow) {
        cbRef.current.onStatsChange(countGeometryStats(hollowMakerRoot));
      } else if (isInsp) {
        const targetId = inspectorPieceId ?? currentInspectorPieceId;
        rebuildInspectorPiece(targetId);
        focusInspectorCamera(targetId);
      } else {
        cbRef.current.onStatsChange(countGeometryStats(levelRoot));
        if (isBuild) {
          camTargetPos.set(30, 44, 34);
          camTargetLook.set(0, 0.5, 0);
          camLerpActive = true;
        } else if (isInteriorRealm(currentRealm)) {
          camTargetPos.set(36, 36, 42);
          camTargetLook.set(0, 0.8, 1.0);
          camLerpActive = true;
        } else {
          camTargetPos.set(...heroPreset.position);
          camTargetLook.set(...heroPreset.target);
          camLerpActive = true;
        }
      }
      requestRender();
    },

    setPlacedPieces: (pieces: PlacedPiece[]) => {
      placedPieces = pieces;
      lastHoverKey = '';
      rebuildLevelGeometry();
    },

    setBuilderConfig: (tool: BuilderTool, pieceId: KitPieceId, rot: 0 | 1 | 2 | 3) => {
      builderTool = tool;
      builderPieceId = pieceId;
      builderRot = rot;
      lastHoverKey = '';
      requestRender();
    },

    setStyle: (style: InkStyleId, screentone: boolean) => {
      currentStyle = style;
      currentScreentone = screentone;
      palette.applyStyle(style, currentScreentone);
      applyAtmosphere(style, currentRealm);
      reiatsuOverlay.setStyle(style);
      requestRender();
    },

    setOutlinesVisible: (visible: boolean) => {
      currentOutlinesVisible = visible;
      palette.setOutlinesVisible(visible);
      hollowMakerRoot.traverse((obj) => {
        if (obj.userData?.isInkOutline) {
          obj.visible = visible;
        }
      });
      requestRender();
    },

    setGatesOpen: (open: boolean) => {
      targetGatesOpen = open ? 1 : 0;
      requestRender();
    },

    setExplodeAmount: (val: number) => {
      targetExplode = THREE.MathUtils.clamp(val, 0, 1);
      requestRender();
    },

    setCameraPreset: (presetId: CameraPresetId) => {
      const preset = DIORAMA_CAMERA_PRESETS.find((p) => p.id === presetId) ?? DIORAMA_CAMERA_PRESETS[0];
      camTargetPos.set(...preset.position);
      camTargetLook.set(...preset.target);
      camLerpActive = true;
      requestRender();
    },

    exportActiveLevelGlb: (levelName?: string) => downloadAssembledLevelGlb(levelRoot, levelName),

    exportSinglePieceGlb: (pieceId: KitPieceId) => downloadSingleKitPieceGlb(pieceId, palette),

    exportCompleteKitZip: (placed: PlacedPiece[], realm: RealmId) =>
      downloadFullModularKitZip(palette, placed, realm),

    setHollows: (dnas: HollowDNA[], viewMode: HollowViewMode, selectedIndex = 0) => {
      rebuildHollowStage(dnas, viewMode, selectedIndex);
    },

    setHollowCameraView: (view: HollowCameraViewId) => {
      applyHollowCameraView(view);
    },

    setHollowTurntable: (enabled: boolean) => {
      hollowTurntableEnabled = enabled;
      if (enabled && isSoftwareGl) {
        // Under headless software WebGL, step rotation cleanly by 35° instead of spinning continuously
        hollowMakerRoot.rotation.y += Math.PI / 5;
        reiatsuStageRoot.rotation.y = hollowMakerRoot.rotation.y;
        renderer.render(scene, camera);
      } else if (!enabled) {
        hollowMakerRoot.rotation.y = 0;
        reiatsuStageRoot.rotation.y = 0;
        if (isSoftwareGl) renderer.render(scene, camera);
      }
      requestRender();
    },

    setHollowBiteAnim: (enabled: boolean) => {
      hollowBiteAnimEnabled = enabled;
      if (enabled) {
        // Start right at the coiled peak unhinged gape moments before the supersonic bite lunge!
        hollowBitePhase = 0.39;
        lastTime = performance.now();
      }
      applyCurrentHollowJawState();
      applyCurrentHollowBodyState();
      syncHollowReiatsuTarget();
      if (isSoftwareGl) {
        renderer.render(scene, camera);
      }
      requestRender();
    },

    setHollowSlashAnim: (enabled: boolean) => {
      hollowSlashAnimEnabled = enabled;
      if (enabled) {
        // Start right on the explosive windup into Hit 1 overhead cleave!
        hollowSlashPhase = 0.16;
        lastTime = performance.now();
      }
      applyCurrentHollowBodyState();
      applyCurrentHollowJawState();
      syncHollowReiatsuTarget();
      if (isSoftwareGl) {
        renderer.render(scene, camera);
      }
      requestRender();
    },

    setHollowBodyAnim: (enabled: boolean) => {
      hollowBodyAnimEnabled = enabled;
      if (enabled) {
        // Start mid-stride / mid-skitter / mid-slither so articulated limb motion reads immediately
        hollowBodyPhase = 0.22;
        lastTime = performance.now();
      }
      applyCurrentHollowBodyState();
      if (isSoftwareGl) {
        renderer.render(scene, camera);
      }
      requestRender();
    },

    setHollowJawOpen: (open01: number) => {
      hollowManualJawOpen = THREE.MathUtils.clamp(open01, 0, 1);
      if (hollowManualJawOpen > 0) {
        hollowBiteAnimEnabled = false;
      }
      applyCurrentHollowJawState();
      if (isSoftwareGl) {
        renderer.render(scene, camera);
      }
      requestRender();
    },

    setHollowReiatsu: (enabled: boolean, intensityScale?: number) => {
      hollowReiatsuEnabled = enabled;
      if (typeof intensityScale === 'number') {
        hollowReiatsuIntensity = THREE.MathUtils.clamp(intensityScale, 0, 1.5);
      }
      if (enabled) {
        lastTime = performance.now();
      }
      syncHollowReiatsuTarget();
      if (isSoftwareGl) {
        renderer.render(scene, camera);
      }
      requestRender();
    },

    exportHollowGlb: (dna: HollowDNA) => downloadSingleHollowGlb(dna, palette),

    exportHollowBatchZip: (dnas: HollowDNA[], packLabel?: string) =>
      downloadHollowPackZip(dnas, palette, packLabel),

    dispose: () => {
      disposed = true;
      cancelAnimationFrame(frameId);
      clearTimeout(frameId);
      window.removeEventListener('resize', onResize);
      renderer.domElement.removeEventListener('pointermove', onPointerMove);
      renderer.domElement.removeEventListener('pointerdown', onPointerDown);
      renderer.domElement.removeEventListener('pointerup', onPointerUp);
      renderer.domElement.removeEventListener('webglcontextlost', onContextLost);
      controls.dispose();
      clearGroup(levelRoot);
      clearGroup(inspectorRoot);
      clearHollows();
      reiatsuOverlay.dispose();
      textures.dispose();
      karakuraTextures.dispose();
      huecoTextures.dispose();
      interiorTextures.dispose();
      interiorFloorMat.dispose();
      contactShadowMat.dispose();
      contactShadowTex.dispose();
      palette.dispose();
      envTex.dispose();
      renderer.dispose();
      if (renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement);
      }
    },
  };
}
