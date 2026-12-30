/**
 * 로컬 dev 서버(localhost:3000) 실행 후:
 *   node scripts/capture-project-thumbnails.mjs
 */
import { chromium } from 'playwright';
import { mkdir } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const OUT_DIR = path.join(__dirname, '../public/images/projects');
const BASE = process.env.BASE_URL ?? 'http://localhost:3000';

const SLUGS = [
  'elastic-shard-text',
  'lo-fi-desk-widget',
  'project-gamma',
  'lifeline-100',
  'circle-draw',
  'data-node-alphabet',
  'metaball-typography',
  'particle-flow',
  'rgb-split-type',
  'flashlight-reveal',
  'kaleidoscope-draw',
  'iso-cubes',
  'radar-sweep',
  'pendulum-drop',
  'horizon-shift',
  'word-reels',
  'stamp-press',
  'compass-lock',
  'clock-drag',
  'sheet-peel',
  'ripple-pool',
  'equalizer-bars',
  'slit-scan',
  'orbit-system',
  'curtain-blinds',
  'constellation-link',
  'ink-bloom',
  'ribbon-trail',
  'film-scrub',
  'shockwave-line',
  'breathing-orb',
  'ticker-warp',
  'pixel-sort',
  'vortex-letters',
  'shadow-lag',
  'polaroid-toss',
  'domino-row',
  'circle-pack',
  'bezier-curve',
  'hourglass-flip',
  'split-flap',
  'noise-lines',
  'tile-flip',
  'strobe-words',
  'depth-cards',
  'rain-wipe',
  'spiral-sentence',
  'light-leak',
  'metronome-arm',
  'gravity-orbs',
  'material-stage',
  'flocking-boids',
  'curly-cursor',
  'hex-ripple',
  'lsystem-tree',
  'phyllotaxis',
  'reaction-diffusion',
  'verlet-cloth',
  'fireworks-burst',
  'game-of-life',
  'lorenz-attractor',
  'night-field',
  'aurora-strings',
  'chaos-pendulum',
  'dla-coral',
  'rose-strings',
  'truchet-tide',
  'storm-bolt',
  'differential-growth',
  'harmonograph',
  'pheromone-ants',
];

async function main() {
  await mkdir(OUT_DIR, { recursive: true });

  const browser = await chromium.launch();
  const context = await browser.newContext({
    viewport: { width: 1280, height: 720 },
    deviceScaleFactor: 1,
  });

  for (const slug of SLUGS) {
    const page = await context.newPage();
    const url = `${BASE}/projects/${slug}`;
    console.log(`Capturing ${slug} …`);
    try {
      await page.goto(url, { waitUntil: 'load', timeout: 90_000 });
      await page.waitForTimeout(slug === 'project-gamma' ? 5000 : 2500);
      const outPath = path.join(OUT_DIR, `${slug}.webp`);
      await page.screenshot({ path: outPath, type: 'webp', quality: 88 });
      console.log(`  → ${outPath}`);
    } catch (err) {
      console.error(`  ✗ failed: ${err.message}`);
    } finally {
      await page.close();
    }
  }

  await browser.close();
  console.log('Done.');
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});