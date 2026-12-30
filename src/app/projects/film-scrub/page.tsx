'use client';

import { useRef, useState } from 'react';

const FRAMES = ['#111', '#ff4d2e', '#f2c14e', '#1f8a5b', '#2f6fed', '#111', '#f4f1ea', '#ff4d2e'];

export default function FilmScrubPage() {
  const drag = useRef(0);
  const [x, setX] = useState(0);
  return (
    <main
      className="flex h-screen cursor-ew-resize items-center overflow-hidden bg-[#050505]"
      onPointerDown={(e) => {
        drag.current = e.clientX;
        e.currentTarget.setPointerCapture(e.pointerId);
      }}
      onPointerMove={(e) => {
        if (!e.currentTarget.hasPointerCapture(e.pointerId)) return;
        setX((v) => v + e.clientX - drag.current);
        drag.current = e.clientX;
      }}
    >
      <div className="flex gap-4 px-10" style={{ transform: `translateX(${x}px)` }}>
        {Array.from({ length: 16 }, (_, i) => (
          <div key={i} className="flex h-[62vh] w-[34vh] shrink-0 items-end p-4 text-4xl font-black" style={{ background: FRAMES[i % FRAMES.length], color: i % 2 ? '#111' : '#fff' }}>
            {String(i + 1).padStart(2, '0')}
          </div>
        ))}
      </div>
    </main>
  );
}
