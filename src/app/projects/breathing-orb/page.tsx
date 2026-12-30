'use client';

import { useState } from 'react';
import { ControlDock, SliderControl } from '@/components/experiments/ControlDock';

export default function BreathingOrbPage() {
  const [hold, setHold] = useState(false);
  const [rings, setRings] = useState<{ id: number; size: number }[]>([]);
  const [rest, setRest] = useState(22);
  const [full, setFull] = useState(62);

  const release = () => {
    if (!hold) return;
    setRings((prev) => [...prev.slice(-6), { id: Date.now(), size: full }]);
    setHold(false);
  };

  return (
    <main
      className="relative flex h-screen items-center justify-center bg-[#090909]"
      onPointerDown={() => setHold(true)}
      onPointerUp={release}
      onPointerLeave={release}
    >
      {rings.map((ring) => (
        <span
          key={ring.id}
          className="pointer-events-none absolute rounded-full border border-white/40"
          style={{ width: `${ring.size}vmin`, height: `${ring.size}vmin`, animation: 'ring-out 1.4s ease-out forwards' }}
        />
      ))}
      <div
        className="rounded-full bg-[#f4f1ea] shadow-[0_0_80px_rgba(244,241,234,0.35)] transition-[width,height] duration-[1600ms] ease-[cubic-bezier(0.22,1,0.36,1)]"
        style={{ width: hold ? `${full}vmin` : `${rest}vmin`, height: hold ? `${full}vmin` : `${rest}vmin` }}
      />
      <style>{`@keyframes ring-out { to { transform: scale(1.8); opacity: 0; } }`}</style>
      <ControlDock>
        <SliderControl label="기본 크기" value={rest} min={8} max={40} step={1} onChange={setRest} />
        <SliderControl label="눌렀을 때" value={full} min={30} max={90} step={1} onChange={setFull} />
      </ControlDock>
    </main>
  );
}
