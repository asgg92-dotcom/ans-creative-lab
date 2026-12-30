'use client';

import { motion, useMotionValue, animate } from 'framer-motion';
import { useState } from 'react';

const SHEETS = [
  { bg: '#ff4d2e', ink: '#1a0a06', word: 'PEEL' },
  { bg: '#f2c14e', ink: '#241806', word: 'LAYER' },
  { bg: '#1f8a5b', ink: '#e9fff4', word: 'UNDER' },
  { bg: '#2f6fed', ink: '#f3f7ff', word: 'AGAIN' },
  { bg: '#111111', ink: '#f5f5f5', word: 'PAPER' },
];

export default function SheetPeelPage() {
  const [index, setIndex] = useState(0);
  const x = useMotionValue(0);
  const current = SHEETS[index % SHEETS.length];
  const next = SHEETS[(index + 1) % SHEETS.length];

  return (
    <main className="relative h-screen w-full overflow-hidden" style={{ background: next.bg }}>
      <div className="absolute inset-0 flex items-center justify-center text-[18vw] font-black tracking-tighter" style={{ color: next.ink }}>
        {next.word}
      </div>
      <motion.div
        className="absolute inset-0 flex cursor-grab items-center justify-center text-[18vw] font-black tracking-tighter shadow-[-40px_0_80px_rgba(0,0,0,0.18)] active:cursor-grabbing"
        style={{ background: current.bg, color: current.ink, x, transformOrigin: 'left center' }}
        drag="x"
        dragConstraints={{ left: 0, right: 0 }}
        dragElastic={{ left: 0, right: 0.45 }}
        onDragEnd={(_, info) => {
          if (info.offset.x > 140 || info.velocity.x > 800) {
            animate(x, window.innerWidth + 80, { duration: 0.45, ease: [0.22, 1, 0.36, 1] }).then(() => {
              setIndex((n) => n + 1);
              x.set(0);
            });
          } else {
            animate(x, 0, { type: 'spring', stiffness: 260, damping: 24 });
          }
        }}
      >
        {current.word}
      </motion.div>
    </main>
  );
}
