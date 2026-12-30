'use client';

import { useState } from 'react';
import { ControlDock, SliderControl } from '@/components/experiments/ControlDock';

export default function CurtainBlindsPage() {
  const [x, setX] = useState(0.35);
  const [strips, setStrips] = useState(16);
  return (
    <main
      className="relative h-screen overflow-hidden bg-[#120806]"
      onPointerMove={(e) => {
        const r = e.currentTarget.getBoundingClientRect();
        setX((e.clientX - r.left) / r.width);
      }}
    >
      <div className="absolute inset-0 flex items-center justify-center text-[16vw] font-black tracking-tighter text-[#f3e7d3]">
        OPEN
      </div>
      <div className="pointer-events-none absolute inset-0 flex">
        {Array.from({ length: strips }, (_, i) => {
          const dist = Math.abs(i / Math.max(1, strips - 1) - x);
          return <div key={i} className="h-full flex-1 origin-top bg-[#1a100c]" style={{ transform: `scaleY(${Math.min(1, dist * 1.8)})` }} />;
        })}
      </div>
      <ControlDock>
        <SliderControl label="폭 개수" value={strips} min={4} max={32} step={1} onChange={setStrips} />
      </ControlDock>
    </main>
  );
}
