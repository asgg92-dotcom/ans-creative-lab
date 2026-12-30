'use client';

import { useEffect, useRef, useState } from 'react';
import { ControlDock, SliderControl } from '@/components/experiments/ControlDock';

export default function TruchetTidePage() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const mouse = useRef({ x: -1, y: -1 });
  const tiles = useRef<number[]>([]);
  const settings = useRef({ size: 48, weight: 6 });
  const [size, setSize] = useState(48);
  const [weight, setWeight] = useState(6);
  settings.current = { size, weight };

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
      const cols = Math.ceil(innerWidth / settings.current.size);
      const rows = Math.ceil(innerHeight / settings.current.size);
      tiles.current = Array.from({ length: cols * rows }, () => (Math.random() > 0.5 ? 1 : 0));
    };
    const arc = (x: number, y: number, radius: number, a: number, b: number) => {
      ctx.beginPath();
      ctx.arc(x, y, radius, a, b);
      ctx.stroke();
    };
    const draw = (now: number) => {
      const cell = settings.current.size;
      ctx.fillStyle = '#10141a';
      ctx.fillRect(0, 0, innerWidth, innerHeight);
      ctx.lineWidth = settings.current.weight;
      ctx.lineCap = 'round';
      const cols = Math.ceil(innerWidth / cell);
      let i = 0;
      for (let y = 0; y < innerHeight; y += cell) {
        for (let x = 0; x < innerWidth; x += cell) {
          const dist = Math.hypot(x - mouse.current.x, y - mouse.current.y);
          const flip = dist < 140 ? 1 : tiles.current[i % tiles.current.length];
          const pulse = 0.5 + 0.5 * Math.sin(now / 600 + i * 0.2);
          ctx.strokeStyle = `hsl(${190 + pulse * 40} 50% 70%)`;
          if (flip) {
            arc(x, y, cell / 2, 0, Math.PI / 2);
            arc(x + cell, y + cell, cell / 2, Math.PI, Math.PI * 1.5);
          } else {
            arc(x + cell, y, cell / 2, Math.PI / 2, Math.PI);
            arc(x, y + cell, cell / 2, -Math.PI / 2, 0);
          }
          i++;
          if (i > cols * 80) break;
        }
      }
      raf = requestAnimationFrame(draw);
    };
    resize();
    const move = (event: PointerEvent) => {
      mouse.current = { x: event.clientX, y: event.clientY };
    };
    addEventListener('pointermove', move);
    addEventListener('resize', resize);
    raf = requestAnimationFrame(draw);
    return () => {
      cancelAnimationFrame(raf);
      removeEventListener('pointermove', move);
      removeEventListener('resize', resize);
    };
  }, [size]);

  return (
    <main className="relative h-screen bg-[#10141a]">
      <canvas ref={canvasRef} className="h-full w-full" />
      <ControlDock>
        <SliderControl label="칸" value={size} min={28} max={80} step={2} onChange={setSize} />
        <SliderControl label="선" value={weight} min={2} max={14} step={1} onChange={setWeight} />
      </ControlDock>
    </main>
  );
}
