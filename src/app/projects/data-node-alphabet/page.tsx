'use client';

import DataNodeAlphabetCanvas from './DataNodeAlphabetCanvas';

export default function DataNodeAlphabetPage() {
  return (
    <main className="relative h-screen w-full overflow-hidden bg-[#111111]">
      <DataNodeAlphabetCanvas />
      <div className="pointer-events-none absolute inset-0 shadow-[inset_0_0_140px_rgba(0,0,0,0.55)]" />
      <p className="pointer-events-none absolute bottom-8 left-0 right-0 text-center text-xs tracking-[0.25em] text-white/45">
        TYPE A–Z · BACKSPACE
      </p>
    </main>
  );
}
