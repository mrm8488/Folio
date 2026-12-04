import React, { useRef, useState } from 'react';
import { Check, ImagePlus, Plus, Trash2 } from 'lucide-react';
import type { LeftModuleType, NotebookSpread } from '../types/folio';

interface LeftSpreadPageProps {
  spread: NotebookSpread;
  onUpdateSpread: (patch: Partial<NotebookSpread>) => void;
}

const DAY_LABELS = ['M', 'T', 'W', 'T', 'F', 'S', 'S'];

const MODULE_OPTIONS: { id: LeftModuleType; label: string }[] = [
  { id: 'daily', label: 'Daily' },
  { id: 'habits', label: 'Rituals' },
  { id: 'moodboard', label: 'Pins' },
  { id: 'notes', label: 'Notes' },
];

export const LeftSpreadPage: React.FC<LeftSpreadPageProps> = ({ spread, onUpdateSpread }) => {
  const [newPriority, setNewPriority] = useState('');
  const [newBlockTime, setNewBlockTime] = useState('16:00');
  const [newBlockLabel, setNewBlockLabel] = useState('');
  const [newHabitName, setNewHabitName] = useState('');
  const [failedImages, setFailedImages] = useState<Record<string, boolean>>({});
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const rulingClass = `paper-${spread.ruling}`;
  const completedCount = spread.priorities.filter((p) => p.done).length;

  const togglePriority = (id: string) => {
    onUpdateSpread({
      priorities: spread.priorities.map((p) => (p.id === id ? { ...p, done: !p.done } : p)),
    });
  };

  const addPriority = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = newPriority.trim();
    if (!trimmed) return;
    onUpdateSpread({
      priorities: [
        ...spread.priorities,
        { id: `p-${Date.now()}`, text: trimmed, done: false },
      ],
    });
    setNewPriority('');
  };

  const removePriority = (id: string) => {
    onUpdateSpread({
      priorities: spread.priorities.filter((p) => p.id !== id),
    });
  };

  const addScheduleBlock = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = newBlockLabel.trim();
    if (!trimmed) return;
    onUpdateSpread({
      schedule: [
        ...spread.schedule,
        { id: `s-${Date.now()}`, time: newBlockTime || '12:00', label: trimmed },
      ],
    });
    setNewBlockLabel('');
  };

  const removeScheduleBlock = (id: string) => {
    onUpdateSpread({
      schedule: spread.schedule.filter((s) => s.id !== id),
    });
  };

  const toggleHabitDay = (habitId: string, dayIndex: number) => {
    onUpdateSpread({
      habits: spread.habits.map((h) => {
        if (h.id !== habitId) return h;
        const nextDays = [...h.days];
        nextDays[dayIndex] = !nextDays[dayIndex];
        return { ...h, days: nextDays };
      }),
    });
  };

  const addHabit = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = newHabitName.trim();
    if (!trimmed) return;
    onUpdateSpread({
      habits: [
        ...spread.habits,
        { id: `h-${Date.now()}`, name: trimmed, days: [false, false, false, false, false, false, false] },
      ],
    });
    setNewHabitName('');
  };

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        onUpdateSpread({
          moodboardPins: [
            {
              id: `pin-${Date.now()}`,
              imageUrl: reader.result,
              caption: file.name.replace(/\.[^/.]+$/, ''),
              location: 'Uploaded',
            },
            ...spread.moodboardPins,
          ],
        });
      }
    };
    reader.readAsDataURL(file);
    e.target.value = '';
  };

  const updatePinCaption = (id: string, caption: string) => {
    onUpdateSpread({
      moodboardPins: spread.moodboardPins.map((pin) =>
        pin.id === id ? { ...pin, caption } : pin
      ),
    });
  };

  const removePin = (id: string) => {
    onUpdateSpread({
      moodboardPins: spread.moodboardPins.filter((pin) => pin.id !== id),
    });
  };

  return (
    <div className={`${rulingClass} h-full flex flex-col px-6 pt-5 pb-4 pr-7`}>
      {/* Quiet Page Header */}
      <div className="flex items-center justify-between gap-2 pb-3 border-b border-zinc-200/80">
        <div className="flex items-center gap-2 text-xs text-zinc-500 font-mono tabular-nums">
          <span>{String(spread.leftPageNumber).padStart(2, '0')}</span>
          <span aria-hidden="true">·</span>
          <span className="font-sans text-zinc-600 truncate max-w-[140px]">{spread.dateLabel}</span>
        </div>

        {/* Left Page Module Segmented Control */}
        <div className="flex items-center gap-0.5 bg-zinc-200/60 p-0.5 rounded-md">
          {MODULE_OPTIONS.map((opt) => (
            <button
              key={opt.id}
              type="button"
              onClick={() => onUpdateSpread({ leftModule: opt.id })}
              className={`px-2 py-1 text-[11px] font-medium rounded transition-colors whitespace-nowrap shrink-0 ${
                spread.leftModule === opt.id
                  ? 'bg-white text-zinc-900 shadow-xs'
                  : 'text-zinc-600 hover:text-zinc-900'
              }`}
            >
              {opt.label}
            </button>
          ))}
        </div>
      </div>

      {/* Scrollable Page Body */}
      <div className="flex-1 overflow-y-auto folio-scroll pt-4 space-y-5">
        {spread.leftModule === 'daily' && (
          <>
            <div>
              <div className="flex items-baseline justify-between mb-2.5">
                <h2 className="font-serif text-lg font-normal text-zinc-900">
                  Today&apos;s Focus
                </h2>
                <span className="text-xs font-mono tabular-nums text-zinc-500">
                  {completedCount}/{spread.priorities.length} done
                </span>
              </div>

              <ul className="space-y-2">
                {spread.priorities.map((task) => (
                  <li
                    key={task.id}
                    className="group flex items-start gap-2.5 py-1 border-b border-zinc-200/60 last:border-b-0"
                  >
                    <button
                      type="button"
                      onClick={() => togglePriority(task.id)}
                      aria-label={task.done ? 'Mark incomplete' : 'Mark complete'}
                      className={`mt-0.5 w-4 h-4 rounded-sm border flex items-center justify-center shrink-0 transition-colors ${
                        task.done
                          ? 'bg-[#C83E2B] border-[#C83E2B] text-white'
                          : 'border-zinc-400 bg-white/80 hover:border-zinc-900'
                      }`}
                    >
                      {task.done && <Check className="w-3 h-3 stroke-[2.5]" />}
                    </button>
                    <span
                      className={`flex-1 text-[13.5px] leading-snug ${
                        task.done ? 'line-through text-zinc-400' : 'text-zinc-800'
                      }`}
                    >
                      {task.text}
                    </span>
                    <button
                      type="button"
                      onClick={() => removePriority(task.id)}
                      aria-label="Delete task"
                      className="opacity-0 group-hover:opacity-100 text-zinc-400 hover:text-[#C83E2B] p-0.5 transition-opacity"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </li>
                ))}
              </ul>

              <form onSubmit={addPriority} className="mt-2.5 flex items-center gap-2">
                <input
                  type="text"
                  value={newPriority}
                  onChange={(e) => setNewPriority(e.target.value)}
                  placeholder="Add commitment..."
                  className="flex-1 bg-transparent text-xs text-zinc-800 placeholder:text-zinc-400 border-b border-zinc-200 focus:border-zinc-900 focus:outline-none py-1.5"
                />
                <button
                  type="submit"
                  aria-label="Add priority"
                  className="p-1.5 text-zinc-500 hover:text-zinc-900 transition-colors"
                >
                  <Plus className="w-3.5 h-3.5" />
                </button>
              </form>
            </div>

            <div className="pt-2 border-t border-zinc-200/80">
              <h3 className="font-serif text-base font-normal text-zinc-900 mb-2.5">
                Day Rhythm
              </h3>
              <ul className="space-y-2">
                {spread.schedule.map((block) => (
                  <li
                    key={block.id}
                    className="group flex items-baseline gap-3 text-[13px] py-0.5"
                  >
                    <span className="font-mono text-xs tabular-nums text-zinc-500 shrink-0 w-11">
                      {block.time}
                    </span>
                    <span className="flex-1 text-zinc-800">{block.label}</span>
                    <button
                      type="button"
                      onClick={() => removeScheduleBlock(block.id)}
                      aria-label="Remove time block"
                      className="opacity-0 group-hover:opacity-100 text-zinc-400 hover:text-[#C83E2B] transition-opacity"
                    >
                      <Trash2 className="w-3 h-3" />
                    </button>
                  </li>
                ))}
              </ul>

              <form onSubmit={addScheduleBlock} className="mt-2.5 flex items-center gap-2">
                <input
                  type="text"
                  value={newBlockTime}
                  onChange={(e) => setNewBlockTime(e.target.value)}
                  aria-label="Time"
                  className="w-12 font-mono text-xs tabular-nums bg-transparent border-b border-zinc-200 focus:border-zinc-900 focus:outline-none py-1.5 text-zinc-700"
                />
                <input
                  type="text"
                  value={newBlockLabel}
                  onChange={(e) => setNewBlockLabel(e.target.value)}
                  placeholder="Schedule block..."
                  className="flex-1 bg-transparent text-xs text-zinc-800 placeholder:text-zinc-400 border-b border-zinc-200 focus:border-zinc-900 focus:outline-none py-1.5"
                />
                <button
                  type="submit"
                  aria-label="Add schedule block"
                  className="p-1.5 text-zinc-500 hover:text-zinc-900 transition-colors"
                >
                  <Plus className="w-3.5 h-3.5" />
                </button>
              </form>
            </div>
          </>
        )}

        {spread.leftModule === 'habits' && (
          <div>
            <div className="flex items-baseline justify-between mb-3">
              <h2 className="font-serif text-lg font-normal text-zinc-900">Weekly Rituals</h2>
              <span className="text-xs font-mono tabular-nums text-zinc-500">
                {spread.habits.reduce((acc, h) => acc + h.days.filter(Boolean).length, 0)}/
                {spread.habits.length * 7} marks
              </span>
            </div>

            <div className="grid grid-cols-[1fr_repeat(7,22px)] items-center gap-1 pb-2 border-b border-zinc-200/80 text-[11px] font-mono text-zinc-400">
              <span>Habit</span>
              {DAY_LABELS.map((d, idx) => (
                <span key={idx} className="text-center">
                  {d}
                </span>
              ))}
            </div>

            <div className="divide-y divide-zinc-200/60">
              {spread.habits.map((habit) => (
                <div
                  key={habit.id}
                  className="grid grid-cols-[1fr_repeat(7,22px)] items-center gap-1 py-2.5"
                >
                  <span className="text-[13px] text-zinc-800 truncate pr-2">{habit.name}</span>
                  {habit.days.map((checked, dayIdx) => (
                    <button
                      key={dayIdx}
                      type="button"
                      onClick={() => toggleHabitDay(habit.id, dayIdx)}
                      aria-label={`${habit.name} day ${dayIdx + 1}`}
                      className="w-5 h-5 mx-auto flex items-center justify-center rounded-full transition-colors hover:bg-zinc-200/70"
                    >
                      <span
                        className={`w-3 h-3 rounded-full transition-all ${
                          checked
                            ? 'bg-zinc-900 scale-100'
                            : 'border border-zinc-300 bg-white/80 scale-90'
                        }`}
                      />
                    </button>
                  ))}
                </div>
              ))}
            </div>

            <form onSubmit={addHabit} className="mt-3 flex items-center gap-2">
              <input
                type="text"
                value={newHabitName}
                onChange={(e) => setNewHabitName(e.target.value)}
                placeholder="Track new daily ritual..."
                className="flex-1 bg-transparent text-xs text-zinc-800 placeholder:text-zinc-400 border-b border-zinc-200 focus:border-zinc-900 focus:outline-none py-1.5"
              />
              <button
                type="submit"
                aria-label="Add ritual"
                className="p-1.5 text-zinc-500 hover:text-zinc-900 transition-colors"
              >
                <Plus className="w-3.5 h-3.5" />
              </button>
            </form>
          </div>
        )}

        {spread.leftModule === 'moodboard' && (
          <div>
            <div className="flex items-center justify-between mb-3">
              <h2 className="font-serif text-lg font-normal text-zinc-900">Visual Pinboard</h2>
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                className="flex items-center gap-1.5 text-xs font-medium text-zinc-700 hover:text-zinc-900 transition-colors"
              >
                <ImagePlus className="w-3.5 h-3.5" />
                <span>Pin Photo</span>
              </button>
              <input
                ref={fileInputRef}
                type="file"
                accept="image/*"
                onChange={handleImageUpload}
                className="hidden"
              />
            </div>

            <div className="space-y-4">
              {spread.moodboardPins.map((pin) => (
                <figure key={pin.id} className="group space-y-1.5">
                  <div className="relative overflow-hidden rounded-lg bg-zinc-200 aspect-[4/3] border border-zinc-200/80">
                    {!failedImages[pin.id] ? (
                      <img
                        src={pin.imageUrl}
                        alt={pin.caption}
                        referrerPolicy="no-referrer"
                        onError={() =>
                          setFailedImages((prev) => ({ ...prev, [pin.id]: true }))
                        }
                        className="w-full h-full object-cover"
                      />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center bg-zinc-100 text-xs text-zinc-500 px-4 text-center">
                        {pin.caption}
                      </div>
                    )}
                    <button
                      type="button"
                      onClick={() => removePin(pin.id)}
                      aria-label="Remove pin"
                      className="opacity-0 group-hover:opacity-100 absolute top-2 right-2 bg-zinc-900/80 text-white p-1.5 rounded-md transition-opacity"
                    >
                      <Trash2 className="w-3 h-3" />
                    </button>
                  </div>
                  <div className="flex items-center justify-between gap-2">
                    <input
                      type="text"
                      value={pin.caption}
                      onChange={(e) => updatePinCaption(pin.id, e.target.value)}
                      className="flex-1 bg-transparent text-xs text-zinc-700 focus:outline-none focus:text-zinc-900"
                    />
                    <span className="text-[11px] text-zinc-400 shrink-0">{pin.location}</span>
                  </div>
                </figure>
              ))}
            </div>
          </div>
        )}

        {spread.leftModule === 'notes' && (
          <div className="h-full flex flex-col">
            <h2 className="font-serif text-lg font-normal text-zinc-900 mb-2">
              Reference Margin
            </h2>
            <textarea
              value={spread.leftNotes}
              onChange={(e) => onUpdateSpread({ leftNotes: e.target.value })}
              placeholder="Pin outlines, clippings, or questions here while drafting on the right..."
              className="flex-1 min-h-[360px] w-full resize-none bg-transparent text-[14px] leading-[1.7] text-zinc-800 placeholder:text-zinc-400 focus:outline-none"
            />
          </div>
        )}
      </div>
    </div>
  );
};
