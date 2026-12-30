'use client';

import { useEffect, useRef, useState } from 'react';
import { ControlDock, SliderControl } from '@/components/experiments/ControlDock';

export default function HarmonographPage() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const phase = useRef(0);
  const settings = useRef({ decay: 0.002, freq: 3 });
  const [decay, setDecay] = useState(0.002);
  const [freq, setFreq] = useState(3);
  settings.current = { decay, freq };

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
    const draw = () => {
      ctx.fillStyle = '#f4efe4';
      ctx.fillRect(0, 0, innerWidth, innerHeight);
      const cx = innerWidth / 2;
      const cy = innerHeight / 2;
      const scale = Math.min(innerWidth, innerHeight) * 0.28;
      const f = settings.current.freq;
      const d = settings.current.decay;
      ctx.beginPath();
      for (let i = 0; i < 1800; i++) {
        const t = i * 0.02;
        const fade = Math.exp(-d * t * 20);
        const x = cx + scale * fade * (Math.sin(f * t + phase.current) + Math.sin((f + 1) * t));
        const y = cy + scale * fade * (Math.sin((f + 0.5) * t) + Math.cos((f * 1.5) * t + phase.current));
        if (i === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }
      ctx.strokeStyle = '#1d3557';
      ctx.lineWidth = 1.1;
      ctx.stroke();
      raf = requestAnimationFrame(draw);
    };
    resize();
    const move = (event: PointerEvent) => {
      phase.current = (event.clientX / innerWidth) * Math.PI * 2;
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
    <main className="relative h-screen bg-[#f4efe4]">
      <canvas ref={canvasRef} className="h-full w-full" />
      <ControlDock>
        <SliderControl label="감쇠" value={decay} min={0} max={0.01} step={0.0001} onChange={setDecay} />
        <SliderControl label="진동수" value={freq} min={1} max={7} step={0.1} onChange={setFreq} />
      </ControlDock>
    </main>
  );
}
