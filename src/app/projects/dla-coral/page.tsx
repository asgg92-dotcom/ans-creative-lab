'use client';

import { useEffect, useRef, useState } from 'react';
import { ControlDock, SliderControl } from '@/components/experiments/ControlDock';

type Node = { x: number; y: number; age: number };

export default function DlaCoralPage() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const cluster = useRef<Node[]>([]);
  const walkers = useRef<Node[]>([]);
  const settings = useRef({ speed: 8, stick: 8 });
  const [speed, setSpeed] = useState(8);
  const [stick, setStick] = useState(8);
  settings.current = { speed, stick };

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
      if (!cluster.current.length) cluster.current = [{ x: innerWidth / 2, y: innerHeight / 2, age: 0 }];
    };
    const spawn = () => {
      const angle = Math.random() * Math.PI * 2;
      const radius = Math.min(innerWidth, innerHeight) * 0.42;
      walkers.current.push({ x: innerWidth / 2 + Math.cos(angle) * radius, y: innerHeight / 2 + Math.sin(angle) * radius, age: cluster.current.length });
    };
    const draw = () => {
      ctx.fillStyle = '#07110e';
      ctx.fillRect(0, 0, innerWidth, innerHeight);
      for (const node of cluster.current) {
        ctx.fillStyle = `hsl(${160 + (node.age % 80)} 60% ${40 + (node.age % 20)}%)`;
        ctx.fillRect(node.x, node.y, 2, 2);
      }
      while (walkers.current.length < 40) spawn();
      for (let step = 0; step < settings.current.speed; step++) {
        for (const walker of walkers.current) {
          walker.x += Math.random() * 2 - 1;
          walker.y += Math.random() * 2 - 1;
          const stuck = cluster.current.some((node) => Math.hypot(node.x - walker.x, node.y - walker.y) < settings.current.stick);
          if (stuck) {
            cluster.current.push({ ...walker, age: cluster.current.length });
            walker.x = -9999;
          }
        }
        walkers.current = walkers.current.filter((walker) => walker.x > 0);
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
    <main
      className="relative h-screen bg-[#07110e]"
      onPointerDown={(event) => {
        const rect = event.currentTarget.getBoundingClientRect();
        cluster.current.push({ x: event.clientX - rect.left, y: event.clientY - rect.top, age: cluster.current.length });
      }}
    >
      <canvas ref={canvasRef} className="pointer-events-none h-full w-full" />
      <ControlDock>
        <SliderControl label="성장" value={speed} min={1} max={20} step={1} onChange={setSpeed} />
        <SliderControl label="붙는 거리" value={stick} min={3} max={16} step={1} onChange={setStick} />
      </ControlDock>
    </main>
  );
}
