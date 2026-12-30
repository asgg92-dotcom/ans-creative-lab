'use client';

import { useEffect, useRef } from 'react';

export default function RibbonTrailPage() {
  const ref = useRef<HTMLCanvasElement>(null);
  const pts = useRef<{ x: number; y: number }[]>([]);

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
    const draw = () => {
      ctx.fillStyle = '#090909';
      ctx.fillRect(0, 0, innerWidth, innerHeight);
      const points = pts.current;
      if (points.length > 1) {
        ctx.beginPath();
        ctx.moveTo(points[0].x, points[0].y);
        for (let i = 1; i < points.length; i++) ctx.lineTo(points[i].x, points[i].y);
        ctx.strokeStyle = '#fff';
        ctx.lineWidth = 18;
        ctx.lineCap = 'round';
        ctx.lineJoin = 'round';
        ctx.stroke();
        ctx.strokeStyle = '#ff4d2e';
        ctx.lineWidth = 4;
        ctx.stroke();
      }
      raf = requestAnimationFrame(draw);
    };
    resize();
    pts.current = Array.from({ length: 24 }, (_, i) => ({
      x: innerWidth * (0.2 + i * 0.025),
      y: innerHeight * 0.5 + Math.sin(i * 0.45) * 80,
    }));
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
        const r = e.currentTarget.getBoundingClientRect();
        pts.current.push({ x: e.clientX - r.left, y: e.clientY - r.top });
        if (pts.current.length > 80) pts.current.shift();
      }}
    />
  );
}
