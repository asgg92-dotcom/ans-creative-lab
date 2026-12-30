'use client';

import { useEffect, useRef, useState } from 'react';
import { ControlDock, SliderControl } from '@/components/experiments/ControlDock';

export default function LorenzAttractorPage() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const settings = useRef({ sigma: 10, rho: 28, beta: 2.667 });
  const [sigma, setSigma] = useState(10);
  const [rho, setRho] = useState(28);
  const [beta, setBeta] = useState(2.667);
  settings.current = { sigma, rho, beta };

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    let x = 0.1;
    let y = 0;
    let z = 0;
    const trail: { x: number; y: number }[] = [];
    let raf = 0;
    const resize = () => {
      const dpr = Math.min(devicePixelRatio, 2);
      canvas.width = innerWidth * dpr;
      canvas.height = innerHeight * dpr;
      canvas.style.width = `${innerWidth}px`;
      canvas.style.height = `${innerHeight}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    const draw = () => {
      const { sigma: s, rho: r, beta: b } = settings.current;
      const dt = 0.008;
      for (let i = 0; i < 8; i++) {
        const dx = s * (y - x);
        const dy = x * (r - z) - y;
        const dz = x * y - b * z;
        x += dx * dt;
        y += dy * dt;
        z += dz * dt;
        trail.push({ x: innerWidth / 2 + x * 12, y: innerHeight / 2 + (z - 25) * 10 });
      }
      while (trail.length > 2500) trail.shift();
      ctx.fillStyle = '#07060d';
      ctx.fillRect(0, 0, innerWidth, innerHeight);
      ctx.beginPath();
      ctx.lineWidth = 1.4;
      for (let index = 1; index < trail.length; index++) {
        ctx.strokeStyle = `hsl(${40 + (index / trail.length) * 40} 80% ${40 + (index / trail.length) * 25}%)`;
        ctx.beginPath();
        ctx.moveTo(trail[index - 1].x, trail[index - 1].y);
        ctx.lineTo(trail[index].x, trail[index].y);
        ctx.stroke();
      }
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
    <main className="relative h-screen bg-[#07060d]">
      <canvas ref={canvasRef} className="h-full w-full" />
      <ControlDock>
        <SliderControl label="시그마" value={sigma} min={4} max={20} step={0.1} onChange={setSigma} />
        <SliderControl label="로" value={rho} min={10} max={48} step={0.1} onChange={setRho} />
        <SliderControl label="베타" value={beta} min={1} max={6} step={0.01} onChange={setBeta} />
      </ControlDock>
    </main>
  );
}
