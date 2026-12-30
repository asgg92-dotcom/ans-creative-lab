'use client';

import { useState } from 'react';

const LAYERS = [
  { text: 'FAR', size: '8vw', color: '#3a3a3a', depth: 8 },
  { text: 'MID', size: '14vw', color: '#8a8a8a', depth: 18 },
  { text: 'NEAR', size: '22vw', color: '#fff', depth: 36 },
];

export default function DepthCardsPage() {
  const [pos, setPos] = useState({ x: 0, y: 0 });
  return (
    <main
      className="relative flex h-screen items-center justify-center overflow-hidden bg-[#070707]"
      onPointerMove={(e) => {
        const r = e.currentTarget.getBoundingClientRect();
        setPos({ x: (e.clientX - r.left) / r.width - 0.5, y: (e.clientY - r.top) / r.height - 0.5 });
      }}
    >
      {LAYERS.map((layer) => (
        <div
          key={layer.text}
          className="absolute font-black tracking-tighter"
          style={{
            fontSize: layer.size,
            color: layer.color,
            transform: `translate(${pos.x * layer.depth}px, ${pos.y * layer.depth}px)`,
            filter: `blur(${(3 - LAYERS.indexOf(layer)) * 0.6}px)`,
          }}
        >
          {layer.text}
        </div>
      ))}
    </main>
  );
}
