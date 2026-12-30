'use client';

import { useState } from 'react';

export default function BezierCurvePage() {
  const [points, setPoints] = useState([
    { x: 18, y: 70 },
    { x: 35, y: 20 },
    { x: 68, y: 24 },
    { x: 82, y: 68 },
  ]);
  const [active, setActive] = useState<number | null>(null);
  const [a, b, c, d] = points;
  return (
    <main
      className="h-screen bg-[#0e1116]"
      onPointerMove={(e) => {
        if (active === null) return;
        const r = e.currentTarget.getBoundingClientRect();
        const x = ((e.clientX - r.left) / r.width) * 100;
        const y = ((e.clientY - r.top) / r.height) * 100;
        setPoints((prev) => prev.map((point, i) => (i === active ? { x, y } : point)));
      }}
      onPointerUp={() => setActive(null)}
    >
      <svg viewBox="0 0 100 100" className="h-full w-full">
        <path d={`M ${a.x} ${a.y} C ${b.x} ${b.y}, ${c.x} ${c.y}, ${d.x} ${d.y}`} fill="none" stroke="#fff" strokeWidth="0.8" />
        <path d={`M ${a.x} ${a.y} L ${b.x} ${b.y} M ${d.x} ${d.y} L ${c.x} ${c.y}`} stroke="#ffffff55" strokeWidth="0.3" />
        {points.map((point, i) => (
          <circle key={i} cx={point.x} cy={point.y} r="1.8" fill={i % 3 === 0 ? '#ff4d2e' : '#fff'} onPointerDown={() => setActive(i)} />
        ))}
      </svg>
    </main>
  );
}
