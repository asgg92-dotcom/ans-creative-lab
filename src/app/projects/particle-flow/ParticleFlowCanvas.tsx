'use client';

import { useEffect, useRef } from 'react';

const INITIAL_COUNT = 2400;
const SPAWN_COUNT = 80;
const MOUSE_RADIUS = 140;
const MOUSE_FORCE = 0.35;
const FLOW_STRENGTH = 0.08;
const DAMPING = 0.96;
const MAX_PARTICLES = 6000;

const COLORS = ['#ffffff', '#ffffff', '#ffffff', '#a8d8ff', '#5ac8fa', '#007aff', '#7eb8ff'];

interface Particle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  alpha: number;
  color: string;
}

function flowAngle(x: number, y: number, time: number): number {
  const s = 0.003;
  return (
    Math.sin(x * s + time * 0.4) * Math.cos(y * s + time * 0.3) * 2 +
    Math.sin(x * s * 0.7 - y * s * 0.5 + time * 0.2) * 1.5
  );
}

function createParticle(x: number, y: number, spread = 0): Particle {
  const angle = Math.random() * Math.PI * 2;
  const speed = spread > 0 ? 0.5 + Math.random() * 2.5 : (Math.random() - 0.5) * 0.3;
  return {
    x: x + (Math.random() - 0.5) * spread,
    y: y + (Math.random() - 0.5) * spread,
    vx: Math.cos(angle) * speed,
    vy: Math.sin(angle) * speed,
    size: 0.8 + Math.random() * 1.8,
    alpha: 0.35 + Math.random() * 0.65,
    color: COLORS[Math.floor(Math.random() * COLORS.length)],
  };
}

function initParticles(width: number, height: number): Particle[] {
  const cx = width / 2;
  const cy = height / 2;
  const scale = Math.min(width, height) * 0.32;
  const particles: Particle[] = [];

  for (let i = 0; i < INITIAL_COUNT; i++) {
    const t = (i / INITIAL_COUNT) * Math.PI * 2;
    const x = cx + Math.sin(t) * scale + (Math.random() - 0.5) * 40;
    const y = cy + Math.sin(t) * Math.cos(t) * scale * 0.55 + (Math.random() - 0.5) * 40;
    particles.push(createParticle(x, y));
  }

  return particles;
}

export default function ParticleFlowCanvas({
  radiusRef,
  forceRef,
  flowRef,
}: {
  radiusRef: { current: number };
  forceRef: { current: number };
  flowRef: { current: number };
}) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const particlesRef = useRef<Particle[]>([]);
  const mouseRef = useRef({ x: -9999, y: -9999, active: false, attract: false });
  const rafRef = useRef<number>(0);
  const timeRef = useRef(0);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio, 2);
      canvas.width = window.innerWidth * dpr;
      canvas.height = window.innerHeight * dpr;
      canvas.style.width = `${window.innerWidth}px`;
      canvas.style.height = `${window.innerHeight}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      if (particlesRef.current.length === 0) {
        particlesRef.current = initParticles(window.innerWidth, window.innerHeight);
      }
    };

    resize();
    window.addEventListener('resize', resize);

    const handlePointerMove = (e: PointerEvent) => {
      mouseRef.current = { x: e.clientX, y: e.clientY, active: true, attract: e.shiftKey };
    };

    const handlePointerLeave = () => {
      mouseRef.current = { x: -9999, y: -9999, active: false, attract: false };
    };

    const handlePointerDown = (e: PointerEvent) => {
      const particles = particlesRef.current;
      const remaining = MAX_PARTICLES - particles.length;
      const count = Math.min(SPAWN_COUNT, remaining);
      for (let i = 0; i < count; i++) {
        particles.push(createParticle(e.clientX, e.clientY, 30));
      }
    };

    window.addEventListener('pointermove', handlePointerMove);
    window.addEventListener('pointerleave', handlePointerLeave);
    window.addEventListener('pointerdown', handlePointerDown);

    const animate = () => {
      const w = window.innerWidth;
      const h = window.innerHeight;
      const particles = particlesRef.current;
      const mouse = mouseRef.current;
      timeRef.current += 0.016;
      const time = timeRef.current;

      ctx.fillStyle = 'rgba(0, 0, 0, 0.08)';
      ctx.fillRect(0, 0, w, h);

      ctx.globalCompositeOperation = 'lighter';

      for (const p of particles) {
        const angle = flowAngle(p.x, p.y, time);
        p.vx += Math.cos(angle) * flowRef.current;
        p.vy += Math.sin(angle) * flowRef.current;

        if (mouse.active) {
          const dx = p.x - mouse.x;
          const dy = p.y - mouse.y;
          const dist = Math.hypot(dx, dy);
          if (dist < radiusRef.current && dist > 0) {
            const force = (1 - dist / radiusRef.current) * forceRef.current * (mouse.attract ? -1.4 : 1);
            p.vx += (dx / dist) * force;
            p.vy += (dy / dist) * force;
          }
        }

        const ox = p.x;
        const oy = p.y;
        p.vx *= DAMPING;
        p.vy *= DAMPING;
        p.x += p.vx;
        p.y += p.vy;

        if (p.x < -20) p.x = w + 20;
        if (p.x > w + 20) p.x = -20;
        if (p.y < -20) p.y = h + 20;
        if (p.y > h + 20) p.y = -20;

        const hue = ((Math.atan2(p.vy, p.vx) * 180) / Math.PI + 360) % 360;
        ctx.beginPath();
        ctx.moveTo(ox, oy);
        ctx.lineTo(p.x, p.y);
        ctx.strokeStyle = `hsl(${hue} 85% 62%)`;
        ctx.globalAlpha = p.alpha;
        ctx.lineWidth = p.size;
        ctx.lineCap = 'round';
        ctx.stroke();
      }

      ctx.globalCompositeOperation = 'source-over';
      ctx.globalAlpha = 1;

      rafRef.current = requestAnimationFrame(animate);
    };

    rafRef.current = requestAnimationFrame(animate);

    return () => {
      window.removeEventListener('resize', resize);
      window.removeEventListener('pointermove', handlePointerMove);
      window.removeEventListener('pointerleave', handlePointerLeave);
      window.removeEventListener('pointerdown', handlePointerDown);
      cancelAnimationFrame(rafRef.current);
    };
  }, []);

  return (
    <>
      <canvas
        ref={canvasRef}
        className="absolute inset-0 w-full h-full cursor-crosshair"
      />
      <p className="pointer-events-none absolute bottom-8 left-0 right-0 text-center text-xs tracking-[0.25em] text-white/40">
        MOVE REPELS · SHIFT ATTRACTS · CLICK ADDS
      </p>
    </>
  );
}
