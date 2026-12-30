'use client';

import { useEffect, useRef, useState } from 'react';

export default function ShadowLagPage() {
  const target = useRef({ x: 0, y: 0 });
  const layers = useRef([
    { x: 0, y: 0, k: 0.03 },
    { x: 0, y: 0, k: 0.07 },
    { x: 0, y: 0, k: 0.14 },
  ]);
  const [shadows, setShadows] = useState([
    { x: 0, y: 0 },
    { x: 0, y: 0 },
    { x: 0, y: 0 },
  ]);
  const [spot, setSpot] = useState({ x: 0, y: 0 });

  useEffect(() => {
    let raf = 0;
    const tick = () => {
      layers.current.forEach((layer) => {
        layer.x += (target.current.x - layer.x) * layer.k;
        layer.y += (target.current.y - layer.y) * layer.k;
      });
      setShadows(layers.current.map(({ x, y }) => ({ x, y })));
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, []);

  return (
    <main
      className="relative flex h-screen items-center justify-center overflow-hidden bg-[#f4f1ea]"
      onPointerMove={(e) => {
        const r = e.currentTarget.getBoundingClientRect();
        const next = { x: e.clientX - r.left - r.width / 2, y: e.clientY - r.top - r.height / 2 };
        target.current = next;
        setSpot(next);
      }}
    >
      <h1 className="relative text-[16vw] font-black tracking-tighter text-[#141414]">
        <span className="absolute text-[#ff4d2e] mix-blend-multiply" style={{ transform: `translate(${shadows[0].x * 0.08}px, ${shadows[0].y * 0.08}px)` }}>LAG</span>
        <span className="absolute text-[#3ddc84] mix-blend-multiply" style={{ transform: `translate(${shadows[1].x * 0.14}px, ${shadows[1].y * 0.14}px)` }}>LAG</span>
        <span className="absolute text-[#4cc9ff] mix-blend-multiply" style={{ transform: `translate(${shadows[2].x * 0.22}px, ${shadows[2].y * 0.22}px)` }}>LAG</span>
        <span className="relative">LAG</span>
      </h1>
      <span className="pointer-events-none absolute h-3 w-3 rounded-full bg-black" style={{ left: `calc(50% + ${spot.x}px)`, top: `calc(50% + ${spot.y}px)` }} />
    </main>
  );
}
