'use client';

import { useEffect, useState } from 'react';

export default function NoiseLinesPage() {
  const [t, setT] = useState(0);
  const [bend, setBend] = useState(1);
  useEffect(() => {
    let raf = 0;
    const tick = (now: number) => {
      setT(now / 1000);
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, []);
  return (
    <main className="h-screen bg-black" onPointerMove={(e) => setBend(0.4 + e.clientX / innerWidth * 2)}>
      <svg viewBox="0 0 100 100" className="h-full w-full" preserveAspectRatio="none">
        {Array.from({ length: 36 }, (_, i) => {
          const x = 4 + i * 2.6;
          const d = Array.from({ length: 20 }, (_, y) => {
            const py = y * 5;
            const px = x + Math.sin(py * 0.08 + t + i) * bend * 2;
            return `${y === 0 ? 'M' : 'L'} ${px} ${py}`;
          }).join(' ');
          return <path key={i} d={d} stroke="#d7ff5a" strokeWidth="0.35" fill="none" />;
        })}
      </svg>
    </main>
  );
}
