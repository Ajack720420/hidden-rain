import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  Check,
  Copy,
  Download,
  Eraser,
  FileJson,
  FolderOpen,
  Grid3X3,
  Layers,
  MapPin,
  Mountain,
  Package,
  Paintbrush,
  Plus,
  RotateCw,
  Route,
  Save,
  Search,
  SlidersHorizontal,
  Sparkles,
  Stamp,
  Trash2,
  Trees,
  Undo2,
  Waves,
} from 'lucide-react';
import {
  CATEGORY_LABELS,
  GRID_UNIT,
  NARUTO_KIT_PIECES,
  NARUTO_PIECE_MAP,
  NarutoPieceId,
  PieceCategory,
  STARTER_LAYOUTS,
  StarterLayoutId,
} from '../naruto/narutoKitSpecs';
import {
  CascadeSplitMode,
  groupWorldIntoChunks,
  OpenWorldBlueprintSchematic,
  OpenWorldProject,
  OpenWorldShadowConfig,
  parseBlueprintSchematicJson,
  TERRAIN_LAYERS,
  TERRAIN_TEMPLATES,
  TerrainLayerId,
  TerrainTemplateId,
  WORLD_SIZE_PRESETS,
  WorldEditorTool,
} from '../world/openWorldModel';
import { OpenWorldShadowStats, OpenWorldToolConfig } from '../world/openWorldRenderer';
import { TemplateCategory } from '../world/templateLibrary';

export type OpenWorldDockTab =
  | 'terrain'
  | 'build'
  | 'districts'
  | 'shadows'
  | 'blueprints'
  | 'export';

interface OpenWorldControlsProps {
  project: OpenWorldProject;
  toolConfig: OpenWorldToolConfig;
  activeTab: OpenWorldDockTab;
  isDark: boolean;
  canUndo: boolean;
  cameraTarget: { x: number; z: number };
  shadowStats: OpenWorldShadowStats | null;
  exportingKey: string | null;
  exportProgress: string | null;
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
  onResetHiddenRainWorld?: () => void;
}

const TERRAIN_TOOLS: Array<{ id: WorldEditorTool; label: string }> = [
  { id: 'raise', label: 'Raise' },
  { id: 'lower', label: 'Lower' },
  { id: 'flatten', label: 'Flatten' },
  { id: 'smooth', label: 'Smooth' },
  { id: 'road', label: 'Road' },
  { id: 'river', label: 'River' },
  { id: 'paint', label: 'Paint' },
];

const BUILD_TOOLS: Array<{ id: WorldEditorTool; label: string; icon: React.ComponentType<{ className?: string }> }> = [
  { id: 'place', label: 'Place', icon: Layers },
  { id: 'line', label: 'Wall / Road Line', icon: Route },
  { id: 'scatter', label: 'Scatter Brush', icon: Trees },
  { id: 'stamp', label: 'Stamp Layout', icon: Stamp },
  { id: 'erase', label: 'Erase', icon: Eraser },
];

const SNAP_OPTIONS = [
  { value: 0, label: 'Free' },
  { value: 1, label: '1m' },
  { value: 3, label: '3m' },
  { value: 6, label: '6m' },
];

const LAYER_RGB_HEX = TERRAIN_LAYERS.map((l) => {
  const clean = l.hex.replace('#', '');
  return [
    parseInt(clean.slice(0, 2), 16),
    parseInt(clean.slice(2, 4), 16),
    parseInt(clean.slice(4, 6), 16),
  ] as const;
});

const HIDDEN_RAIN_PIECES = NARUTO_KIT_PIECES.filter((p) => p.village === 'hiddenRain');
const HIDDEN_RAIN_LAYOUTS = Object.values(STARTER_LAYOUTS).filter(
  (l) => l.village === 'hiddenRain',
);
const HIDDEN_RAIN_CATEGORIES: Array<{ id: 'all' | PieceCategory; label: string }> = [
  { id: 'all', label: `All Rain (${HIDDEN_RAIN_PIECES.length})` },
  { id: 'landmarks', label: CATEGORY_LABELS.landmarks },
  { id: 'terraces', label: CATEGORY_LABELS.terraces },
  { id: 'houses', label: CATEGORY_LABELS.houses },
  { id: 'commercial', label: CATEGORY_LABELS.commercial },
  { id: 'buildings', label: CATEGORY_LABELS.buildings },
  { id: 'bridges', label: CATEGORY_LABELS.bridges },
  { id: 'props', label: CATEGORY_LABELS.props },
];

export const OpenWorldControls: React.FC<OpenWorldControlsProps> = ({
  project,
  toolConfig,
  activeTab,
  isDark,
  canUndo,
  cameraTarget,
  shadowStats,
  exportingKey,
  exportProgress,
  onTabChange,
  onToolConfigChange,
  onShadowConfigChange,
  onApplyTerrainTemplate,
  onWaterLevelChange,
  onRenameWorld,
  onTeleportTo,
  onAddDistrictAtCamera,
  onDeleteDistrict,
  onUndo,
  onClearAssets,
  onSaveProjectJson,
  onLoadProjectJson,
  onExportTerrainGlb,
  onExportUnityOpenWorldZip,
  onExportBlueprintJson,
  onCopyBlueprintJson,
  onExportVillageLayoutBlueprint,
  onApplyBlueprint,
  onResetHiddenRainWorld,
}) => {
  const [categoryFilter, setCategoryFilter] = useState<'all' | PieceCategory>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [newDistrictName, setNewDistrictName] = useState('');
  const [blueprintName, setBlueprintName] = useState(() => `${project.name} Blueprint`);
  const [blueprintJsonText, setBlueprintJsonText] = useState('');
  const [blueprintCopied, setBlueprintCopied] = useState(false);
  const [blueprintRotDeg, setBlueprintRotDeg] = useState(0);
  const [blueprintScale, setBlueprintScale] = useState(1);
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const blueprintFileInputRef = useRef<HTMLInputElement | null>(null);
  const minimapCanvasRef = useRef<HTMLCanvasElement | null>(null);

  const mutedTextCls = isDark ? 'text-slate-400' : 'text-slate-500';
  const subSurfaceCls = isDark
    ? 'bg-slate-900 text-slate-200 border-slate-800'
    : 'bg-slate-100 text-slate-700 border-slate-200';
  const activeBtnCls = isDark
    ? 'border-sky-400 bg-slate-800 text-sky-300'
    : 'border-slate-900 bg-slate-900 text-white';

  const filteredPieces = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return HIDDEN_RAIN_PIECES.filter((p) => {
      if (categoryFilter !== 'all' && p.category !== categoryFilter) return false;
      if (!q) return true;
      return (
        p.title.toLowerCase().includes(q) ||
        p.category.toLowerCase().includes(q) ||
        p.japaneseTag.toLowerCase().includes(q)
      );
    });
  }, [categoryFilter, searchQuery]);

  const worldSummary = useMemo(() => {
    const chunks = groupWorldIntoChunks(project.assets, project.chunkSizeM);
    const uniquePrefabs = new Set(project.assets.map((a) => a.pieceId)).size;
    return {
      chunkCount: chunks.length,
      uniquePrefabs,
    };
  }, [project.assets, project.chunkSizeM]);

  const activePieceSpec = NARUTO_PIECE_MAP[toolConfig.pieceId] ?? HIDDEN_RAIN_PIECES[0];

  // Render live elevation + splat + water radar onto the minimap canvas when Districts tab is open
  useEffect(() => {
    if (activeTab !== 'districts') return;
    const canvas = minimapCanvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const { resolution, heights, splats, waterLevel } = project.terrain;
    const size = 144;
    if (canvas.width !== size || canvas.height !== size) {
      canvas.width = size;
      canvas.height = size;
    }

    const img = ctx.createImageData(size, size);
    const data = img.data;
    for (let py = 0; py < size; py++) {
      const iz = Math.min(resolution - 1, Math.floor((py / size) * resolution));
      for (let px = 0; px < size; px++) {
        const ix = Math.min(resolution - 1, Math.floor((px / size) * resolution));
        const idx = iz * resolution + ix;
        const h = heights[idx];
        const outIdx = (py * size + px) * 4;
        if (h < waterLevel) {
          data[outIdx] = 52;
          data[outIdx + 1] = 114;
          data[outIdx + 2] = 148;
          data[outIdx + 3] = 255;
        } else {
          const layerId = Math.min(LAYER_RGB_HEX.length - 1, splats[idx] ?? 0);
          const [r, g, b] = LAYER_RGB_HEX[layerId];
          const shade = Math.max(0.72, Math.min(1.25, 0.92 + h * 0.011));
          data[outIdx] = Math.min(255, Math.round(r * shade));
          data[outIdx + 1] = Math.min(255, Math.round(g * shade));
          data[outIdx + 2] = Math.min(255, Math.round(b * shade));
          data[outIdx + 3] = 255;
        }
      }
    }
    ctx.putImageData(img, 0, 0);
  }, [activeTab, project.terrain]);

  const parsedBlueprint = useMemo(
    () => (blueprintJsonText.trim() ? parseBlueprintSchematicJson(blueprintJsonText) : null),
    [blueprintJsonText],
  );

  const handleMinimapClick = (e: React.MouseEvent<HTMLButtonElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const u = Math.max(0, Math.min(1, (e.clientX - rect.left) / Math.max(1, rect.width)));
    const v = Math.max(0, Math.min(1, (e.clientY - rect.top) / Math.max(1, rect.height)));
    const wx = (u - 0.5) * project.terrain.sizeM;
    const wz = (v - 0.5) * project.terrain.sizeM;
    onTeleportTo(wx, wz);
  };

  const toMapPct = (coord: number) =>
    Math.max(2, Math.min(98, ((coord / project.terrain.sizeM) + 0.5) * 100));

  const sc = project.shadowConfig;

  return (
    <div className="mt-2 space-y-2.5" data-testid="open-world-controls">
      {/* Open World Sub-Tabs + Quick Actions Row */}
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-current/10 pb-2">
        <div role="tablist" aria-label="Open World Editor Sections" className="flex items-center gap-0.5 overflow-x-auto no-scrollbar">
          {(
            [
              { id: 'districts', label: 'Map & Districts', icon: MapPin },
              { id: 'build', label: `Rain Pack (${HIDDEN_RAIN_PIECES.length})`, icon: Layers },
              { id: 'terrain', label: 'Terrain & Water', icon: Mountain },
              { id: 'shadows', label: 'Shadows', icon: SlidersHorizontal },
              { id: 'blueprints', label: 'Blueprints', icon: FileJson },
              { id: 'export', label: 'Export', icon: Package },
            ] as const
          ).map(({ id, label, icon: Icon }) => {
            const active = activeTab === id;
            return (
              <button
                key={id}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => onTabChange(id)}
                className={`flex items-center gap-1 rounded-md px-2 py-1 text-xs font-medium whitespace-nowrap transition-colors ${
                  active
                    ? isDark
                      ? 'bg-slate-800 text-violet-300'
                      : 'bg-slate-900 text-white'
                    : isDark
                      ? 'text-slate-400 hover:text-slate-100'
                      : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                <Icon className="h-3.5 w-3.5" aria-hidden="true" />
                <span>{label}</span>
              </button>
            );
          })}
        </div>

        <div className="flex items-center gap-1.5 shrink-0">
          <button
            type="button"
            aria-pressed={toolConfig.tool === 'explore'}
            onClick={() => onToolConfigChange({ tool: 'explore' })}
            className={`rounded-md border px-2.5 py-1 text-xs font-semibold whitespace-nowrap transition-colors ${
              toolConfig.tool === 'explore' ? activeBtnCls : subSurfaceCls
            }`}
          >
            Explore
          </button>
          {onResetHiddenRainWorld && (
            <button
              type="button"
              onClick={onResetHiddenRainWorld}
              className={`rounded-md border px-2.5 py-1 text-xs font-medium whitespace-nowrap transition-colors ${subSurfaceCls}`}
              title="Restore default 1:1 Hidden Rain Village open world"
            >
              Reset 1:1 Map
            </button>
          )}
          <button
            type="button"
            onClick={onUndo}
            disabled={!canUndo}
            className={`flex items-center gap-1 rounded-md border px-2 py-1 text-xs font-medium whitespace-nowrap disabled:opacity-40 ${subSurfaceCls}`}
          >
            <Undo2 className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Undo</span>
          </button>
        </div>
      </div>

      {/* SUB-TAB 1: TERRAIN SCULPTING, PAINTING & CANVAS TEMPLATES */}
      {activeTab === 'terrain' && (
        <div className="space-y-2">
          <div className="flex flex-wrap items-center justify-between gap-2">
            {/* Sculpt & Paint Tools */}
            <div role="group" aria-label="Terrain Sculpt Brushes" className="flex flex-wrap items-center gap-1">
              {TERRAIN_TOOLS.map((t) => {
                const active = toolConfig.tool === t.id;
                return (
                  <button
                    key={t.id}
                    type="button"
                    aria-pressed={active}
                    onClick={() => onToolConfigChange({ tool: t.id })}
                    className={`rounded-md border px-2.5 py-1 text-xs font-semibold whitespace-nowrap transition-colors ${
                      active ? activeBtnCls : subSurfaceCls
                    }`}
                  >
                    {t.label}
                  </button>
                );
              })}
            </div>

            {/* World Size & Starter Terrain Canvas */}
            <div className="flex flex-wrap items-center gap-1.5">
              <span className={`text-[11px] font-medium ${mutedTextCls}`}>Canvas:</span>
              {TERRAIN_TEMPLATES.map((tpl) => (
                <button
                  key={tpl.id}
                  type="button"
                  title={tpl.description}
                  onClick={() => onApplyTerrainTemplate(tpl.id, project.terrain.sizeM)}
                  className={`rounded-md border px-2 py-1 text-xs font-medium whitespace-nowrap transition-colors hover:border-amber-500 ${subSurfaceCls}`}
                >
                  {tpl.label}
                </button>
              ))}
              <select
                aria-label="Open world terrain size"
                value={project.terrain.sizeM}
                onChange={(e) => onApplyTerrainTemplate('rimmedBasin', Number(e.target.value))}
                className={`rounded-md border px-2 py-1 text-xs font-medium ${subSurfaceCls}`}
              >
                {WORLD_SIZE_PRESETS.map((sz) => (
                  <option key={sz.id} value={sz.sizeM}>
                    {sz.label}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {/* Paint surface swatches (visible when Paint tool is selected) */}
          {toolConfig.tool === 'paint' && (
            <div className="flex flex-wrap items-center gap-1.5">
              <Paintbrush className={`h-3.5 w-3.5 ${mutedTextCls}`} aria-hidden="true" />
              <span className={`text-xs font-medium ${mutedTextCls}`}>Surface:</span>
              {TERRAIN_LAYERS.map((layer) => {
                const active = toolConfig.paintLayer === layer.id;
                return (
                  <button
                    key={layer.id}
                    type="button"
                    aria-pressed={active}
                    onClick={() =>
                      onToolConfigChange({ paintLayer: layer.id as TerrainLayerId })
                    }
                    className={`flex items-center gap-1.5 rounded-md border px-2 py-1 text-xs font-medium whitespace-nowrap ${
                      active ? activeBtnCls : subSurfaceCls
                    }`}
                  >
                    <span
                      className="h-2.5 w-2.5 rounded-xs border border-black/25"
                      style={{ backgroundColor: layer.hex }}
                      aria-hidden="true"
                    />
                    <span>{layer.label}</span>
                  </button>
                );
              })}
            </div>
          )}

          {/* Brush Parameters Row */}
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex flex-wrap items-center gap-4">
              <label className="flex items-center gap-2 text-xs font-medium">
                <span className={mutedTextCls}>Radius</span>
                <input
                  type="range"
                  min={8}
                  max={90}
                  step={2}
                  value={toolConfig.brushRadiusM}
                  onChange={(e) => onToolConfigChange({ brushRadiusM: Number(e.target.value) })}
                  className="w-24 accent-amber-500"
                />
                <span className="w-9 font-mono tabular-nums text-right">
                  {toolConfig.brushRadiusM}m
                </span>
              </label>

              <label className="flex items-center gap-2 text-xs font-medium">
                <span className={mutedTextCls}>Strength</span>
                <input
                  type="range"
                  min={1}
                  max={12}
                  step={0.5}
                  value={toolConfig.brushStrength}
                  onChange={(e) => onToolConfigChange({ brushStrength: Number(e.target.value) })}
                  className="w-20 accent-amber-500"
                />
                <span className="w-8 font-mono tabular-nums text-right">
                  {toolConfig.brushStrength.toFixed(1)}
                </span>
              </label>

              <label className="flex items-center gap-2 text-xs font-medium">
                <Waves className={`h-3.5 w-3.5 ${mutedTextCls}`} aria-hidden="true" />
                <span className={mutedTextCls}>Water</span>
                <input
                  type="range"
                  min={-6}
                  max={6}
                  step={0.2}
                  value={project.terrain.waterLevel}
                  onChange={(e) => onWaterLevelChange(Number(e.target.value))}
                  className="w-20 accent-sky-500"
                />
                <span className="w-11 font-mono tabular-nums text-right">
                  {project.terrain.waterLevel.toFixed(1)}m
                </span>
              </label>
            </div>

            <div className="flex items-center gap-2">
              <button
                type="button"
                aria-pressed={toolConfig.showChunkGrid}
                onClick={() => onToolConfigChange({ showChunkGrid: !toolConfig.showChunkGrid })}
                className={`flex items-center gap-1 rounded-md border px-2 py-1 text-xs font-medium whitespace-nowrap ${
                  toolConfig.showChunkGrid ? activeBtnCls : subSurfaceCls
                }`}
              >
                <Grid3X3 className="h-3.5 w-3.5" aria-hidden="true" />
                <span>120m Chunks: {toolConfig.showChunkGrid ? 'On' : 'Off'}</span>
              </button>
              <span className={`text-[11px] ${mutedTextCls}`}>
                Left-drag sculpts · Right-drag orbits
              </span>
            </div>
          </div>
        </div>
      )}

      {/* SUB-TAB 2: CROSS-KIT ASSET PLACEMENT, LINE BUILDER, SCATTER & LAYOUT STAMP */}
      {activeTab === 'build' && (
        <div className="space-y-2">
          {/* Placement Tool Strip + Transform Options */}
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div role="group" aria-label="Open World Placement Tools" className="flex flex-wrap items-center gap-1">
              {BUILD_TOOLS.map(({ id, label, icon: Icon }) => {
                const active = toolConfig.tool === id;
                const isErase = id === 'erase';
                return (
                  <button
                    key={id}
                    type="button"
                    aria-pressed={active}
                    onClick={() => onToolConfigChange({ tool: id })}
                    className={`flex items-center gap-1 rounded-md border px-2.5 py-1 text-xs font-semibold whitespace-nowrap transition-colors ${
                      active
                        ? isErase
                          ? 'border-red-600 bg-red-600 text-white'
                          : activeBtnCls
                        : subSurfaceCls
                    }`}
                  >
                    <Icon className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>{label}</span>
                  </button>
                );
              })}
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={() =>
                  onToolConfigChange({ rotDeg: (toolConfig.rotDeg + 45) % 360 })
                }
                className={`flex items-center gap-1 rounded-md border px-2 py-1 text-xs font-medium whitespace-nowrap ${subSurfaceCls}`}
                title="Rotate active asset or layout stamp (+45° · press R)"
              >
                <RotateCw className="h-3.5 w-3.5" aria-hidden="true" />
                <span className="font-mono tabular-nums">{toolConfig.rotDeg}°</span>
              </button>

              <select
                aria-label="Placement snap increment"
                value={toolConfig.snapStepM}
                onChange={(e) => onToolConfigChange({ snapStepM: Number(e.target.value) })}
                className={`rounded-md border px-2 py-1 text-xs font-medium ${subSurfaceCls}`}
              >
                {SNAP_OPTIONS.map((opt) => (
                  <option key={opt.value} value={opt.value}>
                    Snap: {opt.label}
                  </option>
                ))}
              </select>

              <label className="flex items-center gap-1.5 text-xs font-medium">
                <span className={mutedTextCls}>Scale</span>
                <input
                  type="range"
                  min={0.5}
                  max={2.5}
                  step={0.1}
                  value={toolConfig.scale}
                  onChange={(e) => onToolConfigChange({ scale: Number(e.target.value) })}
                  className="w-16 accent-amber-500"
                />
                <span className="w-8 font-mono tabular-nums">{toolConfig.scale.toFixed(1)}×</span>
              </label>

              <label className="flex items-center gap-1.5 text-xs font-medium">
                <span className={mutedTextCls}>Y+</span>
                <input
                  type="range"
                  min={-4}
                  max={12}
                  step={0.5}
                  value={toolConfig.yOffset}
                  onChange={(e) => onToolConfigChange({ yOffset: Number(e.target.value) })}
                  className="w-14 accent-amber-500"
                />
                <span className="w-9 font-mono tabular-nums">{toolConfig.yOffset.toFixed(1)}m</span>
              </label>
            </div>
          </div>

          {/* Layout Stamp Selector OR Cross-Kit Search + Horizontal Piece Strip */}
          {toolConfig.tool === 'stamp' ? (
            <div className="space-y-1.5">
              <div className="flex items-center justify-between gap-2 text-xs">
                <span className={mutedTextCls}>
                  Click terrain to stamp a complete modular district cluster grounded to elevation:
                </span>
                <span className="font-semibold">
                  {STARTER_LAYOUTS[toolConfig.stampLayoutId]?.name}
                </span>
              </div>
              <div className="flex gap-2 overflow-x-auto pb-1 no-scrollbar">
                {HIDDEN_RAIN_LAYOUTS.map((layout) => {
                  const selected = toolConfig.stampLayoutId === layout.id;
                  return (
                    <button
                      key={layout.id}
                      type="button"
                      aria-pressed={selected}
                      onClick={() =>
                        onToolConfigChange({
                          stampLayoutId: layout.id as StarterLayoutId,
                          tool: 'stamp',
                        })
                      }
                      className={`flex min-w-[175px] max-w-[195px] shrink-0 flex-col items-start rounded-lg border px-2.5 py-1.5 text-left transition-colors ${
                        selected
                          ? isDark
                            ? 'border-violet-400 bg-slate-900 text-white'
                            : 'border-slate-900 bg-slate-900 text-white'
                          : isDark
                            ? 'border-slate-800 bg-slate-900/60 text-slate-200 hover:border-slate-600'
                            : 'border-slate-200 bg-slate-50 text-slate-900 hover:border-slate-400'
                      }`}
                    >
                      <span className="w-full truncate text-xs font-semibold">{layout.name}</span>
                      <span
                        className={`mt-0.5 text-[11px] font-mono tabular-nums ${
                          selected ? 'text-violet-300' : mutedTextCls
                        }`}
                      >
                        Rain · {layout.pieces.length} pieces
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>
          ) : (
            <div className="space-y-1.5">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-1 overflow-x-auto no-scrollbar">
                  {HIDDEN_RAIN_CATEGORIES.map((c) => {
                    const active = categoryFilter === c.id;
                    return (
                      <button
                        key={c.id}
                        type="button"
                        aria-pressed={active}
                        onClick={() => setCategoryFilter(c.id)}
                        className={`rounded-md px-2 py-1 text-xs font-medium whitespace-nowrap ${
                          active
                            ? isDark
                              ? 'bg-slate-800 text-violet-300'
                              : 'bg-slate-200 text-slate-900'
                            : mutedTextCls
                        }`}
                      >
                        {c.label}
                      </button>
                    );
                  })}
                </div>

                <div className="flex items-center gap-2">
                  <div className="relative">
                    <Search
                      className={`pointer-events-none absolute left-2 top-1/2 h-3.5 w-3.5 -translate-y-1/2 ${mutedTextCls}`}
                      aria-hidden="true"
                    />
                    <input
                      type="search"
                      aria-label="Search Hidden Rain Village modular assets"
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                      placeholder={`Search ${HIDDEN_RAIN_PIECES.length} Rain pieces…`}
                      className={`w-44 rounded-md border py-1 pl-7 pr-2 text-xs ${subSurfaceCls}`}
                    />
                  </div>
                  <span className={`hidden md:inline text-xs truncate max-w-[200px] ${mutedTextCls}`}>
                    {activePieceSpec.title}
                  </span>
                </div>
              </div>

              <div className="flex gap-2 overflow-x-auto pb-1 no-scrollbar">
                {filteredPieces.slice(0, 80).map((piece) => {
                  const selected = toolConfig.pieceId === piece.id;
                  return (
                    <button
                      key={piece.id}
                      type="button"
                      aria-pressed={selected}
                      onClick={() =>
                        onToolConfigChange({
                          pieceId: piece.id,
                          tool:
                            toolConfig.tool === 'line' || toolConfig.tool === 'scatter'
                              ? toolConfig.tool
                              : 'place',
                        })
                      }
                      className={`flex min-w-[156px] max-w-[174px] shrink-0 flex-col items-start rounded-lg border px-2.5 py-1.5 text-left transition-colors ${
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
                          selected ? 'text-sky-300' : mutedTextCls
                        }`}
                      >
                        {piece.gridW * GRID_UNIT}×{piece.gridD * GRID_UNIT}m · {piece.heightM}m H
                      </span>
                    </button>
                  );
                })}
                {filteredPieces.length === 0 && (
                  <div className={`py-2 text-xs ${mutedTextCls}`}>
                    No assets match "{searchQuery}".
                  </div>
                )}
              </div>
            </div>
          )}
        </div>
      )}

      {/* SUB-TAB 3: INTERACTIVE CLICK-TO-TELEPORT MINIMAP & DISTRICT PINS */}
      {activeTab === 'districts' && (
        <div className="flex flex-col gap-3 sm:flex-row sm:items-start">
          {/* Interactive Terrain Radar Minimap */}
          <div className="flex items-start gap-3 shrink-0">
            <button
              type="button"
              onClick={handleMinimapClick}
              aria-label="Open world minimap — click anywhere to teleport camera"
              title="Click anywhere on the minimap to jump camera there"
              className="relative h-32 w-32 overflow-hidden rounded-lg border border-slate-500/60 bg-slate-900 p-0 shadow-inner focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-500"
            >
              <canvas
                ref={minimapCanvasRef}
                width={144}
                height={144}
                className="h-full w-full block"
              />
              {/* Placed asset dots */}
              <svg
                viewBox="0 0 100 100"
                className="pointer-events-none absolute inset-0 h-full w-full"
                aria-hidden="true"
              >
                {project.assets.slice(0, 800).map((a) => (
                  <circle
                    key={a.uid}
                    cx={toMapPct(a.x)}
                    cy={toMapPct(a.z)}
                    r={1.15}
                    fill="#fef08a"
                    opacity={0.85}
                  />
                ))}
                {project.districts.map((d) => (
                  <circle
                    key={d.id}
                    cx={toMapPct(d.x)}
                    cy={toMapPct(d.z)}
                    r={2.8}
                    fill={d.color}
                    stroke="#0f172a"
                    strokeWidth={0.9}
                  />
                ))}
                {/* Camera target crosshair */}
                <circle
                  cx={toMapPct(cameraTarget.x)}
                  cy={toMapPct(cameraTarget.z)}
                  r={3.8}
                  fill="none"
                  stroke="#ffffff"
                  strokeWidth={1.1}
                />
              </svg>
            </button>

            <div className="space-y-1.5 text-xs">
              <div className="font-semibold">Click Map to Teleport</div>
              <div className={`font-mono tabular-nums text-[11px] ${mutedTextCls}`}>
                Camera: X {Math.round(cameraTarget.x)}m, Z {Math.round(cameraTarget.z)}m
              </div>
              <div className={`font-mono tabular-nums text-[11px] ${mutedTextCls}`}>
                World: {project.terrain.sizeM}×{project.terrain.sizeM}m ({worldSummary.chunkCount}{' '}
                {worldSummary.chunkCount === 1 ? 'chunk' : 'chunks'})
              </div>
              <div className="flex items-center gap-1.5 pt-1">
                <button
                  type="button"
                  onClick={() => onTeleportTo(0, 0)}
                  className={`rounded-md border px-2 py-1 text-xs font-medium ${subSurfaceCls}`}
                >
                  Center (0,0)
                </button>
                <button
                  type="button"
                  onClick={onClearAssets}
                  disabled={project.assets.length === 0}
                  className={`flex items-center gap-1 rounded-md border px-2 py-1 text-xs font-medium disabled:opacity-40 ${subSurfaceCls}`}
                >
                  <Trash2 className="h-3 w-3" aria-hidden="true" />
                  <span>Clear Assets</span>
                </button>
              </div>
            </div>
          </div>

          {/* District Bookmark Pins */}
          <div className="flex-1 min-w-[240px] space-y-2">
            <form
              className="flex items-center gap-1.5"
              onSubmit={(e) => {
                e.preventDefault();
                const trimmed = newDistrictName.trim();
                if (!trimmed) return;
                onAddDistrictAtCamera(trimmed);
                setNewDistrictName('');
              }}
            >
              <input
                type="text"
                aria-label="New district name"
                value={newDistrictName}
                onChange={(e) => setNewDistrictName(e.target.value)}
                placeholder="New district pin at camera (e.g. Market Quarter)…"
                className={`flex-1 rounded-md border px-2.5 py-1 text-xs ${subSurfaceCls}`}
              />
              <button
                type="submit"
                disabled={!newDistrictName.trim()}
                className={`flex items-center gap-1 rounded-md px-2.5 py-1 text-xs font-semibold disabled:opacity-40 ${
                  isDark ? 'bg-amber-400 text-slate-950' : 'bg-slate-900 text-white'
                }`}
              >
                <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Add Pin</span>
              </button>
            </form>

            <div className="flex flex-wrap gap-1.5 max-h-24 overflow-y-auto">
              {project.districts.map((d) => (
                <div
                  key={d.id}
                  className={`flex items-center gap-1.5 rounded-md border px-2 py-1 text-xs ${subSurfaceCls}`}
                >
                  <span
                    className="h-2.5 w-2.5 rounded-full shrink-0"
                    style={{ backgroundColor: d.color }}
                    aria-hidden="true"
                  />
                  <button
                    type="button"
                    onClick={() => onTeleportTo(d.x, d.z)}
                    className="font-medium hover:underline"
                    title={`Teleport to ${d.name} (${Math.round(d.x)}m, ${Math.round(d.z)}m)`}
                  >
                    {d.name}
                  </button>
                  <span className={`font-mono text-[10px] ${mutedTextCls}`}>
                    {Math.round(d.x)},{Math.round(d.z)}
                  </span>
                  <button
                    type="button"
                    aria-label={`Remove ${d.name} district pin`}
                    onClick={() => onDeleteDistrict(d.id)}
                    className={`ml-0.5 hover:text-red-500 ${mutedTextCls}`}
                  >
                    ×
                  </button>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* SUB-TAB 4: CASCADED SHADOW MAPS (CSM) & DISTANCE-BASED SHADOW CULLING */}
      {activeTab === 'shadows' && (
        <div className="space-y-2.5" data-testid="open-world-shadows-panel">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                aria-pressed={sc.csmEnabled}
                onClick={() => onShadowConfigChange({ csmEnabled: !sc.csmEnabled })}
                className={`rounded-md border px-2.5 py-1 text-xs font-semibold whitespace-nowrap ${
                  sc.csmEnabled ? activeBtnCls : subSurfaceCls
                }`}
              >
                CSM Shadows: {sc.csmEnabled ? 'On' : 'Off'}
              </button>

              <div role="group" aria-label="Shadow cascades count" className="flex items-center gap-1">
                <span className={`text-[11px] font-medium ${mutedTextCls}`}>Cascades:</span>
                {([2, 3, 4] as const).map((cnt) => (
                  <button
                    key={cnt}
                    type="button"
                    aria-pressed={sc.cascades === cnt}
                    onClick={() => onShadowConfigChange({ cascades: cnt })}
                    className={`rounded-md border px-2 py-1 text-xs font-mono font-semibold ${
                      sc.cascades === cnt ? activeBtnCls : subSurfaceCls
                    }`}
                  >
                    {cnt}
                  </button>
                ))}
              </div>

              <select
                aria-label="Cascade split scheme"
                value={sc.cascadeSplitMode}
                onChange={(e) =>
                  onShadowConfigChange({ cascadeSplitMode: e.target.value as CascadeSplitMode })
                }
                className={`rounded-md border px-2 py-1 text-xs font-medium ${subSurfaceCls}`}
              >
                <option value="practical">Split: Practical</option>
                <option value="uniform">Split: Uniform</option>
                <option value="logarithmic">Split: Logarithmic</option>
              </select>

              <select
                aria-label="Shadow map resolution"
                value={sc.shadowResolution}
                onChange={(e) =>
                  onShadowConfigChange({
                    shadowResolution: Number(e.target.value) as 1024 | 2048 | 4096,
                  })
                }
                className={`rounded-md border px-2 py-1 text-xs font-mono font-medium ${subSurfaceCls}`}
              >
                <option value={1024}>1024px</option>
                <option value={2048}>2048px</option>
                <option value={4096}>4096px</option>
              </select>
            </div>

            <div
              data-testid="shadow-culling-readout"
              className={`text-xs font-mono tabular-nums ${mutedTextCls}`}
            >
              {shadowStats
                ? `Casters: ${shadowStats.activeCasters}/${shadowStats.totalAssets} · Culled: ${shadowStats.culledCasters}`
                : `${project.assets.length} placed assets`}
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex flex-wrap items-center gap-4">
              <button
                type="button"
                aria-pressed={sc.distanceCullingEnabled}
                onClick={() =>
                  onShadowConfigChange({ distanceCullingEnabled: !sc.distanceCullingEnabled })
                }
                className={`rounded-md border px-2.5 py-1 text-xs font-semibold whitespace-nowrap ${
                  sc.distanceCullingEnabled ? activeBtnCls : subSurfaceCls
                }`}
              >
                Distance Culling: {sc.distanceCullingEnabled ? 'On' : 'Off'}
              </button>

              <label className="flex items-center gap-2 text-xs font-medium">
                <span className={mutedTextCls}>Max Shadow</span>
                <input
                  type="range"
                  min={80}
                  max={480}
                  step={10}
                  value={sc.shadowDistanceM}
                  onChange={(e) => onShadowConfigChange({ shadowDistanceM: Number(e.target.value) })}
                  className="w-24 accent-amber-500"
                />
                <span className="w-10 font-mono tabular-nums text-right">
                  {sc.shadowDistanceM}m
                </span>
              </label>

              <label className="flex items-center gap-2 text-xs font-medium">
                <span className={mutedTextCls}>Props</span>
                <input
                  type="range"
                  min={25}
                  max={180}
                  step={5}
                  value={sc.propCullDistanceM}
                  onChange={(e) =>
                    onShadowConfigChange({ propCullDistanceM: Number(e.target.value) })
                  }
                  className="w-20 accent-amber-500"
                />
                <span className="w-10 font-mono tabular-nums text-right">
                  {sc.propCullDistanceM}m
                </span>
              </label>

              <label className="flex items-center gap-2 text-xs font-medium">
                <span className={mutedTextCls}>Buildings</span>
                <input
                  type="range"
                  min={60}
                  max={320}
                  step={10}
                  value={sc.buildingCullDistanceM}
                  onChange={(e) =>
                    onShadowConfigChange({ buildingCullDistanceM: Number(e.target.value) })
                  }
                  className="w-20 accent-amber-500"
                />
                <span className="w-10 font-mono tabular-nums text-right">
                  {sc.buildingCullDistanceM}m
                </span>
              </label>

              <label className="flex items-center gap-2 text-xs font-medium">
                <span className={mutedTextCls}>Landmarks</span>
                <input
                  type="range"
                  min={100}
                  max={480}
                  step={10}
                  value={sc.landmarkCullDistanceM}
                  onChange={(e) =>
                    onShadowConfigChange({ landmarkCullDistanceM: Number(e.target.value) })
                  }
                  className="w-20 accent-amber-500"
                />
                <span className="w-10 font-mono tabular-nums text-right">
                  {sc.landmarkCullDistanceM}m
                </span>
              </label>
            </div>

            <span className={`text-[11px] ${mutedTextCls}`}>
              Syncs live viewport &amp; Unity <code>ShinobiDistanceShadowCuller.cs</code>
            </span>
          </div>
        </div>
      )}

      {/* SUB-TAB 5: SHAREABLE JSON BLUEPRINT SCHEMATICS */}
      {activeTab === 'blueprints' && (
        <div className="space-y-2" data-testid="open-world-blueprints-panel">
          {/* Export / Copy Row */}
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex flex-wrap items-center gap-2">
              <label className="flex items-center gap-1.5 text-xs font-medium">
                <span className={mutedTextCls}>Schematic</span>
                <input
                  type="text"
                  aria-label="Blueprint schematic name"
                  value={blueprintName}
                  onChange={(e) => setBlueprintName(e.target.value)}
                  className={`w-44 rounded-md border px-2 py-1 text-xs font-semibold ${subSurfaceCls}`}
                />
              </label>

              <button
                type="button"
                onClick={() => onExportBlueprintJson(blueprintName)}
                className={`flex items-center gap-1.5 rounded-md border px-2.5 py-1 text-xs font-semibold whitespace-nowrap ${subSurfaceCls}`}
              >
                <Download className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Export Blueprint (.json)</span>
              </button>

              <button
                type="button"
                onClick={async () => {
                  const ok = await onCopyBlueprintJson(blueprintName);
                  if (ok) {
                    setBlueprintCopied(true);
                    window.setTimeout(() => setBlueprintCopied(false), 1800);
                  }
                }}
                className={`flex items-center gap-1.5 rounded-md border px-2.5 py-1 text-xs font-semibold whitespace-nowrap ${subSurfaceCls}`}
              >
                {blueprintCopied ? (
                  <Check className="h-3.5 w-3.5 text-emerald-500" aria-hidden="true" />
                ) : (
                  <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                )}
                <span>{blueprintCopied ? 'Copied JSON!' : 'Copy Share JSON'}</span>
              </button>

              <button
                type="button"
                onClick={onExportVillageLayoutBlueprint}
                className={`flex items-center gap-1.5 rounded-md border px-2.5 py-1 text-xs font-medium whitespace-nowrap ${subSurfaceCls}`}
                title="Export the currently active single-village Diorama/Builder layout as a shareable Blueprint JSON"
              >
                <Layers className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Export Active Village</span>
              </button>
            </div>

            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={() => blueprintFileInputRef.current?.click()}
                className={`flex items-center gap-1.5 rounded-md border px-2.5 py-1 text-xs font-semibold whitespace-nowrap ${subSurfaceCls}`}
              >
                <FolderOpen className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Load File (.json)</span>
              </button>
              <input
                ref={blueprintFileInputRef}
                type="file"
                accept=".json,application/json"
                className="hidden"
                onChange={async (e) => {
                  const file = e.target.files?.[0];
                  if (file) {
                    const txt = await file.text();
                    setBlueprintJsonText(txt);
                  }
                  e.target.value = '';
                }}
              />
            </div>
          </div>

          {/* Paste JSON + Live Preview + Stamp/Replace Controls */}
          <div className="flex flex-col gap-2 sm:flex-row sm:items-stretch">
            <textarea
              aria-label="Paste Blueprint Schematic JSON"
              value={blueprintJsonText}
              onChange={(e) => setBlueprintJsonText(e.target.value)}
              placeholder='Paste shared .shinobi-blueprint.json here or click "Load File (.json)" to inspect and stamp or load instantly…'
              rows={2}
              className={`flex-1 resize-none rounded-md border px-2.5 py-1.5 font-mono text-[11px] leading-snug ${subSurfaceCls}`}
            />

            <div
              className={`flex min-w-[300px] flex-col justify-between gap-1.5 rounded-md border px-2.5 py-1.5 text-xs ${subSurfaceCls}`}
            >
              {parsedBlueprint === null ? (
                <div className={`text-[11px] ${mutedTextCls}`}>
                  Ready to import any shared <code>shinobi-openworld-blueprint</code> schematic onto
                  terrain at camera ({Math.round(cameraTarget.x)}m, {Math.round(cameraTarget.z)}m) or
                  replace the current layout.
                </div>
              ) : parsedBlueprint.ok === false ? (
                <div className="text-[11px] font-medium text-red-500" role="alert">
                  {parsedBlueprint.error}
                </div>
              ) : (
                <>
                  <div className="flex items-center justify-between gap-2">
                    <span className="truncate font-semibold">{parsedBlueprint.blueprint.name}</span>
                    <span className={`font-mono tabular-nums text-[11px] ${mutedTextCls}`}>
                      {parsedBlueprint.blueprint.summary.assetCount} pcs ·{' '}
                      {parsedBlueprint.blueprint.bounds.widthM}×
                      {parsedBlueprint.blueprint.bounds.depthM}m
                    </span>
                  </div>

                  <div className="flex flex-wrap items-center justify-between gap-1.5">
                    <div className="flex items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() => setBlueprintRotDeg((r) => (r + 90) % 360)}
                        className={`flex items-center gap-1 rounded border px-1.5 py-0.5 text-[11px] font-mono ${subSurfaceCls}`}
                        title="Rotate incoming blueprint by +90°"
                      >
                        <RotateCw className="h-3 w-3" aria-hidden="true" />
                        <span>{blueprintRotDeg}°</span>
                      </button>
                      <select
                        aria-label="Blueprint scale multiplier"
                        value={blueprintScale}
                        onChange={(e) => setBlueprintScale(Number(e.target.value))}
                        className={`rounded border px-1.5 py-0.5 text-[11px] font-mono ${subSurfaceCls}`}
                      >
                        <option value={0.75}>0.75×</option>
                        <option value={1}>1.0×</option>
                        <option value={1.25}>1.25×</option>
                        <option value={1.5}>1.5×</option>
                      </select>
                    </div>

                    <div className="flex items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() =>
                          onApplyBlueprint(parsedBlueprint.blueprint, {
                            mode: 'stamp',
                            originX: cameraTarget.x,
                            originZ: cameraTarget.z,
                            rotDeg: blueprintRotDeg,
                            scaleMultiplier: blueprintScale,
                          })
                        }
                        className={`rounded-md px-2.5 py-1 text-[11px] font-semibold whitespace-nowrap ${
                          isDark
                            ? 'bg-amber-400 text-slate-950 hover:bg-amber-300'
                            : 'bg-slate-900 text-white hover:bg-slate-800'
                        }`}
                      >
                        Stamp at Camera
                      </button>
                      <button
                        type="button"
                        onClick={() =>
                          onApplyBlueprint(parsedBlueprint.blueprint, {
                            mode: 'replace',
                            originX: 0,
                            originZ: 0,
                            rotDeg: blueprintRotDeg,
                            scaleMultiplier: blueprintScale,
                          })
                        }
                        className={`rounded-md border px-2 py-1 text-[11px] font-semibold whitespace-nowrap ${subSurfaceCls}`}
                      >
                        Load (Replace)
                      </button>
                    </div>
                  </div>
                </>
              )}
            </div>
          </div>
        </div>
      )}

      {/* SUB-TAB 6: OPEN WORLD SAVE/LOAD & 1:1 UNITY + PUERTS EXPORT */}
      {activeTab === 'export' && (
        <div className="space-y-2.5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <label className="flex items-center gap-2 text-xs font-medium">
              <span className={mutedTextCls}>World Name</span>
              <input
                type="text"
                value={project.name}
                onChange={(e) => onRenameWorld(e.target.value)}
                className={`w-56 rounded-md border px-2.5 py-1 text-xs font-semibold ${subSurfaceCls}`}
              />
            </label>

            <div className={`text-xs font-mono tabular-nums ${mutedTextCls}`}>
              {project.terrain.sizeM}×{project.terrain.sizeM}m · {project.assets.length} placed ·{' '}
              {worldSummary.uniquePrefabs} unique · {worldSummary.chunkCount} chunks · CSM{' '}
              {sc.cascades}×/{sc.shadowDistanceM}m
            </div>
          </div>

          <div className={`text-xs ${mutedTextCls}`}>
            Exports 1:1 Unity package: chunked <code>open_world_map.json</code> (glTFast X-flipped
            transforms + CSM profiles), <code>world_terrain.glb</code>, native 16-bit RAW heightmap,{' '}
            <code>ShinobiDistanceShadowCuller.cs</code>, deduplicated <code>.glb</code> prefabs, C#
            Editor Importer &amp; Puerts runtime streamer.
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={onExportUnityOpenWorldZip}
              disabled={exportingKey !== null}
              className={`flex items-center gap-1.5 rounded-lg px-3.5 py-2 text-xs font-semibold whitespace-nowrap disabled:opacity-50 ${
                isDark
                  ? 'bg-amber-400 text-slate-950 hover:bg-amber-300'
                  : 'bg-slate-900 text-white hover:bg-slate-800'
              }`}
            >
              <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
              <span>
                {exportingKey === 'openWorldUnity'
                  ? (exportProgress ?? 'Packing Open World…')
                  : 'Export Open World for Unity (.zip)'}
              </span>
            </button>

            <button
              type="button"
              onClick={onExportTerrainGlb}
              disabled={exportingKey !== null}
              className={`flex items-center gap-1.5 rounded-lg border px-3 py-2 text-xs font-semibold whitespace-nowrap disabled:opacity-50 ${subSurfaceCls}`}
            >
              <Download className="h-3.5 w-3.5" aria-hidden="true" />
              <span>
                {exportingKey === 'worldTerrain' ? 'Exporting…' : 'Export Terrain (.glb)'}
              </span>
            </button>

            <button
              type="button"
              onClick={onSaveProjectJson}
              className={`flex items-center gap-1.5 rounded-lg border px-3 py-2 text-xs font-semibold whitespace-nowrap ${subSurfaceCls}`}
            >
              <Save className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Save Project (.json)</span>
            </button>

            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              className={`flex items-center gap-1.5 rounded-lg border px-3 py-2 text-xs font-semibold whitespace-nowrap ${subSurfaceCls}`}
            >
              <FolderOpen className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Load Project (.json)</span>
            </button>
            <input
              ref={fileInputRef}
              type="file"
              accept=".json,application/json"
              className="hidden"
              onChange={(e) => {
                const file = e.target.files?.[0];
                if (file) {
                  onLoadProjectJson(file);
                }
                e.target.value = '';
              }}
            />
          </div>
        </div>
      )}
    </div>
  );
};
