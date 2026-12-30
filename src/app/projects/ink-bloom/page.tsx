'use client';

import { useEffect, useRef } from 'react';

type Drop = { x: number; y: number; born: number; hue: number };

export default function InkBloomPage() {
  const ref = useRef<HTMLCanvasElement>(null);
  const drops = useRef<Drop[]>([
    { x: 0.35, y: 0.45, born: performance.now() - 600, hue: 200 },
    { x: 0.62, y: 0.55, born: performance.now() - 200, hue: 330 },
  ]);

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
    };
    const draw = (now: number) => {
      ctx.fillStyle = '#f6f1e8';
      ctx.fillRect(0, 0, innerWidth, innerHeight);
      for (const drop of drops.current) {
        const age = Math.min(1, (now - drop.born) / 1600);
        const radius = 10 + age * 180;
        const g = ctx.createRadialGradient(drop.x * innerWidth, drop.y * innerHeight, 0, drop.x * innerWidth, drop.y * innerHeight, radius);
        g.addColorStop(0, `hsla(${drop.hue} 80% 40% / 0.85)`);
        g.addColorStop(1, `hsla(${drop.hue} 80% 40% / 0)`);
        ctx.fillStyle = g;
        ctx.beginPath();
        ctx.arc(drop.x * innerWidth, drop.y * innerHeight, radius, 0, Math.PI * 2);
        ctx.fill();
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
      onPointerDown={(e) => {
        const r = e.currentTarget.getBoundingClientRect();
        drops.current.push({
          x: (e.clientX - r.left) / r.width,
          y: (e.clientY - r.top) / r.height,
          born: performance.now(),
          hue: Math.random() * 360,
        });
      }}
    />
  );
}
