'use client';

import { useRef, useState } from 'react';
import { ControlDock, SliderControl } from '@/components/experiments/ControlDock';
import MetaballTypographyCanvas from './MetaballTypographyCanvas';

export default function MetaballTypographyPage() {
  const wobbleRef = useRef(1);
  const [wobble, setWobble] = useState(1);
  wobbleRef.current = wobble;

  return (
    <main className="relative h-screen w-full overflow-hidden bg-black">
      <MetaballTypographyCanvas wobbleRef={wobbleRef} />
      <div className="pointer-events-none absolute inset-0 z-10 shadow-[inset_0_0_160px_rgba(0,0,0,0.55)]" />
      <p className="pointer-events-none absolute bottom-8 left-0 right-0 z-10 text-center text-xs tracking-[0.25em] text-white/45">
        TYPE · BACKSPACE · ESC
      </p>
      <ControlDock>
        <SliderControl label="흔들림" value={wobble} min={0} max={3} onChange={setWobble} />
      </ControlDock>
    </main>
  );
}
