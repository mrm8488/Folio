import React, { useEffect, useRef, useState } from 'react';
import { Eraser, Highlighter, PenTool, RotateCcw, Trash2 } from 'lucide-react';

interface InkCanvasProps {
  initialDataUrl: string | null;
  onChange: (dataUrl: string | null) => void;
}

type ToolType = 'pen' | 'highlighter' | 'eraser';

const INK_COLORS = [
  { name: 'Graphite', hex: '#18181B' },
  { name: 'Vermilion', hex: '#C83E2B' },
  { name: 'Cobalt', hex: '#234B7A' },
  { name: 'Moss', hex: '#385942' },
];

export const InkCanvas: React.FC<InkCanvasProps> = ({ initialDataUrl, onChange }) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const containerRef = useRef<HTMLDivElement | null>(null);
  const isDrawingRef = useRef(false);
  const lastPointRef = useRef<{ x: number; y: number } | null>(null);
  const historyRef = useRef<string[]>([]);

  const [tool, setTool] = useState<ToolType>('pen');
  const [inkColor, setInkColor] = useState<string>(INK_COLORS[0].hex);
  const [canUndo, setCanUndo] = useState(false);

  // Sync canvas dimensions & hydrate saved drawing
  useEffect(() => {
    const canvas = canvasRef.current;
    const container = containerRef.current;
    if (!canvas || !container) return;

    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const width = Math.max(280, container.clientWidth);
    const height = Math.max(360, container.clientHeight);

    canvas.width = width * dpr;
    canvas.height = height * dpr;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    ctx.scale(dpr, dpr);
    ctx.clearRect(0, 0, width, height);

    if (initialDataUrl) {
      const img = new Image();
      img.onload = () => {
        ctx.drawImage(img, 0, 0, width, height);
      };
      img.src = initialDataUrl;
    }

    historyRef.current = initialDataUrl ? [initialDataUrl] : [];
    setCanUndo(false);
  }, [initialDataUrl]);

  const getPointerPosition = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const canvas = canvasRef.current;
    if (!canvas) return { x: 0, y: 0 };
    const rect = canvas.getBoundingClientRect();
    return {
      x: e.clientX - rect.left,
      y: e.clientY - rect.top,
    };
  };

  const handlePointerDown = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    canvas.setPointerCapture(e.pointerId);
    isDrawingRef.current = true;
    const pt = getPointerPosition(e);
    lastPointRef.current = pt;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    ctx.beginPath();
    ctx.arc(pt.x, pt.y, tool === 'pen' ? 1.1 : tool === 'highlighter' ? 6 : 8, 0, Math.PI * 2);
    if (tool === 'eraser') {
      ctx.globalCompositeOperation = 'destination-out';
      ctx.fillStyle = 'rgba(0,0,0,1)';
    } else {
      ctx.globalCompositeOperation = 'source-over';
      ctx.fillStyle = tool === 'highlighter' ? `${inkColor}33` : inkColor;
    }
    ctx.fill();
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (!isDrawingRef.current) return;
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext('2d');
    if (!canvas || !ctx || !lastPointRef.current) return;

    const pt = getPointerPosition(e);
    const pressure = e.pressure > 0 ? e.pressure : 0.5;

    ctx.beginPath();
    ctx.moveTo(lastPointRef.current.x, lastPointRef.current.y);
    ctx.lineTo(pt.x, pt.y);
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';

    if (tool === 'eraser') {
      ctx.globalCompositeOperation = 'destination-out';
      ctx.lineWidth = 18;
      ctx.strokeStyle = 'rgba(0,0,0,1)';
    } else if (tool === 'highlighter') {
      ctx.globalCompositeOperation = 'source-over';
      ctx.lineWidth = 14;
      ctx.strokeStyle = `${inkColor}2E`;
    } else {
      ctx.globalCompositeOperation = 'source-over';
      ctx.lineWidth = 1.6 + pressure * 2.2;
      ctx.strokeStyle = inkColor;
    }

    ctx.stroke();
    lastPointRef.current = pt;
  };

  const handlePointerUp = () => {
    if (!isDrawingRef.current) return;
    isDrawingRef.current = false;
    lastPointRef.current = null;

    const canvas = canvasRef.current;
    if (!canvas) return;
    const snapshot = canvas.toDataURL('image/png');
    historyRef.current = [...historyRef.current.slice(-14), snapshot];
    setCanUndo(historyRef.current.length > 0);
    onChange(snapshot);
  };

  const handleUndo = () => {
    const canvas = canvasRef.current;
    const container = containerRef.current;
    const ctx = canvas?.getContext('2d');
    if (!canvas || !container || !ctx) return;

    const nextHistory = historyRef.current.slice(0, -1);
    historyRef.current = nextHistory;
    const previous = nextHistory[nextHistory.length - 1] ?? null;

    ctx.globalCompositeOperation = 'source-over';
    ctx.clearRect(0, 0, container.clientWidth, container.clientHeight);

    if (previous) {
      const img = new Image();
      img.onload = () => {
        ctx.drawImage(img, 0, 0, container.clientWidth, container.clientHeight);
      };
      img.src = previous;
    }

    setCanUndo(nextHistory.length > 0);
    onChange(previous);
  };

  const handleClear = () => {
    const canvas = canvasRef.current;
    const container = containerRef.current;
    const ctx = canvas?.getContext('2d');
    if (!canvas || !container || !ctx) return;
    ctx.globalCompositeOperation = 'source-over';
    ctx.clearRect(0, 0, container.clientWidth, container.clientHeight);
    historyRef.current = [];
    setCanUndo(false);
    onChange(null);
  };

  return (
    <div className="flex flex-col h-full">
      {/* Compact Ink Palette Bar */}
      <div className="flex items-center justify-between gap-2 pb-2.5 mb-2 border-b border-zinc-200/80">
        <div className="flex items-center gap-1">
          <button
            type="button"
            onClick={() => setTool('pen')}
            aria-label="Fountain pen"
            className={`min-h-[34px] min-w-[34px] flex items-center justify-center rounded-md transition-colors ${
              tool === 'pen'
                ? 'bg-zinc-900 text-white'
                : 'text-zinc-600 hover:bg-zinc-100 hover:text-zinc-900'
            }`}
          >
            <PenTool className="w-3.5 h-3.5" />
          </button>
          <button
            type="button"
            onClick={() => setTool('highlighter')}
            aria-label="Highlighter"
            className={`min-h-[34px] min-w-[34px] flex items-center justify-center rounded-md transition-colors ${
              tool === 'highlighter'
                ? 'bg-zinc-900 text-white'
                : 'text-zinc-600 hover:bg-zinc-100 hover:text-zinc-900'
            }`}
          >
            <Highlighter className="w-3.5 h-3.5" />
          </button>
          <button
            type="button"
            onClick={() => setTool('eraser')}
            aria-label="Eraser"
            className={`min-h-[34px] min-w-[34px] flex items-center justify-center rounded-md transition-colors ${
              tool === 'eraser'
                ? 'bg-zinc-900 text-white'
                : 'text-zinc-600 hover:bg-zinc-100 hover:text-zinc-900'
            }`}
          >
            <Eraser className="w-3.5 h-3.5" />
          </button>

          <span className="w-px h-4 bg-zinc-200 mx-1" aria-hidden="true" />

          <div className="flex items-center gap-1.5">
            {INK_COLORS.map((swatch) => (
              <button
                key={swatch.hex}
                type="button"
                aria-label={`Ink color ${swatch.name}`}
                onClick={() => {
                  setInkColor(swatch.hex);
                  if (tool === 'eraser') setTool('pen');
                }}
                className={`w-5 h-5 rounded-full transition-transform ${
                  inkColor === swatch.hex && tool !== 'eraser'
                    ? 'scale-110 ring-2 ring-offset-1 ring-zinc-900'
                    : 'opacity-80 hover:opacity-100'
                }`}
                style={{ backgroundColor: swatch.hex }}
              />
            ))}
          </div>
        </div>

        <div className="flex items-center gap-1">
          <button
            type="button"
            onClick={handleUndo}
            disabled={!canUndo}
            aria-label="Undo stroke"
            className="min-h-[34px] min-w-[34px] flex items-center justify-center rounded-md text-zinc-600 hover:bg-zinc-100 hover:text-zinc-900 disabled:opacity-30 transition-colors"
          >
            <RotateCcw className="w-3.5 h-3.5" />
          </button>
          <button
            type="button"
            onClick={handleClear}
            aria-label="Clear ink layer"
            className="min-h-[34px] min-w-[34px] flex items-center justify-center rounded-md text-zinc-600 hover:bg-zinc-100 hover:text-[#C83E2B] transition-colors"
          >
            <Trash2 className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>

      {/* Tactile Drawing Canvas */}
      <div ref={containerRef} className="relative flex-1 min-h-[380px] touch-none select-none">
        <canvas
          ref={canvasRef}
          onPointerDown={handlePointerDown}
          onPointerMove={handlePointerMove}
          onPointerUp={handlePointerUp}
          onPointerCancel={handlePointerUp}
          className="w-full h-full cursor-crosshair block"
        />
        {!initialDataUrl && (
          <div className="pointer-events-none absolute bottom-3 left-0 right-0 text-center text-xs text-zinc-400">
            Sketch directly with mouse, touch, or stylus
          </div>
        )}
      </div>
    </div>
  );
};
