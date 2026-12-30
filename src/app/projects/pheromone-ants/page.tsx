'use client';

import { useEffect, useRef, useState } from 'react';
import { ControlDock, SliderControl } from '@/components/experiments/ControlDock';

type Ant = { x: number; y: number; a: number };

export default function PheromoneAntsPage() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const foods = useRef<{ x: number; y: number }[]>([]);
  const settings = useRef({ count: 80, decay: 0.992 });
  const [count, setCount] = useState(80);
  const [decay, setDecay] = useState(0.992);
  settings.current = { count, decay };

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    const cols = 160;
    const rows = 90;
    let scent = new Float32Array(cols * rows);
    const ants: Ant[] = Array.from({ length: 120 }, () => ({
      x: Math.random() * cols,
      y: Math.random() * rows,
      a: Math.random() * Math.PI * 2,
    }));
    let raf = 0;
    const resize = () => {
      canvas.width = cols;
      canvas.height = rows;
      canvas.style.width = `${innerWidth}px`;
      canvas.style.height = `${innerHeight}px`;
    };
    const cell = (x: number, y: number) => (Math.floor(y) % rows) * cols + (Math.floor(x) % cols);
    const draw = () => {
      for (let i = 0; i < scent.length; i++) scent[i] *= settings.current.decay;
      for (const food of foods.current) scent[cell((food.x / innerWidth) * cols, (food.y / innerHeight) * rows)] = 1;
      const active = ants.slice(0, settings.current.count);
      for (const ant of active) {
        let best = ant.a;
        let bestValue = -1;
        for (const turn of [-0.4, 0, 0.4]) {
          const a = ant.a + turn;
          const value = scent[cell(ant.x + Math.cos(a) * 2, ant.y + Math.sin(a) * 2)] ?? 0;
          if (value > bestValue) {
            bestValue = value;
            best = a;
          }
        }
        ant.a = best + (Math.random() - 0.5) * 0.3;
        ant.x = (ant.x + Math.cos(ant.a) * 0.6 + cols) % cols;
        ant.y = (ant.y + Math.sin(ant.a) * 0.6 + rows) % rows;
        scent[cell(ant.x, ant.y)] = Math.min(1, scent[cell(ant.x, ant.y)] + 0.2);
      }
      const image = ctx.createImageData(cols, rows);
      for (let i = 0; i < scent.length; i++) {
        const v = scent[i];
        image.data[i * 4] = 20 + v * 200;
        image.data[i * 4 + 1] = 30 + v * 80;
        image.data[i * 4 + 2] = 16;
        image.data[i * 4 + 3] = 255;
      }
      ctx.putImageData(image, 0, 0);
      raf = requestAnimationFrame(draw);
    };
    resize();
    raf = requestAnimationFrame(draw);
    return () => cancelAnimationFrame(raf);
  }, []);

  return (
    <main
      className="relative h-screen bg-[#14110c]"
      onPointerDown={(event) => {
        const rect = event.currentTarget.getBoundingClientRect();
        foods.current.push({ x: event.clientX - rect.left, y: event.clientY - rect.top });
      }}
    >
      <canvas ref={canvasRef} className="pointer-events-none h-full w-full" />
      <ControlDock>
        <SliderControl label="개미" value={count} min={10} max={120} step={1} onChange={setCount} />
        <SliderControl label="자국 유지" value={decay} min={0.96} max={0.999} step={0.001} onChange={setDecay} />
      </ControlDock>
    </main>
  );
}
