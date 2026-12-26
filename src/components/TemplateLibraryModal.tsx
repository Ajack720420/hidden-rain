import React, { useEffect, useMemo, useState } from 'react';
import {
  Check,
  Compass,
  Copy,
  Download,
  FileJson,
  Globe,
  Layers,
  Map as MapIcon,
  RotateCw,
  Search,
  Stamp,
  X,
} from 'lucide-react';
import { VillageId } from '../naruto/narutoKitSpecs';
import {
  BUILT_IN_OPEN_WORLD_TEMPLATES,
  BUILT_IN_SCHEMATIC_TEMPLATES,
  BUILT_IN_TEMPLATES,
  BuiltInTemplateEntry,
  computeTemplatePreviewItems,
  filterBuiltInTemplates,
  getTemplateSummaryStats,
  TemplateCategory,
} from '../world/templateLibrary';

interface TemplateLibraryModalProps {
  open: boolean;
  isDark: boolean;
  cameraTarget: { x: number; z: number };
  initialCategory?: TemplateCategory;
  onClose: () => void;
  onLoadWorldTemplate: (templateId: string) => void;
  onApplySchematicTemplate: (
    templateId: string,
    options: {
      mode: 'stamp' | 'replace';
      rotDeg: number;
      scaleMultiplier: number;
    },
  ) => void;
  onCopySchematicTemplateJson: (templateId: string) => Promise<boolean>;
  onDownloadSchematicTemplateJson: (templateId: string) => void;
}

const VILLAGE_FILTER_OPTIONS: Array<{ id: 'all' | VillageId; label: string }> = [
  { id: 'all', label: 'All Villages' },
  { id: 'hiddenRain', label: 'Rain' },
  { id: 'hiddenLeaf', label: 'Leaf' },
  { id: 'hiddenSand', label: 'Sand' },
  { id: 'hiddenCloud', label: 'Cloud' },
  { id: 'hiddenStone', label: 'Stone' },
  { id: 'shinobiWilds', label: 'Wilds' },
  { id: 'shinobiArsenal', label: 'Interiors' },
];

const FootprintSvgPreview: React.FC<{
  template: BuiltInTemplateEntry;
  isDark: boolean;
  large?: boolean;
}> = ({ template, isDark, large = false }) => {
  const items = useMemo(() => computeTemplatePreviewItems(template), [template]);

  const bgFill = isDark ? '#0b1322' : '#f1f5f9';
  const gridStroke = isDark ? 'rgba(148,163,184,0.14)' : 'rgba(15,23,42,0.09)';
  const waterFill = isDark ? 'rgba(56,189,248,0.18)' : 'rgba(14,165,233,0.16)';

  const isRiver = template.kind === 'openWorld' && template.terrainTemplate === 'riverValley';
  const isRimmed = template.kind === 'openWorld' && template.terrainTemplate === 'rimmedBasin';

  return (
    <svg
      viewBox="-54 -54 108 108"
      className={`w-full ${large ? 'h-36' : 'h-24'} rounded-md border ${
        isDark ? 'border-slate-800' : 'border-slate-200'
      }`}
      style={{ backgroundColor: bgFill }}
      aria-hidden="true"
    >
      {/* Subtle blueprint coordinate grid */}
      {[-36, -18, 0, 18, 36].map((g) => (
        <React.Fragment key={g}>
          <line x1={g} y1={-52} x2={g} y2={52} stroke={gridStroke} strokeWidth={0.5} />
          <line x1={-52} y1={g} x2={52} y2={g} stroke={gridStroke} strokeWidth={0.5} />
        </React.Fragment>
      ))}

      {/* Terrain contour cues for Open-World maps */}
      {isRimmed && (
        <ellipse
          cx={0}
          cy={2}
          rx={44}
          ry={40}
          fill="none"
          stroke={template.accentHex}
          strokeOpacity={0.38}
          strokeWidth={1.2}
          strokeDasharray="3 2"
        />
      )}
      {isRiver && (
        <path
          d="M -54 14 Q -22 2, 0 8 T 54 12 L 54 24 Q 22 18, 0 20 T -54 26 Z"
          fill={waterFill}
        />
      )}

      {/* Architectural footprints */}
      {items.map((item, idx) => {
        const cx = item.nx * 100;
        const cz = item.nz * 100;
        const w = Math.max(2.4, item.nw * 100);
        const d = Math.max(2.4, item.nd * 100);
        const fill =
          item.tier === 'landmark'
            ? '#f59e0b'
            : item.tier === 'prop'
              ? '#10b981'
              : isDark
                ? '#94a3b8'
                : '#334155';
        const opacity = item.tier === 'landmark' ? 0.95 : item.tier === 'prop' ? 0.72 : 0.85;
        return (
          <rect
            key={idx}
            x={-w / 2}
            y={-d / 2}
            width={w}
            height={d}
            rx={0.7}
            fill={fill}
            fillOpacity={opacity}
            transform={`translate(${cx.toFixed(2)} ${cz.toFixed(2)}) rotate(${(-item.rotDeg).toFixed(1)})`}
          />
        );
      })}

      {/* District pin markers on large inspector view for Open-World templates */}
      {large &&
        template.kind === 'openWorld' &&
        template.districts.map((dist) => {
          const px = (dist.x / template.sizeM) * 86;
          const pz = (dist.z / template.sizeM) * 86;
          return (
            <g key={dist.id} transform={`translate(${px.toFixed(2)} ${pz.toFixed(2)})`}>
              <circle
                r={2.8}
                fill={dist.color}
                stroke={isDark ? '#020617' : '#ffffff'}
                strokeWidth={0.9}
              />
            </g>
          );
        })}

      {/* North compass tick on large inspector diagram */}
      {large && (
        <g transform="translate(43 -43)">
          <circle
            r={5.5}
            fill={isDark ? 'rgba(15,23,42,0.85)' : 'rgba(255,255,255,0.88)'}
            stroke={gridStroke}
            strokeWidth={0.6}
          />
          <text
            x={0}
            y={1.8}
            textAnchor="middle"
            fontSize="5"
            fontWeight="700"
            fill={isDark ? '#e2e8f0' : '#0f172a'}
          >
            N
          </text>
        </g>
      )}
    </svg>
  );
};

export const TemplateLibraryModal: React.FC<TemplateLibraryModalProps> = ({
  open,
  isDark,
  cameraTarget,
  initialCategory = 'all',
  onClose,
  onLoadWorldTemplate,
  onApplySchematicTemplate,
  onCopySchematicTemplateJson,
  onDownloadSchematicTemplateJson,
}) => {
  const [category, setCategory] = useState<TemplateCategory>(initialCategory);
  const [villageFilter, setVillageFilter] = useState<'all' | VillageId>('all');
  const [query, setQuery] = useState('');
  const [selectedId, setSelectedId] = useState<string>(BUILT_IN_TEMPLATES[0].id);
  const [rotDeg, setRotDeg] = useState(0);
  const [scaleMult, setScaleMult] = useState(1);
  const [copiedId, setCopiedId] = useState<string | null>(null);

  useEffect(() => {
    if (open) {
      setCategory(initialCategory);
      setCopiedId(null);
    }
  }, [open, initialCategory]);

  useEffect(() => {
    if (!open) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.stopPropagation();
        onClose();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [open, onClose]);

  const filtered = useMemo(
    () =>
      filterBuiltInTemplates(BUILT_IN_TEMPLATES, {
        category,
        village: villageFilter,
        query,
      }),
    [category, villageFilter, query],
  );

  const selectedTemplate = useMemo(
    () =>
      filtered.find((t) => t.id === selectedId) ??
      filtered[0] ??
      BUILT_IN_TEMPLATES.find((t) => t.id === selectedId) ??
      BUILT_IN_TEMPLATES[0],
    [filtered, selectedId],
  );

  const selectedStats = useMemo(
    () => getTemplateSummaryStats(selectedTemplate),
    [selectedTemplate],
  );

  if (!open) return null;

  const modalBgCls = isDark
    ? 'bg-slate-950 text-slate-100 border-slate-700/80'
    : 'bg-white text-slate-900 border-slate-200';
  const subSurfaceCls = isDark
    ? 'bg-slate-900 text-slate-200 border-slate-800'
    : 'bg-slate-100 text-slate-700 border-slate-200';
  const cardIdleCls = isDark
    ? 'border-slate-800 bg-slate-900/70 hover:border-slate-600'
    : 'border-slate-200 bg-slate-50/70 hover:border-slate-400';
  const cardSelectedCls = isDark
    ? 'border-amber-400 bg-slate-900 ring-1 ring-amber-400/50'
    : 'border-slate-900 bg-white ring-1 ring-slate-900/20';
  const mutedTextCls = isDark ? 'text-slate-400' : 'text-slate-500';
  const primaryCtaCls = isDark
    ? 'bg-amber-400 text-slate-950 hover:bg-amber-300'
    : 'bg-slate-900 text-white hover:bg-slate-800';
  const activeTabCls = isDark
    ? 'bg-amber-400 text-slate-950'
    : 'bg-slate-900 text-white';

  return (
    <div
      className="fixed inset-0 z-40 flex items-center justify-center bg-slate-950/70 p-4"
      role="presentation"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="template-library-title"
        data-testid="template-library-modal"
        className={`flex max-h-[88vh] w-full max-w-5xl flex-col overflow-hidden rounded-xl border shadow-2xl ${modalBgCls}`}
      >
        {/* Modal Header */}
        <div className="flex items-start justify-between gap-4 border-b border-current/10 px-5 py-4">
          <div>
            <h2
              id="template-library-title"
              className="text-lg font-bold tracking-tight"
              style={{ fontFamily: "'Outfit', sans-serif" }}
            >
              Template Library
            </h2>
            <p className={`mt-0.5 text-xs ${mutedTextCls}`}>
              Load complete pre-configured open-world village maps or stamp architectural blueprint
              schematics directly onto terrain.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close Template Library"
            className={`rounded-lg border p-2 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-500 ${subSurfaceCls}`}
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>

        {/* Filter & Search Toolbar */}
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-current/10 px-5 py-3">
          <div className="flex flex-wrap items-center gap-2">
            <div
              role="tablist"
              aria-label="Template Categories"
              className={`flex items-center gap-0.5 rounded-lg border p-0.5 ${subSurfaceCls}`}
            >
              {(
                [
                  { id: 'all', label: `All (${BUILT_IN_TEMPLATES.length})`, icon: Layers },
                  {
                    id: 'openWorld',
                    label: `Open Worlds (${BUILT_IN_OPEN_WORLD_TEMPLATES.length})`,
                    icon: Globe,
                  },
                  {
                    id: 'schematic',
                    label: `Schematics (${BUILT_IN_SCHEMATIC_TEMPLATES.length})`,
                    icon: FileJson,
                  },
                ] as const
              ).map(({ id, label, icon: Icon }) => {
                const active = category === id;
                return (
                  <button
                    key={id}
                    type="button"
                    role="tab"
                    aria-selected={active}
                    onClick={() => setCategory(id)}
                    className={`flex items-center gap-1.5 rounded-md px-2.5 py-1.5 text-xs font-semibold whitespace-nowrap shrink-0 transition-colors ${
                      active
                        ? activeTabCls
                        : isDark
                          ? 'text-slate-300 hover:text-white'
                          : 'text-slate-600 hover:text-slate-900'
                    }`}
                  >
                    <Icon className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>{label}</span>
                  </button>
                );
              })}
            </div>

            <select
              aria-label="Filter templates by village"
              value={villageFilter}
              onChange={(e) => setVillageFilter(e.target.value as 'all' | VillageId)}
              className={`rounded-lg border px-2.5 py-1.5 text-xs font-medium ${subSurfaceCls}`}
            >
              {VILLAGE_FILTER_OPTIONS.map((v) => (
                <option key={v.id} value={v.id}>
                  {v.label}
                </option>
              ))}
            </select>
          </div>

          <div className="relative min-w-[210px] flex-1 max-w-xs">
            <Search
              className={`pointer-events-none absolute left-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 ${mutedTextCls}`}
              aria-hidden="true"
            />
            <input
              type="text"
              aria-label="Search templates"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search villages, citadels, districts…"
              className={`w-full rounded-lg border py-1.5 pl-8 pr-3 text-xs ${subSurfaceCls}`}
            />
          </div>
        </div>

        {/* 2-Column Body: Template Grid + Detail Launch Inspector */}
        <div className="grid min-h-0 flex-1 grid-cols-1 lg:grid-cols-[1.35fr_0.95fr]">
          {/* Left: Scrollable Template Cards */}
          <div className="overflow-y-auto border-b border-current/10 p-4 lg:border-b-0 lg:border-r">
            {filtered.length === 0 ? (
              <div className="flex h-52 flex-col items-center justify-center gap-2 text-center">
                <MapIcon className={`h-7 w-7 ${mutedTextCls}`} aria-hidden="true" />
                <div className="text-sm font-semibold">No matching templates</div>
                <p className={`text-xs ${mutedTextCls}`}>
                  Try clearing your search or switching back to All Villages.
                </p>
                <button
                  type="button"
                  onClick={() => {
                    setCategory('all');
                    setVillageFilter('all');
                    setQuery('');
                  }}
                  className={`mt-1 rounded-md border px-3 py-1.5 text-xs font-medium ${subSurfaceCls}`}
                >
                  Reset Filters
                </button>
              </div>
            ) : (
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                {filtered.map((tpl) => {
                  const selected = tpl.id === selectedTemplate.id;
                  const stats = getTemplateSummaryStats(tpl);
                  return (
                    <button
                      key={tpl.id}
                      type="button"
                      data-testid={`template-card-${tpl.id}`}
                      aria-pressed={selected}
                      onClick={() => setSelectedId(tpl.id)}
                      className={`flex flex-col rounded-lg border p-3 text-left transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-500 ${
                        selected ? cardSelectedCls : cardIdleCls
                      }`}
                    >
                      <FootprintSvgPreview template={tpl} isDark={isDark} />

                      <div className="mt-2.5 flex items-start justify-between gap-2">
                        <span className="text-sm font-semibold leading-snug">{tpl.name}</span>
                      </div>

                      <div
                        className={`mt-1 flex items-center gap-1.5 text-[11px] font-mono tabular-nums whitespace-nowrap truncate ${mutedTextCls}`}
                      >
                        <span>{tpl.kind === 'openWorld' ? 'World' : 'Schematic'}</span>
                        <span aria-hidden="true">·</span>
                        <span>{tpl.villageLabel}</span>
                        <span aria-hidden="true">·</span>
                        <span>{stats.footprintLabel}</span>
                        <span aria-hidden="true">·</span>
                        <span>{stats.assetCount} pcs</span>
                      </div>

                      <p className={`mt-1.5 line-clamp-2 text-xs leading-relaxed ${mutedTextCls}`}>
                        {tpl.subtitle}
                      </p>
                    </button>
                  );
                })}
              </div>
            )}
          </div>

          {/* Right: Selected Template Detail & Launch Panel */}
          <div
            data-testid="template-inspector"
            className="flex min-h-0 flex-col justify-between"
          >
            <div className="min-h-0 flex-1 space-y-2.5 overflow-y-auto p-4">
              <FootprintSvgPreview template={selectedTemplate} isDark={isDark} large />

              <div>
                <div className={`text-[11px] font-mono tabular-nums ${mutedTextCls}`}>
                  {selectedTemplate.kind === 'openWorld'
                    ? 'Pre-Configured Open-World Map'
                    : 'Architectural Blueprint Schematic'}{' '}
                  · {selectedTemplate.villageLabel}
                </div>
                <h3 className="mt-0.5 text-base font-bold leading-snug">
                  {selectedTemplate.name}
                </h3>
                <p className={`mt-1 text-xs leading-relaxed ${mutedTextCls}`}>
                  {selectedTemplate.description}
                </p>
              </div>

              {/* Tabular Metrics Grid */}
              <div className="grid grid-cols-3 gap-2 border-y border-current/10 py-2 text-xs">
                <div>
                  <div className={`text-[11px] ${mutedTextCls}`}>Footprint</div>
                  <div className="mt-0.5 font-mono font-semibold tabular-nums">
                    {selectedStats.footprintLabel}
                  </div>
                </div>
                <div>
                  <div className={`text-[11px] ${mutedTextCls}`}>Structures</div>
                  <div className="mt-0.5 font-mono font-semibold tabular-nums">
                    {selectedStats.assetCount} pcs
                  </div>
                </div>
                <div>
                  <div className={`text-[11px] ${mutedTextCls}`}>Unique Kits</div>
                  <div className="mt-0.5 font-mono font-semibold tabular-nums">
                    {selectedStats.uniquePieceCount} prefabs
                  </div>
                </div>
              </div>

              {/* Highlights */}
              <div>
                <div className="text-xs font-semibold">Included Configuration</div>
                <ul className={`mt-1 space-y-0.5 text-xs ${mutedTextCls}`}>
                  {selectedTemplate.highlights.map((item) => (
                    <li key={item}>— {item}</li>
                  ))}
                </ul>
              </div>

              {/* Open-World specific district & CSM summary */}
              {selectedTemplate.kind === 'openWorld' && (
                <div className="space-y-0.5 text-xs">
                  <div className="font-semibold">
                    Districts ({selectedTemplate.districts.length}) &amp; Shadows
                  </div>
                  <div className={`leading-relaxed ${mutedTextCls}`}>
                    {selectedTemplate.districts.map((d) => d.name).join(' · ')}
                  </div>
                  <div className={`font-mono text-[11px] tabular-nums ${mutedTextCls}`}>
                    {selectedTemplate.shadowConfig.cascades}-Cascade CSM ·{' '}
                    {selectedTemplate.shadowConfig.shadowDistanceM}m range
                  </div>
                </div>
              )}

              {/* Schematic placement transform controls */}
              {selectedTemplate.kind === 'schematic' && (
                <div className="space-y-1.5 border-t border-current/10 pt-2.5">
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-semibold">Placement Options</span>
                    <span className={`flex items-center gap-1 font-mono text-[11px] ${mutedTextCls}`}>
                      <Compass className="h-3 w-3" aria-hidden="true" />
                      Camera ({Math.round(cameraTarget.x)}m, {Math.round(cameraTarget.z)}m)
                    </span>
                  </div>

                  <div className="flex flex-wrap items-center gap-2">
                    <button
                      type="button"
                      onClick={() => setRotDeg((r) => (r + 90) % 360)}
                      className={`flex items-center gap-1.5 rounded-md border px-2.5 py-1 text-xs font-medium whitespace-nowrap ${subSurfaceCls}`}
                    >
                      <RotateCw className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>Rotate {rotDeg}°</span>
                    </button>

                    <label className="flex items-center gap-1.5 text-xs">
                      <span className={mutedTextCls}>Scale</span>
                      <select
                        aria-label="Schematic scale multiplier"
                        value={scaleMult}
                        onChange={(e) => setScaleMult(Number(e.target.value))}
                        className={`rounded-md border px-2 py-1 text-xs font-mono ${subSurfaceCls}`}
                      >
                        <option value={0.75}>0.75×</option>
                        <option value={1}>1.0×</option>
                        <option value={1.25}>1.25×</option>
                        <option value={1.5}>1.5×</option>
                      </select>
                    </label>
                  </div>
                </div>
              )}
            </div>

            {/* Action Buttons pinned cleanly in non-scrolling footer */}
            <div className="shrink-0 space-y-2 border-t border-current/10 px-4 py-3">
              {selectedTemplate.kind === 'openWorld' ? (
                <>
                  <button
                    type="button"
                    data-testid="load-world-template-btn"
                    onClick={() => onLoadWorldTemplate(selectedTemplate.id)}
                    className={`flex w-full items-center justify-center gap-2 rounded-lg px-4 py-2 text-xs font-semibold whitespace-nowrap transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-500 ${primaryCtaCls}`}
                  >
                    <Globe className="h-4 w-4" aria-hidden="true" />
                    <span>Load Open World Map</span>
                  </button>
                  <p className={`text-center text-[11px] ${mutedTextCls}`}>
                    Replaces the Open World canvas (previous world saved in Undo).
                  </p>
                </>
              ) : (
                <div className="space-y-2">
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      data-testid="stamp-schematic-template-btn"
                      onClick={() =>
                        onApplySchematicTemplate(selectedTemplate.id, {
                          mode: 'stamp',
                          rotDeg,
                          scaleMultiplier: scaleMult,
                        })
                      }
                      className={`flex flex-1 items-center justify-center gap-1.5 rounded-lg px-3.5 py-2 text-xs font-semibold whitespace-nowrap transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-500 ${primaryCtaCls}`}
                    >
                      <Stamp className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>Stamp at Camera</span>
                    </button>

                    <button
                      type="button"
                      data-testid="replace-schematic-template-btn"
                      onClick={() =>
                        onApplySchematicTemplate(selectedTemplate.id, {
                          mode: 'replace',
                          rotDeg,
                          scaleMultiplier: scaleMult,
                        })
                      }
                      className={`rounded-lg border px-3 py-2 text-xs font-semibold whitespace-nowrap transition-colors ${subSurfaceCls}`}
                    >
                      Load (Replace)
                    </button>
                  </div>

                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      data-testid="copy-schematic-template-btn"
                      onClick={async () => {
                        const ok = await onCopySchematicTemplateJson(selectedTemplate.id);
                        if (ok) {
                          setCopiedId(selectedTemplate.id);
                          window.setTimeout(() => setCopiedId(null), 1800);
                        }
                      }}
                      className={`flex flex-1 items-center justify-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs font-medium whitespace-nowrap ${subSurfaceCls}`}
                    >
                      {copiedId === selectedTemplate.id ? (
                        <Check className="h-3.5 w-3.5 text-emerald-500" aria-hidden="true" />
                      ) : (
                        <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                      )}
                      <span>
                        {copiedId === selectedTemplate.id ? 'Copied Blueprint!' : 'Copy JSON'}
                      </span>
                    </button>

                    <button
                      type="button"
                      data-testid="download-schematic-template-btn"
                      onClick={() => onDownloadSchematicTemplateJson(selectedTemplate.id)}
                      className={`flex flex-1 items-center justify-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs font-medium whitespace-nowrap ${subSurfaceCls}`}
                    >
                      <Download className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>Download .json</span>
                    </button>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
