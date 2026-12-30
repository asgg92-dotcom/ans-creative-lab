'use client';

import { useState } from 'react';

export default function SlitScanPage() {
  const [y, setY] = useState(0);
  return (
    <main
      className="relative h-screen overflow-hidden bg-black"
      onPointerMove={(e) => {
        const r = e.currentTarget.getBoundingClientRect();
        setY((e.clientY - r.top) / r.height - 0.5);
      }}
    >
      {Array.from({ length: 18 }, (_, i) => (
        <div
          key={i}
          className="absolute left-0 right-0 overflow-hidden"
          style={{ top: `${(i / 18) * 100}%`, height: `${100 / 18}%` }}
        >
          <div
            className="absolute left-0 right-0 flex h-screen items-center justify-center text-[22vw] font-black tracking-tighter text-white"
            style={{
              top: `${-i * 100}%`,
              transform: `translateX(${y * (i - 9) * 28}px)`,
              background: `linear-gradient(90deg, hsl(${i * 18} 80% 55%), #fff 40%, hsl(${200 + i * 8} 80% 50%))`,
              WebkitBackgroundClip: 'text',
              color: 'transparent',
            }}
          >
            SLIT
          </div>
        </div>
      ))}
    </main>
  );
}
