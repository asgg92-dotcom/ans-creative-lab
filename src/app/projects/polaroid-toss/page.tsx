'use client';

import { useState } from 'react';

const COLORS = ['#ff4d2e', '#f2c14e', '#1f8a5b', '#2f6fed', '#141414'];

export default function PolaroidTossPage() {
  const [cards, setCards] = useState(() =>
    [0, 1, 2].map((i) => ({ id: i, rot: -8 + i * 7, x: 46 + i * 2, y: 28 + i })),
  );
  return (
    <main
      className="relative h-screen overflow-hidden bg-[#d9d3c7]"
      onClick={(e) => {
        const r = e.currentTarget.getBoundingClientRect();
        setCards((prev) => [
          ...prev,
          {
            id: Date.now(),
            rot: -18 + Math.random() * 36,
            x: ((e.clientX - r.left) / r.width) * 100,
            y: ((e.clientY - r.top) / r.height) * 100,
          },
        ]);
      }}
    >
      {cards.map((card, i) => (
        <div
          key={card.id}
          className="absolute h-52 w-40 bg-white p-3 shadow-xl transition-transform duration-500"
          style={{
            left: `${card.x}%`,
            top: `${card.y}%`,
            transform: `translate(-50%, -50%) rotate(${card.rot}deg)`,
          }}
        >
          <div className="h-36 w-full" style={{ background: COLORS[i % COLORS.length] }} />
        </div>
      ))}
    </main>
  );
}
