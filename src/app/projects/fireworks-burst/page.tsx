'use client';

import { useEffect, useRef, useState } from 'react';
import { ControlDock, SliderControl } from '@/components/experiments/ControlDock';

type Spark = { x: number; y: number; vx: number; vy: number; life: number; hue: number };
type Rocket = { x: number; y: number; vy: number; hue: number; target: number; amount: number };

export default function FireworksBurstPage() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const sparks = useRef<Spark[]>([]);
  const rockets = useRef<Rocket[]>([]);
  const gravityRef = useRef(0.08);
  const [gravity, setGravity] = useState(0.08);
  const [count, setCount] = useState(80);
  gravityRef.current = gravity;

  const launch = (x: number, target: number, amount: number) => {
    rockets.current.push({
      x,
      y: window.innerHeight,
      vy: -7 - Math.random() * 2,
      hue: Math.random() * 360,
      target,
      amount,
    });
  };

  const burst = (x: number, y: number, amount: number, hue = Math.random() * 360) => {
    for (let i = 0; i < amount; i++) {
      const angle = (i / amount) * Math.PI * 2 + Math.random() * 0.2;
      const speed = 1 + Math.random() * 4;
      sparks.current.push({ x, y, vx: Math.cos(angle) * speed, vy: Math.sin(angle) * speed, life: 1, hue });
    }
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
      ctx.fillStyle = 'rgba(5, 6, 12, 0.22)';
      ctx.fillRect(0, 0, innerWidth, innerHeight);
      sparks.current = sparks.current.filter((spark) => spark.life > 0);
      rockets.current = rockets.current.filter((rocket) => {
        rocket.y += rocket.vy;
        rocket.vy += gravityRef.current * 0.3;
        ctx.fillStyle = `hsl(${rocket.hue} 90% 70%)`;
        ctx.fillRect(rocket.x, rocket.y, 2, 6);
        if (rocket.y <= rocket.target) {
          burst(rocket.x, rocket.y, rocket.amount, rocket.hue);
          return false;
        }
        return true;
      });
      for (const spark of sparks.current) {
        spark.vy += gravityRef.current;
        spark.x += spark.vx;
        spark.y += spark.vy;
        spark.life -= 0.008;
        ctx.fillStyle = `hsla(${spark.hue} 90% 60% / ${spark.life})`;
        ctx.fillRect(spark.x, spark.y, 2.5, 2.5);
      }
      raf = requestAnimationFrame(draw);
    };
    resize();
    launch(innerWidth / 2, innerHeight * 0.32, 90);
    addEventListener('resize', resize);
    raf = requestAnimationFrame(draw);
    return () => {
      cancelAnimationFrame(raf);
      removeEventListener('resize', resize);
    };
  }, []);

  return (
    <main className="relative h-screen bg-[#05060c]">
      <canvas
        ref={canvasRef}
        className="h-full w-full cursor-crosshair"
        onPointerDown={(event) => {
          const rect = event.currentTarget.getBoundingClientRect();
          launch(event.clientX - rect.left, event.clientY - rect.top, count);
        }}
      />
      <ControlDock>
        <SliderControl label="조각 수" value={count} min={20} max={180} step={1} onChange={setCount} />
        <SliderControl label="중력" value={gravity} min={0} max={0.2} onChange={setGravity} />
      </ControlDock>
    </main>
  );
}
