'use client';

import { useState } from 'react';

const ROWS = ['ARRIVE', 'DEPART', 'SIGNAL', 'MOTION'];

export default function SplitFlapPage() {
  const [n, setN] = useState(0);
  const word = ROWS[n % ROWS.length];
  return (
    <main className="flex h-screen items-center justify-center gap-2 bg-[#10110f]" onClick={() => setN((v) => v + 1)}>
      {word.split('').map((letter, i) => (
        <span key={`${n}-${i}`} className="flex h-28 w-16 items-center justify-center bg-[#1c1c18] text-5xl font-black text-[#f2c14e] shadow-[inset_0_14px_0_#000]">
          {letter}
        </span>
      ))}
    </main>
  );
}
