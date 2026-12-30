'use client';

import { useEffect, useRef, useState } from 'react';
import { ControlDock, SliderControl } from '@/components/experiments/ControlDock';

type Agent = { x: number; y: number; vx: number; vy: number; hue: number };

function field(x: number, y: number, t: number) {
  return Math.sin(x * 0.004 + t) * Math.cos(y * 0.004 - t * 0.7) * 2 + Math.sin((x + y) * 0.002 + t * 0.4);
}

export default function NightFieldPage() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const agents = useRef<Agent[]>([]);
  const mouse = useRef({ x: -9999, y: -9999 });
  const settings = useRef({ noise: 0.7, scatter: 1, count: 220 });
  const [noise, setNoise] = useState(0.7);
  const [scatter, setScatter] = useState(1);
  settings.current = { noise, scatter, count: 220 };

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
      if (!agents.current.length) {
        agents.current = Array.from({ length: 220 }, (_, i) => ({
          x: Math.random() * innerWidth,
          y: Math.random() * innerHeight,
          vx: 0,
          vy: 0,
          hue: (i / 220) * 280 + 180,
        }));
      }
    };
    const draw = (now: number) => {
      const t = now / 1000;
      ctx.fillStyle = 'rgba(4, 6, 16, 0.16)';
      ctx.fillRect(0, 0, innerWidth, innerHeight);
      const list = agents.current;
      for (const agent of list) {
        const angle = field(agent.x, agent.y, t);
        agent.vx += Math.cos(angle) * settings.current.noise;
        agent.vy += Math.sin(angle) * settings.current.noise;
        let sx = 0;
        let sy = 0;
        for (const other of list) {
          if (other === agent) continue;
          const dx = agent.x - other.x;
          const dy = agent.y - other.y;
          const dist = dx * dx + dy * dy;
          if (dist > 0 && dist < 900) {
            sx += dx / Math.sqrt(dist);
            sy += dy / Math.sqrt(dist);
          }
        }
        agent.vx += sx * 0.02 * settings.current.scatter;
        agent.vy += sy * 0.02 * settings.current.scatter;
        const mx = agent.x - mouse.current.x;
        const my = agent.y - mouse.current.y;
        const md = Math.hypot(mx, my);
        if (md > 0 && md < 150) {
          agent.vx += (mx / md) * 0.8;
          agent.vy += (my / md) * 0.8;
        }
        agent.vx *= 0.94;
        agent.vy *= 0.94;
        const ox = agent.x;
        const oy = agent.y;
        agent.x = (agent.x + agent.vx + innerWidth) % innerWidth;
        agent.y = (agent.y + agent.vy + innerHeight) % innerHeight;
        ctx.strokeStyle = `hsl(${agent.hue} 80% 65%)`;
        ctx.globalAlpha = 0.8;
        ctx.lineWidth = 1.6;
        ctx.beginPath();
        ctx.moveTo(ox, oy);
        ctx.lineTo(agent.x, agent.y);
        ctx.stroke();
      }
      ctx.globalAlpha = 1;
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
    <main className="relative h-screen bg-[#040610]">
      <canvas ref={canvasRef} className="h-full w-full" />
      <ControlDock>
        <SliderControl label="흐름" value={noise} min={0} max={1.6} onChange={setNoise} />
        <SliderControl label="간격" value={scatter} min={0} max={2.5} onChange={setScatter} />
      </ControlDock>
    </main>
  );
}
