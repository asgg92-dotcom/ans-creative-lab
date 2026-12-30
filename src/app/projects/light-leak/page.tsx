'use client';

import { useEffect, useRef, useState } from 'react';

export default function LightLeakPage() {
  const target = useRef({ x: 40, y: 40 });
  const [pos, setPos] = useState({ x: 40, y: 40 });
  useEffect(() => {
    const current = { x: 40, y: 40 };
    let raf = 0;
    const tick = () => {
      current.x += (target.current.x - current.x) * 0.04;
      current.y += (target.current.y - current.y) * 0.04;
      setPos({ ...current });
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, []);
  return (
    <main
      className="relative h-screen overflow-hidden bg-[#12080a]"
      onPointerMove={(e) => {
        const r = e.currentTarget.getBoundingClientRect();
        target.current = { x: ((e.clientX - r.left) / r.width) * 100, y: ((e.clientY - r.top) / r.height) * 100 };
      }}
    >
      <div className="absolute h-[55vmax] w-[55vmax] -translate-x-1/2 -translate-y-1/2 rounded-full blur-3xl" style={{ left: `${pos.x}%`, top: `${pos.y}%`, background: '#ff4d2e' }} />
      <div className="absolute h-[40vmax] w-[40vmax] -translate-x-1/2 -translate-y-1/2 rounded-full blur-3xl" style={{ left: `${100 - pos.x}%`, top: `${pos.y}%`, background: '#2f6fed' }} />
      <div className="absolute h-[30vmax] w-[70vmax] -translate-x-1/2 -translate-y-1/2 rounded-full blur-3xl opacity-80" style={{ left: `${pos.x}%`, top: `${70 - pos.y * 0.3}%`, background: '#f2c14e' }} />
    </main>
  );
}
