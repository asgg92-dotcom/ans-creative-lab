'use client';

import { useState } from 'react';

type Circle = { x: number; y: number; r: number; color: string };

const SEED: Circle[] = [
  { x: 30, y: 40, r: 18, color: '#ff4d2e' },
  { x: 55, y: 48, r: 26, color: '#f2c14e' },
  { x: 72, y: 36, r: 14, color: '#2f6fed' },
];

export default function CirclePackPage() {
  const [circles, setCircles] = useState(SEED);
  return (
    <main
      className="relative h-screen bg-[#101114]"
      onClick={(e) => {
        const r = e.currentTarget.getBoundingClientRect();
        const x = ((e.clientX - r.left) / r.width) * 100;
        const y = ((e.clientY - r.top) / r.height) * 100;
        const nearest = circles.reduce((min, circle) => Math.min(min, Math.hypot(circle.x - x, circle.y - y) - circle.r), 40);
        setCircles((prev) => [...prev, { x, y, r: Math.max(6, Math.min(28, nearest)), color: '#f4f1ea' }]);
      }}
    >
      {circles.map((circle, i) => (
        <span
          key={i}
          className="absolute -translate-x-1/2 -translate-y-1/2 rounded-full"
          style={{ left: `${circle.x}%`, top: `${circle.y}%`, width: `${circle.r * 2}%`, height: `${circle.r * 2}%`, background: circle.color }}
        />
      ))}
    </main>
  );
}
