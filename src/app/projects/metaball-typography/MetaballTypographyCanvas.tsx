'use client';

import { useCallback, useEffect, useRef } from 'react';

// ── Constants ──────────────────────────────────────────────────────────────────
const CH      = 400;     // char height (canvas px)
const CW      = 270;     // char width
const BR_POS  = 17;      // positive ball radius
const BR_NEG  = 32;      // negative ball radius (punches holes)
const SS_POS  = 32;      // positive sample step
const SS_NEG  = 96;      // negative sample step (coarser)
const IA      = 6.0;     // idle wobble amplitude
const IS      = 1.5;     // idle wobble speed
const MB      = 640;     // max balls in texture (GPU handles this fine on modern hardware)
const SPAWN   = 700;     // spawn animation ms
const MAX_FL  = 20;      // max simultaneous floating chars
const SPD_MIN = 0.030;   // min float speed (px/ms)
const SPD_MAX = 0.068;   // max float speed (px/ms)

// ── Types ──────────────────────────────────────────────────────────────────────
interface Ball {
  lx: number; ly: number;   // local position (0..CW, 0..CH)
  r:  number;               // signed radius: + fill, − hole
  sx: number; sy: number;   // scatter offset (spawn anim)
  phX: number; phY: number;
  frX: number; frY: number;
  amX: number; amY: number;
}

interface FloatingChar {
  balls: Ball[];
  spawnTime: number;
  x: number; y: number;    // screen center
  vx: number; vy: number;  // velocity (px/ms)
  angle: number;
  vAngle: number;           // angular velocity (rad/ms)
}

// ── Font-based ball sampling ───────────────────────────────────────────────────
function sampleLetter(ch: string): Ball[] {
  if (typeof document === 'undefined') return [];

  const oc = document.createElement('canvas');
  oc.width = CW; oc.height = CH;
  const ctx = oc.getContext('2d')!;
  ctx.fillStyle = '#000';
  ctx.fillRect(0, 0, CW, CH);

  const basePt = Math.round(CH * 0.82);
  ctx.font = `500 ${basePt}px system-ui, -apple-system, Arial, sans-serif`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  const fw = ctx.measureText(ch.toUpperCase()).width;
  const scale = Math.min(1.0, (CW * 0.88) / fw);
  ctx.font = `500 ${Math.round(basePt * scale)}px system-ui, -apple-system, Arial, sans-serif`;
  ctx.fillStyle = '#fff';
  ctx.fillText(ch.toUpperCase(), CW / 2, CH / 2);

  const { data } = ctx.getImageData(0, 0, CW, CH);
  const bri = (x: number, y: number): number =>
    x >= 0 && x < CW && y >= 0 && y < CH ? data[(y * CW + x) * 4] : 0;

  const balls: Ball[] = [];
  const push = (x: number, y: number, r: number) => {
    const ang = Math.random() * Math.PI * 2;
    const d   = (0.2 + Math.random() * 0.45) * Math.max(CW, CH);
    const neg = r < 0;
    balls.push({
      lx: x, ly: y, r,
      sx: Math.cos(ang) * d * (neg ? 0.3 : 1.0),
      sy: Math.sin(ang) * d * (neg ? 0.3 : 1.0),
      phX: Math.random() * Math.PI * 2,
      phY: Math.random() * Math.PI * 2,
      frX: IS * (0.6 + Math.random() * 0.8),
      frY: IS * (0.6 + Math.random() * 0.8),
      amX: IA * (neg ? 0.2 : 0.5 + Math.random()),
      amY: IA * (neg ? 0.2 : 0.5 + Math.random()),
    });
  };

  // Positive balls at letter pixels
  for (let y = SS_POS >> 1; y < CH; y += SS_POS)
    for (let x = SS_POS >> 1; x < CW; x += SS_POS)
      if (bri(x, y) >= 128) push(x, y, BR_POS);

  // Negative balls at background pixels → prevents open spaces from filling in
  for (let y = SS_NEG >> 1; y < CH; y += SS_NEG)
    for (let x = SS_NEG >> 1; x < CW; x += SS_NEG)
      if (bri(x, y) < 128) push(x, y, -BR_NEG);

  return balls;
}

// ── Helpers ────────────────────────────────────────────────────────────────────
function easeOut(t: number) { return 1 - (1 - t) ** 3; }
function lerp(a: number, b: number, t: number) { return a + (b - a) * t; }
function clamp(v: number, lo: number, hi: number) { return Math.min(hi, Math.max(lo, v)); }

// ── WebGL ──────────────────────────────────────────────────────────────────────
function mkShader(gl: WebGL2RenderingContext, type: number, src: string): WebGLShader {
  const sh = gl.createShader(type)!;
  gl.shaderSource(sh, src); gl.compileShader(sh);
  if (!gl.getShaderParameter(sh, gl.COMPILE_STATUS))
    throw new Error(gl.getShaderInfoLog(sh) ?? 'shader compile error');
  return sh;
}
function mkProg(gl: WebGL2RenderingContext, vs: string, fs: string): WebGLProgram {
  const p = gl.createProgram()!;
  gl.attachShader(p, mkShader(gl, gl.VERTEX_SHADER, vs));
  gl.attachShader(p, mkShader(gl, gl.FRAGMENT_SHADER, fs));
  gl.linkProgram(p);
  if (!gl.getProgramParameter(p, gl.LINK_STATUS))
    throw new Error(gl.getProgramInfoLog(p) ?? 'program link error');
  return p;
}

// ── Shaders ────────────────────────────────────────────────────────────────────
const VS_SRC = `#version 300 es
in vec2 a_pos;
void main() { gl_Position = vec4(a_pos, 0.0, 1.0); }`;

// Signed metaball field with fast, vivid Red→Purple→Blue gradient
const FS_SRC = `#version 300 es
precision highp float;
precision highp sampler2D;

uniform sampler2D u_balls;   // MB×1 RGBA32F: (x, y, signed_r, _)
uniform int       u_count;
uniform vec2      u_res;
uniform float     u_time;
uniform vec2      u_mouse;

out vec4 fragColor;

void main() {
  vec2 px = vec2(gl_FragCoord.x, u_res.y - gl_FragCoord.y);

  float field = 0.0;
  vec2  wPos  = vec2(0.0);
  float wSum  = 0.0;

  for (int i = 0; i < ${MB}; i++) {
    if (i >= u_count) break;
    vec4  b  = texelFetch(u_balls, ivec2(i, 0), 0);
    float r  = b.z;
    float r2 = r * r;
    vec2  dv = px - b.xy;
    float d2 = max(dot(dv, dv), 0.5);
    float m  = r2 / d2;
    field   += (r >= 0.0 ? 1.0 : -1.0) * m;
    if (r >= 0.0) { wPos += b.xy * m; wSum += m; }
  }

  const float thr = 1.0;
  if (field < thr * 0.16) {
    fragColor = vec4(0.0, 0.0, 0.0, 1.0);
    return;
  }

  vec2 wc = wSum > 0.0 ? wPos / wSum : px;
  vec2 uv = wc / u_res;

  // Mouse repulsion hole
  vec2  md  = px - u_mouse;
  float md2 = dot(md, md);
  field    -= 88.0 * 88.0 / max(md2, 400.0) * 0.42;

  // ── Fast animated Red → Purple → Blue gradient ─────────────────────────────
  // Cycles roughly every 1.7s + horizontal spatial variation + vertical wave
  float t   = u_time;
  float phi = uv.x * 3.4 + sin(uv.y * 3.0 + t * 2.2) * 0.80 + t * 0.60;
  float n   = fract(phi);

  vec3 cr = vec3(1.00, 0.05, 0.22); // red
  vec3 cp = vec3(0.55, 0.04, 0.96); // purple
  vec3 cb = vec3(0.07, 0.13, 1.00); // blue

  vec3 col;
  if      (n < 0.333) col = mix(cr, cp, n * 3.0);
  else if (n < 0.667) col = mix(cp, cb, (n - 0.333) * 3.0);
  else                col = mix(cb, cr, (n - 0.667) * 3.0);

  // Inner brightness bloom
  float fn = clamp(field / (thr * 2.5), 0.0, 1.0);
  col = mix(col, vec3(1.0, 0.90, 1.0), fn * fn * 0.32);
  col *= 0.78 + fn * 0.34;

  if (field >= thr) {
    float aa = smoothstep(thr * 0.85, thr, field);
    fragColor = vec4(col * aa, 1.0);
  } else {
    float glow = smoothstep(thr * 0.16, thr * 0.85, field);
    vec3  gc   = mix(cp, cb, 0.38) * 0.55;
    fragColor  = vec4(gc * glow * glow, 1.0);
  }
}`;

// ── Main Component ─────────────────────────────────────────────────────────────
export default function MetaballTypographyCanvas({ wobbleRef }: { wobbleRef: { current: number } }) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const floatsRef = useRef<FloatingChar[]>([]);
  const mouseRef  = useRef({ x: -9999, y: -9999 });
  const rafRef    = useRef<number>(0);
  const prevTRef  = useRef<number>(0);

  // ── Letter push ─────────────────────────────────────────────────────────────
  const pushLetter = useCallback((ch: string) => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const balls = sampleLetter(ch);
    if (!balls.length) return;

    const W = canvas.width, H = canvas.height;
    const spd = SPD_MIN + Math.random() * (SPD_MAX - SPD_MIN);
    const dir = Math.random() * Math.PI * 2;

    floatsRef.current.push({
      balls,
      spawnTime: performance.now(),
      x: W / 2, y: H / 2,
      vx: Math.cos(dir) * spd,
      vy: Math.sin(dir) * spd,
      angle:  (Math.random() - 0.5) * 0.5,
      vAngle: (Math.random() - 0.5) * 0.00038,
    });

    // Keep only newest MAX_FL
    if (floatsRef.current.length > MAX_FL) floatsRef.current.shift();
  }, []);

  const popLetter = useCallback(() => { floatsRef.current.pop(); }, []);
  const clearAll  = useCallback(() => { floatsRef.current = []; }, []);

  // ── Keyboard ─────────────────────────────────────────────────────────────────
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.metaKey || e.ctrlKey || e.altKey) return;
      if (e.key === 'Backspace') { e.preventDefault(); popLetter(); return; }
      if (e.key === 'Escape')    { e.preventDefault(); clearAll(); return; }
      if (e.key.length === 1) {
        const k = e.key.toUpperCase();
        if (k >= 'A' && k <= 'Z') { e.preventDefault(); pushLetter(k); }
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [pushLetter, popLetter, clearAll]);

  // ── Mouse ────────────────────────────────────────────────────────────────────
  useEffect(() => {
    const mv = (e: MouseEvent) => { mouseRef.current = { x: e.clientX, y: e.clientY }; };
    const lv = () => { mouseRef.current = { x: -9999, y: -9999 }; };
    window.addEventListener('mousemove', mv);
    window.addEventListener('mouseleave', lv);
    return () => { window.removeEventListener('mousemove', mv); window.removeEventListener('mouseleave', lv); };
  }, []);

  // ── WebGL render loop ────────────────────────────────────────────────────────
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const gl = canvas.getContext('webgl2');
    if (!gl) { console.error('WebGL2 not supported'); return; }

    let prog: WebGLProgram;
    try { prog = mkProg(gl, VS_SRC, FS_SRC); }
    catch (e) { console.error('Shader error:', e); return; }
    gl.useProgram(prog);

    // Fullscreen quad
    const vao = gl.createVertexArray()!;
    gl.bindVertexArray(vao);
    const vb = gl.createBuffer()!;
    gl.bindBuffer(gl.ARRAY_BUFFER, vb);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1,-1, 1,-1, -1,1, 1,1]), gl.STATIC_DRAW);
    const aLoc = gl.getAttribLocation(prog, 'a_pos');
    gl.enableVertexAttribArray(aLoc);
    gl.vertexAttribPointer(aLoc, 2, gl.FLOAT, false, 0, 0);

    // Ball data texture: MB×1, RGBA32F = (x, y, signed_radius, _)
    const tex = gl.createTexture()!;
    gl.activeTexture(gl.TEXTURE0);
    gl.bindTexture(gl.TEXTURE_2D, tex);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA32F, MB, 1, 0, gl.RGBA, gl.FLOAT, null);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.NEAREST);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.NEAREST);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);

    const uBalls = gl.getUniformLocation(prog, 'u_balls');
    const uCount = gl.getUniformLocation(prog, 'u_count');
    const uRes   = gl.getUniformLocation(prog, 'u_res');
    const uTime  = gl.getUniformLocation(prog, 'u_time');
    const uMouse = gl.getUniformLocation(prog, 'u_mouse');
    gl.uniform1i(uBalls, 0);

    const texData = new Float32Array(MB * 4);

    const draw = (ts: number) => {
      rafRef.current = requestAnimationFrame(draw);
      const W = canvas.width, H = canvas.height;
      const dt = prevTRef.current ? clamp(ts - prevTRef.current, 0, 64) : 16;
      prevTRef.current = ts;
      const t = ts / 1000.0;

      // ── Physics: update float positions ────────────────────────────────────
      const floats = floatsRef.current;
      for (const fc of floats) {
        fc.x += fc.vx * dt;
        fc.y += fc.vy * dt;
        fc.angle += fc.vAngle * dt;

        // Bounce off edges (using char half-extents as padding)
        const px = CW * 0.50;
        const py = CH * 0.50;
        if (fc.vx < 0 && fc.x < px)     { fc.vx =  Math.abs(fc.vx); fc.x = px; }
        if (fc.vx > 0 && fc.x > W - px) { fc.vx = -Math.abs(fc.vx); fc.x = W - px; }
        if (fc.vy < 0 && fc.y < py)     { fc.vy =  Math.abs(fc.vy); fc.y = py; }
        if (fc.vy > 0 && fc.y > H - py) { fc.vy = -Math.abs(fc.vy); fc.y = H - py; }
      }

      // ── Pack ball data into texture ────────────────────────────────────────
      texData.fill(0);
      let cnt = 0;

      for (const fc of floats) {
        if (cnt >= MB) break;
        const ca = Math.cos(fc.angle);
        const sa = Math.sin(fc.angle);
        const p  = easeOut(clamp((ts - fc.spawnTime) / SPAWN, 0, 1));

        for (const b of fc.balls) {
          if (cnt >= MB) break;

          // Local → world: center, rotate, translate
          const lx = b.lx - CW * 0.5;
          const ly = b.ly - CH * 0.5;
          const rx = lx * ca - ly * sa;
          const ry = lx * sa + ly * ca;

          const fX = fc.x + rx;                  // final (target) position
          const fY = fc.y + ry;
          const sX = fc.x + b.sx;               // scatter (spawn start) position
          const sY = fc.y + b.sy;

          const idX = Math.sin(t * b.frX + b.phX) * b.amX * p * wobbleRef.current;
          const idY = Math.sin(t * b.frY + b.phY) * b.amY * p * wobbleRef.current;

          const sign = b.r >= 0 ? 1 : -1;
          texData[cnt * 4 + 0] = lerp(sX, fX, p) + idX;
          texData[cnt * 4 + 1] = lerp(sY, fY, p) + idY;
          texData[cnt * 4 + 2] = Math.abs(b.r) * p * sign;
          texData[cnt * 4 + 3] = 1.0;
          cnt++;
        }
      }

      // ── Upload & render ────────────────────────────────────────────────────
      gl.activeTexture(gl.TEXTURE0);
      gl.bindTexture(gl.TEXTURE_2D, tex);
      gl.texSubImage2D(gl.TEXTURE_2D, 0, 0, 0, MB, 1, gl.RGBA, gl.FLOAT, texData);

      gl.viewport(0, 0, W, H);
      gl.uniform2f(uRes, W, H);
      gl.uniform1f(uTime, t);
      gl.uniform2f(uMouse, mouseRef.current.x, mouseRef.current.y);
      gl.uniform1i(uCount, cnt);
      gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
    };

    const resize = () => {
      canvas.width  = window.innerWidth;
      canvas.height = window.innerHeight;
    };
    resize();
    window.addEventListener('resize', resize);
    rafRef.current = requestAnimationFrame(draw);

    return () => {
      window.removeEventListener('resize', resize);
      cancelAnimationFrame(rafRef.current);
      gl.deleteTexture(tex);
      gl.deleteBuffer(vb);
      gl.deleteVertexArray(vao);
      gl.deleteProgram(prog);
    };
  }, []);

  return (
    <div style={{ position: 'absolute', inset: 0, overflow: 'hidden', background: '#000' }}>
      <canvas
        ref={canvasRef}
        style={{ display: 'block', width: '100%', height: '100%', cursor: 'crosshair' }}
      />

      <div style={{
        position: 'absolute', top: 24, left: 0, right: 0,
        textAlign: 'center',
        fontFamily: 'monospace', fontSize: 11, letterSpacing: '0.22em',
        color: 'rgba(255,255,255,0.18)', userSelect: 'none', pointerEvents: 'none',
      }}>
        METABALL TYPOGRAPHY
      </div>

      <div style={{
        position: 'absolute', bottom: 24, left: 0, right: 0,
        display: 'flex', justifyContent: 'center', gap: 40,
        fontFamily: 'monospace', fontSize: 10, letterSpacing: '0.16em',
        color: 'rgba(255,255,255,0.15)', userSelect: 'none', pointerEvents: 'none',
      }}>
        <span>TYPE A–Z</span>
        <span>BACKSPACE TO REMOVE</span>
        <span>ESC TO CLEAR</span>
      </div>
    </div>
  );
}
