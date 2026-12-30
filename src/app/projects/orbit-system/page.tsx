'use client';

import { useEffect, useRef, useState } from 'react';
import { ControlDock, SliderControl } from '@/components/experiments/ControlDock';

export default function OrbitSystemPage() {
  const target = useRef({ x: 50, y: 50 });
  const [sun, setSun] = useState({ x: 50, y: 50 });
  const [t, setT] = useState(0);
  const [speed, setSpeed] = useState(1);

  useEffect(() => {
    let raf = 0;
    const current = { x: 50, y: 50 };
    const tick = (now: number) => {
      current.x += (target.current.x - current.x) * 0.08;
      current.y += (target.current.y - current.y) * 0.08;
      setSun({ ...current });
      setT(now / 1000);
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, []);

  return (
    <main
      className="relative h-screen overflow-hidden bg-[#07060d]"
      onPointerMove={(e) => {
        const r = e.currentTarget.getBoundingClientRect();
        target.current = { x: ((e.clientX - r.left) / r.width) * 100, y: ((e.clientY - r.top) / r.height) * 100 };
      }}
    >
      <div className="absolute h-8 w-8 -translate-x-1/2 -translate-y-1/2 rounded-full bg-white shadow-[0_0_40px_#fff]" style={{ left: `${sun.x}%`, top: `${sun.y}%` }} />
      {[90, 150, 220].map((radius, ring) =>
        Array.from({ length: 8 + ring * 4 }, (_, i) => {
          const a = t * (0.4 + ring * 0.25) * speed + (i / (8 + ring * 4)) * Math.PI * 2;
          return (
            <span
              key={`${ring}-${i}`}
              className="absolute h-2.5 w-2.5 -translate-x-1/2 -translate-y-1/2 rounded-full"
              style={{
                left: `calc(${sun.x}% + ${Math.cos(a) * radius}px)`,
                top: `calc(${sun.y}% + ${Math.sin(a) * radius * 0.62}px)`,
                background: ['#ffb703', '#8ecae6', '#fb8500'][ring],
              }}
            />
          );
        }),
      )}
      <ControlDock>
        <SliderControl label="궤도 속도" value={speed} min={0} max={3} onChange={setSpeed} />
      </ControlDock>
    </main>
  );
}
