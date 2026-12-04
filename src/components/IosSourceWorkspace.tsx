import React, { useState } from 'react';
import { Check, Copy, Download, FileCode2 } from 'lucide-react';
import packageSwift from '../../ios/FolioDuo/Package.swift?raw';
import appSwift from '../../ios/FolioDuo/Sources/FolioDuo/FolioDuoApp.swift?raw';
import postureSwift from '../../ios/FolioDuo/Sources/FolioDuo/DuoPostureManager.swift?raw';
import modelsSwift from '../../ios/FolioDuo/Sources/FolioDuo/Models/SpreadModels.swift?raw';
import rootSwift from '../../ios/FolioDuo/Sources/FolioDuo/Views/FolioRootView.swift?raw';
import spreadSwift from '../../ios/FolioDuo/Sources/FolioDuo/Views/TwoPageSpreadView.swift?raw';
import tabletopSwift from '../../ios/FolioDuo/Sources/FolioDuo/Views/TabletopAndPassportViews.swift?raw';

interface SwiftFileEntry {
  id: string;
  name: string;
  path: string;
  summary: string;
  content: string;
}

const SWIFT_FILES: SwiftFileEntry[] = [
  {
    id: 'root',
    name: 'FolioRootView.swift',
    path: 'Sources/FolioDuo/Views/FolioRootView.swift',
    summary: 'Routes scenes across Closed 5.4", Tabletop L-Fold, and 7.6" Spread postures.',
    content: rootSwift,
  },
  {
    id: 'posture',
    name: 'DuoPostureManager.swift',
    path: 'Sources/FolioDuo/DuoPostureManager.swift',
    summary: 'Bridges iOS 27.1 hinge angles, size classes, and reserved crease insets.',
    content: postureSwift,
  },
  {
    id: 'spread',
    name: 'TwoPageSpreadView.swift',
    path: 'Sources/FolioDuo/Views/TwoPageSpreadView.swift',
    summary: 'Book-spine layout, iOS 27.1 vertical edge toolbar, and PencilKit ink canvas.',
    content: spreadSwift,
  },
  {
    id: 'tabletop',
    name: 'TabletopAndPassportViews.swift',
    path: 'Sources/FolioDuo/Views/TabletopAndPassportViews.swift',
    summary: 'L-fold ambient desk tent with focus timer and one-handed 5.4" pocket capture.',
    content: tabletopSwift,
  },
  {
    id: 'models',
    name: 'SpreadModels.swift',
    path: 'Sources/FolioDuo/Models/SpreadModels.swift',
    summary: 'SwiftData schema for spreads, priorities, 7-day habit masks, and PKDrawing data.',
    content: modelsSwift,
  },
  {
    id: 'app',
    name: 'FolioDuoApp.swift',
    path: 'Sources/FolioDuo/FolioDuoApp.swift',
    summary: 'SwiftUI multi-scene App entry point with SwiftData model container.',
    content: appSwift,
  },
  {
    id: 'package',
    name: 'Package.swift',
    path: 'Package.swift',
    summary: 'Swift 6.1 Package manifest targeting iOS 27.',
    content: packageSwift,
  },
];

const API_PARITY_ROWS = [
  {
    capability: 'Hinge & Posture Telemetry',
    iosApi: 'DuoPostureManager + horizontalSizeClass / verticalSizeClass',
    webComponent: '<duo-hinge-sensor> emitting CustomEvent("duo-posture-change")',
  },
  {
    capability: 'Dual-Pane Crease Framing',
    iosApi: 'iOS 27.1 ArrangementView & ReservedRegions safe-area insets',
    webComponent: '<duo-arrangement-view> Shadow DOM with 3D perspective & spine gutter',
  },
  {
    capability: '5.4" Passport Outer Display',
    iosApi: 'Compact width scene routing -> ClosedPassportView',
    webComponent: 'posture="closed" slot="outer" with lower 40% thumb-zone capture',
  },
  {
    capability: '7.6" L-Fold Tabletop Mode',
    iosApi: 'Horizontal hinge split (75°–118°) -> TabletopDeskView',
    webComponent: 'posture="tabletop" top/bottom flex split with horizontal hinge divider',
  },
  {
    capability: 'Freehand Ink Layer',
    iosApi: 'PencilKit PKCanvasView persisted via SwiftData externalStorage',
    webComponent: 'PointerEvents pressure-sensitive HTML5 InkCanvas saved to localStorage',
  },
  {
    capability: 'Vertical Edge Controls',
    iosApi: 'iOS 27.1 vertical-axis .toolbar(placement: .secondaryAction)',
    webComponent: 'Trailing 44pt vertical tool rail pinned beside right spread margin',
  },
];

export const IosSourceWorkspace: React.FC = () => {
  const [selectedId, setSelectedId] = useState<string>(SWIFT_FILES[0].id);
  const [copied, setCopied] = useState(false);

  const activeFile = SWIFT_FILES.find((f) => f.id === selectedId) ?? SWIFT_FILES[0];

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(activeFile.content);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    } catch {
      // Clipboard blocked in restricted sandbox
    }
  };

  const handleDownloadFile = () => {
    const blob = new Blob([activeFile.content], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = activeFile.name;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleDownloadAllBundle = () => {
    const combined = SWIFT_FILES.map(
      (f) => `/* =====================================================\n   FILE: ios/FolioDuo/${f.path}\n   ===================================================== */\n\n${f.content}`
    ).join('\n\n');
    const blob = new Blob([combined], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'FolioDuo-iOS27-Sources.swift';
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="max-w-7xl mx-auto px-6 py-8 space-y-8">
      {/* Header Row */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 pb-6 border-b border-zinc-200">
        <div className="max-w-2xl">
          <p className="text-xs text-zinc-500 mb-1.5">
            Native Swift 6.1 · SwiftUI · PencilKit · SwiftData · iOS 27.1 SDK
          </p>
          <h1 className="font-serif text-3xl font-normal text-zinc-900 text-balance">
            Native iPhone Duo iOS Source &amp; Web Component Bridge
          </h1>
          <p className="text-sm text-zinc-600 mt-2 leading-relaxed">
            Every physical posture simulated in this web studio maps directly to native iOS 27.1
            SwiftUI scenes included in this repository under <span className="font-mono text-zinc-800">ios/FolioDuo</span>.
          </p>
        </div>

        <button
          type="button"
          onClick={handleDownloadAllBundle}
          className="self-start md:self-auto px-4 py-2.5 rounded-lg bg-zinc-900 text-white text-xs font-medium flex items-center gap-2 hover:bg-zinc-800 transition-colors whitespace-nowrap shrink-0"
        >
          <Download className="w-3.5 h-3.5" />
          <span>Download All Swift Sources</span>
        </button>
      </div>

      {/* Main Code Explorer */}
      <div className="grid grid-cols-1 lg:grid-cols-[280px_1fr] gap-6 items-start">
        {/* File Tree */}
        <div className="bg-white rounded-xl border border-zinc-200 overflow-hidden">
          <div className="px-4 py-3 border-b border-zinc-200 text-xs font-medium text-zinc-700">
            FolioDuo Swift Package ({SWIFT_FILES.length} files)
          </div>
          <nav className="divide-y divide-zinc-100">
            {SWIFT_FILES.map((file) => {
              const active = file.id === activeFile.id;
              return (
                <button
                  key={file.id}
                  type="button"
                  onClick={() => setSelectedId(file.id)}
                  className={`w-full text-left px-4 py-3 transition-colors flex items-start gap-2.5 ${
                    active ? 'bg-zinc-900 text-white' : 'bg-white text-zinc-700 hover:bg-zinc-50'
                  }`}
                >
                  <FileCode2
                    className={`w-4 h-4 mt-0.5 shrink-0 ${
                      active ? 'text-[#E36B5B]' : 'text-zinc-400'
                    }`}
                  />
                  <div className="min-w-0">
                    <div className="text-xs font-mono truncate">{file.name}</div>
                    <div
                      className={`text-[11px] mt-0.5 line-clamp-2 leading-snug ${
                        active ? 'text-zinc-300' : 'text-zinc-500'
                      }`}
                    >
                      {file.summary}
                    </div>
                  </div>
                </button>
              );
            })}
          </nav>
        </div>

        {/* Code Viewer */}
        <div className="bg-[#161618] rounded-xl border border-zinc-800 overflow-hidden">
          <div className="flex flex-wrap items-center justify-between gap-3 px-5 py-3.5 border-b border-zinc-800 bg-[#1C1C1F]">
            <div className="min-w-0">
              <div className="font-mono text-xs text-zinc-100 truncate">
                ios/FolioDuo/{activeFile.path}
              </div>
              <div className="text-xs text-zinc-400 mt-0.5">{activeFile.summary}</div>
            </div>
            <div className="flex items-center gap-2 shrink-0">
              <button
                type="button"
                onClick={handleCopy}
                className="px-3 py-1.5 rounded-md bg-zinc-800 text-zinc-200 hover:bg-zinc-700 text-xs font-medium flex items-center gap-1.5 transition-colors"
              >
                {copied ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
                <span>{copied ? 'Copied' : 'Copy'}</span>
              </button>
              <button
                type="button"
                onClick={handleDownloadFile}
                className="px-3 py-1.5 rounded-md bg-zinc-800 text-zinc-200 hover:bg-zinc-700 text-xs font-medium flex items-center gap-1.5 transition-colors"
              >
                <Download className="w-3.5 h-3.5" />
                <span>Download</span>
              </button>
            </div>
          </div>

          <pre className="p-5 overflow-x-auto max-h-[540px] overflow-y-auto folio-scroll text-[12.5px] leading-relaxed font-mono text-zinc-200">
            <code>{activeFile.content}</code>
          </pre>
        </div>
      </div>

      {/* 1:1 Web Component <-> iOS 27.1 SDK Parity Matrix */}
      <div className="bg-white rounded-xl border border-zinc-200 overflow-hidden">
        <div className="px-6 py-4 border-b border-zinc-200">
          <h2 className="font-serif text-lg font-normal text-zinc-900">
            iOS 27.1 SDK &amp; Web Components Parity
          </h2>
          <p className="text-xs text-zinc-500 mt-0.5">
            How each native iPhone Duo hardware capability is mirrored by custom elements in the browser.
          </p>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-sm">
            <thead>
              <tr className="border-b border-zinc-200 text-xs text-zinc-500">
                <th className="py-3 px-6 font-medium">Hardware Capability</th>
                <th className="py-3 px-6 font-medium">Native iOS 27.1 (SwiftUI)</th>
                <th className="py-3 px-6 font-medium">Web App Simulation (Custom Elements)</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-zinc-100 text-[13px]">
              {API_PARITY_ROWS.map((row) => (
                <tr key={row.capability} className="hover:bg-zinc-50/70">
                  <td className="py-3.5 px-6 font-medium text-zinc-900 whitespace-nowrap">
                    {row.capability}
                  </td>
                  <td className="py-3.5 px-6 font-mono text-xs text-zinc-700">{row.iosApi}</td>
                  <td className="py-3.5 px-6 font-mono text-xs text-zinc-600">{row.webComponent}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
