'use client';

import { motion } from 'framer-motion';
import { useState } from 'react';

interface Stamp {
  id: number;
  x: number;
  y: number;
  rot: number;
  kind: number;
  color: string;
}

const COLORS = ['#ff5a36', '#f2c14e', '#7ddea5', '#7eb6ff', '#ffffff'];
const SEED: Stamp[] = [
  { id: 1, x: 32, y: 40, rot: -12, kind: 0, color: '#ff5a36' },
  { id: 2, x: 58, y: 46, rot: 8, kind: 1, color: '#f2c14e' },
  { id: 3, x: 46, y: 62, rot: 18, kind: 2, color: '#7eb6ff' },
];

export default function StampPressPage() {
  const [stamps, setStamps] = useState<Stamp[]>(SEED);

  return (
    <main
      className="relative h-screen w-full overflow-hidden bg-[#efe6d6] cursor-crosshair"
      onClick={(e) => {
        const r = e.currentTarget.getBoundingClientRect();
        setStamps((prev) => [
          ...prev.slice(-48),
          {
            id: Date.now(),
            x: ((e.clientX - r.left) / r.width) * 100,
            y: ((e.clientY - r.top) / r.height) * 100,
            rot: -25 + Math.random() * 50,
            kind: Math.floor(Math.random() * 3),
            color: COLORS[Math.floor(Math.random() * COLORS.length)],
          },
        ]);
      }}
    >
      {stamps.map((stamp) => (
        <motion.span
          key={stamp.id}
          transition={{ type: 'spring', stiffness: 420, damping: 18 }}
          className="absolute border-[3px]"
          style={{
            left: `${stamp.x}%`,
            top: `${stamp.y}%`,
            width: stamp.kind === 1 ? 28 : 54,
            height: stamp.kind === 2 ? 54 : 54,
            borderRadius: stamp.kind === 0 ? '50%' : stamp.kind === 2 ? 0 : 8,
            borderColor: stamp.color,
            background: stamp.kind === 0 ? `${stamp.color}55` : 'transparent',
          }}
          initial={{ scale: 0.2, opacity: 0, x: '-50%', y: '-50%', rotate: stamp.rot - 12 }}
          animate={{ scale: 1, opacity: 0.92, x: '-50%', y: '-50%', rotate: stamp.rot }}
        />
      ))}
      <p className="pointer-events-none absolute bottom-8 left-0 right-0 text-center text-xs tracking-[0.25em] text-black/40">
        CLICK
      </p>
    </main>
  );
}
