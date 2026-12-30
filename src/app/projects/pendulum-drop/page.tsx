'use client';

import { useEffect, useRef } from 'react';

interface Pendulum {
  x: number;
  length: number;
  angle: number;
  vel: number;
}

export default function PendulumDropPage() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const itemsRef = useRef<Pendulum[]>([
    { x: 0.28, length: 180, angle: 0.8, vel: 0 },
    { x: 0.5, length: 240, angle: -0.6, vel: 0 },
    { x: 0.72, length: 150, angle: 1.1, vel: 0 },
  ]);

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
      ctx.fillStyle = 'rgba(12, 12, 12, 0.25)';
      ctx.fillRect(0, 0, w, h);
      ctx.strokeStyle = '#2a2a2a';
      ctx.beginPath();
      ctx.moveTo(40, 72);
      ctx.lineTo(w - 40, 72);
      ctx.stroke();

      for (const p of itemsRef.current) {
        p.vel += -0.0022 * Math.sin(p.angle);
        p.vel *= 0.995;
        p.angle += p.vel;
        const ox = p.x * w;
        const oy = 72;
        const bx = ox + Math.sin(p.angle) * p.length;
        const by = oy + Math.cos(p.angle) * p.length;
        ctx.strokeStyle = '#f5f5f5';
        ctx.beginPath();
        ctx.moveTo(ox, oy);
        ctx.lineTo(bx, by);
        ctx.stroke();
        ctx.beginPath();
        ctx.arc(bx, by, 16, 0, Math.PI * 2);
        ctx.fillStyle = ['#ff7a45', '#f2c14e', '#7ddea5', '#7eb6ff', '#ffffff'][itemsRef.current.indexOf(p) % 5];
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
    <main className="relative h-screen w-full overflow-hidden bg-[#0c0c0c]">
      <canvas
        ref={canvasRef}
        className="absolute inset-0 cursor-crosshair"
        onClick={(e) => {
          const r = e.currentTarget.getBoundingClientRect();
          itemsRef.current.push({
            x: (e.clientX - r.left) / r.width,
            length: 120 + Math.random() * 180,
            angle: (Math.random() - 0.5) * 1.4,
            vel: 0,
          });
        }}
      />
      <p className="pointer-events-none absolute bottom-8 left-0 right-0 text-center text-xs tracking-[0.25em] text-white/40">
        CLICK
      </p>
    </main>
  );
}
