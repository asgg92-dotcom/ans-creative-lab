'use client';

import { useEffect, useRef } from 'react';

const FOLDS = 8;

export default function KaleidoscopeDrawPage() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const lastRef = useRef<{ x: number; y: number } | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio, 2);
      canvas.width = window.innerWidth * dpr;
      canvas.height = window.innerHeight * dpr;
      canvas.style.width = `${window.innerWidth}px`;
      canvas.style.height = `${window.innerHeight}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      paintSeed(ctx);
    };

    const paintSeed = (context: CanvasRenderingContext2D) => {
      const cx = window.innerWidth / 2;
      const cy = window.innerHeight / 2;
      context.fillStyle = '#050508';
      context.fillRect(0, 0, window.innerWidth, window.innerHeight);
      context.strokeStyle = '#7dffb3';
      context.lineWidth = 2;
      for (let i = 0; i < 28; i++) {
        const a = (i / 28) * Math.PI * 2;
        const r = 40 + i * 7;
        const x1 = cx + Math.cos(a) * 20;
        const y1 = cy + Math.sin(a) * 12;
        const x2 = cx + Math.cos(a) * r;
        const y2 = cy + Math.sin(a) * r * 0.35;
        for (let k = 0; k < FOLDS; k++) {
          const rot = (k / FOLDS) * Math.PI * 2;
          const c = Math.cos(rot);
          const s = Math.sin(rot);
          const map = (x: number, y: number) => ({
            x: cx + (x - cx) * c - (y - cy) * s,
            y: cy + (x - cx) * s + (y - cy) * c,
          });
          const p1 = map(x1, y1);
          const p2 = map(x2, y2);
          context.beginPath();
          context.moveTo(p1.x, p1.y);
          context.lineTo(p2.x, p2.y);
          context.stroke();
        }
      }
    };

    resize();
    window.addEventListener('resize', resize);
    return () => window.removeEventListener('resize', resize);
  }, []);

  const strokeSymmetric = (
    ctx: CanvasRenderingContext2D,
    cx: number,
    cy: number,
    x2: number,
    y2: number,
    color: string,
  ) => {
    const last = lastRef.current;
    if (!last) return;
    const dx1 = last.x - cx;
    const dy1 = last.y - cy;
    const dx2 = x2 - cx;
    const dy2 = y2 - cy;
    ctx.strokeStyle = color;
    ctx.lineWidth = 2.2;
    ctx.lineCap = 'round';
    ctx.shadowBlur = 14;
    ctx.shadowColor = color;
    for (let i = 0; i < FOLDS; i++) {
      const rot = (i / FOLDS) * Math.PI * 2;
      const c = Math.cos(rot);
      const s = Math.sin(rot);
      ctx.beginPath();
      ctx.moveTo(cx + dx1 * c - dy1 * s, cy + dx1 * s + dy1 * c);
      ctx.lineTo(cx + dx2 * c - dy2 * s, cy + dx2 * s + dy2 * c);
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(cx + dx1 * c + dy1 * s, cy - dx1 * s + dy1 * c);
      ctx.lineTo(cx + dx2 * c + dy2 * s, cy - dx2 * s + dy2 * c);
      ctx.stroke();
    }
  };

  return (
    <main className="relative h-screen w-full overflow-hidden bg-[#050508]">
      <canvas
        ref={canvasRef}
        className="absolute inset-0 cursor-crosshair"
        onPointerDown={(e) => {
          const r = e.currentTarget.getBoundingClientRect();
          lastRef.current = { x: e.clientX - r.left, y: e.clientY - r.top };
          e.currentTarget.setPointerCapture(e.pointerId);
        }}
        onPointerMove={(e) => {
          if (!lastRef.current || !e.currentTarget.hasPointerCapture(e.pointerId)) return;
          const canvas = canvasRef.current;
          const ctx = canvas?.getContext('2d');
          if (!ctx) return;
          const r = e.currentTarget.getBoundingClientRect();
          const x = e.clientX - r.left;
          const y = e.clientY - r.top;
          const hue = (x + y) % 360;
          strokeSymmetric(ctx, r.width / 2, r.height / 2, x, y, `hsl(${hue} 90% 70%)`);
          lastRef.current = { x, y };
        }}
        onPointerUp={() => {
          lastRef.current = null;
        }}
        onDoubleClick={() => {
          const canvas = canvasRef.current;
          const ctx = canvas?.getContext('2d');
          if (!ctx) return;
          ctx.setTransform(1, 0, 0, 1, 0, 0);
          const dpr = Math.min(window.devicePixelRatio, 2);
          ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
          ctx.fillStyle = '#050508';
          ctx.fillRect(0, 0, window.innerWidth, window.innerHeight);
        }}
      />
      <p className="pointer-events-none absolute bottom-8 left-0 right-0 text-center text-xs tracking-[0.25em] text-white/40">
        DRAG · DOUBLE CLICK CLEARS
      </p>
    </main>
  );
}
