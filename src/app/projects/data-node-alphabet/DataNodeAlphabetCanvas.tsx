'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import { buildGlyphElements, type BuiltGlyph, type GlyphElement, type PolyShape } from './glyphBuilder';

// ── Constants ──────────────────────────────────────────────────────────────

const CELL = 22;
const GAP = 18;
const ROW_GAP = 32;
const BASE_ANIM_MS  = 520;
const BASE_HOLD_MS  = 3640;
const BASE_EXPLODE_MS = 1100;
const BG = '#111111';
const GLYPH_W = CELL * 5 + GAP;
const GLYPH_H = CELL * 7;
const WRAP_PAD = 48;
const PAD_V = 56;

// ── Types ──────────────────────────────────────────────────────────────────

type Theme = 'colorful' | 'mono' | 'neon' | 'pastel';
type Speed = 'slow' | 'normal' | 'fast';
interface Settings { speed: Speed; density: number; theme: Theme; letterSpacing: number; }

// ── Theme palettes ──────────────────────────────────────────────────────────

const PALETTES: Record<Theme, string[]> = {
  colorful: ['#ff4d6d','#ff9f1c','#ffca3a','#52d45a','#1bc8f5','#8b5cf6','#f472b6','#34d399','#fb923c','#60a5fa','#ffffff','#ffe066'],
  mono:     ['#ffffff','#e0e0e0','#c0c0c0','#a0a0a0','#777777','#555555'],
  neon:     ['#ff0080','#00ffff','#ff6600','#00ff41','#ff00ff','#ffff00','#00ccff','#ff4400','#cc00ff'],
  pastel:   ['#ffb3c1','#ffd6a5','#fdffb6','#caffbf','#9bf6ff','#a0c4ff','#bdb2ff','#ffc6ff','#ffe4e1','#e0f7fa'],
};
const SPEED_MULT: Record<Speed, number> = { slow: 2.2, normal: 1.0, fast: 0.4 };

// ── Sound Engine ────────────────────────────────────────────────────────────

function createSoundEngine() {
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const ctx = new (window.AudioContext || (window as any).webkitAudioContext)() as AudioContext;
  let ambientDone = false;

  const resume = () => { if (ctx.state === 'suspended') ctx.resume(); };

  function playTyping() {
    resume();
    const len = Math.floor(ctx.sampleRate * 0.04);
    const buf = ctx.createBuffer(1, len, ctx.sampleRate);
    const d = buf.getChannelData(0);
    for (let i = 0; i < len; i++) d[i] = Math.random() * 2 - 1;
    const src = ctx.createBufferSource(); src.buffer = buf;
    const filt = ctx.createBiquadFilter();
    filt.type = 'bandpass';
    filt.frequency.value = 1200 + Math.random() * 3000;
    filt.Q.value = 10;
    const g = ctx.createGain();
    g.gain.setValueAtTime(0.20, ctx.currentTime);
    g.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.07);
    src.connect(filt); filt.connect(g); g.connect(ctx.destination);
    src.start();
  }

  function playExplosion() {
    resume();
    const osc = ctx.createOscillator();
    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(260, ctx.currentTime);
    osc.frequency.exponentialRampToValueAtTime(35, ctx.currentTime + 0.28);
    const g = ctx.createGain();
    g.gain.setValueAtTime(0.16, ctx.currentTime);
    g.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.28);
    osc.connect(g); g.connect(ctx.destination);
    osc.start(); osc.stop(ctx.currentTime + 0.3);
  }

  function startAmbient() {
    if (ambientDone) return; ambientDone = true; resume();
    const len = ctx.sampleRate * 4;
    const buf = ctx.createBuffer(1, len, ctx.sampleRate);
    const d = buf.getChannelData(0);
    for (let i = 0; i < len; i++) d[i] = Math.random() * 2 - 1;
    const src = ctx.createBufferSource(); src.buffer = buf; src.loop = true;
    const lp = ctx.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 110;
    const g = ctx.createGain(); g.gain.value = 0;
    src.connect(lp); lp.connect(g); g.connect(ctx.destination);
    src.start();
    g.gain.linearRampToValueAtTime(0.045, ctx.currentTime + 5);
  }

  return { playTyping, playExplosion, startAmbient };
}
type SoundEngine = ReturnType<typeof createSoundEngine>;

// ── Helpers ─────────────────────────────────────────────────────────────────

function easeOutCubic(t: number) { return 1 - (1 - t) ** 3; }
function easeInCubic(t: number)  { return t * t * t; }

function scatterOffset(mag: number, seed: number) {
  let s = seed;
  const rnd = () => { s = (s * 9301 + 49297) % 233280; return s / 233280; };
  const ang = rnd() * Math.PI * 2;
  const m = mag * (0.6 + rnd());
  return { dx: Math.cos(ang) * m, dy: Math.sin(ang) * m };
}

function twinkleState(elIdx: number, now: number, palette: string[]) {
  if (((elIdx * 2654435761) >>> 0) % 5 < 2) return { alpha: 1, color: null as string | null };
  const phase = ((elIdx * 9973) >>> 0) % 1200;
  const interval = 550 + ((elIdx * 137) >>> 0) % 750;
  const tick = Math.floor((now + phase) / interval);
  const frac = ((now + phase) % interval) / interval;
  let alpha: number;
  if (frac < 0.10)       alpha = frac / 0.10;
  else if (frac < 0.70)  alpha = 1;
  else if (frac < 0.85)  alpha = 1 - (frac - 0.70) / 0.15;
  else                   alpha = 0;
  return { alpha, color: palette[(tick + elIdx * 3) % palette.length] };
}

// ── Draw Element ─────────────────────────────────────────────────────────────

function drawElement(
  ctx: CanvasRenderingContext2D,
  el: GlyphElement,
  ox: number, oy: number,
  p: number, ep: number,
  dx: number, dy: number,
  now: number, elIdx: number,
  palette: string[],
  localMX: number, localMY: number,
) {
  const t  = easeOutCubic(p);
  const nx = ox + el.t * 2 - 1;
  const ny = oy;
  // 폭발 시 가속(easeInCubic) + 대거리 이동 → 페이드 없이 화면 밖으로 퇴장
  const ept  = ep > 0 ? easeInCubic(ep) : 0;
  const exDx = ept * dx * 22;
  const exDy = ept * dy * 22;

  const fullyIn = p >= 1 && ep === 0;
  const tw = fullyIn
    ? twinkleState(elIdx, now, palette)
    : { alpha: 1, color: null as string | null };
  const color = tw.color ?? palette[elIdx % palette.length];
  ctx.globalAlpha = fullyIn ? tw.alpha : 1;

  // Mouse repulsion — fullyIn 및 폭발 중 모두 적용
  // 폭발 중에는 실제 날아간 위치(exDx/exDy 포함)로 거리 계산
  let rx = 0, ry = 0;
  if (fullyIn || ep > 0) {
    let ecx = nx, ecy = ny;
    if (el.kind === 'ring' || el.kind === 'dot') { ecx = nx + el.cx; ecy = ny + el.cy; }
    else if (el.kind === 'hatch') { ecx = nx + el.x + el.w * 0.5; ecy = ny + el.y + el.h * 0.5; }
    else if (el.kind === 'core') { ecx = nx + el.x + el.w * 0.5; ecy = ny + el.y + el.h * 0.5; }
    // 폭발 오프셋을 더해 실제 현재 위치로 계산
    const curX = ecx + exDx;
    const curY = ecy + exDy;
    const dist = Math.hypot(curX - localMX, curY - localMY);
    const HARD_R = 100;
    const SOFT_R = 720;
    const ang = Math.atan2(curY - localMY, curX - localMX);
    if (dist < HARD_R && dist > 0.5) {
      const push = HARD_R - dist;
      rx = Math.cos(ang) * push;
      ry = Math.sin(ang) * push;
    } else if (dist < SOFT_R) {
      const force = ((1 - dist / SOFT_R) ** 2) * 22;
      rx = Math.cos(ang) * force;
      ry = Math.sin(ang) * force;
    }
  }

  const xo = exDx + rx, yo = exDy + ry;

  if (el.kind === 'hatch') {
    ctx.fillStyle = color;
    ctx.fillRect(nx + el.x * t + dx * (1 - t) + xo, ny + el.y * t + dy * (1 - t) + yo, el.w, el.h * t + 0.5);
  } else if (el.kind === 'ring') {
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.arc(nx + el.cx * t + dx * (1 - t) + xo, ny + el.cy * t + dy * (1 - t) + yo, el.r * (0.2 + 0.8 * t), 0, Math.PI * 2);
    ctx.fill();
  } else if (el.kind === 'dot') {
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.arc(nx + el.cx * t + dx * (1 - t) + xo, ny + el.cy * t + dy * (1 - t) + yo, el.r * (0.25 + 0.75 * t), 0, Math.PI * 2);
    ctx.fill();
  } else if (el.kind === 'pulse') {
    ctx.fillStyle = color;
    for (let i = 0; i < el.xs.length; i++) {
      ctx.beginPath();
      ctx.arc(nx + el.xs[i] * t + dx * (1 - t) + xo, ny + el.y * t + dy * (1 - t) + yo, 1.8 * t + 0.2, 0, Math.PI * 2);
      ctx.fill();
    }
  } else if (el.kind === 'poly') {
    const poly = el as PolyShape;
    if (poly.vx.length < 2) { ctx.globalAlpha = 1; return; }
    ctx.beginPath();
    ctx.moveTo(nx + poly.vx[0] * t + dx * (1 - t) + xo, ny + poly.vy[0] * t + dy * (1 - t) + yo);
    for (let i = 1; i < poly.vx.length; i++) {
      ctx.lineTo(nx + poly.vx[i] * t + dx * (1 - t) + xo, ny + poly.vy[i] * t + dy * (1 - t) + yo);
    }
    ctx.closePath();
    ctx.fillStyle = color;
    ctx.fill();
  } else if (el.kind === 'core') {
    const ex = nx + el.x * t + dx * (1 - t) + xo;
    const ey = ny + el.y * t + dy * (1 - t) + yo;
    const ew = el.w * t, eh = el.h * t;
    if (ew < 2 || eh < 2) { ctx.globalAlpha = 1; return; }
    ctx.fillStyle = color;
    ctx.fillRect(ex, ey, ew, eh);
    const rows = el.pixels.length, cols = el.pixels[0].length;
    const pw = ew / cols, ph = eh / rows;
    for (let r = 0; r < rows; r++) {
      for (let c = 0; c < cols; c++) {
        if (!el.pixels[r][c]) continue;
        ctx.fillStyle = BG;
        ctx.fillRect(ex + c * pw, ey + r * ph, Math.max(1, pw - 0.3), Math.max(1, ph - 0.3));
      }
    }
  }
  ctx.globalAlpha = 1;
}

// ── Types ────────────────────────────────────────────────────────────────────

interface TypedSlot {
  char: string; built: BuiltGlyph; start: number; scatterSeed: number;
  explodeStart: number | null; scale: number; angle: number;
}
type LineItem = TypedSlot | null | 'space';

function glyphItemWidth(item: TypedSlot | 'space'): number {
  return item === 'space' ? GLYPH_W * 0.6 : GLYPH_W * item.scale + GAP * (item.scale - 1);
}
function calcRowWidth(row: (TypedSlot | 'space')[]): number {
  if (!row.length) return 0;
  return row.reduce((acc, item, idx) => acc + glyphItemWidth(item) + (idx > 0 ? GAP : 0), 0);
}

// ── Settings Panel ───────────────────────────────────────────────────────────

function SettingsPanel({ settings, onChange }: {
  settings: Settings;
  onChange: (patch: Partial<Settings>) => void;
}) {
  const btn = (active: boolean) => ({
    flex: 1, padding: '4px 0', cursor: 'pointer', borderRadius: 3, fontSize: 11,
    background: active ? '#ffffff' : 'transparent',
    color: active ? '#000000' : '#999999',
    border: '1px solid rgba(255,255,255,0.18)',
    fontFamily: 'monospace',
  } as React.CSSProperties);

  const label: React.CSSProperties = {
    color: '#666', fontSize: 10, letterSpacing: 1.5, marginBottom: 6, display: 'block',
  };

  return (
    <div style={{
      position: 'absolute', bottom: 20, right: 20, zIndex: 20, fontFamily: 'monospace',
      background: 'rgba(14,14,14,0.92)', border: '1px solid rgba(255,255,255,0.12)',
      padding: 16, borderRadius: 8, width: 230,
      backdropFilter: 'blur(12px)',
      display: 'flex', flexDirection: 'column', gap: 14,
    }}>
      {/* Speed */}
      <div>
        <span style={label}>SPEED</span>
        <div style={{ display: 'flex', gap: 4 }}>
          {(['slow', 'normal', 'fast'] as Speed[]).map(s => (
            <button key={s} style={btn(settings.speed === s)}
              onMouseDown={e => { e.preventDefault(); e.stopPropagation(); onChange({ speed: s }); }}>
              {s}
            </button>
          ))}
        </div>
      </div>
      {/* Density */}
      <div>
        <span style={label}>DENSITY  {Math.round(settings.density * 100)}%</span>
        <input type="range" min={0.25} max={1} step={0.05}
          value={settings.density}
          onChange={e => onChange({ density: parseFloat(e.target.value) })}
          style={{ width: '100%', accentColor: '#60a5fa' }}
        />
      </div>
      {/* Theme */}
      <div>
        <span style={label}>THEME</span>
        <div style={{ display: 'flex', gap: 4 }}>
          {(['colorful', 'mono', 'neon', 'pastel'] as Theme[]).map(t => (
            <button key={t} style={{ ...btn(settings.theme === t), fontSize: 9 }}
              onMouseDown={e => { e.preventDefault(); e.stopPropagation(); onChange({ theme: t }); }}>
              {t}
            </button>
          ))}
        </div>
      </div>
      {/* Letter Spacing */}
      <div>
        <span style={label}>SPACING  {settings.letterSpacing > 0 ? '+' : ''}{settings.letterSpacing}px</span>
        <input type="range" min={-100} max={100} step={1}
          value={settings.letterSpacing}
          onChange={e => onChange({ letterSpacing: parseInt(e.target.value) })}
          style={{ width: '100%', accentColor: '#60a5fa' }}
        />
      </div>
      {/* Theme preview dots */}
      <div style={{ display: 'flex', gap: 3 }}>
        {PALETTES[settings.theme].slice(0, 10).map((c, i) => (
          <div key={i} style={{ width: 14, height: 14, borderRadius: '50%', background: c, flexShrink: 0 }} />
        ))}
      </div>
    </div>
  );
}

// ── Main Component ───────────────────────────────────────────────────────────

export default function DataNodeAlphabetCanvas() {
  const canvasRef   = useRef<HTMLCanvasElement>(null);
  const itemsRef    = useRef<LineItem[]>([]);
  const [, bump]    = useState(0);
  const rafRef      = useRef<number>(0);
  const mousePosRef = useRef({ x: -9999, y: -9999 });
  const soundRef    = useRef<SoundEngine | null>(null);

  const [settings, setSettings] = useState<Settings>({ speed: 'normal', density: 1, theme: 'colorful', letterSpacing: 0 });
  const settingsRef = useRef(settings);
  useEffect(() => { settingsRef.current = settings; }, [settings]);

  const patchSettings = useCallback((patch: Partial<Settings>) => {
    setSettings(prev => ({ ...prev, ...patch }));
  }, []);

  // ── layout helpers ──────────────────────────────────────────────────────

  const getLastRow = useCallback((): (TypedSlot | 'space')[] => {
    const items = itemsRef.current;
    const row: (TypedSlot | 'space')[] = [];
    for (let i = items.length - 1; i >= 0; i--) {
      if (items[i] === null) break;
      row.unshift(items[i] as TypedSlot | 'space');
    }
    return row;
  }, []);

  const autoWrap = useCallback((w: number) => {
    const W  = canvasRef.current?.width ?? window.innerWidth;
    const ls = settingsRef.current.letterSpacing;
    const lastRow = getLastRow();
    const currentW = calcRowWidth(lastRow) + ls * Math.max(0, lastRow.length - 1);
    const gap = lastRow.length > 0 ? GAP + ls : 0;
    if (currentW + gap + w > W - WRAP_PAD * 2) {
      itemsRef.current.push(null);
    }
  }, [getLastRow]);

  // ── push helpers ────────────────────────────────────────────────────────

  const pushLetter = useCallback((ch: string) => {
    const seed  = (Math.random() * 0xffffffff) >>> 0;
    const built = buildGlyphElements(ch, seed, CELL);
    if (!built) return;
    const scale = 0.6 + Math.random() * 1.2;
    const angle = (Math.random() - 0.5) * (Math.PI / 6);
    autoWrap(GLYPH_W * scale + GAP * (scale - 1));
    itemsRef.current.push({ char: ch, built, start: performance.now(),
      scatterSeed: (Math.random() * 0xffffffff) >>> 0, explodeStart: null, scale, angle });
    soundRef.current?.playTyping();
    soundRef.current?.startAmbient();
    bump(n => n + 1);
  }, [autoWrap]);

  const pushNewline = useCallback(() => { itemsRef.current.push(null);    bump(n => n + 1); }, []);
  const pushSpace   = useCallback(() => { autoWrap(GLYPH_W * 0.6); itemsRef.current.push('space'); bump(n => n + 1); }, [autoWrap]);
  const popItem     = useCallback(() => { itemsRef.current.pop(); bump(n => n + 1); }, []);

  const explodeAll  = useCallback(() => {
    const now = performance.now();
    let triggered = false;
    for (const item of itemsRef.current) {
      if (!item || item === 'space') continue;
      if (item.explodeStart === null) {
        item.explodeStart = now;
        soundRef.current?.playExplosion();
        triggered = true;
      }
    }
    if (triggered) bump(n => n + 1);
  }, []);

  // ── keyboard ────────────────────────────────────────────────────────────

  useEffect(() => {
    const SUPPORTED = new Set([
      '0','1','2','3','4','5','6','7','8','9',
      '!','?','.',',','-','+','=','*','/','#','@','&','%','^','(',')','>','<',"'",
    ]);
    const onKey = (e: KeyboardEvent) => {
      if (e.metaKey || e.ctrlKey || e.altKey) return;
      if (!soundRef.current) soundRef.current = createSoundEngine();
      if (e.key === 'Backspace') { e.preventDefault(); popItem(); return; }
      if (e.key === 'Enter')     { e.preventDefault(); pushNewline(); return; }
      if (e.key === ' ')         { e.preventDefault(); pushSpace(); return; }
      if (e.key.length === 1) {
        const k = e.key;
        if ((k >= 'A' && k <= 'Z') || (k >= 'a' && k <= 'z') || SUPPORTED.has(k)) {
          e.preventDefault(); pushLetter(k);
        }
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [pushLetter, pushNewline, pushSpace, popItem]);

  // ── mouse tracking ───────────────────────────────────────────────────────

  useEffect(() => {
    const onMove = (e: MouseEvent) => { mousePosRef.current = { x: e.clientX, y: e.clientY }; };
    const onLeave = () => { mousePosRef.current = { x: -9999, y: -9999 }; };
    window.addEventListener('mousemove', onMove);
    window.addEventListener('mouseleave', onLeave);
    return () => { window.removeEventListener('mousemove', onMove); window.removeEventListener('mouseleave', onLeave); };
  }, []);

  // ── render loop ──────────────────────────────────────────────────────────

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const drawFrame = () => {
      rafRef.current = requestAnimationFrame(drawFrame);
      const W = canvas.width, H = canvas.height;
      const now = performance.now();
      const { speed, density, theme, letterSpacing: ls } = settingsRef.current;
      const sm      = SPEED_MULT[speed];
      const animMs  = BASE_ANIM_MS  * sm;
      const holdMs  = BASE_HOLD_MS  * sm;
      const explMs  = BASE_EXPLODE_MS * sm;
      const palette = PALETTES[theme];

      // Background
      ctx.fillStyle = BG;
      ctx.fillRect(0, 0, W, H);

      // Background hatch
      ctx.strokeStyle = 'rgba(255,255,255,0.04)';
      ctx.lineWidth = 1;
      for (let x = 0; x < W; x += 24) {
        ctx.beginPath();
        const jitter = (y: number) => Math.sin(y * 0.04 + x * 0.08) * 1.2;
        for (let y = 0; y < H; y += 3) {
          if (y === 0) ctx.moveTo(x + jitter(y), y);
          else         ctx.lineTo(x + jitter(y), y);
        }
        ctx.stroke();
      }

      const items = itemsRef.current;

      // Expire fully-exploded slots
      let changed = false;
      for (let i = items.length - 1; i >= 0; i--) {
        const item = items[i];
        if (!item || item === 'space') continue;
        if (item.explodeStart !== null && now - item.explodeStart > explMs) {
          items.splice(i, 1); changed = true;
        }
      }
      if (changed) bump(n => n + 1);

      // Set explosion timer; trigger sound
      for (const item of items) {
        if (!item || item === 'space') continue;
        if (item.explodeStart === null && now - item.start > animMs + holdMs) {
          item.explodeStart = now;
          soundRef.current?.playExplosion();
        }
      }

      // Build rows
      const rows: (TypedSlot | 'space')[][] = [[]];
      for (const item of items) {
        if (item === null) rows.push([]);
        else rows[rows.length - 1].push(item);
      }

      // 마지막 줄(현재 타이핑 중)이 항상 화면 세로 중앙에 고정
      const startY = H / 2 - GLYPH_H / 2 - (rows.length - 1) * (GLYPH_H + ROW_GAP);

      // Collect fully-in glyph centers for constellation
      const centers: { x: number; y: number }[] = [];

      for (let ri = 0; ri < rows.length; ri++) {
        const row = rows[ri];
        const rowW = row.reduce((acc, item, idx) => {
          const w = item === 'space' ? GLYPH_W * 0.6 : GLYPH_W * (item as TypedSlot).scale + GAP * ((item as TypedSlot).scale - 1);
          return acc + w + (idx > 0 ? GAP + ls : 0);
        }, 0) - (GAP + ls);
        let ox = (W - rowW) / 2;
        const rowY = startY + ri * (GLYPH_H + ROW_GAP);

        for (const item of row) {
          if (item === 'space') { ox += GLYPH_W * 0.6; continue; }
          const slot    = item;
          const elapsed = now - slot.start;
          const p  = Math.min(1, elapsed / animMs);
          const ep = slot.explodeStart !== null ? Math.min(1, (now - slot.explodeStart) / explMs) : 0;

          const glyphCx = ox + (slot.built.gridW * CELL) / 2;
          const glyphCy = rowY + (slot.built.gridH * CELL) / 2;

          if (p >= 1 && ep === 0) centers.push({ x: glyphCx, y: glyphCy });

          // Transform mouse → local glyph space
          const rawMX = mousePosRef.current.x, rawMY = mousePosRef.current.y;
          const relX = rawMX - glyphCx, relY = rawMY - glyphCy;
          const cosA = Math.cos(-slot.angle), sinA = Math.sin(-slot.angle);
          const localMX = glyphCx + (relX * cosA - relY * sinA) / slot.scale;
          const localMY = glyphCy + (relX * sinA + relY * cosA) / slot.scale;

          ctx.save();
          ctx.translate(glyphCx, glyphCy);
          ctx.rotate(slot.angle);
          ctx.scale(slot.scale, slot.scale);
          ctx.translate(-glyphCx, -glyphCy);

          for (let i = 0; i < slot.built.elements.length; i++) {
            // Density filter: deterministic per slot+element
            const elHash = ((slot.scatterSeed + i * 7919) >>> 0) % 1000;
            if (elHash >= density * 1000) continue;
            const el = slot.built.elements[i];
            const { dx, dy } = scatterOffset(CELL * 4.5, slot.scatterSeed + i * 9973);
            drawElement(ctx, el, ox, rowY, p, ep, dx, dy, now, i, palette, localMX, localMY);
          }

          ctx.restore();
          ox += GLYPH_W * slot.scale + GAP * (slot.scale - 1) + ls;
        }
      }

      // Constellation lines (between nearby fully-in glyph centers)
      if (centers.length > 1) {
        ctx.lineWidth = 0.6;
        const MAX_D = 280;
        for (let i = 0; i < centers.length; i++) {
          for (let j = i + 1; j < centers.length; j++) {
            const d = Math.hypot(centers[i].x - centers[j].x, centers[i].y - centers[j].y);
            if (d < MAX_D) {
              ctx.globalAlpha = (1 - d / MAX_D) * 0.22;
              ctx.strokeStyle = '#ffffff';
              ctx.beginPath();
              ctx.moveTo(centers[i].x, centers[i].y);
              ctx.lineTo(centers[j].x, centers[j].y);
              ctx.stroke();
            }
          }
        }
        ctx.globalAlpha = 1;
      }
    };

    const resize = () => { canvas.width = window.innerWidth; canvas.height = window.innerHeight; };
    resize();
    window.addEventListener('resize', resize);
    drawFrame();
    return () => { window.removeEventListener('resize', resize); cancelAnimationFrame(rafRef.current); };
  }, []);

  return (
    <div style={{ position: 'absolute', inset: 0, overflow: 'hidden' }}>
      <canvas
        ref={canvasRef}
        className="absolute inset-0 w-full h-full block touch-none select-none"
        style={{ display: 'block', background: BG, touchAction: 'none', cursor: 'crosshair' }}
        onClick={explodeAll}
      />
      <SettingsPanel settings={settings} onChange={patchSettings} />
    </div>
  );
}
