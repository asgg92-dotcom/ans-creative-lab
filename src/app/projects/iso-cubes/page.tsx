'use client';

import { useState } from 'react';
import { ControlDock, SliderControl } from '@/components/experiments/ControlDock';

const COLS = 10;
const ROWS = 8;

export default function IsoCubesPage() {
  const [cursor, setCursor] = useState({ x: 0.5, y: 0.45 });
  const [liftScale, setLiftScale] = useState(96);

  return (
    <main
      className="flex h-screen w-full items-center justify-center overflow-hidden bg-[#10141c]"
      onPointerMove={(e) => {
        const r = e.currentTarget.getBoundingClientRect();
        setCursor({
          x: (e.clientX - r.left) / r.width,
          y: (e.clientY - r.top) / r.height,
        });
      }}
    >
      <div className="[perspective:900px]">
        <div
          className="grid gap-3"
          style={{
            gridTemplateColumns: `repeat(${COLS}, 42px)`,
            transform: 'rotateX(58deg) rotateZ(-42deg)',
            transformStyle: 'preserve-3d',
          }}
        >
          {Array.from({ length: COLS * ROWS }, (_, i) => {
            const col = i % COLS;
            const row = Math.floor(i / COLS);
            const nx = (col + 0.5) / COLS;
            const ny = (row + 0.5) / ROWS;
            const dist = Math.hypot(nx - cursor.x, ny - cursor.y);
            const lift = Math.max(0, 1 - dist * 2.1) * liftScale;
            return (
              <div
                key={i}
                className="h-10 w-10 shadow-[8px_10px_0_#07090d] transition-transform duration-700 ease-[cubic-bezier(0.22,1,0.36,1)]"
                style={{
                  transform: `translateY(${-lift}px)`,
                  background: `hsl(${200 + lift} 70% ${38 + lift * 0.35}%)`,
                  boxShadow: '6px 6px 0 #07090d',
                }}
              />
            );
          })}
        </div>
      </div>
      <p className="pointer-events-none absolute bottom-8 text-xs tracking-[0.25em] text-white/40">
        MOVE
      </p>
      <ControlDock>
        <SliderControl label="솟는 높이" value={liftScale} min={0} max={180} step={1} onChange={setLiftScale} />
      </ControlDock>
    </main>
  );
}
