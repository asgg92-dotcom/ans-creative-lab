'use client';

import { useEffect, useRef, useState } from 'react';
import { ControlDock, SliderControl } from '@/components/experiments/ControlDock';

export default function CurlyCursorPage() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const mouse = useRef({ x: 640, y: 360 });
  const settings = useRef({ curl: 0.18, length: 180 });
  const [curl, setCurl] = useState(0.18);
  const [length, setLength] = useState(180);
  settings.current = { curl, length };

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    const points: { x: number; y: number }[] = [];
    let heading = 0;
    let raf = 0;
    const resize = () => {
      const dpr = Math.min(devicePixelRatio, 2);
      canvas.width = innerWidth * dpr;
      canvas.height = innerHeight * dpr;
      canvas.style.width = `${innerWidth}px`;
      canvas.style.height = `${innerHeight}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      mouse.current = { x: innerWidth / 2, y: innerHeight / 2 };
    };
    const draw = (now: number) => {
      ctx.fillStyle = '#07070b';
      ctx.fillRect(0, 0, innerWidth, innerHeight);
      const desired = Math.atan2(mouse.current.y - (points.at(-1)?.y ?? mouse.current.y), mouse.current.x - (points.at(-1)?.x ?? mouse.current.x));
      let delta = desired - heading;
      while (delta > Math.PI) delta -= Math.PI * 2;
      while (delta < -Math.PI) delta += Math.PI * 2;
      heading += delta * settings.current.curl;
      const last = points.at(-1) ?? mouse.current;
      points.push({ x: last.x + Math.cos(heading) * 6, y: last.y + Math.sin(heading) * 6 });
      const max = settings.current.length;
      while (points.length > max) points.shift();
      for (let i = 1; i < points.length; i++) {
        const t = i / points.length;
        ctx.beginPath();
        ctx.moveTo(points[i - 1].x, points[i - 1].y);
        ctx.lineTo(points[i].x, points[i].y);
        ctx.strokeStyle = `hsl(${(now / 20 + i * 2) % 360} 90% 62%)`;
        ctx.lineWidth = t * 16;
        ctx.lineCap = 'round';
        ctx.stroke();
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
  }, []);

  return (
    <main className="relative h-screen bg-[#07070b]">
      <canvas ref={canvasRef} className="h-full w-full" />
      <ControlDock>
        <SliderControl label="말림" value={curl} min={0.04} max={0.5} onChange={setCurl} />
        <SliderControl label="길이" value={length} min={40} max={320} step={1} onChange={setLength} />
      </ControlDock>
    </main>
  );
}
