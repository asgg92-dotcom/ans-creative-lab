'use client';

import { useEffect, useRef, useState } from 'react';
import { ControlDock, SliderControl } from '@/components/experiments/ControlDock';

export default function LSystemTreePage() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const wind = useRef(0);
  const settings = useRef({ angle: 24, depth: 9 });
  const [angle, setAngle] = useState(24);
  const [depth, setDepth] = useState(9);
  settings.current = { angle, depth };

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
    const branch = (x: number, y: number, length: number, dir: number, level: number) => {
      if (level <= 0 || length < 2) return;
      const sway = wind.current * (settings.current.depth - level + 1) * 0.15;
      const nx = x + Math.cos(dir + sway) * length;
      const ny = y + Math.sin(dir + sway) * length;
      ctx.beginPath();
      ctx.moveTo(x, y);
      ctx.lineTo(nx, ny);
      ctx.strokeStyle = `hsl(${28 + level * 8} 45% ${18 + level * 4}%)`;
      ctx.lineWidth = level * 0.7;
      ctx.stroke();
      const turn = (settings.current.angle * Math.PI) / 180;
      branch(nx, ny, length * 0.72, dir - turn, level - 1);
      branch(nx, ny, length * 0.72, dir + turn, level - 1);
    };
    const draw = () => {
      ctx.fillStyle = '#f3efe6';
      ctx.fillRect(0, 0, innerWidth, innerHeight);
      branch(innerWidth / 2, innerHeight - 40, Math.min(innerWidth, innerHeight) * 0.18, -Math.PI / 2, Math.round(settings.current.depth));
      raf = requestAnimationFrame(draw);
    };
    resize();
    const move = (event: PointerEvent) => {
      wind.current = event.clientX / innerWidth - 0.5;
    };
    addEventListener('resize', resize);
    addEventListener('pointermove', move);
    raf = requestAnimationFrame(draw);
    return () => {
      cancelAnimationFrame(raf);
      removeEventListener('resize', resize);
      removeEventListener('pointermove', move);
    };
  }, []);

  return (
    <main className="relative h-screen bg-[#f3efe6]">
      <canvas ref={canvasRef} className="h-full w-full" />
      <ControlDock>
        <SliderControl label="가지 각도" value={angle} min={8} max={45} step={1} onChange={setAngle} />
        <SliderControl label="깊이" value={depth} min={4} max={11} step={1} onChange={setDepth} />
      </ControlDock>
    </main>
  );
}
