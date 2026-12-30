'use client';

import { useEffect, useRef, useState } from 'react';
import { ControlDock, SliderControl } from '@/components/experiments/ControlDock';

const WORDS = ['CHROMA', 'DRIFT', 'SIGNAL', 'VIVID', 'AFTER'];

export default function RgbSplitTypePage() {
  const [wordIndex, setWordIndex] = useState(0);
  const target = useRef({ x: 0, y: 0 });
  const current = useRef({ x: 0, y: 0 });
  const [offset, setOffset] = useState({ x: 0, y: 0 });
  const [spread, setSpread] = useState(1);
  const word = WORDS[wordIndex];

  useEffect(() => {
    let raf = 0;
    const tick = (t: number) => {
      const idleX = Math.sin(t * 0.0007) * 0.15;
      const idleY = Math.cos(t * 0.0005) * 0.1;
      current.current.x += (target.current.x + idleX - current.current.x) * 0.08;
      current.current.y += (target.current.y + idleY - current.current.y) * 0.08;
      setOffset({ x: current.current.x, y: current.current.y });
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    const onMove = (e: PointerEvent) => {
      target.current = {
        x: (e.clientX / window.innerWidth - 0.5) * 2,
        y: (e.clientY / window.innerHeight - 0.5) * 2,
      };
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'ArrowRight' || e.key === ' ') {
        e.preventDefault();
        setWordIndex((i) => (i + 1) % WORDS.length);
      }
    };
    window.addEventListener('pointermove', onMove);
    window.addEventListener('keydown', onKey);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener('pointermove', onMove);
      window.removeEventListener('keydown', onKey);
    };
  }, []);

  const shift = (16 + Math.hypot(offset.x, offset.y) * 26) * spread;

  return (
    <main
      className="relative h-screen w-full cursor-crosshair select-none overflow-hidden bg-black"
      onClick={() => setWordIndex((i) => (i + 1) % WORDS.length)}
    >
      <div className="absolute inset-0 flex items-center justify-center">
        <span
          className="absolute text-[18vw] font-black tracking-tighter text-[#ff2d55] mix-blend-screen transition-opacity"
          style={{ transform: `translate(${offset.x * shift}px, ${offset.y * shift * 0.35}px)` }}
        >
          {word}
        </span>
        <span
          className="absolute text-[18vw] font-black tracking-tighter text-[#39ff88] mix-blend-screen"
          style={{ transform: `translate(${-offset.x * shift * 0.65}px, ${offset.y * shift}px)` }}
        >
          {word}
        </span>
        <span
          className="absolute text-[18vw] font-black tracking-tighter text-[#4cc9ff] mix-blend-screen"
          style={{ transform: `translate(${offset.y * shift * 0.8}px, ${-offset.x * shift * 0.55}px)` }}
        >
          {word}
        </span>
      </div>
      <ControlDock>
        <SliderControl label="벌어짐" value={spread} min={0} max={2.5} onChange={setSpread} />
      </ControlDock>
    </main>
  );
}
