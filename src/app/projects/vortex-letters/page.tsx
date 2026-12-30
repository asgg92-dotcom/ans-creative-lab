'use client';

import { useState } from 'react';

const LETTERS = 'VORTEX'.split('');

export default function VortexLettersPage() {
  const [turn, setTurn] = useState(0.4);
  return (
    <main
      className="relative h-screen overflow-hidden bg-black text-white"
      onPointerMove={(e) => {
        const r = e.currentTarget.getBoundingClientRect();
        const x = e.clientX - (r.left + r.width / 2);
        const y = e.clientY - (r.top + r.height / 2);
        setTurn(Math.atan2(y, x));
      }}
    >
      {LETTERS.map((letter, i) => {
        const a = turn + i * 0.7;
        const radius = 40 + i * 36;
        return (
          <span
            key={letter}
            className="absolute left-1/2 top-1/2 text-5xl font-black md:text-7xl"
            style={{ transform: `translate(-50%, -50%) translate(${Math.cos(a) * radius}px, ${Math.sin(a) * radius}px) rotate(${a}rad)` }}
          >
            {letter}
          </span>
        );
      })}
    </main>
  );
}
