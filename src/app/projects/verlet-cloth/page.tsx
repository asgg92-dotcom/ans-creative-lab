'use client';

import { useEffect, useRef, useState } from 'react';
import { ControlDock, SliderControl } from '@/components/experiments/ControlDock';

type Point = { x: number; y: number; ox: number; oy: number; px: number; py: number; pin: boolean };

export default function VerletClothPage() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const gravityRef = useRef(0.35);
  const drag = useRef<Point | null>(null);
  const mouseX = useRef(0);
  const [gravity, setGravity] = useState(0.35);
  gravityRef.current = gravity;

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    const cols = 28;
    const rows = 18;
    const gap = 18;
    const points: Point[] = [];
    const links: [number, number][] = [];
    let raf = 0;
    const build = () => {
      points.length = 0;
      links.length = 0;
      const ox = innerWidth / 2 - ((cols - 1) * gap) / 2;
      const oy = 90;
      for (let y = 0; y < rows; y++) {
        for (let x = 0; x < cols; x++) {
          const px = ox + x * gap;
          const py = oy + y * gap;
          points.push({ x: px, y: py, ox: px, oy: py, px, py, pin: y === 0 });
          const i = y * cols + x;
          if (x > 0) links.push([i - 1, i]);
          if (y > 0) links.push([i - cols, i]);
        }
      }
    };
    const resize = () => {
      const dpr = Math.min(devicePixelRatio, 2);
      canvas.width = innerWidth * dpr;
      canvas.height = innerHeight * dpr;
      canvas.style.width = `${innerWidth}px`;
      canvas.style.height = `${innerHeight}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      build();
    };
    const draw = () => {
      for (const point of points) {
        if (point.pin || point === drag.current) continue;
        const vx = (point.x - point.px) * 0.98;
        const vy = (point.y - point.py) * 0.98;
        point.px = point.x;
        point.py = point.y;
        point.x += vx + (mouseX.current - innerWidth / 2) * 0.002;
        point.y += vy + gravityRef.current;
      }
      for (let n = 0; n < 4; n++) {
        for (const [ia, ib] of links) {
          const a = points[ia];
          const b = points[ib];
          const dx = b.x - a.x;
          const dy = b.y - a.y;
          const dist = Math.hypot(dx, dy) || 1;
          const diff = (dist - gap) / dist / 2;
          if (!a.pin && a !== drag.current) {
            a.x += dx * diff;
            a.y += dy * diff;
          }
          if (!b.pin && b !== drag.current) {
            b.x -= dx * diff;
            b.y -= dy * diff;
          }
        }
      }
      ctx.fillStyle = '#10141c';
      ctx.fillRect(0, 0, innerWidth, innerHeight);
      ctx.strokeStyle = '#d7e2f2';
      ctx.lineWidth = 1;
      ctx.beginPath();
      for (const [ia, ib] of links) {
        ctx.moveTo(points[ia].x, points[ia].y);
        ctx.lineTo(points[ib].x, points[ib].y);
      }
      ctx.stroke();
      raf = requestAnimationFrame(draw);
    };
    const move = (event: PointerEvent) => {
      mouseX.current = event.clientX;
      if (!drag.current) return;
      const rect = canvas.getBoundingClientRect();
      drag.current.x = event.clientX - rect.left;
      drag.current.y = event.clientY - rect.top;
    };
    const down = (event: PointerEvent) => {
      const rect = canvas.getBoundingClientRect();
      const x = event.clientX - rect.left;
      const y = event.clientY - rect.top;
      drag.current = points.reduce((best, point) => (Math.hypot(point.x - x, point.y - y) < Math.hypot(best.x - x, best.y - y) ? point : best));
    };
    resize();
    canvas.addEventListener('pointerdown', down);
    addEventListener('pointermove', move);
    addEventListener('pointerup', () => {
      drag.current = null;
    });
    addEventListener('resize', resize);
    raf = requestAnimationFrame(draw);
    return () => {
      cancelAnimationFrame(raf);
      removeEventListener('resize', resize);
    };
  }, []);

  return (
    <main className="relative h-screen bg-[#10141c]">
      <canvas ref={canvasRef} className="h-full w-full cursor-grab" />
      <ControlDock>
        <SliderControl label="중력" value={gravity} min={0} max={1.2} onChange={setGravity} />
      </ControlDock>
    </main>
  );
}
