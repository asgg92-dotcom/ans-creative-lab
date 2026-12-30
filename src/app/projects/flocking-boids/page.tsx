'use client';

import { useEffect, useRef, useState } from 'react';
import { ControlDock, SliderControl } from '@/components/experiments/ControlDock';

type Boid = { x: number; y: number; vx: number; vy: number };

export default function FlockingBoidsPage() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const boids = useRef<Boid[]>([]);
  const settings = useRef({ sep: 1.2, ali: 0.8, coh: 0.6 });
  const mouseRef = useRef({ x: -9999, y: -9999 });
  const [sep, setSep] = useState(1.2);
  const [ali, setAli] = useState(0.8);
  const [coh, setCoh] = useState(0.6);
  settings.current = { sep, ali, coh };

  useEffect(() => {
    const canvas = canvasRef.current;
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
      if (boids.current.length === 0) {
        boids.current = Array.from({ length: 140 }, () => ({
          x: Math.random() * innerWidth,
          y: Math.random() * innerHeight,
          vx: Math.random() * 2 - 1,
          vy: Math.random() * 2 - 1,
        }));
      }
    };

    const draw = () => {
      const { sep: separation, ali: alignment, coh: cohesion } = settings.current;
      ctx.fillStyle = 'rgba(6, 8, 14, 0.28)';
      ctx.fillRect(0, 0, innerWidth, innerHeight);
      const list = boids.current;
      for (const boid of list) {
        let sx = 0;
        let sy = 0;
        let ax = 0;
        let ay = 0;
        let cx = 0;
        let cy = 0;
        let count = 0;
        for (const other of list) {
          if (other === boid) continue;
          const dx = boid.x - other.x;
          const dy = boid.y - other.y;
          const d = Math.hypot(dx, dy);
          if (d > 0 && d < 46) {
            sx += dx / d;
            sy += dy / d;
            ax += other.vx;
            ay += other.vy;
            cx += other.x;
            cy += other.y;
            count++;
          }
        }
        if (count) {
          boid.vx += (sx / count) * 0.05 * separation + (ax / count - boid.vx) * 0.02 * alignment + (cx / count - boid.x) * 0.0008 * cohesion;
          boid.vy += (sy / count) * 0.05 * separation + (ay / count - boid.vy) * 0.02 * alignment + (cy / count - boid.y) * 0.0008 * cohesion;
        }
        const mx = boid.x - mouseRef.current.x;
        const my = boid.y - mouseRef.current.y;
        const md = Math.hypot(mx, my);
        if (md > 0 && md < 140) {
          boid.vx += (mx / md) * 0.45;
          boid.vy += (my / md) * 0.45;
        }
        const speed = Math.hypot(boid.vx, boid.vy) || 1;
        boid.vx = (boid.vx / speed) * 2.2;
        boid.vy = (boid.vy / speed) * 2.2;
        boid.x = (boid.x + boid.vx + innerWidth) % innerWidth;
        boid.y = (boid.y + boid.vy + innerHeight) % innerHeight;
        const angle = Math.atan2(boid.vy, boid.vx);
        ctx.save();
        ctx.translate(boid.x, boid.y);
        ctx.rotate(angle);
        ctx.beginPath();
        ctx.moveTo(10, 0);
        ctx.lineTo(-6, 4);
        ctx.lineTo(-6, -4);
        ctx.closePath();
        ctx.fillStyle = '#e8f1ff';
        ctx.fill();
        ctx.restore();
      }
      raf = requestAnimationFrame(draw);
    };

    resize();
    const move = (event: PointerEvent) => {
      mouseRef.current = { x: event.clientX, y: event.clientY };
    };
    addEventListener('pointermove', move);
    addEventListener('resize', resize);
    raf = requestAnimationFrame(draw);
    return () => {
      cancelAnimationFrame(raf);
      removeEventListener('pointermove', move);
      removeEventListener('resize', resize);
    };
  }, []);

  return (
    <main className="relative h-screen bg-[#06080e]">
      <canvas ref={canvasRef} className="h-full w-full" />
      <ControlDock>
        <SliderControl label="흩어짐" value={sep} min={0} max={2.5} onChange={setSep} />
        <SliderControl label="정렬" value={ali} min={0} max={2.5} onChange={setAli} />
        <SliderControl label="응집" value={coh} min={0} max={2.5} onChange={setCoh} />
      </ControlDock>
    </main>
  );
}
