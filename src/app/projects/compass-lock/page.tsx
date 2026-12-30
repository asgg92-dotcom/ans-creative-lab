'use client';

import { useEffect, useRef, useState } from 'react';

export default function CompassLockPage() {
  const target = useRef(-40);
  const current = useRef(-40);
  const [angle, setAngle] = useState(-40);
  const [locks, setLocks] = useState<number[]>([]);

  useEffect(() => {
    let raf = 0;
    const tick = () => {
      let diff = target.current - current.current;
      while (diff > 180) diff -= 360;
      while (diff < -180) diff += 360;
      current.current += diff * 0.12;
      setAngle(current.current);
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, []);

  return (
    <main
      className="flex h-screen w-full items-center justify-center bg-[#07080c]"
      onPointerMove={(e) => {
        const r = e.currentTarget.getBoundingClientRect();
        const x = e.clientX - (r.left + r.width / 2);
        const y = e.clientY - (r.top + r.height / 2);
        target.current = (Math.atan2(y, x) * 180) / Math.PI + 90;
      }}
      onClick={() => setLocks((prev) => [...prev.slice(-24), current.current])}
    >
      <div className="relative h-[72vmin] w-[72vmin]">
        <div className="absolute inset-[8%] rounded-full border border-white/15" />
        <div className="absolute inset-[18%] rounded-full border border-white/10" />
        {Array.from({ length: 72 }, (_, i) => (
          <span
            key={i}
            className="absolute left-1/2 top-0 bg-white/35"
            style={{
              height: i % 6 === 0 ? 16 : 8,
              width: i % 6 === 0 ? 2 : 1,
              transformOrigin: '50% 36vmin',
              transform: `translateX(-50%) rotate(${i * 5}deg)`,
            }}
          />
        ))}
        {locks.map((lock, i) => (
          <span
            key={`${lock}-${i}`}
            className="absolute left-1/2 top-1/2 h-[34%] w-px origin-bottom bg-orange-400/70"
            style={{ transform: `translate(-50%, -100%) rotate(${lock}deg)` }}
          />
        ))}
        <span
          className="absolute left-1/2 top-1/2 h-[38%] w-[3px] origin-bottom rounded-full bg-white shadow-[0_0_18px_rgba(255,255,255,0.7)]"
          style={{ transform: `translate(-50%, -100%) rotate(${angle}deg)` }}
        />
        <span className="absolute left-1/2 top-1/2 h-3.5 w-3.5 -translate-x-1/2 -translate-y-1/2 rounded-full bg-orange-500" />
        <p className="absolute left-1/2 top-[62%] -translate-x-1/2 font-mono text-sm tracking-[0.3em] text-white/70">
          {Math.round(((angle % 360) + 360) % 360).toString().padStart(3, '0')}°
        </p>
      </div>
    </main>
  );
}
