import { useCallback, useEffect, useRef, useState } from 'react';
import {
  CameraPresetId,
  getDefaultVillageConfig,
  getPiecesForVillage,
  InkStyleId,
  MAJOR_VILLAGES,
  NarutoPieceId,
  nextRotation,
  PlacedPiece,
  STARTER_LAYOUTS,
  StarterLayoutId,
  StudioMode,
  VillageId,
} from './naruto/narutoKitSpecs';
import {
  downloadAllKitsUnityPuertsZip,
  downloadAssembledVillageGlb,
  downloadFullVillageKitZip,
  downloadSingleNarutoPieceGlb,
  downloadUnityPuertsBridgeZip,
  exportSinglePieceGlbBase64,
  formatFileSize,
  NarutoMeshStats,
} from './naruto/exportNarutoGlb';
import {
  buildMasterUnityManifest,
  getVillageExportFolder,
} from './unity/shinobiUnityBridgeSpec';
import {
  BuilderTool,
  createNarutoStudioScene,
  NarutoSceneHandle,
} from './naruto/narutoScene';
import {
  evaluateTimeOfDayLighting,
  getTimeOfDayPhaseInfo,
  rgbToCssHex,
} from './naruto/timeOfDayLighting';
import {
  computeLinePlacements,
  createStarterOpenWorldProject,
  createTerrainFromTemplate,
  deserializeOpenWorldProject,
  expandLayoutStamp,
  exportOpenWorldToBlueprint,
  exportVillagePiecesToBlueprint,
  generateScatterPlacements,
  instantiateBlueprintOntoWorld,
  normalizeShadowConfig,
  OpenWorldBlueprintSchematic,
  OpenWorldProject,
  OpenWorldShadowConfig,
  regroundWorldAssetsToTerrain,
  SerializedOpenWorldProject,
  serializeOpenWorldProject,
  TerrainTemplateId,
  WorldDistrictMarker,
  WorldPlacedAsset,
} from './world/openWorldModel';
import {
  downloadBlueprintSchematicJson,
  downloadOpenWorldProjectJson,
  downloadOpenWorldTerrainGlb,
  downloadUnityOpenWorldZip,
} from './world/exportOpenWorldUnity';
import {
  buildOpenWorldFromTemplate,
  buildSchematicFromTemplate,
  TemplateCategory,
} from './world/templateLibrary';
import {
  OpenWorldNavigationMode,
  OpenWorldShadowStats,
  OpenWorldToolConfig,
} from './world/openWorldRenderer';
import {
  AmegakureCameraViewpoint,
  buildHiddenRainOpenWorld,
  HIDDEN_RAIN_VIEWPOINTS,
} from './world/hiddenRainWorld';
import { AME_WALK_SPAWN_PRESETS } from './world/ameWalkPhysics';
import {
  AmegakureResolvedVenue,
  InteriorCameraPresetId,
  InteriorDetailHotspot,
} from './world/amegakureVenueInteriors';
import { InteriorRainAudioEngine } from './world/interiorRainAudio';
import type { AmeInteriorThemeId } from './world/buildAmegakureInteriorStage';
import { OpenWorldDockTab } from './components/OpenWorldControls';
import { NarutoDockTab, NarutoStudioHUD } from './components/NarutoStudioHUD';
import { ReferenceGalleryModal } from './components/ReferenceGalleryModal';

const OPEN_WORLD_DRAFT_STORAGE_KEY = 'hidden_rain_open_world_v6';

const DISTRICT_COLORS = ['#f59e0b', '#ef4444', '#38bdf8', '#22c55e', '#a855f7', '#ec4899'];

function cloneOpenWorldProject(proj: OpenWorldProject): OpenWorldProject {
  return {
    ...proj,
    terrain: {
      ...proj.terrain,
      heights: new Float32Array(proj.terrain.heights),
      splats: new Uint8Array(proj.terrain.splats),
    },
    assets: proj.assets.map((a) => ({ ...a })),
    districts: proj.districts.map((d) => ({ ...d })),
    shadowConfig: {
      ...proj.shadowConfig,
      cascadeSplits4: [...proj.shadowConfig.cascadeSplits4],
    },
  };
}

function loadInitialOpenWorldProject(): OpenWorldProject {
  if (typeof window !== 'undefined') {
    try {
      const raw = window.localStorage.getItem(OPEN_WORLD_DRAFT_STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw) as SerializedOpenWorldProject;
        if (parsed?.terrain?.heightsB64 && parsed?.terrain?.splatsB64) {
          return deserializeOpenWorldProject(parsed);
        }
      }
    } catch {
      // Ignore malformed draft and fall back to the 1:1 Hidden Rain Village world
    }
  }
  return buildHiddenRainOpenWorld();
}

export default function App() {
  const mountRef = useRef<HTMLDivElement | null>(null);
  const sceneRef = useRef<NarutoSceneHandle | null>(null);

  const initialVillage: VillageId = 'hiddenRain';
  const initialCfg = getDefaultVillageConfig(initialVillage);

  const [village, setVillage] = useState<VillageId>(initialVillage);
  const [villageNotice, setVillageNotice] = useState<string | null>(null);
  const [mode, setMode] = useState<StudioMode>('world');
  const [activeTab, setActiveTab] = useState<NarutoDockTab>('catalog');
  const [dockCollapsed, setDockCollapsed] = useState(true);
  const [activeViewpointId, setActiveViewpointId] = useState<string>(HIDDEN_RAIN_VIEWPOINTS[0].id);
  const [refsGalleryOpen, setRefsGalleryOpen] = useState(false);

  const [inspectorPieceId, setInspectorPieceId] = useState<NarutoPieceId>(
    initialCfg.inspectorPieceId,
  );
  const [placedPieces, setPlacedPieces] = useState<PlacedPiece[]>(
    () => STARTER_LAYOUTS[initialCfg.layoutId].pieces,
  );
  const [undoStack, setUndoStack] = useState<PlacedPiece[][]>([]);
  const [activeLayoutId, setActiveLayoutId] = useState<StarterLayoutId | 'custom'>(
    initialCfg.layoutId,
  );

  const [builderTool, setBuilderTool] = useState<BuilderTool>('place');
  const [builderPieceId, setBuilderPieceId] = useState<NarutoPieceId>(initialCfg.builderPieceId);
  const [builderRot, setBuilderRot] = useState<0 | 1 | 2 | 3>(0);

  const [inkStyle, setInkStyle] = useState<InkStyleId>('colorSpread');
  const [timeOfDay, setTimeOfDay] = useState<number>(0);
  const [outlinesEnabled, setOutlinesEnabled] = useState(true);
  const [showScaleRef, setShowScaleRef] = useState(true);
  const [gatesOpen, setGatesOpen] = useState(false);
  const [explodeAmount, setExplodeAmount] = useState(0);
  const [activeCameraPreset, setActiveCameraPreset] = useState<CameraPresetId>('hero');

  const [stats, setStats] = useState<NarutoMeshStats | null>(null);
  const [exportingKey, setExportingKey] = useState<string | null>(null);
  const [exportProgress, setExportProgress] = useState<string | null>(null);
  const [exportStatus, setExportStatus] = useState<{ kind: 'success' | 'error'; text: string } | null>(
    null,
  );
  const [contextLost, setContextLost] = useState(false);

  // Open World Map Builder state (boots straight into 1:1 Hidden Rain Village)
  const [worldProject, setWorldProject] = useState<OpenWorldProject>(loadInitialOpenWorldProject);
  const [worldUndoStack, setWorldUndoStack] = useState<OpenWorldProject[]>([]);
  const [worldTab, setWorldTab] = useState<OpenWorldDockTab>('districts');
  const [worldShadowStats, setWorldShadowStats] = useState<OpenWorldShadowStats | null>(null);
  const [templateLibraryOpen, setTemplateLibraryOpen] = useState(false);
  const [, setTemplateLibraryCategory] = useState<TemplateCategory>('all');
  const [worldCameraTarget, setWorldCameraTarget] = useState<{ x: number; z: number }>({
    x: 0,
    z: -138,
  });
  const [worldToolConfig, setWorldToolConfig] = useState<OpenWorldToolConfig>({
    tool: 'explore',
    pieceId: 'ameTieredSteelHighrise',
    stampLayoutId: 'ameCitadelSkyline',
    rotDeg: 0,
    scale: 1,
    yOffset: 0,
    snapStepM: 6,
    brushRadiusM: 28,
    brushStrength: 4.5,
    paintLayer: 2,
    showChunkGrid: false,
  });
  const [resolvedVenues, setResolvedVenues] = useState<AmegakureResolvedVenue[]>([]);
  const [hoveredVenue, setHoveredVenue] = useState<AmegakureResolvedVenue | null>(null);
  const [activeVenueInterior, setActiveVenueInterior] = useState<AmegakureResolvedVenue | null>(null);
  const [interiorCameraPreset, setInteriorCameraPreset] =
    useState<InteriorCameraPresetId>('cutaway');
  const [activeInteriorHotspotId, setActiveInteriorHotspotId] = useState<string | null>(null);
  const [interiorAudioEnabled, setInteriorAudioEnabled] = useState(false);
  const [worldNavMode, setWorldNavMode] = useState<OpenWorldNavigationMode>('fly');
  const [activeWalkSpotId, setActiveWalkSpotId] = useState<string>(AME_WALK_SPAWN_PRESETS[0].id);

  const interiorAudioRef = useRef<InteriorRainAudioEngine | null>(null);
  const uidCounter = useRef(100);
  const worldUidCounter = useRef(1000);
  const placedRef = useRef(placedPieces);
  placedRef.current = placedPieces;
  const modeRef = useRef(mode);
  modeRef.current = mode;
  const worldProjectRef = useRef(worldProject);
  worldProjectRef.current = worldProject;
  const worldToolRef = useRef(worldToolConfig);
  worldToolRef.current = worldToolConfig;
  const timeOfDayRef = useRef(timeOfDay);
  timeOfDayRef.current = timeOfDay;
  const activeVenueInteriorRef = useRef<AmegakureResolvedVenue | null>(activeVenueInterior);
  activeVenueInteriorRef.current = activeVenueInterior;
  const worldNavModeRef = useRef<OpenWorldNavigationMode>(worldNavMode);
  worldNavModeRef.current = worldNavMode;

  useEffect(() => {
    return () => {
      interiorAudioRef.current?.dispose();
      interiorAudioRef.current = null;
    };
  }, []);

  const commitPieces = useCallback((next: PlacedPiece[], layout: StarterLayoutId | 'custom') => {
    setUndoStack((stack) => [...stack.slice(-19), placedRef.current]);
    setPlacedPieces(next);
    setActiveLayoutId(layout);
    sceneRef.current?.setPlacedPieces(next);
  }, []);

  const handleBuilderPlace = useCallback(
    (pieceId: NarutoPieceId, gx: number, gz: number, rot: 0 | 1 | 2 | 3) => {
      uidCounter.current += 1;
      const newPiece: PlacedPiece = {
        uid: `kumo-${uidCounter.current}`,
        pieceId,
        gx,
        gz,
        rot,
      };
      commitPieces([...placedRef.current, newPiece], 'custom');
    },
    [commitPieces],
  );

  const handleBuilderErase = useCallback(
    (uid: string) => {
      const next = placedRef.current.filter((p) => p.uid !== uid);
      if (next.length !== placedRef.current.length) {
        commitPieces(next, 'custom');
      }
    },
    [commitPieces],
  );

  const pushWorldUndoSnapshot = useCallback((snapshot: OpenWorldProject) => {
    setWorldUndoStack((stack) => [...stack.slice(-4), cloneOpenWorldProject(snapshot)]);
  }, []);

  const commitWorldAssets = useCallback(
    (nextAssets: WorldPlacedAsset[]) => {
      const current = worldProjectRef.current;
      pushWorldUndoSnapshot(current);
      const nextProject: OpenWorldProject = { ...current, assets: nextAssets };
      worldProjectRef.current = nextProject;
      setWorldProject(nextProject);
      sceneRef.current?.syncOpenWorldAssets(nextAssets);
    },
    [pushWorldUndoSnapshot],
  );

  const handleWorldPlaceAsset = useCallback(
    (x: number, y: number, z: number) => {
      const cfg = worldToolRef.current;
      worldUidCounter.current += 1;
      const newAsset: WorldPlacedAsset = {
        uid: `w-${worldUidCounter.current}`,
        pieceId: cfg.pieceId,
        x: Number(x.toFixed(3)),
        y: Number(y.toFixed(3)),
        z: Number(z.toFixed(3)),
        rotDeg: cfg.rotDeg,
        scale: cfg.scale,
        yOffset: cfg.yOffset,
        districtId: worldProjectRef.current.districts[0]?.id ?? 'center',
      };
      commitWorldAssets([...worldProjectRef.current.assets, newAsset]);
    },
    [commitWorldAssets],
  );

  const handleWorldPlaceLine = useCallback(
    (startX: number, startZ: number, endX: number, endZ: number) => {
      const cfg = worldToolRef.current;
      const proj = worldProjectRef.current;
      worldUidCounter.current += 1;
      const spawned = computeLinePlacements({
        pieceId: cfg.pieceId,
        startX,
        startZ,
        endX,
        endZ,
        terrain: proj.terrain,
        scale: cfg.scale,
        yOffset: cfg.yOffset,
        districtId: proj.districts[0]?.id ?? 'center',
        uidPrefix: `wline-${worldUidCounter.current}`,
      });
      if (spawned.length > 0) {
        commitWorldAssets([...proj.assets, ...spawned]);
      }
    },
    [commitWorldAssets],
  );

  const handleWorldScatterBrush = useCallback(
    (x: number, z: number) => {
      const cfg = worldToolRef.current;
      const proj = worldProjectRef.current;
      worldUidCounter.current += 1;
      const spawned = generateScatterPlacements({
        pieceId: cfg.pieceId,
        centerX: x,
        centerZ: z,
        radiusM: cfg.brushRadiusM,
        count: 10,
        minSpacingM: Math.max(4.5, cfg.brushRadiusM * 0.24),
        terrain: proj.terrain,
        existingAssets: proj.assets,
        districtId: proj.districts[0]?.id ?? 'center',
        seed: worldUidCounter.current * 97 + Math.round(Math.abs(x * 13 + z * 29)),
        uidPrefix: `wscat-${worldUidCounter.current}`,
      });
      if (spawned.length > 0) {
        commitWorldAssets([...proj.assets, ...spawned]);
      }
    },
    [commitWorldAssets],
  );

  const handleWorldStampLayout = useCallback(
    (x: number, z: number) => {
      const cfg = worldToolRef.current;
      const proj = worldProjectRef.current;
      worldUidCounter.current += 1;
      const spawned = expandLayoutStamp({
        layoutId: cfg.stampLayoutId,
        originX: x,
        originZ: z,
        rotDeg: cfg.rotDeg,
        terrain: proj.terrain,
        districtId: proj.districts[0]?.id ?? 'center',
        uidPrefix: `wstamp-${worldUidCounter.current}`,
      });
      if (spawned.length > 0) {
        commitWorldAssets([...proj.assets, ...spawned]);
      }
    },
    [commitWorldAssets],
  );

  const handleWorldEraseAsset = useCallback(
    (uid: string) => {
      const current = worldProjectRef.current;
      const next = current.assets.filter((a) => a.uid !== uid);
      if (next.length !== current.assets.length) {
        commitWorldAssets(next);
      }
    },
    [commitWorldAssets],
  );

  const handleWorldEraseRadius = useCallback(
    (x: number, z: number, radiusM: number) => {
      const current = worldProjectRef.current;
      const r2 = radiusM * radiusM;
      const next = current.assets.filter((a) => (a.x - x) ** 2 + (a.z - z) ** 2 > r2);
      if (next.length !== current.assets.length) {
        commitWorldAssets(next);
      }
    },
    [commitWorldAssets],
  );

  const handleWorldTerrainStrokeEnd = useCallback(() => {
    const current = worldProjectRef.current;
    const grounded = regroundWorldAssetsToTerrain(current.assets, current.terrain);
    const nextProject: OpenWorldProject = {
      ...current,
      terrain: {
        ...current.terrain,
        heights: new Float32Array(current.terrain.heights),
        splats: new Uint8Array(current.terrain.splats),
      },
      assets: grounded,
    };
    worldProjectRef.current = nextProject;
    setWorldProject(nextProject);
    sceneRef.current?.syncOpenWorldTerrain(nextProject.terrain);
    sceneRef.current?.syncOpenWorldAssets(grounded);
    sceneRef.current?.syncOpenWorldDistricts(nextProject.districts);
  }, []);

  // Debounced local draft auto-save for large Open World maps (avoids main-thread stalls & quota crashes)
  useEffect(() => {
    const timer = window.setTimeout(() => {
      try {
        const serialized = serializeOpenWorldProject(worldProject);
        const payload = JSON.stringify(serialized);
        if (payload.length < 4_200_000) {
          window.localStorage.setItem(OPEN_WORLD_DRAFT_STORAGE_KEY, payload);
        }
      } catch {
        // Ignore storage quota errors gracefully on very large maps
      }
    }, 1200);
    return () => window.clearTimeout(timer);
  }, [worldProject]);

  // Mount Three.js WebGL studio scene once
  useEffect(() => {
    const el = mountRef.current;
    if (!el) return;

    const initCfg = getDefaultVillageConfig(initialVillage);
    const initWorld = worldProjectRef.current;
    const handle = createNarutoStudioScene(
      el,
      STARTER_LAYOUTS[initCfg.layoutId].pieces,
      {
        onStatsChange: (nextStats) => setStats(nextStats),
        onBuilderPlace: handleBuilderPlace,
        onBuilderErase: handleBuilderErase,
        onContextLost: (lost) => setContextLost(lost),
        onInteriorHotspotClick: (hotspotId) => {
          const currentVenue = activeVenueInteriorRef.current;
          const hs = currentVenue?.spec.hotspots.find((h) => h.id === hotspotId);
          if (!hs) return;
          setActiveInteriorHotspotId((prev) => {
            if (prev === hs.id) {
              setInteriorCameraPreset('cutaway');
              sceneRef.current?.setActiveInteriorHotspot(null);
              sceneRef.current?.setVenueInteriorCameraPreset('cutaway');
              return null;
            }
            sceneRef.current?.setActiveInteriorHotspot(hs.id);
            sceneRef.current?.focusVenueInteriorView(hs.pos, hs.target);
            return hs.id;
          });
        },
        worldCallbacks: {
          onPlaceAsset: handleWorldPlaceAsset,
          onPlaceLine: handleWorldPlaceLine,
          onScatterBrush: handleWorldScatterBrush,
          onStampLayout: handleWorldStampLayout,
          onEraseAsset: handleWorldEraseAsset,
          onEraseRadius: handleWorldEraseRadius,
          onTerrainStrokeEnd: handleWorldTerrainStrokeEnd,
          onCameraMove: (_cx, _cz, tx, tz) => setWorldCameraTarget({ x: tx, z: tz }),
          onShadowStatsChange: (nextShadowStats) => setWorldShadowStats(nextShadowStats),
          onResolvedVenuesChange: (venues) => setResolvedVenues(venues),
          onHoverVenue: (venue) => setHoveredVenue(venue),
          onEnterVenue: (venue) => {
            setDockCollapsed(true);
            setHoveredVenue(null);
            setInteriorCameraPreset('cutaway');
            setActiveInteriorHotspotId(null);
            setActiveVenueInterior(venue);
            interiorAudioRef.current?.setTheme(venue.spec.id as AmeInteriorThemeId);
            sceneRef.current?.enterVenueInterior(venue);
          },
        },
      },
      initialVillage,
      initWorld.terrain,
    );
    handle.syncOpenWorldAssets(initWorld.assets);
    handle.syncOpenWorldDistricts(initWorld.districts);
    handle.setOpenWorldToolConfig(worldToolRef.current);
    handle.setOpenWorldShadowConfig(initWorld.shadowConfig);
    handle.setVillage('hiddenRain');
    handle.setMode('world');
    sceneRef.current = handle;

    const win = window as Window & {
      __SHINOBI_UNITY_EXPORTER__?: {
        exportPieceBase64: (pieceId: NarutoPieceId) => Promise<string>;
        getManifest: () => ReturnType<typeof buildMasterUnityManifest>;
      };
    };
    win.__SHINOBI_UNITY_EXPORTER__ = {
      exportPieceBase64: (pieceId: NarutoPieceId) =>
        exportSinglePieceGlbBase64(pieceId, handle.getPalettes()),
      getManifest: () => buildMasterUnityManifest(),
    };

    return () => {
      delete win.__SHINOBI_UNITY_EXPORTER__;
      handle.dispose();
      sceneRef.current = null;
    };
  }, [
    handleBuilderPlace,
    handleBuilderErase,
    handleWorldPlaceAsset,
    handleWorldPlaceLine,
    handleWorldScatterBrush,
    handleWorldStampLayout,
    handleWorldEraseAsset,
    handleWorldEraseRadius,
    handleWorldTerrainStrokeEnd,
  ]);

  // Keyboard shortcuts: Esc exits interior, H toggles dock, R rotates piece in Builder or Open World mode
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (templateLibraryOpen || refsGalleryOpen) return;
      if (
        e.target instanceof HTMLInputElement ||
        e.target instanceof HTMLTextAreaElement ||
        e.target instanceof HTMLSelectElement
      ) {
        return;
      }
      if (e.key === 'Escape' && activeVenueInteriorRef.current !== null) {
        setActiveVenueInterior(null);
        sceneRef.current?.exitVenueInterior();
        return;
      }
      if ((e.key === 'r' || e.key === 'R') && activeVenueInteriorRef.current !== null) {
        sceneRef.current?.recenterVenueCamera();
        return;
      }
      if ((e.key === 'h' || e.key === 'H') && activeVenueInteriorRef.current === null) {
        setDockCollapsed((prev) => !prev);
      } else if (
        (e.key === 'r' || e.key === 'R') &&
        modeRef.current === 'builder' &&
        activeVenueInteriorRef.current === null
      ) {
        setBuilderRot((prev) => {
          const next = nextRotation(prev);
          sceneRef.current?.setBuilderSelection(builderTool, builderPieceId, next);
          return next;
        });
      } else if (
        (e.key === 'v' || e.key === 'V') &&
        modeRef.current === 'world' &&
        activeVenueInteriorRef.current === null
      ) {
        const nextNav: OpenWorldNavigationMode =
          worldNavModeRef.current === 'walk' ? 'fly' : 'walk';
        worldNavModeRef.current = nextNav;
        setWorldNavMode(nextNav);
        if (nextNav === 'walk') {
          setDockCollapsed(true);
        }
        sceneRef.current?.setOpenWorldNavigationMode(nextNav);
      } else if (
        (e.key === 'r' || e.key === 'R') &&
        modeRef.current === 'world' &&
        activeVenueInteriorRef.current === null
      ) {
        setWorldToolConfig((prev) => {
          const next = { ...prev, rotDeg: (prev.rotDeg + 45) % 360 };
          worldToolRef.current = next;
          sceneRef.current?.setOpenWorldToolConfig(next);
          return next;
        });
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [builderTool, builderPieceId, templateLibraryOpen, refsGalleryOpen]);

  const handleSelectVillage = useCallback(
    (nextVillage: VillageId) => {
      const meta = MAJOR_VILLAGES.find((v) => v.id === nextVillage);
      if (!meta) return;
      if (meta.status === 'ready') {
        if (activeVenueInteriorRef.current !== null) {
          setActiveVenueInterior(null);
          sceneRef.current?.exitVenueInterior();
        }
        if (nextVillage === village) {
          setVillageNotice(null);
          return;
        }
        const cfg = getDefaultVillageConfig(nextVillage);
        const nextLayout = STARTER_LAYOUTS[cfg.layoutId];
        setVillage(nextVillage);
        setVillageNotice(null);
        setExportStatus(null);
        setUndoStack([]);
        setPlacedPieces(nextLayout.pieces);
        setActiveLayoutId(cfg.layoutId);
        setInspectorPieceId(cfg.inspectorPieceId);
        setBuilderPieceId(cfg.builderPieceId);
        setBuilderRot(0);
        setActiveCameraPreset('hero');

        const handle = sceneRef.current;
        if (handle) {
          handle.setVillage(nextVillage);
          handle.setPlacedPieces(nextLayout.pieces);
          handle.setInspectorPiece(cfg.inspectorPieceId);
          handle.setBuilderSelection('place', cfg.builderPieceId, 0);
          if (modeRef.current === 'inspector' || modeRef.current === 'world') {
            setMode('diorama');
            handle.setMode('diorama');
          }
          handle.setCameraPreset('hero');
        }
        return;
      }
      setExportStatus(null);
      const rainCount = getPiecesForVillage('hiddenRain').length;
      const sandCount = getPiecesForVillage('hiddenSand').length;
      const stoneCount = getPiecesForVillage('hiddenStone').length;
      const cloudCount = getPiecesForVillage('hiddenCloud').length;
      setVillageNotice(
        `${meta.name} (${meta.japaneseName}) kit is queued next — Hidden Rain (${rainCount}), Hidden Sand (${sandCount}), Hidden Stone (${stoneCount}), and Hidden Cloud (${cloudCount}) are active now.`,
      );
    },
    [village],
  );

  const handleModeChange = useCallback((nextMode: StudioMode) => {
    if (activeVenueInteriorRef.current !== null) {
      setActiveVenueInterior(null);
      sceneRef.current?.exitVenueInterior();
    }
    setMode(nextMode);
    sceneRef.current?.setMode(nextMode);
  }, []);

  const handleSelectInspectorPiece = useCallback((pieceId: NarutoPieceId) => {
    setInspectorPieceId(pieceId);
    sceneRef.current?.setInspectorPiece(pieceId);
  }, []);

  const handleSelectLayout = useCallback(
    (layoutId: StarterLayoutId) => {
      const spec = STARTER_LAYOUTS[layoutId];
      if (!spec) return;
      if (modeRef.current === 'inspector') {
        setMode('diorama');
        sceneRef.current?.setMode('diorama');
      }
      commitPieces(spec.pieces, layoutId);
    },
    [commitPieces],
  );

  const handleBuilderToolChange = useCallback(
    (tool: BuilderTool) => {
      setBuilderTool(tool);
      sceneRef.current?.setBuilderSelection(tool, builderPieceId, builderRot);
    },
    [builderPieceId, builderRot],
  );

  const handleBuilderPieceChange = useCallback(
    (pieceId: NarutoPieceId) => {
      setBuilderPieceId(pieceId);
      sceneRef.current?.setBuilderSelection(builderTool, pieceId, builderRot);
    },
    [builderTool, builderRot],
  );

  const handleRotateBuilder = useCallback(() => {
    setBuilderRot((prev) => {
      const next = nextRotation(prev);
      sceneRef.current?.setBuilderSelection(builderTool, builderPieceId, next);
      return next;
    });
  }, [builderTool, builderPieceId]);

  const handleUndoBuilder = useCallback(() => {
    setUndoStack((stack) => {
      if (stack.length === 0) return stack;
      const previous = stack[stack.length - 1];
      setPlacedPieces(previous);
      setActiveLayoutId('custom');
      sceneRef.current?.setPlacedPieces(previous);
      return stack.slice(0, -1);
    });
  }, []);

  const handleClearBuilder = useCallback(() => {
    commitPieces([], 'custom');
  }, [commitPieces]);

  const handleInkStyleChange = useCallback(
    (style: InkStyleId) => {
      const prevStyle = inkStyle;
      setInkStyle(style);
      sceneRef.current?.setInkStyle(style);
      if (style === 'moonlit' && timeOfDay < 0.72) {
        setTimeOfDay(1);
        sceneRef.current?.setTimeOfDay(1, true);
      } else if (prevStyle === 'moonlit' && style === 'colorSpread' && timeOfDay > 0.85) {
        setTimeOfDay(0);
        sceneRef.current?.setTimeOfDay(0, true);
      }
    },
    [inkStyle, timeOfDay],
  );

  const handleTimeOfDayChange = useCallback((nextVal: number, immediate = false) => {
    const clamped = Math.max(0, Math.min(1, nextVal));
    setTimeOfDay(clamped);
    sceneRef.current?.setTimeOfDay(clamped, immediate);
  }, []);

  const handleToggleOutlines = useCallback(() => {
    setOutlinesEnabled((prev) => {
      const next = !prev;
      sceneRef.current?.setOutlinesEnabled(next);
      return next;
    });
  }, []);

  const handleToggleScaleRef = useCallback(() => {
    setShowScaleRef((prev) => {
      const next = !prev;
      sceneRef.current?.setScaleRefVisible(next);
      return next;
    });
  }, []);

  const handleToggleGates = useCallback(() => {
    setGatesOpen((prev) => {
      const next = !prev;
      sceneRef.current?.setGatesOpen(next);
      return next;
    });
  }, []);

  const handleExplodeChange = useCallback((val: number) => {
    setExplodeAmount(val);
    sceneRef.current?.setExplodeAmount(val);
  }, []);

  const handleCameraPresetChange = useCallback((preset: CameraPresetId) => {
    setActiveCameraPreset(preset);
    if (modeRef.current === 'inspector') {
      setMode('diorama');
      sceneRef.current?.setMode('diorama');
    }
    sceneRef.current?.setCameraPreset(preset);
  }, []);

  const handleExportSinglePiece = useCallback(async (pieceId: NarutoPieceId) => {
    const handle = sceneRef.current;
    if (!handle) return;
    setExportingKey('single');
    setExportStatus(null);
    setVillageNotice(null);
    try {
      const res = await downloadSingleNarutoPieceGlb(pieceId, handle.getPalettes());
      setExportStatus({
        kind: 'success',
        text: `Downloaded ${res.filename} (${formatFileSize(res.bytes)})`,
      });
    } catch (err) {
      setExportStatus({
        kind: 'error',
        text: err instanceof Error ? err.message : 'Failed to export GLB',
      });
    } finally {
      setExportingKey(null);
    }
  }, []);

  const handleExportCurrentScene = useCallback(async () => {
    const handle = sceneRef.current;
    if (!handle) return;
    setExportingKey('scene');
    setExportStatus(null);
    setVillageNotice(null);
    try {
      const prefix = getVillageExportFolder(village);
      const res = await downloadAssembledVillageGlb(
        handle.getExportableRoot(),
        `${prefix}_${activeLayoutId}`,
      );
      setExportStatus({
        kind: 'success',
        text: `Downloaded ${res.filename} (${formatFileSize(res.bytes)})`,
      });
    } catch (err) {
      setExportStatus({
        kind: 'error',
        text: err instanceof Error ? err.message : 'Failed to export scene GLB',
      });
    } finally {
      setExportingKey(null);
    }
  }, [activeLayoutId, village]);

  const handleExportFullKitZip = useCallback(async () => {
    const handle = sceneRef.current;
    if (!handle) return;
    setExportingKey('zip');
    setExportStatus(null);
    setVillageNotice(null);
    try {
      const res = await downloadFullVillageKitZip(handle.getPalettes(), placedRef.current, village);
      setExportStatus({
        kind: 'success',
        text: `Downloaded ${res.filename} (${formatFileSize(res.bytes)})`,
      });
    } catch (err) {
      setExportStatus({
        kind: 'error',
        text: err instanceof Error ? err.message : 'Failed to package kit ZIP',
      });
    } finally {
      setExportingKey(null);
    }
  }, [village]);

  const handleExportUnityPuertsBridge = useCallback(async () => {
    setExportingKey('puertsBridge');
    setExportStatus(null);
    setVillageNotice(null);
    try {
      const res = await downloadUnityPuertsBridgeZip(placedRef.current, village);
      setExportStatus({
        kind: 'success',
        text: `Downloaded ${res.filename} (${formatFileSize(res.bytes)} — ${res.pieceCount} assets indexed for Unity + Puerts)`,
      });
    } catch (err) {
      setExportStatus({
        kind: 'error',
        text: err instanceof Error ? err.message : 'Failed to package Puerts bridge ZIP',
      });
    } finally {
      setExportingKey(null);
    }
  }, [village]);

  const handleExportAllKitsUnityZip = useCallback(async () => {
    const handle = sceneRef.current;
    if (!handle) return;
    setExportingKey('allUnity');
    setExportProgress('Preparing…');
    setExportStatus(null);
    setVillageNotice(null);
    try {
      const res = await downloadAllKitsUnityPuertsZip(
        handle.getPalettes(),
        placedRef.current,
        village,
        (done, total) => setExportProgress(`Packing ${done}/${total}…`),
      );
      setExportStatus({
        kind: 'success',
        text: `Downloaded ${res.filename} (${formatFileSize(res.bytes)} — all ${res.pieceCount} 1:1 textured assets + Puerts)`,
      });
    } catch (err) {
      setExportStatus({
        kind: 'error',
        text: err instanceof Error ? err.message : 'Failed to package all-kits Unity ZIP',
      });
    } finally {
      setExportProgress(null);
      setExportingKey(null);
    }
  }, [village]);

  // Open World Map Builder UI handlers
  const handleWorldToolConfigChange = useCallback((patch: Partial<OpenWorldToolConfig>) => {
    setWorldToolConfig((prev) => {
      const next = { ...prev, ...patch };
      worldToolRef.current = next;
      sceneRef.current?.setOpenWorldToolConfig(next);
      return next;
    });
  }, []);

  const handleApplyTerrainTemplate = useCallback(
    (template: TerrainTemplateId, sizeM: number) => {
      const current = worldProjectRef.current;
      pushWorldUndoSnapshot(current);
      const nextTerrain = createTerrainFromTemplate(template, sizeM, current.terrain.resolution);
      const grounded = regroundWorldAssetsToTerrain(current.assets, nextTerrain);
      const nextProject: OpenWorldProject = {
        ...current,
        terrain: nextTerrain,
        assets: grounded,
      };
      worldProjectRef.current = nextProject;
      setWorldProject(nextProject);
      sceneRef.current?.syncOpenWorldTerrain(nextTerrain);
      sceneRef.current?.syncOpenWorldAssets(grounded);
      sceneRef.current?.syncOpenWorldDistricts(nextProject.districts);
    },
    [pushWorldUndoSnapshot],
  );

  const handleWorldWaterLevelChange = useCallback((waterLevel: number) => {
    const current = worldProjectRef.current;
    const nextTerrain = { ...current.terrain, waterLevel };
    const nextProject: OpenWorldProject = { ...current, terrain: nextTerrain };
    worldProjectRef.current = nextProject;
    setWorldProject(nextProject);
    sceneRef.current?.syncOpenWorldTerrain(nextTerrain);
  }, []);

  const handleRenameWorld = useCallback((name: string) => {
    setWorldProject((prev) => {
      const next = { ...prev, name };
      worldProjectRef.current = next;
      return next;
    });
  }, []);

  const handleTeleportWorldCamera = useCallback((x: number, z: number) => {
    setWorldCameraTarget({ x, z });
    sceneRef.current?.teleportOpenWorldCamera(x, z);
  }, []);

  const handleAddDistrictAtCamera = useCallback(
    (name: string) => {
      const current = worldProjectRef.current;
      pushWorldUndoSnapshot(current);
      const nextPin: WorldDistrictMarker = {
        id: `dist-${Date.now()}-${current.districts.length}`,
        name,
        x: Math.round(worldCameraTarget.x),
        z: Math.round(worldCameraTarget.z),
        color: DISTRICT_COLORS[current.districts.length % DISTRICT_COLORS.length],
      };
      const nextDistricts = [...current.districts, nextPin];
      const nextProject: OpenWorldProject = { ...current, districts: nextDistricts };
      worldProjectRef.current = nextProject;
      setWorldProject(nextProject);
      sceneRef.current?.syncOpenWorldDistricts(nextDistricts);
    },
    [pushWorldUndoSnapshot, worldCameraTarget.x, worldCameraTarget.z],
  );

  const handleDeleteDistrict = useCallback(
    (id: string) => {
      const current = worldProjectRef.current;
      pushWorldUndoSnapshot(current);
      const nextDistricts = current.districts.filter((d) => d.id !== id);
      const nextProject: OpenWorldProject = { ...current, districts: nextDistricts };
      worldProjectRef.current = nextProject;
      setWorldProject(nextProject);
      sceneRef.current?.syncOpenWorldDistricts(nextDistricts);
    },
    [pushWorldUndoSnapshot],
  );

  const handleWorldUndo = useCallback(() => {
    setWorldUndoStack((stack) => {
      if (stack.length === 0) return stack;
      const previous = cloneOpenWorldProject(stack[stack.length - 1]);
      worldProjectRef.current = previous;
      setWorldProject(previous);
      sceneRef.current?.syncOpenWorldTerrain(previous.terrain);
      sceneRef.current?.syncOpenWorldAssets(previous.assets);
      sceneRef.current?.syncOpenWorldDistricts(previous.districts);
      sceneRef.current?.setOpenWorldShadowConfig(previous.shadowConfig);
      return stack.slice(0, -1);
    });
  }, []);

  const handleWorldClearAssets = useCallback(() => {
    if (worldProjectRef.current.assets.length === 0) return;
    commitWorldAssets([]);
  }, [commitWorldAssets]);

  const handleWorldShadowConfigChange = useCallback(
    (patch: Partial<OpenWorldShadowConfig>) => {
      const current = worldProjectRef.current;
      const nextCfg = normalizeShadowConfig({ ...current.shadowConfig, ...patch });
      const nextProject: OpenWorldProject = {
        ...current,
        shadowConfig: nextCfg,
      };
      worldProjectRef.current = nextProject;
      setWorldProject(nextProject);
      sceneRef.current?.setOpenWorldShadowConfig(nextCfg);
    },
    [],
  );

  const handleExportBlueprintJson = useCallback((name: string) => {
    try {
      const bp = exportOpenWorldToBlueprint(worldProjectRef.current, {
        name: name.trim() || `${worldProjectRef.current.name} Blueprint`,
      });
      const res = downloadBlueprintSchematicJson(bp);
      setExportStatus({
        kind: 'success',
        text: `Exported blueprint ${res.filename} (${bp.summary.assetCount} pcs, ${formatFileSize(res.bytes)})`,
      });
    } catch (err) {
      setExportStatus({
        kind: 'error',
        text: err instanceof Error ? err.message : 'Failed to export blueprint schematic',
      });
    }
  }, []);

  const handleCopyBlueprintJson = useCallback(async (name: string): Promise<boolean> => {
    try {
      const bp = exportOpenWorldToBlueprint(worldProjectRef.current, {
        name: name.trim() || `${worldProjectRef.current.name} Blueprint`,
      });
      const jsonText = JSON.stringify(bp, null, 2);
      if (navigator.clipboard && typeof navigator.clipboard.writeText === 'function') {
        await navigator.clipboard.writeText(jsonText);
      } else {
        throw new Error('Clipboard API unavailable in this browser context');
      }
      setExportStatus({
        kind: 'success',
        text: `Copied "${bp.name}" JSON blueprint (${bp.summary.assetCount} pieces) to clipboard`,
      });
      return true;
    } catch (err) {
      setExportStatus({
        kind: 'error',
        text: err instanceof Error ? err.message : 'Failed to copy blueprint JSON',
      });
      return false;
    }
  }, []);

  const handleExportVillageLayoutBlueprint = useCallback(() => {
    try {
      const meta = MAJOR_VILLAGES.find((v) => v.id === village);
      const label = `${meta?.name ?? village} (${activeLayoutId})`;
      const bp = exportVillagePiecesToBlueprint(placedRef.current, {
        name: `${label} Blueprint`,
      });
      const res = downloadBlueprintSchematicJson(bp);
      setExportStatus({
        kind: 'success',
        text: `Exported village layout blueprint ${res.filename} (${bp.summary.assetCount} pcs, ${formatFileSize(res.bytes)})`,
      });
    } catch (err) {
      setExportStatus({
        kind: 'error',
        text: err instanceof Error ? err.message : 'Failed to export village layout blueprint',
      });
    }
  }, [activeLayoutId, village]);

  const handleApplyBlueprint = useCallback(
    (
      blueprint: OpenWorldBlueprintSchematic,
      options: {
        mode: 'replace' | 'stamp';
        originX: number;
        originZ: number;
        rotDeg: number;
        scaleMultiplier: number;
      },
    ) => {
      const current = worldProjectRef.current;
      pushWorldUndoSnapshot(current);
      worldUidCounter.current += 1;
      const result = instantiateBlueprintOntoWorld(blueprint, {
        mode: options.mode,
        originX: options.originX,
        originZ: options.originZ,
        rotDeg: options.rotDeg,
        scaleMultiplier: options.scaleMultiplier,
        terrain: current.terrain,
        existingAssets: current.assets,
        existingDistricts: current.districts,
        uidPrefix: `bp-${worldUidCounter.current}`,
      });

      const nextShadowConfig =
        options.mode === 'replace' && blueprint.worldSettings?.shadowConfig
          ? normalizeShadowConfig(blueprint.worldSettings.shadowConfig)
          : current.shadowConfig;

      const nextProject: OpenWorldProject = {
        ...current,
        assets: result.assets,
        districts: result.districts,
        shadowConfig: nextShadowConfig,
      };
      worldProjectRef.current = nextProject;
      setWorldProject(nextProject);
      sceneRef.current?.syncOpenWorldAssets(result.assets);
      sceneRef.current?.syncOpenWorldDistricts(result.districts);
      sceneRef.current?.setOpenWorldShadowConfig(nextShadowConfig);

      setExportStatus({
        kind: 'success',
        text:
          options.mode === 'replace'
            ? `Loaded blueprint "${blueprint.name}" (${result.spawnedCount} pieces)`
            : `Stamped blueprint "${blueprint.name}" (+${result.spawnedCount} pieces at ${Math.round(options.originX)}m, ${Math.round(options.originZ)}m)`,
      });
    },
    [pushWorldUndoSnapshot],
  );

  const handleOpenTemplateLibrary = useCallback((category: TemplateCategory = 'all') => {
    setTemplateLibraryCategory(category);
    setTemplateLibraryOpen(true);
  }, []);

  const handleLoadWorldTemplate = useCallback(
    (templateId: string) => {
      const current = worldProjectRef.current;
      pushWorldUndoSnapshot(current);
      const nextProject = buildOpenWorldFromTemplate(templateId);
      worldProjectRef.current = nextProject;
      setWorldProject(nextProject);
      setWorldCameraTarget({ x: 0, z: 0 });
      if (modeRef.current !== 'world') {
        setMode('world');
        sceneRef.current?.setMode('world');
      }
      sceneRef.current?.syncOpenWorldTerrain(nextProject.terrain);
      sceneRef.current?.syncOpenWorldAssets(nextProject.assets);
      sceneRef.current?.syncOpenWorldDistricts(nextProject.districts);
      sceneRef.current?.setOpenWorldShadowConfig(nextProject.shadowConfig);
      sceneRef.current?.teleportOpenWorldCamera(0, 0);
      setTemplateLibraryOpen(false);
      setExportStatus({
        kind: 'success',
        text: `Loaded template "${nextProject.name}" (${nextProject.terrain.sizeM}×${nextProject.terrain.sizeM}m, ${nextProject.assets.length} placed assets)`,
      });
    },
    [pushWorldUndoSnapshot],
  );

  const handleApplySchematicTemplate = useCallback(
    (
      templateId: string,
      options: { mode: 'stamp' | 'replace'; rotDeg: number; scaleMultiplier: number },
    ) => {
      const bp = buildSchematicFromTemplate(templateId);
      if (modeRef.current !== 'world') {
        setMode('world');
        sceneRef.current?.setMode('world');
      }
      handleApplyBlueprint(bp, {
        mode: options.mode,
        originX: options.mode === 'stamp' ? worldCameraTarget.x : 0,
        originZ: options.mode === 'stamp' ? worldCameraTarget.z : 0,
        rotDeg: options.rotDeg,
        scaleMultiplier: options.scaleMultiplier,
      });
      setTemplateLibraryOpen(false);
    },
    [handleApplyBlueprint, worldCameraTarget.x, worldCameraTarget.z],
  );

  const handleCopySchematicTemplateJson = useCallback(async (templateId: string): Promise<boolean> => {
    try {
      const bp = buildSchematicFromTemplate(templateId);
      const jsonText = JSON.stringify(bp, null, 2);
      if (navigator.clipboard && typeof navigator.clipboard.writeText === 'function') {
        await navigator.clipboard.writeText(jsonText);
      } else {
        throw new Error('Clipboard API unavailable in this browser context');
      }
      setExportStatus({
        kind: 'success',
        text: `Copied "${bp.name}" schematic JSON (${bp.summary.assetCount} pieces) to clipboard`,
      });
      return true;
    } catch (err) {
      setExportStatus({
        kind: 'error',
        text: err instanceof Error ? err.message : 'Failed to copy schematic JSON',
      });
      return false;
    }
  }, []);

  const handleDownloadSchematicTemplateJson = useCallback((templateId: string) => {
    try {
      const bp = buildSchematicFromTemplate(templateId);
      const res = downloadBlueprintSchematicJson(bp);
      setExportStatus({
        kind: 'success',
        text: `Downloaded schematic ${res.filename} (${bp.summary.assetCount} pcs, ${formatFileSize(res.bytes)})`,
      });
    } catch (err) {
      setExportStatus({
        kind: 'error',
        text: err instanceof Error ? err.message : 'Failed to download schematic JSON',
      });
    }
  }, []);

  const handleSaveWorldJson = useCallback(() => {
    try {
      const res = downloadOpenWorldProjectJson(worldProjectRef.current);
      setExportStatus({
        kind: 'success',
        text: `Saved ${res.filename} (${formatFileSize(res.bytes)})`,
      });
    } catch (err) {
      setExportStatus({
        kind: 'error',
        text: err instanceof Error ? err.message : 'Failed to save open world JSON',
      });
    }
  }, []);

  const handleLoadWorldJson = useCallback(
    async (file: File) => {
      try {
        const text = await file.text();
        const parsed = JSON.parse(text) as SerializedOpenWorldProject;
        if (!parsed?.terrain?.heightsB64 || !parsed?.terrain?.splatsB64) {
          throw new Error('Selected file is not a valid .shinobi-world.json project.');
        }
        const loaded = deserializeOpenWorldProject(parsed);
        pushWorldUndoSnapshot(worldProjectRef.current);
        worldProjectRef.current = loaded;
        setWorldProject(loaded);
        sceneRef.current?.syncOpenWorldTerrain(loaded.terrain);
        sceneRef.current?.syncOpenWorldAssets(loaded.assets);
        sceneRef.current?.syncOpenWorldDistricts(loaded.districts);
        sceneRef.current?.setOpenWorldShadowConfig(loaded.shadowConfig);
        setExportStatus({
          kind: 'success',
          text: `Loaded "${loaded.name}" (${loaded.terrain.sizeM}×${loaded.terrain.sizeM}m, ${loaded.assets.length} placed assets)`,
        });
      } catch (err) {
        setExportStatus({
          kind: 'error',
          text: err instanceof Error ? err.message : 'Failed to load open world project',
        });
      }
    },
    [pushWorldUndoSnapshot],
  );

  const handleExportWorldTerrainGlb = useCallback(async () => {
    setExportingKey('worldTerrain');
    setExportStatus(null);
    setVillageNotice(null);
    try {
      const proj = worldProjectRef.current;
      const res = await downloadOpenWorldTerrainGlb(proj.terrain, proj.name);
      setExportStatus({
        kind: 'success',
        text: `Downloaded ${res.filename} (${formatFileSize(res.bytes)})`,
      });
    } catch (err) {
      setExportStatus({
        kind: 'error',
        text: err instanceof Error ? err.message : 'Failed to export terrain GLB',
      });
    } finally {
      setExportingKey(null);
    }
  }, []);

  const handleExportUnityOpenWorldZip = useCallback(async () => {
    const handle = sceneRef.current;
    if (!handle) return;
    setExportingKey('openWorldUnity');
    setExportProgress('Preparing Open World…');
    setExportStatus(null);
    setVillageNotice(null);
    try {
      const res = await downloadUnityOpenWorldZip(
        worldProjectRef.current,
        handle.getPalettes(),
        timeOfDayRef.current,
        (label) => setExportProgress(label),
      );
      setExportStatus({
        kind: 'success',
        text: `Downloaded ${res.filename} (${formatFileSize(res.bytes)} — ${res.placedCount} placed, ${res.uniquePrefabCount} unique prefabs, ${res.chunkCount} chunks + 16-bit heightmap)`,
      });
    } catch (err) {
      setExportStatus({
        kind: 'error',
        text: err instanceof Error ? err.message : 'Failed to export Open World Unity ZIP',
      });
    } finally {
      setExportProgress(null);
      setExportingKey(null);
    }
  }, []);

  const handleSelectHiddenRainViewpoint = useCallback((viewpoint: AmegakureCameraViewpoint) => {
    if (activeVenueInteriorRef.current !== null) {
      setActiveVenueInterior(null);
      sceneRef.current?.exitVenueInterior();
    }
    if (worldNavModeRef.current === 'walk') {
      worldNavModeRef.current = 'fly';
      setWorldNavMode('fly');
      sceneRef.current?.setOpenWorldNavigationMode('fly');
    }
    setActiveViewpointId(viewpoint.id);
    setWorldCameraTarget({ x: viewpoint.cameraTarget[0], z: viewpoint.cameraTarget[2] });
    sceneRef.current?.setOpenWorldCameraView(viewpoint.cameraPos, viewpoint.cameraTarget);
  }, []);

  const handleToggleWalkMode = useCallback(() => {
    if (activeVenueInteriorRef.current !== null) {
      setActiveVenueInterior(null);
      sceneRef.current?.exitVenueInterior();
    }
    if (modeRef.current !== 'world') {
      setMode('world');
      sceneRef.current?.setMode('world');
    }
    const nextNav: OpenWorldNavigationMode =
      worldNavModeRef.current === 'walk' ? 'fly' : 'walk';
    worldNavModeRef.current = nextNav;
    setWorldNavMode(nextNav);
    if (nextNav === 'walk') {
      setDockCollapsed(true);
      sceneRef.current?.setOpenWorldNavigationMode('walk');
    } else {
      sceneRef.current?.setOpenWorldNavigationMode('fly');
    }
  }, []);

  const handleSelectWalkSpot = useCallback((presetId: string) => {
    if (activeVenueInteriorRef.current !== null) {
      setActiveVenueInterior(null);
      sceneRef.current?.exitVenueInterior();
    }
    if (modeRef.current !== 'world') {
      setMode('world');
      sceneRef.current?.setMode('world');
    }
    worldNavModeRef.current = 'walk';
    setWorldNavMode('walk');
    setActiveWalkSpotId(presetId);
    setDockCollapsed(true);
    sceneRef.current?.jumpToWalkSpot(presetId);
  }, []);

  const handleEnterVenueInterior = useCallback((venue: AmegakureResolvedVenue) => {
    if (modeRef.current !== 'world') {
      setMode('world');
      sceneRef.current?.setMode('world');
    }
    setDockCollapsed(true);
    setHoveredVenue(null);
    setInteriorCameraPreset('cutaway');
    setActiveInteriorHotspotId(null);
    setActiveVenueInterior(venue);
    interiorAudioRef.current?.setTheme(venue.spec.id as AmeInteriorThemeId);
    sceneRef.current?.enterVenueInterior(venue);
  }, []);

  const handleSelectInteriorCameraPreset = useCallback((preset: InteriorCameraPresetId) => {
    setActiveInteriorHotspotId(null);
    setInteriorCameraPreset(preset);
    sceneRef.current?.setActiveInteriorHotspot(null);
    sceneRef.current?.setVenueInteriorCameraPreset(preset);
  }, []);

  const handleSelectInteriorHotspot = useCallback((hotspot: InteriorDetailHotspot | null) => {
    if (!hotspot) {
      setActiveInteriorHotspotId(null);
      setInteriorCameraPreset('cutaway');
      sceneRef.current?.setActiveInteriorHotspot(null);
      sceneRef.current?.setVenueInteriorCameraPreset('cutaway');
      return;
    }
    setActiveInteriorHotspotId((prev) => {
      if (prev === hotspot.id) {
        setInteriorCameraPreset('cutaway');
        sceneRef.current?.setActiveInteriorHotspot(null);
        sceneRef.current?.setVenueInteriorCameraPreset('cutaway');
        return null;
      }
      sceneRef.current?.setActiveInteriorHotspot(hotspot.id);
      sceneRef.current?.focusVenueInteriorView(hotspot.pos, hotspot.target);
      return hotspot.id;
    });
  }, []);

  const handleToggleInteriorAudio = useCallback(() => {
    if (!interiorAudioRef.current) {
      interiorAudioRef.current = new InteriorRainAudioEngine();
    }
    const venue = activeVenueInteriorRef.current;
    if (venue) {
      interiorAudioRef.current.setTheme(venue.spec.id as AmeInteriorThemeId);
    }
    const next = interiorAudioRef.current.setEnabled(!interiorAudioRef.current.isEnabled());
    setInteriorAudioEnabled(next);
  }, []);

  const handleExitVenueInterior = useCallback(() => {
    if (activeVenueInteriorRef.current === null) return;
    setActiveVenueInterior(null);
    setHoveredVenue(null);
    setInteriorCameraPreset('cutaway');
    setActiveInteriorHotspotId(null);
    if (interiorAudioRef.current?.isEnabled()) {
      interiorAudioRef.current.setEnabled(false);
      setInteriorAudioEnabled(false);
    }
    sceneRef.current?.exitVenueInterior();
  }, []);

  const handleWarpOutsideVenue = useCallback((venue: AmegakureResolvedVenue) => {
    if (activeVenueInteriorRef.current !== null) {
      setActiveVenueInterior(null);
      sceneRef.current?.exitVenueInterior();
    }
    if (worldNavModeRef.current === 'walk') {
      worldNavModeRef.current = 'fly';
      setWorldNavMode('fly');
      sceneRef.current?.setOpenWorldNavigationMode('fly');
    }
    setHoveredVenue(null);
    setWorldCameraTarget({ x: venue.buildingPos.x, z: venue.buildingPos.z });
    sceneRef.current?.setOpenWorldCameraView(
      venue.exteriorView.cameraPos,
      venue.exteriorView.cameraTarget,
    );
  }, []);

  const handleResetHiddenRainWorld = useCallback(() => {
    if (activeVenueInteriorRef.current !== null) {
      setActiveVenueInterior(null);
      sceneRef.current?.exitVenueInterior();
    }
    setHoveredVenue(null);
    const fresh = buildHiddenRainOpenWorld();
    pushWorldUndoSnapshot(worldProjectRef.current);
    worldProjectRef.current = fresh;
    setWorldProject(fresh);
    setActiveViewpointId(HIDDEN_RAIN_VIEWPOINTS[0].id);
    sceneRef.current?.syncOpenWorldTerrain(fresh.terrain);
    sceneRef.current?.syncOpenWorldAssets(fresh.assets);
    sceneRef.current?.syncOpenWorldDistricts(fresh.districts);
    sceneRef.current?.setOpenWorldShadowConfig(fresh.shadowConfig);
    sceneRef.current?.setOpenWorldCameraView(
      HIDDEN_RAIN_VIEWPOINTS[0].cameraPos,
      HIDDEN_RAIN_VIEWPOINTS[0].cameraTarget,
    );
    setExportStatus({
      kind: 'success',
      text: `Restored 1:1 Amegakure — Hidden Rain Village (${fresh.assets.length} structures)`,
    });
  }, [pushWorldUndoSnapshot]);

  const currentPhase = getTimeOfDayPhaseInfo(timeOfDay);
  const backdropHex = rgbToCssHex(evaluateTimeOfDayLighting(village, inkStyle, timeOfDay).bg);

  return (
    <main
      className="relative h-screen w-screen overflow-hidden select-none"
      style={{ backgroundColor: backdropHex }}
      data-village={village}
      data-mode={mode}
      data-style={inkStyle}
      data-time-of-day={timeOfDay.toFixed(2)}
      data-tod-phase={currentPhase.phaseId}
      data-nav-mode={worldNavMode}
      data-active-venue={activeVenueInterior?.spec.id ?? ''}
      data-resolved-venues={resolvedVenues.length}
    >
      {/* Dedicated isolated WebGL canvas mount */}
      <div
        ref={mountRef}
        data-testid="naruto-webgl-canvas"
        className="absolute inset-0 h-full w-full"
      />

      {contextLost && (
        <div className="fixed inset-0 z-30 flex items-center justify-center bg-slate-950/90 text-white">
          <div className="rounded-xl border border-slate-700 bg-slate-900 px-6 py-5 text-center">
            <h2 className="text-base font-semibold">WebGL Context Interrupted</h2>
            <p className="mt-1 text-xs text-slate-300">
              Restoring the Shinobi Villages 3D viewport automatically…
            </p>
          </div>
        </div>
      )}

      <NarutoStudioHUD
        village={village}
        villageNotice={villageNotice}
        mode={mode}
        activeTab={activeTab}
        dockCollapsed={dockCollapsed}
        inspectorPieceId={inspectorPieceId}
        activeLayoutId={activeLayoutId}
        placedCount={placedPieces.length}
        canUndo={undoStack.length > 0}
        builderTool={builderTool}
        builderPieceId={builderPieceId}
        builderRot={builderRot}
        inkStyle={inkStyle}
        timeOfDay={timeOfDay}
        outlinesEnabled={outlinesEnabled}
        showScaleRef={showScaleRef}
        gatesOpen={gatesOpen}
        explodeAmount={explodeAmount}
        activeCameraPreset={activeCameraPreset}
        stats={stats}
        exportingKey={exportingKey}
        exportProgress={exportProgress}
        exportStatus={exportStatus}
        onSelectVillage={handleSelectVillage}
        onDismissNotice={() => {
          setVillageNotice(null);
          setExportStatus(null);
        }}
        onModeChange={handleModeChange}
        onTabChange={setActiveTab}
        onToggleDock={() => setDockCollapsed((c) => !c)}
        onSelectInspectorPiece={handleSelectInspectorPiece}
        onSelectLayout={handleSelectLayout}
        onBuilderToolChange={handleBuilderToolChange}
        onBuilderPieceChange={handleBuilderPieceChange}
        onRotateBuilder={handleRotateBuilder}
        onUndoBuilder={handleUndoBuilder}
        onClearBuilder={handleClearBuilder}
        onInkStyleChange={handleInkStyleChange}
        onTimeOfDayChange={handleTimeOfDayChange}
        onToggleOutlines={handleToggleOutlines}
        onToggleScaleRef={handleToggleScaleRef}
        onToggleGates={handleToggleGates}
        onExplodeChange={handleExplodeChange}
        onCameraPresetChange={handleCameraPresetChange}
        onExportSinglePiece={handleExportSinglePiece}
        onExportCurrentScene={handleExportCurrentScene}
        onExportFullKitZip={handleExportFullKitZip}
        onExportUnityPuertsBridge={handleExportUnityPuertsBridge}
        onExportAllKitsUnityZip={handleExportAllKitsUnityZip}
        openWorld={{
          project: worldProject,
          toolConfig: worldToolConfig,
          activeTab: worldTab,
          canUndo: worldUndoStack.length > 0,
          cameraTarget: worldCameraTarget,
          shadowStats: worldShadowStats,
          onTabChange: setWorldTab,
          onToolConfigChange: handleWorldToolConfigChange,
          onShadowConfigChange: handleWorldShadowConfigChange,
          onApplyTerrainTemplate: handleApplyTerrainTemplate,
          onWaterLevelChange: handleWorldWaterLevelChange,
          onRenameWorld: handleRenameWorld,
          onTeleportTo: handleTeleportWorldCamera,
          onAddDistrictAtCamera: handleAddDistrictAtCamera,
          onDeleteDistrict: handleDeleteDistrict,
          onUndo: handleWorldUndo,
          onClearAssets: handleWorldClearAssets,
          onSaveProjectJson: handleSaveWorldJson,
          onLoadProjectJson: handleLoadWorldJson,
          onExportTerrainGlb: handleExportWorldTerrainGlb,
          onExportUnityOpenWorldZip: handleExportUnityOpenWorldZip,
          onExportBlueprintJson: handleExportBlueprintJson,
          onCopyBlueprintJson: handleCopyBlueprintJson,
          onExportVillageLayoutBlueprint: handleExportVillageLayoutBlueprint,
          onApplyBlueprint: handleApplyBlueprint,
          onOpenTemplateLibrary: handleOpenTemplateLibrary,
          viewpoints: [...HIDDEN_RAIN_VIEWPOINTS],
          activeViewpointId,
          onSelectViewpoint: handleSelectHiddenRainViewpoint,
          onResetHiddenRainWorld: handleResetHiddenRainWorld,
          onOpenReferenceGallery: () => setRefsGalleryOpen(true),
          venues: resolvedVenues,
          hoveredVenue,
          activeVenue: activeVenueInterior,
          interiorCameraPreset,
          onSelectInteriorCameraPreset: handleSelectInteriorCameraPreset,
          activeInteriorHotspotId,
          onSelectInteriorHotspot: handleSelectInteriorHotspot,
          interiorAudioEnabled,
          onToggleInteriorAudio: handleToggleInteriorAudio,
          onEnterVenue: handleEnterVenueInterior,
          onExitVenue: handleExitVenueInterior,
          onWarpOutsideVenue: handleWarpOutsideVenue,
          navigationMode: worldNavMode,
          onToggleNavigationMode: handleToggleWalkMode,
          walkSpots: AME_WALK_SPAWN_PRESETS,
          activeWalkSpotId,
          onSelectWalkSpot: handleSelectWalkSpot,
        }}
      />

      <ReferenceGalleryModal
        open={refsGalleryOpen}
        isDark={inkStyle === 'moonlit' || timeOfDay >= 0.72}
        onClose={() => setRefsGalleryOpen(false)}
      />
    </main>
  );
}
