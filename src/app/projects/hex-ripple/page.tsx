'use client';

import { useEffect, useRef, useState } from 'react';
import { ControlDock, SliderControl } from '@/components/experiments/ControlDock';

export default function HexRipplePage() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const waves = useRef<{ x: number; y: number; born: number }[]>([]);
  const sizeRef = useRef(28);
  const [size, setSize] = useState(28);
  sizeRef.current = size;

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
    const hex = (x: number, y: number, radius: number) => {
      ctx.beginPath();
      for (let i = 0; i < 6; i++) {
        const a = (Math.PI / 3) * i + Math.PI / 6;
        const px = x + Math.cos(a) * radius;
        const py = y + Math.sin(a) * radius;
        if (i === 0) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
      }
      ctx.closePath();
    };
    const draw = (now: number) => {
      ctx.fillStyle = '#0b1020';
      ctx.fillRect(0, 0, innerWidth, innerHeight);
      const radius = sizeRef.current;
      const w = radius * 2;
      const h = Math.sqrt(3) * radius;
      for (let row = 0, y = radius; y < innerHeight + radius; row++, y += h) {
        for (let col = 0, x = radius + (row % 2 ? w * 0.75 : 0); x < innerWidth + radius; col++, x += w * 1.5) {
          let lift = 0;
          for (const wave of waves.current) {
            const age = (now - wave.born) / 1000;
            const dist = Math.hypot(x - wave.x, y - wave.y);
            lift += Math.sin(dist * 0.04 - age * 6) * Math.exp(-age) * Math.exp(-dist / 280);
          }
          const wave = 1 + Math.max(0, lift) * 0.45;
          hex(x, y, radius * 0.92 * wave);
          ctx.fillStyle = `hsl(${210 + lift * 80} 70% ${12 + Math.max(0, lift) * 40}%)`;
          ctx.fill();
        }
      }
      waves.current = waves.current.filter((wave) => now - wave.born < 4000);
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
    <main className="relative h-screen bg-[#0b1020]">
      <canvas
        ref={canvasRef}
        className="h-full w-full cursor-crosshair"
        onPointerDown={(event) => {
          const rect = event.currentTarget.getBoundingClientRect();
          waves.current.push({ x: event.clientX - rect.left, y: event.clientY - rect.top, born: performance.now() });
        }}
      />
      <ControlDock>
        <SliderControl label="육각 크기" value={size} min={16} max={48} step={1} onChange={setSize} />
      </ControlDock>
    </main>
  );
}
