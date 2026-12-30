'use client';

import { useEffect, useRef } from 'react';

export default function FlashlightRevealPage() {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const mouse = { x: window.innerWidth / 2, y: window.innerHeight * 0.46 };
    const light = { ...mouse };
    let raf = 0;

    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio, 2);
      canvas.width = window.innerWidth * dpr;
      canvas.height = window.innerHeight * dpr;
      canvas.style.width = `${window.innerWidth}px`;
      canvas.style.height = `${window.innerHeight}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    const draw = () => {
      const w = window.innerWidth;
      const h = window.innerHeight;
      light.x += (mouse.x - light.x) * 0.075;
      light.y += (mouse.y - light.y) * 0.075;
      const radius = Math.min(w, h) * 0.34;

      ctx.fillStyle = '#efeae2';
      ctx.fillRect(0, 0, w, h);
      ctx.fillStyle = '#141414';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.font = `900 ${Math.min(w * 0.11, 148)}px sans-serif`;
      ctx.fillText('AFTER DARK', w / 2 + (light.x - w / 2) * 0.03, h / 2 - 18);
      ctx.font = `400 ${Math.min(w * 0.018, 18)}px sans-serif`;
      ctx.fillStyle = '#5c5348';
      ctx.fillText('빛 안에서만 문장이 완성된다', w / 2, h / 2 + 78);

      const glow = ctx.createRadialGradient(light.x, light.y, radius * 0.08, light.x, light.y, radius);
      glow.addColorStop(0, 'rgba(0,0,0,0)');
      glow.addColorStop(0.42, 'rgba(0,0,0,0.08)');
      glow.addColorStop(0.72, 'rgba(0,0,0,0.72)');
      glow.addColorStop(1, 'rgba(0,0,0,0.98)');
      ctx.fillStyle = glow;
      ctx.fillRect(0, 0, w, h);

      raf = requestAnimationFrame(draw);
    };

    const onMove = (e: PointerEvent) => {
      mouse.x = e.clientX;
      mouse.y = e.clientY;
    };

    resize();
    window.addEventListener('resize', resize);
    window.addEventListener('pointermove', onMove);
    raf = requestAnimationFrame(draw);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener('resize', resize);
      window.removeEventListener('pointermove', onMove);
    };
  }, []);

  return (
    <main className="relative h-screen w-full overflow-hidden bg-black">
      <canvas ref={canvasRef} className="absolute inset-0 h-full w-full" />
    </main>
  );
}
