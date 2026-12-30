'use client';

import { useEffect, useRef } from 'react';

export default function ShockwaveLinePage() {
  const ref = useRef<HTMLCanvasElement>(null);
  const pulses = useRef<{ x: number; born: number }[]>([{ x: 0.5, born: performance.now() }]);

  useEffect(() => {
    const canvas = ref.current;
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
      ctx.fillStyle = '#0c0f14';
      ctx.fillRect(0, 0, innerWidth, innerHeight);
      ctx.beginPath();
      for (let i = 0; i <= innerWidth; i += 4) {
        let y = innerHeight * 0.5;
        for (const pulse of pulses.current) {
          const age = (now - pulse.born) / 1000;
          const dx = i - pulse.x * innerWidth;
          y += Math.sin(dx * 0.03 - age * 6) * Math.exp(-Math.abs(dx) / 180) * 70 * Math.exp(-age);
        }
        if (i === 0) ctx.moveTo(i, y);
        else ctx.lineTo(i, y);
      }
      ctx.strokeStyle = '#9ad1ff';
      ctx.lineWidth = 3;
      ctx.stroke();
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
    <canvas
      ref={ref}
      className="h-screen w-full cursor-crosshair"
      onPointerDown={(e) => {
        const r = e.currentTarget.getBoundingClientRect();
        pulses.current.push({ x: (e.clientX - r.left) / r.width, born: performance.now() });
      }}
    />
  );
}
