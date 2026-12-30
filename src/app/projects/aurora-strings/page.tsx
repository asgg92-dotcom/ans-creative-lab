'use client';

import { useEffect, useRef, useState } from 'react';
import { ControlDock, SliderControl } from '@/components/experiments/ControlDock';

export default function AuroraStringsPage() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const mouse = useRef(0.5);
  const settings = useRef({ bands: 48, amp: 1 });
  const [bands, setBands] = useState(48);
  const [amp, setAmp] = useState(1);
  settings.current = { bands, amp };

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
      const t = now / 1000;
      const gradient = ctx.createLinearGradient(0, 0, 0, innerHeight);
      gradient.addColorStop(0, '#050814');
      gradient.addColorStop(1, '#08140f');
      ctx.fillStyle = gradient;
      ctx.fillRect(0, 0, innerWidth, innerHeight);
      const count = settings.current.bands;
      ctx.globalCompositeOperation = 'lighter';
      for (let i = 0; i < count; i++) {
        const x = ((i + 0.5) / count) * innerWidth;
        const shift = (mouse.current - 0.5) * 180 * (i / count);
        ctx.beginPath();
        for (let y = 0; y <= innerHeight; y += 8) {
          const n =
            Math.sin(y * 0.01 + t + i * 0.15) +
            Math.sin(y * 0.02 - t * 0.7 + i) * 0.5 +
            Math.sin(y * 0.004 + t * 0.3) * 0.8;
          const px = x + n * 28 * settings.current.amp + shift * (y / innerHeight);
          if (y === 0) ctx.moveTo(px, y);
          else ctx.lineTo(px, y);
        }
        ctx.strokeStyle = `hsla(${150 + (i / count) * 80} 80% 60% / 0.45)`;
        ctx.lineWidth = 2;
        ctx.stroke();
      }
      ctx.globalCompositeOperation = 'source-over';
      raf = requestAnimationFrame(draw);
    };
    resize();
    const move = (event: PointerEvent) => {
      mouse.current = event.clientX / innerWidth;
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
    <main className="relative h-screen bg-[#050814]">
      <canvas ref={canvasRef} className="h-full w-full" />
      <ControlDock>
        <SliderControl label="줄기" value={bands} min={12} max={80} step={1} onChange={setBands} />
        <SliderControl label="너울" value={amp} min={0.2} max={2.2} onChange={setAmp} />
      </ControlDock>
    </main>
  );
}
