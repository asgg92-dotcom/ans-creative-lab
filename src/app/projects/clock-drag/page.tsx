'use client';

import { useEffect, useRef, useState } from 'react';

function pad(n: number) {
  return String(n).padStart(2, '0');
}

export default function ClockDragPage() {
  const target = useRef(10 * 60 + 24);
  const current = useRef(10 * 60 + 24);
  const dragging = useRef(false);
  const [minutes, setMinutes] = useState(10 * 60 + 24);

  useEffect(() => {
    let raf = 0;
    const tick = () => {
      const ease = dragging.current ? 0.28 : 0.08;
      current.current += (target.current - current.current) * ease;
      setMinutes(current.current);
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, []);

  const setFromPointer = (clientX: number, clientY: number, rect: DOMRect) => {
    const x = clientX - (rect.left + rect.width / 2);
    const y = clientY - (rect.top + rect.height / 2);
    let deg = (Math.atan2(y, x) * 180) / Math.PI + 90;
    if (deg < 0) deg += 360;
    const next = (deg / 360) * 12 * 60;
    const prev = target.current % (12 * 60);
    let delta = next - prev;
    if (delta > 6 * 60) delta -= 12 * 60;
    if (delta < -6 * 60) delta += 12 * 60;
    target.current += delta;
  };

  const hours = Math.floor(minutes / 60) % 12;
  const mins = Math.floor(minutes % 60);
  const hourAngle = ((minutes / 60) % 12) * 30;
  const minuteAngle = (minutes % 60) * 6;

  return (
    <main
      className="flex h-screen w-full cursor-grab items-center justify-center bg-[#f3efe6] text-[#141414] active:cursor-grabbing"
      onPointerDown={(e) => {
        dragging.current = true;
        e.currentTarget.setPointerCapture(e.pointerId);
        setFromPointer(e.clientX, e.clientY, e.currentTarget.getBoundingClientRect());
      }}
      onPointerMove={(e) => {
        if (!e.currentTarget.hasPointerCapture(e.pointerId)) return;
        setFromPointer(e.clientX, e.clientY, e.currentTarget.getBoundingClientRect());
      }}
      onPointerUp={() => {
        dragging.current = false;
      }}
    >
      <div className="relative h-[70vmin] w-[70vmin] rounded-full border-[14px] border-[#141414] bg-[#f7f4ee] shadow-[0_30px_80px_rgba(0,0,0,0.12)]">
        {Array.from({ length: 60 }, (_, i) => (
          <span
            key={i}
            className="absolute left-1/2 top-1/2 origin-bottom bg-[#141414]"
            style={{
              width: i % 5 === 0 ? 3 : 1,
              height: i % 5 === 0 ? '8%' : '4%',
              opacity: i % 5 === 0 ? 1 : 0.45,
              transform: `translate(-50%, -100%) rotate(${i * 6}deg) translateY(-31vmin)`,
            }}
          />
        ))}
        <span
          className="absolute left-1/2 top-1/2 z-10 h-[22%] w-[7px] origin-bottom rounded-full bg-[#141414]"
          style={{ transform: `translate(-50%, -100%) rotate(${hourAngle}deg)` }}
        />
        <span
          className="absolute left-1/2 top-1/2 z-10 h-[34%] w-[3px] origin-bottom rounded-full bg-[#ff4d2e]"
          style={{ transform: `translate(-50%, -100%) rotate(${minuteAngle}deg)` }}
        />
        <span className="absolute left-1/2 top-1/2 z-20 h-4 w-4 -translate-x-1/2 -translate-y-1/2 rounded-full bg-[#141414]" />
      </div>
      <p className="absolute bottom-10 font-mono text-3xl tracking-[0.2em]">
        {pad(hours === 0 ? 12 : hours)}:{pad(mins)}
      </p>
    </main>
  );
}
