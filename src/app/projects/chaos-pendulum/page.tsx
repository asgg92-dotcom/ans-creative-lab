'use client';

import { useEffect, useRef, useState } from 'react';
import { ControlDock, SliderControl } from '@/components/experiments/ControlDock';

export default function ChaosPendulumPage() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const angle = useRef({ a: Math.PI / 2, b: Math.PI / 2, va: 0, vb: 0 });
  const settings = useRef({ g: 0.8, len: 1 });
  const [gravity, setGravity] = useState(0.8);
  const [len, setLen] = useState(1);
  settings.current = { g: gravity, len };

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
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
      const { a, b } = angle.current;
      const g = settings.current.g;
      const l = settings.current.len;
      const da =
        (-g * (2 * Math.sin(a) + Math.sin(a - 2 * b)) - 2 * Math.sin(a - b) * (angle.current.vb ** 2 * l + angle.current.va ** 2 * l * Math.cos(a - b))) /
        (l * (2 - Math.cos(2 * a - 2 * b)));
      const db =
        (2 * Math.sin(a - b) * (angle.current.va ** 2 * l * 2 + g * Math.cos(a) + angle.current.vb ** 2 * l * Math.cos(a - b))) /
        (l * (2 - Math.cos(2 * a - 2 * b)));
      angle.current.va += da * 0.12;
      angle.current.vb += db * 0.12;
      angle.current.va *= 0.9995;
      angle.current.vb *= 0.9995;
      angle.current.a += angle.current.va * 0.12;
      angle.current.b += angle.current.vb * 0.12;
      const originX = innerWidth / 2;
      const originY = 120;
      const arm = Math.min(innerWidth, innerHeight) * 0.22 * l;
      const x1 = originX + Math.sin(angle.current.a) * arm;
      const y1 = originY + Math.cos(angle.current.a) * arm;
      const x2 = x1 + Math.sin(angle.current.b) * arm;
      const y2 = y1 + Math.cos(angle.current.b) * arm;
      trail.push({ x: x2, y: y2 });
      if (trail.length > 400) trail.shift();
      ctx.fillStyle = 'rgba(12, 10, 14, 0.2)';
      ctx.fillRect(0, 0, innerWidth, innerHeight);
      ctx.beginPath();
      trail.forEach((point, index) => (index ? ctx.lineTo(point.x, point.y) : ctx.moveTo(point.x, point.y)));
      ctx.strokeStyle = '#ffb703';
      ctx.stroke();
      ctx.strokeStyle = '#f4f1ea';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(originX, originY);
      ctx.lineTo(x1, y1);
      ctx.lineTo(x2, y2);
      ctx.stroke();
      ctx.fillStyle = '#ff4d2e';
      ctx.beginPath();
      ctx.arc(x2, y2, 7, 0, Math.PI * 2);
      ctx.fill();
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
    <main
      className="relative h-screen bg-[#0c0a0e]"
      onPointerDown={(event) => {
        const rect = event.currentTarget.getBoundingClientRect();
        const x = event.clientX - rect.left - rect.width / 2;
        const y = event.clientY - rect.top - 120;
        angle.current.a = Math.atan2(x, y);
        angle.current.b = angle.current.a;
        angle.current.va = 0;
        angle.current.vb = 0;
      }}
    >
      <canvas ref={canvasRef} className="h-full w-full cursor-crosshair" />
      <ControlDock>
        <SliderControl label="중력" value={gravity} min={0.2} max={1.6} onChange={setGravity} />
        <SliderControl label="팔 길이" value={len} min={0.6} max={1.6} onChange={setLen} />
      </ControlDock>
    </main>
  );
}
