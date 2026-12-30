'use client';

import { useEffect, useRef, useState } from 'react';
import { ControlDock, SliderControl } from '@/components/experiments/ControlDock';

type Node = { x: number; y: number };

export default function DifferentialGrowthPage() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const nodes = useRef<Node[]>([]);
  const settings = useRef({ repel: 14, split: 10 });
  const [repel, setRepel] = useState(14);
  const [split, setSplit] = useState(10);
  settings.current = { repel, split };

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
      if (!nodes.current.length) {
        nodes.current = Array.from({ length: 24 }, (_, i) => {
          const a = (i / 24) * Math.PI * 2;
          return { x: innerWidth / 2 + Math.cos(a) * 40, y: innerHeight / 2 + Math.sin(a) * 40 };
        });
      }
    };
    const draw = () => {
      const list = nodes.current;
      const reach = settings.current.repel;
      for (let i = 0; i < list.length; i++) {
        for (let j = i + 1; j < list.length; j++) {
          const dx = list[j].x - list[i].x;
          const dy = list[j].y - list[i].y;
          const dist = Math.hypot(dx, dy) || 1;
          if (dist < reach) {
            const push = ((reach - dist) / dist) * 0.15;
            list[i].x -= dx * push;
            list[i].y -= dy * push;
            list[j].x += dx * push;
            list[j].y += dy * push;
          }
        }
      }
      if (list.length < 500) {
        for (let i = 0; i < list.length; i++) {
          const next = list[(i + 1) % list.length];
          if (Math.hypot(next.x - list[i].x, next.y - list[i].y) > settings.current.split) {
            list.splice(i + 1, 0, { x: (list[i].x + next.x) / 2, y: (list[i].y + next.y) / 2 });
            break;
          }
        }
      }
      ctx.fillStyle = '#140c10';
      ctx.fillRect(0, 0, innerWidth, innerHeight);
      ctx.beginPath();
      list.forEach((node, index) => (index ? ctx.lineTo(node.x, node.y) : ctx.moveTo(node.x, node.y)));
      ctx.closePath();
      ctx.strokeStyle = '#ff8fa3';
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
    <main
      className="relative h-screen bg-[#140c10]"
      onPointerDown={(event) => {
        const rect = event.currentTarget.getBoundingClientRect();
        nodes.current.push({ x: event.clientX - rect.left, y: event.clientY - rect.top });
      }}
    >
      <canvas ref={canvasRef} className="pointer-events-none h-full w-full" />
      <ControlDock>
        <SliderControl label="밀어냄" value={repel} min={6} max={28} step={1} onChange={setRepel} />
        <SliderControl label="갈라짐" value={split} min={6} max={24} step={1} onChange={setSplit} />
      </ControlDock>
    </main>
  );
}
