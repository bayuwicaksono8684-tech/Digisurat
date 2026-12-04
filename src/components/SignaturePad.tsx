import React, { useEffect, useRef } from 'react';
import { Eraser } from 'lucide-react';
import { SignatureData } from '../types/statement';

interface SignaturePadProps {
  signature: SignatureData;
  onChange: (next: SignatureData) => void;
}

const DEFAULT_INK = '#0f172a';

export function SignaturePad({ signature, onChange }: SignaturePadProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const isDrawingRef = useRef(false);
  const lastPointRef = useRef<{ x: number; y: number } | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const width = 380;
    const height = 136;
    canvas.width = width * dpr;
    canvas.height = height * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, width, height);

    if (signature.drawDataUrl) {
      const img = new Image();
      img.onload = () => {
        ctx.clearRect(0, 0, width, height);
        ctx.drawImage(img, 0, 0, width, height);
      };
      img.src = signature.drawDataUrl;
    }
  }, []);

  const getRelativePoint = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const canvas = canvasRef.current;
    if (!canvas) return { x: 0, y: 0 };
    const rect = canvas.getBoundingClientRect();
    return {
      x: ((e.clientX - rect.left) / rect.width) * 380,
      y: ((e.clientY - rect.top) / rect.height) * 136,
    };
  };

  const handlePointerDown = (e: React.PointerEvent<HTMLCanvasElement>) => {
    e.currentTarget.setPointerCapture(e.pointerId);
    const point = getRelativePoint(e);
    isDrawingRef.current = true;
    lastPointRef.current = point;

    const ctx = canvasRef.current?.getContext('2d');
    if (ctx) {
      ctx.beginPath();
      ctx.fillStyle = DEFAULT_INK;
      ctx.arc(point.x, point.y, 1.3, 0, Math.PI * 2);
      ctx.fill();
    }
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (!isDrawingRef.current || !lastPointRef.current) return;
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext('2d');
    if (!canvas || !ctx) return;

    const point = getRelativePoint(e);
    ctx.beginPath();
    ctx.strokeStyle = DEFAULT_INK;
    ctx.lineWidth = 2.4;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    ctx.moveTo(lastPointRef.current.x, lastPointRef.current.y);
    ctx.lineTo(point.x, point.y);
    ctx.stroke();

    lastPointRef.current = point;
  };

  const finishStroke = () => {
    if (!isDrawingRef.current) return;
    isDrawingRef.current = false;
    lastPointRef.current = null;
    const canvas = canvasRef.current;
    if (!canvas) return;
    onChange({
      ...signature,
      mode: 'draw',
      inkColor: DEFAULT_INK,
      drawDataUrl: canvas.toDataURL('image/png'),
    });
  };

  const clearDrawing = () => {
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext('2d');
    if (canvas && ctx) {
      ctx.clearRect(0, 0, 380, 136);
    }
    onChange({
      ...signature,
      mode: 'draw',
      drawDataUrl: '',
    });
  };

  return (
    <div className="space-y-2.5">
      <div className="relative overflow-hidden rounded-lg border border-slate-200 bg-white">
        <canvas
          ref={canvasRef}
          onPointerDown={handlePointerDown}
          onPointerMove={handlePointerMove}
          onPointerUp={finishStroke}
          onPointerCancel={finishStroke}
          className="block h-[136px] w-full touch-none cursor-crosshair"
        />
        {!signature.drawDataUrl && (
          <div className="pointer-events-none absolute inset-0 flex items-center justify-center">
            <span className="text-xs text-slate-400">
              Goreskan tanda tangan di area ini
            </span>
          </div>
        )}
        <div className="pointer-events-none absolute right-4 bottom-4 left-4 border-b border-dashed border-slate-200" />
      </div>

      <div className="flex justify-end">
        <button
          type="button"
          onClick={clearDrawing}
          disabled={!signature.drawDataUrl}
          className="inline-flex items-center gap-1.5 rounded-md border border-slate-200 bg-white px-2.5 py-1 text-xs font-medium text-slate-700 transition-colors hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-45"
        >
          <Eraser className="h-3.5 w-3.5" />
          <span>Bersihkan</span>
        </button>
      </div>
    </div>
  );
}
