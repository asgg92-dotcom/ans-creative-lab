'use client';

import { useEffect, useRef, useState } from 'react';
import { ControlDock, SliderControl } from '@/components/experiments/ControlDock';

export default function RoseStringsPage() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const factor = useRef(2);
  const settings = useRef({ points: 220, width: 1 });
  const [points, setPoints] = useState(220);
  const [width, setWidth] = useState(1);
  settings.current = { points, width };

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
    };
    const draw = (now: number) => {
      ctx.fillStyle = '#07070c';
      ctx.fillRect(0, 0, innerWidth, innerHeight);
      const count = settings.current.points;
      const radius = Math.min(innerWidth, innerHeight) * 0.38;
      const cx = innerWidth / 2;
      const cy = innerHeight / 2;
      const spin = now / 8000;
      const at = (index: number) => {
        const angle = (index / count) * Math.PI * 2 + spin;
        return { x: cx + Math.cos(angle) * radius, y: cy + Math.sin(angle) * radius };
      };
      ctx.lineWidth = settings.current.width;
      for (let i = 0; i < count; i++) {
        const a = at(i);
        const b = at(Math.floor(i * factor.current) % count);
        ctx.strokeStyle = `hsla(${(i / count) * 360} 80% 65% / 0.55)`;
        ctx.beginPath();
        ctx.moveTo(a.x, a.y);
        ctx.lineTo(b.x, b.y);
        ctx.stroke();
      }
      raf = requestAnimationFrame(draw);
    };
    resize();
    const move = (event: PointerEvent) => {
      factor.current = 2 + (event.clientX / innerWidth) * 48;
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
    <main className="relative h-screen bg-[#07070c]">
      <canvas ref={canvasRef} className="h-full w-full" />
      <ControlDock>
        <SliderControl label="점" value={points} min={40} max={360} step={1} onChange={setPoints} />
        <SliderControl label="선" value={width} min={0.4} max={2.4} onChange={setWidth} />
      </ControlDock>
    </main>
  );
}
