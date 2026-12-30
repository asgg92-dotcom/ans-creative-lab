'use client';

import { useEffect, useRef } from 'react';

type Drop = { x: number; y: number; s: number };

export default function RainWipePage() {
  const ref = useRef<HTMLCanvasElement>(null);
  const drops = useRef<Drop[]>([]);
  const wipe = useRef<{ x: number; y: number }[]>([]);

  useEffect(() => {
    const canvas = ref.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    let raf = 0;
    const resize = () => {
      const dpr = Math.min(devicePixelRatio, 2);
      canvas.width = innerWidth * dpr;
      canvas.height = innerHeight * dpr;
      canvas.style.width = `${innerWidth}px`;
      canvas.style.height = `${innerHeight}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      drops.current = Array.from({ length: 120 }, () => ({
        x: Math.random() * innerWidth,
        y: Math.random() * innerHeight,
        s: 4 + Math.random() * 8,
      }));
    };
    const draw = () => {
      ctx.fillStyle = '#101820';
      ctx.fillRect(0, 0, innerWidth, innerHeight);
      ctx.strokeStyle = '#9bd0ff';
      ctx.lineWidth = 1;
      for (const drop of drops.current) {
        drop.y += drop.s;
        if (drop.y > innerHeight) drop.y = -10;
        const cleared = wipe.current.some((p) => Math.hypot(p.x - drop.x, p.y - drop.y) < 50);
        if (cleared) continue;
        ctx.beginPath();
        ctx.moveTo(drop.x, drop.y);
        ctx.lineTo(drop.x, drop.y + 12);
        ctx.stroke();
      }
      raf = requestAnimationFrame(draw);
    };
    resize();
    addEventListener('resize', resize);
    raf = requestAnimationFrame(draw);
    return () => {
      cancelAnimationFrame(raf);
      removeEventListener('resize', resize);
    };
  }, []);

  return (
    <canvas
      ref={ref}
      className="h-screen w-full cursor-crosshair"
      onPointerMove={(e) => {
        if (e.buttons !== 1) return;
        const r = e.currentTarget.getBoundingClientRect();
        wipe.current.push({ x: e.clientX - r.left, y: e.clientY - r.top });
        if (wipe.current.length > 40) wipe.current.shift();
      }}
    />
  );
}
