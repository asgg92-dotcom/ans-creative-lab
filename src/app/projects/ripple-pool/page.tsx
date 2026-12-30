'use client';

import { useEffect, useRef } from 'react';

type Ring = { x: number; y: number; born: number };

export default function RipplePoolPage() {
  const ref = useRef<HTMLCanvasElement>(null);
  const rings = useRef<Ring[]>([]);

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
      if (rings.current.length === 0) {
        rings.current.push({ x: innerWidth / 2, y: innerHeight / 2, born: performance.now() - 400 });
      }
    };
    const draw = (now: number) => {
      ctx.fillStyle = '#061018';
      ctx.fillRect(0, 0, innerWidth, innerHeight);
      rings.current = rings.current.filter((ring) => now - ring.born < 2800);
      for (const ring of rings.current) {
        const age = (now - ring.born) / 2800;
        ctx.beginPath();
        ctx.arc(ring.x, ring.y, 20 + age * Math.min(innerWidth, innerHeight) * 0.55, 0, Math.PI * 2);
        ctx.strokeStyle = `rgba(180, 230, 255, ${1 - age})`;
        ctx.lineWidth = 2 + (1 - age) * 4;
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
      className="h-screen w-full cursor-crosshair bg-[#061018]"
      onPointerDown={(e) => {
        const r = e.currentTarget.getBoundingClientRect();
        rings.current.push({ x: e.clientX - r.left, y: e.clientY - r.top, born: performance.now() });
      }}
    />
  );
}
