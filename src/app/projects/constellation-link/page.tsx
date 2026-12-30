'use client';

import { useState } from 'react';

type Star = { x: number; y: number };

const SEED: Star[] = [
  { x: 22, y: 30 },
  { x: 40, y: 22 },
  { x: 58, y: 34 },
  { x: 72, y: 20 },
  { x: 48, y: 58 },
];

export default function ConstellationLinkPage() {
  const [stars, setStars] = useState(SEED);
  const d = stars.map((s, i) => `${i === 0 ? 'M' : 'L'} ${s.x} ${s.y}`).join(' ');
  return (
    <main
      className="relative h-screen bg-[#05060f]"
      onClick={(e) => {
        const r = e.currentTarget.getBoundingClientRect();
        setStars((prev) => [...prev, { x: ((e.clientX - r.left) / r.width) * 100, y: ((e.clientY - r.top) / r.height) * 100 }]);
      }}
    >
      <svg viewBox="0 0 100 100" className="h-full w-full">
        <path d={d} fill="none" stroke="#d7e3ff" strokeWidth="0.35" />
        {stars.map((s, i) => (
          <circle key={i} cx={s.x} cy={s.y} r="0.8" fill="#fff" />
        ))}
      </svg>
    </main>
  );
}
