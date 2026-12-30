'use client';

import { useState } from 'react';

const TEXT = 'A LINE THAT BENDS AROUND THE ROOM';

export default function SpiralSentencePage() {
  const [radius, setRadius] = useState(140);
  return (
    <main
      className="relative h-screen overflow-hidden bg-[#0b0b0b] text-white"
      onPointerMove={(e) => setRadius(80 + (e.clientX / innerWidth) * 220)}
    >
      {TEXT.split('').map((char, i) => {
        const a = (i / TEXT.length) * Math.PI * 2 - Math.PI / 2;
        return (
          <span
            key={i}
            className="absolute left-1/2 top-1/2 text-sm font-bold"
            style={{ transform: `translate(-50%, -50%) rotate(${a}rad) translateY(-${radius}px)` }}
          >
            {char}
          </span>
        );
      })}
    </main>
  );
}
