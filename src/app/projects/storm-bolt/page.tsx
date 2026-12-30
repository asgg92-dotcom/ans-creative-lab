'use client';

import { useEffect, useRef, useState } from 'react';
import { ControlDock, SliderControl } from '@/components/experiments/ControlDock';

type Bolt = { points: { x: number; y: number }[]; life: number; hue: number };

function displace(start: { x: number; y: number }, end: { x: number; y: number }, spread: number, branch: number): { x: number; y: number }[] {
  const points = [start, end];
  for (let pass = 0; pass < 6; pass++) {
    for (let i = points.length - 1; i > 0; i--) {
      const a = points[i - 1];
      const b = points[i];
      const mid = { x: (a.x + b.x) / 2 + (Math.random() - 0.5) * spread, y: (a.y + b.y) / 2 + (Math.random() - 0.5) * spread };
      points.splice(i, 0, mid);
      if (Math.random() < branch && pass > 2) {
        points.push(mid, { x: mid.x + (Math.random() - 0.5) * 80, y: mid.y + 40 + Math.random() * 80 });
      }
    }
    spread *= 0.55;
  }
  return points;
}

export default function StormBoltPage() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const bolts = useRef<Bolt[]>([]);
  const settings = useRef({ spread: 50, branch: 0.18 });
  const [spread, setSpread] = useState(50);
  const [branch, setBranch] = useState(0.18);
  settings.current = { spread, branch };

  const strike = (x: number, y: number) => {
    bolts.current.push({
      points: displace({ x: innerWidth / 2, y: 0 }, { x, y }, settings.current.spread, settings.current.branch),
      life: 1,
      hue: 190 + Math.random() * 40,
    });
  };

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
      ctx.fillStyle = 'rgba(6, 8, 18, 0.28)';
      ctx.fillRect(0, 0, innerWidth, innerHeight);
      for (let i = 0; i < 70; i++) {
        const x = (i * 97) % innerWidth;
        const y = (performance.now() / 8 + i * 40) % innerHeight;
        ctx.fillStyle = 'rgba(180,200,230,0.25)';
        ctx.fillRect(x, y, 1, 10);
      }
      bolts.current = bolts.current.filter((bolt) => bolt.life > 0);
      for (const bolt of bolts.current) {
        bolt.life -= 0.02;
        ctx.strokeStyle = `hsla(${bolt.hue} 100% 75% / ${bolt.life})`;
        ctx.lineWidth = 2;
        ctx.shadowBlur = 18;
        ctx.shadowColor = '#9ad7ff';
        ctx.beginPath();
        bolt.points.forEach((point, index) => (index ? ctx.lineTo(point.x, point.y) : ctx.moveTo(point.x, point.y)));
        ctx.stroke();
        ctx.shadowBlur = 0;
      }
      raf = requestAnimationFrame(draw);
    };
    resize();
    strike(innerWidth / 2, innerHeight * 0.7);
    addEventListener('resize', resize);
    raf = requestAnimationFrame(draw);
    return () => {
      cancelAnimationFrame(raf);
      removeEventListener('resize', resize);
    };
  }, []);

  return (
    <main
      className="relative h-screen bg-[#060812]"
      onPointerDown={(event) => {
        const rect = event.currentTarget.getBoundingClientRect();
        strike(event.clientX - rect.left, event.clientY - rect.top);
      }}
    >
      <canvas ref={canvasRef} className="pointer-events-none h-full w-full" />
      <ControlDock>
        <SliderControl label="꺾임" value={spread} min={10} max={120} step={1} onChange={setSpread} />
        <SliderControl label="가지" value={branch} min={0} max={0.45} onChange={setBranch} />
      </ControlDock>
    </main>
  );
}
