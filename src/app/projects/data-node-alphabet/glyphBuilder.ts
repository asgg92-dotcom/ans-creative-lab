import { GLYPH_BITMAP } from './glyphBitmaps';
import type { GlyphBitmap } from './types';

/** 시드 기반 의사난수 */
function mulberry32(a: number) {
  return () => {
    let t = (a += 0x6d2b79f5);
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function inGrid(g: GlyphBitmap, r: number, c: number) {
  return r >= 0 && r < g.length && c >= 0 && c < g[0].length && g[r][c] === 1;
}

// ── 타입 정의 ──────────────────────────────────────────────────────────────

/** 채워진 짧은 막대 (hatch 대체) */
export type HatchSeg  = { kind: 'hatch'; x: number; y: number; w: number; h: number; fill: string; t: number };
/** 채워진 원 */
export type RingShape = { kind: 'ring';  cx: number; cy: number; r: number; fill: string; t: number };
export type DotShape  = { kind: 'dot';  cx: number; cy: number; r: number; fill: string; t: number };
export type PulseRow  = { kind: 'pulse'; y: number; xs: number[]; fills: string[]; t: number };
export type CoreBox   = { kind: 'core'; x: number; y: number; w: number; h: number; pixels: boolean[][]; t: number };
export type PolyShape = {
  kind: 'poly';
  vx: number[];
  vy: number[];
  fill: string;
  t: number;
};

export type GlyphElement = HatchSeg | RingShape | DotShape | PulseRow | CoreBox | PolyShape;

export interface BuiltGlyph {
  letter: string;
  elements: GlyphElement[];
  cellSize: number;
  gridW: number;
  gridH: number;
}

// ── 팔레트 ─────────────────────────────────────────────────────────────────

const ACCENT_COLORS = [
  '#ff4d6d', // coral-red
  '#ff9f1c', // sunny orange
  '#ffca3a', // lemon yellow
  '#52d45a', // fresh green
  '#1bc8f5', // sky blue
  '#8b5cf6', // violet
  '#f472b6', // hot pink
  '#34d399', // mint
  '#fb923c', // peach
  '#60a5fa', // baby blue
];

function pickColor(rand: () => number): string {
  return ACCENT_COLORS[Math.floor(rand() * ACCENT_COLORS.length)];
}

// ── 다각형 꼭짓점 생성 ──────────────────────────────────────────────────────

function ngon(n: number, cx: number, cy: number, r: number, angleOffset = 0): [number[], number[]] {
  const vx: number[] = [];
  const vy: number[] = [];
  for (let i = 0; i < n; i++) {
    const a = (i / n) * Math.PI * 2 + angleOffset;
    vx.push(cx + Math.cos(a) * r);
    vy.push(cy + Math.sin(a) * r);
  }
  return [vx, vy];
}

function star(n: number, cx: number, cy: number, ro: number, ri: number, angleOffset = 0): [number[], number[]] {
  const vx: number[] = [];
  const vy: number[] = [];
  for (let i = 0; i < n * 2; i++) {
    const r = i % 2 === 0 ? ro : ri;
    const a = (i / (n * 2)) * Math.PI * 2 + angleOffset;
    vx.push(cx + Math.cos(a) * r);
    vy.push(cy + Math.sin(a) * r);
  }
  return [vx, vy];
}

// ── 메인 빌더 ──────────────────────────────────────────────────────────────

export function buildGlyphElements(letter: string, seed: number, cellSize: number): BuiltGlyph | null {
  const g = GLYPH_BITMAP[letter.toUpperCase()];
  if (!g) return null;

  const rand = mulberry32(seed);
  const ROWS = g.length;
  const COLS = g[0].length;
  const elements: GlyphElement[] = [];

  const ccx = (c: number) => c * cellSize + cellSize * 0.5;
  const ccy = (r: number) => r * cellSize + cellSize * 0.5;

  // ── 채워진 막대 (hatch 대체) ───────────────────────────────────────────
  for (let r = 0; r < ROWS; r++) {
    for (let c = 0; c < COLS; c++) {
      if (!inGrid(g, r, c)) continue;
      const n = 2 + Math.floor(rand() * 5);
      for (let i = 0; i < n; i++) {
        const horiz = rand() > 0.5;
        const thick = 1.5 + rand() * 3;
        const len = cellSize * (0.3 + rand() * 0.55);
        const ox = c * cellSize + rand() * cellSize;
        const oy = r * cellSize + rand() * cellSize;
        elements.push({
          kind: 'hatch',
          x: ox,
          y: oy,
          w: horiz ? len : thick,
          h: horiz ? thick : len,
          fill: pickColor(rand),
          t: rand(),
        });
      }
    }
  }

  // ── 채워진 원 ──────────────────────────────────────────────────────────
  for (let r = 0; r < ROWS; r++) {
    for (let c = 0; c < COLS; c++) {
      if (!inGrid(g, r, c)) continue;
      const count = Math.floor(rand() * 6);
      for (let k = 0; k < count; k++) {
        elements.push({
          kind: 'ring',
          cx: ccx(c) + (rand() - 0.5) * cellSize,
          cy: ccy(r) + (rand() - 0.5) * cellSize,
          r: 2 + rand() * Math.min(cellSize * 0.4, 12),
          fill: pickColor(rand),
          t: rand(),
        });
      }
    }
  }

  // ── 채워진 점 / 악센트 원 ──────────────────────────────────────────────
  for (let r = 0; r < ROWS; r++) {
    for (let c = 0; c < COLS; c++) {
      if (!inGrid(g, r, c)) continue;
      if (rand() < 0.45) {
        elements.push({
          kind: 'dot',
          cx: ccx(c) + (rand() - 0.5) * cellSize * 0.9,
          cy: ccy(r) + (rand() - 0.5) * cellSize * 0.9,
          r: 1.5 + rand() * 4,
          fill: pickColor(rand),
          t: rand(),
        });
      }
    }
  }

  // ── 다각형 / 별 (채워진 셀 중 일부) ───────────────────────────────────
  for (let r = 0; r < ROWS; r++) {
    for (let c = 0; c < COLS; c++) {
      if (!inGrid(g, r, c)) continue;
      if (rand() > 0.35) continue; // 약 35% 확률로 도형 추가

      const px = ccx(c) + (rand() - 0.5) * cellSize * 0.7;
      const py = ccy(r) + (rand() - 0.5) * cellSize * 0.7;
      const size = 3 + rand() * Math.min(cellSize * 0.38, 9);
      const fillCol = pickColor(rand);
      const angle = rand() * Math.PI * 0.5;

      const shapeType = Math.floor(rand() * 6);
      let vx: number[], vy: number[];

      if (shapeType === 0) {
        // 삼각형
        [vx, vy] = ngon(3, px, py, size, angle);
      } else if (shapeType === 1) {
        // 사각형
        [vx, vy] = ngon(4, px, py, size, Math.PI / 4 + angle);
      } else if (shapeType === 2) {
        // 오각형
        [vx, vy] = ngon(5, px, py, size, angle);
      } else if (shapeType === 3) {
        // 4각 별
        [vx, vy] = star(4, px, py, size, size * 0.42, angle);
      } else if (shapeType === 4) {
        // 5각 별
        [vx, vy] = star(5, px, py, size, size * 0.45, angle - Math.PI / 2);
      } else {
        // 마름모
        [vx, vy] = ngon(4, px, py, size, 0);
      }

      elements.push({ kind: 'poly', vx, vy, fill: fillCol, t: rand() });
    }
  }

  // ── 펄스 행 ────────────────────────────────────────────────────────────
  const midRow = Math.floor(ROWS / 2);
  const xs: number[] = [];
  for (let c = 0; c < COLS; c++) {
    if (inGrid(g, midRow, c)) xs.push(ccx(c));
  }
  if (xs.length > 0) {
    elements.push({
      kind: 'pulse',
      y: ccy(midRow) + (rand() - 0.5) * cellSize * 0.25,
      xs: xs.map((x) => x + (rand() - 0.5) * 3),
      fills: xs.map(() => pickColor(rand)),
      t: rand(),
    });
  }

  // ── 시스템 코어 ────────────────────────────────────────────────────────
  let cr = midRow, cc2 = Math.floor(COLS / 2);
  outer: for (let r = 0; r < ROWS; r++) {
    for (let c = 0; c < COLS; c++) {
      const dirs = [inGrid(g,r-1,c),inGrid(g,r+1,c),inGrid(g,r,c-1),inGrid(g,r,c+1)];
      if (dirs.filter(Boolean).length >= 3) { cr = r; cc2 = c; break outer; }
    }
  }
  const pixels: boolean[][] = Array.from({ length: 7 }, () =>
    Array.from({ length: 7 }, () => rand() > 0.45)
  );
  const coreW = cellSize * 0.75;
  const coreH = cellSize * 0.75;
  elements.push({
    kind: 'core',
    x: ccx(cc2) - coreW / 2,
    y: ccy(cr) - coreH / 2,
    w: coreW,
    h: coreH,
    pixels,
    t: rand(),
  });

  return { letter: letter.toUpperCase(), elements, cellSize, gridW: COLS, gridH: ROWS };
}
