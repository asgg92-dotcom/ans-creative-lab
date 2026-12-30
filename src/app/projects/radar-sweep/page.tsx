'use client';

import { useEffect, useRef } from 'react';

interface Blip {
  angle: number;
  dist: number;
  born: number;
}

export default function RadarSweepPage() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const blipsRef = useRef<Blip[]>([
    { angle: 0.4, dist: 0.35, born: 0 },
    { angle: 2.2, dist: 0.62, born: 0 },
    { angle: 4.1, dist: 0.48, born: 0 },
  ]);
  const sweepRef = useRef(0);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    let raf = 0;

    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio, 2);
      canvas.width = window.innerWidth * dpr;
      canvas.height = window.innerHeight * dpr;
      canvas.style.width = `${window.innerWidth}px`;
      canvas.style.height = `${window.innerHeight}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    resize();
    window.addEventListener('resize', resize);

    const draw = () => {
      const w = window.innerWidth;
      const h = window.innerHeight;
      const cx = w / 2;
      const cy = h / 2;
      const radius = Math.min(w, h) * 0.36;
      sweepRef.current += 0.02;
      const sweep = sweepRef.current;

      ctx.fillStyle = 'rgba(3, 20, 12, 0.22)';
      ctx.fillRect(0, 0, w, h);

      ctx.strokeStyle = 'rgba(80,255,160,0.35)';
      ctx.lineWidth = 1;
      for (let i = 1; i <= 4; i++) {
        ctx.beginPath();
        ctx.arc(cx, cy, (radius * i) / 4, 0, Math.PI * 2);
        ctx.stroke();
      }
      ctx.beginPath();
      ctx.moveTo(cx - radius, cy);
      ctx.lineTo(cx + radius, cy);
      ctx.moveTo(cx, cy - radius);
      ctx.lineTo(cx, cy + radius);
      ctx.stroke();

      ctx.beginPath();
      ctx.moveTo(cx, cy);
      ctx.arc(cx, cy, radius, sweep - 0.7, sweep);
      ctx.closePath();
      ctx.fillStyle = 'rgba(80,255,160,0.16)';
      ctx.fill();
      ctx.beginPath();
      ctx.moveTo(cx, cy);
      ctx.lineTo(cx + Math.cos(sweep) * radius, cy + Math.sin(sweep) * radius);
      ctx.strokeStyle = 'rgba(160,255,190,0.9)';
      ctx.stroke();

      const now = performance.now();
      for (const blip of blipsRef.current) {
        const age = blip.born === 0 ? 1 : Math.max(0, 1 - (now - blip.born) / 8000);
        if (age <= 0) continue;
        const bx = cx + Math.cos(blip.angle) * blip.dist * radius;
        const by = cy + Math.sin(blip.angle) * blip.dist * radius;
        ctx.beginPath();
        ctx.arc(bx, by, 5, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(190,255,170,${0.35 + age * 0.65})`;
        ctx.fill();
      }

      raf = requestAnimationFrame(draw);
    };
    raf = requestAnimationFrame(draw);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener('resize', resize);
    };
  }, []);

  return (
    <main className="relative h-screen w-full overflow-hidden bg-[#03140c]">
      <canvas
        ref={canvasRef}
        className="absolute inset-0 cursor-crosshair"
        onClick={(e) => {
          const r = e.currentTarget.getBoundingClientRect();
          const cx = r.width / 2;
          const cy = r.height / 2;
          const x = e.clientX - r.left - cx;
          const y = e.clientY - r.top - cy;
          const radius = Math.min(r.width, r.height) * 0.36;
          const dist = Math.min(0.95, Math.hypot(x, y) / radius);
          blipsRef.current.push({
            angle: Math.atan2(y, x),
            dist,
            born: performance.now(),
          });
        }}
      />
      <p className="pointer-events-none absolute bottom-8 left-0 right-0 text-center text-xs tracking-[0.25em] text-emerald-100/40">
        CLICK
      </p>
    </main>
  );
}
