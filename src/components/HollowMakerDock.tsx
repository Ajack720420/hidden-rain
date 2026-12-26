import React, { useState } from 'react';
import {
  Camera,
  Check,
  ChevronDown,
  Copy,
  Dices,
  Download,
  Flame,
  Footprints,
  Lock,
  Moon,
  Package,
  PenTool,
  RotateCw,
  Sliders,
  Sun,
  Swords,
  Unlock,
  User,
  Users,
  Zap,
} from 'lucide-react';
import {
  HOLLOW_ARCHETYPES,
  HOLLOW_BACK_FEATURES,
  HOLLOW_BONE_TONES,
  HOLLOW_EYE_COLORS,
  HOLLOW_HOLE_POSITIONS,
  HOLLOW_HORN_STYLES,
  HOLLOW_MASK_MARKINGS,
  HOLLOW_MASK_STYLES,
  HOLLOW_PHYSIQUES,
  HOLLOW_PRESETS,
  HOLLOW_SKIN_PALETTES,
  HOLLOW_TAIL_STYLES,
  HOLLOW_WEAPON_LIMBS,
  HollowClassFilter,
  HollowDNA,
  HollowTraitLocks,
  HollowViewMode,
  LockableHollowTrait,
  serializeHollowDNA,
} from '../soulSociety/hollowDNA';
import { InkStyleId } from '../soulSociety/kitSpecs';
import { HollowCameraViewId } from '../soulSociety/soulSocietyScene';
import { ReiatsuProfile } from '../soulSociety/hollowReiatsu';

export type HollowDockTab = 'randomize' | 'customize' | 'export';

interface HollowMakerDockProps {
  currentHollow: HollowDNA;
  lineup: HollowDNA[];
  selectedLineupIndex: number;
  history: HollowDNA[];
  classFilter: HollowClassFilter;
  viewMode: HollowViewMode;
  cameraView: HollowCameraViewId;
  turntable: boolean;
  biteAnim: boolean;
  slashAnim: boolean;
  bodyAnim: boolean;
  jawOpen: number;
  reiatsuEnabled: boolean;
  reiatsuIntensity: number;
  reiatsuProfile: ReiatsuProfile;
  locks: HollowTraitLocks;
  inkStyle: InkStyleId;
  outlinesEnabled: boolean;
  exportingKey: string | null;
  exportStatus: { kind: 'success' | 'error'; text: string } | null;
  onToggleDock: () => void;
  onRandomizeSingle: () => void;
  onRollLineup: () => void;
  onClassFilterChange: (filter: HollowClassFilter) => void;
  onViewModeChange: (viewMode: HollowViewMode) => void;
  onCameraViewChange: (view: HollowCameraViewId) => void;
  onToggleTurntable: () => void;
  onToggleBiteAnim: () => void;
  onToggleSlashAnim: () => void;
  onToggleBodyAnim: () => void;
  onJawOpenChange: (open01: number) => void;
  onToggleReiatsu: () => void;
  onReiatsuIntensityChange: (val: number) => void;
  onSelectLineupIndex: (index: number) => void;
  onInspectLineupHollow: (index: number) => void;
  onSelectHollowDNA: (dna: HollowDNA) => void;
  onPatchHollowDNA: (patch: Partial<HollowDNA>) => void;
  onToggleLock: (trait: LockableHollowTrait) => void;
  onClearLocks: () => void;
  onLoadSeed: (seed: string) => void;
  onInkStyleChange: (style: InkStyleId) => void;
  onToggleOutlines: () => void;
  onExportCurrentGlb: () => void;
  onExportLineupZip: () => void;
  onExportPackZip: (count: number) => void;
}

function labelFor<T extends { id: string; label: string }>(list: readonly T[], id: string): string {
  return list.find((item) => item.id === id)?.label ?? id;
}

export const HollowMakerDock: React.FC<HollowMakerDockProps> = ({
  currentHollow,
  lineup,
  selectedLineupIndex,
  history,
  classFilter,
  viewMode,
  cameraView,
  turntable,
  biteAnim,
  slashAnim,
  bodyAnim,
  jawOpen,
  reiatsuEnabled,
  reiatsuIntensity,
  reiatsuProfile,
  locks,
  inkStyle,
  outlinesEnabled,
  exportingKey,
  exportStatus,
  onToggleDock,
  onRandomizeSingle,
  onRollLineup,
  onClassFilterChange,
  onViewModeChange,
  onCameraViewChange,
  onToggleTurntable,
  onToggleBiteAnim,
  onToggleSlashAnim,
  onToggleBodyAnim,
  onJawOpenChange,
  onToggleReiatsu,
  onReiatsuIntensityChange,
  onSelectLineupIndex,
  onInspectLineupHollow,
  onSelectHollowDNA,
  onPatchHollowDNA,
  onToggleLock,
  onClearLocks,
  onLoadSeed,
  onInkStyleChange,
  onToggleOutlines,
  onExportCurrentGlb,
  onExportLineupZip,
  onExportPackZip,
}) => {
  const [activeTab, setActiveTab] = useState<HollowDockTab>('randomize');
  const [seedInput, setSeedInput] = useState('');
  const [copiedJson, setCopiedJson] = useState(false);

  const lockedCount = Object.values(locks).filter(Boolean).length;
  const activePhysique = currentHollow.physique === 'female' ? 'female' : 'male';
  const activeBustScale = currentHollow.bustScale ?? 1.18;

  const handleCopyJson = async () => {
    try {
      await navigator.clipboard.writeText(serializeHollowDNA(currentHollow));
      setCopiedJson(true);
      window.setTimeout(() => setCopiedJson(false), 1600);
    } catch {
      // Clipboard may be unavailable in restricted frames
    }
  };

  const handleSeedSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const cleaned = seedInput.trim();
    if (!cleaned) return;
    onLoadSeed(cleaned);
    setSeedInput('');
  };

  const renderTraitSelect = <K extends LockableHollowTrait>(
    trait: K,
    label: string,
    options: ReadonlyArray<{ id: string; label: string }>,
  ) => {
    const isLocked = Boolean(locks[trait]);
    const currentValue =
      trait === 'physique' ? activePhysique : String(currentHollow[trait] ?? options[0]?.id ?? '');
    return (
      <div key={trait} className="flex flex-col gap-0.5 min-w-0">
        <div className="flex items-center justify-between gap-1">
          <label htmlFor={`hollow-trait-${trait}`} className="text-[10px] font-medium text-zinc-400 truncate">
            {label}
          </label>
          <button
            type="button"
            onClick={() => onToggleLock(trait)}
            aria-pressed={isLocked}
            aria-label={`${isLocked ? 'Unlock' : 'Lock'} ${label}`}
            data-testid={`lock-${trait}`}
            className={`inline-flex items-center justify-center rounded p-0.5 transition-colors cursor-pointer shrink-0 ${
              isLocked
                ? 'text-amber-400 hover:text-amber-300'
                : 'text-zinc-500 hover:text-zinc-200'
            }`}
          >
            {isLocked ? (
              <Lock className="h-2.5 w-2.5" aria-hidden="true" />
            ) : (
              <Unlock className="h-2.5 w-2.5" aria-hidden="true" />
            )}
          </button>
        </div>
        <select
          id={`hollow-trait-${trait}`}
          data-testid={`select-${trait}`}
          value={currentValue}
          onChange={(e) =>
            onPatchHollowDNA({ [trait]: e.target.value } as Partial<HollowDNA>)
          }
          className="rounded bg-[#1b1f28] border border-white/12 px-1.5 py-0.5 text-[11px] text-zinc-100 focus:outline-none focus:border-white/40 cursor-pointer truncate"
        >
          {options.map((opt) => (
            <option key={opt.id} value={opt.id}>
              {opt.label}
            </option>
          ))}
        </select>
      </div>
    );
  };

  return (
    <div className="flex flex-col">
      {/* Compact Single-Line Dock Header Bar (Scrollable middle + Pinned Hide button) */}
      <div className="flex items-center justify-between gap-1.5 pb-1.5 border-b border-white/10">
        <div className="flex items-center justify-between gap-2 overflow-x-auto no-scrollbar min-w-0 flex-1">
          <div
            role="tablist"
            aria-label="Hollow Maker tools"
            className="inline-flex items-center gap-0.5 bg-[#1b1f28] p-0.5 rounded-md shrink-0"
          >
            {(
              [
                { id: 'randomize', label: 'Randomizer', icon: Dices },
                { id: 'customize', label: `Customize${lockedCount > 0 ? ` (${lockedCount})` : ''}`, icon: Sliders },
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
                  data-testid={`hollow-tab-${tab.id}`}
                  aria-selected={active}
                  onClick={() => setActiveTab(tab.id)}
                  className={`inline-flex items-center gap-1 rounded px-2 py-1 text-[11px] font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    active ? 'bg-[#f6f3ea] text-zinc-950' : 'text-zinc-300 hover:text-white'
                  }`}
                >
                  <Icon className="h-3 w-3" aria-hidden="true" />
                  <span>{tab.label}</span>
                </button>
              );
            })}
          </div>

          {/* Camera Angles, Turntable, Art Style & Ink */}
          <div className="flex items-center gap-1 shrink-0">
            <div
              role="group"
              aria-label="Hollow camera angle"
              className="inline-flex items-center gap-0.5 rounded-md bg-[#1b1f28] p-0.5 border border-white/10"
            >
              <Camera className="h-3 w-3 text-zinc-400 mx-1 shrink-0" aria-hidden="true" />
              {(
                [
                  { id: 'hero', label: 'Hero' },
                  { id: 'mask', label: 'Mask' },
                  { id: 'back', label: 'Back' },
                  { id: 'profile', label: 'Side' },
                ] as const
              ).map((cam) => {
                const active = cameraView === cam.id;
                return (
                  <button
                    key={cam.id}
                    type="button"
                    onClick={() => onCameraViewChange(cam.id)}
                    aria-pressed={active}
                    data-testid={`hollow-cam-${cam.id}`}
                    className={`rounded px-1.5 py-0.5 text-[11px] font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                      active ? 'bg-[#f6f3ea] text-zinc-950' : 'text-zinc-300 hover:text-white'
                    }`}
                  >
                    {cam.label}
                  </button>
                );
              })}
            </div>

            <button
              type="button"
              onClick={onToggleTurntable}
              aria-pressed={turntable}
              data-testid="hollow-toggle-turntable"
              className={`inline-flex items-center gap-1 rounded-md px-1.5 py-1 text-[11px] font-medium border transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                turntable
                  ? 'bg-[#c92a42] text-white border-[#e5485f]'
                  : 'bg-[#1b1f28] text-zinc-300 border-white/10 hover:text-white'
              }`}
            >
              <RotateCw className="h-3 w-3" aria-hidden="true" />
              <span>Spin</span>
            </button>

            <button
              type="button"
              onClick={onToggleBiteAnim}
              aria-pressed={biteAnim}
              data-testid="hollow-toggle-bite"
              title="Preview savage full-body bite lunge & death-roll chomp (B)"
              className={`inline-flex items-center gap-1 rounded-md px-1.5 py-1 text-[11px] font-medium border transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                biteAnim
                  ? 'bg-[#c92a42] text-white border-[#e5485f]'
                  : 'bg-[#1b1f28] text-zinc-300 border-white/10 hover:text-white'
              }`}
            >
              <Swords className="h-3 w-3" aria-hidden="true" />
              <span>Bite</span>
            </button>

            <button
              type="button"
              onClick={onToggleSlashAnim}
              aria-pressed={slashAnim}
              data-testid="hollow-toggle-slash"
              title="Preview 3-hit shonen berserker slash combo (A)"
              className={`inline-flex items-center gap-1 rounded-md px-1.5 py-1 text-[11px] font-medium border transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                slashAnim
                  ? 'bg-[#c92a42] text-white border-[#e5485f]'
                  : 'bg-[#1b1f28] text-zinc-300 border-white/10 hover:text-white'
              }`}
            >
              <Flame className="h-3 w-3" aria-hidden="true" />
              <span>Slash</span>
            </button>

            <button
              type="button"
              onClick={onToggleBodyAnim}
              aria-pressed={bodyAnim}
              data-testid="hollow-toggle-move"
              title="Preview aggressive predatory stalk, skitter & slither (M)"
              className={`inline-flex items-center gap-1 rounded-md px-1.5 py-1 text-[11px] font-medium border transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                bodyAnim
                  ? 'bg-[#c92a42] text-white border-[#e5485f]'
                  : 'bg-[#1b1f28] text-zinc-300 border-white/10 hover:text-white'
              }`}
            >
              <Footprints className="h-3 w-3" aria-hidden="true" />
              <span>Move</span>
            </button>

            <button
              type="button"
              onClick={onToggleReiatsu}
              aria-pressed={reiatsuEnabled}
              data-testid="hollow-toggle-reiatsu"
              title="Toggle real-time Reiatsu spiritual pressure overlay (R)"
              className={`inline-flex items-center gap-1 rounded-md px-1.5 py-1 text-[11px] font-medium border transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                reiatsuEnabled
                  ? 'bg-[#c92a42] text-white border-[#e5485f]'
                  : 'bg-[#1b1f28] text-zinc-300 border-white/10 hover:text-white'
              }`}
            >
              <Zap className="h-3 w-3" aria-hidden="true" />
              <span>Reiatsu</span>
            </button>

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
                    data-testid={`hollow-style-${s.id}`}
                    className={`inline-flex items-center gap-1 rounded px-1.5 py-0.5 text-[11px] font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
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
              onClick={onToggleOutlines}
              aria-pressed={outlinesEnabled}
              data-testid="hollow-toggle-outlines"
              className={`rounded-md px-1.5 py-1 text-[11px] font-medium border transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                outlinesEnabled
                  ? 'bg-[#232836] text-white border-white/20'
                  : 'bg-[#1b1f28] text-zinc-400 border-white/10 hover:text-zinc-200'
              }`}
            >
              Ink: {outlinesEnabled ? 'On' : 'Off'}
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

      {/* TAB 1: RANDOMIZER & 5-HOLLOW LINEUP */}
      {activeTab === 'randomize' && (
        <div className="pt-2 flex flex-col gap-1.5">
          {/* Row 1: Primary Randomize + Class + Single/Lineup + Quick Export (Strictly 1 scrollable row) */}
          <div className="flex items-center justify-between gap-2 overflow-x-auto no-scrollbar">
            <div className="flex items-center gap-1.5 shrink-0">
              <button
                type="button"
                onClick={viewMode === 'lineup' ? onRollLineup : onRandomizeSingle}
                data-testid="hollow-randomize-btn"
                className="inline-flex items-center gap-1.5 rounded-md bg-[#b82824] hover:bg-[#9f1f1c] px-3 py-1.5 text-[11px] font-semibold text-white transition-colors whitespace-nowrap shrink-0 cursor-pointer shadow-sm"
              >
                <Dices className="h-3.5 w-3.5" aria-hidden="true" />
                <span>{viewMode === 'lineup' ? 'Roll 5 Hollows' : 'Randomize (Space)'}</span>
              </button>

              {/* Quick 1-click Female / Male Physique Switch */}
              <button
                type="button"
                onClick={() =>
                  onPatchHollowDNA({
                    physique: activePhysique === 'female' ? 'male' : 'female',
                    bustScale: currentHollow.bustScale ?? 1.24,
                  })
                }
                data-testid="hollow-toggle-physique"
                title="Switch between Female Huntress (sculpted bust & hourglass waist) and Male Brute physique"
                className={`inline-flex items-center gap-1 rounded-md px-2 py-1 text-[11px] font-medium border transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  activePhysique === 'female'
                    ? 'bg-[#c92a42] text-white border-[#e5485f]'
                    : 'bg-[#1b1f28] text-zinc-200 border-white/10 hover:text-white'
                }`}
              >
                <span>{activePhysique === 'female' ? '♀ Female' : '♂ Male'}</span>
              </button>

              {/* Class Filter: Strictly Adjuchas & Huge Hollows (Zero Gillians) */}
              <div
                role="group"
                aria-label="Hollow class filter"
                className="inline-flex items-center gap-0.5 rounded-md bg-[#1b1f28] p-0.5 border border-white/10"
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
                    onClick={() => onClassFilterChange(c.id)}
                    aria-pressed={classFilter === c.id}
                    data-testid={`hollow-class-${c.id}`}
                    className={`rounded px-2 py-0.5 text-[11px] font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                      classFilter === c.id
                        ? 'bg-[#f6f3ea] text-zinc-950'
                        : 'text-zinc-300 hover:text-white'
                    }`}
                  >
                    {c.label}
                  </button>
                ))}
              </div>

              {/* View Mode: Single Hero vs 5-Hollow Lineup */}
              <div
                role="group"
                aria-label="Hollow showcase view mode"
                className="inline-flex items-center gap-0.5 rounded-md bg-[#1b1f28] p-0.5 border border-white/10"
              >
                <button
                  type="button"
                  onClick={() => onViewModeChange('single')}
                  aria-pressed={viewMode === 'single'}
                  data-testid="hollow-view-single"
                  className={`inline-flex items-center gap-1 rounded px-2 py-0.5 text-[11px] font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    viewMode === 'single'
                      ? 'bg-white text-zinc-950'
                      : 'text-zinc-300 hover:text-white'
                  }`}
                >
                  <User className="h-3 w-3" aria-hidden="true" />
                  <span>Single</span>
                </button>
                <button
                  type="button"
                  onClick={() => onViewModeChange('lineup')}
                  aria-pressed={viewMode === 'lineup'}
                  data-testid="hollow-view-lineup"
                  className={`inline-flex items-center gap-1 rounded px-2 py-0.5 text-[11px] font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    viewMode === 'lineup'
                      ? 'bg-white text-zinc-950'
                      : 'text-zinc-300 hover:text-white'
                  }`}
                >
                  <Users className="h-3 w-3" aria-hidden="true" />
                  <span>5-Lineup</span>
                </button>
              </div>
            </div>

            {/* Quiet Unboxed Inline Metadata + Quick Export .glb */}
            <div className="flex items-center gap-2 shrink-0">
              <div className="hidden md:flex items-center gap-1.5 text-[11px] text-zinc-300 tabular-nums whitespace-nowrap">
                <span className="font-semibold text-white">{currentHollow.name}</span>
                <span aria-hidden="true" className="text-zinc-500">·</span>
                <span className="hidden lg:inline">{labelFor(HOLLOW_ARCHETYPES, currentHollow.archetype)}</span>
                <span aria-hidden="true" className="hidden lg:inline text-zinc-500">·</span>
                <span className="font-mono text-zinc-400">{currentHollow.heightMeters.toFixed(1)}m</span>
                <span aria-hidden="true" className="text-zinc-500">·</span>
                <span
                  data-testid="hollow-reiatsu-status"
                  className="inline-flex items-center gap-1 font-medium text-zinc-200 whitespace-nowrap"
                  title={`Spiritual Pressure: ${reiatsuProfile.statusLabel} (${reiatsuProfile.pressurePercent}%)`}
                >
                  <span
                    aria-hidden="true"
                    className="inline-block h-1.5 w-1.5 rounded-sm shrink-0"
                    style={{
                      backgroundColor: reiatsuEnabled ? reiatsuProfile.accentCss : '#52525b',
                    }}
                  />
                  <span>
                    {reiatsuEnabled
                      ? `${reiatsuProfile.statusLabel} ${reiatsuProfile.pressurePercent}%`
                      : 'Reiatsu Off'}
                  </span>
                </span>
                <span aria-hidden="true" className="text-zinc-500">·</span>
                <span className="font-mono text-zinc-400" data-testid="hollow-active-seed">
                  {currentHollow.seed}
                </span>
              </div>
              {exportStatus && (
                <span
                  role="status"
                  className={`text-[11px] font-medium whitespace-nowrap ${
                    exportStatus.kind === 'error' ? 'text-red-400' : 'text-emerald-400'
                  }`}
                >
                  {exportStatus.text}
                </span>
              )}
              <button
                type="button"
                onClick={onExportCurrentGlb}
                disabled={exportingKey !== null}
                data-testid="hollow-quick-export-glb"
                className="inline-flex items-center gap-1 rounded-md bg-[#1f2430] hover:bg-[#2a3140] disabled:opacity-50 border border-white/15 px-2.5 py-1 text-[11px] font-semibold text-zinc-100 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                <Download className="h-3 w-3 text-[#e0524d]" aria-hidden="true" />
                <span>{exportingKey === 'hollowGlb' ? 'Exporting...' : 'Export .glb'}</span>
              </button>
            </div>
          </div>

          {/* Row 2: Single-line scrollable Lineup Selector Strip OR Curated Templates + Recent Rolls */}
          {viewMode === 'lineup' ? (
            <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar pt-0.5">
              {lineup.map((h, idx) => {
                const selected = idx === selectedLineupIndex;
                return (
                  <button
                    key={`${h.seed}-${idx}`}
                    type="button"
                    onClick={() => onSelectLineupIndex(idx)}
                    onDoubleClick={() => onInspectLineupHollow(idx)}
                    aria-pressed={selected}
                    data-testid={`hollow-lineup-slot-${idx}`}
                    className={`inline-flex items-center gap-1.5 rounded-md px-2 py-1 text-[11px] font-medium border transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                      selected
                        ? 'bg-[#f6f3ea] text-zinc-950 border-white'
                        : 'bg-[#1b1f28] text-zinc-200 border-white/10 hover:bg-[#262b36]'
                    }`}
                  >
                    <span className="font-semibold">
                      {idx + 1}. {h.name.split(' ')[0]} {h.physique === 'female' ? '♀' : '♂'}
                    </span>
                    <span className={`text-[10px] ${selected ? 'text-zinc-600' : 'text-zinc-400'}`}>
                      {h.hollowClass === 'adjuchas' ? 'Adj' : 'Huge'} · {h.heightMeters.toFixed(1)}m
                    </span>
                  </button>
                );
              })}
              <button
                type="button"
                onClick={() => onInspectLineupHollow(selectedLineupIndex)}
                className="rounded-md bg-[#232836] hover:bg-[#2e3547] border border-white/15 px-2 py-1 text-[11px] font-semibold text-zinc-100 whitespace-nowrap shrink-0 cursor-pointer"
              >
                Focus Selected
              </button>
            </div>
          ) : (
            <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar pt-0.5">
              <span className="text-[10px] font-medium text-zinc-400 shrink-0">Templates:</span>
              {HOLLOW_PRESETS.map((preset) => {
                const active = currentHollow.seed === preset.dna.seed;
                return (
                  <button
                    key={preset.id}
                    type="button"
                    onClick={() => onSelectHollowDNA(preset.dna)}
                    aria-pressed={active}
                    data-testid={`hollow-preset-${preset.id}`}
                    className={`rounded px-2 py-0.5 text-[11px] font-medium border transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                      active
                        ? 'bg-[#f6f3ea] text-zinc-950 border-white'
                        : 'bg-[#1b1f28] text-zinc-200 border-white/10 hover:bg-[#262b36]'
                    }`}
                  >
                    {preset.label}
                  </button>
                );
              })}

              {history.length > 1 && (
                <>
                  <span aria-hidden="true" className="text-zinc-600 px-0.5">|</span>
                  <span className="text-[10px] font-medium text-zinc-400 shrink-0">Recent:</span>
                  {history.slice(0, 4).map((item, idx) => (
                    <button
                      key={`${item.seed}-${idx}`}
                      type="button"
                      onClick={() => onSelectHollowDNA(item)}
                      className={`rounded px-1.5 py-0.5 font-mono text-[10px] border transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                        item.seed === currentHollow.seed
                          ? 'bg-zinc-200 text-zinc-950 border-white'
                          : 'bg-[#1b1f28] text-zinc-400 border-white/10 hover:text-white'
                      }`}
                    >
                      {item.seed}
                    </button>
                  ))}
                </>
              )}
            </div>
          )}
        </div>
      )}

      {/* TAB 2: CUSTOMIZE ANATOMY & LOCK TRAITS */}
      {activeTab === 'customize' && (
        <div className="pt-2 flex flex-col gap-1.5">
          <div className="flex items-center justify-between gap-2 overflow-x-auto no-scrollbar">
            <div className="flex items-center gap-1.5 shrink-0">
              <button
                type="button"
                onClick={onRandomizeSingle}
                data-testid="hollow-randomize-unlocked"
                className="inline-flex items-center gap-1 rounded-md bg-[#b82824] hover:bg-[#9f1f1c] px-2.5 py-1 text-[11px] font-semibold text-white transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                <Dices className="h-3 w-3" aria-hidden="true" />
                <span>Roll Unlocked</span>
              </button>
              {lockedCount > 0 && (
                <button
                  type="button"
                  onClick={onClearLocks}
                  className="rounded-md bg-[#1e222c] hover:bg-[#2a303e] border border-white/12 px-2 py-1 text-[11px] font-medium text-zinc-300 whitespace-nowrap shrink-0 cursor-pointer"
                >
                  Unlock ({lockedCount})
                </button>
              )}
            </div>

            {/* Compact Proportion Sliders */}
            <div className="flex items-center gap-2.5 text-[11px] shrink-0">
              <label className="inline-flex items-center gap-1 text-zinc-300 whitespace-nowrap">
                <span>Bust</span>
                <input
                  type="range"
                  min={0.7}
                  max={1.5}
                  step={0.04}
                  value={activeBustScale}
                  data-testid="hollow-bust-slider"
                  aria-label="Female bust size"
                  onChange={(e) =>
                    onPatchHollowDNA({
                      physique: 'female',
                      bustScale: Number(e.target.value),
                    })
                  }
                  className="w-12 accent-[#dc3c36] cursor-pointer h-1"
                />
                <span className="font-mono text-[10px] w-7 tabular-nums text-zinc-400">
                  {Math.round(activeBustScale * 100)}%
                </span>
              </label>

              <label className="inline-flex items-center gap-1 text-zinc-300 whitespace-nowrap">
                <span>Ht</span>
                <input
                  type="range"
                  min={2.8}
                  max={10.8}
                  step={0.1}
                  value={currentHollow.heightMeters}
                  onChange={(e) => onPatchHollowDNA({ heightMeters: Number(e.target.value) })}
                  className="w-14 accent-[#dc3c36] cursor-pointer h-1"
                />
                <span className="font-mono text-[10px] w-8 tabular-nums text-zinc-400">
                  {currentHollow.heightMeters.toFixed(1)}m
                </span>
              </label>

              <label className="inline-flex items-center gap-1 text-zinc-300 whitespace-nowrap">
                <span>Bulk</span>
                <input
                  type="range"
                  min={0.78}
                  max={1.34}
                  step={0.02}
                  value={currentHollow.bulk}
                  onChange={(e) => onPatchHollowDNA({ bulk: Number(e.target.value) })}
                  className="w-12 accent-[#dc3c36] cursor-pointer h-1"
                />
                <span className="font-mono text-[10px] w-7 tabular-nums text-zinc-400">
                  {Math.round(currentHollow.bulk * 100)}%
                </span>
              </label>

              <label className="inline-flex items-center gap-1 text-zinc-300 whitespace-nowrap">
                <span>Mask</span>
                <input
                  type="range"
                  min={0.85}
                  max={1.35}
                  step={0.02}
                  value={currentHollow.maskScale}
                  onChange={(e) => onPatchHollowDNA({ maskScale: Number(e.target.value) })}
                  className="w-12 accent-[#dc3c36] cursor-pointer h-1"
                />
                <span className="font-mono text-[10px] w-7 tabular-nums text-zinc-400">
                  {Math.round(currentHollow.maskScale * 100)}%
                </span>
              </label>

              <label className="inline-flex items-center gap-1 text-zinc-300 whitespace-nowrap">
                <span>Hunch</span>
                <input
                  type="range"
                  min={0}
                  max={0.55}
                  step={0.03}
                  value={currentHollow.hunch}
                  onChange={(e) => onPatchHollowDNA({ hunch: Number(e.target.value) })}
                  className="w-12 accent-[#dc3c36] cursor-pointer h-1"
                />
                <span className="font-mono text-[10px] w-7 tabular-nums text-zinc-400">
                  {Math.round(currentHollow.hunch * 100)}%
                </span>
              </label>

              <label className="inline-flex items-center gap-1 text-zinc-300 whitespace-nowrap">
                <span>Reach</span>
                <input
                  type="range"
                  min={0.85}
                  max={1.32}
                  step={0.02}
                  value={currentHollow.limbReach}
                  onChange={(e) => onPatchHollowDNA({ limbReach: Number(e.target.value) })}
                  className="w-12 accent-[#dc3c36] cursor-pointer h-1"
                />
                <span className="font-mono text-[10px] w-7 tabular-nums text-zinc-400">
                  {Math.round(currentHollow.limbReach * 100)}%
                </span>
              </label>

              <label className="inline-flex items-center gap-1 text-zinc-300 whitespace-nowrap">
                <span>Jaw</span>
                <input
                  type="range"
                  min={0}
                  max={1}
                  step={0.02}
                  value={jawOpen}
                  data-testid="hollow-jaw-slider"
                  aria-label="Jaw gape"
                  onChange={(e) => onJawOpenChange(Number(e.target.value))}
                  className="w-12 accent-[#dc3c36] cursor-pointer h-1"
                />
                <span className="font-mono text-[10px] w-7 tabular-nums text-zinc-400">
                  {Math.round(jawOpen * 100)}%
                </span>
              </label>

              <label className="inline-flex items-center gap-1 text-zinc-300 whitespace-nowrap">
                <span>Reiatsu</span>
                <input
                  type="range"
                  min={0}
                  max={1.5}
                  step={0.05}
                  value={reiatsuIntensity}
                  data-testid="hollow-reiatsu-slider"
                  aria-label="Reiatsu spiritual pressure intensity"
                  onChange={(e) => onReiatsuIntensityChange(Number(e.target.value))}
                  className="w-14 accent-[#dc3c36] cursor-pointer h-1"
                />
                <span className="font-mono text-[10px] w-8 tabular-nums text-zinc-400">
                  {Math.round(reiatsuIntensity * 100)}%
                </span>
              </label>
            </div>
          </div>

          <div className="grid grid-cols-3 sm:grid-cols-4 lg:grid-cols-7 gap-1.5 max-h-[82px] sm:max-h-[104px] overflow-y-auto pr-1">
            {renderTraitSelect('physique', 'Physique', HOLLOW_PHYSIQUES)}
            {renderTraitSelect('hollowClass', 'Class', [
              { id: 'adjuchas', label: 'Adjuchas' },
              { id: 'hugeHollow', label: 'Huge Hollow' },
            ])}
            {renderTraitSelect('archetype', 'Body Archetype', HOLLOW_ARCHETYPES)}
            {renderTraitSelect('maskStyle', 'Bone Mask', HOLLOW_MASK_STYLES)}
            {renderTraitSelect('hornStyle', 'Horns & Crest', HOLLOW_HORN_STYLES)}
            {renderTraitSelect('maskMarking', 'Mask Markings', HOLLOW_MASK_MARKINGS)}
            {renderTraitSelect('weaponLimb', 'Forearm Limbs', HOLLOW_WEAPON_LIMBS)}
            {renderTraitSelect('backFeature', 'Back Feature', HOLLOW_BACK_FEATURES)}
            {renderTraitSelect('tailStyle', 'Tail Style', HOLLOW_TAIL_STYLES)}
            {renderTraitSelect('holePosition', 'Hollow Hole', HOLLOW_HOLE_POSITIONS)}
            {renderTraitSelect('skinPalette', 'Skin Palette', HOLLOW_SKIN_PALETTES)}
            {renderTraitSelect('boneTone', 'Bone Tone', HOLLOW_BONE_TONES)}
            {renderTraitSelect('eyeColor', 'Eye Glow', HOLLOW_EYE_COLORS)}
          </div>
        </div>
      )}

      {/* TAB 3: GAME RANDOMIZER PACK EXPORT & SEED LOADER */}
      {activeTab === 'export' && (
        <div className="pt-2 flex flex-col gap-1.5">
          <div className="flex items-center justify-between gap-2 overflow-x-auto no-scrollbar">
            <div className="flex items-center gap-1.5 shrink-0">
              <button
                type="button"
                onClick={onExportCurrentGlb}
                disabled={exportingKey !== null}
                data-testid="hollow-export-single-glb"
                className="inline-flex items-center gap-1 rounded-md bg-[#f6f3ea] hover:bg-white disabled:opacity-50 text-zinc-950 px-2.5 py-1 text-[11px] font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                <Download className="h-3 w-3" aria-hidden="true" />
                <span>
                  {exportingKey === 'hollowGlb'
                    ? 'Exporting...'
                    : `Current (.glb · ${currentHollow.seed})`}
                </span>
              </button>

              <button
                type="button"
                onClick={onExportLineupZip}
                disabled={exportingKey !== null || lineup.length === 0}
                data-testid="hollow-export-lineup-zip"
                className="inline-flex items-center gap-1 rounded-md bg-[#232836] hover:bg-[#2f3649] disabled:opacity-50 border border-white/15 text-zinc-100 px-2.5 py-1 text-[11px] font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                <Users className="h-3 w-3 text-rose-400" aria-hidden="true" />
                <span>
                  {exportingKey === 'hollowLineup'
                    ? 'Packaging...'
                    : `${lineup.length}-Lineup (.zip)`}
                </span>
              </button>

              <button
                type="button"
                onClick={() => onExportPackZip(12)}
                disabled={exportingKey !== null}
                data-testid="hollow-export-pack-12"
                className="inline-flex items-center gap-1 rounded-md bg-[#b82824] hover:bg-[#9f1f1c] disabled:opacity-50 text-white px-2.5 py-1 text-[11px] font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                <Package className="h-3 w-3" aria-hidden="true" />
                <span>
                  {exportingKey === 'hollowPack12' ? 'Generating 12...' : '12 Unique (.zip)'}
                </span>
              </button>

              <button
                type="button"
                onClick={() => onExportPackZip(24)}
                disabled={exportingKey !== null}
                data-testid="hollow-export-pack-24"
                className="inline-flex items-center gap-1 rounded-md bg-[#4b3f8c] hover:bg-[#3f3478] disabled:opacity-50 text-white px-2.5 py-1 text-[11px] font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                <Package className="h-3 w-3" aria-hidden="true" />
                <span>
                  {exportingKey === 'hollowPack24' ? 'Generating 24...' : '24 Unique (.zip)'}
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

          <div className="flex items-center justify-between gap-2 border-t border-white/8 pt-1.5 overflow-x-auto no-scrollbar">
            <form onSubmit={handleSeedSubmit} className="flex items-center gap-1.5 shrink-0">
              <label htmlFor="hollow-seed-input" className="text-[11px] text-zinc-400 whitespace-nowrap">
                Seed / JSON:
              </label>
              <input
                id="hollow-seed-input"
                type="text"
                value={seedInput}
                onChange={(e) => setSeedInput(e.target.value)}
                placeholder="ADJ-92E7D1 or paste DNA JSON"
                className="w-48 sm:w-56 rounded bg-[#1b1f28] border border-white/12 px-2 py-0.5 text-[11px] font-mono text-zinc-100 placeholder:text-zinc-500 focus:outline-none focus:border-white/40"
              />
              <button
                type="submit"
                className="rounded bg-[#232836] hover:bg-[#2f3649] border border-white/15 px-2 py-0.5 text-[11px] font-semibold text-zinc-100 cursor-pointer whitespace-nowrap"
              >
                Load
              </button>
            </form>

            <div className="flex items-center gap-2 shrink-0">
              <span className="hidden lg:inline text-[10px] text-zinc-500 whitespace-nowrap">
                Space Roll · 1–4 Cam · R Reiatsu · T Spin · H Dock
              </span>
              <button
                type="button"
                onClick={handleCopyJson}
                data-testid="hollow-copy-dna"
                className="inline-flex items-center gap-1 rounded bg-[#1b1f28] hover:bg-[#262b36] border border-white/12 px-2 py-0.5 text-[11px] font-medium text-zinc-200 cursor-pointer whitespace-nowrap"
              >
                {copiedJson ? (
                  <>
                    <Check className="h-3 w-3 text-emerald-400" aria-hidden="true" />
                    <span>Copied</span>
                  </>
                ) : (
                  <>
                    <Copy className="h-3 w-3 text-zinc-400" aria-hidden="true" />
                    <span>Copy DNA</span>
                  </>
                )}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

