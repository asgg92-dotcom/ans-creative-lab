'use client';

import { useEffect, useRef, useState } from 'react';
import { ControlDock, SliderControl } from '@/components/experiments/ControlDock';

const BANDS = [
  { color: '#071018', grow: 2.8 },
  { color: '#12304a', grow: 1.6 },
  { color: '#1d4e6e', grow: 1.15 },
  { color: '#f3e2b8', grow: 0.12 },
  { color: '#d4893a', grow: 1 },
  { color: '#8a4524', grow: 1.25 },
  { color: '#24160f', grow: 2.1 },
];

export default function HorizonShiftPage() {
  const target = useRef({ x: 0, y: 0 });
  const [pos, setPos] = useState({ x: 0, y: 0 });
  const [parallax, setParallax] = useState(120);

  useEffect(() => {
    const current = { x: 0, y: 0 };
    let raf = 0;
    const tick = () => {
      current.x += (target.current.x - current.x) * 0.06;
      current.y += (target.current.y - current.y) * 0.06;
      setPos({ ...current });
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, []);

  return (
    <main
      className="relative h-screen w-full overflow-hidden bg-[#05070a]"
      onPointerMove={(e) => {
        const r = e.currentTarget.getBoundingClientRect();
        target.current = {
          x: (e.clientX - r.left) / r.width - 0.5,
          y: (e.clientY - r.top) / r.height - 0.5,
        };
      }}
    >
      <div
        className="pointer-events-none absolute z-10 h-20 w-20 -translate-x-1/2 -translate-y-1/2 rounded-full bg-[#ffe7a3]"
        style={{
          left: `${52 + pos.x * 36}%`,
          top: `${16 + pos.y * 12}%`,
          boxShadow: '0 0 90px 30px rgba(255,214,120,0.45)',
        }}
      />
      <div className="absolute left-[-30%] right-[-30%] flex h-[78vh] flex-col" style={{ top: `${8 + pos.y * 14}%` }}>
        {BANDS.map((band, i) => (
          <div
            key={band.color}
            style={{
              flexGrow: band.grow,
              minHeight: i === 3 ? 4 : undefined,
              background: band.color,
              transform: `translate3d(${pos.x * (i - 3) * parallax}px, 0, 0)`,
            }}
          />
        ))}
      </div>
      <ControlDock>
        <SliderControl label="레이어 간격" value={parallax} min={0} max={260} step={1} onChange={setParallax} />
      </ControlDock>
    </main>
  );
}
