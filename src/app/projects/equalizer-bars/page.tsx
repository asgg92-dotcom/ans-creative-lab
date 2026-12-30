'use client';

import { useEffect, useRef, useState } from 'react';
import { ControlDock, SliderControl } from '@/components/experiments/ControlDock';

const COUNT = 48;

export default function EqualizerBarsPage() {
  const x = useRef(0.5);
  const [count, setCount] = useState(48);
  const [gain, setGain] = useState(1);
  const [heights, setHeights] = useState(() => Array.from({ length: 48 }, () => 0.3));

  useEffect(() => {
    let raf = 0;
    const tick = (t: number) => {
      setHeights(
        Array.from({ length: count }, (_, i) => {
          const dist = Math.abs(i / count - x.current);
          const wave = 0.5 + 0.5 * Math.sin(t / 280 + i * 0.35);
          return Math.max(0.08, (1 - dist * 1.6) * wave * gain);
        }),
      );
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [count, gain]);

  return (
    <main
      className="relative flex h-screen items-end gap-1 bg-[#0a0a0a] px-6 pb-16"
      onPointerMove={(e) => {
        const r = e.currentTarget.getBoundingClientRect();
        x.current = (e.clientX - r.left) / r.width;
      }}
    >
      {heights.map((h, i) => (
        <div key={i} className="flex-1 bg-[#d6ff4a]" style={{ height: `${8 + h * 70}%` }} />
      ))}
      <ControlDock>
        <SliderControl label="막대 수" value={count} min={8} max={80} step={1} onChange={setCount} />
        <SliderControl label="높이" value={gain} min={0.2} max={1.8} onChange={setGain} />
      </ControlDock>
    </main>
  );
}
