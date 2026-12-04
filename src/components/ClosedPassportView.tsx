import React, { useState } from 'react';
import { BookOpen, Check, Plus } from 'lucide-react';
import type { NotebookSpread, PocketSlip } from '../types/folio';

interface ClosedPassportViewProps {
  spread: NotebookSpread;
  pocketSlips: PocketSlip[];
  onTogglePriority: (id: string) => void;
  onCaptureSlip: (text: string) => void;
  onUnfoldToBook: () => void;
}

export const ClosedPassportView: React.FC<ClosedPassportViewProps> = ({
  spread,
  pocketSlips,
  onTogglePriority,
  onCaptureSlip,
  onUnfoldToBook,
}) => {
  const [note, setNote] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = note.trim();
    if (!trimmed) return;
    onCaptureSlip(trimmed);
    setNote('');
  };

  return (
    <div className="h-full paper-dots flex flex-col justify-between px-5 pt-5 pb-4">
      {/* Top 30%: Quiet Glance Context */}
      <div>
        <div className="flex items-baseline justify-between">
          <span className="text-xs text-zinc-500">{spread.dateLabel}</span>
          <span className="text-xs font-mono tabular-nums text-zinc-500">
            p.{String(spread.leftPageNumber).padStart(2, '0')}–
            {String(spread.rightPageNumber).padStart(2, '0')}
          </span>
        </div>
        <h2 className="font-serif text-xl font-normal text-zinc-900 mt-1">
          {spread.title}
        </h2>
      </div>

      {/* Middle Stretch Zone: Compact Priority Check + Tucked Slips Count */}
      <div className="my-4 flex-1 overflow-y-auto folio-scroll space-y-4">
        <div className="space-y-1.5">
          {spread.priorities.slice(0, 3).map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => onTogglePriority(item.id)}
              className="w-full min-h-[44px] flex items-center gap-3 px-3 py-2 rounded-xl bg-white/90 border border-zinc-200/80 text-left hover:border-zinc-400 transition-colors"
            >
              <span
                className={`w-4 h-4 rounded-sm border flex items-center justify-center shrink-0 ${
                  item.done
                    ? 'bg-[#C83E2B] border-[#C83E2B] text-white'
                    : 'border-zinc-400 bg-white'
                }`}
              >
                {item.done && <Check className="w-3 h-3 stroke-[2.5]" />}
              </span>
              <span
                className={`text-sm leading-snug ${
                  item.done ? 'line-through text-zinc-400' : 'text-zinc-800'
                }`}
              >
                {item.text}
              </span>
            </button>
          ))}
        </div>

        {pocketSlips.length > 0 && (
          <div className="pt-2 border-t border-zinc-200/80">
            <p className="text-xs text-zinc-500 mb-2">
              Tucked for next unfold ({pocketSlips.length})
            </p>
            <div className="space-y-1.5">
              {pocketSlips.slice(0, 2).map((slip) => (
                <div
                  key={slip.id}
                  className="text-xs text-zinc-700 bg-zinc-100/80 px-3 py-2 rounded-lg line-clamp-2"
                >
                  {slip.text}
                </div>
              ))}
            </div>
          </div>
        )}
      </div>

      {/* Bottom 40% Thumb Zone: One-Handed Index Card Capture & Unfold Trigger */}
      <div className="space-y-2.5 pt-3 border-t border-zinc-200/80">
        <form onSubmit={handleSubmit} className="flex items-center gap-2">
          <input
            type="text"
            value={note}
            onChange={(e) => setNote(e.target.value)}
            placeholder="Quick index card thought..."
            className="flex-1 min-h-[44px] px-3.5 rounded-xl bg-white border border-zinc-300 text-sm text-zinc-900 placeholder:text-zinc-400 focus:border-zinc-900 focus:outline-none"
          />
          <button
            type="submit"
            disabled={!note.trim()}
            aria-label="Tuck pocket slip"
            className="min-h-[44px] min-w-[44px] rounded-xl bg-[#C83E2B] text-white flex items-center justify-center hover:bg-[#B23524] disabled:opacity-40 transition-colors shrink-0"
          >
            <Plus className="w-5 h-5" />
          </button>
        </form>

        <button
          type="button"
          onClick={onUnfoldToBook}
          className="w-full min-h-[44px] rounded-xl bg-zinc-900 text-white text-xs font-medium flex items-center justify-center gap-2 hover:bg-zinc-800 transition-colors"
        >
          <BookOpen className="w-4 h-4" />
          <span>Unfold to 7.6&quot; Two-Page Spread</span>
        </button>
      </div>
    </div>
  );
};
