'use client';

import { useEffect, useRef, useState } from 'react';

const WORDS = ['HOLD', 'STILL', 'BLINK', 'FRAME', 'CUT'];

export default function StrobeWordsPage() {
  const rate = useRef(700);
  const [word, setWord] = useState(WORDS[0]);
  useEffect(() => {
    let timer = 0;
    let i = 0;
    const loop = () => {
      i = (i + 1) % WORDS.length;
      setWord(WORDS[i]);
      timer = window.setTimeout(loop, rate.current);
    };
    timer = window.setTimeout(loop, rate.current);
    return () => clearTimeout(timer);
  }, []);
  return (
    <main
      className="flex h-screen items-center justify-center bg-black"
      onPointerMove={(e) => {
        rate.current = 80 + (e.clientX / innerWidth) * 900;
      }}
    >
      <h1 className="relative text-[18vw] font-black tracking-tighter">
        <span className="absolute text-[#ff4d2e] mix-blend-screen" style={{ transform: 'translate(-8px, 0)' }}>{word}</span>
        <span className="absolute text-[#3ddc84] mix-blend-screen" style={{ transform: 'translate(8px, 0)' }}>{word}</span>
        <span className="relative text-white">{word}</span>
      </h1>
    </main>
  );
}
