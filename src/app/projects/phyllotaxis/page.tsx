'use client';

import { useEffect, useRef, useState } from 'react';
import { ControlDock, SliderControl } from '@/components/experiments/ControlDock';

export default function PhyllotaxisPage() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const settings = useRef({ angle: 137.5, count: 700 });
  const [angle, setAngle] = useState(137.5);
  const [count, setCount] = useState(700);
  settings.current = { angle, count };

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
      ctx.fillStyle = '#0c0a09';
      ctx.fillRect(0, 0, innerWidth, innerHeight);
      const cx = innerWidth / 2;
      const cy = innerHeight / 2;
      const turn = (settings.current.angle * Math.PI) / 180;
      const scale = Math.min(innerWidth, innerHeight) / 48;
      for (let i = 0; i < settings.current.count; i++) {
        const a = i * turn + now / 8000;
        const radius = scale * Math.sqrt(i);
        if (i > 8 && i % 5 === 0) {
          const b = i - 8;
          const ba = b * turn + now / 8000;
          const br = scale * Math.sqrt(b);
          ctx.strokeStyle = 'rgba(255,255,255,0.08)';
          ctx.beginPath();
          ctx.moveTo(cx + Math.cos(a) * radius, cy + Math.sin(a) * radius);
          ctx.lineTo(cx + Math.cos(ba) * br, cy + Math.sin(ba) * br);
          ctx.stroke();
        }
        ctx.beginPath();
        ctx.arc(cx + Math.cos(a) * radius, cy + Math.sin(a) * radius, 2.2 + (i / settings.current.count) * 2, 0, Math.PI * 2);
        ctx.fillStyle = `hsl(${(i * 0.4) % 360} 75% 58%)`;
        ctx.fill();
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
    <main className="relative h-screen bg-[#0c0a09]">
      <canvas ref={canvasRef} className="h-full w-full" />
      <ControlDock>
        <SliderControl label="각도" value={angle} min={120} max={160} step={0.1} onChange={setAngle} />
        <SliderControl label="씨앗 수" value={count} min={120} max={1400} step={10} onChange={setCount} />
      </ControlDock>
    </main>
  );
}
