'use client';

import { useEffect, useRef, useState } from 'react';
import { ControlDock, SliderControl } from '@/components/experiments/ControlDock';

const COLS = 48;
const ROWS = 28;

export default function GameOfLifePage() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const grid = useRef<Uint8Array>(new Uint8Array(COLS * ROWS));
  const speedRef = useRef(8);
  const aliveRef = useRef(true);
  const [speed, setSpeed] = useState(8);
  const [alive, setAlive] = useState(true);
  speedRef.current = speed;
  aliveRef.current = alive;

  const paint = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    ctx.fillStyle = '#10120f';
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    const cw = canvas.width / COLS;
    const ch = canvas.height / ROWS;
    ctx.fillStyle = '#d6ff4a';
    for (let i = 0; i < grid.current.length; i++) {
      if (!grid.current[i]) continue;
      const x = (i % COLS) * cw;
      const y = Math.floor(i / COLS) * ch;
      ctx.fillRect(x + 1, y + 1, cw - 2, ch - 2);
    }
  };

  const step = () => {
    const next = new Uint8Array(grid.current.length);
    const at = (x: number, y: number) => grid.current[((y + ROWS) % ROWS) * COLS + ((x + COLS) % COLS)];
    for (let y = 0; y < ROWS; y++) {
      for (let x = 0; x < COLS; x++) {
        let n = 0;
        for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) if (dx || dy) n += at(x + dx, y + dy);
        const current = at(x, y);
        next[y * COLS + x] = current ? (n === 2 || n === 3 ? 1 : 0) : n === 3 ? 1 : 0;
      }
    }
    grid.current = next;
    paint();
  };

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const resize = () => {
      canvas.width = innerWidth;
      canvas.height = innerHeight;
      paint();
    };
    for (let i = 0; i < grid.current.length; i++) grid.current[i] = Math.random() > 0.72 ? 1 : 0;
    resize();
    let frame = 0;
    let raf = 0;
    const loop = () => {
      frame++;
      if (aliveRef.current && frame % speedRef.current === 0) step();
      raf = requestAnimationFrame(loop);
    };
    raf = requestAnimationFrame(loop);
    addEventListener('resize', resize);
    return () => {
      cancelAnimationFrame(raf);
      removeEventListener('resize', resize);
    };
  }, []);

  return (
    <main className="relative h-screen bg-[#10120f]">
      <canvas
        ref={canvasRef}
        className="h-full w-full cursor-crosshair"
        onPointerDown={(event) => {
          const rect = event.currentTarget.getBoundingClientRect();
          const x = Math.floor(((event.clientX - rect.left) / rect.width) * COLS);
          const y = Math.floor(((event.clientY - rect.top) / rect.height) * ROWS);
          const i = y * COLS + x;
          grid.current[i] = grid.current[i] ? 0 : 1;
          paint();
        }}
      />
      <ControlDock>
        <SliderControl label="느림" value={speed} min={1} max={20} step={1} onChange={setSpeed} />
        <button type="button" className="rounded-lg border border-white/20 py-2 text-sm" onClick={() => setAlive((value) => !value)}>
          {alive ? '일시정지' : '재생'}
        </button>
      </ControlDock>
    </main>
  );
}
