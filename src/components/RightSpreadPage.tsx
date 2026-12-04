import React, { useState } from 'react';
import { ArrowDownLeft, Bookmark, Inbox, PenTool, Type } from 'lucide-react';
import type { NotebookSpread, PocketSlip, RightMode } from '../types/folio';
import { InkCanvas } from './InkCanvas';

interface RightSpreadPageProps {
  spread: NotebookSpread;
  pocketSlips: PocketSlip[];
  onUpdateSpread: (patch: Partial<NotebookSpread>) => void;
  onPullSlipIntoSpread: (slipId: string) => void;
}

export const RightSpreadPage: React.FC<RightSpreadPageProps> = ({
  spread,
  pocketSlips,
  onUpdateSpread,
  onPullSlipIntoSpread,
}) => {
  const [mode, setMode] = useState<RightMode>('write');
  const [showSlips, setShowSlips] = useState(false);

  const rulingClass = `paper-${spread.ruling}`;
  const wordCount = spread.rightBody
    .trim()
    .split(/\s+/)
    .filter(Boolean).length;

  return (
    <div className={`${rulingClass} h-full flex relative`}>
      {/* Main Right Page Content */}
      <div className="flex-1 min-w-0 flex flex-col pl-7 pr-4 pt-5 pb-4">
        {/* Quiet Header */}
        <div className="flex items-center justify-between gap-2 pb-3 border-b border-zinc-200/80">
          <span className="text-xs text-zinc-500">
            {mode === 'write' ? `${wordCount} words` : 'Freehand ink layer'}
          </span>
          <span className="font-mono text-xs tabular-nums text-zinc-500">
            {String(spread.rightPageNumber).padStart(2, '0')}
          </span>
        </div>

        {/* Tucked Pocket Slips Drawer (when user captured on 5.4" outer screen) */}
        {showSlips && (
          <div className="mt-3 p-3 rounded-lg bg-zinc-100/90 border border-zinc-200 space-y-2">
            <div className="flex items-center justify-between">
              <span className="text-xs font-medium text-zinc-800">
                Pocket Slips ({pocketSlips.length})
              </span>
              <button
                type="button"
                onClick={() => setShowSlips(false)}
                className="text-xs text-zinc-500 hover:text-zinc-900"
              >
                Close
              </button>
            </div>
            {pocketSlips.length === 0 ? (
              <p className="text-xs text-zinc-500">
                No tucked notes yet. Fold to 5.4&quot; Closed or Tabletop mode to capture quick slips.
              </p>
            ) : (
              <ul className="space-y-1.5 max-h-36 overflow-y-auto folio-scroll">
                {pocketSlips.map((slip) => (
                  <li
                    key={slip.id}
                    className="flex items-start justify-between gap-2 bg-white px-2.5 py-2 rounded border border-zinc-200/80 text-xs"
                  >
                    <div className="min-w-0">
                      <p className="text-zinc-800 leading-snug">{slip.text}</p>
                      <span className="text-[11px] text-zinc-400 font-mono">
                        {slip.createdAt} · {slip.source === 'outer-5.4' ? 'Outer 5.4"' : 'Tabletop'}
                      </span>
                    </div>
                    <button
                      type="button"
                      onClick={() => onPullSlipIntoSpread(slip.id)}
                      className="shrink-0 flex items-center gap-1 px-2 py-1 rounded bg-zinc-900 text-white text-[11px] font-medium hover:bg-zinc-800 transition-colors"
                    >
                      <ArrowDownLeft className="w-3 h-3" />
                      <span>Paste</span>
                    </button>
                  </li>
                ))}
              </ul>
            )}
          </div>
        )}

        {/* Body: Writing OR Freehand Ink */}
        <div className="flex-1 overflow-y-auto folio-scroll pt-4 flex flex-col">
          {mode === 'write' ? (
            <>
              <input
                type="text"
                value={spread.rightHeading}
                onChange={(e) => onUpdateSpread({ rightHeading: e.target.value })}
                placeholder="Page heading..."
                className="w-full bg-transparent font-serif text-xl font-normal text-zinc-900 placeholder:text-zinc-400 focus:outline-none mb-3"
              />

              <textarea
                value={spread.rightBody}
                onChange={(e) => onUpdateSpread({ rightBody: e.target.value })}
                placeholder="Write freely across the spread..."
                className="flex-1 min-h-[290px] w-full resize-none bg-transparent text-[14px] leading-[1.75] text-zinc-800 placeholder:text-zinc-400 focus:outline-none"
              />

              {/* Subtle Pull Quote Footnote */}
              <div className="mt-4 pt-3 border-t border-zinc-200/80">
                <input
                  type="text"
                  value={spread.pullQuote}
                  onChange={(e) => onUpdateSpread({ pullQuote: e.target.value })}
                  placeholder="Closing line or pull quote..."
                  className="w-full bg-transparent font-serif italic text-[13px] text-zinc-600 placeholder:text-zinc-400 focus:outline-none focus:text-zinc-900"
                />
              </div>
            </>
          ) : (
            <InkCanvas
              initialDataUrl={spread.sketchDataUrl}
              onChange={(sketchDataUrl) => onUpdateSpread({ sketchDataUrl })}
            />
          )}
        </div>
      </div>

      {/* iOS 27.1 Vertical Trailing Edge Toolbar (native Duo convention) */}
      <div
        aria-label="Page tools"
        className="w-11 shrink-0 border-l border-zinc-200/80 bg-[#F8F8F6]/90 flex flex-col items-center py-4 gap-2"
      >
        <button
          type="button"
          onClick={() => setMode('write')}
          aria-label="Write mode"
          title="Write mode"
          className={`w-8 h-8 rounded-md flex items-center justify-center transition-colors ${
            mode === 'write'
              ? 'bg-zinc-900 text-white'
              : 'text-zinc-500 hover:text-zinc-900 hover:bg-zinc-200/70'
          }`}
        >
          <Type className="w-4 h-4" />
        </button>

        <button
          type="button"
          onClick={() => setMode('sketch')}
          aria-label="Sketch mode"
          title="Sketch ink layer"
          className={`w-8 h-8 rounded-md flex items-center justify-center transition-colors ${
            mode === 'sketch'
              ? 'bg-zinc-900 text-white'
              : 'text-zinc-500 hover:text-zinc-900 hover:bg-zinc-200/70'
          }`}
        >
          <PenTool className="w-4 h-4" />
        </button>

        <span className="w-5 h-px bg-zinc-200 my-1" aria-hidden="true" />

        <button
          type="button"
          onClick={() => onUpdateSpread({ bookmarked: !spread.bookmarked })}
          aria-label="Toggle ribbon bookmark"
          title="Toggle ribbon bookmark"
          className={`w-8 h-8 rounded-md flex items-center justify-center transition-colors ${
            spread.bookmarked
              ? 'text-[#C83E2B] bg-[#C83E2B]/10'
              : 'text-zinc-500 hover:text-zinc-900 hover:bg-zinc-200/70'
          }`}
        >
          <Bookmark
            className="w-4 h-4"
            fill={spread.bookmarked ? 'currentColor' : 'none'}
          />
        </button>

        <button
          type="button"
          onClick={() => setShowSlips((v) => !v)}
          aria-label="Pocket slips inbox"
          title="Pocket slips captured while folded"
          className={`relative w-8 h-8 rounded-md flex items-center justify-center transition-colors ${
            showSlips
              ? 'bg-zinc-900 text-white'
              : 'text-zinc-500 hover:text-zinc-900 hover:bg-zinc-200/70'
          }`}
        >
          <Inbox className="w-4 h-4" />
          {pocketSlips.length > 0 && (
            <span className="absolute -top-1 -right-1 min-w-[16px] h-4 px-1 rounded-full bg-[#C83E2B] text-white text-[10px] font-mono tabular-nums flex items-center justify-center">
              {pocketSlips.length}
            </span>
          )}
        </button>
      </div>
    </div>
  );
};
