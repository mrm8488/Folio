import React, { useEffect, useRef, useState } from 'react';
import {
  Bookmark,
  ChevronLeft,
  ChevronRight,
  Code2,
  Download,
  Laptop,
  Smartphone,
  BookOpen,
  Trash2,
} from 'lucide-react';
import type {
  AppSection,
  DuoSDKState,
  NotebookSpread,
  PaperRuling,
  PocketSlip,
} from './types/folio';
import { computeDuoSDKState } from './web-components/duo-sdk-elements';
import { INITIAL_POCKET_SLIPS, INITIAL_SPREADS } from './data/initialSpreads';
import { LeftSpreadPage } from './components/LeftSpreadPage';
import { RightSpreadPage } from './components/RightSpreadPage';
import { TabletopBottomHalf, TabletopTopHalf } from './components/TabletopViews';
import { ClosedPassportView } from './components/ClosedPassportView';
import { IosSourceWorkspace } from './components/IosSourceWorkspace';

const STORAGE_KEY_SPREADS = 'folio_duo_spreads_v1';
const STORAGE_KEY_SLIPS = 'folio_duo_slips_v1';

const RULING_OPTIONS: { id: PaperRuling; label: string }[] = [
  { id: 'dots', label: 'Dot Grid' },
  { id: 'ruled', label: 'Ruled' },
  { id: 'grid', label: 'Grid' },
  { id: 'blank', label: 'Blank' },
];

const POSTURE_PRESETS = [
  { label: 'Closed', angle: 0, sub: '5.4"' },
  { label: 'Tabletop', angle: 100, sub: '100°' },
  { label: 'Book', angle: 142, sub: '142°' },
  { label: 'Flat', angle: 180, sub: '180°' },
];

function loadInitialSpreads(): NotebookSpread[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY_SPREADS);
    if (raw) {
      const parsed = JSON.parse(raw) as NotebookSpread[];
      if (Array.isArray(parsed) && parsed.length > 0) return parsed;
    }
  } catch {
    // Fallback to initial spreads
  }
  return INITIAL_SPREADS;
}

function loadInitialSlips(): PocketSlip[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY_SLIPS);
    if (raw) {
      const parsed = JSON.parse(raw) as PocketSlip[];
      if (Array.isArray(parsed)) return parsed;
    }
  } catch {
    // Fallback to initial slips
  }
  return INITIAL_POCKET_SLIPS;
}

export default function App() {
  const [section, setSection] = useState<AppSection>('notebook');
  const [hingeAngle, setHingeAngle] = useState<number>(180);
  const [sdkState, setSdkState] = useState<DuoSDKState>(() =>
    computeDuoSDKState(180, 'vertical')
  );

  const [spreads, setSpreads] = useState<NotebookSpread[]>(loadInitialSpreads);
  const [activeSpreadId, setActiveSpreadId] = useState<string>(() => loadInitialSpreads()[0].id);
  const [pocketSlips, setPocketSlips] = useState<PocketSlip[]>(loadInitialSlips);

  // Focus Timer state for Tabletop L-Fold mode
  const [timerSeconds, setTimerSeconds] = useState<number>(25 * 60);
  const [timerRunning, setTimerRunning] = useState<boolean>(false);

  const sensorRef = useRef<HTMLElement | null>(null);

  // Listen to native CustomEvents emitted by <duo-hinge-sensor> Web Component
  useEffect(() => {
    const sensorEl = sensorRef.current;
    if (!sensorEl) return;

    const handlePostureChange = (event: Event) => {
      const custom = event as CustomEvent<DuoSDKState>;
      if (custom.detail) {
        setSdkState(custom.detail);
      }
    };

    sensorEl.addEventListener('duo-posture-change', handlePostureChange);
    return () => {
      sensorEl.removeEventListener('duo-posture-change', handlePostureChange);
    };
  }, []);

  // Persist spreads & pocket slips to localStorage
  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY_SPREADS, JSON.stringify(spreads));
    } catch {
      // Ignore storage quota errors
    }
  }, [spreads]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY_SLIPS, JSON.stringify(pocketSlips));
    } catch {
      // Ignore storage quota errors
    }
  }, [pocketSlips]);

  // Tabletop Focus Countdown Timer
  useEffect(() => {
    if (!timerRunning) return;
    const interval = window.setInterval(() => {
      setTimerSeconds((prev) => {
        if (prev <= 1) {
          setTimerRunning(false);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => window.clearInterval(interval);
  }, [timerRunning]);

  const activeIndex = Math.max(
    0,
    spreads.findIndex((s) => s.id === activeSpreadId)
  );
  const activeSpread = spreads[activeIndex] ?? spreads[0];

  const handleSelectNav = (next: AppSection) => {
    setSection(next);
    if (next === 'notebook') {
      setHingeAngle((prev) => (prev < 120 ? 180 : prev));
    } else if (next === 'tabletop') {
      setHingeAngle(100);
    } else if (next === 'pocket') {
      setHingeAngle(0);
    }
  };

  const handleHingeAngleChange = (nextAngle: number) => {
    setHingeAngle(nextAngle);
    if (section === 'ios') return;
    if (nextAngle <= 35) {
      setSection('pocket');
    } else if (nextAngle <= 118) {
      setSection('tabletop');
    } else {
      setSection('notebook');
    }
  };

  const updateActiveSpread = (patch: Partial<NotebookSpread>) => {
    setSpreads((prev) =>
      prev.map((s) => (s.id === activeSpread.id ? { ...s, ...patch } : s))
    );
  };

  const handleCreateSpread = () => {
    const last = spreads[spreads.length - 1];
    const nextLeft = last ? last.rightPageNumber + 1 : 1;
    const today = new Date().toLocaleDateString('en-US', {
      month: 'short',
      day: '2-digit',
      year: 'numeric',
    });

    const created: NotebookSpread = {
      id: `spread-${Date.now()}`,
      leftPageNumber: nextLeft,
      rightPageNumber: nextLeft + 1,
      title: `Spread ${String(nextLeft).padStart(2, '0')}–${String(nextLeft + 1).padStart(2, '0')}`,
      dateLabel: today,
      ruling: activeSpread.ruling,
      leftModule: 'daily',
      bookmarked: false,
      priorities: [
        { id: `p-${Date.now()}-1`, text: 'Define the single most important outcome today', done: false },
      ],
      schedule: [
        { id: `s-${Date.now()}-1`, time: '09:30', label: 'Deep work session' },
      ],
      habits: activeSpread.habits.map((h) => ({
        id: `h-${Date.now()}-${h.name}`,
        name: h.name,
        days: [false, false, false, false, false, false, false],
      })),
      moodboardPins: [],
      leftNotes: '',
      rightHeading: '',
      rightBody: '',
      pullQuote: '',
      sketchDataUrl: null,
    };

    setSpreads((prev) => [...prev, created]);
    setActiveSpreadId(created.id);
    if (section === 'ios') {
      setSection('notebook');
      setHingeAngle(180);
    }
  };

  const handleDeleteSpread = (id: string) => {
    if (spreads.length <= 1) return;
    const next = spreads.filter((s) => s.id !== id);
    setSpreads(next);
    if (activeSpreadId === id) {
      setActiveSpreadId(next[0].id);
    }
  };

  const handleTogglePriority = (taskId: string) => {
    updateActiveSpread({
      priorities: activeSpread.priorities.map((p) =>
        p.id === taskId ? { ...p, done: !p.done } : p
      ),
    });
  };

  const handleCaptureSlip = (text: string, source: 'outer-5.4' | 'tabletop-pad') => {
    const now = new Date();
    const hh = now.getHours().toString().padStart(2, '0');
    const mm = now.getMinutes().toString().padStart(2, '0');
    const slip: PocketSlip = {
      id: `slip-${Date.now()}`,
      text,
      createdAt: `${hh}:${mm}`,
      source,
    };
    setPocketSlips((prev) => [slip, ...prev]);
  };

  const handlePullSlipIntoSpread = (slipId: string) => {
    const slip = pocketSlips.find((s) => s.id === slipId);
    if (!slip) return;
    const separator = activeSpread.rightBody.trim().length > 0 ? '\n\n' : '';
    updateActiveSpread({
      rightBody: `${activeSpread.rightBody}${separator}— ${slip.text}`,
    });
    setPocketSlips((prev) => prev.filter((s) => s.id !== slipId));
  };

  const handleAppendDirectToSpread = (text: string) => {
    const separator = activeSpread.rightBody.trim().length > 0 ? '\n\n' : '';
    updateActiveSpread({
      rightBody: `${activeSpread.rightBody}${separator}${text}`,
    });
  };

  const handleExportMarkdown = () => {
    const md = [
      `# ${activeSpread.title}`,
      `${activeSpread.dateLabel} · Pages ${activeSpread.leftPageNumber}–${activeSpread.rightPageNumber}`,
      '',
      '## Focus Commitments',
      ...activeSpread.priorities.map((p) => `- [${p.done ? 'x' : ' '}] ${p.text}`),
      '',
      `## ${activeSpread.rightHeading || 'Notes'}`,
      activeSpread.rightBody,
      '',
      activeSpread.pullQuote ? `> ${activeSpread.pullQuote}` : '',
    ].join('\n');

    const blob = new Blob([md], { type: 'text/markdown;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${activeSpread.title.toLowerCase().replace(/[^a-z0-9]+/g, '-')}.md`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#F4F4F3] text-[#18181B]">
      {/* Headless Standards-Based Web Component simulating iOS 27.1 UIDuoPostureSession */}
      <duo-hinge-sensor
        ref={sensorRef}
        angle={hingeAngle}
        axis={hingeAngle <= 118 && hingeAngle > 35 ? 'horizontal' : 'vertical'}
      />

      {/* Exact 3-Zone Top Bar Contract */}
      <header className="sticky top-0 z-30 bg-[#F4F4F3]/95 backdrop-blur-sm border-b border-zinc-200/90">
        <div className="max-w-[1440px] mx-auto px-6 h-15 flex items-center justify-between gap-8">
          {/* Zone 1: Single-line Brand Wordmark */}
          <button
            type="button"
            onClick={() => handleSelectNav('notebook')}
            className="font-serif text-xl font-semibold tracking-tight text-zinc-900 whitespace-nowrap shrink-0"
          >
            Folio
          </button>

          {/* Zone 2: 4 Clean Single-Line Text Navigation Links */}
          <nav className="flex items-center gap-6 text-sm font-medium">
            {(
              [
                { id: 'notebook', label: 'Notebook' },
                { id: 'tabletop', label: 'Tabletop' },
                { id: 'pocket', label: 'Pocket' },
                { id: 'ios', label: 'iOS Code' },
              ] as { id: AppSection; label: string }[]
            ).map((item) => {
              const active = section === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => handleSelectNav(item.id)}
                  className={`py-1 transition-colors whitespace-nowrap shrink-0 border-b-2 ${
                    active
                      ? 'text-zinc-900 border-[#C83E2B]'
                      : 'text-zinc-500 border-transparent hover:text-zinc-900'
                  }`}
                >
                  {item.label}
                </button>
              );
            })}
          </nav>

          {/* Zone 3: 1 Primary Action */}
          <div className="shrink-0">
            <button
              type="button"
              onClick={handleCreateSpread}
              className="px-4 py-2 rounded-lg bg-zinc-900 text-white text-xs font-medium hover:bg-zinc-800 transition-colors whitespace-nowrap shrink-0"
            >
              New Spread
            </button>
          </div>
        </div>
      </header>

      {/* Main Content Area */}
      {section === 'ios' ? (
        <main className="flex-1">
          <IosSourceWorkspace />
        </main>
      ) : (
        <main className="flex-1 max-w-[1440px] w-full mx-auto px-4 sm:px-6 py-6 grid grid-cols-1 lg:grid-cols-[236px_1fr] xl:grid-cols-[236px_1fr_268px] gap-6 items-start">
          {/* Left Rail: Bound Notebook Index */}
          <aside className="hidden lg:flex flex-col bg-white rounded-xl border border-zinc-200/90 overflow-hidden">
            <div className="px-4 py-3.5 border-b border-zinc-200/80 flex items-center justify-between">
              <span className="text-xs font-medium text-zinc-700">Bound Spreads</span>
              <span className="font-mono text-xs tabular-nums text-zinc-400">
                {spreads.length * 2} pp.
              </span>
            </div>

            <div className="divide-y divide-zinc-100 max-h-[540px] overflow-y-auto folio-scroll">
              {spreads.map((spread) => {
                const isActive = spread.id === activeSpread.id;
                return (
                  <div
                    key={spread.id}
                    className={`group flex items-center justify-between gap-2 px-4 py-3 transition-colors ${
                      isActive ? 'bg-zinc-900 text-white' : 'hover:bg-zinc-50 text-zinc-800'
                    }`}
                  >
                    <button
                      type="button"
                      onClick={() => setActiveSpreadId(spread.id)}
                      className="flex-1 min-w-0 text-left"
                    >
                      <div className="flex items-center gap-1.5 text-[11px] font-mono tabular-nums opacity-70">
                        <span>
                          {String(spread.leftPageNumber).padStart(2, '0')}–
                          {String(spread.rightPageNumber).padStart(2, '0')}
                        </span>
                        <span aria-hidden="true">·</span>
                        <span className="font-sans truncate">{spread.dateLabel}</span>
                      </div>
                      <div className="text-xs font-medium truncate mt-0.5 flex items-center gap-1.5">
                        {spread.bookmarked && (
                          <Bookmark
                            className="w-3 h-3 shrink-0 text-[#C83E2B]"
                            fill="currentColor"
                          />
                        )}
                        <span className="truncate">{spread.title}</span>
                      </div>
                    </button>

                    {spreads.length > 1 && (
                      <button
                        type="button"
                        onClick={() => handleDeleteSpread(spread.id)}
                        aria-label={`Delete ${spread.title}`}
                        className={`opacity-0 group-hover:opacity-100 p-1 rounded transition-opacity ${
                          isActive
                            ? 'text-zinc-400 hover:text-white'
                            : 'text-zinc-400 hover:text-[#C83E2B]'
                        }`}
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    )}
                  </div>
                );
              })}
            </div>

            {/* Active Spread Title Editor */}
            <div className="p-4 border-t border-zinc-200/80 bg-zinc-50/70 space-y-2">
              <label
                htmlFor="spread-title-input"
                className="block text-[11px] font-medium text-zinc-500"
              >
                Spread title
              </label>
              <input
                id="spread-title-input"
                type="text"
                value={activeSpread.title}
                onChange={(e) => updateActiveSpread({ title: e.target.value })}
                className="w-full px-2.5 py-1.5 text-xs bg-white border border-zinc-200 rounded-md text-zinc-900 focus:border-zinc-900 focus:outline-none"
              />
            </div>
          </aside>

          {/* Center Focal Anchor: Interactive iPhone Duo Web Component Stage */}
          <section className="min-w-0 flex flex-col items-center">
            {/* Compact Spread Bar on Narrow Viewports + Page Turn Controls */}
            <div className="w-full max-w-[820px] flex items-center justify-between gap-4 mb-3 px-1">
              <div className="min-w-0">
                <h1 className="font-serif text-lg sm:text-xl font-normal text-zinc-900 truncate">
                  {activeSpread.title}
                </h1>
                <p className="text-xs text-zinc-500">
                  Pages {String(activeSpread.leftPageNumber).padStart(2, '0')}–
                  {String(activeSpread.rightPageNumber).padStart(2, '0')} · {activeSpread.dateLabel}
                </p>
              </div>

              <div className="flex items-center gap-1.5 shrink-0">
                <button
                  type="button"
                  disabled={activeIndex === 0}
                  onClick={() => setActiveSpreadId(spreads[activeIndex - 1].id)}
                  aria-label="Previous spread"
                  className="min-h-[36px] min-w-[36px] rounded-lg border border-zinc-200 bg-white text-zinc-700 hover:bg-zinc-50 disabled:opacity-35 flex items-center justify-center transition-colors"
                >
                  <ChevronLeft className="w-4 h-4" />
                </button>
                <span className="px-2 font-mono text-xs tabular-nums text-zinc-500">
                  {activeIndex + 1}/{spreads.length}
                </span>
                <button
                  type="button"
                  disabled={activeIndex >= spreads.length - 1}
                  onClick={() => setActiveSpreadId(spreads[activeIndex + 1].id)}
                  aria-label="Next spread"
                  className="min-h-[36px] min-w-[36px] rounded-lg border border-zinc-200 bg-white text-zinc-700 hover:bg-zinc-50 disabled:opacity-35 flex items-center justify-center transition-colors"
                >
                  <ChevronRight className="w-4 h-4" />
                </button>
              </div>
            </div>

            {/* Custom Web Component: <duo-arrangement-view> */}
            <duo-arrangement-view
              angle={sdkState.hingeAngle}
              posture={sdkState.posture}
              axis={sdkState.foldAxis}
              bookmarked={String(activeSpread.bookmarked)}
            >
              {/* Leading Slot: Left Spread Page (Book/Flat) OR Angled Desk Tent (Tabletop) */}
              <div slot="leading" className="h-full">
                {sdkState.posture === 'tabletop' ? (
                  <TabletopTopHalf
                    spread={activeSpread}
                    secondsLeft={timerSeconds}
                    timerRunning={timerRunning}
                    onTogglePriority={handleTogglePriority}
                  />
                ) : (
                  <LeftSpreadPage
                    spread={activeSpread}
                    onUpdateSpread={updateActiveSpread}
                  />
                )}
              </div>

              {/* Trailing Slot: Right Spread Page (Book/Flat) OR Flat Focus Deck (Tabletop) */}
              <div slot="trailing" className="h-full">
                {sdkState.posture === 'tabletop' ? (
                  <TabletopBottomHalf
                    secondsLeft={timerSeconds}
                    timerRunning={timerRunning}
                    onToggleTimer={() => setTimerRunning((r) => !r)}
                    onResetTimer={(mins) => {
                      setTimerRunning(false);
                      setTimerSeconds(mins * 60);
                    }}
                    onCaptureSlip={(text) => handleCaptureSlip(text, 'tabletop-pad')}
                    onAppendToSpread={handleAppendDirectToSpread}
                  />
                ) : (
                  <RightSpreadPage
                    spread={activeSpread}
                    pocketSlips={pocketSlips}
                    onUpdateSpread={updateActiveSpread}
                    onPullSlipIntoSpread={handlePullSlipIntoSpread}
                  />
                )}
              </div>

              {/* Outer Slot: 5.4" Passport One-Handed Display when Closed */}
              <div slot="outer" className="h-full">
                <ClosedPassportView
                  spread={activeSpread}
                  pocketSlips={pocketSlips}
                  onTogglePriority={handleTogglePriority}
                  onCaptureSlip={(text) => handleCaptureSlip(text, 'outer-5.4')}
                  onUnfoldToBook={() => handleHingeAngleChange(180)}
                />
              </div>
            </duo-arrangement-view>

            {/* Tactile Hinge Posture Control Strip directly under hardware stage */}
            <div className="w-full max-w-[820px] mt-4 bg-white rounded-xl border border-zinc-200/90 px-5 py-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div className="flex items-center gap-1 bg-zinc-100 p-1 rounded-lg">
                {POSTURE_PRESETS.map((preset) => {
                  const isSelected =
                    (preset.angle === 0 && sdkState.posture === 'closed') ||
                    (preset.angle === 100 && sdkState.posture === 'tabletop') ||
                    (preset.angle === 142 && sdkState.posture === 'book') ||
                    (preset.angle === 180 && sdkState.posture === 'flat');

                  return (
                    <button
                      key={preset.label}
                      type="button"
                      onClick={() => handleHingeAngleChange(preset.angle)}
                      className={`px-3 py-1.5 rounded-md text-xs font-medium transition-colors whitespace-nowrap shrink-0 flex items-center gap-1.5 ${
                        isSelected
                          ? 'bg-white text-zinc-900 shadow-xs'
                          : 'text-zinc-600 hover:text-zinc-900'
                      }`}
                    >
                      {preset.angle === 0 && <Smartphone className="w-3.5 h-3.5" />}
                      {preset.angle === 100 && <Laptop className="w-3.5 h-3.5" />}
                      {preset.angle >= 142 && <BookOpen className="w-3.5 h-3.5" />}
                      <span>{preset.label}</span>
                    </button>
                  );
                })}
              </div>

              <div className="flex-1 flex items-center gap-3 min-w-[200px]">
                <label
                  htmlFor="hinge-angle-range"
                  className="text-xs text-zinc-500 whitespace-nowrap"
                >
                  Hinge
                </label>
                <input
                  id="hinge-angle-range"
                  type="range"
                  min={0}
                  max={180}
                  value={hingeAngle}
                  onChange={(e) => handleHingeAngleChange(Number(e.target.value))}
                  className="hinge-slider flex-1"
                />
                <span className="font-mono text-xs tabular-nums text-zinc-900 w-10 text-right">
                  {sdkState.hingeAngle}°
                </span>
              </div>
            </div>
          </section>

          {/* Right Companion Rail: Paper Craft & Live iOS 27.1 SDK Environment */}
          <aside className="hidden xl:flex flex-col gap-5">
            {/* Paper & Spread Controls */}
            <div className="bg-white rounded-xl border border-zinc-200/90 p-4 space-y-4">
              <div>
                <h2 className="text-xs font-medium text-zinc-800 mb-2.5">Paper Ruling</h2>
                <div className="grid grid-cols-2 gap-1.5">
                  {RULING_OPTIONS.map((opt) => (
                    <button
                      key={opt.id}
                      type="button"
                      onClick={() => updateActiveSpread({ ruling: opt.id })}
                      className={`px-3 py-2 rounded-lg text-xs font-medium border transition-colors text-left ${
                        activeSpread.ruling === opt.id
                          ? 'border-zinc-900 bg-zinc-900 text-white'
                          : 'border-zinc-200 bg-white text-zinc-700 hover:border-zinc-400'
                      }`}
                    >
                      {opt.label}
                    </button>
                  ))}
                </div>
              </div>

              <div className="pt-3 border-t border-zinc-200/80 flex flex-col gap-2">
                <button
                  type="button"
                  onClick={handleExportMarkdown}
                  className="w-full px-3 py-2 rounded-lg border border-zinc-200 bg-white text-xs font-medium text-zinc-800 hover:bg-zinc-50 flex items-center justify-center gap-2 transition-colors"
                >
                  <Download className="w-3.5 h-3.5" />
                  <span>Export Spread (.md)</span>
                </button>
                <button
                  type="button"
                  onClick={() => handleSelectNav('ios')}
                  className="w-full px-3 py-2 rounded-lg border border-zinc-200 bg-zinc-50 text-xs font-medium text-zinc-800 hover:bg-zinc-100 flex items-center justify-center gap-2 transition-colors"
                >
                  <Code2 className="w-3.5 h-3.5" />
                  <span>Inspect Native SwiftUI</span>
                </button>
              </div>
            </div>

            {/* Live iOS 27.1 Duo SDK State Mirror */}
            <div className="bg-white rounded-xl border border-zinc-200/90 p-4 space-y-3">
              <div>
                <h2 className="text-xs font-medium text-zinc-800">
                  iOS 27.1 SDK Environment
                </h2>
                <p className="text-[11px] text-zinc-500 mt-0.5">
                  Live values emitted by <span className="font-mono">&lt;duo-hinge-sensor&gt;</span>
                </p>
              </div>

              <dl className="divide-y divide-zinc-100 text-xs">
                <div className="py-2 flex items-center justify-between gap-2">
                  <dt className="text-zinc-500">Active Display</dt>
                  <dd className="font-mono tabular-nums text-zinc-900">
                    {sdkState.activeDisplay === 'outer-5.4' ? '5.4" Outer' : '7.6" Inner'}
                  </dd>
                </div>
                <div className="py-2 flex items-center justify-between gap-2">
                  <dt className="text-zinc-500">Posture</dt>
                  <dd className="font-mono text-zinc-900">.{sdkState.posture}</dd>
                </div>
                <div className="py-2 flex items-center justify-between gap-2">
                  <dt className="text-zinc-500">Size Classes</dt>
                  <dd className="font-mono text-zinc-900">
                    {sdkState.horizontalSizeClass} / {sdkState.verticalSizeClass}
                  </dd>
                </div>
                <div className="py-2 flex items-center justify-between gap-2">
                  <dt className="text-zinc-500">Crease Inset</dt>
                  <dd className="font-mono tabular-nums text-zinc-900">
                    {sdkState.creaseWidthPt} pt
                  </dd>
                </div>
                <div className="py-2 flex items-center justify-between gap-2">
                  <dt className="text-zinc-500">Toolbar Axis</dt>
                  <dd className="font-mono text-zinc-900">
                    {sdkState.toolbarAxis === 'vertical-trailing' ? 'vertical' : 'bottom'}
                  </dd>
                </div>
                <div className="py-2 flex items-center justify-between gap-2">
                  <dt className="text-zinc-500">Canvas Inches</dt>
                  <dd className="font-mono tabular-nums text-zinc-900">
                    {sdkState.physicalDimensionsInch.width}&quot; ×{' '}
                    {sdkState.physicalDimensionsInch.height}&quot;
                  </dd>
                </div>
              </dl>
            </div>
          </aside>
        </main>
      )}
    </div>
  );
}
