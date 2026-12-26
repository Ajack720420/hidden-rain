import React, { useState } from 'react';
import {
  Boxes,
  Building2,
  Camera,
  ChevronDown,
  ChevronUp,
  Dices,
  DoorOpen,
  Download,
  Eraser,
  Flame,
  Footprints,
  Grid3X3,
  Home,
  Landmark,
  Layers,
  Moon,
  MoonStar,
  Package,
  Palette,
  PenTool,
  RotateCw,
  Skull,
  Sun,
  Swords,
  Trash2,
  Undo2,
  User,
  Users,
  Zap,
} from 'lucide-react';
import {
  CameraPresetId,
  DIORAMA_CAMERA_PRESETS,
  getLayoutsForRealm,
  getPiecesForRealm,
  GRID_UNIT,
  InkStyleId,
  KIT_PIECE_MAP,
  KitPieceCategory,
  KitPieceId,
  RealmId,
  StarterLayoutId,
  StudioMode,
} from '../soulSociety/kitSpecs';
import { KitMeshStats } from '../soulSociety/exportKitGlb';
import { BuilderTool, HollowCameraViewId } from '../soulSociety/soulSocietyScene';
import {
  HollowClassFilter,
  HollowDNA,
  HollowTraitLocks,
  HollowViewMode,
  LockableHollowTrait,
} from '../soulSociety/hollowDNA';
import { ReiatsuProfile } from '../soulSociety/hollowReiatsu';
import { HollowMakerDock } from './HollowMakerDock';

export type StudioDockTab = 'catalog' | 'builder' | 'style' | 'export';

interface SoulSocietyHUDProps {
  realm: RealmId;
  onRealmChange: (realm: RealmId) => void;
  mode: StudioMode;
  activeTab: StudioDockTab;
  onTabChange: (tab: StudioDockTab) => void;
  dockCollapsed: boolean;
  onToggleDock: () => void;
  inspectorPieceId: KitPieceId;
  onSelectCompoundView: () => void;
  onSelectInspectorPiece: (pieceId: KitPieceId) => void;
  builderTool: BuilderTool;
  onBuilderToolChange: (tool: BuilderTool) => void;
  builderPieceId: KitPieceId;
  onBuilderPieceChange: (pieceId: KitPieceId) => void;
  builderRot: 0 | 1 | 2 | 3;
  onRotateBuilder: () => void;
  placedCount: number;
  canUndo: boolean;
  onUndo: () => void;
  onClearGrid: () => void;
  activeLayoutId: StarterLayoutId | 'custom';
  onLoadStarterLayout: (id: StarterLayoutId) => void;
  inkStyle: InkStyleId;
  onInkStyleChange: (style: InkStyleId) => void;
  outlinesEnabled: boolean;
  onToggleOutlines: () => void;
  screentoneEnabled: boolean;
  onToggleScreentone: () => void;
  gatesOpen: boolean;
  onToggleGates: () => void;
  explodeAmount: number;
  onExplodeChange: (val: number) => void;
  activeCameraPreset: CameraPresetId;
  onSelectCameraPreset: (id: CameraPresetId) => void;
  stats: KitMeshStats | null;
  exportingKey: string | null;
  exportStatus: { kind: 'success' | 'error'; text: string } | null;
  onExportLevelGlb: () => void;
  onExportPieceGlb: (pieceId: KitPieceId) => void;
  onExportKitZip: () => void;
  // Hollow Maker state & actions
  onEnterHollowMaker: () => void;
  currentHollow: HollowDNA;
  hollowLineup: HollowDNA[];
  selectedHollowLineupIndex: number;
  hollowHistory: HollowDNA[];
  hollowClassFilter: HollowClassFilter;
  hollowViewMode: HollowViewMode;
  hollowCameraView: HollowCameraViewId;
  hollowTurntable: boolean;
  hollowBiteAnim: boolean;
  hollowSlashAnim: boolean;
  hollowBodyAnim: boolean;
  hollowJawOpen: number;
  hollowReiatsuEnabled: boolean;
  hollowReiatsuIntensity: number;
  hollowReiatsuProfile: ReiatsuProfile;
  hollowLocks: HollowTraitLocks;
  onRandomizeHollowSingle: () => void;
  onRollHollowLineup: () => void;
  onHollowClassFilterChange: (filter: HollowClassFilter) => void;
  onHollowViewModeChange: (viewMode: HollowViewMode) => void;
  onHollowCameraViewChange: (view: HollowCameraViewId) => void;
  onToggleHollowTurntable: () => void;
  onToggleHollowBiteAnim: () => void;
  onToggleHollowSlashAnim: () => void;
  onToggleHollowBodyAnim: () => void;
  onHollowJawOpenChange: (open01: number) => void;
  onToggleHollowReiatsu: () => void;
  onHollowReiatsuIntensityChange: (val: number) => void;
  onSelectHollowLineupIndex: (index: number) => void;
  onInspectHollowLineupSlot: (index: number) => void;
  onSelectHollowDNA: (dna: HollowDNA) => void;
  onPatchHollowDNA: (patch: Partial<HollowDNA>) => void;
  onToggleHollowLock: (trait: LockableHollowTrait) => void;
  onClearHollowLocks: () => void;
  onLoadHollowSeed: (seed: string) => void;
  onExportCurrentHollowGlb: () => void;
  onExportHollowLineupZip: () => void;
  onExportHollowPackZip: (count: number) => void;
}

export const SoulSocietyHUD: React.FC<SoulSocietyHUDProps> = ({
  realm,
  onRealmChange,
  mode,
  activeTab,
  onTabChange,
  dockCollapsed,
  onToggleDock,
  inspectorPieceId,
  onSelectCompoundView,
  onSelectInspectorPiece,
  builderTool,
  onBuilderToolChange,
  builderPieceId,
  onBuilderPieceChange,
  builderRot,
  onRotateBuilder,
  placedCount,
  canUndo,
  onUndo,
  onClearGrid,
  activeLayoutId,
  onLoadStarterLayout,
  inkStyle,
  onInkStyleChange,
  outlinesEnabled,
  onToggleOutlines,
  screentoneEnabled,
  onToggleScreentone,
  gatesOpen,
  onToggleGates,
  explodeAmount,
  onExplodeChange,
  activeCameraPreset,
  onSelectCameraPreset,
  stats,
  exportingKey,
  exportStatus,
  onExportLevelGlb,
  onExportPieceGlb,
  onExportKitZip,
  onEnterHollowMaker,
  currentHollow,
  hollowLineup,
  selectedHollowLineupIndex,
  hollowHistory,
  hollowClassFilter,
  hollowViewMode,
  hollowCameraView,
  hollowTurntable,
  hollowBiteAnim,
  hollowSlashAnim,
  hollowBodyAnim,
  hollowJawOpen,
  hollowReiatsuEnabled,
  hollowReiatsuIntensity,
  hollowReiatsuProfile,
  hollowLocks,
  onRandomizeHollowSingle,
  onRollHollowLineup,
  onHollowClassFilterChange,
  onHollowViewModeChange,
  onHollowCameraViewChange,
  onToggleHollowTurntable,
  onToggleHollowBiteAnim,
  onToggleHollowSlashAnim,
  onToggleHollowBodyAnim,
  onHollowJawOpenChange,
  onToggleHollowReiatsu,
  onHollowReiatsuIntensityChange,
  onSelectHollowLineupIndex,
  onInspectHollowLineupSlot,
  onSelectHollowDNA,
  onPatchHollowDNA,
  onToggleHollowLock,
  onClearHollowLocks,
  onLoadHollowSeed,
  onExportCurrentHollowGlb,
  onExportHollowLineupZip,
  onExportHollowPackZip,
}) => {
  const [categoryFilter, setCategoryFilter] = useState<'all' | 'rukongai' | KitPieceCategory>('all');
  const isHollowMaker = mode === 'hollowMaker';
  const isHueco = realm === 'huecoMundo';
  const isHuecoInterior = realm === 'huecoMundoInterior';
  const isKarakura = realm === 'karakura';
  const isKarakuraInterior = realm === 'karakuraInterior';
  const isInterior = realm === 'soulSocietyInterior';
  const isDarkSky =
    inkStyle === 'moonlitInk' ||
    ((isHueco || isHuecoInterior || isHollowMaker) && inkStyle === 'colorSpread');
  const realmPieces = getPiecesForRealm(realm);
  const realmLayouts = getLayoutsForRealm(realm);
  const inspectedSpec = KIT_PIECE_MAP[inspectorPieceId];
  const isRukongaiPiece = (id: KitPieceId) =>
    id.startsWith('rukongai') ||
    id === 'zarakiSlumShack' ||
    id === 'shibaFireworksHouse' ||
    id === 'marketStall';
  const rukongaiCount = realmPieces.filter((p) => isRukongaiPiece(p.id)).length;
  const filteredPieces = realmPieces.filter((p) =>
    categoryFilter === 'all'
      ? true
      : categoryFilter === 'rukongai'
        ? isRukongaiPiece(p.id)
        : p.category === categoryFilter,
  );

  const pieceCount = realmPieces.length;

  const categoryFilters: Array<{ id: 'all' | 'rukongai' | KitPieceCategory; label: string }> = isHueco
    ? [
        { id: 'all', label: `All (${pieceCount})` },
        { id: 'structures', label: 'Fortress & Spires' },
        { id: 'walls', label: 'Walls & Bridges' },
        { id: 'props', label: 'Desert & Ruins' },
      ]
    : isHuecoInterior
      ? [
          { id: 'all', label: `All (${pieceCount})` },
          { id: 'structures', label: 'Rooms & Chambers' },
          { id: 'walls', label: 'Walls & Portals' },
          { id: 'props', label: 'Furniture & Props' },
        ]
      : isKarakura
        ? [
            { id: 'all', label: `All (${pieceCount})` },
            { id: 'structures', label: 'Buildings' },
            { id: 'walls', label: 'Roads & River' },
            { id: 'props', label: 'Street & Rail' },
          ]
        : isKarakuraInterior
          ? [
              { id: 'all', label: `All (${pieceCount})` },
              { id: 'structures', label: 'Homes & Rooms' },
              { id: 'walls', label: 'Walls & Doors' },
              { id: 'props', label: 'Furniture & Props' },
            ]
          : isInterior
            ? [
                { id: 'all', label: `All (${pieceCount})` },
                { id: 'structures', label: 'Rooms & Facilities' },
                { id: 'walls', label: 'Walls & Doors' },
                { id: 'props', label: 'Furniture & Props' },
              ]
            : [
                { id: 'all', label: `All (${pieceCount})` },
                { id: 'rukongai', label: `Rukongai (${rukongaiCount})` },
                { id: 'structures', label: 'Landmarks & Houses' },
                { id: 'walls', label: 'Walls & Canals' },
                { id: 'props', label: 'Props & Nature' },
              ];

  const headingTitle = isHollowMaker
    ? hollowViewMode === 'lineup'
      ? 'Hollow Maker — 5-Hollow Lineup'
      : `Hollow Maker — ${currentHollow.name}`
    : mode === 'inspector'
      ? `${inspectedSpec.title} (${inspectedSpec.jpLabel})`
      : mode === 'builder'
        ? isHueco
          ? 'Hueco Mundo Level Builder'
          : isHuecoInterior
            ? 'Las Noches Interior Builder'
            : isKarakura
              ? 'Karakura Town Level Builder'
              : isKarakuraInterior
                ? 'Karakura Interior Builder'
                : isInterior
                  ? 'Soul Society Interior Builder'
                  : 'Seireitei Level Builder'
        : isHueco
          ? 'Hueco Mundo Ink Kit 3D'
          : isHuecoInterior
            ? 'Hueco Mundo Interior Kit 3D'
            : isKarakura
              ? 'Karakura Town Ink Kit 3D'
              : isKarakuraInterior
                ? 'Karakura Interior Kit 3D'
                : isInterior
                  ? 'Soul Society Interior Kit 3D'
                  : 'Seireitei Ink Kit 3D';

  const headingSubtitle = isHollowMaker
    ? hollowViewMode === 'lineup'
      ? 'Adjuchas & Huge Hollow randomizer · 10 archetypes × 12 bone masks · Zero Menos Grande / Gillians'
      : `${currentHollow.hollowClass === 'adjuchas' ? 'Adjuchas Class' : 'Huge Hollow Class'} · ${currentHollow.heightMeters.toFixed(1)}m tall · Bottom-center pivot · Seed ${currentHollow.seed}`
    : mode === 'inspector'
      ? `${inspectedSpec.gridW * GRID_UNIT}m × ${inspectedSpec.gridD * GRID_UNIT}m × ${inspectedSpec.heightM}m · Bottom-center pivot`
      : mode === 'builder'
        ? `${placedCount} modular pieces placed · 64m 4m snap grid · Click to ${builderTool === 'place' ? 'stamp' : 'erase'}, R to rotate`
        : isHueco
          ? `Colored manga-ink Las Noches modular fortress kit · ${pieceCount} snap-grid GLB assets`
          : isHuecoInterior
            ? `1:1 Las Noches interior chambers, blast-door walls & Espada furniture kit · ${pieceCount} snap-grid GLB assets`
            : isKarakura
              ? `Colored manga-ink Karakura open-world kit · ${pieceCount} snap-grid GLB assets · 64m map`
              : isKarakuraInterior
                ? `1:1 Karakura Town homes, clinic, Urahara Shoten & school interior kit · ${pieceCount} snap-grid GLB assets`
                : isInterior
                  ? `1:1 Soul Society interior rooms, fusuma/shoji walls & furniture kit · ${pieceCount} snap-grid GLB assets`
                  : `Colored manga-ink Soul Society open-world kit · ${pieceCount} snap-grid GLB assets · 64m map`;

  const handleRealmClick = (nextRealm: RealmId) => {
    setCategoryFilter('all');
    onRealmChange(nextRealm);
  };

  return (
    <div className="pointer-events-none fixed inset-0 z-10 flex flex-col justify-between p-2 sm:p-3">
      {/* Ultra-Slim Single-Row Top Studio Header + Horizontal Realm Switcher */}
      <header className="flex items-center justify-between gap-2 min-w-0">
        <div className="pointer-events-auto select-none flex items-baseline gap-2 min-w-0 flex-1 max-w-[165px] lg:max-w-none">
          <h1
            className={`text-xs sm:text-sm font-bold tracking-tight leading-none truncate transition-colors ${
              isDarkSky
                ? 'text-zinc-100 [text-shadow:0_2px_10px_rgba(6,8,16,0.9)]'
                : 'text-zinc-950'
            }`}
            style={{ fontFamily: "'Outfit', sans-serif" }}
            title={headingTitle}
          >
            {isHollowMaker
              ? hollowViewMode === 'lineup'
                ? 'Hollow Maker'
                : currentHollow.name
              : headingTitle}
          </h1>
          <p
            className={`hidden 2xl:flex items-center gap-1.5 text-[11px] font-medium tabular-nums truncate transition-colors ${
              isDarkSky
                ? 'text-zinc-300 [text-shadow:0_1px_8px_rgba(6,8,16,0.92)]'
                : 'text-zinc-700'
            }`}
          >
            <span className="truncate">{headingSubtitle}</span>
            {stats && (
              <>
                <span aria-hidden="true">·</span>
                <span className="font-mono shrink-0">{stats.triangles.toLocaleString()} tris</span>
              </>
            )}
          </p>
        </div>

        {/* Single-Line Scrollable Realm Switcher + Compact Primary Export */}
        <div className="pointer-events-auto flex items-center gap-1.5 min-w-0 shrink-0 max-w-full">
          <div
            role="group"
            aria-label="Building kit realm"
            className="inline-flex items-center gap-0.5 rounded-lg bg-[#13151b]/95 p-0.5 border border-white/15 shadow-sm overflow-x-auto no-scrollbar"
          >
            <button
              type="button"
              onClick={() => handleRealmClick('soulSociety')}
              aria-pressed={!isHollowMaker && realm === 'soulSociety'}
              data-testid="realm-soulSociety"
              className={`inline-flex items-center gap-1 rounded-md px-1.5 xl:px-2 py-1 text-[11px] font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                !isHollowMaker && realm === 'soulSociety'
                  ? 'bg-[#b82824] text-white'
                  : 'text-zinc-300 hover:text-white'
              }`}
            >
              <Landmark className="h-3 w-3" aria-hidden="true" />
              <span>Soul Society</span>
            </button>
            <button
              type="button"
              onClick={() => handleRealmClick('soulSocietyInterior')}
              aria-pressed={!isHollowMaker && isInterior}
              data-testid="realm-soulSocietyInterior"
              className={`inline-flex items-center gap-1 rounded-md px-1.5 xl:px-2 py-1 text-[11px] font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                !isHollowMaker && isInterior
                  ? 'bg-[#9a521f] text-white'
                  : 'text-zinc-300 hover:text-white'
              }`}
            >
              <Home className="h-3 w-3" aria-hidden="true" />
              <span>SS Int</span>
            </button>
            <button
              type="button"
              onClick={() => handleRealmClick('karakura')}
              aria-pressed={!isHollowMaker && isKarakura}
              data-testid="realm-karakura"
              className={`inline-flex items-center gap-1 rounded-md px-1.5 xl:px-2 py-1 text-[11px] font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                !isHollowMaker && isKarakura
                  ? 'bg-[#228474] text-white'
                  : 'text-zinc-300 hover:text-white'
              }`}
            >
              <Building2 className="h-3 w-3" aria-hidden="true" />
              <span>Karakura</span>
            </button>
            <button
              type="button"
              onClick={() => handleRealmClick('karakuraInterior')}
              aria-pressed={!isHollowMaker && isKarakuraInterior}
              data-testid="realm-karakuraInterior"
              className={`inline-flex items-center gap-1 rounded-md px-1.5 xl:px-2 py-1 text-[11px] font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                !isHollowMaker && isKarakuraInterior
                  ? 'bg-[#1d6f8a] text-white'
                  : 'text-zinc-300 hover:text-white'
              }`}
            >
              <Home className="h-3 w-3" aria-hidden="true" />
              <span>KT Int</span>
            </button>
            <button
              type="button"
              onClick={() => handleRealmClick('huecoMundo')}
              aria-pressed={!isHollowMaker && isHueco}
              data-testid="realm-huecoMundo"
              className={`inline-flex items-center gap-1 rounded-md px-1.5 xl:px-2 py-1 text-[11px] font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                !isHollowMaker && isHueco
                  ? 'bg-[#4b3f8c] text-white'
                  : 'text-zinc-300 hover:text-white'
              }`}
            >
              <MoonStar className="h-3 w-3" aria-hidden="true" />
              <span className="hidden xl:inline">Hueco Mundo</span>
              <span className="xl:hidden">Hueco</span>
            </button>
            <button
              type="button"
              onClick={() => handleRealmClick('huecoMundoInterior')}
              aria-pressed={!isHollowMaker && isHuecoInterior}
              data-testid="realm-huecoMundoInterior"
              className={`inline-flex items-center gap-1 rounded-md px-1.5 xl:px-2 py-1 text-[11px] font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                !isHollowMaker && isHuecoInterior
                  ? 'bg-[#633999] text-white'
                  : 'text-zinc-300 hover:text-white'
              }`}
            >
              <Layers className="h-3 w-3" aria-hidden="true" />
              <span>HM Int</span>
            </button>
            <button
              type="button"
              onClick={onEnterHollowMaker}
              aria-pressed={isHollowMaker}
              data-testid="mode-hollowMaker"
              className={`inline-flex items-center gap-1 rounded-md px-1.5 xl:px-2 py-1 text-[11px] font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                isHollowMaker
                  ? 'bg-[#c92a42] text-white'
                  : 'text-rose-200 hover:text-white hover:bg-white/5'
              }`}
            >
              <Skull className="h-3 w-3" aria-hidden="true" />
              <span>Hollow Maker</span>
            </button>
          </div>

          {mode === 'inspector' && (
            <button
              type="button"
              onClick={onSelectCompoundView}
              className={`rounded-lg px-2 py-1 text-[11px] font-semibold border transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                isDarkSky
                  ? 'bg-[#1a2030] text-zinc-100 border-white/15 hover:bg-[#232b40]'
                  : 'bg-[#f6f3ea] text-zinc-900 border-zinc-900/20 hover:bg-white'
              }`}
            >
              Back
            </button>
          )}
          <button
            type="button"
            onClick={isHollowMaker ? () => onExportHollowPackZip(12) : onExportKitZip}
            disabled={exportingKey !== null}
            data-testid={isHollowMaker ? 'top-export-hollow-pack' : 'top-export-kit-zip'}
            title={isHollowMaker ? 'Export 12-Hollow Pack (.zip)' : `Export ${pieceCount}-Piece Kit (.zip)`}
            className="inline-flex items-center gap-1 rounded-lg bg-[#b82824] hover:bg-[#9f1f1c] disabled:opacity-60 px-2 xl:px-2.5 py-1 text-[11px] font-semibold text-white transition-colors whitespace-nowrap shrink-0 cursor-pointer shadow-sm"
          >
            <Package className="h-3 w-3" aria-hidden="true" />
            <span className="hidden xl:inline">
              {isHollowMaker
                ? exportingKey === 'hollowPack12'
                  ? 'Generating 12...'
                  : 'Export 12-Pack (.zip)'
                : exportingKey === 'zip'
                  ? 'Packaging...'
                  : `Export ${pieceCount} (.zip)`}
            </span>
            <span className="xl:hidden">.zip</span>
          </button>
        </div>
      </header>

      {/* Bottom Studio Controls: Ultra-Slim 1-Row Quick Bar when collapsed OR Compact Expanded Dock */}
      <div className="pointer-events-none flex flex-col items-center w-full">
        {dockCollapsed ? (
          <div
            id="soul-society-dock"
            className="pointer-events-auto inline-flex items-center gap-1.5 max-w-full rounded-lg bg-[#12141a]/95 text-zinc-100 border border-white/15 px-1.5 py-1 shadow-xl"
          >
            <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar min-w-0">
              {isHollowMaker ? (
                <>
                  <button
                    type="button"
                    onClick={hollowViewMode === 'lineup' ? onRollHollowLineup : onRandomizeHollowSingle}
                    data-testid="hollow-randomize-btn"
                    className="inline-flex items-center gap-1 rounded-md bg-[#b82824] hover:bg-[#9f1f1c] px-2 py-1 text-[11px] font-semibold text-white transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                  >
                    <Dices className="h-3 w-3" aria-hidden="true" />
                    <span>{hollowViewMode === 'lineup' ? 'Roll 5' : 'Randomize'}</span>
                  </button>

                  <div
                    role="group"
                    aria-label="Hollow class filter"
                    className="inline-flex items-center gap-0.5 rounded-md bg-[#1b1f28] p-0.5 border border-white/10 shrink-0"
                  >
                    {(
                      [
                        { id: 'all', label: 'All' },
                        { id: 'adjuchas', label: 'Adjuchas' },
                        { id: 'hugeHollow', label: 'Huge' },
                      ] as const
                    ).map((c) => (
                      <button
                        key={c.id}
                        type="button"
                        onClick={() => onHollowClassFilterChange(c.id)}
                        aria-pressed={hollowClassFilter === c.id}
                        data-testid={`hollow-class-${c.id}`}
                        className={`rounded px-1.5 py-0.5 text-[11px] font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                          hollowClassFilter === c.id
                            ? 'bg-[#f6f3ea] text-zinc-950'
                            : 'text-zinc-300 hover:text-white'
                        }`}
                      >
                        {c.label}
                      </button>
                    ))}
                  </div>

                  <div
                    role="group"
                    aria-label="Hollow showcase view mode"
                    className="inline-flex items-center gap-0.5 rounded-md bg-[#1b1f28] p-0.5 border border-white/10 shrink-0"
                  >
                    <button
                      type="button"
                      onClick={() => onHollowViewModeChange('single')}
                      aria-pressed={hollowViewMode === 'single'}
                      data-testid="hollow-view-single"
                      className={`inline-flex items-center gap-1 rounded px-1.5 py-0.5 text-[11px] font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                        hollowViewMode === 'single' ? 'bg-white text-zinc-950' : 'text-zinc-300 hover:text-white'
                      }`}
                    >
                      <User className="h-3 w-3" aria-hidden="true" />
                      <span>Single</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => onHollowViewModeChange('lineup')}
                      aria-pressed={hollowViewMode === 'lineup'}
                      data-testid="hollow-view-lineup"
                      className={`inline-flex items-center gap-1 rounded px-1.5 py-0.5 text-[11px] font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                        hollowViewMode === 'lineup' ? 'bg-white text-zinc-950' : 'text-zinc-300 hover:text-white'
                      }`}
                    >
                      <Users className="h-3 w-3" aria-hidden="true" />
                      <span>5-Lineup</span>
                    </button>
                  </div>

                  <div
                    role="group"
                    aria-label="Hollow camera angle"
                    className="inline-flex items-center gap-0.5 rounded-md bg-[#1b1f28] p-0.5 border border-white/10 shrink-0"
                  >
                    {(
                      [
                        { id: 'hero', label: 'Hero' },
                        { id: 'mask', label: 'Mask' },
                        { id: 'back', label: 'Back' },
                        { id: 'profile', label: 'Side' },
                      ] as const
                    ).map((cam) => (
                      <button
                        key={cam.id}
                        type="button"
                        onClick={() => onHollowCameraViewChange(cam.id)}
                        aria-pressed={hollowCameraView === cam.id}
                        data-testid={`hollow-cam-${cam.id}`}
                        className={`rounded px-1.5 py-0.5 text-[11px] font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                          hollowCameraView === cam.id
                            ? 'bg-[#f6f3ea] text-zinc-950'
                            : 'text-zinc-300 hover:text-white'
                        }`}
                      >
                        {cam.label}
                      </button>
                    ))}
                  </div>

                  <button
                    type="button"
                    onClick={onToggleHollowTurntable}
                    aria-pressed={hollowTurntable}
                    data-testid="hollow-toggle-turntable"
                    className={`inline-flex items-center gap-1 rounded-md px-1.5 py-1 text-[11px] font-medium border transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                      hollowTurntable
                        ? 'bg-[#c92a42] text-white border-[#e5485f]'
                        : 'bg-[#1b1f28] text-zinc-300 border-white/10 hover:text-white'
                    }`}
                  >
                    <RotateCw className="h-3 w-3" aria-hidden="true" />
                    <span>Spin</span>
                  </button>

                  <button
                    type="button"
                    onClick={onToggleHollowBiteAnim}
                    aria-pressed={hollowBiteAnim}
                    data-testid="hollow-toggle-bite"
                    className={`inline-flex items-center gap-1 rounded-md px-1.5 py-1 text-[11px] font-medium border transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                      hollowBiteAnim
                        ? 'bg-[#c92a42] text-white border-[#e5485f]'
                        : 'bg-[#1b1f28] text-zinc-300 border-white/10 hover:text-white'
                    }`}
                  >
                    <Swords className="h-3 w-3" aria-hidden="true" />
                    <span>Bite</span>
                  </button>

                  <button
                    type="button"
                    onClick={onToggleHollowSlashAnim}
                    aria-pressed={hollowSlashAnim}
                    data-testid="hollow-toggle-slash"
                    className={`inline-flex items-center gap-1 rounded-md px-1.5 py-1 text-[11px] font-medium border transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                      hollowSlashAnim
                        ? 'bg-[#c92a42] text-white border-[#e5485f]'
                        : 'bg-[#1b1f28] text-zinc-300 border-white/10 hover:text-white'
                    }`}
                  >
                    <Flame className="h-3 w-3" aria-hidden="true" />
                    <span>Slash</span>
                  </button>

                  <button
                    type="button"
                    onClick={onToggleHollowBodyAnim}
                    aria-pressed={hollowBodyAnim}
                    data-testid="hollow-toggle-move"
                    className={`inline-flex items-center gap-1 rounded-md px-1.5 py-1 text-[11px] font-medium border transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                      hollowBodyAnim
                        ? 'bg-[#c92a42] text-white border-[#e5485f]'
                        : 'bg-[#1b1f28] text-zinc-300 border-white/10 hover:text-white'
                    }`}
                  >
                    <Footprints className="h-3 w-3" aria-hidden="true" />
                    <span>Move</span>
                  </button>

                  <button
                    type="button"
                    onClick={onToggleHollowReiatsu}
                    aria-pressed={hollowReiatsuEnabled}
                    data-testid="hollow-toggle-reiatsu"
                    className={`inline-flex items-center gap-1 rounded-md px-1.5 py-1 text-[11px] font-medium border transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                      hollowReiatsuEnabled
                        ? 'bg-[#c92a42] text-white border-[#e5485f]'
                        : 'bg-[#1b1f28] text-zinc-300 border-white/10 hover:text-white'
                    }`}
                  >
                    <Zap className="h-3 w-3" aria-hidden="true" />
                    <span>Reiatsu</span>
                  </button>

                  <button
                    type="button"
                    onClick={onExportCurrentHollowGlb}
                    disabled={exportingKey !== null}
                    data-testid="hollow-quick-export-glb"
                    className="inline-flex items-center gap-1 rounded-md bg-[#1f2430] hover:bg-[#2a3140] disabled:opacity-50 border border-white/15 px-1.5 py-1 text-[11px] font-semibold text-zinc-100 whitespace-nowrap shrink-0 cursor-pointer"
                  >
                    <Download className="h-3 w-3 text-[#e0524d]" aria-hidden="true" />
                    <span>.glb</span>
                  </button>
                </>
              ) : (
                <>
                  <div
                    role="group"
                    aria-label="Art style mode"
                    className="inline-flex items-center gap-0.5 rounded-md bg-[#1b1f28] p-0.5 border border-white/10 shrink-0"
                  >
                    {(
                      [
                        { id: 'colorSpread', label: 'Color', icon: Sun },
                        { id: 'mangaInk', label: 'B&W', icon: PenTool },
                        { id: 'moonlitInk', label: 'Night', icon: Moon },
                      ] as const
                    ).map((s) => {
                      const Icon = s.icon;
                      const active = inkStyle === s.id;
                      return (
                        <button
                          key={s.id}
                          type="button"
                          onClick={() => onInkStyleChange(s.id)}
                          aria-pressed={active}
                          data-testid={`style-${s.id}`}
                          className={`inline-flex items-center gap-1 rounded px-2 py-0.5 text-[11px] font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                            active ? 'bg-white text-zinc-950' : 'text-zinc-300 hover:text-white'
                          }`}
                        >
                          <Icon className="h-2.5 w-2.5" aria-hidden="true" />
                          <span>{s.label}</span>
                        </button>
                      );
                    })}
                  </div>
                  <button
                    type="button"
                    onClick={onToggleGates}
                    aria-pressed={gatesOpen}
                    data-testid="toggle-gates"
                    className={`inline-flex items-center gap-1 rounded-md px-2 py-1 text-[11px] font-semibold border transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                      gatesOpen
                        ? 'bg-[#b82824] border-[#dc3c36] text-white'
                        : 'bg-[#1e222c] border-white/15 text-zinc-200 hover:bg-[#272c38]'
                    }`}
                  >
                    <DoorOpen className="h-3 w-3" aria-hidden="true" />
                    <span>{gatesOpen ? 'Close Doors' : 'Open Doors'}</span>
                  </button>
                </>
              )}
            </div>

            <button
              type="button"
              onClick={onToggleDock}
              aria-expanded={false}
              aria-controls="soul-society-dock"
              data-testid="toggle-dock"
              className="inline-flex items-center gap-1 rounded-md bg-[#232836] hover:bg-[#2f3649] border border-white/20 px-2 py-1 text-[11px] font-semibold text-white transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <ChevronUp className="h-3 w-3" aria-hidden="true" />
              <span>Controls</span>
            </button>
          </div>
        ) : (
          <section
            id="soul-society-dock"
            aria-label={isHollowMaker ? 'Hollow Maker Controls' : 'Manga Ink 3D Building Kit Controls'}
            className="pointer-events-auto w-full max-w-[1120px] rounded-xl bg-[#12141a]/96 text-zinc-100 border border-white/14 shadow-2xl p-2 sm:p-2.5"
          >
            {isHollowMaker ? (
              <HollowMakerDock
                currentHollow={currentHollow}
                lineup={hollowLineup}
                selectedLineupIndex={selectedHollowLineupIndex}
                history={hollowHistory}
                classFilter={hollowClassFilter}
                viewMode={hollowViewMode}
                cameraView={hollowCameraView}
                turntable={hollowTurntable}
                biteAnim={hollowBiteAnim}
                slashAnim={hollowSlashAnim}
                bodyAnim={hollowBodyAnim}
                jawOpen={hollowJawOpen}
                reiatsuEnabled={hollowReiatsuEnabled}
                reiatsuIntensity={hollowReiatsuIntensity}
                reiatsuProfile={hollowReiatsuProfile}
                locks={hollowLocks}
                inkStyle={inkStyle}
                outlinesEnabled={outlinesEnabled}
                exportingKey={exportingKey}
                exportStatus={exportStatus}
                onToggleDock={onToggleDock}
                onRandomizeSingle={onRandomizeHollowSingle}
                onRollLineup={onRollHollowLineup}
                onClassFilterChange={onHollowClassFilterChange}
                onViewModeChange={onHollowViewModeChange}
                onCameraViewChange={onHollowCameraViewChange}
                onToggleTurntable={onToggleHollowTurntable}
                onToggleBiteAnim={onToggleHollowBiteAnim}
                onToggleSlashAnim={onToggleHollowSlashAnim}
                onToggleBodyAnim={onToggleHollowBodyAnim}
                onJawOpenChange={onHollowJawOpenChange}
                onToggleReiatsu={onToggleHollowReiatsu}
                onReiatsuIntensityChange={onHollowReiatsuIntensityChange}
                onSelectLineupIndex={onSelectHollowLineupIndex}
                onInspectLineupHollow={onInspectHollowLineupSlot}
                onSelectHollowDNA={onSelectHollowDNA}
                onPatchHollowDNA={onPatchHollowDNA}
                onToggleLock={onToggleHollowLock}
                onClearLocks={onClearHollowLocks}
                onLoadSeed={onLoadHollowSeed}
                onInkStyleChange={onInkStyleChange}
                onToggleOutlines={onToggleOutlines}
                onExportCurrentGlb={onExportCurrentHollowGlb}
                onExportLineupZip={onExportHollowLineupZip}
                onExportPackZip={onExportHollowPackZip}
              />
            ) : (
              <>
                {/* Compact Single-Row Dock Header Bar: 4 Tabs + Art Style + Doors + Pinned Hide */}
                <div className="flex items-center justify-between gap-2 pb-1.5 border-b border-white/10">
                  <div className="flex items-center justify-between gap-2 overflow-x-auto no-scrollbar min-w-0 flex-1">
                    <div
                      role="tablist"
                      aria-label="Workspace tools"
                      className="flex items-center gap-0.5 bg-[#1b1f28] p-0.5 rounded-md shrink-0"
                    >
                      {(
                        [
                          { id: 'catalog', label: 'Kit Pieces', icon: Boxes },
                          { id: 'builder', label: 'Builder', icon: Grid3X3 },
                          { id: 'style', label: 'Ink & Views', icon: Palette },
                          { id: 'export', label: 'Export', icon: Download },
                        ] as const
                      ).map((tab) => {
                        const Icon = tab.icon;
                        const active = activeTab === tab.id;
                        return (
                          <button
                            key={tab.id}
                            type="button"
                            role="tab"
                            data-testid={`tab-${tab.id}`}
                            aria-selected={active}
                            onClick={() => onTabChange(tab.id)}
                            className={`inline-flex items-center gap-1 rounded px-2.5 py-1 text-[11px] font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                              active ? 'bg-[#f6f3ea] text-zinc-950' : 'text-zinc-300 hover:text-white'
                            }`}
                          >
                            <Icon className="h-3 w-3" aria-hidden="true" />
                            <span>{tab.label}</span>
                          </button>
                        );
                      })}
                    </div>

                    <div className="flex items-center gap-1.5 shrink-0">
                      <div
                        role="group"
                        aria-label="Art style mode"
                        className="inline-flex items-center gap-0.5 rounded-md bg-[#1b1f28] p-0.5 border border-white/10"
                      >
                        {(
                          [
                            { id: 'colorSpread', label: 'Color', icon: Sun },
                            { id: 'mangaInk', label: 'B&W', icon: PenTool },
                            { id: 'moonlitInk', label: 'Night', icon: Moon },
                          ] as const
                        ).map((s) => {
                          const Icon = s.icon;
                          const active = inkStyle === s.id;
                          return (
                            <button
                              key={s.id}
                              type="button"
                              onClick={() => onInkStyleChange(s.id)}
                              aria-pressed={active}
                              data-testid={`style-${s.id}`}
                              className={`inline-flex items-center gap-1 rounded px-2 py-0.5 text-[11px] font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                                active ? 'bg-white text-zinc-950' : 'text-zinc-300 hover:text-white'
                              }`}
                            >
                              <Icon className="h-2.5 w-2.5" aria-hidden="true" />
                              <span>{s.label}</span>
                            </button>
                          );
                        })}
                      </div>

                      <button
                        type="button"
                        onClick={onToggleGates}
                        aria-pressed={gatesOpen}
                        data-testid="toggle-gates"
                        className={`inline-flex items-center gap-1 rounded-md px-2 py-1 text-[11px] font-semibold border transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                          gatesOpen
                            ? 'bg-[#b82824] border-[#dc3c36] text-white'
                            : 'bg-[#1e222c] border-white/15 text-zinc-200 hover:bg-[#272c38]'
                        }`}
                      >
                        <DoorOpen className="h-3 w-3" aria-hidden="true" />
                        <span>
                          {gatesOpen
                            ? isHueco || isHuecoInterior
                              ? 'Close Blast Doors'
                              : isKarakura
                                ? 'Close Doors'
                                : isInterior || isKarakuraInterior
                                  ? 'Close Doors'
                                  : 'Close Gates'
                            : isHueco || isHuecoInterior
                              ? 'Open Blast Doors'
                              : isKarakura
                                ? 'Open Doors'
                                : isInterior || isKarakuraInterior
                                  ? 'Open Doors'
                                  : 'Open Gates'}
                        </span>
                      </button>
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={onToggleDock}
                    aria-expanded={true}
                    aria-controls="soul-society-dock"
                    data-testid="toggle-dock"
                    title="Minimize to compact bar (H)"
                    className="inline-flex items-center gap-1 rounded-md bg-[#1e222c] hover:bg-[#2a303f] border border-white/15 px-2 py-1 text-[11px] font-medium text-zinc-200 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                  >
                    <ChevronDown className="h-3 w-3" aria-hidden="true" />
                    <span>Hide</span>
                  </button>
                </div>

          {/* TAB 1: KIT CATALOG (Full Citadel/Town/District/Floorplan + Modular Pieces Inspector) */}
          {activeTab === 'catalog' && (
            <div className="pt-2 flex flex-col gap-1.5">
              <div className="flex items-center justify-between gap-2 overflow-x-auto no-scrollbar">
                <div className="flex items-center gap-1.5 shrink-0">
                  <button
                    type="button"
                    onClick={onSelectCompoundView}
                    aria-pressed={mode === 'diorama'}
                    data-testid="view-compound"
                    className={`rounded-md px-2.5 py-1 text-[11px] font-semibold border transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                      mode === 'diorama'
                        ? isHueco
                          ? 'bg-[#4b3f8c] text-white border-[#6759b5]'
                          : isHuecoInterior
                            ? 'bg-[#633999] text-white border-[#7f50bd]'
                            : isKarakura
                              ? 'bg-[#228474] text-white border-[#2ea692]'
                              : isKarakuraInterior
                                ? 'bg-[#1d6f8a] text-white border-[#2991b3]'
                                : isInterior
                                  ? 'bg-[#9a521f] text-white border-[#b86528]'
                                  : 'bg-[#b82824] text-white border-[#dc3c36]'
                        : 'bg-[#1d212a] text-zinc-200 border-white/12 hover:bg-[#282d39]'
                    }`}
                  >
                    {isHueco
                      ? 'Full Citadel'
                      : isHuecoInterior
                        ? 'Full Floorplan'
                        : isKarakura
                          ? 'Full Town'
                          : isKarakuraInterior
                            ? 'Full Interiors'
                            : isInterior
                              ? 'Full Floorplan'
                              : 'Full District'}
                  </button>

                  <div
                    role="group"
                    aria-label="Filter kit piece category"
                    className="inline-flex items-center gap-0.5 rounded-md bg-[#1b1f28] p-0.5"
                  >
                    {categoryFilters.map((cat) => (
                      <button
                        key={cat.id}
                        type="button"
                        onClick={() => setCategoryFilter(cat.id)}
                        aria-pressed={categoryFilter === cat.id}
                        className={`rounded px-2 py-0.5 text-[11px] font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                          categoryFilter === cat.id
                            ? 'bg-zinc-100 text-zinc-950'
                            : 'text-zinc-400 hover:text-white'
                        }`}
                      >
                        {cat.label}
                      </button>
                    ))}
                  </div>
                </div>

                {mode === 'inspector' && (
                  <div className="flex items-center gap-1.5 shrink-0">
                    <label
                      htmlFor="inspector-explode-slider"
                      className="inline-flex items-center gap-1 text-[11px] font-medium text-zinc-300 whitespace-nowrap"
                    >
                      <Layers className="h-3 w-3 text-zinc-400" aria-hidden="true" />
                      <span>Explode</span>
                    </label>
                    <input
                      id="inspector-explode-slider"
                      type="range"
                      min={0}
                      max={100}
                      value={Math.round(explodeAmount * 100)}
                      onChange={(e) => onExplodeChange(Number(e.target.value) / 100)}
                      className="w-20 accent-[#dc3c36] cursor-pointer h-1"
                    />
                    <span className="w-7 text-right font-mono text-[10px] text-zinc-300 tabular-nums">
                      {Math.round(explodeAmount * 100)}%
                    </span>
                  </div>
                )}
              </div>

              <div className="flex flex-wrap items-center gap-1 max-h-[68px] sm:max-h-[88px] overflow-y-auto pr-1">
                {filteredPieces.map((piece) => {
                  const selected = mode === 'inspector' && inspectorPieceId === piece.id;
                  return (
                    <button
                      key={piece.id}
                      type="button"
                      onClick={() => onSelectInspectorPiece(piece.id)}
                      aria-pressed={selected}
                      data-testid={`inspect-piece-${piece.id}`}
                      className={`inline-flex items-center gap-1 rounded-md px-2 py-1 text-[11px] font-medium border transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                        selected
                          ? 'bg-[#f6f3ea] text-zinc-950 border-white'
                          : 'bg-[#1b1f28] text-zinc-200 border-white/10 hover:bg-[#262b36]'
                      }`}
                    >
                      <span>{piece.title}</span>
                      <span
                        className={`font-mono text-[10px] tabular-nums ${
                          selected ? 'text-zinc-600' : 'text-zinc-400'
                        }`}
                      >
                        {piece.gridW * GRID_UNIT}×{piece.gridD * GRID_UNIT}m
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {/* TAB 2: INTERACTIVE 4M-GRID LEVEL BUILDER */}
          {activeTab === 'builder' && (
            <div className="pt-2 flex flex-col gap-1.5">
              <div className="flex items-center justify-between gap-2 overflow-x-auto no-scrollbar">
                <div className="flex items-center gap-1 shrink-0">
                  <div
                    role="group"
                    aria-label="Builder tool"
                    className="inline-flex items-center gap-0.5 rounded-md bg-[#1b1f28] p-0.5 border border-white/10"
                  >
                    <button
                      type="button"
                      onClick={() => onBuilderToolChange('place')}
                      aria-pressed={builderTool === 'place'}
                      data-testid="builder-tool-place"
                      className={`inline-flex items-center gap-1 rounded px-2 py-0.5 text-[11px] font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                        builderTool === 'place'
                          ? 'bg-[#f6f3ea] text-zinc-950'
                          : 'text-zinc-300 hover:text-white'
                      }`}
                    >
                      <Grid3X3 className="h-3 w-3" aria-hidden="true" />
                      <span>Stamp</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => onBuilderToolChange('erase')}
                      aria-pressed={builderTool === 'erase'}
                      data-testid="builder-tool-erase"
                      className={`inline-flex items-center gap-1 rounded px-2 py-0.5 text-[11px] font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                        builderTool === 'erase'
                          ? 'bg-[#b82824] text-white'
                          : 'text-zinc-300 hover:text-white'
                      }`}
                    >
                      <Eraser className="h-3 w-3" aria-hidden="true" />
                      <span>Erase</span>
                    </button>
                  </div>

                  <button
                    type="button"
                    onClick={onRotateBuilder}
                    data-testid="builder-rotate"
                    className="inline-flex items-center gap-1 rounded-md bg-[#1e222c] hover:bg-[#2a303e] border border-white/12 px-2 py-1 text-[11px] font-medium text-zinc-100 whitespace-nowrap shrink-0 cursor-pointer"
                  >
                    <RotateCw className="h-3 w-3" aria-hidden="true" />
                    <span className="font-mono tabular-nums">{builderRot * 90}°</span>
                  </button>

                  <button
                    type="button"
                    onClick={onUndo}
                    disabled={!canUndo}
                    data-testid="builder-undo"
                    className="inline-flex items-center gap-1 rounded-md bg-[#1e222c] hover:bg-[#2a303e] disabled:opacity-40 border border-white/12 px-2 py-1 text-[11px] font-medium text-zinc-200 whitespace-nowrap shrink-0 cursor-pointer"
                  >
                    <Undo2 className="h-3 w-3" aria-hidden="true" />
                    <span>Undo</span>
                  </button>

                  <button
                    type="button"
                    onClick={onClearGrid}
                    data-testid="builder-clear"
                    className="inline-flex items-center gap-1 rounded-md bg-[#1e222c] hover:bg-red-950/60 border border-white/12 px-2 py-1 text-[11px] font-medium text-zinc-300 hover:text-red-200 whitespace-nowrap shrink-0 cursor-pointer"
                  >
                    <Trash2 className="h-3 w-3" aria-hidden="true" />
                    <span>Clear</span>
                  </button>
                </div>

                {/* Curated Starter Level Presets for Active Realm */}
                <div className="flex items-center gap-1 shrink-0">
                  <span className="text-[10px] font-medium text-zinc-400 whitespace-nowrap">Presets:</span>
                  {realmLayouts.map((layout) => {
                    const active = activeLayoutId === layout.id;
                    return (
                      <button
                        key={layout.id}
                        type="button"
                        onClick={() => onLoadStarterLayout(layout.id)}
                        aria-pressed={active}
                        data-testid={`layout-${layout.id}`}
                        className={`rounded-md px-2 py-0.5 text-[11px] font-semibold border transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                          active
                            ? 'bg-white text-zinc-950 border-white'
                            : 'bg-[#1b1f28] text-zinc-300 border-white/10 hover:text-white'
                        }`}
                      >
                        {layout.label}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Stamp Piece Selector */}
              <div className="flex flex-wrap items-center gap-1 max-h-[68px] sm:max-h-[88px] overflow-y-auto pr-1">
                {realmPieces.map((piece) => {
                  const selected = builderTool === 'place' && builderPieceId === piece.id;
                  return (
                    <button
                      key={piece.id}
                      type="button"
                      onClick={() => {
                        onBuilderToolChange('place');
                        onBuilderPieceChange(piece.id);
                      }}
                      aria-pressed={selected}
                      data-testid={`stamp-piece-${piece.id}`}
                      className={`inline-flex items-center gap-1 rounded-md px-2 py-1 text-[11px] font-medium border transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                        selected
                          ? isHueco
                            ? 'bg-[#4b3f8c] text-white border-[#6759b5]'
                            : isHuecoInterior
                              ? 'bg-[#633999] text-white border-[#7f50bd]'
                              : isKarakura
                                ? 'bg-[#228474] text-white border-[#2ea692]'
                                : isKarakuraInterior
                                  ? 'bg-[#1d6f8a] text-white border-[#2991b3]'
                                  : isInterior
                                    ? 'bg-[#9a521f] text-white border-[#b86528]'
                                    : 'bg-[#b82824] text-white border-[#dc3c36]'
                          : 'bg-[#1b1f28] text-zinc-200 border-white/10 hover:bg-[#262b36]'
                      }`}
                    >
                      <span>{piece.title}</span>
                      <span
                        className={`font-mono text-[10px] tabular-nums ${
                          selected ? 'text-white/80' : 'text-zinc-400'
                        }`}
                      >
                        {piece.gridW}×{piece.gridD}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {/* TAB 3: INK RENDERING & CAMERA PRESETS */}
          {activeTab === 'style' && (
            <div className="pt-2 flex flex-col gap-2">
              <div className="flex items-center justify-between gap-2 overflow-x-auto no-scrollbar">
                <div className="flex items-center gap-1.5 shrink-0">
                  <span className="inline-flex items-center gap-1 text-[11px] font-medium text-zinc-400 whitespace-nowrap">
                    <Camera className="h-3 w-3" aria-hidden="true" />
                    <span>Angles:</span>
                  </span>
                  {DIORAMA_CAMERA_PRESETS.map((preset) => {
                    const active = activeCameraPreset === preset.id && mode !== 'inspector';
                    return (
                      <button
                        key={preset.id}
                        type="button"
                        onClick={() => onSelectCameraPreset(preset.id)}
                        aria-pressed={active}
                        data-testid={`camera-${preset.id}`}
                        className={`rounded-md px-2.5 py-1 text-[11px] font-medium border transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                          active
                            ? 'bg-[#f6f3ea] text-zinc-950 border-white'
                            : 'bg-[#1b1f28] text-zinc-200 border-white/10 hover:bg-[#262b36]'
                        }`}
                      >
                        {preset.label}
                      </button>
                    );
                  })}
                </div>

                <div className="flex items-center gap-1.5 shrink-0">
                  <button
                    type="button"
                    onClick={onToggleOutlines}
                    aria-pressed={outlinesEnabled}
                    data-testid="toggle-outlines"
                    className={`rounded-md px-2.5 py-1 text-[11px] font-medium border transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                      outlinesEnabled
                        ? 'bg-white text-zinc-950 border-white'
                        : 'bg-[#1b1f28] text-zinc-400 border-white/10 hover:text-zinc-200'
                    }`}
                  >
                    Ink Outlines: {outlinesEnabled ? 'On' : 'Off'}
                  </button>

                  <button
                    type="button"
                    onClick={onToggleScreentone}
                    aria-pressed={screentoneEnabled}
                    data-testid="toggle-screentone"
                    className={`rounded-md px-2.5 py-1 text-[11px] font-medium border transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                      screentoneEnabled
                        ? 'bg-white text-zinc-950 border-white'
                        : 'bg-[#1b1f28] text-zinc-400 border-white/10 hover:text-zinc-200'
                    }`}
                  >
                    Screentone: {screentoneEnabled ? 'On' : 'Off'}
                  </button>
                </div>
              </div>

              <p className="text-[11px] text-zinc-400 truncate">
                Shortcuts: 1–5 Angles · O Open Doors · R Rotate Piece · H Hide Dock
              </p>
            </div>
          )}

          {/* TAB 4: EXPORT MODULAR KIT & LEVEL (.GLB / .ZIP) */}
          {activeTab === 'export' && (
            <div className="pt-2 flex flex-col gap-1.5">
              <div className="flex items-center justify-between gap-2 overflow-x-auto no-scrollbar">
                <div className="flex items-center gap-1.5 shrink-0">
                  <button
                    type="button"
                    onClick={onExportLevelGlb}
                    disabled={exportingKey !== null || placedCount === 0}
                    data-testid="export-level-glb"
                    className="inline-flex items-center gap-1 rounded-md bg-[#f6f3ea] hover:bg-white disabled:opacity-50 text-zinc-950 px-2.5 py-1 text-[11px] font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                  >
                    <Download className="h-3 w-3" aria-hidden="true" />
                    <span>
                      {exportingKey === 'level'
                        ? 'Building...'
                        : `Level (.glb · ${placedCount} pcs)`}
                    </span>
                  </button>

                  <button
                    type="button"
                    onClick={onExportKitZip}
                    disabled={exportingKey !== null}
                    data-testid="export-kit-zip"
                    className="inline-flex items-center gap-1 rounded-md bg-[#b82824] hover:bg-[#9f1f1c] disabled:opacity-50 text-white px-2.5 py-1 text-[11px] font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                  >
                    <Package className="h-3 w-3" aria-hidden="true" />
                    <span>
                      {exportingKey === 'zip'
                        ? `Packaging ${pieceCount}...`
                        : `All ${pieceCount} Pieces + Manifest (.zip)`}
                    </span>
                  </button>
                </div>

                {exportStatus && (
                  <p
                    role="status"
                    className={`text-[11px] font-medium whitespace-nowrap ${
                      exportStatus.kind === 'error' ? 'text-red-400' : 'text-emerald-400'
                    }`}
                  >
                    {exportStatus.text}
                  </p>
                )}
              </div>

              <div className="flex flex-wrap items-center gap-1 max-h-[68px] sm:max-h-[88px] overflow-y-auto pr-1">
                {realmPieces.map((piece) => (
                  <button
                    key={piece.id}
                    type="button"
                    onClick={() => onExportPieceGlb(piece.id)}
                    disabled={exportingKey !== null}
                    data-testid={`export-piece-${piece.id}`}
                    className="inline-flex items-center gap-1 rounded-md bg-[#1b1f28] hover:bg-[#272c38] disabled:opacity-50 text-zinc-200 border border-white/10 px-2 py-1 text-[11px] font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                  >
                    <Download className="h-3 w-3 text-[#e0524d]" aria-hidden="true" />
                    <span>{exportingKey === piece.id ? 'Exporting...' : `${piece.fileName}.glb`}</span>
                  </button>
                ))}
              </div>
            </div>
          )}
              </>
            )}
          </section>
        )}
      </div>
    </div>
  );
};

