'use client';

import { useState } from 'react';

export default function DominoRowPage() {
  const [fallen, setFallen] = useState<number[]>([]);
  return (
    <main className="flex h-screen items-end justify-center gap-2 bg-[#f6f1e8] pb-24">
      {Array.from({ length: 18 }, (_, i) => (
        <button
          key={i}
          type="button"
          className="h-32 w-5 origin-bottom bg-[#141414] transition-transform duration-300"
          style={{
            transitionDelay: fallen.includes(i) ? `${i * 40}ms` : '0ms',
            transform: fallen.includes(i) ? 'rotate(78deg)' : 'none',
          }}
          onClick={() => setFallen(Array.from({ length: 18 - i }, (_, n) => i + n))}
        />
      ))}
    </main>
  );
}
