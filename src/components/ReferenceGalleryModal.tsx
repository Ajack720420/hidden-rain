import React, { useEffect, useState } from 'react';
import { Check, Copy, Image as ImageIcon, X } from 'lucide-react';
import {
  AMEGAKURE_REFERENCES,
  AmegakureReferenceImage,
  formatReferencesForPrompt,
} from '../world/amegakureReferences';

interface ReferenceGalleryModalProps {
  open: boolean;
  isDark: boolean;
  onClose: () => void;
}

export const ReferenceGalleryModal: React.FC<ReferenceGalleryModalProps> = ({
  open,
  isDark,
  onClose,
}) => {
  const [selectedRef, setSelectedRef] = useState<AmegakureReferenceImage>(AMEGAKURE_REFERENCES[0]);
  const [copiedId, setCopiedId] = useState<string | null>(null);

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

  if (!open) return null;

  const copyText = async (key: string, text: string) => {
    try {
      await navigator.clipboard.writeText(text);
    } catch {
      // Fallback textarea copy for restricted iframe clipboard contexts
      const ta = document.createElement('textarea');
      ta.value = text;
      ta.style.position = 'fixed';
      ta.style.opacity = '0';
      document.body.appendChild(ta);
      ta.select();
      try {
        document.execCommand('copy');
      } finally {
        document.body.removeChild(ta);
      }
    }
    setCopiedId(key);
    window.setTimeout(() => {
      setCopiedId((prev) => (prev === key ? null : prev));
    }, 1800);
  };

  const modalBgCls = isDark
    ? 'bg-slate-950 text-slate-100 border-slate-700/80'
    : 'bg-white text-slate-900 border-slate-200';
  const subSurfaceCls = isDark
    ? 'bg-slate-900 text-slate-200 border-slate-800'
    : 'bg-slate-100 text-slate-700 border-slate-200';
  const mutedTextCls = isDark ? 'text-slate-400' : 'text-slate-500';
  const primaryBtnCls = isDark
    ? 'bg-sky-400 text-slate-950 hover:bg-sky-300'
    : 'bg-slate-900 text-white hover:bg-slate-800';

  return (
    <div
      className="fixed inset-0 z-40 flex items-center justify-center bg-slate-950/75 p-4"
      role="presentation"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="reference-gallery-title"
        data-testid="reference-gallery-modal"
        className={`flex max-h-[88vh] w-full max-w-5xl flex-col overflow-hidden rounded-xl border shadow-2xl ${modalBgCls}`}
      >
        {/* Header */}
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-current/10 px-5 py-3.5">
          <div className="flex items-center gap-2.5">
            <ImageIcon className="h-4 w-4 text-sky-400 shrink-0" aria-hidden="true" />
            <div>
              <h2
                id="reference-gallery-title"
                className="text-base font-bold tracking-tight"
                style={{ fontFamily: "'Outfit', sans-serif" }}
              >
                Amegakure Reference Bank ({AMEGAKURE_REFERENCES.length} Saved)
              </h2>
              <p className={`text-xs ${mutedTextCls}`}>
                Saved locally in{' '}
                <code className="font-mono text-[11px]">/public/references/amegakure/</code> for
                prompt context in future turns.
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              data-testid="copy-all-refs-btn"
              onClick={() => copyText('all', formatReferencesForPrompt())}
              className={`flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold whitespace-nowrap transition-colors ${primaryBtnCls}`}
            >
              {copiedId === 'all' ? (
                <Check className="h-3.5 w-3.5" aria-hidden="true" />
              ) : (
                <Copy className="h-3.5 w-3.5" aria-hidden="true" />
              )}
              <span>
                {copiedId === 'all' ? 'Copied All 9 Paths!' : 'Copy All 9 Paths for Prompt'}
              </span>
            </button>
            <button
              type="button"
              onClick={onClose}
              aria-label="Close Reference Gallery"
              className={`rounded-lg border p-1.5 transition-colors ${subSurfaceCls}`}
            >
              <X className="h-4 w-4" aria-hidden="true" />
            </button>
          </div>
        </div>

        {/* 2-Column Content: 3x3 Thumbnail Grid + Selected Detail Inspector */}
        <div className="grid min-h-0 flex-1 grid-cols-1 lg:grid-cols-[1.2fr_1fr]">
          {/* Left: 9 Saved Reference Thumbnails */}
          <div className="overflow-y-auto border-b border-current/10 p-4 lg:border-b-0 lg:border-r">
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
              {AMEGAKURE_REFERENCES.map((ref) => {
                const selected = ref.id === selectedRef.id;
                return (
                  <button
                    key={ref.id}
                    type="button"
                    aria-pressed={selected}
                    data-testid={`ref-thumb-${ref.index}`}
                    onClick={() => setSelectedRef(ref)}
                    className={`group flex flex-col overflow-hidden rounded-lg border text-left transition-colors ${
                      selected
                        ? isDark
                          ? 'border-sky-400 bg-slate-900 ring-1 ring-sky-400/50'
                          : 'border-slate-900 bg-slate-50 ring-1 ring-slate-900/20'
                        : isDark
                          ? 'border-slate-800 bg-slate-900/60 hover:border-slate-600'
                          : 'border-slate-200 bg-slate-50/70 hover:border-slate-400'
                    }`}
                  >
                    <div className="relative aspect-video w-full overflow-hidden bg-slate-900">
                      <img
                        src={ref.publicPath}
                        alt={ref.title}
                        className="h-full w-full object-cover"
                      />
                      <span className="absolute left-1.5 top-1.5 rounded bg-slate-950/80 px-1.5 py-0.5 font-mono text-[10px] font-semibold text-slate-100">
                        #{ref.index}
                      </span>
                    </div>
                    <div className="p-2">
                      <div className="truncate text-xs font-semibold leading-snug">
                        {ref.title}
                      </div>
                      <div className={`mt-0.5 truncate text-[11px] ${mutedTextCls}`}>
                        {ref.sceneTag}
                      </div>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Right: Full Preview + Path Copy */}
          <div className="flex min-h-0 flex-col justify-between overflow-y-auto p-4">
            <div className="space-y-3">
              <div className="overflow-hidden rounded-lg border border-current/15 bg-slate-950">
                <img
                  src={selectedRef.publicPath}
                  alt={selectedRef.title}
                  className="aspect-video w-full object-contain"
                />
              </div>

              <div>
                <div className={`text-[11px] font-mono ${mutedTextCls}`}>
                  Ref #{selectedRef.index} · {selectedRef.sceneTag}
                </div>
                <h3 className="mt-0.5 text-sm font-bold leading-snug">{selectedRef.title}</h3>
                <p className={`mt-1 text-xs leading-relaxed ${mutedTextCls}`}>
                  {selectedRef.description}
                </p>
              </div>

              <div className="space-y-1">
                <div className="text-xs font-semibold">Architectural Cues</div>
                <ul className={`space-y-0.5 text-xs ${mutedTextCls}`}>
                  {selectedRef.architecturalCues.map((cue) => (
                    <li key={cue}>— {cue}</li>
                  ))}
                </ul>
              </div>
            </div>

            <div className="mt-4 space-y-2 border-t border-current/10 pt-3">
              <div className={`text-[11px] font-medium ${mutedTextCls}`}>
                Saved Workspace File Path
              </div>
              <div className="flex items-center gap-2">
                <code
                  className={`flex-1 truncate rounded-md border px-2.5 py-1.5 font-mono text-[11px] ${subSurfaceCls}`}
                >
                  {selectedRef.workspacePath}
                </code>
                <button
                  type="button"
                  onClick={() => copyText(selectedRef.id, selectedRef.workspacePath)}
                  className={`flex items-center gap-1 rounded-md border px-2.5 py-1.5 text-xs font-semibold whitespace-nowrap ${subSurfaceCls}`}
                >
                  {copiedId === selectedRef.id ? (
                    <Check className="h-3.5 w-3.5 text-emerald-500" aria-hidden="true" />
                  ) : (
                    <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                  )}
                  <span>{copiedId === selectedRef.id ? 'Copied' : 'Copy Path'}</span>
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
