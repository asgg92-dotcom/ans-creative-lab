'use client';

import { useEffect, useRef, useState } from 'react';

export default function MetronomeArmPage() {
  const bpm = useRef(80);
  const lastSide = useRef(1);
  const [angle, setAngle] = useState(0);
  const [flash, setFlash] = useState(0);

  useEffect(() => {
    let raf = 0;
    const tick = (now: number) => {
      const period = 60000 / bpm.current;
      const next = Math.sin((now / period) * Math.PI * 2) * 32;
      const side = Math.sign(next) || 1;
      if (side !== lastSide.current) setFlash(1);
      lastSide.current = side;
      setAngle(next);
      setFlash((value) => Math.max(0, value * 0.92));
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, []);

  return (
    <main
      className="relative flex h-screen items-end justify-center bg-[#f3efe6]"
      onPointerMove={(e) => {
        bpm.current = 40 + (e.clientX / innerWidth) * 160;
      }}
    >
      <div className="pointer-events-none absolute inset-0 bg-[#ff4d2e]" style={{ opacity: flash * 0.18 }} />
      <div className="relative mb-0 h-[70vh] w-4 origin-bottom rounded-full bg-[#141414]" style={{ transform: `rotate(${angle}deg)` }}>
        <div className="absolute -left-3 -top-3 h-10 w-10 rounded-full bg-[#ff4d2e]" />
      </div>
    </main>
  );
}
