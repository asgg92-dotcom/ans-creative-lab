'use client';

import { useEffect, useState } from 'react';

const CODE = '1234';

export function PasscodeGate({ children }: { children: React.ReactNode }) {
  const [value, setValue] = useState('');
  const [unlocked, setUnlocked] = useState(false);
  const [ready, setReady] = useState(false);
  const [wrong, setWrong] = useState(false);

  useEffect(() => {
    if (sessionStorage.getItem('linkhub-list-gate') === 'ok') setUnlocked(true);
    setReady(true);
  }, []);

  useEffect(() => {
    if (!ready || unlocked || wrong) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Backspace') {
        setValue((current) => current.slice(0, -1));
        return;
      }
      if (!/^[0-9]$/.test(event.key)) return;
      event.preventDefault();
      setValue((current) => {
        const next = (current + event.key).slice(0, 4);
        if (next.length === 4) submit(next);
        return next;
      });
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [ready, unlocked, wrong]);

  const submit = (next: string) => {
    if (next === CODE) {
      sessionStorage.setItem('linkhub-list-gate', 'ok');
      setUnlocked(true);
      return;
    }
    setWrong(true);
    window.setTimeout(() => {
      setValue('');
      setWrong(false);
    }, 450);
  };

  if (!ready) return <main className="min-h-screen bg-black" />;
  if (unlocked) return children;

  return (
    <main className="flex min-h-screen items-center justify-center bg-black px-6">
      <input
        type="password"
        inputMode="numeric"
        readOnly
        value={value}
        className={`w-40 border-0 border-b bg-transparent text-center text-2xl tracking-[0.4em] text-white outline-none ${
          wrong ? 'border-red-500' : 'border-white/30'
        }`}
      />
    </main>
  );
}
