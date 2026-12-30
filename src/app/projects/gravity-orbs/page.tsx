'use client';

import { useEffect, useRef } from 'react';

type Orb = { x: number; y: number; vx: number; vy: number };

export default function GravityOrbsPage() {
  const ref = useRef<HTMLCanvasElement>(null);
  const orbs = useRef<Orb[]>([]);
  const mouse = useRef({ x: 0, y: 0 });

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
      if (orbs.current.length === 0) {
        orbs.current = Array.from({ length: 7 }, (_, i) => ({
          x: innerWidth * (0.2 + i * 0.1),
          y: innerHeight * 0.5,
          vx: 0,
          vy: 0,
        }));
        mouse.current = { x: innerWidth / 2, y: innerHeight / 2 };
      }
    };
    const draw = () => {
      ctx.fillStyle = 'rgba(7, 8, 12, 0.25)';
      ctx.fillRect(0, 0, innerWidth, innerHeight);
      orbs.current.forEach((orb, i) => {
        const dx = mouse.current.x - orb.x;
        const dy = mouse.current.y - orb.y;
        const ox = orb.x;
        const oy = orb.y;
        orb.vx += dx * 0.0008;
        orb.vy += dy * 0.0008;
        orb.vx *= 0.96;
        orb.vy *= 0.96;
        orb.x += orb.vx;
        orb.y += orb.vy;
        ctx.strokeStyle = ['#fff', '#ff4d2e', '#f2c14e', '#8ecae6', '#1f8a5b', '#2f6fed', '#f4f1ea'][i];
        ctx.globalAlpha = 0.35;
        ctx.beginPath();
        ctx.moveTo(ox, oy);
        ctx.lineTo(orb.x, orb.y);
        ctx.lineWidth = 6 + i;
        ctx.stroke();
        ctx.globalAlpha = 1;
        ctx.beginPath();
        ctx.arc(orb.x, orb.y, 18 + i * 4, 0, Math.PI * 2);
        ctx.fillStyle = ['#fff', '#ff4d2e', '#f2c14e', '#8ecae6', '#1f8a5b', '#2f6fed', '#f4f1ea'][i];
        ctx.fill();
      });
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
        const r = e.currentTarget.getBoundingClientRect();
        mouse.current = { x: e.clientX - r.left, y: e.clientY - r.top };
      }}
    />
  );
}
