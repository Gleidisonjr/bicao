/** Gera os ícones a partir do mesmo tucano desenhado no app (src/ui/Bird.tsx). */
import { chromium } from 'playwright-core';
import { readFileSync } from 'node:fs';

const theme = Object.fromEntries([...readFileSync('src/ui/theme.ts', 'utf8').matchAll(/(\w+): '(#[0-9A-F]{6})'/g)].map((m) => [m[1], m[2]]));
const bird = readFileSync('src/ui/Bird.tsx', 'utf8')
  .split('export function Toucan')[1]
  .match(/<Svg[^>]*>([\s\S]*?)<\/Svg>/)[1]
  .replace(/\{C\.(\w+)\}/g, (_, k) => `"${theme[k]}"`)
  .replace(/=\{([\d.]+)\}/g, '="$1"')
  .replace(/<(\/?)(\w)/g, (_, a, b) => `<${a}${b.toLowerCase()}`)
  .replace(/strokeWidth/g, 'stroke-width')
  .replace(/strokeLinecap/g, 'stroke-linecap');
const svg = (size, w, x, y, bg) =>
  `<svg xmlns="http://www.w3.org/2000/svg" width="${size}" height="${size}" viewBox="0 0 1024 1024">${bg ? `<rect width="1024" height="1024" fill="${bg}"/>` : ''}<svg x="${x}" y="${y}" width="${w}" height="${w * 0.62}" viewBox="0 0 420 260">${bird}</svg></svg>`;

const browser = await chromium.launch({ executablePath: process.env.CHROME ?? '/usr/bin/google-chrome', args: ['--no-sandbox'] });
const shot = async (file, size, markup) => {
  const page = await browser.newPage({ viewport: { width: size, height: size } });
  await page.setContent(`<body style="margin:0;background:transparent">${markup}</body>`);
  await page.screenshot({ path: file, omitBackground: true });
  await page.close();
};
// No ícone cheio, o tucano sobe da borda de baixo; no adaptável, cabe na área segura.
await shot('assets/icon.png', 1024, svg(1024, 980, 10, 416, theme.mint));
await shot('assets/icon-foreground.png', 1024, svg(1024, 600, 215, 326));
await shot('assets/splash.png', 660, svg(660, 1000, 12, 202));
await shot('assets/favicon.png', 96, svg(96, 980, 10, 300, theme.mint));
await browser.close();
