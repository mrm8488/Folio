import React, { useEffect, useState } from 'react';
import { Check, Pause, Play, RotateCcw, Send } from 'lucide-react';
import type { NotebookSpread } from '../types/folio';

interface TabletopTopHalfProps {
  spread: NotebookSpread;
  secondsLeft: number;
  timerRunning: boolean;
  onTogglePriority: (id: string) => void;
}

export const TabletopTopHalf: React.FC<TabletopTopHalfProps> = ({
  spread,
  secondsLeft,
  timerRunning,
  onTogglePriority,
}) => {
  const [clockText, setClockText] = useState(() =>
    new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
  );

  useEffect(() => {
    const id = window.setInterval(() => {
      setClockText(
        new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
      );
    }, 15000);
    return () => window.clearInterval(id);
  }, []);

  const mins = Math.floor(secondsLeft / 60)
    .toString()
    .padStart(2, '0');
  const secs = (secondsLeft % 60).toString().padStart(2, '0');
  const doneCount = spread.priorities.filter((p) => p.done).length;

  return (
    <div className="h-full bg-[#161618] text-zinc-100 px-7 py-5 flex flex-col justify-between">
      <div className="flex items-start justify-between gap-4">
        <div>
          <p className="text-xs text-zinc-400">
            {spread.dateLabel} · Spread {String(spread.leftPageNumber).padStart(2, '0')}–
            {String(spread.rightPageNumber).padStart(2, '0')}
          </p>
          <h2 className="font-serif text-xl font-normal text-white mt-0.5">
            {spread.title}
          </h2>
        </div>

        <div className="text-right">
          <div className="font-mono text-2xl tabular-nums text-white tracking-tight">
            {timerRunning ? `${mins}:${secs}` : clockText}
          </div>
          <p className="text-[11px] text-zinc-400">
            {timerRunning ? 'Focus session active' : 'Desk tent clock'}
          </p>
        </div>
      </div>

      {/* Top 3 Commitments on the Angled Tent Display */}
      <div className="mt-4 pt-3 border-t border-zinc-800 space-y-2">
        <div className="flex items-center justify-between text-xs text-zinc-400">
          <span>Top commitments</span>
          <span className="font-mono tabular-nums">
            {doneCount}/{spread.priorities.length}
          </span>
        </div>
        <ul className="space-y-1.5">
          {spread.priorities.slice(0, 3).map((item) => (
            <li key={item.id}>
              <button
                type="button"
                onClick={() => onTogglePriority(item.id)}
                className="w-full flex items-center gap-2.5 text-left py-1 rounded hover:bg-white/5 transition-colors"
              >
                <span
                  className={`w-4 h-4 rounded-sm border flex items-center justify-center shrink-0 ${
                    item.done
                      ? 'bg-[#C83E2B] border-[#C83E2B] text-white'
                      : 'border-zinc-500'
                  }`}
                >
                  {item.done && <Check className="w-3 h-3 stroke-[2.5]" />}
                </span>
                <span
                  className={`text-[13.5px] truncate ${
                    item.done ? 'line-through text-zinc-500' : 'text-zinc-100'
                  }`}
                >
                  {item.text}
                </span>
              </button>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
};

interface TabletopBottomHalfProps {
  secondsLeft: number;
  timerRunning: boolean;
  onToggleTimer: () => void;
  onResetTimer: (minutes: number) => void;
  onCaptureSlip: (text: string) => void;
  onAppendToSpread: (text: string) => void;
}

export const TabletopBottomHalf: React.FC<TabletopBottomHalfProps> = ({
  secondsLeft,
  timerRunning,
  onToggleTimer,
  onResetTimer,
  onCaptureSlip,
  onAppendToSpread,
}) => {
  const [scratch, setScratch] = useState('');
  const [feedback, setFeedback] = useState<string | null>(null);

  const mins = Math.floor(secondsLeft / 60)
    .toString()
    .padStart(2, '0');
  const secs = (secondsLeft % 60).toString().padStart(2, '0');

  const flash = (msg: string) => {
    setFeedback(msg);
    window.setTimeout(() => setFeedback(null), 2000);
  };

  const handleDropSlip = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = scratch.trim();
    if (!trimmed) return;
    onCaptureSlip(trimmed);
    setScratch('');
    flash('Tucked into Pocket Slips');
  };

  const handleAppendDirect = () => {
    const trimmed = scratch.trim();
    if (!trimmed) return;
    onAppendToSpread(trimmed);
    setScratch('');
    flash('Appended to right page');
  };

  return (
    <div className="h-full paper-dots px-7 py-5 flex flex-col justify-between gap-4">
      {/* Tactile Focus Controls Row */}
      <div className="flex flex-wrap items-center justify-between gap-3 pb-3 border-b border-zinc-200/80">
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={onToggleTimer}
            className="min-h-[40px] px-4 py-2 rounded-lg bg-zinc-900 text-white text-xs font-medium flex items-center gap-2 hover:bg-zinc-800 transition-colors"
          >
            {timerRunning ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
            <span>{timerRunning ? 'Pause Focus' : 'Start Focus'}</span>
            <span className="font-mono tabular-nums text-zinc-300">{mins}:{secs}</span>
          </button>

          <button
            type="button"
            onClick={() => onResetTimer(25)}
            aria-label="Reset timer"
            className="min-h-[40px] min-w-[40px] rounded-lg border border-zinc-300 bg-white text-zinc-700 hover:text-zinc-900 flex items-center justify-center transition-colors"
          >
            <RotateCcw className="w-3.5 h-3.5" />
          </button>
        </div>

        <div className="flex items-center gap-1 bg-zinc-200/70 p-1 rounded-lg">
          {[15, 25, 45].map((preset) => (
            <button
              key={preset}
              type="button"
              onClick={() => onResetTimer(preset)}
              className="px-2.5 py-1 text-xs font-mono tabular-nums text-zinc-700 hover:bg-white hover:text-zinc-900 rounded transition-colors"
            >
              {preset}m
            </button>
          ))}
        </div>
      </div>

      {/* Quick Tabletop Scratchpad */}
      <form onSubmit={handleDropSlip} className="flex-1 flex flex-col justify-between gap-3">
        <textarea
          value={scratch}
          onChange={(e) => setScratch(e.target.value)}
          placeholder="Desk scratchpad — jot a passing thought without breaking laptop flow..."
          className="flex-1 min-h-[100px] w-full resize-none bg-transparent text-[14px] leading-relaxed text-zinc-800 placeholder:text-zinc-400 focus:outline-none"
        />

        <div className="flex items-center justify-between gap-2">
          <span className="text-xs text-zinc-500">
            {feedback ?? 'Flat deck · Ready to capture'}
          </span>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={handleAppendDirect}
              disabled={!scratch.trim()}
              className="px-3 py-2 rounded-lg border border-zinc-300 bg-white text-xs font-medium text-zinc-800 hover:bg-zinc-50 disabled:opacity-40 transition-colors"
            >
              Add to Spread
            </button>
            <button
              type="submit"
              disabled={!scratch.trim()}
              className="px-3.5 py-2 rounded-lg bg-[#C83E2B] text-white text-xs font-medium flex items-center gap-1.5 hover:bg-[#B23524] disabled:opacity-40 transition-colors"
            >
              <Send className="w-3.5 h-3.5" />
              <span>Save Slip</span>
            </button>
          </div>
        </div>
      </form>
    </div>
  );
};
