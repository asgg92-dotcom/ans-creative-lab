'use client';

import { useEffect, useRef } from 'react';

function hsl(h: number, s: number, l: number) {
  const a = s / 100;
  const b = l / 100;
  const k = (n: number) => (n + h / 30) % 12;
  const f = (n: number) => b - a * Math.min(b, 1 - b) * Math.max(-1, Math.min(k(n) - 3, 9 - k(n), 1));
  return [f(0) * 255, f(8) * 255, f(4) * 255];
}

export default function PixelSortPage() {
  const ref = useRef<HTMLCanvasElement>(null);
  const cols = useRef<number[]>([]);

  const paint = () => {
    const canvas = ref.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    const image = ctx.createImageData(canvas.width, canvas.height);
    for (let x = 0; x < canvas.width; x++) {
      const hue = cols.current[x] ?? 0;
      const [r, g, b] = hsl(hue, 75, 48);
      for (let y = 0; y < canvas.height; y += 2) {
        const i = (y * canvas.width + x) * 4;
        image.data[i] = r;
        image.data[i + 1] = g;
        image.data[i + 2] = b;
        image.data[i + 3] = 255;
        if (y + 1 < canvas.height) {
          const j = ((y + 1) * canvas.width + x) * 4;
          image.data[j] = r * 0.7;
          image.data[j + 1] = g * 0.7;
          image.data[j + 2] = b * 0.7;
          image.data[j + 3] = 255;
        }
      }
    }
    ctx.putImageData(image, 0, 0);
  };

  useEffect(() => {
    const canvas = ref.current;
    if (!canvas) return;
    const resize = () => {
      canvas.width = Math.floor(innerWidth / 2);
      canvas.height = Math.floor(innerHeight / 2);
      canvas.style.width = `${innerWidth}px`;
      canvas.style.height = `${innerHeight}px`;
      cols.current = Array.from({ length: canvas.width }, (_, x) => (x / canvas.width) * 360);
      paint();
    };
    resize();
    addEventListener('resize', resize);
    return () => removeEventListener('resize', resize);
  }, []);

  return (
    <canvas
      ref={ref}
      className="h-screen w-full cursor-col-resize bg-black"
      onPointerMove={(e) => {
        if (e.buttons !== 1 || !ref.current) return;
        const scale = ref.current.width / ref.current.clientWidth;
        const x = Math.floor(e.nativeEvent.offsetX * scale);
        const start = Math.max(0, x - 30);
        const slice = cols.current.slice(start, x + 30).sort((a, b) => a - b);
        cols.current.splice(start, slice.length, ...slice);
        paint();
      }}
    />
  );
}
