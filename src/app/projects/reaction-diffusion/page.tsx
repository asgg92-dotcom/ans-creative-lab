'use client';

import { useEffect, useRef, useState } from 'react';
import { ControlDock, SelectControl, SliderControl } from '@/components/experiments/ControlDock';

const PRESETS = {
  coral: { feed: 0.0545, kill: 0.062 },
  maze: { feed: 0.029, kill: 0.057 },
  spots: { feed: 0.035, kill: 0.065 },
  worms: { feed: 0.078, kill: 0.061 },
};

export default function ReactionDiffusionPage() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const feedRef = useRef(0.0545);
  const killRef = useRef(0.062);
  const [preset, setPreset] = useState<keyof typeof PRESETS>('coral');
  const [feed, setFeed] = useState(0.0545);
  const [kill, setKill] = useState(0.062);
  feedRef.current = feed;
  killRef.current = kill;

  useEffect(() => {
    const next = PRESETS[preset];
    setFeed(next.feed);
    setKill(next.kill);
  }, [preset]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    const cols = 180;
    const rows = 100;
    let a = new Float32Array(cols * rows).fill(1);
    let b = new Float32Array(cols * rows).fill(0);
    const seed = (cx: number, cy: number) => {
      for (let y = cy - 4; y < cy + 4; y++) {
        if (y < 0 || y >= rows) continue;
        for (let x = cx - 4; x < cx + 4; x++) {
          if (x < 0 || x >= cols) continue;
          b[y * cols + x] = 1;
        }
      }
    };
    const brush = { x: -1, y: -1, down: false };
    const paintBrush = () => {
      if (!brush.down) return;
      const cx = Math.floor(brush.x * cols);
      const cy = Math.floor(brush.y * rows);
      seed(cx, cy);
    };
    let raf = 0;
    const resize = () => {
      canvas.width = cols;
      canvas.height = rows;
      canvas.style.width = `${innerWidth}px`;
      canvas.style.height = `${innerHeight}px`;
    };
    const index = (x: number, y: number) => ((y + rows) % rows) * cols + ((x + cols) % cols);
    const draw = () => {
      paintBrush();
      const nextA = new Float32Array(a.length);
      const nextB = new Float32Array(b.length);
      const feedValue = feedRef.current;
      const killValue = killRef.current;
      for (let y = 0; y < rows; y++) {
        for (let x = 0; x < cols; x++) {
          const i = index(x, y);
          const laplace = (grid: Float32Array) =>
            grid[index(x - 1, y)] * 0.2 +
            grid[index(x + 1, y)] * 0.2 +
            grid[index(x, y - 1)] * 0.2 +
            grid[index(x, y + 1)] * 0.2 +
            grid[index(x - 1, y - 1)] * 0.05 +
            grid[index(x + 1, y - 1)] * 0.05 +
            grid[index(x - 1, y + 1)] * 0.05 +
            grid[index(x + 1, y + 1)] * 0.05 -
            grid[i];
          const abb = a[i] * b[i] * b[i];
          nextA[i] = a[i] + (0.2 * laplace(a) - abb + feedValue * (1 - a[i]));
          nextB[i] = b[i] + (0.1 * laplace(b) + abb - (killValue + feedValue) * b[i]);
        }
      }
      a = nextA;
      b = nextB;
      const image = ctx.createImageData(cols, rows);
      for (let i = 0; i < a.length; i++) {
        const value = Math.max(0, Math.min(1, a[i] - b[i]));
        image.data[i * 4] = 12 + value * 40;
        image.data[i * 4 + 1] = 18 + value * 180;
        image.data[i * 4 + 2] = 24 + value * 160;
        image.data[i * 4 + 3] = 255;
      }
      ctx.putImageData(image, 0, 0);
      raf = requestAnimationFrame(draw);
    };
    resize();
    seed(70, 50);
    seed(110, 48);
    const down = (event: PointerEvent) => {
      const rect = canvas.getBoundingClientRect();
      brush.down = true;
      brush.x = (event.clientX - rect.left) / rect.width;
      brush.y = (event.clientY - rect.top) / rect.height;
    };
    const move = (event: PointerEvent) => {
      if (!brush.down) return;
      const rect = canvas.getBoundingClientRect();
      brush.x = (event.clientX - rect.left) / rect.width;
      brush.y = (event.clientY - rect.top) / rect.height;
    };
    const up = () => {
      brush.down = false;
    };
    canvas.addEventListener('pointerdown', down);
    addEventListener('pointermove', move);
    addEventListener('pointerup', up);
    raf = requestAnimationFrame(draw);
    return () => {
      cancelAnimationFrame(raf);
      canvas.removeEventListener('pointerdown', down);
      removeEventListener('pointermove', move);
      removeEventListener('pointerup', up);
    };
  }, []);

  return (
    <main className="relative h-screen bg-[#0c1218]">
      <canvas ref={canvasRef} className="h-full w-full" style={{ imageRendering: 'auto' }} />
      <ControlDock>
        <SelectControl
          label="패턴"
          value={preset}
          options={[
            { value: 'coral', label: '산호' },
            { value: 'maze', label: '미로' },
            { value: 'spots', label: '점' },
            { value: 'worms', label: '벌레' },
          ]}
          onChange={(value) => setPreset(value as keyof typeof PRESETS)}
        />
        <SliderControl label="공급" value={feed} min={0.01} max={0.09} step={0.0005} onChange={setFeed} />
        <SliderControl label="소멸" value={kill} min={0.04} max={0.08} step={0.0005} onChange={setKill} />
      </ControlDock>
    </main>
  );
}
