'use client';

import { useState } from 'react';

const REELS = [
  ['SLOW', 'LOUD', 'SOFT', 'WILD', 'QUIET'],
  ['LIGHT', 'COLOR', 'SHADOW', 'MOTION', 'SPACE'],
  ['STUDIO', 'FIELD', 'NIGHT', 'ROOM', 'CITY'],
];

export default function WordReelsPage() {
  const [index, setIndex] = useState([0, 2, 1]);
  const [spinning, setSpinning] = useState([false, false, false]);
  const [offset, setOffset] = useState([0, 0, 0]);

  const spin = () => {
    if (spinning.some(Boolean)) return;
    const next = REELS.map((words) => Math.floor(Math.random() * words.length));
    setSpinning([true, true, true]);
    setOffset(REELS.map((words) => words.length * 4));
    next.forEach((value, reel) => {
      window.setTimeout(() => {
        setIndex((prev) => prev.map((n, i) => (i === reel ? value : n)));
        setOffset((prev) => prev.map((n, i) => (i === reel ? 0 : n)));
        setSpinning((prev) => prev.map((n, i) => (i === reel ? false : n)));
      }, 700 + reel * 450);
    });
  };

  return (
    <main className="flex h-screen w-full flex-col items-center justify-center gap-10 bg-[#120d09] text-white">
      <button type="button" onClick={spin} className="flex gap-3">
        {REELS.map((words, reel) => (
          <span
            key={words[0]}
            className="relative h-28 w-40 overflow-hidden border border-white/15 bg-black md:h-32 md:w-52"
          >
            <span
              className={`absolute left-0 right-0 flex flex-col ${spinning[reel] ? 'blur-[3px]' : ''} transition-[transform,filter] duration-700 ease-[cubic-bezier(0.16,1,0.3,1)]`}
              style={{ transform: `translateY(${-offset[reel] * 112}px)` }}
            >
              {Array.from({ length: offset[reel] + 1 }, (_, step) => {
                const word = words[(index[reel] + step) % words.length];
                return (
                  <span key={step} className="flex h-28 items-center justify-center text-2xl font-black md:h-32 md:text-3xl">
                    {spinning[reel] && step === offset[reel] ? '····' : word}
                  </span>
                );
              })}
            </span>
          </span>
        ))}
      </button>
      <p className="text-xs tracking-[0.25em] text-white/40">
        {index.map((n, i) => REELS[i][n]).join(' · ')}
      </p>
    </main>
  );
}
