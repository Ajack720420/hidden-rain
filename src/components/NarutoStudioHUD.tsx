import React, { useEffect, useMemo, useState } from 'react';
import {
  ArrowLeft,
  BookOpen,
  Boxes,
  Camera,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  ChevronUp,
  Code2,
  Compass,
  DoorOpen,
  Download,
  Eraser,
  Footprints,
  Globe,
  Grid3X3,
  Image as ImageIcon,
  Layers,
  MapPin,
  Moon,
  Package,
  RotateCw,
  Sun,
  Sunset,
  Trash2,
  Undo2,
  User,
  Volume2,
  VolumeX,
} from 'lucide-react';
import {
  CameraPresetId,
  CATEGORY_LABELS,
  getCameraPresetsForVillage,
  getLayoutsForVillage,
  getPiecesForVillage,
  GRID_UNIT,
  INK_STYLES,
  InkStyleId,
  MAJOR_VILLAGES,
  NARUTO_KIT_PIECES,
  NARUTO_PIECE_MAP,
  NarutoPieceId,
  PieceCategory,
  StarterLayoutId,
  StudioMode,
  VillageId,
} from '../naruto/narutoKitSpecs';
import { NarutoMeshStats } from '../naruto/exportNarutoGlb';
import { BuilderTool } from '../naruto/narutoScene';
import {
  formatTimeOfDayClock,
  getTimeOfDayPhaseInfo,
  TIME_OF_DAY_PRESETS,
} from '../naruto/timeOfDayLighting';
import {
  OpenWorldBlueprintSchematic,
  OpenWorldProject,
  OpenWorldShadowConfig,
  TerrainTemplateId,
} from '../world/openWorldModel';
import {
  OpenWorldNavigationMode,
  OpenWorldShadowStats,
  OpenWorldToolConfig,
} from '../world/openWorldRenderer';
import { AmegakureCameraViewpoint } from '../world/hiddenRainWorld';
import { AmeWalkSpotPreset } from '../world/ameWalkPhysics';
import {
  AmegakureResolvedVenue,
  InteriorCameraPresetId,
  InteriorDetailHotspot,
} from '../world/amegakureVenueInteriors';
import { TemplateCategory } from '../world/templateLibrary';
import { OpenWorldControls, OpenWorldDockTab } from './OpenWorldControls';

export type NarutoDockTab = 'catalog' | 'layouts' | 'style' | 'export';

export interface OpenWorldHudProps {
  project: OpenWorldProject;
  toolConfig: OpenWorldToolConfig;
  activeTab: OpenWorldDockTab;
  canUndo: boolean;
  cameraTarget: { x: number; z: number };
  shadowStats: OpenWorldShadowStats | null;
  onTabChange: (tab: OpenWorldDockTab) => void;
  onToolConfigChange: (patch: Partial<OpenWorldToolConfig>) => void;
  onShadowConfigChange: (patch: Partial<OpenWorldShadowConfig>) => void;
  onApplyTerrainTemplate: (template: TerrainTemplateId, sizeM: number) => void;
  onWaterLevelChange: (waterLevel: number) => void;
  onRenameWorld: (name: string) => void;
  onTeleportTo: (x: number, z: number) => void;
  onAddDistrictAtCamera: (name: string) => void;
  onDeleteDistrict: (id: string) => void;
  onUndo: () => void;
  onClearAssets: () => void;
  onSaveProjectJson: () => void;
  onLoadProjectJson: (file: File) => void;
  onExportTerrainGlb: () => void;
  onExportUnityOpenWorldZip: () => void;
  onExportBlueprintJson: (name: string) => void;
  onCopyBlueprintJson: (name: string) => Promise<boolean>;
  onExportVillageLayoutBlueprint: () => void;
  onApplyBlueprint: (
    blueprint: OpenWorldBlueprintSchematic,
    options: {
      mode: 'replace' | 'stamp';
      originX: number;
      originZ: number;
      rotDeg: number;
      scaleMultiplier: number;
    },
  ) => void;
  onOpenTemplateLibrary: (category?: TemplateCategory) => void;
  onOpenReferenceGallery?: () => void;
  viewpoints?: AmegakureCameraViewpoint[];
  activeViewpointId?: string;
  onSelectViewpoint?: (viewpoint: AmegakureCameraViewpoint) => void;
  onResetHiddenRainWorld?: () => void;
  venues?: AmegakureResolvedVenue[];
  hoveredVenue?: AmegakureResolvedVenue | null;
  activeVenue?: AmegakureResolvedVenue | null;
  onEnterVenue?: (venue: AmegakureResolvedVenue) => void;
  onExitVenue?: () => void;
  onWarpOutsideVenue?: (venue: AmegakureResolvedVenue) => void;
  interiorCameraPreset?: InteriorCameraPresetId;
  onSelectInteriorCameraPreset?: (preset: InteriorCameraPresetId) => void;
  activeInteriorHotspotId?: string | null;
  onSelectInteriorHotspot?: (hotspot: InteriorDetailHotspot | null) => void;
  interiorAudioEnabled?: boolean;
  onToggleInteriorAudio?: () => void;
  navigationMode?: OpenWorldNavigationMode;
  onToggleNavigationMode?: () => void;
  walkSpots?: readonly AmeWalkSpotPreset[];
  activeWalkSpotId?: string;
  onSelectWalkSpot?: (presetId: string) => void;
}

interface NarutoStudioHUDProps {
  village: VillageId;
  villageNotice: string | null;
  mode: StudioMode;
  activeTab: NarutoDockTab;
  dockCollapsed: boolean;
  inspectorPieceId: NarutoPieceId;
  activeLayoutId: StarterLayoutId | 'custom';
  placedCount: number;
  canUndo: boolean;
  builderTool: BuilderTool;
  builderPieceId: NarutoPieceId;
  builderRot: 0 | 1 | 2 | 3;
  inkStyle: InkStyleId;
  timeOfDay: number;
  outlinesEnabled: boolean;
  showScaleRef: boolean;
  gatesOpen: boolean;
  explodeAmount: number;
  activeCameraPreset: CameraPresetId;
  stats: NarutoMeshStats | null;
  exportingKey: string | null;
  exportProgress: string | null;
  exportStatus: { kind: 'success' | 'error'; text: string } | null;
  onSelectVillage: (village: VillageId) => void;
  onDismissNotice: () => void;
  onModeChange: (mode: StudioMode) => void;
  onTabChange: (tab: NarutoDockTab) => void;
  onToggleDock: () => void;
  onSelectInspectorPiece: (pieceId: NarutoPieceId) => void;
  onSelectLayout: (layoutId: StarterLayoutId) => void;
  onBuilderToolChange: (tool: BuilderTool) => void;
  onBuilderPieceChange: (pieceId: NarutoPieceId) => void;
  onRotateBuilder: () => void;
  onUndoBuilder: () => void;
  onClearBuilder: () => void;
  onInkStyleChange: (style: InkStyleId) => void;
  onTimeOfDayChange: (val: number, immediate?: boolean) => void;
  onToggleOutlines: () => void;
  onToggleScaleRef: () => void;
  onToggleGates: () => void;
  onExplodeChange: (val: number) => void;
  onCameraPresetChange: (preset: CameraPresetId) => void;
  onExportSinglePiece: (pieceId: NarutoPieceId) => void;
  onExportCurrentScene: () => void;
  onExportFullKitZip: () => void;
  onExportUnityPuertsBridge: () => void;
  onExportAllKitsUnityZip: () => void;
  openWorld: OpenWorldHudProps;
}

const ALL_CATEGORIES: Array<{ id: PieceCategory; label: string }> = [
  { id: 'weapons', label: CATEGORY_LABELS.weapons },
  { id: 'pickups', label: CATEGORY_LABELS.pickups },
  { id: 'hubInteriors', label: CATEGORY_LABELS.hubInteriors },
  { id: 'sunaInteriors', label: CATEGORY_LABELS.sunaInteriors },
  { id: 'kiriInteriors', label: CATEGORY_LABELS.kiriInteriors },
  { id: 'kumoInteriors', label: CATEGORY_LABELS.kumoInteriors },
  { id: 'iwaInteriors', label: CATEGORY_LABELS.iwaInteriors },
  { id: 'ameInteriors', label: CATEGORY_LABELS.ameInteriors },
  { id: 'dungeonInteriors', label: CATEGORY_LABELS.dungeonInteriors },
  { id: 'forests', label: CATEGORY_LABELS.forests },
  { id: 'rocks', label: CATEGORY_LABELS.rocks },
  { id: 'roads', label: CATEGORY_LABELS.roads },
  { id: 'water', label: CATEGORY_LABELS.water },
  { id: 'wildernessBuildings', label: CATEGORY_LABELS.wildernessBuildings },
  { id: 'shinobiProps', label: CATEGORY_LABELS.shinobiProps },
  { id: 'explorationLocations', label: CATEGORY_LABELS.explorationLocations },
  { id: 'smallSettlements', label: CATEGORY_LABELS.smallSettlements },
  { id: 'regionalVariants', label: CATEGORY_LABELS.regionalVariants },
  { id: 'landmarks', label: CATEGORY_LABELS.landmarks },
  { id: 'terraces', label: CATEGORY_LABELS.terraces },
  { id: 'houses', label: CATEGORY_LABELS.houses },
  { id: 'commercial', label: CATEGORY_LABELS.commercial },
  { id: 'buildings', label: CATEGORY_LABELS.buildings },
  { id: 'bridges', label: CATEGORY_LABELS.bridges },
  { id: 'props', label: CATEGORY_LABELS.props },
];

export const NarutoStudioHUD: React.FC<NarutoStudioHUDProps> = ({
  village,
  villageNotice,
  mode,
  activeTab,
  dockCollapsed,
  inspectorPieceId,
  activeLayoutId,
  placedCount,
  canUndo,
  builderTool,
  builderPieceId,
  builderRot,
  inkStyle,
  timeOfDay,
  outlinesEnabled,
  showScaleRef,
  gatesOpen,
  explodeAmount,
  activeCameraPreset,
  stats,
  exportingKey,
  exportProgress,
  exportStatus,
  onSelectVillage,
  onDismissNotice,
  onModeChange,
  onTabChange,
  onToggleDock,
  onSelectInspectorPiece,
  onSelectLayout,
  onBuilderToolChange,
  onBuilderPieceChange,
  onRotateBuilder,
  onUndoBuilder,
  onClearBuilder,
  onInkStyleChange,
  onTimeOfDayChange,
  onToggleOutlines,
  onToggleScaleRef,
  onToggleGates,
  onExplodeChange,
  onCameraPresetChange,
  onExportSinglePiece,
  onExportCurrentScene,
  onExportFullKitZip,
  onExportUnityPuertsBridge,
  onExportAllKitsUnityZip,
  openWorld,
}) => {
  const [categoryFilter, setCategoryFilter] = useState<'all' | PieceCategory>('all');
  const [venuesMenuOpen, setVenuesMenuOpen] = useState(false);
  const todPhase = getTimeOfDayPhaseInfo(timeOfDay);
  const todClock = formatTimeOfDayClock(timeOfDay);
  const isDark = inkStyle === 'moonlit' || timeOfDay >= 0.72;

  useEffect(() => {
    setCategoryFilter('all');
  }, [village]);

  useEffect(() => {
    setVenuesMenuOpen(false);
  }, [openWorld.activeVenue?.spec.id, dockCollapsed, mode]);

  const activeVillageMeta = useMemo(
    () => MAJOR_VILLAGES.find((v) => v.id === village) ?? MAJOR_VILLAGES[0],
    [village],
  );
  const cameraPresets = useMemo(() => getCameraPresetsForVillage(village), [village]);

  const villagePieces = useMemo(() => getPiecesForVillage(village), [village]);
  const visibleCategories = useMemo(() => {
    const present = new Set(villagePieces.map((p) => p.category));
    return [
      { id: 'all' as const, label: 'All' },
      ...ALL_CATEGORIES.filter((c) => present.has(c.id)),
    ];
  }, [villagePieces]);
  const filteredPieces = useMemo(
    () =>
      categoryFilter === 'all'
        ? villagePieces
        : villagePieces.filter((p) => p.category === categoryFilter),
    [villagePieces, categoryFilter],
  );
  const layouts = useMemo(() => getLayoutsForVillage(village), [village]);

  const activePieceSpec =
    NARUTO_PIECE_MAP[mode === 'builder' ? builderPieceId : inspectorPieceId] ?? villagePieces[0];

  const surfaceCls = isDark
    ? 'bg-slate-950/94 text-slate-100 border-slate-700/80'
    : 'bg-white/95 text-slate-900 border-slate-200';
  const mutedTextCls = isDark ? 'text-slate-400' : 'text-slate-500';
  const subSurfaceCls = isDark
    ? 'bg-slate-900 text-slate-200 border-slate-800'
    : 'bg-slate-100 text-slate-700 border-slate-200';

  const handlePieceClick = (id: NarutoPieceId) => {
    if (mode === 'builder') {
      onBuilderPieceChange(id);
      onBuilderToolChange('place');
    } else {
      onSelectInspectorPiece(id);
      if (mode !== 'inspector') {
        onModeChange('inspector');
      }
    }
  };

  const viewpoints = openWorld.viewpoints ?? [];
  const activeViewpoint =
    viewpoints.find((v) => v.id === openWorld.activeViewpointId) ?? viewpoints[0];
  const venues = openWorld.venues ?? [];
  const activeVenue = openWorld.activeVenue ?? null;
  const hoveredVenue = openWorld.hoveredVenue ?? null;
  const adjacentVenues = useMemo(() => {
    if (!activeVenue) return [];
    return activeVenue.spec.adjacentVenueIds
      .map((id) => venues.find((v) => v.spec.id === id))
      .filter((v): v is AmegakureResolvedVenue => Boolean(v));
  }, [activeVenue, venues]);

  const activeVenueIndex = useMemo(() => {
    if (!activeVenue) return -1;
    return venues.findIndex((v) => v.spec.id === activeVenue.spec.id);
  }, [activeVenue, venues]);

  const stepVenue = (delta: number) => {
    if (venues.length === 0 || activeVenueIndex < 0) return;
    const nextIdx = (activeVenueIndex + delta + venues.length) % venues.length;
    openWorld.onEnterVenue?.(venues[nextIdx]);
  };

  return (
    <div className="pointer-events-none fixed inset-0 z-10 flex flex-col justify-between p-4">
      {/* Top Bar: Focused Interior Mode OR 3-zone Amegakure Village Header */}
      {activeVenue ? (
        <header
          data-testid="venue-interior-header"
          className={`pointer-events-auto mx-auto flex w-full max-w-[1380px] flex-wrap items-center justify-between gap-2.5 rounded-xl border px-3 py-1.5 shadow-sm transition-colors ${surfaceCls}`}
        >
          <div className="flex items-center gap-2.5 min-w-0">
            <span
              aria-hidden="true"
              className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-lg text-sm font-bold ${
                isDark ? 'bg-violet-500/20 text-violet-300' : 'bg-slate-900 text-violet-300'
              }`}
            >
              雨
            </span>
            <div className="min-w-0 leading-tight">
              <div className="flex items-center gap-2.5 truncate">
                <span
                  className="truncate text-[13px] font-bold tracking-tight"
                  style={{ fontFamily: "'Outfit', sans-serif" }}
                >
                  {activeVenue.spec.title}
                </span>
                <span className={`text-[11px] font-medium whitespace-nowrap ${mutedTextCls}`}>
                  {activeVenue.spec.japaneseTag}
                </span>
              </div>
              <div className={`text-[10px] font-medium truncate ${mutedTextCls}`}>
                Amegakure · {activeVenue.spec.districtLabel} · {activeVenue.spec.modules.length}{' '}
                assembled asset{activeVenue.spec.modules.length === 1 ? '' : 's'}
              </div>
            </div>
          </div>

          {adjacentVenues.length > 0 && (
            <nav
              aria-label="Nearby Amegakure Venues"
              className="flex items-center gap-1 overflow-x-auto no-scrollbar"
            >
              <span className={`hidden lg:inline text-[11px] font-medium mr-1 ${mutedTextCls}`}>
                Nearby:
              </span>
              {adjacentVenues.map((adj) => (
                <button
                  key={adj.spec.id}
                  type="button"
                  data-testid={`switch-venue-${adj.spec.id}`}
                  onClick={() => openWorld.onEnterVenue?.(adj)}
                  className={`rounded-lg border px-2.5 py-1 text-[11px] font-semibold whitespace-nowrap shrink-0 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-violet-500 ${subSurfaceCls} hover:border-violet-400`}
                >
                  {adj.spec.shortTitle}
                </button>
              ))}
            </nav>
          )}

          <div className="flex items-center gap-1.5 shrink-0">
            {venues.length > 1 && activeVenueIndex >= 0 && (
              <div
                role="group"
                aria-label="Tour Amegakure Venues"
                className={`flex items-center gap-0.5 rounded-lg border px-1 py-0.5 ${subSurfaceCls}`}
              >
                <button
                  type="button"
                  data-testid="prev-venue-btn"
                  onClick={() => stepVenue(-1)}
                  title="Previous venue interior"
                  aria-label="Previous venue interior"
                  className="rounded p-1 hover:bg-teal-500/15 whitespace-nowrap shrink-0 transition-colors"
                >
                  <ChevronLeft className="h-3.5 w-3.5" aria-hidden="true" />
                </button>
                <span className={`px-1 text-[10px] font-semibold tabular-nums whitespace-nowrap ${mutedTextCls}`}>
                  {activeVenueIndex + 1}/{venues.length}
                </span>
                <button
                  type="button"
                  data-testid="next-venue-btn"
                  onClick={() => stepVenue(1)}
                  title="Next venue interior"
                  aria-label="Next venue interior"
                  className="rounded p-1 hover:bg-teal-500/15 whitespace-nowrap shrink-0 transition-colors"
                >
                  <ChevronRight className="h-3.5 w-3.5" aria-hidden="true" />
                </button>
              </div>
            )}

            {openWorld.onSelectInteriorCameraPreset && (
              <div
                role="group"
                aria-label="Interior Camera Angle"
                className={`hidden md:flex items-center gap-0.5 rounded-lg border p-0.5 ${subSurfaceCls}`}
              >
                {(
                  [
                    ['cutaway', 'Cutaway'],
                    ['inside', 'Inside'],
                    ['closeup', 'Close-Up'],
                  ] as const
                ).map(([presetId, label]) => {
                  const active = (openWorld.interiorCameraPreset ?? 'cutaway') === presetId;
                  return (
                    <button
                      key={presetId}
                      type="button"
                      data-testid={`interior-cam-${presetId}`}
                      aria-pressed={active}
                      onClick={() => openWorld.onSelectInteriorCameraPreset?.(presetId)}
                      className={`rounded-md px-2 py-1 text-[11px] font-semibold whitespace-nowrap transition-colors ${
                        active
                          ? isDark
                            ? 'bg-violet-400 text-slate-950'
                            : 'bg-slate-900 text-white'
                          : isDark
                            ? 'text-slate-300 hover:text-white'
                            : 'text-slate-600 hover:text-slate-900'
                      }`}
                    >
                      {label}
                    </button>
                  );
                })}
              </div>
            )}

            <div
              role="group"
              aria-label="Interior Lighting"
              className={`hidden sm:flex items-center gap-0.5 rounded-lg border p-0.5 ${subSurfaceCls}`}
            >
              {TIME_OF_DAY_PRESETS.map((preset) => {
                const active = Math.abs(timeOfDay - preset.value) < 0.08;
                const compactLabel =
                  preset.id === 'night' ? 'Night' : preset.id === 'sunset' ? 'Dusk' : 'Day';
                return (
                  <button
                    key={preset.id}
                    type="button"
                    onClick={() => onTimeOfDayChange(preset.value, true)}
                    aria-pressed={active}
                    title={`${preset.label} (${preset.clockLabel})`}
                    className={`rounded-md px-2 py-1 text-[11px] font-semibold whitespace-nowrap transition-colors ${
                      active
                        ? isDark
                          ? 'bg-sky-400 text-slate-950'
                          : 'bg-slate-900 text-white'
                        : isDark
                          ? 'text-slate-300 hover:text-white'
                          : 'text-slate-600 hover:text-slate-900'
                    }`}
                  >
                    {compactLabel}
                  </button>
                );
              })}
            </div>

            {openWorld.onToggleInteriorAudio && (
              <button
                type="button"
                data-testid="interior-audio-toggle"
                aria-pressed={Boolean(openWorld.interiorAudioEnabled)}
                aria-label={openWorld.interiorAudioEnabled ? 'Mute interior rain ambience' : 'Play interior rain ambience'}
                title={openWorld.interiorAudioEnabled ? 'Mute rain ambience' : 'Play Amegakure rain ambience'}
                onClick={() => openWorld.onToggleInteriorAudio?.()}
                className={`flex items-center gap-1 rounded-lg border px-2 py-1 text-[11px] font-semibold whitespace-nowrap shrink-0 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-500 ${
                  openWorld.interiorAudioEnabled
                    ? isDark
                      ? 'border-sky-400 bg-sky-500/20 text-sky-200'
                      : 'border-slate-900 bg-slate-900 text-white'
                    : subSurfaceCls
                }`}
              >
                {openWorld.interiorAudioEnabled ? (
                  <Volume2 className="h-3.5 w-3.5" aria-hidden="true" />
                ) : (
                  <VolumeX className="h-3.5 w-3.5" aria-hidden="true" />
                )}
                <span className="hidden xl:inline">Rain</span>
              </button>
            )}

            <button
              type="button"
              data-testid="exit-venue-interior-btn"
              onClick={() => openWorld.onExitVenue?.()}
              className={`flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-[11px] font-semibold whitespace-nowrap shrink-0 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-500 ${
                isDark
                  ? 'bg-teal-400 text-slate-950 hover:bg-teal-300'
                  : 'bg-slate-900 text-white hover:bg-slate-800'
              }`}
            >
              <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Return to Village (Esc)</span>
            </button>
          </div>
        </header>
      ) : (
        <div className="relative mx-auto w-full max-w-[1380px]">
          <header
            className={`pointer-events-auto flex w-full items-center justify-between gap-2.5 rounded-xl border px-3 py-1.5 shadow-sm transition-colors ${surfaceCls}`}
          >
            <div className="flex items-center gap-2 whitespace-nowrap shrink-0">
              <span
                aria-hidden="true"
                className={`flex h-7 w-7 items-center justify-center rounded-lg text-sm font-bold ${
                  isDark ? 'bg-violet-500/20 text-violet-300' : 'bg-slate-900 text-violet-300'
                }`}
              >
                雨
              </span>
              <div className="leading-tight">
                <div
                  className="text-[13px] font-bold tracking-tight"
                  style={{ fontFamily: "'Outfit', sans-serif" }}
                >
                  Amegakure
                </div>
                <div className={`text-[10px] font-medium ${mutedTextCls}`}>
                  Hidden Rain · 1:1
                </div>
              </div>
            </div>

            <nav
              aria-label="Hidden Rain Village Districts"
              className="flex items-center gap-0.5 overflow-x-auto no-scrollbar"
            >
              {viewpoints.map((vp) => {
                const isSelected = vp.id === activeViewpoint?.id;
                return (
                  <button
                    key={vp.id}
                    type="button"
                    data-testid={`viewpoint-${vp.id}`}
                    onClick={() => openWorld.onSelectViewpoint?.(vp)}
                    aria-current={isSelected ? 'location' : undefined}
                    title={`${vp.label} (${vp.japaneseTag}) — ${vp.description}`}
                    className={`rounded-lg px-2 py-1.5 text-[11px] font-semibold whitespace-nowrap shrink-0 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-violet-500 ${
                      isSelected
                        ? isDark
                          ? 'bg-violet-400 text-slate-950'
                          : 'bg-slate-900 text-white'
                        : isDark
                          ? 'text-slate-200 hover:bg-slate-800'
                          : 'text-slate-700 hover:bg-slate-100'
                    }`}
                  >
                    {vp.label}
                  </button>
                );
              })}
            </nav>

            <div className="flex items-center gap-1.5 shrink-0">
              {openWorld.onToggleNavigationMode && (
                <button
                  type="button"
                  data-testid="toggle-walk-mode-btn"
                  onClick={() => openWorld.onToggleNavigationMode?.()}
                  aria-pressed={openWorld.navigationMode === 'walk'}
                  title={
                    openWorld.navigationMode === 'walk'
                      ? 'Switch back to aerial Fly Camera (V)'
                      : 'Drop to street level and walk Amegakure on foot (V)'
                  }
                  className={`flex items-center gap-1.5 rounded-lg border px-2.5 py-1.5 text-[11px] font-semibold whitespace-nowrap shrink-0 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-violet-500 ${
                    openWorld.navigationMode === 'walk'
                      ? isDark
                        ? 'border-amber-400 bg-amber-400 text-slate-950'
                        : 'border-amber-600 bg-amber-500 text-slate-950'
                      : `${subSurfaceCls} hover:border-amber-400`
                  }`}
                >
                  <Footprints className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>{openWorld.navigationMode === 'walk' ? 'Walking' : 'Walk Street'}</span>
                </button>
              )}

              <div
                role="group"
                aria-label="Quick Lighting"
                className={`hidden sm:flex items-center gap-0.5 rounded-lg border p-0.5 ${subSurfaceCls}`}
              >
                {TIME_OF_DAY_PRESETS.map((preset) => {
                  const active = Math.abs(timeOfDay - preset.value) < 0.08;
                  const compactLabel =
                    preset.id === 'night' ? 'Night' : preset.id === 'sunset' ? 'Dusk' : 'Day';
                  return (
                    <button
                      key={preset.id}
                      type="button"
                      onClick={() => onTimeOfDayChange(preset.value, true)}
                      aria-pressed={active}
                      title={`${preset.label} (${preset.clockLabel})`}
                      className={`rounded-md px-2 py-1 text-[11px] font-semibold whitespace-nowrap transition-colors ${
                        active
                          ? isDark
                            ? 'bg-violet-400 text-slate-950'
                            : 'bg-slate-900 text-white'
                          : isDark
                            ? 'text-slate-300 hover:text-white'
                            : 'text-slate-600 hover:text-slate-900'
                      }`}
                    >
                      {compactLabel}
                    </button>
                  );
                })}
              </div>

              {openWorld.onOpenReferenceGallery && (
                <button
                  type="button"
                  data-testid="open-refs-gallery-btn"
                  onClick={() => openWorld.onOpenReferenceGallery?.()}
                  title="Browse and copy paths for the 9 saved Amegakure reference images"
                  className={`flex items-center gap-1.5 rounded-lg border px-2.5 py-1.5 text-[11px] font-semibold whitespace-nowrap shrink-0 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-violet-500 ${subSurfaceCls} hover:border-violet-400`}
                >
                  <ImageIcon className="h-3.5 w-3.5 text-violet-400" aria-hidden="true" />
                  <span>Refs (9)</span>
                </button>
              )}

              {venues.length > 0 && (
                <button
                  type="button"
                  data-testid="venues-directory-btn"
                  onClick={() => setVenuesMenuOpen((open) => !open)}
                  aria-expanded={venuesMenuOpen}
                  className={`flex items-center gap-1.5 rounded-lg border px-2.5 py-1.5 text-[11px] font-semibold whitespace-nowrap shrink-0 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-violet-500 ${
                    venuesMenuOpen
                      ? isDark
                        ? 'border-violet-400 bg-violet-500/20 text-violet-200'
                        : 'border-slate-900 bg-violet-50 text-slate-900'
                      : subSurfaceCls
                  }`}
                >
                  <DoorOpen className="h-3.5 w-3.5 text-sky-400" aria-hidden="true" />
                  <span>Interiors ({venues.length})</span>
                </button>
              )}

              <button
                type="button"
                onClick={onToggleDock}
                aria-expanded={!dockCollapsed}
                className={`flex items-center gap-1 rounded-lg px-2.5 py-1.5 text-[11px] font-semibold whitespace-nowrap shrink-0 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-violet-500 ${
                  isDark
                    ? 'bg-slate-800 text-slate-100 hover:bg-slate-700'
                    : 'bg-slate-900 text-white hover:bg-slate-800'
                }`}
              >
                {dockCollapsed ? (
                  <>
                    <ChevronUp className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>Map Tools</span>
                  </>
                ) : (
                  <>
                    <ChevronDown className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>Hide Tools</span>
                  </>
                )}
              </button>
            </div>
          </header>

          {venuesMenuOpen && venues.length > 0 && (
            <section
              aria-label="Enterable Amegakure Venue Interiors"
              data-testid="venues-directory-panel"
              className={`pointer-events-auto absolute right-0 top-full z-20 mt-2 w-full max-w-[540px] rounded-xl border p-3 shadow-lg ${surfaceCls}`}
            >
              <div className="flex items-center justify-between gap-2 border-b border-current/10 pb-2">
                <div>
                  <h2 className="text-xs font-bold tracking-tight">
                    Amegakure Enterable Interiors
                  </h2>
                  <p className={`text-[11px] ${mutedTextCls}`}>
                    Click any glowing doorway in the village or launch straight inside below.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setVenuesMenuOpen(false)}
                  className={`rounded-md px-2 py-1 text-[11px] font-semibold ${mutedTextCls} hover:underline`}
                >
                  Close
                </button>
              </div>

              <div className="mt-2 max-h-[430px] space-y-1.5 overflow-y-auto pr-1">
                {venues.map((v) => (
                  <div
                    key={v.spec.id}
                    className={`flex items-center justify-between gap-2 rounded-lg border px-2.5 py-2 ${subSurfaceCls}`}
                  >
                    <div className="min-w-0">
                      <div className="flex items-center gap-1.5 truncate">
                        <span className="truncate text-xs font-semibold">{v.spec.title}</span>
                        <span className={`text-[10px] shrink-0 ${mutedTextCls}`}>
                          {v.spec.japaneseTag}
                        </span>
                      </div>
                      <div className={`text-[10px] truncate ${mutedTextCls}`}>
                        {v.spec.districtLabel} · {v.spec.modules.length}{' '}
                        {v.spec.modules.length === 1 ? 'module' : 'modules & props'}
                      </div>
                    </div>

                    <div className="flex items-center gap-1 shrink-0">
                      <button
                        type="button"
                        data-testid={`warp-venue-${v.spec.id}`}
                        onClick={() => {
                          setVenuesMenuOpen(false);
                          openWorld.onWarpOutsideVenue?.(v);
                        }}
                        title={`Fly camera outside ${v.spec.title}`}
                        className={`flex items-center gap-1 rounded-md border px-2 py-1 text-[11px] font-medium transition-colors ${
                          isDark
                            ? 'border-slate-700 bg-slate-950 text-slate-200 hover:border-sky-400'
                            : 'border-slate-300 bg-white text-slate-700 hover:border-slate-900'
                        }`}
                      >
                        <Compass className="h-3 w-3" aria-hidden="true" />
                        <span>Door</span>
                      </button>

                      <button
                        type="button"
                        data-testid={`enter-venue-${v.spec.id}`}
                        onClick={() => {
                          setVenuesMenuOpen(false);
                          openWorld.onEnterVenue?.(v);
                        }}
                        className={`flex items-center gap-1 rounded-md px-2.5 py-1 text-[11px] font-semibold transition-colors ${
                          isDark
                            ? 'bg-teal-400 text-slate-950 hover:bg-teal-300'
                            : 'bg-slate-900 text-white hover:bg-slate-800'
                        }`}
                      >
                        <DoorOpen className="h-3 w-3" aria-hidden="true" />
                        <span>Enter</span>
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </section>
          )}
        </div>
      )}

      {/* Lightweight export or reset feedback toast */}
      {(villageNotice || exportStatus) && (
        <div className="pointer-events-auto mx-auto mt-2 flex max-w-xl items-center justify-between gap-4 rounded-lg border px-4 py-2 text-xs font-medium shadow-sm transition-opacity bg-slate-900 text-white border-slate-700">
          <span>{exportStatus ? exportStatus.text : villageNotice}</span>
          <button
            type="button"
            onClick={onDismissNotice}
            aria-label="Dismiss message"
            className="text-slate-300 hover:text-white whitespace-nowrap shrink-0 underline"
          >
            Dismiss
          </button>
        </div>
      )}

      {/* Spacer keeping the entire center 3D viewport unobstructed */}
      <div className="flex-1" />

      {/* Focused Interior Summary & Interactive Detail Hotspots Bar OR Exterior Portal Prompt + Collapsible Map Dock */}
      {activeVenue ? (
        <div className="pointer-events-auto mx-auto flex w-full max-w-[980px] flex-col items-center">
          <div
            data-testid="venue-interior-footer"
            className={`flex w-full flex-col gap-1.5 rounded-xl border px-3.5 py-2 text-xs shadow-sm ${surfaceCls}`}
          >
            {activeVenue.spec.hotspots.length > 0 && openWorld?.onSelectInteriorHotspot && (
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex flex-wrap items-center gap-1.5">
                  <span className={`text-[10.5px] font-semibold uppercase tracking-wide ${mutedTextCls}`}>
                    Inspect:
                  </span>
                  {activeVenue.spec.hotspots.map((hs) => {
                    const isFocused = openWorld.activeInteriorHotspotId === hs.id;
                    return (
                      <button
                        key={hs.id}
                        type="button"
                        data-testid={`interior-hotspot-${hs.id}`}
                        onClick={() => openWorld.onSelectInteriorHotspot?.(hs)}
                        className={`rounded-md border px-2 py-0.5 text-[11px] font-medium transition-colors ${
                          isFocused
                            ? isDark
                              ? 'border-cyan-400/70 bg-cyan-500/20 text-cyan-200'
                              : 'border-slate-900 bg-slate-900 text-white'
                            : isDark
                              ? 'border-slate-700 bg-slate-800/80 text-slate-200 hover:bg-slate-700'
                              : 'border-slate-300 bg-white text-slate-700 hover:bg-slate-100'
                        }`}
                      >
                        {hs.label}
                      </button>
                    );
                  })}
                </div>
                <span className={`text-[10.5px] font-medium whitespace-nowrap ${mutedTextCls}`}>
                  Drag to orbit · Scroll to zoom · WASD to walk · R to re-center · Esc to exit
                </span>
              </div>
            )}
            <div className="flex items-center justify-between gap-2">
              <span className="leading-snug text-[11.5px]">
                {activeVenue.spec.hotspots.find((h) => h.id === openWorld?.activeInteriorHotspotId)?.note ??
                  activeVenue.spec.summary}
              </span>
            </div>
          </div>
        </div>
      ) : (
        <div className="pointer-events-auto mx-auto flex w-full max-w-[980px] flex-col items-center gap-2">
          {hoveredVenue && (
            <div
              data-testid="hovered-venue-prompt"
              className={`flex items-center gap-2 rounded-lg border px-3 py-1.5 text-xs shadow-sm ${surfaceCls}`}
            >
              <MapPin className="h-3.5 w-3.5 text-teal-500 shrink-0" aria-hidden="true" />
              <span className="font-semibold">{hoveredVenue.spec.title}</span>
              <span className={mutedTextCls}>{hoveredVenue.spec.japaneseTag}</span>
              <span className={`font-medium ${isDark ? 'text-teal-300' : 'text-teal-700'}`}>
                · Click doorway or building to enter
              </span>
            </div>
          )}

          {dockCollapsed && openWorld.navigationMode === 'walk' && (
            <div
              data-testid="walk-mode-hud-bar"
              className={`flex flex-wrap items-center justify-center gap-2 rounded-xl border px-3 py-1.5 text-xs shadow-sm ${surfaceCls}`}
            >
              <span className="flex items-center gap-1.5 font-semibold whitespace-nowrap text-amber-400">
                <Footprints className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Street Walk</span>
              </span>
              {openWorld.walkSpots && openWorld.walkSpots.length > 0 && (
                <div className="flex items-center gap-1">
                  {openWorld.walkSpots.map((spot) => {
                    const selected = openWorld.activeWalkSpotId === spot.id;
                    return (
                      <button
                        key={spot.id}
                        type="button"
                        data-testid={`walk-spot-${spot.id}`}
                        onClick={() => openWorld.onSelectWalkSpot?.(spot.id)}
                        title={`${spot.label} (${spot.japaneseTag})`}
                        className={`rounded-md px-2 py-0.5 text-[11px] font-semibold whitespace-nowrap transition-colors ${
                          selected
                            ? isDark
                              ? 'bg-amber-400 text-slate-950'
                              : 'bg-slate-900 text-white'
                            : isDark
                              ? 'bg-slate-800/80 text-slate-200 hover:bg-slate-700'
                              : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                        }`}
                      >
                        {spot.label}
                      </button>
                    );
                  })}
                </div>
              )}
              <span className={`hidden md:inline text-[11px] ${mutedTextCls}`}>
                WASD Walk · Shift Dash · Drag Look Up · Click Doors · V Fly
              </span>
            </div>
          )}

          {dockCollapsed && openWorld.navigationMode !== 'walk' && (
            <div
              className={`flex items-center gap-3 rounded-lg border px-3.5 py-1.5 text-xs shadow-sm ${surfaceCls}`}
            >
              <span className="font-semibold whitespace-nowrap">
                {activeViewpoint?.label ?? 'Amegakure'}
              </span>
              <span className={`hidden sm:inline ${mutedTextCls}`}>
                Drag to orbit · Scroll to zoom · WASD / Q / E to fly · V to walk streets · Click glowing doors
              </span>
              <button
                type="button"
                onClick={onToggleDock}
                aria-expanded={false}
                className={`flex items-center gap-1 font-semibold whitespace-nowrap ${
                  isDark ? 'text-violet-300 hover:text-violet-200' : 'text-slate-900 hover:underline'
                }`}
              >
                <ChevronUp className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Open Tools</span>
              </button>
            </div>
          )}

          {!dockCollapsed && (
          <section
            aria-label="Amegakure Hidden Rain Village Map Controls"
            className={`w-full rounded-xl border p-3.5 shadow-md transition-colors ${surfaceCls}`}
          >
            {/* Dock Toolbar Row: Amegakure Map Title + Unboxed Geometry Metadata */}
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-current/10 pb-2">
              <div className="flex items-center gap-2">
                <span className="text-xs font-bold tracking-tight">
                  Amegakure Open World
                </span>
                <span className={`text-xs ${mutedTextCls}`}>
                  · {activeViewpoint?.japaneseTag ?? '雨隠れの里'}
                </span>
              </div>

              {/* Quiet unboxed tabular metadata (zero pill boxes!) */}
              <div
                className={`flex items-center gap-1.5 text-[11px] font-mono tabular-nums whitespace-nowrap ${mutedTextCls}`}
              >
                {mode === 'world' ? (
                  <>
                    <span>{openWorld.project.name}</span>
                    <span aria-hidden="true">·</span>
                    <span>
                      {openWorld.project.terrain.sizeM}×{openWorld.project.terrain.sizeM}m
                    </span>
                    <span aria-hidden="true">·</span>
                    <span data-testid="world-asset-count">
                      {openWorld.project.assets.length} placed
                    </span>
                    {stats && (
                      <>
                        <span aria-hidden="true">·</span>
                        <span>{stats.triangles.toLocaleString()} tris</span>
                      </>
                    )}
                  </>
                ) : (
                  <>
                    <span>{activeVillageMeta.japaneseName}</span>
                    <span aria-hidden="true">·</span>
                    <span>{GRID_UNIT.toFixed(0)}m grid</span>
                    <span aria-hidden="true">·</span>
                    <span>
                      {mode === 'inspector'
                        ? `${activePieceSpec.gridW * GRID_UNIT}×${activePieceSpec.gridD * GRID_UNIT}m`
                        : `${placedCount} placed`}
                    </span>
                    {stats && (
                      <>
                        <span aria-hidden="true">·</span>
                        <span>{stats.triangles.toLocaleString()} tris</span>
                      </>
                    )}
                  </>
                )}
              </div>
            </div>

            {/* Dynamic Time-of-Day Lighting Strip (Day · Sunset · Moonlight Shinobi Night) */}
            <div className="mt-2 flex flex-wrap items-center justify-between gap-3 border-b border-current/10 pb-2">
              <div className="flex items-center gap-2 shrink-0">
                {todPhase.phaseId === 'day' ? (
                  <Sun className="h-3.5 w-3.5 text-amber-500" aria-hidden="true" />
                ) : todPhase.phaseId === 'sunset' ? (
                  <Sunset className="h-3.5 w-3.5 text-orange-500" aria-hidden="true" />
                ) : (
                  <Moon className="h-3.5 w-3.5 text-sky-300" aria-hidden="true" />
                )}
                <label
                  htmlFor="time-of-day-slider"
                  className="text-xs font-semibold whitespace-nowrap"
                >
                  Lighting
                </label>
                <span
                  data-testid="tod-readout"
                  className={`text-xs font-mono tabular-nums whitespace-nowrap ${mutedTextCls}`}
                >
                  {todPhase.phaseLabel} · {todClock}
                </span>
              </div>

              <div className="flex flex-1 min-w-[180px] max-w-[380px] items-center gap-2">
                <input
                  id="time-of-day-slider"
                  type="range"
                  min={0}
                  max={1}
                  step={0.01}
                  value={timeOfDay}
                  aria-label="Time of day lighting"
                  aria-valuetext={`${todPhase.phaseLabel} (${todClock})`}
                  onChange={(e) => onTimeOfDayChange(Number(e.target.value))}
                  className="h-2 w-full cursor-pointer appearance-none rounded-full bg-gradient-to-r from-sky-400 via-orange-400 to-indigo-950 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-500 [&::-webkit-slider-thumb]:h-4 [&::-webkit-slider-thumb]:w-4 [&::-webkit-slider-thumb]:appearance-none [&::-webkit-slider-thumb]:rounded-full [&::-webkit-slider-thumb]:border-2 [&::-webkit-slider-thumb]:border-slate-900 [&::-webkit-slider-thumb]:bg-white [&::-webkit-slider-thumb]:shadow-sm [&::-moz-range-thumb]:h-4 [&::-moz-range-thumb]:w-4 [&::-moz-range-thumb]:rounded-full [&::-moz-range-thumb]:border-2 [&::-moz-range-thumb]:border-slate-900 [&::-moz-range-thumb]:bg-white"
                />
              </div>

              <div role="group" aria-label="Time of day presets" className="flex items-center gap-1 shrink-0">
                {TIME_OF_DAY_PRESETS.map((preset) => {
                  const active = Math.abs(timeOfDay - preset.value) < 0.08;
                  return (
                    <button
                      key={preset.id}
                      type="button"
                      onClick={() => onTimeOfDayChange(preset.value, true)}
                      aria-pressed={active}
                      title={`${preset.label} (${preset.clockLabel})`}
                      className={`flex items-center gap-1.5 rounded-md border px-2 py-1 text-xs font-medium whitespace-nowrap transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-500 ${
                        active
                          ? isDark
                            ? 'border-amber-400 bg-slate-800 text-amber-300'
                            : 'border-slate-900 bg-slate-900 text-white'
                          : subSurfaceCls
                      }`}
                    >
                      <span
                        className="h-2 w-2 rounded-xs border border-black/25"
                        style={{ backgroundColor: preset.swatch }}
                        aria-hidden="true"
                      />
                      <span>{preset.shortLabel}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* OPEN WORLD MAP BUILDER CONTROLS */}
            {mode === 'world' ? (
              <OpenWorldControls
                project={openWorld.project}
                toolConfig={openWorld.toolConfig}
                activeTab={openWorld.activeTab}
                isDark={isDark}
                canUndo={openWorld.canUndo}
                cameraTarget={openWorld.cameraTarget}
                shadowStats={openWorld.shadowStats}
                exportingKey={exportingKey}
                exportProgress={exportProgress}
                onTabChange={openWorld.onTabChange}
                onToolConfigChange={openWorld.onToolConfigChange}
                onShadowConfigChange={openWorld.onShadowConfigChange}
                onApplyTerrainTemplate={openWorld.onApplyTerrainTemplate}
                onWaterLevelChange={openWorld.onWaterLevelChange}
                onRenameWorld={openWorld.onRenameWorld}
                onTeleportTo={openWorld.onTeleportTo}
                onAddDistrictAtCamera={openWorld.onAddDistrictAtCamera}
                onDeleteDistrict={openWorld.onDeleteDistrict}
                onUndo={openWorld.onUndo}
                onClearAssets={openWorld.onClearAssets}
                onSaveProjectJson={openWorld.onSaveProjectJson}
                onLoadProjectJson={openWorld.onLoadProjectJson}
                onExportTerrainGlb={openWorld.onExportTerrainGlb}
                onExportUnityOpenWorldZip={openWorld.onExportUnityOpenWorldZip}
                onExportBlueprintJson={openWorld.onExportBlueprintJson}
                onCopyBlueprintJson={openWorld.onCopyBlueprintJson}
                onExportVillageLayoutBlueprint={openWorld.onExportVillageLayoutBlueprint}
                onApplyBlueprint={openWorld.onApplyBlueprint}
                onOpenTemplateLibrary={openWorld.onOpenTemplateLibrary}
                onResetHiddenRainWorld={openWorld.onResetHiddenRainWorld}
              />
            ) : (
              <>
            {/* Builder Quick Action Strip (visible only in Builder mode) */}
            {mode === 'builder' && (
              <div className="mt-2.5 flex flex-wrap items-center justify-between gap-2 border-b border-current/10 pb-2.5">
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => onBuilderToolChange('place')}
                    aria-pressed={builderTool === 'place'}
                    className={`rounded-md px-2.5 py-1.5 text-xs font-semibold whitespace-nowrap transition-colors ${
                      builderTool === 'place'
                        ? isDark
                          ? 'bg-amber-400 text-slate-950'
                          : 'bg-slate-900 text-white'
                        : subSurfaceCls
                    }`}
                  >
                    Place Piece
                  </button>
                  <button
                    type="button"
                    onClick={() => onBuilderToolChange('erase')}
                    aria-pressed={builderTool === 'erase'}
                    className={`flex items-center gap-1 rounded-md px-2.5 py-1.5 text-xs font-semibold whitespace-nowrap transition-colors ${
                      builderTool === 'erase'
                        ? 'bg-red-600 text-white'
                        : subSurfaceCls
                    }`}
                  >
                    <Eraser className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>Erase</span>
                  </button>
                  <button
                    type="button"
                    onClick={onRotateBuilder}
                    className={`flex items-center gap-1 rounded-md border px-2.5 py-1.5 text-xs font-medium whitespace-nowrap ${subSurfaceCls}`}
                  >
                    <RotateCw className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>Rotate {builderRot * 90}°</span>
                  </button>
                </div>

                <div className="flex items-center gap-2">
                  <span className={`text-xs ${mutedTextCls}`}>
                    Click ground to snap · R to rotate
                  </span>
                  <button
                    type="button"
                    onClick={onUndoBuilder}
                    disabled={!canUndo}
                    className={`flex items-center gap-1 rounded-md border px-2.5 py-1.5 text-xs font-medium whitespace-nowrap disabled:opacity-40 ${subSurfaceCls}`}
                  >
                    <Undo2 className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>Undo</span>
                  </button>
                  <button
                    type="button"
                    onClick={onClearBuilder}
                    className={`flex items-center gap-1 rounded-md border px-2.5 py-1.5 text-xs font-medium whitespace-nowrap ${subSurfaceCls}`}
                  >
                    <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>Clear Grid</span>
                  </button>
                </div>
              </div>
            )}

            {/* TAB 1: MODULAR KIT PIECES CATALOG */}
            {activeTab === 'catalog' && (
              <div className="mt-2.5 space-y-2.5">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-1 overflow-x-auto no-scrollbar">
                    {visibleCategories.map((cat) => {
                      const active = categoryFilter === cat.id;
                      return (
                        <button
                          key={cat.id}
                          type="button"
                          onClick={() => setCategoryFilter(cat.id)}
                          aria-pressed={active}
                          className={`rounded-md px-2.5 py-1 text-xs font-medium whitespace-nowrap shrink-0 transition-colors ${
                            active
                              ? isDark
                                ? 'bg-slate-800 text-amber-300'
                                : 'bg-slate-200 text-slate-900'
                              : mutedTextCls
                          }`}
                        >
                          {cat.label}
                        </button>
                      );
                    })}
                  </div>

                  {activePieceSpec && (
                    <div className={`text-xs truncate max-w-md ${mutedTextCls}`}>
                      <strong className={isDark ? 'text-slate-100' : 'text-slate-900'}>
                        {activePieceSpec.title}
                      </strong>{' '}
                      · {activePieceSpec.gridW * GRID_UNIT}×{activePieceSpec.gridD * GRID_UNIT}m, H{' '}
                      {activePieceSpec.heightM}m
                    </div>
                  )}
                </div>

                {/* Horizontal scrollable compact piece strip */}
                <div className="flex gap-2 overflow-x-auto pb-1 no-scrollbar">
                  {filteredPieces.map((piece) => {
                    const selected =
                      (mode === 'builder' ? builderPieceId : inspectorPieceId) === piece.id;
                    return (
                      <button
                        key={piece.id}
                        type="button"
                        onClick={() => handlePieceClick(piece.id)}
                        aria-pressed={selected}
                        className={`flex min-w-[162px] max-w-[180px] shrink-0 flex-col items-start rounded-lg border px-3 py-2 text-left transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-500 ${
                          selected
                            ? isDark
                              ? 'border-amber-400 bg-slate-900 text-white'
                              : 'border-slate-900 bg-slate-900 text-white'
                            : isDark
                              ? 'border-slate-800 bg-slate-900/60 text-slate-200 hover:border-slate-600'
                              : 'border-slate-200 bg-slate-50 text-slate-900 hover:border-slate-400'
                        }`}
                      >
                        <span className="w-full truncate text-xs font-semibold">{piece.title}</span>
                        <span
                          className={`mt-0.5 text-[11px] font-mono tabular-nums ${
                            selected ? 'text-amber-300' : mutedTextCls
                          }`}
                        >
                          {piece.gridW}×{piece.gridD} · H {piece.heightM}m
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>
            )}

            {/* TAB 2: STARTER LAYOUTS */}
            {activeTab === 'layouts' && (
              <div className="mt-2.5 space-y-2">
                <div className="flex items-center justify-between gap-2">
                  <span className={`text-xs ${mutedTextCls}`}>
                    Quick starter districts for {activeVillageMeta.name}, or open the full library
                    to load entire open-world village maps.
                  </span>
                  <button
                    type="button"
                    data-testid="layouts-open-template-library-btn"
                    onClick={() => openWorld.onOpenTemplateLibrary('all')}
                    className={`flex items-center gap-1.5 rounded-md border px-2.5 py-1 text-xs font-semibold whitespace-nowrap shrink-0 ${subSurfaceCls} hover:border-amber-500`}
                  >
                    <BookOpen className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>Template Library</span>
                  </button>
                </div>

                <div
                  className={`grid grid-cols-1 gap-2 ${
                    layouts.length === 3 ? 'sm:grid-cols-3' : 'sm:grid-cols-2 lg:grid-cols-4'
                  }`}
                >
                  {layouts.map((layout) => {
                    const active = activeLayoutId === layout.id && mode !== 'inspector';
                    return (
                      <button
                        key={layout.id}
                        type="button"
                        onClick={() => onSelectLayout(layout.id)}
                        aria-pressed={active}
                        className={`flex flex-col items-start rounded-lg border p-3 text-left transition-colors ${
                          active
                            ? isDark
                              ? 'border-amber-400 bg-slate-900 text-white'
                              : 'border-slate-900 bg-slate-900 text-white'
                            : isDark
                              ? 'border-slate-800 bg-slate-900/60 text-slate-200 hover:border-slate-600'
                              : 'border-slate-200 bg-slate-50 text-slate-900 hover:border-slate-400'
                        }`}
                      >
                        <span className="text-xs font-semibold">{layout.name}</span>
                        <span
                          className={`mt-1 text-[11px] leading-snug ${
                            active ? 'text-slate-300' : mutedTextCls
                          }`}
                        >
                          {layout.subtitle}
                        </span>
                        <span
                          className={`mt-1.5 text-[11px] font-mono tabular-nums ${
                            active ? 'text-amber-300' : mutedTextCls
                          }`}
                        >
                          {layout.pieces.length} modular pieces
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>
            )}

            {/* TAB 3: STYLE, CAMERA & INTERACTIVE CONTROLS */}
            {activeTab === 'style' && (
              <div className="mt-2.5 flex flex-wrap items-center justify-between gap-4">
                {/* Visual Style */}
                <div className="flex items-center gap-1.5">
                  <span className={`text-xs font-medium ${mutedTextCls}`}>Style</span>
                  {INK_STYLES.map((st) => {
                    const active = inkStyle === st.id;
                    return (
                      <button
                        key={st.id}
                        type="button"
                        onClick={() => onInkStyleChange(st.id)}
                        aria-pressed={active}
                        className={`flex items-center gap-1.5 rounded-md border px-2.5 py-1.5 text-xs font-medium whitespace-nowrap transition-colors ${
                          active
                            ? isDark
                              ? 'border-amber-400 bg-slate-800 text-amber-300'
                              : 'border-slate-900 bg-slate-900 text-white'
                            : subSurfaceCls
                        }`}
                      >
                        <span
                          className="h-2.5 w-2.5 rounded-sm border border-black/20"
                          style={{ backgroundColor: st.swatch }}
                          aria-hidden="true"
                        />
                        <span>{st.label}</span>
                      </button>
                    );
                  })}
                </div>

                {/* Camera Presets */}
                <div className="flex items-center gap-1.5">
                  <Camera className={`h-3.5 w-3.5 ${mutedTextCls}`} aria-hidden="true" />
                  {cameraPresets.map((cam) => {
                    const active = activeCameraPreset === cam.id && mode !== 'inspector';
                    return (
                      <button
                        key={cam.id}
                        type="button"
                        onClick={() => onCameraPresetChange(cam.id)}
                        className={`rounded-md border px-2.5 py-1.5 text-xs font-medium whitespace-nowrap transition-colors ${
                          active
                            ? isDark
                              ? 'border-amber-400 bg-slate-800 text-amber-300'
                              : 'border-slate-900 bg-slate-900 text-white'
                            : subSurfaceCls
                        }`}
                      >
                        {cam.label}
                      </button>
                    );
                  })}
                </div>

                {/* Outlines, Canyon Gate Toggle & Exploded View */}
                <div className="flex flex-wrap items-center gap-3">
                  <button
                    type="button"
                    onClick={onToggleOutlines}
                    aria-pressed={outlinesEnabled}
                    className={`rounded-md border px-2.5 py-1.5 text-xs font-medium whitespace-nowrap ${
                      outlinesEnabled
                        ? isDark
                          ? 'border-amber-400 bg-slate-800 text-amber-300'
                          : 'border-slate-900 bg-slate-900 text-white'
                        : subSurfaceCls
                    }`}
                  >
                    Ink Lines: {outlinesEnabled ? 'On' : 'Off'}
                  </button>

                  <button
                    type="button"
                    onClick={onToggleScaleRef}
                    aria-pressed={showScaleRef}
                    title="Show 6'0&quot; (1.83m) Unity humanoid character beside inspected assets (never exported)"
                    className={`flex items-center gap-1.5 rounded-md border px-2.5 py-1.5 text-xs font-medium whitespace-nowrap ${
                      showScaleRef
                        ? isDark
                          ? 'border-amber-400 bg-slate-800 text-amber-300'
                          : 'border-slate-900 bg-slate-900 text-white'
                        : subSurfaceCls
                    }`}
                  >
                    <User className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>6ft Ref: {showScaleRef ? 'On' : 'Off'}</span>
                  </button>

                  <button
                    type="button"
                    onClick={onToggleGates}
                    aria-pressed={gatesOpen}
                    className={`flex items-center gap-1.5 rounded-md border px-2.5 py-1.5 text-xs font-medium whitespace-nowrap ${
                      gatesOpen
                        ? isDark
                          ? 'border-amber-400 bg-slate-800 text-amber-300'
                          : 'border-slate-900 bg-slate-900 text-white'
                        : subSurfaceCls
                    }`}
                  >
                    <DoorOpen className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>Gates: {gatesOpen ? 'Open' : 'Closed'}</span>
                  </button>

                  <label className="flex items-center gap-2 text-xs font-medium">
                    <span className={mutedTextCls}>Explode</span>
                    <input
                      type="range"
                      min={0}
                      max={1}
                      step={0.05}
                      value={explodeAmount}
                      onChange={(e) => onExplodeChange(Number(e.target.value))}
                      className="w-24 accent-amber-500"
                    />
                    <span className="w-8 font-mono tabular-nums text-right">
                      {Math.round(explodeAmount * 100)}%
                    </span>
                  </label>
                </div>
              </div>
            )}

            {/* TAB 4: EXPORT GLB & UNITY + PUERTS PACKS */}
            {activeTab === 'export' && (
              <div className="mt-2.5 space-y-2.5">
                <div className={`text-xs ${mutedTextCls}`}>
                  1:1 Unity + glTFast + Puerts export (1 unit = 1m, 6ft = 1.83m, baked localScale
                  1,1,1, {GRID_UNIT.toFixed(0)}m grid, embedded PBR Canvas textures &amp; C#/TS
                  Puerts bridge).
                </div>
                <div className="flex flex-wrap items-center gap-2">
                  <button
                    type="button"
                    onClick={() => onExportSinglePiece(activePieceSpec.id)}
                    disabled={exportingKey !== null}
                    className={`flex items-center gap-1.5 rounded-lg border px-3 py-2 text-xs font-semibold whitespace-nowrap disabled:opacity-50 ${subSurfaceCls}`}
                  >
                    <Download className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>
                      {exportingKey === 'single'
                        ? 'Exporting…'
                        : `Export ${activePieceSpec.title} (.glb)`}
                    </span>
                  </button>

                  <button
                    type="button"
                    onClick={onExportCurrentScene}
                    disabled={exportingKey !== null}
                    className={`flex items-center gap-1.5 rounded-lg border px-3 py-2 text-xs font-semibold whitespace-nowrap disabled:opacity-50 ${subSurfaceCls}`}
                  >
                    <Download className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>
                      {exportingKey === 'scene' ? 'Exporting…' : 'Export Current Village (.glb)'}
                    </span>
                  </button>

                  <button
                    type="button"
                    onClick={onExportFullKitZip}
                    disabled={exportingKey !== null}
                    className={`flex items-center gap-1.5 rounded-lg border px-3 py-2 text-xs font-semibold whitespace-nowrap disabled:opacity-50 ${subSurfaceCls}`}
                  >
                    <Package className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>
                      {exportingKey === 'zip'
                        ? `Packing ${villagePieces.length} Pieces…`
                        : `${activeVillageMeta.name} Kit (${villagePieces.length} .zip)`}
                    </span>
                  </button>

                  <button
                    type="button"
                    onClick={onExportUnityPuertsBridge}
                    disabled={exportingKey !== null}
                    className={`flex items-center gap-1.5 rounded-lg border px-3 py-2 text-xs font-semibold whitespace-nowrap disabled:opacity-50 ${subSurfaceCls}`}
                  >
                    <Code2 className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>
                      {exportingKey === 'puertsBridge'
                        ? 'Building Bridge…'
                        : 'Puerts Bridge & Manifest (.zip)'}
                    </span>
                  </button>

                  <button
                    type="button"
                    onClick={openWorld.onExportVillageLayoutBlueprint}
                    disabled={exportingKey !== null}
                    className={`flex items-center gap-1.5 rounded-lg border px-3 py-2 text-xs font-semibold whitespace-nowrap disabled:opacity-50 ${subSurfaceCls}`}
                  >
                    <Download className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>Export Blueprint (.json)</span>
                  </button>

                  <button
                    type="button"
                    onClick={onExportAllKitsUnityZip}
                    disabled={exportingKey !== null}
                    className={`flex items-center gap-1.5 rounded-lg px-3.5 py-2 text-xs font-semibold whitespace-nowrap disabled:opacity-50 ${
                      isDark
                        ? 'bg-amber-400 text-slate-950 hover:bg-amber-300'
                        : 'bg-slate-900 text-white hover:bg-slate-800'
                    }`}
                  >
                    <Package className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>
                      {exportingKey === 'allUnity'
                        ? (exportProgress ?? 'Packing All Kits…')
                        : `All Kits Unity + Puerts (${NARUTO_KIT_PIECES.length} .zip)`}
                    </span>
                  </button>
                </div>
              </div>
            )}
              </>
            )}
          </section>
          )}
        </div>
      )}
    </div>
  );
};
