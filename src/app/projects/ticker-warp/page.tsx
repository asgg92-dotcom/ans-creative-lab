'use client';

import { useState } from 'react';

export default function TickerWarpPage() {
  const [speed, setSpeed] = useState(12);
  return (
    <main
      className="flex h-screen items-center overflow-hidden bg-[#101010]"
      onPointerMove={(e) => {
        const r = e.currentTarget.getBoundingClientRect();
        setSpeed(2 + ((e.clientX - r.left) / r.width) * 20);
      }}
    >
      <div className="whitespace-nowrap text-[18vw] font-black tracking-tighter text-white" style={{ animation: `ticker ${speed}s linear infinite` }}>
        MOTION MOTION MOTION MOTION
      </div>
      <style>{`@keyframes ticker { from { transform: translateX(0); } to { transform: translateX(-50%); } }`}</style>
    </main>
  );
}
