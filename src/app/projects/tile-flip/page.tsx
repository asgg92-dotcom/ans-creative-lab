'use client';

import { useState } from 'react';

const COLORS = ['#ff4d2e', '#f2c14e', '#1f8a5b', '#2f6fed', '#f4f1ea'];

export default function TileFlipPage() {
  const [on, setOn] = useState<number[]>([2, 7, 11, 16]);
  return (
    <main className="grid h-screen grid-cols-6 grid-rows-4 gap-2 bg-[#0c0c0c] p-4">
      {Array.from({ length: 24 }, (_, i) => (
        <button
          key={i}
          type="button"
          className="transition-transform duration-500"
          style={{
            background: on.includes(i) ? COLORS[i % COLORS.length] : '#1a1a1a',
            transform: on.includes(i) ? 'rotateY(180deg)' : 'none',
          }}
          onClick={() => setOn((prev) => (prev.includes(i) ? prev.filter((n) => n !== i) : [...prev, i]))}
        />
      ))}
    </main>
  );
}
