'use client';

import { useState } from 'react';

export default function HourglassFlipPage() {
  const [flipped, setFlipped] = useState(false);
  return (
    <main className="flex h-screen items-center justify-center bg-[#1a120c]" onClick={() => setFlipped((v) => !v)}>
      <div className="relative h-80 w-40" style={{ transform: flipped ? 'rotate(180deg)' : 'none', transition: 'transform 700ms cubic-bezier(0.22,1,0.36,1)' }}>
        <div className="absolute inset-x-0 top-0 h-36 rounded-t-full border-4 border-[#e7d3b0]" />
        <div className="absolute inset-x-0 bottom-0 h-36 rounded-b-full border-4 border-[#e7d3b0]" />
        <div className="absolute left-1/2 top-1/2 h-4 w-4 -translate-x-1/2 -translate-y-1/2 rotate-45 bg-[#e7d3b0]" />
        <div
          className="absolute inset-x-6 bottom-6 bg-[#d8a15a]"
          style={{ height: flipped ? '8%' : '38%', transition: 'height 1.4s linear' }}
        />
      </div>
    </main>
  );
}
